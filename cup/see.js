// 看圈里的东西：先分清哪里是它、哪里是桌子，再收成黑、灰、白三块。只在这台设备里算
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)
const each4 = (j, W, H, f) => { const x = j % W, y = (j / W) | 0; if (x) f(j - 1); if (x < W - 1) f(j + 1); if (y) f(j - W); if (y < H - 1) f(j + W) }

export function lab(d, N) { // 亮度和颜色，都是 0..1 左右
  const lin = new Float32Array(256); for (let i = 0; i < 256; i++) { const v = i / 255; lin[i] = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  const f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 0.13793), L = new Float32Array(N), A = new Float32Array(N), B = new Float32Array(N)
  for (let j = 0, i = 0; j < N; j++, i += 4) { const r = lin[d[i]], g = lin[d[i + 1]], b = lin[d[i + 2]], x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089); L[j] = 1.16 * y - 0.16; A[j] = 5 * (x - y); B[j] = 2 * (y - z) }
  return { L, A, B }
}
function fillLoop(P, W, H) { const M = new Uint8Array(W * H); for (let y = 0; y < H; y++) { const X = []; for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length]; if (y0 <= y + 0.5 !== y1 <= y + 0.5) X.push(x0 + (y + 0.5 - y0) / (y1 - y0) * (x1 - x0)) } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.max(0, Math.round(X[i])); x < Math.min(W, Math.round(X[i + 1])); x++) M[y * W + x] = 1 } return M }
function far(M, W, H, v) { // 每个 M==v 的点，离另一边有多远
  const D = new Float32Array(W * H), q = 1.414; for (let i = 0; i < D.length; i++) D[i] = M[i] === v ? 1e6 : 0
  const g = (j, x, y, dx, dy, c) => { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < W && b < H && D[b * W + a] + c < D[j]) D[j] = D[b * W + a] + c }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = y * W + x; g(j, x, y, -1, 0, 1); g(j, x, y, 0, -1, 1); g(j, x, y, -1, -1, q); g(j, x, y, 1, -1, q) }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const j = y * W + x; g(j, x, y, 1, 0, 1); g(j, x, y, 0, 1, 1); g(j, x, y, 1, 1, q); g(j, x, y, -1, 1, q) }
  return D
}
/* ---- 哪里是它，哪里是桌子 ---- */
function mix(idx, C, K) { // 几种颜色。每种是一个带形状的团
  const n = idx.length, [L, A, B] = C; if (n < 40) return null; const st = Math.max(1, (n / 5000) | 0), S = []; for (let i = 0; i < n; i += st) S.push(idx[i])
  let m = [[L[S[0]], A[S[0]], B[S[0]]]]; const dd = new Float32Array(S.length).fill(1e9)
  while (m.length < K) { const c = m[m.length - 1]; let best = -1, k = 0; for (let i = 0; i < S.length; i++) { const j = S[i], v = (L[j] - c[0]) ** 2 + (A[j] - c[1]) ** 2 + (B[j] - c[2]) ** 2; if (v < dd[i]) dd[i] = v; const w = dd[i] * (0.4 + ((i * 7919) % 1000) / 1000); if (w > best) { best = w; k = i } } m.push([L[S[k]], A[S[k]], B[S[k]]]) }
  const lab = new Uint8Array(S.length)
  for (let it = 0; it < 7; it++) { const s = m.map(() => [0, 0, 0, 0]); for (let i = 0; i < S.length; i++) { const j = S[i]; let b = 1e9, k = 0; for (let q = 0; q < m.length; q++) { const v = (L[j] - m[q][0]) ** 2 + (A[j] - m[q][1]) ** 2 + (B[j] - m[q][2]) ** 2; if (v < b) { b = v; k = q } } lab[i] = k; const t = s[k]; t[0] += L[j]; t[1] += A[j]; t[2] += B[j]; t[3]++ } m = m.map((c, q) => (s[q][3] ? [s[q][0] / s[q][3], s[q][1] / s[q][3], s[q][2] / s[q][3]] : c)) }
  const G = []
  for (let q = 0; q < m.length; q++) { const c = m[q]; let a = 0, b = 0, d = 0, e = 0, f = 0, g = 0, k = 0; for (let i = 0; i < S.length; i++) if (lab[i] === q) { const j = S[i], x = L[j] - c[0], y = A[j] - c[1], z = B[j] - c[2]; a += x * x; b += x * y; d += x * z; e += y * y; f += y * z; g += z * z; k++ } if (k < 8) continue
    const r = 0.0006; a = a / k + r; b /= k; d /= k; e = e / k + r; f /= k; g = g / k + r; const D = a * (e * g - f * f) - b * (b * g - f * d) + d * (b * f - e * d); G.push({ c, i: [(e * g - f * f) / D, (d * f - b * g) / D, (b * f - d * e) / D, (a * g - d * d) / D, (b * d - a * f) / D, (a * e - b * b) / D], w: -Math.log(k / S.length) + 0.5 * Math.log(D) }) }
  return G
}
const cost = (G, l, a, b) => { let m = 1e9; for (const g of G) { const x = l - g.c[0], y = a - g.c[1], z = b - g.c[2], i = g.i, v = g.w + 0.5 * (x * x * i[0] + 2 * x * y * i[1] + 2 * x * z * i[2] + y * y * i[3] + 2 * y * z * i[4] + z * z * i[5]); if (v < m) m = v } return m }
function pieces(M, W, H, v = 1) { const lab = new Int32Array(W * H), st = [], out = []; for (let s = 0; s < M.length; s++) { if (M[s] !== v || lab[s]) continue; const id = out.length + 1, mem = []; st.push(s); lab[s] = id; let edge = false; while (st.length) { const j = st.pop(); mem.push(j); const x = j % W, y = (j / W) | 0; if (!x || !y || x === W - 1 || y === H - 1) edge = true; each4(j, W, H, i => { if (M[i] === v && !lab[i]) { lab[i] = id; st.push(i) } }) } out.push({ mem, edge }) } return out }
function cutOut(C, In, W, H, S, din, dout) {
  const N = W * H, [L, A, B] = C, wx = new Float32Array(N), wy = new Float32Array(N), P = new Float32Array(N), U = new Float32Array(N); let s = 0, n = 0
  const df = (i, j) => (L[i] - L[j]) ** 2 + (A[i] - A[j]) ** 2 + (B[i] - B[j]) ** 2
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = y * W + x; if (x < W - 1) { s += wx[j] = df(j, j + 1); n++ } if (y < H - 1) { s += wy[j] = df(j, j + W); n++ } }
  const beta = 1 / (2 * s / n + 1e-6); for (let j = 0; j < N; j++) { wx[j] = Math.exp(-beta * wx[j]) + 0.004; wy[j] = Math.exp(-beta * wy[j]) + 0.004 }
  const near = 0.04 * S; for (let j = 0; j < N; j++) P[j] = In[j] && din[j] > 0.11 * S ? 1 : 0
  for (let it = 0; it < 4; it++) {
    const f = [], b = []; for (let j = 0; j < N; j++) { if (In[j] && P[j] > 0.5) f.push(j); else if (it ? In[j] || dout[j] < 0.36 * S : din[j] < 0.035 * S && dout[j] < 0.4 * S) b.push(j) } const F = mix(f, C, 5), G = mix(b, C, 5); if (!F || !G) return null
    for (let j = 0; j < N; j++) if (In[j]) { const u = clamp(cost(G, L[j], A[j], B[j]) - cost(F, L[j], A[j], B[j]), -5, 5) - 2.6 * (din[j] > 0 ? Math.exp(-((din[j] / near) ** 2)) : 1 - 1.4 * din[j] / near) + 0.3 + 3.4 * clamp((din[j] - 0.2 * S) / (0.14 * S), 0, 1) - 2 * clamp(1 - din[j] / (0.2 * S), 0, 1); U[j] = 1 / (1 + Math.exp(-u)) }
    for (let k = 0; k < 60; k++) for (let c = 0; c < 2; c++) for (let y = 1; y < H - 1; y++) for (let x = 1 + ((y + c) & 1); x < W - 1; x += 2) { const j = y * W + x; if (!In[j]) continue; const a = wx[j - 1], e = wx[j], g = wy[j - W], h = wy[j], q = 0.05 + 0.35 * Math.abs(U[j] - 0.5), v = (a * P[j - 1] + e * P[j + 1] + g * P[j - W] + h * P[j + W] + q * U[j]) / (a + e + g + h + q); P[j] += 1.5 * (v - P[j]) }
  }
  const M = new Uint8Array(N); for (let j = 0; j < N; j++) M[j] = In[j] && P[j] > 0.5 ? 1 : 0
  let ps = pieces(M, W, H).sort((a, b) => b.mem.length - a.mem.length); if (!ps.length) return null; const main = ps[0].mem.length; for (const p of ps.slice(1)) if (p.mem.length < main * 0.06) for (const j of p.mem) M[j] = 0
  for (const p of pieces(M, W, H, 0)) if (!p.edge && p.mem.length < main * 0.012) for (const j of p.mem) M[j] = 1
  return M
}
function open(M, W, H, r) { const a = far(M, W, H, 1), E = new Uint8Array(W * H); for (let j = 0; j < E.length; j++) E[j] = a[j] > r ? 1 : 0; const b = far(E, W, H, 0), O = new Uint8Array(W * H); for (let j = 0; j < O.length; j++) O[j] = E[j] || (M[j] && b[j] <= r + 0.5) ? 1 : 0; const p = pieces(O, W, H).sort((x, y) => y.mem.length - x.mem.length); if (p.length) for (const q of p.slice(1)) if (q.mem.length < p[0].mem.length * 0.06) for (const j of q.mem) O[j] = 0; return O }
/* ---- 三块 ---- */
function sums(A, W, H) { const S = new Float64Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let r = 0; for (let x = 0; x < W; x++) { r += A[y * W + x]; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + r } } return S }
const box = (S, W, x0, y0, x1, y1) => S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0]
function calm(T, M, W, H, r) { // 像眯起眼睛：小花纹没了，边还是利的。只跟自己这一边的点取平均
  const O = new Float32Array(W * H), N = W * H, a = new Float32Array(N), b = new Float32Array(N), c = new Float32Array(N)
  for (let v = 0; v < 2; v++) { for (let j = 0; j < N; j++) { const m = M[j] === v ? 1 : 0; a[j] = m; b[j] = T[j] * m; c[j] = T[j] * T[j] * m } const Sa = sums(a, W, H), Sb = sums(b, W, H), Sc = sums(c, W, H)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (M[y * W + x] !== v) continue; let best = 1e9, m = T[y * W + x]; for (let k = 0; k < 4; k++) { const x0 = Math.max(0, k & 1 ? x : x - r), x1 = Math.min(W, (k & 1 ? x + r : x) + 1), y0 = Math.max(0, k & 2 ? y : y - r), y1 = Math.min(H, (k & 2 ? y + r : y) + 1), n = box(Sa, W, x0, y0, x1, y1); if (n < (r + 1)) continue; const u = box(Sb, W, x0, y0, x1, y1) / n, q = box(Sc, W, x0, y0, x1, y1) / n - u * u + 0.002 * (1 - n / ((r + 1) ** 2)); if (q < best) { best = q; m = u } } O[y * W + x] = m }
  } return O
}
function twoCuts(V) { // 两刀切成三块，每块里面尽量接近
  const N = 80, h = new Float64Array(N); for (const v of V) h[clamp((v * N) | 0, 0, N - 1)]++
  const c = new Float64Array(N + 1), s = new Float64Array(N + 1); for (let i = 0; i < N; i++) { c[i + 1] = c[i] + h[i]; s[i + 1] = s[i] + h[i] * (i + 0.5) / N }
  const part = (a, b) => { const m = c[b] - c[a]; return m ? (s[b] - s[a]) ** 2 / m : 0 }, mean = (a, b) => (c[b] - c[a] ? (s[b] - s[a]) / (c[b] - c[a]) : null); let best = -1, p = 26, q = 54
  for (let a = 1; a < N - 1; a++) for (let b = a + 1; b < N; b++) { const v = part(0, a) + part(a, b) + part(b, N); if (v > best) { best = v; p = a; q = b } }
  // 刀落在两团中间最空的地方，不要切在慢慢变暗的地方
  const z = new Float64Array(N); for (let i = 0; i < N; i++) for (let e = -3; e <= 3; e++) z[i] += (h[clamp(i + e, 0, N - 1)] || 0) * (4 - Math.abs(e))
  const gap = (a, b, now) => { if (a === null || b === null) return now; const l = Math.round(a * N), r = Math.round(b * N); let k = now, v = z[now]; for (let i = l + 1; i < r; i++) { const w = z[i] * (1 + 0.6 * Math.abs(i - now) / N * 4); if (w < v * 0.8) { v = w; k = i } } return k }
  const p2 = gap(mean(0, p), mean(p, q), p), q2 = gap(mean(p, q), mean(q, N), q); p = p2; q = Math.max(q2, p + 1)
  return { t: [p / N, q / N], m: [mean(0, p), mean(p, q), mean(q, N)], f: [c[p] / V.length, (c[q] - c[p]) / V.length, 1 - c[q] / V.length] }
}
const med = V => { const a = Float32Array.from(V).sort(); return a.length ? a[a.length >> 1] : 0.5 }

