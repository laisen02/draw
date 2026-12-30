// 打开就看到的那条线：左边是主人画过的，右边站着一位在等。
import * as Pa from './paper.js'
import { clamp, lerp, smooth, io, out, inn, canvas, loadImg, shrink, tint, card, bodyOf, wobble, inkLine, paperTile, crease, rng } from './paper.js'
import * as book from '../shared/book.js'
import { ITEMS, itemOf, linkOf, cardLink } from '../shared/all.js'
import { choose, pickFor, another, learn, partOf } from '../shared/choose.js'
import { stateOf, about } from '../shared/states.js'
import { forget } from '../shared/back.js'
import { keyOf, read, undone, halves } from '../shared/draft.js'
import * as pages from './pages.js'

const $ = q => document.querySelector(q), app = $('#app'), stage = $('#stage'), ctx = stage.getContext('2d')
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, NIGHT = document.documentElement.classList.contains('night')     // 夜里纸暗一点、暖一点（style.css），和房间里一样
const now = () => performance.now(), wait = ms => new Promise(r => setTimeout(r, ms)), buzz = n => { try { navigator.vibrate?.(n) } catch {} }
const ss = { get(k) { try { return sessionStorage.getItem(k) } catch { return null } }, set(k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v) } catch {} } }
document.querySelector('meta[name=theme-color]').content = NIGHT ? '#bab5ab' : Pa.PAPER

// ———— 记住的东西 ————
// open：进了哪一位的房间、还没说画好没有 { key, own, st, at, done }（房间也会写，见 room.js 的 sit）。hush：说过「先不画」的时刻，那以前画到一半的不再问
const S = { works: [], hand: null, seen: {}, votes: {}, habit: {}, lined: false, homed: false, opens: 0, lastOpen: 0, open: null, hush: 0 }
const KEEP = ['seen', 'votes', 'habit', 'lined', 'homed', 'opens', 'lastOpen', 'hand', 'open', 'hush']
try { const a = localStorage.getItem('ddx-hand'), b = localStorage.getItem('ddx-missing-hand'); if (a !== b && (a || b)) { localStorage.setItem('ddx-hand', a || b); localStorage.setItem('ddx-missing-hand', a || b) } } catch {}      // 左手右手，各个房间记成一样
async function recall() { const v = await Promise.all(KEEP.map(k => book.meta.get(k))); KEEP.forEach((k, i) => { if (v[i] != null && typeof v[i] === typeof (S[k] ?? {})) S[k] = v[i] }); S.open = v[KEEP.indexOf('open')] || null; S.works = await book.list() }
const sig = w => w.id + w.how + w.at + (w.hasThing ? 1 : 0), sigs = L => L.map(sig).join()
const save = (...k) => Promise.all(k.map(x => book.meta.set(x, S[x]))).catch(() => {})
const world = () => ({ now: Date.now(), items: ITEMS, works: S.works, seen: S.seen, habit: S.habit, lastOpen: S.lastOpen })

// ———— 场上：世界坐标 u 沿着线走，0 是“画过的”和“还没画的”之间的缝。屏幕 x = W/2 + (u - cam) ————
let W = 0, H = 0, dpr = 1, U = 1, lineY = 500, tile = null, yAt = () => 0
let mode = 'wait'                        // wait 等 | first 第一次，先画一条线 | road 路上 | arrive 有人落下来 | rest 画完了，下一位还在远处 | go 进房间
let cam = 0, vel = 0, k = 0, stops = [], post = 0, start = null   // k 现在停在第几位（3 = 路牌）；start 线从哪里开始（画过东西以后才有头）
let owns = [], guests = [], far = null, lineK = 1, lean = 0, vSlow = 0, lastCam = 0
const waves = [], press = { x: 0, k: 0 }, tw = new Set(); let raf = 0, last = 0, T = 0
const LEN = () => 4200 * U, X = u => W / 2 + (u - cam)

function size() {
  W = app.clientWidth; H = app.clientHeight; dpr = Math.min(3, devicePixelRatio || 1); if (W * H * dpr * dpr > 9e6) dpr = Math.max(1, Math.sqrt(9e6 / (W * H)))
  lineY = Math.round(H < 480 ? H - clamp(H * .36, 126, 170) : H - clamp(H * .335, 212, 330)); U = clamp(Math.min((lineY - 58) / 440, W / 390), .4, 1.7)
  stage.width = Math.round(W * dpr); stage.height = Math.round(H * dpr); app.style.setProperty('--line', lineY + 'px'); tile = null; yAt = wobble(LEN(), clamp(U, .8, 1.25) * 1.05, 7)
}
const anchorOf = w => clamp((W - 18 * U - w / 2) / W, .5, W < 700 ? .62 : .57)
const hash = s => { let h = 7; for (const c of String(s)) h = h * 31 + c.charCodeAt(0) | 0; return ((h >>> 0) % 997) / 997 }

function guestSize(g) {                 // 等着的那位站在线上多大
  const s = g.it.stand || {}, a = g.img ? g.img.width / g.img.height : (s.w || 3) / (s.h || 4); let h = (s.H || (g.it.own ? 170 : 190)) * U, w = h * a; const m = Math.min(1, W * (W < 700 ? .74 : .4) / w, (lineY - 60) / (h + (s.up || 0) * U)); g.h = h * m; g.w = w * m; g.foot = s.foot ?? 1; g.up = (s.up || 0) * U
}
const framed = w => /^frame\./.test(w.item || '')      // 从大画里自己框的那一块：没拍也有它的样子，站上去的就是他框的那块
const kept = w => w.hasThing && (w.how !== 'none' || framed(w))        // 手机上有它的样子
const saidOf = (w, t) => w.hasThing && w.how !== 'none' ? w.say || t : '这张在你的本子里。'
// 没拍的：他还站在线上，旁边那一笔蓝线画完了。每一张都不一样，一看就知道那天画的是谁
function stub(o) { if (o.g) return o.g; const it = itemOf(o.work.way + '/' + o.work.item); if (!it?.stand || !it.stand.img && !(it.own && o.work.own)) return null; const g = o.g = { it, key: it.key, own: o.work.own, flip: !!o.work.extra?.flip }; if (it.stand.cue) { g.cue = sampleCue(it.stand.cue); g.cue.k = 1; g.cue.on = true } let a = 0, b = 1; for (const p of g.cue?.parts || []) for (const [x] of p.pts) { a = Math.min(a, x); b = Math.max(b, x) } g.ext = g.flip ? [b - 1, -a] : [-a, b - 1]; return g }
function ownSize(o) {                    // 画过的站在线上多大：老画那位要和等着的时候一样大
  const w = o.work, it = itemOf(w.way + '/' + w.item), s = it?.stand; o.up = 0
  if (!kept(w)) { const g = stub(o); if (!g) { o.w = 60 * U; o.h = 78 * U; o.foot = 1; return } guestSize(g); o.gx = g.ext[0] * g.w; o.w = g.w * (1 + g.ext[0] + g.ext[1]); o.h = g.h; o.foot = g.foot; o.up = g.up; return }
  const a = w.size ? w.size[0] / w.size[1] : o.img ? o.img.width / o.img.height : .8, tall = !w.oldAt && s?.H && w.extra?.tall ? clamp(w.extra.tall * s.H, 58, 300) : 0
  let h = (w.oldAt && s?.H ? s.H / w.oldAt.h : tall || (w.shape === 'card' ? (a > 1.05 ? 150 : 232) : 176)) * U; const m = Math.min(1, W * (W < 700 ? .8 : .5) / (h * a), (lineY - 60) * .9 / h); o.h = h * m; o.w = h * a * m; o.foot = w.foot ?? 1
  if (s?.up > 0) o.up = Math.min((w.extra?.up || 0) * o.h, lineY - 70 - o.h)          // 会飞的，还在天上
}
function layout() {
  for (const g of guests) guestSize(g); for (const o of owns) ownSize(o)
  let x = -18 * U; for (const o of owns) { x -= o.w; o.x = x; x -= (34 + hash(o.work.id) * 40) * U }              // owns[0] 最新，往左越来越旧
  start = owns.length ? x - 26 * U : null; let c = 0; stops = []
  guests.forEach((g, i) => { c = i ? c + guests[i - 1].w / 2 + Math.max(W * .66, 230 * U) + g.w / 2 : g.w / 2 + 18 * U; g.x = c - g.w / 2; stops.push(c - (owns.length || i ? anchorOf(g.w) - .5 : 0) * W) })
  const l = guests[guests.length - 1]; post = l ? c + l.w / 2 + Math.max(W * .66, 230 * U) + 80 * U : 200; stops.push(post)
}
const leftEnd = () => owns.length ? Math.min(stops[0], (start ?? 0) + W * .5 - 40 * U) : stops[0]

