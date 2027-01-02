// 照片：拍一张或选一张，在这台设备上变成线，然后和墙上的图一样用。引擎在 app/photo/lines.js，照片不离开这台设备。
//   一步一步：首页 home → 正在变 doing →「像这样？」result → 圈出来 circle。手机的后退也是一步一步退（deep、back），不会整个离开
//   got 是现在这一张：{ only 圈的, from 圈以前的那一张, whole 旁边的也要, v 正在看哪一份, ow 画里自己的线, tr 重新描的 }。两份都留着，换来换去不用重做
//   一份是 { few full shade shape body 画布, photo 原来的照片（存起来对着看）, pack 换画风要的, sty 换好的, lv st 主人现在挑的是哪一档、哪种画风 }
import { cups, mug3 } from './styles.js'
import { el, btn, MOUSE, CALM } from './kit.js'
import { song } from './song.js'
import * as store from './store.js'
import { picOf } from '../pics/index.js'
import { tile } from './wall.js'
import { stale } from './app.js'
import { over } from '../shared/back.js'
const LV = [['shape', '外形'], ['few', '几笔'], ['full', '完整'], ['shade', '影子']], NONET = '没有网。第一次要先下载一点东西，连上网再选一次。以后就不用了。', NOPIC = MOUSE ? '这张打不开。iPhone 的照片要先存成 JPG。' : '这张照片打不开，换一张。'
let root = null, at = 'home', src = null, got = null, left = null, busy = 0, away = false          // left：按了后退、还没留下的那一张；busy：正在变第几次，旧的那次回来就不算；away：主人在看别的地方
const cur = () => got && got[got.v]
// 代码没拿到（没有网）：有的浏览器会一直记着「拿不到」，所以下次换一个网址再拿
let turn = ''; const engine = () => import('../photo/lines.js' + turn).catch(e => { turn = '?' + Date.now(); throw e })
const noNet = e => e?.message === 'net' || navigator.onLine === false || /import|fetch/i.test(e?.message || '')

// ———— 手机的后退：圈 →「像这样？」→ 圈以前的那一张 → 照片首页 ————
const layers = [], tall = g => g ? 1 + tall(g.from) : 0
function deep() { const n = away || at === 'home' ? 0 : at === 'look' ? tall(got) : tall(got) + 1; while (layers.length > n) layers.pop()(); while (layers.length < n) { const off = over(() => { layers.splice(layers.indexOf(off), 1); back() }); layers.push(off) } }
function back() {
  if (at === 'lasso') return got ? result() : fresh(); if (at === 'work') { busy++; engine().then(m => m.drop()).then(() => hunt()).catch(() => {}); return got ? result() : reset() }
  if (at !== 'look') return; if (got.from) { const g = got; got = g.from; leave([g.ow]); return result() } left = { src, got }; src = got = null; home()          // 退回首页的那一张先留着：手一滑按到后退，不用重新等
}
// 变好了、还没按「就用它」的那一张，先放在画本里：关掉、被手机收走，回来还接得上。只留最近一张
const PARTS_ = ['few', 'full', 'shade', 'shape', 'body', 'photo'], BK = () => import('../shared/book.js'), WIP_ = [...PARTS_, 'src', 'pack'].map(k => 'wip.' + k)
// 换画风要的那一包也放着，再打开才还有那一排画风。大张的明暗记成 0–255（一张 3 MB 变成 0.7 MB）；key 是这一次开着才算数的号码，不能带过去
const thin = p => { const M = new Map(), n = p.W * p.H; return Object.fromEntries(Object.entries(p).filter(x => x[0] !== 'key').map(([k, v]) => { if (!(v instanceof Float32Array) || v.length !== n) return [k, v]; if (!M.has(v)) M.set(v, { q: Uint8Array.from(v, x => Math.round(Math.min(1, Math.max(0, x)) * 255)) }); return [k, M.get(v)] })) }
const thick = p => { const M = new Map(); return Object.fromEntries(Object.entries(p).map(([k, v]) => { if (!v?.q) return [k, v]; if (!M.has(v)) M.set(v, Float32Array.from(v.q, x => x / 255)); return [k, M.get(v)] })) }
async function hold() { const one = cur(), v = got?.v; if (!one || one.held || one.saved) return; one.held = true; try { const B = await BK(), L = []; for (const k of PARTS_) if (one[k]) L.push(['wip.' + k, await (k === 'photo' ? B.toJPG(B.fit(one[k], 1600)) : B.toPNG(one[k]))]); L.push(['wip.src', await B.toJPG(B.fit(src, 1600))]); if (one.pack) L.push(['wip.pack', thin(one.pack)]); if (cur() !== one) return; await B.bits.many(L); if (one.saved) return void B.bits.del(WIP_); await store.small.set('wip', { id: one.wid = Date.now(), at: Date.now(), v, kind: one.kind || '', lv: one.lv || '', st: one.st || '', more: !!got?.more, holes: one.holes || null, has: L.map(x => x[0].slice(4)) }); await B.bits.del(WIP_.filter(k => !L.some(x => x[0] === k))) } catch (e) { console.warn('wip', e) } }          // 前一张有、这一张没有的（画风那一包、原来的照片），不留着
// 后来又换了哪一档、哪一种画风：跟着改
const picked = one => { if (one.wid && !one.saved) store.small.get('wip').then(w => { if (w?.id === one.wid && (w.lv !== (one.lv || '') || w.st !== (one.st || ''))) store.small.set('wip', { ...w, lv: one.lv || '', st: one.st || '' }) }) }
const unhold = async () => { const w = await store.small.get('wip'); if (!w) return; await store.small.set('wip', null); (await BK()).bits.del(WIP_).catch(() => {}) }
async function held() { const w = await store.small.get('wip'); if (!w) return null; if (Date.now() - w.at > 7 * 864e5) { unhold(); return null } const B = await BK(), o = {};          // 放了一个星期没回来：那几 MB 还给手机
  for (const k of w.has) { const b = await B.bits.get('wip.' + k); if (b) o[k] = k === 'pack' ? thick(b) : await B.fromPNG(b) } if (!o.full || !o.src) return null; const { src: s, ...one } = o; return { src: s, got: { only: null, from: null, v: w.v, more: w.more, [w.v]: { ...one, kind: w.kind, lv: w.lv, st: w.st || '', holes: w.holes || undefined, wid: w.id, held: true } } } }
