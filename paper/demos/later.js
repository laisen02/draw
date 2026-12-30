// 过几天翻回来：伸着手的人还在，给他一把伞。画过“伸着手的人”的，站出来的就是你画的那一位。
import { clamp } from '../hand.js'
import { stage, still } from './_stage.js'
import { figure } from './hand.js'
import { list, get, fromPNG } from '../../shared/room.js'
async function yours(opt) {
  if (opt.own?.self) return opt.own.self
  try { const w = (await list()).filter(w => w.way === 'paper' && w.item === 'hand' && w.hasSelf).pop(); return w ? await fromPNG((await get(w.id)).self) : null } catch { return null }
}
const umbrella = ({ st }, x, y) => { const p = (a, b) => [x + a, y + b]; return [
  st([p(-66, 92), p(-54, 126), p(-28, 146), p(0, 152), p(28, 146), p(54, 126), p(66, 92)], 850, { lift: 260 }),
  ...[[-66, -40], [-40, -13], [-13, 13], [13, 40], [40, 66]].map(([a, b]) => st([p(a, 92), p((a + b) / 2, 102), p(b, 92)], 170, { lift: 40 })),
  st([p(0, 152), p(-26, 128), p(-40, 92)], 220), st([p(0, 152), p(26, 128), p(40, 92)], 220), st([p(0, 160), p(0, 152)], 60, { lift: 50 }), st([p(0, 98), p(0, 40), p(-1, -22), p(-8, -30), p(-15, -22)], 600)
] }
const drops = ({ st }) => [[12, 270], [32, 236], [16, 200], [36, 168], [10, 138], [30, 104], [14, 66], [36, 34], [306, 268], [334, 244], [360, 270], [314, 200], [346, 180], [372, 214], [322, 134], [364, 144], [340, 96], [374, 82], [318, 62], [352, 42]].map(([x, y]) => st([[x, y], [x + 5, y - 17]], 60, { lift: 20 }))
function play(canvas, opt) {
  const S = stage(canvas, opt, 390, 326), { pen, X, Y, u } = S, g = pen.g
  ;(async () => {
    const me = await yours(opt); if (pen.dead) return; let x = 119, y = 158
    if (me) { const a = me.width / me.height; let h = 196, w = h * a; if (w > 210) { w = 210; h = w / a } const px = 378 - w, py = 0; await pen.loop(700, t => { pen.clear(); g.save(); g.globalAlpha = t; g.imageSmoothingQuality = 'high'; g.drawImage(me, X(px), Y(py + h), w * u, h * u); g.restore() }); x = clamp(px - 40, 74, 150); y = 60 }
    else { const off = document.createElement('canvas'), T = stage(off, { ...opt, calm: true }, 390, 326); await T.pen.draw(figure(T)); if (pen.dead) return; await pen.loop(700, t => { pen.clear(); g.save(); g.globalAlpha = t; g.drawImage(off, 0, 0, off.width, off.height, 0, 0, opt.width, opt.height); g.restore() }) }
    await pen.rest(1100); await pen.draw(umbrella(S, x, y)); await pen.rest(200); await pen.quick(drops(S), 700); opt.done?.()
  })()
  return pen.stop
}
export default play
export const after = still(play)
