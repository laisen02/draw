// 从那条线来的时候才用到：每一位多说的那一句、同一位的第二种玩法、主人自己画过的那一个走进来，还有怎么把画好的交回去
import { SCENES, TOMORROW, REFS } from './data.js'

// see：参考图里先翻到哪一张；idea：想不出来的时候给一个现成的；note：一直留在屏幕上的那行小字；was：原来那头是谁
// rod：接的是什么（没写就是线）；broad、corner：会碰到左上右上的字，要让开一点
// box：站在线上那张图（stand/）在原书像素里的位置，和 items.js 里的是同一张、同一个裁法
const ON = '拇指那么大，站在本子那条线上。'
export const HOST = {
  thread: { box: [194, 546, 1582, 2493], rod: '铁链', open: ['他牵着|一根铁链。', '另一头，在你的纸上。'], draw0: '从屏幕边，接着画这根铁链。', draw1: '那头是谁，你说了算。', see: 0, look: '看看那只狗', idea: '想不出来，就画睡着的狗。', note: ON, was: '原来那头是他。' },
  hat: { box: [1032, 1290, 495, 678], broad: true, see: 0, look: '看看那只兔子', idea: '想不出来，就画兔子的背影。', note: '让它从本子那条线上冒出来。', was: '原来帽子里是他。' },
  bow: { box: [1051, 487, 758, 945], corner: true, see: 1, look: '看看那头象', idea: '想不出来，就画一头胖胖的象。', note: ON, was: '原来是一个邮筒。' },
  rope: { box: [351, 524, 1285, 1504], refs: ['hokusai', 'keisai-elephant', 'kley'], look: '看看那只兔子', idea: '想不出来，就画跳起来的兔子。', note: '拴着的那位，站在本子那条线上。', none: '绳子那头，在你的本子里。' },
  hold: { box: [629, 434, 2771, 3229], see: 0, look: '看看那只狗', idea: '想不出来，就给他一只睡着的狗。', note: '拇指那么大，放在本子那条线上。', none: '他要的，在你的本子里。' },
  talk: { box: [1116, 547, 760, 1109], corner: true, refs: ['lautrec', 'keisai-elephant', 'hare'], look: '看看那只狗', idea: '想不出来，就画一只站着的狗。', note: ON, was: '原来是一只龙虾。' },
  tree: { box: [618, 1110, 842, 1050], see: 0, look: '看看那些钟', idea: '想不出来，就长一串小圆钟。', note: '树干穿过本子那条线，往上长。', was: '原来长的是馅饼。' },
  bend: { box: [527, 467, 1458, 1248], corner: true, foot: 1600, see: 0, look: '看看那只兔子', idea: '想不出来，就画兔子的背影。', note: ON, was: '原来是一只麻雀。', land: { join: 'foot', x: 700, y: 1560, w: 400, h: 520, slack: 60 } },

  'thread.2': { twist: '铁链那头的，比他还大。', see: 1, refs: ['keisai-dog', 'keisai-elephant', 'kley'], look: '看看那头象', idea: '想不出来，就画胖胖的象。', note: '画大一点，脚踩在本子那条线上。', after: '原来它这么大。', land: { join: 'lead', x: 1776, y: 2490, w: 3000, h: 2350, narrow: 2300 } },
  'hat.2': { twist: '帽子里伸出一只手。', look: '', idea: '想不出来，就画你空着的那只手。', note: '手从本子那条线上伸出来。', after: '它想要什么呢？' },
  'bow.2': { twist: '他拜的，是你桌上的东西。', draw0: '在屏幕边，画那样东西。', look: '', idea: '想不出来，就画你的杯子。', note: '看着它画，放在本子那条线上。', after: '看来它很有地位。' },
  'rope.2': { twist: '绳子上拴着一长串。', refs: ['clocks', 'keisai-dog', 'keisai-elephant'], look: '看看那些钟', idea: '想不出来，就拴一串小圆钟。', note: '最下面那个，站在本子那条线上。', after: '他日夜不停地拉，就为了它们。' },
  'hold.2': { twist: '帽子装不下，往外掉了。', look: '看看那只狗', idea: '想不出来，就堆几只睡着的狗。', note: '从本子那条线，往上堆。', after: '他说，够了够了。' },
  'talk.2': { twist: '那位转过去，背对着他。', draw0: '就画在他手指前面。', refs: ['keisai-back', 'keisai-elephant', 'hare'], look: '看看那只兔子', idea: '想不出来，就画兔子的背影。', note: ON, after: '它假装没听见。' },
  'tree.2': { twist: '今年的果子，全都倒挂。', see: 1, look: '看看那些鞋子', idea: '想不出来，就倒挂几只鞋子。', note: '树干穿过本子那条线，往上长。', after: '今年倒着长。' },
  'bend.2': { twist: '草里露出两只耳朵。', see: 1, look: '看看那两只耳朵', idea: '想不出来，就画兔子的耳朵。', note: '耳朵从本子那条线后面露出来。', after: '它先动了动耳朵。', land: { join: 'foot', x: 700, y: 1590, w: 300, h: 380, slack: 60 } },
}
const G = SCENES[0]
const GENT = { src: 'img/thread.webp', w: 1224, h: 1900, say: '一顶高帽，一件长外套。', orig: G.orig, source: G.source }

