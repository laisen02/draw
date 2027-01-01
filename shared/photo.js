// 拍一张本子 → 自己找到这次画的，框好 → 只留下墨。照片全程只在这台设备里处理，不上传。
// const r = await takeDrawing({aspect: 85.6/54 | null, hint:'…'}); r = {canvas, color, foot, line, photo} | null（取消）
//   canvas 只有主人这次画的，裁到笔迹，本子上那条线已经擦掉；foot 0–1，脚踩线的高度；line 有没有找到那条线
//   opt.from / ground / whole：看 page.js 的 mine。whole 的时候 canvas 是框里整块，另外给 sheet（纸外面已经涂成纸色的照片）
//   opt.stay：看不清的时候，旁边多一个「就留在本子里」，点了返回 {stay: true}
// 重的活（打开、找、剪）都交给后台的 photo-worker.js；手机不支持，就在这里一小步一小步地做。框好以后先悄悄剪好，按「就是它」马上就有
import { looking, cutting, frame, mapOf, grab, openPhoto, inSteps } from './page.js'
import { over as cover1 } from './back.js'
const AGAIN = matchMedia('(hover: hover) and (pointer: fine)').matches ? '换一张' : '重拍'          // 坐在电脑前的，是选照片，不是拍

const css = `
.pk{position:fixed;inset:0;z-index:9999;background:#111;color:#fff;font:16px/1.5 -apple-system,"PingFang SC","Noto Sans SC",sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;opacity:0;transition:opacity .2s}
html[lang=en] .pk{font-family:CoopUI,Georgia,"Times New Roman",serif}html[lang=en] .pkbar{flex-wrap:wrap;gap:10px 8px;padding-left:12px;padding-right:12px}html[lang=en] .pk button{flex:none;padding:0 15px;white-space:nowrap}html[lang=en] .pk button.go{min-width:96px}
.pk.on{opacity:1}.pk canvas.ph{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
.pk .win{position:absolute;box-shadow:0 0 0 200vmax rgba(12,12,12,.62);border-radius:10px;outline:1.5px solid rgba(255,255,255,.95);pointer-events:none}
.pk .res{position:absolute;inset:0;width:100%;height:100%;border-radius:10px;background:#fff;opacity:0;transition:opacity .45s}
.pk p{position:absolute;left:0;right:0;margin:0;text-align:center;padding:0 24px;pointer-events:none;text-shadow:0 1px 3px #000}
.pk .pkbar{position:absolute;left:0;right:0;bottom:0;display:flex;gap:12px;justify-content:center;padding:16px 20px calc(20px + env(safe-area-inset-bottom))}
.pk button[hidden]{display:none}.pk.pkno .re{background:#fff;color:#111;border-color:#fff}
.pk button{font:inherit;min-height:48px;padding:0 22px;border-radius:24px;border:1px solid rgba(255,255,255,.55);background:rgba(20,20,20,.6);color:#fff}
.pk button.go{background:#fff;color:#111;border-color:#fff;font-weight:600;min-width:128px}`

export function pickPhoto() {
  return new Promise(res => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.style.cssText = 'position:fixed;left:-99px;opacity:0'
    document.body.append(i); let done = false
    const fin = f => { if (done) return; done = true; i.remove(); res(f || null) }
    i.onchange = () => fin(i.files[0]); i.addEventListener('cancel', () => fin(null)); i.click()
  })
}
export async function loadBitmap(file, maxSide = 2400) {
  let bmp, u = ''; try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }) } catch { const im = new Image(); im.src = u = URL.createObjectURL(file); try { await im.decode() } catch (e) { URL.revokeObjectURL(u); throw e } bmp = im }
  const w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight, k = Math.min(1, maxSide / Math.max(w, h)), c = copyOf(bmp, w * k, h * k); bmp.close?.(); if (u) URL.revokeObjectURL(u); return c
}
const copyOf = (b, w = b.width, h = b.height) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, c.width, c.height); return c }
const mineNow = b => { if (!b || b instanceof HTMLCanvasElement) return b || null; const c = copyOf(b); b.close?.(); return c }       // 后台送来的图 → 普通画布
// 后台送来的照片只是拿来看的：直接放上去，不用再画一遍，画面不会顿一下
const hang = b => { const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; try { c.getContext('bitmaprenderer').transferFromImageBitmap(b); return c } catch { return mineNow(b) } }

