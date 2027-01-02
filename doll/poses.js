// 姿势：每根骨头转多少（弧度）；wind：头发往哪边飘（小人自己的左右、上下、前后，米）。左右是小人自己的左右；脸朝前（+Z），.doll 文件都已经转成同一个方向
const TH = [.5, 0, .6, 0, .6]
const down = { leftUpperArm: [0, 0, -1.25], rightUpperArm: [0, 0, 1.25] }
// 拳头：四根手指收起来，大拇指横在外面（k 小的时候只是松松地弯着，大拇指不动）
const fist = (s, k = 1, d = s === 'left' ? 1 : -1) => Object.assign(k > .8 ? { [s + 'ThumbMetacarpal']: [0, d * TH[0], TH[1]], [s + 'ThumbProximal']: [0, d * TH[2], TH[3]], [s + 'ThumbIntermediate']: [0, d * TH[4], 0], [s + 'ThumbDistal']: [0, d * TH[4], 0] } : {}, Object.fromEntries(['Index', 'Middle', 'Ring', 'Little'].flatMap(f => ['Proximal', 'Intermediate', 'Distal'].map(b => [s + f + b, [0, 0, (s === 'left' ? -1 : 1) * 1.15 * k]]))))
export const POSES = {
  stand: { ...down, leftLowerArm: [0, -.15, -.08], rightLowerArm: [0, .15, .08], ...fist('left', .25), ...fist('right', .25) },
  wave: { ...down, rightUpperArm: [0, 0, .62], rightLowerArm: [0, .25, -2.2], rightHand: [0, 0, -.1], head: [0, .05, .16], neck: [0, 0, .05], spine: [0, 0, -.05], leftUpperArm: [0, 0, -1.2], leftLowerArm: [0, -.3, -.1], hips: [0, 0, .04], leftUpperLeg: [0, 0, -.06], rightUpperLeg: [0, 0, .02], ...fist('left', .3) },
  run: { wind: [0, .18, -.45], 'hips+': [0, .06, 0], hips: [.18, 0, 0], spine: [.24, .12, 0], chest: [.05, .16, 0], head: [-.30, -.2, 0], leftUpperArm: [.9, 0, -1.2], leftLowerArm: [0, -1.65, 0], rightUpperArm: [-.8, 0, 1.2], rightLowerArm: [0, 1.75, 0], leftUpperLeg: [-1.15, 0, 0], leftLowerLeg: [1.25, 0, 0], leftFoot: [.1, 0, 0], rightUpperLeg: [.5, 0, 0], rightLowerLeg: [1.15, 0, 0], rightFoot: [.5, 0, 0], ...fist('left'), ...fist('right') },
  sit: { 'hips+': [0, -.40, 0], hips: [-.06, 0, 0], spine: [.1, 0, 0], leftUpperLeg: [-1.42, .1, -.04], rightUpperLeg: [-1.42, -.1, .04], leftLowerLeg: [1.45, 0, 0], rightLowerLeg: [1.45, 0, 0], leftUpperArm: [-.1, 0, -1.28], rightUpperArm: [-.1, 0, 1.28], leftLowerArm: [-.1, -.8, .1], rightLowerArm: [-.1, .8, -.1], leftHand: [0, .1, .35], rightHand: [0, -.1, -.35], head: [.1, .12, .06], ...fist('left', .2), ...fist('right', .2) },
  jump: { 'hips+': [0, .25, 0], hips: [-.05, 0, 0], spine: [-.1, 0, 0], chest: [-.08, 0, 0], head: [-.12, 0, .08], leftUpperArm: [0, 0, .75], leftLowerArm: [0, -.2, .35], rightUpperArm: [0, 0, -.75], rightLowerArm: [0, .2, -.35], leftUpperLeg: [-.95, .1, -.12], leftLowerLeg: [1.5, 0, 0], rightUpperLeg: [.12, 0, .12], rightLowerLeg: [.75, 0, 0], leftFoot: [.4, 0, 0], rightFoot: [.55, 0, 0], ...fist('left', .15), ...fist('right', .15) }
}
// 心情：d.face(FACES.很生气)。眉毛、眼睛、嘴可以分开拼；推过 1 会更夸张（生气到 1.5 都好看；笑、吓一跳超过 1.1 嘴会顶破下巴）
export const FACES = {
  平常: {}, 微笑: { 'mouth.fun': 1, 'brow.joy': .6 }, 笑: { happy: 1 }, 眯眼笑: { 'eye.joy': 1, 'mouth.fun': 1, 'brow.joy': .5 }, 得意: { 'brow.angry': .8, 'eye.fun': .8, 'mouth.fun': 1 }, 生气: { angry: 1 }, 很生气: { angry: 1.5, 'mouth.surprised': .5 }, 不服气: { 'brow.angry': 1, 'eye.angry': .5, 'mouth.sorrow': 1 }, 难过: { sad: 1 }, 叹气: { 'brow.sorrow': 1.3, blink: 1, 'mouth.sorrow': 1 }, 吓一跳: { surprised: 1 }, 发呆: { 'brow.surprised': .8, 'eye.fun': .5, oh: .4 }, 闭眼: { blink: 1 }, 说话: { aa: .8 }
}
export { down }
// 左右换过来：往另一边跑的时候用另一脚。这样两边都看得到两只手臂，跟照镜子一样（2027-01-02）
export const flip = P => Object.fromEntries(Object.entries(P).map(([k, v]) => [k.replace(/^left|^right/, s => s === 'left' ? 'right' : 'left'), k === 'wind' ? v : k === 'hips+' ? [-v[0], v[1], v[2]] : Array.isArray(v) ? [v[0], -v[1], -v[2]] : v]))
