// 画到一半，不会画了：那一步下面放一样帮得上的。点过去看、去摆、去拍，画好了自己回到那一步（2027-01-02）
//   课里写 "aid": { "2": "face" }：第三句下面就是「脸怎么画」。小图在 app/learn/aid/，tools/aid.py 做的
import { el, btn, solo } from './kit.js'
import { page, go } from './app.js'
import { PATHS } from '../learn/index.js'
const station = async (a, b, c = '') => { const P = PATHS.find(p => p.id === a), s = P?.parts.flatMap(x => x.st).find(s => s.id === b); if (s) (await import('./learn.js')).openStation(P, s, c) }          // c：那一站的哪一张图放最前面
// 小人：盖上来一页，挑好了就在它上面一步一步画；画好了，两页一起收掉，回到那一格
async function pose(full) {
  const D = await import('./doll.js'), { startDrill } = await import('./learn.js'), box = el('div', 'way1 lab')
  page(box, { name: 'labp', helps: true, title: el('span', 'name', '摆一个小人'), onclose: () => D.letGo() })
  D.openLab(box, s => startDrill({ id: 'manga' }, { id: 'doll', see: [] }, { id: 'lab', m: s.pose ? 20 : 15, n: '画这个小人', say: [], ref: { t: 'doll', s } }), s => ({ pose: full ? s.pose || 'stand' : '', ...(full && !s.pose ? { yaw: .3, pitch: 0 } : {}), black: true }))
}
export const AID = {
  face: ['脸怎么画', '眼睛放对，头发分三片', () => station('manga', 'face')],
  head: ['摆一个小人', '挑一个表情，照着画', () => pose(false)],
  pose: ['摆一个小人', '挑一个动作，转一转', () => pose(true)],
  marks: ['小记号', '汗、尖尖的话泡', () => station('manga', 'mood', 'marks')],
  fast: ['甩几道线', '从身后甩，越甩越细', () => station('manga', 'move', 'fast')],
  // 直接挑照片；变好了，「就用它」以后也直接一步一步画。浏览器不让自己打开的话，那一页的大按钮就在眼前
  photo: ['拍一张照片', '它变成线，照着画', async () => { await go('photo', { tap: true }); (await import('./photo.js')).lesson() }],
}
export function aid(id) { const [n, l, f] = AID[id], im = new Image(); im.src = new URL(`../learn/aid/${id}.webp`, import.meta.url).href; im.alt = ''; im.width = im.height = 72; const b = btn('', solo(f), 'aid'); b.append(im, el('b', '', n), el('span', '', l)); return b }
