// A steadier hand for a mouse or a finger, with one number, s, from 0 (off) to 1. No dependencies, nothing leaves the page.
//   const h = new Stroke({ s: .6, px: 8.3, nib: 4.2, guide: lines(tail, 8.3) })     px: screen pixels in one unit of your coordinates; nib: how wide the pen is, in screen pixels
//   h.add(x, y, e.timeStamp)      every sample, the coalesced ones too
//   h.line()                      what to draw now: [[x, y, press, width], …], the last one is where the pen is
//   h.up(e.timeStamp)             the pen is lifted; then draw h.line(u) with u from 0 to 1 in 250 ms, and the line settles
//   h.raw()                       the hand's own path, [[x, y, ms], …]: measure the shake from this. h.near: how much of the stroke ran along the guide (0 … 1); h.covered: how much of the guide that was
// How
//   1 The shake goes: a smoothing spline. But it never takes a point further than `tube` px away from the hand, and at a corner the hand is believed, so corners stay corners and curls stay curls.
//   2 No lag: the newest point is always exactly where the pen is (beside it by the guide's share, when there is a guide: draw your own pen there and hide the arrow). Only the ink of the last moment behind it is still wet and may move a little.
//   3 A guide (any line, or several) takes away a share of the distance, never all: what is left is the person's own. (A guide may also come with its own way of helping, follow() for every sample and settle() at the end: the picture under the sheet, ui/under.js. What follows is the plain one.) It needs 26 px of going the same way to take hold, lets go when they go somewhere else, and moves the ink only while the hand moves, by less than the hand does. So nothing jumps.
//   4 Slow is darker and wider, fast is paler and thinner; a small blot where the pen rested, a thin end when it left the paper still moving.
// Inside, everything is in screen pixels and milliseconds.

const H = (x, y) => Math.sqrt(x * x + y * y), clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, step = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v) }
// how much a row of points turns at i, seen from a and b (radians, with its sign)
const turn = (X, a, i, b) => { const ux = X[2 * i] - X[2 * a], uy = X[2 * i + 1] - X[2 * a + 1], wx = X[2 * b] - X[2 * i], wy = X[2 * b + 1] - X[2 * i + 1]; return Math.atan2(ux * wy - uy * wx, ux * wx + uy * wy) }

// one number → all the others
export const dial = (s, finger = false) => { s = clamp(s); return {
  hz: 9 * .25 ** s,                          // shake quicker than this goes (9 … 2.25 Hz). Real hands shake mostly at 3–6 Hz with a mouse
  tube: 9 * s ** 1.3 * (finger ? 1.15 : 1),  // px: no point of the line leaves the hand's path by more than this
  pull: Math.min(.8, s),                     // the share of the distance to the guide that is taken away. In Ueda 2021 control felt best at .33–.66 and was lost above .9
  near: (8 + 8 * s) * (finger ? 1.25 : 1),   // px: full pull up to here …
  far: (20 + 28 * s) * (finger ? 1.2 : 1)    // … none from here on
} }

