// 画到一半的东西。每一位各记各的，只在这台设备上：去看了别人、关掉这一页、过几天再来，笔画都还在。
// 用手指画过几笔的，留一个月；只是去开了一下相机的，留半小时。
const P = 'ddx-draft:', DAY = 864e5
export const keyOf = (way, item, own = '', re = '') => P + [way, item, own || '', re || ''].join('|')
export const inked = v => !!(v && (v.rec?.length || v.pen?.length || v.ink))
// 真的还没画完的：有笔画，还没存过。跟着画那一格里，有时写着旁边那一块（p），就不算这一位的；自己框的（frame.）算
export const undone = (v, item) => inked(v) && !v.kept && !(v.p && v.p !== item && !/^frame\./.test(item))
const parse = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, good = d => !!d && Date.now() - d.at < (inked(d.v) ? 30 * DAY : 18e5)
const mine = () => { const L = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith(P)) L.push(k) } } catch {} return L }
export const read = k => { const d = parse(k); return good(d) ? d.v : null }
// 所有画到一半的，最近的在前：{ way, item, own, at }
export const halves = () => mine().map(k => [k, parse(k)]).filter(([k, d]) => good(d) && undone(d.v, k.slice(P.length).split('|')[1])).sort((a, b) => b[1].at - a[1].at).map(([k, d]) => { const [way, item, own, re] = k.slice(P.length).split('|'); return { way, item, own, re, at: d.at } }).filter(x => !x.re)
export const drop = k => { try { localStorage.removeItem(k) } catch {} }
// 记下来，返回有没有记住。放不下：先请走只是去开过相机的，再请走一星期以前的旧草稿；还是放不下，就把请走的都放回去，老实说没记住
export function write(k, v) {
  const s = JSON.stringify({ at: Date.now(), v }), put = (k, s) => { try { localStorage.setItem(k, s); return true } catch { return false } }; if (put(k, s)) return true
  const old = mine().filter(x => x !== k).map(x => ({ k: x, s: localStorage.getItem(x), d: parse(x) })).filter(o => !inked(o.d?.v) || Date.now() - o.d.at > 7 * DAY).sort((a, b) => inked(a.d?.v) - inked(b.d?.v) || (a.d?.at || 0) - (b.d?.at || 0)), gone = []
  for (const o of old) { drop(o.k); gone.push(o); if (put(k, s)) return true } for (const o of gone) put(o.k, o.s); return false
}
for (const k of mine()) if (!good(parse(k))) drop(k)          // 过期的顺手清掉
