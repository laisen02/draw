// 手边没有纸笔时，用手指（或触控笔、鼠标）在屏幕上画，手感像圆珠笔。
// const pen = ballpoint(canvas, {color:[36,71,196], width:2.1}); pen.undo(); pen.empty; pen.ink() → 只有墨的画布
import { Stroke, thin } from './assist.js'
export function ballpoint(canvas, opt = {}) {
  let color = opt.color || [36, 71, 196]; const base = opt.width || 2.1
  const dpr = Math.min(3, devicePixelRatio || 1); let strokes = [], cur = null, g, W = 0, H = 0
  canvas.style.touchAction = 'none'; canvas.style.userSelect = 'none'; canvas.style.webkitUserSelect = 'none'
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || opt.laid && g && w === W && h === H) return
    if (W && !opt.laid && (w !== W || h !== H)) strokes.forEach(s => s.forEach(p => { p.x *= w / W; p.y *= h / H }))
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
  // 帮手稳一点的那种画法（opt.steady，0–1；0 或不写 = 手怎么动就怎么画）。线已经理好了，每一点带着自己的轻重（p）和粗细（w）：慢的深一点、粗一点，快的浅一点、细一点
  const tone = p => { const k = Math.max(0, Math.min(.34, (1.02 - p) * .5)); return `rgb(${color.map(v => Math.round(v + (255 - v) * k)).join(',')})` }
  const ribbon = (ctx, s) => {
    if (tapped(s)) return spot(ctx, s[0]); if (s.every(p => Math.hypot(p.x - s[0].x, p.y - s[0].y) < .3)) return dot(ctx, s[0])          // 点一下就抬起来：没有长度的线，浏览器不画
    ctx.lineCap = ctx.lineJoin = 'round'; let len = 0, run = null; const gaps = []
    const S = [s[0]]; for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i], m = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4) || 1; for (let j = 1; j <= m; j++) { const u = j / m, f = k => a[k] + (b[k] - a[k]) * u; S.push({ x: f('x'), y: f('y'), p: f('p'), w: f('w') }) } } s = S          // 存的时候少存了几点，画的时候补回来
    for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i], p = (a.p + b.p) / 2, w = base * (.78 + .26 * p) * (a.w + b.w) / 2; ctx.strokeStyle = tone(p); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
      const n = Math.floor((len += Math.hypot(b.x - a.x, b.y - a.y)) / 9), r = rnd(n * 7 + 3); if (i > 3 && i < s.length - 3 && r < .05 + Math.max(0, .9 - p) * .4) { if (run?.n !== n) gaps.push(run = { n, w, o: (rnd(n * 13 + 1) - .5) * w * .7, L: [a] }); run.L.push(b) } }
    // 圆珠笔中间会留一丝白，快的时候多一点：整条画完再擦，一小段一小段地擦，不会变成一串点
    if (gaps.length) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = .5; ctx.lineCap = 'butt'; for (const { w, o, L } of gaps) { const a = L[0], b = L[L.length - 1], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, x = -(b.y - a.y) / l * o, y = (b.x - a.x) / l * o; ctx.lineWidth = w * .28; ctx.beginPath(); L.forEach((q, i) => i ? ctx.lineTo(q.x + x, q.y + y) : ctx.moveTo(q.x + x, q.y + y)); ctx.stroke() } ctx.restore() }
  }
  const pts = L => L.map(q => ({ x: q[0], y: q[1], p: q[2], w: q[3] }))
  // opt.laid（第三版的纸）。一、有帮手的时候，每一笔留着两个样子：手自己画的（raw）、理好的（calm）。opt.asis 说现在要看手自己的；一换，这一次画的全都跟着换（wear）。只在内存里，存下来的是看得到的那一个
  //   二、纸变大变小、图挪了地方，笔画不拉扯：外面说怎么摆（place），下一次落笔才真的写进每一点，来回转几次也不会越摆越小
  let view = null, spun = null; const wear = s => { if (!s.calm) return; const L = opt.asis ? s.raw : s.calm; s.length = 0; for (const p of L) s.push(p) }, every = f => { for (const s of strokes) if (s.calm) { s.raw.forEach(f); s.calm.forEach(f) } else s.forEach(f) }
  const bake = () => { if (!view) return; const { k, x, y } = view; view = null; every(p => { p.x = p.x * k + x; p.y = p.y * k + y }) }, seen = s => view ? s.map(p => ({ ...p, x: p.x * view.k + view.x, y: p.y * view.k + view.y })) : s
  // 正在画的这一笔：先把别的都留在 under 里，每一帧把它整个重画一次（刚画出来的那一小段还会动一点点）
  let under = null, asked = 0, flow = null          // flow：刚抬笔、正在慢慢理好的那一笔
  const show = L => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(under, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0); ribbon(g, pts(L)) }
  const begin = () => { under ||= document.createElement('canvas'); under.width = canvas.width; under.height = canvas.height; under.getContext('2d').drawImage(canvas, 0, 0) }
  const wet = () => { asked ||= requestAnimationFrame(() => { asked = 0; if (cur?.h) { const L = cur.h.line(); show(L); opt.ontip?.(L[L.length - 1]) } }) }
  // 抬笔：这一笔马上就记成理好的样子；看起来，是四分之一秒里慢慢过去的
  const finish = (s, t) => { const h = s.h.up(t), L = h.line(1), t0 = s[0].t, dt = s[s.length - 1].t - t0; s.h = null; s.raw = s.slice(); s.calm = pts(thin(L)).map((q, i) => ({ ...q, t: t0 + Math.min(i, dt) })); if (s.asis !== !!opt.asis) { wear(s); return redraw() } if (s.asis) return s.length > 1 && tail(g, s); wear(s); if (under.width !== canvas.width || under.height !== canvas.height) return redraw(); const ms = matchMedia('(prefers-reduced-motion: reduce)').matches || L.length > 4000 ? 0 : 250, a = performance.now(); flow = h; const f = now => { if (flow !== h) return; const u = ms ? Math.min(1, (now - a) / ms) : 1; show(h.line(u)); if (u < 1) requestAnimationFrame(f); else flow = null }; f(a) }
  const paintStroke = (ctx, s) => { if (s[0]?.w != null) return ribbon(ctx, s); if (tapped(s)) return spot(ctx, s[0]); dot(ctx, s[0]); if (s.length < 2) return; head(ctx, s); for (let i = 2; i < s.length; i++) seg(ctx, s[i - 2], s[i - 1], s[i], i); tail(ctx, s) }
  const redraw = () => { flow = null; if (!g) return; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); strokes.forEach(s => paintStroke(g, seen(s))) }
  const pt = e => { const r = canvas.getBoundingClientRect(), k = canvas.clientWidth / r.width; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k, t: e.timeStamp, p: opt.laid && e.pointerType === 'touch' ? 0 : e.pressure } }          // 手指没有轻重：有的手机一律报 1，线会粗一圈
  if (opt.laid) canvas.addEventListener('touchstart', e => e.preventDefault(), { passive: false })          // 手指很快地一甩，有的浏览器当作在滑页面：半秒里再按「退一笔」，那一下就被吃掉了。这张纸不滑，不要它当
  let sawPen = false          // 用过触控笔以后，手掌（手指）搁在纸上都不算；手掌先碰到的那一道，笔一落下就拿掉
  canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'pen') { if (!sawPen) { const n = strokes.length; strokes = strokes.filter(s => s === cur || !(s.touch && e.timeStamp - s[s.length - 1].t < 3000)); if (strokes.length < n) redraw() } sawPen = true; if (cur?.touch) { strokes.pop(); cur = null; redraw() } } else if (e.pointerType === 'touch' && (sawPen || Math.max(e.width || 0, e.height || 0) > 56)) return; if (cur || spun || e.button > 0) return; e.preventDefault(); canvas.setPointerCapture?.(e.pointerId); bake(); cur = [pt(e)]; cur.id = e.pointerId; cur.touch = e.pointerType === 'touch'; const s = opt.steady || 0; if (s) { cur.asis = !!opt.asis; if (!cur.asis) { if (flow) { show(flow.line(1)); flow = null } begin() } const z = canvas.getBoundingClientRect().width / canvas.clientWidth || 1; cur.h = new Stroke({ s, px: z, nib: base * z, finger: cur.touch, guide: opt.guide?.(z) || null }).add(cur[0].x, cur[0].y, e.timeStamp) } strokes.push(cur); dot(g, cur[0]); opt.onstart && opt.onstart() })
  canvas.addEventListener('pointermove', e => {
    if (!cur || e.pointerId !== cur.id) return; e.preventDefault()
    const more = e.getCoalescedEvents?.(), calm = cur.h && !cur.asis
    for (const ev of (more && more.length ? more : [e])) { const p = pt(ev), q = cur[cur.length - 1]; cur.h?.add(p.x, p.y, ev.timeStamp, ev.pointerType === 'pen' ? ev.pressure : 0); if (Math.hypot(p.x - q.x, p.y - q.y) < 0.8) continue; cur.push(p); if (calm) continue; if (cur.length > 2) seg(g, cur[cur.length - 3], cur[cur.length - 2], p, cur.length - 1); else head(g, cur) }
    if (calm) wet()
  })
  const end = e => { if (!cur || e.pointerId !== cur.id) return; opt.ontip?.(null); if (cur.h) finish(cur, e.timeStamp); else if (tapped(cur)) redraw(); else if (cur.length > 1) tail(g, cur); cur = null; opt.onend && opt.onend(strokes.length) }
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end)
  const ro = new ResizeObserver(fit); ro.observe(canvas); fit()
  return {
    undo() { strokes.pop(); redraw(); opt.onend && opt.onend(strokes.length) }, clear() { strokes = []; cur = null; redraw(); opt.onend && opt.onend(0) },
    drop() { if (!cur) return; strokes.pop(); cur = null; redraw(); opt.onend && opt.onend(strokes.length) }, get byPen() { return !!cur && !cur.touch }, get busy() { return !!cur }, get size() { return { W, H } }, fit,          // drop：正在画的这一笔不算（两指放大的时候）；byPen：触控笔或鼠标正在画
    get empty() { return !strokes.length }, set color(c) { color = c; redraw() }, get count() { return strokes.length },
    wear() { strokes.forEach(s => s === cur || wear(s)); redraw() },          // 「稳一点」按了：这一次画的，全都换成另一个样子
    place(v) { const o = view || { k: 1, x: 0, y: 0 }; if (Math.abs(v.k - o.k) < 1e-4 && Math.abs(v.x - o.x) < .05 && Math.abs(v.y - o.y) < .05) return; view = v; redraw() },          // 整张摆到别的地方：x → x·k + v.x
    // 看得到的笔画到哪里为止：[左, 上, 右, 下]，照落笔那时候的纸算；滑出纸外的那一点不算
    bounds(w, h) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of strokes) for (const p of s) { const x = Math.max(0, Math.min(w, p.x)), y = Math.max(0, Math.min(h, p.y)); if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y } return c < a ? null : [a, b, c, d] },
    paths: last => (last ? strokes.slice(-1) : strokes).filter(s => s !== cur).map(s => seen(s.calm || s).map(p => [p.x, p.y])),
    // 整张转过来：spin 只是转的时候看的（拿刚才那一张转），turn 才真的转 180 度，绕着纸的正中间
    spin(a) { if (!g) return; const w = canvas.width / 2, h = canvas.height / 2; if (!spun) { redraw(); spun = document.createElement('canvas'); spun.width = canvas.width; spun.height = canvas.height; spun.getContext('2d').drawImage(canvas, 0, 0) } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.translate(w, h); g.rotate(a); g.drawImage(spun, -w, -h); g.setTransform(dpr, 0, 0, dpr, 0, 0) },
    turn() { if (spun) spun.width = spun.height = 0; spun = null; bake(); every(p => { p.x = W - p.x; p.y = H - p.y }); redraw() },
    // 画到一半先放着：dump 记下所有笔画（普通的数字），load 再放回来；纸变大变小了，跟着变
    dump: () => ({ W, H, s: strokes.map(s => seen(s).map(p => [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10, Math.round(p.t), Math.round((p.p || 0) * 100) / 100, ...(p.w != null ? [Math.round(p.w * 100) / 100] : [])])) }),
    load(d) { if (!d?.s) return; const a = W / (d.W || W || 1) || 1, b = H / (d.H || H || 1) || 1; strokes = d.s.filter(s => s.length).map(s => s.map(([x, y, t, p, w]) => ({ x: x * a, y: y * b, t, p, w }))); cur = view = null; redraw(); opt.onend && opt.onend(strokes.length) },
    // 导出：trim=true 裁到墨迹边界；scale 决定清晰度
    ink({ trim = true, scale = 3, pad = 6 } = {}) {
      let x0 = 0, y0 = 0, w = W, h = H; const all = strokes.map(seen)
      if (trim && all.length) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of all) for (const p of s) { if (p.x < a) a = p.x; if (p.x > c) c = p.x; if (p.y < b) b = p.y; if (p.y > d) d = p.y } x0 = a - pad; y0 = b - pad; w = c + pad - x0; h = d + pad - y0 }       // 一点一点比，十几万个点也不怕
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale))
      const x = c.getContext('2d'); x.setTransform(scale, 0, 0, scale, -x0 * scale, -y0 * scale); all.forEach(s => paintStroke(x, s)); return { canvas: c, x: x0, y: y0, w, h, color }
    }
  }
}
// 记下来的笔画（dump 的那种）直接变成墨的画布，不用先打开画板。r：倒着画、还没转过来的，先转正
export const inkOf = (d, o = {}) => { const p = ballpoint(document.createElement('canvas'), { width: o.width || 2.2 }); p.load(d); if (d.r) p.turn(); return p.empty ? null : p.ink({ trim: true, scale: 3 }).canvas }
