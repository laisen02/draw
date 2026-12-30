// 盖在那条线上面的几页：什么时候画什么、每种画法、一种画法的路、谁画的、画过的一张、我的画
import * as book from '../shared/book.js'
import { ITEMS, WAYS, wayOf, itemOf } from '../shared/all.js'
import { ARTISTS, OTHERS, TAILS } from './credits.js'
import { STATES, stateOf, about } from '../shared/states.js'
import { over } from '../shared/back.js'
const kept = w => w.hasThing && w.how !== 'none'
import { rng } from './paper.js'

const $ = q => document.querySelector(q), sheet = $('#sheet'); let C = null, again = null
const MOUSE = matchMedia('(hover: hover) and (pointer: fine)').matches          // 坐在电脑前，用鼠标
// 一页叠一页。每一页记着自己怎么再打开：左上角那个「回去」、手机的后退键，都是收掉最上面这一页，回到下面那一页；一页都没有了，就是那条线
let lv = []                              // { name, show, off }
const hold = l => { l.off = over(() => { l.off = null; up() }) }
export function up() { const l = lv.pop(); l?.off?.(); const p = lv[lv.length - 1]; p ? p.show() : shut() }
export const resumed = () => { if (sheetOpen()) lv.forEach(hold) }          // 从房间回来，浏览器把这几页原样留着：后退键重新接上
export const wire = c => { C = c }
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e }
const btn = (t, f, c = '') => { const b = el('button', c, t); b.onclick = f; return b }
const behind = () => [...document.querySelectorAll('#stage,#me,#when,#ground,#acts')]; let from = null
const urls = []; const blobURL = (buf, type = 'image/png') => { const u = URL.createObjectURL(new Blob([buf], { type })); urls.push(u); return u }
export const sheetOpen = () => !sheet.hidden
export function closeSheet() { for (const l of lv.splice(0)) l.off?.(); shut() }          // 一次全收起来
function shut() { turn++; if (sheet.hidden) return; here = ''; sheet.hidden = true; sheet.replaceChildren(); again = null; while (urls.length) URL.revokeObjectURL(urls.pop()); for (const e of behind()) e.inert = false; const f = from?.isConnected ? from : $('#stage'); from = null; f.focus({ preventScroll: true }); C.closed?.() }
const where = {}; let here = '', turn = 0          // 回来的时候，停在刚才看到的地方。turn：等东西的时候又去了别处，等来了就不再打开
function open(build, show, name) {
  turn++;   if (!sheet.hidden && here) where[here] = sheet.scrollTop; if (sheet.hidden) { from = document.activeElement; for (const k in where) delete where[k] } here = name; for (const e of behind()) e.inert = true
  const i = lv.findIndex(l => l.name === name); if (i >= 0) { for (const l of lv.splice(i + 1)) l.off?.(); lv[i].show = show } else { const l = { name, show }; hold(l); lv.push(l) }
  const top = where[name] || 0, q = el('div', 'in'), b = btn(lv.length > 1 ? '回去' : '回到那条线', up, 'back'); q.append(b); while (urls.length) URL.revokeObjectURL(urls.pop()); sheet.replaceChildren(q); sheet.hidden = false; build(q); sheet.scrollTop = top; sheet.tabIndex = -1; sheet.focus({ preventScroll: true })
}

