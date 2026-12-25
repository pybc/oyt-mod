import type { Theme } from '../../types'
import { winterLane } from './village.ts'
import { SOIL_MS } from './timing.ts'

// The battle's backdrop at an hour of the day. Colors are set at a few hours and
// mixed between them, so the light moves with the clock and never jumps.
type Light = {
  top: string
  mid: string
  low: string
  far: string
  near: string
  soil: string
  grass: string
  mark: string
  dark: number
  cloud: string
}

const NIGHT: Light = {
  top: '#060918',
  mid: '#0f1530',
  low: '#232548',
  far: '#151c36',
  near: '#0f152a',
  soil: '#1b1720',
  grass: '#25402f',
  mark: '#355a3e',
  dark: 1,
  cloud: '#2b3358',
}
const HOURS: readonly (readonly [hour: number, light: Light])[] = [
  [0, NIGHT],
  [4.5, NIGHT],
  // First light, the sun not yet up.
  [
    5.8,
    {
      top: '#2c3769',
      mid: '#a2658c',
      low: '#ffb27a',
      far: '#5a4a72',
      near: '#3e3558',
      soil: '#4a3a3c',
      grass: '#4c6a45',
      mark: '#6b8b58',
      dark: 0.35,
      cloud: '#e79aa0',
    },
  ],
  // Morning
  [
    7.5,
    {
      top: '#6db3e8',
      mid: '#b5dcf2',
      low: '#ffe7bd',
      far: '#9cb7cf',
      near: '#7d9fb8',
      soil: '#a88f70',
      grass: '#7dbb5c',
      mark: '#a5d67c',
      dark: 0,
      cloud: '#fff6ea',
    },
  ],
  // Noon
  [
    12,
    {
      top: '#2f8fe6',
      mid: '#74bdf5',
      low: '#c9ebff',
      far: '#8fb4d6',
      near: '#6d9cc4',
      soil: '#b89a72',
      grass: '#72c04c',
      mark: '#a1e070',
      dark: 0,
      cloud: '#ffffff',
    },
  ],
  // Afternoon
  [
    15.5,
    {
      top: '#4a9adb',
      mid: '#a4cfe8',
      low: '#ffe3a6',
      far: '#a3aebd',
      near: '#83929f',
      soil: '#b5905e',
      grass: '#8fb54a',
      mark: '#bfd66a',
      dark: 0,
      cloud: '#fff3d6',
    },
  ],
  // Evening
  [
    17.6,
    {
      top: '#4b4a8f',
      mid: '#e0708a',
      low: '#ffb04f',
      far: '#8a5578',
      near: '#633f62',
      soil: '#6d4a3e',
      grass: '#6f7a3a',
      mark: '#9a9a4c',
      dark: 0.12,
      cloud: '#ffc09a',
    },
  ],
  // The last light
  [
    18.7,
    {
      top: '#161b45',
      mid: '#51356e',
      low: '#c0586a',
      far: '#3a2c55',
      near: '#281f42',
      soil: '#33262d',
      grass: '#33482f',
      mark: '#4a6340',
      dark: 0.7,
      cloud: '#6c4a78',
    },
  ],
  [20, NIGHT],
  [24, NIGHT],
]

const mix = (a: string, b: string, t: number): string =>
  `#${[1, 3, 5]
    .map((i) => {
      const [x, y] = [a, b].map((c) => parseInt(c.slice(i, i + 2), 16)) as [number, number]
      return Math.round(x + (y - x) * t)
        .toString(16)
        .padStart(2, '0')
    })
    .join('')}`

export const lightAt = (hour: number): Light => {
  const i = Math.max(
    1,
    HOURS.findIndex(([h]) => h >= hour),
  )
  const [from, a] = HOURS[i - 1] ?? [0, NIGHT]
  const [to, b] = HOURS[i] ?? [24, NIGHT]
  const t = to === from ? 0 : Math.min(1, Math.max(0, (hour - from) / (to - from)))
  const color = (k: Exclude<keyof Light, 'dark'>): string => mix(a[k], b[k], t)
  return {
    top: color('top'),
    mid: color('mid'),
    low: color('low'),
    far: color('far'),
    near: color('near'),
    soil: color('soil'),
    grass: color('grass'),
    mark: color('mark'),
    cloud: color('cloud'),
    dark: a.dark + (b.dark - a.dark) * t,
  }
}

