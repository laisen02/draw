// 垫着图画：把图淡淡地垫在纸下面，照着描。画笔在 shared/pen.js，帮手在 shared/assist.js；这里做两件事
//   一、linesOf：下面看得到的每一根线，走在纸上的哪里。细的线走它的中间，大块的黑走它的边。看得到什么就帮什么：话泡、心情的记号、这一步新加的、直线、倒过来的，都算
//   二、Guide：手大概在描哪一根，就往那一根带过去。离它十二三点以内，抬笔以后只剩两三点；离开二十五点就完全不管。
//      带走的是一大半，不是全部：剩下的那一点，快慢、轻重、小小的歪，都是画的人自己的。两根线中间不会跳来跳去；图上有角的地方才有角；已经描过的，在旁边排线不会被吸过去
//   帮手每来一个点叫一次 follow，抬笔叫一次 settle。「稳一点」关着的时候，看到的是手自己画的，这里什么都不带
import { paint, at_level, inside, lineOf } from './paint.js'
import { lines } from '../shared/assist.js'
import { cv } from './kit.js'
const H = (x, y) => Math.sqrt(x * x + y * y), clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, step = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v) }

// ———— 一、线在哪里 ————
const memo = new WeakMap(), ALL = new Set(['steps', 'straight', 'talk', 'mood', 'add'])          // ALL：程序画上去的也要帮，整张照样画一遍来看。别的只看图自己的线（地上的影子、甩出去的线、花纹，不是拿来描的）
// b：图在纸上的哪里（show 返回的）；o：和看得到的那一张一模一样的设定。结果是纸上的点。同样的问，给同一份
export function linesOf(way, I, o, W, H, b) {
  let M = memo.get(I); if (!M) memo.set(I, M = new Map()); const k = [way, W, H, o.lv, o.n, o.kind, o.flip, o.few, o.fly, o.turn, !!I.few, !!I.body, !!I.ready, I.steps?.filter(Boolean).length, Math.round(b.x), Math.round(b.y), Math.round(b.w)].join(); if (M.has(k)) return M.get(k)
  let L = []; try { L = find(way, I, o, W, H, b) } catch (e) { console.warn('线', e) } M.set(k, L); if (M.size > 6) M.delete(M.keys().next().value); return L
}
function find(way, I, o, W, H, b) {
  if (way === 'dots') return []; const lv = Math.min(o.lv ?? 2, 2), one = way === 'one' && lv < 2 && lineOf(I); if (one) return [one.q.map(([x, y]) => [b.x + x * b.w, b.y + y * b.h])]
  const k = Math.min(2, Math.sqrt(26e4 / (W * H))), c = cv(W * k, H * k), g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(k, 0, 0, k, 0, 0)          // 大的纸缩小来看，小的纸放大来看：很细的线才不会断成一截一截，要花的时间也都差不多
  if (ALL.has(way)) inside(way, g, W, H, I, { ...o, lv, grid: false }); else { if (way === 'flip') { const a = Math.PI * (o.turn ?? 1); g.translate(W / 2, H / 2); g.rotate(a); g.translate(-W / 2, -H / 2) } at_level(g, I, b, way === 'fill' || way === 'dark' ? 0 : lv) }
  const w = c.width, h = c.height, D = g.getImageData(0, 0, w, h).data, A = new Uint8Array(w * h); for (let i = 0; i < A.length; i++) A[i] = D[i * 4 + 3]; c.width = c.height = 0
  return trace(A, w, h, Math.max(3.3, Math.max(b.w, b.h) * .0065) * k, 8 * k).map(P => P.map(([x, y]) => [x / k, y / k]))
}
const N8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]
// 八个邻居的每一种样子：中间这一点拿掉以后，旁边的还连着，而且它不是线头，才可以拿
const GO = Uint8Array.from({ length: 256 }, (_, v) => { let n = 0, c = 0; const b = i => v >> (i & 7) & 1; for (let i = 0; i < 8; i++) n += b(i); for (let i = 0; i < 8; i += 2) if (!b(i) && (b(i + 1) || b(i + 2))) c++; return n > 1 && c === 1 ? 1 : 0 })
// 每一格离最近的那种格子（seed）有多远
const far = (W, n, seed) => { const D = new Float32Array(n), q = Math.SQRT2; for (let i = 0; i < n; i++) D[i] = seed(i) ? 0 : 999; for (let i = W + 1; i < n; i++) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - W] + 1, D[i - W - 1] + q, D[i - W + 1] + q); for (let i = n - W - 2; i >= 0; i--) D[i] = Math.min(D[i], D[i + 1] + 1, D[i + W] + 1, D[i + W + 1] + q, D[i + W - 1] + q); return D }
const span = P => { let s = 0; for (let i = 1; i < P.length; i++) s += H(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s }
// A：每一格有多黑（0–255）。solid：比这个还厚的是一块黑，不是一根线；least：短过这个的不要
export function trace(A, W, Hh, solid = 3.3, least = 8) {
  const n = W * Hh, on = new Uint8Array(n), O = N8.map(([x, y]) => x + y * W), I = []; for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (A[i] > 96) on[i] = 1 }
  // 大块的黑挖空，只留一圈边
  const D = far(W, n, i => !on[i]); let fat = false; for (let i = 0; i < n && !fat; i++) fat = D[i] >= solid; if (fat) { const S = far(W, n, i => D[i] >= solid); for (let i = 0; i < n; i++) if (D[i] > 2.2 && S[i] <= solid - .6) on[i] = 0 }
  // 从外往里剥到一格宽，一根都不会断
  const B = Array.from({ length: 64 }, () => []); for (let i = 0; i < n; i++) if (on[i]) B[Math.min(63, D[i] * 4 | 0)].push(i); for (const L of B) for (const i of L) I.push(i); const pat = i => { let v = 0; for (let k = 0; k < 8; k++) v |= on[i + O[k]] << k; return v }; for (let more = true, k = 0; more && k < 6; k++) { more = false; for (const i of I) if (on[i] && GO[pat(i)]) { on[i] = 0; more = true } }
  // 一格一格 → 一段一段：V 是岔路口和线头，E 是两个 V 中间的那一段
  const deg = i => { let v = 0; for (const o of O) v += on[i + o]; return v }, node = new Int32Array(n).fill(-1), V = [], P = I.filter(i => on[i])
  for (const i of P) { if (node[i] >= 0 || deg(i) < 3) continue; const q = [i], c = V.length; node[i] = c; let x = 0, y = 0; for (let k = 0; k < q.length; k++) { const a = q[k]; x += a % W; y += a / W | 0; if (q.length < 7) for (const o of O) { const b = a + o; if (on[b] && node[b] < 0 && deg(b) > 2) { node[b] = c; q.push(b) } } } V.push({ x: x / q.length, y: y / q.length, E: [] }) }
  for (const i of P) if (node[i] < 0 && deg(i) === 1) { node[i] = V.length; V.push({ x: i % W, y: i / W | 0, E: [] }) }
  const used = new Uint8Array(n), E = [], go = (a, b) => { const L = []; let p = a, i = b; while (node[i] < 0) { used[i] = 1; L.push([i % W, i / W | 0]); let t = -1; for (const o of O) { const j = i + o; if (j === p || !on[j] || used[j] || node[j] >= 0 && L.length < 2 && node[j] === node[a]) continue; if (t < 0 || node[j] >= 0 && node[t] < 0) t = j } if (t < 0) return [L, -1]; p = i; i = t } return [L, node[i]] }
  for (const i of P) { if (node[i] < 0) continue; const a = node[i]; for (const o of O) { const j = i + o; if (!on[j] || node[j] === a) continue; if (node[j] >= 0) { if (node[j] > a && !V[a].E.some(e => E[e].b === node[j] && !E[e].L.length)) { V[a].E.push(E.length); V[node[j]].E.push(E.length); E.push({ a, b: node[j], L: [] }) } continue } if (used[j]) continue; const [L, b] = go(i, j); V[a].E.push(E.length); if (b >= 0) V[b].E.push(E.length); E.push({ a, b, L }) } }
  for (const i of P) if (node[i] < 0 && !used[i]) { const [L] = go(i, i); if (L.length > 5) { L.push(L[0]); E.push({ a: -1, b: -1, L, loop: true }) } }
  for (const e of E) { if (e.a >= 0) e.L.unshift([V[e.a].x, V[e.a].y]); if (e.b >= 0) e.L.push([V[e.b].x, V[e.b].y]) }
  // 挂在线上的小毛刺不要
  const live = v => V[v].E.filter(e => !E[e].gone); for (const e of E) if (!e.loop && e.a >= 0 && span(e.L) < 5 && (live(e.a).length === 1) !== (e.b < 0 || live(e.b).length === 1)) e.gone = true
  // 岔路口：顺着走过去的两段接成一根
  const way = (e, v) => { const L = e.a === v ? e.L : [...e.L].reverse(), k = Math.min(L.length - 1, 9), x = L[k][0] - L[0][0], y = L[k][1] - L[0][1], l = H(x, y) || 1; return [x / l, y / l] }, mate = new Map(), key = (e, v) => e * 2 + (E[e].a === v ? 0 : 1)
  V.forEach((v, i) => { const L = live(i).filter((e, k, a) => a.indexOf(e) === k && E[e].a !== E[e].b), T = []; for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const p = way(E[L[a]], i), q = way(E[L[b]], i); T.push([-(p[0] * q[0] + p[1] * q[1]), L[a], L[b]]) } T.sort((a, b) => b[0] - a[0]); for (const [c, a, b] of T) { if (c < (L.length === 2 ? -.2 : .5) || mate.has(key(a, i)) || mate.has(key(b, i))) continue; mate.set(key(a, i), key(b, i)); mate.set(key(b, i), key(a, i)) } })
  const done = new Set(), R = [], walk = (e, s) => { const L = []; while (!done.has(e)) { done.add(e); const q = s ? [...E[e].L].reverse() : E[e].L; L.push(...(L.length ? q.slice(1) : q)); const m = mate.get(e * 2 + (s ? 0 : 1)); if (m == null) break; e = m >> 1; s = m & 1 } return L }
  E.forEach((e, i) => { if (e.gone || done.has(i)) return; if (e.loop) { done.add(i); R.push(e.L) } else if (!mate.has(i * 2)) R.push(walk(i, 0)); else if (!mate.has(i * 2 + 1)) R.push(walk(i, 1)) }); E.forEach((e, i) => { if (!e.gone && !done.has(i)) R.push(walk(i, 0)) })
  return R.filter(P => P.length > 2 && span(P) > least).map(ease)
}
// 把格子的锯齿抹平；两头不动，绕一圈的没有头
function ease(P) { const n = P.length, O = [], c = n > 12 && H(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) < 1.5, at = i => c ? P[((i % (n - 1)) + n - 1) % (n - 1)] : P[i]; for (let i = 0; i < n; i += i + 2 < n || i === n - 1 ? 2 : 1) { const r = c ? 4 : Math.min(4, i, n - 1 - i); let x = 0, y = 0, m = 0; for (let j = -r; j <= r; j++) { const q = at(i + j), w = r + 1 - Math.abs(j); x += q[0] * w; y += q[1] * w; m += w } O.push([x / m + .5, y / m + .5]) } return O }

