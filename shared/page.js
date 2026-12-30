// 拍下来的一页本子 → 只留主人这次画的那个。所有房间都用这一份。
// 本子上有一条线，从纸边走到纸边，拍下来就和纸边、桌子连成一片。这里一步一步分开：
//   1 纸在哪里（四条边，只认又直又陡的，手机的影子不算）  2 纸外面涂成纸色，再抠墨
//   3 印在纸上的横线、方格擦掉                            4 找到那条线，擦掉；他脚底下那一截，拿不准就留着
//   5 旁边以前画的、线下面的日期、手指、笔，不要
// 绝不修顺、不描粗、不补线。宁可多留一点线，不能少了主人画的。照片只在这台设备里算。
//   look(photo, {from})          整张照片看一遍：{ quad, line, box }，都是照片的像素。box：这次画的大概在哪里
//   mine(crop, {seen, from, whole}) 框里那一块 → { canvas, foot, color, quality }，foot 是脚踩线的高度（0–1）
//     from   'left' | 'right' | ''：他画的线从哪一边的纸边开始（牵着的绳子、画另一半）
//     ground 'edge'：半个身子从纸边开始，他脚底到纸边的那一截线也留；'keep'：线也是画的一部分，画到哪里留到哪里
//     whole  true：整块都要（卡片框），只去掉桌子和印的线
import { inkOf, mk, pen2d } from './ink.js'

const clamp = (v, a, b) => v < a ? a : v > b ? b : v
const at = (v, p) => { if (!v.length) return 0; const s = Float64Array.from(v).sort(); return s[Math.min(s.length - 1, s.length * p | 0)] }
// 缩小到 W×H：一半一半地缩，细线才不会断。刚好一半的时候 'low' 就是四个点取平均，又快又准；最后那一步用 'high'，印的线和纸边才认得准
function shrink(src, W, H, last = 'high') {
  let c = src, w = src.width, h = src.height; const to = (a, b, q) => { const n = mk(a, b), g = pen2d(n); g.imageSmoothingQuality = q; g.drawImage(c, 0, 0, n.width, n.height); return n }
  while (w > W * 2.2) { w /= 2; h /= 2; c = to(w, h, 'low') } return to(W, H, last)
}
const sizeIn = (w, h, max) => { const q = Math.min(1, max / Math.max(w, h)); return [Math.max(1, Math.round(w * q)), Math.max(1, Math.round(h * q))] }
const bytes = c => pen2d(c).getImageData(0, 0, c.width, c.height).data
function pixels(src, max) { const [w, h] = sizeIn(src.width, src.height, max), c = shrink(src, w, h); return { d: bytes(c), w, h, c } }

// 每一点换成旁边 R 格里最大（最小）的。先一行一行，再一列一列。分成小段，从两头各记一次最大的，R 多大都一样快。要最小的，就先变成负数再取最大
function spread(s, w, h, R, max) { return sweep(sweep(s, w, h, 1, w, R, max ? 1 : -1), h, w, w, 1, R, max ? 1 : -1) }
function sweep(src, n, m, a, step, R, sign) {
  const K = 2 * R + 1, T = Math.ceil((n + 2 * R) / K) * K, b = new Float32Array(T).fill(-Infinity), f = new Float32Array(T), g = new Float32Array(T), o = new Float32Array(src.length)
  for (let j = 0; j < m; j++) { const at0 = j * step; for (let i = 0, z = at0; i < n; i++, z += a) b[i + R] = src[z] * sign
    for (let i = 0; i < T; i += K) { let v = -Infinity; for (let k = i; k < i + K; k++) { const t = b[k]; if (t > v) v = t; f[k] = v } v = -Infinity; for (let k = i + K - 1; k >= i; k--) { const t = b[k]; if (t > v) v = t; g[k] = v } }
    for (let i = 0, z = at0; i < n; i++, z += a) { const p = g[i], q = f[i + K - 1]; o[z] = (p > q ? p : q) * sign } } return o
}

