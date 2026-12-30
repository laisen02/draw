// 气出来一团：用力乱涂；把纸转一转；添两只眼睛、两只脚，里面本来就躲着一位。
import { hand, dab, ring, rng, clamp, io, board, smooth } from '../hand.js'
// 站起来以后的样子（中心在 0,0，高大约 1）。真正画的时候先躺着，所以下面要转回去
function tangle(seed = 5) {
  const r = rng(seed), P = [], put = (x, y) => P.push([x, y]), wob = k => (r() - .5) * k
  let a = 1; for (let i = 0; i < 175; i++) { const t = i / 175; a += .46 + r() * .16; const tilt = Math.sin(t * 9) * .9, rx = .3 + .13 * Math.sin(t * 13 + 1) + wob(.06), ry = .4 + .1 * Math.sin(t * 7), x = Math.cos(a) * rx, y = Math.sin(a) * ry; put(x * Math.cos(tilt) - y * Math.sin(tilt) + wob(.03) + .03 * Math.sin(t * 5), y * Math.cos(tilt) + x * Math.sin(tilt) + .04 + wob(.03)) }      // 一圈一圈
  for (let i = 0; i < 36; i++) { const t = i / 35, s = i % 2 ? 1 : -1, y = -.3 + t * .64 + wob(.05), half = .36 * Math.sqrt(Math.max(.1, 1 - ((y - .06) / .52) ** 2)); put(s * half * (.62 + r() * .4) + .02, y - s * (.06 + t * .12) + wob(.07)) }                                        // 来回涂
  for (let i = 0; i < 60; i++) { a += .8 + r() * .3; const q = .12 + r() * .18; put(Math.cos(a) * q + .02, Math.sin(a) * q * 1.2 + .12) }                                                                                                          // 中间再狠狠涂几下
  put(.3, .2); put(.52, .1); put(.66, -.1); put(.62, -.28)                                                                                                                                                                                      // 收笔甩出去：后来是尾巴
  return P
}
const TURN = 1.75
function body(u, cx, cy, S) { const c = Math.cos(-TURN), s = Math.sin(-TURN); return { p: smooth(tangle().map(([x, y]) => [cx + (x * c - y * s) * S, cy + (x * s + y * c) * S]), 3.2), raw: true, ms: 3300, w: 2.7 * Math.max(.85, Math.min(1.25, u)) } }
function tops(c, k, xs) {        // 从上往下找，墨从哪里开始
  const q = board(c.width, c.height), g = q.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0); return xs.map(x => { const d = g.getImageData(Math.round(x * k) - 2, 0, 5, c.height).data; let run = 0; for (let y = 0; y < c.height; y++) { let on = 0; for (let i = 0; i < 5; i++) if (d[(y * 5 + i) * 4 + 3] > 90) on++; run = on > 1 ? run + 1 : 0; if (run > 3 * k) return (y - run) / k } return 0 })
}
function face(u, c, k, cx, foot, S) {
  const xs = [cx - .13 * S, cx + .12 * S], ty = tops(c, k, xs), R = [.074 * S, .062 * S], w = 2 * Math.max(.85, Math.min(1.2, u)), out = []
  xs.forEach((x, i) => { const y = ty[i] - R[i] * .62; out.push(ring(x, y, R[i], { ms: 330, w, a: 1.4, lift: 170 })) }); xs.forEach((x, i) => out.push(dab(x + R[i] * .3, ty[i] - R[i] * .5, R[i] * .24, { ms: 130, w, lift: 90 })))
  for (const [i, x] of [[0, cx - .15 * S], [1, cx + .13 * S]]) out.push({ p: [[x, foot - .17 * S], [x + (i ? 1 : -1) * .012 * S, foot - .05 * S], [x, foot - 1.5], [x + .045 * S, foot - 3], [x + .1 * S, foot - 1]], ms: 260, w, lift: 150 })
  return out
}
function shape(opt) { const { width, height, line } = opt, u = clamp(Math.min(width / 390, height / 330), .62, 1.5), S = clamp(Math.min(width * .54, height * .52), 100, 290), cx = opt.at ?? width / 2, foot = line(cx), cy = foot - .56 * S - .07 * S; return { u, S, cx, foot, cy } }

