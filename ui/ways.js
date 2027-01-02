// 画法：每一种都看得见在做什么。点进去：适合它的图，和它自己的说明。
import { el, btn, columns, jumper } from './kit.js'
import { PICS, picOf } from '../pics/index.js'
import { styleOf } from './styles.js'
import { look, show, MOVES } from './paint.js'
import { GROUPS, WAYS, MORE, wayOf, waysFor } from './verbs.js'
import { lined } from './oneline.js'
import { partner } from './easel.js'
import { tile } from './wall.js'
import { page, enterRoom, goto, start, closeAll } from './app.js'
import { cards } from './how.js'
import { penCards } from './penmap.js'
// 每种画法用哪张图来示范
const DEMO = { build: ['manga/softlook', 'manga/fronthead'], copy: ['book/p-run', 'old/baker'], steps: ['toon/belly-run', 'lutz/snail', 'old/snail'], piece: ['psf/clipper', 'old/carriage', 'old/roofs'], half: ['book/p-front', 'old/owl'], flip: ['comic/t-dog', 'old/spotdog'], one: ['old/greyhound'], blind: ['lutz/pig'], peek: ['old/elephant'], slow: ['old/snail'], fast: ['toon/late-run', 'old/trot'], dark: ['lutz/camel', 'old/elephant'], straight: ['lutz/fox', 'old/owl'], dots: ['lutz/penguin', 'old/whale'], crowd: ['manga/foxnap', 'lutz/hen', 'old/mouse'], shade: ['lutz/camel', 'old/baker'], fill: ['old/elephantback'], mix: ['old/hare'], add: ['comic/corner', 'old/poodle'], missing: ['old/gentleman'], restyle: ['lutz/rabbit-sit'], talk: ['comic/king2', 'lutz/penguin', 'old/poodle'], dash: ['manga/rawfist', 'old/greyhound'], mood: ['manga/tinyface', 'old/owl'], four: ['comic/t-dog', 'lutz/rabbit-sit', 'old/baker'], cup: ['old/king'], line: ['old/baker'], paper: ['old/tigerback'] }
const demo = id => (DEMO[id] || []).map(picOf).find(Boolean) || PICS.find(p => p.b && p.k) || PICS[0]
let live = [], all = [], raf = 0
function canvas(id, big) { const c = el('canvas', big ? 'big' : ''), p = demo(id), x = { c, id, p, on: false, t0: performance.now() }; new IntersectionObserver(async e => { x.on = e[e.length - 1].isIntersecting; if (x.on) x.t0 = performance.now(); if (x.on && !x.I) { x.I = await look(p, 'big'); if (id === 'mix') x.o = await look(picOf('old/mouse') || partner(p), 'big'); draw(x); if (MOVES.has(id)) { live.push(x); if (!big) { all = all.filter(y => y.c !== c); all.push(x) } run() } } }).observe(c); new ResizeObserver(() => x.I && draw(x)).observe(c); return c }
const draw = (x, t) => show(x.c, x.id, x.I, { lv: x.id === 'one' ? 1 : 2, step: x.id === 'build' ? 3 : undefined, t, other: x.o, how: 1 })
function run() { cancelAnimationFrame(raf); let last = 0; const f = now => { live = live.filter(x => x.c.isConnected); if (!live.length) return; if (now - last > 40) { last = now; for (const x of live) if (x.on) draw(x, (now - x.t0) / 1000) } raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f) }

