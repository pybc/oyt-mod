import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'

import { portraits, DOG_KEYS, actor, actorCss, skill } from './art/actors.ts'
import { dogs, clients, owner } from './art/sprites.ts'
import { lifeAt, lifePhase } from './battle/boss-life.ts'
import { hourOf, lightAt } from './battle/sky.ts'
import { isBossAt, stageAt } from './battle/stages.ts'
import { minionHits } from './battle/wave.ts'
import { battleFrame, type Scene, freshBattle, struck, rewardBoss } from './battle/scene.ts'
import { battleStrip } from './battle/party.ts'

const battleSvg = (scene: Scene) => battleFrame(scene).source
const PORTRAITS = portraits.yok
const PANE = {
  plugin: 'oyt',
  component: 'Pane',
  requestId: 'oyt',
  surface: 'desktop',
  props: {
    title: 'Yok',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const engine = (on: On) => {
  let n = 0
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('settings.read', () => ({ value: {} }))
  on('env.get', () => ({ value: 'en_US.UTF-8' }))
  on('tool.register', (_, e) => ({ value: { tool: `mcp__oyt__${e.name}` } }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('agent.spawn', () => ({ model: 'claude-haiku-4-5', agentId: `a${++n}` }))

  return mock.clock(on)
}

test('every drawing takes the whole width, over a plain background', async ($, on) => {
  engine(on)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await ($.tool.call as (e: unknown) => Promise<unknown>)({
    tool: 'mcp__oyt__progress',
    title: 'Release',
    total: 2,
    tasks: [{ title: 'later', tier: 'light' }],
  })
  await $.agent.spawn({
    prompt: 'x',
    description: 'one',
    subagentType: 'Explore',
    tool_use_id: 'one',
    provider: { plugin: 'engine', tier: 'core' },
    parentModel: 'claude-opus-5-6',
    background: true,
    fork: false,
  })
  const ui = await $.ui.mount({
    ...PANE,
    props: { ...PANE.props, bodyColumns: 200, scroll: { offset: 0, bodyRows: 33 } },
  })
  const drawings = async () =>
    (await ui.findAll({ type: 'Svg' }))
      .map((r) => r.props as { source: string; width?: number })
      .filter((p) => !p.source.includes('viewBox'))
  for (const view of ['full', 'compact']) {
    const all = await drawings()
    expect(all.length > 0).toBe(true)
    expect(all.every((p) => p.source.includes(' width="100%"') && p.width === 4096)).toBe(true)
    expect(all.some((p) => p.source.includes('<pattern'))).toBe(false)
    // Nothing is laid over anything, so nothing can take a button's clicks.
    const boxes = (await ui.findAll({ type: 'Box' })).map((b) => b.props as { position?: string })
    expect(boxes.some((b) => b.position === 'absolute')).toBe(false)
    if (view === 'full') await ui.press({ key: 'compact' })
  }
  await ui.unmount()
})

const spawn = {
  prompt: 'count the files',
  subagentType: 'Explore',
  model: 'haiku',
  provider: { plugin: 'engine', tier: 'core' },
  parentModel: 'claude-opus-5-6',
  background: true,
  fork: false,
} as const

test('stop ends one agent, and stop all ends the rest', async ($, on) => {
  engine(on)
  const stopped: string[] = []
  on('tool.call', { tool: 'TaskStop' }, (_, e) => {
    stopped.push(String(e.task_id))
    return { result: { message: 'ok', task_id: String(e.task_id), task_type: 'local_agent' } }
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (const description of ['one', 'two', 'three'])
    await $.agent.spawn({ ...spawn, description, tool_use_id: description })
  const ui = await $.ui.mount(PANE)
  const row = async (name: string) =>
    (await ui.findAll({ type: 'Svg' }))
      .map((r) => (r.props as { source: string }).source)
      .find((s) => s.includes(`>${name}<`)) ?? ''
  await ui.press({ key: 'stop-a1' })
  expect(stopped.join()).toBe('a1')
  expect((await row('one')).includes('stopped')).toBe(true)
  expect(await ui.find({ key: 'stop-a1' })).toBeUndefined()
  expect((await row('two')).includes('stopped')).toBe(false)
  await ui.press({ key: 'stop-all' })
  expect(stopped.sort().join()).toBe('a1,a2,a3')
  expect((await row('three')).includes('stopped')).toBe(true)
  expect(await ui.find({ key: 'stop-all' })).toBeUndefined()
  await ui.unmount()
})

test('a refused stop leaves the agent running and says so', async ($, on) => {
  engine(on)
  const said: string[] = []
  on('tool.call', { tool: 'TaskStop' }, () => ({ deny: 'no' }))
  on('ui.toast', (_, e) => {
    said.push(JSON.stringify(e))
    return { value: undefined } as never
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.agent.spawn({ ...spawn, description: 'one', tool_use_id: 'one' })
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'stop-a1' })
  expect(await ui.find({ key: 'stop-a1' })).toBeDefined()
  expect(said.length).toBe(1)
  await ui.unmount()
})

test('an agent the engine ended or lost does not keep running in the panel', async ($, on) => {
  const clock = engine(on)
  on(
    'agent.list',
    () =>
      ({
        value: [
          { id: 'a1', description: 'one', type: 'Explore', status: 'killed' },
          { id: 'a3', description: 'three', type: 'Explore', status: 'running' },
        ],
      }) as never,
  )
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (const description of ['one', 'two', 'three'])
    await $.agent.spawn({ ...spawn, description, tool_use_id: description })
  const ui = await $.ui.mount(PANE)
  await clock.advance(3000)
  expect(await ui.find({ key: 'stop-a1' })).toBeUndefined()
  expect(await ui.find({ key: 'stop-a2' })).toBeDefined()
  await clock.advance(9000)
  expect(await ui.find({ key: 'stop-a2' })).toBeUndefined()
  expect(await ui.find({ key: 'stop-a3' })).toBeDefined()
  await ui.unmount()
})

test('run again repeats the request, a typed task starts an agent, and a report opens under its row', async ($, on) => {
  const asked: { prompt: string; description: string; subagentType?: string; model?: string }[] = []
  mock.clock(on)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('settings.read', () => ({ value: {} }))
  on('env.get', () => ({ value: 'en_US.UTF-8' }))
  on('tool.register', (_, e) => ({ value: { tool: `mcp__oyt__${e.name}` } }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('agent.spawn', (_, e) => {
    asked.push({
      prompt: e.prompt,
      description: e.description,
      subagentType: e.subagentType ?? (e as { subagent_type?: string }).subagent_type,
      model: e.model,
    })
    return { model: 'claude-haiku-4-5', agentId: `a${asked.length}` }
  })
  on(
    'agent.list',
    () =>
      ({
        value: asked.map((a, i) => ({
          id: `a${i + 1}`,
          description: a.description,
          type: a.subagentType,
          status: i === 0 ? 'completed' : 'running',
        })),
      }) as never,
  )
  on('agent.report', (_, e) => ({ text: e.text }))
  on('turn.complete', () => ({ text: '' }) as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.agent.spawn({ ...spawn, description: 'one', tool_use_id: 'one' })
  await ($.turn.complete as (e: unknown) => Promise<unknown>)({ agentId: 'a1', reason: 'answer', answer: '' })
  await ($ as unknown as { agent: { report: (e: unknown) => Promise<unknown> } }).agent.report({
    agentId: 'a1',
    subagentType: 'Explore',
    provider: spawn.provider,
    status: 'completed',
    text: '203 files',
  })
  const ui = await $.ui.mount(PANE)
  expect(await ui.find({ type: 'Text', text: /203 files/ })).toBeUndefined()
  await ui.press({ key: 'result-a1' })
  expect(await ui.find({ type: 'Text', text: /203 files/ })).toBeDefined()
  await ui.press({ key: 'again-a1' })
  expect(JSON.stringify(asked[1])).toBe(
    JSON.stringify({ prompt: 'count the files', description: 'one', subagentType: 'Explore', model: 'haiku' }),
  )
  expect(await ui.find({ key: 'stop-a2' })).toBeDefined()
  await ui.input({ key: 'order', text: '  read the log\nand sum it up ' })
  expect(asked[2]?.prompt).toBe('read the log\nand sum it up')
  expect(asked[2]?.subagentType).toBe('general-purpose')
  expect(await ui.find({ key: 'stop-a3' })).toBeDefined()
  await ui.unmount()
})

const BATTLE = {
  plugin: 'oyt',
  component: 'AbovePrompt',
  requestId: 'oyt',
  surface: 'desktop',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: true,
    bodyColumns: 120,
    maxRows: 12,
    scroll: { offset: 0, bodyRows: 12 },
    view: {},
  },
} as const

const fight = async ($: Engine) => {
  const ui = await $.ui.mount(BATTLE)
  const strip = async () =>
    (await ui.findAll({ type: 'Svg' }))
      .map((r) => r.props as { source: string; alt: string })
      .find((p) => p.source.includes('data-sky='))
  return { ui, strip }
}

test('agents join the fight, and leave it once done', async ($, on) => {
  const clock = engine(on)
  on('turn.complete', () => ({ text: '' }) as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (const description of ['one', 'two'])
    await $.agent.spawn({ ...spawn, description, tool_use_id: description })
  const { ui, strip } = await fight($)
  expect((await strip())?.alt.endsWith('3 fighting')).toBe(true)
  expect((await strip())?.source.includes('class="join"')).toBe(true)
  await ($.turn.complete as (e: unknown) => Promise<unknown>)({ agentId: 'a1', reason: 'answer', answer: '' })
  expect((await strip())?.source.includes('class="leave"')).toBe(true)
  expect((await strip())?.source.includes('data-yok="cookie"')).toBe(true)
  await clock.advance(5000)
  expect((await strip())?.source.includes('data-yok="cookie"')).toBe(false)
  expect((await strip())?.source.includes('data-yok="corgi"')).toBe(true)
  await ui.unmount()
})

test('the battle can be put away and brought back, and a broken store costs no tool call', async ($, on) => {
  engine(on)
  on('ui.toast', () => ({ value: undefined }) as never)
  on('store.set', () => {
    throw new Error('full')
  })
  on('tool.call', { tool: 'Bash' }, () => ({ result: 'done' }) as never)
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (let i = 0; i < 4; i++)
    expect(((await $.tool.call({ tool: 'Bash', command: 'ls' })) as { result?: unknown }).result).toBe('done')
  const { ui, strip } = await fight($)
  const pane = await $.ui.mount(PANE)
  await pane.press({ key: 'scroll' })
  expect((await strip())?.source.includes('animation:pass-')).toBe(false)
  await pane.press({ key: 'battle' })
  expect(await pane.find({ key: 'scroll' })).toBeUndefined()
  expect(await strip()).toBeUndefined()
  expect((await ui.find({ type: 'Text' }))?.text).toBe('engine')
  await $.command.run({ command: 'oyt', args: 'battle' } as never)
  expect(await strip()).toBeDefined()
  expect((await strip())?.source.includes('animation:pass-')).toBe(false)
  await pane.unmount()
  await ui.unmount()
})

test('pressing the picture focuses Yok repeatedly and closing only hides the battle', async ($, on) => {
  engine(on)
  const opened: string[] = []
  on('ui.open', (_, e) => {
    opened.push(e.id)
    return { value: { isPlaced: true } }
  })
  on('ui.toast', () => ({ value: undefined }) as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await ($.tool.call as (e: unknown) => Promise<unknown>)({
    tool: 'mcp__oyt__progress',
    title: 'Release',
    total: 2,
  })
  const { ui, strip } = await fight($)
  const pane = await $.ui.mount(PANE)
  opened.length = 0
  await ui.press({ key: 'battle-open' })
  await pane.press({ key: 'sky' })
  await pane.press({ key: 'theme' })
  await ui.press({ key: 'battle-open' })
  expect(opened.join(',')).toBe('oyt,oyt')
  expect((await strip())?.source.includes('data-sky="clear"')).toBe(true)
  await ui.press({ key: 'battle-hide' })
  expect(await strip()).toBeUndefined()
  expect(await ui.find({ key: 'battle-open' })).toBeUndefined()
  expect(await ui.find({ key: 'battle-hide' })).toBeUndefined()
  expect(await ui.find({ key: 'agents-dismiss' })).toBeDefined()
  expect(opened.length).toBe(2)
  await $.command.run({ command: 'oyt', args: 'battle' } as never)
  expect((await strip())?.source.includes('data-theme="christmas"')).toBe(true)
  await ui.press({ key: 'agents-dismiss' })
  expect(await strip()).toBeDefined()
  await pane.unmount()
  await ui.unmount()
})

test('the battle stays hidden across sessions until restored from the panel or command', async ($, on) => {
  engine(on)
  const saved = new Map<string, unknown>()
  on('ui.toast', () => ({ value: undefined }) as never)
  on('store.get', (_, e) => ({ value: saved.get(e.key) }) as never)
  on('store.set', (_, e) => {
    saved.set(e.key, e.value)
    return { value: undefined } as never
  })
  const session = () => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await session()
  const { ui, strip } = await fight($)
  const pane = await $.ui.mount(PANE)
  await ui.press({ key: 'battle-hide' })
  await session()
  expect(await strip()).toBeUndefined()
  // The command only ever shows it, however often it is typed.
  for (let i = 0; i < 2; i++) {
    await $.command.run({ command: 'oyt', args: 'battle' } as never)
    expect(await strip()).toBeDefined()
  }
  await pane.press({ key: 'battle' })
  expect(await strip()).toBeUndefined()
  await session()
  expect(await strip()).toBeUndefined()
  await pane.press({ key: 'battle' })
  expect(await strip()).toBeDefined()
  await session()
  expect(await strip()).toBeDefined()
  await pane.unmount()
  await ui.unmount()
})

test('the field follows local hours through noon and midnight', () => {
  expect(hourOf(new Date(2026, 5, 20, 15, 30).getTime())).toBe(15.5)
  expect(lightAt(0).top).toBe(lightAt(24).top)
  expect(new Set([7, 12, 15, 18, 22].map((h) => lightAt(h).top)).size).toBe(5)
})

test('a missed follow-up leaves the minion alive and a KO stops further damage', () => {
  expect(minionHits([]).length).toBe(0)
  expect(minionHits([0.38])[0]!.hp).toBe(1)
  expect(
    minionHits([0.38, 0.68, 0.82])
      .map((h) => h.hp)
      .join(','),
  ).toBe('1,0')
})

test('boss slots are twenty stage targets apart', () => {
  const bosses = Array.from({ length: 61 }, (_, i) => i + 1).filter((n) => isBossAt(n - 1))
  expect(stageAt(5)).toBe('2-1')
  expect(stageAt(19)).toBe('4-5')
  expect(bosses.join(',')).toBe('20,40,60')
})

test('a boss locks the stage until a single reward and tools cannot skip the next stage', () => {
  const boss = struck(freshBattle(18), 30)
  const hurt = Array.from({ length: 40 }).reduce<ReturnType<typeof freshBattle>>(
    (state, _, i) => struck(state, 100 + i),
    boss,
  )
  expect(hurt.kills).toBe(19)
  expect(hurt.killAt).toBe(30)
  const cleared = rewardBoss(hurt, 4000)
  expect(cleared.kills).toBe(20)
  expect(cleared.bossKillAt).toBe(4000)
  expect(rewardBoss(cleared, 4300)).toBe(cleared)
  expect(struck(cleared, 4500)).toBe(cleared)
})

test('boss life follows a double strike and recovers before the next loop', () => {
  const hp = (t: number) => lifeAt(lifePhase(1656 + t, 800))
  expect(hp(-900)).toBe(1)
  expect(hp(120)).toBe(0.87)
  expect(hp(480)).toBe(0.8)
  expect(hp(5500)).toBe(0.045)
  expect(hp(6160) > hp(5500) && hp(6160) < hp(6600)).toBe(true)
  expect(hp(6800)).toBe(1)
  expect(hp(7320)).toBe(0.87)
})

test('victory waits for the whole party, restores early finishers and starts at the last answer', async ($, on) => {
  const clock = engine(on)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }) as never)
  on('agent.list', () => ({ value: [{ id: 'a2', status: 'running' }] }) as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.turn.start({ text: 'go', turnId: 't' })
  for (const description of ['one', 'two'])
    await $.agent.spawn({ ...spawn, description, tool_use_id: description })
  const { ui, strip } = await fight($)
  const end = (agentId?: string) =>
    ($.turn.complete as (e: unknown) => Promise<unknown>)({ agentId, turnId: 't', reason: 'answer', answer: '' })
  await end('a1')
  // Cookie has completed its own job. The leader waits for the whole team.
  expect((await strip())?.source.includes('yok-win yok-field" data-yok="cookie"')).toBe(true)
  expect((await strip())?.source.includes('yok-win yok-field" data-yok="yok"')).toBe(false)
  await end()
  await clock.advance(5200)
  expect((await strip())?.source.includes('VICTORY')).toBe(false)
  await end('a2')
  const win = (await strip())!.source
  expect(win.includes('VICTORY') && win.includes('class="chest"')).toBe(true)
  for (const key of ['yok', 'cookie', 'corgi'])
    expect(win.includes('yok-win yok-field" data-yok="' + key + '"')).toBe(true)
  await clock.advance(4000)
  expect((await strip())?.source.includes('VICTORY')).toBe(false)
  await ui.unmount()
})

test('a failed, stopped, pending or aborted job blocks victory, past jobs do not', async ($, on) => {
  engine(on)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }) as never)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('tool.call', { tool: 'TaskStop' }, (_, e) => ({
    result: { message: 'ok', task_id: String(e.task_id), task_type: 'local_agent' },
  }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const { ui, strip } = await fight($)
  const begin = (turnId: string) => $.turn.start({ text: 'go', turnId })
  const end = (turnId: string, reason: string, agentId?: string) =>
    ($.turn.complete as (e: unknown) => Promise<unknown>)({ agentId, turnId, reason, answer: '' })
  const won = async () => (await strip())?.source.includes('VICTORY')
  await begin('a')
  await $.agent.spawn({ ...spawn, description: 'one', tool_use_id: 'one' })
  await end('a', 'error', 'a1')
  await end('a', 'answer')
  expect(await won()).toBe(false)
  await begin('b')
  await $.agent.spawn({ ...spawn, description: 'two', tool_use_id: 'two' })
  await $.tool.call({ tool: 'TaskStop', task_id: 'a2' })
  await end('b', 'answer', 'a2')
  await end('b', 'answer')
  expect(await won()).toBe(false)
  await begin('c')
  await end('c', 'aborted')
  expect(await won()).toBe(false)
  await begin('d')
  await end('c', 'answer')
  expect(await won()).toBe(false)
  await $.agent.spawn({ ...spawn, description: 'three', tool_use_id: 'three' })
  await end('d', 'answer', 'a3')
  expect(await won()).toBe(false)
  await end('d', 'answer')
  expect(await won()).toBe(true)
  await begin('e')
  await ($.tool.call as (e: unknown) => Promise<unknown>)({
    tool: 'mcp__oyt__progress',
    title: 'Waiting',
    tasks: [{ title: 'queued', tier: 'light' }],
  })
  await end('e', 'answer')
  expect(await won()).toBe(false)
  await ui.unmount()
})

test('standalone panel jobs have their own outcome after a previous failure', async ($, on) => {
  engine(on)
  on(
    'agent.list',
    () =>
      ({
        value: ['first task', 'second task'].map((description, i) => ({
          id: 'a' + (i + 1),
          description,
          type: 'general-purpose',
          status: 'running',
        })),
      }) as never,
  )
  on('turn.complete', () => ({ text: '' }) as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const { ui, strip } = await fight($)
  const pane = await $.ui.mount(PANE)
  const end = (agentId: string, reason: string) =>
    ($.turn.complete as (e: unknown) => Promise<unknown>)({ agentId, reason, answer: '' })
  await pane.input({ key: 'order', text: 'first task' })
  expect(!!(await pane.find({ key: 'stop-a1' }))).toBe(true)
  await end('a1', 'error')
  expect((await strip())?.source.includes('VICTORY')).toBe(false)
  await pane.input({ key: 'order', text: 'second task' })
  await end('a2', 'answer')
  expect((await strip())?.source.includes('VICTORY')).toBe(true)
  await pane.unmount()
  await ui.unmount()
})

test('unlisted pending work and offscreen failures also veto a win', async ($, on) => {
  engine(on)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }) as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const { ui, strip } = await fight($)
  const end = (turnId: string, reason: string, agentId?: string) =>
    ($.turn.complete as (e: unknown) => Promise<unknown>)({ agentId, turnId, reason, answer: '' })
  await $.turn.start({ text: 'go', turnId: 'a' })
  for (let i = 1; i <= 10; i++) {
    await $.agent.spawn({ ...spawn, description: 'task ' + i, tool_use_id: 'task' + i })
    await end('a', i === 10 ? 'error' : 'answer', 'a' + i)
  }
  await end('a', 'answer')
  expect((await strip())?.source.includes('VICTORY')).toBe(false)
  await $.turn.start({ text: 'go', turnId: 'b' })
  await ($.tool.call as (e: unknown) => Promise<unknown>)({
    tool: 'mcp__oyt__progress',
    title: 'More',
    total: 3,
    done: 1,
  })
  await end('b', 'answer')
  expect((await strip())?.source.includes('VICTORY')).toBe(false)
  await ui.unmount()
})

test('transparent fighters sit below the progress row, nearest the input', async ($, on) => {
  engine(on)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await ($.tool.call as (e: unknown) => Promise<unknown>)({
    tool: 'mcp__oyt__progress',
    title: 'Release',
    total: 2,
  })
  const { ui } = await fight($)
  const pane = await $.ui.mount(PANE)
  const rows = async () =>
    (await ui.findAll({ type: 'Svg' }))
      .map((r) => r.props as { source: string; height: number; alt: string })
      .filter((r) => r.alt)
  expect((await rows())[0]?.source.includes('data-sky="solid"')).toBe(true)
  await pane.press({ key: 'sky' })
  const clear = await rows()
  expect(clear.length).toBe(2)
  expect(clear[1]?.source.includes('data-sky="clear"')).toBe(true)
  expect(clear[1]?.height).toBe(50)
  await pane.press({ key: 'sky' })
  expect((await rows())[0]?.source.includes('data-sky="solid"')).toBe(true)
  await pane.unmount()
  await ui.unmount()
})

test('panel changes sky and scroll independently without hiding fighters and remembers both', async ($, on) => {
  engine(on)
  const saved = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: saved.get(e.key) }) as never)
  on('store.set', (_, e) => {
    saved.set(e.key, e.value)
    return { value: undefined } as never
  })
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  const start = () => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await start()
  const { ui, strip } = await fight($)
  const pane = await $.ui.mount(PANE)
  const get = async () => (await strip())?.source ?? ''
  await $.turn.start({ text: 'start', turnId: '1' })
  expect((await get()).includes('data-sky="solid"')).toBe(true)
  await pane.press({ key: 'sky' })
  expect((await get()).includes('data-sky="clear"')).toBe(true)
  expect((await get()).includes('animation:pass-near')).toBe(true)
  await pane.press({ key: 'compact' })
  await pane.press({ key: 'scroll' })
  expect((await get()).includes('animation:pass-')).toBe(false)
  expect((await get()).includes('class="swarm"')).toBe(true)
  await pane.press({ key: 'compact' })
  expect((await get()).includes('data-sky="clear"')).toBe(true)
  expect((await get()).includes('animation:pass-')).toBe(false)
  await start()
  expect((await get()).includes('data-sky="clear"')).toBe(true)
  expect((await get()).includes('animation:pass-')).toBe(false)
  await pane.press({ key: 'sky' })
  await pane.press({ key: 'scroll' })
  expect((await get()).includes('data-sky="solid"')).toBe(true)
  expect((await get()).includes('animation:pass-near')).toBe(true)
  await pane.unmount()
  await ui.unmount()
})

test('boss survives tools and healing until the last successful agent, then awards exactly one KO', async ($, on) => {
  const clock = engine(on)
  const scores: number[] = []
  on('store.get', (_, e) => ({ value: e.key === 'kills' ? 19 : undefined }) as never)
  on('store.set', (_, e) => {
    if (e.key === 'kills') scores.push(Number(e.value))
    return { value: undefined } as never
  })
  on('agent.list', () => ({ value: [{ id: 'a1', status: 'running' }] }) as never)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }) as never)
  on('tool.call', { tool: 'Bash' }, () => ({ result: 'ok' }) as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const { ui, strip } = await fight($)
  const read = async () => (await strip())!.source
  await $.turn.start({ text: 'go', turnId: 'big' })
  await $.agent.spawn({ ...spawn, description: 'finish', tool_use_id: 'one' })
  for (let i = 0; i < 8; i++) await $.tool.call({ tool: 'Bash', command: 'ls' })
  expect(scores.length).toBe(0)
  const end = (agentId?: string) =>
    ($.turn.complete as (e: unknown) => Promise<unknown>)({ agentId, turnId: 'big', reason: 'answer', answer: '' })
  await end()
  await clock.advance(16800)
  const waiting = await read()
  expect(
    waiting.includes('class="bossHP"') && waiting.includes('class="healCast"') ? 'loop' : (await strip())?.alt,
  ).toBe('loop')
  expect(waiting.match(/CRITICAL|VICTORY/)?.[0]).toBeUndefined()
  await end('a1')
  const ko = await read()
  expect(ko.includes('APPROVED') && ko.includes('DEV BOSS')).toBe(true)
  expect(ko.includes('CRITICAL') && ko.includes('class="finalStrike"') ? 'strike' : (await strip())?.alt).toBe(
    'strike',
  )
  expect(ko.match(/class="(swarm|healCast)"/)?.[0]).toBeUndefined()
  expect((await strip())?.alt.split(' ')[0]).toBe('Critical')
  await clock.advance(600)
  await ui.redraw()
  expect((await read()).match(/--finish:-?\d+ms/)?.[0]).toBe('--finish:-600ms')
  await end('a1')
  await end()
  await clock.advance(1200)
  await ui.redraw()
  expect((await strip())?.alt.split(',')[0]).toBe('Victory')
  expect((await read()).match(/class="chest"/)?.[0]).toBe('class="chest"')
  expect(scores.join(',')).toBe('20')
  await clock.advance(4000)
  expect((await read()).includes('VICTORY')).toBe(false)
  await $.turn.start({ text: 'next', turnId: 'next' })
  expect((await read()).includes('class="swarm"')).toBe(true)
  await ui.unmount()
})

test('a failed job leaves the boss alive for the next task, including a late duplicate answer', async ($, on) => {
  engine(on)
  const scores: number[] = []
  on('store.get', (_, e) => ({ value: e.key === 'kills' ? 39 : undefined }) as never)
  on('store.set', (_, e) => {
    if (e.key === 'kills') scores.push(Number(e.value))
    return { value: undefined } as never
  })
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }) as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const { ui, strip } = await fight($)
  const end = (turnId: string, reason: string, agentId?: string) =>
    ($.turn.complete as (e: unknown) => Promise<unknown>)({ turnId, reason, agentId, answer: '' })
  await $.turn.start({ text: 'go', turnId: 'a' })
  await $.agent.spawn({ ...spawn, description: 'required', tool_use_id: 'worker' })
  await end('a', 'error', 'a1')
  await end('a', 'answer')
  await end('a', 'answer', 'a1')
  expect(scores.length).toBe(0)
  expect((await strip())?.source.includes('CRITICAL')).toBe(false)
  await $.turn.start({ text: 'go', turnId: 'b' })
  await end('a', 'answer')
  expect((await strip())?.source.includes('class="bossHP"')).toBe(true)
  await end('b', 'answer')
  expect((await strip())?.source.includes('CRITICAL')).toBe(true)
  expect(scores.join(',')).toBe('40')
  await ui.unmount()
})

