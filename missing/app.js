import { SCENES, TOMORROW, REFS } from './data.js'
import { FIXES } from './fix.js'
import { takeDrawing } from '../shared/photo.js'
import { ballpoint } from '../shared/pen.js'
import { zoomable } from '../shared/zoom.js'
import { keepAwake } from '../shared/wake.js'
import { hosted, item, state, ownId, byFinger, redo, savedHere, keep, amend, leave, draft, get, list, fromPNG, fit as shrink, SAY, unsaved, keys, sit } from '../shared/room.js'
import { over } from '../shared/back.js'
import { sceneOf, mineScene, guestScene, loosen, compose, picture, standSrc, paper } from './host.js'

const $ = q => document.querySelector(q)
const screen_ = $('#screen'), cam = $('#cam'), shake = $('#shake'), back = $('#back'), front = $('#front'), inkEl = $('#ink'), swing = $('#swing')
const dot = $('#dot'), sayEl = $('#say'), acts = $('#acts'), tiny = $('#tiny'), sheet = $('#sheet'), book = $('#book'), finder = $('#finder')
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const desk = matchMedia('(hover: hover) and (pointer: fine)').matches
// 从那条线来的（hosted），或者回头看以前画的一张（?w=）
const Q = new URLSearchParams(location.search), SHOW = Q.get('w'), HOST = hosted || !!SHOW
const MINE = HOST ? [28, 54, 143] : [38, 66, 170]
const KEY = 'ddx-missing-'
const store = { get(k) { try { return localStorage.getItem(KEY + k) } catch { return null } }, set(k, v) { try { localStorage.setItem(KEY + k, v) } catch { } } }

// 左手右手，六个房间记成一样（ddx-hand）。没有 h 的只认自己记的
const hand = { get() { try { return HOST && localStorage.getItem('ddx-hand') || store.get('hand') } catch { return null } }, set(v) { store.set('hand', v); if (HOST) try { localStorage.setItem('ddx-hand', v) } catch { } } }
const S = { i: 0, sc: SCENES[0], mode: '', lefty: hand.get() === 'left', ink: null, tom: -1, been: [], seen: 0, placed: {}, savedInk: null, go: 0 }
let W = 0, H = 0, wide = false, U = 1, C = { X: 0, Y: 0, k: 1 }, fs = 22, resB = 138, pen = null, pad = $('#pad'), PV = null

// ---------- 小工具 ----------
let timers = []
const later = (ms, fn) => { const id = setTimeout(fn, calm ? Math.min(ms, 400) : ms); timers.push(id); return id }
const stopTimers = () => { timers.forEach(clearTimeout); timers = [] }
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n }
const anim = (n, frames, o) => n.animate(frames, calm ? { ...o, duration: 1, delay: 0 } : o)
const finger = desk ? '鼠标' : '手指'
const phoneWord = () => desk ? '电脑' : Math.min(W, H) >= 600 ? '平板' : '手机'

// 用右手的人，本子都在手机右边；用左手的都在左边。画不顺着来的，就左右翻过来
const flipOf = sc => (sc.exit === 'left' || sc.exit === 'right') && sc.exit !== (S.lefty ? 'left' : 'right')
const exitOf = sc => sc.exit === 'top' || !sc.exit ? 'top' : flipOf(sc) ? (sc.exit === 'right' ? 'left' : 'right') : sc.exit
const dirX = sc => flipOf(sc) ? -1 : 1

// ---------- 摆画 ----------
const place = (n, sc, r) => { n.style.left = `calc(var(--u) * ${r.x - sc.ex}px)`; n.style.top = `calc(var(--u) * ${r.y - sc.ey}px)`; n.style.width = `calc(var(--u) * ${r.w}px)`; n.style.height = `calc(var(--u) * ${r.h}px)`; return n }
const pic = (sc, r, cls) => { const im = new Image(); im.src = r.src; im.alt = ''; im.draggable = false; if (cls) im.className = cls; return place(im, sc, r) }
// 老线上的一小段，染成蓝的
function blue(sc, [x0, y0, x1, y1], cls) {
  const t = place(el('div', cls), sc, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }), i = el('i'), a = sc.art[0]
  i.style.left = `calc(var(--u) * ${a.x - x0}px)`; i.style.top = `calc(var(--u) * ${a.y - y0}px)`; i.style.width = `calc(var(--u) * ${a.w}px)`; i.style.height = `calc(var(--u) * ${a.h}px)`
  t.append(maskBox(i, a.src)); return t
}
const maskBox = (n, src) => { n.style.webkitMaskImage = n.style.maskImage = `url(${src})`; return n }

function build(sc) {
  back.replaceChildren(); front.replaceChildren()
  const f = flipOf(sc); back.classList.toggle('flip', f); front.classList.toggle('flip', f)
  const base = sc.under ? front : back
  for (const r of sc.rest || []) base.append(pic(sc, r, sc.swap ? 'rest swap' : 'rest'))
  for (const r of sc.wing || []) base.append(pic(sc, r))
  for (const r of sc.art) base.append(pic(sc, r))
  for (const r of sc.was || []) back.append(pic(sc, r, 'was'))
  if (sc.veil) base.append(HOST ? Object.assign(maskBox(place(el('i', 'veil'), sc, sc.veil), sc.veil.src)) : pic(sc, sc.veil, 'veil'))
  if (sc.tip) base.append(blue(sc, sc.tip, 'tip'))
  if (sc.run) base.append(blue(sc, sc.run, 'run'))
  if (sc.body) { const b = place(el('i'), sc, sc.body); b.style.background = 'var(--paper)'; b.style.webkitMaskSize = b.style.maskSize = '100% 100%'; front.append(maskBox(b, sc.body.src)) }
  for (const r of sc.front || []) front.append(pic(sc, r))
}
// 图到了没有。等不到就说等不到，绝不留一屏白
const have = new Map()
const one = src => { if (!have.has(src)) { const im = new Image(); im.src = src; const p = im.decode().then(() => { p.ok = true; return true }, () => { if (have.get(src) === p) have.delete(src); return false }); have.set(src, p) } return have.get(src) }
const need = sc => [...sc.art, ...(sc.front || []), ...(sc.body ? [sc.body] : [])].map(r => r.src)
const isHere = sc => need(sc).every(s => have.get(s) && have.get(s).ok)
const load = (sc, ms = 6000) => isHere(sc) ? Promise.resolve(true) : Promise.race([Promise.all(need(sc).map(one)).then(a => a.every(Boolean)), new Promise(r => setTimeout(() => r(false), ms))])
const preload = sc => { if (sc) { need(sc).forEach(one); for (const r of [...(sc.rest || []), ...(sc.was || [])]) new Image().src = r.src } }

function measure() {
  W = document.documentElement.clientWidth; H = document.documentElement.clientHeight; wide = W > H * 1.08
  const big = Math.min(W, H) >= 600
  HEAD = HOST && !wide ? W >= 700 ? 42 : 32 : 0; fs = Math.round(wide ? clamp(H * 0.042, 19, 34) : clamp(W * 0.06, 20, 36)); resB = wide ? 0 : big ? 176 : 138
  if (HOST) { const land = H < 480 && W >= 560; if (!wide && H < 700) resB = 104; fs = land ? 18 : W >= 700 ? 27 : W < 380 || H < 700 ? 19 : 21; FOOT = land ? 54 : 88; EDGE = W >= 700 ? 34 : W < 380 || H < 700 ? 22 : 26; document.documentElement.classList.toggle('wide', wide); const b = barNeed(); if (wide) FOOT = Math.max(FOOT, b + 10); else resB = Math.max(resB, b + 16) }        // 字和那条线那一页一样大
  document.documentElement.style.setProperty('--fs', fs + 'px'); if (!HOST) return
  const c = el('p', '', '<span>' + '画'.repeat(10) + '</span>'); c.id = 'say'; c.style.visibility = 'hidden'; document.body.append(c); const e = c.offsetWidth / 10 / (fs * 1.025); c.remove(); BIG = e > 1.03 ? e : 1
}
let BIG = 1                    // 主人把手机的字调大了：那句大字真的有多大（1 = 没调）
// 底下那一排要多高：字多了会变成两三行。用这一位画的时候那几个字先量一量，已经摆出来的也算
function barNeed() {
  const sc = S.sc, c = el('div', '', '<p></p><div></div><div></div>'), k = innerWidth + 'x' + innerHeight, tag = (t, q) => { const b = el('button', q ? 'q' : 'main', t); c.children[q ? 1 : 2].append(b) }; c.id = 'bar'; c.style.visibility = 'hidden'; c.children[0].textContent = sc.note || '拇指那么大，站在本子那条线上。'; for (const t of [SAY.byHand, '画歪了', see(sc)?.[0]]) if (t) tag(t, 1); tag('画好了')
  document.body.append(c); const h = c.offsetHeight, low = parseFloat(getComputedStyle(c).bottom) || 0; c.remove(); if (k !== barAt) { barAt = k; barMax = 0 } if (F.bar.classList.contains('on')) barMax = Math.max(barMax, F.bar.offsetHeight); return Math.max(h, barMax) + low
}
let barMax = 0, barAt = ''
let HEAD = 0, FOOT = 0, EDGE = 24                    // 左上角要放「回到那条线」，字往下让一点；FOOT 底下那排按钮有多高；EDGE 字离纸边多远
// 那句话放在他帽子旁边（牵铁链的）：旁边太窄，就放到他上面去
const nook = sc => sc.clear && (!HOST || Math.floor(((sc.ex - 985) * Math.min((W - 6) / (sc.exit === 'right' ? sc.ex - sc.focus[0] : sc.focus[2] - sc.ex), (H - HEAD - 18 - resB) / (sc.focus[3] - sc.focus[1])) - 14) / (fs * 1.025 * BIG)) >= (BIG > 1 ? 6 : 5))
const textH = () => fs * BIG * 1.62 * (BIG > 1.5 ? 3 : 2) + 30 + HEAD, under = () => HOST ? FOOT : H < 480 ? 40 : 60

// 画贴着屏幕边时的大小和位置：U 是“原书像素 → 屏幕像素”，相机 k = 1
function edgeView(sc) {
  const [x0, y0, x1, y1] = sc.focus, fw = x1 - x0, fh = y1 - y0, ex = exitOf(sc), d = dirX(sc)
  let u, X, Y
  if (sc.exit && ex !== 'top') {
    const reach = sc.exit === 'right' ? sc.ex - x0 : x1 - sc.ex
    if (wide) { const foot = HOST ? FOOT : H < 480 ? 40 : 58; const top = HOST && sc.corner ? 52 : 20; u = Math.min((H - top - foot) / fh, W * 0.62 / reach); Y = top + (H - top - foot - fh * u) / 2 + (sc.ey - y0) * u }
    else {
      const top = nook(sc) ? HOST ? HEAD + 18 : 10 : textH(); u = Math.min((W - 6) / reach, (H - top - resB) / fh)
      const spare = H - top - resB - fh * u; Y = H - resB - spare * (nook(sc) ? 0.35 : 0.3) - (y1 - sc.ey) * u
    }
    X = ex === 'right' ? W : 0
  } else {
    const z = sc.size || 0.94
    if (wide) { u = Math.min((H - (HOST ? FOOT : 66)) / fh, W * 0.5 * z / fw); X = W * 0.66 - ((x0 + x1) / 2 - sc.ex) * u }
    else { u = Math.min(W * z / fw, (H - resB - textH() - 26) / fh); let m = W / 2; if (HOST && sc.broad) { const c = b => { const r = b.getBoundingClientRect(), p = parseFloat(getComputedStyle(b).paddingLeft) || 0; return [r.left + p, r.right - p] }, l = c(F.back)[1], r = c(F.who)[0], gap = r - l - 16, w = Math.max(W * 0.3, Math.min(W - (W >= 700 ? 340 : W < 380 ? 196 : 212), gap)); u = Math.min(u, w / fw); if (gap >= W * 0.2 && (m - fw * u / 2 < l || m + fw * u / 2 > r)) m = (l + r) / 2 } X = m - ((x0 + x1) / 2 - sc.ex) * u }
    Y = 0
  }
  return { u, X, Y, k: 1 }
}
// 手指画的时候：镜头顺着线往外走，老画慢慢出画，只剩一点边，其余全是主人的纸
function fingerView(sc) {
  const [x0, , x1] = sc.focus, ex = exitOf(sc), e = edgeView(sc)
  if (ex === 'top') {
    const mid = ((x0 + x1) / 2 - sc.ex) * U
    if (wide) return { X: W * 0.52 - mid * 0.6, Y: H * 0.66, k: Math.min(1, W * 0.44 / ((x1 - x0) * U)) }
    return { X: sc.land.join === 'lead' ? (e.X + W / 2) / 2 : W / 2 - mid, Y: H * 0.68, k: 1 }
  }
  const part = wide ? Math.min(0.34, sc.show * U / W) : 0.42, k = clamp(W * part / (sc.show * U), 0.82, 1)
  return { X: ex === 'right' ? W * part : W * (1 - part), Y: e.Y, k }
}
// 放进去以后：老画和蓝色的东西一起看全
function wholeView(sc, b, more) {
  const d = dirX(sc), [x0, y0, x1, y1] = sc.focus
  const xs = [(x0 - sc.ex) * d, (x1 - sc.ex) * d], u0 = { l: Math.min(...xs), r: Math.max(...xs), t: y0 - sc.ey, b: y1 - sc.ey }
  if (b) { u0.l = Math.min(u0.l, b.l); u0.r = Math.max(u0.r, b.r); u0.t = Math.min(u0.t, b.t); u0.b = Math.max(u0.b, b.b) }
  if (more) for (const r of more) { const a = [(r.x - sc.ex) * d, (r.x + r.w - sc.ex) * d]; u0.l = Math.min(u0.l, ...a); u0.r = Math.max(u0.r, ...a); u0.t = Math.min(u0.t, r.y - sc.ey); u0.b = Math.max(u0.b, r.y + r.h - sc.ey) }
  const left = colSide() === 'left', edge = left ? colX() + colW() : colX(), R = wide ? { l: left ? edge + 32 : 24, r: left ? W - 24 : edge - 32, t: HOST ? H < 480 ? 26 : 56 : 22, b: H - under() } : { l: 10, r: W - 10, t: textH() + 4, b: H - resB - 12 }
  const k = Math.min(1, (R.r - R.l) / ((u0.r - u0.l) * U), (R.b - R.t) / ((u0.b - u0.t) * U)), h = (u0.b - u0.t) * U * k, cy = wide ? (R.t + R.b) / 2 : clamp(H * 0.46, R.t + h / 2, R.b - h / 2)
  return { X: (R.l + R.r) / 2 - (u0.l + u0.r) / 2 * U * k, Y: cy - (u0.t + u0.b) / 2 * U * k, k }
}
const colSide = () => exitOf(S.sc) === 'left' ? 'right' : 'left'
const colW = () => Math.max(fs * 10.6, W * 0.25)
const colX = () => colSide() === 'left' ? HOST ? EDGE : W * 0.05 : W - colW() - W * 0.02
const colLeft = () => colX() + 'px'
function setCam(v, move) { C = v; cam.className = move ? 'move ' + (move === true ? '' : move) : ''; cam.style.transform = `translate(${v.X}px,${v.Y}px) scale(${v.k})` }
function setU(u) { U = u; cam.style.setProperty('--u', u) }

