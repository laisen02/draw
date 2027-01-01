// 手边没有纸笔时，用手指（或触控笔、鼠标）在屏幕上画，手感像圆珠笔。
// const pen = ballpoint(canvas, {color:[36,71,196], width:2.1}); pen.undo(); pen.empty; pen.ink() → 只有墨的画布
export function ballpoint(canvas, opt = {}) {
  let color = opt.color || [36, 71, 196]; const base = opt.width || 2.1
  const dpr = Math.min(3, devicePixelRatio || 1); let strokes = [], cur = null, g, W = 0, H = 0
  canvas.style.touchAction = 'none'; canvas.style.userSelect = 'none'; canvas.style.webkitUserSelect = 'none'
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return
    if (W && (w !== W || h !== H)) strokes.forEach(s => s.forEach(p => { p.x *= w / W; p.y *= h / H }))
    W = w; H = h; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); g = canvas.getContext('2d'); redraw()
  }
  const rnd = seed => { let t = (seed * 9301 + 49297) % 233280; return t / 233280 }
  // 圆珠笔：慢的地方深一点粗一点，快的地方细一点、偶尔断墨
  const speed = (a, b) => Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, b.t - a.t)
  const seg = (ctx, a, b, c, i, v = speed(b, c)) => {
    const press = c.p > 0 && c.p !== 0.5 ? 0.55 + c.p * 0.9 : 1
    const w = base * press * (1.14 - Math.min(0.46, v * 0.17))
    const path = (dx, dy) => { ctx.beginPath(); ctx.moveTo((a.x + b.x) / 2 + dx, (a.y + b.y) / 2 + dy); ctx.quadraticCurveTo(b.x + dx, b.y + dy, (b.x + c.x) / 2 + dx, (b.y + c.y) / 2 + dy); ctx.stroke() }
    ctx.strokeStyle = `rgb(${color.join(',')})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; path(0, 0)
    // 圆珠笔中间会留一丝白，快的时候偶尔断墨
    const n = rnd(i * 7 + 3), skip = n < 0.05 + Math.min(0.2, v * 0.07)
    if (skip) { const L = Math.hypot(c.x - a.x, c.y - a.y) || 1, o = (rnd(i * 13 + 1) - 0.5) * w * 0.7; ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 0.55; ctx.lineWidth = w * 0.3; path(-(c.y - a.y) / L * o, (c.x - a.x) / L * o); ctx.restore() }
  }
  const dot = (ctx, p) => { ctx.fillStyle = `rgba(${color.join(',')},.95)`; ctx.beginPath(); ctx.arc(p.x, p.y, base * 0.72, 0, 7); ctx.fill() }
  // 一笔从落笔的那一点开始，到抬手的那一点为止：每一小段只画到两点的中间，所以头尾要各补半段，不然圆圈合不上
  const head = (ctx, s) => seg(ctx, s[0], s[0], s[1], 1), tail = (ctx, s, n = s.length) => seg(ctx, s[n - 2], s[n - 1], s[n - 1], n, speed(s[n - 2], s[n - 1]))
  // opt.tap：点一下（几乎没有动）就是一个大一点的圆点，像真的用笔尖按了一下。闭着眼睛画完，点眼睛的时候用
  const tapped = s => opt.tap && s.every(p => Math.hypot(p.x - s[0].x, p.y - s[0].y) < 5), spot = (ctx, p) => { ctx.fillStyle = `rgba(${color.join(',')},.95)`; ctx.beginPath(); ctx.arc(p.x, p.y, base * opt.tap, 0, 7); ctx.fill() }
  const paintStroke = (ctx, s) => { if (tapped(s)) return spot(ctx, s[0]); dot(ctx, s[0]); if (s.length < 2) return; head(ctx, s); for (let i = 2; i < s.length; i++) seg(ctx, s[i - 2], s[i - 1], s[i], i); tail(ctx, s) }
  const redraw = () => { if (!g) return; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); strokes.forEach(s => paintStroke(g, s)) }
  const pt = e => { const r = canvas.getBoundingClientRect(), k = canvas.clientWidth / r.width; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k, t: e.timeStamp, p: e.pressure } }
  let sawPen = false          // 用过触控笔以后，手掌（手指）搁在纸上都不算；手掌先碰到的那一道，笔一落下就拿掉
  canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'pen') { if (!sawPen) { const n = strokes.length; strokes = strokes.filter(s => s === cur || !(s.touch && e.timeStamp - s[s.length - 1].t < 3000)); if (strokes.length < n) redraw() } sawPen = true; if (cur?.touch) { strokes.pop(); cur = null; redraw() } } else if (e.pointerType === 'touch' && (sawPen || Math.max(e.width || 0, e.height || 0) > 56)) return; if (cur || e.button > 0) return; e.preventDefault(); canvas.setPointerCapture?.(e.pointerId); cur = [pt(e)]; cur.id = e.pointerId; cur.touch = e.pointerType === 'touch'; strokes.push(cur); dot(g, cur[0]); opt.onstart && opt.onstart() })
  canvas.addEventListener('pointermove', e => {
    if (!cur || e.pointerId !== cur.id) return; e.preventDefault()
    const more = e.getCoalescedEvents?.()
    for (const ev of (more && more.length ? more : [e])) { const p = pt(ev), q = cur[cur.length - 1]; if (Math.hypot(p.x - q.x, p.y - q.y) < 0.8) continue; cur.push(p); if (cur.length > 2) seg(g, cur[cur.length - 3], cur[cur.length - 2], p, cur.length - 1); else head(g, cur) }
  })
  const end = e => { if (!cur || e.pointerId !== cur.id) return; if (tapped(cur)) redraw(); else if (cur.length > 1) tail(g, cur); cur = null; opt.onend && opt.onend(strokes.length) }
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end)
  const ro = new ResizeObserver(fit); ro.observe(canvas); fit()
  return {
    undo() { strokes.pop(); redraw(); opt.onend && opt.onend(strokes.length) }, clear() { strokes = []; cur = null; redraw(); opt.onend && opt.onend(0) },
    drop() { if (!cur) return; strokes.pop(); cur = null; redraw(); opt.onend && opt.onend(strokes.length) }, get byPen() { return !!cur && !cur.touch },          // drop：正在画的这一笔不算（两指放大的时候）；byPen：触控笔或鼠标正在画
    get empty() { return !strokes.length }, set color(c) { color = c; redraw() }, get count() { return strokes.length },
    // 画到一半先放着：dump 记下所有笔画（普通的数字），load 再放回来；纸变大变小了，跟着变
    dump: () => ({ W, H, s: strokes.map(s => s.map(p => [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10, Math.round(p.t), Math.round((p.p || 0) * 100) / 100])) }),
    load(d) { if (!d?.s) return; const a = W / (d.W || W || 1) || 1, b = H / (d.H || H || 1) || 1; strokes = d.s.filter(s => s.length).map(s => s.map(([x, y, t, p]) => ({ x: x * a, y: y * b, t, p }))); cur = null; redraw(); opt.onend && opt.onend(strokes.length) },
    // 导出：trim=true 裁到墨迹边界；scale 决定清晰度
    ink({ trim = true, scale = 3, pad = 6 } = {}) {
      let x0 = 0, y0 = 0, w = W, h = H
      if (trim && strokes.length) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of strokes) for (const p of s) { if (p.x < a) a = p.x; if (p.x > c) c = p.x; if (p.y < b) b = p.y; if (p.y > d) d = p.y } x0 = a - pad; y0 = b - pad; w = c + pad - x0; h = d + pad - y0 }       // 一点一点比，十几万个点也不怕
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale))
      const x = c.getContext('2d'); x.setTransform(scale, 0, 0, scale, -x0 * scale, -y0 * scale); strokes.forEach(s => paintStroke(x, s)); return { canvas: c, x: x0, y: y0, w, h, color }
    }
  }
}
// 记下来的笔画（dump 的那种）直接变成墨的画布，不用先打开画板
export const inkOf = (d, o = {}) => { const p = ballpoint(document.createElement('canvas'), { width: o.width || 2.2 }); p.load(d); return p.empty ? null : p.ink({ trim: true, scale: 3 }).canvas }