// ---- the smoothest line through Y when point i is believed W[i] and bending costs C[i] there: least Σ W|p − y|² + lam Σ C|p″|².  T: times. Points before `a` stay as they are. Five diagonals, one pass, the answer goes into P ----
let pool = new Float64Array(5 * 256)
export function relax(P, Y, T, W, C, a, n, lam) {
  const m = n - a, k = m + 2; if (m < 1) return; if (pool.length < 5 * k) pool = new Float64Array(10 * k); const D = pool.subarray(0, k), E = pool.subarray(k, 2 * k), F = pool.subarray(2 * k, 3 * k), X = pool.subarray(3 * k, 4 * k), V = pool.subarray(4 * k, 5 * k)
  for (let j = 0; j < m; j++) { const w = W[a + j]; D[j] = w; E[j] = F[j] = 0; X[j] = w * Y[2 * (a + j)]; V[j] = w * Y[2 * (a + j) + 1] }
  for (let i = Math.max(1, a - 1); i < n - 1; i++) {          // the bend at i, seen from i − 1, i, i + 1
    const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], g = lam * C[i] * 2 / (h0 + h1), u = 1 / h0, w = 1 / h1, v = -u - w, j = i - a; if (!g) continue
    if (j > 0) { D[j - 1] += g * u * u; E[j - 1] += g * u * v; F[j - 1] += g * u * w; D[j] += g * v * v; E[j] += g * v * w; D[j + 1] += g * w * w; continue }
    const x = (j < 0 ? v * P[2 * i] : 0) + u * P[2 * i - 2], y = (j < 0 ? v * P[2 * i + 1] : 0) + u * P[2 * i - 1]          // the first one or two are fixed
    if (!j) { D[0] += g * v * v; E[0] += g * v * w; X[0] -= g * v * x; V[0] -= g * v * y } D[j + 1] += g * w * w; X[j + 1] -= g * w * x; V[j + 1] -= g * w * y
  }
  for (let j = 0; j < m - 1; j++) { const d = 1 / D[j], q = E[j] * d, r = F[j] * d; D[j + 1] -= q * E[j]; E[j + 1] -= q * F[j]; X[j + 1] -= q * X[j]; V[j + 1] -= q * V[j]; if (j + 2 < m) { D[j + 2] -= r * F[j]; X[j + 2] -= r * X[j]; V[j + 2] -= r * V[j] } }
  for (let j = m - 1; j >= 0; j--) { let x = X[j], y = V[j]; if (j + 1 < m) { x -= E[j] * X[j + 1]; y -= E[j] * V[j + 1] } if (j + 2 < m) { x -= F[j] * X[j + 2]; y -= F[j] * V[j + 2] } P[2 * (a + j)] = X[j] = x / D[j]; P[2 * (a + j) + 1] = V[j] = y / D[j] }
}

// ---- guides: one line [[x, y], …] or several; px as in Stroke. They become evenly spaced points (X), one range for each line (R), and the places where a line has a corner of its own (K) ----
export function lines(L, px = 1, gap = 3) {
  const X = [], R = [], K = []; if (typeof L[0][0] === 'number') L = [L]
  for (const l of L) { const a = X.length / 2; let t = 0; for (let i = 1; i < l.length; i++) { const [x, y] = l[i - 1], dx = l[i][0] - x, dy = l[i][1] - y, d = H(dx, dy) * px; for (; t < d; t += gap) X.push((x + dx * t / d) * px, (y + dy * t / d) * px); t -= d } const e = l[l.length - 1]; X.push(e[0] * px, e[1] * px); R.push([a, X.length / 2 - 1]) }
  const n = Math.max(1, Math.round(9 / gap)); for (const [a, z] of R) for (let i = a + n, k = -99, t = 0; i <= z - n; i++) { const v = Math.abs(turn(X, i - n, i, i + n)); if (v < .7) continue; if (i - k > 2 * n) { K.push(k = i); t = v } else if (v > t) { K[K.length - 1] = k = i; t = v } } return { X: Float64Array.from(X), R, K, gap }
}
// the nearest place on them: q (which point, with a fraction), d (how far), x, y, and the way the line runs there (tx, ty); end: it is the very end of a line. from, to: look only between these points; vx, vy: only where the line runs roughly that way
export function nearest(G, x, y, from = 0, to = 1e9, vx = 0, vy = 0) {
  const X = G.X; let b = -1, r = null, best = 1e18, out = null; for (const v of G.R) { const e = Math.min(v[1], to); for (let i = Math.max(v[0], from); i <= e; i++) { const dx = X[2 * i] - x, dy = X[2 * i + 1] - y, d = dx * dx + dy * dy; if (d < best && (!vx && !vy || i < v[1] && (X[2 * i + 2] - X[2 * i]) * vx + (X[2 * i + 3] - X[2 * i + 1]) * vy > .3 * G.gap)) { best = d; b = i; r = v } } } if (b < 0) return null
  for (let i = Math.max(r[0], b - 1); i <= b && i < r[1]; i++) { const ax = X[2 * i], ay = X[2 * i + 1], tx = X[2 * i + 2] - ax, ty = X[2 * i + 3] - ay, l = H(tx, ty) || 1, u = clamp(((x - ax) * tx + (y - ay) * ty) / l / l), d = H(x - ax - tx * u, y - ay - ty * u); if (!out || d < out.d) out = { q: i + u, d, x: ax + tx * u, y: ay + ty * u, tx: tx / l, ty: ty / l, end: i + u <= r[0] || i + u >= r[1] } } return out
}

