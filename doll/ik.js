// 拖着手、脚走：手肘、膝盖自己弯（两根骨头的算法）。只在「现在看过去的这个平面」里动，深浅不变
import { sub, dot, norm, cross, turn } from './doll.js'
const CH = { Hand: ['UpperArm', 'LowerArm', 'Hand'], Foot: ['UpperLeg', 'LowerLeg', 'Foot'] }
// 3×3：把 a 转到 b 的最短转法
const arc = (a, b) => { const c = cross(a, b), k = dot(a, b), q = 1 / (1 + k + 1e-6); return [[k + c[0] * c[0] * q, c[0] * c[1] * q - c[2], c[0] * c[2] * q + c[1]], [c[1] * c[0] * q + c[2], k + c[1] * c[1] * q, c[1] * c[2] * q - c[0]], [c[2] * c[0] * q - c[1], c[2] * c[1] * q + c[0], k + c[2] * c[2] * q]] }
const rot = m => [[m[0], m[1], m[2]], [m[4], m[5], m[6]], [m[8], m[9], m[10]]], mm = (a, b) => a.map(r => [0, 1, 2].map(c => r[0] * b[0][c] + r[1] * b[1][c] + r[2] * b[2][c])), tr = a => [0, 1, 2].map(i => a.map(r => r[i]))
const euler = m => { const y = Math.asin(Math.max(-1, Math.min(1, m[0][2]))); return Math.abs(m[0][2]) < .99999 ? [Math.atan2(-m[1][2], m[2][2]), y, Math.atan2(-m[0][1], m[0][0])] : [Math.atan2(m[2][1], m[1][1]), y, 0] }
export function grab(d, Q, name, [x, y]) {
  const s = name.startsWith('left') ? 'left' : 'right', part = name.slice(s.length), chain = CH[/Arm|Hand/.test(part) ? 'Hand' : 'Foot'].map(n => s + n), P = chain.map(n => d.at(n)), k = part.startsWith('Lower') ? 1 : 2, z = -dot(sub(P[k], d.eye), d.F), N = d.size, u = (x / N * 2 - 1) * z / d.fo, v = (1 - y / N * 2) * z / d.fo, T = [0, 1, 2].map(i => d.eye[i] - d.F[i] * z + d.Xx[i] * u + d.Y[i] * v)
  const set = (i, dir) => { const n = chain[i], b = d.B[n], G = rot(d.G[b]), rest = norm(sub(d.H.bones[d.B[chain[i + 1]]].o, d.H.bones[b].o)), now = norm(turn(d.G[b], rest)), W = mm(arc(now, dir), G), par = d.H.bones[b].p, L = mm(tr(rot(d.G[par])), W); Q[n] = euler(L); d.pose(Q) }
  if (k === 1) { set(0, norm(sub(T, P[0]))); return }
  const a = Math.hypot(...sub(P[1], P[0])), b = Math.hypot(...sub(P[2], P[1])), t = sub(T, P[0]), l = Math.max(Math.abs(a - b) + .01, Math.min(a + b - .002, Math.hypot(...t))), e = norm(t), c = (a * a + l * l - b * b) / (2 * a * l), h = Math.sqrt(Math.max(0, 1 - c * c)); let p = sub(P[1], P[0]); const q = dot(p, e); p = [p[0] - e[0] * q, p[1] - e[1] * q, p[2] - e[2] * q]; if (Math.hypot(...p) < .012) p = part === 'Hand' ? [0, -.3, -1] : [0, 0, 1]; const pe = dot(p, e); p = norm([p[0] - e[0] * pe, p[1] - e[1] * pe, p[2] - e[2] * pe])
  set(0, norm([0, 1, 2].map(i => e[i] * c + p[i] * h))); const E = d.at(chain[1]); set(1, norm(sub([0, 1, 2].map(i => P[0][i] + e[i] * l), E)))
}
