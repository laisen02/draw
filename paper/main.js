// 放下手机画：一句话、一段几秒的示范，然后手机暗下去。碰一下，再说一句。
import { hosted, item, step, byFinger, keep, amend, leave, draft, savedHere, redo, get, ownWork, ownId, fromPNG, toPNG, MOUSE, SAY as WORDS, unsaved, keys, sit } from '../shared/room.js'
import { over } from '../shared/back.js'
import { takeDrawing } from '../shared/photo.js'
import { ballpoint } from '../shared/pen.js'
import { zoomable } from '../shared/zoom.js'
import { keepAwake } from '../shared/wake.js'
import { way, items } from './items.js'
import { CARDS, MAIN } from './cards.js'
import { INK, PAPER, board, clamp } from './hand.js'
import { trim } from './cut.js'
import { paperTile, crease } from './sheet.js'

const $ = q => document.querySelector(q), app = $('#app'), lineC = $('#line'), old = $('#old'), mine = $('#mine'), demoC = $('#demo'), base = $('#base'), pad = $('#pad'), touch = $('#touch'), low = $('#low'), tEl = $('#t'), say = $('#say'), acts = $('#acts'), dark = $('#dark'), sheet = $('#sheet'), who = $('#who'), page = $('#page'), bg = $('#bg'), BACK = hosted ? '回到那条线' : '回到线上', PUT = hosted ? '放到那条线上' : '放到线上'
const SAY = hosted ? WORDS : { ...WORDS, paper: '还是用本子', shoot: '拍下来', shootHow: '', reshoot: '再拍一张', shootLater: '', badPhoto: '这张打不开，换一张试试。', close: '收起来' }      // 六个房间一样的说法在 shared/room.js
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n }
const card = Object.hasOwn(CARDS, item) ? CARDS[item] : null, stand = card && (items.find(i => i.id === item)?.stand || card.stand) || null, dpr = () => Math.min(3, devicePixelRatio || 1)
let W = 0, H = 0, L = 0, mode = 'wait', k = -1, stopDemo = null, stopAfter = null, demoOver = false, darkT = 0, sleepT = 0, pen = null, rec = [], recOf = null, pouring = false, turning = false, busy = false, saving = null, lost = null, warned = false, gone = -9999, dips = [], dipRaf = 0, last = null, savedId = '', ownBits = null, skip = null, scene = 0, undoB = null, jotT = 0

// ---------- 那条线 ----------
const WOB = (() => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, T = [[620, 1.2], [390, .8], [170, .5], [74, .3], [31, .18]].map(([l, a]) => [6.283 / l, a, r() * 6.28]); return x => { let y = 0; for (const [f, a, p] of T) y += Math.sin(x * f + p) * a; return y } })()
const lineY = x => { let y = L + WOB(x); for (const d of dips) y += d.a * Math.exp(-((x - d.x) ** 2) / (2 * d.s * d.s)); return y }
const n1 = n => { const t = Math.sin(n * 127.1 + 311.7) * 43758.5; return t - Math.floor(t) }
function paintLine(c = lineC, color = INK) {
  const d = dpr(), h = 80, top = L - 40; if (c.width !== Math.round(W * d) || c.height !== Math.round(h * d)) { c.width = Math.round(W * d); c.height = Math.round(h * d); c.style.width = W + 'px'; c.style.height = h + 'px' }
  c.style.top = top + 'px'; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, -top * d); g.clearRect(0, top, W, h); g.strokeStyle = color; g.lineCap = g.lineJoin = 'round'; const w0 = hosted ? clamp(2.4 * unit(), 2, 3.2) : 2.3; let lw = w0
  for (let x = -2, i = 0; x < W + 2; x += 9, i++) { lw = (lw + w0 * (.84 + n1(i) * .34)) / 2; g.lineWidth = lw; g.beginPath(); g.moveTo(x, lineY(x)); for (let j = 1.5; j <= 9.5; j += 2) g.lineTo(x + j, lineY(x + j)); g.stroke() }
  g.save(); g.globalCompositeOperation = 'destination-out'; for (let x = 0, i = 0; x < W; x += 30 + n1(i * 3) * 130, i++) { const l = 5 + n1(i * 5) * 20, o = (n1(i * 7) - .5) * 1.2; g.globalAlpha = .3 + n1(i * 11) * .4; g.lineWidth = .5 + n1(i * 13) * .4; g.beginPath(); g.moveTo(x, lineY(x) + o); for (let j = 3; j < l; j += 3) g.lineTo(x + j, lineY(x + j) + o); g.stroke() } g.restore()
}
// 有重量的东西落下来，线沉一下
function dip(x, s = 60, a = 6, move = []) {
  if (calm) return; const d = { x, s, a: 0 }, t0 = performance.now(); dips.push(d)
  const go = t => { const q = Math.min(1, (t - t0) / 760); d.a = a * Math.sin(q * 9.4) * Math.exp(-q * 3.6) * (1 - q) * 1.9; for (const m of move) m.style.translate = '0 ' + (d.a * .92).toFixed(2) + 'px'; paintLine(); if (q < 1) dipRaf = requestAnimationFrame(go); else { dips = dips.filter(v => v !== d); for (const m of move) m.style.translate = ''; paintLine() } }
  dipRaf = requestAnimationFrame(go)
}
// 从那条线进来的时候：线的高度、粗细、人的大小、纸，都和那一页（home/main.js 的 size、guestSize）一样，翻过来像同一本本子
const unit = () => clamp(Math.min((L - 58) / 440, W / 390), .4, 1.7)
function measure() { W = document.documentElement.clientWidth; H = document.documentElement.clientHeight; L = Math.round(hosted ? H < 480 ? H - clamp(H * .36, 126, 170) : H - clamp(H * .335, 212, 330) : H * (H < 480 && W > 559 ? .7 : H < 700 ? .62 : .66)); document.documentElement.style.setProperty('--line', L + 'px'); if (hosted) paintPaper(); paintLine() }
function paintPaper() {
  let d = dpr(); if (W * H * d * d > 9e6) d = Math.max(1, Math.sqrt(9e6 / (W * H))); if (bg.width === Math.round(W * d) && bg.height === Math.round(H * d)) return
  bg.width = Math.round(W * d); bg.height = Math.round(H * d); put(bg, 0, 0, W, H); const g = bg.getContext('2d'), gap = 900 * unit(); g.fillStyle = g.createPattern(paperTile(d), 'repeat'); g.fillRect(0, 0, bg.width, bg.height); g.scale(d, d); for (let x = 258 * unit(); x < W + 40; x += gap) crease(g, x, 0, H, .55)
}
const put = (c, x, y, w, h) => { c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.width = w + 'px'; c.style.height = h + 'px' }
const topOf = () => card.look && W < 700 && H > W ? page.offsetTop + page.offsetHeight + 4 : H < 480 ? 34 : 56

