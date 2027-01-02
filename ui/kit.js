// 小工具，每一页都用
// 小事记在这台设备里（上次挑的画风、拼到一半的那几样）。浏览器不让记就算了，不影响别的
export const mem = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('ddx-' + k)); localStorage.setItem('ddx-' + k, JSON.stringify(v)) } catch { return null } }
// 「我照着画的，能不能发出去、能不能卖？」一句话。看许可那一行里写着什么；拿不准的，请他先看那里的规定
const may = l => !l ? '' : /zunko\.jp/.test(l) ? '照着画的可以发出去。不能拿去卖。' : /NC|不能拿去卖|不赚钱|不拿去赚钱|NonCommercial/i.test(l) ? '照着画的可以发出去，写上作者的名字。不能拿去卖。' : /要等|在美国是公有领域|^美国公有领域|在美国发表/.test(l) ? '自己画着玩没有问题。要公开发，或者拿去卖，先看你那里的规定：有些国家还有版权。' : /BY-SA/.test(l) ? '照着画的可以发出去，写上作者的名字，也要让别人一样能用。' : /CC BY|写明作者|写清|写清楚/.test(l) ? '照着画的可以发出去，写上作者的名字。' : /专利|商标/.test(l) ? '照着画的可以发出去。要拿去卖，先想一下：样子和名字可能还是别家的商标。' : /公有领域|CC0|没有版权|自由使用/.test(l) ? '照着画的，怎么用都行。' : ''
// 规定要写落款的（来源里有 sign）：照抄那一行，不是「写上作者的名字」
export const allow = (l, sign) => sign ? may(l).replace('写上作者的名字', '旁边照抄这一行：「' + sign.split('\n')[0] + '」') : may(l)
// 许可写成点得开的：CC BY、CC BY-SA、CC BY-NC、CC BY-NC-SA、CC0。别的照原样写
export const outlink = (t, u) => { const a = el('a', '', t); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a }
export function licence(s) {
  if (!s) return ''; const t = s.replace(/[（(]?\s*(https?:\/\/)?creativecommons\.org\S*\s*[）)]?\s*$/, '').trim(), m = /CC BY((?:-NC)?(?:-SA)?) ([\d.]+)(\s*(?:日本|jp|JP))?/.exec(s)
  return m ? outlink(t, `https://creativecommons.org/licenses/by${m[1].toLowerCase()}/${m[2]}/${m[3] ? 'jp/' : ''}`) : /CC0/.test(s) ? outlink(t, 'https://creativecommons.org/publicdomain/zero/1.0/') : /CC BY-NC(?!-)/.test(s) ? outlink(t, 'https://creativecommons.org/licenses/by-nc/3.0/') : t
}
// 图旁边那一行小字：作者规定要写的作品名和作者名。没有规定的就什么都不放
export const signed = t => t ? el('small', 'sign', t) : ''
export const $ = (q, r = document) => r.querySelector(q)
export function el(tag, cls = '', ...kids) {
  const e = document.createElement(tag); if (cls) e.className = cls; if (window.tr) kids = kids.flat(9).map(k => { if (typeof k !== 'string') return k; const v = window.tr(k), n = document.createTextNode(v); if (v !== k) { n.zh = k; n.en = v } return n })          // 英文版：一开始就是英文，量宽度才准，也不用先去拿中文字体
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k); return e
}
// 一句话只在标点后面换行，不从词的中间断开
export const phrase = (e, t) => { if (window.tr) { e.replaceChildren(window.tr(String(t || ''))); return e } e.replaceChildren(...(String(t || '').match(/[^，。；：？！]+[，。；：？！」]*|[，。；：？！]+/g) || []).map(s => el('span', 'ph', s))); return e }
// 画下面那行小字：1月2日，英文 2 Jan。不写 1/2（会读成「二分之一」，也有人读成二月一日）。快一年以前的才加上哪一年，不然同一天的两次分不出来
export const md = t => new Date(t).toLocaleDateString(window.EN ? 'en-GB' : 'zh-CN', { ...(Date.now() - t > 300 * 864e5 ? { year: 'numeric' } : {}), month: window.EN ? 'short' : 'long', day: 'numeric' })
export const HI = globalThis.document?.querySelector('meta[name=hi]')?.content || 'hi/'          // 介绍页在哪里：在家里、在旧网址是里面的 hi/；在新网址是外面那一层 ../
export const btn = (text, on, cls = '') => { const b = el('button', cls, text); b.type = 'button'; if (on) b.onclick = on; return b }
export const svg = (d, box = '0 0 24 24') => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', box); s.setAttribute('aria-hidden', 'true'); for (const x of [].concat(d)) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', x); s.append(p) } return s }
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }
export const rnd = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 }
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v
// 一次只开一页：第一下还在准备（慢手机上要等一会儿），第二下就不算
let opening = false
export const solo = f => async (...a) => { if (opening) return; opening = true; try { return await f(...a) } finally { opening = false } }
// 同一个按钮连着点两下，第二下不算。要能一直快点的地方（下一步、换花纹、退一笔、翻）除外
let lastB = null, lastT = 0
if (typeof document !== 'undefined') document.addEventListener('click', e => { const b = e.target.closest?.('button'), n = performance.now(); if (!b) return; if (b === lastB && n - lastT < 420 && !b.closest('.ctls, .cards, .pad, .more, .chips, .bits, .lvs, .swap, .side')) { e.stopImmediatePropagation(); e.preventDefault() } lastB = b; lastT = n }, true)
// 横着的一排，放不下的时候：手指可以滑，鼠标滑不了，所以有鼠标的两边给 ‹ ›
export function roll(r) {
  if (!MOUSE) return r; const go = d => r.scrollBy({ left: d * r.clientWidth * .8, behavior: CALM ? 'auto' : 'smooth' }), a = btn('‹', () => go(-1), 'arr'), b = btn('›', () => go(1), 'arr'); a.setAttribute('aria-label', '往左看'); b.setAttribute('aria-label', '往右看')
  const see = () => { const P = r.parentElement; if (!P) return; if (a.parentElement !== P) { P.classList.add('rolls'); P.append(a, b) } const over = r.scrollWidth > r.clientWidth + 6; a.style.top = b.style.top = r.offsetTop + r.offsetHeight / 2 + 'px'; a.style.left = r.offsetLeft + 2 + 'px'; b.style.left = r.offsetLeft + r.clientWidth - 42 + 'px'; a.hidden = !over || r.scrollLeft < 6; b.hidden = !over || r.scrollLeft + r.clientWidth > r.scrollWidth - 6 }
  r.addEventListener('scroll', see, { passive: true }); r.addEventListener('load', see, true); new ResizeObserver(see).observe(r); return r
}
// 图没有到（网断了、黑窗口关了）：照实说，给一个「再试一次」。按了、或者网回来了，才往下走
export function lost(stage) {
  return new Promise(ok => { stage.querySelector('.gone')?.remove(); const go = () => { d.remove(); removeEventListener('online', go); ok() }, d = el('div', 'gone', el('p', '', '图没有到。网断了吗？'), btn('再试一次', go, 'alt')); addEventListener('online', go); stage.append(d) })
}
export const wait = ms => new Promise(r => setTimeout(r, ms))
const mm = q => typeof matchMedia === 'function' && matchMedia(q).matches
export const MOUSE = mm('(hover: hover) and (pointer: fine)'), CALM = mm('(prefers-reduced-motion: reduce)')
// 装到桌面了没有。iPhone 上，桌面的那个和 Safari 里的这个，画是分开存的，所以要先装再画
export const APP = mm('(display-mode: standalone)') || (typeof navigator !== 'undefined' && navigator.standalone === true)
export const IOS = typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
export const dpr = () => Math.min(2.5, devicePixelRatio || 1)
// 图：同一个地址只下载一次。坏了的下次再试
const L = new Map()
export function img(url) {
  if (!url) return Promise.resolve(null); if (L.has(url)) { const p = L.get(url); L.delete(url); L.set(url, p); return p }
  const p = (async () => { for (let n = 0; n < 3; n++) { try { const i = new Image(); i.decoding = 'async'; i.src = url; await i.decode(); return i } catch { if (navigator.onLine === false) break; await wait(300 * (n + 1)) } } L.delete(url); return null })()
  L.set(url, p); if (L.size > (MOUSE ? 70 : 36)) L.delete(L.keys().next().value); return p
}
// 换画面：有新浏览器的那种平滑过渡就用，没有就直接换
export const morph = f => document.startViewTransition && !CALM && document.visibilityState === 'visible' ? document.startViewTransition(f) : (f(), { finished: Promise.resolve() })