export function sceneOf(id) {                    // 'thread' 或 'thread.2' → 原来的场景，加上从线上来才有的话
  const [base] = id.split('.'), i = SCENES.findIndex(s => s.id === base); if (i < 0) return null
  const s = SCENES[i], a = HOST[base], b = HOST[id] || a, h = { ...a, ...(b === a ? {} : { refs: s.refs, see: 0, ...b }) }
  return { i, sc: { ...s, iid: id, box: a.box, foot: a.foot, rod: a.rod, broad: a.broad, corner: a.corner, open: a.open || s.open, twist: b.twist, idea: h.idea, note: h.note, look: h.look, wasSay: a.was, none: a.none || '你的那位，在你的本子里。', refs: h.refs || s.refs, refAt: h.see || 0, refTitle: h.look ? '照着画，或者看看别人的。' : s.refTitle, after: b.after || s.after, land: h.land || s.land, draw: [b.draw0 || a.draw0 || s.draw[0], b.twist || a.draw1 || s.draw[1]] } }
}

// ---------- 主人自己画过的那一个 ----------
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }
const url = c => new Promise(r => c.toBlob(b => r(URL.createObjectURL(b)), 'image/png'))
export function inkColor(c) { const { d, w, h } = raster(c, 200, true); let n = 0, s = [0, 0, 0]; for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 150) { n++; for (let j = 0; j < 3; j++) s[j] += d[i * 4 + j] } return n ? s.map(v => Math.round(v / n)) : [38, 66, 170] }
// 它的笔画有多粗，线就画多粗
function thick(c) { const { a, w, h } = raster(c, 900), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[y * w + x] > 120, v = [], run = (x, y, dx, dy) => { let n = 1; for (let i = 1; i < 60 && on(x + dx * i, y + dy * i); i++) n++; for (let i = 1; i < 60 && on(x - dx * i, y - dy * i); i++) n++; return n }; for (let i = 0; i < a.length; i += 37) if (a[i] > 120) { const x = i % w, y = (i / w) | 0; v.push(Math.min(run(x, y, 1, 0), run(x, y, 0, 1))) } return (median(v) || 8) * c.width / w }
// 它牵着一根线：线从它身上走到屏幕边
export async function mineScene(c, lefty) {
  REFS.gent = GENT
  const K = Math.min(1000 / c.height, 1150 / c.width, 9 / thick(c)), w = c.width * K, h = c.height * K, { a, w: rw, h: rh, q } = raster(c, 400), m = lefty ? -1 : 1; let ax = null, ay = 0
  for (let y = Math.round(rh * 0.3); y < rh * 0.72; y++) for (let i = 0; i < rw; i++) { const x = lefty ? i : rw - 1 - i; if (a[y * rw + x] > 90) { const X = (x + 0.5) / q * K; if (ax === null || (lefty ? X < ax - 3 : X > ax + 3)) { ax = X; ay = (y + 0.5) / q * K } break } }   // 从它身上最靠外的地方牵出来
  if (ax === null) { ax = lefty ? 0 : w; ay = h / 2 }
  const tall = Math.max(h, 640), far = Math.max(430, w * 0.55, 1000 - w), ex = lefty ? -far : w + far, ey = clamp(ay + 70, h * 0.3, h * 0.72), dx = ex - ax, x0 = Math.min(ax, ex) - (lefty ? 0 : 8), x1 = Math.max(ax, ex) + (lefty ? 8 : 0), y0 = Math.min(ay, ey) - 90, y1 = Math.max(ay, ey) + 170
  const P = t => { const s = Math.sin(t * Math.PI), e = t * t * (3 - 2 * t); return [ax + dx * t, ay + (ey - ay) * e + s * 92 + Math.sin(t * 9) * 5 * s] }
  const r = cv(x1 - x0, y1 - y0), g = r.getContext('2d'), [R, Gg, B] = inkColor(c); g.strokeStyle = `rgb(${R},${Gg},${B})`; g.lineCap = 'round'; const lw = clamp(thick(c) * K, 4, 16)
  for (let i = 0, p = P(0); i < 90; i++) { const n = P((i + 1) / 90); g.lineWidth = lw * (0.94 + Math.sin(i * 1.7) * 0.07 + Math.sin(i * 0.37) * 0.07); g.beginPath(); g.moveTo(p[0] - x0, p[1] - y0); g.lineTo(n[0] - x0, n[1] - y0); g.stroke(); p = n }
  const rope = { src: await url(r), x: x0, y: y0, w: r.width, h: r.height }, me = { src: await url(c), x: 0, y: 0, w, h }
  return { id: 'mine', iid: 'mine', own: 'mine', exit: m > 0 ? 'right' : 'left', ex, ey, focus: [Math.min(0, ex), h - tall, Math.max(w, ex), h], art: [rope, me], rope: [r, rope], box: [0, 0, w, h], stand: c,
    tip: m > 0 ? [ex - 110, y0, ex, y1] : [ex, y0, ex + 110, y1], run: [x0, y0, x1, y1], show: 520, land: { join: 'lead', x: ex, y: ey, w: 1000, h: 800, narrow: 760 },
    rod: '绳子', draw: ['从屏幕边，接着画这根绳子。', '那头是谁，你说了算。'], twist: '它牵着一根绳子。', first: true, idea: '想不出来，就画个戴高帽的人。', look: '看看戴高帽的', refs: ['gent', 'keisai-dog', 'keisai-elephant'], refAt: 0, refTitle: '上次是他牵着别人。', note: ON, after: '原来是它牵着的。', none: '它牵着谁，你的本子知道。' }
}
// 它站在一幅老画里，主人给它画一个小伴。at：它站哪里；land：小伴落在哪里
const SPOT = {
  't-calm': { at: [1290, 278, 250, 330], land: [1478, 278, 160, 190], top: -30 },
  't-moon': { at: [235, 790, 330, 360], land: [530, 790, 210, 230], top: 400 },
  't-log': { at: [500, 905, 330, 350], land: [748, 905, 165, 190], top: 330 },
  't-nest': { at: [790, 1056, 330, 350], land: [525, 1056, 190, 210], top: 318 },
}
export async function guestScene(c, body, n) {
  const T = TOMORROW[n % TOMORROW.length], S = SPOT[T.id], [fx, fy, mw, mh] = S.at, k = Math.min(mw / c.width, mh / c.height), w = c.width * k, h = c.height * k, x = fx - w / 2, y = fy - h
  const m = cv(c.width, c.height), g = m.getContext('2d'); g.drawImage(body, 0, 0, c.width, c.height); g.drawImage(c, 0, 0)
  const [a, , b2, d] = T.focus, top = Math.min(S.top, y - 20), [lx, ly, lw, lh] = S.land
  return { ...T, id: 'guest', iid: 'guest', own: 'guest', t: n % TOMORROW.length, exit: null, ex: a, ey: top, focus: [a, top, b2, d], was: null, art: [...T.art, { src: await url(m), x, y, w, h, own: 1 }], box: [x, y, w, h], stand: c,
    land: { join: 'foot', x: lx, y: ly, w: lw, h: lh }, twist: '它一个人在这里，有点闷。', first: true, draw: ['在纸上，给它画一个伴。', '是谁，你说了算。'], idea: '想不出来，就照它再画个小的。', look: '', refs: [], note: '小小的，站在本子那条线上。', after: '这下不闷了。', none: '它的伴，在你的本子里。' }
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// 和那条线同一张纸：一点点灰的纤维（照 home/paper.js 的 paperTile），铺在最底下，不碰墨
export async function paper(dpr) {
  const S = 360, k = Math.min(3, dpr), c = cv(S * k, S * k), g = c.getContext('2d'); g.scale(k, k); let s = 41; const r = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, a = r() * 6.3, L = 3 + r() * 9; g.strokeStyle = 'rgba(70,86,96,' + (.035 + r() * .045) + ')'; g.lineWidth = .5 + r() * .4; for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * L * .5 + r() * 2, y + oy + Math.sin(a) * L * .5 - 1, x + ox + Math.cos(a) * L, y + oy + Math.sin(a) * L); g.stroke() } }
  for (let i = 0; i < 130; i++) { g.fillStyle = 'rgba(60,76,90,' + (.03 + r() * .06) + ')'; g.fillRect(r() * S, r() * S, .7, .7) }
  return url(c).catch(() => '')
}

