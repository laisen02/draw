// 学画的时候，台上摆什么：几张真的图（可以把线画上去）、放大的几小块、可以转的蛋头、一份「配方」、一张示意图。
//   ref：{ t:'pics', L:[图编号…], m?:画到第几样线, hide?:能盖起来 } { t:'how', id:'meye', L?:[图编号…] } { t:'egg', a, p, face } { t:'mix', of:['meye','mhair','expr'] } { t:'plan', id } { t:'doll', … }
import { picOf, signOf } from '../pics/index.js'
import { HOW } from '../pics/how.js'
import { look, sharper, fit, at_level, PEN, SOFT } from './paint.js'
import { MEASURE } from '../learn/measure.js'
import { head, body } from './guide.js'
import { hash, rnd } from './kit.js'
export const measured = k => MEASURE[k] || null
// 台上要的图先拿好
export async function load(ref, n = 0) {
  if (ref.t === 'pics') { const k = ref.L[n % ref.L.length], p = picOf(k), I = p && await look(p, 'big'); return I && { I, k, p, m: measured(k) } }
  if (ref.t === 'how') { const h = HOW.find(h => h.id === ref.id), L = (ref.L || h.items.map((_, i) => i)).map(i => typeof i === 'string' ? h.items.find(x => x.k === i) : h.items[i]).filter(Boolean); return { L: (await Promise.all(L.map(async i => { const I = await look(picOf(i.k), 'big'); if (I && i.w < .45) await sharper(I); return I && { ...i, I } }))).filter(Boolean) } }
  if (ref.t === 'mine') { const { bit, fromPNG } = await import('./store.js'), b = await bit(ref.w, 'ink') || await bit(ref.w, 'thing'), c = b && await fromPNG(b); return c ? { mine: c } : null }          // 自己画过的那一张
  if (ref.t === 'egg') return egg()
  if (ref.t === 'fig') { const { FIG } = await import('../learn/fig.js'), f = FIG[ref.id], n = ref.f || 1; if (!f) return null; const im = new Image(); im.src = new URL(`../${window.enfig?.has(ref.id + '.' + n) ? 'en' : 'learn'}/fig/${ref.id}.${n}.webp`, import.meta.url).href; await im.decode().catch(() => {}); return im.naturalWidth ? { im, f, n } : null }          // 示意图
  if (ref.t === 'doll') { const M = await import('./doll.js'), s = ref.s || M.any((ref.seed || '') + (ref.day ?? Math.floor(Date.now() / 864e5)) + '/' + n, ref.any || {}), B = await M.build(s).catch(e => (console.warn(e), null)); return B ? { B, M, s } : { ...await egg(), alt: { t: 'egg', face: true, a: s.yaw || 0, p: s.pitch || 0 } } }          // 日漫小人：指定的一个，或者今天随便一个
  if (ref.t === 'mix') { const L = recipe(ref.of, n, ref.day); return { L: (await Promise.all(L.map(async i => { const I = await look(picOf(i.k), 'big'); if (I) await sharper(I); return I && { ...i, I } }))).filter(Boolean) } }
  return {}
}

