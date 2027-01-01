// 看图：想逛的时候来这里。上面选按什么找（画风、画什么、画法、谁画的），下面一类一类，左右滑就换。
import { $, el, btn, svg, solo, roll, signed, columns, mem, MOUSE, CALM, hash, clamp } from './kit.js'
import { PICS, SRC, BOOKS, SUBJ, FEEL, picOf, at, mine, signOf } from '../pics/index.js'
import { partner } from './easel.js'
import { swipe, slide } from './swipe.js'
import { look, show } from './paint.js'
import { GROUPS, waysFor, wayOf } from './verbs.js'
import * as store from './store.js'
import * as sug from './suggest.js'
import { seek, famous, named, known, knows, exact, thingOf, timeIn } from './find.js'
import { crops, openHow } from './how.js'
import { openCats, nameOf, saved } from './cats.js'
import { HOW } from '../pics/how.js'
import { styleOf, styleBy, openStyle, styled, things, picsOf, smallFace } from './styles.js'
import { FAMS, FAMOUS, STYLES, WORDS } from '../pics/styles.js'
import { DRILL, TAGGED, PEOPLE, FRONT } from '../pics/cast.js'
import { page, start, go, goto, stale, enterRoom, keyOf } from './app.js'

// ———— 墙上的一张 ————
// 小图没到：先写着它的名字，网回来了再拿一次
function absent(b, i, p) { i.onerror = null; i.hidden = true; const n = b.appendChild(el('em', 'noimg', p.n)); addEventListener('online', () => { if (!b.isConnected) return; n.remove(); i.hidden = false; i.onerror = () => absent(b, i, p); i.src = at(p, 't') }, { once: true }) }
export function tile(p, list) {
  const b = btn('', () => open(p.key, list, b), 'tile'), i = new Image(); b.style.setProperty('--r', (p.w / p.h).toFixed(3)); i.loading = 'lazy'; i.decoding = 'async'; i.width = p.w; i.height = p.h; i.alt = p.n; i.src = at(p, 't'); i.onerror = () => { i.onerror = () => absent(b, i, p); i.src = at(p) }; b.append(i, signed(signOf(p)))
  b.dataset.k = p.key; if (store.isKept(p.key)) b.classList.add('kept'); if (MOUSE && p.n) b.append(el('em', 'cap', p.n + (SRC[p.src]?.who ? '　' + SRC[p.src].who : ''))); return b          // 鼠标停上去，下面出名字和谁画的
 
}
// 点一张：它从墙上长大，变成那一页
const open = solo(async (key, list, b) => {
  const { openPic } = await import('./pic.js'), run = () => openPic(key, { list: typeof list === 'function' ? list() : list }), i = b?.querySelector('img'); if (!i || !document.startViewTransition || CALM) return run()
  let c = null; i.style.viewTransitionName = 'pic'; try { const t = document.startViewTransition(async () => { i.style.viewTransitionName = ''; const P = run(); P.root.classList.add('still'); c = P.root.querySelector('.stage canvas'); c.style.viewTransitionName = 'pic'; await Promise.race([P.first, new Promise(r => setTimeout(r, 260))]) }); t.ready.catch(() => {}); await t.finished } catch {} finally { i.style.viewTransitionName = ''; if (c) c.style.viewTransitionName = '' }
})

