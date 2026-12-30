import gen from './gen.js'
// 坐标说明：x、w 以大画宽为 1；gen 里的 y 以大画高为 1，这里换成也以宽为 1，方便镜头计算。
export const CARD = 85.6 / 54
const unit = (r, s) => { const h = r.o === 'l' ? r.w / CARD : r.w * CARD; return { x: r.x, y: r.y * s.h / s.w, w: r.w, h, o: r.o } }

const SRC = {
  nile: {
    who: '约翰·泰勒', when: '约 1680 年', story: '尼罗河。左边有几头牛站在水里。', fact: '原画只有 23 厘米宽。', look: .14,
    title: '《尼罗河上的一条船》Rivierlandschap met een boot op de Nijl', artist: '约翰·泰勒 Johan Teyler', artistYears: '1648–1712', year: '1679–1683', tool: '钢笔（羽毛笔）和棕色墨水', seen: '原作扫描', holder: '荷兰国立博物馆，编号 RP-T-1935-59', url: 'https://id.rijksmuseum.nl/200144636', licence: '公有领域', changed: '四边的衬纸裁掉了。小块去掉了纸色，棕线改成黑线，天上擦掉一小块污迹。'
  },
  snow: {
    who: '威廉·德雷克', when: '约 1889 年', story: '一个字母 N，底下躲着一群羊。', fact: '画给小说《洛娜·杜恩》第五十章。',
    title: '《洛娜·杜恩》第五十章的开头字母 N', artist: '威廉·亨利·德雷克 William Henry Drake', artistYears: '1856–1926', year: '约 1889', tool: '钢笔和墨水', seen: '原作扫描', holder: '克利夫兰艺术博物馆，编号 1919.660', url: 'https://clevelandart.org/art/1919.660', licence: 'CC0，可自由使用', changed: '跟着画的小块去掉了纸色。羊的边线是我们沿着原画描的。'
  },
  fuji: {
    who: '葛饰北斋', when: '1814 年', story: '教人画画的书，这一页是富士山。', fact: '这本书只有 19 厘米高。',
    title: '《略画早指南》后编，富士山那一页', artist: '葛饰北斋 Katsushika Hokusai', artistYears: '1760–1849', year: '1814', tool: '原稿用毛笔，再刻成木版印刷', seen: '老书里的木版印刷', holder: '宾夕法尼亚大学图书馆，Arthur Tress 藏书 Tress 265', url: 'https://digitalcollections.library.upenn.edu/items/00202cfb-a1d8-4ef9-a6ff-3450887574d0', licence: '公有领域（馆方标 NoC-US）', changed: '只取了左边一页。小块去掉了纸色、纸斑和一个小墨点。'
  },
  pines: {
    who: '乔治·伯尔', when: '1898 年', story: '三棵松树，一棵比一棵矮。', fact: '远处那个岛，叫卡普里。', look: .3,
    title: '《从索伦托看卡普里岛》Capri from Sorrento', artist: '乔治·埃尔伯特·伯尔 George Elbert Burr', artistYears: '1859–1939', year: '1898', tool: '钢笔和墨水', seen: '原作扫描', holder: '史密森尼美国艺术博物馆，编号 1983.83.100', url: 'https://americanart.si.edu/collections/search/artwork/?id=3186', licence: 'CC0，可自由使用', changed: '边上裁掉不到一厘米。小块去掉了纸色。'
  },
  ship: {
    who: '希思·罗宾逊', when: '1912 年', story: '木桶下面，是一整条船。', fact: '书里写着：我们航行了好多年。',
    title: '《看孩子的比尔》Bill the Minder 第 47 页，For Years We Sailed', artist: '威廉·希思·罗宾逊 William Heath Robinson', artistYears: '1872–1944', year: '1912', tool: '钢笔和墨水', seen: '书里的印刷', holder: '纽约公共图书馆的书，Internet Archive 扫描', url: 'https://archive.org/details/billminder00robi', licence: '公有领域', changed: '小块去掉了纸色，放大过，线边比书上整齐一点。'
  },
  hunt: {
    who: '威廉·德雷克', when: '约 1889 年', story: '它们跑这么快，是有原因的。', fact: '画给小说《洛娜·杜恩》第六章。',
    title: '《洛娜·杜恩》第六章的开头字母 A', artist: '威廉·亨利·德雷克 William Henry Drake', artistYears: '1856–1926', year: '约 1889', tool: '钢笔和墨水', seen: '原作扫描', holder: '克利夫兰艺术博物馆，编号 1919.661', url: 'https://clevelandart.org/art/1919.661', licence: 'CC0，可自由使用', changed: '小块去掉了纸色。人那块擦掉一处黄渍；兔子那块放大过，上边擦掉几段树根。'
  },
  street: {
    who: '梵高', when: '1888 年 7 月', story: '烟囱都在冒烟，快吃饭了。', fact: '原画比一张 A4 纸大一点。', look: .66,
    title: '《圣玛丽的街道》Street in Saintes-Maries-de-la-Mer', artist: '文森特·梵高 Vincent van Gogh', artistYears: '1853–1890', year: '约 1888 年 7 月 15 日', tool: '苇秆笔、羽毛笔、棕色墨水，下面有铅笔底稿。角上的黑粉笔可能是后来修画的人加的', seen: '原作扫描', holder: '大都会艺术博物馆，编号 48.190.1', url: 'https://www.metmuseum.org/art/collection/search/336318', licence: 'CC0，可自由使用', changed: '毛边裁掉了一点。小块去掉了纸色，棕线改成黑线。'
  },
  birds: {
    who: '葛饰北斋', when: '1814 年', story: '上面那几条，是拆开的浪。', fact: '同一本书，往后翻就是富士山。',
    title: '《略画早指南》后编，海浪与鸟那一页', artist: '葛饰北斋 Katsushika Hokusai', artistYears: '1760–1849', year: '1814', tool: '原稿用毛笔，再刻成木版印刷', seen: '老书里的木版印刷', holder: '宾夕法尼亚大学图书馆，Arthur Tress 藏书 Tress 265', url: 'https://digitalcollections.library.upenn.edu/items/00202cfb-a1d8-4ef9-a6ff-3450887574d0', licence: '公有领域（馆方标 NoC-US）', changed: '只取了左边一页。小块去掉了纸色和纸斑，上边和右边擦掉几处被切断的碎线。'
  },
  cat: {
    who: 'hans peter meyer', when: '2012 年 12 月', story: '一只不打算回头的猫。', fact: '真的圆珠笔，真的普通本子。',
    title: '#SketchBook day 7 #ballpoint', artist: 'hans peter meyer', year: '2012 年 12 月 13 日', tool: '圆珠笔，画在本子上', seen: '作者自己拍的原作照片', holder: 'Flickr，作者主页', url: 'https://www.flickr.com/photos/9522129@N03/8270204310', licence: 'CC BY-SA 2.0（署名，改过的也要用同样许可）', changed: '照片左右的杯子和暗边裁掉了。小块去掉了纸色，蓝线改成黑线，擦掉两个小墨点，放大过。改过的图也按 CC BY-SA 2.0。'
  }
}
export const EXTRA_SRC = [
  { title: '无题（风景）', artist: '詹姆斯·斯迈利 James D. Smillie', artistYears: '1833–1909', year: '1879', tool: '钢笔和墨水', seen: '原作扫描', holder: '史密森尼美国艺术博物馆，编号 1989.77.12', url: 'https://americanart.si.edu/collections/search/artwork/?id=31657', licence: 'CC0', changed: '只取了一角，去掉纸色。用在“画歪了”。' },
  { title: '《采尔马特》Zermatt（木水槽）', artist: '乔治·埃尔伯特·伯尔 George Elbert Burr', artistYears: '1859–1939', year: '1897', tool: '钢笔和墨水', seen: '原作扫描', holder: '史密森尼美国艺术博物馆，编号 1983.83.290', url: 'https://americanart.si.edu/collections/search/artwork/?id=3463', licence: 'CC0', changed: '只取了一角，去掉纸色。用在“画歪了”。' }
]

