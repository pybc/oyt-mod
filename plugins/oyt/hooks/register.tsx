// Based on savvy-progress 1.2.1 by johnnyvizz (MIT, see ../LICENSE): same panel and bar, new figures.
import { atom, read, update, type EngineInterface, type Register } from 'claude-code'
import { type AgentRun, type Battle, type Panel, type Theme } from '../types'
import { ICON, iconSvg } from './ui/icons.ts'
import { configureLanguage, tr, isRtl, tierWord } from './ui/language.ts'
import { type JobPose } from './art/actors.ts'
import { FINISH_MS } from './battle/boss-life.ts'
import { CHEER_MS, freshBattle, struck, rewardBoss } from './battle/scene.ts'
import { isBossAt } from './battle/stages.ts'
import { clip, type ProgressInput, blank, isNewFlow, merge, norm, plannedOf, PHASES, TIERS } from './core/flow.ts'
import { tokenCount, costOf, windowOf, fmtTokens, fmtCost, fmtTime, elapsed, totals } from './core/usage.ts'
import { dogAt, heroName, heroOf } from './core/roster.ts'
import {
  ACCENT,
  DONE,
  label,
  ratio,
  H,
  FULL_W,
  rowSvg,
  barText,
  TIER_COLOR,
  colorOf,
  tierModel,
  runModel,
  tierOf,
  modelName,
  CLAY,
  headerSvg,
  headerHeight,
  progressOf,
  ctxOf,
  agentSvg,
  plannedSvg,
  compactSvg,
  ctxBar,
  STATUS_GLYPH,
} from './ui/rows.ts'
import { type SceneryOption, outstanding, victoryTime, battleStrip } from './battle/party.ts'

const flow = atom({ plugin: 'oyt', key: 'flow' } as const, null)
const agents = atom({ plugin: 'oyt', key: 'agents' } as const, [])
const panel = atom({ plugin: 'oyt', key: 'panel' } as const, {
  opaqueSky: true,
  isCompact: false,
  isDoneCollapsed: false,
  autoOpenedFor: '',
})
const now = atom({ plugin: 'oyt', key: 'now' } as const, 0)
const battle = atom({ plugin: 'oyt', key: 'battle' } as const, freshBattle())

const TOOL = 'mcp__oyt__progress'
const PANE = 'oyt'

// The scene and /oyt open always bring the pane forward, even on repeated clicks.
async function openPane($: EngineInterface): Promise<void> {
  const at = await $.clock.now()
  await update($, now, () => at)
  await $.ui.open({ id: PANE, title: tr().pane })
}

// Opens the agents pane, or closes it when it is up; true when it ends up open.
async function togglePane($: EngineInterface): Promise<boolean> {
  const isOpen = (await $.ui.panes()).some((p) => p.id === PANE)
  if (isOpen) {
    await $.ui.close({ id: PANE })
    return false
  }
  await openPane($)
  return true
}

// Serialize changes from the scene, the panel and /oyt battle so a slow write
// cannot hide the strip again after it has been restored.
let pendingScenery = Promise.resolve()
function changeScenery(change: () => Promise<void>) {
  const next = pendingScenery.then(change)
  pendingScenery = next.catch(() => undefined)
  return next
}

function showBattle($: EngineInterface, isShown: boolean) {
  return changeScenery(async () => {
    await update($, panel, (prev): Panel => ({ ...prev, isBattleHidden: !isShown }))
    await $.store.set('battleHidden', !isShown).catch(() => undefined)
    if (!isShown) $.ui.toast(tr().battleOff)
  })
}

function toggleScenery($: EngineInterface, key: SceneryOption) {
  return changeScenery(async () => {
    const state = await update($, panel, (prev): Panel => ({ ...prev, [key]: !prev[key] }))
    if (state) await $.store.set(key, !!state[key]).catch(() => undefined)
  })
}

// The preference is independent of the current job and score.
let themeWrite = Promise.resolve()
function selectTheme($: EngineInterface, requested?: Theme) {
  const next = themeWrite.then(async () => {
    const state = await update(
      $,
      panel,
      (prev): Panel => ({
        ...prev,
        theme: requested ?? (prev.theme === 'christmas' ? 'yok' : 'christmas'),
      }),
    )
    if (state?.theme) await $.store.set('theme', state.theme).catch(() => undefined)
  })
  themeWrite = next.catch(() => undefined)
  return next
}

async function autoOpen($: EngineInterface, key: string): Promise<void> {
  const p = await read($, panel)
  if (p.autoOpenedFor === key) return
  await update($, panel, (prev) => ({ ...prev, autoOpenedFor: key }))
  void $.ui.open({ id: PANE, title: tr().pane }).catch(() => undefined)
}

// A longer prompt is not kept, so its run offers no second go.
const MAX_PROMPT = 20_000
const MAX_ANSWER = 4_000
// How long a run may be missing from the engine's list before it counts as lost.
const LOST_MS = 10_000

// A new batch may begin while the history panel still contains old failures.
// Keep unfinished work together, including a background run across turns.
async function archiveFinishedParty($: EngineInterface): Promise<boolean> {
  const f = await read($, flow)
  let continuing = false
  await update($, agents, (list) => {
    continuing = outstanding(list, f)
    return continuing ? list : list.map((a) => ({ ...a, pastBattle: true }))
  })
  return continuing
}

