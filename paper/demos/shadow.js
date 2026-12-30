// 灯下的影子：上面是怎么摆（手机靠着杯子，叉子夹在书里，本子放在影子落下的地方），下面是笔沿着影子走。
import { io, lerp, smooth, shaky, ring } from '../hand.js'
import { layers, hand, clamp, dense } from './_kit.js'
import { CARDS } from '../cards.js'
// 叉子的影子：柄在左，齿在右
const HALF = [[0, 4], [55, 3.2], [88, 3], [99, 6], [108, 14], [118, 18.5], [134, 19.4], [160, 17.6], [181, 15.6], [186, 13.8], [181, 12], [140, 11.8], [134.5, 9.6], [140, 7.4], [184, 6.6], [189, 4.8], [184, 2.9], [140, 2.6], [134.5, 0]]
const FORK = [...HALF, ...HALF.slice(0, -1).reverse().map(([x, y]) => [x, -y])]
const turn = (deg, X, Y, k) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return ([x, y]) => [X + ((x - 112) * c - y * s) * k, Y + ((x - 112) * s + y * c) * k] }
const inside = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r }
// 两个影子叠着的地方：一排斜线
function hatch(A, B, w) { const xs = A.concat(B).map(p => p[0]), ys = A.concat(B).map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), out = []; for (let c = x0 - (y1 - y0); c < x1; c += 4.4) { let run = null; for (let q = 0; q <= y1 - y0; q += 1.2) { const x = c + q, y = y1 - q, on = inside(A, x, y) && inside(B, x, y); if (on) (run ||= []).push([x, y]); if ((!on || q + 1.2 > y1 - y0) && run) { if (run.length > 3) out.push({ p: run, raw: true, w }); run = null } } } return out }
const cast = (g, P, al, blur) => { if (al <= .01) return; g.save(); g.globalAlpha = al; g.fillStyle = 'rgba(62,72,104,.3)'; g.shadowColor = 'rgba(62,72,104,.4)'; g.shadowBlur = blur; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.restore() }

