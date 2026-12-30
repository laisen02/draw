// 灰图 → 一笔一笔的线 → 圆珠笔画出来的样子。纯计算，不碰页面，Worker、主线程、Node 里都能跑。
// 一笔 = { p: Float32Array [x, y, 浓淡]…, n 点数, len 长度, a 平均浓淡 }，坐标是像素（在给进来的那张灰图上）

export function blur(src, w, h, s) {        // 高斯模糊，两个方向分开做
  if (s < .2) return src.slice(); const r = Math.max(1, Math.ceil(s * 2.6)), k = new Float32Array(r + 1); let sum = 0
  for (let i = 0; i <= r; i++) { k[i] = Math.exp(-i * i / (2 * s * s)); sum += i ? 2 * k[i] : k[i] } for (let i = 0; i <= r; i++) k[i] /= sum
  const t = new Float32Array(w * h), o = new Float32Array(w * h)
  for (let y = 0; y < h; y++) { const a = y * w; for (let x = 0; x < w; x++) { let v = src[a + x] * k[0]; for (let i = 1; i <= r; i++) v += k[i] * (src[a + (x - i < 0 ? 0 : x - i)] + src[a + (x + i >= w ? w - 1 : x + i)]); t[a + x] = v } }
  for (let y = 0; y < h; y++) { const a = y * w; for (let x = 0; x < w; x++) o[a + x] = t[a + x] * k[0]; for (let i = 1; i <= r; i++) { const u = (y - i < 0 ? 0 : y - i) * w, d = (y + i >= h ? h - 1 : y + i) * w, c = k[i]; for (let x = 0; x < w; x++) o[a + x] += c * (t[u + x] + t[d + x]) } }
  return o
}