let root, wrap, filters, wallEl, view, dimBar
// 没有网打开：先看手机里存着哪些图，墙和「今天」都先给看得到的
let HAD = null, SOME = []; const had = (p, k) => HAD.has(at(p, k).split('?')[0]), stock = async () => { if (navigator.onLine !== false || !globalThis.caches) return; try { HAD = new Set((await (await caches.open('ddx-line-pic')).keys()).map(r => r.url.split('?')[0])); SOME = PICS.filter(p => had(p)) } catch { HAD = null } }
const works = async () => W = await store.works().catch(() => []); let W = []
const now = () => sug.taste(store.st.sig, picOf, PICS, Date.now(), store.st.nots, store.st.want)
// ———— 筛子 ————
const F = { s: '', t: '', f: '', q: '', k: '' }          // s：画风（一堆，或者一种）；t：画什么；f：什么样子；q：打的字；k：日漫里练什么（脸、脸/侧面……，pics/cast.js）
function chips(list, cur, on, label) { const r = el('div', 'chips'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', label); for (const [v, n] of list) { const b = btn(n, () => { on(v); for (const x of r.children) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b) } b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }) }); b.classList.toggle('on', v === cur); b.setAttribute('aria-pressed', v === cur); r.append(b) } return r }
const has = (k, v) => PICS.some(p => p[k].includes(v))
const TG = new Map(), tagSet = k => { if (!TG.has(k)) TG.set(k, new Set((TAGGED[k] || '').split(' '))); return TG.get(k) }
const passes = p => (!F.k || F.q || tagSet(F.k).has(p.key)) && (F.q || !F.s || (o => o && (o.fam === F.s || o.id === F.s))(styleOf(p))) && (F.q || !F.t || (F.t[0] === '@' ? thingOf(p)?.k === F.t.slice(1) : p.t.includes(F.t))) && (F.q || !F.f || (F.f === '真' ? /圆珠笔|ballpoint/i.test(SRC[p.src]?.tool || '') : F.f === '步' ? !!p.s : F.f === '5' ? p.m <= 6 : p.f.includes(F.f)))
// ———— 按什么找 ————
// 一类一类排成一排，点着换，或者左右滑。v：现在在哪一类
const baseOf = { s: () => FAMS.map(f => f.id), t: () => SUBJ.filter(s => has('t', s)) }, rowOf = d => (saved(d) || baseOf[d]()).map(id => [id, nameOf(d, id)]).filter(x => x[1])          // 主人自己排过的，照主人的
const DIMS = [
  { id: 's', n: '画风', list: () => [['', '全部'], ...rowOf('s')] }, { id: 't', n: '画什么', list: () => [['', '全部'], ...rowOf('t')] },
  { id: 'w', n: '画法', list: () => GROUPS.map(g => [g.id, g.n]) }, { id: 'p', n: '谁画的', list: () => [['', '全部'], ...FAMS.map(f => [f.id, f.n])] },
]
const V = { d: 's', s: '', t: '', w: 'a', p: '' }, dimOf = () => DIMS.find(d => d.id === V.d), cat = () => V.d === 's' ? (F.s && dimOf().list().some(x => x[0] === F.s) ? F.s : famNow() || '') : V[V.d]
let tabRow = null
function filterBar() {
  const box = el('div', 'filters'), d = dimOf(), wall = V.d === 's' || V.d === 't', r2 = chips([['', '全部'], ['5', '五分钟画得完'], ...(PICS.some(p => p.s) ? [['步', '有一步一步的']] : []), ...(PICS.filter(p => /圆珠笔/.test(SRC[p.src]?.tool || '')).length > 9 ? [['真', '真的圆珠笔画的']] : []), ...Object.entries(FEEL).filter(([k]) => has('f', k))], F.f, v => { F.f = v; memKeep(); build(true) }, '什么样子'); r2.classList.add('second')
  const dims = el('div', 'dims', ...DIMS.map(x => { const b = btn(x.n, () => { if (F.q) { F.q = ''; V.d = x.id } else V.d = x.id; open2(0) }, x.id === V.d && !F.q ? 'on' : ''); b.setAttribute('aria-pressed', x.id === V.d); return b })), find = btn('', () => { box.classList.add('finding'); i.focus({ preventScroll: true }); toTop(); if (i.value || $('.past', box)) return; store.small.get('finds', []).then(L => { const q = L.filter(x => x.n > 0).slice(-6).reverse(); if (!q.length || i.value) return; const r = el('div', 'chips past', ...q.map(x => btn(x.q, () => { r.remove(); i.value = x.q; i.oninput({}) }))); $('.one', box).after(r); i.addEventListener('input', () => r.remove(), { once: true }) }) }, 'find'), i = el('input'), x = btn('不找了', () => { i.value = ''; F.q = ''; box.classList.remove('finding'); open2(0) }, 'q')
  tabRow = chips(d.list(), cat(), v => { const L = d.list().map(x => x[0]); pickCat(v, Math.sign(L.indexOf(v) - L.indexOf(cat()))) }, d.n); const more = wall && (V.d === 't' || V.s) ? btn('什么样子', () => { const on = box.classList.toggle('all3'); more.setAttribute('aria-expanded', on) }, 'more-b') : ''; if (more) tabRow.append(more); if (wall) { const e = btn('自己排', () => openCats(V.d, baseOf[V.d](), () => { const f = filterBar(); filters.replaceWith(f); filters = f }), 'more-b own-b'); tabRow.append(e) }
  box.append(el('div', 'one', find, dims, el('div', 'ask-in', i, x)), el('div', 'two', tabRow, r2)); if (F.f) box.classList.add('all3'); let t = 0
  find.append(svg('M10.500 4.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l4.500 4.500')); find.setAttribute('aria-label', '找'); i.type = 'search'; i.placeholder = '想画什么？比如：猫'; i.enterKeyHint = 'search'; const typed = () => { clearTimeout(t); t = setTimeout(() => { const v = i.value.trim(); if (v === F.q) return; typedQ = F.q = v; build(true) }, 260) }; i.oninput = e => { if (!e.isComposing) typed() }; i.addEventListener('compositionend', typed); if (F.q) { i.value = window.tr ? window.tr(F.q) : F.q; box.classList.add('finding') }          // 拼音还没选好字，先不找
  i.onkeydown = e => { if (e.isComposing) return; if (e.key === 'Enter') i.blur(); if (e.key === 'Escape') x.click() }; requestAnimationFrame(() => { const b = $('.on', tabRow); if (b) tabRow.scrollLeft = b.offsetLeft - tabRow.clientWidth / 2 + b.offsetWidth / 2 }); return box
}
// 每一类各记各的位置：滑走再滑回来，还在刚才那张（墙记着那一张和顺序，别的几类记着滑到多高）
let dl = '', typedQ = '', hq = 0; const heard = n => { clearTimeout(hq); const q = F.q.trim().slice(0, 24); if (q && F.q === typedQ) hq = setTimeout(() => { if (F.q === typedQ && F.q.trim().slice(0, 24) === q) store.sought(q, n) }, 1800) }          // 打字找的：停下来一会儿才记，打到一半的不算
const SPOT = new Map(); let curCat = ''; const catKey = () => F.q ? '' : [V.d, F.s, F.t, F.f, F.k, V.d === 'w' ? V.w : V.d === 'p' ? V.p : ''].join('|')
function leaveCat() { if (!curCat || F.q) return; const w = feed.length ? where() : scrollY > 60 ? { y: scrollY } : null; w ? SPOT.set(curCat, w) : SPOT.delete(curCat) }
function backTo_() { const w = SPOT.get(curCat); if (!w) return; if (w.k) return requestAnimationFrame(() => settle(w)); for (const ms of [60, 250, 600]) setTimeout(() => { if (curCat && SPOT.get(curCat) === w && Math.abs(scrollY - w.y) > 4 && scrollY < 5) scrollTo(0, w.y) }, ms) }
// 换到某一类。d：从哪边进来
function pickCat(v, d = 0) { if (!F.q && v === cat() && !(V.d === 's' && F.s !== v)) { SPOT.delete(curCat); return toTop() } leaveCat(); if (V.d === 's') F.s = v; else if (V.d === 't') F.t = v; V[V.d] = v; F.q = ''; open2(d) }
// 旁边那一类
const beside = d => { if (F.q) return null; const L = dimOf().list(), i = L.findIndex(x => x[0] === cat()) + d; return L[i] || null }
// 整个重新摆：上面的字、下面的内容
function open2(d) { if (V.d !== 's' || F.s !== 'jp') F.k = ''; if (curCat && curCat !== catKey()) leaveCat(); if (V.d !== 's') F.s = ''; else F.s = F.s || V.s; if (V.d !== 't') F.t = ''; else F.t = V.t; const f = filterBar(); filters.replaceWith(f); filters = f; memKeep(); const k = catKey(), w = SPOT.get(k); if (w?.k) memo = w; slide(view, d, () => build(true)); memo = null; curCat = k; backTo_() }
export function showDim(d) { F.q = F.k = ''; V.d = d; if (d === 's') F.s = V.s = ''; open2(0) }
export const aim = d => { if (!DIMS.some(x => x.id === d)) return; if (wallEl) return showDim(d); const m = mem('look') || {}; mem('look', { ...m, d, ...(d === 's' ? { s: '' } : d === 't' ? { t: '' } : {}) }) }          // 还没打开以前就说好按什么找（网址里的 ?go=look&t=…）
const memKeep = () => mem('look', { d: V.d, s: V.s, t: V.t, w: V.w, p: V.p, f: F.f, day: sug.dayseed() })          // 「好笑的」「五分钟画得完」只记当天
const famNow = () => F.s && (styleBy(F.s)?.fam || F.s)
// 挑了一堆画风（日漫……）：墙的最上面有一排，再挑是哪一种（少年漫画、Q 版……）
function which() {
  const cur = styleBy(F.s), fam = famNow(), L = fam && !F.q ? STYLES.filter(s => s.fam === fam && picsOf(s.id).length) : []; if (L.length < 2) return ''
  const r = chips([['', '全部'], ...L.map(s => [s.id, s.n])], cur?.id || '', v => { leaveCat(); F.k = ''; F.s = v || fam; const k = catKey(), w = SPOT.get(k); if (w?.k) memo = w; build(true); memo = null; curCat = k; backTo_() }, '哪一种'); r.classList.add('pics'); [...r.children].forEach((b, i) => { const p = i && smallFace(L[i - 1]); if (!p) return b.classList.add('bare'); const im = new Image(); im.loading = 'lazy'; im.alt = ''; im.src = at(p, 't'); b.prepend(im) }); requestAnimationFrame(() => { const b = $('.on', r); if (b) r.scrollLeft = b.offsetLeft - 60 }); return el('div', 'which', r, cur ? el('p', 'note', cur.l, btn('看它怎么画', () => openStyle(cur.id), 'alt')) : '')
}
// 日漫多两排：练什么（脸再分正面、侧面、抬头……；表情再分）；跟着一个人画（同一个人的好几张，从最简单的脸到全身）
const jump2 = k => { leaveCat(); F.k = k; const c = catKey(), w = SPOT.get(c); if (w?.k) memo = w; build(true); memo = null; curCat = c; backTo_() }
function drills() {
  if (F.s !== 'jp' || F.q || !DRILL.length) return ''; const [a] = F.k.split('/'), sub = a ? Object.keys(TAGGED).filter(k => k.startsWith(a + '/')) : [], r = chips([['', '全部'], ...DRILL.map(k => [k, k])], a, jump2, '练什么'); r.classList.add('drl'); requestAnimationFrame(() => { const b = $('.on', r); if (b) r.scrollLeft = b.offsetLeft - 60 })
  const people = F.k || !PEOPLE.length ? '' : el('div', 'folk', el('p', 'note', '跟着一个人画：换角度，换心情'), roll(el('div', 'row', ...PEOPLE.map(w => { const b = btn('', () => openFolk(w), 'folk1'), i = new Image(), p = picOf(w.face); i.loading = 'lazy'; i.alt = ''; if (p) i.src = at(p, 't'); b.append(i, el('span', '', w.n)); return b }))), signed(signOf(...PEOPLE.map(w => picOf(w.face))))); return el('div', 'drl-in', el('div', 'drl-row', el('span', 'note', '练'), r), sub.length ? chips([[a, '全部'], ...sub.map(k => [k, k.split('/')[1]])], F.k, jump2, a + '，再分') : '', people)
}
function openFolk(w) { const L = w.pics.map(picOf).filter(Boolean), k = L.map(p => p.key), drew = new Set(W.map(x => x.item)); page(el('div', 'book', el('h1', '', w.n), el('p', 'lead', w.l), columns(L, p => { const t = tile(p, k); if (drew.has(p.key)) t.classList.add('done'); return t })), { name: 'bookp' }) }
// 只看一堆、或者一种画风的时候，最前面是每一种最像它的那几张（封面、「一眼就认得出」的那几张）：第一眼就知道来对了
const typical = () => { if (F.k) return []; if (F.s === 'jp' && FRONT.length) return FRONT.map(picOf).filter(p => p && passes(p)); const R = STYLES.filter(s => s.fam === F.s || s.id === F.s).map(s => [...new Set([s.face, s.first?.k, ...(s.spot || []).map(x => x.k)])].map(picOf).filter(p => p && styleOf(p) === s && passes(p))), out = []; for (let i = 0; i < 4; i++) for (const L of R) if (L[i]) out.push(L[i]); return out }
// 打的是漫画里的做法（速度线、对话框、分镜）：带去那一种画法，下面放看得到这种做法的图。[画法, 会怎么打, 「这样东西怎么画」的哪一组, 哪种画风]
const DOING = [['dash', '速度线 集中线 效果线 冲击线', 'speed', 'shonen'], ['talk', '对话框 话泡 气泡 对白 台词', '', 'gag'], ['four', '分镜 分格', '', 'gag'], ['mood', '青筋 汗滴 汗珠 漫画符号 漫画记号', 'manpu', 'gag']]

// 墙里夹一条「同样是猫，六种画风」：第二条、第七条、第十三条
function crossed(L, seed) { const T = things(), n = '零一二三四五六七八九十'; [1, 6, 12].forEach((at, i) => { const t = T[(seed * 7 + i * 5) % Math.max(1, Math.min(T.length, 18))]; if (t && t.L.length > 3) L.splice(Math.min(at, L.length), 0, { kind: 'cross', id: 'cross:' + t.k + i, title: `同样是${t.k}，${t.L.length > 19 ? '二十来' : t.L.length > 10 ? '十几' : n[t.L.length]}种画风`, t }) })
  // 每天请两种画风出来露面：四十几种，三个星期轮一遍
  const S = STYLES.filter(s => picsOf(s.id).length > 5); [3, 10].forEach((at, i) => { const s = S[(Math.floor(Date.now() / 864e5) * 2 + i) % Math.max(1, S.length)]; if (s) L.splice(Math.min(at, L.length), 0, { kind: 'style', id: 'style:' + s.id + i, title: '画风：' + s.n, s, pics: [...picsOf(s.id)].sort((a, b) => (b.b || 0) - (a.b || 0) || a.d - b.d || hash(a.key + seed) - hash(b.key + seed)).slice(0, 7) }) }); if (W.length < 3) L.splice(1, 0, { kind: 'pen', id: 'pen', title: '一支圆珠笔，能做这么多' }); else if (seed % 4 === 2) L.splice(Math.min(5, L.length), 0, { kind: 'pen', id: 'pen', title: '一支圆珠笔，能做这么多' }); if (seed % 3 === 0 && quick(4, seed).length > 3) L.splice(Math.min(6, L.length), 0, { kind: 'quick', id: 'quick', title: '全世界的人，二十秒画的', pics: quick(8, seed) }); return L }
// ———— 墙：一段一段往下长 ————
let feed = [], strips = [], pos = 0, sp = 0, chunk = 0, cols = 2, end = null, keys = []
const colsNow = () => { const w = wallEl?.clientWidth || innerWidth; return w < 520 ? 2 : clamp(Math.round(w / (w < 900 ? 190 : 218)), 3, 7) }
// 筛子滚到屏幕最上面。hold：自己滚的这一下，不算主人在往下看
let hold = 0, spot = null, memo = null, late = false, turning = false          // turning：正在转屏幕，这时候量到的不算
// 打了字、还没往下滑（或者一张都没找到）：没有哪一张可以对，只记着打了什么。刷新以后字还在
const asked = () => F.q ? { k: '', dy: 0, keys, f: { ...F }, v: { ...V }, day: sug.dayseed() } : null
// 墙现在看到哪里：最上面那一张、离屏幕顶多少、整面墙的顺序。转一下手机、刷新、去房间再回来，都回到这一张
export function where() {
  if (turning || !wallEl?.isConnected || !feed.length && !F.q || document.documentElement.classList.contains('covered')) return spot; if (!feed.length || scrollY < 60) return spot = asked()
  const top = Math.max(0, filters.getBoundingClientRect().bottom); for (const t of wallEl.querySelectorAll('.col .tile, .tile.wide')) { const r = t.getBoundingClientRect(); if (r.bottom > top + 24) return spot = { k: t.dataset.k, dy: Math.round(r.top), keys, f: { ...F }, v: { ...V }, day: sug.dayseed() } } return spot
}
function land(w) { if (!w?.k) return; const find = () => wallEl.querySelector(`.col .tile[data-k="${w.k}"], .tile.wide[data-k="${w.k}"]`); let t, n = 0; while (!(t = find()) && pos < feed.length && n++ < 150) more(); if (!t) return; hold = performance.now() + 700; const d = t.getBoundingClientRect().top - w.dy; while (n++ < 160 && pos < feed.length && document.documentElement.scrollHeight < scrollY + d + innerHeight + 300) more(); if (Math.abs(d) > 3) scrollBy(0, d) }          // 下面要够长，才滚得到
// 对准，再等字和图到齐了多对两次；主人一动手就不再动
function settle(w) { if (!w?.k) { if (w) spot = w; return } let mine = false; for (const k of ['pointerdown', 'wheel', 'keydown']) addEventListener(k, () => { mine = true }, { once: true, passive: true }); const go = () => { if (!mine && !turning && wallEl.isConnected) { land(w); spot = w } }; go(); for (const ms of [120, 400, 900]) setTimeout(go, ms) }
// 开机时叫一次：上次看到哪里
export const recall = w => { memo = w?.day === sug.dayseed() ? w : null; if (memo) { Object.assign(F, memo.f); if (memo.v) Object.assign(V, memo.v) } }          // 按什么找的（画风、画什么……）也要记，不然刷新以后变成封面
// 宽窄变了：顺序不动，只重新排几列
function relay() { late = false; const w = spot; cols = colsNow(); pos = sp = chunk = 0; const h = wallEl.offsetHeight; wallEl.style.minHeight = h + 'px'; wallEl.replaceChildren(); wallEl.style.setProperty('--c', cols); more(); land(w); wallEl.style.minHeight = ''; settle(w) }
const toTop = () => { const y = wrap.getBoundingClientRect().top + scrollY; hold = performance.now() + 700; wrap.classList.remove('down'); if (Math.abs(scrollY - y) > 4) scrollTo({ top: y }) }
// 打了字：给哪些图、上面说什么。nm 打的是画风的名字（日漫、手账、「日漫的脸」）；star 是有版权的（海贼王），下面给同一种画风的；都不是就照字找
//   先后：整句就是一种画风 → 我们有的名字 → 有版权的名字 → 能放还没有的 → 话里带着画风（日漫的脸）→ 照字找 → 不认得，照实说
function lookup(all, q = F.q) {
  if (window.trq) q = window.ENALIAS?.[q.trim().toLowerCase()] || q.replace(/^\s*(how (do (you|i)|to|can i) draw|draw me|draw) /i, '')          // 英文：画什么、怎么画，先拿掉前面那几个字
  const tm = !exact(q, FAMS, STYLES) && !known(q, WORDS.have) && timeIn(q); if (tm) { const A = all.filter(p => p.m >= tm.lo && p.m <= tm.hi && (!tm.easy || p.d === 1)), r = tm.rest ? lookup(A, tm.rest) : { nm: null, star: null, none: null, way: '', loose: false, feed: A }; return { ...r, feed: r.feed.filter(p => p.mine || p.m >= tm.lo && p.m <= tm.hi), tm } }          // 「十分钟的脸」
  const own = store.st.my.map(p => picOf('my/' + p.id)).filter(p => p && p.n.toLowerCase().includes(q.toLowerCase())), uniq = L => [...new Set(L)], no = { nm: null, star: null, none: null, way: '', loose: false }, sty_ = i => all.filter(p => styleOf(p)?.id === i), just = exact(q, FAMS, STYLES)
  const d = DOING.find(x => x[1].split(' ').includes(q)); if (d) return { ...no, way: d[0], feed: uniq([...own, ...(HOW.find(h => h.id === d[2])?.items || []).map(x => picOf(x.k)).filter(Boolean), ...sty_(d[3])]) }
  const hg = HOW.find(h => HOWS_[h.id]?.split(' ').includes(q.toLowerCase())); if (hg) return { ...no, feed: uniq([...own, ...hg.items.map(x => picOf(x.k)).filter(Boolean)]) }          // 「姿势」「褶皱」：上面是那一组，下面是那一组用到的图
  if (!just) {
    const h = known(q, WORDS.have); if (h) { const K = (h.k || []).map(picOf).filter(Boolean), s = h.s && styleBy(h.s); if (s) return { ...no, nm: { s, rest: '' }, feed: uniq([...own, ...sty_(h.s)]) }; const t = K[0] && styleOf(K[0]); return { ...no, feed: uniq([...own, ...K, ...(t ? sty_(t.id) : [])]) } }
    const star = famous(q, FAMOUS); if (star) return { ...no, star, feed: uniq([...own, ...sty_(star.s)]) }
    const n = known(q, WORDS.none); if (n) { const S = seek(q, all, SRC); return { ...no, none: { n: n.n, free: true, s: n.s }, feed: uniq([...own, ...(S.loose ? [] : S), ...(n.s ? sty_(n.s) : [])]) } }
  }
  const nm = named(q, FAMS, STYLES); if (nm) {
    const inS = nm.s.fam ? p => styleOf(p) === nm.s : p => styleOf(p)?.fam === nm.s.id, S = seek(nm.rest || q, all, SRC), hit = S.loose ? [] : S, A = hit.filter(inS)
    if (!nm.rest) return { ...no, nm, feed: uniq([...own, ...A, ...all.filter(inS), ...hit]) }          // 整句就是画风的名字：那一种全部，再接上别的对得上字的
    if (A.length) return { ...no, nm, feed: uniq([...own, ...A, ...hit]) }          // 「日漫的脸」：日漫里的脸，再来是别的脸
    return { ...no, loose: true, feed: uniq([...own, ...hit, ...all.filter(inS)]).slice(0, 80) }
  }
  let S = seek(q.replace(/(怎么|怎样|如何)画/, '') || q, all, SRC); const W2 = q.split(/[\s、,，+]+|和|跟|或者/).filter(Boolean); if (S.loose && W2.length > 1 && W2.length < 5 && W2.every(w => knows(w))) { const L = W2.map(w => seek(w, all, SRC)), out = []; for (let i = 0; i < 90; i++) for (const l of L) if (l[i]) out.push(l[i]); S = uniq(out) }          // 「猫 狗」：没有一张两样都有，就猫一张、狗一张轮着来
  if (S.loose && /(怎么|怎样|如何)画/.test(q) && howOf_(q)) return { ...no, feed: own }; if ((S.loose || !S.length) && !knows(q) && !own.length) return { ...no, none: { n: q }, feed: [] }
  return { ...no, loose: !!S.loose && !own.length && S.length > 0, feed: [...own, ...S] }
}
// 「手怎么画」「画眼睛」「手」：有一组是讲这个的，就在上面放一条
const HOWS_ = { pose: '姿势 动作 动态 摆姿势 pose', expr: '表情 颜艺', manpu: '漫画符号 漫画记号 青筋 汗滴 汗珠', speed: '速度线 集中线 效果线 冲击线', cloth: '褶皱 衣褶 褶子', far: '远近 透视', dark: '阴影 排线', chibi: '头身 q版身体' }
const howOf_ = q => { const just = HOW.find(h => h.n === q.trim() || HOWS_[h.id]?.split(' ').includes(q.trim().toLowerCase())); if (just) return just; const v = q.toLowerCase().replace(/(怎么|怎样|如何)画|画法|画|的|\s/g, ''); return v ? HOW.find(h => h.n.replace(/怎么画.*/, '') === v) || (v.length > 1 && HOW.find(h => h.n.replace(/怎么画.*/, '').includes(v) || v.includes(h.n.replace(/怎么画.*/, '')) && h.n.replace(/怎么画.*/, '').length > 1)) || null : null }
// 不是一面墙的那几类：全部画风（一种一种的封面）、画法、谁画的
let ready = null
function other() {
  if (F.q || V.d === 't' || V.d === 's' && F.s) return false; wrap.classList.remove('filtering'); feed = keys = strips = []; pos = 0; spot = null; io?.disconnect(); const box = el('div', 'way1 look-' + V.d); wallEl.replaceChildren(box)
  ready = V.d === 's' ? import('./styles.js').then(m => m.gallery(box)) : V.d === 'w' ? import('./ways.js').then(m => m.group(box, V.w)) : import('./people.js').then(m => m.group(box, V.p)); ready.catch(e => console.warn(e)); toTop(); return true
}
function build(by) {
  if (other()) return
  const L = now(), seed = sug.dayseed() + 7 * (Object.keys(store.st.seen).length >> 5), drawn = new Set(W.map(w => w.item)); feed = sug.order({ pics: PICS.filter(passes), L, seen: store.st.seen, drawn, seed }); if (HAD) feed = [...feed.filter(p => had(p, 't')), ...feed.filter(p => !had(p, 't'))]; let loose = false, star = null, nm = null, none = null, way = '', tm = null; if (F.q) { ({ feed, loose, star, nm, none, way, tm } = lookup(feed)); heard(star ? -1 : none || loose ? 0 : feed.length) } else if (F.s) feed = [...new Set([...typical(), ...feed])]          // 找的时候：主人自己的照片（起过名字的）在最前面，再来是最像的
  if (memo) { const o = new Map(memo.keys.map((k, i) => [k, i])); feed.sort((a, b) => (o.get(a.key) ?? 1e6) - (o.get(b.key) ?? 1e6)) } keys = feed.map(p => p.key); spot = asked()
  strips = F.s || F.t || F.f || F.q ? [] : crossed(sug.strips({ pics: PICS, books: BOOKS, works: W, picOf, seed, L }), seed); pos = sp = chunk = 0; cols = colsNow(); wrap.classList.toggle('filtering', !!(F.s || F.t || F.f || F.q)); const tall = by && wallEl.offsetHeight; if (tall) wallEl.style.minHeight = tall + 'px'; wallEl.replaceChildren(); wallEl.style.setProperty('--c', cols); dl = ''; if (F.s) wallEl.append(which(), F.k ? drills() : (dl = drills(), '')); if (way) { const w = wayOf(way); wallEl.append(el('div', 'star', el('h2', '', '画法：' + w.n), el('p', '', w.l), el('div', 'acts', btn('看它怎么画', async () => (await import('./ways.js')).openWay(way), 'main')))) } if (star) { const s = styleBy(star.s); wallEl.append(el('div', 'star', el('h2', '', star.n + (/》$/.test(star.n) ? '不能放在这里' : (/[A-Za-z0-9]$/.test(star.n) ? ' ' : '') + '的画，不能放在这里')), star.say ? el('p', '', star.say) : '', el('p', star.say ? 'note' : '', (star.tm ? '最早的那几年已经没有版权了，可是名字和样子还是别家的商标，所以不放。' : '有版权。') + '可是你自己能画：截一张喜欢的，放进来，就变成线。别人看不到。'), el('div', 'acts', btn('放一张截图进来', () => go('photo', { tap: true }), 'main'), s ? btn('看「' + s.n + '」怎么画', () => openStyle(s.id)) : ''), el('p', 'note', s ? '下面这些，和它是同一种画风：' + s.n : '这里没有一样的画风，先看看别的。'))) } if (nm) { const s = nm.s; wallEl.append(el('div', 'star', el('h2', '', '画风：' + s.n + (nm.rest ? '，「' + nm.rest + '」' : '')), el('p', '', s.l), el('div', 'acts', btn(s.fam ? '看它怎么画' : '一种一种看', () => s.fam ? openStyle(s.id) : go('style', { tap: true }), 'main')))) } if (F.q) { const q0 = F.q, spot = el('div'); wallEl.append(spot); learnOf(q0).then(le => { if (le && F.q === q0) spot.replaceWith(el('p', 'to-learn', '想学怎么画？去「学画」：', btn(le.s.n + '　›', async () => { const M = await import('./learn.js'); if (!le.tab) return M.openStation(le.P, le.s); await go('learn', { tap: true }); M.showTab(le.tab) }, 'alt'))); else spot.remove() }).catch(() => spot.remove()) } if (tm && feed.length && !none) wallEl.append(el('p', 'note tm', tm.say + (tm.whole ? '' : tm.easy ? '都在这里。' : '画得完的。'))); const hw = F.q && !star && howOf_(F.q); if (hw) wallEl.append(el('div', 'star how-l', el('h2', '', hw.n), el('p', '', hw.l), el('div', 'acts', btn('放大了一块一块看', () => openHow(hw.id), 'main')))); if (none) wallEl.append(el('div', 'star', el('h2', '', (/^《/.test(none.n) ? none.n : '「' + none.n + '」') + '，这里还没有'), el('p', '', none.free ? '谁都可以画，只是还没找到清楚的线。你先截一张，放进来，就变成线。' : '截一张图，或者拍一张，放进来就变成线。只留在你自己这里。'), el('div', 'acts', btn('放一张图进来', () => go('photo', { tap: true }), 'main'), btn('看看画风', () => go('style', { tap: true })), btn('随便看看', () => { F.q = ''; const f = filterBar(); filters.replaceWith(f); filters = f; build(true) })), feed.length ? el('p', 'note', none.s ? '下面是「' + styleBy(none.s).n + '」，有点像。' : '沾一点边的在下面。') : '')); if (loose) wallEl.append(el('p', 'end loose', '「' + F.q + '」还没有。有点像的在下面。'), nearby()); more(); if (by) { toTop(); requestAnimationFrame(() => { wallEl.style.minHeight = '' }) }
}
// 打的是想学的东西（侧脸、分镜、表情怎么画）：上面放一条，带去「学画」那一站。两条线分开，这里只指路
const LEARN_ = [['turn', /侧脸|侧面|斜脸|转头|角度/], ['face', /正脸|五官|脸型|脸怎么画|画脸|日漫的?脸|^脸$/], ['hair', /头发|刘海|发型/], ['eye', /眼睛|眼神/], ['mood', /表情|心情/], ['hand', /^手(怎么画|$)|(的|日漫|漫画|画)手(怎么画|$)|手指|拳头|手掌/], ['chibi', /q版/i], ['body', /身体|全身|头身|站姿|站着的人/], ['move', /动作|姿势|动态/], ['four', /四格/], ['page', /分镜|分格|格子怎么/], ['black', /涂黑|大块黑/], ['place', /背景|场景/], ['own', /原创|自己的角色|角色设计|^oc$/i], ['line', /线稿|控线|线怎么/],
  ['round', /杯口|圆的东西|(杯子?|碗|水果|苹果)怎么画/], ['box', /方的|透视|(盒子|书|手机)怎么画/], ['soft', /褶|(衣服|袋子|布)怎么画/], ['dark', /影子|阴影|排线|明暗/], ['shine', /反光|(玻璃|水)怎么画|亮的东西/], ['leaf', /(叶子|花|植物)怎么画/], ['nap', /(猫|狗|动物)怎么画/], ['sit', /坐着的人|人物速写/], ['tree', /树怎么画/], ['house', /(房子|窗)怎么画/], ['street', /街角|远近|(街|路)怎么画/], ['edge', /盲画|写生|速写怎么/]]
// 打的是「学画」里那几格的名字：带去那一格。以前的叫法（日漫的人、画真的东西、日漫小人、这支圆珠笔）也认得
const LTAB = [['manga', '画日漫', /^(学?画日漫|学日漫|日漫的人|manga people)$/i], ['real', '画身边的东西', /^(画?身边的东西|画?真的东西|things around (you|me)|real things)$/i], ['pen', '这支笔', /^(这支笔|[这一]支圆珠笔|the pen itself|(your|my) ballpoint)$/i], ['doll', '摆小人', /^(摆小人|日漫小人|小人|摆姿势|pose a figure|manga figures?|figures?)$/i]]
const learnOf = async q => { const k = LTAB.find(x => x[2].test(q.trim())); if (k) return { tab: k[0], s: { n: k[1] } }; const x = LEARN_.find(x => x[1].test(q.trim())); if (!x) return null; const { PATHS } = await import('../learn/index.js'); for (const P of PATHS) for (const part of P.parts) for (const s of part.st) if (x && s.id === x[0]) return { P, s }; return null }
// 没有的时候，给几个近的可以点
function fewer() {
  if (F.q) return []; const on = ['s', 't', 'f'].filter(k => F[k]); if (on.length < 2) return []; const name = { s: v => FAMS.find(f => f.id === v)?.n || styleBy(v)?.n || v, t: v => v, f: v => FEEL[v] || (v === '5' ? '五分钟画得完' : v === '步' ? '有一步一步的' : v === '真' ? '真的圆珠笔画的' : v) }
  return on.map(k => { const v = F[k]; F[k] = ''; const n = PICS.filter(passes).length; F[k] = v; return n ? btn('去掉「' + name[k](v) + '」', () => { F[k] = ''; const f = filterBar(); filters.replaceWith(f); filters = f; build(true) }) : null }).filter(Boolean)
}
function nearby() { const L = fewer(); if (L.length) return el('div', 'near', el('span', '', '拿掉一样，就有了：'), ...L); return el('div', 'near', el('span', '', '看看这些：'), ...['猫', '船', '花', '帽子', '房子', '妖怪', '好吃的'].filter(w => w !== F.q).slice(0, 6).map(w => btn(w, () => showTag('@' + w))), btn('拍一张，把它变成线', () => go('photo'))) }
function more() {
  if (pos >= feed.length) { if (!feed.length && $('.star', wallEl)) { wallEl.append(nearby()); return } if (!$('.end:not(.loose)', wallEl)) wallEl.append(el('p', 'end', feed.length ? (F.q || F.s || F.t || F.f ? '就这些。' : '看完了。明天换个顺序。') : F.q ? '「' + F.q + '」还没有。' : '这样的还没有。')); if (!feed.length) wallEl.append(nearby()); return }

  const n = cols * (dl ? cols < 3 ? 3 : 2 : cols < 4 ? 5 : 4), part = feed.slice(pos, pos + n); pos += part.length; const wide = part.filter(p => p.w / p.h > 2.1).slice(0, 1), rest = part.filter(p => !wide.includes(p)), box = el('div', 'cols'), C = Array.from({ length: cols }, () => box.appendChild(el('div', 'col'))), H = C.map(() => 0)
  const put = C.map(() => []), first = chunk ? 0 : Math.min(cols, rest.length); rest.slice(0, first).forEach((p, i) => { put[i].push(p); H[i] += Math.min(p.h / p.w, 2.1) + .16 }); rest.slice(first).sort((a, b) => b.h / b.w - a.h / a.w).forEach(p => { const i = H.indexOf(Math.min(...H)); put[i].push(p); H[i] += Math.min(p.h / p.w, 2.1) + .16 }); put.forEach((L, i) => C[i].append(...L.sort((a, b) => rest.indexOf(a) - rest.indexOf(b)).map(p => tile(p, () => keys)))); wallEl.append(box); for (const p of wide) { const t = tile(p, () => keys); t.classList.add('wide'); t.firstChild.src = at(p); wallEl.append(t) }
  if (dl) { wallEl.append(dl); dl = '' }          // 「练什么」「跟着一个人画」：先看到几排图，再摆出来
  const s = strips[sp++]; if (s) { const e = strip(s); if (e) wallEl.append(e) } chunk++
  watch(box)
}
let io = null, seeing = null
function watch(box) { io?.disconnect(); io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); more() } }, { rootMargin: '900px 0px' }); io.observe(wallEl.lastElementChild); seeing ||= new IntersectionObserver(e => { const k = e.filter(x => x.isIntersecting).map(x => { seeing.unobserve(x.target); return x.target.dataset.k }); if (k.length) store.saw(k) }, { threshold: .8 }); box.querySelectorAll('.tile').forEach(t => seeing.observe(t)) }

