// 把任何一张图，画成任何一种画法的样子。小图、大图、画的时候，都用这一份。
//   黑 = 原来的画；蓝 = 主人要画的、能按的
//   const I = await look(pic, 'big')                 图、几笔、剪影、步骤，用到的都备好
//   paint(way, g, W, H, I, { lv, t, … })              t：过了几秒，会动的画法用
import { ONE, MORE } from './oneline.js'
import { ahead, pace } from './ahead.js'
import { MEASURE } from '../learn/measure.js'
import { head } from './guide.js'
import { at } from '../pics/index.js'
import { img, cv, rnd, hash, clamp, MOUSE } from './kit.js'
import { MANGA } from './manga.js'
import { paintRestyle } from './restyle.js'
export const INK = '#181716', PEN = '#2447c4', SOFT = '#96938b', PAPER = '#f4f6f3', PALE = '#cfcdc4'

// ———— 图 ————
const caches = { big: [new Map(), MOUSE ? 9 : 4], small: [new Map(), MOUSE ? 60 : 40] }          // 大图一张要好几 MB，手机上只留最近几张
// 不留的那张：为它染过色、缩过的画布马上还回去，不等浏览器自己收
function letgo(I) { if (!I) return; const zero = c => { if (c?.getContext) c.width = c.height = 0 }, mips = i => { for (const c of halves.get(i) || []) zero(c); halves.delete(i) }, cut = I.ink && PARTS.get(I.ink)?.L.filter(c => c.getContext) || []; for (const i of [I.ink, I.few, I.body, I.shade, ...(I.steps || []), ...cut]) { if (!i) continue; for (const c of Object.values(tints.get(i) || {})) { mips(c); zero(c) } tints.delete(i); mips(i); const n = news.get(i); if (n) { for (const c of Object.values(tints.get(n) || {})) { mips(c); zero(c) } tints.delete(n); mips(n); zero(n); news.delete(i) } } for (const c of cut) zero(c); if (I.ink) PARTS.delete(I.ink) }
// 真的一笔画完的另外十几张：点到其中一张，才去拿它们的线（ui/onelines.js）。拿不到就照别的图那样画
let others = null
const allLines = () => others ||= import('./onelines.js').then(m => { Object.assign(ONE, m.ONE) }).catch(() => { others = null })
export function look(p, size = 'big') {        // size 'small'：小图用，只要小的那张和剪影
  const key = p.key + '|' + size, [cache, most] = caches[size === 'big' ? 'big' : 'small']; if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v }
  const v = (async () => {
    if (p.wait) await p.wait()          // 主人自己的图：开机不读，要看了字节才来（store.js 的 wake）
    const line = MORE.has(p.key) && !ONE[p.key] ? allLines() : null
    const big = size === 'big', I = { p, tiny: !big, w: p.w, h: p.h, ink: null, few: null, body: null, shade: null, steps: null, late: new Set() }, N = p.s || 0, want = [['few', p.k && at(p, 'f')], ['body', p.b && at(p, 'b')], ['shade', big && p.x && at(p, 'x')]].filter(x => x[1]).map(([k, u]) => img(u).then(i => { I[k] = i }))
    if (N) { I.steps = Array(N).fill(null); for (let n = 0; n < N; n++) if (big || n === Math.ceil(N * .55) - 1) want.push(img(at(p, 's', n + 1)).then(i => { I.steps[n] = i })) }
    I.ink = await img(at(p, big ? '' : 't')) || await img(at(p, big ? 't' : '')); await line; if (!I.ink) { cache.delete(key); return null }
    // 别的几样（几笔、剪影、步骤）慢了就不等：先画出来，到了再补上
    const all = Promise.all(want); let done = false; all.then(() => { done = I.ready = true }); await Promise.race([all, new Promise(r => setTimeout(r, 450))]); if (done) I.late = null; else all.then(() => { const L = I.late; I.late = null; for (const f of L) f() }); return I          // late 用完就放掉：留着的话，每点开一张，画架和画布都放不掉
  })()
  cache.set(key, v); if (cache.size > most) { const k = cache.keys().next().value, o = cache.get(k); cache.delete(k); o.then(letgo, () => {}) } return v
}
// 这张图多了一样（照片的外形是存好以后才找到的）：记着的那一份不算数，下次重新拿
export const forget = key => { for (const [c] of Object.values(caches)) for (const s of ['|big', '|small']) c.delete(key + s) }
// 放大看笔触：有大图的换大图。换好了返回 true
export async function sharper(I) { if (!I?.p?.z || I.sharp) return false; const i = await img(at(I.p, 'h')); if (!i) return false; I.ink = i; I.sharp = true; I.cut ||= null; return true }
const tints = new WeakMap()
export function tint(i, color) {
  if (!i) return null; let m = tints.get(i); if (!m) tints.set(i, m = {}); if (m[color]) return m[color]
  const c = cv(i.naturalWidth || i.width, i.naturalHeight || i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); return m[color] = c
}
// 图放在 W×H 里的哪里。low：脚踩在下面；side：右边留多宽，不给图（角上放着一张小图的时候）
export function fit(I, W, H, { pad = .07, low = false, k = 1, x = .5, top = 0, side = 0 } = {}) {
  const P = Math.min(W, H) * pad, s = Math.min((W - 2 * P - side) / I.w, (H - 2 * P - top) / I.h) * k, w = I.w * s, h = I.h * s
  return { x: side ? Math.min(P + (W - 2 * P - w) * x, W - side - w) : P + (W - 2 * P - w) * x, y: low ? H - P - h : top + (H - top - h) / 2, w, h }
}

