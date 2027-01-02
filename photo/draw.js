// 照片 → 几笔、完整、加影子、外形。纯计算：网络从外面给（run），这里只管看懂和画。
// run(哪个, 平面 RGB 0–1, 宽, 高) → Float32Array。'who' 主角在哪里（320×320）；'fine' 细线；'coarse' 粗线
import { trace, join, stroke, even, smooth, ink, reseed, rnd, blur } from './pen.js'
import { face, spot, ASK, SURE } from './face.js'
import { fit, at, clamp, step, luma, tone, parts, guided, away, rim, fillPoly } from './pic.js'
import { loose } from './ring.js'
export const LONG = 1000, FEW = 800, BODY = 500
const MEAN = [.485, .456, .406], STD = [.229, .224, .225], N = 320, now = () => performance.now()
const size = (w, h, long, m = 1) => { const k = long / Math.max(w, h); return [Math.max(m, Math.round(w * k / m) * m), Math.max(m, Math.round(h * k / m) * m)] }

// 取照片的一块，太暗的先调亮：look([x0, y0, x1, y1], 宽, 高)
const eyes = ({ rgba, w, h }) => { const [sw, sh] = size(w, h, N), T = tone(luma(fit(rgba, w, h, [0, 0, w, h], sw, sh, 4, 3, 1 / 255), sw * sh)); return (r, W, H) => { const a = fit(rgba, w, h, r, W, H, 4, 3); for (let i = 0; i < a.length; i++) { const v = clamp(a[i], 0, 254.99), j = v | 0; a[i] = T[j] + (T[j + 1] - T[j]) * (v - j) } return a } }
// 只找外形，不描线：画里的线是它自己的，只差一个外形的时候用。只跑「主角在哪里」那个小网络，比整套快十倍。认不出主角就是 null
export async function find(src, { run, only = null, note = {} } = {}) {
  const { w, h } = src, look = eyes(src), S = await subject({ w, h, look, run, only, whole: false, note }), M = S && S.mask([0, 0, w, h]); return M && !note.hand ? { body: M.m, w: M.w, h: M.h } : null
}
export async function draw({ rgba, w, h }, { run, only = null, near = false, whole = false, on = () => {}, note = {} } = {}) {
  const t0 = now(), tick = k => { note[k] = Math.round(now() - t0) }, look = eyes({ rgba, w, h }); reseed(20261228)

  // 一、主角在哪里
  const S = await subject({ w, h, look, run, only, whole, note }); tick('who'); const all = [0, 0, w, h]
  let F = all, M = S && S.mask(F);
  if (M && (near || only || Math.max((M.box[2] - M.box[0]) / w, (M.box[3] - M.box[1]) / h) < .62)) {          // 主角只占一小块，或者是主人圈的：凑近了画，不要缩在角落
    F = grow(M.box, .075, all); M = S.mask(F) || M }
  const W = F[2] - F[0], H = F[3] - F[1], C = M ? grow(M.box, .075, F) : F, cw = C[2] - C[0], ch = C[3] - C[1], share = Math.max(cw, ch) / Math.max(W, H); note.box = M && M.box.map(v => Math.round(v)); tick('mask')
  if (M && !note.hand) { const L = loose(M.m, M.w, M.h); if (L) on('who', L, 0, 0, [F[0] / w, F[1] / h, F[2] / w, F[3] / h]) }          // 知道画谁了：线还要等，先圈给他看，圈错了早一点知道
  const from = M ? (x, y) => at(M.m, M.w, M.h, (x - F[0]) / W * M.w - .5, (y - F[1]) / H * M.h - .5) : null
  // 网络那张图上的坐标 → 要给出去的那张图。u：网络的一格等于那张图几个像素
  const place = (nw, nh, long) => { const k = long / Math.max(W, H), u = cw / nw * k; return { k: u, dx: (C[0] - F[0] + cw / nw / 2) * k - .5, dy: (C[1] - F[1] + ch / nh / 2) * k - .5, W: Math.round(W * k), H: Math.round(H * k) } }
  const around = (nw, nh) => { if (!M) return null; const m = grid(C, nw, nh, from); return { m, out: away(m, nw, nh, 1) } }
  const lines = async (net, x, nw, nh, ask) => { const y = await run(net, x, nw, nh, ask), o = new Float32Array(y.length); for (let i = 0; i < o.length; i++) o[i] = clamp((1 - y[i] - .04) / .96); o.ask = y.ask; return o }          // ask：顺便问它脸在哪里（face.js）。不会答的网络就没有 o.ask

  // 二、几笔：粗网络说哪些线重要，细网络说线在哪里
  const [aw, ah] = size(cw, ch, clamp(Math.round(share * 340), 272, 320), 4), x1 = look(C, aw, ah), co = await lines('coarse', x1, aw, ah, ASK.coarse), fi = await lines('fine', x1, aw, ah, ASK.fine), z1 = around(aw, ah), p1 = place(aw, ah, FEW); tick('few1')
  const edge = M && !note.hand ? outline(M, F, C, aw, ah, co, fi, S.sure) : null, S1 = simple(co, fi, aw, ah, z1, edge, p1.k), few = new Float32Array(p1.W * p1.H)
  // 找得到一张脸：眼睛、鼻子、嘴重新画，横过脸的毛不要。只改「几笔」；后面三种照旧用原来的 S1，随机数也接回原来的地方，一个点都不会变
  const f = note.face || co.ask && fi.ask && spot(co.ask, fi.ask, z1 && { m: z1.m, w: aw, h: ah }), F1 = f && (note.face || f.score > SURE) ? face(S1, f, { fi, co, w: aw, h: ah, edge, u: p1.k, look, C, note }) : null; if (f) note.score = f.score; if (F1) note.face = f; tick('found')
  for (const s of F1 || S1) ink(few, p1.W, p1.H, s, { r: 1.55, ...p1, taper: 11 }); if (F1) { reseed(20261228); for (let i = 0; i < 4 * S1.length; i++) rnd() } tick('few'); note.nfew = (F1 || S1).length; const part = [F[0] / w, F[1] / h, F[2] / w, F[3] / h]; await on('few', few, p1.W, p1.H, part)

  // 三、完整：细网络再看清楚一点；几笔里有、这里漏掉的线补回来
  const [bw, bh] = size(cw, ch, clamp(Math.round(share * 540), 288, 512), 4), fine = await lines('fine', look(C, bw, bh), bw, bh), z2 = around(bw, bh), p2 = place(bw, bh, LONG); tick('full1')
  const S2 = complete(fine, bw, bh, z2, edge, S1, bw / aw, p2.k), full = new Float32Array(p2.W * p2.H)
  for (const s of S2) ink(full, p2.W, p2.H, s, { r: 1.3, ...p2, taper: 9 }); tick('full'); note.nfull = S2.length; await on('full', full, p2.W, p2.H, part)

  // 四、影子
  const shade = full.slice(), L2 = luma(look(F, p2.W, p2.H), p2.W * p2.H), M2 = M ? grid(F, p2.W, p2.H, from) : null, S3 = hatch(L2, M2, p2.W, p2.H, note)
  for (const s of S3) ink(shade, p2.W, p2.H, s, { r: s.r, dark: s.d, taper: 14, tip: .3 }); tick('shade'); await on('shade', shade, p2.W, p2.H, part)

  // 五、外形
  let shape = null; if (edge) { shape = new Float32Array(p1.W * p1.H); for (const s of edge.loops) ink(shape, p1.W, p1.H, s, { r: 1.6, ...p1, taper: 12 }) } tick('all')
  const style = { W: p2.W, H: p2.H, lines: S2, edge: edge && edge.loops, pl: p2, pe: place(aw, ah, LONG), L: L2, M: M2 }          // 换画风要用的（style.js）
  return { style, F, few, full, shade, shape, body: edge && M.m, wf: p1.W, hf: p1.H, w: p2.W, h: p2.H, bw: M && M.w, bh: M && M.h, box: M && M.box, sets: { few: F1 || S1, full: S2, hatch: S3, shape: edge && edge.loops }, p1, p2, ms: now() - t0 }
}
const grid = (r, W, H, f) => { const o = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) o[y * W + x] = f(r[0] + (x + .5) / W * (r[2] - r[0]), r[1] + (y + .5) / H * (r[3] - r[1])); return o }
const grow = (b, k, lim) => { const g = k * Math.max(b[2] - b[0], b[3] - b[1]); return [Math.max(lim[0], b[0] - g), Math.max(lim[1], b[1] - g), Math.min(lim[2], b[2] + g), Math.min(lim[3], b[3] + g)] }
const hull = (L, r, W, H) => { const b = [1e9, 1e9, -1e9, -1e9]; for (const c of L) { b[0] = Math.min(b[0], c.x0); b[1] = Math.min(b[1], c.y0); b[2] = Math.max(b[2], c.x1); b[3] = Math.max(b[3], c.y1) } return [r[0] + b[0] / W * (r[2] - r[0]), r[1] + b[1] / H * (r[3] - r[1]), r[0] + b[2] / W * (r[2] - r[0]), r[1] + b[3] / H * (r[3] - r[1])] }

