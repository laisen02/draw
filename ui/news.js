// 近况：画了什么、喜欢什么、找过什么没有，抄成一小段字。主人贴给 AI，说一声「维护」，它就知道该补什么（docs/14-维护.md）。
//   只有数、图的名字、画风的名字。没有画、照片，没有主人自己取的名字、写的句子。不会自己送出去：主人看得到全文，自己抄、自己贴。
//   news() 是纯计算，电脑上的 tools/usage.mjs 也用它读「存一份」的文件。
import { PICS, SRC, picOf } from '../pics/index.js'
import { STYLES, FAMS } from '../pics/styles.js'
import { PATHS } from '../learn/index.js'
import { styleId } from './plan.js'
import { tale } from './tale.js'
import { wayOf } from './verbs.js'
import { whoOf, thingOf } from './find.js'
const DAY = 864e5, SN = new Map(STYLES.map(s => [s.id, s])), day = t => new Date(t).toLocaleDateString('sv'), top = (M, n, f) => [...M].sort((a, b) => b[1] - a[1]).slice(0, n).map(f).join('、'), tally = (L, f) => { const M = new Map(); for (const x of L) { const k = f(x); if (k) M.set(k, (M.get(k) || 0) + 1) } return M }
const stock = tally(PICS.filter(p => !p.mine), p => styleId(p))          // 每种画风一共有几张
const wall = k => k && !k.startsWith('my/') && picOf(k)
export function news({ works = [], kept = [], sig = [], seen = {}, want = {}, nots = {}, finds = [], days = null, pics = [], now = Date.now() }) {
  const W = works.filter(w => !w.del).sort((a, b) => a.at - b.at), L = [], add = (t, s) => s && L.push(t + '：' + s)
  L.push('【画点什么 近况】' + day(now) + ' 抄的'); if (!W.length && !sig.length) { L.push('还没有画过。'); return L.join('\n') }
  const T = tale({ works: W, sig, picOf, now }), learned = W.filter(w => w.extra?.learn), copy = W.filter(w => !w.extra?.learn), mon = W.filter(w => now - w.at < 30 * DAY)
  add('用了', (W[0] ? '从 ' + day(W[0].at) + ' 起，' : '') + (days?.n ? '来过 ' + days.n + ' 天，' : '') + '画过 ' + W.length + ' 张（照着画 ' + copy.length + '，学画 ' + learned.length + '；拍下来的 ' + W.filter(w => w.how && w.how !== 'none').length + '）。最近三十天 ' + mon.length + ' 张')
  const st = new Map([...T.styles].map(([k, x]) => [k, x.length])), last = k => Math.max(...T.styles.get(k).map(w => w.at)); add('画风（画过／一共有，后面是露过面的）', top(st, 10, ([k, n]) => (SN.get(k)?.n || k) + ' ' + n + '／' + (stock.get(k) || 0) + '（' + PICS.filter(p => styleId(p) === k && seen[p.key]?.n).length + '）' + (now - last(k) > 60 * DAY ? '，两个月没画了' : '')))
  add('东西', top(new Map([...T.things].map(([k, x]) => [k, x.length])), 10, ([k, n]) => k + ' ' + n)); add('谁画的', top(tally(copy.map(w => wall(w.item)).filter(Boolean), p => whoOf(p, SRC)), 6, ([k, n]) => k + ' ' + n)); add('画法', top(new Map([...T.ways].map(([k, x]) => [k, x.length])), 8, ([k, n]) => (wayOf(k)?.n || k) + ' ' + n))
  const mins = T.months.reduce((a, M) => a + M.mins, 0), hr = tally(W, w => { const h = new Date(w.at).getHours(); return h < 5 ? '半夜' : h < 11 ? '早上' : h < 14 ? '中午' : h < 18 ? '下午' : '晚上' }); add('平常', (W.length ? '一张大概 ' + Math.max(1, Math.round(mins / W.length)) + ' 分钟；' : '') + top(hr, 2, ([k, n]) => k + ' ' + n))
  for (const P of PATHS) { const S = P.parts.flatMap(x => x.st), did = S.map(s => [s, T.learn.get(P.id + '/' + s.id) || []]).filter(x => x[1].length); if (!did.length) continue; const far = did[did.length - 1][0], ok = did.filter(([, w]) => { const m = w.filter(x => x.extra.mem && x.extra.ok != null); return m.length && m[m.length - 1].extra.ok >= 0 }).map(x => x[0].n), at = Math.max(...did.flatMap(x => x[1].map(w => w.at))); add('学画「' + P.n + '」', '走过 ' + did.length + '／' + S.length + ' 站，最远「' + far.n + '」，上次 ' + day(at) + (ok.length ? '；不看图画得出来的：' + ok.join('、') : '') + '；次数：' + did.map(([s, w]) => s.n + ' ' + w.length).join('、')) }
  add('自己说想多看', Object.entries(want).filter(x => x[1] > 0).map(([t]) => t[0] === '&' ? FAMS.find(f => f.id === t.slice(1))?.n : t[0] === '%' ? SN.get(t.slice(1))?.n : t.slice(1)).filter(Boolean).join('、')); add('说过不喜欢', Object.keys(nots).map(t => t[0] === '%' ? SN.get(t.slice(1))?.n : t[0] === '&' ? FAMS.find(f => f.id === t.slice(1))?.n : t.replace(/^[@#]/, '')).filter(Boolean).join('、'))
  const K = kept.filter(x => !x.off).map(x => wall(x.k)).filter(Boolean); add('留着没画', K.length ? K.length + ' 张（' + top(tally(K, p => SN.get(styleId(p))?.n), 5, ([k, n]) => k + ' ' + n) + '）' : '')
  const done = new Set(W.map(w => w.item)), drop = tally(sig.filter(s => s.t === 'start' && !done.has(s.k) && now - s.at > DAY), s => s.k); add('开始过、没画完的', top(drop, 8, ([k, n]) => (wall(k)?.n || '') + (n > 1 ? ' ' + n + ' 次' : '')).replace(/^、|、(?=、|$)/g, ''))
  const F = [...finds].filter(f => typeof f.q === 'string').sort((a, b) => b.at - a.at); add('找过、没有的（最该补）', F.filter(f => f.n === 0).slice(0, 14).map(f => f.q + (f.c > 1 ? ' ' + f.c + ' 次' : '')).join('、')); add('找过、有版权不能放的', F.filter(f => f.n < 0).slice(0, 10).map(f => f.q).join('、')); add('找得到的', F.filter(f => f.n > 0).slice(0, 14).map(f => f.q + '（' + f.n + ' 张）').join('、'))
  add('自己的照片变的线', pics.length ? pics.filter(p => !p.del).length + ' 张' : ''); L.push('（网页里现在一共 ' + PICS.filter(p => !p.mine).length + ' 张图、' + STYLES.length + ' 种画风）'); return L.join('\n')
}
// 屏幕上的那一页：看得到全文，按一下抄走
export async function openNews() {
  const [{ el, btn }, { page }, store] = await Promise.all([import('./kit.js'), import('./app.js'), import('./store.js')]), W = await store.works(), [finds, days] = await Promise.all([store.small.get('finds', []), store.small.get('days')]), s = store.st
  const text = news({ works: W, kept: s.kept, sig: s.sig, seen: s.seen, want: s.want, nots: s.nots, finds, days, pics: s.my }), pre = el('pre', 'newsp', text), msg = el('p', 'note', ''), copy = btn('复制', async () => { try { await navigator.clipboard.writeText(text); msg.textContent = '复制好了，去贴上就行。' } catch { const r = document.createRange(); r.selectNodeContents(pre); const g = window.getSelection(); g.removeAllRanges(); g.addRange(r); msg.textContent = '这台设备不让自动复制。已经帮你选好了，长按再点「拷贝」。' } }, 'main')
  page(el('div', 'after news', el('h1', '', '最近画了什么'), el('p', 'note', '想请 AI 加图、加练习，把这一段贴给它，它才知道你画什么、缺什么。里面只有数和图的名字，没有你的画、照片，也没有你取的名字。你不贴，谁也看不到。'), el('div', 'acts', copy), msg, pre), { name: 'newsp' })
}
