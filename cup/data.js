// 小人、照片、小例子的文字和来源。坐点和分段在 figs.js（脚本量的）
const LEAR = { artist: '爱德华·利尔 Edward Lear', artistYears: '1812–1888', tool: '钢笔和墨水（做成印版再印）', seen: '书里的印刷，不是原稿', holder: '纽约公共图书馆藏书，Internet Archive 扫描', licence: '公有领域' }
const ROB = { artist: '威廉·希思·罗宾逊 W. Heath Robinson', artistYears: '1872–1944', year: '1912', tool: '钢笔和墨水（做成印版再印）', seen: '书里的印刷，不是原稿', holder: '纽约公共图书馆藏书，Internet Archive 扫描', licence: '公有领域（作者 1944 年去世）' }
const NON = '《胡话书》Nonsense Books，1888 年版', BILL = '《看孩子的比尔》Bill the Minder'

// peek：在黑墙后面露出多高；H：站在墙后时的高度（像素，手机）
export const FIGS = {
  gong: { name: '敲锣的人', line: '他会一直敲，敲一整天。', min: 8, peek: [150, 0.33, 0.62], src: { ...LEAR, title: '有面锣的老人 There was an Old Man with a gong', year: '1846–1861 年间初版', book: NON, url: 'https://archive.org/details/nonsensebooks00lear2/page/n32/mode/1up', changed: '擦掉了锣、凳子和一个举手的人。他本来就没有椅子。' } },
  fish: { name: '钓鱼的人', line: '他在等鱼。这里没有鱼。', min: 4, peek: [128, 0.6, 0.36], src: { artist: '葛饰北斋 Katsushika Hokusai', artistYears: '1760–1849', title: '《略画早指南》第三编：用几样笔画拼成的钓鱼人', year: '1815', tool: '毛笔（书是木版印的）', seen: '木版印刷', holder: 'Internet Archive（转自 hokusai-katsushika.org，来源馆没有写明）', url: 'https://archive.org/details/quick-lessons-in-simplified-drawing-3', licence: '公有领域（作者 1849 年去世）；扫描的人没有写明授权', changed: '擦掉了字、鱼篓和地面的线。原图很小，我们放大过，边也磨平了一点。' } },
  king: { name: '戴大王冠的孩子', line: '王冠太重，先趴一会儿。', min: 15, peek: [112, 0.47, 0.49], src: { ...ROB, title: '《三胞胎》那一章开头的小画 The Triplets', book: BILL, url: 'https://archive.org/details/billminder00robi/page/n83/mode/1up', changed: '擦掉了他背后的树丛、前面的墙，还有铺在墙上的布。' } },
  tea: { name: '舀茶的人', line: '他说，只喝一口。', min: 6, peek: [150, 0.42, 0.84], src: { artist: '锹形蕙斋 Kuwagata Keisai', artistYears: '1764–1824', title: '《人物略画式》里舀水的人 Abbreviated Drawing Styles for Figures', year: '1795', tool: '毛笔（书是木版印的）', seen: '木版印刷', holder: '大都会艺术博物馆 The Met，JIB56', url: 'https://www.metmuseum.org/art/collection/search/57656', licence: 'CC0', changed: '擦掉了他面前的水罐和垫子。灰色的斗篷改成了黑点。原图上他很小，我们放大过，边也磨平了一点。' } },
  hang: { name: '拉门铃的人', line: '他拉了一天一夜，没人开门。', min: 12, hang: true, peek: [170, 0.27, 0.7], src: { ...LEAR, title: '没人来开门的老人 There was an Old Man who said, Well!', year: '1846–1861 年间初版', book: NON, url: 'https://archive.org/details/nonsensebooks00lear2/page/n84/mode/1up', changed: '擦掉了门铃的绳子。他本来就是倒着挂的。' } },
  mus: { name: '拉琴的人', line: '他的乐谱，被我们擦掉了。', min: 30, peek: [190, 0.25, 0.33], src: { ...ROB, title: '音乐家 The Musician', book: BILL, url: 'https://archive.org/details/billminder00robi/page/n246/mode/1up', changed: '擦掉了石头、树、乐谱，和一只叼着乐谱的小鸟。他另一条腿本来被乐谱挡住一半，也一起擦掉了。' } },
  hunt: { name: '歇脚的猎人', line: '打猎累了，他坐一下。', min: 12, peek: [176, 0.29, 0.52], src: { artist: '约翰内斯·塔文拉特 Johannes Tavenraat', artistYears: '1809–1881', title: '休息的猎人 Rustende jagers', year: '1840–1880', tool: '钢笔和墨水', seen: '原作照片。真的是一笔一笔画的', holder: '荷兰国立博物馆 Rijksmuseum，RP-T-2000-259', url: 'https://id.rijksmuseum.nl/200750058', licence: '公有领域', changed: '只留下左上角这一个人，擦掉了地面和狗。棕色的墨改成了黑色。' } }
}
export const TRAY = ['hang', 'tea', 'king', 'gong', 'fish', 'hunt', 'mus']
export const NEXT = { id: 'keene', name: '打鼓的孩子', src: { artist: '查尔斯·基恩 Charles Samuel Keene', artistYears: '1823–1891', title: '小科尔博 Portrait of Little Corbauld', year: '约 1842–1891', tool: '钢笔和墨水', seen: '原作照片。真的是一笔一笔画的', holder: '克利夫兰艺术博物馆 Cleveland Museum of Art，1924.624', url: 'https://clevelandart.org/art/1924.624', licence: 'CC0', changed: '擦掉了他坐着的鼓。棕色的墨改成了黑色。' } }

