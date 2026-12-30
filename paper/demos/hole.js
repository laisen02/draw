// 纸上剪个洞：举着它在房间里慢慢找，停在一块上，只画洞里那一块。
import { io } from '../hand.js'
import { stage, frame, box, dense, still } from './_stage.js'
const F = '#aab4d6'
// 房间：0–340 × 0–170。洞停下来那一块是台灯和杯子
const room = [box(14, 78, 72, 84), [[50, 162], [50, 78]], [[14, 122], [86, 122]], [[0, 14], [340, 14]], box(256, 104, 44, 52), [[266, 112], [276, 130], [284, 120], [294, 114]],
  [[104, 62], [262, 62]], [[104, 56], [262, 56]], [[112, 56], [112, 14]], [[254, 56], [254, 14]], [[24, 14], [24, 60], [66, 60], [66, 14]], [[24, 60], [20, 74]], [[24, 38], [66, 38]],
  [[306, 14], [300, 44], [334, 44], [328, 14]], [[316, 44], [304, 84]], [[317, 44], [320, 98]], [[318, 44], [336, 80]]]
const still_ = [[[186, 62], [186, 66], [214, 66], [214, 62]], [[199, 66], [200, 98]], [[174, 98], [184, 134], [216, 134], [226, 98], [174, 98]], [[150, 62], [147, 86], [171, 86], [168, 62]], [[147, 82], [138, 81], [138, 69], [149, 68]], [[226, 62], [228, 74], [240, 80], [252, 74], [254, 62]], [[240, 80], [242, 86]]]
const HX = 134, HY = 50, HW = 102, HH = 64
function play(canvas, opt) {
  const wide = opt.width > opt.height * 1.5, S = wide ? stage(canvas, opt, 610, 190) : stage(canvas, opt, 390, 322), { pen, u, X, Y, st, w } = S, g = pen.g, R = wide ? [0, 0] : [25, 146], K = wide ? 2.1 : 1.98, C = wide ? [380, 8] : [94, 4]
  const lines = (list, color, lw) => { g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; for (const p of list) { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(R[0] + x), Y(R[1] + y))); g.stroke() } g.restore() }
  const show = (hx, hy, al = 1) => {
    pen.clear(); g.save(); lines([...room, ...still_], F, 1.3 * u); g.globalAlpha = al
    // 中间有洞的一张纸
    const x = X(R[0] + hx), y = Y(R[1] + hy + HH), a = 30 * u; g.beginPath(); g.roundRect(x - a, y - a, HW * u + a * 2, HH * u + a * 2, 3 * u); g.roundRect(x, y, HW * u, HH * u, 5 * u); g.fillStyle = 'rgba(251,251,248,.95)'; g.shadowColor = 'rgba(40,50,70,.24)'; g.shadowBlur = 12; g.fill('evenodd'); g.shadowColor = 'transparent'; g.strokeStyle = '#5266a8'; g.lineWidth = 1.4; g.stroke(); g.beginPath(); g.roundRect(x, y, HW * u, HH * u, 5 * u); g.clip(); lines([...room, ...still_], '#3f559f', 1.5 * u); g.restore()
  }
  ;(async () => {
    await pen.loop(600, t => { pen.clear(); g.save(); g.globalAlpha = t; lines([...room, ...still_], F, 1.3 * u); g.restore() }); await pen.rest(400)
    const P = [[250, 92], [214, 96], [30, 100], [6, 90], [60, 42], [HX, HY]], n = P.length - 1
    await pen.loop(400, t => show(...P[0], t)); await pen.loop(3300, t => { const q = io(t) * n, i = Math.min(n - 1, q | 0), f = q - i, e = f * f * (3 - 2 * f); show(P[i][0] + (P[i + 1][0] - P[i][0]) * e, P[i][1] + (P[i + 1][1] - P[i][1]) * e) }); show(HX, HY); await pen.rest(500)
    // 洞里那一块，画到本子上：洞边也画一个框
    const m = ([x, y]) => [C[0] + (x - HX) * K, C[1] + (y - HY) * K], inn = ([x, y]) => x >= HX && x <= HX + HW && y >= HY && y <= HY + HH, list = [[[104, 62], [262, 62]], [[104, 56], [262, 56]], ...still_], out = []
    for (const s of list) { let run = []; const put = () => { if (run.length > 2) out.push({ ...st([], Math.max(200, run.length * 6)), raw: true, p: run.map(p => S.at(m(p))) }); run = [] }; for (const p of dense(s, 1)) inn(p) ? run.push(p) : put(); put() }
    const fw = HW * K, fh = HH * K; await pen.draw([frame(S, C[0], C[1], fw, fh), ...out]); opt.done?.()
  })()
  return pen.stop
}
export default play
export const after = still(play)
