// 折一下纸：贴着折线画半张脸，向外折好，翻过来贴在窗上描一遍，打开，是一整张脸。
import { ring, dab, io } from '../hand.js'
import { stage, sheet, still } from './_stage.js'
const HALF = [[[0, 196], [36, 194], [60, 174], [68, 140], [64, 98], [46, 56], [22, 38], [0, 34]], [[4, 196], [8, 212]], [[20, 196], [28, 212]], [[36, 193], [48, 207]], [[50, 184], [64, 194]], [[67, 146], [80, 154], [86, 138], [79, 118], [66, 116]], [[14, 158], [30, 167], [48, 158]], [[4, 150], [8, 124], [19, 110], [12, 99], [0, 100]], [[0, 92], [20, 95], [44, 84], [64, 88], [78, 104], [70, 80], [46, 68], [20, 76], [0, 82]], [[0, 60], [14, 61], [24, 65]]]
const strokes = ({ st, at, u, w }, c, s, ms) => [...HALF.map((p, i) => st(p.map(([d, y]) => [c - s * d, y]), (i === 0 ? 900 : i === 8 ? 800 : i === 5 || i === 7 ? 420 : 130) * ms, { lift: i > 0 && i < 5 ? 30 : 90 })), ring(...at([c - s * 32, 138]), 9 * u, { ms: 320 * ms, w }), dab(...at([c - s * 30, 137]), 2.6 * u, { ms: 120 * ms, w })]
function play(canvas, opt) {
  const S = stage(canvas, opt, 390, 290), { pen, u, X, Y } = S, g = pen.g, C = 195, HW = 106, HH = 232
  const layer = async s => { const c = document.createElement('canvas'), T = stage(c, { ...opt, calm: true }, 390, 290); await T.pen.draw(strokes(T, C, s, 1)); return c }
  const page = (s, k = 1, al = 1) => { g.save(); g.globalAlpha = al; g.translate(X(C), 0); g.scale(Math.max(.001, Math.abs(k)) * s, 1); sheet(g, 0, Y(HH + 2), HW * u, HH * u, 1, { fill: '#fbfbf8', line: '#8a98c4', lw: 1.3 }); g.restore() }
  const face = (c, k = 1, al = 1) => { g.save(); g.globalAlpha = al; g.translate(X(C), 0); g.scale(k, 1); g.drawImage(c, 0, 0, c.width, c.height, -X(C), 0, opt.width, opt.height); g.restore() }
  const crease = () => { g.save(); g.strokeStyle = '#8a98c4'; g.lineWidth = 1.2; g.setLineDash([5, 6]); g.beginPath(); g.moveTo(X(C), Y(HH + 2)); g.lineTo(X(C), Y(2)); g.stroke(); g.restore() }
  const pane = al => { g.save(); g.globalAlpha = al; const a = X(C - 24), b = X(C + HW + 24), t = Y(HH + 26), z = Y(-1); sheet(g, a, t, b - a, z - t, 2, { fill: 'rgba(255,246,206,.55)', line: '#8a98c4', lw: 3 * u }); g.strokeStyle = '#8a98c4'; g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo((a + b) / 2, t); g.lineTo((a + b) / 2, z); g.moveTo(a, (t + z) / 2); g.lineTo(b, (t + z) / 2); g.stroke(); g.restore() }
  ;(async () => {
    const L = await layer(1), R = await layer(-1); if (pen.dead) return
    const open = al => { pen.clear(); page(-1, 1, al); page(1, 1, al); g.globalAlpha = al; crease(); g.globalAlpha = 1 }
    await pen.loop(500, open); await pen.rest(300); await pen.draw(strokes(S, C, 1, .8)); await pen.rest(500)
    await pen.loop(750, t => { const k = Math.cos(io(t) * Math.PI); pen.clear(); if (k < 0) page(-1, k); page(-1); face(L); if (k >= 0) page(1, k) })          // 右半边折到后面
    await pen.loop(750, t => { const k = Math.cos(io(t) * Math.PI); pen.clear(); pane(io(t)); page(k >= 0 ? -1 : 1, k); face(L, k, k >= 0 ? 1 : .26) }); await pen.rest(300)   // 翻过来，贴到窗上，墨从后面透出来
    await pen.draw(strokes(S, C, -1, .42)); await pen.rest(400)
    await pen.loop(900, t => { const k = Math.cos(io(t) * Math.PI); pen.clear(); pane(1 - io(t)); if (k >= 0) page(1, k); page(1); face(R); if (k < 0) { page(-1, k); face(L, -k) } }); pen.clear(); page(-1); page(1); face(L); face(R); crease(); opt.done?.()
  })()
  return pen.stop
}
export default play
export const after = still(play)
