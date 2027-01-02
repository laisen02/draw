// 外壳：四个地方（看图、画法、照片、我的），上面能盖一页一页的东西（一张图、画的时候、翻、一种画法、我画的一张）。
import { $, el, btn, svg, solo } from './kit.js'
import { over, forget } from '../shared/back.js'
import * as store from './store.js'
import { picOf } from '../pics/index.js'

const ss = { get(k) { try { return sessionStorage.getItem(k) } catch { return null } }, set(k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v) } catch {} } }
const ICON = {
  now: ['M5.2 3.8h13.6v16.4H5.2z', 'M8 13.4c1.4-2.6 2.6-2.6 4-.2s2.6 2.4 4-.2'],
  learn: ['M12 5.200C9.600 3.600 6.600 3.600 4 4.600v13.600c2.600-1 5.600-1 8 .6 2.400-1.600 5.400-1.600 8-.6V4.600c-2.600-1-5.600-1-8 .6zM12 5.200v13.600'],
  look: ['M4 5.2h6.4v8H4zM13.6 5h6.2v5.4h-6.2zM13.8 13.6h6v5.6h-6zM4.2 16.2h6.2v3H4.2z'],
  style: ['M12 4.400a7.600 7.600 0 1 0 0 15.200 7.600 7.600 0 0 0 0-15.200z', 'M12 4.400v15.200', 'M8.600 10.200v1.200M14.400 10.800a1.600 1.600 0 1 1 3.200 0', 'M7.800 14.600c1.200 1.500 2.600 1.900 4.200 1.900M12 16.500l1.500-1.700 1.400 1.200 1.500-1.700'],
  ways: ['M4 19.4c3.4-1 2.6-4.6 5.2-5.4 2.8-.8 2.4 3.4 5 2.4 2-.8 1.4-3 3-4.200', 'M14.600 8.800l3.600-4.200 2 1.700-3.700 4.200-2.700.8z'],
  photo: ['M4 8.200h3.600l1.300-2.200h6.200l1.300 2.200H20v10.600H4z', 'M12 16.400a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600z'],
  mine: ['M6 4.200h12v15.800H6zM9.200 4.200v15.800', 'M12 9.200h3.600M12 12.200h2.600'],
}
const TABS = [['now', '今天', () => import('./today.js')], ['look', '看图', () => import('./wall.js')], ['learn', '学画', () => import('./learn.js')], ['photo', '照片', () => import('./photo.js')], ['mine', '我的', () => import('./mine.js')]]
const view = $('#view'), tabs = $('#tabs'), places = {}; let here = '', want = '', busy = 0          // here：现在看着的；want：主人刚按的（可能还在拿）
for (const [id, name] of TABS) { const b = btn('', () => go(id, { tap: true })); b.append(svg(ICON[id]), el('span', '', name)); b.dataset.id = id; tabs.append(b) }

