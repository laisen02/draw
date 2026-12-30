// 后台的帮手：打开照片、找画、剪下来都在这里算，画面就不会卡住。由 photo.js 叫来，用完就走。照片不离开这台设备。
//   收到 {id, job, …}，做完回 {id, …}；做不了回 {id, bad}，photo.js 就自己做
import { openPhoto, looking, cutting, grab, mapOf, inSteps } from './page.js'
import { mk, pen2d } from './ink.js'

let photo = null, seen = null, last = 0       // last：最新要剪的那一次。主人又挪了框，旧的做到一半就停
const jobs = {
  async open({ file }) { try { photo = await openPhoto(file) } catch { return { cant: true } } const view = await createImageBitmap(photo); return { view, give: [view] } },
  async take({ view }) { photo = mk(view.width, view.height); pen2d(photo).drawImage(view, 0, 0); view.close(); return {} },
  async find({ opt }) { seen = await inSteps(looking(photo, opt)); const { box, tilt } = seen; return { seen: { box, tilt } } },
  async cut({ id, win, v, opt }) {
    last = id; const crop = grab(photo, win, v), ink = await inSteps(cutting(crop, { ...opt, seen, map: mapOf(photo, win, v, crop.width / win.w) }), () => last === id); if (!ink) return { ink: null }
    const { quality, color, foot, line, at } = ink, out = { quality, color, foot, line, at }; if (quality !== 'ok') return { ink: out }
    out.crop = crop.transferToImageBitmap(); out.canvas = ink.canvas.transferToImageBitmap(); if (ink.sheet) out.sheet = ink.sheet.transferToImageBitmap(); return { ink: out, give: [out.crop, out.canvas, ...(out.sheet ? [out.sheet] : [])] }
  },
  async stop() { last = 0; return {} },
}
onmessage = async ({ data }) => { try { const { give = [], ...r } = await jobs[data.job](data); postMessage({ id: data.id, ...r }, give) } catch (e) { postMessage({ id: data.id, bad: String(e?.message || e) }) } }