// ———— 外形：沿着剪影走一圈，得到一串点（0–1）————
const loops = new WeakMap()
export function outline(I) {
  if (!I.body) return []; if (loops.has(I.body)) return loops.get(I.body)
  const S = 260, k = S / Math.max(I.w, I.h), W = Math.round(I.w * k) + 4, H = Math.round(I.h * k) + 4, c = cv(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(I.body, 2, 2, W - 4, H - 4)
  const d = g.getImageData(0, 0, W, H).data, on = new Uint8Array(W * H), done = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) on[i] = d[i * 4 + 3] > 110 ? 1 : 0
  for (let x = 0; x < W; x++) on[x] = on[(H - 1) * W + x] = 0; for (let y = 0; y < H; y++) on[y * W] = on[y * W + W - 1] = 0
  const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1], out = []
  for (let i = W; i < W * (H - 1); i++) {
    if (!on[i] || done[i] || on[i - 1]) continue
    const q = [i]; done[i] = 1; let n = 0; const list = [i]; while (q.length) { const a = q.pop(); n++; for (let k = 0; k < 8; k++) { const b = a + DX[k] + DY[k] * W; if (on[b] && !done[b]) { done[b] = 1; q.push(b); list.push(b) } } }       // 这一块全标上
    if (n < 24) continue
    const P = []; let a = i, dir = 6, guard = 0; do { P.push([a % W, a / W | 0]); let k = 0; for (; k < 8; k++) { const e = (dir + 6 + k) % 8, b = a + DX[e] + DY[e] * W; if (on[b]) { a = b; dir = e; break } } if (k === 8) break } while ((a !== i || P.length < 3) && ++guard < 9000)
    const N = P.length, Q = []; for (let j = 0; j < N; j += 2) { let x = 0, y = 0; for (let e = -2; e <= 2; e++) { const v = P[(j + e + N) % N]; x += v[0]; y += v[1] } Q.push([(x / 5 - 1.5) / (W - 4), (y / 5 - 1.5) / (H - 4)]) }
    Q.area = n; if (Q.length > 7) out.push(Q)
  }
  out.sort((a, b) => b.area - a.area); const L = out.filter(q => q.area > out[0].area * .06).slice(0, 6); loops.set(I.body, L); return L
}
// 从最高的那一点开始走，走到 to（0–1，按长度）
export function walkOf(I) {
  const L = outline(I); if (!L.length) return null; let q = L[0]; if (q.walk) return q.walk; const n = q.reduce((b, v, i) => v[1] < q[b][1] ? i : b, 0); q = [...q.slice(n), ...q.slice(0, n)]; q.push(q[0])
  const len = [0]; for (let i = 1; i < q.length; i++) len.push(len[i - 1] + Math.hypot((q[i][0] - q[i - 1][0]) * I.w, (q[i][1] - q[i - 1][1]) * I.h)); return L[0].walk = { q, len, all: len[len.length - 1] }
}
// 真的一笔画完：有几张图有自己的一条线，从头到尾不断（ui/oneline.js，tools/oneline.py 做的）。别的图用「几笔」，连不到的最后补
const lined = new Map(); export function lineOf(I) { const k = I?.p?.key, a = ONE[k]; if (!a) return null; if (!lined.has(k)) { const q = [], len = [0]; for (let i = 0; i < a.length; i += 2) q.push([a[i] / 2000, a[i + 1] / 2000]); for (let i = 1; i < q.length; i++) len.push(len[i - 1] + Math.hypot((q[i][0] - q[i - 1][0]) * I.w, (q[i][1] - q[i - 1][1]) * I.h)); lined.set(k, { q, len, all: len[len.length - 1] }) } return lined.get(k) }
function single(g, W, H, b, w, f) {
  const e = along(w, f), X = p => b.x + p[0] * b.w, Y = p => b.y + p[1] * b.h, go = (n, last) => { g.beginPath(); g.moveTo(X(w.q[0]), Y(w.q[0])); for (let i = 1; i < n; i++) g.quadraticCurveTo(X(w.q[i]), Y(w.q[i]), (X(w.q[i]) + X(w.q[i + 1] || w.q[i])) / 2, (Y(w.q[i]) + Y(w.q[i + 1] || w.q[i])) / 2); if (last) g.lineTo(b.x + e.x * b.w, b.y + e.y * b.h); g.stroke() }
  g.save(); g.strokeStyle = PEN; g.lineJoin = g.lineCap = 'round'; g.lineWidth = clamp(b.w / 150, 1.2, 3); if (f < 1) { g.globalAlpha = .16; go(w.q.length); g.globalAlpha = 1; go(Math.max(1, e.i), true) } else go(w.q.length); g.restore()
  const s = f < 1 ? e : { x: w.q[0][0], y: w.q[0][1] }; dot(g, b.x + s.x * b.w, b.y + s.y * b.h, Math.max(3, u(W, H) * 2.2)); return b
}
// 一笔画完，真的在画的时候：蓝点走一小段，停下来等。黑的：画过的；蓝的：现在画这一段；灰的：后面的路。小圈是从哪里开始，蓝点是画到哪里停
//   o.n：第几段（比总数多一，就是走完了）；o.u：这一段走了多少；o.pad：垫在纸下面，画过的让它淡下去，上面是你自己的线
export const aheadOf = I => { const w = lineOf(I); return w ? ahead(I.p.key, w.q, I.w, I.h) : null }
function stretch(g, b, I, o) {
  const [LATER, DONE, NOW] = o.pad ? ['#d5d3ca', '#e3e1d9', '#9b988f'] : ['#8a877f', '#181716', PEN], A = aheadOf(I), P = A.P, pt = i => { const a = Math.min(A.n - 1, Math.floor(i)), c = Math.min(A.n - 1, a + 1), f = i - a; return [b.x + (P[a][0] + (P[c][0] - P[a][0]) * f) * b.w, b.y + (P[a][1] + (P[c][1] - P[a][1]) * f) * b.h] }, k = clamp(b.w / 150, 1.2, 3), R = clamp(Math.min(b.w, b.h) * .025, 6, 11), n = o.n ?? 1, over = n > A.N
  const run = (a, z, c, w) => { if (z - a < .01) return; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...pt(a)); for (let i = Math.floor(a) + 1; i < z; i++) g.lineTo(...pt(i)); g.lineTo(...pt(z)); g.stroke() }, dot = ([x, y], r) => { g.fillStyle = PEN; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }, ringAt = i => ringed(g, ...pt(i), R * .66)
  g.save(); g.lineCap = g.lineJoin = 'round'
  if (over) run(0, A.n - 1, DONE, k * 1.15)
  else { const a = A.S[n - 1], z = A.at(n - 1, o.u ?? 1); run(z, A.n - 1, LATER, k * .95); run(0, a, DONE, k * 1.15); run(a, z, NOW, k * (o.pad ? 1.2 : 1.55)); if (n === 1) ringAt(0); dot(pt(z), R) }
  g.restore(); return b
}
export function along(w, f) { const L = clamp(f, 0, 1) * w.all; let a = 0, b = w.len.length - 1; while (b - a > 1) { const m = a + b >> 1; if (w.len[m] <= L) a = m; else b = m } const k = (L - w.len[a]) / Math.max(1e-6, w.len[b] - w.len[a]); return { i: a, x: w.q[a][0] + (w.q[b][0] - w.q[a][0]) * k, y: w.q[a][1] + (w.q[b][1] - w.q[a][1]) * k } }
export function contour(g, I, b, color = INK, lw = 1.8) {
  g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'
  for (const q of outline(I)) { g.beginPath(); q.forEach(([x, y], i) => { const n = q[(i + 1) % q.length], mx = b.x + (x + n[0]) / 2 * b.w, my = b.y + (y + n[1]) / 2 * b.h; i ? g.quadraticCurveTo(b.x + x * b.w, b.y + y * b.h, mx, my) : g.moveTo(mx, my) }); g.closePath(); g.stroke() }
  g.restore()
}
const shapeOf = I => { const p = new Path2D(); return b => { const p = new Path2D(); for (const q of outline(I)) { q.forEach(([x, y], i) => i ? p.lineTo(b.x + x * b.w, b.y + y * b.h) : p.moveTo(b.x + x * b.w, b.y + y * b.h)); p.closePath() } return p } }

// ———— 深浅：0 外形，1 几笔，2 完整，3 影子（照片才有）————
const CALM = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'); let walked = null
export const LEVEL = ['外形', '几笔', '完整', '影子']
export const levels = p => [p.b ? 0 : -1, p.k ? 1 : -1, 2, p.x ? 3 : -1].filter(v => v >= 0)
export const nearest = (p, lv) => { const L = levels(p); return L.includes(lv) ? lv : L.reduce((a, b) => Math.abs(b - lv) < Math.abs(a - lv) ? b : a) }
// 缩得很小的时候：先一半一半地缩，细线才不会断；再多画几遍，线才不会淡掉
const halves = new WeakMap()
function put(g, i, b) {
  if (!i) return; const w0 = i.naturalWidth || i.width, h0 = i.naturalHeight || i.height, m = g.getTransform(), w = b.w * Math.hypot(m.a, m.b); let c = i; if (!(w >= 4)) return; if (w < w0 * .45) { let L = halves.get(i); if (!L) halves.set(i, L = []); let W = w0, H = h0, n = 0; while (W > w * 2.1 && n < 6) { W /= 2; H /= 2; if (!L[n]) { const k = cv(W, H), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, k.width, k.height); L[n] = k } c = L[n++] } }
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, b.x, b.y, b.w, b.h); const thin = w / w0; if (thin < .3) g.drawImage(c, b.x, b.y, b.w, b.h); if (thin < .16) g.drawImage(c, b.x, b.y, b.w, b.h)
}
// 起点要落在真的有线的地方：简单版常常少了尾巴、胡子，外形最高的那一点可能是空的
function onInk(I, lv, s) {
  const im = lv === 1 ? I.few : lv > 1 ? I.ink : null; if (!im) return s; const m = I.on ||= new Map(); if (m.has(im)) return m.get(im)
  const W = 140, H = clamp(Math.round(W * I.h / I.w), 20, 420), c = cv(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data; let q = s, D = 1e9
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 70) { const r = ((x + .5) / W - s.x) ** 2 + (((y + .5) / H - s.y) * I.h / I.w) ** 2; if (r < D) { D = r; q = { x: (x + .5) / W, y: (y + .5) / H } } }
  m.set(im, q); return q
}
export function at_level(g, I, b, lv = 2, color = INK, lw) {
  if (lv === 0 && I.body) return contour(g, I, b, color, lw || clamp(b.w / 190, 1.1, 2.6)); const i = lv === 1 && I.few ? I.few : lv === 3 && I.shade ? I.shade : I.ink; put(g, color === INK ? i : tint(i, color), b)
}
const dot = (g, x, y, r, c = PEN) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
// 小圈：从这里开始（蓝点：画到这里停）。圈里面是空的，看得到纸
const ringed = (g, x, y, r) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = PEN; g.lineWidth = Math.max(1.3, r * .42); g.stroke(); g.restore() }
const line = (g, x0, y0, x1, y1, c = PEN, w = 1.6, dash = []) => { g.save(); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.setLineDash(dash); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore() }
const u = (W, H) => Math.min(W, H) / 100          // 粗细跟着画面大小走

