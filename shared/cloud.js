// 登录（Google）和云里的那一份画本（Firebase：登录 + Firestore，没有自己的服务器）。
// 先存本机，再慢慢放上去；两台设备合起来；拿掉的留一个记号。没登录的时候，这个文件连载入都不会载入。
//   云里长什么样：users/<人>（封面：用了多少、今天第几次）、users/<人>/book/<张>（w- 一张画、p- 照片变的线、s- 一台设备记得的、m- 一段日子做过的）、all/size（整个多满）
//   那一头的规矩：firestore.rules。每放一样，封面和 all/size 一起改，三样要么都成、要么都不成
import * as book from './book.js'
import { line, shot } from './small.js'
import CONF from './cloud-config.js'
const { meta, amend, bits } = book
const CF = { auth: 'https://identitytoolkit.googleapis.com/v1/accounts:', tok: 'https://securetoken.googleapis.com/v1/token', fs: 'https://firestore.googleapis.com/v1/', back: 'in.html', cap: 25e6, times: 600, base: 8000, page: 10, wait: 400, plain: false, ...CONF, ...(globalThis.__CLOUD || {}) }
export const ready = () => !!(CF.key && CF.project)
const DOC = `projects/${CF.project}/databases/(default)/documents`, te = new TextEncoder(), wait = ms => new Promise(r => setTimeout(r, ms)), oops = (why, o = {}) => Object.assign(new Error(why), { why, ...o }), when = w => w?.upd || w?.at || 0
const hex = async u => [...new Uint8Array(await crypto.subtle.digest('SHA-1', u))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('')
const PICS = ['ink', 'thing', 'self', 'photo'], strip = w => { const o = { ...w }; for (const k of [...PICS, 'hasInk', 'hasThing', 'hasSelf', 'hasPhoto', 'drew', '_h']) delete o[k]; return o }          // 一条记录里轻的部分
const sorted = o => Object.fromEntries(Object.entries(o).filter(x => x[1] !== undefined).sort((a, b) => a[0] < b[0] ? -1 : 1)), mark = async o => hex(te.encode(JSON.stringify(sorted(o))))          // 一条记录的指纹：变了就要放

// ———— 说话 ————  why：net 没有网 key 要重新登录 no 不准（别人刚放过，或满了）race 别人刚放过 day 今天放满了 server 那边坏了
async function ask(url, o) {
  let r; try { r = await fetch(url, { cache: 'no-store', ...o }) } catch { throw oops('net') }
  const j = await r.json().catch(() => null); if (r.ok) { if (j === null) throw oops('net'); return j }
  const e = (j?.[0] || j)?.error || {}; throw oops(r.status === 401 ? 'key' : r.status === 403 ? 'no' : r.status === 404 ? 'none' : r.status === 409 || e.status === 'FAILED_PRECONDITION' || e.status === 'ABORTED' ? 'race' : r.status === 429 ? 'day' : r.status >= 500 ? 'server' : 'odd', { status: r.status, say: e.message || '' })
}
const auth = (what, b) => ask(CF.auth + what + '?key=' + CF.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })
const keep = (r, id, f, s) => meta.set('cloud-key', { r, id, exp: Date.now() + (+s || 3600) * 1000 - 3e5 })          // 通行证管一小时，早五分钟就换；换的那一把（r）不会自己过期
async function token(fresh = false) {
  const k = await meta.get('cloud-key'); if (!k) throw oops('key'); if (!fresh && k.exp > Date.now()) return k.id
  const r = await ask(CF.tok + '?key=' + CF.key, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: k.r }) }).catch(e => { throw e.status === 400 ? oops('key', { say: e.say }) : e })
  await keep(r.refresh_token, r.id_token, 0, r.expires_in); return r.id_token
}
async function fs(path, b) { for (let n = 0; ; n++) try { return await ask(CF.fs + DOC + path, { method: 'POST', headers: { Authorization: 'Bearer ' + await token(n > 0), 'Content-Type': 'application/json' }, body: JSON.stringify(b) }) } catch (e) { if (e.why !== 'key' || n) throw e } }          // 401：通行证刚好过期，换一张再问一次

