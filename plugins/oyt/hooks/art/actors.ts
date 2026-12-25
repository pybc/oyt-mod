import { santaHat, dogAccent } from './christmas.ts'
import type { Theme } from '../../types'
import { belly, dogs, owner, spotPaw } from './sprites.ts'
type Pictures = Readonly<Record<'wait' | 'think' | 'run' | 'win' | 'ko', string>>
type Portraits = Readonly<Record<string, Pictures | undefined>>

export type JobPose = keyof Pictures
export const DOG_KEYS = [
  'cookie',
  'corgi',
  'shiba',
  'husky',
  'golden',
  'poodle',
  'beagle',
  'doxie',
  'samoyed',
] as const
type Dog = (typeof dogs)[keyof typeof dogs]
const dogOf = (key: string): Dog => dogs[key as keyof typeof dogs] ?? dogs.cookie
export const CAST: Readonly<Record<string, { name: string; color: string } | undefined>> = {
  ...dogs,
  yok: { name: 'Yok', color: '#e85a73' },
}
export const skill = (key: string) =>
  key === 'yok' ? { skill: 'Approve', shot: owner.shot, tag: '#67f3bc', period: 1200 } : dogOf(key)
export const place = (x: number, y: number, art: string, scale = 1) =>
  `<g transform="translate(${x},${y}) scale(${scale})">${art}</g>`
const layer = (cls: string, art: string) => `<g class="yok-${cls}">${art}</g>`
const heart =
  '<path fill="#ff5b82" stroke="#84314d" d="M-5 -3h3v2h3v-2h3v1h1v4L0 6l-6 -5v-3h1z"/><path fill="#fff9da" d="M-4 -2h2v2h-2z"/>'
const tear =
  '<path fill="#67dcff" stroke="#29548a" d="M0 -5L4 1V4H2V6H-2V4H-4V1Z"/><path fill="white" d="M-2 1h1v3h-1z"/>'
const thought =
  '<path fill="#fff9ef" stroke="#332944" d="M-8 -6H7V4H-2L-6 8V4H-8Z"/><path fill="#433453" d="M-5 -2h2v2h-2zM-1 -2h2v2h-2zM3 -2h2v2H3z"/>'
const nap = '<path fill="#94baff" stroke="#34305a" stroke-width=".6" d="M-5 -5h10v2L-1 3h6v2H-5V3L1 -3h-6z"/>'
const spark =
  '<path fill="#ffdf72" stroke="#ac572b" stroke-width=".6" d="M0 -5L1 -1L5 0L1 1L0 5L-1 1L-5 0L-1 -1Z"/>'

function signal(pose: JobPose, key: string, field: boolean) {
  const isLeader = key === 'yok'
  const x = isLeader ? 24 : 15,
    y = isLeader ? -43 : -29
  switch (pose) {
    case 'wait':
      return place(x, y, layer('float', nap))
    case 'think':
      return place(x - 1, y, layer('idea', thought))
    case 'run':
      return field
        ? ''
        : place(isLeader ? 24 : 14, isLeader ? -37 : -7, layer('pop', skill(key).shot), isLeader ? 0.71 : 0.73)
    case 'win':
      return place(x - 2, y, layer('float', heart)) + place(isLeader ? -21 : -x, y + 4, layer('idea', spark))
    case 'ko':
      return place(x, y + 11, layer('drop', tear))
  }
}

function feet(x: number, y: number, color: string, paw: string, near: boolean, boot: boolean) {
  const h = boot ? 13 : 7
  return place(
    x,
    y,
    layer(
      near ? 'strideA' : 'strideB',
      `<path fill="${color}" stroke="#332338" stroke-width="1.6" d="M-2 0H2V${h}H-2Z"/><path fill="${paw}" stroke="#332338" stroke-width="1.4" d="M-2 ${h - 1}h6v1h1v3h-7z"/>`,
    ),
  )
}

