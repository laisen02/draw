// 看图：上面是「今天」（状况 → 建议的一张，当场就能换画法），下面是墙。
import { $, el, btn, svg, solo, roll, signed, columns, MOUSE, CALM, IOS, APP, hash, clamp } from './kit.js'
import { PICS, SRC, BOOKS, SUBJ, FEEL, picOf, at, mine, signOf } from '../pics/index.js'
import { Easel, partner } from './easel.js'
import { look, show } from './paint.js'
import { MOODS, waysFor, wayOf } from './verbs.js'
import * as store from './store.js'
import * as sug from './suggest.js'
import { seek, famous, named, known, knows, exact } from './find.js'
import { crops, openHow } from './how.js'
import { HOW } from '../pics/how.js'
import { styleOf, styleBy, openStyle, styled, things, picsOf } from './styles.js'
import { FAMS, FAMOUS, STYLES, WORDS } from '../pics/styles.js'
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

// ———— 今天 ————
// 没有网打开：先看手机里存着哪些图，墙和「今天」都先给看得到的
let HAD = null, SOME = []; const had = (p, k) => HAD.has(at(p, k).split('?')[0]), stock = async () => { if (navigator.onLine !== false || !globalThis.caches) return; try { HAD = new Set((await (await caches.open('ddx-line-pic')).keys()).map(r => r.url.split('?')[0])); SOME = PICS.filter(p => had(p)) } catch { HAD = null } }
let root, E = null, mood = 'any', gone = [], turn = 0, wrap, filters, wallEl, head, title, chose = ''          // chose：主人自己点过的画法，「换一张」也还是它，换了状况才放掉
const works = async () => W = await store.works().catch(() => []); let W = []
const now = () => sug.taste(store.st.sig, picOf, PICS, Date.now(), store.st.nots)
function suggest() {
  const o = { mood, pics: !HAD ? PICS : SOME.length > 1 ? SOME : PICS.filter(p => had(p, 't')), L: now(), seen: store.st.seen, works: W, avoid: gone, seed: sug.dayseed() + turn * 101 + hash(mood) + W.length * 7, first: !W.length && !turn && !chose && !Object.values(store.st.seen).some(s => Date.now() - s.at > 5 * 36e5) }; return chose && sug.pick({ ...o, only: chose }) || sug.pick(o) || { p: PICS[0], way: 'copy' }
}
function today() {
  const s = suggest(); if (!E) { const big = solo(async all => (await import('./pic.js')).openPic(E.p.key, { way: E.way, lv: E.lv, opt: { ...E.opt }, all })); E = new Easel({ p: s.p, way: s.way, onstart: (p, w, l, o) => start(p, w, l, o), ontap: null, onswap: w => { chose = w }, most: () => innerWidth < 760 ? 6 : innerWidth < 1080 ? 5 : 7, onall: () => big(true) }); E.stage.onclick = () => big(false) } else E.set(s.p, s.way)
  store.saw([s.p.key], true); return E.root
}
function other() { gone.push(E.p.key); if (gone.length > 40) gone.shift(); turn++; const s = suggest(); E.pickedLv = false; E.set(s.p, s.way); store.saw([s.p.key], true); E.root.animate?.([{ opacity: .15 }, { opacity: 1 }], { duration: 240 }) }