// ---------- 一句话、几个字的按钮 ----------
let sayId = 0
function wrap(t, max) { // 先在标点处断开；放不下就把字缩小一点，也不从词中间断。文字里的 | 是人工标的断点，放得下时不起作用
  const hint = t.indexOf('|'); t = t.replace('|', '')
  let n = Math.floor(max / (fs * 1.025 * BIG)); sayEl.style.fontSize = ''; if (t.length <= n) return [t]
  if (hint > 0 && hint <= n && t.length - hint <= n + 1) return [t.slice(0, hint), t.slice(hint)]
  const cut = [...t].map((c, i) => '，。？'.includes(c) && i < t.length - 1 ? i + 1 : 0).filter(Boolean).sort((a, b) => Math.max(a, t.length - a) - Math.max(b, t.length - b))[0]
  if (cut) { const need = Math.max(cut, t.length - cut) - 0.45, z = max / (need * 1.025 * BIG); if (z >= Math.max(17, fs * 0.72)) { if (z < fs) sayEl.style.fontSize = z.toFixed(1) + 'px'; return [t.slice(0, cut), t.slice(cut)] } }
  const at = [...t].map((c, i) => '，。？'.includes(c) && i < t.length - 1 ? i + 1 : 0).filter(Boolean).sort((a, b) => Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2))[0]
  if (at && at <= n + 1 && t.length - at <= n + 1) return [t.slice(0, at), t.slice(at)]
  if (HOST) return (t.match(/[^，。？]+[，。？]?/g) || [t]).flatMap(c => { const q = Math.ceil(c.length / n), m = Math.ceil(c.length / q); return Array.from({ length: q }, (_, i) => c.slice(i * m, i * m + m)) })       // 很窄的屏幕：先在标点断，还长就分成差不多长的几行
  const m = Math.min(n, Math.ceil(t.length / 2) + 1), out = []; for (let i = 0; i < t.length; i += m) out.push(t.slice(i, i + m)); return out
}
function sayBox() {
  const sc = S.sc, st = { left: 'auto', right: 'auto', top: 'auto', bottom: 'auto' }; let max
  if (wide) {
    const free = S.mode === 'table' ? W * 0.345 : S.mode === 'landed' || S.mode === 'tom' ? colW() + 12 : Math.max(W * 0.3, W - Math.abs(sc.exit === 'top' || !sc.exit ? W * 0.62 : (sc.focus[2] - sc.focus[0]) * U) - W * 0.1)
    if (S.mode === 'finger') { st.left = exitOf(sc) === 'right' ? C.X + W * 0.05 + 'px' : '5vw'; st.top = HOST ? Math.max(H * 0.07, 60) + 'px' : '7vh'; max = exitOf(sc) === 'top' ? W * 0.3 : W * 0.5 }
    else { st.left = colLeft(); st.bottom = H * 0.52 + 'px'; max = colSide() === 'left' ? Math.min(free, W * 0.42) : W - parseFloat(st.left) - 12 }
  } else if (S.mode === 'table' || S.mode === 'finger' || S.mode === 'landed' || S.mode === 'tom') { st.left = EDGE + 'px'; st.top = Math.max(20, Math.min(H * 0.035, 60)) + HEAD + 'px'; max = W - 2 * EDGE + 4 }
  else if (exitOf(sc) === 'top') { st.left = EDGE + 'px'; st.top = Math.max(HOST ? HEAD + 18 : 0, (sc.focus[3] - sc.ey) * U + 24) + 'px'; max = W - 2 * EDGE + 4 }
  else {
    const top = C.Y + (sc.focus[1] - sc.ey) * U
    if (nook(sc)) { const hat = (sc.ex - 985) * U; st.top = Math.max(14, top + 6) + 'px'; if (exitOf(sc) === 'right') st.left = W - hat + 'px'; else st.right = W - hat + 'px'; max = hat - (HOST ? 14 : 21) }
    else { st.left = EDGE + 'px'; st.top = Math.max(18 + HEAD, top - textH() + 4 - Math.max(0, (top - textH()) * 0.12)) + 'px'; max = W - 2 * EDGE + 4 }
  }
  return { st, max }
}
function putSay(t) {
  const { st, max } = sayBox(); Object.assign(sayEl.style, st); const lines = wrap(t, max)
  sayEl.replaceChildren(...lines.map(x => { const s = el('span'); s.textContent = x; return s }))
  if (!wide && lines.length === 1 && !nook(S.sc) && S.mode === 'open' && exitOf(S.sc) !== 'top') sayEl.style.top = parseFloat(sayEl.style.top) + fs * 0.9 + 'px'
}
let said = ''
function say(t) {
  const id = ++sayId; said = t; sayEl.classList.remove('on'); if (!t) return
  setTimeout(() => { if (id !== sayId) return; putSay(t); sayEl.getBoundingClientRect(); sayEl.classList.add('on') }, sayEl.textContent && !calm ? 300 : 20)
}
const actsAt = () => S.mode === 'draw' && !wide && exitOf(S.sc) === 'left' ? { left: 'auto', right: '24px', top: 'auto', bottom: (Math.min(W, H) >= 600 ? 62 : 46) + 'px' } : wide ? { left: colLeft(), top: H * 0.52 + 'px', bottom: 'auto' } : { left: '24px', top: 'auto', bottom: (Math.min(W, H) >= 600 ? 62 : 46) + 'px' }
function setActs(list) { // [{t, f, go, note, row}]
  if (HOST) return list ? 0 : bar(null)
  acts.classList.remove('on'); if (!list) return
  acts.replaceChildren(); let row = null
  for (const a of list) {
    if (a.note) { acts.append(el('div', 'note', a.note)); continue }
    const b = el('button', a.go ? 'go' : a.small ? 'small' : 'next'); b.type = 'button'; b.textContent = a.t; b.onclick = a.f
    if (a.row) { if (!row) { row = el('div', 'row'); acts.append(row) } row.append(b) } else { row = null; acts.append(b) }
  }
  acts.style.right = ''; Object.assign(acts.style, actsAt()); acts.getBoundingClientRect(); acts.classList.add('on')
}
// side：都靠到离纸远的那一边，免得手掌碰到
function setTiny(list, side = '') { if (HOST) return; tiny.className = side; if (!list) return; tiny.replaceChildren(...list.filter(Boolean)); tiny.getBoundingClientRect(); tiny.classList.add('on') }
const tb = (t, f, cls) => { const b = el('button', cls); b.type = 'button'; b.textContent = t; b.onclick = f; return b }
const exitBtn = () => tb('回去', () => { parent !== window ? parent.postMessage({ type: 'ddx-exit' }, '*') : location.href = '../' })
const whoBtn = () => S.sc.own === 'mine' ? null : tb('谁画的', openSource)
const handBtn = () => exitOf(S.sc) === 'top' ? null : tb(S.lefty ? '我用右手' : '我用左手', turnSide)

// ---------- 从那条线来的：和那条线同一个框 ----------
// 左上「回到那条线」，右上「谁画的」，左下安静的几个，右下那一个要紧的。样子抄 home/style.css
const F = HOST ? { back: $('#home') || el('button', 'top', '回到那条线'), who: el('button', 'top', '谁画的'), bar: el('div', '', '<p></p><div></div><div></div>') } : null
if (F) {
  F.back.id = 'home'; F.who.id = 'who'; F.bar.id = 'bar'; if (!F.back.isConnected) document.body.prepend(F.back); document.body.append(F.who, F.bar); paper(devicePixelRatio || 1).then(u => { if (u) document.body.style.setProperty('--tile', `url(${u})`) })
  for (const [b, f] of [[F.back, () => goHome()], [F.who, () => openSource()]]) { let palm = 0; b.type = 'button'; b.onpointerdown = e => { palm = e.pointerType === 'touch' && Math.max(e.width, e.height) > 72 }; firm(b, e => { if (e.detail && palm) return; f() }) }       // 本子在手机上面的时候，手掌会压到这里：大的一片不算点
}
// 刚画完一笔马上点，浏览器有时会吞掉那一下：手指抬起来等不到点击，就自己补上。每按一次只算一次
function firm(b, f) {
  let t = 0, did = false; b.addEventListener('pointerdown', () => { did = false }); b.onclick = e => { clearTimeout(t); if (did && e.detail) { did = false; return } f(e) }
  b.addEventListener('pointerup', e => { if (S.mode !== 'finger' || e.pointerType === 'mouse') return; const r = b.getBoundingClientRect(); if (e.clientX > r.left - 8 && e.clientX < r.right + 8 && e.clientY > r.top - 8 && e.clientY < r.bottom + 8) t = setTimeout(() => { did = true; if (S.mode === 'finger' && b.isConnected) f(e) }, 260) })
}
let barKey = '', barF = [], barT = 0, barGone = 0
// quiet、main：[字, 做什么] 或者一个现成的按钮；note：一直留着的一行小字
function bar(quiet, main = [], note = '') {
  const [p, l, r] = F.bar.children; if (!quiet) { F.bar.classList.remove('on'); barKey = ''; return }
  const all = [...quiet, null, ...main].filter((x, i) => x || i === quiet.length), key = all.map(x => x ? x.textContent || x[0] : '|').join() + note; barF = all.map(x => x && x[1]); F.who.hidden = S.sc.own === 'mine'; if (S.mode !== 'landed') F.bar.classList.remove('pair'); F.bar.classList.toggle('strip', S.mode === 'finger' && exitOf(S.sc) === 'top'); if (key === barKey) return
  barKey = key; barT = performance.now() + 320; l.replaceChildren(); r.replaceChildren(); let side = l       // 刚换过的一小会儿不收点击：连点两下，第二下不会按到新按钮
  all.forEach((x, i) => { if (!x) { side = r; return } const b = x.nodeType ? x : el('button', '', x[0]); b.type = 'button'; b.classList.add(side === l ? 'q' : 'main'); if (!x.nodeType) firm(b, e => { if (e.detail && performance.now() < barT) return; barF[i]() }); side.append(b) })
  p.textContent = note; F.bar.classList.toggle('near', !!note && note === SAY.shootHow); Object.assign(p.style, wide ? { left: colLeft(), top: H * 0.52 + 10 + 'px' } : { left: '', top: '' }); F.bar.getBoundingClientRect(); F.bar.classList.add('on'); fitBar()
}
// 这一排比留给它的地方高（字放大了、屏幕很窄）：画让开一点
function fitBar() { const n = F.bar.offsetHeight + (parseFloat(getComputedStyle(F.bar).bottom) || 0); if (['draw', 'table', 'landed', 'open'].includes(S.mode) && n + (wide ? 6 : 10) > (wide ? FOOT : resB)) { cancelAnimationFrame(rz); rz = requestAnimationFrame(relayout) } }

