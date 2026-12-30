// 走到哪里：把画过的，整理成看得懂的样子。纯计算，不碰屏幕。
//   只说发生过的事：画了什么、哪一天、第一次试了什么。不排名、不打分、不说「你应该」。
import { thingOf } from './find.js'
import { minutes } from './verbs.js'
import { styleId } from './plan.js'
const DAY = 864e5, dkey = t => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() }, mkey = t => { const d = new Date(t); return d.getFullYear() * 12 + d.getMonth() }
export { dkey, mkey }
export const isLearn = w => !!w.extra?.learn
// 这一张大概画了多久：按「开始画」到「画好了」算；中间放下超过两个小时的不算，照这张图平常要多久估
function spent(w, starts, picOf) { if (w.extra?.mins) return w.extra.mins; const p = picOf(w.item), L = starts.get(w.item) || [], s = L.filter(t => t < w.at && w.at - t < 2 * 36e5).pop(); if (s) return Math.max(1, Math.round((w.at - s) / 6e4)); return w.extra?.m || (p ? minutes(w.step && w.way === 'pic' ? w.step : 'copy', p, w.extra?.lv ?? 2) : 10) }
export function tale({ works, sig = [], picOf, drillName = () => '', now = Date.now() }) {
  const W = [...works].sort((a, b) => a.at - b.at), starts = new Map(), months = new Map(), days = new Map(), styles = new Map(), ways = new Map(), things = new Map(), same = new Map(), learn = new Map(); for (const s of sig) if (s.t === 'start') { if (!starts.has(s.k)) starts.set(s.k, []); starts.get(s.k).push(s.at) }
  for (const w of W) {
    const m = mkey(w.at), d = dkey(w.at), p = picOf(w.item), st = p && styleId(p) || (w.extra?.opt?.style && w.extra.opt.style !== 'mix' ? w.extra.opt.style : ''), way = w.way === 'pic' ? w.step : w.way, x = p && thingOf(p)?.k; if (!months.has(m)) months.set(m, { id: m, y: m / 12 | 0, m: m % 12, works: [], mins: 0, copy: 0, learn: 0, own: 0, first: { style: [], way: [], thing: [] }, style: {}, thing: {} })
    const M = months.get(m); M.works.push(w); M.mins += spent(w, starts, picOf); isLearn(w) ? M.learn++ : w.way === 'free' || w.step === 'page' ? M.own++ : M.copy++; if (!days.has(d)) days.set(d, []); days.get(d).push(w)
    if (isLearn(w)) { const [path, st] = w.extra.learn.split('/'), k = path + '/' + st; if (path !== 'friend' && path !== 'mine') (M.did ||= new Map()).set(k, w.extra.learn); if (!learn.has(k)) { learn.set(k, []); (M.first.learn ||= []).push(w.extra.learn) } learn.get(k).push(w); if (w.drew) { const k = 'learn:' + w.extra.learn; if (!same.has(k)) same.set(k, []); same.get(k).push(w) } continue }          // 学画的练习：不算进「画过哪些画风」，两条线分开
    if (st) { if (!styles.has(st)) { styles.set(st, []); M.first.style.push(st) } styles.get(st).push(w); M.style[st] = (M.style[st] || 0) + 1 } if (way && !['free', 'page'].includes(way) && !isLearn(w)) { if (!ways.has(way)) { ways.set(way, []); M.first.way.push(way) } ways.get(way).push(w) } if (x) { if (!things.has(x)) { things.set(x, []); M.first.thing.push(x) } things.get(x).push(w); M.thing[x] = (M.thing[x] || 0) + 1 }
    if (w.drew && w.item) { if (!same.has(w.item)) same.set(w.item, []); same.get(w.item).push(w) }
  }
  return { n: W.length, first: W[0]?.at || 0, last: W[W.length - 1]?.at || 0, months: [...months.values()].reverse(), days, styles, ways, things, learn, pairs: pairs({ W: W.filter(w => !isLearn(w)), same, things, picOf, drillName }) }
}
// 主人编的人：名字 → 画过他的那几张（旧的在前）
export const cast = works => { const M = new Map(); for (const w of [...works].sort((a, b) => a.at - b.at)) { const n = w.extra?.who; if (n) { if (!M.has(n)) M.set(n, []); M.get(n).push(w) } } return M }
// 前后对照：先找同一张画过两次的（隔得最久的）；没有，就找同一样东西的第一张和最近一张（隔两个星期以上）
function pairs({ W, same, things, picOf, drillName }) {
  const out = []; for (const [k, L] of same) if (L.length > 1 && L[L.length - 1].at - L[0].at >= 42 * DAY) out.push({ why: L[0].extra?.friend ? L[0].extra.friend.replace(/^(free|who):/, '') : k.startsWith('learn:') ? `同一个练习：${drillName(k.slice(6))}` : `同一张：${picOf(k)?.n || ''}`, a: L[0], b: L[L.length - 1], gap: L[L.length - 1].at - L[0].at + 60 * DAY, k })
  const drew = L => L.filter(w => w.drew); for (const [x, L0] of things) { const L = drew(L0); if (L.length > 1 && L[L.length - 1].at - L[0].at >= 90 * DAY && L[0].item !== L[L.length - 1].item) out.push({ why: x, a: L[0], b: L[L.length - 1], gap: L[L.length - 1].at - L[0].at, x }) }
  const face = drew(W).filter(w => picOf(w.item)?.t?.includes('脸')); if (face.length > 1 && face[face.length - 1].at - face[0].at >= 90 * DAY) out.push({ why: '脸', a: face[0], b: face[face.length - 1], gap: face[face.length - 1].at - face[0].at + 20 * DAY })
  const used = new Set(); return out.sort((a, b) => b.gap - a.gap).filter(p => { const k = p.a.id + p.b.id; if (used.has(k)) return false; used.add(k); return true }).slice(0, 6)
}
// 一个月，用几句大白话说
const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]), CN = '零一二三四五六七八九十'
export const nth = n => n <= 10 ? CN[n] : n < 20 ? '十' + (n % 10 ? CN[n % 10] : '') : n < 100 ? CN[n / 10 | 0] + '十' + (n % 10 ? CN[n % 10] : '') : String(n)          // 第二、第十二
export const count = n => n === 2 ? '两' : nth(n)          // 两张、十二张
export function hours(m) { return m < 45 ? '半个小时' : m < 75 ? '一个小时' : m < 105 ? '一个半小时' : `${count(Math.round(m / 60))}个小时` }
export function words(M, { styleName, wayName, drillName }) {
  const L = [], n = M.works.length; L.push(`画了${count(n)}张。`); const K = [M.copy && `照着画${count(M.copy)}张`, M.learn && `学画${count(M.learn)}次`, M.own && `自己画${count(M.own)}张`].filter(Boolean); if (K.length > 1) L.push(K.join('，') + '。'); const s = top(M.style)[0], x = top(M.thing)[0]; if (x && x[1] > 2) L.push(`画得最多的是${x[0]}。`); else if (s && s[1] > 2) L.push(`画得最多的画风是「${styleName(s[0])}」。`)
  const st = [...(M.did?.values() || [])].map(k => drillName?.(k, true)).filter(Boolean); if (st.length) L.push('学了：' + st.slice(0, 3).map(n => '「' + n + '」').join('、') + (st.length > 3 ? '……' : '') + '。')
  const f = [...M.first.style.slice(0, 3).map(k => '「' + styleName(k) + '」'), ...M.first.way.slice(0, 2).map(k => '「' + wayName(k) + '」')].slice(0, 3); if (f.length) L.push('第一次试了' + f.join('、') + '。'); return L
}
// 一个月的格子：从星期一开始，空的地方是 null
export function grid(y, m) { const first = new Date(y, m, 1), n = new Date(y, m + 1, 0).getDate(), pre = (first.getDay() + 6) % 7, out = Array(pre).fill(null); for (let d = 1; d <= n; d++) out.push(d); while (out.length % 7) out.push(null); return out }
