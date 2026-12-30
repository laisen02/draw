// 留下的、看过的、点开的、翻走的、正在画的。都在画本里（book.js 的 meta），只在这台设备上
import { meta, amend, put, get, list, del, bit, uid, toPNG, toJPG, fromPNG, fit } from '../shared/book.js'
import { mine } from '../pics/index.js'
const S = { kept: [], seen: {}, sig: [], now: null, my: [], nots: {} }
export const st = S
let ready = null
export const load = () => ready ||= (async () => {
  const [k, s, g, n, m, x] = await Promise.all(['kept', 'seen2', 'sig', 'now', 'pics', 'nots'].map(x => meta.get(x).catch(() => null)))
  S.kept = k || []; S.seen = s || {}; S.sig = g || []; S.now = n || null; S.nots = x || {}; S.my = (m || []).filter(x => !x.del)
  const old = [], T = await Promise.all(S.my.map(p => bits.get(bitOf(p.id, 't')).then(async t => { if (t) return t; const b = await bits.get(bitOf(p.id, 'full')); if (b) old.push(p); return b }).catch(() => null))); S.my.forEach((p, i) => { try { wake(p, { t: T[i] }) } catch (e) { console.warn('pic', p?.id, e) } }); if (old.length) setTimeout(() => shrink(old), 4000)
  let at = null; try { at = JSON.parse(sessionStorage.getItem('ddx-at')) } catch {} await Promise.all([S.now?.k, at?.pic?.key, at?.draw?.p].map(k => mine.get(k)?.wait()))          // 上次开着的、画到一半的那张，马上就要用
})()
const save = (k, f) => amend(k, f).catch(e => console.warn(k, e))          // 只改自己那一条，别的照旧：不会盖掉另一个窗口刚存的
// ———— 想画的 ————
export const isKept = k => S.kept.some(x => x.k === k)
export function keep(k, on = !isKept(k), way = '') { const x = { k, w: way, at: Date.now() }, put = L => { const o = (L || []).filter(x => x.k !== k); if (on) o.unshift(x); return o }; S.kept = put(S.kept); if (on) note('keep', k, way); save('kept', put); return on }
// ———— 主人做了什么（用来慢慢知道他喜欢什么）：see 看过 open 点开 keep 留下 skip 翻走 start 开始画 done 画完 ————
let late = 0; const fresh = new Set()          // 看过、还没存的
export function saw(ks, big = false) { const t = Date.now(); for (const k of ks) { const s = S.seen[k] ||= { n: 0 }; s.n++; s.at = t; if (big) s.g = t; fresh.add(k) }          // big：首页请出来的那一张
  if (!late) late = setTimeout(flush, 1500) }