// ---------- 本子上那条线 ----------
// 画都站在本子那条横线上，拍下来会连着那条线。擦线、去桌子都在 shared/page.js，这里只剩看笔迹的小工具
export function raster(canvas, max, rgb) {
  const q = Math.min(1, max / Math.max(canvas.width, canvas.height)), w = Math.max(1, Math.round(canvas.width * q)), h = Math.max(1, Math.round(canvas.height * q)), c = cv(w, h), g = c.getContext('2d', { willReadFrequently: true })
  g.imageSmoothingQuality = 'high'; g.drawImage(canvas, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; if (rgb) return { d, w, h, q }
  const a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; return { a, w, h, q }
}
function label(m, w, h) {
  const lab = new Int32Array(w * h), L = [null], st = []
  for (let s = 0; s < m.length; s++) { if (!m[s] || lab[s]) continue; const id = L.length, c = { n: 0, l: w, r: 0, t: h, b: 0 }; L.push(c); lab[s] = id; st.push(s); while (st.length) { const j = st.pop(), x = j % w, y = (j / w) | 0; c.n++; if (x < c.l) c.l = x; if (x > c.r) c.r = x; if (y < c.t) c.t = y; if (y > c.b) c.b = y; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const k = Y * w + X; if (m[k] && !lab[k]) { lab[k] = id; st.push(k) } } } }
  return { lab, L }
}
const median = v => v.length ? v.sort((a, b) => a - b)[v.length >> 1] : 0
export function trim(c, th = 40, pad = 0) {
  const t = raster(c, 500); let l = t.w, r = 0, u = t.h, b = 0; for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (t.a[y * t.w + x] > th) { if (x < l) l = x; if (x > r) r = x; if (y < u) u = y; if (y > b) b = y }
  if (r < l || b < u) return c; const m = 4 + pad * Math.max(r - l, b - u) / t.q, x0 = Math.max(0, l / t.q - m), y0 = Math.max(0, u / t.q - m), o = cv(Math.min(c.width, (r + 1) / t.q + m) - x0, Math.min(c.height, (b + 1) / t.q + m) - y0); o.getContext('2d').drawImage(c, -x0, -y0); return o
}

