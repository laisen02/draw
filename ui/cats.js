// 「看图」上面那一排，自己排：按住一张拖先后；× 拿下来；下面的点一下就放上去。只有主人自己动，程序不会偷偷换位置
import { el, btn, mem } from './kit.js'
import { PICS, picOf, at } from '../pics/index.js'
import { FAMS, STYLES } from '../pics/styles.js'
import { picsOf, smallFace } from './styles.js'
import { THINGS, thingOf } from './find.js'
import { sortable } from './order.js'
import { page } from './app.js'
const face = id => { const f = FAMS.find(f => f.id === id), s = f ? STYLES.find(s => s.fam === id && !s.skip) : STYLES.find(s => s.id === id); return smallFace(s)?.key }
// 一类叫什么、用哪张当封面。画风那一排：六堆、或者单独一种画风；画什么那一排：动物、人……或者 @猫
export const nameOf = (d, id) => d === 's' ? FAMS.find(f => f.id === id)?.n || STYLES.find(s => s.id === id)?.n || '' : id.replace(/^@/, '')
const faceOf = (d, id) => d === 's' ? face(id) : (id[0] === '@' ? PICS.filter(p => p.d === 1 && thingOf(p)?.k === id.slice(1)) : PICS.filter(p => p.d === 1 && p.t[0] === id))[0]?.key
export const saved = d => { const L = mem('cats')?.[d]; return Array.isArray(L) && L.length ? L : null }
const most = 10
export function openCats(d, base, done) {
  let L = saved(d) || base; const a = el('div', 'cat-g'), b = el('div', 'cat-g more'), msg = el('p', 'note'), all = d === 's' ? [...FAMS.map(f => f.id), ...STYLES.filter(s => !s.skip && picsOf(s.id).length > 3).map(s => s.id)] : [...base, ...THINGS.filter(x => x.a !== 0 && PICS.filter(p => thingOf(p) === x).length > 9).map(x => '@' + x.k)]
  const card = (id, on) => { const c = el('div', 'cat1'), i = new Image(), p = picOf(faceOf(d, id)); c.dataset.id = id; c.tabIndex = 0; i.alt = ''; i.loading = 'lazy'; i.draggable = false; if (p) i.src = at(p, 't'); else i.hidden = true; c.append(i, el('span', '', nameOf(d, id))); if (on) { const x = btn('×', () => { if (L.length < 3) { msg.textContent = '至少留两个。'; return } L = L.filter(y => y !== id); keep() }, 'x'); x.setAttribute('aria-label', '把' + nameOf(d, id) + '拿下来'); c.append(x) } else { c.setAttribute('role', 'button'); const add = () => { if (L.length >= most) { msg.textContent = '上面最多放十个。先拿下来一个。'; return } L = [...L, id]; keep() }; c.onclick = add; c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); add() } } } return c }
  const save = () => { mem('cats', { ...(mem('cats') || {}), [d]: L.join() === base.join() ? null : L }); done() }, keep = () => { msg.textContent = ''; save(); put() }, put = () => { a.replaceChildren(...L.map(id => card(id, true))); b.replaceChildren(...all.filter(id => !L.includes(id)).map(id => card(id, false))) }; put(); sortable(a, { item: '.cat1', done: ids => { L = ids; save() } })
  page(el('div', 'after cats', el('h1', '', '上面那一排'), el('p', 'note', '按住一个，拖到想放的地方。'), a, el('h2', '', '还可以放上去'), el('p', 'note', '点一下，就到上面去。'), b, msg, el('div', 'acts', btn('变回原来的', () => { L = base; keep() }, 'q'))), { name: 'catsp', back: '好了' })
}