// ---------- 1 纸在哪里 ----------
const SIDES = ['left', 'right', 'top', 'bottom']
// 纸边：一两个像素里就变了，里面那一侧是平的。影子是慢慢变的，不算。o 从外往里走，t 沿着边走 → 每一点有多像纸边（o * m + t）
function rims([F0, F1, F2], base, so, st, n, m, lim) {
  const V = new Float32Array(n * m), W = new Float32Array(n * m)
  for (let o = 2; o < lim; o++) { const ro = base + (o - 2) * so, rb = 3 * so, rc = (Math.min(n - 1, o + 4) - o + 2) * so; for (let t = 0, a = ro, i = o * m; t < m; t++, a += st, i++) { const b = a + rb, c = a + rc, x = F0[b], y = F1[b], z = F2[b], v = (Math.abs(F0[a] - x) + Math.abs(F1[a] - y) + Math.abs(F2[a] - z) - 1.3 * (Math.abs(x - F0[c]) + Math.abs(y - F1[c]) + Math.abs(z - F2[c])) - .03) / .07; V[i] = v < 0 ? 0 : v > 1 ? 1 : v } }
  for (let i = 0; i < m; i++) { W[i] = V[i]; W[(n - 1) * m + i] = V[(n - 1) * m + i] }
  for (let i = m, e = (n - 1) * m; i < e; i++) { const p = V[i - m] * .9, q = V[i + m] * .9; let v = V[i]; if (p > v) v = p; if (q > v) v = q; W[i] = v } return W
}
// 每个角度、每个位置都试一条直线，看它上面有几成是纸边。差得太多了就不用数完
function straight(W, n, m, lim) {
  const t0 = m * .12 | 0, t1 = m * .88 | 0, all = Math.ceil((t1 - t0) / 2), go = new Int32Array(all), to = new Int32Array(all), L = [], much = all * .4001, few = (t1 - t0) * .3
  for (let a = -28; a <= 28; a++) { const k = Math.tan(a * .5 * Math.PI / 180); let lo = 0, hi = 0; for (let i = 0; i < all; i++) { const g = Math.round(k * (t0 + i * 2 - m / 2)); go[i] = g; to[i] = g * m + t0 + i * 2; if (g < lo) lo = g; if (g > hi) hi = g }
    for (let c = 3; c < lim; c++) { const base = c * m; let s = 0, u = 0, i = 0
      if (c + lo >= 0 && c + hi < n) { while (i < all) { const e = Math.min(all, i + 8); for (; i < e; i++) s += W[base + to[i]]; if (i - s > much) break } if (i - s > much) continue; u = all }       // 整条都在照片里：不用一点一点问
      else { for (; i < all; i++) { const o = c + go[i]; if (o < 0 || o >= n) continue; u++; s += W[base + to[i]]; if (u - s > much) break } if (i < all) continue }
      if (u > few && s / u > .6) L.push({ c, k, s: s / u }) } } return L
}
// small：照片已经缩小过一次的，从它再缩，不用每次都从大照片开始
export function paperOf(photo, half = '', small = photo) {
  const [w, h] = sizeIn(photo.width, photo.height, 320), q = w / photo.width, d = bytes(shrink(small, w, h)), N = w * h, ch = [0, 1, 2].map(k => { const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = d[i * 4 + k]; return spread(spread(a, w, h, 3, true), w, h, 3, false) })       // 墨线先补成纸色
  const L0 = new Float32Array(N); for (let i = 0; i < N; i++) L0[i] = Math.log(d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] + 12)
  const F = [new Float32Array(N), new Float32Array(N), new Float32Array(N)]; for (let i = 0; i < N; i++) { const r = ch[0][i] + 4, g = ch[1][i] + 4, b = ch[2][i] + 4, s = r + g + b; F[0][i] = Math.log(s); F[1][i] = 2.6 * (r - b) / s; F[2][i] = 2.6 * (g - (r + b) / 2) / s }
  const out = {}, fit = {}
  for (const side of SIDES) {
    const v = side === 'left' || side === 'right', n = v ? w : h, m = v ? h : w, far = side === 'right' || side === 'bottom', id = (o, t) => { const k = far ? n - 1 - o : o; return v ? t * w + k : k * w + t }
    const D = (a, b) => Math.abs(F[0][a] - F[0][b]) + Math.abs(F[1][a] - F[1][b]) + Math.abs(F[2][a] - F[2][b]), lim = n * .62 | 0, one = v ? 1 : w, W = rims(F, far ? (n - 1) * one : 0, far ? -one : one, v ? w : 1, n, m, lim)
    fit[side] = { L: straight(W, n, m, lim), m, n, W, D, id }
  }
  // 躺在纸上的一支笔也又直又陡，可是它外面还是纸
  const bar = (side, l) => { if (side === 'left' || side === 'right') return false; const { D, id, m, n } = fit[side], f = F[0]; let same = 0, u = 0; for (let t = m * .15 | 0; t < m * .85; t += 3) { const o = Math.round(l.c + l.k * (t - m / 2)), a = id(clamp(o + 3, 0, n - 1), t); if (o < 6 || o > n - 5) continue; u++; let b = 9; const go = clamp((f[a] - f[id(clamp(o + 12, 0, n - 1), t)]) / 9, -.02, .02); for (let e = 5; e <= 16 && o - e >= 0; e++) { const z = id(o - e, t); b = Math.min(b, D(a, z) - Math.abs(f[a] - f[z]) + Math.abs(f[a] + go * (e + 3) - f[z])) } if (b < .07) same++ } return u > 20 && same > u * .5 }
  // 从里往外，第一条够清楚的就是
  for (const side of SIDES) { const { L } = fit[side]; if (!L.length) continue; const top = L.reduce((a, b) => b.s > a.s ? b : a).s; const go = L.filter(l => l.s > .62).sort((a, b) => b.s - a.s).slice(0, 400), no = go.filter(l => bar(side, l)); let best = null; for (const l of go) if (l.s > top * (no.length ? .7 : .9) && !no.some(b => Math.abs(b.c - l.c) < 14 && Math.abs(b.k - l.k) < .12)) { if (!best || l.c > best.c + 4 || Math.abs(l.c - best.c) <= 4 && l.s > best.s) best = l } if (best) out[side] = best }
  // 不太清楚的边，要有一条很清楚的边跟它对得上（一样歪），不然就是画里的线
  const lean = s => (s === 'right' || s === 'bottom' ? -1 : 1) * out[s].k * (s === 'left' || s === 'right' ? -1 : 1); for (const s of SIDES) if (out[s] && out[s].s < .8 && !SIDES.some(o => o !== s && out[o] && out[o].s >= .86 && Math.abs(lean(o) - lean(s)) < .075) && !SIDES.some(o => o !== s && out[o] && Math.min(out[o].s, out[s].s) > .69 && Math.abs(lean(o) - lean(s)) < .025)) out[s].no = 1; for (const s of SIDES) if (out[s]?.no) delete out[s]
  for (const [a, b] of [['left', 'right'], ['top', 'bottom']]) if (out[a] && out[b] && out[a].c + out[b].c > fit[a].n * .8) delete out[out[a].c > out[b].c ? a : b]
  const none = !SIDES.some(s => out[s])
  const line = s => { const v = s === 'left' || s === 'right', f = fit[s], l = out[s] || { c: -f.n * .06, k: 0 }, far = s === 'right' || s === 'bottom'; return { v, a: far ? f.n - 1 - l.c : l.c, k: far ? -l.k : l.k, mid: f.m / 2 } }
  const meet = (V, H) => { let y = H.a, x = V.a; for (let i = 0; i < 6; i++) { x = V.a + V.k * (y - V.mid); y = H.a + H.k * (x - H.mid) } return [x, y] }, [l, r, t, b] = SIDES.map(line), Q = [meet(l, t), meet(r, t), meet(r, b), meet(l, b)]
  // 纸会卷一点：每条边再分成小段，各自贴过去
  const edge = (s, A, B) => { if (!out[s]) return [A, B]; const f = fit[s], v = s === 'left' || s === 'right', far = s === 'right' || s === 'bottom', K = 22, off = []; for (let i = 0; i < K; i++) { const x = A[0] + (B[0] - A[0]) * (i + .5) / K, y = A[1] + (B[1] - A[1]) * (i + .5) / K, t = v ? y : x, o = far ? f.n - 1 - (v ? x : y) : v ? x : y; let bs = .35, bo = null; for (let e = -5; e <= 5; e++) { let z = 0, n = 0; for (let j = -4; j <= 4; j++) { const T = Math.round(t + j), O = Math.round(o + e); if (T < 0 || T >= f.m || O < 1 || O >= f.n - 1) continue; n++; z += f.W[O * f.m + T] } if (n > 4 && z / n - Math.abs(e) * .02 > bs) { bs = z / n - Math.abs(e) * .02; bo = e } } off.push(bo == null ? null : bo) }
    // 书脊的影子：边上一条暗的，也算纸外面
    const dim = []; for (let i = 0; i < K; i++) { const t = Math.round(v ? A[1] + (B[1] - A[1]) * (i + .5) / K : A[0] + (B[0] - A[0]) * (i + .5) / K), x = A[0] + (B[0] - A[0]) * (i + .5) / K, y = A[1] + (B[1] - A[1]) * (i + .5) / K, o = Math.round(far ? f.n - 1 - (v ? x : y) : v ? x : y) + (off[i] || 0); let e = 0; if (t >= 0 && t < f.m && o >= 0 && o + 16 < f.n) { const lum = z => { const u = []; for (let j = -5; j <= 5; j++) if (t + j >= 0 && t + j < f.m) u.push(L0[f.id(o + z, t + j)]); return at(u, .7) }, in0 = (lum(13) + lum(14) + lum(15) + lum(16)) / 4; while (e < 10 && lum(e + 1) < in0 - (s === half ? .3 : .1)) e++ } dim.push(e) } const all = dim.filter(e => e > 0).length > K * .65, shade = i => { if (!all) return 0; const z = dim.slice(Math.max(0, i - 5), i + 6); return at(z, .4) }
    const near = i => { const z = []; for (let j = i - 2; j <= i + 2; j++) if (off[j] != null) z.push(off[j]); return z.length ? at(z, .5) : 0 }, P = [A]; for (let i = 0; i < K; i++) { const e = (near(i) + shade(i)) * (far ? -1 : 1), x = A[0] + (B[0] - A[0]) * (i + .5) / K, y = A[1] + (B[1] - A[1]) * (i + .5) / K; P.push(v ? [x + e, y] : [x, y + e]) } P.push(B); return P }
  const poly = [...edge('top', Q[0], Q[1]), ...edge('right', Q[1], Q[2]), ...edge('bottom', Q[2], Q[3]), ...edge('left', Q[3], Q[0])].map(([x, y]) => [(x + .5) / q, (y + .5) / q])
  // 从照片边上伸进来的（手指、没被边框切掉的一小条桌子）：比旁边的纸暗很多，或者颜色完全不同
  const inP = mk(w, h), ig = inP.getContext('2d', { willReadFrequently: true }); ig.scale(w / photo.width, h / photo.height); trace(ig, poly); ig.fill(); const I = ig.getImageData(0, 0, w, h).data, K = 6, B = new Float64Array(6), basis = i => { const x = (i % w) / w * 2 - 1, y = ((i / w) | 0) / h * 2 - 1; B[0] = 1; B[1] = x; B[2] = y; B[3] = x * y; B[4] = x * x; B[5] = y * y }, ix = []; for (let i = 0; i < N; i += 5) if (I[i * 4 + 3] > 200) ix.push(i)
  let junk = null; if (ix.length > 200) { const solve = (val, wt) => { const M = Array.from({ length: K }, () => new Float64Array(K + 1)); for (let j = 0; j < ix.length; j++) { const i = ix[j], t = wt[j], v = val[i]; basis(i); for (let p = 0; p < K; p++) { const u = t * B[p], row = M[p]; for (let r = 0; r < K; r++) row[r] += u * B[r]; row[K] += u * v } } for (let p = 0; p < K; p++) M[p][p] += p > 2 ? ix.length * .004 : 1e-6; for (let p = 0; p < K; p++) { for (let r = 0; r < K; r++) if (r !== p) { const z = M[r][p] / M[p][p]; for (let s = p; s <= K; s++) M[r][s] -= z * M[p][s] } } const c = M.map((r, p) => r[K] / r[p]); return i => { basis(i); let s = 0; for (let p = 0; p < K; p++) s += B[p] * c[p]; return s } }
    let wt = ix.map(() => 1), f0; for (let n = 0; n < 7; n++) { f0 = solve(F[0], wt); wt = ix.map(i => { const r = F[0][i] - f0(i); return r < -.25 ? .02 : r < -.1 ? .3 : 1 }) } const f1 = solve(F[1], wt), f2 = solve(F[2], wt), odd = i => { const d0 = F[0][i] - f0(i), dc = Math.abs(F[1][i] - f1(i)) + Math.abs(F[2][i] - f2(i)); return d0 < -.4 || dc > .24 && d0 < -.05 }
    let J = new Uint8Array(N); const st = [], seep = i => { if (!J[i] && I[i * 4 + 3] > 100 && odd(i)) { J[i] = 1; st.push(i) } }; for (let i = 0; i < N; i++) { const x = i % w, y = (i / w) | 0; if ((x < 2 || y < 2 || x > w - 3 || y > h - 3) && I[i * 4 + 3] > 100 && odd(i)) { J[i] = 1; st.push(i) } } while (st.length) { const j = st.pop(), x = j % w, y = (j / w) | 0; if (x < w - 1) seep(j + 1); if (x > 0) seep(j - 1); if (y < h - 1) seep(j + w); if (y > 0) seep(j - w) }
    { const { lab, L } = parts(J, w, h), st = L.map(() => []); for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) { const i = y * w + x; if (J[i] && (!J[i + 1] || !J[i - 1] || !J[i + w] || !J[i - w])) { let b = 0; for (const e of [3, -3, 3 * w, -3 * w]) if (!J[i + e] && I[(i + e) * 4 + 3] > 100) b = Math.max(b, F[0][i + e] - F[0][i - Math.sign(e) * (Math.abs(e) > 3 ? w : 1)] + Math.abs(F[1][i + e] - F[1][i]) + Math.abs(F[2][i + e] - F[2][i])); if (b) st[lab[i]].push(b) } } const hue = L.map(() => [0, 0]); for (let i = 0; i < N; i++) if (J[i]) { hue[lab[i]][0]++; hue[lab[i]][1] += Math.abs(F[1][i] - f1(i)) + Math.abs(F[2][i] - f2(i)) } J = J.map((v, i) => v && (!st[lab[i]].length || at(st[lab[i]], .5) > .24) && (!none || hue[lab[i]][1] / hue[lab[i]][0] > .13) ? 1 : 0) }
    let n = 0; for (const v of J) n += v; if (n > 12) { const G = spread(Float32Array.from(J), w, h, 3, true); junk = mk(w, h); const jg = junk.getContext('2d'), im = jg.createImageData(w, h); for (let i = 0; i < N; i++) if (G[i]) im.data[i * 4 + 3] = 255; jg.putImageData(im, 0, 0) } }
  if (none && !junk) return null
  return { poly, junk, slope: out.bottom ? line('bottom').k : out.top ? line('top').k : null, tilt: none ? null : at(SIDES.filter(s => out[s]).map(s => s === 'left' || s === 'right' ? -line(s).k : line(s).k), .5), has: Object.fromEntries(SIDES.map(s => [s, !!out[s]])), sure: Object.fromEntries(SIDES.map(s => [s, out[s] ? +out[s].s.toFixed(2) : 0])) }
}
const trace = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath() }