// fewer points for keeping: what line() gives, without the points that can be told from their neighbours (within .18 of a unit, and .05 in press and width)
export function thin(L, tol = .18) {
  const n = L.length, on = new Uint8Array(n), st = [[0, n - 1]], k = tol / .05; if (n < 3) return L; on[0] = on[n - 1] = 1
  while (st.length) { const [a, b] = st.pop(), A = L[a], dx = L[b][0] - A[0], dy = L[b][1] - A[1], l = H(dx, dy); let m = -1, top = tol; for (let i = a + 1; i < b; i++) { const q = L[i], x = q[0] - A[0], y = q[1] - A[1], u = l > 1e-6 ? clamp((x * dx + y * dy) / l / l) : 0, d = H(x - dx * u, y - dy * u) + k * Math.max(Math.abs(q[2] - A[2] - (L[b][2] - A[2]) * u), Math.abs(q[3] - A[3] - (L[b][3] - A[3]) * u)); if (d > top) { top = d; m = i } } if (m > 0) { on[m] = 1; st.push([a, m], [m, b]) } }
  return L.filter((_, i) => on[i])
}

// px of travel: to take hold of a guide; to let go of it; to know which way the hand is going; one arm of a corner. Then: how far the ink may slide sideways for every px the hand moves, while the guide takes hold (.3 is 17°) and while it lets go (31°)
const ON = 26, OFF = 13, LOOK = 14, ARM = 9, GENTLE = .3, QUICK = .6
// for every sample: Z the hand · Y with the guide's help · P the line · N the nearest place on the guide · T time · U the spline's own clock · W how much it is believed · B more, to stay in the tube · M at least this much (corners) · C what bending costs · A the angle · K how much it runs along the guide · R the press
const ROWS = { Z: 2, Y: 2, P: 2, N: 2, T: 1, U: 1, W: 1, B: 1, M: 1, C: 1, A: 1, K: 1, R: 1, V: 1 }

export class Stroke {
  // from: [x, y], the line starts here although the hand landed a little beside it, and glides over to the hand
  constructor({ s = .5, px = 1, nib = 2.2, guide = null, finger = false, from = null, gap = 2.2 } = {}) {
    Object.assign(this, { s, k: px, nib, gap, G: guide, from, o: dial(s, finger), n: 0, wet: 0, near: 0, covered: 0, done: null, e: 0, ox: 0, oy: 0, q: -1, dir: 0, back: 0, ck: 0, cm: 0, sd: 16, st: 40, run: 0, time: 0, kept: [], cut: 0, len: 0, goal: null, col: null, mean: 0 }); this.room(256); this.lam = 1 / (2 * Math.PI * this.o.hz / 1000) ** 4; this.hold = 620 / this.o.hz
  }
  room(c) { for (const f in ROWS) { const a = new Float64Array(c * ROWS[f]); if (this[f]) a.set(this[f]); this[f] = a } }

