// 照片里主人画的那一半（shared/page.js 剪好的），找到它该接在哪里。只会整张变大变小、挪位置，绝不弯他的线。
// 这里的画布都是“切口在左边”的方向（左手的先翻过来再进来）
export const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }
export const flip = s => { const c = mk(s.width, s.height), g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); return c }
export function alphaOf(canvas, max = 400) {
  const q = Math.min(1, max / Math.max(canvas.width, canvas.height)), c = mk(canvas.width * q, canvas.height * q), w = c.width, h = c.height, g = c.getContext('2d', { willReadFrequently: true })
  g.imageSmoothingQuality = 'high'; g.drawImage(canvas, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; return { a, w, h, q }
}
// 连在一起的一笔一笔
export function parts(a, w, h, th) {
  const lab = new Int32Array(w * h), L = [null], st = []
  for (let s = 0; s < a.length; s++) {
    if (a[s] < th || lab[s]) continue; const c = { n: 0, k: 0, l: w, r: 0, t: h, b: 0, m: 0 }, id = L.length; L.push(c); lab[s] = id; st.push(s)
    while (st.length) { const j = st.pop(), x = j % w, y = (j / w) | 0; c.n += a[j] / 255; c.k++; if (a[j] > c.m) c.m = a[j]; if (x < c.l) c.l = x; if (x > c.r) c.r = x; if (y < c.t) c.t = y; if (y > c.b) c.b = y
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const k = Y * w + X; if (!lab[k] && a[k] >= th) { lab[k] = id; st.push(k) } } }
  }
  return { lab, L }
}

// ---------- 接在哪里 ----------
// 他的线从左边哪几处开始
function startsOf(a, w, h) {
  let x0 = w; for (let x = 0; x < w && x0 === w; x++) for (let y = 0; y < h; y++) if (a[y * w + x] > 90) { x0 = x; break }
  const sw = Math.max(4, Math.round(h * .085)), W = Math.min(w - x0, sw), s = new Uint8Array(W * h); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) s[y * W + x] = a[y * w + x + x0]
  const { lab, L } = parts(s, W, h, 90), out = []; L.forEach((c, id) => { if (!c || c.l > W * .75 || c.k < 3) return; let m = 0, n = 0, t = h, b = 0; for (let y = c.t; y <= c.b; y++) for (let x = c.l; x <= Math.min(W - 1, c.l + 3); x++) if (lab[y * W + x] === id) { m += y; n++; if (y < t) t = y; if (y > b) b = y } if (b - t > h * .05) out.push({ x: x0 + c.l, y: t + h * .008 }, { x: x0 + c.l, y: b - h * .008 }); else out.push({ x: x0 + c.l, y: m / n }) }); return { x0, list: out }
}
// 他画的断口对老画的断口，脚对脚。找一个大小、一个高低，让对上的最多
// st 老画断口的高度（从脚往上量，负数）；top 本来那半有多高（负数）；返回 s（一个画布像素等于多少老画像素）、x、y（左上角，相对切口和脚）
export function joinHalf(canvas, foot, st, top) {
  const { a, w, h, q } = alphaOf(canvas, 420), { x0, list } = startsOf(a, w, h), H = -top, fy = foot == null ? h - 1 : foot * q, own = list.map(p => ({ ...p, y: p.y - fy }))
  let ty = 0; for (let i = 0; i < a.length; i++) if (a[i] > 90) { ty = (i / w) | 0; break } const s0 = H / Math.max(8, fy - ty)
  const old = st.map(y => ({ y })), wf = foot == null ? .7 : 1.4, sig = H * .035, C = [[s0, 0]]
  for (const s of [1, .9, 1.1, .8, 1.25]) for (const o of old) for (const p of own) C.push([s0 * s, o.y - p.y * s0 * s])
  for (const o of old) for (const p of own) { if (p.y < -h * .06) C.push([o.y / p.y, 0]); for (const o2 of old) for (const p2 of own) if (o2.y > o.y && p2.y - p.y > h * .06) { const s = (o2.y - o.y) / (p2.y - p.y); C.push([s, o.y - s * p.y]) } }
  let best = null; for (const [s, t] of C) { const k = Math.log(s / s0) / Math.log(1.3); if (!(Math.abs(k) < 2.1)) continue; let v = wf * Math.exp(-((t / sig / 1.6) ** 2)) - 2.2 * k * k - .5 * (t / H / .09) ** 2, m = []; for (const [i, o] of old.entries()) { let d = 1e9, b = null; for (const p of own) { const e = Math.abs(p.y * s + t - o.y); if (e < d) { d = e; b = p } } const g = Math.exp(-((d / sig) ** 2)); v += i ? g : g * 1.6; if (g > .3) m.push(b) } if (!best || v > best.v + 1e-6) best = { v, s, t, m } }
  const xs = best.m.map(p => p.x).sort((p, r) => p - r), jx = xs.length ? xs[xs.length >> 1] : x0, S = best.s * q
  return { s: S, x: -Math.min(jx, x0 + h * .05) / q * S, y: best.t - fy / q * S, hits: best.m.length, k: best.s / s0 }
}