// 以前的两格（画风、画法）搬进「看图」，这支圆珠笔搬进「学画」：旧的说法还认得，带去新的地方
const MOVED = { style: ['look', m => m.showDim('s')], ways: ['look', m => m.showDim('w')], pen: ['learn', m => m.showTab('pen')] }
let away = null          // 不在「今天」的时候，历史里多垫一格：按一次后退回「今天」，再按才离开。几类之间怎么滑都不再多
export async function go(id, { tap = false, scroll = null } = {}) {
  if (MOVED[id]) { const [to, f] = MOVED[id]; if (pages.length) closeAll(); if (here !== to) await go(to); return f(places[to].mod) }
  const cov = pages.length > 0; if (tap && cov) closeAll()          // 平板、电脑上，盖着一页的时候左边还按得到：只把那一页收掉，墙还在原来的地方
  if (tap && id === here && id === want) { if (!cov) { scrollTo({ top: 0, behavior: 'smooth' }); places[id]?.mod.again?.() } return }
  want = id; const me = ++busy, t = TABS.find(t => t[0] === id) || TABS[0]; if (here && places[here]) { places[here].y = scrollY; places[here].mod.rest?.() }
  for (const b of tabs.children) { const on = b.dataset.id === t[0]; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current') }
  let P = places[t[0]]; if (!P) { const mod = await t[2]().catch(e => (console.warn(e), null)); if (me !== busy) return; if (!mod) { here = want = ''; view.replaceChildren(el('div', 'oops', el('p', '', '这一页没打开。'), btn('再试一次', () => location.reload(), 'main'))); return } const root = el('section', 'place ' + t[0]); P = places[t[0]] = { root, mod, y: 0 }; view.replaceChildren(root); await mod.open(root) } else { view.replaceChildren(P.root); P.mod.wake?.() }
  if (me !== busy) return; if (t[0] !== 'now' && !away) away = over(() => { away = null; closeAll(); go('now') }); else if (t[0] === 'now' && away) { away(); away = null } here = t[0]; document.documentElement.dataset.at = here; ss.set('ddx-tab', here); scrollTo(0, scroll ?? P.y); remember()          // 一打开就记：浏览器被整个关掉的时候，来不及说再见
}
// 别的地方东西变了（画完了一张、留下了一张）：那一页下次打开重新摆
export const stale = (...ids) => { for (const id of ids) if (places[id]) { if (id === here) places[id].mod.wake?.(true); else delete places[id] } }

// ———— 盖上来的一页 ————
const pages = []
export const top = () => pages[pages.length - 1]
export const depth = name => pages.filter(p => p.name === name).length
const NAMED = { donep: '画好了', afterp: '画完以后', wayp: '一种画法', bookp: '一本老书', stylep: '一种画风', penp: '一支圆珠笔能做什么', mixp: '拼一种自己的画风', howp: '这样东西怎么画', whop: '这些图是谁画的', stationp: '学画的一站', labp: '摆一个小人', boxp: '画本保险箱', movep: '搬家了', acctp: '账号', composep: '拼成一页漫画', catsp: '上面那一排', workp: '画过的一张', allp: '画过的' }; let ids = 0
// 盖着的时候，底下的墙和看不见的按钮都碰不到；平板、电脑上左边那一列还看得见，就还能按
function cover() { const t = top(); document.documentElement.classList.toggle('covered', !!t); view.inert = !!t; for (const P of pages) P.root.inert = P !== t; tabs.inert = !!t && t.root.getBoundingClientRect().left < 2 }
addEventListener('resize', () => pages.length && cover())
export function page(body, { name = '', back = '回去', right = [], title = null, bare = false, onclose, keys, state, wake, swap = false, helps = false } = {}) {
  // swap：已经在同一种页上，就在原地换内容，不再叠一层（一样一样看过去，按一次「回去」就回得去）
  if (swap && top()?.name === name) { const P = top(), k = P.root.querySelector(':scope > .bar'); for (const c of [...P.root.children]) if (c !== k) c.remove(); if (k) { if (title) { title.id ||= 'pg' + ++ids; P.root.setAttribute('aria-labelledby', title.id); k.children[1]?.replaceWith(title) } k.lastChild.replaceChildren(...right) } P.root.append(body); P.state = state; P.wake = wake; P.root.scrollTop = 0; P.root.focus({ preventScroll: true }); remember(); return P }
  if (!pages.length && places[here]) places[here].y = scrollY          // 网页自己重新打开的时候，底下那一格要回得到原来滑到的地方
  const root = el('div', 'page ' + name), bar = el('header', 'bar'), b = btn('', () => close(), 'back'); b.append(svg('M14.500 5.500L8 12l6.500 6.500'), el('span', '', back)); b.setAttribute('aria-label', back); if (!bare) { bar.append(b, title || el('span'), el('span', 'right', ...right)); root.append(bar) } root.append(body); root.tabIndex = -1; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); if (title) { title.id ||= 'pg' + ++ids; root.setAttribute('aria-labelledby', title.id) } else root.setAttribute('aria-label', NAMED[name] || '一页'); const was = document.activeElement
  const P = { root, name, keys, state, wake, helps, close, bar, back: b }; let off = null, gone = false
  function shut() { if (gone) return; gone = true; pages.splice(pages.indexOf(P), 1); onclose?.(); root.classList.add('out'); setTimeout(() => { root.remove(); for (const c of root.querySelectorAll('canvas')) c.width = c.height = 0 }, 190); cover(); root.inert = true; if (pages.length) top().wake?.(); else if (!newDay()) places[here]?.mod.wake?.(); try {          // 画布马上还给手机：等浏览器自己收，太慢
    was?.isConnected && was.focus({ preventScroll: true }) } catch {} remember() }
  function close() { if (gone) return; off?.(); shut() }
  pages.push(P); document.body.append(root); cover(); if (pages.length === 1) places[here]?.mod.rest?.(); off = over(shut); root.focus({ preventScroll: true }); remember(); return P
}
// 底下已经开着同一页（从一种画风点开一张图，又点那种画风）：把上面盖着的收掉，不再叠一层
export const backTo = (name, test) => { let i = pages.length - 1; while (i >= 0 && !(pages[i].name === name && test(pages[i].state?.()))) i--; if (i < 0) return false; for (const P of pages.slice(i + 1).reverse()) P.close(); return true }
// 从课里点过去帮忙的一页（ui/aid.js）：在它上面画好了，就回到原来那一课，不另外记一张
const helper = () => pages.findIndex((p, i) => p.helps && pages[i - 1]?.name === 'draw')
export const helping = () => helper() > 0, helpDone = () => { const i = helper(); if (i > 0) for (const P of pages.slice(i).reverse()) P.close() }
export const closeAll = () => { for (const P of [...pages].reverse()) P.close() }

