// 今天：一打开就是它。格子的位置不动，里面的每天换；每一样都写为什么是它；看得完（docs/research/22、21）。
//   两条线分开放：「照着画」一张大的（下面一排是同一张换着画），「学一点」一样；旁边「玩一下」。再往下最多几排，然后就到底了。要一直逛，去「看图」。
import { $, el, btn, svg, roll, signed, solo, MOUSE, IOS, APP, hash, HI } from './kit.js'
import { song } from './song.js'
import { PICS, picOf, at, mine, signOf } from '../pics/index.js'
import { look, show } from './paint.js'
import { MOODS, wayOf, waysFor, minutes, roughly, told as calling } from './verbs.js'
import * as store from './store.js'
import * as sug from './suggest.js'
import * as plan from './plan.js'
import { tile, showTag, mineOf } from './wall.js'
import { partner } from './easel.js'
import { like, sty, others } from './restyle.js'
import { FAMS, STYLES } from '../pics/styles.js'
import { smallFace, mug3 } from './styles.js'
import { page, start, go, stale, enterRoom, keyOf } from './app.js'
import { mineOn } from './halfpic.js'
let chose = ''          // 主人自己点过的画法：「换一张」也还是它，换了状况才放掉
let root, mood = 'any', turn = 0, W = [], day = '', had = 0, V = 1, X = { shown: {}, asks: [], friend: null }, T = null          // T：今天给的（一天里再打开几次，都是同一张）
const works = async () => W = await store.works().catch(() => [])
// 没有网（打开的时候就没有，或者用到一半断了）：只给手机里存着的图
let HAD = null; const stock = async force => { if (navigator.onLine !== false && !force || !globalThis.caches) { HAD = null; return } try { HAD = new Set((await (await caches.open('ddx-line-pic')).keys()).map(r => r.url.split('?')[0])) } catch { HAD = null } }, here_ = () => { if (!HAD) return PICS; const L = PICS.filter(p => HAD.has(at(p).split('?')[0])); if (L.length > 12) return L; const M = PICS.filter(p => HAD.has(at(p, 't').split('?')[0])); return M.length ? M : PICS }
addEventListener('offline', () => stock()); addEventListener('online', () => { HAD = null })
const ctx = () => ({ pics: here_(), picOf, works: W, kept: store.st.kept, my: store.st.my.map(p => picOf('my/' + p.id)).filter(Boolean), seen: store.st.seen, sig: store.st.sig, asks: X.asks, shown: X.shown, L: sug.taste(store.st.sig, picOf, PICS, Date.now(), store.st.nots, store.st.want), now: Date.now(), mood, visit: V, min: (L => L.length > 5 ? Math.max(9, L.sort((a, b) => a - b)[L.length >> 1]) : 0)(W.filter(w => !w.extra?.learn && w.extra?.mins).slice(-10).map(w => w.extra.mins)), only: chose === 'copy' ? '' : chose })
const part = () => { const h = new Date().getHours(); return h < 5 ? '半夜' : h < 11 ? '早上' : h < 14 ? '中午' : h < 18 ? '下午' : '晚上' }, fmt = o => new Date().toLocaleDateString('zh-CN', o)
async function load() { const [, , v, shown, asks, friend, t] = await Promise.all([works(), stock(), store.visit(), store.small.get('shown', {}), store.small.get('asks', []), store.small.get('friend'), store.small.get('today')]); V = v || 1; X = { shown, asks, friend: friend?.k ? friend : null }; T = t?.day === new Date().toDateString() ? t : { day: new Date().toDateString() }; mood = MOODS.some(m => m.id === T.mood) ? T.mood : 'any'; chose = T.chose || '' }
const mark = o => { Object.assign(X.shown, o); store.small.set('shown', X.shown) }
export async function open(r) { root = r; await load(); fill() }

