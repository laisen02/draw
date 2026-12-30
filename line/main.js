import { GUESTS, TAILS, FIXES } from './data.js'
import { INK, INKRGB, PAPER, DPR, clamp, lerp, smooth, io, out, inn, canvas, loadImg, dropImg, stopImgs, card, shrink, hitMask, wobble, inkLine, hill, paperTile, crease, bodyOf, flip, tint } from './line.js'
import { makeBook } from './book.js'
import { ballpoint } from '../shared/pen.js'
import { takeDrawing } from '../shared/photo.js'
import { zoomable } from '../shared/zoom.js'
import { keepAwake } from '../shared/wake.js'
import { hosted, item, step, byFinger, keep, amend, leave as toLine, savedHere, redo, ownId, ownWork, get, list, fromPNG, MOUSE, SAY, unsaved, keys, sit } from '../shared/room.js'
import { keyOf, read, write, drop } from '../shared/draft.js'
import { over } from '../shared/back.js'
import { items } from './items.js'

const $ = q => document.querySelector(q), app = $('#app'), low = $('#low'), farB = $('#far'), stage = $('#stage'), ctx = stage.getContext('2d'), sayEl = $('#say'), howEl = $('#how'), actsEl = $('#acts'), corner = $('#corner'), penEl = $('#pen'), sheet = $('#sheet')
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches
const store = { get(k) { try { return JSON.parse(localStorage.getItem('ddx-line-' + k)) } catch { return null } }, set(k, v) { try { localStorage.setItem('ddx-line-' + k, JSON.stringify(v)) } catch {} } }
const buzz = n => { try { navigator.vibrate?.(n) } catch {} }
const wait = ms => new Promise(r => setTimeout(r, ms)), now = () => performance.now()

// ———— 场上的东西 ————
// 世界坐标：一张很长的纸，1 = 镜头不远不近时的 1 像素。屏幕 x = W/2 + (世界 x - W/2) * vz，线永远在 lineY
let W = 0, H = 0, dpr = 1, U = 1, lineY = 600, Z = .6
let mode = 'road'                       // road 路上 | pick 留下 | tail 下一页 | try 手指画 | book 翻开 | leaving 过场
let pos = 0, vel = 0, target = 0, dragging = false, everPushed = false, pushedFar = 0, lean = 0, vSlow = 0, lastPos = 0
let land = false, lineB = 600            // 从那条线来、手机横着：字和按钮放到右边，人用满高度。lineB 路上那条线的高度
let vz = .6, cam = null, fog = 0        // vz 镜头远近；cam 有值时镜头由过场控制；fog 别人淡掉多少（画画的时候）
let reveal = RM ? 1 : 0, leave = 0, leaveFrom = 0, tile = null, haze = 0, yAt = () => 0, dips = []
let farK = 0, creaseO = 0, ride = null  // farK 远处的人露多少（手机上第一次推之前先不露，画面干净）；ride 开场：线把一队人带进来
const LEN = { near: 4000, mid: 1800, sky: 1500 }, SPEED = { near: 1, mid: .66, sky: .42 }, OFF = { near: 0, mid: 0, sky: 0 }
const guests = GUESTS.filter(g => g.z !== 'book').map(g => ({ ...g, h0: g.h, h: g.rh, fade: 0, card: null })), byId = Object.fromEntries(guests.map(g => [g.id, g]))
const owns = []                         // 主人自己画的，新的在前

// 近处的人按这个次序走；数字是空位的号码：线上永远只空着一个位子
const ORDER = ['baker', 0, 'mouse', 'elephant', 'doctor', 1, 'tiger', 'snailtamer', 'coblenz', 'spotdog', 'trot', 2, 'hathorse', 'whale', 'soldier', 'poodle', 3, 'owl', 'stilts', 'callothat', 'elesnail', 'hare']
const BEFORE = { baker: 46, mouse: 6, elephant: 14, doctor: 40, tiger: 40, snailtamer: 46, coblenz: 12, spotdog: 58, trot: 34, hathorse: 60, whale: 36, soldier: 96, poodle: 30, owl: 40, stilts: 58, callothat: 84, elesnail: 64, hare: 36 }
const FARS = ['carriage', 'packhorse', 'bottles'], SKY = { swallows: 350, balloon: 268 }, RISE = 42, SIDE = 34
const HEAVY = { elephant: 5.2, snailtamer: 4, doctor: 1.8, soldier: 2.8, spotdog: 1.4, elesnail: 2.4, trot: 1.6, hathorse: 1.4 }
const slotC = [0, 0, 0, 0]
const GAP = () => 186 * U, freeSlot = () => { const k = [0, 1, 2, 3].find(k => !owns.some(o => o.slot === k)); return k ?? null }
const slotW = o => lerp(o.w0 ?? GAP(), o.ww + 2 * SIDE * U, o.close ?? 1)

function place() {                      // 谁站在哪里
  let x = 0; const gap = freeSlot(); dips.length = 0
  for (const id of ORDER) {
    if (typeof id === 'number') { const o = owns.find(o => o.slot === id), w = o ? slotW(o) : id === gap ? GAP() : 0; slotC[id] = x + w / 2; if (o) o.x = slotC[id] - o.ww / 2 + (o.off || 0); x += w; continue }
    const g = byId[id], after = typeof ORDER[(ORDER.indexOf(id) + ORDER.length - 1) % ORDER.length] === 'number'; x += (after ? BEFORE[id] * .3 : BEFORE[id]) * U; g.x = x; x += g.ww
    if (HEAVY[id]) dips.push({ x: g.x + g.ww * .5, s: g.ww * .42, a: HEAVY[id] * U })
  }
  LEN.near = x; byId.lautrec.x = byId.coblenz.x + byId.coblenz.ww * .44                 // 小狗从长腿底下走
}
function layout() {
  for (const g of guests) { g.hh = g.h * U * .9; g.ww = g.hh * g.w / g.h0; g.yoff = SKY[g.id] ? -Math.min(SKY[g.id] * U, (lineB - 58) / Z - g.hh) : g.z === 'mid' ? -RISE * U : 0 }
  place(); yAt = wobble(LEN.near, clamp(U, .8, 1.25) * .8 / Math.sqrt(Z), 7, dips)
  const view = W / Z, D = Math.max(view * .7, 520 * U); LEN.mid = D * FARS.length; FARS.forEach((id, i) => { byId[id].x = i * D })
  const S = Math.max(view * .95, 620 * U); LEN.sky = S * 2; byId.swallows.x = 0; byId.balloon.x = S
}
const wrap = (s, L, lo) => ((s - lo) % L + L) % L + lo
let vx0 = 0, vx1 = 0
function sx(g) {
  const L = LEN[g.z], s = W / 2 + g.x + pos * SPEED[g.z] + OFF[g.z]
  if (ride && g.z === 'near' && !g.own) return ride.lead.has(g.id) ? s - L : s          // 开场时大家从右边依次进来，不绕圈
  return wrap(s, L, vx0 - g.ww - 30)
}
// ———— 线：手抖、重的人压一点、拇指压一点、有人落下来会荡开 ————
const waves = [], press = { x: 0, k: 0 }; let gapSag = 0, T = 0
function lineW(x) {                     // 世界坐标里，x 处的线高低多少
  const u = x - W / 2 - pos; let y = yAt(wrap(u, LEN.near, 0))
  const near = v => { let d = Math.abs(wrap(u - v, LEN.near, -LEN.near / 2)); return d }
  for (const o of owns) if (o.sag && !o.yoff) { const d = near(o.x + o.ww / 2) / (o.ww * .42 + 16 * U); if (d < 3) y += o.sag * 3.4 * U * Math.exp(-d * d / 2) }
  if (gapSag) { const k = freeSlot(); if (k != null) { const d = near(slotC[k]) / (46 * U); if (d < 3) y += gapSag * Math.exp(-d * d / 2) } }
  for (const w of waves) { const d = near(w.u), t = T - w.t - d / (.62 * U); if (t > 0) y += w.a * Math.exp(-t / 300 - d / (250 * U)) * Math.sin(t / 44) }
  return y
}
function lineS(x) {                     // 屏幕上 x 处
  let y = lineW(W / 2 + (x - W / 2) / vz) * vz; if (press.k) { const d = (x - press.x) / 40; if (d * d < 9) y += press.k * 4.2 * Math.exp(-d * d / 2) }
  if (P && P.hill) { const d = (x - P.hx) / P.hs; if (d * d < 12) y -= P.hill * Math.exp(-d * d / 2) }
  return y
}
const X = x => W / 2 + (x - W / 2) * vz

function size() {
  W = app.clientWidth; H = app.clientHeight; dpr = DPR(); if (W * H * dpr * dpr > 9e6) dpr = Math.max(1, Math.sqrt(9e6 / (W * H)))
  land = hosted && H < 480 && W >= 560; lineB = Math.round(H - (!hosted ? clamp(H * .255, 162, 250) : H < 480 ? clamp(H * .36, 126, 170) : clamp(H * .335, 212, 330)))      // 从那条线来的，线和首页一样高
  U = clamp(hosted ? Math.min((lineB - 58) / 440, W / 390) : Math.min(lineB / 620, Math.max(W / 372, .5)), .66, 1.5)
  Z = clamp(W / (U * (W < 700 ? 668 : 860)), .5, .92); if (cam == null) vz = Z
  stage.width = Math.round(W * dpr); stage.height = Math.round(H * dpr); setLine(land && P ? lineL() : lineB); tile = null; vx0 = W / 2 - W / 2 / vz; vx1 = W / 2 + W / 2 / vz
}

const lineL = () => H - 40, sL = () => land && P ? 96 : 0, sR = () => land && P ? Math.round(W * .61) : W, midX = () => (sL() + sR()) / 2         // 画的地方：左边到哪里，右边到哪里
function setLine(y) { lineY = y; app.style.setProperty('--line', y + 'px'); app.classList.toggle('side', land && !!P); app.style.setProperty('--sr', Math.round(W * .61) + 'px') }

// ———— 图：路上只用小的那版，留下谁才拿他的大图 ————
const OLD = '#1b1a18'                      // 从线上来的时候，老画是黑的，蓝的只有笔
const pic = (g, k) => loadImg(g.id + k).then(i => { const j = g.flip ? (i.flipped ||= flip(i)) : i; return hosted && k !== '.b' ? (i.black ||= tint(shrink(j, j.naturalWidth || j.width, j.naturalHeight || j.height), OLD)) : j })
async function makeCard(g, z = Z) {
  const key = Math.round(g.hh * dpr * z); if (g.cardKey === key) return; g.cardKey = key
  if (g.own) { g.card = card(g.img, g.body, g.ww * dpr * z, g.hh * dpr * z); g.fade = 1; g.hit ||= hitMask(g.body); wake(); return }
  const [ink, body] = await Promise.all([pic(g, g.z === 'mid' ? '.f' : z > Z * 1.4 ? '' : '.r'), pic(g, '.b')]); if (g.cardKey !== key) return
  g.hit ||= hitMask(body); g.card = card(ink, body, g.ww * dpr * z, g.hh * dpr * z); wake()
}
const FIRST = ['baker', 'mouse', 'elephant', 'hare', 'swallows', 'doctor', 'elesnail']
async function loadAll() { const q = [...FIRST, ...guests.map(g => g.id).filter(id => !FIRST.includes(id))]; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const g = byId[q.shift()]; for (let i = 0; i < 3; i++) try { await makeCard(g); break } catch { g.cardKey = 0; if (i === 2) lost++; await wait(500 * (i + 1)) } } })) }
let lost = 0                              // 几位的图试了三次都没来

// ———— 动起来 ————
const tw = new Set(); let raf = 0, last = 0
function wake() { if (!raf) { last = now(); raf = requestAnimationFrame(tick) } }
let rush = false, rushT = 0; const skips = new Set()       // 点一下屏幕：正在演的直接走完
const beat = ms => rush ? Promise.resolve() : new Promise(r => { const f = () => { skips.delete(f); clearTimeout(t); r() }, t = setTimeout(f, ms); skips.add(f) })
function hurry() { if (!busyH || mode !== 'leaving' || saving || now() - rushT < 320) return; rush = true; for (const f of [...skips]) f(); wake() }
function tween(ms, fn, ease = io) { if (RM) ms = Math.min(ms, 140); return new Promise(r => { tw.add({ t0: now(), ms, fn, ease, r }); wake() }) }
let hold = null, dimK = 0, dimG = null, zoomedUI = false, creaseK = .7
function tick(t) {
  raf = 0; const dt = Math.min(48, Math.max(1, t - last)); last = t; T = t; let busy = false
  for (const a of [...tw]) { const k = rush ? 1 : clamp((t - a.t0) / a.ms, 0, 1); a.fn(a.ease(k)); if (k === 1) { tw.delete(a); a.r() } else busy = true }
  if (mode === 'road') {
    if (dragging) { const d = target - pos; pos += d * (1 - Math.exp(-dt / 34)); if (Math.abs(d) > .1) busy = true }
    else if (Math.abs(vel) > .008) { pos += vel * dt; vel *= Math.exp(-dt / 680); if (Math.abs(vel) < .09) vel *= Math.exp(-dt / 260); busy = true; if (Math.abs(vel) <= .008) { vel = 0; settled() } }
    if (hold && !hold.done) { hold.k = clamp((t - hold.t0 - 110) / 400, 0, 1); busy = true; if (hold.k > .08 && !hold.pre && !hold.g.own) { hold.pre = 1; for (const k of ['', '.f', hold.g.mw ? '.m' : '.b']) pic(hold.g, k).catch(() => {}) } if (hold.k === 1) { hold.done = true; pick(hold.g) } }
    else if (!hold && dimK > 0) { dimK = Math.max(0, dimK - dt / 200); busy = true }
    if (hold) dimK = Math.max(dimK, hold.k); else if (dimK === 0) dimG = null
  }
  // 镜头：推得快就退一点，看得见一队人
  const want = cam ?? (mode === 'road' && !hold && !RM ? Z * (1 - .14 * smooth(1.1, 4, Math.abs(vel))) : Z), dz = want - vz
  if (cam != null) vz = cam; else if (Math.abs(dz) > .0008) { vz += dz * (1 - Math.exp(-dt / (dz < 0 ? 330 : 620))); busy = true } else vz = Z
  // 纸片有一点重量：起步时头往后，停下时头往前，脚不离线
  if (!RM) { const v = clamp((pos - lastPos) / dt, -6, 6); vSlow += (v - vSlow) * (1 - Math.exp(-dt / 210)); const L = mode === 'road' || mode === 'try' ? clamp((v - vSlow) * -.022, -.034, .034) : 0; lean += (L - lean) * (1 - Math.exp(-dt / 90)); if (Math.abs(lean) > .0006 || Math.abs(vSlow) > .012) busy = true; else lean = vSlow = 0 } lastPos = pos
  { const k = pts.size && (mode === 'road') && !RM ? 1 : 0, d = k - press.k; if (Math.abs(d) > .01) { press.k += d * (1 - Math.exp(-dt / (k ? 55 : 130))); busy = true } else press.k = k }
  { const k = W >= 700 || everPushed ? 1 : 0, d = k - farK; if (Math.abs(d) > .01) { farK += d * (1 - Math.exp(-dt / 320)); busy = true } else farK = k }
  for (let i = waves.length; i--;) if (T - waves[i].t > 1700) waves.splice(i, 1); else busy = true
  { const c = tailOn ? 0 : P && hosted ? .32 : P && mode === 'pick' ? .16 : .7, d = c - creaseK; if (Math.abs(d) > .004) { creaseK += d * (1 - Math.exp(-dt / 260)); busy = true } else creaseK = c }
  for (const g of guests) if (g.card && g.fade < 1) { g.fade = Math.min(1, g.fade + dt / 260); busy = true }
  if (P) busy = stepPick(t, dt) || busy
  const zd = !!P && P.z.s > 1.04; if (zd !== zoomedUI) { zoomedUI = zd; app.classList.toggle('zoomed', zd) }
  if (mode === 'tail') busy = stepTail(dt) || busy
  if (mode === 'book' && book) busy = book.step(t, dt) || busy
  draw(t); if (busy || tw.size) { if (!raf) raf = requestAnimationFrame(tick) }
}

