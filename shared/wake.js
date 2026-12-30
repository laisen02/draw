// 画画时屏幕不熄。拿不到就安静地算了（低电量、旧系统、被外框挡住）。
let lock = null, want = false
async function ask() { try { if (want && !lock && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null }) } } catch { lock = null } }
export function keepAwake(on = true) { want = on; if (on) ask(); else { lock?.release?.().catch(() => {}); lock = null } }
document.addEventListener('visibilitychange', ask)
export const awake = () => !!lock
