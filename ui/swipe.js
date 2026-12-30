// 左右滑，换到旁边一类。内容跟着手指走，松手就换；没滑够就弹回来。
//   横着能拖的一排（.row、.chips、.slide）、打字的格子、能画的画布，自己要用左右滑，不抢。从屏幕最左、最右边滑进来的是手机自己的「返回」，也不抢。
import { CALM, clamp } from './kit.js'
const OWN = '.row, .chips, .slide, .cups, input, textarea, .stage, .pad, .free'
export function swipe(box, { go, can = () => true, name = () => '' }) {
  let x0 = 0, y0 = 0, t0 = 0, dx = 0, on = false, lock = 0, tag = null, swiped = 0; box.style.touchAction = 'pan-y pinch-zoom'
  const at = v => { box.style.transform = v ? `translateX(${v}px)` : ''; box.style.opacity = v ? clamp(1 - Math.abs(v) / innerWidth * .8, .3, 1) : '' }, off = () => { on = false; tag?.remove(); tag = null }
  box.addEventListener('pointerdown', e => { if (on || !e.isPrimary || e.pointerType === 'mouse' || e.clientX < 22 || e.clientX > innerWidth - 22 || e.target.closest(OWN)) return; on = true; lock = 0; dx = 0; x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); box.getAnimations?.().forEach(a => a.finish()) })
  box.addEventListener('pointermove', e => {
    if (!on || !e.isPrimary) return; dx = e.clientX - x0; const dy = e.clientY - y0; if (!lock) { if (Math.hypot(dx, dy) < 9) return; if (Math.abs(dx) < Math.abs(dy) * 1.5) return off(); lock = 1; try { box.setPointerCapture(e.pointerId) } catch {} tag = document.createElement('span'); tag.className = 'swipe-to'; document.body.append(tag) }
    const d = dx < 0 ? 1 : -1, ok = can(d); at(ok ? dx * .82 : dx * .18); tag.textContent = ok ? name(d) : ''; tag.classList.toggle('left', d < 0); tag.classList.toggle('sure', ok && Math.abs(dx) > 70)
  })
  const end = e => { if (!on || !e.isPrimary) return; const v = Math.abs(dx) / Math.max(1, performance.now() - t0), d = dx < 0 ? 1 : -1, ok = lock && e.type === 'pointerup' && can(d) && (Math.abs(dx) > 70 || v > .5 && Math.abs(dx) > 34); off(); if (!lock) return; swiped = performance.now(); if (ok) { at(0); slide(box, d, () => go(d)) } else { const a = box.style.transform, o = box.style.opacity; at(0); if (!CALM) box.animate([{ transform: a, opacity: o }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'ease-out' }) } }
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end); box.addEventListener('click', e => { if (performance.now() - swiped < 350) { e.preventDefault(); e.stopPropagation() } }, true)          // 滑完松手的那一下，不算点
}
// 换一类的样子：新的从旁边进来。按上面的字换，也用它
export function slide(box, d, put) { const r = put(); if (!CALM && d) box.animate([{ transform: `translateX(${d * 46}px)`, opacity: .15 }, { transform: 'none', opacity: 1 }], { duration: 230, easing: 'cubic-bezier(.2,.7,.2,1)' }); return r }
