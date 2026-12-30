// “画歪了”的三个小例子。黑的是老画，蓝的是我们加的示意
const owl = (x, y, l, r, k = 1) => `<svg x="${x}" y="${y}" width="${(r - l) * k}" height="${753 * k}" viewBox="${l} 0 ${r - l} 753"><image href="img/owl.webp" width="556" height="753"/></svg>`
const svg = (inner, label) => `<svg viewBox="-24 -70 640 900" role="img" aria-label="${label}">${inner}</svg>`
const bad = owl(0, 0, 0, 283) + owl(283, 62, 283, 556)                                // 右边矮了一截
const p = d => `<path d="${d}"/>`
const stitch = [70, 190, 318, 436, 566, 690].map((y, i) => p(`M${252 + i % 2 * 6} ${y + 8} C270 ${y + 2} 296 ${y - 6} ${318 - i % 2 * 7} ${y - 10}`)).join('') + p('M284 34 C280 220 288 480 283 744')
const hat = '<path class="w" d="M96 74 L470 98 L436 -58 L150 -64Z"/>' + p('M30 84 C180 64 390 72 548 116 C560 132 540 138 520 134 C370 108 190 104 40 116 C18 112 18 92 30 84') + p('M128 74 C134 26 138 -20 146 -58 C240 -66 340 -62 438 -50 C444 0 450 44 460 92') + p('M134 34 C240 24 350 32 454 52')
let sd = 5; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280
const planks = [330, 398, 470].map(x => p(`M${x} 8 C${x + 6} 260 ${x - 5} 520 ${x + 2} 792`)).join(''), grain = Array.from({ length: 26 }, () => { const x = 300 + rnd() * 238, y = 30 + rnd() * 640, l = 30 + rnd() * 90; return p(`M${x} ${y} C${x + 4} ${y + l * .3} ${x - 4} ${y + l * .6} ${x + 1} ${y + l}`) }).join('')
const door = '<path class="w" d="M283 2 L556 -4 L560 798 L281 800Z"/>' + p('M283 2 C370 -2 470 0 556 -4 C562 260 554 540 560 798 C470 802 370 796 281 800 C288 540 278 270 283 2') + planks + '<g class="t">' + grain + '</g>' + '<circle cx="312" cy="420" r="13"/>'
export const FIXES = [
  { say: '接不上，就缝几针。', a: svg(bad, '右边矮了一截的猫头鹰'), b: svg(bad + stitch, '同一只，中间缝了几针') },
  { say: '一高一低，就戴顶帽子。', a: svg(bad, '右边矮了一截的猫头鹰'), b: svg(bad + hat, '同一只，戴了一顶帽子') },
  { say: '那半不想要了，画成一扇门。', a: svg(bad, '右边矮了一截的猫头鹰'), b: svg(bad + door, '同一只，另外半边躲在门后面') },
]