// 自己画过的那位，从哪里切：正中间，和那条线上站着的那位同一刀（app/home/main.js 的 half）。正中间一条线都没有，才在旁边另找靠中间、线少的地方
export function cutOf(canvas) {
  const { a, w, h, q } = alphaOf(canvas, 420), rows = x => { const R = []; for (let y = 0; y < h; y++) if (a[y * w + x] > 90) { const l = R[R.length - 1]; if (l && y - l[1] < 3) l[1] = y + 1; else R.push([y, y + 1]) } return R }
  const c = Math.round(canvas.width / 2), M = rows(Math.min(w - 1, Math.round(c * q)) - 1); if (M.length) return { cut: c, st: M.map(r => r.map(v => Math.round(v / q))) }
  let best = [1e9, w >> 1, []]
  for (let x = Math.round(w * .36); x < w * .64; x++) { const R = rows(x), t = R.reduce((s, r) => s + r[1] - r[0], 0) / h, v = (R.length ? R.length === 1 ? .9 : Math.max(0, R.length - 3) * .5 : 9) + t * 7 + Math.abs(x / w - .5) * 3; if (v < best[0]) best = [v, x, R] }
  return { cut: Math.round(best[1] / q), st: best[2].map(r => r.map(v => Math.round(v / q))) }
}
// 围起来的地方填成纸色，后面的线不会穿过他。切口那一边当成有一道墙
export function bodyOf(canvas, wallLeft = true) {
  const { a, w, h } = alphaOf(canvas, 260), W = w + 4, H = h + 4, wall = new Uint8Array(W * H); let t = h, b = 0
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x] > 36) { if (x < w * .06) { t = Math.min(t, y); b = Math.max(b, y) } for (let j = 0; j <= 2; j++) for (let i = 0; i <= 2; i++) wall[(y + 1 + j) * W + x + 1 + i] = 1 }
  if (wallLeft) for (let y = t; y <= b; y++) wall[(y + 2) * W + 1] = wall[(y + 2) * W + 2] = 1
  const out = new Uint8Array(W * H), st = [0]; out[0] = 1; while (st.length) { const j = st.pop(), x = j % W, y = (j / W) | 0; for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const k = Y * W + X; if (!out[k] && !wall[k]) { out[k] = 1; st.push(k) } } }
  const c = mk(w, h), g = c.getContext('2d'), im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = (y + 2) * W + x + 2, i = (y * w + x) * 4; im.data[i] = 244; im.data[i + 1] = 246; im.data[i + 2] = 243; let v = out[j] ? 0 : 255; if (v && wall[j]) for (let p = -2; p <= 2 && v; p++) for (let r = -2; r <= 2; r++) if (out[j + p * W + r]) { v = 0; break } im.data[i + 3] = v }
  g.putImageData(im, 0, 0); return c
}