test('task stats combine step usage, settle turn totals once and freeze after the last worker', async ($, on) => {
  const clock = engine(on)
  const saved = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: saved.get(e.key) }) as never)
  on('store.set', (_, e) => {
    saved.set(e.key, e.value)
    return { value: undefined } as never
  })
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  const usage = (input_tokens: number) => ({
    model: 'claude-haiku-4-5',
    input_tokens,
    output_tokens: 4,
    cache_read_input_tokens: 8,
    cache_creation_input_tokens: 2,
  })
  on('turn.step', async function* (_, e) {
    return {
      turnId: e.turnId,
      index: e.index,
      answer: '',
      toolUses: [],
      stopReason: 'end_turn',
      usage: usage(10),
    } as never
  })
  on('turn.complete', () => ({ text: '' }) as never)
  const step = async (index: number, agentId?: string) => {
    const stream = ($.turn.step as (e: unknown) => AsyncIterable<unknown>)({
      turnId: 't',
      index,
      agentId,
      messageCount: 1,
      model: 'claude-haiku-4-5',
    })
    for await (const _ of stream) void _
  }
  const end = (n: number, agentId?: string) =>
    ($.turn.complete as (e: unknown) => Promise<unknown>)({
      turnId: 't',
      agentId,
      answer: '',
      reason: 'answer',
      usage: usage(n),
    })
  const start = () => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await start()
  const { ui, strip } = await fight($)
  const pane = await $.ui.mount(PANE)
  const hud = async () =>
    (await strip())?.source
      .match(/data-tokens="(\d+)" data-elapsed="([^"]+)" data-start="(\d\d:\d\d)"/)
      ?.slice(1, 3)
      .join(' ')
  expect(await hud()).toBe(undefined)
  await $.turn.start({ text: 'go', turnId: 't' })
  await step(0)
  await step(1)
  await step(1)
  expect(await hud()).toBe('48 0:00')
  await $.agent.spawn({ ...spawn, description: 'one', tool_use_id: 'one' })
  await step(0, 'a1')
  await clock.advance(1200)
  await ui.redraw()
  expect(await hud()).toBe('72 0:01')
  await end(50)
  await step(2)
  expect(await hud()).toBe('88 0:01')
  await clock.advance(1000)
  await end(20, 'a1')
  await clock.advance(7000)
  await ui.redraw()
  expect(await hud()).toBe('98 0:02')
  await $.turn.start({ text: 'next', turnId: 'u' })
  await step(3)
  expect(await hud()).toBe('0 0:00')
  await pane.press({ key: 'compact' })
  await pane.press({ key: 'stats' })
  expect(await hud()).toBe(undefined)
  await start()
  await $.turn.start({ text: 'next', turnId: 'v' })
  expect(await hud()).toBe(undefined)
  await pane.press({ key: 'stats' })
  expect(await hud()).toBe('0 0:00')
  await pane.unmount()
  await ui.unmount()
})

