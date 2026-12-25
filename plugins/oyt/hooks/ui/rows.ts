import { type AgentRun, type Flow, type Theme } from '../../types'
import { tr, isRtl, tierWord, effortWord } from './language.ts'
import { DOG_KEYS, portraits, actorCss, type JobPose } from '../art/actors.ts'
import { type Planned } from '../core/flow.ts'
import { fmtTokens, fmtCost, fmtTime, elapsed, totals } from '../core/usage.ts'
import { dogAt, heroName, heroColor, heroOf, poseOf } from '../core/roster.ts'

const HERO_BOX = 40
export const ACCENT = '#8f8cf4'
export const DONE = '#5fbf8f'

export const label = (f: Flow): string => {
  const s = tr()
  if (f.isFinished) return s.done
  if (f.phase === 'plan') return s.plan
  if (f.phase === 'design') return s.design
  const count = f.total ? `${f.done}/${f.total}` : `${f.running} ${s.busy}`
  return `${f.phase === 'review' ? s.review : s.tasks} ${count}`
}

export const ratio = (f: Flow): number => (f.isFinished ? 1 : f.total ? f.done / f.total : 0)

// Deterministic noise so the dither does not shimmer between redraws.
const noise = (x: number, y: number): number => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return s - Math.floor(s)
}

// The whole row is one SVG: the desktop wraps sibling elements onto new lines,
// so title, bar, percent and the figure live in one drawing; only the count and
// the dismiss are Buttons beside it.
export const H = 22
const BAR_H = 16
const HERO_W = 26
// The figure beside the bar, drawn at half size to fit its 22px.
const BAR_SCALE = 0.5
const CELL = 3
const FONT = "-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',sans-serif"

const xml = (s: string): string =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)

// CJK, fullwidth forms and emoji advance about 1em; at 0.56em a Chinese title was sized at half its width and the bar drew over it.
// 中日韩文字、全角标点和 emoji 约占 1em；按 0.56em 算时中文标题宽度被低估近一半，进度条会压到标题上。
const WIDE =
  /[\u1100-\u115F\u2E80-\u303E\u3041-\u33FF\u3400-\u4DBF\u4E00-\u9FFF\uA960-\uA97F\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF01-\uFF60\uFFE0-\uFFE6\u{1F300}-\u{1FAFF}\u{20000}-\u{3FFFD}]/u