async function lead($: EngineInterface, main: 'think' | 'act', turnId?: string): Promise<void> {
  const at = await $.clock.now()
  // A replayed start must not archive the workers of the current task.
  if (turnId !== undefined && (await read($, battle)).turnId === turnId) return
  const continuing = turnId !== undefined && (await archiveFinishedParty($))
  await update($, battle, (b): Battle => {
    if (turnId === undefined && b.main === 'rest' && b.answered !== undefined) return b
    if (turnId === undefined) return { ...b, main, mainAt: at }
    if (b.turnId === turnId) return b
    const prior = continuing ? b.task : undefined
    const task = {
      startedAt: prior?.startedAt ?? at,
      carried: prior ? prior.carried + prior.tokens : 0,
      tokens: 0,
      lastStep: -1,
    }
    return { ...b, main, mainAt: at, startedAt: at, turnId, answered: undefined, bossKillAt: undefined, task }
  })
  await update($, now, () => at)
}

// Serialize writes so an earlier tool completion cannot replace the final KO.
let scoreWrite = Promise.resolve()
function saveScore($: EngineInterface, kills: number) {
  scoreWrite = scoreWrite
    .then(async () => {
      await $.store.set('kills', kills)
    })
    .catch(() => undefined)
  return scoreWrite
}

// Check every agent, including those outside the strip. Award from lifecycle
// events only. A pane redraw, duplicate report or failed job cannot score.
async function finishBoss($: EngineInterface) {
  const before = await read($, battle)
  if (before.main !== 'rest' || before.bossKillAt !== undefined || !isBossAt(before.kills)) return
  const [list, f] = await Promise.all([read($, agents), read($, flow)])
  const at = victoryTime(before, list, f)
  if (at === undefined) return
  let awarded = false
  const result = await update($, battle, (b) => {
    awarded =
      b.kills === before.kills &&
      b.startedAt === before.startedAt &&
      b.turnId === before.turnId &&
      b.bossKillAt === undefined &&
      victoryTime(b, list, f) === at
    return awarded ? rewardBoss(b, at) : b
  })
  if (awarded && result) await saveScore($, result.kills)
}
async function hit($: EngineInterface): Promise<void> {
  const at = await $.clock.now()
  const before = (await read($, battle)).kills
  const after = await update($, battle, (b) => struck(b, at))
  if (after && after.kills > before && after.bossKillAt === undefined) await saveScore($, after.kills)
}

type Ending = Pick<AgentRun, 'status' | 'isStopped'>

// Ends the rows of runs that are over, whoever ended them; a row that is over stays as it is.
async function settle($: EngineInterface, endings: ReadonlyMap<string, Ending>): Promise<void> {
  if (endings.size === 0) return
  const at = await $.clock.now()
  await update($, agents, (list) =>
    list.map((a): AgentRun => {
      const ending = a.status === 'running' ? endings.get(a.agentId ?? '') : undefined
      return ending ? { ...a, ...ending, endedAt: at } : a
    }),
  )
  await finishBoss($).catch(() => undefined)
  await update($, now, () => at)
}

const STOPPED: Ending = { status: 'failed', isStopped: true }

async function stopRuns($: EngineInterface, ids: readonly string[]): Promise<void> {
  const stopped = new Map<string, Ending>()
  await Promise.all(
    ids.map(async (id) => {
      try {
        const ran = await $.tool.call({ tool: 'TaskStop', task_id: id })
        if (ran.deny === undefined) stopped.set(id, STOPPED)
      } catch {
        // Already over, or not the engine's to stop: the next check of the list settles it.
      }
    }),
  )
  await settle($, stopped)
  if (stopped.size < ids.length) $.ui.toast(tr().noStop)
}

type Started = Pick<AgentRun, 'id' | 'agentId' | 'model' | 'type' | 'description' | 'prompt' | 'askedModel'>

// The panel trims old rows on plan changes and at its history limit. Keep
// their contribution in the current task, even after the rows disappear.
async function resizeRoster($: EngineInterface, change: (list: AgentRun[]) => AgentRun[]) {
  const before = (await read($, battle)).task
  let removed = 0
  const result = await update($, agents, (list) => {
    const next = change(list)
    removed = 0
    if (before && next !== list && next.length <= list.length) {
      const kept = new Set(next)
      for (const a of list) if (!a.pastBattle && !kept.has(a)) removed += a.tokens
    }
    return next
  })
  if (result && before && removed) {
    await update($, battle, (b) =>
      b.task?.startedAt === before.startedAt
        ? { ...b, task: { ...b.task, carried: b.task.carried + removed } }
        : b,
    )
  }
}