// ———— 画出来 ————
function bg(offset) {
  tile ||= ctx.createPattern(paperTile(dpr), 'repeat')
  const S = 360, o = ((offset % S) + S) % S; ctx.save(); ctx.setTransform(1, 0, 0, 1, Math.round((o - S) * dpr), 0); ctx.fillStyle = tile; ctx.fillRect(0, 0, (W + S) * dpr, H * dpr); ctx.restore()
}
function creases(offset, gap, k) { if (k < .02) return; let x = ((offset % gap) + gap) % gap; for (x -= gap * 2; x < vx1 + gap; x += gap) { const q = X(x); if (q > -40 && q < W + 40) crease(ctx, q, 0, H, k) } }
const base = (g, x) => g.z === 'near' && !(g.own && g.yoff) ? lineW(x + g.ww / 2) + 1.2 * U + (g.yoff || 0) + (g.drop || 0) : (g.yoff || 0) + (g.drop || 0)      // 脚底离线多高
function paperMan(g, x, y, a, grow = 1) { // x 左边、y 脚底，都是世界坐标
  if (!g.card || a <= .004) return
  const k = vz * grow, w = g.ww * k, h = g.hh * k, f = g.foot * h, still = Math.abs(lean) < .0006 && grow === 1; let l = X(x + g.ww / 2) - w / 2, t = lineY + y * vz - f; if (still) { l = Math.round(l * dpr) / dpr; t = Math.round(t * dpr) / dpr }
  const s = g.yoff && !g.own ? 0 : lean; ctx.setTransform(dpr, 0, -s * dpr, dpr, (l + s * f) * dpr, t * dpr); ctx.globalAlpha = a * g.fade; ctx.drawImage(g.card, 0, 0, w, h); ctx.globalAlpha = 1; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}
const away = (g, x) => { if (!leave || g.stay) return 0; const c = x + g.ww / 2 - leaveFrom; return (c < 0 ? -1 : 1) * leave * ((vx1 - vx0) * .62 + 330 * U) }
const dim = g => dimG && g !== dimG ? 1 - dimK * .66 : 1
let crowdN = []
function show(g) {
  if (P && g === P.g) return; if (g.hide) return
  let x = sx(g); if (g.wait) { if (x > vx1 || x + g.ww < vx0) { if (!ride) g.wait = false } if (g.wait && !(ride && x <= vx1 + 4)) return; if (ride) g.wait = false }
  x += away(g, x); if (x > vx1 + 8 || x + g.ww < vx0 - 8) return
  let a = dim(g) * (g.own ? 1 : 1 - fog * .8)
  if (g.z === 'near') { paperMan(g, x, base(g, x), a, g === dimG ? 1 + dimK * .045 : 1); return }
  a *= haze * (1 - fog); if (g.z === 'mid') { a *= farK;         // 远处的人站在自己的小坡上；被近处的人挡住就先不出现
    let over = 0; for (const [l, r] of crowdN) over += Math.max(0, Math.min(r, x + g.ww) - Math.max(l, x)); a *= (1 - smooth(.28, .6, over / g.ww)) * .72
    g.seen = a; if (a < .01) return; hill(ctx, X(x + g.ww * .52), lineY + (g.yoff + 1) * vz, g.ww * .95 * vz, 17 * U * vz, 1.5, a * .8)
  } else a *= .9
  paperMan(g, x, g.yoff, a, g === dimG ? 1 + dimK * .045 : 1)
}
function draw(t) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingQuality = 'high'
  if (mode === 'book' && book) { book.draw(ctx, t); return }
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H); vx0 = W / 2 - W / 2 / vz; vx1 = W / 2 + W / 2 / vz
  if (P) pickGeom(); const z = P?.z, zoomed = P && z.s > 1.001; bg((pos + tailShift) * vz)
  if (zoomed) { ctx.save(); ctx.beginPath(); ctx.setTransform(dpr * z.s, 0, 0, dpr * z.s, z.x * dpr, z.y * dpr) }
  if (leave < 1 && !zoomed) {
    crowdN = guests.concat(owns).filter(g => g.z === 'near' && g.hh > 62 * U && !g.wait).map(g => { const x = sx(g); return [x - 6, x + g.ww + 6] }); { const k = freeSlot(); if (k != null && !everPushed) { const c = wrap(W / 2 + slotC[k] + pos, LEN.near, vx0 - GAP()); crowdN.push([c - GAP() / 2, c + GAP() / 2]) } }
    for (const g of guests) if (g.z === 'sky') show(g); for (const g of guests) if (g.z === 'mid') show(g)
  }
  if (tailOn) pagesUnder()
  const L = LEN.near, o = W / 2 + pos + tailShift / vz, x1 = reveal < 1 ? reveal * (W + 20) - 8 : W + 6
  if (x1 > 0) inkLine(ctx, { x0: zoomed ? Math.max(-6, -z.x / z.s - 8) : -6, x1: zoomed ? Math.min(W + 6, (W - z.x) / z.s + 8) : x1, toU: x => W / 2 + (x - W / 2) / vz - o, toX: u => X(u + o), y: x => lineY + lineS(x), w: hosted ? clamp(2.4 * U, 2, 3.2) : clamp(2.3 * U, 2, 2.9), wrap: L })
  if (leave < 1 && !zoomed) for (const g of guests) if (g.z === 'near') show(g)
  if (!zoomed) for (const g of owns) if (leave < 1 || g.stay) show(g)
  if (baked?.canvas && mode === 'try') ctx.drawImage(baked.canvas, X(W / 2 + baked.x), lineY - baked.up * vz, baked.w * vz, baked.h * vz)
  if (tailOn) drawTails()
  if (P) drawPick(); if (N) drawN(); if (zoomed) ctx.restore()
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (!zoomed) creases(pos + creaseO + tailShift / vz, 940 * U, creaseK * (1 - fog))
}

// ———— 底下那句话 ————
let sayTok = 0
async function put(el, t) { if (el.dataset.t === t) return; el.dataset.t = t; el.classList.add('off'); await wait(el.textContent ? (RM ? 0 : 240) : 0); if (el.dataset.t !== t) return; el.textContent = t; el.classList.toggle('off', !t) }
async function say(...seq) { const tok = ++sayTok; for (const s of seq) { if (tok !== sayTok) return; const [t, ms] = Array.isArray(s) ? s : [s, 0]; put(sayEl, t); if (ms) await wait(ms) } }
const how = t => put(howEl, t || '')
let actKey = '', quiet = 0, cornerQuiet = 0                         // 按钮刚换过的一小会儿不收点击：双击的第二下不会按到新按钮
function acts(left, right) {
  farUI(); const key = [...left, right].filter(Boolean).map(b => typeof b === 'string' ? b : b[0]).join('|'); if (key === actKey) return; if (actKey) quiet = now() + 320; actKey = key; actsEl.replaceChildren(); actsEl.classList.remove('two'); low.scrollTop = 0
  const L = document.createElement('div'); for (const b of left) if (b) L.append(typeof b === 'string' ? el('small', '', b) : btn(b[0], b[1], 'q', 1)); actsEl.append(L); if (right) actsEl.append(btn(right[0], right[1], 'go', 1))
}
// 刚画完一笔马上点按钮，浏览器偶尔只给 pointerup、不给 click：等一下，没来就自己补
let touchNo = 0, ranFor = -1                 // 一次按下只算一次，不管 click 来不来、来两次
addEventListener('pointerdown', () => { touchNo++ }, true)
function btn(t, f, c, guard) {
  const b = document.createElement('button'); b.className = c; b.textContent = t; let timer = 0, down = 0
  const run = n => { clearTimeout(timer); timer = 0; if (n === ranFor) return; ranFor = n; if (guard && down < quiet + (guard > 1 ? guard : 0)) return; f() }
  b.onpointerdown = () => { down = now() }
  b.onclick = e => { e.stopPropagation(); e.detail === 0 ? f() : run(touchNo) }            // detail 0：键盘按的
  b.onpointerup = e => { if (e.pointerType === 'mouse') return; const r = b.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return; const n = touchNo; clearTimeout(timer); timer = setTimeout(() => { if (timer && b.isConnected) run(n) }, 140) }
  return b
}
function setCorner(t, f) { if (corner.textContent !== t) cornerQuiet = now() + 560; corner.textContent = t; corner.onclick = e => { if (e.detail && now() < cornerQuiet) return; f?.() } }

let idle = 0
function resetIdle(ms = 4000) { clearTimeout(idle); idle = setTimeout(() => { if (mode !== 'road' || ride || dragging || Math.abs(vel) > .01 || noPics()) return resetIdle(1500); if (everPushed) say('喜欢谁，按住。') }, ms) }

// ———— 路上 ————
function roadUI() {
  app.dataset.mode = 'road'; keepAwake(false); if (hosted) { farUI(); hostRoad(); return } how(''); setCorner('翻开看看', openBook)
  acts(owns.length ? [['再画一个', startTry], ['拍下纸上那个', fromPhoto]] : [['没有纸笔？先用手指试', startTry]], null)
}
function push(v) { everPushed = true; stopRide(); vel = v; wake(); roadUI(); resetIdle() }
let ownStory = 0
const seenPart = g => { const x = sx(g); return clamp((Math.min(vx1, x + g.ww) - Math.max(vx0, x)) / g.ww, 0, 1) }
function settled() {
  resetIdle(4000); if (ownStory !== 1 || pushedFar < 6 || !owns[0]) return
  // 说一句走在它旁边的是谁：那位要看得见才说
  const o = owns[0], c = sx(o) + o.ww / 2, g = guests.filter(g => g.z === 'near' && g.by && g.card && seenPart(g) > .7).sort((a, b) => Math.abs(sx(a) + a.ww / 2 - c) - Math.abs(sx(b) + b.ww / 2 - c))[0]
  if (g && seenPart(o) > .25) { ownStory = 2; say([g.by, 4600], '喜欢谁，按住。') }
}

function guestAt(px, py) {
  const x = W / 2 + (px - W / 2) / vz, y = (py - lineY) / vz; if (y > 26 / vz) return null
  const c = []; for (const g of [...guests, ...owns]) { if (!g.card || g.wait || g.hide || (g.z === 'mid' && !(g.seen > .25))) continue; const gx = sx(g), gy = base(g, gx) - g.foot * g.hh, pad = Math.max(12, 26 - g.hh / 6) / vz; if (x < gx - pad || x > gx + g.ww + pad || y < gy - pad || y > gy + g.hh + pad) continue
    const u = (x - gx) / g.ww * g.hit.w, v = (y - gy) / g.hh * g.hit.h, R = Math.ceil(13 / vz / g.ww * g.hit.w); let d = 99; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const A = Math.round(u) + i, B = Math.round(v) + j; if (A >= 0 && B >= 0 && A < g.hit.w && B < g.hit.h && g.hit.m[B * g.hit.w + A]) d = Math.min(d, Math.hypot(i, j)) }
    const z = { near: 0, mid: 1, sky: 2 }[g.z]; c.push([d + (d === 99 ? 0 : z * .4 + g.ww * .002), g]) }
  c.sort((a, b) => a[0] - b[0]); return c[0]?.[1] || null
}
const atGap = x => { const k = freeSlot(); if (k == null) return false; const c = wrap(W / 2 + slotC[k] + pos, LEN.near, vx0 - GAP()); return Math.abs(W / 2 + (x - W / 2) / vz - c) < GAP() * .5 }

// ———— 留下 ————
let P = null, seenHints = store.get('hints') || 0
const nearH = g => { const a = g.w / g.h0, cap = g.own ? clamp(g.hh * 1.75, 100 * U, 250 * U) : g.h0 / 1.25; if (land && P) return Math.min(lineY - 20 - (g.z === 'sky' ? 34 * U : 0), (sR() - sL()) * .96 / a, cap); return Math.min((lineY - 74) * (hosted ? .84 : .74), (Math.min(W, 860) * .84) / a, cap, 520) }
const farH = g => g.own ? Math.max(38, nearH(g) * .4) : g.fh / 3 * clamp(U, .84, 1.25)
async function pick(g, at) {               // at：从线上来的，一打开他就站好了
  if (!at) buzz(8); hold = null; dragging = false; vel = 0; target = pos; stopRide(); stage.classList.remove('held'); clearTimeout(idle); say(''); how('')
  const wx = sx(g), y = lineY + ((g.yoff || 0) + (g.drop || 0)) * vz
  P = { g, k: 0, from: { x: X(wx + g.ww / 2), y, h: g.hh * vz }, d: 0, dt: 0, mark: 0, markOn: false, side: 0, exit: 0, z: { s: 1, x: 0, y: 0 }, word: '', first: hosted ? itemFor(g).go : '', pen: null, air: g.yoff && !(g.z === 'mid') ? -Math.min(-g.yoff * vz, g.id === 'swallows' ? 150 * U : g.own ? 120 * U : 34 * U) : 0, touchT: now(), hill: 0, hx: W / 2, hs: 80 }
  const D = hosted ? read(slot(g)) : null; if (hosted) { P.pen = strokesOf(D); if (!at && (P.pen || D?.at === 'held')) P.d = P.dt = D.d || 0; here.set(g); if (!at) sit(itemFor(g).id) }
  mode = 'pick'; leaveFrom = wx + g.ww / 2; dimG = g; pickUI(); if (land) { if (at) setLine(lineL()); else { const y0 = lineY; tween(760, t => { setLine(lerp(y0, lineL(), t)) }) } }
  const Q = P
  if (hosted) bring(Q); else if (g.own) { P.ink = g.img; P.body = g.body } else Promise.all([pic(g, ''), pic(g, '.b'), pic(g, '.f'), g.mw ? pic(g, '.m') : null]).then(([a, b, f, m]) => { if (P === Q) { P.ink = a; P.body = b; P.far = f; P.mid = m; wake() } }).catch(() => {})
  if (hosted) hostCue(Q, at ? 260 : 950)
  if (at) { leave = P.k = 1; dimK = 0; dimG = null; P.d = P.dt = at.d; farUI(); words(); hints(Q); wake(); return }
  tween(820, t => { leave = t }, inn); wait(500).then(() => { if (mode === 'pick') { dimK = 0; dimG = null } })
  await tween(900, t => { if (P === Q) P.k = t }, io); if (P !== Q) return
  words(); if (D?.at === 'held' && mode === 'pick' && !Q.out) return heldBack(D); if (Q.pen && mode === 'pick' && !Q.out) return beside(); hints(Q)          // 这一位画到一半、或者拍的那张还没存上：直接摆出来
}
function pickUI() {
  app.dataset.mode = 'pick'; keepAwake(true); const g = P.g; if (hosted) { whoAt(); farUI(); if (P.gone) acts([['换一位', () => back()]], ['再试一次', retry]); else acts([['换一位', () => back()], ['画歪了', openFix], [SAY.byHand, () => beside()]], ['画好了', finish]); return }
  setCorner('换一位', () => back()); acts([['谁画的', () => openWho(g)], ['画歪了', openFix]], ['画好了', finish])
}
async function hints(Q) {
  const first = hosted ? itemFor(Q.g).go : Q.g.own ? '这位是你的。' : Q.g.first, live = () => P === Q && mode === 'pick' && !Q.out
  Q.first = first; say(hosted && Q.d === 1 ? itemFor(Q.g, 1).go : first); if (seenHints >= 3) return; if (hosted) await Q.came
  const nudge = async () => { if (RM || Q.d || Q.dragD) return; await tween(520, t => { if (live() && !Q.touched && !Q.dragD) Q.d = Q.dt = .17 * t }, io); await tween(620, t => { if (live() && !Q.touched && !Q.dragD) Q.d = Q.dt = .17 * (1 - t) }, io) }      // 自己先退半步给你看
  const H3 = [[4400, () => Q.touched, hosted ? '想省力，就往上推，推远一点。' : '嫌难，就往上推，推远一点。', nudge], [5200, () => Q.marked, '按住这一位，先看四个点。'], [5200, () => Q.zoomed, hosted && MOUSE ? '双击一下，放大看笔迹。' : '两根手指，放大看笔迹。']]
  for (const [ms, did, t, f] of H3.slice(seenHints)) { await wait(ms); if (!live()) return; if (Q.d > .3 || Q.markOn || Q.z.s > 1.05) continue; if (!did()) { say(t); f?.(); await wait(4200); if (!live()) return; if (sayEl.dataset.t === t) say(first) } seenHints++; store.set('hints', seenHints) }
}
function words() { if (!P || P.k < 1) return; const w = P.d < .25 ? 0 : P.d < .75 ? 1 : 2; if (P.word === w) return; const was = P.word; P.word = w; if (was !== '') buzz(5)
  how(hosted ? P.late ? '图在路上。' : P.gone ? '' : bigSay(P.g, w) : P.g.own ? ['近', '中', '远'][w] : ['近', '中', '远'][w] + '，大约 ' + P.g.mins[w] + ' 分钟') }
