// 在屏幕上画的时候：两根手指把纸放大、拖着走，眼睛、睫毛这种小地方才画得进去。一根手指还是画。
//   第二根手指要在半秒里跟上才算；画到一半，手掌碰到的不算。用触控笔画着的时候也不算
import { btn, clamp, el, mem, MOUSE } from './kit.js'
export function paperZoom(box, c, pen) {
  let s = 1, x = 0, y = 0, two = null; const T = new Map(), back = btn('缩回去', () => put(1, 0, 0), 'undo fit'); back.hidden = true; box.append(back)
  const n = mem('pinch2') || 0, lay = box.querySelector('.laid'), tip = n < 3 && pen.empty ? !n && lay && !lay.hidden && lay.classList.contains('on') ? el('span', 'pinch long', '照着淡淡的线描。想要一张白纸，按「垫着图」。') : el('span', 'pinch', MOUSE ? '画在这里' : '画在这里。两指可以放大') : null; if (tip) box.addEventListener('pointerdown', () => tip.remove(), { once: true }); if (tip) { mem('pinch2', n + 1); box.append(tip) }
  function put(S, X, Y) { const w = box.clientWidth, h = box.clientHeight; s = S < 1.06 ? 1 : Math.min(4, S); x = clamp(X, w - w * s, 0); y = clamp(Y, h - h * s, 0); for (const q of [c, box.querySelector('.under')]) if (q) { q.style.transformOrigin = '0 0'; q.style.transform = s === 1 ? '' : `translate(${x}px, ${y}px) scale(${s})` } back.hidden = s === 1 }
  const at = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left - box.clientLeft, e.clientY - r.top - box.clientTop] }, see = () => { const [a, b] = [...T.values()].map(q => q.p); return { d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] } }
  box.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || e.target.closest('button') || Math.max(e.width || 0, e.height || 0) > 56) return; T.set(e.pointerId, { p: at(e), t: e.timeStamp })
    if (T.size !== 2 || pen.byPen) return; const [a, b] = [...T.values()]; if (Math.abs(a.t - b.t) > 500) return; pen.drop(); two = { ...see(), s, x, y }          // 第一根手指刚点下去的那一点，拿掉
  })
  box.addEventListener('pointermove', e => { const q = T.get(e.pointerId); if (!q) return; q.p = at(e); if (!two || T.size !== 2) return; const v = see(), S = clamp(two.s * v.d / two.d, 1, 4); put(S, v.m[0] - (two.m[0] - two.x) / two.s * S, v.m[1] - (two.m[1] - two.y) / two.s * S); if (tip && s > 1.2) { tip.remove(); mem('pinch2', 9) } })
  for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, e => { T.delete(e.pointerId); if (T.size < 2) two = null })
  let w = 0; new ResizeObserver(() => { if (w && box.clientWidth && Math.abs(box.clientWidth - w) > 2 && s > 1) put(1, 0, 0); w = box.clientWidth || w }).observe(box)
}
