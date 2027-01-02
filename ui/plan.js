// 今天给什么。纯计算，不碰屏幕，也不碰存储，好测试（tools/test/ui/plan.mjs 走九十天）。
//   两条线分开：照着画（a，下面几排也是），学怎么画（learn.js 的 next）。这里只管「照着画」。
//   每一样都说得出为什么（why）。说不出真的理由，就老实说「随便挑的」。
import { OF, STYLES, FAMS } from '../pics/styles.js'
import { waysFor, wayOf, minutes, MOODS } from './verbs.js'
import { rnd, hash, clamp } from './kit.js'
import { THINGS, thingOf, whoOf } from './find.js'
import { SRC } from '../pics/index.js'
import { HOW } from '../pics/how.js'
import { likesOf, dayseed, single, FIRST } from './suggest.js'
import { step, feel, due, daysBetween } from './grow.js'
import { BORN, FEAST } from './days.js'
import { MEASURE } from '../learn/measure.js'
const DAY = 864e5, STY = new Map(Object.entries(OF).flatMap(([s, L]) => L.split(' ').filter(Boolean).map(k => [k, s]))), SN = new Map(STYLES.map(s => [s.id, s]))
export const styleId = p => STY.get(p.key) || ''
// ———— 这个星期的题目 ————
// 一年五十二个，按星期轮，不会重复。（「前面不是某个字」写成 (?:^|[^字])：往前看的那种写法，iOS 16.3 以下不认得，整个工具会打不开）t：图墙上认得的东西（find.js 的 THINGS）；h：「这样东西怎么画」的哪几组；f：也可以按感觉
export const WEEKS = [['手', /手指|双手|的手$|^手|两只手|一只手|小手|牵手|握手|挥手|招手|拍手/, 'hand mhand', 1], ['猫', '猫', 'fur'], ['侧脸', /侧脸|侧面|侧着|从旁边|朝左看|朝右看|半边脸/, 'face'], ['帽子', '帽子', ''], ['下雨和伞', /雨|伞/, 'water'], ['鞋子', '鞋子', 'shoe'], ['睡着的', /睡(?!莲)|闭着眼|哈欠/, 'puff'], ['鸟', '鸟', 'feather'], ['头发', /头发|长发|短发|马尾|辫子|刘海|卷发|双马尾/, 'mhair hair', 1], ['老人的脸', '老人', 'face'], ['树', '树', 'tree leaf'], ['大笑', /笑/, 'expr'], ['机器人', /机器人|机甲|铁皮人/, 'robot'], ['船和水', /船|(?:^|[^刘])海(?!马|军服)|(?:^|[^拔])河(?!马|狸|豚)|水手(?!服)|鱼缸|浪/, 'water'], ['小孩', '小孩', ''], ['花', '花', 'leaf'], ['妖怪', '妖怪', ''], ['跑起来', /跑|奔|冲|追|赶路/, 'pose speed'], ['房子', '房子', 'roof stone'], ['狗', '狗', 'fur'], ['眼睛', /眼睛|睁大眼|瞪|眼神|一只眼|眨眼|眼镜/, 'meye eye', 1], ['好吃的', /面包|蛋糕|苹果|梨|茶|咖啡|水果|樱桃|草莓|饭|糖|冰淇淋|面条/, 'round'], ['兔子', '兔子', 'fur'], ['生气', /生气|气得|气呼呼|气鼓鼓|咬牙|瞪|发火|吼|凶/, 'expr manpu'], ['鱼', /鱼/, 'scale'], ['衣服的褶', '衣服', 'cloth robe', 1], ['椅子和桌子', /椅|桌|凳|沙发/, 'wood'], ['晚上', /月亮|星星|夜|灯(?!塔)|烛/, 'black dark'], ['马', '马', 'fur'], ['吓一跳', /吓|惊|哇|愣|目瞪口呆/, 'expr manpu'], ['虫子', /虫|蝴蝶|蜜蜂|甲虫|蜻蜓|蚂蚁|蜘蛛|蛾|蝉|螳螂/, ''], ['打架', /打架|打拳|拳头|拳击|踢|比剑|挥剑|舞剑|摔|挨打|打人|出拳|厮打|扭打/, 'pose speed'], ['杯子和壶', /杯|壶|瓶|罐|碗/, 'round shine'], ['老鼠', /鼠/, 'fur'], ['车', /(?:^|[^回矢风纺])车(?!前草|键)/, 'shine'], ['跳舞', /舞|跳起|跳绳|跳着|单脚跳|蹦/, 'pose'], ['山和石头', /山(?!羊|雀|茶|鸡)|石(?!榴)|岩|悬崖/, 'rock far'], ['面具和脸谱', /面具|鬼脸|脸谱|花脸|吐舌|戴着脸/, 'mask', 1], ['小小的植物', /蘑菇|草|仙人掌|多肉|蕨|苔|种子|果/, 'leaf'], ['狐狸和狼', /狐|狼/, 'fur'], ['拿刀拿剑的', /武士|骑士|剑客|侍|刀|剑|盔甲/, ''], ['叶子', /叶/, 'leaf'], ['猫头鹰', /猫头鹰/, 'feather'], ['哭', /哭|眼泪|流泪|泪/, 'expr'], ['大块头', /大象|熊(?!猫)|河马|犀牛|鲸|恐龙|(?:^|[^蜗])牛/, ''], ['音乐', /琴|打鼓|敲鼓|鼓上|小鼓|笛|吉他|唱|音乐|吹喇叭|吹号/, ''], ['看书写字', /书(?!包)|信|报纸|写字|读/, ''], ['龙和蛇', /龙|蛇|蜥|鳄/, 'scale'], ['尾巴', /尾巴/, 'fur'], ['胡子', /胡子/, 'hair'], ['两个人', /两个人|两个小|两个老|两个孩|两人|一对(?!翅)|拥抱|牵手|靠在一起|情侣|兄弟|姐妹|抱着(?=宝宝|小孩|孩子|娃娃|哭娃娃)/, 'cloth'], ['背影', /背影|背对|背面|从后面|回头|转过身/, 'cloth pose']]
export const weekNo = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); const mon = d - ((d.getDay() + 6) % 7) * DAY; return Math.round((mon - Date.UTC(2026, 11, 28) - d.getTimezoneOffset() * 6e4) / (7 * DAY)) }          // 从 2026-12-28 那个星期一数起
export const themeAt = n => { const [name, k, h, exact] = WEEKS[((n % WEEKS.length) + WEEKS.length) % WEEKS.length]; return { n: name, k, how: h.split(' ').filter(Boolean), exact: !!exact } }
export const theme = (t = Date.now()) => themeAt(weekNo(t))
const thing = k => THINGS.find(x => x.k === k), HG = new Map(HOW.map(h => [h.id, new Set(h.items.map(i => i.k))]))
export const inTheme = (p, th) => { if (th.k instanceof RegExp) return th.k.test(p.n || ''); const x = thing(th.k); if (!x) return false; return x.n ? x.n.test(x.no ? (p.n || '').replace(x.no, '') : p.n || '') : !!x.t?.some(t => p.t.includes(t)) || !!x.f?.some(t => p.f.includes(t)) }
// 多合题目：2 是「这样东西怎么画」里真的放大看过的那几张（题目刚好就是那样东西的时候才算），1 是名字里说到的，0 不是
export const fits = (p, th) => (th.exact && th.how.some(h => HG.get(h)?.has(p.key)) ? 2 : 0) + (inTheme(p, th) ? 1 : 0)
// ———— 为什么给你这一张 ————
// 每一句都要是真的。「你常画猫」只数主人自己挑来画的；今天给的那几张是我们挑的，不算（docs/research/21 的 2.12）
export const ago = (t, now) => { const d = daysBetween(t, now), y = new Date(now).getFullYear() - new Date(t).getFullYear(); return d <= 0 ? '今天' : d === 1 ? '昨天' : d < 7 ? '前几天' : d === 7 ? '一个星期前' : d < 14 ? '一个多星期前' : !y || now - t < 300 * DAY ? MON[new Date(t).getMonth()] : y === 1 ? '去年' : y === 2 ? '前年' : '零一二三四五六七八九十'[Math.min(10, y)] + '年前' }
export const monthName = m => MON[((m % 12) + 12) % 12]
const MON = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
const ANIMAL = /^(鱼|狗|猫|鸟|马|兔子|老虎|狮子|鸡|鸭子|牛|羊|猪|老鼠|虫子|蛇|龙|熊|猴子|大象|鹿|狐狸|猫头鹰|青蛙)$/
export function because(p, { L, works, picOf, visit = 0 }) {
  const s = SN.get(styleId(p)), fam = s && FAMS.find(f => f.id === s.fam), x = thingOf(p), who = p.mine ? '' : whoOf(p, SRC), own = f => { let n = 0; for (const w of works) { if (w.extra?.learn) continue; const q = picOf(w.item); if (q && f(q)) n++ } return n }
  // 说得出的可能不只一句：轮着说，不要天天同一句
  const C = []; if (who && single(who) && own(q => !q.mine && whoOf(q, SRC) === who) >= 3) C.push(`${who}画的。这个人的画，你画过好几张。`); if (s && own(q => styleId(q) === s.id) >= 3) C.push(`你画过好几张「${s.n}」。`); if (x && own(q => thingOf(q) === x) >= 3) C.push(`你画过好几张${x.k}。`); if (fam && L.want?.has('&' + fam.id)) C.push(`你说想多看${fam.n}。`)
  if (C.length) return C[visit % C.length]
  // 才画过几张的人：同一个人画的，就说出来，不说「随便挑的」
  { const l = works.filter(w => !w.extra?.learn).pop(), q = l && picOf(l.item); if (q && !q.mine && !p.mine && q !== p && who && single(who) && whoOf(q, SRC) === who) return `和上次那张「${q.n}」是同一个人画的。`; if (q && s && q !== p && styleId(q) === s.id) return `和上次那张是同一种画风：「${s.n}」。` }
  return own(() => true) >= 5 && likesOf(p, L) > .3 ? '有点像你平常会画的。' : ''
}
// ———— 难不难：一张图配一种画法 ————
// 喜欢的图太难，就换个容易的画法给（几笔、先搭架子、一步一步、只画一小块），不把图拿走
export const level = (p, way, lv = 2) => Math.max(1, step(p) - (way === 'piece' ? 3 : way === 'steps' || way === 'build' ? 1 : 0) - (lv === 1 && p.k ? 2 : 0))
const egg = p => p.t.includes('脸') && !/侧/.test(p.n)          // 正面的脸：涂成黑影，看不出是谁
const can = (p, way) => wayOf(way).fit(p) > .12 && !(p.rooms || []).some(r => r.w === way)          // 和 verbs.js 的 waysFor 同一条规矩，只是快
export function fitWay(p, lo, hi, r = Math.random, most = Infinity, least = 0) {          // most、least：手上有几分钟。整张太久，就给一小块，不要把图拿走
  const O = [p.s && !MEASURE[p.key] && ['steps', 2], MEASURE[p.key] && (!p.s || r() < .6) && ['build', 2], ['copy', 2], p.k && ['copy', 1], can(p, 'piece') && ['piece', 2]].filter(Boolean)
  for (const [way, lv] of O) { const s = level(p, way, lv); if (s < lo || s > hi) continue; const m = most < Infinity || least ? minutes(way, p, lv) : 0; if (m <= most && m >= least) return { way, lv, s } } return null
}
// 主人画过的每一次：顺不顺、当时说了什么。给 grow.js 的 feel() 看
export function track({ works, sig = [], asks = [], picOf, now }) {
  const E = works.filter(w => !w.extra?.learn && picOf(w.item)).map(w => ({ at: w.at, done: true, s: level(picOf(w.item), w.step, w.extra?.lv ?? 2), k: w.item })), did = new Set()
  for (const x of sig) { if (x.t !== 'start' || x.w === 'learn' || now - x.at < DAY) continue; const p = picOf(x.k), id = x.k + new Date(x.at).toDateString(); if (!p || did.has(id) || works.some(w => w.item === x.k && w.at >= x.at && w.at - x.at < 1.5 * DAY)) continue; did.add(id); E.push({ at: x.at, done: false, s: level(p, x.w), k: x.k }) }          // 开始画了、过了一天半还没画好的
  for (const a of asks) if (a.say != null) { const w = E.filter(e => e.done && e.at <= a.at && a.at - e.at < DAY / 2).pop(); if (w) w.say = a.say } return E.sort((a, b) => a.at - b.at)
}
// ———— 今天照着画哪一张 ————
// 几种来路：顺手的（像你喜欢的）、接着的（跟上次有关，或者这星期的题目）、没画过的画风、留着没画的、今天生日的画家。
//   哪一种当大的那张，按第几次来轮，不按星期几轮（只有周末画的人，按星期轮会永远拿不到某几种）。返回一串，「换一张」就往下拿
const TURN = ['safe', 'next', 'safe', 'new', 'next'], TURNW = ['safe', 'next', 'safe', 'new', 'safe', 'next', 'safe'],          // TURNW：主人自己说过想多看哪一堆，顺手的就多来几次
  SHIFT = { tired: -2, numb: -1, upset: -1, afraid: -2, out: -1, long: 2 }, MOODY = { tired: ['stick', 'cute', 'oneline', 'ryakuga', 'icons'], numb: ['zentangle', 'crest', 'fillup'], upset: ['bw', 'scratchy', 'horror', 'beasts'], afraid: ['stick', 'chibi', 'cute', 'ugly', 'icons', 'drawbook'], itch: ['gag', 'rubber', 'ugly', 'yokai', 'strip', 'gagone'], out: ['sketch', 'urban', 'oneline', 'stick'], long: ['seinen', 'shonen', 'shojo', 'alice', 'lianhuan', 'specimen', 'picturebook', 'tattoo'] }
