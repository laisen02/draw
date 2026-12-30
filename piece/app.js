import { SHEETS, PIECES, EXTRA, GROUPS, OOPS, EXTRA_SRC, CARD, howMuch } from './data.js'
import { makeStage } from './stage.js'
import { takeDrawing } from '../shared/photo.js'
import { ballpoint } from '../shared/pen.js'
import { scribble } from './brush.js'
import { fitCard } from './fit.js'
import { zoomable } from '../shared/zoom.js'
import { keepAwake } from '../shared/wake.js'
import { rimPath, cardOf } from './card.js'
import { drawLine, paperURL, lineAt, sideways } from './paper.js'
import { strokes, play } from './strokes.js'
import { hosted, item, step as wish, state, byFinger, ownId, redo, keep as store, amend, leave, draft, list, get, savedHere, fromPNG, MOUSE as mouse, SAY, unsaved, keys, sit } from '../shared/room.js'
import { over } from '../shared/back.js'
import { keyOf, read, write, drop } from '../shared/draft.js'

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)]
const app = $('#app'), table = $('#table'), world = $('#world'), draw = $('#draw'), card = $('#card'), hold = $('#hold')
const wait = ms => new Promise(r => setTimeout(r, ms)), clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const mem = { get(k) { try { return localStorage.getItem('ddx-piece-' + k) } catch { return null } }, set(k, v) { try { localStorage.setItem('ddx-piece-' + k, v) } catch {} } }
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const PEN = [38, 66, 170], INK = [23, 23, 26]
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e }
const btn = (txt, fn, cls) => { const b = el('button', cls, txt); b.onclick = fn; return b }
// 手指一抬就算按下。用力来回涂之后，有的浏览器要等一秒才肯给 click
const press = (b, fn) => { let at = -1e4; b.addEventListener('pointerup', e => { const r = b.getBoundingClientRect(); if (e.clientX < r.left - 6 || e.clientX > r.right + 6 || e.clientY < r.top - 6 || e.clientY > r.bottom + 6) return; at = performance.now(); fn() }); b.addEventListener('click', () => { if (performance.now() - at > 700) fn() }) }

// ——— 从线上来的时候（网址有 h）———
// item 是哪一块，wish 是哪一步玩法。没有 h 的话，下面这些都不动，和样品一样
const task = hosted ? PIECES[item] || EXTRA[item] || null : null, ownCut = hosted && !task && (/^frame\./.test(item) || wish === 'frame') ? SHEETS[item.slice(6)] || SHEETS.street : null
const looking = hosted && !task && !ownCut && (wish === 'look' || state === 'look'), direct = !!(task || ownCut || looking)
const known = p => PIECES[p.id] || EXTRA[p.id], ways = p => PIECES[p.id] ? (p.black ? 'black' : 'follow') : EXTRA[p.id] ? p.step : 'frame'
const modeOf = p => task && p.id === task.id && (wish === 'minute' || wish === 'guess') ? wish : task && p.id === task.id ? ways(p) : ways(p) === 'frame' ? 'frame' : '' // 顺路又画了旁边的，就按普通的来
let kept = null, keptP = null, keptHow = '', saving = null, gone = false, guessed = false, still = 0, log = null, logT = 0, outer = null, outLog = null
// 随时能走。正在存就等它存完，带着它走；没存上就留下来，画还在
async function out() {
  if (gone) return; gone = true; let box = seat(); if (saving) { await Promise.race([saving, wait(8000)]); if (failed) { gone = false; return } box = seat() || box }
  if (log) jot(); if (!$('#held') && !again1) { if (cur && cur !== keptP && left(cur) && (slot(cur) === KEY0 || !known(cur) || !item)) note('finger'); else if (cur || !draft.get()?.ink) draft.clear() }
  keepAwake(false); leave(kept || undefined, box)
}
// 手指画过的笔画：每一块各记各的，去画在本子里、去看别的一块、关掉这一页，都还在。只有「退一笔」和画完了才会少。bag：手里也留一份，万一记不进去
const bag = {}, KEY0 = keyOf('piece', item || (wish && '~' + wish), ownId, redo), slot = p => keyOf('piece', p.id)
const left = p => { if (!hosted || redo) return null; if (bag[p.id]) return bag[p.id]; const v = read(slot(p)); return v?.pen?.length && v.p === p.id ? { pen: v.pen, out: v.out } : null }
// 走到哪一步。手机把页面丢掉了，回来还能接着。这一块自己的那格放笔画；这个房间的那格（KEY0）写着停在哪一块、哪一步
function note(at, n, o) {
  if (!hosted || !cur) return; clearTimeout(logT); logT = 0; const me = left(cur), v = { at, n, p: cur.id, s: cur.sheet, r: cur.r, ...o }, own = slot(cur) === KEY0
  if (me && !own) write(slot(cur), { ...v, at: 'finger', ink: undefined, ...me }); if (at === 'finger' && !me) return draft.clear(); draft.set(own ? { ...v, ...me } : { ...v, ink: v.ink || (me ? 1 : undefined) })
}
function jot() {
  clearTimeout(logT); logT = 0; if (!log || !finger || !cur || saving) return; const pen = log.list.filter(s => !cur.black || s.length > 1), out = outLog ? outLog.list : left(cur)?.out
  if (pen.length) bag[cur.id] = { pen, out: out?.length ? out : undefined }; else spent(cur); note('finger')
}
const spent = p => { delete bag[p.id]; drop(slot(p)) }, jotSoon = () => { clearTimeout(logT); logT = setTimeout(jot, 260) }
if (hosted) { addEventListener('pagehide', () => { if (logT && !gone) jot() }); document.addEventListener('visibilitychange', () => { if (document.hidden && log && !gone) jot() }) }
// 等图：2.5 秒还没来，先说一声；二十秒还没来，就当它来不了。后来又到了，照样接着走
const LATE = '图在路上。', GONE = '图没有到，网断了吗？'
function waitFor(job, late, lost) { const a = setTimeout(late, 2500), b = setTimeout(lost, 2e4), end = () => { clearTimeout(a); clearTimeout(b) }; job.then(end, e => { console.warn(e?.message || e); end(); lost() }); return job }
// 站在线上等的那张卡片（stand 那张图），现在在屏幕上哪里。看不见就不说
const FRAMES = ['street', 'pines', 'hunt'] // 自己框的，只有这三幅是整幅站在线上等的（items.js 的 frame.*）；别的大画，说框的那一块
function seat() {
  if (!kept || !keptP) return null; let r, l
  if (world.hidden) { if (draw.hidden || cur !== keptP || !known(keptP)) return null; const b = card.getBoundingClientRect(), a = app.getBoundingClientRect(); r = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height } }
  else { if (!stage || !sheet || sheet.id !== keptP.sheet) return null; const c = stage.cam, q = known(keptP) || !FRAMES.includes(keptP.sheet) ? keptP.r : { x: 0, y: 0, w: 1, h: stage.aspect }; r = { x: c.x + q.x * c.s, y: c.y + q.y * c.s, w: q.w * c.s, h: q.h * c.s } }
  const p = r.w * 2 / (r.w > r.h ? 236 : 146), x = r.x + r.w / 2, y = r.y + r.h / 2; if (x < 0 || y < 0 || x > app.clientWidth || y > app.clientHeight) return null // 图的四边各留了 2（card.js）
  return { x: r.x - p, y: r.y - p, w: r.w + p * 2, h: r.h + p * 2 }
}
let showWho = {} // 大画上的「谁画的」，从那条线上来才有
const homeBtn = () => btn(kept ? '放到那条线上' : '回到那条线', out, 'go')
const hush1 = () => { if (hosted) still = performance.now() + 420 } // 换了一屏：手快多点的那一下不算
if (hosted) for (const k of ['click', 'pointerup']) document.addEventListener(k, e => { if (performance.now() < still && e.target.closest?.('.foot')) { e.stopPropagation(); e.preventDefault() } }, true)
if (hosted) addEventListener('pageshow', e => { if (e.persisted && gone) location.reload() })
// 以前画过的，都留在大画里
const saved = hosted ? list().then(l => l.filter(w => w.way === 'piece' && w.hasInk && w.extra && w.extra.frame && SHEETS[w.extra.sheet])).catch(() => []) : null, oldOf = {}
const old = s => oldOf[s.id] ||= (async () => {
  const l = []; for (const v of await saved) if (v.extra.sheet === s.id && v.id !== kept && v.id !== redo) try { const w = await get(v.id), p = PIECES[w.extra.piece], r = w.extra.frame; if (p?.black) await prepare(p); const mine = await fromPNG(w.ink); l.push({ r, id: w.extra.piece, how: w.how, mine, keep: keepOf({ r, black: p?.black, keepImg: p?.keepImg }, w.how, mine), baked: true }) } catch (e) { console.warn(e) }
  if (!l.length) return; const im = await Promise.all([load(s.img), load(s.paper)]); photoOf[s.id] = bakeOn(s, ...im, l); for (const d of l) d.mine = d.keep = null; (drawnOn[s.id] = drawnOn[s.id] || []).unshift(...l)
})().catch(e => { delete oldOf[s.id]; throw e })

// ——— 图 ———
const cache = new Map(), tries = {}
function load(src) { if (!cache.has(src)) cache.set(src, (async () => { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = src + (tries[src] ? '?' + tries[src] : ''); await i.decode(); tries[src] = 0; return i })().catch(e => { cache.delete(src); throw e })); return cache.get(src) }
const anew = (...l) => { for (const u of l) if (u && tries[u] !== 0) { cache.delete(u); tries[u] = (tries[u] || 0) + 1 } }, anewSheet = s => { delete oldOf[s.id]; anew(s.img, s.paper) }, anewPiece = p => p?.img && anew(p.img, ...p.black ? ['keep', 'in', 'out'].map(k => p.img.replace('.webp', '.' + k + '.webp')) : []) // 再要一次
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }
const blobURL = c => new Promise(r => c.toBlob(b => r(URL.createObjectURL(b))))
const maskVar = (e, url) => e.style.setProperty('--m', 'url("' + new URL(url, location.href).href + '")')
function tint(img, rgb, w = img.naturalWidth || img.width, h = img.naturalHeight || img.height) { const c = canvas(w, h), g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgb(' + rgb + ')'; g.fillRect(0, 0, c.width, c.height); return c }
const photoOf = {}              // 画过的小块会烙进大画里，下次还在
const drawnOn = {}              // 每幅大画上已经画过的块
async function sheetImgs(s) { if (saved) await old(s); const [a, b] = await Promise.all([load(s.img), load(s.paper)]); return [photoOf[s.id] || a, b] }

// 从大画里现裁一块：除以纸色，留下墨
async function cutInk(s, r) {
  const [ph, pa] = await Promise.all([load(s.img), load(s.paper)]), W = r.o === 'l' ? 1240 : 860, H = Math.round(W * r.h / r.w), c = canvas(W, H), g = c.getContext('2d', { willReadFrequently: true })
  g.imageSmoothingQuality = 'high'; g.drawImage(ph, r.x * s.w, r.y * s.w, r.w * s.w, r.h * s.w, 0, 0, W, H); const A = g.getImageData(0, 0, W, H), p = A.data
  const k = canvas(W, H), q = k.getContext('2d', { willReadFrequently: true }), f = pa.naturalWidth; q.imageSmoothingQuality = 'high'; q.drawImage(pa, r.x * f, r.y * f, r.w * f, r.h * f, 0, 0, W, H); const B = q.getImageData(0, 0, W, H).data
  for (let i = 0; i < p.length; i += 4) {
    const a = p[i] / Math.max(8, B[i]), b = p[i + 1] / Math.max(8, B[i + 1]), d = p[i + 2] / Math.max(8, B[i + 2]), t = clamp((1 - Math.min(a, b, d) * .35 - (a + b + d) * .21667 - .12) / .38, 0, 1)
    p[i] = INK[0]; p[i + 1] = INK[1]; p[i + 2] = INK[2]; p[i + 3] = t * t * (3 - 2 * t) * 255
  }
  g.putImageData(A, 0, 0); return c
}
// 最黑的那几块：缩到很小就是“每处有多黑”，取最黑的约六分之一
async function darkMask(img, o, thin) { // thin：只有线、没有大片黑的画
  const w = o === 'l' ? 58 : 36, h = o === 'l' ? 36 : 58, c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }), m = canvas(w * 4, h * 4), mg = m.getContext('2d')
  mg.imageSmoothingQuality = g.imageSmoothingQuality = 'high'; mg.drawImage(img, 0, 0, m.width, m.height); g.drawImage(m, 0, 0, w, h); const p = g.getImageData(0, 0, w, h).data; let v = new Float32Array(w * h); for (let i = 0; i < v.length; i++) v[i] = p[i * 4 + 3]
  const at = (a, x, y) => a[clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)]
  for (let k = 0; k < 2; k++) { const q = new Float32Array(v.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += at(v, x + i, y + j) * (i || j ? (i && j ? 1 : 2) : 4); q[y * w + x] = s / 16 } v = q }
  const thr = Math.max(thin ? 26 : 62, [...v].sort((a, b) => a - b)[Math.floor(v.length * (thin ? .76 : .82))]), low = thr - 12, seen = new Uint8Array(v.length)
  for (let s = 0; s < v.length; s++) { if (seen[s] || v[s] <= low) continue; const q = [s]; seen[s] = 1; for (let i = 0; i < q.length; i++) { const x = q[i] % w, y = q[i] / w | 0; for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { const k = b * w + a; if (a >= 0 && b >= 0 && a < w && b < h && !seen[k] && v[k] > low) { seen[k] = 1; q.push(k) } } } if (q.length < (thin ? 8 : 22)) for (const k of q) v[k] = thr - 30 } // 零星的小黑点不算，只留成片的
  const K = 7, O = canvas(w * K, h * K), og = O.getContext('2d'), d = og.createImageData(O.width, O.height)
  for (let y = 0; y < O.height; y++) for (let x = 0; x < O.width; x++) { const fx = (x + .5) / K - .5, fy = (y + .5) / K - .5, ix = Math.floor(fx), iy = Math.floor(fy), ax = fx - ix, ay = fy - iy; d.data[(y * O.width + x) * 4 + 3] = 255 * smooth(thr - 12, thr + 10, (at(v, ix, iy) * (1 - ax) + at(v, ix + 1, iy) * ax) * (1 - ay) + (at(v, ix, iy + 1) * (1 - ax) + at(v, ix + 1, iy + 1) * ax) * ay) }
  og.putImageData(d, 0, 0); return blobURL(O)
}

