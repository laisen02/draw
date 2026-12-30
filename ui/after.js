// 画完以后：你的和原来的放在一起；下面几条路接着走。没有夸奖，没有分数。
import { el, btn, roll, signed, MOUSE } from './kit.js'
import { PICS, SRC, picOf, at, signOf } from '../pics/index.js'
import { styleOf, picsOf, openStyle } from './styles.js'
import { others as stylesFor, like as inStyle } from './restyle.js'
import { look, show, levels, LEVEL } from './paint.js'
import { waysFor, wayOf } from './verbs.js'
import { tile, mineOf } from './wall.js'
import { partner } from './easel.js'
import * as store from './store.js'
import { page, start, keyOf, closeAll, stale, go } from './app.js'
import { tries } from './mine.js'
import { kin } from './find.js'

export function openAfter(w) {
  const p = picOf(keyOf(w)), root = el('div', 'after'), has = w.how !== 'none' && !!(w.hasThing || w.thing), two = el('div', 'two'); stale('mine'); const P = page(root, { name: 'afterp', back: '回去', right: [btn('今天到这里', () => closeAll(), 'end-now')] }); P.back.hidden = true          // 「回去」和「今天到这里」去的是同一个地方，留一个就好
 
  if (has) two.append(mineOf(w)); if (p) { const i = new Image(); i.src = at(p); i.alt = p.n; i.className = has ? 'was' : ''; const t = signOf(p); two.append(t ? el('div', 'held', i, signed(t)) : i); if (p.mine && p.url.p) { const o = new Image(); o.src = p.url.p; o.alt = '原来的照片'; o.className = 'orig'; two.append(o); two.classList.add('three') } }          // 照着自己的照片画的：你的画、那张线、原来的照片，三样一起看
  root.append(el('h1', '', has ? '放在一起看看。' : '记下了，它在你的本子里。'), two)
  if (!has) root.append(el('p', 'note', MOUSE ? '以后想补一张照片，去「我的」点它。' : '以后想补拍，去「我的」点它。'))
  if (!p) return P
  const L = levels(p), lv = w.extra?.lv ?? 2, up = L.find(v => v > lv), did = w.way === 'pic' ? w.step : w.way
  if (up != null && w.way === 'pic') root.append(sec('同一张，再深一点', way(p, ['copy', 'half', 'flip', 'one'].includes(did) ? did : 'copy', up, LEVEL[up])))
  const others = waysFor(p).filter(x => x.w.id !== did && !x.room).slice(0, 6); if (others.length) { const s = sec('同一张，换个画法', ...others.map(x => way(p, x.w.id))), t = signOf(p, others.some(x => x.w.id === 'mix') && partner(p)); if (t) s.append(signed(t)); root.append(s) }
  // 刚画完一张日漫的脸，想要的多半是另一张日漫的脸：同一种画风里，简单的、没看过的先来
  const ST = styleOf(p), more = ST ? picsOf(ST.id).filter(q => q && q.key !== p.key && q.d < 3 && !store.st.seen[q.key]?.n).sort((a, b) => a.d - b.d || (b.b || 0) - (a.b || 0)).slice(0, 7) : []; if (more.length > 2) { const s = sec('再来一张「' + ST.n + '」', ...more.map(q => tile(q, more.map(x => x.key)))); s.firstChild.append(btn('怎么画', () => openStyle(ST.id), 'q')); root.append(s) }
  const had = new Set(more.length > 2 ? more.map(q => q.key) : []), K = kin(p, PICS, SRC, 9, undefined, styleOf), like = [...K.same.slice(0, 4), ...K.like].filter(q => !had.has(q.key)).slice(0, 7); if (like.length) root.append(sec('像它的另一张', ...like.map(q => tile(q, like.map(x => x.key))))); else if (p.mine) root.append(el('section', 'rel', btn('再变一张照片', () => { closeAll(); go('photo', { tap: true }) }, 'alt'))); if (has) tries(w).then(x => x && two.after(x)); return P
}
const sec = (t, ...k) => { const r = roll(el('div', 'row', ...k)); return el('section', 'rel', el('h2', '', t), r) }
function way(p, id, lv = id === 'one' ? 1 : 2, name = '') { const c = el('canvas'), b = btn('', () => start(p, id, lv, id === 'mix' ? { with: partner(p)?.key } : {}), 'way'); b.append(c, el('span', '', name || wayOf(id).n)); requestAnimationFrame(async () => { const o = { lv }; if (id === 'mix') o.other = await look(partner(p), 'small'); if (id === 'restyle') { const s = stylesFor(p)[0]; o.other = s && await look(inStyle(s, p), 'small') } show(c, id, await look(p, lv === 2 ? 'small' : 'big'), o) }); return b }
