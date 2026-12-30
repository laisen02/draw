// 手指画到一半，页面被刷新了，画要还在。
// 不存图，存每一笔走过的点：放回来以后还能一笔一笔地退。
// const log = strokes(el, box, minMove); log.list → 存起来；play(el, box, list) → 照原来的再画一遍（el 上的笔会当成真的手指）
const near = (a, b) => Math.round(a * b) / b
export function strokes(el, box, gap, changed) {
  let L = [], cur = null, id = 0
  const at = e => { const r = box.getBoundingClientRect(); return [near((e.clientX - r.left) / r.width, 1e4), near((e.clientY - r.top) / r.height, 1e4), Math.round(e.timeStamp), near(e.pressure || 0, 100)] }
  const W = () => box.getBoundingClientRect()
  const down = e => { if (cur || e.button > 0 || e.target.closest('button')) return; cur = [at(e)]; id = e.pointerId; L.push(cur) }
  const move = e => { if (!cur || e.pointerId !== id) return; const m = e.getCoalescedEvents?.(), r = W(); for (const v of (m && m.length ? m : [e])) { const p = at(v), q = cur[cur.length - 1]; if (Math.hypot((p[0] - q[0]) * r.width, (p[1] - q[1]) * r.height) < gap) continue; cur.push(p) } }
  const up = e => { if (!cur || e.pointerId !== id) return; cur = null; changed() }
  const ac = new AbortController(), o = { signal: ac.signal }; el.addEventListener('pointerdown', down, o); el.addEventListener('pointermove', move, o); el.addEventListener('pointerup', up, o); el.addEventListener('pointercancel', up, o)
  return { get list() { return L.map(s => { const t0 = s[0][2]; return s.map(p => [p[0], p[1], p[2] - t0, p[3]]) }) }, undo() { L.pop(); changed() }, off: () => ac.abort() }
}
export function play(el, box, list) {
  const r = box.getBoundingClientRect(), own = Object.prototype.hasOwnProperty.call(el, 'setPointerCapture'); el.setPointerCapture = () => {} // 假的手指没有东西可以抓
  let t = 0; const send = (type, p) => { const e = new PointerEvent(type, { pointerId: 9001, isPrimary: true, bubbles: true, cancelable: true, button: type === 'pointermove' ? -1 : 0, clientX: r.left + p[0] * r.width, clientY: r.top + p[1] * r.height, pressure: p[3], pointerType: 'touch' }); Object.defineProperty(e, 'timeStamp', { value: t + p[2] }); el.dispatchEvent(e) }
  try { for (const s of list) { if (!s?.length) continue; send('pointerdown', s[0]); for (const p of s.slice(1)) send('pointermove', p); send('pointerup', s[s.length - 1]); t += s[s.length - 1][2] + 300 } } finally { if (!own) delete el.setPointerCapture }
}