// ———— 图 ————
// 主人自己画过的那位，从画本里拿；老画里的，从图里拿
async function picture(g) {
  if (g.it.own) { const b = await book.bit(g.own, 'self') || await book.bit(g.own, 'thing'); if (!b) return false; let c = await book.fromPNG(b); if (g.it.stand?.half) { const h = canvas(c.width / 2, c.height); h.getContext('2d').drawImage(c, 0, 0); c = h } g.img = c; g.body = bodyOf(c); guestSize(g); return true }
  const s = g.it.stand; if (!s?.img) return false; [g.img, g.body] = await Promise.all([loadImg(s.img), loadImg(s.body || s.img)]); return true
}
async function dressGuest(g) {
  try {
    if (!await picture(g)) return
    paint(g); if (g.it.stand?.cue) { g.cue = sampleCue(g.it.stand.cue); if (g.it.own) touchInk(g) }
    startCue(g)
  } catch (e) { console.warn('guest', g.key, e.message); g.bad = true; if (guests[k] === g && mode === 'road') show(k) } wake()
}
function touchInk(g) { const w = 80, h = Math.max(8, Math.round(80 * g.img.height / g.img.width)), c = shrink(g.img, w, h), d = c.getContext('2d').getImageData(0, 0, w, h).data, [px, py] = g.cue.parts[0].pts[0]; let best = 1e9, q = null; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 70 && (!g.it.stand?.half || x > w * .94)) { const D = (x / w - px) ** 2 + ((y / h - py) * h / w) ** 2; if (D < best) { best = D; q = [x / w, y / h] } } if (q) for (const p of g.cue.parts) for (const t of p.pts) { t[0] += q[0] - px; t[1] += q[1] - py } }
function paint(g) { g.card = card(g.img, g.body, g.w * dpr, g.h * dpr, g.it?.own || g.it?.card ? null : Pa.OLD); g.ready = true }
function sampleCue(d) {                  // 第一笔：把 0–1 的路径切成点。自己算（M L C S Q），浏览器量长路径会卡住画面
  const T = d.match(/[MLCSQ]|-?\d*\.?\d+(?:e-?\d+)?/gi) || [], out = []; let i = 0, c = '', x = 0, y = 0, px = 0, py = 0, P = null, L = 0; const num = () => +T[i++], pt = (X, Y) => { P.push([X, Y]); x = X; y = Y }
  const curve = (f, a) => { let n = 0, qx = x, qy = y; for (const [u, v] of a) { n += Math.hypot(u - qx, v - qy); qx = u; qy = v } const m = Math.max(2, Math.ceil(n / .016)), x0 = x, y0 = y; for (let k = 1; k <= m; k++) { const [u, v] = f(k / m, x0, y0); pt(u, v) } }
  while (i < T.length) {
    if (/[a-z]/i.test(T[i])) c = T[i++].toUpperCase()
    if (c === 'M') { P = []; out.push({ pts: P }); pt(num(), num()); px = x; py = y; c = 'L' }
    else if (c === 'L') { const u = num(), v = num(); curve((t, a, b) => [lerp(a, u, t), lerp(b, v, t)], [[u, v]]); px = x; py = y }
    else if (c === 'Q') { const a = num(), b = num(), u = num(), v = num(); curve((t, X, Y) => [(1 - t) ** 2 * X + 2 * t * (1 - t) * a + t * t * u, (1 - t) ** 2 * Y + 2 * t * (1 - t) * b + t * t * v], [[a, b], [u, v]]); px = a; py = b }
    else if (c === 'C' || c === 'S') { const a = c === 'S' ? 2 * x - px : num(), b = c === 'S' ? 2 * y - py : num(), e = num(), g = num(), u = num(), v = num(); curve((t, X, Y) => { const s = 1 - t; return [s ** 3 * X + 3 * s * s * t * a + 3 * s * t * t * e + t ** 3 * u, s ** 3 * Y + 3 * s * s * t * b + 3 * s * t * t * g + t ** 3 * v] }, [[a, b], [e, g], [u, v]]); px = e; py = g }
    else i++
  }
  for (const o of out) { let n = 0; for (let k = 1; k < o.pts.length; k++) n += Math.hypot(o.pts[k][0] - o.pts[k - 1][0], o.pts[k][1] - o.pts[k - 1][1]); o.from = L; o.len = Math.max(1, n * 1000); L += o.len } return { parts: out.filter(o => o.pts.length > 1), len: L, k: 0 }
}
const dressOwn = o => o.card || o.bad ? Promise.resolve() : o.busy ||= dress1(o).finally(() => { o.busy = null; wake() })
async function dress1(o) {               // 正在拿的图，大家等同一次；不能因为“已经在拿”就当成拿不到，不然画落下来那一下会被跳过
  try {
    const w = o.work
    if (kept(w)) { const b = await book.bit(w.id, 'thing'); if (!b) throw new Error('no picture'); o.img = await book.fromPNG(b); ownSize(o); o.card = flat(w) ? shrink(o.img, o.w * dpr, o.h * dpr) : card(o.img, bodyOf(o.img), o.w * dpr, o.h * dpr) }
    else { const g = stub(o); if (g) { if (!await picture(g)) throw new Error('no figure'); if (g.it.own && g.cue && !g.met) { touchInk(g); g.met = true } ownSize(o); paint(g) } o.card = g?.card || true }
  } catch (e) { console.warn('own', o.work.id, e.message); o.bad = true }
}
const flat = w => w.shape === 'card' && (!w.oldAt || (w.oldAt.w > .97 && w.oldAt.h > .97))      // 整张是一张卡片：到了线上翻个面
function drawNote(x, base) { const k1 = U, P = [[3, -77], [57, -78], [56, -2], [2, -1]]; ctx.strokeStyle = Pa.INK; ctx.fillStyle = Pa.PAPER; ctx.lineWidth = clamp(2.2 * U, 1.8, 3); ctx.lineJoin = 'round'; ctx.beginPath(); P.forEach(([a, b], i) => i ? ctx.lineTo(x + a * k1, base + b * k1) : ctx.moveTo(x + a * k1, base + b * k1)); ctx.closePath(); ctx.fill(); ctx.stroke() }      // 找不到图的，放一张白纸
function near() {                        // 只留屏幕附近的画，手机内存小
  const a = cam - W * 1.7, b = cam + W * 1.7; for (const o of owns) { const on = o.x + o.w > a && o.x < b; if (on && !o.card) dressOwn(o); else if (!on && o.card && !o.hot) drop1(o) }
}
const drop1 = o => { o.card = null; o.img = null; if (o.g) o.g.card = o.g.img = o.g.body = null }
function repaint() { for (const g of guests) if (g.img) { guestSize(g); paint(g) } for (const o of owns) drop1(o) }

