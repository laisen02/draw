// 跟着上一条：描一个硬币，一条歪线碰到它就绕过去，后面每一条都贴着前一条走。山是自己长出来的。
import { hand, ring, rng, clamp } from '../hand.js'
// 手不会拐尖角
const soft = h => h.map((v, i) => { const a = h[i - 2] ?? v, b = h[i - 1] ?? v, c = h[i + 1] ?? v, d = h[i + 2] ?? v; return (a + b * 2 + v * 3 + c * 2 + d) / 9 })
export function lines({ width, height, line }) {
  const u = clamp(Math.min(width / 390, height / 330), .62, 1.5), wide = Math.min(width - 44 * u, 560 * u), x0 = (width - wide) / 2, x1 = x0 + wide, r = rng(12), D = 2.5, N = Math.round(wide / D)
  const X = i => x0 + i * D, base = i => line(X(i)), coin = { x: x0 + wide * .635, r: 27 * u }, G = 6.6 * u, hump = (x, c, w, a) => a * Math.exp(-((x - c) ** 2) / (2 * w * w)), out = []
  coin.y = line(coin.x) - coin.r - 1.5 * u
  // 第一条：歪的。离纸上那条线一点点，碰到硬币就从上面绕
  let h = Array.from({ length: N + 1 }, (_, i) => { const x = (X(i) - x0) / wide; let y = 9 * u + (hump(x, .1, .03, 8) + hump(x, .27, .045, 30) + hump(x, .36, .016, 5) + hump(x, .47, .03, 5) + hump(x, .9, .04, 13) + Math.sin(x * 47) * 1.1 + Math.sin(x * 91 + 2) * .7) * u
    const d = Math.abs(X(i) - coin.x), q = coin.r + G * .8; if (d < q) y = Math.max(y, coin.r + 1.5 * u + Math.sqrt(q * q - d * d)); return y }); h = soft(h)
  const n = clamp(Math.round((height * .86 - 92 * u) / G), 8, 25)
  for (let k = 0; k < n; k++) {
    const a = k ? Math.round(r() * 5) : 0, b = N - (k ? Math.round(r() * 6) : 0), P = []; for (let i = a; i <= b; i++) P.push([X(i), base(i) - h[i]]); out.push(P)
    const R = [3, 5, 7, 9].map(f => [f * 2 + r() * 4, r() * 6, (.1 + r() * .24) * u]), S = Math.ceil(G * 1.4 / D)
    h = h.map((_, i) => { const x = (X(i) - x0) / wide, g = G * (1 + .3 * Math.sin(x * 7 + 1.2 + k * .16) * Math.min(1, k / 5)); let m = 0; if (h[i] == null) return 0; for (let j = -S; j <= S; j++) { const d = j * D; if (Math.abs(d) > g || h[i + j] == null) continue; m = Math.max(m, h[i + j] + Math.sqrt(g * g - d * d)) } for (const [f, p, z] of R) m += Math.sin(x * f * 3 + p) * z; return m }); h = soft(h)
  }
  return { u, coin, out, x0, x1 }
}
export default function (canvas, opt) {
  const pen = hand(canvas, opt), { u, coin, out } = lines(opt), w = 1.75 * clamp(u, .85, 1.25)
  ;(async () => {
    await pen.rest(500); await pen.draw([ring(coin.x, coin.y, coin.r, { ms: 850, w, a: 1.2, over: .2 })]); await pen.rest(250)
    for (let k = 0; k < out.length; k++) await pen.draw([{ p: out[k], raw: true, w, ms: Math.max(170, 1350 * Math.pow(.74, k)), lift: k < 3 ? 120 : 16 }])
    opt.done?.()
  })()
  return pen.stop
}
// 留在本子里：她脚边的水一条一条流出去
export function after(canvas, opt) {
  const { x0, x1, line, H = 220 } = opt, pen = hand(canvas, opt), r = rng(4), W = Math.min(x1, x0 + 420) - x0, D = 3, N = Math.round(W / D), G = H * .034; let h = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return G * .9 + H * (.05 * Math.exp(-((t - .3) ** 2) / .008) + .1 * Math.exp(-((t - .68) ** 2) / .014)) })
  ;(async () => {
    await pen.rest(200)
    for (let k = 0; k < 7; k++) { const a = Math.round(k * 1.5 + r() * 4), b = N - Math.round(r() * 8), P = []; for (let i = a; i <= b; i++) P.push([x0 + i * D, line(x0 + i * D) - h[i]]); await pen.draw([{ p: P, raw: true, w: 1.7, ms: Math.max(170, 620 * Math.pow(.74, k)), lift: 20 }]); h = soft(h.map((v, i) => { let m = 0; for (let j = -4; j <= 4; j++) { const d = j * D; if (Math.abs(d) <= G && h[i + j] != null) m = Math.max(m, h[i + j] + Math.sqrt(G * G - d * d)) } return m + Math.sin(i * .05 + k) * .3 })) }
    opt.done?.()
  })()
  return pen.stop
}