// 帮手。open / find / cut 三件事，每件都先请后台做；后台坏了、12 秒没回话，就换成在这里做，结果一样
const BAD = { bad: true }
function helper(opt) {
  let w = null, n = 0, photo = null, seen = null, last = 0; const wait = new Map(), o = { from: opt.from, ground: opt.ground, whole: opt.whole }, oc = opt.keep ? { ...o, ground: 'keep' } : o
  const off = () => { w?.terminate(); w = null; for (const f of [...wait.values()]) f(BAD); wait.clear() }
  try { if (typeof OffscreenCanvas === 'function' && typeof createImageBitmap === 'function') { w = new Worker(new URL('./photo-worker.js', import.meta.url), { type: 'module' }); w.onerror = e => { e.preventDefault?.(); off() }; w.onmessageerror = off; w.onmessage = ({ data }) => { if (data.bad) { console.warn(data.bad); off() } else wait.get(data.id)?.(data) } } } catch { w = null }
  const ask = (job, q = {}, give = []) => new Promise(res => { if (!w) return res(BAD); const id = ++n, t = setTimeout(off, 12000); wait.set(id, r => { clearTimeout(t); wait.delete(id); res(r) }); try { w.postMessage({ id, job, ...q }, give) } catch { off() } })
  return {
    end: off, get away() { return !!w },
    async open(file) {       // 返回看得见的那张画布；打不开就报错
      if (!(file instanceof HTMLCanvasElement)) { const r = await ask('open', { file }); if (r.view) return photo = hang(r.view); photo = await openPhoto(file).then(mineNow, () => loadBitmap(file)) } else photo = file
      if (w) { const view = await createImageBitmap(photo).catch(() => null); if (view) await ask('take', { view }, [view]); else off() } return photo
    },
    async find() { const r = await ask('find', { opt: o }); return r.bad ? seen = await inSteps(looking(photo, o)) : r.seen },
    async cut(win, v) {       // 又要剪新的一次，旧的那次就返回 null
      const me = ++last, r = await ask('cut', { win, v, opt: oc }); if (!r.bad) return r.ink; if (me !== last) return null
      seen ||= await inSteps(looking(photo, o)); const crop = grab(photo, win, v), ink = await inSteps(cutting(crop, { ...oc, seen, map: mapOf(photo, win, v, crop.width / win.w) }), () => me === last); return ink && { ...ink, crop }
    },
    stop() { last++; if (w) ask('stop') },
  }
}