function stepPick(t, dt) {
  let busy = false; const p = P
  if (p.hold && !p.markOn && t - p.hold > 360) { p.markOn = true; p.marked = true; buzz(6); say('先在纸上点这四下。') } if (p.hold && !p.markOn) busy = true
  const m = p.markOn ? 1 : 0; if (p.mark !== m) { p.mark += Math.sign(m - p.mark) * Math.min(Math.abs(m - p.mark), dt / 230); busy = true }
  if (!p.dragD && Math.abs(p.dt - p.d) > .001) { p.d += (p.dt - p.d) * (1 - Math.exp(-dt / 120)); busy = true; if (Math.abs(p.dt - p.d) <= .001) p.d = p.dt; words() }
  if (!p.dragS && !p.out && Math.abs(p.side) > .3) { p.side *= Math.exp(-dt / 90); busy = true } else if (!p.dragS && !p.out) p.side = 0
  return busy
}
// 他往远处走：人变小，线在他脚下拱起一座小坡
const goodH = p => { const hn = nearH(p.g), hf = Math.min(farH(p.g), hn * .62); return Math.exp(lerp(Math.log(hn), Math.log(hf), p.d)) }
function pickGeom() {
  const p = P, g = p.g, A = p.as, h1 = goodH(p), h = lerp(p.from.h, h1, p.k) * (A ? lerp(1, A.s, A.k) : 1), w = h * g.w / g.h0
  const cx = lerp(p.from.x, midX(), p.k) + p.side + p.exit + (A ? (A.x - midX()) * A.k : 0), up = smooth(.06, 1, p.d) * p.k * ((g.yoff && g.z !== 'mid') || g.id === 'whale' ? 0 : 1)
  p.hill = up * clamp(lineY * .074, 24, 58); p.hx = cx; p.hs = Math.max(74 * U, w * .62)
  const y = lerp(p.from.y, lineY + p.air * lerp(1, .8, p.d), p.k) + lineS(cx) + 1.2 * U - (p.bob || 0)
  return { h, w, x: cx - w / 2, y: y - g.foot * h, cx, base: y }
}
function drawPick() {
  const p = P, g = p.g, q = pickGeom(), ghost = 1 - p.mark * .94, d = p.d; if (p.nod) { ctx.save(); ctx.transform(1, 0, -p.nod, 1, p.nod * q.base, 0) }
  if (!p.ink) { ctx.globalAlpha = ghost; if (g.card) ctx.drawImage(g.card, q.x, q.y, q.w, q.h); ctx.globalAlpha = 1 } else {
    const big = p.z.s > 1.01 || p.k < 1 || p.d !== p.dt || p.dragD || p.dragS || p.side || p.exit
    // 三张不同的画：近处是原画，中间少几笔，远处只剩几笔。先把下一张铺好，再收走上一张多出来的线
    const fk = p.far ? smooth(.74, .86, d) : 0, L = p.mid ? [[p.ink, 1 - smooth(.26, .42, d)], [p.mid, smooth(.16, .3, d) * (1 - fk)], [p.far, smooth(.62, .76, d)]] : [[p.ink, g.own ? 1 : 1 - fk], [p.far, smooth(.62, .76, d)]]
    const key = Math.round(q.h * dpr) + '/' + d.toFixed(2) + (p.mid ? 'm' : '')
    if (!big && p.key !== key) { p.key = key; const c = tint(shrink(p.body, q.w * dpr, q.h * dpr), PAPER), G = c.getContext('2d'); G.imageSmoothingQuality = 'high'
      for (const [im, a] of L) if (im && a > .02) { G.globalAlpha = a; G.drawImage(im === p.ink ? shrink(im, c.width, c.height) : im, 0, 0, c.width, c.height) }
      if (g.own && d > .4) for (const o of d > .8 ? [-.55, .55] : [.4]) { G.drawImage(p.ink, o * dpr, 0, c.width, c.height); G.drawImage(p.ink, 0, o * dpr * .8, c.width, c.height) } p.still = c }
    ctx.globalAlpha = ghost; const sn = v => Math.round(v * dpr) / dpr
    if (!big) ctx.drawImage(p.still, sn(q.x), sn(q.y), p.still.width / dpr, p.still.height / dpr)
    else { p.paperBody ||= tint(shrink(p.body, p.body.naturalWidth || p.body.width, p.body.naturalHeight || p.body.height), PAPER); p.mids ||= mips(p.ink); ctx.drawImage(p.paperBody, q.x, q.y, q.w, q.h); for (const [im, a] of L) if (im && a > .01) { ctx.globalAlpha = ghost * a; ctx.drawImage(im === p.ink ? p.mids(q.w * dpr * p.z.s) : im, q.x, q.y, q.w, q.h) } if (g.own && d > .4) ctx.drawImage(p.mids(q.w * dpr), q.x + .5, q.y, q.w, q.h) }
    ctx.globalAlpha = 1
  }
  if (p.cue) drawCue(p, q); if (p.nod) ctx.restore()
  if (p.mark > .02) marks(q, p.mark)
}
function mips(img) { const L = [img]; let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height; for (let i = 0; i < 3 && w > 200; i++) { w = Math.round(w / 2); h = Math.round(h / 2); L.push(shrink(L[L.length - 1], w, h)) } return need => { let k = L.length - 1; while (k && (L[k].naturalWidth || L[k].width) < need * .92) k--; return L[k] } }
function marks(q, a) {
  const g = P.g, m0 = g.mk || [.5, .5, .5], mk = g.flip ? [1 - m0[0], m0[2], m0[1], 1 - m0[3]] : m0, T = [[q.x + mk[0] * q.w, q.y, '最高', 0, -16], [q.x, q.y + mk[1] * q.h, '最左', 0, -14], [q.x + q.w, q.y + mk[2] * q.h, '最右', 0, -14], [q.x + (mk[3] ?? .5) * q.w, q.base, '脚', 18, -9]]
  if (g.id === 'whale') T[3][2] = '水面', T[3][3] = 24; if (g.z === 'sky') T[3][2] = '最低'; if (Math.hypot(T[2][0] - T[3][0], T[2][1] - T[3][1]) < 46) T[3][3] = -20
  ctx.globalAlpha = a; ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 2.2; ctx.font = '13px Line, "PingFang SC", sans-serif'; ctx.textAlign = 'center'
  for (const [x, y, t, dx, dy] of T) { const X = clamp(x, 18, W - 18); ctx.beginPath(); ctx.moveTo(X - 6, y - 5.5); ctx.lineTo(X + 6, y + 5.5); ctx.moveTo(X + 5.5, y - 6); ctx.lineTo(X - 6, y + 5); ctx.stroke(); ctx.fillText(t, X + dx, y + dy) }
  ctx.globalAlpha = a * .5; ctx.lineWidth = 1.2; ctx.setLineDash([1, 7]); for (const i of [1, 2]) { const X = clamp(T[i][0], 18, W - 18); ctx.beginPath(); ctx.moveTo(X, T[i][1] + 14); ctx.lineTo(X, lineY + lineS(X) - 6); ctx.stroke() } ctx.setLineDash([]); ctx.globalAlpha = 1
}
async function back() {
  const p = P; if (!p || p.out) return; if (hosted) p.pen ? jot('pick') : drop(slot(p.g)); p.out = true; farUI(); say(''); how(''); keepAwake(false); p.dt = 0; mode = 'leaving'; p.dragD = p.dragS = false; p.hold = 0; p.markOn = false
  if (p.z.s > 1) { p.z.s = 1; p.z.x = p.z.y = 0 }
  const s0 = p.side, d0 = p.d, y0 = lineY; if (land) tween(700, t => { setLine(lerp(y0, lineB, t)) }); tween(760, t => { leave = 1 - t }, out); await tween(760, t => { p.k = 1 - t; p.side = s0 * (1 - t); p.d = p.dt = d0 * (1 - t) }, io)
  P = null; if (hosted) { setLine(lineB); here.set() } dimK = 0; dimG = null; mode = 'road'; roadUI(); if (hosted && !guests.some(g => g.card && g !== p.g)) roadPics(); resetIdle(3500); wake(); if (!p.g.own) dropImg(p.g.id)              // 大图用完就放掉，手机内存小
}