// ---------- 字和按钮 ----------
let sayN = 0
function tell(n, t, big) { if (n.textContent === t) { if (n.id === 'say') sayN++; n.classList.remove('off'); n.classList.toggle('big', !!big); return } const id = n.id === 'say' ? ++sayN : 0; if (!n.textContent || calm) { n.textContent = t; n.classList.toggle('big', !!big); return } n.classList.add('off'); setTimeout(() => { if (id && id !== sayN) return; n.textContent = t; n.classList.toggle('big', !!big); n.classList.remove('off') }, 200) }
const btn = (t, f, c = 'q') => { const b = el('button', c, t); b.type = 'button'; b.onclick = e => { if (performance.now() - actsT > 320) f(e) }; return b }      // 连点两下，第二下不算在新换上来的按钮头上
let actsT = -999
function setActs(cls, ...list) { actsT = performance.now(); acts.className = cls; acts.replaceChildren(...list) }
function setMode(m) { mode = m; app.dataset.mode = m }

// ---------- 一句话 + 示范 ----------
// 演完了说的话。坐在电脑前的，屏幕一直亮着；要照着图画的那几张（cards.js 里的 see）也不会黑；别的会黑，黑之前一定先说一声
const HINT = MOUSE ? '点一下画面，说细一点。' : '碰一下屏幕，说细一点。', DOWN = MOUSE ? '可以看本子了。' : WORDS.screen + (card?.see ? '可以放在旁边了。' : '可以放下了。暗了，碰一下就亮。'), LATE = '图在路上。', GONE = '图没有到，网断了吗？'
let told = false, demoN = 0
// 等图：2.5 秒还没来，先说一声；二十秒还没来，就当它来不了。后来又到了，照样接着演
function waitFor(job, late, lost) { const a = setTimeout(late, 2500), b = setTimeout(lost, 2e4), end = () => { clearTimeout(a); clearTimeout(b) }; job.then(end, e => { console.warn(e?.message || e); end(); lost() }) }
const picture = (src, again) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('no picture ' + src)); i.src = src + (again ? '?' + again : '') })
async function runDemo(again) {
  stopDemo?.(); stopDemo = null; demoOver = false; bright(); const me = ++demoN, here = () => me === demoN && mode === 'card', T = topOf(), h = L + 28 - T; put(demoC, 0, T, W, h); demoC.hidden = false; demoC.style.opacity = 1
  const over = () => { if (!here()) return; demoOver = true; if (k < 0) { told = true; tell(say, DOWN, 1) } soon(k < 0 ? 6500 : 13000) }
  demoC.width = 1; if (!card.demo) { setTimeout(over, 2600); return }
  const job = Promise.all([import('./demos/' + card.demo + '.js' + (again ? '?' + me : '')), card.pic && picture(card.pic, again && me)]); let odd = false
  waitFor(job, () => { if (here() && k < 0) { odd = true; tell(say, LATE) } }, () => { if (here()) { odd = true; k = -1; tell(say, GONE, 1); cardActs('再试一次') } })
  let m, img; try { [m, img] = await job } catch { return } if (!here()) return; if (odd) { cardActs(); if (k < 0) tell(say, HINT) }
  stopDemo = m.default(demoC, { width: W, height: h, calm, line: x => lineY(x) - T, own: ownBits, img, done: over })
}
const cardActs = (t = '再看一遍') => setActs('', group(btn(SAY.byHand, () => toFinger()), card.demo && btn(t, () => { k = -1; tell(say, HINT); const lost = t !== '再看一遍'; if (lost) cardActs(); runDemo(lost) })), btn('画好了', toDone, 'main'))
function showCard() {
  setMode('card'); k = -1; touch.setAttribute('aria-label', MOUSE ? '点一下，再说一句' : '碰一下，再说一句'); old.hidden = mine.hidden = pad.hidden = base.hidden = true; touch.hidden = false; demoC.hidden = false; who.hidden = !(card.src || card.made) || !!card.look; page.hidden = !card.look; who.textContent = '谁画的'; who.onclick = openWho
  tell(tEl, card.t); tell(say, HINT); cardActs(); runDemo()
}
function more() { if (mode !== 'card') return; k = (k + 1) % (card.lines.length + 1); const end = k === card.lines.length; tell(say, end ? '就这些。' + (told && !MOUSE && !card.see ? WORDS.screen + '可以放下了。' : DOWN) : card.lines[k], 1); if (end) told = true; if (demoOver) soon(end ? 6500 : 13000) }
touch.onclick = () => mode === 'end' ? skip?.() : more(); low.onclick = e => { if (!touch.hidden && !e.target.closest('button')) touch.onclick() }

