// 日漫小人：可以转、可以换表情、可以摆姿势，画出来是干净的线。没有用别的库，只要 WebGL2。
//   const d = await open('m/a.doll', { size: 800 })       size：最后那张图多大（像素）
//   d.face({ happy: 1 })                                  表情：happy angry sad relaxed surprised blink aa ih ou ee oh；也可以分开拼：brow.angry eye.joy mouth.up …
//   d.pose({ leftUpperArm: [0, 0, -1.25], … })            每根骨头转多少（弧度，先 Z 再 Y 再 X）；'hips+' 是整个人挪一下
//   d.look({ yaw, pitch, full, zoom })                    从哪边看；full：全身
//   d.quick(o) → canvas                                   拖着转的时候：马上画出来（像素线）
//   const x = d.read(o), s = strokes(x.d, x.n, d.over, { gloss: o.black, more: d.mouth() })     放手以后：变成一笔一笔，s.I 是墨（0–1）
//   d.shape(o) → { M, n }                                 剪影
//   d.free()                                              不用了：把显存还回去
//   o：black 头发涂黑 | bald 先不要头发 | plain 不要五官 | hollow 裤子、鞋先不涂黑
const { sin, cos, tan, hypot, max, min, PI } = Math
export const KIND = { skin: 1, hair: 2, cloth: 3, dark: 4, white: 5, line: 6, mouth: 7, iris: 8, brow: 9, shine: 10, back: 11 }
// ---- 小矩阵：3×4，一行四个数 ----
export const mul = (a, b) => { const o = new Float32Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0); return o }
export const go = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]]
export const turn = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]]
const spin = ([x = 0, y = 0, z = 0] = [], t = [0, 0, 0]) => { const a = cos(x), b = sin(x), c = cos(y), d = sin(y), e = cos(z), f = sin(z); return new Float32Array([c * e, -c * f, d, t[0], a * f + b * e * d, a * e - b * f * d, -b * c, t[1], b * f - a * e * d, b * e + a * f * d, a * c, t[2]]) }
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

// ---- 画「看不见的图」：哪一块、哪一束、多远、朝哪边、黑不黑 ----
const V1 = `#version 300 es
precision highp float; in vec3 p; in vec3 nn; in vec2 uv; in vec4 j; in vec4 w; in vec2 ks; uniform vec4 B[168]; uniform mat4 VP; uniform vec4 Z; uniform vec3 X, Y, F, eye; uniform float hide, brow; out vec3 n; out vec2 u; out float z; flat out vec2 k;
void main() { ivec4 J = ivec4(j) * 3; vec4 a = B[J.x] * w.x + B[J.y] * w.y + B[J.z] * w.z + B[J.w] * w.w, b = B[J.x + 1] * w.x + B[J.y + 1] * w.y + B[J.z + 1] * w.z + B[J.w + 1] * w.w, c = B[J.x + 2] * w.x + B[J.y + 2] * w.y + B[J.z + 2] * w.z + B[J.w + 2] * w.w, q = vec4(p, 1.);
  vec3 P = vec3(dot(a, q), dot(b, q), dot(c, q)), N = vec3(dot(a.xyz, nn), dot(b.xyz, nn), dot(c.xyz, nn)); n = vec3(dot(N, X), dot(N, Y), dot(N, F)); z = dot(eye - P, F); u = uv; k = ks; gl_Position = VP * vec4(P, 1.);
  float K = ks.x, l = K == 6. ? .0009 : K == 9. ? brow : K == 8. ? .0002 : K == 10. ? .0004 : 0.; gl_Position.z -= l * gl_Position.w;
  if ((mod(hide, 2.) > .5 && K == 2.) || (hide > 1.5 && K > 4.5 && K < 10.5)) gl_Position = vec4(2., 2., 2., 1.); }`
