// 按住一张小卡，拖一拖，换先后。手指、鼠标、触控笔都一样；键盘：选中后按左右方向键
//   sortable(box, { item: '.card', fixed: el => 固定不动的, done: ids => 存起来 })
export function sortable(box, { item, fixed = () => false, hold = 280, done }) {
  let d = null, t = 0; const cards = () => [...box.querySelectorAll(item)], ids = () => cards().map(c => c.dataset.id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  // 别的卡让开的时候，滑过去，不是一下子跳过去
  const glide = f => { const L = cards().filter(c => c !== d?.el), was = L.map(c => c.getBoundingClientRect()); f(); if (calm) return; L.forEach((c, i) => { const r = c.getBoundingClientRect(), x = was[i].left - r.left, y = was[i].top - r.top; if (x || y) c.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }) }) }
  const lift = e => { const el = d.el, r = el.getBoundingClientRect(); d.on = true; d.dx = d.x - r.left; d.dy = d.y - r.top; el.classList.add('up'); navigator.vibrate?.(12); move(d.x, d.y) }
  const put = (x, y) => { const el = d.el; el.style.transform = ''; const r = el.getBoundingClientRect(); el.style.transform = `translate(${x - d.dx - r.left}px, ${y - d.dy - r.top}px) scale(1.06)` }
  function move(x, y) { put(x, y); const L = cards(), over = L.find(c => c !== d.el && !fixed(c) && (r => x > r.left && x < r.right && y > r.top && y < r.bottom)(c.getBoundingClientRect())); if (!over || over.getAnimations().length) return; glide(() => L.indexOf(over) > L.indexOf(d.el) ? over.after(d.el) : over.before(d.el)); put(x, y) }
  const drop = keep => { clearTimeout(t); if (!d) return; const { el, on, was } = d; d = null; if (!on) return; const a = el.getBoundingClientRect(); el.classList.remove('up'); el.style.transform = ''; const b = el.getBoundingClientRect(); if (!calm) el.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 160, easing: 'ease-out' }); const eat = e => { e.stopPropagation(); e.preventDefault() }; box.addEventListener('click', eat, true); setTimeout(() => box.removeEventListener('click', eat, true), 60);          // 放手带出来的那一下不算点；之后的都算
    if (keep && ids().join() !== was) done?.(ids()) }
  box.addEventListener('pointerdown', e => { const el = e.target.closest(item); if (!el || fixed(el) || !e.isPrimary || e.button) return; d = { el, x: e.clientX, y: e.clientY, was: ids().join(), id: e.pointerId, on: false }; t = setTimeout(lift, hold) })
  addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; if (!d.on) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 9) { clearTimeout(t); d = null } return } move(e.clientX, e.clientY) })
  addEventListener('pointerup', () => drop(true)); addEventListener('pointercancel', () => drop(false))
  box.addEventListener('touchmove', e => { if (d?.on) e.preventDefault() }, { passive: false }); box.addEventListener('contextmenu', e => e.preventDefault())          // 拖着的时候，网页不要跟着滚；安卓长按不要跳出菜单
  box.addEventListener('keydown', e => { const el = e.target.closest(item), k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!el || !k || fixed(el)) return; const L = cards(), o = L[L.indexOf(el) + k]; if (!o || fixed(o)) return; e.preventDefault(); glide(() => k > 0 ? o.after(el) : o.before(el)); el.focus(); done?.(ids()) })
}