// 找线：每条线的正中间那一串点（Steger 的办法，比「变细」准，靠得近的两条线不会粘在一起）
export function trace(ink, w, h, { sigma = 1, lo = .028, weak = .07, hi = .2, min = 4 } = {}) {
  const S = blur(ink, w, h, sigma), N = w * h, R = new Float32Array(N), TX = new Float32Array(N), TY = new Float32Array(N), PX = new Float32Array(N), PY = new Float32Array(N), g = (sigma * sigma + .8) / .72, seeds = []
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, c = S[i]; if (c < lo * .3) continue
    const xx = S[i + 1] - 2 * c + S[i - 1], yy = S[i + w] - 2 * c + S[i - w], xy = (S[i + w + 1] - S[i + w - 1] - S[i - w + 1] + S[i - w - 1]) / 4, d = Math.sqrt((xx - yy) * (xx - yy) / 4 + xy * xy), l = (xx + yy) / 2 - d, r = -l * g; if (r < lo) continue
    let nx, ny; if (Math.abs(l - xx) > Math.abs(l - yy)) { nx = xy; ny = l - xx } else { nx = l - yy; ny = xy } let q = Math.hypot(nx, ny); if (q < 1e-9) { nx = 1; ny = 0; q = 1 } nx /= q; ny /= q
    const t = -((S[i + 1] - S[i - 1]) / 2 * nx + (S[i + w] - S[i - w]) / 2 * ny) / l; if (Math.abs(t * nx) > .62 || Math.abs(t * ny) > .62) continue
    R[i] = r; TX[i] = -ny; TY[i] = nx; PX[i] = x + t * nx; PY[i] = y + t * ny; if (r >= hi) seeds.push(i)
  }
  seeds.sort((a, b) => R[b] - R[a]); const used = new Int32Array(N), DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1], out = []; let id = 0
  const take = (i, tx, ty) => { used[i] = id; const nx = -ty, ny = tx; for (const s of [-1, 1]) { const j = i + Math.round(s * nx) + Math.round(s * ny) * w; if (j > 0 && j < N && !used[j] && R[j] && Math.abs(TX[j] * tx + TY[j] * ty) > .7) used[j] = id } }
  const go = (i, tx, ty) => { const P = []; let mx = tx, my = ty, sure = .5, met = false        // mx, my：刚才几步大概往哪走。急转弯就停笔，不要拐进旁边那条线
    for (let step = 0; step < 6000; step++) {
      const x = i % w, y = (i - x) / w, k = Math.round(Math.atan2(ty, tx) / (Math.PI / 4)) & 7; let best = -1, cost = 1e9
      for (let far = 1; far < 3 && best < 0; far++) for (let d = -far; d <= far; d++) {
        let j; if (far === 1) { const m = k + d & 7; j = i + DX[m] + DY[m] * w } else { const an = k * Math.PI / 4 + d * .39; j = Math.round(x + 2.2 * Math.cos(an)) + Math.round(y + 2.2 * Math.sin(an)) * w } if (j < 0 || j >= N || !R[j] || used[j] === id) continue
        const vx = PX[j] - PX[i], vy = PY[j] - PY[i], vl = Math.hypot(vx, vy) || 1e-6, al = (vx * tx + vy * ty) / vl; if (al < .35) continue
        const mq = Math.abs(mx * TX[j] + my * TY[j]) / (Math.hypot(mx, my) || 1); if (mq < .56) continue; const da = Math.acos(Math.min(1, Math.abs(tx * TX[j] + ty * TY[j]))), c = vl + da * 1.4 + (1 - al) * 1.5; if (c < cost) { cost = c; best = j }
      }
      if (best < 0) break; P.push(PX[best], PY[best], R[best]); if (used[best]) { met = true; break } sure = Math.min(1, sure + (R[best] - weak) * .5); if (sure < 0) break        // 线淡了还能再跟一段，看它会不会接上；接不上就退回来
      let sx = TX[best], sy = TY[best]; if (sx * tx + sy * ty < 0) { sx = -sx; sy = -sy } take(best, sx, sy); tx = sx; ty = sy; mx = mx * .68 + tx * .32; my = my * .68 + ty * .32; i = best
    } if (!met) while (P.length && P[P.length - 1] < weak) P.length -= 3; return P }
  for (const s of seeds) { if (used[s]) continue; id++; take(s, TX[s], TY[s]); const f = go(s, TX[s], TY[s]), b = go(s, -TX[s], -TY[s]), P = []; for (let i = b.length - 3; i >= 0; i -= 3) P.push(b[i], b[i + 1], b[i + 2]); P.push(PX[s], PY[s], R[s]); for (const v of f) P.push(v); const k = stroke(P); if (k.len >= min) out.push(k) }
  return out
}
export function stroke(p) { p = p instanceof Float32Array ? p : Float32Array.from(p); const n = p.length / 3; let len = 0, a = 0; for (let i = 0; i < n; i++) { a += p[3 * i + 2]; if (i) len += Math.hypot(p[3 * i] - p[3 * i - 3], p[3 * i + 1] - p[3 * i - 2]) } return { p, n, len, a: a / Math.max(1, n) } }

// 一头的位置和朝外的方向
const tail = (s, end, back = 7) => { const { p, n } = s, i = end ? n - 1 : 0, d = end ? -1 : 1; let j = i, l = 0; while (j + d >= 0 && j + d < n && l < back) { l += Math.hypot(p[3 * j] - p[3 * (j + d)], p[3 * j + 1] - p[3 * (j + d) + 1]); j += d } const x = p[3 * i], y = p[3 * i + 1], dx = x - p[3 * j], dy = y - p[3 * j + 1], q = Math.hypot(dx, dy) || 1; return { x, y, dx: dx / q, dy: dy / q } }