// ———— 主角 ————
// 先看整张，再凑近看一次，两次合起来。看不清楚（风景、房间、一桌子东西）就返回 null，不硬选一个
async function subject({ w, h, look, run, only, whole, note }) {
  const all = [0, 0, w, h], n = N * N, poly = only && only.length > 2 ? only.map(p => [p[0] * w, p[1] * h]) : null; if (whole && !poly) return null
  const who = async r => { const a = look(r, N, N); let m = 1e-6; for (const v of a) if (v > m) m = v; for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) a[c * n + i] = (a[c * n + i] / m - MEAN[c]) / STD[c]; return run('who', a, N, N) }
  const second = (p, c) => (x, y) => x >= c[0] && x < c[2] && y >= c[1] && y < c[3] ? at(p, N, N, (x - c[0]) / (c[2] - c[0]) * N - .5, (y - c[1]) / (c[3] - c[1]) * N - .5) : 0
  let seen, C
  if (poly) { C = grow([Math.min(...poly.map(p => p[0])), Math.min(...poly.map(p => p[1])), Math.max(...poly.map(p => p[0])), Math.max(...poly.map(p => p[1]))], .06, all); seen = second(await who(C), C) }
  else {
    const p1 = await who(all), P = parts(p1.map(v => v > .5 ? 1 : 0), N, N).list; if (!P.length || P[0].n < n * .008) return null
    C = grow(hull(P.filter(c => c.n >= P[0].n * .2), all, N, N), .12, all); const s2 = second(await who(C), C); seen = (x, y) => { const v = at(p1, N, N, x / w * N - .5, y / h * N - .5); return Math.max((v + s2(x, y)) / 2, v * 1.2 - .4) }
    const q = grid(all, N, N, seen), Q = parts(q.map(v => v > .5 ? 1 : 0), N, N).list; let A = 0, I = 0, U = 0, mid = 0, cx = 0, cy = 0
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, v = q[i], a = p1[i] > .5, b = s2((x + .5) / N * w, (y + .5) / N * h) > .5; if (a && b) I++; if (a || b) U++; if (v > .5) { A++; cx += x; cy += y } if (v > .2 && v < .8) mid++ } if (!A) return null
    const m = Q[0], main = m.n / Q.reduce((s, c) => s + c.n, 0), off = Math.hypot(cx / A / N - .5, cy / A / N - .5), same = I / U, vague = mid / A, area = A / n, fill = m.n / ((m.x1 - m.x0) * (m.y1 - m.y0)); Object.assign(note, { area: +area.toFixed(2), main: +main.toFixed(2), off: +off.toFixed(2), same: +same.toFixed(2), vague: +vague.toFixed(2), fill: +fill.toFixed(2) })
    if (area < .015 || main < .65 || same < .5 || off > (same > .95 && vague < .12 ? .3 : .21) || fill > .88 && area > .3 || vague > .7 && area < .15) return null        // 太小、好几样、两次看的不一样、太靠边、整个窗框、一小块而且模模糊糊（街景）
  }
  const mask = F => {
    const [W, H] = size(F[2] - F[0], F[3] - F[1], BODY), k = W * H, p = grid(F, W, H, seen); let ring = null, hand = false
    if (poly) { ring = fillPoly(poly.map(p => [(p[0] - F[0]) / (F[2] - F[0]) * W, (p[1] - F[1]) / (F[3] - F[1]) * H]), W, H); let a = 0, b = 0; for (let i = 0; i < k; i++) { a += ring[i]; b += p[i] > .5 ? ring[i] : 0 } hand = whole || b < a * .22; for (let i = 0; i < k; i++) p[i] = hand ? ring[i] : p[i] * ring[i]; note.hand = hand }        // 圈里认不出东西，就用手指圈的那一圈
    const a = parts(p.map(v => v > .5 ? 1 : 0), W, H); if (!a.list.length) return null; const drop = new Set(a.list.filter(c => c.n < a.list[0].n * (poly ? .04 : .12)).map(c => c.id)); for (let i = 0; i < k; i++) if (drop.has(a.lab[i])) p[i] = 0
    const c = look(F, W, H), g = hand ? p : guided(...colour(p, c, W, H, ring), W, H, 8, 5e-4), m = new Float32Array(k); for (let i = 0; i < k; i++) m[i] = step(g[i], .3, .7); const z = parts(m.map(v => v > .5 ? 1 : 0), W, H); if (!z.list.length) return null
    const good = z.list.filter(c => c.n >= z.list[0].n * .06), ok = new Set(good.map(c => c.id)); for (let i = 0; i < k; i++) if (z.lab[i] && !ok.has(z.lab[i])) m[i] = 0
    return { m, w: W, h: H, box: hull(good, F, W, H) }
  }
  return { mask, sure: poly ? () => 1 : (xi, yi, xo, yo) => seen(xi, yi) - seen(xo, yo) }
}
// 主角是什么颜色、背景是什么颜色：网络说不准的地方，让颜色帮忙。返回 [照着哪张图修边, 新的遮罩]
function colour(p, c, W, H, ring) {
  const k = W * H, B = 16, f = new Float32Array(B * B * B), b = new Float32Array(B * B * B), q = i => (Math.min(15, c[i] * 16 | 0) * B + Math.min(15, c[k + i] * 16 | 0)) * B + Math.min(15, c[2 * k + i] * 16 | 0), A = [0, 0, 0], Z = [0, 0, 0]; let nf = 1, nb = 1, x0 = W, y0 = H, x1 = 0, y1 = 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p[y * W + x] > .5) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } const g = Math.max(x1 - x0, y1 - y0) * .2
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, v = p[i]; if (v > .75) { f[q(i)]++; nf++; for (let j = 0; j < 3; j++) A[j] += c[j * k + i] } else if (v < .12 && x > x0 - g && x < x1 + g && y > y0 - g && y < y1 + g) { b[q(i)]++; nb++; for (let j = 0; j < 3; j++) Z[j] += c[j * k + i] } }
  const soft = h => { for (const s of [1, B, B * B]) { const o = h.slice(); for (let i = 0; i < h.length; i++) { const a = (i / s | 0) % B; h[i] = o[i] * .5 + (a ? o[i - s] : o[i]) * .25 + (a < B - 1 ? o[i + s] : o[i]) * .25 } } }; soft(f); soft(b); soft(f); soft(b)
  const o = new Float32Array(k), G = new Float32Array(k), d = A.map((v, j) => v / nf - Z[j] / nb), l = Math.hypot(...d) || 1
  for (let i = 0; i < k; i++) { G[i] = (d[0] * c[i] + d[1] * c[k + i] + d[2] * c[2 * k + i]) / l * .8 + (.299 * c[i] + .587 * c[k + i] + .114 * c[2 * k + i]) * .4; const v = clamp(p[i], .02, .98), r = nb > 60 ? clamp(Math.log((f[q(i)] / nf + 2e-4) / (b[q(i)] / nb + 2e-4)), -2.6, 2.6) : 0; o[i] = p[i] < .02 ? 0 : 1 / (1 + Math.exp(-Math.log(v / (1 - v)) - .42 * r)); if (ring) o[i] *= ring[i] }
  return [G, o]
}

