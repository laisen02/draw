// Sound that comes from the visitor's own moving. The tune is Chopin's "Minute Waltz", said to be about a small dog chasing its own tail; every note is one real piano note, and the scrolling plays it.
//   The pen is a real ballpoint; it is only heard while ink is growing. With the eyes shut there is no music, only the pen.
//   Silent until somebody asks for it: the page offers ("Scrolling plays the piano. Sound on?"), the switch is in the corner, and what they chose is remembered.
export function sounds({ base, onstate }) {
  const KEY = 'hi-sound'; let want = false; try { want = localStorage.getItem(KEY) === '1' } catch {}
  let A = null, out = null, P = null, B = null, V = {}, notes = null, plan = [], next = 0, last = 0, lastHigh = null, lastLow = null, prev = 0, loading = null, heard = 0, rec = null
  const say = () => onstate?.(on()), on = () => !!(want && A && A.state === 'running'), get = async f => { const r = await fetch(base + f); return A.decodeAudioData(await r.arrayBuffer()) }
  // coders put a little silence in front: find where a sound really begins
  const begin = (b, at, more = .3) => { const d = b.getChannelData(0), sr = b.sampleRate; let i = Math.max(0, Math.round((at - .03) * sr)); const e = Math.min(d.length, Math.round((at + more) * sr)); while (i < e && Math.abs(d[i]) < .004) i++; return Math.max(0, i / sr - .002) }
  const loop = async (f, o) => { const b = await get(f), s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.loop = true; s.loopStart = o.at; s.loopEnd = o.at + o.len; g.gain.value = 0; s.connect(g).connect(out); s.start(0, o.at); return { g, v: 0 } }
  async function load() {
    const [J, N, B_] = await Promise.all([fetch(base + 'sound.json').then(r => r.json()), get('notes.mp3'), get('bits.mp3')]); P = J; B = B_; notes = new Map(J.notes.map(([m, at, len]) => [m, { at: begin(N, at), len: len - .06, buf: N }]))
    ;[V.line, V.rub] = await Promise.all([loop('pen.mp3', J.pen), loop('rub.mp3', J.rub)]); lay()
  }
  // call from inside a tap, a key press or the end of a stroke
  function start() {
    if (!want) return; if (!A) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { if (navigator.audioSession) navigator.audioSession.type = 'ambient' } catch {} A = new C(); out = A.createGain(); out.gain.value = .0001; const c = A.createDynamicsCompressor(); c.threshold.value = -12; c.ratio.value = 3; c.attack.value = .004; c.release.value = .16; out.connect(c).connect(A.destination); A.onstatechange = say }
    if (A.state !== 'running') A.resume().then(say, () => 0); const q = A.currentTime; out.gain.cancelScheduledValues(q); out.gain.setValueAtTime(Math.max(.0001, out.gain.value), q); out.gain.exponentialRampToValueAtTime(.86, q + .35); loading ||= load().catch(e => { console.warn('sound', e); loading = null }); say()
  }
  // the tune laid over the drawing: parts = [from, to, first step, last step]
  let parts = []; const lay = () => { if (!P || !parts.length) return; plan = []; for (const [a, z, s, e] of parts) for (const [st, m, l] of P.tune) if (st >= s && st <= e) plan.push([a + (st - s) / Math.max(1, e + 1 - s) * (z - a), m, l, st]); plan.sort((x, y) => x[0] - y[0]); seek(prev) }
  const seek = T => { next = plan.findIndex(n => n[0] > T); if (next < 0) next = plan.length }
  const fade = (h, t, s) => { if (!h) return; try { h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(0, t, s / 3); h.s.stop(t + s * 2) } catch {} }
  function note(m, when, v) { const n = notes.get(m); if (!n) return null; const s = A.createBufferSource(), g = A.createGain(); s.buffer = n.buf; g.gain.value = v; s.connect(g).connect(out); s.start(when, n.at, n.len); return { s, g } }
  const play = (n, when) => { const low = n[1] < 60, h = note(n[1], when, (low ? .5 : .8) * (.86 + .14 * Math.random())); if (low) { fade(lastLow, when, .3); lastLow = h } else { fade(lastHigh, when, .16); lastHigh = h } heard++ }
  const pen = (k, v, t = .02) => { const q = V[k]; if (q && Math.abs(q.v - v) > .002) { q.v = v; q.g.gain.setTargetAtTime(v, A.currentTime, t) } }
  const bit = (k, v = 1) => { if (!on() || !B || !P?.bits[k]) return; const s = A.createBufferSource(), g = A.createGain(), [at, len] = P.bits[k]; s.buffer = B; g.gain.value = v; s.connect(g).connect(out); s.start(A.currentTime, begin(B, at, .1), len) }
  return {
    start, bit, ask() { want = true; try { localStorage.setItem(KEY, '1') } catch {} start() }, get want() { return want }, get on() { return on() }, get heard() { return heard },
    toggle() { want = !on(); try { localStorage.setItem(KEY, want ? '1' : '0') } catch {} if (want) start(); else if (A) { out.gain.cancelScheduledValues(A.currentTime); out.gain.setTargetAtTime(.0001, A.currentTime, .05); rec?.pause(); setTimeout(() => { if (!want) A.suspend().then(say) }, 300) } say() },
    lay(p) { parts = p; lay() },
    // once a frame: where the drawing is; what the pen is doing: 0 in the air, 1 a line, 2 back and forth; alone: no music just now
    tick(T, dt, doing, alone) {
      const v = (T - prev) / Math.max(dt, .008); if (!on() || !notes) { prev = T; if (plan.length) seek(T); return } const now = A.currentTime, to = doing && v > .02 ? Math.min(1.5, (.4 + v * .12) * (alone ? 1.6 : 1)) : 0
      pen('line', doing === 1 ? to * .9 : 0, to ? .03 : .05); pen('rub', doing === 2 ? to : 0, to ? .03 : .05)
      if (T < prev - .01) seek(T); else while (next < plan.length && plan[next][0] <= T) { const n = plan[next++], pair = next > 1 && plan[next - 2][3] === n[3]; if (pair) { if (last > now - .02) play(n, last); continue } const w = Math.max(now + .004, last + .071); if (w - now > .16) continue; last = w; play(n, w) } prev = T
    },
    // the visitor's own line, while they draw it
    rub(v) { if (!on() || !V.line) return; const q = V.line, now = A.currentTime; q.v = -1; q.g.gain.cancelScheduledValues(now); q.g.gain.setTargetAtTime(Math.min(1, v), now, .02); q.g.gain.setTargetAtTime(0, now + .07, .05) },
    // while a drawing is drawn again
    scratch(v) { if (on() && V.line) pen('line', v, .03) },
    // Olga Gurevich, with both hands. Returns true while it plays
    whole(done) { if (rec && !rec.paused) { rec.pause(); return false } rec ||= Object.assign(new Audio(base + 'whole.mp3'), { preload: 'none' }); rec.currentTime = 0; rec.onended = rec.onpause = () => done?.(); rec.play().catch(() => done?.()); return true },
    hush(h) { if (h) rec?.pause(); if (!A) return; if (h) A.suspend(); else if (want) A.resume().then(say, () => 0) }
  }
}