export async function takeDrawing(opt = {}) {
  const work = helper(opt), file = opt.file || await pickPhoto(); if (!file) { work.end(); return null }
  if (!document.getElementById('pkcss')) { const s = document.createElement('style'); s.id = 'pkcss'; s.textContent = css; document.head.append(s) }
  const box = document.createElement('div'); box.className = 'pk'; box.innerHTML = '<div class="win"><canvas class="res"></canvas></div><p class="t"></p><div class="pkbar"><button class="re"></button><button class="go"></button></div>'
  document.body.append(box); let photo = null       // 先让主人看到这一屏，照片一打开就放上来
  const $ = q => box.querySelector(q); $('.t').textContent = window.tr ? window.tr('正在找你画的。') : '正在找你画的。'; $('.re').textContent = AGAIN; $('.go').textContent = '就是它'
  let W, H, win, s = 1, r = 0, x = 0, y = 0, seen = null, found = null, mine0 = true, busy = 0, over = false, looked = false, ahead = null, soon = 0
  const seat = () => { const e = $('.t'); e.style.top = Math.max(10, win.y - 24 - e.offsetHeight) + 'px' }          // 话有两行的时候（英文长），往上长，不贴着框
  const layout = first => {
    W = box.clientWidth; H = box.clientHeight; const asp = opt.aspect || 1, top = 64, bot = 118
    let w = Math.min(W - 40, 720), h = w / asp; if (h > H - top - bot) { h = H - top - bot; w = h * asp }
    win = { x: (W - w) / 2, y: top + (H - top - bot - h) / 2, w, h }; Object.assign($('.win').style, { left: win.x + 'px', top: win.y + 'px', width: w + 'px', height: h + 'px' })
    seat(); if (!photo) return
    if (first) { s = min(); x = win.x + win.w / 2; y = win.y + win.h / 2 } else if (found && mine0) aim()
    paint(); if (!first) early()
  }
  const cover = () => Math.max(win.w / photo.width, win.h / photo.height), min = () => Math.min(cover(), found ? found.s : 1e9)
  const aim = () => { const v = frame(photo, win, seen, { pad: opt.whole ? .035 : .15 }); if (v) { found = v; ({ s, r, x, y } = v) } return v }      // 自己框好；主人动过就听他的
  const hold = () => { // 松手后：不能缩到露出框外，也不能拖出框
    s = Math.max(s, min()); const c = Math.abs(Math.cos(r)), q = Math.abs(Math.sin(r)), hw = (photo.width * c + photo.height * q) * s / 2, hh = (photo.width * q + photo.height * c) * s / 2
    const cx = win.x + win.w / 2, cy = win.y + win.h / 2, dx = Math.abs(hw - win.w / 2), dy = Math.abs(hh - win.h / 2); x = Math.min(cx + dx, Math.max(cx - dx, x)); y = Math.min(cy + dy, Math.max(cy - dy, y)); paint()
  }
  // 照片中心在 (x,y)，缩放 s，旋转 r
  const paint = () => { photo.style.transform = `translate(${x}px,${y}px) rotate(${r}rad) scale(${s}) translate(${-photo.width / 2}px,${-photo.height / 2}px)` }
  const pts = new Map(); let last = null
  const st = () => { const a = [...pts.values()]; return a.length > 1 ? { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y), a: Math.atan2(a[1].y - a[0].y, a[1].x - a[0].x) } : { ...a[0], d: 0, a: 0 } }
  // 先悄悄剪好：框没动过，按「就是它」就直接用。动了就不算数
  const cut = () => { const k = [s, r, x, y, win.x, win.y, win.w].join(); if (ahead?.k !== k) { drop(); ahead = { k, p: work.cut(win, { x, y, s, r }) }; ahead.p.catch(() => {}) } return ahead.p }
  const drop = () => { ahead?.p.then(i => { for (const b of [i?.canvas, i?.crop, i?.sheet]) b?.close?.() }, () => {}); ahead = null }
  const early = (ms = 150) => { clearTimeout(soon); soon = setTimeout(() => { if (looked && !pts.size && !over && !busy) { if (!mine0) hold(); cut() } }, work.away ? ms : ms + 500) }
  const moved = () => { clearTimeout(soon); if (ahead) { work.stop(); drop() } if (busy) { busy = 0; show(words) } mine0 = false; photo.style.transition = ''; usual() }
  box.addEventListener('pointerdown', e => { if (!photo || e.target.closest('button')) return; box.setPointerCapture(e.pointerId); moved(); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = st() })
  box.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const n = st()
    if (n.d && last.d) { const k = Math.min(12, Math.max(0.05, s * n.d / last.d)) / s, da = n.a - last.a, dx = x - last.x, dy = y - last.y, c = Math.cos(da), q = Math.sin(da); x = n.x + (dx * c - dy * q) * k; y = n.y + (dx * q + dy * c) * k; s *= k; r += da } else { x += n.x - last.x; y += n.y - last.y }
    last = n; paint()
  })
  const up = e => { if (!pts.delete(e.pointerId)) return; if (pts.size) last = st(); else { hold(); early() } }
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up)
  box.addEventListener('wheel', e => { e.preventDefault(); if (!photo) return; moved(); early(300); if (e.shiftKey) { r += e.deltaY * 0.001; paint(); return } const k = Math.exp(-e.deltaY * 0.0016); x = e.clientX + (x - e.clientX) * k; y = e.clientY + (y - e.clientY) * k; s *= k; paint() }, { passive: false })
  const onr = () => layout(false); addEventListener('resize', onr); layout(true); requestAnimationFrame(() => box.classList.add('on'))
  let quit = null; const unback = cover1(() => quit?.(null)), close = () => { unback(); removeEventListener('resize', onr); box.classList.remove('on'); setTimeout(() => box.remove(), 220) }
  let words = $('.t').textContent; const show = t => { $('.t').textContent = window.tr ? window.tr(t) : t; seat() }, tell = t => { words = t; show(t) }, usual = () => { if (!box.classList.contains('pkno')) return; box.classList.remove('pkno'); $('.go').hidden = false; if ($('.pkeep')) $('.pkeep').hidden = true; if ($('.pkoff')) $('.pkoff').hidden = false; tell(opt.hint || '把你的画挪进框里') }
  const sorry = q => { tell({ 'no-ink': '框里没看到你的画。挪一挪，或者' + AGAIN + '。', 'too-dark': '光太暗，看不清。换个亮一点的地方。' }[q] || '分不清哪些是你画的。离近一点再拍。'); box.classList.add('pkno'); $('.go').hidden = true; if ($('.pkeep')) { $('.pkeep').hidden = false; if ($('.pkoff') && !opt.asis) $('.pkoff').hidden = true } }       // 看不清就老实说，不把乱七八糟的放上去
  // 打开 → 放上来 → 找 → 自己框好 → 先悄悄剪
  const ready = async res => {
    try { photo = await work.open(file) } catch { return res({ error: 'open' }) } if (over) return
    photo.className = 'ph'; box.prepend(photo); layout(true)
    try { seen = await work.find() } catch (e) { console.warn(e) } if (over) return
    if (seen && mine0 && aim()) { photo.style.transition = 'transform .45s cubic-bezier(.3,0,.2,1)'; paint(); tell('找到了。不对就挪一挪。') } else tell(opt.hint || '把你的画挪进框里')
    looked = true; early(0)
  }
  return new Promise(done => {
    const end = v => { if (over) return; over = true; clearTimeout(soon); close(); work.end(); done(v) }; quit = end; const found1 = ready(end); let turn = 0
    $('.re').onclick = async () => { const f = await pickPhoto(); if (!f || over) return; over = true; clearTimeout(soon); close(); work.end(); done(await takeDrawing({ ...opt, file: f })) }
    if (opt.cancel !== false) { const b = document.createElement('button'); b.textContent = '算了'; b.className = 'pkoff'; $('.pkbar').prepend(b); b.onclick = () => end(null) }
    if (opt.stay) { const b = document.createElement('button'); b.textContent = '就留在本子里'; b.className = 'pkeep'; b.hidden = true; $('.pkbar').prepend(b); b.onclick = () => end({ stay: true }) }
    // 画了二十分钟，程序却分不清哪些是你画的：照原样留下这张照片（框里看得到的那一块）
    if (opt.asis) { const b = document.createElement('button'); b.textContent = '就留这张照片'; b.className = 'pkeep'; b.hidden = true; $('.pkbar').prepend(b); b.onclick = () => { if (!photo) return; const k = Math.min(3, 1400 / Math.max(win.w, win.h)), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(win.w * k); c.height = Math.round(win.h * k); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0); g.translate(x - win.x, y - win.y); g.rotate(r); g.scale(s, s); g.drawImage(photo, -photo.width / 2, -photo.height / 2); end({ canvas: c, photo: c, asis: true }) } }
    $('.go').onclick = async () => {
      if (busy) return; const me = busy = ++turn, gone = () => over || busy !== me; await found1; if (gone()) return; if (!mine0) hold()
      const slow = setTimeout(() => { if (!gone()) show('正在剪下来。') }, 150); let ink = null       // 一下子就好的话，不用说
      try { while (!(ink = await cut()) && !gone()) await new Promise(f => setTimeout(f, 30)) } catch (e) { console.warn(e); ink = { quality: 'unsure' } }
      clearTimeout(slow); if (gone()) return; busy = 0; show(words); if (ink.quality !== 'ok') return sorry(ink.quality)
      const canvas = mineNow(ink.canvas), crop = mineNow(ink.crop), sheet = mineNow(ink.sheet), v = $('.res'), a = ink.at; ahead = null; busy = me
      v.width = crop.width; v.height = crop.height; const g = v.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, v.width, v.height); g.drawImage(canvas, a.x, a.y, a.w, a.h); v.style.opacity = 1; tell(''); $('.pkbar').style.visibility = 'hidden'
      setTimeout(() => end({ canvas, color: ink.color, foot: ink.foot, line: ink.line, sheet, photo: crop }), 900)
    }
  })
}
