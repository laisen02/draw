// 全部画法。每一种都可以套在任何一张图上；room 的几种有自己专门的房间（第一版做的）。
import { MEASURE } from '../learn/measure.js'
import { lined } from './oneline.js'
//   g 分在哪一堆；n 名字；l 一句话；when 什么时候适合；how 开始画以前看的；fit(p) 这张图合不合适（0 = 不能用）；min(p, 完整要几分钟)
export const GROUPS = [
  { id: 'a', n: '跟着它', l: '心里没底的时候，让图带着你。' },
  { id: 'b', n: '玩一玩', l: '几分钟就好，画成什么样都算。' },
  { id: 'm', n: '换个样子', l: '换一种画风，加个话泡，画成四格。你自己的照片也行。' },
  { id: 'c', n: '变一变', l: '图只是个开头，后面归你。' },
  { id: 'd', n: '不靠图', l: '看眼前的，或者把手机放下。' },
]
const is = (p, f) => (p.f || []).includes(f), busy = p => p.d >= 3 || is(p, '密')          // 真的画得密的（不是黑的多）
export const alive = p => p.mine || p.t.some(t => ['动物', '鸟', '鱼虫', '人', '脸', '怪物'].includes(t)), scene = p => p.t.some(t => ['风景', '花纹'].includes(t))          // 有脸的、会动的；风景和花纹不会说话
const face = p => p.t?.some(t => t === '人' || t === '脸')          // 日漫的脸多半只剪到肩膀，没有外形。话泡、心情、四格不靠外形，一样能用
// 外形圆滚滚一团，涂黑、装花纹以后认不出是什么的动物和人（外形的面积占凸包九成以上，照 b/ 里的外形量的）：这两种画法不先给
const BLOB = new Set('lutz:rabbit-lie,bald-laugh,round-man,clown-tooth,bald-grump,clown-hat,bald-wow,bald-smile japan:moonbear,lionfront,catcurl,puppyback,snowball,bigjar,whisper,boxnap,potpeek,sackhole,bigsack,rabbitpot,frog,hotei psf:hedgehog real:beret old:elephant,dogcurl,elephantback manga:koalahang,pumpkinhead toon:goop-heart,beard-curl,box-face,curl-face,egg-face comic:t-bedcat now:stripeshades,heartgran,crossgirl,knitbear,luckycat east:snowman,bossback,chentuan book:c-woman,x-a manga2:tailnap,kneesnap,cherryhead,blackback,shadoweyes more:erlang,laoyuan,guantai,baogong,caocao,shidanai,baldface,gogglehead card:gside manga3:quietsmile,longblack manga6:scarf,cape,furshawl,windowgaze,deadpan,armsfold,catband,firehelmet,leanclose,roundsmile,fistscheer,crossarms,laughfold,chinrub,apronback jan:w-head'.split(' ').flatMap(x => { const [s, l] = x.split(':'); return l.split(',').map(i => s + '/' + i) })), blob = p => BLOB.has(p.key)
export const WAYS = [
  { id: 'copy', g: 'a', n: '照着画', l: '看一眼，在本子上画一笔。', when: '什么时候都行', say: '先看大的，再看小的。看一眼，画一笔。', lv: true, fit: () => 1, min: m => m },
  { id: 'steps', g: 'a', n: '一步一步', l: '从第一笔开始，一次加一点。', when: '觉得自己不会画的时候', say: '蓝色是这一步新加的。', fit: p => MEASURE[p.key] ? 0 : p.s ? 1.3 : p.b && p.k ? (p.d > 1 ? .8 : .6) : p.k ? .5 : face(p) || p.b ? .4 : 0, min: m => m },
  { id: 'build', g: 'a', n: '先搭架子', l: '先一个圆、两条线，再把眼睛放上去。', when: '想知道一张脸是怎么搭起来的时候', say: '先轻轻画架子，再把眼睛放上去。', fit: p => MEASURE[p.key] ? 1.2 : 0, min: m => m * 1.2 },
  { id: 'piece', g: 'a', n: '画一小块', l: '太复杂了，就只取一角。', when: '图很密，或者时间很少的时候', say: '只画蓝框里的，大概一张银行卡那么大。', fit: p => p.set === 'japan' && !is(p, '密') ? 0 : busy(p) ? 1.1 : p.d >= 2 && !p.s && (!is(p, '黑') || p.t?.includes('脸')) ? .5 : 0, min: m => Math.min(12, Math.max(4, m * .4)) },
  { id: 'half', g: 'a', n: '画另一半', l: '它来了一半，另一半归你。', when: '不敢从头开始的时候', say: '先照着这一半画，再让另一半长出来。', lv: true, fit: p => p.half ? 1.15 : p.b ? .5 : p.mine ? .4 : .2, min: m => m * .8 },
  { id: 'straight', g: 'a', n: '只用直线', l: '不画弯的，十几根直线就是它。', when: '觉得形状很难抓的时候', say: '只用直的。先找最长的那一根，再一根接一根。', fit: p => p.b ? .53 : 0, min: () => 4 },
  { id: 'flip', g: 'a', n: '倒过来画', l: '别管它是什么，只看线往哪里走。', when: '总觉得画不像的时候', say: '从上往下画，别去想它是什么。画完把本子转过来。', lv: true, fit: p => p.d === 1 ? .55 : .6, min: m => m * 1.2 },

  { id: 'one', g: 'b', n: '一笔画完', l: '笔放下去，画完才抬起来。', when: '只有几分钟的时候', say: '从小圈开始，笔不离开纸。连不到的地方，像眼睛，最后再点。', lv: true, fit: p => lined(p.key) ? 1 : p.b && (p.d === 1 || p.k) ? .6 : p.b || p.k || p.d === 1 ? .15 : 0, min: () => 3 },          // 真的有一条线的那二十张排前面
  { id: 'blind', g: 'b', n: '闭着眼睛画', l: '闭上眼睛画完，睁开，只准再加一笔。', when: '想笑一笑的时候', say: '看它一眼，想好从哪里开始。闭上眼睛，一口气画完。', lv: true, fit: p => p.b && p.d < 3 ? (alive(p) ? .56 : .15) : 0, min: () => 2 },
  { id: 'peek', g: 'b', n: '看一眼，盖住', l: '看十五秒，画记得的。', when: '想动动脑的时候', say: '看十五秒，它就盖起来。记得多少画多少。', lv: true, fit: p => p.d === 1 ? .66 : .2, min: () => 5 },
  { id: 'slow', g: 'b', n: '跟着小点走', l: '眼睛跟着点，手跟着动，别看纸。', when: '心里静不下来的时候', say: '眼睛跟着蓝点，手在纸上一起走。一眼都别看纸。', fit: p => p.b ? .6 : 0, min: () => 3 },
  { id: 'fast', g: 'b', n: '越画越快', l: '两分钟，一分钟，三十秒，十五秒。', when: '手很紧、画得很僵的时候', say: '同一个，画四遍，一遍比一遍快。', fit: p => p.b && p.d < 3 ? .52 : .1, min: () => 5 },

  { id: 'crowd', g: 'b', n: '画一小群', l: '小小的，画一群，个个不一样。', when: '怕画坏一张的时候', say: '画得只有拇指大，画一群。每一个都让它有一点不一样。', lv: true, fit: p => p.b && p.d < 3 ? .57 : p.b || p.d === 1 ? .15 : 0, min: m => Math.max(8, m * 1.1) },

  { id: 'restyle', g: 'm', n: '换个画风', l: '同一样东西，换一种画风来画。', when: '想试试别的样子的时候', say: '蓝的是要画的，黑的是那种画风的样子。照着三步来。', fit: p => p.b || p.k ? (alive(p) || p.t.includes('东西') ? .74 : .5) : p.t.includes('花纹') ? 0 : .3, min: m => m * 1.2 },
  { id: 'talk', g: 'm', n: '让它说话', l: '画完它，加一个话泡，写一句话。', when: '想让它活过来的时候', say: '先画它，再画话泡，最后写它在说什么。', lv: true, fit: p => scene(p) ? 0 : p.b ? (alive(p) ? .62 : .5) : face(p) ? .62 : 0, min: m => m * 1.1 + 2 },
  { id: 'dash', g: 'm', n: '冲出来', l: '从纸边往里甩线，它就跳出来了。', when: '觉得画面平平的、没劲的时候', say: '先画它。再从纸边朝它甩线，越靠近它越细，别碰到。', lv: true, fit: p => scene(p) ? 0 : p.b ? .52 : face(p) ? .4 : 0, min: m => m * 1.2 + 2 },
  { id: 'mood', g: 'm', n: '加个心情', l: '一个小记号，就知道它在想什么。', when: '想让它有点脾气的时候', say: '先画它，再在头旁边加一个小记号。', lv: true, fit: p => scene(p) ? 0 : p.b ? (alive(p) ? .58 : .42) : face(p) ? .56 : 0, min: m => m + 1 },
  { id: 'four', g: 'm', n: '画成四格', l: '四个框，一件小事。', when: '想讲点什么的时候', say: '先画四个框。前两格照着画，后两格你来。', lv: true, fit: p => scene(p) ? 0 : p.b ? (alive(p) ? .5 : .36) : face(p) ? .48 : 0, min: m => Math.max(12, m * 1.6) },

  { id: 'dark', g: 'c', n: '涂成黑影', l: '描个外形，来回涂黑。', when: '不想动脑、心里烦的时候', say: '先描外形，再来回涂，涂到黑。', fit: p => blob(p) ? .05 : p.b ? .64 : 0, min: m => Math.max(4, m * .6) },
  { id: 'fill', g: 'c', n: '装花纹', l: '外形里面，一格一格填花纹。', when: '只想让手一直动的时候', say: '先画外形，再把花纹一个挨一个装进去。', fit: p => blob(p) ? .05 : p.b && (p.a || 0) > .2 ? .78 : p.b ? .3 : 0, min: m => Math.max(12, m * 1.6) },
  { id: 'dots', g: 'c', n: '只用点', l: '不画线，一点一点点出来。', when: '想安安静静坐一会儿的时候', say: '不画线，只用点。黑的地方点密一点，白的地方空着。', fit: p => p.b ? .54 : .2, min: m => Math.max(12, m * 1.8) },
  { id: 'shade', g: 'c', n: '地上的影子', l: '画完它，再画躺在地上的影子。', when: '画完了还想再画一点的时候', say: '先画它，再用斜线排出它的影子。', lv: true, fit: p => p.b ? .55 : 0, min: m => m * 1.4 },
  { id: 'mix', g: 'c', n: '两张凑一张', l: '让两个不认识的碰到一起。', when: '手痒、想捣乱的时候', say: '两个都画，画在同一张纸上。大小随你。', lv: true, fit: p => p.b ? .58 : .1, min: m => m * 1.7 },
  { id: 'add', g: 'c', n: '加点什么', l: '画完它，再加一样它没有的。', when: '想自己编的时候', say: '先画它，再加一样它没有的。', lv: true, fit: p => p.b ? .56 : .3, min: m => m * 1.3 },
  { id: 'missing', g: 'c', n: '帮它画完', l: '画里断了、少了的，你接下去。', when: '不知道画什么的时候', room: true, min: () => 8 },

  { id: 'cup', g: 'd', n: '画眼前的东西', l: '画你桌上的东西，有人想坐上去。', when: '眼前正好有样东西的时候', room: true, min: () => 12 },
  { id: 'line', g: 'd', n: '一直画下去', l: '本子上一条长线，每天站上去一个。', when: '想每天都画一点的时候', room: true, min: m => m },
  { id: 'paper', g: 'd', n: '放下手机再画', l: '手机只说一句话，剩下全在纸上。', when: '在外面、看屏幕看累了的时候', room: true, min: () => 8 },
  // 学画那边的练习：不在画法里露面，画的时候用同一张桌子（draw.js）
  { id: 'learn', g: '', n: '练习', l: '', when: '', say: '', fit: () => 0, min: m => m },
]
// 英文版先不进老房间（那几页的字还只有中文）
const EN = !!globalThis.window?.EN; if (EN) { for (let i = WAYS.length - 1; i >= 0; i--) if (WAYS[i].room) WAYS.splice(i, 1); GROUPS.splice(GROUPS.findIndex(g => g.id === 'd'), 1) }
// 每一种往后还能怎么玩：拿起纸笔就能做，不用这个 app
export const MORE = {
  build: ['只画到第四步就停，画十个，每个朝不同的地方看。', '架子不变，换一双眼睛、换一种头发。', '把图盖住，架子和脸都自己来。'],
  copy: ['画得只有拇指那么大。', '换一只手画。', '画完把图盖住，再画一遍。', '过一个月再画一次，和这次的放在一起看。'],
  steps: ['画到第二步就停，后面自己来。', '先猜下一步会加什么，再往下按。', '用同一套步骤，画成另一种动物。'],
  piece: ['在本子上描一张银行卡，把那个框画满。', '同一张图，今天一块，明天一块，拼起来。', '只画最黑的地方。'],
  half: ['另一半不许和它一样。', '另一半画成你自己。', '拿本子盖住报纸照片的一半，把盖住的接着画完。'],
  straight: ['再少几根，只用七根。', '画完再用一条弯线，把它包圆。', '画你的椅子，只用直线。'],
  crowd: ['让里面有一个走反了。', '前面的大，后面的小，排成一队。', '每天添一个，添满一页。'],
  dots: ['只点最黑的地方，别的让人自己猜。', '点一张脸，从眼睛开始。', '听一首歌，歌完了就停。'],
  shade: ['影子画得比它还大。', '影子画成另一样东西。', '把真的东西放在灯下，照着画它的影子。'],
  flip: ['把手机里一张照片倒过来，照着画。', '不画它，只画它旁边空着的地方。', '画到一半转过来看一眼，再转回去。'],
  one: ['闭上眼睛，再来一次。', '画完不抬笔，走到旁边，接着画下一个。', '画你空着的那只手。'],
  blind: ['换一只手，再闭着眼睛来一次。', '找一个人，两个人都闭着眼睛画同一样东西，再换着看。', '家里来了客人，请他们闭着眼睛画一头猪，写上名字。一百多年前就有人这样玩。'],
  peek: ['只看五秒。', '过一个钟头再画。', '看一眼窗外，转过身来画。'],
  slow: ['放下手机，眼睛沿着杯子的边慢慢走，手跟着画。', '再慢一点，一圈走三分钟。', '画你自己的左手。'],
  fast: ['最后再来一个，五秒钟。', '四个排成一排，让它跑起来。', '画窗外走过的人，走掉就换下一个。'],
  dark: ['把外面涂黑，里面留白。', '几个影子站成一排，让别人猜是谁。', '拿灯照一样东西，描它落在纸上的影子。'],
  fill: ['每一块装不一样的花纹。', '花纹自己编：画一个小记号，一直重复它。', '下面密，上面疏，越往上越少。'],
  mix: ['让它们说一句话，写在旁边。', '头是这一个，身体是那一个。', '三个一起来，画成一张明信片。'],
  restyle: ['同一只猫，画六种画风，排成一排。', '画你自己，用你最喜欢的那种画风。', '头用一种画风，身体用另一种。', '不看例子，凭记得的再画一次。'],
  talk: ['两个面对面，一人一句。', '泡里只写一个字。', '泡是空的，过几天再来写。'],
  dash: ['把它换成一杯茶，也这样冲出来。', '只在它身后甩，它就在跑。', '画慢一点的线，看它是不是也慢了。'],
  mood: ['同一张脸，画九个，换九个记号。', '自己编一个记号，只有你看得懂。', '不画它，只画记号。'],
  four: ['四格里不写一个字。', '最后一格先画，再倒着想前面。', '明天接着画下四格。', '把今天发生的一件小事画成四格。'],
  add: ['加一样会动的。', '把它放进你的房间。', '画它五分钟以后的样子。'],
}
export const wayOf = id => WAYS.find(w => w.id === id)
// 图上是人，就不说「它」：told(文字, 这张图)
export const human = p => !!p?.t?.some(t => t === '人' || t === '脸')
const MAN = [['先画它', '先画人'], ['画完它', '画完人'], ['知道它在想什么', '知道心里在想什么'], ['写它在说什么', '写这个人在说什么'], ['一样它没有的', '一样图里没有的'], ['它就跳出来了', '人就跳出来了'], ['朝它甩', '朝人甩'], ['靠近它', '靠近人'], ['从它身后', '从人身后'], ['它就很没精神', '人就很没精神'], ['排出它的影子', '排出地上的影子'], ['它来了一半', '只来了一半'], ['看它一眼', '看这个人一眼'], ['给它点一只眼睛', '给这个人点一只眼睛']]
export const told = (t, p) => human(p) ? MAN.reduce((s, [a, b]) => s.replaceAll(a, b), t) : t
// 这张图能用哪些画法，最合适的在前。有专门房间的（p.rooms）：另一半、画一小块换成房间里那一种，别的加在后面
export function waysFor(p) {
  const R = EN ? {} : Object.fromEntries((p.rooms || []).map(r => [r.w, r.i])), L = []
  for (const w of WAYS) { if (w.room) { if (R[w.id]) L.push({ w, s: w.id === 'missing' ? 1.25 : .45, room: R[w.id] }); continue } const s = w.fit(p); if (s > .12) L.push({ w, s: s + (w.id === 'half' && R.half || w.id === 'piece' && R.piece ? .2 : 0), room: w.id === 'half' ? R.half : w.id === 'piece' ? R.piece : '' }) }
  return L.sort((a, b) => (b.w.id === 'copy') - (a.w.id === 'copy') || b.s - a.s)
}
const LV = [.25, .5, 1, 1.6]
export const minutes = (way, p, lv = 2) => { const w = wayOf(way), m = (p.m || 8) * (w.lv ? p.mine && lv === 1 ? .4 : LV[lv] ?? 1 : 1); return Math.max(2, Math.round(w.min(m))) }
export const roughly = m => (m > 40 ? '' : '大概') + about(m)
export const about = m => m <= 3 ? '两三分钟' : m <= 6 ? '五分钟' : m <= 12 ? '十分钟' : m <= 18 ? '一刻钟' : m <= 27 ? '二十多分钟' : m <= 40 ? '半小时' : '可以画很久'
// 什么状况
export const MOODS = [
  { id: 'any', n: '随便', say: '今天画点什么？' },          // say：点了这个状况，标题换成这一句，说说为什么给你这一张
  { id: 'tired', n: '有点累', say: '画到哪算哪，随时能停。' }, { id: 'numb', n: '不想动脑', say: '不用想，手一直动就好。' }, { id: 'upset', n: '心里烦', say: '手重一点，涂出边，都行。' }, { id: 'afraid', n: '怕画坏', say: '有图带着你，画歪了也算。' }, { id: 'itch', n: '手痒', say: '捣个乱，越怪越好。' }, { id: 'out', n: '在外面', say: '有笔有本子，随时能停。' }, { id: 'long', n: '有一下午', say: '不赶时间，慢慢画。' }, { id: 'look', n: '只看看', say: '看一张就好。' },
]