// ———— 登录 ————  整页去 Google，再整页回来（in.html）。钥匙不会出现在网址里：回来的只有一张用一次就没用的条子，Firebase 拿它去跟 Google 换
export async function go(from = '', lang = document.documentElement.lang) {
  const r = await auth('createAuthUri', { providerId: 'google.com', continueUri: new URL(CF.back, document.baseURI).href, authFlowType: 'CODE_FLOW', customParameter: { prompt: 'select_account', hl: lang } })
  await meta.set('cloud-go', { session: r.sessionId, state: new URL(r.authUri).searchParams.get('state') || '', from, at: Date.now() }); location.assign(r.authUri)
}
// 回来了。url：那一整条网址。返回 { ok, from, mix } 或 { why }：stopped 按了取消 late 太久、或不是从这里出去的
export async function back(url = location.href) {
  const q = new URL(url).searchParams, g = await meta.get('cloud-go'); if (!g || Date.now() - g.at > 15 * 6e4 || g.state && q.get('state') !== g.state) return { why: 'late' }
  if (!q.get('code')) { return { why: q.get('error') === 'access_denied' ? 'stopped' : 'odd', from: g.from } }
  let mine = false; await amend('cloud-go', o => { if (!o || o.used) return undefined; mine = true; return { ...o, used: Date.now() } })          // iPhone 有时候同一条网址会开两次：条子只能用一次，第二个等第一个的结果
  if (!mine) { for (let i = 0; i < 40; i++) { const c = await meta.get('cloud'); if (c?.since >= g.at) return { ok: true, from: g.from, mix: c.mix }; await wait(250) } return { why: 'late', from: g.from } }
  let r; try { r = await auth('signInWithIdp', { requestUri: url, sessionId: g.session, returnSecureToken: true, returnIdpCredential: false }) } catch (e) { return { why: e.why === 'odd' ? 'late' : e.why, say: e.say, from: g.from } }
  const was = await meta.get('cloud'), B = await meta.get('cloud-base'), other = B?.uid && B.uid !== r.localId && (await book.list()).some(w => B.m['w-' + w.id] && B.m['w-' + w.id] !== 'x')          // 这台里的画，是替另一个账号放过的：先问，不自己混进去
  await keep(r.refreshToken, r.idToken, 0, r.expiresIn); const c = { uid: r.localId, email: r.email || '', dev: was?.dev || B?.dev || Math.random().toString(36).slice(2, 7), since: Date.now(), at: 0, err: '', ...(other ? { mix: true } : {}) }; await meta.set('cloud', c); return { ok: true, from: g.from, mix: c.mix }          // cloud-go 不急着擦掉：第二个窗口晚一步来，还看得到已经成了；下一次登录会盖过去
}
export const who = () => meta.get('cloud').then(c => c || null)
export const mix = () => amend('cloud', c => { const o = { ...c }; delete o.mix; return o })          // 主人说「一起放进这个账号」
export const leave = async () => { await meta.set('cloud-key', null); await meta.set('cloud', null) }          // 这台不放了：只忘掉钥匙。画都在，云里的也在；同一个账号再进来，接着上次的