// ———— 画好了，让线走到下一页 ————
let tailOn = false, tailShift = 0, tailS = 0, tailV = 0, tailT = 0, tailDrag = false, tailK = 0, tailWas = -1
const PW = () => W < 700 ? W * .94 : W * .38 + 270 * U, foldX = k => (W < 700 ? W * .7 : W * .62) + k * PW() + tailS + W * 1.25 + tailShift
const TAILBOX = { tail_cat: [92, 34], tail_chain: [128, 26], tail_smoke: [170, 74] }            // 高、底边离线多高
async function finish() {
  if (hosted) return ended(); const p = P; if (!p || p.out) return; p.out = true; mode = 'leaving'; how(''); say('让线走到下一页。'); acts([], null); setCorner('', null); keepAwake(false)
  if (p.z.s > 1.01) { const z0 = { ...p.z }; await tween(260, t => { p.z.s = lerp(z0.s, 1, t); p.z.x = z0.x * (1 - t); p.z.y = z0.y * (1 - t) }) }
  tailOn = true; tailS = tailV = tailT = 0; tailWas = -1; await Promise.all(TAILS.map(t => loadImg(t.img).then(i => { t.im = i }).catch(() => {})))
  const D = W * 1.25; await tween(1900, t => { p.exit = -D * t; tailShift = -D * t }, t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
  P = null; dimG = null; mode = 'tail'; app.dataset.mode = 'tail'; everPushed = true; if (!p.g.own) dropImg(p.g.id)
  say('留半条尾巴，明天再说是谁的。'); await wait(700); if (mode !== 'tail') return
  acts([['拍下来，让它上路', fromPhoto], ['回到路上', leaveTail]], ['翻开看看', openBook])
}
// 折线右边是下一页，什么都没有；尾巴画到折线为止
function pagesUnder() { for (let k = 0; k < 3; k++) { const x = foldX(k), r = x + PW() * .9; if (x > W + 60 || r < -40) continue; const g = ctx.createLinearGradient(x, 0, r, 0); g.addColorStop(0, 'rgba(255,255,255,.92)'); g.addColorStop(.55, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x, 0, r - x, H) } }
function drawTails() {
  for (let k = 0; k < 3; k++) { const x = foldX(k), t = TAILS[k]; if (x > W * 1.6 || x < -60) continue
    const s = ctx.createLinearGradient(x - 46, 0, x, 0); s.addColorStop(0, 'rgba(58,78,86,0)'); s.addColorStop(.7, 'rgba(58,78,86,.05)'); s.addColorStop(1, 'rgba(58,78,86,.17)'); ctx.fillStyle = s; ctx.fillRect(x - 46, 0, 46, H); ctx.fillStyle = 'rgba(58,78,86,.34)'; ctx.fillRect(x - .5, 0, 1, H)
    if (!t.im) continue; const [h0, up] = TAILBOX[t.img], h = h0 * U, w = h * t.w / t.h; ctx.save(); ctx.beginPath(); ctx.rect(x - w - 20, 0, w + 20, H); ctx.clip(); ctx.drawImage(t.im, x - w + 1.5, lineY - up * U - h + lineS(x), w, h); ctx.restore() }
}
function stepTail(dt) { let b = false; if (!tailDrag) { const d = tailT - tailS; if (Math.abs(d) > .3) { tailS += d * (1 - Math.exp(-dt / 130)); b = true } }
  const k = clamp(Math.round(-tailS / PW()), 0, 2); if (k !== tailK || tailWas < 0) { tailK = k; if (tailWas >= 0 || k) say(TAILS[k].t); tailWas = k } return b }
async function leaveTail() { mode = 'leaving'; say(''); acts([], null); const s = tailShift; await tween(800, t => { tailShift = s - W * 2.1 * t }, inn); tailOn = false; tailShift = 0; tailK = 0; mode = 'road'; await tween(760, t => { leave = 1 - t }, out); roadUI(); resetIdle(2500) }

// ———— 用手指画：镜头走近那个空位，就画在他们中间 ————
let pen = null, penTop = 50, baked = null, tryZ = 1.6, trySlot = 0, bumped = null
async function toSlot(k, z, ms = 760) {  // 线走到空位，镜头靠近
  const c = slotC[k]; let p1 = -c; p1 += Math.round((pos - p1) / LEN.near) * LEN.near; const p0 = pos, far = Math.abs(p1 - p0); vel = 0; cam = vz
  const go = tween(clamp(300 + far * .55, 360, 1500), t => { pos = target = p0 + (p1 - p0) * t }, io); if (far > (vx1 - vx0) * .5) await go
  const z0 = vz; await Promise.all([go, tween(ms, t => { cam = lerp(z0, z, t); fog = Math.max(fog, t) }, io)])
}
const near2 = k => { const i = ORDER.indexOf(k); return [ORDER[i - 1], ORDER[i + 1], ORDER[i + 2]].filter(id => typeof id === 'string').map(id => byId[id]) }
function takeSlot() { let k = freeSlot(); bumped = null; if (k == null) { bumped = owns[owns.length - 1]; bumped.hide = true; k = bumped.slot } return k }      // 四个位子都满了：最早的那个让位
async function startTry() {
  if (mode !== 'road' && mode !== 'tail') return; clearTimeout(idle); stopRide(); const fromTail = mode === 'tail', ink = hosted ? strokesOf(read(slot())) : null; baked = ink
  mode = 'try'; app.dataset.mode = 'try'; hold = null; dragging = false; dimK = 0; dimG = null; how(''); say('在空着的地方，画一个。'); badSave = false; if (hosted) { actKey = ''; here.set(); tryUI() } else { setCorner('不画了', cancelTry); acts([], null) } keepAwake(true)
  if (reveal < 1) reveal = 1; if (fromTail) { tailOn = false; tailShift = 0; leave = 0 }
  trySlot = takeSlot(); tryZ = clamp(Math.min(W * .8 / GAP(), (lineY - 56) / (330 * U)), .8, 2.2); for (const g of near2(trySlot)) makeCard(g, tryZ)
  await toSlot(trySlot, tryZ); if (mode !== 'try') return
  baked = ink; fitPen(); penEl.hidden = false; newPen(); if (ink) { if (ink.W !== W || ink.H !== H) roadFit(ink, U / (ink.U || U)); pour(ink) }
}
function roadFit(b, r) { const f = Math.min(r, (lineY - 58) / (Math.max(b.up, 1) * tryZ), W * .94 / (b.w * tryZ)); for (const k of ['x', 'up', 'w', 'h']) b[k] *= f; Object.assign(b, { W, H, U, v: tryZ }) }          // 换了屏幕大小：那几笔跟着变大变小，不跑出去
function newPen() { if (pen) { pen.clear(); return } pen = ballpoint(penEl, { color: INKRGB, width: clamp(2.2 * U, 2, 2.7), onend: n => { if (pouring) return; rec.length = n; if (mode === 'try') tryUI() } }); listen() }
// 手里现在有的笔画：画布上的；或者记着、还没倒回去的（baked）
const inkHeld = () => baked?.rec ? { rec: baked.rec, box: baked.box, x: baked.x, up: baked.up, w: baked.w, h: baked.h, W: baked.W ?? W, H: baked.H ?? H, U: baked.U ?? U, v: baked.v ?? vz } : pen && !pen.empty && rec.length ? { ...recInk([...rec]), W, H, U, v: vz } : null
const strokesOf = D => (D?.at === 'held' ? D.strokes : D?.ink?.rec?.length ? D.ink : null) || null
// 从那条线来的：每一笔的点也记一份。刷新、转手机以后照原来的快慢再画一遍，还能一笔一笔退
let rec = [], pouring = false, nib = null         // nib 正在画的那一笔
function listen() {
  const at = e => { const r = penEl.getBoundingClientRect(); return [+(e.clientX - r.left).toFixed(1), +(e.clientY - r.top).toFixed(1), Math.round(e.timeStamp), +e.pressure.toFixed(2)] }, off = e => { if (nib && e.pointerId === nib.id) nib = null }
  penEl.addEventListener('pointerdown', e => { if (pouring || nib || e.button > 0) return; nib = [at(e)]; nib.id = e.pointerId; rec.push(nib) })
  penEl.addEventListener('pointermove', e => { if (pouring || !nib || e.pointerId !== nib.id) return; const m = e.getCoalescedEvents?.(); for (const v of m?.length ? m : [e]) { const q = at(v), l = nib[nib.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) >= .8) nib.push(q) } })         // 笔也是隔 0.8 才算一点（pen.js）
  penEl.addEventListener('pointerup', off); penEl.addEventListener('pointercancel', off)
}
function recInk(L) {                     // 记下的笔画，和它们离那条线多远（世界坐标，换了屏幕大小也放得回来）
  let x = 1e9, y = 1e9, w = -1e9, h = -1e9; for (const s of L) for (const [a, b] of s) { x = Math.min(x, a); y = Math.min(y, b); w = Math.max(w, a); h = Math.max(h, b) } x -= 4; y -= 4; w += 4 - x; h += 4 - y
  return { rec: L, box: { x, y, w, h }, x: (x - W / 2) / vz, up: (lineY - y - penTop) / vz, w: w / vz, h: h / vz }
}
const recAt = b => { const q = b.box, x0 = X(W / 2 + b.x), y0 = lineY - b.up * vz - penTop, kx = b.w * vz / q.w, ky = b.h * vz / q.h; return b.rec.map(s => s.map(([x, y, t, p]) => [+(x0 + (x - q.x) * kx).toFixed(1), +(y0 + (y - q.y) * ky).toFixed(1), t, p])) }
async function pour(b) {                 // 放回笔下。放好之前先不收新的笔画，次序才不会乱
  penEl.style.pointerEvents = 'none'; try { await pour1(b) } finally { if (!baked || baked === b) penEl.style.pointerEvents = '' }
}
async function pour1(b) {
  while (mode === 'try' && (!baked || baked === b) && penEl.width !== Math.round(penEl.clientWidth * Math.min(3, devicePixelRatio || 1))) await wait(16)       // 等画布先换好大小
  if (mode !== 'try' || (baked && baked !== b)) return; const L = recAt(b), r = penEl.getBoundingClientRect(); pouring = true; penEl.setPointerCapture = () => {}
  const go = (type, [x, y, t, p]) => { const e = new PointerEvent(type, { clientX: r.left + x, clientY: r.top + y, pointerId: 77, pressure: p, pointerType: 'touch', isPrimary: true, bubbles: false, cancelable: true }); Object.defineProperty(e, 'timeStamp', { value: t }); penEl.dispatchEvent(e) }
  for (const s of L) { go('pointerdown', s[0]); for (const q of s.slice(1)) go('pointermove', q); go('pointerup', s[s.length - 1]) } delete penEl.setPointerCapture; pouring = false; rec.unshift(...L); baked = null; tryUI(); wake()
}
async function unbake(d) { try { const i = new Image(); i.src = d; await i.decode(); const c = canvas(i.naturalWidth, i.naturalHeight); c.getContext('2d').drawImage(i, 0, 0); return c } catch { return null } }
function fitPen() { penTop = 50; Object.assign(penEl.style, { top: penTop + 'px', width: sR() + 'px', height: (Math.min(H, lineY + 40) - penTop) + 'px' }) }
function tryUI() { if (P) return besideUI(); const n = pen ? pen.count : 0; if (n === 1 && !baked) say('有脚就行，像不像随便。'); if (hosted) { const some = n || baked; acts([some && oneBack, [SAY.paper, cancelTry], some && keepPic()], some ? ['画好了', endTry] : null); later(); return } if (n || baked) acts([['擦掉一笔', () => { if (!pen.empty) pen.undo(); else { baked = null; tryUI(); wake() } }]], ['推它上路', endTry]); else acts([], null) }
function calm(z = 760) { for (const g of guests) if (g.cardKey && g.z !== 'mid') setTimeout(() => makeCard(g).then(() => dropImg(g.id)), z) }
async function cancelTry() {
  if (mode !== 'try') return; if (P) return leaveBeside(); if (hosted) { clearTimeout(saveT); const ink = inkHeld(); ink ? write(slot(), { at: 'road', ink }) : drop(slot()); nib = null /* 笔画记着，再点「用手指画一个」就都在 */ } penEl.hidden = true; pen?.clear(); baked = null; if (bumped) { bumped.hide = false; bumped = null } mode = 'road'; say(''); roadUI(); const z0 = vz
  await tween(720, t => { if (mode === 'road') { cam = lerp(z0, Z, t); fog = 1 - t } }, io); if (mode !== 'road') return; cam = null; fog = 0; calm(0); if (!everPushed) say('推一下这条线。'); else resetIdle()
}
function inkNow() {                      // 现在屏幕上画了的（转过手机的话，加上转之前画的）
  const q = Math.max(2, dpr), k = pen && !pen.empty ? pen.ink({ trim: true, scale: q, pad: 4 }) : null, a = k && { x: k.x, y: k.y + penTop, w: k.w, h: k.h, c: k.canvas }, b = baked && { x: X(W / 2 + baked.x), y: lineY - baked.up * vz, w: baked.w * vz, h: baked.h * vz, c: baked.canvas }
  if (!a || !b) return a || b; const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), w = Math.max(a.x + a.w, b.x + b.w) - x, h = Math.max(a.y + a.h, b.y + b.h) - y, c = canvas(w * q, h * q), g = c.getContext('2d'); for (const o of [a, b]) g.drawImage(o.c, (o.x - x) * q, (o.y - y) * q, o.w * q, o.h * q); return { x, y, w, h, c }
}
async function endTry() { if (hosted) while (mode === 'try' && baked) await wait(16); if (mode !== 'try') return; if (P) return endBeside(); const k = inkNow(); if (!k) return; if (hosted) { flush(); mode = 'leaving'; actKey = ''; acts([], null); try { onRoad = await store1(saveIt(k.c, (k.h - 4) / k.h, 'finger')) } catch (e) { console.warn('keep', e?.message); mode = 'try'; badSave = true; tryUI(); say(unsaved(e)); return } badSave = false } penEl.hidden = true; baked = null; enterOwn({ img: k.c, x: k.x, top: k.y, w: k.w, h: k.h, foot: (k.h - 4) / k.h, slot: trySlot }); pen.clear() }

function cutOut(r) {                       // 照片里只留他画的那一位（shared/page.js 已经剪好了）
  const c = r.canvas, m = Math.min(1, 900 / Math.max(c.width, c.height)), s = shrink(c, c.width * m, c.height * m); return { img: hosted ? s : tint(s, INK), foot: r.foot ?? 1 }
}
async function fromPhoto() {
  if (mode !== 'road' && mode !== 'tail') return; if (hosted) here.set(); const r = await takeDrawing({ hint: '把你画的那一个，挪进框里' }); if (!r) return; if (r.error) { say(hosted ? SAY.badPhoto : '这张照片打不开，换一张。'); return }
  const { img, foot } = cutOut(r); if (hosted) return roadShot(img, foot, r.photo); walkOn(img, foot)
}
let stuck = null                          // 在路上拍的那张没存上：先留着，按了再存
async function roadShot(img, foot, photo) {
  acts([], null); say(''); try { onRoad = await store1(saveIt(img, foot, 'photo', photo)); stuck = null } catch (e) { console.warn('keep', e?.message); stuck = { img, foot, photo }; mode = 'road'; hostRoad(); say(unsaved(e)); return } walkOn(img, foot)
}
async function walkOn(img, foot) {
  const a = img.width / img.height
  let h = 196 * U, w = h * a; if (w > 230 * U) { w = 230 * U; h = w / a }
  stopRide(); clearTimeout(idle); mode = 'try'; app.dataset.mode = 'road'; how(''); say(''); setCorner('', null); acts([], null); if (tailOn) { tailOn = false; tailShift = 0; leave = 0 }
  trySlot = takeSlot(); const z = clamp(W * .82 / Math.max(GAP(), w + 70 * U), Z, 1.5); for (const g of near2(trySlot)) makeCard(g, z); await toSlot(trySlot, z, 620)
  enterOwn({ img, x: W / 2 - w * z / 2, top: lineY - h * z * foot - 86, w: w * z, h: h * z, foot, slot: trySlot, shot: 1 })
}
// 落到线上：线沉一下，荡开；镜头退后，两边的人靠过来，然后整队一起往前走
async function enterOwn({ img, x, top, w, h, foot, slot, shot }) {
  const z = vz, lift = (lineY - (top + foot * h)) / z, o = { id: 'own' + Date.now(), own: true, z: 'near', name: '你画的', img, body: bodyOf(img), w: img.width, h0: img.height, h: h / z, hh: h / z, ww: w / z, foot, slot, off: (x + w / 2 - W / 2) / z, w0: Math.max(GAP(), 0), close: 0, yoff: 0, drop: 0, sag: 0, fade: 1, x: 0, shot }
  if (bumped) { owns.splice(owns.indexOf(bumped), 1); bumped = null }
  const flies = lift > 62 * U && !shot; if (flies) o.yoff = -lift; else o.drop = -lift
  owns.unshift(o); if (!hosted) saveOwn(); place(); makeCard(o, z); mode = 'road'; app.dataset.mode = 'road'; everPushed = true; pushedFar = 0; ownStory = 1; vel = 0; acts([], null); setCorner('', null); say('')
  const off0 = o.off, my = o, live = () => mode === 'road' && !dragging && owns[0] === my && pushedFar < 5
  if (!flies) { const d0 = o.drop; if (d0 < -1) await tween(clamp(130 + Math.sqrt(-d0) * 26, 170, 460), t => { o.drop = d0 * (1 - t) }, t => t * t); o.drop = 0; if (!RM) waves.push({ u: o.x + o.ww / 2, t: now(), a: 7.5 * U }); buzz(14); tween(260, t => { o.sag = t }, out) }
  await wait(RM ? 60 : 430); { const p = pos; pos -= 66 * U; tuneFar(false); pos = p } const z0 = vz, c0 = slotC[slot]; let p0 = pos; say(['它走在他们中间。', 4200])
  tween(1250, t => { if (cam != null) { cam = lerp(z0, Z, t); fog = 1 - t } o.close = t; o.off = off0 * (1 - t); const a = slotC[slot]; place(); if (live()) { pos = target = pos - (slotC[slot] - a) } }, io).then(() => { cam = null; fog = 0; o.off = 0; o.close = 1; layoutSoft(); makeCard(o); calm(0) })
  await wait(RM ? 200 : 1500); if (owns[0] !== my || (mode !== 'road')) return; roadUI(); if (!live()) return
  p0 = pos; const go = -66 * U; await tween(2900, t => { if (live()) pos = target = p0 + go * t }, t => 1 - Math.pow(1 - t, 2.4)); if (live()) say('推一下。')
}
function layoutSoft() { place(); yAt = wobble(LEN.near, clamp(U, .8, 1.25) * .8 / Math.sqrt(Z), 7, dips) }
function saveOwn() { const s = owns.map(o => { const k = Math.min(1, 620 / Math.max(o.img.width, o.img.height)); return { d: shrink(o.img, o.img.width * k, o.img.height * k).toDataURL('image/png'), w: o.ww / U, h: o.hh / U, foot: o.foot, y: o.yoff / U, slot: o.slot, shot: o.shot } }); store.set('own2', s) }
async function loadOwn() { for (const s of store.get('own2') || []) try { const i = new Image(); i.src = s.d; await i.decode(); const c = canvas(i.naturalWidth, i.naturalHeight); c.getContext('2d').drawImage(i, 0, 0); owns.push({ id: 'own' + owns.length, own: true, z: 'near', name: '你画的', img: c, body: bodyOf(c), w: c.width, h0: c.height, h: s.h * U, hh: s.h * U, ww: s.w * U, foot: s.foot, yoff: s.y * U, slot: s.slot ?? owns.length, shot: s.shot, sag: 1, close: 1, fade: 1, x: 0 }) } catch {} }