// ——— 台面 ———
let group = +(mem.get('group') || 0) % GROUPS.length, finger = false
const minText = m => '大约 ' + m + ' 分钟'
function lead() { $('#lead').innerText = finger ? (mouse ? '点一块，\n用鼠标画。' : '点一块，\n用手指画。') : '挑一块，\n画进\n本子里。'; $('#finger').textContent = finger ? '有纸笔了，画在本子上' : (mouse ? '手边没有纸笔？先用鼠标试' : '手边没有纸笔？先用手指试') }
function lay() {
  const t = $('#trio'); t.innerHTML = ''
  GROUPS[group].forEach((id, i) => {
    const p = PIECES[id], b = el('button', 'pc ' + p.o + (i ? ' small' : ' big')), pl = el('span', 'plate'), ink = el('i'); b.dataset.id = id
    maskVar(ink, p.img); pl.append(ink); pl.style.setProperty('--d', [.05, .32, .5][i] + 's'); b.setAttribute('aria-label', minText(p.min) + '的一块'); b.append(pl, el('span', 'min', hosted ? (p.min < 10 ? '几分钟' : p.min < 20 ? '十几分钟' : '可以画很久') : i ? minText(p.min) : '大约\n' + p.min + ' 分钟')); if (hosted) { const [w, h] = p.o === 'l' ? [236, 149] : [149, 236]; pl.insertAdjacentHTML('beforeend', '<svg class="rim l" preserveAspectRatio="none" viewBox="0 0 ' + w + ' ' + h + '"><path d="' + rimPath(w, h) + '"/></svg>') } b.onclick = () => open(p, pl)
    load(p.img).then(() => pl.classList.add('on'), () => pl.classList.add('on')); t.append(b)
  })
  requestAnimationFrame(placeLead)
}
function placeLead() { // 那句话站在大块旁边
  const b = $('.pc.big .plate'); if (!b) return; const r = b.getBoundingClientRect(), a = app.getBoundingClientRect(), l = $('#lead'), wide = a.width > a.height
  l.style.top = r.top - a.top - 5 + 'px'; if (wide) { l.style.left = 'auto'; l.style.right = a.right - r.left + 22 + 'px'; l.style.textAlign = hosted ? 'left' : 'right' } else { l.style.right = 'auto'; l.style.left = r.right - a.left + (a.width > 700 ? 28 : 16) + 'px'; l.style.textAlign = 'left' }
}
const swap = async to => { $('#trio').classList.add('off'); $$('.plate').forEach(p => { p.style.animation = 'none'; p.style.transition = 'opacity .22s'; p.style.opacity = 0 }); await wait(230); group = to; mem.set('group', group); $('#trio').classList.remove('off'); lay() }
$('#swap').onclick = () => swap((group + 1) % GROUPS.length)
$('#finger').onclick = async () => { // 没有纸笔：直接去最好玩的那一块
  if (cur) return; finger = !finger; if (!finger) return lead(); const g = GROUPS.findIndex(l => l.includes('sheep')); if (g !== group) { await swap(g); await wait(calm ? 0 : 500) } open(PIECES.sheep, $('.pc[data-id=sheep] .plate')).then(lead)
}
$('#exit').onclick = () => { if (hosted) return out(); parent !== window ? parent.postMessage({ type: 'ddx-exit' }, '*') : (location.href = '../') }
$('#credits').onclick = () => credits()
$('#stroll').onclick = () => stroll(PIECES[GROUPS[group][0]].sheet)

// ——— 跟着画 ———
let cur = null, step = 0, pen = null, realK = +(mem.get('mm') || 0), seq = 0
const isWide = () => app.clientWidth > app.clientHeight, TOP = 48
function cardRect(o) { // 小块在屏幕上的位置，镜头和画面都用它
  if (hosted) { // 站在那条线上
    const W = app.clientWidth, H = app.clientHeight, L = lineAt(W, H), S = sideways(W, H), x0 = S ? 20 : 0, w1 = S ? W - 290 : W, m = S ? 0 : W < 700 ? 20 : 60, a = o === 'l' ? CARD : 1 / CARD, w = Math.min(w1 - x0 - m * 2, 980, (L + 1 - TOP - 4) * a), h = w / a, x = x0 + (w1 - x0 - w) / 2, y = L + 1 - h
    return { x, y, w, h, lx: x, ly: y - TOP }
  }
  const off = draw.hidden; if (off) draw.hidden = false; const h = hold.getBoundingClientRect(), a = app.getBoundingClientRect(); if (off) draw.hidden = true; const asp = o === 'l' ? CARD : 1 / CARD, // 拉远时画画那一屏已经收起，量的时候借出来一下
    px = isWide() ? 34 : 20, W = Math.min(h.width - px * 2, 980), H = h.height - 22
  const w = Math.min(W, H * asp), hh = w / asp, y = isWide() ? (h.height - hh) / 2 : Math.max(8, (h.height - hh) * (o === 'l' ? .42 : .5))
  return { x: h.left - a.left + (h.width - w) / 2, y: h.top - a.top + y, w, h: hh, lx: (h.width - w) / 2, ly: y }
}
function rim(svg, w, h) { svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.style.cssText = 'left:0;top:0;width:' + w + 'px;height:' + h + 'px'; svg.innerHTML = '<path pathLength="1" d="' + rimPath(w, h) + '"/>'; return svg.firstChild }
function layoutCard() {
  if (!cur) return; const r = cardRect(cur.o); if (hosted) ground(r.x); Object.assign(card.style, { left: r.lx + 'px', top: r.ly + 'px', width: r.w + 'px', height: r.h + 'px' })
  card.style.setProperty('--rr', Math.min(r.w, r.h) * .059 + 'px'); rim($('.rim', card), r.w, r.h)
  const vb = '0 0 1000 ' + Math.round(1000 * r.h / r.w); $$('.lines,.edge', card).forEach(s => s.setAttribute('viewBox', vb)); return r
}
const zoom = zoomable(hold, card, { max: 7, tap: 3, onchange: zoomed })
card.style.willChange = 'auto'; let wcT = 0
function zoomed(z) {
  card.style.willChange = 'transform'; clearTimeout(wcT); wcT = setTimeout(() => { card.style.willChange = 'auto' }, 220) // 停下后按新倍数重画，线才清楚
  card.style.setProperty('--z', z.s); const m = $('#mini'); const big = !m.hidden; m.hidden = z.s < 1.06; if (m.hidden) { if (big) spotOff(); return }
  const mw = cur.o === 'l' ? 104 : 68, mh = mw * (cur.o === 'l' ? 1 / CARD : CARD), k = mw / (z.cw * z.s), x = clamp(-(z.x + z.ox) * k, 0, mw), y = clamp(-(z.y + z.oy) * k, 0, mh)
  Object.assign(m.style, { width: mw + 'px', height: mh + 'px' }); Object.assign($('b', m).style, { width: Math.min(mw - x, z.w * k) - 2 + 'px', height: Math.min(mh - y, z.h * k) - 2 + 'px', transform: 'translate(' + x + 'px,' + y + 'px)' })
}
$('#mini').onclick = back1
function back1() { zoom.reset(); spotOff() }
function spotOff() { if (!$('.spots .hit')) return; $$('.spots .hit').forEach(b => b.classList.remove('hit')); nextLabel(); if (step === 3 && draw.dataset.m === 'paper') say(ARROW(), STOP) }
const STOP = '停在这里，也算画完。', ARROW = () => cur.black ? '点箭头，看黑是怎么叠出来的。' : cur.spots ? '点箭头，看他的笔怎么走。' : (mouse ? '滚轮放大，看线往哪边走。' : '两根手指放大，看线往哪边走。')

async function say(a, b = '') {
  const A = $('#say'), B = $('#sub'), id = ++seq; if (A.textContent !== a) A.classList.add('fade'); if (B.textContent !== b) B.classList.add('fade')
  await wait(calm ? 0 : 240); if (id !== seq) return; A.textContent = a; B.textContent = b; A.classList.remove('fade'); B.classList.remove('fade')
}

async function prepare(p) { // 让小块随时能画：墨线、最黑处的遮罩、羊的剪影
  if (p.ready) return p; const img = p.canvas || await load(p.img); p.inkImg = img; p.url = p.canvas ? await blobURL(p.canvas) : p.img
  if (p.black) { [p.keepImg, p.inImg, p.outImg] = await Promise.all(['keep', 'in', 'out'].map(k => load(p.img.replace('.webp', '.' + k + '.webp')))) }
  p.dark = await darkMask(p.black ? p.outImg : img, p.o, !!p.dark2); p.ready = true; return p
}
function dress(p) {
  pen?.off?.(); pen = null; hold.onpointermove = null; delete hold.dataset.nozoom; hold.style.cursor = ''; noOuter(); $('.wool', card).hidden = true; $('.edge', card).style.webkitMaskImage = $('.edge', card).style.maskImage = ''
  maskVar($('.ink', card), p.url); maskVar($('.dark', card), p.url); card.style.setProperty('--dm', 'url("' + p.dark + '")'); maskVar($('#mini i'), p.url)
  const L = $('.lines', card), E = $('.edge', card), S = $('.spots', card), sw = p.o === 'l' ? 4.6 : 7; L.style.opacity = 0; L.innerHTML = (p.guide || []).map(d => '<path pathLength="1" stroke-width="' + sw + '" d="' + d + '"/>').join(''); E.innerHTML = p.edge ? '<path d="' + p.edge + '"/>' : ''; E.style.opacity = 0
  const K = $('.keep', card), N = $('.inn', card); K.hidden = N.hidden = !p.black; if (p.black) { maskVar(K, p.img.replace('.webp', '.keep.webp')); maskVar(N, p.img.replace('.webp', '.in.webp')) } K.style.opacity = 0; N.style.opacity = 0
  S.innerHTML = ''; S.classList.remove('on'); (p.spots || []).forEach(s => { const b = el('button'); b.style.left = s.x + '%'; b.style.top = s.y + '%'; b.setAttribute('aria-label', s.t); b.innerHTML = '<svg viewBox="-18 -18 36 36"><circle r="15"/><path transform="rotate(' + s.a + ')" d="M-8 0H8M3-5L8 0L3 5"/></svg>'; b.onclick = () => look(s, b); S.append(b) })
  Object.assign($('.ink', card).style, { opacity: 1, backgroundColor: '' }); $('.dark', card).style.opacity = 0; $('.pen', card).hidden = true; $('.rim', card).style.opacity = 1; card.classList.remove('bare')
}
function look(s, b) { // 放大到这一笔，换成这一句
  const r = card.getBoundingClientRect(), h = hold.getBoundingClientRect(), tx = r.left + r.width * s.x / 100 - h.left, ty = r.top + r.height * s.y / 100 - h.top; let z = cur.o === 'l' ? 4.2 : 3.6
  if (Math.abs(z / zoom.scale - 1) < .02) z *= 1.03 // 已经放大了：差一点点倍数，等于平移过去
  const k = z / zoom.scale; $$('.spots .hit').forEach(x => x.classList.remove('hit')); b.classList.add('hit'); nextLabel(); say(s.t, '点小图，看整块。')
  zoom.to(z, (tx * k - h.width / 2) / (k - 1), (ty * k - h.height / 2) / (k - 1))
}
// 第三步的 >：一处一处走过去，最后回到整块
function hop() { const b = $$('.spots button'), i = b.findIndex(x => x.classList.contains('hit')); if (i === b.length - 1) back1(); else look(cur.spots[i + 1], b[i + 1]) }
function nextLabel() { const b = $$('.spots button'), i = b.findIndex(x => x.classList.contains('hit')), n = $('#next'); n.classList.toggle('txt', step === 3 && i >= 0); $('span', n).textContent = i === b.length - 1 ? '看整块' : '下一处'; n.setAttribute('aria-label', step === 3 ? (i < 0 ? '看第一处' : $('span', n).textContent) : '接着画') }

