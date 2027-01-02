// English. Inside, everything stays written in Chinese (tags, names, what the program compares); the words change on their way to the screen.
//   en/ui.json   { "中文": "English" }     screens, lessons, how-to lines, tags, people, years, licences
//   en/pics.json { set: { id: [name, one-liner] } }   by the picture’s id, so that an old list of pictures and new words never get mixed up
//                A credit an author wants word for word (sign) is entered as its own translation
//   en/rules.js  patterns for sentences put together with a number or a name
// What has no English yet is kept in MISS (window.MISS): tools/test/en.mjs walks through the app and must find it empty.
const BASE = new URL('../en/', import.meta.url), HAN = /[\u3400-\u9fff]/, WIDE = /[\u3000-\u303f\uff01-\uff5e]/, KANA = /[\u3040-\u30ff]/, D = new Map, MISS = (window.MISS = new Map), memo = new Map
let RULES = []
const PUN = { '。': '.', '，': ', ', '、': ', ', '：': ': ', '；': '; ', '？': '?', '！': '.', '（': ' (', '）': ')', '「': '“', '」': '”', '『': '‘', '』': '’', '《': '', '》': '', '…': '…', '　': ' ', '～': '–', '｜': ' | ' }
// where a sentence may be cut, and what goes between the pieces again. After a mark: written with match(), because looking back in a pattern is unknown to iPhones before 16.4 and would keep the whole tool from opening
const CUTS = [[s => s.match(/[^。？！]*[。？！]|[^。？！]+$/g) || [s], ' '], [/(\s*[·｜|]\s*)/, ''], [/(　+)/, ''], [s => s.match(/[^，；：]*[，；：]|[^，；：]+$/g) || [s], ' '], [/([、，])/, ''], [/(\s+)/, '']]
const plain = s => s.replace(/[\u3000-\u303f\uff01-\uff5e]/g, c => PUN[c] ?? c).replace(/ +([,.;:?)])/g, '$1').replace(/  +/g, ' ')
// known without its last mark: the mark goes back on, or two sentences run into each other
const find = k => { let v = D.get(k); if (v !== undefined) return v; const m = /[。，；：]$/.exec(k); if (m && (v = D.get(k.slice(0, -1))) !== undefined) return /[.,;:?!…”’)]\s*$/.test(v) || !v ? v : v + PUN[m[0]].trim(); return D.get(k + '。') }
// one string → English, or null when some of it is unknown
function whole(k, deep = 0) {
  const hit = find(k); if (hit !== undefined) return hit
  if (!HAN.test(k)) return WIDE.test(k) && !KANA.test(k) ? plain(k) : k          // all kana: somebody’s own words in a speech bubble
  // pieces glued together with a wide space (who　when　with what): each piece on its own, the longest known piece first
  if (/[^　]　+[^　]/.test(k)) { const T = k.split(/　+/), V = []; let i = 0; while (i < T.length) { let j = T.length, v = null; for (; j > i; j--) { const x = T.slice(i, j).join('　'); v = j - i > 1 ? D.get(x) ?? null : whole(x, deep + 1); if (v != null) break } if (v == null) { V.length = 0; break } V.push(v); i = j } if (V.length) return V.map((v, i) => i < V.length - 1 && /[。]$/.test(T[i]) && /\w$/.test(v) ? v + '.' : v).join(' · ').replace(/ · ([›↗])/g, ' $1') }
  // two known halves with a comma between them (somebody, some year)
  for (let i = k.indexOf('，'); i > 0; i = k.indexOf('，', i + 1)) { const a = D.get(k.slice(0, i)), b = D.get(k.slice(i + 1)); if (a !== undefined && b !== undefined) return a.replace(/[.,]$/, '') + ', ' + b }
  for (const [re, f] of RULES) { const m = re.exec(k); if (m) { const v = typeof f === 'function' ? f(m, x => whole(x, deep + 1) ?? x) : f.replace(/\$(\d)/g, (_, i) => whole(m[i] ?? '', deep + 1) ?? m[i]); if (v != null) return v } }
  if (deep > 3) return null
  // several sentences, or a list: each piece on its own
  for (const [cut, glue] of CUTS) { const L = (typeof cut === 'function' ? cut(k) : k.split(cut)).filter(x => x !== ''); if (L.length < 2) continue; const V = L.map(x => HAN.test(x) ? whole(x.trim(), deep + 1) : WIDE.test(x) ? plain(x) : x); if (V.every(v => v != null)) return V.map((v, i) => i < V.length - 1 && /。$/.test(L[i]) && /\w$/.test(v) ? v + '.' : v).join(glue).replace(/ +([,.;:?])/g, '$1').replace(/  +/g, ' ').trim() }
  return null
}
export function tr(s) {
  if (!s || (!HAN.test(s) && !WIDE.test(s))) return s; let v = memo.get(s); if (v !== undefined) return v; const k = s.trim(); v = whole(k); if (v == null) { if (!KANA.test(k)) MISS.set(k, (MISS.get(k) || 0) + 1); v = s } else v = s.replace(k, () => v); if (memo.size > 6000) memo.clear(); memo.set(s, v); return v
}
let again = false
const ATTR = ['aria-label', 'placeholder', 'title', 'alt', 'aria-description']
function walk(n) {
  // zh: what it was, en: what we made of it. Our own words are not translated again (a Japanese title stays in them); only once more, when the rest of the dictionary has arrived
  if (n.nodeType === 3) { if (n.data === n.en && !again || n.parentElement?.closest('.sign')) return; const s = n.data === n.en ? n.zh : n.data, v = tr(s); if (v !== n.data) { n.zh = s; n.data = n.en = v } return }
  if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName)) return; for (const a of ATTR) { const t = n.getAttribute(a); if (t) { const v = tr(t); if (v !== t) n.setAttribute(a, v) } }
  for (const c of n.childNodes) walk(c)
}
export async function start() {
  const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('en.css', BASE) }); document.head.append(css)
  const get = f => fetch(new URL(f, BASE)).then(r => r.ok ? r.json() : {}), [ui, rules] = await Promise.all([get('ui.json'), import(new URL('rules.js', BASE)).then(m => { window.ENALIAS = m.ALIAS; return m.default }, () => [])]); for (const k in ui) D.set(k, ui[k]); window.enfig = new Set((ui['#fig'] || '').split(' ')); RULES = rules
  const names = Promise.all([get('pics.json'), import('../pics/index.js')]).then(([E, { PICS, SRC }]) => { for (const p of PICS) { const q = E[p.set]?.[p.id]; if (q?.[0]) D.set(p.n, D.get(p.n) ?? q[0]); if (p.say && q?.[1]) D.set(p.say, q[1]) } for (const k in SRC) if (SRC[k].sign) for (const l of [SRC[k].sign, ...SRC[k].sign.split('\n')]) D.set(l, l); memo.clear() }); await names
  // lessons, styles, credits: they come a moment later; what was still Chinese on the screen is gone over once more
  const rest = get('more.json').then(M => { for (const k in M) if (!D.has(k)) D.set(k, M[k]); memo.clear(); MISS.clear(); window.trv = 2; again = true; walk(document.documentElement); again = false }, () => 0); window.ENREST = rest
  window.trq = k => whole(String(k).trim()) ?? ''; window.trv = 1; window.tr = tr; walk(document.documentElement); document.title = tr(document.title)
  new MutationObserver(L => { for (const m of L) if (m.type === 'characterData') walk(m.target); else if (m.type === 'attributes') { const t = m.target.getAttribute(m.attributeName); if (t) { const v = tr(t); if (v !== t) m.target.setAttribute(m.attributeName, v) } } else for (const n of m.addedNodes) walk(n) }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR })
  const C = window.CanvasRenderingContext2D.prototype; for (const f of ['fillText', 'strokeText', 'measureText']) { const o = C[f]; C[f] = function (t, ...a) { return o.call(this, tr(String(t)), ...a) } }
}
