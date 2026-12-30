// 把画本存成一个普通的 zip：里面就是一张张图，没有这个软件也打得开。读回来也用它。
const T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return t })()
const crc = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0 }
const enc = new TextEncoder(), dec = new TextDecoder()
// 一张一张放进去：放完一张就交给浏览器收着（Blob 会放到硬盘上），不会几百 MB 都压在内存里
export function zipper() {
  const parts = [], dir = []; let off = 0, count = 0
  return {
    add(f) {
      const n = enc.encode(f.name), d = f.data, c = crc(d), t = new Date(f.at || Date.now()), tm = t.getHours() << 11 | t.getMinutes() << 5 | t.getSeconds() >> 1, dt = Math.max(0, t.getFullYear() - 1980) << 9 | (t.getMonth() + 1) << 5 | t.getDate()
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true)
      parts.push(new Blob([new Uint8Array(h.buffer), n, d]))
      const e = new DataView(new ArrayBuffer(46)); e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x800, true); e.setUint16(12, tm, true); e.setUint16(14, dt, true); e.setUint32(16, c, true); e.setUint32(20, d.length, true); e.setUint32(24, d.length, true); e.setUint16(28, n.length, true); e.setUint32(42, off, true)
      dir.push(new Uint8Array(e.buffer), n); off += 30 + n.length + d.length; count++
    },
    end() { const size = dir.reduce((a, b) => a + b.length, 0), z = new DataView(new ArrayBuffer(22)); z.setUint32(0, 0x06054b50, true); z.setUint16(8, count, true); z.setUint16(10, count, true); z.setUint32(12, size, true); z.setUint32(16, off, true); return new Blob([...parts, ...dir, new Uint8Array(z.buffer)], { type: 'application/zip' }) },
  }
}
// 读：先看目录，要哪一张才读哪一张。get(名字) → Uint8Array；没有、或者坏了，返回 null
export async function openZip(file) {
  const read = async (a, b) => new Uint8Array(await file.slice(a, b).arrayBuffer()), n0 = Math.max(0, file.size - 65557), t = await read(n0, file.size), tv = new DataView(t.buffer); let e = t.length - 22; while (e >= 0 && tv.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('not a zip')
  const n = tv.getUint16(e + 10, true), size = tv.getUint32(e + 12, true), at0 = tv.getUint32(e + 16, true), u = await read(at0, at0 + size), v = new DataView(u.buffer), dir = new Map(); let p = 0
  for (let i = 0; i < n; i++) { if (p + 46 > u.length || v.getUint32(p, true) !== 0x02014b50) throw new Error('broken zip'); const nl = v.getUint16(p + 28, true); dir.set(dec.decode(u.subarray(p + 46, p + 46 + nl)), { how: v.getUint16(p + 10, true), crc: v.getUint32(p + 16, true), size: v.getUint32(p + 20, true), at: v.getUint32(p + 42, true) }); p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true) }
  return { names: [...dir.keys()], async get(name) {
    const f = dir.get(name); if (!f) return null; try { const h = new DataView((await read(f.at, f.at + 30)).buffer), s = f.at + 30 + h.getUint16(26, true) + h.getUint16(28, true); let d = await read(s, s + f.size); if (f.how === 8) d = new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); else if (f.how) throw new Error('zip method ' + f.how); if (crc(d) !== f.crc) { console.warn('坏了', name); return null } return d } catch (x) { console.warn(name, x?.message); return null }
  } }
}
