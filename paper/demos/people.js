// 一页全是人：写一个“人”，点一个头。斜着写是在走，再斜一点是在跑，写小一点就在远处。
import { hand, dab, clamp } from '../hand.js'
// 每个姿势两三笔。脚在 0，头顶在 -1，左右大约 -.5 到 .5
const POSE = {
  stand: [[[.05, -1], [.03, -.68], [-.1, -.32], [-.42, 0]], [[-.0, -.6], [.1, -.34], [.26, -.12], [.48, 0]]],
  walk: [[[.2, -1], [.14, -.68], [-.02, -.34], [-.36, -.02]], [[.1, -.6], [.2, -.36], [.32, -.14], [.52, 0]]],
  run: [[[.36, -.96], [.22, -.62], [-.06, -.34], [-.36, -.22], [-.62, -.24]], [[.18, -.56], [.4, -.46], [.46, -.26], [.38, 0]]],
  sit: [[[.0, -.7], [-.08, -.46], [-.24, -.2], [-.34, 0]], [[-.14, -.34], [.06, -.4], [.18, -.3], [.24, -.12], [.4, 0]]],
  wide: [[[.02, -.92], [-.04, -.62], [-.28, -.26], [-.66, 0]], [[-.03, -.6], [.14, -.32], [.4, -.1], [.7, 0]]],
  bow: [[[.42, -.72], [.22, -.78], [.02, -.62], [-.12, -.3], [-.24, 0]], [[-.02, -.54], [.06, -.32], [.14, -.14], [.28, 0]]],
}
const HEAD = { stand: [.06, -1.09], walk: [.235, -1.08], run: [.42, -1.03], sit: [.04, -.83], wide: [.04, -1.05], bow: [.53, -.62] }
// 写字的手：撇，越写越轻；捺，到脚那里重一下
const PIE = t => 1.12 - t * t * .5, NA = t => .78 + Math.exp(-((t - .78) ** 2) / .03) * .5
export function person(x, y, h, pose = 'stand', { flip = 1, ms = 420, w = 2.1, hat = false, lift = 60 } = {}) {
  const at = ([a, b]) => [x + a * h * flip, y + b * h], s = POSE[pose].map((p, i) => ({ p: p.map(at), ms: ms * (i ? .85 : 1), w, taper: i ? NA : PIE, lift: i ? lift * .8 : lift })), [hx, hy] = at(HEAD[pose])
  s.push(dab(hx, hy, h * .058 + .8, { ms: Math.max(70, ms * .4), w: w * 1.02, lift: lift * .8 }))
  if (hat) { const o = [[-.52, -1.2], [-.3, -1.46], [.06, -1.58], [.42, -1.46], [.64, -1.2]].map(at), l = [[-.5, -1.2], [-.1, -1.26], [.3, -1.25], [.62, -1.2]].map(at); s.push({ p: o, ms: ms * .8, w, lift }, { p: l, ms: ms * .5, w, lift: lift * .5 }, { p: [at([.08, -1.56]), at([.32, -.56])], ms: ms * .3, w, lift: lift * .5 }) }
  return s
}
export function crowd({ width, height, line }) {
  const u = clamp(Math.min(width / 390, (height - 28) / 300), .5, 1.3), wide = Math.min(width, 520 * u), x0 = (width - wide) / 2, X = f => x0 + wide * f, G = f => line(X(f)), w = 2.2 * Math.max(.85, Math.min(1.2, u)), H = Math.min(height, 330 * u), s = []
  const add = (f, up, h, pose, o = {}) => s.push(...person(X(f), G(f) - up * H, h * u, pose, { w: w * (h < 30 ? .78 : h < 56 ? .9 : 1), ...o }))
  add(.17, 0, 122, 'stand', { ms: 760, lift: 220 })                 // 第一个：慢慢写
  add(.44, 0, 104, 'walk', { ms: 420, lift: 100 }); add(.71, 0, 92, 'run', { ms: 340, lift: 80 }); add(.9, 0, 66, 'sit', { ms: 280, lift: 70, flip: -1 })
  s.near = s.length; add(.33, .28, 50, 'wide'); add(.57, .38, 47, 'walk', { hat: true }); add(.77, .36, 50, 'stand', { hat: true, flip: -1 }); add(.9, .32, 42, 'run', { flip: -1 }); add(.1, .46, 40, 'sit'); add(.42, .5, 32, 'bow')
  for (const [f, up, h, p, q] of [[.2, .58, 23, 'walk', 1], [.27, .585, 21, 'walk', 1], [.52, .6, 22, 'stand', 1], [.65, .62, 21, 'run', -1], [.86, .61, 22, 'bow', -1], [.12, .69, 14, 'stand', 1], [.34, .7, 13, 'walk', 1], [.4, .705, 12, 'walk', 1], [.76, .71, 13, 'stand', -1]]) add(f, up, h, p, { flip: q })
  // 右边在下雨：“雨”字里面那几点
  const rain = []; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 40; i++) { const f = .5 + ((i % 8) + .15 + rnd() * .7) / 16, up = .5 + ((i >> 3) + .1 + rnd() * .8) * .088, L = (9 + rnd() * 6) * u, x = X(f), y = G(f) - up * H; rain.push({ p: [[x, y], [x - L * .34, y + L]], w: w * .72 }) }
  return { u, s, rain, X, G }
}
export default function (canvas, opt) {
  const pen = hand(canvas, opt), { s, rain } = crowd(opt)
  ;(async () => { await pen.rest(400); await pen.draw(s.slice(0, s.near)); await pen.rest(120); await pen.quick(s.slice(s.near), 2700); await pen.rest(160); await pen.quick(rain, 900); opt.done?.() })()
  return pen.stop
}
// 留在本子里：几个“人”从他后面走出来，越走越远
export function after(canvas, opt) {
  const { x0, x1, line, H = 220 } = opt, pen = hand(canvas, opt), W = Math.min(x1, x0 + 300) - x0, s = []
  for (const [f, up, h, p] of [[.14, 0, .4, 'walk'], [.42, .06, .27, 'walk'], [.62, .16, .19, 'run'], [.77, .27, .13, 'walk'], [.88, .36, .09, 'walk']]) s.push(...person(x0 + W * f, line(x0 + W * f) - up * H, h * H, p, { w: 1.4 + h * 1.8 }))
  ;(async () => { await pen.rest(220); await pen.quick(s, 1900); opt.done?.() })()
  return pen.stop
}