// ---------- 第一眼 ----------
async function openScene(i, first, sorry) {
  stopTimers(); leaveTable(); keepAwake(false); S.i = i; const sc = S.sc = HOST ? sceneOf(SCENES[i].id).sc : SCENES[i], me = ++S.go; S.mode = 'open'; S.tom = -1; clearInk(); if (HOST && !SHOW && !S.kept && sc.iid !== item) sit(sc.iid)
  say(''); setActs(null); setTiny(null); screen_.className = ''; document.body.dataset.scene = sc.id
  measure(); shake.style.opacity = 0; build(sc); const v = edgeView(sc); setU(v.u); setCam(v)
  if (!isHere(sc)) { // 图还在路上：先给一条出路
    later(HOST ? 2500 : 1500, () => { setTiny([exitBtn()]); say('图在路上。') })
    const ok = await load(sc, 12000); if (S.go !== me) return; stopTimers(); say('')
    if (!ok) { S.mode = 'wait'; say('图没有到，网断了吗？'); const f = () => openScene(i, first); if (HOST) return bar([], [['再试一次', f]]); setTiny([exitBtn()]); setActs([{ t: '再试一次', go: 1, f }]); return }
    setTiny(null)
  }
  shake.style.opacity = 1; const ex = exitOf(sc), from = first ? 0 : ex === 'top' ? [0, -40] : [ex === 'right' ? 56 : -56, 0]
  anim(shake, [{ opacity: 0, transform: from ? `translate(${from[0]}px,${from[1]}px)` : 'none' }, { opacity: 1, transform: 'none' }], { duration: first ? 500 : 620, easing: 'cubic-bezier(.2,.6,.2,1)' })
  let t = first ? 900 : 500
  if (sorry) { say(sorry); t += 1900 }
  if (sc.reveal && !calm) { // 线从他手里一直走到屏幕边，然后没了
    const [x0, y0, x1, y1] = sc.reveal, c = place(el('i', 'cover'), sc, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }); back.append(c)
    const a = c.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(101%)' }], { duration: 1500, delay: first ? 550 : 350, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' }); a.onfinish = () => c.remove(); t = Math.max(t, first ? 2700 : 2000)
  }
  later(t, () => say(sc.open[0])); later(t + (first ? 2100 : 1900), () => say(sc.open[1])); later(t + (first ? 2900 : 2300), openReady)
  S.seen++; later(1200, () => preload(SCENES[(i + 1) % SCENES.length]))
}
function openReady() {
  stopTimers(); const sc = S.sc; if (said !== sc.open[1]) say(sc.open[1])
  if (HOST) return bar([['换一位', nextOne], [SAY.byHand, () => toFinger()]], [['画这个', toPaper]])
  if (S.seen <= 1) setActs([{ t: '拿出本子和笔', go: 1, f: toPaper }, { t: `手边没有？先用${finger}试`, f: toFinger }])
  else setActs([{ t: '画这个', go: 1, f: toPaper }, { t: `用${finger}画`, f: toFinger, row: 1 }, { t: '下一位', f: nextOne, row: 1 }])
  setTiny([exitBtn(), S.savedInk && S.seen <= 1 ? tb('上次那个呢', () => { S.ink = S.savedInk; toTomorrow(firstTom(), true) }) : null, whoBtn()])
}
// 新的画到了，旧的才走。等 6 秒还不来，就先看一张已经在手里的
async function nextOne() {
  const me = ++S.go, n = SCENES.length, to = (S.i + 1) % n, slow = setTimeout(() => { if (S.go === me) say('下一位在路上。') }, isHere(SCENES[to]) ? 1e6 : 500)
  const spare = isHere(SCENES[to]) ? 0 : setTimeout(() => { for (const j of [1, 2]) preload(SCENES[(to + j) % n]) }, 1800)
  const ok = await load(SCENES[to]); clearTimeout(slow); clearTimeout(spare); if (S.go !== me) return
  if (ok) return slideOut(() => openScene(to))
  for (let j = 1; j < n; j++) { const c = (to + j) % n; if (c !== S.i && isHere(SCENES[c])) return slideOut(() => openScene(c, false, '那张还没到，先看这一位。')) }
  say('网有点慢，等一下再点。')
}
function slideOut(fn) {
  stopTimers(); say(''); setActs(null); setTiny(null); keepAwake(false); const inTable = document.body.dataset.table; leaveTable()
  setTimeout(() => { const a = anim(shake, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${-Math.min(W * 0.5, 420) / C.k}px)`, opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }); a.onfinish = () => { a.cancel(); shake.style.opacity = 0; fn() } }, inTable && !calm ? 650 : 0)
}
function turnSide() {
  S.lefty = !S.lefty; hand.set(S.lefty ? 'left' : 'right'); stopTimers(); say(''); setActs(null); setTiny(null)
  const a = anim(shake, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' })
  a.onfinish = () => { build(S.sc); const v = edgeView(S.sc); setU(v.u); setCam(v); a.cancel(); anim(shake, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); toPlace() }
}

// ---------- 放好：屏幕自己缩小，让人看见线怎么走到纸上 ----------
const line = sc => sc.land && sc.land.join === 'lead'
function tableGeom(sc, kind) {
  const ex = exitOf(sc), gap = 9, left = colSide() === 'left'
  const R = wide ? { l: left ? W * 0.4 : W * 0.05, r: left ? W * 0.95 : W * 0.6, t: 36, b: H - (HOST ? Math.max(40, FOOT - 6 + (kind === 'shot' && SAY.shootHow ? 28 : 0)) : 40) } : { l: 18, r: W - 18, t: textH() + 14, b: H - resB - 20 }
  const rw = R.r - R.l, rh = R.b - R.t; let pw, ph, bw, bh, px, py, bx, by
  if (ex === 'top') {
    pw = Math.min(rw / 1.4, rh / 1.75 * W / H); if (wide) pw = Math.min(pw, rh * 0.52 * W / H, rw * 0.7); ph = pw * H / W; bw = wide ? pw * 1.06 : pw * 1.4; bh = Math.min(rh - ph - gap, ph * (wide ? 0.85 : 0.72)); const top = R.t + (rh - ph - gap - bh) / 2
    px = R.l + (rw - pw) / 2; py = top + bh + gap; bx = R.l + (rw - bw) / 2; by = top
  } else {
    const q = wide ? 0.72 : 1.02; pw = Math.min((rw - gap) / (1 + q), rh * W / H); ph = pw * H / W; bw = pw * q; bh = Math.min(rh, wide ? ph * 1.04 : ph * 0.84); const x0 = R.l + (rw - pw - bw - gap) / 2, right = ex === 'right'
    px = right ? x0 : x0 + bw + gap; bx = right ? x0 + pw + gap : x0; py = R.t + (rh - ph) / 2; by = py + (ph - bh) / 2
    const e = py + C.Y * pw / W; by = clamp(by, e - bh * 0.8, e - bh * 0.3)
  }
  return { s: pw / W, px, py, pw, ph, bx, by, bw, bh, ex, gap }
}
function enterTable(kind) {
  const sc = S.sc, g = tableGeom(sc, kind); S.mode = 'table'
  screen_.style.setProperty('--bz', (HOST ? Math.max(4, Math.min(g.pw, g.ph) * 0.032) : Math.max(5, g.pw * 0.032)) / g.s + 'px'); screen_.style.setProperty('--br', Math.min(26, g.pw * 0.12) / g.s + 'px')
  screen_.classList.add('move'); screen_.style.transform = `translate(${g.px}px,${g.py}px) scale(${g.s})`; document.body.dataset.table = kind
  Object.assign(book.style, { left: g.bx + 'px', top: g.by + 'px', width: g.bw + 'px', height: g.bh + 'px' })
  if (HOST) { const l = g.ex === 'right' ? 5 : 10, r = g.ex === 'left' ? 5 : 10, b = g.ex === 'top' ? 5 : 10; Object.assign(finder.style, { left: g.bx - l + 'px', top: g.by - 10 + 'px', width: g.bw + l + r + 'px', height: g.bh + 10 + b + 'px' }) }       // 只框本子：手机拍不到自己
  else Object.assign(finder.style, { left: Math.min(g.px, g.bx) - 10 + 'px', top: Math.min(g.py, g.by) - 10 + 'px', width: Math.max(g.px + g.pw, g.bx + g.bw) - Math.min(g.px, g.bx) + 20 + 'px', height: Math.max(g.py + g.ph, g.by + g.bh) - Math.min(g.py, g.by) + 20 + 'px' })
  drawBook(sc, g, kind); if (S.held) pasteHeld()
}
function leaveTable() {
  if (!document.body.dataset.table) return
  delete document.body.dataset.table; screen_.classList.add('move'); screen_.style.transform = 'none'
}
function drawBook(sc, g, kind) {
  const { bw, bh, gap, ex } = g, e = g.py + C.Y * g.s - g.by, x0 = g.px + C.X * g.s - g.bx, m = ex === 'left' ? -1 : 1, edge = ex === 'left' ? bw : 0; let d = '', q
  if (ex === 'top') { d = line(sc) ? `M${x0} ${bh + gap} C${x0} ${bh * 0.86} ${x0 - bw * 0.13} ${bh * 0.8} ${x0 - bw * 0.03} ${bh * 0.62}` : ''; q = line(sc) ? [x0 + 1, bh * 0.36, 1.2] : [x0, bh * 0.6, 1.9] }
  else {
    const X = v => edge + m * v * bw, Y = v => e + v * bh
    d = line(sc) ? `M${edge - m * gap} ${e} C${X(0.1)} ${Y(-0.05)} ${X(0.2)} ${Y(0.12)} ${X(0.36)} ${Y(0.04)} S${X(0.48)} ${Y(-0.2)} ${X(0.61)} ${Y(-0.13)}` : ''; q = line(sc) ? [X(0.755), Y(-0.24), 1.15] : [X(0.42), Y(-0.1), 1.9]
  }
  book.innerHTML = '<div class="holes"></div><svg></svg><svg class="pen" viewBox="0 0 78 78"><g transform="rotate(38)" stroke="#181716" stroke-width="1.5" stroke-linejoin="round" fill="#fff"><path style="stroke:#181716;stroke-width:1.5;fill:#fff" d="M0 0L-4.2-11V-62H4.2V-11Z"/><path style="stroke:#181716;stroke-width:1.5" d="M-4.2-11H4.2M4.2-60H7.6V-40"/><path style="stroke:none;fill:' + (HOST ? '#1c368f' : '#2642aa') + '" d="M0 0L-1.5-4H1.5Z"/></g></svg>'
  const h = book.querySelector('.holes'); Object.assign(h.style, ex === 'top' ? { left: '10px', right: '10px', top: '5px', height: '12px' } : ex === 'right' ? { right: '5px', top: '10px', bottom: '10px', width: '12px' } : { left: '5px', top: '10px', bottom: '10px', width: '12px' })
  const svg = book.querySelector('svg'), pn = book.querySelector('.pen'), NS = 'http://www.w3.org/2000/svg', P = []
  const [qx, qy, z] = q, strokes = [d, `M${qx - 9 * z} ${qy - 9 * z} C${qx - 10 * z} ${qy - 24 * z} ${qx + 12 * z} ${qy - 25 * z} ${qx + 10 * z} ${qy - 10 * z} C${qx + 9 * z} ${qy - 1 * z} ${qx - z} ${qy - 3 * z} ${qx} ${qy + 8 * z}`, `M${qx} ${qy + 16 * z} l.6 .6`].filter(Boolean)
  const tmp = document.createElementNS(NS, 'path'); svg.append(tmp); let t = 950; const track = []
  for (const s of strokes) {
    tmp.setAttribute('d', s); const L = tmp.getTotalLength(), n = Math.max(1, Math.round(L / 9)); let a = tmp.getPointAtLength(0); track.push([t, a.x, a.y])
    for (let i = 1; i <= n; i++) { const b = tmp.getPointAtLength(L * i / n), c = tmp.getPointAtLength(L * (i - 0.5) / n), p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M${a.x} ${a.y}Q${2 * c.x - (a.x + b.x) / 2} ${2 * c.y - (a.y + b.y) / 2} ${b.x} ${b.y}`); svg.append(p); if (kind === 'show') { anim(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 40, delay: t, fill: 'backwards' }) } t += 34; track.push([t, b.x, b.y]); a = b }
    t += 240
  }
  tmp.remove()
  if (HOST) { const y = Math.min(bh - 7, Math.max(bh * 0.88, qy + 16 * z + 9)), b = document.createElementNS(NS, 'path'); b.setAttribute('d', `M0 ${y} C${bw * 0.22} ${y - 3} ${bw * 0.4} ${y + 2.5} ${bw * 0.6} ${y - 0.5} S${bw * 0.9} ${y - 2} ${bw} ${y + 1}`); svg.prepend(b) } // 本子上那条线
  if (kind === 'show' && !calm) { const T = t + 200, T0 = 760; anim(pn, [{ offset: 0, opacity: 0, transform: `translate(${track[0][1] + 16}px,${track[0][2] - 14}px)` }, ...track.map(([a, x, y]) => ({ offset: (a - T0) / (T - T0), opacity: 1, transform: `translate(${x}px,${y}px)` })), { offset: 1, opacity: 0, transform: `translate(${track.at(-1)[1] + 20}px,${track.at(-1)[2] - 24}px)` }], { duration: T - T0, delay: T0 }) }
}
// 从那条线来的：每一边只看一次手机怎么放，点过「放好了」以后直接画
const taught = () => +(store.get('laid-' + exitOf(S.sc)) || 0) >= 1
const toPaper = () => HOST && (S.sc.own === 'guest' || taught()) ? toDraw() : toPlace()
function toPlace() {
  S.go++; stopTimers(); say(''); setActs(null); setTiny(null); keepAwake(true); enterTable('show'); const ex = exitOf(S.sc), w = phoneWord()
  later(500, () => say(desk ? (ex === 'top' ? '把本子放在屏幕旁边。' : '把本子放在屏幕旁边。') : `把${w}平放在本子${{ right: '左边', left: '右边', top: '和你中间' }[ex]}。`))
  if (HOST) return later(S.placed[ex] ? 700 : 1500, () => bar([ex === 'top' ? null : [S.lefty ? '我用右手' : '我用左手', turnSide], item ? null : ['先不画', () => { bar(null); leaveTable(); S.mode = 'open'; say(''); later(700, openReady) }]], [['放好了', () => { S.placed[ex] = 1; store.set('laid-' + ex, 1); toDraw() }]], S.sc.note || '画拇指那么大。'))
  later(S.placed[ex] ? 700 : 1500, () => { setActs([{ t: '放好了', go: 1, f: () => { S.placed[ex] = 1; toDraw() } }, { note: '大约 5 分钟，画拇指那么大。' }]); setTiny([tb('先不画', () => { leaveTable(); S.mode = 'open'; later(700, openReady) }), handBtn()]) })
}