// 一条线从上一直走到下，每一样都站在这条线上
function thread(q, seed = 3) {
  const draw = () => {
    q.querySelector('svg.way')?.remove(); const R = [...q.querySelectorAll('.row')]; if (!R.length) return; const box = q.getBoundingClientRect(), W = q.clientWidth, r = rng(seed), NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'way'); s.setAttribute('width', W); s.setAttribute('height', q.scrollHeight)
    const Y = R.map(e => e.getBoundingClientRect().bottom - box.top), L = 13, E = W - 13, ph = r() * 6, w = (x, y) => y + Math.sin(x / 61 + ph + y) * 1.1 + Math.sin(x / 23 + y * .7) * .5 + (r() - .5) * .5; let d = 'M-8 ' + Y[0].toFixed(1), right = true
    Y.forEach((y, i) => { const a = right ? (i ? L + 16 : -8) : E - 16, b = right ? (i === Y.length - 1 ? W + 40 : E - 16) : (i === Y.length - 1 ? -40 : L + 16), n = Math.max(2, Math.round(Math.abs(b - a) / 13)); for (let j = 0; j <= n; j++) { const x = a + (b - a) * j / n; d += 'L' + x.toFixed(1) + ' ' + w(x, y).toFixed(2) } if (i < Y.length - 1) { const m = right ? E : L, h = Y[i + 1], o = right ? 1 : -1; d += 'C' + (m - o * 4) + ' ' + y + ' ' + (m + o * 1) + ' ' + (y + 5) + ' ' + (m + (r() - .5) * 2) + ' ' + (y + 19) + 'C' + (m + o * 2.4) + ' ' + (y + (h - y) * .4) + ' ' + (m - o * 2.4) + ' ' + (y + (h - y) * .66) + ' ' + (m + (r() - .5) * 2) + ' ' + (h - 19) + 'C' + (m + o * 1) + ' ' + (h - 5) + ' ' + (m - o * 4) + ' ' + h + ' ' + (m - o * 16) + ' ' + w(m - o * 16, h).toFixed(2) } right = !right })
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'var(--ink)'); p.setAttribute('stroke-width', '2.2'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); s.append(p); q.insertBefore(s, q.firstChild)
  }
  draw(); again = draw; document.fonts?.ready.then(() => { if (sheetOpen()) draw() })
}
// 一张小纸：不用手机、画在本子里
const lineOf = w => MOUSE ? w.line.replace('手机', '屏幕') : w.line
const NOTE = '<svg viewBox="0 0 70 84" width="52" height="62" fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5.500 6.300L64.300 5.200 63 81.200 6.400 80.700Z"/></svg>'
function row(q, { img, own, h, t, i, s, f, note }) {
  const b = el('button', 'row' + (img || note ? '' : ' bare')), fig = el('span', 'fig'), tx = el('span', 'txt'); if (img) { const m = new Image(); m.src = img; m.alt = ''; m.decoding = 'async'; if (!own) m.className = 'old'; if (h) m.style.height = h + 'px'; if (note) m.onerror = () => { fig.innerHTML = NOTE; relay() }; fig.append(m) } else if (note) fig.innerHTML = NOTE; tx.append(el('b', '', t)); for (const x of [i].flat()) if (x) tx.append(el('i', '', x)); if (s?.length) { const m = el('small'); for (const x of [s].flat()) m.append(el('span', '', x), ' '); tx.append(m) } b.append(fig, tx); b.onclick = f; q.append(b); return b
}
const THUMB = id => ({ stand: { img: 'paper/thumb/' + id + '.webp', H: 200 } })        // 纸上的步子：示范画的最后一眼
const H = it => Math.min(94, Math.max(32, (it?.stand?.H || 150) * .39))
async function ownPic(f) { const w = [...C.S.works].reverse().find(w => w.hasThing && f(w)); if (!w) return null; const b = await book.bit(w.id, 'thing'); return b ? blobURL(b) : null }
// 右边那头，站着他自己上次在这种时候画的
async function mineAt(b, f) { const u = await ownPic(f); if (!u || !b.isConnected) return; const m = new Image(); m.className = 'mine'; m.src = u; m.alt = '你画过的'; b.append(m); b.classList.add('has'); relay() }
let rl = 0; const relay = () => { cancelAnimationFrame(rl); rl = requestAnimationFrame(() => again?.()) }          // 行高变了，线要重新走一遍