// ———— 翻开看看：一个月以后 ————
let book = null
async function openBook() {
  if (mode === 'leaving' || mode === 'try') return; clearTimeout(idle); stopRide(); vel = 0; P = null; keepAwake(false); say(''); how(''); acts([], null)
  book ||= makeBook({ GUESTS, RM, wake, buzz }); mode = 'book'; app.dataset.mode = 'book'; book.open(W, H, dpr, lineY, owns); document.documentElement.style.setProperty('--paper', '#dbe1de'); setCorner('合上', closeBook); weatherUI()
  say(['一个月以后，大概是这样。', 3600], '示范，用的是古人的画。'); acts([['谁画的', openAll]], null); wake()
}
const SKYSAY = { rain: '哪一页太空，就让它下雨。', night: '天一黑，白的就亮了。', '': '示范，用的是古人的画。' }
function weatherUI() {
  const w = $('#weather'); w.hidden = false; w.replaceChildren(); for (const [k, t] of [['rain', '下雨'], ['night', '天黑']]) { const b = btn(t, () => { const on = book.weather(book.mode === k ? '' : k); for (const c of w.children) c.setAttribute('aria-pressed', String(c === b && !!on)); say(SKYSAY[on]); wake() }, ''); b.setAttribute('aria-pressed', String(book.mode === k)); w.append(b) }
}
async function closeBook() { if (mode !== 'book') return; $('#weather').hidden = true; setCorner('', null); await book.close(tween); document.documentElement.style.removeProperty('--paper'); tailOn = false; tailShift = 0; leave = 0; mode = 'road'; dimG = null; say(''); roadUI(); resetIdle(2500); wake() }

// ———— 几张说明 ————
// 从那条线来的：盖着的时候，底下的按钮用键盘也走不到；收起来，回到刚才那个按钮。手机的后退键，也是先收起这一页。up：从哪一页点进来的，就回哪一页
const under1 = [stage, penEl, $('#exit'), corner, low]; let unback = null, upTo = null, from = null
function openSheet(build, up) { if (hosted) { if (sheet.hidden) { from = document.activeElement; for (const x of under1) x.inert = true } upTo = up || null; unback ||= over(stepBack) } const q = document.createElement('div'); q.className = 'in'; const b = btn(hosted ? SAY.close : '回去', up || closeSheet, 'q back'); q.append(b); sheet.replaceChildren(q); build(q); sheet.hidden = false; sheet.scrollTop = 0; b.focus({ preventScroll: true }) }
function stepBack() { unback = null; upTo ? upTo() : closeSheet() }
function closeSheet() { const f = unback; unback = upTo = null; sheet.hidden = true; sheet.replaceChildren(); if (hosted) for (const x of under1) x.inert = false; (hosted && from?.isConnected && from !== document.body ? from : stage).focus({ preventScroll: true }); f?.() }
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
function openFix() {
  openSheet(q => {
    for (const f of FIXES) { const d = el('div', 'fix'), i = new Image(); i.src = 'img/' + f.img + '.webp'; i.width = f.w; i.height = f.h; i.alt = f.s; i.style.height = 'auto'; const t = el('p'); for (const s of f.t.split(/\||(?<=，)/)) t.append(el('span', '', s)); d.append(i, t); q.append(d) }
    const s = el('div', 'fixsrc'); for (const f of FIXES) { const p = el('p', 'src', f.s + ' '); for (const u of [f.u].flat()) { const a = el('a', '', u); a.href = u; a.target = '_blank'; a.rel = 'noopener'; p.append(a, ' ') } s.append(p) } q.append(s)
  })
}
function openWho(g, up) {
  openSheet(q => {
    if (g.own) { const i = shrink(g.img, g.img.width, g.img.height); i.style.cssText = 'max-width:72%;max-height:38vh;display:block;margin:10px auto'; q.append(i); const d = el('dl'); for (const [a, b] of [['谁画的', '你'], ['改过什么', g.shot ? '去掉了纸和那条线，墨改成蓝色。' : hosted ? '去掉了纸和那条线。' : '没有改。']]) { const r = el('div'); r.append(el('dt', '', a), el('dd', '', b)); d.append(r) } q.append(d); return }
    const box = el('div', 'pic'), z = el('div', 'z'), o = new Image(), k = new Image(); o.className = 'o'; o.src = 'img/' + g.id + '.o.webp'; o.alt = '没改过的原图：' + g.src.title; k.className = 'k'; k.src = 'img/' + g.id + '.webp'; k.alt = g.name; z.append(k, o); box.append(z); q.append(box)
    const [x, y, w, h] = g.rc; Object.assign(k.style, { left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%', height: h * 100 + '%' })
    const fit = () => { const a = g.ow / g.oh, hh = Math.min(box.clientHeight, box.clientWidth / a); z.style.height = hh + 'px'; z.style.width = hh * a + 'px' }; requestAnimationFrame(fit)
    zoomable(box, z, { max: 6 }); let n = 0; box.addEventListener('pointerdown', () => { n++; box.classList.add('orig') }); for (const e of ['pointerup', 'pointercancel']) box.addEventListener(e, () => { n = Math.max(0, n - 1); if (!n) box.classList.remove('orig') })
    q.append(el('p', 'hint', '按住，看没改过的原图。')); const d = el('dl'), s = g.src
    const rows = [['画名', s.title], ['谁画的', s.artist + '，' + s.artistYears], ['年代', s.year], ['用什么画', s.tool], ['你看到的', s.seen], ['在哪里', s.holder], ['网址', s.url], ['许可', s.licence], ['改过什么', '去掉了纸的颜色，墨改成' + (hosted ? '黑色。' : '蓝色。') + s.changed], ['中间那版', g.mw ? '线太挤的地方少画几条，留下的照原画描粗一点。' : ''], ['远处那版', g.mass || (g.all ? '笔画没有减少，只加粗到圆珠笔那么粗。' : '只留原画里的几笔，人工挑的，再加粗到圆珠笔那么粗。')], ['时间', '估计的，没人试过。']]
    for (const [a, b] of rows) { if (!b) continue; const r = el('div'), dd = el('dd', '', a === '网址' ? null : b); if (a === '网址') { const l = el('a', '', b); l.href = b; l.target = '_blank'; l.rel = 'noopener'; dd.append(l) } r.append(el('dt', '', a), dd); d.append(r) } q.append(d)
  }, up)
}
function openAll() {
  openSheet(q => { q.append(el('p', 'hint', '雨和夜是我们的程序画的，别的都是真人画的。')); for (const g of GUESTS) { const b = btn('', () => openWho(g, openAll), 'who'), i = new Image(); i.loading = 'lazy'; i.src = 'img/' + g.id + '.r.webp'; i.alt = ''; const s = el('span', '', g.name); s.append(el('small', '', g.src.artist.split(' ')[0] + '，' + g.src.year)); b.append(i, s); q.append(b) }
    for (const t of TAILS) q.append(el('p', 'src', '尾巴：' + t.s)) })
}

// ———— 手指 ————
const pts = new Map(); let g0 = null
const XY = e => ({ x: e.clientX - stage.getBoundingClientRect().left, y: e.clientY - stage.getBoundingClientRect().top })
// 画的时候手和袖子会碰到屏幕：大块的接触不算；放着六秒没碰以后，贴边的也不算
const sleeve = (e, p) => { if (e.pointerType !== 'touch') return false; if (Math.max(e.width || 0, e.height || 0) > 76) return true; return now() - (P?.touchT ?? 0) > 6000 && (p.x < 24 || p.x > W - 24 || p.y > H - 24) }
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return; if (hosted) hurry(); const p = XY(e); if (mode === 'pick' && P && sleeve(e, p)) return; try { stage.setPointerCapture(e.pointerId) } catch {} pts.set(e.pointerId, p); stage.classList.add('held')
  if (hosted && mode === 'try' && P && land && p.x > sR() && !sleeve(e, p)) { how('这里画不到，再靠左一点。'); return }          // 手机横着：右边是话和按钮站的地方
  if (mode === 'book') { book.down(e.pointerId, p); return }
  if (mode === 'tail') { tailDrag = true; g0 = { x: p.x, s: tailS, t: e.timeStamp }; return }
  if (mode === 'road' && pts.size === 1) {
    stopRide(); dragging = false; g0 = { x: p.x, y: p.y, pos, moved: false, hist: [[e.timeStamp, p.x]] }; press.x = p.x; const was = Math.abs(vel) * vz; vel = 0; target = pos
    if (was < .5) { const g = guestAt(p.x, p.y); if (g) { hold = { g, t0: now(), k: 0 }; dimG = g; g0.g = g; } } wake(); return
  }
  if (mode === 'pick' && P && !P.out) {
    P.touchT = now()
    if (pts.size === 1) { g0 = { x: p.x, y: p.y, d: P.d, kind: P.z.s > 1.05 ? 'pan' : '', zx: P.z.x, zy: P.z.y, h: [[e.timeStamp, p.y]] }; if (!g0.kind) { P.hold = now(); wake() } const t = e.timeStamp; if (t - (P.tap ?? -1e4) < 380) { P.hold = 0; if (P.z.s > 1.05) { g0.kind = 'none'; zoomTo(1) } else { P.zoomed = P.zoomSaid = true; zoomTo(3.2, p); say(P.g.stroke || '这是你的笔迹。') } P.tap = -1e4 } else P.tap = t }
    else if (pts.size === 2) { P.hold = 0; unmark(); P.dragD = P.dragS = false; P.dt = Math.round(P.d * 2) / 2; const [a, b] = [...pts.values()]; g0 = { kind: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, s: P.z.s, zx: P.z.x, zy: P.z.y } }
  }
})
function unmark() { if (P?.markOn) { P.markOn = false; say(P.dt > .75 ? farSay() : P.dt > .25 ? midSay() : P.first) } }
const farSay = () => P.g.own ? '站远了，他还是他。' : P.g.far, midSay = () => P.g.own ? '小一点，也站得住。' : P.g.mid
function depthSay() { const w = P.dt; if (w === P.saidD) return; P.saidD = w; say(w === 1 ? farSay() : w === .5 ? midSay() : P.first); if (hosted) { jot('pick'); farUI() } }
// 「让他走远一点」：一直在那句“画多大”的下面。动物用「它」，照 items.js 的说法；天上的是飞，水里的是游
const IT = ' mouse elephant tiger spotdog whale poodle owl hare lautrec trot elesnail ', THEM = ' swallows bottles ', ta = g => g.own ? '他' : THEM.includes(' ' + g.id + ' ') ? '它们' : IT.includes(' ' + g.id + ' ') ? '它' : '他'
function farUI() { const on = hosted && mode === 'pick' && !!P && !P.out && !P.gone; farB.hidden = !on; if (on) farB.textContent = P.dt > .75 ? `叫${ta(P.g)}回来` : `让${ta(P.g)}${P.g.z === 'sky' ? '飞' : P.g.id === 'whale' ? '游' : '走'}远一点` }
farB.onclick = () => { const p = P; if (!p || p.out || mode !== 'pick' || now() < quiet) return; p.touched = true; p.touchT = now(); p.hold = 0; p.dragD = false; quiet = now() + 320; if (p.z.s > 1.01) { const z = { ...p.z }; tween(260, t => { p.z.s = lerp(z.s, 1, t); p.z.x = z.x * (1 - t); p.z.y = z.y * (1 - t) }) } p.dt = p.dt > .75 ? 0 : 1; depthSay(); wake() }
stage.addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId)) return; const p = XY(e); pts.set(e.pointerId, p)
  if (mode === 'book') { book.move(e.pointerId, p, e.timeStamp); return }
  if (mode === 'tail' && g0) { tailS = clamp(g0.s + p.x - g0.x, -PW() * 2 - 60, 60); tailV = (p.x - g0.x) / Math.max(30, e.timeStamp - g0.t); wake(); return }
  if (mode === 'road' && g0) {
    const dx = p.x - g0.x, dy = p.y - g0.y; press.x = p.x
    if (!g0.moved && Math.hypot(dx, dy) > 9) { g0.moved = true; hold = null; dragging = true; g0.x = p.x; g0.pos = pos; if (sayEl.dataset.t) say(''); clearTimeout(idle) }
    if (dragging) { target = g0.pos + (p.x - g0.x) / vz; pushedFar = Math.max(pushedFar, Math.abs(target - g0.pos) * vz); g0.hist.push([e.timeStamp, p.x]); while (g0.hist.length > 2 && e.timeStamp - g0.hist[0][0] > 90) g0.hist.shift(); wake() } return
  }
  if (mode === 'pick' && P && !P.out && g0) {
    P.touchT = now()
    if (g0.kind === 'pinch' && pts.size >= 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, s = clamp(g0.s * d / g0.d, 1, P.d > .75 ? 4 : 9), k = s / g0.s; P.z.s = s; P.z.x = mx - (g0.mx - g0.zx) * k; P.z.y = my - (g0.my - g0.zy) * k; holdZoom(); if (s > 1.4 && !P.zoomSaid) { P.zoomSaid = true; P.zoomed = true; say(P.g.stroke || '这是你的笔迹。') } wake(); return }
    const dx = p.x - g0.x, dy = p.y - g0.y, m = Math.hypot(dx, dy)
    if (g0.kind === 'pan') { P.z.x = g0.zx + dx; P.z.y = g0.zy + dy; holdZoom(); wake(); return }
    if (!g0.kind && m > 11) { P.hold = 0; if (P.markOn) { g0.kind = 'none'; return } g0.kind = 'wait' }
    // 明明白白往上推，才算推远；横着碰到，他只歪一下
    if (g0.kind === 'wait' && m > 24) { const up = Math.abs(dy) > Math.abs(dx) * 1.35; g0.kind = up ? 'depth' : 'side'; g0.x = p.x; g0.y = p.y; g0.d = P.d; P.dragD = up; P.dragS = !up }
    if (g0.kind === 'depth') { g0.h.push([e.timeStamp, p.y]); while (g0.h.length > 2 && e.timeStamp - g0.h[0][0] > 90) g0.h.shift(); P.touched = true; P.d = clamp(g0.d - (p.y - g0.y) / (lineY * .36), -.05, 1.05); P.dt = P.d; words(); wake() }
    if (g0.kind === 'side') { P.side = 18 * Math.tanh((p.x - g0.x) / 70); wake() }
  }
})
function holdZoom() { const z = P.z; if (z.s <= 1.02) { z.x = z.y = 0; if (z.s < 1.02) z.s = Math.max(1, z.s) } else { const q = pickGeom(), s = z.s; z.x = clamp(clamp(z.x, W * .35 - (q.x + q.w) * s, W * .65 - q.x * s), W - W * s, 0); z.y = clamp(clamp(z.y, lineY * .35 - (q.y + q.h) * s, lineY * .65 - q.y * s), (lineY + 40) * (1 - s), 0) } }
function zoomTo(s, c) { const p = P, z0 = { ...p.z }, q = pickGeom(), x1 = c ? clamp(midX() - clamp(c.x, q.x + q.w * .12, q.x + q.w * .88) * s, W - W * s, 0) : 0, y1 = c ? clamp(lineY * .52 - clamp(c.y, q.y + q.h * .1, q.y + q.h * .9) * s, (lineY + 40) * (1 - s), 0) : 0; tween(280, t => { p.z.s = lerp(z0.s, s, t); p.z.x = lerp(z0.x, x1, t); p.z.y = lerp(z0.y, y1, t) }, out).then(() => { if (P === p && s === 1) { p.zoomSaid = false; say(p.d > .75 ? farSay() : p.d > .25 ? midSay() : p.first) } }) }
function up(e) {
  if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (!pts.size) stage.classList.remove('held')
  if (mode === 'book') { book.up(e.pointerId, e.timeStamp); return }
  if (mode === 'tail') { tailDrag = false; const k = clamp(Math.round(-(tailS + tailV * 180) / PW()), 0, 2); tailT = -k * PW(); wake(); return }
  if (mode === 'road') {
    hold = null
    if (dragging) { dragging = false; const h = g0.hist, a = h[0], b = h[h.length - 1]; const v = e.timeStamp - b[0] > 80 ? 0 : (b[1] - a[1]) / Math.max(16, b[0] - a[0]); vel = clamp(v * 1.05, -3, 3) / vz; everPushed = true; roadUI(); if (Math.abs(vel) <= .008) { vel = 0; settled() } }
    else if (g0 && !g0.moved && e.type === 'pointerup') { if (g0.g) { say('要按久一点。'); resetIdle(3500) } else if (atGap(g0.x) && g0.y < lineY + 26) startTry() }
    wake(); g0 = null; return
  }
  if (P && mode === 'pick') {
    P.hold = 0; unmark()
    if (P.dragD) { P.dragD = false; const h = g0.h, a = h[0], b = h[h.length - 1], v = e.timeStamp - b[0] > 80 ? 0 : (a[1] - b[1]) / Math.max(16, b[0] - a[0]); P.dt = Math.round(clamp(P.d + (Math.abs(v) > .5 ? Math.sign(v) * .26 : 0), 0, 1) * 2) / 2; depthSay() }
    P.dragS = false
    if (g0?.kind === 'pinch') { if (P.z.s < 1.15) zoomTo(1); if (pts.size === 1) { const q = [...pts.values()][0]; g0 = { kind: 'pan', x: q.x, y: q.y, zx: P.z.x, zy: P.z.y }; wake(); return } }
    wake()
  }
  if (!pts.size) g0 = null
}
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('contextmenu', e => e.preventDefault())
stage.addEventListener('wheel', e => {
  e.preventDefault(); const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
  if (mode === 'road') { stopRide(); hold = null; vel = clamp(vel - d * .0024 / vz, -3.4, 3.4); pushedFar += Math.abs(d); if (sayEl.dataset.t) say(''); if (!everPushed) { everPushed = true; roadUI() } wake() }
  else if (mode === 'book') book.nudge(-d)
  else if (mode === 'tail') { const k = clamp(tailK + Math.sign(d), 0, 2); if (Math.abs(d) > 8 && !tailDrag && Math.abs(tailT - tailS) < 40) { tailT = -k * PW(); wake() } }
  else if (mode === 'pick' && P && !P.out) { const p = XY(e), z = P.z, s = clamp(z.s * Math.exp(-d * (e.ctrlKey ? .01 : .0022)), 1, P.d > .75 ? 4 : 9), k = s / z.s; z.x = p.x - (p.x - z.x) * k; z.y = p.y - (p.y - z.y) * k; z.s = s; holdZoom(); wake() }
}, { passive: false })
addEventListener('gesturestart', e => e.preventDefault())
// 从那条线来的：Esc 只收起盖着的那一页，别的什么都不做；Ctrl+Z 是「退一笔」
if (hosted) keys({ close: () => !sheet.hidden && ((upTo || closeSheet)(), true), undo: () => sheet.hidden && mode === 'try' && !baked && !nib && !!pen && !pen.empty && (pen.undo(), true) })
addEventListener('keydown', e => {
  if (hosted && e.key === 'Escape') return
  if (!sheet.hidden) { if (e.key === 'Escape') closeSheet(); return } if (e.key !== 'Escape' && e.target.closest('button,a,input')) return
  const L = e.key === 'ArrowLeft', R = e.key === 'ArrowRight'
  if (mode === 'road') { if (L || R) { push(clamp(vel + (L ? -.8 : .8), -3, 3)); if (sayEl.dataset.t) say('') } if (e.key === 'Enter' || e.key === ' ') { const c = [...guests, ...owns].filter(g => g.card && !g.wait).map(g => [Math.abs(sx(g) + g.ww / 2 - W / 2), g]).sort((a, b) => a[0] - b[0])[0]; if (c && c[0] < (vx1 - vx0) * .6) pick(c[1]) } }
  else if (mode === 'pick' && P && !P.out) { if (e.key === 'Escape' && !redo) back(); if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { P.touched = true; P.dt = clamp(Math.round(P.dt * 2) / 2 + (e.key === 'ArrowUp' ? .5 : -.5), 0, 1); depthSay(); wake() } }
  else if (mode === 'book') { if (L || R) book.nudge(L ? 260 : -260); if (e.key === 'Escape') closeBook() } else if (mode === 'tail') { if (L || R) { tailT = -clamp(tailK + (R ? 1 : -1), 0, 2) * PW(); wake() } if (e.key === 'Escape') leaveTail() } else if (mode === 'try' && e.key === 'Escape') cancelTry()
})
$('#exit').onclick = () => hosted ? bye() : parent !== window ? parent.postMessage({ type: 'ddx-exit' }, '*') : location.href = '../'

