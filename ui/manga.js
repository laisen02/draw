// 漫画的画法：让它说话（话泡）、冲出来（集中线、速度线）、加个心情（小记号）、画成四格。墙上的图、主人自己的照片，哪一张都能用。
// 图是真人画的那张；蓝色的泡、线、记号是用程序画的样子，教主人往哪里画。
import { clamp, cv, hash, rnd } from './kit.js'
import { PEN, SOFT, fit, at_level, outline } from './paint.js'
export const TALKS = [{ id: 'say', n: '说出来' }, { id: 'think', n: '心里想' }, { id: 'shout', n: '大喊' }, { id: 'box', n: '旁边写一句' }]
export const DASHES = [{ id: 'in', n: '冲出来', say: '从纸边朝它甩线，越靠近它越细，别碰到。' }, { id: 'run', n: '飞过去', say: '全是横的，从它身后甩出去，长长短短。' }, { id: 'down', n: '沉下来', say: '从上往下拉竖线，长长短短，它就很没精神。' }]
export const MOODMARKS = [{ id: 'angry', n: '生气' }, { id: 'sweat', n: '冒汗' }, { id: 'shine', n: '得意' }, { id: 'love', n: '喜欢' }, { id: 'bang', n: '吓一跳' }, { id: 'ask', n: '不懂' }, { id: 'dots', n: '没话说' }, { id: 'zzz', n: '睡着了' }, { id: 'note', n: '哼着歌' }]
export const STORIES = ['它等了很久，终于', '有人敲门，它去开门', '它捡到一样奇怪的东西', '它以为没有人看见', '它想睡觉，可是', '下雨了，它忘了带伞', '它闻到很香的味道', '它迷路了', '它今天要搬家', '它说了一句不该说的话', '它第一次自己出门', '它想吃最后那一块蛋糕']
export const talkFor = p => hash(p.key) % 3 === 1 ? 'think' : 'say', markFor = p => MOODMARKS[hash(p.key + 'm') % MOODMARKS.length].id, storyFor = p => hash(p.key + 's') % STORIES.length, dashFor = () => 'in'

