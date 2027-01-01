// 画本保险箱（能跑的样子，规矩写在 docs/research/25）：主人自己的 GitHub 私人仓库。先存本机，再慢慢放上去；两台设备合起来；拿掉的留一个记号。
//   检查：tools/test/vault/（底下是真的 git 的假 GitHub）。没接上的时候，这个文件连载入都不会载入
import * as book from './book.js'
const { meta, amend, bits } = book
const CF = globalThis.__VAULT || {}, API = CF.api || 'https://api.github.com', PAUSE = CF.pause ?? 1000, BATCH = CF.batch || 8, NAME = CF.name || 'drawing-book'
const EXT = { ink: 'png', thing: 'png', self: 'png', photo: 'jpg' }, PEXT = { full: 'png', f: 'png', x: 'png', b: 'png', p: 'jpg' }          // PEXT：照片变的线（小图 t 不放，少了会自己再做）
const te = new TextEncoder(), td = new TextDecoder(), wait = ms => new Promise(r => setTimeout(r, ms)), ym = t => new Date(t).toISOString().slice(0, 7), when = w => w?.upd || w?.at || 0
const J = u8 => JSON.parse(td.decode(u8)), sorted = o => Object.fromEntries(Object.entries(o).sort((a, b) => a[0] < b[0] ? -1 : 1))
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s) }
// git 的指纹：和 GitHub 算出来的一模一样，所以不用下载就知道那边的是不是同一份。GitHub 现在开仓库可以选 SHA-256（预设还是 SHA-1）：看那边的指纹有多长就知道
let ALG = 'SHA-1'
export async function sha(u8, alg = ALG) { const h = te.encode('blob ' + u8.length + '\0'), a = new Uint8Array(h.length + u8.length); a.set(h); a.set(u8, h.length); return [...new Uint8Array(await crypto.subtle.digest(alg, a))].map(x => x.toString(16).padStart(2, '0')).join('') }
const mark = async o => (await sha(te.encode(JSON.stringify(sorted(o))), 'SHA-1')).slice(0, 16)          // 一条记录的指纹：变了就要放上去

