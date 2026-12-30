// 像素的线 → 一笔一笔：起笔收笔细一点，长线顺一点，碎的不要。找线、接线、上墨都用 app/photo/ 里现成的
//   strokes(d, n, over, { gloss 头发涂黑时要 true, more: d.mouth() }) → { I: 墨 0–1, n: 边长, L: 每一笔 }
import { trace, join, even, smooth, ink, reseed, stroke } from '../photo/pen.js'
import { parts, away } from '../photo/pic.js'
export function strokes(d, n, over, { wOut = 2.5, wIn = 1.5, wWhite = 1, least = 13, sm = 2.2, taper = 26, tip = .28, more = [], hug = 8.5, gloss = false } = {}) {
  const m = n / over | 0, N = m * m, A = new Float32Array(N), T = new Float32Array(N), F = new Float32Array(N), W = new Float32Array(N), k = 1 / (over * over * 255), row = n * 4; let white = false, black = false          // T 外圈、A 全部的线、F 涂黑、W 黑里留白
  for (let y = 0; y < m; y++) for (let x = 0, j = y * m; x < m; x++, j++) {          // 缩小：一格取平均，边就顺了。图是倒着读出来的
    let a = 0, b = 0, f = 0, w = 0, i = (n - 1 - y * over) * row + x * over * 4; for (let v = 0; v < over; v++, i -= row) for (let u = 0, q = i; u < over; u++, q += 4) { a += d[q]; b += d[q + 1]; f += d[q + 2]; w += d[q + 3] }
    if (a) T[j] = a * k; if (a || b) A[j] = (a > b ? a : b) * k; if (f) { F[j] = f * k; black = true } if (w) { W[j] = w * k; white = true }
  }
  if (black) { const Z = parts(F.map(v => v > .35 ? 1 : 0), m, m), few = new Set(); for (const c of Z.list) if (c.n < 26) few.add(c.id); if (few.size) for (let i = 0; i < N; i++) if (F[i] && few.has(Z.lab[i])) F[i] = 0 }          // 一两点的黑不要
  reseed(7); const at = (s, i) => Math.max(0, Math.min(N - 1, Math.round(s.p[3 * i + 1]) * m + Math.round(s.p[3 * i]))), near = away(T.map(v => v > .3 ? 1 : 0), m, m), O = new Float32Array(N)
  // 贴着外圈跑的里线（头顶一层一层的头发）：挤在一起，不要
  const L = join(trace(A, m, m, { sigma: 1.5, weak: .06, hi: .16 }), { gap: 7, turn: .6 }).filter(s => s.len > least).map(s => smooth(even(s, 2), sm, { corner: 1, look: 6 })).filter(s => { let a = 0, c = 0, o = 0; for (let i = 0; i < s.n; i++) { const j = at(s, i), v = near[j]; if (T[j] > .3 || v < 2.5) o++; else { a += v; c++ } } return o > s.n * .35 || !c || a / c > hug })
  for (const s of L) { const w = new Float32Array(s.n); for (let i = 0; i < s.n; i++) w[i] = T[at(s, i)] > .3 ? wOut : wIn; for (let q = 0; q < 3; q++) for (let i = 1; i < s.n - 1; i++) w[i] = (w[i - 1] + w[i] * 2 + w[i + 1]) / 4; ink(O, m, m, { ...s, w }, { r: 1, taper: Math.min(taper, s.len * .4), tip, dark: 1, soft: .6 }) }
  for (const q of more) { const p = []; for (const [x, y] of q.p) p.push(x, y, .8); const s = smooth(even(stroke(p), 1.5), 1.5, { corner: 1.4 }); ink(O, m, m, s, { r: q.w || wIn, taper: q.taper ?? s.len * .3, tip: q.tip ?? .45, dark: 1, soft: .6 }) }          // 嘴、鼻子
  if (white) { const Q = new Float32Array(N); for (const s of join(trace(W, m, m, { sigma: 1.2, weak: .06, hi: .18 }), { gap: 6 }).filter(s => s.len > least * 1.6).map(s => smooth(even(s, 2), sm))) ink(Q, m, m, s, { r: wWhite, taper: 30, tip: .1, dark: 1, soft: .6 }); for (let i = 0; i < N; i++) if (F[i]) F[i] *= 1 - Math.max(Q[i], gloss ? W[i] : 0) }
  for (let i = 0; i < N; i++) if (F[i] > O[i]) O[i] = F[i]; return { I: O, n: m, L }
}