function pup(key: string, pose: JobPose, winter: boolean) {
  if (key === 'cookie' && pose === 'win')
    return layer('belly', belly + (winter ? place(-6, -11, dogAccent(key)) : ''))
  const d = dogOf(key)
  const hip = key === 'doxie' ? -17 : key === 'cookie' ? -14 : -11
  const down = pose === 'ko' || pose === 'wait'
  const move = pose === 'run'
  const closed = down || pose === 'win'
  const paw = key === 'cookie' ? spotPaw : `<path fill="${d.paw}" stroke="#332338" d="M-3 -3h6v6h-6z"/>`
  const low = key === 'doxie' || key === 'corgi'
  const back = feet(hip + 3, 2, d.shade, d.shade, false, false) + feet(4, 2, d.shade, d.shade, true, false)
  const front =
    feet(hip, 2, d.fur, d.paw, true, false) +
    (move && key === 'cookie' ? '' : feet(1, 2, d.fur, d.paw, false, false))
  const resting = place(hip, 6, paw) + place(4, 6, paw)
  const head = place(
    5,
    down ? -4 : -8,
    layer('look', (closed ? d.smile : d.face) + (winter ? dogAccent(key) : '')),
  )
  const raise =
    move && key === 'cookie'
      ? place(
          9,
          3,
          layer(
            'highFive',
            '<path fill="#fffdf6" stroke="#35283b" d="M-4 -2L7 -6L9 -2L-2 3Z"/>' + place(8, -4, paw),
          ),
        )
      : ''
  return place(
    0,
    down ? -8 : low ? -10 : -12,
    `${down ? '' : back}${layer('tail', d.tail)}${d.coat}${down ? resting : front}${head}${raise}`,
  )
}

const redKnit = owner.knit
  .replaceAll('#25252e', '#d82140')
  .replaceAll('#42424e', '#ff6160')
  .replaceAll('#17161d', '#fff5da')
const redSleeve = owner.rear.replaceAll('#2c2b36', '#ae1234').replaceAll('#525260', '#ff5963')
function leadActor(pose: JobPose, winter: boolean) {
  const awake = pose === 'run' || pose === 'think'
  const eyes = awake ? owner.eyes : pose === 'win' ? owner.happy : owner.closed
  const head = owner.face + eyes + owner.glasses + (winter ? santaHat : owner.cap)
  const legs = feet(-3, -15, '#34333f', '#fff3de', true, true) + feet(3, -15, '#22212b', '#e3c8a0', false, true)
  return (
    legs +
    layer('hair', owner.hair) +
    layer('arm', winter ? redSleeve : owner.rear) +
    (winter ? redKnit : owner.knit) +
    layer('bag', owner.bag) +
    layer('board', owner.board) +
    layer('look', head)
  )
}

// Separate rig clocks for the panel and the moving party. The field adds a
// running stride, independent wind-up and a projectile to the work pose.
export function actor(key: string, pose: JobPose, field = false, theme: Theme = 'yok') {
  const winter = theme === 'christmas'
  const body = key === 'yok' ? leadActor(pose, winter) : pup(key, pose, winter)
  return `<g class="yok-${pose} ${field ? 'yok-field' : 'yok-panel'}" data-yok="${key}" data-theme="${theme}">${layer('body', body)}${signal(pose, key, field)}</g>`
}

function pictures(key: string, theme: Theme): Pictures {
  const pic = (p: JobPose) => place(15, 25, actor(key, p, false, theme), key === 'yok' ? 0.43 : 0.67)
  return { wait: pic('wait'), think: pic('think'), run: pic('run'), win: pic('win'), ko: pic('ko') }
}
const team = (theme: Theme): Portraits =>
  Object.fromEntries(['yok', ...DOG_KEYS].map((k) => [k, pictures(k, theme)]))
export const portraits = { yok: team('yok'), christmas: team('christmas') }

