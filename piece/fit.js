// 照片里找到主人自己描的那个卡片框，摆正，再把框线擦掉。找不到就只擦掉四边窄窄一圈。
// const { canvas, found } = fitCard(ink, 85.6/54)   ink：透明底、只有墨的画布
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c }

function quad(ink, asp) {
  const W = 360, H = Math.round(W * ink.height / ink.width), c = mk(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(ink, 0, 0, W, H)
  const p = g.getImageData(0, 0, W, H).data, B = new Uint8Array(W * H), X = [], Y = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p[(y * W + x) * 4 + 3] > 62) { B[y * W + x] = 1; X.push(x); Y.push(y) }
  if (X.length < 200) return null
  // 接近横的线 y = m(x-cx)+c；接近竖的线 x = m(y-cy)+c。歪 20 度以内都找得到
  const lines = (U, V, uc, len) => { // 角度 × 位置 投票
    const N = 73, all = []
    for (let k = 0; k < N; k++) { const m = Math.tan((k - 36) * .55 * Math.PI / 180), h = new Uint16Array(len + 240); for (let i = 0; i < U.length; i++) { const b = Math.round(V[i] - m * (U[i] - uc)) + 120; if (b > 0 && b < h.length) h[b]++ } for (let b = 6; b < h.length - 6; b++) { if (h[b] < h[b - 1] || h[b] < h[b + 1]) continue; const s = b => h[b - 1] + h[b] + h[b + 1], n = s(b) - Math.min(s(b - 4), s(b + 4)); if (n > 34) all.push({ m, c: b - 120, n }) } } // 比旁边黑出来多少：框线外侧总是空的，密密的阴影里面不算
    all.sort((a, b) => b.n - a.n); const out = []; for (const l of all) { if (!out.some(o => Math.abs(o.c - l.c) < 6 && Math.abs(o.m - l.m) < .16)) out.push(l); if (out.length > 27) break } return out
  }
  const cx = W / 2, cy = H / 2, hs = lines(X, Y, cx, H), vs = lines(Y, X, cy, W)
  const meet = (h, v) => { const x = (v.c + v.m * (h.c - h.m * cx - cy)) / (1 - v.m * h.m); return [x, h.m * (x - cx) + h.c] }
  const on = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = Math.round(x) + i, b = Math.round(y) + j; if (a >= 0 && b >= 0 && a < W && b < H && B[b * W + a]) return 1 } return 0 }
  const cover = (a, b) => { let n = 0; for (let i = 0; i < 60; i++) { const t = .06 + .88 * i / 59; n += on(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 1) } return n / 60 }
  const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); let best = null
  for (const t of hs) for (const b of hs) {
    if (b.c - t.c < H * .22 || Math.abs(b.m - t.m) > .1) continue
    for (const l of vs) for (const r of vs) {
      if (r.c - l.c < W * .22 || Math.abs(r.m - l.m) > .1 || Math.abs((t.m + b.m) / 2 + (l.m + r.m) / 2) > .11) continue
      const Q = [meet(t, l), meet(t, r), meet(b, r), meet(b, l)]; if (Q.some(q => q[0] < -6 || q[1] < -6 || q[0] > W + 6 || q[1] > H + 6)) continue
      const w = (D(Q[0], Q[1]) + D(Q[3], Q[2])) / 2, h = (D(Q[0], Q[3]) + D(Q[1], Q[2])) / 2, off = Math.abs(Math.log(w / h / asp)); if (off > .16) continue
      const room = w * h / (W * H); if (best && 1 + room * .5 < best.s) continue
      const e = [cover(Q[0], Q[1]), cover(Q[1], Q[2]), cover(Q[2], Q[3]), cover(Q[3], Q[0])], lo = Math.min(...e), av = (e[0] + e[1] + e[2] + e[3]) / 4; if (lo < .6 || av < .76) continue
      const s = av + room * .5 - off * .8; if (!best || s > best.s) best = { s, Q }
    }
  }
  if (!best) return null
  // 每条边再用附近的墨拟合一次，角就准了
  const Q = best.Q, side = (a, b) => { let n = 0, sx = 0, sy = 0, xx = 0, xy = 0, yy = 0; const L = D(a, b), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; for (let i = 0; i < X.length; i++) { const dx = X[i] - a[0], dy = Y[i] - a[1], u = dx * ux + dy * uy, v = dy * ux - dx * uy; if (u > L * .08 && u < L * .92 && Math.abs(v) < 2.6) { n++; sx += u; sy += v; xx += u * u; xy += u * v; yy += v * v } } const d = n * xx - sx * sx, m = n > 20 && d ? (n * xy - sx * sy) / d : 0, k = n > 20 ? (sy - m * sx) / n : 0; return [[a[0] - uy * k, a[1] + ux * k], [a[0] + ux * L - uy * (k + m * L), a[1] + uy * L + ux * (k + m * L)]] }
  const S = [side(Q[0], Q[1]), side(Q[1], Q[2]), side(Q[2], Q[3]), side(Q[3], Q[0])]
  const x2 = ([a, b], [c, d]) => { const A = b[0] - a[0], B2 = b[1] - a[1], C = d[0] - c[0], E = d[1] - c[1], t = ((c[0] - a[0]) * E - (c[1] - a[1]) * C) / (A * E - B2 * C); return [a[0] + A * t, a[1] + B2 * t] }
  return [x2(S[3], S[0]), x2(S[0], S[1]), x2(S[1], S[2]), x2(S[2], S[3])].map(q => [(q[0] + .5) / W * ink.width, (q[1] + .5) / H * ink.height])
}