// Adds a run's row. The panel's own starts come here twice, from the press and,
// where the engine lets this mod hear its own call, from the event: one row either way.
async function track($: EngineInterface, run: Started): Promise<void> {
  const at = await $.clock.now()
  await resizeRoster($, (list) => {
    if (list.some((a) => a.id === run.id && a.status === 'running')) return list
    const { prompt, askedModel } = run
    return [
      ...list.filter((a) => a.id !== run.id),
      {
        id: run.id,
        agentId: run.agentId,
        type: run.type,
        description: run.description,
        model: run.model,
        status: 'running',
        startedAt: at,
        ...(prompt !== undefined && prompt.length <= MAX_PROMPT ? { prompt } : {}),
        ...(askedModel === undefined ? {} : { askedModel }),
        contextTokens: 0,
        contextMax: windowOf(run.model),
        tokens: 0,
        costUsd: 0,
        steps: 0,
        round: 1 + list.filter((a) => norm(a.description) === norm(run.description) && run.description).length,
        hero: 1 + Math.max(-1, ...list.map((a) => a.hero ?? 0)),
      } satisfies AgentRun,
    ].slice(-200)
  })
  await update($, now, () => at)
}

// Finds the agent just started where the answer did not name it.
async function adopt($: EngineInterface, run: Omit<Started, 'id' | 'agentId'>): Promise<void> {
  const tracked = new Set((await read($, agents)).map((a) => a.agentId))
  const started = (await $.agent.list()).findLast((a) => !tracked.has(a.id) && a.description === run.description)
  if (started) await track($, { ...run, id: started.id, agentId: started.id })
}

async function startRun(
  $: EngineInterface,
  run: Pick<AgentRun, 'prompt' | 'description' | 'type' | 'askedModel'>,
): Promise<void> {
  if (!run.prompt) return
  try {
    // The panel can start a batch with no main turn at all.
    if ((await read($, battle)).main === 'rest' && !outstanding(await read($, agents), await read($, flow))) {
      await archiveFinishedParty($)
      const at = await $.clock.now()
      await update($, battle, (b) =>
        b.main === 'rest'
          ? { ...b, turnId: undefined, answered: undefined, task: undefined, startedAt: at, bossKillAt: undefined }
          : b,
      )
    }
    const started = await $.agent.spawn({
      prompt: run.prompt,
      description: run.description,
      subagentType: run.type,
      ...(run.askedModel === undefined ? {} : { model: run.askedModel }),
    })
    if (started.deny !== undefined) $.ui.toast(`${tr().noStart}: ${started.deny}`)
    else if (started.agentId)
      await track($, { ...run, id: started.agentId, agentId: started.agentId, model: started.model })
    else await adopt($, { ...run, model: started.model })
  } catch {
    $.ui.toast(tr().noStart)
  }
}

// A stop raises no event of its own here, and a restart takes agents with it: ask the engine.
async function reconcile($: EngineInterface): Promise<void> {
  const running = (await read($, agents)).filter((a) => a.status === 'running' && a.agentId)
  if (running.length === 0) return
  const at = await $.clock.now()
  const known = new Map((await $.agent.list()).map((a) => [a.id, a.status]))
  const endings = new Map<string, Ending>()
  for (const { agentId = '', startedAt } of running) {
    const status = known.get(agentId)
    if (status === 'completed') endings.set(agentId, { status: 'done' })
    else if (status === 'failed') endings.set(agentId, { status: 'failed' })
    else if (status === 'killed' || (status === undefined && at - startedAt > LOST_MS))
      endings.set(agentId, STOPPED)
  }
  await settle($, endings)
}

