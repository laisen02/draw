// 谁先站出来。只看得见钟点、星期几、多久没来、画过什么、推走过谁；看不见心情，所以猜错一定要很便宜：推一下就换。
// 纯计算，不碰屏幕，也不碰存储，好测试。
const DAY = 864e5, HOUR = 36e5
export const partOf = d => { const h = d.getHours() + d.getMinutes() / 60, w = d.getDay() % 6 === 0; return h >= 22 || h < 5 ? 'night' : h >= 11.5 && h < 14 && !w ? 'noon' : w && h >= 9 && h < 17 ? 'free' : h < 11.5 ? 'morning' : h < 18 ? 'afternoon' : 'evening' }
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
// 和它相反的：照着画的反面是自己想，自己想的反面是照着画
const OTHER = { given: ['idea', 'look'], hand: ['idea', 'given'], idea: ['given', 'hand'], look: ['given', 'idea'], little: ['given', 'idea'] }
const FIRST = ['missing/thread', 'piece/trees', 'line/mouse']      // 第一次来：三位都是挑好的
// 头两三个星期，先请每种玩法里最好的几位
const STAR = new Set(['half/owl', 'cup/fish', 'piece/sheep', 'piece/trees', 'paper/people', 'missing/hat', 'line/elephant', 'line/mouse', 'line/owl.far', 'half/king', 'paper/follow', 'cup/king', 'piece/boat', 'piece/roofs', 'missing/bow', 'paper/scribble', 'half/snail', 'missing/tree', 'line/lautrec', 'paper/rain', 'cup/tea', 'piece/tail'])
const AFTER = { 'paper/once': 7, 'paper/real': 6, 'paper/hand': 8, 'paper/whisper': 5, 'paper/shadow': 5 }      // 画过几次以后再来

// seen: { [key]: { shown: 时间, days: [被推走的日子…] , done: 时间, n: 画过几次 } }
// works: 旧的在前；每个 { at, way, item, step, state, self?, id }
export function canCome(it, { now, works, seen, ways }) {
  if (it.hidden || (ways && !ways.includes(it.way))) return false
  if (it.own) {                          // 自己画过的回来：画过三张以后才开始，两三天才来一次，不抢别人的位子
    if (works.length < 3 || ownFor(it, { now, works }) == null) return false
    for (const k in seen) if (/\/mine|\/guest/.test(k) && k !== it.key && now - (seen[k].shown || 0) < 60 * HOUR) return false
    return !(now - (seen[it.key]?.shown || 0) < 60 * HOUR && now - (seen[it.key]?.shown || 0) > 4 * HOUR)
  }
  const s = seen[it.key]; if (s?.days?.length >= 3 && now - Date.parse(s.days[s.days.length - 1]) < 30 * DAY) return false
  return true
}
// 主人自己的哪一张回来：剪得下来的、放了一天以上的、这一步还没用过的，最近的先来
export function ownFor(it, { now, works }) {
  const used = new Set(works.filter(w => w.way === it.way && w.step === it.step && w.own).map(w => w.own))
  const c = works.filter(w => w.hasSelf && now - w.at > 20 * HOUR && !used.has(w.id)); return c.length ? c[c.length - 1].id : null
}
const cooled = (seen, now) => { const c = new Set(); for (const k in seen) for (const d of seen[k]?.days || []) if (now - Date.parse(d) < 3.5 * DAY) c.add(k.split('/')[0]); return c }          // 这几天被推走过的画法，先歇一歇
function score(it, { now, works, seen, like, r, cool }) {
  const s = seen[it.key] || {}, last = works.length ? works[works.length - 1] : null; let v = r() * 1.4
  if (s.done) v -= 6 - Math.min(5, (now - s.done) / (12 * DAY)); else v += 2                                  // 没画过的先来；画过的过两个月再来
  if (s.shown) v -= Math.max(0, 2.4 - (now - s.shown) / (2 * DAY)); if (s.days) v -= s.days.length * .7        // 刚见过的歇一歇
  for (const t of it.tags || []) v += Math.max(-1, Math.min(1, like[t] || 0)) * .5
  if (STAR.has(it.key) && !s.done) v += 1.8; v -= Math.max(0, (AFTER[it.key] || 0) - works.length) * .7
  if (it.own) v += works.some(w => w.own) ? 1.8 : 4.2; if (cool?.has(it.way)) v -= 2; if (last && last.way === it.way) v -= 1.2; v -= works.slice(-6).filter(w => w.way === it.way).length * .55       // 几种玩法轮着来
  v -= Math.max(0, (it.level || 0) - works.filter(w => w.way === it.way).length) * 1.6                          // 往后的玩法，这一种画过几次再来
  return v
}
export function likes(works, items) {       // 慢慢知道他喜欢什么：画完的、再来一个的加一点。不给他看结论
  const by = Object.fromEntries(items.map(i => [i.key, i])), L = {}; for (const w of works) for (const t of by[w.way + '/' + w.item]?.tags || []) L[t] = (L[t] || 0) + (w.again ? .5 : .22); return L
}
const best = (list, ctx) => list.map(it => [score(it, ctx), it]).sort((a, b) => b[0] - a[0])[0]?.[1] || null
// 一堆一堆地找：前面那堆都画过了，就先看后面那堆有没有没画过的；都没有，才请画过的再来
function first(piles, ctx) { const old = it => ctx.now - (ctx.seen[it.key]?.done || 0) < 45 * DAY; for (const p of piles) { const b = best(p.filter(i => !old(i)), ctx); if (b) return b } for (const p of piles) { const b = best(p, ctx); if (b) return b } return null }