// ———— 墙里夹着的 ————
const canvas = (cls, draw) => { const c = el('canvas', cls), o = new IntersectionObserver(async e => { if (!e.some(x => x.isIntersecting)) return; if (!c.clientWidth) return; o.disconnect(); await draw(c) }, { rootMargin: '300px' }); o.observe(c); return c }
function strip(s) {
  const box = el('section', 'strip-in ' + s.kind), foot = () => { const t = signOf(s.p, s.q, s.kind === 'ways' && partner(s.p)); if (t) box.append(signed(t)) }, row = roll(el('div', 'row')), h = s.title ? el('h2', '', s.title) : null; if (h) box.append(h)
  const list = s.pics?.map(p => p.key)
  if (s.kind === 'same') { row.append(...s.pics.map(p => tile(p, list))); box.append(row) }
  else if (s.kind === 'cross') { const k = s.t.L.map(x => x.p.key); h.append(btn('看看画风', () => go('style', { tap: true }), 'q')); box.append(roll(el('div', 'row same', ...s.t.L.map(x => styled(x, k))))) }
  else if (s.kind === 'style') { h.append(btn('怎么画', () => openStyle(s.s.id), 'q')); const k = s.pics.map(p => p.key); row.append(...s.pics.map(p => tile(p, k))); box.append(el('p', 'note', s.s.l), row) }
  else if (s.kind === 'quick') { const k = s.pics.map(p => p.key); row.append(...s.pics.map(p => tile(p, k))); box.append(el('p', 'note', '画得都不像，可是都认得出来。'), row) }
  else if (s.kind === 'pen') { h.append(btn('都看看', () => go('pen', { tap: true }), 'q')); const hold = el('div', 'pen-in'); box.append(el('p', 'note', '只有一种颜色，也能淡、能黑、能留白。'), hold); const o = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; o.disconnect(); import('./penmap.js').then(m => hold.append(m.penRow(sug.dayseed()))).catch(() => box.remove()) }, { rootMargin: '500px' }); o.observe(hold) }          // 快滑到了才拿：第一次打开不用先下载这些照片
  else if (s.kind === 'how') { h.append(btn('都看看', () => openHow(s.h.id), 'q')); box.append(roll(crops(s.items))) }
  else if (s.kind === 'duel') { const say = el('p', 'note tell'); row.classList.add('duel'); for (const p of s.pics) { const b = tile(p, list), go = b.onclick; b.onclick = () => { if (b.classList.contains('pick')) return go(); for (const x of row.children) x.classList.toggle('pick', x === b); store.note('like', p.key); say.textContent = '记下了。再点一下，打开它。' }; row.append(b) } box.append(row, say) }
  else if (s.kind === 'book') { h.append(btn('都看看', () => openBook(s.book.key), 'q')); row.append(...s.pics.map(p => tile(p, list))); box.append(row) }
  else if (s.kind === 'ways') { for (const { w } of waysFor(s.p).filter(x => !x.w.room && !s.not?.includes(x.w.id)).slice(0, 7)) { const c = canvas('', async c => { const o = { lv: w.id === 'one' ? 1 : 2 }; if (w.id === 'mix') o.other = await look(partner(s.p), 'small'); show(c, w.id, await look(s.p, 'small'), o) }), b = btn('', async () => (await import('./pic.js')).openPic(s.p.key, { way: w.id }), 'way'); b.append(c, el('span', '', w.n)); row.append(b) } box.append(row); foot() }
  else if (s.kind === 'steps') { const N = Math.min(s.p.s, 7); for (let n = 1; n <= s.p.s; n++) { if (s.p.s > 7 && n > 5 && n < s.p.s) continue; const b = btn('', async () => (await import('./pic.js')).openPic(s.p.key, { way: 'steps' }), 'way'), i = new Image(); i.loading = 'lazy'; i.src = at(s.p, 's', n); i.width = s.p.w; i.height = s.p.h; i.alt = '第 ' + n + ' 步'; b.append(i); row.append(b) } box.append(row); foot() }
  else if (s.kind === 'mix') { const c = canvas('pair', async c => show(c, 'mix', await look(s.p), { other: await look(s.q), how: hash(s.id) % 3 })), b = btn('', async () => { const n = [...Array(400).keys()].find(n => partner(s.p, n) === s.q) || 0; (await import('./pic.js')).openPic(s.p.key, { way: 'mix', opt: { n, how: hash(s.id) % 3 } }) }, 'one'); b.append(c); box.append(b); foot() }
  else if (s.kind === 'deep') { const m = el('div', 'two'); m.append(mineOf(s.w), tile(s.p, [s.p.key])); box.append(m) }
  else if (s.kind === 'deck') box.append(btn('一张一张翻', openDeck, 'big'), el('p', '', '不想往下滑的时候：一叠十张，留下喜欢的，再从里面挑一张来画。'))
  else if (s.kind === 'photo') box.append(btn('把你桌上的东西，变成线', () => go('photo'), 'big'), el('p', '', '拍一张照片，它会变成能照着画的样子。别人看不到。'))
  else if (s.kind === 'road') box.append(btn('一条长线', () => goto('road.html'), 'big'), el('p', '', '不想挑的时候：本子上一条线，每天站上去一个。'))
  else return null
  return box
}
const near = typeof IntersectionObserver === 'function' ? new IntersectionObserver(e => { for (const x of e) if (x.isIntersecting) { near.unobserve(x.target); x.target.fetch() } }, { rootMargin: '700px' }) : null
export function mineOf(w) { const i = new Image(); i.className = 'mine-pic'; i.alt = '你画的'; if (w.size) { i.width = w.size[0]; i.height = w.size[1]; i.style.aspectRatio = w.size[0] / w.size[1] } i.fetch = () => store.bit(w.id, 'thing').then(b => { if (b) { i.src = URL.createObjectURL(new Blob([b], { type: 'image/png' })); i.onload = () => URL.revokeObjectURL(i.src) } }).catch(e => console.warn(e)); near ? near.observe(i) : i.fetch(); return i }
export function openBook(key) { const b = SRC[key], P = PICS.filter(p => p.src === key), k = P.map(p => p.key); page(el('div', 'book', el('h1', '', b.who + (b.when ? '，' + b.when : '')), el('p', 'lead', [b.title, b.tool].filter(Boolean).join('　')), columns(P, p => tile(p, k))), { name: 'bookp' }) }
// 「再多看看猫」：@猫 → 找「猫」；#塔文拉特 → 找他；动物、好笑 → 按筛子
export async function showTag(tag) { F.s = F.t = F.f = F.q = ''; V.d = 's'; if (tag[0] === '%') F.s = V.s = tag.slice(1); else if (/^[@#]/.test(tag)) F.q = tag.slice(1); else if (SUBJ.includes(tag)) { V.d = 't'; F.t = V.t = tag } else { V.d = 't'; V.t = ''; F.f = tag } await go('look'); if (!wrap?.isConnected) return; const f = filterBar(); filters.replaceWith(f); filters = f; if (F.q) f.classList.add('finding'); else memKeep(); build(true) }
export async function openDeck() { (await import('./deck.js')).openDeck({ pics: PICS, L: now() }) }

const quick = (n, seed) => PICS.filter(p => /^now\/q-/.test(p.src)).sort((a, b) => hash(a.key + seed) - hash(b.key + seed)).slice(0, n)          // 全世界的人二十秒画的：没有一张是对的，每一张都认得出来
export async function open_(r) { root = r; await Promise.all([works(), stock()]); const m = mem('look'); if (m && !memo) { const { f, day, ...v } = m; Object.assign(V, v); if (V.d === 's') F.s = V.s; if (V.d === 't') F.t = V.t; if (f && day === sug.dayseed()) F.f = f } filters = filterBar(); wallEl = el('div', 'wall'); view = el('div', 'view', wallEl); wrap = el('div', 'side-wall', filters, view); root.append(wrap); swipe(view, { can: d => !!beside(d), name: d => beside(d)?.[1] || '', go: d => { const b = beside(d); if (b) pickCat(b[0], 0) } }); build(); await Promise.resolve(ready).catch(() => {}); curCat = catKey(); const m0 = memo; memo = null; if (m0) requestAnimationFrame(() => settle(m0))
  if (wired) return; wired = true; let st = 0
  addEventListener('keydown', e => { if (e.defaultPrevented || !wrap.isConnected || document.documentElement.classList.contains('covered') || /INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, b = d && beside(d); if (b) { e.preventDefault(); pickCat(b[0], d) } })
  let y0 = 0; addEventListener('scroll', () => { if (!wrap.isConnected) return; clearTimeout(st); st = setTimeout(where, 160); const y = scrollY, on = y > 10 && filters.getBoundingClientRect().top <= 1; wrap.classList.toggle('stuck', on); if (performance.now() < hold || !on) wrap.classList.remove('down'); else if (Math.abs(y - y0) > 7) wrap.classList.toggle('down', y > y0); if (Math.abs(y - y0) > 7) y0 = y }, { passive: true })
  let rs = 0, wide = innerWidth; addEventListener('resize', () => { if (innerWidth === wide) return; turning = true; clearTimeout(rs); rs = setTimeout(() => { wide = innerWidth; turning = false; if (document.documentElement.classList.contains('covered')) late = true; else if (wallEl.isConnected) colsNow() !== cols ? relay() : land(spot) }, 200) })          // 只有宽度变了才算：手机滑动时地址栏收起来，高度一直在变
}
export { open_ as open }
let wired = false
export const rest = () => { where() }
export async function wake(full) {
  if (!wallEl) return; if (V.d === 'w' && !F.q) import('./ways.js').then(m => m.wake()).catch(() => {}); if (late && wallEl.isConnected) { if (colsNow() !== cols) relay(); else { late = false; land(spot) } } for (const t of wallEl.querySelectorAll('.tile')) t.classList.toggle('kept', store.isKept(t.dataset.k)); await works()
}
// 过了一夜，页面没关：重新排一次
export async function morning() { if (!wallEl) return; await works(); if (!(F.s || F.t || F.f || F.q)) { build(); if (wallEl.isConnected) scrollTo(0, 0) } }
export const again = () => { }
