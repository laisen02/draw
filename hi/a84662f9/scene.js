// The one long take. T is time in the drawing (0 … end). The page turns scrolling into T, the film turns a clock into T; the scene does not care.
import { paperAndPen, sheet, bend } from './ink.js'
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = t => (t = clamp(t), t * t * (3 - 2 * t)), PI = Math.PI
export async function scene(canvas, { base = '', pics = '', lang = 'en' } = {}) {
  let W = 0, H = 0, K = 1, wide = true, D = null, main = null, small = null, mine = null, eye = null, ghost = null, ghostA = 0, shake = .12, rope = null, G = paperAndPen(canvas); if (!G) return null
  const T_ = {}, img = src => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = src }), tx = async (n, f) => { if (!T_[n]) { const i = await img(pics + f); T_[n] = G.tex(i); T_[n].w = i.naturalWidth; T_[n].h = i.naturalHeight } return T_[n] }
  const sheets = {}, kind = () => W / Math.max(1, H) < .92 ? 'tall' : 'wide'
  // where the drawing may sit on the screen (fractions), so words have room
  const REG = () => wide ? { hero: [.03, .15, .50, .90], right: [.45, .09, .96, .92], left: [.04, .09, .55, .92], page: [.02, .02, .98, .98] } : { hero: [.05, .40, .97, .80], draw: [.05, Math.min(.40, 250 / H + .02), .95, .965 * safe], page: [.05, .085, .95, .80 * safe] }
  const DESK = { tall: [-60, -140, 320, 640], wide: [-310, -40, 700, 350] }, PHONE = { tall: [152, -80, 80], wide: [259, 144, 8] };          // where the phone lies: centre and turn (degrees)
  let heroReg = null, safe = 1
  let B = {}, KEY = []
  function setup(kindNow) {
    D = sheets[kindNow]; wide = kindNow === 'wide'; G.drop(main); G.drop(small); const S = D.S.filter(s => !s.lang || s.lang === lang); main = G.load(S.filter(s => !s.thin)); small = G.load(S.filter(s => s.thin)); B = Object.fromEntries(D.beats.map(b => [b.n, b]))
    D.path = S.filter(s => !s.thin && s.a < B.grow.t[0]).sort((a, b) => a.a - b.a)
    // while one drawing is being made the finished ones step back, so that nothing looks in from the side; when the camera pulls back they are all there again
    D.old = [['one'], ['flip'], ['fill'], ['blind', 'fly'], ['straight'], ['photo']].map((g, i, L) => [B[g[0]].t[0], B[g[g.length - 1]].t[1], i > 1 ? B[L[i - 1][0]].t[0] : -99]).slice(1)
    // between two drawings the hand goes away, so that the finished one can be seen, and the joke read
    const L = D.beats.filter(b => b.draw); D.rest = L.map((b, i) => [b.draw[1] + .12, (L[i + 1] ? L[i + 1].draw[0] : B.grow.t[0] + .25) - .08])
  }
  const fit = (box, reg, pad = 1, rot = 0) => { const w = box[2] - box[0], h = box[3] - box[1], z = Math.min((reg[2] - reg[0]) * W / w, (reg[3] - reg[1]) * H / h) * pad; return { x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, z, sx: (reg[0] + reg[2]) / 2 * W, sy: (reg[1] + reg[3]) / 2 * H, rot } }
  // which side the words are on (wide screens): always the side the pen has not been to yet
  const SIDE = { one: 'left', flip: 'left', blind: 'left', fly: 'left', straight: 'left', fill: 'right', photo: 'left' }
  function keys() {
    const R = REG(), L = []; const f = D.fox, hb = [f[0] + f[2] * .02, f[1] + f[3] * .02, f[0] + f[2] * 1.16, f[1] + f[3] * .80]; const hero = fit(hb, heroReg || R.hero); L.push({ n: 'hero', t: 0, v: hero }, { n: 'hero', t: .35, v: hero })
    for (const b of D.beats) {
      const [a, e] = b.t, d = e - a; if (b.n === 'root') continue
      if (b.box) { const reg = wide ? R[SIDE[b.n] || 'right'] : R.draw, box = b.box, turned = L.length && L[L.length - 1].v.rot >= PI ? 2 * PI : 0, v = fit(box, reg, .97, turned), v2 = { ...v, z: v.z * 1.03 }
        if (b.n === 'flip') { L.push({ n: b.n, t: a + d * .20, v }, { n: b.n, t: b.draw[1] + d * .03, v: v2 }, { n: 'flop', t: b.draw[1] + d * .22, v: fit(box, wide ? R.right : R.draw, .98, PI) }, { n: 'flop', t: e, v: fit(box, wide ? R.right : R.draw, 1, PI) }) } else L.push({ n: b.n, t: a + d * .24, v }, { n: b.n, t: e - d * .02, v: v2 }) }
      if (b.n === 'grow') { const pg = wide ? [-200, 0, 200, 270] : [0, 0, 200, 264], v = fit(pg, R.page, 1, 2 * PI); L.push({ n: b.n, t: a + d * .80, v }, { n: b.n, t: e, v: { ...v, z: v.z * .99 } }) }
      if (b.n === 'desk') { const [x, y, w, h] = DESK[wide ? 'wide' : 'tall']; let v; if (wide) { const z = Math.max(W / w, H / h, Math.min(W / 560, H / 310)); v = { x: 40, y: 135, z, sx: W / 2, sy: H / 2, rot: 2 * PI } } else { const z = Math.max(W / (w - 8), H / (h - 6), Math.min(W / 226, (H * safe - (W >= 700 ? 380 : 232)) / 324)), room = H * safe - 320 * z - 172, top = -clamp(room, 40, 118 * z) / z; v = { x: 102, y: top, z, sx: W / 2, sy: 0, rot: 2 * PI } } L.push({ n: b.n, t: a + d * .72, v }, { n: b.n, t: e, v }) }
    }
    KEY = L
  }
  function camera(T) { let i = KEY.findIndex(k => k.t > T); if (i < 0) return { ...KEY[KEY.length - 1].v }; if (i === 0) return { ...KEY[0].v }; const a = KEY[i - 1], b = KEY[i], u = ease((T - a.t) / (b.t - a.t || 1)), A = a.v, Z = b.v; return { x: mix(A.x, Z.x, u), y: mix(A.y, Z.y, u), z: Math.exp(mix(Math.log(A.z), Math.log(Z.z), u)), sx: mix(A.sx, Z.sx, u), sy: mix(A.sy, Z.sy, u), rot: mix(A.rot, Z.rot, u) } }
  const hold = n => (KEY.filter(k => k.n === n).pop() || KEY[0]).v, toScreen = (c, p) => { const x = (p[0] - c.x) * c.z, y = (p[1] - c.y) * c.z, a = Math.cos(c.rot), s = Math.sin(c.rot); return [x * a - y * s + c.sx, x * s + y * a + c.sy] }, toWorld = (c, q) => { const x = q[0] - c.sx, y = q[1] - c.sy, a = Math.cos(c.rot), s = Math.sin(c.rot); return [(x * a + y * s) / c.z + c.x, (-x * s + y * a) / c.z + c.y] }
  // the pen: where the tip is at T, and how far it is off the paper. Along a stroke it goes by length, exactly as ink.js times the ink (by point number it ran ahead of its own line, or behind it)
  const run = q => q.run ||= q.reduce((o, p, i) => (o.push(i ? o[i - 1] + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0), o), []), along = (q, v) => { const n = q.length; if (n < 2) return 0; const R = run(q), d = clamp(v) * R[n - 1]; let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; R[m] <= d ? lo = m : hi = m } return lo + (R[hi] > R[lo] ? (d - R[lo]) / (R[hi] - R[lo]) : 0) }
  function tip(T) {
    const P = D.path; let lo = 0, hi = P.length - 1; if (rope && T < rope.b) { const u = along(rope.p, (T - rope.a) / (rope.b - rope.a)), i = Math.min(rope.p.length - 2, u | 0), f = u - i; return [mix(rope.p[i][0], rope.p[i + 1][0], f), mix(rope.p[i][1], rope.p[i + 1][1], f), 0] } if (!P.length || T < P[0].a) return null; while (lo < hi) { const m = (lo + hi + 1) >> 1; P[m].a <= T ? lo = m : hi = m - 1 } const s = P[lo], q = s.p
    if (T <= s.b) { const u = along(q, (T - s.a) / (s.b - s.a || 1)), i = Math.min(q.length - 2, u | 0), f = u - i; return i < 0 ? [q[0][0], q[0][1], 0] : [mix(q[i][0], q[i + 1][0], f), mix(q[i][1], q[i + 1][1], f), 0] }
    const e = q[q.length - 1], n = P[lo + 1]; if (!n) return [e[0], e[1], 1]; const u = clamp((T - s.b) / (n.a - s.b || 1)), k = ease(u), far = Math.hypot(n.p[0][0] - e[0], n.p[0][1] - e[1]); return [mix(e[0], n.p[0][0], k), mix(e[1], n.p[0][1], k), Math.sin(u * PI) * clamp(far / 40, .05, 1)]
  }
  const awayAt = T => { for (const [a, z] of D.rest) if (T > a && T < z) return ease((T - a) / .45) * ease((z - T) / .5); return 0 }
  const oldAt = T => { const g = B.grow.t[0]; for (const [a, z, b] of D.old) if (T >= a && T < z) return [a, 1 - ease((T - a) / Math.min(.9, (z - a) * .2)), b]; return T >= g && T < g + .8 ? [B.photo.t[0], ease((T - g) / .8), -99] : null }
  // the camera pulls back and the pen races along the tail, from side to side, all the way to its tip; then it is put down
  const NIB = { wide: [215, 26], tall: [47, 187] }
  function race(T) {
    const [a, b] = B.grow.t, d = b - a, S = D.spine, u = clamp(((T - a) / d - .03) / .75), f = u * (S.length - 1), i = Math.min(S.length - 2, f | 0), k = f - i, q = [0, 1, 2].map(j => mix(S[i][j], S[i + 1][j], k)), tx = S[i + 1][0] - S[i][0], ty = S[i + 1][1] - S[i][1], l = Math.hypot(tx, ty) || 1, w = Math.sin(u * 70) * q[2] * .84 * clamp((1 - u) * 9)
    const p = [q[0] - ty / l * w, q[1] + tx / l * w, 0], v = ease((T - (a + d * .79)) / (B.desk.t[0] + .5 - (a + d * .79))), n = NIB[wide ? 'wide' : 'tall']; return v ? [mix(p[0], n[0], v), mix(p[1], n[1], v), Math.sin(v * PI) * 1.6] : p
  }
  function tipSoft(T) { let x = 0, y = 0, l = 0, n = 0; for (let i = -3; i <= 3; i++) { const p = tip(T + i * .012); if (p) { const w = 4 - Math.abs(i); x += p[0] * w; y += p[1] * w; l += p[2] * w; n += w } } return n ? [x / n, y / n, l / n] : null }
  let now = { T: 0, cam: null }
  const lit = (kd, a = 1) => { if (T_.screen && T_['desk-' + kd]) { const [x, y, q] = PHONE[kd]; G.picture(T_.screen, x, y, 67.2 * 422 / 414, 146.2 * 908 / 900, { px: .5, py: .5, turn: q * PI / 180, a }) } }
  function render(T, { pen = null, penA = 1, extra = null, lean = 0 } = {}) {
    const c = camera(T), k = { x: c.x, y: c.y, px: c.z * K, rot: c.rot, cx: c.sx * K, cy: c.sy * K }; now = { T, cam: c }; G.begin(k); const kd = wide ? 'wide' : 'tall'; const g = B.grow.t[0], tab = clamp((T - g - .05) / .5); G.desk(T_['light-' + kd] && T_['desk-' + kd], DESK[kd], D.page, T_['light-' + kd], tab)          // no table before the camera pulls back: that is the surprise
    if (tab) lit(kd, tab); if (T_.fox) G.picture(T_.fox, ...D.fox, { mul: true })
    const old = oldAt(T); G.strokes([main], T, 1, shake, old); G.strokes([mine, eye, extra], T, 1, 0, old); if (T > B.grow.t[0]) G.strokes([small], T, .62, shake)
    if (ghost && ghostA > 0) G.strokes([ghost], 1e9, ghostA)
    // the held pen stands upright on the screen however the sheet is turned: offsets are given on the screen and turned back onto the paper
    const down = B.desk.t[0] + .5, last = D.rest[D.rest.length - 1], racing = T > (last[0] + last[1]) / 2, p = pen || (T < down + .25 ? racing ? race(T) : tipSoft(T) : null), cs = Math.cos(c.rot), sn = Math.sin(c.rot), on = (x, y) => [x * cs + y * sn, y * cs - x * sn]
    if (p && T_.pen && penA > 0) {
      const s = 140 * (wide ? .80 : .54), a = penA * (1 - clamp((T - down) / .22)), l = p[2] || 0, go = pen ? 0 : awayAt(T), [gx, gy] = lean ? on(go * H * .30 / c.z, go * H * 1.1 / c.z) : on(go * W * .75 / c.z, go * H * .95 / c.z), [ax, ay] = on(l * 5, l * 5), [bx, by] = on(-l * 1.5, -l * 5), x = p[0] + gx, y = p[1] + gy
      if (a > 0 && go < .995) { G.picture(T_.penshadow, x + ax, y + ay, s, s, { px: .1429, py: .1429, a: a * (1 - .35 * Math.min(1, l)), turn: -c.rot + lean }); G.picture(T_.pen, x + bx, y + by, s * (1 + l * .05), s * (1 + l * .05), { px: .1429, py: .1429, a, turn: -c.rot + lean }) }
    }
    if (T_.penlie && T > down) { const u = clamp((T - down) / .22), [x, y] = wide ? [213.5, 98] : [47, 187]; G.picture(T_.penlie, x, y, 180, 180, { px: .5, py: .5, a: u }) }
    return c
  }
  return {
    async size(w, h, dpr) { W = w; H = h; K = dpr; canvas.width = Math.round(w * K); canvas.height = Math.round(h * K); const k = kind(); if (!sheets[k]) sheets[k] = await sheet(base + k + '.bin'); if (D !== sheets[k]) setup(k); keys(); return k },
    async textures(list) { await Promise.all(list.map(([n, f]) => tx(n, f).catch(() => 0))) },
    photo(n, cam, T) { G.begin({ cx: canvas.width / 2, cy: canvas.height / 2, ...cam }); G.desk(null, DESK.tall, [-999, -999, 999, 999]); if (n === 'hero' || n === 'grow') G.picture(T_.fox, ...D.fox, { mul: true }); const c = B[n === 'flop' ? 'flip' : n], only = c && c.box ? G.load(D.S.filter(s => (!s.lang || s.lang === lang) && !s.thin && s.a >= (n === 'fly' ? B.blind : c).t[0] && s.a < c.t[1])) : null; G.strokes(n === 'hero' ? [mine] : only ? [only] : [main], T, 1, shake); if (n === 'fly' || n === 'blind' || n === 'grow') G.strokes([eye], T); if (n === 'grow') G.strokes([small], T, .62); G.drop(only) },
    set safe(v) { safe = v }, set heroRegion(r) { heroReg = r; if (D) keys() }, render, camera, hold, toScreen, toWorld, tip, awayAt, get data() { return D }, get end() { return D.beats[D.beats.length - 1].t[1] }, get beats() { return B }, get wide() { return wide }, get desk() { return DESK[wide ? 'wide' : 'tall'] }, get now() { return now },
    get things() { const L = D.beats.filter(b => b.box).map(b => ({ n: b.n, box: b.box, t: b.t })); for (const [n, box] of Object.entries(B.grow.extra || {})) L.push({ n, box, t: null }); return L },
    // one drawing again: the rest goes pale, this one is drawn from its first stroke (u 0…1), the camera has gone to it (k 0…1)
    again(o, k, u) {
      if (!o.set) { const I = B.grow.at?.[o.n], L = D.S.filter((s, i) => (!s.lang || s.lang === lang) && !s.thin && (I ? i >= I[0] && i < I[1] : s.a >= o.t[0] - .001 && s.a < o.t[1])); o.a = Math.min(...L.map(s => s.a)); o.b = Math.max(...L.map(s => s.b)); o.set = G.load(L) }
      const A = camera(B.desk.t[1]), F = fit(o.box, wide ? [.30, .16, .70, .80] : [.09, .24, .91, .70 * safe], .96, A.rot); F.z = Math.min(F.z, Math.min(W, H) / (wide ? 78 : 47)); const e = ease(k), c = { x: mix(A.x, F.x, e), y: mix(A.y, F.y, e), z: Math.exp(mix(Math.log(A.z), Math.log(F.z), e)), sx: mix(A.sx, F.sx, e), sy: mix(A.sy, F.sy, e), rot: A.rot }; now = { T: B.desk.t[1], cam: c }
      G.begin({ x: c.x, y: c.y, px: c.z * K, rot: c.rot, cx: c.sx * K, cy: c.sy * K }); const kd = wide ? 'wide' : 'tall', pale = 1 - .90 * e; G.desk(T_['light-' + kd] && T_['desk-' + kd], DESK[kd], D.page, T_['light-' + kd]); lit(kd); if (T_.fox) G.picture(T_.fox, ...D.fox, { mul: true, a: pale }); G.strokes([main], 1e9, pale, shake); G.strokes([mine, eye], 1e9, pale); G.strokes([small], 1e9, .62 * pale, shake); if (u > 0) G.strokes([o.set], o.a + (o.b - o.a) * u, 1, shake)
      if (T_.penlie && k < 1) { const [x, y] = wide ? [213.5, 98] : [47, 187]; G.picture(T_.penlie, x, y, 180, 180, { px: .5, py: .5, a: 1 - e }) } return c
    },
    set shake(v) { shake = v }, get shake() { return shake }, ghost(P, a = 0) { if (P) { G.drop(ghost); ghost = P.length > 1 ? G.load([{ p: P, a: 0, b: 0, w: .5 }]) : null } ghostA = a }, eye(P, a) { G.drop(eye); eye = P ? G.load([{ p: P, a, b: a + .05, w: .62 }]) : null },
    two(mineP, ropeP, a, b) { G.drop(mine); const L = []; if (mineP) for (const p of mineP) L.push({ p, a: -2, b: -1, w: .56 }); if (ropeP) L.push({ p: ropeP, a, b, w: .5 }); mine = G.load(L); rope = ropeP && { p: ropeP, a, b } },
    mine(P, a, b) { G.drop(mine); mine = P && P.length > 1 ? G.load([].concat(P[0][0]?.length ? P.map(p => ({ p, a, b, w: .5 })) : [{ p: P, a, b, w: .5 }])) : null }, bend, G
  }
}
