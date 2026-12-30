// 处理像素的小工具：缩放、明暗、遮罩、外圈。纯计算，Worker、主线程、Node 里都能跑。
import { blur } from './pen.js'
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v
export const step = (v, a, b) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v) }

// 裁一块、缩放（缩小时取平均，没有锯齿）。src 每个像素 ch 个数，只取前 out 个；r = [x0, y0, x1, y1] 像素。返回一层一层放的 Float32Array
export function fit(src, sw, sh, r, w, h, ch = 1, out = 1, gain = 1) {
  const axis = (a, b, n, lim) => { const s = (b - a) / n, R = Math.max(1, s), I = [], K = []; for (let i = 0; i < n; i++) { const c = a + (i + .5) * s - .5, lo = Math.max(0, Math.ceil(c - R)), hi = Math.min(lim - 1, Math.floor(c + R)), k = []; let sum = 0; for (let j = lo; j <= hi; j++) { const v = Math.max(0, 1 - Math.abs(j - c) / R); k.push(v); sum += v } if (!sum) { I.push(clamp(Math.round(c), 0, lim - 1)); K.push([1]) } else { I.push(lo); K.push(k.map(v => v / sum)) } } return [I, K] }
  const [XI, XK] = axis(r[0], r[2], w, sw), [YI, YK] = axis(r[1], r[3], h, sh), y0 = YI[0], y1 = YI[h - 1] + YK[h - 1].length, o = new Float32Array(w * h * out), t = new Float32Array(w * (y1 - y0))
  for (let c = 0; c < out; c++) {
    for (let y = y0; y < y1; y++) { const a = y * sw * ch + c, b = (y - y0) * w; for (let x = 0; x < w; x++) { const k = XK[x]; let i = a + XI[x] * ch, v = 0; for (let j = 0; j < k.length; j++, i += ch) v += src[i] * k[j]; t[b + x] = v } }
    for (let y = 0; y < h; y++) { const k = YK[y], b = c * w * h + y * w; let i = (YI[y] - y0) * w; for (let j = 0; j < k.length; j++, i += w) { const g = k[j] * gain; for (let x = 0; x < w; x++) o[b + x] += t[i + x] * g } }
  } return o
}
export function at(I, w, h, x, y) { x = clamp(x, 0, w - 1.001); y = clamp(y, 0, h - 1.001); const a = x | 0, b = y | 0, u = x - a, v = y - b, i = b * w + a; return (I[i] * (1 - u) + I[i + 1] * u) * (1 - v) + (I[i + w] * (1 - u) + I[i + w + 1] * u) * v }
export const luma = (P, n) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = .299 * P[i] + .587 * P[n + i] + .114 * P[2 * n + i]; return o }

// 太暗、灰蒙蒙的照片先调亮一点，网络才看得见。返回一张对照表（0–255 → 0–1）
export function tone(L) {
  const H = new Float64Array(256); for (const v of L) H[clamp(Math.round(v * 255), 0, 255)]++; const q = p => { let s = 0; for (let i = 0; i < 256; i++) { s += H[i]; if (s >= p * L.length) return i / 255 } return 1 }
  const lo = q(.01), hi = q(.99), k = Math.max(hi - lo, .35), m = clamp((q(.5) - lo) / k, .02, 1), g = m < .36 ? Math.max(.5, Math.log(.42) / Math.log(m)) : 1, T = new Float32Array(256); for (let i = 0; i < 256; i++) T[i] = Math.pow(clamp((i / 255 - lo) / k), g); return T
}

// 一块一块分开。返回 [{ id, n, x0, y0, x1, y1, cx, cy }]，大的在前；lab 是每个像素属于哪块
export function parts(M, w, h) {
  const lab = new Int32Array(w * h), st = new Int32Array(w * h), out = []; let id = 0
  for (let s = 0; s < M.length; s++) if (M[s] && !lab[s]) { let n = 1; st[0] = s; lab[s] = ++id; const c = { id, n: 0, x0: w, y0: h, x1: 0, y1: 0, cx: 0, cy: 0 }; while (n) { const i = st[--n], x = i % w, y = (i - x) / w; c.n++; c.cx += x; c.cy += y; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y; if (x && M[i - 1] && !lab[i - 1]) { lab[i - 1] = id; st[n++] = i - 1 } if (x < w - 1 && M[i + 1] && !lab[i + 1]) { lab[i + 1] = id; st[n++] = i + 1 } if (y && M[i - w] && !lab[i - w]) { lab[i - w] = id; st[n++] = i - w } if (y < h - 1 && M[i + w] && !lab[i + w]) { lab[i + w] = id; st[n++] = i + w } } c.cx /= c.n; c.cy /= c.n; c.x1++; c.y1++; out.push(c) }
  return { lab, list: out.sort((a, b) => b.n - a.n) }
}

