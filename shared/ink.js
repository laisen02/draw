// 照片 → 墨线。只做三件事：把纸提亮、去掉阴影、留下墨。绝不修顺主人的线。
// 用法：const {canvas, color, box, quality} = inkFromImage(source, {rect})
// source: HTMLImageElement | ImageBitmap | HTMLCanvasElement；rect: {x,y,w,h}（源图像素，可省略）

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)
// 页面里用普通画布；在后台（photo-worker.js）没有页面，用 OffscreenCanvas。都放在内存里，不放显卡：这里要一直读像素
export const mk = (w, h) => { w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
export const pen2d = c => c.getContext('2d', { willReadFrequently: true })

function toCanvas(src, rect, maxSide) {
  const sw = src.naturalWidth || src.videoWidth || src.width
  const sh = src.naturalHeight || src.videoHeight || src.height
  const r = rect || { x: 0, y: 0, w: sw, h: sh }
  const k = Math.min(1, maxSide / Math.max(r.w, r.h))
  const c = mk(r.w * k, r.h * k), g = pen2d(c)
  g.imageSmoothingQuality = 'high'
  g.drawImage(src, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height)
  return c
}

// 估计“如果没有墨，这里的纸有多亮”：分格取较亮的值，再平滑放大
function paperMap(L, w, h, cell) {
  const gw = Math.max(2, Math.ceil(w / cell)), gh = Math.max(2, Math.ceil(h / cell))
  let g = new Float32Array(gw * gh)
  const hist = new Uint16Array(256)
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    hist.fill(0); let n = 0
    const x0 = Math.floor(gx * w / gw), x1 = Math.floor((gx + 1) * w / gw), y0 = Math.floor(gy * h / gh), y1 = Math.floor((gy + 1) * h / gh)
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { hist[L[y * w + x]]++; n++ }
    let acc = 0, v = 255; const target = n * 0.12           // 取第 88 百分位，避开高光噪点
    for (; v > 0; v--) { acc += hist[v]; if (acc >= target) break }
    g[gy * gw + gx] = v
  }
  { // 涂满的一大块：从最亮的格子往外走，一格一格慢慢变暗的是光，一下子暗掉一半的是墨。墨下面的纸，用走过来的那一格的亮度
    const K = gw * gh, ord = [...g.keys()].sort((x, y) => g[y] - g[x]), P = new Float32Array(K), seen = new Uint8Array(K), Q = []; const push = (i, v) => { let l = 0, r = Q.length; while (l < r) { const m = l + r >> 1; Q[m][1] < v ? l = m + 1 : r = m } Q.splice(l, 0, [i, v]) }
    push(ord[K * .02 | 0], g[ord[K * .02 | 0]]); while (Q.length) { const [i, v] = Q.pop(); if (seen[i]) continue; seen[i] = 1; P[i] = v; const x = i % gw, y = (i - x) / gw; for (const [X, Y] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (X >= 0 && Y >= 0 && X < gw && Y < gh) { const j = Y * gw + X; if (!seen[j]) push(j, g[j] < v * .55 ? v * .995 : g[j]) } } g = P }
  // 涂得很黑的格子会偏暗：用邻居里较亮的值补上（灰度闭运算），再平滑
  const pass = (src, r, sign) => { // 先横着，再竖着
    let s = src; for (const [n, m, a, b] of [[gw, gh, 1, gw], [gh, gw, gw, 1]]) { const o = new Float32Array(src.length); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { let v = -Infinity; const e = Math.min(n - 1, i + r) * a + j * b; for (let k = Math.max(0, i - r) * a + j * b; k <= e; k += a) { const t = s[k] * sign; if (t > v) v = t } o[j * b + i * a] = v * sign } s = o } return s
  }
  g = pass(pass(g, 3, 1), 3, -1)
  const blur = (src, r) => {
    const o = new Float32Array(src.length)
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      let s = 0, n = 0
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const xx = x + dx, yy = y + dy
        if (xx >= 0 && yy >= 0 && xx < gw && yy < gh) { s += src[yy * gw + xx]; n++ }
      }
      o[y * gw + x] = s / n
    }
    return o
  }
  g = blur(blur(g, 1), 1)
  // 一行一行地给：out 里是这一行每个像素的纸有多亮。左右的位置只算一次
  const IX = new Int32Array(w), AX = new Float64Array(w)
  for (let x = 0; x < w; x++) { const fx = clamp((x + 0.5) * gw / w - 0.5, 0, gw - 1.001); IX[x] = fx | 0; AX[x] = fx - IX[x] }
  return (y, out) => {
    const fy = clamp((y + 0.5) * gh / h - 0.5, 0, gh - 1.001), iy = fy | 0, ay = fy - iy, r0 = iy * gw, r1 = r0 + gw
    for (let x = 0; x < w; x++) { const i = IX[x], ax = AX[x]; out[x] = (g[r0 + i] * (1 - ax) + g[r0 + i + 1] * ax) * (1 - ay) + (g[r1 + i] * (1 - ax) + g[r1 + i + 1] * ax) * ay }
  }
}