let S = null, key = '', last = 0
async function call(m, path, body, raw) {
  if (body) { const d = PAUSE - (Date.now() - last); if (d > 0) await wait(d) }          // GitHub 请人：写东西一个一个来，隔一秒
  let r; try { r = await fetch(API + path, { method: m, cache: 'no-store', headers: { Authorization: 'Bearer ' + key, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2026-03-10', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) }) } catch (e) { throw Object.assign(new Error('没有网'), { why: 'net' }) } finally { if (body) last = Date.now() }
  if (r.ok) return raw ? new Uint8Array(await r.arrayBuffer().catch(() => { throw Object.assign(new Error('断在半路'), { why: 'net' }) })) : r.json().catch(() => { throw Object.assign(new Error('断在半路'), { why: 'net' }) })
  const t = (await r.text().catch(() => '')).slice(0, 300), h = +r.headers.get('retry-after') || (r.headers.get('x-ratelimit-remaining') === '0' ? Math.max(60, +r.headers.get('x-ratelimit-reset') - Date.now() / 1000) : /rate limit/i.test(t) ? 60 : 0)          // 「放太快」也是 403，要看它说什么
  throw Object.assign(new Error(r.status + ' ' + t), { status: r.status, wait: h, why: r.status === 401 ? 'key' : r.status === 404 ? 'lost' : r.status === 429 || h ? 'slow' : r.status === 403 ? 'read' : r.status === 409 || r.status === 422 ? 'race' : 'server' })
}
const R = p => '/repos/' + S.repo + p
const blob = async s => { const u = await call('GET', R('/git/blobs/' + s), null, true); if (await sha(u) !== s) throw Object.assign(new Error('下载坏了'), { why: 'net' }); return u }

// ———— 连上 ————  主人只要贴钥匙。仓库的名字是定好的
export async function connect(k, name = '') {
  key = k.trim(); const me = CF.login ? { login: CF.login } : await call('GET', '/user'), repo = me.login + '/' + NAME; S = { repo, name, dev: Math.random().toString(36).slice(2, 7), at: 0, err: '' }
  const r = await call('GET', R('')); if (!r.private) throw Object.assign(new Error('这个仓库是公开的，别人看得到，不放'), { why: 'open' })
  await meta.set('vault-base', null); await meta.set('vault-key', key); await meta.set('vault', S)
}
export const leave = async () => { await meta.set('vault-key', null); await meta.set('vault', null); await meta.set('vault-base', null); S = null }          // 不用了：只忘掉钥匙，画都还在，保险箱里的也还在

// ———— 先看别的设备放了什么 ————
const zero = () => ({ head: '', root: '', tree: {}, w: {}, p: {} })          // 上一次对好的样子：tree 是那边每个文件的指纹；w、p 是每一条记录的指纹（'x' = 已经知道拿掉了）
async function pull(B) {
  let ref; try { ref = await call('GET', R('/git/ref/heads/main')) } catch (e) { if (e.status !== 409) throw e; await call('PUT', R('/contents/README.md'), { message: '开了保险箱', content: b64(te.encode(README)) }); ref = await call('GET', R('/git/ref/heads/main')) }          // 409：刚开的空仓库，先放一张说明
  const head = ref.object.sha; ALG = head.length === 64 ? 'SHA-256' : 'SHA-1'; if (head === B.head) return 0
  const root = (await call('GET', R('/git/commits/' + head))).tree.sha, t = await call('GET', R('/git/trees/' + root + '?recursive=1')); if (t.truncated) throw Object.assign(new Error('太大了，一次列不完'), { why: 'big' })
  const T = {}; for (const e of t.tree) if (e.type === 'blob') T[e.path] = e.sha; if (T['book.json'] && T['book.json'] !== B.tree['book.json'] && J(await blob(T['book.json'])).v > 1) throw Object.assign(new Error('保险箱是更新的程序放的'), { why: 'newer' })
  const L = Object.keys(T).filter(p => p.endsWith('.json') && T[p] !== B.tree[p]).sort().reverse(); let n = 0          // 新的先来
  const gone = new Map((await meta.get('gone') || []).map(g => [g.id, g.at]))
  for (const p of L) { const d = p.split('/'), id = d.at(-1).slice(0, -5); if (d[0] === 'works') await mergeWork(id, J(await blob(T[p])), B, gone.get(id) || 0); else if (d[0] === 'photos') await mergePic(id, J(await blob(T[p])), B, gone.get('my/' + id) || 0); else if (d[0] === 'devices' && d[1] !== S.dev) await mergeDevice(d[1], id, J(await blob(T[p]))); B.tree[p] = T[p]; if (++n % 20 === 0) await meta.set('vault-base', B) }          // 走一段记一下：断了接着来
  const on = new Set(Object.keys(T).filter(p => p.endsWith('.json')).map(p => p.split('/').at(-1).slice(0, -5))); for (const m of [B.w, B.p]) for (const id in m) if (!on.has(id)) delete m[id]          // 以为放好了、那边却没有（仓库被删了重开）：重新放。拿掉的有记号，所以「没有」绝不等于「拿掉了」
  B.tree = T; B.head = head; B.root = root; await meta.set('vault-base', B); return n
}
const bare = r => { const { files, ...o } = r; return o }
const follow = async id => { await book.del(id); await amend('gone', L => (L || []).filter(g => g.id !== id)) }          // 别的设备拿掉的：这里照着拿掉，那边已经有记号了，这里不用再记
async function mergeWork(id, r, B, g) {
  const l = await book.get(id), rt = r.del || when(r), lt = when(l)
  if (r.del) { if (l && lt > r.del) { B.w[id] = 'old'; return } if (l) await follow(id); B.w[id] = 'x'; return }          // 拿掉以后又改过的，留着
  if (!l) { if (g >= rt) { B.w[id] = 'old'; return } const w = bare(r); for (const k in r.files) w[k] = (await blob(r.files[k])).buffer; await book.put(w); B.w[id] = await mark(await lightOf(id)); return }          // g：这里刚拿掉、还没告诉那边
  const a = await mark(await lightOf(id)), b = await mark(bare(r)); if (a === b) { B.w[id] = a; return }
  const mine = lt > rt || lt === rt && a > b, w = mine ? { ...l } : { ...bare(r) }; if (!mine) for (const k in r.files) w[k] = (await blob(r.files[k])).buffer          // 后改的算数；一样晚就比指纹，两台会选到同一份，不会来来回回
  const lost = mine ? r : l, from = async k => mine ? r.files[k] && (await blob(r.files[k])).buffer : l[k]; let fill = false; for (const k in lost.extra || {}) if (!(k in (w.extra || {}))) { w.extra = { ...w.extra, [k]: lost.extra[k] }; fill = true }
  if (!w.thing && (mine ? r.files.thing : l.thing)) { for (const k in EXT) w[k] = await from(k) || null; for (const k of ['how', 'size', 'inkAt', 'oldAt']) w[k] = lost[k]; fill = true }          // 赢的那一份没有拍、输的有：照片不能丢
  if (fill) w.upd = Math.max(lt, rt) + 1; await book.put(w); B.w[id] = fill || mine ? 'old' : await mark(await lightOf(id))
}
const lightOf = async id => { const w = await book.get(id); for (const k in EXT) delete w[k]; return w }
async function mergePic(id, r, B, g) {
  const l = (await meta.get('pics') || []).find(p => p.id === id), rt = r.del || when(r), lt = when(l), cut = () => amend('pics', L => (L || []).filter(p => p.id !== id))
  if (r.del) { if (l && lt > r.del) { B.p[id] = 'old'; return } if (l) { await cut(); await bits.del([...l.has, 't'].map(k => 'pic:' + id + '.' + k)) } B.p[id] = 'x'; return }
  if (!l && g >= rt) { B.p[id] = 'old'; return } const q = bare(r), b = await mark(q), a = l && await mark(l); if (a === b) { B.p[id] = a; return } if (l && (lt > rt || lt === rt && a > b)) { B.p[id] = 'old'; return }
  const got = []; for (const k in r.files) got.push(['pic:' + id + '.' + k, (await blob(r.files[k])).buffer]); await bits.many(got); await amend('pics', L => [...(L || []).filter(p => p.id !== id), q].sort((a, b) => b.at - a.at)); B.p[id] = b          // 先放图，再放那一条：断在中间也不会有一条没有图的
}
const PREF = ['cats', 'left', 'learn', 'mixes', 'style', 'doll']
const KEEP = ['side', 'page', 'kept', 'want', 'finds', 'asks', 'friend', 'nots', 'votes', 'habit', 'lined', 'opens', 'seen2', 'seen'], plain = o => !!o && typeof o === 'object' && !Array.isArray(o)
async function mergeDevice(dev, name, r) {
  if (name.startsWith('did-')) { await meta.set('did:' + dev + ':' + name.slice(4), r); await amend('sig', L => { const h = new Set((L || []).map(s => s.at + s.k + s.t)); return book.trimSig([...(L || []), ...r.filter(s => !h.has(s.at + s.k + s.t)).map(s => ({ ...s, d: dev }))].sort((a, b) => a.at - b.at)) }); return }          // d：别的设备上做的，不算这台的
  if (Array.isArray(r.kept)) await amend('kept', L => { const M = new Map(); for (const x of [...(L || []), ...r.kept]) { const y = M.get(x.k); if (!y || x.at > y.at || x.at === y.at && !!x.off > !!y.off) M.set(x.k, x) } return [...M.values()].sort((a, b) => b.at - a.at) })          // 留着、又不要了：看哪个晚
  if (plain(r.want)) await amend('want', o => { const m = { ...o }; for (const x in r.want) if (Math.abs(r.want[x]) > Math.abs(m[x] || 0)) m[x] = r.want[x]; return m })          // 想多看哪一堆：看哪个晚（负的是取消了）
  if (Array.isArray(r.finds)) await amend('finds', L => book.joinFinds(L, r.finds))
  if (Array.isArray(r.asks)) await amend('asks', L => { const h = new Set((L || []).map(x => x.at)); return [...(L || []), ...r.asks.filter(x => x?.at && !h.has(x.at))].sort((x, y) => x.at - y.at).slice(-200) }); if (plain(r.friend)) await amend('friend', o => o?.at >= r.friend.at ? o : r.friend)
  for (const k of ['nots', 'votes']) if (plain(r[k])) await amend(k, o => { const m = { ...r[k], ...o }; for (const x in r[k]) if (typeof r[k][x] === 'number' && typeof o?.[x] === 'number') m[x] = Math.max(r[k][x], o[x]); return m }); if (plain(r.habit)) await amend('habit', o => ({ ...r.habit, ...o }))
  for (const k of ['seen2', 'seen']) if (plain(r[k])) await amend(k, o => { const m = { ...o }; for (const x in r[k]) { const a = r[k][x], b = m[x]; if (!plain(a)) continue; m[x] = { ...a, ...b }; for (const f of ['n', 'at', 'g', 'done', 'shown']) { const v = Math.max(a[f] || 0, b?.[f] || 0); if (v) m[x][f] = v } if ((a.o || 0) > (b?.o || 0)) { m[x].o = a.o; if (a.w) m[x].w = a.w } } return m })
  if (plain(r.prefs)) for (const k of PREF) if (typeof r.prefs[k] === 'string' && localStorage.getItem('ddx-' + k) == null) localStorage.setItem('ddx-' + k, r.prefs[k]); if (Array.isArray(r.side)) await amend('side', L => { const id = x => x.k + '|' + x.w + '|' + (x.opt?.d?.id || ''), h = new Set((L || []).map(id)); return [...(L || []), ...r.side.filter(x => x?.k && !h.has(id(x)))].slice(0, 9) }); if (r.page?.cells?.some(c => c)) await amend('page', o => o?.cells?.some(c => c) ? o : r.page); if (r.lined) await meta.set('lined', true); if (r.opens > 0) await amend('opens', v => Math.max(v || 0, r.opens))
}

// ———— 再把这里新的放上去 ————
async function push(B, { state = true } = {}) {
  const T = B.tree, at = new Map(Object.keys(T).filter(p => p.endsWith('.json')).map(p => [p.split('/').at(-1).slice(0, -5), p.slice(0, -5)])), have = new Set(Object.values(T)), jobs = []; let sent = 0
  for (const g of await meta.get('gone') || []) { const pic = g.id.startsWith('my/'), id = pic ? g.id.slice(3) : g.id, m = pic ? B.p : B.w, d = at.get(id); if (!d || !m[id] || m[id] === 'x') continue; if (pic ? (await meta.get('pics') || []).some(p => p.id === id) : await book.get(id)) continue; jobs.push(async () => ({ in: [...Object.keys(T).filter(p => p.startsWith(d + '.') && !p.endsWith('.json')).map(p => [p, null]), [d + '.json', JSON.stringify({ id, del: g.at })]], ok: () => { m[id] = 'x' } })) }          // 从来没放上去过的，不用说
  const one = async (dir, rec, ext, get, m, id, f) => { const files = {}, L = []; for (const k in ext) { const b = await get(k), p = dir + '.' + k + '.' + ext[k]; if (!b) { if (T[p]) L.push([p, null]); continue } const u = new Uint8Array(b), s = await sha(u); files[k] = s; if (T[p] !== s) { if (!have.has(s)) { const r = await call('POST', R('/git/blobs'), { content: b64(u), encoding: 'base64' }); if (r.sha !== s) throw Object.assign(new Error('放上去的和这里的不一样'), { why: 'net' }); have.add(s); sent++ } L.push([p, s]) } } L.push([dir + '.json', JSON.stringify({ ...rec, files })]); return { in: L, ok: () => { m[id] = f } } }
  for (const w of await book.list()) if (B.w[w.id] !== await mark(w)) jobs.push(async () => { const W = await book.get(w.id); if (!W) return null; const l = { ...W }; for (const k in EXT) delete l[k]; return one('works/' + ym(l.at) + '/' + l.id, l, EXT, k => W[k], B.w, l.id, await mark(l)) })          // 真的要放的时候再读一次：放到一半主人又改了，下一轮会看出来
  for (const p of (await meta.get('pics') || []).filter(p => !p.del)) if (B.p[p.id] !== await mark(p)) jobs.push(async () => { const have = Object.fromEntries(await Promise.all(p.has.map(async k => [k, await bits.get('pic:' + p.id + '.' + k)]))); if (p.has.some(k => !have[k])) return null; return one('photos/' + p.id, p, PEXT, k => have[k], B.p, p.id, await mark(p)) })          // 图还没到齐的先不放
  if (state) { const o = { v: 1, name: S.name }; for (const k of KEEP) o[k] = await meta.get(k); o.prefs = Object.fromEntries(PREF.map(k => [k, localStorage.getItem('ddx-' + k)]).filter(x => x[1] != null)); if (!Object.keys(o.prefs).length) delete o.prefs; if (!Object.values(o).slice(2).every(v => v == null)) await device('state', o); const M = {}; for (const s of await meta.get('sig') || []) if (!s.d) (M[ym(s.at)] ||= []).push(s); for (const m in M) { const k = 'did:' + S.dev + ':' + m, h = new Set(), L = [...(await meta.get(k) || []), ...M[m]].filter(s => { const x = s.at + s.k + s.t; return h.has(x) ? false : h.add(x) }).sort((a, b) => a.at - b.at); await meta.set(k, L); await device('did-' + m, L) } }          // did：每个月做过的事，全部留着（本机的 sig 只有最近 1500 条）
  async function device(n, o) { const p = 'devices/' + S.dev + '/' + n + '.json', t = JSON.stringify(o), s = await sha(te.encode(t)); if (T[p] !== s) jobs.push(async () => ({ in: [[p, t]], ok() {} })) }
  if (jobs.length && !T['book.json']) jobs.unshift(async () => ({ in: [['book.json', JSON.stringify({ app: '画点什么', v: 1 })]], ok() {} }))
  for (let i = 0; i < jobs.length; i += BATCH) {
    const D = []; for (const j of jobs.slice(i, i + BATCH)) { const d = await j(); if (d) D.push(d) } const L = D.flatMap(d => d.in); if (!L.length) continue
    const t = await call('POST', R('/git/trees'), { base_tree: B.root, tree: L.map(([path, v]) => ({ path, mode: '100644', type: 'blob', ...(v === null ? { sha: null } : path.endsWith('.json') ? { content: v } : { sha: v }) })) })
    const c = await call('POST', R('/git/commits'), { message: '存了 ' + D.length + ' 样（' + (S.name || S.dev) + '）', tree: t.sha, parents: [B.head] }); await call('PATCH', R('/git/refs/heads/main'), { sha: c.sha, force: false })          // force: false：别的设备刚放过就会被挡下来（422），回去先看再放，绝不盖掉
    for (const [p, v] of L) if (v === null) delete T[p]; else T[p] = p.endsWith('.json') ? await sha(te.encode(v)) : v; for (const d of D) d.ok(); B.head = c.sha; B.root = t.sha; await meta.set('vault-base', B); CF.step?.(Math.min(jobs.length, i + BATCH), jobs.length)
  }
  return { jobs: jobs.length, sent }
}

// ———— 对一次 ————  返回 { ok } 或 { why }：net 没有网 key 钥匙不行 lost 找不到 read 只能看 slow 等一下 race 一直抢不到
let going = null; const lock = f => navigator.locks ? navigator.locks.request('ddx-vault', { ifAvailable: true }, l => l ? f() : { why: 'busy' }) : f()          // 开着两个窗口：只有一个在放
export const sync = (o = {}) => going ||= lock(async () => {
  try {
    S = await meta.get('vault'); key = await meta.get('vault-key'); if (!S || !key) return { why: 'off' }
    if (Date.now() - (S.look || 0) > 864e5) { const r = await call('GET', R('')); if (!r.private) throw Object.assign(new Error('保险箱变成公开的了，先不放'), { why: 'open' }); await amend('vault', v => ({ ...v, look: Date.now() })) }          // 一天看一眼：还是不是只有主人看得到
    for (let n = 0; ; n++) try { const B = { ...zero(), ...await meta.get('vault-base') }, got = await pull(B), r = await push(B, o); await amend('vault', v => ({ ...v, at: Date.now(), err: '' })); return { ok: true, got, ...r, tries: n + 1 } } catch (e) { if (e.why !== 'race' || n > 6) throw e; await wait((CF.back ?? 400) * 1.6 ** n * (.5 + Math.random())) }
  } catch (e) { const why = e.why || 'odd'; try { await amend('vault', v => v && ({ ...v, err: why })) } catch {} if (why === 'odd') console.warn(e); return { why, wait: e.wait || 0, say: e.message } }
}).finally(() => { going = null })
// 都在不在：这里每一张画、每一张图，和那边的指纹一样不一样。不用下载。少了的，记成「还没放」，下一次对的时候会补上去
export async function check() {
  S = await meta.get('vault'); key = await meta.get('vault-key'); const B = { ...zero(), ...await meta.get('vault-base') }, head = (await call('GET', R('/git/ref/heads/main'))).object.sha, t = await call('GET', R('/git/trees/' + (await call('GET', R('/git/commits/' + head))).tree.sha + '?recursive=1')), T = Object.fromEntries(t.tree.map(e => [e.path, e.sha])), miss = []; ALG = head.length === 64 ? 'SHA-256' : 'SHA-1'
  const see = async (d, id, m, ext, get) => { let bad = !T[d + '.json']; for (const k in ext) { const b = await get(k); if (b && T[d + '.' + k + '.' + ext[k]] !== await sha(new Uint8Array(b))) bad = true } if (bad) { miss.push(d); m[id] = 'old' } }
  for (const w of await book.list()) { const W = await book.get(w.id); await see('works/' + ym(w.at) + '/' + w.id, w.id, B.w, EXT, k => W[k]) } for (const p of await meta.get('pics') || []) await see('photos/' + p.id, p.id, B.p, PEXT, k => p.has.includes(k) && bits.get('pic:' + p.id + '.' + k))
  if (miss.length) { B.tree = T; await meta.set('vault-base', B) } return miss
}
const README = `# 画本保险箱

这是「画点什么」自动放进来的，只有你自己看得到。不用打开，也不用管它。

- \`works/年-月/\`：画过的。\`.photo.jpg\` 本子上的照片，\`.thing.png\` 剪下来的，\`.json\` 哪天画的、照着哪张、用什么画法。
- \`photos/\`：你的照片变成的线。
- \`devices/\`：每台设备上看过、留下、做过什么。
- 拿掉的画，那个 \`.json\` 里只剩 \`del\`（哪时候拿掉的）；以前的样子还在这个仓库的历史里。

给帮忙的 AI：时间都是毫秒（UTC）。想写东西给主人看，放在 \`from-ai/\`，别的都不要改。
`