const reset = (msg = '') => { src = got = null; home(msg) }
export async function open(r) { const old = root; root = r; away = false; if (src && old) { r.append(...old.childNodes); deep() } else home() }          // 这一页重新摆过：正在变的、变好了还没决定的，原样搬过去
export const wake = full => { away = false; if (full && !src) home(); else deep() }
export const rest = () => { away = true; direct = false; deep() }          // 去别的地方了，或者上面盖了一页：后退键先还给人家
// 又按了一下「照片」：正在变、或者变好了还没决定的，不动它
export const again = () => { if (!src) home() }

function home(msg = '') {
  at = 'home'; deep(); const M = store.st.my.map(p => picOf('my/' + p.id)).filter(Boolean), keep = left && el('p', 'note', '刚才那张还没留下。', btn('接着看它', () => { ({ src, got } = left); left = null; result() }, 'alt')); if (keep) keep.lastChild.style.marginLeft = '10px'
  root.replaceChildren(el('h1', song('照片和截图，变成线'), '照片和截图，变成线'), mug3(), el('p', 'lead', '你的杯子、你的猫、窗外的树；喜欢的漫画、动画，截一张也行。变成线，你就照着画得出来。'), el('div', 'acts', btn(MOUSE ? '选一张照片' : '拍一张，或选一张', pick, 'main')), el('p', 'note tell', msg), keep || '', el('p', 'note tip3', '近一点，亮一点，只拍一样，最认得出来。'), el('h2', 'cups-h', '还能换画风'), cups(true), el('p', 'note', '照片和截图就在这台设备里变，别人看不到。第一次要先下载大概 11 MB。'))
  if (M.length) root.append(el('section', 'rel', el('h2', '', '照片变的'), el('div', 'row wrap', ...M.map(p => tile(p, M.map(x => x.key))))))
  import('../shared/photo.js').catch(() => {}); if (!left) held().then(h => { if (!h || left || at !== 'home') return; left = h; home(msg) }).catch(() => {})
}
// 从课里点过来的（ui/aid.js）：马上挑照片；「就用它」以后，直接一步一步画
let direct = false; export const lesson = () => { direct = true; return pick() }
async function pick() {
  engine().then(m => m.ready()).catch(e => console.warn(e))          // 主人挑照片的那几秒，先准备好；只是进来看一眼的，不下载
  const { pickPhoto, loadBitmap } = await import('../shared/photo.js'), f = await pickPhoto(); if (!f) return
  let c; try { c = await loadBitmap(f, 2400) } catch { return got ? result(NOPIC) : home(NOPIC) } start(c)
}
// 以前变过的一张，拿它原来的照片再变一次（换个画风）。x：那张图，或者照片的网址
export async function from(x) {
  const was = src && got && { src, got }; try { if (x?.wait) await x.wait(); const i = new Image(); i.src = x?.url ? x.url.p : x; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); const r = start(c, true); left = was || null; return r } catch (e) { console.warn(e); const s = '原来的照片打不开。换一张试试。'; return at === 'look' ? result(s) : src ? null : home(s) }
}
function start(c, more = false) {
  const g = c.getContext('2d'); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'          // 透明底的图（贴纸、线稿）：垫一张白纸，不然会被当成黑的
  for (const g of [got, left?.got]) if (g) leave([g.ow, g.from?.ow]); left = null; src = c; got = null; return fresh(null, more)
}