export const register: Register = (on, options) => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    await configureLanguage($, options.language)
    await $.tool.register({
      name: 'progress',
      description:
        'Report progress on a multi-agent job to the Yok bar above the prompt and its panel. ' +
        'Call it after presenting the plan (title, total, tasks, phase "delegate"), each time a task is accepted (done), ' +
        'when switching phase or re-planning (tasks), and once at the end with finished: true. Fields left out keep their previous value. ' +
        'Never spend a message on this tool alone: send it in the same message as another tool call, such as the Agent calls it reports. ' +
        'For the main session only: a call from a subagent is ignored.',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Short name of the overall task, a few words.' },
          total: { type: 'integer', minimum: 0, description: 'Number of planned worker tasks.' },
          done: { type: 'integer', minimum: 0, description: 'Number of tasks accepted after review.' },
          phase: { type: 'string', enum: [...PHASES] },
          finished: { type: 'boolean', description: 'True once the flow is closed.' },
          tasks: {
            type: 'array',
            description:
              'The planned worker tasks in order, numbered from 1. Each title must equal the Agent tool `description` the task will be delegated with, so the panel can match runs to tasks.',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string', description: 'A few words; reused verbatim as the Agent description.' },
                tier: { type: 'string', enum: [...TIERS] },
                after: {
                  type: 'array',
                  items: { type: 'integer' },
                  description: 'Numbers of the tasks this one waits for.',
                },
              },
              required: ['title', 'tier'],
            },
          },
        },
      },
    })
    await $.command.register({
      name: 'oyt',
      description: 'Toggle the panel or use /oyt open, /oyt battle, /oyt christmas or /oyt yok.',
    })

    // Ticks the running agents' clocks; quiet when nothing runs.
    try {
      const saved = Number(await $.store.get('kills'))
      const kills = Number.isSafeInteger(saved) && saved >= 0 ? saved : 0
      await update($, battle, (b) => freshBattle(Math.max(kills, b.kills)))
    } catch {
      await update($, battle, (b) => freshBattle(b.kills))
    }
    const flag = async (key: string, fallback = false) => {
      const value = await $.store.get(key).catch(() => undefined)
      return typeof value === 'boolean' ? value : fallback
    }
    const [isBattleHidden, opaqueSky, freezeScenery, hideStats, savedTheme] = await Promise.all([
      flag('battleHidden'),
      flag('opaqueSky', true),
      flag('freezeScenery'),
      flag('hideStats'),
      $.store.get('theme').catch(() => undefined),
    ])
    await update(
      $,
      panel,
      (prev): Panel => ({
        ...prev,
        isBattleHidden,
        opaqueSky,
        freezeScenery,
        hideStats,
        theme: savedTheme === 'christmas' ? 'christmas' : 'yok',
      }),
    )
    let minute = -1
    let ticks = 0
    $.clock.every(1000, () => {
      ticks += 1
      if (ticks % 3 === 0) void reconcile($).catch(() => undefined)
      void (async () => {
        const list = await read($, agents)
        const at = await $.clock.now()
        const isRecent = (then: number | undefined): boolean =>
          then !== undefined && at - then < FINISH_MS + CHEER_MS + 1000
        // Update the sky across minute boundaries even when the party is at camp.
        const current = Math.floor(at / 60000)
        const b = await read($, battle)
        if (
          current === minute &&
          b.main === 'rest' &&
          !isRecent(b.mainAt) &&
          !list.some((a) => a.status === 'running' || isRecent(a.endedAt))
        )
          return
        minute = current
        await update($, now, () => at)
      })()
    })
    return started
  })

  on('command.run', { command: 'oyt' }, async ($, e) => {
    const choice = (e.args ?? '').trim().toLowerCase()
    if (choice === 'yok' || choice === 'christmas') {
      await selectTheme($, choice)
      return { text: choice === 'christmas' ? 'Christmas' : 'Yok' }
    }
    if (choice === 'battle') {
      await showBattle($, true)
      return { text: tr().battleOn }
    }
    // `/oyt open` opens the panel, or brings it forward from behind another tab, without toggling it.
    if (choice === 'open') {
      await openPane($)
      return { text: tr().opened }
    }
    const isOpen = await togglePane($)
    return { text: isOpen ? tr().opened : tr().closed }
  })

  on('tool.call', { tool: TOOL }, async ($, e) => {
    // The flow is the main session's: a call from a worker's loop carries its agentId
    // and changes nothing, or any subagent could rename, finish or reset the flow.
    if (e.agentId) return { result: 'ignored: only the main session reports the flow' }
    const input = e as unknown as ProgressInput
    const prev = await read($, flow)
    if (isNewFlow(prev, input) && input.title !== undefined) {
      // A new flow starts with a clean list; agents still running stay.
      await resizeRoster($, (list) => list.filter((a) => a.status === 'running'))
    }
    const finishedAt = input.finished === true ? await $.clock.now() : undefined
    const next = await update($, flow, (p) => merge(p, input, finishedAt))
    if (options.autoOpen !== false && next && input.tasks?.length) await autoOpen($, next.title)
    return { result: `ok: ${label(next ?? blank())}` }
  })

  // Safety net: worker launches move the faint layer even if the orchestrator forgets to report.
  on('tool.call', { tool: 'Agent' }, async ($, e, next) => {
    const type = String(e.subagent_type ?? '')
    if (!type.startsWith('savvy-')) return next(e)

    await update($, flow, (prev) => {
      const base = prev && !prev.isFinished ? { ...blank(), ...prev } : blank()
      return { ...base, running: base.running + 1, phase: base.phase === 'plan' ? 'delegate' : base.phase }
    })
    try {
      return await next(e)
    } finally {
      await update($, flow, (prev) => (prev ? { ...prev, running: Math.max(0, prev.running - 1) } : prev))
    }
  })

  on('agent.spawn', async ($, e, next) => {
    const started = await next(e)
    if (started.deny !== undefined) return started
    // A spawn asked for by a mod can carry the Agent tool's own spelling.
    const type = String(e.subagentType ?? (e as { subagent_type?: string }).subagent_type ?? 'general-purpose')

    await track($, {
      ...started,
      id: started.agentId ?? e.tool_use_id,
      type,
      description: e.description,
      prompt: e.prompt,
      askedModel: e.model,
    })
    if (options.autoOpen !== false) await autoOpen($, 'agents')
    return started
  })

  // A run stopped from the chat ends its row as one stopped from the panel does.
  on('tool.call', { tool: 'TaskStop' }, async ($, e, next) => {
    const ran = await next(e)
    if (ran.deny === undefined && typeof e.task_id === 'string' && e.task_id)
      await settle($, new Map([[e.task_id, STOPPED]]))
    return ran
  })

  on('agent.report', async ($, e, next) => {
    const answer = clip(e.text.trim(), MAX_ANSWER)
    if (answer)
      await update($, agents, (list) =>
        list.map((a): AgentRun => (a.agentId === e.agentId ? { ...a, answer } : a)),
      )
    return next(e)
  })

  // Read completed requests locally. The final turn aggregate replaces these provisional totals.
  on('turn.step', async function* ($, e, next) {
    const agentId = e.agentId
    if (agentId) {
      await update($, agents, (list) =>
        list.map((a): AgentRun => (a.agentId === agentId ? { ...a, activity: 'think' } : a)),
      )
    }
    const result = yield* next(e)
    const usage = result.usage
    if (!usage) return result
    if (agentId === undefined) {
      await update($, battle, (b) => {
        if (!b.task || b.turnId !== e.turnId || b.answered !== undefined || e.index <= b.task.lastStep) return b
        return { ...b, task: { ...b.task, tokens: b.task.tokens + tokenCount(usage), lastStep: e.index } }
      }).catch(() => undefined)
      return result
    }

    const model = usage.model || e.model
    await update($, agents, (list) =>
      list.map(
        (a): AgentRun =>
          a.agentId !== agentId || a.status !== 'running'
            ? a
            : {
                ...a,
                model,
                effort: typeof e.effort === 'string' ? e.effort : a.effort,
                status: 'running',
                endedAt: undefined,
                isStopped: undefined,
                contextTokens: tokenCount(usage),
                contextMax: windowOf(model),
                tokens: a.tokens + tokenCount(usage),
                costUsd: a.costUsd + costOf(model, usage, true),
                steps: a.steps + 1,
                activity: result.toolUses.length > 0 ? 'act' : 'think',
              },
      ),
    )
    return result
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) await lead($, 'think', e.turnId)
    return next(e)
  })

  // Every tool call, Claude's or an agent's, is a blow: the fighter swings while it
  // runs and the hit lands as it ends. The fight must never hold up or lose a call.
  let mainCalls = 0
  on('tool.call', async ($, e, next) => {
    const isMain = e.agentId === undefined
    if (isMain) {
      mainCalls += 1
      await lead($, 'act').catch(() => undefined)
    }
    try {
      return await next(e)
    } finally {
      await hit($).catch(() => undefined)
      if (isMain) {
        mainCalls = Math.max(0, mainCalls - 1)
        if (mainCalls === 0) await lead($, 'think').catch(() => undefined)
      }
    }
  })

  on('turn.complete', async ($, e, next) => {
    const agentId = e.agentId
    const success = e.reason === 'answer' && !e.isAborted
    if (agentId === undefined) {
      const at = await $.clock.now()
      const ended = await update(
        $,
        battle,
        (b): Battle =>
          b.turnId !== undefined && (b.turnId !== e.turnId || b.answered !== undefined)
            ? b
            : {
                ...b,
                main: 'rest',
                mainAt: at,
                turnId: e.turnId,
                answered: success,
                task: b.task && e.usage ? { ...b.task, tokens: tokenCount(e.usage) } : b.task,
              },
      )
      if (ended?.turnId === e.turnId) mainCalls = 0
      await finishBoss($).catch(() => undefined)
      await update($, now, () => at)
    }
    if (agentId) {
      const at = await $.clock.now()
      await update($, agents, (list) =>
        list.map((a): AgentRun => {
          if (a.agentId !== agentId || a.status !== 'running') return a
          // A run whose steps went unseen still gets the turn's own sum.
          const fallback = a.steps === 0 && e.usage
          return {
            ...a,
            status: success ? 'done' : 'failed',
            endedAt: at,
            tokens: e.usage ? tokenCount(e.usage) : a.tokens,
            ...(fallback && e.usage
              ? {
                  model: e.usage.model || a.model,
                  costUsd: costOf(e.usage.model || a.model, e.usage, false),
                }
              : {}),
          }
        }),
      )
      await finishBoss($).catch(() => undefined)
      await update($, now, () => at)
    }
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const s = tr()
    const ui = $.ui.resolve(e)
    const { Box, Text, Button } = ui
    const list = await read($, agents)
    const live = list.flatMap((a) => (a.status === 'running' && a.agentId ? [a.agentId] : []))
    const f = await read($, flow)
    const p: Panel = await read($, panel)
    // The atom schedules one-second refreshes. A step, resize or view change
    // can also redraw the SVG between ticks, so sample the render time too.
    const at = Math.max(await read($, now), await $.clock.now(), ...list.map((a) => a.startedAt))

    const running = list.filter((a) => a.status === 'running').reverse()
    const finished = list.filter((a) => a.status !== 'running').reverse()
    const planned = plannedOf(f, list)
    const t = totals(list, at)
    // The pane already shows Yok's name.
    const title = f && !f.isFinished ? f.title : ''

    const toggleCompact = (
      <Button
        key="compact"
        label={p.isCompact ? s.expand : s.collapse}
        plain
        onPress={() => update($, panel, (prev) => ({ ...prev, isCompact: !prev.isCompact }))}
      />
    )
    const order = (value: string): Promise<void> => {
      const prompt = value.trim()
      return startRun($, { prompt, description: clip(prompt.split('\n')[0] ?? '', 48), type: 'general-purpose' })
    }
    const showResult = async (id: string): Promise<void> => {
      await update($, panel, (prev): Panel => ({ ...prev, openResult: prev.openResult === id ? undefined : id }))
    }
    const theme = p.theme ?? 'yok'
    const themeButton = (
      <Button
        key="theme"
        label={theme === 'christmas' ? '❄ Christmas ⇄' : '✦ Yok ⇄'}
        onPress={() => selectTheme($)}
      />
    )
    const toggleDone = (
      <Button
        key="done"
        label={`${p.isDoneCollapsed ? (isRtl() ? '◂' : '▸') : '▾'} ${s.finished} · ${finished.length}`}
        plain
        onPress={() => update($, panel, (prev) => ({ ...prev, isDoneCollapsed: !prev.isDoneCollapsed }))}
      />
    )
    const isEmpty = list.length === 0 && planned.length === 0
    const summary = `≈${fmtCost(t.cost)}, ${fmtTokens(t.tokens)} ${s.tokensWord}, ${fmtTime(t.time)}`

    if (e.surface === 'desktop' && 'Svg' in ui) {
      const { Svg, Input } = ui
      // Columns are as wide as the app font's digits, eight pixels or a little
      // more, so this only says where to cut text. Drawings take the whole slot.
      const W = Math.max(240, (e.props.bodyColumns || 40) * 8 - 8)
      const toggleBattle = (
        <Button
          key="battle"
          label={p.isBattleHidden ? s.battleShow : s.battleHide}
          plain
          onPress={() => showBattle($, !!p.isBattleHidden)}
        />
      )
      const direction = isRtl() ? 'row-reverse' : 'row'
      const scenerySwitch = (key: 'sky' | 'scroll' | 'stats', option: SceneryOption) => {
        const enabled = !p[option]
        const track = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 16"><rect y="1" width="26" height="14" rx="7" fill="${enabled ? '#229c76' : '#878791'}"/><circle cx="${enabled ? 19 : 7}" cy="8" r="5" fill="#fff"/></svg>`
        return (
          <Button
            key={key}
            label={`${s[key]} · ${enabled ? s.enabled : s.disabled}`}
            plain
            onPress={() => toggleScenery($, option)}
          >
            <Box flexDirection={direction} gap="sm" alignItems="center">
              <Svg source={track} width={26} height={16} alt="" />
              <Text size="footnote">{s[key]}</Text>
            </Box>
          </Button>
        )
      }
      const controls = (
        <Box flexDirection="column" gap="sm" paddingY="xs">
          <Box flexDirection={direction} alignItems="center" gap="sm" flexWrap="wrap">
            {themeButton}
            {toggleCompact}
            {toggleBattle}
          </Box>
          {!p.isBattleHidden ? (
            <Box flexDirection={direction} gap={2} flexWrap="wrap" alignItems="center">
              {scenerySwitch('sky', 'opaqueSky')}
              {scenerySwitch('scroll', 'freezeScenery')}
              {scenerySwitch('stats', 'hideStats')}
            </Box>
          ) : null}
        </Box>
      )
      const section = (key: string, text: string) => (
        <Text key={key} dimColor>
          {text}
        </Text>
      )
      const stopAll = live.length > 1 && (
        <Button key="stop-all" label={`${s.stopAll} · ${live.length}`} plain onPress={() => stopRuns($, live)} />
      )
      const icon = (
        key: string,
        label: string,
        kind: Parameters<typeof iconSvg>[0],
        onPress: () => Promise<void>,
      ) => (
        <Button key={key} label={label} plain onPress={onPress}>
          <Svg source={iconSvg(kind)} alt="" width={ICON} height={ICON} />
        </Button>
      )
      // The drawing takes what the column of buttons leaves; the column keeps its width when empty, so rows line up.
      const row = (key: string, drawing: ReturnType<typeof section>, buttons: ReturnType<typeof section>[]) => (
        <Box key={key} flexDirection={isRtl() ? 'row-reverse' : 'row'} alignItems="center" gap="xs">
          <Box flexGrow={1} width={0} minWidth={0}>
            {drawing}
          </Box>
          <Box flexDirection="column" alignItems="center" justifyContent="center" gap={0} width={4} flexShrink={0}>
            {buttons}
          </Box>
        </Box>
      )
      const frame = (content: ReturnType<typeof section>[]) => <Box flexDirection="column">{content}</Box>
      if (p.isCompact) {
        return frame([
          controls,
          ...(stopAll ? [stopAll] : []),
          <Svg
            key="compact-row"
            source={compactSvg(W, list, planned, t, at, theme)}
            alt={`${list.length} ${s.agentsCount}, ${summary}`}
            width={FULL_W}
            height={32}
          />,
        ])
      }
      const head = (body: ReturnType<typeof section>, more: ReturnType<typeof section> | false = false) => (
        <Box flexDirection={isRtl() ? 'row-reverse' : 'row'} justifyContent="space-between" alignItems="center">
          {body}
          {more}
        </Box>
      )
      return frame([
        controls,
        <Svg
          key="header"
          source={headerSvg(W, title, t)}
          alt={title ? `${title}: ${summary}` : summary}
          width={FULL_W}
          height={headerHeight(title)}
        />,
        <Box key="order-row" flexDirection="column" paddingY="sm">
          <Input key="order" placeholder={s.order} submitLabel={s.start} onSubmit={(value) => order(value)} />
        </Box>,
        ...(isEmpty ? [head(<Text dimColor>{s.empty}</Text>)] : []),
        ...(running.length > 0 ? [head(section('h-run', `${s.running} · ${running.length}`), stopAll)] : []),
        ...running.map((a) =>
          row(
            a.id,
            <Svg
              source={agentSvg(W, a, at, theme)}
              alt={`${heroName(heroOf(a))}, ${a.description}: ${modelName(a.model)}, ${s.isRunning}`}
              width={FULL_W}
              height={66}
            />,
            a.agentId
              ? [icon(`stop-${a.id}`, `${s.stop}: ${a.description}`, 'stop', () => stopRuns($, [a.agentId ?? '']))]
              : [],
          ),
        ),
        ...(finished.length > 0 ? [head(toggleDone)] : []),
        ...(p.isDoneCollapsed
          ? []
          : finished.flatMap((a) => [
              row(
                a.id,
                <Svg
                  source={agentSvg(W, a, at, theme)}
                  alt={`${heroName(heroOf(a))}, ${a.description}: ${modelName(a.model)}, ${s.isFinished}`}
                  width={FULL_W}
                  height={66}
                />,
                [
                  ...(a.answer
                    ? [
                        icon(
                          `result-${a.id}`,
                          `${s.result}: ${a.description}`,
                          p.openResult === a.id ? 'close' : 'result',
                          () => showResult(a.id),
                        ),
                      ]
                    : []),
                  ...(a.prompt
                    ? [icon(`again-${a.id}`, `${s.again}: ${a.description}`, 'again', () => startRun($, a))]
                    : []),
                ],
              ),
              ...(a.answer && p.openResult === a.id
                ? [
                    <Box
                      key={`answer-${a.id}`}
                      flexDirection="column"
                      padding="sm"
                      backgroundColor="userMessageBackground"
                    >
                      <Text>{a.answer}</Text>
                    </Box>,
                  ]
                : []),
            ])),
        ...(planned.length > 0 ? [head(section('h-plan', `${s.planned} · ${planned.length}`))] : []),
        ...planned.map((pl) =>
          row(
            `plan-${pl.n}`,
            <Svg
              source={plannedSvg(W, pl, at, theme)}
              alt={`${pl.n}. ${pl.title}: ${s.isPlanned}`}
              width={FULL_W}
              height={46}
            />,
            [],
          ),
        ),
      ])
    }

    const controls = (
      <Box flexDirection={isRtl() ? 'row-reverse' : 'row'} gap={1}>
        {themeButton}
        {toggleCompact}
      </Box>
    )

    // Terminal: the same content in text rows.
    const cols = Math.max(24, e.props.bodyColumns || 40)
    const barW = Math.max(6, Math.min(20, cols - 34))
    const row = (a: AgentRun) => {
      const tier = tierOf(a.type)
      const color = colorOf(tier)
      const ctx = ctxOf(a)
      const progress = progressOf(a)
      const model = runModel(a)
      const steps = a.stepTotal ? `${a.stepDone ?? 0}/${a.stepTotal}${a.stepNote ? ' ' + a.stepNote : ''} · ` : ''
      return (
        <Box key={a.id} flexDirection="column" marginBottom={1}>
          <Box flexDirection="row" gap={1}>
            <Text color={color}>▣</Text>
            <Text bold wrap="truncate-end">
              {a.description || a.type}
            </Text>
            <Text color={a.status === 'failed' ? 'red' : a.status === 'done' ? 'green' : color}>
              {STATUS_GLYPH[a.status]}
            </Text>
          </Box>
          <Text dimColor wrap="truncate-end">
            {'  '}
            {heroName(heroOf(a))} · {tier === 'other' ? a.type : tierWord(tier)} · {model}
            {a.round > 1 ? ` · ${s.round} ${a.round}` : ''}
          </Text>
          <Text wrap="truncate-end">
            {'  '}
            {progress === null ? (
              <Text dimColor>{ctxBar(ctx, barW)}</Text>
            ) : (
              <Text color={color}>{ctxBar(progress * 100, barW)}</Text>
            )}
            <Text dimColor>
              {' '}
              {steps}
              {s.ctx} {ctx}% · {fmtTokens(a.contextTokens)} ≈{fmtCost(a.costUsd)} {fmtTime(elapsed(a, at))}
            </Text>
          </Text>
        </Box>
      )
    }

    return (
      <Box flexDirection="column">
        <Box flexDirection="row" justifyContent="space-between">
          <Text bold wrap="truncate-end">
            {title}
          </Text>
          {controls}
        </Box>
        <Text dimColor>
          ≈{fmtCost(t.cost)} · {fmtTokens(t.tokens)} {s.tokensWord} · {fmtTime(t.time)}
        </Text>
        {p.isCompact ? (
          <Text wrap="truncate-end">
            {[...running, ...finished].map((a) => (
              <Text key={a.id} color={colorOf(tierOf(a.type))}>
                {STATUS_GLYPH[a.status]}{' '}
              </Text>
            ))}
            {planned.map((pl) => (
              <Text key={`plan-${pl.n}`} dimColor>
                ◷{' '}
              </Text>
            ))}
          </Text>
        ) : (
          <Box flexDirection="column" marginTop={1}>
            {isEmpty && <Text dimColor>{s.empty}</Text>}
            {running.length > 0 && (
              <Text dimColor>
                {s.running} · {running.length}
              </Text>
            )}
            {running.map(row)}
            {finished.length > 0 && toggleDone}
            {!p.isDoneCollapsed && finished.map(row)}
            {planned.length > 0 && (
              <Text dimColor>
                {s.planned} · {planned.length}
              </Text>
            )}
            {planned.map((pl) => {
              const tier = pl.tier in TIER_COLOR ? pl.tier : 'other'
              return (
                <Box key={`plan-${pl.n}`} flexDirection="column" marginBottom={1}>
                  <Text dimColor wrap="truncate-end">
                    <Text color={colorOf(tier)}>▢</Text> {pl.n}. {pl.title} ◷
                  </Text>
                  <Text dimColor wrap="truncate-end">
                    {'  '}
                    {heroName(dogAt(pl.n - 1))} · {tierWord(tier)} · {tierModel(tier)}
                    {pl.after.length ? ` · ${s.after} ${pl.after.join(', ')}` : ''}
                  </Text>
                </Box>
              )
            })}
          </Box>
        )}
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const f = await read($, flow)
    const p = await read($, panel)
    const hasBattle = e.surface === 'desktop' && !p.isBattleHidden
    if (f === null && !hasBattle) return next(e)
    // Draw this row with the other mods' bands beneath it. Claude Code's own placeholder ({ type: 'engine' }) is
    // never nested: the desktop drops a band that nests it.
    const drawn = await Promise.resolve(next(e)).catch(() => null)
    const below =
      drawn && typeof drawn === 'object' && (drawn as { type?: string }).type !== 'engine' ? drawn : null

    const ui = $.ui.resolve(e)
    const { Box, Text, Button } = ui
    const list = await read($, agents)
    const crewButton = (crew: number) => (
      <Button key="oyt" label={`×${crew}`} plain onPress={() => void togglePane($)} />
    )
    const dismiss = (
      <Button key="agents-dismiss" label="✕" plain role="dismiss" onPress={() => update($, flow, () => null)} />
    )

    // The terminal's element table is completed with an `Svg` that draws nothing: test the surface too.
    if (e.surface !== 'terminal' && 'Svg' in ui) {
      const { Svg } = ui
      const at = Math.max(await read($, now), await $.clock.now())
      const columns = e.props.bodyColumns || 100
      const line = (drawing: ReturnType<typeof crewButton>, buttons: ReturnType<typeof crewButton>[]) => (
        <Box flexDirection={isRtl() ? 'row-reverse' : 'row'} alignItems="center" gap={1}>
          <Box flexGrow={1} width={0} minWidth={0}>
            {drawing}
          </Box>
          {buttons}
        </Box>
      )
      const stripWidth = Math.max(180, columns * 8 - 40 - ICON - 8)
      const strip = hasBattle ? battleStrip(stripWidth, await read($, battle), list, at, f, p) : null
      // Sibling controls keep the close target separate from the clickable scene.
      const battleRow =
        strip &&
        line(
          <Button key="battle-open" label={tr().openPanel} plain onPress={() => openPane($)}>
            <Svg source={strip.source} alt={strip.alt} width={FULL_W} height={strip.height} />
          </Button>,
          [
            <Button key="battle-hide" label={tr().battleHide} plain onPress={() => showBattle($, false)}>
              <Svg source={iconSvg('close')} alt="" width={ICON} height={ICON} />
            </Button>,
          ],
        )
      const onEdge = p.opaqueSky === false
      const active = list.filter((a) => a.status === 'running')
      const leaderPose: JobPose = active.length
        ? active.some((a) => a.activity === 'act')
          ? 'run'
          : 'think'
        : f?.isFinished
          ? list.some((a) => a.status === 'failed')
            ? 'ko'
            : 'win'
          : 'wait'
      return (
        <Box flexDirection="column" gap="xs">
          {!onEdge && battleRow}
          {f &&
            line(
              // The width is for cutting the title alone: the drawing takes what the two buttons leave.
              <Svg
                source={rowSvg(f, Math.max(180, columns * 8 - 96), leaderPose, at, p.theme)}
                alt={`${heroName('yok')} · ${f.title}: ${label(f)}, ${Math.round(ratio(f) * 100)}%`}
                width={FULL_W}
                height={H}
              />,
              [crewButton(list.length + plannedOf(f, list).length), dismiss],
            )}
          {below}
          {onEdge && battleRow}
        </Box>
      )
    }
    if (f === null) return next(e)

    const percent = `${Math.round(ratio(f) * 100)}%`
    const cols = e.props.bodyColumns
    const titleW = Math.max(8, Math.min(30, f.title.length + 2, Math.floor(cols / 3)))
    const width = Math.max(6, Math.min(40, cols - titleW - 32))
    return (
      <Box flexDirection="column">
        <Box flexDirection="row" gap={2}>
          <Box width={titleW} flexShrink={0}>
            <Text color={f.isFinished ? DONE : ACCENT}>● </Text>
            <Text wrap="truncate-end">{f.title}</Text>
          </Box>
          <Text color={f.isFinished ? DONE : ACCENT}>{barText(f, width)}</Text>
          <Text bold>{label(f)}</Text>
          <Text dimColor>{percent}</Text>
          <Text color={CLAY}>▣</Text>
          {crewButton(list.length + plannedOf(f, list).length)}
          {dismiss}
        </Box>
        {below}
      </Box>
    )
  })
}