// 主角外面那一圈：遮罩的边，再靠到真的线上去（左右各找一点，选最黑、又走得顺的那条路）
// 找主角的时候，偶尔会沿着背景的一条缝（地板、桌边）多伸出一根细刺。往外长的、又细又短的，剪掉；椅子脚那样长的、耳朵那样宽的，都留着。p：[x, y, 粗细…]，头尾相接；side：主角有多大；off：剪下来的放这里
function unthorn(p, side, off) {
  const e = even({ ...stroke(p), ring: true }, 1).p, n = e.length / 3 - 1, far = Math.min(Math.round(side * .34), n >> 2), area = (i, k) => { let a = 0; for (let j = 0; j < k; j++) { const u = 3 * ((i + j) % n), v = 3 * (j === k - 1 ? i : (i + j + 1) % n); a += e[u] * e[v + 1] - e[v] * e[u + 1] } return a / 2 }, way = Math.sign(area(0, n)), cut = [], stay = new Uint8Array(n)
  for (let i = 0; i < n; i++) for (let k = far; k >= side * .045; k--) { const j = (i + k) % n, d = Math.hypot(e[3 * i] - e[3 * j], e[3 * i + 1] - e[3 * j + 1]); if (d > side * .024 || k < 3.6 * d) continue; const a = area(i, k + 1); if (Math.sign(a) !== way || Math.abs(a) > k * side * .013) continue
    if (k > side * .24) for (let q = 0; q <= k; q++) stay[(i + q) % n] = 1; else cut.push([i, k]); break }          // 比这还长的细条是它自己的脚，整条留着
  const gone = new Uint8Array(n); for (const [i, k] of cut.sort((a, b) => b[1] - a[1])) { let free = true; for (let j = 0; j <= k && free; j++) if (gone[(i + j) % n] || stay[(i + j) % n]) free = false; if (free) { off.push(Array.from({ length: k + 1 }, (_, j) => [e[3 * ((i + j) % n)], e[3 * ((i + j) % n) + 1]])); for (let j = 1; j < k; j++) gone[(i + j) % n] = 1 } }
  const o = []; for (let i = 0; i < n; i++) if (!gone[i]) o.push(e[3 * i], e[3 * i + 1], e[3 * i + 2]); if (o.length === 3 * n || o.length < 36) return p; o.push(o[0], o[1], o[2]); return o
}
function outline(M, F, C, nw, nh, co, fi, sure) {
  const sx = nw / (C[2] - C[0]), sy = nh / (C[3] - C[1]), kx = (F[2] - F[0]) / M.w * sx, ky = (F[3] - F[1]) / M.h * sy, ox = (F[0] - C[0]) * sx, oy = (F[1] - C[1]) * sy, side = Math.max(nw, nh)
  const R = rim(blur(M.m, M.w, M.h, 1), M.w, M.h), big = R.length ? R[0].area : 0, dark = blur(co.map((v, i) => Math.max(v, fi[i])), nw, nh, .8), loops = [], off = [], lim = (x, y) => x < 1.5 || y < 1.5 || x > nw - 2.5 || y > nh - 2.5
  for (const r of R.filter(r => r.area > big * .12).slice(0, 6)) {
    const p = []; for (let i = 0; i < r.p.length; i += 2) p.push((r.p[i] + .5) * kx + ox - .5, (r.p[i + 1] + .5) * ky + oy - .5, .6); p.push(p[0], p[1], .6); const s = even({ ...stroke(unthorn(p, side * (M.box ? Math.max((M.box[2] - M.box[0]) / (C[2] - C[0]), (M.box[3] - M.box[1]) / (C[3] - C[1])) : 1), off)), ring: true }, 1.5), n = s.n - 1; if (n < 12) continue
    const base = smooth({ ...s }, 2.2, { corner: 1.1, look: 5 }).p, wide = smooth({ ...s }, 5, { corner: 9 }).p, m = Math.max(3, Math.round(side * .016)), K = 2 * m + 1, NX = new Float32Array(n), NY = new Float32Array(n)
    for (let i = 0; i < n; i++) { const a = (i + n - 3) % n, b = (i + 3) % n, tx = wide[3 * b] - wide[3 * a], ty = wide[3 * b + 1] - wide[3 * a + 1], q = Math.hypot(tx, ty) || 1; NX[i] = ty / q; NY[i] = -tx / q }
    const cost = new Float32Array(2 * n * K), back = new Int8Array(2 * n * K), E = new Float32Array(n * K)
    for (let i = 0; i < n; i++) for (let o = 0; o < K; o++) { const x = base[3 * i] + NX[i] * (o - m), y = base[3 * i + 1] + NY[i] * (o - m); E[i * K + o] = (lim(x, y) ? 0 : -at(dark, nw, nh, x, y)) + Math.abs(o - m) / m * .16 }
    for (let j = 1; j < 2 * n; j++) { const i = j % n; for (let o = 0; o < K; o++) { let b = 1e9, f = 0; for (let d = -1; d <= 1; d++) { const q = o + d; if (q < 0 || q >= K) continue; const c = cost[(j - 1) * K + q] + (d ? .1 : 0); if (c < b) { b = c; f = d } } cost[j * K + o] = b + E[i * K + o]; back[j * K + o] = f } }
    let o = 0; for (let q = 1; q < K; q++) if (cost[(2 * n - 1) * K + q] < cost[(2 * n - 1) * K + o]) o = q; const O = new Int16Array(n); for (let j = 2 * n - 1; j >= 0; j--) { if (j >= n / 2 && j < n * 1.5) O[j % n] = o; o += back[j * K + o] }
    const q = []; for (let i = 0; i <= n; i++) { const j = i % n; q.push(base[3 * j] + NX[j] * (O[j] - m), base[3 * j + 1] + NY[j] * (O[j] - m), .5) } const L = smooth(even({ ...stroke(q), ring: true }, 1.4), 2, { corner: 1, look: 5 })
    // 哪一段是真的边：照片边上切断的不算，网络也说不准的不算
    L.real = new Uint8Array(L.n); const g = side * .035; for (let i = 0; i < L.n; i++) { const a = Math.max(0, i - 3), b = Math.min(L.n - 1, i + 3), x = L.p[3 * i], y = L.p[3 * i + 1], tx = L.p[3 * b] - L.p[3 * a], ty = L.p[3 * b + 1] - L.p[3 * a + 1], q = Math.hypot(tx, ty) || 1, u = ty / q * g, v = -tx / q * g, P = (X, Y) => [C[0] + (X + .5) / sx, C[1] + (Y + .5) / sy]; L.real[i] = !(x < 4 || y < 4 || x > nw - 5 || y > nh - 5) && Math.abs(sure(...P(x - u, y - v), ...P(x + u, y + v))) > .45 ? 1 : 0 } loops.push(L)
  }
  for (const q of off) { const D = away(fillPoly(q.map(([x, y]) => [(x + .5 - ox) / kx, (y + .5 - oy) / ky]), M.w, M.h), M.w, M.h, 1); for (let i = 0; i < D.length; i++) if (D[i] < 1.3) M.m[i] = 0 }          // 剪影也一起剪：「一步一步」的第一步、涂黑、影子用的是它
  { const D = away(M.m, M.w, M.h, 1); for (let i = 0; i < D.length; i++) if (D[i] > 2.5) M.m[i] = 0 }          // 离主角远一点的淡淡几块灰：不是它的，擦掉
  return { loops, nw, nh }
}