// The hour on the person's own clock, with its fraction.
export const hourOf = (at: number): number => {
  const d = new Date(at)
  return d.getHours() + d.getMinutes() / 60
}

const TILE = 180
const city = {
  far: 'M0 40V16h14V7h12v13h6V4h9v36zM45 40V25h9V11h21v29zM78 40V8h12v16h15v16zM108 40V20h8V3h12v37zM134 40V13h22v17h4V9h12v31z',
  lit: 'M3 20h6v2H3zM18 12h4v2h-4zM18 17h4v2h-4zM58 16h5v2h-5zM66 16h4v2h-4zM81 12h5v2h-5zM119 9h4v2h-4zM119 14h4v2h-4zM140 23h10v2h-10z',
  near: 'M0 40V21h24v19zM30 40V29h30v11zM66 40V18h17v22zM92 40V22h30v18zM135 40V20h25v20z',
  ground: 'M0 0h64v2H0zM5 3h14v1H5zM34 2h1v5h-1zM40 5h15v1H40z',
}
const STARS = [
  [4, 9, 1.5],
  [9, 20, 1],
  [15, 6, 1],
  [21, 15, 1.5],
  [28, 9, 1],
  [34, 22, 1],
  [39, 5, 1.5],
  [46, 14, 1],
  [53, 8, 1],
  [59, 19, 1.5],
  [66, 6, 1],
  [72, 13, 1],
  [79, 21, 1],
  [84, 7, 1.5],
  [90, 16, 1],
  [96, 10, 1],
] as const

// A strip travels exactly one repeat. The extra tile covers the right edge
// even when Claude resizes its prompt independently of the reported width.
const layers = {
  breeze: [384, 48000],
  far: [TILE, SOIL_MS * 18],
  near: [TILE, SOIL_MS * 6],
  verge: [144, SOIL_MS * 3],
  soil: [64, SOIL_MS],
} as const
type Layer = keyof typeof layers
const names = Object.keys(layers) as Layer[]
const scroll = names
  .map((name) => {
    const [tile, duration] = layers[name]
    const selector = name === 'breeze' ? '.scene' : '.scene:not(.rest)'
    return `@keyframes pass-${name}{to{transform:translateX(-${tile}px)}}${selector} .${name}-run{animation:pass-${name} ${duration}ms linear var(--${name}) infinite}`
  })
  .join('')

export const scrollClock = (at: number, elapsed: number) =>
  names.map((name) => `--${name}:-${Math.round((name === 'breeze' ? at : elapsed) % layers[name][1])}ms`).join(';')

const strip = (name: Layer, y: number, height: number, alpha = 1) =>
  `<g class="${name}-run" opacity="${alpha}"><rect y="${y}" height="${height}" width="100%" style="width:calc(100% + ${layers[name][0]}px)" fill="url(#${name})"/></g>`

// Low, fast silhouettes behind the feet give the camera a close reference.
// Where the sun or the moon stands: it rises at the left edge, sets at the right.
const across = (hour: number, rise: number, set: number): { x: number; y: number } | null => {
  const span = (set - rise + 24) % 24
  const t = ((hour - rise + 24) % 24) / span
  return t > 1 ? null : { x: 5 + t * 86, y: 46 - Math.sin(t * Math.PI) * 33 }
}