test('worker totals survive a follow-up, progress row cleanup and duplicate starts', async ($, on) => {
  const clock = engine(on)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }) as never)
  const end = (turnId: string, n: number, agentId?: string) =>
    ($.turn.complete as (e: unknown) => Promise<unknown>)({
      turnId,
      agentId,
      answer: '',
      reason: 'answer',
      usage: {
        model: 'claude-haiku-4-5',
        input_tokens: n,
        output_tokens: 0,
        cache_read_input_tokens: 0,
        cache_creation_input_tokens: 0,
      },
    })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const { ui, strip } = await fight($)
  const tokens = async () => (await strip())?.source.match(/data-tokens="(\d+)"/)?.[1]
  await $.turn.start({ turnId: 'a', text: 'go' })
  await $.agent.spawn({ ...spawn, description: 'one', tool_use_id: 'one' })
  await end('a', 40)
  await clock.advance(1500)
  await $.turn.start({ turnId: 'b', text: 'follow-up' })
  await end('a', 20, 'a1')
  expect(await tokens()).toBe('60')
  expect((await strip())?.source.includes('data-elapsed="0:01"')).toBe(true)
  await $.turn.start({ turnId: 'b', text: 'duplicate' })
  expect(await tokens()).toBe('60')
  await ($.tool.call as (e: unknown) => Promise<unknown>)({
    tool: 'mcp__oyt__progress',
    title: 'New plan',
    finished: true,
  })
  expect(await tokens()).toBe('60')
  await end('b', 15)
  expect(await tokens()).toBe('75')
  await $.turn.start({ turnId: 'c', text: 'new task' })
  expect(await tokens()).toBe('0')
  await ui.unmount()
})

