// 画到一半的那一张：小图变淡，上面叠着自己在屏幕上画的那几笔，一眼看得出还在
import { PEN } from './paint.js'
export function mineOn(img, d) {
  if (!img || !d?.s?.length || !d.b?.w) return
  const put = () => {
    const W = img.clientWidth, H = img.clientHeight, b = d.b; if (!W || !H) return; const k = Math.min(3, devicePixelRatio || 1), c = document.createElement('canvas'), g = c.getContext('2d'), r = b.w / b.h, w = Math.min(W, H * r), h = w / r, x = (W - w) / 2, y = (H - h) / 2, at = q => { let u = (q[0] - b.x) / b.w, v = (q[1] - b.y) / b.h; if (d.r) { u = 1 - u; v = 1 - v } return [x + u * w, y + v * h] }          // r：倒过来画、还没转正的
    c.width = W * k; c.height = H * k; c.className = 'over1'; Object.assign(c.style, { left: img.offsetLeft + 'px', top: img.offsetTop + 'px', width: W + 'px', height: H + 'px' }); g.scale(k, k); g.strokeStyle = g.fillStyle = PEN; g.lineWidth = Math.max(1.5, Math.min(2.4, w / 60)); g.lineCap = g.lineJoin = 'round'
    for (const s of d.s) { const P = s.map(at), [a] = P; g.beginPath(); if (P.every(q => Math.hypot(q[0] - a[0], q[1] - a[1]) < .4)) { g.arc(a[0], a[1], g.lineWidth * .6, 0, 7); g.fill() } else { P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke() } }
    img.classList.add('pale1'); img.after(c)
  }, go = () => requestAnimationFrame(put); img.complete && img.naturalWidth ? go() : img.addEventListener('load', go, { once: true })
}