// at：没有自己拍照时，小人落在哪里（照片宽高的比例），第三个数是他有多高（照片宽的比例）；max：最多放大几倍铺满；focus：放大时看哪里；loop：帮他圈的时候，圈在哪里（中心、半径）
// shape：杯子的外形，是人手描的（自己拍的照片没有这个，全靠算）
export const PHOTOS = {
  cup: { name: '杯子', noun: '杯子', file: 'img/p-cup.webp', max: 1.3, focus: [0.51, 0.3], loop: [0.505, 0.485, 0.465, 0.3], say: { fish: '鱼在杯子上。他没看见。' }, shape: [[[0.1243,0.375],[0.1236,0.405],[0.1322,0.435],[0.1431,0.4675],[0.1546,0.5],[0.1676,0.5325],[0.1821,0.565],[0.2001,0.599],[0.2218,0.631],[0.2471,0.658],[0.2803,0.682],[0.3324,0.709],[0.3844,0.722],[0.4314,0.725],[0.4783,0.7185],[0.5238,0.7025],[0.5621,0.681],[0.6142,0.6785],[0.6756,0.675],[0.7298,0.671],[0.7803,0.663],[0.8273,0.649],[0.8656,0.628],[0.8858,0.606],[0.8931,0.581],[0.8873,0.555],[0.8685,0.529],[0.8396,0.5075],[0.802,0.4915],[0.7659,0.4815],[0.7225,0.4745],[0.6777,0.4735],[0.6835,0.4525],[0.6922,0.43],[0.6965,0.4],[0.6951,0.37],[0.6828,0.3425],[0.6611,0.319],[0.6301,0.296],[0.5925,0.278],[0.5419,0.26],[0.4733,0.2475],[0.4118,0.2435],[0.3468,0.247],[0.2854,0.2575],[0.2327,0.275],[0.1842,0.3],[0.1481,0.329],[0.1301,0.3575]],[[0.6532,0.525],[0.6792,0.531],[0.7117,0.535],[0.7514,0.546],[0.784,0.562],[0.8129,0.584],[0.8295,0.6],[0.8331,0.611],[0.8223,0.6215],[0.7876,0.63],[0.7442,0.636],[0.672,0.642],[0.6301,0.6385],[0.6069,0.629],[0.6214,0.606],[0.6387,0.5675]]],
    at: { gong: [0.47, 0.516, 0.4], fish: [0.36, 0.51, 0.4], king: [0.42, 0.513, 0.27], tea: [0.55, 0.51, 0.33], hang: [0.79, 0.482, 0.31], mus: [0.5, 0.516, 0.46], hunt: [0.4, 0.513, 0.42], keene: [0.45, 0.513, 0.44] }, src: { title: '一杯英式早餐茶', artist: 'Lisaisanut', year: '2026', tool: '手机', seen: '照片', holder: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Mug_of_English_Breakfast_Tea.jpg', licence: 'CC0', changed: '左右裁掉了一点。' } },
  bowl: { name: '一碗面', noun: '碗', file: 'img/p-bowl.webp', max: 1.04, focus: [0.49, 0.5], loop: [0.49, 0.52, 0.49, 0.27], say: { fish: '他想钓一根面。', tea: '他说，只喝一口汤。' },
    at: { gong: [0.5, 0.738, 0.36], fish: [0.36, 0.732, 0.4], king: [0.4, 0.735, 0.25], tea: [0.62, 0.73, 0.32], hang: [0.72, 0.29, 0.3], mus: [0.52, 0.738, 0.42], hunt: [0.4, 0.735, 0.38], keene: [0.45, 0.735, 0.4] }, src: { title: '一碗豆皮乌冬面 Kitsune Udon', artist: 'LingLass', year: '2023', tool: '手机', seen: '照片', holder: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Bowl_of_Kitsune_Udon.jpg', licence: 'CC0', changed: '只缩小了。' } },
  book: { name: '一叠书', noun: '书', file: 'img/p-book.webp', max: 1.14, focus: [0.5, 0.5], loop: [0.51, 0.52, 0.485, 0.47], say: { fish: '他在等鱼。这里没有水。' },
    at: { gong: [0.56, 0.162, 0.32], fish: [0.5, 0.155, 0.34], king: [0.5, 0.155, 0.2], tea: [0.55, 0.16, 0.26], hang: [0.8, 0.215, 0.3], mus: [0.6, 0.17, 0.4], hunt: [0.45, 0.15, 0.36], keene: [0.5, 0.152, 0.36] }, src: { title: '四本旧书 Alte Bücher', artist: 'Ch. Maderthoner', year: '2015', tool: '照相机', seen: '照片', holder: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Old_Books_06.JPG', licence: 'CC0', changed: '只缩小了。' } }
}

const HALL = { artist: '詹姆斯·霍尔 James Hall', artistYears: '1869–1917', year: '1913', tool: '钢笔和墨水（做成印版再印）', seen: '书里的印刷，不是原稿', holder: '波士顿公共图书馆藏书，Internet Archive 扫描', licence: '公有领域' }
export const RESCUE = [
  { img: 'img/h-dark.webp', text: '把它背后涂黑。', src: { ...HALL, title: '同一只壶，换一种黑', book: '《钢笔与墨水》With Pen and Ink，图版 4', url: 'https://archive.org/details/withpenink00hall/page/n23/mode/1up', changed: '从一整页里剪下一格，去掉了纸的黄色。' } },
  { img: 'img/h-broken.webp', text: '边断了就断了。', src: { ...HALL, title: '一只壶，左边的线是断的', book: '《钢笔与墨水》With Pen and Ink，图版 13', url: 'https://archive.org/details/withpenink00hall/page/n48/mode/1up', changed: '从一整页里剪下一只壶，去掉了纸的黄色。' } },
  { img: 'img/h-tilt.webp', text: '让他坐到歪的那里。', src: { ...LEAR, title: '秘鲁的老人 There was an Old Man of Peru', year: '1846–1861 年间初版', book: NON, url: 'https://archive.org/details/nonsensebooks00lear2/page/n88/mode/1up', changed: '去掉了纸的黄色和字。' } }
]

/* ---- 从线上来的时候才用 ---- */
export const DRUM = { ...NEXT, min: 10 }
// 他落到杯子上以后说的话（和那条线上说的一样）
export const SAID = { mus: '他拉得入神，忘了找座位。', keene: '他的鼓不见了，人还坐着。', hang: '他日夜不停地拉，没人应门。', hunt: '他打猎打累了，坐一下。' }
// 换一样再画：动笔时先说的那句
export const TWICE = { 'fish.2': '一盏灯，先画影子。', 'tea.2': '杯子空了，画到杯底。', 'king.2': '看着杯子，只画最黑的那块。', 'gong.2': '先画前面那个，再画后面的。', 'mus.2': '把杯子转过去，画背面。', 'hunt.2': '杯子空了，画到杯底。', 'keene.2': '影子有多长，就画多长。',
  // 不拍照的那一步（direct）：四位，四种真的看法
  'king.d': '只看杯子，笔慢慢走，先别看纸。', 'fish.d': '先看杯口有多扁，再下笔。', 'hunt.d': '看哪一边最黑，就从那一边画起。', 'hang.d': '看把手中间空的那块，照着它画。' }
// 「只画杯子就行」这一句，和题目对不上的几位
export const JUST = { 'gong.2': '画这两样就行。', 'king.2': '画完那块就行。', 'fish.2': '画杯子和影子就行。', 'keene.2': '画杯子和影子就行。' }
