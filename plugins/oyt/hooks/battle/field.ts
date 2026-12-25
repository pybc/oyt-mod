import type { Theme } from '../../types'
import { village, flakes, snowCss } from './village.ts'
import { holidayMobs, holidayBosses } from '../art/christmas.ts'
import { plant, ticket, clients, mobs } from '../art/sprites.ts'
import { place, actor, actorCss, skill } from '../art/actors.ts'
import { critical, finalCss, healFx, lifeAt, lifeBar, lifeCss } from './boss-life.ts'
import { victory } from './victory.ts'
import { BOSS_EVERY, stageAt } from './stages.ts'
import { wave } from './wave.ts'
import { SWING_MS, LAND_MS } from './timing.ts'
export type Fighter = {
  key: string
  pose: 'wait' | 'think' | 'run' | 'win' | 'ko'
  joined?: number
  offset?: number
  left?: number
}

// Keep feet on the ground and leave the HUD and Thai dialogue at native size.
export const GROUND = 62
const ACTOR_SCALE = 0.5
// Scale the team about their feet without moving the ground, monsters or camera scale.
const LEAD_SCALE = 1.06
const DOG_SCALE = 1.2

const office = `<pattern id="office" width="180" height="110" patternUnits="userSpaceOnUse" y="-48">
<path fill="#753f58" d="M6 0h5v108H6zM96 0h5v106h-5z"/>
<path fill="#df947a" d="M7 0h3v99H7zM97 0h3v99h-3z"/>
<path fill="#fffbd8" opacity=".16" d="M50 0h25L18 85H0V72zM141 0h14L104 77h-4V60z"/>
<path fill="none" stroke="#693852" stroke-width="1.3" d="M0 22Q45 47 90 22Q135 47 180 22"/>
<path fill="#ffe08a" stroke="#ab6560" d="M18 30h5v5h-5zM43 34h5v5h-5zM65 31h5v5h-5zM108 30h5v5h-5zM134 34h5v5h-5zM155 31h5v5h-5z"/>
<path fill="#ae6965" d="M0 90h180v14H0zM13 87h71v4H13zM124 62h45v35h-45z"/>
<path fill="#653952" d="M18 65h34v20H18zM32 85h6v5h-6zM128 65h37v11h-37zM128 80h37v11h-37z"/>
<path fill="#443757" d="M21 67h28v16H21z"/>
<path fill="#9ae1cb" d="M24 71h14v1H24zM28 74h17v1H28zM24 80h11v1H24zM131 66h3v10h-3zM145 81h5v10h-5zM153 68h4v8h-4z"/>
<path fill="#ffe09b" d="M28 77h12v1H28zM136 67h5v9h-5zM143 65h3v11h-3zM152 83h4v8h-4zM160 82h3v9h-3z"/>
<path fill="#ff907e" d="M148 68h3v8h-3zM132 81h5v10h-5zM140 80h3v11h-3z"/>
<path fill="#ffc788" d="M0 91h180v2H0zM124 61h45v2h-45zM124 76h45v2h-45z"/>
${place(70, 90, plant)}${place(143, 61, plant, 0.85)}
<path fill="#ffd6a0" d="M0 101h180v9H0z"/><path fill="#b87568" d="M0 103h180v1H0zM32 104h1v6h-1zM113 104h1v6h-1z"/>
</pattern>`

