// 页面这一头：把照片缩小交给 see.js 去看（在另一条线程，不卡手），再把结果画出来。不上传
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }

function shrink(src, r, w, h) { // 一半一半地缩，避免闪点。r：只要这一块（像素）
  let c = src, q = r, cw = r.w, ch = r.h
  while (cw > w * 2.2) { cw /= 2; ch /= 2; const n = make(cw, ch), g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, q.x, q.y, q.w, q.h, 0, 0, n.width, n.height); c = n; q = { x: 0, y: 0, w: n.width, h: n.height } }
  const n = make(w, h), g = n.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, q.x, q.y, q.w, q.h, 0, 0, n.width, n.height); return n
}

/* ---- 手指松开的地方附近，有没有一条能坐的边 ---- */
export function glance(photo) { const k = 250 / Math.max(photo.width, photo.height), c = shrink(photo, { x: 0, y: 0, w: photo.width, h: photo.height }, photo.width * k, photo.height * k), W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data, L = new Float32Array(W * H); for (let i = 0, j = 0; j < L.length; i += 4, j++) L[j] = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255; return { W, H, L } }
export function edge({ W, H, L }, u, v) { // 返回应该挪多少（照片高度的比例），没有就返回 null
  const x = Math.round(u * W), y = Math.round(v * H), span = Math.round(W * 0.055); let best = 0, dy = null
  for (let d = -Math.round(W * 0.018); d <= span; d++) {
    const yy = y + d; if (yy < 3 || yy > H - 4) continue; let g = 0, n = 0
    for (let xx = x - 4; xx <= x + 4; xx++) if (xx >= 0 && xx < W) { g += (L[(yy + 1) * W + xx] + L[(yy + 2) * W + xx] - L[(yy - 1) * W + xx] - L[(yy - 2) * W + xx]) / 2; n++ }
    const s = Math.abs(g / (n || 1)) * (1 - 0.5 * Math.abs(d) / span); if (s > best) { best = s; dy = d }
  }
  return best > 0.055 ? dy / H : null
}

/* ---- 圈 ---- */
export function tidyLoop(P) { // 手画的圈：点排匀，抖的地方顺一点，头尾接上
  const L = [0]; for (let i = 1; i <= P.length; i++) { const a = P[i - 1], b = P[i % P.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])) } const T = L[P.length], n = 96, Q = []; let k = 0
  for (let i = 0; i < n; i++) { const t = T * i / n; while (L[k + 1] < t) k++; const a = P[k], b = P[(k + 1) % P.length], f = (t - L[k]) / (L[k + 1] - L[k] || 1); Q.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]) }
  let R = Q; for (let r = 0; r < 3; r++) R = R.map((_, i) => [0, 1].map(c => (R[(i + n - 2) % n][c] + 2 * R[(i + n - 1) % n][c] + 3 * R[i][c] + 2 * R[(i + 1) % n][c] + R[(i + 2) % n][c]) / 9)); return R
}
export const areaOf = P => Math.abs(P.reduce((s, [x, y], i) => { const [a, b] = P[(i + 1) % P.length]; return s + x * b - a * y }, 0)) / 2
export function trace(g, P, sx, sy, ox = 0, oy = 0) { const n = P.length, q = i => [(P[i % n][0] - ox) * sx, (P[i % n][1] - oy) * sy]; g.beginPath(); const [a, b] = [q(0), q(1)]; g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); for (let i = 1; i <= n; i++) { const c = q(i), d = q(i + 1); g.quadraticCurveTo(c[0], c[1], (c[0] + d[0]) / 2, (c[1] + d[1]) / 2) } g.closePath() }
export function region(P, more = 0.2) { let x0 = 1, y0 = 1, x1 = 0, y1 = 0; for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } const ex = (x1 - x0) * more, ey = (y1 - y0) * more; x0 = Math.max(0, x0 - ex); y0 = Math.max(0, y0 - ey); x1 = Math.min(1, x1 + ex); y1 = Math.min(1, y1 + ey); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } }
export function scissors(photo, P, q) { const c = make(q.w * photo.width, q.h * photo.height), g = c.getContext('2d'); trace(g, P, photo.width, photo.height, q.x, q.y); g.clip(); g.drawImage(photo, -q.x * photo.width, -q.y * photo.height); return c } // 沿着圈剪下来

/* ---- 黑、灰、白 ---- */
let worker = null, dead = false, no = 0; const wait = new Map()
function send(q) {
  if (!worker && !dead) try { worker = new Worker(new URL('./see-worker.js', import.meta.url), { type: 'module' }); worker.onmessage = e => { const f = wait.get(e.data.id); wait.delete(e.data.id); f?.(e.data) }; worker.onerror = () => { dead = true; worker = null; for (const f of wait.values()) f({ error: 'worker' }); wait.clear() } } catch { dead = true }
  if (dead) return here(q); return new Promise(r => { const id = ++no; wait.set(id, m => r(m.error ? here(q) : m)); worker.postMessage({ id, ...q }) })
}
async function here(q) { const m = await import('./see.js'), a = m.see(q), p = m.paint(a, q.side); return { loop: a.loop, ring: a.ring, box: a.box, sure: a.info.sure, ...p } } // 旧浏览器：就在这里算
export async function study(photo, P, { shape, drawMan } = {}) { // P：照片宽高的比例。返回的位置也都是比例
  const q = region(P), pw = q.w * photo.width, ph = q.h * photo.height, k = 300 / Math.max(pw, ph), c = shrink(photo, { x: q.x * photo.width, y: q.y * photo.height, w: pw, h: ph }, pw * k, ph * k), W = c.width, H = c.height
  const inn = A => A.map(([x, y]) => [(x - q.x) / q.w * W, (y - q.y) / q.h * H]), out = ([x, y]) => [q.x + x * q.w, q.y + y * q.h]
  const m = make(W, H), mg = m.getContext('2d', { willReadFrequently: true }); mg.scale(W / q.w, H / q.h); mg.translate(-q.x, -q.y); drawMan?.(mg); const md = mg.getImageData(0, 0, W, H).data, man = new Float32Array(W * H); for (let i = 0; i < man.length; i++) man[i] = md[i * 4 + 3] / 255
  const r = await send({ d: c.getContext('2d').getImageData(0, 0, W, H).data, W, H, loop: inn(P), man, shape: shape?.map(inn), side: 900 })
  const loop = r.loop.map(([x, y]) => out([x / W, y / H])), sheet = d => { if (!d) return null; const t = make(r.w, r.h), g = t.getContext('2d'); g.putImageData(new ImageData(d, r.w, r.h), 0, 0); g.globalCompositeOperation = 'destination-in'; trace(g, loop, r.w / q.w, r.h / q.h, q.x, q.y); g.fill(); return t }
  const [u, v] = r.ring ? out([r.ring.u, r.ring.v]) : [0, 0], a = out([r.box[0], r.box[1]]), b = out([r.box[2], r.box[3]])
  return { q, loop, tri: sheet(r.rgba), low: sheet(r.low), cut: r.sure ? sheet(r.cut) : null, ring: r.ring && { u, v, r: r.ring.r * q.w }, box: { x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] } }
}
