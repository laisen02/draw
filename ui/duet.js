// 「黑的是别人画的，蓝的是你画的」：画完以后放在一起的那两张，和可以存下来的那一张图（docs/15-品牌.md）
import { el, btn, signed } from './kit.js'
import { SRC, at, signOf } from '../pics/index.js'
import { mineOf } from './wall.js'
import * as store from './store.js'
const day = t => { const d = new Date(t); return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日` }
// 「葛饰北斋，1823 年」：括号里的、太长的不要
export const byline = p => { if (!p || p.mine) return p ? window.EN ? 'The lines' : '线' : ''; const s = SRC[p.src] || {}, y = (s.when || '').replace(/（[^）]*）/g, '').trim(), year = y.length > 14 ? y.match(/\d{3,4}(–\d{2,4})? ?年?/)?.[0] || '' : y; return [s.who, year].filter(Boolean).join('，') }
// 照着「几笔」画的，就和「几笔」放在一起看，不拿完整的那张来比。一步一步的不算：最后一步把整张都加上了
// 怎么画的，写在日期后面：闭着眼睛画的，不说别人不知道
const HOW = { blind: '闭着眼睛画', one: '一笔画完', flip: '倒过来画', peek: '看一眼，盖住', straight: '只用直线', dots: '只用点', fast: '越画越快' }, how = w => { const n = w.way === 'pic' && HOW[w.step]; if (!n) return ''; const e = window.EN && window.tr ? window.tr(n) : n; return window.EN ? ', ' + e[0].toLowerCase() + e.slice(1) : '，' + n }, mine = w => window.EN ? 'You, ' + new Date(w.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + how(w) : '你，' + day(w.at) + how(w)
const few = (w, p) => w.extra?.lv === 1 && p.k && w.step !== 'steps' ? 'f' : ''
export function duet(w, p) {
  const i = new Image(); i.src = at(p, few(w, p)); i.alt = p.n; i.className = 'was'; const t = signOf(p), h = how(w), cap = el('figcaption', '', h ? mine(w).slice(0, -h.length) + h.slice(0, window.EN ? 2 : 1) : mine(w), h ? el('span', 'nb', h.slice(window.EN ? 2 : 1)) : ''), box = el('div', 'two duet' + (p.w / p.h > 1.25 ? ' wide' : ''), el('figure', 'them', el('div', 'leaf', i), t ? signed(t) : el('figcaption', '', p.mine && p.url.p ? window.EN ? 'The lines' : '线' : byline(p))), el('figure', 'you', el('div', 'leaf', mineOf(w)), cap))
  if (p.mine && p.url.p) { const o = new Image(); o.src = p.url.p; o.alt = '原来的照片'; o.className = 'orig'; box.prepend(el('figure', 'them', o, el('figcaption', '', window.EN ? 'Your photo' : '照片'))); box.classList.add('three') } return box
}
// 存成一张图：1080×1350。上面黑的，下面一张白纸，纸上是蓝的。作者规定要写的那几行照抄
export async function card(w, p) {
  const W = 1080, H = 1350, M = 72, c = document.createElement('canvas'), g = c.getContext('2d'), pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src }), b = await store.bit(w.id, 'thing'); if (!b) return null
  const u = URL.createObjectURL(new Blob([b], { type: 'image/png' })), own = p.mine && p.url.p, face = window.EN ? 'CoopUI, Line, serif' : 'Line, sans-serif', [A, B] = await Promise.all([own ? pic(own) : few(w, p) ? pic(at(p, 'f')) : p.z ? pic(at(p, 'h')).catch(() => pic(at(p))) : pic(at(p)), pic(u)]); URL.revokeObjectURL(u); await Promise.all([document.fonts?.load('30px Line'), window.EN && document.fonts?.load('30px CoopUI')]).catch(() => {}); c.width = W; c.height = H; g.fillStyle = '#f4f6f3'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; g.textBaseline = 'alphabetic'
  const put = (i, x, y, w, h) => { const k = Math.min(w / i.width, h / i.height); g.drawImage(i, x + (w - i.width * k) / 2, y + (h - i.height * k) / 2, i.width * k, i.height * k) }, sign = (own ? window.EN ? 'The photo' : '照片' : signOf(p) || byline(p)).split('\n'), th = 38, y1 = 560 - (sign.length - 1) * th; put(A, M + 40, 56, W - 2 * M - 80, y1 - 100); g.font = '30px ' + face; g.fillStyle = '#181716'; sign.forEach((t, i) => g.fillText(t, M, y1 + 10 + i * th))
  const y2 = 606, h2 = 590; g.fillStyle = '#fff'; g.fillRect(M, y2, W - 2 * M, h2); g.strokeStyle = '#dbdad3'; g.lineWidth = 2; g.strokeRect(M, y2, W - 2 * M, h2); put(B, M + 50, y2 + 40, W - 2 * M - 100, h2 - 80); g.fillStyle = '#2447c4'; g.fillText(mine(w), M, y2 + h2 + 52); g.fillStyle = '#62605b'; g.textAlign = 'right'; g.font = '26px ' + face; g.fillText('画点什么', W - M, H - 48); return new Promise(ok => c.toBlob(b => ok(b && new File([b], '画点什么 ' + new Date(w.at).toLocaleDateString('sv') + '.png', { type: 'image/png' })), 'image/png'))
}
export const saveBtn = (w, p) => { let f = null; const b = btn('存成一张图', async () => { try { f ||= await card(w, p); if (f) await (await import('../shared/backup.js')).give(f) } catch (e) { console.warn(e); b.textContent = '没存好，再按一次' } }); setTimeout(() => card(w, p).then(x => { f ||= x }).catch(() => {}), 1400); return b }          // 等这一页站稳了再做，不抢着画面；先做好：手机上要按下去马上分享，等一下就不让了
