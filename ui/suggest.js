// 建议哪一张、墙怎么排。纯计算，不碰屏幕，也不碰存储，好测试。
import { OF, STYLES } from '../pics/styles.js'
import { waysFor, minutes } from './verbs.js'
import { rnd, hash } from './kit.js'
import { THINGS, has, thingOf, whoOf } from './find.js'
import { SRC } from '../pics/index.js'
import { HOW } from '../pics/how.js'
const DAY = 864e5
// ———— 主人喜欢什么：画完的最重，留下的也重，点开很轻，翻走的扣一点。过了一个半月，分量减半 ————
const WEIGHT = { done: 3, keep: 1.8, like: 1.3, start: 1, open: .3, skip: -.45 }
// 一张图身上的标签：画什么、什么感觉、多难；还有是什么东西（@猫）、谁画的（#塔文拉特）、哪种画风（%shonen）
const STY = new Map(Object.entries(OF).flatMap(([s, L]) => L.split(' ').map(k => [k, s])))          // 哪张图是哪种画风
const FAMOF = new Map(STYLES.map(s => [s.id, s.fam])), FACE = new Set(STYLES.map(s => s.face))          // FACE：每种画风当封面的那一张，最认得出来
const memo = new WeakMap(), tagsOf = p => { let t = memo.get(p); if (!t) { const x = thingOf(p); memo.set(p, t = [...p.t, ...p.f, 'd' + p.d, ...(x ? ['@' + x.k] : []), ...(p.mine ? [] : ['#' + whoOf(p, SRC)]), ...(STY.has(p.key) ? ['%' + STY.get(p.key), '&' + FAMOF.get(STY.get(p.key))] : [])]) } return t }
export function taste(sig, picOf, pics, now = Date.now(), nots = {}, want = {}) {          // want：主人自己说想多看的（'&jp' 日漫）
  const T = {}, W = {}, F = {}; let plus = 0; for (const p of pics) for (const t of tagsOf(p)) F[t] = (F[t] || 0) + 1 / pics.length
  for (const s of sig) { if (s.k?.[0] === '%') { if (s.t === 'keep') { const v = 4 * .5 ** ((now - s.at) / (90 * DAY)); T[s.k] = (T[s.k] || 0) + v; plus += v * .5 } continue }          // 留着一种画风（%shonen）
    const p = picOf(s.k), v = (WEIGHT[s.t] || 0) * (s.from === 'today' ? .34 : s.from === 'learn' ? 0 : 1) * .5 ** ((now - s.at) / (45 * DAY)); if (!p || !v) continue; if (v > 0) plus += v; for (const t of tagsOf(p)) T[t] = (T[t] || 0) + v; if (s.w && v > 0) W[s.w] = (W[s.w] || 0) + v }
  const lift = {}; for (const t in F) lift[t] = now - (nots[t] || 0) < 90 * DAY ? 0 : ((T[t] || 0) - plus * F[t]) / (plus * F[t] + 3)          // 墙上本来就多的，不算喜欢
  for (const t in want) if (want[t] > 0) lift[t] = Math.max(0, lift[t] || 0) + .8
  return { lift, W, plus, want: new Set(Object.keys(want).filter(t => want[t] > 0)), touched: new Set(Object.keys(T).filter(t => T[t] > 0)) }
}
export const likesOf = (p, L) => likes(p, L)
const soft = v => v > 0 ? Math.log2(1 + v) : Math.max(-1, v)          // 喜欢得越多加得越慢，可是不封顶。以前封在 1.6：画到第十四天就不会再更像主人了（docs/research/26）
const likes = (p, L) => { let s = 0, n = 0, own = 0; const cap = t => soft(L.lift[t] || 0); for (const t of tagsOf(p)) if (t[0] === '@') own += Math.max(0, cap(t)) * .3; else if (t[0] === '#') own += Math.max(0, cap(t)) * .3; else if (t[0] === '%') own += Math.max(0, cap(t)) * .4; else if (t[0] === '&') own += Math.max(-.5, cap(t)) * .5; else if (!/^d\d/.test(t)) { s += cap(t); n++ } return (n ? s / n : 0) + own + (L.lift['d' + p.d] || 0) * .3 }