function reach(loop, M, W, H, m) { // 圈切到了它，就把圈撑大一点，刚好放得下
  const n = loop.length; let cx = 0, cy = 0; for (const [x, y] of loop) { cx += x / n; cy += y / n }
  const q = 72, R = new Float32Array(q), a = (x, y) => ((Math.round(Math.atan2(y - cy, x - cx) / 6.28319 * q) % q) + q) % q; for (let j = 0; j < M.length; j++) if (M[j]) { const x = j % W, y = (j / W) | 0, i = a(x, y), r = Math.hypot(x - cx, y - cy) + m; for (let e = -2; e <= 2; e++) { const k = (i + e + q) % q; if (r > R[k]) R[k] = r } }
  const g = loop.map(([x, y]) => { const r = Math.hypot(x - cx, y - cy) || 1; return Math.max(1, R[a(x, y)] / r) }), s = g.map((_, i) => { let v = 0, w = 0; for (let e = -6; e <= 6; e++) { const c = 7 - Math.abs(e); v += g[(i + e + n) % n] * c; w += c } return Math.max(v / w, g[i] * 0.985) })
  return loop.map(([x, y], i) => [clamp(cx + (x - cx) * s[i], 0, W), clamp(cy + (y - cy) * s[i], 0, H)])
}
export function see({ d, W, H, loop, man, shape }) { // shape：现成照片上，人手描好的外形（可以没有）
  const N = W * H, { L, A, B } = lab(d, N); let In = fillLoop(loop, W, H), area = 0; for (const v of In) area += v; const S = Math.sqrt(area); let din = far(In, W, H, 1), dout = far(In, W, H, 0)
  const T = new Float32Array(N); for (let j = 0; j < N; j++) T[j] = clamp(L[j] + 0.12 * Math.hypot(A[j], B[j]), 0, 1) // 很艳的颜色，看起来比算出来的亮
  const wide = new Uint8Array(N), ds = new Float32Array(N); for (let j = 0; j < N; j++) { ds[j] = In[j] ? din[j] : -dout[j]; wide[j] = ds[j] > -0.09 * S ? 1 : 0 }
  let M, on = 0; if (shape) { M = fillLoop(shape[0], W, H); for (const h of shape.slice(1)) { const q = fillLoop(h, W, H); for (let j = 0; j < N; j++) if (q[j]) M[j] = 0 } } else M = cutOut([L, A, B], wide, W, H, S, ds, dout); if (M) for (const v of M) on += v; const sure = !!M && on > area * 0.14 && on < area * 0.96; if (!sure) M = In.slice(); else { if (!shape) M = open(M, W, H, 2); loop = reach(loop, M, W, H, 0.035 * S); In = fillLoop(loop, W, H); din = far(In, W, H, 1); dout = far(In, W, H, 0); area = 0; for (const v of In) area += v }
  let F = calm(calm(calm(T, M, W, H, 3), M, W, H, 3), M, W, H, 2)
  const Vo = [], Vb = []; for (let j = 0; j < N; j++) if (In[j]) (M[j] ? Vo : Vb).push(F[j])
  // 它自己：亮的、中间的、暗的
  const c = twoCuts(Vo); let [t0, t1] = c.t; const [m0, m1, m2] = c.m
  if (m0 !== null && m1 !== null && m1 - m0 < 0.13) t0 = m0 < 0.34 ? t0 : -1; if (m1 !== null && m2 !== null && m2 - m1 < 0.11) { if (m1 > 0.62) t1 = t0 + 0.01; else if (m2 < 0.5) t1 = 2 }
  t0 = Math.min(t0, 0.36); t1 = clamp(t1, t0 + 0.001, 2); if (t1 > 0.86) t1 = c.m[2] > 0.9 ? 0.86 : t1
  const K = new Uint8Array(N).fill(sure ? 9 : 2); for (let j = 0; j < N; j++) if (M[j]) K[j] = F[j] < t0 ? 0 : F[j] < t1 ? 1 : 2
  // 桌子：收成一块，要和它的边分得开；影子另外算
  let bg = 1, under = null, shade = null
  if (sure && Vb.length > 20) {
    let sx = 0, sy = 0, sv = 0, n = 0, xx = 0, yy = 0, xy = 0, xv = 0, yv = 0; const mb = med(Vb); for (let j = 0; j < N; j++) if (In[j] && !M[j] && Math.abs(F[j] - mb) < 0.16) { const x = j % W - W / 2, y = ((j / W) | 0) - H / 2, v = F[j]; sx += x; sy += y; sv += v; xx += x * x; yy += y * y; xy += x * y; xv += x * v; yv += y * v; n++ }
    const ax = xx - sx * sx / n, ay = yy - sy * sy / n, axy = xy - sx * sy / n, bx = xv - sx * sv / n, by = yv - sy * sv / n, D = ax * ay - axy * axy || 1, gx = clamp((bx * ay - by * axy) / D, -0.4 / W, 0.4 / W), gy = clamp((by * ax - bx * axy) / D, -0.4 / H, 0.4 / H), g0 = (sv - gx * sx - gy * sy) / n
    const dm1 = far(M, W, H, 1); let rv = 0, rn = 0; const edge = new Uint8Array(N); for (let j = 0; j < N; j++) if (M[j]) { let e = false; each4(j, W, H, i => { if (!M[i] && In[i]) e = true }); if (e) { edge[j] = 1; rv += F[j]; rn++ } }
    const lit = rv / (rn || 1) - mb; let split = null; { const q = twoCuts(Vb), lo = Vb.filter(v => v < 0.36), hi = Vb.filter(v => v > 0.42); if (lo.length > Vb.length * 0.22 && hi.length > Vb.length * 0.14 && rv / (rn || 1) > 0.5 && med(lo) < 0.28) split = 0.39 } // 桌子本来就有很暗和很亮的两块
    bg = split ? 0 : lit < -0.05 ? (mb < 0.3 ? 1 : 2) : mb < 0.27 ? 0 : 1 // 它比桌子暗，桌子就留白；它比桌子亮，桌子就是灰或黑
    if (bg === 1 && lit > 0.12 && m2 !== null) { const q = mb + 0.36 * (m2 - mb); if (t1 > q && t1 < 2) { t1 = Math.max(q, t0 + 0.08); for (let j = 0; j < N; j++) if (M[j] && F[j] >= t1) K[j] = 2 }
      const Cs = new Float32Array(N); for (let j = 0; j < N; j++) Cs[j] = Math.hypot(A[j], B[j]); const Cm = calm(calm(Cs, M, W, H, 3), M, W, H, 2), w = []; for (let j = 0; j < N; j++) if (M[j] && F[j] > Math.max(0.78, t1)) w.push(Cm[j]); const cw = w.length > on * 0.08 ? med(w) : 9
      if (cw < 0.16) for (let j = 0; j < N; j++) if (M[j] && F[j] > 0.36 && F[j] > t0 && Cm[j] < Math.max(0.13, cw + 0.06)) K[j] = 2 } // 白杯子的暗面还是算白，不然会和桌子、和茶混在一起
    for (const bk of split ? [0, 1] : [bg]) for (const p of pieces(K, W, H, bk)) { let n = 0, v = 0, rim = 0; for (const j of p.mem) if (M[j]) { n++; v += F[j]; rim += edge[j] } if (!n || rim < 3 || rim < Math.sqrt(n) * 0.35) continue; const k = bk === 0 || bk === 2 ? 1 : split || v / n > mb - 0.06 ? 2 : 0; const all = bk === 0 || v / n > 0.8 || k === 0; for (const j of p.mem) if (M[j] && (all || dm1[j] < 0.05 * S)) K[j] = k } // 贴着外边的地方，不能和桌子一样
    for (let j = 0; j < N; j++) if (!M[j]) K[j] = split && F[j] > split ? 1 : bg
    const dm = far(M, W, H, 0), Q = new Uint8Array(N); shade = new Uint8Array(N); let bot = 0, top = H; for (let j = 0; j < N; j++) if (M[j]) { const y = (j / W) | 0; if (y > bot) bot = y; if (y < top) top = y }
    for (let j = 0; j < N; j++) if (In[j] && !M[j]) { const e = g0 + gx * (j % W - W / 2) + gy * (((j / W) | 0) - H / 2); if (F[j] < e - Math.max(0.085, 0.17 * e) && dm[j] < 0.34 * S) Q[j] = 1 }
    for (const p of pieces(Q, W, H)) { let nr = 1e9, low = 0; for (const j of p.mem) { if (dm[j] < nr) nr = dm[j]; if (((j / W) | 0) > top + (bot - top) * 0.6) low++ } if (nr < 3 && p.mem.length > area * 0.006) for (const j of p.mem) { K[j] = Math.max(0, K[j] - 1); if (low) shade[j] = 1 } }
  }
  for (let r = 0; r < 3; r++) for (let v = 0; v < 3; v++) for (const p of pieces(K, W, H, v)) if (p.mem.length < area * (v === 0 ? 0.0032 : 0.0045)) { const e = [0, 0, 0]; for (const j of p.mem) each4(j, W, H, i => { if (K[i] !== v) e[K[i]]++ }); const k = e.indexOf(Math.max(...e)); for (const j of p.mem) K[j] = k }
  // 只剩灰和白：把最暗的一小块变成黑，不然没有地方下笔
  let blk = 0; for (let j = 0; j < N; j++) if (In[j] && !K[j]) blk++
  if (blk < area * 0.008) { const V = []; for (let j = 0; j < N; j++) if (In[j] && (M[j] || (shade && shade[j]))) V.push(F[j]); V.sort((a, b) => a - b); const q = V[(V.length * 0.1) | 0]; if (q < med(V) - 0.08) for (let j = 0; j < N; j++) if (In[j] && (M[j] || (shade && shade[j])) && F[j] <= q) K[j] = 0 }
  if (shade) { let n = 0; for (const v of shade) n += v; if (n > area * 0.006) under = shade }
  return { W, H, loop, K, F, T, In, M: sure ? M : null, under, ring: ringAt({ W, H, K, F, In, M, man, S, din }), box: boxOf(sure ? M : In, W, H), info: { sure, t0, t1, bg, on: on / area, m: c.m.map(v => v && +v.toFixed(2)) } }
}
function boxOf(M, W, H) { let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let j = 0; j < M.length; j++) if (M[j]) { const x = j % W, y = (j / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } return [x0 / W, y0 / H, (x1 + 1) / W, (y1 + 1) / H] }
// 圈：最黑的一块和亮处相接的边。圈里一半黑，一半亮；离小人远一点，也别靠近剪开的边
function ringAt({ W, H, K, F, In, M, man, S, din }, loose) {
  const N = W * H, a = new Float32Array(N), b = new Float32Array(N), f = new Float32Array(N), m = new Float32Array(N), o = new Float32Array(N); for (let j = 0; j < N; j++) { a[j] = K[j] === 0 && In[j] ? 1 : 0; b[j] = K[j] === 2 && In[j] ? 1 : 0; f[j] = F[j] * a[j]; m[j] = man ? man[j] : 0; o[j] = M && M[j] ? 1 : 0 }
  const Sa = sums(a, W, H), Sb = sums(b, W, H), Sf = sums(f, W, H), Sm = sums(m, W, H), So = sums(o, W, H), R = Math.max(5, Math.round(S * 0.085)), q = Math.round(R * 0.82); let best = -1e9, at = null
  for (let y = R; y < H - R; y++) for (let x = R; x < W - R; x++) { const j = y * W + x; if (!In[j] || din[j] < R * 1.15) continue; const n = (2 * q + 1) ** 2, k = box(Sa, W, x - q, y - q, x + q + 1, y + q + 1) / n; if (k < 0.2 || k > 0.8) continue
    const w = box(Sb, W, x - q, y - q, x + q + 1, y + q + 1) / n, dk = box(Sf, W, x - q, y - q, x + q + 1, y + q + 1) / n / k, r = Math.round(R * 1.7), hid = box(Sm, W, Math.max(0, x - r), Math.max(0, y - r), Math.min(W, x + r + 1), Math.min(H, y + r + 1)) / ((2 * r + 1) ** 2), ob = box(So, W, x - q, y - q, x + q + 1, y + q + 1) / n
    if (!loose && hid > 0.05) continue; const s = 2.2 * (1 - Math.abs(2 * k - 1)) + 1.1 * w - 2.4 * dk - 9 * Math.max(0, hid - 0.03) + 0.9 * Math.min(1, ob * 2.2) + 0.25 * y / H; if (s > best) { best = s; at = { x, y } } }
  if (!at && !loose) return ringAt({ W, H, K, F, In, M, man, S, din }, true); if (!at) { let v = 9; const Sx = sums(F, W, H); for (let y = R; y < H - R; y += 2) for (let x = R; x < W - R; x += 2) { if (din[y * W + x] < R * 1.1) continue; const e = box(Sx, W, x - q, y - q, x + q + 1, y + q + 1) / (2 * q + 1) ** 2 + box(Sm, W, x - q, y - q, x + q + 1, y + q + 1) / (2 * q + 1) ** 2; if (e < v) { v = e; at = { x, y } } } } 
  return at ? { u: at.x / W, v: at.y / H, r: R / W } : null
}