// ———— 变 ————
// 主人在别处看到的画、截的图：本来就是线，不用再描一遍，去掉纸就好。看得出来就自己换过去，猜错了主人可以换回来
function stat(c) {
  const k = 170 / Math.max(c.width, c.height), t = document.createElement('canvas'); t.width = Math.max(1, c.width * k); t.height = Math.max(1, c.height * k); const g = t.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, t.width, t.height); const d = g.getImageData(0, 0, t.width, t.height).data, n = d.length / 4, L = new Float32Array(n); let sat = 0, dye = 0
  for (let i = 0; i < n; i++) { const r = d[i * 4], q = d[i * 4 + 1], b = d[i * 4 + 2], v = Math.max(r, q, b) - Math.min(r, q, b); L[i] = r * .3 + q * .59 + b * .11; sat += v; if (v > 60 && L[i] > 80) dye++ } const s = L.slice().sort(), paper = s[n * .8 | 0]; let bg = 0, mid = 0, ink = 0; for (const v of L) v > paper * .86 ? bg++ : v > paper * .62 ? mid++ : ink++
  return { line: paper > 105 && bg / n > .56 && mid / n < .2 && ink / n > .004 && sat / n < 70, pale: paper > 90 && bg / n > .35 && dye / n < .05, dyed: dye / Math.max(1, n - bg) }          // line：白底上的线稿；pale：纸上画的，没有上颜色；dyed：不是白底的地方，几成有颜色
}
// 只去掉纸。圈过的：只留圈里的，四周空的裁掉（截图上面的时间、名字、点赞那一排就不见了）
async function inkOnly(c, only = null) {
  const { inkFromImage } = await import('../shared/ink.js'), { tint, INK } = await import('./paint.js'), r = tint(inkFromImage(c, { maxSide: only ? 1600 : 1000 }).canvas, INK); if (!only) return r
  const W = r.width, H = r.height, o = document.createElement('canvas'); o.width = W; o.height = H; const g = o.getContext('2d', { willReadFrequently: true }); g.beginPath(); only.forEach(([x, y], i) => i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H)); g.clip(); g.drawImage(r, 0, 0)
  const d = g.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } if (x1 <= x0 || y1 <= y0) return null
  const m = Math.round(Math.max(x1 - x0, y1 - y0) * .03), k = document.createElement('canvas'); k.width = x1 - x0 + 2 * m; k.height = y1 - y0 + 2 * m; k.getContext('2d').drawImage(o, m - x0, m - y0); return k
}
// 圈里的那一块，四四方方裁出来；ring：那一圈在这一块里的位置。圈外面的先不涂掉，取好线再拿掉，圈的那一道边才不会变成线
function cut(P) {
  if (!P) return { pic: src, ring: null }; const c = src, xs = P.map(p => p[0]), ys = P.map(p => p[1]), g = .02, x0 = Math.round(Math.max(0, Math.min(...xs) - g) * c.width), y0 = Math.round(Math.max(0, Math.min(...ys) - g) * c.height), w = Math.max(8, Math.round(Math.min(1, Math.max(...xs) + g) * c.width) - x0), h = Math.max(8, Math.round(Math.min(1, Math.max(...ys) + g) * c.height) - y0), o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(c, -x0, -y0); return { pic: o, ring: P.map(([x, y]) => [(x * c.width - x0) / w, (y * c.height - y0) / h]) }
}
// 正在变的那一页：先看到照片，线长出来。按「不变了」或者后退，回到刚才那一张；没有就回首页
function doing() {
  const me = ++busy, acts = el('div', 'acts', btn('算了', back, 'q')), box = el('div', 'live'), note = el('p', 'note tell', '正在看它有哪些线。'), p = src, J = { near: null, get on() { return me === busy } }; if (tracing) engine().then(m => m.drop()).catch(() => {}); at = 'work'; p.className = 'photo'; p.style.opacity = ''; box.append(p); root.replaceChildren(el('h1', '', '把照片变成线'), box, note, acts); if (!away) scrollTo(0, 0); deep()
  const slow = setTimeout(() => { if (J.on) engine().then(m => { if (J.on) note.textContent = m.hot ? '这张线多一点，再等一下。' : '第一次要准备一下，会久一点。以后就快了。' }).catch(() => {}) }, 7000)
  // 主角小的时候，照片也跟着凑近，线才对得上
  // 线还没来，先绕着要画的那一样圈一圈：圈错了，现在就能说。圈的是谁，不是照着边描（photo/ring.js）。线快到了就不圈
  let soon = 0; J.who = (P, f) => { soon = setTimeout(() => { if (!J.on || J.near || !p.isConnected || box.children.length > 1) return; clearTimeout(slow); ringRound(box, p, P, f, () => J.on); note.textContent = '画的是它。线还要等一下。'; acts.prepend(btn('不是它', () => { busy++; engine().then(m => m.drop()).then(() => hunt()).catch(() => {}); circle() })) }, 500) }
  J.put = (k, c, f) => { if (k === 'who') return J.on && J.who(c, f); clearTimeout(soon); acts.replaceChildren(acts.lastChild); if (!J.on || !c) return; c.classList.add('grow'); if (f && !J.near && (f[2] - f[0] < .97 || f[3] - f[1] < .97)) { const n = J.near = document.createElement('canvas'); n.width = (f[2] - f[0]) * src.width; n.height = (f[3] - f[1]) * src.height; n.getContext('2d').drawImage(src, -f[0] * src.width, -f[1] * src.height); n.className = 'photo' } const q = J.near || p; q.classList.add('fade'); box.replaceChildren(q, c); note.textContent = k === 'few' ? '先出来几笔。' : k === 'full' ? '再细一点。' : '' }
  J.end = () => { clearTimeout(slow); clearTimeout(soon) }; return J
}
// 蓝线从最高的那一点出发，照手的快慢绕一圈，停住。外面一圈白边，照片深浅都看得见
function ringRound(box, p, P, f, on) {
  const W = p.width, H = p.height, k = W / (p.clientWidth || 300), NS = 'http://www.w3.org/2000/svg', mk = (t, a) => { const e = document.createElementNS(NS, t); for (const x in a) e.setAttribute(x, a[x]); return e }, Q = []; for (let i = 0; i < P.length; i += 2) Q.push([(f[0] + P[i] * (f[2] - f[0])), (f[1] + P[i + 1] * (f[3] - f[1]))])
  const d = 'M' + Q.map(([x, y]) => (x * W).toFixed(1) + ' ' + (y * H).toFixed(1)).join('L'), s = mk('svg', { viewBox: `0 0 ${W} ${H}`, class: 'goround', 'aria-hidden': 'true', style: `width:${p.clientWidth}px;height:${p.clientHeight}px` }), L = [[6.5, '#fff'], [3.2, '#2447c4']].map(([w, c]) => mk('path', { d, fill: 'none', stroke: c, 'stroke-width': w * k, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })), dot = mk('circle', { r: 8 * k, fill: '#2447c4', stroke: '#fff', 'stroke-width': 1.6 * k }); s.append(...L, dot); box.append(s); new ResizeObserver(() => { s.style.width = p.clientWidth + 'px'; s.style.height = p.clientHeight + 'px' }).observe(p)
  const all = L[0].getTotalLength(), to = l => { for (const e of L) { e.style.strokeDasharray = `${all} ${all}`; e.style.strokeDashoffset = all - l } const q = L[1].getPointAtLength(l); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y) }; if (CALM) { dot.remove(); return to(all) } to(0)
  import('./ahead.js').then(({ pace }) => { const go = pace(Q, W, H); let t0 = 0; const f = t => { if (!s.isConnected || !on()) return; t0 ||= t; const u = Math.min(1, (t - t0) / 1700), v = .2 * u + .8 * u * u * (3 - 2 * u); to(all * go(v)); dot.setAttribute('r', 8 * k * Math.min(1, (1 - u) / .12)); if (u < 1) requestAnimationFrame(f); else dot.remove() }; requestAnimationFrame(f) })
}
// 变一次：f 做完了，返回新的 got；中间主人不要了就算了；没变成，照实说，刚才那一张还在
async function make(f, bad = '没变成。再按一次试试。') {
  const J = doing(); try { const g = await f(J); if (!J.on) return; got = g; result(); if (got.v === 'ow' && !got.ow.body && !got.ow.many) hunt(got.ow) } catch (e) { if (!J.on || e?.message === 'dropped') return; console.warn(e); const s = noNet(e) ? NONET : bad; got ? result(s) : reset(s) } finally { J.end() }
}
// 选了新的一张，或者圈了一样：是画，就用它自己的线（一两秒）；不是，才请小网络来描
const fresh = (only = null, more = false) => make(async J => {
  const was = got, g = { only, from: only ? was?.from || was : null, more, v: 'ow' }, how = !only || !was ? '' : was.v === 'ow' ? was.ow.kind : was.forced ? 'photo' : ''; if (how !== 'photo') g.ow = await ownLines(only, how); if (!g.ow && J.on) { g.v = 'tr'; g.forced = how === 'photo'; g.tr = await trace(J, only) } if (J.on && only && was?.from) leave([was.ow]); return g
}, '这张没变成。换一张试试。')
// 换着看：画里自己的线 ↔ 重新描的。做过的都还在，换回去就是刚才那一张
const swap = v => { if (got[v]) { got.v = v; return result() } const g = got; return make(async J => { if (v === 'tr') { g.tr = await trace(J, g.only); if (J.on) g.forced = true } else { const o = await ownLines(g.only, '', true); if (!o) throw new Error('none'); g.ow = o; g.asked = true } if (J.on) g.v = v; return g }) }
// 旁边的也要 / 只要主角：两种都做过的话，也是直接换
const wide = () => { const g = got, w = !g.whole, put = t => { g.both = g.whole ? [t, g.tr] : [g.tr, t]; g.tr = t; g.whole = w; return g }, old = g.both?.[w ? 1 : 0]; if (old) { put(old); return result() } return make(async J => { const t = await trace(J, g.only, w); return J.on ? put(t) : g }) }
let tracing = 0
async function trace(J, only, whole = false) { tracing++; try { const m = await engine(), r = await m.linesOf(src, { on: J.put, only, whole }); return { few: r.few, full: r.full, shade: r.shade, shape: r.shape, body: r.body, pack: r.pack, photo: J.near || src } } finally { tracing--; hunt() } }
// 画里自己的线：彩色的画、漫画页直接取；黑白线稿去掉纸就好。不是画就返回 null。how：已经知道是哪一种（圈了一样的时候）；sure：主人说它就是画
async function ownLines(only, how = '', sure = false) {
  const { pic, ring } = cut(only), s = stat(pic); if (how === 'ink' && s.dyed > .15) how = ''; const ink = how ? how === 'ink' : s.line, m = await engine(), pull = async o => { const r = await m.ownOf(pic, { ring, ...o }).catch(e => (console.warn(e), {})); return r.kind ? { ...r, shape: await rimOf(r.body, r.full), photo: pic, hunt: { pic, ring } } : null }
  // 白底上的彩色人物也像线稿：有颜色的先看看是不是有描线的画，不是才去掉纸（圆珠笔画的）
  if (how !== 'ink') { const o = await pull({ as: how, inked: ink && s.dyed < .1 }) || (sure && !ink && !s.pale ? await pull({ as: 'art' }) : null); if (o) return o } if (!ink && !sure) return null
  const full = await inkOnly(src, only); if (!full) return null; const r = await m.sketchOf(full).catch(e => (console.warn(e), {})), w = document.createElement('canvas'); w.width = full.width; w.height = full.height; const g = w.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w.width, w.height); g.drawImage(full, 0, 0); return { kind: 'ink', full, few: r.few, body: r.body, shape: await rimOf(r.body, full), photo: null, hunt: { pic: w, ring: null } }
}
// 外形画出来的样子：和存好以后看到的一样
async function rimOf(body, { width, height }) { if (!body) return null; const { contour, INK } = await import('./paint.js'), k = 800 / Math.max(width, height), c = document.createElement('canvas'); c.width = width * k; c.height = height * k; contour(c.getContext('2d'), { body, w: c.width, h: c.height }, { x: 0, y: 0, w: c.width, h: c.height }, INK, 3.2); return c }

