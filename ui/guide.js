// 「量一量」：头的圆、下巴、十字线、眼睛的线……画在真的图上，看得见它是怎么搭起来的。线是我们量的、程序画的（蓝的），图是真人画的。
//   m：{ c:[x,y], r, chin:[x,y], jaw?:[[x,y],…], mid:[[x,y],…], eye:[[x,y],[x,y]], brow?:[[x,y],[x,y]], nose?:[x,y], mouth?:[x,y], ear?:[[x,y],…], hair?:[x,y] }  0–1，照图的宽高；r 照图的宽
//   人的身体：{ line:[[x,y],…] 从头到脚的一条动线, bone:[[[x,y],[x,y]],…] 火柴人 }
import { PEN, SOFT } from './paint.js'
import { MEASURE } from '../learn/measure.js'
// 搭一张脸，每一步怎么说。脸朝哪边（turn）、抬头低头（tilt）不一样，话也不一样
export const BUILD = p => { const m = MEASURE[p.key] || {}, t = m.turn || '', side = /侧/.test(t), front = /正/.test(t), up = /抬/.test(m.tilt || ''), down = /低/.test(m.tilt || ''); const T = ['轻轻画一个圆，比银行卡的短边小一点。不圆也行。', (side ? '竖的一条是脸的前面，横的一条放眼睛。' : front ? '从额头到下巴一条，横着一条放眼睛。' : '两条线，脸往哪边转，就往哪边弯。') + (p.mine && m.say ? m.say : up ? '头抬着，横的那条往上放。' : down ? '头低着，横的那条往下放。' : ''), side ? '额头、鼻子、嘴、下巴，一根线走下来。' : '从圆的两边各拉一条线下来，在下巴碰头。', side ? '眼睛在横线上，从旁边看，像一个横着的小三角。' : front ? '眼睛放在横线上，中间空一只眼睛那么宽。' : '眼睛放在横线上，远的那只窄一点。', '鼻子一点点。嘴在眼睛和下巴中间，再下来一点。今天停在这里，也是一张脸。', '头发比圆大一圈。先画外面，再一撮一撮收成尖。', '衣服几笔带过，黑的地方涂满。']; for (const k in m.words || {}) T[k - 1] = m.words[k]; return T }
const at = (b, [x, y]) => [b.x + x * b.w, b.y + y * b.h]
// 几个点连成一条顺的弯线
export function curve(g, P) { g.beginPath(); P.forEach(([x, y], i) => { if (!i) return g.moveTo(x, y); const p = P[i - 1], n = P[i + 1]; if (!n) return P.length > 2 ? g.quadraticCurveTo(...g.last, x, y) : g.lineTo(x, y); const mx = (x + n[0]) / 2, my = (y + n[1]) / 2; if (P.length === 3) { g.quadraticCurveTo(2 * x - (p[0] + n[0]) / 2, 2 * y - (p[1] + n[1]) / 2, ...n); g.done = true } else { g.quadraticCurveTo(x, y, mx, my); g.last = [x, y] } }); g.done = false; g.stroke() }
const smooth = (g, P) => { if (P.length === 3) { const [a, b, c] = P; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(2 * b[0] - (a[0] + c[0]) / 2, 2 * b[1] - (a[1] + c[1]) / 2, ...c); g.stroke() } else { g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) { const m = i === P.length - 2 ? P[i + 1] : [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; g.quadraticCurveTo(...P[i], ...m) } if (P.length === 2) g.lineTo(...P[1]); g.stroke() } }
// n：画到第几样（1 圆，2 十字线，3 脸的边，4 眼睛的框）；fresh：最后那一样是新的，画实一点
export function head(g, b, m, { n = 9, color = PEN, w = 1.8, fresh = false, dim = 1 } = {}) {
  g.save(); g.strokeStyle = color; g.lineCap = g.lineJoin = 'round'; const R = m.r * b.w, [cx, cy] = at(b, m.c), P = p => at(b, p), say = (i, f) => { if (i > n) return; g.lineWidth = w * (fresh && i === n ? 1.35 : 1); g.globalAlpha = (fresh && i < n ? .5 : .95) * dim; f() }
  say(1, () => { g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke() })
  say(2, () => { if (m.mid) smooth(g, m.mid.map(P)); if (m.eye) { const [a, z] = m.eye.map(P), k = /侧/.test(m.turn || '') ? .05 : .16; smooth(g, [[a[0] - (z[0] - a[0]) * k, a[1] - (z[1] - a[1]) * k], [z[0] + (z[0] - a[0]) * k, z[1] + (z[1] - a[1]) * k]]) } })
  if (m.jaw) say(3, () => { smooth(g, m.jaw.map(P)); if (m.front) smooth(g, m.front.map(P)) })
  if (m.box) say(4, () => { g.setLineDash([5, 4]); g.lineWidth *= .8; for (const [x0, y0, x1, y1] of m.box) { const a = P([x0, y0]), z = P([x1, y1]); g.strokeRect(a[0], a[1], z[0] - a[0], z[1] - a[1]) } g.setLineDash([]) }); g.restore()
}
export function body(g, b, m, { color = PEN, w = 2.4, line = true, bone = true } = {}) { g.save(); g.strokeStyle = color; g.fillStyle = color; g.lineCap = g.lineJoin = 'round'; if (line && m.line) { g.lineWidth = w * 1.7; g.globalAlpha = .38; smooth(g, m.line.map(p => at(b, p))); g.globalAlpha = 1 } if (bone && m.bone) { g.lineWidth = w; for (const [p, q] of m.bone) { g.beginPath(); g.moveTo(...at(b, p)); g.lineTo(...at(b, q)); g.stroke() } for (const [p, q] of m.bone) for (const o of [p, q]) { const [x, y] = at(b, o); g.beginPath(); g.arc(x, y, w * 1.5, 0, 7); g.fill() } } g.restore() }