// ———— 挑线 ————
const worth = s => s.len * (.35 + s.a) * (s.up || 1), best = S => S.map(s => [worth(s), s]).sort((a, b) => b[0] - a[0]).map(x => x[1])
const scale = (s, k) => { const p = new Float32Array(s.p.length); for (let i = 0; i < p.length; i += 3) { p[i] = (s.p[i] + .5) * k - .5; p[i + 1] = (s.p[i + 1] + .5) * k - .5; p[i + 2] = s.p[i + 2] } const o = { ...stroke(p), ring: s.ring, up: s.up }; if (s.real) o.real = s.real; return o }
// 一段一段留：f 给 0–1，太小就断开；中间那么多粗细记在 w
function keep(S, f, min, floor = .12) { const out = []; for (const s of S) { let run = [], ww = [], cut = 0; const end = () => { if (run.length >= 9) { const k = stroke(run); if (k.len >= min) { k.w = Float32Array.from(ww); k.up = s.up; if (s.ring && !cut && k.n === s.n) k.ring = true; out.push(k) } } run = []; ww = [] }; for (let i = 0; i < s.n; i++) { const v = f(s.p[3 * i], s.p[3 * i + 1], s, i); if (v > floor) { run.push(s.p[3 * i], s.p[3 * i + 1], s.p[3 * i + 2]); ww.push(v * (s.w ? s.w[i] : 1)) } else { cut++; end() } } end() } return out }
const bare = S => { for (const s of S) delete s.w; return S }
const slope = (p, n, i) => { const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2); return Math.atan2(p[3 * b + 1] - p[3 * a + 1], p[3 * b] - p[3 * a]) }, apart = (a, b) => { const d = Math.abs(a - b) % Math.PI; return Math.min(d, Math.PI - d) }