// ———— 花纹：照老花纹的样子，用程序画的线。每一种都从一个最小的单元开始 ————
const wob = (g, pts, r, a, close) => { g.beginPath(); pts.forEach(([x, y], i) => { const X = x + (r() - .5) * a, Y = y + (r() - .5) * a; i ? g.lineTo(X, Y) : g.moveTo(X, Y) }); if (close) g.closePath() }
const arc = (x, y, r, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r] })
export const PATS = [
  { id: 'wave', n: '浪', d(g, x0, y0, x1, y1, s, r) { for (let y = y0 - s, j = 0; y < y1 + s * 2; y += s * .5, j++) for (let x = x0 - s * 2 + (j % 2) * s; x < x1 + s * 2; x += s * 2) { g.beginPath(); g.arc(x, y + s, s, Math.PI, 0); g.closePath(); g.fillStyle = PAPER; g.fill(); for (const k of [1, .72, .44, .18]) { wob(g, arc(x, y + s, s * k, Math.PI, 2 * Math.PI, 12), r, s * .04); g.stroke() } } } },
  { id: 'net', n: '渔网', d(g, x0, y0, x1, y1, s, r) { for (const f of [0, 1]) for (let y = y0 - s; y < y1 + s; y += s * 1.05) { const P = []; for (let x = x0 - s; x < x1 + s; x += s / 8) P.push([x, y + Math.sin(x / s * Math.PI + f * Math.PI) * s * .5]); wob(g, P, r, s * .02); g.stroke() } } },
  { id: 'scale', n: '三角', d(g, x0, y0, x1, y1, s, r) { const h = s * .87; for (let y = y0, j = 0; y < y1 + h; y += h, j++) for (let x = x0 - s + (j % 2) * s / 2; x < x1 + s; x += s) { wob(g, [[x, y + h], [x + s / 2, y], [x + s, y + h]], r, s * .04, true); g.fillStyle = g.strokeStyle; g.fill() } } },
  { id: 'hemp', n: '麻叶', d(g, x0, y0, x1, y1, s, r) { const R = s * .95, h = R * Math.sqrt(3) / 2; for (let y = y0 - R, j = 0; y < y1 + R; y += h, j++) for (let x = x0 - R * 2 + (j % 2) * R / 2; x < x1 + R; x += R) for (const up of [0, 1]) { const T = up ? [[x, y + h], [x + R, y + h], [x + R / 2, y]] : [[x + R / 2, y], [x + R * 1.5, y], [x + R, y + h]], cx = (T[0][0] + T[1][0] + T[2][0]) / 3, cy = (T[0][1] + T[1][1] + T[2][1]) / 3; for (const t of T) { wob(g, [[cx, cy], t], r, s * .03); g.stroke() } wob(g, T, r, s * .03, true); g.stroke() } } },
  { id: 'hex', n: '龟壳', d(g, x0, y0, x1, y1, s, r) { const R = s * .62; for (let y = y0, j = 0; y < y1 + R * 2; y += R * 1.5, j++) for (let x = x0 + (j % 2) * R * .866; x < x1 + R * 2; x += R * 1.732) for (const k of [1, .5]) { wob(g, Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return [x + Math.cos(a) * R * k, y + Math.sin(a) * R * k] }), r, s * .03, true); g.stroke() } } },
  { id: 'ring', n: '圈套圈', d(g, x0, y0, x1, y1, s, r) { for (let j = 0, y = y0 - s; y < y1 + s; y += s * .62, j++) for (let x = x0 - s + (j % 2) * s * .62; x < x1 + s; x += s * 1.24) { wob(g, arc(x, y, s * .62, 0, 6.28, 22), r, s * .025, true); g.stroke() } } },
  { id: 'brick', n: '砖墙', d(g, x0, y0, x1, y1, s, r) { for (let y = y0, j = 0; y < y1; y += s * .55, j++) { wob(g, [[x0, y], [x1, y]], r, s * .05); g.stroke(); for (let x = x0 + (j % 2) * s * .55; x < x1; x += s * 1.1) { wob(g, [[x, y], [x, y + s * .55]], r, s * .05); g.stroke() } } } },
  { id: 'rain', n: '雨', d(g, x0, y0, x1, y1, s, r) { for (let y = y0 - s, j = 0; y < y1 + s; y += s * .62, j++) for (let x = x0 - s + (j % 2) * s * .3; x < x1 + s; x += s * .6) { const l = s * (.4 + r() * .3); wob(g, [[x, y], [x - l * .35, y + l]], r, s * .08); g.stroke() } } },
  { id: 'dots', n: '点点', d(g, x0, y0, x1, y1, s, r) { for (let y = y0, j = 0; y < y1 + s; y += s * .5, j++) for (let x = x0 + (j % 2) * s * .25; x < x1 + s; x += s * .5) dot(g, x + (r() - .5) * s * .12, y + (r() - .5) * s * .12, s * (.07 + r() * .03), g.strokeStyle) } },
  { id: 'grass', n: '草', d(g, x0, y0, x1, y1, s, r) { for (let y = y0, j = 0; y < y1 + s; y += s * .62, j++) for (let x = x0 + (j % 2) * s * .4; x < x1 + s; x += s * .8) for (const k of [-.24, -.02, .22]) { wob(g, [[x, y], [x + k * s * .5, y - s * .3], [x + k * s, y - s * (.5 + r() * .12)]], r, s * .04); g.stroke() } } },
  { id: 'stone', n: '石子', d(g, x0, y0, x1, y1, s, r) { for (let y = y0, j = 0; y < y1 + s; y += s * .66, j++) for (let x = x0 + (j % 2) * s * .4; x < x1 + s; x += s * .8) { const a = s * (.3 + r() * .08), b = s * (.24 + r() * .07), t = r() * 3; wob(g, Array.from({ length: 9 }, (_, i) => { const q = i / 9 * 6.28; return [x + Math.cos(q) * a * Math.cos(t * .2) - Math.sin(q) * b * .2, y + Math.sin(q) * b] }), r, s * .07, true); g.stroke() } } },
  { id: 'slant', n: '斜线', d(g, x0, y0, x1, y1, s, r) { const H = y1 - y0; for (let k = x0 - H; k < x1; k += s * .5) { wob(g, [[k, y1], [k + H, y0]], r, s * .08); g.stroke() } } },
  { id: 'cross', n: '交叉线', d(g, x0, y0, x1, y1, s, r) { const L = (x1 - x0) + (y1 - y0); for (const f of [1, -1]) for (let k = -L; k < L; k += s * .36) { const x = f > 0 ? x0 + k : x1 - k; wob(g, [[x, y0], [x + f * (y1 - y0) * .8, y1]], r, s * .06); g.stroke() } } },
]
export function pattern(g, id, b, s, color = PEN, lw = 1.3) { const p = PATS.find(p => p.id === id) || PATS[0]; g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; p.d(g, b.x, b.y, b.x + b.w, b.y + b.h, s, rnd(hash(p.id))); g.restore() }

