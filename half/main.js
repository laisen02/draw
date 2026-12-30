// 画另一半。他被屏幕的边切掉一半，本子挨着屏幕，笔从断掉的地方接下去。
// 坐标：原点是“切口 × 脚下那条线”，单位是老画的像素，切口右边是主人的纸。左手的整个世界左右翻过来
import { items, way } from './items.js'
import { FIGS, TALK } from './data.js'
import { FIXES } from './fix.js'
import { mk, flip, joinHalf, cutOf, bodyOf } from './join.js'
import { wobble, penLine, paperTile } from './draw.js'
import { hosted, item, byFinger, redo, ownId, savedHere, keep, amend, get, ownWork, leave, fromPNG, MOUSE, SAY, unsaved, keys, sit } from '../shared/room.js'
import { keyOf, read, write, drop } from '../shared/draft.js'
import { over } from '../shared/back.js'
import { takeDrawing } from '../shared/photo.js'
import { ballpoint } from '../shared/pen.js'
import { keepAwake } from '../shared/wake.js'

const $ = q => document.querySelector(q), room = $('#room'), cam = $('#cam'), lineC = $('#line'), who = $('#who'), oldE = $('#old'), newE = $('#new'), restE = $('#rest'), sayE = $('#say'), acts = $('#acts'), tiny = $('#tiny'), sheet = $('#sheet'), shelf = $('#shelf'), homeB = $('#home'), otherB = $('#other'), byB = $('#by'), noteE = $('#note'), low = $('#low')
// 从那条线进来（HOST）：样子和家里那页是同一本本子。没有 h 就照旧
const HOST = hosted, OUT = HOST ? '放到那条线上' : '放到线上'; homeB.textContent = HOST ? '回到那条线' : '回去'; document.body.classList.toggle('host', HOST)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, desk = MOUSE, INK = [28, 54, 143], PAPER = '#f4f6f3', finger = desk ? '鼠标' : '手指'
const hand = { get() { try { return localStorage.getItem('ddx-hand') || localStorage.getItem('ddx-missing-hand') } catch { return null } }, set(v) { try { localStorage.setItem('ddx-hand', v) } catch {} } }
const S = { mode: '', key: '', f: null, lefty: hand.get() === 'left', ink: null, id: null, how: '', t: 0, go: 0, shelf: false, saving: null, dirty: false, shot: null, pen: null, err: null }
let W = 0, H = 0, LY = 0, wide = false, big = false, U = 1, C = { X: 0, Y: 0, k: 1 }, pad = $('#pad'), pen = null, PV = null
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n }
let timers = []; const later = (ms, f) => { timers.push(setTimeout(f, calm ? Math.min(ms, 500) : ms)) }, stop = () => { timers.forEach(clearTimeout); timers = [] }
const anim = (n, k, o) => n.animate(k, calm ? { ...o, duration: 1, delay: 0 } : o)
const mode = m => { stop(); S.mode = m; S.t = performance.now(); document.body.dataset.mode = m }, clauses = t => t.split(/(?<=[，。])/).map(x => { const s = document.createElement('span'); s.textContent = x; return s })
// again：上次没等到，重新去要一次，不接着等那一次。waiting 是还在路上的：再试之前先都不等了，路让出来
const waiting = new Map(), pull = (i, src, again) => { const ac = new AbortController(), end = () => waiting.delete(i); waiting.set(i, ac); i.addEventListener('load', end); i.addEventListener('error', end); if (!again) i.src = src; else fetch(src, { cache: 'reload', signal: ac.signal }).then(q => q.ok ? q.blob() : Promise.reject()).then(b => { i.src = URL.createObjectURL(b) }).catch(() => i.dispatchEvent(new Event('error'))) }
const stopImgs = () => { for (const [i, ac] of [...waiting]) { i.onload = i.onerror = null; ac.abort(); i.src = '' } waiting.clear() }
const img = (src, again) => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => x(new Error(src)); pull(i, src, again) })
const itemOf = k => items.find(i => i.id === k), TA = () => { const t = itemOf(S.key)?.tags || []; return t.includes('动物') && !t.includes('人') ? '它' : '他' }

// ---------- 字和按钮 ----------
let sayN = 0
function say(t) { const n = ++sayN; sayE.classList.remove('on'); if (!t) return; setTimeout(() => { if (n !== sayN) return; sayE.replaceChildren(...clauses(t)); sayE.classList.add('on') }, sayE.textContent && !calm ? 260 : 20) }
// 刚换了一步，手指还没离开：0.4 秒里不算数，连点两下不会误开相机
const tap = f => () => { if (performance.now() - S.t < 400) return; f() }
const btn = (t, f, c = 'q') => { const b = el('button', c); b.type = 'button'; b.textContent = t; if (f) b.onclick = tap(f); return b }
function setActs(rows, note) { acts.classList.remove('on'); acts.replaceChildren(); if (!rows) return; for (const r of rows) { const d = el('div', 'row'); d.append(...r.filter(Boolean)); acts.append(d) } if (note) acts.append(el('div', 'note', note)); acts.getBoundingClientRect(); acts.classList.add('on') }
function setTiny(l) { tiny.classList.remove('on'); tiny.replaceChildren(); if (!l) return; tiny.append(...l.filter(Boolean)); tiny.getBoundingClientRect(); tiny.classList.add('on') }
// 从那条线进来的时候：左下安静的小按钮，右下主要的那个；谁画的在右上角；话在线的下面
function bar(quiet, mains, note = '') { const L = el('div', 'quiet'), R = el('div', 'mains'); L.append(...quiet.filter(Boolean)); R.append(...mains.filter(Boolean)); acts.classList.remove('on'); acts.replaceChildren(L, R); low.scrollTop = 0; acts.getBoundingClientRect(); acts.classList.add('on'); noteE.textContent = note; byB.hidden = !S.f || !!S.f.own; tiny.replaceChildren() }
// 字调得很大、放不下的时候，线下面那一条才能滚；平常它不挡手
if (HOST) { const fit = () => low.classList.toggle('long', low.scrollHeight > low.clientHeight + 1), ro = new ResizeObserver(fit); for (const n of [low, $('#ground'), acts]) ro.observe(n) }
function ground(b) { // 话站在他脚下；脚垂到线下面，话就让一让
  if (!HOST) return; const f = S.f, q = U * C.k, l = Math.min(f ? f.hb[0] - f.cut : 0, b ? b.l : 0) * q, r = Math.max(0, b ? b.r : 0) * q, x = f ? S.lefty ? C.X - r : C.X + l : W * .12, low = f ? Math.max(f.hb[1] + f.hb[3] - f.foot, b ? b.b : 0) * q : 0
  const s = document.documentElement.style; s.setProperty('--gx', Math.round(clamp(x, 40, Math.max(40, W - 470))) + 'px'); s.setProperty('--hang', Math.round(clamp(low - 8, 0, H < 480 ? 24 : 60)) + 'px')
}
// 一句一句来；点一下就换下一句
let tipI = 0, tipL = []
function tips(l, first = 350) { tipL = l; tipI = 0; sayE.classList.add('tap'); later(first, () => say(l[0])); l.forEach((_, i) => i && later(first + 6200 * i, () => { if (i > tipI) { tipI = i; say(l[i]) } })) }
sayE.onclick = () => { if (S.mode === 'draw' && tipL.length) { stop(); tipI = (tipI + 1) % tipL.length; say(tipL[tipI]) } }