// ———— 动 ————
function wake() { if (!raf) { last = now(); raf = requestAnimationFrame(tick) } }
function tween(ms, fn, ease = io) { if (RM) ms = Math.min(ms, 120); return new Promise(r => { tw.add({ t0: now(), ms, fn, ease, r }); wake() }) }
function tick(t) {
  raf = 0; const dt = Math.min(48, Math.max(1, t - last)); last = t; T = t; let busy = false
  for (const a of [...tw]) { const q = clamp((t - a.t0) / a.ms, 0, 1); a.fn(a.ease(q)); if (q === 1) { tw.delete(a); a.r() } else busy = true }
  if (hold && !dragging) busy = true
  if (dragging) { const d = target - cam; cam += d * (1 - Math.exp(-dt / 34)); if (Math.abs(d) > .1) busy = true }
  else if (Math.abs(vel) > .006) { cam += vel * dt; vel *= Math.exp(-dt / 620); const lo = leftEnd(); if (cam < lo) { cam = lerp(cam, lo, .2); vel *= .8 } busy = true; if (Math.abs(vel) <= .006) { vel = 0; settled() } }
  if (!RM) { const v = clamp((lastCam - cam) / dt, -6, 6); vSlow += (v - vSlow) * (1 - Math.exp(-dt / 210)); const L = clamp((v - vSlow) * -.02, -.03, .03); lean += (L - lean) * (1 - Math.exp(-dt / 90)); if (Math.abs(lean) > .0006 || Math.abs(vSlow) > .012) busy = true; else lean = vSlow = 0 } lastCam = cam
  { const q = pts.size && !RM ? 1 : 0, d = q - press.k; if (Math.abs(d) > .01) { press.k += d * (1 - Math.exp(-dt / (q ? 55 : 130))); busy = true } else press.k = q }
  for (let i = waves.length; i--;) if (T - waves[i].t > 1700) waves.splice(i, 1); else busy = true
  near(); draw(); if ((busy || tw.size) && !raf) raf = requestAnimationFrame(tick)
}
function yW(u) {                         // 线在 u 处高低多少
  let y = yAt(((u % LEN()) + LEN()) % LEN()); for (const w of waves) { const d = Math.abs(u - w.u), t = T - w.t - d / .62; if (t > 0) y += w.a * Math.exp(-t / 300 - d / (240 * U)) * Math.sin(t / 44) } return y
}
const yS = x => { let y = yW(x - W / 2 + cam); if (press.k) { const d = (x - press.x) / 40; if (d * d < 9) y += press.k * 4 * Math.exp(-d * d / 2) } if (far?.k < 1) { const d = (x - far.px) / (44 * U); if (d * d < 12) y -= (1 - far.k) * 20 * U * Math.exp(-d * d / 2) } return y }

// ———— 画 ————
function bg() { tile ||= ctx.createPattern(paperTile(dpr), 'repeat'); const q = 360, o = ((-cam % q) + q) % q; ctx.setTransform(1, 0, 0, 1, Math.round((o - q) * dpr), 0); ctx.fillStyle = tile; ctx.fillRect(0, 0, (W + q) * dpr, H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
function stand(im, cx, base, w, h, foot, { a = 1, tilt = 0, sx = 1, rot = 0 } = {}) {     // 一张剪下来的纸片，脚在 base；sx -1 翻个面；rot 绕着中间歪
  if (!im || a < .004) return; const s = lean + tilt; ctx.globalAlpha = a; ctx.setTransform(dpr, 0, -s * dpr, dpr, cx * dpr, base * dpr); if (rot) { ctx.translate(0, h * (.5 - foot)); ctx.rotate(rot); ctx.scale(sx, 1); ctx.drawImage(im, -w / 2, -h / 2, w, h) } else { ctx.scale(sx, 1); ctx.drawImage(im, -w / 2, -h * foot, w, h) } ctx.globalAlpha = 1; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}
function drawCue(g, x, y) {              // 第一笔：蓝的，慢慢画出来
  if (!g.cue || g.cue.k <= 0) return; const upto = g.cue.len * g.cue.k, w0 = clamp(2.5 * U, 2, 3.3); ctx.strokeStyle = ctx.fillStyle = Pa.INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; let tip = null
  for (const p of g.cue.parts) { const n = clamp((upto - p.from) / p.len, 0, 1) * (p.pts.length - 1); if (n <= 0) break; for (let i = 0; i < n; i++) { const m = g.flip ? v => 1 - v : v => v, A = [m(p.pts[i][0]), p.pts[i][1]], B = [m(p.pts[i + 1][0]), p.pts[i + 1][1]], f = Math.min(1, n - i), bx = lerp(A[0], B[0], f), by = lerp(A[1], B[1], f); ctx.lineWidth = w0 * (.86 + .26 * Math.abs(Math.sin(i * 1.7 + p.from))); ctx.beginPath(); ctx.moveTo(x + A[0] * g.w, y + A[1] * g.h); ctx.lineTo(x + bx * g.w, y + by * g.h); ctx.stroke(); tip = [x + bx * g.w, y + by * g.h] } }
  if (tip && g.cue.k < 1) { ctx.beginPath(); ctx.arc(tip[0], tip[1], w0 * .95, 0, 7); ctx.fill() }
}
function drawGuest(g) {
  if (!g.card || g.hide) return; const x = X(g.x) + (g.dx || 0), c = x + g.w / 2; if (x > W + 60 || x + g.w < -W) return
  const base = lineY + yS(c) + 1 - g.up + (g.dy || 0); stand(g.card, c, base, g.w, g.h, g.foot, { a: g.a ?? 1, tilt: g.tilt || 0 }); if ((g.a ?? 1) > .5 && !g.dx) { ctx.globalAlpha = g.cueA ?? 1; drawCue(g, c - g.w / 2, base - g.h * g.foot); ctx.globalAlpha = 1 }
}
function drawOwn(o) {
  const x = X(o.x); if (x > W + 40 || x + o.w < -40) return; if (o.scene) { o.scene(x); return }
  if (o.bad) { drawNote(x, lineY + yS(x + 30 * U)); return } if (!o.card) return
  if (!kept(o.work)) { const g = o.g; if (!g) return drawNote(x, lineY + yS(x + 30 * U)); const c = x + o.gx + g.w / 2, b = lineY + yS(c) + 1 - g.up; stand(g.card, c, b, g.w, g.h, g.foot, { sx: g.flip ? -1 : 1 }); drawCue(g, c - g.w / 2, b - g.h * g.foot); return }
  stand(o.card, x + o.w / 2, lineY + yS(x + o.w / 2) + 1 - (o.up || 0), o.w, o.h, o.foot)
}
const postHit = []
function drawPost() {                    // 路牌
  if (mode === 'first') return; const x = X(post); if (x > W + 200 || x < -200) return; const y0 = lineY + yS(x), k1 = U * clamp(1, .9, 1.2); ctx.strokeStyle = Pa.INK; ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = clamp(2.3 * U, 1.8, 3)
  const L = P => { ctx.beginPath(); P.forEach(([a, b], i) => i ? ctx.lineTo(x + a * k1, y0 + b * k1) : ctx.moveTo(x + a * k1, y0 + b * k1)); ctx.stroke() }
  L([[-4, 1], [-3, -84], [-5, -176], [-3.5, -236]]); L([[5, 1], [4, -96], [5.5, -170], [4, -237]]); L([[-4, -236], [1, -240], [5, -236]]); L([[-19, 2], [-11, -9], [-7, 1]]); L([[8, 2], [15, -12], [19, 1]])
  const B = (y, w, h, dir) => { const a = -w * .5 * (dir > 0 ? .8 : 1.2), b = a + w; ctx.fillStyle = Pa.PAPER; const P = dir > 0 ? [[a, y], [b, y + 1.5], [b + 20, y + h / 2], [b + 1, y + h], [a + 1, y + h - 1.5], [a, y]] : [[a, y + 1], [a - 20, y + h / 2], [a + 1, y + h], [b, y + h - 1.5], [b - 1, y], [a, y + 1]]; ctx.beginPath(); P.forEach(([p, q], i) => i ? ctx.lineTo(x + p * k1, y0 + q * k1) : ctx.moveTo(x + p * k1, y0 + q * k1)); ctx.fill(); ctx.stroke(); postHit.push([x + (a - 22) * k1, y0 + y * k1, x + (b + 22) * k1, y0 + (y + h) * k1]); return [x + (a + b) / 2 * k1, y0 + (y + h / 2) * k1] }
  postHit.length = 0; const p1 = B(-226, 172, 42, 1), p2 = B(-172, 116, 38, -1), p3 = B(-122, 116, 38, 1); ctx.fillStyle = Pa.INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = Math.round(17 * k1) + 'px Line, "PingFang SC", sans-serif'; ctx.fillText('什么时候画什么', p1[0], p1[1] + 1); ctx.fillText('每种画法', p2[0], p2[1] + 1); ctx.fillText('只想看看', p3[0], p3[1] + 1)
}
const farX = () => W < 700 ? W * .925 : W * .84, farS = g => clamp(46 * U / g.h, .1, .5) * (g.w > g.h * 1.3 ? .72 : 1)
function drawFar() { if (!far || !far.g.card) return; const g = far.g, s = lerp(farS(g), 1, far.k), x = far.px = lerp(farX(), X(g.x + g.w / 2), far.k), hop = far.hop || 0; stand(g.card, x, lineY + yS(x) + 1 - hop, g.w * s, g.h * s, g.foot, { a: lerp(.82, 1, far.k) * (far.a ?? 1), tilt: far.tilt || 0 }) }
function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.fillStyle = Pa.PAPER; ctx.fillRect(0, 0, W, H); bg()
  { const gap = 900 * U; let q = (((-cam + 330 * U) % gap) + gap) % gap; for (q -= gap; q < W + gap; q += gap) if (q > -40 && q < W + 40) crease(ctx, q, 0, H, .55) }
  const x0 = start != null ? Math.max(-6, X(start)) : -6, x1 = lineK < 1 ? lerp(-4, W + 10, lineK) : W + 6
  if (x1 > x0) inkLine(ctx, { x0, x1, toU: x => x - W / 2 + cam, toX: u => X(u), y: x => lineY + yS(x), w: clamp(2.4 * U, 2, 3.2), wrap: LEN(), color: Pa.INK })
  if (start != null && x0 > 0) { ctx.fillStyle = Pa.INK; ctx.beginPath(); ctx.ellipse(x0, lineY + yS(x0), 3.1 * U, 2.6 * U, .3, 0, 7); ctx.fill() }
  if (pre) { drawPre(); return }
  for (const o of owns) drawOwn(o); if (!far) for (const g of guests) drawGuest(g); else drawFar(); if (!far) drawPost()
}

// ———— 底下的话 ————
const tagEl = $('#tag'), sayEl = $('#say'), goEl = $('#go'), sizeEl = $('#size'), noteEl = $('#note'), actsEl = $('#acts')
async function put(el, t) { if (el.dataset.t === t) return; el.dataset.t = t; el.classList.add('off'); await wait(el.textContent ? (RM ? 0 : 200) : 0); if (el.dataset.t !== t) return; el.textContent = t; el.classList.toggle('off', !t); roomy() }
// 屏幕很矮、字放得很大，话放不下的时候：先收起不要紧的几句，不和按钮挤在一起
let rmT = 0; const groundEl = $('#ground'), roomy = () => { cancelAnimationFrame(rmT); rmT = requestAnimationFrame(() => {
  const B = [...actsEl.querySelectorAll('button')].map(b => b.getBoundingClientRect()), P = [noteEl, sizeEl, tagEl, sayEl, goEl], bad = () => P.some(p => { if (!p.textContent || !p.dataset.t) return false; const r = p.getBoundingClientRect(), y = r.bottom - 3; return r.height > 0 && (y > H || B.some(b => b.top + 8 < y && b.bottom > r.top && b.left < r.left + p.scrollWidth && b.right > r.left)) })
  groundEl.dataset.less = 0; for (let n = 1; n <= 3 && bad(); n++) groundEl.dataset.less = n }) }
const words = (tag = '', say = '', go = '', size = '', note = '') => { put(tagEl, tag); put(sayEl, say); put(goEl, go); put(sizeEl, size); put(noteEl, note) }
const under = x => app.style.setProperty('--gx', Math.round(clamp(x, 40, Math.max(40, W - 470))) + 'px')        // 宽的屏幕上，话站在他脚下，不站在别人脚下
let actKey = '', quiet = 0, doing = []
function acts(left, main) {              // 按钮刚换过的一小会儿不收点击，双击的第二下不会按到新按钮
  const all = [...left, main].filter(Boolean), key = all.map(b => b[0]).join('|'); doing = all.map(b => b[1]); if (key === actKey) return; if (actKey) quiet = now() + 300; actKey = key
  const L = document.createElement('div'), mk = (t, i, c) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = t; b.onclick = e => { if (e.detail && now() < quiet) return; doing[i]?.() }; return b }
  const n = left.filter(Boolean).length; all.slice(0, n).forEach((b, i) => L.append(mk(b[0], i, 'q'))); actsEl.replaceChildren(L, ...(main ? [mk(main[0], n, 'main')] : [])); roomy()
}