// ---------- 2 纸外面涂成旁边的纸色 ----------
function paperOnly(src, poly, inset, junk) { // junk：(g) => 把伸进来的东西画上去
  const c = mk(src.width, src.height), g = pen2d(c); g.drawImage(src, 0, 0); if (!poly) return c
  const off = mk(c.width, c.height), og = pen2d(off); og.fillRect(0, 0, off.width, off.height); og.globalCompositeOperation = 'destination-out'; trace(og, poly); og.fill(); og.globalCompositeOperation = 'source-over'; og.lineJoin = 'round'; og.lineWidth = inset * 2; trace(og, poly); og.stroke(); junk?.(og)
  const q = 90 / Math.max(c.width, c.height), w = Math.max(4, Math.round(c.width * q)), h = Math.max(4, Math.round(c.height * q)), s = pixels(src, 540), M = pixels(off, 540).d, sd = s.d
  // 每一小格取较亮的颜色当纸色（从暗到亮排，第八成那个），没有纸的格子一圈一圈往外长
  let col = new Float64Array(w * h * 3), has = new Uint8Array(w * h), some = 0; const cnt = new Uint16Array(766)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const j0 = y * s.h / h | 0, j1 = Math.min(s.h, Math.ceil((y + 1) * s.h / h)), i0 = x * s.w / w | 0, i1 = Math.min(s.w, Math.ceil((x + 1) * s.w / w)); let n = 0; cnt.fill(0)
    for (let j = j0; j < j1; j++) for (let k = (j * s.w + i0) * 4, e = (j * s.w + i1) * 4; k < e; k += 4) if (M[k + 3] < 10) { cnt[sd[k] + sd[k + 1] + sd[k + 2]]++; n++ } if (n <= 12) continue
    let left = n * .8 | 0, v = 0; while (left >= cnt[v]) left -= cnt[v++]
    pick: for (let j = j0; j < j1; j++) for (let k = (j * s.w + i0) * 4, e = (j * s.w + i1) * 4; k < e; k += 4) if (M[k + 3] < 10 && sd[k] + sd[k + 1] + sd[k + 2] === v && left-- === 0) { const o = (y * w + x) * 3; col[o] = sd[k]; col[o + 1] = sd[k + 1]; col[o + 2] = sd[k + 2]; has[y * w + x] = 1; some = 1; break pick }
  }
  if (!some) return c
  { const lit = new Float64Array(w * h), nx = col.slice(); for (let i = 0; i < lit.length; i++) lit[i] = col[i * 3] + col[i * 3 + 1] + col[i * 3 + 2]       // 纸边画得很黑的地方，用旁边没画的纸
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!has[i]) continue; let b = i; for (let Y = Math.max(0, y - 4); Y <= Math.min(h - 1, y + 4); Y++) for (let X = Math.max(0, x - 4); X <= Math.min(w - 1, x + 4); X++) { const z = Y * w + X; if (has[z] && lit[z] > lit[b]) b = z } if (lit[i] < lit[b] * .8) for (let k = 0; k < 3; k++) nx[i * 3 + k] = col[b * 3 + k] } col = nx }
  for (let left = 1, n = 0; left && n < 200; n++) { left = 0; const nx = col.slice(), nh = has.slice()
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (has[i]) continue; let u = 0, r0 = 0, g0 = 0, b0 = 0; for (let Y = Math.max(0, y - 2); Y <= Math.min(h - 1, y + 2); Y++) for (let X = Math.max(0, x - 2); X <= Math.min(w - 1, x + 2); X++) { const z = Y * w + X; if (has[z]) { u++; r0 += col[z * 3]; g0 += col[z * 3 + 1]; b0 += col[z * 3 + 2] } } if (u) { nx[i * 3] = r0 / u; nx[i * 3 + 1] = g0 / u; nx[i * 3 + 2] = b0 / u; nh[i] = 1 } else left = 1 } col = nx; has = nh }
  const p = mk(w, h), pg = pen2d(p), im = pg.createImageData(w, h); for (let i = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) im.data[i * 4 + k] = has[i] ? col[i * 3 + k] : 230; im.data[i * 4 + 3] = 255 } pg.putImageData(im, 0, 0)
  og.globalCompositeOperation = 'source-in'; og.imageSmoothingQuality = 'high'; og.drawImage(p, 0, 0, off.width, off.height); g.drawImage(off, 0, 0); return c
}
// 影子的边：一大片、淡淡的、没有笔画那么细 → 减掉。真的涂黑的地方很深，不动
function unhaze(a, w, h) {
  const z = Math.max(2, Math.round(Math.max(w, h) / 420)), W = Math.ceil(w / z), H = Math.ceil(h / z), m = new Float32Array(W * H).fill(255); let full = 0
  for (let y = 0; y < h; y++) { const r = (y / z | 0) * W; for (let X = 0, i = y * w, e = i + w; i < e; X++) { let v = m[r + X]; for (const s = Math.min(e, i + z); i < s; i++) if (a[i] < v) v = a[i]; m[r + X] = v } }
  for (let i = 0; i < m.length && !full; i++) if (m[i] > 0) full = 1; if (!full) return       // 每一小格里都有白的：没有影子
  const o = spread(spread(m, W, H, 2, false), W, H, 3, true); let any = 0; for (let i = 0; i < o.length; i++) { const v = o[i]; o[i] = v < 95 ? v * 1.35 : Math.max(0, 128 * (1 - (v - 95) / 45)); if (o[i] > 4) any++ } if (!any) return
  for (let y = 0; y < h; y++) { const r = (y / z | 0) * W; for (let x = 0; x < w; x++) { const i = y * w + x; if (!a[i]) continue; const s = o[r + (x / z | 0)]; if (s > 4) a[i] = a[i] <= s ? 0 : (a[i] - s) * 255 / (255 - s) } }
}

// 沿着左右两条纸边，从上到下几乎都是黑的 → 书脊的影子、纸边，剥掉那几个像素。画不会从头到尾贴着边
function peel(a, w, h, poly) {
  if (!poly) return; const S = Math.max(w, h), M = Math.round(S * .04), lo = new Float64Array(h).fill(Infinity), hi = new Float64Array(h).fill(-Infinity)       // 每一行，纸从哪里到哪里
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j], e = Math.min(h, Math.ceil(Math.max(yi, yj))); for (let y = Math.max(0, Math.ceil(Math.min(yi, yj))); y < e; y++) { const x = (xj - xi) * (y - yi) / (yj - yi) + xi; if (x < lo[y]) lo[y] = x; if (x > hi[y]) hi[y] = x } }
  for (const side of [-1, 1]) { const X = new Float32Array(h).fill(NaN); let n = 0; for (let y = 0; y < h; y++) { const x = side < 0 ? lo[y] : hi[y]; if (x > -2 && x < w + 2) { X[y] = x; n++ } } if (n < S * .25) continue
    let deep = -1; for (let o = 0; o < M; o++) { let on = 0, all = 0; for (let y = 0; y < h; y += 2) { if (Number.isNaN(X[y])) continue; const x = Math.round(X[y] - side * o); if (x < 0 || x >= w) continue; all++; if (a[y * w + x] > 42) on++ } if (all && on > all * .5) deep = o; else if (o - deep > S * .012) break } if (deep < 0) continue
    for (let y = 0; y < h; y++) { if (Number.isNaN(X[y])) continue; for (let o = -3; o <= deep + 2; o++) { const x = Math.round(X[y] - side * o); if (x >= 0 && x < w) a[y * w + x] = 0 } } }
}