// A park bench, a lantern and a flowering tree. The path itself is transparent.
const parkLane = `<g data-lane="park" shape-rendering="crispEdges">
<path fill="#784355" d="M17 30V13h3v17zm-4-15h5v2h-5zm6 5v-2h5v2z"/>
<path fill="#c56386" d="M6 9h3V6h5V3h9v3h5v4h3v5h-4v2H9v-2H6z"/>
<path fill="#ff9fb0" d="M6 9h3V6h5V3h9v3h5v5h-6v3h-6v-3h-6v2H6z"/>
<path fill="#ffdfc0" d="M12 7h4v2h-4zM20 5h2v2h-2zM25 10h2v2h-2zM33 17h2v1h-2z"/>
<path fill="#54607f" d="M82 30v-4h-1v-2h21v2h-1v4h-2v-4H84v4zM83 19h2v6h-2zM98 19h2v6h-2zM111 30V13h2v17zM109 28h6v2h-6zM108 8h8v6h-8zM110 6h4v2h-4z"/>
<path fill="#eb986a" d="M81 19h21v4H81zM80 24h23v1H80z"/>
<path fill="#ffdb89" d="M110 9h4v4h-4zM82 19h20v1H82z"/>
<path fill="#439682" d="M7 30v-3h4v-2h4v3h2v2zM145 30v-3h4v-3h5v2h4v4zM49 30v-2h6v2z"/>
<path fill="#8acf94" d="M10 27h4v1h-4zM149 24h5v2h-5zM154 26h3v1h-3zM51 26h2v2h-2z"/>
</g>`

export type Sky = { defs: string; css: string; back: string; ground: string; dark: number }