// ———— 路上 ————
let shownT = 0
function show(n) {                       // 停在第 n 位
  k = n; const g = guests[n]; app.dataset.at = n; clearTimeout(shownT)
  if (!g) { under(W / 2 - 90 * U); words('', '都不想画？', '挑一句像你现在的，或者只是看看。'); acts([['回到第一位', () => travel(0)]], ['什么时候画什么', () => pages.openWhen()]); return }
  if (g.bad) { under(X(g.x)); words('', '图没有到，网断了吗？'); acts([['换一位', () => travel(n + 1)]], ['再试一次', () => { g.bad = false; words(); acts([], null); dressGuest(g).then(() => { if (!g.bad && guests[k] === g && mode === 'road') show(k) }) }]); return }
  if (!g.ready) setTimeout(() => { if (guests[k] === g && !g.ready && !g.bad && mode === 'road') put(noteEl, '图在路上。') }, 2500)
  const st = stateOf(g.it.state), sz = g.it.size || '', on = half(g); under(X(g.x)); app.style.setProperty('--hang', Math.round(clamp((1 - g.foot) * g.h - g.up - 8, 0, 64)) + 'px'); words(st?.tag || '', g.it.say || '', on ? '画到一半，还在这里。' : g.it.go || '', sz && '在本子上，' + sz + (g.it.min ? '，大概' + about(g.it.min) : '') + '。', S.works.length && S.opens < 6 ? '翻一页，先把那条线接过来。' : ''); acts([['换一位', () => travel(n + 1)]], [on ? '接着画' : '画这个', () => enter(g)])
  shownT = setTimeout(() => { const s = S.seen[g.key] ||= {}; s.shown = Date.now(); if (S.hand) S.hand.k = Math.max(S.hand.k || 0, n); save('seen', 'hand') }, 1200)
  startCue(g)
}
function startCue(g) {                   // 第一笔慢慢画出来；图到得晚，就等图到了再画
  if (g.ready && guests[k] === g && noteEl.dataset.t === '图在路上。') put(noteEl, ''); if (!g.cue || g.cue.on || guests[k] !== g || mode !== 'road') return; g.cue.on = true
  wait(RM ? 0 : 320).then(() => tween(clamp(g.cue.len * 1.5, 520, 1300), t => { g.cue.k = Math.max(g.cue.k, t) }, t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2))
}
async function travel(n) { n = clamp(n, 0, stops.length - 1); if (far) return come(); vel = 0; clearTimeout(shownT); words(); acts([], null); const a = cam, b = stops[n], me = ++trip; await tween(clamp(420 + Math.abs(b - a) * .55, 480, 1050), t => { if (trip === me && !dragging) cam = a + (b - a) * t }, io); if (trip === me && !dragging) show(n) }
let trip = 0
function settled() {                     // 停下来：在右边就吸到最近的一位；在左边就看着画过的
  if (mode !== 'road') { if (mode === 'rest') restWords(); return }
  if (cam > stops[0] - W * .3) { let n = 0; stops.forEach((s, i) => { if (Math.abs(s - cam) < Math.abs(stops[n] - cam)) n = i }); if (Math.abs(stops[n] - cam) > 1) travel(n); else show(n) } else past()
}
function past() { k = -1; under(W * .12); const c = owns.map(o => [Math.abs(o.x + o.w / 2 - cam), o]).sort((a, b) => a[0] - b[0])[0]?.[1]; words('', c ? saidOf(c.work, '你画的。') : '', c && kept(c.work) ? '点一下，看大一点。' : ''); acts([], ['回到前面', () => travel(0)]) }