// 照着照片把遮罩的边修准（guided filter）。guide、P 都是 w×h
export function guided(G, P, w, h, r, eps) {
  const box = A => { const t = new Float32Array(w * h), o = new Float32Array(w * h); for (let y = 0; y < h; y++) { let s = 0; const a = y * w; for (let x = -r; x < w; x++) { if (x + r < w) s += A[a + x + r]; if (x - r - 1 >= 0) s -= A[a + x - r - 1]; if (x >= 0) t[a + x] = s / (Math.min(w - 1, x + r) - Math.max(0, x - r) + 1) } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h; y++) { if (y + r < h) s += t[(y + r) * w + x]; if (y - r - 1 >= 0) s -= t[(y - r - 1) * w + x]; if (y >= 0) o[y * w + x] = s / (Math.min(h - 1, y + r) - Math.max(0, y - r) + 1) } } return o }
  const n = w * h, m = new Float32Array(n), q = new Float32Array(n), a = box(G), b = box(P); for (let i = 0; i < n; i++) { m[i] = G[i] * P[i]; q[i] = G[i] * G[i] } const c = box(m), d = box(q), A = new Float32Array(n), B = new Float32Array(n); for (let i = 0; i < n; i++) { A[i] = (c[i] - a[i] * b[i]) / (d[i] - a[i] * a[i] + eps); B[i] = b[i] - A[i] * a[i] }
  const x = box(A), y = box(B), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = clamp(x[i] * G[i] + y[i]); return o
}

// 离遮罩多远（像素），在里面是 0。dir = 1 量外面，-1 量里面
export function away(M, w, h, dir = 1) {
  const D = new Float32Array(w * h), I = 1e6; for (let i = 0; i < D.length; i++) D[i] = (dir > 0 ? M[i] > .5 : M[i] <= .5) ? 0 : I; const q = Math.SQRT2
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let v = D[i]; if (!v) continue; if (x) v = Math.min(v, D[i - 1] + 1); if (y) { v = Math.min(v, D[i - w] + 1); if (x) v = Math.min(v, D[i - w - 1] + q); if (x < w - 1) v = Math.min(v, D[i - w + 1] + q) } D[i] = v }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; let v = D[i]; if (!v) continue; if (x < w - 1) v = Math.min(v, D[i + 1] + 1); if (y < h - 1) { v = Math.min(v, D[i + w] + 1); if (x < w - 1) v = Math.min(v, D[i + w + 1] + q); if (x) v = Math.min(v, D[i + w - 1] + q) } D[i] = v }
  return D
}

// 遮罩外面那一圈（顺时针走一圈，坐标带小数）。只要最外面的，洞不要
export function rim(M, w, h, lev = .5) {
  const W = w + 2, H = h + 2, F = new Float32Array(W * H); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) F[(y + 1) * W + x + 1] = M[y * w + x]
  const seen = new Uint8Array(W * H * 4), out = [], mix = (a, b) => clamp((lev - a) / (b - a || 1e-6), .02, .98)
  // marching squares：格子的四条边 0 上 1 右 2 下 3 左
  const cell = (x, y) => (F[y * W + x] > lev) | (F[y * W + x + 1] > lev) << 1 | (F[(y + 1) * W + x + 1] > lev) << 2 | (F[(y + 1) * W + x] > lev) << 3
  const NEXT = { 1: { 3: 0 }, 2: { 0: 1 }, 3: { 3: 1 }, 4: { 1: 2 }, 5: { 3: 0, 1: 2 }, 6: { 0: 2 }, 7: { 3: 2 }, 8: { 2: 3 }, 9: { 2: 0 }, 10: { 0: 1, 2: 3 }, 11: { 2: 1 }, 12: { 1: 3 }, 13: { 1: 0 }, 14: { 0: 3 } }
  const pt = (x, y, e) => { const a = y * W + x; return e === 0 ? [x + mix(F[a], F[a + 1]), y] : e === 1 ? [x + 1, y + mix(F[a + 1], F[a + W + 1])] : e === 2 ? [x + mix(F[a + W], F[a + W + 1]), y + 1] : [x, y + mix(F[a], F[a + W])] }
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const c = cell(x, y); if (!c || c === 15) continue; for (const e0 of Object.keys(NEXT[c])) { if (seen[(y * W + x) * 4 + +e0]) continue; const P = []; let X = x, Y = y, e = +e0
    for (let g = 0; g < 4 * W * H; g++) { const k = (Y * W + X) * 4 + e; if (seen[k]) break; seen[k] = 1; const o = NEXT[cell(X, Y)]?.[e]; if (o === undefined) break; const q = pt(X, Y, o); P.push(q[0] - 1, q[1] - 1); if (o === 0) { Y--; e = 2 } else if (o === 1) { X++; e = 3 } else if (o === 2) { Y++; e = 0 } else { X--; e = 1 } if (X < 0 || Y < 0 || X >= W - 1 || Y >= H - 1) break }
    let A = 0; const n = P.length / 2; for (let i = 0; i < n; i++) { const j = (i + 1) % n; A += P[2 * i] * P[2 * j + 1] - P[2 * j] * P[2 * i + 1] } if (n > 8) out.push({ p: P, area: -A / 2 }) } }
  return out.filter(o => o.area > 0).sort((a, b) => b.area - a.area)      // 洞绕的方向相反，面积是负的
}
export function fillPoly(poly, w, h) {        // 多边形（像素坐标）→ 遮罩，边上有半透明
  const M = new Float32Array(w * h), n = poly.length, Q = 3; for (let y = 0; y < h; y++) for (let s = 0; s < Q; s++) { const yy = y + (s + .5) / Q, X = []; for (let i = 0; i < n; i++) { const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % n]; if (ay <= yy !== by <= yy) X.push(ax + (yy - ay) / (by - ay) * (bx - ax)) } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) { const a = Math.max(0, X[i]), b = Math.min(w, X[i + 1]); for (let x = a | 0; x < b; x++) M[y * w + x] += Math.max(0, Math.min(x + 1, b) - Math.max(x, a)) / Q } } return M
}
export { blur }