// 今天那一张：第一次算出来就记着，再打开还是它。换过、画过了，才换下一张
function big() {
  const t = T[mood], drawn = k => W.some(w => keyOf(w) === k && Date.now() - w.at < 20 * 36e5); if (t && picOf(t.k) && !drawn(t.k) && (!HAD || here_().includes(picOf(t.k)))) return { ...t, p: picOf(t.k), ...(W.length && t.kind === 'first' ? { why: '还有一张小的。' } : {}) }
  if (t) turn = t.turn + 1; for (let n = 0; n < 9; n++, turn++) { const o = ctx(), a = plan.today({ ...o, avoid: T[mood]?.was || [] }, turn); if (!drawn(a.p.key) || n === 8) { put(a); return a } }
}
function put(a) { const was = [...(T[mood]?.was || []), a.p.key].slice(-60); T[mood] = { k: a.p.key, way: a.way, lv: a.lv, why: a.why, kind: a.kind, turn, was }; store.small.set('today', T); store.saw([a.p.key], true); if (a.kind === 'born') mark({ born: Date.now() }) }
// 今天给过的那几排，图和先后都记着（露过面的会扣分，不记着的话中午再打开就重排了）
function sameRows(L) { T.rows ||= {}; let n = 0; for (const x of L) { const k = x.id + (x.tag || ''), was = T.rows[k]?.map(k => picOf(k)).filter(Boolean); if (was?.length > 2) x.pics = was; else { T.rows[k] = x.pics.map(p => p.key); n++ } } if (n) store.small.set('today', T); return L }
function fill() {
  store.st.mood = mood; day = new Date().toDateString(); had = W.length; turn = T[mood]?.turn || 0; const o = ctx(), a = big(), pl = game(o, a.p), used = new Set([a.p.key, pl?.p.key]), tips = el('div', 'tips'), did_ = did(), fst = plan.feast(Date.now()), LB = o.works.filter(w => w.at < new Date().setHours(0, 0, 0, 0)).pop(), back = LB && Date.now() - LB.at > 14 * 864e5
  const find = btn('', () => go('look', { tap: true }).then(() => $('.filters .find')?.click()), 'find'); find.append(svg('M10.500 4.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l4.500 4.500')); find.setAttribute('aria-label', '找')
  let told_ = false; try { told_ = !!localStorage.getItem('hi-seen') } catch {} const fresh = !told_ && !W.length && !store.st.sig.length && !store.st.my.length          // 一张都还没画过、也没留过什么的人：日期那一行换成一句指路（从介绍页过来的，看过了，不再问）
  const head = el('header', 'now-top', el('div', 'ttl', el('div', '', fresh ? el('p', 'date', '第一次来？', (() => { const a = el('a', '', '看看它是做什么的'); a.href = HI + (window.EN ? '?en' : 'zh/?zh'); return a })()) : el('p', 'date', fmt({ month: 'long', day: 'numeric' }) + '，' + fmt({ weekday: 'long' }) + part() + (fst ? '，' + fst : '')), (t => el('h1', song(t), t))(mood === 'any' ? plan.hello(o) : MOODS.find(m => m.id === mood).say)), lastOne(), find), moods())
  root.replaceChildren(el('div', 'now-l', head, tips, did_, el('div', 'lines2', mood === 'look' ? slow(a) : one1(a), el('div', 'two2', one2(), dueRow(back) || one3(pl))), monthRow()), el('div', 'now-r', help(), told() ? '' : wants(), ...sameRows(plan.rows({ ...o, back }, used)).map(shelf), told() ? wants() : '', own3(), covers())); ask(tips); desk(tips); moved(tips)
}
function moods() { const r = el('div', 'chips moods'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', '现在什么状况'); for (const m of MOODS) { const b = btn(m.n, () => { mood = m.id; chose = ''; T.mood = mood; T.chose = ''; store.small.set('today', T); fill(); $('.moods .on', root)?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, m.id === mood ? 'on' : ''); b.setAttribute('aria-pressed', m.id === mood); r.append(b) } return r }

// 换一张：今天给过的不再给
function next() { turn = (T[mood]?.turn || 0) + 1; let n = null; for (let i = 0; i < 9; i++, turn++) { n = plan.today({ ...ctx(), avoid: T[mood]?.was || [] }, turn); if (!(T[mood]?.was || []).includes(n.p.key)) break } return n }
// ———— 照着画：一张大的，下面一排是同一张换着画 ————
function one1(a) {
  const p = a.p, s = el('section', 'one1'), c = el('canvas'), stage = el('div', 'stage', c), how = el('span', 'min'), strip = el('div', 'row ways1'), O = waysFor(p).filter(x => !x.room).map(x => x.w.id), L = [...new Set([chose, a.way, 'copy', ...O])].filter(w => O.includes(w)).slice(0, 7); let way = O.includes(chose) ? chose : O.includes(a.way) ? a.way : 'copy', lv = a.lv ?? 2; c.setAttribute('role', 'img'); c.setAttribute('aria-label', p.n)
  const opts = async (w, size) => { const o = { lv: w === 'one' ? 1 : w === a.way ? lv : 2 }; if (w === 'mix') o.other = await look(partner(p), size); if (w === 'restyle') { const s = others(p)[0]; o.other = s && await look(like(sty(s.id), p), 'small') } return o }, draw = async () => { const w = way, I = await look(p, 'small'); if (!I) return miss(); if (!c.isConnected) return; const o = await opts(w, 'small'); if (w === way) show(c, w, I, o); const B = await look(p, 'big'); if (B && c.isConnected && w === way) show(c, w, B, o) }, say = () => { how.textContent = (a.lv === 1 && way === 'copy' ? '只画几笔' : wayOf(way).n) + '　' + roughly(minutes(way, p, way === a.way ? lv : 2)) }
  // 图拿不到（写着有网，其实没有）：换一张手机里有的，只换一次
  const miss = async () => { if (a.missed || !s.isConnected) return; a.missed = true; await stock(true); if (!HAD) return; const n = next(); if (navigator.onLine !== false) HAD = null; if (!n || n.p === p) return; n.missed = true; put(n); s.replaceWith(one1(n)) }
  const walk = async () => { const B = await look(p, 'big') || await look(p, 'small'); if (!B) return; let t0 = 0; const f = n => { if (way !== 'one' || !c.isConnected) return; t0 ||= n; const t = (n - t0) / 1000; show(c, 'one', B, { lv: 1, t: t > 2.6 ? null : t }); if (t <= 2.6) requestAnimationFrame(f) }; requestAnimationFrame(f) }          // 挑到「一笔画完」：蓝点走一遍
  new ResizeObserver(draw).observe(stage); stage.onclick = solo(async () => (await import('./pic.js')).openPic(p.key, { way })); for (const w of L) { const t = el('canvas'), b = btn('', () => { if (way === w) return begin(); way = chose = T.chose = w; store.small.set('today', T); for (const x of strip.children) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b) } say(); if (w === 'one') walk(); else draw() }, w === way ? 'on' : ''); b.append(t, el('span', '', wayOf(w).n)); b.setAttribute('aria-pressed', w === way); strip.append(b); requestAnimationFrame(async () => { const I = await look(p, 'small'); if (I && t.isConnected) show(t, w, I, await opts(w, 'small')) }) }
  const begin = () => { const x = way === 'restyle' ? sty(others(p)[0].id) : null; start(p, way, way === 'one' ? 1 : way === a.way ? lv : 2, x ? { style: x.id, with: like(x, p)?.key, from: 'today' } : way === 'mix' ? { with: partner(p)?.key, from: 'today' } : { from: 'today' }) }, again = W.some(w => w.at > new Date().setHours(0, 0, 0, 0) && !w.extra?.learn)
  say(); const t = signOf(p), txt = el('div', 'txt', el('h2', '', again ? '再画一张' : '看图画一张'), el('p', 'why' + (W.length ? '' : ' pen1st'), a.why), el('p', 'nm', p.n), el('div', 'foot', btn('开始画', begin, 'main'), btn('换一张', () => { const n = next(); put(n); const x = one1(n); s.replaceWith(x); x.animate?.([{ opacity: .2 }, { opacity: 1 }], { duration: 220 }) }, 'q')), how); s.append(stage, txt, roll(strip)); if (t) stage.append(signed(t)); return s
}
// ———— 学一点：第一样是「接着」（上次走到哪里就从哪里往下），别的在「换一样」后面 ————
let lturn = 0, lgave = [], lfor = '', again2 = null          // lgave：已经给过的；lfor：哪一天、练过几样、停着哪几样。变了，又从「接着」开始
const lnow = () => [day, W.filter(w => w.extra?.learn).length, store.lessons()].join('|')
function one2() {
  const box = el('section', 'one2 mini'), put2 = async () => { const M = await import('./learn.js'), R = await import('./refs.js'); if (lnow() !== lfor) { lfor = lnow(); lturn = 0; lgave = [] } const t = await M.today({ mood, turn: lturn, works: W, visit: V, not: lgave }); if (!t?.d) { box.remove(); return } const { P, s, d, why, who, w: last } = t, c = el('canvas'), begin = () => who ? M.againWho(who, last) : M.startDrill(P, s, d), b = btn('', begin, 'mcard'), st = el('span', 'st', c)
    const r = M.cardRef(d, s),
     D = await R.load(r).catch(() => null), draw = () => { const w = c.clientWidth, h = c.clientHeight, k = Math.min(2.5, devicePixelRatio || 1); if (!w || !D) return; c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); R.draw(g, w, h, r, D, { lines: d.ref.m != null || d.ref.t === 'build', card: true }) }; b.append(st, el('b', '', d.n), el('small', '', why), el('i', '', roughly(d.m))); const by = R.signs(r, D); if (by) st.after(signed(by)); box.replaceChildren(el('div', 'h', el('h2', '', '学一点'), btn('换一样', () => { const k = M.idOf(t); lgave = lgave.includes(k) ? [k] : [...lgave, k]; lturn++; put2() }, 'q')), b); new ResizeObserver(draw).observe(st) }; again2 = () => { if (lnow() !== lfor) put2() }; put2(); return box
}
// ———— 玩一下：另一张小的，换一种好玩的画法 ————
let pturn = 0
function game(o, bigP) { const t = T.play; if (t && picOf(t.k) && picOf(t.k) !== bigP && !W.some(w => keyOf(w) === t.k && Date.now() - w.at < 20 * 36e5)) return { p: picOf(t.k), way: t.way }; const g = plan.play(o, bigP, pturn); if (g) { T.play = { k: g.p.key, way: g.way }; store.small.set('today', T); store.saw([g.p.key], true); mark({ play: [...(X.shown.play || []).filter(x => Date.now() - x.at < 9 * 864e5), { w: g.way, at: Date.now() }] }) } return g }
function one3(g) {
  if (!g) return ''; const c = el('canvas'), b = btn('', () => start(g.p, g.way, g.way === 'one' ? 1 : 2, { from: 'today', ...(g.way === 'mix' ? { with: partner(g.p)?.key } : g.way === 'restyle' ? { style: others(g.p)[0].id, with: like(sty(others(g.p)[0].id), g.p)?.key } : {}) }), 'mcard'), w = wayOf(g.way), box = el('section', 'one3 mini', el('div', 'h', el('h2', '', '玩一下'), btn('换一样', () => { pturn++; T.play = null; const o = ctx(), n = game(o, picOf(T[mood]?.k)); box.replaceWith(one3(n)) }, 'q')), b)
  const st = el('span', 'st', c), t = signOf(g.p, g.way === 'mix' && partner(g.p)); b.append(st, el('b', '', w.n), el('small', '', g.p.n + '。' + calling(w.l, g.p)), el('i', '', roughly(minutes(g.way, g.p)))); if (t) st.after(signed(t)); new ResizeObserver(async () => { const I = await look(g.p, 'small'); if (!I || !c.isConnected) return; const o = { lv: g.way === 'one' ? 1 : 2 }; if (g.way === 'mix') o.other = await look(partner(g.p), 'small'); if (g.way === 'restyle') o.other = await look(like(sty(others(g.p)[0].id), g.p), 'small'); show(c, g.way, I, o) }).observe(st); return box
}
// ———— 今天只看看：不画也行。看一张，看久一点 ————
function slow(a) { const s = el('section', 'one1 looky'), c = new Image(); c.src = at(a.p); c.alt = a.p.n; const stage = el('div', 'stage', c), t = signOf(a.p); if (t) stage.append(signed(t)); s.append(stage, el('div', 'txt', el('h2', '', '今天只看看'), el('p', 'why', '不画也行。看久一点，会看见刚才没看见的。'), el('p', 'nm', a.p.n), el('div', 'foot', btn('慢慢看', () => gaze(a.p), 'main')))); return s }
function gaze(p) { const say = el('p', 'line'), im = new Image(), r = el('div', 'desk gaze', el('div', 'stage', im, signed(signOf(p))), say), Q = ['先找最黑的地方。', '最长的一根线，从哪里走到哪里？', '要是你画，先画哪一笔？']; im.src = at(p); im.alt = p.n; let n = 0, t = 0; const next = () => { if (n < 3) { say.textContent = Q[n++]; t = setTimeout(next, 20000) } else { say.textContent = ''; r.append(el('div', 'dock', btn('先留着它', () => { store.keep(p.key, true); stale('mine'); P.close() }), btn('好了', () => P.close(), 'main'))) } }; const P = page(r, { name: 'draw', title: el('span', 'name', p.n), onclose: () => clearTimeout(t) }); store.saw([p.key], true); r.onclick = e => { if (e.target.closest('button')) return; clearTimeout(t); next() }; next() }

