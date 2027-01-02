// 走在你前面一点的蓝点。一条线从头到尾不断（ui/oneline.js），切成几段，每一段停在手本来就会停一下的地方：弯得最急的那几处；太长的，中间再停一次。
// 这里只算，不画：每一点在哪里、走到那里要多久（手画线，弯的地方慢，直的地方快）、停在哪几点。画在 paint.js 的 stretch，什么时候走在 draw.js
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, BOX = 300, STEP = 2, W = 4
// 自己挑的停的地方（图上的点，0–2000，和 oneline.js 一样）；没写的自己算
const CUT = {
  'japan/catcurl': [[102, 1130], [768, 755], [435, 769], [1390, 222], [1620, 1843]],
  'old/greyhound': [[1780, 929], [612, 179], [74, 582], [920, 1524], [1800, 1934]],
  'japan/flatrabbit': [[1018, 795], [487, 568], [1928, 1438], [78, 1658]],
  'lutz/teapot': [[1381, 1727], [1671, 437], [1707, 1028], [1508, 548], [944, 255], [117, 485], [734, 1293], [933, 838], [626, 917]]
}
function even(P) { const out = [P[0].slice()]; let [x, y] = P[0], left = STEP; for (let i = 1; i < P.length; i++) { const [X, Y] = P[i]; let d = Math.hypot(X - x, Y - y); while (d >= left) { const k = left / d; x += (X - x) * k; y += (Y - y) * k; out.push([x, y]); d = Math.hypot(X - x, Y - y); left = STEP } left -= d; x = X; y = Y } const e = P.at(-1), l = out.at(-1); if (Math.hypot(e[0] - l[0], e[1] - l[1]) > STEP * .3) out.push(e.slice()); return out }
function soft(P, r) { const n = P.length, K = []; for (let j = -r; j <= r; j++) K.push(Math.exp(-(j * j) / (2 * (r / 2.2) ** 2))); return P.map((_, i) => { let x = 0, y = 0, q = 0; const m = Math.min(r, i, n - 1 - i); for (let j = -m; j <= m; j++) { const w = K[j + r]; x += P[i + j][0] * w; y += P[i + j][1] * w; q += w } return [x / q, y / q] }) }
function bends(P) { const n = P.length, T = new Float32Array(n), ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 1; i < n - 1; i++) { let d = ang(P[i], P[Math.min(n - 1, i + W)]) - ang(P[Math.max(0, i - W)], P[i]); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; T[i] = d } return T }
// 急弯先停；两站中间太长（most），在弯得最多的地方再停一次；太短（least）就不停
function stops(T, least, most) {
  const n = T.length, peak = []; for (let i = 2; i < n - 2; i++) { const t = Math.abs(T[i]); let top = t > .5; for (let j = -6; j <= 6 && top; j++) if (Math.abs(T[i + j] || 0) > t) top = false; if (top) peak.push([t, i]) }
  peak.sort((a, b) => b[0] - a[0]); const S = [0, n - 1]; for (const [, i] of peak) if (S.every(s => Math.abs(s - i) >= least)) S.push(i); S.sort((a, b) => a - b)
  for (let k = 1; k < S.length;) { const a = S[k - 1], b = S[k]; if (b - a <= most) { k++; continue } const m = Math.round((a + b) / 2), r = Math.round((b - a) * .22); let best = m, v = -1; for (let i = m - r; i <= m + r; i++) { const q = Math.abs(T[i]) + .0005 * (r - Math.abs(i - m)); if (q > v) { v = q; best = i } } S.splice(k, 0, best) } return S
}
// 随便哪条路（跟着小点走）：时间的几分之几 → 走到路的几分之几。弯的地方慢，直的地方快，整条路用的时间不变
const paces = new WeakMap()
export function pace(q, w, h) { let C = paces.get(q); if (!C) { const s = BOX / Math.max(w, h), T = bends(soft(even(q.map(([x, y]) => [x * w * s, y * h * s])), 3)); C = [0]; for (let i = 1; i < T.length; i++) C.push(C.at(-1) + Math.cbrt(Math.abs(T[i]) / W + .035)); paces.set(q, C) } return u => { const t = clamp(u, 0, 1) * C.at(-1); let a = 0, b = C.length - 1; while (b - a > 1) { const m = a + b >> 1; C[m] <= t ? a = m : b = m } return (a + (t - C[a]) / ((C[b] - C[a]) || 1)) / (C.length - 1) } }
const memo = new Map()
// key：哪张图；q：那条线（0–1 的点）；w、h：图多大。N 段；at(k, u)：第 k 段走了 u（按时间，0–1），走到哪一点；secs(k)：这一段走多久
export function ahead(key, q, w, h) {
  if (memo.has(key)) return memo.get(key); const s = BOX / Math.max(w, h), P = soft(even(q.map(([x, y]) => [x * w * s, y * h * s])), 3), T = bends(P), n = P.length, S = CUT[key] ? CUT[key].reduce((S, [x, y]) => { const X = x / 2000 * w * s, Y = y / 2000 * h * s; let b = S.at(-1) + 9, D = 1e9; for (let i = b; i < n - 9; i++) { const d = Math.hypot(P[i][0] - X, P[i][1] - Y); if (d < D - .01) { D = d; b = i } else if (D < 6 && d > 40) break } S.push(b); return S }, [0]).concat(n - 1) : stops(T, 40, 150)
  const clock = S.slice(1).map((b, k) => { const a = S[k], C = [0]; for (let i = a + 1; i <= b; i++) { const go = Math.min(1, .28 + .72 * (i - a) / 9) * Math.min(1, .22 + .78 * (b - i) / 9); C.push(C.at(-1) + Math.cbrt(Math.abs(T[i]) / W + .035) / go) } return C })
  const A = { N: S.length - 1, S, n, P: P.map(([x, y]) => [x / w / s, y / h / s]), secs: k => clamp(clock[k].at(-1) * .0205, .5, 1.25), at(k, u) { const C = clock[k], t = clamp(u, 0, 1) * C.at(-1); let a = 0, b = C.length - 1; while (b - a > 1) { const m = a + b >> 1; C[m] <= t ? a = m : b = m } return S[k] + a + (t - C[a]) / ((C[b] - C[a]) || 1) } }
  memo.set(key, A); return A
}
