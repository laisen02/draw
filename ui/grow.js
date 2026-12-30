// 看得见成长：今天给什么、难不难怎么变、什么时候回头画、学的那一样什么时候再来、画完问不问、「长远」那一页摆哪几块。
// 纯计算，不碰屏幕，也不碰存储。报告：docs/research/21-看得见成长.md。试：node sim.mjs
// 里面的数字（几级、几天）都只给程序用，一个也不显示给主人看。
const DAY = 864e5
export const daysBetween = (a, b) => Math.round((new Date(b).setHours(12, 0, 0, 0) - new Date(a).setHours(12, 0, 0, 0)) / DAY)

// ———— 一、一张图有多难：九级。先看 d（画歪了看不看得出来），再看 m（要画多久） ————
export const step = p => p.d === 1 ? (p.m <= 4 ? 1 : p.m <= 6 ? 2 : p.m <= 9 ? 3 : 4) : p.d === 2 ? (p.m <= 12 ? 5 : p.m <= 18 ? 6 : 7) : p.m <= 27 ? 8 : 9
// 换个画法就变容易：几笔 −2，一步一步 −1，只画一小块 −3。喜欢的图太难，用这个降下来，不要拿走
export const eased = (p, way, lv = 2) => Math.max(1, step(p) - (way === 'piece' ? 3 : way === 'steps' ? 1 : 0) - (lv === 1 && p.k ? 2 : 0))

// ———— 二、手感：主人现在顺手的是第几级 ————
//   画完算「顺」。三个不同的日子都顺（在差不多的那一级）→ 该加一级了，先问一句；没回答、或者不方便问，再顺三天就自己加。
//   说「容易一点」、或者最近五次里有两次放下没画完 → 马上减一级；说「难一点」→ 马上加一级；说「这样就好」→ 不动，再顺六天才想这件事。
//   停了十四天以上回来：头两次当作低两级，不改原来的。
//   log：[{ at, s: 那一张是第几级, done: true/false, say: -1 容易一点 / 0 这样就好 / 1 难一点 / undefined 没说 }]，照时间排
export function feel(log, now = Date.now()) {
  let s = 2, run = [], five = [], need = 3, back = 0
  log.forEach((x, i) => {
    if (i && daysBetween(log[i - 1].at, x.at) >= 14) back = 1; else if (back) back--
    five.push(!!x.done); if (five.length > 5) five.shift()
    if (!x.done) { if (five.filter(d => !d).length >= 2) { s = Math.max(1, s - 1); five = []; run = [] } return }
    if (x.say != null) { s = Math.max(1, Math.min(9, (Math.abs(x.s - s) > 1 ? x.s : s) + x.say)); run = []; need = x.say ? 3 : 6; return }
    if (x.s >= s - 1) { const d = new Date(x.at).toDateString(); if (!run.includes(d)) run.push(d) }          // 太容易的画完了，不算
    if (run.length >= need + 3) { s = Math.min(9, s + 1); run = []; need = 3 }
  })
  const l = log[log.length - 1], gap = l ? daysBetween(l.at, now) : 0; if (gap >= 14) back = 2
  return { s, use: back ? Math.max(1, s - 2) : s, back: back > 0, gap, ready: run.length >= need }
}
// ———— 三、画完以后问不问（最多一句，三个小按钮，不按也行）————
//   「下次想要：容易一点 · 这样就好 · 难一点」
//   只在答案会改变明天的时候问：第一次画完；上次说了容易或难，看看这次对上了没有（连着最多三次）；三天都顺，要加难以前。
//   累了、心里烦、怕画坏、五分钟的、刚回来的，都不问。一天最多一次；说过「这样就好」以后，至少再画六张才问
export function ask({ log, now = Date.now(), mood = 'any', min = 10, asks = [] }) {          // asks：以前问过的 [{ at, say }]，没按的 say 是 undefined
  if (['tired', 'numb', 'upset', 'afraid'].includes(mood) || min <= 5) return false; const done = log.filter(x => x.done); if (!done.length) return false; const q = asks[asks.length - 1], f = feel(log, now); if (f.back) return false; if (!q) return true; if (f.s >= 9) return false
  if (daysBetween(q.at, now) < 1) return false; const after = done.filter(x => x.at > q.at).length; if (q.say === 1 || q.say === -1) return asks.slice(-3).filter(x => x.say).length < 3 || after >= 4 && f.ready
  return after >= (q.say === 0 ? 6 : 8) && f.ready
}