export const actorCss = `
.yok-tail{transform-origin:-12px 2px;animation:yok-wag .4s ease-in-out var(--beat) infinite}
.yok-hair{transform-origin:-7px -39px;animation:yok-sway 2.4s ease-in-out var(--beat) infinite}
@keyframes yok-sway{50%{transform:rotate(5deg)}}
.yok-run .yok-hair{animation:yok-flow .45s ease-in-out var(--feet,var(--beat)) infinite}
@keyframes yok-flow{0%,100%{transform:rotate(6deg)}50%{transform:rotate(16deg)}}
.yok-run .yok-bag{transform-origin:4px -26px;animation:yok-bag .45s ease-in-out var(--feet,var(--beat)) infinite}
@keyframes yok-bag{50%{transform:translateY(-1px) rotate(7deg)}}
@keyframes yok-wag{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(20deg)}}
.yok-wait .yok-body{animation:yok-doze 2.4s ease-in-out var(--beat) infinite}
@keyframes yok-doze{0%,100%{transform:scaleY(.87)}50%{transform:scaleY(.96)}}
.yok-float{animation:yok-drift 1.2s ease-out var(--beat) infinite}
@keyframes yok-drift{0%,100%{opacity:.35;transform:translateY(2px)}55%{opacity:1;transform:translate(2px,-3px)}}
.yok-think .yok-look{animation:yok-tilt 2.4s ease-in-out var(--beat) infinite}
.yok-think[data-yok="yok"] .yok-look,.yok-ko[data-yok="yok"] .yok-look{transform-origin:0 -32px}
@keyframes yok-tilt{18%,42%{transform:rotate(-12deg) translateY(1px)}65%,86%{transform:rotate(8deg)}}
.yok-idea,.yok-think .yok-board{animation:yok-ponder 1.2s ease-in-out var(--beat) infinite}
@keyframes yok-ponder{50%{transform:translateY(-3px)}}
.yok-run .yok-body{animation:yok-bob .4s ease-in-out var(--beat) infinite}
@keyframes yok-bob{50%{transform:translateY(-2px)}}
.yok-panel.yok-run .yok-look{animation:yok-nod .8s ease-in-out var(--beat) infinite}
@keyframes yok-nod{45%{transform:translateY(2px)}}
.yok-pop{animation:yok-bloom 1.2s ease-out var(--beat) infinite}
@keyframes yok-bloom{0%,100%{transform:scale(.8)}35%{transform:translate(1px,-2px) scale(1.15)}}
.yok-run .yok-board{transform-origin:5px -26px;animation:yok-sign var(--swing,1.2s) ease-in-out var(--strike,var(--beat)) infinite}
@keyframes yok-sign{12%,49%{transform:rotate(-30deg)}22%,56%{transform:translateX(6px) rotate(12deg)}}
.yok-run .yok-highFive{animation:yok-paw var(--swing,1.2s) ease-out var(--strike,var(--beat)) infinite}
@keyframes yok-paw{0%,55%,100%{transform:translate(-9px,4px) rotate(55deg)}17%,34%{transform:translate(1px,-4px) rotate(-23deg)}}
.yok-win .yok-body{animation:yok-cheer 1s ease-out var(--settle) both}
@keyframes yok-cheer{0%{transform:scaleY(.8)}25%{transform:translateY(-6px)}44%{transform:scaleY(.9)}60%{transform:translateY(-3px)}}
.yok-win .yok-arm{transform-origin:-6px -26px;transform:rotate(100deg)}
.yok-win .yok-board{transform-origin:6px -26px;transform:rotate(-48deg)}
.yok-belly{animation:yok-roll .8s ease-in-out var(--beat) infinite}
@keyframes yok-roll{50%{transform:rotate(6deg) scaleY(1.09)}}
.yok-ko .yok-body{animation:yok-sink .8s ease-out var(--settle) both}
@keyframes yok-sink{0%{transform:translateY(-5px)}50%{transform:scaleY(.59)}100%{transform:scaleY(.78)}}
.yok-ko .yok-look{transform:rotate(13deg)}
.yok-drop{animation:yok-tear 1.2s ease-in var(--beat) infinite}
@keyframes yok-tear{0%{transform:translateY(-6px)}70%{opacity:1}100%{transform:translateY(7px);opacity:.3}}
@media(prefers-reduced-motion:reduce){g[class^="yok-"]{animation:none!important}}`
