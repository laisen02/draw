// 什么时候画什么。t：主人自己会说的话；tag：站在线上那位头上写的；g：分在哪一堆；what：画什么；how：多久；lead：第一次先请谁
export const STATES = [
  { id: 'tired', g: '累了，或者心里有事', t: '只剩一点力气', tag: '只剩一点力气的时候', what: '那条线上站一只小的。', how: '几分钟', lead: 'line/mouse' },
  { id: 'hand', g: '累了，或者心里有事', t: '脑子累了，手还想动', tag: '不想动脑的时候', what: '来回涂，涂到黑。', how: '随时能停', lead: 'piece/sheep' },
  { id: 'angry', g: '累了，或者心里有事', t: '心里有火', tag: '心里有火的时候', what: '先用力乱涂一团，再看是谁躲在里面。', how: '几分钟', lead: 'paper/scribble' },
  { id: 'past', g: '累了，或者心里有事', t: '睡不着，想起以前', tag: '想起以前的时候', what: '从小时候的家门口走进去。', how: '走到哪里都能停', lead: 'paper/walk' },

  { id: 'blank', g: '想画', t: '不知道画什么', tag: '不知道画什么的时候', what: '线已经开了头，你接下去。', how: '几分钟', lead: 'missing/thread' },
  { id: 'nice', g: '想画', t: '想画得好看，又怕画坏', tag: '想画得好看的时候', what: '跟着老画里的笔画走。', how: '十几分钟', lead: 'piece/trees' },
  { id: 'half', g: '想画', t: '不敢从头开始', tag: '不敢从头开始的时候', what: '他来了一半，你画另一半。', how: '十分钟上下', lead: 'half/owl' },
  { id: 'cannot', g: '想画', t: '觉得自己不会画', tag: '觉得自己不会画的时候', what: '会写“人”，就能画满一个广场。', how: '十分钟上下', lead: 'paper/people' },
  { id: 'play', g: '想画', t: '手痒，想捣乱', tag: '想捣乱的时候', what: '帽子里有动静，画谁跳出来。', how: '几分钟', lead: 'missing/hat' },

  { id: 'here', g: '有东西，有时间', t: '眼前正好有样东西', tag: '眼前有东西的时候', what: '画它。有人想坐上去。', how: '十几分钟', lead: 'cup/fish' },
  { id: 'wait', g: '有东西，有时间', t: '在外面，等人等车', tag: '在外面等的时候', what: '画眼前会动的，他一动你就换。', how: '等到人来', lead: 'paper/moving' },
  { id: 'long', g: '有东西，有时间', t: '有一整个下午', tag: '有空的时候', what: '慢慢画一块大的，画到哪里都算。', how: '可以画很久', lead: 'piece/boat' },

  { id: 'look', g: '不想画', t: '今天只想看看', tag: '只想看看的时候', what: '走进一幅大画里，随便走走。', how: '不用拿笔' },
]
// 大概多久。都是估计，所以前面总说「大概」
export const about = m => !m ? '' : m <= 6 ? '几分钟' : m <= 13 ? '十来分钟' : m <= 20 ? '十几分钟' : m <= 27 ? '二十多分钟' : '半小时'
export const stateOf = id => STATES.find(s => s.id === id)