// ———— 墙的顺序：从没露过面的先出来，见过的要两三个星期才慢慢回来（喜欢的早一点） ————
// 每三张里至少一张是没见过的；认识主人以后，每五张里还有一张和平常喜欢的不一样；挨着的几张不要一个样。用 tools/test/ui/days.mjs 模拟过一个月
export function order({ pics, L, seen = {}, drawn = new Set(), seed = 1, now = Date.now() }) {
  const r = rnd(seed), K = pics.map(p => likes(p, L)), low = [...K].sort((a, b) => a - b)[K.length * .4 | 0], S = pics.map((p, i) => { const s = seen[p.key], ago = s ? Math.max(0, now - s.at) / DAY : 0; return { p, k: K[i], fresh: !s, rest: !s || ago >= 7, v: K[i] * 2.4 + r() * 1.2 + (s ? -1.7 * Math.exp(-ago / 14) - Math.min(.5, s.n * .05) : .3) - (drawn.has(p.key) ? 1 : 0) } }).sort((a, b) => b.v - a.v)
  const F = S.filter(x => x.fresh), O = L.plus > 4 ? F.filter(x => x.k <= low) : [], out = [], from = Q => {
    const near = out.slice(-6); let best = null, bs = -1e9, n = 0
    let at = Q.from || 0; while (at < Q.length && Q[at].used) at++; Q.from = at          // 前面用过的不用再看一遍
    for (; at < Q.length; at++) { const x = Q[at]; if (x.used) continue; if (++n > 46) break; const { p } = x; let s = x.v; near.forEach((q, j) => { const w = (j + 1) / near.length; if (q.set === p.set) s -= .28 * w; if (q.src === p.src) s -= .12 * w; if (q.t[0] === p.t[0]) s -= .42 * w; if (q.f[0] === p.f[0]) s -= .2 * w; if (Math.abs(q.w / q.h - p.w / p.h) < .1) s -= .06 }); if (s > bs) { bs = s; best = x } } return best
  }
  // 前四屏：几堆画风轮着来（日漫、美漫、绘本、东方……），不然人数少的一堆会淹在老书插图里。常挑哪一堆，那一堆就多来几次
  const G = new Map(), fam = p => FAMOF.get(STY.get(p.key)) || '', cnt = {}; for (const x of S) { const f = fam(x.p); if (!G.has(f)) G.set(f, { rest: [], fresh: [], w: 1 + 1.6 * Math.max(0, ...STYLES.filter(s => s.fam === f).map(s => soft(L.lift['%' + s.id] || 0)), soft(L.lift['&' + f] || 0)) }); const g = G.get(f); if (x.rest) g.rest.push(x); if (x.fresh) g.fresh.push(x) }
  for (const g of G.values()) g.w *= Math.max(.3, Math.min(1, g.fresh.length / 40))          // 没见过的不多了的那一堆，少来几次，不要一直重复
  const turn = fresh => { const T = [...G].map(([f, g]) => [((cnt[f] || 0) + .35 + r() * .5) / g.w, f, fresh ? g.fresh : g.rest]).sort((a, b) => a[0] - b[0]); for (const [, f, Q] of T) { const x = from(Q); if (x) { cnt[f] = (cnt[f] || 0) + 1; return x } } return null }
  const R = S.filter(x => x.rest)          // 前三屏只放一个星期没见过的：全部看过一遍以后，也不会每天打开都是昨天那几张
  // 第一次来的人：最前面两张一定是一张日漫的脸、一张欧美漫画的人，一眼就知道这里有漫画
  if (Object.keys(seen).length < 6) for (const f of ['jp', 'west']) { const x = S.find(x => !x.used && fam(x.p) === f && FACE.has(x.p.key) && x.p.d < 3) || S.find(x => !x.used && fam(x.p) === f && x.p.d < 3 && x.p.t.some(t => t === '人' || t === '脸')); if (x) { x.used = true; out.push(x.p); cnt[f] = 1 } }
  while (out.length < S.length) { const i = out.length; if (i > 420) { for (const x of S) if (!x.used) out.push(x.p); break }          // 前四百多张细细地排，再后面的照分数放就好（很少有人滑到那里；手机上快很多）
    const x = i < 48 && G.size > 3 && (L.plus < 9 || i % 2 === 0) && turn(i % 3 !== 0) || i % 5 === 4 && from(O) || i % 3 === 1 && from(F) || i < 36 && from(R) || from(S); x.used = true; out.push(x.p) }
  return out
}

