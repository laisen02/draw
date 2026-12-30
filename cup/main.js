import { GEO, CROP } from './figs.js'
import { FIGS, TRAY, NEXT, PHOTOS, RESCUE, DRUM, TWICE, JUST, SAID } from './data.js'
import { PAPER, BAND, aside as beside, lineAt, unit, road as drawRoad, sheetTile } from './line.js'
import { glance, edge, tidyLoop, areaOf, region, scissors, study } from './tone.js'
import { pickPhoto, loadBitmap, takeDrawing } from '../shared/photo.js'
import { ballpoint } from '../shared/pen.js'
import { zoomable } from '../shared/zoom.js'
import { keepAwake } from '../shared/wake.js'
import { hosted, item, step as stepId, redo, keep, leave, draft, savedHere, ownWork, get as work, amend, fromPNG, fit as small, MOUSE, SAY, unsaved, keys, sit } from '../shared/room.js'
import { over } from '../shared/back.js'
import { items } from './items.js'

const $ = q => document.querySelector(q), app = $('#app'), stage = $('#stage'), scene = $('#scene'), men = $('#men'), man = $('#man'), photo = $('#photo'), bar = $('#bar'), low = $('#low'), tray = $('#tray'), paper = $('#paper'), shelf = $('#shelf'), lasso = $('#lasso')
const [arc, drop, flip, ln] = ['.arc', '.drop', '.flip', '.ln'].map(q => man.querySelector(q)), [sh, bd, nk, lb, li] = ['.sh', '.bd', '.nk', '.lb', '.li'].map(q => man.querySelector(q))
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches
const wait = ms => new Promise(r => setTimeout(r, still ? Math.min(ms, 60) : ms)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), nextFrame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
let rush = null // 从线上来：点一下屏幕，后面的动画直接走完
const move = (el, frames, o) => still || rush?.on ? { finished: Promise.resolve(), cancel() {} } : el.animate(frames, o), el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n }

// 从那条线来的：线下面是一整块（below）。话在上（words），按钮贴着纸边（feet），放不下就自己换行。样品不用它
const tipBox = $('#draw .talk'), segE = $('#seg'), two = $('#two'), below = el('div'), words = el('div'), late = el('p', 'mini'), feet = el('div'), how = el('p', 'mini'), num = (e, n) => parseFloat(getComputedStyle(e).getPropertyValue(n)) || 0
if (hosted) { below.id = 'below'; words.id = 'words'; late.id = 'late'; feet.id = 'feet'; how.id = 'how'; feet.append(how, low, two, bar); late.setAttribute('role', 'status'); words.append(late); below.append(words, feet); app.append(below); app.prepend($('#top')) }

// 从线上来的：IT 是哪一位（没有就是主人自己挑）；kept 是存好的那张画；OWN 是主人自己画过的那位
const IT = hosted ? items.find(i => i.id === item) || null : null, free = hosted && !IT, CUE = {}, INKC = [38, 66, 170]; for (const i of items) CUE[i.own ? 'own' : i.id.split('.')[0]] ||= i.stand
const CUPH = 130 // 现成那张杯子照片的高宽比，乘 90
// how0：存的那张是怎么来的；lost：没存上的那一次；busyP：正在存
let kept = null, how0 = '', OWN = null, auto = 0, saving = 0, lost = null, busyP = null
if (hosted) { FIGS.keene = { ...DRUM }; for (const k in SAID) FIGS[k] = { ...FIGS[k], line: SAID[k] } }
const pic = (id, x = '') => id === 'own' ? OWN[x] : 'img/' + id + x + '.webp'
// 他坐在哪里。照片上用 M：照片宽高的比例，h 是照片宽的比例。空白页上用 G：像素
let step = 'home', who = 'fish', M = { u: 0.5, v: 0.3, h: 0.34, r: 0, f: 1 }, G = { x: 0, y: 0, h: 200, r: 0, f: 1 }
// P：照片。base：照片现在显示多大。R：照片左上角在屏幕哪里。art：主人的画
let P = null, base = { w: 1, h: 1 }, pan = { x: 0, y: 0 }, R = { x: 0, y: 0 }, pen = null, art = null, turn = 0, suit = 0, idle = 0, told = {}, seg = 0, tip = 0, stepT = 0
const onPhoto = () => step !== 'home', W = () => app.clientWidth, H = () => hosted && app.style.height ? document.documentElement.clientHeight : app.clientHeight, css = n => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n)), barH = () => !hosted ? css('--bar') : beside(W(), H()) ? 12 : Math.max(css('--bar'), feet.offsetHeight + num(below, 'bottom') + 12), pad = () => css('--pad'), wide = () => W() > H() * 1.05 && W() >= 640, short = () => H() < 500
const tall = () => P.h / P.w // 照片高是宽的几倍。下面的“框”都用照片的宽当 1

/* ---------- 一次只说一句 ---------- */
let sayT = 0
const clauses = (e, text) => { if (hosted) e.replaceChildren(...(text.match(/[^，。？！]+[，。？！]?/g) || []).map(t => el('span', 'cl', t))); else e.textContent = text; return e }
function say(text, small) {
  const e = $('#say'); clearTimeout(sayT); const set = () => { e.replaceChildren(); if (text) e.append(clauses(el('i'), text)); if (small) e.append(el('small', 'mini', small)); e.style.opacity = 1; if (hosted && roomFor()) { layout(true); put() } }
  if (e.textContent === (text || '') + (small || '') && e.style.opacity !== '0') return; e.style.opacity = 0; sayT = setTimeout(set, still ? 0 : 170)
}

