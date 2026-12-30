// 每张图：哪里来的、我们改过什么、怎么摆。坐标都是原书扫描页上的像素。
const ROB = { artist: 'W. 希思·罗宾逊（W. Heath Robinson）', artistYears: '1872–1944', year: '1912', tool: '钢笔和墨水', seen: '书里的印刷。原稿没有见到。', holder: '纽约公共图书馆藏本，Internet Archive 扫描', licence: '公有领域（作者去世已满 70 年）' }
const LEAR = { artist: '爱德华·利尔（Edward Lear）', artistYears: '1812–1888', tool: '钢笔和墨水', seen: '书里的印刷。原稿没有见到。', holder: '纽约公共图书馆藏本，Internet Archive 扫描', licence: '公有领域（作者去世已满 70 年）' }
const bill = n => 'https://archive.org/details/billminder00robi/page/n' + n + '/mode/1up'
const lear = n => 'https://archive.org/details/nonsensebooks00lear2/page/n' + n + '/mode/1up'
const L = (src, x, y, w, h) => ({ src: 'img/' + src + '.webp', x, y, w, h })

// exit：画从屏幕哪一边出去；ex, ey：出去的那一点；focus：手机上一定要看到的范围
// land：主人的画落在哪里。join = lead（线头接线头）| foot（脚踩在地上）
export const SCENES = [
  { id: 'thread', exit: 'right', ex: 1776, ey: 2490, focus: [150, 535, 1776, 3068],
    art: [L('thread', 140, 530, 1636, 2540)], was: [L('thread-was', 1776, 1850, 324, 1110)], orig: L('o-thread', 90, 500, 2120, 2630),
    reveal: [1150, 2290, 1780, 2680], tip: [1690, 2430, 1776, 2620], run: [1120, 2290, 1776, 2680], show: 790, clear: 'tr',
    land: { join: 'lead', x: 1776, y: 2490, w: 1500, h: 1050, narrow: 860 },
    open: ['他牵着|一根线。', '另一头，在你的纸上。'], draw: ['从屏幕边，接着画这根线。', '另一头是什么，你说了算。'], after: '原来是它。', wasLabel: '按住，看原来是谁', refs: ['keisai-dog', 'caldecott', 'kley'], refTitle: '别人的线头上，可以是这些。',
    source: { ...ROB, title: '《看孩子的比尔》插图：体面的绅士和小童子军', url: bill(140), changed: '擦掉了线那头的小童子军和他的长棍，也去掉了标题、边框和发黄的纸。' } },

  { id: 'hat', exit: 'top', ex: 1278, ey: 1288, focus: [1030, 1288, 1530, 1975],
    art: [L('hat', 1015, 1276, 530, 709)], front: [L('hat-front', 1015, 1276, 530, 709)], body: L('hat-body', 1015, 1276, 530, 709), was: [L('hat-was', 1050, 1040, 370, 290)], orig: L('o-hat', 960, 1000, 640, 1030),
    tip: [1090, 1286, 1420, 1330], size: 0.76,
    land: { join: 'foot', x: 1262, y: 1352, w: 330, h: 430 },
    open: ['帽子里有动静。', '谁从帽子里出来？'], draw: ['从帽口往上画。', '是谁，你说了算。'], after: '难怪帽子有点重。', wasLabel: '按住，看原来是谁', refs: ['keisai-back', 'hokusai', 'hare'], refTitle: '帽子里常见的，是这一位。',
    source: { ...ROB, title: '《看孩子的比尔》插图：帽子', url: bill(319), changed: '擦掉了帽子里的孩子。帽口后沿有一小段被他挡住，是我们照原来的线补的。' } },

  { id: 'bow', exit: 'left', ex: 861, ey: 738, focus: [861, 485, 1826, 1445],
    art: [L('bow', 861, 470, 1149, 980)], rest: [L('bow-rest', 180, 560, 681, 200)], was: [L('bow-was', 180, 520, 681, 910)], swap: true, wasAt: [400, 520, 461, 910], veil: L('bow-veil', 850, 555, 115, 209), orig: L('o-bow', 150, 320, 1900, 1270),
    tip: [861, 725, 960, 745], show: 400,
    land: { join: 'foot', x: 590, y: 1418, w: 560, h: 720, slack: 130 },
    open: ['他在鞠躬。', '对面是谁，在你的纸上。'], draw: ['在屏幕边，画那一位。', '能让他鞠躬的，会是谁？'], after: '看来它很有地位。', wasLabel: '按住，看原来是谁', refs: ['keisai-dog', 'keisai-elephant', 'caldecott'], refTitle: '这几位，都受得起。',
    source: { ...ROB, title: '《看孩子的比尔》插图：对着邮筒鞠躬', url: bill(146), changed: '擦掉了一个邮筒，把它挡住的草丛照原来的画补上，去掉了边框。平常看到的是左右翻过来的。' } },

  { id: 'rope', exit: 'top', ex: 1264, ey: 526, focus: [345, 526, 1640, 2035],
    art: [L('rope', 340, 524, 1305, 1516)], orig: L('o-rope', 300, 440, 1420, 1640), tip: [1225, 524, 1300, 580], run: [1215, 524, 1310, 760],
    land: { join: 'lead', x: 1264, y: 526, w: 1100, h: 900 },
    open: ['他抓着一根绳子。', '绳子上面，拴着什么？'], draw: ['从屏幕边，接着画绳子。', '拴着什么，你说了算。'], after: '他日夜不停地拉，就为了它。', refs: ['keisai-dog', 'keisai-elephant', 'kley'], refTitle: '拴得住的，和拴不住的。',
    source: { ...LEAR, year: '1888 年版《胡话书》', title: '拉铃绳的老人', url: lear(84), changed: '只去掉了发黄的纸。绳子上面原来就是空的：诗里说，他日夜不停地拉铃，头发都白了，没人来应门。' } },

  { id: 'hold', exit: 'right', ex: 3440, ey: 1520, focus: [620, 420, 3440, 3670],
    art: [L('hold', 610, 410, 2830, 3270)], front: [L('hold-front', 610, 410, 2830, 3270)], body: L('hold-body', 610, 410, 2830, 3270), orig: L('o-hold', 380, 300, 3220, 3560), tip: [2900, 1330, 3440, 1800], show: 1240,
    land: { join: 'foot', x: 3085, y: 1560, w: 1150, h: 1250 },
    open: ['他把帽子伸过来了。', '帽子空着，放点什么。'], draw: ['就画在帽子旁边。', '给他什么，你说了算。'], after: '他说，这个就够了。', refs: ['keisai-dog', 'keisai-back', 'hare'], refTitle: '放得下的，大概是这些。',
    source: { title: '伸出帽子的人', artist: '可能是扬·莱肯（Jan Luyken）', artistYears: '1649–1712', year: '1660–1712 之间', tool: '蘸水的笔，棕色墨水（馆方只写了“笔”）', seen: '真迹的照片。原画只有 12.6 × 10.6 厘米。', holder: '荷兰国立博物馆（RP-T-00-737）', url: 'https://id.rijksmuseum.nl/200142133', licence: '公有领域', changed: '去掉了纸、边框和斑点，墨色调黑了。帽子里原来就是空的。' } },

  { id: 'talk', exit: 'left', ex: 1080, ey: 1482, focus: [1080, 540, 1885, 1660],
    art: [L('talk', 1080, 530, 980, 1140)], rest: [L('talk-rest', -520, 1400, 1600, 105)], wing: [L('talk-wing', 1991, 1400, 1100, 105)], was: [L('talk-was', -520, 720, 1600, 920)], swap: true, wasAt: [395, 720, 690, 900], veil: L('talk-veil', 1066, 1398, 134, 109), orig: L('o-talk', 190, 330, 1920, 1410), tip: [1080, 1425, 1160, 1490], show: 420,
    land: { join: 'foot', x: 720, y: 1600, w: 560, h: 720, slack: 130 },
    open: ['他在跟谁商量？', '那一位，在你的纸上。'], draw: ['就画在他手指前面。', '谁肯听他说这么多？'], after: '它还没答应。', wasLabel: '按住，看原来是谁', refs: ['keisai-dog', 'keisai-elephant', 'hare'], refTitle: '听人说话的，有这几位。',
    source: { ...ROB, title: '《看孩子的比尔》插图：我替自己求情', url: bill(232), changed: '擦掉了一只看书的龙虾和它坐的石头，把后面的海平线照原来的画补上，还往两边接长了，去掉了边框。' } },

  { id: 'tree', exit: 'top', ex: 1030, ey: 1112, focus: [610, 1112, 1455, 2155],
    art: [L('tree', 600, 1110, 860, 1050)], was: [L('tree-was', 100, 590, 1920, 521)], orig: L('o-tree', 60, 540, 2000, 1660), tip: [980, 1110, 1080, 1260], size: 0.9,
    land: { join: 'lead', x: 1030, y: 1114, w: 1150, h: 950 },
    open: ['这棵树该结果了。', '上面长的，是什么？'], draw: ['从屏幕边，接着画树干。', '不像果子也行。'], after: '今年长得不错。', wasLabel: '按住，看原来长什么', refs: ['clocks', 'shoes', 'tub'], refTitle: '画这棵树的人，还种过这些。',
    source: { ...LEAR, year: '1888 年版《胡话书》', title: '《胡话植物学》：馅饼树', url: lear(266), changed: '擦掉了树顶那一大盘馅饼，去掉了发黄的纸。' } },

  { id: 'bend', exit: 'left', ex: 790, ey: 1540, focus: [790, 465, 1775, 1700], under: true,
    art: [L('bend', 790, 450, 1206, 1320)], rest: [L('bend-rest', 150, 1330, 640, 440)], was: [L('bend-was', 590, 830, 190, 420)], orig: L('o-bend', 110, 330, 1950, 1620), tip: [790, 1400, 900, 1700], show: 560,
    land: { join: 'foot', x: 560, y: 1545, w: 420, h: 520, slack: 110 },
    open: ['他这么认真，在看谁？', '他看的那位，好像不大。'], draw: ['画在他眼前。', '小小的，藏在草里。'], after: '它先眨了眼。', wasLabel: '按住，看原来是谁', refs: ['keisai-back', 'hokusai', 'caldecott'], refTitle: '草丛里，常有这几位。',
    source: { ...ROB, title: '《看孩子的比尔》插图：连麻雀都瘦了', url: bill(134), changed: '擦掉了一只掉眼泪的麻雀，去掉了边框。' } },
]