// ---------- 剪下来能到处走的那一个 ----------
// 从线头开始顺着线走，走到线分成两股的地方（碰到身体了），就在那里剪。身体一笔也不剪
export function loosen(canvas, join, side) {     // join：线头在画布上哪里；side：身体在线头的哪一边 'right' | 'left' | 'top'；没有线就 null
  if (!side) return trim(canvas)
  const { a, w, h, q } = raster(canvas, 380), big = Math.max(w, h), m = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x] > 60) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) m[Y * w + X] = 1 }
  let s = -1, bd = 1e9; const jx = join.x * q, jy = join.y * q; for (let i = 0; i < m.length; i++) if (m[i]) { const d = (i % w - jx) ** 2 + (((i / w) | 0) - jy) ** 2; if (d < bd) { bd = d; s = i } } if (s < 0) return trim(canvas)
  const dist = new Int32Array(w * h).fill(-1), Q = [s], lev = []; dist[s] = 0
  for (let i = 0; i < Q.length; i++) { const j = Q[i], x = j % w, y = (j / w) | 0, d = dist[j]; (lev[d] ||= []).push(j); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const k = Y * w + X; if (m[k] && dist[k] < 0) { dist[k] = d + 1; Q.push(k) } } }
  const groups = p => { const S = new Set(p), G = []; for (const i of p) { if (!S.has(i)) continue; S.delete(i); const g = [i], st = [i]; while (st.length) { const j = st.pop(); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const k = j + dy * w + dx; if (S.has(k)) { S.delete(k); g.push(k); st.push(k) } } } G.push(g) } return G }
  const wide = median(lev.slice(3, Math.max(8, lev.length >> 2)).map(l => l.length)) || 4, need = Math.max(6, big * 0.045); let cut = -1, seen = 0, fork = null
  for (let d = 4; d < lev.length; d++) { const g = groups(lev[d]), fat = Math.max(...g.map(x => x.length)) > Math.max(wide * 4, big * 0.09); if (g.length > 1 || fat) { if (!seen) fork = { d, g }; if (++seen >= need) { cut = fork.d; break } } else seen = 0 }
  const drop = new Uint8Array(w * h), inkAll = m.reduce((t, v) => t + v, 0)
  if (cut < 0) { if (Q.length < inkAll * 0.65) for (const j of Q) drop[j] = 1; else return trim(canvas) }     // 线没碰到身体：整根拿掉；一笔画到底：不剪
  else {
    let loop = fork.g.length < 2; if (!loop) { const T = new Uint8Array(w * h), st = [fork.g[0][0]]; T[st[0]] = 1; while (st.length) { const j = st.pop(), x = j % w, y = (j / w) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const k = Y * w + X; if (dist[k] >= cut && !T[k]) { T[k] = 1; st.push(k) } } } loop = fork.g.slice(1).some(g => T[g[0]]) }
    let l = w, r = 0, t = h, b = 0; for (let i = 0; i < m.length; i++) if (m[i] && !(dist[i] >= 0 && dist[i] < cut)) { const x = i % w, y = (i / w) | 0; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y }
    const c = loop ? cut - wide * 0.9 : cut - Math.max(wide, 0.14 * Math.max(r - l, b - t))                     // 围成一圈的，贴着剪；分叉的可能是手臂，留一小截
    for (const j of Q) if (dist[j] < c) drop[j] = 1
  }
  const e = cv(w, h), g0 = e.getContext('2d'), im = g0.createImageData(w, h); for (let i = 0; i < drop.length; i++) if (drop[i]) im.data[i * 4 + 3] = 255; g0.putImageData(im, 0, 0)
  const o = cv(canvas.width, canvas.height), g = o.getContext('2d'); g.drawImage(canvas, 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(e, 0, 0, canvas.width, canvas.height); return chain(trim(o), side)
}
// 画成一节一节的铁链：从身体前面剪断。只有真的数得出好几个小圈才剪，不然会剪到鼻子
function chain(c, side) {
  const { a, w, h, q } = raster(c, 300), V = side !== 'top', N = V ? w : h, M = V ? h : w, at = (i, j) => { const x = V ? (side === 'right' ? i : w - 1 - i) : j, y = V ? j : h - 1 - i; return y * w + x }
  let n = 0; for (; n < N * 0.72; n++) { let lo = 1e9, hi = -1; for (let j = 0; j < M; j++) if (a[at(n, j)] > 90) { lo = Math.min(lo, j); hi = j } if (hi - lo + 1 > Math.max(9, M * 0.16)) break } if (n < N * 0.18 || n >= N * 0.72) return c
  const bg = new Uint8Array(w * h); for (let i = 0; i < bg.length; i++) bg[i] = a[i] > 60 ? 0 : 1; const { L } = label(bg, w, h), rings = L.filter(k => k && k.n > 6 && k.r - k.l < M * 0.18 && k.b - k.t < M * 0.18 && (side === 'right' ? k.r < n : side === 'left' ? k.l > w - n : k.t > h - n)).length; if (rings < 3) return c
  const s = Math.max(0, n - 1) / q, o = V ? cv(c.width - s, c.height) : cv(c.width, c.height - s); o.getContext('2d').drawImage(c, side === 'right' ? -s : 0, 0); return trim(o)
}

