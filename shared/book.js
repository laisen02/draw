// 画本：主人画过的都在这里，只在这台设备上，不上传。
// works 一张画一行（轻的）；bits 放图的字节；meta 放小东西（今天谁在等、见过谁）。
// 打不开就多试几次，还不行就报错：绝不假装存好了。
let db = null
const BITS = ['ink', 'thing', 'self', 'photo'], STORES = ['works', 'bits', 'meta']
const open = () => db ||= new Promise((res, rej) => {
  let q; try { q = indexedDB.open('ddx-line-book', 1) } catch (e) { return rej(e) }
  q.onupgradeneeded = () => { q.result.createObjectStore('works', { keyPath: 'id' }); q.result.createObjectStore('bits'); q.result.createObjectStore('meta') }
  q.onsuccess = () => { q.result.onversionchange = () => { q.result.close(); db = null }; q.result.onclose = () => { db = null }; res(q.result) }
  q.onerror = () => rej(q.error); q.onblocked = () => rej(new Error('blocked'))
}).catch(e => { db = null; throw e })
const wait = ms => new Promise(r => setTimeout(r, ms))
async function opened() { for (let i = 0; ; i++) try { return await open() } catch (e) { if (i >= 3) throw e; await wait(200 * (i + 1)) } }
// f 收到 { works, bits, meta } 三个柜子，返回一个请求（或请求的数组）
async function run(mode, f, again = true) {
  const d = await opened(), val = r => Array.isArray(r) ? r.map(val) : r && r.result
  let t; try { t = d.transaction(STORES, mode) } catch (e) { db = null; if (again) return run(mode, f, false); throw e }
  return new Promise((res, rej) => { let r; try { r = f(Object.fromEntries(STORES.map(s => [s, t.objectStore(s)]))) } catch (e) { try { t.abort() } catch {} return rej(e) } t.oncomplete = () => res(val(r)); t.onerror = t.onabort = () => rej(t.error || new Error('abort')) })
}
export const full = e => /quota/i.test((e?.name || '') + (e?.message || ''))          // 是不是因为满了才存不上
// 满了：墙上的图随时能再下载，先一个一个拿掉，把地方让给主人的画，再存一次（整个删掉的话，地方不会马上空出来）
async function room() { if (typeof caches === 'undefined') return 0; try { const c = await caches.open('ddx-line-pic'); let n = 0; for (const r of await c.keys()) { await c.delete(r); n++ } return n } catch { return 0 } }
const write = f => run('readwrite', f).catch(async e => { if (!full(e) || !await room()) throw e; await wait(80); return run('readwrite', f) })
// 什么时候画的：就是现在。同一刻存两张，往后挪一点点，先后才不会乱；手机日期错过一次、有一张记在「以后」的，不跟着它错
export const stamp = last => { const t = Date.now(); return last?.at >= t && last.at - t < 6e4 ? last.at + 1 : t }
// 做过的事只留一千五百条：满了先挤掉「点开看过」「翻走」，画完的、留着的不挤（那是慢慢知道他喜欢什么的底）
export const trimSig = L => { let n = L.length - 1500; return n > 0 ? L.filter(s => !(n > 0 && (s.t === 'open' || s.t === 'skip') && n--)).slice(-1500) : L }
// 找过的字：两份合起来，同一个字留新的那一次
export const joinFinds = (A, B) => { const M = new Map(); for (const x of [...(A || []), ...(B || [])]) { if (typeof x?.q !== 'string') continue; const o = M.get(x.q), n = !o || x.at > o.at ? x : o; M.set(x.q, { ...n, c: Math.max(x.c || 1, o?.c || 1) }) } return [...M.values()].sort((a, b) => a.at - b.at).slice(-120) }
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
export async function put(w) {                   // 存一张（带字节的字段会分开放）
  const light = { ...w }; for (const b of BITS) { delete light[b]; light['has' + b[0].toUpperCase() + b.slice(1)] = !!w[b] }
  await write(s => [s.works.put(light), ...BITS.map(b => w[b] ? s.bits.put(w[b], w.id + '.' + b) : s.bits.delete(w.id + '.' + b))]); keepIt(); return w.id
}
// 真的存下一张了：请浏览器帮忙留着。没有问过的，手机空间不够的时候会整个被清掉。火狐会跳出来问人，就不问
let asked = false; function keepIt() { if (asked || typeof navigator === 'undefined' || /Firefox/.test(navigator.userAgent)) return; asked = true; try { navigator.storage?.persist?.().catch(() => {}) } catch {} }
const whole = (w, b) => { if (!w) return w; const o = { ...w }; BITS.forEach((k, i) => { o[k] = b[i] || null }); return o }
export async function get(id) { const [w, ...b] = await run('readonly', s => [s.works.get(id), ...BITS.map(k => s.bits.get(id + '.' + k))]); return whole(w, b) }
export const bit = (id, k) => run('readonly', s => s.bits.get(id + '.' + k))                          // 只要一张图：bit(id, 'thing')
export const list = async () => (await run('readonly', s => s.works.getAll())).sort((a, b) => a.at - b.at)   // 轻的，不带字节，旧的在前；有 hasInk hasThing hasSelf hasPhoto
export async function all() { const L = await list(), out = []; for (const w of L) out.push(await get(w.id)); return out }   // 带字节，重：能用 list + get 就别用它
export async function del(id) { await write(s => [s.works.delete(id), ...BITS.map(k => s.bits.delete(id + '.' + k))]); await amend('gone', L => [...(L || []), { id, at: Date.now() }].slice(-800)).catch(() => {}) }          // 记一下拿掉了哪张：以后几台设备要对得上
export const meta = { get: k => run('readonly', s => s.meta.get(k)), set: (k, v) => write(s => s.meta.put(v, k)) }
// 改 meta 里的一样：读、改、写在同一步里做完。两个窗口一起开、开机时没读到，都不会把原来的盖掉。f 收到现在存着的，返回新的
export const amend = (k, f) => write(s => { const r = s.meta.get(k); r.onsuccess = () => { const v = f(r.result); if (v !== undefined) s.meta.put(v, k) }; return r })