const poly = (g, P, r, k, close) => { wob(g, P, r, k, close); g.stroke() }
const UNIT = {          // 一个花纹里最小的那一个：怎么画、旁边三个挨在哪里、大概多宽多高（都按 s 算）
  wave: [(g, x, y, s, r) => { g.beginPath(); g.arc(x + s / 2, y + s / 2, s / 2, Math.PI, 0); g.fillStyle = PAPER; g.fill(); for (const k of [.5, .34, .18]) poly(g, arc(x + s / 2, y + s / 2, s * k, Math.PI, 2 * Math.PI, 12), r, s * .03) }, [[0, 0], [1, 0], [.5, .27], [-.5, .27]], 1, .5],
  net: [(g, x, y, s, r) => { for (const d of [-1, 1]) poly(g, Array.from({ length: 9 }, (_, i) => [x + s * i / 8, y + s / 2 + d * Math.sin(i / 8 * Math.PI) * s / 2]), r, s * .02) }, [[0, 0], [1, 0], [.5, .5], [-.5, .5]], 1, 1],
  scale: [(g, x, y, s, r) => { wob(g, [[x, y + s * .87], [x + s / 2, y], [x + s, y + s * .87]], r, s * .04, true); g.fillStyle = g.strokeStyle; g.fill() }, [[0, 0], [1, 0], [.5, .87], [-.5, .87]], 1, .87],
  hemp: [(g, x, y, s, r) => { const T = [[x, y + s * .87], [x + s, y + s * .87], [x + s / 2, y]], c = [x + s / 2, y + s * .58]; poly(g, T, r, s * .02, true); for (const t of T) poly(g, [c, t], r, s * .02) }, [[0, 0], [1, 0], [.5, .87], [-.5, .87]], 1, .87],
  hex: [(g, x, y, s, r) => { for (const k of [1, .5]) poly(g, Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return [x + s * .54 + Math.cos(a) * s * .62 * k, y + s * .62 + Math.sin(a) * s * .62 * k] }), r, s * .02, true) }, [[0, 0], [1.07, 0], [.535, .93], [-.535, .93]], 1.08, 1.24],
  ring: [(g, x, y, s, r) => poly(g, arc(x + s / 2, y + s / 2, s / 2, 0, 6.28, 22), r, s * .02, true), [[0, 0], [1, 0], [.5, .5], [-.5, .5]], 1, 1],
  brick: [(g, x, y, s, r) => poly(g, [[x, y], [x + s * 1.1, y], [x + s * 1.1, y + s * .55], [x, y + s * .55]], r, s * .04, true), [[0, 0], [1.1, 0], [.55, .55], [-.55, .55]], 1.1, .55],
  rain: [(g, x, y, s, r) => poly(g, [[x + s * .25, y], [x, y + s * .6]], r, s * .04), [[0, 0], [.6, 0], [.3, .66], [-.3, .66]], .25, .6],
  dots: [(g, x, y, s) => dot(g, x + s * .1, y + s * .1, s * .1, g.strokeStyle), [[0, 0], [.5, 0], [.25, .5], [-.25, .5]], .2, .2],
  grass: [(g, x, y, s, r) => { for (const k of [-.24, -.02, .22]) poly(g, [[x + s * .3, y + s * .6], [x + s * (.3 + k * .5), y + s * .3], [x + s * (.3 + k), y + s * .05]], r, s * .03) }, [[0, 0], [.8, 0], [.4, .66], [-.4, .66]], .6, .6],
  stone: [(g, x, y, s, r) => poly(g, Array.from({ length: 9 }, (_, i) => { const q = i / 9 * 6.28; return [x + s * .36 + Math.cos(q) * s * .35, y + s * .27 + Math.sin(q) * s * .26] }), r, s * .06, true), [[0, 0], [.8, 0], [.4, .62], [-.4, .62]], .72, .54],
  slant: [(g, x, y, s, r) => poly(g, [[x, y + s], [x + s, y]], r, s * .04), [[0, 0], [.5, 0], [1, 0], [1.5, 0]], 1, 1],
  cross: [(g, x, y, s, r) => { poly(g, [[x, y], [x + s * .8, y + s]], r, s * .04); poly(g, [[x + s * .8, y], [x, y + s]], r, s * .04) }, [[0, 0], [.45, 0], [.9, 0], [1.35, 0]], .8, 1],
}
export function unitOf(g, id, n, was, W, H) {          // n：画几个；was：其中几个是上一格就有的
  const [d, at, w, h] = UNIT[id] || UNIT.wave, all = at, x0 = Math.min(...all.map(a => a[0])), x1 = Math.max(...all.map(a => a[0])) + w, y1 = Math.max(...all.map(a => a[1])) + h, s = Math.min(W * .94 / (x1 - x0), H * .94 / y1, W * .5), P = at.slice(0, n), a0 = Math.min(...P.map(a => a[0])), a1 = Math.max(...P.map(a => a[0])) + w, b1 = Math.max(...P.map(a => a[1])) + h, ox = (W - (a1 - a0) * s) / 2 - a0 * s, oy = (H - b1 * s) / 2, r = rnd(hash(id))
  g.save(); g.lineWidth = 1.4; g.lineCap = g.lineJoin = 'round'; P.forEach(([x, y], i) => { g.strokeStyle = i < was ? INK : PEN; d(g, ox + x * s, oy + y * s, s, r) }); g.restore()
}

