// 把六个房间的清单合成一份。哪个房间坏了，别的照样开。
const NAMES = ['missing', 'piece', 'line', 'cup', 'half', 'paper']
const got = await Promise.allSettled(NAMES.map(n => import('../' + n + '/items.js')))
export const WAYS = [], ITEMS = []
got.forEach((r, i) => {
  if (r.status !== 'fulfilled') { console.warn('room', NAMES[i], r.reason?.message); return }
  const w = { ...r.value.way, id: NAMES[i] }, path = (w.path || []).map(p => p.id), EASY = ['gap', 'far', 'direct', 'black']; WAYS.push(w)      // level：这一步排在路的第几个；很容易的几步不用等
  for (const it of r.value.items || []) ITEMS.push({ also: [], tags: [], min: 10, long: false, own: false, asks: 'given', level: NAMES[i] === 'paper' || EASY.includes(it.step) ? 0 : Math.max(0, path.indexOf(it.step)), ...it, way: NAMES[i], key: NAMES[i] + '/' + it.id })
})
export const wayOf = id => WAYS.find(w => w.id === id)
export const itemOf = key => ITEMS.find(i => i.key === key)
// 纸上的步子（每种画法里写着「不用手机，纸上玩」的）没有老画里的人：用示范画的最后一眼站在那条线上。不会自己来（hidden），问「画在本子里了吗」、画完落下来的时候才用
const THUMBS = { change: [480, 180], climb: [463, 300], cover: [364, 300], fold: [276, 300], gone: [427, 300], hole: [333, 300], later: [350, 300], low: [360, 300], swap: [225, 300] }          // 图多宽多高
for (const w of WAYS) for (const p of w.path || []) if (p.card && !itemOf('paper/' + p.card)) ITEMS.push({ id: p.card, way: 'paper', key: 'paper/' + p.card, step: p.card, state: '', also: [], tags: [], asks: 'given', level: 0, min: 0, long: false, own: false, hidden: true, card: true, size: '', say: p.t, go: '', stand: { img: 'paper/thumb/' + p.card + '.webp', w: THUMBS[p.card]?.[0], h: THUMBS[p.card]?.[1], H: p.card === 'change' ? 110 : 170, foot: 1 } })
// 去某个房间的网址（从 app/ 算起）
export const linkOf = (it, { st = it.state, own = '' } = {}) => it.way + '/index.html?h=1&i=' + encodeURIComponent(it.id) + (it.step ? '&s=' + encodeURIComponent(it.step) : '') + (st ? '&st=' + st : '') + (own ? '&own=' + encodeURIComponent(own) : '')
export const cardLink = (id, st = '') => 'paper/index.html?h=1&i=' + encodeURIComponent(id) + (st ? '&st=' + st : '')
