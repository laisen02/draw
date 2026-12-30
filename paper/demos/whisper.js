// 自己传话：第一格照着老猫头鹰，后面每一格只看前一格。歪一点，再歪一点，最后那个是新来的。
import { ring, dab, shaky, smooth, io, lerp } from '../hand.js'
import { layers, hand, clamp, photo, board } from './_kit.js'
// 同样的几笔，两头的位置：t=0 是猫头鹰，t=1 是猫。脚在 0，左右 -50 到 50，高 110
const A = [
  [[[-36, 58], [-45, 79], [-37, 96], [-20, 105], [0, 108], [20, 105], [36, 96], [44, 79], [36, 60]], [[-25, 57], [-37, 72], [-37, 107], [-16, 92], [0, 90], [15, 92], [35, 108], [35, 72], [25, 57]], 760],
  [[[-38, 61], [-43, 40], [-36, 18], [-22, 4]], [[-19, 55], [-27, 36], [-31, 16], [-27, 1]], 330],
  [[[37, 62], [46, 40], [40, 18], [26, 3]], [[19, 55], [28, 36], [33, 16], [28, 1]], 330],
  [[[7, 76], [4, 66], [-1, 57], [-6, 68]], [[6, 61], [0, 65], [0, 65.5], [-6, 61]], 170],
  [[[29, 54], [35, 38], [30, 20], [22, 9]], [[31, 5], [52, 7], [58, 28], [48, 42]], 230],
  [[[-25, 2], [-21, 9], [-14, 9], [-10, 1]], [[-24, 0], [-22, 9], [-9, 9], [-7, 0]], 130], [[[6, 1], [10, 9], [17, 9], [21, 2]], [[7, 0], [9, 9], [22, 9], [24, 0]], 130],
  ...[[[-22, 46], [-25, 37], [-17, 68], [-46, 73]], [[-8, 44], [-11, 35], [-17, 65], [-48, 65]], [[8, 46], [5, 37], [-17, 62], [-44, 57]], [[-15, 31], [-18, 22], [17, 68], [46, 73]], [[1, 30], [-2, 21], [17, 65], [48, 65]], [[15, 32], [12, 23], [17, 62], [44, 57]]].map(([a, b, c, d]) => [[a, b], [c, d], 60])
]
const EYE = [[[-17, 78, 9.5], [-14, 74, 5]], [[16, 79, 9.5], [13, 74, 5]]]
export function beast(t, cx, base, s, w, seed = 1) {
  const f = ([x, y]) => [cx + x * s, base - y * s], out = A.map(([a, b, ms], i) => ({ p: shaky(smooth(a.map((p, k) => f([lerp(p[0], b[k][0], t), lerp(p[1], b[k][1], t)]))), .9 * Math.min(1, s), seed * 17 + i), raw: true, ms, w: i > 6 ? w * .85 : w, lift: i ? 45 : 0 }))
  const e = EYE.flatMap(([a, b], i) => { const [x, y] = f([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]), r = lerp(a[2], b[2], t) * s; return [ring(x, y, r, { ms: 170, w, a: i, lift: 45 }), dab(x + r * .12, y + r * .1, r * .42, { ms: 90, w, lift: 30 })] }); out.splice(3, 0, ...e); return out
}
export const STEPS = [.05, .2, .4, .6, .82, 1]
export default function (canvas, opt) {
  const { width, height, line } = opt, short = height < 330, u = clamp(Math.min(width / 390, height / 420), .62, 1.5), cw = 150 * u, ch = 176 * u, n = STEPS.length, k0 = clamp(Math.min(width - 32, short ? 9999 : 620 * u) / (cw * n), .3, 1), foot = ch * .93, s = 1.2 * u, w = 2.4 * clamp(u, .85, 1.2)
  const L = layers(canvas, opt, cw * n, ch), { pen } = L; L.ink = false; let img = null, cam = -.95, z = 1, back = 0, small = null, big = null, bigA = 0, bigY = 0, oldA = 0, endA = 0
  const topBig = line(width / 2) - ch - (short ? 0 : 26 * u), topEnd = short ? line(width / 2) - ch * k0 - 1 : Math.max(16, line(width / 2) - 330 * u)
  const paper = (g, a) => { g.save(); g.globalAlpha = a; g.fillStyle = '#fbfcfa'; g.shadowColor = 'rgba(40,50,70,.22)'; g.shadowBlur = 9; g.fillRect(0, 0, cw * n, ch); g.shadowColor = 'transparent'; g.strokeStyle = '#c3cbe0'; g.lineWidth = 1.2 / z; g.setLineDash([5 / z, 5 / z]); for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(cw * i, 4); g.lineTo(cw * i, ch - 4); g.stroke() } g.restore() }
  L.under = g => {
    const e = back, x = lerp(width / 2 - (cam + .5) * cw, (width - cw * n * k0) / 2 + (short ? 48 * u : 0), e), y = lerp(topBig, topEnd, e); z = lerp(1, k0, e)
    g.save(); g.translate(x, y); g.scale(z, z); paper(g, 1); if (small && e > .5) g.drawImage(small, 0, 0, cw * n, ch); else g.drawImage(L.off, 0, 0, cw * n, ch)
    if (img && oldA > 0) { const h = 128 * s * 1.02, iw = h * img.width / img.height; g.globalAlpha = oldA; g.drawImage(img, -cw * .52 - iw / 2, foot - h * .98, iw, h) } g.restore()
    if (img && endA > 0) { const h = short ? 112 * u : 158 * u, iw = h * img.width / img.height, ox = short ? x - iw - 16 : width / 2 - 88 * u - iw / 2, oy = line(ox + iw / 2) - h; g.save(); g.globalAlpha = endA; g.imageSmoothingQuality = 'high'; g.drawImage(img, ox, oy, iw, h); g.restore() }
    if (big) { g.save(); g.globalAlpha = bigA; g.drawImage(big, 0, -bigY, width, height); g.restore() }
  }
  ;(async () => {
    img = opt.img || await photo('../stand/owl.webp'); if (pen.dead) return
    const copy = i => beast(STEPS[i], cw * (i + .5), foot, s, w, i + 3)
    await pen.loop(500, t => { oldA = t }); await pen.rest(250); await pen.loop(500, t => { cam = -.95 + .5 * io(t) }); await pen.draw(copy(0)); await pen.rest(260)
    for (let i = 1; i < n; i++) { const c0 = cam; await pen.loop(420, t => { cam = lerp(c0, i - .5, io(t)); if (i === 1) oldA = 1 - t }); await pen.quick(copy(i), [0, 1450, 1100, 900, 800, 950][i]); await pen.rest(90) }
    // 拉远看：头一个和最后一个；最后那个走下来，站到线上
    const sm = hand(board(1, 1), { width: 1, height: 1 }); sm.stop(); const c = board(1, 1), q = hand(c, { width: cw * n * k0, height: ch * k0, calm: true }); for (let i = 0; i < n; i++) q.draw(beast(STEPS[i], cw * k0 * (i + .5), foot * k0, s * k0, clamp(w * k0 * 1.5, 1.15, 2), i + 3)); await q.rest(0); small = c
    await pen.rest(300); await pen.loop(900, t => { back = io(t) }); await pen.loop(420, t => { endA = t }); await pen.rest(200)      // 老猫头鹰留在旁边：第一格要照着他画
    if (!short) { const b = board(1, 1), h = hand(b, { width, height, calm: true }); await h.draw(beast(1, width / 2 + 70 * u, line(width / 2 + 70 * u) - .5, 1.32 * u, 2.3 * clamp(u, .85, 1.25), 8)); big = b; await pen.loop(520, t => { bigA = Math.min(1, t * 1.8); bigY = 44 * u * (1 - t * t) }); await pen.loop(260, t => { bigY = Math.sin(t * Math.PI) * 5 * u }); bigY = 0 }
    L.rest(); opt.done?.()
  })()
  return L.stop
}
// 留在本子里：猫头鹰后面，一个比一个不像
export function after(canvas, opt) {
  const { x0, x1, line, H } = opt, pen = hand(canvas, opt), m = clamp(Math.floor((x1 - x0) / 62), 2, 3), W = Math.min(x1 - x0, H * .62 * m), s = Math.min(W / m / 112, H * .8 / 110), T = m === 3 ? [.3, .65, 1] : [.45, 1], list = T.flatMap((t, i) => { const x = x0 + W * (i + .5) / m; return beast(t, x, line(x) - .5, s, 1.9, i + 4) })
  ;(async () => { await pen.rest(240); await pen.quick(list, 700 * m + 300); opt.done?.() })()
  return pen.stop
}
