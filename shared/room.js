// 房间和线之间，只有这一扇门。每种玩法（房间）只认识这个文件，不认识线，也不认识别的房间。
// 网址：<房间>/index.html?h=1&i=哪一个&s=哪一步玩法&st=从哪个状态来&own=用主人自己的哪一张&how=finger&re=补拍哪一张
//   有 h   = 从那条线来的：直接开始画，画好了交回去
//   有 h 没有 i = 主人想自己挑：照样品那样，先让他挑
//   有 re  = 早就画在本子里了，现在补拍：直接到“拍下来”那一步，keep() 会换掉原来那一条
import { put, get, all, list, uid, full, meta, toPNG, toJPG, fromPNG, fit } from './book.js'
import { keyOf, read, write, drop } from './draft.js'
import { depth } from './back.js'
const Q = new URLSearchParams(location.search)
export const hosted = Q.has('h'), item = Q.get('i') || '', step = Q.get('s') || '', state = Q.get('st') || '', ownId = Q.get('own') || '', redo = Q.get('re') || '', byFinger = Q.get('how') === 'finger'
const WALL = new URL('../index.html', import.meta.url).href, ROAD = new URL('../road.html', import.meta.url).href, S = sessionStorage, ROOM = location.pathname.split('/').at(-2) || ''
// 六个房间，一样的事用一样的说法。MOUSE：坐在电脑前，用鼠标
export const MOUSE = matchMedia('(hover: hover) and (pointer: fine)').matches, PAD = !MOUSE && Math.min(innerWidth, innerHeight) >= 600
export const SAY = MOUSE
  ? { byHand: '用鼠标画', paper: '用纸笔画', shoot: '选一张照片', shootHow: '先用手机拍，再传到电脑上选。', reshoot: '换一张照片', shootLater: '还是放张照片', badPhoto: '这张打不开。iPhone 的照片要先存成 JPG。', screen: '屏幕', close: '回去' }
  : { byHand: '用手指画', paper: '用纸笔画', shoot: '拍下来', shootHow: '', reshoot: '再拍一张', shootLater: '还是拍一张', badPhoto: '这张照片打不开，换一张。', screen: PAD ? '平板' : '手机', close: '回去' }