const unit = (W, H) => Math.min(W, H) / 100
// 头大概在哪里：最高的那一点附近，左右各看一点。没有外形就当在正中间（外形还没到的，先当正中间，不要记下来）
//   flip：最高的有时候是翘起来的尾巴。主人按「换一边」，就到另外半边去找最高的
function head(I, flip) {
  if (flip) { const h = head(I), q = (outline(I)[0] || []).filter(p => h.x < .5 ? p[0] > .56 : p[0] < .44); if (!q.length) return { ...h, side: -1 }; const top = Math.min(...q.map(p => p[1])), S = q.filter(p => p[1] < top + .1), l = Math.min(...S.map(p => p[0])), r = Math.max(...S.map(p => p[0])), m = { x: (l + r) / 2, y: top, l, r }; return Math.abs(m.x - h.x) < .22 || top > h.y + .22 ? { ...h, side: -1 } : m }
  if (I.head) return I.head; const q = outline(I)[0]; if (!q) { const h = { x: .5, y: .06, l: .3, r: .7 }; if (I.body || !I.late) I.head = h; return h } const top = Math.min(...q.map(p => p[1])), low = Math.max(...q.map(p => p[1])), S = q.filter(p => p[1] < top + (low - top) * .16), l = Math.min(...S.map(p => p[0])), r = Math.max(...S.map(p => p[0])); return I.head = { x: (l + r) / 2, y: top, l, r }
}
const pen = (g, w) => { g.strokeStyle = PEN; g.lineWidth = w; g.lineCap = g.lineJoin = 'round' }
// 话泡：圆的、云的、尖尖的、方的。(x, y) 中心，(a, b) 半径，(tx, ty) 尾巴指着谁
export function bubble(g, kind, x, y, a, b, tx, ty, w, seed = 3) {
  const r = rnd(seed), ang = Math.atan2((ty - y) / b, (tx - x) / a); pen(g, w); g.beginPath()
  if (kind === 'box') { g.rect(x - a, y - b * .8, 2 * a, b * 1.6); g.stroke(); return }
  if (kind === 'shout') { const N = 15, P = []; for (let i = 0; i < N * 2; i++) { const t = ang + i / N * Math.PI, k = i % 2 ? .76 : 1.02 + r() * .2; P.push(i ? [x + Math.cos(t) * a * k, y + Math.sin(t) * b * k] : [x + (tx - x) * .92, y + (ty - y) * .92]) } P.forEach(([X, Y], i) => i ? g.lineTo(X, Y) : g.moveTo(X, Y)); g.closePath(); g.stroke(); return }
  if (kind === 'think') { const N = 11; for (let i = 0; i <= N; i++) { const t = i / N * 2 * Math.PI, c = [x + Math.cos(t) * a * .86, y + Math.sin(t) * b * .8]; if (!i) { g.moveTo(...c); continue } const m = (i - .5) / N * 2 * Math.PI; g.quadraticCurveTo(x + Math.cos(m) * a * 1.2, y + Math.sin(m) * b * 1.22, ...c) } g.stroke(); const e = [x + Math.cos(ang) * a, y + Math.sin(ang) * b]; for (const [f, s] of [[.3, .16], [.62, .1], [.88, .06]]) { g.beginPath(); g.ellipse(e[0] + (tx - e[0]) * f, e[1] + (ty - e[1]) * f, a * s, b * s * 1.1, 0, 0, 7); g.stroke() } return }
  const d = .2, p0 = [x + Math.cos(ang - d) * a, y + Math.sin(ang - d) * b], p1 = [x + Math.cos(ang + d) * a, y + Math.sin(ang + d) * b]; g.ellipse(x, y, a, b, 0, ang + d, ang - d + 2 * Math.PI); g.stroke(); g.beginPath(); g.moveTo(...p0); g.quadraticCurveTo((p0[0] + tx) / 2 + (y - ty) * .06, (p0[1] + ty) / 2, x + (tx - x) * .95, y + (ty - y) * .95); g.quadraticCurveTo((p1[0] + tx) / 2 + (y - ty) * .06, (p1[1] + ty) / 2, ...p1); g.stroke()
}
// 心情的小记号，画在 (x, y)，大小 s
export function mark(g, id, x, y, s, w) {
  pen(g, w); const L = P => { g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(x + a * s, y + b * s) : g.moveTo(x + a * s, y + b * s)); g.stroke() }, C = (...v) => { g.beginPath(); g.moveTo(x + v[0] * s, y + v[1] * s); for (let i = 2; i < v.length; i += 6) g.bezierCurveTo(x + v[i] * s, y + v[i + 1] * s, x + v[i + 2] * s, y + v[i + 3] * s, x + v[i + 4] * s, y + v[i + 5] * s); g.stroke() }
  const star = (a, b, k) => { g.beginPath(); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? .3 : 1; const X = x + (a + Math.cos(t) * k * q) * s, Y = y + (b + Math.sin(t) * k * q * 1.25) * s; i ? g.lineTo(X, Y) : g.moveTo(X, Y) } g.closePath(); g.stroke() }
  if (id === 'angry') for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) C(.22 * a, .95 * b, .3 * a, .42 * b, .42 * a, .3 * b, .95 * a, .22 * b)
  else if (id === 'sweat') { C(0, -1, .28, -.35, .62, -.02, .55, .42, .5, .86, -.5, .86, -.55, .42, -.62, -.02, -.28, -.35, 0, -1); C(-.28, .4, -.26, .58, -.12, .66, 0, .68) }
  else if (id === 'shine') { star(-.35, .15, .72); star(.68, -.5, .4) }
  else if (id === 'love') for (const [a, b, k] of [[-.2, .1, 1], [.85, -.62, .5]]) C(a, b + .8 * k, a - .9 * k, b + .2 * k, a - .95 * k, b - .62 * k, a - .42 * k, b - .66 * k, a - .12 * k, b - .68 * k, a, b - .44 * k, a, b - .3 * k, a, b - .44 * k, a + .12 * k, b - .68 * k, a + .42 * k, b - .66 * k, a + .95 * k, b - .62 * k, a + .9 * k, b + .2 * k, a, b + .8 * k)
  else if (id === 'bang') { L([[-.24, -1], [.24, -1], [.09, .38], [-.09, .38], [-.24, -1]]); g.beginPath(); g.arc(x, y + .78 * s, .15 * s, 0, 7); g.stroke() }
  else if (id === 'ask') { C(-.5, -.5, -.48, -1.1, .55, -1.12, .52, -.42, .5, .02, .02, .02, 0, .42); g.beginPath(); g.arc(x, y + .8 * s, .1 * s, 0, 7); g.stroke() }
  else if (id === 'dots') { g.fillStyle = PEN; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + (-.9 + i * .6) * s, y, .13 * s, 0, 7); g.fill() } }
  else if (id === 'zzz') for (const [a, b, k] of [[-.7, .6, .36], [-.05, .05, .5], [.75, -.65, .68]]) L([[a - k / 2, b - k / 2], [a + k / 2, b - k / 2], [a - k / 2, b + k / 2], [a + k / 2, b + k / 2]])
  else if (id === 'note') { L([[-.42, .55], [-.42, -.75], [.62, -.95], [.62, .35]]); L([[-.42, -.42], [.62, -.62]]); for (const [a, b] of [[-.62, .6], [.42, .4]]) { g.beginPath(); g.ellipse(x + a * s, y + b * s, .23 * s, .17 * s, -.3, 0, 7); g.stroke() } }
}
// 主角占着的地方，稍微放大一圈：线甩到这里就停
function guard(I, b, W, H, gap) {
  const k = 150 / Math.max(W, H), w = Math.max(4, Math.round(W * k)), h = Math.max(4, Math.round(H * k)), c = cv(w, h), g = c.getContext('2d', { willReadFrequently: true }), G = Math.max(1, gap * k); const at = (dx, dy) => { if (I.body) g.drawImage(I.body, b.x * k + dx, b.y * k + dy, b.w * k, b.h * k); else g.fillRect(b.x * k + dx, b.y * k + dy, b.w * k, b.h * k) }; for (let i = 0; i < 12; i++) at(Math.cos(i / 12 * 6.283) * G, Math.sin(i / 12 * 6.283) * G); at(0, 0)
  const d = g.getImageData(0, 0, w, h).data; return (x, y) => { const X = x * k | 0, Y = y * k | 0; return X >= 0 && Y >= 0 && X < w && Y < h && d[(Y * w + X) * 4 + 3] > 90 }
}
// 一头粗一头尖的线
const spike = (g, x0, y0, x1, y1, w) => { const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, dx = Math.cos(a) * w / 2, dy = Math.sin(a) * w / 2; g.beginPath(); g.moveTo(x0 + dx, y0 + dy); g.lineTo(x1, y1); g.lineTo(x0 - dx, y0 - dy); g.closePath(); g.fill() }