// ---------- 画到一半的笔画 ----------
// 每一位各记各的（shared/draft.js，留一个月）：去看了别人、关掉、改天再来，都还在。只有「退一笔」和画完，才会拿掉
// { at: finger 正在屏幕上画 | draw 回到纸上了 | done 去拍照了, key, lefty, ink: { PV 那时的画面, rec 每一笔的点 } }
const slot = (key = S.key) => key === item ? keyOf('half', item, ownId, redo) : keyOf('half', key), penNow = () => S.mode === 'finger' ? rec.length ? { PV, rec } : null : S.pen
const jot = at => { if (!HOST || S.id) return true; const ink = penNow(); if (!ink && at !== 'done') { drop(slot()); return true } return write(slot(), { at, key: S.key, lefty: S.lefty, ink }) }       // 记不下来就给 false
const mirror = k => ({ PV: { ...k.PV, X: k.PV.W - k.PV.X }, rec: k.rec.map(s => s.map(([x, ...q]) => [+(k.PV.W - x).toFixed(1), ...q])) })       // 换了左右手：笔画跟着他一起翻过来
// 自己挑的那条路：这一页刚才在画哪一位。只在刷新、相机回来的时候用，重新进来就不算
const fresh = performance.getEntriesByType('navigation')[0]?.type === 'navigate'          // 新走进来的，不是刷新
const here = { get() { try { const h = JSON.parse(sessionStorage.getItem('ddx-half-here')); return h?.u === location.search && !fresh ? h.key : '' } catch { return '' } }, set(key) { try { key ? sessionStorage.setItem('ddx-half-here', JSON.stringify({ u: location.search, key })) : sessionStorage.removeItem('ddx-half-here') } catch {} } }

// ---------- 摆画 ----------
function measure() {
  W = document.documentElement.clientWidth; H = document.documentElement.clientHeight; wide = W > H * 1.08; big = Math.min(W, H) >= 600
  LY = Math.round(H - (HOST ? H < 480 ? clamp(H * .36, 126, 170) : clamp(H * .335, 212, 330) : wide ? H < 480 ? 96 : clamp(H * .25, 170, 230) : clamp(H * .3, 190, 300)));    // HOST 的时候和家里那条线一样高
  document.documentElement.style.setProperty('--ly', LY + 'px'); document.body.classList.toggle('lefty', S.lefty && !HOST)
}
const put = (n, x, y, w, h) => { Object.assign(n.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); return n }
function unit(f = S.f) { const top = LY - (HOST ? 58 : wide ? H < 480 ? 16 : 56 : H < 700 ? 122 : 140), tall = f.foot - f.hb[1]; return Math.min(f.H * (big ? 1.25 : 1) / f.hb[3], top / tall, W * (wide ? .42 : .8) / f.hb[2]) }
const dir = () => S.lefty ? -1 : 1
function setCam(v, move) { C = v; cam.classList.toggle('move', !!move); cam.style.transform = `translate(${v.X}px,${v.Y}px) scale(${dir() * U * v.k},${U * v.k})` }
const edgeView = () => ({ X: S.lefty ? 0 : W, Y: LY, k: 1 })
function fingerView() { const f = S.f, part = wide ? .5 : .46, other = Math.max((f.w - f.cut) * U, 130), k = clamp((W * (1 - part) - 14) / other, .62, 1); return { X: W * (S.lefty ? 1 - part : part), Y: LY, k } }
function wholeView(b) { // 两半一起看全，脚还是踩在线上
  const f = S.f, l = Math.min(f.hb[0] - f.cut, b ? b.l : 0), r = Math.max(b ? b.r : 0, 20), t = Math.min(f.hb[1] - f.foot, b ? b.t : 0), low = Math.max(0, b ? b.b : 0)
  const aw = wide ? W * (HOST ? .7 : .56) : W - 36, ah = LY - (HOST ? 58 : wide ? H < 480 ? 14 : 50 : H < 700 ? 116 : 130), k = Math.min(1.1, aw / ((r - l) * U), ah / (-t * U), (HOST ? H < 480 ? 32 : 68 : (H - LY) * .6) / Math.max(1, low * U)), cx = wide && !HOST ? W * (S.lefty ? .36 : .64) : W / 2
  return { X: cx - dir() * (l + r) / 2 * U * k, Y: LY, k }
}
// 那条线：主人的蓝笔画的，从屏幕这头一直走出那头
function drawLine() {
  const L = Math.round(W * 3), d = Math.min(3, devicePixelRatio || 1, 12000 / L), h = 26; lineC.width = L * d; lineC.height = h * d; const g = lineC.getContext('2d'); g.scale(d, d); const u = clamp(Math.min((LY - 58) / 440, W / 390), .4, 1.7), y = HOST ? wobble(2400, clamp(u, .8, 1.25) * 1.05, 7) : wobble(2400, .8, 11); penLine(g, 0, L, x => 13 + y(x), HOST ? clamp(2.4 * u, 2, 3.2) : 2.3, `rgb(${INK})`, 5)
  put(lineC, -L / 2 / U, -13 / U, L / U, h / U)
}
const tint = (c, color) => { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; return c }
function build() {
  const f = S.f, [x, y, w, h] = f.hb; oldE.replaceChildren(); newE.replaceChildren(); restE.replaceChildren(); restE.style.opacity = ''; room.classList.remove('peek', 'finger', 'live', 'grab')
  const ink = mk(w, h); ink.getContext('2d').drawImage(f.full, -x, -y); f.half = ink
  const body = mk(w / 2, h / 2); body.getContext('2d').drawImage(f.body, 0, 0, body.width, body.height); tint(body, PAPER)
  oldE.append(put(body, x - f.cut, y - f.foot, w, h), put(ink, x - f.cut, y - f.foot, w, h))
  // 断掉的地方，最后一小截染成蓝的：从这里接
  const tw = Math.min(w, Math.round(24 / U)), t = mk(tw, h), g = t.getContext('2d'), m = mk(tw, h), q = m.getContext('2d'), gr = q.createLinearGradient(0, 0, tw, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.55, '#000'); q.fillStyle = gr; for (const [a, b] of f.st) q.fillRect(0, a - y - 5 / U, tw, b - a + 10 / U)
  g.drawImage(ink, tw - w, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); tint(t, `rgb(${INK})`); t.className = 'tip'; oldE.append(put(t, -tw, y - f.foot, tw, h))
  const rw = f.w - f.cut, r = mk(rw, f.h); r.getContext('2d').drawImage(f.full, -f.cut, 0); restE.append(put(bodyOf(r), 0, -f.foot, rw, f.h), put(r, 0, -f.foot, rw, f.h))
}
function mountInk() { const k = S.ink; newE.replaceChildren(); for (const c of [k.body ||= bodyOf(k.canvas), k.canvas]) newE.append(put(c, k.x, k.y, k.canvas.width * k.s, k.canvas.height * k.s)) }
const inkBox = k => ({ l: k.x, t: k.y, r: k.x + k.canvas.width * k.s, b: k.y + k.canvas.height * k.s }), restBox = () => { const f = S.f; return { l: 0, r: f.w - f.cut, t: f.rt - f.foot, b: f.h - f.foot } }

