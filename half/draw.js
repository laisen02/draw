// 那条线的画法，那张纸，和家里那页是同一支笔、同一张纸（从 line/line.js、home/paper.js 抄来的小工具）
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
// 有一点手抖
export function wobble(len, amp = 1, seed = 7) {
  const r = rng(seed), T = [[620, 1.5], [390, 1.0], [170, .62], [74, .34], [31, .2], [17, .13]].map(([l, a]) => ({ k: Math.max(1, Math.round(len / l)) * Math.PI * 2 / len, a: a * amp, p: r() * 6.283 }))
  return x => { let y = 0; for (const t of T) y += Math.sin(x * t.k + t.p) * t.a; return y }
}
// 圆珠笔画一条线：粗细会变，偶尔断一丝墨
export function penLine(g, x0, x1, y, w, color, seed = 3) {
  const r = rng(seed); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = color; let lw = w
  for (let x = x0; x < x1; x += 9) { lw += (w * (.84 + r() * .34) - lw) * .5; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y(x)); for (let i = 1.5; i <= 9.5; i += 2) g.lineTo(x + i, y(x + i)); g.stroke() }
  g.save(); g.globalCompositeOperation = 'destination-out'
  for (let x = x0 + r() * 60; x < x1; x += 26 + r() * 130) { const L = 4 + r() * 22, o = (r() - .5) * w * .55; g.globalAlpha = .25 + r() * .5; g.lineWidth = w * (.16 + r() * .22); g.beginPath(); g.moveTo(x, y(x) + o); for (let i = 3; i < L; i += 3) g.lineTo(x + i, y(x + i) + o); g.stroke() }
  g.restore()
}
// 纸：一点点灰的纤维，铺在最底下，不碰墨
export function paperTile(dpr) {
  const S = 360, c = document.createElement('canvas'), g = c.getContext('2d'), r = rng(41); c.width = c.height = S * dpr; g.scale(dpr, dpr)
  for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, a = r() * 6.3, L = 3 + r() * 9; g.strokeStyle = 'rgba(70,86,96,' + (.035 + r() * .045) + ')'; g.lineWidth = .5 + r() * .4; for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * L * .5 + r() * 2, y + oy + Math.sin(a) * L * .5 - 1, x + ox + Math.cos(a) * L, y + oy + Math.sin(a) * L); g.stroke() } }
  for (let i = 0; i < 130; i++) { g.fillStyle = 'rgba(60,76,90,' + (.03 + r() * .06) + ')'; g.fillRect(r() * S, r() * S, .7, .7) }
  return c
}