export const skyAt = (
  hour: number,
  height: number,
  ground: number,
  frozen = false,
  topInset = 0,
  theme: Theme = 'yok',
  opaque = true,
): Sky => {
  const daylight = lightAt(hour)
  const snowy = theme === 'christmas'
  const scene = snowy
    ? {
        far: 'M0 40V26L23 5L41 24L53 11L70 27L98 0L130 29L150 12L180 26V40Z',
        lit: 'M16 12L23 5L33 16L23 11L21 14L19 11Z M86 12L98 0L111 12L101 9L98 12L94 8Z',
        near: 'M0 40V28L18 18L34 28L67 11L100 27L120 20L147 29L163 17L180 28V40Z',
        ground: 'M0 0h64v2H0zM6 5h9v1H6zM38 4h3v2h-3z',
      }
    : city
  const motion = frozen
    ? ''
    : scroll + '.yok-office[data-boss] :is(.soil-run,.verge-run,.near-run,.far-run){animation-play-state:paused}'
  if (!opaque) {
    const y = ground - 30
    const distant = mix(daylight.far, snowy ? '#7b95c7' : '#9d85b2', 0.64)
    return {
      dark: daylight.dark,
      css: motion,
      defs: `<pattern id="far" width="${TILE}" height="30" y="${y}" patternUnits="userSpaceOnUse">
<g transform="translate(0 10) scale(1 .5)"><path fill="${distant}" d="${scene.far}"/><path fill="${snowy ? '#d6eeff' : '#ffd386'}" d="${scene.lit}"/></g></pattern>
<pattern id="near" width="${TILE}" height="30" y="${y}" patternUnits="userSpaceOnUse">${snowy ? winterLane : parkLane}</pattern>`,
      back: strip('far', y, 30, 0.24) + strip('near', y, 30, 0.68),
      ground: '',
    }
  }
  const l = snowy
    ? {
        ...daylight,
        top: mix(daylight.top, '#224d82', 0.55),
        mid: mix(daylight.mid, '#54b3ca', 0.48),
        low: mix(daylight.low, '#e1d6ef', 0.55),
        soil: '#b5d6ef',
        grass: '#fffaff',
        mark: '#edfaff',
      }
    : {
        ...daylight,
        soil: mix('#dc946f', '#835463', daylight.dark),
        grass: mix('#ffcf91', '#a77971', daylight.dark),
        mark: '#ebac80',
      }
  const sun = across(hour, 5.7, 18.4)
  const moon = across(hour, 18.2, 5.9)
  const isLow = sun !== null && sun.y > 28
  const distant = mix(l.far, '#6677b7', 0.5 * l.dark)
  const shade = mix(l.near, '#17182e', 0.42)
  const stops = `<stop stop-color="${l.top}"/><stop offset=".55" stop-color="${l.mid}"/><stop offset=".92" stop-color="${l.low}"/>`
  const skyY = -topInset
  return {
    dark: l.dark,
    css: `${motion}.star{fill:#bfcdff;opacity:${l.dark}}.star.b{animation:twinkle 3.2s ease-in-out var(--stars) infinite}@keyframes twinkle{50%{opacity:${l.dark * 0.25}}}`,
    defs: `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient>
<pattern id="breeze" width="${layers.breeze[0]}" height="24" y="10" patternUnits="userSpaceOnUse"><path fill="${mix(l.cloud, mix(l.mid, '#7184bd', l.dark), 0.24)}" d="M12 11h6V8h7V5h13v3h7v3h10v2H12zM57 12h7v1h-7zM102 17h13v-2h6v-2h9v2h5v2h6v2h-39zM202 6h9V4h8V1h15v3h8v3h6v2h-46zM250 8h9v1h-9zM294 14h9v-2h6V9h14v2h6v3h9v2h-44z"/></pattern>
<pattern id="verge" width="${layers.verge[0]}" height="12" y="${ground - 12}" patternUnits="userSpaceOnUse"><path fill="${shade}" d="M0 8h144v4H0z"/><path fill="${l.mark}" opacity=".8" d="M0 7h144v1H0z"/></pattern>
<radialGradient id="sun"><stop offset="0" stop-color="${isLow ? '#ffe0a0' : '#fffbe6'}" stop-opacity="0.95"/><stop offset="0.25" stop-color="${isLow ? '#ff9a4a' : '#fff0b0'}" stop-opacity="0.55"/><stop offset="1" stop-color="${isLow ? '#ff7a3a' : '#ffffff'}" stop-opacity="0"/></radialGradient>
<radialGradient id="moon"><stop offset="0" stop-color="#dfe8ff" stop-opacity="0.55"/><stop offset="1" stop-color="#9fb4ff" stop-opacity="0"/></radialGradient>
<pattern id="far" width="${TILE}" height="60" y="${ground - 40}" patternUnits="userSpaceOnUse"><path fill="${distant}" d="${scene.far}"/><path fill="#ffd87a" opacity="${Math.round(l.dark * 90) / 100}" d="${scene.lit}"/></pattern>
<pattern id="near" width="${TILE}" height="60" y="${ground - 40}" patternUnits="userSpaceOnUse"><path fill="${l.near}" d="${scene.near}"/></pattern>
<pattern id="soil" width="${layers.soil[0]}" height="7" y="${ground - 1}" patternUnits="userSpaceOnUse"><path fill="${l.mark}" d="${scene.ground}"/><path fill="${shade}" opacity=".66" d="M0 3h64v1H0zM13 5h5v1h-5zM34 4h8v1h-8zM53 5h3v2h-3z"/><path fill="${l.mark}" opacity=".57" d="M6 4h4v1H6zM26 5h2v1h-2zM48 4h8v1h-8z"/></pattern>`,
    back: `<rect y="${skyY}" width="100%" height="${ground - skyY}" fill="url(#sky)"/>
${l.dark > 0.05 ? STARS.map(([x, y, r], i) => `<circle class="star${i % 3 ? '' : ' b'}" cx="${x}%" cy="${y}" r="${r * 0.7}"/>`).join('') : ''}
${sun ? `<svg x="${sun.x}%" y="${sun.y + 7}" overflow="visible"><circle r="${isLow ? 23 : 15}" fill="url(#sun)"/><circle r="${isLow ? 7 : 6}" fill="${isLow ? '#ffd08a' : '#fffdf0'}"/></svg>` : ''}
${moon && l.dark > 0.2 ? `<svg x="${moon.x}%" y="${moon.y + 7}" overflow="visible"><g opacity="${l.dark}"><circle r="15" fill="url(#moon)"/><circle r="7" fill="#f3f5ff"/><circle cx="-2" cy="-1.5" r="1.6" fill="#cfd6ee"/><circle cx="2.4" cy="2" r="1.1" fill="#cfd6ee"/></g></svg>` : ''}
${strip('breeze', 10, 24, 0.36)}
${strip('far', ground - 40, 40, 0.69)}${strip('near', ground - 40, 40, 0.9)}${strip('verge', ground - 12, 12)}`,
    ground: `<rect y="${ground}" width="100%" height="${height - ground}" fill="${l.soil}"/><rect y="${ground}" width="100%" height="2" fill="${l.grass}"/>${strip('soil', ground - 1, 7)}`,
  }
}