const to = u => forget() ? location.replace(u) : location.assign(u)          // 上面盖着一页的时候，让房间顶掉那一格历史，后退才不会多按一下
let owed = false                         // 该问一句「画在本子里了吗」，可是上面还盖着一页：等那一页收起来再问
const again1 = () => k < 0 && owns.length ? past() : show(clamp(k, 0, stops.length - 1))
const linkTo = (it, own, st) => linkOf(it, { own: own || '', st: st || it.state })
async function enter(g, st) {            // 进房间
  if (mode === 'go') return; mode = 'go'; clearTimeout(shownT); ss.set('ddx-from', '1'); ss.set('ddx-went', g.key); ss.set('ddx-own', g.own || null); S.open = { key: g.key, own: g.own || '', st: st || g.it.state || '', at: Date.now() }; if (S.hand && S.hand.list.some(h => h.key === g.key)) S.hand.took = g.key; await save('hand', 'open'); to(linkTo(g.it, g.own, st))
  setTimeout(() => { if (mode === 'go') mode = 'road' }, 2500)
}
pages.wire({ S, world, linkTo: (it, own, st) => linkTo(it, own, st), pickFor, another, itemOf, cardLink, enterItem(it, own, st) { enter({ it, own, key: it.key }, st) }, go(url) { ss.set('ddx-from', '1'); ss.set('ddx-went', null); to(url) }, async fresh() { const L = await book.list().catch(() => null); if (!L || sigs(L) === sigs(S.works)) return false; S.works = L; buildOwns(); layout(); wake(); return true }, async changed() { await recall(); if (mode === 'first' && S.works.length) { S.lined = true; save('lined'); lineK = 1; mode = 'wait'; return begin() } if (S.hand) S.hand.n = S.works.length; buildOwns(); layout(); if (cam < leftEnd()) cam = leftEnd(); if (mode === 'rest') return begin(); if (mode === 'road') again1(); wake() }, closed() { if (!owed) return; owed = false; const o = ask1(); if (o && mode === 'road') askOpen(o) }, async arrived(id) { await recall(); arrive(id) } })

// ———— 今天这三位 ————
function deal(next) { const h = S.hand, came = !next && h?.next && !h.took && h.n === S.works.length ? h.list?.[0]?.key || '' : '', l = choose({ ...world(), now: Date.now(), promised: came }), was = came && h.list[0].own; if (was && S.works.some(w => w.id === was)) for (const x of l) if (x.key === came) x.own = was; S.hand = { at: Date.now(), n: S.works.length, k: 0, list: l, next: !!next }; save('hand'); return l }
function handOk() { const h = S.hand; return h && h.n === S.works.length && Date.now() - h.at < 3 * 36e5 && h.list?.length && h.list.every(x => itemOf(x.key)) }
function buildGuests() { guests = (S.hand?.list || []).map(h => ({ key: h.key, own: h.own, it: itemOf(h.key) })).filter(g => g.it); guests.forEach(dressGuest) }
function buildOwns() { const was = new Map(owns.map(o => [o.work.id, o])); owns = [...S.works].reverse().map(w => { const o = was.get(w.id); if (o) { if (sig(o.work) !== sig(w)) { drop1(o); o.g = null; o.bad = false } o.work = w; return o } return { work: w } }) }
function finished(w) {                   // 记下来：谁画了，谁被推走了
  const key = w.way + '/' + w.item, s = S.seen[key] ||= {}; s.done = Date.now(); s.n = (s.n || 0) + 1; const h = S.hand, i = h ? h.list.findIndex(x => x.key === key) : -1
  if (i > 0) { const day = new Date().toLocaleDateString('sv'); for (const x of h.list.slice(0, i)) { const q = S.seen[x.key] ||= {}; q.days = [...new Set([...(q.days || []), day])].slice(-5) } const p = partOf(new Date()); const v = k => { const q = itemOf(k); return { way: q?.way, asks: q?.asks } }; (S.votes[p] ||= []).push({ down: v(h.list[0].key), up: v(key) }); S.votes[p] = S.votes[p].slice(-6); S.habit = learn(S.habit, S.votes, p) }
  save('seen', 'votes', 'habit')
}