// Rough advance of system UI text, in em; good enough to size the title's slot.
const charEm = (ch: string): number =>
  WIDE.test(ch) ? 1 : /[\s.,:;'|!il1()[\]]/.test(ch) ? 0.3 : /[A-ZА-ЯЁmwшщжюМШЩЖЮ@%]/.test(ch) ? 0.72 : 0.56

const textWidth = (s: string, size: number): number => [...s].reduce((w, ch) => w + charEm(ch) * size, 0)

// Cuts `s` to fit `maxW` pixels, with an ellipsis when it had to cut.
const fitText = (s: string, size: number, maxW: number): string => {
  if (textWidth(s, size) <= maxW) return s
  let out = ''
  for (const ch of s) {
    if (textWidth(out + ch + '…', size) > maxW) break
    out += ch
  }
  return out + '…'
}

// A drawing has no width of its own: the app gives it the whole slot, so what
// belongs to the far edge hangs off it, and what stretches takes a calc().
// `near` is the side text starts from: left, or right in Hebrew.
export const FULL_W = 4096
const near = (body: string): string => `<svg x="${isRtl() ? '100%' : '0'}" overflow="visible">${body}</svg>`
const far = (body: string): string => `<svg x="${isRtl() ? '0' : '100%'}" overflow="visible">${body}</svg>`
// The left edge of a box `w` wide, `x` in from the near or the far edge.
const nearX = (x: number, w = 0): number => (isRtl() ? -x - w : x)
const farX = (x: number, w = 0): number => (isRtl() ? x : -x - w)
// A box from `x` over a part of what `inset` pixels leave of the row.
const stretch = (x: number, inset: number, part = 1): string => {
  const width = `(100% - ${inset}px) * ${part}`
  return `style="x:${isRtl() ? `calc(100% - ${x}px - ${width})` : `${x}px`};width:calc(${width})"`
}
// What stands `part` of the way along that box, `shift` pixels on.
const along = (
  x: number,
  inset: number,
  part: number,
  shift: number,
  w: number,
  body: (x: number) => string,
): string => {
  const offset = x - inset * part + shift
  return `<svg x="${(isRtl() ? 1 - part : part) * 100}%" overflow="visible">${body(isRtl() ? -offset - w : offset)}</svg>`
}

// A tile of pixels for the bar's fill; the pattern repeats it to any length.
const TILE = 32
const pixels = (density: number, size: number): string => {
  const dots: string[] = []
  for (let c = 0; c < TILE; c++) {
    for (let r = 0; r < Math.floor(BAR_H / CELL); r++) {
      if (noise(c, r) < density)
        dots.push(
          `<rect class="t${Math.floor(noise(r, c) * 4)}" x="${c * CELL + 1}" y="${r * CELL + 1}" width="${size}" height="${size}"/>`,
        )
    }
  }
  return dots.join('')
}

// `W` is an estimate of the slot, for cutting text; nothing is placed by it.
export const rowSvg = (f: Flow, W: number, leaderPose: JobPose, at: number, theme: Theme = 'yok'): string => {
  // The title takes what it needs, up to 40% of the row; the bar takes the rest.
  const title = fitText(f.title, 13, Math.max(60, W * 0.4))
  const BAR_X = Math.round(16 + textWidth(title, 13) + 12)
  const inset = BAR_X + 46 + HERO_W
  const color = f.isFinished ? DONE : ACCENT
  const y0 = (H - BAR_H) / 2
  const done = ratio(f)
  const handed = f.total ? Math.min(f.total, f.done + f.running) / f.total : 0
  const box = (part: number, more: string): string =>
    `<rect ${stretch(BAR_X, inset, part)} y="${y0}" height="${BAR_H}" rx="${BAR_H / 2}" ${more}/>`

  const ticks = Array.from({ length: Math.max(0, f.total - 1) }, (_, i) => (i + 1) / f.total)
    .filter((part) => part > done)
    .map((part) =>
      along(
        BAR_X,
        inset,
        part,
        0,
        1.5,
        (x) => `<rect class="tk" x="${x}" y="${H / 2 - 4}" width="1.5" height="8" rx="0.75"/>`,
      ),
    )

  const text = label(f)
  const pillW = Math.round(18 + text.length * 6.6)
  const isShort = (W - inset) * done < pillW
  const pill = (
    x: number,
  ): string => `<rect x="${x}" y="${y0}" width="${pillW}" height="${BAR_H}" rx="${BAR_H / 2}" fill="${color}"/>
<text x="${x + pillW / 2}" y="${H / 2 + 4}" text-anchor="middle"${isRtl() ? ' direction="rtl"' : ''} font-family="${FONT}" font-size="11" font-weight="600" fill="#ffffff">${xml(text)}</text>`
  const percent = `${Math.round(done * 100)}%`
  const boss: RowIcon = {
    key: 'yok',
    pose: leaderPose,
    resultAge: Math.max(0, at - (f.finishedAt ?? at)),
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${H}">
<style>
.t{fill:#1f1f1f}.m{fill:#8a8a8a}.k{fill:#e4e4e2}.tk{fill:#b4b4b0}
@media (prefers-color-scheme: dark){.t{fill:#ececec}.m{fill:#9a9a9a}.k{fill:#2c2c2c}.tk{fill:#5a5a5a}}
/* Pixels twinkle in four out-of-phase groups; a finished bar settles to a slow glow. */
.t0,.t1,.t2,.t3{animation:tw ${f.isFinished ? 3.2 : 2.2}s ease-in-out infinite}
.t1{animation-duration:${f.isFinished ? 3.8 : 2.8}s;animation-delay:-.7s}.t2{animation-duration:${f.isFinished ? 4.4 : 1.9}s;animation-delay:-1.3s}.t3{animation-duration:${f.isFinished ? 3.5 : 3.3}s;animation-delay:-.4s}
@keyframes tw{0%,100%{opacity:1}50%{opacity:${f.isFinished ? 0.8 : 0.3}}}
@media (prefers-reduced-motion: reduce){.t0,.t1,.t2,.t3{animation:none}}
</style>
<defs>
<pattern id="dense" width="${TILE * CELL}" height="${BAR_H}" y="${y0}" patternUnits="userSpaceOnUse"><g fill="${color}">${pixels(0.82, 2)}</g></pattern>
<pattern id="faint" width="${TILE * CELL}" height="${BAR_H}" y="${y0}" patternUnits="userSpaceOnUse"><g fill="${color}" opacity="0.45">${pixels(0.2, 1.7)}</g></pattern>
<linearGradient id="rise" x1="${isRtl() ? 1 : 0}" x2="${isRtl() ? 0 : 1}"><stop offset="0" stop-color="#fff" stop-opacity="0.3"/><stop offset="1" stop-color="#fff"/></linearGradient>
<mask id="head">${box(done, 'fill="url(#rise)"')}</mask>
</defs>
${near(`<circle cx="${nearX(5)}" cy="${H / 2}" r="4" fill="${color}"/>
<text class="t" ${startText(16, H / 2 + 4.5)} font-family="${FONT}" font-size="13" font-weight="500">${xml(title)}</text>`)}
${box(1, 'class="k"')}
${handed > done ? box(handed, 'fill="url(#faint)"') : ''}
${done > 0 ? box(done, 'fill="url(#dense)" mask="url(#head)"') : ''}
${ticks.join('')}
${isShort ? near(pill(nearX(BAR_X, pillW))) : along(BAR_X, inset, done, -pillW, pillW, pill)}
${rowCss}${far(`<text class="m" ${endText(HERO_W + 6, H / 2 + 4.5)} font-family="${FONT}" font-size="12.5" font-variant-numeric="tabular-nums">${percent}</text>
${rowHero(theme, farX(2, HERO_BOX * BAR_SCALE), 0, boss, at, BAR_SCALE)}`)}
</svg>`
}

export const barText = (f: Flow, width: number): string => {
  const filled = Math.round(width * ratio(f))
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, width - filled))
}

// ---------------------------------------------------------------------------
// Agents panel: every subagent of the session, plus the tasks the flow planned.

export const TIER_COLOR: Record<string, string> = {
  fable: '#7F77DD',
  heavy: '#D85A30',
  careful: '#BA7517',
  medium: '#378ADD',
  light: '#1D9E75',
  other: '#888780',
}

// What each savvy tier runs on, for planned tasks that have no run yet.
export const colorOf = (tier: string): string => TIER_COLOR[tier] ?? '#888780'

const TIER_MODEL: Record<string, [model: string, effort: string]> = {
  fable: ['Fable', 'high'],
  heavy: ['Opus', 'xhigh'],
  careful: ['Opus', 'high'],
  medium: ['Opus', 'medium'],
  light: ['Opus', 'low'],
}

// "Opus · xhigh", with the effort word in the panel's language; '' for an unknown tier.
export const tierModel = (tier: string): string => {
  const m = TIER_MODEL[tier]
  return m ? `${m[0]} · ${effortWord(m[1])}` : ''
}

// "Opus 5.5 · low" for a run, or just the model when no effort was seen.
export const runModel = (a: AgentRun): string =>
  a.effort ? `${modelName(a.model)} · ${effortWord(a.effort)}` : modelName(a.model)

// `savvy-careful`, or `savvy-flow:savvy-careful` when the agents ship in a plugin.
export const tierOf = (type: string): string => {
  const bare = type.replace(/^[^:]*:/, '')
  const t = bare.replace(/^savvy-/, '').toLowerCase()
  return Object.hasOwn(TIER_COLOR, t) && bare.startsWith('savvy-') ? t : 'other'
}

export const modelName = (id: string): string => {
  const m = /(fable|mythos|opus|sonnet|haiku)-(\d+)(?:-(\d{1,2})(?!\d))?/i.exec(id)
  const [, family = '', major = '', minor] = m ?? []
  if (!family) return id.replace(/^claude-/, '').replace(/\[.*\]$/, '') || '—'
  return `${family.charAt(0).toUpperCase()}${family.slice(1).toLowerCase()} ${major}${minor ? '.' + minor : ''}`
}

// --- desktop drawings: each row is one SVG, as the band above the prompt is.

const PANE_CSS = `<style>
.t{fill:#1f1f1f}.s{fill:#6b6b68}.m{fill:#9a9a96}.k{fill:#ecebe8}.ln{stroke:#e4e4e1}.tile{fill:#f4f3f0}
@media (prefers-color-scheme: dark){.t{fill:#ececec}.s{fill:#a8a8a4}.m{fill:#7d7d79}.k{fill:#2c2c2b}.ln{stroke:#333331}.tile{fill:#262625}}
.live{animation:p 1.6s ease-in-out infinite}@keyframes p{50%{opacity:.3}}
@media (prefers-reduced-motion: reduce){.live{animation:none}}
</style>`

export const CLAY = '#D97757'
// Full size on a row; the collapsed line is 32px tall.
const COMPACT_SCALE = 0.72

const statusMark = (x: number, y: number, status: string, color: string): string => {
  if (status === 'thinking')
    return `<g class="thinking" fill="${color}">${[-4, 0, 4].map((dx) => `<circle cx="${x + dx}" cy="${y}" r="1.5"/>`).join('')}</g>`
  if (status === 'running') return `<circle class="live" cx="${x}" cy="${y}" r="3.5" fill="${color}"/>`
  if (status === 'done')
    return `<path d="M${x - 5} ${y}l3.5 3.5 6.5-7" fill="none" stroke="#3B9C5F" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
  if (status === 'failed')
    return `<path d="M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8" stroke="#D0453F" stroke-width="1.8" stroke-linecap="round"/>`
  return `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#9a9a96" stroke-width="1.4"/><path d="M${x} ${y - 2.5}v2.8l1.8 1.2" fill="none" stroke="#9a9a96" stroke-width="1.4" stroke-linecap="round"/>`
}

// Panel rows are laid out from the near side; in Hebrew that is the right, and
// text hugs it. `words` text may hold Hebrew and takes `direction="rtl"` (whose
// `start` is the right edge); numbers stay left to right so "≈$0.25" keeps its order.

// Text that starts `x` in from the near edge, for use inside `near`.
const startText = (x: number, y: number, words = true): string =>
  !isRtl()
    ? `x="${x}" y="${y}"`
    : `x="${-x}" y="${y}"${words ? ' direction="rtl" text-anchor="start"' : ' text-anchor="end"'}`

// Text that ends `x` in from the far edge, for use inside `far`.
const endText = (x: number, y: number, words = false): string =>
  !isRtl()
    ? `x="${-x}" y="${y}" text-anchor="end"`
    : `x="${x}" y="${y}"${words ? ' direction="rtl" text-anchor="end"' : ''}`

type RowIcon = { key: string; pose: JobPose; resultAge?: number }
const agentIcon = (a: AgentRun, at: number): RowIcon => ({
  key: heroOf(a),
  pose: poseOf(a),
  resultAge: Math.max(0, at - (a.endedAt ?? at)),
})
const plannedIcon = (p: Planned): RowIcon => ({ key: dogAt(p.n - 1), pose: 'wait' })
const rowHero = (
  theme: Theme,
  left: number,
  y: number,
  icon: RowIcon,
  at: number,
  scale = 1,
  isDim = icon.pose === 'wait',
): string => {
  const keys: readonly string[] = DOG_KEYS
  const index = keys.indexOf(icon.key)
  const offset = (index < 0 ? keys.length : index) * 317
  const clock = ` style="--beat:-${(at + offset) % 2400}ms;--settle:-${Math.min(1000, icon.resultAge ?? 1000)}ms"`
  return `<g class="portrait-${icon.key}" data-status="${icon.pose}"${clock} transform="translate(${left},${y + 4 * scale}) scale(${(scale * HERO_BOX) / 30})" opacity="${isDim ? 0.55 : 1}" shape-rendering="crispEdges">${portraits[theme][icon.key]![icon.pose]}</g>`
}
const rowCss = `<style>${actorCss}</style>`
const svg = (H: number, body: string, css = ''): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${H}">${PANE_CSS}${css}${body}</svg>`

// The pane's own title already says "Yok": the header names the flow, if any.
export const headerSvg = (W: number, title: string, t: ReturnType<typeof totals>): string => {
  const s = tr()
  const gap = 6
  const top = title ? 28 : 0
  // Three tiles share the row: each starts a third along, the gaps shared out.
  const tile = (i: number, k: string, v: string) => {
    const slot = isRtl() ? 2 - i : i
    const words = isRtl()
      ? `x="33.333%" dx="${((slot - 2) * gap) / 3 - 9}" text-anchor="end"`
      : `x="${(slot * gap) / 3 + 9}"`
    return `<svg x="${(slot * 100) / 3}%" overflow="visible"><rect class="tile" x="${(slot * gap) / 3}" y="${top}" style="width:calc((100% - ${gap * 2}px) / 3)" height="40" rx="8"/>
<text class="s" ${words} y="${top + 16}" font-family="${FONT}" font-size="11">${k}</text>
<text class="t" ${words} y="${top + 33}" font-family="${FONT}" font-size="15" font-weight="600" font-variant-numeric="tabular-nums">${v}</text></svg>`
  }
  return svg(
    headerHeight(title),
    `${title ? near(`<text class="t" ${startText(0, 15)} font-family="${FONT}" font-size="14" font-weight="600">${xml(fitText(title, 14, W))}</text>`) : ''}
${tile(0, s.cost, '≈' + fmtCost(t.cost))}${tile(1, s.tokens, fmtTokens(t.tokens))}${tile(2, s.time, fmtTime(t.time))}`,
  )
}

export const headerHeight = (title: string): number => (title ? 72 : 44)

// The task's own progress when the worker reports steps; a finished run is full.
export const progressOf = (a: AgentRun): number | null => {
  if (a.status === 'done') return 1
  if (a.stepTotal) return Math.min(1, (a.stepDone ?? 0) / a.stepTotal)
  return null
}

export const ctxOf = (a: AgentRun): number =>
  a.contextMax ? Math.min(100, Math.round((a.contextTokens / a.contextMax) * 100)) : 0

export const agentSvg = (W: number, a: AgentRun, at: number, theme: Theme = 'yok'): string => {
  const s = tr()
  const tier = tierOf(a.type)
  const icon = agentIcon(a, at)
  const color = heroColor(icon.key)
  const name = heroName(icon.key)
  const ctx = ctxOf(a)
  const textW = W - 48 - 22
  const meta = [runModel(a)]
  if (a.round > 1) meta.push(`${s.round} ${a.round}`)
  if (a.status === 'failed') meta.push(a.isStopped ? s.stopped : s.failed)
  const progress = progressOf(a)
  const stats = `${s.ctx} ${ctx}% · ${fmtTokens(a.contextTokens)}  ≈${fmtCost(a.costUsd)}  ${fmtTime(elapsed(a, at))}`
  const steps = a.stepTotal ? `${a.stepDone ?? 0}/${a.stepTotal}${a.stepNote ? ' · ' + a.stepNote : ''}` : ''
  const stepsW = Math.max(0, textW - textWidth(stats, 11) - 12)
  // Without reported steps the bar falls back to the context, drawn grey.
  const filled = progress ?? ctx / 100
  return svg(
    66,
    `${near(`${rowHero(theme, nearX(0, HERO_BOX), 9, icon, at)}
<text class="t" ${startText(48, 18)} font-family="${FONT}" font-size="13" font-weight="600">${xml(fitText(a.description || a.type, 13, textW))}</text>
<text ${startText(48, 34)} font-family="${FONT}" font-size="11"><tspan fill="${color}" font-weight="600">${xml(name)}</tspan><tspan class="s">  ${xml(fitText([tier === 'other' ? a.type : tierWord(tier), ...meta].join('  ·  '), 11, textW - textWidth(name, 11) - 10))}</tspan></text>
${steps && stepsW > 30 ? `<text class="t" ${startText(48, 49)} font-family="${FONT}" font-size="11" font-variant-numeric="tabular-nums">${xml(fitText(steps, 11, stepsW))}</text>` : ''}`)}
${far(`<text class="s" ${endText(22, 49, true)} font-family="${FONT}" font-size="11" font-variant-numeric="tabular-nums">${stats}</text>
${statusMark(farX(8), 16, icon.pose === 'think' ? 'thinking' : a.status, color)}`)}
<rect class="k" ${stretch(48, 70)} y="55" height="4" rx="2"/><rect${progress === null ? ' class="m"' : ''} ${stretch(48, 70, filled)} y="55" height="4" rx="2"${progress === null ? '' : ` fill="${color}"`}/>
<line class="ln" x1="0" y1="65.5" x2="100%" y2="65.5"/>`,
    rowCss,
  )
}

export const plannedSvg = (W: number, p: Planned, at = 0, theme: Theme = 'yok'): string => {
  const tier = p.tier in TIER_COLOR ? p.tier : 'other'
  const color = colorOf(tier)
  const textW = W - 48 - 22
  const icon = plannedIcon(p)
  const hero = icon.key
  const meta = [tierModel(tier)]
  if (p.after.length) meta.push(`${tr().after} ${p.after.join(', ')}`)
  return svg(
    46,
    `${near(`${rowHero(theme, nearX(0, HERO_BOX), 1, icon, at)}
<text class="s" ${startText(48, 18)} font-family="${FONT}" font-size="13" font-weight="600">${xml(fitText(`${p.n}. ${p.title}`, 13, textW))}</text>
<text ${startText(48, 34)} font-family="${FONT}" font-size="11"><tspan fill="${heroColor(hero)}" font-weight="600">${xml(heroName(hero))}</tspan><tspan class="m">  ${xml(fitText([tierWord(tier), ...meta].filter(Boolean).join('  ·  '), 11, textW - textWidth(heroName(hero), 11) - 10))}</tspan></text>`)}
${far(statusMark(farX(8), 16, 'planned', color))}
<line class="ln" x1="0" y1="45.5" x2="100%" y2="45.5"/>`,
    rowCss,
  )
}

export const compactSvg = (
  W: number,
  list: AgentRun[],
  planned: Planned[],
  t: ReturnType<typeof totals>,
  at: number,
  theme: Theme = 'yok',
): string => {
  const active = list.filter((a) => a.status === 'running')
  const icons = [
    ...active.map((a) => agentIcon(a, at)),
    ...list
      .filter((a) => a.status !== 'running')
      .reverse()
      .map((a) => agentIcon(a, at)),
    ...planned.map((p) => plannedIcon(p)),
  ]
  const fit = Math.min(18, Math.max(1, Math.floor((W - 150) / 36)))
  const shown = icons.slice(0, fit)
  const more = icons.length - shown.length
  const body = shown
    .map((icon, i) => {
      const { key, pose } = icon
      const sprite = rowHero(theme, nearX(i * 36, HERO_BOX * COMPACT_SCALE), 0, icon, at, COMPACT_SCALE)
      const live = pose === 'think' || pose === 'run'
      return (
        sprite +
        (live ? `<circle class="live" cx="${nearX(i * 36 + 32)}" cy="4" r="3" fill="${heroColor(key)}"/>` : '')
      )
    })
    .join('')
  const x = shown.length * 36 + (more ? 4 : 0)
  return svg(
    32,
    `${near(`${body}${more ? `<text class="s" ${startText(x, 21, false)} font-family="${FONT}" font-size="12">+${more}</text>` : ''}`)}
${far(`<text class="s" ${endText(0, 21)} font-family="${FONT}" font-size="12" font-variant-numeric="tabular-nums">≈${fmtCost(t.cost)} · ${fmtTokens(t.tokens)} · ${fmtTime(t.time)}</text>`)}`,
    rowCss,
  )
}

// --- terminal drawing: the same rows in text.

export const ctxBar = (pct: number, width: number): string => {
  const filled = Math.round((width * pct) / 100)
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, width - filled))
}

export const STATUS_GLYPH: Record<string, string> = { running: '●', done: '✓', failed: '✗', planned: '◷' }