export function open(root) {
  const S = [], sec = (n, l, body) => { if (!body) return; const s = el('section', 'group', el('h2', '', n), el('p', 'note', l), body); S.push([n, s]) }
  for (const g of GROUPS) { const r = el('div', 'grid'); for (const w of WAYS.filter(w => w.g === g.id)) { const b = btn('', () => openWay(w.id), 'verb'); b.append(canvas(w.id), el('b', '', w.n), el('i', '', w.l)); r.append(b) } sec(g.n, g.l, r) }
  sec('这样东西怎么画', '同一样东西，看几个人是怎么用笔的。放大了看，挑一种，照着画一小块。', cards())
  const pen = penCards(); if (pen) { sec('一支圆珠笔能做什么', '只有一种颜色，也有很多事可以做。', pen); S[S.length - 1][1].classList.add('pen'); S.unshift(S.pop()) }          // 圆珠笔放最前面：很多人不知道它能做这么多
  // 这一页很长：上面一排小字，点了直接跳过去
  const jump = jumper(S)
  root.append(el('h1', '', '画法'), el('p', 'lead', '先看一支圆珠笔能做什么。再往下是画法：随便哪张图，都能这样画。'), jump, ...S.map(x => x[1]))
}
// 「看图 → 画法」：一堆一堆给
const cardsOf = g => el('div', 'grid', ...WAYS.filter(w => w.g === g.id).map(w => { const b = btn('', () => openWay(w.id), 'verb'); b.append(canvas(w.id), el('b', '', w.n), el('i', '', w.l)); return b }))
export function group(box, id) { const g = GROUPS.find(g => g.id === id) || GROUPS[0], rest = innerWidth < 760 ? [] : GROUPS.filter(x => x !== g); box.replaceChildren(el('p', 'note', g.l), cardsOf(g), ...rest.flatMap(x => [el('h2', '', x.n), cardsOf(x)])) }          // 平板、电脑：一堆只占半页，别的几堆接在下面，不会以为只有这几种
export const toPen = () => document.querySelector('.place.ways .group.pen')?.scrollIntoView({ block: 'start' })
export const wake = () => { live = all.filter(x => x.c.isConnected); run() }
export async function openWay(id) {
  const w = wayOf(id), root = el('div', 'way1'); const D = demo(id), box = el('div', 'show', canvas(id, true)); const txt = el('div', 'way-text', el('h1', '', w.n), el('p', 'say', w.say || w.l), el('p', 'note', w.when)); root.append(el('div', 'way-head', box, txt)); page(root, { name: 'wayp' }); if (!w.room) { box.onclick = async () => (await import('./pic.js')).openPic(D.key, { way: id }); txt.append(el('div', 'acts', btn('开始画', () => start(D, id, id === 'one' ? 1 : 2, id === 'mix' ? { with: partner(D)?.key } : {}), 'main'), el('span', 'note', '就画这一张，或者往下挑一张。'))) }
  if (!w.room) {
    // 适合的图：一次二十四张，看完可以再来。真的有一条线的二十张最前，再来是北斋，他有一整本都是一笔画的
    const L = PICS.map(p => [waysFor(p).find(x => x.w.id === id && !x.room)?.s || 0, p]).filter(x => x[0] > .3).map(([s, p]) => [s - p.d * .12 + Math.random() * .5 + (id === 'one' ? lined(p.key) ? 6 : p.src === 'japan/ippitsu' ? 2 : 0 : 0) + (wayOf(id).g === 'm' && id !== 'restyle' && ['jp', 'west'].includes(styleOf(p)?.fam) ? .5 : 0), p]).sort((a, b) => b[0] - a[0]).map(x => x[1]), k = L.map(p => p.key), box = columns(L, p => { const t = tile(p, k); t.onclick = async () => (await import('./pic.js')).openPic(p.key, { way: id, list: k }); return t }, 24)
    root.append(el('h2', '', '这些图很适合'), id === 'one' ? el('p', 'note', '前面二十张，蓝点会走在前面带着你，一小段一小段地走。接着是北斋的《一笔画谱》：两百年前，就有人这样一笔连着画下去。') : id === 'fill' ? el('p', 'note', '想看更多花纹，', btn('花纹都在这里', async () => { closeAll(); (await import('./wall.js')).showTag('花纹') }, 'alt')) : '', box, el('section', 'rel', el('h2', '', '往后还能这样玩'), el('ul', 'more-list', ...(MORE[id] || []).map(t => el('li', '', t))))); return
  }
  const all = await import('../shared/all.js'), W = all.wayOf(id), list = el('div', 'items'); if (!W) return; if (id !== 'paper') txt.append(el('p', 'note', '先在本子上画一条长横线，当地面。画的那位就站在上面。')); if (id === 'line') txt.append(btn('去那条长线', () => goto('road.html'), 'main')); root.append(el('h2', '', '从这里开始'), list)
  for (const it of all.ITEMS.filter(i => i.way === id && !i.own && !i.hidden && !/\.(2|far|d)$/.test(i.id))) { const i = new Image(); i.loading = 'lazy'; i.src = it.stand.img; const say = id === 'paper' ? it.go || it.say : it.say; i.alt = say; const b = btn('', () => enterRoom(id, it.id), 'item'); b.append(i, el('span', '', say)); list.append(b) }
  const L = (W.path || []).slice(1); if (L.length) root.append(el('section', 'rel', el('h2', '', '往后还能这样玩'), el('ul', 'more-list', ...L.map(s => { if (!s.card) return el('li', '', s.t); const b = btn(s.t, () => enterRoom('paper', s.card), 'tocard'); return el('li', '', b) }))))
}
