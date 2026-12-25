// Pixel lettering keeps the small ribbon readable at any UI font setting.
const letters = [
  [17, 17, 17, 17, 17, 10, 4],
  [31, 4, 4, 4, 4, 4, 31],
  [15, 16, 16, 16, 16, 16, 15],
  [31, 4, 4, 4, 4, 4, 4],
  [14, 17, 17, 17, 17, 17, 14],
  [30, 17, 17, 30, 20, 18, 17],
  [17, 17, 10, 4, 4, 4, 4],
]
const word = letters
  .map((glyph, i) =>
    glyph
      .map((mask, j) => {
        let path = ''
        for (let k = 0; k < 5; k++) if (mask & (16 >> k)) path += `M${i * 6 + k} ${j}h1v1h-1z`
        return path
      })
      .join(''),
  )
  .join('')

export const victory = (x: number, age: number) => {
  const sparks = ['#ffc54f', '#69efff', '#ff6b74', '#fff9af']
    .map(
      (color, i) =>
        `<g fill="${color}" style="--drift:${(i - 1.5) * 15}px"><g class="shower" style="animation-delay:${-((age + i * 230) % 980)}ms">
    <path d="M-2 -1h4v4h-4zM-20 5h3v2h-3zM16 4h2v4h-2z"/></g></g>`,
    )
    .join('')
  return `<g transform="translate(${x},0)" aria-label="VICTORY" style="--v:${-age}ms;animation:showPrize 1ms steps(1) var(--v) both" shape-rendering="crispEdges">
<style>
@keyframes showPrize{from{visibility:hidden}to{visibility:visible}}
.ribbon{transform-origin:0 16px;animation:unfurl 540ms var(--v) ease-out both}
@keyframes unfurl{0%{transform:scale(.12);opacity:0}55%{transform:scale(1.12)}76%{transform:scale(.96)}100%{transform:none;opacity:1}}
.chest{transform-origin:0 61px;animation:prize 660ms var(--v) ease-in both}
@keyframes prize{0%,20%{transform:translateY(6px) scale(.35);opacity:0}49%{transform:translateY(-6px) scale(.84);opacity:1}63%{transform:none}69%{transform:scale(1.2,.73)}84%{transform:translateY(-2px) scale(.94)}}
.lid{animation:openLid 940ms var(--v) both}
@keyframes openLid{0%,70%{transform:translateY(6px)}87%{transform:translateY(-3px)}100%{transform:none}}
.shower{animation:reward 980ms ease-out infinite}
@keyframes reward{0%,30%{opacity:0;transform:none}35%{opacity:1}63%{transform:translate(var(--drift),-24px)}100%{transform:translate(calc(var(--drift)*1.8),7px);opacity:0}}
.prizeCoins{animation:payday 1200ms var(--v) both}
@keyframes payday{0%,56%{opacity:0;transform:scaleX(.12)}74%{opacity:1;transform:translateY(-20px) scaleX(.7)}89%{transform:none}95%{transform:translateY(-3px)}100%{opacity:1;transform:none}}
.treasureLight{animation:shine 1s ease-in-out var(--v) infinite}
@keyframes shine{50%{opacity:.48}}
@media(prefers-reduced-motion:reduce){.shower{display:none}}
</style>
<defs><linearGradient id="prizeInk" x2="0" y2="1"><stop stop-color="#fffed9"/><stop offset=".48" stop-color="#fff08d"/><stop offset=".5" stop-color="#ffcd45"/><stop offset="1" stop-color="#ff9927"/></linearGradient>
<path id="victoryWord" d="${word}"/></defs>
<g class="ribbon"><path fill="#782549" stroke="#2a1533" stroke-width="2" d="M-64 10H64L59 18 64 27H-64L-59 18Z"/>
<path stroke="#ffcd58" stroke-width="2" fill="#321933" d="M-52 4H52V26H-52Z"/>
<path fill="#5c2443" d="M-51 5H51V14H-51Z"/>
<g transform="translate(-41,8) scale(2)"><use href="#victoryWord" y="1" fill="#ad482e"/><use href="#victoryWord" fill="url(#prizeInk)"/></g>
<path fill="#ffdc61" d="M-49 15l3 -4 3 4 -3 4zM43 15l3 -4 3 4 -3 4z"/></g>
<ellipse cx="0" cy="61" rx="22" ry="3" fill="#18152d" opacity=".45"/>
<g class="chest">
<g class="lid" stroke="#2b1930" stroke-width="2"><path fill="#cf592c" d="M-14 46V38L-10 34H10L14 38V46Z"/>
<path fill="#ffc542" d="M-12 37h24v3h-24zM-14 42h28v4h-28z"/></g>
<path class="treasureLight" fill="#fff8a0" d="M-14 50L-24 37 -10 43 -8 29 -2 42 9 28 9 42 23 35 14 51Z"/>
<path fill="#9d3e2d" stroke="#24162e" stroke-width="2" d="M-14 48H14V61H-14Z"/>
<path fill="#ffbf34" d="M-14 48h28v3h-28zM-13 58h26v2h-26zM-11 49h3v10h-3zM8 49h3v10H8z"/>
<path fill="#fff39b" d="M-14 48h28v1h-28zM-4 49h8v6h-8z"/><path fill="#321936" d="M-1 50h2v4h-2z"/></g>
<g transform="translate(0,51)">${sparks}
<g class="prizeCoins" fill="#ffcc3e" stroke="#7d4014">
<path d="M-31 2h6v8h-6zM22 1h6v8h-6zM28 5h7v5h-7zM-24 5h7v5h-7z"/>
<path fill="#fff9ad" stroke="none" d="M-30 3h2v5h-2zM23 2h2v5h-2zM28 5h7v2h-7zM-24 5h7v2h-7z"/></g></g></g>`
}