// 主角里面的留下；大半在里面的整条留下；背景里只留几条贴着主角的长线，越远越淡
function inside(S, w, h, z, side) {
  const tol = side * .012, far = side * .07, out = [], bg = []
  for (const s of S) { let a = 0; for (let i = 0; i < s.n; i++) if (at(z.out, w, h, s.p[3 * i], s.p[3 * i + 1]) < tol) a++; const r = a / s.n; if (r > .62) out.push(...bare(keep([s], (x, y) => at(z.out, w, h, x, y) < far ? 1 : 0, 6))); else { if (r > 0) out.push(...bare(keep([s], (x, y) => at(z.out, w, h, x, y) < tol ? 1 : 0, 6))); if (s.len > side * .1 && s.a > .3) bg.push(s) } }
  const B = keep(bg, (x, y) => { const d = at(z.out, w, h, x, y); return d < tol ? 0 : 1 - (d - tol) / far }, side * .045, .2); if (B.length < 9) for (const s of best(B).slice(0, 5)) { s.bg = true; out.push(s) }
  return out
}

// 太挤的地方少画几条：先画重要的，后来的如果贴着平行就让开；一小块地方画够了也停
function space(S, w, h, gap, { cell = 0, cap = 1e9 } = {}) {
  const O = new Float32Array(w * h).fill(-9), out = [], r = Math.ceil(gap), gw = Math.ceil(w / (cell || w)) + 1, U = new Float32Array(gw * (Math.ceil(h / (cell || h)) + 1)), spot = (x, y) => cell ? Math.floor(clamp(y, 0, h) / cell) * gw + Math.floor(clamp(x, 0, w) / cell) : 0
  for (const s of S) {
    const e = even(s, 1), n = e.n, hit = new Uint8Array(n), an = new Float32Array(n); let ok = 0, full = 0
    for (let i = 0; i < n; i++) { an[i] = slope(e.p, n, i); const x = Math.round(e.p[3 * i]), y = Math.round(e.p[3 * i + 1]); if (x < 0 || y < 0 || x >= w || y >= h) continue; const v = O[y * w + x]; hit[i] = v > -8 && apart(an[i], v) < .6 ? 1 : 0; ok += hit[i]; full += U[spot(x, y)] / cap } if (ok > n * .72 || full / n > 1) continue
    let a = 0, i = 0; const mine = [], put = (i, j) => { if (j - i < 4) return; const k = stroke(e.p.slice(3 * i, 3 * j)); k.up = s.up; k.bg = s.bg; if (s.w) { k.w = new Float32Array(k.n); for (let q = 0; q < k.n; q++) k.w[q] = s.w[Math.min(s.n - 1, Math.round((i + q) / (n - 1) * (s.n - 1)))] } if (s.ring && j - i === n) k.ring = true; mine.push(k) }
    while (i < n) { if (hit[i]) { let j = i; while (j < n && hit[j]) j++; if (j - i > gap * 2.4) { put(a, i); a = j } i = j } else i++ } put(a, n); out.push(...mine)        // 短的一小段挤着没关系，长的才断开
    for (const k of mine) for (let i = 0; i < k.n; i++) { const x0 = Math.round(k.p[3 * i]), y0 = Math.round(k.p[3 * i + 1]), t = slope(k.p, k.n, i); U[spot(x0, y0)]++; for (let y = Math.max(0, y0 - r); y <= Math.min(h - 1, y0 + r); y++) for (let x = Math.max(0, x0 - r); x <= Math.min(w - 1, x0 + r); x++) if ((x - x0) * (x - x0) + (y - y0) * (y - y0) <= gap * gap && O[y * w + x] < -8) O[y * w + x] = t }
  } return out
}
// add 里有、S 里还没有的线，补进来
function fill(S, add, w, h, near, min) {
  const O = new Float32Array(w * h).fill(-9), r = Math.ceil(near); for (const s of S) { const e = even(s, 1); for (let i = 0; i < e.n; i++) { const x0 = Math.round(e.p[3 * i]), y0 = Math.round(e.p[3 * i + 1]), t = slope(e.p, e.n, i); for (let y = Math.max(0, y0 - r); y <= Math.min(h - 1, y0 + r); y++) for (let x = Math.max(0, x0 - r); x <= Math.min(w - 1, x0 + r); x++) if ((x - x0) * (x - x0) + (y - y0) * (y - y0) <= near * near) O[y * w + x] = t } }
  return bare(keep(add, (x, y, s, i) => { if (s.real && !s.real[i]) return 0; const X = Math.round(x), Y = Math.round(y); if (X < 0 || Y < 0 || X >= w || Y >= h) return 0; const v = O[Y * w + X]; return v > -8 && apart(v, slope(s.p, s.n, i)) < .7 ? 0 : 1 }, min))
}
const press = (s, k = 1) => { const v = clamp(.6 + s.a * .62, .6, 1.2) * k, w = s.w; s.w = new Float32Array(s.n); for (let i = 0; i < s.n; i++) s.w[i] = v * (w ? w[Math.min(w.length - 1, Math.round(i / (s.n - 1) * (w.length - 1)))] : 1); return s }

