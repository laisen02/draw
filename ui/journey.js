// 走到哪里：先看画，不看统计。每一块都是有了才出现，没有就整个不在，不写「还差什么」（docs/research/21 的 2.2、2.3）。
//   最近画的 → 以前和现在 → 每个月画一次的 → 学画 → 照着画走过的画风和东西 → 每个月一页 → 按日子看（自己点开）→ 它以为你喜欢的
import { $, el, btn, roll, signed, CALM, md } from './kit.js'
import { PICS, picOf, at, signOf } from '../pics/index.js'
import { STYLES, FAMS } from '../pics/styles.js'
import * as store from './store.js'
import * as sug from './suggest.js'
import { tale, grid, words, count, dkey, mkey, cast } from './tale.js'
import { styleBy, openStyle, picsOf, smallFace } from './styles.js'
import { wayOf } from './verbs.js'
import { PATHS } from '../learn/index.js'
import { openStation, startDrill, againWho, showTab } from './learn.js'
import { mineOf, tile, showTag } from './wall.js'
import { openWork } from './mine.js'
import { swipe, slide } from './swipe.js'
import { page, go, keyOf } from './app.js'
import { monthName } from './plan.js'
const D = (t, o = { month: 'long', day: 'numeric' }) => new Date(t).toLocaleDateString('zh-CN', new Date(t).getFullYear() === new Date().getFullYear() ? o : { year: 'numeric', ...o })
const names = { styleName: i => styleBy(i)?.n || i, wayName: i => wayOf(i)?.n || i, drillName: (k, st) => { const [a, b, c] = k.split('/'), s = PATHS.find(p => p.id === a)?.parts.flatMap(x => x.st).find(s => s.id === b); return st ? s?.n || '' : s?.do.find(d => d.id === c)?.n || s?.n || '' } }
const key_ = w => w.raw ? w.item : keyOf(w)          // raw：下面把 item 换成了图墙上的名字，不能再换一次
const pale = w => { const p = picOf(key_(w)), i = new Image(), o = w.raw || w; if (!p) { const e = el('em', 'noimg', '画在本子里'); if (!['pic', 'free'].includes(o.way)) import('../shared/all.js').then(a => { const src = a.itemOf(o.way + '/' + o.item)?.stand?.img; if (src) { i.className = 'soft'; i.alt = '画在本子里'; i.src = src; e.replaceWith(i) } }).catch(() => {}); return e } i.className = 'soft'; i.loading = 'lazy'; i.alt = '画在本子里'; if (p) i.src = at(p, 't'); return i }, by = w => w.drew ? '' : signed(signOf(picOf(key_(w)))), face = w => w.drew ? mineOf(w) : pale(w), titleOf = w => w.extra?.title || w.extra?.who || (w.extra?.friend ? w.extra.friend.replace('free:', '') : '') || (w.extra?.learn ? names.drillName(w.extra.learn) : '') || picOf(key_(w))?.n || ''
const sec = (t, note, ...k) => el('section', 'rel', el('h2', '', t), note ? el('p', 'note', note) : '', ...k), card = (w, t) => { const b = btn('', () => openWork(w.raw || w), 'work' + (w.drew ? '' : ' in-book')); b.append(face(w), by(w), el('span', '', t || md(w.at))); return b }
export async function journey(root) {
  const [W0, friend] = await Promise.all([store.works().catch(() => []), store.small.get('friend')]), W = W0.map(w => ({ ...w, item: keyOf(w), raw: w })), T = tale({ works: W, sig: store.st.sig, picOf, drillName: names.drillName }), J = el('div', 'journey'); root.replaceChildren(J)
  if (!T.n) { J.append(el('p', 'note', '画过一张，这里就会开始有东西。')); return }
  J.append(latest(W), T.pairs.length ? before(T) : '', T.n > 2 ? pal(W, friend) : '', ...PATHS.filter(P => [...T.learn.keys()].some(k => k.startsWith(P.id + '/'))).map(P => along(P, T, W)), T.styles.size && W.length > 5 ? walked(T, W) : '', T.ways.size > 1 ? sec('用过的画法', '', el('div', 'chips', ...[...T.ways].sort((a, b) => b[1].at(-1).at - a[1].at(-1).at).map(([id]) => btn(names.wayName(id), async () => (await import('./ways.js')).openWay(id))))) : '', months(T), byDay(T), W.length > 8 ? thinks() : '')
}
// ———— 最近画的：大大一张，往左滑看前面的 ————
function latest(W) { const L = W.filter(w => w.drew).reverse().slice(0, 20); if (!L.length) return sec('最近画的', '画都在你的本子里。拍下来，就会出现在这里。', roll(el('div', 'row', ...[...W].reverse().slice(0, 9).map(w => card(w))))); return el('section', 'rel latest', roll(el('div', 'row slide', ...L.map(w => { const b = btn('', () => openWork(w.raw || w), 'big1'); b.append(mineOf(w), el('span', '', md(w.at) + '　' + titleOf(w))); return b })))) }
// ———— 以前和现在：同一张隔六个星期、同一样东西隔三个月，才放在一起。隔太近，好坏多半是碰巧 ————
const gapOf = t => { const d = Math.round(t / 864e5); return d < 50 ? '六个星期' : d < 345 ? count(Math.round(d / 30.4)) + '个月' : d < 380 ? '一年' : (n => count(n >> 1) + '年' + (n % 2 ? '半' : ''))(Math.round(d / 182.5)) }
function before(T) { const r = el('div', 'row pairs'); for (const p of T.pairs) { const q = picOf(p.k); r.append(el('div', 'pair2', el('p', '', p.why), el('div', '', card(p.a, D(p.a.at, { month: 'long' })), card(p.b, D(p.b.at, { month: 'long' }))), el('p', 'note', `中间隔了${gapOf(p.b.at - p.a.at)}。`))) } return sec('放在一起看', '左边是以前的。', roll(r)) }
// ———— 每个月画一次的那一样 ————
const PAL = [['空着的那只手', ['看着你空着的那只手画，放成什么样都行。', '先画最长的那几条边，再画指甲和皱纹。', '写上今天的日期。']], ['镜子里的自己', ['看着镜子，先画脸的外形。', '眼睛、鼻子、嘴，一样一样放进去。', '写上今天的日期。']], ['每天用的杯子', ['看着那个杯子，先画杯口那个扁扁的圆。', '两边往下，再画把手。', '写上今天的日期。']]]
export function drawPal(k) { const n = k.replace('free:', ''), x = PAL.find(x => x[0] === n); return startDrill({ id: 'friend' }, { id: 'pal', see: [] }, { id: 'm', m: 10, n, say: x?.[1] || ['慢慢画。', '写上今天的日期。'], ref: { t: 'none' }, friend: k }) }
function pal(W, friend) {
  const box = el('section', 'rel'), put = f => { if (!f) { const C = [...cast(W).keys()]; return box.replaceChildren(el('h2', '', '挑一样，每个月画一次'), el('p', 'note', '一年以后，排成一排看。'), el('div', 'acts', ...PAL.map(([n]) => btn(n, () => set({ k: 'free:' + n, at: Date.now() }))), ...C.slice(0, 2).map(n => btn(n, () => set({ k: 'who:' + n, at: Date.now() }))))) }
    const who = f.k.startsWith('who:') && f.k.slice(4), n = who || f.k.replace('free:', ''), L = W.filter(w => who ? w.extra?.who === who : w.extra?.friend === f.k), last = L.filter(w => w.drew).pop(); let sure = 0; const off = btn('换一样', () => { if (!sure) { sure = 1; off.textContent = '真的换？画过的都还在'; setTimeout(() => { sure = 0; off.textContent = '换一样' }, 4000); return } store.small.set('friend', { k: '', at: Date.now() }); put(null) }, 'q')
    box.replaceChildren(el('div', 'h', el('h2', '', '每个月画一次：' + n), off), L.length ? roll(el('div', 'row', ...L.slice(-24).map(w => card(w, D(w.at, { month: 'long' }))))) : '', el('div', 'acts', btn(L.some(w => mkey(w.at) === mkey(Date.now())) ? '再画一次' : L.length ? '画这个月的' : '画第一次', () => who ? last && againWho(who, last) : drawPal(f.k)))) }, set = f => { store.small.set('friend', f); put(f) }; put(friend?.k ? friend : null); return box
}
// ———— 学画：走过的那几站，摆你画的；不看图也画得出来的，另外说 ————
function along(P, T, W) {
  const S = P.parts.flatMap(x => x.st), can = S.filter(s => { const L = (T.learn.get(P.id + '/' + s.id) || []).filter(w => w.extra.mem && w.extra.ok != null); return L.length && L[L.length - 1].extra.ok >= 0 }), r = el('div', 'row along'); for (const [i, s] of S.entries()) { const L = T.learn.get(P.id + '/' + s.id); if (!L) continue; const w = [...L].reverse().find(w => w.drew), b = btn('', () => openStation(P, s), 'cell on'), p = [...(s.see || []).map(x => x.k), ...s.do.flatMap(d => d.ref.L || [])].filter(k => k?.includes?.('/')).map(picOf).find(p => p && !signOf(p)); if (w) b.append(mineOf(w)); else { const i = new Image(); i.className = 'soft'; i.alt = ''; if (p) i.src = at(p, 't'); b.append(i) } b.append(el('small', '', s.n)); r.append(b) }
  requestAnimationFrame(() => { r.scrollLeft = r.scrollWidth })
  const H = W.filter(w => w.drew && w.extra?.learn?.startsWith(P.id + '/') && w.extra.learn.endsWith('/heart')), h = H.length > 1 ? el('div', '', el('p', 'note', '心里的日漫脸，什么都不看画的：'), roll(el('div', 'row', ...H.map(w => card(w, md(w.at)))))) : ''
  return el('section', 'rel', el('div', 'h', el('h2', '', '学画：' + P.n), btn('接着学', async () => { await go('learn', { tap: true }); showTab(P.id) }, 'q')), can.length ? el('p', 'note', `不看图画得出来的，${count(can.length)}样：${can.map(s => '「' + s.n + '」').join('')}。`) : '', roll(r), h)
}
// ———— 照着画：走过的画风、画过的东西。封面是你自己画的。没画过的只放三张，像你喜欢的 ————
function walked(T, W) {
  const L = sug.taste(store.st.sig, picOf, PICS, Date.now(), store.st.nots, store.st.want), mine = [...T.styles].map(([id, W]) => [styleBy(id), W]).filter(x => x[0]).sort((a, b) => b[1].length - a[1].length), un = STYLES.filter(s => !T.styles.has(s.id) && !s.skip && smallFace(s)).map(s => [(L.lift['%' + s.id] || 0) + (L.lift['&' + s.fam] || 0) + (mine.some(([m]) => m.fam === s.fam) ? .3 : 0), s]).filter(x => x[0] > .5).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]), th = [...T.things].filter(([, L]) => L.length > 1).sort((a, b) => b[1].length - a[1].length).slice(0, 9)
  const cell = (s, W) => { const w = W && ([...W].reverse().find(w => w.drew) || W[W.length - 1]), b = btn('', () => w ? openMine(s, W) : openStyle(s.id), 'cell' + (w ? ' on' : '')); if (w) b.append(face(w), by(w)); else { const i = new Image(), c = smallFace(s); i.loading = 'lazy'; i.alt = ''; if (c) i.src = at(c, 't'); b.append(i) } b.append(el('small', '', s.n)); return b }
  return el('section', 'rel', el('h2', '', '照着画：走过的画风'), el('div', 'cells', ...mine.map(([s, W]) => cell(s, W))), un.length ? el('p', 'note', '还没画过，有点像你喜欢的：') : '', el('div', 'cells few', ...un.map(s => cell(s))), th.length ? el('p', 'note', '画过几次的：') : '', th.length ? el('div', 'chips', ...th.map(([k, L]) => btn(k, () => openThing(k, L)))) : '')
}
const row_ = L => el('div', 'done-row', ...[...L].reverse().map(w => card(w)))
function openMine(s, W) { page(el('div', 'after', el('h1', '', s.n), el('p', 'note', '这种画风，你画过的。'), row_(W), el('div', 'acts', btn('看「' + s.n + '」怎么画', () => openStyle(s.id), 'alt'))), { name: 'allp' }) }
function openThing(k, L) { page(el('div', 'after', el('h1', '', k), el('p', 'note', '你画过的。'), row_(L), el('div', 'acts', btn('再找一张' + k + '来画', () => showTag('@' + k), 'alt'))), { name: 'allp' }) }
// ———— 每个月一页：过完的月才有 ————
function months(T) { const L = T.months.filter(M => M.id < mkey(Date.now()) && M.works.length > 2); return L.length ? sec('每个月一页', '', roll(el('div', 'row mons', ...L.map(M => { const b = btn('', () => openMonth(M), 'mon'), P = M.works.filter(w => w.drew).slice(-4); b.append(el('div', 'four4', ...(P.length ? P : M.works.slice(-4)).map(face)), ...(P.length ? [] : [...new Set(M.works.slice(-4).map(w => signOf(picOf(key_(w)) || {}) || ''))].filter(Boolean).map(signed)), el('b', '', (M.y === new Date().getFullYear() ? '' : M.y + ' 年 ') + monthName(M.m))); return b })))) : '' }
function openMonth(M) { page(el('div', 'after month', el('h1', '', (M.y === new Date().getFullYear() ? '' : M.y + ' 年 ') + monthName(M.m)), ...words(M, names).map(t => el('p', 'say', t)), el('div', 'done-row', ...M.works.map(w => card(w)))), { name: 'allp' }) }
export async function openMonthOf(id) { const W = (await store.works()).map(w => ({ ...w, item: keyOf(w), raw: w })), M = tale({ works: W, sig: store.st.sig, picOf, drillName: names.drillName }).months.find(m => m.id === id); if (M) openMonth(M) }
// ———— 按日子看：自己点开才有。画过的那天摆那张画；空的日子只有日期，什么都不说 ————
function byDay(T) { const s = el('section', 'rel'), b = btn('按日子看', () => { s.replaceChildren(calendar(T)) }, 'alt'); s.append(b); return s }
function calendar(T) {
  const s = el('div', 'cal'), now = mkey(Date.now()), from = mkey(T.first); let m = now; const box = el('div', 'cal-in')
  const put = () => { const y = m / 12 | 0, mo = m % 12, g = el('div', 'days'); for (const d of ['一', '二', '三', '四', '五', '六', '日']) g.append(el('i', '', d)); for (const d of grid(y, mo)) { if (!d) { g.append(el('span')); continue } const L = T.days.get(y + '-' + (mo + 1) + '-' + d) || [], today = y + '-' + (mo + 1) + '-' + d === dkey(Date.now()); if (!L.length) { g.append(el('span', today ? 'now' : '', d)); continue } const best = L.find(w => w.drew) || L[0], b = btn('', () => L.length > 1 ? openDay(L) : openWork(best.raw || best), 'day' + (L.length > 1 ? ' more' : '')); b.append(best.drew || !signOf(picOf(keyOf(best)) || {}) ? face(best) : el('u', '', d)); b.setAttribute('aria-label', `${mo + 1} 月 ${d} 日，画了${count(L.length)}张`); g.append(b) }
    prev.disabled = m <= from; next.disabled = m >= now; name.textContent = (y === new Date().getFullYear() ? '' : y + ' 年 ') + (mo + 1) + ' 月'; box.replaceChildren(g) }
  const prev = btn('‹', () => step(-1), 'q'), next = btn('›', () => step(1), 'q'), name = el('h2'), can = d => d < 0 ? m > from : m < now, step = d => { if (can(d)) { m += d; slide(box, d, put) } }; prev.setAttribute('aria-label', '上个月'); next.setAttribute('aria-label', '下个月'); s.append(el('div', 'h', prev, name, next), box); put(); swipe(box, { can, name: d => ((m + d) % 12 + 1) + ' 月', go: d => { m += d; put() } }); return s
}
function openDay(L) { page(el('div', 'after', el('h1', '', D(L[0].at)), el('div', 'done-row', ...L.map(w => card(w, titleOf(w))))), { name: 'allp' }) }
// ———— 它以为你喜欢的：你说了算 ————
function thinks() {
  const L = sug.taste(store.st.sig, picOf, PICS, Date.now(), store.st.nots, store.st.want); let G = sug.guess({ sig: store.st.sig.filter(s => s.from !== 'today' && s.from !== 'learn'), L, pics: PICS, picOf }); const s = el('section', 'rel'), say = t => t[0] === '@' ? t.slice(1) : t[0] === '#' ? sug.by_(t.slice(1)) : t[0] === '%' ? '「' + (styleBy(t.slice(1))?.n || '') + '」' : t[0] === '&' ? FAMS.find(f => f.id === t.slice(1))?.n || '' : t
  G = G.filter(g => !(store.st.want[g.tag] > 0)); if (!G.length) return ''; s.append(el('h2', '', '它以为你喜欢的'), el('p', 'note', '不对就说不是，这阵子就不照这个给了。'), ...G.map(g => { const d = el('div', 'think', btn(say(g.tag), () => showTag(g.tag[0] === '&' ? '%' + g.tag.slice(1) : g.tag), 'alt'), btn('不是', () => { store.notLike(g.tag); d.remove() }, 'q')); return d })); return s
}