// ———— 什么时候画什么 ————
export function openWhen() {
  open(q => {
    q.append(el('h1', '', '什么时候画什么'), el('p', 'lead', '哪一句像现在的你，就点哪一句。'), btn('或者看看，每种画法还能怎么玩下去', openWays, 'more')); let g = ''
    for (const s of STATES) {
      const it = s.id === 'look' ? null : C.pickFor(s.id, { ...C.world(), lead: s.lead }); if (!it && s.id !== 'look') continue; if (s.g !== g) q.append(el('h2', '', g = s.g))
      const own = it?.own ? ownOf(it) : '', b = row(q, { img: it ? it.stand?.img : 'piece/img/street.webp', own: !it, h: it ? H(it) : 74, t: s.t, i: it ? [it.say, it.go] : [s.what], s: it ? [wayOf(it.way)?.name, it.size, '大概' + about(it.min), /分钟|很久/.test(s.how) ? '' : s.how].filter(Boolean) : s.how, f: () => it ? C.enterItem(it, own, s.id) : look() })
      if (own) selfPic(own, b); mineAt(b, w => w.state === s.id && w.id !== own)
    }
    thread(q)
  }, openWhen, 'when')
}
// ———— 六种画法 ————
export function openWays() {
  open(q => {
    q.append(el('h1', '', '每种画法'), el('p', 'lead', '点一种，看它还能怎么玩下去。')); const gap = el('div'); gap.style.height = '14px'; q.append(gap)
    for (const w of WAYS) { const it = ITEMS.find(i => i.way === w.id && i.stand?.img && !i.own), b = row(q, { img: it?.stand?.img, h: H(it), t: w.name, i: [lineOf(w)], f: () => openWay(w.id) }); mineAt(b, x => x.way === w.id) } thread(q, 7)
  }, openWays, 'ways')
}
async function selfPic(id, b) { const x = await book.bit(id, 'self') || await book.bit(id, 'thing'); if (!x || !b.isConnected) return; const m = new Image(); m.src = blobURL(x); m.alt = '你画过的'; b.querySelector('.fig').replaceChildren(m); b.classList.remove('bare'); relay() }
const ownOf = it => { const u = new Set(C.S.works.filter(w => w.way === it.way && w.step === it.step && w.own).map(w => w.own)), c = C.S.works.filter(w => w.hasSelf); return (c.filter(w => !u.has(w.id)).pop() || c.pop())?.id || '' }
export const look = () => C.go('piece/index.html?h=1&s=look&st=look')

// ———— 一种画法的路：从照着画，到自己出题 ————
export function openWay(id) {
  const w = wayOf(id); if (!w) return
  open(q => {
    q.append(el('h1', '', w.name), el('p', 'lead', lineOf(w)), el('p', 'lead', '点哪一步都行，不用照顺序。')); const gap = el('div'); gap.style.height = '14px'; q.append(gap)
    for (const p of w.path || []) {
      const list = ITEMS.filter(i => i.way === id && i.step === p.id), mine = list.length > 0 && list.every(i => i.own), can = !mine || C.S.works.some(x => x.hasSelf), any = C.S.works.length > 0, last = [...C.S.works].reverse().find(x => x.way === id), sib = last && list.find(i => !i.own && i.id !== last.item && i.id.split('.')[0] === String(last.item).split('.')[0] && !C.S.seen[i.key]?.done), pick = p.card ? null : sib || C.pickFor(list[0]?.state, { ...C.world(), items: list }) || list[0], it = pick?.stand?.img ? pick : list.find(i => i.stand?.img)
      const cd = p.card && (itemOf('paper/' + p.card) || THUMB(p.card)), b = row(q, { img: p.img || it?.stand?.img || cd?.stand?.img, h: p.img ? 0 : H(it || cd), note: !!p.card, t: p.t, i: mine && !can ? (any ? '翻开本子，拍一个你画过的，它就能来。' : '等你画过一个，拍下来，它就能来。') : p.card ? '不用手机，纸上玩。' : '', f: () => { if (!can && any) return openMine(); if (p.card) return C.go(C.cardLink(p.card)); if (!can) return; if (pick) C.enterItem(pick, pick.own ? ownOf(pick) : '') } }); if (!can) b.style.opacity = .55
      if (mine && can) selfPic(ownOf(list[0]), b); mineAt(b, x => p.card ? x.way === 'paper' && x.item === p.card : x.way === id && x.step === p.id)
    }
    if (id !== 'paper') row(q, { t: '自己慢慢挑一个', i: '全部的都在里面。', f: () => C.go(id + '/index.html?h=1') }); thread(q, 5)
  }, () => openWay(id), 'way-' + id)
}