// ———— 四、回头画、回头看：一天最多一样；隔得够久才拿出来 ————
//   隔多久：第一次六个星期，第二次三个月，以后一年。隔得太近，好坏多半是碰巧（noise.py）。首页上三个星期最多一次。说过「不想再看到这张」的（hide）永远不出来。
//   老朋友：主人自己挑一样，每个月画一次。每个月一号到十号才提一句，一个月最多提两次；画了就不提，没画也不补
const GAP = [42, 90, 365]
export function due({ works, friend = null, shown = {}, hide = new Set(), back = false, mood = 'any', now = Date.now() }) {
  const bad = ['tired', 'upset', 'numb'].includes(mood), D = new Date(now), month = t => new Date(t).getFullYear() * 12 + new Date(t).getMonth(), by = new Map()
  for (const w of works) if (w.item && !hide.has(w.item)) { if (!by.has(w.item)) by.set(w.item, []); by.get(w.item).push(w) }
  if (friend && !back && !bad && D.getDate() <= 10 && !(shown.friend?.m === month(now) && shown.friend.n >= 2)) { const L = (by.get(friend.k) || []), l = L[L.length - 1]; if (!l && month(friend.at) < month(now) || l && month(l.at) < month(now)) return { kind: 'friend', item: friend.k, n: L.length, last: l?.at || 0 } }
  if (back || bad) return null          // 刚回来、心里不舒服的日子：旧的画先不拿出来（心情不好的时候看旧的，旧的也会变得不好看）
  if (daysBetween(shown.again || 0, now) >= 21) {
    const L = [...by].map(([k, L]) => ({ k, L, l: L[L.length - 1], saw: L.filter(w => w.drew) })).filter(x => x.k !== friend?.k && x.l.drew && !x.l.gave && daysBetween(x.l.at, now) >= GAP[Math.min(2, x.L.length - 1)]).sort((a, b) => b.L.length - a.L.length || a.l.at - b.l.at)
    if (L.length) return { kind: 'again', item: L[0].k, n: L[0].L.length, last: L[0].l.at }
  }
  if (daysBetween(shown.then || 0, now) >= 14) {          // 那时候的你：只看，不用画。三个月以前的，平平常常的一张最好
    const L = works.filter(w => w.drew && !hide.has(w.item) && daysBetween(w.at, now) >= 90 && !(shown.old || []).includes(w.id)); if (L.length) { const off = w => { const m = daysBetween(w.at, now) % 91; return Math.min(m, 91 - m) }, near = L.sort((a, b) => off(a) - off(b))[0]; return { kind: 'then', item: near.item, id: near.id, last: near.at } }
  }
  return null
}

