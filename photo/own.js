// 画里本来就有的线。彩色的动画、漫画截图：描线比四周暗、又细，直接取出来，像原稿一样，不用重新描。纯计算，不用小网络。
//   look(rgba, w, h) → 'art' 有描线的彩色画 | 'tone' 黑白漫画页，有网点 | '' 不是（照片，或者没有描线的画）
//   own(rgba, w, h, { ring }) → { w, h, full, shade, few, body, pack }    ring：主人圈的那一圈 [[x, y]…]（0–1），圈外面的不要
//   tone(rgba, w, h, { ring }) → 去掉网点，只留线和黑块，返回的和 own 一样（没有 shade、body）；many：整页好几格
//   sketch(墨, w, h) → { few, body }    黑白的线稿：线已经有了，只差「几笔」和外形
//   墨都是 Float32Array，1 = 墨；few 大小不一样，是 { a, w, h }；body 是主角的外形，背景花花的就是 null；pack 是换画风（style.js）要的
import { fit, luma, parts, clamp, rim, fillPoly } from './pic.js'
import { blur, trace, join, even, smooth, stroke } from './pen.js'
import { pick } from './draw.js'
// 一格一格滑过去取最大（或最小），窗口宽 2r+1。窗口多宽都一样快：每 2r+1 个分一段，段里从头、从尾各记一遍「到这里为止最大的」，窗口最多跨两段，比一次就好。竖着的时候也是一整行一整行地走。取最小就是把正负翻过来取最大
function slide(a, w, h, r, max) {
  const K = 2 * r + 1, sign = max ? 1 : -1, t = new Float32Array(w * h), o = new Float32Array(w * h), m = w + 2 * r, p = new Float32Array(m).fill(-1e9), G = new Float32Array(m), Z = new Float32Array(m)
  for (let y = 0; y < h; y++) {
    const b = y * w; for (let x = 0; x < w; x++) p[x + r] = sign * a[b + x]
    for (let s = 0; s < m; s += K) { const e = Math.min(m, s + K); let v = -1e9; for (let j = s; j < e; j++) { const q = p[j]; if (q > v) v = q; G[j] = v } v = -1e9; for (let j = e - 1; j >= s; j--) { const q = p[j]; if (q > v) v = q; Z[j] = v } }
    for (let x = 0; x < w; x++) { const u = Z[x], v = G[x + 2 * r]; t[b + x] = u > v ? u : v }
  }
  const T = new Float32Array(K * w), pre = new Float32Array(w)          // T：这一段从尾巴往前；pre：下一段从头往后
  for (let s = 0; s < h; s += K) {
    for (let i = K - 1; i >= 0; i--) { const y = s + i - r, f = i * w, b = y * w, on = y >= 0 && y < h, end = i === K - 1; for (let x = 0; x < w; x++) { const q = on ? t[b + x] : -1e9, v = end ? -1e9 : T[f + w + x]; T[f + x] = q > v ? q : v } } pre.fill(-1e9)
    for (let i = 0; i < K && s + i < h; i++) { const y = s + K + i - 1 - r, f = i * w, d = (s + i) * w; if (i && y >= 0 && y < h) { const b = y * w; for (let x = 0; x < w; x++) { const q = t[b + x]; if (q > pre[x]) pre[x] = q } } for (let x = 0; x < w; x++) { const u = T[f + x], v = pre[x]; o[d + x] = sign * (u > v ? u : v) } }
  } return o
}
// 每一块（parts 的 lab）在不在名单里：在的是 1
const among = (lab, set) => { let top = 0; for (const v of set) if (v > top) top = v; const T = new Uint8Array(top + 1), o = new Float32Array(lab.length); for (const v of set) T[v] = 1; for (let i = 0; i < o.length; i++) if (lab[i] <= top) o[i] = T[lab[i]]; return o }
const close = (a, W, H, r) => slide(slide(a, W, H, r, true), W, H, r, false), open = (a, W, H, r) => slide(slide(a, W, H, r, false), W, H, r, true)          // close：比 2r 细的暗线抹掉；open：细的亮线抹掉
// 细的暗线有多明显（0–1）：把线抹掉的样子减去原来的。返回 [多明显, 抹掉线以后的明暗]
function thin(P, L, W, H, r) {
  const n = W * H, T = new Float32Array(n), add = (a, g) => { const c = close(a, W, H, r); for (let i = 0; i < n; i++) { const v = (c[i] - a[i]) / Math.max(c[i], .25) * g; if (v > T[i]) T[i] = v } return c }
  const C = add(L, 1); for (let c = 0; c < 3; c++) add(P.subarray(c * n, (c + 1) * n), .7); return [T, C]          // 每个颜色都看：红衣服上的深红线，光看明暗会漏
}
const soft = (P, W, H) => { const n = W * H; for (let c = 0; c < 3; c++) P.set(blur(P.slice(c * n, (c + 1) * n), W, H, .7), c * n); return P }
export function look(rgba, w, h) {
  if (mono(rgba, w, h)) return 'tone'
  const k = 700 / Math.max(w, h), W = Math.max(8, Math.round(w * k)), H = Math.max(8, Math.round(h * k)), n = W * H, P = soft(fit(rgba, w, h, [0, 0, w, h], W, H, 4, 3, 1 / 255), W, H), L = luma(P, n), c = close(L, W, H, 6), M = new Float32Array(n)
  for (let i = 0; i < n; i++) M[i] = (c[i] - L[i]) / Math.max(c[i], .25) > .28 ? 1 : 0; const N = slide(M, W, H, 2, true), C = new Map(); let e = 0, ridge = 0, flat = 0, hard = 0, any = 0
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, a = L[i - W - 1], b = L[i - W], d = L[i - W + 1], f = L[i - 1], g = L[i + 1], j = L[i + W - 1], l = L[i + W], m = L[i + W + 1], G = Math.hypot(d + 2 * g + m - a - 2 * f - j, j + 2 * l + m - a - 2 * b - d); if (G > .3) { e++; if (N[i]) ridge++ } if (G < .03) flat++; if (G > .12) { any++; if (G > .6) hard++ } }
  for (let i = 0; i < n; i++) { const q = (clamp(P[i], 0, .999) * 16 | 0) << 8 | (clamp(P[n + i], 0, .999) * 16 | 0) << 4 | clamp(P[2 * n + i], 0, .999) * 16 | 0; C.set(q, (C.get(q) || 0) + 1) } const top = [...C.values()].sort((a, b) => b - a).slice(0, 12).reduce((a, b) => a + b, 0) / n
  // 有渐变的画（火焰、天空）颜色种类多一点（top 小），可是一定有大片平的（flat）和很利落的边（hard）：29 张真照片里，这两样没有一张够得上
  const s = { ridge: ridge / Math.max(1, e), flat: flat / n, hard: hard / Math.max(1, any), top }; look.last = s; return s.ridge > .62 && s.flat > .55 && s.top > .7 && s.hard > .28 || s.ridge > .58 && s.flat > .6 && s.top > .57 && s.hard > .35 ? 'art' : ''
}
const inRing = (ring, W, H) => ring && fillPoly(ring.map(([x, y]) => [x * W, y * H]), W, H)          // 先看整块、再拿掉圈外面的：圈的那一道边自己才不会变成线
const tight = (c, full, long) => { const a = c.x1 - c.x0, b = c.y1 - c.y0; return c.n > a * b * full && a < long * b && b < long * a }          // 一小团，不是长条、不是歪歪扭扭的一片
const bright = (L, W, H, c, min) => { let on = 0, all = 0; for (let k = 0; k < 48; k++) { const t = k / 48 * 6.283, x = Math.round((c.x0 + c.x1) / 2 + Math.cos(t) * ((c.x1 - c.x0) / 2 + 5)), y = Math.round((c.y0 + c.y1) / 2 + Math.sin(t) * ((c.y1 - c.y0) / 2 + 5)); if (x < 0 || y < 0 || x >= W || y >= H) continue; all++; if (L[y * W + x] > min) on++ } return on / (all || 1) }          // 绕着它看一圈，有几成是亮的
const each = (Q, W, c, f) => { for (let y = c.y0; y < c.y1; y++) for (let x = c.x0; x < c.x1; x++) { const i = y * W + x; if (Q.lab[i] === c.id) f(i) } }
export function own(rgba, w, h, { long = 1000, ring = null } = {}) {
  const k = long / Math.max(w, h), W = Math.max(8, Math.round(w * k)), H = Math.max(8, Math.round(h * k)), n = W * H, S = Math.max(W, H), P = soft(fit(rgba, w, h, [0, 0, w, h], W, H, 4, 3, 1 / 255), W, H), L = luma(P, n), [T, C] = thin(P, L, W, H, Math.max(4, Math.round(S * .009))), G = inRing(ring, W, H)
  // 大块的黑（头发、黑衣服、黑背景）：另外记着
  const ink = L.map(v => v < .2 ? 1 : 0), Q = parts(open(ink, W, H, 3).map(v => v > .5 ? 1 : 0), W, H), back = new Set(), some = new Set(); for (const c of Q.list) { const share = c.n / n; if (share > .04 && (c.x0 < 2 || c.y0 < 2 || c.x1 > W - 3 || c.y1 > H - 3)) back.add(c.id); else if (share > .0004) some.add(c.id) }
  // 背景就是黑的（四边大半是黑）：被手臂、头发围住的那几块一样黑，也是背景，只画边，不涂。圆圆一团的是眼珠，要留着
  let night = false; if (back.size) { let on = 0, m = 0, lum = 0, q = 0; const see = i => { m++; if (back.has(Q.lab[i])) on++ }; for (let x = 0; x < W; x++) { see(x); see((H - 1) * W + x) } for (let y = 0; y < H; y++) { see(y * W); see(y * W + W - 1) } night = on > m * .5
    if (night) { for (let i = 0; i < n; i += 7) if (back.has(Q.lab[i])) { lum += L[i]; q++ } for (const c of Q.list) if (some.has(c.id) && c.n > n * .0015 && !(c.n > n * .02 ? 0 : tight(c, .57, 1.8))) { let v = 0; each(Q, W, c, i => { v += L[i] }); if (Math.abs(v / c.n - lum / q) < .02) { some.delete(c.id); back.add(c.id) } } } }
  // 小块的黑（鼻子、扣子、黑眼珠）本来就是涂实的，线稿里也涂实，不要只剩一圈边。eye：其中一小团一小团的（不是粗线交叉的地方），「几笔」里也要有
  const dot = new Float32Array(n), eye = new Float32Array(n), core = slide(ink, W, H, 6, false); for (const c of Q.list) if (some.has(c.id) && c.n < n * .008) { let e = false; if (c.n < n * .006 && tight(c, .5, 2.5) && bright(L, W, H, c, .35) > .6) each(Q, W, c, i => { if (core[i]) e = true }); each(Q, W, c, i => { dot[i] = 1; if (e) eye[i] = 1 }) } iris(L, W, H, S, i => { dot[i] = eye[i] = 1 })
  // 黑背景、大块黑的边画成一条线；深色直接碰到很亮的地方、中间没有描线的（黑裤袜、黑头发碰到白背景），也补一条：主角的外形才不会断
  const full = new Float32Array(n), shade = new Float32Array(n), M = new Uint8Array(n), dim = among(Q.lab, back), lit = among(Q.lab, some), solid = dim.map((v, i) => v + lit[i]), In = slide(solid, W, H, 1, false), up = slide(L, W, H, 2, true)
  for (let i = 0; i < n; i++) { const bg = night && dim[i]; let v = bg && C[i] > .3 ? 0 : clamp((T[i] - .12) / .33); if (L[i] < .42) v = Math.max(v, clamp(((up[i] - L[i]) / Math.max(up[i], .25) - .55) / .15)); if (solid[i] && !In[i]) v = Math.max(v, .9); if (dot[i]) v = Math.max(v, .96); full[i] = G ? v * G[i] : v; M[i] = full[i] > .35 ? 1 : 0; if (bg) C[i] = 1 }
  // 太短的碎点不要
  const R = parts(M, W, H), keep = new Set(R.list.filter(c => Math.max(c.x1 - c.x0, c.y1 - c.y0) > S * .016).map(c => c.id)), A = slide(among(R.lab, keep), W, H, 1, true); for (let i = 0; i < n; i++) { full[i] *= A[i]; shade[i] = Math.max(full[i], lit[i] ? G ? G[i] : 1 : 0); if (G) eye[i] *= G[i] }
  let more = 0; for (let i = 0; i < n; i++) if (shade[i] - full[i] > .3) more++
  const body = plain(P, W, H, G); return { w: W, h: H, full, shade: more > n * .001 ? shade : null, few: pick(full, W, H, { dot: eye }), body, pack: pack({ w: W, h: H, full, body, L: C, dot, G }) }
}
// 不那么黑的眼珠（蓝的、棕的）：把细的线先抹掉，剩下一小团一小团。比四周暗很多、周围大半是亮的才算；太长、太大的不算
function iris(L, W, H, S, put) {
  const n = W * H, r = Math.round(S * .022), c = close(L, W, H, r), B = L.map((v, i) => (c[i] - v) / Math.max(c[i], .25) > .5 ? 1 : 0), Q = parts(open(B, W, H, 3).map(v => v > .5 ? 1 : 0), W, H), core = slide(B, W, H, 5, false)
  for (const q of Q.list) { const a = q.x1 - q.x0, b = q.y1 - q.y0; if (q.n < 170 || Math.max(a, b) > 2.2 * r || a > 2.4 * b || b > 2.8 * a || q.n < a * b * .5) continue
    let on = false; each(Q, W, q, i => { if (core[i]) on = true }); if (on && bright(L, W, H, q, .62) >= .5) each(Q, W, q, i => { if (B[i]) put(i) }) }
}
// 背景是一整片差不多的颜色：从四边（主人圈过的，从圈的那一道边）往里漫，漫不到的就是主角。背景花花的就返回 null（交给小网络去找）
function plain(P, W, H, G = null) {
  const n = W * H, seen = new Uint8Array(n), st = new Int32Array(n), B = []; let m = 0, area = n; const put = i => { if (!seen[i]) { seen[i] = 1; st[m++] = i } }
  if (G) { area = 0; for (let i = 0; i < n; i++) if (G[i] < .5) seen[i] = 1; else area++; for (let i = 0; i < n; i++) { if (seen[i]) continue; const x = i % W; if (!x || x === W - 1 || i < W || i >= n - W || seen[i - 1] || seen[i + 1] || seen[i - W] || seen[i + W]) B.push(i) } if (B.length < 20) return null } else { for (let x = 0; x < W; x++) B.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) B.push(y * W, y * W + W - 1) }
  const med = c => B.map(i => P[c * n + i]).sort((a, b) => a - b)[B.length >> 1], r0 = med(0), g0 = med(1), b0 = med(2), ok = i => Math.abs(P[i] - r0) + Math.abs(P[n + i] - g0) + Math.abs(P[2 * n + i] - b0) < .16, same = B.filter(ok).length / B.length; if (same < .8) return null
  for (const i of B) if (ok(i)) put(i); while (m) { const i = st[--m], x = i % W; if (x && ok(i - 1)) put(i - 1); if (x < W - 1 && ok(i + 1)) put(i + 1); if (i >= W && ok(i - W)) put(i - W); if (i < n - W && ok(i + W)) put(i + W) }
  const M = new Uint8Array(n); for (let i = 0; i < n; i++) M[i] = seen[i] ? 0 : 1; const Q = parts(M, W, H), big = Q.list[0]; if (!big || big.n < area * .03 || big.n > area * .92) return null; const o = among(Q.lab, new Set(Q.list.filter(c => c.n > big.n * .06).map(c => c.id))); let all = 0, thick = 0; for (const v of o) all += v
  for (const v of slide(o, W, H, Math.round(Math.max(W, H) * .006), false)) thick += v; return thick < all * .3 ? null : blur(o, W, H, .8)          // 线没有封口，漫进里面去了，只剩下一条条线：不算外形
}

