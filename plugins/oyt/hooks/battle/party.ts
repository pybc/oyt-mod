import { type AgentRun, type Battle, type Flow, type Panel } from '../../types'
import { DOG_KEYS, type JobPose } from '../art/actors.ts'
import { FINISH_MS } from './boss-life.ts'
import { type Fighter } from './field.ts'
import { BATTLE_HEIGHT, CHEER_MS, LEAVE_MS, battleSvg } from './scene.ts'
import { stageAt } from './stages.ts'
import { plannedOf } from '../core/flow.ts'
import { fmtTime } from '../core/usage.ts'
import { heroOf, poseOf } from '../core/roster.ts'

export type SceneryOption = 'opaqueSky' | 'freezeScenery' | 'hideStats'
export const outstanding = (list: AgentRun[], f: Flow | null): boolean => {
  if (list.some((a) => a.status === 'running')) return true
  if (!f || f.isFinished) return false
  const members = list.filter((a) => !a.pastBattle)
  return f.running > 0 || plannedOf(f, members).length > 0 || f.total > Math.max(f.done, members.length)
}

// Check all runs before trimming the party to the viewport. Completing a
// monster, including a boss, cannot advance this clock.
export const victoryTime = (b: Battle, list: AgentRun[], f: Flow | null): number | undefined => {
  if (b.main !== 'rest' || b.answered === false || (b.turnId !== undefined && !b.answered)) return
  if (outstanding(list, f)) return
  const members = list.filter((a) => !a.pastBattle)
  if (!members.length && !b.answered) return
  if (members.some((a) => a.status !== 'done' || a.isStopped || a.endedAt === undefined)) return
  return Math.max(b.mainAt, ...members.map((a) => a.endedAt!))
}

const taskStats = (b: Battle, list: AgentRun[], at: number, resting: boolean) => {
  const members = list.filter((a) => !a.pastBattle)
  if (!b.task && !members.length) return
  const start = Math.min(b.task?.startedAt ?? Infinity, ...members.map((a) => a.startedAt))
  const end = resting ? Math.max(start, b.mainAt, ...members.map((a) => a.endedAt ?? 0)) : at
  const date = new Date(start)
  const local = [date.getHours(), date.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':')
  const main = b.task ? b.task.carried + b.task.tokens : 0
  const tokens = members.reduce((sum, a) => sum + a.tokens, main)
  return { tokens, start: local, elapsed: fmtTime(Math.floor((end - start) / 1000) * 1000) }
}

export const battleStrip = (
  W: number,
  b: Battle,
  list: AgentRun[],
  at: number,
  f: Flow | null = null,
  options: Pick<Panel, SceneryOption | 'theme'> = {},
): { source: string; alt: string; height: number } => {
  const victoryAt = victoryTime(b, list, f)
  const finale = victoryAt !== undefined && b.bossKillAt === victoryAt
  const isCheering =
    victoryAt !== undefined && at >= victoryAt && at - victoryAt < CHEER_MS + (finale ? FINISH_MS : 0)
  const crew = list.filter(
    (a) => !a.pastBattle && (isCheering || a.status === 'running' || at - (a.endedAt ?? 0) < LEAVE_MS),
  )
  const slots = Math.max(1, Math.min(DOG_KEYS.length, Math.floor((W - 178) / 43)))
  const shown = crew.slice(0, slots)
  const running = list.filter((a) => a.status === 'running')
  const isResting = b.main === 'rest' && running.length === 0
  const stats = options.hideStats ? undefined : taskStats(b, list, at, isResting)
  const key = 'yok'
  const failed =
    isResting && ((b.answered === false && at - b.mainAt < LEAVE_MS) || crew.some((a) => a.status === 'failed'))
  const pose: JobPose =
    b.main === 'act' ? 'run' : b.main === 'think' ? 'think' : isCheering ? 'win' : failed ? 'ko' : 'wait'
  const fighters: Fighter[] = [
    { key, pose },
    ...shown.map((run): Fighter => {
      if (isCheering) return { key: heroOf(run), pose: 'win' }
      const member: Fighter = { key: heroOf(run), pose: poseOf(run) }
      return run.status === 'running'
        ? {
            ...member,
            joined: Math.max(0, at - run.startedAt),
            // Stagger even duplicate heroes spawned together, independent of slot.
            offset: [...run.id].reduce((v, c) => (v * 31 + c.charCodeAt(0) * 67) % 220, 0),
          }
        : { ...member, left: Math.max(0, at - (run.endedAt ?? at)) }
    }),
  ]
  return {
    height: BATTLE_HEIGHT,
    source: battleSvg({
      stats,
      theme: options.theme,
      opaqueSky: options.opaqueSky,
      freezeScenery: options.freezeScenery,
      battle: b,
      fighters,
      victoryAt: isCheering ? victoryAt : undefined,
      more: crew.length - shown.length,
      isFighting: b.main === 'act' || running.some((a) => a.activity === 'act'),
      isResting,
      width: W,
      at,
    }),
    alt:
      finale && at - victoryAt < FINISH_MS
        ? 'Critical hit · Boss defeated'
        : isCheering
          ? `Victory, ${crew.length + 1} heroes`
          : `Stage ${stageAt(b.kills)}, ${b.kills} monsters beaten, ${1 + running.length} fighting`,
  }
}
