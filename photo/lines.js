// 照片 → 能照着画的线。照片不离开这台设备。
//   linesOf(canvas 或 ImageBitmap, { on(哪一步, canvas, 是照片的哪一块；最先来的是 'who'：一圈点，要画的是这一样), only: [[x,y]…], whole: 整张都要，不挑主角 }) → { w, h, few, full, shade, shape, body, pack, kind, ms }     用小网络描
//   ownOf(canvas, { ring, as, inked }) → { kind, few, full, shade, body, many, pack }     画里自己的线，一两秒，不用小网络。不是有描线的画：kind 是 ''；many：整页漫画，好几格
//   sketchOf(墨 canvas) → { few, body }     黑白线稿的「几笔」和外形
//   bodyOf(canvas, { ring }) → 外形，认不出主角就是 null     只跑找主角的那个小网络
//   styled(哪一种, pack) → 换了画风的     drop() → 前面那张不要了
//   全是 canvas，透明底，墨色；找不到清楚的主角时 body 和 shape 是 null。only、ring：主人圈出来的（0–1）
export const size = 11                        // 第一次大概要下载多少 MB
export let took = 0, hot = false                          // 准备花了多久（毫秒）；准备好了没有：好了以后就不要再说「第一次要准备一下」
let soft = false, forced = null          // soft：显卡靠不住，这一次都用处理器；forced：测试的时候指定用哪一种
// 一个后台。一件一件做；坏了就关掉，下一件来了再开
function crew(patience, hello) {
  let W = null, n = 0, kind = ''; const wait = new Map(), heavy = () => [...wait].filter(([, x]) => x.job === 'draw' || x.job === 'find')
  const stop = why => { W?.terminate(); W = null; kind = ''; const L = [...wait.values()]; wait.clear(); for (const x of L) x.f({ bad: why }) }
  const open = () => { if (W) return W; const me = W = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }), off = e => { e?.preventDefault?.(); if (W !== me) return; console.warn('photo worker', e?.message || ''); stop('worker') }; me.onerror = off; me.onmessageerror = off; me.onmessage = ({ data }) => { if (W === me) wait.get(data.id)?.f(data) }; const m = hello(); if (m) me.postMessage({ ...m, id: 0 }); return me }
  const ask = (m, part = () => {}) => new Promise((ok, no) => {
    const id = ++n; let t = 0; const watch = () => { clearTimeout(t); t = setTimeout(() => stop('slow'), patience(kind)) }
    wait.set(id, { job: m.job || 'draw', f(d) { if (d.on) { kind = d.kind; return watch() } if (d.part) { watch(); return part(d) } clearTimeout(t); wait.delete(id); d.bad ? no(new Error(d.bad)) : ok(d) } }); watch()
    try { open().postMessage({ ...m, id }) } catch { clearTimeout(t); wait.delete(id); no(new Error('worker')) }
  })
  // 前面那张不要了：别让新的排在后面等。有显卡的，每一小步之间会停下来听一听；只用处理器的，一步就要十几秒，干脆关掉重开（半秒就好）
  const drop = () => { const L = heavy(); if (!L.length) return; if (kind === 'wasm') return stop('dropped'); W?.postMessage({ job: 'drop', upto: L.at(-1)[0] }); for (const [, x] of L) x.f({ bad: 'dropped' }) }
  return { ask, stop, drop }
}
// 用显卡的时候，太久没有动静（40 秒）就当它卡死了，不让主人一直等；处理器本来就慢，等久一点
const net = crew(kind => kind === 'gl' ? 4e4 : 18e4, () => soft ? { job: 'force', only: 'wasm' } : forced), light = crew(() => 6e4, () => null)
const shaky = e => !soft && /gpu|slow/.test(e.message)          // 显卡的毛病：换成处理器再来一次
const again = e => { if (e.message !== 'dropped') console.warn('photo', e.message); if (e.message === 'net') net.stop('net'); if (shaky(e)) { soft = true; net.stop('soft'); return true } return e.message === 'soft' }          // 没有网：那个后台也关掉，有的浏览器会一直记着「拿不到」
export const drop = () => net.drop()
export const ready = () => { light.ask({ job: 'hi' }).catch(() => {}); return net.ask({ job: 'ready' }).then(d => { hot = true; took = d.ms; return d.kind }).catch(e => again(e) ? ready() : '') }
export const force = (b, flags) => net.ask(forced = { job: 'force', only: b, rgba: flags })          // 测试用：只用 'webgl' 或 'wasm'
export function paint(a, w, h) { if (!a) return null; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), I = g.createImageData(w, h), d = I.data; for (let i = 0, j = 0; i < w * h; i++, j += 4) { d[j] = 24; d[j + 1] = 23; d[j + 2] = 22; d[j + 3] = Math.max(0, Math.min(255, a[i] * 255)) } g.putImageData(I, 0, 0); return c }
const pixels = (src, most = 1600) => { const k = Math.min(1, most / Math.max(src.width, src.height)), w = Math.max(1, Math.round(src.width * k)), h = Math.max(1, Math.round(src.height * k)), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(src, 0, 0, w, h); return { rgba: new Uint8ClampedArray(g.getImageData(0, 0, w, h).data), w, h } }
// 画里本来就有的线（彩色动画、漫画的截图）。后台开不了的旧浏览器，就在页面里算
export async function ownOf(src, { ring = null, as = '', inked = false } = {}) {
  const job = { ...pixels(src, 2400), ring, as, inked }; let d; try { d = await light.ask({ job: 'own', ...job }) } catch { const m = await import('./own.js'), kind = as || m.look(job.rgba, job.w, job.h); d = { kind, r: kind === 'tone' ? m.tone(job.rgba, job.w, job.h, { ring }) : kind === 'art' && !inked ? m.own(job.rgba, job.w, job.h, { ring }) : null } }
  const r = d.r; return r ? { kind: d.kind, full: paint(r.full, r.w, r.h), shade: paint(r.shade, r.w, r.h), few: paint(r.few.a, r.few.w, r.few.h), body: paint(r.body, r.w, r.h), many: r.many, pack: r.pack, ms: d.ms } : { kind: '' }
}
export async function sketchOf(c) {
  const { width: w, height: h } = c, p = c.getContext('2d').getImageData(0, 0, w, h).data, ink = new Float32Array(w * h); for (let i = 0; i < ink.length; i++) ink[i] = p[4 * i + 3] / 255
  const r = await light.ask({ job: 'sketch', ink, w, h }).then(d => d.r, async () => (await import('./own.js')).sketch(ink, w, h)); return { few: paint(r.few.a, r.few.w, r.few.h), body: paint(r.body, w, h) }
}
export async function bodyOf(src, { ring = null } = {}) { const job = { job: 'find', ...pixels(src), only: ring }; for (let turn = 0; ; turn++) try { const { r } = await net.ask(job); hot = true; return r && paint(r.body, r.w, r.h) } catch (e) { if (e.message === 'dropped' || turn > 2 || !again(e)) throw e } }
// 换画风（style.js 的 STYLES）。pack：ownOf、linesOf 给的那一包。做不出来就是 null
let packs = 0
export async function styled(id, pack) { if (!pack) return null; const m = { job: 'style', only: id, key: pack.key ||= ++packs }; try { let d = await light.ask(m); if (d.more) d = await light.ask({ ...m, pack }); return d.r ? paint(d.r, d.w, d.h) : null } catch (e) { console.warn('style', e.message); return null } }
export { STYLES } from './style.js'
export async function linesOf(src, { on = () => {}, only = null, whole = false } = {}) {
  net.drop(); const { rgba, w, h } = pixels(src), job = { rgba, w, h, only, whole }, part = d => { if (d.part === 'who') return on('who', d.a, d.f); const m = Math.max(w, h), L = d.part === 'few' ? 800 : 1000, c = paint(d.a, d.w || Math.round(w * L / m), d.h || Math.round(h * L / m)); if (c) on(d.part, c, d.f) }; let r, kind, ms, note = {}
  for (let turn = 0; ; turn++) try { ({ r, kind, ms, note } = await net.ask(job, part)); break } catch (e) {
    if (e.message === 'dropped') throw e; if (again(e) && turn < 3) continue; if (e.message !== 'worker') throw e          // 没有网（net）：老实说，不要在这里硬算
    // 只有后台真的开不了的旧浏览器，才在页面里做（会卡住一会儿）
    const [{ draw }, nets] = await Promise.all([import('./draw.js'), import('./nets.js')]).catch(() => { throw new Error('net') }), t0 = performance.now(); r = await draw({ rgba, w, h }, { run: nets.run, only, whole }); kind = nets.how(); ms = Math.round(performance.now() - t0); break
  }
  hot = true; return { w, h, few: paint(r.few, r.wf, r.hf), full: paint(r.full, r.w, r.h), shade: paint(r.shade, r.w, r.h), shape: paint(r.shape, r.wf, r.hf), body: paint(r.body, r.bw, r.bh), pack: r.style, kind, ms, note }
}