// ---------- 暗下去 ----------
const theme = c => document.querySelector('meta[name=theme-color]').content = c
const stayOn = () => { keepAwake(true); clearTimeout(sleepT); sleepT = setTimeout(() => keepAwake(false), 20 * 6e4) }      // 先不锁屏，免得要解锁；二十分钟后就随它去
const bright = () => { clearTimeout(darkT); clearTimeout(sleepT); keepAwake(false); app.classList.remove('dim') }
function soon(ms) {          // 再过多久暗下去。要照着图画的：不锁屏，一分钟没碰，只暗一点点，图还看得清
  bright(); if (MOUSE) return; if (card.see) stayOn()
  darkT = setTimeout(() => { if (mode !== 'card' || !sheet.hidden) return; if (card.see) app.classList.add('dim'); else if (!told) { told = true; tell(say, DOWN, 1); soon(6500) } else sleepNow() }, card.see ? 6e4 : ms)
}
function sleepNow() { dark.hidden = false; paintLine(dark.firstChild, '#5266a8'); dark.classList.remove('wake'); dark.getBoundingClientRect(); dark.classList.add('on'); theme('#07080a'); document.documentElement.style.background = '#07080a'; stayOn() }
function wake() { if (dark.hidden || !dark.classList.contains('on')) return; bright(); dark.classList.add('wake'); dark.classList.remove('on'); theme('#f4f6f3'); document.documentElement.style.background = ''; setTimeout(() => { if (!dark.classList.contains('on')) dark.hidden = true }, 320); more() }
dark.onclick = wake; addEventListener('keydown', e => { if (dark.classList.contains('on') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); wake() } })
keys({ close: () => !sheet.hidden && mode !== 'pick' && (closeSheet(), true), undo: () => mode === 'finger' && !!pen && !pen.empty && !turning && !saving && (pen.undo(), true) })