// 一堆图分成几列（手机两列，平板四列，电脑六列）。平板转过来、窗口拉窄了，列数不一样就重摆；看到哪一张，还在哪一张
export function columns(L, make, step = 1e9) {
  const count = () => innerWidth < 760 ? 2 : innerWidth < 1100 ? 4 : 6, wrap = el('div'), more = btn('再来一些', () => add(), 'q'), box = el('div', '', wrap, more), T = []; let n = count(), at = 0
  const lay = (from, to) => { const C = Array.from({ length: n }, () => el('div', 'col')), H = C.map(() => 0); for (let i = from; i < to; i++) { const j = H.indexOf(Math.min(...H)); C[j].append(T[i] ||= make(L[i])); H[j] += L[i].h / L[i].w + .16 } const c = el('div', 'cols', C); c.style.setProperty('--c', n); wrap.append(c) }
  const add = () => { const to = Math.min(L.length, at + step); lay(at, to); at = to; more.hidden = at >= L.length }; add()
  new ResizeObserver(() => { if (count() === n || !box.isConnected) return; const S = box.closest('.page'), t = S && box.getBoundingClientRect().top < 60 ? T.slice(0, at).find(x => x.getBoundingClientRect().bottom > 90) : null, y = t?.getBoundingClientRect().top; n = count(); wrap.replaceChildren(); for (let i = 0; i < at; i += step) lay(i, Math.min(at, i + step)); if (t) S.scrollTop += t.getBoundingClientRect().top - y }).observe(box); return box
}
// 很长的一页，最上面那排小字：点了跳过去；往下滑它一直跟着，看到哪一段就亮哪一个。S：[[名字, 那一段], …]
export function jumper(S) {
  const B = S.map(([n, s]) => btn(n, () => { s.scrollIntoView({ behavior: CALM ? 'auto' : 'smooth', block: 'start' }); const h = $('h2', s); h.tabIndex = -1; h.focus({ preventScroll: true }) })), r = el('div', 'chips', B), box = el('div', 'jump', r); r.setAttribute('role', 'navigation'); r.setAttribute('aria-label', '跳到')
  let t = 0, was = -1; const mark = () => { t = 0; if (!r.isConnected) return; const y = r.getBoundingClientRect().bottom + 24; let i = -1; S.forEach(([, s], j) => { if (s.getBoundingClientRect().top <= y) i = j }); if (i === was) return; was = i; B.forEach((b, j) => b.classList.toggle('on', j === i)); const b = B[i]; r.scrollTo({ left: b ? b.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2 : 0, behavior: CALM ? 'auto' : 'smooth' }) }
  addEventListener('scroll', () => { t ||= requestAnimationFrame(mark) }, { passive: true }); return box
}
// 小图没拿到：不摆坏掉的图标，等网回来再要一次（先给 src 再叫它）
export const retry = i => { const u = i.src; i.onerror = () => { i.classList.add('no'); addEventListener('online', () => { i.classList.remove('no'); i.src = u + (u.includes('?') ? '&' : '?') + 'r=' + Date.now() }, { once: true }) }; return i }
// 右上角的例子没拿到：f 是网回来以后要做的事
export const later = f => addEventListener('online', () => setTimeout(f, 300), { once: true })
// 少见的字怎么念：图的名字、画的人里面有，就在下面写一行小字
const READ = Object.fromEntries('鼬 yòu,鼹 yǎn,鹭鸶 lù sī,鹭 lù,鳗 mán,鸢 yuān,堇 jǐn,绺 liǔ,罂 yīng,扈 hù,抟 tuán,鹌鹑 ān chún,鸬鹚 lú cí,水黾 shuǐ mǐn,鹳 guàn,鹈鹕 tí hú,馗 kuí,噘 juē,粄 bǎn,擀 gǎn,安汶 ān wèn,犰狳 qiú yú,钹 bó,狮鹫 shī jiù,鬣 liè,暹 xiān,摞 luò,蟾 chán,蜥蜴 xī yì,匕 bǐ,棕榈 zōng lǘ,骷髅 kū lóu,髻 jì,蕨 jué,斗笠 dǒu lì,豚 tún,漩 xuán,骰 tóu,瀬 lài,锹形蕙斋 qiāo xíng huì zhāi,仙厓 xiān yá,耳鳥斎 ěr niǎo zhāi,洪绶 hóng shòu,马骀 mǎ tái,高畠 gāo tián,泷泽 lóng zé,河豚 hé tún,浣熊 huàn xióng,蚱蜢 zhà měng'.split(',').map(x => { const i = x.indexOf(' '); return [x.slice(0, i), x.slice(i + 1)] })), RK = Object.keys(READ).sort((a, b) => b.length - a.length)
export const reading = (...T) => { const out = []; for (let t of T) for (const k of RK) if ((t || '').includes(k)) { t = t.split(k).join('　'); if (!out.some(x => x[0] === k)) out.push([k, READ[k]]) } return out.map(([k, v]) => `「${k}」念 ${v}`).join('，') }