// 主人自己画过的那位：从正中间切开，和那条线上站着的是同一刀。裁法也一样（左半张整个），回去时他才不会跳。用左手时和别的老画一样，整个翻过来
async function ownFig() {
  const w = await ownWork().catch(() => null), src = w && (w.self || w.thing); if (!src) return null; const c = await fromPNG(src)
  const { cut, st } = cutOf(c); if (cut < 12 || !st.length) return null; const p = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data; let r = 0, t = c.height, b = 0, rt = c.height
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (p[(y * c.width + x) * 4 + 3] > 60) { if (x < cut) { if (x > r) r = x; if (y < t) t = y; if (y > b) b = y } else if (y < rt) rt = y } if (!r || b <= t) return null
  const same = w.size && Math.abs(c.width / c.height - w.size[0] / w.size[1]) < .02, hb = [0, 0, cut, c.height], body = bodyOf(c), B = mk(cut, c.height); B.getContext('2d').drawImage(body, 0, 0, c.width, c.height)
  return { own: true, w: c.width, h: c.height, cut, st, hb, rt, foot: same ? c.height * (w.foot ?? 1) : b + 1, H: clamp(260 * hb[3] / Math.max(c.width, c.height) * 1.1, 130, 290), full: c, body: B }
}

// ---------- 他来了 ----------
async function start(key, opt = {}) {
  const me = ++S.go; if (opt.again) stopImgs(); mode('load'); S.key = key; S.ink = null; S.id = null; S.how = ''; S.f = null; S.dirty = false; S.shot = null; S.back = !!opt.back; shelf.hidden = true; otherB.hidden = byB.hidden = true; noteE.textContent = ''; say(''); setActs(null); setTiny(null); cam.style.opacity = 0; measure(); room.classList.remove('finger', 'live', 'grab', 'peek')
  const id = key.split('.')[0], own = itemOf(key)?.own; if (HOST) { const D = !opt.back && read(slot(key)); S.pen = opt.pen || (D?.ink?.rec?.length ? !!D.lefty === S.lefty ? D.ink : mirror(D.ink) : null); if (!item) here.set(key); if (!opt.back && key !== item) sit(key); if (!own) { U = unit(FIGS[id]); who.style.opacity = 0; drawLine(); setCam(edgeView()); cam.style.opacity = 1 } }       // 图还没到，那条线先在
  const gone1 = () => { if (S.go !== me) return; mode('wait'); say('图没有到，网断了吗？'); const b = btn('再试一次', () => start(key, { ...opt, again: true }), 'go'); HOST ? bar([S.shelf && btn('换一位', pick)], [b]) : setActs([[b]]) }
  later(HOST ? 2500 : 1500, () => say('图在路上。')); if (HOST) later(15000, gone1); let f          // 十五秒还没来，也可以再试；它后来到了，照样摆出来
  if (own) f = await ownFig(); else try { const [full, body] = await Promise.all([img('img/' + id + '.webp', opt.again), img('stand/' + id + '.b.webp', opt.again)]); f = { ...FIGS[id], full, body } } catch { return gone1() }
  if (S.go !== me) return; if (!f) return pick(); S.f = f; U = unit(); build(); drawLine(); who.style.opacity = ''; cam.style.opacity = 1; anim(HOST && !own ? who : cam, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); if (opt.back) await again(opt.back); else if (opt.done) toDone(); else if (opt.finger || (opt.show && S.pen)) toFinger(true); else toDraw()
}
function toDraw() {              // 在纸上画。从屏幕上回来的，笔画先收着，再点「用手指画」就都在
  S.pen = penNow(); mode('draw'); jot('draw'); keepAwake(true); room.classList.remove('finger'); room.classList.add('live'); setCam(edgeView()); ground(); otherB.hidden = HOST || !S.shelf; const I = itemOf(S.key), size = I.size, T = TALK[S.key].tips, first = I.step === 'other' ? [I.go] : []       // 换一样的那几位：先说另一半是什么，再说怎么接
  tips(desk ? [...first, '照这里的断口，在纸上接下去。', `纸上也有一条线，让${TA()}站上去。`, HOST ? '' : `画${size}就好。`, ...T].filter(Boolean) : [...first, '本子挨着屏幕，线断在哪就从哪接。', '脚下那条线，也接过去。', ...T])
  if (HOST) return bar([btn(SAY.byHand, () => toFinger()), btn('画歪了', openFix), btn(S.lefty ? '我用右手' : '我用左手', turn), S.shelf && btn('换一位', pick)], [btn('画好了', () => toDone(), 'go')], `在本子上，${size}。`)
  setActs([[btn('画好了', () => toDone(), 'go'), btn(`没有纸，用${finger}画`, () => toFinger())]]); setTiny([btn('画歪了', openFix), S.f.own ? null : btn('谁画的', openWho), btn(S.lefty ? '我用右手' : '我用左手', turn)])
}
function turn() { const pen1 = S.pen && mirror(S.pen); S.lefty = !S.lefty; hand.set(S.lefty ? 'left' : 'right'); start(S.key, { pen: pen1 }) }
function toDone(words) {
  if (HOST && !S.id) sit(S.key, true)
  mode('done'); sayE.classList.remove('tap'); room.classList.add('live'); setCam(edgeView()); ground(); otherB.hidden = true; say(words || (redo ? '把本子上那一半拍下来。' : (HOST ? SAY.shoot : '拍下来') + '，或者就留在本子里。'))
  if (HOST) return bar([redo ? null : btn('还没画完', toDraw)], [btn(SAY.shoot, shoot, 'go'), redo ? null : btn('就留在本子里', leaveIt, 'go')], SAY.shootHow)
  setActs([[btn('拍下来', shoot, 'go'), btn('就留在本子里', leaveIt, 'go')]]); setTiny([btn('再画一会儿', toDraw), S.f.own ? null : btn('谁画的', openWho)])
}

