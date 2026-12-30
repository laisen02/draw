// 存一份、读回来。第一版（那条长线）和第二版（我的）都用这一份，按哪个按钮，存下来的都一样多。
// 一个普通的压缩文件：里面是一张张图，加一份「画本.json」。旧的文件（v1）也读得回来。不要 import ui/app.js：它一载入就会开机。
import { zipper, openZip } from '../home/zip.js'
import { meta, amend, bits, list, get, put } from './book.js'
import { picOf } from '../pics/index.js'
import { wayOf } from './all.js'
const KIND = [['thing', '画', 'png'], ['ink', '只有笔迹', 'png'], ['self', '剪下来的', 'png'], ['photo', '照片', 'jpg']]
const KEEP = ['kept', 'seen2', 'sig', 'nots', 'seen', 'votes', 'habit', 'lined', 'opens'], HALF = /^ddx-((pd|draft):|(mixes|mix|style)$)/          // HALF：在屏幕上画到一半的，在 localStorage 里
const day = t => new Date(t).toLocaleDateString('sv'), safe = s => (s || '').replace(/[\\/:*?"<>|\n]/g, ''), plain = o => !!o && typeof o === 'object' && !Array.isArray(o), quota = e => /quota/i.test((e?.name || '') + (e?.message || ''))
export async function pack() {
  const Z = zipper(), works = [], pics = [], names = {}, once = b => { const n = names[b] = (names[b] || 0) + 1; return n > 1 ? b + ' ' + n : b }, M = {}
  for (const k of KEEP) M[k] = await meta.get(k); const mine = (await meta.get('pics') || []).filter(p => !p.del), named = new Map(mine.map(p => ['my/' + p.id, p.n]))
  for (const l of await list()) { if (l.del) continue; const w = await get(l.id); if (!w) continue; const n = picOf(w.item)?.n || named.get(w.item) || wayOf(w.way)?.name || '自己画的', base = once(day(w.at) + ' ' + safe(n)), o = { ...w, files: {} }; for (const [k, dir, ext] of KIND) { if (w[k]) { const f = dir + '/' + base + '.' + ext; Z.add({ name: f, data: new Uint8Array(w[k]), at: w.at }); o.files[k] = f } delete o[k] } works.push(o) }
  for (const p of mine) { const base = once(day(p.at) + ' ' + safe(p.n)), f = {}; for (const k of p.has) { const b = await bits.get('pic:' + p.id + '.' + k); if (b) { f[k] = '照片变的线/' + base + '.' + k + (k === 'p' ? '.jpg' : '.png'); Z.add({ name: f[k], data: new Uint8Array(b), at: p.at }) } } pics.push({ ...p, files: f }) }
  const half = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (HALF.test(k)) half[k] = localStorage.getItem(k) } } catch {}
  Z.add({ name: '画本.json', data: new TextEncoder().encode(JSON.stringify({ v: 2, works, meta: M, pics, half })), at: Date.now() }); return new File([Z.end()], '画点什么 ' + day(Date.now()) + '.zip', { type: 'application/zip' })
}
// 手机上走分享，电脑上直接下载。真的交出去了才返回 true
export async function give(file) {
  try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return true } } catch (e) { if (e.name === 'AbortError') return false }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); return true
}
export const noted = async () => { try { await meta.set('saved', { at: Date.now(), n: (await list()).length }) } catch {} }          // 记得存过了：画了十几张才再提醒
// 读回来：两边合起来，不是谁盖掉谁。文件不对就报错。返回 { n 新放进来几样, works pics kept half 这个文件里各有没有, bad 读不出来几张, full 放不下几张, thin 少了照片几张 }
export async function unpack(file) {
  const z = await openZip(file), head = await z.get('画本.json'), j = head && JSON.parse(new TextDecoder().decode(head)); if (!Array.isArray(j?.works)) throw new Error('works')
  const take = async f => { const d = f && await z.get(f); return d ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : null }, had = new Map((await list()).map(w => [w.id, w])), R = { n: 0, bad: 0, full: 0, thin: 0, works: j.works.length > 0, pics: !!j.pics?.length, kept: !!j.meta?.kept?.length, half: Object.keys(j.half || {}).some(k => k.includes(':')) }, miss = e => { console.warn(e); quota(e) ? R.full++ : R.bad++ }
  for (const o of j.works) try {
    if (!o || typeof o.id !== 'string' || !(o.at > 0)) throw new Error('odd'); const h = had.get(o.id)
    if (h && (h.hasThing || !o.files?.thing)) {          // 这一张已经在这里了。只是少了本子的照片，就补上照片，别的不动
      if (h.hasThing && !h.hasPhoto && o.files?.photo && JSON.stringify(h.size) === JSON.stringify(o.size)) { const ph = await take(o.files.photo), g = ph && await get(h.id); if (g) { await put({ ...g, photo: ph }); R.n++ } } continue
    }
    const w = { ...o }; delete w.files; for (const [k] of KIND) { w[k] = await take(o.files?.[k]); if (o.files?.[k] && !w[k]) { if (k !== 'photo') throw new Error('少了 ' + k); R.thin++ } } await put(w); R.n++          // 照片坏了不要紧，画要在
  } catch (e) { miss(e) }
  const mine = new Set((await meta.get('pics') || []).map(p => p.id)); for (const p of j.pics || []) try { if (!p?.id || !Array.isArray(p.has)) throw new Error('odd'); if (mine.has(p.id)) continue; const L = []; for (const k of p.has) { const d = await take(p.files?.[k]); if (!d) throw new Error('少了图'); L.push(['pic:' + p.id + '.' + k, d]) } await bits.many(L); const q = { ...p }; delete q.files; await amend('pics', L => [...(L || []).filter(x => x.id !== q.id), q].sort((a, b) => b.at - a.at)); R.n++ } catch (e) { miss(e) }
  const m = plain(j.meta) ? j.meta : {}, both = (k, f) => m[k] == null ? null : amend(k, f).catch(miss)
  if (Array.isArray(m.kept)) await both('kept', L => { const N = m.kept.filter(x => x?.k && !(L || []).some(y => y.k === x.k)); R.n += N.length; return [...(L || []), ...N].sort((a, b) => b.at - a.at) })
  if (Array.isArray(m.sig)) await both('sig', L => { const h = new Set((L || []).map(s => s.at + s.k + s.t)); return [...(L || []), ...m.sig.filter(s => s && !h.has(s.at + s.k + s.t))].sort((a, b) => a.at - b.at).slice(-1500) })
  for (const k of ['nots', 'votes', 'habit']) if (plain(m[k])) await both(k, o => ({ ...m[k], ...o }))
  if (plain(m.seen2)) await both('seen2', S => { const o = { ...m.seen2 }; for (const k in S || {}) o[k] = { ...o[k], ...S[k], n: Math.max(S[k].n || 0, o[k]?.n || 0), at: Math.max(S[k].at || 0, o[k]?.at || 0) }; return o })
  if (plain(m.seen)) await both('seen', S => { const o = { ...S }; for (const k in m.seen) { const a = m.seen[k], b = S?.[k]; if (plain(a)) o[k] = { ...a, ...b, done: Math.max(a.done || 0, b?.done || 0) || undefined, shown: Math.max(a.shown || 0, b?.shown || 0) || undefined } } return o })
  if (m.lined) await both('lined', () => true); if (m.opens > 0) await both('opens', v => Math.max(v || 0, m.opens))
  if (plain(j.half)) for (const k in j.half) if (HALF.test(k) && typeof j.half[k] === 'string') try { if (localStorage.getItem(k) == null) { localStorage.setItem(k, j.half[k]); R.n++ } } catch (e) { miss(e) }
  return R
}
// 读完了怎么说：回来了什么、少了什么，照实说
export function said(R) {
  const L = [R.works && '画过的', R.pics && '照片变的', R.kept && '先留着的', R.half && '画到一半的'].filter(Boolean).join('、')
  if (R.full) return `这台设备满了，还差 ${R.full + R.bad} 张没放进来。文件是好的：腾一点地方，再读一次。`
  if (R.bad) return `读回来了，有 ${R.bad} 张读不出来，别的都在。`
  if (!R.n) return '里面的，这里都有了。'
  return `读回来了：${L || '里面的'}都在。` + (R.thin ? `有 ${R.thin} 张少了本子的照片，画都在。` : '')
}