// ---------- 3 印在纸上的线 ----------
// 顺着一个角度，前后一大段里有几成是有墨的。R：每一点最好的那个。M 里只有 0 和 1
function scan(M, n, m, angles, half, R) {
  const P = new Int32Array(n + 1), go = new Int32Array(n)
  for (const ang of angles) {
    const k = Math.tan(ang * Math.PI / 180), pad = Math.ceil(Math.abs(k) * n / 2) + 1; for (let x = 0; x < n; x++) go[x] = Math.round(k * (x - n / 2)) * n + x       // 这个角度的一条线，每一列要往上下走多少
    for (let c = -pad; c < m + pad; c++) {
      let xa = 0, xb = n; if (k > 0) { xa = Math.max(0, Math.ceil(n / 2 - c / k)); xb = Math.min(n, Math.floor(n / 2 + (m - 1 - c) / k)) } else if (k < 0) { xa = Math.max(0, Math.ceil(n / 2 + (m - 1 - c) / k)); xb = Math.min(n, Math.floor(n / 2 - c / k)) } else if (c < 0 || c >= m) continue; if (xb - xa < half * 1.4) continue
      const base = c * n; let tot = 0; P[xa] = 0; for (let x = xa; x < xb; x++) { tot += M[base + go[x]]; P[x + 1] = tot } if (tot < half) continue
      // 不到一半的都没用，不记
      const x1 = xa + half, x2 = xb - half, low = half * .5; const end = x => { const o = P[x], l = Math.max(xa, x - half), r = Math.min(xb, x + half), f = Math.max((P[r] - P[l]) / Math.max(half, r - l), (P[r] - o) / half, (o - P[l]) / half), i = base + go[x]; if (f >= .5 && f > R[i]) R[i] = f }
      if (x1 > x2) { for (let x = xa; x < xb; x++) end(x); continue } for (let x = xa; x < x1; x++) end(x); for (let x = x2 + 1; x < xb; x++) end(x)
      for (let x = x1; x <= x2 && x < xb; x++) { const o = P[x], p = P[x + half] - o, q = o - P[x - half], v = p > q ? p : q; if (v < low) { x += Math.ceil(low - v) - 1; continue } const f = v / half, i = base + go[x]; if (f > R[i]) R[i] = f } } }       // 中间：看前一段、后一段，取好的。挪一格最多差一点，差得多就跳过去
}
// 同一件事，只数有几处九成都是墨的（找印的线是什么角度）
function count(M, n, m, ang, half) {
  const P = new Int32Array(n + 1), go = new Int32Array(n), k = Math.tan(ang * Math.PI / 180), pad = Math.ceil(Math.abs(k) * n / 2) + 1; let sum = 0; for (let x = 0; x < n; x++) go[x] = Math.round(k * (x - n / 2)) * n + x
  for (let c = -pad; c < m + pad; c++) {
    let xa = 0, xb = n; if (k > 0) { xa = Math.max(0, Math.ceil(n / 2 - c / k)); xb = Math.min(n, Math.floor(n / 2 + (m - 1 - c) / k)) } else if (k < 0) { xa = Math.max(0, Math.ceil(n / 2 + (m - 1 - c) / k)); xb = Math.min(n, Math.floor(n / 2 - c / k)) } else if (c < 0 || c >= m) continue; if (xb - xa < half * 1.4) continue
    const base = c * n; let tot = 0; P[xa] = 0; for (let x = xa; x < xb; x++) { tot += M[base + go[x]]; P[x + 1] = tot } if (tot < half) continue
    const need = half * 1.7 - 1, x2 = xb - half; for (let x = xa; x < xb; x += 5) {
      if (x >= xa + half && x < x2) { const d = need - P[x + half] + P[x - half]; if (d > 5) { x += Math.min(Math.floor(d / 5) - 1, Math.floor((x2 - 1 - x) / 5)) * 5; continue } }       // 差得多，跳过去
      const l = Math.max(xa, x - half), r = Math.min(xb, x + half); if ((P[r] - P[l]) / Math.max(half, r - l) > .85) sum++ } } return sum
}
// 细的、淡的一横（上下都空着）→ T；TT：T 连上下各一格；Hit：有墨的地方连上下各一格
function thin(D, n, m, weak, T, TT, Hit) {
  const n3 = 3 * n, n4 = 4 * n, n5 = 5 * n
  for (let y = 5; y < m - 5; y++) for (let i = y * n, e = i + n; i < e; i++) { const v = D[i]; if (v < 8) continue; Hit[i] = 1; Hit[i - n] = 1; Hit[i + n] = 1; if (v > weak) continue; if (D[i - n3] < 12 && D[i - n4] < 12 && D[i - n5] < 12 || D[i + n3] < 12 && D[i + n4] < 12 && D[i + n5] < 12) { T[i] = 1; TT[i] = 1; TT[i - n] = 1; TT[i + n] = 1 } }
}
const flip = (B, W, H) => { const D = new Uint8Array(W * H); for (let x = 0, i = 0; x < W; x++) for (let k = x, e = W * H; k < e; k += W) D[i++] = B[k]; return D }
function less(T, n, m, s) { const n3 = Math.floor(n / s), m3 = Math.floor(m / s), S = new Uint8Array(n3 * m3); for (let y = 0; y < m3; y++) for (let j = 0; j < s; j++) for (let x = 0, i = (y * s + j) * n, o = y * n3; x < n3; x++, o++) for (let e = i + s; i < e; i++) if (T[i]) S[o] = 1; return S }
// a：墨的浓淡 0–255，直接改。印的线：淡、很长、笔直、一条一条隔得一样远
function unrule(a, w, h) {
  const z = Math.max(1, Math.round(Math.max(w, h) / 700)), W = Math.floor(w / z), H = Math.floor(h / z), B = new Uint8Array(W * H)
  for (let y = 0; y < H * z; y++) { const r = (y / z | 0) * W; for (let X = 0, i = y * w; X < W; X++) { let v = B[r + X]; for (const e = i + z; i < e; i++) if (a[i] > v) v = a[i]; B[r + X] = v } }
  const deep = []; for (let i = 0; i < B.length; i += 3) if (B[i] > 40) deep.push(B[i]); if (deep.length < 50) return 0; const weak = Math.max(130, at(deep, .93)) * .74
  let done = 0
  for (const dir of [0, 1]) {
    const n = dir ? H : W, m = dir ? W : H, half = Math.round(n * .085), D = dir ? flip(B, W, H) : B
    const T = new Uint8Array(n * m), Hit = new Uint8Array(n * m), TT = new Uint8Array(n * m); thin(D, n, m, weak, T, TT, Hit)
    // 先缩小找角度
    const s = 3, n3 = Math.floor(n / s), m3 = Math.floor(m / s), S3 = less(T, n, m, s); let best = 0, bA = 0; for (let A = -14; A <= 14; A += .75) { const v = count(S3, n3, m3, A, Math.round(half / s)); if (v > best) { best = v; bA = A } } if (best < 12) continue
    const RT = new Float32Array(n * m); scan(TT, n, m, [-1.2, -.4, .4, 1.2].map(e => bA + e), half, RT)
    // 真的有很多条、隔得差不多，才算是印的
    let many = 0; const cols = 14; for (let c = 0; c < cols; c++) { const x = Math.round((c + .5) * n / cols), Y = []; for (let y = 1; y < m - 1; y++) if (RT[y * n + x] > .55 && T[y * n + x]) { if (!Y.length || y - Y[Y.length - 1] > 5) Y.push(y) } if (Y.length > 3) { const g = Y.slice(1).map((v, i) => v - Y[i]), md = at(g, .5); if (g.filter(v => Math.abs(v - md) < md * .22 + 1).length >= Math.max(3, g.length * .45)) many++ } }
    const real = many >= cols * .28; if (!real && !(dir && done)) continue; done++
    // 一条一条擦：只擦和印的线一样淡的，笔画（更黑）从上面穿过去的地方留着
    const R = new Float32Array(n * m); scan(Hit, n, m, [-1.4, -.7, 0, .7, 1.4].map(e => bA + e), half, R); const lv = []; for (let i = 0; i < R.length; i += 5) if (R[i] > .86 && T[i]) lv.push(D[i]); const cut = Math.min(weak, at(lv, .8) * 1.45 + 14), need = real ? .62 : .95
    for (let y = 1; y < m - 1; y++) for (let x = 0; x < n; x++) { const q = y * n + x; if (R[q] < need || Math.max(RT[q], RT[q - n], RT[q + n]) < .5) continue; for (let e = -1; e <= 1; e++) { const X = dir ? y + e : x, Y = dir ? x : y + e; if (!B[Y * W + X]) continue; for (let j = 0; j < z; j++) for (let i = 0; i < z; i++) { const k = (Y * z + j) * w + X * z + i; if (a[k] < cut) a[k] = 0 } } }
  }
  return done
}

// ---------- 连在一起的一块一块 ----------
function parts(m, w, h) {
  const N = w * h, lab = new Int32Array(N), L = [null], q = new Int32Array(N)       // q：这一块的像素，一边找一边排队
  for (let s = 0; s < N; s++) { if (!m[s] || lab[s]) continue; const id = L.length; let n = 1, l = w, r = 0, t = h, b = 0; lab[s] = id; q[0] = s
    for (let e = 0; e < n; e++) { const j = q[e], y = (j / w) | 0, x = j - y * w; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y
      const x0 = x > 0 ? -1 : 0, x1 = x < w - 1 ? 1 : 0; for (let i = y > 0 ? j - w : j, z = y < h - 1 ? j + w : j; i <= z; i += w) for (let k = i + x0; k <= i + x1; k++) if (m[k] && !lab[k]) { lab[k] = id; q[n++] = k } }
    L.push({ id, n, l, r, t, b }) }
  return { lab, L }
}

