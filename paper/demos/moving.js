// 他一动就换：淡淡的影子是真的那只猫，蓝线是笔。它一动，画到哪里就停在哪里，旁边再画一只。最后它走了，纸边只剩一条尾巴。
import { ring, dab } from '../hand.js'
import { layers, hand, clamp } from './_kit.js'
// 每个姿势：out 是猫的外形（真的那只），pen 是来得及画下的几笔。脚在 0，头朝左
const CAT = {
  sit: { out: [[-30, 66], [-34, 74], [-28, 84], [-29, 99], [-19, 91], [-9, 100], [-4, 87], [3, 76], [17, 57], [28, 34], [34, 12], [29, 1], [-17, 0], [-22, 5], [-15, 13], [-17, 36], [-22, 56]], tail: [[28, 4], [44, 3], [56, 9], [55, 20]],
    pen: [{ p: [[-4, 87], [4, 76], [17, 57], [28, 34], [34, 12], [28, 1], [10, 0]], ms: 950 }, { p: [[-4, 87], [-8, 100], [-19, 91], [-29, 99], [-28, 84]], ms: 420, sharp: 1 }, { p: [[-28, 84], [-34, 75], [-31, 67]], ms: 170, cut: 1 }] },
  bow: { out: [[-64, 1], [-62, 6], [-44, 10], [-52, 18], [-55, 26], [-47, 34], [-47, 46], [-38, 39], [-29, 46], [-24, 36], [-8, 30], [8, 40], [24, 58], [37, 62], [47, 52], [47, 30], [42, 14], [48, 1], [33, 0], [29, 14], [24, 28], [6, 22], [-14, 13], [-32, 3]], tail: [[45, 56], [58, 70], [58, 88], [49, 97]],
    pen: [{ p: [[-24, 36], [-8, 30], [8, 40], [24, 58], [37, 62], [47, 52], [47, 30], [42, 14], [48, 1], [36, 0]], ms: 1000 }, { p: [[45, 56], [58, 70], [58, 88], [49, 97]], ms: 330 }, { p: [[-24, 36], [-29, 46], [-38, 39], [-47, 46]], ms: 230, sharp: 1, cut: 1 }] },
  loaf: { out: [[-46, 1], [-53, 12], [-47, 25], [-46, 39], [-36, 32], [-26, 38], [-20, 29], [0, 40], [26, 40], [46, 27], [54, 9], [48, 0]], tail: [[50, 3], [30, -1], [4, 1], [-14, 7]],
    pen: [{ p: [[-20, 29], [0, 40], [26, 40], [46, 27], [54, 9], [48, 1], [28, -1], [2, 1], [-15, 7], [-9, 12], [14, 8], [30, 9]], ms: 1250 }, { p: [[-20, 29], [-26, 38], [-36, 32], [-46, 39], [-47, 25]], ms: 340, sharp: 1 }, { p: [[-47, 25], [-53, 13], [-47, 2], [-30, 0], [-18, 4]], ms: 360 }, { p: [[-46, 16], [-43, 13.6], [-40, 16]], ms: 90 }, { p: [[-32, 16], [-29, 13.6], [-26, 16]], ms: 90 }, { p: [[-39, 10.5], [-37, 9], [-35, 10.5]], ms: 70 }] },
  go: { out: [[44, 62], [16, 62], [-12, 58], [-24, 46], [-27, 28], [-20, 14], [-26, 1], [-12, 0], [-8, 18], [2, 26], [16, 14], [10, 0], [24, 0], [28, 24], [44, 26]], tail: [[-20, 52], [-34, 66], [-36, 86], [-26, 101], [-16, 97]],
    pen: [{ p: [[40, 62], [16, 62], [-10, 58], [-23, 46], [-27, 28], [-20, 14], [-26, 1]], ms: 600 }, { p: [[-20, 52], [-34, 66], [-36, 86], [-26, 101], [-16, 97]], ms: 400 }] }
}
const plan = ({ width, height, line }) => { const u = clamp(Math.min(width / 390, (height - 40) / 210), .6, 1.7), wide = Math.min(width, 560 * u), x0 = (width - wide) / 2, s = 1.22 * u * (wide / 390 / u > 1.2 ? 1.12 : 1); return { u, s, wide, x0, line, spots: [['sit', x0 + wide * .155], ['bow', x0 + wide * .43], ['loaf', x0 + wide * .73], ['go', Math.max(x0 + wide * 1.0, width - 12)]] } }
const at = (x, s, base) => ([a, b]) => [x + a * s, base - b * s]
function curve(g, P, close) { g.beginPath(); if (close) { const n = P.length, m = i => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2]; g.moveTo(...m(0)); for (let i = 1; i <= n; i++) g.quadraticCurveTo(P[i % n][0], P[i % n][1], ...m(i)); g.closePath() } else { g.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); g.lineTo(...P[P.length - 1]) } }
function ghost(g, c, x, s, base, al, dx = 0, dy = 0) { if (al <= .01) return; const f = at(x + dx, s, base - dy); g.save(); g.globalAlpha = al; g.fillStyle = g.strokeStyle = '#d9e0ea'; g.lineCap = 'round'; curve(g, c.out.map(f), 1); g.fill(); g.lineWidth = 8.5 * s; curve(g, c.tail.map(f)); g.stroke(); g.restore() }
// 尖的耳朵：每一段自己顺，不磨圆
const sharp = P => { const o = []; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4)); for (let k = i > 1 ? 1 : 0; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) } return o }
const strokes = (c, x, s, base, w) => c.pen.map((q, i) => { const p = q.p.map(at(x, s, base)); return { p: q.sharp ? sharp(p) : p, raw: !!q.sharp, ms: q.ms, w, lift: i ? 90 : 160, taper: q.cut ? t => 1 - .55 * t * t : null } })
export default function (canvas, opt) {
  const { s, line, spots, u } = plan(opt), L = layers(canvas, opt), { pen } = L, w = 2.2 * clamp(u, .85, 1.25), G = spots.map(() => ({ a: 0, dx: 0, dy: 0 })), base = x => line(clamp(x, 0, opt.width)) - .5
  L.under = g => spots.forEach(([n, x], i) => ghost(g, CAT[n], x, s, base(x), G[i].a, G[i].dx, G[i].dy))
  ;(async () => {
    await pen.rest(350); await pen.loop(420, t => { G[0].a = t }); await pen.rest(260)
    for (let i = 0; i < spots.length; i++) {
      const [n, x] = spots[i]; await pen.draw(strokes(CAT[n], x, s, base(x), w))
      if (i + 1 < spots.length) { await pen.rest(n === 'loaf' ? 700 : 120); await pen.loop(520, t => { const e = 1 - (1 - t) ** 3, q = i + 1; G[i].a = 1 - Math.min(1, t * 1.7); G[i].dx = 14 * s * e; G[q].a = Math.max(0, t * 1.6 - .6); G[q].dx = -20 * s * (1 - e); G[q].dy = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 9 * s }); G[i + 1].dx = G[i + 1].dy = 0; await pen.rest(240) }
    }
    await pen.rest(260); const z = G.length - 1; await pen.loop(620, t => { G[z].a = 1 - t; G[z].dx = 34 * s * t }); L.rest(); opt.done?.()
  })()
  return L.stop
}
// 留在本子里：他走了，后面还有几个，一个比一个少几笔
export function after(canvas, opt) {
  const { x0, x1, line, H } = opt, pen = hand(canvas, opt), W = Math.min(x1 - x0, H * 1.15), list = []
  const man = (x, k, n) => { const s = H * k, b = line(x), f = P => P.map(([a, c]) => [x + a * s, b - c * s]), w = 1.7 + k * .6; const all = [{ p: f([[-.02, .985], [.03, .9], [.045, .85], [.12, .8], [.165, .7], [.175, .5], [.18, .3], [.15, .24]]), ms: 620, w, lift: 160 }, { p: f([[-.02, .985], [-.09, .91], [-.12, .88], [-.1, .86]]), ms: 200, w }, { p: f([[-.1, .87], [-.12, .82], [-.08, .8]]), ms: 120, w }, { p: f([[-.06, .8], [-.1, .6], [-.1, .4], [-.12, .22], [.0, .24], [.15, .24]]), ms: 420, w }, { p: f([[.09, .74], [.1, .56], [.06, .44]]), ms: 200, w }, { p: f([[-.06, .23], [-.05, .1], [-.13, .015], [-.02, .02]]), ms: 240, w }, { p: f([[.09, .23], [.15, .1], [.12, 0], [.2, .03]]), ms: 240, w }]; list.push(...all.slice(0, n)) }
  man(x0 + W * .16, .98, 7); man(x0 + W * .47, .94, 5); man(x0 + W * .78, .9, 2)
  ;(async () => { await pen.rest(240); await pen.quick(list, 2300); opt.done?.() })()
  return pen.stop
}
