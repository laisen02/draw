// 从那条线进来的时候，底下铺的纸：和那一页同一张（抄自 home/paper.js 的 paperTile、crease）
import { rng, board as canvas } from './hand.js'
// 纸：一点点灰的纤维，铺在画的下面，不碰墨。跟着手走，空白的地方也看得出纸在动
export function paperTile(dpr) {
  const S = 360, c = canvas(S * dpr, S * dpr), g = c.getContext('2d'), r = rng(41); g.scale(dpr, dpr)
  for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, a = r() * 6.3, L = 3 + r() * 9; g.strokeStyle = 'rgba(70,86,96,' + (.035 + r() * .045) + ')'; g.lineWidth = .5 + r() * .4; for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * L * .5 + r() * 2, y + oy + Math.sin(a) * L * .5 - 1, x + ox + Math.cos(a) * L, y + oy + Math.sin(a) * L); g.stroke() } }
  for (let i = 0; i < 130; i++) { g.fillStyle = 'rgba(60,76,90,' + (.03 + r() * .06) + ')'; g.fillRect(r() * S, r() * S, .7, .7) }
  return c
}
export function crease(g, x, y0, y1, k = 1) {
  const a = g.createLinearGradient(x - 30, 0, x + 34, 0)
  a.addColorStop(0, 'rgba(72,92,98,0)'); a.addColorStop(.42, 'rgba(72,92,98,' + .06 * k + ')'); a.addColorStop(.466, 'rgba(60,80,88,' + .15 * k + ')'); a.addColorStop(.478, 'rgba(255,255,255,' + .62 * k + ')'); a.addColorStop(.52, 'rgba(255,255,255,' + .3 * k + ')'); a.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = a; g.fillRect(x - 30, y0, 64, y1 - y0)
}