// ---------- 4 那条线 ----------
// 缩小到 W×H：一格里只要有一点墨就算有
function squash(a, w, h, z, W, H) {
  const o = new Uint8Array(W * H), l = new Int32Array(W), r = new Int32Array(W); for (let x = 0; x < W; x++) { l[x] = Math.floor(x * z); r[x] = Math.min(w, Math.ceil((x + 1) * z)) }
  for (let y = 0; y < H; y++) { const j1 = Math.min(h, Math.ceil((y + 1) * z)), k = y * W; for (let j = Math.floor(y * z); j < j1; j++) { const b = j * w; for (let x = 0; x < W; x++) for (let i = b + l[x], e = b + r[x]; i < e; i++) if (a[i] > 70) { o[k + x] = 1; break } } } return o
}
// 从左到右最省的一条路：走在墨上不花钱。返回每一列的高度，还有线从哪里到哪里
function groundOf(a, w, h, slope0, from = '', poly = null) {
  const z = Math.max(1, w / 560), W = Math.round(w / z), H = Math.round(h / z), m0 = squash(a, w, h, z, W, H)
  if (W < 60 || H < 20) return null; const whole = parts(m0, W, H), m = m0.slice(), edge = poly && ((x, y) => inPoly(poly, x * z, y * z))
  const all = []; for (let turn = 0; turn < 3; turn++) { const r = tryLine(m, m0, whole, W, H, slope0, from, edge); if (!r) break; if (r.pts) all.push(r); for (const i of r.not) m[i] = 0 }       // 牵着的绳子也是一条长线：盖住找到的，再找。要最低的、上面真的站着东西的那条
  if (!all.length) return null; const top = Math.max(...all.map(r => r.near)); let best = null; for (const r of all) if (r.near >= top * .3 && (!best || r.mid > best.mid + W * .03 || Math.abs(r.mid - best.mid) <= W * .03 && r.hits * r.span > best.hits * best.span)) best = r
  return { ...best, pts: best.pts.map(([x, y, on]) => [(x + .5) * z, (y + .5) * z, on]) }
}
// 从左走到右最省的一条路，每一列只能在 LO 到 HI 之间
function walk(cost, W, H, LO, HI) {
  let D = new Float32Array(H).fill(1e9), E = new Float32Array(H); const F = new Int8Array(W * H); for (let y = LO[0]; y <= HI[0]; y++) D[y] = cost[y]
  for (let x = 1; x < W; x++) { E.fill(1e9); const o = x * H, y1 = HI[x]; for (let y = LO[x]; y <= y1; y++) { let b = 1e9, f = 0; if (y > 0) { const c = D[y - 1] + .16; if (c < b) { b = c; f = -1 } } const c = D[y]; if (c < b) { b = c; f = 0 } if (y < H - 1) { const c = D[y + 1] + .16; if (c < b) { b = c; f = 1 } } E[y] = b + cost[o + y]; F[o + y] = f } const t = D; D = E; E = t }
  let y = LO[W - 1]; for (let j = y; j <= HI[W - 1]; j++) if (D[j] <= D[y]) y = j; const P = new Int32Array(W); for (let x = W - 1; x >= 0; x--) { P[x] = y; y = clamp(y + F[x * H + y], 0, H - 1) } return P
}
// 每一格走过去要花多少。code：0 有墨，1 上下紧挨着墨，2 空的；calm：一条线自己在走，旁边是空的；under：下面还有一条。都是一列一列放的（x * H + y），因为路是一列一列走的
const PAY = [0, .4, 1]
function toll(m, W, H, code, calm, under, cost) {
  const col = new Int32Array(H + 1), up = Math.round(W * .05), below1 = W * .03 | 0, below2 = up * .7 | 0, thin = Math.max(5, W * .014)
  for (let x = 0; x < W; x++) { const o = x * H; let sum = 0; for (let y = 0, i = x; y < H; y++, i += W) { if (m[i]) { sum++; code[o + y] = 0; if (y > 0 && code[o + y - 1]) code[o + y - 1] = 1; if (y < H - 1) code[o + y + 1] = 1 } col[y + 1] = sum }
    if (sum) for (let u = 0; u < H; u++) { if (code[o + u]) continue; let v = u; while (v < H - 1 && !code[o + v + 1]) v++       // u 到 v 是连着的一段墨
      const dn = col[Math.min(H, v + 1 + below1)] - col[v + 1], still = v - u + 1 <= thin && col[u] === col[Math.max(0, u - up)] && col[Math.min(H, v + 1 + below2)] === col[v + 1]; for (let y = u; y <= v; y++) { if (dn) under[o + y] = 1; if (still) calm[o + y] = 1 } u = v }
    for (let i = o; i < o + H; i++) { const c = code[i]; cost[i] = c === 2 ? 1 : c ? .4 : calm[i] ? 0 : .22 } }
}
function tryLine(m, m0, whole, W, H, slope0, from, edge) {
  const code = new Uint8Array(W * H).fill(2), calm = new Uint8Array(W * H), under = new Uint8Array(W * H), cost = new Float64Array(W * H), hit = (x, y) => PAY[code[x * H + y]]
  const LO = new Int32Array(W), HI = new Int32Array(W).fill(H - 1)       // 每一列能走的最高、最低
  // 旁边是空的才算：一条线自己在走。画里的横线旁边总有别的
  toll(m, W, H, code, calm, under, cost)
  let P = walk(cost, W, H, LO, HI)
  const near1 = (x, y) => { for (let e = -1; e <= 1; e++) if (y + e >= 0 && y + e < H && calm[x * H + y + e]) return 1; return 0 }, X = []; for (let x = 0; x < W; x++) if (hit(x, P[x]) < .5 && near1(x, P[x])) X.push(x); if (X.length < W * .1) return null
  const no = () => { const not = []; for (let x = 0; x < W; x++) for (let e = -3; e <= 3; e++) { const y = P[x] + e; if (y >= 0 && y < H && m[y * W + x]) not.push(y * W + x) } return { not } }
  const s = []; for (let i = 0; i < X.length; i += 3) for (let j = i + Math.max(6, X.length >> 2); j < X.length; j += 7) if (X[j] - X[i] > W * .08) s.push((P[X[j]] - P[X[i]]) / (X[j] - X[i])); const k = at(s, .5)
  // 一段一段接起来：从最长、最安静的一段往两边走，接得上的才是同一条线（苹果的底、沙发的底接不上）
  const ends = (l, r) => { const e = x => { const y = clamp(Math.round(Z[clamp(x, 0, W - 1)]), 0, H - 1); return edge && !edge(x, y) }; return e(l - W * .04) || e(r + W * .04) }       // 有一头走到纸边了
  const bare = (l, r) => { let n = 0; for (let x = l; x <= r; x++) { let any = 0; for (let y = Math.max(0, Math.round(Z[x] - W * .5)); y < Z[x] - 4 && !any; y++) any = m0[y * W + x]; if (!any) n++ } return n }       // 茶壶的底也是一条长线，可是上面全是茶壶
  const segs = Q => { const S = []; for (let x = 0; x < W; x++) { if (hit(x, Q[x]) >= .5) continue; const c = near1(x, Q[x]), l = S[S.length - 1]; if (l && x - l.r <= 2 && l.calm === c && Math.abs(Q[x] - Q[l.r]) <= 2) l.r = x; else S.push({ l: x, r: x, calm: c }) } return S }
  const chain = Q => { const S = segs(Q), y = x => { let t = 0, n = 0; for (let e = -4; e <= 4; e++) if (x + e >= 0 && x + e < W && hit(x + e, Q[x + e]) < .5) { t += Q[x + e]; n++ } return n ? t / n : Q[x] }; let b = -1; S.forEach((q, i) => { if (q.calm && (b < 0 || q.r - q.l > S[b].r - S[b].l)) b = i }); if (b < 0) return []; const ok = [S[b]], go = d => { let c = S[b]; for (let i = b + d; i >= 0 && i < S.length; i += d) { const q = S[i], from = d > 0 ? c.r : c.l, to = d > 0 ? q.l : q.r, gap = Math.abs(to - from), n = q.r - q.l + 1, in0 = d > 0 ? Math.max(c.l, from - 40) : Math.min(c.r, from + 40), t = Math.abs(from - in0) > 14 ? .5 * k + .5 * (y(from) - y(in0)) / (from - in0) : k; if (gap > W * .3) break; if (Math.abs(y(to) - y(from) - t * (to - from)) > 1.8 + gap * .035 || n > 12 && Math.abs((Q[q.r] - Q[q.l]) / (q.r - q.l) - k) > .16) continue; ok.push(q); c = q } }; go(1); go(-1); return ok }
  const fillIn = ok => { const Z = new Float32Array(W).fill(NaN); for (const q of ok) for (let x = q.l; x <= q.r; x++) Z[x] = P[x]; const G = []; for (let x = 0; x < W; x++) if (!Number.isNaN(Z[x])) G.push(x); let pa = -1; for (const x of G) { if (pa >= 0) for (let i = pa + 1; i < x; i++) Z[i] = Z[pa] + (Z[x] - Z[pa]) * (i - pa) / (x - pa); pa = x } for (let x = G[0] - 1; x >= 0; x--) Z[x] = Z[G[0]] + k * (x - G[0]); for (let x = G[G.length - 1] + 1; x < W; x++) Z[x] = Z[G[G.length - 1]] + k * (x - G[G.length - 1]); return [Z, new Set(G)] }
  if (slope0 != null && Math.abs(k - slope0) > .13 || Math.abs(k) > .27) return no(); let ok = chain(P); if (!ok.length) return no(); let [Z, A] = fillIn(ok.filter(q => q.calm))
  // 他站着的那一段：在两边的线之间贴着走；下面还有一条的，上面那条是他自己的
  const tol = x => A.has(x) ? 1 : Math.max(3, W * .014); for (let x = 0; x < W; x++) { const t = tol(x), z = Z[x], lo = LO[x] = clamp(Math.round(z - t), 0, H - 1), hi = HI[x] = clamp(Math.round(z + t), 0, H - 1); for (let y = lo; y <= hi; y++) cost[x * H + y] = hit(x, y) + Math.abs(y - z) * .07 + (under[x * H + y] ? .5 : 0) } P = walk(cost, W, H, LO, HI); ok = chain(P); if (!ok.length) return no(); [Z, A] = fillIn(ok)
  let x0 = W, x1 = 0, lone = 0; for (const q of ok) { x0 = Math.min(x0, q.l); x1 = Math.max(x1, q.r); if (q.calm) lone += q.r - q.l + 1 } const span = x1 - x0 + 1; if (Z[W >> 1] < H * .16 || span < W * .3 || A.size < span * .5 || lone < W * .1 || x0 > W * .05 && x1 < W * .95 && !ends(x0, x1) && bare(x0, x1) < span * .3) return no()
  // 线连着的那一块，大半应该在线上面。绳子连着的狗，脚在绳子下面
  if (from !== 'bottom') { const ids = new Uint8Array(whole.L.length); for (const x of A) ids[whole.lab[clamp(Math.round(Z[x]), 0, H - 1) * W + x]] = 1; ids[0] = 0; let below = 0, all = 0; const line = W * .035; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (ids[whole.lab[i]]) { if (x < W * .06 || x > W * .94) continue; all++; if (y > Z[x] + line) below++ } if (below > all * .14 && below > A.size * .3) return no() }
  const pts = []; for (let x = x0; x <= x1; x++) { let s = 0, n = 0; for (let e = -3; e <= 3; e++) if (x + e >= x0 && x + e <= x1) { s += Z[x + e]; n++ } pts.push([x, s / n, A.has(x)]) } let near = 1; for (let x = x0; x <= x1; x++) for (let y = Math.max(0, Math.round(Z[x] - W * .12)); y < Z[x] - W * .012; y++) near += m0[y * W + x]
  return { pts, slope: k, lone: lone / W, hits: A.size / span, span, near, mid: Z[(x0 + x1) >> 1], ...no() }
}
const heightAt = (pts, x) => { const n = pts.length, m = Math.max(1, Math.min(n - 1, Math.max(20, n >> 2))), out = (a, b) => a[1] + (b[1] - a[1]) / ((b[0] - a[0]) || 1) * (x - a[0]); if (x <= pts[0][0]) return out(pts[0], pts[m]); if (x >= pts[n - 1][0]) return out(pts[n - 1], pts[n - 1 - m]); let lo = 0, hi = n - 1; while (hi - lo > 1) { const i = (lo + hi) >> 1; if (pts[i][0] > x) hi = i; else lo = i } return out(pts[lo], pts[hi]) }

// 把线从墨里分开。返回 {band：线占的地方, Y, th, run…}
function lift(a, w, h, line, guess = 0) {
  const T = 42, Y = new Float32Array(w), U = new Int32Array(w).fill(-1), V = new Int32Array(w), on = (x, y) => y >= 0 && y < h && a[y * w + x] > T, th0 = Math.max(3, Math.round(guess || Math.max(w, h) / 260)), x0 = Math.max(0, Math.floor(line.pts[0][0] - w * .02)), x1 = Math.min(w - 1, Math.ceil(line.pts[line.pts.length - 1][0] + w * .02))
  const sure = new Uint8Array(w); for (let i = 0; i < line.pts.length; i++) if (line.pts[i][2] !== false) { const l = i ? (line.pts[i - 1][0] + line.pts[i][0]) / 2 : x0, r = i < line.pts.length - 1 ? (line.pts[i][0] + line.pts[i + 1][0]) / 2 : x1; for (let x = Math.max(0, Math.floor(l)); x <= Math.min(w - 1, Math.ceil(r)); x++) sure[x] = 1 }
  for (let x = 0; x < w; x++) { let y = heightAt(line.pts, x); Y[x] = y; if (x < x0 || x > x1 || !sure[x]) continue; let b = -1; for (let e = 0; e <= th0 * 1.6 && b < 0; e++) for (const s of [1, -1]) if (on(x, Math.round(y + s * e))) { b = Math.round(y + s * e); break } if (b < 0) continue; let u = b, v = b; while (on(x, u - 1)) u--; while (on(x, v + 1)) v++; U[x] = u; V[x] = v }
  const t = []; for (let x = x0; x <= x1; x++) if (U[x] >= 0 && V[x] - U[x] < th0 * 5) t.push(V[x] - U[x] + 1); if (t.length < 20) return null; const th = Math.max(2, at(t, .4))
  for (let x = x0; x <= x1; x++) if (U[x] >= 0 && V[x] - U[x] + 1 <= th * 1.7) Y[x] = (U[x] + V[x]) / 2; const S = Float32Array.from(Y); for (let x = x0; x <= x1; x++) { const z = []; for (let e = -4; e <= 4; e++) if (x + e >= x0 && x + e <= x1) z.push(S[x + e]); Y[x] = at(z, .5) }
  return { Y, U, V, th, x0, x1 }
}