// ———— 二、带过去 ————
// 都是屏幕上的点（纸放大了，就更听手的）。NEAR 以内带走 PULL 那么多，FAR 以外不管，REACH 以外连看都不看。
//   「哪一根」不是看这一点离谁最近，是看整条路：跟着一根走不花钱，谁都不跟每步 FREE，开始跟、放开各 ON，跳到旁边平行的那一根越远越贵（最贵 MOST）；方向不对也要花钱。挑最便宜的一条路
const NEAR = 13, FAR = 25, REACH = 36, PULL = .8, FREE = 4, ON = 4, MOST = 12, CELL = 36, STEP = 4
const share = d => PULL * (1 - step(NEAR, FAR, d)), brief = l => clamp(l / 44, .4, 1)          // brief：短的一笔，要更近才算。十五点长的一横，六点以内
export class Guide {
  constructor(L, { px = 1 } = {}) {
    Object.assign(this, lines(L, px, Math.max(3, 2 * px)), { px, grid: new Map() }); const { X, R } = this, n = X.length / 2; this.who = new Int32Array(n); this.done = new Uint16Array(n); this.seen = new Int32Array(n).fill(-1); this.log = []; R.forEach(([a, z], k) => this.who.fill(k, a, z + 1)); for (let i = 0; i < n; i++) { const k = this.cell(X[2 * i], X[2 * i + 1]), c = this.grid.get(k); c ? c.push(i) : this.grid.set(k, [i]) }
  }
  cell(x, y) { return Math.floor(x / CELL) * 8192 + Math.floor(y / CELL) }
  around(x, y, r, f) { const x1 = Math.floor((x + r) / CELL), y0 = Math.floor((y - r) / CELL), y1 = Math.floor((y + r) / CELL); for (let a = Math.floor((x - r) / CELL); a <= x1; a++) for (let b = y0; b <= y1; b++) { const c = this.grid.get(a * 8192 + b); if (c) for (const i of c) f(i) } }
  at(q) { const { X } = this, i = clamp(Math.floor(q), 0, X.length / 2 - 2), u = q - i; return [X[2 * i] + (X[2 * i + 2] - X[2 * i]) * u, X[2 * i + 1] + (X[2 * i + 3] - X[2 * i + 1]) * u] }
  // 经过 (x, y) 旁边的线，每一根最近的那个地方：q 第几点、k 哪一根、d 多远（已经描过的，shy 的时候算三倍远）、c 有多不像是它。
  //   (ux, uy)：手走的方向，是看后面 r0、前面 r1 那么长得来的；线的方向也看一样长，转弯的地方才比得准
  near(x, y, ux, uy, r0, r1, shy) {
    const { X, R, who, gap } = this, I = [], out = []; this.around(x, y, REACH, i => { const a = X[2 * i] - x, b = X[2 * i + 1] - y; if (a * a + b * b < REACH * REACH) I.push(i) }); I.sort((a, b) => a - b)
    for (let s = 0; s < I.length;) { let e = s, b = I[s], best = 1e9; while (e < I.length && (e === s || I[e] - I[e - 1] < 4 && who[I[e]] === who[I[s]])) { const i = I[e++], d = (X[2 * i] - x) ** 2 + (X[2 * i + 1] - y) ** 2; if (d < best) { best = d; b = i } } s = e; const [z0, z1] = R[who[b]]; let g = null
      for (let i = Math.max(z0, b - 1); i <= b && i < z1; i++) { const x0 = X[2 * i], y0 = X[2 * i + 1], tx = X[2 * i + 2] - x0, ty = X[2 * i + 3] - y0, l = H(tx, ty) || 1, u = clamp(((x - x0) * tx + (y - y0) * ty) / l / l), d = H(x - x0 - tx * u, y - y0 - ty * u); if (!g || d < g.d) g = { q: i + u, k: who[b], d, x: x0 + tx * u, y: y0 + ty * u, w: Math.sign(ux * tx + uy * ty) || 1 } } if (!g) continue
      const a = clamp(Math.round(g.q - g.w * r0 / gap), z0, z1), c = clamp(Math.round(g.q + g.w * r1 / gap), z0, z1), vx = X[2 * c] - X[2 * a], vy = X[2 * c + 1] - X[2 * a + 1], same = a === c ? 1 : (ux * vx + uy * vy) / (H(vx, vy) || 1)
      if (shy && this.done[Math.round(g.q)]) g.d *= 3; g.c = Math.min(FREE + .6, (Math.min(g.d, 24) / 12) ** 2 + 8 * (1 - step(.82, .98, same)) + ((z1 - z0) * gap < 24 ? .4 : 0)); out.push(g) }
    return out.length > 7 ? out.sort((a, b) => a.c - b.c).slice(0, 7) : out
  }
  // 手走了 h 点，从 a 换到 b 要花多少（跨过小小的断口很便宜）
  move(a, b, h, ux, uy) { if (!a || !b) return a || b ? ON : 0; const x = b.x - a.x, y = b.y - a.y, j = Math.max(0, H(x, y) - 1.5 * h - 1) / 3, w = a.k === b.k && Math.abs(a.q - b.q) * this.gap < 40 ? 0 : Math.abs(x * uy - y * ux) / 3; return Math.min(MOST, j * j + w * w + (a.k === b.k ? 0 : .6)) }
  // 笔还没抬：照目前看来最像的那一根，慢慢靠过去。S：帮手正在画的那一笔，i：新来的点，ds：手走了多远
  follow(S, i, ds) {
    const { Z } = S, x = Z[2 * i], y = Z[2 * i + 1]; while (S.back < i - 1 && H(x - Z[2 * S.back + 2], y - Z[2 * S.back + 3]) >= 20) S.back++; const ax = x - Z[2 * S.back], ay = y - Z[2 * S.back + 1], l = H(ax, ay), was = S.goal
    if (l > 5) { const ux = ax / l, uy = ay / l, old = S.col; S.col = [null, ...this.near(x, y, ux, uy, l, 0, true)].map(g => { let m = old ? 1e9 : 0; if (old) for (const [p, c] of old) m = Math.min(m, c + this.move(p, g, ds, ux, uy)); return [g, m + (g ? g.c : FREE) * ds / STEP] }); let b = S.col[0]; for (const q of S.col) if (q[1] < b[1]) b = q; const low = b[1]; for (const q of S.col) q[1] -= low; S.goal = b[0] }
    const T = S.goal; if (T) S.mean = was ? S.mean + (T.d - S.mean) * Math.min(1, ds / 25) : T.d; const p = T ? share(S.mean / brief(S.run)) : 0, bx = (T ? p * (T.x - x) : 0) - S.ox, by = (T ? p * (T.y - y) : 0) - S.oy, a = H(bx, by), r = (T ? .35 : .6) * ds, k = a > r ? r / a : 1; S.ox += bx * k; S.oy += by * k; S.Y[2 * i] = x + S.ox; S.Y[2 * i + 1] = y + S.oy
  }
  // 抬笔了，整条路都看得到：从头到尾哪一根最说得通，就带到哪一根旁边。返回有多少是跟着线走的（0–1）
  settle(S) {
    const { n, Z, Y, C, M } = S, { gap } = this, D = new Float64Array(n); Y.set(Z.subarray(0, 2 * n)); for (let i = 1; i < n; i++) D[i] = D[i - 1] + H(Z[2 * i] - Z[2 * i - 2], Z[2 * i + 1] - Z[2 * i - 1]); const all = D[n - 1]; if (!(all > 9)) return 0
    const m = Math.max(3, Math.round(all / STEP) + 1), h = all / (m - 1), A = new Float64Array(2 * m); for (let j = 0, i = 0; j < m; j++) { const d = j * h; while (i < n - 2 && D[i + 1] < d) i++; const u = clamp((d - D[i]) / (D[i + 1] - D[i] || 1)); A[2 * j] = Z[2 * i] + (Z[2 * i + 2] - Z[2 * i]) * u; A[2 * j + 1] = Z[2 * i + 1] + (Z[2 * i + 3] - Z[2 * i + 1]) * u }          // 手走过的路，每四点量一次
    let W = this.match(A, m, h, false); W = this.nudge(A, W, m, h)
    // 真的在描吗？自己画的圆、星星、字，刚好在图的线旁边，会东一小段西一小段地搭上，硬带过去，圆就开了。短的（二百二十点以内）看整笔；长的，每个地方看前后七十五点，留下来不到六十点的一小段也不算：不像在描的，不带
    const poor = (a, z) => { let c = 0; for (let j = a; j < z; j++) c += W[j] ? W[j].c : FREE; return c > .35 * FREE * (z - a) }; if (all < 220) { if (poor(0, m)) return 0 } else { const r = Math.round(75 / h); W = W.map((g, j) => g && !poor(Math.max(0, Math.min(j - r, m - 2 * r)), Math.min(m, Math.max(j + r, 2 * r))) ? g : null); for (let j = 0; j < m; j++) { if (!W[j]) continue; let e = j, z = j; for (; e < m && (W[e] || (e - z) * h < 26); e++) if (W[e]) z = e; if ((z - j) * h < 60) W.fill(null, j, z + 1); j = e } }
    const less = brief(all), on = W.filter(Boolean); if (!on.length) return 0; if (on.filter(g => !this.done[Math.round(g.q)]).length * h < Math.max(14, .25 * on.length * h)) W = this.match(A, m, h, true)          // 差不多全是描过的：是在旁边排线，或者再描黑一点
    // 带多少，看这一带（前后四十点）平均离多远，也看这一整段大半离多远，不看这一点：手一路都贴着线、只是中间滑开一下，也带回来，不留一个包
    const P = new Float64Array(m); for (let j = 0; j < m; j++) { if (!W[j]) continue; let e = j; while (e < m && W[e]) e++; const mid = W.slice(j, e).map(g => g.d).sort((a, b) => a - b)[(e - j) >> 1], r = Math.round(40 / h); for (let i = j; i < e; i++) { let s = 0, w = 0; for (let q = Math.max(j, i - r); q < Math.min(e, i + r + 1); q++) { const v = r + 1 - Math.abs(q - i); s += W[q].d * v; w += v } s /= w; P[i] = share((mid < s ? mid * .7 + s * .3 : s) / less) } j = e - 1 }
    // 图上的角，手绕过去的时候多半会切掉：离那个角最近的那一点，带到角上去
    const V = new Float64Array(2 * m), Q = W.map(g => g && g.q), cut = new Uint8Array(m), pins = [], bend = j => { const a = Math.max(0, j - 2), b = Math.min(m - 1, j + 2); if (a === j || b === j) return 0; const ux = A[2 * j] - A[2 * a], uy = A[2 * j + 1] - A[2 * a + 1], wx = A[2 * b] - A[2 * j], wy = A[2 * b + 1] - A[2 * j + 1]; return Math.abs(Math.atan2(ux * wy - uy * wx, ux * wx + uy * wy)) }
    for (const k of this.K) { let b = -1, v = 1e9, lo = 1e9, hi = -1e9; const kx = this.X[2 * k], ky = this.X[2 * k + 1]; for (let j = 0; j < m; j++) { const g = W[j]; if (!g || g.k !== this.who[k] || Math.abs(g.q - k) * gap > 26) continue; lo = Math.min(lo, g.q); hi = Math.max(hi, g.q); const d = H(A[2 * j] - kx, A[2 * j + 1] - ky) - 3 * bend(j); if (d < v) { v = d; b = j } } if (b >= 0 && lo <= k + 2 && hi >= k - 2 && H(A[2 * b] - kx, A[2 * b + 1] - ky) < 30) pins.push([b, k]) }
    for (const [b, k] of pins) { cut[b] = 1; const r = 14 / h; for (let j = Math.max(0, Math.ceil(b - r)); j <= Math.min(m - 1, b + r); j++) if (W[j]?.k === this.who[k]) Q[j] += (k - Q[j]) * (1 - Math.abs(j - b) / r) }
    for (let j = 0; j < m; j++) { const g = W[j]; if (!g) continue; const [x, y] = Q[j] === g.q ? [g.x, g.y] : this.at(Q[j]), vx = P[j] * (x - A[2 * j]), vy = P[j] * (y - A[2 * j + 1]), f = Math.min(1, 24 / (H(vx, vy) || 1)); V[2 * j] = vx * f; V[2 * j + 1] = vy * f }          // 再怎么样也不会带走二十四点以上
    for (let j = 0; j < m; j++) { if (W[j]) continue; let e = j; while (e < m && !W[e]) e++; const a = j - 1; if (a >= 0 && e < m && (e - j) * h < 26) for (let i = j; i < e; i++) for (const c of [0, 1]) V[2 * i + c] = (V[2 * a + c] * (e - i) + V[2 * e + c] * (i - a)) / (e - a); j = e - 1 }          // 短的断口，接过去
    // 线往旁边滑，手每走一点最多滑 .45（从两头各看一遍，取中间），再抹匀一次；只有到了角上可以一下子变
    const F = new Float64Array(2 * m), one = (from, to, s) => { let x = V[2 * from], y = V[2 * from + 1]; for (let j = from; j !== to; j += s) { const dx = V[2 * j] - x, dy = V[2 * j + 1] - y, l = H(dx, dy), t = .45 * h * (cut[j] || cut[j - s] ? 6 : 1), f = l > t ? t / l : 1; x += dx * f; y += dy * f; F[2 * j] += x / 2; F[2 * j + 1] += y / 2 } }; one(0, m, 1); one(m - 1, -1, -1)
    const r = Math.max(1, Math.round(8 / h)); for (let j = 0; j < m; j++) { let x = F[2 * j] * (r + 1), y = F[2 * j + 1] * (r + 1), w = r + 1; if (!cut[j]) for (const s of [-1, 1]) for (let i = 1; i <= r; i++) { const e = j + s * i; if (e < 0 || e >= m) break; const q = r + 1 - i; x += F[2 * e] * q; y += F[2 * e + 1] * q; w += q; if (cut[e]) break } V[2 * j] = x / w; V[2 * j + 1] = y / w }
    for (let i = 0; i < n; i++) { const d = D[i] / h, j = Math.min(m - 2, Math.floor(d)), u = clamp(d - j); Y[2 * i] += V[2 * j] + (V[2 * j + 2] - V[2 * j]) * u; Y[2 * i + 1] += V[2 * j + 1] + (V[2 * j + 3] - V[2 * j + 1]) * u; if (P[Math.round(d)] > .4) C[i] = M[i] = 1 }
    for (const [b] of pins) { let i = 0; while (i < n - 1 && Math.abs(D[i + 1] - b * h) < Math.abs(D[i] - b * h)) i++; S.crease(i, n, 1) } return W.filter(Boolean).length / m
  }
  // 手整个偏了的时候，每一点各自找最近的线，会找到另外一边去（眼珠、鼻孔、两只耳朵尖）。先把这一笔顺着偏的方向挪过去一点再找，挪得越近越好；一段一段慢慢挪（前后一百多点一起看），样子不会变。带多少，还是看原来离多远
  nudge(A, W, m, h) {
    const off = W => W.reduce((s, g) => s + (g ? Math.min(14, g.d) : 14), 0) / m, r = Math.round(110 / h), T = new Float64Array(2 * m); let best = off(W), B = A
    for (let k = 0; k < 4 && best > (m * h < 150 ? 1 : 2.5); k++) {
      const R = new Float64Array(2 * m), N = new Float64Array(m), Q = T.slice(); let c = 0; for (let j = 0; j < m; j++) { const g = W[j]; if (!g) continue; c++; const x = g.x - B[2 * j], y = g.y - B[2 * j + 1]; for (let i = Math.max(0, j - r), e = Math.min(m - 1, j + r); i <= e; i++) { const v = (1 - Math.abs(i - j) / (r + 1)) ** 2; R[2 * i] += x * v; R[2 * i + 1] += y * v; N[i] += v } } if (c < .4 * m) break
      for (let j = 0; j < m; j++) { const f = 1.4 / Math.max(N[j], 1.5), x = Q[2 * j] + R[2 * j] * f, y = Q[2 * j + 1] + R[2 * j + 1] * f, q = Math.min(1, 20 / (H(x, y) || 1)); Q[2 * j] = x * q; Q[2 * j + 1] = y * q } const C = A.map((v, i) => v + Q[i]), U = this.match(C, m, h, false), f = off(U); if (f > best - .05) break; best = f; W = U; B = C; T.set(Q)
    }
    return B === A ? W : W.map((g, j) => g && { ...g, d: H(g.x - A[2 * j], g.y - A[2 * j + 1]) })
  }
  // 每一步都有几个猜测（连「谁都不跟」也算一个），找从头到尾最便宜的那一条路
  match(A, m, h, shy) {
    const col = [], e = Math.max(1, Math.round(16 / h)); for (let j = 0; j < m; j++) { const a = Math.max(0, j - e), b = Math.min(m - 1, j + e), dx = A[2 * b] - A[2 * a], dy = A[2 * b + 1] - A[2 * a + 1], l = H(dx, dy) || 1, was = col[j - 1]; col.push([null, ...this.near(A[2 * j], A[2 * j + 1], dx / l, dy / l, (j - a) * h, (b - j) * h, shy)].map(g => { let c = was ? 1e18 : 0, from = -1; if (was) was.forEach((p, i) => { const v = p.c + this.move(p.g, g, h, dx / l, dy / l); if (v < c) { c = v; from = i } }); return { g, c: c + (g ? g.c : FREE), from } })) }
    const W = Array(m).fill(null); let b = 0; col[m - 1].forEach((q, i) => { if (q.c < col[m - 1][b].c) b = i }); for (let j = m - 1; j >= 0; j--) { const q = col[j][b]; W[j] = q.g; b = q.from } return W
  }
  // 纸上多了一笔（纸上的点 [[x, y], …]）：它盖住的那几段线，算描过了。退一笔就 back
  mark(s) {
    const { X, done, who, px, seen } = this, r = 4.5 * px, me = this.log.length, L = []; this.log.push(L); for (let i = 1; i < s.length; i++) { const x0 = s[i - 1][0] * px, y0 = s[i - 1][1] * px, dx = s[i][0] * px - x0, dy = s[i][1] * px - y0, l = H(dx, dy), m = Math.ceil(l / (3 * px)) || 1; if (l) for (let k = 0; k <= m; k++) { const x = x0 + dx * k / m, y = y0 + dy * k / m; this.around(x, y, r, q => { if (seen[q] === me || (X[2 * q] - x) ** 2 + (X[2 * q + 1] - y) ** 2 > r * r) return; const e = who[q + 1] === who[q] ? q : q - 1, tx = X[2 * e + 2] - X[2 * e], ty = X[2 * e + 3] - X[2 * e + 1]; if (Math.abs(tx * dx + ty * dy) > .6 * l * H(tx, ty)) { seen[q] = me; done[q]++; L.push(q) } }) } }
  }
  back() { for (const q of this.log.pop() || []) { this.done[q]--; this.seen[q] = -1 } }
}