/* ---------- 小人 ---------- */
async function asPaper(i) { const c = document.createElement('canvas'), g = c.getContext('2d'), o = new Image(); c.width = i.naturalWidth; c.height = i.naturalHeight; g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = PAPER; g.fillRect(0, 0, c.width, c.height); o.src = c.toDataURL(); await o.decode(); return o } // 他的身子是纸的颜色
let tries = 0 // 再试一次：换个尾巴，浏览器才会真的重新去拿
const shelfed = new Map(), load = u => { if (!shelfed.has(u)) { const i = new Image(); i.src = tries && /^img/.test(u) ? u + '?' + tries : u; const p = i.decode().then(() => hosted && /body\.webp$/.test(u) ? asPaper(i) : i).catch(() => { if (hosted && !i.naturalWidth) { i.bad = 1; if (shelfed.get(u) === p) shelfed.delete(u) } return i }); shelfed.set(u, p) } return shelfed.get(u) }, NONE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
async function dress(id, ready, first) { // 换成另一个人。大图没到，先用小图。看得见他了，才算换好（ready）
  const g = GEO[id], t = ++suit, f = ['', '.body', ...(g.line ? ['.line', '.line.body'] : [])].map(x => pic(id, x)), all = Promise.all(f.map(load)), now = () => { who = id; men.classList.toggle('hangs', !!FIGS[id].hang); const r = ready; ready = null; r?.(); put() }
  if (!first && !await Promise.race([all, new Promise(r => setTimeout(r, 90))])) { const s = await Promise.race([load('img/s-' + id + '.webp'), all.then(() => null)]); if (t !== suit) return; if (s) { nk.src = s.src; await nk.decode().catch(() => {}); if (t !== suit) return; bd.src = sh.src = NONE; ln.hidden = true; now() } }
  const I = await all; if (t !== suit) return; if (hosted && I.some(i => i.bad)) return false; nk.src = hosted ? I[0].src : f[0]; bd.src = sh.src = I[1].src; if (g.line) { li.src = hosted ? I[2].src : f[2]; lb.src = I[3].src } await Promise.all([nk, bd, ...(g.line ? [li, lb] : [])].map(i => i.decode().catch(() => {}))); if (t !== suit) return; ln.hidden = !g.line; now(); return true
}
function put() {
  const p = onPhoto() ? { x: M.u * base.w, y: M.v * base.h, h: M.h * base.w, r: M.r, f: M.f } : G, g = GEO[who], w = p.h * g.w / g.h, box = (i, x, y, a, b) => Object.assign(i.style, { left: (x - g.seat[0]) * w + 'px', top: (y - g.seat[1]) * p.h + 'px', width: a * w + 'px', height: b * p.h + 'px' })
  man.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.r}rad)`; flip.style.transform = `scaleX(${p.f})`
  for (const i of [sh, bd, nk]) box(i, 0, 0, 1, 1); if (hosted) rimIn(man.querySelector('.rim'), who, w, p.h, -g.seat[0] * w, -g.seat[1] * p.h); if (g.line) { const [x, y, a, b] = g.line.box; box(ln, x, y, a, b); ln.style.transformOrigin = `${(g.line.at[0] - x) / a * 100}% ${(g.line.at[1] - y) / b * 100}%` } swing()
}
const page = () => onPhoto() ? { x: R.x + M.u * base.w, y: R.y + M.v * base.h, h: M.h * base.w, r: M.r, f: M.f } : { ...G } // 他现在在屏幕的哪里
function boxOf() { const p = page(), g = GEO[who], w = p.h * g.w / g.h, l = p.x - (p.f > 0 ? g.seat[0] : 1 - g.seat[0]) * w, t = p.y - g.seat[1] * p.h; return { l, t, r: l + w, b: t + p.h } }
function fall(d, big) { // 从高 d 的地方落到现在的位置，整张纸弹一下
  d = Math.max(4, d); const t = clamp(Math.sqrt(d / 1500) * 1000, 90, 620), b = clamp(d * 0.16, 2.5, big ? 26 : 12), T = t + 420; try { navigator.vibrate?.(8) } catch {} setTimeout(() => kick(big ? 2.6 : 1.2), t)
  return move(drop, [
    { transform: `translateY(${-d}px)`, easing: 'cubic-bezier(.45,0,.9,.65)' }, { transform: 'translateY(0) rotate(0deg)', offset: t / T, easing: 'cubic-bezier(.15,.6,.4,1)' },
    { transform: `translateY(${-b}px) rotate(${big ? 3 : 1.8}deg)`, offset: (t + 110) / T, easing: 'cubic-bezier(.6,0,.85,.5)' }, { transform: 'translateY(0) rotate(-1.4deg)', offset: (t + 215) / T, easing: 'ease-out' },
    { transform: `translateY(${-b * 0.22}px) rotate(.6deg)`, offset: (t + 300) / T }, { transform: 'none' }], { duration: T })
}

/* ---------- 鱼线：真的会晃 ---------- */
const rod = { a: 0, v: 0, x: null, vx: 0, t: 0, raf: 0 }
const kick = v => { if (GEO[who].line && !still) { rod.v += v * (Math.random() < 0.5 ? -1 : 1) * 0.5; swing() } }
function swing() { if (still || rod.raf || !GEO[who].line) return; rod.t = 0; rod.raf = requestAnimationFrame(tick) }
function tick(t) {
  rod.raf = 0; const g = GEO[who]; if (!g.line) return; const dt = rod.t ? Math.min(0.034, (t - rod.t) / 1000) : 0.016; rod.t = t; const p = page(), L = Math.max(40, p.h * 0.72), x = p.x + (g.line.at[0] - g.seat[0]) * p.h * g.w / g.h * p.f - (g.line.at[1] - g.seat[1]) * p.h * -Math.sin(p.r)
  const calm = !['home', 'place', 'sit'].includes(step), vx = rod.x === null ? 0 : (x - rod.x) / dt, ax = clamp((vx - rod.vx) / dt, -9000, 9000); rod.x = x; rod.vx = vx * 0.6 + rod.vx * 0.4
  const w2 = 1500 / L, wind = calm ? 0 : 0.045 * w2 * Math.sin(t / 1150) * Math.sin(t / 3100 + 1); for (let i = 0; i < 2; i++) { rod.v += (-w2 * Math.sin(rod.a) - (calm ? 5 : 1.15) * rod.v - ax / L * 0.5 * Math.cos(rod.a) + wind) * dt / 2; rod.v = clamp(rod.v, -7, 7); rod.a = clamp(rod.a + rod.v * dt / 2, -1.25, 1.25) }
  ln.style.transform = `rotate(${(rod.a - p.r) * p.f}rad)`; if (calm && Math.abs(rod.a) + Math.abs(rod.v) < 0.004) { rod.a = rod.v = 0; rod.x = null; ln.style.transform = `rotate(${-p.r * p.f}rad)`; return } rod.raf = requestAnimationFrame(tick)
}

/* ---------- 放在屏幕哪里 ---------- */
const union = (...B) => { B = B.filter(Boolean); const x = Math.min(...B.map(b => b.x)), y = Math.min(...B.map(b => b.y)); return { x, y, w: Math.max(...B.map(b => b.x + b.w)) - x, h: Math.max(...B.map(b => b.y + b.h)) - y } }
const figU = (m = M) => { const g = GEO[who], w = m.h * g.w / g.h, l = -(m.f > 0 ? g.seat[0] : 1 - g.seat[0]) * w, t = -g.seat[1] * m.h, c = Math.cos(m.r), s = Math.sin(m.r), Q = [[l, t], [l + w, t], [l, t + m.h], [l + w, t + m.h]].map(([x, y]) => [m.u + x * c - y * s, m.v * tall() + x * s + y * c]), x = Math.min(...Q.map(q => q[0])), y = Math.min(...Q.map(q => q[1])); return { x, y, w: Math.max(...Q.map(q => q[0])) - x, h: Math.max(...Q.map(q => q[1])) - y } }
const boxU = () => { const o = P.sight.box; return { x: o.x, y: o.y * tall(), w: o.w, h: o.h * tall() } }, cutU = () => { if (P.blank) return boxU(); if (!P.loop) return { x: 0, y: 0, w: 1, h: tall() }; const q = region(P.loop, 0); return { x: q.x, y: q.y * tall(), w: q.w, h: q.h * tall() } }
const fit = (U, x, y, w, h, ax = 0.5, ay = 0.5) => { const k = Math.min(w / U.w, h / U.h); return { x: x + (w - U.w * k) * ax - U.x * k, y: y + (h - U.h * k) * ay - U.y * k, w: k } }
const TOP = () => H() < 700 ? 88 : hosted && W() >= 700 ? 120 : 106
let clip = null
function rect(s) { // 每一步里，照片左上角在哪里、多宽
  const w = W(), h = H(), b = barH(), p = pad(), L = wide(), S = short(); clip = null; const o = hosted && onLine(s, w, h); if (o) return o
  if (s === 'place') {
    const [x0, y0, x1, y1] = L ? [p, S ? 46 : 54, w * 0.6, h - b] : [0, TOP(), w, h - b], rw = x1 - x0, rh = y1 - y0, most = P.max || (P.h > P.w ? 1.35 : 1.7), fw = Math.min(rw, L ? rh / (tall() + (P.head || 0)) : rw), bw = L ? Math.min(P.head ? fw : fw * most, rw) : clamp(rh / tall(), rw, rw * most), bh = bw * tall(), [fx, fy] = P.focus || [0.5, 0.42], ox = Math.max(0, bw - rw), oy = Math.max(0, bh - rh)
    pan.x = clamp(pan.x, -(ox - clamp(fx * bw - rw / 2, 0, ox)), clamp(fx * bw - rw / 2, 0, ox)); pan.y = clamp(pan.y, -(oy - oy * fy), oy * fy); if (oy > 1 || L) clip = [y0, b, L ? x0 : 0]
    return { x: ox ? x0 - clamp(fx * bw - rw / 2, 0, ox) + pan.x : L ? x0 + (rw - bw) / 2 : x0 + (rw - bw) / 2, y: oy ? y0 - oy * fy + pan.y : y1 - bh, w: bw }
  }
  if (s === 'loop') { const U = union({ x: 0, y: 0, w: 1, h: tall() }, figU()); return L ? fit(U, p, S ? 40 : 54, w * 0.6 - p, h - (hosted && !S ? Math.max(164, b + 68) : S ? 60 : 110)) : fit(U, 24, TOP() + 6, w - 48, h - TOP() - (hosted ? b + 4 : 76)) }
  const U = union(cutU(), figU()), T = S ? 44 : 60
  if (s === 'where') return L ? fit(U, p, T, w * 0.5, h - b - T - (S ? 8 : 40)) : fit(U, p, 50, w - 2 * p, h - b - 50 - (h < 700 ? 202 : 236))
  if (s === 'draw') return L ? fit(U, p, T, w * 0.42, h - T - (S ? 10 : hosted ? Math.max(106, b + 10) : 60)) : fit(U, p, 48, w - 2 * p, h * (h < 700 ? 0.32 : 0.35), 0)
  if (s === 'finger') return L ? fit(U, p, T, w * 0.36, h - b - T - (S ? 6 : 40)) : fit(U, p, 48, w - 2 * p, h * (h < 700 ? 0.25 : 0.28), 0)
  const V = art ? union(figU(), art.keep ? cutU() : null, art.old && figU(art.old), step === 'sit' && !art.ready && art.seat && figU(art.seat), art.U) : U
  if (s === 'ask' || s === 'sit') { const y = h < 700 ? 108 : 138; return L ? fit(V, w * 0.4, S ? 14 : 44, w * 0.6 - p, h - b - (S ? 20 : 84)) : fit(V, p, y, w - 2 * p, h - b - y - 62) }
  return L ? fit(V, w * 0.06, h * 0.2, w * 0.34, h * 0.8 - b + 1, 0.5, 1) : fit(V, p, h * 0.52, w - 2 * p - peekW() - 14, h * 0.48 - b + 1, 0, 1)
}
function seen() { const a = scene.getAnimations?.().find(a => a.id === 'go'); if (!a) return { x: R.x, y: R.y, w: base.w }; const m = new DOMMatrix(getComputedStyle(scene).transform); return { x: m.e, y: m.f, w: base.w * m.a } }
const inset = c => c ? `inset(${c[0]}px 0 ${c[1]}px ${c[2]}px)` : 'none'
function view(anim, ms = 760) { // 内容总是照最后的大小排好，动的时候只动 transform
  if (!P) return; const old = seen(), t = rect(step); base = { w: t.w, h: t.w * tall() }; R = { x: t.x, y: t.y }; Object.assign(photo.style, { width: base.w + 'px', height: base.h + 'px' }); $('#view').style.clipPath = inset(clip); const tf = `translate(${R.x}px,${R.y}px)`
  for (const e of [scene, men]) { e.style.transform = onPhoto() ? tf : 'none'; for (const a of e.getAnimations?.() || []) if (a.id === 'go') a.cancel(); if (anim && !still && onPhoto()) { const a = e.animate([{ transform: `translate(${old.x}px,${old.y}px) scale(${old.w / t.w})` }, { transform: tf + ' scale(1)' }], { duration: ms, easing: 'cubic-bezier(.3,.9,.25,1)' }); a.id = 'go' } }
}
const shown = (U = union(cutU(), figU())) => ({ x: R.x + U.x * base.w, y: R.y + U.y * base.w, r: R.x + (U.x + U.w) * base.w, b: R.y + (U.y + U.h) * base.w })
function layout(anim) {
  if (hosted) { frame(); roomFor() } const w = W(), h = H(), b = barH(), p = pad(), L = wide(), S = short(), ws = $('#say').style, px = v => v + 'px'; if (onPhoto()) view(anim); else { men.style.transform = 'none'; $('#view').style.clipPath = 'none' }
  ws.cssText = 'opacity:' + (ws.opacity || 1); if (hosted) { frame(); if (roomFor()) { if (onPhoto()) view(anim); frame() } } const Q = P && onPhoto() ? shown(step === 'place' || step === 'loop' ? { x: 0, y: 0, w: 1, h: tall() } : undefined) : null, none = P?.blank && onPhoto()
  const big = L ? (S ? 26 : 40) : w < 380 ? 27 : 31
  if (step === 'home' && !hosted) { const o = home(); ws.fontSize = px(big); if (L) { const O = shelf.classList.contains('on'); ws.left = px(w * (S && O ? 0.32 : 0.56)); ws.top = px(S ? (O ? 44 : h * 0.3) : h * (O ? 0.26 : 0.36)) } else ws.top = px(o.y + o.h * (1 - GEO[who].seat[1]) + h * 0.04) }
  if (step === 'done') { ws.fontSize = px(big); if (L) { ws.left = px(w * 0.42); ws.top = px(h * (S ? 0.16 : 0.24)) } else ws.top = px(h * 0.13) }
  if (step === 'place' || step === 'loop') { if (L) { ws.left = px(w * 0.6 + 44); ws.top = px(h * 0.32); ws.right = px(p) } else { const gap = Math.max(TOP(), R.y) - 44; ws.top = px(44 + clamp((gap - 40) * 0.42, hosted && w >= 700 ? 18 : 2, 96)); if (gap > 170 && !hosted) ws.fontSize = '25px' } }
  if (step === 'finger' && !none) { ws.top = px(L ? hosted ? 48 : 20 : Q.b + 22); if (L) ws.left = px(w * 0.36 + p + 48) }
  if (!hosted && (step === 'ask' || step === 'sit')) { ws.fontSize = px(L ? (S ? 22 : 32) : w < 380 ? 23 : 26); if (L) { ws.top = px(h * (S ? 0.2 : 0.3)); ws.right = px(w * 0.62) } else ws.top = h < 700 ? '48px' : '62px' }
  if (!hosted) { low.style.left = S && (step === 'where' || step === 'draw') ? px(w * (step === 'where' ? 0.5 : 0.42) + p + 48) : ''; low.style.bottom = px(step === 'draw' || step === 'loop' ? 0 : step === 'finger' ? (b - 48) / 2 : b) }
  if (step === 'where') { const x = w * 0.5 + p + 48; Object.assign($('#where').style, L ? { left: px(x), right: px(p), top: '40px', bottom: px(b + (S ? 44 : 40)) } : { left: px(p), right: px(p), top: px(Q.b + 4), bottom: px(b + 46) }) }
  if (step === 'draw' && none) { // 不拍：他很大，底下只有一圈杯口，再往下是本子上那条线
    const o = spot(), top = beside(w, h) ? 0 : 44, g = GEO[who], cw = o.h * g.w / g.h, x = o.x - (M.f > 0 ? g.seat[0] : 1 - g.seat[0]) * cw, y = o.y - g.seat[1] * o.h; $('#draw').style.inset = 0; tipBox.removeAttribute('style'); segE.removeAttribute('style')
    Object.assign($('#big').style, { left: 0, top: px(top), width: px(beside(w, h) ? w * 0.58 : w), height: px(o.line - 4 - top) }); Object.assign($('#bigc').style, { left: px(x), top: px(y - top), width: px(cw), height: px(o.h) }); rimIn($('#bigc .rim'), who, cw, o.h, 0, 0); for (const c of $('#bigc').children) c.style.transform = `scaleX(${M.f})`; body2(cw, o.h)
  } else if (step === 'draw') {
    const d = $('#draw'), tk = tipBox.style, x0 = L ? w * 0.42 + p + 52 : p, y0 = L ? (S ? hosted ? 48 : 14 : hosted ? 60 : 44) : Math.max(Q.b, 48 + h * (h < 700 ? 0.32 : 0.35)) + 12, x1 = w - p; d.style.inset = 0; Object.assign(tk, { left: px(x0), top: px(y0), width: px(x1 - x0) })
    const g = GEO[who], ty = y0 + Math.max(L ? (S ? 92 : 156) : h < 700 ? 92 : 108, hosted ? tipBox.offsetHeight + (beside(w, h) ? segE.offsetHeight + 18 : 16) : 0), sd = hosted && beside(w, h), col = !hosted ? 100 : L ? 0 : seg ? colW : (colW = Math.max(92, ...[...segE.children].map(e => e.offsetWidth)) + 12), bh = hosted ? h - ty - (sd ? 14 : w >= 700 ? L ? Math.max(122, b + 4 + segE.offsetHeight) : Math.max(100, b + 4) : b + 4) : h - 52 - ty - (L ? 34 : 4), bw = x1 - x0 - (L ? sd ? 236 : 0 : col + 4), k = Math.min(bw / g.w, bh / g.h), cw = g.w * k, ch = g.h * k, fx = L ? x0 : p + col, fw = x1 - fx - (sd ? 236 : 0)
    Object.assign($('#big').style, { left: px(fx), top: px(ty), width: px(fw), height: px(bh) }); Object.assign($('#bigc').style, { left: px(L ? (fw - cw) / 2 : fw - cw), top: px((bh - ch) / 2), width: px(cw), height: px(ch) }); Object.assign($('#seg').style, L ? { left: px(x0), width: px(x1 - x0 - (sd ? 100 : 0)), top: px(sd ? y0 + tipBox.offsetHeight + 5 : ty + bh + 6), textAlign: sd ? 'left' : 'center' } : { left: px(p), width: px(col - 4), top: px(ty + bh - 70), textAlign: 'left' }); if (hosted && !L) segE.style.top = px(ty + bh - segE.offsetHeight - 2); body2(cw, ch)
    if (hosted) { for (const c of $('#bigc').children) c.style.transform = ''; const e = $('#peer'), tight = !L && e.offsetHeight + segE.offsetHeight + 18 > bh; Object.assign(e.style, L ? { left: 'auto', right: px(p), top: px(sd ? 100 : S ? 68 : 84) } : tight ? { left: 'auto', right: px(p), top: '64px' } : { left: px(p), right: 'auto', top: px(ty + 6) }) }
  }
  if (step === 'finger' && none) laySheet(under44(w, h)); else if (step === 'finger') { const y = L ? 0 : Math.round(Math.max(Q.b, 48 + h * 0.2) + 12), x = L ? Math.round(w * 0.36 + p + 24) : 0; laySheet({ x, y, w: w - x, h: h - b - y }, L) }
  heads(); prints(); peekAt(); if (step === 'loop') hint()
}
let colW = 108 // 照着照片画的时候，左边那一列小字多宽
// 手指画的那张纸：画了第一笔以后，大小就不变了。转手机时整张一起缩放，线不会被拉扁
let PV = null
function sheetAt(A) { if (!PV || !PV.keep && (!pen || pen.empty)) PV = PV && PV.w === A.w && PV.h === A.h && (!hosted || PV.L === LY()) ? PV : { w: A.w, h: A.h, W: W(), H: H(), y: A.y, ...(hosted ? { L: LY() } : {}) }; const s = Math.min(A.w / PV.w, A.h / PV.h); return { x: A.x + (A.w - PV.w * s) / 2, y: A.y + (A.h - PV.h * s) / 2, s, same: PV.w === A.w && PV.h === A.h } }
function laySheet(A, L) { const q = sheetAt(A), px = v => v + 'px', none = P?.blank; paper.s = q.s; paper.classList.toggle('turned', !q.same); Object.assign(paper.style, { left: px(q.x), top: px(q.y), width: px(PV.w), height: px(PV.h), transformOrigin: '0 0', transform: q.same ? '' : `scale(${q.s})`, borderTopWidth: L || none ? 0 : '1px', borderLeft: L && !none ? '1px solid #e3e1de' : 0 }) }
const rimX = () => { let a = 0, b = 1, c = 0; cueIn(who, x => { a = Math.min(a, x); b = Math.max(b, x); return x }, y => { c = Math.min(c, y); return y }); return [a, b, c] } // 他和那段蓝线一起，占多宽
const home = () => { if (hosted) return perch(); const w = W(), h = H(), g = GEO[who], O = shelf.classList.contains('on'), S = short() && O, fh = S ? h * 0.5 : O && wide() ? h * 0.42 : wide() ? Math.min(h * 0.52, w * 0.36 * g.h / g.w) : Math.min(h * 0.4, w * 0.78 * g.h / g.w), fw = fh * g.w / g.h, cx = S ? w * 0.14 : wide() ? w * 0.3 : w * 0.5; return { x: cx + (g.seat[0] - 0.5) * fw, y: h * (wide() ? (short() ? 0.16 : O ? 0.09 : 0.18) : h < 700 ? 0.1 : 0.12) + fh * g.seat[1], h: fh, r: 0, f: 1 } }

/* ---------- 黑墙后面的人 ---------- */
let slots = []
function heads() {
  if (step !== 'place') return; const list = TRAY.filter(i => i !== who), w = W(), room = Math.min(w, 760), sw = room / list.length, k = clamp(sw / 65, 0.88, 1.5) * (short() ? 0.8 : 1), x0 = (w - room) / 2
  for (const s of slots) { const i = list.indexOf(s.id), g = GEO[s.id], [h0, vis, cx] = FIGS[s.id].peek, h = h0 * k, iw = h * g.w / g.h; s.el.classList.toggle('down', i < 0); s.el.style.pointerEvents = i < 0 ? 'none' : ''; if (i < 0) continue; s.el.style.width = sw + 'px'; s.el.style.transform = `translateX(${x0 + i * sw}px)`; Object.assign(s.img.style, { height: h + 'px', width: iw + 'px', left: -cx * iw + 'px', top: -vis * h + 'px' }) }
}
function buildTray() {
  if (slots.length) return
  slots = TRAY.map(id => { const e0 = el('button', 'slot down'), b = el('b'), img = new Image(); e0.type = 'button'; e0.setAttribute('aria-label', '换成' + FIGS[id].name); img.src = 'img/s-' + id + '.webp'; img.alt = ''; img.draggable = false; b.append(img); e0.append(b); tray.append(e0)
    let s = null; e0.addEventListener('pointerdown', e => { s = { x: e.clientX, y: e.clientY }; e0.setPointerCapture(e.pointerId) })
    e0.addEventListener('pointermove', e => { if (!s) return; const dy = e.clientY - s.y; b.style.transition = 'none'; b.style.transform = `translateY(${Math.min(0, dy)}px)`; if (dy < -30) { s = null; b.style.transition = b.style.transform = ''; e0.releasePointerCapture(e.pointerId); swap(id, e) } })
    const end = e => { b.style.transition = b.style.transform = ''; if (s && e.type === 'pointerup') { s = null; swap(id) } s = null }
    e0.addEventListener('pointerup', end); e0.addEventListener('pointercancel', end); e0.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); swap(id) } })
    return { id, el: e0, img } })
}
function swap(id, e) {
  const had = who, at = P.at?.[id], keep = P.at?.[had] && Math.hypot(M.u - P.at[had][0], M.v - P.at[had][1]) < 0.03; told.swap = 1; clearTimeout(idle)
  if (e) { // 往上拉：他跟着手指走
    man.style.opacity = 0; who = id; M = { ...M, u: (e.clientX - R.x) / base.w, v: (e.clientY - R.y) / base.h, r: 0, f: 1, h: at ? at[2] : M.h }; put(); heads(); grab(e, true); dress(id, () => (man.style.opacity = 1))
  } else dress(id, () => { man.style.opacity = 1; if (step !== 'place') return; if (at && keep) M = { ...M, u: at[0], v: at[1], h: at[2], r: 0, f: 1 }; else M.r = 0; put(); heads(); fall(R.y + M.v * base.h + 40, true); landed() })
}

/* ---------- 手：拖、捏、转、点两下 ---------- */
const pts = new Map(); let last = null, mode = '', tapT = 0, moved = 0, small0 = 0, ringP = null
const mid = () => { const a = [...pts.values()]; return a.length > 1 ? { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y), a: Math.atan2(a[1].y - a[0].y, a[1].x - a[0].x) } : { ...a[0], d: 0, a: 0 } }
const near = (x, y) => { const b = boxOf(), m = 30; return x > b.l - m && x < b.r + m && y > b.t - m && y < b.b + m }
const roomy = () => base.w > W() + 1 || clip && base.h > H() - clip[0] - clip[1] + 1
function grab(e, force) {
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { stage.setPointerCapture(e.pointerId) } catch {}
  if (pts.size === 1) { moved = force ? 99 : 0; mode = force || near(e.clientX, e.clientY) || (step === 'place' && !roomy()) ? 'man' : 'photo'; small0 = M.h; if (mode === 'man') { if (P) P.touched = 1; men.classList.add('lift'); men.classList.remove('swing'); clearTimeout(idle) } } else { mode = 'man'; men.classList.add('lift') }
  last = mid()
}
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return; const s = step, on = near(e.clientX, e.clientY)
  if (s === 'loop') { if (ringP || P.busy) return; ringP = [[e.clientX, e.clientY]]; ringP.id = e.pointerId; try { stage.setPointerCapture(e.pointerId) } catch {} lasso.classList.remove('hint'); drawLasso(ringP); say(''); return }
  if (s === 'draw' || s === 'where') { hold(true); return }
  if (hosted && (s === 'stay' || s === 'sit' && !art?.ready)) hurry(); if (s === 'sit') { if (on && art?.ready) grab(e); else if (art?.ready) { peekPhoto(true); try { stage.setPointerCapture(e.pointerId) } catch {} } return }
  if ((s === 'ask' || s === 'done' || s === 'stay') && on) { fall(10); return }
  if (s === 'home') { if (!on) { if (!hosted && shelf.classList.contains('on')) openShelf(false); return } grab(e) } else if (s === 'place') grab(e)
})
stage.addEventListener('pointermove', e => {
  if (ringP) { if (e.pointerId !== ringP.id) return; for (const c of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const q = ringP[ringP.length - 1]; if (Math.hypot(c.clientX - q[0], c.clientY - q[1]) > 2.5) ringP.push([c.clientX, c.clientY]) } drawLasso(ringP); return }
  if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const n = mid(), o = last; last = n; moved += Math.hypot(n.x - o.x, n.y - o.y) + Math.abs(n.d - o.d)
  if (moved < 5) return
  if (mode === 'photo') { if (P && step === 'place') { pan.x += n.x - o.x; pan.y += n.y - o.y; view(); put() } return }
  const p = page(); let { x, y, h, r } = p
  if (n.d && o.d) { const k = clamp(h * n.d / o.d, 44, Math.max(W(), H()) * 0.9) / h, da = Math.atan2(Math.sin(n.a - o.a), Math.cos(n.a - o.a)), dx = x - o.x, dy = y - o.y, c = Math.cos(da), q = Math.sin(da); x = n.x + (dx * c - dy * q) * k; y = n.y + (dx * q + dy * c) * k; h *= k; r += da } else { x += n.x - o.x; y += n.y - o.y }
  set({ x: clamp(x, 6, W() - 6), y: clamp(y, 40, H() - 8), h, r })
})
function set(p) { if (onPhoto()) M = { ...M, u: (p.x - R.x) / base.w, v: (p.y - R.y) / base.h, h: p.h / base.w, r: p.r }; else G = { ...G, ...p }; put() }
function up(e) {
  if (step === 'draw' || step === 'where') hold(false); if (step === 'sit') peekPhoto(false)
  if (ringP) { if (e.pointerId !== ringP.id) return; const q = ringP; ringP = null; if (step === 'loop') closeRing(q, e.type === 'pointercancel'); return }
  if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (pts.size) { last = mid(); return }
  men.classList.remove('lift'); if (mode !== 'man') return
  if (moved < 6 && e.type === 'pointerup') { const n = performance.now(); if (n - tapT < 340) { tapT = 0; turnRound(); if (hosted && step === 'sit') { if (art.away) { M = offAt(); put() } inside(); resave() } } else tapT = n; return }
  release(e)
}
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up)
function inside() { const b = shown(figU()); if (b.x < 4 || b.r > (beside(W(), H()) ? W() * 0.6 : W() - 4)) { layout(true); put() } } // 转身、挪动以后伸到屏幕外面了：整张退远一点，让他在里面
function turnRound() { told.turn = 1; if (onPhoto()) M.f *= -1; else G.f *= -1; put(); kick(2) }
stage.addEventListener('wheel', e => { if (step !== 'place' && step !== 'sit') return; e.preventDefault(); const p = page(); small0 = small0 || M.h; if (e.shiftKey) p.r += (e.deltaY || e.deltaX) * 0.0012; else p.h = clamp(p.h * Math.exp(-e.deltaY * 0.0014), 44, H() * 0.9); set(p); clearTimeout(stage.wt); stage.wt = setTimeout(() => { if (step === 'sit' && hosted) resave(); if (step === 'place') { landed(); small0 = 0 } }, 350) }, { passive: false })
for (const ev of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(ev, e => { if (!e.target.closest?.('#sheet')) e.preventDefault() })
function release(e) { // 松手
  if (step === 'home') {
    if (shelf.classList.contains('on')) { const i = [...shelf.children].findIndex(c => { const b = c.getBoundingClientRect(); return [[e.clientX, e.clientY], [G.x, G.y - G.h * 0.2]].some(([x, y]) => x > b.left - 6 && x < b.right + 6 && y > b.top - 6 && y < b.bottom + 6) }); if (i >= 0) { use(Object.keys(PHOTOS)[i]); return } glideHome(); return } // 拖到哪张照片上，就用哪张
    const d = Math.max(0, H() - barH() - G.y); G.y = H() - barH() + 1; G.r = 0; G.sat = 1; put(); fall(d, true); say('先坐这儿也行。'); return
  }
  if (step === 'sit') { const at = under(M.u, M.v * tall()), p = page(); M.v = at.y / tall(); M.r = at.r; put(); const d = Math.max(0, page().y - p.y); fall(d + 6, d > 60); if (hosted) { art.away = 0; inside(); resave() } return }
  const d = edge(P.edge ||= glance(P.canvas), clamp(M.u, 0.02, 0.98), clamp(M.v, 0, 1)), dy = d === null ? 0.012 : d; M.v += dy; put(); fall(Math.max(7, dy * base.h + 7)); landed(); if (hosted) scout()
}
function landed() { // 落下以后说一句，隔一会儿再教一样
  men.classList.add('swing'); if (small0 && M.h < small0 * 0.92) told.small = 1; clearTimeout(idle); say(P.say?.[who] || FIGS[who].line); const next = () => { if (step !== 'place' || pts.size) return; if (hosted) told.swap = 1; const t = [['small', mouse ? '滚轮往下，他会变小。' : '两指捏一捏，他会变小。'], ['swap', '想换人，把墙后面的拉上来。'], ['turn', '点他两下，他会转身。']].find(([k]) => !told[k]); if (t) { told[t[0]] = 1; say(t[1]); idle = setTimeout(next, 6500) } }; idle = setTimeout(next, 4200)
}
addEventListener('keydown', e => {
  if (!$('#sheet').hidden) { if (e.key === 'Escape' && !hosted) closeSheet(); return } if (e.target.closest?.('button,[role=button]')) return; const s = e.shiftKey ? 0.03 : 0.008; if (step === 'loop' && e.key === 'Enter') { autoLoop(); return } if (step !== 'place') return
  const K = { ArrowLeft: () => (M.u -= s), ArrowRight: () => (M.u += s), ArrowUp: () => (M.v -= s), ArrowDown: () => (M.v += s), '-': () => (M.h *= 0.94), '+': () => (M.h *= 1.06), '=': () => (M.h *= 1.06), '[': () => (M.r -= 0.06), ']': () => (M.r += 0.06), f: turnRound, Enter: () => onward() }[e.key]
  if (K) { e.preventDefault(); K(); put() }
})

/* ---------- 照片从哪里来 ---------- */
function prints() {
  const on = shelf.classList.contains('on'), w = W(), S = short(), n = 3, room = Math.min(w * (S ? 0.62 : 1) - 28, S ? 460 : 620), gap = 14, pw = (room - gap * (n - 1)) / n, x0 = S ? w - room - 24 : (w - room) / 2; let i = 0
  for (const id in PHOTOS) { const e = shelf.children[i]; if (!e) break; const q = PHOTOS[id].r || 0.75, ph = Math.min(pw / q, hosted ? printH() : H() * (S ? 0.42 : 0.25)), qw = ph * q; Object.assign(e.style, { left: x0 + i * (pw + gap) + 'px', width: pw + 'px', height: ph + 26 + 'px', transitionDelay: on ? i * 0.07 + 's' : '0s' }); Object.assign(e.firstChild.style, { width: qw + 'px', height: ph + 'px', marginLeft: -qw / 2 + 'px', transform: `rotate(${[-2.5, 1.6, -1.2][i]}deg)` }); i++ }
}
function buildShelf() { for (const id in PHOTOS) { const p = PHOTOS[id], b = el('button', 'print'), s = el('span'), im = new Image(); b.type = 'button'; b.setAttribute('aria-label', '用这张照片：' + p.name); im.src = p.file.replace('p-', 't-'); im.alt = ''; im.draggable = false; im.onload = () => { p.r = im.naturalWidth / im.naturalHeight; prints() }; p.thumb = im; s.append(im); b.append(s, el('em', '', p.name)); b.onclick = () => use(id); shelf.append(b) } }
function glideHome() { G = { ...G, ...home() }; clearTimeout(idle); men.classList.add('swing'); man.style.transition = 'transform .4s cubic-bezier(.3,.9,.3,1)'; put(); setTimeout(() => (man.style.transition = ''), 420) }
function openShelf(on) { if (hosted) { go(on ? 'home' : 'draw'); return } shelf.classList.toggle('on', on); layout(); glideHome(); say(...on ? ['先借你一样。'] : hello()) }
const canvasOf = im => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); return c }
function wear(c) { photo.querySelector('.src')?.remove(); c.className = 'src'; photo.prepend(c); P.canvas = c; P.w = c.width; P.h = c.height }
async function use(src) {
  const t = ++turn, ready = typeof src === 'string', q = ready ? PHOTOS[src] : {}; let c = null, full = null
  if (ready) { full = load(q.file); if (q.thumb?.naturalWidth) c = canvasOf(q.thumb); else c = await full.then(i => i.naturalWidth ? canvasOf(i) : null) } else c = await loadBitmap(src, 1800).catch(() => null)
  if (!c?.width || !c.height) { say(!hosted ? '这张打不开。换一张。' : ready ? '图没有到，网断了吗？' : SAY.badPhoto); return } if (t !== turn) return
  art = null; $('#art')?.remove(); for (const x of photo.querySelectorAll('.cut')) x.remove(); photo.className = 'photo'; $('#soft').replaceChildren(); pan = { x: 0, y: 0 }; told.small = 0; shelve(); P = { id: ready ? src : null, noun: '它', ...q, loop: null, auto: q.loop, full: Promise.resolve() }; if (hosted) unshelve(); if (who === 'own' && P.at) P.at = { ...P.at, own: ownAt(P.at) }; wear(c)
  if (ready) { const me = P; P.full = full.then(i => { if (P !== me || !i.naturalWidth) return; const k = canvasOf(i); wear(k); P.edge = null }) } // 小图先上，大图到了再换
  go('place')
}
const choose = async () => { const f = await pickPhoto(); if (f) use(f) }

/* ---------- 用手指圈住它 ---------- */
const oval = ([x, y, a, b]) => Array.from({ length: 80 }, (_, i) => { const t = -1.9 + i / 80 * 6.28319, c = Math.cos(t), s = Math.sin(t), k = 1 / (Math.abs(c) ** 2.5 + Math.abs(s) ** 2.5) ** 0.4 * (1 + 0.012 * Math.sin(3 * t + 1)); return [clamp(x + a * k * c, 0.003, 0.997), clamp(y + b * k * s, 0.003, 0.997)] })
const guess = () => P.auto || P.seen || [clamp(M.u, 0.36, 0.64), clamp(M.v + 0.24, 0.35, 0.7), 0.36, clamp(0.34 / tall(), 0.2, 0.42)]
const pathOf = (Q, shut) => 'M' + Q.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L') + (shut ? 'Z' : ''), toPage = Q => Q.map(([x, y]) => [R.x + x * base.w, R.y + y * base.h])
function drawLasso(Q, shut) { const d = pathOf(Q, shut); for (const p of lasso.children) { p.setAttribute('d', d); p.style.strokeDasharray = p.style.strokeDashoffset = '' } lasso.classList.add('on') }
async function scout() { // 自己拍的照片：趁他在找地方坐，先悄悄看看杯子有多大，待会儿圈得刚好
  const me = P, n = me.look = (me.look || 0) + 1; if (me.id || me.blank) return; const T = tall(), v = M.v, a = [clamp(M.u, 0.42, 0.58), clamp(v + 0.22, 0.46, 0.58), 0.43, Math.min(0.46, 0.43 / T)], r = await study(me.canvas, oval(a), {}).catch(() => null); if (P !== me || me.look !== n) return
  const b = r?.cut && r.box, full = b && b.w * b.h > 3 * a[2] * a[3]; me.seen = b && !(full && v > b.y + b.h * 0.6) ? [b.x + b.w / 2, b.y + b.h / 2, b.w * 0.58 + 0.02, b.h * 0.58 + 0.02 / T] : null
  if (step === 'place' && !me.touched && !pts.size && me.seen) { const l = -figU({ ...M, u: 0, h: Math.min(M.h, b.w * 0.5) }).x, u = Math.max(b.x + b.w * 0.42, Math.min(l + 0.01, b.x + b.w * 0.75)), y = b.y + 0.012, d = edge(me.edge ||= glance(me.canvas), u, y); M = { ...M, u, v: y + (d || 0), h: clamp(b.w * 0.56, 0.18, M.h) }; if (who === 'hang') M.v += 0.02; else if (!wide()) M.h = Math.max(0.15, Math.min(M.h, (R.y + M.v * base.h - (H() < 700 ? 84 : 98)) / base.w / GEO[who].seat[1])); P.head = Math.max(0, -figU().y); layout(true); put(); fall(R.y + M.v * base.h > 90 ? 70 : 30, true); men.classList.add('swing'); say('坐错地方，就拖一拖他。') } // 先替他找个杯口坐下
}
function hint() { if (P.busy || ringP) return; drawLasso(toPage(oval(guess())), true); lasso.classList.add('hint'); const l = lasso.firstElementChild.getTotalLength(); lasso.style.setProperty('--l', l); for (const p of lasso.children) p.style.strokeDasharray = l }
function closeRing(Q, cancelled) {
  const F = Q.map(([x, y]) => [clamp((x - R.x) / base.w, 0, 1), clamp((y - R.y) / base.h, 0, 1)]), ok = !cancelled && Q.length > 8 && areaOf(F) > 0.035
  if (!ok) { say(Q.length > 8 && !cancelled ? '圈大一点。' : '从边上开始，绕它一圈。'); setTimeout(() => step === 'loop' && !ringP && !P.busy && hint(), 500); lasso.classList.remove('on'); return } cut(F)
}
async function autoLoop() { if (P.busy) return; P.busy = 1; const t = turn, Q = oval(guess()); lasso.classList.remove('hint'); drawLasso(toPage(Q), true); const l = lasso.firstElementChild.getTotalLength(); say(''); for (const p of lasso.children) { p.style.strokeDasharray = l; move(p, [{ strokeDashoffset: l }, { strokeDashoffset: 0 }], { duration: 800, easing: 'cubic-bezier(.5,0,.4,1)' }) } await wait(820); if (t === turn && step === 'loop') cut(Q) }
const setBox = (e, q) => Object.assign(e.style, { left: q.x * 100 + '%', top: q.y * 100 + '%', width: q.w * 100 + '%', height: q.h * 100 + '%' })
function showCut() { const q = region(P.loop, 0.02), c = scissors(P.canvas, P.loop, q); c.className = 'cut'; setBox(c, q); photo.querySelector('.cut')?.remove(); photo.querySelector('.src').after(c); setBox($('#lids'), q); return c }
const drawMan = g => { const o = GEO[who], h = M.h, w = h * o.w / o.h; g.scale(1, 1 / tall()); g.translate(M.u, M.v * tall()); g.rotate(M.r); g.scale(M.f, 1); try { g.drawImage(bd, -o.seat[0] * w, -o.seat[1] * h, w, h) } catch {} } // 他占住的地方，圈不要画到他身上
function take(r) { // 看完了：黑灰白、圈的位置
  P.sight = r; P.loop = r.loop; showCut(); const T = $('#tri'), B = $('#blk'); for (const [c, s] of [[T, r.tri], [B, r.low]]) { setBox(c, r.q); if (s) { c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0) } else c.width = c.width }
  const s = document.createElement('canvas'), c = photo.querySelector('.cut'), k = 40 / Math.max(c.width, c.height); s.width = Math.max(2, c.width * k); s.height = Math.max(2, c.height * k); const g = s.getContext('2d'); g.drawImage(c, 0, 0, s.width, s.height); const im = g.getImageData(0, 0, s.width, s.height), d = im.data; for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; g.putImageData(im, 0, 0); $('#soft').replaceChildren(s); setBox($('#soft'), region(P.loop, 0.02))
  const o = r.ring; if (o) Object.assign($('#ring').style, { width: o.r * 240 + '%', left: (o.u - o.r * 1.2) * 100 + '%', top: (o.v - o.r * 1.2 / tall()) * 100 + '%' })
}
async function cut(F) { // 圈外变成白纸，然后去看圈里
  const t = turn, me = P; P.busy = 1; P.sight = null; P.loop = tidyLoop(F); drawLasso(toPage(P.loop), true); say(''); try { navigator.vibrate?.(12) } catch {} await Promise.race([P.full, wait(1500)]); if (P !== me) return
  showCut(); await nextFrame(); photo.classList.add('dim'); const job = P.job = study(P.canvas, P.loop, { shape: P.shape, drawMan }).catch(() => null), r = await Promise.race([job, wait(still || hosted ? 900 : 1900).then(() => 0)]); await wait(260)
  if (P !== me) return; const done = x => { if (P === me && P.job === job && x) take(x) }; if (r) done(r); else job.then(x => { done(x); if (step === 'where' && P === me) { layout(true); photo.classList.add('circle') } if (hosted && step === 'draw' && P === me) { layout(true); showTip() } }); P.busy = 0; if (t !== turn || step !== 'loop') return; photo.classList.add('alone'); lasso.classList.remove('on'); go(hosted ? 'draw' : 'where')
}

/* ---------- 眯起眼睛 ---------- */
let holdT = 0
function hold(on) { // 按住时才变，松开就回来；只点一下也让人看清
  clearTimeout(holdT); if (P?.blank) return; const b = $(hosted ? '#peer' : '#squint'); if (on) { hold.t = performance.now(); photo.classList.add('squint'); men.classList.add('squinting'); b.classList.add('in'); if (step === 'where') $('#wsay').textContent = '黑、灰、白。先分清这三块。' }
  else if (photo.classList.contains('squint')) holdT = setTimeout(() => { photo.classList.remove('squint'); men.classList.remove('squinting'); b.classList.remove('in') }, Math.max(0, 1300 - (performance.now() - hold.t)))
}
$('#squint').addEventListener('pointerdown', e => { e.preventDefault(); $('#squint').setPointerCapture(e.pointerId); hold(true) }); for (const v of ['pointerup', 'pointercancel']) $('#squint').addEventListener(v, () => hold(false))
for (const b of hosted ? [$('#peer')] : []) { b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); hold(true) }); for (const v of ['pointerup', 'pointercancel']) b.addEventListener(v, () => hold(false)); b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); hold(true) } }); b.addEventListener('keyup', () => hold(false)) }
$('#squint').addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); hold(true) } }); $('#squint').addEventListener('keyup', () => hold(false))

/* ---------- 画的时候：大的小人，一段一段看，两指放大看笔迹 ---------- */
let big = {}, zoom = null
const whole = (x, w, h) => { const l = GEO[who].line; if (l) x.drawImage(li, l.box[0] * w, l.box[1] * h, l.box[2] * w, l.box[3] * h); x.drawImage(nk, 0, 0, w, h) }
async function body2(w, h) {
  const id = who, k = Math.min(2600 / Math.max(w, h), Math.min(3, devicePixelRatio || 1) * 1.6), cw = Math.round(w * k), ch = Math.round(h * k); if (big.id === id && big.w === cw && big.h === ch) return; const me = big = { id, w: cw, h: ch }
  for (const c of [$('#ba'), $('#bb')]) { c.width = cw; c.height = ch } await Promise.all([nk, li].map(i => i.src ? i.decode().catch(() => {}) : 0)); if (big !== me) return; whole($('#ba').getContext('2d'), cw, ch); paintSeg()
}
async function paintSeg() {
  const g = GEO[who], n = g.parts.length + 1, a = $('#ba'), b = $('#bb'), x = b.getContext('2d'), s = seg; $('#seg').classList.toggle('on', s > 0); const nl = wide() || P?.blank ? '' : '\n'; if (hosted && (s === 0 || who === 'own')) needNot(); else $('#seg').textContent = who === 'own' ? '' : s === 0 ? '点他，' + nl + '一段一段看。' : s <= g.parts.length ? g.parts[s - 1].name : '最黑的几笔，' + nl + '最后画。'
  if (!s) { a.style.opacity = 1; b.style.opacity = 0; return } b.style.opacity = 0; await wait(150); if (s !== seg) return; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, b.width, b.height); whole(x, b.width, b.height); x.globalCompositeOperation = 'destination-in'
  if (s < n) { x.fillStyle = '#000'; x.beginPath(); for (const q of g.parts[s - 1].polys) { q.forEach(([u, v], i) => i ? x.lineTo(u * b.width, v * b.height) : x.moveTo(u * b.width, v * b.height)); x.closePath() } x.fill() } else { const d = await load(pic(who, '.dark')); if (s !== seg || d.bad) return; x.imageSmoothingQuality = 'high'; x.drawImage(d, 0, 0, b.width, b.height) }
  a.style.opacity = 0.13; b.style.opacity = 1
}
const nextSeg = () => { if (who === 'own' || fig !== 'here') return; seg = (seg + 1) % (GEO[who].parts.length + 2); paintSeg() }
$('#big').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextSeg() } })
const tips = () => [P.id ? '照着这张照片画。' : '看真的那个，不看手机。', '先画圈里的黑。', '边断了，就让它断。', (P.id ? P.noun : '它') + '底下，多画几笔。', '不画他也行。']
// 不用画他：第一眼就说，不等到第五句。一句断一行，不从中间断
function needNot() {
  const a = P.blank ? IT && JUST[IT.id] || '只画杯子就行。' : P.id ? '只画' + P.noun + '就行。' : who === 'own' ? '只画圈里的就行。' : '只画它就行。'
  const L = fig !== 'here' ? [] : who === 'own' ? [a] : [a, '想画他，', '就点一下他。']; if (segE.textContent !== L.join('')) segE.replaceChildren(...L.map(t => el('span', '', t)))
}
const lines = () => { // 每一句，和它要亮出来的地方
  if (!hosted) return tips().map((t, i) => [t, i === 1 ? 'ring' : i === 3 ? 'low' : '']); const first = IT && TWICE[IT.id], noun = P.id ? P.noun : '它'
  return [...(first ? [[first, IT.id === 'king.2' ? 'ring' : '']] : []), ...(P.blank ? [['把杯子放在' + SAY.screen + '旁边，' + (first ? '看着画。' : who === 'hang' ? '先画把手。' : '先画杯口。')], ['杯子就站在本子那条线上。'], ['看真的那个，不看' + SAY.screen + '。'], ['边断了，就让它断。']] : [[P.id ? '照着照片，画在本子那条线上。' : '看真的那个，画在本子那条线上。'], ['先画圈里的黑。', 'ring'], ['边断了，就让它断。'], [noun + '底下，多画几笔。', 'low']])]
}
function showTip() { const L = lines(), [t, m] = L[tip]; clauses($('#tsay'), t); $('#tip small').textContent = tip === L.length - 1 ? '从头看' : '下一句'; photo.classList.toggle('circle', m === 'ring' && !!P.sight?.ring); photo.classList.toggle('shade', m === 'low' && !!P.sight?.low); if (hosted && !aloft() && roomFor()) { layout(true); put() } }
$('#tip').onclick = () => { tip = (tip + 1) % lines().length; showTip() }

/* ---------- 把杯子换成主人的画 ---------- */
function survey(c, U) { const n = 260, m = clamp(Math.round(n * U.h / U.w), 24, 700), t = document.createElement('canvas'); t.width = n; t.height = m; const g = t.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, n, m); return { a: g.getImageData(0, 0, n, m).data, n, m, ...U } }
function tops(x) { const { a, n, m, x: X, y, w, h } = art.map, i = Math.round((x - X) / w * n), o = []; if (i < 0 || i >= n) return o; let on = false; for (let j = 0; j < m; j++) { const v = a[(j * n + i) * 4 + 3] > 60; if (v && !on) o.push(y + j / m * h); on = v } return o } // 这一列里，每一条线的上边
function lean(x, y, half) { // 这条线在这里斜多少
  const Q = [[0, y]]; for (const s of [-1, 1]) { let p = y; for (let d = half / 6; d <= half; d += half / 6) { const c = tops(x + s * d).reduce((b, v) => Math.abs(v - p) < Math.abs(b - p) ? v : b, 1e9); if (Math.abs(c - p) > half * 0.3) break; p = c; Q.push([s * d, c]) } } if (Q.length < 6) return null
  const mx = Q.reduce((s, q) => s + q[0], 0) / Q.length, my = Q.reduce((s, q) => s + q[1], 0) / Q.length; let a = 0, b = 0; for (const [d, v] of Q) { a += (d - mx) * (v - my); b += (d - mx) ** 2 } const k = a / (b || 1); return { k, y: my - k * mx, e: Math.sqrt(Q.reduce((s, [d, v]) => s + (v - my - k * (d - mx)) ** 2, 0) / Q.length) }
}
const turnTo = k => clamp(Math.atan(k), -0.36, 0.36)
function seatNear(m) { // 离他原来坐的地方最近、又不太陡的一条线
  const B = art.U, X = m.u, Y = m.v * tall(); let best = 1e9, o = null
  for (let i = 0; i <= 60; i++) { const x = B.x + B.w * (0.08 + 0.84 * i / 60); for (const y of tops(x)) { const s = lean(x, y, B.w * 0.07); if (!s) continue; const c = Math.abs(s.k) * 0.55 + s.e / B.w * 26 + Math.hypot((x - X) * 1.15, (y - Y) * 1.3) / B.w * 2.6 + (y - B.y) / B.h * 0.35 + Math.max(0, (y - B.y) / B.h - 0.6) * 1.5; if (c < best) { best = c; o = { u: x, v: s.y / tall(), r: turnTo(s.k) } } } }
  if (!o) { const x = B.x + B.w / 2, t = tops(x); o = { u: x, v: (t[0] ?? B.y) / tall(), r: 0 } } return { ...m, ...o }
}
function under(x, y) { const t = tops(x).find(v => v > y - 0.035); if (t === undefined) return { y: hosted ? art.U.y + art.U.h : (H() - barH() + 1 - R.y) / base.w, r: 0 }; const s = lean(x, t, art.U.w * 0.05); return { y: t, r: s && s.e < art.U.w * 0.03 ? turnTo(s.k) : 0 } }
function bring(ink) { // 画多大、放哪里：对齐照片里的那只杯子
  const o = P.sight?.box, q = o ? { x: o.x, y: o.y * tall(), w: o.w, h: o.h * tall() } : cutU(), b = ink.box, iw = ink.canvas.width * b.w, ih = ink.canvas.height * b.h, a = q.w / iw, c = q.h / ih, s = Math.min(Math.sqrt(a * c), 1.15 * Math.min(a, c)), U = { w: iw * s, h: ih * s }; U.x = q.x + (q.w - U.w) / 2; U.y = q.y + (q.h - U.h) / 2
  const F = { x: U.x - b.x * ink.canvas.width * s, y: U.y - b.y * ink.canvas.height * s, w: ink.canvas.width * s, h: ink.canvas.height * s }; art = { ...ink, U, F, map: survey(ink.canvas, F), old: { ...M }, keep: 1 }; art.seat = seatNear(M)
}
function peekPhoto(on) { const c = photo.querySelector('.cut'); if (!c || !art?.ready) return; c.style.transition = 'opacity .25s'; c.style.opacity = on ? 0.92 : 0 }

/* ---------- 一步一步 ---------- */
const BAR = hosted ? { place: '就坐这里', loop: '帮我圈', draw: '画好了', finger: '画好了', sit: '放到那条线上', stay: '放到那条线上' } : { home: '给他找一个', place: '就坐这里', where: '拿笔，开始画', ask: '拍下来', sit: '这一页就到这里', done: '再找个地方坐' }
const BACK = hosted ? {} : { place: ['换照片', 'home'], loop: ['再挪一挪', 'place'], where: ['重新圈', 'loop'], draw: ['返回', 'where'], finger: ['返回', 'where'], ask: ['返回', 'draw'] }
async function shoot() {
  if (hosted) return snapshot(); const r = await takeDrawing({ hint: '框里只留你的画。' }); if (!r) return; if (r.error) { say('这张打不开。换一张。'); return } bring({ canvas: r.canvas, box: { x: 0, y: 0, w: 1, h: 1 } }); go('sit')
}
function gather() { // 手指画的，合成一张
  const k = pen.ink({ scale: Math.min(3, devicePixelRatio || 1) }), z = paper.s || 1, X = paper.offsetLeft + k.x * z, Y = paper.offsetTop + k.y * z, box = { x: 6 / k.w, y: 6 / k.h, w: 1 - 12 / k.w, h: 1 - 12 / k.h }
  if (P.blank) beneath(k, { x: (X - R.x) / base.w, y: (Y - R.y) / base.w, w: k.w * z / base.w, h: k.h * z / base.w }, box); else bring({ ...k, box, from: { x: X, y: Y, w: k.w * z } })
}
const drawn = () => { // 手指画好了
  if (pen.empty) { say('先画一笔。'); return } if (saving) return; gather(); if (!hosted) { go('sit'); return } const t = turn; busyP = save('finger'); slow(); busyP.then(ok => { if (t !== turn) return; if (ok) go('sit'); else trouble() })
}
const bare = IT?.step === 'direct' // 不拍照的那一步：不提拍照
const undo1 = () => step === 'finger' && !!pen && !pen.empty && (pen.undo(), true)
const LOW = hosted ? {
  home: () => [['返回', back]], place: () => [['换一张', () => P.id ? go('home') : choose()], [MOUSE ? '不用照片' : '不拍了', back], free && ['换一位', another]], loop: () => [['再挪一挪', () => go('place')]],
  draw: () => P.blank ? [bare ? null : [(MOUSE ? '先选一张照片，让' : '先拍一张，让') + (who === 'own' ? '它' : '他') + (who === 'hang' ? '挂上去' : '坐上去'), choose], ['手边没东西', () => go('home')], bare ? null : [], free && ['换一位', another], ['画歪了', () => sheet('fix')], [SAY.byHand, () => go('finger')]] : [['画歪了', () => sheet('fix')], [SAY.byHand, () => go('finger')], ['自己圈', () => go('loop')]],
  finger: () => [['退一笔', undo1], [SAY.paper, () => go('draw')], lost ? ['存成图片', savePic] : ['画歪了', () => sheet('fix')]],
  ask: () => redo ? [] : [['还没画完', () => go('draw')]], stay: () => [[SAY.shootLater, shoot]],
  sit: () => lost ? [['存成图片', savePic], art.from ? null : [SAY.reshoot, shoot]] : art.from ? [['再画几笔', () => go('finger')]] : [art.away ? null : ['我也画了' + (who === 'own' ? '它' : '他'), aside], [SAY.reshoot, shoot]]
} : {
  home: [['手边没东西', () => openShelf(!shelf.classList.contains('on'))]], place: [], loop: [['帮我圈', autoLoop]], where: [['手边没有纸笔？先用手指试', () => go('finger')]],
  draw: [['画歪了', () => sheet('fix')], ['谁画的', () => sheet('who')], ['画好了', () => go('ask'), 1]],
  finger: [['擦掉一笔', () => pen.undo()], ['画歪了', () => sheet('fix')], ['画好了', drawn, 1]],
  ask: [['不拍', () => go('done')]], sit: [], done: []
}
const fresh = ms => performance.now() - stepT < ms // 刚换步的时候，不接受连点
// 从那条线来的，大按钮每一下都算，动画没演完也算。只有两种不算：同一个地方连点的第二下；按下去的时候还是上一步、松手才换过来的
const hit = { t: -1e9, n: -1e9, x: 0, y: 0, s: '', two: false }, twice = () => performance.now() - hit.n < 1000 && (hit.two || hit.s !== step)
app.addEventListener('pointerdown', e => { hit.two = e.timeStamp - hit.t < 400 && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 30; hit.t = e.timeStamp; hit.n = performance.now(); hit.x = e.clientX; hit.y = e.clientY; hit.s = step }, true)
function sure(b, f) { // 刚画完一笔马上点，浏览器有时会吞掉那一下点击：手指抬起后没等到点击，就自己补上。每按一次只做一次
  let t = 0, done = false; const late = () => { t = 0; done = true; if (step === 'finger') f() }
  b.addEventListener('pointerdown', () => { if (t) { clearTimeout(t); late() } done = false })
  b.addEventListener('pointerup', e => { if (step !== 'finger') return; const r = b.getBoundingClientRect(); if (e.clientX > r.left - 8 && e.clientX < r.right + 8 && e.clientY > r.top - 8 && e.clientY < r.bottom + 8) t = setTimeout(late, 260) })
  b.onclick = e => { if (done && e.detail) { done = false; return } clearTimeout(t); t = 0; f() }
}
function button(text, f, cls) { const b = el('button', cls, text); b.type = 'button'; if (step === 'finger') sure(b, hosted ? () => { if (!fresh(500)) f() } : f); else b.onclick = () => { if (!fresh(350) && !(hosted && saving)) f() }; return b }
async function go(s) {
  const from = step, t = ++turn; if (hosted && from === 'finger') jotNow(); if (from === 'loop' && s !== 'where' && P?.busy) P.busy = 0; clearTimeout(idle); pts.clear(); ringP = null; men.classList.remove('lift', 'squinting', 'swing'); photo.classList.remove('squint', 'shade', 'circle'); $('#squint').classList.remove('in'); lasso.classList.remove('on', 'hint')
  step = s; stepT = from === s ? 0 : performance.now(); app.dataset.step = s; if (hosted && !kept && ['draw', 'finger', 'ask'].includes(s)) sit(IT ? IT.id : who === 'own' ? 'mine' : who, s === 'ask'); if (hosted) { app.classList.toggle('blank', !!P?.blank); rush = { on: 0 }; rush.p = new Promise(r => { rush.go = r }); if (s !== 'stay') { $('#obj')?.remove(); P && (P.cut = null) } if (s !== 'finger' && s !== 'sit') lost = null; ground(P?.blank) } keepAwake(s === 'draw' || s === 'finger')
  // 上面、下面的小字，黑条
  $('#mid')?.remove(); const bk = BACK[s]; if (bk) { const b = button(bk[0], () => typeof bk[1] === 'string' ? go(bk[1]) : bk[1]()); b.id = 'mid'; $('#top').insertBefore(b, $('#who')) } const quiet = !hosted && (s === 'draw' || s === 'finger'); $('#exit').hidden = $('#who').hidden = quiet
  if (hosted) foot(true); else low.replaceChildren(...(s === 'sit' ? art.from ? [['再画几笔', () => go('finger')]] : [['我也画了他', aside]] : LOW[s]).map(([a, f, d]) => button(a, f, d ? 'do' : ''))); if (!hosted) { bar.classList.toggle('off', !BAR[s]); if (BAR[s]) bar.firstChild.textContent = BAR[s] }
  if (hosted) shelf.classList.toggle('on', s === 'home'); else if (s !== 'home') shelf.classList.remove('on'); shelf.style.visibility = s === 'home' ? '' : 'hidden'; tray.style.visibility = s === 'place' ? '' : 'hidden'; $('#peek').hidden = true; $('#peek').className = ''; if (s !== 'place') for (const q of slots) q.el.classList.add('down')
  if (hosted && s === 'finger' && P?.blank) { sat = from === 'sit' && ['u', 'v', 'h', 'r', 'f'].some(k => Math.abs(M[k] - M0[k]) > 1e-4) ? { ...M } : null; if (from === 'sit') M = { ...M0 }; const r = man.querySelector('.rim').style; r.transition = r.opacity = '' } // 再画几笔：他先回到起笔的地方，蓝杯口也要在，不然新画的会和它错开。画好了，他再回到挪过去的座位
  if (s !== 'finger') paper.hidden = true; if (s === 'finger' && from !== 'sit' && !hosted) pen?.clear(); if (!['sit', 'done'].includes(s) && art) { art = null; $('#art')?.remove(); const c = photo.querySelector('.cut'); if (c) c.style.cssText = c.style.cssText.replace(/(opacity|transition)[^;]*;?/g, '') }
  if (s === 'place' || s === 'loop') { photo.classList.remove('dim', 'alone'); photo.querySelector('.cut')?.remove(); if (P) { P.loop = null; P.sight = null; P.busy = 0 } }
  scene.hidden = !onPhoto() && from === 'home'; photo.classList.toggle('on', onPhoto()); men.classList.toggle('onphoto', onPhoto() && !P?.blank && !(s === 'done' && art))

  if (s === 'home') {
    if (hosted) say('先借你一样。', '点一张，' + (who === 'own' ? '它' : '他') + (who === 'hang' ? '就挂上去。' : '就坐上去。')); else say(...hello()); G = { ...G, f: hosted ? G.f : 1 }; G = { ...G, ...home() }; layout(); put(); men.classList.add('swing'); if (from === 'home') move(drop, [{ transform: 'translateY(-26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.2,.8,.3,1)' }); else fall(120, true); setTimeout(() => { if (!onPhoto()) scene.hidden = true }, 500)
    if (!hosted) idle = setTimeout(() => { if (step === 'home' && !pts.size && !shelf.classList.contains('on') && $('#sheet').hidden) { men.classList.remove('swing'); const d = H() - barH() - G.y; G.y = H() - barH() + 1; G.sat = 1; put(); fall(d, true); say('先坐这儿也行。') } }, 9000)
  }
  if (s === 'place') {
    if (!hosted) buildTray(); if (from === 'home' || hosted && !P.met) { P.met = 1;
      const at = P.at?.[who]; M = at ? { u: at[0], v: at[1], h: at[2], r: 0, f: 1 } : { u: 0.5, v: P.h > P.w ? Math.max(0.24, 0.44 / tall()) : 0.3, h: P.h > P.w ? 0.4 : 0.26, r: 0, f: 1 }; P.head = Math.max(0, -figU().y); layout(); put(); $('#say').style.opacity = 0
      if (at) { move(men, [{ opacity: 0 }, { opacity: 0, offset: 0.99 }, { opacity: 1 }], { duration: 340 }); await wait(340); if (t !== turn) return; fall(R.y + M.v * base.h + M.h * base.w * 0.5, true); await wait(620); if (t !== turn) return; landed() } else { move(drop, [{ transform: 'translateY(-40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: 'ease-out' }); men.classList.add('swing'); say('把他拖到边上。') }
    } else { layout(true); put(); men.classList.add('swing'); say(P.say?.[who] || FIGS[who].line) }
    setTimeout(() => { if (t === turn && !pts.size) P.edge ||= glance(P.canvas); if (hosted && t === turn && !P.seen) scout() }, hosted && !P.id ? 500 : 1100)
  }
  if (s === 'loop' && auto) { auto = 0; say(''); layout(true); put(); await wait(380); if (t === turn) autoLoop() } else if (s === 'loop') { layout(true); put(); say(mouse ? '绕着它，圈一圈。' : '用手指圈住它。'); await wait(500); if (t === turn && step === 'loop') hint() }
  if (s === 'where') { say(''); $('#wsay').textContent = '从圈里这条边下笔。'; layout(true); put(); await wait(760); if (t === turn && P.sight?.ring) photo.classList.add('circle') }
  if (s === 'draw') { say(''); tip = seg = 0; big = {}; zoom?.snap(); if (hosted && !P.blank && !P.id) note('draw'); $('#mins').textContent = (P.id ? P.noun : '它') + '大约 10 分钟，小人大约 ' + FIGS[who].min + ' 分钟。'; if (hosted) { frame(); showTip(); needNot() } layout(true); put(); showTip(); if (P.blank) inkIn($('#bigc .rim')) }
  if (s === 'finger') { paper.hidden = false; layout(true); put(); if (!pen) { pen = ballpoint(paper, { width: 2.5, onstart: () => say(''), onend: hosted ? jot : null }); ends(); if (hosted) listen() } if (again) { await nextFrame(); if (t !== turn) return; replay() } say(pen.empty ? P.blank ? '接着蓝线，画你的杯子。' : '在这里画它的边。' : ''); await wait(760); if (t === turn && P.sight?.ring) photo.classList.add('circle') }
  if (s === 'ask') { if (hosted) say(who === 'hang' ? '本子上有杯子拉着了。' : '本子上有地方坐了。', redo ? SAY.shoot + '，' + (who === 'own' ? '它' : '他') + (who === 'hang' ? '就挂上去。' : '就坐上去。') : '拍不拍，都一样好。'); else say('让他坐到你画的上面。'); layout(true); put() }
  if (s === 'stay') await rest(t)
  if (s === 'sit') await trade(t)
  if (s === 'done') {
    say('好，这一页就到这里。'); if (art) { art.old = null; art.keep = 0 } layout(true); put(); await wait(1700); if (t !== turn) return; await knock(); if (t !== turn) return; say('明天来的是他。', '按住他，看整个。'); $('#peek').hidden = false; peekAt(); await nextFrame(); $('#peek').classList.add('hat')
  }
}
async function trade(t) { // 最妙的一刻：照片褪掉，剩下主人画的那只杯子。他没有离开座位
  say(lost ? lost.say : ''); layout(true); put(); const c = art.canvas, F = art.F; c.id = 'art'; $('#art')?.remove(); const shut = photo.querySelector('.cut') || P.blank && man.querySelector('.rim'), here = art.here
  const box = { left: F.x * 100 + '%', top: F.y / tall() * 100 + '%', width: F.w * 100 + '%', height: F.h / tall() * 100 + '%' }, home0 = () => { c.style.cssText = ''; Object.assign(c.style, box); $('#ring').before(c) }
  if (here) { home0(); if (shut) shut.style.opacity = 0 } else if (art.from && !still) { const X = R.x + F.x * base.w, Y = R.y + F.y * base.w, w = F.w * base.w; c.style.cssText = `left:${X}px;top:${Y}px;width:${w}px;height:${F.h * base.w}px;transform-origin:0 0;z-index:4`; app.append(c); await move(c, [{ transform: `translate(${art.from.x - X}px,${art.from.y - Y}px) scale(${art.from.w / w})` }, { transform: 'none' }], { duration: 860, easing: 'cubic-bezier(.35,.8,.25,1)' }).finished.catch(() => {}); if (t !== turn) { c.remove(); return } home0() }
  else { home0(); await beat(620); if (t !== turn) return; await move(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 800, easing: 'ease-out' }).finished.catch(() => {}); if (t !== turn) return }
  await beat(480); if (t !== turn) return; if (shut && !here) { shut.style.transition = rush?.on ? '' : `opacity ${P.blank ? 0.7 : 2}s cubic-bezier(.4,0,.5,1)`; shut.style.opacity = 0 } await beat(here ? 100 : 1250); if (t !== turn) return
  men.classList.remove('onphoto'); const d = (art.seat.v - M.v) * base.h; M = { ...art.seat, h: art.seat.h ?? M.h, f: art.seat.f ?? M.f }; man.style.transition = still ? '' : 'transform .38s cubic-bezier(.35,1.5,.5,1)'; put(); if (Math.abs(d) < 60) fall(7); kick(3.4); await beat(420); man.style.transition = ''; if (t !== turn) return
  await beat(760); if (t !== turn) return; art.ready = 1; men.classList.add('swing'); if (hosted) ground(1, !P.blank); if (lost) say(lost.say); else if (P.blank) say(swapped()); else say(swapped(), '按住' + (P.id ? P.noun : '它') + '，看原来的。')
}
function aside() { // 主人自己也画了他：原来那个让开，坐到黑条上
  if (!art?.ready) return; if (hosted) { stepOff(); return } const p = page(), g = GEO[who], w = M.h * base.w * g.w / g.h, x = W() - pad() - (1 - g.seat[0]) * w - 4; M = { ...M, u: (x - R.x) / base.w, v: (H() - barH() + 1 - R.y) / base.h, r: 0 }; put(); const q = page(), F = []; for (let i = 0; i <= 18; i++) { const k = i / 18, e = k * k * (3 - 2 * k); F.push({ transform: `translate(${(p.x - q.x) * (1 - e)}px,${(p.y - q.y) * (1 - k * k) - 70 * 4 * k * (1 - k) * 0.6}px) rotate(${-Math.sin(k * Math.PI) * 0.14}rad)` }) } move(arc, F, { duration: 720, easing: 'linear' }).finished.then(() => fall(5)).catch(() => {}); say('那他让开。'); low.replaceChildren()
}
const offAt = () => { const g = GEO[who], c = CROP[who], w = M.h * g.w / g.h; return { h: M.h, r: 0, f: M.f, u: art.U.x + art.U.w + 0.03 + (M.f > 0 ? g.seat[0] - c[0] : c[0] + c[2] - g.seat[0]) * w, v: (art.U.y + art.U.h - (c[1] + c[3] - g.seat[1]) * M.h) / tall() } } // 让开以后站在画的右边，脚踩着线：屏幕上和存下来的是同一个样子
function stepOff() { // 从那条线来的：整张退远一点，两个都看得见，不压着字和按钮
  const o = { ...M }; M = offAt(); art.away = 1; layout(true); put(); const F = []; for (let i = 0; i <= 18; i++) { const k = i / 18, e = k * k * (3 - 2 * k); F.push({ transform: `translate(${(o.u - M.u) * base.w * (1 - e)}px,${(o.v - M.v) * base.h * (1 - k * k) - 168 * k * (1 - k)}px) rotate(${-Math.sin(k * Math.PI) * 0.14}rad)` }) }
  move(arc, F, { duration: 720, easing: 'linear' }).finished.then(() => fall(5)).catch(() => {}); say(who === 'own' ? '那它让开。' : '那他让开。'); foot(); resave()
}
async function knock() { for (let i = 0; i < 3; i++) { try { navigator.vibrate?.(24) } catch {} move(app, [{ transform: 'none' }, { transform: 'translate(-3px,2px) rotate(-.25deg)' }, { transform: 'translate(3px,-1px) rotate(.2deg)' }, { transform: 'translate(-1px,0)' }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); kick(1.4); await wait(i === 0 ? 420 : 300) } await wait(260) }
const peekH = () => Math.min(H() * 0.52, 460), peekW = () => peekH() * 677 / 1200 * 0.52 // 帽子露出来有多宽
function peekAt() { if (step !== 'done') return; const g = GEO[NEXT.id], h = peekH(), w = h * g.w / g.h, im = $('#peek img'), off = wide() ? W() * 0.1 : -w * 0.2; if (!im.getAttribute('src')) im.src = 'img/' + NEXT.id + '.webp'; $('#peek').style.right = off + 'px'; Object.assign(im.style, { height: h + 'px', width: w + 'px', right: 0, bottom: 0 }); im.style.setProperty('--hid', h * 0.835 + 'px'); im.style.setProperty('--in', (off < 0 ? off - 4 : 0) + 'px') }
$('#peek').addEventListener('pointerdown', e => { e.preventDefault(); try { $('#peek').setPointerCapture(e.pointerId) } catch {} $('#peek').classList.add('all'); app.classList.add('peeking') }); for (const v of ['pointerup', 'pointercancel']) $('#peek').addEventListener(v, () => { $('#peek').classList.remove('all'); app.classList.remove('peeking') })
const onward = () => { auto = hosted ? 1 : 0; go('loop') }
const press = () => { if (fig !== 'here') { if (fig === 'lost' && !fresh(500)) meetAgain(); return } if ((hosted ? twice() : fresh(700)) || hosted && saving && step !== 'sit' && step !== 'stay') return; if (hosted) { ({ place: onward, loop: autoLoop, draw: () => go('ask'), finger: drawn, sit: finish, stay: finish })[step]?.(); return } ({ home: choose, place: onward, where: () => go('draw'), ask: shoot, sit: () => go('done'), done: () => go('home') })[step]?.() }; if (hosted) sure(bar, press); else bar.onclick = press
function ends() { // 画得快的时候，线的两头会短一截：在最头、最尾各补一个紧挨着的点
  const more = e => { if (replaying) return; const m = new PointerEvent('pointermove', { pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, clientX: e.clientX + 0.9, clientY: e.clientY + 0.3, pressure: e.pressure, bubbles: false }); m.getCoalescedEvents = () => [m]; paper.dispatchEvent(m) }, to = e => { if (replaying) return; const m = new PointerEvent('pointermove', { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, bubbles: false }); m.getCoalescedEvents = () => [m]; paper.dispatchEvent(m) }
  paper.addEventListener('pointerdown', more); app.addEventListener('pointerup', e => { if (e.target === paper) { to(e); more(e) } }, true)
}

/* ---------- 两张纸条：画歪了、谁画的 ---------- */
function entry(name, pic, src, orig) {
  const d = el('div', 'from'), p = el('div', 'pic'), im = new Image(); im.src = pic; im.alt = name; im.loading = 'lazy'; im.draggable = false; p.append(im); if (orig) { p.append(el('small', '', '按住看原图')); const show = on => { const o = $('#orig'); if (on) o.firstChild.src = orig; o.hidden = !on }; p.addEventListener('pointerdown', e => { e.preventDefault(); p.setPointerCapture(e.pointerId); show(true) }); for (const v of ['pointerup', 'pointercancel']) p.addEventListener(v, () => show(false)) }
  const b = el('div'), dl = el('dl'); b.append(el('h3', '', name)); const row = (k, v, a) => { if (!v) return; const r = el('div'), dd = el('dd'); r.append(el('dt', '', k)); if (a) { const l = el('a', '', v); l.href = v; l.target = '_blank'; l.rel = 'noopener noreferrer'; dd.append(l) } else dd.textContent = v; r.append(dd); dl.append(r) }
  row('作品', src.title + (src.book ? '，' + src.book : '')); row('谁', src.artist + (src.artistYears ? '，' + src.artistYears : '')); row('年代', src.year); row('用什么', src.tool); row('你看到', src.seen); row('在哪里', src.holder); row('网址', src.url, true); row('许可', src.licence); row('我们改过', src.changed); b.append(dl); d.append(p, b); return d
}
function sheet(kind) {
  const s = $('#sheet'), box = s.firstElementChild; box.replaceChildren(); const h = el('header', '', hosted ? '' : kind === 'fix' ? '画歪了' : '谁画的'), x = el('button', '', hosted ? SAY.close : '关上'); x.type = 'button'; x.onclick = closeSheet; h.append(x); box.append(h); if (hosted) box.append(el('h1', '', kind === 'fix' ? '画歪了' : '谁画的'))
  if (kind === 'fix') for (const r of RESCUE) { const d = el('div', 'fix'), im = new Image(); im.src = r.img; im.alt = r.src.title; d.append(im, el('p', '', r.text)); box.append(d) }
  else {
    const ids = [who, ...TRAY.filter(i => i !== who)].filter(i => i !== 'own'); if (who === 'own') box.append(el('p', 'note', '坐着的这位，是你自己画的。')); for (const i of ids) box.append(entry(FIGS[i].name, 'img/s-' + i + '.webp', FIGS[i].src, 'img/o-' + i + '.webp')); if (who !== 'keene') box.append(entry(NEXT.name, 'img/s-keene.webp', NEXT.src, 'img/o-keene.webp'))
    for (const r of RESCUE) box.append(entry(r.text, r.img, r.src, r.img.replace('h-', 'o-h-'))); for (const i in PHOTOS) box.append(entry('照片：' + PHOTOS[i].name, PHOTOS[i].file.replace('p-', 't-'), PHOTOS[i].src))
    box.append(el('p', 'note', (hosted ? '' : '大约几分钟，都是估计的，没人试过。') + '你拍的照片只留在这台设备里，不上传。小人身上我们没有添笔画，只擦掉了一些。钓鱼的人和舀茶的人放大过，边磨平了一点。字体是思源黑体（Noto Sans SC），开放许可。'))
  }
  clearTimeout(sheetT); s.hidden = false; s.scrollTop = 0; requestAnimationFrame(() => requestAnimationFrame(() => sheetOn && s.classList.add('on'))); if (hosted && !sheetOn) { opener = document.activeElement; app.inert = true; unsheet = over(closeSheet) } sheetOn = true; x.focus({ preventScroll: true })
}
let sheetOn = false, sheetT = 0, opener = null, unsheet = null // 盖着的时候，底下的按钮碰不到；手机的「后退」也只收起它
function closeSheet() { if (!sheetOn) return false; const s = $('#sheet'); sheetOn = false; s.classList.remove('on'); sheetT = setTimeout(() => (s.hidden = true), still ? 0 : 230); if (hosted) { app.inert = false; opener?.focus?.({ preventScroll: true }); unsheet?.(); unsheet = null } return true }
$('#who').onclick = () => sheet('who'); if (hosted) sure($('#exit'), () => goHome()); else $('#exit').onclick = () => (parent !== window ? parent.postMessage({ type: 'ddx-exit' }, '*') : (location.href = '../'))

/* ---------- 从线上来的 ---------- */
// 杯口那一小段蓝线：和站在线上时那一笔是同一条。小人图里的位置，乘上图的宽高
const cueIn = (id, X, Y) => { const c = CROP[id]; return CUE[id].cue.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => X(c[0] + a * c[2]).toFixed(4) + ' ' + Y(c[1] + b * c[3]).toFixed(4)) }
function rimIn(s, id, w, h, x, y) { if (!CUE[id]) return; const k = [id, w.toFixed(1), h.toFixed(1)].join(); Object.assign(s.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); if (s.k === k) return; s.k = k; s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.replaceChildren(...cueIn(id, a => a * w, b => b * h).split(/(?=M)/).map(d => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d.trim()); return p })) }
function inkIn(s) { let at = 0; for (const p of s.children) { const l = p.getTotalLength(), ms = clamp(l * 2.2, 160, 900); move(p, [{ strokeDasharray: l, strokeDashoffset: l }, { strokeDasharray: l, strokeDashoffset: 0 }], { duration: ms, delay: at, fill: 'backwards', easing: 'cubic-bezier(.5,0,.4,1)' }); at += ms * 0.8 } } // 一段一段画出来，他挡住的地方断开
const rimPath = (m = M) => { const g = GEO[who], w = m.h * g.w / g.h; return cueIn(who, a => m.u + (a - g.seat[0]) * w * m.f, b => m.v * tall() + (b - g.seat[1]) * m.h) }
const rimU = () => { const X = [], Y = []; rimPath().replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => { X.push(+a); Y.push(+b) }); const x = Math.min(...X) - 0.006, y = Math.min(...Y) - 0.006; return { x, y, w: Math.max(...X) + 0.006 - x, h: Math.max(...Y) + 0.006 - y } }
function inkRim(x, lw = 2.4 * M.h / CUE[who].H) { x.save(); x.strokeStyle = `rgb(${INKC})`; x.lineCap = x.lineJoin = 'round'; x.lineWidth = lw; x.stroke(new Path2D(rimPath())); x.restore() }
const hello = () => ['他缺个地方坐。']
const swapped = () => P.blank ? who === 'hang' ? '这下拉得住了。' : '这下有地方坐了。' : (who === 'own' ? '它' : '他') + '没发现' + (P.id ? '换了' + P.noun + '。' : '，底下换了。')
const settled = () => '画在本子里，' + (who === 'own' ? '它' : '他') + (who === 'hang' ? '没松手。' : '坐稳了。')
const ownAt = at => { const g = GEO.own, h = Math.min(0.4, 0.42 * g.h / g.w); return [clamp(at.fish[0] + 0.1, 0.3, 0.6), at.fish[1], h] }
function another() { const L = [...TRAY, 'keene'], n = L[(L.indexOf(who) + 1) % L.length]; if (step === 'place') { swap(n); return } dress(n, () => { if (step === 'draw' && P?.blank) back() }) }
function blank() { // 不拍照：当作有一张空白的照片，杯子应该在哪里，还是照现成那张杯子的位置
  ++turn; const c = document.createElement('canvas'), q = PHOTOS.cup.at, a = who === 'own' ? ownAt(q) : q[who]; c.width = 90; c.height = CUPH; art = null; shelve(); $('#art')?.remove(); for (const x of photo.querySelectorAll('.cut')) x.remove(); photo.className = 'photo'; $('#soft').replaceChildren()
  P = { id: null, blank: true, noun: '它', loop: null, full: Promise.resolve() }; unshelve(); wear(c); M = { u: a[0], v: a[1], h: a[2], r: 0, f: 1 }; P.sight = { box: cupBox() }; const r = man.querySelector('.rim'); r.style.transition = ''; r.style.opacity = ''
}
function beneath(k, F, b) { // 手指直接画在他底下：蓝线是第一笔，和后面画的合成一张
  const V = union({ x: F.x + b.x * F.w, y: F.y + b.y * F.h, w: b.w * F.w, h: b.h * F.h }, rimU()), U = { ...V }, e = 0.012; V.x -= e; V.y -= e; V.w += 2 * e; V.h += 2 * e; const s = Math.min(k.canvas.width / F.w, 1600 / Math.max(V.w, V.h)), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = V.w * s; c.height = V.h * s; x.imageSmoothingQuality = 'high'; x.scale(s, s); x.translate(-V.x, -V.y); inkRim(x, 2.5 * (paper.s || 1) / base.w); x.drawImage(k.canvas, F.x, F.y, F.w, F.h)
  art = { canvas: c, F: V, U, map: survey(c, V), seat: { ...M }, from: 1, here: 1, ink: { canvas: k.canvas, U: F } }
  if (sat) { const at = under(sat.u, sat.v * tall()); art.seat = { ...sat, v: at.y / tall(), r: at.r } }
}
async function cutting() { // 不拍本子的时候，把杯子从照片里剪下来，他坐在上面。自己拍的照片，电脑常常剪不干净，就留着圈出来的那块
  if (P.blank) return null; if (P.shape && !P.sight?.q) await Promise.race([P.job, wait(1800)]); const s = P.sight, ok = !!s?.cut && !!P.shape, q = ok ? s.q : region(P.loop, 0.02), b = ok ? s.box : region(P.loop, 0), T = tall(), k = Math.min(1, 1400 / Math.max(q.w * P.w, q.h * P.h)); let c
  if (ok) { c = document.createElement('canvas'); c.width = q.w * P.w * k; c.height = q.h * P.h * k; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(P.canvas, q.x * P.w, q.y * P.h, q.w * P.w, q.h * P.h, 0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(s.cut, 0, 0, c.width, c.height) } else c = scissors(P.canvas, P.loop, q)
  return { canvas: c, q, F: { x: q.x, y: q.y * T, w: q.w, h: q.h * T }, U: { x: b.x, y: b.y * T, w: b.w, h: b.h * T } }
}
const footU = m => { const g = GEO[who], c = CROP[who]; return m.v * tall() + (who === 'hang' ? c[1] + c[3] - g.seat[1] : 0) * m.h } // 只有他自己的时候，线在哪里
function compose(m, o) { // 站在线上的样子：东西，加上坐着的他。他挡住的地方是空的，透出纸
  const g = GEO[who], w = m.h * g.w / g.h, h = m.h, B = union(o.U, figU(m)), pd = 0.012; B.x -= pd; B.y -= pd; B.w += 2 * pd; B.h += 2 * pd; const k = 1000 / Math.max(B.w, B.h), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.round(B.w * k); c.height = Math.round(B.h * k); x.imageSmoothingQuality = 'high'; x.scale(k, k); x.translate(-B.x, -B.y)
  if (o.canvas) x.drawImage(o.canvas, o.F.x, o.F.y, o.F.w, o.F.h); else inkRim(x)
  x.translate(m.u, m.v * tall()); x.rotate(m.r); x.scale(m.f, 1); const box = [-g.seat[0] * w, -g.seat[1] * h, w, h], line = i => { const l = g.line; if (!l) return; x.save(); x.translate((l.at[0] - g.seat[0]) * w, (l.at[1] - g.seat[1]) * h); x.rotate(-m.r * m.f); x.drawImage(i, (l.box[0] - l.at[0]) * w, (l.box[1] - l.at[1]) * h, l.box[2] * w, l.box[3] * h); x.restore() }
  x.globalCompositeOperation = 'destination-out'; x.drawImage(bd, ...box); line(lb); x.globalCompositeOperation = 'source-over'; line(li); x.drawImage(nk, ...box)
  const e = CROP[who], ex = (e[0] + e[2] / 2 - g.seat[0]) * w * m.f, ey = (e[1] + e[3] / 2 - g.seat[1]) * h, cs = Math.cos(m.r), sn = Math.sin(m.r), old = { x: m.u + ex * cs - ey * sn - e[2] * w / 2, y: m.v * tall() + ex * sn + ey * cs - e[3] * h / 2, w: e[2] * w, h: e[3] * h } // 歪着坐的：中心是他歪了以后的中心，宽高是他站直时的宽高。画的时候绕中心转 extra.turn（和 where 一样）
  return { canvas: c, foot: +(((o.foot ?? o.U.y + o.U.h) - B.y) / B.h).toFixed(4), old: rel(old, B), B }
}
const rel = (q, B) => ({ x: +((q.x - B.x) / B.w).toFixed(4), y: +((q.y - B.y) / B.h).toFixed(4), w: +(q.w / B.w).toFixed(4), h: +(q.h / B.h).toFixed(4) })
function inkOnly() { if (art.ink) return art.ink; const { canvas: c, F, U } = art, p = 0.02 * Math.max(U.w, U.h), x = Math.max(F.x, U.x - p), y = Math.max(F.y, U.y - p), V = { x, y, w: Math.min(F.x + F.w, U.x + U.w + p) - x, h: Math.min(F.y + F.h, U.y + U.h + p) - y }, s = c.width / F.w, o = document.createElement('canvas'); o.width = Math.max(1, Math.round(V.w * s)); o.height = Math.max(1, Math.round(V.h * s)); o.getContext('2d').drawImage(c, -(V.x - F.x) * s, -(V.y - F.y) * s); return { canvas: o, U: V } }
const bytes = (c, type, q) => new Promise((r, x) => c.toBlob(b => b ? b.arrayBuffer().then(r, x) : x(new Error(type)), type, q))
const later = ms => new Promise(r => setTimeout(r, ms))
let queue = Promise.resolve(true)
const save = (how, m) => queue = queue.then(() => store(how, m)).then(() => { lost = null; return true }, x => { console.warn('keep', x?.message); lost = { how, m, say: unsaved(x) }; return false }) // 存上了没有
async function store(how, m) { // 先存，再演
  saving = 1; try {
    const none = how === 'none', o = none ? P.cut || { U: rimU(), foot: footU(M) } : art; m ||= none ? M : { ...art.seat, h: art.seat.h ?? M.h, f: art.seat.f ?? M.f }; const r = compose(m, o), I = none ? null : inkOnly()
    const w = { way: 'cup', item: IT ? IT.id : who, step: IT ? IT.step : stepId || (P.blank ? 'direct' : 'sit'), how, inkAt: I && rel(I.U, r.B), oldAt: r.old, foot: r.foot, shape: 'thing', say: none ? settled() : art.away ? (who === 'own' ? '它' : '他') + '让开了。' : swapped(), extra: { who, on: P.blank ? 'none' : P.id || 'own', turn: +m.r.toFixed(3), flip: m.f < 0 } }, shot = !none && art.shot || null
    if (!kept) { kept = await keep({ ...w, ink: I?.canvas || null, thing: r.canvas, self: null, photo: shot }) } else await amend(kept, { ...w, ink: I?.canvas || null, thing: r.canvas, ...(shot ? { photo: shot } : {}) }); leftover()
    how0 = how; dirty = 0
  } finally { saving = 0 }
}
function resave() { // 画完以后又挪了他：存的也跟着改
  if (!kept || !art) return; const m = { ...M }
  const was = lost; busyP = save(art.from ? 'finger' : 'photo', m); busyP.then(ok => { if (!ok) trouble(); else if (was) { foot(); say('存上了。') } })
}
function trouble(text = lost?.say) { foot(); say(text) } // 没存上：留在这一屏，画不收走
const slow = () => { const t = turn; later(900).then(() => { if (t === turn && saving) say('等一下。') }) }
function finish() { // 「放到那条线上」；上次没存上的话，先再存一次
  if (!lost) { goHome(); return } if (saving) return; busyP = save(lost.how, lost.m); slow(); busyP.then(ok => { if (!ok) trouble(); else { foot(); say(swapped()) } })
}
async function savePic() { // 把主人画的那一张，存成一张图片
  if (step === 'finger') { if (pen.empty) return; gather() } if (!art) return; const k = inkOnly().canvas, c = document.createElement('canvas'), g = c.getContext('2d'), e = Math.round(Math.max(k.width, k.height) * 0.06); c.width = k.width + 2 * e; c.height = k.height + 2 * e; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(k, e, e)
  const b = await new Promise(r => c.toBlob(r, 'image/png')), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = '我画的.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000)
}
function where() { // 老画那位现在在屏幕上哪里（裁法和站在线上那张图一样）：那条线从这里接着演
  const r = nk.getBoundingClientRect(); if (!r.width || !men.offsetParent && getComputedStyle(men).display === 'none') return null
  const g = GEO[who], c = CROP[who], p = page(), k = seen().w / base.w, h = p.h * k, w = h * g.w / g.h, x = (c[0] + c[2] / 2 - 0.5) * w * p.f, y = (c[1] + c[3] / 2 - 0.5) * h, q = Math.cos(p.r), s = Math.sin(p.r), W1 = c[2] * w, H1 = c[3] * h; return { x: r.x + r.width / 2 + x * q - y * s - W1 / 2, y: r.y + r.height / 2 + x * s + y * q - H1 / 2, w: W1, h: H1, turn: +p.r.toFixed(3), flip: p.f < 0 }
}
async function goHome() { // 回到那条线。正在存就等它存完；没存上就再存一次，还是不行才放手
  if (goHome.on) return; goHome.on = 1; if (busyP) await Promise.race([busyP, later(9000)]); await Promise.race([queue, later(9000)])
  if (kept && !lost && step === 'finger' && dirty && !pen.empty) { gather(); await save('finger') } // 画好以后又添了几笔就走：先存好，添的也算
  if (lost && !goHome.asked) { if (step === 'finger' && !pen.empty) gather(); if (!await save(lost.how, lost.m)) { goHome.asked = 1; goHome.on = 0; trouble(lost.how === 'none' ? '还是没存上。' : '还是没存上。先存成图片，再走。'); return } }
  if (kept && !lost) leftover(); else if (!note() && !goHome.asked) { goHome.asked = 1; goHome.on = 0; say('画还没放上去。再点一次就走。'); return } if (fig !== 'here') stop(); leave(kept || undefined, kept ? where() : null) // 没画完的笔画都留着，下次接着画
}
addEventListener('pageshow', e => { if (e.persisted) goHome.on = 0 })
async function snapshot() { // 拍本子上的画。再拍一张也走这里：画和照片一起换
  if (saving || shoot.on) return; shoot.on = 1; note('ask'); let r; try { r = await takeDrawing({ hint: '框里只留你的画。', stay: step === 'ask' && !redo && !kept }) } catch { r = { error: 1 } } shoot.on = 0
  if (!r) { if (kept) leftover(); return } if (r.stay) return stay(); if (r.error) { say(SAY.badPhoto); return }
  if (art?.old) M = { ...art.old }; bring({ canvas: r.canvas, box: { x: 0, y: 0, w: 1, h: 1 } }); art.shot = r.photo; busyP = save('photo'); slow(); await busyP; go('sit')
}
async function stay() {
  if (saving) return; if (kept && how0 !== 'none') { goHome(); return } saving = 1; const t = turn; busyP = (async () => { P.cut = await cutting().catch(() => null); return save('none') })(); slow(); if (await busyP) { if (t === turn) go('stay') } else trouble()
}
async function rest(t) { // 不拍也有个结尾：桌子没了，只剩杯子和他，底下是本子上那条线
  say(''); layout(true); put(); const c = P.cut, o = photo.querySelector('.cut'); await beat(P.blank ? 120 : 360); if (t !== turn) return
  if (c) { c.canvas.id = 'obj'; setBox(c.canvas, c.q); $('#ring').before(c.canvas); if (o) { o.style.transition = rush.on ? '' : 'opacity .9s'; o.style.opacity = 0 } men.classList.remove('onphoto'); await beat(760); if (t !== turn) return }
  ground(1, !P.blank); fall(who === 'hang' ? 5 : 22, true); await beat(620); if (t !== turn) return; men.classList.add('swing'); say(settled())
}
const beat = ms => !hosted ? wait(ms) : rush.on ? Promise.resolve() : Promise.race([wait(ms), rush.p])
function hurry() { // 点一下屏幕，动画直接走完
  if (!rush || rush.on) return; rush.on = 1; rush.go(); for (const a of app.getAnimations?.({ subtree: true }) || []) if (a.effect?.getComputedTiming().iterations !== Infinity) try { a.finish() } catch {}
}

/* 同一张纸，同一条线 */
let groundT = 0
function ground(on, slowly) { // 本子上那条线，从左边纸边画过去
  const c = $('#road'), w = W(), U = unit(w, H()), t = ++groundT; c.classList.toggle('on', !!on); if (!on) return; c.style.clipPath = beside(w, H()) && (floor() < H() - 60 || app.classList.contains('tight')) ? 'inset(0 40% 0 0)' : ''; c.style.top = floor() - BAND / 2 + 'px'; if (!slowly || still || rush?.on) { drawRoad(c, w, U); return }
  const t0 = performance.now(), run = () => { if (t !== groundT) return; const q = rush?.on ? 1 : clamp((performance.now() - t0) / 900, 0, 1); drawRoad(c, w, U, q < 0.5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2); if (q < 1) requestAnimationFrame(run) }; run()
}
const LY = () => Lnow || lineAt(W(), H()), lineOf = V => V.L ?? lineAt(V.W, V.H)
const under44 = (w, h) => beside(w, h) ? { x: 0, y: 40, w: Math.round(w * 0.6), h: h - 40 } : { x: 0, y: 44, w, h: h - 44 - Math.max(w >= 700 ? 88 : 68, Math.round(feet.offsetHeight + num(below, 'bottom') + 8)) } // 手指画在哪里：整页都是纸
const floor = () => { if (step !== 'finger' || !P?.blank) return LY(); const A = sheetAt(under44(W(), H())); return A.y + (lineOf(PV) - PV.y) * A.s }
function spot(w = W(), h = H(), L = LY()) { // 他坐在哪里：底下留出一只杯子的高度，再往下才是线
  const sd = beside(w, h), g = GEO[who], q = g.w / g.h, [a, b, c] = rimX(), s = g.seat, y0 = sd ? 14 : w >= 700 ? 70 : 58, x0 = sd ? 20 : w >= 700 ? w * 0.12 : 18, x1 = sd ? w * 0.56 : w - (w >= 700 ? w * 0.12 : 18), av = L - y0, all = (b - a) * q; let f, y, x
  if (who === 'hang') { f = Math.min(av * 0.9 / (1 - c), (x1 - x0) * 0.74 / all); y = L - av * 0.04 - (1 - s[1]) * f; x = Math.min((x0 + x1) / 2 + all * f * 0.75, x1 - 6) - (b - s[0]) * q * f }
  else { const leg = (1 - s[1]) * 1.12; f = Math.min(av * 0.64 / (s[1] - c), av / (s[1] - c + leg), (x1 - x0) / all); y = L - Math.max(leg * f, Math.min(all * f * 0.6, av * 0.42, av - (s[1] - c) * f)); x = (x0 + x1) / 2 + (s[0] - (a + b) / 2) * q * f }
  return { x, y, h: f, r: 0, f: 1, line: L, left: x + (a - s[0]) * q * f }
}
const printH = () => beside(W(), H()) ? H() * 0.42 : Math.min(H() * 0.25, (LY() - 64) * 0.52), shelfH = () => { const w = W(), h = H(); return beside(w, h) ? h * 0.42 : Math.min((Math.min(w - 28, 620) - 28) / 3 / 0.75, printH()) }
function perch() { // 借照片的时候：他在照片上面等着
  if (step !== 'home') return spot(); const w = W(), h = H(), L = LY(), sd = beside(w, h), g = GEO[who], q = g.w / g.h, y0 = sd ? 50 : 64, y1 = sd ? L - 20 : L - shelfH() - 26, [a, b, c] = rimX(), f = Math.min((y1 - y0) / (1 - c), (sd ? w * 0.29 : w * 0.8) / ((b - a) * q), 380), cx = sd ? w * 0.17 : w / 2; return { x: cx + (g.seat[0] - (a + b) / 2) * q * f, y: y1 - (1 - g.seat[1]) * f, h: f, r: 0, f: G.f || 1 }
}
function onLine(s, w, h) { // 这几步里，东西都站在线上
  const sd = beside(w, h); if (s === 'finger' && P.blank) { const A = sheetAt(under44(w, h)), o = spot(PV.W, PV.H, lineOf(PV)), k = o.h * A.s / M.h; return { x: A.x + o.x * A.s - M.u * k, y: A.y + (o.y - PV.y) * A.s - M.v * tall() * k, w: k } }
  if (!(s === 'draw' && P.blank) && !['ask', 'stay', 'sit'].includes(s)) return null; const L = LY(), y0 = sd ? 14 : w >= 700 ? 70 : 58; let at = null
  if (P.blank) { const o = spot(), k = o.h / M0.h; at = { x: o.x - M0.u * k, y: o.y - M0.v * tall() * k, w: k }; if (s !== 'sit') return at }
  const A = s === 'sit' && art, base0 = A ? A.U : P.cut?.U || cutU(), foot = base0.y + base0.h, V = A ? union(figU(A.ready ? M : A.seat), A.old && !A.ready ? figU(A.old) : null, A.U) : union(base0, figU()), over = V.y + V.h - foot
  const x0 = sd ? 20 : w >= 700 ? w * 0.12 : 22, x1 = sd ? w * 0.56 : w - x0; if (at) { const y = L - foot * at.w; if (y + V.y * at.w > y0 - 12 && at.x + V.x * at.w > 4 && at.x + (V.x + V.w) * at.w < (sd ? w * 0.6 : w - 4) && over * at.w < 70) return { x: at.x, y, w: at.w } }
  const k = Math.min((x1 - x0) / V.w, (L - (sd && A ? 46 : y0)) / (foot - V.y), over > 0 ? (sd ? 26 : 66) / over : 1e9); return { x: (x0 + x1) / 2 - (V.x + V.w / 2) * k, y: L - foot * k, w: k }
}
// 线下面那一块要多少地方。字放大了、屏幕小了：先自己换行，再把那条线往上让一点，还不够，整页就能往下滑
let Lnow = 0, Lfor = ''
const aloft = () => step === 'place' || step === 'loop' || (step === 'draw' || step === 'finger') && !P?.blank // 这几步，话在照片旁边，不在线下面
function frame() { // 字站在线下面，和那条线上同一个位置；横着的手机，字在右边
  const w = W(), h = H(), sd = beside(w, h), L = LY(), A = app.style, up = aloft(), S1 = $('#say'), D = $('#draw'); let gx = 26, hang = 0
  app.classList.toggle('beside', sd); app.classList.toggle('up', up); if (up && S1.parentNode === words) app.insertBefore(S1, below); else if (!up && S1.parentNode !== words) words.prepend(S1)
  if (up && tipBox.parentNode !== D) { D.prepend(tipBox); D.append(segE) } else if (!up && tipBox.parentNode !== words) words.append(tipBox, segE, late)
  if (up || step === 'home') gx = sd ? w * 0.6 + 24 : w >= 700 ? 46 : 26
  else if (sd) gx = w * 0.6 + 24; else if (w >= 700) gx = clamp(P.blank && step !== 'sit' ? spot().left : Math.min(R.x + (art ? art.U.x : 0) * base.w, boxOf().l), 40, w - 470)
  if (['sit', 'stay', 'ask', 'draw'].includes(step) && !sd && onPhoto() && !up) { const f = figU(art && !art.ready ? art.seat : M); hang = clamp(R.y + (f.y + f.h) * base.w - L - 8, 0, 64) }
  A.setProperty('--ly', L + 'px'); A.setProperty('--pen', clamp(2.5 * unit(w, h), 2.2, 3.3).toFixed(1) + 'px'); A.setProperty('--gx', Math.round(gx) + 'px'); A.setProperty('--hang', Math.round(hang) + 'px'); shelf.style.bottom = 'auto'; shelf.style.top = L + 26 + 'px'; const c = $('#road'); if (c.classList.contains('on')) ground(1)
}
function roomFor() { // 线要是动了，或者整页变长了，返回 true
  const w = W(), h = H(), sd = beside(w, h), k = w + 'x' + h, was = [Lnow, app.style.height, app.className].join(); if (k !== Lfor) { Lfor = k; Lnow = lineAt(w, h); app.classList.remove('tight') }
  const body = words.offsetHeight + feet.offsetHeight + 8; let long = 0
  if (sd) { if (!aloft()) { const need = () => num(below, 'top') + body + num(below, 'bottom'); if (need() > h) app.classList.add('tight'); if (need() > h) long = need() } }
  else if (!aloft()) { const n = num(below, '--t') + num(below, '--hang') + body + num(below, 'bottom'), least = Math.min(lineAt(w, h), Math.max(150, h * 0.3)); Lnow = Math.min(Lnow, h - n); if (Lnow < least) { Lnow = least; long = least + n } }
  app.style.height = long ? Math.ceil(long) + 'px' : ''; document.documentElement.classList.toggle('long', !!long); return was !== [Lnow, app.style.height, app.className].join()
}
function foot(still1) { // 左边安静的小字，右边要紧的。小字写成两排的（[]），前一排自己占一行
  const s = step, here = fig === 'here', self = s === 'loop' && auto, t = !here ? fig === 'lost' ? '再试一次' : '' : BAR[s] && !self ? lost && s === 'sit' ? '再存一次' : BAR[s] : '', rows = [[]]
  if (here && !self) for (const b of LOW[s]?.() || []) if (b) b.length ? rows.at(-1).push(button(...b)) : rows.push([])
  const full = rows.filter(r => r.length); low.replaceChildren(...full.map((r, i) => { const d = el('div', i < full.length - 1 ? 'row first' : 'row'); d.append(...r); return d }))
  two.hidden = !here || s !== 'ask'; how.textContent = two.hidden ? '' : SAY.shootHow; bar.classList.toggle('off', !t); bar.tabIndex = t ? 0 : -1; if (t) bar.firstChild.textContent = t; if (!still1 && roomFor()) { layout(true); put() }
}
const back = () => { blank(); go('draw') }
function cupBox() { // 不拍照的时候，杯子大概在哪里：从杯口到那条线
  const o = spot(), k = M.h / o.h, T = tall(), r = rimU(), y1 = M.v * T + (o.line - o.y) * k, U = who === 'hang' ? { x: r.x - r.w * 1.9, y: r.y, w: r.w * 2.9, h: y1 - r.y } : { x: r.x, y: r.y, w: r.w, h: y1 - r.y }; M0 = { ...M }; return { x: U.x, y: U.y / T, w: U.w, h: U.h / T }
}
let M0 = { ...M }, sat = null // M0：起笔时他在哪里；sat：后来把他挪到了哪里

/* 手指画的每一笔都记着：去看了别人、关掉这一页、过几天再来，都还在，也还能一笔一笔退。
   纸有好几张：空白的，每一位一张；照着照片画的，每样一张。换来换去都收着，只有「退一笔」和画完了才会没有 */
const rec = [], leaves = new Map(); let dirty = 0, again = null, replaying = false, jotT = 0
const leafOf = d => d.blank ? d.who + '|' : '|' + (d.id || 'own')
function pageOf(s) { // 现在这张纸：画了什么，旁边是哪张照片
  if (!P.blank && !P.id && !P.shot) try { P.shot = small(P.canvas, 1000).toDataURL('image/jpeg', 0.72) } catch {} const k = again || (rec.length ? [...rec] : null)
  return { who: P.blank ? P.leaf.slice(0, -1) : who, M: s === 'ask' && art?.old || M, id: P.id, blank: !!P.blank, loop: P.loop, box: P.sight?.box, shot: P.shot, ...(k ? { ink: k, PV } : {}) }
}
function shelve() { // 要换一张纸了：这一张先收好
  if (hosted && P) { const d = pageOf(); d.ink ? leaves.set(P.leaf, d) : leaves.delete(P.leaf); PV = null } pen?.clear(); rec.length = 0; again = null; dirty = 0; clearTimeout(jotT)
}
function unshelve() { P.leaf = leafOf({ ...P, who }); const d = leaves.get(P.leaf); leaves.delete(P.leaf); again = d?.ink || null; PV = d ? { ...d.PV, keep: 1 } : null } // 换上来的这一张，以前画过就接着
function leftover() { // 这一位画完了，他的草稿不要了。自己挑的时候，别的几位画到一半的还留着
  for (const [k, l] of leaves) if (!free || !l.blank || l.who === who) leaves.delete(k)
  const L = [...leaves.values()], d = L.pop(); d ? draft.set({ s: 'finger', kept: null, how: '', ...d, rec: L }) : draft.clear()
}
function note(s = 'finger') { // 记到这台设备里（shared/draft.js）。s：再进来的时候回到哪一步
  if (!P) return; const cur = pageOf(s), rest = [...leaves.values()], d = cur.ink || s !== 'finger' ? cur : rest.pop(); if (d) return draft.set({ s, kept, how: how0, ...d, rec: rest }) !== false; draft.clear(); return true // 记不下来（浏览器不让存）就给 false
}
function listen() { // 和笔看到的是同一些点
  let id = null; const at = e => { const r = paper.getBoundingClientRect(), k = paper.clientWidth / r.width; return [+((e.clientX - r.left) * k).toFixed(1), +((e.clientY - r.top) * k).toFixed(1), Math.round(e.timeStamp), +(e.pressure || 0).toFixed(2)] }
  paper.addEventListener('pointerdown', e => { if (replaying || id !== null || e.button > 0) return; id = e.pointerId; rec.push([at(e)]) }, true)
  paper.addEventListener('pointermove', e => { if (replaying || e.pointerId !== id) return; const s = rec[rec.length - 1], more = e.getCoalescedEvents?.(); for (const v of more?.length ? more : [e]) { const q = at(v), p = s[s.length - 1]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) >= 0.8) s.push(q) } }, true)
  for (const v of ['pointerup', 'pointercancel']) paper.addEventListener(v, e => { if (e.pointerId === id) id = null })
  addEventListener('pagehide', jotNow); document.addEventListener('visibilitychange', () => { if (document.hidden) jotNow() })
}
function jot(n) { if (replaying) return; rec.length = Math.min(rec.length, n); dirty = 1; clearTimeout(jotT); jotT = setTimeout(jotNow, 260) } // 每一笔以后，悄悄记下来
function jotNow() { clearTimeout(jotT); if (step === 'finger' && dirty && !saving) note() }
function replay() { // 把记下来的每一笔，再画一遍
  const L = again; again = null; replaying = true; pen.clear(); paper.setPointerCapture = () => {}; const r = paper.getBoundingClientRect(), k = paper.clientWidth / r.width
  const send = (type, [x, y, t, p]) => { const e = new PointerEvent(type, { pointerId: 77, pointerType: 'touch', isPrimary: true, clientX: r.left + x / k, clientY: r.top + y / k, pressure: p, bubbles: false, cancelable: true }); Object.defineProperty(e, 'timeStamp', { value: t }); e.getCoalescedEvents = () => []; paper.dispatchEvent(e) }
  try { for (const s of L) { send('pointerdown', s[0]); for (const q of s.slice(1)) send('pointermove', q); send('pointerup', s[s.length - 1]) } } finally { delete paper.setPointerCapture; replaying = false } rec.length = 0; rec.push(...L); PV.keep = 0; dirty = 1
}
async function resume(d) { // 又打开了：回到刚才那一步。手指画过的，直接看见那几笔
  if (!d.blank && !d.id && !d.shot) throw new Error('no photo'); let i = null; if (d.id) i = await load(PHOTOS[d.id].file); else if (!d.blank) { i = new Image(); i.src = d.shot; await i.decode() } if (i && !i.naturalWidth) throw new Error('no picture')
  kept = d.kept || null; how0 = d.how || ''; for (const l of d.rec || []) leaves.set(leafOf(l), l)
  if (d.blank) blank(); else { P = { id: d.id || null, noun: '它', ...(PHOTOS[d.id] || {}), loop: d.loop, sight: { box: d.box }, shot: d.shot, full: Promise.resolve() }; unshelve(); wear(canvasOf(i)) }
  M = d.M; if (!d.blank) { showCut(); photo.classList.add('dim', 'alone'); const me = P; P.job = study(P.canvas, P.loop, { shape: P.shape, drawMan }).then(r => { if (P === me && ['ask', 'draw', 'finger'].includes(step)) { take(r); if (step === 'draw') showTip() } }).catch(() => null) }
  if (d.ink?.length) { PV = { ...d.PV, keep: 1 }; again = d.ink } go(d.ink?.length && d.s !== 'ask' ? 'finger' : d.s)
}
async function mine() { // 主人自己画过的那位：原来的墨色，屁股在最下面的中间
  let w = await ownWork().catch(() => null); if (!w && redo) w = await work(redo).then(r => r?.own ? work(r.own) : null).catch(() => null); const b = w && (w.self || w.ink); if (!b) return false; const c = small(await fromPNG(b), 1100), g = c.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; y1 = y } if (x1 <= x0) return false
  const url = async k => URL.createObjectURL(await new Promise(r => k.toBlob(r, 'image/png'))), s = await url(c); OWN = { '': s, '.body': await url(solid(c)), '.dark': s }; GEO.own = { w: c.width, h: c.height, seat: [(x0 + x1) / 2 / c.width, y1 / c.height], parts: [] }; CROP.own = [0, 0, 1, 1]; FIGS.own = { name: '你画的那位', line: '它坐下了。', min: 5, src: {} }; return true
}
function solid(c) { // 围起来的地方填实，它才挡得住后面
  const k = Math.min(1, 320 / Math.max(c.width, c.height)), p = 6, W = Math.round(c.width * k) + 2 * p, H = Math.round(c.height * k) + 2 * p, t = document.createElement('canvas'); t.width = W; t.height = H; const g = t.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, p, p, W - 2 * p, H - 2 * p); const I = g.getImageData(0, 0, W, H), a = new Uint8Array(W * H), grow = (A, r, v) => { const O = A.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (A[y * W + x] === v) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1 && x + i >= 0 && x + i < W && y + j >= 0 && y + j < H) O[(y + j) * W + x + i] = v; return O }
  for (let j = 0; j < a.length; j++) a[j] = I.data[j * 4 + 3] > 40 ? 1 : 0; const f = grow(a, 4, 1), out = new Uint8Array(W * H), st = [0]; out[0] = 1; while (st.length) { const j = st.pop(), x = j % W, y = (j / W) | 0; for (const i of [x ? j - 1 : -1, x < W - 1 ? j + 1 : -1, y ? j - W : -1, y < H - 1 ? j + W : -1]) if (i >= 0 && !out[i] && !f[i]) { out[i] = 1; st.push(i) } }
  const o = grow(out, 2, 1); for (let j = 0; j < o.length; j++) { I.data[j * 4] = 244; I.data[j * 4 + 1] = 246; I.data[j * 4 + 2] = 243; I.data[j * 4 + 3] = o[j] ? 0 : 255 } g.putImageData(I, 0, 0); const r = document.createElement('canvas'); r.width = c.width; r.height = c.height; const x = r.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(t, p, p, W - 2 * p, H - 2 * p, 0, 0, r.width, r.height); return r
}
async function arrive() { // 谁来了
  app.classList.add('hosted'); $('#exit').textContent = '回到那条线'; const id = item.split('.')[0]; if (IT?.own) who = await mine().catch(() => false) ? 'own' : 'fish'; else if (GEO[id] && FIGS[id]) who = id; else if (free) { const d = draft.get()?.who; if (GEO[d] && FIGS[d]) who = d } $('#snap').textContent = SAY.shoot; $('#snap').onclick = () => { if (!saving && !twice()) shoot() }; $('#stay').onclick = () => { if (!twice()) stay() }; $('#stay').hidden = !!redo
}
async function enter() { // 直接到能下笔的那一屏。刚才画到一半、拍到一半，就接着；已经存好了，就回到那条线
  const d = draft.get(), was = savedHere(); if (d?.kept && d.kept !== was) d.kept = null; G = { ...home(), f: 1 };          // 草稿里记着的那一张，早就站在那条线上了（画完又添了几笔、按后退走的）：这次再画，是新的一张，不能把它换掉
  if (['ask', 'draw', 'finger'].includes(d?.s) && (d.kept || !was)) try { return await resume(d) } catch (e) { console.warn('resume', e?.message); again = null; kept = null; art = null; if (d.ink?.length) leaves.set(leafOf(d), d) } // 那张照片拿不到：笔画先收着，不丢
  if (was) { leave(was); return } blank(); go(redo ? 'ask' : 'draw')
}

/* 他的图还在路上：这一屏先摆出来，杯子照样能画。没有到，就说没有到，能再试一次 */
let fig = hosted ? 'wait' : 'here', figN = 0, entered = false
async function meet() {
  const n = ++figN, t = setTimeout(() => { if (n === figN && fig === 'wait') { fig = 'lost'; tellFig() } }, 12000); fig = 'wait'; tellFig()
  const ok = await dress(who, null, true); if (n !== figN) return; clearTimeout(t); fig = ok ? 'here' : 'lost'; tellFig()
}
function tellFig() {
  if (!entered) return; late.textContent = { wait: '图在路上。', lost: '图没有到，网断了吗？' }[fig] || ''; needNot(); foot(true); if (fig === 'here') { big = {}; seg = 0; for (const e of [$('#ba'), man]) move(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 420 }) } layout(true); put()
}
function meetAgain() { stop(); tries++; for (const u of [...shelfed.keys()]) if (/^img/.test(u)) shelfed.delete(u); for (const id in PHOTOS) { const i = PHOTOS[id].thumb; if (i && !i.naturalWidth) i.src = PHOTOS[id].file.replace('p-', 't-') + '?' + tries } meet() } // stop：卡住的那几张先不等了，不然新的排不上队

/* ---------- 开始 ---------- */
let rt = 0, sized = ''; new ResizeObserver(() => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { const now = W() + 'x' + H(); if (now === sized) return; sized = now; if (step === 'home') { const sat = G.sat; G = { ...G, ...home(), sat }; if (sat) G.y = H() - barH() + 1 } layout(); put() }) }).observe(app)
if (hosted) { if (MOUSE) $('#big').setAttribute('aria-label', '一段一段看他，滚轮放大'); addEventListener('resize', () => { Lfor = sized = ''; cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { sized = W() + 'x' + H(); layout(); put() }) }); keys({ close: closeSheet, undo: () => !sheetOn && undo1() }) }
zoom = zoomable($('#big'), $('#bigc'), { max: 5, tap: 2.6, ontap: nextSeg }); buildShelf(); const fonts = () => Promise.race([document.fonts?.load('600 30px cup').catch(() => {}), new Promise(r => setTimeout(r, 900))])
if (hosted) { app.classList.add('hosted'); app.style.background = `url(${sheetTile()}) 0 0 / 360px`; frame(); ground(1); await arrive(); await Promise.race([meet(), later(2500)]); await fonts(); await enter(); entered = true; if (fig !== 'here') tellFig() } else { await dress(who, null, true); await fonts(); go('home') } app.classList.add('ready')
window.cup = { get s() { return { step, who, M: { ...M }, G: { ...G }, R: { ...R }, base: { ...base }, ring: P?.sight?.ring, box: boxOf(), page: page(), kept, lost: !!lost, where: hosted && onPhoto() ? where() : null, strokes: rec.length, loop: P?.loop, seat: art?.seat, ready: art?.ready } }, use, go }
