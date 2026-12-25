// One 180px repeat follows the near scenery clock. Flakes use two speeds.
const pine = `<path fill="#185463" d="M-2 0v4h-2v4h-2v4h-3v4h4v3h-4v3h-3v5h4v3h-4v3h-4v6h14v5h4v-5h14v-6h-4v-3H8v-3h4v-5H9v-3H5v-3h4v-4H6V8H4V4H2V0z"/>
<path fill="#148472" d="M0 4l-8 11h8l-11 10H0l-14 12H5l-6-14h7L0 13h4z"/>
<path fill="#dcf5ff" d="M-2 0h4v5h2v4h3v3H3v-2h-6v2h-4V9h3V5h2zM-9 19h4v2h5v2h6v-2h4v3H6v2H0v-1h-6v-2h-5v-2h2zM-13 32h6v2h8v-2h7v-2h3v4H8v1H1v2h-9v-2h-6z"/>
<path fill="#ffdc72" d="M-1 -6h2v3h3v2H2v3h-4v-3h-2v-2h3zM-4 14h3v3h-3zM4 28h3v3H4zM-9 29h2v2h-2z"/>
<path fill="#ff5772" d="M2 17h3v3H2zM-4 27h3v3h-3zM8 34h3v3H8z"/>`
const house = `<path fill="#57314a" d="M2 16h36v24H2zM27 2h6v17h-6z"/>
<path fill="#ae4748" d="M4 18h32v22H4zM28 4h4v8h-4z"/>
<path fill="#5d304c" d="M0 17L20 0l20 17v5H0z"/>
<path fill="#c5324f" d="M3 18L20 4l17 14z"/>
<path fill="#eefaff" d="M0 14h4v-3h4V8h4V5h4V2h8v3h4v3h4v3h4v3h4v5h-6v-3h-4v-3h-4v-3h-4V7h-4v3h-4v3h-4v3H6v3H0zM27 1h7v3h-7zM5 34h10v2H5zM25 34h10v2H25z"/>
<path fill="#5d3446" d="M16 25h8v15h-8zM5 24h10v10H5zM25 24h10v10H25z"/>
<path fill="#ffc05a" d="M6 25h3v4H6zM10 25h4v4h-4zM6 30h3v3H6zM10 30h4v3h-4zM26 25h3v4h-3zM30 25h4v4h-4zM26 30h3v3h-3zM30 30h4v3h-4zM18 28h4v4h-4z"/>
<path fill="#fff6ba" d="M18 13h4v4h-4zM9 20h2v2H9zM19 20h2v2h-2zM29 20h2v2h-2z"/>`
// Open space between the silhouettes lets the prompt edge serve as the path.
export const winterLane = `<g data-lane="winter" shape-rendering="crispEdges">
<g transform="translate(16 8) scale(.5)">${pine}</g>
<g transform="translate(30 15.04) scale(.34)">${pine}</g>
<g transform="translate(86 10) scale(.5)">${house}</g>
<g transform="translate(109 11.52) scale(.42)">${pine}</g>
<path fill="#be3657" d="M150 23h10v7h-10zM147 22h14v2h-14z"/>
<path fill="#ffda82" d="M154 22h2v8h-2zM151 20h3v2h-3zM156 20h3v2h-3z"/>
<path fill="#a5d7f2" d="M56 28h8v2h-8zM58 27h4v1h-4zM115 28h9v2h-9zM118 27h4v1h-4z"/>
</g>`

const bulbs = ['#f35860', '#85ffe1', '#ffde63', '#fff4df', '#ff97b7']
const lights = Array.from({ length: 18 }, (_, i) => {
  const y = Math.round(8 + 9 * Math.abs(Math.sin((Math.PI * i) / 9)))
  return `<path fill="#163f4c" d="M${i * 10} ${y - 1}v4h2v-4z"/><rect x="${i * 10 - 1}" y="${y + 2}" width="4" height="4" rx="1" fill="${bulbs[i % 5]}"/>`
}).join('')
export const village = `<pattern id="village" width="180" height="110" patternUnits="userSpaceOnUse" y="-48">
<g shape-rendering="crispEdges">
<g transform="translate(43 76) scale(.75)">${house}</g>
<g transform="translate(146 80) scale(.6)">${house}</g>
<g transform="translate(122 61)">${pine}</g>
<g transform="translate(19 72) scale(.77)">${pine}</g>
<g transform="translate(89 83) scale(.5)">${pine}</g>
<path fill="#c8e3f4" d="M0 102h13v-2h16v2h29v-1h22v-2h20v3h38v-2h20v2h22v8H0z"/>
<path fill="#fffaff" d="M0 102h13v-2h16v2h29v2H27v-2H15v2H0zM80 99h20v3h38v2H99v-2H80z"/>
<path fill="none" stroke="#263544" stroke-width="1.5" d="M0 34Q45 52 90 34Q135 52 180 34"/>
<g transform="translate(0 26)">${lights}</g>
</g></pattern>
<pattern id="snow" patternUnits="userSpaceOnUse" width="88" height="76">
<path fill="#fff" d="M5 8h2v2H5zM18 28h1v1h-1zM30 53h2v2h-2zM45 30h2v2h-2zM73 65h2v2h-2zM77 17h2v2h-2zM54 3h1v1h-1zM8 71h2v2H8zM65 43h1v1h-1zM13 45h1v5h-1zM11 47h5v1h-5z"/>
</pattern>`

export const snowCss = `@keyframes snowfall{to{transform:translateY(76px)}}
.flakes{animation:snowfall 4s linear var(--snow) infinite}
.flakes.far{animation-duration:8s}`

export const flakes =
  '<g fill="url(#snow)"><rect class="flakes far" x="-27" y="-124" width="110%" height="190" opacity=".45"/><rect class="flakes" y="-124" width="100%" height="190" opacity=".9"/></g>'