// ———— 一天最多一条：再画一次、那时候的你、老朋友。最看得见进步的就是它，所以那天代替「玩一下」，放在第一屏（docs/directions/第三版-毛病-months2.md 第 4 条） ————
function dueRow(back) {
  const T0 = new Date().setHours(0, 0, 0, 0), kept_ = T.duo && !W.some(w => w.at >= T0 && (keyOf(w) === T.duo.item || w.extra?.friend === T.duo.item)) && T.duo, d = kept_ || !T.duo && plan.due({ works: W.filter(w => !w.extra?.learn || w.extra.friend || w.extra.who).map(w => ({ ...w, item: X.friend?.k === 'who:' + w.extra?.who ? X.friend.k : w.extra?.friend || (w.extra?.learn ? '' : keyOf(w)) })), friend: X.friend, shown: X.shown, back, mood }); if (!d) return ''; const who = d.kind === 'friend' && d.item.startsWith('who:') && d.item.slice(4), w = d.id ? W.find(w => w.id === d.id) : [...W].reverse().find(w => w.drew && (who ? w.extra?.who === who : d.kind === 'friend' ? w.extra?.friend === d.item : keyOf(w) === d.item)), p = picOf(d.item), pal = d.item.replace(/^(free|who):/, ''); if (!w && d.kind !== 'friend') return ''
  const b = btn('', async () => { if (d.kind === 'then') return (await import('./mine.js')).openWork(w); if (who) return w && (await import('./learn.js')).againWho(who, w); if (d.kind === 'friend') return (await import('./journey.js')).drawPal(d.item); if (p) start(p, 'copy', 2, { from: 'due' }) }, 'mcard due1'), face = w ? mineOf(w) : Object.assign(new Image(), { src: p ? at(p, 't') : '', alt: '' }), seenIt = () => mark(d.kind === 'again' ? { again: Date.now() } : d.kind === 'then' ? { then: Date.now(), old: [...(X.shown.old || []), d.id].slice(-60) } : { friend: { m: new Date().getFullYear() * 12 + new Date().getMonth(), n: (X.shown.friend?.n || 0) + 1 } })
  b.append(el('span', 'st', face), el('b', '', d.kind === 'friend' ? pal : p?.n || (w?.extra?.who || '')), el('small', '', d.kind === 'then' ? plan.ago(d.last, Date.now()) + '画的。看一眼就好。' : d.kind === 'friend' ? (d.last ? `上次是${plan.ago(d.last, Date.now())}画的。再画一次，排在一起。` : '第一次画它。每个月一次，一年以后排成一排看。') : `你${plan.ago(d.last, Date.now())}画过它。画完，和那次的放在一起看。`)); if (!T.duo) { T.due = d.kind; T.duo = { kind: d.kind, item: d.item, id: d.id, last: d.last, n: d.n }; store.small.set('today', T) } const box = el('section', 'one3 mini due2', el('div', 'h', el('h2', '', d.kind === 'then' ? '那时候的你' : d.kind === 'friend' ? '每个月一次' : '再画一次')), b); if (!T.dueSeen) new IntersectionObserver((L, ob) => { if (!L.some(x => x.isIntersecting) || T.dueSeen) return; ob.disconnect(); T.dueSeen = 1; store.small.set('today', T); seenIt() }, { rootMargin: '0px 0px -64px 0px', threshold: .7 }).observe(box); return box
}
// 新的一个月：上个月那一页好了，只说一次
function monthRow() { const n = new Date(), m = n.getFullYear() * 12 + n.getMonth(), L = W.filter(w => { const d = new Date(w.at); return d.getFullYear() * 12 + d.getMonth() === m - 1 }); if (n.getDate() > 10 || L.length < 3 || X.shown.month === m && T.month !== m) return ''; if (X.shown.month !== m) { T.month = m; store.small.set('today', T); mark({ month: m }) } const b = btn('', async () => (await import('./journey.js')).openMonthOf(m - 1), 'due1'); b.append(el('span', 'st', mineOf(L.filter(w => w.drew).pop() || L[L.length - 1])), el('span', '', el('b', '', plan.monthName(m - 1) + '那一页好了'), el('small', '', '上个月画的，都在里面。'))); return el('section', 'due', b) }
// ———— 一排；最后是六堆封面，想再逛就进去 ————
function shelf(x) { const k = x.pics.map(p => p.key), more = x.tag ? btn('都看看', () => showTag(x.tag), 'q') : ''; store.saw(k.slice(0, 3)); return el('section', 'shelf sh-' + x.id, el('div', 'h', el('h2', '', x.n), more), x.l ? el('p', 'note', x.l) : '', roll(el('div', 'row', ...x.pics.map(p => tile(p, k))))) }
// 上面还摆着「想多看哪些」那六堆的时候，这里只留两句话，不要摆两次
function covers() { if (!told()) return el('section', 'covers', el('p', 'end', '今天就这些。想再看看，', btn('去「看图」里挑', () => go('look', { tap: true }), 'alt'), '，或者', btn('一张一张翻', async () => (await import('./wall.js')).openDeck(), 'alt'), '。'))
  return el('section', 'covers', el('p', 'end', '今天就这些。想再看看，挑一堆：'), el('div', 'six', ...FAMS.map(f => { const s = STYLES.find(s => s.fam === f.id && !s.skip), p = smallFace(s), i = new Image(), b = btn('', () => showTag('%' + f.id)); i.loading = 'lazy'; i.alt = ''; if (p) i.src = at(p, 't'); b.append(i, el('span', '', f.n)); return b })), el('p', 'end', btn('或者一张一张翻', async () => (await import('./wall.js')).openDeck(), 'alt'))) }