// “明天”：同一个蓝色小东西，跑到别的老画里
export const TOMORROW = [
  { id: 't-calm', art: [L('t-calm', 630, 240, 1570, 1235)], focus: [960, 240, 1800, 1475], land: { x: 1360, y: 274, w: 420, h: 430 }, say: '他还不知道。', orig: L('o-t-calm', 560, 180, 1740, 1340),
    source: { ...ROB, title: '《看孩子的比尔》插图：体面的绅士', url: bill(141), changed: '只去掉了发黄的纸。帽子上本来没有人。' } },
  { id: 't-moon', art: [L('t-moon', 480, 480, 1240, 1710)], was: [L('t-moon-was', 80, 520, 260, 270)], focus: [60, 440, 1720, 2190], land: { x: 270, y: 640, w: 400, h: 400, mid: true }, say: '有人在天上发现了它。', orig: L('o-t-moon', 40, 440, 1720, 1790),
    source: { ...LEAR, year: '1888 年版《胡话书》', title: '坐气球看月亮的老人', url: lear(82), changed: '擦掉了一弯月亮，去掉了发黄的纸。' } },
  { id: 't-log', art: [L('t-log', 130, 330, 1880, 885)], focus: [300, 330, 1800, 1215], land: { x: 540, y: 896, w: 380, h: 350 }, say: '有人在跟它讲道理。', orig: L('o-t-log', 80, 280, 1980, 980),
    source: { ...ROB, title: '《看孩子的比尔》插图：又有了往日的气派', url: bill(114), changed: '擦掉了一只站在木头上的鸟，木头被它脚踩住的一小段是补的。' } },
  { id: 't-nest', art: [L('t-nest', 195, 318, 1855, 832)], focus: [420, 318, 1800, 1150], land: { x: 770, y: 1052, w: 330, h: 360 }, say: '它说，是它先来的。', orig: L('o-t-nest', 140, 270, 1960, 930),
    source: { ...ROB, title: '《看孩子的比尔》插图：刚好够得到鸟蛋', url: bill(106), changed: '只去掉了发黄的纸。' } },
]