// ———— 云里的字和图 ————
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s) }, un64 = s => { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u }
const V = v => typeof v === 'string' ? { stringValue: v } : typeof v === 'number' ? { integerValue: String(v) } : { bytesValue: b64(v) }, F = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, V(v)]))
const U = d => { const o = {}; for (const k in d.fields) { const v = d.fields[k]; o[k] = 'integerValue' in v ? +v.integerValue : 'bytesValue' in v ? un64(v.bytesValue) : v.stringValue ?? v.timestampValue } return o }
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
const zero = uid => ({ uid, fu: '', f: { b: 0, c: 0, day: 0 }, seen: '1970-01-01T00:00:00Z', m: {}, n: {}, z: {}, u: {}, h: {}, s: {}, q: {} }); let C = null
async function pull(B) {
  const r = (await fs(':batchGet', { documents: [DOC + '/users/' + C.uid] }))[0]; B.skew = Date.parse(r.readTime) - Date.now(); if (!r.found) { if (B.fu) throw oops('gone'); return 0 }          // gone：云里那一份被清空了，不自己又放回去
  const f = U(r.found), fu = r.found.updateTime; if (fu === B.fu) return 0; const gone = new Map((await meta.get('gone') || []).map(g => [g.id, g.at])); let n = 0, from = new Date(Math.max(0, Date.parse(B.seen) - 1e4)).toISOString()          // 往回多看十秒：两边的钟差一点点也不会漏
  for (;;) {
    const L = (await fs('/users/' + C.uid + ':runQuery', { structuredQuery: { from: [{ collectionId: 'book' }], where: { fieldFilter: { field: { fieldPath: 't' }, op: 'GREATER_THAN', value: { timestampValue: from } } }, orderBy: [{ field: { fieldPath: 't' } }], limit: CF.page } })).filter(x => x.document)
    for (const { document: d } of L) { const id = d.name.split('/').pop(); from = d.fields.t.timestampValue; if (B.u[id] === d.updateTime) continue; const s = U(d), r = JSON.parse(s.j); if (id.startsWith('w-')) await mergeWork(id, r, s, B, gone.get(id.slice(2)) || 0); else if (id.startsWith('p-')) await mergePic(id, r, s, B, gone.get('my/' + id.slice(2)) || 0); else if (id.slice(2, 7) !== C.dev) await mergeDevice(id, r); B.n[id] = s.n; B.z[id] = heavy(s); B.u[id] = d.updateTime; n++ }
    if (from > B.seen) B.seen = from; await meta.set('cloud-base', B); if (L.length < CF.page) break          // 走一段记一下：断了接着来
  }
  B.fu = fu; B.f = { b: f.b, c: f.c, day: f.day, ...(f.cap ? { cap: f.cap } : {}) }; await meta.set('cloud-base', B); return n
}
const follow = async id => { await book.del(id); await amend('gone', L => (L || []).filter(g => g.id !== id)) }          // 别的设备拿掉的：照着拿掉，不用再记一次
async function mergeWork(K, r, s, B, g) {
  const id = K.slice(2), l = await book.get(id), rt = r.del || when(r), lt = when(l); B.h[K] ??= ''; const h = await print(s), same = B.h[K] === h
  if (r.del) { if (l && lt > r.del) { B.m[K] = 'old'; B.s[K] = ''; return } if (l) await follow(id); B.m[K] = 'x'; return }          // 拿掉以后又改过的，留着
  const R = strip(r); if (!l) { if (g >= rt) { B.m[K] = 'old'; return } const w = { ...R, ...unpack(r, s) }; await book.put(w); B.m[K] = await mark(R); B.h[K] = h; B.s[K] = await src(await book.get(id)); return }          // g：这里刚拿掉、还没告诉那边
  // 字和图分开合：字看谁后改；图看上次对好以后谁换过，两边都换过才看谁后改。补拍的照片，不会因为另一台后来改了一个字就没了
  const a = await mark(strip(l)), b = await mark(R), mine = lt > rt || lt === rt && a >= b, here = PICS.some(k => l[k]), there = heavy(s) > 0, now = await src(l), sure = !!B.s[K], lp = now !== B.s[K], rp = B.h[K] !== h
  const keep = !there || here && (sure && !lp ? !rp : sure && !rp ? true : mine), pics = o => Object.fromEntries(PICS.map(k => [k, o[k]])), look = o => Object.fromEntries(['how', 'size', 'inkAt', 'oldAt', 'shape', 'foot'].map(k => [k, o[k]])), own = sure && !lp && !rp          // keep：图留这台的；own：云里那几份图本来就是这台放的，原图留着
  let w = { ...(mine ? strip(l) : R), ...look(keep ? l : r), ...(keep ? pics(l) : unpack(r, s)) }; const odd = keep && here && !own, mixed = mine !== keep && (here || there) && !(own && !mine), eqs = a === b && !odd
  const other = (mine ? r : l).extra || {}, have = (mine ? l : r).extra || {}, lack = Object.keys(other).filter(k => !(k in have)); if (lack.length) w.extra = { ...Object.fromEntries(lack.map(k => [k, other[k]])), ...have }          // 两台各改了不同的一项（名字、画得出来了）：两项都留
  if (mine && keep && !lack.length) { B.m[K] = a === b && own ? a : 'old'; if (!own) { B.h[K] = h; B.s[K] = there || here ? '' : now } return }          // 这台的整份都算数：下面自己会放上去
  if (mixed || lack.length) w.upd = Math.max(lt, rt) + 1; await book.put(w); const after = await book.get(id); B.h[K] = h; B.s[K] = odd ? '' : await src(after); B.m[K] = mixed || odd || lack.length ? 'old' : await mark(strip(after)); void eqs
}
async function mergePic(K, r, s, B, g) {
  const id = K.slice(2), l = (await meta.get('pics') || []).find(p => p.id === id), rt = r.del || when(r), lt = when(l); if (r.del) { if (l && lt > r.del) { B.m[K] = 'old'; B.s[K] = ''; return } if (l) { await amend('pics', L => (L || []).filter(p => p.id !== id)); await bits.del([...l.has, 't'].map(k => 'pic:' + id + '.' + k)) } B.m[K] = 'x'; return }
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
  const j = JSON.stringify(rec), day = Math.floor((Date.now() + (B.skew || 0)) / 864e5), f = B.f, was = B.n[K] || 0, cap = f.cap || CF.cap, words = CF.base + te.encode(j).length; let p = s && { ...s }, z = s ? heavy(s) : B.z[K] || 0, short = false
  if (s) { for (const k of ['p', 'x', 'b', 'f', 'l']) if (p[k] && (f.b + words + z - was > cap - 1e6 || words + z > 1e6)) { z -= p[k].length; delete p[k]; short = true } if (short && !p.l) { p = {}; z = 0 } }          // 放不下：先不要照片，再不要别的，字一定要在。留 1 MB 给字
  const n = words + z; if (n > was) { if (f.b + n - was > cap) throw oops('full'); if (f.day === day && f.c >= CF.times) throw oops('day') }
  const t = [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], front = { b: f.b + n - was, day, c: f.day === day ? f.c + 1 : 1, ...(f.cap ? { cap: f.cap } : {}) }
  const r = await fs(':commit', { writes: [
    { update: { name: DOC + '/users/' + C.uid + '/book/' + K, fields: F({ j, n, ...p }) }, ...(s ? {} : { updateMask: { fieldPaths: ['j', 'n'] } }), updateTransforms: t },
    { update: { name: DOC + '/users/' + C.uid, fields: F({ v: 1, i: K, ...front }) }, updateTransforms: t, currentDocument: B.fu ? { updateTime: B.fu } : { exists: false } },          // 封面还是我上次看到的那一版，才准放；不是，就先拿新的
    { transform: { document: DOC + '/all/size', fieldTransforms: [{ fieldPath: 'b', increment: { integerValue: String(n - was) } }, ...t] } }] })
  B.fu = r.writeResults[1].updateTime; B.f = front; B.seen = r.writeResults[0].transformResults[0].timestampValue; B.u[K] = r.writeResults[0].updateTime; B.n[K] = n; B.z[K] = z; if (short) B.q[K] = 1; else if (s) delete B.q[K]; return p && print(p)
}
const ten = t => { const d = new Date(t), n = d.getUTCDate(); return d.toISOString().slice(0, 7) + (n < 11 ? 'a' : n < 21 ? 'b' : 'c') }
async function push(B, { state = true } = {}) {
  let sent = 0; const done = async (K, m) => { B.m[K] = m; await meta.set('cloud-base', B); sent++; CF.step?.(sent) }, room = (B.f.cap || CF.cap) - 1e6 - B.f.b > 1e6
  for (const g of new Map((await meta.get('gone') || []).map(g => [g.id, g])).values()) { const pic = g.id.startsWith('my/'), id = pic ? g.id.slice(3) : g.id, K = (pic ? 'p-' : 'w-') + id; if (!B.u[K] || B.m[K] === 'x' || (pic ? (await meta.get('pics') || []).some(p => p.id === id) : await book.get(id))) continue; await send(B, K, { id, del: g.at }, {}); await done(K, 'x') }          // 从来没放上去过的，不用说。同一张拿掉过两次（中间从别的设备回来过），算后一次
  for (const l of (await book.list()).reverse()) { const K = 'w-' + l.id, m = await mark(strip(l)); if (B.m[K] === m && !(B.q[K] && room)) continue; const w = await book.get(l.id); if (!w) continue; const o = strip(w), now = await src(w), rec = { ...o, _h: (w.ink ? 'i' : '') + (w.thing ? 't' : '') + (w.self ? 's' : '') + (w.photo ? 'p' : '') }, same = B.s[K] === now && B.u[K] && !B.q[K]; const h = await send(B, K, rec, same ? null : await pack(w)); if (h != null) B.h[K] = h; B.s[K] = now; await done(K, await mark(o)) }
  for (const p of (await meta.get('pics') || []).filter(p => !p.del)) { const K = 'p-' + p.id, m = await mark(p); if (B.m[K] === m && !(B.q[K] && room)) continue; const L = CF.plain ? b => b : line, s = {}; let all = true; for (const [n, k] of [['full', 'l'], ['f', 'f'], ['x', 'x'], ['b', 'b'], ['p', 'p']]) if (p.has.includes(n)) { const b = await bits.get('pic:' + p.id + '.' + n); if (!b) { all = false; break } s[k] = u8(n === 'p' && !CF.plain ? await shot(b) : await L(b)) } if (!all) continue; const h = await send(B, K, p, s); B.h[K] = h; await done(K, m) }          // 图还没到齐的先不放
  if (state) {
    const K = 's-' + C.dev, o = {}; for (const k of KEEP) o[k] = await meta.get(k); const prefs = Object.fromEntries(PREF.map(k => [k, localStorage.getItem('ddx-' + k)]).filter(x => x[1] != null)); if (Object.keys(prefs).length) o.prefs = prefs; const m = await mark(o); if (Object.values(o).some(v => v != null) && B.m[K] !== m) { await send(B, K, o, {}); await done(K, m) }
    const M = {}; for (const s of await meta.get('sig') || []) if (!s.d) (M[ten(s.at)] ||= []).push(s); for (const k in M) { const K = 'm-' + C.dev + '-' + k, N = 'did:' + C.dev + ':' + k, h = new Set(), L = [...(await meta.get(N) || []), ...M[k]].filter(s => { const x = s.at + s.k + s.t; return h.has(x) ? false : h.add(x) }).sort((a, b) => a.at - b.at), q = await mark(L); if (B.m[K] === q) continue; await meta.set(N, L); await send(B, K, L, {}); await done(K, q) }          // 做过的事：十天一份，全部留着（本机只有最近 1500 条）
  } return sent
}

