// 画风：看得到、有得选。一整页的画风；点一种进去：怎么一眼认出来、用圆珠笔怎么画、先画哪张、这种画风的全部图。
//   数据：pics/styles.js（由 tools/styles.py 从 content/pics/styles.json 和每一套的清单生成）
import { $, el, btn, svg, roll, signed, columns, jumper, CALM, retry, md } from './kit.js'
import { FAMS, STYLES, OF, FAMOUS, WORDS } from '../pics/styles.js'
import { PICS, picOf, at, signOf } from '../pics/index.js'
import { thingOf, famous, known } from './find.js'
import * as store from './store.js'
import { tile, mineOf } from './wall.js'
import { crop } from './how.js'
import { faces } from './people.js'
import { page, go, closeAll, backTo, stale, depth } from './app.js'
import { samples } from './restyle.js'
import { parts, chipOf, openMix } from './mix.js'
const id = new Map(STYLES.map(s => [s.id, s])), of = new Map(), by = new Map(); for (const s of STYLES) { const L = (OF[s.id] || '').split(' ').filter(picOf); by.set(s.id, L); for (const k of L) of.set(k, s) }
export const styleOf = p => p && of.get(p.key) || null, styleBy = i => id.get(i), picsOf = i => (by.get(i) || []).map(picOf), famOf = s => FAMS.find(f => f.id === s?.fam)
// 小得写不下作者名字的地方（一排小图、分类的封面）：换一张不用在旁边写名字的；一张都没有就不放图
export const smallFace = s => { const f = s && picOf(s.mini || s.face); return f && !signOf(f) ? f : s ? picsOf(s.id).find(p => p.d < 3 && !signOf(p)) || null : null }
const face = s => picOf(s.face) || picsOf(s.id)[0], small = p => { const i = new Image(); i.loading = 'lazy'; i.src = at(p, 't'); i.alt = ''; return retry(i) }          // 小图没拿到：不摆坏掉的图标，等网回来再要一次
// —— 同一样东西，几种画风：哪几样东西画风最多，就给哪几样挑
const THING = ['猫', '狗', '脸', '眼睛', '女人', '老人', '小孩', '马', '兔子', '鸟', '猫头鹰', '鱼', '树', '花', '房子', '船', '大象', '妖怪', '老鼠', '牛', '鸡', '狐狸', '猴子']
let across = null
export function mixOf(k) { return things().find(t => t.k === k) }
export function things() {
  if (across) return across; const M = new Map(); for (const p of PICS) { const t = thingOf(p), s = of.get(p.key); if (!t || !s) continue; if (!M.has(t.k)) M.set(t.k, new Map()); const g = M.get(t.k); if (!g.has(s.id)) g.set(s.id, []); g.get(s.id).push(p) }
  const good = p => (p.b ? .6 : 0) + (p.k ? .2 : 0) - p.d * .25 + (p.n.length < 7 ? .1 : 0)          // 挑单独一个、不太难的来代表
  return across = [...M].filter(([, g]) => g.size > 3).map(([k, g]) => ({ k, n: g.size, L: [...g].map(([s, L]) => ({ s: id.get(s), p: L.sort((a, b) => good(b) - good(a))[0], more: L })).sort((a, b) => FAMS.indexOf(famOf(a.s)) - FAMS.indexOf(famOf(b.s))) })).sort((a, b) => (THING.includes(b.k) - THING.includes(a.k)) * 4 + (b.n - a.n))
}
// 这张图里的东西，别的画风怎么画
export function cross(p) { const t = thingOf(p), s = styleOf(p), g = t && things().find(x => x.k === t.k); return g ? { thing: t.k, L: g.L.filter(x => x.s !== s) } : null }
export const styled = (x, list) => { const t = tile(x.p, list); $('.cap', t)?.remove(); t.append(el('small', '', x.s.n)); return t }          // 图下面写着画风的名字

