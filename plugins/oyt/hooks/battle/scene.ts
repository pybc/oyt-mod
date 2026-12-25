import { GROUND, renderField } from './field.ts'
import type { Fighter } from './field.ts'
export type { Fighter } from './field.ts'
import { isBossAt } from './stages.ts'
import { LAND_MS } from './timing.ts'
import { FINISH_MS, lifePhase } from './boss-life.ts'
import type { Battle, Theme } from '../../types'
import { skyAt, hourOf, scrollClock } from './sky.ts'
// The team attacks the wave throughout a turn. Stage progress is separate.
// Tools advance ordinary encounters. Only batch success clears a boss.
export const LEAVE_MS = 3600
export const CHEER_MS = 3000

const FONT = 'ui-monospace,SFMono-Regular,Menlo,monospace'

export const freshBattle = (kills = 0): Battle => ({ kills, main: 'rest', mainAt: 0 })

// One hit on the monster in front; the last one it can take brings the next.
export const struck = (b: Battle, at: number): Battle => {
  // Tool calls advance minion encounters. Boss damage is visual until
  // the whole job succeeds, so even long jobs stay in the same arena.
  if (b.bossKillAt !== undefined) return b
  return isBossAt(b.kills) ? { ...b, hitAt: at } : { ...b, kills: b.kills + 1, hitAt: at, killAt: at }
}

export const rewardBoss = (b: Battle, at: number): Battle =>
  isBossAt(b.kills) && b.bossKillAt === undefined ? { ...b, kills: b.kills + 1, bossKillAt: at } : b

const since = (at: number, then: number | undefined): number =>
  then === undefined ? Infinity : Math.max(0, at - then)
const CSS = `
.hud{fill:#fff9e8}.faint{fill:#d6e0f6}
.hud,.faint{stroke:#17182e;stroke-width:2.6;paint-order:stroke;stroke-linejoin:round}
.join{animation:join .6s ease-out var(--t,0ms) both}@keyframes join{from{transform:translateX(-70px);opacity:0}}
.leave{animation:leave ${LEAVE_MS}ms ease-in var(--t,0ms) both}@keyframes leave{0%,72%{opacity:1;transform:none}100%{opacity:0;transform:translateX(-26px)}}
@media (prefers-reduced-motion: reduce){.scene *,defs *{animation:none!important}.leave{opacity:0}}`
type Stats = { tokens: number; elapsed: string; start: string }
// Wide strips share one header. On small docks only the boss needs a second row.
const FIELD_HEIGHT = 50
const FLOOR = 4
const taskHud = ({ tokens, elapsed, start }: Stats, width: number) => {
  const count =
    tokens >= 1e6
      ? `${(tokens / 1e6).toFixed(1)}M`
      : tokens >= 10000
        ? `${(tokens / 1000).toFixed(1)}k`
        : String(tokens)
  // Leave room for the stage counter on narrow docks.
  const compact = width < 295
  const timerX = compact ? 59 : 85
  const flagX = timerX + (elapsed.length > 5 ? 76 : 57)
  const showStart = width >= flagX + 140
  const end = flagX + (showStart ? 53 : 0)
  const scale = Math.min(1, Math.max(0.6, (width - 86) / end))
  return `<svg x="100%" overflow="visible"><g transform="translate(-${Math.ceil(end * scale) + 6} 3)${scale < 1 ? ` scale(${scale})` : ''}" data-tokens="${tokens}" data-elapsed="${elapsed}" data-start="${start}" font-family="${FONT}" font-size="10" font-weight="600" fill="#f2f6ff">
<rect width="${end}" height="17" rx="6" fill="#0b1124" fill-opacity=".86"/>
<path fill="#ffcd63" d="M7 4h7v2H7zM6 7h7v2H6zM7 10h7v2H7z"/>
<text x="19" y="12">${count}${compact ? '' : ' tok'}</text>
<g transform="translate(${timerX} 0)" stroke="#74e9c2" stroke-width="1.3" fill="none"><circle cx="5" cy="9" r="4"/><path d="M3 3h4M5 6v3l2 1"/></g>
<text x="${timerX + 14}" y="12">${elapsed}</text>
${showStart ? `<path transform="translate(${flagX} 4)" fill="#95cfff" d="M0 0h8L6 2.5 8 5H1.5v5H0z"/><text x="${flagX + 12}" y="12">${start}</text>` : ''}</g></svg>`
}

