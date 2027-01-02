// 放到云里的那一份图：看起来一样，小得多。手机里的原图不动。
// 墨迹多半只有一两种颜色、深浅不同：存成「调色盘」的 PNG（每点一个号码），哪一种浏览器都打得开
import { fit, fromPNG, toPNG, toJPG } from './book.js'
const CRC = (() => { const T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ c >>> 1 : c >>> 1; T[n] = c >>> 0 } return T })()
const crc = u => { let c = ~0; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ c >>> 8; return ~c >>> 0 }
const chunk = (t, d) => { const o = new Uint8Array(12 + d.length), v = new DataView(o.buffer); v.setUint32(0, d.length); for (let i = 0; i < 4; i++) o[4 + i] = t.charCodeAt(i); o.set(d, 8); v.setUint32(8 + d.length, crc(o.subarray(4, 8 + d.length))); return o }
const zip = async u => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())
// 一张线条图 → 小的 PNG 字节。levels：深浅分几级。颜色超过三种的（少见）：照原来的样子存
export async function line(buf, max = 1000, levels = 16) {
  const c = fit(await fromPNG(buf), max), w = c.width, h = c.height, a = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, K = []
  for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 200) { let m = 0; for (const k of K) if (Math.abs(k[0] / k[3] - a[i]) + Math.abs(k[1] / k[3] - a[i + 1]) + Math.abs(k[2] / k[3] - a[i + 2]) < 60) { k[0] += a[i]; k[1] += a[i + 1]; k[2] += a[i + 2]; k[3]++; m = 1; break } if (!m) { K.push([a[i], a[i + 1], a[i + 2], 1]); if (K.length > 12) break } }
  const N = w * h, P = K.filter(k => k[3] > N * 1e-5 + 2).sort((x, y) => y[3] - x[3]).map(k => k.slice(0, 3).map(v => Math.round(v / k[3])))
  if (!P.length || P.length > 3 || typeof CompressionStream === 'undefined') {          // 「就留这张照片」那种：整张都是颜色，照原来的大小放不进一份里（1 MB）。不透明的存成 JPG，透明的存成小一点的 PNG
    if (buf.byteLength < 4e5) return buf; let clear = false; for (let i = 3; i < a.length && !clear; i += 4) clear = a[i] < 250; const j = clear ? await toPNG(c) : await toJPG(c, .8); return j.byteLength < buf.byteLength ? j : buf
  }
  const S = levels - 1, n = 1 + P.length * S, bits = n <= 16 ? 4 : 8, row = Math.ceil(w * bits / 8), raw = new Uint8Array((row + 1) * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, v = Math.round(a[i + 3] / 255 * S); if (!v) continue; let b = 0, bd = 1e9; if (P.length > 1) for (let k = 0; k < P.length; k++) { const d = Math.abs(P[k][0] - a[i]) + Math.abs(P[k][1] - a[i + 1]) + Math.abs(P[k][2] - a[i + 2]); if (d < bd) { bd = d; b = k } } const q = 1 + b * S + v - 1, o = y * (row + 1) + 1; if (bits === 8) raw[o + x] = q; else raw[o + (x >> 1)] |= x & 1 ? q : q << 4 }
  const H = new Uint8Array(13), v = new DataView(H.buffer); v.setUint32(0, w); v.setUint32(4, h); H[8] = bits; H[9] = 3
  const pal = new Uint8Array(n * 3), tr = new Uint8Array(n); P.forEach((p, k) => { for (let s = 1; s <= S; s++) { const q = k * S + s; pal.set(p, q * 3); tr[q] = Math.round(s / S * 255) } })
  const L = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', H), chunk('PLTE', pal), chunk('tRNS', tr), chunk('IDAT', await zip(raw)), chunk('IEND', new Uint8Array(0))], out = new Uint8Array(L.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of L) { out.set(x, o); o += x.length }
  return out.length < buf.byteLength ? out.buffer : buf
}
// 本子的照片：长的那边 1200，够在手机、电脑上看
export async function shot(buf) { const b = await createImageBitmap(new Blob([buf], { type: 'image/jpeg' })), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); b.close?.(); const o = await toJPG(fit(c, 1200), .7); return o.byteLength < buf.byteLength * .9 ? o : buf }