// ---------- 画好了：两样一样大 ----------
const oldH = () => { if (!stand) return 0; if (!hosted) return stand.H * Math.min(1.5, Math.max(.72, Math.min((L - 74) / 300, W / 390))); const h = stand.H * unit(); return h * Math.min(1, W * (W < 700 ? .74 : .4) / (h * stand.w / stand.h), (L - 60) / (h + (stand.up || 0) * unit())) }
const noWho = () => !(card.src || (hosted && card.made)), group = (...b) => { const d = el('div'); d.append(...b.filter(Boolean)); return d }
function placeOld(x, h) { if (!stand) { old.hidden = true; return 0 } const w = h * stand.w / stand.h; put(old, x, lineY(x + w / 2) - h * (stand.foot ?? 1) - (stand.up || 0), w, h); old.hidden = false; return w }
const leftOf = () => W < 700 ? 24 : Math.max(48, W * .5 - 300)
function toDone() {
  if (mode === 'done') return; if (!savedId) sit(item, true); bright(); stopDemo?.(); const was = mode; setMode('done'); touch.hidden = true; pad.hidden = base.hidden = true; page.hidden = true; who.hidden = noWho(); who.textContent = '谁画的'; who.onclick = openWho
  if (was === 'card' && !calm) demoC.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320 }).onfinish = () => { if (mode !== 'card') demoC.hidden = true }; else demoC.hidden = true
  if (placeOld(leftOf(), oldH()) && !calm) old.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 120, fill: 'backwards' })
  tell(tEl, '画在本子里了。'); if (redo) { tell(say, '翻到那一页，' + (SAY.shootHow || '拍下来。')); return setActs('one', btn(SAY.shoot, shoot, 'main')) }      // 早就画好了，现在补拍
  const A = btn(SAY.shoot, shoot, 'main'), B = btn('就留在本子里', () => finish({ how: 'none' }), 'main'), Q = btn('还没画完', showCard); tell(say, '两样都行。' + SAY.shootHow); setActs('two', ...(hosted ? [group(Q), group(A, B)] : [A, B, Q]))
}
async function shoot() {          // 已经存过的，就是再拍一张：换掉那一张，照片也一起换
  if (busy || saving) return; busy = true; const more = !!savedId; if (!more) note('done')
  try {
    const r = await takeDrawing({ hint: card.shot || '把画的那一块挪进框里', aspect: card.aspect || null, stay: !more && !redo, ground: card.line || '' })
    if (r?.stay) { busy = false; return await finish({ how: 'none' }) } if (r?.error) tell(say, SAY.badPhoto, 1); else if (r) { busy = false; return await finish({ how: 'photo', ink: r.canvas, photo: r.photo }) }
  } catch (e) { console.warn(e); tell(say, '没拍成，再试一次。') }
  if (!more) note('finger'); busy = false
}

