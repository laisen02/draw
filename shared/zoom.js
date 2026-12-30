// 双指放大、拖动、双击放大、滚轮。只动 transform，不和页面抢手势。
// const z = zoomable(frame, content, {max:8, onchange}); z.reset(); z.to(scale, fx, fy)
export function zoomable(frame, content, opt = {}) {
  const max = opt.max || 8, min = 1
  let s = 1, x = 0, y = 0, raf = 0
  const pts = new Map(); let last = null, tapT = 0, tapX = 0, tapY = 0, moved = false
  const hand = () => { frame.style.touchAction = opt.scroll && s <= 1.001 ? 'pan-y' : 'none' }; hand(); frame.style.overflow = 'hidden'          // opt.scroll：没放大的时候，上下滑是滑整页
  content.style.transformOrigin = '0 0'; content.style.willChange = 'transform'
  const size = () => ({ w: frame.clientWidth, h: frame.clientHeight, cw: content.offsetWidth, ch: content.offsetHeight, ox: content.offsetLeft, oy: content.offsetTop })
  const fit = () => {
    const d = size()
    // 内容比框小时居中，大时不露白边
    const lim = (v, c, f, o) => { const cs = c * s; return cs <= f ? (f - cs) / 2 - o : Math.min(-o, Math.max(f - cs - o, v)) }
    if (s <= 1.001) { s = 1; x = 0; y = 0 } else { x = lim(x, d.cw, d.w, d.ox); y = lim(y, d.ch, d.h, d.oy) }
  }
  const paint = () => { raf = 0; hand(); content.style.transform = s === 1 ? 'none' : `translate3d(${x}px,${y}px,0) scale(${s})`; opt.onchange && opt.onchange({ s, x, y, ...size() }) }
  const draw = () => { if (!raf) raf = requestAnimationFrame(paint) }
  const at = (ns, px, py) => { // 以框内点 (px,py) 为中心缩放
    ns = Math.min(max, Math.max(min, ns)); const d = size()
    const lx = (px - d.ox - x) / s, ly = (py - d.oy - y) / s
    s = ns; x = px - d.ox - lx * s; y = py - d.oy - ly * s
  }
  const ease = (ns, px, py) => {
    const s0 = s, t0 = performance.now(), D = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 260
    const step = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); at(s0 + (ns - s0) * e, px, py); if (k === 1) fit(); draw(); if (k < 1) requestAnimationFrame(step) }
    requestAnimationFrame(step)
  }
  const local = e => { const r = frame.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  const mid = () => { const a = [...pts.values()]; return a.length < 2 ? { x: a[0].x, y: a[0].y, d: 0 } : { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) } }
  frame.addEventListener('pointerdown', e => {
    if (e.target.closest('button,a,input,[data-nozoom]')) return
    frame.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, local(e)); last = mid(); if (pts.size === 1) moved = false
  })
  frame.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return
    pts.set(e.pointerId, local(e)); const m = mid()
    if (pts.size >= 2 && last.d) { at(s * m.d / last.d, m.x, m.y); x += m.x - last.x; y += m.y - last.y; moved = true }
    else { if (Math.hypot(m.x - last.x, m.y - last.y) > 3) moved = true; if (s > 1) { x += m.x - last.x; y += m.y - last.y } }
    last = m; if (s > 1) fit(); draw()
  })
  const up = e => {
    if (!pts.has(e.pointerId)) return
    const p = pts.get(e.pointerId); pts.delete(e.pointerId)
    if (pts.size) { last = mid(); return }
    if (!moved && e.type === 'pointerup') {
      const now = performance.now()
      if (now - tapT < 320 && Math.hypot(p.x - tapX, p.y - tapY) < 30) { tapT = 0; s > 1.2 ? ease(1, p.x, p.y) : ease(Math.min(max, opt.tap || 3), p.x, p.y); return }
      tapT = now; tapX = p.x; tapY = p.y; opt.ontap && opt.ontap(p)
    }
    fit(); draw()
  }
  frame.addEventListener('pointerup', up); frame.addEventListener('pointercancel', up)
  frame.addEventListener('wheel', e => { if (opt.scroll && !e.ctrlKey && s <= 1.001) return; e.preventDefault(); const p = local(e); at(s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), p.x, p.y); fit(); draw() }, { passive: false })
  frame.addEventListener('gesturestart', e => e.preventDefault())
  return { reset: () => ease(1, frame.clientWidth / 2, frame.clientHeight / 2), snap: () => { s = 1; x = y = 0; draw() }, to: ease, get scale() { return s } }
}