// 同一个杯子，六种画风：一眼就懂画风是什么。照片那一页也用它
export const CUPS = [['manga', '日漫'], ['comic', '欧美漫画'], ['clean', '干净的线'], ['wood', '老版画'], ['cross', '交叉线'], ['stip', '只用点']]
//   shot：最前面加一对「彩色的动画图 → 变成的线」。那张线是这个网页自己变的，没有人动过（图：东北俊子，官方公开给大家用的）
// 照片 → 线 → 你画的：一眼看懂「照片」这一格做什么（照片：Henning Makholm，公有领域；蓝色那张是示意）
export function mug3() { const one = (src, n) => { const i = new Image(); i.src = 'photo/demo/' + src + '.webp'; i.alt = ''; retry(i); return el('figure', '', i, el('figcaption', '', n)) }, to = () => { const a = svg('M3 8c5 2.600 10 2.600 15-.4M14 4l4.400 3.600-3.400 4.600', '0 0 22 16'); return a }; const E = window.EN; return el('div', 'mug3', one('mug-photo', E ? 'Your photo' : '照片'), to(), one('mug-line', E ? 'The lines' : '线'), to(), one('mug-drawn', E ? 'Your drawing' : '你画的')) }          // 英文不能用字典里那几个字：「照片」也是下面那一格的名字
export function cups(shot = false) { const r = el('div', 'row cups' + (shot ? ' shot' : '')), one = (src, n) => { const d = el('div', 'cupone'), i = new Image(); i.src = 'photo/demo/' + src + '.webp'; i.alt = n; retry(i); d.append(i, el('small', '', n)); r.append(d) }; if (shot) { one('s-anime', '一张动画图'); one('s-animeline', '几秒后，变成线'); r.lastChild.classList.add('to') } one('photo', '一杯茶'); for (const [k, n] of CUPS) one('s-' + k, n); return roll(r) }
// 画画的人都知道、可是没有人告诉过你的几件事（出处在 docs/research/11 第四节）
const TIPS = [
  ['印出来的线，本来没有那么细', '漫画家画在很大的纸上，印书的时候才缩小。照着画，就放大来画，不要跟书上比谁的线细。'],
  ['画得久的人也会画歪', '他们先打草稿，桌上放着修正液。你一下笔就是圆珠笔，本来就比他们难。'],
  ['难有两种', '一种只是花时间：花纹、标本、一排排的短线。一种是歪一点就看得出来：好看的脸、丁丁那种干净的线。累的时候挑第一种。'],
  ['画得简单，不是偷懒', '脸越简单，看的人越容易觉得，那就是自己。'],
  ['画风要合手上的笔', '圆珠笔画出来的线，粗细差不多，最合火柴人、Q 版、白描、丁丁那一路。粗的线就多描一遍，大块的黑慢慢涂。靠颜色一层层堆出来的那种，它做不到。'],
  ['学他的画法，画你自己的东西', '画风谁都可以学，有版权的是那一张画、那一个角色。照着练的留在本子里。要发出去，先看画的人让不让，再写上是照着谁画的。'],
  ['不用选定一种', '从三个喜欢的人那里，各借一样。同一只猫画三次，就开始有你自己的样子了。'],
]
export const card = s => { const b = btn('', () => openStyle(s.id), 'verb'); b.append(small(face(s)), el('b', '', s.n), el('i', '', s.l), signed(signOf(face(s)))); return b }
// 四十几种一次摆出来太多：最上面先放十二种，一眼认得出、新手也画得动的（docs/research/19 第二节排的）
const EASY = ['shonen', 'chibi', 'cute', 'gag', 'strip', 'cartoon', 'stick', 'icons', 'ugly', 'oneline', 'fengzikai', 'picturebook']          // 怕歪的（少女漫画的脸、丁丁那种干净的线）不放这里：同一页最下面就写着它们难
export const gallery = r => open(r)
export function open(root) {
  const T = things().slice(0, 14), S = [], sec = (n, l, ...body) => { const s = el('section', 'group', el('h2', '', n), l ? el('p', 'note', l) : '', ...body); S.push([n, s]); return s }
  const box = el('div'), chips = el('div', 'chips'), pick = t => { for (const b of chips.children) { const on = b.dataset.k === t.k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) } const k = t.L.map(x => x.p.key); box.replaceChildren(roll(el('div', 'row same', ...t.L.map(x => styled(x, k))))) }
  { const L = EASY.map(styleBy).filter(Boolean); if (L.length > 5) sec('先从这些挑', '一眼认得出，新手也画得动。全部的在下面，一堆一堆分好了。', el('div', 'grid sty3 easy', ...L.map(card))) }
  const D = ['duo/gagboy', 'duo/hotboy'].map(picOf).filter(Boolean); if (D.length === 2) sec('同一个人，吓了一跳', '左边几笔就好笑，右边像要打起来。眉毛、眼睛、嘴，全都换了。这就是画风。', el('div', 'duo', ...D.map(p => styled({ p, s: styleOf(p) }, D.map(q => q.key)))))
  sec('同一杯茶，六种画风', '这几张是照片变的，不是手画的。你拍的，也能这样换。', cups(), el('div', 'acts', btn('拍一张，换换看', () => go('photo', { tap: true }), 'alt')))
  T.sort((a, b) => (b.k === '猫') - (a.k === '猫')); for (const t of T) { const b = btn(t.k, () => pick(t)); b.dataset.k = t.k; chips.append(b) }; if (T.length) { sec('同一样东西，换个画风', '', chips, box); pick(T[0]) }
  // 画风拆开来看：头、脸、线、影子、后面。看得懂这几样，见到喜欢的画就知道该学哪里
  const Q = parts(), box2 = el('div'), chips2 = el('div', 'chips'), pick2 = x => { for (const b of chips2.children) { const on = b.dataset.k === x.n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) } box2.replaceChildren(el('p', 'note', x.l + '。'), roll(el('div', 'row bits', ...x.L.map(b => chipOf(b, () => openStyle(b.s.id)))))) }
  if (Q.length > 2) { for (const x of Q) { const b = btn(x.n, () => pick2(x)); b.dataset.k = x.n; chips2.append(b) }; sec('画风，就看这几样', '', chips2, box2, el('div', 'acts', btn('各挑一样，拼成自己的', () => openMix(), 'alt'))); pick2(Q[0]) }
  const skip = S.length; for (const f of FAMS) { const L = STYLES.filter(s => s.fam === f.id); if (L.length) sec(f.n, f.l, el('div', 'grid sty3', ...L.map(card))) }
  const own = el('section', 'group', el('h2', '', '你喜欢的那部漫画，不在这里？'), el('p', 'note', '有版权的，不能放进来给大家看。可是你自己能画：截一张图，从「照片」放进来，它就变成线，多半的画法都能用。别人看不到。'), el('div', 'acts', btn('放一张截图进来', () => go('photo', { tap: true }), 'main')))
  sec('知道了，会轻松一点', '', el('dl', 'tips', ...TIPS.map(([t, d]) => el('div', '', el('dt', '', t), el('dd', '', d)))))
  sec('画的人', '喜欢谁的线，就一直看他的。', faces())
  const jump = jumper(S.slice(skip))
  const L = S.map(x => x[1]); L.splice(L.length - 2, 0, own); root.append(el('h1', '', '画风'), el('p', 'lead', '同一只猫，换个画风，就是另一只猫。挑一种喜欢的，看它怎么画。'), jump, ...L)
}
export const again = () => scrollTo({ top: 0, behavior: CALM ? 'auto' : 'smooth' })