const fieldCss = `
.yok-field.yok-run .yok-body{animation:yok-bound 225ms ease-in-out var(--feet) infinite}
@keyframes yok-bound{0%,100%{transform:translateY(1px)}50%{transform:translateY(-2px)}}
.yok-field.yok-run .yok-strideA,.yok-field.yok-run .yok-strideB{animation:yok-step 450ms linear var(--feet) infinite}
.yok-field.yok-run .yok-strideB{animation-delay:calc(var(--feet) - 225ms)}
@keyframes yok-step{
 0%{transform:rotate(-30deg)}22%{transform:translateY(1px) rotate(-3deg)}
 48%{transform:rotate(34deg)}66%{transform:translateY(-4px) rotate(52deg)}
 83%{transform:translateY(-3px) rotate(-9deg)}100%{transform:rotate(-30deg)}}
.yok-run .yok-arm{transform-origin:-7px -26px;animation:yok-pump 450ms ease-in-out var(--feet,var(--beat)) infinite}
@keyframes yok-pump{0%,100%{transform:rotate(-35deg)}50%{transform:rotate(35deg)}}
.yok-jump{animation:yok-jump var(--swing) var(--strike) ease-in-out infinite}
@keyframes yok-jump{0%,42%,100%{transform:none}8%{transform:scaleY(.89)}20%{transform:translate(5px,-6px) rotate(-5deg)}32%{transform:translate(3px,-1px)}}
.yok-fire{animation:yok-shot var(--swing) linear var(--strike) infinite}
.yok-follow{animation:yok-shot var(--swing) linear calc(var(--strike) + 360ms) infinite}
@keyframes yok-shot{0%,16%{opacity:0;transform:scale(.5)}19%{opacity:1;transform:none}29%{transform:translate(calc(var(--distance) * .5),var(--arc)) rotate(12deg)}38%{opacity:1;transform:translate(var(--distance),var(--dy))}41%,100%{opacity:0;transform:translate(var(--distance),var(--dy)) scale(.25)}}
.yok-impact{animation:yok-impact var(--swing) linear var(--strike) infinite}
@keyframes yok-impact{0%,37%,51%,100%{opacity:0;transform:scale(.25)}40%{opacity:1;transform:scale(1)}47%{opacity:.3;transform:scale(1.4) rotate(35deg)}}
.yok-impact2{animation-delay:calc(var(--strike) + 360ms)}
.yok-thought{animation:yok-pulse 1.2s ease-in-out var(--beat) infinite}
@keyframes yok-pulse{50%{transform:translateY(-2px);opacity:.55}}
.yok-guard{animation:yok-brace 1200ms ease-in-out var(--strike) infinite}
@keyframes yok-brace{15%{transform:translate(-3px,2px)}23%,56%{transform:translate(5px,-1px)}}
.yok-office[data-boss] :is(.yok-strideA,.yok-strideB){animation:none}
.yok-boss{animation:yok-recoil 1200ms ease-in-out var(--strike) infinite;transform-origin:0 0}
@keyframes yok-recoil{5%{transform:translate(-3px,-2px)}37%,50%,67%,80%{transform:none;filter:none}40%,70%{transform:translate(4px,-2px) rotate(7deg);filter:brightness(1.7)}}
.yok-arrive{animation:yok-in .8s ease-out var(--entry) both}
@keyframes yok-in{0%{opacity:0;transform:translate(54px,-36px)}70%{opacity:1;transform:scaleY(.86)}}
.yok-ticket{animation:yok-ticket 1800ms var(--post) linear infinite}
@keyframes yok-ticket{0%,8%,74%,100%{opacity:0}10%{opacity:1;transform:none}37%{transform:translate(calc(var(--mail) * .5),-16px) rotate(-25deg)}66%{opacity:1;transform:translate(var(--mail),3px) rotate(35deg)}73%,100%{transform:translate(var(--mail),9px) rotate(80deg)}}
.yok-stamp{animation:yok-stamp 1.4s ease-out var(--finish) both}
@keyframes yok-stamp{0%,36%{opacity:0;transform:scale(2)}43%,80%{opacity:1;transform:rotate(-8deg)}100%{opacity:0}}
@media(prefers-reduced-motion:reduce){.yok-fire,.yok-follow,.yok-impact,.yok-ticket,.yok-stamp{display:none}}
`

const mobArt = (winter: boolean) => (index: number) => {
  const roster = winter ? holidayMobs : mobs
  const m = roster[index % roster.length]!
  return {
    art: `<g data-mob="${m.name}">${place(20, 44, m.art)}</g>`,
    top: winter ? 18 : 16,
    flies: m.name === 'inbox' || m.name === 'present',
  }
}
const shadow = '<ellipse rx="18" ry="2.5" fill="#512638" opacity=".32"/>'
const flash =
  '<path fill="#fff7bc" stroke="#f58f42" d="M0 -10L2 -3L9 -6L4 0L11 2L3 3L4 10L-1 4L-8 8L-4 1L-10 -2L-2 -3Z"/>'

function projectile(key: string, from: number, target: number) {
  const isLeader = key === 'yok',
    power = skill(key)
  const scale = isLeader ? LEAD_SCALE : DOG_SCALE
  const start = from + Math.round((isLeader ? 21 : 17) * scale)
  const y = GROUND - Math.round((isLeader ? 28 : 19) * scale)
  const impact = place(
    target,
    45,
    `<g class="yok-impact">${flash}</g>${isLeader ? `<g class="yok-impact yok-impact2">${flash}</g>` : ''}`,
  )
  const effect = `<g class="yok-fire"><path fill="${power.tag}" d="M-19 -1h15v2h-15zM-12 3h6v1h-6z"/>${power.shot}</g>`
  return `<g data-skill="${key}" style="--distance:${target - start}px;--arc:${isLeader ? -6 : -36}px;--dy:${45 - y}px">
    ${place(start, y, effect + (isLeader ? `<g class="yok-follow">${flash}</g>` : ''))}${impact}</g>`
}

