// 画的时候。手机立在本子旁边：图尽量大，屏幕不熄，一句话，一个「画好了」。每种画法有自己的样子。
import { $, el, btn, clamp, wait, phrase, signed, MOUSE, CALM, lost, mem, later } from './kit.js'
import { picOf, at, signOf } from '../pics/index.js'
import { look, show, sharper, levels, nearest, LEVEL, PATS, patFor, stepsOf, piece, walkOf, unitOf } from './paint.js'
import { wayOf, told, human } from './verbs.js'
import { partner, asks, HOWS, kindOf, kindRow } from './easel.js'
import { zoomable } from '../shared/zoom.js'
import { keepAwake } from '../shared/wake.js'
import { ballpoint } from '../shared/pen.js'
import { KIND } from './easel.js'
import { STORIES, storyFor } from './manga.js'
import { others, like, sty, bitsOf, strip } from './restyle.js'
import * as store from './store.js'
import { page, closeAll, stale, tell } from './app.js'
const HAND = MOUSE ? '用鼠标画' : '用手指画', SHOOT = MOUSE ? '选一张照片' : '拍下来'

export async function openDraw({ p, way, lv = way === 'one' ? 1 : 2, opt = {}, n = 1 }) {          // n：一步一步画到第几步（接着画的时候）
  const w = wayOf(way), S = { lv: nearest(p, lv), ...opt, n: n || 1, t: 0, on: true, phase: '' }, root = el('div', 'desk'), stage = el('div', 'stage'), c = el('canvas'), say = el('p', 'line'), ctl = el('div', 'ctls'), padBox = el('div', 'pad'), padC = el('canvas'); padBox.hidden = true; padBox.append(padC); stage.append(c); let pen = null, raf = 0, last = 0, over = false, zoomK = 1, zt = 0, I = null
  // 现在挑的是什么：深浅、伴、花纹、第几步。合上手机再回来，要接得上一模一样的
  const now = () => ({ lv: S.lv, n: S.n, opt: { ...opt, with: S.other?.p?.key || opt.with, how: S.how, pat: S.pat, s: S.s, ask: S.ask, kind: S.kind, story: S.story, style: S.style, mixed: S.mixed, rule: S.rule, guide: S.guide, flip: S.flip, few: S.few, sp: S.sp, n: S.k ?? S.m ?? opt.n, cut: S.moved ? S.cut : undefined, moved: S.moved, tip: S.tip || undefined, back: way === 'dark' ? S.back : undefined } }), sit = () => { if (!over && !S.saved) store.sit({ k: p.key, w: way, ...now() }) }
  const done = btn('画好了', finish, 'main'), hand = btn(HAND, () => toPad(padBox.hidden), 'q'), foot = el('div', 'dock', ctl, done)
  const P = page(root, { name: 'draw', title: el('span', 'name', w.n), right: [hand], onclose() { saveHalf(); over = true; cancelAnimationFrame(raf); keepAwake(false); removeEventListener('pagehide', saveHalf); document.removeEventListener('visibilitychange', hide); stale('mine') }, keys: e => { if (e.key === ' ' || e.key === 'ArrowRight') { act(1); return true } if (e.key === 'ArrowLeft') { act(-1); return true } if (/^[zZ]$/.test(e.key) && pen) { pen.undo(); return true } return false }, state: () => ({ p: p.key, way, ...now() }) })
  const goal = el('div', 'goal', el('canvas'), el('span', '', '画完是这样')); goal.hidden = true; stage.append(goal); const hide = () => { if (document.visibilityState === 'hidden') saveHalf() }; addEventListener('pagehide', saveHalf); document.addEventListener('visibilitychange', hide)          // 手机可能随时把这一页收走
  setTimeout(() => import('../shared/photo.js').catch(() => {}), 1500)          // 先把拍照的拿好：按了再拿，慢的时候相机出不来
  const pickBox = el('div', 'pick-box'); pickBox.hidden = true; root.append(stage, say, pickBox, padBox, foot); keepAwake(true); sit(); store.half.get(p.key, way) && toPad(true)

  // ———— 每种画法 ————
  const M = {
    copy() { if (!steps3()) line(w.say); lvl(); tog('格子', () => S.grid, v => S.grid = v) },
    steps() { const N = stepsOf(I); S.n = clamp(S.n, 1, N); line(N < 2 ? '照着它画。' : S.n === 1 ? '先画这个。' : S.n < N ? '蓝色的，是这一步新加的。' : I.tail === 'fill' ? '最后，把黑的地方涂满。' : '最后，蓝色的都加上。'); if (N > 1) { b('上一步', () => act(-1), S.n < 2); dots(S.n, N); b('下一步', () => act(1), S.n >= N, 'next') } done.classList.toggle('wait', S.n < N); goal.hidden = N < 3 || S.n >= N; if (!goal.hidden) requestAnimationFrame(() => show(goal.firstChild, 'copy', I, { lv: 2, fit: { pad: .02 } })) },
    piece() { S.cut ||= piece(I, opt.n || 0); if (!S.phase) { line(S.tip ? '只画蓝框里的。' + S.tip : '只画蓝框里的。想画别的地方，把框拖过去。'); b('换一块', () => { S.k = (S.k ?? (opt.n || 0)) + 1; S.cut = piece(I, S.k); S.moved = false; S.tip = ''; S.guide = undefined; set() }); b('放大它', () => { S.phase = 'in'; set(); sharper(I).then(x => x && paint()) }, false, 'next') } else { S.close = true; if (!steps3()) line((S.tip || '') + '画在大概一张银行卡那么大的框里。'); b('看整张', () => { S.phase = ''; S.close = false; set() }) } },
    half() { line(p.half ? '先照着这一半画，再让另一半对过来。' : '先照着这一半画。另一半是什么样，你来定。'); lvl(); hold('看看那一半', v => { S.whole = v; paint() }) },
    flip() { line(S.back ? '转过来了。和你画的比一比。' : '从上往下画，别去想它是什么。'); lvl(); b(S.back ? '再倒过去' : '画完了，转过来', () => turn(!S.back)) },
    one() { line(w.say); lvl() },
    peek() { if (!S.phase) { S.phase = 'look'; S.t = 0 } line(S.phase === 'look' ? '好好看十五秒，先别画。' : S.phase === 'again' ? '再看三秒。' : '记得多少，画多少。'); if (S.phase === 'look') b('盖起来吧', () => cover()); if (S.phase === 'hid') b('再看一眼', () => { S.phase = 'again'; S.t = 0; set() }); if (S.phase === 'look' || S.phase === 'again') ring() },
    slow() { line('眼睛跟着蓝点，手在纸上一起走。一眼都别看纸。'); b(S.on ? '停一下' : '接着走', () => { S.on = !S.on; set() }); b('从头再走', () => { S.f = 0; S.on = true; set() }); b(['再慢一点', '再快一点', '普通快'][S.sp || 0], () => { S.sp = ((S.sp || 0) + 1) % 3; set() }) },
    fast() { const T = ['两分钟', '一分钟', '三十秒', '十五秒']; if (!S.phase) { S.round = 0; line('同一个，画四遍，一遍比一遍快。先画两分钟的。'); b('开始数', () => { S.phase = 'go'; S.t = 0; set() }, false, 'next') } else if (S.phase === 'go') { line(`第${'一二三四'[S.round]}遍，${T[S.round]}。`); ring(); b('这遍好了', () => nextRound(true)) } else if (S.phase === 'rest') { line(`${S.early ? '好。' : '时间到。'}下一遍，${T[S.round]}，再画一个新的。`); b('开始数', () => { S.phase = 'go'; S.t = 0; set() }, false, 'next') } else line('四遍都画完了。看看你喜欢哪一个。'); done.classList.toggle('wait', S.phase !== 'end') },
    dark() { line(S.back ? '把它外面涂黑，它自己留白。' : w.say); b(S.back ? '涂它自己' : '涂它外面', () => { S.back = !S.back; set() }) },
    straight() { line(w.say); b(S.few ? '多几根' : '少几根', () => { S.few = !S.few; set() }) },
    dots() { line(w.say); b(S.few ? '点密一点' : '点少一点', () => { S.few = !S.few; set() }) },
    crowd() { line(w.say); b('换个排法', () => { S.n = (S.n || 0) + 1; set() }); lvl() },
    shade() { line(told(w.say, p)); b('影子换一边', () => { S.flip = !S.flip; set() }); lvl() },
    fill() { S.pat ||= patFor(p); const q = PATS.find(x => x.id === S.pat); line('先画外形，再把「' + q.n + '」一个挨一个装进去。'); b('换花纹', () => { const i = PATS.indexOf(q); S.pat = PATS[(i + 1) % PATS.length].id; set() }); b(S.s === 1.6 ? '小一点' : '大一点', () => { S.s = S.s === 1.6 ? 1 : 1.6; set() }); unit(q) },
    mix() { line(w.say); b('换一个伴', async () => { const m = S.m = (S.m ?? opt.n ?? 0) + 1, o = await look(partner(p, m), 'big'); if (S.m !== m || over) return; S.other = o; paint(); sit() }); b(HOWS[((S.how || 0) + 1) % 3], () => { S.how = ((S.how || 0) + 1) % 3; set() }); lvl() },
    restyle() { const s = sty(S.style ||= others(p)[0].id, S.mixed), t = s.pen[S.rule = clamp(S.rule || 0, 0, s.pen.length - 1)]; line((s.bits ? t : '「' + s.n + '」第' + '一二三四五六'[S.rule] + '步：' + t.replace(/^(先|再|最后)/, '')) + (/[。？！]$/.test(t) ? '' : '。')); rules(s.pen.length); const x = b('换个画风', () => { S.pick = !S.pick; set() }, false, S.pick ? 'on' : ''); x.setAttribute('aria-expanded', !!S.pick) },
    talk() { const k = kinds('talk'); line(told('先画它，再画话泡。', p) + (k.id === 'think' ? it + '心里在想什么？写进去。' : k.id === 'shout' ? it + '在喊什么？字写大一点。' : k.id === 'box' ? '旁边写一句：这是什么时候的事？' : it + '在说什么？写进去，想不到就写「……」。')); if (k.id !== 'box') side(); lvl() },
    dash() { const k = kinds('dash'); line(told('先画它。' + k.say, p)); if (k.id === 'run') b('换一边', () => { S.flip = !S.flip; paint(); sit() }); lvl() },
    mood() { const k = kinds('mood'); line(told('先画它，再在头旁边加一个「' + k.n + '」。', p)); side(); lvl() },
    four() { S.story ??= storyFor(p); line('先画四个框。' + who(STORIES[S.story]) + '……后两格你来画。'); b('换一件事', () => { S.story = (S.story + 1) % STORIES.length; set() }); lvl() },
    add() { const A = asks(p); if (!A.includes(S.ask)) S.ask = A[0]; line(told('先画它。然后：', p) + S.ask); b('换一句', () => { S.ask = A[(A.indexOf(S.ask) + 1) % A.length]; set() }); lvl(); S.plain = true },
  }
  // 图上是人，就不说「它」
  const it = human(p) ? '这个人' : '它', who = t => human(p) ? t.replace(/它/g, '') : t, side = () => b('换一边', () => { S.flip = !S.flip; paint(); sit() })
  // 从画风页「第一张，先画它」进来的：带着那张图自己的三步（styles.json 的 first.pen）；别的图就用那种画风的三步
  const guideOf = () => { const s = S.guide && sty(S.guide); return !s ? null : s.first?.k === p.key && s.first.pen || s.pen }, steps3 = () => { const G = guideOf(); if (!G) return false; S.rule = clamp(S.rule || 0, 0, G.length - 1); line(G[S.rule] + (/[。？！]$/.test(G[S.rule]) ? '' : '。')); rules(G.length); return true }
  // 换个画风、照着画风页的三步画：上一步、下一步
  const rules = N => { b('上一步', () => act(-1), S.rule < 1); dots(S.rule + 1, N); b('下一步', () => act(1), S.rule >= N - 1, 'next') }
  // 挑一种画风：点了马上换，例子随后到；等的时候又挑了别的，先前那一种就作废
  const choose = async (id, m) => { S.style = id; if (m) S.mixed = m; S.rule = 0; S.other = S.bits = opt.with = undefined; S.pick = false; set(); if (id === 'mix') { const q = await bitsOf(S.mixed); if (S.style !== id || over) return; S.bits = q } else { const o = await look(like(sty(id), p), 'big'); if (S.style !== id || over) return; if (!o) { tell('右上角的例子没有到，网断了吗？网好了它自己会来。'); later(() => !over && S.style === id && !S.other && choose(id)) } S.other = o } set() }
  const kinds = w => { const k = KIND[w].list.find(x => x.id === kindOf(w, p, S.kind)); S.kind = k.id; const x = btn('换一种', () => { S.pick = !S.pick; set() }, S.pick ? 'on' : ''); x.setAttribute('aria-expanded', !!S.pick); ctl.append(x); return k }
  const line = t => phrase(say, t), b = (t, f, off = false, cls = '') => { const x = btn(t, f, cls); x.disabled = off; ctl.append(x); return x }
  const tog = (t, get, put) => { const x = b(t, () => { put(!get()); x.classList.toggle('on', !!get()); x.setAttribute('aria-pressed', !!get()); paint() }); x.classList.toggle('on', !!get()); x.setAttribute('aria-pressed', !!get()) }
  const lvl = () => { const L = levels(p); if (L.length < 2) return; const i = L.indexOf(S.lv); b(i > 0 ? '简单一点' : '', () => { S.lv = L[i - 1]; set() }, i <= 0, i <= 0 ? 'gone' : ''); if (i < L.length - 1) b(L[i + 1] === 3 ? '再加上影子' : '再完整一点', () => { S.lv = L[i + 1]; set() }) }
  const hold = (t, f) => { const x = b(t, null); x.onpointerdown = e => { x.setPointerCapture?.(e.pointerId); f(true) }; x.onpointerup = x.onpointercancel = () => f(false); x.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); f(true) } }; x.onkeyup = () => f(false); x.oncontextmenu = e => e.preventDefault() }
  const dots = (n, N) => { const d = el('span', 'dots'); for (let i = 1; i <= N; i++) d.append(el('i', i < n ? 'was' : i === n ? 'on' : '')); d.setAttribute('aria-label', `第 ${n} 步，一共 ${N} 步`); ctl.append(d) }
  const ring = () => { const r = el('span', 'ring'); r.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle class="v" cx="20" cy="20" r="16" pathLength="100"/></svg>'; ctl.append(r); S.ring = $('.v', r) }
  const unit = q => { const k = el('span', 'unit'), N = [1, 2, 4]; N.forEach((n, i) => { const u = el('canvas'); k.append(u); requestAnimationFrame(() => { const W = u.clientWidth, H = u.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!W) return; u.width = W * d; u.height = H * d; const g = u.getContext('2d'); g.scale(d, d); unitOf(g, q.id, n, N[i - 1] || 0, W, H) }) }); k.setAttribute('role', 'img'); k.setAttribute('aria-label', '先画一个，旁边再一个，一个挨一个'); ctl.append(k) }
  const cover = () => { S.phase = 'hid'; S.t = 0; S.slide = 0; set() }, nextRound = early => { S.early = !!early; S.round++; navigator.vibrate?.(60); S.phase = S.round > 3 ? 'end' : 'rest'; S.t = 0; set() }
  const turn = async v => { S.back = v; const a = v ? 1 : 0, t0 = performance.now(), D = CALM ? 1 : 520; for (;;) { const k = Math.min(1, (performance.now() - t0) / D), e = 1 - (1 - k) ** 3; S.turn = a ? 1 - e : e; paint(); if (k === 1 || over) break; await new Promise(requestAnimationFrame) } set() }
  function set() { if (!I && way !== 'look') return; const at = [...ctl.querySelectorAll('button')].indexOf(document.activeElement); ctl.replaceChildren(); pickBox.hidden = !S.pick; pickBox.replaceChildren(...(!S.pick ? [] : [way === 'restyle' ? strip(p, S.style, S.mixed, choose) : kindRow(way, S.kind, id => { S.kind = id; S.pick = false; set() })])); S.ring = null; done.classList.remove('wait'); M[way]?.(); if (at >= 0) { const b = ctl.querySelectorAll('button')[at]; (b && !b.disabled ? b : done).focus({ preventScroll: true }) } paint(); tick(); sit() }          // 用键盘的：换了按钮，焦点还在同一个上
  function act(d) { if (!I) return; if (way === 'steps') { const N = stepsOf(I); if (S.n + d >= 1 && S.n + d <= N) { S.n += d; set() } } else if (way === 'restyle' || S.guide && (way !== 'piece' || S.phase)) { const N = way === 'restyle' ? sty(S.style, S.mixed).pen.length : guideOf().length, n = (S.rule || 0) + d; if (n >= 0 && n < N) { S.rule = n; set() } } else if (way === 'slow' && d > 0) { S.on = !S.on; set() } else if ((way === 'fast' || way === 'piece') && d > 0) $('.next', ctl)?.click() }
  function tap(x) { if (way === 'steps' || way === 'restyle' || S.guide) act(x < .3 ? -1 : 1); else if (way === 'slow') act(1); else if (way === 'peek' && S.phase === 'hid') { S.phase = 'again'; S.t = 0; set() } }
  function paint() {
    if (over || !I) return; { const t = signOf(p, S.other?.p, ...(S.bits || []).map(b => picOf(b.k))), e = $('.sign', stage); if ((e?.textContent || '') !== t) { e?.remove(); if (t) stage.append(signed(t)) } } const k = Math.min(3, devicePixelRatio || 1) * clamp(zoomK, 1, 3), W = c.clientWidth || 1, low = way === 'peek' && S.phase !== 'hid', o = { ...S, n: S.n, cover: way === 'peek' ? (low ? 0 : S.slide ?? 1) : undefined, f: way === 'slow' ? S.f || 0 : undefined, now: way === 'fast' ? undefined : undefined, fit: { pad: .05, top: way === 'steps' && stepsOf(I) > 2 && c.clientHeight > c.clientWidth * .9 ? 84 : 0 } }          // 上面留一条，给「画完是这样」那张小图，不压到画
    S.at = show(c, way === 'fast' || way === 'add' ? 'copy' : way, I, way === 'fast' ? { lv: nearest(p, [2, 1, 1, 0][Math.min(3, S.round || 0)]), fit: o.fit } : o, Math.min(k, 3600 / W))
  }
  // 画一小块：手指（鼠标）把蓝框拖到想画的地方
  if (way === 'piece') { let from = null; const xy = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.clientWidth / r.width, (e.clientY - r.top) * c.clientHeight / r.height] }, to = e => { const [x, y] = xy(e), b = S.at; S.cut = { ...S.cut, x: clamp((x - b.x) / b.w - from[0], 0, 1 - S.cut.w), y: clamp((y - b.y) / b.h - from[1], 0, 1 - S.cut.h) }; S.moved = true; if (S.tip) { S.tip = ''; S.guide = undefined; set() } else paint() }
    stage.addEventListener('pointerdown', e => { if (S.phase || zoomK > 1.05 || !S.at?.w || !S.cut || !e.isPrimary) { from = null; return } const [x, y] = xy(e), u = (x - S.at.x) / S.at.w - S.cut.x, v = (y - S.at.y) / S.at.h - S.cut.y; from = u >= 0 && v >= 0 && u <= S.cut.w && v <= S.cut.h ? [u, v] : [S.cut.w / 2, S.cut.h / 2]; from.id = e.pointerId; if (u < 0 || v < 0 || u > S.cut.w || v > S.cut.h) to(e) })
    stage.addEventListener('pointermove', e => { if (from && e.pointerId === from.id && zoomK <= 1.05) to(e) }); for (const k of ['pointerup', 'pointercancel']) stage.addEventListener(k, () => { if (from) { from = null; sit() } }) }
  // 会动的：小点、倒数、盖起来
  function tick() { cancelAnimationFrame(raf); last = 0; const live = () => !over && (way === 'slow' && S.on || S.ring || (way === 'peek' && S.phase === 'hid' && (S.slide ?? 1) < 1)); if (!live()) return
    const f = now => { if (!live()) return; const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; if (document.visibilityState === 'visible') {
      if (way === 'slow') { const len = (walkOf(I)?.all || 1000) / Math.max(I.w, I.h); S.f = (S.f || 0) + dt / (len * [15, 26, 9][S.sp || 0]); if (S.f >= 1) { S.f = 1; S.on = false; paint(); set(); line('走完一圈了。看看纸上是什么。'); return } paint() }
      if (way === 'peek' && S.phase === 'hid') { S.slide = Math.min(1, (S.slide || 0) + dt * 2.6); paint() }
      if (S.ring) { S.t += dt; const all = way === 'fast' ? [120, 60, 30, 15][S.round] : S.phase === 'again' ? 3 : 15; S.ring.style.strokeDashoffset = 100 * Math.min(1, S.t / all); if (S.t >= all) return way === 'fast' ? nextRound() : cover() } }
      raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f) }

  // ———— 没带本子：在屏幕上画 ————
  function toPad(on) { padBox.hidden = !on; root.classList.toggle('withpad', on); hand.textContent = on ? '用纸笔画' : HAND; if (on && !pen) { let base = null, own = false          // base：最后一次动笔时的样子。纸变大变小、手机转过来，都从它重新摆，不会越摆越扁
      pen = ballpoint(padC, { width: 2.2, onend: n => { undo.disabled = !n; wipe.hidden = n < 3; if (own) return; base = pen?.dump(); pt ||= setTimeout(() => { pt = 0; saveHalf() }, 400) } })          // 一直画、不停手，也隔一会儿记一次
      const lay = d => { const w = padC.clientWidth, h = padC.clientHeight; if (!d?.s?.length || !w || !h) return; const k = Math.min(w / d.W, h / d.H), dx = (w - d.W * k) / 2, dy = (h - d.H * k) / 2; own = true; pen.load({ W: w, H: h, s: d.s.map(s => s.map(([x, y, t, p]) => [x * k + dx, y * k + dy, t, p])) }); own = false }
      new ResizeObserver(() => requestAnimationFrame(() => !over && lay(base))).observe(padC); const undo = btn('退一笔', () => pen.undo(), 'undo'); undo.disabled = true; let sure = 0; const wipe = btn('都擦掉', () => { if (!sure) { sure = 1; wipe.textContent = '真的都擦掉？再按一次'; setTimeout(() => { sure = 0; wipe.textContent = '都擦掉' }, 4000); return } sure = 0; wipe.textContent = '都擦掉'; pen.clear(); saveHalf() }, 'undo wipe'); wipe.hidden = true; const side = v => { root.classList.toggle('lefty', !!v); requestAnimationFrame(() => paint()) }, hands = btn('换边', () => { const v = !root.classList.contains('lefty'); mem('left', v); side(v) }, 'undo hands'); hands.setAttribute('aria-label', '图和纸换边'); if (mem('left')) side(true); padBox.append(undo, wipe, hands); import('./paper.js').then(m => m.paperZoom(padBox, padC, pen)).catch(() => {}); let pt = 0; const was = store.half.get(p.key, way); if (was) requestAnimationFrame(() => requestAnimationFrame(() => { base = was; lay(was) })) } requestAnimationFrame(() => paint()) }
  function saveHalf() { if (over || !pen || S.saved) return; if (pen.empty) store.half.drop(p.key, way); else if (!store.half.set(p.key, way, pen.dump(), now())) line('这台设备满了，画到一半的记不住。画好了先留下来。') }

  // ———— 画好了 ————
  let ending = false
  async function finish() {
    if (ending) return; ending = true          // 连着点两下，只盖一页
    if (way === 'flip' && !S.back && I) await turn(true)
    const has = pen && !pen.empty, onScreen = has && !padBox.hidden, box = el('div', 'done'), msg = el('p', 'note'), acts = el('div', 'acts'), FULL = '这台设备满了，没存上。删掉几个不用的照片或 app，再按「再存一次」。'; let held = null          // held：剪好了、还没存上的那一张，一直拿在手里，不用重拍
    let saving = false; const save = async o => { if (saving) return; saving = true; const all = box.querySelectorAll('button'), slow = setTimeout(() => { msg.textContent = '正在存。' }, 250); all.forEach(x => x.disabled = true); try { const id = await store.finish({ pic: p.key, way, lv: S.lv, extra: { opt: { with: S.other?.p?.key, pat: S.pat, ask: S.ask, style: S.style, mixed: S.mixed, kind: S.kind } }, ...o }); S.saved = true; if (!has || o.how === 'finger') store.half.drop(p.key, way);          // 手指画过、这次没留下来的，还在「我的」里
      const w = await store.get(id); (await import('./app.js')).stale('mine'); closeAll(); (await import('./after.js')).openAfter(w) } catch (e) { console.warn(e); saving = false; clearTimeout(slow); all.forEach(x => x.disabled = false); msg.textContent = /quota/i.test(e?.name + e?.message) ? FULL : '没存上。画还在这里，按「再存一次」。'; if (o.ink) { held = o; $('.held', box)?.remove(); acts.before(el('div', 'held', o.ink, el('div', 'acts', btn('再存一次', () => save(held), 'main'), btn('存成图片', async () => { const { give } = await import('./backup.js'), c = document.createElement('canvas'); c.width = o.ink.width; c.height = o.ink.height; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(o.ink, 0, 0); c.toBlob(b => give(new File([b], '我画的.png', { type: 'image/png' })), 'image/png') })))) } } }
    const shoot = async () => { try { const { takeDrawing } = await import('../shared/photo.js'); const r = await takeDrawing({ keep: true, asis: true }); if (!r) return; if (!r.canvas) { msg.textContent = r.error === 'open' ? (MOUSE ? '这张打不开。iPhone 的照片要先存成 JPG。' : '这张照片打不开，换一张。') : '这张看不清，换一张，或者就留在本子里。'; return } await save({ how: 'photo', ink: r.canvas, photo: r.photo }) } catch (e) { console.warn(e); msg.textContent = MOUSE ? '这张打不开。iPhone 的照片要先存成 JPG。' : '这张照片打不开，换一张。' } }
    if (onScreen) acts.append(btn('就是它', () => save({ how: 'finger', ink: pen.ink({ trim: true, scale: 3 }).canvas }), 'main'), btn('再画一会儿', () => Q.close()))
    else acts.append(btn(SHOOT, shoot, 'main'), btn('不拍，记一下就好', () => save({ how: 'none' })), has ? btn('留下刚才用手指画的', () => save({ how: 'finger', ink: pen.ink({ trim: true, scale: 3 }).canvas })) : '', btn('还没画完，先放着', () => { closeAll() }, 'q'))
    const now = onScreen ? pen.ink({ trim: true, scale: 2 }).canvas : new Image(); if (onScreen) now.className = 'now'; else { now.className = 'ref'; now.src = at(p); now.alt = p.n }
    box.append(now, onScreen ? '' : signed(signOf(p)), el('h1', '', onScreen ? '留下来？' : '画在本子里了？'), !onScreen && MOUSE ? el('p', 'note', '先用手机拍，再传到电脑上选。') : '', acts, msg); const Q = page(box, { name: 'donep', back: '接着画', onclose: () => { ending = false } })
  }
  // 等图来。放在最后：图还没到的时候，上面那些按钮已经能按了，要用到的东西都得先准备好
  line(told(w.say || w.l, p)); if (!['peek', 'flip', 'half', 'piece'].includes(way)) look(p, 'small').then(q => { if (q && !I && !over) show(c, 'copy', q, { lv: 2, fit: { pad: .05 } }, Math.min(2, devicePixelRatio || 1)) }).catch(() => {}); setTimeout(() => { if (!I && !over) line('清楚的那张还在路上。') }, 1500)          // 网慢的时候：先放小图，先看得到要做什么
  while (!(I = await look(p, 'big'))) { if (over) return; await lost(stage) } if (over) return; I.late?.add(() => { if (!over) set() })          // 几笔、外形、步骤可能比整张晚到：到了再画一次
  if (way === 'mix') { const o = await look(picOf(opt.with) || partner(p), 'big'); if (!S.m) S.other = o }
  if (way === 'restyle') { const was = S.style ||= others(p)[0].id; requestAnimationFrame(set); const q = was === 'mix' ? await bitsOf(S.mixed) : await look(picOf(opt.with) || like(sty(was), p), 'big'); if (S.style === was) was === 'mix' ? S.bits ||= q : S.other ||= q }
  const z = zoomable(stage, c, { max: 6, ontap: q => tap(q.x / stage.clientWidth), onchange: v => { clearTimeout(zt); zt = setTimeout(async () => { zoomK = v.s; paint(); if (v.s > 1.5 && await sharper(I)) paint() }, 150) } }); new ResizeObserver(() => paint()).observe(stage)
  requestAnimationFrame(set)
}