// 接断线：两头靠得近、方向顺，就当成同一笔
export function join(S, { gap = 9, turn = .75 } = {}) {
  const E = []; S.forEach((s, i) => { E.push({ s: i, e: 0, ...tail(s, 0), off: s.w || s.ring }, { s: i, e: 1, ...tail(s, 1), off: s.w || s.ring }) })
  const c = Math.max(4, gap), G = new Map(), key = (x, y) => Math.floor(x / c) * 4096 + Math.floor(y / c); E.forEach((e, i) => { const k = key(e.x, e.y); G.has(k) ? G.get(k).push(i) : G.set(k, [i]) })
  const Q = []
  E.forEach((a, i) => { for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const j of G.get(key(a.x + u * c, a.y + v * c)) || []) { if (j <= i || a.off || E[j].off) continue; const b = E[j], gx = b.x - a.x, gy = b.y - a.y, d = Math.hypot(gx, gy); if (d > gap) continue; if (b.s === a.s && S[a.s].len < 5 * Math.max(d, 4)) continue
    const al = Math.acos(Math.max(-1, Math.min(1, -(a.dx * b.dx + a.dy * b.dy)))); let off = 0; if (d > 1.6) off = Math.max(Math.acos(Math.max(-1, Math.min(1, (a.dx * gx + a.dy * gy) / d))), Math.acos(Math.max(-1, Math.min(1, -(b.dx * gx + b.dy * gy) / d)))) * Math.min(1, d / 4)
    const lim = turn * (1.25 - .5 * d / gap); if (al > lim || off > lim) continue; Q.push([d * .25 + al * 3 + off * 2.4, i, j]) } })
  Q.sort((a, b) => a[0] - b[0]); const mate = new Int32Array(E.length).fill(-1); for (const [, i, j] of Q) if (mate[i] < 0 && mate[j] < 0) { mate[i] = j; mate[j] = i }
  const done = new Uint8Array(S.length), out = [], put = (P, s, back) => { const { p, n } = s; if (back) for (let i = n - 1; i >= 0; i--) P.push(p[3 * i], p[3 * i + 1], p[3 * i + 2]); else for (let i = 0; i < n; i++) P.push(p[3 * i], p[3 * i + 1], p[3 * i + 2]) }
  const run = from => { const P = []; let e = from, ring = false; for (;;) { const s = e >> 1; if (done[s]) { ring = true; break } done[s] = 1; put(P, S[s], e & 1); const m = mate[e ^ 1]; if (m < 0) break; e = m } const r = stroke(P); if (ring && Math.hypot(P[0] - P[P.length - 3], P[1] - P[P.length - 2]) <= gap * 1.2) r.ring = true; out.push(r) }
  S.forEach((s, i) => { if (E[2 * i].off) { done[i] = 1; out.push(s) } }); for (let i = 0; i < E.length; i++) if (!done[i >> 1] && mate[i] < 0) run(i); for (let i = 0; i < S.length; i++) if (!done[i]) run(2 * i)
  return out
}

// 每隔 step 取一个点
export function even(s, step) {
  const { p, n } = s, m = Math.max(2, Math.round(s.len / step) + 1), d = s.len / (m - 1), o = new Float32Array(3 * m); let i = 1, at = 0, seg = 0; o.set(p.subarray(0, 3)); const L = j => Math.hypot(p[3 * j] - p[3 * j - 3], p[3 * j + 1] - p[3 * j - 2])
  if (n < 2) { o.set(p.subarray(0, 3), 3); return { ...s, p: o, n: 2 } } seg = L(1)
  for (let k = 1; k < m; k++) { const t = k * d; while (i < n - 1 && at + seg < t) { at += seg; i++; seg = L(i) } const f = seg ? Math.min(1, (t - at) / seg) : 0; for (let c = 0; c < 3; c++) o[3 * k + c] = p[3 * i - 3 + c] * (1 - f) + p[3 * i + c] * f }
  return { ...s, p: o, n: m }
}

