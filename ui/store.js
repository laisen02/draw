// 留下的、看过的、点开的、翻走的、正在画的。都在画本里（book.js 的 meta），只在这台设备上
import { meta, amend, put, get, list, del, bit, uid, stamp, trimSig, toPNG, toJPG, fromPNG, fit } from '../shared/book.js'
import { mine } from '../pics/index.js'
import { MEASURE } from '../learn/measure.js'
const S = { kept: [], seen: {}, sig: [], now: null, my: [], nots: {}, want: {}, side: [] }
export const st = S
let ready = null
export const load = () => ready ||= (async () => {
  const [k, s, g, n, m, x, wn, sd] = await Promise.all(['kept', 'seen2', 'sig', 'now', 'pics', 'nots', 'want', 'side'].map(x => meta.get(x).catch(() => null)))
  S.kept = (k || []).filter(x => !x.off); S.seen = s || {}; S.sig = g || []; S.now = n || null; S.nots = x || {}; S.want = wn || {}; S.side = sd || []; S.my = (m || []).filter(x => !x.del)
  const old = [], T = await Promise.all(S.my.map(p => bits.get(bitOf(p.id, 't')).then(async t => { if (t) return t; const b = await bits.get(bitOf(p.id, 'full')); if (b) old.push(p); return b }).catch(() => null))); S.my.forEach((p, i) => { try { wake(p, { t: T[i] }) } catch (e) { console.warn('pic', p?.id, e) } }); if (old.length) setTimeout(() => shrink(old), 4000)
  let at = null; try { at = JSON.parse(sessionStorage.getItem('ddx-at') || localStorage.getItem('ddx-at')) } catch {} if (S.now?.on && S.now.opt?.d && at?.bye && at.draw?.p === S.now.k && at.at >= S.now.at) rise(at.at); await Promise.all([S.now?.k, at?.pic?.key, at?.draw?.p].map(k => mine.get(k)?.wait()))          // 上次开着的、画到一半的那张，马上就要用
})()
const save = (k, f) => amend(k, f).catch(e => console.warn(k, e))          // 只改自己那一条，别的照旧：不会盖掉另一个窗口刚存的
// ———— 想画的 ————
export const isKept = k => S.kept.some(x => x.k === k)
export function keep(k, on = !isKept(k), way = '') { const x = { k, w: way, at: Date.now() }, put = L => [on ? x : { k, at: x.at, off: 1 }, ...(L || []).filter(x => x.k !== k)]; S.kept = put(S.kept).filter(x => !x.off); if (on) note('keep', k, way); save('kept', put); return on }          // off：不要了。留一个记号，别的设备才知道，不会又跑回来
// ———— 主人做了什么（用来慢慢知道他喜欢什么）：see 看过 open 点开 keep 留下 skip 翻走 start 开始画 done 画完 ————
let late = 0; const fresh = new Set()          // 看过、还没存的
export function saw(ks, big = false) { const t = Date.now(); for (const k of ks) { const s = S.seen[k] ||= { n: 0 }; s.n++; s.at = t; if (big) s.g = t; fresh.add(k) }          // big：首页请出来的那一张
  if (!late) late = setTimeout(flush, 1500) }