// ———— 后面慢慢找外形 ————
// 线已经有了，外形还没有（背景花花的；整页漫画好几格，没有主角，不找）：让小网络在后面找，找到了再补上，涂成黑影、装花纹这些才用得上。要描新的一张，它就让路，等空下来再接着；没存就放下的那几张，不找了
let prey = [], out = null
async function hunt(one) {
  if (one && !prey.includes(one)) prey.push(one); if (out || tracing) return
  while (!tracing && (out = prey[0])) { let b = null; try { b = await (await engine()).bodyOf(out.hunt.pic, out.hunt) } catch (e) { if (e.message === 'dropped') continue; console.warn('body', e.message) } const o = out; prey = prey.filter(x => x !== o); if (!b || holds(b, o.full) < .5) continue
    o.body = b = holed(o, b); o.shape = await rimOf(b, o.full); if (o.saved) store.morePic(o.saved, { b }).catch(e => console.warn(e)); else if (at === 'look' && cur() === o) o.more?.() } out = null          // 正在圈的时候只记下来，不换页
}
// 找到的外形里面，装了这张画几成的墨
function holds(b, f) { const W = 160, H = Math.max(1, Math.round(W * f.height / f.width)), read = x => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(x, 0, 0, W, H); return g.getImageData(0, 0, W, H).data }, B = read(b), F = read(f); let all = 0, on = 0; for (let i = 3; i < F.length; i += 4) { all += F[i]; if (B[i] > 100) on += F[i] } return on / Math.max(1, all) }
const leave = L => { const gone = L.filter(o => o && !o.saved); prey = prey.filter(o => !gone.includes(o)); if (gone.includes(out)) engine().then(m => m.drop()).catch(() => {}) }