function flush() { late = 0; const K = [...fresh]; fresh.clear(); save('seen2', o => { o ||= {}; for (const k of K) { const s = S.seen[k], g = Math.max(s.g || 0, o[k]?.g || 0); o[k] = { n: Math.max(s.n, (o[k]?.n || 0) + 1), at: s.at, ...(g ? { g } : {}) } } return o }) }
export function note(t, k, w = '') { const x = { t, k, w, at: Date.now() }; S.sig.push(x); save('sig', L => [...(L || []), x].slice(-1500)) }
export const notLike = tag => { S.nots[tag] = Date.now(); return save('nots', o => ({ ...o, [tag]: Date.now() })) }          // 「你好像常挑…」，主人说不是
// ———— 正在画的那一张：合上手机再回来，还接得上 ————
export const sit = o => { S.now = o && { ...o, at: Date.now() }; return meta.set('now', S.now).catch(e => console.warn('now', e)) }
// ———— 画完的 ————
export const works = () => list().then(L => L.filter(w => !w.del).map(w => ({ ...w, drew: !!w.hasThing && w.how !== 'none' })))          // drew：看得到主人画的样子。不拍的没有，别拿原来的图当成主人画的
const png = async (c, m) => c ? await toPNG(fit(c, m)) : null
export async function finish({ pic, way, lv = 2, how = 'none', ink = null, photo = null, extra = {} }) {
  const last = (await list().catch(() => [])).pop(), at = Math.max(Date.now(), (last?.at || 0) + 1), T = ink && fit(ink, 1000)
  const [inkB, thingB, photoB] = await Promise.all([png(ink, 1400), T && toPNG(T), photo ? toJPG(fit(photo, 1600)).catch(() => null) : null])          // 三张一起压：浏览器忙的时候，一张要等一秒
  const w = { id: uid(), v: 2, at, upd: at, way: 'pic', item: pic, step: way, state: '', how, shape: 'thing', ink: inkB, thing: thingB, size: T ? [T.width, T.height] : null, self: null, inkAt: null, oldAt: null, foot: 1, say: '', own: null, photo: photoB, extra: { lv, ...extra } }
  try { await put(w) } catch (e) { if (!w.photo) throw e; await put({ ...w, photo: null }) }
  note('done', pic, way); await sit(null); return w.id
}
// 第一版的房间里画了、没拍的：和房间自己记的一样
export async function finishRoom(it) { const last = (await list().catch(() => [])).pop(), at = Math.max(Date.now(), (last?.at || 0) + 1), w = { id: uid(), v: 1, at, upd: at, way: it.way, item: it.id, step: it.step || '', state: it.state || '', how: 'none', shape: 'thing', ink: null, thing: null, size: null, self: null, inkAt: null, oldAt: null, foot: 1, say: '', own: null, photo: null, extra: {} }; await put(w); await meta.set('open', null); return w.id }
// 没照着图、自己随手画的：和第一版那条线上的一样（way 是 free）
export async function finishFree({ ink, photo = null, foot = 1 }) { const last = (await list().catch(() => [])).pop(), at = Math.max(Date.now(), (last?.at || 0) + 1), T = fit(ink, 1000), [png, inkB, photoB] = await Promise.all([toPNG(T), png_(ink), photo ? toJPG(fit(photo, 1600)).catch(() => null) : null]), w = { id: uid(), v: 2, at, upd: at, way: 'free', item: '', step: '', state: '', how: 'photo', shape: 'thing', ink: inkB, thing: png, self: png, size: [T.width, T.height], inkAt: { x: 0, y: 0, w: 1, h: 1 }, oldAt: null, foot, say: '', own: null, photo: photoB, extra: {} }; try { await put(w) } catch (e) { if (!w.photo) throw e; await put({ ...w, photo: null }) } return w.id }
const png_ = c => toPNG(fit(c, 1400))
// 补一张照片。那一条在别的窗口被拿掉了，就连同这张照片放回来：主人刚拍的，不能丢
export async function change(id, o, was = null) { const w = await get(id) || was; if (!w) throw new Error('gone'); const { hasThing, hasInk, hasSelf, hasPhoto, drew, ...q } = w; await put({ ...q, ...o, upd: Date.now() }) }
export { get, del, bit, meta, fromPNG, uid, toPNG }
// ———— 主人自己的照片变成的图：清单在 meta 的 pics，字节在 bits 里（名字 pic:<id>.x）————
// 开机只读清单和小图（t）：自己的图再多，首页也一样快。整张、几笔、明暗、外形、原来的照片，真的要看那一张了才读
import { bits } from '../shared/book.js'
const bitOf = (id, k) => 'pic:' + id + '.' + k, tiny = c => toPNG(fit(c, 360 * Math.max(1, c.height / c.width)))          // 小图和墙上的一样宽
// p：清单里的那一条；have：已经在手上的字节 { t, full, f, x, b, p }。还没读的，有人来要网址才去读，这时候先给小图；要等到齐，叫 wait()
function wake(p, have = {}) {
  const url = {}, link = {}, soon = {}, q = { ...p, mine: true, key: 'my/' + p.id, url, t: [], f: p.f || [], ink: p.ink || .1, say: '', d: p.d || 2, m: p.m || 12, x: p.has.includes('x') ? 1 : 0, k: p.has.includes('f') ? 1 : 0, b: p.has.includes('b') ? 1 : 0 }; let going = null, done = false
  const see = k => { if (have[k]) { link[k] = URL.createObjectURL(new Blob([have[k]], { type: k === 'p' ? 'image/jpeg' : 'image/png' })); have[k] = null } return link[k] || '' }, put = k => Object.defineProperty(url, k === 'full' ? '' : k, { configurable: true, enumerable: true, get: () => see(k) || (k === 't' || done ? '' : (q.wait(), soon[k] ||= { wait: q.wait, toString: () => see(k) || k === 'full' && see('t') || 'data:,' })) })
  q.wait = () => going ||= Promise.all(p.has.map(async k => { if (!link[k] && !have[k]) have[k] = await bits.get(bitOf(p.id, k)) })).then(() => { done = true }, e => { going = null; console.warn('pic', e) }); q.more = (k, b) => { have[k] = b; if (k !== 't') link[k] = ''; put(k) }; for (const k of ['t', ...p.has]) put(k); mine.set(q.key, q); return q
}
// 手指（键盘）刚碰到那一张，就先去读：等点开的时候已经到了
if (typeof document !== 'undefined') for (const e of ['pointerdown', 'focusin']) document.addEventListener(e, e => mine.get(e.target.closest?.('[data-k]')?.dataset.k)?.wait(), { capture: true, passive: true })
// 以前存的没有小图：空下来一张一张补。补过一次，以后开机就快了
async function shrink(L) { for (const p of L) try { await new Promise(r => typeof requestIdleCallback === 'function' ? requestIdleCallback(r, { timeout: 3000 }) : setTimeout(r, 80)); const b = S.my.includes(p) && await bits.get(bitOf(p.id, 'full')); if (!b) continue; const t = await tiny(await fromPNG(b)); if (!S.my.includes(p)) continue; await bits.many([[bitOf(p.id, 't'), t]]); mine.get('my/' + p.id)?.more('t', t) } catch (e) { console.warn('小图', e); if (/quota/i.test(e?.name + e?.message)) return } }
// 照片变的线有多少，大概要画多久（老街和一只杯子差很多，不能都写十分钟）
function weigh(c) { const k = 220 / Math.max(c.width, c.height), t = document.createElement('canvas'); t.width = Math.max(1, c.width * k); t.height = Math.max(1, c.height * k); const g = t.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, t.width, t.height); const d = g.getImageData(0, 0, t.width, t.height).data; let s = 0; for (let i = 3; i < d.length; i += 4) s += d[i]; const ink = s / 255 / (d.length / 4), m = ink < .018 ? 6 : ink < .032 ? 10 : ink < .05 ? 16 : ink < .075 ? 26 : 40; return { ink: Math.round(ink * 1e3) / 1e3, m, d: m < 9 ? 1 : m < 20 ? 2 : 3, f: ink > .055 ? ['密'] : [] } }
// r = { w, h, full, few, shade, body } 都是画布（来自 app/photo/lines.js）
export async function addPic(r, name = '', photo = null) {          // photo：原来的照片，也留小小一张，以后对着看
  const id = uid(), have = {}; for (const [k, c, m] of [['full', r.full, 1000], ['f', r.few, 800], ['x', r.shade, 1000], ['b', r.body, 500]]) if (c) have[k] = await png(c, m)
  if (photo) try { have.p = await toJPG(fit(photo, 1600)) } catch (e) { console.warn(e) } const has = Object.keys(have); have.t = await tiny(r.full).catch(() => null)          // has 里没有 t：小图丢了可以再做，存一份的时候不用带
  await bits.many(Object.entries(have).filter(x => x[1]).map(([k, b]) => [bitOf(id, k), b])); const p = { id, at: Date.now(), upd: Date.now(), w: r.full.width, h: r.full.height, n: name || '我的照片', has, ...(r.st ? { st: r.st } : {}), ...weigh(r.full) }; S.my.unshift(p); await amend('pics', L => [p, ...(L || []).filter(x => x.id !== id)]); return wake(p, have)
}
// 存好以后才找到的（外形）：补进去
export async function morePic(id, o) {
  const p = S.my.find(x => x.id === id), q = mine.get('my/' + id); if (!p) return; for (const k in o) { const b = await png(o[k], k === 'b' ? 500 : 1000); if (!S.my.includes(p)) return; await bits.many([[bitOf(id, k), b]]); if (!p.has.includes(k)) p.has.push(k); if (q) { q.more(k, b); q[k === 'f' ? 'k' : k] = 1 } }
  p.upd = Date.now(); await amend('pics', L => (L || S.my).map(x => x.id === id ? { ...x, has: p.has, upd: p.upd } : x)); (await import('./paint.js')).forget?.('my/' + id)          // 画架记着的还是没有外形的那一份，不忘掉就要刷新才看得到
}
export async function renamePic(id, n) { const p = S.my.find(x => x.id === id), q = mine.get('my/' + id); if (!p) return; p.n = n; p.upd = Date.now(); if (q) q.n = n; await amend('pics', L => (L || S.my).map(x => x.id === id ? { ...x, n, upd: p.upd } : x)) }
export async function dropPic(id) { const p = S.my.find(x => x.id === id); if (!p) return; await bits.del([...p.has, 't'].map(k => bitOf(id, k))); S.my = S.my.filter(x => x.id !== id); mine.delete('my/' + id); S.kept = S.kept.filter(x => x.k !== 'my/' + id); await Promise.all([amend('pics', L => (L || []).filter(x => x.id !== id)), save('kept', L => (L || []).filter(x => x.k !== 'my/' + id))]) }
// ———— 在屏幕上画到一半的笔画（o：那时候的深浅、伴、花纹、第几步）————
// 放不下的时候：只请走一个月以前的；还是放不下，就把请走的放回去，老实说没记住。不拿别的画来换
const D = 'ddx-pd:', dk = (k, w) => D + k + '|' + w, dl = () => { const L = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith(D)) L.push(k) } } catch {} return L }, dr = x => { try { return JSON.parse(localStorage.getItem(x)) } catch { return null } }
export const half = {
  all: () => dl().map(x => { const [k, w] = x.slice(D.length).split('|'), v = dr(x); return v?.d?.s?.length ? { k, w, at: v.at, ...v.o } : null }).filter(Boolean).sort((a, b) => b.at - a.at),
  get: (k, w) => dr(dk(k, w))?.d || null,
  drop(k, w) { try { localStorage.removeItem(dk(k, w)) } catch {} },
  set(k, w, d, o = {}) {
    const me = dk(k, w), s = JSON.stringify({ at: Date.now(), d, o }), put = (x, v) => { try { localStorage.setItem(x, v); return true } catch { return false } }; if (put(me, s)) return true
    const gone = []; for (const x of dl().filter(x => x !== me).map(x => [x, localStorage.getItem(x), dr(x)?.at || 0]).filter(x => Date.now() - x[2] > 30 * 864e5).sort((a, b) => a[2] - b[2])) { localStorage.removeItem(x[0]); gone.push(x); if (put(me, s)) return true }
    for (const x of gone) put(x[0], x[1]); return false
  },
}
