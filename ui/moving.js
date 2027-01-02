// 搬家。画本跟着网址走，换了网址，画不会自己过去；这里帮它过去。两头的程序都在这一页
//   index.html 里有两行：<meta name="moved" content="现在的工具网址"> 和 <meta name="was" content="以前的工具网址，用空格隔开">（放上网的时候写上去，网址只记在 server/site.json）
//   从以前的网址打开：没画过的人直接去新的（index.html 里就走了）；画过的，先看到「搬家了」，按一下就带过去
//   从现在的网址打开、带着 ?from=old：是旧的那一页开的。等它把整本交过来，放进画本
// 两头只认对方那个网址，不经过别人的服务器。旧的那一本不动，所以再按一次也没关系（放回来本来就是两边合起来）
import { el, btn, phrase, APP, IOS } from './kit.js'
import * as store from './store.js'
import { list } from '../shared/book.js'
import { page } from './app.js'
const at = u => new URL(u).origin, LATE = 30000, FILE = '存成一个文件，到那边「放回来」也一样。'
// 这一本里有没有东西、最后一次动是什么时候
async function book() { const W = await list().catch(() => null), K = store.st.kept || [], M = store.st.my || [], H = store.half.all(); return { lost: !W, any: !W || W.length + K.length + M.length + H.length > 0, last: Math.max(0, ...[...(W || []), ...M, ...K, ...H].map(x => x.upd || x.at || 0)) } }

// ———— 旧网址这一头 ————。回 true：已经走了，这一页不用再开；回一个程序：开好机再跑它
export async function leave(to) {
  const B = await book(), gone = await store.small.get('moved-to', 0), phone = IOS && APP, lang = 'lang=' + (window.EN ? 'en' : 'zh'), url = to + (location.search ? location.search + '&' : '?') + lang + location.hash
  if (!phone && (!B.any || gone && gone >= B.last)) { location.replace(url); return true }          // iPhone 桌面上那个图标：新网址会开在一个小窗里，那里的画本又是另一本，所以不自己跳
  return () => {
    const r = el('div', 'after moving'), msg = el('p', 'note tell'), go_ = btn('去新网址', () => { location.href = to }, 'main'); msg.setAttribute('role', 'status'); let busy = false, file = null
    const say = t => phrase(msg, t), name = new URL(to).host + new URL(to).pathname.replace(/\/$/, '')
    const save = btn('存成一个文件', async () => { if (busy) return; busy = true; try { const { pack, give, noted } = await import('./backup.js'); if (!file) { say('正在收拾。'); file = await pack(0); if (navigator.userActivation?.isActive === false) { say('收拾好了，再按一次就存。'); busy = false; return } } if (await give(file)) { noted(); say('存好了。到新网址的「我的」里，按「把存的那份放回来」，选这个文件。') } else msg.textContent = ''; file = null } catch (e) { console.warn(e); file = null; say('没收拾好，再试一次。') } busy = false }, phone ? 'main' : 'q')
    const go = btn('带过去', () => {
      if (busy) return; const w = window.open(to + '?from=old&' + lang, 'anyoldline'); if (!w) return say('浏览器没让它打开。' + FILE)
      busy = true; const home = at(to), t0 = Date.now(); let sent = false, over = false; say('正在收拾。'); const made = import('./backup.js').then(m => m.pack(0)).then(f => f.arrayBuffer())
      const end = t => { over = true; busy = false; clearTimeout(slow); removeEventListener('message', on); say(t) }, slow = setTimeout(() => sent || end('那边没有回音。' + FILE), LATE)
      async function on(e) {
        if (e.origin !== home || e.source !== w || over) return; const d = e.data || {}
        if (d.ddx === 'ready' && !sent) { sent = true; try { const zip = await made; say('正在放进去。'); w.postMessage({ ddx: 'book', zip }, home, [zip]) } catch (x) { console.warn(x); end('没收拾好，再试一次。') } }
        if (d.ddx === 'done') { if (d.bad) return end('有几张没过去，再按一次。这里的一份还在。'); await store.small.set('moved-to', t0); end('都过去了，以后从新网址打开。这里的一份还留着。'); go.replaceWith(go_); save.remove() }
        if (d.ddx === 'bad') end('那边没放进去。' + FILE)
      }
      addEventListener('message', on); made.catch(x => { console.warn(x); if (!over) end('没收拾好，再试一次。') })
    }, 'main')
    r.append(el('h1', '', '搬家了'), phrase(el('p', 'say'), phone ? '画点什么换了新网址。用 Safari 打开它，加到主屏幕，以后从新的图标进去。' : '画点什么换了新网址。你在这里画过的，按一下就跟过去。'), el('p', 'addr', name), phone ? phrase(el('p', 'note'), '你在这里画过的：先在这里存成一个文件，再到新图标的「我的」里，按「把存的那份放回来」。') : '', el('div', 'acts', phone ? '' : go, save), msg)
    return page(r, { name: 'movep', back: '先留在这里' })
  }
}

// ———— 新网址这一头 ————
export function arrive(was) {
  const L = new URLSearchParams(location.search), homes = was.split(' ').filter(Boolean).map(at); L.delete('from'); history.replaceState(history.state, '', location.pathname + (L.size ? '?' + L : '')); const old = window.opener; if (!old) return
  const r = el('div', 'after moving'), msg = phrase(el('p', 'say'), '正在等旧网址那一页把画交过来。'); msg.setAttribute('role', 'status'); r.append(el('h1', '', '搬进来'), msg); const P = page(r, { name: 'movep' }); let n = 0, got = false; const lost = '在旧网址那边「存成一个文件」，再到「我的」里「把存的那份放回来」。'
  const ask = () => { if (got) return; if (++n > LATE / 500) { clearInterval(every); phrase(msg, '没有等到。' + lost); return } for (const h of homes) try { old.postMessage({ ddx: 'ready' }, h) } catch {} }, every = setInterval(ask, 500); ask()
  addEventListener('message', async e => {
    if (!homes.includes(e.origin) || e.source !== old || e.data?.ddx !== 'book' || got) return; got = true; clearInterval(every); phrase(msg, '正在放进画本。')
    try { const { unpack, said } = await import('./backup.js'), R = await unpack(new Blob([e.data.zip])); await store.small.set('moved', Date.now()); old.postMessage({ ddx: 'done', bad: R.bad + R.full }, e.origin); sessionStorage.setItem('ddx-tell', said(R)); location.replace(location.pathname + '?go=mine') }          // 「我的」最上面会说放回来了什么
    catch (x) { console.warn(x); old.postMessage({ ddx: 'bad' }, e.origin); phrase(msg, '没放进去。' + lost) }
  }); return P
}