// 擦掉的那几块（字幕、话泡里的字）：每一档、每一种画风都一起擦；记着，后来才做好的也要擦
const hole = (c, P) => { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'destination-out'; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x * o.width, y * o.height) : g.moveTo(x * o.width, y * o.height)); g.closePath(); g.fill(); return o }, holed = (one, c) => (one.holes || []).reduce(hole, c)
function erase(one, P) { const was = {}; for (const k of ['few', 'full', 'shade', 'shape', 'body']) if (one[k]) { was[k] = one[k]; one[k] = hole(one[k], P) } was.sty = one.sty; if (one.sty) one.sty = Object.fromEntries(Object.entries(one.sty).map(([k, c]) => [k, c && hole(c, P)])); was.holes = one.holes; one.holes = [...(one.holes || []), P]; one.held = false; one.undo = () => { Object.assign(one, was); one.undo = null; one.held = false; result() } }

// ———— 像这样？ ————
const small = c => { const o = document.createElement('canvas'), k = 150 / Math.max(c.width, c.height); o.width = Math.max(1, c.width * k); o.height = Math.max(1, c.height * k); const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height); g.drawImage(c, 0, 0, o.width, o.height); return o }
const styleOf = o => o.lv === 'full' && o.st && o.sty?.[o.st] ? o.st : ''          // 看到的、圈着的、存下来的，都只问这一句
function result(say = '') {
  at = 'look'; const one = cur(), box = el('div', 'live'), chips = el('div', 'chips lv'), row = one.pack ? el('div', 'styles') : '', msg = el('p', 'note tell', say); if (!one[one.lv]) one.lv = got.v === 'tr' && !got.more && one.few && (one.body || one.shape) ? 'few' : 'full'
  // 有画风那一排的时候，图让一点位置：小手机上「就用它」也要整个看得见
  setTimeout(hold, 300); const show = () => { const st = styleOf(one), c = st ? one.sty[st] : one[one.lv], mark = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) }; box.replaceChildren(c); c.className = 'grow'; c.style.maxHeight = row ? 'max(36dvh, min(54dvh, 100dvh - 350px))' : ''; for (const b of chips.children) mark(b, b.dataset.k === one.lv); if (row) for (const b of row.children) mark(b, one.lv === 'full' && b.dataset.s === st); picked(one) }
  const deeps = () => chips.replaceChildren(...LV.filter(([k]) => one[k]).map(([k, n]) => { const b = btn(n, () => { one.lv = k; one.st = ''; show() }); b.dataset.k = k; const on = k === one.lv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); return b })); deeps(); one.more = deeps
  if (row) styles(one, row, show)
  const use = btn('就用它', async () => {
    use.disabled = true; use.textContent = '正在存'; msg.textContent = ''; const g = got, st = styleOf(one), had = one.body, n = LV.findIndex(([k]) => k === one.lv); let p; try { p = await store.addPic({ full: st ? one.sty[st] : one.full, few: one.few, shade: st ? null : one.shade, body: had, st, lv: n }, '', one.photo); one.saved = p.id; if (!had && one.body) await store.morePic(p.id, { b: one.body }).catch(e => console.warn(e))          // 正在存的时候外形刚好找到了
    } catch (e) { console.warn(e); use.disabled = false; use.textContent = '就用它'; msg.textContent = /quota/i.test(e?.name + e?.message) ? '满了，没存上。腾一点地方再按。' : '没存上，再按一次。'; return }
    unhold(); stale('mine', 'look'); leave([g.ow, g.from?.ow]); if (got !== g) { if (left?.got === g) { left = null; if (at === 'home') home() } return }          // 正在存的时候按了后退：已经存好了，不用再问，也不把他拉回来
    const on = direct && (await import('./verbs.js')).waysFor(p).some(x => x.w.id === 'steps'); reset(); if (on) return (await import('./app.js')).start(p, 'steps', n); (await import('./pic.js')).openPic(p.key, { lv: n, way: 'copy' }) }, 'main')
  const more_ = got.v === 'tr' && (one.body || got.whole) ? btn(got.whole ? '只要主角' : got.only ? '圈里的都要' : '旁边的也要', wide) : '', alts = got.v === 'tr' ? [ btn(got.ow && !got.asked ? '换回刚才那张' : '它本来就是一张画，不用描', () => swap('ow'), 'alt')] : [btn(one.kind === 'ink' ? '它是照片，重新描一遍' : '不像？重新描一遍', () => swap('tr'), 'alt')]
  // 窄的屏幕：按住，看原来的照片；宽的屏幕：左边原来的照片，右边变出来的线，对着看
  const peek = innerWidth >= 900 ? '' : btn('按住，看原来的照片', null, 'alt'); if (peek) { const on = e => { e.preventDefault?.(); peek.setPointerCapture?.(e.pointerId); src.className = 'photo over'; src.style.opacity = 1; box.append(src) }, off = () => { if (src.parentNode === box) src.remove(); src.className = 'photo' }; peek.onpointerdown = on; peek.onpointerup = peek.onpointercancel = peek.onblur = off; peek.oncontextmenu = e => e.preventDefault(); peek.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.stopPropagation(); on(e) } }; peek.onkeyup = off }
  if (!say && !got.only && !got.from) msg.textContent = src.height > src.width * 1.75 ? '手机截的图？按「只要其中一样」，把画圈出来就好。' : got.v === 'tr' ? one.body && !got.whole ? '不太像？想要整张，按「旁边的也要」；只想要一样，按「只要其中一样」，把它圈出来。' : '不太像？近一点再拍一张，或者按「只要其中一样」，把它圈出来。' : ''
  const side = innerWidth >= 900 ? el('div', 'orig', src) : ''; if (side) { src.className = 'photo'; src.style.opacity = 1 }
  root.replaceChildren(el('div', side ? 'pv' : '', side, el('div', 'pv-in', el('h1', '', got.more && row ? '换哪一种画风？' : '像这样？'), box, chips, row, el('div', 'acts', use, btn('只要其中一样', () => circle()), more_, btn('换张照片', pick, 'q')), msg, el('div', 'alts', peek, ...alts, btn('擦掉一块', () => circle(true), 'alt'), one.undo ? btn('刚才擦掉的，放回来', () => one.undo(), 'alt') : '', got.from ? btn('不圈了，要整张', back, 'alt') : '')))); show(); deep()
}
// 同一张，几种画风：一张一张在后面做，做好一张亮一张。做过的记着
function styles(one, row, show) {
  const my = one.turn = {}, add = (id, n, c) => { const b = btn('', () => { one.lv = 'full'; one.st = id; show() }, 'sty'); b.dataset.s = id; b.append(c ? small(c) : el('i'), el('span', '', n)); row.append(b); return b }; one.sty ||= {}; add('', window.EN ? 'Plain lines' : '原来的', one.full)
  engine().then(async ({ STYLES, styled }) => { for (const s of STYLES) { if (one.turn !== my || cur() !== one) return; let c = one.sty[s.id]; const b = add(s.id, s.n, c); if (c) { show2(b, s.id, one); continue } b.disabled = true; c = await styled(s.id, one.pack); if (!c) { b.remove(); continue } c = holed(one, c); one.sty[s.id] = c; b.querySelector('i').replaceWith(small(c)); b.disabled = false; b.setAttribute('aria-pressed', false); if (one.st === s.id && one.turn === my && cur() === one) show() } }).catch(e => console.warn(e)).then(() => { if (row.children.length < 2) row.remove() })          // 一种都做不出来：不要留一排空的
}
const show2 = (b, id, one) => { const on = styleOf(one) === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) }

