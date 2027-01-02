// 登录（Google）和云里的那一份画本。那一头是自己的一个小后台（server/：Vercel + Neon），和网页在同一个地址。
// 先存本机，再慢慢放上去；两台设备合起来；拿掉的留一个记号。没登录的时候，这个文件连载入都不会载入。
//   一样一份（sheet）：w- 一张画、p- 照片变的线、s- 一台设备记得的、m- 一段日子做过的。每放一份，整本的号码（rev）加一；「41 号以后有什么新的」问一句就知道
//   钥匙是一个只有那一头读得到的 cookie：网页上的程序（也就是这里）看不到它，也不用管它
import * as book from './book.js'
import { line, shot } from './small.js'
const { meta, amend, bits } = book
const CF = { api: document.querySelector('meta[name=book]')?.content || '', cap: 25e6, base: 440, wait: 400, plain: false, ...(globalThis.__CLOUD || {}) }
const te = new TextEncoder(), wait = ms => new Promise(r => setTimeout(r, ms)), oops = (why, o = {}) => Object.assign(new Error(why), { why, ...o }), when = w => w?.upd || w?.at || 0
const hex = async u => [...new Uint8Array(await crypto.subtle.digest('SHA-1', u))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('')
const PICS = ['ink', 'thing', 'self', 'photo'], strip = w => { const o = { ...w }; for (const k of [...PICS, 'hasInk', 'hasThing', 'hasSelf', 'hasPhoto', 'drew', '_h']) delete o[k]; return o }          // 一条记录里轻的部分
const sorted = o => Array.isArray(o) ? o.map(sorted) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(x => x[1] !== undefined).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, v]) => [k, sorted(v)])) : o, mark = async o => hex(te.encode(JSON.stringify(sorted(o))))          // 一条记录的指纹：变了就要放

// ———— 说话 ————  why：net 没有网 many 别的设备一下子拿掉很多张，要先问 key 要重新登录 race 别的设备刚放过 full 这本满了 all 大家的地方满了 day 今天放满了 server 那边坏了
async function ask(what, b) {
  let r; try { r = await fetch(CF.api + what, { cache: 'no-store', credentials: 'same-origin', ...(b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : {}) }) } catch { throw oops('net') }
  const j = await r.json().catch(() => null); if (r.ok) { if (j === null) throw oops('net'); return j } throw oops(r.status === 401 ? 'key' : r.status >= 500 || r.status === 404 ? 'server' : ['race', 'full', 'all', 'day'].includes(j?.why) ? j.why : 'odd', { status: r.status, rev: j?.rev })
}
// 那一头开了没有（主人还没在 Google 那边弄好，就没有）。说没有：十分钟以后打开再问一次；说有：一天问一次
export async function can(fresh = false) { if (!CF.api) return false; const c = await meta.get('cloud-can'); if (!fresh && c && Date.now() - c.at < (c.v ? 864e5 : 6e5)) return c.v; try { const v = !!(await ask('me')).can; await meta.set('cloud-can', { v, at: Date.now() }); return v } catch { return !!c?.v } }