export function inkFromImage(source, opt = {}) {
  const c = toCanvas(source, opt.rect, opt.maxSide || 1400), w = c.width, h = c.height, g = pen2d(c), im = g.getImageData(0, 0, w, h), p = im.data
  const { a, rgb, ...rest } = inkOf(p, w, h, opt); for (let j = 0, i = 0; j < a.length; j++, i += 4) { p[i] = rgb[0]; p[i + 1] = rgb[1]; p[i + 2] = rgb[2]; p[i + 3] = a[j] }
  g.putImageData(im, 0, 0); return { canvas: c, ...rest }
}

// 纸上两种算法差几倍：每隔 97 个像素看一个，只用较亮的一半，取中间的
function evenOf(p) {
  const n = Math.ceil(p.length / 388), U = new Float64Array(n), V = new Float64Array(n); for (let j = 0, i = 0; j < n; j++, i += 388) { U[j] = p[i] * 0.5 + p[i + 1] * 0.4 + p[i + 2] * 0.1; V[j] = p[i + 1] * 0.7 + p[i + 2] * 0.3 }
  const half = Math.max(1, n >> 1), cut = U.slice().sort()[n - half]; let more = 0; for (let j = 0; j < n; j++) if (U[j] > cut) more++
  const q = new Float64Array(half); let k = 0, same = half - more; for (let j = 0; j < n; j++) if (U[j] > cut || U[j] === cut && same-- > 0) q[k++] = U[j] / Math.max(1, V[j])
  q.sort(); return clamp(q[half >> 1] || 1, 0.7, 2.2)
}
// 只算数，不碰画布。p：照片的像素（r g b a）→ a：每个像素的墨有多浓，0–255；rgb：墨的颜色
export function inkOf(p, w, h, opt = {}) {
  const N = w * h, L = new Uint8Array(N)
  // 圆珠笔蓝在红色通道里最黑，黑笔三个通道都黑：偏重红、绿
  // 红笔在红色通道里几乎看不见，要看绿、蓝：两种都算，取更黑的那个（按纸的颜色先对齐，灯光偏黄也不会错）
  const even = evenOf(p)
  for (let i = 0, j = 0; j < N; i += 4, j++) { const g = p[i + 1], b = p[i + 2], u = p[i] * 0.5 + g * 0.4 + b * 0.1, v = (g * 0.7 + b * 0.3) * even * 1.04, t = (u < v ? u : v) + 0.5 | 0; L[j] = t > 255 ? 255 : t }
  const paper = paperMap(L, w, h, Math.max(14, Math.round(Math.max(w, h) / 48))), row = new Float64Array(w)
  const C = new Float32Array(N)
  let dark = 0
  for (let y = 0, j = 0; y < h; y++) { paper(y, row); for (let x = 0; x < w; x++, j++) {
    let b = row[x]; if (b < 60) { dark++; if (b < 24) b = 24 }
    const v = 1 - L[j] / b; C[j] = v < 0 ? 0 : v
  } }
  // 噪声大小：看“几乎是白纸”的像素的起伏，光线越暗门槛越高
  const hist = new Uint32Array(400)
  for (let i = 0; i < C.length; i += 3) hist[Math.min(399, (C[i] * 400) | 0)]++
  const tot = hist.reduce((a, b) => a + b, 0)
  let acc = 0, p50 = 0, p75 = 0
  for (let i = 0; i < 400; i++) { acc += hist[i]; if (!p50 && acc >= tot * 0.5) p50 = i / 400; if (!p75 && acc >= tot * 0.75) { p75 = i / 400; break } }
  const noise = Math.max(0.01, p75 - p50)
  const lo = clamp(p50 + noise * 2.4, 0.085, 0.28), hi = clamp(lo + 0.40, 0.46, 0.66)
  // 墨的颜色：取最确定是墨的像素平均（保留主人笔的真实颜色）
  let r = 0, gg = 0, bb = 0, n = 0
  const A = new Float32Array(N), D = new Int32Array(N); let dn = 0, dm = 0       // D：够黑的那些像素，前 dm 个
  // 浅的排线也要留：低处用较平的曲线
  for (let j = 0; j < N; j++) { const c = C[j]; if (c > lo) { const t = Math.min(1, (c - lo) / (hi - lo)); A[j] = t * (0.55 + 0.45 * t); if (A[j] > 0.5) D[dm++] = j } }
  if (opt.edges !== false) dropTableEdges(A, w, h)
  // 只用最黑的那一批像素取色，细线边缘混了纸色，不算
  const dh = new Uint32Array(200)
  for (let k = 0; k < dm; k++) { const j = D[k]; if (A[j] > 0.5) { dh[Math.min(199, (C[j] * 200) | 0)]++; dn++ } }
  let cut = 199, ac = 0; for (; cut > 0; cut--) { ac += dh[cut]; if (ac > dn * 0.12) break }
  for (let k = 0; k < dm; k++) { const j = D[k], i = j * 4; if (!(A[j] > 0.5 && C[j] * 200 >= cut)) continue; r += p[i]; gg += p[i + 1]; bb += p[i + 2]; n++ }
  let col = n ? [r / n, gg / n, bb / n] : [40, 60, 150]
  // 灯光偏黄时把颜色往中性拉一点（用纸的颜色做白平衡）
  let pr = 0, pg = 0, pb = 0, pn = 0
  for (let j = 0; j < C.length; j += 7) if (C[j] < p50 + noise) { const i = j * 4; pr += p[i]; pg += p[i + 1]; pb += p[i + 2]; pn++ }
  if (pn) { pr /= pn; pg /= pn; pb /= pn; const m = Math.max(pr, pg, pb); col = [col[0] * m / pr, col[1] * m / pg, col[2] * m / pb].map(v => clamp(v * 230 / m, 0, 200)) }
  // 去掉小于几个像素的孤立噪点
  const keep = despeckle(A, w, h, opt.minBlob ?? Math.max(6, Math.round(w * h / 90000)))
  const a = new Uint8Array(N); let x0 = w, y0 = h, x1 = 0, y1 = 0, inkSum = 0
  for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j++) {
    if (!keep[j]) continue
    a[j] = A[j] * 255 + 0.5 | 0
    if (A[j] > 0.3) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; inkSum++ }
  }
  const cover = inkSum / (w * h)
  const quality = dark > w * h * 0.35 ? 'too-dark' : cover < 0.0008 ? 'no-ink' : cover > 0.45 ? 'too-much' : 'ok'
  return { a, rgb: Uint8ClampedArray.from(col), color: col.map(Math.round), box: inkSum ? { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } : null, quality, debug: { lo, hi, noise, cover } }
}

