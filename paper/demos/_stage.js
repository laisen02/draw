// 小舞台：十三张“别的玩法指过来”的卡共用。坐标：左右 0–w，上下从线往上数，0 就是线
import { hand, clamp, board } from '../hand.js'
export function stage(canvas, opt, w = 390, h = 320) {
  const { width, height, line } = opt, pen = hand(canvas, opt), u = clamp(Math.min(width / w, (height - 34) / h), .4, 1.55), x0 = (width - w * u) / 2, base = line(width / 2)
  const at = ([x, y]) => [x0 + x * u, (y < 1 ? line(x0 + x * u) : base) - y * u], W = 2.1 * clamp(u, .8, 1.25)
  // 一笔：点、多久、别的
  const st = (p, ms = 420, o = {}) => ({ p: p.map(at), ms, w: W, lift: 90, ...o })
  // 直的一笔：拐角是尖的
  const bar = (p, ms = 300, o = {}) => ({ ...st([], ms, o), raw: true, p: dense(p.map(at)) })
  return { pen, u, at, st, bar, w: W, x0, base, X: x => x0 + x * u, Y: y => base - y * u, calm: opt.calm }
}
export function dense(P, step = 2.6) { const o = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) } return o }
// 手画的卡片框：四条边，角是圆的
export function frame(S, x, y, w, h, ms = 800, r = 5) { const p = [], arc = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * 1.571; p.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]) } }; p.push([x + w * .3, y + h]); arc(x + r, y + h - r, 1.571); arc(x + r, y + r, 3.142); arc(x + w - r, y + r, 4.712); arc(x + w - r, y + h - r, 0); p.push([x + w * .27, y + h - .6]); return { raw: true, ms, w: S.w, lift: 120, p: dense(p.map(([a, b]) => S.at([a, Math.max(1, b)]))) } }
export const box = (x, y, w, h) => [[x, y + h], [x, y], [x + w, y], [x + w, y + h], [x, y + h]]
export const pic = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = new URL(src, import.meta.url).href })
// 圆角的纸
export function sheet(g, x, y, w, h, r, { fill = '#f4f6f3', line = '#5266a8', lw = 1.4, shade = 0 } = {}) { g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); if (shade) { g.shadowColor = 'rgba(40,50,70,' + shade + ')'; g.shadowBlur = 14 } if (fill) { g.fillStyle = fill; g.fill() } g.shadowColor = 'transparent'; if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke() } g.restore() }
// 没拍的时候：把画完的样子轻轻放到线上，线沉一下
export const still = (draw, w = 390) => (canvas, opt) => {
  const { width, height, line, x0, x1, H } = opt, pen = hand(canvas, opt), off = document.createElement('canvas'); let k = clamp(Math.min(1, (x1 - x0 + 60) / width), .6, 1), cx = Math.min(width / 2, x0 + 190), mx = width / 2
  let stop = null; stop = draw(off, { ...opt, calm: true, done: async () => {
    if (pen.dead) return
    // 老画那位站在左边：看看画了多宽，放到他旁边，别叠在他身上
    if (H) { const s = board(200, 200), g = s.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(off, 0, 0, 200, 200); const d = g.getImageData(0, 0, 200, 200).data; let a = 200, b = 0; for (let i = 0; i < 40000; i++) if (d[i * 4 + 3] > 12) { a = Math.min(a, i % 200); b = Math.max(b, i % 200) } const w = Math.max(20, (b - a + 1) / 200 * width); k = Math.min(.8, (x1 - x0 - 8) / w); mx = (a + b + 1) / 400 * width; cx = x0 + 6 + w * k / 2 }
    const y = line(cx), show = t => { pen.clear(); pen.g.save(); pen.g.globalAlpha = t; pen.g.translate(cx, y - (1 - t) * 10); pen.g.scale(k, k); pen.g.drawImage(off, 0, 0, off.width, off.height, -mx, -line(width / 2), width, height); pen.g.restore() }
    await pen.loop(700, show); opt.dip?.(cx); await pen.rest(500); opt.done?.() } })
  return () => { stop?.(); pen.stop() }
}
export { board }
