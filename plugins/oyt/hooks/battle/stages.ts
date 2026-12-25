export const STAGE_SIZE = 5
export const BOSS_EVERY = STAGE_SIZE * 4

export const isBossAt = (kills: number): boolean => (kills + 1) % BOSS_EVERY === 0
export const stageAt = (kills: number): string =>
  `${Math.floor(kills / STAGE_SIZE) + 1}-${(kills % STAGE_SIZE) + 1}`
