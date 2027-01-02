// 学画：怎么画得更好。和「看图」分开：那边是喜欢就照着画，这边是一站一站学。
//   几条路（画日漫、画身边的东西、摆小人、这支笔），加上「按东西查」。名字和介绍页那几扇门一样。没有关卡，哪一站都点得开；只在旁边说「你在这里」。
import { $, el, btn, roll, signed, mem, md, solo, hash } from './kit.js'
import { PICS, picOf, at, signOf } from '../pics/index.js'
import { PATHS } from '../learn/index.js'
import { FIG } from '../learn/fig.js'
import { swipe, slide } from './swipe.js'
import { mineOf } from './wall.js'
import * as store from './store.js'
import { page, go } from './app.js'
import { roughly } from './verbs.js'
import { nth, cast } from './tale.js'
import { learn as nextUp, box, daysBetween } from './grow.js'
import { ago } from './plan.js'
const TABS = () => [...PATHS.filter(p => p.parts.some(x => x.st.length)).map(p => [p.id, p.n]), ['doll', '摆小人'], ['pen', '这支笔'], ['find', '按东西查']]
let root, bar, view, cur = '', W = []
export async function open(r) { root = r; W = await store.works().catch(() => []); cur = mem('learn') || (window.EN && TABS().some(t => t[0] === 'real') ? 'real' : TABS()[0][0]); if (!TABS().some(t => t[0] === cur)) cur = TABS()[0][0]; bar = el('div', 'chips learn-bar'); view = el('div', 'learn-view'); for (const [id, n] of TABS()) { const b = btn(n, () => { const L = TABS().map(t => t[0]), d = Math.sign(L.indexOf(id) - L.indexOf(cur)); cur = id; slide(view, d, put) }); b.dataset.id = id; bar.append(b) } root.replaceChildren(el('div', 'jump', bar), view); swipe(view, { can: d => !!beside(d), name: d => beside(d)?.[1] || '', go: d => { cur = beside(d)[0]; put() } }); put() }
const beside = d => { const L = TABS(); return L[L.findIndex(t => t[0] === cur) + d] }
export function showTab(t) { cur = t; put() }
export const aim = t => { t = t === 'pose' ? 'doll' : t; if (!TABS().some(x => x[0] === t)) return; mem('learn', t); if (root) { cur = t; put() } }          // 还没打开以前就说好开哪一格（网址里的 ?go=learn&t=…）
let slept = false          // 离开这一格，小人的显存还回去；回来再请他来
export const rest = () => { if (cur === 'doll') { slept = true; import('./doll.js').then(m => m.letGo()) } }
export const wake = async full => { const n = W.length, again = slept && cur === 'doll'; slept = false; W = await store.works().catch(() => []); if (root && (full || again || W.length !== n || stops !== store.lessons() && !/doll|pen|find/.test(cur))) { const y = scrollY; put(); scrollTo(0, y) } }
let was = '', stops = ''          // stops：这条路摆出来的时候，停着哪几样
function put() { stops = store.lessons(); if (was === 'doll' && cur !== 'doll') import('./doll.js').then(m => m.letGo()); was = cur; mem('learn', cur); for (const b of bar.children) { const on = b.dataset.id === cur; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center' }) } scrollTo(0, 0); if (cur === 'doll') return import('./doll.js').then(m => m.openLab(view, s => startDrill({ id: 'manga' }, { id: 'doll', see: [] }, { id: 'lab', m: s.pose ? 20 : 15, n: '画这个小人', say: [], ref: { t: 'doll', s } }))); if (cur === 'pen') return import('./penmap.js').then(m => view.replaceChildren(el('p', 'lead', '只有一种颜色，也有很多事可以做。'), m.penCards())); if (cur === 'find') return import('./how.js').then(m => view.replaceChildren(el('p', 'lead', '同一样东西，看几个人是怎么用笔的。放大了看，挑一种，照着画一小块。'), m.shelves())); road(PATHS.find(p => p.id === cur)) }
// ———— 一条路 ————
export const tried = (path, st) => W.filter(w => w.extra?.learn?.startsWith(path + '/' + st + '/'))
// 你在哪一站：最近练的那一站；练够了（三样，或者那一站的都练过），就是后面第一个还没练够的。跳着学也行，不会把你拉回第一站
const enough = (P, s) => tried(P.id, s.id).length >= Math.min(3, s.do.length || 1)
// 停在一半的：开了二十秒以上、没说画好就走开的（store.stayed）。正在画的那一样、放在一边的几样都算，最近的在前
const left = P => [store.st.now, ...store.st.side].filter(x => x?.opt?.d?.id?.startsWith(P.id + '/') && store.stayed(x)).sort((a, b) => b.at - a.at).map(x => { const [, a, b] = x.opt.d.id.split('/'), s = P.parts.flatMap(q => q.st).find(s => s.id === a); return s && { P, s, d: s.do.find(d => d.id === b) || { ...x.opt.d, id: b }, at: x.at } }).filter(Boolean)
// 在这条路上最后碰的，是停在一半的那一样：人就在那里
const halted = P => { const l = left(P)[0]; return l && !W.some(w => w.at > l.at && w.extra?.learn?.startsWith(P.id + '/')) ? l : null }
// 刚才画到一半、去做了别的（学一站、变一张照片）：画完以后，请他回到那一课。十二个小时以内的才算
export const waiting = () => PATHS.flatMap(p => p.parts.some(x => x.st.length) ? left(p) : []).filter(x => x.d?.say && Date.now() - x.at < 12 * 36e5).sort((a, b) => b.at - a.at)[0] || null
export const nextOf = P => halted(P)?.s || reached(P)
const reached = P => { const S = P.parts.flatMap(x => x.st), cp = (s, w) => { const d = s.do.find(d => w.extra.learn.endsWith('/' + d.id)); return d && (!d.step || d.step === 'copy') }, at = s => Math.max(0, ...tried(P.id, s.id).filter(w => cp(s, w)).map(w => w.at)), last = [...S].sort((a, b) => at(b) - at(a))[0]; if (!at(last)) return S[0]; if (!enough(P, last)) return last; const i = S.indexOf(last); return S.slice(i + 1).find(s => !enough(P, s)) || S.find(s => !enough(P, s)) || S[i] }
// 首页「学一点」：给一样。什么时候再来、怎么来，照 grow.js 的小盒子走（docs/research/21 的 2.9）：
//   第一次看着画；下一次先盖起来画、打开对一处、再画；越隔越久。四次里有一次不练，拿来用。过了日子没来，不催、不堆
const MEM = ['先不看，在本子上画一次。', '打开看，只找一处不一样的。', '旁边再画一次，改那一处。'], stepOf = (s, k) => s.do.find(d => d.step === k)
export function memDrill(s, n = 0) { const h = stepOf(s, 'hide'), w = stepOf(s, 'swap'); if (n % 3 === 2 && w) return w; if (h) return { ...h, mem: 1, ref: { ...h.ref, mem: 1 } }; const R = s.do.map(d => d.ref).filter(r => !['none', 'mix'].includes(r.t)), b = R[n % Math.max(1, R.length)] || { t: 'pics', L: s.see.map(x => x.k).filter(Boolean) }, L = b.t === 'how' ? b.L || [0, 1, 2] : null, ref = b.t === 'how' ? { t: 'how', id: b.id, L: [L[n % L.length]] } : b.t === 'build' ? { t: 'pics', L: [b.k] } : b.t === 'pics' ? { t: 'pics', L: [b.L[n % b.L.length]], m: b.m } : b; return { id: 'mem', step: 'hide', m: 5, n: '盖起来：' + s.n, say: MEM, ref: { ...ref, mem: 1 }, mem: 1 } }
// 又轮到一站：要盖起来画的那一张，先照着画过才盖；盖过了，换一样；还不行的，再盖一次；之后轮着来
const refs_ = r => !r ? [] : r.t === 'pics' ? r.L : r.t === 'build' ? [r.k] : [r.t + ':' + (r.id || '')]
function comeBack(P, s, n) {
  const L = tried(P.id, s.id), T = L.map(w => w.extra.learn.split('/')[2]), last = L[L.length - 1], h = stepOf(s, 'hide'), w = stepOf(s, 'swap'), was = k => T.includes(k); if (!h) return memDrill(s, n)
  if (!was(h.id)) { const K = new Set(refs_(h.ref)), C = s.do.filter(d => (!d.step || d.step === 'copy') && refs_(d.ref).some(k => K.has(k))).sort((a, b) => a.m - b.m); if (C.length) return C.some(d => was(d.id)) ? memDrill(s, 0) : C[0]; const c = s.do.filter(d => (!d.step || d.step === 'copy') && !was(d.id)).sort((a, b) => a.m - b.m)[0]; return c && T.length < 2 ? c : memDrill(s, 0) }
  if (last?.extra.ok === -1 && last.extra.learn.endsWith('/' + h.id) && T.filter(x => x === h.id).length < 3) return memDrill(s, 0); return w && !was(w.id) ? w : memDrill(s, n % 2 ? 2 : 0)
}
//   第一样永远是「接着」：上次在哪条路上走到哪里，就从那里往下（onRoad）。别的都在「换一样」后面，给过的不再给
//   turn：按了几下「换一样」；not：今天已经给过的（idOf）。没学过的人，第一样照旧（another）
export const idOf = t => [t.P.id, t.s.id, t.d.id, t.who || ''].join('/')
export async function today({ mood = 'any', turn = 0, works = null, visit = 1, now = Date.now(), not = [] } = {}) {
  W = works || await store.works().catch(() => []); const all = PATHS.filter(p => p.parts.some(x => x.st.length)), of = id => all.find(p => id?.startsWith(p.id + '/')), lw = W.filter(w => of(w.extra?.learn)).pop(), stop = all.map(halted).filter(Boolean).sort((a, b) => b.at - a.at)[0], my = stop && !(lw?.at > stop.at) ? stop.P : lw && of(lw.extra.learn), o = { mood, visit, now, not }, ok = t => t?.d && !not.includes(idOf(t)) ? t : null
  if (!my) { const P0 = all.find(p => p.id === mem('learn')) || window.EN && all.find(p => p.id === 'real') || all[0], go = n => another(all.length > 1 && (n % 3 === 2 || !n && W.length > 7 && visit % 5 === 4) ? all.find(p => p !== P0) : P0, n, o); let t = go(turn); for (let n = turn + 1; turn && !ok(t) && n < turn + 9; n++) t = go(n); return t }
  const two = all.find(p => p !== my); if (!turn) { const t = ok(onRoad(my, o)); if (t) return t }
  for (let n = Math.max(0, turn - 1), i = 0; i < 12; n++, i++) { const t = ok(two && n % 3 === 1 ? onRoad(two, o) : another(my, n, o)); if (t) return t } return onRoad(my, { ...o, not: [] }) || another(my, turn, o)
}
// 上次走到哪里，就从那里接着：停在一半的 → 上次画的那一样，隔了一天，值得盖起来再画的 → 那一站还没练的 → 下一站
function onRoad(P, { mood, now, not }) {
  const S = P.parts.flatMap(x => x.st).filter(s => s.do.length), new_ = (s, d) => !not.includes(idOf({ P, s, d })), stop = halted(P); if (!S.length) return null; if (stop && new_(stop.s, stop.d)) return { P, s: stop.s, d: stop.d, why: '上次停在这里。' }
  const L = W.filter(w => w.extra?.learn?.startsWith(P.id + '/')), lw = L[L.length - 1], was = lw && S.find(s => s.id === lw.extra.learn.split('/')[1]), away = now - (W[W.length - 1]?.at || now) > 14 * 864e5          // 两个多星期没画了：先不考他记不记得
  if (was && !away && daysBetween(lw.at, now) > 0 && was.do.some(d => d.step === 'hide' || d.step === 'swap')) { const T = tried(P.id, was.id); if (!T.some(w => w.extra.mem) || box(T.map(w => ({ at: w.at, ok: w.extra.ok })), now).due >= 0) { const d = comeBack(P, was, T.length); if (new_(was, d)) return { P, s: was, d, why: again(was, d, lw.at, now) } } }
  const s = reached(P), did = d => tried(P.id, s.id).some(w => w.extra.learn.endsWith('/' + d.id)), R = s.do.filter(d => !did(d) && new_(s, d)), d = mood === 'long' && R.filter(d => !d.step || d.step === 'copy').pop() || R[0]; return d ? { P, s, d, why: !L.length ? `${P.n}，第一站「${s.n}」。` : s === was ? `接着上次的「${s.n}」。` : `${P.n}，第${nth(S.indexOf(s) + 1)}站「${s.n}」。` } : null
}
// 又轮到一站：为什么是它
const again = (s, d, at, now) => { const a = ago(at, now); return d.step === 'swap' ? a + '画过的，今天换一样来画。' : d.step === 'hide' ? a + '画过的，今天先盖起来画。' : `${a}练过「${s.n}」，今天再照着画一张。` }
function another(P, turn, { mood, visit, now, not }) {
  const S = (P?.parts || []).flatMap(x => x.st).filter(s => s.do.length); if (!S.length) return null; const quick = ['tired', 'numb', 'out', 'upset'].includes(mood), last = W[W.length - 1], back = !!last && now - last.at > 14 * 864e5, marks = W.filter(w => w.extra?.learn?.startsWith(P.id + '/')).map(w => ({ id: w.extra.learn.split('/')[1], at: w.at, ok: w.extra.ok, mem: w.extra.mem })).filter(m => S.some(s => s.id === m.id)), v = hash('学' + visit) % 9973 + turn
  if (!marks.length && !turn && !quick && visit > 2) { const F = S.map(x => [x, x.do.find(d => (!d.step || d.step === 'copy') && d.m <= 5)]).filter(x => x[1]).slice(0, 8), [s, d] = F[(visit >> 1) % F.length]; return { P, s, d, why: `${P.n}：${s.n}。没学过也能画。` } }
  // 你编的人，三个星期没画了：请他回来
  const C = [...cast(W)].map(([who, L]) => [who, L.filter(w => w.drew).pop()]).filter(([, w]) => w && now - w.at > 21 * 864e5).sort((a, b) => a[1].at - b[1].at)[0], call = (who, w, why) => ({ P, s: { id: 'who', see: [] }, who, w, d: { id: 'again', m: 10, n: '再画一次' + who, ref: { t: 'mine', w: w.id } }, why }); if (C && !quick && !back && v % 3 === 0) return call(C[0], C[1], `上次画${C[0]}是${ago(C[1].at, now)}。再画一次，排在一起看。`)
  // 心里的日漫脸：第三、五、八、十四、十六站练过以后，什么都不看，再画一张（docs/research/20）。和前几张排在一起，自己就看得见
  const Z = S.find(s => s.do.some(d => d.id === 'heart')), H = Z ? W.filter(w => w.extra?.learn === P.id + '/' + Z.id + '/heart') : [], far = Math.max(0, ...S.map((s, i) => enough(P, s) ? i : 0)); if (H.length && !quick && !back && H.length - 1 < [3, 5, 8, 14, 16].filter(i => i <= far).length && now - H[H.length - 1].at > 7 * 864e5 && v % 2 === 0) return { P, s: Z, d: Z.do.find(d => d.id === 'heart'), why: '什么都不看，再画一张心里的日漫脸。和上次的放在一起。' }
  // 第一张「心里的日漫脸」越早留越好：以后每隔几站再画一张，排在一起，自己看得见
  if (Z && !H.length && marks.length && !turn && !quick && !back) return { P, s: Z, d: Z.do.find(d => d.id === 'heart'), why: '先留一张：不看图，画你心里的日漫脸。以后再画，放在一起看。' }
  const once = new Set(S.filter(s => !s.do.some(d => d.step === 'hide' || d.step === 'swap')).map(s => s.id)), at0 = marks.length ? Math.max(0, S.indexOf(reached(P))) : 0, g = nextUp({ order: [...S.slice(at0), ...S.slice(0, at0)].map(s => s.id), marks, now, visit: v, back, once }); if (!g) return null; const s = S.find(x => x.id === g.id), no = `第${nth(S.indexOf(s) + 1)}站`, L = s.do.filter(d => !d.step || d.step === 'copy').sort((a, b) => a.m - b.m), did = d => tried(P.id, s.id).some(w => w.extra.learn.endsWith('/' + d.id)), rest = L.filter(d => !did(d) && !not.includes(idOf({ P, s, d }))), at = marks.filter(m => m.id === g.id).pop()?.at
  if (g.how === 'mem') { const d = comeBack(P, s, g.n); return { P, s, d, why: again(s, d, at, now) } }
  if (g.how === 'use') { const all = [...cast(W)].map(([who, L]) => [who, L.filter(w => w.drew).pop()]).filter(x => x[1]), mx = !all.length && S.flatMap(x => x.do.map(d => [x, d])).find(([x, d]) => d.ref.t === 'mix' && enough(P, x) && !W.some(w => w.extra?.learn === P.id + '/' + x.id + '/' + d.id && now - w.at < 21 * 864e5)); if (mx) return { P, s: mx[0], d: mx[1], why: '眼睛、头发、心情都练过了，凑一个人出来。' }; if (all.length) { const [who, w] = all[v % all.length]; return call(who, w, `把学过的「${s.n}」，用在${who}身上。`) } const N_ = x => W.filter(w => w.extra?.learn === P.id + '/' + x.id + '/' + stepOf(x, 'own')?.id).length, s2 = S.filter(x => enough(P, x) && stepOf(x, 'own')).sort((a, b) => N_(a) - N_(b))[0] || s, o = stepOf(s2, 'own'), m = o ? [s2, o] : S.flatMap(x => x.do.map(d => [x, d])).find(([, d]) => d.ref.t === 'mix'); if (m) return { P, s: m[0], d: m[1], why: `把学过的「${m[0].n}」拿来用。` } }
  const N = L.filter(d => !not.includes(idOf({ P, s, d }))), d = quick || g.how === 'warm' ? N[0] || L[0] : mood === 'long' ? N[N.length - 1] || L[L.length - 1] : rest[0] || N[0] || L[turn % L.length]; return { P, s, d, why: g.how === 'warm' ? '画熟的一样，从它开始。' : !W.length ? `${P.n}，第一站。没学过也没关系。` : `${P.n}，${no}「${s.n}」。` }
}
const went = new Set()
function road(P) {
  const here = nextOf(P), stop = halted(P), begun = new Set(left(P).map(x => x.s)); let n = 0; const box = el('div', 'road'); for (const part of P.parts) { const leg = el('div', 'leg', el('h2', '', part.n)); box.append(leg); for (const s of part.st) { n++; const T = tried(P.id, s.id), last = [...T].reverse().find(w => w.drew), b = btn('', () => openStation(P, s), 'stop' + (T.length ? ' been' : '') + (s === here ? ' here' : '')), p = [...(s.see || []).map(x => x.k), ...s.do.flatMap(d => d.ref.L || [])].filter(k => k?.includes?.('/')).map(picOf).find(p => p && !signOf(p)), i = last ? mineOf(last) : Object.assign(new Image(), { src: p ? at(p, 't') : '', alt: '' }); b.append(el('i', 'no', n), el('span', 'th', i), el('span', 'tx', el('b', '', s.n), el('small', '', s.l), s === here ? el('em', '', T.length || stop ? '你在这里' : '从这里开始') : begun.has(s) ? el('em', '', '开了头') : '')); leg.append(b) } }
  // 有版权的那几部不能放，可是主人自己截的可以：放进来、量几个点，就能先搭架子
  const own = P.id === 'manga' ? el('section', 'rel own-in', el('h2', '', '照你最喜欢的那一部练'), el('p', 'note', '截一张脸，正面、头顶没切掉的最好。放进来变成线，再点「照片里是人脸？先搭架子」，把圆和几个点拖到脸上，就能一步一步跟着画。别人看不到。'), el('div', 'acts', btn('放一张截图进来', () => go('photo', { tap: true }), 'alt'))) : ''
  view.replaceChildren(el('p', 'lead', P.l), box, own); if (!went.has(P.id)) { went.add(P.id); requestAnimationFrame(() => requestAnimationFrame(() => { const h = $('.stop.here', view), y = h?.getBoundingClientRect().top; if (y > innerHeight * .6) scrollTo(0, scrollY + y - innerHeight * .4) })) }
}
// ———— 一站 ————
// 看哪里 → 画多大 → 今天画（五分钟、十分钟、二十分钟）→ 接着（盖住、换一样、自己编）→ 你画过的（第一张和最近一张）→ 自己看一看。没有对错，哪个按钮都行
const STEP = { hide: '盖住', swap: '换一样', own: '自己编' }
export async function openStation(P, s, first = '') {          // first：从课里点过来的，那一张图放最前面
  const S = P.parts.flatMap(x => x.st), nx = S[S.indexOf(s) + 1], T = tried(P.id, s.id), REF = await import('./refs.js'), did = d => T.some(w => w.extra.learn.endsWith('/' + d.id)), halves = () => new Set(left(P).filter(x => x.s === s).map(x => x.d)), half = halves(), tags = [], one = (d, tag) => { const b = btn('', () => startDrill(P, s, d), 'drill' + (did(d) ? ' did' : '')); const i = el('i', '', half.has(d) ? '上次停在这里' : tag || roughly(d.m)); tags.push([i, d, tag]); b.append(thumb(d, REF), el('b', '', d.n), i, el('span', '', d.say[0])); return b }, copy = s.do.filter(d => !d.step || d.step === 'copy'), then = s.do.filter(d => STEP[d.step])
  const drew = T.filter(w => w.drew), a = drew[0], z = drew[drew.length - 1], pic = (w, t) => { const b = btn('', async () => (await import('./mine.js')).openWork(w), 'work'); b.append(mineOf(w), el('span', '', t)); return b }, day = w => md(w.at)
  const mine = !T.length ? '' : el('section', 'rel', el('h2', '', '你在这一站画过的'), a && z && a !== z && z.at - a.at > 14 * 864e5 ? el('div', 'two', pic(a, '第一次'), pic(z, '最近一次')) : '', roll(el('div', 'row', ...[...T].reverse().map(w => w.drew ? pic(w, day(w)) : el('div', 'work', el('em', 'noimg', '画在本子里'), el('span', '', day(w)))))))
  page(el('div', 'way1 station', el('h1', '', s.n), el('p', 'say', s.l), looker(first ? { ...s, see: [...s.see].sort((a, b) => (b.fig === first) - (a.fig === first)) } : s, REF),
    el('section', 'rel', el('h2', '', '今天画'), s.size ? el('p', 'size', s.size) : '', el('div', 'drills', ...copy.map(d => one(d))), s.tip ? el('p', 'note', s.tip) : ''),
    then.length ? el('section', 'rel', el('h2', '', '画过了，再往前一点'), el('div', 'drills', ...then.map(d => one(d, STEP[d.step]))), s.slip ? el('p', 'note', '最常见的错：' + s.slip) : '') : '', mine,
    el('section', 'rel', s.ok?.length ? el('h2', '', '自己看一看') : '', ...[].concat(s.ok || []).map(t => el('p', 'okline', t)), el('div', 'acts', nx ? btn('下一站：' + nx.n, () => openStation(P, nx)) : '', btn('回到上面', () => document.querySelector('.page.stationp')?.scrollTo({ top: 0, behavior: 'smooth' }), 'q'))),
    ['four', 'page', 'one'].includes(s.id) ? el('section', 'rel', el('div', 'acts', btn('把画过的几张，拼成一页', async () => (await import('./compose.js')).openCompose(s.id === 'four' ? '四格' : '')))) : '', s.watch?.length ? el('section', 'rel', el('h2', '', '想看人画一遍'), ...s.watch.map(x => { const a = el('a', '', x.n + '　↗'); a.href = inEn(x.u); a.target = '_blank'; a.rel = 'noopener noreferrer'; return el('p', 'see-l', a, el('small', '', x.l || '')) })) : ''
  ), { name: 'stationp', title: el('span', 'name', P.n), swap: true, state: () => ({ p: P.id, s: s.id }), wake() { const H = halves(); for (const [i, d, tag] of tags) i.textContent = H.has(d) ? '上次停在这里' : tag || roughly(d.m) } })          // 从一样练习回来：停在哪一样，当场写上
}
// 英文版：同一个网页有英文的，就带去英文那一份。影片都是日文的，字幕是英文（2027-01-01 一个一个看过），那一行字里说清楚
export const inEn = u => window.EN ? u.replace('medibangpaint.com/zh_CN/', 'medibangpaint.com/en/').replace('mangamillion.shueisha.co.jp/zh-CN', 'mangamillion.shueisha.co.jp/en') : u
// 练习前面那张小图：滑到了才画。小人的小图先用蛋头代替（不为了一张小图去拿一个 3D 小人）
const near = new IntersectionObserver(L => { for (const x of L) if (x.isIntersecting) { near.unobserve(x.target); x.target.fill?.() } }, { rootMargin: '300px' })
// 小卡放不下示意图的字和长长的署名（首页「学一点」、「我的」那一排）：换这一站的一张真的图
export const cardRef = (d, s) => d.ref.t === 'build' ? { t: 'pics', L: [d.ref.k] } : ['none', 'fig'].includes(d.ref.t) && (d.th || s?.see?.length) ? (k => k ? { t: 'pics', L: [k] } : d.ref.t === 'fig' ? d.ref : { t: 'fig', id: s.see[0].fig })([d.th, ...(s?.see || []).map(x => x.k)].find(k => k && picOf(k) && !signOf(picOf(k)))) : d.ref
export const stationOf = id => { const [a, b] = id.split('/'); return PATHS.find(p => p.id === a)?.parts.flatMap(x => x.st).find(s => s.id === b) }
export function thumb(d, REF) {
  const c = el('canvas', 'dthumb'), full = d.ref.t === 'doll' && (d.ref.s?.pose || d.ref.any?.pose), r = d.ref.t === 'doll' ? { t: 'egg', face: true, a: [].concat(d.ref.s?.yaw ?? d.ref.any?.yaw ?? .5)[0], p: [].concat(d.ref.s?.pitch ?? d.ref.any?.pitch ?? 0)[0] } : d.ref.t === 'mix' ? { t: 'how', id: d.ref.of[0], L: [1] } : d.ref.t === 'how' ? { ...d.ref, L: (d.ref.L || [0]).slice(0, 1) } : d.ref.t === 'build' ? { t: 'pics', L: [d.ref.k] } : d.ref.t === 'none' && d.th && picOf(d.th) ? { t: 'pics', L: [d.th] } : d.ref; c.fill = async () => { const w = c.clientWidth, h = c.clientHeight, k = Math.min(2.5, devicePixelRatio || 1); if (!w) return; c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); if (full) { const u = h / 100, x = w / 2, P = (...q) => { g.beginPath(); for (const [a, b] of q) g.lineTo(x + a * u, b * u); g.stroke() }; g.strokeStyle = '#2447c4'; g.lineWidth = 1.8; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(x + 4 * u, 18 * u, 10 * u, 0, 7); g.stroke(); P([3, 28], [0, 40], [-2, 58]); P([-14, 36], [14, 33]); P([-14, 36], [-24, 48], [-16, 58]); P([14, 33], [26, 42], [32, 30]); P([-11, 57], [8, 60]); P([-11, 57], [-20, 74], [-16, 92], [-22, 92]); P([8, 60], [18, 74], [28, 88], [33, 85]); return } if (r.t === 'none') { g.strokeStyle = '#96938b'; g.lineWidth = 1.4; g.setLineDash([4, 4]); g.strokeRect(w * .2, h * .14, w * .6, h * .72); return } const D = await REF.load(r).catch(() => null), by = REF.signs(r, D); if (by && c.parentNode && !c.parentNode.querySelector('.sign')) c.parentNode.append(signed(by)); if (D) REF.draw(g, w, h, r, D, { lines: d.ref.t === 'build' || r.m != null, card: true }) }; near.observe(c); return c
}
// 看真的图：左右滑。量过的脸，点一下把架子画上去、拿掉；示意图点一下换下一格
function looker(s, REF) {
  const r = el('div', 'row looker slide'); let hint = ''; for (const x of s.see || []) { const f = x.fig && FIG[x.fig], p = x.k && picOf(x.k); if (!f && !p) continue
    if (f) { const im = new Image(), sm = el('span', '', ''), sg = el('small', 'sign'), b = btn('', () => { n = (n + 1) % f.frames.length; put() }, 'see1 fig' + (f.frames[0].h > f.frames[0].w * 1.15 ? ' tall' : '')); let n = Math.min(f.frames.length, x.f || 1) - 1; const put = () => { im.src = figAt(f.id, n + 1); sm.textContent = f.frames[n].say || x.say || f.say || ''; sg.textContent = (t => window.tr ? window.tr(t) : t)(f.frames[n].sign ?? f.sign ?? '') }; im.alt = f.n; im.width = f.frames[0].w; im.height = f.frames[0].h; im.loading = 'lazy'; put(); b.append(im, sm, f.frames.length > 1 ? el('i', 'dots', ...f.frames.map(() => el('u'))) : '', sg); if (f.frames.length > 1) { hint = '点一下图，看下一格。'; const on = () => [...b.querySelectorAll('u')].forEach((u, i) => u.classList.toggle('on', i === n)); b.addEventListener('click', on); on() } r.append(b); continue }
    const c = el('canvas'), has = !!REF.measured(x.k), b = btn('', () => { if (!has) return; on = !on; draw() }, 'see1'); let on = has && x.m !== 0, I = null; const draw = () => { const W = c.clientWidth, H = c.clientHeight, k = Math.min(2.5, devicePixelRatio || 1); if (!W || !I) return; c.width = W * k; c.height = H * k; const g = c.getContext('2d'); g.scale(k, k); REF.draw(g, W, H, { t: 'pics', L: [x.k] }, I, { lines: on }) }; REF.load({ t: 'pics', L: [x.k] }).then(q => { I = q; draw() }); new ResizeObserver(draw).observe(c); if (on) hint ||= '蓝线是我们量出来的。点一下图，拿掉；再点，放回来。'; b.append(c, x.say ? el('span', '', x.say) : '', signed(signOf(p))); r.append(b) }
  return el('section', 'rel see-sec', el('h2', '', '先看'), r.children.length ? roll(r) : '', hint ? el('p', 'note', hint) : '', s.look?.length ? el('ul', 'looks', ...s.look.map(t => el('li', '', t))) : '')
}
export const figAt = (id, n = 1) => new URL(`../${window.enfig?.has(id + '.' + n) ? 'en' : 'learn'}/fig/${id}.${n}.webp`, import.meta.url).href          // 有英文字的那一份（英文版才有 window.enfig）
// 你编的人，再画一次：台上摆的是你上次画的他
export const againWho = (who, w) => startDrill({ id: 'mine' }, { id: 'who', see: [] }, { id: 'again', m: 10, n: '再画一次' + who, who, say: ['先轻轻搭架子：圆、下巴、十字线。', '还是那双眼睛，那个头发。看一眼，盖起来画。', '这次换一种心情，或者换一边看。'], ref: { t: 'mine', w: w.id } })
export const startDrill = solo(startDrill_)          // 网慢的时候多点一下，也只开一页
// 停在一半的那一样又打开：从停下的那一步接着，配方、小人也是那一份。盖起来画的，隔了一天就从头来（不然等于没盖）
const held = d => { const x = [store.st.now, ...store.st.side].find(x => x?.opt?.d && store.hid(x.opt.d) === store.hid(d)); return store.stayed(x) && !((d.mem || d.step === 'hide') && daysBetween(x.at, Date.now()) > 0) ? x : null }
async function startDrill_(P, s, d) {
  if (d.step === 'hide' && d.ref.t === 'none' && typeof s.who === 'string' && s.who.includes(d.id)) { const w = [...await store.works().catch(() => [])].reverse().find(w => w.drew && w.extra?.who); if (w) d = { ...d, ref: { t: 'mine', w: w.id } } }          // 「不翻本子，画他」：打开的时候，台上是你上次画的他
  if (d.ref.t === 'mix' || d.ref.t === 'doll' && !d.ref.s) d = { ...d, ref: { ...d.ref, day: Math.floor(Date.now() / 864e5) } }
  d = { ...d, id: P.id + '/' + s.id + '/' + d.id, t: d.n }; const was = held(d), go = { opt: { ...was?.opt, d: was ? { ...d, ref: was.opt.d.ref } : d }, ...(was ? { n: was.n || 1 } : {}) }
  const k = d.ref.t === 'build' ? d.ref.k : d.ref.t === 'pics' && d.ref.L?.[0] || s.see?.find(x => x.k)?.k, p = picOf(k) || PICS[0]; if (d.ref.t === 'build') store.note('start', p.key, 'build', 'learn'); if (d.ref.t === 'build') return (await import('./draw.js')).openDraw({ p, way: 'build', ...go }); store.note('start', p.key, 'learn', 'learn'); (await import('./draw.js')).openDraw({ p, way: 'learn', ...go }) }
