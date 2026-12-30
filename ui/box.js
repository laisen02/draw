// 画本保险箱那一页：怎么开、接上没有、上次什么时候放的。真正放和拿的在 shared/vault.js；没接上就什么都不送出去
import { el, btn, MOUSE, IOS } from './kit.js'
import * as store from './store.js'
import { page, stale, tell, boxOn } from './app.js'
const NAME = 'drawing-book', WHO = MOUSE ? 'computer' : Math.min(screen.width, screen.height) > 700 ? 'tablet' : 'phone', NEW = `https://github.com/new?name=${NAME}&visibility=private`, KEY = `https://github.com/settings/personal-access-tokens/new?name=${NAME}-${WHO}&expires_in=none&contents=write`
const V = () => import('../shared/vault.js'), conf = () => store.meta.get('vault').catch(() => null)
const when = t => { if (!t) return '还没放过'; const d = new Date(t), h = d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === new Date().toDateString() ? '今天 ' + h : d.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' }) + ' ' + h }
const out = (n, u) => { const a = el('a', '', n + '　↗'); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a }, li = (...k) => el('li', '', el('div', '', ...k))
// 出了什么事，用平常的话说。ask：要主人动手的（换一把钥匙）
const SAY = { net: '现在连不上网。画都在这台设备里，有网了会自己放。', key: '钥匙不能用了，换一把就好。', lost: '找不到保险箱。拿钥匙的时候，要选 ' + NAME + '。', read: '这把钥匙放不进去。重新拿一把。', open: '保险箱变成谁都看得到了，先停着。去 GitHub 把它改回私人的，再回来按「现在对一次」。', slow: '放得太快，GitHub 请我们等一下。过一阵子会自己接着放。', newer: '保险箱是更新的那一版放的。把这一页关掉，再开一次。', big: '保险箱太大了，先停着。画都在这台设备里。', busy: '另一个窗口正在放。' }, ASK = ['key', 'lost', 'read']
const why = w => SAY[w] || '没放成。画都还在这台设备里，过一阵子会再试。'
// 自己走一趟：开机以后、画完一张以后、网回来以后、回到前台。没接上就什么都不做
let last = 0, soon = 0, back = 0
export async function quiet(ms = 0, force = false) { clearTimeout(soon); soon = setTimeout(async () => { const c = await conf(); if (!c || navigator.onLine === false || ASK.concat('open').includes(c.err) || !force && Date.now() - last < 6e5) return; last = Date.now(); const r = await (await V()).sync(); if (r.got) { await store.reload(); stale('now', 'learn', 'mine') } if (!r.ok && ['net', 'slow', 'server'].includes(r.why)) { back = Math.min(30, back ? back * 5 : 1); quiet(Math.max(r.wait || 0, back * 60) * 1000, true) } else back = 0 }, ms) }
export async function openBox() {
  const r = el('div', 'way1 box-in'), P = page(r, { name: 'boxp', title: el('span', 'name', '画本保险箱') }); let again = false
  const fill = async () => {
    const c = await conf(), msg = el('p', 'note tell'); r.replaceChildren(el('h1', '', '画本保险箱'), el('p', 'say', '画好一张，自己放一份到你的 GitHub 里，只有你看得到。换手机、手机丢了，画都还在。手机、平板、电脑，是同一本。'), el('p', 'note', '放上去的有：你画的、本子的照片、你放进来的照片和截图、留着的和看过的记录。以后在这里拿掉的，GitHub 的旧记录里还留着一份。'))
    if (c && !again) {
      const at = el('p', '', c.err ? why(c.err) : c.at ? '上次放好：' + when(c.at) + '。' : '第一次还没放完，先别关掉，它自己会接着放。'), now = btn('现在对一次', async () => { now.disabled = true; msg.textContent = '正在放，可以先去画。'; const o = await (await V()).sync(); now.disabled = false; msg.textContent = o.ok ? (o.got ? '从别的设备拿来新的了。' : o.jobs ? '新的都放好了。' : '两边一样，没有新的。') : why(o.why); if (o.ok) at.textContent = '上次放好：' + when(Date.now()) + '。'; if (o.got) { await store.reload(); stale('now', 'learn', 'mine') } }, 'main'); let sure = 0
      const off = btn('这台不放了', async () => { if (!sure) { sure = 1; off.textContent = '真的不放？再按一次'; setTimeout(() => { sure = 0; off.textContent = '这台不放了' }, 4000); return } await (await V()).leave(); fill() }, 'q')
      r.append(el('section', 'rel', at, el('div', 'acts', now, ASK.includes(c.err) ? btn('换一把钥匙', () => { again = true; fill() }) : '', off), msg, ASK.concat('open').includes(c.err) ? '' : el('p', 'note', '以后画好了，它自己会放。没有网也照样画，有网了再放。')), el('section', 'rel', el('h2', '', '还有别的设备？'), el('p', '', '在那一台打开这一页，照同样的步骤拿一把它自己的钥匙。这一台里的画，会自己跑过去。'))); return
    }
    const k = el('input', 'name-in'), join = async () => { const t = k.value.replace(/\s/g, ''); if (/^gh[pousr]_/.test(t)) { msg.textContent = '这把能开你所有的仓库，太大了。按上面的「拿钥匙」，拿一把只开这一个的。'; return } if (!/^github_pat_\w{20,}$/.test(t)) { msg.textContent = '钥匙好像没贴完整。它是 github_pat_ 开头的一长串。'; return } on.disabled = true; msg.textContent = '正在连。'; try { const v = await V(); await v.connect(t, { phone: '手机', tablet: '平板', computer: '电脑' }[WHO]); again = false; store.meta.set('vault-step', null).catch(() => {}); msg.textContent = '连上了，正在放第一次。画得多的话，要几分钟。'; const o = await v.sync(); boxOn(o.ok ? 0 : Math.max(o.wait || 0, 60) * 1000, true); if (o.got) { await store.reload(); stale('now', 'learn', 'mine') } if (r.isConnected) await fill(); tell(o.ok ? '都放好了。' : why(o.why)) } catch (e) { console.warn(e); msg.textContent = why(e.why) } on.disabled = false }, on = btn('连上', join, 'main'), paste = navigator.clipboard?.readText ? btn('贴上', async () => { try { k.value = (await navigator.clipboard.readText()).trim(); msg.textContent = '' } catch { k.focus(); msg.textContent = '在格子里按住，选「粘贴」。' } }) : ''
    k.placeholder = 'github_pat_……'; k.type = 'password'; k.autocapitalize = 'off'; k.spellcheck = false; k.autocomplete = 'off'
    r.append(el('section', 'rel', el('h2', '', '第一次，大概按十二下'), el('ol', 'pens',
      li('开一个只有你看得到的仓库（只要一次，别的设备不用再开）。', out('去 GitHub 开', NEW), el('small', '', '名字和「私人」都填好了，按最下面的「Create repository」。')),
      li('拿一把只开这一个的钥匙。', out('拿钥匙', KEY), el('small', '', `找到「Repository access」，点「Only select repositories」，选 ${NAME}。别的都填好了。滑到最下面按「Generate token」，再按那一串旁边的复制。`)),
      li('回到这里，贴上，连上。', el('div', 'join', k, el('div', 'acts', paste, on)), msg))), el('p', 'note', '不开也没关系，画照样记在这台设备里。隔一阵子「存一份」也行。'), again ? el('div', 'acts', btn('先不换', () => { again = false; fill() }, 'q')) : '')
  }; await fill(); return P
}