test('both themes keep the prompt strip compact across waves, bosses and idle time', () => {
  for (const theme of ['yok', 'christmas'] as const) {
    for (const width of [235, 732]) {
      for (const kills of [0, 19]) {
        for (const main of ['rest', 'act'] as const) {
          const battle = { ...freshBattle(kills), main, startedAt: 0 }
          const strip = battleStrip(width, battle, [], 5000, null, { theme })
          expect(strip.height).toBe(width < 620 && kills === 19 && main === 'act' ? 74 : 54)
          expect(strip.source.match(/^<svg [^>]*height="(\d+)"/)?.[1]).toBe(String(strip.height))
        }
      }
    }
  }
})

test('transparent mode puts the team at the prompt edge with two scrolling layers and no floor', () => {
  for (const theme of ['yok', 'christmas'] as const) {
    for (const kills of [0, 19]) {
      const battle = { ...freshBattle(kills), main: 'act' as const, startedAt: 0 }
      const { height, source } = battleStrip(732, battle, [], 5000, null, { theme, opaqueSky: false })
      expect(height).toBe(50)
      expect(source.includes('data-sky="clear"')).toBe(true)
      expect(/id="(sky|village|office|soil|snow)"|snowfall/.test(source)).toBe(false)
      for (const layer of ['far', 'near']) {
        expect(source.includes(`animation:pass-${layer}`)).toBe(true)
        expect(source.includes(`fill="url(#${layer})"`)).toBe(true)
      }
      expect(source.includes(theme === 'christmas' ? 'data-lane="winter"' : 'data-lane="park"')).toBe(true)
      expect(source.includes('data-yok="yok"')).toBe(true)
      const transform = source.match(/<g class="cast" transform="translate\(0,(-?[\d.]+)\) scale\(([\d.]+)\)"/)
      expect(Number(transform?.[1]) + 62 * Number(transform?.[2])).toBe(height)
    }
  }
})