// ———— 筛子 ————
const F = { s: '', t: '', f: '', q: '' }          // s：画风（一堆，或者一种）；t：画什么；f：什么样子；q：打的字
function chips(list, cur, on, label) { const r = el('div', 'chips'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', label); for (const [v, n] of list) { const b = btn(n, () => { on(v); for (const x of r.children) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b) } b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }) }); b.classList.toggle('on', v === cur); b.setAttribute('aria-pressed', v === cur); r.append(b) } return r }
const has = (k, v) => PICS.some(p => p[k].includes(v))
const passes = p => (F.q || !F.s || (o => o && (o.fam === F.s || o.id === F.s))(styleOf(p))) && (!F.t || p.t.includes(F.t)) && (!F.f || (F.f === '真' ? /圆珠笔|ballpoint/i.test(SRC[p.src]?.tool || '') : F.f === '步' ? !!p.s : p.f.includes(F.f)))
function filterBar() {
  const r1 = chips([['', '全部'], ...SUBJ.filter(s => has('t', s)).map(s => [s, s])], F.t, v => { F.t = v; build(true) }, '画什么'), r2 = chips([['', '什么样都行'], ...(PICS.some(p => p.s) ? [['步', '有一步一步的']] : []), ...(PICS.filter(p => /圆珠笔/.test(SRC[p.src]?.tool || '')).length > 9 ? [['真', '真的圆珠笔画的']] : []), ...Object.entries(FEEL).filter(([k]) => has('f', k))], F.f, v => { F.f = v; build(true) }, '什么样子')
  r2.classList.add('second'); const r0 = chips([['', '全部画风'], ...FAMS.map(f => [f.id, f.n])], famNow(), v => { F.s = v; build(true) }, '画风'), more = btn('更多', () => { const on = box.classList.toggle('all3'); more.setAttribute('aria-expanded', on) }, 'more-b'); r1.append(more); r1.classList.add('second')
  const find = btn('', () => { box.classList.add('finding'); i.focus({ preventScroll: true }); toTop() }, 'find'), i = el('input'), x = btn('不找了', () => { i.value = ''; F.q = ''; box.classList.remove('finding'); build(true) }, 'q'), box = el('div', 'filters', el('div', 'one', find, r0, el('div', 'ask-in', i, x)), el('div', 'two', r1, r2)); if (F.f) box.classList.add('all3'); let t = 0
  find.append(svg('M10.500 4.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l4.500 4.500')); find.setAttribute('aria-label', '找'); i.type = 'search'; i.placeholder = '想画什么？比如：猫'; i.enterKeyHint = 'search'; const typed = () => { clearTimeout(t); t = setTimeout(() => { const v = i.value.trim(); if (v === F.q) return; F.q = v; build(true) }, 260) }; i.oninput = e => { if (!e.isComposing) typed() }; i.addEventListener('compositionend', typed); if (F.q) { i.value = F.q; box.classList.add('finding') }          // 拼音还没选好字，先不找
  i.onkeydown = e => { if (e.isComposing) return; if (e.key === 'Enter') i.blur(); if (e.key === 'Escape') x.click() }; return box
}

const famNow = () => F.s && (styleBy(F.s)?.fam || F.s)
// 挑了一堆画风（日漫……）：墙的最上面有一排，再挑是哪一种（少年漫画、Q 版……）
function which() {
  const cur = styleBy(F.s), fam = famNow(), L = fam && !F.q ? STYLES.filter(s => s.fam === fam && picsOf(s.id).length) : []; if (L.length < 2) return ''
  const r = chips([['', '全部'], ...L.map(s => [s.id, s.n])], cur?.id || '', v => { F.s = v || fam; build(true) }, '哪一种'); requestAnimationFrame(() => { const b = $('.on', r); if (b) r.scrollLeft = b.offsetLeft - 60 }); return el('div', 'which', r, cur ? el('p', 'note', cur.l, btn('看它怎么画', () => openStyle(cur.id), 'alt')) : '')
}
// 只看一堆、或者一种画风的时候，最前面是每一种最像它的那几张（封面、「一眼就认得出」的那几张）：第一眼就知道来对了
const typical = () => { const R = STYLES.filter(s => s.fam === F.s || s.id === F.s).map(s => [...new Set([s.face, s.first?.k, ...(s.spot || []).map(x => x.k)])].map(picOf).filter(p => p && styleOf(p) === s && passes(p))), out = []; for (let i = 0; i < 4; i++) for (const L of R) if (L[i]) out.push(L[i]); return out }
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
// 墙现在看到哪里：最上面那一张、离屏幕顶多少、整面墙的顺序。转一下手机、刷新、去房间再回来，都回到这一张
export function where() {
  if (turning || !wallEl?.isConnected || !feed.length || document.documentElement.classList.contains('covered')) return spot; if (scrollY < 60) return spot = null
  const top = Math.max(0, filters.getBoundingClientRect().bottom); for (const t of wallEl.querySelectorAll('.col .tile, .tile.wide')) { const r = t.getBoundingClientRect(); if (r.bottom > top + 24) return spot = { k: t.dataset.k, dy: Math.round(r.top), keys, f: { ...F }, day: sug.dayseed() } } return spot
}
function land(w) { if (!w) return; const find = () => wallEl.querySelector(`.col .tile[data-k="${w.k}"], .tile.wide[data-k="${w.k}"]`); let t, n = 0; while (!(t = find()) && pos < feed.length && n++ < 150) more(); if (!t) return; hold = performance.now() + 700; const d = t.getBoundingClientRect().top - w.dy; while (n++ < 160 && pos < feed.length && document.documentElement.scrollHeight < scrollY + d + innerHeight + 300) more(); if (Math.abs(d) > 3) scrollBy(0, d) }          // 下面要够长，才滚得到
// 对准，再等字和图到齐了多对两次；主人一动手就不再动
function settle(w) { if (!w) return; let mine = false; for (const k of ['pointerdown', 'wheel', 'keydown']) addEventListener(k, () => { mine = true }, { once: true, passive: true }); const go = () => { if (!mine && !turning && wallEl.isConnected) { land(w); spot = w } }; go(); for (const ms of [120, 400, 900]) setTimeout(go, ms) }
// 开机时叫一次：上次看到哪里
export const recall = w => { memo = w?.day === sug.dayseed() ? w : null; if (memo) Object.assign(F, memo.f) }
// 宽窄变了：顺序不动，只重新排几列
function relay() { late = false; const w = spot; cols = colsNow(); pos = sp = chunk = 0; const h = wallEl.offsetHeight; wallEl.style.minHeight = h + 'px'; wallEl.replaceChildren(); wallEl.style.setProperty('--c', cols); more(); land(w); wallEl.style.minHeight = ''; settle(w) }
const toTop = () => { const y = wrap.getBoundingClientRect().top + scrollY; hold = performance.now() + 700; wrap.classList.remove('down'); if (Math.abs(scrollY - y) > 4) scrollTo({ top: y }) }
// 打了字：给哪些图、上面说什么。nm 打的是画风的名字（日漫、手账、「日漫的脸」）；star 是有版权的（海贼王），下面给同一种画风的；都不是就照字找
//   先后：整句就是一种画风 → 我们有的名字 → 有版权的名字 → 能放还没有的 → 话里带着画风（日漫的脸）→ 照字找 → 不认得，照实说
function lookup(all) {
  const q = F.q, own = store.st.my.map(p => picOf('my/' + p.id)).filter(p => p && p.n.toLowerCase().includes(q.toLowerCase())), uniq = L => [...new Set(L)], no = { nm: null, star: null, none: null, way: '', loose: false }, sty_ = i => all.filter(p => styleOf(p)?.id === i), just = exact(q, FAMS, STYLES)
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
function build(by) {
  const L = now(), seed = sug.dayseed() + 7 * (Object.keys(store.st.seen).length >> 5), drawn = new Set(W.map(w => w.item)); feed = sug.order({ pics: PICS.filter(passes), L, seen: store.st.seen, drawn, seed }); if (HAD) feed = [...feed.filter(p => had(p, 't')), ...feed.filter(p => !had(p, 't'))]; let loose = false, star = null, nm = null, none = null, way = ''; if (F.q) ({ feed, loose, star, nm, none, way } = lookup(feed)); else if (F.s) feed = [...new Set([...typical(), ...feed])]          // 找的时候：主人自己的照片（起过名字的）在最前面，再来是最像的
  if (memo) { const o = new Map(memo.keys.map((k, i) => [k, i])); feed.sort((a, b) => (o.get(a.key) ?? 1e6) - (o.get(b.key) ?? 1e6)) } keys = feed.map(p => p.key)
  strips = F.s || F.t || F.f || F.q ? [] : crossed(sug.strips({ pics: PICS, books: BOOKS, works: W, picOf, seed, L }), seed); pos = sp = chunk = 0; cols = colsNow(); wrap.classList.toggle('filtering', !!(F.s || F.t || F.f || F.q)); const tall = by && wallEl.offsetHeight; if (tall) wallEl.style.minHeight = tall + 'px'; wallEl.replaceChildren(); wallEl.style.setProperty('--c', cols); if (F.s) wallEl.append(which()); if (way) { const w = wayOf(way); wallEl.append(el('div', 'star', el('h2', '', '画法：' + w.n), el('p', '', w.l), el('div', 'acts', btn('看它怎么画', async () => (await import('./ways.js')).openWay(way), 'main')))) } if (star) { const s = styleBy(star.s); wallEl.append(el('div', 'star', el('h2', '', star.n + (/》$/.test(star.n) ? '不能放在这里' : '的画，不能放在这里')), star.say ? el('p', '', star.say) : '', el('p', star.say ? 'note' : '', (star.tm ? '最早的那几年已经没有版权了，可是名字和样子还是别家的商标，所以不放。' : '有版权。') + '可是你自己能画：截一张喜欢的，放进来，就变成线。只留在你自己这里。'), el('div', 'acts', btn('放一张截图进来', () => go('photo', { tap: true }), 'main'), s ? btn('看「' + s.n + '」怎么画', () => openStyle(s.id)) : ''), el('p', 'note', s ? '下面这些，和它是同一种画风：' + s.n : '这里没有一样的画风，先看看别的。'))) } if (nm) { const s = nm.s; wallEl.append(el('div', 'star', el('h2', '', '画风：' + s.n + (nm.rest ? '，「' + nm.rest + '」' : '')), el('p', '', s.l), el('div', 'acts', btn(s.fam ? '看它怎么画' : '一种一种看', () => s.fam ? openStyle(s.id) : go('style', { tap: true }), 'main')))) } const hw = F.q && !star && howOf_(F.q); if (hw) wallEl.append(el('div', 'star how-l', el('h2', '', hw.n), el('p', '', hw.l), el('div', 'acts', btn('放大了一块一块看', () => openHow(hw.id), 'main')))); if (none) wallEl.append(el('div', 'star', el('h2', '', (/^《/.test(none.n) ? none.n : '「' + none.n + '」') + '，这里还没有'), el('p', '', none.free ? '谁都可以画，只是还没找到清楚的线。你先截一张，放进来，就变成线。' : '截一张图，或者拍一张，放进来就变成线。只留在你自己这里。'), el('div', 'acts', btn('放一张图进来', () => go('photo', { tap: true }), 'main'), btn('看看画风', () => go('style', { tap: true })), btn('随便看看', () => { F.q = ''; const f = filterBar(); filters.replaceWith(f); filters = f; build(true) })), feed.length ? el('p', 'note', none.s ? '下面是「' + styleBy(none.s).n + '」，有点像。' : '沾一点边的在下面。') : '')); if (loose) wallEl.append(el('p', 'end loose', '「' + F.q + '」还没有。有点像的在下面。'), nearby()); more(); if (by) { toTop(); requestAnimationFrame(() => { wallEl.style.minHeight = '' }) }
}
// 没有的时候，给几个近的可以点
function fewer() {
  if (F.q) return []; const on = ['s', 't', 'f'].filter(k => F[k]); if (on.length < 2) return []; const name = { s: v => FAMS.find(f => f.id === v)?.n || styleBy(v)?.n || v, t: v => v, f: v => FEEL[v] || (v === '步' ? '有一步一步的' : v === '真' ? '真的圆珠笔画的' : v) }
  return on.map(k => { const v = F[k]; F[k] = ''; const n = PICS.filter(passes).length; F[k] = v; return n ? btn('去掉「' + name[k](v) + '」', () => { F[k] = ''; const f = filterBar(); filters.replaceWith(f); filters = f; build(true) }) : null }).filter(Boolean)
}
function nearby() { const L = fewer(); if (L.length) return el('div', 'near', el('span', '', '拿掉一样，就有了：'), ...L); return el('div', 'near', el('span', '', '看看这些：'), ...['猫', '船', '花', '帽子', '房子', '妖怪', '好吃的'].filter(w => w !== F.q).slice(0, 6).map(w => btn(w, () => showTag('@' + w))), btn('拍一张，把它变成线', () => go('photo'))) }
function more() {
  if (pos >= feed.length) { if (!feed.length && $('.star', wallEl)) { wallEl.append(nearby()); return } if (!$('.end:not(.loose)', wallEl)) wallEl.append(el('p', 'end', feed.length ? (F.q || F.s || F.t || F.f ? '就这些。' : '看完了。明天换个顺序。') : F.q ? '「' + F.q + '」还没有。' : '这样的还没有。')); if (!feed.length) wallEl.append(nearby()); return }

  const n = cols * (cols < 4 ? 5 : 4), part = feed.slice(pos, pos + n); pos += part.length; const wide = part.filter(p => p.w / p.h > 2.1).slice(0, 1), rest = part.filter(p => !wide.includes(p)), box = el('div', 'cols'), C = Array.from({ length: cols }, () => box.appendChild(el('div', 'col'))), H = C.map(() => 0)
  const put = C.map(() => []), first = chunk ? 0 : Math.min(cols, rest.length); rest.slice(0, first).forEach((p, i) => { put[i].push(p); H[i] += Math.min(p.h / p.w, 2.1) + .16 }); rest.slice(first).sort((a, b) => b.h / b.w - a.h / a.w).forEach(p => { const i = H.indexOf(Math.min(...H)); put[i].push(p); H[i] += Math.min(p.h / p.w, 2.1) + .16 }); put.forEach((L, i) => C[i].append(...L.sort((a, b) => rest.indexOf(a) - rest.indexOf(b)).map(p => tile(p, () => keys)))); wallEl.append(box); for (const p of wide) { const t = tile(p, () => keys); t.classList.add('wide'); t.firstChild.src = at(p); wallEl.append(t) }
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
  else if (s.kind === 'pen') { h.append(btn('都看看', async () => { await go('ways', { tap: true }); (await import('./ways.js')).toPen() }, 'q')); const hold = el('div', 'pen-in'); box.append(el('p', 'note', '只有一种颜色，也能淡、能黑、能留白。'), hold); const o = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; o.disconnect(); import('./penmap.js').then(m => hold.append(m.penRow(sug.dayseed()))).catch(() => box.remove()) }, { rootMargin: '500px' }); o.observe(hold) }          // 快滑到了才拿：第一次打开不用先下载这些照片
  else if (s.kind === 'how') { h.append(btn('都看看', () => openHow(s.h.id), 'q')); box.append(roll(crops(s.items))) }
  else if (s.kind === 'duel') { const say = el('p', 'note tell'); row.classList.add('duel'); for (const p of s.pics) { const b = tile(p, list), go = b.onclick; b.onclick = () => { if (b.classList.contains('pick')) return go(); for (const x of row.children) x.classList.toggle('pick', x === b); store.note('like', p.key); say.textContent = '记下了。再点一下，打开它。' }; row.append(b) } box.append(row, say) }
  else if (s.kind === 'book') { h.append(btn('都看看', () => openBook(s.book.key), 'q')); row.append(...s.pics.map(p => tile(p, list))); box.append(row) }
  else if (s.kind === 'ways') { for (const { w } of waysFor(s.p).filter(x => !x.w.room && !s.not?.includes(x.w.id)).slice(0, 7)) { const c = canvas('', async c => { const o = { lv: w.id === 'one' ? 1 : 2 }; if (w.id === 'mix') o.other = await look(partner(s.p), 'small'); show(c, w.id, await look(s.p, 'small'), o) }), b = btn('', async () => (await import('./pic.js')).openPic(s.p.key, { way: w.id }), 'way'); b.append(c, el('span', '', w.n)); row.append(b) } box.append(row); foot() }
  else if (s.kind === 'steps') { const N = Math.min(s.p.s, 7); for (let n = 1; n <= s.p.s; n++) { if (s.p.s > 7 && n > 5 && n < s.p.s) continue; const b = btn('', async () => (await import('./pic.js')).openPic(s.p.key, { way: 'steps' }), 'way'), i = new Image(); i.loading = 'lazy'; i.src = at(s.p, 's', n); i.width = s.p.w; i.height = s.p.h; i.alt = '第 ' + n + ' 步'; b.append(i); row.append(b) } box.append(row); foot() }
  else if (s.kind === 'mix') { const c = canvas('pair', async c => show(c, 'mix', await look(s.p), { other: await look(s.q), how: hash(s.id) % 3 })), b = btn('', async () => { const n = [...Array(400).keys()].find(n => partner(s.p, n) === s.q) || 0; (await import('./pic.js')).openPic(s.p.key, { way: 'mix', opt: { n, how: hash(s.id) % 3 } }) }, 'one'); b.append(c); box.append(b); foot() }
  else if (s.kind === 'deep') { const m = el('div', 'two'); m.append(mineOf(s.w), tile(s.p, [s.p.key])); box.append(m) }
  else if (s.kind === 'deck') box.append(btn('一张一张翻', openDeck, 'big'), el('p', '', '不想往下滑的时候：一叠十张，留下喜欢的，再从里面挑一张来画。'))
  else if (s.kind === 'photo') box.append(btn('把你桌上的东西，变成线', () => go('photo'), 'big'), el('p', '', '拍一张照片，它会变成能照着画的样子。照片不离开这台设备。'))
  else if (s.kind === 'road') box.append(btn('一条长线', () => goto('road.html'), 'big'), el('p', '', '不想挑的时候：本子上一条线，每天站上去一个。'))
  else return null
  return box
}
const near = typeof IntersectionObserver === 'function' ? new IntersectionObserver(e => { for (const x of e) if (x.isIntersecting) { near.unobserve(x.target); x.target.fetch() } }, { rootMargin: '700px' }) : null
export function mineOf(w) { const i = new Image(); i.className = 'mine-pic'; i.alt = '你画的'; if (w.size) { i.width = w.size[0]; i.height = w.size[1]; i.style.aspectRatio = w.size[0] / w.size[1] } i.fetch = () => store.bit(w.id, 'thing').then(b => { if (b) { i.src = URL.createObjectURL(new Blob([b], { type: 'image/png' })); i.onload = () => URL.revokeObjectURL(i.src) } }).catch(e => console.warn(e)); near ? near.observe(i) : i.fetch(); return i }
export function openBook(key) { const b = SRC[key], P = PICS.filter(p => p.src === key), k = P.map(p => p.key); page(el('div', 'book', el('h1', '', b.who + (b.when ? '，' + b.when : '')), el('p', 'lead', [b.title, b.tool].filter(Boolean).join('　')), columns(P, p => tile(p, k))), { name: 'bookp' }) }
// 「再多看看猫」：@猫 → 找「猫」；#塔文拉特 → 找他；动物、好笑 → 按筛子
export async function showTag(tag) { F.s = F.t = F.f = F.q = ''; if (tag[0] === '%') F.s = tag.slice(1); else if (/^[@#]/.test(tag)) F.q = tag.slice(1); else if (SUBJ.includes(tag)) F.t = tag; else F.f = tag; await go('look'); if (!wrap?.isConnected) return; const f = filterBar(); filters.replaceWith(f); filters = f; if (F.q) f.classList.add('finding'); build(true) }
export async function openDeck() { (await import('./deck.js')).openDeck({ pics: PICS, L: now() }) }

// ———— 上次那一张，画完了吗 ————
async function ask() {
  let n = store.st.now, p = n && picOf(n.k), room = null; $('.ask', head)?.remove(); if (!p) { const o = await store.meta.get('open').catch(() => null); if (o?.key && !o.done) { const [way, item] = [o.key.split('/')[0], o.key.slice(o.key.indexOf('/') + 1)]; p = picOf(keyOf({ way, item })); n = o; room = { way, item } } }          // 在第一版的房间里坐过、没说画好的，也问
  if (!p || Date.now() - n.at < 4 * 6e4 || Date.now() - n.at > 9 * 864e5 || $('.ask', head)) return
  const b = el('div', 'ask'), pic = new Image(), i = el('span', 'who-in', pic, signed(signOf(p))); pic.src = at(p, 't'); pic.alt = p.n; const d = !room && store.half.get(n.k, n.w), go_on = btn('接着画', async () => { b.remove(); if (room) return enterRoom(room.way, room.item); (await import('./draw.js')).openDraw({ p, way: n.w, lv: n.lv, opt: n.opt || {}, n: n.n }) })
  if (d) { b.append(i, el('p', '', '上次在屏幕上画的，还在。'), el('div', '', go_on, btn('画好了，留下来', async e => { const t = e.currentTarget; let id; try { const { inkOf } = await import('../shared/pen.js'); id = await store.finish({ pic: n.k, way: n.w, lv: n.lv, how: 'finger', ink: inkOf(d), extra: { opt: n.opt } }) } catch (x) { console.warn(x); t.textContent = '没存上，再按一次'; return } b.remove(); store.half.drop(n.k, n.w); await works(); stale('mine'); (await import('./after.js')).openAfter(await store.get(id)) }), btn('先放着', () => { b.remove(); store.sit(null) }, 'q'))); head.prepend(b); return }          // 屏幕上画过几笔的：问的不一样，别把那几笔弄丢
  b.append(i, el('p', '', '上次这张，画了吗？'), el('div', '', btn('画了', async () => { b.remove(); const id = room ? await store.finishRoom((await import('../shared/all.js')).itemOf(room.way + '/' + room.item) || { way: room.way, id: room.item }) : await store.finish({ pic: n.k, way: n.w, lv: n.lv, extra: { opt: n.opt } }); await works(); stale('mine'); (await import('./after.js')).openAfter(await store.get(id)) }), go_on, btn('没有', () => { b.remove(); room ? store.meta.set('open', null) : store.sit(null) }, 'q'))); head.prepend(b)
}

// iPhone 第一次在 Safari 里打开：先请主人放到桌面，不然以后画会分成两本
async function desk() {
  if (!IOS || APP || location.protocol !== 'https:' && !/[?&]desk/.test(location.search) || await store.meta.get('desk').catch(() => 1)) return
  const b = el('div', 'desk-tip', el('p', '', '先把它放到桌面，再开始画：点浏览器的「分享」（一个方框，箭头朝上；看不到就先点「…」），往下找「添加到主屏幕」。桌面上的和这里的，画是分开存的；这里的，一阵子没来可能会被清掉。'), btn('知道了', () => { store.meta.set('desk', Date.now()).catch(() => {}); b.remove() }, 'q')); head.prepend(b)
}

// 「怕画坏」的时候：给他看全世界的人二十秒画的脚踏车、猫、长颈鹿。没有一张是对的，每一张都认得出来
const quick = (n, seed) => PICS.filter(p => /^now\/q-/.test(p.src)).sort((a, b) => hash(a.key + seed) - hash(b.key + seed)).slice(0, n)
let aid = null; function help(v) {
  if (v === 'out') { aid.hidden = false; const way = (n, f) => btn(n, f, 'alt'); aid.replaceChildren(el('p', 'note', '在外面，也可以不看图，就画眼前的。'), el('div', 'acts', way('坐下来画一处', async () => (await import('./penmap.js')).openPen('travel')), way('画眼前的东西', async () => (await import('./ways.js')).openWay('cup')), way('边听边画', async () => (await import('./penmap.js')).openPen('listen')))); return }
  const L = v === 'afraid' ? quick(7, sug.dayseed()) : [], k = L.map(p => p.key); aid.hidden = L.length < 4; aid.replaceChildren(...(aid.hidden ? [] : [el('p', 'note', '全世界的人，二十秒画的。画得都不像，可是都认得出来。'), roll(el('div', 'row', ...L.map(p => tile(p, k))))])) }
export async function open_(r) { root = r; await Promise.all([works(), stock()]); head = el('div', 'today-top'); title = el('h1', '', '今天画点什么？'); const m = chips(MOODS.map(m => [m.id, m.n]), mood, v => { mood = v; gone = []; turn = 0; chose = ''; title.textContent = MOODS.find(m => m.id === v).say; title.classList.toggle('mini', v !== 'any'); const s = suggest(); E.pickedLv = false; E.set(s.p, s.way); help(v) }, '现在什么状况'); m.classList.add('moods'); const swap = btn('换一张', other, 'swap')
  aid = el('div', 'aid'); aid.hidden = true; const T = el('div', 'today', head, today()), flip = btn('一张一张翻', openDeck, 'flip'); head.append(el('div', 'ttl', title, flip), m); if (!E.swap) E.foot.append(E.swap = swap); E.pause(false); filters = filterBar(); wallEl = el('div', 'wall'); wrap = el('div', 'side-wall', aid, filters, wallEl); root.append(T, wrap); help(mood); build(); ask(); desk(); const m0 = memo; memo = null; if (m0) requestAnimationFrame(() => settle(m0))
  if (wired) return; wired = true; let st = 0
  let y0 = 0; addEventListener('scroll', () => { if (!wrap.isConnected) return; clearTimeout(st); st = setTimeout(where, 160); const y = scrollY, on = y > 10 && filters.getBoundingClientRect().top <= 1; wrap.classList.toggle('stuck', on); if (performance.now() < hold || !on) wrap.classList.remove('down'); else if (Math.abs(y - y0) > 7) wrap.classList.toggle('down', y > y0); if (Math.abs(y - y0) > 7) y0 = y }, { passive: true })
  let rs = 0, wide = innerWidth; addEventListener('resize', () => { if (innerWidth === wide) return; turning = true; clearTimeout(rs); rs = setTimeout(() => { wide = innerWidth; turning = false; if (document.documentElement.classList.contains('covered')) late = true; else if (wallEl.isConnected) colsNow() !== cols ? relay() : land(spot) }, 200) })          // 只有宽度变了才算：手机滑动时地址栏收起来，高度一直在变
}
export { open_ as open }
let wired = false
export const rest = () => { where(); E?.pause(true) }
export async function wake(full) {
  E?.pause(false); if (!wallEl) return; if (late && wallEl.isConnected) { if (colsNow() !== cols) relay(); else { late = false; land(spot) } } for (const t of wallEl.querySelectorAll('.tile')) t.classList.toggle('kept', store.isKept(t.dataset.k)); await works(); if (W.some(w => keyOf(w) === E.p.key && Date.now() - w.at < 12 * 36e5)) other()          // 大图那张刚画过，就换一张
  if (full) ask()
}
// 过了一夜，页面没关：像今天第一次打开那样，重新摆
export async function morning() { if (!wallEl) return; gone = []; turn = 0; chose = ''; await works(); const s = suggest(); E.pickedLv = false; E.set(s.p, s.way); store.saw([s.p.key], true); if (!(F.s || F.t || F.f || F.q)) { build(); if (wallEl.isConnected) scrollTo(0, 0) } ask() }
export const again = () => { }
