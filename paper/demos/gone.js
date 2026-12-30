// 他走了：一顶帽子放在线上，脚印从旁边走开，越走越小。
import { stage, still } from './_stage.js'
function play(canvas, opt) {
  const S = stage(canvas, opt, 390, 290), { pen, st, w } = S, prints = []
  // 一只脚印：前掌一圈，后跟一圈
  const foot = (x, y, k, a, side) => { const c = Math.cos(a), s = Math.sin(a), q = (p, q) => [x + (p * c - q * s) * k + -s * side * 7 * k, y + (p * s + q * c) * k * .8 + c * side * 7 * k * .8], loop = (cx, rx, ry) => Array.from({ length: 9 }, (_, i) => { const t = i / 8 * 6.5; return q(cx + Math.cos(t) * rx, Math.sin(t) * ry) }); return [st(loop(4, 11, 5.2), 150, { w: w * Math.max(.55, k * .8), lift: 40 }), st(loop(-13, 4, 4), 90, { w: w * Math.max(.55, k * .8), lift: 20 })] }
  const way = [[186, 20], [222, 32], [254, 42], [282, 56], [303, 74], [312, 94], [310, 111], [300, 121], [287, 137], [277, 152], [274, 166], [277, 178], [284, 188], [292, 196], [299, 203]]
  way.forEach(([x, y], i) => { const n = way[i + 1] || [x + 6, y + 5], k = 1.45 * Math.pow(.84, i); prints.push(foot(x, y, k, Math.atan2(n[1] - y, n[0] - x), i % 2 ? 1 : -1)) })
  ;(async () => {
    await pen.rest(450); await pen.draw([
      st([[30, 14], [44, 6], [88, 2], [132, 6], [147, 15], [134, 20], [118, 17]], 800, { lift: 200 }), st([[30, 14], [40, 21], [56, 18]], 180), st([[56, 17], [53, 44], [60, 66], [86, 73], [112, 67], [121, 46], [118, 17]], 900), st([[55, 27], [86, 21], [120, 27]], 320), st([[54, 36], [86, 30], [120, 36]], 320)])
    const band = []; for (let i = 0; i < 16; i++) { const x = 57 + i * 4.1, d = 4.5 * (1 - ((x - 88) / 34) ** 2); band.push(st([[x, 35 - d], [x + 2, 27 - d]], 40)) } await pen.quick(band, 500); await pen.rest(300)
    for (let i = 0; i < prints.length; i++) await pen.draw(i < 4 ? prints[i] : prints[i].map(s => ({ ...s, ms: s.ms * .6, lift: 24 }))); opt.done?.()
  })()
  return pen.stop
}
export default play
export const after = still(play)