// ———— 五、今天照着画：三张，三种来路 ————
//   稳的（像你喜欢的，顺手）、接着的（跟上次有关，或者这星期的题目）、没见过的（从来没画过的画风，不管喜好）。
//   哪一张当大的那张：按「第几次打开」轮，不按星期几轮（只有周末画的人，按星期轮会永远拿不到某几种）
const TURN = ['safe', 'next', 'safe', 'new', 'next']
export function three({ pics, picOf, like, styleOf, styleName, thing, works, seen, log, theme = null, inTheme = () => false, visit = 0, mood = 'any', min = 0, rnd = Math.random, now = Date.now() }) {          // 刚回来的头两次：三张都在三级以内（九分钟以内画得完）。min：手上大概有几分钟（看最近十次从「开始画」到「画好了」的中间数；不知道就 0）
  const f = feel(log, now), sh = { tired: -2, numb: -1, upset: -1, afraid: -2, out: -1, long: 2 }[mood] || 0, s = f.back ? Math.min(3, f.use) : Math.max(1, Math.min(9, f.use + sh)), drawn = new Map(works.map(w => [w.item, w.at])), did = new Set(works.map(w => styleOf(picOf(w.item) || {})).filter(Boolean)), last = works.length ? picOf(works[works.length - 1].item) : null, ls = last && styleOf(last), lt = last && thing(last)
  const ok = p => (!min || p.m <= Math.max(5, min * 1.3)) && !(now - (drawn.get(p.key) || 0) < 60 * DAY) && !(now - (seen[p.key]?.g || 0) < 45 * DAY), used = new Set(), S = p => step(p)
  const best = (P, lo, hi, w = 1) => { const T = P.filter(p => ok(p) && !used.has(p.key) && S(p) >= lo && S(p) <= hi).map(p => [like(p) * w + rnd() * .9 - (seen[p.key] ? .5 * Math.exp(-(now - seen[p.key].at) / DAY / 12) : 0), p]).sort((a, b) => b[0] - a[0]); const x = T[Math.min(T.length - 1, rnd() * 3 | 0)]?.[1]; if (x) used.add(x.key); return x }
  const own = f => works.filter(w => w.from !== 'today' && picOf(w.item) && f(picOf(w.item))).length          // 「你常画」只数主人自己挑的：今天给的那几张，是我们喂的
  const wide = (P, lo, hi, w) => best(P, lo, hi, w) || best(P, 1, hi, w)          // 找不到差不多的，往容易的找，不往难的找
  const out = {}
  // 接着的：上次那一种画风、那一样东西；没有，就用这星期的题目
  const near = last ? pics.filter(p => p.key !== last.key && (ls && styleOf(p) === ls || lt && thing(p) === lt)) : [], wk = theme ? pics.filter(inTheme) : [], useWeek = !near.length || visit % 2 === 1 && wk.length
  { const p = wide(useWeek ? wk : near, s - 1, s); if (p) out.next = { p, why: useWeek ? `这个星期的题目：${theme.n}。` : thing(p) && thing(p) === lt ? `上次画了${lt}，这是另一${/鱼|狗|猫|鸟|马|兔|虎|狮|鸡|鸭|牛|羊|猪|鼠|虫|蛇|龙|熊|猴|象|鹿/.test(lt) ? '只' : '张'}。` : `和上次那张是同一种画风：「${styleName(ls)}」。` } }
  if (!out.next) { const p = best(pics.filter(p => p.f.includes('几笔')), 1, s) || best(pics, 1, s); if (p) out.next = { p, why: p.f.includes('几笔') ? '几笔就好的一张。' : '今天随便挑的。' } }
  // 稳的：最像主人喜欢的，顺手。主人自己挑来画的还不到五张，就还不认识他，老实说「今天随便挑的」
  { const p = wide(pics, s - 1, s); if (p) out.safe = { p, why: f.back ? '几分钟画得完。' : like(p) > .3 && own(() => true) >= 5 ? (thing(p) && own(q => thing(q) === thing(p)) >= 3 ? `你常画${thing(p)}。` : own(q => styleOf(q) === styleOf(p)) >= 3 ? `你常画「${styleName(styleOf(p))}」。` : '有点像你平常会画的。') : works.length ? '今天随便挑的。' : '第一张，挑个小的。' } }
  // 没见过的：不看喜好（w = 0）
  { const p = wide(pics.filter(p => styleOf(p) && !did.has(styleOf(p))), s - 2, s, 0) || wide(pics.filter(p => !seen[p.key]), s - 2, s, 0) || wide(pics.filter(p => now - (seen[p.key]?.at || 0) > 90 * DAY), s - 2, s, 0); if (p) out.new = { p, why: styleOf(p) && !did.has(styleOf(p)) ? `「${styleName(styleOf(p))}」，你还没画过。` : seen[p.key] ? '很久没给你看过的一张。' : '这一张还没给你看过。' } }          // 天天只画五分钟的人，八九个月就把没见过的看完了：那时候给很久没见的
  const order = f.back || !works.length ? ['safe', 'next', 'new'] : [TURN[visit % TURN.length], 'safe', 'next', 'new'], seenK = new Set(), L = []
  for (const k of order) if (out[k] && !seenK.has(k)) { seenK.add(k); L.push({ kind: k, ...out[k], s: S(out[k].p) }) }
  return { s, f, L }
}

