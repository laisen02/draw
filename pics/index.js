// 图墙：把每一套合成一份。哪一套坏了、还没做好，别的照样开。加一套就在这里加一个名字
const SETS = ['lutz', 'japan', 'funny', 'psf', 'plant', 'odd', 'real', 'komon', 'old', 'manga', 'toon', 'comic', 'now', 'east', 'book', 'swirl', 'duo', 'manga2', 'more', 'moon', 'bot', 'card', 'manga3', 'manga4', 'manga5', 'manga6'], here = new URL('./', import.meta.url).href
if (new Date() >= new Date(2027, 0, 1)) SETS.push('jan')          // 作者 1976 年去世，满五十年，2027 年 1 月 1 日起才能放：小熊维尼的钢笔画、卡尔德的动物
const got = await Promise.allSettled(SETS.map(s => s === 'jan' ? Promise.race([import('./jan.js'), new Promise((_, no) => setTimeout(no, 1500, new Error('jan')))]) : import('./' + s + '.js')))
// 同一个人只有一种叫法：「画的人」那一页才不会变成两个。原来写得详细的（哪年生、在哪本书）留在 full，点开出处看得到
const SAME = { 'ユニティちゃん（官方立绘）': 'Unity 酱', 'ユニティちゃん（官方动画素材）': 'Unity 酱', 'ユニティちゃん（官方图片）': 'Unity 酱', 'らぐほのえりか（プロ生ちゃん 官方插画）': 'らぐほのえりか', '佐伯イチ（プロ生ちゃん 官方插画）': '佐伯イチ', 'Ixy（プロ生ちゃん 官方插画）': 'Ixy', '伦道夫·凯迪克': '凯迪克', '东北俊子（官方 Q 版小人）': '东北俊子', '东北俊子计划的角色（官方大图）': '东北俊子', '画的人不知道是谁（传说是鸟羽僧正，没有证据）': '《鸟兽戏画》的画工', '胡文焕编的《山海经图》，画工没留名字': '《山海经图》的画工', '方于鲁编（明朝），画稿出自丁云鹏等人': '《方氏墨谱》的画工', 'Adan（日本维基百科的编辑）': 'Adan' }
const nameOf = w => !w ? '' : SAME[w] || (/^《芥子园/.test(w) ? '《芥子园画传》' : w.split('；')[0].replace(/，没留名字$/, '').replace(/（[^）]*\d{4}[^）]*）$|（清朝[^）]*）$/, '').replace(/^([^《》，]+)《[^》]*》$/, '$1'))
export const PICS = [], SRC = {}, BOOKS = []
got.forEach((r, i) => {
  if (r.status !== 'fulfilled') return; const s = SETS[i], { src, pics } = r.value
  for (const k in src) { SRC[s + '/' + k] = { ...src[k], who: nameOf(src[k].who), full: src[k].who, key: s + '/' + k }; BOOKS.push(SRC[s + '/' + k]) }
  for (const p of pics) PICS.push({ d: 1, m: 6, say: '', f: [], t: [], ...p, set: s, key: s + '/' + p.id, src: s + '/' + p.src })
})
const by = new Map(PICS.map(p => [p.key, p]))
export const picOf = key => by.get(key) || mine.get(key) || null
// 主人自己的照片变成的图：开机时从画本里读进来，放在这里，和墙上的图一样用。url 是只在这一页有效的地址
export const mine = new Map()
// 图的地址。kind：'' 整张 / t 小图 / f 几笔 / b 剪影 / s 第几步 / x 加影子 / h 放大看的大图。后面的 v 是这张图的版本，图换了它才变
export const at = (p, kind = '', n = 0) => p.mine ? p.url[kind] || '' : here + p.set + '/' + (kind && kind + '/') + p.id + (kind === 's' ? '.' + n : '') + '.webp' + (p.v ? '?' + p.v : '')
// 落款：作者规定「每一张旁边都要写」的，来源里写着 sign（作品名和作者名，原文，一个字都不改）。凡是出现这张图的地方都带着它
export const signOf = (...L) => [...new Set(L.filter(Boolean).map(p => SRC[p.src]?.sign).filter(Boolean))].join('　')
export const SUBJ = ['动物', '鸟', '鱼虫', '人', '脸', '植物', '吃的', '东西', '房子', '风景', '车船', '怪物', '花纹']
export const FEEL = { 几笔: '几笔就好', 圆: '圆圆的', 整齐: '干干净净', 快: '画得很快', 密: '密密的', 黑: '有大块黑', 好笑: '好笑', 安静: '安静', 怪: '怪怪的', 花: '像花边' }
