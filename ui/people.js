// 画的人：喜欢谁的线，就一直看他的。每个人只出现一次，几本书合在一起。来源那一页也在这里。
import { el, btn, roll, signed, licence, outlink, columns, retry, reading } from './kit.js'
import { PICS, SRC, signOf } from '../pics/index.js'
import { whoOf } from './find.js'
import { by_ } from './suggest.js'
import { tile } from './wall.js'
import { page } from './app.js'
let all = null
// 他画画的那几年。书后来重印、重画、扫描的年份不算；只写到世纪的，照原来的字写
const years = W => {
  const own = W.map(w => w.replace(/（[^）]*）/g, '').split(/[，；]/).filter((t, i) => !i || !/印|重|描/.test(t)).join('，')), n = own.flatMap(t => t.match(/\d{4}/g) || []).map(Number), age = own.map(t => t.match(/^(约 ?)?([\d一二十]+ ?(到 ?\d+ ?)?世纪[初末]?)/)?.[2]).find(Boolean)
  if (age && !n.length) return age; if (!n.length) return ''; const a = Math.min(...n), z = Math.max(...n); return a === z ? a + ' 年' : a + '–' + z + ' 年'
}
// [{ who, pics, books, when }]，画得多的在前
export function people() {
  if (all) return all; const M = new Map(); for (const p of PICS) { const w = whoOf(p, SRC); if (!M.has(w)) M.set(w, { who: w, pics: [], books: new Set() }); const x = M.get(w); x.pics.push(p); x.books.add(SRC[p.src]) }
  for (const x of M.values()) { x.books = [...x.books]; x.when = years(x.books.map(b => b.when || '')) }
  return all = [...M.values()].sort((a, b) => b.pics.length - a.pics.length)
}
// 挑一张最能代表他的：单独一个、不太难、有感觉的
const face = x => [...x.pics].sort((a, b) => (b.b ? 1 : 0) + (b.f.includes('好笑') ? .5 : 0) - b.d * .3 - ((a.b ? 1 : 0) + (a.f.includes('好笑') ? .5 : 0) - a.d * .3))[0]
// 署名才能用的（CC BY）：许可全文要点得开
const detail = b => { const P = [b.when, b.artist, b.tool, b.holder, licence(b.licence), b.changed && '我们改了：' + b.changed].filter(Boolean); return el('p', 'note', b.url ? outlink(b.title || '看原来的', b.url) : b.title || '', ...P.flatMap(x => ['　', x])) }
export function openPerson(who) {
  const x = people().find(x => x.who === who); if (!x) return; const k = x.pics.map(p => p.key), c = columns([...x.pics].sort((a, b) => a.d - b.d), p => tile(p, k))          // 简单的在前
  const b = x.books[0], say = reading(x.who), r = el('div', 'book', el('h1', '', x.who), say ? el('p', 'note', say + '。') : '', el('p', 'lead', [b.artist, x.when, b.tool].filter(Boolean).join('　')), c, el('section', 'rel', el('h2', '', '从哪里来'), ...x.books.map(detail))); page(r, { name: 'bookp', title: el('span', 'name', by_(x.who)) })
}
// 「画法」最下面的一排人
export function faces() {
  const r = el('div', 'grid faces slide'); for (const x of people().filter(x => x.pics.length > 5)) { const p = face(x), i = new Image(), b = btn('', () => openPerson(x.who), 'verb'); i.loading = 'lazy'; i.src = new URL('../pics/' + p.set + '/t/' + p.id + '.webp' + (p.v ? '?' + p.v : ''), import.meta.url).href; i.alt = ''; retry(i); b.append(i, signed(signOf(p)), el('b', '', x.who), el('i', '', x.when)); r.append(b) } return roll(r)
}
// 来源：每一位画的人、他的每一本书；照片变线条用到的东西
export function openWho() {
  const r = el('div', 'who', el('h1', '', '这些图是谁画的'), el('p', 'lead', '画都是真人画的，没有一张是 AI 画的。「几笔」「外形」和蓝色的示范，是程序照着画描的；句子是 AI 写的。大多数图谁都可以用；有一些写着不能拿去卖，要拿去别处用，照每一张自己写的来。'))
  const lic = el('a', '', '许可全文'); lic.href = 'photo/LICENSES.txt'; lic.target = '_blank'; r.append(el('details', 'src', el('summary', '', '程序和字体用了谁的'), el('p', '', '把照片变成线：Caroline Chan 等人的 Informative Drawings（MIT）；找主角：U²-Net（Apache 2.0）；在网页里跑：TensorFlow.js（Apache 2.0）。', lic), el('p', '', '示范用的那杯茶：Lisaisanut 拍的，Wikimedia Commons，CC0。动画图的例子：东北俊子，官方公开给大家用的（zunko.jp）。字体：思源黑体、思源宋体，SIL 开放字体许可。')))
  // 三百多位，一次摆十二位，往下滑再长：一次全摆，手机要等好几秒
  const one = x => { const h = el('h2', '', x.who + (x.when ? '，' + x.when : '')), row = roll(el('div', 'row', ...x.pics.slice(0, 6).map(p => tile(p, x.pics.map(q => q.key))))); if (x.pics.length > 6) h.append(btn('都看看', () => openPerson(x.who), 'q')); return el('section', 'rel', h, row, ...(x.books.length > 2 ? [el('details', 'src', el('summary', '', '从哪里来'), ...x.books.map(detail))] : x.books.map(detail))) }
  const L = people(), box = el('div'), tail = el('p', 'end', '……'); let n = 0; const put = () => { box.append(...L.slice(n, n += 12).map(one)); if (n >= L.length) { tail.textContent = '就这些。'; io.disconnect() } }, io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { put(); if (n < L.length) { io.unobserve(tail); io.observe(tail) } } }, { rootMargin: '900px' }); r.append(box, tail); put(); io.observe(tail); page(r, { name: 'whop' })
}