// ---------- 用手指画 ----------
const ASK = card?.ask != null, FL = card?.finger?.lines || card?.lines || []      // ask：从第几句起是在问他，要他自己碰一下才换下一句
const padAt = () => { const T = H < 480 ? 34 : 52, h = (hosted ? low.offsetTop : Math.min(H, L + 26)) - T; put(pad, 0, T, W, h); put(base, 0, T, W, h) }
async function toFinger(back) {
  bright(); stopDemo?.(); setMode('finger'); demoC.hidden = true; mine.hidden = true; touch.hidden = true; page.hidden = true; padAt(); pad.hidden = false; base.hidden = false; base.width = 1; if (hosted && card.finger?.by) placeOld(leftOf(), oldH()); else old.hidden = true
  let n = 0, c0 = 0; k = clamp(back?.k || 0, 0, FL.length - 1); if (!pen) { pen = ballpoint(pad, { color: [28, 54, 143], width: 2.2, onend: c => { if (pouring) return; rec.length = c; pen.ended?.(c) } }); listen() }
  pen.ended = c => { canUndo(); jot(); if (c > c0 && ++n % 2 === 0 && k < (ASK ? card.ask : FL.length) - 1) tell(say, FL[++k], 1); c0 = c }
  tell(tEl, card.finger?.t || card.t); tell(say, FL[k], 1); who.hidden = hosted && noWho(); who.textContent = hosted ? '谁画的' : SAY.paper; who.onclick = hosted ? openWho : toBook
  fingerActs(card.demo === 'scribble' && btn('转一转', turn), ASK && btn('换一句', () => { k = (k + 1) % FL.length; tell(say, FL[k], 1) })); await bring(); c0 = pen.count
}
const toBook = () => { who.textContent = ''; if (jotT) jotNow(); showCard() }          // 回到纸上：笔画都收着，再点「用手指画」就回来
function fingerActs(...more) { undoB = btn('退一笔', () => pen.undo()); canUndo(); setActs('', group(undoB, hosted && btn(SAY.paper, toBook), ...more), btn('画好了', fingerDone, 'main')) }
const canUndo = () => { if (!undoB) return; undoB.disabled = pen.empty; undoB.style.opacity = pen.empty ? .35 : 1 }
function fingerDone() { if (turning) return; const c = fingerInk(); if (!c) return tell(say, '先画一笔。', 1); finish({ how: 'finger', ink: c }) }
// 每一笔的点也记一份：页面被刷新了，照原来的快慢再画一遍，还能一笔一笔退。位置从那条线算起
function listen() {
  let cur = null; const at = e => { const r = pad.getBoundingClientRect(); return [+(e.clientX - r.left).toFixed(1), +(e.clientY - r.top).toFixed(1), Math.round(e.timeStamp), +e.pressure.toFixed(2)] }, off = e => { if (cur && e.pointerId === cur.id) cur = null }
  pad.addEventListener('pointerdown', e => { if (pouring || cur || e.button > 0) return; cur = [at(e)]; cur.id = e.pointerId; rec.push(cur) })
  pad.addEventListener('pointermove', e => { if (pouring || !cur || e.pointerId !== cur.id) return; const m = e.getCoalescedEvents?.(); for (const q of m?.length ? m : [e]) cur.push(at(q)) })
  pad.addEventListener('pointerup', off); pad.addEventListener('pointercancel', off)
}
const footOf = () => L - pad.offsetTop
// 记在这台设备上：走到哪一步，还有手指画过的每一笔。有笔画就一直带着，去哪一步、去看别人，都不会丢
function note(at, o) { clearTimeout(jotT); jotT = 0; rec.length || at !== 'finger' ? draft.set({ at, k, rec, ...recOf, ...o }) : draft.clear() }
function jotNow() { clearTimeout(jotT); jotT = 0; if (!saving && !turning && mode !== 'lost' && mode !== 'end') note('finger') }
const jot = () => { clearTimeout(jotT); jotT = setTimeout(jotNow, 260) }
addEventListener('pagehide', () => { if (jotT) jotNow() }); document.addEventListener('visibilitychange', () => { if (document.hidden && jotT) jotNow() })
async function bring() {          // 把记下的笔画放回去。屏幕换了大小，就整个一起缩，脚还对着那条线
  const same = () => recOf && recOf.W === W && Math.abs(recOf.foot - footOf()) < 1; if (!rec.length) { recOf = { W, foot: footOf() }; return } if (same() && pen.count === rec.length) return
  while (mode === 'finger' && pad.width !== Math.round(pad.clientWidth * dpr())) await wait(16); if (mode !== 'finger') return      // 等画布先换好大小
  let q = rec; if (!same()) { let x = 1e9, y = 1e9, x1 = -1e9; for (const s of rec) for (const v of s) { if (v[0] < x) x = v[0]; if (v[0] > x1) x1 = v[0]; if (v[1] < y) y = v[1] } const w = x1 - x, foot = footOf(), z = Math.min(1, (W - 8) / Math.max(1, w), (foot - 4) / Math.max(1, recOf.foot - y)), nx = clamp(x * W / recOf.W, 4, Math.max(4, W - 4 - w * z)); q = moved(([a, b]) => [nx + (a - x) * z, foot - (recOf.foot - b) * z]) }
  pour(q); recOf = { W, foot: footOf() }; canUndo()
}
const wait = ms => new Promise(r => setTimeout(r, ms)), moved = f => rec.map(s => s.map(p => { const [x, y] = f(p); return [+x.toFixed(1), +y.toFixed(1), p[2], p[3]] }))
function pour(q) {          // 放回笔下
  const r = pad.getBoundingClientRect(); pouring = true; pen.clear(); pad.setPointerCapture = () => {}
  const go = (type, [x, y, t, p]) => { const e = new PointerEvent(type, { clientX: r.left + x, clientY: r.top + y, pointerId: 77, pressure: p, pointerType: 'touch', isPrimary: true, bubbles: false, cancelable: true }); Object.defineProperty(e, 'timeStamp', { value: t }); pad.dispatchEvent(e) }
  for (const s of q) { go('pointerdown', s[0]); for (const v of s.slice(1)) go('pointermove', v); go('pointerup', s[s.length - 1]) } delete pad.setPointerCapture; pouring = false; rec = q
}
function fingerInk() { if (!pen || pen.empty) return null; const c = board(pad.width, pad.height); c.getContext('2d', { willReadFrequently: true }).drawImage(pad, 0, 0); return trim(c) }
function turn() {          // 把纸转四分之一圈，转完还站在线上
  const c = turning ? null : fingerInk(); if (!c) return; jotNow(); turning = true; const d = pad.width / pad.clientWidth, foot = footOf() * d, cx = c.at.x + c.width / 2, cy = c.at.y + c.height / 2, s = Math.min(1, (foot - 10) / c.width, (pad.width - 20) / c.height), nx = clamp(cx, c.height * s / 2 + 8, pad.width - c.height * s / 2 - 8), ny = foot - c.width * s / 2 - 2
  const draw = q => { base.width = pad.width; base.height = pad.height; const g = base.getContext('2d'), e = q * q * (3 - 2 * q), z = 1 + (s - 1) * e; g.translate(cx + (nx - cx) * e, cy + (ny - cy) * e); g.rotate(e * Math.PI / 2); g.scale(z, z); g.drawImage(c, -c.width / 2, -c.height / 2) }
  const L1 = moved(([x, y]) => [nx / d - (y - cy / d) * s, ny / d + (x - cx / d) * s]); draw(0); pouring = true; pen.clear(); pouring = false; pad.style.pointerEvents = 'none'; const t0 = performance.now(), end = () => { turning = false; pad.style.pointerEvents = ''; if (mode !== 'finger') { rec = L1; return } pour(L1); base.width = 1; canUndo(); tell(say, card.lines[2], 1); k = 2; jot() }
  const go = t => { const q = calm ? 1 : Math.min(1, (t - t0) / 700); draw(Math.max(0, q)); q < 1 ? requestAnimationFrame(go) : end() }; requestAnimationFrame(go)
}

