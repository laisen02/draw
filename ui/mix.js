// 拼一种自己的画风：头、脸、手脚、线、影子、后面，各挑一样喜欢的，拿去画。挑的时候，就慢慢知道自己喜欢什么。
//   小块来自每种画风的「怎么一眼认出来」（content/pics/styles.json 里的 spot，a 写着说的是哪一样）
//   挑到一半退出去也记得（restyle.js 的 mixNow）；按过「用它画」的，都在「以前拼过的」（mixUsed）
import { el, btn, roll, phrase, signed, hash, CALM } from './kit.js'
import { picOf, signOf } from '../pics/index.js'
import { PARTS, bits, bitOf, sty, samples, mixNow, mixUsed } from './restyle.js'
import { crop } from './how.js'
import { works } from './store.js'
import { page } from './app.js'
export const parts = () => PARTS.map(([a, n, l]) => ({ a, n, l, L: bits(a) })).filter(x => x.L.length > 2)
// 一小块：放大的画、半句话、哪种画风
export function chipOf(b, f) { const c = btn('', f, 'crop bit'); c.append(crop(b), el('span', '', b.say), el('i', '', b.s.n), signed(signOf(picOf(b.k)))); return c }
// 拿几张适合的图去画：说到头、脸、手脚的，就给有人的图；左右滑就能换一张
export async function useMix(L) { const S = samples(sty('mix', L)); if (!L.length || !S.length) return; mixUsed(L); (await import('./pic.js')).openPic(S[0].key, { way: 'restyle', opt: { style: 'mix', mixed: L }, list: S.map(p => p.key) }) }
export function openMix(start) {
  const P = parts(); if (P.length < 2) return; const on = {}, all = new Map(), slots = el('div', 'slots'), say = el('p', 'note'), go = btn('用它画', () => { const L = list(); if (!L.length) { phrase(say, '先点一样喜欢的。'); say.classList.remove('nudge'); void say.offsetWidth; say.classList.add('nudge'); return } useMix(L) }, 'main'), clear = () => { for (const k in on) delete on[k] }
  const list = () => P.map(x => on[x.a]).filter(Boolean).map(b => b.id), put = L => { clear(); for (const i of L) { const b = bitOf(i); if (b) on[b.a] = b } }; put(start || mixNow())
  function show() {
    for (const [i, c] of all) { const y = on[i.split('.')[1].replace(/\d$/, '')]?.id === i; c.classList.toggle('on', y); c.setAttribute('aria-pressed', y) } const n = list().length; mixNow(list()); go.classList.toggle('dim', !n); phrase(say, n ? '点上面的小格，就滑回那一排。' : '每一排点一样喜欢的，不用每排都点。')
    slots.replaceChildren(...P.map(x => { const b = on[x.a], s = btn('', () => rows.get(x.a)?.scrollIntoView({ block: 'center', behavior: CALM ? 'auto' : 'smooth' }), 'slot' + (b ? ' has' : '')); s.append(b ? crop(b) : el('span', 'none'), el('i', '', x.n)); s.setAttribute('aria-label', x.n + (b ? '：' + b.say : '，还没挑')); return s }))
  }
  const pick = b => { if (on[b.a] === b) delete on[b.a]; else on[b.a] = b; show() }, day = Math.floor(Date.now() / 864e5), rows = new Map()          // 小块的先后一天换一次：退出去再进来，刚才喜欢的那块还在原来的地方
  const R = P.map(x => { const L = [...x.L].sort((a, b) => hash(a.id + day) - hash(b.id + day)), r = el('div', 'row bits', ...L.map(b => { const c = chipOf(b, () => pick(b)); all.set(b.id, c); return c })), s = el('section', 'group', el('h2', '', x.n), el('p', 'note', x.l + '。'), roll(r)); rows.set(x.a, s); return s })
  const lucky = btn('随便配一套', () => { clear(); for (const x of [...P].sort(() => Math.random() - .5).slice(0, 3)) { const b = x.L[Math.random() * x.L.length | 0]; on[x.a] = b } show(); slide() }, 'q')
  // 挑中的那一块，横着滑到中间；整页不动
  function slide() { for (const x of P) { const c = on[x.a] && all.get(on[x.a].id), r = c?.closest('.row'); if (r) r.scrollTo({ left: c.offsetLeft - r.offsetLeft - (r.clientWidth - c.offsetWidth) / 2, behavior: CALM ? 'auto' : 'smooth' }) } }
  // 以前拼过的：摆出当时那几小块，点一下就摆回来
  const past = el('div'), old = L => { const S = new Map(L.map(m => [m.join(), m])); past.replaceChildren(...(S.size ? [el('section', 'group', el('h2', '', '以前拼过的'), el('div', 'pasts', ...[...S.values()].slice(0, 8).map(m => { const B = sty('mix', m).bits, b = btn('', () => { put(m); show(); slide(); page0.root.scrollTo?.({ top: 0 }); scrollTo({ top: 0, behavior: CALM ? 'auto' : 'smooth' }) }, 'past'); b.append(...B.map(x => crop(x))); b.setAttribute('aria-label', B.map(x => x.say).join('，')); return b })))] : [])) }
  old(mixUsed()); works().then(W => old([...mixUsed(), ...[...W].reverse().map(w => w.extra?.opt?.mixed || w.opt?.mixed).filter(m => m?.length && m.some(bitOf))])).catch(() => {})
  const page0 = page(el('div', 'way1 mixp-in', el('h1', '', '拼一种自己的画风'), el('p', 'say', '画风是拆得开的。从喜欢的那几种，各借一样。'), ...R, past, el('div', 'mixbar', slots, el('div', 'mixgo', say, el('div', 'acts', go, lucky)))), { name: 'mixp', title: el('span', 'name', '画风') }); show(); if (list().length) requestAnimationFrame(slide)
}