const clean = () => { for (const e of [draw, world]) { e.style.opacity = e.style.visibility = e.style.background = '' } hold.style.overflow = ''; card.style.background = '' }
const show = s => { [table, world, draw].forEach(x => { x.hidden = x !== s }) }
// 从台面拿起一块：它长大，台面变白
async function open(p, plate) {
  if (cur) return; cur = p; clean(); plate.classList.add('wait'); const slow = setTimeout(() => { $('#lead').innerText = '图还在\n路上。' }, 800)
  try { await prepare(p) } catch { cur = null; $('#lead').innerText = '图没打开，\n再点一次。'; return } finally { clearTimeout(slow); plate.classList.remove('wait') } if (cur !== p) return
  const a = app.getBoundingClientRect(), from = plate.getBoundingClientRect(); draw.dataset.m = 'in'; draw.hidden = false; $('#say').textContent = $('#sub').textContent = ''; zoom.snap(); pickNone(); const r = layoutCard(); dress(p); warm(SHEETS[p.sheet])
  $('.rim', card).style.opacity = 0; plate.style.visibility = 'hidden'
  const k = from.width / r.w, D = calm ? 1 : 620, ease = 'cubic-bezier(.3,.02,.1,1)', dx = from.left - a.left - r.x, dy = from.top - a.top - r.y
  $('.paper').animate([{ opacity: 0 }, { opacity: 1 }], { duration: D, easing: 'ease-in-out' }); $('.top').animate([{ opacity: 0 }, { opacity: 1 }], { duration: D })
  hold.style.overflow = 'visible'; card.style.background = 'var(--white)'; card.style.borderRadius = 'var(--rr)'
  await card.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')' }, { transform: 'none' }], { duration: D, easing: ease }).finished
  hold.style.overflow = 'hidden'; card.style.background = ''; plate.style.visibility = ''; if (cur !== p) return; table.hidden = true; lead(); enter()
}
// 趁主人在画，先把大画放进显卡，拉远那一刻才不会卡一下
const warm = s => sheetImgs(s).then(async ([a, b]) => { await wait(1500); if (world.hidden) getStage().sheet(s, a, b) }).catch(() => {})
async function enter() { // 纸上：第一次先描卡片；手指：直接画
  if (hosted) return enterLine()
  if (finger) return fingerIn()
  if (!mem.get('traced')) return trace(); draw.dataset.m = 'paper'; $('.rim', card).style.opacity = 1; keepAwake(true); begin()
}
async function trace() {
  draw.dataset.m = 'trace'; const p = $('.rim path', card); $('.rim', card).style.opacity = 1
  say(cur.o === 'l' ? '拿银行卡，在纸上横着描一圈。' : '拿银行卡，在纸上竖着描一圈。', '没有卡片，就画个差不多大的框。')
  if (!calm) p.animate([{ strokeDasharray: '0 1.1' }, { strokeDasharray: '1.02 1.1' }], { duration: 1600, delay: 250, easing: 'cubic-bezier(.45,.1,.4,1)', fill: 'backwards' })
  pick(btn('描好了', () => { mem.set('traced', 1); pickNone(); draw.dataset.m = 'paper'; keepAwake(true); $('.ink', card).style.opacity = 1; begin() }, 'go'))
}
// 从线上来：框要立在本子那条线上，所以每次都从描框开始。没有卡片就随手画
let back = null, ready = null, boxed = null, seen = null // boxed：框已经描好的那一块；seen：已经看过一分钟的那一块
async function enterLine() {
  const blind = modeOf(cur) === 'minute', b = back, was = left(cur); back = null; if (!b && was) finger = true; if (blind && was) seen = cur; draw.classList.toggle('blind', blind); side()
  if (finger) return blind && !was && !b ? glance() : fingerIn()
  if (b && b.at === 'ask') { guessed = true; quiet(); return ask() } if (b && b.at === 'dark') return dark()
  if (b && b.at === 'held') { const me = cur; quiet(); try { const i = await load(b.ink), c = canvas(i.naturalWidth, i.naturalHeight); c.getContext('2d').drawImage(i, 0, 0); if (cur === me) sorry(me, 'photo', c, null) } catch { guessed = true; ask() } return } // 拍好了没存上，页面又被重新打开
  if (b && b.at === 'paper') return onPaper(b.n || 1); traceLine()
}
function traceLine() {
  const blind = modeOf(cur) === 'minute'; draw.dataset.m = 'trace'; $('.rim', card).style.opacity = 1; floor(); traceSay()
  if (!calm) $('.rim path', card).animate([{ strokeDasharray: '0 1.1' }, { strokeDasharray: '1.02 1.1' }], { duration: 1600, delay: 250, easing: 'cubic-bezier(.45,.1,.4,1)', fill: 'backwards' })
  pick(btn(blind ? '框好了，开始看' : '框好了', async () => { hush1(); if (!cur.ready) say($('#say').textContent, LATE); try { await ready } catch { return } if (draw.dataset.m === 'trace') blind ? glance() : onPaper() }, 'go'))
  side([SAY.byHand, toHand], !known(cur) && ['再挑一块', recut])
}
const traceSay = () => { let wall = false; try { wall = sessionStorage.getItem('ddx-home') === 'wall' } catch {} say(`银行卡${cur.o === 'l' ? '横' : '竖'}着放平，\n${wall ? '' : '贴着那条线，'}描一圈。`, '随手画个框也行。') }          // 从图墙进来的，本子上没有那条线
// 在本子上画的那几步。n：接着第几步
function onPaper(n) { boxed = cur; pickNone(); draw.dataset.m = 'paper'; keepAwake(true); $('.ink', card).style.opacity = 1; side([SAY.byHand, toHand]); if (n) return setStep(n); note('paper'); begin() }
// 换成用手指画、换回纸上：笔画都收着，再点「用手指画」就回来，还能一笔一笔退
async function toHand() {
  if (finger || saving) return; finger = true; hush1(); if (!cur.ready) say($('#say').textContent, LATE); try { await ready } catch { finger = false; return } if (!finger) return
  if (draw.dataset.m === 'paper') { clearTimeout(tipT); quiet() } side(); pickNone(); modeOf(cur) === 'minute' && seen !== cur && !left(cur) ? glance() : fingerIn()
}
function toPaper() {
  if (!finger || saving) return; hush1(); jot(); log?.off(); log = null; finger = false; dress(cur); pickNone(); seen === cur ? dark() : boxed === cur ? onPaper(step || 1) : traceLine()
}
// 自己框的那一块不喜欢了：回到大画，框还在原来的地方。手指画过的也收着
let cutAt = null
function recut() { if (saving || gone) return; hush1(); cutAt = cur.r; finger = false; stroll(cur.sheet, true) }
function side(...p) { if (hosted) $('#sides').replaceChildren(...p.filter(Boolean).map(([t, fn]) => btn(t, fn))) }
// 本子上那条线：从纸边到纸边，框站在上面。和那一页上的线一样高
let groundOf = ''
function ground(x) {
  const W = app.clientWidth, H = app.clientHeight, S = app.style; app.classList.toggle('beside', sideways(W, H)); app.classList.toggle('broad', W >= 700 && !sideways(W, H)); S.setProperty('--line', lineAt(W, H) + 'px'); S.setProperty('--gx', Math.round(clamp(x, 40, Math.max(40, W - 500))) + 'px')
  if (groundOf !== W + 'x' + H) { groundOf = W + 'x' + H; for (const c of [$('#floor'), $('#wfloor')]) drawLine(c, W, H) }
}
const floor = () => { if (hosted) $('#floor').hidden = false; return $('#floor') }
// 只看一分钟：那条线慢慢收短，收完就黑
let minute = null
function glance() {
  const me = cur; draw.classList.remove('blind'); floor(); draw.dataset.m = 'look'; $('.ink', card).style.opacity = 1; $('.rim', card).style.opacity = 1; keepAwake(true); side(); hush1(); say('好好看。等下记得多少画多少。', '线收完，就看不到了。')
  const go = () => { if (cur !== me || draw.dataset.m !== 'look') return; minute?.cancel(); minute = null; seen = me; hush1(); draw.classList.add('blind'); finger ? (pickNone(), fingerIn()) : dark() }
  minute = floor().animate([{ clipPath: 'inset(0 0% 0 0)' }, { clipPath: 'inset(0 100% 0 0)' }], { duration: 60000, fill: 'forwards' }); minute.onfinish = go; pick(btn('记住了', go, 'eq'))
}
function dark() { // 电脑翻不过去，屏幕也不变黑，只把画收起来
  seen = cur; draw.classList.add('blind'); if (!mouse) draw.classList.add('blackout'); draw.dataset.m = 'dark'; floor(); keepAwake(false); side([SAY.byHand, toHand]); note('dark')
  mouse ? say('别看屏幕了，记得多少画多少。', '画完再回来，点「画好了」。') : say(SAY.screen + '翻过去，记得多少画多少。', '画完再翻回来。'); pick(btn('画好了', () => { hush1(); ask() }, 'eq'))
}
// 先别拉远，猜一猜
function guess() {
  guessed = true; hush1(); draw.dataset.m = 'guess'; floor(); say('先别看整幅。猜猜外面是什么？', '在框外画两笔。想不出，就画草。'); side(['还没画完', unask])
  draw.classList.toggle('hand', finger); if (finger) { const c = el('canvas'), was = left(cur)?.out; c.id = 'outer'; hold.append(c); outer = ballpoint(c, { width: 2, onend: canUndo }); outLog = strokes(c, c, .8, jotSoon); if (was?.length) try { play(c, c, was) } catch (e) { console.warn(e) } canUndo() }
  const b = el('button', 'eq', '猜好了'); press(b, () => { if (saving) return; hush1(); finger ? reveal('finger') : ask() }); pick(b)
}
const noOuter = () => { outLog?.off(); outer = outLog = null; $('#outer')?.remove() }
function unask() { guessed = false; if (finger) { jot(); return fingerIn() } modeOf(cur) === 'minute' ? dark() : onPaper(step || 1) }
const pick = (...b) => $('#pick').replaceChildren(...b), pickNone = () => $('#pick').replaceChildren()
async function begin() { const me = cur; say(cur.black ? '' : '就画这一块。'); step = 0; dots(); await wait(calm ? 0 : cur.black ? 500 : 1100); if (cur === me && step === 0 && draw.dataset.m === 'paper') setStep(1) }
const dots = () => $$('#dots button:not(#next)').forEach((b, i) => { b.classList.toggle('on', i === step - 1); b.setAttribute('aria-current', i === step - 1) })
let drawT = [], tipT = 0
function setStep(n) {
  step = n; note('paper', n); dots(); clearTimeout(tipT); if (zoom.scale > 1.01) zoom.reset(); $$('.spots .hit').forEach(x => x.classList.remove('hit')); drawT.forEach(a => a.cancel()); drawT = []
  const ink = $('.ink', card), dark = $('.dark', card), L = $('.lines', card), E = $('.edge', card), S = $('.spots', card), B = cur.black; $('#next').style.visibility = n === 3 && !cur.spots ? 'hidden' : ''; nextLabel()
  L.style.opacity = n === 1 ? 1 : 0; S.classList.toggle('on', n === 3); E.style.opacity = B && n < 3 ? 1 : 0
  if (B) {
    maskVar(ink, n === 2 ? cur.img.replace('.webp', '.out.webp') : cur.url); ink.style.opacity = n === 1 ? 0 : 1
    say(n === 1 ? cur.first : n === 2 ? '涂羊的外面，碰到羊就停。' : ARROW(), n === 1 ? '先沿着羊背，轻轻点一圈小点。' : STOP); return
  }
  const G = cur.guide || []; ink.style.opacity = n === 1 ? (G.length ? .3 : 1) : n === 2 ? .13 : 1; dark.style.opacity = n === 2 ? 1 : 0
  if (n === 1) { let t = 500; for (const p of $$('path', L)) { const len = p.getTotalLength() || 600, d = calm ? 1 : clamp(len * 1.05, 360, 1300); drawT.push(p.animate([{ strokeDasharray: '0 1.2', opacity: 0 }, { strokeDasharray: '.01 1.2', opacity: 1, offset: .01 }, { strokeDasharray: '1.02 1.2', opacity: 1 }], { duration: d, delay: calm ? 0 : t, easing: 'cubic-bezier(.4,.1,.5,1)', fill: 'backwards' })); t += d + 110 }
    if (G.length && !mem.get('held')) tipT = setTimeout(() => { if (step !== 1 || draw.dataset.m !== 'paper') return; mem.set('held', 1); say(cur.first, '按住画面，只看原画。'); tipT = setTimeout(() => { if (step === 1 && draw.dataset.m === 'paper') say(cur.first, STOP) }, 4200) }, calm ? 900 : t + 500) } // 只说一次
  say(n === 1 ? (cur.first || '先画你最先看到的那条线。') : n === 2 ? (cur.dark2 || '把这几处涂黑，别的先空着。') : ARROW(), STOP)
}
$$('#dots button:not(#next)').forEach((b, i) => { b.onclick = () => setStep(i + 1) }); $('#next').onclick = () => { if (step < 3) setStep(step + 1); else if (cur.spots) hop() }
// 按住画面：蓝线消失，只看原画
{ let t = 0, x = 0, y = 0, n = 0; hold.addEventListener('pointerdown', e => { if (draw.dataset.m !== 'paper' || e.target.closest('button')) return; n++; x = e.clientX; y = e.clientY; clearTimeout(t); t = setTimeout(() => { if (n === 1) card.classList.add('bare') }, 190) })
  hold.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x, e.clientY - y) > 9 && !card.classList.contains('bare')) clearTimeout(t) })
  for (const k of ['pointerup', 'pointercancel']) hold.addEventListener(k, () => { n = Math.max(0, n - 1); clearTimeout(t); card.classList.remove('bare') }) }