// 照片边上的桌面、书脊阴影：贴着边、又大又实心的黑块，去掉
function dropTableEdges(A, w, h) {
  const seen = new Uint8Array(w * h), st = new Int32Array(w * h), big = w * h * 0.004
  const run = s => {
    let top = 0; st[top++] = s; seen[s] = 1; const mem = []; let x0 = w, x1 = 0, y0 = h, y1 = 0
    while (top) {
      const j = st[--top]; mem.push(j); const x = j % w, y = (j / w) | 0
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y
      if (x > 0 && !seen[j - 1] && A[j - 1] > 0.3) { seen[j - 1] = 1; st[top++] = j - 1 }
      if (x < w - 1 && !seen[j + 1] && A[j + 1] > 0.3) { seen[j + 1] = 1; st[top++] = j + 1 }
      if (y > 0 && !seen[j - w] && A[j - w] > 0.3) { seen[j - w] = 1; st[top++] = j - w }
      if (y < h - 1 && !seen[j + w] && A[j + w] > 0.3) { seen[j + w] = 1; st[top++] = j + w }
    }
    const area = (x1 - x0 + 1) * (y1 - y0 + 1)
    if (mem.length > big && mem.length / area > 0.33) for (const j of mem) A[j] = 0
  }
  for (let x = 0; x < w; x++) for (const s of [x, (h - 1) * w + x]) if (A[s] > 0.3 && !seen[s]) run(s)
  for (let y = 0; y < h; y++) for (const s of [y * w, y * w + w - 1]) if (A[s] > 0.3 && !seen[s]) run(s)
}

function despeckle(A, w, h, minBlob) {
  const N = w * h, seen = new Uint8Array(N), keep = new Uint8Array(N), q = new Int32Array(N)       // q：这一块的像素，一边找一边排队
  for (let s = 0; s < N; s++) {
    if (A[s] < 0.1 || seen[s]) continue
    let n = 1, peak = 0; q[0] = s; seen[s] = 1
    for (let i = 0; i < n; i++) {
      const j = q[i], x = j % w, l = x > 0 ? -1 : 0, r = x < w - 1 ? 1 : 0; if (A[j] > peak) peak = A[j]
      for (let k0 = j >= w ? j - w : j, k1 = j + w < N ? j + w : j; k0 <= k1; k0 += w) for (let k = k0 + l; k <= k0 + r; k++) if (!seen[k] && A[k] >= 0.1) { seen[k] = 1; q[n++] = k }
    }
    if ((n >= minBlob && peak > 0.42) || (n >= minBlob * 5 && peak > 0.2)) for (let i = 0; i < n; i++) keep[q[i]] = 1
  }
  // 线边缘的半透明像素跟着邻居走
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const j = y * w + x
    if (!keep[j] && A[j] > 0 && A[j] < 0.1 && (keep[j - 1] || keep[j + 1] || keep[j - w] || keep[j + w])) keep[j] = 2
  }
  return keep
}

// 裁掉四周空白，返回新的画布
export function trimInk(res, pad = 0.04) {
  if (!res.box) return res.canvas
  const b = res.box, m = Math.round(Math.max(b.w, b.h) * pad) + 2
  const x = Math.max(0, b.x - m), y = Math.max(0, b.y - m), w = Math.min(res.canvas.width - x, b.w + 2 * m), h = Math.min(res.canvas.height - y, b.h + 2 * m)
  const c = mk(w, h)
  c.getContext('2d').drawImage(res.canvas, x, y, w, h, 0, 0, w, h)
  return c
}
