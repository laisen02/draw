// “只画黑的”用的涂法：手指划一下，像握着圆珠笔来回蹭了几道，中间留着纸的缝，叠上去才黑。
// 一层是中蓝，叠两层变深，叠三层接近黑，和真的圆珠笔一样，所以大片涂满也不会变成一块蓝色塑料。
export function scribble(canvas, opt = {}) {
  const pad = opt.surface || canvas // 从框外面起笔也算
  const color = opt.color || 'rgb(66,92,188)', dpr = Math.min(3, devicePixelRatio || 1); let g, W = 0, H = 0, strokes = [], cur = null
  canvas.style.touchAction = 'none'
  const rnd = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
  const k = () => W / 350, N = 7
  const fit = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === W && h === H)) return; if (W) strokes.forEach(s => s.forEach(p => { p.x *= w / W; p.y *= h / H })); W = w; H = h; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); g = canvas.getContext('2d'); all(g, dpr) }
  // 七道线并排，方向固定（像手腕的角度），所以怎么划都像排出来的
  const seg = (c, s, i) => {
    const a = s[i - 2] || s[i - 1], b = s[i - 1], d = s[i], v = Math.hypot(d.x - b.x, d.y - b.y) / Math.max(1, d.t - b.t); c.strokeStyle = color; c.lineCap = i < 2 ? 'round' : 'butt'; c.globalCompositeOperation = 'multiply'
    for (let j = 0; j < N; j++) {
      const q = (j - (N - 1) / 2) * 3.3 * k(), r = s.seed + j * 17, ox = q * .80 + (rnd(r) - .5) * 1.7 * k(), oy = q * .60 + (rnd(r + 5) - .5) * 1.7 * k(), w = n => Math.sin(n * .35 + r) * .6 * k(), w0 = w(i - 1), w1 = w(i)
      if (rnd(r * 3 + i) < .03) continue
      c.globalAlpha = .80 + rnd(r + 2) * .16; c.lineWidth = k() * (1.72 - Math.min(.6, v * .2)) * (.8 + rnd(r + 9) * .4); c.beginPath(); c.moveTo((a.x + b.x) / 2 + ox + w0, (a.y + b.y) / 2 + oy); c.quadraticCurveTo(b.x + ox + (w0 + w1) / 2, b.y + oy, (b.x + d.x) / 2 + ox + w1, (b.y + d.y) / 2 + oy); c.stroke()
    }
    c.globalAlpha = 1
  }
  const all = (c, m) => { c.setTransform(m, 0, 0, m, 0, 0); c.clearRect(0, 0, W, H); strokes.forEach(s => { for (let i = 1; i < s.length; i++) seg(c, s, i) }) }
  const pt = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp } }
  const say = () => opt.onend && opt.onend(strokes.length)
  if (pad._off) pad._off(); const ac = new AbortController(), on = (t, f) => pad.addEventListener(t, f, { signal: ac.signal }); pad._off = () => ac.abort()
  on('pointerdown', e => { if (cur || e.button > 0 || e.target.closest('button')) return; e.preventDefault(); pad.setPointerCapture(e.pointerId); cur = [pt(e)]; cur.id = e.pointerId; cur.seed = Math.random() * 1000; strokes.push(cur) })
  on('pointermove', e => { if (!cur || e.pointerId !== cur.id) return; const more = e.getCoalescedEvents?.(); for (const v of (more && more.length ? more : [e])) { const p = pt(v), q = cur[cur.length - 1]; if (Math.hypot(p.x - q.x, p.y - q.y) < 3) continue; cur.push(p); seg(g, cur, cur.length - 1) } opt.onmove && opt.onmove() })
  const end = e => { if (!cur || e.pointerId !== cur.id) return; cur = null; say() }; on('pointerup', end); on('pointercancel', end)
  new ResizeObserver(fit).observe(canvas); fit()
  return { off: pad._off, undo() { strokes.pop(); all(g, dpr); say() }, get empty() { return !strokes.some(s => s.length > 1) }, ink({ scale = 3 } = {}) { const c = document.createElement('canvas'); c.width = Math.round(W * scale); c.height = Math.round(H * scale); all(c.getContext('2d'), scale); return { canvas: c } } }
}