type Stage = {
  theme: Theme
  frozen?: boolean
  fighters: Fighter[]
  kills: number
  width: number
  elapsed: number
  life: number
  age: number
  sinceStart: number
  more: number
  resting: boolean
  boss: boolean
  won: boolean
  closing: boolean
  cheerAge: number
  baseline: number
  dialogueRow: number
  opaqueSky: boolean
}

export function renderField({
  theme,
  frozen,
  fighters,
  kills,
  width,
  elapsed,
  life,
  age,
  sinceStart,
  more,
  resting,
  boss,
  won,
  closing,
  cheerAge,
  baseline,
  dialogueRow,
  opaqueSky,
}: Stage) {
  const winter = theme === 'christmas'
  const footShadow = opaqueSky ? shadow : ''
  const count = fighters.length - 1
  const worldWidth = width / ACTOR_SCALE
  const gap = Math.min(148, Math.max(48, Math.round(worldWidth * 0.21)))
  const spacing = Math.max(29, Math.min(52, Math.floor((worldWidth - gap - 102) / Math.max(1, count))))
  const leaderX = 28 + count * spacing,
    target = leaderX + gap,
    span = (target + 68) * ACTOR_SCALE
  const offset = Math.max(0, Math.round(width * 0.45 - span * 0.5))
  const arena = boss && (!resting || closing)
  const bossIndex = Math.floor(kills / BOSS_EVERY) % clients.length
  const client = clients[bossIndex]!
  const seasonal = winter ? holidayBosses[bossIndex] : undefined
  const waveArt =
    !resting && !boss
      ? wave(
          (width - offset) / ACTOR_SCALE - target,
          target,
          gap,
          { age: elapsed, period: SWING_MS, actorScale: ACTOR_SCALE },
          mobArt(winter),
        )
      : null
  const stage = arena ? client.name : `STAGE ${stageAt(kills)}`
  const rows: string[] = [],
    shots: string[] = []
  for (const [index, f] of fighters.entries()) {
    const leader = index === 0,
      x = leader ? leaderX : 28 + (index - 1) * spacing
    const y = leader || !opaqueSky ? GROUND : GROUND - 2 + (index % 2) * 3
    const speed = skill(f.key).period
    const phase = (elapsed + (f.offset ?? 0)) % speed
    const clock = `style="--strike:-${phase}ms;--swing:${speed}ms;--feet:-${(elapsed + index * 77) % 450}ms;--beat:-${(elapsed + index * 317) % 2400}ms;--settle:-${Math.min(1000, Math.max(0, f.left ?? cheerAge))}ms"`
    const active = !resting && f.left === undefined && f.pose !== 'ko'
    const pose = closing || active ? 'run' : f.pose
    const act = actor(f.key, pose, true, theme)
    const think =
      active && f.pose === 'think'
        ? '<g class="yok-thought"><path fill="#fffaf0" stroke="#3e243a" d="M-9 -39h12v7h-7l-3 3v-3h-2Z"/><path fill="#38283c" d="M-7 -36h2v1h-2zM-4 -36h2v1h-2zM-1 -36h2v1h-2z"/></g>'
        : ''
    const motion = active ? (arena && leader ? 'yok-guard' : 'yok-jump') : 'yok-still'
    const wrap = f.left !== undefined ? 'leave' : (f.joined ?? 999) < 600 ? 'join' : 'yok-present'
    const figureArt = `<g class="${motion}">${act}${leader ? place(-12, -17, think) : think}</g>`
    const figure = place(x, y, footShadow + place(0, 0, figureArt, leader ? LEAD_SCALE : DOG_SCALE))
    const body =
      closing && leader
        ? `<g class="finishLead" style="transform-origin:${x}px ${GROUND}px">${figure}</g>`
        : figure
    rows.push(
      `<g ${clock} data-pose="${f.pose}"><g class="${wrap}" style="--t:-${f.left ?? f.joined ?? 0}ms">${body}</g></g>`,
    )
    if (active) shots.push(`<g ${clock}>${projectile(f.key, x, target)}</g>`)
  }
  const human = place(
    0,
    0,
    `<g data-yok-boss="${client.name}">${client.art}${seasonal ? place(0, seasonal.y, seasonal.hat) : ''}</g>`,
    0.9,
  )
  let bubble = ''
  let encounter = waveArt?.row ?? '',
    fx = waveArt?.sparks ?? ''
  if (closing) {
    encounter = critical(target, leaderX + 17, place(target, GROUND, human), lifeAt(life), '#5bffce')
    fx = place(
      target - 22,
      38,
      '<g class="yok-stamp"><rect x="-43" y="-10" width="86" height="20" rx="3" stroke="#2b926b" stroke-width="2" fill="#ecffe9"/><text font-size="14" fill="#156745" font-weight="900" y="5" text-anchor="middle" font-family="monospace">APPROVED</text></g>',
    )
  } else if (arena) {
    // A running agent can be adopted before a local turn provides a start time.
    const sinceLanding = Math.max(0, (Number.isFinite(sinceStart) ? sinceStart : elapsed) - LAND_MS)
    const turn = Math.floor(sinceLanding / (6 * SWING_MS)),
      healing = life >= 5400 && life < 6840
    const dialogue = seasonal ?? client
    const lines = healing ? dialogue.heal : dialogue.lines
    const text = lines[(healing ? turn : turn * 2 + (life >= 3000 ? 1 : 0)) % lines.length]!
    const bubbleWidth = Math.min(width - 8, Math.ceil(text.length * 6.8) + 18)
    const anchor = target * ACTOR_SCALE
    // Reserve the stage and token labels at the ends of the shared header.
    const left = dialogueRow ? 4 : 138
    const right = dialogueRow ? width - 4 : width - 226
    const bubbleX = Math.max(left - offset, Math.min(anchor + 24, right - offset) - bubbleWidth)
    const pointer = Math.min(bubbleWidth - 10, Math.max(10, anchor - bubbleX))
    bubble = place(
      bubbleX,
      dialogueRow + 1,
      `<rect width="${bubbleWidth}" height="16" rx="6" fill="#fffbf0" stroke="#503049"/>
      <path d="M${pointer - 4} 15h8l-6 3z" fill="#fffbf0"/>
      <text x="${bubbleWidth / 2}" y="12" font-size="11.5" font-weight="600" text-anchor="middle" font-family="Thonburi,sans-serif" fill="#372538">${text}</text>`,
    )
    encounter = place(target, GROUND, footShadow + `<g class="yok-arrive"><g class="yok-boss">${human}</g></g>`)
    encounter = `<g class="healCast">${encounter}</g>`
    fx = place(
      target - 14,
      38,
      `<g class="bossFire" style="--mail:${leaderX - target + 26}px"><g class="yok-ticket">${ticket}</g></g>`,
    )
    fx += healFx(target) + lifeBar(target)
  }
  if (won && !closing) fx = victory(target, cheerAge)
  const trail = more ? `<text class="hud" x="-6" y="${baseline - 21}" font-size="10">+${more}</text>` : ''
  const actors = `<g class="cast" transform="translate(0,${baseline - GROUND * ACTOR_SCALE}) scale(${ACTOR_SCALE})">${encounter}${shots.join('')}${rows.reverse().join('')}${fx}</g>`
  const camera = `translateX(clamp(0px, calc(45% - ${span * 0.5}px), calc(100% - ${span}px)))`
  return {
    stage,
    boss: arena,
    defs: (opaqueSky ? (winter ? village : office) : '') + (waveArt?.defs ?? ''),
    css:
      (opaqueSky && winter && !frozen ? snowCss : '') +
      actorCss +
      fieldCss +
      (waveArt?.css ?? '') +
      (closing ? finalCss : arena ? lifeCss : ''),
    timing: `--snow:-${elapsed % 8000}ms;--core:${target}px;--life:${-life}ms;--finish:${closing ? -age : 0}ms;--lunge:${gap - 34}px;--entry:-${Math.min(800, sinceStart)}ms;--post:-${elapsed % 1800}ms;--strike:-${elapsed % SWING_MS}ms`,
    scenery: opaqueSky
      ? `<g class="near-run" opacity=".50"><rect y="${GROUND - baseline}" height="${baseline}" width="100%" style="width:calc(100% + 180px)" fill="url(#${winter ? 'village' : 'office'})"/></g>${winter ? flakes : ''}`
      : '',
    body: `<g style="transform:${camera}" transform="translate(${offset},0)" shape-rendering="crispEdges">${actors}${trail}${bubble}</g>`,
  }
}