// ---------- 画：屏幕不动，不熄 ----------
function toDraw() {
  stopTimers(); const was = document.body.dataset.table; leaveTable(); S.mode = 'draw'; keepAwake(true); setActs(null); setTiny(null); say(''); const sc = S.sc, ex = exitOf(sc)
  const first = desk && line(sc) ? { right: `从纸的左边开始，接着画这根${sc.rod || '线'}。`, left: `从纸的右边开始，接着画这根${sc.rod || '线'}。`, top: '从纸的下边开始，往上接着画。' }[ex] : sc.draw[0]
  if (HOST) return hostDraw(sc, ex, first, was)
  later(was ? 1000 : 350, () => { say(first); glint(sc, breathe) })
  later(was ? 5000 : 4200, () => say(sc.draw[1]))
  later(was ? 1700 : 1000, () => { const l = [tb('画好了', toDone, 'ok'), tb('画歪了', openFix), tb('想看看别人画的', openRefs)], far = ex === 'top' ? !S.lefty : ex === 'right'; setTiny(far ? l : l.reverse(), far ? 'l' : 'r') })
}
// 从那条线来的：一句一句说完，最后停在一个现成的答案上。来捣乱的，不给答案
const says = (sc, first) => { const free = state === 'play' || !sc.idea; return sc.own || sc.twist && !free ? [sc.twist, first, ...(free ? [] : [sc.idea])] : [first, sc.twist || sc.draw[1], ...(free ? [] : [sc.idea])] }
const see = sc => sc.look || !sc.idea ? [state !== 'play' && sc.look || '看看别人画的', openRefs] : null
function hostDraw(sc, ex, first, was) {
  const t0 = was ? 1000 : 350, L = says(sc, first)
  later(t0, () => glint(sc, breathe)); L.forEach((t, i) => later(t0 + i * 3500, () => say(t)))
  later(was ? 1700 : 900, () => bar([[SAY.byHand, () => toFinger()], ['画歪了', openFix], see(sc), item ? null : ['换一位', nextOne]], [['画好了', toDone]], sc.note || '拇指那么大，站在本子那条线上。'))
}
function breathe() { const t = document.querySelector('.tip'); if (t) anim(t, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 3400, easing: 'ease-in-out' }) }
// 一小截蓝色顺着老线跑，一直跑出屏幕边
function glint(sc, then) {
  const n = document.querySelector('.run'); if (!n || calm) return then && then()
  const i = n.firstChild, up = exitOf(sc) === 'top', [x0, y0, x1, y1] = sc.run, L = (up ? y1 - y0 : x1 - x0) * U, w = up ? 0.45 : 0.24, o = { duration: up ? 700 : 1250, easing: 'cubic-bezier(.4,0,.75,.75)', fill: 'both' }
  if (up) n.style.height = `calc(var(--u) * ${(y1 - y0) * w}px)`; else n.style.width = `calc(var(--u) * ${(x1 - x0) * w}px)`
  const A = up ? L : -L * w, B = up ? -L * w : L, T = v => up ? `translateY(${v}px)` : `translateX(${v}px)`
  n.style.opacity = 1; n.animate([{ transform: T(A) }, { transform: T(B) }], o); i.animate([{ transform: T(-A) }, { transform: T(-B) }], o).onfinish = () => { n.style.opacity = 0; for (const e of [n, i]) e.getAnimations().forEach(a => a.cancel()); then && then() }
}

function toDone() {
  if (HOST && !S.kept) sit(S.sc.iid, true)
  stopTimers(); setTiny(null); setActs(null); keepAwake(true); say(''); enterTable('shot')
  if (HOST) { later(700, () => say(redo ? '把本子上那张拍下来。' : '看一眼，它们连起来了。')); later(1300, doneBar); return }
  later(700, () => say('看一眼，它们已经是一幅画。'))
  later(1500, () => { setActs([{ t: '拍下本子，放进画里', go: 1, f: shoot }, { t: '不拍，下一位', f: nextOne }, ...(H > 700 || wide ? [{ note: '有第二台手机，就把两样一起拍。' }] : [])]); setTiny([tb('再画一会儿', toDraw), whoBtn()]) })
}
// 两样一样大。补拍的已经在本子里了，只剩拍
const doneBar = () => redo ? bar([], [[SAY.shoot, shoot]], SAY.shootHow) : bar([['还没画完', () => { jot(); toDraw() }]], [[SAY.shoot, shoot], ['就留在本子里', stay]], SAY.shootHow)
async function shoot() {
  if (HOST) { if (S.busy || S.saving) return; S.busy = 1; setTimeout(() => { S.busy = 0 }, 800); if (!S.kept) jot('shot') }
  let r; try { r = await takeDrawing({ hint: '把画挪进框里，纸边留在外面', stay: HOST && !S.kept && !redo, from: line(S.sc) ? { right: 'left', left: 'right', top: 'bottom' }[exitOf(S.sc)] : '' }) } catch { r = { error: 'x' } }
  if (!r) return; if (r.stay) return stay()
  if (r.error || !r.canvas) { say(HOST ? SAY.badPhoto : '这张照片打不开，换一张试试。'); return }
  if (HOST) { if (S.left) return; S.held = { canvas: r.canvas, photo: r.photo }; return saveHeld() }
  stopTimers(); setActs(null); setTiny(null); say(''); const sc = S.sc; setInk(r.canvas, 1, null); S.mode = 'landing'; leaveTable()
  if (line(sc)) setCam(fingerView(sc), true)           // 屏幕长回来的同时，镜头顺着线走到空白的地方
  later(line(sc) ? 1150 : 500, () => land('photo'))
}

// ---------- 手指画 ----------
function freshPad(v, was) { // 每次一张新纸。纸的大小固定，转屏时整张等比缩放，画不会被拉扁。was：以前画过的笔画，照样画回来
  const c = el('canvas'); c.id = 'pad'; c.style.width = W + 'px'; c.style.height = H + 'px'; pad.replaceWith(c); pad = c; PV = { X: v.X, Y: v.Y, q: U * v.k, W, H }; rec = []; let cur = null, re = false
  pen = ballpoint(pad, { color: MINE, width: clamp(U * v.k * 8, 1.8, 3), onstart() { if (re) return; say(''); dot.getAnimations().forEach(a => a.cancel()); if (!tiny.classList.contains('on')) fingerTiny() }, onend(n) { cur = null; if (re) return; rec.length = Math.min(rec.length, n); fingerTiny(); if (HOST) { clearTimeout(jotT); jotT = setTimeout(jot, 260) } } })
  if (!HOST) return
  // 每一笔的点也记一份（和笔认的是同样的点）：刷新以后照样一笔一笔画回来，还能退一笔
  const at = e => { const r = pad.getBoundingClientRect(), k = PV.W / r.width; return [+((e.clientX - r.left) * k).toFixed(2), +((e.clientY - r.top) * k).toFixed(2), Math.round(e.timeStamp), +e.pressure.toFixed(2)] }
  pad.addEventListener('pointerdown', e => { if (re || cur || e.button > 0) return; cur = [at(e)]; cur.id = e.pointerId; rec.push(cur) })
  pad.addEventListener('pointermove', e => { if (re || !cur || e.pointerId !== cur.id) return; const m = e.getCoalescedEvents?.(); for (const q of m?.length ? m : [e]) { const p = at(q), o = cur[cur.length - 1]; if (Math.hypot(p[0] - o[0], p[1] - o[1]) >= 0.8) cur.push(p) } })
  if (was) { const z = PV.q / was.PV.q, m = 'left right'.includes(was.side || 0) && exitOf(S.sc) !== 'top' && was.side !== exitOf(S.sc) ? -1 : 1; rec = was.rec.map(s => s.map(([x, y, t, p]) => [+(v.X + (x - was.PV.X) * z * m).toFixed(2), +(v.Y + (y - was.PV.Y) * z).toFixed(2), t, p])); re = true; replay(rec); re = false }       // 屏幕换了大小、换了左右手，就跟着线头一起变
}
let rec = []
// 把记下的点再走一遍，笔就照原来的快慢画出同一笔
function replay(L) {
  const r = pad.getBoundingClientRect(); pad.setPointerCapture = () => { }
  const go = (type, [x, y, t, p]) => { const e = new PointerEvent(type, { clientX: r.left + x, clientY: r.top + y, pointerId: 77, pressure: p, pointerType: 'touch', isPrimary: true, bubbles: false, cancelable: true }); Object.defineProperty(e, 'timeStamp', { value: t }); pad.dispatchEvent(e) }
  for (const s of L) { go('pointerdown', s[0]); for (const q of s.slice(1)) go('pointermove', q); go('pointerup', s[s.length - 1]) } delete pad.setPointerCapture
}
function dotAt(v) { dot.style.transform = `translate(${v.X}px,${v.Y}px)` }
function toFinger(was) {                     // was：刷新以前画到一半的笔画。没给，就看看这一位有没有收着的
  S.go++; stopTimers(); leaveTable(); say(''); setActs(null); setTiny(null); clearInk(); S.failed = null; const more = was?.rec?.length ? was : HOST && sheets.get(S.sc.iid) || null; S.mode = 'finger'; screen_.classList.add('finger'); const sc = S.sc, v = fingerView(sc); setCam(v, more ? 0 : 'pan'); freshPad(v, more); dotAt(v); S.tipped = false; pad.style.pointerEvents = 'none'; later(600, () => { pad.style.pointerEvents = '' }) // 连点两下，不要在纸上留下墨点
  if (more) { keepAwake(true); later(300, () => { fingerTiny(); say('接着画。') }); return }
  if (HOST) keepAwake(true); later(250, () => glint(sc))
  later(1150, () => { say(line(sc) ? `用${finger}，` + sc.draw[0].slice(sc.draw[0].indexOf('接着')) : `用${finger}，` + ({ hat: '把它画在帽口上。', hold: '画在帽子旁边。', guest: '给它画一个伴。' }[sc.id] || '画在他面前。')); if (line(sc)) dot.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.12 }, { opacity: 1 }, { opacity: 0.12 }, { opacity: 1 }, { opacity: 1 }], { duration: 4600, fill: 'forwards', easing: 'ease-in-out' }) })
  later(1450, fingerTiny); if (HOST && says(sc, '').length > 2) later(5600, () => { if (pen && pen.empty) say(sc.idea) })
}
function fingerTiny() {
  if (S.mode !== 'finger') return; const none = !pen || pen.empty
  if (HOST) return bar([['退一笔', undo1], [SAY.paper, offFinger], ...(S.failed && !none ? [['存成图片', () => download(inkNow().canvas)]] : [['画歪了', openFix], see(S.sc)])], [['画好了', fingerDone]])       // 一直是这几个，画第一笔的时候什么都不挪
  setTinyQuiet([none ? tb('先不画', backOpen) : tb('退一笔', () => pen.undo()), tb('画歪了', openFix), tb('想看看别人画的', openRefs), tb('画好了', fingerDone, none ? 'ok gone' : 'ok')])
}
const undo1 = () => S.mode === 'finger' && !!pen && !pen.empty && (pen.undo(), true)
// 用纸笔画：笔画收着，再点「用手指画」就回来
function offFinger() { jot(); stopTimers(); say(''); dot.getAnimations().forEach(x => x.cancel()); S.mode = 'draw'; screen_.classList.remove('finger'); setCam(edgeView(S.sc), 'pan'); toPaper() }
function backOpen() { stopTimers(); dot.getAnimations().forEach(x => x.cancel()); screen_.classList.remove('finger'); say(''); setTiny(null); S.mode = 'open'; setCam(edgeView(S.sc), 'pan'); later(1100, openReady) }
function setTinyQuiet(l) { if (tiny.classList.contains('on') && tiny.children.length === l.length) { if ([...tiny.children].some((c, i) => c.textContent !== l[i].textContent || c.className !== l[i].className)) tiny.replaceChildren(...l); return } setTiny(l, exitOf(S.sc) === 'top' ? 'strip' : '') }
async function fingerDone() {
  if (HOST) return hostFinger()
  if (!pen || pen.empty) return; stopTimers(); setTiny(null); say(''); S.mode = 'landing'; dot.getAnimations().forEach(x => x.cancel()); const r = pen.ink({ trim: true, scale: 3 })
  setInk(r.canvas, 1 / (3 * PV.q), { x: (r.x - PV.X) / PV.q, y: (r.y - PV.Y) / PV.q }); pen.clear(); screen_.classList.remove('finger'); land('finger')
}

