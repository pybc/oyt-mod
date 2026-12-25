import { HIT_AT, FOLLOW_AT, SWING_MS } from './timing.ts'

// Five two-hit combos, then the boss spends a beat casting. The leader's
// first hit after landing anchors the loop, even across tool redraws.
const LOOP = 6 * SWING_MS
const HALF = ((FOLLOW_AT - HIT_AT) * SWING_MS) / 100
const pct = (ms: number) => ((ms * 100) / LOOP).toFixed(3) + '%'
const steps: [number, number][] = []
for (const [i, health] of [0.87, 0.8, 0.68, 0.61, 0.48, 0.41, 0.29, 0.22, 0.1, 0.045].entries()) {
  const t = Math.floor(i / 2) * SWING_MS + (i % 2) * HALF
  steps.push([t, steps.at(-1)?.[1] ?? 1], [t + 120, health])
}
steps.push([5460, 0.045], [5750, 0.045], [6040, 0.26], [6370, 0.72], [6680, 1], [LOOP, 1])

export const lifePhase = (elapsed: number, firstVisible: number) => {
  const hit = (SWING_MS * HIT_AT) / 100
  const first = Math.ceil((firstVisible - hit) / SWING_MS) * SWING_MS + hit
  return (elapsed - first) % LOOP
}

// Sample the same piecewise curve for a seamless handoff to the final strike.
export function lifeAt(phase: number) {
  if (phase <= 0) return 1
  for (let i = 1; i < steps.length; i++) {
    const [end, hp] = steps[i]!
    if (phase > end) continue
    const [start, prev] = steps[i - 1]!
    return prev + ((hp - prev) * (phase - start)) / (end - start)
  }
  return 1
}

const cycle = (name: string) => `animation:${name} ${LOOP}ms linear var(--life) infinite both`
export const lifeCss = `
.lifeFill{${cycle('health')}}
@keyframes health{${steps.map(([t, hp]) => pct(t) + '{transform:scaleX(' + hp + ')}').join('')}}
.regen{${cycle('regen')}}
@keyframes regen{0%,75%,97%,100%{opacity:0}78%,92%{opacity:1}}
.healCast{transform-origin:var(--core) 62px;${cycle('castHeal')}}
@keyframes castHeal{0%,75%,97%,100%{transform:none;filter:none}79%{transform:scale(1.12,.8)}84%,89%{transform:translateY(-4px) scale(.95,1.07);filter:brightness(1.65) drop-shadow(0 0 3px #63ffb6)}93%{transform:scale(1.05,.94)}}
.mendRing{${cycle('expandHeal')}}
@keyframes expandHeal{0%,76%{transform:scale(.35);opacity:0}80%{opacity:1}90%,100%{transform:scale(1.32);opacity:0}}
.mendSigns{${cycle('riseHeal')}}
@keyframes riseHeal{0%,76%{transform:translateY(12px);opacity:0}81%,89%{opacity:1}96%,100%{transform:translateY(-16px);opacity:0}}
.bossFire{${cycle('cover')}}
@keyframes cover{0%,74%,97%,100%{opacity:1}76%,94%{opacity:0}}
@media(prefers-reduced-motion:reduce){.regen,.mendSigns,.mendRing{display:none}}`

const hpBar = (
  x: number,
  fill: string,
) => `<g transform="translate(${x},2)"><g class="bossHP" shape-rendering="crispEdges">
<path fill="#231624" stroke="#ffb45a" d="M-36 3L-32 0H32L36 3L32 6H-32Z"/>
<g transform="translate(-30,1)">${fill}</g><path fill="#341528" opacity=".7" d="M-11 0h2v6h-2zM9 0h2v6H9z"/></g></g>`

export const lifeBar = (x: number) =>
  hpBar(
    x,
    `<g class="lifeFill"><path fill="#f42f45" d="M0 0h60v4H0z"/><path fill="#ff9274" d="M0 0h60v1H0z"/><path class="regen" fill="#60ff9c" d="M0 0h60v4H0z"/></g>`,
  )

export const healFx = (x: number) => `<g transform="translate(${x},36)">
<g class="regen" fill="#71ffb3"><ellipse cy="22" rx="30" ry="4" opacity=".55"/>
<path opacity=".45" d="M-30 21V-7l4 6v22zM26 21v-38l4 9v29zM-21 20V4h2v16zM18 20V0h2v20z"/></g>
<g class="mendRing" fill="none" stroke="#8affc5" stroke-width="2"><ellipse rx="25" ry="18"/><ellipse rx="29" ry="7" transform="rotate(-18)"/></g>
<g class="mendSigns" stroke="#053526" stroke-width="2" paint-order="stroke" fill="#83ffaf">
<path d="M-33 -9h3v4h4v3h-4v4h-3v-4h-4v-3h4zM30 4h3v4h4v3h-4v4h-3v-4h-4V8h4zM-18 10h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/>
<text x="0" y="0" text-anchor="middle" font-family="monospace" font-size="11" font-weight="900">+ HP</text></g></g>`