// 转手机：画到一半的先收成一张图，按原来的比例放回新的线上
let rz = 0
function onResize() {
  if (app.clientWidth === W && app.clientHeight === H) return; const u0 = U, v0 = vz, z0 = P, inTry = mode === 'try' && !penEl.hidden
  if (inTry && !(baked?.rec && (!pen || pen.empty))) { const k = inkNow(); nib = null; if (k) { const L = hosted && [...(baked?.rec ? recAt(baked) : []), ...rec]; baked = { canvas: k.c, x: (k.x - W / 2) / vz, up: (lineY - k.y) / vz, w: k.w / vz, h: k.h / vz, ...(L && { rec: L, box: { x: k.x, y: k.y - penTop, w: k.w, h: k.h } }) }; pen.clear() } }
  const wasRide = !!ride; stopRide(); size(); const r = U / u0; for (const o of owns) { o.hh = o.h = o.hh * r; o.ww *= r; o.yoff *= r } const c = -pos / LEN.near; layout(); pos = target = lastPos = wasRide ? restPos() : -c * LEN.near; creaseO = W / 2 + W / 2 / Z + 190 * U - restPos()
  if (z0) { z0.key = ''; z0.from.x = W / 2; z0.from.y = lineY; if (hosted) { z0.z = { s: 1, x: 0, y: 0 }; under() } }
  if (P?.as) hostResize(r, v0, inTry)
  else if (mode === 'try') {
    tryZ = clamp(Math.min(W * .8 / GAP(), (lineY - 56) / (330 * U)), .8, 2.2); cam = vz = tryZ; let p1 = -slotC[trySlot]; pos = target = lastPos = p1
    if (baked) roadFit(baked, r); if (inTry) { fitPen(); baked?.rec ? pour(baked) : tryUI() }
  }
  if (mode === 'book') { book.open(W, H, dpr, lineY, owns, true); weatherUI() }
  for (const g of [...guests, ...owns]) g.cardKey = 0; loadAll(); for (const o of owns) makeCard(o); wake()
}
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(onResize, 160) })

// ———— 开场：先有一条线，线自己带来一队人，停下来，中间空着一个 ————
const restPos = () => { const k = owns.length ? owns[0].slot : 0, l = byId.baker, left = slotC[0] - l.x, half = W / 2 / Z; return -slotC[k] - (owns.length ? 0 : Math.min(0, half - left - 12 * U)) }
function stopRide() { if (!ride) return; ride = null; haze = 1; if (reveal < 1) reveal = 1; for (const g of guests) if (g.z === 'near' && g.wait) { const x = sx(g); if (x > vx1 || x + g.ww < vx0) g.wait = false } }
function tuneFar(sky = true) {            // 停下来时，远处的人别叠在近处的人身后
  const view = [W / 2 - W / 2 / Z, W / 2 + W / 2 / Z], box = guests.filter(g => g.z === 'near' && g.hh > 62 * U).map(g => { const x = wrap(W / 2 + g.x + pos, LEN.near, view[0] - g.ww - 30); return [x, x + g.ww] }); const me = owns[0], c = W / 2 + pos + (me ? me.x + me.ww / 2 : slotC[freeSlot() ?? 0]), r = me ? me.ww / 2 + 30 * U : GAP() / 2; for (let i = 0; i < 4; i++) box.push([c - r, c + r])      // 空位和你画的那个，身后要干净
  let best = 1e9, bo = 0; for (let i = 0; i < 48; i++) { const off = i / 48 * LEN.mid; let n = 0; for (const id of FARS) { const g = byId[id], x = wrap(W / 2 + g.x + pos * SPEED.mid + off, LEN.mid, view[0] - g.ww - 30); let o = 0; for (const [l, r] of box) o += Math.max(0, Math.min(r, x + g.ww) - Math.max(l, x)); n += o / g.ww; if (x + g.ww > view[0] && x < view[1] && (x < view[0] || x + g.ww > view[1])) n += .5 } if (n < best) { best = n; bo = off } } OFF.mid = bo
  if (!sky) return; const s = byId.swallows; OFF.sky = W / 2 + (W < 700 ? .1 : .16) * (view[1] - view[0]) - (W / 2 + s.x + pos * SPEED.sky)
}
async function start() {
  size(); await (hosted ? hostOwn() : loadOwn()); layout(); if (hosted && hostPick()) return; const p1 = restPos(); pos = target = p1; if (hosted && hostBack(p1)) return; tuneFar(); document.fonts?.load('18px Line', '在').catch(() => {}); creaseO = W / 2 + W / 2 / Z + 190 * U - p1; const loaded = loadAll(); for (const o of owns) makeCard(o); roadUI(); acts([], null)
  const live = () => mode === 'road' && !everPushed && !dragging, mine = owns.length > 0
  if (RM) { haze = 1; reveal = 1; put(sayEl, alsoLine); wake(); acts0(); await wait(3600); if (live()) put(sayEl, mine ? '线还在这里。' : '这里空着一个。'); await wait(3000); if (live()) put(sayEl, '推一下这条线。'); return }
  const lead = new Set(mine ? [] : ['elesnail', 'hare']); ride = { lead }; for (const g of guests) if (g.z === 'near') g.wait = true
  const h = mine ? byId.baker : byId.elesnail, x0 = W / 2 + h.x - (mine ? 0 : LEN.near), p0 = vx1 + 6 - x0; pos = target = lastPos = p0; const R = ride; wake()
  tween(1050, t => { if (reveal < 1) reveal = Math.max(reveal, t) }, t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2).then(() => { reveal = 1 })
  await wait(420); if (live()) put(sayEl, alsoLine); await wait(260)
  if (hosted) await roadPics(); else await Promise.race([Promise.all(['baker', 'mouse', 'elephant'].map(async id => { while (!byId[id].card) await wait(60) })), wait(5000)])
  if (ride === R) { let done = 0; const T0 = now(); tween(4200, t => { if (ride !== R) return; done = t; pos = target = p0 + (p1 - p0) * t; haze = smooth(.35, .95, t) }, ease).then(() => { if (ride === R) { stopRide(); pos = target = p1 } })
    await wait(3700) }
  acts0(); if (!live()) { haze = 1; return }
  put(sayEl, mine ? hosted ? '它还在那条线上。' : '它还在线上。' : '这里空着一个。'); if (!mine) tween(1500, t => { gapSag = Math.sin(Math.PI * t) * 7 * U }, t => t).then(() => { gapSag = 0 })
  await wait(2100); if (live()) put(sayEl, '推一下这条线。'); await loaded
}

// ———— 从那条线来：他已经站好，直接画；画完交回那条线 ————
let N = null, onRoad = '', busyH = false    // N 主人刚画的那一位，站在他旁边；onRoad 在路上画好、已经存下来的那张
let saving = null, badSave = false, held = null    // saving 正在存；badSave 手指画的没存上；held 拍的那张没存上，先留着
const ALL = { x: 0, y: 0, w: 1, h: 1 }, itemFor = (g, far) => { const i = g.own ? 'mine' : g.id, f = n => items.find(q => q.id === n); return (far && f(i + '.far')) || f(i) || { id: i, go: g.first, size: '画多大都行', stand: {} } }
const bigSay = (g, w) => w ? w === 1 ? '远一点，画小一半。' : '很远了，指甲那么大。' : (g.z === 'sky' ? '飞在你那条线上面，' : g.id === 'whale' ? '浮在你那条线上，' : '站在你那条线上，') + itemFor(g).size + '。'
// 画到一半的，每一位各记各的（shared/draft.js，留一个月）：从那条线来的、在路上挑的，都在他自己那一格；路上自己画的那个，也有一格。只有「退一笔」和画完，才会拿掉
const mineOf = g => g.own ? 'mine' : g.id, ownOf = g => g.own ? g.work || '' : '', isItem = g => !!item && item.split('.')[0] === mineOf(g) && (!g.own || !ownId || g.work === ownId)          // isItem：就是网址里点名的那一位
const slot = g => !g ? keyOf('line', '') : isItem(g) ? keyOf('line', item, ownId, redo) : keyOf('line', mineOf(g), ownOf(g))
const jot = (at, more) => !!P && write(slot(P.g), { at, id: mineOf(P.g), d: P.dt, ink: P.pen, ...more })                                   // 记一下走到哪一步，手机把页面丢了也能接着
// 这一页刚才在谁那里（换过一位的话，就不是网址里那位了）。只在刷新、相机回来的时候用，重新走进来就不算
const fresh = performance.getEntriesByType('navigation')[0]?.type === 'navigate'
const here = { get() { try { const h = JSON.parse(sessionStorage.getItem('ddx-line-here')); return h?.u === location.search && !fresh ? h : null } catch { return null } }, set(g) { try { g === null ? sessionStorage.removeItem('ddx-line-here') : sessionStorage.setItem('ddx-line-here', JSON.stringify({ u: location.search, id: g ? mineOf(g) : '', own: g ? ownOf(g) : '' })) } catch {} } }
function store1(q) { saving = q; const slow = setTimeout(() => say('正在存，等一下。'), 1200), done = () => { clearTimeout(slow); if (saving === q) saving = null }; q.then(done, done); return q }       // 存得慢，就说一声
// 老画那位现在在屏幕上哪里：那条线从这里接着演，他不会跳一下
function box() { const p = P; if (!p || (!p.ink && !p.g.card)) return null; const q = pickGeom(), z = p.z, o = { x: q.x * z.s + z.x, y: q.y * z.s + z.y, w: q.w * z.s, h: q.h * z.s }; if (N?.h && p.kept) { const w = N.h * N.a; o.mine = { x: N.cx - w / 2, y: lineY + lineS(N.cx) + 1.2 * U - N.up - N.foot * N.h, w, h: N.h } } return o }       // mine：他画的那个站在哪里
let going = false, sure = false
async function bye(id) {                   // 走。正在存的话，等它存完；没存上就不走。手指画的每一笔都记着，随时能走
  if (going) return; going = true; const safe = mode !== 'try' || flush()
  if (saving) { const got = await Promise.race([saving.then(v => v || true, () => false), wait(8000).then(() => true)]); if (!got) { going = false; return } if (typeof got === 'string') id = got }
  id = (typeof id === 'string' && id) || P?.kept || onRoad || ''; if (!id && !safe && !sure) { sure = true; going = false; say('画还没放上去。再点一次就走。'); return }          // 连笔画都记不下来（浏览器不让存），才说这一句
  if (P && mode !== 'try' && !(held && !id)) P.pen ? jot('pick') : drop(slot(P.g)); here.set(null); toLine(id, box())
}
addEventListener('pageshow', e => { if (e.persisted) going = false })
addEventListener('pagehide', () => { if (hosted && mode === 'try' && !penEl.hidden) flush() })
// 存成一张图片：没存上的时候，画也不会丢
function savePic(c) {
  if (!c) return; const m = Math.round(Math.max(c.width, c.height) * .06), o = canvas(c.width + m * 2, c.height + m * 2), g = o.getContext('2d'); g.fillStyle = PAPER; g.fillRect(0, 0, o.width, o.height); g.drawImage(c, m, m)
  o.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = '我的画.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4) }, 'image/png')
}
const under = () => { const w = nearH(P.g) * P.g.w / P.g.h0; app.style.setProperty('--gx', Math.round(clamp(W / 2 - w / 2, 40, Math.max(40, W - 500))) + 'px') }        // 宽的屏幕上，话站在他脚下
const whoAt = () => { under(); setCorner('谁画的', () => openWho(P.g)) }

