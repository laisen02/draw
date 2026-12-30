// 翻开看看：一个月以后的样子。一条能拉的长卷，纸有折痕；雨和夜一笔一笔画上去，绕开线上的人
import { INK, clamp, lerp, smooth, out, inn, rng, canvas, loadImg, card, shrink, wobble, penLine, paperTile, flip } from './line.js'
const PWU = 100, PHU = 142, BASE = 112, N = 17, WHITE = '#fbfcfa', DESK = [219, 225, 222], PAPERRGB = [244, 246, 243]
// [谁, 左边 x, 高, 离地多高]。一页宽 100
const CAST = [
  ['mouse', 54, 7], ['owl', 126, 30], ['hare', 206, 26], ['poodle', 270, 34],
  ['elephant', 313, 58], ['mouse', 385, 7], ['doctor', 410, 62],
  ['swallows', 512, 17, 62], ['packhorse', 503, 16], ['spotdog', 538, 34],
  ['coblenz', 606, 84], ['lautrec', 668, 19], ['callothat', 756, 58], ['soldier', 790, 78], ['bottles', 870, 44], ['tiger', 832, 34],
  ['gulls', 924, 17, 74], ['whale', 930, 46], ['balloon', 1002, 50, 46],
  ['snailtamer', 1050, 88], ['carriage', 1146, 24], ['trot', 1203, 50], ['stilts', 1290, 66], ['hathorse', 1346, 64], ['baker', 1398, 72], ['elesnail', 1466, 30], ['dancers', 1545, 60], ['tail_cat', 1672.5, 13, 8]]
const wob = wobble(N * PWU, .3, 23)
const ground = x => BASE - 26 * Math.exp(-Math.pow((x - 556) / 33, 2)) + smooth(914, 930, x) * (1 - smooth(1036, 1050, x)) * Math.sin(x / 3.9) * 1.5 + wob(x)