// ---------- 5 哪些是主人这次画的 ----------
// 返回 keep（0/1），groups（一团一团），还有脚踩在哪里
function pick(a, w, h, line, { from = '', edges, whole, guess = 0, ground = '' } = {}) {
  const T = 42, N = w * h, S = Math.max(w, h), ink = new Uint8Array(N), on = new Int32Array(N); let many = 0; for (let i = 0; i < N; i++) if (a[i] > T) { ink[i] = 1; on[many++] = i }       // on：有墨的像素，从上到下。后面只看它们，不用整张再走一遍
  const G = line && !whole ? lift(a, w, h, line, guess) : null, th = G ? G.th : Math.max(2, S / 260), rest = ink.slice()
  if (G) for (let x = G.x0; x <= G.x1; x++) if (G.U[x] >= 0) { const u = Math.max(G.U[x], Math.floor(G.Y[x] - th * .85)), v = Math.min(G.V[x], Math.ceil(G.Y[x] + th * .85)); for (let y = u; y <= v; y++) rest[y * w + x] = 0 }
  const { lab, L } = parts(rest, w, h)
  // 每一块：多黑、是不是实心的一大块（手指、笔、桌子）、挨不挨着线
  const sum = new Float64Array(L.length), fat = new Uint32Array(L.length), peak = new Uint8Array(L.length), F = Math.max(4, Math.round(th * 2.4)); for (let k = 0; k < many; k++) { const i = on[k], id = lab[i]; if (!id) continue; const y = i / w | 0, x = i - y * w; sum[id] += a[i]; if (a[i] > peak[id]) peak[id] = a[i]; if (x >= F && x < w - F && y >= F && y < h - F && rest[i - F] && rest[i + F] && rest[i - F * w] && rest[i + F * w]) fat[id]++ }
  const E = edges || { left: 0, right: w - 1, top: 0, bottom: h - 1 }, rim = Math.max(3, S * .006), side = (x, y) => { const e = typeof E === 'function' ? E(x, y) : ''; return e }
  for (let id = 1; id < L.length; id++) { const c = L[id]; c.a = sum[id] / c.n; c.m = sum[id] / 255; c.fat = fat[id] / c.n; c.p = peak[id]; const g = G && c.l <= G.x1 && c.r >= G.x0 ? G.Y[clamp((c.l + c.r) >> 1, 0, w - 1)] : null; c.under = g != null && c.t > g; c.over = g != null && c.b <= g + th * 2
    if (G) { // 线擦掉以后，贴着线剩下的碎渣
      if (c.b - c.t <= th * 1.2 && c.r - c.l <= th * 3) { let close = 1; for (let x = c.l; x <= c.r; x += 2) if (Math.abs((c.t + c.b) / 2 - G.Y[x]) > th * 2.1) close = 0; if (close) c.crumb = 1 } } }
  if (G && ground !== 'keep') for (const c of L) if (c && !c.crumb && c.r - c.l > th * 9 && c.b - c.t < Math.max(th * 2.6, (c.r - c.l) * .16) && Math.abs((c.t + c.b) / 2 - heightAt(line.pts, (c.l + c.r) / 2)) < S * .022 + th) c.dash = 1       // 那条线断开以后的一截
  // 点阵本的小点：一样大、隔得一样远
  const dot = L.filter(c => c && !c.crumb && Math.max(c.r - c.l, c.b - c.t) + 1 <= th * 2.4 && Math.min(c.r - c.l, c.b - c.t) + 1 >= (Math.max(c.r - c.l, c.b - c.t) + 1) * .5); if (dot.length > 11) { const sz = at(dot.map(c => c.n), .5), D = dot.filter(c => c.n > sz * .35 && c.n < sz * 2.2), P = D.map(c => [(c.l + c.r) / 2, (c.t + c.b) / 2]), nn = P.map(([x, y], i) => { let b = 1e18; for (let j = 0; j < P.length; j++) { const X = P[j][0] - x, Y = P[j][1] - y, d = X * X + Y * Y; if (d < b && j !== i) b = d } return Math.sqrt(b) }), md = at(nn, .5), same = nn.map(v => Math.abs(v - md) < md * .14 + 1); if (same.filter(Boolean).length > Math.max(9, D.length * .5) && md > th * 3) D.forEach((c, i) => { let n = 0; const [x, y] = P[i]; for (let j = 0; j < P.length && n < 2; j++) if (j !== i && Math.abs(Math.sqrt((P[j][0] - x) ** 2 + (P[j][1] - y) ** 2) - md) < md * .14 + 1) n++; if (n > 1) c.crumb = 1 }) }
  // 横线本没擦干净的一小截：比笔画淡很多，又扁又长
  const pens = L.filter(c => c && !c.crumb && c.n > th * th * 3), all = pens.reduce((s, c) => s + c.m, 0) || 1, tone = pens.reduce((s, c) => s + c.a * c.m, 0) / all; for (const c of L) if (c && !c.crumb && c.a < tone * .56 && c.p < 170 && (Math.min(c.b - c.t, c.r - c.l) + 1) * 3.5 < Math.max(c.b - c.t, c.r - c.l) + 1 && Math.min(c.b - c.t, c.r - c.l) < th * 3) c.pale = 1
  const bits = L.filter(c => c && !c.crumb && c.b - c.t < th * 1.3 && c.r - c.l > (c.b - c.t) * 1.6 && c.r - c.l > th && c.a < tone * .8); if (bits.length > 9) for (const c of bits) c.pale = 1
  // 挨着线的地方
  if (G) {
    const real = id => id && !L[id].crumb, touch = (id, k, x) => (L[id][k] ||= []).push(x)
    for (let x = G.x0; x <= G.x1; x++) { if (G.U[x] < 0) continue; const u = Math.max(G.U[x], Math.floor(G.Y[x] - th * .85)), v = Math.min(G.V[x], Math.ceil(G.Y[x] + th * .85))
      for (let e = 1; e <= 2; e++) for (const y of [u - e, v + e]) if (y >= 0 && y < h && real(lab[y * w + x])) touch(lab[y * w + x], y < G.Y[x] ? 'up' : 'dn', x)
      for (const e of [-1, 1]) if (x + e >= 0 && x + e < w) for (let y = u; y <= v; y++) if (real(lab[y * w + x + e])) { touch(lab[y * w + x + e], 'up', x); break } }
    // 帽檐、桌沿这样贴着线走一长段的，也算挨着
    let was = 0, from0 = 0; for (let x = G.x0; x <= G.x1 + 1; x++) { let id = 0; if (x <= G.x1 && G.U[x] >= 0) for (let e = 3; e <= th * 2.6 && !id; e++) for (const y of [G.U[x] - e, G.V[x] + e]) if (y >= 0 && y < h && real(lab[y * w + x])) id = lab[y * w + x]; if (id !== was) { if (was && x - from0 > th * 8) for (let i = from0; i < x; i++) touch(was, 'up', i); was = id; from0 = x } }
  }
  for (const c of L) if (c && c.dn && !c.up && c.under) c.foot = 1
  // 靠得近的算一团
  const z = Math.max(1, S / 360), W = Math.ceil(w / z), H = Math.ceil(h / z), near = new Float32Array(W * H), ok = c => c && !c.crumb && !c.pale && !c.dash && c.n >= Math.max(3, th * .8) && c.p >= 90; const fine = Uint8Array.from(L, c => ok(c) ? 1 : 0), gx = new Int32Array(w); for (let x = 0; x < w; x++) gx[x] = x / z | 0; const cell = i => { const y = i / w | 0; return (y / z | 0) * W + gx[i - y * w] }; for (let k = 0; k < many; k++) if (fine[lab[on[k]]]) near[cell(on[k])] = 1
  const wide = spread(near, W, H, 4, true), gp = parts(wide, W, H), Q = gp.L.map(g => g && { m: 0, l: w, r: 0, t: h, b: 0, cs: [], fat: 0 }), own = new Int32Array(L.length)
  for (let k = 0; k < many; k++) { const i = on[k], id = lab[i]; if (id && !own[id] && !L[id].crumb) { const g = gp.lab[cell(i)]; if (fine[id]) own[id] = g; else if (g) L[id].by = g } }
  for (let id = 1; id < L.length; id++) if (own[id]) { const g = Q[own[id]], c = L[id]; g.m += c.m; g.fat += c.fat * c.m; g.l = Math.min(g.l, c.l); g.r = Math.max(g.r, c.r); g.t = Math.min(g.t, c.t); g.b = Math.max(g.b, c.b); g.cs.push(id); if (c.up) g.stand = 1; if (!c.under) g.above = 1 }
  for (let id = 1; id < L.length; id++) if (!own[id] && L[id].by && Q[L[id].by].cs.length) (Q[L[id].by].soft ||= []).push(id)       // 很淡的小笔画：挨着谁就跟着谁
  const R = Q.filter(g => g && g.cs.length); for (const g of R) { g.fat /= g.m || 1; g.cut = ''; if (typeof edges === 'function') { for (const id of g.cs) { const c = L[id]; for (const s of edges(c, lab, id)) if (!g.cut.includes(s)) g.cut += s + ' ' } } else for (const [s, v] of [['left', g.l < rim], ['right', g.r > w - 1 - rim], ['top', g.t < rim], ['bottom', g.b > h - 1 - rim]]) if (v) g.cut += s + ' '; g.bad = g.cut.split(' ').filter(s => s && s !== from).length; g.below = !!G && !g.above && !g.cs.some(id => L[id].foot) }
  return { G, th, lab, L, own, groups: R, rest, ink, on: on.subarray(0, many) }
}
const apart = (p, q) => Math.hypot(Math.max(0, p.l - q.r, q.l - p.r), Math.max(0, p.t - q.b, q.t - p.b))

const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c }

// 挨着哪一边的纸边
function hugging(g, poly, w, h, rim) {
  const s = []; if (!poly) return g.cut.split(' ').filter(Boolean); const P = poly, ym = (g.t + g.b) / 2, xm = (g.l + g.r) / 2, xs = [], ys = []; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { for (const y of [g.t, ym, g.b]) if ((P[i][1] > y) !== (P[j][1] > y)) xs.push((P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]); if ((P[i][0] > xm) !== (P[j][0] > xm)) ys.push((P[j][1] - P[i][1]) * (xm - P[i][0]) / (P[j][0] - P[i][0]) + P[i][1]) } const L = Math.max(0, ...xs.filter(x => x < xm)), R = Math.min(w, ...xs.filter(x => x > xm)), U = Math.max(0, ...ys.filter(y => y < ym)), D = Math.min(h, ...ys.filter(y => y > ym)); if (g.l < L + rim) s.push('left'); if (g.r > R - rim) s.push('right'); if (g.t < U + rim) s.push('top'); if (g.b > D - rim) s.push('bottom'); return s
}