async function hostOwn() {                 // 主人自己画过的：点名来的那一位；没点名，就让最近几位站在路上
  const add = async (w, slot) => { const b = w && (w.self || w.thing); if (!b) return; const work = w.id; const c = await fromPNG(b), a = c.width / c.height; let h = 196 * U, wd = h * a; if (wd > 230 * U) { wd = 230 * U; h = wd / a } owns.unshift({ id: 'own' + slot, own: true, work, z: 'near', name: '你画的', img: c, body: bodyOf(c), w: c.width, h0: c.height, h, hh: h, ww: wd, foot: w.self && w.way !== 'line' ? 1 : w.foot ?? 1, yoff: 0, slot, sag: 1, close: 1, fade: 1, x: 0 }) }
  try { if (items.find(i => i.id === item)?.own) { let w = await ownWork(); if (!w) { const l = (await list()).filter(w => w.hasSelf); if (l.length) w = await get(l[l.length - 1].id) } await add(w, 0) }
    else if (!item) { let k = 0; for (const w of (await list()).filter(w => w.way === 'line' && w.hasSelf).slice(-3)) await add(await get(w.id), k++) } } catch (e) { console.warn('own', e.message) }
}
function hostPick() {                      // 从那条线带着名字来的：不开场，不用再挑
  const h = here.get(), id = h ? h.id : item.split('.')[0], g = id === 'mine' ? owns.find(o => o.work === h?.own) || owns[0] : byId[id]; if (!g) return false
  let D0 = read(slot(g)) || {}; if (fresh && D0.at === 'kept') D0 = {}          // 画完是划回去的，那一张已经站在线上了：重新走进来，就从头画
  const K = savedHere(), D = K && !D0.at ? { at: 'kept', kept: K } : D0
  document.fonts?.load('18px Line', '在').catch(() => {}); reveal = haze = 1; everPushed = true; if (g.z === 'near') { pos = -(g.x + g.ww / 2); tuneFar() } else pos = -(g.x + g.ww / 2) / SPEED[g.z]
  target = lastPos = pos; creaseO = W / 2 + W / 2 / Z + 190 * U - pos; pick(g, { d: D.d ?? (isItem(g) && (/\.far$/.test(item) || step === 'far') ? 1 : 0) })
  if (D.at === 'kept') keptBack(D.kept); else if (D.at === 'held') heldBack(D); else if (redo) { ended(); if (D.d == null) get(redo).then(w => { const d = { far: 1, mid: .5 }[w?.extra?.dist]; if (d && P?.g === g) { P.d = P.dt = d; wake() } }).catch(() => {}) } else if (D.at === 'done' && !(fresh && P.pen)) ended(); else if (D.at === 'try' || byFinger || (fresh && P.pen)) beside(true)          // 走进来的，画到一半的直接摆出来：那条线上说了「还在这里」
  wait(2600).then(loadAll); return true
}
function hostBack(p1) {                    // 自己挑的那条路，走到一半被刷新：不再开场，接着刚才那一步
  const D = read(slot()), K = savedHere(); if (K && !D) { toLine(K); return true } if (D?.at !== 'roadtry' && !here.get()) return false
  reveal = haze = 1; everPushed = true; lastPos = p1; tuneFar(); creaseO = W / 2 + W / 2 / Z + 190 * U - p1; loadAll(); for (const o of owns) makeCard(o); roadUI(); if (D?.at === 'roadtry') startTry(); else { resetIdle(); roadPics() } wake(); return true
}
function hostRoad() {
  setCorner('谁画的', openAll); if (stuck) { how('拍的那张还没存上。'); return acts([['存成图片', () => savePic(stuck.img)]], ['再存一次', () => roadShot(stuck.img, stuck.foot, stuck.photo)]) }
  how(''); acts(onRoad ? [] : [[SAY.byHand + '一个', () => startTry()], [MOUSE ? SAY.shoot : '拍下纸上那个', fromPhoto], SAY.shootHow], onRoad ? ['放到那条线上', () => bye(onRoad)] : null)
}

// 他的图。小的先到就先站小的，大的到了再换；中间、远处那两张晚一点没关系。两秒半还没来，说一声；来不了，可以再试
const firstSay = p => p.dt === 1 ? itemFor(p.g, 1).go : p.dt > .25 ? midSay() : p.first
function bring(p, again) {
  const g = p.g, mine = p.turn = (p.turn || 0) + 1, sizes = ['', '.b', '.f', ...(g.mw ? ['.m'] : []), ...(g.z === 'mid' ? [] : ['.r'])]; p.came ||= new Promise(r => { p.come = r }); p.gone = p.late = false
  if (g.own) { p.ink = g.img; p.body = g.body; makeCard(g).catch(() => {}); p.here = true; p.come(); return }
  if (again) { stopImgs(); g.cardKey = 0; for (const k of sizes) loadImg(g.id + k, true).catch(() => {}) }
  const big = () => Promise.all([pic(g, ''), pic(g, '.b')]).then(([a, b]) => { if (P === p && !p.ink) { p.ink = a; p.body = b; p.key = ''; wake() } }), small = makeCard(g).then(() => { if (!g.card) throw new Error('card') }, e => { g.cardKey = 0; throw e })
  for (const [k, f] of [['.f', 'far'], ...(g.mw ? [['.m', 'mid']] : [])]) pic(g, k).then(i => { if (P === p) { p[f] = i; p.key = ''; wake() } }).catch(() => {})
  const b1 = big(), here1 = () => { if (P !== p || p.here) return; const told = p.late || p.gone; p.here = true; p.late = p.gone = false; p.come(); if (told) picUI(true) }, gone1 = () => { if (P !== p || p.here || p.gone || p.turn !== mine) return; p.gone = true; p.late = false; picUI() }
  b1.then(here1, () => {}); small.then(here1, () => {}); Promise.allSettled([b1, small]).then(gone1)
  b1.catch(async () => { for (let i = 1; i < 4 && P === p && !p.ink && p.turn === mine; i++) { await wait(1500 * i); if (p.here) await big().catch(() => {}) } })
  wait(2500).then(() => { if (P === p && !p.here && !p.gone && p.turn === mine) { p.late = true; picUI() } }); wait(15000).then(gone1)
}
function picUI(back1) {                    // 图在路上、没有到、后来又到了：改底下那两句和按钮
  const p = P; if (mode === 'pick' && !p.out) { p.word = ''; if (p.gone) { say('图没有到，网断了吗？'); how('') } else { words(); if (back1) say(firstSay(p)) } pickUI() } else if (mode === 'try') { how(sideHow(p)); besideUI() }
}
function retry() { const p = P; if (!p) return; bring(p, true); p.late = true; if (mode === 'pick') { p.word = ''; words(); say(firstSay(p)); pickUI() } else picUI() }
const sideHow = p => p.gone ? '图没有到，网断了吗？' : p.late ? '图在路上。' : '画在旁边，线的上面。'
// 自己挑的那条路：一张都没来，也说一声
const noPics = () => hosted && !guests.some(g => g.card); let picsNo = 0
async function roadPics() {                // 等走在最前面的三位；五秒到不齐，有谁算谁。一位都没有，就停在这里说清楚
  const me = ++picsNo; let t0 = now(), told = 0; const again = async () => { told = 0; t0 = now(); lost = 0; say('图在路上。'); acts([], null); stopImgs(); for (const g of guests) { g.cardKey = 0; for (const k of [g.z === 'mid' ? '.f' : '.r', '.b']) loadImg(g.id + k, true).catch(() => {}) } loadAll() }
  while (me === picsNo && mode === 'road' && !(noPics() ? 0 : now() - t0 > 5000 || ['baker', 'mouse', 'elephant'].every(id => byId[id].card))) {
    await wait(60); if (me !== picsNo || mode !== 'road' || !noPics()) continue; const t = now() - t0
    if ((t > 15000 || lost > 3) && told < 2) { told = 2; say('图没有到，网断了吗？'); actKey = ''; acts([], ['再试一次', again]) } else if (t > 2500 && !told) { told = 1; say('图在路上。') }
  }
  if (told && me === picsNo && mode === 'road') { say(''); actKey = ''; if (!ride) roadUI(); else acts([], null) }
}

// 第一笔：蓝的，照着原画的墨，慢慢画出来
function cuePts(d) { if (!d) return null; const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), o = []; p.setAttribute('d', d.replace(/-?\d*\.?\d+/g, n => +n * 1000)); const L = p.getTotalLength(), n = Math.max(8, Math.ceil(L / 14)); for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(L * i / n); o.push([q.x / 1000, q.y / 1000]) } o.len = L; return o }
function hostCue(p, ms) { if (p.g.own) return; p.cue = { a: cuePts(itemFor(p.g).stand?.cue), b: cuePts(itemFor(p.g, 1).stand?.cue), k: 0, o: 1 }; Promise.all([wait(RM ? 0 : ms), p.came]).then(() => tween(clamp((p.cue.a?.len || 900) * 1.3, 620, 1500), t => { p.cue.k = t }, t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)) }
const BRUSH = { elephant: .015, owl: .024, tiger: .024 }                 // 毛笔画的线很粗，蓝的也跟着粗一点才看得见
function drawCue(p, q) {
  const c = p.cue, A = (p.d > .75 ? c.b : c.a) || c.a, o = c.o * (1 - p.mark) * (1 - smooth(1.15, 1.7, p.z.s)); if (!A || !c.k || o < .02) return
  const n = c.k * (A.length - 1), w0 = Math.max(clamp(2.8 * U, 2.3, 3.4), q.h * (BRUSH[p.g.id] || 0) * (1 - smooth(.3, .7, p.d))), S = i => [q.x + A[i][0] * q.w, q.y + A[i][1] * q.h]; ctx.globalAlpha = o; ctx.strokeStyle = ctx.fillStyle = INK; ctx.lineCap = ctx.lineJoin = 'round'; let e = S(0)
  for (let i = 0; i < n; i++) { const a = S(i), b = S(i + 1), f = Math.min(1, n - i); e = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; ctx.lineWidth = w0 * (.88 + .24 * Math.abs(Math.sin(i * 1.7))); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...e); ctx.stroke() }
  if (c.k < 1) { ctx.beginPath(); ctx.arc(e[0], e[1], w0 * .9, 0, 7); ctx.fill() } ctx.globalAlpha = 1
}
const hideCue = p => { const c = p.cue; if (c && c.o === 1) tween(320, t => { c.o = 1 - t }) }