// 「出名的有」：认得的名字可以点，点了就去墙上，说清楚能不能放、怎么认、先画什么
const nameIn = w => { const n = w.replace(/（[^）]*）/g, '').replace(/^[^《]*(《[^》]+》).*$/, '$1').replace(/[《》]/g, '').trim(), ok = famous(n, FAMOUS) || known(n, WORDS.have) || known(n, WORDS.none); return ok ? btn(w, async () => { closeAll(); (await import('./wall.js')).showTag('@' + n) }, 'alt') : w }
export function openStyle(i) {
  const s = id.get(i); if (!s || backTo('stylep', x => x?.id === i)) return; const L = [...picsOf(i)].sort((a, b) => a.d - b.d || a.m - b.m), k = L.map(p => p.key)
  const lead = [...new Set([face(s), ...s.spot.map(x => picOf(x.k)), picOf(s.first?.k), ...L.filter(p => p.b), ...L])].filter(Boolean).slice(0, 6), top = roll(el('div', 'row big', ...lead.map(p => tile(p, k))))          // 最上面一排：封面、「一眼就认得出」用到的那几张、第一张，最能代表这种画风
  const spot = el('ul', 'spot', ...s.spot.map(x => { const o = typeof x === 'string' ? { say: x } : x, li = el('li'); if (o.k && picOf(o.k)) li.append(crop(o)); li.append(el('span', '', o.say, o.k ? signed(signOf(picOf(o.k))) : '')); return li }))
  const pen = el('ol', 'pens', ...s.pen.map(t => el('li', '', t))), f = s.first && picOf(s.first.k), first = f && el('section', 'rel first', el('h2', '', '第一张，先画它'), (() => { const t = tile(f, k), c = s.first.w && { x: s.first.x, y: s.first.y, w: s.first.w, h: s.first.h }; $('.cap', t)?.remove(); t.append(el('span', '', s.first.say || f.n)); t.onclick = async () => (await import('./pic.js')).openPic(f.key, c ? { way: 'piece', opt: { cut: c, moved: true, tip: s.first.say, guide: s.id } } : { way: 'copy', opt: { guide: s.id } }); return t })())
  const swap = el('section', 'rel', el('h2', '', '拿别的图，也画成这样'), el('p', 'note', '左右滑，换一张来画。你自己的照片也行。'), el('div', 'acts', btn('试一张', async () => { const B = samples(s), m = await import('./pic.js'); if (B.length && root.isConnected) m.openPic(B[0].key, { way: 'restyle', opt: { style: s.id }, list: B.map(p => p.key) }) }, 'main'), btn('用我的照片', () => { closeAll(); go('photo', { tap: true }) })))
  // 从简单的开始往上走：一笔几笔的、再多一点的、要慢慢画的。画过的旁边有一个蓝点
  const G = [['先画这些', L.filter(p => p.d === 1)], ['再来', L.filter(p => p.d === 2)], ['慢慢画', L.filter(p => p.d > 2)]].filter(x => x[1].length), box = el('div', 'ladder', ...G.map(([n, P]) => el('div', '', G.length > 1 ? el('h3', '', n) : '', columns(P, p => tile(p, k), 24)))), own = el('div')
  store.works().then(W => { const M = W.filter(w => k.includes(w.item)); for (const w of M) box.querySelectorAll(`[data-k="${w.item}"]`).forEach(t => t.classList.add('done')); if (M.some(w => w.drew)) own.append(el('section', 'rel', el('h2', '', '你画过的'), roll(el('div', 'row', ...M.filter(w => w.drew).reverse().slice(0, 20).map(w => { const b = btn('', async () => (await import('./mine.js')).openWork(w), 'work'); b.append(mineOf(w), el('span', '', md(w.at))); return b }))))) }).catch(() => {})
  const who = s.who?.length ? el('section', 'rel', el('h2', '', '出名的有'), el('p', 'who-l', ...s.who.flatMap((w, i) => i ? ['、', nameIn(w)] : [nameIn(w)])), el('p', 'note', '看到喜欢的，截一张放进来，就能照着画。别人看不到。'), ...(s.see || []).map(x => { const a = el('a', '', x.n + '　↗'); a.href = x.u; a.target = '_blank'; a.rel = 'noopener noreferrer'; return el('p', 'see-l', a) }), el('div', 'acts', btn('放一张截图进来', () => { closeAll(); go('photo', { tap: true }) }))) : ''
  const kin = s.kin?.length ? el('section', 'rel', el('h2', '', '它从哪里来'), ...s.kin.map(k => { const o = k.s && id.get(k.s); return el('p', 'kin', k.say, o ? btn('看「' + o.n + '」', () => openStyle(o.id), 'alt') : '') })) : ''
  const root = el('div', 'way1 stylep-in', el('h1', '', s.n), el('p', 'say', s.l), top, own, el('div', 'two-col', el('section', 'rel', el('h2', '', '一眼就认得出'), spot), el('section', 'rel', el('h2', '', '用一支圆珠笔，这样画'), pen, first || '')), swap || '', el('section', 'rel', el('h2', '', '这种画风的图'), box), kin, who); const tag = '%' + i, face_ = on => { keepB.textContent = on ? '留着了' : '先留着'; keepB.classList.toggle('on', on); keepB.setAttribute('aria-pressed', on) }, keepB = btn('', () => { face_(store.keep(tag)); stale('mine') }, 'keep'); face_(store.isKept(tag)); page(root, { name: 'stylep', title: el('span', 'name', famOf(s)?.n || ''), right: [keepB], state: () => ({ id: i }), swap: depth('stylep') > 2 })          // 从一种点到另一种：按「回去」一层一层退；叠了三层以后，就在同一页里换
}