export const SHEETS = {}
for (const [id, g] of Object.entries(gen.sheets)) SHEETS[id] = { id, w: g.w, h: g.h, dens: g.dens, extra: g.extra.map((r, i) => ({ ...unit(r, g), id: id + '.' + i })), img: 'img/' + id + '.webp', paper: 'img/' + id + '.paper.webp', lo: id === 'fuji' || id === 'birds' ? .21 : .12, ...SRC[id] } // lo：多黑才算墨，木版画的纸有纤维，要高一点

// spots：x,y 是小块里的百分比；a 是笔走的方向（度）
const P = {
  boat: { min: 25, first: '先画船身那条弯，再立帆。', spots: [{ x: 18, y: 19.5, a: 115, t: '帆边上，一排短短的弧。' }, { x: 32, y: 88, a: -32, t: '船身，两个方向各走一遍。' }, { x: 30, y: 96.4, a: 0, t: '水面，横着拖过去。' }] },
  sheep: { min: 12, black: true, first: '别画羊。只画它们背后的黑。', spots: [{ x: 11, y: 13, a: -13, t: '外面稀一点，朝一边。' }, { x: 21, y: 44, a: 86, t: '再竖着盖一层。' }, { x: 72, y: 24, a: -24, t: '最黑的地方，叠三四层。' }] },
  trees: { min: 5, first: '先画地，再立五根直杆。', spots: [{ x: 51, y: 33.1, a: -4, t: '树枝就是短短一横，两头尖。' }, { x: 26.5, y: 64.6, a: 88, t: '草，往下点一下就好。' }, { x: 84, y: 84.6, a: -3, t: '地面，慢慢拖到纸边。' }] },
  hunters: { min: 25, first: '先立两根树干，再画两个人。', point: 'rabbits', story: '右下角有两只兔子，他们还没看见。', spots: [{ x: 27, y: 21, a: 80, t: '树丛，先竖着画，再横着盖一层。' }, { x: 33, y: 45, a: -36, t: '草，短短的，全朝右上甩。' }, { x: 74, y: 88.6, a: 115, t: '狗身上，只有十几笔。' }] },
  angler: { min: 12, first: '先画木桶，再画钓竿。', dark2: '这几条，再描重一点。', spots: [{ x: 9, y: 57, a: 14, t: '桶边只点几下，不用涂满。' }, { x: 18.5, y: 88, a: 96, t: '帆，跟着风鼓的方向走。' }, { x: 92.8, y: 72, a: 90, t: '鱼线上要有几个小疙瘩。' }] },
  rabbits: { min: 5, first: '先画背，再画耳朵。', spots: [{ x: 33.8, y: 46.9, a: 145, t: '毛，顺着身子往后倒。' }, { x: 66.7, y: 33.3, a: -55, t: '这只的背，直接涂黑。' }] },
  roofs: { min: 25, first: '先画一道一道的屋脊。', spots: [{ x: 14, y: 60, a: 53, t: '茅草，顺着屋顶往下滑。' }, { x: 25, y: 42.5, a: 90, t: '墙，只用点。' }, { x: 27.5, y: 11, a: -90, t: '烟，来回抖着往上走。' }] },
  waves: { min: 12, first: '先画大浪，一笔走到底。', dark2: '这几条，再描重一点。', spots: [{ x: 27, y: 47.7, a: 48, t: '浪里面，一层套一层的小弯。' }, { x: 15, y: 10.7, a: 22, t: '鸟头，只有五六笔。' }, { x: 77, y: 6.5, a: 38, t: '转弯的地方，压重一点。' }] },
  tail: { min: 5, first: '先画外圈那条长弯，再画里圈。', spots: [{ x: 78.5, y: 37.5, a: 8, t: '花纹，来回抖几下。' }, { x: 22, y: 31, a: 98, t: '毛，从里往外散开。' }, { x: 69, y: 74, a: -48, t: '外圈这条，描了两遍。' }] }
}
export const PIECES = {}
for (const [id, g] of Object.entries(gen.pieces)) if (P[id]) PIECES[id] = { id, sheet: g.sheet, o: g.o, r: unit(g, gen.sheets[g.sheet]), guide: g.guide, edge: g.edge, img: 'img/p_' + id + '.webp', ...P[id] }