// ---------- 先存，再演 ----------
// thing：老画那位（和 stand 同一张图、同一个裁法）和主人画的，肩并肩站着
const him = async () => { if (stand && !old.naturalWidth) await Promise.race([old.decode().catch(() => {}), wait(3000)]); return old.naturalWidth ? stand : null }          // 老画那位的图一直没来：最多等三秒，先把主人画的存好
async function compose(ink) {
  const stand = await him(), a = ink.width / ink.height, K = card.kind || 'card', oh = stand ? stand.H : 0, ow = stand ? oh * stand.w / stand.h : 0, gap = stand ? (card.gap ?? 14) : 0
  let mh = K === 'one' ? (stand ? oh * .78 : 170) : stand ? oh * .9 : 230, mw = mh * a; const most = stand ? Math.max(150, 350 - ow - gap) : 320; if (mw > most) { mw = most; mh = mw / a }
  const tw = ow + gap + mw, th = Math.max(oh, mh), z = Math.min(3, 1000 / Math.max(tw, th)), c = board(tw * z, th * z), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'
  if (stand) g.drawImage(old, 0, (th - oh) * z, ow * z, oh * z)
  g.drawImage(small(ink, mw * z, mh * z), (ow + gap) * z, (th - mh) * z, mw * z, mh * z)
  return { thing: c, oldAt: stand ? { x: 0, y: (th - oh) / th, w: ow / tw, h: oh / th } : null, inkAt: { x: (ow + gap) / tw, y: (th - mh) / th, w: mw / tw, h: mh / th }, u: { tw, th, ow, oh, mw, mh, gap } }
}
function small(c, w, h) { let s = c; while (s.width > w * 2.2) { const n = board(s.width / 2, s.height / 2), g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, n.width, n.height); s = n } return s }
// 先存。存过的就换掉那一张。存不上返回 { error }，画还在手里
async function store({ how, ink = null, photo = null }) {
  const said = (card.done || {})[how === 'none' ? 'none' : 'photo'] || (how === 'none' ? '它在你的本子里。' : '他站上来了。'), K = card.kind || 'card', rec = { way: 'paper', step: step || item, how, say: said, shape: K === 'card' ? 'card' : 'thing', photo }
  try {
    let r = null, me = ink; if (ink) { if (how === 'photo') me = trim(ink) || ink; r = await compose(me); Object.assign(rec, { ink: me, thing: r.thing, self: K === 'one' ? me : null, inkAt: r.inkAt, oldAt: r.oldAt, foot: 1 }) }
    if (savedId) { try { await amend(savedId, rec) } catch (e) { if (!rec.photo) throw e; await amend(savedId, { ...rec, photo: null }) } } else savedId = await keep(rec)      // 满了：先保住画，照片不要了
    return { me, u: r?.u, said, how }
  } catch (e) { console.warn('save', e?.message); return { error: e || new Error('save') } }
}
async function finish(o) {
  if (saving) return; if (jotT) jotNow(); saving = store(o); const slow = setTimeout(() => tell(say, '正在存。', 1), 900), r = await saving; clearTimeout(slow); saving = null
  if (r.error) return failed(o, r.error); lost = null; last = r; rec = []; pen?.clear(); clearTimeout(jotT); jotT = 0; reveal(true)
}
function failed(o, e) {            // 没存上：画还在这一屏，再按一次就再存。走开也不丢：手指画的记着每一笔，拍的记着剪下来的那一张
  warned = false; if (!o.ink) return tell(say, unsaved(e), 1)
  lost = o; const pic = btn('存成图片', () => savePic(o.ink))
  if (o.how === 'finger') { fingerActs(pic); jot() } else { still(); note('lost', { ink: o.ink.toDataURL('image/webp', .9), id: savedId || undefined }); setActs('', group(pic), btn('再存一次', () => finish(o), 'main')) }
  tell(say, unsaved(e), 1)
}
async function still() { setMode('lost'); touch.hidden = pad.hidden = base.hidden = page.hidden = demoC.hidden = true; stopAfter?.(); tell(tEl, '画还在这里。'); const me = trim(lost.ink) || lost.ink, { u } = await compose(me); if (mode === 'lost') land(me, u) }
async function savePic(c) {        // 手机上走分享，电脑上直接下载
  const m = Math.round(Math.max(c.width, c.height) * .06) + 10, b = board(c.width + m * 2, c.height + m * 2), g = b.getContext('2d'); g.fillStyle = PAPER; g.fillRect(0, 0, b.width, b.height); g.drawImage(c, m, m); const f = new File([await toPNG(b)], '我画的.png', { type: 'image/png' })
  try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return } } catch (e) { if (e.name === 'AbortError') return }
  const a = el('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4)
}
// 老画那位和主人画的，一起站到线上
function land(me, u) { const z = Math.min((W - 40) / u.tw, (L - 66) / u.th, 1.6), x = (W - u.tw * z) / 2; placeOld(x, u.oh * z); const mw = u.mw * z, mh = u.mh * z, mx = x + (u.ow + u.gap) * z, my = lineY(mx + mw / 2) - mh, d = dpr(), s = small(me, mw * d, mh * d); mine.width = Math.round(mw * d); mine.height = Math.round(mh * d); mine.getContext('2d').drawImage(s, 0, 0, mine.width, mine.height); put(mine, mx, my, mw, mh); mine.hidden = false; return { mx, mw } }
function reveal(play) {            // 点一下屏幕，就直接走完
  const id = ++scene, now = () => id === scene; setMode('end'); stopAfter?.(); stopAfter = null; for (const e of [old, mine]) for (const a of e.getAnimations()) a.cancel()
  pad.hidden = base.hidden = page.hidden = true; demoC.hidden = true; who.hidden = noWho(); who.textContent = '谁画的'; who.onclick = openWho; const { me, u, said, how, seen } = last; let told = false; play &&= !calm
  const words = () => { if (!now() || told) return; told = true; skip = null; touch.hidden = true; tell(tEl, said); tell(say, card.next || ''); const go = btn(PUT, e => { e.target.disabled = true; leave(savedId, boxNow()) }, 'main'), q = [how === 'photo' ? btn(SAY.reshoot, shoot) : how === 'none' && SAY.shootLater && btn(SAY.shootLater, shoot), seen && !redo && btn('再画一个', () => { savedId = ''; last = null; showCard() })].filter(Boolean); q.length ? setActs('', group(...q), go) : setActs('one', go) }
  skip = play ? () => reveal(false) : null; touch.hidden = !play; touch.setAttribute('aria-label', '碰一下，直接看画好的样子')
  if (me) {
    const { mx, mw } = land(me, u); if (!play) return words(); tell(tEl, ''); tell(say, ''); setActs('one')
    if (stand) old.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, fill: 'backwards' })
    const a = mine.animate([{ transform: 'translateY(-64px) rotate(-2deg)', opacity: 0 }, { transform: 'translateY(-46px) rotate(-1.4deg)', opacity: 1, offset: .34 }, { transform: 'none', opacity: 1 }], { duration: 760, delay: 480, easing: 'cubic-bezier(.5,0,.75,.55)', fill: 'backwards' })
    a.onfinish = () => { if (!now()) return; dip(mx + mw / 2, Math.max(46, mw * .42), 7, [mine]); setTimeout(words, 420) }
  } else {
    mine.hidden = true; const x = leftOf(), w = placeOld(x, oldH()), x0 = x + w + 12, T = H < 480 ? 34 : 56, h = L + 28 - T; if (play) { tell(tEl, said); tell(say, ''); setActs('one'); setTimeout(words, 6500) } else words()
    const sink = () => { if (!play || !now()) return words(); dip(x + Math.max(60, w / 2), 60, 5, stand ? [old] : []); setTimeout(words, 700) }
    if (!card.demo) return sink()
    import('./demos/' + card.demo + '.js').then(m => { if (!now()) return; if (!m.after) return sink(); put(demoC, 0, T, W, h); demoC.hidden = false; stopAfter = m.after(demoC, { width: W, height: h, calm: !play, line: q => lineY(q) - T, x0, x1: W - 14, H: oldH(), dip: q => { if (play) dip(q, 40, 4) }, done: words }) }).catch(words)
  }
}
// 老画那位现在在屏幕上哪里：回到那条线，他从这里接着动
const boxNow = () => { if (old.hidden || !old.naturalWidth || !items.some(i => i.id === item)) return null; const r = old.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }

