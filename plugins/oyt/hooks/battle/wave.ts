import { HIT_AT, FOLLOW_AT, SOIL_MS } from './timing.ts'

type Source = { age: number; period: number; actorScale: number }
const HP = 2

// The lead skill and follow-through hit the front minion directly.
export const minionHits = (impacts: readonly number[]) =>
  impacts.slice(0, HP).map((land, i) => ({ land, hp: HP - 1 - i }))

export const wave = (
  room: number,
  contact: number,
  gap: number,
  { age, period, actorScale }: Source,
  drawMob: (index: number) => { art: string; top: number; flies: boolean },
) => {
  const hits = minionHits([HIT_AT / 100, FOLLOW_AT / 100])
  const first = hits[0]!.land
  const arrival = first - 0.2
  const ko = hits.find((h) => h.hp === 0)!.land
  // A single file gives each flyer or ground creature its own clear shot.
  const types = gap < 56 || room < 165 ? [0, 2, 4] : [0, 1, 2, 5, 4, 6]
  const ranks = types.length
  const span = period * ranks
  // The ground travels 64 screen pixels per tile, outside the scaled actor group.
  const flight = Math.ceil(((ranks - 1 + arrival) * period * 64) / (SOIL_MS * actorScale))
  const pct = (t: number) => `${((100 * (ranks - 1 + t)) / ranks).toFixed(3)}%`
  const clock = (name: string, timing = 'linear') => `animation:${name} ${span}ms ${timing} var(--in) infinite`
  const css = `
.minion{${clock('advance')}}
@keyframes advance{
  0%{transform:translateX(${flight}px);opacity:0}
  2%{opacity:1}
  ${pct(arrival)},100%{transform:none;opacity:1}
}
.mobBody{${clock('mobDamage')}}
@keyframes mobDamage{
  0%,${pct(first)}{transform:none;filter:none;opacity:1}
  ${pct(first + 0.045)}{transform:translate(4px,-2px) rotate(9deg);filter:brightness(2.2)}
  ${pct(first + 0.15)},${pct(ko)}{transform:none;filter:none;opacity:1}
  ${pct(ko + 0.04)}{transform:translate(4px,-5px) rotate(16deg);filter:brightness(2.5)}
  ${pct(ko + 0.12)}{transform:translate(13px,-14px) rotate(82deg) scale(.65);opacity:.9;filter:none}
  ${pct(ko + 0.19)},100%{transform:translate(21px,-9px) rotate(145deg) scale(.1);opacity:0}
}
.minionHP{${clock('hideHP', 'steps(1)')}}
@keyframes hideHP{0%{opacity:1}${pct(ko + 0.035)},100%{opacity:0}}
.mobFill{${clock('mobHP', 'steps(1)')}}
@keyframes mobHP{0%{transform:scaleX(1);fill:#7dec73}
${hits.map((h) => `${pct(h.land)}{transform:scaleX(${h.hp ? '.5' : '0'});fill:#ffaf34}`).join('')}}
.hop{transform-origin:20px 42px;animation:scamper 450ms ease-in-out var(--hop) infinite}
@keyframes scamper{0%,100%{transform:scale(1.04,.94)}50%{transform:translate(-1px,-3px) scale(.97,1.03)}}
.floatMob{animation:wingBeat 900ms ease-in-out var(--hop) infinite}
@keyframes wingBeat{0%,100%{transform:translateY(-2px)}50%{transform:translateY(2px)}}
.loot{${clock('scatter')}}
@keyframes scatter{0%,${pct(ko)}{opacity:0;transform:none}${pct(ko + 0.04)}{opacity:1}
${pct(ko + 0.13)}{opacity:1;transform:translate(10px,-20px) scaleX(.55)}100%{opacity:0;transform:translate(16px,-15px)}}
@media(prefers-reduced-motion:reduce){.swarm>g+g,.impactBits,.speedTrail{display:none}}
`
  const defs = `<g id="gold"><path fill="#ffbd24" stroke="#683b21" d="M-3 -4H3V4H-3Z"/><path fill="#fff2a3" d="M-2 -3h2v5h-2zM1 -2h1v4H1z"/></g>`
  const rows: string[] = []
  const sparks: string[] = []
  for (const [i, type] of types.entries()) {
    const mob = drawMob(type)
    const scale = mob.flies ? 0.85 : 0.96
    const base = mob.flies ? 60 : 63
    const y = mob.flies ? 46 : 51
    const bar = Math.max(33, Math.round(base - (44 - mob.top) * scale) - 10) - y
    const delay = (((age - period * (i + 1)) % span) + span) % span
    const hop = (((age + i * 175) % 900) + 900) % 900
    const anchor = `transform="translate(${contact},${y})" style="--in:-${delay}ms;--hop:-${hop}ms"`
    rows.push(`<g ${anchor}><g class="minion"><g class="mobBody">
<g transform="translate(${-20 * scale},${base - y - 44 * scale}) scale(${scale})"><g class="${mob.flies ? 'floatMob' : 'hop'}">${mob.art}</g></g></g>
<g class="minionHP" transform="translate(-9,${bar})"><rect x="-1" y="-1" width="20" height="5" rx="1" fill="#141426"/>
<path class="mobFill" d="M0 0h18v3H0z"/><path fill="#141426" d="M8.5 0h1v3h-1z"/></g></g></g>`)
    sparks.push(`<g ${anchor}><g class="loot"><use href="#gold"/></g></g>`)
  }
  return {
    css,
    defs,
    row: `<g class="swarm" shape-rendering="crispEdges">${rows.join('')}</g>`,
    sparks: `<g class="impactBits">${sparks.join('')}</g>`,
  }
}
