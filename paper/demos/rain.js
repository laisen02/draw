// 只下雨：短短一斜，都朝一边，一场一场地下，下满为止。谁也不来。
import { hand, rng, clamp } from '../hand.js'
export function drops({ width, height, line }, { x0 = 0, x1 = width, top = 0, seed = 5, gap = 25, u = 1 } = {}) {
  const r = rng(seed), g = gap * u, out = [], base = line(width / 2), rows = Math.max(3, Math.round((base - top) / (g * 1.25))), h = (base - top) / rows, cols = Math.max(2, Math.round((x1 - x0) / g)), c = (x1 - x0) / cols, w = 2.1 * clamp(u, .85, 1.2)
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { if (r() < .14) continue; const L = (15 + r() * 15) * u, x = x0 + (i + (j % 2) * .5 + r() * .55) * c - 6, y = top + (j + r() * .7) * h, b = Math.min(y + L, line(clamp(x, 0, width)) - 2 - r() * 5); if (b - y < 6 || x > width - 5) continue; out.push({ j, k: r(), p: [[x, y], [x + (b - y) * .36, b]], w: w * (.8 + r() * .4), taper: t => 1.15 - t * .45 }) }
  return out
}
// 掉在线上，溅起来一点
const splash = ({ width, line }, u, n) => { const r = rng(9), out = []; for (let i = 0; i < n; i++) { const x = (i + .3 + r() * .5) * width / n, y = line(x) - 2; out.push({ p: [[x - 5 * u, y - 5 * u], [x - 2 * u, y - 1]], w: 1.6 }, { p: [[x + 6 * u, y - 6 * u], [x + 3 * u, y - 1]], w: 1.6 }) } return out }
// 右上角放着老书那一页，雨别下到它上面
function page(canvas) { const p = document.querySelector('#page'), r = p && !p.hidden && p.getBoundingClientRect(), c = canvas.getBoundingClientRect(); return ([x, y]) => !!r && x + c.left > r.left - 12 && x + c.left < r.right + 8 && y + c.top < r.bottom + 6 }
export default function (canvas, opt) {
  const pen = hand(canvas, opt), u = clamp(Math.min(opt.width / 390, opt.height / 330), .75, 1.5), dry = page(canvas), all = drops(opt, { top: 6, u }).filter(d => !d.p.some(dry)), shower = n => all.filter(d => (d.k * 3 | 0) === n).sort((a, b) => a.j - b.j)
  ;(async () => { await pen.rest(400); const A = shower(0); await pen.draw(A.slice(0, 4).map(s => ({ ...s, ms: 170, lift: 190 }))); await pen.quick(A.slice(4), 2500); await pen.rest(350); await pen.quick(shower(1), 2500); await pen.rest(350); await pen.quick(shower(2), 2300); await pen.quick(splash(opt, u, Math.round(opt.width / (58 * u))), 600); opt.done?.() })()
  return pen.stop
}
// 留在本子里：雨下到他那边，他撑过去了
export function after(canvas, opt) {
  const pen = hand(canvas, opt), { x0, x1, H = 200 } = opt, u = clamp((H || 180) / 210, .7, 1.3), all = drops(opt, { x0: Math.max(0, x0 - 4), x1: Math.min(opt.width, x1 + 14, x0 + 420), top: Math.max(4, opt.line(x0) - (H || 180) * 1.12), seed: 11, gap: 23, u })
  ;(async () => { await pen.rest(200); await pen.quick(all.sort((a, b) => a.j - b.j), 2300); opt.done?.() })()
  return pen.stop
}