// ———— 谁画的：一位画家一行，点哪一位就画哪一位 ————
export function openWho(who) {
  open(q => {
    q.append(el('h1', '', '这些老画是谁画的'), el('p', 'lead', '都是真人画的。喜欢谁，点一下就画。')); let to = null
    for (const a of ARTISTS) {
      const s = el('section', 'who'), h = el('h3', '', a.name); h.append(el('small', '', [/[A-Za-z]/.test(a.who) && a.who !== a.name ? a.who : '', a.years].filter(Boolean).join('　'))); const strip = el('div', 'strip'); s.append(h, strip); if (a.who === who) to = s
      for (const k of a.works) for (const key of k.items) { if (/\.(\d|far|d)$/.test(key) && !/^piece/.test(key)) continue; const it = itemOf(key); if (!it) continue; const b = btn('', () => C.enterItem(it, '')), m = new Image(); m.loading = 'lazy'; m.src = it.stand.img; m.alt = it.say; m.className = 'old'; m.style.height = Math.min(92, H(it) * 1.1) + 'px'; m.style.width = Math.min(92, H(it) * 1.1) * it.stand.w / it.stand.h + 'px'; b.append(m); strip.append(b) }
      const d = el('details'); d.append(el('summary', '', '来源')); for (const k of a.works) d.append(credit(k)); s.append(d); q.append(s)
    }
    const s = el('section', 'who'), d = el('details'); d.append(el('summary', '', '别的老画和照片，也写在这里')); for (const o of OTHERS) d.append(credit(o)); for (const t of TAILS) d.append(el('p', 'src', t)); s.append(d, el('p', 'src', '桌面图标上的猫头鹰，也是锹形蕙斋画的，右边那半是翻过来染蓝的。蓝色的示范，是程序画的。这里的话，是 AI 写的。没有一张图是 AI 画的。')); q.append(s)
    if (to) requestAnimationFrame(() => { sheet.scrollTop = Math.max(0, to.offsetTop - 60) })
  }, () => openWho(who), 'who')
}
function credit(k) { const p = el('p', 'src', [k.title, k.artist, k.year, k.tool, k.seen, k.holder, k.licence, k.changed && '改过：' + k.changed].filter(Boolean).map(s => s.replace(/。$/, '')).join('。') + '。 '); if (k.url) { const a = el('a', '', k.url); a.href = k.url; a.target = '_blank'; a.rel = 'noopener'; p.append(a) } return p }

