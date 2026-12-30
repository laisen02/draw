// 换个画风画：一张图（只给几笔的样子）+ 一张别人用那种画风画的 + 三步怎么画。画成什么样，手来决定。
import { STYLES, OF } from '../pics/styles.js'
import { PICS, picOf, at, signOf } from '../pics/index.js'
import { thingOf } from './find.js'
import { hash, el, btn, mem, roll, signed, retry } from './kit.js'
import { st as kept } from './store.js'
import { fit, at_level, nearest, look, PEN } from './paint.js'
const L = i => (OF[i] || '').split(' ').map(picOf).filter(Boolean), whose = new Map(STYLES.flatMap(s => (OF[s.id] || '').split(' ').filter(Boolean).map(k => [k, s]))), styleOf = p => whose.get(p.key)
// —— 画风是拆得开的：头、脸、线、影子、后面。每种画风的「怎么一眼认出来」都写着说的是哪一样（styles.json 里的 a）
export const PARTS = [['head', '头', '头多大，头发怎么画'], ['face', '脸', '眼睛、鼻子、嘴，放几样'], ['body', '手脚', '手和脚怎么画'], ['line', '线', '粗不粗，抖不抖，断不断'], ['shade', '影子', '涂黑，画一排线，还是不画'], ['back', '后面', '放什么，还是空着']]
let B = null; const bitmap = () => B ||= new Map(STYLES.flatMap(s => { const n = {}; return (s.spot || []).filter(x => x.a && x.k && picOf(x.k)).map(x => { n[x.a] = (n[x.a] || 0) + 1; const id = s.id + '.' + x.a + (n[x.a] > 1 ? n[x.a] : ''); return [id, { ...x, id, s }] }) }))
export const bits = a => [...bitmap().values()].filter(b => !a || b.a === a), bitOf = i => bitmap().get(i)
// 自己拼的那一种：几样各来自一种画风
const mixed = L => { const M = (L || []).map(bitOf).filter(Boolean), nm = b => PARTS.find(x => x[0] === b.a)?.[1] || ''; return { id: 'mix', n: '你拼的', l: '上面那几小块，一样一样画进去。', pen: M.length ? M.map(b => nm(b) + '：' + b.say) : ['照你喜欢的样子画'], bits: M } }
export const sty = (i, m) => i === 'mix' ? mixed(m) : STYLES.find(s => s.id === i) || STYLES[0]          // 记着的画风以后不在了，也不能打开是空的
// 拼好的：正在拼的那一套、用过的几套
export const mixNow = v => v === undefined ? (mem('mix') || []).filter(bitOf) : mem('mix', v)
export const mixUsed = v => { const L = (mem('mixes') || []).filter(m => m.some(bitOf)); if (!v) return L; mem('mixes', [v, ...L.filter(m => m.join() !== v.join())].slice(0, 8)) }
export const bitsOf = L => Promise.all((L || []).map(bitOf).filter(Boolean).map(async b => ({ ...b, I: await look(picOf(b.k), 'big') })))
// 能换成哪几种：和它现在不一样的、看得出不一样的。每一堆先给一种：日漫、欧美、现在流行的先来，一眼就看得出换了；配不上的放最后（猫不先给「城市速写」，茶壶不先给「京剧脸谱」）
//   先留着的画风排前面，上次挑过的那种排最前
const EASY = new Set(['shonen', 'chibi', 'cute', 'gag', 'strip', 'cartoon', 'rubber', 'stick', 'ugly', 'oneline', 'fengzikai', 'picturebook', 'ryakuga', 'scratchy', 'clean', 'oldmanga']), STILL = new Set(['urban', 'specimen', 'patent', 'textbook', 'crest', 'jieziyuan', 'vangogh', 'icons', 'ballpoint', 'flourish']), FACES = new Set(['opera', 'pretty', 'seinen', 'shojo', 'anime', 'funnyface', 'people', 'lianhuan', 'nouveau', 'hero', 'tattoo', 'hanga'])
// 讲的是头发、眉毛、肩膀的画风：图里没有人，就不要先给（小狐狸怎么画成「少年漫画」，那一页答不出来）
const MAN = new Set(['shonen', 'shojo', 'seinen', 'anime', 'hero', 'pretty', 'people', 'nouveau', 'opera', 'hanga', 'funnyface'])
export function others(p) {
  const me = styleOf(p)?.id, last = mem('style'), live = p.t?.some(t => ['动物', '鸟', '鱼虫', '人', '脸', '怪物'].includes(t)), man = p.mine || p.t?.some(t => t === '人' || t === '脸'), late = s => p.t?.length && ((live ? STILL : FACES).has(s.id) || !man && MAN.has(s.id) || !live && s.id === 'chibi') ? 2 : EASY.has(s.id) ? 0 : 1, S = STYLES.filter(s => s.id !== me && !s.skip).sort((a, b) => late(a) - late(b) || hash(p.key + a.id) - hash(p.key + b.id)), F = new Map(); for (const s of S) { if (!F.has(s.fam)) F.set(s.fam, []); F.get(s.fam).push(s) } const lead = ['jp', 'west', 'now'], rank = g => { const i = lead.indexOf(g[0].fam); return i < 0 ? 9 : i }, out = [], G = [...F.values()].sort((a, b) => rank(a) - rank(b) || hash(p.key + a[0].id) - hash(p.key + b[0].id)); for (let i = 0; out.length < S.length; i++) for (const g of G) if (g[i]) out.push(g[i]); out.sort((a, b) => (late(a) > 1) - (late(b) > 1)); const up = id => { const i = out.findIndex(s => s.id === id); if (i > 0) out.unshift(...out.splice(i, 1)) }; for (const x of [...(kept?.kept || [])].reverse()) if (x.k[0] === '%') up(x.k.slice(1)); up(last); return out }
