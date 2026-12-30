// 一圈手描的卡片边
export function rimPath(w, h, wob = 1) {
  const r = Math.min(w, h) * .059, P = []; let d = 0, px = 0, py = 0
  const add = (x, y) => { d += Math.hypot(x - px, y - py); px = x; py = y; P.push([x + (Math.sin(d * .021) * .5 + Math.sin(d * .067 + 2) * .28) * wob, y + (Math.sin(d * .026 + 1) * .5 + Math.sin(d * .059) * .28) * wob]) }
  const side = (x0, y0, x1, y1) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 14); for (let i = 0; i <= n; i++) add(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) }, arc = (cx, cy, a) => { for (let i = 1; i < 8; i++) { const t = a + i / 8 * Math.PI / 2; add(cx + Math.cos(t) * r, cy + Math.sin(t) * r) } }
  side(r, 0, w - r, 0); arc(w - r, r, -Math.PI / 2); side(w, r, w, h - r); arc(w - r, h - r, 0); side(w - r, h, r, h); arc(r, h - r, Math.PI / 2); side(0, h - r, 0, r); arc(r, r, Math.PI); add(r * 1.6, wob * .8)
  return 'M' + P.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')
}

// 站在线上的那张卡片。等着的那张图（stand）和画好以后的那张（thing）都从这里出来，所以回到线上不会跳一下。
// layers 从下往上叠；white：里面是不是白纸。尺寸按手机上站着的大小算，k 是放大几倍
export function cardOf(layers, w0, h0, { k = 4, white = true, P = 2 } = {}) {
  const w = w0 > h0 ? 236 : 146, h = w * h0 / w0, W = w + P * 2, H = h + P * 2, c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k)
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); g.translate(P, P); const line = new Path2D(rimPath(w, h, .8) + 'Z')
  if (white) { g.fillStyle = '#fcfcfa'; g.fill(line) }
  g.save(); g.clip(line); for (const l of layers) if (l) g.drawImage(l, 0, 0, w, h); g.restore()
  g.strokeStyle = 'rgb(23,23,26)'; g.lineWidth = 1.2; g.lineJoin = g.lineCap = 'round'; g.stroke(line)
  return { canvas: c, box: { x: P / W, y: P / H, w: w / W, h: h / H }, foot: (P + h) / H }
}