// ———— 登录 ————  整页去 Google，再整页回来。去和回都是后台做的，回来的网址是 ./?in=ok、stopped、late；这里只问一句「我是谁」
export async function go(from = '', lang = document.documentElement.lang) { if (!(await ask('me')).can) { await meta.set('cloud-can', { v: false, at: Date.now() }); throw oops('off') } if (await meta.get('cloud-out')) await leave(); await meta.set('cloud-go', { from, at: Date.now() }); location.assign(CF.api + 'in?lang=' + (/^en/.test(lang) ? 'en' : 'zh')) }
// 邮箱只交到这里来：后台不存。一个五分钟的小饼干，读了就丢
const mail = () => { const m = /(?:^|; )__Host-mail=([\w-]+)/.exec(document.cookie); if (!m) return ''; document.cookie = '__Host-mail=; Path=/; Secure; SameSite=Strict; Max-Age=0'; try { return new TextDecoder().decode(Uint8Array.from(atob(m[1].replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0))) } catch { return '' } }
// 回来了：{ ok, mix } 或 { why }
export async function back() {
  let r; try { r = await ask('me') } catch (e) { return { why: e.why } } if (!r.who) return { why: 'late' }
  const was = await meta.get('cloud'), B = await meta.get('cloud-base'), other = B?.one && B.one !== r.who.one && [...(await book.list()).map(w => 'w-' + w.id), ...(await meta.get('pics') || []).filter(p => !p.del).map(p => 'p-' + p.id)].some(K => B.m[K] && B.m[K] !== 'x')          // 这台里的画，是替另一个账号放过的：先问，不自己混进去
  const c = { uid: r.who.id, one: r.who.one, email: mail() || (was?.uid === r.who.id ? was.email : '') || '', dev: was?.dev || B?.dev || Math.random().toString(36).slice(2, 7), since: Date.now(), at: 0, err: '', ...(other ? { mix: true } : {}) }; if (was?.one !== r.who.one) { const off = await meta.get('cloud-off') || 0; await amend('gone', L => (L || []).filter(g => B?.one === r.who.one && g.at < off)); if (B) await meta.set('cloud-base', { ...B, rev: 0, u: {} }) } await meta.set('cloud', c); return { ok: true, mix: c.mix }
}
export const who = () => meta.get('cloud').then(c => c || null)
export const mix = () => amend('cloud', c => { const o = { ...c }; delete o.mix; return o })          // 主人说「一起放进这个账号」
// 退出以后在这台拿掉的，只算这一台的：常常是不想把画留在别人的电脑上（cloud-off：什么时候退出的；下次登录，back() 照它分。另外记，不写进 cloud-base：那一份正在对的时候会被盖掉）。那一头没听到（没有网），就记着，下次打开先把它退完，不会又自己登录回去
export const leave = async () => { const c = await who(); let told = true; try { await ask('out', {}) } catch { told = false } await meta.set('cloud-out', told ? null : 1); if (c && !c.mix) await meta.set('cloud-off', Date.now()); await meta.set('cloud', null) }          // 这台不放了：画都在，云里的也在；同一个账号再进来，接着上次的

