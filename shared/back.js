// 手机的「后退」：盖在上面的东西（一页、一张纸、选照片那一屏）先收起来，不离开这里。
// const off = over(收起来的做法)。按了后退，就叫那个做法；自己收起来的，叫一声 off()
// 每盖一层，历史里就多一格，格子里写着这是第几层。S 里有几层，历史里就该有几格：不一样，就补上，或者退掉
const S = []; let up = false, ours = false, soon = false, safe = 0          // up：开完机没有。 ours：正在退的那几格，是我们自己退的，不是主人按的
export const depth = () => history.state?.ddx || 0
function even() {                        // 同一刻里开开关关好几次，历史只动一次
  if (!up || soon || ours) return; soon = true
  queueMicrotask(() => {
    soon = false; if (ours) return; const d = depth(); for (let n = d + 1; n <= S.length; n++) history.pushState({ ddx: n }, '')
    if (d > S.length) { ours = true; safe = setTimeout(() => { ours = false; even() }, 1500); history.go(S.length - d) }
  })
}
export function over(close) { const m = { close }; S.push(m); even(); return () => { const i = S.indexOf(m); if (i >= 0) { S.splice(i, 1); even() } } }
export const forget = () => S.splice(0).length > 0          // 要去别的房间了：上面盖着的不算数。返回刚才有没有盖着东西
addEventListener('popstate', () => {
  if (ours) { ours = false; clearTimeout(safe); return even() }
  for (let n = S.length - depth(); n > 0; n--) S.pop()?.close(); even()          // 主人按了后退：收掉最上面的。按了前进：上面没有东西可以再盖回来，就退回来
})
// 这一页重新打开过：历史里还留着上次盖着的几格。等那几页都摆回来了（html.ready）再对一次，多半一格都不用动。
// 以前一载入就先退光、再一格一格添；还没添完又刷新一次，浏览器会记错是第几格，再退就退出这个网页了
const go = () => { if (up) return; up = true; even() }, wait = () => document.documentElement.classList.contains('ready') || performance.now() > 6000 ? go() : setTimeout(wait, 40)
document.getElementById('view') ? wait() : go()          // 只有 index.html 有 #view；房间和那条长线，马上对
