// 一步一步：同一个角度、同一个表情，从蛋开始，一步一步变成人。每一步分成「以前就有的」和「这一步新加的」
//   const S = steps(d, { black: true })            d 先摆好姿势、表情、角度
//   S.length、S[k].say                              第几步、说什么
//   const { old, now, n, lines } = S[k].make()     要看那一步才算。old、now 是 Float32Array 0–1（墨）；第一步是 lines（辅助线，用 drawGuide 画）
//   以前的线，只有「画完也还在」的才留：光头被头发盖住的那些不会浮在头发上面
import { guide } from './guide.js'
import { strokes } from './strokes.js'
export function steps(d, { black = false } = {}) {
  const full = d.V.full, memo = {}, view = { yaw: d.V.yaw, pitch: d.V.pitch }, draw = (k, o) => memo[k] ||= (() => { const x = d.read(o), s = strokes(x.d, x.n, d.over, { gloss: !!o.black, more: o.plain ? [] : d.mouth() }); return s })()
  const A = full ? [['body', { bald: true, plain: true, hollow: true }], ['white', { hollow: true }], ['black', { black }]] : [['egg', { bald: true, plain: true }], ['face', { bald: true }], ['white', {}]]; if (black && !full) A.push(['black', { black: true }])
  // 旧的 = 这一步里，离上一步的墨很近的；剩下的是新的
  const split = (now, was) => { const { I, n } = now, B = was.I, r = 2, M = new Float32Array(I.length), t = new Float32Array(I.length); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let m = 0; for (let u = Math.max(0, x - r), e = Math.min(n - 1, x + r); u <= e; u++) { const v = B[y * n + u]; if (v > m) m = v } t[y * n + x] = m } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let m = 0; for (let u = Math.max(0, y - r), e = Math.min(n - 1, y + r); u <= e; u++) { const v = t[u * n + x]; if (v > m) m = v } M[y * n + x] = m } const old = new Float32Array(I.length), neu = new Float32Array(I.length); for (let i = 0; i < I.length; i++) if (I[i]) (M[i] > .3 ? old : neu)[i] = I[i]; return { old, now: neu, n } }
  const wide = !full && (L => { let a = 1e9, b = -1e9; for (const m of L) for (const q of m.p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]) } return b - a > d.size * .016 })(d.mouth())          // 嘴是张开的（吓一跳、说话、大笑）
  const SAY = full ? ['先画火柴人：头是蛋，手脚是线。', '在火柴人外面，画出身体的边。', '脸、头发、衣服。', black ? '把黑的地方涂满，头发上留一条白。' : '把黑的地方涂满。'] : ['头先画成一个蛋：一个圆、一个下巴、一横一竖两条线。', '脸的边、耳朵、脖子。', wide ? '眼睛放在横线上，鼻子一点点，嘴张开。' : '眼睛放在横线上，鼻子一点点，嘴一小条。', '头发包在圆的外面，一束一束。', '把头发涂黑，留一条白。'], out = [{ say: SAY[0], make: () => ({ lines: guide(d, { ball: 1, mid: 1, eye: 1, jaw: 1, body: full }), n: d.size }) }]
  A.forEach(([k, o], i) => out.push({ say: SAY[i + 1], make: () => { d.look(view); const now = draw(k, o); return i ? split(now, draw(...A[i - 1])) : { old: null, now: now.I, n: now.n } } })); return out
}