const F1 = `#version 300 es
precision highp float; in vec3 n; in vec2 u; in float z; flat in vec2 k; uniform sampler2D T; uniform vec2 R; uniform float bald, hollow; layout(location = 0) out vec4 a; layout(location = 1) out vec4 b;
void main() { float K = floor(k.x + .5); if (hollow > .5 && K == 4.) K = 3.; float f = K == 4. ? 1. : 0.; if (u.x + u.y > 0.) { vec4 t = texture(T, u); if (K == 6. || K == 9.) { if (t.g < .45) discard; f = 1.; } else if (K == 8. || K == 10.) { if (t.g < .5) discard; f = K == 8. ? smoothstep(.35, .65, t.r) : 0.; } else f = hollow > .5 && K == 3. ? 0. : smoothstep(.35, .65, t.r); }
  K = K == 9. ? 6. : K == 10. ? 8. : K == 11. ? (bald > .5 ? 1. : 2.) : K; vec3 m = normalize(n); if (!gl_FrontFacing) m = -m; float d = clamp((z - R.x) / (R.y - R.x), 0., 1.) * 65535., h = floor(d / 256.); a = vec4(K / 255., k.y / 255., h / 255., floor(d - h * 256.) / 255.); b = vec4(m.xy * .5 + .5, f, 1.); }`
// ---- 找边：外圈、里面的线、涂黑、黑里留白 ----
const V2 = `#version 300 es
in vec2 p; out vec2 u; void main() { u = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`
const F2 = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D A, C; uniform vec2 px; uniform float span, black, sc; uniform vec3 r;
#define K(v) floor(v.r * 255. + .5)
float dep(vec4 v) { return (floor(v.b * 255. + .5) * 256. + floor(v.a * 255. + .5)) / 65535. * span; }
void main() { vec4 c = texture(A, u), e = texture(C, u); float k = K(c), z = dep(c), O = 99., I = 99., H = 99., E = 99.; vec3 n = vec3(e.xy * 2. - 1., 0.); n.z = sqrt(max(0., 1. - dot(n.xy, n.xy))); int S = int(ceil(max(r.x, max(r.y, r.z)) + 1.));
  for (int y = 0; y <= S; y++) for (int x = -S; x <= S; x++) { if (y == 0 && x <= 0) continue; float d = length(vec2(x, y)); if (d > float(S) + .01) continue; vec2 f = vec2(x, y) * px; vec4 a = texture(A, u + f), b = texture(A, u - f); float ka = K(a), kb = K(b); bool bg = k < .5;
    if ((ka < .5) != bg || (kb < .5) != bg) { O = min(O, d); continue; } if (bg || k == 6. || ka == 6. || kb == 6.) continue; float lap = abs(dep(a) + dep(b) - 2. * z); bool h = k == 2., ha = ka == 2., hb = kb == 2.;
    if (k > 4.5 || ka > 4.5 || kb > 4.5) { if ((h != ha || h != hb) && lap > .004 * sc) I = min(I, d); else if ((k == 8. && (ka == 5. || kb == 5.)) || (k == 5. && (ka == 8. || kb == 8.))) E = min(E, d); continue; }
    if (k == 4. && ka == 4. && kb == 4.) { if (lap > .01 * sc) H = min(H, d); continue; }
    if (ka != k || kb != k) { if (!((k == 3. || k == 4.) && (ka == 3. || ka == 4.) && (kb == 3. || kb == 4.)) || lap > .006 * sc) I = min(I, d); continue; }
    if (h) { if (((abs(a.g - c.g) > .002 || abs(b.g - c.g) > .002) && lap > .004 * sc) || lap > .015 * sc) H = min(H, d); continue; }
    if (lap > .006 * sc) { I = min(I, d); continue; }
    if (d < 2.1 && k == 3.) { vec3 m = vec3(texture(C, u + f).xy * 2. - 1., 0.); m.z = sqrt(max(0., 1. - dot(m.xy, m.xy))); if (dot(m, n) < .8) I = min(I, d + r.y * .4); } }
  float a = smoothstep(r.x + .5, r.x - .5, O), b = smoothstep(r.y + .5, r.y - .5, I), h = smoothstep(r.z + .5, r.z - .5, H), f = k > .5 ? e.b : 0., w = 0.; f = max(f, smoothstep(r.y * .8 + .5, r.y * .8 - .5, E)); if (k == 4.) { w = h; h = 0.; }
  if (black > .5 && k == 2.) { f = 1.; float s = fract(c.g * 91.7), t = fract(c.g * 37.3), q = n.y + (s - .5) * .1 + .1 * abs(fract(n.x * (5. + 4. * t) + s) - .5); w = max(h, smoothstep(.5, .512, q) * smoothstep(.6, .588, q)); h = 0.; } o = vec4(a, max(b, h), f, w); }`
const F3 = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D A; uniform vec3 ink; void main() { vec4 t = texture(A, u); o = vec4(ink, 1.) * max(max(t.r, t.g), t.b * (1. - t.a)); }`

