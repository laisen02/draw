// 四张卡共用的小零件：走回老家、他一动就换、自己传话、灯下的影子
import { hand, board, clamp } from '../hand.js'
export const dense = (P, step = 2.6) => { const o = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) } return o }
export const photo = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = new URL(src, import.meta.url).href })
// 两层：墨画在看不见的那张上，底下还能垫别的（影子、会动的猫、纸条）。under(g) 先画，over(g) 后画
export function layers(canvas, opt, w = opt.width, h = opt.height) {
  const off = board(1, 1), pen = hand(off, { width: w, height: h, calm: opt.calm }), k = pen.k, g = canvas.getContext('2d'); canvas.width = Math.round(opt.width * k); canvas.height = Math.round(opt.height * k); let raf = 0, dead = false
  const L = { pen, off, k, ink: true, under: null, over: null, paint() { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; L.under?.(g); if (L.ink) g.drawImage(off, 0, 0, w, h); L.over?.(g) }, rest() { cancelAnimationFrame(raf); raf = 0; if (!dead) L.paint() }, stop() { dead = true; cancelAnimationFrame(raf); pen.stop() } }
  const go = () => { if (dead) return; L.paint(); raf = requestAnimationFrame(go) }; if (!opt.calm) raf = requestAnimationFrame(go); return L
}
export { hand, board, clamp }
