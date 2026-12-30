// 「毛怎么画」「水怎么画」：同一样东西，几个人的画放大一小块并排看，每块半句大白话。点一块，就能照着画那一小块。
//   数据：pics/how.js（由 tools/how.py 从 content/pics/how.json 生成）
import { el, btn, roll, signed } from './kit.js'
import { HOW } from '../pics/how.js'
import { picOf, SRC, signOf } from '../pics/index.js'
import { look, sharper, PEN, SOFT } from './paint.js'
import { page } from './app.js'
const by = new Map(); for (const h of HOW) for (const i of h.items) { if (!by.has(i.k)) by.set(i.k, []); by.get(i.k).push(i) }
export const howOf = k => by.get(k) || []
// 一小块：滑到附近才画。大的那张（h/）有就用大的，笔触看得清
const near = typeof IntersectionObserver === 'function' ? new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { near.unobserve(e.target); e.target.show?.() } }, { rootMargin: '400px' }) : null
// 没拿到的时候：写上那张画叫什么
function blank(c, t) { const W = c.clientWidth, H = c.clientHeight, k = Math.min(2.5, devicePixelRatio || 1); if (!W || !H) return; c.width = W * k; c.height = H * k; const g = c.getContext('2d'); g.scale(k, k); g.fillStyle = SOFT; g.font = '14px Line, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H / 2, W - 12) }
export function crop(i) {
  const c = el('canvas'), p = picOf(i.k); if (!p) return c
  c.show = async () => { const I = await look(p, 'big'); if (!I) { blank(c, p.n); addEventListener('online', () => c.isConnected && c.show(), { once: true }); return } if (i.w < .45) await sharper(I); const W = c.clientWidth, H = c.clientHeight, k = Math.min(2.5, devicePixelRatio || 1); if (!W || !H) { near?.observe(c); return } c.width = W * k; c.height = H * k; const g = c.getContext('2d'), w0 = I.ink.naturalWidth || I.ink.width, h0 = I.ink.naturalHeight || I.ink.height, s = Math.max(c.width / (i.w * w0), c.height / (i.h * h0)), sw = c.width / s, sh = c.height / s, sx = Math.max(0, Math.min(w0 - sw, i.x * w0 + (i.w * w0 - sw) / 2)), sy = Math.max(0, Math.min(h0 - sh, i.y * h0 + (i.h * h0 - sh) / 2)); g.imageSmoothingQuality = 'high'; g.drawImage(I.ink, sx, sy, sw, sh, 0, 0, c.width, c.height); g.strokeStyle = PEN; g.globalAlpha = .28; g.lineWidth = k; g.strokeRect(k / 2, k / 2, c.width - k, c.height - k) }
  near ? near.observe(c) : c.show(); return c
}
const one = i => { const p = picOf(i.k); if (!p) return null; const b = btn('', async () => (await import('./pic.js')).openPic(i.k, { way: 'piece', opt: { cut: { x: i.x, y: i.y, w: i.w, h: i.h }, moved: true, tip: i.say } }), 'crop'); b.append(crop(i), el('span', '', i.say), signOf(p) ? signed(signOf(p)) : el('i', '', SRC[p.src]?.who || '')); return b }
export const crops = L => el('div', 'row', ...L.map(one))
export function cards() { if (!HOW.length) return null; return roll(el('div', 'grid slide', ...HOW.map(h => { const b = btn('', () => openHow(h.id), 'verb how-card'); b.append(crop(h.items[0]), signed(signOf(picOf(h.items[0].k))), el('b', '', h.n), el('i', '', h.l)); return b }))) }
// 「学画 → 按东西查」：一堆一堆分好，每堆一排
const SHELF = [['漫画的', 'meye mhair expr mhand chibi manpu speed'], ['人', 'face eye hair hand pose cloth robe shoe mask puff'], ['动物', 'fur feather scale'], ['外面的', 'tree leaf leafdots grass water rock smoke far'], ['手边的东西', 'round shine wood stone roof robot'], ['黑和花样', 'dark black pattern tangle']]
const card = h => { const b = btn('', () => openHow(h.id), 'verb how-card'); b.append(crop(h.items[0]), signed(signOf(picOf(h.items[0].k))), el('b', '', h.n), el('i', '', h.l)); return b }
export const shelves = () => el('div', '', ...SHELF.map(([n, ids]) => { const L = ids.split(' ').map(i => HOW.find(h => h.id === i)).filter(Boolean); return L.length ? el('section', 'group', el('h2', '', n), roll(el('div', 'row hows1', ...L.map(card)))) : '' }))
export function openHow(id) {
  const h = HOW.find(h => h.id === id); if (!h) return; page(el('div', 'way1', el('h1', '', h.n), el('p', 'say', h.l), el('p', 'note', '点一块，就照着画那一小块。画在本子边上，一张银行卡那么大就够。'), el('div', 'hows', ...h.items.map(one)), h.me ? el('section', 'rel', el('h2', '', '不看图，自己试'), el('p', 'say', h.me)) : ''), { name: 'howp' })
}