// ———— 什么状况，画什么 ————
const MOOD = {
  any: { w: { straight: .55, dots: .5, crowd: .65, shade: .55, steps: 1.15, copy: .85, half: .9, flip: .7, one: .75, fill: .75, mix: .7, add: .7, peek: .6, blind: .6, dark: .6, slow: .6, missing: 1, piece: .6, fast: .5, talk: .8, dash: .65, mood: .75, four: .55 }, m: [2, 15] },
  // y：这种状况，哪几种画风更合适
  tired: { w: { steps: 1, dark: .9, slow: 1, one: 1, copy: .6 }, d: 1, m: [2, 6], y: ['stick', 'cute', 'oneline', 'ryakuga', 'icons'] },
  numb: { w: { fill: 1.4, dark: 1, dots: 1.1, copy: .25 }, m: [3, 25], t: ['花纹'], f: ['花', '黑', '圆'], y: ['zentangle', 'crest', 'fillup'] },
  upset: { w: { dark: 1.2, slow: 1, fast: 1, dash: 1.1, fill: .6, dots: .7 }, m: [2, 15], f: ['黑', '怪', '安静'], y: ['bw', 'scratchy', 'horror', 'beasts'] },
  afraid: { w: { steps: 1.5, half: 1.05, flip: 1, slow: .7, straight: .9, crowd: .8, blind: .8 }, d: 1, m: [2, 12], y: ['stick', 'chibi', 'cute', 'ugly', 'icons', 'drawbook'] },
  itch: { w: { mix: 1.2, add: 1.1, missing: 1.2, talk: 1.2, mood: 1.2, four: 1.2, dash: 1, crowd: .7, peek: .5, blind: 1.1 }, m: [2, 20], f: ['好笑', '怪'], y: ['gag', 'rubber', 'ugly', 'yokai', 'strip', 'gagone'] },
  out: { w: { one: 1.2, peek: 1, fast: 1, steps: .6, blind: .6 }, d: 1, m: [2, 6], y: ['sketch', 'urban', 'oneline', 'stick'] },
  long: { w: { copy: 1.4, piece: 1, fill: .8, half: .4 }, m: [20, 90], f: ['密', '安静'], y: ['seinen', 'shonen', 'shojo', 'alice', 'lianhuan', 'specimen', 'picturebook', 'tattoo', 'patent', 'hero'] },
}
export const FIRST = { any: ['manga/foxnap', 'copy'], afraid: ['lutz/teacup', 'steps'], numb: ['old/elephantback', 'fill'], itch: ['comic/king2', 'talk'], upset: ['comic/cape-fly', 'copy'], tired: ['now/o-longneck', 'copy'], out: ['old/greyhound', 'one'], long: ['book/p-garden', 'copy'] }          // 第一次来：每种状况都先请一张挑好的
export function pick({ mood = 'any', pics, L, seen = {}, works = [], avoid = [], seed = 1, now = Date.now(), first = false, only = '' }) {          // only：主人自己点过一种画法，换一张也还是它
  const M = only ? { ...(MOOD[mood] || MOOD.any), w: { [only]: 1 }, m: mood === 'any' ? [1, 99] : MOOD[mood].m } : MOOD[mood] || MOOD.any, r = rnd(seed), h = new Date(now).getHours(), late = h >= 22 || h < 5, f = FIRST[mood]; if (first && f && !avoid.includes(f[0])) { const p = pics.find(p => p.key === f[0]); if (p) return { p, way: f[1] } }
  const drawn = new Map(works.map(w => [w.item, w.at])), last = works.slice(-3).map(w => w.way === 'pic' ? w.step : w.way), max = late && mood !== 'long' && !only ? Math.min(M.m[1], 8) : M.m[1], C = {}
  // 首页请出来过的（g），一个半月里不再请；真的一张都不剩了才放宽
  for (const again of [false, true]) { if (Object.keys(C).length) break; for (const p of pics) {
    if (!again && now - (seen[p.key]?.g || 0) < 45 * DAY || avoid.includes(p.key) || now - (drawn.get(p.key) || 0) < 60 * DAY || (M.d && p.d > M.d) || (mood === 'any' && p.d > 2)) continue
    const base = likes(p, L) * .8 + (M.t?.some(t => p.t.includes(t)) ? .5 : 0) + (M.f?.some(t => p.f.includes(t)) ? .4 : 0) + (M.y?.includes(STY.get(p.key)) ? .4 : 0) + r() * .9 - (seen[p.key] ? .8 * Math.exp(-Math.max(0, now - seen[p.key].at) / DAY / 18) : -.15)          // 最近见过的歇一歇
    for (const { w, s } of waysFor(p)) { if (!M.w[w.id]) continue; const m = minutes(w.id, p); if (m >= (w.id === 'piece' ? Math.min(6, M.m[0]) : M.m[0]) && m <= max) (C[w.id] ||= []).push({ p, way: w.id, v: base + s }) }
  } }
  // 先定画法（轮着来，最近画过的歇一歇），再挑最合适的那张图
  const W = Object.keys(C).map(id => [id, M.w[id] ** 2 * (1 + Math.min(.6, (L.W[id] || 0) * .08)) * .35 ** last.filter(x => x === id).length * Math.min(1, .3 + C[id].length / 12)]), all = W.reduce((s, x) => s + x[1], 0); if (!all) return null
  let q = r() * all, way = W[0][0]; for (const [id, v] of W) { way = id; if ((q -= v) <= 0) break } const T = C[way].sort((a, b) => b.v - a.v); return T[Math.min(T.length - 1, r() * 4 | 0)]
}