  add(x, y, t, pressure = 0) {
    const n = this.n; x *= this.k; y *= this.k; if (this.done) return this; if (n === this.T.length) this.room(2 * n); const { Z, Y, P, T, U, W, o } = this; if (!(Math.abs(t) < 1e15)) t = n ? T[n - 1] + 8 : 0
    if (n) { if (x === this.hx && y === this.hy) { this.rest = t; return this } if (t < T[n - 1] + 2) t = T[n - 1] + 2; this.run += H(x - this.hx, y - this.hy) } this.hx = x; this.hy = y
    if (this.from) { if (!n) { this.gx = this.from[0] * this.k - x; this.gy = this.from[1] * this.k - y; this.gl = Math.max(50, 3.2 * H(this.gx, this.gy)) } const f = 1 - step(0, this.gl, this.run); x += this.gx * f; y += this.gy * f }
    Z[2 * n] = Y[2 * n] = P[2 * n] = x; Z[2 * n + 1] = Y[2 * n + 1] = P[2 * n + 1] = y; T[n] = t; this.C[n] = this.B[n] = this.M[n] = 1; this.n = n + 1; if (pressure > 0 && pressure !== .5) (this.force ||= [])[n] = pressure; if (!n) { W[0] = 30; return this }
    // the spline's clock goes mostly by distance (some browsers hand over careless times), at the hand's usual pace just now; quicker under a quick hand, so that there the smoothing goes by px: quick strokes are big shapes, not shake
    const g = t - T[n - 1], h = Math.min(60, g), ds = H(x - Z[2 * n - 2], y - Z[2 * n - 1]), f = Math.exp(-h / 90); this.time += h; this.sd = this.sd * f + ds; this.st = this.st * f + h; const v = this.sd / this.st, u = Math.max(.5, .35 * h + .65 * Math.min(4 * h + 20, ds / Math.max(.03, v))) * clamp(v / .45, .65, 4); U[n] = U[n - 1] + g - h + u; W[n - 1] += u / 2; W[n] = u / 2; if (!this.s) { this.wet = n; return this }
    if (this.G && o.pull) this.G.follow ? this.G.follow(this, n, ds) : this.magnet(n, ds); this.corners(n + 1); this.solve(this.wet, n + 1, 1, true); const c = 2 * Math.max(0, this.cm - 1); while (this.wet < n - 2 && (U[n] - U[this.wet] > this.hold && this.wet < this.cm - 2 && H(Z[c] - Z[2 * this.wet], Z[c + 1] - Z[2 * this.wet + 1]) > ARM || n - this.wet > 160)) this.wet++; return this
  }
  // the guide, while the pen is down
  magnet(i, ds) {
    const { Z, o } = this, x = Z[2 * i], y = Z[2 * i + 1]; while (this.back < i - 1 && H(x - Z[2 * this.back + 2], y - Z[2 * this.back + 3]) >= LOOK) this.back++
    const ux = x - Z[2 * this.back], uy = y - Z[2 * this.back + 1], g = this.find(x, y, ux, uy, this.e > .05 ? this.q : -1, 12 + 1.5 * ds), c = this.K[i] = this.along(g, ux, uy); this.q = g.q; if (c > .6 && !this.dir) this.dir = Math.sign(ux * g.tx + uy * g.ty)
    this.e += clamp(c - this.e, -ds / OFF, ds / ON); const m = o.pull * step(0, 1, this.e), ax = m * (g.x - x) - this.ox, ay = m * (g.y - y) - this.oy, a = H(ax, ay), r = (c < this.e ? QUICK : GENTLE) * ds, k = a > r ? r / a : 1; this.ox += ax * k; this.oy += ay * k; this.Y[2 * i] = x + this.ox; this.Y[2 * i + 1] = y + this.oy; if (this.e <= 0) this.dir = 0
  }
  // which piece of the guide the hand is on: near the place where it was on it (q, give or take w px); or, when the hand has turned and that piece runs the other way, the nearest one that runs along with it (round the tip of a tail)
  find(x, y, ux, uy, q, w) {
    const { G, o, dir } = this, l = H(ux, uy) || 1, g = q < 0 ? null : nearest(G, x, y, Math.floor(q - w / G.gap), Math.ceil(q + w / G.gap)); if (g && (!dir || g.end || (ux * g.tx + uy * g.ty) * dir > .3 * l)) return g
    const h = nearest(G, x, y, 0, 1e9, ux * dir / l, uy * dir / l); return h && (!g || h.d < o.far) ? h : g || nearest(G, x, y)
  }
  // near enough, and going the same way (or the opposite way): 0 … 1
  along(g, ux, uy) { const l = H(ux, uy); return g.end || l < LOOK * .7 ? 0 : (1 - step(this.o.near, this.o.far, g.d)) * step(.64, .92, Math.abs(ux * g.tx + uy * g.ty) / l) }
  // a corner: two arms of ARM px with a real turn between them, more of a turn than an arm's length before and after it (on a small curl it is the same everywhere, and that is no corner)
  corners(n, all = false) {
    const { Z, A, C, M } = this, d = (i, j) => H(Z[2 * i] - Z[2 * j], Z[2 * i + 1] - Z[2 * j + 1]), arm = (i, w, l = ARM) => { let j = i; while (w < 0 ? j > 0 : j < n - 1) { j += w; if (d(i, j) >= l) break } return j }; if (all) { this.ck = this.cm = 0; C.fill(1, 0, n); M.fill(1, 0, n) }
    while (this.ck < n && (all || d(this.ck, n - 1) >= ARM)) { const i = this.ck++, a = arm(i, -1), b = arm(i, 1); A[i] = d(a, i) < ARM * .7 || d(i, b) < ARM * .7 ? 0 : turn(Z, a, i, b) }
    while (this.cm < this.ck && (all || d(this.cm, this.ck - 1) >= ARM)) {
      const i = this.cm++, t = Math.abs(A[i]); if (t < .7) continue; let top = true; for (const w of [-1, 1]) for (let j = i + w; top && j >= 0 && j < this.ck && d(j, i) < ARM; j += w) if (Math.abs(A[j]) > t || w < 0 && Math.abs(A[j]) === t) top = false
      if (!top) continue; const a = arm(i, -1, 2 * ARM), b = arm(i, 1, 2 * ARM), g = Math.sign(A[i]), far = Math.min(d(a, i), d(i, b)) > 1.4 * ARM ? g * turn(Z, a, i, b) : t          // seen from near and from twice as far: a bump of a pixel or two is a turn only from near
      this.crease(i, n, step(.8, 1.2, (t + far) / 2 - clamp(g * .5 * (A[arm(i, -1)] + A[arm(i, 1)]), -.3, t)))
    }
  }
  // around sample i bending is cheap and the hand is believed: k 0 … 1
  crease(i, n, k) { const { Z, C, M } = this; if (k > .01) for (const w of [-1, 1]) for (let j = i; j >= 0 && j < n; j += w) { const d = H(Z[2 * j] - Z[2 * i], Z[2 * j + 1] - Z[2 * i + 1]); if (d >= ARM) break; const e = k * Math.exp(-((d / 5.5) ** 2)); C[j] = Math.min(C[j], Math.max(.002, (1 - e) ** 3)); M[j] = Math.max(M[j], 1 + 24 * e) } }
  // the spline, then the tube: a point that wants to leave it is believed more, until it stays; what is still outside is put back on its edge
  solve(a, n, rounds, tip, tube = this.o.tube, lam = this.lam) {
    const { P, Y, U, W, B, C, M, V } = this, rim = .8 * tube
    while (rounds--) { for (let i = a; i < n; i++) V[i] = W[i] * B[i]; if (tip) V[n - 1] = 1e10; relax(P, Y, U, V, C, a, n, lam); for (let i = a; i < n; i++) { const g = H(P[2 * i] - Y[2 * i], P[2 * i + 1] - Y[2 * i + 1]) / rim; B[i] = clamp(B[i] * clamp(g * g, .6, 6), M[i], 1e5) } }
    for (let i = a; i < n; i++) { const x = P[2 * i] - Y[2 * i], y = P[2 * i + 1] - Y[2 * i + 1], d = H(x, y); if (d > tube) { P[2 * i] = Y[2 * i] + x * tube / d; P[2 * i + 1] = Y[2 * i + 1] + y * tube / d } }
  }