// 顺一顺：像手画的一样圆滑，但是真的转角要留着
export function smooth(s, sig, { corner = .9, look = 5 } = {}) {      // sig、look：几个点
  const { p, n } = s; if (n < 5 || sig < .3) return s; const cut = [0], T = new Float32Array(n), k = Math.max(2, Math.round(look))
  for (let i = 1; i < n - 1; i++) { const a = Math.max(0, i - k), b = Math.min(n - 1, i + k); if (i - a < 2 || b - i < 2) continue; const ux = p[3 * i] - p[3 * a], uy = p[3 * i + 1] - p[3 * a + 1], vx = p[3 * b] - p[3 * i], vy = p[3 * b + 1] - p[3 * i + 1]; T[i] = Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) }
  for (let i = 2; i < n - 2; i++) if (T[i] > corner) { let top = true; for (let j = Math.max(1, i - k); j <= Math.min(n - 2, i + k); j++) if (T[j] > T[i] || T[j] === T[i] && j < i) { top = false; break } if (top && i - cut[cut.length - 1] > 2) cut.push(i) } cut.push(n - 1)
  const o = p.slice(), r = Math.ceil(sig * 2.5), K = []; for (let i = 0; i <= r; i++) K.push(Math.exp(-i * i / (2 * sig * sig))); const ring = s.ring && cut.length === 2
  for (let c = 1; c < cut.length; c++) { const a = cut[c - 1], b = cut[c]; for (let i = a; i <= b; i++) { let W = 0, X = 0, Y = 0, A = 0; for (let j = -r; j <= r; j++) { let q = i + j, x, y, v; if (q < a || q > b) { if (ring) { q = (q + n) % n; x = p[3 * q]; y = p[3 * q + 1]; v = p[3 * q + 2] } else { const e = q < a ? a : b, m = Math.min(b, Math.max(a, 2 * e - q)); x = 2 * p[3 * e] - p[3 * m]; y = 2 * p[3 * e + 1] - p[3 * m + 1]; v = p[3 * m + 2] } } else { x = p[3 * q]; y = p[3 * q + 1]; v = p[3 * q + 2] } const g = K[Math.abs(j)]; W += g; X += g * x; Y += g * y; A += g * v } o[3 * i] = X / W; o[3 * i + 1] = Y / W; o[3 * i + 2] = A / W } }
  return { ...s, p: o }
}

// 圆珠笔：每一笔两头轻一点，中间随手有轻重。把墨加到 A（0–1）上
let seed = 7; export const reseed = s => { seed = s >>> 0 || 1 }, rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296 }
export function ink(A, W, H, s, { r = 1.1, dark = .92, k = 1, dx = 0, dy = 0, taper = 7, tip = .45, soft = .55 } = {}) {      // r：半粗（像素）；k：坐标放大
  const { p, n } = s; if (n < 2) return; const L = s.len * k, tp = Math.min(taper, L * .35), f1 = rnd() * 6.28, f2 = rnd() * 6.28, w1 = .011 + rnd() * .01, w2 = .037 + rnd() * .02; let at = 0
  let x0 = p[0] * k + dx, y0 = p[1] * k + dy, q0 = -1; const amt = (t, a) => { const e = s.ring ? 1 : Math.min(1, Math.min(t, L - t) / (tp || 1)), end = tip + (1 - tip) * Math.sqrt(Math.max(0, e)); return end * (1 + .1 * Math.sin(t * w1 + f1) + .06 * Math.sin(t * w2 + f2)) }
  for (let i = 1; i < n; i++) {
    const x1 = p[3 * i] * k + dx, y1 = p[3 * i + 1] * k + dy, vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy, l = Math.sqrt(l2); if (l < 1e-4) continue; const wa = s.w ? s.w[i - 1] : 1, wb = s.w ? s.w[i] : 1; if (q0 < 0) q0 = amt(0) * wa; const q1 = amt(at + l) * wb, R = r * Math.max(q0, q1) + 1.2
    const xa = Math.max(0, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(W - 1, Math.ceil(Math.max(x0, x1) + R)), ya = Math.max(0, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(H - 1, Math.ceil(Math.max(y0, y1) + R))
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { let t = ((x - x0) * vx + (y - y0) * vy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - x0 - t * vx, ey = y - y0 - t * vy, d = Math.sqrt(ex * ex + ey * ey), q = q0 + (q1 - q0) * t, c = (r * q + soft - d) / (2 * soft); if (c <= 0) continue; const v = (c > 1 ? 1 : c) * dark * Math.min(1, .55 + .45 * q), j = y * W + x; if (v > A[j]) A[j] = v }
    x0 = x1; y0 = y1; q0 = q1; at += l
  }
}
