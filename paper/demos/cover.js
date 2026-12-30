// 盖住一半：报纸上有只老虎，本子盖住了它的尾巴。尾巴在本子上接着长。
import { stage, pic, sheet, still } from './_stage.js'
import { io } from '../hand.js'
export default function (canvas, opt) {
  const S = stage(canvas, opt, 390, 300), { pen, u, X, Y, st } = S, g = pen.g
  ;(async () => {
    const im = opt.img || await pic('../../line/stand/tiger.webp'); if (pen.dead) return
    const px = 32, pw = 306, ph = 268, ih = 148, iw = ih * 513 / 354, ix = 88, iy = 26, cut = ix + iw * .5
    const paper = () => {
      sheet(g, X(px), Y(ph), pw * u, ph * u - 1, 1, { line: '#b9beb8', lw: 1, fill: '#fbfbf8' }); g.fillStyle = '#c3c7c1'
      g.fillRect(X(px + 22), Y(ph - 20), 176 * u, 11 * u); for (let i = 0; i < 4; i++) g.fillRect(X(px + 22), Y(ph - 44 - i * 9), (pw - 44 - (i === 3 ? 96 : (i % 2) * 14)) * u, 2.4 * u)
      if (im) g.drawImage(im, X(ix), Y(iy + ih), iw * u, ih * u)
    }
    const book = dx => { sheet(g, X(cut + dx), Y(292), (384 - cut) * u, 292 * u - 1, [2 * u, 9 * u, 9 * u, 2 * u], { shade: .2 }) }
    const show = dx => { pen.clear(); paper(); book(dx) }
    await pen.loop(500, t => { pen.clear(); g.globalAlpha = t; paper(); g.globalAlpha = 1 }); await pen.rest(700)
    await pen.loop(1000, t => show((1 - io(t)) * 230)); await pen.rest(450)
    const a = iy + ih * .473, b = iy + ih * .402
    await pen.draw([
      st([[cut + 1, a], [cut + 26, a + 12], [cut + 46, a + 38], [cut + 58, a + 74], [cut + 82, a + 102], [cut + 116, a + 102], [cut + 130, a + 74], [cut + 116, a + 52], [cut + 97, a + 60], [cut + 96, a + 74]], 1700),
      st([[cut + 1, b], [cut + 32, b + 10], [cut + 58, b + 40], [cut + 70, b + 74], [cut + 88, b + 95], [cut + 108, b + 97], [cut + 118, b + 78], [cut + 110, b + 66], [cut + 97, b + 82]], 1500),
      ...[[22, 13, 31, 9], [42, 38, 53, 32], [52, 62, 65, 58], [63, 86, 76, 78], [84, 104, 90, 93], [112, 105, 108, 94], [128, 86, 117, 82], [120, 56, 112, 66]].map(([x, y, q, v]) => st([[cut + x, a + y - 2], [cut + (x + q) / 2 + 2, a + (y + v) / 2 - 1], [cut + q, a + v - 1]], 110, { lift: 50, w: S.w * 1.5 }))
    ])
    opt.done?.()
  })()
  return pen.stop
}
export const after = still(function (canvas, opt) { return tail(canvas, opt) })
// 报纸拿开，剩下尾巴
function tail(canvas, opt) {
  const S = stage(canvas, opt, 390, 300), { pen, st } = S, c = 130
  ;(async () => { await pen.draw([st([[c, 0], [c + 30, 4], [c + 52, 30], [c + 64, 70], [c + 88, 100], [c + 120, 98], [c + 130, 72], [c + 114, 54], [c + 98, 64]], 10), st([[c + 14, 0], [c + 44, 8], [c + 66, 36], [c + 77, 70], [c + 92, 90], [c + 110, 90], [c + 118, 74], [c + 110, 66], [c + 98, 64]], 10), ...[[41, 16, 52, 14], [55, 38, 67, 36], [62, 62, 75, 60], [74, 86, 85, 78], [98, 101, 99, 91], [126, 90, 115, 84]].map(([x, y, q, v]) => st([[c + x, y], [c + q, v]], 10, { w: S.w * 1.5 }))]); opt.done?.() })()
  return pen.stop
}