export default function (canvas, opt) {
  const { width, height, line } = opt, wide = width > height * 1.15 && width > 560, D = wide ? Math.min(width * .44, 470) / 330 : Math.min((width - 36) / 330, (height - 40) / 300, 1.5), dx = wide ? width / 2 - 330 * D - 14 : (width - 330 * D) / 2, L = layers(canvas, opt), { pen } = L, lab = CARDS.shadow.labels || []
  const pw = wide ? Math.min(width * .44, 470) : Math.min(width - 40, 330 * D * 1.02), gy = line(width / 2), ph = wide ? Math.min(height - 40, pw * .62) : Math.min(pw * .66, (height - 30) * .56), px = wide ? width / 2 + 14 : (width - pw) / 2, py = gy - ph, dy = wide ? null : py - Math.min(44 * D, (height - ph) * .16), w = 2 * clamp(D, .8, 1.25)
  const X = x => dx + x * D, Y = y => (wide ? line(X(150)) - .5 : dy) - y * D, p = P => P.map(([x, y]) => [X(x), Y(y)]), s = (P, ms = 260, o = {}) => ({ p: p(P), ms, w, lift: 60, ...o }), b = (P, ms = 260, o = {}) => ({ ...s(P, ms, o), raw: true, p: dense(p(P)) })
  // 从旁边看：杯子、靠着它的手机、书、夹着的叉子、本子
  const cup = [b([[14, 0], [11, 50], [47, 50], [44, 0]], 480), s([[12, 40], [2, 38], [2, 18], [13, 14]], 240)], phone = [b([[62, 0], [45, 88], [51, 89], [68, 1], [62, 0]], 560)], book = [b([[118, 0], [118, 11], [186, 11], [186, 0]], 360), b([[122, 13], [122, 25], [190, 25], [190, 13], [122, 13]], 420)], fork = [s([[150, 12.4], [200, 12.4], [222, 13], [236, 9], [252, 10], [268, 13.4]], 480, { w: w * 1.35 })], pad = [b([[206, 0], [206, 4.2], [326, 4.2], [326, 0]], 420)], floor = wide ? [] : [s([[0, -1], [80, -.4], [170, -1.4], [250, -.6], [330, -1]], 420, { w: w * .8 })]
  const lamp = [54, 80], tip = [268, 13.4], root = [190, 12.4], hit = q => q[0] + (q[0] - lamp[0]) * q[1] / (lamp[1] - q[1]), far = hit(tip); let glow = 0, page = 0, a1 = 0, a2 = 0, ang = -17, words = 0
  const F = d => smooth(FORK.map(turn(d, px + pw * .53, py + ph * .5, pw / 222)), 3), P1 = F(-17), P2 = F(19)
  L.under = g => {
    if (glow > 0) { const [lx, ly] = [X(lamp[0]), Y(lamp[1])], r = g.createRadialGradient(lx, ly, 2, lx, ly, 290 * D); r.addColorStop(0, 'rgba(255,214,102,.85)'); r.addColorStop(.35, 'rgba(255,224,140,.42)'); r.addColorStop(1, 'rgba(255,236,180,0)'); g.save(); g.globalAlpha = glow; g.fillStyle = r; g.beginPath(); g.moveTo(lx, ly); g.lineTo(X(326), Y(66)); g.lineTo(X(326), Y(4.2)); g.lineTo(X(206), Y(4.2)); g.lineTo(X(190), Y(25)); g.lineTo(X(122), Y(25)); g.closePath(); g.fill(); g.beginPath(); g.arc(lx, ly, 5.5 * D, 0, 7); g.fillStyle = '#ffc93d'; g.fill()
      g.strokeStyle = 'rgba(62,72,104,.75)'; g.lineWidth = 3.4 * D; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(hit(root) + 3), Y(4.6)); g.lineTo(X(far), Y(4.6)); g.stroke(); g.setLineDash([2, 5]); g.lineWidth = 1.1; g.strokeStyle = 'rgba(120,96,30,.75)'; g.beginPath(); g.moveTo(lx, ly); g.lineTo(X(far), Y(4.6)); g.stroke(); g.restore() }
    if (page > 0) { g.save(); g.globalAlpha = page; g.fillStyle = '#fbfcfa'; g.fillRect(px, py, pw, ph); g.strokeStyle = '#d3d9e2'; g.lineWidth = 1; g.strokeRect(px, py, pw, ph); g.restore(); g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip(); cast(g, a2 > 0 && a1 < 1 ? F(ang) : P1, a1, 5); if (a2 > 0) cast(g, F(ang), a2, 5); g.restore() }
    if (words > 0 && lab.length) { g.save(); g.globalAlpha = words; g.fillStyle = '#5266a8'; g.font = Math.round(clamp(12.5 * D, 12, 17)) + 'px Paper, sans-serif'; g.textAlign = 'center'; const T = (t, x, y) => t && g.fillText(t, X(x), Y(y)); T(lab[0], 60, 98); T(lab[1], 154, 34); T(lab[2], wide ? 276 : 266, wide ? 40 : -18); g.restore() }
  }
  const clipPage = P => P.filter(([x, y]) => x > px + 2 && x < px + pw - 2 && y > py + 2 && y < py + ph - 2), trace = (P, ms) => { const C = clipPage(P), i = C.findIndex((q, k) => k && Math.hypot(q[0] - C[k - 1][0], q[1] - C[k - 1][1]) > 12), R = i > 0 ? C.slice(i).concat(C.slice(0, i)) : C; return { p: shaky(R, .5, ms), raw: true, ms, w: w * 1.08 } }
  ;(async () => {
    await pen.rest(300); await pen.quick([...floor, ...cup, ...phone, ...book], 2000); await pen.draw(fork); await pen.quick(pad, 260); pen.loop(300, t => { words = t }); await pen.rest(350); await pen.loop(90, t => { glow = .7 * t }); await pen.loop(120, t => { glow = .7 - .5 * t }); await pen.loop(340, t => { glow = .2 + .8 * t }); words = 1; await pen.rest(450)
    await pen.loop(420, t => { page = t }); await pen.loop(420, t => { a1 = t }); await pen.rest(200); await pen.draw([trace(P1, 3000)]); await pen.rest(260)
    await pen.loop(60, t => { a2 = t; a1 = 1 - t }); a1 = 0; await pen.loop(700, t => { ang = lerp(-17, 19, io(t)) }); ang = 19; await pen.draw([trace(P2, 2100)]); await pen.rest(300); await pen.loop(480, t => { a2 = 1 - t; glow = 1 - t * .55 }); a2 = 0
    await pen.quick(hatch(clipPage(P1), clipPage(P2), w * .85), 1500); L.rest(); opt.done?.()
  })()
  return L.stop
}
// 留在本子里：笔沿着那只熊的影子走一圈。这些点是从图上量的
const BEAR = [[0.738,0.005],[0.73,0.006],[0.701,0.041],[0.649,0.078],[0.607,0.12],[0.58,0.159],[0.548,0.195],[0.506,0.253],[0.499,0.267],[0.488,0.319],[0.478,0.405],[0.461,0.484],[0.441,0.634],[0.439,0.689],[0.443,0.706],[0.449,0.789],[0.449,0.823],[0.46,0.9],[0.465,0.917],[0.477,0.939],[0.512,0.975],[0.559,0.994],[0.561,0.998],[0.596,0.998],[0.597,0.994],[0.651,0.978],[0.699,0.977],[0.73,0.959],[0.753,0.942],[0.809,0.875],[0.878,0.808],[0.948,0.75],[0.987,0.738],[0.999,0.727],[0.984,0.706],[0.969,0.695],[0.946,0.692],[0.937,0.697],[0.901,0.7],[0.89,0.705],[0.85,0.731],[0.805,0.748],[0.783,0.769],[0.778,0.769],[0.768,0.748],[0.763,0.708],[0.741,0.642],[0.737,0.611],[0.763,0.575],[0.777,0.536],[0.795,0.514],[0.803,0.5],[0.818,0.48],[0.824,0.477],[0.858,0.478],[0.872,0.472],[0.884,0.472],[0.913,0.497],[0.929,0.498],[0.969,0.481],[0.976,0.47],[0.966,0.455],[0.949,0.442],[0.929,0.414],[0.914,0.405],[0.892,0.405],[0.808,0.383],[0.785,0.398],[0.768,0.416],[0.743,0.419],[0.738,0.412],[0.738,0.375],[0.735,0.344],[0.74,0.338],[0.786,0.33],[0.817,0.336],[0.831,0.334],[0.844,0.327],[0.852,0.306],[0.849,0.295],[0.81,0.295],[0.793,0.283],[0.76,0.277],[0.757,0.272],[0.757,0.263],[0.77,0.239],[0.78,0.234],[0.817,0.233],[0.855,0.253],[0.866,0.253],[0.877,0.247],[0.89,0.23],[0.893,0.217],[0.89,0.202],[0.856,0.173],[0.799,0.094],[0.799,0.062],[0.791,0.041],[0.777,0.037],[0.769,0.055],[0.758,0.066],[0.748,0.066],[0.738,0.058],[0.747,0.031],[0.746,0.016]]
export function after(canvas, opt) {
  const { x0, line, H } = opt, pen = hand(canvas, opt), W = H * 826 / 640, x = x0 - 12 - W, top = line(x + W / 2) - H, i0 = 28, P = [...BEAR.slice(i0), ...BEAR.slice(0, i0 + 1)].map(([a, b]) => [x + W * (.72 + (a - .72) * 1.014), top + H * Math.min(.992, .5 + (b - .5) * 1.012)])
  ;(async () => { await pen.rest(300); await pen.draw([{ p: shaky(smooth(P, 2.4), .35, 3), raw: true, ms: 2700, w: 2.2 }]); opt.done?.() })()
  return pen.stop
}