// ———— 开始画 ————
export const start = solo(async (p, way, lv, opt = {}) => {
  const { waysFor } = await import('./verbs.js'), r = waysFor(p).find(x => x.w.id === way)
  store.note('start', p.key, way, opt.from || ''); if (r?.room) return enterRoom(r.w.id, r.room)
  const { openDraw } = await import('./draw.js'); openDraw({ p, way, lv, opt })
})
// 去第一版的房间：画好了会自己回到这里（shared/room.js 的 leave）
export async function enterRoom(way, item) {
  const { itemOf, linkOf } = await import('../shared/all.js'), it = itemOf(way + '/' + item); if (!it) return; remember(); ss.set('ddx-home', 'wall'); ss.set('ddx-from', '1'); ss.set('ddx-went', it.key); ss.set('ddx-own', null); forget(); location.href = linkOf(it)
}
export const goto = url => { remember(); ss.set('ddx-from', '1'); ss.set('ddx-went', null); forget(); location.href = url }

// ———— 记得刚才在哪里：从房间回来、刷新以后，还在原来的地方 ————
export function remember(bye) { if (!document.documentElement.classList.contains('ready')) return; const t = top()?.name === 'pic' ? top() : pages.find(p => p.name === 'pic'), d = pages.find(p => p.name === 'draw'); const now_ = JSON.stringify({ tab: here, st: pages.findLast(p => p.name === 'stationp')?.state?.() || null, y: pages.length ? places[here]?.y ?? scrollY : scrollY, pic: t?.state?.() || null, draw: d?.state?.() || null, sty: pages.findLast(p => p.name === 'stylep')?.state?.() || null, up: pages.findLastIndex(p => p.name === 'stylep') > pages.findLastIndex(p => p.name === 'pic'), wall: places.look?.mod.where?.() || null, at: Date.now(), ...(bye ? { bye: 1 } : {}) }); ss.set('ddx-at', now_); try { localStorage.setItem('ddx-at', now_) } catch {} }
addEventListener('pagehide', remember)          // bye：这是要走了的那一刻。学画的一样练习开了多久，算到这里（store.js 的 load）