  // the pen leaves the paper. Now the whole line is known: find its better form, line(u) goes there
  up(t = 0) {
    if (this.done || !this.n) return this; this.line(); const { n, Z, P, T, W, R, o } = this; let i = n - 1; while (i > 0 && T[n - 1] - T[i] < 40) i--          // how fast it was going when it left: having stood still first counts
    const A = P.slice(0, 2 * n), R0 = R.slice(0, n), C0 = this.C.slice(0, n), v = H(Z[2 * n - 2] - Z[2 * i], Z[2 * n - 1] - Z[2 * i + 1]) / (Math.max(t || 0, this.rest || 0, T[n - 1]) - T[i] || 1)
    if (n > 2 && this.s) {
      const z = this.hook(1), a = this.hook(0), w = W.slice(0, n); this.corners(n, true); if (this.G && o.pull) this.G.settle ? this.near = this.G.settle(this) : this.again(); this.B.set(this.M.subarray(0, n)); for (let j = 0; j < n; j++) if (j < a || j > z) W[j] *= 1e-3; this.solve(0, n, 5, false, o.tube * 1.1, this.lam * 1.5); W.set(w)
      for (let j = 0; j < n; j++) if (j < a || j > z) { const e = j < a ? a : z; P[2 * j] = P[2 * e]; P[2 * j + 1] = P[2 * e + 1] }
    }
    const use = this.usual(), m = this.steps(0, n - 1, A, P); for (let j = 0; j < n; j++) R[j] = this.press(j, use); const a = [], b = []; this.curve(a, 0, n - 1, A, R0, C0, m, 0); const all = this.curve(b, 0, n - 1, P, R, this.C, m, 0)
    // a thin end if it left in a hurry
    const q = step(.25, 1.1, v / use), L = Math.min(this.nib * (1 + 5.5 * q), all * .4); for (let i = b.length - 1, d = 0; i > 0 && d < L; i--) { const f = .62 * q * (1 - d / L), e = b[i]; d += H(e[0] - b[i - 1][0], e[1] - b[i - 1][1]) * this.k; e[2] *= 1 - .5 * f; e[3] *= 1 - f * (1 - d / L) } this.done = { a, b }; return this
  }
  // the little hook a fingertip (or the click of a mouse) makes when it lands or lifts: a few px within 90 ms, sharply off the way the hand was going. Returns the first (or last) sample that counts
  hook(end) {
    const { n, Z, T } = this, at = j => end ? n - 1 - j : j, d = (i, j) => H(Z[2 * i] - Z[2 * j], Z[2 * i + 1] - Z[2 * j + 1]), e = at(0)
    for (let j = 1; j < n - 2; j++) { const i = at(j), a = d(i, e); if (a > 7 || Math.abs(T[i] - T[e]) > 90) break; let k = j; while (k < n - 1 && d(at(k), i) < 16) k++; if (a > 1.2 && d(at(k), i) > 12 && Math.abs(turn(Z, e, i, at(k))) > 1.25) return i } return e
  }
  // the guide once more, looking both ways: which stretches ran along it (36 px at least). They are helped from their beginning, and not a step beyond
  again() {
    const { n, Z, Y, N, K, G, o, C, M } = this, D = new Float64Array(n), c = new Float64Array(n), Q = new Float64Array(n), on = new Uint8Array(n); let m = 0; for (let i = 1; i < n; i++) { D[i] = D[i - 1] + H(Z[2 * i] - Z[2 * i - 2], Z[2 * i + 1] - Z[2 * i - 1]); if (K[i] > K[m]) m = i } this.near = this.covered = 0; Y.set(Z.subarray(0, 2 * n)); if (K[m] < .3) return
    const all = D[n - 1], far = i => H(Z[2 * i] - N[2 * i], Z[2 * i + 1] - N[2 * i + 1]), ends = (i, r) => { let a = i, b = i; while (a > 0 && D[i] - D[a] < r) a--; while (b < n - 1 && D[b] - D[i] < r) b++; return [a, b] }
    const look = (i, p) => { const [a, b] = ends(i, 12), ux = Z[2 * b] - Z[2 * a], uy = Z[2 * b + 1] - Z[2 * a + 1], g = this.find(Z[2 * i], Z[2 * i + 1], ux, uy, p === i ? -1 : Q[p], 12 + 1.5 * Math.abs(D[i] - D[p])); N[2 * i] = g.x; N[2 * i + 1] = g.y; Q[i] = g.q; c[i] = g.end && g.d < o.near && Math.min(D[i], all - D[i]) < 14 ? 1 : this.along(g, ux, uy); return Math.sign(ux * g.tx + uy * g.ty) }
    this.dir = 0; this.dir = look(m, m); for (let i = m + 1; i < n; i++) look(i, i - 1); for (let i = m - 1; i >= 0; i--) look(i, i + 1)
    let sum = 0, q0 = 1e9, q1 = -1e9; for (let i = 0; i < n; i++) { if (c[i] < .3) continue; let z = i; for (let j = i; j < n && (c[j] >= .3 || D[j] - D[z] < 22 && far(j) < o.far); j++) if (c[j] >= .3) z = j; if (D[z] - D[i] > Math.min(36, all * .6)) { on.fill(1, i, z + 1); sum += D[z] - D[i]; for (let j = i; j <= z; j++) { q0 = Math.min(q0, Q[j]); q1 = Math.max(q1, Q[j]) } } i = z } this.near = all ? sum / all : 0; this.covered = sum ? (q1 - q0) / G.R.reduce((l, [a, z]) => a <= q0 && z >= q0 ? z - a : l, 1) : 0
    for (let i = 0; i < n; i++) { if (!on[i]) continue; let a = i, b = i; while (a > 0 && on[a] && D[i] - D[a] < 20) a--; while (b < n - 1 && on[b] && D[b] - D[i] < 20) b++; const f = Math.min(on[a] ? 1 : step(0, 20, D[i] - D[a]), on[b] ? 1 : step(0, 20, D[b] - D[i])) * (1 - step(o.near, o.far, far(i))), p = o.pull * f; if (f > .5) C[i] = M[i] = 1; Y[2 * i] += p * (N[2 * i] - Z[2 * i]); Y[2 * i + 1] += p * (N[2 * i + 1] - Z[2 * i + 1]) }
    // along the guide the line has corners where the guide has them, and nowhere else: at the sample that came nearest to it, or the one beside it where the hand turned most
    for (const k of G.K) { const x = G.X[2 * k], y = G.X[2 * k + 1], d = i => H(Z[2 * i] - x, Z[2 * i + 1] - y); let b = -1; for (let i = 0; i < n; i++) if (on[i] && (b < 0 || d(i) < d(b))) b = i; if (b < 0 || d(b) > o.far || Math.abs(Q[b] - k) * G.gap > 30) continue; let t = b, m = 0; for (let i = 0; i < n; i++) { const v = on[i] ? Math.abs(this.A[i]) * (1 - Math.abs(D[i] - D[b]) / 36) : 0; if (v > m) { m = v; t = i } } this.crease(t, n, 1) }
  }

