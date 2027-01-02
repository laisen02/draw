// 松松地绕着要画的那一样圈一圈，像手指画的那样：缺口先补平，往外让一点，抹圆。照着边描反而会断断续续（椅子的脚、栏杆），看不出圈的是谁。纯计算
import { at, away, rim, parts, clamp } from './pic.js'
// m：主角的遮罩（w × h，0–1）。返回 [x, y, x, y…]（0–1），从最高的那一点开始，顺时针，首尾相接；没有清楚的主角、或者整张都是它，就是 null
export function loose(m, w, h) {
  const k = 150 / Math.max(w, h), W = Math.max(8, Math.round(w * k)), H = Math.max(8, Math.round(h * k)), P = 32, X = W + 2 * P, Y = H + 2 * P, B = new Uint8Array(X * Y)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(m, w, h, (x + .5) / k - .5, (y + .5) / k - .5) > .45) B[(y + P) * X + x + P] = 1
  const { lab, list } = parts(B, X, Y); if (!list.length || list[0].n < 60 || list[0].n > .9 * W * H) return null; const id = list[0].id, u = Math.sqrt(list[0].n)
  const wider = (M, r) => away(M, X, Y, 1).map(v => v <= r ? 1 : 0), thinner = (M, r) => away(M, X, Y, -1).map(v => v > r ? 1 : 0); let M = Float32Array.from(lab, v => v === id ? 1 : 0); M = thinner(wider(M, u * .16), u * .16); M = wider(thinner(M, u * .06), u * .06); M = wider(M, 2.6)
  const R = rim(M, X, Y)[0]?.p; if (!R) return null; const n = R.length / 2, D = [0]; for (let i = 1; i <= n; i++) { const a = i - 1, b = i % n; D.push(D[a] + Math.hypot(R[2 * b] - R[2 * a], R[2 * b + 1] - R[2 * a + 1])) }
  const N = Math.max(40, Math.round(D[n] / 1.2)), E = []; for (let j = 0, i = 0; j < N; j++) { const d = j / N * D[n]; while (D[i + 1] < d) i++; const f = (d - D[i]) / (D[i + 1] - D[i] || 1), b = (i + 1) % n; E.push([R[2 * i] + (R[2 * b] - R[2 * i]) * f, R[2 * i + 1] + (R[2 * b + 1] - R[2 * i + 1]) * f]) }
  const s = 4.2, r = Math.ceil(s * 2.6), K = []; let sum = 0; for (let j = -r; j <= r; j++) { const v = Math.exp(-j * j / 2 / s / s); K.push(v); sum += v } const Q = E.map((_, i) => { let x = 0, y = 0; for (let j = -r; j <= r; j++) { const q = E[((i + j) % N + N) % N], v = K[j + r] / sum; x += q[0] * v; y += q[1] * v } return [clamp((x - P + .5) / W, .01, .99), clamp((y - P + .5) / H, .01, .99)] })
  const top = Q.reduce((b, q, i) => q[1] < Q[b][1] ? i : b, 0); return Float32Array.from([...Q.slice(top), ...Q.slice(0, top + 1)].flat())
}