// 下面两件大事都分成小步，每个 yield 是可以停一下的地方：手机慢的时候，中间还能拖、能换一张
const allOf = steps => { for (;;) { const { done, value } = steps.next(); if (done) return value } }
export const look = (...a) => allOf(looking(...a)), mine = (...a) => allOf(cutting(...a))

// ---------- 整张照片看一遍 ----------
export function* looking(photo, { from = '', whole = false, ground = '' } = {}) {
  const max = 1000, k = Math.min(1, max / Math.max(photo.width, photo.height)), [sw, sh] = sizeIn(photo.width, photo.height, max), half = photo.width > sw * 2.2 ? shrink(photo, photo.width / 2, photo.height / 2, 'low') : photo; yield
  const small = shrink(half, sw, sh); yield; const paper = paperOf(photo, ground === 'edge' ? from : '', half); yield; const poly = paper && paper.poly.map(([x, y]) => [x * k, y * k]), S = Math.max(small.width, small.height)
  const f = paperOnly(small, poly, S * .004, g => paper.junk && g.drawImage(paper.junk, 0, 0, small.width, small.height)), w = f.width, h = f.height; yield; const r = inkOf(bytes(f), w, h, { edges: !poly }), a = r.a; yield; unhaze(a, w, h); peel(a, w, h, poly); const ruled = unrule(a, w, h); yield
  const line = groundOf(a, w, h, paper ? paper.slope : null, from, poly), seen = { poly: paper && paper.poly, junk: paper && paper.junk, size: [photo.width, photo.height], has: paper && paper.has, sure: paper && paper.sure, ruled, quality: r.quality, line: line && line.pts.map(([x, y, on]) => [x / k, y / k, on]), tilt: paper?.tilt ?? (line ? line.slope : 0), box: null }; yield
  const p = pick(a, w, h, line, { from }), pw = poly ? Math.max(...poly.map(q => Math.min(w, q[0]))) - Math.min(...poly.map(q => Math.max(0, q[0]))) : w
  // 离纸边很近的：以前画的、只露出一半的
  const rim = S * .012, hugs = g => hugging(g, poly, w, h, rim)
  const C = []; for (const g of p.groups) { if (g.m < th2(p.th)) continue; const e = S * .028; if (g.r < e || g.l > w - e || g.b < e || g.t > h - e) continue; g.hug = hugs(g); if (g.below && (g.fat > .35 || g.b - g.t < h * .12)) continue; if (g.fat > .5 && g.hug.length) continue; C.push({ ...g, gs: [g] }) }
  // 隔得不远的是同一张；隔开一大段的，是以前画的
  const gap = pw * (ground === 'keep' ? .28 : .12); for (let again = true; again;) { again = false; for (let i = 0; i < C.length && !again; i++) for (let j = i + 1; j < C.length; j++) if (apart(C[i], C[j]) < gap) { const A = C[i], B = C[j]; A.m += B.m; A.l = Math.min(A.l, B.l); A.r = Math.max(A.r, B.r); A.t = Math.min(A.t, B.t); A.b = Math.max(A.b, B.b); A.gs.push(...B.gs); A.hug = [...new Set([...A.hug, ...B.hug])]; A.stand ||= B.stand; C.splice(j, 1); again = true; break } }
  for (const c of C) { const bad = c.hug.filter(s => s !== from).length; c.s = Math.sqrt(c.m) * (bad ? .5 : 1) * (line && !c.stand ? .7 : 1) * (from && c.hug.includes(from) ? 1.8 : 1) } C.sort((x, y) => y.s - x.s); let best = C[0]; if (best && line && !from) for (const c of C) if (c.stand && c.s > C[0].s * .5 && c.l > best.r && !c.hug.length) best = c
  if (best) { const e = k, pad = 0; seen.box = { x: (best.l - pad) / e, y: (best.t - pad) / e, w: (best.r - best.l + 1) / e, h: (best.b - best.t + 1) / e }; seen.others = C.length - 1 } seen.th = p.th / k
  return seen
}
const th2 = th => th * th * 1.2

// ---------- 框里那一块 ----------
// seen：look 看到的；at：照片上的点 → 框里的点
export function* cutting(crop, { seen = null, map = p => p, from = '', whole = false, ground = '' } = {}) {
  if (!seen) seen = yield* looking(crop, { from, whole, ground }); const [pw, ph] = seen.size, k = Math.min(1, 1400 / Math.max(crop.width, crop.height)), src = k < 1 ? shrink(crop, ...sizeIn(crop.width, crop.height, 1400)) : crop, to = p => map(p).map(v => v * k), S = Math.max(src.width, src.height), frame = [[0, 0], [pw, 0], [pw, ph], [0, ph]].map(to), full = frame[0][0] <= 1 && frame[0][1] <= 1 && frame[2][0] >= src.width - 1 && frame[2][1] >= src.height - 1 && Math.abs(frame[1][1] - frame[0][1]) < 1, poly = seen.poly ? seen.poly.map(to) : full ? null : frame
  const O = to([0, 0]), A1 = to([1, 0]), B1 = to([0, 1]), junk = g => { g.beginPath(); g.rect(0, 0, src.width, src.height); frame.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill('evenodd'); if (!seen.junk) return; g.save(); g.setTransform(A1[0] - O[0], A1[1] - O[1], B1[0] - O[0], B1[1] - O[1], O[0], O[1]); g.drawImage(seen.junk, 0, 0, ...seen.size); g.restore() }
  yield; const f = paperOnly(src, poly, S * .0045, junk), w = f.width, h = f.height; yield; const r = inkOf(bytes(f), w, h, { edges: !poly && !whole }), a = r.a; if (r.quality === 'too-dark') return { quality: 'too-dark' }
  yield; if (!whole) unhaze(a, w, h); peel(a, w, h, seen.poly && poly); unrule(a, w, h); yield
  const pts = seen.line && seen.line.map(p => [...to(p), p[2]]).filter(p => p[0] > -w * .5 && p[0] < w * 1.5).sort((p, q) => p[0] - q[0]), line = pts && pts.length > 3 && pts[pts.length - 1][0] > w * .1 && pts[0][0] < w * .9 && pts.some(p => p[1] > 0 && p[1] < h) ? { pts } : null
  const keep = new Uint8Array(w * h), p = pick(a, w, h, line, { from, whole, ground, guess: seen.th * Math.hypot(A1[0] - O[0], A1[1] - O[1]) }), { G, th, lab, L, own, groups } = p, big = groups.filter(g => g.m > th2(th)); if (from) for (const g of groups) if (!g.cut.includes(from) && hugging(g, poly, w, h, S * .014).includes(from)) g.cut += from + ' '
  if (!big.length) return { quality: 'no-ink' }; yield
  const cx = w / 2, cy = h / 2, sc = g => { const x = clamp(cx, g.l, g.r), y = clamp(cy, g.t, g.b), d = Math.hypot(x - cx, y - cy) / S; return Math.sqrt(g.m) * Math.exp(-d * d * 14) * (g.bad ? .45 : 1) * (g.below ? .15 : 1) * (g.fat > .5 && (g.bad || g.below) ? .1 : 1) * (from && g.cut.includes(from) ? 1.8 : 1) }
  let main = big[0]; for (const g of big) if (sc(g) > sc(main)) main = g
  // 没认出来的纸边：一根又长又直的线，自己站在一边
  const lonely = (g, d) => { const bw = g.r - g.l + 1, bh = g.b - g.t + 1; return !g.stand && d > S * .035 && Math.max(bw, bh) > S * .3 && Math.min(bw, bh) < Math.max(bw, bh) * .16 + th * 2 && g.m < Math.max(bw, bh) * th * 2.2 && (bh > bw ? g.r < main.l || g.l > main.r : g.b < main.t || g.t > main.b) }
  // 照片最边上露出来的一条桌子；比他的笔迹淡一半的（印的线、影子）
  const back = (x, y) => { const X = x - O[0], Y = y - O[1], a = A1[0] - O[0], b = A1[1] - O[1], s = a * a + b * b; return [(X * a + Y * b) / s, (Y * a - X * b) / s] }, sliver = g => { const [a, b] = [back(g.l, g.t), back(g.r, g.b)], l = Math.min(a[0], b[0]), r = Math.max(a[0], b[0]), t = Math.min(a[1], b[1]), u = Math.max(a[1], b[1]); return r < pw * .045 && l < pw * .012 || l > pw * .955 && r > pw * .988 || u < ph * .035 && t < ph * .01 || t > ph * .965 && u > ph * .99 }
  const tone = g => g.cs.reduce((s, id) => s + L[id].a * L[id].m, 0) / (g.m || 1), dark = tone(main)
  for (const g of groups) { const d = apart(g, main); g.keep = g !== main && (!g.cut.includes(from || '-') || from === 'bottom' && /left|right/.test(hugging(g, poly, w, h, S * .02).join())) && lonely(g, d) || g !== main && !whole && (sliver(g) || d > S * .02 && (tone(g) < dark * .52 || tone(g) < dark * .66 && g.cs.every(id => L[id].p < 200))) ? false : g === main || (whole ? !(g.fat > .5 && g.cut) : g.cut.includes(from || '-') && !g.below ? true : g.below ? !(g.fat > .35 || g.b - g.t < Math.max((main.b - main.t) * .45, S * .1) || g.cut) : g.bad && d > S * .02 ? false : g.m > main.m * .0015 || d < S * .05) }
  const good = new Uint8Array(L.length); for (let id = 1; id < L.length; id++) if (own[id] && !L[id].crumb) good[id] = 1; const gOf = {}; for (const g of groups) { for (const id of g.cs) { gOf[id] = g; if (!g.keep) good[id] = 0 } if (g.keep) for (const id of g.soft || []) if (!L[id].dash) good[id] = 1 }
  for (const c of L) if (c && c.dash && Math.min(c.r, main.r) - Math.max(c.l, main.l) > (c.r - c.l) * .5) good[c.id] = 1
  for (const i of p.on) if (good[lab[i]]) keep[i] = 1
  // 他脚底下那一截线。线也是画的一部分（keep）：从最左边到最右边整条留
  let kl = 1e9, kr = -1; if (G && ground === 'keep') for (const g of groups) if (g.keep) for (const id of g.cs) for (const x of [...(L[id].up || []), ...(L[id].dn || [])]) { kl = Math.min(kl, x); kr = Math.max(kr, x) }
  if (G) for (const g of groups) { if (!g.keep) continue; const X = []; for (const id of g.cs) for (const x of [...(L[id].up || []), ...(L[id].dn || [])]) X.push(x); if (!X.length) continue; X.sort((p, q) => p - q); const seg = []; for (const x of X) { const s = seg[seg.length - 1]; if (s && x - s[1] <= th * 1.4) s[1] = x; else seg.push([x, x]) }
    const hold = (l, r) => { for (let x = Math.max(G.x0, Math.round(l)); x <= Math.min(G.x1, Math.round(r)); x++) if (G.U[x] >= 0) for (let y = Math.max(0, Math.max(G.U[x], Math.floor(G.Y[x] - th * 1.7)) - 1); y <= Math.min(h - 1, Math.min(G.V[x], Math.ceil(G.Y[x] + th * 1.7)) + 1); y++) keep[y * w + x] = 1 }
    for (const [l, r] of seg) hold(l - th * .5, r + th * .5); if (kr > kl) hold(kl, kr)
    if (ground === 'edge' && from && g.cut.includes(from)) from === 'left' ? hold(g.l, seg[0][0]) : hold(seg[seg.length - 1][1], g.r)
    for (let i = 1; i < seg.length; i++) { const l = seg[i - 1][1], r = seg[i][0]; if (legs(g, l, r, seg[i - 1], seg[i])) continue; hold(l, r) } }
  function steep(s) { if (s[1] - s[0] > th * 4.5) return false; const mid = (s[0] + s[1]) / 2, near = Y => { let b = 1e9; for (let x = Math.max(0, Math.round(mid - th * 5)); x <= Math.min(w - 1, mid + th * 5); x++) if (lab[Y * w + x] && good[lab[Y * w + x]] && Math.abs(x - mid) < Math.abs(b - mid)) b = x; return b }, y9 = Math.round(G.Y[clamp(Math.round(mid), 0, w - 1)] - th * 5.2); if (y9 < 0 || Math.abs(near(y9) - mid) > th * 2.6) return false; const y = G.Y[clamp((s[0] + s[1]) >> 1, 0, w - 1)]; for (let e = 1.4; e < 5.5; e += .5) { let hit = 0; const Y = Math.round(y - th * e); if (Y < 0) return false; for (let x = Math.max(0, Math.round(s[0] - th * 3)); x <= Math.min(w - 1, s[1] + th * 3) && !hit; x++) if (lab[Y * w + x] && good[lab[Y * w + x]]) hit = 1; if (!hit) return false } return true }
  function legs(g, l, r, A, B) { // 两条细腿中间：上面不远就是肚子，线也只有一条线那么粗 → 这一截是地，不是他
    if (ground === 'keep' || r - l < th * 2.5) return false; if (!steep(A) || !steep(B)) return false; let thick = 0, n = 0; const up = []; let high = h; for (let x = l; x <= r; x++) for (let y = Math.max(0, g.t); y < high; y++) if (lab[y * w + x] && good[lab[y * w + x]]) { high = y; break } for (let x = l + 2; x < r - 1; x++) { if (G.U[x] < 0) continue; n++; if (G.V[x] - G.U[x] + 1 > th * 1.45) thick++; let y = Math.round(G.Y[x] - th * 1.6); while (y > 0 && !(lab[y * w + x] && good[lab[y * w + x]])) y--; up.push(G.Y[x] - y) } if (!n) return true; const tall = G.Y[clamp((l + r) >> 1, 0, w - 1)] - high; return thick / n < .08 && at(up, .5) < tall * .5 && at(up, .5) > th * 3 }
  // 墨边上半透明的那一圈跟着走
  let l = w, rr = -1, t = h, b = -1, mass = 0; const ink = p.ink, soft = (x, y) => { for (let Y = Math.max(0, y - 2); Y <= Math.min(h - 1, y + 2); Y++) for (let X = Math.max(0, x - 2); X <= Math.min(w - 1, x + 2); X++) if (keep[Y * w + X]) return true; return false }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (keep[i]) { mass++; if (x < l) l = x; if (x > rr) rr = x; if (y < t) t = y; b = y } else if (a[i] && (ink[i] || !soft(x, y))) a[i] = 0
  if (rr < 0) return { quality: 'no-ink' }
  const calm = poly && !main.bad, sure = !(main.fat > .55 && main.m > w * h * .06 && !calm) && mass < w * h * (calm ? .75 : .4) && !(!poly && main.bad > 2 && main.m > w * h * .05)
  const m = whole ? 0 : 3, X0 = whole ? 0 : Math.max(0, l - m), Y0 = whole ? 0 : Math.max(0, t - m), X1 = whole ? w : Math.min(w, rr + 1 + m), Y1 = whole ? h : Math.min(h, b + 1 + 1), o = mk(X1 - X0, Y1 - Y0), og = pen2d(o), im = og.createImageData(o.width, o.height), d = im.data, [red, green, blue] = r.rgb
  for (let y = Y0, k = 0; y < Y1; y++) for (let x = X0, i = y * w + X0; x < X1; x++, i++, k += 4) if (a[i]) { d[k] = red; d[k + 1] = green; d[k + 2] = blue; d[k + 3] = a[i] } og.putImageData(im, 0, 0)
  let foot = 1; if (G) { const y = G.Y[clamp((l + rr) >> 1, 0, w - 1)] + th * .5; foot = clamp((y - Y0) / (Y1 - Y0), .3, 1) }
  return { canvas: o, foot, line: !!G, color: r.color, sheet: whole ? f : null, quality: sure ? 'ok' : 'unsure', at: { x: X0 / k, y: Y0 / k, w: (X1 - X0) / k, h: (Y1 - Y0) / k }, cut: main.cut.trim(), debug: { groups, th, mass, main } }
}