const MET = { artist: '锹形蕙斋（Kuwagata Keisai）', artistYears: '1764–1824', year: '1797', title: '《鸟兽略画式》', tool: '毛笔；书是木刻印的', seen: '木刻书页的照片。', holder: '大都会艺术博物馆（JIB55）', url: 'https://www.metmuseum.org/art/collection/search/57655', licence: 'CC0，随便用', changed: '去掉了纸和淡淡的颜色，只留黑线。书页上很小，放大时把线的边修平滑了。' }
// 想看看别人画的
export const REFS = {
  lautrec: { src: 'img/r-lautrec.webp', w: 1100, h: 639, say: '十几笔。', orig: L('o-r-lautrec', 0, 0, 3750, 1360), source: { title: '两只狗', artist: '图卢兹-洛特雷克（Henri de Toulouse-Lautrec）', artistYears: '1864–1901', year: '年份不详', tool: '钢笔，棕色墨水', seen: '真迹的照片。', holder: '大都会艺术博物馆', url: 'https://www.metmuseum.org/art/collection/search/334355', licence: 'CC0，随便用', changed: '只取了大的那只狗，去掉了纸，墨色调黑了。' } },
  caldecott: { src: 'img/r-caldecott.webp', w: 901, h: 1100, say: '全是短短的毛。', orig: L('o-r-caldecott', 0, 0, 1300, 1440), source: { title: '站起来跳舞的狗', artist: '伦道夫·凯迪克（Randolph Caldecott）', artistYears: '1846–1886', year: '1886 年的书', tool: '钢笔和墨水', seen: '书里的印刷。原稿没有见到。', holder: '加州大学图书馆藏本，Internet Archive 扫描', url: 'https://archive.org/details/randolphcaldecot00blacrich/page/n148/mode/1up', licence: '公有领域（作者去世已满 70 年）', changed: '去掉了发黄的纸和旁边的字。' } },
  kley: { src: 'img/r-kley.webp', w: 2400, h: 1072, say: '这个要画很久。', orig: L('o-r-kley', 0, 0, 1406, 642), source: { title: '大象蜗牛', artist: '海因里希·克莱（Heinrich Kley）', artistYears: '1863–1945', year: '1909', tool: '钢笔和墨水', seen: '书里的印刷。原稿没有见到。', holder: '《速写本》第一册，维基共享资源', url: 'https://commons.wikimedia.org/wiki/File:Skizzenbuch_I_1909_pg._08c.jpg', licence: '公有领域（作者去世已满 70 年）', changed: '只去掉了纸色。扫描不大，放大时把线的边修平滑了。' } },
  'keisai-back': { src: 'img/r-keisai-back.webp', w: 782, h: 1200, say: '五六笔，还是背影。', orig: L('o-r-keisai-back', 0, 0, 850, 550), source: { ...MET, title: '《鸟兽略画式》：兔子的背影' } },
  'keisai-elephant': { src: 'img/r-keisai-elephant.webp', w: 1036, h: 1500, say: '一个大圆，套几个小圆。', orig: L('o-r-keisai-elephant', 0, 0, 860, 1120), source: { ...MET, title: '《鸟兽略画式》：正面的象' } },
  'keisai-dog': { src: 'img/r-keisai-dog.webp', w: 1178, h: 718, say: '它睡着了，三四笔。', orig: L('o-r-keisai-dog', 0, 0, 840, 540), source: { ...MET, title: '《鸟兽略画式》：睡着的狗' } },
  hokusai: { src: 'img/r-hokusai.webp', w: 1008, h: 676, say: '两只长耳朵，一圈短毛。', orig: L('o-r-hokusai', 0, 0, 2600, 1850), source: { title: '《略画早指南》：跳过浪花的兔子', artist: '葛饰北斋（Katsushika Hokusai）', artistYears: '1760–1849', year: '1812', tool: '毛笔；书是木刻印的', seen: '木刻书页的照片。', holder: '宾夕法尼亚大学图书馆', url: 'https://colenda.library.upenn.edu/catalog/81431-p3j38kt38', licence: '公有领域', changed: '只取了兔子，去掉了纸、浪和字。' } },
  hare: { src: 'img/r-hare.webp', w: 1300, h: 666, say: '身上的线，顺着毛走。', orig: L('o-r-hare', 0, 0, 2900, 2000), source: { title: '野兔', artist: '约翰内斯·塔文拉特（Johannes Tavenraat）', artistYears: '1809–1881', year: '1840–1880 之间', tool: '钢笔和墨水', seen: '真迹的照片。', holder: '荷兰国立博物馆（RP-T-2000-600）', url: 'https://id.rijksmuseum.nl/200752449', licence: '公有领域', changed: '去掉了纸和地面，墨色调黑了。' } },
  clocks: { src: 'img/r-clocks.webp', w: 457, h: 1200, say: '几个圆，一根草。', orig: L('o-r-clocks', 0, 0, 1500, 2750), source: { ...LEAR, year: '1888 年版《胡话书》', title: '《胡话植物学》：时钟穗', url: lear(269), changed: '只去掉了发黄的纸。' } },
  shoes: { src: 'img/r-shoes.webp', w: 925, h: 1200, say: '长鞋子的枝。', orig: L('o-r-shoes', 0, 0, 2050, 2650), source: { ...LEAR, year: '1888 年版《胡话书》', title: '《胡话植物学》：鞋子枝', url: lear(267), changed: '只去掉了发黄的纸。' } },
  tub: { src: 'img/r-tub.webp', w: 1017, h: 1200, say: '一只木桶，画得很密。', orig: L('o-r-tub', 0, 0, 1990, 2320), source: { ...LEAR, year: '1888 年版《胡话书》', title: '《胡话植物学》：木桶花', url: lear(270), changed: '只去掉了发黄的纸。' } },
}