// ———— 画过的一张 ————
// 没拍的那一张，是谁：老画里的那位；自己画过、又请回来的那位；自己从大画里框的那一块
async function inBook(w) { if (w.way === 'pic' && /^my\//.test(w.item)) { const b = await book.bits.get('pic:' + w.item.slice(3) + '.full').catch(() => null); return b ? { src: blobURL(b), old: true } : null }          // 照着自己的照片画的
  if (w.way === 'pic') return { src: 'pics/' + w.item.replace('/', '/t/') + '.webp', old: true }          // 第二版画的：小图在图墙那里
  const it = itemOf(w.way + '/' + w.item), cut = /^frame\./.test(w.item || ''); if (it?.stand?.img && !cut) return { src: it.stand.img, old: true }; const b = cut ? w.hasThing && await book.bit(w.id, 'thing') : w.own && (await book.bit(w.own, 'self') || await book.bit(w.own, 'thing')); return b ? { src: blobURL(b) } : it?.stand?.img ? { src: it.stand.img, old: true } : null }
export function openWork(w) {
  open(async q => {
    const it = itemOf(w.way + '/' + w.item), big = el('div', 'big'); q.append(big); const f = await book.get(w.id).catch(() => null); if (!f || !q.isConnected) return; const m = new Image(), got = kept(w) && f.thing; m.alt = got ? '你画的' : it?.say || ''
    if (got) m.src = blobURL(f.thing); else { const i = await inBook(w).catch(() => null); if (!q.isConnected) return; if (i) { m.src = i.src; m.style.maxHeight = '30vh' } } if (m.src) big.append(m)
    q.append(el('h1', '', got ? w.say || '你画的。' : '这张在你的本子里。')); if (it?.say) q.append(el('p', 'lead', it.say)); const L = el('div', 'list'); q.append(L)
    const link = it ? C.linkTo(it, w.own, w.state) : /^frame\./.test(w.item || '') ? 'piece/index.html?h=1&i=' + encodeURIComponent(w.item) + '&s=frame' : ''; if (!got && link) L.append(btn(MOUSE ? '补一张照片' : '补拍这一张', () => C.go(link + '&re=' + encodeURIComponent(w.id))))
    const n = C.another(w, C.world()); if (n) L.append(btn('再来一个这样的', async () => { try { const x = await book.get(w.id); if (x) await book.put({ ...x, again: 1 }) } catch {} C.enterItem(n, n.own ? ownOf(n) : '') }, got ? '' : 'q'))
    if (got && f.photo) { let on = false; const u = blobURL(f.photo, 'image/jpeg'), was = m.src; const b = btn('看本子上的照片', () => { on = !on; m.src = on ? u : was; b.textContent = on ? '看剪下来的' : '看本子上的照片' }, 'q'); L.append(b) }
    if (got && w.way === 'missing' && f.ink) L.append(btn('回到那张老画里看看', () => C.go('missing/index.html?h=1&w=' + encodeURIComponent(w.id)), 'q'))
    if (got) L.append(btn('把这一张存成图片', async () => save(new File([f.thing], '我画的.png', { type: 'image/png' })), 'q'))
    const by = it && ARTISTS.map(a => [a, a.works.find(k => k.items.includes(w.way + '/' + w.item))]).find(x => x[1]); if (by) L.append(btn('老画是' + by[0].name + '画的', () => openWho(by[0].who), 'q'))
    let sure = false, t0 = 0; const x = btn('从那条线上拿掉', async () => { if (sure && performance.now() - t0 < 900) return; if (!sure) { sure = true; t0 = performance.now(); x.textContent = '真的拿掉？再点一下。拿掉就找不回来了。'; setTimeout(() => { if (x.isConnected) { sure = false; x.textContent = '从那条线上拿掉' } }, 5000); return } try { await book.del(w.id) } catch { x.textContent = '没拿掉，再试一次。'; return } const deep = lv.length > 1; if (!deep) closeSheet(); await C.changed(); if (deep) up() }, 'q'); L.append(x)
  }, () => openWork(C.S.works.find(x => x.id === w.id) || w), 'work-' + w.id)
}

// ———— 我的画：画过的排成一排；拍别的、存一份、读回来 ————
export async function openMine(msg = '') {
  if (typeof msg !== 'string') msg = ''; const t = ++turn; await C.fresh(); if (t !== turn) return; ready = null; open(q => {
    q.append(el('h1', '', '我的画')); const W = [...C.S.works].reverse(), strip = el('div', 'strip mine-strip')
    if (W.length) {
      q.append(strip); const see = 'IntersectionObserver' in window ? new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { see.unobserve(e.target); e.target.fill() } }, { root: strip, rootMargin: '0px 600px' }) : null
      for (const w of W) { const it = itemOf(w.way + '/' + w.item), b = btn('', () => openWork(w)), m = new Image(); m.alt = kept(w) ? w.say || '你画的' : '画在本子里：' + (it?.say || ''); m.style.height = '104px'; b.fill = async () => { try { if (kept(w)) { const x = await book.bit(w.id, 'thing'); if (x && b.isConnected) m.src = blobURL(x) } else { const i = await inBook(w); if (i && b.isConnected) { m.className = i.old ? 'old soft' : 'soft'; m.src = i.src } else if (b.isConnected) m.replaceWith(el('span', 'note', '画在本子里')) } } catch {} }; b.append(m); strip.append(b); see ? see.observe(b) : b.fill() }
      q.append(el('p', 'note', MOUSE ? '颜色淡的，画在本子里，还没有照片。点一下就能补一张。' : '颜色淡的，画在本子里，还没拍。点一下就能补拍。'))
      if (W.every(kept)) q.lastChild.remove()
    } else q.append(el('p', 'lead', '还没有。画好一个，它就会站到这里。'))
    const L = el('div', 'list'); q.append(L); L.append(btn(MOUSE ? '我画了别的，选一张照片' : '我画了别的，拍下来', free)); if (MOUSE) L.append(el('p', 'note tight', '先用手机拍，再传到电脑上选。')); if (W.length) L.append(btn('存一份', keepCopy)); L.append(btn('把存过的读回来', readBack), btn('这些老画是谁画的', () => openWho())); const p = el('p', 'note', msg), hb = el('div', 'list'); p.id = 'bookmsg'; hb.id = 'bookheld'; q.append(p, hb); if (loose) heldUp()
    if (MOUSE) strip.addEventListener('wheel', e => { const m = strip.scrollWidth - strip.clientWidth, d = e.deltaY; if (m < 2 || Math.abs(e.deltaX) > Math.abs(d) || (d < 0 ? strip.scrollLeft <= 0 : strip.scrollLeft >= m - 1)) return; e.preventDefault(); strip.scrollLeft += d }, { passive: false })
    q.append(el('p', 'note', '你画的只留在这台设备里，不上传，别人看不到。手机清掉浏览记录，这些画也会不见，所以隔一阵子存一份。存下来是一个普通的压缩文件，里面就是一张张图。换了手机，或者换了网址，把它读回来就好。'), el('p', 'note', '这里会记住谁来过、你换掉过谁，下次好先把你可能想画的那位请来。也只留在这台设备里。'))
    if (location.protocol === 'https:' && !matchMedia('(display-mode: standalone)').matches && !navigator.standalone && matchMedia('(pointer: coarse)').matches) q.append(el('p', 'note', /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? '想放到桌面：用 Safari 打开这一页，点「分享」，选「添加到主屏幕」。先放到桌面再开始画：桌面上的那个，和 Safari 里的这个，画是分开存的。' : '想放到桌面：点浏览器右上角的三个点，选「添加到主屏幕」。'))
  }, openMine, 'mine')
}
const tell = t => { const p = $('#bookmsg'); if (p) p.textContent = t }
async function free() {                          // 没跟着手机画的，也站到那条线上
  const { takeDrawing } = await import('../shared/photo.js'); const r = await takeDrawing({ hint: '把你画的挪进框里' }).catch(() => ({ error: 1 })); if (!r) return; if (r.error || !r.canvas) { tell(MOUSE ? '这张打不开。iPhone 的照片要先存成 JPG。' : '这张照片打不开，换一张。'); return }       // 照片里只剩这次画的：shared/page.js
  const c = book.fit(r.canvas, 1000), png = await book.toPNG(c), last = C.S.works.at(-1); loose = { id: book.uid(), v: 1, at: Math.max(Date.now(), (last?.at || 0) + 1), way: 'free', item: '', step: '', state: '', how: 'photo', shape: 'thing', ink: await book.toPNG(book.fit(r.canvas, 1400)), thing: png, self: png, size: [c.width, c.height], inkAt: { x: 0, y: 0, w: 1, h: 1 }, oldAt: null, foot: r.foot ?? 1, say: '', own: null, photo: r.photo ? await book.toJPG(book.fit(r.photo, 1600)).catch(() => null) : null, extra: {} }; await keepLoose()
}
let loose = null                                 // 拍好了、还没存上的那一张：一直拿在手里，不会不见
async function keepLoose() {
  const w = loose; if (!w) return; try { try { await book.put(w) } catch (e) { if (!w.photo) throw e; await book.put({ ...w, photo: null }) } } catch (e) { console.warn('keep', e?.message); tell(book.full(e) ? '满了，没存上。画还在这里，腾一点地方再按。' : '没存上。画还在这里，再按一次。'); heldUp(); return }
  loose = null; closeSheet(); C.arrived(w.id)
}
function heldUp() { const h = $('#bookheld'), w = loose; if (!h || !w) return; const m = new Image(); m.src = blobURL(w.thing); m.alt = '你画的，还没存上'; m.style.cssText = 'height:104px;margin:10px 0 4px'; h.replaceChildren(m, btn('再存一次', keepLoose), btn('存成图片', () => save(new File([w.thing], '我画的.png', { type: 'image/png' })), 'q')); if (!$('#bookmsg').textContent) tell('这一张还没存上。') }
let ready = null                                 // { f 文件, n 里面有几张 }：手机上要点两下，中间又画了新的，就重新收拾
async function save(file) {                      // 手机上走分享，电脑上直接下载
  try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return true } } catch (e) { if (e.name === 'AbortError') return false }
  const a = el('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); return true
}
const mark = () => C.S.works.map(w => w.id + w.how + w.at).join()
let packing = false
async function keepCopy() {
  if (packing) return; packing = true; try { await C.fresh(); await pack() } finally { packing = false }
}
async function pack() {
  const B = await import('../shared/backup.js'), done = async f => { if (await B.give(f)) { B.noted(); tell(MOUSE ? '交给浏览器了。看一眼下载的地方有没有它。' : '交给手机了。看一眼它存在哪里。') } }
  if (ready && ready.n === mark() && Date.now() - ready.at < 12e4) { const f = ready.f; ready = null; return done(f) } tell('正在收拾。'); const n = mark()
  try { const f = await B.pack(); if (matchMedia('(pointer: coarse)').matches) { ready = { f, n, at: Date.now() }; tell('收拾好了，再点一下「存一份」。') } else await done(f) } catch (e) { console.warn(e); tell('没收拾好，再试一次。') }
}
async function readBack() {
  const { pickFile } = await import('./pick.js'), f = await pickFile('.zip,application/zip'); if (!f) return; tell('正在读。'); const B = await import('../shared/backup.js'); let r
  try { r = await B.unpack(f) } catch (e) { console.warn(e); tell('这个文件读不出来。要选从这里存下来的那一份。'); return } await C.changed(); openMine(B.said(r))
}
export const resized = () => again?.()
export const renew = () => { if (here === 'mine') openMine(); else if (here === 'when') openWhen() }          // 别的窗口里画了新的
