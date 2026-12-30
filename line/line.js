// 那条线、那张纸、那些剪下来的人：画布上的小工具
export const INK = '#1c368f', INKRGB = [28, 54, 143], PAPER = '#f4f6f3'
export const DPR = () => Math.min(3, devicePixelRatio || 1)
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v
export const lerp = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
export const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
export const out = t => 1 - Math.pow(1 - t, 3)
export const inn = t => t * t * t
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }

const cache = new Map(), waiting = new Set()        // waiting：还在路上的，每张记一个「不等了」
export function loadImg(name, again) {          // again：上次没等到，重新去要一次，不接着等那一次
  if (!again && cache.has(name)) return cache.get(name); const src = 'img/' + name + '.webp'
  const p = new Promise((res, rej) => {
    const i = new Image(), ac = again ? new AbortController() : null, no = () => { waiting.delete(stop); if (cache.get(name) === p) cache.delete(name); rej(new Error(name)) }, stop = () => { ac ? ac.abort() : i.src = ''; no() }
    waiting.add(stop); i.decoding = 'async'; i.onload = () => { waiting.delete(stop); (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)) }; i.onerror = no
    if (!again) i.src = src; else fetch(src, { cache: 'reload', signal: ac.signal }).then(q => q.ok ? q.blob() : Promise.reject()).then(b => { i.src = URL.createObjectURL(b) }).catch(no)
  })
  cache.set(name, p); return p
}
export const dropImg = name => cache.delete(name), stopImgs = () => { for (const f of [...waiting]) f() }          // 还没到的都不等了：路让出来，好重新要

// 缩小很多倍时一半一半地缩，细线才不会断
export function shrink(img, w, h) {
  w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h))
  let sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height, src = img
  while (sw > w * 2.2) { const nw = Math.round(sw / 2), nh = Math.round(sh / 2), c = canvas(nw, nh), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, nw, nh); src = c; sw = nw; sh = nh }
  const c = canvas(w, h), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, w, h); return c
}
export function tint(c, color) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; return c }
// 一张能挡住后面的小纸片：先铺身体（纸色），再铺墨
export function card(ink, body, w, h, paper = PAPER) {
  const c = tint(shrink(body, w, h), paper), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(shrink(ink, c.width, c.height), 0, 0); return c
}
// 手指点在谁身上：留一张很小的身体图来查
export function hitMask(c) {
  const w = 48, h = Math.max(6, Math.round(48 * c.height / c.width)), s = canvas(w, h), g = s.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, w, h)
  const d = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 70 ? 1 : 0; return { w, h, m }
}