export default function (canvas, opt) {
  const pen = hand(canvas, opt), { u, S, cx, cy, foot } = shape(opt), g = pen.g, k = pen.k
  ;(async () => {
    await pen.rest(350); await pen.draw([body(u, cx, cy, S)]); await pen.rest(650)
    // 转的是纸：四个纸角跟着一起转，看得出来
    const c = pen.copy(), a0 = 1.12 * S / 2, corner = (al, t) => { g.save(); g.globalAlpha = al; g.strokeStyle = '#5266a8'; g.lineWidth = 1.1; g.lineCap = 'round'; const L = 15 * u; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(sx * a0, sy * a0 - sy * L); g.lineTo(sx * a0, sy * a0); g.lineTo(sx * a0 - sx * L, sy * a0); g.stroke() } g.restore() }
    const show = (ang, al) => { pen.clear(); g.save(); g.translate(cx, cy); g.rotate(ang); if (al > 0) corner(al); g.drawImage(c, 0, 0, c.width, c.height, -cx, -cy, pen.width, pen.height); g.restore() }
    if (!opt.calm) { await pen.loop(260, t => show(0, t * .8)); await pen.loop(1050, t => show(TURN * io(t), .8)); await pen.loop(260, t => show(TURN, .8 * (1 - t))) }
    show(TURN, 0); await pen.rest(380); await pen.draw(face(u, canvas, k, cx, foot, S)); opt.done?.()
  })()
  return pen.stop
}
// 留在本子里：他自己站起来，蹦了两下，跑掉了
export function after(canvas, opt) {
  const { width, height, x0, x1, line } = opt, room = Math.min(x1 - x0, 190), o = { ...opt, width, height, at: x0 + room * .5 }, pen = hand(canvas, o), g = pen.g, k = pen.k, u = clamp(room / 230, .5, 1), S = 150 * u, cx = o.at, foot = line(cx), cy = foot - .63 * S
  ;(async () => {
    const calm = opt.calm; await pen.rest(200); { const t = pen.copy(); void t }
    const b = body(u, cx, cy, S), off = document.createElement('canvas'), h = hand(off, { width, height, calm: true }); await h.draw([b]); const lay = h.copy(); h.clear(); h.g.save(); h.g.translate(cx, cy); h.g.rotate(TURN); h.g.drawImage(lay, 0, 0, lay.width, lay.height, -cx, -cy, width, height); h.g.restore(); await h.draw(face(u, off, k, cx, foot, S))
    const show = (dx, dy, tilt, al = 1) => { pen.clear(); g.save(); g.globalAlpha = al; g.translate(cx + dx, line(clamp(cx + dx, 0, width)) + dy); g.rotate(tilt); g.drawImage(off, 0, 0, off.width, off.height, -cx, -foot, width, height); g.restore() }
    if (calm) { show(0, 0, 0); return opt.done?.() }
    await pen.loop(420, t => show(0, 0, 0, t)); await pen.rest(260); await pen.loop(330, t => show(0, -Math.sin(t * Math.PI) * 16 * u, 0)); opt.dip?.(cx); await pen.loop(300, t => show(0, -Math.sin(t * Math.PI) * 11 * u, 0)); opt.dip?.(cx); await pen.rest(160)
    const far = width - cx + S; await pen.loop(1250, t => { const q = t * t * (1.6 - .6 * t); show(far * q, -Math.abs(Math.sin(q * far / (26 * u))) * 9 * u, .1) }); pen.clear(); opt.done?.()
  })()
  return pen.stop
}