// ———— 有人落到线上 ————
function handed(keep) { try { const b = JSON.parse(ss.get('ddx-box')); if (!keep) ss.set('ddx-box', null); return b && b.W === innerWidth && Math.abs(b.H - innerHeight) < 140 && b.w > 8 && b.h > 8 ? b : null } catch { return null } }       // 他在房间里最后站在哪里
// abs 他的脚在屏幕上多高（房间量好的）；mix 1 = 完全照房间的，0 = 站在这条线上
const spot = (g, box) => ({ cx: box ? box.x + box.w / 2 : anchorOf(g.w) * W, h: box ? box.h : g.h, dy: -(g.up || 0), abs: box ? box.y + box.h * (g.foot ?? 1) : 0, mix: box ? 1 : 0, r: box?.turn || 0 })
const footY = p => { const y = lineY + yS(clamp(p.cx, 0, W)) + 1 + p.dy; return p.mix ? lerp(y, p.abs, p.mix) : y }
// 刚从房间回来、画本还没翻开的那一下：先让他站在原地，屏幕上不要空着
let pre = null, born = 0
function preStand() { born = now()
  const key = ss.get('ddx-went'), it = key && !/\/frame\./.test(key) && itemOf(key); if (!ss.get('ddx-new')) return; mode = 'arrive'; app.dataset.mode = 'arrive'; lineK = 1; far = null; for (const e of [tagEl, sayEl, goEl, sizeEl, noteEl]) { e.dataset.t = ''; e.textContent = ''; e.classList.add('off') } acts([], null)
  if (!it) { pre = { g: null }; draw(); return } const g = guests.find(x => x.key === key) || { it, key, own: ss.get('ddx-own') || '' }; if (!g.w) guestSize(g); const box = handed(true); pre = { g, p: spot(g, box), turn: box?.flip ? -1 : 1 }; if (!g.ready) dressGuest(g); draw(); wake()
}
function drawPre() { const { g, p, turn } = pre; if (g?.card) stand(g.card, p.cx, footY(p), p.h * g.w / g.h, p.h, g.foot ?? 1, { sx: turn, rot: p.r }) }
async function arrive(id, now1 = false) {
  const w = S.works.find(x => x.id === id), box = handed(); if (!w) { pre = null; return begin() } if (S.open) { S.open = null; save('open') } mode = 'arrive'; app.dataset.mode = 'arrive'; pages.closeSheet(true); clearTimeout(shownT); trip++; words(); acts([], null); vel = 0; lineK = 1; S.lined = true; save('lined')
  const key = w.way + '/' + w.item, it = itemOf(key), first1 = now1 || !S.seen[key]?.done || Date.now() - w.at < 6e5; if (first1) finished(w); navigator.storage?.persist?.().catch(() => {})
  let old = pre?.g?.key === key ? pre.g : guests.find(g => g.key === key) || (it && { it, own: w.own, key }); if (framed(w)) old = null; if (old) { old.a = 1; old.dx = 0; if (!old.w) guestSize(old) }
  // 先占住场面：这一刻只有那条线，和还站在原地的那位。别的等一下再出来
  buildOwns(); const o = owns.find(x => x.work.id === id), newest = o === owns[0]; drop1(o); o.bad = false; o.hot = true; if (newest) deal(true); buildGuests(); layout()
  const camTo = () => o.x + o.w / 2 + (W < 700 ? .07 : .06) * W, F = old?.foot ?? 1, turn = w.extra?.flip ? -1 : 1
  let p = old ? spot(old, box) : null; const ghost = 1
  const he = () => { if (old?.card && p) stand(old.card, p.cx, footY(p) - (p.jump || 0), p.h * old.w / old.h, p.h, F, { a: ghost, sx: turn, rot: p.r }) }
  far = { g: {}, k: 0, a: 0, px: farX() }; o.scene = he; pre = null; const prev = owns[owns.indexOf(o) + 1], cam1 = camTo(); cam = lastCam = prev && p && newest ? clamp(prev.x + prev.w - (p.cx - p.h * old.w / old.h / 2 - 36 * U) + W / 2, cam1 - W, cam1 + W) : cam1; wake()
  if (old && !old.ready) await Promise.race([dressGuest(old), wait(1500)]); if (old) old.cueA = 0
  await dressOwn(o); const camA = cam; layout(); const camB = camTo(); if (o.bad || !o.card) { o.scene = null; o.hot = false; cam = camB; return rest(o, newest) }
  if (!old?.card) old = null; const OA = w.oldAt, none = !kept(w), me = box?.mine
  // 他最后站在哪里（镜头停下来以后）
  const L = W / 2 + o.x - camB, C = L + o.w / 2
  const q = !old ? null : none ? { cx: L + (o.gx || 0) + (o.g?.w || 0) / 2, h: o.g?.h || old.h, dy: -(o.g?.up || 0) } : OA || flat(w) ? null : { cx: C + o.w / 2 + old.w / 2 + 26 * U, h: old.h, dy: -(old.up || 0) }
  const land = a => { if (!RM) waves.push({ u: o.x + o.w / 2, t: now(), a: a * U }); buzz(14); wake() }
  // 画好的这一张，从哪里来：房间里它站在哪里，就从哪里来。不知道的，从上面落下来
  const from = () => { if (none) return null
    if (flat(w) && box) return { cx: box.x + box.w / 2, y: box.y + box.h * o.foot, s: box.h / o.h }
    if (OA && old && box) { const s = p.h / (OA.h * o.h); return { cx: p.cx - (OA.x + OA.w / 2 - .5) * o.w * s, y: footY(p) + (o.foot - (OA.y + OA.h * F)) * o.h * s, s } }
    if (me?.h > 4) return { cx: me.x + me.w / 2, y: me.y + me.h * o.foot, s: me.h / o.h }
    return { cx: C, y: lineY - lineY * .55, s: 1, fall: true } }, f0 = from(), m = f0 && { ...f0, a: f0.fall ? 1 : 0, up: 0 }, toY = () => lineY + yS(C) + 1 - (o.up || 0)
  const alone = OA || flat(w), pass = !RM && !alone && !none && !!old && !!f0 && !f0.fall      // alone：合在一起的一整张，老画那位也在里面。pass：两个是分开的，他从你画的后面一跳一跳走过去
  if (m) o.scene = () => { if (!alone || m.a < 1) he(); if (!m.fall || m.go) stand(o.card, m.cx, m.y - m.up, o.w * m.s, o.h * m.s, o.foot, { a: m.a }) }
  if (m && !m.fall) { if (now() - born < 520) m.a = 1; else await tween(170, t => { m.a = t }, t => t) }          // 两页正在交接的那一下，直接站上去，不要先不见再出来
  await wait(RM ? 30 : box ? 120 : 360); const p0 = p && { ...p }, up0 = old ? -(old.up || 0) : 0
  await tween(820, t => {
    cam = lerp(camA, camB, t); if (p && q) p = { ...p, cx: lerp(p0.cx, q.cx, t), h: lerp(p0.h, q.h, t), dy: lerp(p0.dy, up0, t), mix: p0.mix * (1 - t), r: p0.r * (1 - t), jump: pass ? Math.abs(Math.sin(t * Math.PI * 4)) * 8 * U : 0 }
    if (m && !m.fall) { m.cx = lerp(f0.cx, C, t); m.y = lerp(f0.y, toY(), t); m.s = lerp(f0.s, 1, t) }
  }, io); cam = camB; await wait(RM ? 20 : 90)
  if (none) {                            // 没拍：那一笔蓝线自己画完
    const g = o.g; if (g?.cue) { g.cue.k = 0; o.scene = () => { he(); if (old) drawCue(g, p.cx - g.w / 2, footY(p) - g.h * g.foot) }; await tween(clamp(g.cue.len * 1.3, 520, 1200), t => { g.cue.k = t }, t => t); g.cue.k = 1 } land(3)
  } else {
    if (m.fall) { m.go = true; if (alone && old) p = { ...p, cx: L + (OA ? (OA.x + OA.w / 2) * o.w : o.w / 2) }; const y0 = m.y; await tween(470, t => { m.y = lerp(y0, toY(), t) }, t => t * t) }
    else if (!RM) { m.y = toY(); await tween(230, t => { m.up = t * 20 * U }, out); await tween(200, t => { m.up = (1 - t) * 20 * U }, t => t * t) }       // 轻轻一跳，站稳
    land(8); await wait(RM ? 30 : 240)
    if (old && !alone) { await wait(RM ? 20 : 300); const x1 = p.cx; await tween(1700, t => { p.cx = x1 + t * W * 1.1; p.jump = Math.abs(Math.sin(t * Math.PI * 7)) * 7 * U }, inn) }       // 请来的那位，接着赶路
  }
  o.scene = null; o.hot = false; near(); wake(); rest(o, newest)
}
async function rest(o, newest = true) {  // 画完了：下一位还在远处
  under(W / 2 + o.x - cam); app.style.setProperty('--hang', Math.round(clamp((1 - (o.foot ?? 1)) * o.h - (o.up || 0) - 8, 0, 64)) + 'px'); const w = o.work
  if (!newest) { far = null; mode = 'road'; app.dataset.mode = 'road'; k = -1; words('', saidOf(w, '你画的。')); acts([], ['回到前面', () => travel(0)]); return }
  mode = 'rest'; app.dataset.mode = 'rest'; far = guests[0] ? { g: guests[0], k: 0, a: 0, px: farX() } : null
  words('', saidOf(w, '它站上来了。')); acts(restActs(w), null); if (far) tween(900, t => { if (far) far.a = t }); await wait(3400); if (mode !== 'rest') return
  put(goEl, '最后，把那条线拉到纸边，留给下次。'); await wait(5200); if (mode === 'rest' && far) put(sayEl, '下一位还在路上。')
}
const restActs = w => [['再画一个', come], w?.way && w.way !== 'free' && ['这样还能怎么玩', () => pages.openWay(w.way)]].filter(Boolean)
function restWords() { acts(restActs(owns[0]?.work), null) }
async function come() {                  // 叫他过来
  if (!far || far.busy) return; far.busy = true; words(); acts([], null); const a = cam, b = stops[0], f = far, me = ++trip
  await tween(1500, t => { f.k = t; f.hop = Math.abs(Math.sin(t * Math.PI * 6)) * 9 * U * (1 - t * .5); f.tilt = Math.sin(t * Math.PI * 6) * .03 * (1 - t); if (trip === me) cam = a + (b - a) * smooth(.15, 1, t) }, t => t); far = null; mode = 'road'; app.dataset.mode = 'road'; cam = b; show(0)
}