// ---------- 拍下来 ----------
let busy = false
async function shoot() {
  if (busy) return; busy = true; if (!S.id) jot('done'); let r; try { r = await takeDrawing({ aspect: wide ? 1.2 : .82, hint: '把那一半挪进框里，屏幕留在外面', from: S.lefty ? 'right' : 'left', ground: 'edge', stay: !S.id && !redo }) } catch { r = { error: 1 } }
  if (!r || r.error) { busy = false; if (!S.id) jot('draw'); if (r) say(HOST ? SAY.badPhoto : '这张照片打不开，换一张试试。'); return }
  if (r.stay) { busy = false; return leaveIt() }
  const p = { canvas: S.lefty ? flip(r.canvas) : r.canvas, foot: r.line ? r.foot * r.canvas.height : null }
  const f = S.f, j = joinHalf(p.canvas, p.foot, f.st.map(([a, b]) => (a + b) / 2 - f.foot), Math.min(f.rt, f.st[0][0]) - f.foot); window.__join = j
  S.ink = { canvas: p.canvas, s: j.s, x: j.x, y: j.y }; S.shot = r.photo || null; hush(); busy = false; await keepShot()
}
async function keepShot() { if (busy) return; busy = true; hush(); const ok = await save('photo'); busy = false; ok ? land('photo') : lost() }
// 照片存不上：画摆在眼前，不收走
function lost() {
  mode('lost'); mountInk(); room.classList.remove('live', 'grab'); otherB.hidden = true; const b = inkBox(S.ink); setCam(wholeView(b), true); ground(b); say(NOT()); const a = btn('存下来', keepShot, 'go'), c = btn(HOST ? SAY.reshoot : '再拍一张', shoot), d = btn('存成图片', toFile)
  if (HOST) bar([c, d], [a]); else { setActs([[a, c, d]]); setTiny(null) }
}

// ---------- 手指画 ----------
function toFinger(now1) {       // S.pen：上次画到一半的，照样一笔一笔放回来。now1：一打开就在这一步，镜头不用走过来
  const ink = S.pen; S.pen = null; mode('finger'); keepAwake(true); sayE.classList.remove('tap'); otherB.hidden = true; setActs(null); room.classList.add('finger', 'live'); newE.replaceChildren(); const v = fingerView(), walk = !(now1 && ink); setCam(v, walk); ground(); freshPad(v, ink); say(''); if (!ink) { say('从蓝色的地方接下去。'); cueLine(v.k) } fingerTiny()
  if (ink && walk) anim(pad, [{ opacity: 0 }, { opacity: 0, offset: .6 }, { opacity: 1 }], { duration: 900 }); pad.style.pointerEvents = 'none'; later(ink && walk ? 700 : 450, () => { pad.style.pointerEvents = '' }); if (ink) jotNow()
}
function freshPad(v, ink) {
  const c = el('canvas'), P = ink?.PV || { X: v.X, Y: v.Y, q: U * v.k, W, H }; c.id = 'pad'; put(c, 0, 0, P.W, P.H); pad.replaceWith(c); pad = c; PV = P; rec = []; let cur = null, re = !!ink
  pen = ballpoint(pad, { color: INK, width: 2.4, onstart() { say(''); $('#cue')?.remove() }, onend(n) { cur = null; if (re) return; rec.length = n; fingerTiny(); jotSoon() } })
  // 每一笔的点也记一份：被刷新了，照样一笔一笔画回来，还能退一笔
  const at = e => { const r = pad.getBoundingClientRect(), k = P.W / r.width; return [+((e.clientX - r.left) * k).toFixed(1), +((e.clientY - r.top) * k).toFixed(1), Math.round(e.timeStamp), +e.pressure.toFixed(2)] }
  pad.addEventListener('pointerdown', e => { if (re || cur || e.button > 0) return; cur = [at(e)]; cur.id = e.pointerId; rec.push(cur) }); lift = () => { if (cur) pad.dispatchEvent(new PointerEvent('pointerup', { pointerId: cur.id })) }
  pad.addEventListener('pointermove', e => { if (re || !cur || e.pointerId !== cur.id) return; const m = e.getCoalescedEvents?.(); for (const v of m?.length ? m : [e]) { const q = at(v), l = cur[cur.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) >= .8) cur.push(q) } })         // 笔也是隔 0.8 才算一点（pen.js）
  if (ink) { replay(ink.rec); rec = ink.rec; re = false; fitPad(v) }
}
let rec = [], jt = 0, lift = null          // lift：手指还按着，就当这一笔画完了（转屏的时候，后面的点就不是同一笔了）
function replay(L) { // 把记下的点再走一遍，笔就照原来的快慢画出同一笔
  const r = pad.getBoundingClientRect(); pad.setPointerCapture = () => {}
  const go = (type, [x, y, t, p]) => { const e = new PointerEvent(type, { clientX: r.left + x, clientY: r.top + y, pointerId: 77, pressure: p, pointerType: 'touch', isPrimary: true, bubbles: false, cancelable: true }); Object.defineProperty(e, 'timeStamp', { value: t }); pad.dispatchEvent(e) }
  for (const s of L) { go('pointerdown', s[0]); for (const q of s.slice(1)) go('pointermove', q); go('pointerup', s[s.length - 1]) } delete pad.setPointerCapture
}
const fitPad = v => { const q = U * v.k / PV.q; pad.style.transformOrigin = '0 0'; pad.style.transform = `translate(${v.X - q * PV.X}px,${v.Y - q * PV.Y}px) scale(${q})` }
const jotNow = () => { clearTimeout(jt); jt = 0; return S.mode !== 'finger' || jot('finger') }, jotSoon = () => { clearTimeout(jt); jt = setTimeout(jotNow, 260) }
document.addEventListener('visibilitychange', () => { if (document.hidden && jt) jotNow() })
function fingerTiny() {
  if (S.mode !== 'finger' || busy) return; const none = !pen || pen.empty; if (HOST && none !== S.none) { S.none = none; S.t = performance.now() }
  if (HOST) return bar([none ? null : Object.assign(btn('退一笔'), { onclick: () => pen.undo() }), btn(SAY.paper, toDraw), btn('画歪了', openFix), S.dirty && !none && btn('存成图片', () => { S.ink = penInk(); toFile() })], none ? [] : [btn('画好了', fingerDone, 'go')])
  const l = [none ? btn('回到纸上', toDraw) : btn('退一笔', () => pen.undo()), btn('画歪了', openFix), btn('画好了', fingerDone, none ? 'go off' : 'go')]; if (S.dirty && !none) l.splice(2, 0, btn('存成图片', () => { S.ink = penInk(); toFile() })); if (!none) l[0].onclick = () => pen.undo(); if (tiny.classList.contains('on') && tiny.children.length === 3) tiny.replaceChildren(...l); else setTiny(l) }