// ———— 六、学一点：盒子 ————
//   第一次：看着画，连画三遍。以后：下一次打开（隔至少一天）→ 四天后 → 两个星期后 → 六个星期后 → 五个月后，一次比一次隔得久。
//   每次回来：先不看图画一次 → 打开，只对一处 → 旁边再画一次。「还不行」退一格，「差不多」不动、「可以了」进一格。没按，当作差不多偏好，进一格。
//   一天最多一样。过了日子没来，不催、不堆：好几样都到了，只拿一样，别的等着。隔得太久（两倍以上），退一格再来
const BOX = [1, 4, 14, 42, 150]
export function box(L, now = Date.now()) { let b = -1, at = 0; for (const x of L) { b = x.ok === -1 ? Math.max(0, b - 1) : x.ok === 0 && b >= 0 ? b : Math.min(4, b + 1); at = x.at } if (at && b > 0 && daysBetween(at, now) > 2 * BOX[b] + 7) b--; return { b, at, due: at ? daysBetween(at, now) - BOX[Math.max(0, b)] : null } }
//   once：没有「盖住」「换一样」的那几站（第零站「先画一格」）：画过就算走过，不再叫回来
export function learn({ order, marks, now = Date.now(), visit = 0, back = false, once = new Set() }) {
  const by = new Map(); for (const m of marks) { if (!by.has(m.id)) by.set(m.id, []); by.get(m.id).push(m) }
  const T = [...by].filter(([id]) => !once.has(id)).map(([id, L]) => ({ id, n: L.length, ...box(L, now) })), D = T.filter(x => x.due >= 0).sort((a, b) => a.b - b.b || b.due - a.due), fresh = order.find(id => !by.has(id)), young = T.filter(x => x.b < 2).length, can = T.filter(x => x.b >= 2).sort((a, b) => a.at - b.at)
  if (back && T.length) { const k = [...T].sort((a, b) => b.b - a.b || b.n - a.n)[0]; return { id: k.id, how: 'warm' } }          // 刚回来：挑练得最熟的那一样暖手
  if (visit % 4 === 3 && can.length) return { id: can[visit % can.length].id, how: 'use' }          // 四次里有一次：不练，拿一样会的，用在自己的人、自己的东西上
  if (D.length && (visit % 2 === 0 || !fresh || young >= 3)) return { id: D[0].id, how: 'mem', n: D[0].n }          // 手上已经有三样还生的，先不加新的
  if (fresh && young < 3) return { id: fresh, how: 'see' }
  if (D.length) return { id: D[0].id, how: 'mem', n: D[0].n }
  return can.length ? { id: can[visit % can.length].id, how: 'use' } : T.length ? { id: T[0].id, how: 'mem', n: T[0].n } : null
}

// ———— 七、「长远」那一页摆哪几块 ————
//   画得少的时候，不摆日历、不摆时间线（一格一格空着，只会让人觉得自己没画）；画得多了才摆。每一块都只摆有的，不摆缺的
export function blocks({ works, marks = [], now = Date.now() }) {
  const n = works.length, drew = works.filter(w => w.drew), months = new Map(); for (const w of works) { const d = new Date(w.at), k = d.getFullYear() * 12 + d.getMonth(); months.set(k, (months.get(k) || 0) + 1) }
  const same = new Map(); for (const w of drew) { if (!same.has(w.item)) same.set(w.item, []); same.get(w.item).push(w.at) } const nowM = new Date(now).getFullYear() * 12 + new Date(now).getMonth(), past = [...months].filter(([k]) => k < nowM).map(x => x[1]), pair = [...same.values()].some(L => daysBetween(L[0], L[L.length - 1]) >= 42), full = past.filter(x => x >= 6).length, can = new Set(marks.filter(m => m.mem && m.ok >= 0).map(m => m.id))
  return [n >= 1 && '最近画的（大图，一张一张滑）', pair && '同一张，前后几次', n >= 3 && '老朋友（每个月画一次的那一样）', can.size >= 1 && '不看图画得出来的', n >= 6 && '画过的画风和东西（只摆画过的）', past.some(x => x >= 3) && '每个月一页（过完的月才有）', full >= 3 && '日历', n >= 9 && '它以为你喜欢的', daysBetween(works[0]?.at || now, now) >= 330 && '这一年的小册子'].filter(Boolean)
}