// 外形掰直：离直线不远的点都不要，剩下的就是拐角。e 越大，根数越少
const bends = new WeakMap()
function corners(q, I, e) {
  let m = bends.get(q); if (!m) bends.set(q, m = {}); if (m[e]) return m[e]; const S = Math.max(I.w, I.h), P = q.map(([x, y]) => [x * I.w / S, y * I.h / S, x, y]), far = (a, b) => { let k = -1, d = e; const [x0, y0] = P[a], [x1, y1] = P[b % P.length], L = Math.hypot(x1 - x0, y1 - y0) || 1e-6; for (let i = a + 1; i < b; i++) { const v = Math.abs((x1 - x0) * (y0 - P[i][1]) - (x0 - P[i][0]) * (y1 - y0)) / L; if (v > d) { d = v; k = i } } return k < 0 ? [a] : [...far(a, k), ...far(k, b)] }
  let top = 0, low = 0; P.forEach((p, i) => { if (p[1] < P[top][1]) top = i; if (p[1] > P[low][1]) low = i }); if (top > low) [top, low] = [low, top]; const R = [...P.slice(top), ...P.slice(0, top)]; P.splice(0, P.length, ...R); return m[e] = [...far(0, low - top), ...far(low - top, P.length)].map(i => [P[i][2], P[i][3]])
}
// 直线不超过十八根：弯弯曲曲的外形，就放粗一点再掰
function bent(q, I, few, most) { let L = []; for (let e = few ? .06 : .03; e < .2; e *= 1.35) { L = corners(q, I, e); if (L.length <= most) break } return L }
// 点：外形一圈匀匀地点，里面黑的地方多点几个
const dotted = new WeakMap()
function specks(I, gap = 1) {
  let m = dotted.get(I.ink); if (!m) dotted.set(I.ink, m = {}); if (m[gap]) return m[gap]; const S = 200, k = S / Math.max(I.w, I.h), W = Math.max(1, Math.round(I.w * k)), H = Math.max(1, Math.round(I.h * k)), c = cv(W, H), g = c.getContext('2d', { willReadFrequently: true }), r = rnd(7), out = []; g.imageSmoothingQuality = 'high'; g.drawImage(I.ink, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, s = 2.6 * gap, free = new Uint8Array(W * H).fill(1), near = Math.max(1, Math.round(1.1 * gap))
  const add = (x, y) => { const X = x | 0, Y = y | 0; if (X < 0 || Y < 0 || X >= W || Y >= H || !free[Y * W + X]) return; for (let j = -near; j <= near; j++) for (let i = -near; i <= near; i++) { const a = X + i, b = Y + j; if (a >= 0 && b >= 0 && a < W && b < H) free[b * W + a] = 0 } out.push([(x + .5) / W, (y + .5) / H]) }
  for (const q of outline(I)) { let a = 0; for (let i = 1; i <= q.length; i++) { const [x0, y0] = q[i - 1], [x1, y1] = q[i % q.length], L = Math.hypot((x1 - x0) * W, (y1 - y0) * H); while (a < L) { add((x0 + (x1 - x0) * a / L) * W, (y0 + (y1 - y0) * a / L) * H); a += s } a -= L } }
  for (let y = 0; y < H; y += s / 2) for (let x = 0; x < W; x += s / 2) { const X = x + r() * s / 2, Y = y + r() * s / 2, v = d[((Y | 0) * W + (X | 0)) * 4 + 3] / 255 || 0; if (v * 1.25 > r() + .12) add(X, Y) } return m[gap] = out
}

// ———— 一张密密的画里，哪一小块最值得画（0–1 的框，卡片的比例）————
// 画一小块：挑线多、有东西看的地方。一大块黑的、空荡荡的都不要
export function piece(I, n = 0) {
  if (I.cut) return I.cut[n % I.cut.length]; const W = 200, H = Math.max(24, Math.min(520, Math.round(W * I.h / I.w))), c = cv(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(I.ink, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, a = (x, y) => d[(y * W + x) * 4 + 3] / 255
  // 加总表：线的边有多少（E）、整片黑的有多少（B）、有没有墨（A）。一块里有多少，减几下就知道
  const sum = f => { const o = new Float32Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let r = 0; for (let x = 0; x < W; x++) { r += f(x, y); o[(y + 1) * (W + 1) + x + 1] = o[y * (W + 1) + x + 1] + r } } return (x, y, w, h) => (o[(y + h) * (W + 1) + x + w] - o[y * (W + 1) + x + w] - o[(y + h) * (W + 1) + x] + o[y * (W + 1) + x]) / (w * h) }
  const A = sum(a), E = sum((x, y) => (x < W - 1 ? Math.abs(a(x + 1, y) - a(x, y)) : 0) + (y < H - 1 ? Math.abs(a(x, y + 1) - a(x, y)) : 0)), B = sum((x, y) => { const x0 = Math.max(0, x - 3), y0 = Math.max(0, y - 3), w = Math.min(W, x + 4) - x0, h = Math.min(H, y + 4) - y0; return A(x0, y0, w, h) > .78 ? 1 : 0 }), L = []
  for (const f of [.46, .34]) { let w = Math.round(W * f), h = Math.round(w * .66); if (h > H * .95) { h = Math.round(H * .95); w = Math.min(W, Math.round(h / .66)) } for (let y = 0; y + h <= H; y += 5) for (let x = 0; x + w <= W; x += 5) { const q = Math.min(...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => A(x + i * (w >> 1), y + j * (h >> 1), w >> 1, h >> 1))); L.push({ x: x / W, y: y / H, w: w / W, h: h / H, s: Math.min(E(x, y, w, h), .3) - Math.max(0, B(x, y, w, h) - .08) * .9 + Math.min(q, .05) * 1.2 }) } }          // q：四个角都要有一点东西
  L.sort((a, b) => b.s - a.s); const out = []; for (const a of L) { if (out.every(b => Math.abs(a.x - b.x) > .2 || Math.abs(a.y - b.y) > .2)) out.push(a); if (out.length > 3) break } I.cut = out.length ? out : [{ x: .2, y: .2, w: .6, h: .5 }]; return I.cut[n % I.cut.length]
}

// ———— 每种画法的样子 ————
// 自己会动的两种：一步一步，先看到画完的，再从第一笔走两遍，最后停在画完的；看一眼盖住，先看得见，再盖一下
export const stepAt = (t, N) => { const k = Math.floor((t || 0) / .85) - 2, L = N + 3; return k < 0 || k >= L * 2 ? N : Math.min(N, k % L + 1) }, stepsEnd = N => (2 + (N + 3) * 2) * .85
const peekAt = t => { const q = t % 6.2; return .82 * (q < 3.5 ? 0 : q < 4 ? (q - 3.5) * 2 : q < 5.3 ? 1 : q < 5.8 ? 1 - (q - 5.3) * 2 : 0) }
const P = {
  // 先搭架子：圆 → 十字线 → 脸的边 → 眼睛 → 鼻子嘴耳朵 → 头发 → 衣服和涂黑。o.step：到第几步；没说就是画完的样子，上面淡淡看得到架子
  //   有做好的七步图（p.g，原画自己的线一根根分好的）就用它；没有，就照量好的点把那一块露出来。前六步先放大到头（m.zoom），最后一步回到整张
  build(g, W, H, I, o) {
    const m = MEASURE[I.p.key]; if (!m) return P.copy(g, W, H, I, o); const N = 7, n = o.whole ? N : o.step || (o.t != null ? Math.min(N, 1 + Math.floor(o.t / 1.15)) : N), book = I.p.g && I.steps?.length === N, z = m.zoom && n < N && !o.whole && !I.tiny ? m.zoom : [0, 0, 1, 1], zw = z[2] - z[0], zh = z[3] - z[1], top = o.fit?.top || 0, k = Math.min(W * .92 / (zw * I.w), (H - top) * .94 / (zh * I.h)), b = { w: I.w * k, h: I.h * k }; b.x = W / 2 - (z[0] + zw / 2) * b.w; b.y = top + (H - top) / 2 - (z[1] + zh / 2) * b.h
    if (n === N) { at_level(g, I, b, 2); if (o.lines !== false && !o.whole) { g.save(); head(g, b, m, { n: 3, w: Math.max(1.5, b.w / 210), dim: .42 }); g.restore() } return b }
    if (book && n < 3) { head(g, b, m, { n, w: Math.max(1.8, m.r * b.w / 55), fresh: n > 1 }); return b }          // 圆和十字线自己画：头顶被格子切掉的，圆也是完整的
    if (book) { const s = I.steps[n - 1]; if (s) { g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); put(g, s, b); g.restore() } return b }
    const w = Math.max(1.7, m.r * b.w / 60), R = m.r * b.w, X = p => [b.x + p[0] * b.w, b.y + p[1] * b.h], see = L => { g.save(); g.beginPath(); for (const [x0, y0, x1, y1] of L) g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); at_level(g, I, b, 2); g.restore() }; g.save(); g.globalAlpha = .12; at_level(g, I, b, 2); g.restore()
    if (n > 3 && m.box) see(m.box.map(q => { const a = X(q), z = X(q.slice(2)), e = (z[0] - a[0]) * .14, f = (z[1] - a[1]) * .3; return [a[0] - e, a[1] - f, z[0] + e, z[1] + f * .5] })); if (n > 4) { const L = [m.nose, m.mouth].filter(Boolean).map(X); if (L.length) { const x = L.map(p => p[0]), y = L.map(p => p[1]); see([[Math.min(...x) - R * .26, Math.min(...y) - R * .14, Math.max(...x) + R * .26, Math.max(...y) + R * .2]]) } } if (n > 5) at_level(g, I, b, 2)
    head(g, b, m, { n: Math.min(n, 3), w, fresh: n < 4, dim: n > 5 ? .4 : n > 3 ? .6 : 1 }); return b
  },
  copy(g, W, H, I, o) { const b = fit(I, W, H, o.fit); at_level(g, I, b, o.lv ?? 2); if (o.grid) for (let i = 1; i < 4; i++) { const n = 4; line(g, b.x + b.w * i / n, b.y, b.x + b.w * i / n, b.y + b.h, SOFT, 1, [2, 5]); line(g, b.x, b.y + b.h * i / n, b.x + b.w, b.y + b.h * i / n, SOFT, 1, [2, 5]) } return b },
  steps(g, W, H, I, o) {
    const b = fit(I, W, H, o.fit), N = stepsOf(I), n = o.n ?? (o.t == null ? Math.ceil(N * .55) : stepAt(o.t, N)), k = Math.min(n, N)
    if (I.steps) { put(g, I.steps[k - 1] || (I.ready ? I.ink : null), b); return b }          // 还没到的那一步先空着，别把画完的样子露出来
    const L = layers(I), now = L[k - 1], was = L[k - 2]; if (!now) return b; if (was === 'shape' && (I.keep || I.p.mine)) contour(g, I, b, PALE, clamp(b.w / 190, 1.1, 2.6)); if (now === 'shape') contour(g, I, b, PEN, clamp(b.w / 190, 1.1, 2.6)); else if (!was) put(g, tint(now, PEN), b); else if (I.p.mine && I.p.st && now === I.ink) { put(g, tint(now, PEN), b); put(g, was, b) } else { put(g, now, b); put(g, tint(fresh(I, now, was), PEN), b) } return b
  },
  piece(g, W, H, I, o) { const c = o.cut || (o.whole ? { x: 0, y: 0, w: 1, h: 1 } : piece(I, o.n || 0)); if (o.close) { const s = Math.min(W * .92 / (c.w * I.w), H * .92 / (c.h * I.h)), w = c.w * I.w * s, h = c.h * I.h * s, x = (W - w) / 2, y = (H - h) / 2; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); put(g, I.ink, { x: x - c.x * I.w * s, y: y - c.y * I.h * s, w: I.w * s, h: I.h * s }); g.restore(); g.strokeStyle = PEN; g.lineWidth = 1.6; g.strokeRect(x, y, w, h); return { x, y, w, h } }
    const b = fit(I, W, H, o.fit), r = { x: b.x + c.x * b.w, y: b.y + c.y * b.h, w: c.w * b.w, h: c.h * b.h }; g.save(); g.globalAlpha = .2; put(g, I.ink, b); g.restore(); g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip(); put(g, I.ink, b); g.restore(); g.strokeStyle = PEN; g.lineWidth = Math.max(1.4, u(W, H)); g.strokeRect(r.x, r.y, r.w, r.h); return b },
  half(g, W, H, I, o) { const b = fit(I, W, H, o.fit), m = b.x + b.w * (o.mid ?? .5); g.save(); g.beginPath(); o.side ? g.rect(m, 0, W, H) : g.rect(0, 0, m, H); if (!o.whole) g.clip(); at_level(g, I, b, o.lv ?? 2); g.restore(); line(g, m, Math.max(2, b.y - 6), m, Math.min(H - 2, b.y + b.h + 6), PEN, Math.max(1.3, u(W, H) * .6), [u(W, H) * 2 + 2, u(W, H) * 2 + 4]); return b },
  flip(g, W, H, I, o) { const a = o.turn ?? 1, b = fit(I, W, H, o.fit); g.save(); g.translate(W / 2, H / 2); g.rotate(Math.PI * a); g.translate(-W / 2, -H / 2); at_level(g, I, b, o.lv ?? 2); g.restore(); return b },
  // 刚挑到它的时候，蓝点真的走一遍：线跟在后面长出来（两秒半，走完就停）
  one(g, W, H, I, o) { const b = fit(I, W, H, o.fit), lv = o.lv ?? nearest(I.p, 1), R = lv < 2 && lineOf(I), w = R || walkOf(I), f = o.t == null || !w || CALM?.matches ? 1 : Math.min(1, (o.t % 9) / (o.dur || 2.5)); if (R) return o.step1 ? stretch(g, b, I, o) : single(g, W, H, b, R, f); if (f < 1) { const c = walked ||= document.createElement('canvas'), q = c.getContext('2d'); c.width = g.canvas.width; c.height = g.canvas.height; q.setTransform(g.getTransform()); at_level(q, I, b, lv, PEN); q.globalCompositeOperation = 'destination-in'; q.lineCap = q.lineJoin = 'round'; q.lineWidth = Math.min(b.w, b.h) * .4; const e = along(w, f); q.beginPath(); for (let i = 0; i <= e.i; i++) { const [x, y] = w.q[i]; i ? q.lineTo(b.x + x * b.w, b.y + y * b.h) : q.moveTo(b.x + x * b.w, b.y + y * b.h) } q.lineTo(b.x + e.x * b.w, b.y + e.y * b.h); q.stroke(); g.drawImage(c, 0, 0, W, H); dot(g, b.x + e.x * b.w, b.y + e.y * b.h, Math.max(3, u(W, H) * 2.2)); return b } at_level(g, I, b, lv, PEN); { const s = onInk(I, lv, w ? along(w, 0) : { x: .5, y: 0 }); (o.step1 ? ringed : dot)(g, b.x + s.x * b.w, b.y + s.y * b.h, Math.max(3, u(W, H) * 2.2) * (o.step1 ? .86 : 1)) } return b },          // 别的地方：蓝点停在头上，还没走。真的在画的时候：蓝点是「画到这里」，所以开头是小圈
  peek(g, W, H, I, o) { const b = fit(I, W, H, o.fit), k = o.cover ?? (o.t == null ? .6 : peekAt(o.t)); at_level(g, I, b, o.lv ?? 2); if (k > 0) { const h = (b.h + 24) * k, y = b.y - 12; g.save(); g.shadowColor = 'rgba(30,40,80,.22)'; g.shadowBlur = 12; g.shadowOffsetY = 3; g.fillStyle = '#e9edf5'; g.fillRect(b.x - 12, y, b.w + 24, h); g.restore(); g.strokeStyle = SOFT; g.lineWidth = 1; g.strokeRect(b.x - 12, y, b.w + 24, h) } return b },
  // 闭着眼睛画的样子（示意）：一笔是一笔，就是放错了地方。外形分几段，每段偏一点，最后点一只眼睛
  blind(g, W, H, I, o) { const b = fit(I, W, H, o.fit), w = walkOf(I); if (!w) { at_level(g, I, b, 1, PEN); return b } const n = w.q.length, cut = [0, .3, .56, .8, 1].map(f => Math.round(f * (n - 1))), off = [[0, .02, .05], [.075, .05, .1], [-.05, .1, -.08], [.03, -.075, .07]]; if (W > 200) { g.save(); g.globalAlpha = .2; at_level(g, I, b, o.lv ?? 2); g.restore() } g.save(); g.strokeStyle = PEN; g.lineWidth = Math.max(1.4, u(W, H) * .8); g.lineCap = g.lineJoin = 'round'
    for (let k = 0; k < 4; k++) { const m = w.q[cut[k] + cut[k + 1] >> 1], [dx, dy, r] = off[k], c = Math.cos(r), s = Math.sin(r); g.beginPath(); for (let i = cut[k]; i <= cut[k + 1]; i++) { const x = (w.q[i][0] - m[0]) * b.w, y = (w.q[i][1] - m[1]) * b.h, X = b.x + (m[0] + dx) * b.w + x * c - y * s, Y = b.y + (m[1] + dy) * b.h + x * s + y * c; i === cut[k] ? g.moveTo(X, Y) : g.lineTo(X, Y) } g.stroke() } g.restore()
    const e = w.q[0], q = (e[0] < .5 ? 1 : -1), at = I.p?.key === 'lutz/pig' ? [.2, .46] : [e[0] + .13 * q, Math.max(.02, e[1] + .02)]; dot(g, b.x + at[0] * b.w, b.y + at[1] * b.h, Math.max(1.5, u(W, H) * 1.05)); return b },
  slow(g, W, H, I, o) { const b = fit(I, W, H, o.fit), w = lineOf(I) || walkOf(I); if (!w) { at_level(g, I, b, 2); return b } const f = o.f ?? (o.t == null ? .42 : (o.t % 16) / 14); if (o.lv > 0) { g.save(); g.globalAlpha = .16; at_level(g, I, b, o.lv); g.restore() } else contour(g, I, b, PALE, Math.max(1.2, u(W, H) * .5)); const e = along(w, pace(w.q, I.w, I.h)(f)); g.strokeStyle = PEN; g.lineWidth = Math.max(1.8, u(W, H) * .8); g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= e.i; i++) { const [x, y] = w.q[i]; i ? g.lineTo(b.x + x * b.w, b.y + y * b.h) : g.moveTo(b.x + x * b.w, b.y + y * b.h) } g.lineTo(b.x + e.x * b.w, b.y + e.y * b.h); g.stroke(); dot(g, b.x + e.x * b.w, b.y + e.y * b.h, Math.max(3.6, u(W, H) * 2)); return b },
  fast(g, W, H, I, o) { const n = 4, wide = W > H * 1.15, cw = wide ? W / 4 : W / 2, ch = wide ? H : H / 2, T = ['两分钟', '一分钟', '三十秒', '十五秒'], lv = [2, 1, 1, 0].map(v => nearest(I.p, v)); for (let i = 0; i < n; i++) { const x = wide ? i * cw : i % 2 * cw, y = wide ? 0 : (i >> 1) * ch, small = cw < 60, b = fit(I, cw, ch - (small ? 0 : 20), { pad: .1, k: [1, .92, .82, .7][i] }); g.save(); g.translate(x, y); g.globalAlpha = o.now == null || o.now === i ? 1 : .25; at_level(g, I, b, lv[i], i ? PEN : INK, small ? 1 : 0); if (!small) { g.fillStyle = PEN; g.font = '14px Line, sans-serif'; g.textAlign = 'center'; g.fillText(T[i], cw / 2, ch - 6) } g.restore() } return { x: 0, y: 0, w: W, h: H } },
  dark(g, W, H, I, o) { const b = fit(I, W, H, o.fit); if (!I.body) { at_level(g, I, b, 2); return b } const c = o.color || INK; if (o.back) { g.fillStyle = c; g.fillRect(b.x - b.w * .06, b.y - b.h * .06, b.w * 1.12, b.h * 1.12); put(g, tint(I.body, PAPER), b) } else put(g, tint(I.body, c), b); return b },
  fill(g, W, H, I, o) { const b = fit(I, W, H, o.fit); if (!I.body) { at_level(g, I, b, 2); return b } const id = o.pat || patFor(I.p); g.save(); g.clip(shapeOf(I)(b), 'evenodd'); pattern(g, id, b, (o.s || 1) * Math.max(8, Math.min(b.w, b.h) / 8.5), PEN, clamp(b.w / 230, .8, 1.7)); g.restore(); contour(g, I, b, PEN, clamp(b.w / 130, 1.2, 2.8)); return b },
  mix(g, W, H, I, o) {
    const J = o.other; if (!J) return P.copy(g, W, H, I, o); const s = o.how ?? 0, lv = o.lv ?? 2, both = (a, b) => { at_level(g, I, a, nearest(I.p, lv)); at_level(g, J, b, nearest(J.p, lv)) }, y = H * .93
    const size = (K, w, h) => { const k = Math.min(w / K.w, h / K.h); return [K.w * k, K.h * k] }
    if (s === 1) { const [aw, ah] = size(I, W * .78, H * .5), [bw, bh] = size(J, W * .5, H * .38), a = { x: (W - aw) / 2, y: y - ah, w: aw, h: ah }, t = topOf(I); both(a, { x: clamp(a.x + t.x * aw - bw / 2, 2, W - bw - 2), y: a.y + t.y * ah - bh * .97, w: bw, h: bh }) }          // 骑在上面
    else { const big = s === 2 ? .4 : .62, [aw, ah] = size(I, W * (big - .04), H * (s === 2 ? .42 : .84)), [bw, bh] = size(J, W * (.96 - big), H * (s === 2 ? .86 : .5)); both({ x: W * .02 + (W * (big - .02) - aw) / 2, y: y - ah, w: aw, h: ah }, { x: W * big + (W * (.98 - big) - bw) / 2, y: y - bh, w: bw, h: bh }); line(g, W * .04, y, W * .96, y, PEN, Math.max(1.2, u(W, H) * .5)) }
    return { x: 0, y: 0, w: W, h: H }
  },
  add(g, W, H, I, o) { const b = fit(I, W, H, { pad: .07, k: .84, low: true, ...o.fit }); at_level(g, I, b, o.lv ?? 2); const t = topOf(I), x = b.x + t.x * b.w, y = b.y + t.y * b.h, s = Math.min(b.w, b.h) * .16; g.save(); g.strokeStyle = PEN; g.lineWidth = Math.max(1.5, u(W, H) * .7); g.lineCap = g.lineJoin = 'round'; g.translate(x, Math.max(y, s * 1.5)); g.beginPath(); g.moveTo(-s * 1.05, 0); g.quadraticCurveTo(0, s * .22, s * 1.05, 0); g.moveTo(-s * .6, 0); g.lineTo(-s * .52, -s * 1.15); g.quadraticCurveTo(0, -s * 1.32, s * .52, -s * 1.15); g.lineTo(s * .6, 0); g.moveTo(-s * .57, -s * .3); g.quadraticCurveTo(0, -s * .12, s * .57, -s * .3); g.stroke(); g.restore(); return b },
  // 只用直线：外形掰成十几根直的。o.few 根数少一点
  straight(g, W, H, I, o) { const b = fit(I, W, H, o.fit); if (!I.body) { at_level(g, I, b, 2); return b } g.save(); g.globalAlpha = .13; put(g, I.ink, b); g.restore(); const w = Math.max(1.6, u(W, H) * .75); g.save(); g.strokeStyle = PEN; g.lineWidth = w; g.lineCap = 'round'; for (const [n, q] of outline(I).slice(0, 2).entries()) { const L = bent(q, I, o.few, n ? 6 : o.few ? 10 : 18); for (let i = 0; i < L.length; i++) { const [x0, y0] = L[i], [x1, y1] = L[(i + 1) % L.length], X0 = b.x + x0 * b.w, Y0 = b.y + y0 * b.h, X1 = b.x + x1 * b.w, Y1 = b.y + y1 * b.h, k = Math.hypot(X1 - X0, Y1 - Y0) || 1, e = u(W, H) * 1.3, ex = (X1 - X0) / k * e, ey = (Y1 - Y0) / k * e; g.beginPath(); g.moveTo(X0 - ex, Y0 - ey); g.lineTo(X1 + ex, Y1 + ey); g.stroke() } } g.restore(); return b },
  // 只用点：黑的地方点得密，白的地方不点
  dots(g, W, H, I, o) { const b = fit(I, W, H, o.fit), r = clamp(b.w / 260, .75, 2.4); g.fillStyle = PEN; for (const [x, y] of specks(I, o.few ? 1.45 : 1)) { g.beginPath(); g.arc(b.x + x * b.w, b.y + y * b.h, r, 0, 7); g.fill() } return b },
  // 画一小群：小小的，每一个都有一点不一样
  crowd(g, W, H, I, o) { const r = rnd(hash(I.p.key) + (o.n || 0)), wide = I.w / I.h, cols = Math.max(2, Math.round(Math.sqrt(12 * W / H / wide))), rows = Math.max(2, Math.min(6, Math.round(12 / cols))), cw = W / cols, ch = H / rows, lv = nearest(I.p, o.lv ?? 1); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = .62 + r() * .34, f = fit(I, cw, ch, { pad: .07, k }); g.save(); g.translate(i * cw + cw / 2 + (r() - .5) * cw * .12, j * ch + ch / 2 + (r() - .5) * ch * .1); g.rotate((r() - .5) * .22); if (r() < .42) g.scale(-1, 1); g.translate(-cw / 2, -ch / 2); at_level(g, I, f, lv, i + j ? PEN : INK, 1.1); g.restore() } return { x: 0, y: 0, w: W, h: H } },
  // 给它一个影子：躺在地上，用斜线排
  shade(g, W, H, I, o) { if (o.fly && I.body) { const b = fit(I, W, H, { ...o.fit, pad: .07, k: .74 }); b.y = Math.max(H * .05, b.y - H * .07); const y = b.y + b.h * 1.0 + Math.min(H * .15, b.h * .30), x = b.x + b.w / 2, e = new Path2D(); e.ellipse(x, y, b.w * .40, Math.max(5, b.h * .055), 0, 0, 7); g.save(); g.clip(e); pattern(g, 'slant', { x: 0, y: 0, w: W, h: H }, Math.max(4, u(W, H) * 2.1), PEN, Math.max(1, u(W, H) * .5)); g.restore(); at_level(g, I, b, o.lv ?? 2); return b }
    const b = fit(I, W, H, { pad: .07, k: .78, low: true, ...o.fit, x: o.flip ? .94 : .06 }); if (!I.body) { at_level(g, I, b, o.lv ?? 2); return b } const y = b.y + b.h * .985, s = shapeOf(I)(b), m = new DOMMatrix([1, 0, o.flip ? .72 : -.72, .27, 0, 0]), q = new Path2D(); q.addPath(s, new DOMMatrix().translate(0, y).multiply(m).translate(0, -y)); g.save(); g.clip(q, 'evenodd'); pattern(g, 'slant', { x: 0, y: 0, w: W, h: H }, Math.max(7, u(W, H) * 4.4), PEN, Math.max(1, u(W, H) * .45)); g.restore(); at_level(g, I, b, o.lv ?? 2); return b },
  // 有专门房间的几种
  missing(g, W, H, I, o) { const b = fit(I, W, H, { pad: .07, k: .86, x: 0 }); at_level(g, I, b, 2); const r = u(W, H) * 13, x = Math.min(W - r - 4, b.x + b.w + r * .2), y = b.y + b.h * .42; g.save(); g.strokeStyle = PEN; g.lineWidth = Math.max(1.4, u(W, H) * .7); g.setLineDash([u(W, H) * 1.5 + 2, u(W, H) * 2 + 3]); g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore(); return b },
  cup(g, W, H, I) { const y = H * .5, s = Math.min(W * .3, H * .4), x = W / 2 - s * .15; g.save(); g.strokeStyle = PEN; g.lineWidth = Math.max(1.6, u(W, H) * .8); g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y, s, s * .22, 0, 0, 7); g.moveTo(x - s, y); g.lineTo(x - s * .8, H * .93); g.quadraticCurveTo(x, H * .99, x + s * .8, H * .93); g.lineTo(x + s, y); g.moveTo(x + s * .96, y + s * .3); g.bezierCurveTo(x + s * 1.6, y + s * .2, x + s * 1.5, y + s * .95, x + s * .86, y + s * .85); g.stroke(); g.restore(); const k = Math.min(W * .56 / I.w, H * .47 / I.h), b = { x: x - I.w * k / 2, y: y - I.h * k + s * .12, w: I.w * k, h: I.h * k }; at_level(g, I, b, 2); return b },
  line(g, W, H, I) { const y = H * .8, k = Math.min(W * .5 / I.w, H * .62 / I.h), b = { x: W * .3, y: y - I.h * k, w: I.w * k, h: I.h * k }; g.save(); g.strokeStyle = PEN; g.lineWidth = Math.max(1.4, u(W, H) * .7); g.beginPath(); g.moveTo(0, y + 2); for (let x = 0; x <= W; x += W / 12) g.lineTo(x, y + Math.sin(x / W * 9) * u(W, H) * .8); g.stroke(); g.restore(); at_level(g, I, b, 2); return b },
  paper(g, W, H, I) { const b = fit(I, W, H, { pad: .16 }); g.save(); g.translate(W / 2, H / 2); g.rotate(-.06); g.translate(-W / 2, -H / 2); g.fillStyle = '#fff'; g.strokeStyle = SOFT; g.lineWidth = 1; g.fillRect(W * .1, H * .07, W * .8, H * .86); g.strokeRect(W * .1, H * .07, W * .8, H * .86); for (let i = 1; i < 6; i++) line(g, W * .1, H * (.07 + i * .143), W * .9, H * (.07 + i * .143), '#dbdad3', 1); at_level(g, I, b, 1, PEN); g.restore(); return b },
}
// 老书里没有分步的图，自己分：外形 → 几笔 → 完整 → 加影子（照片才有）。每一步新加的是蓝的
Object.assign(P, MANGA, { restyle: paintRestyle })          // 漫画的画法：话泡、集中线、小记号、四格
const layers = I => { if (I.tiny) return [I.body && 'shape', I.few, I.ink, I.shade].filter(Boolean)          // 小图那一格看个意思就好，不细分：手机上点开一张才不会顿一下
  const L = parts(I); I.keep = I.half1 && L.length < 3; return I.body ? ['shape', ...L.slice(I.half1 && L.length > 2 ? 1 : 0), I.shade].filter(Boolean) : I.shade ? [...L, I.shade] : L }, news = new WeakMap(), PARTS = new WeakMap()
