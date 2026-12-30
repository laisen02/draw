// 同一张照片，换一种画风：用已经描好的线（完整 S2、外形）和照片的明暗，重新上一遍墨。纯计算；没有的东西不会多画出来。
//   restyle(id, R) → Float32Array（1 = 墨）。R 是 draw() 返回的 style 那一包：{ W, H, lines, edge, pl, pe, L 亮度, M 主角遮罩或 null }
//   截图来的画（own.js 的 pack）多两样：own 画家自己的线，直接用，不重新上墨；dot 涂实的眼珠、鼻子，哪一种画风都要在
import { ink, reseed, rnd, blur } from './pen.js'
import { clamp, step, guided, parts } from './pic.js'
export const STYLES = [{ id: 'manga', n: '日漫' }, { id: 'comic', n: '欧美漫画' }, { id: 'clean', n: '干净的线' }, { id: 'wood', n: '老版画' }, { id: 'cross', n: '交叉线' }, { id: 'stip', n: '只用点' }]
const flat = (s, k = 1) => s.w ? { ...s, w: null, k } : s          // 不要原来的轻重，一样粗
export function restyle(id, { W, H, lines, edge, pl, pe, L, M, own = null, dot = null, page = false }) {
  reseed(7); const n = W * H, A = new Float32Array(n), D = new Float32Array(n), inn = i => !M || M[i] > .5; for (let i = 0; i < n; i++) D[i] = 1 - L[i]
  const T = blur(guided(D, D, W, H, 7, .006), W, H, 1.8), h = new Float64Array(256); let all = 0; for (let i = 0; i < n; i++) if (inn(i)) { h[clamp(Math.round(T[i] * 255), 0, 255)]++; all++ } const q = c => { let s = 0; for (let i = 255; i >= 0; i--) { s += h[i]; if (s >= c * all) return i / 255 } return 0 }
  // 线很挤的地方（眼睛、嘴、字）：不要整块涂黑，涂了就看不见了
  const fine = new Float32Array(n); for (const s of lines) ink(fine, W, H, s, { r: 1.3, ...pl }); const busy = blur(fine, W, H, 8), clear = i => 1 - step(busy[i], .3, .42)
  // 比 th 暗的地方：边修圆，太小的不要。返回 0–1，边上是软的
  const zone = (th, least = .0012, s = 2.6, open = false) => { const B = new Float32Array(n); for (let i = 0; i < n; i++) B[i] = T[i] > th && inn(i) ? (open ? clear(i) : 1) : 0; const R = blur(B, W, H, s), P = parts(R.map(v => v > .5 ? 1 : 0), W, H), bad = new Set(P.list.filter(c => c.n < n * least).map(c => c.id)); for (let i = 0; i < n; i++) R[i] = bad.has(P.lab[i]) ? 0 : step(R[i], .4, .6); return R }
  const fill = (R, v = .96) => { for (let i = 0; i < n; i++) if (R[i] * v > A[i]) A[i] = R[i] * v }, spot = (x, y, r, v = .95) => { const a = Math.max(0, Math.floor(x - r - 1)), b = Math.min(W - 1, Math.ceil(x + r + 1)), c = Math.max(0, Math.floor(y - r - 1)), d = Math.min(H - 1, Math.ceil(y + r + 1)); for (let Y = c; Y <= d; Y++) for (let X = a; X <= b; X++) { const e = clamp(r + .5 - Math.hypot(X - x, Y - y)) * v; if (e > A[Y * W + X]) A[Y * W + X] = e } }
  // 截图来的画：大块的黑要有线围着（头发、袜子）。浮在裙子中间、四周没有线的，只是原图颜色深一点的褶子，不涂
  const held = R => { if (!own) return R; const near = blur(own, W, H, 2.4), P = parts(R.map(v => v > .5 ? 1 : 0), W, H), e = new Map(), k = new Map(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, c = P.lab[i]; if (!c || P.lab[i - 1] === c && P.lab[i + 1] === c && P.lab[i - W] === c && P.lab[i + W] === c) continue; e.set(c, (e.get(c) || 0) + 1); if (near[i] > .1) k.set(c, (k.get(c) || 0) + 1) } const off = new Float32Array(n); let any = false; for (let i = 0; i < n; i++) { const c = P.lab[i]; if (c && (k.get(c) || 0) < (e.get(c) || 1) * .55) { off[i] = 1; any = true } } if (!any) return R; const o = blur(off, W, H, 3); return R.map((v, i) => o[i] > .01 && !(P.lab[i] && !off[i]) ? 0 : v) }
  // 黑里面的线反过来：留成白的（眼睛、褶子才看得见）
  const carve = R => { if (page) return; const C = new Float32Array(n); for (const s of lines) if (s.len * pl.k > 14) ink(C, W, H, s, { r: 1.5, taper: 8, tip: .6, ...pl }); const deep = blur(R, W, H, own ? 6 : 1.6); for (let i = 0; i < n; i++) if (deep[i] > .9) A[i] *= 1 - clamp(C[i] * 1.15) }
  const inside = (o, all = lines) => { if (own && !o.even) return fill(own); for (const s of all) ink(A, W, H, o.even ? flat(s) : s, { taper: 9, ...o, ...pl }) }, rim = o => { if (own && !o.even) return; for (const s of edge || []) ink(A, W, H, o.even ? flat(s) : s, { taper: 12, ...o, ...pe }) }, long = m => lines.filter(s => s.len * pl.k > m)
  // 一排平行的线，只画在 R 里面。wide(i) 可以让粗细跟着明暗走
  const rows = (R, ang, gap, o) => {
    const ux = Math.cos(ang), uy = Math.sin(ang), far = Math.hypot(W, H) / 2; for (let e = -far; e < far; e += gap * (o.jit ? .88 + rnd() * .24 : 1)) {
      const f1 = rnd() * 6.3, f2 = .008 + rnd() * .006; let p = [], w = []; const end = () => { const m = w.length; if (m > 4) { let l = 0; for (let i = 1; i < m; i++) l += Math.hypot(p[3 * i] - p[3 * i - 3], p[3 * i + 1] - p[3 * i - 2]); ink(A, W, H, { p, n: m, len: l, w }, { r: o.r, taper: o.taper ?? 12, tip: o.tip ?? .3 }) } p = []; w = [] }
      for (let t = -far; t < far; t += 3) { const v = e + (o.jit ? 1.2 : .6) * Math.sin(t * f2 + f1), x0 = W / 2 + ux * t - uy * v, y0 = H / 2 + uy * t + ux * v, X = Math.round(x0), Y = Math.round(y0); if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) { end(); continue } const i = Y * W + X, k = o.wide ? o.wide(i) : R[i] > .5 ? 1 : 0, b = o.bend ? (T[i] - .5) * o.bend : 0; if (k < .16 || !inn(i)) { end(); continue } p.push(x0 - uy * b, y0 + ux * b, .5); w.push(k) } end()
    } }
  if (id === 'clean') { rim({ r: 2.3, tip: .92, taper: 3, even: true }); inside({ r: 1.55, tip: .85, taper: 4, even: true }, long(24)) }
  if (id === 'manga') {
    const black = held(zone(Math.max(q(.13), .55), .0012, 2.6, true)), gray = zone(Math.max(q(.36), .34), .003), g = 7.6; fill(black); for (let j = 0, y = 0; y < H; y += g / 2, j++) for (let x = j % 2 * g / 2; x < W; x += g) { const i = Math.min(H - 1, Math.round(y)) * W + Math.min(W - 1, Math.round(x)); if (gray[i] > .5 && black[i] < .5) spot(x, y, 1.25 + 1.2 * clamp((T[i] - .34) / .4)) }
    rim({ r: 1.7, tip: .5 }); inside({ r: 1.15, tip: .12, taper: 26 }, long(12)); carve(black)
  }
  if (id === 'comic') {
    const black = held(zone(Math.max(q(.26), .46), .0014, 2.6, true)), S = blur(T, W, H, 3); fill(black); rim({ r: 3.3, tip: .8, taper: 14 }); inside({ r: 1.75, tip: .2, taper: 20 }, long(16)); carve(black)
    // 黑的边上，慢慢变亮的地方：往亮处甩短短的尖线
    for (let y = 3; y < H - 3; y += 1) for (let x = 3; x < W - 3; x += 1) { const i = y * W + x; if (black[i] < .5 || black[i - 1] > .5 && black[i + 1] > .5 && black[i - W] > .5 && black[i + W] > .5 || rnd() > .17) continue; const gx = S[i - 3] - S[i + 3], gy = S[i - 3 * W] - S[i + 3 * W], m = Math.hypot(gx, gy); if (m < .004 || m > .16) continue; const l = (9 + rnd() * 17) * (1 - m / .2), X = x + gx / m * l, Y = y + gy / m * l, e = Math.round(clamp(Y, 0, H - 1)) * W + Math.round(clamp(X, 0, W - 1)); if (!inn(e)) continue; ink(A, W, H, { p: [x - gx / m * 3, y - gy / m * 3, .5, (x + X) / 2, (y + Y) / 2, .5, X, Y, .5], n: 3, len: l + 3, w: [1, .6, .1] }, { r: 1.7, taper: 0, tip: 1 }) }
  }
  if (id === 'wood') { const lo = q(.8), hi = Math.max(q(.06), lo + .2); rows(null, .05, 7.2, { r: 3, taper: 6, tip: .4, bend: 9, wide: i => { const v = clamp((T[i] - lo) / (hi - lo)); return v < .1 ? 0 : .2 + .95 * v } }); rim({ r: 2.3, tip: .8 }); inside({ r: 1.5, tip: .5 }, long(34)) }
  if (id === 'cross') { for (const [c, a, g] of [[.62, -.82, 7], [.36, .72, 7.2], [.17, -.05, 6.6], [.07, 1.52, 6.4]]) rows(zone(Math.max(q(c), .2), .001, 3), a, g, { r: .82, jit: true, taper: 16, tip: .35 }); rim({ r: 1.5, tip: .6 }); inside({ r: 1.1, tip: .35 }, long(18)) }
  if (id === 'stip') { const lo = q(.86), hi = Math.max(q(.05), lo + .2), g = 4.3; for (let y = g; y < H - 1; y += g) for (let x = g; x < W - 1; x += g) { const X = x + (rnd() - .5) * g * .95, Y = y + (rnd() - .5) * g * .95, i = Math.round(clamp(Y, 0, H - 1)) * W + Math.round(clamp(X, 0, W - 1)); if (!inn(i)) continue; const v = clamp((T[i] - lo) / (hi - lo)); if (rnd() < Math.pow(v, 1.7) * .92) spot(X, Y, .95 + .65 * v) } const along = (L, k, r, gap) => { for (const s of L) { let d = 0; for (let i = 1; i < s.n; i++) { const x0 = s.p[3 * i - 3] * k.k + k.dx, y0 = s.p[3 * i - 2] * k.k + k.dy, x1 = s.p[3 * i] * k.k + k.dx, y1 = s.p[3 * i + 1] * k.k + k.dy, l = Math.hypot(x1 - x0, y1 - y0); while (d < l) { spot(x0 + (x1 - x0) * d / l + rnd() - .5, y0 + (y1 - y0) * d / l + rnd() - .5, r); d += gap * (.8 + rnd() * .4) } d -= l } } }; along(edge || [], pe, 1.5, 4.6); along(long(30), pl, 1.2, 5) }
  if (dot) for (let i = 0; i < n; i++) if (dot[i] * .95 > A[i]) A[i] = dot[i] * .95
  return A
}