// ——— 用手指试 ———
async function fingerIn() {
  noOuter(); if (hosted) { log?.off(); log = null; floor(); side([SAY.paper, toPaper]); draw.classList.remove('blackout') } draw.dataset.m = 'finger'; $('.rim', card).style.opacity = 1; const ink = $('.ink', card), old = $('.pen', card), c = old.cloneNode(); old.replaceWith(c); c.hidden = false; c.dataset.nozoom = ''; const B = cur.black, K = $('.keep', card), E = $('.edge', card), wool = $('.wool', card)
  $('.inn', card).style.opacity = 0; ink.style.opacity = B ? 0 : .2; if (hosted && B) hold.style.cursor = 'crosshair'; K.style.opacity = B ? 1 : 0; E.style.opacity = B ? 1 : 0; wool.hidden = !B; const w = card.clientWidth
  hold.dataset.nozoom = ''; const wake = B ? sheepWake(c, wool, E) : null, count = n => { hosted ? canUndo() : $('#undo').style.visibility = n ? '' : 'hidden'; wake && wake() }
  pen = (B ? scribble : ballpoint)(c, { surface: hold, width: Math.max(1.9, w * (cur.o === 'l' ? .0052 : .0074)), onend: count, onmove: wake }); if (!hosted) $('#undo').style.visibility = 'hidden'
  if (hosted) { const on = B ? hold : c, was = left(cur)?.pen; log = strokes(on, c, B ? 3 : .8, jotSoon); if (was?.length) try { play(on, c, was) } catch (e) { console.warn(e) } canUndo() }
  const blind = draw.classList.contains('blind'); say(B ? '别画羊。只画它们背后的黑。' : blind ? '记得多少，画多少。' : '照着淡的，描几笔。', B ? '来回涂就行，线碰到羊会停。' : blind ? '不像也没关系。' : '不用描完。')
}
// 羊自己亮出来：哪一段羊背后面黑了，哪一段的毛就慢慢显出来，一只一只地醒
function sheepWake(c, wool, E) {
  const N = 72, R = 46, s = canvas(N, R), g = s.getContext('2d', { willReadFrequently: true }), read = i => { g.clearRect(0, 0, N, R); g.drawImage(i, 0, 0, N, R); const a = g.getImageData(0, 0, N, R).data, o = new Uint8Array(N * R); for (let k = 0; k < o.length; k++) o[k] = a[k * 4 + 3]; return o }
  const keep = read(cur.keepImg), top = Array.from({ length: N }, (_, x) => { let y = 0; while (y < R && keep[y * N + x] < 60) y++; return y }), want = new Float32Array(N), now = new Float32Array(N), me = cur
  const w = Math.min(1300, Math.round(card.clientWidth * Math.min(2.4, devicePixelRatio || 1))), h = Math.round(w * card.clientHeight / card.clientWidth); wool.width = w; wool.height = h; const q = wool.getContext('2d'), m = canvas(N, R), mg = m.getContext('2d'), md = mg.createImageData(N, R); let raf = 0, last = 0, busy = 0, said = false
  const paint = t => {
    const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t; let move = false, sum = 0
    for (let x = 0; x < N; x++) { const d = want[x] - now[x]; if (Math.abs(d) > .004) { now[x] += d * (1 - Math.exp(-dt / .34)); move = true } else now[x] = want[x]; sum += now[x]; const deep = now[x] * (R + 14 - top[x]) - 6; for (let y = 0; y < R; y++) md.data[(y * N + x) * 4 + 3] = 255 * smooth(-7, 6, deep - (y - top[x])) } // 从背上往下长
   
    mg.putImageData(md, 0, 0); q.globalCompositeOperation = 'copy'; q.drawImage(m, 0, 0, w, h); q.globalCompositeOperation = 'source-in'; q.drawImage(me.inImg, 0, 0, w, h)
    const st = []; for (let i = 0; i <= 12; i++) st.push('rgba(0,0,0,' + (1 - smooth(.05, .5, now[Math.min(N - 1, Math.round(i / 12 * (N - 1)))])).toFixed(2) + ') ' + (i / 12 * 100).toFixed(1) + '%'); E.style.webkitMaskImage = E.style.maskImage = 'linear-gradient(90deg,' + st.join(',') + ')'
    raf = move && cur === me && draw.dataset.m === 'finger' ? requestAnimationFrame(paint) : 0; if (!raf) last = 0
    if (!said && sum / N > .62) { said = true; say('羊自己亮出来了。', '黑一点，它们就更白。') }
  }
  return () => { // 数一数羊背后面黑了多少
    const t = performance.now(); if (t - busy < 90) { clearTimeout(sheepWake.t); sheepWake.t = setTimeout(count, 100); return } busy = t; count()
    function count() {
      if (cur !== me) return; const a = read(c), f = new Float32Array(N); for (let x = 0; x < N; x++) { let n = 0, on = 0; for (let y = Math.max(2, top[x] - 11); y < top[x]; y++) { n++; if (a[y * N + x] > 95) on++ } f[x] = n ? on / n : 0 }
      const b = (a, r, x) => { let v = 0, n = 0; for (let i = -r; i <= r; i++) if (x + i >= 0 && x + i < N) { const k = r + 1 - Math.abs(i); v += a[x + i] * k; n += k } return v / n }
      const e = f.map((_, x) => smooth(.38, .8, b(f, 2, x))), full = smooth(.72, .88, e.reduce((a, v) => a + v, 0) / N); for (let x = 0; x < N; x++) want[x] = Math.max(full, Math.min(e[x], smooth(.42, 1, b(e, 11, x)))) // 还没涂到的那边，毛只长到一半
      if (!raf) raf = requestAnimationFrame(paint)
    }
  }
}
hold.addEventListener('touchmove', e => { if (draw.dataset.m === 'finger') e.preventDefault() }, { passive: false })
// 退一笔。猜外面的时候，退的是框外的那几笔
const penNow = () => draw.dataset.m === 'guess' ? outer : draw.dataset.m === 'finger' ? pen : null, canUndo = () => { if (hosted) $('#undo').disabled = !penNow() || penNow().empty }
function undo1() { const q = penNow(); if (!q || saving || q.empty || draw.hidden) return false; q.undo(); (q === outer ? outLog : log)?.undo(); return true }
press($('#undo'), undo1)

$('#oops').onclick = () => { // 画歪了：三个纸上能做的补救
  const b = $('#panel .body'); $('#panel').className = 'white'; b.replaceChildren(...OOPS.map(o => { const d = el('div', 'fix'), i = el('i'); maskVar(i, o.img); d.append(i, el('p', '', o.t)); return d }))
  const a = el('div', 'panelacts'); if (hosted) b.prepend(btn(SAY.close, closePanel, 'shut')); else a.append(btn('回去画', closePanel)); a.append(btn('例子是谁画的', () => credits(EXTRA_SRC.concat(SHEETS.snow)), 'dimmed')); b.append(a); openPanel()
}
press($('#done'), () => {
  if (saving) return; clearTimeout(tipT); if (draw.dataset.m === 'finger') { if (pen.empty) { say('先画一笔，一笔也行。', hosted ? '画在本子里的话，点「' + SAY.paper + '」。' : ''); return } if (modeOf(cur) === 'guess' && !guessed) return guess(); return reveal('finger') }
  if (draw.dataset.m !== 'paper') return; quiet(); if (hosted) { hush1(); return modeOf(cur) === 'guess' && !guessed ? guess() : ask() } ask()
})
function quiet() { // 收起蓝线和箭头
  $$('.spots .hit').forEach(b => b.classList.remove('hit')); if (zoom.scale > 1.01) zoom.reset(); drawT.forEach(a => a.cancel()); drawT = []; card.classList.remove('bare'); $('.lines', card).style.opacity = 0; $('.spots', card).classList.remove('on'); $('.dark', card).style.opacity = 0; $('.edge', card).style.opacity = 0; if (cur.black) maskVar($('.ink', card), cur.url); $('.ink', card).style.opacity = .12
}
function ask() {
  if (hosted) sit(seatOf(cur), true)
  draw.dataset.m = 'ask'; say('拍下来，放回大画里。', (hosted && SAY.shootHow ? SAY.shootHow + '\n' : '') + (redo ? '照片不传出去。' : '照片不传出去。不拍也看得到。'))
  if (!hosted) return pick(btn('拍下来', snap, 'go'), btn('不拍', () => reveal('none'), 'alt'))
  draw.classList.remove('blackout'); keepAwake(false); note('ask'); floor(); if (redo) { side(); return pick(btn(SAY.shoot, snap, 'eq')) } side(['还没画完', unask]); pick(btn(SAY.shoot, snap, 'eq'), btn('就留在本子里', () => reveal('none'), 'eq'))
}
const penRGB = ([r, g, b]) => r - Math.max(g, b) > 38 ? [176, 38, 44] : PEN // 黑笔和蓝笔都放成蓝的，在黑色大画里才认得出；红笔还是红的
let snapT = -1e4
async function snap() {
  if (hosted) { if (saving || performance.now() - snapT < 900) return; snapT = performance.now(); if (!$('#held')) note('ask') }
  const r = await shoot(cur, hosted && !redo); if (!r) return; if (r.stay) return reveal('none'); if (r.error) { say(hosted ? SAY.badPhoto : '这张打不开，再拍一张试试。', $('#held') ? '画还在这里。' : ''); return }
  reveal('photo', r.ink, r.photo)
}
// 已经放进大画里了，再拍一张（没拍过的，还是拍一张）：换掉原来那一条，墨、卡片、照片一起换，不会多出一张
let again1 = null
async function resnap() {
  if (saving || gone || performance.now() - snapT < 900) return; snapT = performance.now(); const p = keptP, r = await shoot(p, false); if (!r || gone) return
  if (r.error) return talk(line(SAY.badPhoto)); again1 = { p, ...r }; swapIn()
}
async function swapIn() {
  if (saving || !again1) return; const { p, ink, photo } = again1, t = cardOf([p.black && p.inImg, ink], p.r.w, p.r.h), o = { how: 'photo', ink, thing: t.canvas, inkAt: t.box, foot: t.foot }, me = run; acts()
  const ok = await busy(amend(kept, { ...o, photo }).catch(() => amend(kept, { ...o, photo: null }))); if (gone && ok) return; if (me !== run) return
  if (!ok) { talk(line(unsaved(failed))); hold1(p, ink, kept); return acts(btn('再存一次', swapIn, 'go'), btn(SAY.reshoot, resnap), btn('存成图片', () => download(p, ink))) }
  again1 = null; draft.clear(); keptHow = 'photo'; const now = ++run, d = (drawnOn[sheet.id] || []).find(d => d.kept === kept); pull = aim = poke = null; $('#nip').classList.add('fade'); stage.stop(); hotOff() // 还在拉远、还在说话的，直接走完
  if (d) { d.how = 'photo'; d.mine = ink; d.keep = keepOf(p, 'photo', ink); stage.mine(d.mine); stage.keep(d.keep) } Object.assign(stage.st, { age: 1, room: 1, spread: 99, frame: .4, dim: 0, keepA: d?.keep ? 1 : 0, fe: .05, edge: 0 }); home = () => stage.fit(region()); Object.assign(stage.cam, home()); stage.draw(); daylight(); free = true
  talk(line(mouse ? '换成这一张了。' : '换成刚拍的这张了。')); acts(...base()); await rest(4600); if (now === run && !redo) more()
}
async function shoot(cur, stay) {
  document.body.classList.toggle('dense', !!cur.black); const r = await takeDrawing({ aspect: cur.o === 'l' ? CARD : 1 / CARD, hint: '把你的框，整个放进白框里', whole: true, stay }); document.body.classList.remove('dense')
  if (!r || r.stay || r.error) return r
  let ink = r.canvas; const d = denseInk(r.sheet || r.photo, hosted), sum = c => { const s = canvas(60, 60), g = s.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, 60, 60); const p = g.getImageData(0, 0, 60, 60).data; let t = 0; for (let i = 3; i < p.length; i += 4) t += p[i]; return t / 3600 / 255 }
  if (hosted) { if (d) ink.getContext('2d').drawImage(tint(d, r.color.join(',')), 0, 0, ink.width, ink.height) } // 只把真的涂黑的地方补实。影子和格子不进来
  else if (d) { const a = sum(ink), b = sum(d); if (cur.black || (b > a * 1.35 && b - a > .04 && b < .7)) ink = d }
  const fine = fitCard(ink, cur.o === 'l' ? CARD : 1 / CARD, hosted ? () => denseInk(r.sheet || r.photo) : null).canvas; return { ink: hosted ? fine : tint(fine, penRGB(r.color)), photo: r.photo } // 从线上来：主人自己的墨色，照原样
}
// 大片涂黑、又碰到边的画：共用的抠墨会把它当成桌子边去掉。这里另算一遍，用整张纸的亮度拟合出“没有墨的纸”。
// deep：只要很黑的地方（影子没有那么黑）
function denseInk(photo, deep) {
  const w = photo.width, h = photo.height, g = photo.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, w, h), p = im.data, L = new Float32Array(w * h); for (let i = 0; i < L.length; i++) L[i] = p[i * 4] * .5 + p[i * 4 + 1] * .4 + p[i * 4 + 2] * .1
  const nx = 16, ny = Math.max(8, Math.round(16 * h / w)), F = [], V = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = []; for (let y = Math.floor(j * h / ny); y < (j + 1) * h / ny; y += 3) for (let x = Math.floor(i * w / nx); x < (i + 1) * w / nx; x += 3) if (y < h && x < w) v.push(L[y * w + x]); v.sort((a, b) => a - b); const u = (i + .5) / nx * 2 - 1, t = (j + .5) / ny * 2 - 1; F.push([1, u, t, u * t, u * u, t * t]); V.push(v[Math.floor(v.length * .9)]) }
  let W = V.map(() => 1), c = null; const top = [...V].sort((a, b) => b - a)[Math.floor(V.length * .15)]; W = V.map(v => v > top * .72 ? 1 : .01)
  for (let k = 0; k < 14; k++) { // 稳健最小二乘：暗格子不算纸
    const n = 6, M = Array.from({ length: n }, () => new Float64Array(n + 1)); F.forEach((f, i) => { for (let a = 0; a < n; a++) { for (let b = 0; b < n; b++) M[a][b] += W[i] * f[a] * f[b]; M[a][n] += W[i] * f[a] * V[i] } }); for (let a = 0; a < n; a++) M[a][a] += a > 2 ? .6 : 1e-6
    for (let a = 0; a < n; a++) { let m = a; for (let b = a + 1; b < n; b++) if (Math.abs(M[b][a]) > Math.abs(M[m][a])) m = b; [M[a], M[m]] = [M[m], M[a]]; if (Math.abs(M[a][a]) < 1e-9) return null; for (let b = 0; b < n; b++) if (b !== a) { const q = M[b][a] / M[a][a]; for (let d = a; d <= n; d++) M[b][d] -= q * M[a][d] } }
    c = M.map((r, a) => r[n] / r[a]); W = V.map((v, i) => { const r = v - F[i].reduce((s, f, a) => s + f * c[a], 0); return r < -14 ? .01 : r < -7 ? .3 : 1 })
  }
  let R = 0, G = 0, B = 0, n = 0; const A = new Float32Array(L.length)
  for (let y = 0; y < h; y++) { const t = (y + .5) / h * 2 - 1; for (let x = 0; x < w; x++) { const u = (x + .5) / w * 2 - 1, pa = Math.max(40, c[0] + c[1] * u + c[2] * t + c[3] * u * t + c[4] * u * u + c[5] * t * t), i = y * w + x, a = smooth(deep ? .52 : .13, deep ? .74 : .42, 1 - L[i] / pa); A[i] = a; if (a > .95 && L[i] < pa * .55) { R += p[i * 4]; G += p[i * 4 + 1]; B += p[i * 4 + 2]; n++ } } }
  const col = n > 60 ? [R / n, G / n, B / n].map(v => Math.min(190, v * 215 / Math.max(120, top))) : PEN; for (let i = 0; i < A.length; i++) { p[i * 4] = col[0]; p[i * 4 + 1] = col[1]; p[i * 4 + 2] = col[2]; p[i * 4 + 3] = A[i] * 255 }
  const o = canvas(w, h); o.getContext('2d').putImageData(im, 0, 0); return o
}
$('#dback').onclick = goTable; $('#wback').onclick = goTable
if (hosted) for (const b of [$('#dback'), $('#wback')]) { b.textContent = direct ? '回到那条线' : '再挑一块'; b.className = 'back word'; b.removeAttribute('aria-label') }
async function goTable() {
  if (direct) return out()
  if (log) { jot(); log.off(); log = null } keepAwake(false); clearTimeout(tipT); bake(); if (stage) stage.stop(); run++; pull = aim = poke = null; $('#nip').classList.add('fade'); if (hosted) $('meta[name=theme-color]').content = '#f4f6f3'; hotOff(); cutOff(); closePanel(); const s = draw.hidden ? world : draw; table.hidden = false; lead(); lay(); await s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 1 : 340, easing: 'ease' }).finished
  show(table); clean(); cur = null; step = 0; pickNone(); zoom.snap()
}

