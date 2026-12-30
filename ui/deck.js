// 一张一张翻：一叠十张。往右划是想画，往左划是下一张。翻完，就从留下的里面挑一张来画，不会一直翻下去。
import { $, el, btn, signed, CALM } from './kit.js'
import { at, signOf } from '../pics/index.js'
import * as store from './store.js'
import * as sug from './suggest.js'
import { page, closeAll, stale } from './app.js'
import { tile } from './wall.js'

export function openDeck({ pics, L }) {
  const root = el('div', 'cards'), pile = el('div', 'pile'), say = el('p', 'line'), bar = el('div', 'dock'); let list = [], i = 0, kept = [], turn = 0, busy = false
  const no = btn('下一张', () => fly(-1)), yes = btn('先留着', () => fly(1), 'main'), open = btn('现在就画它', () => see()); bar.append(no, open, yes); root.append(pile, say, bar)
  page(root, { name: 'deck', title: el('span', 'name', '一张一张翻'), keys: e => { if (e.key === 'ArrowRight') { fly(1); return true } if (e.key === 'ArrowLeft') { fly(-1); return true } if (e.key === 'Enter' && list[i]) { see(); return true } return false } })
  const see = async () => (await import('./pic.js')).openPic(list[i].key, { list: [list[i].key] })
  function deal() { const o = sug.order({ pics, L, seen: store.st.seen, seed: Date.now() / 6e4 + turn++ * 97 | 0 }).filter(p => !store.isKept(p.key)); list = o.slice(0, 10); i = 0; kept = []; bar.hidden = false; put() }
  function put() {
    pile.replaceChildren(); if (i >= list.length) return end(); const p = list[i]; for (const q of [list[i + 1], p]) if (q) { const c = el('div', 'card'), m = new Image(); m.src = at(q); m.alt = q.n; m.draggable = false; c.append(m); pile.append(c) } const c = pile.lastChild; if (pile.children.length > 1) pile.firstChild.classList.add('next'); say.replaceChildren(p.say || p.n, signed(signOf(p))); store.saw([p.key]); hand(c)
  }
  function hand(c) { let x0 = 0, y0 = 0, dx = 0, dy = 0, t = 0; c.onpointerdown = e => { if (busy) return; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; t = performance.now(); c.setPointerCapture(e.pointerId); c.style.transition = 'none' }; c.onpointermove = e => { if (!t) return; dx = e.clientX - x0; dy = e.clientY - y0; c.style.transform = `translate(${dx}px,${dy * .25}px) rotate(${dx / 26}deg)`; c.classList.toggle('yes', dx > 60) }; c.onpointerup = c.onpointercancel = e => { if (!t) return; const v = Math.abs(dx) / Math.max(1, performance.now() - t); t = 0; c.style.transition = ''; if (Math.abs(dx) > 90 || Math.abs(dx) > 34 && v > .5) fly(dx > 0 ? 1 : -1); else { c.style.transform = ''; c.classList.remove('yes'); if (Math.abs(dx) < 6 && Math.abs(dy) < 6 && e.type === 'pointerup') see() } } }
  function fly(d) { const p = list[i], c = pile.lastChild; if (!p || busy) return; busy = true; if (d > 0) { store.keep(p.key, true); kept.push(p) } else store.note('skip', p.key); c.classList.toggle('yes', d > 0); c.style.transform = `translate(${d * innerWidth * .8}px,20px) rotate(${d * 14}deg)`; c.style.opacity = 0; setTimeout(() => { busy = false; i++; put() }, CALM ? 0 : 210) }
  function end() { if (kept.length) stale('mine'); bar.hidden = true; say.textContent = ''; const k = kept.map(p => p.key), r = el('div', 'row wrap', ...kept.map(p => tile(p, k))), b = el('div', 'endp', el('h1', '', kept.length > 1 ? '你留了这几张。现在画哪张？' : kept.length ? '你留了这一张。现在画它？' : '这一叠都不想画，也行。'), r, el('div', 'acts', kept.length === 1 ? btn('画它', async () => (await import('./pic.js')).openPic(k[0], { list: k }), 'main') : '', btn('再翻一叠', deal, kept.length ? '' : 'main'), btn('够了', () => closeAll(), 'q'))); pile.append(b) }
  deal()
}