// 第一笔从哪里走：蓝线自己走一段，再淡掉。真的那一笔，还是主人画
function cueLine(k) {
  const c = itemOf(S.key)?.stand?.cue; if (!c || calm) return; const f = S.f, [x, y, w, h] = f.hb, y0 = +c.match(/^M\S+ (\S+)/)[1], dy = f.own ? f.st.map(([a, b]) => (a + b) / 2 / h - y0).sort((a, b) => Math.abs(a) - Math.abs(b))[0] : 0; let i = 0; const d = c.replace(/-?\d*\.?\d+/g, v => ((i++ % 2 ? y - f.foot + (+v + dy) * h : x - f.cut + v * w)).toFixed(1)), NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path')
  s.id = 'cue'; s.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none'; p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', `rgb(${INK})`); p.setAttribute('stroke-width', 2.4 / U / k); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); s.append(p); cam.append(s)
  const L = p.getTotalLength(); p.style.strokeDasharray = L + ' ' + L; p.style.strokeDashoffset = L; p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 1500, delay: 900, easing: 'ease-in-out', fill: 'both' }).onfinish = () => { if (s.isConnected) s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 900, fill: 'both' }).onfinish = () => s.remove() }
}
function penInk() {
  const r = pen.ink({ trim: true, scale: 3 }), L = S.lefty; let c = r.canvas; if (L) c = flip(c)
  const x = L ? (PV.X - r.x - r.w) / PV.q : (r.x - PV.X) / PV.q; return { canvas: c, s: 1 / (3 * PV.q), x, y: (r.y - PV.Y) / PV.q }
}
async function fingerDone() {
  if (busy || !pen || pen.empty) return; jotNow(); busy = true; hush(); S.ink = penInk(); const ok = await save('finger'); busy = false; if (ok) return land('finger')
  S.t = performance.now(); room.classList.add('live'); fingerTiny(); say(NOT())          // 存不上：画还在，再按一次「画好了」就再存
}
// 一按就有反应：字先收起来，蓝色的断口先变回黑的。存好了才开始演
function hush() { say(''); noteE.textContent = ''; setActs(null); setTiny(null); room.classList.remove('live') }
async function leaveIt() { if (busy) return; busy = true; hush(); S.ink = S.shot = null; const ok = await save('none'); busy = false; ok ? land('none') : toDone(NOT()) }

