// 画自己描了框没有？描了，就给框里面那一块（0–1，照画布的宽高）；没有描，给 null。
//   拼成一页的时候用：有框的，只拿框里面、铺满格子，就不会有两层框，「头顶切掉」的大脸也才真的切得掉。
//   做法：从四边往里走，碰到的第一笔。框的那一边，大多数都排在同一条直的上面；没有框的画，碰到的地方忽前忽后。
//   歪一点、角是圆的（照银行卡描的）、描了两遍、断了一小截、人伸到框外面一点、框外面写了小字，都认得出
export function frameOf(c) {
  const k = Math.min(1, 420 / Math.max(c.width, c.height)), W = Math.max(8, Math.round(c.width * k)), H = Math.max(8, Math.round(c.height * k)), o = document.createElement('canvas'); o.width = W; o.height = H
  const g = o.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, ink = (x, y) => d[(y * W + x) * 4 + 3] > 46
  // 一边：n 排，每排往里走最多 m，碰到的第一笔在哪里；在 a–b 之间找
  const side = (n, m, at, a, b) => { const P = []; for (let i = Math.ceil(n * a); i < n * b; i++) for (let j = 0; j < m; j++) if (at(i, j)) { P.push([i, j]); break } if (P.length < n * (b - a) * .6) return null
    let best = null; for (let t = 0; t < 160; t++) { const p = P[(t * 7919) % P.length], q = P[(t * 104729 + (P.length >> 1)) % P.length]; if (Math.abs(p[0] - q[0]) < n * .25) continue; const s = (q[1] - p[1]) / (q[0] - p[0]); if (Math.abs(s) > .07) continue; const e = p[1] - s * p[0]; let hit = 0; for (const [i, j] of P) if (Math.abs(j - s * i - e) < 2.2) hit++; if (!best || hit > best.hit) best = { hit, s, e } } return best && best.hit > n * (b - a) * .62 ? best : null }
  const all = (a, b) => [side(H, W * .45, (i, j) => ink(j, i), a, b), side(H, W * .45, (i, j) => ink(W - 1 - j, i), a, b), side(W, H * .45, (i, j) => ink(i, j), a, b), side(W, H * .45, (i, j) => ink(i, H - 1 - j), a, b)], L = all(.16, .84); if (L.some(x => !x)) return null
  // 框有多粗（描了两遍的，一起算）：从框的外边往里，还有多少排是黑的
  const pad = Math.max(3, Math.min(W, H) * .022), far = (x, n) => Math.max(x.e, x.e + x.s * n) + pad, x0 = far(L[0], H) / W, x1 = 1 - far(L[1], H) / W, y0 = far(L[2], W) / H, y1 = 1 - far(L[3], W) / H
  return x1 - x0 > .3 && y1 - y0 > .3 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null
}