const egg = async () => { const [E, G] = await Promise.all([import('../doll/egg.js'), import('../doll/guide.js')]); return { egg: new E.Egg({ size: 800 }), K: G } }          // 蛋头不用显卡；小人画不出来（旧手机、省电的浏览器）就换它：同一个角度
// 配方：每样挑一块（眼睛、头发、心情……），天天不一样。n 换一份。那一块写着 r 的，配方里用大一点的框：看得到整个头
const LABEL = { meye: '眼睛', mhair: '头发', expr: '心情', mhand: '手', cloth: '衣服', pose: '动作', manpu: '小记号', chibi: '身子', face: '脸' }
export function recipe(of, n = 0, day = Math.floor(Date.now() / 864e5)) { const r = rnd(hash(of.join() + day * 31 + n * 7919)); return of.map(id => { const h = HOW.find(h => h.id === id), i = h.items[r() * h.items.length | 0]; return { ...i, ...(i.r ? { x: i.r[0], y: i.r[1], w: i.r[2], h: i.r[3] } : {}), part: LABEL[id] || h.n } }) }
const crop = (g, i, x, y, w, h) => { const W0 = i.I.ink.naturalWidth || i.I.ink.width, H0 = i.I.ink.naturalHeight || i.I.ink.height, s = Math.max(w / (i.w * W0), h / (i.h * H0)), sw = w / s, sh = h / s, sx = Math.max(0, Math.min(W0 - sw, i.x * W0 + (i.w * W0 - sw) / 2)), sy = Math.max(0, Math.min(H0 - sh, i.y * H0 + (i.h * H0 - sh) / 2)); g.imageSmoothingQuality = 'high'; g.drawImage(i.I.ink, sx, sy, sw, sh, x, y, w, h); g.strokeStyle = PEN; g.globalAlpha = .25; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); g.globalAlpha = 1 }
// S：{ lines 线画上去没有, hid 盖着没有, n 画到第几样线, a p 蛋头朝哪边 }。返回图放在哪里
export function draw(g, W, H, ref, D, S = {}) {
  if (D?.alt) ref = D.alt; if (!D || ref.t === 'none') return null; if (ref.t === 'egg') { const z = Math.min(W, H) * .98, x = (W - z) / 2, y = (H - z) / 2; if (S.hid) { g.fillStyle = '#e9edf5'; g.fillRect(x + z * .16, y + z * .1, z * .68, z * .8); return { x, y, w: z, h: z } } D.egg.set(S.a ?? ref.a ?? .5, S.p ?? ref.p ?? 0); const L = D.egg.steps(); g.save(); g.translate(x, y); D.K.drawGuide(g, (S.face ?? ref.face ? L : L.slice(0, 4)).flat(), { color: PEN, w: Math.max(1.8, z / 190), dash: [z / 90, z / 90], k: z / D.egg.size }); g.restore(); return { x, y, w: z, h: z } }
  if (ref.t === 'pics') { const b = fit(D.I, W, H, { pad: .05 }); if (S.hid) { g.fillStyle = '#e9edf5'; g.fillRect(b.x - 8, b.y - 8, b.w + 16, b.h + 16); return b } if (S.lines && D.m) { g.save(); g.globalAlpha = S.only ? .16 : .5; at_level(g, D.I, b, 2); g.restore(); D.m.bone ? body(g, b, D.m) : head(g, b, D.m, { n: S.g ?? ref.m ?? 9, w: Math.max(1.7, b.w / 170), fresh: S.g != null }) } else at_level(g, D.I, b, 2); return b }
  if (ref.t === 'doll') { const z = Math.min(W, H) * 1.02, x = (W - z) / 2, y = (H - z) / 2; if (S.hid) { g.fillStyle = '#e9edf5'; g.fillRect(x + z * .12, y + z * .06, z * .76, z * .88); return { x, y, w: z, h: z } } const n = S.whole || S.card ? 9 : Math.min(D.B.n - 1, S.rule || 0), c = S.card ? D.B.quick() : S.whole ? D.B.all() : D.B.step(n); g.save(); g.translate(x, y); if (!n) D.B.frame(g, z, 1, true); else { g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, z, z); if (S.lines) D.B.frame(g, z, .55) } g.restore(); return { x, y, w: z, h: z } }
  if (ref.t === 'fig') { const c = D.im, k = Math.min(W * .96 / c.naturalWidth, H * .94 / c.naturalHeight), w = c.naturalWidth * k, h = c.naturalHeight * k, x = (W - w) / 2, y = (H - h) / 2; if (S.hid) { g.fillStyle = '#e9edf5'; g.fillRect(x, y, w, h) } else { g.imageSmoothingQuality = 'high'; g.drawImage(c, x, y, w, h) } return { x, y, w, h } }
  if (ref.t === 'mine') { const c = D.mine, k = Math.min(W * .86 / c.width, H * .86 / c.height), w = c.width * k, h = c.height * k, x = (W - w) / 2, y = (H - h) / 2; if (S.hid) { g.fillStyle = '#e9edf5'; g.fillRect(x, y, w, h) } else { g.imageSmoothingQuality = 'high'; g.drawImage(c, x, y, w, h) } return { x, y, w, h } }
  const L = D.L, tall = H > W, n = L.length, cols = n === 1 ? 1 : ref.t === 'mix' ? (tall ? (n > 3 ? 2 : 1) : n) : Math.min(n, tall ? 2 : 4), rows = Math.ceil(n / cols), gap = 12, cap = S.card && n === 1 ? 0 : window.EN ? 58 : 42, cw = (W * .94 - gap * (cols - 1)) / cols, ch = (H * .98 - gap * (rows - 1)) / rows - cap, w = Math.min(cw, ch * 1.6), h = Math.min(ch, w / 1.35), x0 = (W - (w * cols + gap * (cols - 1))) / 2, y0 = (H - (h + cap) * rows - gap * (rows - 1)) / 2
  L.forEach((i, j) => { const x = x0 + (j % cols) * (w + gap), y = y0 + (j / cols | 0) * (h + cap + gap); if (S.hid) { g.fillStyle = '#e9edf5'; g.fillRect(x, y, w, h) } else crop(g, i, x, y, w, h); if (S.card && n === 1) return; g.fillStyle = '#62605b'; g.font = window.EN ? '14px CoopUI, Line, serif' : '14px Line, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'top'; two(g, i.part ? window.EN ? window.tr(i.part) + ': ' + window.tr(i.say).split(/[,.:]/)[0].toLowerCase() : i.part + '，' + i.say.split(/[：，。]/)[0] : i.say, x, y + h + 5, w) }); return { x: x0, y: y0, w: W - 2 * x0, h: H - 2 * y0 }
}
// 图下面的话：写得下就一行；写不下，在标点后面换一行（最多两行）。英文先整句换成英文，再一个词一个词排，最多三行
function two(g, t, x, y, w) {
  if (window.EN) { const L = []; let a = ''; for (const s of window.tr(t).split(' ')) if (a && g.measureText(a + ' ' + s).width > w) { L.push(a); a = s } else a = a ? a + ' ' + s : s; L.push(a); L.slice(0, 3).forEach((s, i) => g.fillText(i === 2 && L.length > 3 ? s.replace(/[.,]?$/, '…') : s, x, y + i * 16)); return }
  if (g.measureText(t).width <= w) return g.fillText(t, x, y); let k = 0; for (let i = 1; i < t.length; i++) if (g.measureText(t.slice(0, i + 1)).width <= w) { if (/[：，。、；]/.test(t[i])) k = i + 1 } else { k ||= i; break } g.fillText(t.slice(0, k), x, y); let r = t.slice(k); while (r.length > 2 && g.measureText(r).width > w) r = r.replace(/…$/, '').slice(0, -1) + '…'; g.fillText(r, x, y + 18) }
export const signs = (ref, D) => !D || D.alt ? '' : ref.t === 'doll' ? D.M.TAG : ref.t === 'fig' ? D.f.frames[D.n - 1]?.sign ?? D.f.sign ?? '' : ref.t === 'pics' ? signOf(D.p) : D.L ? signOf(...D.L.map(i => picOf(i.k))) : ''