// ---------- 两半合成一个，存进画本 ----------
function compose() {
  const f = S.f, k = S.ink, [hx, hy, hw, hh] = f.hb, b = inkBox(k), l = Math.min(hx - f.cut, b.l), t = Math.min(hy - f.foot, b.t), r = Math.max(0, b.r), low = Math.max(hy + hh - f.foot, b.b, 0), q = Math.min(1000 / Math.max(r - l, low - t), 2), w = r - l, h = low - t
  let c = mk(w * q, h * q); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(f.half, (hx - f.cut - l) * q, (hy - f.foot - t) * q, hw * q, hh * q); g.drawImage(k.canvas, (b.l - l) * q, (b.t - t) * q, (b.r - b.l) * q, (b.b - b.t) * q)
  const at = (x, y, ww, hh) => ({ x: S.lefty ? 1 - (x - l + ww) / w : (x - l) / w, y: (y - t) / h, w: ww / w, h: hh / h }); if (S.lefty) c = flip(c)
  return { thing: c, oldAt: at(hx - f.cut, hy - f.foot, hw, hh), inkAt: at(b.l, b.t, b.r - b.l, b.b - b.t), foot: clamp(-t / h, 0, 1) }
}
// 存。存上了给 true；存不上给 false，画还在手里（S.ink、S.shot），再按一次就再存
const NOT = () => HOST ? unsaved(S.err) : '没存上，再按一次。'
const save = how => S.saving = (S.saving || Promise.resolve()).then(() => saveNow(how))
async function saveNow(how) {
  S.how = how; S.sure = false; const o = how === 'none' ? {} : compose(), raw = S.ink && (S.lefty ? flip(S.ink.canvas) : S.ink.canvas), x = { how, foot: o.foot ?? 1, inkAt: o.inkAt || null, oldAt: o.oldAt || null }, shot = S.shot
  try {
    if (S.id) { const n = { ...x, ink: raw, thing: o.thing, self: o.thing }; if (!shot) await amend(S.id, n); else try { await amend(S.id, { ...n, photo: shot }) } catch { await amend(S.id, { ...n, photo: null }) } }        // 再拍一张：照片也一起换；太满了就先保住画
    else S.id = await keep({ way: way.id, item: S.key, step: itemOf(S.key).step, ...x, ink: raw || null, thing: o.thing || null, self: o.thing || null, shape: 'thing', say: TALK[S.key].after, photo: shot, extra: { flip: S.lefty } })
    S.dirty = false; S.pen = null; if (HOST) drop(slot()); if (S.shot === shot) S.shot = null; return true          // 画完了，画到一半的那份就用不着了
  } catch (e) { console.warn('没存上', e?.message); S.err = e; S.dirty = true; return false }
}
// 存不上的时候，画还可以自己带走
function toFile() { const t = compose().thing, c = mk(t.width + 60, t.height + 60), g = c.getContext('2d'); g.fillStyle = PAPER; g.fillRect(0, 0, c.width, c.height); g.drawImage(t, 30, 30); c.toBlob(b => { if (!b) return; const a = el('a'); a.href = URL.createObjectURL(b); a.download = '画另一半.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000) }, 'image/png') }

// ---------- 合上 ----------
const boxOf = () => S.how === 'none' ? restBox() : inkBox(S.ink), after = () => S.how === 'none' ? S.f.own ? '他上次是这样的。' : TA() + '本来是这样的。' : TALK[S.key].after
function land(how) {
  mode('land'); const me = ++S.go, same = () => S.go === me, e = how === 'none' ? restE : newE, f = S.f, was = PV && how === 'finger'
  say(''); setActs(null); setTiny(null); sayE.classList.remove('tap'); $('#cue')?.remove(); if (how !== 'none') mountInk(); if (pen) pen.clear(); room.classList.remove('finger', 'live'); restE.style.opacity = how === 'none' ? 1 : ''
  const v = wholeView(boxOf()); setCam(v, true); ground(boxOf()); byB.hidden = !HOST || !!f.own; const px = 1 / U / v.k, T = (n, k, o) => anim(n, k.map(([x, a, off]) => ({ transform: `translateX(${x * px}px)`, opacity: a, offset: off })), { easing: 'cubic-bezier(.45,.05,.3,1)', ...o })
  let t
  if (how === 'finger') { t = 1500; T(newE, [[0, 1, 0], [20, 1, .45], [20, 1, .72], [0, 1, 1]], { duration: t, easing: 'ease-in-out' }); T(oldE, [[0, 1, 0], [-10, 1, .45], [-10, 1, .72], [0, 1, 1]], { duration: t, easing: 'ease-in-out' }) }
  else { const far = how === 'none' ? Math.min(W * .5, 420) : 54; t = how === 'none' ? 1900 : 1750; T(e, [[far, 0, 0], [far, 0, .4], [far * .9, 1, .58], [26, 1, .8], [0, 1, 1]], { duration: t, fill: 'backwards' }); T(oldE, [[0, 1, 0], [-9, 1, .8], [0, 1, 1]], { duration: t }) }
  later(t, () => { if (!same()) return; nod(); later(520, () => say(after())); later(900, () => landed(how)) })
}
// 不想等：点一下屏幕，直接到合上的样子
function skip() { if (S.mode !== 'land' || performance.now() - S.t < 600) return; ++S.go; stop(); cam.classList.remove('move'); for (const n of [oldE, newE, restE, who, lineC]) n.getAnimations().forEach(a => a.finish()); say(after()); landed(S.how) }
room.addEventListener('pointerdown', skip)
function nod() { anim(who, [0, 2, -1.3, .5, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 820, easing: 'ease-in-out' }); anim(lineC, [0, 5, -2, 0].map(y => ({ transform: `translateY(${y / U}px)` })), { duration: 620, easing: 'ease-out' }); if (navigator.vibrate) try { navigator.vibrate(12) } catch {} }
function landed(how) {
  mode('landed'); keepAwake(false); const hold = btn(S.f.own ? '按住，看他上次的样子' : `按住，看${TA()}本来的样子`); const on = v => room.classList.toggle('peek', v)
  hold.onpointerdown = e => { hold.setPointerCapture?.(e.pointerId); on(true) }; hold.onpointerup = hold.onpointercancel = hold.onblur = () => on(false); hold.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') on(true) }; hold.onkeyup = () => on(false)
  const photo = how === 'photo'; room.classList.toggle('grab', photo)
  const tip = photo ? `没接准，就用${finger}挪一下。` : '', shot = photo ? btn(HOST ? SAY.reshoot : '再拍一张', shoot) : HOST && how === 'none' ? btn(SAY.shootLater, shoot) : null, file = S.dirty ? btn('存成图片', toFile) : null
  if (HOST) bar([shot, S.back && !redo ? btn('再画一次', () => start(S.key)) : null, file, hold], [btn(OUT, out, 'go')], tip); else { setActs([[btn(OUT, out, 'go'), shot, file], [hold]], tip); setTiny([S.f.own ? null : btn('谁画的', openWho)]) }
  if (how === 'none' && !S.back) later(2300, () => { const px = 1 / U / C.k, a = anim(restE, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${Math.min(W * .5, 420) * px}px)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.6,0,.9,.6)' }); a.onfinish = () => { restE.style.opacity = '' }; say('你的那半，在本子里。') })
}
let gone = false; addEventListener('pageshow', e => { if (e.persisted) gone = busy = false })     // 按返回键回到这一页，按钮还要能按
// 老画那半现在在屏幕哪里：那条线从这里接着演，他就不会跳一下
const standAt = () => { const r = oldE.children[1]?.getBoundingClientRect(); return r && r.width > 1 && r.right > 0 && r.left < W ? { x: r.left, y: r.top, w: r.width, h: r.height } : null }
async function out() {
  if (gone) return; gone = true; await S.saving
  if (S.dirty && !await save(S.how)) { gone = false; landed(S.how); say(NOT()); return }          // 挪过以后没存上：再按一次就再存，存上了才走
  here.set(''); leave(S.id, standAt())
}
// 「回到那条线」随时能按：正在存就等它存完，带着画走；存不上就留下来
async function goHome() {
  if (gone) return; if (busy && S.saving) { gone = true; say('存好就回去。'); const ok = await S.saving; gone = false; if (ok) out(); return }
  if (S.id && !S.dirty) return out()
  // 手指画的，每一笔都记着，随时能走。只有两种会丢：拍的那张没存上；连笔画都记不下来（浏览器不让存）
  const photo = S.dirty && S.mode !== 'finger', safe = S.mode === 'finger' ? jotNow() : !S.f || jot('draw'); if ((photo || !safe) && !S.sure) { S.sure = true; say(photo ? '画还没存上。再点一次就走。' : '画还没放上去。再点一次就走。'); return }
  gone = true; here.set(''); leave(S.id || undefined)
}
homeB.onclick = tap(goHome); otherB.onclick = tap(() => pick()); byB.onclick = tap(() => openWho())

// 刚才已经存过，这一页又被打开了（刷新、相机回来）：摆回合上的样子，不当成没画过
async function again(w) {
  S.id = w.id; S.how = w.how; const f = S.f, [hx, hy, hw, hh] = f.hb, L = S.lefty, mx = b => L ? 1 - b.x - b.w : b.x, O = w.oldAt, I = w.inkAt
  if (w.how !== 'none') { // 从存下来的两个位置，算回主人那半在哪里
    const c = await fromPNG(w.ink), ww = hw / O.w, wh = hh / O.h; S.ink = { canvas: L ? flip(c) : c, s: I.w * ww / c.width, x: hx - f.cut + (mx(I) - mx(O)) * ww, y: hy - f.foot + (I.y - O.y) * wh }; mountInk()
  }
  const b = boxOf(); setCam(wholeView(b)); ground(b); landed(w.how); say(w.how === 'none' ? '你的那半，在本子里。' : after())
}

// ---------- 照片接得不准：挪一下、捏一下 ----------
const pts = new Map(); let last = null, moved = false
const mid = () => { const a = [...pts.values()]; return a.length > 1 ? { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) } : { ...a[0], d: 0 } }, can = () => S.mode === 'landed' && S.how === 'photo' && S.ink
room.addEventListener('pointerdown', e => { if (!can() || e.button > 0 || pts.size > 1) return; room.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = mid() })
room.addEventListener('pointermove', e => { if (!pts.has(e.pointerId) || !can()) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const n = mid(), k = S.ink, q = U * C.k, d = dir(); if (n.d && last.d) zoomInk(n.d / last.d, (n.x - C.X) / q * d, (n.y - C.Y) / q); k.x += (n.x - last.x) / q * d; k.y += (n.y - last.y) / q; last = n; moved = true; mountInk() })
const zoomInk = (r, x, y) => { const k = S.ink; k.s0 ||= k.s; const s = clamp(k.s * r, k.s0 * .4, k.s0 * 2.5); r = s / k.s; k.x = x + (k.x - x) * r; k.y = y + (k.y - y) * r; k.s = s }
const up = e => { if (!pts.delete(e.pointerId)) return; if (pts.size) { last = mid(); return } if (moved && can()) settle() }; room.addEventListener('pointerup', up); room.addEventListener('pointercancel', up)
let wt = 0; room.addEventListener('wheel', e => { if (!can()) return; e.preventDefault(); const k = S.ink; zoomInk(Math.exp(-e.deltaY * .0012), k.x, k.y + k.canvas.height * k.s); mountInk(); clearTimeout(wt); wt = setTimeout(settle, 400) }, { passive: false })
function settle() { moved = false; const k = S.ink, f = S.f, b = inkBox(k), m = 40 / U, was = S.dirty; const x = clamp(k.x, -(b.r - b.l) * .6, f.w - f.cut + m), y = clamp(k.y, -(b.b - b.t) - f.hb[3] * .6, m); if (x !== k.x || y !== k.y) { k.x = x; k.y = y; mountInk() } save('photo').then(ok => { if (S.mode !== 'landed' || S.ink !== k) return; if (!ok) { landed('photo'); say(NOT()) } else if (was) { landed('photo'); say('存好了。') } }); setCam(wholeView(inkBox(k)), true); ground(inkBox(k)) }

// ---------- 自己挑一位 ----------
const PICK = HOST ? '挑一位，都只来了一半。' : '挑一位，他们都只来了一半。'
function pick(again) {
  const me = ++S.go; if (again === true) stopImgs(); mode('pick'); S.shelf = true; S.f = S.pen = null; here.set(''); keepAwake(false); measure(); cam.style.opacity = 0; otherB.hidden = true; setActs(null); setTiny(null); sayE.classList.remove('tap'); say(PICK); room.classList.remove('finger', 'live'); byB.hidden = true; noteE.textContent = ''; C = { X: 0, Y: LY, k: 1 }; ground()
  let came = 0, lost1 = 0; const all = items.filter(i => i.step === 'half' && !i.hidden), late = () => S.go === me && !came, none1 = () => { if (late()) { say('图没有到，网断了吗？'); bar([], [btn('再试一次', () => pick(true), 'go')]) } }; if (HOST) { later(2500, () => { if (late()) say('图在路上。') }); later(15000, none1) }
  const L = el('div', 'long'), scale = Math.min(big ? 1.35 : 1.15, (LY - (HOST ? 62 : wide ? H < 480 ? 60 : 130 : 130)) / 225); let x = big ? 60 : 30
  for (const it of all) {
    const s = it.stand, h = s.H * scale, w = h * s.w / s.h, b = el('button', 'one'); b.type = 'button'; b.setAttribute('aria-label', it.say); const y = LY - h * s.foot - s.up * scale; put(b, x, y, w * 1.45, h)
    const i = el('i'), cover = () => { i.style.webkitMaskImage = i.style.maskImage = `url(stand/${it.id}.b.webp)` }, p = new Image(); if (!HOST) cover(); else { b.classList.add('wait'); p.onload = () => { cover(); b.classList.remove('wait'); if (!came++ && S.go === me && performance.now() - S.t > 2500) { say(PICK); setActs(null) } }; p.onerror = () => { if (++lost1 === all.length) none1() } } pull(p, `stand/${it.id}.webp`, HOST && again === true); p.alt = ''; p.draggable = false; b.append(put(i, 0, 0, w, h), put(p, 0, 0, w, h)); let n = 0; b.insertAdjacentHTML('beforeend', `<svg style="left:0;top:0;width:${w}px;height:${h}px"><path d="${s.cue.replace(/-?\d*\.?\d+/g, v => (v * (n++ % 2 ? h : w)).toFixed(1))}"/></svg>`)
    b.onclick = tap(() => start(it.id, { show: true })); L.append(b); x += w * 1.62 + (big ? 80 : 46)
  }
  L.style.width = x + 'px'; const d = Math.min(2, devicePixelRatio || 1, 16000 / x), c = mk(x * d, 26 * d), g = c.getContext('2d'); g.scale(d, d); const y = wobble(2400, .8, HOST ? 7 : 11); penLine(g, 0, x, u => 13 + y(u), HOST ? 2.4 : 2.3, `rgb(${INK})`, 5); Object.assign(c.style, { top: LY - 13 + 'px', width: x + 'px', height: '26px' }); L.prepend(c); const at = shelf.scrollLeft; shelf.replaceChildren(L); shelf.hidden = false; shelf.scrollLeft = at
}
shelf.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); shelf.scrollLeft += e.deltaY } }, { passive: false })