// A single non-looping timeline. Impact at 38%, a brief hit stop, then
// the slash opens into a starburst. All coordinates are local to the boss.
export const FINISH_MS = 1400
const once = (name: string) => `animation:${name} ${FINISH_MS}ms var(--finish) both linear`
export const finalCss = `
.liftShade{${once('restoreLight')}}
@keyframes restoreLight{0%,36%{opacity:1}77%,100%{opacity:0}}
.rally .actor.win{animation-delay:calc(${FINISH_MS}ms + var(--finish))}
.rally .actor.win :is(.lead,.webRight,.rear,.webLeft,.hand){${once('rallyArms')}}
@keyframes rallyArms{0%,20%{transform:rotate(-16deg)}35%,60%{transform:rotate(65deg)}74%{transform:rotate(8deg)}98%,100%{transform:rotate(121deg)}}
.finalStrike{${once('cutAway')}}
@keyframes cutAway{0%,89%{opacity:1}100%{opacity:0}}
.charge{${once('chargeUp')}}
@keyframes chargeUp{0%{opacity:0;transform:scale(.1)}20%{opacity:1;transform:scale(1.1)}29%{transform:scale(.65)}38%,100%{transform:scale(1.65);opacity:0}}
.regroup{${once('backToLine')}}
@keyframes backToLine{0%{transform:translate(var(--rx),var(--ry))}27%,100%{transform:none}}
.finishLead{transform-origin:24px 61px;${once('rush')}}
@keyframes rush{0%,86%,100%{transform:none}23%{transform:translateX(-8px) scale(1.1,.76)}37%,44%{transform:translate(var(--lunge),-6px) rotate(-11deg)}61%{transform:translate(14px,-12px) rotate(6deg)}74%{transform:scale(1.12,.84)}}
.lastBoss{transform-origin:var(--core) 55px;${once('knockout')}}
@keyframes knockout{0%,36%{transform:none;filter:none}38%,44%{transform:translateX(4px) skewX(-9deg);filter:brightness(5)}53%{transform:translate(12px,-6px) rotate(18deg);opacity:1}69%,100%{transform:translate(42px,8px) rotate(76deg) scale(.22);opacity:0}}
.lastHP{${once('emptyBar')}}
@keyframes emptyBar{0%,37%{transform:none}48%,100%{transform:scaleX(0)}}
.autoCut{${once('crossCut')}}
@keyframes crossCut{0%,28%{opacity:0;transform:translateX(-52px) scaleX(.05)}37%,44%{opacity:1;transform:none}57%,100%{opacity:0;transform:translateX(18px) scaleX(1.35)}}
.shatter{${once('breakout')}}
@keyframes breakout{0%,36%{opacity:0;transform:scale(.05)}39%,44%{opacity:1;transform:scale(.95)}66%,100%{opacity:0;transform:scale(1.9) rotate(25deg)}}
.critText{${once('critPop')}}
@keyframes critPop{0%,37%{opacity:0;transform:translateY(12px) scale(.4)}43%{opacity:1;transform:scale(1.25)}50%,72%{opacity:1;transform:none}91%,100%{opacity:0;transform:translateY(-10px)}}
@media(prefers-reduced-motion:reduce){.finalStrike,.liftShade{display:none}}`

export const critical = (
  x: number,
  hand: number,
  body: string,
  hp: number,
  color: string,
) => `<g class="finalStrike">
<g class="lastBoss">${body}</g>
${hpBar(x, `<g class="lastHP"><rect width="${(60 * hp).toFixed(2)}" height="4" fill="#ff5050"/></g>`)}
<g transform="translate(${x},37)">
<g transform="translate(${hand - x},5)"><g class="charge"><circle r="14" stroke="${color}" stroke-width="3" fill="#fff" fill-opacity=".45"/><path d="M-29 0L-4 -3 0 -21 3 -3 27 0 3 4 0 21 -4 4Z" fill="#fff"/></g></g>
<g class="autoCut"><path fill="${color}" d="M-108 24L-66 9 65 -28 12 -4 53 18 2 8 -54 25 -27 8Z"/><path fill="#fff" d="M-96 22L60 -26 -8 3 36 14 -18 5Z"/></g>
<g class="shatter" fill="#ffbe32"><path d="M-9 2L-49 -9 -15 -6 -26 -26 -4 -10 5 -30 9 -8 36 -16 15 -2 44 10 13 8 21 24 0 10 -17 25Z"/>
<path fill="#fffbe4" d="M-23 2L-7 -7 7 -14 11 -3 27 3 8 7 -5 14Z"/>
<path d="M-36 -17h6v5h-6zM-24 12h5v4h-5zM27 14h5v5h-5zM31 -17h6v5h-6Z"/></g>
<g transform="translate(10,-14) rotate(-7)"><text class="critText" text-anchor="middle" font-size="14" font-weight="900" font-family="monospace" fill="#fff9a3" stroke="#962735" stroke-width="3" paint-order="stroke">CRITICAL!</text></g>
</g></g>`
