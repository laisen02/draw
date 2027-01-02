// 画完以后：你的和原来的放在一起；下面几条路接着走。没有夸奖，没有分数。
import { el, btn, roll, signed, md, MOUSE } from './kit.js'
import { song } from './song.js'
import { PICS, SRC, picOf, at, signOf } from '../pics/index.js'
import { styleOf, picsOf, openStyle, mug3 } from './styles.js'
import { others as stylesFor, like as inStyle } from './restyle.js'
import { look, show, levels, LEVEL } from './paint.js'
import { waysFor, wayOf } from './verbs.js'
import { tile, mineOf } from './wall.js'
import { partner } from './easel.js'
import * as store from './store.js'
import { page, start, keyOf, closeAll, stale, go } from './app.js'
import { tries } from './mine.js'
import { cast } from './tale.js'
import { ask as askNow } from './grow.js'
import { track } from './plan.js'
import { kin } from './find.js'
import { duet, saveBtn } from './duet.js'

export function openAfter(w) {
  const p = picOf(keyOf(w)), root = el('div', 'after'), has = w.how !== 'none' && !!(w.hasThing || w.thing), both = has && p && !(w.extra?.learn && !w.extra.see), two = both ? duet(w, p) : el('div', 'two'); stale('mine'); const P = page(root, { name: 'afterp', back: '回去', right: [btn('今天到这里', () => closeAll(), 'end-now')] }); P.back.hidden = true          // 「回去」和「今天到这里」去的是同一个地方，留一个就好
 
  if (!both) { if (has) two.append(el('div', 'leaf', mineOf(w))); if (p) { const i = new Image(); i.src = at(p); i.alt = p.n; i.className = has ? 'was' : ''; const t = signOf(p), R = w.extra?.learn && !w.extra.see; if (!R) two.append(t ? el('div', 'held', i, signed(t)) : i); if (p.mine && p.url.p) { const o = new Image(); o.src = p.url.p; o.alt = '原来的照片'; o.className = 'orig'; two.append(o); two.classList.add('three') } } }          // 照着自己的照片画的：你的画、那张线、原来的照片，三样一起看
  root.append((t => el('h1', song(t), t))(has ? w.extra?.learn && !w.extra.see ? '收好了。' : '放在一起看看。' : '记下了，它在你的本子里。'), two, both ? el('div', 'acts keep1', saveBtn(w, p)) : '')
  if (!has) root.append(el('p', 'note', MOUSE ? '以后想补一张照片，去「我的」点它。' : '以后想补拍，去「我的」点它。'))
  import('./learn.js').then(M => { const x = M.waiting(); if (!x || !root.isConnected || w.extra?.learn === x.P.id + '/' + x.s.id + '/' + x.d.id) return; two.after(el('section', 'rel back2', el('div', 'acts', btn('接着画：' + x.d.n, () => { closeAll(); M.startDrill(x.P, x.s, x.d) }, 'main')))) }).catch(() => {})
  if (w.extra?.learn) { learned(w, root, two).catch(e => console.warn(e)); return P }
  if (!p) return P
  nextTime(w, root).catch(e => console.warn(e))
  const L = levels(p), lv = w.extra?.lv ?? 2, up = L.find(v => v > lv), did = w.way === 'pic' ? w.step : w.way
  if (up != null && w.way === 'pic') root.append(sec(up === 3 ? '同一张，再加上影子' : '同一张，再完整一点', way(p, ['copy', 'half', 'flip', 'one'].includes(did) ? did : 'copy', up, LEVEL[up])))
  const others = waysFor(p).filter(x => x.w.id !== did && !x.room).slice(0, 6); if (others.length) { const s = sec('同一张，换个画法', ...others.map(x => way(p, x.w.id))), t = signOf(p, others.some(x => x.w.id === 'mix') && partner(p)); if (t) s.append(signed(t)); root.append(s) }
  // 刚画完一张日漫的脸，想要的多半是另一张日漫的脸：同一种画风里，简单的、没看过的先来
  const ST = styleOf(p), more = ST ? picsOf(ST.id).filter(q => q && q.key !== p.key && q.d < 3 && !store.st.seen[q.key]?.n).sort((a, b) => a.d - b.d || (b.b || 0) - (a.b || 0)).slice(0, 7) : []; if (more.length > 2) { const s = sec('再来一张「' + ST.n + '」', ...more.map(q => tile(q, more.map(x => x.key)))); s.firstChild.append(btn('怎么画', () => openStyle(ST.id), 'q')); root.append(s) }
  const had = new Set(more.length > 2 ? more.map(q => q.key) : []), K = kin(p, PICS, SRC, 9, undefined, styleOf), like = [...K.same.slice(0, 4), ...K.like].filter(q => !had.has(q.key)).slice(0, 7); if (like.length) root.append(sec('像它的另一张', ...like.map(q => tile(q, like.map(x => x.key))))); if (p.mine) root.append(el('section', 'rel', btn('再变一张照片', () => { closeAll(); go('photo', { tap: true }) }, 'alt'))); else if (!store.st.my.length) root.append(el('section', 'rel own3', el('h2', '', '下一张，画你自己的'), mug3(), btn('拿一张照片来', () => { closeAll(); go('photo', { tap: true }) }, 'alt'))); if (has) tries(w).then(x => x && two.after(x)); if (document.querySelector('meta[name=book]')?.content || globalThis.__CLOUD) import('./account.js').then(m => m.nudge()).then(x => { if (x && root.isConnected) root.append(x) }).catch(() => {}); return P
}
// 画完最多问一句，三个小按钮，不按也行：问「下次要什么」，不问「画得怎样」。只在答案会改变明天的时候问（grow.js 的 ask）
async function nextTime(w, root) {
  const [W, asks] = await Promise.all([store.works(), store.small.get('asks', [])]), log = track({ works: W, sig: store.st.sig, asks, picOf, now: Date.now() }); if (!askNow({ log, mood: store.st.mood || 'any', min: w.extra?.mins || 10, asks }) || !root.isConnected) return; const a = { at: Date.now() }; asks.push(a); const save = () => store.small.set('asks', asks.slice(-200)); save()
  const box = el('section', 'rel next3', el('p', '', '下次想要：'), el('div', 'acts', ...[['容易一点', -1], ['这样就好', 0], ['难一点', 1]].map(([n, v]) => btn(n, () => { a.say = v; save(); box.replaceChildren(el('p', 'note', v ? '好，下次给你' + n + '的。' : '好，就照这样。')) })))); (root.querySelector('.keep1') || root.children[1])?.after(box)
}
// 盖起来画过的那一样：画得出来吗？答了，就知道隔多久再请它回来
function could(w, real = false) { const box = el('section', 'rel next3', el('p', '', real ? '不看，画得出来吗？' : '不看图，画得出来吗？'), el('div', 'acts', ...[['还不行', -1], ['差不多', 0], ['可以了', 1]].map(([n, v]) => btn(n, async e => { const t = e.currentTarget; try { await store.mark(w.id, { ok: v }) } catch (x) { console.warn(x); t.textContent = '没记上，再按一次'; return } w.extra.ok = v; stale('learn', 'mine'); box.replaceChildren(el('p', 'note', v < 0 ? '好，过几天再来一次。' : v ? '好，隔一阵子再请它回来。' : '好，过一阵子再来。')) })))); return box }
// 学画那边练完的：你在这一站画过的，再来一次、下一样。不摆「照着画」的那几排，两边不混在一起
// 他叫什么：用配方编出来的人，可以取个名字；取了，「我的」里就有他，以后可以再画一次
function naming(w, W) {
  const C = cast(W), box = el('section', 'rel naming'), i = el('input', 'name-in'), save = async n => { n = n.trim().slice(0, 8); if (!n) return; try { await store.whose(w.id, n) } catch (x) { console.warn(x); i.value = ''; i.placeholder = '没记上，再按一次'; return } w.extra.who = n; stale('mine'); box.replaceChildren(el('p', 'say', `记下了：${n}。`), el('p', 'note', '他在「我的」里。过一阵子再画他一次，放在一起看。')) }; i.placeholder = '他叫什么？'; i.maxLength = 8; i.enterKeyHint = 'done'; i.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) save(i.value) }
  box.append(el('h2', '', '这是谁？'), el('div', 'acts', i, btn('就叫这个', () => save(i.value))), C.size ? el('div', 'chips', ...[...C.keys()].slice(-6).map(n => btn('是' + n, () => save(n)))) : ''); return box
}
async function learned(w, root, two) {
  const W0 = await store.works(), who = w.extra.who; if (who) { const L = (cast(W0).get(who) || []).filter(x => x.drew); if (L.length > 1) two.after(sec(who + '，一次一次的', ...L.slice(-12).map(x => { const b = btn('', async () => (await import('./mine.js')).openWork(x), 'work' + (x.id === w.id ? ' on' : '')); b.append(mineOf(x), el('span', '', md(x.at))); return b }))) }
  const fr = w.extra.friend, FL = fr ? W0.filter(x => x.extra?.friend === fr && x.drew) : []; if (FL.length > 1) two.after(sec('每个月画一次：' + fr.replace(/^(free|who):/, ''), ...FL.slice(-12).map(x => { const b = btn('', async () => (await import('./mine.js')).openWork(x), 'work' + (x.id === w.id ? ' on' : '')); b.append(mineOf(x), el('span', '', new Date(x.at).toLocaleDateString('zh-CN', { month: 'long' }))); return b })))
  const { PATHS } = await import('../learn/index.js'), M = await import('./learn.js'), [a, b, c] = w.extra.learn.split('/'), P = PATHS.find(p => p.id === a), S = P?.parts.flatMap(x => x.st) || [], s = S.find(x => x.id === b); if (!s) return; const W = (await store.works()).filter(x => x.extra?.learn?.startsWith(a + '/' + b + '/') && x.drew), d = s.do.find(x => x.id === c), rest = s.do.filter(x => x !== d && !W0.some(q => q.extra?.learn === a + '/' + b + '/' + x.id)), full = W0.filter(q => q.extra?.learn?.startsWith(a + '/' + b + '/')).length >= Math.min(3, s.do.length) && c !== 'heart', nx = S[S.indexOf(s) + 1]
  if (w.extra.mem && w.extra.ok == null) two.after(could(w, d?.ref.t === 'none'))
  if (!who && w.drew !== false && w.how !== 'none' && (d?.ref.t === 'mix' || (typeof s.who === 'string' ? d && s.who.includes(d.id) : s.who))) two.after(naming(w, W0))
  if (W.length > 1) root.append(sec('你在这一站画过的', ...[...W].reverse().slice(0, 12).map(x => { const b = btn('', async () => (await import('./mine.js')).openWork(x), 'work' + (x.id === w.id ? ' on' : '')); b.append(mineOf(x), el('span', '', md(x.at))); return b })))
  if (w.how === 'photo' && ['face', 'turn', 'hair', 'eye'].includes(b) && !(full && [].concat(s.ok || []).some(t => t.includes('对着灯')))) two.after(el('p', 'note', '把这一页翻过来，对着灯看：哪里歪了，一眼就看得出。'))
  root.append(el('section', 'rel', ...(full ? [].concat(s.ok || []) : []).map((t, i) => el('p', 'note', (i ? '' : '这一站看的是：') + t)), el('div', 'acts', d && c !== 'heart' ? btn('再来一次', () => M.startDrill(P, s, d), 'main') : '', ...rest.slice(0, 2).map(x => btn(x.n, () => M.startDrill(P, s, x))), nx ? btn('下一站：' + nx.n, () => { closeAll(); M.openStation(P, nx) }) : '')))
}
const sec = (t, ...k) => { const r = roll(el('div', 'row', ...k)); return el('section', 'rel', el('h2', '', t), r) }
function way(p, id, lv = id === 'one' ? 1 : 2, name = '') { const c = el('canvas'), b = btn('', () => start(p, id, lv, id === 'mix' ? { with: partner(p)?.key } : {}), 'way'); b.append(c, el('span', '', name || wayOf(id).n)); requestAnimationFrame(async () => { const o = { lv }; if (id === 'mix') o.other = await look(partner(p), 'small'); if (id === 'restyle') { const s = stylesFor(p)[0]; o.other = s && await look(inStyle(s, p), 'small') } show(c, id, await look(p, lv === 2 ? 'small' : 'big'), o) }); return b }