// ——— 大画 ———
let stage = null, sheet = null, run = 0, walk = false, free = false
const getStage = () => stage || (stage = makeStage($('#cv'), { white: hosted ? [244 / 255, 246 / 255, 243 / 255] : [252 / 255, 252 / 255, 250 / 255], dark: [17 / 255, 18 / 255, 20 / 255] }))
const region = () => { const W = app.clientWidth, H = app.clientHeight, wide = W > H, pad = W < 700 ? 10 : 44; if (world.classList.contains('page')) { const L = lineAt(W, H) - 1, a = stage.aspect, x1 = sideways(W, H) ? W - 290 : W, w = Math.min(x1 - pad * 2, (L - 56) / a); return { x: (x1 - w) / 2, y: L - w * a, w, h: w * a } } return { x: pad, y: wide ? 26 : 54, w: W - pad * 2, h: H - (wide ? 26 : 54) - $('#talk').offsetHeight - 14 } }
const ez = (x1, y1, x2, y2) => t => { let a = 0, b = 1, u = t; const f = (p, q, s) => 3 * (1 - s) * (1 - s) * s * p + 3 * (1 - s) * s * s * q + s * s * s; for (let i = 0; i < 22; i++) { u = (a + b) / 2; f(x1, x2, u) < t ? a = u : b = u } return f(y1, y2, u) }
const camEase = ez(.48, .04, .3, 1)
const gx = () => { if (stage && sheet && app.clientWidth >= 700) app.style.setProperty('--gx', Math.round(clamp(stage.fit(region()).x, 40, Math.max(40, app.clientWidth - 500))) + 'px') } // 宽的屏幕上，话站在画下面
const talk = async (html, hold = 0) => { const t = $('#t1'), id = run; t.classList.add('fade'); await wait(calm ? 0 : 360); if (id !== run) return; t.replaceChildren(...[].concat(html)); if (html !== '') t.classList.remove('fade'); if (hold) await wait(hold) }
const credit = s => el('small', '', s.who + '，' + s.when)
const line = t => el('span', '', t)
const acts = (...b) => { if (hosted) { const go = b.filter(x => x.classList.contains('go')), q = el('div', 'qs'); q.append(...b.filter(x => !go.includes(x))); if (b.length) b = [q, ...go]; gx(); $('#acts').classList.remove('soon') } $('#acts').replaceChildren(...b); $('#acts').style.opacity = b.length ? 1 : 0 }

// ——— 镜头停在哪里 ———
// 横的大画竖着看会缩成一条邮票，所以先停在近一点的地方，沿着画走一走，最后才退到整幅
let home = () => stage.fit(region()), aim = null, pull = null, poke = null, grabbed = false, tale = ''
const strip = () => !isWide() && stage.fit(region()).s * stage.aspect < region().h * .55
const near = cx => () => { if (!strip()) return stage.fit(region()); const R = region(), W = app.clientWidth, h = R.h * .62, s = h / stage.aspect; return { s, x: clamp(W / 2 - cx * s, W - s, 0), y: R.y + (R.h - h) * .45 } }
const rest = ms => new Promise(res => { const t = setTimeout(() => done(), ms), done = () => { clearTimeout(t); if (poke === done) poke = null; res() }; poke = done }) // 点一下画面就跳到下一句
function shift(ms, goal = {}, go = true) { // 镜头和灯一起慢慢变
  const st = stage, a = { ...st.cam }, d = { ...st.st }, e = ez(.45, 0, .25, 1), L = st.st.lit, l0 = L.map(l => l.a); return st.run(calm ? 1 : ms, t => {
    if (go && !grabbed) st.at(a, home(), calm ? 1 : e(t / ms)); const k = calm ? 1 : smooth(0, 700, t); for (const n in goal) if (n !== 'lit') st.st[n] = d[n] + (goal[n] - d[n]) * k
    if ('lit' in goal) L.forEach((l, i) => { l.a = l0[i] + (goal.lit - l0[i]) * k }); placeHot()
  })
}

// 小块里哪些地方还是原画
function keepOf(p, how, mine) {
  const h = p.r.h / p.r.w; if (p.black && how !== 'photo') return p.keepImg
  if (p.black) { const s = canvas(70, 70 * h), c = canvas(700, 700 * h), g = c.getContext('2d'); s.getContext('2d').drawImage(p.keepImg, 0, 0, s.width, s.height); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, c.width, c.height); return c } // 真手画的边对不齐，羊的边放软一点
  if (how !== 'finger') return null; const c = canvas(900, 900 * h), g = c.getContext('2d'), s = canvas(150, 150 * h); s.getContext('2d').drawImage(mine, 0, 0, s.width, s.height); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) g.drawImage(s, 0, 0, c.width, c.height); return c // 描过的地方换成他的线，没描的还是原画
}

// 先存，再演：主人的墨、站到线上的卡片、在哪幅大画的哪里。存不上返回 false
let failed = null // 没存上的话，是因为什么
async function busy(job) { failed = null; const p = saving = job.then(v => { if (v) kept = v; return true }, e => { console.warn('save', e?.message); failed = e || new Error('save'); return false }); const ok = await p; if (saving === p) saving = null; return ok }
function save(p, how, mine, photo) {
  const w = p.r.w, h = p.r.h, t = cardOf(how === 'none' ? (p.black ? [p.inImg, p.outImg] : [p.inkImg]) : [p.black && p.inImg, mine], w, h), own = !known(p), s = SHEETS[p.sheet]
  const w1 = { way: 'piece', item: own ? 'frame.' + p.sheet : p.id, step: modeOf(p) || ways(p), how, shape: 'card', ink: how === 'none' ? null : mine, thing: t.canvas, inkAt: how === 'none' ? null : t.box, oldAt: own ? null : { x: 0, y: 0, w: 1, h: 1 }, foot: t.foot, say: own ? s.fact : p.story || s.story, photo, extra: { sheet: p.sheet, frame: { ...p.r }, piece: p.id } }
  return busy(fix ? amend(fix, w1).catch(() => amend(fix, { ...w1, photo: null })).then(() => fix) : store(w1))
}
// 拍好了没存上的，剪下来的画先记着，走开再回来还在。fix：它是要换掉哪一条的（没有就是新的一条）
let fix = ''
const hold1 = (p, ink, id) => draft.set({ at: 'held', p: p.id, s: p.sheet, r: p.r, ...left(p), ink: ink.toDataURL('image/webp', .9), id: id || undefined })
// 没存上：留在这一屏，画不收走
function sorry(p, how, mine, photo) {
  for (const b of $$('#pick button')) b.disabled = false; const png = ['存成图片', () => download(p, mine)]
  if (how === 'photo') { let c = $('#held'); if (!c) { c = el('canvas', 'l'); c.id = 'held'; $('.pen', card).after(c) } c.width = mine.width; c.height = mine.height; c.getContext('2d').drawImage(mine, 0, 0); $('.ink', card).style.opacity = 0; draw.dataset.m = 'ask'; pick(btn('再存一次', () => reveal('photo', mine, photo), 'eq')); side([SAY.reshoot, snap], png); hold1(p, mine, fix) }
  else if (how === 'finger') { side(...draw.dataset.m === 'guess' ? [] : [[SAY.paper, toPaper]], png); jot() } else side(['还没画完', unask])
  say(unsaved(failed), how === 'none' ? '' : '画还在这里。')
}
async function download(p, mine) { // 手机上走分享，电脑上直接下载
  const t = cardOf([p.black && p.inImg, mine], p.r.w, p.r.h, { k: 6 }).canvas, c = canvas(t.width + 80, t.height + 80), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(t, 40, 40); const f = new File([await new Promise(r => c.toBlob(r, 'image/png'))], '我画的.png', { type: 'image/png' })
  try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return } } catch (e) { if (e.name === 'AbortError') return }
  const a = el('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4)
}

// 最重要的一刻：从这一小块开始，镜头慢慢退回整幅大画
async function reveal(how, shot, photo) {
  if (saving || gone) return; const p = cur, me = ++run; let mine; const t0 = performance.now() - (how === 'photo' ? 1600 : 0) // 拍照的那一条，剪下来已经等了一会儿
  if (how === 'photo') mine = shot
  if (how === 'finger') { mine = pen.ink({ trim: false, scale: 3 }).canvas; if (p.black) { const g = mine.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.drawImage(p.keepImg, 0, 0, mine.width, mine.height) } }
  if (hosted) { hush1(); for (const b of $$('#pick button')) b.disabled = true; const ok = await save(p, how, mine, photo); if (!ok) return sorry(p, how, mine, photo); keptP = p; keptHow = how; clearTimeout(logT); log?.off(); log = null; spent(p); fix = ''; $('#held')?.remove(); if (gone || me !== run) return; side(); draw.classList.remove('blind') }
  if (how === 'none') { mine = tint(p.black ? p.outImg : p.inkImg, PEN); if (p.black) { maskVar($('.ink', card), p.img.replace('.webp', '.out.webp')); $('.inn', card).style.opacity = 1 } const i = $('.ink', card); i.style.opacity = 1; i.style.backgroundColor = 'rgb(' + PEN + ')' } // 没拍：原画先变成蓝的，替他占着位置
  show2(p, how, mine, me, t0)
}
// 大画亮出来以后，那个主要的按钮最晚 8 秒要在
let ready8 = null
async function show2(p, how, mine, me, t0, quick) {
  const s = SHEETS[p.sheet], st = getStage()
  if (hosted) { let on = false; ready8 = () => { if (on || me !== run) return; on = true; acts(...base()); $('#acts').classList.add('soon'); showWho.hidden = false }; setTimeout(() => { if (me === run && !world.hidden) ready8?.() }, Math.max(0, 6800 - (performance.now() - t0))) }
  const hide = () => { pickNone(); side(); $('#say').classList.add('fade'); $('#sub').classList.add('fade'); seq++ }; hide(); draw.dataset.m = 'ask'
  // 画已经存好了。大画的图没到，也能先放到那条线上
  let ph, pa, odd = false; const tell = (t, more) => { if (me !== run) return; odd = true; if (quick) { talk(line(t)); return acts(homeBtn(), ...more.map(([a, f]) => btn(a, f))) } say(t, more.length ? '你画的已经存好了。' : ''); side(...more); pick(btn('放到那条线上', out, 'eq')) }
  const job = Promise.all([sheetImgs(s), wait(calm || quick ? 0 : how === 'none' ? 900 : 240)]); if (hosted) waitFor(job, () => tell(LATE, []), () => tell(GONE, [['再试一次', () => { anewSheet(s); show2(p, how, mine, ++run, performance.now(), quick) }]]))
  try { [[ph, pa]] = await job } catch (e) { if (hosted) return; throw e } if (me !== run) return; if (odd && !quick) { hide(); await wait(calm ? 0 : 300) }
  sheet = s; walk = false; hotOff(); cutOff(); page(false); acts(); $('#t1').replaceChildren(); $('#wback').style.opacity = hosted ? 1 : 0; world.hidden = false; world.style.opacity = 1; world.style.background = 'var(--white)';
  const keep = keepOf(p, how, mine); st.sheet(s, ph, pa); st.mine(mine); st.keep(keep); st.setCard(p.r); st.reset(); (drawnOn[s.id] = drawnOn[s.id] || []).push({ r: p.r, id: p.id, mine, keep, how, baked: false, kept })
  grabbed = false; free = false; home = near(p.r.x + p.r.w / 2); Object.assign(st.cam, st.focus(p.r, cardRect(p.o))); st.set({ on: 1, age: 0, room: 0, spread: 0, frame: 1, mineA: 1, keepA: keep ? 1 : 0, dim: 0, blue: photoOf[s.id] ? 1 : 0, fe: how === 'photo' ? .05 : .075, edge: how === 'none' ? 1 : 0 }); daylight()
  if (hosted && performance.now() - t0 > 6800) ready8(); if (quick) draw.hidden = true; else { await draw.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 1 : 260 }).finished; draw.hidden = true; keepAwake(false); if (me !== run) return
  await pullBack(me, p) } if (me !== run) return
  world.style.background = ''; Object.assign(st.st, { age: 1, room: 1, spread: 99, frame: quick ? .4 : 0 }); Object.assign(st.cam, home()); st.draw(); daylight(); $('#wback').style.opacity = 1; free = true
  const again = drawnOn[s.id].length > 1 || !known(p), none = how === 'none', flat = strip(); tale = again ? s.fact : (p.story || s.story)
  if (hosted) ready8()
  if (quick) { home = () => stage.fit(region()); Object.assign(st.cam, home()); st.draw(); acts(...base()); return talk(none ? [line('你画的那块，在这里。'), el('small', 'under', '蓝的是原画，先替你占着。')] : line('你刚画的，是这里。')) }
  const say2 = p.black ? (none ? '背后是黑的，羊就白了。' : '背后是你涂的，羊还是他的。') : none ? '你画的那块，在这里。' : '你刚画的，是这里。'
  await wait(calm ? 0 : 260); if (me !== run) return
  shift(800, { frame: .9, dim: .34 }); talk(none ? [line(say2), el('small', 'under', '蓝的是原画，先替你占着。')] : line(say2)); await rest(none ? 3300 : 2700); if (me !== run) return
  if (!hosted) acts(btn('回到台面', goTable))
  if (flat && s.look != null && !again) home = near(s.look); const other = !again && !redo && p.point && PIECES[p.point]; if (other) st.st.lit = [{ ...other.r, a: 0 }]
  shift(flat ? 3000 : 1000, { frame: .4, dim: other ? .5 : 0, lit: 1 }); talk([credit(s), line(tale)]); await rest(flat ? 4400 : other ? 4600 : 3700); if (me !== run) return
  if (flat) { home = () => stage.fit(region()); shift(1900, { dim: 0 }); talk(again ? '' : [line(s.fact)]); await rest(3600); if (me !== run) return }
  if (p.black) { talk(line('黑的留着，羊换成你桌上的什么？')); await rest(4200); if (me !== run) return }
  more()
}
// 屏幕是亮的还是暗的：字跟着换颜色
function daylight() { if (!hosted || !stage) return; const d = stage.st.room < .5; if (world.classList.contains('day') === d) return; world.classList.toggle('day', d); const m = $('meta[name=theme-color]'); if (m) m.content = d ? '#f4f6f3' : '#111214' }
// 自己框一块的时候，大画放到本子上，也站在那条线上
function page(on) { if (!hosted) return; if (on) ground(26); world.classList.toggle('page', on); $('#wfloor').hidden = !on }