export type Scene = {
  theme?: Theme
  stats?: Stats
  battle: Battle
  victoryAt?: number
  opaqueSky?: boolean
  freezeScenery?: boolean
  fighters: Fighter[]
  // Fighters the strip had no room for.
  more: number
  isFighting: boolean
  isResting: boolean
  // About how wide the strip is: what stands far from the party shows only if it fits.
  width: number
  at: number
}
export const battleFrame = ({
  battle,
  theme = 'yok',
  fighters,
  more,
  isFighting,
  isResting,
  width,
  at,
  victoryAt,
  opaqueSky = true,
  freezeScenery,
  stats,
}: Scene) => {
  const finish = victoryAt !== undefined && battle.bossKillAt === victoryAt && isResting
  const age = victoryAt === undefined ? Infinity : since(at, victoryAt)
  const closing = finish && age < FINISH_MS
  const cheerAge = age - (finish ? FINISH_MS : 0)
  const won = isResting && cheerAge < CHEER_MS
  const kills = battle.kills - (finish && won ? 1 : 0)
  const sinceKill = since(at, battle.killAt)
  const sinceTurn = since(at, battle.startedAt)
  const sinceStart = Math.min(sinceKill, sinceTurn)
  const mode = isResting ? 'rest' : isFighting ? 'fight' : 'walk'
  const hour = hourOf(at)
  const stackLabels = !!stats && width < 370
  const boss = isBossAt(kills)
  const dialogueRow = boss && !isResting && width < 620 ? 20 : 0
  const baseline = FIELD_HEIGHT + dialogueRow
  const floor = opaqueSky ? FLOOR : 0
  const height = baseline + floor
  const inset = baseline - GROUND
  const sky = skyAt(hour, GROUND + floor, GROUND, freezeScenery, inset, theme, opaqueSky)
  const elapsed = Math.max(0, at - (battle.startedAt ?? battle.mainAt))
  const life = lifePhase(elapsed - (finish ? age : 0), Math.max(0, elapsed - sinceStart) + LAND_MS)
  const hud = (stage: string) => `${stats ? taskHud(stats, width) : ''}
<g font-family="${FONT}"${won ? ' visibility="hidden"' : ''}><text class="hud" x="10" y="${stackLabels ? 10 : 15}" font-size="10.5" font-weight="700">${stage}</text>
<text class="faint" x="${stackLabels ? 10 : 20 + stage.length * 6.5}" y="${stackLabels ? 20 : 15}" font-size="10">${kills} KO</text></g>`
  const field = renderField({
    theme,
    frozen: freezeScenery,
    fighters,
    kills,
    width,
    elapsed,
    life,
    age,
    sinceStart,
    more,
    resting: isResting,
    boss,
    won,
    closing,
    cheerAge,
    baseline,
    dialogueRow,
    opaqueSky,
  })
  const travel = field.boss || finish ? Math.max(0, elapsed - sinceStart) : elapsed
  const scenery = `<g transform="translate(0,${inset})">${sky.back}${sky.ground}${field.scenery}</g>`
  const clock = `${scrollClock(at, travel)};--stars:-${at % 3200}ms;`
  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${height}" data-hour="${hour.toFixed(3)}">
<style>${CSS}${sky.css}${field.css}</style>
<defs>${sky.defs}${field.defs}<clipPath id="card"><rect width="100%" height="${height}" rx="${opaqueSky ? 7 : 0}"/></clipPath></defs>
<g data-theme="${theme}" data-sky="${opaqueSky ? 'solid' : 'clear'}" class="scene ${mode} yok-office"${field.boss ? ' data-boss="true"' : ''} clip-path="url(#card)" style="${clock}${field.timing}">
${scenery}${field.body}${hud(field.stage)}</g></svg>`
  return { source, height }
}