// 新版第一次打开：画风、画法搬到哪里了，说一次
async function moved(tips) { if (!W.length && !store.st.sig.length) { store.small.set('moved', Date.now()); return } if (await store.small.get('moved')) return; const b = el('div', 'desk-tip', el('p', '', '画风、画法搬到「看图」里了。怎么画得更好，在「学画」。'), btn('知道了', () => { store.small.set('moved', Date.now()); b.remove() }, 'q')); tips.append(b) }
// 还没用过「照片」的人：画你自己的
const own3 = () => store.st.my.length ? '' : el('section', 'shelf own3', el('div', 'h', el('h2', '', '画你自己的')), el('p', 'note', '你的杯子、你的猫、外婆的椅子。拿一张照片，变成画得出来的线。'), (() => { const b = btn('', () => go('photo', { tap: true }), 'mug3-b'); b.append(mug3(), el('span', 'alt', '拿一张照片来')); return b })())
// ———— 想多看哪些：主人自己说了算。没说过的时候放上面，说过了就挪到最下面 ————
const told = () => Object.keys(store.st.want).length > 0 || W.length > 4 && V > 5
let wide_ = false          // 这一次打开，自己点开过「想多看哪些」
function wants() {
  const r = el('div', 'row wants'); for (const f of FAMS) { const t = '&' + f.id, s = STYLES.find(s => s.fam === f.id && !s.skip), b = btn('', async () => { const on = !(store.st.want[t] > 0); wide_ = true; await store.want(t, on); const y = scrollY; if (on && !W.length) delete T[mood]; fill(); scrollTo(0, y) }, 'wantb' + (store.st.want[t] > 0 ? ' on' : '')), i = new Image(), p = smallFace(s); i.loading = 'lazy'; i.alt = ''; if (p) i.src = at(p, 't'); b.append(i, el('b', '', f.n)); b.setAttribute('aria-pressed', store.st.want[t] > 0); r.append(b) }
  const box = el('section', 'shelf want-in'), all = () => box.replaceChildren(el('div', 'h', el('h2', '', '想多看哪些？')), el('p', 'note', '点一下，以后多给你看这一类。再点一下就取消。'), roll(r)), on = FAMS.filter(f => store.st.want['&' + f.id] > 0).map(f => f.n).join('、')
  if (told() && !wide_) box.append(el('div', 'h', el('h2', '', '想多看哪些？'), btn(on || '挑一挑', () => { wide_ = true; all() }, 'q'))); else all(); return box          // 说过了，只留一行：下面还有一样的六堆封面，不要摆两次
}
// 今天还没画的时候：上次画的那张，小小一张，放在标题旁边。点开就是它
function lastOne() { const t0 = new Date().setHours(0, 0, 0, 0), w = W.filter(w => w.drew).pop(); if (!w || W.some(w => w.at >= t0)) return ''; const b = btn('', async () => (await import('./mine.js')).openWork(w), 'last1'); b.append(mineOf(w)); b.setAttribute('aria-label', '上次画的'); return b }
// ———— 今天画过的：摆在最上面，小小一排 ————
function did() { const t0 = new Date().setHours(0, 0, 0, 0), T = W.filter(w => w.at >= t0); if (!T.length) return ''; return el('section', 'did', el('h2', '', '今天画了'), roll(el('div', 'row', ...T.map(w => { const b = btn('', async () => (await import('./mine.js')).openWork(w), 'work'), p = picOf(keyOf(w)); if (w.drew) b.append(mineOf(w)); else if (p) { const i = new Image(); i.className = 'soft'; i.src = at(p, 't'); i.alt = '画在本子里'; b.append(i, signed(signOf(p))) } else b.append(el('em', 'noimg', '画在本子里')); return b })))) }
// ———— 上次那一张，画完了吗 ————
async function ask(head) {
  let n = store.st.now, p = n && picOf(n.k), room = null; if (!p) { const o = await store.meta.get('open').catch(() => null); if (o?.key && !o.done) { const way = o.key.split('/')[0], item = o.key.slice(o.key.indexOf('/') + 1); p = picOf(keyOf({ way, item })); n = o; room = { way, item } } }          // 在第一版的房间里坐过、没说画好的，也问
  if (!p || !room && store.spent(n) < (n.opt?.d ? 2e4 : 25e3) && !store.half.get(n.k, n.w, store.hid(n.opt?.d)) || Date.now() - n.at < 4 * 6e4 && !(!room && store.half.get(n.k, n.w, store.hid(n.opt?.d))) || Date.now() - n.at > 9 * 864e5 || !head.isConnected || $('.ask', head)) return
  const drill = n.opt?.d, b = el('div', 'ask'), pic = new Image(), i = el('span', 'who-in', pic, signed(signOf(p))); pic.src = at(p, 't'); pic.alt = p.n; if (drill && !['pics', 'build'].includes(drill.ref?.t)) i.replaceChildren(); const d = !room && store.half.get(n.k, n.w, store.hid(drill)), go_on = btn('接着画', async () => { b.remove(); if (room) return enterRoom(room.way, room.item); (await import('./draw.js')).openDraw({ p, way: n.w, lv: n.lv, opt: n.opt || {}, n: n.n }) }), after = async id => { await works(); stale('mine'); (await import('./after.js')).openAfter(await store.get(id)) }, extra = { opt: { ...n.opt, d: drill?.id }, ...store.drillOf(drill) }, key = store.drillPic(drill, n.k, n.opt?.i)
  if (d) { i.style.position = 'relative'; b.append(i, el('p', '', '上次在屏幕上画的，还在。'), el('div', '', go_on, btn('画好了，留下来', async e => { const t = e.currentTarget; let id; try { const { inkOf } = await import('../shared/pen.js'); id = await store.finish({ pic: key, way: n.w, lv: n.lv, how: 'finger', ink: inkOf(d), extra }) } catch (x) { console.warn(x); t.textContent = '没存上，再按一次'; return } b.remove(); store.half.drop(n.k, n.w, store.hid(drill)); await after(id) }), btn('先放着', () => { b.remove(); store.sit(null) }, 'q'))); head.prepend(b); if (pic.isConnected) mineOn(pic, d); return }          // 屏幕上画过几笔的：问的不一样，别把那几笔弄丢
  b.append(i, el('p', '', drill ? `上次的「${drill.t}」，画了吗？` : '上次这张，画了吗？'), el('div', '', btn('画了', async e => { const t = e.currentTarget; let id; try { id = room ? await store.finishRoom((await import('../shared/all.js')).itemOf(room.way + '/' + room.item) || { way: room.way, id: room.item }) : await store.finish({ pic: key, way: n.w, lv: n.lv, extra }) } catch (x) { console.warn(x); t.textContent = '没记上，再按一次'; return } b.remove(); await after(id) }), go_on, btn('没有', () => { b.remove(); if (room) return store.meta.set('open', null); if (store.stayed(n)) store.aside(n, true); store.sit(null) }, 'q'))); head.prepend(b)
}
// iPhone 第一次在 Safari 里打开：先请主人放到桌面，不然以后画会分成两本
async function desk(head) {
  if (!IOS || APP || location.protocol !== 'https:' && !/[?&]desk/.test(location.search) || await store.meta.get('desk').catch(() => 1)) return
  const b = el('div', 'desk-tip', el('p', '', W.some(w => w.drew) ? 'Safari 一个星期没打开这里，可能会把你画的清掉。想留住：一，在「我的」里存一份；二，点「分享」，再点「添加到主屏幕」；三，从桌面打开，把那一份放回来。' : '想常常画，先把它放到桌面：点「分享」（没看到就先点「…」），再点「添加到主屏幕」。以后都从桌面打开，画才会一直在。'), btn('知道了', () => { store.meta.set('desk', Date.now()).catch(() => {}); b.remove() }, 'q')); head.append(b)
}
// 「怕画坏」：给他看全世界的人二十秒画的脚踏车、猫、长颈鹿。没有一张是对的，每一张都认得出来。「在外面」：不看图也能画
export const quick = (n, seed) => PICS.filter(p => /^now\/q-/.test(p.src)).sort((a, b) => hash(a.key + seed) - hash(b.key + seed)).slice(0, n)
function help() {
  if (mood === 'out') { const way = (n, f) => btn(n, f, 'alt'); return el('section', 'shelf aid', el('p', 'note', '在外面，也可以不看图，就画眼前的。'), el('div', 'acts', way('坐下来画一处', async () => (await import('./penmap.js')).openPen('travel')), window.EN ? '' : way('画眼前的东西', async () => (await import('./ways.js')).openWay('cup')), way('边听边画', async () => (await import('./penmap.js')).openPen('listen')))) }
  if (mood !== 'afraid') return ''; const L = quick(9, sug.dayseed()), k = L.map(p => p.key); return L.length < 4 ? '' : el('section', 'shelf aid', el('h2', '', '全世界的人，二十秒画的'), el('p', 'note', '画得都不像，可是都认得出来。'), roll(el('div', 'row', ...L.map(p => tile(p, k)))))
}
// 回到这里：换了一天、画好了一张，就重新摆；不然原样
export async function wake(full) { if (!root) return; if (day !== new Date().toDateString()) await load(); else await works(); if (full || W.length !== had || day !== new Date().toDateString()) fill(); else again2?.() }          // again2：在学画那边停了一样，再回来，「学一点」就是它
export async function morning() { mood = 'any'; await load(); fill(); scrollTo(0, 0) }