// ———— 手机上，这一页常常放一夜都没关：再拿起来的时候，看看是不是夜里、是不是新的一天 ————
const night = () => { const h = new Date().getHours(); document.documentElement.classList.toggle('night', h >= 22 || h < 5) }, today = () => new Date().toDateString(); let day = today(), left = 0
// 换了一天：看图重新摆。返回是不是真的换了
function newDay() { if (day === today()) return false; day = today(); for (const id of ['now', 'look']) if (here === id) places[id]?.mod.morning?.(); else delete places[id]; return true }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') { left = Date.now(); remember(1); return } night(); if (pages.length) return
  if (!newDay() && left && Date.now() - left > 4 * 6e4) places[here]?.mod.wake?.(true)
}); setInterval(night, 6e4)

addEventListener('keydown', e => {
  if (e.defaultPrevented || e.altKey || (e.ctrlKey || e.metaKey) && !/^z$/i.test(e.key) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const P = top()
  if (e.key === 'Escape' && P) { P.close(); e.preventDefault(); return }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('button, a, summary')) return          // 焦点在哪个按钮上，就是按哪个
  if (P?.keys?.(e)) e.preventDefault()
})

// ———— 开机 ————
// 保险箱自己放、自己拿：开机的时候接着的，或者刚刚才连上
const first = location.search; let boxed = false; export function boxOn(ms = 0, f = false) { const go = (ms, f) => import('./box.js').then(m => m.quiet(ms, f)).catch(() => {}); if (ms) go(ms, f); if (boxed) return; boxed = true; addEventListener('online', () => go(1500, true)); addEventListener('ddx-done', () => go(15000, true)); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') go(1500) }) }
let then_ = null          // 开好机以后才做的
async function boot() {
  await store.load().catch(e => console.warn('画本没打开', e))
  if (window.GUESS) { const had = store.st.sig.length || store.st.kept.length || store.st.my.length || (await store.works().catch(() => [])).length; try { localStorage.setItem('ddx-lang', had ? 'zh' : 'en'); localStorage.removeItem('ddx-guess'); if (had && window.GUESS > 1) sessionStorage.setItem('ddx-lang', 'en') } catch {} if (had && window.GUESS === 1) return location.reload() }          // 画本里已经有画：是一直在用中文的人。猜错了就换回中文；网址要英文的，这一次给英文，下次还是中文
  let was = null; const cold = !ss.get('ddx-at'), link = /[?&](p|credits)\b/.test(location.search); try { was = JSON.parse(cold ? link ? null : localStorage.getItem('ddx-at') : ss.get('ddx-at')) } catch {} const id = ss.get('ddx-new'); ss.set('ddx-new', null); ss.set('ddx-saved', null); ss.set('ddx-box', null)
  if (window.LEFT && navigator.onLine !== false) { const r = await import('./moving.js').then(m => m.leave(window.LEFT)).catch(e => console.warn(e)); if (r === true) return; then_ = r }          // 换了网址，这里是旧的那一个
  const Q = new URLSearchParams(first), qp = Q.get('p') && picOf(Q.get('p')), to = TABS.find(t => t[0] === Q.get('go')); const inn = Q.get('in'); if (inn) { const L = new URLSearchParams(location.search); L.delete('in'); history.replaceState(history.state, '', location.pathname + (L.size ? '?' + L : '')); await go('mine'); opened(); return import('./account.js').then(m => m.landed(inn)).catch(e => console.warn(e)) }
  if (Q.get('from') === 'old' && window.opener) { const was = document.querySelector('meta[name=was]')?.content; if (was) then_ = () => import('./moving.js').then(m => m.arrive(was)) }          // 旧网址那一页开的：把画本带过来
  if (Q.get('go') === 'box') { await store.small.set('box', 1); history.replaceState(history.state, '', location.pathname); await go('mine'); opened(); return (await import('./box.js')).openBox() }
  if (qp || to || Q.has('credits')) { const L = new URLSearchParams(location.search), sub = L.get('t'); ['p', 'w', 'lv', 'fly', 'go', 't', 'credits'].forEach(k => L.delete(k)); history.replaceState(history.state, '', location.pathname + (L.size ? '?' + L : ''))
    if (qp) { const { wayOf } = await import('./verbs.js'), w = Q.get('w'), way = wayOf(w) && !wayOf(w).room && w !== 'learn' ? w : 'copy', lv = +Q.get('lv'); await (await import('./draw.js')).openDraw({ p: qp, way, ...(Q.has('lv') && lv >= 0 && lv < 4 ? { lv } : {}), ...(Q.has('fly') ? { opt: { fly: true } } : {}) }); await go('now') }          // 网址指明了一张：先开它，「今天」随后在底下摆好。先闪过另一张图，会以为走错了
    else if (to) { if (sub && to[0] === 'learn') (await import('./learn.js')).aim(sub); if (sub && to[0] === 'look') (await import('./wall.js')).aim(sub); await go(to[0]) }
    else { (await import('./people.js')).openWho(); await go('now') }
    return opened() }
  const back = was && (cold ? new Date(was.at).toDateString() === today() : Date.now() - was.at < 36e5), station = async () => { if (!was?.st) return; const [{ PATHS }, M] = await Promise.all([import('../learn/index.js'), import('./learn.js')]), P = PATHS.find(p => p.id === was.st.p), s = P?.parts.flatMap(x => x.st).find(x => x.id === was.st.s); if (s) await M.openStation(P, s) }; if (back && was.wall) (await import('./wall.js')).recall(was.wall); await go(id ? 'now' : back && was.tab || 'now', { scroll: back && !id ? was.y : 0 })
  if (id) { const w = await store.get(id).catch(() => null); if (w) { store.note('done', keyOf(w), w.way); (await import('./after.js')).openAfter(w) } }
  // 画到一半，手机把这一页收走了：打开就回到那一张、那一步
  else if (was?.draw && Date.now() - was.at < 3 * 36e5 && picOf(was.draw.p)) { await station(); const { p, ...o } = was.draw; (await import('./draw.js')).openDraw({ p: picOf(p), ...o }) }
  else if (back && (cold || performance.getEntriesByType('navigation')[0]?.type !== 'navigate')) { await station(); const F = [async () => was.sty?.id && (await import('./styles.js')).openStyle(was.sty.id), async () => was.pic && picOf(was.pic.key) && (await import('./pic.js')).openPic(was.pic.key, was.pic)]; for (const f of was.up ? F.reverse() : F) await f() }
  opened()
}
function opened() {
  document.documentElement.classList.add('ready'); remember(); try { then_?.() } catch (e) { console.warn(e) } then_ = null
  // 空下来就把「打开一张」「开始画」要用的先拿好：第一次点也快；网慢的时候不会等了又走开、过一会儿自己跳出来
  store.meta.get('cloud').then(c => (c || !/[?&]in=ok\b/.test(first) && document.cookie.includes('__Host-in=1')) && import('./account.js').then(m => c ? m.watch(5000) : m.again())).catch(() => {})          // 登录了的，自己放、自己拿；存的东西被浏览器清掉、钥匙还在的，自己接回去。刚刚才从 Google 回来的（?in=ok）不在这里接：landed() 正在接，两边一起会把邮箱弄丢
  if (document.querySelector('meta[name=book]')?.content || globalThis.__CLOUD) setTimeout(() => store.meta.get('cloud-can').catch(() => null).then(c => (!c || Date.now() - c.at > (c.v ? 864e5 : 6e5)) && navigator.onLine !== false && import('./account.js').then(m => m.ask())).catch(() => {}), 2600)          // 有后台的那一份：登录开了没有。说过没有，十分钟以后再打开就再问
  store.meta.get('vault').then(c => c && boxOn(5000)).catch(() => {})          // 接了保险箱的，自己放、自己拿；没接的，这段什么都不做
  const idle = globalThis.requestIdleCallback || (f => setTimeout(f, 900)); idle(() => { for (const f of [() => import('./pic.js'), () => import('./draw.js')]) f().catch(() => {}) })
}
export const keyOf = w => w.way === 'pic' ? w.item : (roomPic.get(w.way + '/' + w.item) || w.way + '/' + w.item)
import { PICS } from '../pics/index.js'
const roomPic = new Map(); for (const p of PICS) for (const r of p.rooms || []) if (!roomPic.has(r.w + '/' + r.i)) roomPic.set(r.w + '/' + r.i, p.key)
addEventListener('pageshow', e => { if (e.persisted) location.reload() })
// 网断了一下，要用的那段代码没拿到：按了会没反应，所以说一声。再按还是拿不到（有的浏览器记着「拿不到」不肯再拿），就重开这一页，看到哪里、画到一半的都记着
let missed = 0, leaving = false; addEventListener('pagehide', () => { leaving = true }); addEventListener('beforeunload', () => { leaving = true; setTimeout(() => { leaving = false }, 1500) })
export function tell(text, ms = 4500) { let t = $('.toast'); if (!t) { t = el('div', 'toast'); t.setAttribute('role', 'status'); document.body.append(t) } t.textContent = text; t.classList.add('on'); clearTimeout(tell.t); tell.t = setTimeout(() => t.classList.remove('on'), ms) }
addEventListener('unhandledrejection', e => { if (!/import|module|dynamically/i.test(e.reason?.message || '')) return; e.preventDefault(); if (leaving) return; if (++missed > 1 && navigator.onLine) return location.reload(); tell('没拿到，网断了吗？再按一次。') })
boot()

// ———— 没有网也打得开；请浏览器别随便清掉画 ————
import { at as urlOf } from '../pics/index.js'
import { STYLES } from '../pics/styles.js'
// 第一次来：先让第一屏的图到齐（最多等六秒），再在后台存离线那一套，不抢网
const settled = () => new Promise(done => { const t0 = performance.now(), f = () => { const L = [...document.querySelectorAll('#view .tile img')].slice(0, 8); if (performance.now() - t0 > 6000 || L.length > 3 && L.every(i => i.complete)) done(); else setTimeout(f, 250) }; f() })
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.port === '4173' || new URLSearchParams(location.search).has('sw'))) (navigator.serviceWorker.controller ? Promise.resolve() : settled()).then(() => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })).then(async () => {
  const r = await navigator.serviceWorker.ready, app = matchMedia('(display-mode: standalone)').matches || navigator.standalone || location.hostname === 'localhost'
  // 装到桌面以后：墙上的小图全部存好，没有网也看得到整面墙。没装的，只存眼前看过的这些。大图看过的才存
  //   先存看过的，再存每一种画风的封面：在地铁里第一次点「画风」，也看得到
  const covers = STYLES.map(s => picOf(s.face)).filter(Boolean).map(p => urlOf(p, 't')); const q = await navigator.storage?.estimate?.().catch(() => null), roomy = !q?.quota || q.quota - q.usage > 15e7, got = () => performance.getEntriesByType('resource').map(e => e.name).filter(u => /\/pics\/.*\.webp|\/en\//.test(u))          // got：后台还没接手以前就看过的，和英文版的字（第一次来就存，下次没有网也打得开）
  const words = window.EN ? ['ui.json', 'pics.json', 'more.json', 'rules.js', 'en.css', 'fonts/coop-m.woff2', 'fonts/coop.woff2'].map(f => new URL('en/' + f, location.href).href) : [], more = () => r.active?.postMessage({ wall: [...new Set([...words, ...got(), ...[...document.querySelectorAll('.wall img')].map(i => i.src), ...covers, ...(app && roomy ? PICS.map(p => urlOf(p, 't')) : [])])] })
  if (!navigator.connection?.saveData) { setTimeout(more, app ? 8000 : 2500); addEventListener('online', () => setTimeout(more, 3000)) }          // 断过网，那一趟就停了：有网了接着存
}).catch(e => console.warn('sw', e.message))
navigator.storage?.persist?.().catch(() => {})