test('larger teammates stay anchored below boss dialogue in both compact themes', () => {
  for (const theme of ['yok', 'christmas'] as const) {
    for (const opaqueSky of [false, true]) {
      const { height, source } = battleFrame({
        theme,
        opaqueSky,
        battle: { ...freshBattle(19), main: 'act', startedAt: 0 },
        width: 732,
        at: 2500,
        more: 0,
        isFighting: true,
        isResting: false,
        fighters: [
          { key: 'yok', pose: 'run' },
          { key: 'cookie', pose: 'run' },
        ],
      })
      expect(height).toBe(opaqueSky ? 54 : 50)
      const lead = Number(source.match(/scale\(([\d.]+)\)"><g class="yok-guard"/)?.[1])
      const dog = Number(source.match(/scale\(([\d.]+)\)"><g class="yok-jump"/)?.[1])
      expect(lead > 1 && dog >= 1.15).toBe(true)
      const bubble = source.match(
        /translate\([^,]+,([\d.]+)\) scale\(1\)"><rect width="\d+" height="(\d+)" rx="6" fill="#fffbf0"/,
      )
      // Allow for the 58-unit Santa hat plus three units of running and bracing motion.
      expect(Number(bubble?.[1]) + Number(bubble?.[2]) + 61 * lead * 0.5 <= 50).toBe(true)
    }
  }
})

test('scaled minions keep pace with the scrolling ground', () => {
  const battle = { ...freshBattle(), main: 'act' as const, startedAt: 0 }
  const { source } = battleStrip(732, battle, [], 5000)
  const scale = Number(source.match(/scale\(([\d.]+)\)"><g class="swarm"/)?.[1])
  const flight = Number(source.match(/@keyframes advance\{\s*0%\{transform:translateX\((\d+)px/)?.[1])
  // Six ranks travel for 5.18 swings at 128 screen pixels per swing.
  expect(Math.abs(flight * scale - 5.18 * 128) < 1).toBe(true)
})

test('boss HP starts below the stats even when space is tight', () => {
  const svg = battleSvg({
    battle: { ...freshBattle(19), main: 'act', startedAt: 0 },
    width: 340,
    more: 0,
    at: 5000,
    fighters: [{ key: 'yok', pose: 'run' }],
    isFighting: true,
    isResting: false,
    stats: { tokens: 1042100, elapsed: '1:12:59', start: '10:35' },
  })
  expect(svg.includes('class="bossHP"')).toBe(true)
  expect(svg.includes(',21) scale(1)"><rect')).toBe(true)
  expect(svg.includes('>10:35</text>')).toBe(true)
  expect(/<svg x="100%"[^>]*><g transform="translate\(-\d+ 3\)" data-tokens="1042100"/.test(svg)).toBe(true)
  expect(svg.includes('<text class="hud" x="10"')).toBe(true)
})

test('Yok assigns Cookie first. Bosses stay out of waves', async ($, on) => {
  engine(on)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.turn.start({ turnId: 'yok-start', text: 'go' })
  await $.agent.spawn({ ...spawn, description: 'test', tool_use_id: 'test' })
  const pane = await $.ui.mount(PANE)
  const { ui, strip } = await fight($)
  const body = (await strip())?.source ?? ''
  expect(body.includes('data-yok="yok"') && body.includes('data-yok="cookie"')).toBe(true)
  expect(body.includes('class="swarm"') && body.includes('data-mob="bug"')).toBe(true)
  expect(body.includes('data-yok-boss=')).toBe(false)
  const rows = (await pane.findAll({ type: 'Svg' })).map((r) => (r.props as { source: string }).source).join('')
  expect(rows.includes('>Cookie<') && rows.includes('portrait-cookie" data-status="think"')).toBe(true)
  await pane.unmount()
  await ui.unmount()
})

test('Yok and nine dogs have five poses, keeps Cookie uncollared and packs every skill', () => {
  const keys = ['yok', ...DOG_KEYS]
  expect(keys.length).toBe(10)
  expect(new Set(keys.map((k) => skill(k).skill)).size).toBe(10)
  for (const k of keys) {
    const pictures = PORTRAITS[k]!
    expect(new Set(Object.values(pictures)).size).toBe(5)
    for (const pose of ['wait', 'think', 'run', 'win', 'ko'] as const) {
      expect(pictures[pose].includes('yok-' + pose + ' yok-panel')).toBe(true)
      expect(pictures[pose].includes('data-yok="' + k + '"')).toBe(true)
      expect(actorCss.includes('.yok-' + pose + ' ')).toBe(true)
    }
  }
  expect(PORTRAITS.cookie!.run.includes('yok-highFive')).toBe(true)
  expect(PORTRAITS.cookie!.win.includes('yok-belly')).toBe(true)
  expect(dogs.cookie.coat.includes('#292832')).toBe(true)
  expect(Object.values(PORTRAITS.cookie!).some((s) => /#ff8265|#ffd466/.test(s))).toBe(false)
  expect(actorCss.includes('prefers-reduced-motion')).toBe(true)
})

test('Yok keeps the same cap, glasses, knit and shoulder bag across panel and battle poses', () => {
  for (const pose of ['wait', 'think', 'run', 'win', 'ko'] as const) {
    for (const sprite of [PORTRAITS.yok![pose], actor('yok', pose, true)]) {
      for (const part of [owner.cap, owner.glasses, owner.knit, owner.bag, owner.hair, owner.board]) {
        expect(!!part && sprite.includes(part)).toBe(true)
      }
    }
  }
})

test('Yok fights only office monsters between bosses and keeps all 10 fighters below the SVG limit', () => {
  const team = ['yok', ...DOG_KEYS]
  const show = (kills: number, at: number) =>
    battleSvg({
      battle: { ...freshBattle(kills), main: 'act', startedAt: 0 },
      at,
      width: 1024,
      more: 3,
      isFighting: true,
      isResting: false,
      fighters: team.map((key, i) => ({ key, pose: 'run', offset: i * 37 })),
      stats: { tokens: 42100, elapsed: '32:16', start: '17:36' },
    })
  for (const kills of [0, 18, 20, 40, 60, 80]) {
    const scene = show(kills, 4235)
    expect(scene.includes('data-yok-boss=') || scene.includes('class="bossHP"')).toBe(false)
    for (const key of ['bug', 'inbox', 'deadline']) expect(scene.includes('data-mob="' + key + '"')).toBe(true)
    for (const key of team) expect(scene.includes('data-skill="' + key + '"')).toBe(true)
    expect(scene.includes('data-start="17:36"') && scene.includes('id="office"')).toBe(true)
    expect(scene.length < 131072 && !/undefined|NaN|Infinity/.test(scene)).toBe(true)
  }
  for (const [i, client] of clients.entries()) {
    const kills = i * 20 + 19
    const scene = show(kills, 1900)
    expect(scene.includes('data-yok-boss="' + client.name + '"')).toBe(true)
    expect(scene.includes('class="bossHP"') && !scene.includes('class="swarm"')).toBe(true)
    expect(scene.length < 131072 && !/undefined|NaN|Infinity/.test(scene)).toBe(true)
    expect(scene.includes(client.lines[0])).toBe(true)
    expect(show(kills, 7300).includes(client.heal[0])).toBe(true)
  }
  expect(show(19, 2000).includes('โค้ดผมมันตีลังกา')).toBe(true)
  expect(show(99, 2000).includes('DEV BOSS')).toBe(true)
  const ba = [2000, 5000, 7300, 9200, 12200, 14500].map((t) => show(39, t))
  for (const q of [...clients[1].lines, ...clients[1].heal]) {
    expect(q.endsWith('?') && ba.some((frame) => frame.includes(q))).toBe(true)
  }
})

test('Yok reserves dialogue space even with stats hidden and honors scenery controls', () => {
  const draw = (withStats: boolean) =>
    battleSvg({
      battle: { ...freshBattle(39), startedAt: 0, main: 'act' },
      at: 12400,
      width: 295,
      more: 0,
      isFighting: true,
      isResting: false,
      opaqueSky: false,
      freezeScenery: true,
      fighters: [
        { key: 'yok', pose: 'think' },
        { key: 'cookie', pose: 'think' },
      ],
      stats: withStats ? { tokens: 800, elapsed: '0:12', start: '18:30' } : undefined,
    })
  const small = draw(false)
  expect(small.includes('ลูกค้าคอนเฟิร์มเวอร์ชันไหนคะ?')).toBe(true)
  expect(small.includes('data-sky="clear"') && !small.includes('animation:pass-')).toBe(true)
  expect(small.includes('data-tokens')).toBe(false)
  expect(small.match(/height="(\d+)"/)?.[1]).toBe(draw(true).match(/height="(\d+)"/)?.[1])
  expect(small.includes('class="yok-thought"')).toBe(true)
})

test('Yok failed worker prevents approval and leaves both Yok and worker in defeat', async ($, on) => {
  engine(on)
  on('store.get', (_, e) => ({ value: e.key === 'kills' ? 19 : undefined }) as never)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }) as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const { ui, strip } = await fight($)
  await $.turn.start({ turnId: 't', text: 'go' })
  await $.agent.spawn({ ...spawn, description: 'test', tool_use_id: 'test' })
  const end = (reason: string, agentId?: string) =>
    ($.turn.complete as (e: unknown) => Promise<unknown>)({ turnId: 't', agentId, reason, answer: '' })
  await end('answer')
  await end('aborted', 'a1')
  const src = (await strip())!.source
  expect(/APPROVED|VICTORY|class="bossHP"/.test(src)).toBe(false)
  expect(src.includes('yok-ko yok-field" data-yok="cookie"')).toBe(true)
  expect(src.includes('yok-ko yok-field" data-yok="yok"')).toBe(true)
  await ui.unmount()
})

test('Yok can resume a boss with a running agent before the first local turn', () => {
  const scene = battleSvg({
    battle: freshBattle(39),
    at: 12400,
    width: 248,
    more: 0,
    isFighting: true,
    isResting: false,
    fighters: [
      { key: 'yok', pose: 'wait' },
      { key: 'cookie', pose: 'run' },
    ],
  })
  expect(scene.includes('ลูกค้าคอนเฟิร์มเวอร์ชันไหนคะ?')).toBe(true)
  expect(/NaN|Infinity|undefined/.test(scene)).toBe(false)
})

test('Yok solo boss dialogue can extend past the boss on a narrow strip', () => {
  const scene = battleSvg({
    battle: { ...freshBattle(39), startedAt: 0, main: 'act' },
    at: 12400,
    width: 235,
    more: 0,
    isFighting: true,
    isResting: false,
    fighters: [{ key: 'yok', pose: 'run' }],
  })
  const width = Number(scene.match(/<rect width="(\d+)" height="\d+" rx="6" fill="#fffbf0"/)?.[1])
  expect(width >= 182 && width <= 227).toBe(true)
})

test('Yok opens the panel for regular agents once, with a theme picker', async ($, on) => {
  engine(on)
  const opened: string[] = []
  on('ui.open', (_, e) => {
    opened.push(e.id + ' ' + e.title)
    return { value: { isPlaced: true } }
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (const id of ['one', 'two']) await $.agent.spawn({ ...spawn, description: id, tool_use_id: id })
  expect(opened.join(',')).toBe('oyt Yok')
  const pane = await $.ui.mount(PANE)
  expect(await pane.find({ key: 'theme' })).toBeDefined()
  await pane.unmount()
})

test(
  'manual mode still supports /oyt open and the Thai controls',
  { options: { autoOpen: false, language: 'th' } },
  async ($, on) => {
    engine(on)
    const opened: string[] = []
    on('ui.open', (_, e) => {
      opened.push(e.id)
      return { value: { isPlaced: true } }
    })
    await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
    await $.agent.spawn({ ...spawn, description: 'one', tool_use_id: 'one' })
    expect(opened.length).toBe(0)
    await $.command.run({ command: 'oyt', args: 'open' } as never)
    expect(opened.join(',')).toBe('oyt')
    const pane = await $.ui.mount(PANE)
    expect((await pane.find({ key: 'battle' }))?.text).toBe('ซ่อนฉากต่อสู้')
    await pane.unmount()
  },
)

test('/oyt christmas changes both surfaces, survives reload and keeps the active party', async ($, on) => {
  engine(on)
  const saved = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: saved.get(e.key) }) as never)
  on('store.set', (_, e) => {
    saved.set(e.key, e.value)
    return { value: undefined } as never
  })
  const start = () => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const choose = (args: string) => $.command.run({ command: 'oyt', args } as never)
  await start()
  await $.agent.spawn({ ...spawn, description: 'one', tool_use_id: 'one' })
  const pane = await $.ui.mount(PANE)
  const { ui, strip } = await fight($)
  const scene = async () => (await strip())!.source
  const icons = async () =>
    (await pane.findAll({ type: 'Svg' })).map((i) => (i.props as { source: string }).source).join('')
  expect((await scene()).includes('id="office"')).toBe(true)
  await choose(' Christmas ')
  expect((await scene()).includes('id="village"')).toBe(true)
  expect((await scene()).includes('data-mob="gingerbread"')).toBe(true)
  expect((await icons()).includes('data-theme="christmas"')).toBe(true)
  expect((await icons()).includes('>Cookie<')).toBe(true)
  await pane.press({ key: 'compact' })
  await pane.press({ key: 'theme' })
  expect((await scene()).includes('id="office"')).toBe(true)
  await pane.press({ key: 'theme' })
  expect((await icons()).includes('data-theme="christmas"')).toBe(true)
  expect(saved.get('theme')).toBe('christmas')
  await start()
  expect((await scene()).includes('id="village"')).toBe(true)
  await choose('yok')
  expect(saved.get('theme')).toBe('yok')
  expect((await scene()).includes('id="office"')).toBe(true)
  await pane.unmount()
  await ui.unmount()
})

function assertSpriteGroups(svg: string) {
  expect(svg.match(/<g[ >]/g)?.length).toBe(svg.match(/<\/g>/g)?.length)
  expect(/<[^>]*<|NaN|undefined|Infinity/.test(svg)).toBe(false)
}

test('Holiday outfits render in all five poses, including the panel and full party', () => {
  const keys = ['yok', ...DOG_KEYS]
  for (const key of keys)
    for (const pose of ['wait', 'think', 'run', 'win', 'ko'] as const) {
      const art = portraits.christmas[key]![pose]
      assertSpriteGroups(art)
      assertSpriteGroups(actor(key, pose, true, 'christmas'))
      expect(art !== portraits.yok[key]![pose]).toBe(true)
    }
  const draw = (kills: number, freezeScenery = false) =>
    battleSvg({
      theme: 'christmas',
      battle: { ...freshBattle(kills), startedAt: 0, main: 'act' },
      at: 2500,
      width: 840,
      isFighting: true,
      isResting: false,
      more: 0,
      freezeScenery,
      opaqueSky: true,
      fighters: keys.map((key) => ({ key, pose: 'run' })),
    })
  for (const k of [0, 19, 39, 59, 79]) {
    const svg = draw(k)
    assertSpriteGroups(svg)
    expect(svg.length < 131072).toBe(true)
    expect(svg.includes('id="village"') && svg.includes('data-sky="solid"')).toBe(true)
    expect(svg.includes('class="bossHP"')).toBe(k > 0)
    expect(svg.includes('class="swarm"')).toBe(k === 0)
    expect(svg.includes('@keyframes snowfall')).toBe(true)
  }
  expect(draw(0, true).includes('@keyframes snowfall')).toBe(false)
})

test('A corrupt local score and unknown theme do not prevent loading or changing scenes', async ($, on) => {
  engine(on)
  on(
    'store.get',
    (_, e) => ({ value: e.key === 'kills' ? 27.5 : e.key === 'theme' ? 'unknown' : undefined }) as never,
  )
  on('store.set', () => {
    throw new Error('storage unavailable')
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const { ui, strip } = await fight($)
  expect((await strip())?.source.includes('id="office"')).toBe(true)
  expect((await strip())?.source.includes('STAGE 1-1')).toBe(true)
  await $.command.run({ command: 'oyt', args: 'christmas' } as never)
  expect((await strip())?.source.includes('id="village"')).toBe(true)
  await ui.unmount()
})