// ---------- 主人的墨 ----------
function clearInk() { S.ink = null; S.drag = null; swing.replaceChildren(); inkEl.style.transform = ''; inkEl.style.opacity = ''; screen_.classList.remove('landed', 'peek') }
// s：一个画布像素等于多少“原书像素”；at：左上角在哪里（相对出口，原书像素）
function setInk(canvas, s, at) {
  const k = { canvas, cw: canvas.width, ch: canvas.height, s, r: 0, jx: canvas.width / 2, jy: canvas.height, x: 0, y: 0, at }
  k.body = bodyOf(canvas); S.ink = k
}
function mountInk() {
  const k = S.ink; swing.replaceChildren()
  for (const c of [k.body, k.canvas]) { c.style.cssText = `left:${-k.jx}px;top:${-k.jy}px;width:${k.cw}px;height:${k.ch}px`; swing.append(c) }
}
const inkT = k => `translate(${k.x * U}px,${k.y * U}px) rotate(${k.r}rad) scale(${k.s * U})`
const paintInk = () => { inkEl.style.transform = inkT(S.ink) }
function alphaOf(canvas, max = 260) {
  const q = Math.min(1, max / Math.max(canvas.width, canvas.height)), w = Math.max(1, Math.round(canvas.width * q)), h = Math.max(1, Math.round(canvas.height * q)), c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(canvas, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]
  return { a, w, h, q }
}
// 连在一起的一笔一笔
function parts(a, w, h, th) {
  const lab = new Int32Array(w * h), L = [null], st = []
  for (let s = 0; s < a.length; s++) {
    if (a[s] < th || lab[s]) continue; const c = { n: 0, k: 0, l: w, r: 0, t: h, b: 0, m: 0 }, id = L.length; L.push(c); lab[s] = id; st.push(s)
    while (st.length) { const j = st.pop(), x = j % w, y = (j / w) | 0; c.n += a[j] / 255; c.k++; if (a[j] > c.m) c.m = a[j]; if (x < c.l) c.l = x; if (x > c.r) c.r = x; if (y < c.t) c.t = y; if (y > c.b) c.b = y; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const k = yy * w + xx; if (!lab[k] && a[k] >= th) { lab[k] = id; st.push(k) } } }
  }
  return { lab, L }
}
// 围起来的地方填成纸白，这样后面的老线不会穿过它
function bodyOf(canvas) {
  const { a, w, h } = alphaOf(canvas), W2 = w + 4, H2 = h + 4, wall = new Uint8Array(W2 * H2)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x] > 36) for (let dy = 0; dy <= 2; dy++) for (let dx = 0; dx <= 2; dx++) wall[(y + 1 + dy) * W2 + x + 1 + dx] = 1
  const out = new Uint8Array(W2 * H2), st = [0]; out[0] = 1
  while (st.length) { const j = st.pop(), x = j % W2, y = (j / W2) | 0; for (const [xx, yy] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { if (xx < 0 || yy < 0 || xx >= W2 || yy >= H2) continue; const k = yy * W2 + xx; if (!out[k] && !wall[k]) { out[k] = 1; st.push(k) } } }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = (y + 2) * W2 + x + 2, i = (y * w + x) * 4; im.data[i] = HOST ? 244 : 253; im.data[i + 1] = HOST ? 246 : 253; im.data[i + 2] = HOST ? 243 : 251; im.data[i + 3] = out[j] || wall[j] && (out[j + 1] || out[j - 1] || out[j + W2] || out[j - W2]) ? 0 : 255 }
  g.putImageData(im, 0, 0); return c
}
// 线头在哪里：离老画最近的那一笔
function joinOf(k, sc) {
  const { a, w, h, q } = alphaOf(k.canvas, 400), ex = exitOf(sc); let best = null
  const px = (x, y) => a[y * w + x] > 90
  if (sc.land.join === 'lead' && !k.at) { // 旁边写的日期、名字不是线头：只认够长的一笔
    const { lab, L } = parts(a, w, h, 60), long = L.map(c => c && Math.max(c.r - c.l, c.b - c.t) >= Math.max(w, h) * 0.13); if (long.some(Boolean)) for (let i = 0; i < a.length; i++) if (!long[lab[i]]) a[i] = 0
  }
  if (sc.land.join === 'lead') {
    if (k.at) { let bd = 1e18; const ox = -k.at.x / k.s * q, oy = -k.at.y / k.s * q; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px(x, y)) { const d = (x - ox) ** 2 + (y - oy) ** 2; if (d < bd) { bd = d; best = [x, y] } } }
    else if (ex === 'top') { for (let y = h - 1; y >= 0 && !best; y--) { let s = 0, n = 0; for (let x = 0; x < w; x++) if (px(x, y)) { s += x; n++ } if (n) best = [s / n, y] } }
    else { const R = ex === 'right'; for (let i = 0; i < w && !best; i++) { const x = R ? i : w - 1 - i; let s = 0, n = 0; for (let y = 0; y < h; y++) if (px(x, y)) { s += y; n++ } if (n) best = [x, s / n] } }
  } else best = foot(a, w, h)
  return best ? { x: best[0] / q, y: best[1] / q } : { x: k.cw / 2, y: k.ch }
}
function foot(a, w, h) { let y1 = h - 1; for (; y1 > 0; y1--) { let any = false; for (let x = 0; x < w; x++) if (a[y1 * w + x] > 90) { any = true; break } if (any) break } let l = w, r = 0; for (let y = 0; y <= y1; y++) for (let x = 0; x < w; x++) if (a[y * w + x] > 90) { if (x < l) l = x; if (x > r) r = x } return [(l + r) / 2, y1] }
const inkBox = k => ({ l: k.x - k.jx * k.s, r: k.x + (k.cw - k.jx) * k.s, t: k.y - k.jy * k.s, b: k.y + (k.ch - k.jy) * k.s })

