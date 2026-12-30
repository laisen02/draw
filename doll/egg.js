// 蛋头和木头人：不用模型、不用显卡，只有几条线。和 3D 小人用同一套辅助线（guide.js）、同一套姿势（poses.js）
import { guide } from './guide.js'
import { mul, go, sub, dot, norm, cross, turn } from './doll.js'
const { sin, cos, tan, PI, hypot, max, min } = Math
// 日漫头的比例（从 pixiv 的示例小人量出来的平均，单位：米）。改这几个数就能变 Q 版、变大人
export const MARKS = { E: [0, .083, .052], chin: [0, 0, .044], nose: [0, .052, .074], mouth: [0, .0255, .07], top: .236, wide: .0785, ax: [.079, .0865, .0935], ball: [0, .1495, -.0125], side: [[.0745, .083, .012], [.071, .058, .02], [.054, .0315, .031]] }
const spin = (x, y, z) => { const a = cos(x), b = sin(x), c = cos(y), d = sin(y), e = cos(z), f = sin(z); return new Float32Array([c * e, -c * f, d, 0, a * f + b * e * d, a * e - b * f * d, -b * c, 0, b * f - a * e * d, b * e + a * f * d, a * c, 0]) }
export class Egg {
  constructor({ size = 800, zoom = 1.45, M = MARKS } = {}) { this.size = size; this.M = M; this.B = { head: 0 }; this.zoom = zoom; this.set(.5, .1, 0) }
  set(yaw, pitch, roll = 0) { const c = [0, this.M.top / 2, -.012], R = mul(spin(0, 0, -roll), mul(spin(pitch, 0, 0), spin(0, -yaw, 0))), t = sub(c, turn(R, c)); R[3] = t[0]; R[7] = t[1]; R[11] = t[2]; this.S = [R]; const H = this.M.top * this.zoom, fo = this.fo = 1 / tan(8 * PI / 180), D = H / 2 * fo; this.F = [0, 0, 1]; this.Xx = [1, 0, 0]; this.Y = [0, 1, 0]; this.eye = [c[0], c[1], c[2] + D]; return this }
  head(p) { return go(this.S[0], p) } at() { return null }
  to(p) { const q = sub(p, this.eye), w = -q[2]; return [(this.fo * q[0] / w / 2 + .5) * this.size, (.5 - this.fo * q[1] / w / 2) * this.size] }
  // 一步一步：圆 → 中线 → 眼睛的线 → 下巴 → 耳朵和眼睛
  steps() {
    const g = guide(this, { ball: 1, mid: 1, eye: 1, jaw: 1 }), M = this.M, R = this.S[0], by = k => g.filter(s => s.k === k), ear = [], see = (w, n) => dot(sub(this.eye, w), turn(R, n)) > 0
    for (const m of [-1, 1]) { const c = [m * (M.wide + .002), M.E[1] - .008, -.012], P = Array.from({ length: 33 }, (_, i) => { const A = i / 32 * 2 * PI; return this.to(this.head([c[0] + m * .006 * (1 - cos(A)) * .5, c[1] + .029 * sin(A) + .004 * cos(A), c[2] - .017 * cos(A)])) }); ear.push({ k: 'ear', back: !see(this.head(c), [m, 0, .25]), p: P }) }
    const eyes = []; for (const m of [-1, 1]) { const c = [m * .0355, M.E[1] - .001, M.E[2] + .01], sl = m * .42, P = Array.from({ length: 33 }, (_, i) => { const A = i / 32 * 2 * PI, x = .0165 * cos(A), y = (sin(A) > 0 ? .0125 : .0105) * sin(A); return this.to(this.head([c[0] + x * cos(sl), c[1] + y, c[2] - x * sin(sl) - .1 * y])) }); eyes.push({ k: 'face', back: !see(this.head(c), [m * .4, 0, 1]), p: P }) }
    const nose = [[0, M.nose[1] + .002, M.nose[2]], [-.0024, M.nose[1] - .003, M.nose[2] - .002], [0, M.nose[1] - .005, M.nose[2] - .005]], mouth = Array.from({ length: 9 }, (_, i) => { const x = (i / 8 - .5) * .027; return [x, M.mouth[1] - x * x * 3, M.mouth[2] - x * x * 14] }), f = turn(R, [0, 0, 1]), on = dot(norm(sub(this.eye, this.head(M.nose))), f) > .1
    return [by('ball'), by('mid'), by('eye'), by('jaw'), [...ear.filter(s => !s.back), ...eyes.filter(s => !s.back), ...(on ? [{ k: 'face', back: false, p: nose.map(p => this.to(this.head(p))) }, { k: 'face', back: false, p: mouth.map(p => this.to(this.head(p))) }] : [])]]
  }
}
// 木头人：每一段手脚是一个两头粗细不同的圆柱，远的先画、近的盖上去
const LIMB = [['UpperArm', 'LowerArm', .034, .027], ['LowerArm', 'Hand', .027, .02], ['Hand', 'MiddleProximal', .021, .019, .05], ['UpperLeg', 'LowerLeg', .062, .044], ['LowerLeg', 'Foot', .044, .029], ['Foot', 'Toes', .03, .026, .035]]
export function wood(d, g, { ink = '#1a1b1e', w = 3.4, paper = '#fff' } = {}) {
  const L = [], z = p => dot(sub(d.eye, p), d.F), px = (p, r) => { const a = d.to(p), b = d.to([p[0] + d.Y[0] * r, p[1] + d.Y[1] * r, p[2] + d.Y[2] * r]); return [a[0], a[1], hypot(b[0] - a[0], b[1] - a[1])] }
  const cap = (A, B, r1, r2, more = 0) => { if (!A || !B) return; if (more) { const v = norm(sub(B, A)); B = [B[0] + v[0] * more, B[1] + v[1] * more, B[2] + v[2] * more] } L.push({ z: (z(A) + z(B)) / 2, f: () => { const a = px(A, r1), b = px(B, r2), D = hypot(b[0] - a[0], b[1] - a[1]), th = Math.atan2(b[1] - a[1], b[0] - a[0]), al = Math.acos(max(-1, min(1, (a[2] - b[2]) / (D || 1)))); g.beginPath(); if (D <= Math.abs(a[2] - b[2])) { const q = a[2] > b[2] ? a : b; g.arc(q[0], q[1], q[2], 0, 7) } else { g.arc(a[0], a[1], a[2], th + al, th - al + 2 * PI); g.arc(b[0], b[1], b[2], th - al, th + al) } g.closePath() } }) }
  for (const s of ['left', 'right']) for (const [a, b, r1, r2, m] of LIMB) cap(d.at(s + a), d.at(s + b), r1, r2, m)
  // 胸和屁股：两个箱子（圆角的）
  const box = (bone, c, h) => { const m = d.S[d.B[bone]], o = d.H.bones[d.B[bone]].o, P = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const q of [-1, 1]) { const k = y < 0 ? h[3] ?? 1 : 1; P.push(go(m, [o[0] + c[0] + x * h[0] * k, o[1] + c[1] + y * h[1], o[2] + c[2] + q * h[2]])) } const F = [[0, 1, 3, 2, [-1, 0, 0]], [4, 5, 7, 6, [1, 0, 0]], [0, 1, 5, 4, [0, -1, 0]], [2, 3, 7, 6, [0, 1, 0]], [0, 2, 6, 4, [0, 0, -1]], [1, 3, 7, 5, [0, 0, 1]]]; L.push({ z: P.reduce((s, p) => s + z(p), 0) / 8, all: () => { for (const f of F) { const Q = f.slice(0, 4).map(i => P[i]), n = turn(m, f[4]), e = sub(d.eye, Q[0]); if (dot(e, n) <= 0) continue; g.beginPath(); Q.map(p => d.to(p)).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.stroke() } } }) }
  box('upperChest', [0, .0, .005], [.098, .10, .062, .82]); box('hips', [0, -.005, 0], [.082, .062, .062, 1.05]); cap(d.at('spine'), d.at('chest'), .05, .05); L[L.length - 1].z += .06; cap(d.at('neck'), d.at('head'), .026, .026); L.push({ z: z(d.head(d.M.ball)) - .02, head: true })
  g.save(); g.lineWidth = w; g.strokeStyle = ink; g.fillStyle = paper; g.lineJoin = 'round'; for (const s of L.sort((a, b) => b.z - a.z)) { if (s.all) s.all(); else if (s.head) { const G = guide(d, { ball: 1, mid: 1, eye: 1, jaw: 1 }), J = G.filter(q => q.k === 'jaw'), line = p => p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.beginPath(); line([...J[0].p, ...J[1].p.slice().reverse()]); g.fill(); g.beginPath(); line(G[0].p); g.fill(); g.stroke(); for (const q of G.slice(1)) if (!q.back) { g.lineWidth = q.k === 'jaw' ? w : w * .55; g.beginPath(); line(q.p); g.stroke() } g.lineWidth = w } else { s.f(); g.fill(); g.stroke() } } g.restore()
}