// 给某个状态挑一样（「什么时候画什么」里点了一句）
export function pickFor(state, { now = Date.now(), items, works = [], seen = {}, avoid = [], lead = '' }) {
  const L = lead && items.find(i => i.key === lead); if (L && !seen[lead]?.done) return L       // 每一句先请最合适的那位
  const ctx = { now, works, seen, like: likes(works, items), r: rnd(now / 6e4 | 0) }, ok = items.filter(i => canCome(i, ctx) && !avoid.includes(i.key))
  return first([ok.filter(i => i.state === state), ok.filter(i => i.also.includes(state))], ctx) || best(items.filter(i => i.state === state && !i.own), ctx)      // 这一句自己的都画过了，先看「也适合」的里面有没有没画过的
}
// 再来一个这样的
export function another(work, { now = Date.now(), items, works = [], seen = {} }) {
  const ctx = { now, works, seen, like: likes(works, items), r: rnd(now / 6e4 | 0) }, ok = items.filter(i => i.way === work.way && i.id !== work.item && canCome(i, ctx))
  return best(ok.filter(i => i.step === work.step), ctx) || best(ok, ctx)
}
// 三位：第一位按规则；第二位要的东西相反；第三位最省力。三种不同的玩法
// promised：上次画完，远处还在路上的那位。说了他会来，就一定要在三位里
export function choose({ now = Date.now(), items, works = [], seen = {}, lastOpen = 0, habit = {}, promised = '' }) {
  const d = new Date(now), part = partOf(d), ctx = { now, works, seen, like: likes(works, items), r: rnd((now / 36e5 | 0) * 31 + works.length * 7), cool: cooled(seen, now) }
  const ok = items.filter(i => canCome(i, ctx)), by = Object.fromEntries(ok.map(i => [i.key, i])), last = works[works.length - 1], prev = works[works.length - 2]
  if (!works.length) { const f = FIRST.map(k => by[k]).filter(Boolean); if (f.length === 3) return f.map(i => ({ key: i.key, why: 'first' })) }
  const gap = Math.max(last ? now - last.at : 0, lastOpen ? now - lastOpen : 0), long = gap > 6 * DAY, tired2 = last && prev && last.way === prev.way ? last.way : ''
  const recent = i => !!last && last.way + '/' + last.item === i.key, fit = f => ok.filter(i => f(i) && i.way !== tired2 && !recent(i)), H = habit[part]
  let why = 'any', piles = []
  const lastLittle = last && askOf(last, items) === 'little' && now - last.at < 30 * HOUR
  if (long) { why = 'back'; piles = [fit(i => ['given', 'little'].includes(i.asks) && i.min <= 8 && !i.own), fit(i => i.min <= 8)] }
  else if (part === 'free') { why = 'free'; const done = w => works.filter(x => x.way === w).length; piles = [fit(i => i.long && (i.level || 0) <= done(i.way)), fit(i => i.min >= 12 && (i.level || 0) <= done(i.way))] }
  else if (part === 'noon' && !works.some(w => w.way === 'cup' && now - w.at < 6 * DAY)) { why = 'noon'; piles = [fit(i => i.asks === 'look')] }
  else if (H) { why = 'habit'; piles = [fit(i => (H.asks ? i.asks === H.asks : i.way === H.way) && (part !== 'night' || i.min <= 10))] }
  else if (part === 'night') { why = 'night'; piles = [fit(i => lastLittle ? i.asks === 'hand' : i.asks === 'little'), fit(i => i.asks === 'little' || i.asks === 'hand' && i.min <= 15), fit(i => i.min <= 6 && i.asks !== 'look')] }
  if (last) piles.push(fit(i => i.way !== last.way && (OTHER[askOf(last, items)] || []).includes(i.asks) && !i.long && i.min <= 15)); if (last && why === 'any') why = 'turn'
  piles.push(fit(i => (!last || i.way !== last.way) && (part !== 'night' || i.min <= 15)), fit(() => true), ok)
  let a = first(piles, ctx); if (!a) return []; const P = promised && by[promised] && !(works.length && recent(by[promised])) ? by[promised] : null, suits = P && (part === 'night' ? P.min <= 10 && P.asks !== 'look' : part === 'free' ? P.min >= 12 : part === 'noon' ? P.asks === 'look' || why !== 'noon' : P.min <= 15 && !P.long) && !(long && (P.long || P.min > 12))
  if (suits) { a = P; why = 'promised' } const out = P && !suits && P.way !== a.way && P.state !== a.state ? [a, P] : [a], base = i => i.id.split('.')[0], fresh = f => ok.filter(i => !out.some(o => o.way === i.way || base(o) === base(i) || o.state === i.state || (o.own && i.own)) && f(i)), calm = i => part !== 'night' || i.min <= 15
  const b = first([fresh(i => (OTHER[a.asks] || []).includes(i.asks) && calm(i) && !i.long), fresh(calm), fresh(() => true)], ctx); if (b && out.length < 2) out.push(b)
  const has = out.some(o => o.asks === 'little'), c = first([fresh(i => has ? i.asks === 'hand' || i.min <= 6 : i.asks === 'little'), fresh(i => i.min <= 6), fresh(i => i.min <= 10), fresh(() => true)], ctx); if (c) out.push(c)
  return out.map((i, n) => ({ key: i.key, why: n ? (n === 1 ? 'other' : 'small') : why, own: i.own ? ownFor(i, ctx) : '' }))
}
const askOf = (w, items) => items.find(i => i.way === w.way && i.id === w.item)?.asks || 'given'
// 他推走第一位、画了后面那位：在差不多的钟点连着两次要的是同一种，以后那个钟点先请那种；后来又连着推走两次，就算了
// 一票：{ up: { way, asks }, down: { way, asks } }
export function learn(habit, votes, part) {
  const v = (votes[part] || []).slice(-2), h = { ...habit }; if (v.length < 2) return h; const [p, q] = v
  if (h[part] && v.every(x => h[part].asks ? x.down.asks === h[part].asks : x.down.way === h[part].way)) delete h[part]
  else if (p.up.asks === q.up.asks) h[part] = { asks: q.up.asks }; else if (p.up.way === q.up.way) h[part] = { way: q.up.way }; return h
}