// spare：墨里少了一两条框线（贴着边的会被当成桌子擦掉）的时候，再拿它给的那张找一次
export function fitCard(ink, asp, spare) {
  let q = quad(ink, asp); if (!q && spare) { const s = spare(); q = s && quad(s, asp); if (q) q = q.map(p => [p[0] * ink.width / s.width, p[1] * ink.height / s.height]) }
  const w = asp > 1 ? 1240 : 860, h = Math.round(w / asp), out = mk(w, h), g = out.getContext('2d', { willReadFrequently: true })
  const rub = q ? .024 : .03 // 框线那么宽的一圈
  if (!q) g.drawImage(ink, 0, 0, w, h)
  else { // 单位方块 → 四个角 的透视
    const [a, b, c, d] = q, dx1 = b[0] - c[0], dx2 = d[0] - c[0], sx = a[0] - b[0] + c[0] - d[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1], sy = a[1] - b[1] + c[1] - d[1], den = dx1 * dy2 - dx2 * dy1, G = (sx * dy2 - dx2 * sy) / den, K = (dx1 * sy - sx * dy1) / den
    const A = b[0] - a[0] + G * b[0], B = d[0] - a[0] + K * d[0], D = b[1] - a[1] + G * b[1], E = d[1] - a[1] + K * d[1], sw = ink.width, sh = ink.height, src = ink.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, sw, sh).data, im = g.createImageData(w, h), o = im.data
    let R = 0, Gg = 0, Bb = 0, n = 0; for (let i = 0; i < src.length; i += 68) if (src[i + 3] > 200) { R += src[i]; Gg += src[i + 1]; Bb += src[i + 2]; n++ } if (n) { R /= n; Gg /= n; Bb /= n }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x + .5) / w, v = (y + .5) / h, z = G * u + K * v + 1, fx = (A * u + B * v + a[0]) / z - .5, fy = (D * u + E * v + a[1]) / z - .5, ix = Math.floor(fx), iy = Math.floor(fy), i = (y * w + x) * 4; if (ix < 0 || iy < 0 || ix >= sw - 1 || iy >= sh - 1) continue
      const p = fx - ix, r = fy - iy, j = (iy * sw + ix) * 4 + 3; o[i] = R; o[i + 1] = Gg; o[i + 2] = Bb; o[i + 3] = (src[j] * (1 - p) + src[j + 4] * p) * (1 - r) + (src[j + sw * 4] * (1 - p) + src[j + sw * 4 + 4] * p) * r
    }
    g.putImageData(im, 0, 0)
  }
  // 擦掉四边一圈，里侧稍微羽化
  const s = Math.min(w, h), m = rub * s, f = .014 * s; g.globalCompositeOperation = 'destination-in'; const k = mk(w, h), z = k.getContext('2d'); z.fillStyle = '#000'
  for (let i = 0; i <= 8; i++) { const e = m + f * i / 8; z.globalAlpha = i === 8 ? 1 : .2; z.beginPath(); z.roundRect ? z.roundRect(e, e, w - e * 2, h - e * 2, s * .05) : z.rect(e, e, w - e * 2, h - e * 2); z.fill() }
  g.drawImage(k, 0, 0); g.globalCompositeOperation = 'source-over'
  return { canvas: out, found: !!q }
}