// ———— 对一次 ————  返回 { ok, got, sent, short } 或 { why }
let going = null; const lock = f => navigator.locks ? navigator.locks.request('ddx-cloud', { ifAvailable: true }, l => l ? f() : { why: 'busy' }) : f()          // 开着两个窗口：只有一个在放
export const sync = (o = {}) => going ||= lock(async () => {
  let got = 0, sent = 0; try {
    C = await meta.get('cloud'); if (!C) return { why: 'off' }; if (C.mix) return { why: 'mix' }
    let B, no = 0, page = ''; for (let n = 0; ; n++) try { const A = await meta.get('cloud-base'); B = { ...zero(C.uid), ...(A?.uid === C.uid ? A : {}), dev: C.dev }; got += await pull(B); if (B.fu !== page) no = 0; sent += await push(B, o); await amend('cloud', v => v && ({ ...v, at: Date.now(), err: '' })); return { ok: true, got, sent, tries: n + 1, short: Object.keys(B.q).length, used: B.f.b } } catch (e) { if (e.why === 'no') { no++; page = B.fu } if (n > 8 || e.why !== 'race' && !(no && no < 3)) throw e; await wait(CF.wait * 1.6 ** Math.min(n, 6) * (.5 + Math.random())) }          // no：两台同时放，那一头也会说「不准」。封面变了，就是别人刚放过，再来；封面没变还说不准，才是真的满了
  } catch (e) { const why = e.why || 'odd'; try { await amend('cloud', v => v && ({ ...v, err: why })) } catch {} if (why === 'odd') console.warn(e); return { why, got, sent, say: e.say || e.message } }
}).finally(() => { going = null })