export function makeBook({ GUESTS, RM, wake, buzz }) {
  const G = Object.fromEntries(GUESTS.map(g => [g.id, g])); G.tail_cat = { id: 'tail_cat', w: 720, h: 344, foot: 1, one: true }
  let W, H, dpr, S, pw, ph, X0, Y0, x = 0, v = 0, drag = null, pages = [], t = 0, own = null, items = [], gen = 0, glide = 0, tilePat = null
  const api = { mode: '', state: {} }
  const minX = () => Math.min(0, W - X0 * 2 - N * pw)
  function open(w, h, d, lineY, owns, keep) {
    const f = keep && pages.length ? x / pw : 0; W = w; H = h; dpr = Math.min(d, 2.5); const top = 54, room = lineY - top - 14
    ph = Math.min(room, W * .98, 620); pw = ph * PWU / PHU; S = ph / PHU; X0 = Math.min(26, W * .06); Y0 = top + (room - ph) * .5; api.mode = keep ? api.mode : ''
    own = owns[0] || null; items = CAST.filter(c => !(own && c[0] === 'tail_cat')).map(([id, x, h, air]) => ({ g: G[id], x, h, w: h * G[id].w / G[id].h, air: air || 0 }))
    if (own) { const h = clamp(own.hh / (3.1), 16, 70); items.push({ own, x: 1650 - h * own.ww / own.hh / 2, h, w: h * own.ww / own.hh, air: own.yoff ? 40 : 0 }) }
    x = f * pw; v = 0; drag = null; pages = Array.from({ length: N }, (_, i) => ({ i, base: blank(i), w: null, old: null, mask: null, ready: false, a: 0, again: api.mode })); gen++; fill(gen); if (!keep) { t = 0; glide = RM ? 0 : 1; gt = 0 } else t = 1
  }
  let gt = 0
  function toPage(i, c) { const g = c.getContext('2d'); g.setTransform(S * dpr, 0, 0, S * dpr, -i * PWU * S * dpr, 0); return g }
  function blank(i) { const c = canvas(pw * dpr, ph * dpr), g = c.getContext('2d'); g.fillStyle = WHITE; g.fillRect(0, 0, c.width, c.height); g.fillStyle = g.createPattern(paperTile(dpr), 'repeat'); g.save(); g.translate(-i * 77 * dpr, 0); g.fillRect(i * 77 * dpr, 0, c.width, c.height); g.restore(); const p = toPage(i, c); lineOn(p, i); return c }
  function lineOn(g, i) { g.save(); const k = 1 / S; g.scale(k, k); penLine(g, (i * PWU - 2) * S, ((i + 1) * PWU + 2) * S, X => ground(X * k) * S, clamp(S * .62, 1.5, 2.3), INK, 5); g.restore() }
  const at = it => ({ x: it.x, y: (it.air ? BASE - it.air : ground(it.x + it.w * (it.g?.id === 'coblenz' ? .1 : .5))) - (it.own ? it.own.foot : it.g.foot) * it.h + (it.air ? 0 : .4) })
  async function pic(it) {
    if (it.c) return it.c; const w = it.w * S * dpr, h = it.h * S * dpr
    if (it.own) { it.body = it.own.body; return it.c = card(it.own.img, it.own.body, w, h, WHITE) }
    if (it.g.one) { const im = await loadImg(it.g.id); it.body = im; return it.c = shrink(im, w, h) }
    const turn = i => it.g.flip ? (i.flipped ||= flip(i)) : i, k = it.h * S < it.g.fh / 3 * .8 ? '.f' : w > it.g.rw * 1.3 ? '' : '.r', [ink, body] = (await Promise.all([loadImg(it.g.id + k), loadImg(it.g.id + '.b')])).map(turn); it.body = body; return it.c = card(ink, body, w, h, WHITE)
  }
  async function fill(my) {
    for (const p of pages) {
      const mine = items.filter(it => it.x < (p.i + 1) * PWU + 2 && it.x + it.w > p.i * PWU - 2); try { for (const it of mine) await pic(it) } catch {} if (my !== gen) return
      const g = toPage(p.i, p.base); g.imageSmoothingQuality = 'high'; for (const it of mine) if (it.c) { const q = at(it); g.drawImage(it.c, q.x, q.y, it.w, it.h) }
      // 哪里有人：雨和夜要绕开
      const m = canvas(200, 284), k = m.getContext('2d', { willReadFrequently: true }); k.setTransform(2, 0, 0, 2, -p.i * 200, 0); for (const it of mine) if (it.body) { const q = at(it), r = .9; for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) k.drawImage(it.body, q.x + a, q.y + b, it.w, it.h) }
      p.mask = k.getImageData(0, 0, 200, 284).data; p.ready = true; wake()
    }
  }
  // ——— 天气：一笔一笔 ———
  const MOON = { x: 981, y: 21, r: 8 }, STARS = [[1036, 22], [1068, 14], [1163, 40], [1181, 18], [226, 26], [262, 48], [341, 20], [488, 30], [651, 14], [742, 40], [772, 22], [868, 30], [914, 12], [1264, 30], [1337, 18], [1446, 24], [1528, 38], [1582, 18], [134, 30], [72, 44], [30, 22]]
  const free = (p, X, Y, night) => { if (Y < 2 || Y > ground(X) - 1.3) return false; const u = Math.round((X - p.i * PWU) * 2), w = Math.round(Y * 2); if (u < 0 || u > 199) return false; if (p.mask[(w * 200 + u) * 4 + 3] > 60) return false; if (night) { if (Math.hypot(X - MOON.x, Y - MOON.y) < MOON.r) return false; for (const s of STARS) if (Math.abs(X - s[0]) < 1.5 && Math.hypot(X - s[0], Y - s[1]) < 1.35) return false } return true }
  function cut(p, x0, y0, ang, L, bow, w, o, list, night) { // 一笔，碰到人就断开
    const dx = Math.cos(ang), dy = Math.sin(ang); let run = null; const n = Math.ceil(L / .55)
    for (let i = 0; i <= n; i++) { const u = i / n, b = Math.sin(u * Math.PI) * bow, X = x0 + dx * L * u - dy * b, Y = y0 + dy * L * u + dx * b; if (i < n && free(p, X, Y, night)) (run ||= []).push(X, Y); else if (run) { if (run.length > 5) list.push({ o, w, r: run }); run = null } }
  }
  function rain(p) {
    const list = [], A = Math.PI * .655 // 相邻的页也算进来，雨才能跨过折痕
    for (const q of [p.i - 1, p.i, p.i + 1]) { const r = rng(900 + q * 13); for (let k = 0; k < 15; k++) { const cx = q * PWU + (k % 5) * 20 + r() * 17, cy = -8 + (k / 5 | 0) * 33 + r() * 22, n = 3 + r() * 6 | 0, gap = 1.9 + r() * 1.7, o0 = (k % 5) * .13 + r() * .3; for (let i = 0; i < n; i++) cut(p, cx + i * gap + r() * .8, cy + (r() - .5) * 20, A + (r() - .5) * .02, 12 + r() * 25, 0, .28 + r() * .26, o0 + i * .014 + r() * .03, list) } }
    return list.sort((a, b) => a.o - b.o)
  }
  // 夜：三层交叉的短线。相邻两页的笔画也算进来，线才能跨过折痕；最后把还太白的地方补几笔
  function night(p) {
    const list = [], L0 = p.i * PWU, cov = new Uint8Array(200 * 284)
    const layer = (q, no, ang, gx, gy, len, gap, top, bot, o0, keep) => {
      const r = rng(300 + q * 71 + no * 1009), X0_ = q * PWU; let y = top - r() * gy * .6, row = 0
      while (y < bot) { const rh = gy * (.72 + r() * .6), sh = (row % 2 ? .5 : 0) * gx
        for (let x = X0_ + sh - gx * .25; x < X0_ + PWU; x += gx * (.82 + r() * .36)) {
          const z = r(), a = ang + (r() - .5) * .2, X = x + (r() - .5) * gx * .55, Y = y + (r() - .5) * rh * .7, n = Math.ceil(gx * (1.05 + r() * .5) / gap), o = o0 + (x - L0) / 420 + y / 900 + r() * .05, ln = len * (.74 + r() * .56), bow = .35 + r() * .8, sk = (r() - .5) * .5
          if (z > keep(y)) continue
          for (let i = 0; i < n; i++) cut(p, X - Math.sin(a) * i * gap + (r() - .5) * .5, Y + Math.cos(a) * i * gap * (.2 + sk) + (r() - .5) * 2.6, a + (r() - .5) * .05, ln * (.8 + r() * .4), bow, .3 + r() * .14, o + i * .0012, list, true)
        } y += rh * .92; row++ }
    }
    for (const q of [p.i - 1, p.i, p.i + 1]) {
      layer(q, 1, Math.PI * .69, 11, 11, 15, 1.16, -6, 112, 0, () => 1); layer(q, 2, Math.PI * .41, 12, 12, 15, 1.55, -6, 106, .34, y => y < 62 ? .95 : .78); layer(q, 3, Math.PI * .93, 14, 11, 17, 1.7, -4, 52, .68, y => .82 - y / 72)
    }
    const mark = s => { for (let k = 0; k < s.r.length; k += 2) { const u = Math.round((s.r[k] - L0) * 2), v = Math.round(s.r[k + 1] * 2); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const a = u + i, b = v + j; if (a >= 0 && b >= 0 && a < 200 && b < 284) cov[b * 200 + a] = 1 } } }
    list.forEach(mark); const r = rng(77 + p.i * 31)
    for (let pass = 0; pass < 2; pass++) for (let y = 0; y < 112; y += 5) for (let x = 0; x < 100; x += 5) { let n = 0, c = 0; for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { const u = x * 2 + i, v = y * 2 + j; if (u > 199 || v > 283 || !free(p, L0 + u / 2, v / 2, true)) continue; n++; c += cov[v * 200 + u] } if (n < 30 || c / n > .62) continue
      const a = Math.PI * (pass ? .5 : .62) + (r() - .5) * .2, from = list.length, m = 3 + (c / n < .4 ? 2 : 0); for (let i = 0; i < m; i++) cut(p, L0 + x + 1 + i * 1.15 + r() * 1.4, y - 2 + r() * 3, a, 7 + r() * 5, .4, .26 + r() * .12, 1 + y / 600 + r() * .1, list, true); for (let i = from; i < list.length; i++) mark(list[i]) }
    return list.sort((a, b) => a.o - b.o)
  }
  function weather(m) { if (m === api.mode) return m; api.mode = m; for (const p of pages) { if (p.w) p.old = { c: p.w.c, a: 1 }; p.w = null; p.again = '' } buzz?.(5); wake(); return m }
  function rainStep(p, dt) {
    if (!p.w) { const c = canvas(pw * dpr, ph * dpr); p.w = { c, g: toPage(p.i, c), list: api.mode === 'rain' ? rain(p) : night(p), i: 0, t: 0 }; p.w.g.lineCap = 'round'; p.w.g.lineJoin = 'round'; p.w.g.strokeStyle = INK }
    const w = p.w; if (w.i >= w.list.length) return false
    w.t += dt / (RM || p.again === api.mode ? 1 : api.mode === 'rain' ? 2300 : 3400); const to = Math.min(w.list.length, Math.ceil(w.list.length * Math.min(1, w.t)))
    for (; w.i < to; w.i++) { const s = w.list[w.i], g = w.g, r = s.r; g.lineWidth = Math.max(s.w, .85 / S); g.beginPath(); g.moveTo(r[0], r[1]); if (r.length < 12) for (let k = 2; k < r.length; k += 2) g.lineTo(r[k], r[k + 1]); else { const m = (r.length >> 2) * 2; g.quadraticCurveTo(r[m] * 2 - (r[0] + r[r.length - 2]) / 2, r[m + 1] * 2 - (r[1] + r[r.length - 1]) / 2, r[r.length - 2], r[r.length - 1]) } g.stroke() }
    return true
  }
  function step(now, dt) {
    let b = false; if (t < 1 && !closing) { t = Math.min(1, t + dt / (RM ? 1 : 820)); b = true }
    if (!drag) { if (glide && t === 1) { gt += dt; const k = clamp(gt / 3600, 0, 1); x = -pw * 1.5 * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); if (k === 1) glide = 0; b = true } else if (Math.abs(v) > .008) { x += v * dt; v *= Math.exp(-dt / 880); b = true } else v = 0
      const m = minX(); if (x > 0) { x *= Math.exp(-dt / 90); v = 0; if (x < .4) x = 0; b = true } if (x < m) { x = m + (x - m) * Math.exp(-dt / 90); v = 0; if (m - x < .4) x = m; b = true } }
    for (const p of pages) { const X = X0 + x + p.i * pw, vis = X < W + 20 && X + pw > -20; if (p.w && (X < -pw * 4 || X > W + pw * 3)) { p.w.c.width = 0; p.w = null; p.again = api.mode } if (p.old) { p.old.a -= dt / 380; if (p.old.a <= 0) p.old = null; b = true } if (vis && api.mode && p.ready && t === 1) b = rainStep(p, dt) || b }
    api.state = { x, page: -x / pw, mode: api.mode, ready: pages.filter(p => p.ready).length, drawn: pages.filter(p => p.w && p.w.i >= p.w.list.length).length }
    return b || !!drag
  }
  function draw(ctx, now) {
    const k = out(t), c = DESK.map((d, i) => Math.round(lerp(PAPERRGB[i], d, smooth(0, 1, k)))), full = ctx.getTransform().a; ctx.fillStyle = 'rgb(' + c + ')'; ctx.fillRect(0, 0, W, H)
    ctx.save(); const z = lerp(1.9, 1, k), by = Y0 + BASE * S; ctx.globalAlpha = smooth(0, .5, k); ctx.translate(W / 2, by); ctx.scale(z, z); ctx.translate(-W / 2, -by)
    const Z = Math.max(3, ph * .011), L = X0 + x, R = L + N * pw, a = Math.max(-30, L), b = Math.min(W + 30, R); const A0 = ctx.globalAlpha
    const sh = ctx.createLinearGradient(0, Y0 + ph, 0, Y0 + ph + 26); sh.addColorStop(0, 'rgba(50,70,72,.20)'); sh.addColorStop(.3, 'rgba(50,70,72,.08)'); sh.addColorStop(1, 'rgba(50,70,72,0)'); ctx.fillStyle = sh; ctx.fillRect(a, Y0 + ph, b - a, 26 + Z)
    for (const p of pages) { const X = L + p.i * pw; if (X > W + 40 || X + pw < -40) continue; const o = p.i % 2
      ctx.save(); ctx.transform(1, (o ? -Z : Z) / pw, 0, 1, X, Y0 + (o ? Z : 0)); const q = 1 / full, w = Math.ceil(pw * full) * q + q * .6
      ctx.drawImage(p.base, 0, 0, w, ph); if (p.old) { ctx.globalAlpha = A0 * Math.max(0, p.old.a); ctx.drawImage(p.old.c, 0, 0, w, ph); ctx.globalAlpha = A0 } if (p.w) ctx.drawImage(p.w.c, 0, 0, w, ph);
      const g = ctx.createLinearGradient(0, 0, pw, 0); if (o) { g.addColorStop(0, 'rgba(64,84,92,.17)'); g.addColorStop(.07, 'rgba(64,84,92,.075)'); g.addColorStop(1, 'rgba(64,84,92,.03)') } else { g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.93, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.38)') } ctx.fillStyle = g; ctx.fillRect(0, 0, w, ph); ctx.restore() }
    ctx.restore()
  }
  let closing = false
  Object.assign(api, { open(...a) { closing = false; open(...a) }, step, draw, weather, nudge(d) { glide = 0; v = clamp(v + d / 620, -2.6, 2.6); wake() },
    down(id, p) { glide = 0; v = 0; drag = { id, x: p.x, x0: x, h: [] }; wake() }, move(id, p, tm) { if (!drag || drag.id !== id) return; x = drag.x0 + p.x - drag.x; const m = minX(); if (x > 0) x *= .35; if (x < m) x = m + (x - m) * .35; drag.h.push([tm, p.x]); while (drag.h.length > 2 && tm - drag.h[0][0] > 90) drag.h.shift(); wake() },
    up(id, tm) { if (!drag || drag.id !== id) return; const h = drag.h; drag = null; if (h.length > 1) { const a = h[0], b = h[h.length - 1]; v = tm - b[0] > 80 ? 0 : clamp((b[1] - a[1]) / Math.max(16, b[0] - a[0]), -3.2, 3.2) } wake() },
    async close(tween) { closing = true; const t0 = t; await tween(520, k => { t = t0 * (1 - k) }, inn); gen++; for (const p of pages) { p.base.width = 0; if (p.w) p.w.c.width = 0 } pages = []; items = []; api.mode = '' } })
  return api
}
