// 登录（用 Google）：换手机、换电脑，画也在。那一头（server/）说「开了」，按钮才会出现：主人把 Google 给的两个值放进 Vercel，它自己就开了，这里不用改
//   没有后台的地方（自己电脑上的、GitHub 上的那一份），index.html 里 <meta name=book> 是空的：什么都不摆，什么都不问。真正登录、放和拿的在 shared/cloud.js；没登录就连载入都不载入。不登录什么都能用，画的第一份永远在这台设备里
import { el, btn, HI } from './kit.js'
import * as store from './store.js'
import { page, stale, tell } from './app.js'
const K = () => import('../shared/cloud.js'); export let can = false          // 那一头开了没有：上次问到的。开机以后空下来才再问（ask），不让人等
export const known = async () => can = !!(await store.meta.get('cloud-can').catch(() => null))?.v
export async function ask() { const was = await known(), v = await (await K()).can(); can = v; if (v !== was) stale('mine') }
const who = () => can ? store.meta.get('cloud').catch(() => null) : Promise.resolve(null)
const G = '<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.96 10.71A5.41 5.41 0 0 1 3.68 9c0-.6.1-1.17.28-1.71V4.96H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.04l3-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58z"/></svg>'
const when = t => { if (!t) return ''; const d = new Date(t), h = d.toLocaleTimeString(window.EN ? 'en-GB' : 'zh-CN', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === new Date().toDateString() ? '今天 ' + h : d.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' }) }
const SAY = { net: '现在连不上网。画都在这台设备里，有网了会自己放。', key: '要再登录一次。画都在。', day: '今天放了很多，剩下的明天自己接着放。', full: '云里的地方满了。新画的图留在这台设备里，文字照样记着。', all: '云里暂时放不下，画都在这台设备里。', server: '那一头现在有点忙，过一阵子会自己再试。', busy: '另一个窗口正在放。', many: '别的设备拿掉了很多张。这台里的还在，要不要一起拿掉，按这里说一声。' }, say = w => SAY[w] || '没放成。画都在这台设备里，过一阵子会自己再试。'

// ———— 自己走一趟：开机以后、画完一张以后、网回来以后、回到前台。没登录就什么都不做 ————
let last = 0, soon = 0, miss = 0; const WAIT = { net: [1, 5, 30], server: [1, 5, 30], race: [1, 5, 30], day: [60, 180, 360], all: [360, 360, 360] }
export async function quiet(ms = 0, force = false) {
  clearTimeout(soon); soon = setTimeout(async () => {
    const c = await who(); if (!c || c.mix || navigator.onLine === false || c.err === 'key' || c.err === 'many' || !force && Date.now() - last < 6e5) return; last = Date.now(); const r = await once(); if (r.ok) { miss = 0; return } const w = WAIT[r.why]; if (w) quiet(w[Math.min(2, miss++)] * 6e4, true)
  }, ms)
}
// state：这台设备看过、留下、做过什么，六小时放一次就够，不用每画一张都放
async function once() { const at = await store.meta.get('cloud-state').catch(() => 0) || 0, state = Date.now() - at > 6 * 36e5, r = await (await K()).sync({ state }); if (r.ok && state) store.meta.set('cloud-state', Date.now()).catch(() => {}); if (r.got) { await store.reload(); stale('now', 'learn', 'mine') } return r }
let on = false
export function watch(ms = 5000) { known().then(v => v ? who() : null).then(c => { if (!c) return; if (!on) { on = true; addEventListener('online', () => quiet(1500, true)); addEventListener('ddx-done', () => quiet(15000, true)); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') quiet(1500) }) } quiet(ms, ms === 0) }).catch(() => {}) }

// ———— 登录 ————
const go = (b, msg) => async () => { b.disabled = true; msg.textContent = '正在去 Google。'; try { await (await K()).go('mine') } catch (e) { console.warn(e); b.disabled = false; msg.textContent = e.why === 'net' ? '现在连不上，等一下再试。不登录也什么都能用。' : e.why === 'off' ? '登录现在关着。不登录也什么都能用。' : '这一次没有接上，再按一次。' } }
export const button = msg => { const b = btn('', null, 'google'); b.innerHTML = G; b.append(el('span', '', '用 Google 登录')); b.onclick = go(b, msg); return b }
// 从 Google 回来了（?in=ok、mix、stopped）
export async function landed(how) {
  if (how === 'stopped') return tell('没有登录。不登录也什么都能用。'); if (how === 'late') return tell('这一次没有接上，再按一次。'); if (how === 'full') return tell('云里的地方满了，暂时不能多收人。不登录也什么都能用。', 7000); if (how !== 'ok') return; if (!await store.meta.get('cloud-can').then(c => c?.v).catch(() => 0)) await ask(); can = true
  const b = await (await K()).back(); stale('mine'); if (!b.ok) return tell(b.why === 'net' ? '现在连不上，等一下再试。不登录也什么都能用。' : '这一次没有接上，再按一次。'); if (b.mix) return openAccount(); return first()
}
// Safari 有时候会把网页存的东西整个清掉，登录的钥匙却还在（它放了一个看得到的记号）：自己接回去，画从那一头拿回来
export async function again() { if (!/(?:^|; )__Host-in=1/.test(document.cookie) || await store.meta.get('cloud').catch(() => 1)) return; if (await store.meta.get('cloud-out').catch(() => 0)) return (await K()).leave(); await ask(); if (can && (await (await K()).back()).ok) first() }
async function first() {
  tell('登录好了。正在放第一次，可以先去画。', 6000); const r = await once(); watch(6e5); stale('mine'); tell(r.ok ? r.short ? '文字都放好了。有几张的图放不下，留在这台设备里。' : r.got ? '都合在一起了。' : '都放好了。' : say(r.why), 6000)
}

// ———— 「我的」最上面那一块 ————
export async function card() {
  if (!can) return ''; const c = await who(), msg = el('p', 'note tell')
  if (!c) return el('section', 'rel acct', el('div', 'acts', button(msg)), el('p', 'note', '换手机、换电脑，画也在。不登录也什么都能用。 ', info()), msg)
  const b = btn('', openAccount, 'acct-on'), bad = c.mix || c.err; b.append(el('span', 'dot' + (bad ? ' off' : '')), el('span', '', c.mix ? '这台里的画，是另一个账号的。' : c.err ? say(c.err) : c.at ? c.short ? '画也放了一份在你的账号里。有几张的图放不进去，只在这台设备里。' : '画也放了一份在你的账号里。' : '登录好了，正在放第一次。')); return el('section', 'rel acct', b)
}
const info = () => { const a = el('a', '', '我们会拿到什么'); a.href = HI + (window.EN ? 'private/' : 'zh/private/'); return a }
// 画完头几张以后，轻轻说一句；说过不用，就不再说
export async function nudge() {
  if (!await known() || await who() || await store.small.get('noacct')) return ''; const n = (await store.works().catch(() => [])).length; if (n < 2 || n > 30) return ''; const msg = el('p', 'note tell'), s = el('section', 'rel acct', el('p', 'note', '换手机，画也在：'), el('div', 'acts', button(msg), btn('先不用', () => { store.small.set('noacct', Date.now()); s.remove() }, 'q')), msg); return s
}

export function openAccount() {
  const r = el('div', 'way1 acct-in'), P = page(r, { name: 'acctp', title: el('span', 'name', '账号') })
  const fill = async () => {
    const c = await who(), msg = el('p', 'note tell'); if (!c) { P.close(); return stale('mine') }
    if (c.mix) return r.replaceChildren(el('h1', '', '这台里的画，是另一个账号的'), el('p', 'say', (c.email ? '你现在登录的是 ' + c.email + '。' : '') + '要把这台设备里的画，一起放进这个账号吗？'), el('div', 'acts', btn('一起放进去', async () => { await (await K()).mix(); await fill(); first() }, 'main'), btn('不要，退出来', async () => { await (await K()).leave(); stale('mine'); P.close() }, 'q')), msg)
    if (c.err === 'many') { const pick = many => async () => { msg.textContent = '正在放，可以先去画。'; const o = await (await K()).sync({ many }); if (o.ok) { await store.reload(); stale('now', 'learn', 'mine'); tell(many === 'keep' ? '都留着了。' : '都拿掉了。') } else tell(say(o.why)); fill() }; return r.replaceChildren(el('h1', '', '有一台设备拿掉了很多张'), el('p', 'say', '这台里的还在。要都留着，还是也拿掉？'), el('div', 'acts', btn('都留着', pick('keep'), 'main'), btn('也拿掉', pick('take'), 'q')), msg) }
    const at = el('p', '', c.err ? say(c.err) : c.at ? '上次放好：' + when(c.at) + '。' : '第一次还没放完，先别关掉，它自己会接着放。')
    const now = btn('现在对一次', async () => { now.disabled = true; msg.textContent = '正在放，可以先去画。'; const o = await once(); now.disabled = false; msg.textContent = o.ok ? o.short ? '文字都放好了。有几张的图放不下，留在这台设备里。' : o.got ? '从别的设备拿来新的了。' : o.sent ? '新的都放好了。' : '两边一样，没有新的。' : say(o.why); if (o.ok) at.textContent = '上次放好：' + when(Date.now()) + '。'; stale('mine') }, 'main')
    const again = ['key'].includes(c.err) ? button(msg) : ''
    let sure = 0, del = 0; const out = btn('退出登录', async () => { if (!sure) { sure = 1; out.textContent = '真的退出？画都还在这台里。再按一次'; setTimeout(() => { sure = 0; out.textContent = '退出登录' }, 4500); return } await (await K()).leave(); stale('mine'); P.close(); tell('退出来了。画都还在这台设备里。') }, 'q')
    const wipe = btn('云里的全部删掉', async () => { if (!del) { del = 1; wipe.textContent = '账号和云里的都删掉，不能后悔。再按一次'; setTimeout(() => { del = 0; wipe.textContent = '云里的全部删掉' }, 6000); return } wipe.disabled = true; msg.textContent = '正在删。'; const o = await (await K()).erase(); wipe.disabled = false; if (o.ok) { stale('mine'); P.close(); return tell('云里的都删掉了。这台设备里的画，一张都没动。', 7000) } msg.textContent = o.why === 'key' ? say('key') : '没删成，云里的还在。等一下再按一次。' }, 'q')
    r.replaceChildren(el('h1', '', '账号'), c.email ? el('p', 'say', c.email) : '', el('p', 'note', '画好一张，自己放一份到你的账号里。别的手机、平板、电脑，登录同一个账号，就是同一本。'), el('section', 'rel', at, el('div', 'acts', again || now, out), msg), el('section', 'rel', el('p', 'note', '云里的那一份小一点，看起来一样；要原来的大小，在「我的」里「存一份」。 ', info()), el('div', 'acts', wipe)))
  }; fill(); return P
}
