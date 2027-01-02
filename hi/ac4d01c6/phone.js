// The phone beside the paper: the tool itself, page after page, out of pictures taken of it (test/appscreens.mjs, make/phone.py); only the blue line is drawn live.
// One rule: the phone moves first. A button is pressed, something appears on the phone, and a moment later the pen does it on the paper.
// Measures inside the glass are those of the tool: 320 wide, 696 high (32 for the clock, 664 for the page). The body around it: 344 by 720.
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = t => (t = clamp(t), t * t * (3 - 2 * t)), PI = Math.PI
export const BODY = { w: 344, h: 720, b: 12 }, GLASS = { w: 320, h: 696, bar: 32 }, INK = '#2447c4', BG = '#f4f6f3', PAPER = '#fbfbf8'
const AHEAD = .40, RUN = .34          // one line, a bit at a time: so long before the pen the dot sets off, so long it runs; then it stands still
export const LATER = '#8a877f', DONE = '#181716'          // the tool's three colours: grey, what is still to come; black, what is drawn; blue, what to draw now

export function phone(el, { dir, map, lang, data }) {
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), I = {}, want = new Set(); let K = 1, D = 1, again = () => 0, L = [], P = [], S = null, B = null
  // pictures are fetched when they are needed, or a little earlier (near())
  const img = n => { if (I[n]) return I[n]; const i = I[n] = new Image(); i.decoding = 'async'; i.onload = () => { i.ok = true; again() }; i.src = dir + n; return i }, put = (n, x, y, w, h) => { const i = img(n); if (i.ok) g.drawImage(i, x, y, w, h); return i.ok }, file = n => `${n}-${lang}.webp`

  // ---- the pages ----  a page to draw from: the head, the picture, what the tool says, the buttons. Seen whole (wide screens) everything stands where the tool has put it. On an upright screen the upper part of the phone is out of sight: then the picture stands between what can be seen and the buttons, as large as it may, and if there is little room the sentence stays away
  const near0 = (r, dy) => r && [r[0], r[1] + dy, r[2], r[3]]
  function drawPage(n, vt, pic) {
    const m = map[n], [bx, by, w, h] = m.box; if (el.wide) { put(file(n + '.full'), 0, GLASS.bar, 320, 664); g.save(); g.translate(bx, GLASS.bar + by); pic ? pic(w, h, 1) : put(n + '.pic.webp', 0, 0, w, h); g.restore(); return Object.fromEntries(Object.entries(m.at).map(([k, r]) => [k, near0(r, GLASS.bar)])) }
    const C = m.ctl[1] - m.ctl[0], Y = m.say[1] - m.say[0], low = GLASS.h - C, seen = Math.min(GLASS.h, el.low || GLASS.h), full = clamp((seen - 200) / 110); g.globalAlpha *= full; if (full) put(file(n + '.head'), 0, GLASS.bar, 320, m.head); g.globalAlpha = el.alpha; const top = Math.max(GLASS.bar + 2 + (m.head + 4) * full, vt + 12), say = low - Y - top > 190; put(file(n + '.ctl'), 0, low, 320, C); if (say) put(file(n + '.say'), 0, low - Y - 4, 320, Y)
    const z = Math.min(low - (say ? Y + 4 : 0) - 8, Math.max(top + 40, seen - 10)), k = Math.min((z - top) / h, 290 / w, 1.25); g.save(); g.translate(160 - w * k / 2, top + ((z - top) - h * k) * .5); g.scale(k, k); pic ? pic(w, h, k) : put(n + '.pic.webp', 0, 0, w, h); g.restore(); return Object.fromEntries(Object.entries(m.at).map(([k, r]) => [k, near0(r, low - m.ctl[0])])) }
  // a page to look at: one picture, moved up or down so that the part that matters can be seen
  function lookPage(n, vt, move = null) { const m = map[n], y = move !== null ? move : Math.min(0, Math.max(GLASS.h - GLASS.bar - m.h, vt > 30 ? vt + 8 - GLASS.bar - m.from : 0)); if (move === null && vt > 30) { const d = Math.min(vt + 8 - GLASS.bar - m.from, m.to ? GLASS.h - 6 - GLASS.bar - m.to : 1e9); put(file(n), 0, GLASS.bar + d, 320, m.h); return [0, d] } put(file(n), 0, GLASS.bar + y, 320, m.h); return [0, y] }

  // ---- the blue line ----
  const path = (q, w, h) => q.map(p => [p[0] * w, p[1] * h]), runOf = q => q.run ||= q.reduce((o, p, i) => (o.push(i ? o[i - 1] + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0), o), [])
  function trail(q, a, b, k, width = 2.7, col = INK) { const R = runOf(q), A = R.at(-1) * clamp(a), Z = R.at(-1) * clamp(b); let i = 0; while (i < q.length - 2 && R[i + 1] < A) i++; const at = d => { let j = 0, z = q.length - 1; while (z - j > 1) { const m = (j + z) >> 1; R[m] <= d ? j = m : z = m } const f = (d - R[j]) / (R[j + 1] - R[j] || 1); return [q[j][0] + (q[j + 1][0] - q[j][0]) * f, q[j][1] + (q[j + 1][1] - q[j][1]) * f] }; g.strokeStyle = col; g.lineWidth = width / k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...at(A)); for (i++; i < q.length && R[i] < Z; i++) g.lineTo(...q[i]); const e = at(Z); g.lineTo(...e); g.stroke(); return e }
  const dot = (p, k, r = 5, pulse = 0) => { if (pulse) { g.fillStyle = `rgba(36,71,196,${.22 * (1 - pulse)})`; g.beginPath(); g.arc(p[0], p[1], (r + 11 * pulse) / k, 0, 7); g.fill() } g.fillStyle = INK; g.beginPath(); g.arc(p[0], p[1], r / k, 0, 7); g.fill() }

  const ring = (p, k, r = 4.3) => { g.beginPath(); g.arc(p[0], p[1], r / k, 0, 7); g.fillStyle = BG; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8 / k; g.stroke() }
  const ONE = data.one, FOX = data.fox
  // the cat, bit n (1 …): where the dot is in it at the moment T
  const sets = n => n === 1 ? B.one.parts[0][0] - AHEAD - .12 : B.one.parts[n - 1][0] - AHEAD
  function bit(n, vt, T) { return drawPage('one' + n, vt, (w, h, k) => { const q = ONE.px ||= path(ONE.line, w, h), a = ONE.stops[n - 1], z = ONE.stops[n], u = clamp((T - sets(n)) / RUN), e = mix(a, z, .25 * u + .75 * u * u * (3 - 2 * u)); trail(q, e, 1, k, 1.7, LATER); if (a) trail(q, 0, a, k, 2, DONE); const p = trail(q, a, e, k); if (n === 1) ring(q[0], k); dot(p, k, 6.6) }) }
  // the blue line round what is going to be drawn: once round the kitten
  function round(w, h, k, u, alpha) { const q = data.ringpx ||= data.ring.map(p => [p[0] * w, p[1] * h]); if (u <= 0 || alpha <= 0) return; const a = g.globalAlpha; g.globalAlpha = a * alpha; u = .2 * u + .8 * u * u * (3 - 2 * u); trail(q, 0, u, k, 6.5, '#fff'); const e = trail(q, 0, u, k, 3.2); if (u < 1) dot(e, k, 8 * Math.min(1, (1 - u) / .1)); g.globalAlpha = a }
  // what is on the glass.   each: (vt, T, t) → where the buttons are (at), for the finger
  const PAGE = {
    fox: (vt, T, t) => drawPage('one1', vt, (w, h, k) => { const s = Math.min(w / FOX.w, h / FOX.h), x = (w - FOX.w * s) / 2, y = (h - FOX.h * s) / 2, q = FOX.px ||= path(FOX.line, FOX.w, FOX.h), u = el.tail ?? 1; g.translate(x, y); g.scale(s, s); k *= s; trail(q, FOX.cut[0], FOX.cut[1], k, 1.7, LATER); trail(q, 0, FOX.cut[0], k, 2, DONE); trail(q, FOX.cut[1], 1, k, 2, DONE); const a = trail(q, FOX.cut[0], FOX.cut[0], k), e = trail(q, FOX.cut[0], mix(FOX.cut[0], FOX.cut[1], u), k); ring(a, k); dot(e, k, 6.6) }),          // black: drawn. Blue: the tail, now
    // the first thing that is ever in the book: Hokusai's fox, and beside it the one this visitor has just finished
    mine: (vt) => { const at = lookPage('kept-fox', vt), y = GLASS.bar + at[1], [cx, cy, cw, ch] = map['kept-fox'].card; g.fillStyle = PAPER; g.fillRect(cx + 1, y + cy + 1, cw - 2, ch - 2); el.fox && el.fox(g, cx + 5, y + cy + 6, cw - 10, ch - 12); g.fillStyle = BG; g.fillRect(cx, y + cy + ch + 4, 320 - cx, 44); g.fillStyle = INK; g.font = '12.5px system-ui, sans-serif'; g.textBaseline = 'top'; const d = new Date(), s = lang === 'zh' ? [`你，${d.getFullYear()} 年`, `${d.getMonth() + 1} 月 ${d.getDate()} 日`] : ['You,', d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })]; s.forEach((x, i) => g.fillText(x, cx, y + cy + ch + 9 + i * 17)); return {} },
    now: vt => { const [, y] = lookPage('now', vt); return { start: near0(map.now.at.start, GLASS.bar + y) } },
    flip: (vt, T) => drawPage(T > S.data.turn.b - .05 ? 'flop' : 'flip', vt, (w, h) => { const a = S.turned(T - .10); g.translate(w / 2, h / 2); g.rotate(a); put('king.webp', -w / 2, -h / 2, w, h) }),
    camera: (vt, T) => { el.view && el.view(g, T); g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, 320, 86); g.fillRect(0, 548, 320, 148); g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.beginPath(); g.arc(160, 622, 31, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(160, 622, 25.5, 0, 7); g.fill(); return { click: [129, 591, 62, 62] } },
    // the photograph turns into lines
    lines: (vt, T) => { const t0 = B.photo.t[0], u = clamp((T - t0 - 2.68) / .75); return drawPage(u > .25 ? 'lines1' : 'lines0', vt, (w, h, k) => { g.globalAlpha = el.alpha * mix(1, .10, ease(u * 1.15)); put('kitten.webp', 0, 0, w, h); g.globalAlpha = el.alpha; round(w, h, k, clamp((T - t0 - 1.92) / .68), 1 - ease(u * 2.4)); g.globalAlpha = el.alpha * clamp((u - .18) / .5); g.beginPath(); g.rect(0, 0, w, h * ease((u - .12) / .8)); g.clip(); put('kitlines.webp', 0, 0, w, h) }) },
    like: vt => drawPage('like', vt, (w, h) => put('kitlines.webp', 0, 0, w, h)),
    copy: vt => drawPage('copy', vt, (w, h) => { const [a, b, c, d] = data.lines, W = w / (c - a), H = h / (d - b); put('kitlines.webp', -a * W, -b * H, W, H) }),
    // the book: everything one has just seen being drawn, and the fox with the tail this visitor gave it
    book: vt => { lookPage('mine', vt, 0); const c = map.mine.fox; if (el.fox && c) { g.fillStyle = BG; g.fillRect(c[0] - 8, GLASS.bar + c[1] - 4, c[2] + 20, c[3] + 6); el.fox(g, c[0] - 4, GLASS.bar + c[1], c[2] + 12, c[3]) } return {} },
  }
  for (const n of ['step1', 'step2', 'step3', 'ground', 'fly']) PAGE[n] = vt => drawPage(n, vt)
  for (let n = 1; n < 7; n++) PAGE['one' + n] = (vt, T) => bit(n, vt, T)
  for (const n of ['kept-one', 'kept-straight', 'kept-flip', 'kept-fly', 'kept-photo', 'photo']) PAGE[n] ||= vt => { const [, y] = lookPage(n, vt); return Object.fromEntries(Object.entries(map[n].at || {}).map(([k, r]) => [k, near0(r, GLASS.bar + y)])) }

  // ---- the order of things ----  L: [from T, page]; P: [T, page, button] what a finger presses, just before the next page comes
  function plan(scene) {
    S = scene; B = S.beats; L = []; P = []; const on = (t, n) => L.push([t, n]), press = (t, n, k) => P.push([t, n, k]), end = (b, n, from) => { const d = (B[b].stop || B[b].draw[1]) + .28; press(d, from, 'done'); on(d + .16, n) }, o = B.one, s = B.straight, f = B.flip, y = B.fly, p = B.photo, a = p.t[0]
    on(-9, 'fox'); on(.66, el.fox ? 'mine' : 'now'); if (el.fox) on(1.66, 'now'); press(o.t[0] - .16, 'now', 'start'); on(o.t[0], 'one1'); for (let n = 2; n < 7; n++) { press(o.parts[n - 1][0] - AHEAD - .13, 'one' + (n - 1), 'next'); on(o.parts[n - 1][0] - AHEAD, 'one' + n) } end('one', 'kept-one', 'one6')
    on(s.t[0] + .30, 'step1'); press(s.parts[1][0] - .46, 'step1', 'next'); on(s.parts[1][0] - .32, 'step2'); press(s.parts[2][0] - .46, 'step2', 'next'); on(s.parts[2][0] - .32, 'step3'); end('straight', 'kept-straight', 'step3')
    on(f.t[0] + .30, 'flip'); press(S.data.turn.a - .14, 'flip', 'turn'); { const d = S.data.turn.b + .34; press(d, 'flip', 'done'); on(d + .16, 'kept-flip') }
    on(y.t[0] + .30, 'ground'); press(y.parts[1][0] - .44, 'ground', 'low'); on(y.parts[1][0] - .30, 'fly'); end('fly', 'kept-fly', 'fly')
    on(a + .30, 'photo'); press(a + .62, 'photo', 'take'); on(a + .76, 'camera'); press(a + 1.62, 'camera', 'click'); on(a + 1.80, 'lines'); on(a + 3.48, 'like'); press(a + 3.73, 'like', 'use'); on(a + 3.87, 'copy'); end('photo', 'kept-photo', 'copy'); on(B.grow.t[0] + .35, 'book') }
  const at = T => { let i = L.length - 1; while (i > 0 && L[i][0] > T) i--; return i }, FADE = .13
  const strips = n => el.wide ? [n + '.full'] : [n + '.head', n + '.say', n + '.ctl'], need = { fox: () => strips('one1'), now: () => ['now'], flip: () => [...strips('flip'), ...strips('flop')], lines: () => [...strips('lines0'), ...strips('lines1')], like: () => strips('like'), copy: () => strips('copy'), book: () => ['mine'], mine: () => ['kept-fox'], camera: () => [] }, plain = { flip: ['king.webp'], camera: ['kitten.webp'], lines: ['kitten.webp', 'kitlines.webp'], like: ['kitlines.webp'] }
  for (const n of ['step1', 'step2', 'step3', 'ground', 'fly']) { need[n] = () => strips(n); plain[n] = [n + '.pic.webp'] } for (let n = 1; n < 7; n++) need['one' + n] = () => strips('one' + n)
  const near = T => { const i = at(T); for (let j = Math.max(0, i - 1); j < Math.min(L.length, i + 4); j++) { const n = L[j][1]; const w = n + !!el.wide; if (want.has(w)) continue; want.add(w); (need[n] ? need[n]() : [n]).forEach(x => img(file(x))); (plain[n] || []).forEach(x => img(x)) } }

  return {
    plan, get ready() { return L.length > 0 }, get page() { return L.length ? L[at(el.T || 0)][1] : 'fox' }, again(f) { again = f }, near, img,
    size(k, dpr) { const w = Math.round(320 * k * dpr), h = Math.round(696 * k * dpr); K = k; D = dpr; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } },
    // vt: how much of the glass is out of sight at the top (in its own measures)
    draw(T, t, vt = 0) {
      el.T = T; near(T); const i = at(T), [from, n] = L[i], u = clamp((T - from) / FADE), old = u < 1 && i ? L[i - 1][1] : null, s = cv.width / 320; g.setTransform(s, 0, 0, s, 0, 0); g.globalAlpha = el.alpha = 1; g.fillStyle = BG; g.fillRect(0, 0, 320, 696); let A = null
      if (old) { g.save(); A = PAGE[old](vt, Math.min(T, from + FADE), t); g.restore() } if (u > 0) { g.save(); if (old) { g.globalAlpha = el.alpha = u; g.fillStyle = BG; g.fillRect(0, 0, 320, 696) } const a = PAGE[n](vt, T, t); g.restore(); el.alpha = 1; if (u >= 1 || !A) A = a }
      // the line with the clock
      const dark = n === 'camera'; g.fillStyle = dark ? '#fff' : '#17181c'; if (vt < 24) { g.font = '600 13px system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('15:20', 30, 18); g.strokeStyle = g.fillStyle; g.lineWidth = 1.2; g.globalAlpha = .55; g.beginPath(); g.roundRect(268, 12.500, 20, 10, 3); g.stroke(); g.globalAlpha = 1; g.beginPath(); g.roundRect(270, 14.500, 13, 6, 1.500); g.fill(); g.fillRect(289.500, 15.700, 1.700, 3.600) }
      // the finger: a soft round mark, and the button goes a little darker under it
      for (const [tp, pn, k] of P) { const v = (T - tp + .16) / .30; if (v <= 0 || v >= 1 || (pn !== n && pn !== old)) continue; const r = A?.[k]; if (!r) continue; const x = r[0] + Math.min(r[2] * .5, 60), y = r[1] + r[3] * .5, e = Math.sin(v * PI); g.globalAlpha = .26 * e; g.fillStyle = '#0d1020'; g.beginPath(); g.arc(x, y, 24 - 5 * e, 0, 7); g.fill(); g.globalAlpha = .5 * e; g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1 }
      if (el.blink) { g.fillStyle = `rgba(255,255,255,${el.blink})`; g.fillRect(0, 0, 320, 696) } }
  }
}