// ---------- 交回去的那一张：老画那位，加上主人的，照落下以后的样子 ----------
const pics = new Map()
export const picture = src => { if (!pics.has(src)) { const i = new Image(); i.src = src; pics.set(src, i.decode().then(() => i, () => { pics.delete(src); return null })) } return pics.get(src) }
export const standSrc = sc => 'stand/' + sc.id + '.webp'
// k：主人的墨 {canvas, body, cw, ch, jx, jy, x, y, s, r} 或 null；d：左右翻过来是 -1；坐标都是相对出口的原书像素
export async function compose(sc, k, d) {
  const [bx, by, bw, bh] = sc.box, X = x => (x - sc.ex) * d, st = sc.stand || await picture(d < 0 === ['bow', 'talk', 'bend'].includes(sc.id) ? standSrc(sc) : 'stand/' + sc.id + '.l.webp')
  const old = { l: Math.min(X(bx), X(bx + bw)), t: by - sc.ey, w: bw, h: bh }, R = { l: old.l, t: old.t, r: old.l + bw, b: old.t + bh }; let ink = null
  const grow = b => { R.l = Math.min(R.l, b.l); R.t = Math.min(R.t, b.t); R.r = Math.max(R.r, b.r); R.b = Math.max(R.b, b.b) }
  if (k) { const c = Math.cos(k.r), s = Math.sin(k.r), P = [[0, 0], [k.cw, 0], [0, k.ch], [k.cw, k.ch]].map(([x, y]) => { const u = (x - k.jx) * k.s, v = (y - k.jy) * k.s; return [k.x + u * c - v * s, k.y + u * s + v * c] }); ink = { l: Math.min(...P.map(p => p[0])), r: Math.max(...P.map(p => p[0])), t: Math.min(...P.map(p => p[1])), b: Math.max(...P.map(p => p[1])) }; grow(ink) }
  if (sc.rope) { const r = sc.rope[1]; grow({ l: Math.min(X(r.x), X(r.x + r.w)), r: Math.max(X(r.x), X(r.x + r.w)), t: Math.min(sc.ey, r.y + 80) - sc.ey, b: r.y + r.h - sc.ey - 40 }) }
  const W = R.r - R.l, H = R.b - R.t, z = 1000 / Math.max(W, H), o = cv(W * z, H * z), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'
  const base = () => g.setTransform(z, 0, 0, z, -R.l * z, -R.t * z), art = (im, r, op) => { if (!im) return; g.save(); base(); g.scale(d, 1); if (op) g.globalCompositeOperation = op; g.drawImage(im, r.x - sc.ex, r.y - sc.ey, r.w, r.h); g.restore() }
  const him = () => { base(); if (sc.rope) art(sc.rope[0], sc.rope[1]); if (sc.stand) art(st, { x: bx, y: by, w: bw, h: bh }); else if (st) g.drawImage(st, old.l, old.t, bw, bh) }
  const mine = () => { if (!k) return; const put = (c, op) => { g.save(); base(); if (op) g.globalCompositeOperation = op; g.translate(k.x, k.y); g.rotate(k.r); g.scale(k.s, k.s); g.drawImage(c, -k.jx, -k.jy, k.cw, k.ch); g.restore() }; if (!sc.under) put(k.body, 'destination-out'); put(k.canvas) }
  if (sc.under) { mine(); him() } else { him(); mine(); if (k && sc.body) { const b = await picture(sc.body.src), f = await Promise.all((sc.front || []).map(r => picture(r.src))); art(b, sc.body, 'destination-out'); (sc.front || []).forEach((r, i) => art(f[i], r)) } }
  g.setTransform(1, 0, 0, 1, 0, 0); const at = b => ({ x: r4((b.l - R.l) / W), y: r4((b.t - R.t) / H), w: r4(((b.r ?? b.l + b.w) - b.l) / W), h: r4(((b.b ?? b.t + b.h) - b.t) / H) })
  return { canvas: o, oldAt: at(old), inkAt: ink && at(ink), foot: r4(((sc.foot ?? by + bh) - sc.ey - R.t) / H) }
}
const r4 = v => Math.round(v * 1e4) / 1e4