// 没有外形的图（日漫的脸、半身像）：把原画的线分成几批，一批一批给。先是大的线（上半、下半），再是小的（眼睛、嘴、扣子），大块的黑留到最后涂。
//   每一根都是原画里的，只是分先后，没有补新的
function parts(I) {
  const key = I.ink, old = PARTS.get(key); if (old && old.few === I.few) { I.tail = old.tail; I.half1 = old.half1; return old.L }
  const base = I.few || I.ink, k = Math.min(1, 340 / Math.max(I.w, I.h), (I.ink.naturalWidth || I.ink.width || I.w) / I.w), W = Math.max(8, Math.round(I.w * k)), H = Math.max(8, Math.round(I.h * k)), read = img => { const c = cv(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, H); return g.getImageData(0, 0, W, H).data }
  const cap = Math.min(1, 900 / Math.max(I.w, I.h), (I.ink.naturalWidth || I.ink.width || I.w) / I.w), OW = Math.round(I.w * cap), OH = Math.round(I.h * cap)          // 小图就按小图的大小做，快
  // 只留 on(格子) 的那些地方。边上多留一圈，线才不会被切细
  const only = (img, on) => { const m = cv(W, H), mg = m.getContext('2d'), D = mg.createImageData(W, H); for (let i = 0; i < W * H; i++) if (on[i]) D.data[i * 4 + 3] = 255; mg.putImageData(D, 0, 0); const c = cv(OW, OH), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.filter = 'none'; for (const [dx, dy] of [[.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) g.drawImage(m, dx * OW / W, dy * OH / H, OW, OH); g.globalCompositeOperation = 'source-in'; g.drawImage(img, 0, 0, OW, OH); return c }
  const d = read(base), A = new Uint8Array(W * H), lab = new Int32Array(W * H).fill(-1), C = []; let all = 0; for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 70) { A[i] = 1; all++ } if (all < 60) return [I.few, I.ink].filter(Boolean)
  const Q = []; for (let s = 0; s < W * H; s++) { if (!A[s] || lab[s] >= 0) continue; const id = C.length, c = { n: 0, x0: W, x1: 0, y0: H, y1: 0 }; C.push(c); Q.length = 0; Q.push(s); lab[s] = id; while (Q.length) { const i = Q.pop(), x = i % W, y = i / W | 0; c.n++; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = x + a, Y = y + b, j = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && A[j] && lab[j] < 0) { lab[j] = id; Q.push(j) } } } }
  const far = Math.hypot(W, H) * .26, big = C.map(c => Math.hypot(c.x1 - c.x0, c.y1 - c.y0) > far); let row = new Float64Array(H), sum = 0; for (let i = 0; i < W * H; i++) if (A[i] && big[lab[i]]) { row[i / W | 0]++; sum++ } let mid = H, acc = 0; for (let y = 0; y < H; y++) { acc += row[y]; if (acc > sum * .5) { mid = y; break } }
  const one = new Uint8Array(W * H), two = new Uint8Array(W * H); let n1 = 0, n2 = 0; for (let i = 0; i < W * H; i++) if (A[i] && big[lab[i]]) { two[i] = 1; n2++; if ((i / W | 0) <= mid) { one[i] = 1; n1++ } }
  const L = [], half1 = n1 > all * .12 && n1 < all * .92; if (half1) L.push(only(base, one)); if (n2 > n1 + all * .06 && n2 < all * .95) L.push(only(base, two)); L.push(base); if (I.few) L.push(I.ink)
  // 大块的黑：往里缩几格还是黑的，才算。最后一步才涂
  const e = I.few ? read(I.ink) : d, S = 3, solid = new Uint8Array(W * H); const O = [0, S, -S, S * W, -S * W, 2 * W + 2, 2 * W - 2, -2 * W + 2, -2 * W - 2]; let n = 0; for (let y = S; y < H - S; y++) for (let x = S; x < W - S; x++) { const i = y * W + x; let j = 0; while (j < 9 && e[(i + O[j]) * 4 + 3] >= 205) j++; if (j === 9) { solid[i] = 1; n++ } }
  let tail = ''; if (n > W * H * .022) { const keep = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) keep[i] = solid[i] ? 0 : 1; const last = L.length - 1, thin = only(I.ink, keep); for (let i = 0; i < last; i++) L[i] = L[i] === base || L[i] !== I.ink ? hollow(L[i], keep, only) : L[i]; L.splice(last, 1, thin, I.ink); tail = 'fill' }
  const o = { few: I.few, L, tail, half1 }; PARTS.set(key, o); I.tail = I.shade ? '' : tail; I.half1 = half1; return L
}
const hollow = (img, keep, only) => only(img, keep)
export const stepsOf = I => I.steps ? I.steps.length : layers(I).length
// 这一步比上一步多了什么：把上一步的线抹宽一点，从这一步里擦掉，剩下的就是新的
function fresh(I, now, was) {
  let m = news.get(now); if (m && m.was === was) return m; const k = Math.min(1, 900 / Math.max(I.w, I.h)), W = I.w * k, H = I.h * k; m = cv(W, H); const g = m.getContext('2d'), r = Math.max(W, H) * .011; g.imageSmoothingQuality = 'high'; g.drawImage(now, 0, 0, W, H); g.globalCompositeOperation = 'destination-out'
  if (was === 'shape') contour(g, I, { x: 0, y: 0, w: W, h: H }, '#000', r * 2.4); else for (let j = 0; j < 14; j++) { const a = j * 2.4, q = r * (.35 + .65 * (j % 3) / 2); g.drawImage(was, Math.cos(a) * q, Math.sin(a) * q, W, H); g.drawImage(was, Math.cos(a) * q, Math.sin(a) * q, W, H) }
  m.was = was; news.set(now, m); return m
}
export const topOf = I => { const w = walkOf(I); return w ? { x: w.q[0][0], y: w.q[0][1] } : { x: .5, y: .04 } }
export const patFor = p => PATS[hash(p.key) % PATS.length].id
export const MOVES = new Set(['steps', 'peek', 'slow', 'one'])
export function paint(way, g, W, H, I, o = {}) { return (P[way] || P.copy)(g, W, H, I, o) }
// 垫在纸下面的时候。o.room：上面、下面各空这么多，纸上那几个按钮在那里；o.small：整张再小一点（1 是不小）。哪一种画法都一样；图还在正中间，转 180 度一点都不会偏
export function inside(way, g, W, H, I, o) { const r = Math.min(o.room || 0, H / 5), s = o.small || 1, x = W / 2 * (1 - s), y = H / 2 * (1 - s) + r * s; if (!r && s === 1) return paint(way, g, W, H, I, o); g.save(); g.translate(x, y); g.scale(s, s); const b = paint(way, g, W, H - 2 * r, I, o); g.restore(); return b && { x: x + b.x * s, y: y + b.y * s, w: b.w * s, h: b.h * s } }
// 只问图会放在哪里，不给看
let probe = null; export const spot = (way, I, o, W, H) => inside(way, probe ||= cv(1, 1).getContext('2d'), W, H, I, o)
// 在一张画布上画一次（自己管清晰度）
export function show(c, way, I, o = {}, k = Math.min(2.5, devicePixelRatio || 1)) { const W = c.clientWidth, H = c.clientHeight; if (!W || !H || !I) return null; k = Math.min(k, Math.sqrt(12e6 / (W * H)))          // iPhone 的画布最多 1677 万点，超过会变成空白
  if (c.width !== Math.round(W * k) || c.height !== Math.round(H * k)) { c.width = Math.round(W * k); c.height = Math.round(H * k) } const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); return inside(way, g, W, H, I, o) }
