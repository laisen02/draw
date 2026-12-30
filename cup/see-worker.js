import { see, paint } from './see.js'
onmessage = e => { const { id, side, ...q } = e.data; try { const a = see(q), p = paint(a, side); postMessage({ id, loop: a.loop, ring: a.ring, box: a.box, sure: a.info.sure, w: p.w, h: p.h, rgba: p.rgba, low: p.low, cut: p.cut }, [p.rgba, p.low, p.cut].filter(Boolean).map(b => b.buffer)) } catch (x) { postMessage({ id, error: String(x) }) } }