export const MANGA = {
  talk(g, W, H, I, o) {
    const U = unit(W, H), kind = o.kind || 'say', h = head(I, o.flip), free = W - I.w * Math.min((W - .12 * Math.min(W, H)) / I.w, (H - .12 * Math.min(W, H)) / I.h) * .92, tall = o.up || free < W * .46, right = h.side ? h.x >= .5 : h.x < .5,          // 旁边空得下一个泡，就放旁边；放不下，上面留一条
      room = tall ? H * (H > W ? .27 : .31) : 0, b = fit(I, W, H, { pad: .06, top: Math.max(room, o.fit?.top || 0), low: true, x: tall ? .5 : right ? .12 : .88, k: tall ? 1 : .92, ...(o.fit?.pad ? { pad: o.fit.pad } : {}) })
    const hx = b.x + h.x * b.w, hy = b.y + h.y * b.h, a = tall ? Math.min(W * .3, H * .3) : Math.min(W * .22, H * .32), e = tall ? Math.min(H * (H > W ? .115 : .125), a * .62) : a * .6, side = right ? 1 : -1, x = tall ? clamp(hx + side * W * .16, a + 3 * U, W - a - 3 * U) : clamp(kind === 'box' ? (side > 0 ? b.x + b.w + a + 2 * U : b.x - a - 2 * U) : hx + side * (b.w * .32 + a), a + 3 * U, W - a - 3 * U), y = tall ? Math.max(e + 3 * U, (o.fit?.top ? o.fit.top * .3 : 0) + e + 2 * U) : e + 4 * U
    const tx = tall ? clamp(hx + side * b.w * .05, 0, W) : (side > 0 ? b.x + h.r * b.w + 2.5 * U : b.x + h.l * b.w - 2.5 * U), ty = hy + (tall ? -1.4 * U : b.h * .08); if (!tall && kind !== 'box' && Math.hypot((tx - x) / a, (ty - y) / e) < 1.28) return MANGA.talk(g, W, H, I, { ...o, up: true }); at_level(g, I, b, o.lv ?? 2); bubble(g, kind, x, y, a, e, tx, ty, Math.max(1.2, U * .85)); if (W > 150) { g.save(); g.strokeStyle = SOFT; g.globalAlpha = .55; g.lineWidth = Math.max(1, U * .4); g.setLineDash([U * 1.2, U * 1.6]); for (const j of [-.28, .16]) { g.beginPath(); g.moveTo(x - a * .58, y + e * j); g.lineTo(x + a * (j < 0 ? .58 : .3), y + e * j); g.stroke() } g.restore() } return b          // 泡里两条虚线：字写在这里
  },
  dash(g, W, H, I, o) {
    const U = unit(W, H), kind = o.kind || 'in', b = fit(I, W, H, { pad: .15, ...(o.fit?.top ? { top: o.fit.top } : {}) }), hit = guard(I, b, W, H, 3.4 * U), r = rnd(hash(I.p?.key || 'x')), small = W < 150; g.save(); g.fillStyle = PEN; const cx = b.x + b.w / 2, cy = b.y + b.h / 2
    if (kind === 'in') { const N = small ? 40 : 96, far = Math.hypot(W, H); for (let i = 0; i < N; i++) { const a = (i + (r() - .5) * .8) / N * 2 * Math.PI, dx = Math.cos(a), dy = Math.sin(a), R = Math.min(dx > 0 ? (W - cx) / dx : dx < 0 ? -cx / dx : 1e9, dy > 0 ? (H - cy) / dy : dy < 0 ? -cy / dy : 1e9, far); let q = R; while (q > 0 && !hit(cx + dx * q, cy + dy * q)) q -= U; if (R - q < 5 * U) continue; const end = q + (R - q) * r() * .45; spike(g, cx + dx * R, cy + dy * R, cx + dx * end, cy + dy * end, (small ? 1.9 : .8 + r() * 1.7) * U) } }
    if (kind === 'run') { const N = small ? 11 : 26, s = o.flip ? -1 : 1; for (let i = 0; i < N; i++) { const y = H * (.1 + .8 * (i + r() * .7) / N), x0 = s > 0 ? W * r() * .2 : W * (1 - r() * .2); let x = x0; while (x > 0 && x < W && !hit(x, y)) x += s * U; if (x <= 0 || x >= W) x = cx - s * b.w * (.1 + r() * .3); const full = Math.abs(x - x0), len = full * (.45 + r() * .5); if (full < 6 * U) continue; spike(g, x - s * full * .04, y, x - s * len, y, (small ? 1.8 : .7 + r() * 1.2) * U) } }
    if (kind === 'down') { const N = small ? 12 : 34; for (let i = 0; i < N; i++) { const x = W * (.05 + .9 * (i + r() * .6) / N), y0 = o.fit?.top ? o.fit.top * .4 : 0; let y = y0; while (y < H * .7 && !hit(x, y)) y += U; const len = Math.min(y - y0, H * (.2 + r() * .32)); if (len < 4 * U) continue; spike(g, x, y0, x, y0 + len, (small ? 1.7 : .6 + r() * 1) * U) } }
    g.restore(); at_level(g, I, b, o.lv ?? 2); return b
  },
  mood(g, W, H, I, o) {
    const U = unit(W, H), h = head(I, o.flip), D = h.side || 1, b = fit(I, W, H, { pad: .08, top: Math.max(H * .15, o.fit?.top || 0), x: D > 0 ? .42 : .58 }), s = clamp(Math.min(b.w, b.h) * .13, 7 * U, 13 * U), id = o.kind || 'angry'; at_level(g, I, b, o.lv ?? 2); const hit = guard(I, b, W, H, 0); let x = D > 0 ? b.x + h.r * b.w + s * .75 : b.x + h.l * b.w - s * .75, y = b.y + h.y * b.h - s * .25; x = clamp(x, s * 1.3, W - s * 1.3); y = Math.max(s * 1.25, y); for (let i = 0; i < 26 && [[-.9, .8], [-.9, 0], [0, .9], [-.4, .5], [.6, .8]].some(([p, q]) => hit(x + p * s, y + q * s)); i++) { if (D > 0 ? x < W - s * 1.4 : x > s * 1.4) x += D * s * .1; if (y > s * 1.2) y -= s * .1 } mark(g, id, x, y, s, Math.max(1.3, U * .95)); return b
  },
  four(g, W, H, I, o) {
    const U = unit(W, H), wide = W > H * 2.1, m = 3 * U, gap = 3 * U, top = o.fit?.top ? o.fit.top * .35 : 0, cw = wide ? (W - 2 * m - 3 * gap) / 4 : (W - 2 * m - gap) / 2, ch = Math.min(wide ? H - 2 * m : (H - top - 2 * m - gap) / 2, cw * 1.15), oy = top + (H - top - (wide ? ch : 2 * ch + gap)) / 2, F = Array.from({ length: 4 }, (_, i) => wide ? { x: m + i * (cw + gap), y: oy, w: cw, h: ch } : { x: m + i % 2 * (cw + gap), y: oy + (i > 1 ? ch + gap : 0), w: cw, h: ch }), r = rnd(5), lw = Math.max(1.2, U * .8)
    const inside = (f, d) => { g.save(); g.beginPath(); g.rect(f.x, f.y, f.w, f.h); g.clip(); g.translate(f.x, f.y); d(f.w, f.h); g.restore() }, lv = o.lv ?? 2, h = head(I)
    inside(F[0], (w, e) => { const b = fit(I, w, e, { pad: .1, low: true, k: .62, x: .2 }); b.y -= e * .06; at_level(g, I, b, lv); pen(g, lw * .8); g.beginPath(); g.moveTo(w * .04, b.y + b.h + 1); g.lineTo(w * .96, b.y + b.h + 1 + U * .5); g.stroke() })          // 一：远远的，它站在那里
    inside(F[1], (w, e) => { const z = Math.min(Math.max(w / I.w, e / I.h) * (I.h > I.w * 1.2 ? 1.02 : .95) * (I.h > I.w ? 1 : 1.25), e / (I.h * .56)), b = { w: I.w * z, h: I.h * z }; b.x = b.w < w ? (w - b.w) / 2 : clamp(w / 2 - h.x * b.w, w - b.w, 0); b.y = e * .1 - h.y * b.h; at_level(g, I, b, lv) })          // 二：凑近，只看头那一边
    pen(g, lw); for (const f of F) { g.beginPath(); const q = () => (r() - .5) * U * .7; g.moveTo(f.x + q(), f.y + q()); g.lineTo(f.x + f.w + q(), f.y + q()); g.lineTo(f.x + f.w + q(), f.y + f.h + q()); g.lineTo(f.x + q(), f.y + f.h + q()); g.closePath(); g.stroke() }
    g.save(); g.fillStyle = SOFT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${Math.round(Math.min(cw * .15, 26))}px Line, sans-serif`; if (W > 200) { g.fillText('接着呢？', F[2].x + cw / 2, F[2].y + ch / 2); g.fillText('最后呢？', F[3].x + cw / 2, F[3].y + ch / 2) } else for (const f of F.slice(2)) mark(g, 'ask', f.x + cw / 2, f.y + ch / 2, ch * .22, Math.max(1, U)); g.restore(); return { x: m, y: oy, w: W - 2 * m, h: wide ? ch : 2 * ch + gap }
  },
}
