// 从那条线来的时候：同一张纸、同一条线（画法照 home/paper.js 和 home/main.js，房间不认识线，所以这里自己留一份）
export const INK = '#1c368f', PAPER = '#f4f6f3'
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
// 线在哪里：和那条线上一模一样。横着的手机例外：字在右边，线靠近最底下，人才够大
export const aside = (w, h) => h < 500 && w >= 560
export const lineAt = (w, h) => aside(w, h) ? h - 34 : Math.round(h < 480 ? h - clamp(h * .36, 126, 170) : h - clamp(h * .335, 212, 330))
export const unit = (w, h) => clamp(Math.min((lineAt(w, h) - 58) / 440, w / 390), .4, 1.7)

const T = (() => { const r = rng(7); return [[620, 1.5], [390, 1], [170, .62], [74, .34], [31, .2], [17, .13]].map(([l, a]) => ({ k: Math.max(1, Math.round(4200 / l)) * Math.PI * 2 / 4200, a, p: r() * 6.283 })) })(), wob = x => T.reduce((y, t) => y + Math.sin(x * t.k + t.p) * t.a, 0)
const H1 = n => { let t = Math.imul(n ^ 0x9E3779B9, 0x85ebca6b); t ^= t >>> 13; t = Math.imul(t, 0xc2b2ae35); return ((t ^ t >>> 16) >>> 0) / 4294967296 }
export const BAND = 40      // 画线的那条窄画布有多高，线在正中间
export function road(c, w, U, k = 1) {      // 圆珠笔的一条线，从左边纸边画到 k
  const dpr = Math.min(3, devicePixelRatio || 1), W = Math.round(w * dpr), H = BAND * dpr, g = c.getContext('2d'), lw0 = clamp(2.4 * U, 2, 3.2), amp = clamp(U, .8, 1.25) * 1.05, y = x => BAND / 2 + wob(x - w / 2 + 5000) * amp, x1 = -6 + (w + 12) * k
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.style.width = w + 'px'; c.style.height = BAND + 'px' } g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, BAND); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = INK; let was = lw0
  for (let i = 0, a = -6; a < x1; i++, a += 13) { g.lineWidth = was = (was + lw0 * (.84 + H1(i) * .34)) / 2; g.beginPath(); g.moveTo(a, y(a)); for (let j = 1; j <= 5; j++) { const x = Math.min(x1, a + 13 * j / 5); g.lineTo(x, y(x)) } g.stroke() }
  g.globalCompositeOperation = 'destination-out'; for (let i = 0, a = -6; a < x1; i++, a += 13) { const h = H1(i * 7 + 3), L = 4 + H1(i * 11 + 1) * 15, o = (H1(i * 5 + 2) - .5) * lw0 * .5, b = a + h * 13; if (h > .3) continue; g.globalAlpha = .3 + h * 1.2; g.lineWidth = lw0 * (.16 + h * .5); g.beginPath(); g.moveTo(b, y(b) + o); g.lineTo(b + L / 2, y(b + L / 2) + o); g.lineTo(b + L, y(b + L) + o); g.stroke() }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1
}
export function sheetTile() {      // 纸上一点点灰的纤维
  const S = 360, dpr = Math.min(2, devicePixelRatio || 1), c = document.createElement('canvas'), g = c.getContext('2d'), r = rng(41); c.width = c.height = S * dpr; g.scale(dpr, dpr)
  for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, a = r() * 6.3, L = 3 + r() * 9; g.strokeStyle = 'rgba(70,86,96,' + (.035 + r() * .045) + ')'; g.lineWidth = .5 + r() * .4; for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * L * .5 + r() * 2, y + oy + Math.sin(a) * L * .5 - 1, x + ox + Math.cos(a) * L, y + oy + Math.sin(a) * L); g.stroke() } }
  for (let i = 0; i < 130; i++) { g.fillStyle = 'rgba(60,76,90,' + (.03 + r() * .06) + ')'; g.fillRect(r() * S, r() * S, .7, .7) } return c.toDataURL()
}
