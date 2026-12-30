// 画架：一张图，下面一排这张图的各种画法，点哪个，大图就变成哪个。首页的「今天」和点开的那一页，用的是同一个。
import { $, el, btn, svg, hash, clamp, phrase, lost, signed, later } from './kit.js'
import { PICS, picOf, signOf } from '../pics/index.js'
import { look, show, sharper, paint, levels, nearest, LEVEL, MOVES, PATS, patFor, stepsOf, stepsEnd } from './paint.js'
import { TALKS, DASHES, MOODMARKS, talkFor, dashFor, markFor } from './manga.js'
import { others, like, sty, bitsOf, strip } from './restyle.js'
import { WAYS, waysFor, wayOf, minutes, roughly, told, human } from './verbs.js'
import { st } from './store.js'
import { tell } from './app.js'
import { zoomable } from '../shared/zoom.js'

// 两张凑一张：另一张是谁。n 换一个
const calm = () => PICS.filter(p => p.b && p.d < 3 && (p.a || 0) > .12)
export function partner(p, n = 0) { const L = calm().filter(q => q.key !== p.key && q.t[0] !== p.t[0]); return L.length ? L[(hash(p.key) + n * 7919) % L.length] : null }
// 给它加点什么：一次给一句
const ASKS = ['它头上有什么？', '它在等谁？画在旁边。', '它要去哪里？给它一条路。', '下雨了。', '它在想什么？画在它头上。', '给它一个伴。', '它踩到什么了？', '它刚吃完什么？', '天黑了。', '它背后是哪里？', '它手里多了一样东西。', '给它一张椅子。', '它变得好小，旁边是什么？', '有人在偷看它。']
const ASKS_MAN = ['头上有什么？', '在等谁？画在旁边。', '要去哪里？给一条路。', '下雨了。', '在想什么？画在头上。', '旁边再来一个人。', '踩到什么了？', '刚吃完什么？', '天黑了。', '背后是哪里？', '手里多了一样东西。', '搬一张椅子来。', '一下子变得好小，旁边是什么？', '有人在偷看。']
export const asks = p => human(p) ? ASKS_MAN : ASKS
export const HOWS = ['站在一起', '骑在上面', '一小一大']