// ———— 开始 ————
const HOMEAPP = matchMedia('(display-mode: standalone)').matches || !!navigator.standalone, IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
async function first() {                 // 第一次：先画一条线。这一笔不会错
  if (location.protocol === 'https:' && IOS && !HOMEAPP && !S.homed) {           // iPhone 的浏览器隔一阵会自己清掉画，放到桌面的不会；两边的画又是分开存的，所以要先说
    mode = 'first'; app.dataset.mode = 'first'; lineK = 1; guests.forEach(g => { g.a = 0 }); wake(); under(W * .12); words('', '先把它放到桌面。', '点「分享」，选「添加到主屏幕」，再从桌面打开。看不到「分享」，就先点「…」。', '', '那样画过的才留得住。桌面上和这里，画是分开存的。'); acts([], ['先不放，直接画', () => { S.homed = true; save('homed'); first() }]); return
  }
  mode = 'first'; app.dataset.mode = 'first'; lineK = 0; guests.forEach(g => { g.a = 0 }); words(); acts([], null); wake(); await wait(500); if (mode !== 'first') return; under(W * .12); words('', '翻开本子，靠下边画一条线。', ''); await wait(700); if (mode !== 'first') return
  tween(RM ? 10 : 2200, t => { lineK = Math.max(lineK, t * .56) }, t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2); await wait(1500); if (mode !== 'first') return; put(goEl, '从左边画起，画到一半就停。歪的就好。'); acts([], ['画好了', async () => { if (mode !== 'first') return; mode = 'road'; app.dataset.mode = 'road'; S.lined = true; save('lined'); words(); acts([], null); { const a = lineK; tween(1100, t => { lineK = lerp(a, 1, t) }, io) } await walkIn(guests[0]); lineK = 1; show(0) }])
}
async function walkIn(g) { if (!g) return; await Promise.race([(async () => { while (!g.card) await wait(50) })(), wait(4000)]); const d = W - (X(g.x)) + 30; g.a = 1; g.dx = d; guests.forEach(q => { q.a = 1 }); await tween(1500, t => { g.dx = d * (1 - t); g.dy = -Math.abs(Math.sin(t * Math.PI * 7)) * 8 * U * (1 - t * .6); g.tilt = Math.sin(t * Math.PI * 7) * .03 * (1 - t) }, out); g.dx = g.dy = g.tilt = 0; wake() }
// 画完直接合上本子，是最自然的收尾。下次打开，先问一句他画好了没有，那条线上才不会少一张
const half = o => { const it = itemOf(o.key); return !!it && undone(read(keyOf(it.way, it.id, o.own)), it.id) }       // 手指画到一半的，还在
function ask1() {                        // 要不要问；不用问的顺手清掉
  const o = S.open; if (o) {
    const away = Date.now() - o.at, it = itemOf(o.key), clear = () => { S.open = null; save('open') }
    if (!it || away > 30 * 864e5 || (it.own && !S.works.some(w => w.id === o.own)) || S.works.some(w => w.at > o.at && w.way + '/' + w.item === o.key)) clear()          // 最后一样：其实已经画好、存好了，只是没点「放到那条线上」
    else if (away < 9e4 && !o.done) { if (!half(o)) clear(); return null }          // 只是看了一眼
    else return o
  }
  // 画到一半，又去看了别人一眼：隔了一阵，还是要提那张画到一半的
  const h = halves().find(x => Date.now() - x.at > 4 * 36e5 && x.at > S.hush && itemOf(x.way + '/' + x.item) && (!x.own || S.works.some(w => w.id === x.own))); return h ? { key: h.way + '/' + h.item, own: h.own, st: itemOf(h.way + '/' + h.item).state, at: h.at } : null
}
function askOpen(o) {
  const old1 = handOk() ? S.hand.list : choose(world()), him = itemOf(o.key), rest1 = old1.filter(h => h.key !== o.key && itemOf(h.key)?.way !== him.way).slice(0, 2); S.hand = { at: Date.now(), n: S.works.length, k: 0, list: [{ key: o.key, own: o.own, why: 'open' }, ...rest1], took: o.key }; save('hand')
  buildGuests(); layout(); far = null; cam = lastCam = stops[0]; for (const x of owns.slice(0, 3)) dressOwn(x); wake(); mode = 'road'; app.dataset.mode = 'road'; k = 0; app.dataset.at = 0; const g = guests[0], drawn = half(o), near1 = Date.now() - o.at < 3 * 36e5; under(X(g.x)); app.style.setProperty('--hang', Math.round(clamp((1 - g.foot) * g.h - g.up - 8, 0, 64)) + 'px')
  const no = () => { S.open = null; if (drawn) S.hush = Date.now(); save('open', 'hush'); show(0) }, it = him.card ? '这张' : '这位'
  if (drawn) { words('', near1 ? it + '画到一半，还在这里。' : '上次画到一半，还在这里。'); acts([['先不画', no]], ['接着画', () => enter(g, o.st)]) } else { words('', near1 ? it + '，画在本子里了吗？' : '上次' + it + '，画在本子里了吗？'); acts([['还没', no]], ['画好了', () => wrote(o)]) } startCue(g)
}
let writing = false
async function wrote(o) {
  if (mode !== 'road' || writing) return; writing = true; const it = itemOf(o.key), last1 = S.works.at(-1), late = Date.now() - o.at > 3 * 36e5, w = { id: book.uid(), v: 1, upd: Date.now(), at: Math.max(o.at, (last1?.at || 0) + 1), way: it.way, item: it.id, step: it.step || '', state: o.st || it.state || '', how: 'none', shape: 'thing', ink: null, thing: null, self: null, size: null, inkAt: null, oldAt: null, foot: 1, say: '', own: o.own || null, photo: null, extra: {} }
  try { await book.put(w) } catch (e) { writing = false; console.warn('wrote', e?.message); put(goEl, book.full(e) ? '满了，没存上。腾一点地方再按。' : '没存上，再按一次。'); return }
  S.works = await book.list().catch(() => S.works); writing = false; await arrive(w.id, true); if (late) { await wait(1600); if (mode === 'rest') come() }       // 隔了一阵才说的：说完了，今天的那位就走过来
}
const LOOK = ss.get('ddx-look') === '1'; ss.set('ddx-look', null); if (LOOK) { document.documentElement.classList.add('look'); $('#wall').textContent = '‹ 回去' }
async function begin() {                 // 平常打开
  const o1 = ask1(); buildOwns(); if (o1) return askOpen(o1); if (!handOk()) deal(); buildGuests(); layout(); far = null; const at = clamp(S.hand.took ? S.hand.list.findIndex(h => h.key === S.hand.took) : 0, 0, Math.max(0, guests.length - 1))
  cam = lastCam = stops[at] ?? 0; for (const o of owns.slice(0, 3)) dressOwn(o); wake(); if (!guests.length) { words('', '线在这里，人还没到。', '等一下再打开。'); return }
  if (!S.lined && !owns.length) return first(); mode = 'road'; app.dataset.mode = 'road'
  if (LOOK && owns.length) return lookBack(); if (cam === stops[at]) show(at)
}
// 从「我的」来的：是来看自己画过的，不是来被请去画的。最近几张排在眼前，新的那位先待在远处，等主人自己叫
function lookBack() {
  const o = owns[0]; cam = lastCam = Math.max(leftEnd(), o.x - W * .17); for (const x of owns.slice(0, 8)) dressOwn(x); under(W / 2 + o.x - cam); mode = 'rest'; app.dataset.mode = 'rest'; far = guests[0] ? { g: guests[0], k: 0, a: 0, px: farX() } : null; wake()
  words('', '你画过的，都站在这条线上。', owns.length > 2 ? '往右划，看更早的。' : ''); acts([['再画一个', come]], null)
}
async function boot() {
  size(); preStand(); try { await recall() } catch (e) { pre = null; console.warn('recall', e.message); lineK = 1; stops = [0]; wake(); under(W * .12); words('', '画本一时打不开。', '你画过的都还在，再试一次就好。'); acts([], ['再试一次', () => location.reload()]); return }
  document.fonts?.load('18px Line', '画').then(wake).catch(() => {}); const fresh = ss.get('ddx-new'); ss.set('ddx-new', null); ss.set('ddx-saved', null)
  if (fresh && S.works.some(w => w.id === fresh)) { buildGuestsFrom(); await arrive(fresh) } else { pre = null; await begin() }
  if (Date.now() - S.lastOpen > 36e5) S.opens++; S.lastOpen = Date.now(); save('opens', 'lastOpen')
}
function buildGuestsFrom() { if (S.hand) buildGuests(); layoutSafe() }
function layoutSafe() { if (!guests.length) { stops = [0]; post = 300 } layout() }

// 从房间回来（浏览器把这一页原样留着的时候）
addEventListener('pagereveal', () => { if (S.works.length || guests.length) preStand() })
const handNow = () => { try { return localStorage.getItem('ddx-hand') || '' } catch { return '' } }, HAND = handNow()
addEventListener('pageshow', async e => { if (!e.persisted) return; if (handNow() !== HAND) return location.reload() /* 在房间里换了左右手，图也要换一边 */; if (!pre) preStand(); mode = 'road'; const id = ss.get('ddx-new'); ss.set('ddx-new', null); ss.set('ddx-saved', null); pages.resumed(); await recall().catch(() => {}); if (id && S.works.some(w => w.id === id)) arrive(id); else { pre = null; app.dataset.mode = 'road'; const o1 = ask1(); if (o1 && pages.sheetOpen()) owed = true; else if (o1) askOpen(o1); else if (!handOk() && !far) begin(); else if (far) { mode = 'rest'; restWords() } else again1(); wake() } })

// 电脑上开着两个窗口：在另一个里画了，回到这一个，也要看得见
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || !['road', 'rest'].includes(mode)) return; const was = sigs(S.works), L = await book.list().catch(() => null); if (!L || sigs(L) === was || !['road', 'rest'].includes(mode)) return
  await recall().catch(() => {}); if (pages.sheetOpen()) { buildOwns(); layout(); wake(); pages.renew() } else begin()
})

