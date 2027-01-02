// 点开一张图：整页。左右换图；下面是谁画的、像它的。
import { $, el, btn, roll, mem, md, reading, MOUSE, licence, allow } from './kit.js'
import { PICS, SRC, picOf } from '../pics/index.js'
import { Easel, carry } from './easel.js'
import * as store from './store.js'
import { page, start, stale, closeAll, depth, go } from './app.js'
import { tile, mineOf } from './wall.js'
import { kin } from './find.js'
import { mates } from './suggest.js'
import { openPerson } from './people.js'
import { howOf, crops } from './how.js'
import { styleOf, cross, styled, openStyle } from './styles.js'

export function openPic(key, { way, lv, opt, list = null, from = null, all = false } = {}) {
  let p = picOf(key); if (!p) return; if (lv == null && p.mine) lv = p.lv0; way ??= store.st.seen[key]?.w || store.st.kept.find(x => x.k === key)?.w || undefined; let L = (list || []).filter(k => picOf(k)), i = Math.max(0, L.indexOf(key)); const root = el('div', 'pic')
  const nameEl = el('span', 'name'), keepB = btn('', () => { const on = store.keep(p.key, undefined, E.way); face(on); stale('mine') }, 'keep'), face = on => { keepB.textContent = on ? '留着了' : '先留着'; keepB.classList.toggle('on', on); keepB.setAttribute('aria-pressed', on) }
  const E = new Easel({ p, way, lv, opt, zoom: true, named: true, all, most: () => innerWidth < 760 ? 6 : innerWidth < 1080 && innerHeight > innerWidth ? 13 : innerHeight < 880 ? 11 : 19, onstart: (p, w, l, o) => start(p, w, l, o), onswap: w => store.used(p.key, w) }), below = el('div', 'below')
  const big = MOUSE ? btn('放大', () => { const s = E.stage, on = (E.z?.scale || 1) > 1.2; on ? E.z.reset() : E.z.to(3, s.clientWidth / 2, s.clientHeight / 2) }, 'zoom') : ''; if (big) E.o.onzoom = s => { big.textContent = s > 1.2 ? '缩回去' : '放大' }          // 有鼠标的：看得见可以放大看笔触
  const tips = MOUSE ? 9 : mem('pinch') || 0, pinch = tips < 3 ? el('span', 'pinch', '两指可以放大') : ''; if (pinch) { mem('pinch', tips + 1); E.o.onzoom = s => { if (s > 1.2) { pinch.remove(); mem('pinch', 9) } } }          // 平板、手机：头三次说一声，放大过就不说了
  const prev = btn('‹', () => move(-1), 'side prev'), next = btn('›', () => move(1), 'side next'); prev.setAttribute('aria-label', '上一张'); next.setAttribute('aria-label', '下一张')
  function fill() { nameEl.textContent = p.n; face(store.isKept(p.key)); const many = L.length > 1; prev.hidden = next.hidden = !many; store.note('open', p.key); store.saw([p.key]); store.used(p.key, E.way); below.replaceChildren(...about(p, depth('pic') > 1 ? turnTo : null)); const k = p.key; store.works().then(W => { const L = W.filter(w => w.item === k && !w.extra?.learn).reverse(); if (p.key !== k || !L.length) return; below.prepend(el('section', 'rel', el('h2', '', '你画过它'), roll(el('div', 'row', ...L.slice(0, 12).map(w => { const b = btn('', async () => (await import('./mine.js')).openWork(w), 'work'); b.append(w.drew ? mineOf(w) : el('em', 'noimg', '画在本子里'), el('span', '', md(w.at))); return b }))))) }).catch(() => {}) }
  // 一路点「像它的」：第一次盖上新的一页，再点就在这一页里换，按一次「回去」就回到刚才那张，不会叠很多层
  function turnTo(k, list) { L = list; i = Math.max(0, L.indexOf(k)); p = picOf(k); root.closest('.page')?.scrollTo(0, 0); E.pickedLv = false; E.set(p); fill(); E.stage.animate?.([{ opacity: .1 }, { opacity: 1 }], { duration: 240 }) }
  function move(d) { if (L.length < 2) return; i = (i + d + L.length) % L.length; p = picOf(L[i]); const keepWay = E.way; root.closest('.page')?.scrollTo(0, 0); E.pickedLv = false; E.set(p, keepWay === 'copy' ? undefined : keepWay, undefined, carry(E.opt)); fill(); E.stage.animate?.([{ opacity: .2, transform: `translateX(${d * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' }) }
  // 手指左右一划，换下一张（放大以后就是拖着看）
  let sx = 0, sy = 0, st = 0; E.stage.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; st = e.isPrimary ? performance.now() : 0 }); E.stage.addEventListener('pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (st && performance.now() - st < 700 && (E.z?.scale || 1) < 1.05 && Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.6) move(dx < 0 ? 1 : -1) })
  const P = page(root, { name: 'pic', back: from || '回去', right: [keepB], title: nameEl, onclose: () => { E.pause(true); stale('mine') }, keys: e => { if (e.key === 'ArrowRight') move(1); else if (e.key === 'ArrowLeft') move(-1); else if (/^[1-9]$/.test(e.key)) E.K[e.key - 1] && E.to(E.K[e.key - 1].w.id); else if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') E.go.click(); else return false; return true }, state: () => ({ key: p.key, way: E.way, lv: E.lv, opt: E.opt, list: L }) })
  root.append(el('div', 'pic-in', el('div', 'big', E.stage, prev, next, big, pinch), el('div', 'ctl', E.say, E.strip, E.how, E.tweak, E.foot)), below); fill(); P.first = E.first; return P
}

// 主人自己的照片变的：可以改名字、拿掉
// 按住，看原来的照片：放开就变回线
function peekAt(p) {
  if (!p.url?.p) return ''; const b = btn('按住，看原来的照片', null, 'q'); let i = null; const on = e => { const s = b.closest('.page')?.querySelector('.stage'); if (i || !s) return; b.setPointerCapture?.(e.pointerId); i = new Image(); i.src = p.url.p; i.className = 'orig-in'; s.append(i) }, off = () => { i?.remove(); i = null }
  b.onpointerdown = on; b.onpointerup = b.onpointercancel = off; b.oncontextmenu = e => e.preventDefault(); b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!i) on(e) } }; b.onkeyup = off; b.onblur = off; return b
}
function own(p) {
  const box = el('div', 'acts'), i = el('input', 'name-in'); i.value = p.n === '我的照片' ? '' : p.n; i.placeholder = '给它起个名字'; i.maxLength = 16; i.enterKeyHint = 'done'; i.onchange = async () => { const n = i.value.trim() || '我的照片'; await store.renamePic(p.id, n); document.querySelectorAll('.pic .name').forEach(e => { e.textContent = n }); stale('mine', 'photo', 'look') }; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') i.blur() }
  const g = btn(p.me ? '重新量一量' : '照片里是人脸？先搭架子', async () => { const { openGauge } = await import('./gauge.js'); openGauge(p, () => start(p, 'build', 2, {})) }); let sure = 0; const d = btn('拿掉它', async () => { if (!sure) { sure = 1; d.textContent = '真的拿掉？再按一次'; store.meta.get('cloud').then(c => { if (sure && c && !c.mix) d.textContent = '别的设备里的也会一起拿掉。再按一次' }).catch(() => {}); setTimeout(() => { sure = 0; d.textContent = '拿掉它' }, 4000); return } await store.dropPic(p.id); closeAll(); stale('mine', 'photo', 'look') }, 'q'); box.append(i, g, peekAt(p), p.url?.p ? btn('照片再变一次', async () => { closeAll(); await go('photo'); (await import('./photo.js')).from(p) }, 'q') : '', d); return box
}

function about(p, turnTo) {
  const s = SRC[p.src], out = []; if (p.mine) out.push(el('p', 'src', '你自己的照片，' + new Date(p.at).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' }) + '变成线的。别人看不到。'), own(p))
  if (s) { const d = el('details', 'src'), w = (s.full || s.who) + (s.when ? '，' + s.when : ''); d.append(el('summary', '', w + '　' + s.tool), el('p', '', [s.artist, s.title].filter(Boolean).join('　')), allow(s.licence, s.sign) ? el('p', 'allow', allow(s.licence, s.sign)) : '', el('p', '', ...[s.holder, licence(s.licence), s.changed && '我们改了：' + s.changed].filter(Boolean).flatMap((x, i) => i ? ['　', x] : [x]))); const made = [p.k === 1 && '「几笔」', p.b && '「外形」'].filter(Boolean).join('和'); if (made) d.append(el('p', '', made + '是程序照着原画描的，不是画家画的。')); const a = el('a', '', '看原来的那一页'); a.href = p.at || s.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; if (a.href) d.append(el('p', '', a)); out.push(d) }
  const say = !p.mine && reading(p.n, s?.who); if (say) out.push(el('p', 'note read', say + '。'))
  const ST = styleOf(p), X = cross(p); if (ST) out.unshift(el('p', 'of-style', el('span', '', window.EN ? 'Style' : '画风'), btn(ST.n + '　›', () => openStyle(ST.id), 'alt')))
  const H = howOf(p.key); if (H.length) out.push(el('section', 'rel', el('h2', '', '是怎么画出来的'), roll(crops(H))))
  const K = kin(p, PICS, SRC, MOUSE ? 10 : 7, undefined, styleOf)          // 三排：同一样东西别人怎么画、线条像它的、同一个人画的
  const row = (t, L, more) => { const k = L.map(q => q.key), r = roll(el('div', 'row')); r.append(...L.map(q => { const b = tile(q, k); if (turnTo) b.onclick = () => turnTo(q.key, k); return b })); return el('section', 'rel', el('h2', '', t, more ? btn('都看看', more, 'q') : ''), r) }
  if (X && X.L.length > 2) { const k = X.L.map(x => x.p.key); out.push(el('section', 'rel', el('h2', '', `同样是${X.thing}，换个画风`), roll(el('div', 'row same', ...X.L.map(x => { const b = styled(x, k); if (turnTo) b.onclick = () => turnTo(x.p.key, k); return b }))))) } else if (K.same.length > 1) out.push(row(`同样是${K.thing}，别人怎么画`, K.same)); if (K.like.length > 2) out.push(row('线画得像它的', K.like)); if (K.mate.length > 1 && mates(K.who)) out.push(row(mates(K.who), K.mate, () => openPerson(K.who))); return out
}