// 拉远：两根手指往里捏多少，画就退多少；松手它自己滑到底。没动手，就自己慢慢退
function pullBack(me, p) {
  const st = stage; let from, to, q = 0, want = 0, v = 0, mode = 'wait', clock = 0, a0 = 0, d0 = 0, q0 = 0, o = null, drag = false
  aim = () => { from = st.focus(p.r, cardRect(p.o)); to = home() }; aim()
  const paint = e => { // e：退了多远，0 是小块，1 是停下来的地方。所有变化都只看它，所以可以跟着手指来回
    st.at(from, to, e); const S = st.st, half = Math.hypot(app.clientWidth, app.clientHeight) / 2, g = smooth(0, .74, Math.pow(e, .68))
    S.spread = e <= 0 ? 0 : half / st.cam.s * Math.pow(g, 1.6) * 2.7; S.frame = 1 - smooth(0, .16, e); S.age = smooth(.2, .97, e); S.room = smooth(.4, .985, e)
    if (hosted) { daylight(); if (e > .9) ready8?.() }
  }
  if (calm) { paint(1); aim = null; return Promise.resolve() }
  const nip = $('#nip'); nip.textContent = mouse ? '滚轮往下滚，慢慢退。' : '两根手指，往里捏。'; const hint = on => nip.classList.toggle('fade', !on)
  const go = m => { if (mode === m && m === 'auto' || mode === 'fast') return; mode = m; clock = 0; a0 = q; v = clamp(v, -.6, 2.6) }, P = new Map()
  const grip = () => { const a = [...P.values()]; q0 = want = q; o = { ...a[0] }; d0 = a.length > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0 }
  pull = {
    down(id, x) { P.set(id, x); mode = 'hand'; if (P.size === 1) { v = 0; drag = false } grip() },
    move(id, x) {
      if (!P.has(id)) return; P.set(id, x); const a = [...P.values()]
      if (a.length > 1) { const d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); if (d0) want = q0 + Math.log(d0 / Math.max(24, d)) / Math.log(from.s / to.s) * 1.25; drag = true } // 指缝缩一半，画也缩一半多一点
      else { const d = Math.hypot(x.x - o.x, x.y - o.y); if (d > 8) { drag = true; want = q0 + (d - 8) / Math.min(420, app.clientHeight * .5) } } // 只有一根手指有空：拖也行
      want = clamp(want, 0, 1)
    },
    up(id) { P.delete(id); if (P.size) return grip(); go(drag ? 'glide' : hosted ? 'fast' : 'auto') }, // 点一下：直接走完
    wheel(dy) { if (mode !== 'wheel') { mode = 'wheel'; want = q } clock = 0; want = clamp(want + dy * .0011, 0, 1) },
    go: () => go('auto'), set: x => { mode = 'hand'; q = want = x } // set 只给测试用
  }
  hint(true); const t1 = performance.now()
  return st.live(dt => {
    if (me !== run) return true; clock += dt; let end = false
    if (mode === 'wait') { q = .02 * (1 - Math.cos(Math.min(1, clock / 2.7) * Math.PI * 2)); if (clock > 2.8 || (hosted && performance.now() - t1 > 3000)) go('auto') } // 先轻轻吸一口气，四边的线露个头
    else if (mode === 'hand' || mode === 'wheel') { const n = q + (want - q) * (1 - Math.exp(-dt / .05)); v += ((n - q) / dt - v) * .35; q = n; if (mode === 'wheel' && clock > .45) go('glide') }
    else if (mode === 'auto') { const T = 4.6 - a0 * 1.8; q = a0 + (1 - a0) * camEase(Math.min(1, clock / T)); end = clock >= T }
    else if (mode === 'fast') { q = a0 + (1 - a0) * smooth(0, .5, clock); end = clock >= .5 }
    else { for (let n = Math.ceil(dt / .012), h = dt / n; n--;) { v += (4.4 * (1 - q) - 4.2 * v) * h; q = clamp(q + v * h, 0, 1) } end = 1 - q < .0014 }
    if (end) q = 1; if (q > .1) hint(false); paint(q); return end
  }).then(() => { pull = null; aim = null })
}
const spare = () => { if (looking || redo) return []; const d = drawnOn[sheet.id] || [], m = Object.values(PIECES).filter(p => p.sheet === sheet.id).map(p => ({ r: p.r, p })); return m.concat(sheet.extra.map(r => ({ r }))).filter(k => !d.some(q => Math.abs(q.r.x - k.r.x) < .004 && Math.abs(q.r.y - k.r.y) < .004)) }
const base = () => { if (hosted) return [kept && homeBtn(), kept && keptHow !== 'finger' && !walk && btn(keptHow === 'photo' ? SAY.reshoot : SAY.shootLater, resnap), !redo && btn('自己框一块', cutOn, 'after'), walk && btn('下一幅', () => stroll(nextSheet()), kept ? '' : 'go')].filter(Boolean); const b = [btn('自己框一块', cutOn), btn('谁画的', () => credits([sheet], cur))]; if (walk) b.splice(1, 0, btn('下一幅', () => stroll(nextSheet()))); else b.push(btn('回到台面', goTable)); return b }
function more() { const l = spare(); acts(...base()); if (!l.length) return looking && hush(); talk(line('旁边还有。点亮的，都能画。')); hotOn(l) }

// 点亮几块
let hots = []
async function hotOn(list) {
  hots = list; const st = stage, had = st.st.lit; $('#hot').replaceChildren(...list.map(h => { const b = btn('', () => dive(h)); b.setAttribute('aria-label', '画这一块'); h.b = b; return b })); st.st.lit = list.map(h => { const o = had.find(l => Math.abs(l.x - h.r.x) < .001 && Math.abs(l.y - h.r.y) < .001); return { ...h.r, a: o ? o.a : 0 } }); placeHot()
  // 大画太扁、框太小时，镜头再靠近一点，好点中
  const close = () => {
    const f = st.fit(region()), R = region(), all = list.map(h => h.r).concat(st.st.on ? [st.card] : []), x0 = Math.min(...all.map(r => r.x)), y0 = Math.min(...all.map(r => r.y)), x1 = Math.max(...all.map(r => r.x + r.w)), y1 = Math.max(...all.map(r => r.y + r.h)), s = Math.min(R.w / (x1 - x0) * .96, R.h / (y1 - y0) * .8, f.s * 2.1)
    if (f.s * st.aspect >= R.h * .62 || s < f.s * 1.12) return f; const b = { s, x: R.x + R.w / 2 - (x0 + x1) / 2 * s, y: R.y + R.h * .5 - (y0 + y1) / 2 * s }; b.x = clamp(b.x, R.x + R.w - s, R.x); if (s * st.aspect < R.h) b.y = clamp(b.y, R.y, R.y + R.h - s * st.aspect); return b
  }
  if (!grabbed) home = close; const a = { ...st.cam }, e = ez(.45, 0, .2, 1), d0 = st.st.dim, l0 = st.st.lit.map(l => l.a), L = st.st.lit
  await st.run(calm ? 1 : 1600, t => { const T = calm ? 1e4 : t; st.st.dim = d0 + (.72 - d0) * smooth(0, 700, T); L.forEach((l, i) => { l.a = Math.max(l0[i], smooth(250 + i * 330, 700 + i * 330, T)) }); if (!grabbed) st.at(a, home(), e(clamp(T / 1300, 0, 1))); placeHot() })
}
function placeHot() { const c = stage.cam; hots.forEach(h => { h.b.style.transform = 'translate(' + (c.x + h.r.x * c.s) + 'px,' + (c.y + h.r.y * c.s) + 'px)'; h.b.style.width = h.r.w * c.s + 'px'; h.b.style.height = h.r.h * c.s + 'px' }); placeCut() }
function hotOff(soft) { if (!hots.length) return; hots = []; $('#hot').replaceChildren(); if (soft && stage) { const d = stage.st.dim, L = stage.st.lit; stage.run(380, t => { stage.st.dim = d * (1 - smooth(0, 380, t)); if (t >= 380) stage.st.lit = [] }) } else if (stage) { stage.st.lit = []; stage.st.dim = 0 } }

const hush = () => talk([credit(sheet), line(walk ? sheet.fact : tale)]) // 灯灭了，话也换回来

// 走进一块：镜头推近，旧纸退回白纸
async function dive(h) { try { await dive_(h) } catch (e) { console.warn(e?.message || e); if (!hosted) return goTable(); run++; stage.stop(); draw.hidden = true; if (ownCut && !kept) page(true); showWho.hidden = false; world.hidden = false; world.style.background = ''; aim = null; stage.reset(); if (ownCut && !kept) stage.st.room = 0; Object.assign(stage.cam, home()); stage.draw(); daylight(); $('#wback').style.opacity = 1; free = true; cur = null; acts(btn('再试一次', () => { anewPiece(h.p || EXTRA[h.r.id]); dive(h) }), ...base()); talk(line(GONE)) } }
async function dive_(h) {
  const me = ++run, r = h.r, st = stage; poke = null; $('#hot').replaceChildren(); hots = []; cutOff(true); acts(); $('#t1').classList.add('fade'); $('#wback').style.opacity = hosted ? 1 : 0; showWho.hidden = true; $('#wfloor').hidden = true; const room0 = st.st.room; free = false; bake(); const s = sheet
  const p = h.p || (hosted && EXTRA[r.id]) || { id: 'x' + Math.round(r.x * 1e4) + '_' + Math.round(r.y * 1e4), sheet: s.id, o: r.o, r, min: howMuch(s, r).min }
  const got = (async () => { if (!p.canvas && !p.img) p.canvas = await cutInk(s, r); await prepare(p) })(), job = hosted ? new Promise((ok, no) => { waitFor(got, () => { if (me === run) talk(line(LATE)) }, () => no(new Error('late'))); got.then(ok, no) }) : got; const [ph, pa] = await sheetImgs(s); st.sheet(s, ph, pa); st.set({ on: 0, blue: photoOf[s.id] ? 1 : 0 }); st.setCard(r)
  cur = p; draw.hidden = false; draw.style.opacity = 0; draw.dataset.m = 'in'; $('#say').textContent = $('#sub').textContent = ''; zoom.snap(); pickNone(); let b; aim = () => { b = st.focus(r, layoutCard()) }; aim(); const a = { ...st.cam }, d0 = st.st.dim, T = calm ? 30 : 1700, e = ez(.5, 0, .2, 1), half = Math.hypot(app.clientWidth, app.clientHeight) / 2; world.style.background = 'var(--white)'
  await Promise.all([job, st.run(T, t => { const u = t / T; st.at(a, b, e(u)); st.st.dim = d0 * (1 - smooth(0, .4, u)); if (u > .4) st.st.lit = []; st.st.room = room0 * (1 - smooth(.2, .7, u)); daylight(); st.st.age = 1 - smooth(.3, .85, u); const g = 1 - smooth(.35, .98, u); st.st.spread = g >= 1 ? 99 : half / st.cam.s * Math.pow(g, 1.5) * 2.4 + .0006 })])
  aim = null; if (me !== run) return; dress(p); draw.style.opacity = ''; await draw.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 1 : 240 }).finished; world.hidden = true; world.style.background = ''; page(false); enter()
}
// 四边一圈，越往里越淡：和着色器里那圈一样
function rimMask(w, h, fe) { const W = 180, H = Math.round(180 * h / w), c = canvas(W, H), g = c.getContext('2d'), d = g.createImageData(W, H), f = fe * Math.min(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d.data[(y * W + x) * 4 + 3] = 255 * (1 - smooth(0, f, Math.min(x, y, W - 1 - x, H - 1 - y))); g.putImageData(d, 0, 0); return c }
// 把画完的蓝色小块烙进大画，下一次还看得见
function bake() {
  if (!sheet) return; const l = (drawnOn[sheet.id] || []).filter(d => !d.baked); if (!l.length) return; const s = sheet, ph = photoOf[s.id] || cache.get(s.img); Promise.all([ph, load(s.paper)]).then(([img, pa]) => { photoOf[s.id] = bakeOn(s, img, pa, l) })
}
function bakeOn(s, img, pa, l) {
    const c = canvas(s.w, s.h), g = c.getContext('2d'); g.drawImage(img, 0, 0, s.w, s.h)
    for (const d of l) {
      const x = d.r.x * s.w, y = d.r.y * s.w, w = d.r.w * s.w, h = d.r.h * s.w, k = canvas(w, h), q = k.getContext('2d'), f = pa.naturalWidth; q.imageSmoothingQuality = 'high'; q.drawImage(pa, d.r.x * f, d.r.y * f, d.r.w * f, d.r.h * f, 0, 0, w, h)
      const t = canvas(w, h), u = t.getContext('2d'), rm = rimMask(w, h, d.how === 'photo' ? .05 : .075); if (d.keep) u.drawImage(d.keep, 0, 0, w, h); u.drawImage(rm, 0, 0, w, h); u.globalCompositeOperation = 'source-in'; u.drawImage(img, x, y, w, h, 0, 0, w, h); q.drawImage(t, 0, 0)
      const n = canvas(w, h), v = n.getContext('2d'); v.drawImage(d.mine, 0, 0, w, h); if (d.how === 'none') { v.globalCompositeOperation = 'destination-out'; v.drawImage(rm, 0, 0, w, h) } q.drawImage(n, 0, 0)
      g.save(); g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, Math.min(w, h) * .059) : g.rect(x, y, w, h); g.clip(); g.drawImage(k, x, y); g.restore(); d.baked = true
    }
    return c
}