// ---------- 谁画的、老书里的那一页 ----------
let opener = null
const under = on => { for (const n of app.children) if (n !== sheet) n.inert = on }          // 盖着一页的时候，Tab 键走不到底下去
function openSheet(...nodes) { const i = el('div', 'in'); i.append(btn(SAY.close, closeSheet, 'back'), ...nodes); sheet.replaceChildren(i); if (sheet.hidden) opener = document.activeElement; sheet.hidden = false; under(true); sheet.scrollTop = 0; if (mode !== 'pick') { i.firstChild.focus({ preventScroll: true }); if (hosted) unsheet ||= over(() => { unsheet = null; closeSheet() }) } clearTimeout(darkT) }          // 手机的后退键也只收起它；自己挑的那一页不算
let unsheet = null
function closeSheet() { const f = unsheet; unsheet = null; f?.(); sheet.hidden = true; under(false); opener?.focus?.({ preventScroll: true }); if (mode === 'card' && demoOver) soon(9000) }
// 盖上来的那一页里的图没到：老实说，可以再试
function pictured(im, src) { im.onerror = () => { const p = el('div', 'gone', GONE); p.append(btn('再试一次', () => { p.replaceWith(im); im.src = src + '?' + Date.now() })); im.replaceWith(p) }; im.src = src; return im }
function openWho() {
  const n = [], c = card
  if (c.look) { const f = el('div', 'pict'), im = new Image(); im.alt = c.look.cap; im.width = c.look.w; im.height = c.look.h; f.append(im); n.push(f, el('p', 'lead', c.look.say)); zoomable(f, pictured(im, c.look.img), { max: 6, tap: 3 }) }
  else if (stand) { const im = new Image(); im.alt = ''; im.className = 'fig'; n.push(im); pictured(im, '../' + stand.img) }
  for (const s of c.src || []) { const d = el('dl'), row = (a, b, u) => { if (!b) return; const r = el('div'), v = el('dd'); if (u) { const l = el('a', '', b); l.href = u; l.target = '_blank'; l.rel = 'noopener'; v.append(l) } else v.textContent = b; r.append(el('dt', '', a), v); d.append(r) }
    row('这位', s.who); row('谁画的', s.artist); row('在哪本书', s.title); row('用什么画', s.tool); row('书在哪里', s.holder, s.url); row('能不能用', s.licence); row('我们改了', s.changed); n.push(d) }
  if (c.made) n.push(el('p', 'note', c.made)); openSheet(...n)
}