// ———— 圈出来：用手指（鼠标）绕着那一样画一圈，圈外面的都不要 ————
function circle(off = false) {          // off：圈住不要的（字幕、话泡里的字），从变好的线里擦掉
  const one = cur(), base = off ? one[one.lv === 'shape' ? 'full' : one.lv] && (styleOf(one) ? one.sty[styleOf(one)] : one[one.lv === 'shape' ? 'full' : one.lv]) : src
  at = 'lasso'; const box = el('div', 'live lasso'), c = document.createElement('canvas'), k = Math.min(1, 1000 / Math.max(base.width, base.height)), note = el('p', 'note tell'); c.width = base.width * k; c.height = base.height * k; const g = c.getContext('2d'); let P = [], on = false
  const paint = done => { g.globalAlpha = 1; if (off) { g.fillStyle = '#f4f6f3'; g.fillRect(0, 0, c.width, c.height) } g.drawImage(base, 0, 0, c.width, c.height); if (P.length > 1) { g.lineWidth = c.width / 110; g.strokeStyle = '#fff'; g.lineJoin = g.lineCap = 'round'; const path = new Path2D(); P.forEach(([x, y], i) => i ? path.lineTo(x * c.width, y * c.height) : path.moveTo(x * c.width, y * c.height)); if (done) path.closePath(); if (done) { g.save(); const out = new Path2D(path); if (!off) out.rect(0, 0, c.width, c.height); g.fillStyle = 'rgba(244,246,243,.72)'; g.fill(out, 'evenodd'); g.restore() } g.stroke(path); g.lineWidth /= 2; g.strokeStyle = '#2447c4'; g.stroke(path) } }
  const at_ = e => { const r = c.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))] }
  c.style.touchAction = 'none'; c.onpointerdown = e => { e.preventDefault(); c.setPointerCapture(e.pointerId); P = [at_(e)]; on = true; note.textContent = '' }; c.onpointermove = e => { if (!on) return; const q = at_(e), l = P[P.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > .006) { P.push(q); paint() } }
  c.onpointerup = c.onpointercancel = () => { if (!on) return; on = false; const xs = P.map(p => p[0]), ys = P.map(p => p[1]), big = Math.max(...xs) - Math.min(...xs) > .06 && Math.max(...ys) - Math.min(...ys) > .06; if (P.length < 8 || !(big || off && P.length > 9)) { if (P.length > 2) note.textContent = big ? '再圈一次，慢一点。' : '太小了，圈大一点。'; P = [] } paint(true) }
  // 还没圈就按：告诉他先做什么，不要让按钮装死
  const ok = btn('就要圈里的', () => { if (!P.length || on) { note.textContent = MOUSE ? '先按住鼠标，绕着它画一圈。' : '先用手指，绕着它画一圈。'; return } if (off) { erase(one, P); return result() } fresh(P) }, 'main'); if (off) ok.textContent = '擦掉圈里的'; const lens = el('div', 'lens', c); box.append(lens); import('./paper.js').then(m => m.paperZoom(lens, c, { drop() { on = false; P = []; paint() }, byPen: false })).catch(() => {})          // 两指可以放大：长截图里的人只有指头那么大
  root.replaceChildren(el('h1', '', off ? '擦掉一块' : '圈出来'), el('p', 'lead', off ? (MOUSE ? '按住鼠标，绕着不要的那一块画一圈，像字幕、话泡里的字。' : '用手指，绕着不要的那一块画一圈，像字幕、话泡里的字。') : MOUSE ? '按住鼠标，绕着你要的那一样画一圈。' : '用手指，绕着你要的那一样画一圈。'), box, el('div', 'acts', ok, btn(off ? '不擦了' : '不圈了', () => got ? result() : fresh(), 'q')), note); paint(); deep()
}
