// 从那条线上来的时候，这一间和那一页是同一本本子：同样的纸、同样一支笔画的线（照 home/paper.js 抄来的一小份）
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), dpr = () => Math.min(3, devicePixelRatio || 1)

// 线在屏幕上多高：和那一页一样。横着的手机太矮，线放到最底下，话站到旁边
export const sideways = (W, H) => W > H && H < 560
export const lineAt = (W, H) => Math.round(sideways(W, H) ? H - 20 : H - clamp(H * .335, 212, 330))

const wobble = (len, amp, seed) => { const r = rng(seed), T = [[620, 1.5], [390, 1.0], [170, .62], [74, .34], [31, .2], [17, .13]].map(([l, a]) => ({ k: Math.max(1, Math.round(len / l)) * Math.PI * 2 / len, a: a * amp, p: r() * 6.283 })); return x => { let y = 0; for (const t of T) y += Math.sin(x * t.k + t.p) * t.a; return y } }
// 一条圆珠笔线，从纸边到纸边。画在一条窄窄的画布上，线在正中间
export function drawLine(c, W, H) {
  const h = 24, d = dpr(), U = clamp(Math.min((lineAt(W, H) - 58) / 440, W / 390), .8, 1.25), y0 = wobble(5200, U * 1.05, 7), y = x => h / 2 + y0(x + 300), w = clamp(2.4 * U, 2, 3.2), r = rng(3), g = c.getContext('2d')
  c.width = Math.round(W * d); c.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#1c368f'; let lw = w
  for (let x = -6; x < W + 6; x += 9) { lw = (lw + w * (.84 + r() * .34)) / 2; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y(x)); for (let i = 1.5; i <= 9.5; i += 2) g.lineTo(x + i, y(x + i)); g.stroke() }
  g.globalCompositeOperation = 'destination-out'; for (let x = r() * 60; x < W; x += 26 + r() * 130) { const L = 4 + r() * 18, o = (r() - .5) * w * .5; g.globalAlpha = .25 + r() * .45; g.lineWidth = w * (.16 + r() * .2); g.beginPath(); g.moveTo(x, y(x) + o); for (let i = 3; i < L; i += 3) g.lineTo(x + i, y(x + i) + o); g.stroke() }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'
}
// 纸上一点点灰的纤维
export function paperURL() {
  const S = 360, d = dpr(), c = make(S * d, S * d), g = c.getContext('2d'), r = rng(41); g.scale(d, d)
  for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, a = r() * 6.3, L = 3 + r() * 9; g.strokeStyle = 'rgba(70,86,96,' + (.035 + r() * .045) + ')'; g.lineWidth = .5 + r() * .4; for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * L * .5 + r() * 2, y + oy + Math.sin(a) * L * .5 - 1, x + ox + Math.cos(a) * L, y + oy + Math.sin(a) * L); g.stroke() } }
  for (let i = 0; i < 130; i++) { g.fillStyle = 'rgba(60,76,90,' + (.03 + r() * .06) + ')'; g.fillRect(r() * S, r() * S, .7, .7) }
  return new Promise(res => c.toBlob(b => res(URL.createObjectURL(b))))
}