// 画好了：拍下来，或者就留在本子里，两样一样大
function two(q, a, b) {
  farUI(); actKey = a[0] + '|' + b[0]; quiet = now() + 320; const L = document.createElement('div'), R = document.createElement('div'); R.className = 'pair'; if (q) L.append(btn(q[0], q[1], 'q', 1)); R.append(btn(a[0], a[1], 'go', 1), btn(b[0], b[1], 'go', 110)); actsEl.replaceChildren(L, R); low.scrollTop = 0       // 右边那个正好在「画好了」的位置上，多等一会儿，免得连点按到
}
function rest(p) {                         // 手都放开，镜头退回来
  p.hold = 0; p.markOn = false; p.dragD = p.dragS = false; p.dt = Math.round(clamp(p.dt, 0, 1) * 2) / 2; g0 = null; const z = { ...p.z }, s = p.side; if (z.s > 1.001 || s) tween(260, t => { p.z.s = lerp(z.s, 1, t); p.z.x = z.x * (1 - t); p.z.y = z.y * (1 - t); p.side = s * (1 - t) })
}
function ended() {
  const p = P; if (!p || p.out) return; p.out = true; rest(p); hideCue(p); keepAwake(false); farUI(); jot('done'); if (hosted) sit(item && item.split('.')[0] === (p.g.own ? 'mine' : p.g.id) ? item : who(p).item, true); whoAt(); if (redo) { say('把你画的那一位，拍下来。'); how(SAY.shootHow); acts([], [SAY.shoot, shot]); return }
  say('要拍下来吗？'); how(SAY.shootHow + '不拍也一样，画在本子里就好。'); two(['还没画完', again], [SAY.shoot, shot], ['就留在本子里', stay])
}
function again() { const p = P; if (!p || busyH || p.kept) return; p.out = false; mode = 'pick'; if (p.cue) p.cue.o = 1; p.word = ''; pickUI(); words(); say(p.dt > .75 ? farSay() : p.dt > .25 ? midSay() : p.first); jot('pick'); wake() }
const who = p => ({ item: itemFor(p.g, p.dt === 1).id, step: p.g.own ? 'mine' : p.dt === 1 && itemFor(p.g, 1).step === 'far' ? 'far' : 'near' })
const extraOf = more => { const p = P; return { walker: p ? p.g.own ? 'mine' : p.g.id : '', dist: p ? p.dt > .75 ? 'far' : p.dt > .25 ? 'mid' : 'near' : '', ...more } }
async function saveIt(img, foot, kind, photo, more) {        // 先存，再演。more：tall 是旁边那位的几倍高；up 离那条线多高（只有天上的才有）
  const p = P, about = p ? item && item.split('.')[0] === (p.g.own ? 'mine' : p.g.id) ? step ? {} : { step: who(p).step } : who(p) : { item: '', step: 'near' }
  const mine = slot(p && p.g), site = keyOf('line', item || (step && '~' + step), ownId, redo), other = site !== mine && read(site)           // keep() 会清掉网址里那一位的草稿；这次画的是别人，就把那一位的放回去
  const id = await keep({ way: 'line', ...about, how: kind, ink: img, thing: img, self: img, inkAt: img ? ALL : null, foot, photo, say: img ? '你画的也站上来了。' : '好，就留在本子里。', extra: extraOf(more) })
  drop(mine); if (other) write(site, other); if (p) p.pen = null; return id
}
const nod = async (o, n = 2, a = -.075) => { await tween(n * 430, t => { o.nod = a * Math.sin(Math.PI * n * t) ** 2 * (1 - .3 * t) }, t => t); o.nod = 0 }
const thump = (cx, a = 6.5) => { if (!RM) waves.push({ u: (cx - W / 2) / vz - pos, t: now(), a: a * U }); buzz(12); wake() }
async function walk(p, n = 3) {             // 沿着线往前走几步，右边空出来；会飞的、会游的滑过去
  const fly = p.g.z === 'sky' || p.g.id === 'whale', w = goodH(p) * p.g.w / p.g.h0, l = sL(), R = sR() - l, s0 = Math.min(1, R * (W < 700 || land ? .5 : .4) / w); p.as = { k: 0, s: s0, x: l + (land ? 0 : Math.max(W * .06, W < 700 ? 14 : W * .5 - 300 * U)) + w * s0 / 2 }
  await tween(n * 430, t => { const s = t * n; p.as.k = fly ? io(t) : Math.min(1, (Math.floor(s) + smooth(0, .8, s % 1)) / n); p.bob = fly ? 0 : Math.sin(Math.PI * Math.min(1, (s % 1) / .8)) * 6 * U; p.nod = fly ? 0 : -.03 * Math.sin(Math.PI * s) }, t => t); p.bob = p.nod = 0; p.as.k = 1
}
async function stay() {
  const p = P; if (!p || busyH || p.kept) return; busyH = true; acts([], null); mode = 'leaving'
  try { p.kept = await store1(saveIt(null, p.g.foot, 'none')) } catch (e) { console.warn('keep', e?.message); busyH = p.out = false; mode = 'pick'; ended(); say(unsaved(e)); return }
  jot('kept', { kept: p.kept }); rushT = now(); say('好，就留在本子里。'); how(''); await beat(RM ? 0 : 260); await nod(p); await walk(p); busyH = rush = false
  say(p.g.z === 'sky' ? '往前飞了一段。' : p.g.id === 'whale' ? '往前游了一段。' : '往前走了几步。'); how('右边空出来了，留给下一位。'); acts([[SAY.shootLater, shot]], ['放到那条线上', () => bye(p.kept)])
}
// 两个站在一起：他画的和旁边那位差不多一样大（按面积），一起缩到放得下
const tallOf = (p, img) => +clamp(Math.sqrt(p.g.w / p.g.h0 / (img.width / img.height)), .7, 1.6).toFixed(2)
function pairGeo(p, a, tall) { const l = sL(), R = Math.min(sR() - l, 900), h = goodH(p), w = h * p.g.w / p.g.h0, h2 = h * tall, w2 = h2 * a, gap = 24 * U, big = Math.max(h, h2), s = Math.min(1, (R - (land ? 12 : 44)) / (w + gap + w2), Math.min(lineY - 74, 270 * U) / big), x = (l + sR() - (w + gap + w2) * s) / 2; return { s, x: x + w * s / 2, h: h2 * s, cx: x + (w + gap + w2 / 2) * s, up: p.g.z === 'sky' ? -p.air * .8 : 0 } }
async function shot() {
  const p = P; if (!p || busyH) return; busyH = true; if (!p.kept && !held) jot('done'); const r = await takeDrawing({ hint: '把你画的那一个，挪进框里', stay: !p.kept && !redo && !held }); busyH = false; if (!r || P !== p) return; if (r.stay) return stay(); if (r.error) { say(SAY.badPhoto); return }
  const c = cutOut(r); land1({ img: c.img, foot: c.foot, photo: r.photo })
}
async function land1(H1) {                 // 拍的那一张：存（再拍的就换掉，照片也换），再站上来
  const p = P; if (busyH) return; busyH = true; acts([], null); how(''); mode = 'leaving'; const { img, foot, photo } = H1, tall = tallOf(p, img), G = pairGeo(p, img.width / img.height, tall), more = { tall, ...(G.up ? { up: +(G.up / G.h).toFixed(2) } : {}) }, stood = () => { N = { img, body: bodyOf(img), a: img.width / img.height, foot, tall, up: 0, drop: 0, nod: 0 }; pairUp(); wake() }
  try {
    if (p.kept) await store1(amend(p.kept, { how: 'photo', say: '你画的也站上来了。', ink: img, thing: img, self: img, inkAt: ALL, foot, photo: photo || null, extra: extraOf(more) })); else p.kept = await store1(saveIt(img, foot, 'photo', photo, more))
  } catch (e) {                            // 没存上：画还站在这里，再按一次就再存
    console.warn('keep', e?.message); held = H1; busyH = false; stood(); p.as.k = 1; try { jot('held', { ink: img.toDataURL('image/png'), foot, kept: p.kept || '', strokes: p.pen }) } catch {}
    say(unsaved(e)); acts([['存成图片', () => savePic(img)], [SAY.reshoot, shot]], ['再存一次', () => land1(H1)]); return
  }
  held = null; jot('kept', { kept: p.kept }); rushT = now(); stood(); N.drop = -Math.min(130 * U, lineY * .3); if (!p.as.k) tween(620, t => { p.as.k = t }); show2(p, true)
}
async function heldBack(D) { const p = P; p.out = true; p.kept = D.kept || ''; mode = 'leaving'; if (p.cue) p.cue.o = 0; const c = await unbake(D.ink); if (P !== p) return; if (!c) { p.out = false; mode = 'pick'; return ended() } const H1 = { img: c, foot: D.foot ?? 1, photo: null }; held = H1; const tall = tallOf(p, c); N = { img: c, body: bodyOf(c), a: c.width / c.height, foot: H1.foot, tall, up: 0, drop: 0, nod: 0 }; pairUp(); p.as.k = 1; say('刚才没存上，再按一次。'); how(''); acts([['存成图片', () => savePic(H1.img)], [SAY.reshoot, shot]], ['再存一次', () => land1(H1)]); wake() }
function pairUp() { const p = P, G = pairGeo(p, N.a, N.tall); p.as = { k: p.as?.k || 0, s: G.s, x: G.x }; N.h = G.h; N.cx = G.cx; N.card = null; N.up = G.up }
function drawN() {
  const w = N.h * N.a, b = lineY + lineS(N.cx) + 1.2 * U - N.up + N.drop; N.card ||= card(N.img, N.body, w * dpr, N.h * dpr); ctx.save(); if (N.nod) ctx.transform(1, 0, -N.nod, 1, N.nod * b, 0); ctx.drawImage(N.card, N.cx - w / 2, b - N.foot * N.h, w, N.h); ctx.restore()
}
async function show2(p, photo) {           // 他画的落到旁边：线沉一下，那位点点头
  const d0 = N.drop; if (d0 < -1) await tween(clamp(150 + Math.sqrt(-d0) * 28, 200, 520), t => { N.drop = d0 * (1 - t) }, t => t * t); N.drop = 0; if (!N.up) thump(N.cx, 7.5); say('你画的也站上来了。'); how(''); await beat(RM ? 0 : 520); await nod(p); busyH = rush = false
  acts(photo ? [[SAY.reshoot, shot]] : [], ['放到那条线上', () => bye(p.kept)])
}
async function keptBack(id) {              // 存好以后页面被手机丢了：回来就站在最后一步
  const p = P; p.out = true; p.kept = id; mode = 'leaving'; if (p.cue) p.cue.o = 0; say('已经画好了。'); how(''); jot('kept', { kept: id }); const go = ['放到那条线上', () => bye(id)], more = [!redo && ['再画一次', () => { drop(slot(p.g)); p.pen = null; N = null; p.as = null; p.kept = ''; again() }]]; acts(more, go)
  const w = await get(id).catch(() => null); if (!w || P !== p || !p.kept || busyH) return; if (w.how !== 'finger') acts([...more, [w.how === 'photo' ? SAY.reshoot : SAY.shootLater, shot]], go)
  if (w.thing) { const c = await fromPNG(w.thing); if (P !== p || !p.kept || busyH) return; N = { img: c, body: bodyOf(c), a: c.width / c.height, foot: w.foot ?? 1, tall: w.extra?.tall || tallOf(p, c), up: 0, drop: 0, nod: 0 }; pairUp(); p.as.k = 1; wake() }
}

// 没有纸笔：他站到一边，手指画在他旁边
const sideBox = p => { const l = sL(), R = sR() - l, h = goodH(p), w = h * p.g.w / p.g.h0, m = l + (W < 700 ? 12 : land ? 0 : W * .06), s = Math.min(1, R * (W < 700 || land ? .46 : .4) / w); return { s, x: m + w * s / 2, r: m + w * s } }
async function beside(fast) {              // p.pen：上次画到一半的，照样一笔一笔放回来
  const p = P; if (!p || p.out || mode !== 'pick') return; mode = 'try'; app.dataset.mode = 'try'; farUI(); rest(p); p.d = p.dt; p.as = { k: fast ? 1 : 0, ...sideBox(p) }; badSave = false; baked = p.pen; p.pen = null; how(sideHow(p)); say(firstSay(p)); actKey = ''; besideUI(); keepAwake(true)
  if (!fast) await tween(560, t => { if (p.as) p.as.k = t }); if (mode !== 'try' || P !== p) return
  const ink = baked; fitPen(); penEl.hidden = false; newPen(); if (ink) { if (ink.W !== W || ink.H !== H) sideFit(ink, U / (ink.U || U), ink.v || vz); pour(ink) } wake()
}
// 每一笔以后记一下，手机把页面刷新了，画还在
let saveT = 0
const later = () => { clearTimeout(saveT); saveT = setTimeout(flush, 260) }
function flush() {
  clearTimeout(saveT); if (mode !== 'try') return true; const ink = inkHeld(); if (P) return jot(ink ? 'try' : 'pick', { ink }) || !ink; if (ink) return write(slot(), { at: 'roadtry', ink }); drop(slot()); return true          // 记不下来就给 false
}
const oneBack = ['退一笔', () => { if (pen && !baked) pen.undo() }], keepPic = () => badSave && ['存成图片', () => savePic(inkNow()?.c)]
function besideUI() {
  const some = !!baked || (!!pen && pen.count > 0), p = P; if (some) hideCue(p); else if (p.cue) p.cue.o = 1
  acts([some && oneBack, [SAY.paper, cancelTry], some && keepPic(), p.gone && ['再试一次', retry]], some ? ['画好了', endTry] : null); later()
}
// 回到纸上：笔画先收着，再点「用手指画」就都在
async function leaveBeside() { const p = P; p.pen = inkHeld(); nib = null; mode = 'pick'; clearTimeout(saveT); penEl.hidden = true; pen?.clear(); baked = null; if (p.cue) p.cue.o = 1; p.word = ''; pickUI(); words(); say(p.gone ? '图没有到，网断了吗？' : firstSay(p)); jot('pick'); const a = p.as; await tween(480, t => { a.k = 1 - t }); if (P === p && p.as === a && mode === 'pick') p.as = null }
async function endBeside() {
  const p = P, k = inkNow(); if (!k || busyH) return; flush(); busyH = true; mode = 'leaving'; p.out = true; acts([], null); keepAwake(false)
  const cx = k.x + k.w / 2, lift = lineY + lineS(cx) - (k.y + k.h - 4), foot = lift < 0 ? clamp(1 + lift / k.h, .5, 1) : (k.h - 4) / k.h, up = p.g.z === 'sky' && lift > 12 ? lift : 0, tall = +(k.h / (goodH(p) * p.as.s)).toFixed(2)      // 只有请来的那位会飞，画的才留在天上；别的都落到线上
  N = { img: k.c, body: bodyOf(k.c), a: k.c.width / k.c.height, foot, tall, up, drop: up ? 0 : -Math.max(0, lift), nod: 0, cx, h: k.h }; penEl.hidden = true; const was = baked; baked = null; draw(now())
  try { p.kept = await store1(saveIt(k.c, foot, 'finger', null, { tall, ...(up ? { up: +(up / k.h).toFixed(2) } : {}) })) } catch (e) { console.warn('keep', e?.message); N = null; p.out = busyH = false; mode = 'try'; baked = was; penEl.hidden = false; badSave = true; tryUI(); say(unsaved(e)); wake(); return }
  badSave = false; pen.clear(); jot('kept', { kept: p.kept }); rushT = now(); show2(p)
}
function hostResize(r, v0, inTry) {        // 转手机：他还在一边，画了一半的收成一张图，按原来的样子放回旁边
  const p = P; if (N) { pairUp(); p.as.k = 1; return } Object.assign(p.as, sideBox(p)); if (mode !== 'try') return
  if (baked) sideFit(baked, r, v0); if (inTry) { fitPen(); baked?.rec ? pour(baked) : tryUI() }
}
function sideFit(b, r, v0) { const l = P.as.r + 10, room = Math.max(60, sR() - l - 12), f = Math.min(r, room / (b.w * v0), (lineY - 60) / (Math.max(b.up, 1) * v0)) * v0, w = b.w * f; Object.assign(b, { x: (l + (room - w) / 2 - W / 2) / vz, up: b.up * f / vz, w: w / vz, h: b.h * f / vz, W, H, U, v: vz }) }

const alsoLine = hosted ? '在纸的下边，也画一条。' : '在本子下面，也画一条。'

// 走进来：很快迈开步子，然后一直慢下来
const ease = t => { const a = .12, k = 2.7, f = u => 1 - Math.exp(-k * u), n = 1 - Math.exp(-k); const s = t < a ? t * t / (2 * a) : t - a / 2; return f(s / (1 - a / 2)) / n }
function acts0() { if (mode === 'road') { actKey = ''; roadUI() } }
window.__line = { get s() { return { onRoad, kept: P?.kept, as: P?.as && { ...P.as }, n: N && { cx: N.cx, h: N.h }, mode, pos, vel, vz, Z, cam, fog, leave, reveal, ride: !!ride, haze, owns: owns.length, slots: owns.map(o => o.slot), P: P && { id: P.g.id, d: P.d, z: P.z, mark: P.mark, k: P.k, side: P.side, mid: !!P.mid, far: !!P.far }, tailK, U, W, H, lineY, len: LEN.near, cards: guests.filter(g => g.card).length, book: book && book.state } }, go(p) { stopRide(); pos = target = p; everPushed = true; reveal = 1; haze = 1; wake() }, vis() { return [...guests, ...owns].filter(g => g.card && !g.wait).map(g => { const x = sx(g); return { id: g.id, z: g.z, l: Math.round(X(x)), r: Math.round(X(x + g.ww)), h: Math.round(g.hh * vz) } }).filter(q => q.r > 0 && q.l < W) }, mid() { const c = [...guests, ...owns].filter(g => g.card && !g.wait && g.z === 'near').map(g => [Math.abs(sx(g) + g.ww / 2 - W / 2), g]).sort((a, b) => a[0] - b[0])[0][1]; return { id: c.id, ...this.where(c.id) } }, gap() { const k = freeSlot(); return k == null ? null : { x: X(wrap(W / 2 + slotC[k] + pos, LEN.near, vx0 - GAP())), w: GAP() * vz } }, show(id) { stopRide(); const g = byId[id]; pos = target = (g.z === 'near' ? -(g.x + g.ww / 2) : -(g.x + g.ww / 2 + OFF[g.z]) / SPEED[g.z]); everPushed = true; reveal = haze = 1; for (const q of guests) q.wait = false; wake() }, pick(id) { this.show(id); pick(byId[id]) }, where(id) { const g = [...guests, ...owns].find(q => q.id === id || (id === 'own' && q.own)), x = sx(g); return { x: X(x + g.ww / 2), y: lineY + (base(g, x) - g.hh * .45) * vz, w: g.ww * vz, h: g.hh * vz, ready: !!g.card } } }
start()