// ---------- 盖上来的纸：谁画的 / 画歪了 ----------
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
// 盖着的时候，底下的按钮用键盘也走不到；收起来，回到刚才那个按钮。手机的后退键，也是先收起这一页
const under = [room, shelf, homeB, byB, otherB, low, tiny]; let unback = null, from = null
function openSheet(n) { const b = el('div', 'in'), k = el('button', 'q back'); k.type = 'button'; k.textContent = HOST ? SAY.close : '收起来'; k.onclick = closeSheet; b.append(k, n); if (HOST) { from = document.activeElement; for (const x of under) x.inert = true; unback = over(shut) } sheet.replaceChildren(b); sheet.hidden = false; sheet.scrollTop = 0; k.focus({ preventScroll: true }) }
function shut() { sheet.hidden = true; sheet.replaceChildren(); S.t = performance.now(); unback = null; if (HOST) { for (const x of under) x.inert = false; if (from?.isConnected) from.focus({ preventScroll: true }) } }
function closeSheet() { const f = unback; shut(); f?.() }
if (HOST) keys({ close: () => !sheet.hidden && (closeSheet(), true), undo: () => sheet.hidden && S.mode === 'finger' && !busy && !!pen && !pen.empty && (lift?.(), pen.undo(), true) })
else addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) closeSheet() })
function openFix() { const d = el('div'); d.append(el('h2', '', '画歪了，这三样都来得及。')); for (const f of FIXES) { const r = el('div', 'fix', f.a + f.b), p = el('p'); p.append(...clauses(f.say)); r.append(p); d.append(r) } d.append(el('div', 'more', '<p>猫头鹰是锹形蕙斋画的（1797）。右边那半是我们故意放低的，蓝色是我们加的示意。</p>')); openSheet(d) }
function openWho() {
  const f = S.f, s = f.src, d = el('div'), row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, link = u => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a>`
  d.append(el('h2', '', esc(s.title)), el('div', 'pic', `<img src="${esc(f.o.src)}" alt="没改过的原图" width="${f.o.w}" height="${f.o.h}">`), el('dl', '', row('画的人', esc(s.artist) + '，' + esc(s.artistYears)) + row('年代', esc(s.year)) + row('用什么画', esc(s.tool)) + row('你看到的', esc(s.seen)) + row('在哪里', esc(s.holder)) + row('网址', link(s.url)) + row('许可', esc(s.licence)) + row('我们改过', esc(s.changed)))) 
  d.append(el('div', 'more', '<p>上面这张是没改过的原图。</p><p>蓝色的线是我们加的，告诉你从哪里接。</p><p>没有一张图是 AI 画的。这里的句子是 AI 写的。</p><p>你的照片和画，只留在这台设备里。</p><p>字体：思源黑体，SIL 开放字体许可。</p>')); openSheet(d)
}

// ---------- 转屏、改大小 ----------
let rz = 0
function relayout() {
  if (S.mode === 'pick') return pick(); if (!S.f) { measure(); const f = HOST && FIGS[S.key.split('.')[0]]; if (f) { U = unit(f); drawLine(); setCam(edgeView()) } return } const U0 = U; measure(); const m = S.mode; U = unit()
  if (m === 'finger') { // 画到一半转屏：整张纸跟着断口走，转回来还是原样
    lift?.(); const v = fingerView(); drawLine(); setCam(v); ground(); if (!pen || pen.empty) freshPad(v); else fitPad(v)
    return
  }
  drawLine(); if (Math.abs(U / U0 - 1) > .02 && (m === 'draw' || m === 'done')) { build(); room.classList.add('live') } const b = m === 'land' || m === 'landed' || m === 'lost' ? boxOf() : null; setCam(b ? wholeView(b) : edgeView()); ground(b)
}
addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(relayout) })
for (const n of ['gesturestart', 'contextmenu']) document.addEventListener(n, e => { if (!e.target.closest?.('a')) e.preventDefault() })
document.addEventListener('touchmove', e => { if (!e.target.closest('#sheet, #shelf')) e.preventDefault() }, { passive: false })

measure()
Promise.race([document.fonts ? document.fonts.load('400 22px Half', '他') : 0, new Promise(r => setTimeout(r, 900))]).catch(() => {}).then(() => {
  return HOST ? enter() : itemOf(item) ? start(item, { finger: byFinger }) : pick()
})
// 从那条线进来。先看有没有画到一半的，再看是不是刚才已经存过，再看是不是补拍
async function enter() {
  if (document.documentElement.classList.contains('night')) $('meta[name=theme-color]').content = '#bab5ab'
  const t = paperTile(Math.min(3, devicePixelRatio || 1)); document.documentElement.style.setProperty('--tile', `url(${t.toDataURL()})`)
  const k = itemOf(item || here.get()), d = k && read(slot(k.id)); if (d) { if (!d.ink) S.lefty = !!d.lefty; S.shelf = !item; return start(k.id, d.at === 'done' && !(fresh && d.ink) ? { done: true } : { finger: byFinger || d.at === 'finger', show: fresh }) }       // 走进来的，画到一半的直接摆出来：那条线上说了「还在这里」
  const id = savedHere(), w = id && await get(id).catch(() => null); if (w && itemOf(w.item)) { S.lefty = !!w.extra?.flip; S.shelf = !item; return start(w.item, { back: w }) }
  if (!itemOf(item)) return pick(); if (redo) { const o = await get(redo).catch(() => null); if (o?.extra && 'flip' in o.extra) S.lefty = o.extra.flip }
  start(item, { done: !!redo, finger: byFinger })
}
window.__s = S