/* ---- 画出来：边是圆滑的，像剪出来的纸 ---- */
function soft(I, W, H) { const k = [0.06, 0.24, 0.4, 0.24, 0.06], t = new Float32Array(W * H), o = new Float32Array(W * H); for (let r = 0; r < 2; r++) { const s = r ? o : I; const src = r ? Float32Array.from(o) : s; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let i = -2; i <= 2; i++) v += k[i + 2] * src[y * W + clamp(x + i, 0, W - 1)]; t[y * W + x] = v } for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let i = -2; i <= 2; i++) v += k[i + 2] * t[clamp(y + i, 0, H - 1) * W + x]; o[y * W + x] = v } } return o }
function grow(F, W, H, w, h) { // 放大，边不起锯齿
  const T = new Float32Array(w * H), O = new Float32Array(w * h), wt = (n, m) => { const I = new Int32Array(n * 4), C = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const p = (i + 0.5) * m / n - 0.5, b = Math.floor(p), f = p - b, c = [(1 - f) ** 3 / 6, (3 * f ** 3 - 6 * f * f + 4) / 6, (-3 * f ** 3 + 3 * f * f + 3 * f + 1) / 6, f ** 3 / 6]; for (let j = 0; j < 4; j++) { I[i * 4 + j] = clamp(b - 1 + j, 0, m - 1); C[i * 4 + j] = c[j] } } return [I, C] }
  const [XI, XC] = wt(w, W), [YI, YC] = wt(h, H)
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) { const i = x * 4, r = y * W; T[y * w + x] = F[r + XI[i]] * XC[i] + F[r + XI[i + 1]] * XC[i + 1] + F[r + XI[i + 2]] * XC[i + 2] + F[r + XI[i + 3]] * XC[i + 3] }
  for (let y = 0; y < h; y++) { const i = y * 4, a = YI[i] * w, b = YI[i + 1] * w, c = YI[i + 2] * w, d = YI[i + 3] * w; for (let x = 0; x < w; x++) O[y * w + x] = T[a + x] * YC[i] + T[b + x] * YC[i + 1] + T[c + x] * YC[i + 2] + T[d + x] * YC[i + 3] }
  return O
}
export const BLACK = [23, 22, 21], GREY = [172, 170, 166], WHITE = [252, 252, 251]
export function paint(a, side = 900) {
  const { W, H, K, under } = a, k = side / Math.max(W, H), w = Math.round(W * k), h = Math.round(H * k), N = W * H, i0 = new Float32Array(N), i1 = new Float32Array(N); for (let j = 0; j < N; j++) { i0[j] = K[j] === 0 ? 1 : 0; i1[j] = K[j] <= 1 ? 1 : 0 }
  const O0 = grow(soft(soft(i0, W, H), W, H), W, H, w, h), O1 = grow(soft(soft(i1, W, H), W, H), W, H, w, h), aa = O => { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = y * w + x, gx = O[y * w + Math.min(w - 1, x + 1)] - O[y * w + Math.max(0, x - 1)], gy = O[Math.min(h - 1, y + 1) * w + x] - O[Math.max(0, y - 1) * w + x]; o[j] = clamp(0.5 + (O[j] - 0.5) / (Math.hypot(gx, gy) / 2 + 3e-3), 0, 1) } return o }
  const m = aa(O0), n = aa(O1), rgba = new Uint8ClampedArray(w * h * 4); for (let j = 0; j < w * h; j++) { for (let c = 0; c < 3; c++) rgba[j * 4 + c] = (WHITE[c] * (1 - n[j]) + GREY[c] * n[j]) * (1 - m[j]) + BLACK[c] * m[j]; rgba[j * 4 + 3] = 255 }
  let low = null; if (under) { const u = aa(grow(soft(Float32Array.from(under), W, H), W, H, w, h)); low = new Uint8ClampedArray(w * h * 4); for (let j = 0; j < w * h; j++) { low[j * 4] = 23; low[j * 4 + 1] = 22; low[j * 4 + 2] = 21; low[j * 4 + 3] = 255 * u[j] } }
  let cut = null; if (a.M) { const u = aa(grow(soft(Float32Array.from(a.M), W, H), W, H, w, h)); cut = new Uint8ClampedArray(w * h * 4); for (let j = 0; j < w * h; j++) cut[j * 4 + 3] = 255 * u[j] } // 只有它自己，桌子不要
  return { w, h, rgba, low, cut }
}