// 一排画风，点哪个换哪个：自己拼的在最前（有的话）
export function strip(p, cur, m, on) {
  const M = m?.length ? m : mixUsed()[0] || mixNow(), L = others(p), r = el('div', 'styles pick-sty'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', '画成哪一种')
  const one = (id, n, k, mm) => { const b = btn('', () => { if (id !== 'mix') mem('style', id); on(id, mm) }, 'sty' + (id === cur ? ' on' : '')), i = new Image(), f = picOf(k); i.loading = 'lazy'; i.alt = ''; if (f) { i.src = at(f, 't'); retry(i) } b.append(i, signed(signOf(f)), el('span', '', n)); b.setAttribute('aria-pressed', id === cur); return b }
  if (M?.length > 1) r.append(one('mix', '你拼的', bitOf(M[0])?.k, M)); const i = L.findIndex(s => s.id === cur), O = i > 0 ? [L[i], ...L.slice(0, i), ...L.slice(i + 1)] : L; r.append(...O.map(s => one(s.id, s.n, s.face))); return roll(r)
}
// 那种画风的例子：最好画的是同一样东西。说的是眉毛、头发、手脚的画风，没有同样的东西就给一个人，不要给一只拳头
export function like(style, p) { const A = L(style.id), t = thingOf(p)?.k, hu = human(style), man = q => q.t.some(x => x === '人' || x === '脸'), good = q => (t && thingOf(q)?.k === t ? 3 : 0) + (q.t.some(x => p.t?.includes(x)) ? 1 : 0) + (q.key === style.face ? 1.2 : 0) + (hu && man(q) ? .8 : 0) + (q.b ? .4 : 0) - q.d * .1; return A.filter(q => q.key !== p.key).sort((a, b) => good(b) - good(a) || hash(a.key) - hash(b.key))[0] }
// 从画风那一页点「试一张」、拼好了「用它画」：找几张简单的、别的画风的图。那种画风说的是眉毛、头发、手脚，就要给有人的图，不要给一锅汤
const HUMAN = /眉|头发|脸|眼睛|眼珠|嘴|鼻|身子|手脚|肩|头和|圆头|下巴/
export const human = s => (s.bits ? s.bits.some(b => ['head', 'face', 'body'].includes(b.a)) : HUMAN.test((s.pen || []).join()))
export function samples(s, n = 14) { const h = human(s), A = PICS.filter(p => p.b && (p.k || p.d === 1) && p.d < 3 && (h ? p.t.some(t => ['人', '脸'].includes(t)) : p.d === 1 && p.t.some(t => ['动物', '鸟', '人', '东西'].includes(t))) && styleOf(p)?.id !== s.id); return A.map(p => [Math.random(), p]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]) }
export const sample = s => samples(s, 1)[0] || null
// 要画的那一张给到哪里：简单的整张给；有「几笔」就几笔；不然给外形。不是整张的，底下淡淡看得到原图（只剩一圈，看不出是什么）
const give = (g, I, b, o) => { const lv = o.lv != null && o.lv < 2 ? nearest(I.p, o.lv) : I.p?.d === 1 ? 2 : I.few ? 1 : I.body ? 0 : 2; if (lv < 2) { g.save(); g.globalAlpha = .26; at_level(g, I, b, 2); g.restore() } at_level(g, I, b, lv, PEN) }
// 样子：左边蓝色几笔的是要画的，右上角黑的是那种画风的例子
//   两样绝对不能碰到：横着放，要画的在左边；竖着放，例子在右上角，会碰到就把要画的往下挪
export function paintRestyle(g, W, H, I, o) {
  if (o.bits?.length) return paintMixed(g, W, H, I, o)
  const tall = H > W * .9, O = o.other, top = o.fit?.top || 0; if (!O) { const b = fit(I, W, H, tall ? { pad: .06, low: true, k: .82, top } : { pad: .06, k: .9 }); give(g, I, b, o); return b }
  const w = tall ? W * .4 : W * .34, h = tall ? H * .32 : H * .62, k = Math.min(w / O.w, h / O.h), q = { w: O.w * k, h: O.h * k }; q.x = W - q.w - W * .03; q.y = H * .03 + (tall ? 0 : (h - q.h) / 2)
  let b; if (!tall) b = fit(I, q.x - 12, H, { pad: .06 }); else { b = fit(I, W, H, { pad: .06, low: true, x: .3, k: .82, top }); const cut = q.y + q.h + 12; if (b.x + b.w > q.x - 8 && b.y < cut) { b = fit(I, W, H - cut, { pad: .05, low: true, x: .4 }); b.y += cut } }
  give(g, I, b, o); at_level(g, O, q, 2); return b
}
// 一小块画进一个方框
function bitIn(g, b, x, y, sz) { if (!b.I) return; const k = sz / Math.max(b.w * b.I.w, b.h * b.I.h), w = b.I.w * k, h = b.I.h * k; g.save(); g.beginPath(); g.rect(x, y, sz, sz); g.clip(); at_level(g, b.I, { x: x + (sz - b.w * w) / 2 - b.x * w, y: y + (sz - b.h * h) / 2 - b.y * h, w, h }, 2); g.restore() }
// 自己拼的。还没开始画：几块一样大排一排。画的时候（o.rule）：现在说的那一块放大，别的小小的、淡淡的
function paintMixed(g, W, H, I, o) {
  const tall = H > W * .9, n = o.bits.length, gap = 8, top = o.fit?.top || 0, one = o.rule != null && n > 1; let b
  if (!one) {
    const sz = tall ? Math.min((W * .94 - gap * (n - 1)) / n, H * .2, 190) : Math.min((H * .94 - gap * (n - 1)) / n, W * .24, 210), side = sz + 18, len = sz * n + gap * (n - 1); b = tall ? fit(I, W, H - side - top, { pad: .05 }) : fit(I, W - side, H, { pad: .06 }); if (tall) b.y += side + top
    give(g, I, b, o); o.bits.forEach((x, i) => tall ? bitIn(g, x, (W - len) / 2 + i * (sz + gap), top + 6, sz) : bitIn(g, x, W - sz - 10, (H - len) / 2 + i * (sz + gap), sz)); return b
  }
  const cur = clamp(o.rule, 0, n - 1), rest = o.bits.filter((_, i) => i !== cur), big = tall ? Math.min(W * .56, H * .27) : Math.min(W * .3, H * .56), m = rest.length, cols = tall ? 2 : Math.min(3, m), sm = tall ? Math.min((W * .94 - big - gap * 3) / 2, (big - gap * 2) / 3) : Math.min((big - gap * (cols - 1)) / cols, H * .18)
  if (tall) { b = fit(I, W, H - top - big - 20, { pad: .05 }); b.y += top + big + 20 } else b = fit(I, W - big - 26, H, { pad: .06 }); give(g, I, b, o)
  const X = tall ? W * .03 : W - big - 10, Y = tall ? top + 6 : Math.max(8, H * .06); bitIn(g, o.bits[cur], X, Y, big); g.save(); g.globalAlpha = .38; rest.forEach((x, i) => tall ? bitIn(g, x, X + big + gap + (i % 2) * (sm + gap), Y + (i >> 1) * (sm + gap), sm) : bitIn(g, x, X + (i % cols) * (sm + gap), Y + big + gap + (i / cols | 0) * (sm + gap), sm)); g.restore(); g.save(); g.strokeStyle = PEN; g.lineWidth = 2; g.strokeRect(X, Y, big, big); g.restore(); return b
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v