// ———— 墙里夹着的几条 ————
const SAME = { 帽子: '都戴着帽子', 伞: '都有一把伞', 女人: '都是女人', 老人: '都是上了年纪的人', 小孩: '都是小孩', 妖怪: '都是妖怪' }
export function sames(pics) {                 // 同一样东西，几个人画：至少三个不同的人（同一个人的两本书，算一个人）
  const by = new Map(), add = (x, p) => { if (!by.has(x)) by.set(x, new Map()); const g = by.get(x), w = whoOf(p, SRC); if (!g.has(w)) g.set(w, []); g.get(w).push(p) }, loose = THINGS.filter(x => x.k === '帽子' || x.k === '伞')
  for (const p of pics) { const x = thingOf(p); if (x) add(x, p); for (const y of loose) if (y !== x && has(y, p.n)) add(y, p) }
  return [...by].filter(([, g]) => g.size >= 3).map(([x, g]) => ({ kind: 'same', id: 'same:' + x.k, title: (SAME[x.k] || '同样是' + x.k) + '，几个人画', groups: [...g.values()] }))
}
// 「都是卢茨画的」「都是《滑稽梦》里的」「都是东北俊子」。漫画里的角色不是画的人；一本书里的，说书；外文名字前后空一格
const ROLE = /^(Unity 酱|东北俊子|初音未来|镜音铃|镜音连)$/, NOBODY = /^没有署名/
export const by_ = who => { if (ROLE.test(who) || /插图$|图案$/.test(who)) return who; if (NOBODY.test(who)) return '没有署名的'; if (who === '画专利图的人') return '专利图'; const b = who.match(/^(《[^》]+》)(的画家|的画工)?$/) || who.match(/^(.+书)里的画家$/); if (b) return b[1] + '里的'; if (/公司$/.test(who)) return who + '书里的'; if (/编$/.test(who)) return who + '的书里的'; return (/^[A-Za-z]/.test(who) ? ' ' : '') + who + (/[A-Za-z0-9.]$/.test(who) ? ' ' : '') + '画的' }
export const single = who => /画的$/.test(by_(who)) && !/纹身师|全世界|老师|学生|工人|画工|画专利图/.test(who)          // 真的是一个人（「你好像喜欢谁画的」只说得出一个人）
export const mates = who => NOBODY.test(who) ? '' : '也是' + by_(who)          // 没有署名的，不知道是不是同一个人：不说
export function strips({ pics, books = [], works = [], picOf, kept = [], seed = 1, L, now = Date.now() }) {
  const r = rnd(seed ^ 77), any = a => a[r() * a.length | 0], mix = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[b[i], b[j]] = [b[j], b[i]] } return b }
  const S = mix(sames(pics)).map(s => ({ ...s, pics: mix(s.groups).slice(0, 6).map(any) })), one = mix(pics.filter(p => p.b && p.k && p.d < 3)), st = mix(pics.filter(p => p.s >= 4)), cnt = {}; for (const p of pics) cnt[p.src] = (cnt[p.src] || 0) + 1
  const B = mix(books.filter(b => cnt[b.key] >= 6 && !NOBODY.test(b.who))).map(b => ({ kind: 'book', id: 'book:' + b.key, title: `都是${by_(b.who)}${/\d/.test(b.when || '') ? '，' + b.when : ''}`, book: b, pics: mix(pics.filter(p => p.src === b.key)).slice(0, 6) }))
  const W = one.map(p => ({ kind: 'ways', id: 'ways:' + p.key, title: `「${p.n}」，换着画`, p })), T = st.map(p => ({ kind: 'steps', id: 'steps:' + p.key, title: `「${p.n}」，从一笔开始`, p })), X = one.slice(0, 40).map((p, i) => ({ kind: 'mix', id: 'mix:' + p.key, title: '两个不认识的，画在一起', p, q: one[(i * 7 + 13) % one.length] })).filter(x => x.p !== x.q)
  const D = mix(works.filter(w => w.way === 'pic' && w.drew && picOf(w.item)?.k && (w.extra?.lv ?? 2) < 2)).map(w => ({ kind: 'deep', id: 'deep:' + w.id, title: '你画过它的简单版，这是完整的', w, p: picOf(w.item) }))
  const last = works[works.length - 1], lp = last && now - last.at > 6 * 36e5 && now - last.at < 5 * DAY && picOf(last.item), A = lp && lp.b ? [{ kind: 'ways', id: 'again:' + last.id, title: `上次画了「${lp.n}」，今天换个画法`, p: lp, not: works.filter(w => w.item === last.item).map(w => w.step) }] : []          // 第二天接着昨天的
  // 两张里挑一张：同一样东西，两个人画的，更喜欢谁的线？点一下就好
  const U = mix(sames(pics)).filter(s => !SAME[s.id.slice(5)] && !/玩具|蔬菜|水果|小丑|汽车|飞机|灯$|叶子|瓶子/.test(s.id)).map(s => { const G = mix(s.groups).slice(0, 2).map(any); return { kind: 'duel', id: 'duel:' + s.id + r(), title: s.title.replace('，几个人画', '，更喜欢哪一张的线？'), pics: G } }).filter(s => Math.abs(s.pics[0].d - s.pics[1].d) < 2)
  const V = mix(HOW.filter(h => h.items.length > 3)).map(h => ({ kind: 'how', id: 'how:' + h.id, title: h.n + '，几个人的画法', h, items: mix(h.items).slice(0, 6) }))
  const out = [], q = [A, W, S, V, U, T, [{ kind: 'deck', id: 'deck' }], B, X, D, S, W, [{ kind: 'photo', id: 'photo' }], T, S, B, X, W, globalThis.window?.EN ? [] : [{ kind: 'road', id: 'road' }]]; const used = new Set()
  for (let n = 0; n < 4; n++) for (const l of q) { const x = l.find(x => !used.has(x.id)); if (x) { used.add(x.id); out.push(x) } } return out
}
export const dayseed = (d = new Date()) => hash([d.getFullYear(), d.getMonth(), d.getDate()].join('-'))
// 「我好像喜欢」：看得出来才说，说不准就不说。返回 [{ tag, pics }]
export function guess({ sig, L, pics, picOf }) {
  if (L.plus < 9) return []; const mine = [...new Set(sig.filter(s => ['done', 'keep', 'start'].includes(s.t)).reverse().map(s => s.k))].map(picOf).filter(Boolean)
  // 能说「猫」就不说「动物」：说得越准越好。随便挑也会碰巧凑出几张，所以算一算「碰巧有这么多」的机会：小到几乎不可能，才说
  const share = {}, n = mine.length; for (const p of pics) for (const t of tagsOf(p)) share[t] = (share[t] || 0) + 1 / pics.length
  const luck = (k, q) => { let c = Math.pow(1 - q, n), s = 0; for (let i = 0; i <= n; i++) { if (i >= k) s += c; c *= (n - i) / (i + 1) * q / (1 - q) } return s }
  const G = Object.entries(L.lift).filter(([t, v]) => !/^d\d/.test(t) && v > .3 && !(t[0] === '#' && !single(t.slice(1)))).map(([t]) => { const P = mine.filter(p => tagsOf(p).includes(t)); return { tag: t, pics: P, v: luck(P.length, Math.min(.9, share[t] || .001)) * (t[0] === '@' ? .02 : 1), sure: luck(P.length, Math.min(.9, share[t] || .001)) < (/^[@#%]/.test(t) ? 3e-4 : 1e-3) } }).filter(g => g.sure && g.pics.length >= 3).sort((a, b) => a.v - b.v), out = []
  for (const g of G) { if (out.length > 1) break; if (out.some(o => g.pics.filter(p => o.pics.includes(p)).length > g.pics.length * .6)) continue; out.push(g) } return out.map(g => ({ tag: g.tag, pics: g.pics.slice(0, 7) }))
}
