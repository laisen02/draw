// 一支圆珠笔能做什么：这支笔的本事，和能做成的东西。每一样有真的画可以看、三步怎么做、接得上哪一种画法。
//   数据：pics/pen.js（由 tools/penmap.py 从 content/pics/pen.json 生成）。例图照原样放，不变成线
import { el, btn, roll, signed, licence, retry } from './kit.js'
import { GROUPS, PEN, FACTS } from '../pics/pen.js'
import { picOf, at, signOf } from '../pics/index.js'
import { wayOf, roughly } from './verbs.js'
import { tile } from './wall.js'
import { page, go, closeAll } from './app.js'
const url = f => new URL('../pics/pen/' + f, import.meta.url).href
const face = x => { const i = new Image(), p = !x.img[0] && picOf(x.pics?.[0]); i.loading = 'lazy'; i.alt = ''; i.src = p ? at(p, 't') : url('t/' + (x.img[0]?.f || '')); i.className = p ? '' : 'real'; return retry(i) }
const card = x => { const b = btn('', () => openPen(x.id), 'verb penv'); b.append(face(x), x.img[0] ? '' : signed(signOf(picOf(x.pics?.[0]))), el('b', '', x.n), el('i', '', x.l)); return b }
export const penCards = () => PEN.length ? el('div', '', ...GROUPS.map(g => { const L = PEN.filter(x => x.g === g.id); return L.length ? el('div', '', el('h3', '', g.n), roll(el('div', 'grid slide', ...L.map(card)))) : '' }), FACTS.length ? el('div', '', el('h3', '', '你手上这支笔'), el('dl', 'tips', ...FACTS.map(([t, d]) => el('div', '', el('dt', '', t), el('dd', '', d))))) : '') : null
// 首页墙上的一条：每天换几样，都是真的圆珠笔画的照片
export const penRow = seed => roll(el('div', 'row pen-row', ...PEN.filter(x => x.img[0]).map(x => [Math.sin(seed + PEN.indexOf(x) * 7.3), x]).sort((a, b) => a[0] - b[0]).slice(0, 9).map(x => card(x[1]))))
// 光看字不敢动手的两样，配一张示意图（我们自己排的格子，不是谁的画）
//   折小书：四格宽、两格高，中间剪一刀。折好以后翻起来的先后是 1 到 8；上面一排要倒着画，折起来才是正的（2026-12-29 照折法推过一遍：封面的背后是第 2 页，一张一张转过去，第 8 页回到封面左边）
const PLAN = {
  zine: { say: '虚线是折痕，粗线剪开。数字是第几页：1 是封面，8 是封底。上面一排要倒着画，折起来就正了。', draw() {
    const W = 80, H = 92, top = [7, 6, 5, 4], low = [8, 1, 2, 3], n = (v, x, y, up) => `<text x="${x}" y="${y}" class="num" ${up ? `transform="rotate(180 ${x} ${y})"` : ''} text-anchor="middle" dominant-baseline="central">${v}</text>`; let s = `<rect x="2" y="2" width="${W * 4}" height="${H * 2}" class="edge"/>`
    for (let i = 1; i < 4; i++) s += `<path d="M${2 + W * i} 2v${H * 2}" class="fold"/>`; s += `<path d="M2 ${2 + H}h${W}M${2 + W * 3} ${2 + H}h${W}" class="fold"/><path d="M${2 + W} ${2 + H}h${W * 2}" class="cut"/><text x="${2 + W * 2}" y="${H - 9}" class="word cutw" text-anchor="middle">这里剪开</text>`
    top.forEach((v, i) => { s += n(v, 2 + W * (i + .5), 2 + H * .42, true) }); low.forEach((v, i) => { s += n(v, 2 + W * (i + .5), 2 + H * 1.55, false) }); return `<svg viewBox="0 0 ${W * 4 + 4} ${H * 2 + 4}" role="img" aria-label="一张纸分成八格，中间两格之间剪开">${s}</svg>` } },
  diary: { say: '每格写两三行就够。最后一格画得再小都行。', draw() {
    const W = 150, H = 104, T = ['今天做的', '看见的', '听见的', '画一样看见的']; let s = `<rect x="2" y="2" width="${W * 2}" height="${H * 2}" class="edge"/><path d="M${2 + W} 2v${H * 2}M2 ${2 + H}h${W * 2}" class="edge"/>`
    T.forEach((t, i) => { const x = 2 + W * (i % 2) + 10, y = 2 + H * (i >> 1) + 20; s += `<text x="${x}" y="${y}" class="word">${t}</text>`; if (i < 3) for (let j = 0; j < 3; j++) s += `<path d="M${x} ${y + 22 + j * 20}h${j === 2 ? 70 : 128}" class="fold"/>` }); return `<svg viewBox="0 0 ${W * 2 + 4} ${H * 2 + 4}" role="img" aria-label="一页分成四格，三格写字，一格画画">${s}</svg>` } },
}
const plan = id => { const p = PLAN[id]; if (!p) return ''; const f = el('figure', 'plan'); f.innerHTML = p.draw(); f.append(el('figcaption', '', p.say)); return f }
export function openPen(id) {
  const x = PEN.find(x => x.id === id); if (!x) return; const n = PEN.indexOf(x), nx = PEN[(n + 1) % PEN.length], P = (x.pics || []).map(picOf).filter(Boolean), k = P.map(p => p.key)
  const shots = x.img.length ? roll(el('div', 'row shots', ...x.img.map(m => { const i = new Image(), a = el('a', '', m.what); i.src = url(m.f); i.alt = m.what; i.width = m.w; i.height = m.h; i.loading = 'lazy'; a.href = m.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return el('figure', '', i, el('figcaption', '', m.who + '，', window.EN ? ' ' : '', a, '。', window.EN ? ' ' : '', licence(m.licence), m.note ? '。' + m.note : '')) }))) : ''
  const W = (x.ways || []).map(wayOf).filter(Boolean)
  // 没有例图的（寄一张小画、画出来的字……），墙上那几张提到最前面
  const wall = P.length ? roll(el('div', 'row', ...P.map(p => tile(p, k)))) : ''
  page(el('div', 'way1 penp-in', el('h1', '', x.n), el('p', 'say', x.l), el('div', 'pen-top', el('div', 'pen-pic', plan(x.id) || shots || wall), el('div', '', el('section', 'rel', el('h2', '', '这样做'), el('ol', 'pens', ...x.how.map(t => el('li', '', t))), el('p', 'note', '第一次' + roughly(x.m)), x.id === 'copybig' ? el('div', 'acts', btn('放一张截图进来', () => { closeAll(); go('photo', { tap: true }) }, 'main')) : ''), x.why || x.tip || x.who ? el('section', 'rel', x.why ? el('h2', '', '为什么圆珠笔合适') : '', x.why ? el('p', '', x.why) : '', x.tip ? el('p', 'note', x.tip) : '', x.who ? el('p', 'note', x.who) : '') : '')),
    W.length ? el('section', 'rel', el('h2', '', '拿图来试'), el('div', 'acts', ...W.map((w, i) => btn(w.n, async () => (await import('./ways.js')).openWay(w.id), i ? '' : 'main')))) : '', (shots || PLAN[x.id]) && wall ? el('section', 'rel', el('h2', '', '这几张，可以看看'), wall) : '',
    el('section', 'rel', el('h2', '', '再看一样'), el('div', 'acts', btn(nx.n + '　›', () => openPen(nx.id), 'alt')))), { name: 'penp', title: el('span', 'name', '一支圆珠笔'), swap: true })
}
