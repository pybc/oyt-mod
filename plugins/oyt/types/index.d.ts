export type Phase = 'plan' | 'design' | 'delegate' | 'review' | 'close'

export type PlannedTask = {
  title: string
  tier: string
  after: number[]
}

export type Flow = {
  title: string
  total: number
  done: number
  running: number
  phase: Phase
  isFinished: boolean
  /** Resume the result pose when the progress band is redrawn. */
  finishedAt?: number
  tasks: PlannedTask[]
}

export type AgentStatus = 'running' | 'done' | 'failed'

export type AgentRun = {
  id: string
  agentId?: string
  type: string
  description: string
  model: string
  effort?: string
  status: AgentStatus
  startedAt: number
  endedAt?: number
  contextTokens: number
  contextMax: number
  tokens: number
  costUsd: number
  steps: number
  round: number
  /** Still in the history panel, no longer a member of this fight. */
  pastBattle?: boolean
  hero?: number
  /** What the run was asked, and the model asked for, so it can be run again. */
  prompt?: string
  askedModel?: string
  /** Its report, cut to a few thousand characters. */
  answer?: string
  /** Ended by a person or by Claude, not by an error. */
  isStopped?: boolean
  /** A model request is out (`think`), or it answered and tools run (`act`). */
  activity?: 'think' | 'act'
  /** Self-reported by the worker through the `step` tool. */
  stepDone?: number
  stepTotal?: number
  stepNote?: string
}

export type Theme = 'yok' | 'christmas'
export type Panel = {
  theme?: Theme
  isCompact: boolean
  isDoneCollapsed: boolean
  autoOpenedFor: string
  /** The run whose report is open under its row. */
  openResult?: string
  /** The battle strip is put away. */
  isBattleHidden?: boolean
  opaqueSky?: boolean
  freezeScenery?: boolean
  hideStats?: boolean
}

/** The fight above the prompt, moved by the session's own tool calls. */
export type Battle = {
  /** Live main usage plus prior turns and workers removed from the panel. */
  task?: { startedAt: number; tokens: number; carried: number; lastStep: number }
  kills: number
  hitAt?: number
  killAt?: number
  /** Success timestamp anchoring the critical hit and victory. Cleared for the next job. */
  bossKillAt?: number
  /** What Claude itself is doing, and since when. */
  main: 'rest' | 'think' | 'act'
  mainAt: number
  turnId?: string
  answered?: boolean
  /** When the turn under way began: the first monster walks in then. */
  startedAt?: number
}

declare module 'claude-code' {
  interface PluginState {
    oyt: {
      flow: Flow | null
      agents: AgentRun[]
      panel: Panel
      now: number
      battle: Battle
    }
  }
}