// ———— 手指 ————
const pts = new Map(); let dragging = false, target = 0, g0 = null, hold = null
const XY = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
stage.addEventListener('pointerdown', e => { if (e.button > 0 || pts.size || mode === 'arrive' || mode === 'first' || mode === 'go') return; const p = XY(e); try { stage.setPointerCapture(e.pointerId) } catch {} pts.set(e.pointerId, p); stage.classList.add('held'); press.x = p.x; const run = Math.abs(vel) > .05; vel = 0; trip++; g0 = { ...p, cam, run, moved: false, h: [[e.timeStamp, p.x]] }; target = cam; wake() })
stage.addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId) || !g0) return; const p = XY(e); press.x = p.x; const dx = p.x - g0.x
  if (!g0.moved && Math.hypot(dx, p.y - g0.y) > 9) { if (far) { g0.moved = true; if (dx < -14 || true) { drop(e); if (dx < 0) come(); else { far = null; mode = 'road'; app.dataset.mode = 'road'; cam = Math.max(leftEnd(), cam); layout(); vel = -.6; wake() } return } } g0.moved = true; dragging = true; g0.x = p.x; g0.cam = cam; words(); acts([], null); clearTimeout(shownT) }
  if (dragging) { const lo = leftEnd(), hi = stops[stops.length - 1]; let c = g0.cam - (p.x - g0.x); if (c < lo) c = lo + (c - lo) * .3; if (c > hi) c = hi + (c - hi) * .3; target = c; g0.h.push([e.timeStamp, p.x]); while (g0.h.length > 2 && e.timeStamp - g0.h[0][0] > 90) g0.h.shift(); wake() }
})
function drop(e) { pts.delete(e.pointerId); if (!pts.size) stage.classList.remove('held') }
function up(e) {
  if (!pts.has(e.pointerId)) return; drop(e); const g = g0; g0 = null; if (!g) return
  if (dragging) {
    dragging = false; const a = g.h[0], b = g.h[g.h.length - 1], v = e.timeStamp - b[0] > 80 ? 0 : -(b[1] - a[1]) / Math.max(16, b[0] - a[0])
    if (cam > stops[0] - W * .45 || (v > .5 && cam > stops[0] - W * 1.2)) { const from = clamp(k, 0, stops.length - 1), near0 = stops.map((s, i) => [Math.abs(s - (cam + v * 190)), i]).sort((p, q) => p[0] - q[0])[0][1]; let n = near0; if (n === from && Math.abs(cam - g.cam) > 42) n = clamp(from + Math.sign(cam - g.cam), 0, stops.length - 1); if (owns.length && cam < stops[0] - W * .22 && v <= 0) { vel = clamp(v, -3, 0) || -.02; wake(); return } travel(n); return }
    vel = clamp(v * 1.05, -3.4, 3.4); if (Math.abs(vel) <= .006) { vel = 0; settled() } wake(); return
  }
  if (e.type !== 'pointerup' || g.moved || g.run) { if (g.run) settled(); return } tap(g.x, g.y); wake()
}
stage.addEventListener('touchend', e => { if (e.cancelable) e.preventDefault() }, { passive: false })          // 手指抬起来以后，浏览器还会补一下点击：不拦住，就会点到刚打开的那一页里的东西
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('contextmenu', e => e.preventDefault())
function tap(x, y) {
  if (y > lineY + 30) return; if (far) { if (x > W * .66) return come(); const o = owns[0]; if (o && x > X(o.x) - 10 && x < X(o.x) + o.w + 10) return pages.openWork(o.work); return }
  for (const g of guests) { const a = X(g.x); if (x > a - 26 && x < a + g.w + 46 && y > lineY - g.h - g.up - 30) { const i = guests.indexOf(g); return i === k ? enter(g) : travel(i) } }
  if (Math.abs(x - X(post)) < 130 * U && y > lineY - 260 * U) { const i = postHit.findIndex(r => x > r[0] && x < r[2] && y > r[1] - 6 && y < r[3] + 6); return i === 2 ? pages.look() : i === 1 ? pages.openWays() : pages.openWhen() }
  for (const o of owns) { const a = X(o.x); if (x > a - 12 && x < a + o.w + 12 && y > lineY - o.h - 20) return pages.openWork(o.work) }
}
stage.addEventListener('wheel', e => { e.preventDefault(); if (mode !== 'road' || dragging) return; const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (cam + d > stops[0] - 20 && k >= 0) { if (now() < (wheelT || 0) || Math.abs(d) < 8) return; const n = k + Math.sign(d); if (n >= 0) { wheelT = now() + 700; if (n < stops.length) travel(n); return } } trip++; if (k >= 0) { k = -1; words(); acts([], null) } clearTimeout(shownT); vel = clamp(vel + d * .0022, -3, 3); wake() }, { passive: false }); let wheelT = 0
addEventListener('keydown', e => {
  if (pages.sheetOpen()) { if (e.key === 'Escape') pages.up(); return } if (e.target.closest?.('button,a') && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; if (mode === 'rest') { if (e.key === 'ArrowRight' || e.key === 'Enter') come(); return } if (mode !== 'road') return
  if (e.key === 'ArrowRight') travel(Math.max(0, k + 1)); if (e.key === 'ArrowLeft') { if (k > 0) travel(k - 1); else if (owns.length) { trip++; words(); vel = -1.1; k = -1; wake() } } if (e.key === 'Enter') { if (guests[k]) doing[doing.length - 1]?.(); else if (k >= guests.length) pages.openWhen() }
})
$('#when').onclick = () => pages.openWhen(); $('#me').onclick = () => pages.openMine()
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (app.clientWidth === W && app.clientHeight === H) return; const n = k, r = mode; size(); repaint(); layout(); trip++; cam = lastCam = r === 'rest' && owns[0] ? owns[0].x + owns[0].w / 2 + .07 * W : n >= 0 ? stops[clamp(n, 0, stops.length - 1)] : Math.max(leftEnd(), Math.min(cam, stops[0])); vel = 0; pages.resized(); wake() }, 140) })
addEventListener('gesturestart', e => e.preventDefault())
window.__home = { S, get s() { return { mode, k, cam, stops, W, H, U, lineY, owns: owns.map(o => ({ id: o.work.id, x: Math.round(X(o.x)), w: Math.round(o.w), h: Math.round(o.h), card: !!o.card })), guests: guests.map(g => ({ key: g.key, own: g.own, x: Math.round(X(g.x)), w: Math.round(g.w), h: Math.round(g.h), ready: !!g.ready, cue: g.cue?.k })), far: far && { k: far.k }, post: X(post) } }, travel, come, enter, arrive, items: ITEMS, async set(...keys) { S.hand = { at: Date.now(), n: S.works.length, k: 0, list: keys.map(key => ({ key, own: '', why: 'test' })) }; await save('hand'); buildGuests(); layout(); cam = stops[0]; far = null; mode = 'road'; show(0); wake() } }
boot()
// 离线。正式网址上：画过一张以后，或者在这里停了半分钟，才开始存，不跟第一次打开抢网。再过一会儿，慢慢存站在那条线上的那些人；装到桌面以后，剩下的图也慢慢存。
// 自己电脑上（4173）：也存一份，黑窗口关了照样打得开；窗口开着的时候，永远拿最新的
const OWNPC = location.hostname === 'localhost' && location.port === '4173', TEST = new URLSearchParams(location.search).has('sw')
if ('serviceWorker' in navigator && (location.protocol === 'https:' || OWNPC || TEST)) {
  let on = false; const go = () => { if (on) return; on = true; navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(async () => { const r = await navigator.serviceWorker.ready, whole = OWNPC || HOMEAPP; if (whole || !navigator.connection?.saveData) setTimeout(() => r.active?.postMessage(whole ? 'fill' : 'near'), TEST ? 0 : OWNPC ? 4000 : 15000) }).catch(e => console.warn('sw', e.message)) }
  if (TEST || OWNPC || HOMEAPP) go(); else { setTimeout(go, 3e4); const t = setInterval(() => { if (on) clearInterval(t); else if (S.works.length && mode !== 'arrive') { clearInterval(t); setTimeout(go, 2500) } }, 2000) }
}