export const unsaved = e => full(e) ? '满了，没存上。腾一点地方再按。' : '没存上，再按一次。'          // 没存上的时候说的话：keep / amend 抛出来的错交给它
// 键盘：Esc 只收起盖在上面的那一页，没有就什么都不做；Ctrl+Z 就是「退一笔」。close、undo 做了事就返回 true
export const keys = ({ close, undo } = {}) => addEventListener('keydown', e => { if (e.key === 'Escape' ? close?.() : (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && undo?.()) e.preventDefault() })
const ss = { get(k) { try { return S.getItem(k) } catch { return null } }, set(k, v) { try { v == null ? S.removeItem(k) : S.setItem(k, v) } catch {} } }
// 从图墙来的（第二版的首页），不是从那条长线来的：房间里两句话换一个说法，回去的也是图墙
if (hosted && ss.get('ddx-home') === 'wall') {
  const M = [[/回到那条线/g, '回去'], [/放到那条线上/g, '留下来']], fix = t => M.reduce((s, [a, b]) => s.replace(a, b), t), one = n => { if (n.nodeType === 3) { const v = fix(n.data); if (v !== n.data) n.data = v } else if (n.nodeType === 1 && !/SCRIPT|STYLE/.test(n.tagName)) { const a = n.getAttribute('aria-label'); if (a && fix(a) !== a) n.setAttribute('aria-label', fix(a)); n.childNodes.forEach(one) } }
  new MutationObserver(L => { for (const m of L) m.type === 'characterData' ? one(m.target) : m.addedNodes.forEach(one) }).observe(document.documentElement, { childList: true, subtree: true, characterData: true }); one(document.documentElement)
}
const png = async (c, m) => c ? await toPNG(fit(c, m)) : null, jpg = async c => c ? await toJPG(fit(c, 1600)) : null

// 画好了：先存，再演动画。返回这张画的 id。存不上会抛错：留在这一屏，画不要收走，说「没存上，再按一次。」
//   how   'photo' | 'finger' | 'none'（画在本子里了，不想拍：一样算画完，ink 给 null）
//   ink   canvas，透明底，只有主人的笔迹（原样，不要再裁进画里）
//   thing canvas，透明底，它站在线上的样子：老画的部分是黑的，主人的是他自己的墨色
//   self  canvas，剪下来能到处走的那一个（没有就 null）：以后会坐到杯子上、走进别的老画
//   inkAt / oldAt  {x,y,w,h}，0–1，主人的墨 / 老画那位（= items.js 里 stand 那张图）在 thing 里的位置
//   foot  0–1，thing 里脚踩线的高度（1 = 最底下）；shape 'thing' | 'card'；say 画完那句话
//   extra.tall  主人画的那个，是旁边老画那位的几倍高（没有 oldAt 的时候，线要靠它知道画多大）
let pending = null, turned = false
export function keep(o) { const p = save(o); pending = p; p.catch(() => {}).then(() => { if (pending === p) pending = null }); return p }
async function save({ way, item: i = item, step: s = step, how = 'photo', ink = null, thing = null, self = null, inkAt = null, oldAt = null, foot = 1, shape = 'thing', say = '', photo = null, extra = {} }) {
  const T = thing && fit(thing, 1000), was = redo ? await get(redo).catch(() => null) : null, last = was ? null : (await list().catch(() => [])).pop()
  const w = { id: was?.id || uid(), v: 1, upd: Date.now(), at: was?.at || Math.max(Date.now(), (last?.at || 0) + 1), way, item: i, step: s, state: state || was?.state || '', how, shape, ink: await png(ink, 1400), thing: T && await toPNG(T), size: T ? [T.width, T.height] : null, self: await png(self, 900), inkAt, oldAt, foot, say, own: ownId || was?.own || null, photo: await jpg(photo).catch(() => null), extra }
  try { await put(w) } catch (e) { if (!w.photo) throw e; await put({ ...w, photo: null }) }                 // 满了：先保住画，照片不要了
  meta.set('open', null).catch(() => {})          // 存好了：那条线下次不用再问「上次这位，画在本子里了吗？」
  ss.set('ddx-new', w.id); ss.set('ddx-went', way + '/' + i); ss.set('ddx-own', w.own); turned = !!extra?.flip; ss.set('ddx-saved', JSON.stringify({ u: location.search, id: w.id })); draft.clear(); return w.id
}
// 存过以后又改了（重拍、挪了位置）。ink thing self photo 可以直接给 canvas
export async function amend(id, o) {
  let w = await get(id); if (!w) { if (!o.ink) return; w = { id, v: 1, at: Date.now(), way: ROOM, item, step, state, how: 'photo', shape: 'thing', own: ownId || null, foot: 1, say: '', extra: {} } }       // 那一张在别的窗口里被拿掉了：这次新拍的，当成新的一张，不能假装存好了
  const n = { ...o }; for (const [k, m] of [['ink', 1400], ['thing', 1000], ['self', 900]]) if (n[k] instanceof HTMLCanvasElement) { const c = fit(n[k], m); if (k === 'thing') n.size = [c.width, c.height]; n[k] = await toPNG(c) } if (n.photo instanceof HTMLCanvasElement) n.photo = await jpg(n.photo); await put({ ...w, ...n, upd: Date.now() })
}
export const ownWork = async () => ownId ? get(ownId) : null                                            // 主人自己的那一张：{self, thing, ink…}，用 fromPNG 变成 canvas
// 这一页刚才已经存过一次（存完以后被重新打开）：给出那张的 id。房间开始时先问一下，有就直接 leave(它)
export const savedHere = () => { try { const d = JSON.parse(ss.get('ddx-saved')); return d && d.u === location.search ? d.id : '' } catch { return '' } }
// 回到那条线。画了就带着 id；没画就什么都不带。正在存的话，等它存完再走，带着它走。
// box：老画那位现在在屏幕上哪里 {x,y,w,h}（像素），那条线会从这里接着演，他就不会跳一下。可以多带 turn 歪多少、flip 翻没翻面、mine 主人画的那个在哪里
export async function leave(id, box = null) {
  if (!id && pending) id = await Promise.race([pending.catch(() => null), new Promise(r => setTimeout(r, 8000))]) || ''
  if (id) { ss.set('ddx-new', id); ss.set('ddx-box', box && box.w > 0 ? JSON.stringify({ flip: turned, ...box, W: innerWidth, H: innerHeight }) : null) } ss.set('ddx-saved', null)
  const HOME = ss.get('ddx-from') && ss.get('ddx-home') !== 'wall' ? ROAD : WALL          // 从那条长线来的，回那条长线；别的都回图墙
  if (ss.get('ddx-from') && history.length > 1) { ss.set('ddx-from', null); history.go(-1 - depth()); setTimeout(() => { location.replace(HOME) }, 700) } else location.replace(HOME)
}
// 画到一半的（笔画、走到哪一步）：每一位各记各的，见 draft.js。手指画过的 rec / ink / pen 会留一个月
const KEY = keyOf(ROOM, item || (step && '~' + step), ownId, redo)
export const draft = { set(v) { return write(KEY, v) }, get() { return read(KEY) }, clear() { drop(KEY) } }
// 记一下：现在坐在桌前的是哪一位。没点「画好了」就合上本子的，下次打开才问得对人。
// 进房间的时候自己会记；在房间里换了人（换一位、自己挑的），再叫一次 sit(清单里的 id)；点了「画好了」，叫 sit(id, true)
export const sit = (id = item, done = false) => { if (hosted && !redo && id) meta.set('open', { key: ROOM + '/' + id, own: ownId, st: state, at: Date.now(), done }).catch(() => {}) }
if (item && !savedHere()) sit()
export const night = () => { const h = new Date().getHours(); return h >= 22 || h < 5 }
if (hosted && night()) { document.documentElement.classList.add('night'); const s = document.createElement('style'); s.textContent = 'html::after{content:"";position:fixed;inset:0;background:rgba(58,36,10,.3);pointer-events:none;z-index:2147483000}'; document.head.append(s) }    // 夜里，屏幕别太亮
export { get, all, list, fromPNG, toPNG, toJPG, fit }