// 在大画里走走
let going = '' // 正要去看哪一幅
const order = Object.keys(SHEETS), nextSheet = () => order[(order.indexOf(going || sheet.id) + 1) % order.length]
let framed = false
async function stroll(id, cut) { // cut：从画的那一屏退回来，重新框
  if (looking) mem.set('look', id); going = id
  const me = ++run, s = SHEETS[id], st = getStage(); walk = true; cur = null; free = false; grabbed = false; poke = null; home = () => stage.fit(region()); const was = !world.hidden; hotOff(); cutOff(true)
  if (was) { $('#t1').classList.add('fade'); await $('#cv').animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 1 : 260, fill: 'forwards' }).finished }
  else { $('#t1').replaceChildren(); acts() }
  const first = cut || ownCut && !framed; if (hosted) $('#cv').classList.toggle('blank', !sheet) // 图还没到的时候，画布是黑的，先收着
  world.hidden = false; page(first); $('#wback').style.opacity = 1; showWho.hidden = false; if (first) world.classList.add('day')
  const job = sheetImgs(s); if (hosted) waitFor(job, () => { if (me === run) talk(line(LATE)) }, () => { if (me === run) { talk(line(GONE)); acts(btn('再试一次', () => { anewSheet(s); stroll(id, cut) }, 'go'), ...(looking ? [btn('下一幅', () => stroll(nextSheet()))] : [])) } })
  let ph, pa; try { [ph, pa] = await job } catch (e) { if (hosted) return; throw e } if (me !== run) return
  sheet = s; $('#cv').classList.remove('blank'); st.sheet(s, ph, pa); st.reset(); if (first) st.st.room = 0; daylight(); acts(...(first ? [] : base())); Object.assign(st.cam, looking && !calm && !first ? close1(s) : st.fit(region())); const f = { ...st.cam }, c = { x: f.x + f.s / 2, y: f.y + f.s * st.aspect / 2 }, a = { s: f.s * 1.07, x: c.x - f.s * 1.07 / 2, y: c.y - f.s * 1.07 * st.aspect / 2 }; st.set({})
  $('#cv').getAnimations().forEach(x => x.cancel()); if (cut) { await draw.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 1 : 300 }).finished; draw.hidden = true } else if (!was) await world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 1 : 420 }).finished.then(() => { table.hidden = true }); else $('#cv').animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 1 : 420 })
  if (me !== run) return; free = true; sheetImgs(SHEETS[nextSheet()]).catch(() => {}); if (first) { framed = true; return cutOn() } if (looking) { drift(); if (!mem.get('near')) { mem.set('near', 1); talk([credit(s), line(mouse ? '滚一下滚轮，可以走近看。' : '两根手指，可以走近看。')]); await rest(8000); if (me !== run || !$('#cut').hidden) return } return talk([credit(s), line(s.fact)]) } talk([credit(s), line(s.fact)]); await rest(2700); if (me !== run || !free) return; const l = spare(); if (l.length && $('#cut').hidden) { hotOn(l); talk([credit(s), line('点亮的，都能画。')]) }
}

// 只想看看：从一个角落开始，镜头自己慢慢退。手一碰就停，随便走
function close1(s) { const l = Object.values(PIECES).filter(p => p.sheet === s.id).map(p => p.r).concat(s.extra), r = l[Math.floor(Math.random() * l.length)], R = region(), c = stage.focus(r, R), f = stage.fit(R), k = Math.min(1, f.s * 3.4 / c.s); c.x = R.x + R.w / 2 - (R.x + R.w / 2 - c.x) * k; c.y = R.y + R.h / 2 - (R.y + R.h / 2 - c.y) * k; c.s *= k; return c }
if (looking) world.classList.add('looking')
function drift() { if (calm) return; const a = { ...stage.cam }, e = ez(.35, .1, .35, 1), T = 16000; stage.run(T, t => stage.at(a, home(), e(t / T))) }

// ——— 看大画的手势 ———
{
  const cv = $('#cv'), P = new Map(); let last = null, moved = false, tapT = 0, skipT = -1e4, tx = 0, ty = 0
  const mid = () => { const a = [...P.values()]; return a.length < 2 ? { ...a[0], d: 0 } : { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) } }
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  const limit = () => { const c = stage.cam, f = stage.fit(region()), R = region(), a = stage.aspect; const l = (v, len, lo, size) => len <= size ? lo + (size - len) / 2 : clamp(v, lo + size - len, lo); if (c.s < f.s) { Object.assign(c, f) } c.x = l(c.x, c.s, R.x, R.w); c.y = l(c.y, c.s * a, R.y, R.h) }
  const by = (k, x, y) => { const c = stage.cam, f = stage.fit(region()), n = clamp(c.s * k, f.s * .92, f.s * 9), q = n / c.s; c.x = x - (x - c.x) * q; c.y = y - (y - c.y) * q; c.s = n }
  const go = () => { stage.draw(); placeHot() }
  const settle = () => { const a = { ...stage.cam }; limit(); const b = { ...stage.cam }; if (Math.abs(a.s - b.s) + Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < .5) return go(); Object.assign(stage.cam, a); stage.run(calm ? 1 : 240, t => { stage.at(a, b, smooth(0, 240, t)); placeHot() }) }
  cv.addEventListener('pointerdown', e => { if (pull) { cv.setPointerCapture(e.pointerId); return pull.down(e.pointerId, pos(e)) } if (!free) return; stage.stop(); cv.setPointerCapture(e.pointerId); P.set(e.pointerId, pos(e)); last = mid(); if (P.size === 1) moved = false })
  cv.addEventListener('pointermove', e => { if (pull) return pull.move(e.pointerId, pos(e)); if (!P.has(e.pointerId)) return; P.set(e.pointerId, pos(e)); const m = mid(); if (Math.hypot(m.x - last.x, m.y - last.y) + Math.abs(m.d - last.d) < (moved ? 0 : 4)) return; if (!moved && hots.length) { hotOff(true); hush() } moved = grabbed = true; stage.stop(); if (!hots.length && $('#cut').hidden) { stage.st.dim = 0; stage.st.lit = [] } if (m.d && last.d) by(m.d / last.d, m.x, m.y); stage.cam.x += m.x - last.x; stage.cam.y += m.y - last.y; last = m; go() })
  const up = e => { if (pull) return pull.up(e.pointerId); if (!P.has(e.pointerId)) return; const p = P.get(e.pointerId); P.delete(e.pointerId); if (P.size) { last = mid(); return } if (moved) return settle()
    if (poke) { skipT = performance.now(); return poke() } // 还在说话：点一下，换下一句
    const t = performance.now(); if (t - skipT < 700) return; if (t - tapT < 320 && Math.hypot(p.x - tx, p.y - ty) < 30) { tapT = 0; const f = stage.fit(region()), a = { ...stage.cam }, big = a.s > f.s * 1.3; if (big) Object.assign(stage.cam, f); else { by(3, p.x, p.y); limit() } const b = { ...stage.cam }; Object.assign(stage.cam, a); grabbed = true; if (hots.length) hotOff(); stage.run(calm ? 1 : 380, t => { stage.at(a, b, smooth(0, 380, t)); placeHot() }); return }
    tapT = t; tx = p.x; ty = p.y; if ($('#cut').hidden) { if (hots.length) { hotOff(true); hush() } else { const l = spare(); setTimeout(() => { if (tapT === t && free && l.length && !hots.length && $('#cut').hidden) { hotOn(l); talk([credit(sheet), line('点亮的，都能画。')]) } }, 330) } } }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
  // 手指按在点亮的那一块上，再拖、再捏：也交给大画。只是点一下，还是走进那一块
  const F = new Map(), hot = $('#hot'), give = id => { const o = F.get(id); F.delete(id); if (o && free) cv.dispatchEvent(new PointerEvent('pointerdown', { pointerId: id, pointerType: o.t, clientX: o.x, clientY: o.y, bubbles: true })) }
  hot.addEventListener('pointerdown', e => { F.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.pointerType }); if (F.size + P.size > 1) for (const id of [...F.keys()]) give(id) })
  hot.addEventListener('pointermove', e => { const o = F.get(e.pointerId); if (o && Math.hypot(e.clientX - o.x, e.clientY - o.y) > 9) give(e.pointerId) })
  for (const k of ['pointerup', 'pointercancel']) hot.addEventListener(k, e => F.delete(e.pointerId))
  cv.addEventListener('wheel', e => { e.preventDefault(); if (pull) return pull.wheel(e.deltaY); if (!free) return; grabbed = true; stage.stop(); if (hots.length) hotOff(); const p = pos(e); by(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), p.x, p.y); limit(); go() }, { passive: false })
  if (hosted) $('#hot').addEventListener('wheel', e => { e.preventDefault(); cv.dispatchEvent(new WheelEvent('wheel', e)) }, { passive: false }) // 点亮的那几块上面，滚轮也能走近
}

// ——— 自己框一块 ———
// 在这幅大画里自己框过、手指画到一半的那一块：框先停在那里，点「就画这块」，笔画就都回来
const halfCut = () => { if (!hosted) return null; try { const pre = keyOf('piece', 'x').slice(0, -2); for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), v = k.startsWith(pre) && read(k); if (v && v.s === sheet.id && v.pen?.length) return v.r } } catch {} return null }
let cutR = null
const DIM = hosted ? .55 : .72
function lights() { if (!hosted || !world.classList.contains('page')) return; page(false); grabbed = false; const a = { ...stage.cam }, b = home(); stage.run(calm ? 1 : 420, t => { const k = smooth(0, 420, calm ? 420 : t); stage.st.room = k; stage.at(a, b, k); daylight(); placeHot() }) } // 不框了：灯再暗下来
function cutOn() {
  const lamp = hosted && !world.classList.contains('page'); if (lamp) page(true); if (hosted) home = () => stage.fit(region())
  hotOff(); run++; poke = null; const at0 = performance.now(), free1 = spare()[0], st = stage, c = st.cam, R = region(), p = !isWide() && st.aspect > .8, w = Math.min(.34, Math.max(.2, 120 / c.s)), o = p ? 'p' : 'l', ww = o === 'l' ? w : w * .72, h = o === 'l' ? ww / CARD : ww * CARD
  const cx = clamp((R.x + R.w / 2 - c.x) / c.s, ww / 2, 1 - ww / 2), cy = clamp((R.y + R.h / 2 - c.y) / c.s, h / 2, st.aspect - h / 2); const far = grabbed && c.s > st.fit(R).s * 1.15, half = !far && halfCut(); cutR = cutAt || half ? { ...cutAt || half } : free1 && !far && !(ownCut && !kept) ? { ...free1.r } : { x: cx - ww / 2, y: cy - h / 2, w: ww, h, o }; cutAt = null; $('#cut').hidden = false; free = true
  talk(line('拖到你喜欢的地方。')); acts(...[btn('就画这块', () => { if (performance.now() - at0 < 500 || !cutR) return; const r = { ...cutR }; dive({ r }) }, 'go'), btn(hosted ? '转个方向' : '横竖', turn), !(ownCut && !kept) && btn('算了', () => { cutOff(); lights(); more() })].filter(Boolean)); const d = st.st.dim, r0 = st.st.room, a = { ...c }, b = lamp ? home() : null; st.run(calm ? 1 : 420, t => { const k = smooth(0, 420, calm ? 420 : t); st.st.dim = d + (DIM - d) * k; if (hosted) { st.st.room = r0 * (1 - k); daylight() } if (b) { st.at(a, b, k); placeCut() } }); fixCut()
}
function cutOff(keep) { if (!cutR) return; cutR = null; $('#cut').hidden = true; if (stage && !keep) { stage.st.lit = []; stage.st.dim = 0; stage.draw() } }
function turn() { const r = cutR, cx = r.x + r.w / 2, cy = r.y + r.h / 2; r.o = r.o === 'l' ? 'p' : 'l'; [r.w, r.h] = [r.h, r.w]; r.x = cx - r.w / 2; r.y = cy - r.h / 2; fixCut() }
function fixCut() { const a = stage.aspect, r = cutR, k = r.h / r.w, m = Math.min(.8, a / k * .96); r.w = clamp(r.w, r.o === 'l' ? .1 : .075, m); r.h = r.w * k; r.x = clamp(r.x, 0, 1 - r.w); r.y = clamp(r.y, 0, a - r.h); stage.st.lit = [{ ...r, a: 1 }]; stage.draw(); placeCut() }
function placeCut() { if (!cutR) return; const c = stage.cam, r = cutR, q = howMuch(sheet, r), e = $('#cut'); Object.assign(e.style, { width: r.w * c.s + 'px', height: r.h * c.s + 'px', borderRadius: Math.min(r.w, r.h) * c.s * .059 + 'px', transform: 'translate(' + (c.x + r.x * c.s) + 'px,' + (c.y + r.y * c.s) + 'px)' }); e.classList.toggle('low', c.y + r.y * c.s < 46); const t = $('#cutsay'); t.textContent = hosted ? { 少: '线很少，几分钟', 中: '线不多不少，十几分钟', 多: '线很多，可以画很久' }[q.t] : '线' + { 少: '少', 中: '中等', 多: '多' }[q.t] + '，' + minText(q.min); if (hosted) { const m = c.x + (r.x + r.w / 2) * c.s, h = t.offsetWidth / 2 + 6; t.style.marginLeft = clamp(m, h, app.clientWidth - h) - m + 'px' } }
{
  const e = $('#cut'), P = new Map(); let last = null, grip = false; e.tabIndex = 0; e.setAttribute('aria-label', '卡片框，方向键移动，加减号改大小')
  const mid = () => { const a = [...P.values()]; return a.length < 2 ? { ...a[0], d: 0 } : { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) } }
  const grow = k => { const r = cutR, cx = r.x + r.w / 2, cy = r.y + r.h / 2, q = r.h / r.w; r.w *= k; r.h = r.w * q; r.x = cx - r.w / 2; r.y = cy - r.h / 2 }
  e.addEventListener('pointerdown', v => { stage.stop(); stage.st.dim = DIM; if (hosted) { stage.st.room = 0; daylight() } e.setPointerCapture(v.pointerId); if (!P.size) grip = v.target.id === 'cutgrip'; P.set(v.pointerId, { x: v.clientX, y: v.clientY }); last = mid() })
  e.addEventListener('pointermove', v => { if (!P.has(v.pointerId)) return; P.set(v.pointerId, { x: v.clientX, y: v.clientY }); const m = mid(), s = stage.cam.s, r = cutR; if (P.size > 1) { if (last.d) grow(m.d / last.d) } else if (grip) { const d = ((m.x - last.x) / s + (m.y - last.y) / s * r.h / r.w) / (1 + (r.h / r.w) ** 2), q = r.h / r.w; r.w = Math.max(.06, r.w + d); r.h = r.w * q; last = m; fixCut(); return } r.x += (m.x - last.x) / s; r.y += (m.y - last.y) / s; last = m; fixCut() })
  const up = v => { P.delete(v.pointerId); if (P.size) last = mid(); else grip = false }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up)
  e.addEventListener('wheel', v => { v.preventDefault(); grow(Math.exp(v.deltaY * -.0014)); fixCut() }, { passive: false })
  e.addEventListener('keydown', v => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[v.key]; if (d) { cutR.x += d[0] * .012; cutR.y += d[1] * .012 } else if (v.key === '+' || v.key === '=') grow(1.06); else if (v.key === '-') grow(1 / 1.06); else return; v.preventDefault(); fixCut() })
}

