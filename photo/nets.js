// 三个小网络，在主人自己的设备上跑。先用显卡（webgl），没有就用 wasm。权重是 8 位的，由 tools/photo/export.py 生成。
import * as tf from './tf.js'
const at = f => new URL(f, import.meta.url).href; export const FLAGS = {}          // 测试的时候改
let J = null, W = {}, kind = '', opening = null, only = ''
// 拿文件：拿不到就是没有网（叫 'net'），界面照实说，下次再拿
const get = async f => { let r; try { r = await fetch(at(f)) } catch { throw new Error('net') } if (!r.ok) throw new Error('net'); return r }
// 显卡是不是用处理器模仿的（虚拟机、关掉了硬件加速）：那种比 wasm 慢几十倍，不用
function fake() { try { const g = (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')).getContext('webgl2') || null; if (!g) return false; const x = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(n) } catch { return false } }
// 显卡被系统收走了（手机内存紧的时候会）：正在算的永远等不到，要马上喊停
let cry = null; export const gone = new Promise((_, no) => { cry = no }); gone.catch(() => {})
async function start() {
  // 显卡：大小写成变量，一种程序能用在好几种大小上；不用很大的贴图；用过的贴图留一点重复用，多了就放掉（手机内存小）
  try { const e = tf.env(); for (const [k, v] of Object.entries({ WEBGL_USE_SHAPES_UNIFORMS: true, WEBGL_CONV_IM2COL: false, WEBGL_EXP_CONV: true, WEBGL_FORCE_F16_TEXTURES: true, WEBGL_DELETE_TEXTURE_THRESHOLD: 2e8, ...FLAGS })) e.set(k, v) } catch (e) { console.warn(e?.message) }
  for (const b of only ? [only] : fake() ? ['wasm'] : ['webgl', 'wasm']) try { if (b === 'wasm') { await get('tfjs-backend-wasm-simd.wasm'); tf.setWasmPaths({ 'tfjs-backend-wasm.wasm': at('tfjs-backend-wasm.wasm'), 'tfjs-backend-wasm-simd.wasm': at('tfjs-backend-wasm-simd.wasm'), 'tfjs-backend-wasm-threaded-simd.wasm': at('tfjs-backend-wasm-simd.wasm') }, true) } if (await tf.setBackend(b)) { await tf.ready(); const t = tf.tidy(() => tf.relu(tf.tensor([1, -1])).dataSync()); if (t[0] === 1) { kind = b === 'webgl' ? 'gl' : 'wasm'; if (kind === 'gl') tf.backend().gpgpu?.gl?.canvas?.addEventListener('webglcontextlost', () => cry(new Error('gpu'))); return } } } catch (e) { if (e?.message === 'net') throw e; console.warn(b, e?.message) }
  throw new Error('没有能用的引擎')
}
export const how = () => kind
// 强制用哪一种（测试用）
export const force = b => { only = b; kind = ''; opening = null; W = {} }
export const open = names => (opening ||= (async () => { if (!kind) await start(); J ||= await (await get('net/nets.json')).json() })().catch(e => { opening = null; throw e })).then(() => Promise.all((names || ['who', 'coarse', 'fine']).map(load)))
async function load(n) {
  if (W[n]) return W[n]; return W[n] = (async () => { const r = await get('net/' + n + '.bin'); let b; try { b = await r.arrayBuffer() } catch { throw new Error('net') }
    return J[n].w.map(({ s, q, o }) => { const N = s.reduce((a, b) => a * b, 1); if (!q) return tf.keep(tf.tensor(new Float32Array(b, o, N), s)); const c = s[3], lo = new Float32Array(b, o, c), k = new Float32Array(b, o + 4 * c, c), v = new Uint8Array(b, o + 8 * c, N), f = new Float32Array(N); for (let i = 0; i < N; i++) { const j = i % c; f[i] = lo[j] + v[i] * k[j] } return tf.keep(tf.tensor(f, s)) }) })().catch(e => { delete W[n]; throw e })
}
const norm = x => { const { mean, variance } = tf.moments(x, [1, 2], true); return tf.div(tf.sub(x, mean), tf.sqrt(tf.add(variance, 1e-5))) }
const pad = (x, p) => tf.mirrorPad(x, [[0, 0], [p, p], [p, p], [0, 0]], 'reflect')
// 算完一层，上一层马上放掉：手机的显卡内存很小，全留着要 1 GB，会闪退
const next = (x, f, keep = false) => { const y = tf.tidy(() => f(x)); if (!keep) x.dispose(); return y }
function lines(x, w, ask, said) {                    // 线：和 tools/few_net.py 里的 Gen 一样。x 用完会放掉
  let i = 0; const conv = (s = 1, p = 0) => { const k = i; i += 2; return x => tf.add(tf.conv2d(x, w[k], s, p), w[k + 1]) }, up = () => { const j = i; i += 2; return x => { const [, h, q] = x.shape, k = w[j]; return tf.add(tf.slice(tf.conv2dTranspose(x, k, [1, h * 2 + 1, q * 2 + 1, k.shape[2]], 2, 'valid'), [0, 1, 1, 0], [1, h * 2, q * 2, k.shape[2]]), w[j + 1]) } }, act = x => tf.relu(norm(x))
  const a = conv(); x = next(x, x => a(pad(x, 3))); x = next(x, act); for (let n = 0; n < 2; n++) { x = next(x, conv(2, 1)); x = next(x, act) }
  for (let n = 0; n < 3; n++) { const c = conv(), d = conv(); let y = next(x, x => c(pad(x, 1)), true); y = next(y, act); y = next(y, y => d(pad(y, 1))); y = next(y, norm); const z = tf.add(x, y); x.dispose(); y.dispose(); x = z }
  if (ask) said.push(next(x, x => tf.conv2d(x, tf.tensor(ask, [1, 1, x.shape[3], ask.length / x.shape[3]]), 1, 0), true))          // 顺便问几个问题（draw.js 的「脸在哪里」）：每格 256 个数，各乘一张小表加起来。几乎不花时间
  for (let n = 0; n < 2; n++) { x = next(x, up()); x = next(x, act) } const e = conv(); return next(x, x => tf.sigmoid(e(pad(x, 3))))
}
function who(x, w, prog) {
  const T = [x], last = new Int32Array(prog.length + 1); prog.forEach(([, a], i) => { for (const k of a) last[k] = i })
  prog.forEach(([op, a, k, dil, p], i) => {
    const v = a.map(j => T[j]); T.push(tf.tidy(() => op === 'c' ? tf.add(tf.conv2d(v[0], w[k], 1, p, 'NHWC', dil), w[k + 1]) : op === 'r' ? tf.relu(v[0]) : op === 's' ? tf.sigmoid(v[0]) : op === 'm' ? tf.maxPool(v[0], 2, 2, 'same') : op === 'a' ? tf.add(v[0], v[1]) : op === 'j' ? tf.concat(v, 3) : tf.image.resizeBilinear(v[0], [v[1].shape[1], v[1].shape[2]], false, true)))
    for (const j of new Set(a)) if (last[j] === i) T[j].dispose()
  }); return T[T.length - 1]
}
// 送进网络的只有三种大小（找主角 320，线 320 和 512）：不够的地方照镜子补满，算完再裁掉。大小一变，显卡就要重新准备，很慢
const fitTo = (w, h) => Math.max(w, h) <= 320 ? 320 : 512
function mirror(x, w, h, S) { const o = new Float32Array(3 * S * S), mx = Int32Array.from({ length: S }, (_, i) => { const p = 2 * w - 2 || 1; i %= p; return i < w ? i : p - i }), my = Int32Array.from({ length: S }, (_, i) => { const p = 2 * h - 2 || 1; i %= p; return i < h ? i : p - i }); for (let c = 0; c < 3; c++) for (let j = 0; j < S; j++) { const a = c * w * h + my[j] * w, b = (c * S + j) * S; for (let i = 0; i < S; i++) o[b + i] = x[a + mx[i]] } return o }
function graph(n, x, w, h, L, ask, said) { const t = tf.tidy(() => tf.transpose(tf.tensor(x, [1, 3, h, w]), [0, 2, 3, 1])), y = n === 'who' ? who(t, L, J.who.prog) : lines(t, L, ask, said), z = tf.tidy(() => tf.squeeze(y, [0, 3])); y.dispose(); return z }
// x：平面 RGB（先整张 R，再 G，再 B），0–1（who 的已经减过平均）→ h×w 的数
// ask：256×k 的小表（只有两个描线的网络会答）→ 回来的那一包多一样 ask { a, w, h }：每 4×4 格 k 个回答
export async function run(n, x, w, h, ask) {
  await open([n]); const L = await W[n], S = n === 'who' ? 320 : fitTo(w, h), same = kind !== 'gl' || w === S && h === S, said = [], y = same ? graph(n, x, w, h, L, ask, said) : graph(n, mirror(x, w, h, S), S, S, L, ask, said), d = await y.data(); y.dispose(); let q = null; if (said.length) { const z = said[0], [, , Z, k] = z.shape, a = await z.data(), W4 = Math.ceil(w / 4), H4 = Math.ceil(h / 4), o = new Float32Array(W4 * H4 * k); z.dispose(); for (let j = 0; j < H4; j++) o.set(a.subarray(j * Z * k, (j * Z + W4) * k), j * W4 * k); q = { a: o, w: W4, h: H4 } } if (same) { if (q) d.ask = q; return d }          // 没有显卡的，不用补满，少算一点
  const o = new Float32Array(w * h); for (let j = 0; j < h; j++) o.set(d.subarray(j * S, j * S + w), j * w); if (q) o.ask = q; return o
}
// 先准备好：显卡的程序一起编（有几个核就几个一起），主人还在挑照片的时候就做完了
let warmed = null
export const warm = () => warmed ||= (async () => {
  await open(); if (kind !== 'gl') return; const e = tf.env(), B = tf.backend(), all = async () => { for (const [n, S] of [['who', 320], ['coarse', 320], ['fine', 512]]) { graph(n, new Float32Array(3 * S * S), S, S, await W[n]).dispose(); await tf.nextFrame() } }
  if (B.checkCompileCompletionAsync && B.getUniformLocations) try { e.set('ENGINE_COMPILE_ONLY', true); await all(); await B.checkCompileCompletionAsync(); B.getUniformLocations() } catch (x) { console.warn('warm', x?.message) } finally { e.set('ENGINE_COMPILE_ONLY', false) }
  for (const [n, S] of [['who', 320], ['coarse', 320], ['fine', 512]]) await run(n, new Float32Array(3 * S * S), S, S)
})().catch(e => { warmed = null; console.warn('warm', e?.message) })
// 测试用：现在占多少（MB）、有几个张量
export const memory = () => { const m = tf.memory(); return { now: Math.round((m.numBytesInGPU || m.numBytes) / 1e6), tensors: m.numTensors } }