// ---------- 自己挑 ----------
function pick() {
  setMode('pick'); const go = id => location.replace('?' + (hosted ? 'h=1&' : '') + 'i=' + id), n = [el('h2', '', way.name), el('p', 'lead', MOUSE ? way.line.replace('手机', '屏幕') : way.line)]
  for (const id of MAIN) { const c = CARDS[id]; if (c.todo) continue; const s = items.find(i => i.id === id)?.stand, b = el('button', 'row'), f = el('span', 'f'), x = el('span', 'x'); b.type = 'button'; if (s) { const im = new Image(); im.src = '../' + s.img; im.alt = ''; f.append(im) } x.append(el('b', '', c.t)); b.append(f, x); b.onclick = () => go(id); n.push(b) }
  openSheet(...n); const b = sheet.querySelector('.back'); b.textContent = BACK; b.onclick = () => leave()
}

// 随时能回去。正在存，就等它存完，带着它走。画了一半的、没存上的，都记在这台设备上，下次进来还在；连记都记不下，才先说一声
$('#back').textContent = BACK
$('#back').onclick = async () => {
  if (performance.now() - gone < 1500) return; gone = performance.now(); if (saving && (await saving).error) { gone = -9999; return }
  if (mode === 'lost') { if (!draft.get()?.ink && !warned) { warned = true; gone = -9999; return tell(say, '还没存上。再按一次回去，这张就没了。', 1) } } else note('finger')
  leave(savedId || undefined, savedId ? boxNow() : null)
}
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => {
  const w0 = W, h0 = H; measure(); if (w0 === W && Math.abs(h0 - H) < 2) return
  if (dark.classList.contains('on')) paintLine(dark.firstChild, '#5266a8')
  if (mode === 'card') { if (!demoOver && W === w0) return; runDemo() } else if (mode === 'done') placeOld(leftOf(), oldH()); else if (mode === 'end') reveal(false); else if (mode === 'lost') still(); else if (mode === 'finger') { padAt(); if (!old.hidden) placeOld(leftOf(), oldH()); bring() }
}, 160) })
addEventListener('pageshow', e => { if (e.persisted) { const b = acts.querySelector('button:disabled'); if (b) b.disabled = false } })
document.addEventListener('gesturestart', e => e.preventDefault())

pad.setAttribute('aria-label', SAY.byHand + '的地方'); measure()
if (!card) pick()
else {
  document.title = card.t; if (stand) { old.src = '../' + stand.img; old.decode?.().catch(() => {}) }
  if (card.look) { const im = new Image(); im.src = card.look.img.replace('.webp', '.s.webp'); im.alt = ''; im.width = 380; im.height = Math.round(380 * card.look.h / card.look.w); im.onerror = () => im.remove(); page.prepend(im); page.lastChild.textContent = card.look.cap; page.setAttribute('aria-label', card.look.cap); page.onclick = openWho }
  if (ownId) try { const w = await ownWork(); if (w) ownBits = { self: w.self && await fromPNG(w.self), thing: w.thing && await fromPNG(w.thing) } } catch (e) { console.warn(e) }
  const d = draft.get(), id = d ? '' : savedHere(), w = id && await get(id).catch(() => null)      // 存好以后会清掉草稿，所以有草稿就是更新的
  if (d?.rec?.length) { rec = d.rec; recOf = { W: d.W, foot: d.foot } }
  if (w) { savedId = id; const me = w.ink && w.how !== 'none' ? await fromPNG(w.ink) : null; last = { me, u: me && (await compose(me)).u, said: w.say, how: w.how, seen: true }; reveal(false) }      // 刚才已经画好了，又被重新打开
  else if (d?.at === 'lost' && d.ink) { const ink = await picture(d.ink).then(i => { const c = board(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c }); savedId = d.id || ''; demoC.hidden = true; failed({ how: 'photo', ink }) }      // 上次拍好了没存上
  else if (d?.at === 'done' || redo) { demoC.hidden = true; toDone() } else if (rec.length) toFinger(d); else if (byFinger) toFinger(); else showCard()
}