// ——— 照本子大小看 ———
const sz = $('#size'), sbox = $('#sbox')
const closeSize = () => { const f = unsize; unsize = null; f?.(); sz.hidden = true; draw.inert = false; if (hosted) $('#real').focus({ preventScroll: true }) }
$('#real').onclick = () => { if (hosted) unsize ||= over(() => { unsize = null; closeSize() }); sz.hidden = false; draw.inert = true; sz.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); realK ? sized() : gauge(); if (hosted) $('#sback').focus({ preventScroll: true }) }
$('#sback').onclick = closeSize
function gauge() { // 把真卡贴在屏幕上，拉到一样大
  $('.ink', sbox).hidden = true; $('#sgrip').hidden = false; const W = app.clientWidth, H = app.clientHeight; let k = realK || clamp(W / 66, 3.6, 6.2); k = Math.min(k, (H - 210) / 85.6, (W - 60) / 54); $('#ssay').textContent = '把银行卡贴在屏幕上，拉到一样大。'
  const put = () => { const w = 54 * k, h = 85.6 * k; Object.assign(sbox.style, { left: Math.max(14, (W - w) / 2) + 'px', top: '56px', width: w + 'px', height: h + 'px' }); rim($('.rim', sbox), w, h) }; put()
  let on = null; const g = $('#sgrip'); g.onpointerdown = e => { g.setPointerCapture(e.pointerId); on = { x: e.clientX, y: e.clientY, k } }; g.onpointermove = e => { if (!on) return; const d = ((e.clientX - on.x) * 1.2 + (e.clientY - on.y) * .9) / 100; k = clamp(on.k + d, 2.4, Math.min((H - 150) / 85.6, (W - 28) / 54)); put() }; g.onpointerup = g.onpointercancel = () => { on = null }
  $('#sacts').replaceChildren(btn('一样大了', () => { realK = k; mem.set('mm', k); sized() }, 'go'))
}
function sized() {
  const W = app.clientWidth, H = app.clientHeight, i = $('.ink', sbox), L = cur.o === 'l', w = (L ? 85.6 : 54) * realK, h = (L ? 54 : 85.6) * realK, turn = L && w > W - 20; $('#sgrip').hidden = true; i.hidden = false; maskVar(i, cur.url)
  const bw = turn ? h : w, bh = turn ? w : h; Object.assign(sbox.style, { left: (W - bw) / 2 + 'px', top: Math.max(50, (H - 130 - bh) / 2 + 10) + 'px', width: bw + 'px', height: bh + 'px' }); rim($('.rim', sbox), bw, bh); sbox.style.setProperty('--rr', Math.min(w, h) * .059 + 'px')
  Object.assign(i.style, turn ? { width: w + 'px', height: h + 'px', inset: '0 auto auto 0', transformOrigin: '0 0', transform: 'translateX(' + h + 'px) rotate(90deg)' } : { width: '', height: '', inset: '', transform: '' })
  $('#ssay').textContent = turn && !mouse ? '和纸上一样大。把手机横过来看。' : '和纸上一样大。'; $('#sacts').replaceChildren(btn('重新量', gauge, 'alt'), btn(hosted ? SAY.close : '回去画', closeSize, 'go'))
}

// ——— 谁画的 ———
let opener = null
const under = on => { for (const x of [table, world, draw, sz]) x.inert = on } // 盖着一页的时候，Tab 键走不到底下去
function openPanel() { const p = $('#panel'); if (p.hidden) opener = document.activeElement; p.hidden = false; under(true); if (hosted) unpanel ||= over(() => { unpanel = null; closePanel() }); $('.body', p).scrollTop = 0; $('.body', p).focus({ preventScroll: true }) }
let unpanel = null, unsize = null          // 手机的后退键，也只收起盖在上面的这一页
function closePanel() { if ($('#panel').hidden) return; const f = unpanel; unpanel = null; f?.(); $('#panel').hidden = true; under(false); opener?.focus?.({ preventScroll: true }) }
$('#panel .veil').onclick = closePanel
async function credits(list, piece) {
  const b = $('#panel .body'), all = !list; list = list || Object.values(SHEETS).concat(EXTRA_SRC); $('#panel').className = hosted && (!draw.hidden || !table.hidden || world.classList.contains('page')) ? 'white' : ''; b.replaceChildren(btn(SAY.close, closePanel, 'shut')); if (all) b.append(el('p', 'note', '画完再看，会更好玩。'))
  if (hosted && !all) b.append(el('p', 'note early', kept || draw.hidden ? '' : '画完再看，会更好玩。')); if (piece && piece.url && !all && piece.sheet === list[0].id) { // 按住看没改过的原图
    const r = piece.r, s = SHEETS[piece.sheet], d = el('div', 'peek'), i = el('i'), c = canvas(900, 900 * r.h / r.w); d.style.aspectRatio = r.w + '/' + r.h; if (r.o === 'p') d.style.maxWidth = '210px'; maskVar(i, piece.url); load(s.img).then(im => c.getContext('2d').drawImage(im, r.x * s.w, r.y * s.w, r.w * s.w, r.h * s.w, 0, 0, c.width, c.height)); d.append(i, c)
    d.onpointerdown = () => d.classList.add('see'); d.onpointerup = d.onpointerleave = d.onpointercancel = () => d.classList.remove('see'); b.append(d, el('p', 'note', '按住，看没改过的原图。'))
  }
  for (const s of list) { const x = el('article', 'src'); x.append(el('h3', '', s.title)); const dl = el('dl'); for (const [k, v] of [['画的人', s.artist + (s.artistYears ? '（' + s.artistYears + '）' : '')], ['哪一年', s.year], ['用什么画', s.tool], ['你看到的', s.seen], ['在哪里', s.holder], ['网址', s.url], ['许可', s.licence], ['我们改过', s.changed + (hosted && piece && piece.sheet === s.id && piece.changed || '')]]) { const dd = el('dd'); if (k === '网址') { const a = el('a', '', v); a.href = v; a.target = '_blank'; a.rel = 'noopener'; dd.append(a) } else dd.textContent = v; dl.append(el('dt', '', k), dd) } x.append(dl); b.append(x) }
  b.append(el('p', 'note', '几分钟是估计的，没人试过。蓝线、箭头和卡片框是我们加的。')); const a = el('div', 'panelacts'); a.append(btn(SAY.close, closePanel)); b.append(a); openPanel()
}

// ——— 其他 ———
// 从那条线上来：Esc 只收起盖在上面的那一页，别的什么都不做；Ctrl+Z 就是「退一笔」
if (hosted) keys({ close: () => !$('#panel').hidden ? (closePanel(), true) : !sz.hidden && (closeSize(), true), undo: undo1 })
addEventListener('keydown', e => {
  if (hosted && e.key === 'Escape') return
  if (e.key === 'Escape') { if (!$('#panel').hidden) closePanel(); else if (!sz.hidden) closeSize(); else if (cutR) { if (ownCut && !kept) return; cutOff(); lights(); more() } else if (table.hidden) goTable() }
  else if (pull && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pull.go() }
  else if (!draw.hidden && draw.dataset.m === 'paper' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) setStep(clamp(step + (e.key === 'ArrowRight' ? 1 : -1), 1, 3))
})
let rz = 0
addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if (hosted) { groundOf = ''; ground(draw.hidden || !cur ? 26 : cardRect(cur.o).x); if (draw.hidden) gx() } if (!table.hidden) placeLead(); if (!draw.hidden && cur) { zoom.snap(); layoutCard() } if (aim) aim(); if (!sz.hidden) realK ? sized() : gauge(); if (!world.hidden && stage && (free || cutR)) { grabbed = false; Object.assign(stage.cam, home()); stage.draw(); placeHot() } }) })
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => { if (!e.target.closest('a')) e.preventDefault() })
if (!direct) { lead(); lay(); document.fonts?.ready.then(placeLead) }
if (!direct) addEventListener('load', () => setTimeout(() => GROUPS[group].forEach(id => prepare(PIECES[id]).catch(() => {})), 900))
if (location.hash === '#debug') Object.assign(window, { dbg: { get stage() { return getStage() }, reveal, get cur() { return cur }, get pull() { return pull }, run: () => run } })

// ——— 从线上来：直接到能下笔的那一屏 ———
const seatOf = p => known(p) ? p.id : 'frame.' + p.sheet          // 那条线认得的名字
function start(p, b) {
  if (hosted) sit(seatOf(p)); cur = p; back = b; if (b?.id) fix = b.id; finger = b ? b.at === 'finger' : byFinger || !!left(p); table.hidden = true; clean(); draw.hidden = false; draw.classList.add('wait'); draw.dataset.m = 'in'; floor(); $('#say').textContent = $('#sub').textContent = ''; pickNone(); side(); layoutCard()
  const first = b || finger; fetch1(p, first); if (!first) enterLine() // 平常不等图：框可以先描。接着上次的、用手指画的，要等图到
}
function fetch1(p, first) {
  const s = SHEETS[p.sheet], here = () => cur === p && ready === mine; let late = false, lost = false
  const mine = ready = (async () => { if (!p.canvas && !p.img) p.canvas = await cutInk(s, p.r); await prepare(p); if (!here()) return; dress(p); draw.classList.remove('wait'); warm(s) })()
  waitFor(mine, () => { if (here()) { late = true; first ? say(LATE) : draw.dataset.m === 'trace' && say($('#say').textContent, LATE) } }, () => { if (here()) { lost = true; finger = false; side(); draw.dataset.m = 'in'; say(GONE); pick(btn('再试一次', () => { if (!p.img) anewSheet(s); anewPiece(p); start(p, back) }, 'eq')) } })
  mine.then(() => { if (!here()) return; if (first || lost) enterLine(); else if (late && draw.dataset.m === 'trace') traceSay() }, () => {})
}
// 老的一条记录、或者走到一半的地方：说的是哪一块
const pieceOf = (id, sheet, r) => PIECES[id] || EXTRA[id] || (SHEETS[sheet] && r ? { id, sheet, o: r.o, r, min: 5 } : null)
// 刚才已经存好了，页面又被打开一次：直接站在画完的那一屏
async function resume(id) {
  const w = await get(id).catch(() => null), x = w?.extra, p = x && pieceOf(x.piece, x.sheet, x.frame); if (!p) return false
  table.hidden = true; kept = id; keptP = cur = p; keptHow = w.how; ground(26); world.hidden = false; $('#wback').style.opacity = 1
  await waitFor((async () => { if (!p.canvas && !p.img) p.canvas = await cutInk(SHEETS[p.sheet], p.r); await prepare(p) })(), () => { talk(line(LATE)); acts(homeBtn()) }, () => {}); await show2(p, w.how, w.ink ? await fromPNG(w.ink) : tint(p.black ? p.outImg : p.inkImg, PEN), ++run, performance.now(), true); return true
}
async function hello() {
  // 新走进来的：点名要画哪一块，就是哪一块；只想看看，就让他看。上次停在别的地方，笔画都在那一块自己的格里，不会丢。只有照片还没存上的，要先接着
  const b = draft.get(), newly = performance.getEntriesByType('navigation')[0]?.type === 'navigate', at1 = b && b.r ? pieceOf(b.p, b.s, b.r) : null, was = at1 && newly && b.at !== 'held' && (looking || (task && at1.id !== task.id)) ? null : at1, id = savedHere(); if (id) kept = id
  if (was && (b.at !== 'finger' || left(was))) return start(was, b); if (id) { try { if (await resume(id)) return } catch (e) { console.warn(e) } gone = true; return leave(id) }
  if (redo) { const w = await get(redo).catch(() => null), x = w?.extra, p = x && pieceOf(x.piece, x.sheet, x.frame); if (p) return start(p, { at: 'ask' }) }
  if (task) start(task); else if (ownCut) stroll(ownCut.id)
  else if (looking) { const l = order.filter(k => k !== mem.get('look')); stroll(l[Math.floor(Math.random() * l.length)]) }
}
if (hosted) {
  { const t = $('#talk'), o = new ResizeObserver(() => { t.classList.toggle('long', t.scrollHeight > t.clientHeight + 4); world.style.setProperty('--talk', t.offsetHeight + 'px') }); o.observe(t); o.observe($('#t1')); o.observe($('#acts')) } // 字放得很大，放不下的时候才接手指，好往下滚；平时手指碰的是大画
  const H = document.documentElement; H.classList.toggle('direct', direct || !!redo); $('#exit').textContent = '回到那条线'; paperURL().then(u => app.style.setProperty('--tile', 'url("' + u + '")'))
  const who = (id, to) => { const b = btn('谁画的', () => { const p = !draw.hidden && cur || (keptP?.sheet === sheet?.id && keptP) || null, s = !draw.hidden && cur ? SHEETS[cur.sheet] : sheet; if (s) credits([s], p) }, 'word'); b.id = id; to.append(b); return b }; who('dwho', $('.top', draw)); showWho = who('wwho', world); showWho.hidden = true; ground(26)
  // 看法（三个点、照本子大小看）一排；下面一排左边是安静的小字，「退一笔」永远在最左，右边是主要的按钮
  const bar = el('div', 'bar'), q = el('div', 'qs'), sides = el('span'), row = el('div', 'steps'); sides.id = 'sides'; $('#dots').before(row); row.append($('#dots'), $('#real')); q.append($('#undo'), sides, $('#oops')); bar.append(q, $('#pick'), $('#done')); $('.foot', draw).append(bar); $('#sback').textContent = SAY.close; $('#sback').className = 'word'; $('#first')?.remove()
  hello()
}