// ---------- 最妙的一刻：蓝色的东西落进老画 ----------
const PULL = 1750, PULLE = 'cubic-bezier(.55,.02,.18,1)'
function move(from, to, o) { const a = anim(inkEl, [{ transform: inkT(from) }, { transform: inkT(to) }], { fill: 'forwards', ...o }); return new Promise(r => { a.onfinish = () => { Object.assign(S.ink || {}, to); if (S.ink) paintInk(); a.cancel(); r() } }) }
// 落在哪里、多大：先算好，才好先存下来，再演动画
function plan(how) {
  const sc = S.sc, k = S.ink, d = dirX(sc), j = joinOf(k, sc), L = sc.land
  k.jx = j.x; k.jy = j.y; S.mode = 'landing'
  const fit = Math.min((wide ? L.w : L.narrow || L.w) / k.cw, L.h / k.ch), end = { x: (L.x - sc.ex) * d, y: L.y - sc.ey, r: 0, s: how === 'photo' ? fit : clamp(k.s, fit * 0.5, fit * 1.12) }
  if (HOST && L.join === 'lead' && exitOf(sc) !== 'top' && k.ch - j.y > 4) { // 牵着的那位也要站在同一条地上：线头以下有多长，就缩放到刚好着地
    const G = sc.box[1] + sc.box[3] - sc.ey, g = G / (k.ch - j.y); end.s = sc.iid === 'thread.2' ? Math.max(fit * 0.35, Math.min(end.s, g * 1.75)) : how === 'photo' ? clamp(g, fit * 0.5, fit * 1.35) : Math.max(fit * 0.35, Math.min(end.s, g)) }
  const at = k.at && { x: k.at.x + j.x * k.s, y: k.at.y + j.y * k.s, s: k.s, r: 0 }
  if (at && L.slack) { const a = end.x + d * L.slack, b = end.x - d * L.slack * 0.35; end.x = clamp(at.x, Math.min(a, b), Math.max(a, b)) }       // 画在哪里，就差不多落在哪里
  k.r0 = 0; k.s0 = k.sr = end.s; S.end = end; return { at, end }
}
function land(how) {
  const sc = S.sc, k = S.ink, d = dirX(sc), lead = line(sc), ex = exitOf(sc), me = ++S.go, same = () => S.go === me && S.ink === k, { at, end } = plan(how)
  if (HOST) skippable(() => { S.go++; for (const n of [inkEl, swing, shake]) n.getAnimations().forEach(a => a.cancel()); leaveTable(); Object.assign(k, end); mountInk(); paintInk(); inkEl.style.opacity = ''; S.mode = 'landed'; screen_.classList.add('landed', 'settled'); setCam(view, 'quick'); say(sc.after); hostLanded() })
  const view = wholeView(sc, inkBox({ ...k, ...end })), pull = () => { screen_.classList.add('landed'); setCam(view, 'pull') }
  const down = () => { if (!same()) return; S.mode = 'landed'; settle(1); screen_.classList.add('settled'); later(HOST ? 450 : 750, () => say(sc.after)); later(HOST ? 850 : 1600, landedReady) }
  if (at && lead) { // 线早就接上了：先被轻轻一拉，镜头才退回去，看见牵着它的是谁
    Object.assign(k, at); mountInk(); paintInk(); inkEl.style.opacity = ''; settle(0.3)
    later(420, () => { if (!same()) return; pull(); move(at, end, { duration: PULL, easing: PULLE }).then(down) })
  } else if (lead) { // 照片：主人的线从老线的线头里一点一点长出来，然后镜头退回去
    Object.assign(k, end); mountInk(); paintInk(); inkEl.style.opacity = ''; const c = el('i', 'cover'); c.style.cssText = `left:${-k.jx - 6}px;top:${-k.jy - 6}px;width:${k.cw + 12}px;height:${k.ch + 12}px`; swing.append(c)
    const away = ex === 'top' ? 'translateY(-101%)' : `translateX(${ex === 'right' ? 101 : -101}%)`, a = anim(c, [{ transform: 'none' }, { transform: away }], { duration: HOST ? 1050 : 1500, easing: 'cubic-bezier(.4,.05,.4,1)', fill: 'forwards' })
    a.onfinish = () => { c.remove(); if (same()) settle(0.3); later(HOST ? 380 : 520, () => { if (!same()) return; pull(); later(PULL, down) }) }
  } else {
    const px = 1 / U / view.k, from = { x: end.x, y: end.y - (at ? clamp((end.y - at.y) * 0.5, 34 * px, 120 * px) : Math.min(H * 0.34 * px, 1500)), s: end.s * (at ? 1 : 1.12), r: at ? 0 : -0.16 }
    Object.assign(k, at || from); mountInk(); paintInk(); if (at) inkEl.style.opacity = ''; else inkEl.style.opacity = 0; pull()
    if (at) move(at, from, { duration: PULL, easing: PULLE })     // 跟着镜头一起退，停在它该站的地方上面
    later(at ? PULL + 20 : 1300, () => {
      if (!same()) return; const up = { ...from, y: from.y - 16 * px, r: -0.05 * d }
      if (!at) { inkEl.style.opacity = ''; anim(inkEl, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 }) }
      const a = anim(inkEl, at ? [{ transform: inkT(from), easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: inkT(up), offset: 0.42, easing: 'cubic-bezier(.55,0,.95,.55)' }, { transform: inkT(end) }] : [{ transform: inkT(from) }, { transform: inkT(end) }], { duration: at ? 460 : 520, easing: at ? 'linear' : 'cubic-bezier(.45,0,.85,.6)', fill: 'forwards' })
      a.onfinish = () => { if (same()) { Object.assign(k, end); paintInk() } a.cancel(); down() }
    })
  }
  saveInk(k)
}
function settle(power) {
  const sc = S.sc, side = sc.land && line(sc) && exitOf(sc) !== 'top', A = (side ? 7.5 : 6) * power * (dirX(sc) || 1)
  anim(swing, [0, 1, -0.62, 0.3, -0.1, 0].map((v, i) => ({ transform: `rotate(${v * A}deg)`, offset: [0, 0.16, 0.42, 0.66, 0.85, 1][i], easing: 'ease-in-out' })), { duration: power < 0.5 ? 520 : 780 })
  if (power === 1) { anim(shake, [{ transform: 'none' }, { transform: `translateY(${3.2 / C.k}px)` }, { transform: `translateY(${-1.1 / C.k}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); try { navigator.vibrate && (!HOST || navigator.userActivation?.hasBeenActive) && navigator.vibrate(9) } catch { } }
}
function landedReady() {
  if (HOST) return hostLanded()
  setActs([{ t: '假装到了明天', go: 1, f: () => toTomorrow(firstTom(), true) }, { t: '下一位', f: nextOne }])
  const was = S.sc.was ? tb(S.sc.wasLabel, null) : null, hint = el('em', '', desk ? '可以拖，滚轮放大' : '可以拖，可以捏'); if (was) peekable(was, v => { peek(v); was.classList.toggle('pressing', v) })
  setTiny([was, hint, whoBtn()]); later(4500, () => { if (hint.isConnected) hint.replaceWith(exitBtn()) })
}
// 按住：蓝色的先让开，原来的那位站回来；它要是伸到屏幕外面，镜头再退一点
function peek(on) {
  const sc = S.sc; if (!screen_.classList.contains('settled')) return; screen_.classList.toggle('peek', on)
  if (on) { S.view = S.view || C; const w = sc.wasAt, v = wholeView(sc, inkBox({ ...S.ink, ...S.end }), w ? [{ x: w[0], y: w[1], w: w[2], h: w[3] }] : sc.was); if (v.k < C.k * 0.985) setCam(v, 'quick') } else if (S.view) { if (C !== S.view) setCam(S.view, 'quick'); S.view = null }
}
function peekable(b, f) { b.onpointerdown = e => { e.preventDefault(); f(true); const up = () => { f(false); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('blur', up) }; addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up) }; b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) f(true) }; b.onkeyup = () => f(false); b.oncontextmenu = e => e.preventDefault() }

// 落下以后：一指拖，双指缩放和转；鼠标滚轮缩放，按住 Shift 转
const pts = new Map(); let last = null
const mid = () => { const a = [...pts.values()]; return a.length > 1 ? { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y), a: Math.atan2(a[1].y - a[0].y, a[1].x - a[0].x) } : { ...a[0], d: 0, a: 0 } }
const canGrab = () => (S.mode === 'landed' || S.mode === 'tom') && S.ink
function near(e) { const b = inkBox(S.ink), q = U * C.k, m = 34; return e.clientX > C.X + b.l * q - m && e.clientX < C.X + b.r * q + m && e.clientY > C.Y + b.t * q - m && e.clientY < C.Y + b.b * q + m }
const pinned = () => S.mode === 'landed' && line(S.sc)      // 线头接着老线：只能绕着线头摆、变大变小
screen_.addEventListener('pointerdown', e => {
  if (HOST && S.mode === 'finger' && S.tipped && e.target !== pad) return say('转回来，接着画。')       // 转了屏，画在缩小的纸外面：再说一次，不要没反应
  if (S.mode === 'open' && !(HOST ? F.bar : acts).classList.contains('on') && isHere(S.sc)) { openReady(); return }
  if (!canGrab() || !pts.size && !near(e) && e.pointerType === 'mouse') return
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); S.grab = S.grab || near(e); screen_.setPointerCapture(e.pointerId); last = mid(); S.moved = false; for (const n of [inkEl, swing]) n.getAnimations().forEach(a => { if (!(a instanceof CSSTransition)) a.cancel() })
})
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a))
screen_.addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId) || !canGrab()) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const n = mid(), k = S.ink, q = U * C.k, ax = C.X + k.x * q, ay = C.Y + k.y * q
  if (n.d && last.d) { const z = clamp(k.s * n.d / last.d, k.s0 * 0.25, k.s0 * 5) / k.s, da = wrapA(n.a - last.a); k.s *= z; k.r += da; k.r0 = k.r; k.sr = k.s; S.sized = S.adjusted = true; if (!pinned()) { const dx = ax - last.x, dy = ay - last.y, c = Math.cos(da), s = Math.sin(da); k.x = (n.x + (dx * c - dy * s) * z - C.X) / q; k.y = (n.y + (dx * s + dy * c) * z - C.Y) / q } S.moved = true }
  else if (S.grab && pinned()) { const d0 = Math.hypot(last.x - ax, last.y - ay), d1 = Math.hypot(n.x - ax, n.y - ay); if (d0 > 14 && d1 > 14) { k.r += wrapA(Math.atan2(n.y - ay, n.x - ax) - Math.atan2(last.y - ay, last.x - ax)); k.s = clamp(k.s * d1 / d0, k.sr * 0.82, k.sr * 1.22); S.moved = true } }
  else if (S.grab) { S.adjusted = true; k.x += (n.x - last.x) / q; k.y += (n.y - last.y) / q; if (Math.hypot(n.x - last.x, n.y - last.y) > 1) S.moved = true }
  last = n; paintInk()
})
function letGo() {
  const k = S.ink, q = U * C.k
  if (pinned()) { // 摆回去，晃两下
    const off = k.r - k.r0, big = k.s - k.sr, F = [1, -0.5, 0.27, -0.12, 0.04, 0].map((v, i) => ({ transform: inkT({ ...k, r: k.r0 + off * v, s: k.sr + big * v * v }), offset: [0, 0.28, 0.52, 0.73, 0.89, 1][i], easing: 'ease-in-out' }))
    k.r = k.r0; k.s = k.sr; paintInk(); if (S.sized) { S.sized = false; S.end = { x: k.x, y: k.y, s: k.s, r: k.r }; setCam(wholeView(S.sc, inkBox(k)), true) } // 变大变小以后，镜头让一让，别让它出去
    if (Math.abs(off) < 0.01) return settle(0.4); anim(inkEl, F, { duration: 1150 }); return
  }
  const b = inkBox(k), cx = C.X + (b.l + b.r) / 2 * q, cy = C.Y + (b.t + b.b) / 2 * q, dx = clamp(cx, 26, W - 26) - cx, dy = clamp(cy, 26, H - 26) - cy
  if (dx || dy) { const to = { x: k.x + dx / q, y: k.y + dy / q, s: k.s, r: k.r }; move({ ...k }, to, { duration: 420, easing: 'cubic-bezier(.2,.7,.3,1)' }).then(() => settle(0.4)) } else settle(0.4)  // 跑出去一半以上，就自己回来
}
const lift = e => { if (!pts.delete(e.pointerId)) return; if (pts.size) last = mid(); else { if (S.moved && canGrab()) letGo(); S.grab = false } }
screen_.addEventListener('pointerup', lift); screen_.addEventListener('pointercancel', lift)
screen_.addEventListener('wheel', e => { if (!canGrab()) return; e.preventDefault(); const k = S.ink; if (e.shiftKey) k.r0 = k.r += (e.deltaY || e.deltaX) * 0.002; else k.s = clamp(k.s * Math.exp(-e.deltaY * 0.0012), k.s0 * 0.25, k.s0 * 5); k.sr = k.s; S.adjusted = true; paintInk() }, { passive: false })

// ---------- 从那条线来，画好了交回去 ----------
// 动画演到一半，点一下屏幕就直接走完
function skippable(f) { if (!S.skip) S.skipAt = performance.now() + 500; S.skip = f }
if (HOST) addEventListener('pointerdown', e => { if (!S.skip || performance.now() < S.skipAt || e.target.closest?.('button,#sheet,.pk')) return; const f = S.skip; S.skip = null; e.stopPropagation(); stopTimers(); f() }, true)

async function goHome() {
  if (S.left) return
  if (S.held && !S.saving && !S.sure) { S.sure = true; say('画还没存上。再点一次就走。'); return }
  S.left = 1
  if (S.saving) { say('存好就走。'); if (await Promise.race([S.saving, new Promise(r => setTimeout(r, 8000))]) === false) { S.left = 0; return } }        // 正在存：等它。没存上就不走
  if (!SHOW) if (S.kept) leftover(); else if (!jot() && !S.sure) { S.sure = true; S.left = 0; say('画还没放上去。再点一次就走。'); return }       // 手指画到一半就走的，墨留着，回来接着画；连记都记不下，才先说一声。回头看的，不碰草稿
  stopTimers(); keepAwake(false)
  const box = oldBox(); if (S.kept && S.adjusted && S.ink && canGrab()) try { const c = await compose(S.sc, S.ink, dirX(S.sc)); await amend(S.kept, { thing: c.canvas, inkAt: c.inkAt, oldAt: c.oldAt, foot: c.foot, extra: extraOf() }) } catch (e) { console.warn('amend', e?.message) }
  if (S.sc && !isHere(S.sc)) stop(); leave(SHOW && !Q.has('new') ? undefined : S.kept || undefined, box)       // stop：图还卡着，先不等了，不然走不掉
}
// 老画那位（stand/ 那张图）现在在屏幕上哪里。那条线从这里接着演，他就不会跳
function oldBox() {
  const sc = S.sc; if (!sc?.box || document.body.dataset.table) return null; const [x, y, w, h] = sc.box, d = dirX(sc), m = new DOMMatrix(getComputedStyle(cam).transform), q = U * m.a, b = { x: m.e + Math.min((x - sc.ex) * d, (x + w - sc.ex) * d) * q, y: m.f + (y - sc.ey) * q, w: w * q, h: h * q }
  return b.x + b.w > 0 && b.x < W && b.y + b.h > 0 && b.y < H ? b : null
}
addEventListener('pageshow', e => { if (e.persisted) S.left = 0 })
const extraOf = () => { const k = S.ink && { ...S.ink, ...(S.adjusted ? {} : S.end) }; return { lefty: S.lefty, t: S.sc.t ?? null, own: S.own || null, put: k ? { x: k.x, y: k.y, s: k.s, r: k.r || 0, jx: k.jx, jy: k.jy, cw: k.cw } : null } }

// 先存，再演。存上了是 true，没存上是 false：没存上就留在这一屏，画不收走
function record(how, photo) { const p = write(how, photo); S.saving = p; p.then(() => { if (S.saving === p) S.saving = null }); return p }
async function write(how, photo) {
  const sc = S.sc, k = S.ink; S.adjusted = false
  try {
    if (k) plan(how); const c = await compose(sc, k && { ...k, ...S.end }, dirX(sc)), ex = exitOf(sc)
    const self = k ? loosen(k.canvas, { x: k.jx, y: k.jy }, line(sc) && sc.id !== 'tree' ? ex : '') : null
    const o = { how, ink: k && k.canvas, thing: c.canvas, self, inkAt: c.inkAt, oldAt: c.oldAt, foot: c.foot, say: k ? sc.after : sc.none, photo: photo || null, extra: extraOf() }
    if (S.kept) { try { await amend(S.kept, o) } catch (e) { if (!photo) throw e; await amend(S.kept, { ...o, photo: null }) } }         // 再拍一张：画和照片一起换。照片放不下就不留照片，不留旧的那张
    else { S.kept = await keep({ way: 'missing', item: sc.iid, ...o }); if (sc.own === 'guest' && !redo) store.set('guest', (sc.t + 1) % TOMORROW.length) }
    S.how = how; if (!SHOW) leftover(); const q = new URLSearchParams(location.search); q.delete('re'); q.set('h', 1); q.set('w', S.kept); q.set('new', 1); history.replaceState(null, '', '?' + q) // 这时候重新打开，看到的是画好的样子，不用再画一次
    return true
  } catch (e) { console.warn('keep', e?.message); S.not = unsaved(e); return false }
}
// 主人的画，存成一张图片：垫一层纸色，在哪里都看得清
function download(c) {
  const m = Math.round(Math.max(c.width, c.height) * 0.06), o = document.createElement('canvas'), g = o.getContext('2d'); o.width = c.width + 2 * m; o.height = c.height + 2 * m; g.fillStyle = '#f4f6f3'; g.fillRect(0, 0, o.width, o.height); g.drawImage(c, m, m)
  o.toBlob(b => { if (!b) return; const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = '我的画.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000) }, 'image/png')
}

// 照片：拍来的先拿在手里（S.held），存上了才放进画里
async function saveHeld() {
  const h = S.held; if (!h || S.saving) return; const was = { ink: S.ink, end: S.end, adjusted: S.adjusted, mode: S.mode }, sc = S.sc
  S.skip = null; S.go++; stopTimers(); bar(null); say(''); setInk(h.canvas, 1, null); S.mode = 'landing'
  if (!await record('photo', h.photo)) { S.ink = was.ink; S.end = was.end; S.adjusted = was.adjusted; S.mode = was.mode; S.sure = false; if (document.body.dataset.table) pasteHeld(); say(S.not); bar([[SAY.reshoot, shoot], ['存成图片', () => download(h.canvas)]], [['再存一次', saveHeld]]); return }
  S.held = null; if (S.left) return; screen_.classList.remove('landed', 'settled', 'peek'); swing.replaceChildren(); S.view = null; leaveTable()
  if (line(sc)) setCam(fingerView(sc), true)           // 屏幕长回来的同时，镜头顺着线走到空白的地方
  skippable(() => { land('photo'); const f = S.skip; S.skip = null; f() }); later(line(sc) ? 800 : 500, () => land('photo'))
}
function pasteHeld() { const c = document.createElement('canvas'), s = S.held.canvas; c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); book.querySelector('.held')?.remove(); c.className = 'held'; book.classList.add('has'); book.append(c) }       // 还没存上的，先贴在小本子上，看得见没有丢

// 手指画的墨。s 一个画布像素等于多少“原书像素”，at 左上角在哪里（相对出口）
const inkNow = () => { if (!pen || pen.empty) return null; const i = pen.ink({ trim: true, scale: 3 }); return { canvas: i.canvas, s: 1 / (3 * PV.q), at: { x: (i.x - PV.X) / PV.q, y: (i.y - PV.Y) / PV.q } } }
// 走到哪一步，记一下：刷新、相机回来，都从这里接着
const whereAmI = () => ({ id: S.sc.iid, lefty: S.lefty, own: S.own || '', t: S.sc.t ?? null }); let jotT = 0
// 手指画的笔画，每一位一张：去用纸笔、换一位、去看别的、关掉这一页，都收着。只有「退一笔」和画完了才会没有
const sheets = new Map()
function jot(at = 'finger') {                 // at：再进来的时候回到哪一步
  clearTimeout(jotT); const k = S.sc?.iid; if (S.mode === 'finger' && pen) rec.length ? sheets.set(k, { ...whereAmI(), PV, rec, side: exitOf(S.sc) }) : sheets.delete(k)
  const L = [...sheets.values()], i = L.findIndex(l => l.id === k), ink = i >= 0 ? L.splice(i, 1)[0] : at === 'finger' ? L.pop() : null
  if (ink || at !== 'finger') return draft.set({ at, ...whereAmI(), ...(ink ? { id: ink.id, lefty: ink.lefty, own: ink.own, t: ink.t, ink } : {}), rec: L }) !== false; draft.clear(); return true       // 记不下来（浏览器不让存）就给 false
}
// 这一位画完了，他的草稿不要了。自己挑的时候，别的几位画到一半的还留着
function leftover() { item ? sheets.clear() : sheets.delete(S.sc.iid); const L = [...sheets.values()], l = L.pop(); l ? draft.set({ at: 'finger', id: l.id, lefty: l.lefty, own: l.own, t: l.t, ink: l, rec: L }) : draft.clear() }
const jotLive = () => { if (S.mode === 'finger') jot() }
if (HOST) { addEventListener('pagehide', jotLive); document.addEventListener('visibilitychange', () => { if (document.hidden) jotLive() }) }
async function hostFinger() {
  const r = inkNow(); if (S.saving) return; if (!r) return say('先画一笔。'); jot(); stopTimers(); bar(null); say(''); dot.getAnimations().forEach(x => x.cancel()); pad.style.pointerEvents = 'none'; S.mode = 'landing'; setInk(r.canvas, r.s, r.at)
  if (!await record('finger')) { S.ink = S.end = null; S.mode = 'finger'; S.failed = true; pad.style.pointerEvents = ''; fingerTiny(); say(S.not); return }
  if (S.left) return; S.failed = null; pen.clear(); screen_.classList.remove('finger'); land('finger')
}

function hostLanded() {
  S.skip = null; const old = SHOW && !Q.has('new'), was = S.ink && S.sc.was ? tb(S.sc.wasLabel, null) : null; if (was) peekable(was, v => { peek(v); was.classList.toggle('pressing', v) })
  const pair = was && S.how === 'photo' && !old && W < 440; F.bar.classList.toggle('pair', !!pair)
  bar([was, !old && S.how === 'photo' ? [SAY.reshoot, shoot] : !old && S.how === 'none' ? [SAY.shootLater, shoot] : null, S.redraw && S.how !== 'photo' ? ['再画一次', () => { S.redraw = false; S.kept = null; S.how = ''; S.go++; bar(null); clearInk(); screen_.classList.remove('settled'); S.end = null; setCam(edgeView(S.sc), 'pan'); toPaper() }] : null], [[old ? '回到那条线' : '放到那条线上', goHome]], S.ink && !(pair && H < 700) ? desk ? '可以拖，滚轮放大。' : '可以拖，可以捏。' : '')
}
// 不拍：镜头照样退回去，原来的那位轻轻出来一下，又走了
async function stay() {
  if (S.saving) return; stopTimers(); bar(null); say(''); clearInk(); S.end = null; S.held = null
  if (!await record('none')) { say(S.not); return doneBar() }
  if (S.left) return; S.mode = 'landing'; leaveTable(); skippable(alone.bind(null, true)); later(950, alone)
}
const wasOf = sc => { const w = sc.wasAt; return sc.was && !sc.own ? w ? [{ x: w[0], y: w[1], w: w[2], h: w[3] }] : sc.was : null }
function alone(fast) {
  const sc = S.sc, was = wasOf(sc), end = () => { screen_.classList.remove('ghost'); say(sc.none); hostLanded() }
  leaveTable(); screen_.classList.add('landed'); setCam(wholeView(sc, null, was), fast === true ? 'quick' : 'pull'); S.mode = 'landed'; if (fast === true) return end(); skippable(() => alone(true)); let t = PULL + 250
  if (was) { later(t, () => { screen_.classList.add('ghost'); say(sc.wasSay) }); t += 2600; later(t, () => screen_.classList.remove('ghost')); t += 600 }
  later(t, () => { say(sc.none); if (line(sc)) glint(sc, breathe) }); later(t + 500, hostLanded)
}
// 以前画的那一张，再站回它的画里
async function again(r) {
  const k0 = r.extra && r.extra.put; S.kept = r.id; S.how = r.how; if (!r.ink || !k0) { S.mode = 'landing'; return later(450, alone) }
  const c = await fromPNG(r.ink), z = k0.cw / c.width; setInk(c, 1, null); const k = S.ink; Object.assign(k, { x: k0.x, y: k0.y, r: k0.r, r0: k0.r, s: k0.s * z, s0: k0.s * z, sr: k0.s * z, jx: k0.jx / z, jy: k0.jy / z }); S.end = { x: k.x, y: k.y, s: k.s, r: k.r }; S.mode = 'landing'; mountInk(); paintInk()
  const me = ++S.go; skippable(() => { S.go++; S.mode = 'landed'; screen_.classList.add('landed', 'settled'); setCam(wholeView(S.sc, inkBox(k)), 'quick'); say(r.say); hostLanded() }); later(500, () => { screen_.classList.add('landed'); setCam(wholeView(S.sc, inkBox(k)), 'pull') }); later(500 + PULL, () => { if (S.go !== me) return; S.mode = 'landed'; settle(1); screen_.classList.add('settled'); later(500, () => say(r.say)); later(1100, hostLanded) })
}
async function enter() {
  stopTimers(); measure(); const me = ++S.go, sorry = (t, f) => { S.mode = 'wait'; S.sc = S.sc || SCENES[0]; say(t); bar([], [f || ['回到那条线', goHome]]) }, mine = async i => { const w = i ? await get(i).catch(() => null) : null; return w && w.way === 'missing' ? w : null }
  const d = SHOW ? null : draft.get(); for (const l of [d?.ink && { id: d.id || item, ...d.ink }, ...(d?.rec || [])]) if (l?.rec?.length) sheets.set(l.id, l)       // 以前画的笔画，每一位的都先收回来：图没有到就走，也不会丢
  const done = SHOW || d ? '' : savedHere(), r = await mine(SHOW || done), p = r ? null : await mine(redo)      // r 已经画好、存好的；p 早就画在本子里、现在补拍的
  if (SHOW && !r && !item) return sorry('这张找不到了。')
  S.redraw = !!r && !!done && !redo; const from = r || p, id = from ? from.item : d?.id || item; let sc = null; if (from?.extra) S.lefty = !!from.extra.lefty; else if (d) S.lefty = !!d.lefty
  if (id === 'mine' || id === 'guest') try { // 主人自己画过的那一个
    let o = await get(from ? from.extra?.own || from.own || '' : d?.own || ownId).catch(() => null); if (!o || !o.self && !o.ink) { const l = from ? null : (await list()).reverse().find(x => x.hasSelf); o = l ? await get(l.id) : null }
    if (o) { const c = shrink(await fromPNG(o.self || o.ink), 900); S.own = o.id; sc = id === 'mine' ? await mineScene(c, S.lefty) : await guestScene(c, bodyOf(c), from ? from.extra?.t || 0 : d?.t ?? +(store.get('guest') || 0)) }
  } catch (e) { console.warn('own', e) }
  if (!sc) { const f = sceneOf(id) || sceneOf('thread'); sc = f.sc; S.i = f.i }
  S.sc = sc; measure(); S.mode = 'open'; document.body.dataset.scene = sc.id; F.who.hidden = sc.own === 'mine'; build(sc); const v = edgeView(sc); setU(v.u); setCam(v)
  if (!isHere(sc)) { shake.style.opacity = 0; later(2500, () => say('图在路上。')); const ok = await load(sc, 12000); if (S.go !== me) return; stopTimers(); if (said) say(''); if (!ok) return sorry('图没有到，网断了吗？', ['再试一次', () => { stop(); have.clear(); bar(null); say(''); enter() }]) }       // stop：卡住的先不等了，不然新的排不上队
  shake.style.opacity = 1; if (!sc.own) picture(standSrc(sc)); document.title = '帮它画完'
  if (r) return again(r)
  if (redo || d?.at === 'shot') return toDone()
  if (d?.at === 'finger' && d.ink) try { return toFinger(d.ink) } catch (e) { console.warn('ink', e?.message) }
  byFinger ? toFinger() : toPaper()
}

// ---------- 明天 ----------
// 剪断牵着它的那段线，贴着身体剪，不留线头：线头那一侧又细又长的部分
function loose(k, sc) {
  const { a, w, h, q } = alphaOf(k.canvas, 300), ex = sc.land && sc.land.join === 'lead' ? exitOf(sc) : null; let x0 = 0, y0 = 0, x1 = w, y1 = h
  const span = (i, vert) => { let lo = 1e9, hi = -1; const n = vert ? h : w; for (let j = 0; j < n; j++) if (a[vert ? j * w + i : i * w + j] > 90) { lo = Math.min(lo, j); hi = j } return hi < 0 ? 0 : hi - lo + 1 }
  if (ex) {
    const vert = ex !== 'top', N = vert ? w : h, M = vert ? h : w, fromStart = ex === 'right'; let c = 0
    for (; c < N * 0.72; c++) if (span(fromStart ? c : N - 1 - c, vert) > Math.max(9, M * 0.16)) break
    c = c >= N * 0.72 ? 0 : Math.max(0, c - 1); if (vert) { if (fromStart) x0 = c; else x1 = w - c } else y1 = h - c
  }
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round((x1 - x0) / q)); c.height = Math.max(1, Math.round((y1 - y0) / q)); c.getContext('2d').drawImage(k.canvas, -x0 / q, -y0 / q)
  // 剪完再裁一次空白
  const t = alphaOf(c, 300); let l = t.w, r = 0, u = t.h, b = 0; for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (t.a[y * t.w + x] > 60) { l = Math.min(l, x); r = Math.max(r, x); u = Math.min(u, y); b = Math.max(b, y) } if (r <= l || b <= u) return c
  const o = document.createElement('canvas'), m = 3; o.width = Math.round((r - l + 1) / t.q) + 2 * m; o.height = Math.round((b - u + 1) / t.q) + 2 * m; o.getContext('2d').drawImage(c, m - l / t.q, m - u / t.q); return o
}
// 第一站跟着场景换；上次去过的那幅跳过
function firstTom() { const n = TOMORROW.length, i = S.i % n; return i === +(store.get('tom') ?? -1) ? (i + 1) % n : i }
const nextTom = () => { for (let j = 1; j < TOMORROW.length; j++) { const c = (S.tom + j) % TOMORROW.length; if (!S.been.includes(c)) return c } return -1 }
async function toTomorrow(n, fresh) {
  const k0 = S.ink; if (!k0) return; const me = ++S.go; if (fresh) S.been = []
  const slow = setTimeout(() => { if (S.go === me) say('去明天的路上。') }, 500); let ok = false
  for (let j = 0; j < TOMORROW.length && !ok; j++) { const c = (n + j) % TOMORROW.length; if (S.been.includes(c)) continue; ok = await load(TOMORROW[c], j ? 1500 : 6000); if (S.go !== me) { clearTimeout(slow); return } if (ok) n = c }
  clearTimeout(slow); if (!ok) { say('网有点慢，等一下再点。'); return }
  const T = TOMORROW[n], thing = k0.loose ? k0.canvas : loose(k0, S.sc), again = S.been.length; S.been.push(n); store.set('tom', n)
  slideOut(() => {
    const sc = { ...T, ex: T.focus[0], ey: T.focus[1], exit: null }; S.sc = sc; S.mode = 'tom'; S.tom = n; screen_.className = ''; document.body.dataset.scene = T.id
    measure(); clearInk(); build(sc); const [x0, y0, x1, y1] = T.focus; setU(Math.min((W - 8) / (x1 - x0), (H - (wide ? 40 : resB)) / (y1 - y0)))
    setInk(thing, 1, null); const k = S.ink, L = T.land; k.loose = true; const { a, w, h, q } = alphaOf(k.canvas, 300), f = foot(a, w, h); k.s = k.s0 = k.sr = Math.min(L.w / k.cw, L.h / k.ch); k.jx = f[0] / q; k.jy = L.mid ? k.ch / 2 : f[1] / q; k.x = L.x - sc.ex; k.y = L.y - sc.ey; k.r = k.r0 = L.mid ? -0.12 : 0
    S.end = { x: k.x, y: k.y, s: k.s, r: k.r }; mountInk(); paintInk(); setCam(wholeView(sc, inkBox(k))); screen_.classList.add('landed'); shake.style.opacity = 1
    anim(shake, [{ opacity: 0, transform: `translateX(${70 / C.k}px)` }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.6,.2,1)' }); later(620, () => settle(0.45))
    const next = nextTom(); later(700, () => say(again ? '后来，它又去了这里。' : '昨晚它去了这里。')); later(2900, () => say(T.say)); later(3400, () => { setActs([...(next >= 0 ? [{ t: '它还去过别处', go: 1, f: () => toTomorrow(next) }] : []), { t: '下一位', go: next < 0, f: nextOne }]); setTiny([exitBtn(), whoBtn()]) }); if (next >= 0) preload(TOMORROW[next])
  })
}
function saveInk(k) { if (HOST) return; const sc = S.sc, lefty = S.lefty; setTimeout(() => { if (lefty !== S.lefty) return; try { const c = loose(k, sc), q = Math.min(1, 420 / Math.max(c.width, c.height)), o = document.createElement('canvas'); o.width = Math.max(1, Math.round(c.width * q)); o.height = Math.max(1, Math.round(c.height * q)); const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height); const u = o.toDataURL('image/png'); if (u.length < 400000) store.set('ink', u) } catch { } }, 2600) }
function loadInk() { const u = store.get('ink'); if (!u) return; const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); S.savedInk = { canvas: c, loose: true } }; im.src = u }

// ---------- 盖上来的纸：谁画的 / 画歪了 / 别人画的 ----------
let opener = null, unsheet = null
const behind = v => { for (const e of document.body.children) if (e !== sheet) e.inert = v }
function openSheet(node, fix) {
  const shut = tb(HOST ? SAY.close : '收起来', closeSheet, 'shut'); sheet.replaceChildren(...(HOST ? [shut, node] : [node, shut])); sheet.classList.toggle('fix', !!fix); sheet.hidden = false; sheet.scrollTop = 0; sheet.getBoundingClientRect(); sheet.classList.add('on')
  if (HOST) { if (!unsheet) { opener = document.activeElement; unsheet = over(closeSheet) } behind(true); shut.focus({ preventScroll: true }) }       // 手机的「后退」也只收起它
}
function closeSheet() {
  if (!sheet.classList.contains('on')) return false; if (HOST) { behind(false); const o = opener; opener = null; (o?.isConnected ? o : F.bar.querySelector('button'))?.focus?.({ preventScroll: true }); const u = unsheet; unsheet = null; u?.() }
  sheet.classList.remove('on'); setTimeout(() => { if (!sheet.classList.contains('on')) { sheet.hidden = true; sheet.replaceChildren() } }, calm ? 0 : 480); return true
}
if (HOST) keys({ close: closeSheet, undo: () => !sheet.classList.contains('on') && undo1() }); else addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) closeSheet() })

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const srcRows = s => `<dl><dt>画的人</dt><dd>${esc(s.artist)}，${esc(s.artistYears)}</dd><dt>年代</dt><dd>${esc(s.year)}</dd><dt>用什么画</dt><dd>${esc(s.tool)}</dd><dt>你看到的</dt><dd>${esc(s.seen)}</dd><dt>在哪里</dt><dd>${esc(s.holder)}</dd><dt>网址</dt><dd><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a></dd><dt>许可</dt><dd>${esc(s.licence)}</dd><dt>我们改过</dt><dd>${esc(s.changed)}</dd></dl>`
function openSource() {
  const sc = S.sc, o = sc.orig, box = el('div', 'in src'), cmp = el('div', 'cmp'), pc = (v, t) => v / t * 100 + '%'
  cmp.style.aspectRatio = o.w + '/' + o.h; const mw = Math.min(1, (H * 0.6) * o.w / o.h / Math.min(612, W - 48)); cmp.style.width = mw * 100 + '%'
  for (const r of [...(sc.rest || []), ...(sc.wing || []), ...sc.art.filter(r => !r.own)]) { const im = new Image(); im.src = r.src; im.alt = ''; Object.assign(im.style, { left: pc(r.x - o.x, o.w), top: pc(r.y - o.y, o.h), width: pc(r.w, o.w), height: pc(r.h, o.h) }); cmp.append(im) }
  const big = new Image(); big.className = 'o'; big.src = o.src; big.alt = '没改过的原图'; cmp.append(big)
  const hold = tb('按住，看没改过的原图', null, 'hold'); peekable(hold, v => cmp.classList.toggle('down', v)); cmp.addEventListener('pointerdown', () => { cmp.classList.add('down'); const up = () => { cmp.classList.remove('down'); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) }; addEventListener('pointerup', up); addEventListener('pointercancel', up) })
  box.append(el('h2', '', esc(sc.source.title)), cmp, hold, el('div', '', srcRows(sc.source)))
  if (flipOf(sc) && sc.exit) box.append(el('p', '', '你现在看到的，是左右翻过来的。'))
  if (HOST) { if (['bow', 'talk'].includes(sc.id)) box.append(el('p', '', '他站在那条线上的时候，后面的景也去掉了。')); if (sc.own) box.append(el('p', '', '站在里面的那一个，是你自己画的。')) } else box.append(el('p', '', '“大约 5 分钟”是估计的，没人试过。'))
  const all = [...SCENES, ...TOMORROW].filter(x => x.id !== sc.id).map(x => x.source).concat(Object.values(REFS).map(r => r.source))
  box.append(el('h3', '', '这里用到的其他图'), el('ul', '', all.map(s => `<li>${esc(s.title)}。${esc(s.artist)}，${esc(s.year)}。${esc(s.seen)}${esc(s.holder)}。${esc(s.licence)}。${esc(s.changed)}<br><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a></li>`).join('')))
  box.append(el('h3', '', '不是老画的部分'), el('ul', '', '<li>“画歪了”里的蓝色涂鸦：陌生人在 Google “Quick, Draw!” 里画的，CC BY 4.0。眼睛、脚、名字和斜线是我们加的。<br><a href="https://github.com/googlecreativelab/quickdraw-dataset" target="_blank" rel="noopener">github.com/googlecreativelab/quickdraw-dataset</a></li><li>手机、本子、圆珠笔和问号，是我们画的示意。</li><li>没有一张图是 AI 画的。这里的句子是 AI 写的。</li><li>你的照片和画，只留在这台设备里。</li><li>字体：' + (HOST ? '思源黑体' : '思源宋体') + '，SIL 开放字体许可。</li>'))
  openSheet(box)
}
function openFix() {
  const box = el('div', 'in'); box.append(el('h2', '', '画歪了，这三样都来得及。'))
  for (const f of FIXES) box.append(el('div', 'fix-row', `<p>${f.say}</p><div class="pair">${f.svg}</div>`))
  openSheet(box)
}
function openRefs() {
  const sc = S.sc, L = sc.refs || []; let i = 0; if (!L.length) return; const box = el('div', 'ref'), h = el('h2', '', esc(sc.refTitle)), cap = el('div', 'cap'), nav = el('div', 'nav'), cp = el('p'), small = el('small'), hold = tb('按住，看没改过的原图', null, 'hold')
  const less = tb('笔少一点的', () => show(i - 1)), more = tb('笔多一点的', () => show(i + 1)); nav.append(less, more); cap.append(cp, small, hold); let fr = el('div', 'fr'), raw = null; box.append(h, fr, cap, nav)
  peekable(hold, v => { if (raw) raw.classList.toggle('on', v); hold.classList.toggle('pressing', v) })
  const show = n => {
    i = clamp(n, 0, L.length - 1); const r = REFS[L[i]], im = new Image(); im.src = r.src; im.alt = r.source.title; im.style.aspectRatio = r.w + '/' + r.h; if (r.w > r.h) { im.style.width = '100%' } else { im.style.height = '100%' }
    const f = el('div', 'fr'); raw = new Image(); raw.className = 'raw'; raw.src = r.orig.src; raw.alt = '没改过的原图'; f.append(im, raw); fr.replaceWith(f); fr = f; zoomable(f, im, { max: clamp(r.w / Math.max(1, im.offsetWidth || 340) * 1.6, 4, 9) })
    cp.textContent = r.say; small.textContent = `${r.source.artist.split('（')[0]}，${r.source.year}。${desk ? '滚轮' : '双指'}放大。`; less.disabled = i === 0; more.disabled = i === L.length - 1; anim(f, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 })
  }
  openSheet(box, true); show(sc.refAt || 0)
}

// ---------- 转屏、改大小 ----------
let rz = 0
function relayout() {
  measure(); const sc = S.sc, m = S.mode; if (!m) return; if (HOST) Object.assign(F.bar.firstChild.style, wide ? { left: colLeft(), top: H * 0.52 + 10 + 'px' } : { left: '', top: '' })
  screen_.classList.remove('move'); cam.className = ''; const on = (m === 'landed' || m === 'landing' || m === 'tom') && S.ink
  if (m === 'tom') { const [x0, y0, x1, y1] = sc.focus; setU(Math.min((W - 8) / (x1 - x0), (H - (wide ? 40 : resB)) / (y1 - y0))) } else { const v = edgeView(sc); setU(v.u); if (!on && m !== 'finger') setCam(v) }
  if (on) { setCam(wholeView(sc, inkBox({ ...S.ink, ...(S.end || {}) }))); S.view = null; if (m !== 'landing') paintInk() }
  else if (HOST && m === 'landed') setCam(wholeView(sc, null, wasOf(sc)))       // 没拍的：只有他，也要整个看得见
  else if (m === 'finger') { // 画到一半转屏：整张纸等比跟着线头走，转回来就跟原来一模一样
    const f = fingerView(sc); setCam(f); dotAt(f)
    if (!pen || pen.empty) freshPad(f)
    else { const q = U * f.k / PV.q, home = W === PV.W && H === PV.H; pad.style.transformOrigin = '0 0'; pad.style.transform = home ? '' : `translate(${f.X - q * PV.X}px,${f.Y - q * PV.Y}px) scale(${q})`; if (home === !!S.tipped) { S.tipped = !home; say(home ? '' : '转回来，接着画。') } }
  } else if (m === 'table') enterTable(document.body.dataset.table === 'show' ? 'still' : document.body.dataset.table)
  if (said) putSay(said)
  if (acts.classList.contains('on')) Object.assign(acts.style, actsAt())
}
addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(relayout) })
document.addEventListener('gesturestart', e => e.preventDefault())
document.addEventListener('contextmenu', e => { if (!e.target.closest('a')) e.preventDefault() })
document.addEventListener('touchmove', e => { if (!e.target.closest('#sheet')) e.preventDefault() }, { passive: false })

if (!HOST) loadInk()
const want = SCENES.findIndex(s => s.id === location.hash.slice(1))
if (HOST && !hosted) document.title = '帮它画完'
Promise.race([document.fonts ? document.fonts.load(HOST ? '21px Line' : '600 22px "Que Serif"', '他') : 0, new Promise(r => setTimeout(r, 900))]).catch(() => { }).then(() => HOST && (item || SHOW || draft.get() || savedHere()) ? enter() : openScene(Math.max(0, want), true))
window.__s = S
