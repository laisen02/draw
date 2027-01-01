// 存一份、读回来。第一版（那条长线）和第二版（我的）都用这一份，按哪个按钮，存下来的都一样多。
// 一个普通的压缩文件：里面是一张张图，加一份「画本.json」。旧的文件（v1）也读得回来。不要 import ui/app.js：它一载入就会开机。
import { zipper, openZip } from '../home/zip.js'
import { meta, amend, bits, list, get, put, trimSig, joinFinds } from './book.js'
import { picOf } from '../pics/index.js'
import { wayOf } from './all.js'
const KIND = [['thing', '画', 'png'], ['ink', '只有笔迹', 'png'], ['self', '剪下来的', 'png'], ['photo', '照片', 'jpg']]
const KEEP = ['side', 'finds', 'page', 'kept', 'want', 'days', 'asks', 'friend', 'shown', 'seen2', 'sig', 'nots', 'seen', 'votes', 'habit', 'lined', 'opens'], HALF = /^ddx-((pd|draft):|(mixes|mix|style|cats|left|learn|doll|hand)$)/          // HALF：在屏幕上画到一半的，在 localStorage 里
const day = t => new Date(t).toLocaleDateString('sv'), safe = s => (s || '').replace(/[\\/:*?"<>|\n]/g, ''), plain = o => !!o && typeof o === 'object' && !Array.isArray(o), quota = e => /quota/i.test((e?.name || '') + (e?.message || ''))
// since：只装这个时候以后新画的、改过的（画了几百张，全部装一次手机会吃不消）。喜欢什么、留着什么很小，每次都装。读回来本来就是合起来的，分几份也没关系
export async function pack(since = 0) {
  const Z = zipper(), works = [], pics = [], names = new Set(), once = b => { let x = b, n = 1; while (names.has(x)) x = b + ' ' + ++n; names.add(x); return x }, M = {}
  for (const k of KEEP) M[k] = await meta.get(k); const nw = await meta.get('now'); if (nw) M.side = [nw, ...(M.side || [])]; const mine = (await meta.get('pics') || []).filter(p => !p.del), named = new Map(mine.map(p => ['my/' + p.id, p.n]))
  for (const l of await list()) { if (l.del || since && (l.upd || l.at) <= since) continue; const w = await get(l.id); if (!w) continue; const n = picOf(w.item)?.n || named.get(w.item) || wayOf(w.way)?.name || '自己画的', base = once(day(w.at) + ' ' + safe(n)), o = { ...w, files: {} }; for (const [k, dir, ext] of KIND) { if (w[k]) { const f = dir + '/' + base + '.' + ext; Z.add({ name: f, data: new Uint8Array(w[k]), at: w.at }); o.files[k] = f } delete o[k] } works.push(o) }
  for (const p of mine) { if (since && (p.upd || p.at) <= since) continue; const base = once(day(p.at) + ' ' + safe(p.n)), f = {}; for (const k of p.has) { const b = await bits.get('pic:' + p.id + '.' + k); if (b) { f[k] = '照片变的线/' + base + '.' + k + (k === 'p' ? '.jpg' : '.png'); Z.add({ name: f[k], data: new Uint8Array(b), at: p.at }) } } pics.push({ ...p, files: f }) }
  const half = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (HALF.test(k)) half[k] = localStorage.getItem(k) } } catch {}
  Z.add({ name: '画本.json', data: new TextEncoder().encode(JSON.stringify({ v: 2, works, meta: M, pics, half, ids: (await list()).filter(w => !w.del).map(w => w.id) })), at: Date.now() }); return new File([Z.end()], '画点什么 ' + day(Date.now()) + (since ? ' 只有' + day(since) + '以后的' : '') + '.zip', { type: 'application/zip' })
}
// 手机上走分享，电脑上直接下载。真的交出去了才返回 true
export async function give(file) {
  if (globalThis.window?.tr) file = new File([file], window.tr(file.name), { type: file.type })          // 英文版：存出去的档名也是英文
  try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return true } } catch (e) { if (e.name === 'AbortError') return false }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); return true
}
export const noted = async (at = Date.now()) => { try { const o = await meta.get('saved'); await meta.set('saved', { was: !o ? 0 : at - o.at < 3 * 864e5 ? o.was || 0 : o.at, at, n: (await list()).length }) } catch {} }          // 记得存过了：画了十几张才再提醒
// 读回来：两边合起来，不是谁盖掉谁。文件不对就报错。返回 { n 新放进来几样, works pics kept half 这个文件里各有没有, bad 读不出来几张, full 放不下几张, thin 少了照片几张 }
export async function unpack(file) {
  const z = await openZip(file), head = await z.get('画本.json'), j = head && JSON.parse(new TextDecoder().decode(head)); if (!Array.isArray(j?.works)) throw new Error('works')
  const take = async f => { const d = f && await z.get(f); return d ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : null }, had = new Map((await list()).map(w => [w.id, w])), R = { n: 0, bad: 0, full: 0, thin: 0, works: j.works.length > 0, pics: !!j.pics?.length, kept: !!j.meta?.kept?.some(x => !x.off), half: Object.keys(j.half || {}).some(k => k.includes(':')) }, miss = e => { console.warn(e); quota(e) ? R.full++ : R.bad++ }
  for (const o of j.works) try {
    if (!o || typeof o.id !== 'string' || !(o.at > 0)) throw new Error('odd'); const h = had.get(o.id), newer = h && (o.upd || o.at) > (h.upd || h.at), bare = h?.hasThing && !o.files?.thing          // bare：那一份没拍、这边有照片
    if (h && (h.hasThing || !o.files?.thing) && (!newer || bare)) {          // 这一张已经在这里了。只是少了本子的照片，就补上照片，别的不动
      if (newer) { const g = await get(h.id); if (g) { await put({ ...g, extra: { ...g.extra, ...o.extra }, upd: o.upd }); R.n++ } }          // 只拿那边后来记的（名字、画得出来吗），图留这边的
      else if (h.hasThing && !h.hasPhoto && o.files?.photo && JSON.stringify(h.size) === JSON.stringify(o.size)) { const ph = await take(o.files.photo), g = ph && await get(h.id); if (g) { await put({ ...g, photo: ph }); R.n++ } } continue
    }
    const w = { ...o }; delete w.files; for (const [k] of KIND) { w[k] = await take(o.files?.[k]); if (o.files?.[k] && !w[k]) { if (k !== 'photo') throw new Error('少了 ' + k); R.thin++ } } await put(w); R.n++          // 照片坏了不要紧，画要在
  } catch (e) { miss(e) }
  const mine = new Map((await meta.get('pics') || []).map(p => [p.id, p.upd || p.at])); for (const p of j.pics || []) try { if (!p?.id || !Array.isArray(p.has)) throw new Error('odd'); if (mine.get(p.id) >= (p.upd || p.at)) continue; const L = []; for (const k of p.has) { const d = await take(p.files?.[k]); if (!d) throw new Error('少了图'); L.push(['pic:' + p.id + '.' + k, d]) } await bits.many(L); const q = { ...p }; delete q.files; await amend('pics', L => { const old = (L || []).find(x => x.id === q.id); if (old) q.has = [...new Set([...q.has, ...old.has])]; return [...(L || []).filter(x => x.id !== q.id), q].sort((a, b) => b.at - a.at) }); R.n++ } catch (e) { miss(e) }
  const m = plain(j.meta) ? j.meta : {}, both = (k, f) => m[k] == null ? null : amend(k, f).catch(miss)
  if (Array.isArray(m.kept)) await both('kept', L => { const M = new Map((L || []).map(x => [x.k, x])); for (const x of m.kept) { if (!x?.k) continue; const y = M.get(x.k); if (!y) { if (!x.off) R.n++; M.set(x.k, x) } else if (x.at > y.at) M.set(x.k, x) } return [...M.values()].sort((a, b) => b.at - a.at) })
  if (plain(m.want)) await both('want', o => { const q = { ...o }; for (const x in m.want) if (Math.abs(m.want[x]) > Math.abs(q[x] || 0)) q[x] = m.want[x]; return q })
  if (Array.isArray(m.sig)) await both('sig', L => { const h = new Set((L || []).map(s => s.at + s.k + s.t)); return trimSig([...(L || []), ...m.sig.filter(s => s && !h.has(s.at + s.k + s.t))].sort((a, b) => a.at - b.at)) })
  if (Array.isArray(m.finds)) await both('finds', L => joinFinds(L, m.finds))
  for (const k of ['nots', 'votes', 'habit']) if (plain(m[k])) await both(k, o => ({ ...m[k], ...o }))
  if (plain(m.seen2)) await both('seen2', S => { const o = { ...m.seen2 }; for (const k in S || {}) o[k] = { ...o[k], ...S[k], n: Math.max(S[k].n || 0, o[k]?.n || 0), at: Math.max(S[k].at || 0, o[k]?.at || 0) }; return o })
  if (plain(m.seen)) await both('seen', S => { const o = { ...S }; for (const k in m.seen) { const a = m.seen[k], b = S?.[k]; if (plain(a)) o[k] = { ...a, ...b, done: Math.max(a.done || 0, b?.done || 0) || undefined, shown: Math.max(a.shown || 0, b?.shown || 0) || undefined } } return o })
  if (Array.isArray(m.asks)) await both('asks', L => { const h = new Set((L || []).map(x => x.at)); return [...(L || []), ...m.asks.filter(x => x?.at && !h.has(x.at))].sort((x, y) => x.at - y.at).slice(-200) }); if (plain(m.friend)) await both('friend', o => o?.at >= m.friend.at ? o : m.friend); if (plain(m.days)) await both('days', o => ({ ...m.days, ...o, n: Math.max(o?.n || 0, m.days.n || 0) })); if (plain(m.shown)) await both('shown', o => ({ ...m.shown, ...o }))
  if (m.lined) await both('lined', () => true); if (m.opens > 0) await both('opens', v => Math.max(v || 0, m.opens))
  if (plain(j.half)) for (const k in j.half) if (HALF.test(k) && typeof j.half[k] === 'string') try { if (localStorage.getItem(k) == null) { localStorage.setItem(k, j.half[k]); R.n++ } } catch (e) { miss(e) }
  if (Array.isArray(m.side)) await both('side', L => { const k = x => x.k + '|' + x.w + '|' + (x.opt?.d?.id || '') + (x.opt?.d?.who || x.opt?.d?.friend || ''), h = new Set((L || []).map(k)); return [...(L || []), ...m.side.filter(x => x?.k && !h.has(k(x)))].slice(0, 9) }); if (m.page?.cells?.some(c => c)) await both('page', o => o?.cells?.some(c => c) ? o : m.page)
  { const here = new Set([...(await list()).map(w => w.id), ...(await meta.get('gone') || []).map(g => g.id)]); R.less = !!j.ids?.some(id => !here.has(id)) }
  if (R.n) await meta.set('saved', null).catch(() => {})          // 读进来的，时间比「上次存」早：下一次就全部存，不会漏
  return R
}
// 读完了怎么说：回来了什么、少了什么，照实说
export function said(R) {
  const L = [R.works && '画过的', R.pics && '照片变的', R.kept && '先留着的', R.half && '画到一半的'].filter(Boolean).join('、')
  if (R.full) return `这台设备满了，还差 ${R.full + R.bad} 张没放进来。文件是好的：腾一点地方，再放一次。`
  if (R.bad) return `放回来了，有 ${R.bad} 张读不出来，别的都在。`
  if (R.less) return '放回来了，可是这一份里只有后来画的。以前存的那几份也要选进来，才会齐。'
  if (!R.n) return '里面的，这里都有了。'
  return `放回来了：${L || '里面的'}都在。` + (R.thin ? `有 ${R.thin} 张少了本子的照片，画都在。` : '')
}