// 每组：第一张大，后两张小
export const GROUPS = [['boat', 'sheep', 'trees'], ['roofs', 'angler', 'tail'], ['hunters', 'waves', 'rabbits']]
export const OOPS = [{ img: 'img/ex_black.webp', t: '把歪的东西背后涂黑。' }, { img: 'img/ex_thick.webp', t: '歪的那条，再描两遍。' }, { img: 'img/ex_grass.webp', t: '从歪的地方长几丛草。' }]

const C62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
// 框里的线有多少：框里线的总长 ÷ 框宽
export function howMuch(s, r) {
  const D = s.dens, n = 48, m = D.length, a = s.h / s.w; let t = 0
  for (let j = 0; j < m; j++) { const y = (j + .5) / m * a; if (y < r.y || y > r.y + r.h) continue; for (let i = 0; i < n; i++) { const x = (i + .5) / n; if (x >= r.x && x <= r.x + r.w) t += C62.indexOf(D[j][i]) / 6 } }
  const k = t / 48 / r.w; return k < 17 ? { t: '少', min: 5 } : k < 42 ? { t: '中', min: 12 } : { t: '多', min: 25 }
}

// 旁边那些小块，从线上来的时候可以单独画。没有蓝线带路。step 是哪一步玩法（items.js 里一样）
const X = {
  'nile.0': { step: 'alone', first: '先立树干，再甩叶子。' },
  'snow.0': { step: 'alone', first: '先画前面那只圆圆的背。' },
  'snow.1': { step: 'alone', first: '先朝一边涂，再竖着盖一层。' },
  'fuji.1': { step: 'alone', first: '左一长笔，右一长笔。', dark2: '这两笔，再描重一点。', story: '写的是「ふじ」，就是富士。', changed: '右下角擦掉半个字。' },
  'pines.2': { step: 'alone', first: '先画树干，从下往上。' },
  'ship.0': { step: 'alone', first: '先画萝卜，再画绳子。' },
  'ship.1': { step: 'alone', first: '先画船边那条弯，再画脸。' },
  'hunt.1': { step: 'alone', first: '先画树干两边，再往里涂。' },
  'street.0': { step: 'alone', first: '先画屋顶那道斜线。' },
  'street.1': { step: 'alone', first: '先画墙边那一竖，再画格子。' },
  'birds.0': { step: 'alone', first: '把「つ」写大，写歪。', dark2: '这几条，再描重一点。', story: '下面那些浪，也是这样写的。' },
  'birds.1': { step: 'alone', first: '先画最粗的那一道。' },
  'fuji.0': { step: 'minute', first: '先画两边的斜坡。', dark2: '这几条，再描重一点。', changed: '边上擦掉几个被切断的字。' },
  'cat.0': { step: 'minute', first: '先画头顶那条弯。', changed: '照片的暗角提亮了。' },
  'pines.0': { step: 'minute', first: '先画最上面那条弯。' },
  'hunt.0': { step: 'guess', first: '先画最长的那根树枝。', story: '底下有两个人，一条狗。', changed: '树枝那块，右边擦掉一条框线。' },
  'cat.1': { step: 'guess', first: '先画左边那条弯。', dark2: '这几处，再描重一点。', changed: '照片的暗角提亮了。' },
  'nile.2': { step: 'guess', first: '先画圆顶，再画平的房顶。', dark2: '这几处，再描重一点。', story: '河这边，有一条大船。' }
}
export const EXTRA = {}
for (const s of Object.values(SHEETS)) for (const r of s.extra) if (X[r.id]) EXTRA[r.id] = { id: r.id, sheet: s.id, o: r.o, r, min: howMuch(s, r).min, img: 'img/x_' + r.id.replace('.', '') + '.webp', ...X[r.id] }