function simple(co, fi, w, h, z, edge, u) {        // u：一格等于 800 那张图上几个像素
  const side = Math.max(w, h), wide = (I, r) => { let o = I; for (let k = 0; k < r; k++) { const t = o.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; t[i] = Math.max(o[i], o[i - 1], o[i + 1], o[i - w], o[i + w]) } o = t } return o }, C2 = wide(co, 2), min = 24 / u, gap = 9 / u
  let S = join(trace(fi, w, h, { sigma: 1.2, weak: .06, hi: .16 }), { gap: 9 }); S = bare(keep(S, (x, y) => step(at(C2, w, h, x, y), .15, .5), 6)); S = join(S, { gap: 10 }).filter(s => s.len > min * .6)
  if (z) S = inside(S, w, h, z, side); if (edge) S = join([...S, ...fill(S, edge.loops, w, h, side * .02, side * .045)], { gap: side * .035 })
  S = space(best(S).slice(0, 160), w, h, gap, { cell: 60 / u, cap: 60 * 60 / 15 / u }); S = best(S.filter(s => s.len > min)); const top = S.length ? worth(S[0]) : 0
  return S.filter(s => worth(s) > top * .03).slice(0, 38).map(s => press(smooth(even(s, 1.2), 2.6, { corner: .95 })))
}
// 线已经有了（I：墨，画家自己的线），从里面挑最要紧的三十几笔，就是「几笔」。dot：涂实的小块（眼珠），照样放上去
export function pick(I, w, h, { dot = null } = {}) {
  reseed(20261228); const [aw, ah] = size(w, h, 360, 4), [W, H] = size(w, h, FEW), a = fit(I, w, h, [0, 0, w, h], aw, ah), k = W / aw, o = new Float32Array(W * H); for (const s of simple(a, a, aw, ah, null, null, k)) ink(o, W, H, s, { r: 1.55, k, dx: (k - 1) / 2, dy: (H / ah - 1) / 2, taper: 11 })
  if (dot) { const d = fit(dot, w, h, [0, 0, w, h], W, H); for (let i = 0; i < o.length; i++) if (d[i] > o[i]) o[i] = d[i] } return { a: o, w: W, h: H }
}
function complete(I, w, h, z, edge, S1, k, u) {        // u：一格等于 1000 那张图上几个像素；k：几笔的坐标放大多少
  const side = Math.max(w, h); let S = join(trace(I, w, h, { sigma: 1, weak: .065, hi: .18 }), { gap: 8 }).filter(s => s.len > 9 / u)
  if (z) S = inside(S, w, h, z, side); S = join([...S, ...fill(S, S1.map(s => scale(s, k)), w, h, 9 / u, 22 / u)], { gap: 14 / u }); if (edge) S = join([...S, ...fill(S, edge.loops.map(s => scale(s, k)), w, h, 11 / u, 30 / u)], { gap: 18 / u })
  S = space(best(S), w, h, 4.6 / u, { cell: 40 / u, cap: 40 * 40 / 8.5 / u }); return S.filter(s => s.len > 9 / u).map(s => press(smooth(even(s, 1.3), 1.5)))
}