// 漫画的画法：每一种里面还能换
export const KIND = { talk: { list: TALKS, of: talkFor }, dash: { list: DASHES, of: dashFor }, mood: { list: MOODMARKS, of: markFor } }
// 话泡、甩线、心情，各有各的名单：带过来的名字不在这份名单里，就用这张图自己的
export const kindOf = (w, p, k) => KIND[w].list.some(x => x.id === k) ? k : KIND[w].of(p)
// 一排摆出来，点哪个是哪个（四种话泡、三种甩线、九种心情）
export const kindRow = (w, cur, on) => { const r = el('div', 'kinds'); r.setAttribute('role', 'group'); r.append(...KIND[w].list.map(k => { const b = btn(k.n, () => on(k.id), k.id === cur ? 'on' : ''); b.setAttribute('aria-pressed', k.id === cur); return b })); return r }
// 换到下一张的时候，跟着走的：挑好的画风、拼好的那一套、哪种话泡、哪种花纹。跟那一张图有关的（框在哪里、哪一边）不跟
export const carry = q => Object.fromEntries(['style', 'mixed', 'kind', 'pat', 'how', 'back'].filter(k => q?.[k] != null).map(k => [k, q[k]]))
// 那一排最前面的三种：最适合刚开始画的人，和主人最在意的画风
const FRONT = ['copy', 'steps', 'restyle']
const styleNow = (p, q) => q.style || others(p)[0]?.id
export class Easel {
  // o：{ p, way, lv, opt, zoom, onstart(p, way, lv, opt), onswap(way), most()：那一排最多放几种（别的在「全部」里）, all：一开始就全部摊开, onall()：按「全部」要做别的事 }
  constructor(o) {
    this.o = o; this.first = new Promise(r => { this.shown = r });          // first：第一次画出来了
    this.root = el('div', 'easel'); this.stage = el('div', 'stage'); this.c = el('canvas'); this.c.setAttribute('role', 'img'); this.stage.append(this.c); this.more = el('div', 'more'); this.lvs = el('div', 'lvs'); this.say = el('p', 'say'); this.strip = el('div', 'strip'); this.strip.setAttribute('role', 'group'); this.strip.setAttribute('aria-label', '怎么画'); this.how = el('p', 'how'); this.min = el('span', 'min'); this.go = btn('开始画', () => o.onstart(this.p, this.way, this.lv, this.option()), 'main')
    this.foot = el('div', 'foot', this.go, this.min); this.tweak = el('div', 'tweak', this.lvs, this.more); this.open = !!o.all; this.root.append(this.stage, this.say, this.strip, this.how, this.tweak, this.foot)          // 深浅和「换一个」放在一起，高低留死：换画法的时候，那一排不会跳
    if (o.zoom) this.z = zoomable(this.stage, this.c, { max: 6, scroll: true, onchange: v => { clearTimeout(this.zt); this.zt = setTimeout(async () => { this.k = v.s; this.draw(); if (v.s > 1.5 && this.I && await sharper(this.I)) this.draw() }, 160); o.onzoom?.(v.s) }, ontap: o.ontap })
    new ResizeObserver(() => this.draw()).observe(this.stage); new ResizeObserver(() => this.near()).observe(this.strip); new IntersectionObserver(e => { this.seen = e[e.length - 1].isIntersecting; this.run() }).observe(this.stage); this.set(o.p, o.way, o.lv, o.opt)
  }
  option() { const w = this.way, q = this.opt; return w === 'restyle' ? { style: styleNow(this.p, q), mixed: q.style === 'mix' ? q.mixed : undefined, with: q.style === 'mix' ? undefined : like(sty(styleNow(this.p, q)), this.p)?.key } : KIND[w] ? { kind: kindOf(w, this.p, q.kind), flip: q.flip } : w === 'fill' ? { pat: q.pat || patFor(this.p) } : w === 'mix' ? { with: partner(this.p, q.n || 0)?.key, how: q.how || 0, n: q.n || 0 } : w === 'piece' ? { n: q.n || 0, cut: q.cut, moved: q.moved, tip: q.cut ? q.tip : undefined, guide: q.cut ? q.guide : undefined } : w === 'dark' ? { back: !!q.back } : w === 'add' ? { ask: asks(this.p)[(hash(this.p.key) + (q.n || 0)) % ASKS.length] } : w === 'copy' && q.guide ? { guide: q.guide } : {} }
  // 那一排放哪几种：照着画、最近用过的两种、最适合这张图的。先后顺序永远一样，好找；别的在「全部」里
  row() {
    const L = this.L, most = this.open ? 99 : this.o.most?.() ?? 99, at = x => { const i = FRONT.indexOf(x.w.id); return i < 0 ? WAYS.indexOf(x.w) : i - 9 }; let K = L
    if (L.length > most + 1) { const want = new Set([...FRONT.filter(w => L.some(x => x.w.id === w)), this.way]), used = [...new Set([...st.sig].reverse().filter(s => s.t === 'start' && s.w).map(s => s.w))].slice(0, 2); for (const w of [...used, ...L.map(x => x.w.id)]) if (want.size < most && L.some(x => x.w.id === w)) want.add(w); K = L.filter(x => want.has(x.w.id)) }
    K = [...K].sort((a, b) => at(a) - at(b)); const sig = this.p.key + '|' + K.map(x => x.w.id) + '|' + !!this.open; if (sig === this.rowSig) return; this.rowSig = sig; this.K = K
    const B = K.map(x => { const c = el('canvas'), b = btn('', () => this.to(x.w.id), 'w'); b.append(c, el('span', '', x.w.n)); b.dataset.w = x.w.id; b.cv = c; return b })
    if (K.length < L.length || this.open && this.o.most?.() < L.length) { const b = btn('', () => this.o.onall ? this.o.onall() : this.all(!this.open), 'w every'); b.append(svg(this.open ? 'M6 14.500l6-6 6 6' : ['M5 5h5.500v5.500H5zM13.500 5H19v5.500h-5.500z', 'M5 13.500h5.500V19H5zM13.500 13.500H19V19h-5.500z']), el('span', '', this.open ? '收起来' : '全部')); b.setAttribute('aria-expanded', !!this.open); B.push(b) }
    this.strip.replaceChildren(...B); this.strip.classList.toggle('open', !!this.open); this.strip.scrollLeft = 0; if (this.small) this.thumbs()
  }
  // 选中的那一种，滑到看得见的地方
  near(smooth) { const s = this.strip, b = $('.w.on', s); if (!b || s.scrollWidth <= s.clientWidth) return; const x = b.getBoundingClientRect().left - s.getBoundingClientRect().left; if (x < 8 || x + b.offsetWidth > s.clientWidth - 8) s.scrollTo({ left: Math.max(0, s.scrollLeft + x - 40), behavior: smooth && s.scrollLeft ? 'smooth' : 'auto' }) }
  all(v) { this.open = v; this.row(); this.text() }
  async set(p, way, lv, opt = {}) {
    const same = this.p === p; this.p = p; this.t0 = performance.now(); const L = waysFor(p);          // 时间先记上：图没到的时候，会动的画法可能已经跑起来了
    if (way === 'piece' && opt?.cut) { const i = L.findIndex(x => x.w.id === 'piece'), x = { w: wayOf('piece'), s: .5, room: '' }; i < 0 ? L.push(x) : L[i] = x }          // 从「这样东西怎么画」点进来：要画的就是那一小块
    this.L = L; const w = L.find(x => x.w.id === way) || L.find(x => x.w.id === (p.s ? 'steps' : 'copy')) || L[0]; this.way = w.w.id; this.room = w.room; this.opt = opt; this.lv = nearest(p, lv ?? (this.way === 'one' ? 1 : 2)); this.c.setAttribute('aria-label', p.n)
    if (!same) { this.I = null; this.small = null; look(p, 'small').then(I => { if (this.p === p && I) { this.small = I; if (!this.I) this.draw(); setTimeout(() => this.small === I && this.thumbs(), 30); I.late?.add(() => this.small === I && this.thumbs()) } }) }
    $('.gone', this.stage)?.remove(); this.row(); this.text(); this.z?.snap(); let I; while (!(I = await look(p, 'big'))) { if (this.p !== p || !this.stage.isConnected) return; await lost(this.stage); if (this.p !== p) return } if (this.p !== p) return; this.I = I; I?.late?.add(() => this.I === I && this.draw()); this.t0 = performance.now(); this.draw(); this.run()
  }
  to(way) { if (way === this.way) return this.o.ontap?.(); const x = this.L.find(x => x.w.id === way); this.way = way; this.room = x.room; if (way === 'one' && this.lv > 1) this.lv = nearest(this.p, 1); else if (this.lv < 2 && !this.pickedLv) this.lv = nearest(this.p, 2); if (this.open && !this.o.all && (this.o.most?.() ?? 99) < this.L.length) { this.open = false; this.row(); this.strip.closest('.page')?.scrollTo({ top: 0, behavior: 'smooth' }) } this.z?.snap(); this.t0 = performance.now(); this.text(); this.draw(); this.run(); this.o.onswap?.(way) }
  level(v) { this.lv = v; this.pickedLv = true; this.text(); this.draw() }
  text() {
    const p = this.p, w = wayOf(this.way), Lv = levels(p); for (const b of this.strip.children) { if (!b.cv) continue; const on = b.dataset.w === this.way; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
    this.near(true)
    phrase(this.say, p.say || (this.o.named ? '' : p.n)); this.say.style.minHeight = ''; if (!this.o.named && p.b && ['dark', 'fill'].includes(this.way)) { const h = this.say.offsetHeight; phrase(this.say, p.n); this.say.style.minHeight = h + 'px' }          // 涂成黑影、装花纹：看不见细节，写它叫什么，不写那句说细节的话（高低留着，下面那一排才不会跳）
             // named：上面已经写着名字了，不说两遍
    phrase(this.how, this.way === 'piece' && this.opt.cut && this.opt.tip ? this.opt.tip : told(w.l, p) + (this.room && w.id !== 'piece' ? '先在本子上画一条长横线，当地面。' : '')); this.min.textContent = roughly(minutes(this.way, p, this.lv))
    this.lvs.hidden = !(w.lv && Lv.length > 1) || !!this.room; this.lvs.replaceChildren(...Lv.map(v => { const b = btn(LEVEL[v], () => this.level(v)); b.classList.toggle('on', v === this.lv); b.setAttribute('aria-pressed', v === this.lv); return b }))
    const q = this.opt, M = [], add = (t, f) => M.push(btn(t, () => { f(); this.text(); this.draw() })), n = () => q.n = (q.n || 0) + 1
    if (this.room) { } else if (this.way === 'restyle') { q.style ||= styleNow(p, q); const s = sty(q.style, q.mixed); phrase(this.how, '画成「' + s.n + '」：' + s.l); M.push(strip(p, styleNow(p, q), q.mixed, (id, m) => { q.style = id; if (m) q.mixed = m; this.text(); this.draw() })) } else if (KIND[this.way]) { M.push(kindRow(this.way, kindOf(this.way, p, q.kind), id => { q.kind = id; this.text(); this.draw() })); if (this.way !== 'dash') add('换一边', () => { q.flip = !q.flip }) } else if (this.way === 'mix') { add('换一个伴', n); add(HOWS[((q.how || 0) + 1) % 3], () => q.how = ((q.how || 0) + 1) % 3) } else if (this.way === 'fill') add('换一种花纹：' + PATS.find(x => x.id === (q.pat || patFor(p))).n, () => { const i = PATS.findIndex(x => x.id === (q.pat || patFor(p))); q.pat = PATS[(i + 1) % PATS.length].id }); else if (this.way === 'piece') add('换一块', () => { q.cut = q.moved = null; n() }); else if (this.way === 'dark') add(q.back ? '涂它自己' : '涂它外面', () => q.back = !q.back); else if (this.way === 'add') add(this.option().ask, n)
    this.more.replaceChildren(...M)
  }
  async opts(I) { const o = { lv: this.lv, ...this.option() }; if (o.with && !(o.other = await look(picOf(o.with), I === this.small ? 'small' : 'big')) && !this.miss) { this.miss = true; tell('右上角的例子没有到，网断了吗？网好了它自己会来。'); later(() => { this.miss = false; this.draw() }) } if (o.mixed) o.bits = await bitsOf(o.mixed); return o }
  sign(t) { if (this.signT === t) return; this.signT = t; $('.sign', this.stage)?.remove(); if (t) this.stage.append(signed(t)) }
  async draw(t) {
    if (t == null && this.way === 'steps') t = 0          // 没在动的时候，看到的是画完的样子
    const I = this.I || this.small, p = this.p, w = this.way; if (!I) return; const ask = JSON.stringify(this.option()), o = this.busy && t != null && this.last ? this.last : await this.opts(I); if (this.p !== p || this.way !== w || ask !== JSON.stringify(this.option())) return; this.last = o; this.sign(signOf(p, o.with && picOf(o.with), ...(o.bits || []).map(b => picOf(b.k))))
    const k = Math.min(3, devicePixelRatio || 1) * clamp(this.k || 1, 1, 3), W = this.c.clientWidth || 1; if (this.room) show(this.c, w, I, { ...o, t, whole: w === 'piece' }, Math.min(k, 3200 / W)); else show(this.c, w, I, { ...o, t }, Math.min(k, 3200 / W)); this.shown()
  }
  run() { cancelAnimationFrame(this.raf); this.busy = this.seen && MOVES.has(this.way) && !this.paused && !(this.way === 'steps' && this.I && stepsOf(this.I) < 2); if (!this.busy) return; let was = -1; const f = now => { if (!this.busy || !this.stage.isConnected) return; const t = (now - this.t0) / 1000; if (this.way === 'one' ? t > 2.7 : this.way === 'steps' && (this.I || this.small) && t > stepsEnd(stepsOf(this.I || this.small))) { this.busy = false; return this.draw() } const tick = this.way === 'steps' ? Math.floor(t / .85) : Math.floor(t * 40); if (tick !== was) { was = tick; this.draw(t) } this.raf = requestAnimationFrame(f) }; this.raf = requestAnimationFrame(f) }
  async thumbs() { const I = this.small; let t0 = performance.now(); for (const b of this.strip.children) { if (!b.cv) continue; if (performance.now() - t0 > 12) { await new Promise(r => setTimeout(r)); t0 = performance.now() } if (this.small !== I) return; const go = async () => { const w = b.dataset.w, o = { lv: w === 'one' ? nearest(this.p, 1) : 2, cut: w === 'piece' && this.opt?.cut || undefined, whole: w === 'piece' && !!this.L.find(x => x.w.id === w)?.room }; if (w === 'mix') { const q = partner(this.p, 0); if (!q) return; o.other = await look(q, 'small') } if (this.small === I) show(b.cv, w, I, o) }; go() } }
  pause(v) { this.paused = v; this.run() }
}
