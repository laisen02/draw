// 眼睛放到桌面那么低：近的杯子顶到天上，远的只露一点。旁边那位是老画里的人，他看见的就是这样。
import { ring } from '../hand.js'
import { stage, pic, still } from './_stage.js'
function play(canvas, opt) {
  const S = stage(canvas, opt, 390, 300), { pen, st, bar, at, u, w, X, Y } = S, g = pen.g
  ;(async () => {
    const im = opt.img || await pic('../stand/hat.webp'); if (pen.dead) return
    await pen.rest(400); await pen.draw([
      st([[34, 262], [38, 140], [46, 20], [54, 1]], 900, { lift: 200 }), st([[34, 262], [70, 276], [112, 281], [154, 276], [190, 262]], 560), st([[190, 262], [186, 140], [178, 20], [170, 1]], 800), st([[37, 252], [72, 266], [112, 270], [152, 266], [188, 252]], 480, { w: w * .8 }),
      st([[189, 218], [222, 220], [240, 186], [234, 134], [210, 104], [185, 104]], 700), st([[188, 200], [212, 200], [221, 178], [216, 142], [202, 124], [186, 123]], 560)])
    const shade = []; for (let i = 0; i < 17; i++) { const y = 10 + i * 13.5; shade.push(st([[52 + (i % 3) * 2 - y * .05, y], [80 + (i % 4) * 5 - y * .04, y + 7]], 60, { w: w * .75 })) } await pen.quick(shade, 700)
    await pen.draw([st([[183, 60], [200, 74], [222, 74], [240, 58], [240, 26], [226, 3], [202, 1], [180, 4]], 700), st([[212, 75], [214, 88], [222, 94]], 160), bar([[332, 1], [332, 44], [338, 52], [338, 60], [350, 60], [350, 52], [356, 44], [356, 1]], 500), bar([[332, 32], [356, 32]], 100), bar([[340, 104], [340, 146], [372, 146], [372, 104], [340, 104]], 360, { w: w * .7 }), bar([[356, 104], [356, 146]], 80, { w: w * .7 })])
    const c = pen.copy(), h = 84, W = h * 378 / 720; if (im) await pen.loop(600, t => { pen.clear(); g.drawImage(c, 0, 0, pen.width, pen.height); g.save(); g.globalAlpha = t; g.imageSmoothingQuality = 'high'; g.drawImage(im, X(256), Y(h), W * u, h * u); g.restore() }); opt.done?.()
  })()
  return pen.stop
}
export default play
export const after = still(play)
