// 后台：不卡住界面。收到一张照片，一样一样做好了就先送回去。一次只做一件，后来的排队
// 同一份代码开两个（lines.js 的 crew）：一个只算像素（取画里的线、换画风），小网络一样都不拿，马上就有；一个跑小网络，慢。分开了，轻的就不用排在慢的后面
import { draw, find } from './draw.js'
import { look, own, tone, sketch, strokes } from './own.js'
import { restyle } from './style.js'
let N = null, last = null, past = 0, line = Promise.resolve()          // last：换画风用的那一包，不用每次再送；past：这一号以前的，主人不要了
const nets = () => N ||= import('./nets.js').catch(() => { N = null; throw new Error('net') })
const open = async id => { const n = await nets(); await Promise.race([n.open(), n.gone]); self.postMessage({ id, kind: n.how(), on: true }); return n }          // 先说用的是哪一种：外面好知道该等多久。gone：显卡被收走了，就不等了
// 每跑一趟小网络以前，歇一下、听一听：主人已经不要这一张了，就停
const step = (n, id) => async (...a) => { await new Promise(r => setTimeout(r)); if (id <= past) throw new Error('dropped'); return n.run(...a) }
const since = t => Math.round(performance.now() - t)
const JOB = {
  hi: () => ({}),          // 先开起来
  async force({ rgba, only }) { const n = await nets(); Object.assign(n.FLAGS, rgba || {}); n.force(only); return {} },
  async ready({ id }) { const n = await open(id), t = performance.now(); await Promise.race([n.warm(), n.gone]); return { kind: n.how(), ms: since(t) } },
  // 有描线的画：不用小网络，直接取线。as：已经知道是哪一种（圈了一样的时候）；inked：是黑白线稿，除非有网点，不用取
  own({ rgba, w, h, ring, as, inked }) { const t = performance.now(), kind = as || look(rgba, w, h), r = kind === 'tone' ? tone(rgba, w, h, { ring }) : kind === 'art' && !inked ? own(rgba, w, h, { ring }) : null; return { kind: r ? kind : '', r, ms: since(t) } },
  sketch({ ink, w, h }) { return { r: sketch(ink, w, h) } },
  style({ only, key, pack }) { if (pack) last = { key, pack: pack.lines ? pack : strokes(pack) }; return last?.key === key ? { r: restyle(only, last.pack), w: last.pack.W, h: last.pack.H } : { more: true } },
  async find({ id, rgba, w, h, only }) { const n = await open(id); return { r: await Promise.race([find({ rgba, w, h }, { run: step(n, id), only }), n.gone]) } },
  async draw({ id, rgba, w, h, only, whole }) { const n = await open(id), t = performance.now(), note = {}, r = await Promise.race([draw({ rgba, w, h }, { run: step(n, id), only, whole, note, on: (k, a, pw, ph, f) => { try { self.postMessage({ id, part: k, a: a && Float32Array.from(a), w: pw, h: ph, f }) } catch {} } }), n.gone]); return { r, note: { ...note, mem: n.memory() }, kind: n.how(), ms: since(t) } },
}
self.onmessage = ({ data }) => { if (data.job === 'drop') { past = data.upto; return } line = line.then(async () => { const { id, job = 'draw' } = data; try { if (id <= past && (job === 'draw' || job === 'find')) throw new Error('dropped'); self.postMessage({ id, ...await JOB[job](data) }) } catch (e) { self.postMessage({ id, bad: String(e?.message || e) }) } }) }
