// The one long take. One kitchen table; every drawing is on a paper of its own, as big as it would really be. T is time in the drawing (0 … end): the page turns scrolling into T, a film turns a clock into T; the scene does not care.
import { paperAndPen, sheet, bend } from './ink.js'
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = t => (t = clamp(t), t * t * (3 - 2 * t)), out = t => 1 - (1 - clamp(t)) ** 3, PI = Math.PI, rad = d => d * PI / 180
// The tail does not stop at the first paper: before every new paper the pen draws on across the bare table, and the paper is put down on the end of that line. At the end it is one line, all the way round, and it makes the loop of the name beside the fox.
// how much of the table is to be seen around a drawing when the camera stops at it (mm): small papers are seen whole, so that one knows what they are
const VIEW = { one: [88, 88], flip: [104, 108], fly: [116, 112], straight: [98, 156], photo: [112, 188] }, WIDE = { one: [92, 92], flip: [174, 124], fly: [138, 130], straight: [98, 132], photo: [104, 150] }          // (a wide screen may cut the paper off: there the words are beside it)
export async function scene(canvas, { base = '', pics = '', lang = 'en' } = {}) {
  let W = 0, H = 0, K = 1, wide = true, D = null, main = null, mine = null, broad = null, ghost = null, ghostA = 0, shake = .12, rope = null, G = paperAndPen(canvas); if (!G) return null
  const T_ = {}, img = src => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = src }), tx = async (n, f) => { if (!T_[n]) { const i = await img(pics + f); T_[n] = n === 'table' ? G.square(i, 1024) : G.tex(i); T_[n].w = i.naturalWidth; T_[n].h = i.naturalHeight } return T_[n] }
  const sheets = {}, kind = () => W / Math.max(1, H) < .92 ? 'tall' : 'wide'
  let heroReg = null, safe = 1, B = {}, KEY = [], SH = {}, SETS = {}
  // where a drawing may stand on the screen (fractions). On a phone the words come below it, on the bare table; on a wide screen beside it
  const REG = () => wide ? { hero: [.03, .15, .50, .90], left: [.03, .12, .575, .93], right: [.425, .12, .97, .93] } : { hero: [.05, .40, .97, .80], draw: [.05, .095, .95, .60 * safe] }
  const SIDE = { straight: 'right', photo: 'right' }          // wide screens: on which side the drawing stands; the words are on the other
  function setup(k) {
    D = sheets[k]; wide = k === 'wide'; G.drop(main); for (const o of Object.values(SETS)) G.drop(o); SETS = {}; SH = {}; B = Object.fromEntries(D.beats.map(b => [b.n, b])); const mineToo = s => !s.lang || s.lang === lang
    for (const s of D.sheets) { s.w = D.size[s.k][0]; s.h = D.size[s.k][1]; SH[s.n] = s }
    for (const b of D.beats) if (b.sheet) { SH[b.sheet].beat = b; SETS[b.sheet] = G.load(D.S.slice(...b.s).filter(mineToo)) }
    for (const [n, [a, z, on]] of Object.entries(B.grow.at)) { const s = SH[on]; s.extra = n; SETS[s.n] = G.load(D.S.slice(a, z).filter(mineToo)) }
    const on = D.S.filter(s => s.line), extra = Object.values(B.grow.at); SETS.line = G.load(on.map(s => ({ ...s, w: .62 }))); SETS.broad = G.load(on.map(s => ({ ...s, w: FAR() }))); D.path = D.S.filter((s, i) => mineToo(s) && !extra.some(([a, z]) => i >= a && i < z)).sort((a, b) => a.a - b.a)
    const L = D.beats.filter(b => b.draw); D.rest = L.map((b, i) => [b.draw[1] + .12, (L[i + 1] || B.grow).go[0] - .10])          // after a drawing the hand goes away: the finished one can be seen, and the joke read. Then it comes back for the line
    { const e = B.flip, s = SH[e.sheet]; D.turn = { a: e.draw[1] + .25, b: e.draw[1] + 1.0, x: s.x, y: s.y } }          // the envelope is turned round
  }
  const FAR = () => wide ? 1.5 : 2.3          // mm
  const fit = (cx, cy, w, h, reg, rot = 0) => ({ x: cx, y: cy, z: Math.min((reg[2] - reg[0]) * W / w, (reg[3] - reg[1]) * H / h), sx: (reg[0] + reg[2]) / 2 * W, sy: (reg[1] + reg[3]) / 2 * H, rot })
  function keys() {
    const R = REG(), L = [], f = D.fox, hero = fit(f[0] + f[2] * .59, f[1] + f[3] * .41, f[2] * 1.14, f[3] * .78, heroReg || R.hero, 0); if (!wide) { const s = D.sheets[0], edge = (f[0] - s.x + D.size[s.k][0] / 2 - 3.5) * hero.z, left = hero.sx + (f[0] - hero.x) * hero.z; if (left > edge) hero.sx -= left - edge }          // the paper under the fox always reaches the left edge of the screen (page.js early() knows the same)
    L.push({ n: 'hero', t: 0, v: hero }, { n: 'hero', t: .35, v: hero })
    for (const b of D.beats) {
      const [a, e] = b.t, d = e - a; if (b.box) { const s = SH[b.sheet], [vw, vh] = wide && WIDE[b.n] || VIEW[b.n], reg = wide ? R[SIDE[b.n] || 'left'] : R.draw, flip = b.n === 'flip', v = fit(flip ? s.x : (b.box[0] + b.box[2]) / 2, flip ? s.y : (b.box[1] + b.box[3]) / 2, vw, vh, reg, -rad(s.r)); L.push({ n: b.n, t: b.go ? b.go[1] + .42 : a + d * .24, v, hop: 1 }, { n: b.n, t: e - .04, v: { ...v, z: v.z * 1.03 } }) }
      if (b.n === 'grow') { const v = whole(.97); L.push({ n: b.n, t: a + d * .80, v }, { n: b.n, t: e, v: { ...v, z: v.z * .992 } }) }
      if (b.n === 'desk') { const v = whole(1); L.push({ n: b.n, t: a + d * .60, v }, { n: b.n, t: e, v }) }
    }
    KEY = L
  }
  // the last picture: everything on the table, and room for the words (below on a phone, on the left on a wide screen)
  function whole(k) {
    const r = D.all; if (wide) { const left = Math.min(.34, 470 / W), h = r[3] - r[1], z = Math.min(W * (1 - left) / (r[2] - r[0]), H * (H < 540 ? .93 : 1) / (h + 30)), room = H / z - h, top = Math.max(room / 2 - 13, room * .14); return { x: (r[0] + r[2]) / 2, y: r[1] - top + H / z / 2, z: z * k, sx: W * (left + (1 - left) / 2), sy: H / 2, rot: 0 } }          // more room below than above: the shadows of the things fall that way, and the table goes on there
    const words = W >= 700 ? 384 : H * safe < 700 ? 262 : H * safe < 770 ? 272 : 306, z = Math.min(W / (r[2] - r[0]) / .93, (H * safe - words - 12) / (r[3] - r[1]));          // all of it is seen, the fox at the top too
    return { x: (r[0] + r[2]) / 2, y: r[3], z: z * k, sx: W / 2, sy: H * safe - words, rot: 0 }
  }
  function camera(T) {
    let i = KEY.findIndex(k => k.t > T); if (i < 0) return { ...KEY[KEY.length - 1].v }; if (i === 0) return { ...KEY[0].v }; const a = KEY[i - 1], b = KEY[i], u = ease((T - a.t) / (b.t - a.t || 1)), A = a.v, Z = b.v, hop = b.hop ? Math.sin(u * PI) * (wide ? .30 : .42) : 0          // on the way to the next paper the camera goes up a little: one sees where one is
    const k = b.hop && T > 1.4 ? Math.sin(u * PI) * .5 : 0, p = k && tip(T), X = mix(A.x, Z.x, u), Y = mix(A.y, Z.y, u)          // and it follows the pen
    return { x: p ? mix(X, p[0], k) : X, y: p ? mix(Y, p[1], k) : Y, z: Math.exp(mix(Math.log(A.z), Math.log(Z.z), u) - hop), sx: mix(A.sx, Z.sx, u), sy: mix(A.sy, Z.sy, u), rot: mix(A.rot, Z.rot, u) }
  }
  const hold = n => (KEY.filter(k => k.n === n).pop() || KEY[0]).v, toScreen = (c, p) => { const x = (p[0] - c.x) * c.z, y = (p[1] - c.y) * c.z, a = Math.cos(c.rot), s = Math.sin(c.rot); return [x * a - y * s + c.sx, x * s + y * a + c.sy] }, toWorld = (c, q) => { const x = q[0] - c.sx, y = q[1] - c.sy, a = Math.cos(c.rot), s = Math.sin(c.rot); return [(x * a + y * s) / c.z + c.x, (-x * s + y * a) / c.z + c.y] }
  // how far the envelope still lies upside down
  const turned = T => PI * (1 - ease((T - D.turn.a) / (D.turn.b - D.turn.a))), spin = (p, T) => { const a = turned(T), x = p[0] - D.turn.x, y = p[1] - D.turn.y, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s + D.turn.x, x * s + y * c + D.turn.y] }
  // a paper arrives: it slides in and settles. 0 not there yet … 1 lies still
  const SLIDE = .62, there = (s, T) => s === D.sheets[0] ? 1 : out((T - s.t) / SLIDE)
  function pose(s, T) {
    const e = there(s, T), i = D.sheets.indexOf(s), from = s.beat ? wide ? [SIDE[s.beat.n] ? -230 : 230, 60] : [(i % 2 ? 1 : -1) * 90, 210] : [(s.x - (D.all[0] + D.all[2]) / 2) * 1.1 + (i % 2 ? 90 : -90), (s.y - (D.all[1] + D.all[3]) / 2) * 1.0 + 60]; let r = rad(s.r) + (1 - e) * (i % 2 ? .42 : -.42); if (s.beat?.n === 'flip') r += turned(T)
    return { x: s.x + from[0] * (1 - e), y: s.y + from[1] * (1 - e), r, lift: 1 + 3.2 * (1 - e) + (s.beat?.n === 'flip' ? 2.2 * Math.sin(turned(T)) : 0), e }
  }
  // the pen: where the tip is at T, and how far it is off the paper. Along a stroke it goes by length, exactly as ink.js times the ink
  const run = q => q.run ||= q.reduce((o, p, i) => (o.push(i ? o[i - 1] + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0), o), []), along = (q, v) => { const n = q.length; if (n < 2) return 0; const R = run(q), d = clamp(v) * R[n - 1]; let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; R[m] <= d ? lo = m : hi = m } return lo + (R[hi] > R[lo] ? (d - R[lo]) / (R[hi] - R[lo]) : 0) }
  const up = (p, T) => T > B.flip.t[0] && T < D.turn.b + .01 && Math.hypot(p[0] - D.turn.x, p[1] - D.turn.y) < 90 ? spin(p, T) : p          // what is on the envelope turns with it
  function tip(T) {
    const P = D.path; let lo = 0, hi = P.length - 1; if (rope && T < rope.b) { const u = along(rope.p, (T - rope.a) / (rope.b - rope.a)), i = Math.min(rope.p.length - 2, u | 0), f = u - i; return [mix(rope.p[i][0], rope.p[i + 1][0], f), mix(rope.p[i][1], rope.p[i + 1][1], f), 0] } if (!P.length || T < P[0].a) return null; while (lo < hi) { const m = (lo + hi + 1) >> 1; P[m].a <= T ? lo = m : hi = m - 1 } const s = P[lo], q = s.p
    if (T <= s.b) { const u = along(q, (T - s.a) / (s.b - s.a || 1)), i = Math.min(q.length - 2, u | 0), f = u - i; if (i < 0) return [...up(q[0], T), 0]; return [...up([mix(q[i][0], q[i + 1][0], f), mix(q[i][1], q[i + 1][1], f)], T), 0] }
    const e = up(q[q.length - 1], T), n = P[lo + 1]; if (!n) return [e[0], e[1], 1]; const z = up(n.p[0], T), u = clamp((T - s.b) / (n.a - s.b || 1)), k = ease(u), far = Math.hypot(z[0] - e[0], z[1] - e[1]); return [mix(e[0], z[0], k), mix(e[1], z[1], k), Math.sin(u * PI) * clamp(far / 40, .05, 1)]
  }
  const awayAt = T => { for (const [a, z] of D.rest) if (T > a && T < z) return ease((T - a) / .45) * ease((z - T) / .5); return 0 }
  function tipSoft(T) { let x = 0, y = 0, l = 0, n = 0; for (let i = -3; i <= 3; i++) { const p = tip(T + i * .012); if (p) { const w = 4 - Math.abs(i); x += p[0] * w; y += p[1] * w; l += p[2] * w; n += w } } return n ? [x / n, y / n, l / n] : null }
  let now = { T: 0, cam: null }
  const SUN = () => wide ? [150, 20, 980, .17] : [150, 300, 980, .17], GREEN = [.085, .145, .100]
  function lay(t, x, y, w, h, r, lift = 1, a = 1, shade = null) {          // a paper with its shadow: a crisp one where it touches, a soft one around it
    const o = { px: .5, py: .5, turn: r }; if (shade) G.picture(shade, x + 3.0 * lift, y + 3.6 * lift, w * 1.36, h * 1.36, { ...o, a: .36 * a / (1 + .22 * (lift - 1)), tone: GREEN }); G.picture(t, x + .55 * lift, y + .70 * lift, w, h, { ...o, a: .42 * a / lift, tone: GREEN }); G.picture(t, x, y, w, h, { ...o, a })
  }
  const M = 5          // the pictures of the papers have 2.5 mm of air around them
  function props(a = 1) { const P = D.props; for (const n of ['mug', 'biscuit', 'phone']) { const t = T_[n], p = P[n]; if (!t || !p) continue; const w = t.w / t.mm, h = t.h / t.mm; G.picture(t, p[0], p[1], w, h, { px: .5, py: .5, a, turn: rad(p[2] || 0) }); if (n === 'phone' && T_.screen) G.picture(T_.screen, p[0], p[1], 67.2 * 422 / 414, 146.2 * 908 / 900, { px: .5, py: .5, turn: rad(p[2] || 0), a }) } }
  function world(c, T, pale = null, bare = null, only = null) {          // everything that lies on the table at the moment T
    G.begin({ x: c.x, y: c.y, px: c.z * K, rot: c.rot, cx: c.sx * K, cy: c.sy * K, least: .30 + .27 * K }); if (bare) { G.gl.clearColor(...bare, 1); G.gl.clear(G.gl.COLOR_BUFFER_BIT) } else if (T_.table) G.table(T_.table, [242.4, 242.4 * T_.table.h / T_.table.w], SUN()); else G.desk(null, [0, 0, 1, 1], [-9e3, -9e3, 9e3, 9e3]); const g = B.grow.t[0]; if (T > g && !only) props(clamp((T - g) / .2))
    const far = clamp((2.5 - c.z) / 1.0), thread = () => { if (only) return; if (far < 1) G.strokes([SETS.line], T, 1 - far * .6); if (far > 0) { G.strokes([SETS.broad], T, far); G.strokes([broad], T, far) } }
    for (const s of D.sheets) { if (s === D.sheets[1]) thread(); if (only ? s !== only : s !== D.sheets[0] && T <= s.t) continue; const p = pose(s, T), t = T_['p-' + s.k], q = toScreen(c, [p.x, p.y]), R = (Math.hypot(s.w, s.h) / 2 + 24) * c.z; if (s.n !== 'note' && (q[0] < -R || q[0] > canvas.width / K + R || q[1] < -R || q[1] > canvas.height / K + R)) continue; if (t) lay(t, p.x, p.y, s.w + M, s.h + M, p.r, p.lift, clamp(p.e * 6), T_['s-' + s.k]); if (s === D.sheets[0]) { if (T_.fox) G.picture(T_.fox, ...D.fox, { mul: true }); continue } if (s.n === 'note') G.strokes([mine], T, 1, 0); if (t && (p.e > .98 || s.beat?.n === 'flip')) G.strokes([SETS[s.n]], pale && pale.s === s ? pale.T : T, 1, s.beat?.n === 'straight' && shake > .12 ? shake * 1.5 : shake, null, s.beat?.n === 'flip' && turned(T) > .001 ? [D.turn.x, D.turn.y, turned(T)] : null) }
    if (T <= SH.note.t) { thread(); G.strokes([mine], T, 1, 0) } return c
  }
  const lies = (a = 1) => G.picture(T_.penlie, D.pen[0], D.pen[1], 170, 84, { px: 10 / 170, py: 50 / 84, a })
  let seen = null
  function render(T, { pen = null, penA = 1, lean = 0 } = {}) {
    const c = camera(T); seen = [T, { pen, penA, lean }]; now = { T, cam: c }; world(c, T); if (ghost && ghostA > 0) G.strokes([ghost], 1e9, ghostA)
    // the held pen stands upright on the screen however the table is turned: offsets are given on the screen and turned back
    const down = B.grow.t[1] - .25, end = D.pen, p0 = pen || (T < down + .7 ? tipSoft(T) : null), cs = Math.cos(c.rot), sn = Math.sin(c.rot), on = (x, y) => [x * cs + y * sn, y * cs - x * sn]
    if (p0 && T_.pen && penA > 0) {
      const v = pen ? 0 : ease((T - down) / .7), p = v ? [mix(p0[0], end[0], v), mix(p0[1], end[1], v), Math.sin(v * PI) * 1.6] : p0, s = 143, a = penA * (1 - clamp((T - down - .5) / .2)), l = p[2] || 0, go = pen ? 0 : awayAt(T), [gx, gy] = lean ? on(go * H * .30 / c.z, go * H * 1.1 / c.z) : on(go * W * .75 / c.z, go * H * .95 / c.z), [ax, ay] = on(l * 6, l * 6), [bx, by] = on(-l * 1.5, -l * 6), x = p[0] + gx, y = p[1] + gy
      if (a > 0 && go < .995) { G.picture(lean < 0 && T_['penshadow-tall'] || T_.penshadow, x + ax, y + ay, s, s, { px: .1429, py: .1429, a: a * (1 - .35 * Math.min(1, l)), turn: -c.rot + lean }); G.picture(T_.pen, x + bx, y + by, s * (1 + l * .05), s * (1 + l * .05), { px: .1429, py: .1429, a, turn: -c.rot + lean }) }
    }
    if (T_.penlie && T > down + .5) lies(clamp((T - down - .5) / .2))
    return c
  }
  return {
    async size(w, h, dpr) { W = w; H = h; K = dpr; canvas.width = Math.round(w * K); canvas.height = Math.round(h * K); const k = kind(); if (D && D === sheets[k] && seen) { keys(); render(...seen) }          // the canvas is empty now: the same moment is drawn again before anybody can see that
      if (!sheets[k]) sheets[k] = await sheet(base + k + '.bin'); if (D !== sheets[k]) setup(k); keys(); return k },
    async textures(list) { await Promise.all(list.map(([n, f, mm]) => tx(n, f).then(t => { if (mm) t.mm = mm }).catch(() => 0))) },
    get papers() { return [...new Set(D.sheets.map(s => s.k))] },
    photo(cam, T, o = {}) { const c = { x: 0, y: 0, rot: 0, sx: canvas.width / 2 / K, sy: canvas.height / 2 / K, ...cam }; world(c, T, o.pale, o.bare, o.only) },
    set safe(v) { safe = v }, set heroRegion(r) { heroReg = r; if (D) keys() }, render, camera, hold, toScreen, toWorld, tip, awayAt, pose, turned: T => turned(T), get data() { return D }, get end() { return D.beats[D.beats.length - 1].t[1] }, get beats() { return B }, get wide() { return wide }, get now() { return now }, get sheets() { return SH },
    get things() { return D.sheets.slice(1).map(s => ({ n: s.beat ? s.beat.n : s.extra, box: s.beat ? s.beat.box : B.grow.extra[s.extra], s, t: s.beat ? s.beat.draw : null })) },
    // one drawing again: the camera goes to it (k 0…1) and it is drawn once more from its first stroke (u 0…1)
    again(o, k, u, home = null) { const A = home || camera(B.desk.t[1]), L = o.s.beat ? D.S.slice(...o.s.beat.s) : D.S.slice(...B.grow.at[o.n]); o.a ??= Math.min(...L.map(s => s.a)) - .01; o.b ??= Math.max(...L.map(s => s.b)); const F = fit((o.box[0] + o.box[2]) / 2, (o.box[1] + o.box[3]) / 2, Math.max(o.box[2] - o.box[0], 40) * 1.25, Math.max(o.box[3] - o.box[1], 40) * 1.25, wide ? [.28, .14, .72, .74] : [.08, .12, .92, .58 * safe], -rad(o.s.r)), e = ease(k), c = { x: mix(A.x, F.x, e), y: mix(A.y, F.y, e), z: Math.exp(mix(Math.log(A.z), Math.log(F.z), e)), sx: mix(A.sx, F.sx, e), sy: mix(A.sy, F.sy, e), rot: mix(0, F.rot, e) }; now = { T: B.desk.t[1], cam: c }; world(c, B.desk.t[1], { s: o.s, T: k < 1 && u <= 0 ? (k > .55 ? o.a : 1e9) : o.a + (o.b - o.a) * u }); if (T_.penlie) lies(); return c },
    set shake(v) { shake = v }, get shake() { return shake }, ghost(P, a = 0) { if (P) { G.drop(ghost); ghost = P.length > 1 ? G.load([{ p: P, a: 0, b: 0, w: .6 }]) : null } ghostA = a },
    two(mineP, ropeP, a, b) { G.drop(mine); G.drop(broad); const L = []; if (mineP) for (const p of mineP) L.push({ p, a: -2, b: -1, w: .62 }); if (ropeP) L.push({ p: ropeP, a, b, w: .55 }); mine = G.load(L); broad = G.load(L.map(s => ({ ...s, w: FAR() }))); rope = ropeP && { p: ropeP, a, b } },
    mine(P, a, b) { G.drop(mine); mine = P && P.length > 1 ? G.load([].concat(P[0][0]?.length ? P.map(p => ({ p, a, b, w: .6 })) : [{ p: P, a, b, w: .6 }])) : null }, bend, G
  }
}
