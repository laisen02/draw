// 换成你的东西：上面是老画里的一块，羊是空着的，背后很黑。下面照他的样子，羊换成一只杯子。
import { rng, lerp } from '../hand.js'
import { stage, pic, frame, still } from './_stage.js'
function play(canvas, opt) {
  const wide = opt.width > opt.height * 1.5, S = wide ? stage(canvas, opt, 500, 170) : stage(canvas, opt, 390, 322), { pen, u, X, Y, st, at } = S, g = pen.g, cw = 230, ch = 146, A = wide ? [10, 0] : [80, 164], B = wide ? [260, 0] : [80, 0], bx = B[0], by = B[1]
  ;(async () => {
    const im = opt.img || await pic('../img/black.webp'); if (pen.dead) return
    await pen.loop(600, t => { pen.clear(); g.save(); g.globalAlpha = t; if (im) g.drawImage(im, X(A[0]), Y(A[1] + ch), cw * u, ch * u); g.restore() }); await pen.rest(700)
    const q = (x, y) => [bx + x, by + y], cup = [[88, 104], [90, 60], [95, 30], [104, 22], [128, 20], [150, 22], [158, 30], [163, 60], [165, 104]]
    await pen.draw([
      frame(S, bx + 1, by + 1, cw - 2, ch - 2, 800),
      st(cup.map(p => q(...p)), 900, { lift: 200 }), st([q(88, 104), q(104, 111), q(127, 113), q(150, 111), q(165, 104), q(150, 97), q(127, 95), q(104, 97), q(88, 104)], 650), st([q(163, 88), q(182, 90), q(188, 70), q(178, 48), q(160, 46)], 460), st([q(164, 78), q(174, 79), q(177, 68), q(171, 57), q(161, 56)], 360)
    ])
    // 背后来回涂：都朝一边，碰到杯子就停
    const r = rng(8), inside = (x, y) => { const k = y > 104 ? 0 : (104 - y) / 84, l = lerp(88, 98, k), R = lerp(165, 156, k), rim = y >= 104 && ((x - 126.5) / 41) ** 2 + ((y - 104) / 11.5) ** 2 < 1; if (rim || (y > 18 && y <= 104 && x > l - 2 && x < R + 2)) return true; const hx = (x - 164) / 27, hy = (y - 68) / 24, d = hx * hx + hy * hy; return x > 160 && d < 1.05 && d > .28 }
    const hatch = (gap, x0, x1, y0, y1, slope, w) => { const out = []; for (let c = x0 - (y1 - y0) * slope; c < x1; c += gap * (.75 + r() * .5)) { let run = []; const cut = () => { if (run.length > 4) out.push({ ...st([], 60), raw: true, w, p: run.map(at) }); run = [] }; for (let y = y1 - r() * 5; y > y0 + r() * 7; y -= 1.4) { const x = c + (y - y0) * slope + Math.sin(y * .09 + c) * .7; if (x < x0 || x > x1 || inside(x, y)) cut(); else run.push(q(x, y)) } cut() } return out }
    await pen.rest(250); await pen.quick(hatch(4.6, 9, cw - 9, 30, ch - 9, .62, S.w * .8), 2300); await pen.quick(hatch(5.2, 9, cw - 9, 34, 112, .95, S.w * .8), 1500); await pen.quick(hatch(7, 9, 86, 34, 84, .25, S.w * .8), 500)
    await pen.draw([st([q(8, 28), q(50, 26), q(92, 28)], 260), st([q(160, 27), q(196, 26), q(cw - 8, 29)], 220), st([q(112, 12), q(150, 11), q(182, 13)], 220)]); opt.done?.()
  })()
  return pen.stop
}
export default play
export const after = still(play)