// 黑白的漫画页：没有颜色，而且每一个像素不是很黑就是很白（黑白照片中间灰的多）；还要真的有一片片小点
function mono(d, w, h) {
  const n = w * h, st = Math.max(1, Math.floor(n / 60000)); let sat = 0, ends = 0, m = 0; for (let i = 0; i < n; i += st) { const a = d[i * 4], b = d[i * 4 + 1], c = d[i * 4 + 2]; sat += Math.max(a, b, c) - Math.min(a, b, c); if (b < 70 || b > 190) ends++; m++ } if (sat / m > 14 || ends / m < .72) return false
  // 小点多不多：一格 40 像素里，横着看、竖着看，黑白都来回跳得很勤（排线只有一个方向会）
  let busy = 0, all = 0; const B = 40, k = (x, y) => d[(y * w + x) * 4 + 1] > 128; for (let Y = 0; Y + B < h; Y += B) for (let X = 0; X + B < w; X += B) { let a = 0, b = 0; for (let q = 0; q < B; q += 4) for (let r = 0; r < B; r++) { if (k(X + r, Y + q) !== k(X + r + 1, Y + q)) a++; if (k(X + q, Y + r) !== k(X + q, Y + r + 1)) b++ } all++; const m = Math.min(a, b) / 10; if (m > 7) busy++ }
  return busy / Math.max(1, all) > .02
}
// 整页好几格：中间有一条直直的框线，横过（竖过）大半页，贴着它是空的（格子中间的白），再过去两边都有画（不然只是一格的外框）。这种没有「主角」，找外形只会找到一坨黑
function panels(I, w, h) {
  const line = (len, all, on) => { for (let l = Math.round(all * .12); l < all * .88; l++) { let from = 0, gap = 0; for (let i = 0; i < len; i++) { if (on(l, i) || on(l - 1, i) || on(l + 1, i)) gap = 0; else if (++gap > 3) from = i + 1; if (i - from > len * .55) { let a = 0, b = 0; for (let k = from; k <= i; k++) { a += on(l - 6, k); b += on(l + 6, k) } const some = (p, q) => { let n = 0, m = 0; for (let y = p; y < q; y += 5) for (let k = from; k <= i; k += 4) { m++; n += on(y, k) } return n > m * .012 }; if (Math.min(a, b) < (i - from) * .15 && some(0, l - 12) && some(l + 12, all)) return true; break } } } return false }
  return line(w, h, (y, x) => I[y * w + x] > .25) || line(h, w, (x, y) => I[y * w + x] > .25)
}
export function tone(rgba, w, h, { ring = null, most = ring ? 2.2e6 : 3.4e6 } = {}) {
  // 先放大：线才比网点长得多。整张不超过三百多万像素，手机才吃得消
  const k = Math.min(2.3, Math.sqrt(most / (w * h))), W = Math.round(w * k), H = Math.round(h * k), n = W * H, g0 = fit(rgba.subarray(1), w, h, [0, 0, w, h], W, H, 4, 1, 1 / 255), b = new Float32Array(n), G = inRing(ring, W, H); for (let i = 0; i < n; i++) b[i] = clamp((1 - g0[i] - .28) / .44)
  // 十四个方向，每个方向量一条短线：真的线，有一个方向几乎是满的；网点哪个方向都断断续续。已经够满的（.86）不用再量
  const R = new Float32Array(n), half = 8, N = 14; for (let q = 0; q < N; q++) { const a = Math.PI * q / N, dx = Math.cos(a), dy = Math.sin(a), at = new Map(); for (let t = -half; t <= half; t++) { const x = dx * t, y = dy * t, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0; for (const [i, j, v] of [[x0, y0, (1 - fx) * (1 - fy)], [x0 + 1, y0, fx * (1 - fy)], [x0, y0 + 1, (1 - fx) * fy], [x0 + 1, y0 + 1, fx * fy]]) if (v > .02) at.set(j * W + i, (at.get(j * W + i) || 0) + v) } const off = Int32Array.from(at.keys()), we = Float32Array.from(at.values()), m = off.length, sum = we.reduce((a, b) => a + b, 0)          // 同一个点只算一次
    for (let y = half + 1; y < H - half - 1; y++) for (let i = y * W + half + 1, e = y * W + W - half - 1; i < e; i++) { if (b[i] < .2 || R[i] > .86) continue; let v = 0; for (let j = 0; j < m; j++) v += b[i + off[j]] * we[j]; v /= sum; if (v > R[i]) R[i] = v } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (y <= half || x <= half || y >= H - half - 1 || x >= W - half - 1) R[y * W + x] = 1
  const S = slide(blur(b, W, H, 1.6), W, H, 1, false), K = slide(S.map(v => clamp((v - .82) / .1)), W, H, 2, true), full = new Float32Array(n), M = new Uint8Array(n); for (let i = 0; i < n; i++) { full[i] = b[i] * Math.max(clamp((R[i] - .74) / .12), K[i]) * (G ? G[i] : 1); M[i] = full[i] > .4 ? 1 : 0 }
  const P = parts(M, W, H), ok = new Set(), big = new Set(), side = Math.max(W, H); for (const c of P.list) { const l = Math.max(c.x1 - c.x0, c.y1 - c.y0); if (l > half * 1.7) ok.add(c.id); if (l > side * .05) big.add(c.id) } const near = set => slide(among(P.lab, set), W, H, 1, true), A = near(ok), B2 = near(big), few = new Float32Array(n)
  for (let i = 0; i < n; i++) { full[i] *= A[i]; few[i] = full[i] * B2[i] }
  // 换画风：缩到平常的大小再做；网点糊成灰，就是它的明暗
  const u = 1000 / side, w1 = Math.round(W * u), h1 = Math.round(H * u), f1 = fit(full, W, H, [0, 0, W, H], w1, h1), L = close(blur(fit(g0, W, H, [0, 0, W, H], w1, h1), w1, h1, 2.2), w1, h1, 5)
  return { w: W, h: H, full, shade: null, few: { a: few, w: W, h: H }, body: null, many: !ring && panels(f1, w1, h1), pack: pack({ w: w1, h: h1, full: f1.map(v => clamp(v * 1.6)), body: null, L, G: inRing(ring, w1, h1), page: true }) }
}
// 黑白的线稿：墨已经有了。白纸从四边往里漫，漫不到的就是外形
export const sketch = (I, w, h) => { const P = new Float32Array(3 * w * h); for (let i = 0; i < w * h; i++) P[i] = P[w * h + i] = P[2 * w * h + i] = 1 - I[i]; return { few: pick(I, w, h), body: plain(P, w, h) } }
// 换画风（style.js）要的那一包：线就是画家自己的，明暗是抹掉线以后的。page：整页漫画，头发里不要反白的细线
function pack({ w, h, full, body, L, dot = null, G = null, page = false }) {
  if (dot || G) { L = L.slice(); for (let i = 0; i < L.length; i++) if (dot && dot[i] || G && G[i] < .5) L[i] = 1 }          // 眼珠已经涂实了，不要当成暗的地方再上一遍
  return { W: w, H: h, L, M: body || G, body, own: full, dot: G && dot ? dot.map((v, i) => v * G[i]) : dot, page }
}
// 那一包里的线，描成一笔一笔的。真的要换画风了才描（后台叫一次），取线的时候不用等它
export function strokes(p) {
  const { W: w, H: h, own: full, body } = p
  const k = Math.max(1, Math.max(w, h) / 520), W = Math.round(w / k), H = Math.round(h / k), pl = { k: w / W, dx: (w / W - 1) / 2, dy: (h / H - 1) / 2 }, lines = join(trace(fit(full, w, h, [0, 0, w, h], W, H), W, H, { sigma: 1.1, weak: .08, hi: .22 }), { gap: 6 }).filter(s => s.len > 7).map(s => smooth(even(s, 1.3), 1.3))          // 缩小一半再描：粗线才不会描成两条
  const edge = body && rim(blur(body, w, h, 1.5), w, h).slice(0, 6).filter((r, i, A) => r.area > A[0].area * .06).map(r => { const p = []; for (let i = 0; i < r.p.length; i += 2) p.push(r.p[i], r.p[i + 1], .6); p.push(p[0], p[1], .6); return smooth(even({ ...stroke(p), ring: true }, 3), 1.6) })
  return { ...p, lines, edge, pl, pe: { k: 1, dx: 0, dy: 0 } }
}