export const used = (k, w = '') => { const t = Date.now(), s = S.seen[k] ||= { n: 0, at: t }; s.o = t; if (w) s.w = w; fresh.add(k); if (!late) late = setTimeout(flush, 1500) }          // 点开过哪一张、最后用哪一种画法看它
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && fresh.size) flush() })
function flush() { late = 0; const K = [...fresh]; fresh.clear(); save('seen2', o => { o ||= {}; for (const k of K) { const s = S.seen[k], g = Math.max(s.g || 0, o[k]?.g || 0); o[k] = { n: Math.max(s.n, (o[k]?.n || 0) + 1), at: s.at, ...(g ? { g } : {}), ...(s.o || o[k]?.o ? (x => ({ o: x.o, ...(x.w ? { w: x.w } : {}) }))((s.o || 0) >= (o[k]?.o || 0) ? s : o[k]) : {}) } } return o }) }
// from：从哪里来的（today 首页那一张、due 该再画一次的、learn 学画；别的不写）。今天给的是我们挑的，不能当成主人喜欢
export function note(t, k, w = '', from = '') { const x = { t, k, w, at: Date.now(), ...(from ? { from } : {}) }; S.sig.push(x); save('sig', L => trimSig([...(L || []), x])) }
export const notLike = tag => { S.nots[tag] = Date.now(); return save('nots', o => ({ ...o, [tag]: Date.now() })) }          // 「你好像常挑…」，主人说不是
export const want = (tag, on) => { const v = on ? Date.now() : -Date.now(); S.want = { ...S.want, [tag]: v }; return save('want', o => ({ ...o, [tag]: v })) }          // 主人自己说想多看哪一堆；负的是取消了（几台设备合起来的时候，看谁新）
// 找过的字：n 是有几张对得上（0 没有，-1 是有版权、不能放的名字）。只留最近一百二十个。「复制最近画了什么」用得到：找过却没有的，最该补
export const sought = (q, n) => amend('finds', L => { const o = (L || []).find(x => x.q === q); return [...(L || []).filter(x => x !== o), { q, n, at: Date.now(), c: (o?.c || 0) + 1 }].slice(-120) }).catch(() => {})
// ———— 第几次来（一天只算一次）、今天给过什么、画完问过什么、老朋友 ————
export const small = { get: (k, d = null) => meta.get(k).then(v => v ?? d).catch(() => d), set: (k, v) => meta.set(k, v).catch(e => console.warn(k, e)) }
export async function visit(now = Date.now()) { const day = new Date(now).toDateString(); let n = 0; await amend('days', o => { n = o?.n || 0; if (o?.day === day) return undefined; n++; return { n, day, last: o?.at || 0, at: now } }).catch(() => {}); return n }
// ———— 正在画的那一张：合上手机再回来，还接得上 ————
// 没说画好，又去画别的了：前一张放到一边（「我的 → 上次停在这里的」看得到），不会不见。只看了一眼的不算（stayed）
// 哪一样练习。「再画一次某某」「每个月画一次的」「画这个小人」名字都一样，还要看是谁、是哪一样、是哪个姿势
export const hid = d => !d ? '' : [d.id, d.who || d.friend || (d.ref?.s ? JSON.stringify(d.ref.s) : '')].filter(Boolean).join('~').replace(/\|/g, ' ')
// 一样练习，记下来是什么样：当场存、第二天补记，都从这里来
// 学画的那一张，记成照着哪张画的。图只是例子（自己编的、ref.eg：画的是自己桌上的杯子、自己的家人），就不记，不然会和那张图摆在一起比
const eg = d => d.step === 'own' || d.ref?.eg
export const drillPic = (d, key, i = 0) => !d ? key : eg(d) ? '' : d.ref?.t === 'pics' ? d.ref.L[(i || 0) % d.ref.L.length] : d.ref?.t === 'build' ? key : '', drillOf = d => !d ? {} : { learn: d.id, ...(['pics', 'build'].includes(d.ref?.t) && !eg(d) ? { see: 1 } : {}), m: d.m, ...(d.who ? { who: d.who } : {}), ...(d.mem || d.step === 'hide' ? { mem: 1 } : {}), ...(d.friend ? { friend: d.friend } : {}) }
const same = (a, b) => a.k === b.k && a.w === b.w && hid(a.opt?.d) === hid(b.opt?.d)
export const aside = (x, on = false) => { const put = L => few([...(on ? [x] : []), ...(L || []).filter(y => !same(x, y))]); S.side = put(S.side); return save('side', put) }          // on：放到一边；不然就是拿掉（画完了、接着画了、不画了）
const few = L => { let n = 0, m = 0; return L.filter(x => x.opt?.d ? n++ < 3 : m++ < 6) }          // 图最多六张，学画的最多三样：学画的二十秒就算，不能把画了很久的图挤掉
// 开着多久才算：只数那一页真的开着的时间（spent）；on 是这一次从什么时候开着。没来得及说关掉的（手机把这一页收走了），算到最后动过的那一下再加三分钟
export const spent = (x, t = Date.now()) => !x ? 0 : (x.spent || 0) + (x.on ? Math.min(t - x.on, x.at - x.on + 18e4) : 0) || (x.since && x.spent == null && !x.on ? x.at - x.since : 0)
export const rise = t => { const x = S.now; if (!x?.on) return; const y = { ...x, spent: spent(x, t) }; delete y.on; S.now = y; return save('now', cur => cur && same(cur, y) ? y : undefined) }          // 关掉了画的那一页
// 学画的一样练习，看不见的时候不算（切去别的 app、锁了屏）：只瞄了一眼的，不能因为手机放在那里就变成「停在这里」
let nap = false; if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { nap = !!(S.now?.on && S.now.opt?.d); if (nap) rise(); return } if (!nap) return; nap = false; if (!S.now || S.now.on) return; const y = S.now = { ...S.now, on: Date.now(), at: Date.now() }; save('now', cur => cur && same(cur, y) ? y : undefined) })
// 算不算「停在这里」：一张图要开一分半钟；学画的一样练习二十秒就算（话一句一句写在那里，二十秒已经在看、在画了）
export const stayed = x => !!x && spent(x) > (x.opt?.d ? 2e4 : 9e4)
// 停着的是哪几样练习：变了，首页「学一点」和学画那条路就要重新摆
export const lessons = () => [S.now, ...S.side].filter(x => x?.opt?.d && stayed(x)).map(x => hid(x.opt.d)).join('|')
export const sit = o => { const was = S.now, t = Date.now(), again = o && was && same(o, was), held = o && S.side.find(x => same(x, o)), put = x => stayed(x) && aside(x, true); if (o && was && !again) put(was); if (held) aside(o); S.now = o && { ...o, at: t, spent: (again ? was : held)?.spent || 0, on: again && was.on || t, since: again && was.since || held?.since || t }; return save('now', cur => { if (o && cur && !same(cur, o) && !(was && same(cur, was))) put(cur); return !o && cur && was && !same(cur, was) ? undefined : S.now }) }
// ———— 画完的 ————
// 一个小记号（只写着 1）：这个人画过。介绍页看到它，按钮就换成「今天这一张」
const pen = () => { try { localStorage.getItem('ddx-drew') || localStorage.setItem('ddx-drew', '1') } catch {} }
export const works = () => list().then(L => { const W = L.filter(w => !w.del).map(w => ({ ...w, drew: !!w.hasThing && w.how !== 'none' })); if (W.length) pen(); return W })          // drew：看得到主人画的样子。不拍的没有，别拿原来的图当成主人画的
const png = async (c, m) => c ? await toPNG(fit(c, m)) : null
export async function finish({ pic, way, lv = 2, how = 'none', ink = null, photo = null, extra = {} }) {
  const last = (await list().catch(() => [])).pop(), at = stamp(last), T = ink && fit(ink, 1000)
  const [inkB, thingB, photoB] = await Promise.all([png(ink, 1400), T && toPNG(T), photo ? toJPG(fit(photo, 1600)).catch(() => null) : null])          // 三张一起压：浏览器忙的时候，一张要等一秒
  const from = S.sig.findLast?.(s => s.t === 'start' && s.k === pic && at - s.at < 2 * 36e5), mins = from ? Math.max(1, Math.round((at - from.at) / 6e4)) : 0          // 画了多久：从「开始画」算起；中间放下很久的不算
  const w = { id: uid(), v: 2, at, upd: at, way: 'pic', item: pic, step: way, state: '', how, shape: 'thing', ink: inkB, thing: thingB, size: T ? [T.width, T.height] : null, self: null, inkAt: null, oldAt: null, foot: 1, say: '', own: null, photo: photoB, extra: { lv, ...(mins ? { mins } : {}), ...(from?.from ? { from: from.from } : {}), ...extra } }
  try { await put(w) } catch (e) { if (!w.photo) throw e; await put({ ...w, photo: null }) }
  pen(); note('done', pic, way, from?.from || ''); if (isKept(pic) && !extra.learn) keep(pic, false); if (S.now && (S.now.k === pic || S.now.w === way)) await sit(null); for (const x of S.side.filter(x => x.k === pic && x.w === way && (x.opt?.d?.id || '') === (extra.learn || ''))) aside(x); globalThis.dispatchEvent?.(new Event('ddx-done')); return w.id
}
// 从别的设备拿来了新的：清单重新读一次
export async function reload() { const [k, s, g, x, wn, m] = await Promise.all(['kept', 'seen2', 'sig', 'nots', 'want', 'pics'].map(x => meta.get(x).catch(() => null))); S.kept = (k || []).filter(x => !x.off); S.seen = s || {}; S.sig = g || []; S.nots = x || {}; S.want = wn || {}; const live = new Set((m || []).map(p => p.id)); for (const p of S.my.filter(p => !live.has(p.id))) mine.delete('my/' + p.id); S.my = S.my.filter(p => live.has(p.id)); for (const p of (m || []).filter(p => !p.del && !S.my.some(q => q.id === p.id))) { S.my.push(p); try { wake(p, { t: await bits.get(bitOf(p.id, 't')) }) } catch (e) { console.warn(e) } } S.my.sort((a, b) => b.at - a.at) }
// 第一版的房间里画了、没拍的：和房间自己记的一样
export async function finishRoom(it) { const last = (await list().catch(() => [])).pop(), at = stamp(last), w = { id: uid(), v: 1, at, upd: at, way: it.way, item: it.id, step: it.step || '', state: it.state || '', how: 'none', shape: 'thing', ink: null, thing: null, size: null, self: null, inkAt: null, oldAt: null, foot: 1, say: '', own: null, photo: null, extra: {} }; await put(w); await meta.set('open', null); return w.id }
// 没照着图、自己随手画的：和第一版那条线上的一样（way 是 free）
export async function finishFree({ ink, photo = null, foot = 1 }) { const last = (await list().catch(() => [])).pop(), at = stamp(last), T = fit(ink, 1000), [png, inkB, photoB] = await Promise.all([toPNG(T), png_(ink), photo ? toJPG(fit(photo, 1600)).catch(() => null) : null]), w = { id: uid(), v: 2, at, upd: at, way: 'free', item: '', step: '', state: '', how: 'photo', shape: 'thing', ink: inkB, thing: png, self: png, size: [T.width, T.height], inkAt: { x: 0, y: 0, w: 1, h: 1 }, oldAt: null, foot, say: '', own: null, photo: photoB, extra: {} }; try { await put(w) } catch (e) { if (!w.photo) throw e; await put({ ...w, photo: null }) } return w.id }
const png_ = c => toPNG(fit(c, 1400))
// 补一张照片。那一条在别的窗口被拿掉了，就连同这张照片放回来：主人刚拍的，不能丢
export async function change(id, o, was = null) { const w = await get(id) || was; if (!w) throw new Error('gone'); const { hasThing, hasInk, hasSelf, hasPhoto, drew, ...q } = w; await put({ ...q, ...o, upd: Date.now() }) }
// 主人编的人：给这一张里的人取个名字；以后再画一次，还是他
export async function mark(id, o) { const w = await get(id); if (w) await change(id, { extra: { ...w.extra, ...o } }) }          // 往那一张上多记一笔：盖起来画的、画得出来吗……
export async function whose(id, who) { const w = await get(id); if (w) await change(id, { extra: { ...w.extra, who } }) }
export { get, del, bit, meta, fromPNG, uid, toPNG }
// ———— 主人自己的照片变成的图：清单在 meta 的 pics，字节在 bits 里（名字 pic:<id>.x）————
// 开机只读清单和小图（t）：自己的图再多，首页也一样快。整张、几笔、明暗、外形、原来的照片，真的要看那一张了才读
import { bits } from '../shared/book.js'
const bitOf = (id, k) => 'pic:' + id + '.' + k, tiny = c => toPNG(fit(c, 360 * Math.max(1, c.height / c.width)))          // 小图和墙上的一样宽
// p：清单里的那一条；have：已经在手上的字节 { t, full, f, x, b, p }。还没读的，有人来要网址才去读，这时候先给小图；要等到齐，叫 wait()
function wake(p, have = {}) {
  const url = {}, link = {}, soon = {}, q = { ...p, lv0: p.lv, mine: true, key: 'my/' + p.id, url, t: [], f: p.f || [], ink: p.ink || .1, say: '', d: p.d || 2, m: p.m || 12, x: p.has.includes('x') ? 1 : 0, k: p.has.includes('f') ? 1 : 0, b: p.has.includes('b') ? 1 : 0 }; let going = null, done = false
  const see = k => { if (have[k]) { link[k] = URL.createObjectURL(new Blob([have[k]], { type: k === 'p' ? 'image/jpeg' : 'image/png' })); have[k] = null } return link[k] || '' }, put = k => Object.defineProperty(url, k === 'full' ? '' : k, { configurable: true, enumerable: true, get: () => see(k) || (k === 't' || done ? '' : (q.wait(), soon[k] ||= { wait: q.wait, toString: () => see(k) || k === 'full' && see('t') || 'data:,' })) })
  if (p.me) import('./gauge.js').then(m => { MEASURE[q.key] = m.made(p.me, p.w, p.h) }).catch(() => {})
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
  await bits.many(Object.entries(have).filter(x => x[1]).map(([k, b]) => [bitOf(id, k), b])); const p = { id, at: Date.now(), upd: Date.now(), w: r.full.width, h: r.full.height, n: name || '我的照片', has, ...(r.st ? { st: r.st } : {}), ...(r.lv != null && r.lv !== 2 ? { lv: r.lv } : {}), ...weigh(r.full) }; S.my.unshift(p); await amend('pics', L => [p, ...(L || []).filter(x => x.id !== id)]); return wake(p, have)
}
// 存好以后才找到的（外形）：补进去
export async function morePic(id, o) {
  const p = S.my.find(x => x.id === id), q = mine.get('my/' + id); if (!p) return; for (const k in o) { const b = await png(o[k], k === 'b' ? 500 : 1000); if (!S.my.includes(p)) return; await bits.many([[bitOf(id, k), b]]); if (!p.has.includes(k)) p.has.push(k); if (q) { q.more(k, b); q[k === 'f' ? 'k' : k] = 1 } }
  p.upd = Date.now(); await amend('pics', L => (L || S.my).map(x => x.id === id ? { ...x, has: p.has, upd: p.upd } : x)); (await import('./paint.js')).forget?.('my/' + id)          // 画架记着的还是没有外形的那一份，不忘掉就要刷新才看得到
}
export async function renamePic(id, n) { const p = S.my.find(x => x.id === id), q = mine.get('my/' + id); if (!p) return; p.n = n; p.upd = Date.now(); if (q) q.n = n; await amend('pics', L => (L || S.my).map(x => x.id === id ? { ...x, n, upd: p.upd } : x)) }
// 主人自己量过的脸（gauge.js）：几个点跟着那张图存；开机的时候放回去，那张图就能「先搭架子」
export async function gaugePic(id, q) { const p = S.my.find(x => x.id === id); if (!p) return; p.me = q; p.upd = Date.now(); const o = mine.get('my/' + id); if (o) o.me = q; await amend('pics', L => (L || S.my).map(x => x.id === id ? { ...x, me: q, upd: p.upd } : x)) }
export async function dropPic(id) { const p = S.my.find(x => x.id === id); if (!p) return; save('gone', L => [...(L || []), { id: 'my/' + id, at: Date.now() }].slice(-800)); await bits.del([...p.has, 't'].map(k => bitOf(id, k))); S.my = S.my.filter(x => x.id !== id); mine.delete('my/' + id); S.kept = S.kept.filter(x => x.k !== 'my/' + id); await Promise.all([amend('pics', L => (L || []).filter(x => x.id !== id)), save('kept', L => (L || []).map(x => x.k === 'my/' + id ? { k: x.k, at: Date.now(), off: 1 } : x))]) }
// ———— 在屏幕上画到一半的笔画（o：那时候的深浅、伴、花纹、第几步）————
// 放不下的时候：只请走一个月以前的；还是放不下，就把请走的放回去，老实说没记住。不拿别的画来换
// 名字：图｜画法｜哪一样练习。学画的练习，几样会用同一张图，不加最后那一段就会串在一起
const D = 'ddx-pd:', dk = (k, w, id) => D + k + '|' + w + (id ? '|' + id : ''), dl = () => { const L = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith(D)) L.push(k) } } catch {} return L }, dr = x => { try { return JSON.parse(localStorage.getItem(x)) } catch { return null } }
export const half = {
  all: () => dl().map(x => { const [k, w, id = ''] = x.slice(D.length).split('|'), v = dr(x); return v?.d?.s?.length ? { k, w, id, at: v.at, ...v.o } : null }).filter(Boolean).sort((a, b) => b.at - a.at),
  get: (k, w, id) => dr(dk(k, w, id))?.d || null,
  drop(k, w, id) { try { localStorage.removeItem(dk(k, w, id)) } catch {} },
  tune(k, w, o, id) { const me = dk(k, w, id), v = dr(me); if (v?.d?.s?.length) try { localStorage.setItem(me, JSON.stringify({ ...v, o })) } catch {} },          // 只改第几步、深浅；几笔和日期不动，放不下就算了
  set(k, w, d, o = {}, id = '') {
    const me = dk(k, w, id), s = JSON.stringify({ at: Date.now(), d, o }), put = (x, v) => { try { localStorage.setItem(x, v); return true } catch { return false } }; pen(); if (put(me, s)) return true
    const gone = []; for (const x of dl().filter(x => x !== me).map(x => [x, localStorage.getItem(x), dr(x)?.at || 0]).filter(x => Date.now() - x[2] > 30 * 864e5).sort((a, b) => a[2] - b[2])) { localStorage.removeItem(x[0]); gone.push(x); if (put(me, s)) return true }
    for (const x of gone) put(x[0], x[1]); return false
  },
}