// ———— 排线 ————
// 先一个方向；暗的地方再交叉；最暗的在中间再插一层。每条都有头有尾，手有一点点抖
function hatch(L, M, W, H, note) {
  const n = W * H, D = new Float32Array(n); for (let i = 0; i < n; i++) D[i] = 1 - L[i]
  const T = blur(guided(D, D, W, H, 9, .008), W, H, 2.5), deep = M ? away(M, W, H, -1) : null, h = new Float64Array(256); let all = 0, sum = 0
  for (let i = 0; i < n; i++) if (!M || M[i] > .5) { h[clamp(Math.round(T[i] * 255), 0, 255)]++; all++; sum += T[i] } if (!all) return []
  const q = c => { let s = 0; for (let i = 255; i >= 0; i--) { s += h[i]; if (s >= c * all) return i / 255 } return 0 }, mean = sum / all, c1 = clamp(.2 + .6 * mean, .25, .66), t = [Math.max(q(c1), .2), Math.max(q(c1 * .5), .42), Math.max(q(c1 * .2), .62)]; note.dark = +mean.toFixed(2); note.tone = t.map(v => +v.toFixed(2))
  const out = [], base = -Math.PI / 4 + .06, gap = 7.4, wob = (a, f, p) => x => a * Math.sin(x * f + p)
  const layer = (ang, th, off, r, d, lmax) => {
    const B = new Float32Array(n); for (let i = 0; i < n; i++) B[i] = T[i] > th && (!M || M[i] > .5) ? 1 : 0
    const R = blur(B, W, H, 3), P = parts(R.map(v => v > .5 ? 1 : 0), W, H), small = new Set(P.list.filter(c => c.n < n * .0011).map(c => c.id)), ok = (x, y) => { const X = Math.round(x), Y = Math.round(y); if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) return false; const i = Y * W + X; return R[i] > .5 && !small.has(P.lab[i]) && (!deep || deep[i] > 3.2) }
    const ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux, far = Math.hypot(W, H) / 2
    for (let o = -far + off * gap; o < far; o += gap * (.86 + rnd() * .28)) {
      const f = wob(1.1, .012 + rnd() * .01, rnd() * 6.3), g = wob(.45, .06 + rnd() * .04, rnd() * 6.3), tilt = (rnd() - .5) * .022, on = t => { const e = o + tilt * t + f(t) + g(t); return [W / 2 + ux * t + vx * e, H / 2 + uy * t + vy * e] }; let a = null
      const put = (a, b) => { a += rnd() * 5 - 1; b -= rnd() * 7 - 1.5; while (b - a > 9) { const l = Math.min(b - a, lmax * (.55 + rnd() * .75)), e = b - a - l < 14 ? b : a + l, bow = (rnd() - .5) * .03 * (e - a), p = [], m = Math.max(3, Math.round((e - a) / 5)); for (let i = 0; i <= m; i++) { const t = a + (e - a) * i / m, [x, y] = on(t), k = i / m * (1 - i / m) * 4 * bow; p.push(x + vx * k, y + vy * k, .5) } const s = stroke(p); s.r = r; s.d = d; out.push(s); a = e + 3 + rnd() * 5 } }
      for (let t = -far; t < far; t += 2) { const [x, y] = on(t), v = ok(x, y); if (v && a === null) a = t; if (!v && a !== null) { put(a, t); a = null } } if (a !== null) put(a, far)
    }
  }
  layer(base, t[0], 0, .8, .74, 130); layer(base + 1.12, t[1], .3, .8, .74, 105); layer(base + .07, t[2], .5, .85, .8, 80); note.nhatch = out.length; return out
}
