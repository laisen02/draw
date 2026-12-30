// 后台：把读出来的像素变成一笔一笔（strokes.js 是纯计算）。手指放开的时候，页面不会卡住
import { strokes } from './strokes.js'
onmessage = e => { const { id, d, n, over, o } = e.data, w = strokes(d, n, over, o); postMessage({ id, I: w.I, n: w.n }, [w.I.buffer]) }