// ———— 全部不要了 ————  一张一张拿掉，再拿掉封面，再拿掉账号。手机里的画一张都不动。返回 { ok } 或 { why }：again 登录太久了，要再登录一次才准删
export const erase = () => lock(async () => { try {
  C = await meta.get('cloud'); if (!C) return { why: 'off' }; const B = zero(C.uid); let r = (await fs(':batchGet', { documents: [DOC + '/users/' + C.uid] }))[0]; B.skew = Date.parse(r.readTime) - Date.now(); const t = [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }]
  if (r.found) { let f = U(r.found), fu = r.found.updateTime; for (;;) { const L = (await fs('/users/' + C.uid + ':runQuery', { structuredQuery: { select: { fields: [{ fieldPath: 'n' }] }, from: [{ collectionId: 'book' }], limit: 20 } })).filter(x => x.document); if (!L.length) break; for (const { document: d } of L) { const n = +d.fields.n.integerValue, day = Math.floor((Date.now() + B.skew) / 864e5); f = { b: f.b - n, day, c: f.day === day ? f.c + 1 : 1, ...(f.cap ? { cap: f.cap } : {}) }; const a = await fs(':commit', { writes: [{ delete: d.name }, { update: { name: DOC + '/users/' + C.uid, fields: F({ v: 1, i: d.name.split('/').pop(), ...f }) }, updateTransforms: t, currentDocument: { updateTime: fu } }, { transform: { document: DOC + '/all/size', fieldTransforms: [{ fieldPath: 'b', increment: { integerValue: String(-n) } }, ...t] } }] }); fu = a.writeResults[1].updateTime } } await fs(':commit', { writes: [{ delete: DOC + '/users/' + C.uid }] }) }
  try { await auth('delete', { idToken: await token() }) } catch (e) { if (/LOGIN_AGAIN|TOO_OLD/.test(e.say)) return { why: 'again' }; throw e } await leave(); await meta.set('cloud-base', null); return { ok: true }
} catch (e) { return { why: e.why || 'odd', say: e.say || e.message } } })