const MWAY = { numb: ['fill', 'dots', 'dark'], upset: ['dark', 'dash', 'fast'], itch: ['talk', 'mix', 'mood', 'add', 'four', 'blind'], out: ['one', 'peek', 'copy'], tired: ['dark', 'one', 'copy'], afraid: ['steps', 'copy'], long: ['copy'] }
export function today(o, turn = 0) {
  const { pics, picOf, works = [], kept = [], my = [], seen = {}, sig = [], asks = [], L, now, visit = 1, avoid = [], mood = 'any', shown = {}, min = 0, only = '' } = o,          // only：主人自己点过的画法，挑图的时候先挑用得上的
    round = Math.floor(turn / 3), seed = dayseed(new Date(now)) + round * 101 + hash(mood) + works.length * 7, r = rnd(seed), log = o.log || track(o), f = feel(log, now), s = f.back ? Math.min(3, f.use) : clamp(f.use + (SHIFT[mood] || 0), 1, 9), th = theme(now)
  const drawn = new Map(); for (const w of works) if (!w.extra?.learn) drawn.set(w.item, w.at); const did = new Set(works.filter(w => !w.extra?.learn).map(w => styleId(picOf(w.item) || {})).filter(Boolean)), LW = works.filter(w => !w.extra?.learn).pop(), last = LW && picOf(LW.item), used = new Set(avoid), night = new Date(now).getHours() >= 22 || new Date(now).getHours() < 5
  const quick = mood === 'long' ? 0 : night ? Math.min(9, min || 9) : min, ok = p => !used.has(p.key) && now - (drawn.get(p.key) || 0) > 60 * DAY && now - (seen[p.key]?.g || 0) > 45 * DAY, mins = (p, w) => minutes(w.way, p, w.lv), fam = MOODY[mood]
  const best = (P, lo, hi, w = 1, up = () => 0, loose = false) => { const T = []; for (const p of P) { if (!ok(p) || only && !loose && !can(p, only)) continue; const x = fitWay(p, lo, hi, r, quick ? Math.max(6, quick * 1.3) : Infinity, mood === 'long' && !loose ? 18 : 0); if (!x) continue; T.push([likesOf(p, L) * w + up(p) + (fam?.includes(styleId(p)) ? .7 : 0) + r() * .9 - (seen[p.key] ? .5 * Math.exp(-(now - seen[p.key].at) / DAY / 12) : 0) - (x.way === 'piece' ? .3 : 0), p, x]) } T.sort((a, b) => b[0] - a[0]); const q = T[Math.min(T.length - 1, r() * 3 | 0)]; if (q) used.add(q[1].key); return q && { p: q[1], ...q[2] } }
  const wide = (P, lo, hi, w, up) => best(P, lo, hi, w, up) || best(P, 1, hi, w, up) || mood === 'long' && best(P, 1, hi + 2, w, up) || (only || mood === 'long') && best(P, 1, hi, w, up, true) || undefined,          // 有一下午：先放宽难度，再放宽时间
    out = {}, why = q => q && { ...q, why: because(q.p, { L, works, picOf, visit }) || (mood === 'any' ? '今天随便挑的。' : `照着「${MOODS.find(m => m.id === mood)?.n || ''}」挑的。`) }          // 找不到差不多的，往容易的找，不往难的找
  // 第一次来：先请一张挑好的
  if (!works.length && visit <= 1 && !turn && !L.want?.size && FIRST[mood]) { const p = pics.find(p => p.key === FIRST[mood][0]); if (p && !avoid.includes(p.key)) { used.add(p.key); out.first = { p, way: FIRST[mood][1], lv: 2, why: '拿一支圆珠笔、一个本子，从它开始。' } } }
  // 今天生日的画家：三个星期最多一次（太常来，就把主人喜欢的挤掉了：docs/research/26）
  if (mood === 'any' && !f.back && !round && visit > 5 && daysBetween(shown.born || 0, now) >= 20) { const d = new Date(now), md = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), b = Object.entries(BORN).find(([k]) => k.startsWith(md)), p = b && b[1].map(k => picOf(k)).find(p => p && ok(p) && fitWay(p, 1, Math.max(3, s), r)); if (p) { used.add(p.key); out.born = { p, ...fitWay(p, 1, Math.max(3, s), r), why: `今天是${b[0].slice(6)}的生日。` } } }
  // 接着的：上次画了简单版的，今天画完整的；同一种画风、同一样东西；这星期的题目
  if (last && LW.extra?.lv === 1 && last.d > 1 && daysBetween(LW.at, now) >= 1 && daysBetween(LW.at, now) <= 5 && !avoid.includes(last.key) && step(last) <= s + 2) out.next = { p: last, way: 'copy', lv: 2, why: '上次画了它的简单版。今天画完整的。' }
  if (!out.next) { const st = last && styleId(last), x = last && thingOf(last), near = last ? pics.filter(p => p !== last && (st && styleId(p) === st || x && thingOf(p) === x)) : [], wk = pics.filter(p => fits(p, th)), week = !near.length || visit % 2 === 1, q = wide(week ? wk : near, s - 1, s, 1, p => week ? fits(p, th) * .35 : 0); if (q) { const y = thingOf(q.p); out.next = { ...q, why: week ? `这个星期的题目：${th.n}。` : y && y === x ? `上次画了${x.k}，再来一张。` : `和上次那张是同一种画风：「${SN.get(st).n}」。` } } }
  // 留着的：过了两个星期还没画；自己放进来的照片。六次里最多一次
  if ((visit % 6 === 2 || turn) && !f.back) { const K = [...kept.filter(x => x.k[0] !== '%' && now - x.at > 14 * DAY && !drawn.has(x.k)).map(x => [picOf(x.k), `你${ago(x.at, now)}留着的。`]), ...my.filter(p => !drawn.has(p.key)).map(p => [p, '你自己放进来的。'])].filter(([p]) => p && !used.has(p.key) && now - (seen[p.key]?.g || 0) > 21 * DAY), k = K[r() * K.length | 0]; if (k) { used.add(k[0].key); out.kept = { p: k[0], ...(k[0].mine ? { way: 'copy', lv: k[0].lv0 ?? 2, s } : fitWay(k[0], 1, s, r) || { way: 'copy', lv: k[0].k ? 1 : 2, s }), why: k[1] } } }
  // 顺手的：先在他喜欢的那一堆里找，难度刚好的画完了，就往容易的找；都没有，才给别的（不然画久了，越来越少是他喜欢的）
  const fond = L.want?.size ? p => L.want.has('&' + SN.get(styleId(p))?.fam) : L.plus > 20 ? p => { const y = SN.get(styleId(p)), x = thingOf(p); return !!y && ((L.lift['&' + y.fam] || 0) > 2 || (L.lift['%' + y.id] || 0) > 4) || !!x && (L.lift['@' + x.k] || 0) > 4 } : null, F_ = fond ? pics.filter(fond) : []
  out.safe = why(F_.length > 20 && (best(F_, s - 1, s) || best(F_, 1, Math.max(3, s))) || wide(pics, s - 1, s)); if (out.safe && f.back) out.safe.why = '几分钟画得完。'
  // 没见过的：不看喜好
  { const a = wide(pics.filter(p => styleId(p) && !did.has(styleId(p)) && !SN.get(styleId(p)).skip), s - 2, s, 0), b = a || wide(pics.filter(p => !seen[p.key]), s - 2, s, 0) || wide(pics.filter(p => now - (seen[p.key]?.at || 0) > 90 * DAY), s - 2, s, 0); if (b) out.new = { ...b, why: a ? `「${SN.get(styleId(b.p)).n}」，你还没画过。` : seen[b.p.key] ? '很久没给你看过的一张。' : '这一张还没给你看过。' } }
  const order = [out.first && 'first', out.born && 'born', out.kept && visit % 6 === 2 && 'kept', f.back || !works.length && !L.want?.size ? 'safe' : L.want?.size && !works.length ? 'safe' : (L.want?.size ? TURNW[(visit + turn) % TURNW.length] : TURN[(visit + turn) % TURN.length]), 'safe', 'next', 'new', 'kept'].filter(Boolean), Q = [...new Set(order)].filter(k => out[k]).map(k => ({ kind: k, ...out[k] }))
  if (!Q.length) return { kind: 'wild', p: pics[0], way: 'copy', lv: 2, why: '今天随便挑的。', feel: f }
  const q = Q[(turn % 3) % Q.length], W = mood !== 'any' && MWAY[mood]; if (W) { const A = waysFor(q.p).filter(x => !x.room).map(x => x.w.id), g = W.filter(w => A.includes(w) && !(w === 'dark' && egg(q.p))); if (g.length) q.way = g[r() * g.length | 0] }          // 点了状况，画法也跟着换
  return { ...q, feel: f }
}
// 最上面那一句：和主人有关的就说，没有就轮着说。不夸奖，不提隔了多久（docs/research/26：开了 176 次，176 次都是同一句）
export function hello({ works = [], picOf, now, visit = 1 }) {
  const L = works[works.length - 1], h = new Date(now).getHours(), d = new Date(now).getDay(), ago = L ? daysBetween(L.at, now) : 0, x = L && !L.extra?.learn && picOf(L.item) && thingOf(picOf(L.item))
  if (!L) return visit < 2 ? '今天画点什么？' : '先画一张小的？'; if (!ago) return '今天画过了。'; if (h >= 22 || h < 5) return '睡前画一张？'; if (ago > 13) return '先画一张小的，热热手。'
  if (x && !/^(女人|男人|小孩|老人|人)$/.test(x.k) && ago < 7 && visit % 3 === 1) return `上次画了${x.k}，今天呢？`; if ((d === 6 || !d) && visit % 2) return '周末，慢慢画一张？'; const T = ['今天画点什么？', '挑一张，就开始。', '今天想画谁？', '本子在旁边吗？', h < 11 ? '早，先画一张？' : '停一下，画一张？']; return T[visit % T.length]
}
// 玩一下：另一张小的，换一种好玩的画法；六天里不重样
const PLAY = ['talk', 'mix', 'four', 'dark', 'mood', 'fill', 'add', 'dash', 'flip', 'crowd', 'peek', 'blind', 'restyle', 'one']
export function play(o, big, turn = 0) {
  const { pics, seen = {}, now, shown = {}, works = [], L } = o, was = new Set((shown.play || []).filter(x => daysBetween(x.at, now) < 6 && daysBetween(x.at, now) > 0).map(x => x.w)), W = PLAY.filter(w => !was.has(w)), seed = dayseed(new Date(now)) + turn * 53, r = rnd(seed), T = thingOf(big), drawn = new Set(works.map(w => w.item))
  for (let i = 0; i < W.length; i++) { const way = W[(seed + i) % W.length], C = pics.filter(p => p !== big && p.b && p.d < 3 && !SRC[p.src]?.sign && !drawn.has(p.key) && (thingOf(p) ? thingOf(p) !== T : p.t.includes('脸') || p.t.includes('人')) && now - (seen[p.key]?.g || 0) > 45 * DAY && minutes(way, p) <= 12 && !(way === 'dark' && egg(p)) && waysFor(p).some(x => x.w.id === way && x.s > .4)).map(p => [likesOf(p, L) * .7 + (L.want?.has('&' + SN.get(styleId(p))?.fam) ? 1.5 : 0) + r(), p]).sort((a, b) => b[0] - a[0]); if (C.length) return { p: C[Math.min(C.length - 1, r() * 3 | 0)][1], way } } return null
}
// ———— 下面几排：最多四排，看得完 ————
// 英文版只说大家知道的那几个：腊八、重阳写在日期下面，不知道的人看不懂
const KNOWN = ['春节', '元宵', '端午', '中秋', '冬至']
export const feast = now => { const f = FEAST[new Date(now).toLocaleDateString('sv')] || ''; return globalThis.EN && !KNOWN.includes(f) ? '' : f }
export function rows(o, used = new Set()) {
  const { pics, picOf, works = [], kept = [], my = [], seen = {}, L, now, back = false, visit = 0 } = o, seed = dayseed(new Date(now)), r = rnd(seed ^ 99), th = theme(now), out = [], take = (P, n = 9, up = () => 0) => { const T = P.filter(p => p && !used.has(p.key)).map(p => [likesOf(p, L) * .9 + up(p) + r() * 1.1 - (seen[p.key] ? 1.1 * Math.exp(-(now - seen[p.key].at) / DAY / 10) : 0) - p.d * .06, p]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]); for (const p of T) used.add(p.key); return T }
  const push = (id, n, l, P, x = {}) => { if (P.length > 3) out.push({ id, n, l, pics: P, ...x }) }, drawn = new Set(works.map(w => w.item)), day = Math.floor((now - new Date(now).getTimezoneOffset() * 6e4) / DAY)
  // 主人说想多看的那一堆：每天换一种画风
  const wants = FAMS.filter(f => L.want?.has('&' + f.id)); if (wants.length) { const f = wants[visit % wants.length], S = STYLES.filter(s => s.fam === f.id && !s.skip), s = S[Math.floor(visit / wants.length) % S.length]; if (s) push('want', f.n + '：' + s.n, `你说想多看${f.n}。`, take(pics.filter(p => styleId(p) === s.id)), { tag: '%' + s.id }) }
  push('week', '这个星期：' + th.n, '每个星期换一个题目。', take(pics.filter(p => fits(p, th)), 9, p => fits(p, th) * .4), { tag: typeof th.k === 'string' ? '@' + th.k : '', how: th.how })
  const waiting = back ? [] : [...my.filter(p => !drawn.has(p.key)), ...kept.filter(x => x.k[0] !== '%' && !drawn.has(x.k)).map(x => picOf(x.k)).filter(Boolean)].filter(p => !used.has(p.key)); if (waiting.length > 1 && visit % 3 === 0) { const P = [...waiting].sort((a, b) => (seen[a.key]?.at || 0) - (seen[b.key]?.at || 0)).slice(0, 6);          // 三次来一次，每次给最久没露面的几张：天天都在，看久了等于没有
    out.push({ id: 'kept', n: '你留着的', l: '', pics: P }); for (const p of P) used.add(p.key) }
  if (!wants.length) { const top = Object.entries(L.lift).filter(([t, v]) => v > .35 && /^[%@]/.test(t) && works.filter(w => w.extra?.from !== 'today' && !w.extra?.learn && picOf(w.item) && (t[0] === '%' ? styleId(picOf(w.item)) === t.slice(1) : thingOf(picOf(w.item))?.k === t.slice(1))).length >= 3).sort((a, b) => b[1] - a[1]).map(x => x[0]); if (top[0]) { const t = top[day % Math.min(3, top.length)], s = t[0] === '%' && SN.get(t.slice(1)), k = t.slice(1); push('like', s ? s.n : k, s ? '这种画风，你画过好几张。' : `你画过好几张${k}。`, take(pics.filter(p => s ? styleId(p) === s.id : thingOf(p)?.k === k)), { tag: t }) } }
  const done = new Set(works.map(w => styleId(picOf(w.item) || {}))), un = STYLES.filter(s => !done.has(s.id) && !s.skip), ns = un[(day * 7) % Math.max(1, un.length)]; if (ns) push('new', '没画过的画风：' + ns.n, ns.l, take(pics.filter(p => styleId(p) === ns.id)), { tag: '%' + ns.id, style: ns.id })
  return out.slice(0, 4)
}
export { due }