// ---------- 取景框 ----------
// 打开照片，最长的一边不超过 maxSide。方向照手机写在照片里的转好
export async function openPhoto(file, maxSide = 2400) {
  const b = await smaller(file, maxSide) || await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, maxSide / Math.max(b.width, b.height)); if (k === 1) return b; const c = shrink(b, b.width * k, b.height * k, 'low'); b.close(); return c       // 大照片用 'high' 要多花半秒
}
// 大的 JPEG：先看文件开头写的宽、高、方向，一打开就缩好，省一半时间。看不懂就返回 null，照平常那样打开
async function smaller(file, maxSide) {
  try {
    const v = new DataView(await file.slice(0, 262144).arrayBuffer()); if (v.getUint16(0) !== 0xffd8) return null; let turn = 1
    for (let i = 2; i < v.byteLength - 9;) {
      const m = v.getUint16(i), n = v.getUint16(i + 2); if (m < 0xff00) return null
      if (m === 0xffe1 && v.getUint32(i + 4) === 0x45786966) { const t = i + 10, le = v.getUint16(t) === 0x4949, d = t + v.getUint32(t + 4, le); for (let k = v.getUint16(d, le), e = d + 2; k--; e += 12) if (v.getUint16(e, le) === 0x112) turn = v.getUint16(e + 8, le) }
      if (m >= 0xffc0 && m <= 0xffcf && m !== 0xffc4 && m !== 0xffc8 && m !== 0xffcc) {
        let h = v.getUint16(i + 5), w = v.getUint16(i + 7); if (turn > 4) [w, h] = [h, w]; const k = maxSide / Math.max(w, h); if (!(k < 1 && k > .5)) return null
        const W = Math.round(w * k), H = Math.round(h * k), b = await createImageBitmap(file, { imageOrientation: 'from-image', resizeWidth: W, resizeHeight: H, resizeQuality: 'low' }); if (b.width === W && b.height === H) return b; b.close(); return null }
      i += 2 + n
    }
  } catch { /* 照平常那样打开 */ } return null
}
// 把框里那一块（含旋转）从照片里取出来
export function grab(photo, win, { x, y, s, r }) {
  const out = Math.min(1500, Math.round(Math.max(win.w, win.h) / s)), k = Math.max(700, out) / Math.max(win.w, win.h), c = mk(win.w * k, win.h * k), g = pen2d(c); g.imageSmoothingQuality = 'high'
  const t = mk(8, 8); pen2d(t).drawImage(photo, 0, 0, 8, 8); const d = bytes(t), a = []; for (let i = 0; i < 256; i += 4) a.push([d[i] + d[i + 1] + d[i + 2], d[i], d[i + 1], d[i + 2]]); a.sort((p, q) => q[0] - p[0]); g.fillStyle = `rgb(${a[10].slice(1).join(',')})`; g.fillRect(0, 0, c.width, c.height) // 照片没盖到的角落当成纸
  g.scale(k, k); g.translate(x - win.x, y - win.y); g.rotate(r); g.scale(s, s); g.drawImage(photo, -photo.width / 2, -photo.height / 2); return c
}
// 一小步一小步地做，中间让一让；go() 说不用做了就停，返回 null
export async function inSteps(steps, go = () => true) {
  for (;;) { const { done, value } = steps.next(); if (done) return value; await new Promise(f => setTimeout(f)); if (!go()) return null }
}
// 照片放在哪里、多大、转多少，刚好把这次画的放进框里。v = {x, y, s, r}：照片中心在 (x,y)，缩放 s，旋转 r
export function frame(photo, win, seen, { pad = .15 } = {}) {
  const b = seen?.box; if (!b) return null; const r = Math.abs(seen.tilt) < .18 ? -Math.atan(seen.tilt || 0) : 0, c = Math.cos(r), q = Math.sin(r), P = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]].map(([x, y]) => { x -= photo.width / 2; y -= photo.height / 2; return [x * c - y * q, x * q + y * c] }), xs = P.map(p => p[0]), ys = P.map(p => p[1]), l = Math.min(...xs), t = Math.min(...ys), w = Math.max(...xs) - l, h = Math.max(...ys) - t, m = Math.max(Math.max(w, h) * pad, photo.width * .02), z = photo.width * .26
  const s = Math.min(win.w / Math.max(w + m * 2, z), win.h / Math.max(h + m * 2, z)); return { s, r, x: win.x + win.w / 2 - (l + w / 2) * s, y: win.y + win.h / 2 - (t + h / 2) * s }
}
// 照片上的点 → 剪出来那一块里的点（k 是剪的时候放大几倍）
export const mapOf = (photo, win, v, k) => { const c = Math.cos(v.r) * v.s * k, q = Math.sin(v.r) * v.s * k, x0 = (v.x - win.x) * k, y0 = (v.y - win.y) * k; return ([x, y]) => { x -= photo.width / 2; y -= photo.height / 2; return [x0 + x * c - y * q, y0 + x * q + y * c] } }