// 有一点手抖的线。len 是一整圈的长度，首尾接得上；dips 是重的人把线压下去一点
export function wobble(len, amp = 1, seed = 7, dips = []) {
  const r = rng(seed), T = [[620, 1.5], [390, 1.0], [170, .62], [74, .34], [31, .2], [17, .13]].map(([l, a]) => ({ k: Math.max(1, Math.round(len / l)) * Math.PI * 2 / len, a: a * amp, p: r() * 6.283 }))
  return x => { let y = 0; for (const t of T) y += Math.sin(x * t.k + t.p) * t.a; for (const d of dips) { let u = x - d.x; if (u > len / 2) u -= len; if (u < -len / 2) u += len; if (Math.abs(u) < d.s * 3) y += d.a * Math.exp(-u * u / (2 * d.s * d.s)) } return y }
}
// 圆珠笔画一条线：粗细会变，偶尔断一丝墨
export function penLine(g, x0, x1, y, w = 2.3, color = INK, seed = 3) {
  const r = rng(seed + Math.round(x0)); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = color
  let lw = w
  for (let x = x0; x < x1; x += 9) { lw = lerp(lw, w * (.84 + r() * .34), .5); g.lineWidth = lw; g.beginPath(); g.moveTo(x, y(x)); for (let i = 1.5; i <= 9.5; i += 2) g.lineTo(x + i, y(x + i)); g.stroke() }
  g.save(); g.globalCompositeOperation = 'destination-out'
  for (let x = x0 + r() * 60; x < x1; x += 26 + r() * 130) { const L = 4 + r() * 22, o = (r() - .5) * w * .55; g.globalAlpha = .25 + r() * .5; g.lineWidth = w * (.16 + r() * .22); g.beginPath(); g.moveTo(x, y(x) + o); for (let i = 3; i < L; i += 3) g.lineTo(x + i, y(x + i) + o); g.stroke() }
  g.restore()
  for (let x = x0 + 80 + r() * 400; x < x1; x += 340 + r() * 700) { g.fillStyle = color; g.beginPath(); g.ellipse(x, y(x) + .3, w * .8, w * .62, .4, 0, 7); g.fill() }
}
// 路上那条线是现画的：镜头远近怎么变，都是一支圆珠笔的粗细。
// 每一小格的粗细、断墨由格子的号码决定，所以推着走的时候纹路跟着纸走
const H1 = n => { let t = Math.imul(n ^ 0x9E3779B9, 0x85ebca6b); t ^= t >>> 13; t = Math.imul(t, 0xc2b2ae35); return ((t ^ t >>> 16) >>> 0) / 4294967296 }
export function inkLine(g, { x0, x1, toU, toX, y, w, wrap, cell = 13, color = INK }) {
  const n = Math.max(1, Math.round(wrap / cell)), id = i => ((i % n) + n) % n, i0 = Math.floor(toU(x0) / cell) - 1, i1 = Math.ceil(toU(x1) / cell)
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = color; g.fillStyle = color
  const px = Math.abs(toX(cell) - toX(0)), m = Math.max(2, Math.ceil(px / 3)); let was = w
  for (let i = i0; i <= i1; i++) {
    const a = toX(i * cell), b = Math.min(x1, a + px); if (b <= a) break; const lw = was = (was + w * (.84 + H1(id(i)) * .34)) / 2
    g.lineWidth = lw; g.beginPath(); g.moveTo(a, y(a)); for (let k = 1; k <= m; k++) { const x = a + (b - a) * k / m; g.lineTo(x, y(x)) } g.stroke()
  }
  g.save(); g.strokeStyle = PAPER
  for (let i = i0; i <= i1; i++) { const h = H1(id(i) * 7 + 3); if (h > .3) continue; const a = toX(i * cell) + h * px, L = Math.min(x1 - a, 4 + H1(id(i) * 11 + 1) * 15), o = (H1(id(i) * 5 + 2) - .5) * w * .5; if (L < 3) continue
    g.globalAlpha = .3 + h * 1.2; g.lineWidth = w * (.16 + h * .5); g.beginPath(); g.moveTo(a, y(a) + o); g.lineTo(a + L / 2, y(a + L / 2) + o); g.lineTo(a + L, y(a + L) + o); g.stroke() }
  g.restore()
  for (let i = i0; i <= i1; i++) if (H1(id(i) * 13 + 5) < .017) { const a = toX(i * cell); if (a > x0 && a < x1) { g.beginPath(); g.ellipse(a, y(a) + .3, w * .78, w * .6, .4, 0, 7); g.fill() } }
}
// 远处的一小道坡：一笔弧，两头收细
export function hill(g, cx, y, half, drop, w, a) {
  g.strokeStyle = INK; g.lineCap = 'round'; g.globalAlpha = a; const N = 26, f = t => y + drop * t * t + Math.sin(t * 5.1) * drop * .06
  for (let i = 0; i < N; i++) { const t0 = i / N * 2 - 1, t1 = (i + 1) / N * 2 - 1, m = (t0 + t1) / 2; g.lineWidth = Math.max(.25, w * (1 - m * m * .82)); g.beginPath(); g.moveTo(cx + t0 * half, f(t0)); g.lineTo(cx + t1 * half, f(t1)); g.stroke() }
  g.globalAlpha = 1
}
// 纸：一点点灰的纤维，铺在画的下面，不碰墨。跟着手走，空白的地方也看得出纸在动
export function paperTile(dpr) {
  const S = 360, c = canvas(S * dpr, S * dpr), g = c.getContext('2d'), r = rng(41); g.scale(dpr, dpr)
  for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, a = r() * 6.3, L = 3 + r() * 9; g.strokeStyle = 'rgba(70,86,96,' + (.035 + r() * .045) + ')'; g.lineWidth = .5 + r() * .4; for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * L * .5 + r() * 2, y + oy + Math.sin(a) * L * .5 - 1, x + ox + Math.cos(a) * L, y + oy + Math.sin(a) * L); g.stroke() } }
  for (let i = 0; i < 130; i++) { g.fillStyle = 'rgba(60,76,90,' + (.03 + r() * .06) + ')'; g.fillRect(r() * S, r() * S, .7, .7) }
  return c
}
export function crease(g, x, y0, y1, k = 1) {
  const a = g.createLinearGradient(x - 30, 0, x + 34, 0)
  a.addColorStop(0, 'rgba(72,92,98,0)'); a.addColorStop(.42, 'rgba(72,92,98,' + .06 * k + ')'); a.addColorStop(.466, 'rgba(60,80,88,' + .15 * k + ')'); a.addColorStop(.478, 'rgba(255,255,255,' + .62 * k + ')'); a.addColorStop(.52, 'rgba(255,255,255,' + .3 * k + ')'); a.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = a; g.fillRect(x - 30, y0, 64, y1 - y0)
}

// 主人自己画的：找出“里面”，填上纸色，它就能站在别人前面
export function bodyOf(src) {
  const k = Math.min(1, 200 / Math.max(src.width, src.height)), w = Math.max(3, Math.round(src.width * k)), h = Math.max(3, Math.round(src.height * k)), P = 5, W = w + P * 2, H = h + P * 2
  const s = canvas(W, H), g = s.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(src, P, P, w, h)
  const im = g.getImageData(0, 0, W, H), d = im.data, a = new Uint8Array(W * H), b = new Uint8Array(W * H), R = 3
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 40 ? 1 : 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a[y * W + x]) for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { if (i * i + j * j > R * R + 1) continue; const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < W && Y < H) b[Y * W + X] = 1 }
  const st = [0], out = new Uint8Array(W * H); out[0] = 1; while (st.length) { const i = st.pop(), x = i % W, y = i / W | 0; for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!out[j] && !b[j]) { out[j] = 1; st.push(j) } } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 255; for (let j = -R; j <= R && v; j++) for (let i = -R; i <= R; i++) { const X = x + i, Y = y + j; if (i * i + j * j <= R * R + 1 && (X < 0 || Y < 0 || X >= W || Y >= H || out[Y * W + X])) { v = 0; break } } const i = (y * W + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = v }
  g.putImageData(im, 0, 0); const o = canvas(src.width, src.height), q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(s, P, P, w, h, 0, 0, o.width, o.height); return o
}
// 左右翻过来
export function flip(img) { const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, c = canvas(w, h), g = c.getContext('2d'); g.translate(w, 0); g.scale(-1, 1); g.drawImage(img, 0, 0); return c }
