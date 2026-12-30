// 一支会自己画的圆珠笔：示范用。笔迹的算法和 shared/pen.js 一样：慢的地方深一点粗一点，快的地方细一点，偶尔断一丝墨。
// const pen = hand(canvas, opt); await pen.draw([{ p: [[x, y], …], ms: 600, w: 2.2 }, …]); await pen.rest(400); pen.stop()
export const INK = '#1c368f', PAPER = '#f4f6f3'
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v
export const lerp = (a, b, t) => a + (b - a) * t
export const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
export const out = t => 1 - Math.pow(1 - t, 3)
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export const board = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }
const DPR = () => Math.min(3, devicePixelRatio || 1)

// 几个点 → 一条顺的线（经过每个点），每隔 step 一个点
export function smooth(P, step = 2.6) {
  if (P.length < 3) { const [a, b = a] = P, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n + 1 }, (_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]) }
  const o = [P[0]]
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c, n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step))
    for (let k = 1; k <= n; k++) { const t = k / n, q = t * t, r = q * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * q + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * r))) }
  }
  return o
}
// 手抖：真的手没有那么直
export function shaky(P, amp = .5, seed = 1) { const r = rng(seed), a = r() * 6, b = r() * 6, f = .05 + r() * .03; let s = 0; return P.map((p, i) => { if (i) s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return [p[0] + Math.sin(s * f + a) * amp + Math.sin(s * f * 3.7 + b) * amp * .35, p[1] + Math.cos(s * f * 1.3 + b) * amp + Math.sin(s * f * 4.1 + a) * amp * .35] }) }

const noise = n => { const t = Math.sin(n * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t) }
// 画一小截：第 i 点到第 i+1 点。v 是快慢（像素/毫秒）
function piece(g, P, i, w, color, v, seed, taper) {
  const a = P[i - 1] || P[i], b = P[i], c = P[i + 1] || P[i], lw = w * (1.14 - Math.min(.42, v * .13)) * (.9 + noise(seed + (i >> 2)) * .2) * (taper ? taper(i / P.length) : 1)
  const path = (dx, dy) => { g.beginPath(); g.moveTo((a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy); g.quadraticCurveTo(b[0] + dx, b[1] + dy, (b[0] + c[0]) / 2 + dx, (b[1] + c[1]) / 2 + dy); g.stroke() }
  g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = lw; path(0, 0)
  if (noise(seed + i * 7.3) < .06 + Math.min(.16, v * .05)) { const L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, o = (noise(seed + i * 13.1) - .5) * lw * .7; g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .5; g.lineWidth = lw * .3; path(-(c[1] - a[1]) / L * o, (c[0] - a[0]) / L * o); g.restore() }
}
export function ink(g, strokes, color = INK) { strokes.forEach((s, n) => { const P = s.raw ? s.p : smooth(s.p), v = len(P) / (s.ms || 500); for (let i = 0; i < P.length; i++) piece(g, P, i, s.w || 2.1, color, v, n * 91 + 5, s.taper) }) }
const len = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s }

export function hand(canvas, { width, height, calm = false, color = INK, w = 2.1 } = {}) {
  const k = DPR(); canvas.width = Math.round(width * k); canvas.height = Math.round(height * k); const g = canvas.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0)
  let raf = 0, dead = false, n = 0
  const loop = (ms, f) => new Promise(res => { if (dead) return; if (calm || ms <= 0) { f(1); return res() } let t0 = 0; const go = t => { if (dead) return; t0 ||= t; const q = Math.min(1, (t - t0) / ms); f(q); if (q < 1) raf = requestAnimationFrame(go); else res() }; raf = requestAnimationFrame(go) })
  return {
    g, k, width, height, loop, get dead() { return dead },
    // 一笔一笔画。每笔：p 点、ms 用多久、w 多粗、lift 下笔前停多久、raw 点已经够密
    async draw(list) {
      for (const s of list) {
        if (dead) return new Promise(() => {}); const P = s.raw ? s.p : smooth(s.p), seed = ++n * 91, ms = s.ms || Math.max(120, len(P) / .5), v = len(P) / ms, E = s.ease || (t => t < .12 ? t * t / .12 * .5 + t * .5 : t)
        if (s.lift) await loop(calm ? 0 : s.lift, () => {})
        let done = 0; await loop(ms, t => { const to = Math.min(P.length, Math.ceil(E(t) * P.length)); for (; done < to; done++) piece(g, P, done, s.w || w, s.color || color, v, seed, s.taper) })
      }
    },
    // 很多小笔连着来：一共用 ms，按长短分
    async quick(list, ms) {
      const L = list.map(s => { const P = s.raw ? s.p : smooth(s.p); return { s, P, seed: ++n * 91 } }), all = L.reduce((a, o) => a + o.P.length + 6, 0); let k = 0, i = 0, used = 0
      await loop(ms, t => { let to = Math.ceil(t * all) - used; while (k < L.length && to > 0) { const { s, P, seed } = L[k]; if (i < P.length) { piece(g, P, i++, s.w || w, s.color || color, .5, seed, s.taper) } else if (++i >= P.length + 6) { k++; i = 0 } to--; used++ } })
    },
    rest: ms => loop(calm ? 0 : ms, () => {}),
    clear() { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.restore() },
    copy() { const c = board(canvas.width, canvas.height); c.getContext('2d').drawImage(canvas, 0, 0); return c },
    stop() { dead = true; cancelAnimationFrame(raf) }
  }
}
// 一个点（头、眼珠）：从中间转出去，转到涂满
export const dab = (x, y, r, o = {}) => { const turns = Math.max(1.6, r / ((o.w || 2.1) * .72)), n = Math.round(turns * 11); return { p: Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = t * turns * 6.283 + (o.a || 0), q = r * Math.sqrt(t); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 1.06] }), raw: true, ms: 150, ...o } }
// 一个圈：起笔和收笔不会刚好碰上
export const ring = (x, y, r, o = {}) => { const a0 = o.a ?? -2, over = o.over ?? .35; return { p: Array.from({ length: 26 }, (_, i) => { const t = i / 25, a = a0 + t * (6.283 + over), q = r * (1 + Math.sin(a * 2 + 1) * .035 + t * .03); return [x + Math.cos(a) * q, y + Math.sin(a) * q] }), ms: 500, ...o } }