export async function open(url, o = {}) { const r = await fetch(url); if (!r.ok) throw Error(r.status + ' ' + url); const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); return new Doll(b, o).ready() }
// 一格一格的差，高低字节分开放的 → 数字
function unpack(b, at, n, m, wide) { const o = new Int32Array(n * m); for (let c = 0; c < m; c++) { const q = at + c * n * wide; let v = 0; for (let i = 0; i < n; i++) { let d = b[q + i]; if (wide > 1) d |= b[q + n + i] << 8; if (wide > 2) d |= b[q + 2 * n + i] << 16 | b[q + 3 * n + i] << 24; v += d >>> 1 ^ -(d & 1); if (wide < 3) v &= wide > 1 ? 65535 : 255; o[i * m + c] = v } } return o }

export class Doll {
  constructor(buf, { size = 800, over = 2 } = {}) {
    const b = this.b = new Uint8Array(buf), dv = new DataView(buf), hl = dv.getUint32(4, true), H = this.H = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + hl))), at = k => 8 + hl + H.at[k][0], n = H.n; this.size = size; this.over = over; this.M = H.marks
    const q = unpack(b, at('pos'), n, 3, 2), P = this.rest = new Float32Array(3 * n); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) P[3 * i + c] = H.lo[c] + q[3 * i + c] * H.sc; this.P = P.slice()
    this.N = Int8Array.from(unpack(b, at('nor'), n, 3, 1)); const on = unpack(b, at('uvi'), n, 1, 1), u = unpack(b, at('uv'), H.uvn, 2, 2); this.U = new Uint16Array(2 * n); for (let i = 0, k = 0; i < n; i++) if (on[i]) { this.U[2 * i] = u[2 * k]; this.U[2 * i + 1] = u[2 * k + 1]; k++ }
    this.J = Uint8Array.from(unpack(b, at('jnt'), n, 4, 1)); this.W = Uint8Array.from(unpack(b, at('wgt'), n, 4, 1)); const s = unpack(b, at('sid'), n, 1, 1), k = unpack(b, at('kind'), n, 1, 1); this.K = new Uint8Array(2 * n); for (let i = 0; i < n; i++) { this.K[2 * i] = k[i]; this.K[2 * i + 1] = s[i] }
    const w = n < 65536 ? 2 : 4, I = unpack(b, at('idx'), H.t, 3, w); this.I = w === 2 ? Uint16Array.from(I) : Uint32Array.from(I); this.X = {}; for (const [e, [m, q]] of Object.entries(H.ex)) { const a = at('x.' + e), id = unpack(b, a, m, 1, 2), d = unpack(b, a + 2 * m, m, 3, 2); this.X[e] = { id, d: Float32Array.from(d, v => (v > 32767 ? v - 65536 : v) * q) } }
    this.png = new Blob([b.subarray(at('png'), at('png') + H.at.png[1])], { type: 'image/png' }); this.B = Object.fromEntries(H.bones.map((x, i) => [x.n, i])); this.b = null; this.V = { yaw: 0, pitch: 0, full: false, zoom: 1.75 }; this.start(); this.pose({}); this.look({})
  }
  async ready() { const g = this.g, im = await createImageBitmap(this.png, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); g.bindTexture(g.TEXTURE_2D, this.T); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, 0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D); return this }
  start() {
    const c = this.c = document.createElement('canvas'); c.width = c.height = this.size; const g = this.g = c.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: 'low-power' }); if (!g) throw Error('no webgl2')
    const mk = (v, f, names) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)) } names?.forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); const u = {}; for (let i = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = g.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = g.getUniformLocation(p, n) } return { p, u } }
    this.p1 = mk(V1, F1, ['p', 'nn', 'uv', 'j', 'w', 'ks']); this.p2 = mk(V2, F2, ['p']); this.p3 = mk(V2, F3, ['p']); this.va = g.createVertexArray(); g.bindVertexArray(this.va)
    const at = (i, a, n, t, nz, dyn) => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, a, dyn ? g.DYNAMIC_DRAW : g.STATIC_DRAW); g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, t, nz, 0, 0); return b }
    this.pb = at(0, this.P, 3, g.FLOAT, false, true); at(1, this.N, 3, g.BYTE, true); at(2, this.U, 2, g.UNSIGNED_SHORT, true); at(3, this.J, 4, g.UNSIGNED_BYTE, false); at(4, this.W, 4, g.UNSIGNED_BYTE, true); at(5, this.K, 2, g.UNSIGNED_BYTE, false); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, this.I, g.STATIC_DRAW)
    this.vq = g.createVertexArray(); g.bindVertexArray(this.vq); at(0, new Float32Array([-1, -1, 3, -1, -1, 3]), 2, g.FLOAT, false); g.bindVertexArray(null); this.T = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.T); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); this.R = {}
  }
  target(n) { const g = this.g; if (this.R[n]) return this.R[n]; const tx = f => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, n, n); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, f); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); return t }, a = tx(g.NEAREST), b = tx(g.NEAREST), l = tx(g.LINEAR), f = g.createFramebuffer(), d = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, d); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, n, n); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, a, 0); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, g.TEXTURE_2D, b, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, d); g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]); const e = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, e); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, l, 0); return this.R[n] = { a, b, l, f, e, n } }
  face(E = {}) { const P = this.P; P.set(this.rest); for (const [k, v] of Object.entries(E)) { const x = this.X[k]; if (!x || !v) continue; for (let i = 0; i < x.id.length; i++) { const j = 3 * x.id[i]; P[j] += x.d[3 * i] * v; P[j + 1] += x.d[3 * i + 1] * v; P[j + 2] += x.d[3 * i + 2] * v } } const g = this.g; g.bindBuffer(g.ARRAY_BUFFER, this.pb); g.bufferSubData(g.ARRAY_BUFFER, 0, P); return this }
  pose(Q = {}) { const S = this.H.bones, G = this.G = [], m = Q['hips+'] || [0, 0, 0]; this.S = S.map((x, i) => { const p = x.p, o = x.o, t = p < 0 ? [o[0] + m[0], o[1] + m[1], o[2] + m[2]] : sub(o, S[p].o), l = spin(Q[x.n], t); G[i] = p < 0 ? l : mul(G[p], l); return mul(G[i], new Float32Array([1, 0, 0, -o[0], 0, 1, 0, -o[1], 0, 0, 1, -o[2]])) }); this.look({}); return this }
  at(n) { const m = this.G[this.B[n]]; return m && [m[3], m[7], m[11]] }          // 一根骨头现在在哪里
  head(p) { return go(this.S[this.B.head], p) }          // 头上的点（站直时量的）→ 现在在哪里
  look(v) {
    const V = Object.assign(this.V, v), M = this.M, h = M.top - M.chin[1]; let H, T; if (V.aim) { const b = this.at(V.aim), m = this.at(V.aim.replace('Hand', 'MiddleProximal')) || b; T = [(b[0] + m[0]) / 2, (b[1] + m[1]) / 2, (b[2] + m[2]) / 2]; H = V.wide || .3 } else if (!V.full) { H = h * V.zoom; T = this.head([0, M.chin[1] + h * (V.mid ?? .45), -.01]) } else { let a = [9, 9, 9], b = [-9, -9, -9]; const add = p => { for (let i = 0; i < 3; i++) { a[i] = min(a[i], p[i]); b[i] = max(b[i], p[i]) } }; for (const n of ['leftFoot', 'rightFoot', 'leftToes', 'rightToes', 'leftHand', 'rightHand', 'hips', 'leftLowerArm', 'rightLowerArm', 'leftLowerLeg', 'rightLowerLeg']) { const q = this.at(n); if (q) add(q) } add(this.head([0, M.top + .03, 0])); a[1] -= .05; T = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; H = max(b[1] - a[1], hypot(b[0] - a[0], b[2] - a[2]) * .95, .9) * 1.12 }
    if (V.still) { T = V.still.T; H = V.still.H } this.T0 = T; this.Hh = H; const fo = 1 / tan(8 * PI / 180), D = H / 2 * fo, cp = cos(V.pitch), F = this.F = [sin(V.yaw) * cp, sin(V.pitch), cos(V.yaw) * cp], X = this.Xx = norm(cross([0, 1, 0], F)), Y = this.Y = cross(F, X), e = this.eye = [T[0] + F[0] * D, T[1] + F[1] * D, T[2] + F[2] * D], n = max(.1, D - 1.3), f = D + 1.3, A = (f + n) / (n - f), C = 2 * f * n / (n - f); this.D = D; this.near = n; this.far = f; this.fo = fo
    const r = [[...X, -dot(X, e)], [...Y, -dot(Y, e)], [...F, -dot(F, e)]]; this.VP = new Float32Array(16); for (let c = 0; c < 4; c++) { this.VP[c * 4] = fo * r[0][c]; this.VP[c * 4 + 1] = fo * r[1][c]; this.VP[c * 4 + 2] = A * r[2][c] + (c === 3 ? C : 0); this.VP[c * 4 + 3] = -r[2][c] } return this
  }
  to(p, z = this.size) { const q = sub(p, this.eye), w = -dot(q, this.F); return [(this.fo * dot(q, this.Xx) / w / 2 + .5) * z, (.5 - this.fo * dot(q, this.Y) / w / 2) * z] }          // 空间里的点 → 纸上
  pass(n, o = {}, r = [2.2, 2.2, 2.2]) {
    const g = this.g, R = this.target(n), { p1, p2 } = this, k = n / 1600, B = this.Bu ||= new Float32Array(168 * 4); this.S.forEach((m, i) => B.set(m, i * 12)); g.viewport(0, 0, n, n); g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.disable(g.CULL_FACE); g.bindFramebuffer(g.FRAMEBUFFER, R.f); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT)
    g.useProgram(p1.p); g.uniform4fv(p1.u.B, B); g.uniformMatrix4fv(p1.u.VP, false, this.VP); g.uniform3fv(p1.u.X, this.Xx); g.uniform3fv(p1.u.Y, this.Y); g.uniform3fv(p1.u.F, this.F); g.uniform3fv(p1.u.eye, this.eye); g.uniform2f(p1.u.R, this.near, this.far); g.uniform1f(p1.u.hide, (o.bald ? 1 : 0) + (o.plain ? 2 : 0)); g.uniform1f(p1.u.brow, o.bald ? .0012 : .02); g.uniform1f(p1.u.bald, o.bald ? 1 : 0); g.uniform1f(p1.u.hollow, o.hollow ? 1 : 0); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.T); g.uniform1i(p1.u.T, 0); g.bindVertexArray(this.va); g.drawElements(g.TRIANGLES, this.I.length, this.I.BYTES_PER_ELEMENT === 2 ? g.UNSIGNED_SHORT : g.UNSIGNED_INT, 0)
    g.disable(g.DEPTH_TEST); g.bindFramebuffer(g.FRAMEBUFFER, R.e); g.useProgram(p2.p); g.bindTexture(g.TEXTURE_2D, R.a); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, R.b); g.uniform1i(p2.u.A, 0); g.uniform1i(p2.u.C, 1); g.uniform2f(p2.u.px, 1 / n, 1 / n); g.uniform1f(p2.u.span, this.far - this.near); g.uniform1f(p2.u.black, o.black ? 1 : 0); g.uniform1f(p2.u.sc, min(1, this.V.aim ? .3 : 1)); g.uniform3f(p2.u.r, r[0] * k, r[1] * k, r[2] * k); g.bindVertexArray(this.vq); g.drawArrays(g.TRIANGLES, 0, 3); g.activeTexture(g.TEXTURE0); return R
  }
  quick(o = {}, ink = [.07, .07, .08], n = this.size) { const g = this.g, R = this.pass(n, o, [4.6, 3, 2.8]), { p3 } = this; g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.size, this.size); g.useProgram(p3.p); g.bindTexture(g.TEXTURE_2D, R.l); g.uniform1i(p3.u.A, 0); g.uniform3fv(p3.u.ink, ink); g.bindVertexArray(this.vq); g.drawArrays(g.TRIANGLES, 0, 3); return this.c }
  read(o = {}) { const g = this.g, n = this.size * this.over, R = this.pass(n, o), d = this.px ||= new Uint8Array(n * n * 4); g.bindFramebuffer(g.FRAMEBUFFER, R.e); g.readPixels(0, 0, n, n, g.RGBA, g.UNSIGNED_BYTE, d); return { d, n } }
  // 剪影：小人在的地方是 1（涂成黑影、装花纹、外形那一步要用）
  shape(o = {}) { const g = this.g, n = this.size, R = this.pass(n, o), d = new Uint8Array(n * n * 4), M = new Float32Array(n * n); g.bindFramebuffer(g.FRAMEBUFFER, R.f); g.readBuffer(g.COLOR_ATTACHMENT0); g.readPixels(0, 0, n, n, g.RGBA, g.UNSIGNED_BYTE, d); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) M[y * n + x] = d[((n - 1 - y) * n + x) * 4] ? 1 : 0; return { M, n } }
  vert(i) { const p = [this.P[3 * i], this.P[3 * i + 1], this.P[3 * i + 2]], o = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = this.W[4 * i + k] / 255; if (!w) continue; const q = go(this.S[this.J[4 * i + k]], p); for (let c = 0; c < 3; c++) o[c] += q[c] * w } return o }
  // 嘴和鼻子：漫画里就两三笔，网格里没有，另外画。→ [{ p: [[x, y]…], w: 半粗 }]
  mouth() {
    const M = this.M, out = [], fw = turn(this.S[this.B.head], [0, 0, 1]), f = dot(norm(sub(this.eye, this.head(M.nose))), fw); if (f < .12) return out; const L = M.loop, P = L.map(i => this.to(this.vert(i))), X = i => this.rest[3 * L[i]], a = L.reduce((b, _, j) => X(j) < X(b) ? j : b, 0), z = L.reduce((b, _, j) => X(j) > X(b) ? j : b, 0), run = d => { const o = []; for (let i = a; ; i = (i + d + P.length) % P.length) { o.push(P[i]); if (i === z) return o } }, up = run(1), dn = run(-1), w = hypot(P[a][0] - P[z][0], P[a][1] - P[z][1])
    const at = (S, t) => { const u = t * (S.length - 1), i = min(S.length - 2, u | 0), k = u - i; return [S[i][0] * (1 - k) + S[i + 1][0] * k, S[i][1] * (1 - k) + S[i + 1][1] * k] }, k = this.size / 800; let gap = 0; for (let t = .1; t < .95; t += .1) { const A = at(up, t), B = at(dn, t); gap = max(gap, hypot(A[0] - B[0], A[1] - B[1])) }
    if (gap < max(2.5 * k, w * .09)) out.push({ p: Array.from({ length: 15 }, (_, i) => { const t = .02 + i / 14 * .96, A = at(up, t), B = at(dn, t); return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2] }), w: 1.5 * k }); else out.push({ p: up, w: 1.6 * k }, { p: dn, w: 1.3 * k })
    if (f > .93) { const N = (x, y, z) => this.to(this.head([M.nose[0] + x, M.nose[1] + y, M.nose[2] + z])); out.push({ p: [N(0, .0015, 0), N(-.0024, -.0042, -.002), N(.0002, -.0062, -.005)], w: 1.25 * k }) } return out
  }
  free() { this.g.getExtension('WEBGL_lose_context')?.loseContext() }
}