  // ---- what to draw ----
  usual() { return (this.run + 50) / (this.time + 140) }          // the speed that is normal in this stroke, px per ms
  press(i, use) { const { P, T, n, force } = this; let a = i, b = i; while (a > 0 && T[i] - T[a] < 40) a--; while (b < n - 1 && T[b] - T[i] < 40) b++; return clamp(1 - .34 * Math.log(H(P[2 * b] - P[2 * a], P[2 * b + 1] - P[2 * a + 1]) / (T[b] - T[a] || 1) / use + .12), .5, 1.35) * (force?.[i] ? .55 + .9 * force[i] : 1) }
  // [[x, y, press .5 … 1.4, width .4 … 1.3], …], at most `gap` px apart. u: how far it has settled; while the pen is down it does not matter
  line(u = 1) {
    const { n, k, done, P, R, C } = this; if (!n) return []; if (done) { const e = 1 - (1 - clamp(u)) ** 3, { a, b } = done; return b.map((q, i) => q.map((v, j) => e >= 1 ? v : a[i][j] + (v - a[i][j]) * e)) }
    const dry = Math.max(0, this.wet - 2), use = this.usual(), go = (O, i, j) => this.curve(O, i, j, P, R, C, this.steps(i, j, P), this.len); for (let i = this.cut; i < n; i++) R[i] = this.press(i, use); if (dry > this.cut) { this.len = go(this.kept, this.cut, dry); this.cut = dry } const O = this.kept.slice(); go(O, this.cut, n - 1); return O          // what is dry is kept from the last time
  }
  // how many points between every two samples; none where the hand hardly moved (in neither of the two lines, if there are two)
  steps(i0, i1, P, Q = P) { const m = new Uint16Array(i1 - i0), g = this.gap; let d = 0; for (let i = i0; i < i1; i++) { const l = Math.max(H(P[2 * i + 2] - P[2 * i], P[2 * i + 3] - P[2 * i + 1]), H(Q[2 * i + 2] - Q[2 * i], Q[2 * i + 3] - Q[2 * i + 1])); d += l; if (l > g || d > .35 * g || i === i1 - 1) { m[i - i0] = Math.min(999, Math.max(1, Math.ceil(l / g))); d = 0 } } return m }
  // from sample i0 to i1, a curve between every two, with the hand's own pace as its direction; at a corner the two sides do not know each other. At the very start a small blot, bigger if the pen rested there. Returns the length so far
  curve(O, i0, i1, P, R, C, M, len) {
    const { n, k, nib, T, U } = this; let w = 1, lx = P[2 * i0], ly = P[2 * i0 + 1]; while (w < n - 1 && H(P[2 * w] - P[0], P[2 * w + 1] - P[1]) < 2.5) w++; const blot = .10 + .22 * step(20, 260, n > 1 ? T[w] - T[0] : 0), put = (x, y, r) => { len += H(x - lx, y - ly); const b = len < 4 * nib ? blot * Math.exp(-((len / nib) ** 2)) : 0; O.push([x / k, y / k, Math.min(1.4, r + .5 * b), 1 + b]); lx = x; ly = y }; if (!O.length) put(lx, ly, R[0]); if (n === 1) put(lx + .01, ly, R[0])
    const way = (i, side, l, h) => { const a = i > 0, b = i < n - 1, one = a && b && C[i] < .5 && Math.abs(turn(P, i - 1, i, i + 1)) > .6, h0 = a ? U[i] - U[i - 1] : 1, h1 = b ? U[i + 1] - U[i] : 1, f = !a || one && side > 0 ? 0 : !b || one ? 1 : h1 / (h0 + h1); let x = 0, y = 0; if (f) { x = (P[2 * i] - P[2 * i - 2]) / h0 * f; y = (P[2 * i + 1] - P[2 * i - 1]) / h0 * f } if (f < 1) { x += (P[2 * i + 2] - P[2 * i]) / h1 * (1 - f); y += (P[2 * i + 3] - P[2 * i + 1]) / h1 * (1 - f) } const s = h * Math.min(1, 1.25 * l / (H(x, y) * h + 1e-9)); return [x * s, y * s] }
    for (let i = i0; i < i1; i++) { const m = M[i - i0], x0 = P[2 * i], y0 = P[2 * i + 1], x1 = P[2 * i + 2], y1 = P[2 * i + 3]; if (!m) continue; if (m === 1) { put(x1, y1, R[i + 1]); continue } const l = H(x1 - x0, y1 - y0), h = U[i + 1] - U[i], [ax, ay] = way(i, 1, l, h), [bx, by] = way(i + 1, -1, l, h)
      for (let j = 1; j <= m; j++) { const t = j / m, s = 1 - t, c0 = s * s * (1 + 2 * t), c1 = s * s * t, c2 = t * t * (3 - 2 * t), c3 = -t * t * s; put(c0 * x0 + c1 * ax + c2 * x1 + c3 * bx, c0 * y0 + c1 * ay + c2 * y1 + c3 * by, R[i] + (R[i + 1] - R[i]) * t) } } return len
  }
  raw() { return Array.from({ length: this.n }, (_, i) => [this.Z[2 * i] / this.k, this.Z[2 * i + 1] / this.k, this.T[i]]) }
}
