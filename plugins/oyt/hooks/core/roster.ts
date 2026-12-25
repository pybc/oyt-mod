import { type AgentRun } from '../../types'
import { DOG_KEYS, CAST } from '../art/actors.ts'

export const dogAt = (slot: number) => DOG_KEYS[slot % DOG_KEYS.length] ?? 'cookie'
export const heroName = (key: string) => CAST[key]?.name ?? 'Yok'
export const heroColor = (key: string) => CAST[key]?.color ?? '#e85a73'
// Keep the assigned agent's name even after failure.
export const heroOf = (a: AgentRun): string => dogAt(a.hero ?? 0)

export const poseOf = (a: AgentRun): 'run' | 'think' | 'win' | 'ko' =>
  a.status === 'failed' ? 'ko' : a.status === 'done' ? 'win' : a.activity === 'act' ? 'run' : 'think'