// ———— 云里的字和图 ————
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s) }, un64 = s => { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u }
const PART = ['l', 'f', 'x', 'b', 'p'], parts = s => Object.fromEntries(PART.filter(k => s[k]?.length).map(k => [k, s[k]])), heavy = s => PART.reduce((a, k) => a + (s[k]?.length || 0), 0), print = async s => (await Promise.all(PART.map(async k => s[k] ? await hex(s[k]) : ''))).join()
const u8 = b => new Uint8Array(b), buf = u => u.byteOffset || u.byteLength !== u.buffer.byteLength ? u.slice().buffer : u.buffer, eq = (a, b) => { if (!a || !b || a.byteLength !== b.byteLength) return false; const x = u8(a), y = u8(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false; return true }
const src = async w => (await Promise.all(PICS.map(async k => w[k] ? await hex(w[k]) : ''))).join()          // 这台里原图的指纹
// 一张画的图 → 放上去的几份。同一张图存了两三次的（ink、thing、self 常常一样），只放一份
async function pack(w) {
  const s = {}, L = CF.plain ? b => b : line, S = CF.plain ? b => b : shot, base = w.ink || w.thing; if (base) { s.l = u8(await L(base)); if (w.ink && w.thing && !eq(w.ink, w.thing) && (CF.plain || w.v !== 2)) s.f = u8(await L(w.thing)); }
  if (w.self && !eq(w.self, w.thing) && !eq(w.self, w.ink)) s.x = u8(await L(w.self, 900)); if (w.photo) s.p = u8(await S(w.photo)); return s
}
const unpack = (r, s) => { const h = r._h || '', o = { ink: null, thing: null, self: null, photo: null }; if (s.l) { const L = buf(s.l); o.thing = s.f ? buf(s.f) : L; o.ink = h.includes('i') ? L : null; o.self = h.includes('s') ? o.thing : null } if (s.x) o.self = buf(s.x); if (s.p) o.photo = buf(s.p); return o }

// ———— 先看别的设备放了什么 ————  B：上一次对好的样子。m 每张的指纹（'x' 已经知道拿掉了）n 每张占多少 z 其中图占多少 u 云里那张的版本 h 云里那几份图的指纹 s 那时候这台原图的指纹 q 图没放齐的
const zero = c => ({ uid: c.uid, one: c.one, rev: 0, f: { b: 0, cap: 0 }, m: {}, n: {}, z: {}, u: {}, h: {}, s: {}, q: {} }); let C = null, MANY = ''; const LOT = 10
async function pull(B) {
  let n = 0, off = 0; const gone = new Map((await meta.get('gone') || []).map(g => [g.id, g.at]))
  for (;;) {
    const a = await ask('pull', { since: B.rev }); if (B.ep && a.epoch !== B.ep || a.rev < B.rev) { Object.assign(B, zero(C)); delete B.ep; continue } B.ep = a.epoch; B.f = { b: a.used, cap: a.cap }          // 那一头整本换回了早一点的样子（从备份里拿回来）：我记得的号码不算数了，从头比一遍
    // 一下子要拿掉很多张：可能是别的设备出了错，或者账号被别人用了。先停下来问，不自己照做。keep：都留着（改成「刚刚改过」，它们就会再放上去）；take：照着拿掉
    { const L = []; for (const x of a.sheets) if (x.j.del && B.u[x.k] !== x.rev && B.m[x.k] !== 'x') { const id = x.k.slice(2), w = x.k[0] === 'w' ? await book.get(id) : (await meta.get('pics') || []).find(p => p.id === id); if (w && when(w) <= x.j.del) L.push([x.k, id, w, x.j.del]) } if (!MANY && (off += L.length) > LOT) throw oops('many', { n: off }); if (MANY === 'keep') for (const [k, id, w, del] of L) { const upd = Math.max(Date.now(), del + 1); k[0] === 'w' ? await book.put({ ...w, upd }) : await amend('pics', P => (P || []).map(p => p.id === id ? { ...p, upd } : p)) } }
    for (const { k: id, rev, j: r, n: size, parts: q } of a.sheets) { if (B.u[id] === rev) { B.rev = rev; continue } const s = Object.fromEntries(Object.entries(q).map(([k, v]) => [k, un64(v)])); if (id.startsWith('w-')) await mergeWork(id, r, s, B, gone.get(id.slice(2)) || 0); else if (id.startsWith('p-')) await mergePic(id, r, s, B, gone.get('my/' + id.slice(2)) || 0); else if (id.slice(2, 7) !== C.dev) await mergeDevice(id, r); B.n[id] = size; B.z[id] = heavy(s); B.u[id] = rev; B.rev = rev; n++ }
    if (!a.more) { B.rev = Math.max(B.rev, a.sheets.length ? 0 : a.rev); await meta.set('cloud-base', B); return n } await meta.set('cloud-base', B)          // 走一段记一下：断了接着来
  }
}
const follow = async id => { await book.del(id); await amend('gone', L => (L || []).filter(g => g.id !== id)) }          // 别的设备拿掉的：照着拿掉，不用再记一次
async function mergeWork(K, r, s, B, g) {
  const id = K.slice(2), l = await book.get(id), rt = r.del || when(r), lt = when(l); B.h[K] ??= ''; const h = await print(s), same = B.h[K] === h
  if (r.del) { if (l && B.m[K] === 'x') return; if (l && lt > r.del) { B.m[K] = 'old'; B.s[K] = ''; return } if (l) await follow(id); B.m[K] = 'x'; return }          // 拿掉以后又改过的，留着
  const R = strip(r); if (!l) { if (g >= rt) { B.m[K] = 'old'; return } const w = { ...R, ...unpack(r, s) }; await book.put(w); B.m[K] = await mark(R); B.h[K] = h; B.s[K] = await src(await book.get(id)); return }          // g：这里刚拿掉、还没告诉那边
  // 字和图分开合：字看谁后改；图看上次对好以后谁换过，两边都换过才看谁后改。补拍的照片，不会因为另一台后来改了一个字就没了
  const a = await mark(strip(l)), b = await mark(R), mine = lt > rt || lt === rt && a >= b, here = PICS.some(k => l[k]), there = heavy(s) > 0, hid = !there && !!r._h, now = await src(l), sure = !!B.s[K], lp = now !== B.s[K], rp = B.h[K] !== h; if (a === b && here && there && B.s[K] == null) { B.m[K] = a; B.h[K] = h; B.s[K] = now; return }
  const keep = !there || here && (sure && !lp ? !rp : sure && !rp ? true : mine), pics = o => Object.fromEntries(PICS.map(k => [k, o[k]])), look = o => Object.fromEntries(['how', 'size', 'inkAt', 'oldAt', 'shape', 'foot'].map(k => [k, o[k]])), own = sure && !lp && !rp          // keep：图留这台的；own：云里那几份图本来就是这台放的，原图留着
  let w = { ...(mine ? strip(l) : R), ...look(keep ? l : r), ...(keep ? pics(l) : unpack(r, s)) }; const odd = keep && here && !own && !hid, mixed = mine !== keep && (here || there) && !(own && !mine) && !hid, eqs = a === b && !odd
  const other = (mine ? r : l).extra || {}, have = (mine ? l : r).extra || {}, lack = Object.keys(other).filter(k => !(k in have)); if (lack.length) w.extra = { ...Object.fromEntries(lack.map(k => [k, other[k]])), ...have }          // 两台各改了不同的一项（名字、画得出来了）：两项都留
  if (mine && keep && !lack.length) { B.m[K] = a === b && own ? a : 'old'; if (!own) { B.h[K] = h; B.s[K] = !hid && (there || here) ? '' : now } return }          // 这台的整份都算数：下面自己会放上去
  if (mixed || lack.length) w.upd = Math.max(lt, rt) + 1; await book.put(w); const after = await book.get(id); B.h[K] = h; B.s[K] = odd ? '' : await src(after); B.m[K] = mixed || odd || lack.length ? 'old' : await mark(strip(after)); void eqs
}
async function mergePic(K, r, s, B, g) {
  const id = K.slice(2), l = (await meta.get('pics') || []).find(p => p.id === id), rt = r.del || when(r), lt = when(l); if (r.del) { if (l && B.m[K] === 'x') return; if (l && lt > r.del) { B.m[K] = 'old'; B.s[K] = ''; return } if (l) { await amend('pics', L => (L || []).filter(p => p.id !== id)); await bits.del([...l.has, 't'].map(k => 'pic:' + id + '.' + k)) } B.m[K] = 'x'; return }
  if (!l && g >= rt) { B.m[K] = 'old'; return } const b = await mark(r), a = l && await mark(l); if (a === b) { B.m[K] = a; return } if (l && (lt > rt || lt === rt && a > b) || !s.l) { B.m[K] = 'old'; B.s[K] = ''; return }          // !s.l：图没放齐的那种，这台拿不到，等有图的那台
  const h = await print(s), q = { ...r, has: [['full', 'l'], ['f', 'f'], ['x', 'x'], ['b', 'b'], ['p', 'p']].filter(([, k]) => s[k]).map(x => x[0]) }; if (!(l && B.h[K] === h)) await bits.many([['full', 'l'], ['f', 'f'], ['x', 'x'], ['b', 'b'], ['p', 'p']].filter(([, k]) => s[k]).map(([n, k]) => ['pic:' + id + '.' + n, buf(s[k])])); await amend('pics', L => [...(L || []).filter(p => p.id !== id), q].sort((x, y) => y.at - x.at)); B.m[K] = await mark(q); B.h[K] = h; B.s[K] = 'same'
}
const PREF = ['cats', 'left', 'learn', 'mixes', 'style', 'doll', 'steady', 'under'], KEEP = ['side', 'page', 'kept', 'want', 'finds', 'asks', 'friend', 'nots', 'votes', 'habit', 'lined', 'opens', 'seen2', 'seen'], plain = o => !!o && typeof o === 'object' && !Array.isArray(o)
async function mergeDevice(K, r) {
  const dev = K.slice(2, 7); if (K[0] === 'm') { await meta.set('did:' + dev + ':' + K.slice(8), r); await amend('sig', L => { const h = new Set((L || []).map(s => s.at + s.k + s.t)); return book.trimSig([...(L || []), ...r.filter(s => !h.has(s.at + s.k + s.t)).map(s => ({ ...s, d: dev }))].sort((a, b) => a.at - b.at)) }); return }
  if (Array.isArray(r.kept)) await amend('kept', L => { const M = new Map(); for (const x of [...(L || []), ...r.kept]) { const y = M.get(x.k); if (!y || x.at > y.at || x.at === y.at && !!x.off > !!y.off) M.set(x.k, x) } return [...M.values()].sort((a, b) => b.at - a.at) })
  if (plain(r.want)) await amend('want', o => { const m = { ...o }; for (const x in r.want) if (Math.abs(r.want[x]) > Math.abs(m[x] || 0)) m[x] = r.want[x]; return m }); if (Array.isArray(r.finds)) await amend('finds', L => book.joinFinds(L, r.finds))
  if (Array.isArray(r.asks)) await amend('asks', L => { const h = new Set((L || []).map(x => x.at)); return [...(L || []), ...r.asks.filter(x => x?.at && !h.has(x.at))].sort((x, y) => x.at - y.at).slice(-200) }); if (plain(r.friend)) await amend('friend', o => o?.at >= r.friend.at ? o : r.friend)
  for (const k of ['nots', 'votes']) if (plain(r[k])) await amend(k, o => { const m = { ...r[k], ...o }; for (const x in r[k]) if (typeof r[k][x] === 'number' && typeof o?.[x] === 'number') m[x] = Math.max(r[k][x], o[x]); return m }); if (plain(r.habit)) await amend('habit', o => ({ ...r.habit, ...o }))
  for (const k of ['seen2', 'seen']) if (plain(r[k])) await amend(k, o => { const m = { ...o }; for (const x in r[k]) { const a = r[k][x], b = m[x]; if (!plain(a)) continue; m[x] = { ...a, ...b }; for (const f of ['n', 'at', 'g', 'done', 'shown']) { const v = Math.max(a[f] || 0, b?.[f] || 0); if (v) m[x][f] = v } if ((a.o || 0) > (b?.o || 0)) { m[x].o = a.o; if (a.w) m[x].w = a.w } } return m })
  if (plain(r.prefs)) for (const k of PREF) if (typeof r.prefs[k] === 'string' && localStorage.getItem('ddx-' + k) == null) localStorage.setItem('ddx-' + k, r.prefs[k])          // 自己调过的：只补这台还没有的
  if (Array.isArray(r.side)) await amend('side', L => { const id = x => x.k + '|' + x.w + '|' + (x.opt?.d?.id || ''), h = new Set((L || []).map(id)); return [...(L || []), ...r.side.filter(x => x?.k && !h.has(id(x)))].slice(0, 9) }); if (r.page?.cells?.some(c => c)) await amend('page', o => o?.cells?.some(c => c) ? o : r.page)
  if (r.lined) await meta.set('lined', true); if (r.opens > 0) await amend('opens', v => Math.max(v || 0, r.opens))
}

// ———— 再把这里新的放上去 ————  一样一样放，新的先：满了、断了，最要紧的已经在上面
async function send(B, K, rec, s = null) {          // s：几份图；null：图没变，只换字
  const j = JSON.stringify(rec), f = B.f, was = B.n[K] || 0, cap = f.cap || CF.cap, words = CF.base + te.encode(j).length * 1.1; let p = s && { ...s }, z = s ? heavy(s) : B.z[K] || 0, short = false
  if (s) { for (const k of ['p', 'x', 'b', 'f', 'l']) if (p[k] && (f.b + words + z - was > cap - 1e6 || words + z > 1e6)) { z -= p[k].length; delete p[k]; short = true } if (short && !p.l) { p = {}; z = 0 } }          // 放不下：先不要照片，再不要别的，字一定要在。留 1 MB 给字
  const a = await ask('put', { k: K, seen: B.rev, j: rec, ...(s ? { parts: Object.fromEntries(Object.entries(parts(p)).map(([k, v]) => [k, b64(v)])) } : { keep: true }) })          // 整本的号码还是我上次看到的那一个，才准放；不是，就先拿新的
  B.rev = B.u[K] = a.rev; B.f = { b: a.used, cap: a.cap }; B.n[K] = a.n; B.z[K] = z; if (short) B.q[K] = 1; else if (s) delete B.q[K]; return p && print(p)
}
const ten = t => { const d = new Date(t), n = d.getUTCDate(); return d.toISOString().slice(0, 7) + (n < 11 ? 'a' : n < 21 ? 'b' : 'c') }
async function push(B, { state = true } = {}) {
  let sent = 0; const done = async (K, m) => { B.m[K] = m; await meta.set('cloud-base', B); sent++; CF.step?.(sent) }, room = (B.f.cap || CF.cap) - 1e6 - B.f.b > 1e6
  for (const g of new Map((await meta.get('gone') || []).map(g => [g.id, g])).values()) { const pic = g.id.startsWith('my/'), id = pic ? g.id.slice(3) : g.id, K = (pic ? 'p-' : 'w-') + id; if (!B.u[K] || B.m[K] === 'x' || (pic ? (await meta.get('pics') || []).some(p => p.id === id) : await book.get(id))) continue; await send(B, K, { id, del: g.at }, {}); await done(K, 'x') }          // 从来没放上去过的，不用说。同一张拿掉过两次（中间从别的设备回来过），算后一次
  for (const l of (await book.list()).reverse()) { const K = 'w-' + l.id, m = await mark(strip(l)); if (B.m[K] === m && !(B.q[K] && room)) continue; let w = await book.get(l.id); if (!w) continue; if (B.m[K] === 'x') { B.s[K] = ''; w = { ...w, upd: Date.now() }; await book.put(w) }          // 云里说拿掉了，这里却有：有人放回来的。算刚刚改过，不然别的设备又会把它拿掉；图也要重新放（拿掉的时候云里的图没有了）
    const o = strip(w), now = await src(w), rec = { ...o, _h: (w.ink ? 'i' : '') + (w.thing ? 't' : '') + (w.self ? 's' : '') + (w.photo ? 'p' : '') }, same = B.s[K] === now && B.u[K] && !B.q[K]; const h = await send(B, K, rec, same ? null : await pack(w)); if (h != null) B.h[K] = h; B.s[K] = now; await done(K, await mark(o)) }
  for (let p of (await meta.get('pics') || []).filter(p => !p.del)) { const K = 'p-' + p.id; if (B.m[K] === 'x') { p = { ...p, upd: Date.now() }; await amend('pics', L => (L || []).map(q => q.id === p.id ? p : q)) } const m = await mark(p); if (B.m[K] === m && !(B.q[K] && room)) continue; const L = CF.plain ? b => b : line, s = {}; let all = true; for (const [n, k] of [['full', 'l'], ['f', 'f'], ['x', 'x'], ['b', 'b'], ['p', 'p']]) if (p.has.includes(n)) { const b = await bits.get('pic:' + p.id + '.' + n); if (!b) { all = false; break } s[k] = u8(n === 'p' && !CF.plain ? await shot(b) : await L(b)) } if (!all) continue; const h = await send(B, K, p, s); B.h[K] = h; await done(K, m) }          // 图还没到齐的先不放
  if (state) {
    const K = 's-' + C.dev, o = {}; for (const k of KEEP) o[k] = await meta.get(k); const prefs = Object.fromEntries(PREF.map(k => [k, localStorage.getItem('ddx-' + k)]).filter(x => x[1] != null)); if (Object.keys(prefs).length) o.prefs = prefs; const m = await mark(o); if (Object.values(o).some(v => v != null) && B.m[K] !== m) { await send(B, K, o, {}); await done(K, m) }
    const M = {}; for (const s of await meta.get('sig') || []) if (!s.d) (M[ten(s.at)] ||= []).push(s); for (const k in M) { const K = 'm-' + C.dev + '-' + k, N = 'did:' + C.dev + ':' + k, h = new Set(), L = [...(await meta.get(N) || []), ...M[k]].filter(s => { const x = s.at + s.k + s.t; return h.has(x) ? false : h.add(x) }).sort((a, b) => a.at - b.at), q = await mark(L); if (B.m[K] === q) continue; await meta.set(N, L); await send(B, K, L, {}); await done(K, q) }          // 做过的事：十天一份，全部留着（本机只有最近 1500 条）
  } return sent
}

// ———— 对一次 ————  返回 { ok, got, sent, short } 或 { why }
let going = null; const lock = f => navigator.locks ? navigator.locks.request('ddx-cloud', { ifAvailable: true }, l => l ? f() : { why: 'busy' }) : f()          // 开着两个窗口：只有一个在放
export const sync = (o = {}) => going ||= lock(async () => {
  let got = 0, sent = 0; MANY = o.many || ''; try {
    C = await meta.get('cloud'); if (!C) return { why: 'off' }; if (C.mix) return { why: 'mix' }
    let B; for (let n = 0; ; n++) try { const A = await meta.get('cloud-base'); B = { ...zero(C), ...(A?.uid === C.uid && 'rev' in A ? A : {}), dev: C.dev }; got += await pull(B); sent += await push(B, o); await amend('cloud', v => v && ({ ...v, at: Date.now(), err: '', short: Object.keys(B.q).length })); return { ok: true, got, sent, tries: n + 1, short: Object.keys(B.q).length, used: B.f.b } } catch (e) { if (e.why !== 'race' || n > 8) throw e; await wait(CF.wait * 1.6 ** Math.min(n, 6) * (.5 + Math.random())) }          // race：别的设备刚放过，先拿来再放
  } catch (e) { const why = e.why || 'odd'; try { await amend('cloud', v => v && ({ ...v, err: why })) } catch {} if (why === 'odd') console.warn(e); return { why, got, sent, say: e.say || e.message } }
}).finally(() => { going = null })

// ———— 全部不要了 ————  账号和云里的全部，一下子都没有。手机里的画一张都不动。返回 { ok } 或 { why }
export const erase = () => lock(async () => { try { if (!await meta.get('cloud')) return { why: 'off' }; await ask('erase', { sure: true }); await meta.set('cloud', null); await meta.set('cloud-off', 0); await amend('cloud-base', B => B && ({ one: B.one, dev: B.dev, m: B.m, off: 0 })); return { ok: true } } catch (e) { return { why: e.why || 'odd' } } })
