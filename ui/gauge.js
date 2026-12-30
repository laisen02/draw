// 自己量一张脸：主人放进来的截图、照片，也能「先搭架子」。拖一个圆、一个下巴、两条线，就好了。
//   海贼王那些不能放在网页里，可是主人自己的截图，可以自己量；图和量的点都只在这台设备里
import { el, btn, clamp } from './kit.js'
import { look, at_level, fit, PEN } from './paint.js'
import { head } from './guide.js'
import { MEASURE } from '../learn/measure.js'
import * as store from './store.js'
import { page } from './app.js'
const STEP = [['把圆拖到头上，包住后脑和头顶，先不管蓬起来的头发。拖旁边那个点，圆就变大变小。', ['c', 'r']], ['这一点，拖到下巴尖。', ['chin']], ['横的那条，两头拖到两只眼睛的外边。', ['e0', 'e1']], ['竖的那条：上面拖到额头中间，下面拖到鼻尖。', ['top', 'nose']], ['最后一点，拖到嘴的中间。', ['mouth']]]
// 量好的几个点 → 和别的脸一样的写法（tools/learn.py 写的那种）
export function made(q, w, h) {
  const k = w / h, [cx, cy] = q.c, r = q.r, e0 = q.e0[0] < q.e1[0] ? q.e0 : q.e1, e1 = e0 === q.e0 ? q.e1 : q.e0, ey = (e0[1] + e1[1]) / 2, sp = Math.hypot(e1[0] - e0[0], (e1[1] - e0[1]) / k), mx = q.top[0] + (q.nose[0] - q.top[0]) * clamp((ey - q.top[1]) / Math.max(.01, q.nose[1] - q.top[1]), 0, 1), t = (mx - e0[0]) / Math.max(.01, e1[0] - e0[0]), turn = t < .12 || t > .88 ? '侧面' : t < .42 || t > .58 ? '转一点' : '正面', ry = r * k
  const side = s => { const x = cx + s * r * .97, y = Math.max(cy + ry * .18, ey - ry * .1); return [[x, y], [x + (q.chin[0] - x) * .12, y + (q.chin[1] - y) * .42], [x + (q.chin[0] - x) * .45, y + (q.chin[1] - y) * .82]] }, L = side(-1), R = side(1), jaw = [...L, q.chin, ...R.reverse()], ew = turn === '侧面' ? sp * .9 : sp * .36, eh = ew * k * .95, box = (turn === '侧面' ? [[e0[0], ey - eh / 2, e0[0] + ew, ey + eh / 2]] : [[e0[0], e0[1] - eh / 2, e0[0] + ew, e0[1] + eh / 2], [e1[0] - ew, e1[1] - eh / 2, e1[0], e1[1] + eh / 2]])
  const z = [cx - 1.32 * r, cy - 1.25 * ry, cx + 1.32 * r, Math.max(cy + 1.15 * ry, q.chin[1] + .35 * ry)].map(v => clamp(v, 0, 1)), top = cy - ry, hi = (ey - top) / Math.max(.01, q.chin[1] - top)
  return { turn, c: q.c, r, chin: q.chin, mid: [q.top, [mx, ey], q.nose, q.chin], eye: [e0, e1], nose: q.nose, mouth: q.mouth, jaw, box, zoom: z, q, say: hi < .47 ? '眼睛放得高，所以像大人。' : hi > .6 ? '眼睛放得低，所以显小。' : '眼睛差不多在头的正中间。' }
}
export async function openGauge(p, done) {
  const I = await look(p, 'big'); if (!I) return; const was = MEASURE[p.key]?.q, touched = new Set(was ? Object.keys(was) : []), q = JSON.parse(JSON.stringify(was || { c: [.5, .36], r: .26 })), rest = () => { const [x, y] = q.c, r = q.r, h = r * I.w / I.h, D = { chin: [x, y + h * 1.42], e0: [x - r * .66, y + h * .42], e1: [x + r * .66, y + h * .42], top: [x, y - h * .4], nose: [x, y + h * .78], mouth: [x, y + h * 1.02] }; for (const k in D) if (!touched.has(k)) q[k] = D[k] }, c = el('canvas'), stage = el('div', 'stage'), say = el('p', 'line'), ctl = el('div', 'ctls'), next = btn('下一步', () => go(1), 'main'), root = el('div', 'desk'); let n = 0, b = null, hold = null
  stage.append(c); root.append(stage, say, el('div', 'dock', ctl, next)); stage.style.touchAction = 'none'; const P = page(root, { name: 'draw', title: el('span', 'name', '量一量这张脸') }), at = k => k === 'r' ? [q.c[0] + q.r, q.c[1]] : q[k]
  rest(); const paint = () => { const W = c.clientWidth, H = c.clientHeight, d = Math.min(2.5, devicePixelRatio || 1); if (!W) return; if (c.width !== Math.round(W * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d) } else c.height = Math.round(H * d); const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); b = fit(I, W, H, { pad: .06 }); g.globalAlpha = .5; at_level(g, I, b, 2); g.globalAlpha = 1; const m = made(q, I.w, I.h); head(g, b, { ...m, box: null }, { n: [1, 3, 3, 3, 3][n], w: 2 })
    for (const k of STEP[n][1]) { const [x, y] = at(k), X = b.x + x * b.w, Y = b.y + y * b.h; g.beginPath(); g.arc(X, Y, 15, 0, 7); g.fillStyle = 'rgba(28,54,143,.16)'; g.fill(); g.beginPath(); g.arc(X, Y, 6, 0, 7); g.fillStyle = PEN; g.fill() } }
  const show = () => { say.textContent = STEP[n][0]; ctl.replaceChildren(...(n ? [btn('上一步', () => go(-1))] : [])); next.textContent = n === STEP.length - 1 ? '好了' : '下一步'; paint() }
  async function go(d) { n += d; if (n >= STEP.length) { const m = made(q, I.w, I.h); MEASURE[p.key] = m; await store.gaugePic(p.id, q); P.close(); return done?.(m) } show() }
  const xy = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left - b.x) / b.w, (e.clientY - r.top - b.y) / b.h] }
  stage.onpointerdown = e => { if (!e.isPrimary || !b) return; const [x, y] = xy(e), k = b.w / b.h, K = STEP[n][1].map(k0 => { const a = at(k0); return [Math.hypot(a[0] - x, (a[1] - y) / k), k0] }).sort((a, z) => a[0] - z[0])[0]; if (K[0] * b.w > 70 && !(n === 0 && Math.hypot(q.c[0] - x, (q.c[1] - y) / k) < q.r)) return; const id = K[0] * b.w > 70 ? 'c' : K[1], a = at(id); hold = { id, dx: a[0] - x, dy: a[1] - y }; stage.setPointerCapture?.(e.pointerId) }
  stage.onpointermove = e => { if (!hold || !e.isPrimary) return; const [x, y] = xy(e), v = [clamp(x + hold.dx, -.2, 1.2), clamp(y + hold.dy, -.2, 1.2)]; if (hold.id === 'r') q.r = clamp(Math.abs(v[0] - q.c[0]), .04, .9); else q[hold.id] = v; touched.add(hold.id); rest(); paint() }; stage.onpointerup = stage.onpointercancel = () => { hold = null }
  new ResizeObserver(paint).observe(stage); show()
}