// 不属于哪一张画的字节（主人的照片变成的图）：名字自己起，用「pic:」开头
export const bits = { get: k => run('readonly', s => s.bits.get(k)), many: L => write(s => L.map(([k, v]) => s.bits.put(v, k))), del: L => write(s => L.map(k => s.bits.delete(k))) }

export const toPNG = c => new Promise((r, x) => c.toBlob(b => b ? b.arrayBuffer().then(r, x) : x(new Error('png')), 'image/png'))
export const toJPG = (c, q = .82) => new Promise((r, x) => c.toBlob(b => b ? b.arrayBuffer().then(r, x) : x(new Error('jpg')), 'image/jpeg', q))
export async function fromPNG(buf) {            // PNG 字节 → canvas
  const blob = new Blob([buf], { type: 'image/png' }), c = document.createElement('canvas'); let b
  try { b = await createImageBitmap(blob) } catch { const i = new Image(), u = URL.createObjectURL(blob); i.src = u; await i.decode(); URL.revokeObjectURL(u); b = i }
  c.width = b.width || b.naturalWidth; c.height = b.height || b.naturalHeight; c.getContext('2d').drawImage(b, 0, 0); b.close?.(); return c
}
export function fit(c, max) {                   // 太大就缩小，一半一半地缩，细线不断
  const k = Math.min(1, max / Math.max(c.width, c.height)); if (k === 1) return c
  const w = Math.max(1, Math.round(c.width * k)), h = Math.max(1, Math.round(c.height * k)); let s = c
  while (s.width > w * 2) { const n = document.createElement('canvas'); n.width = Math.round(s.width / 2); n.height = Math.round(s.height / 2); const g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, n.width, n.height); s = n }
  const o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, w, h); return o
}
