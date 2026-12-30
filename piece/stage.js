// 看片台上的镜头。整幅大画只用一个着色器画：白纸 → 旧纸、线从小块四周长出来、房间暗下去。
// 用 WebGL2 是为了 mipmap：细密的墨线缩小时不闪、不出摩尔纹。没有 WebGL2 时退回普通画布。
const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec3 uCam; uniform float uAsp, uTex;
uniform sampler2D uPhoto, uPaper, uMine, uKeep;
uniform vec4 uCard; uniform float uR, uAge, uSpread, uRoom, uMineA, uKeepA, uFrame, uOn, uDim, uHair, uBlueInk, uFe, uEdge, uLo;
uniform vec4 uLit[4]; uniform float uLitA[4]; uniform vec3 uWhite, uDark, uPen;
out vec4 o;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float box(vec2 p, vec4 c, float r){ vec2 q=abs(p-c.xy-c.zw*.5)-c.zw*.5+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), p=(px-uCam.xy)/uCam.z; float S=uCam.z;
  vec2 uv=vec2(p.x,p.y/uAsp);
  float e=min(min(p.x,1.-p.x),min(p.y,uAsp-p.y))*S, inside=clamp(e+.5,0.,1.);
  vec3 ph=texture(uPhoto,uv,-.6).rgb, pa=texture(uPaper,uv).rgb;
  vec3 rat=ph/max(pa,vec3(.02)); float dk=1.-(min(rat.r,min(rat.g,rat.b))*.35+dot(rat,vec3(.2167)));
  float far=smoothstep(.9,3.,uTex); float t=clamp((dk-mix(uLo,uLo*.25,far))/mix(.46,.72,far),0.,1.);
  t*=smoothstep(0.,.02,e/S);
  vec3 inkc=mix(vec3(.075),uPen,uBlueInk*smoothstep(.10,.28,rat.b-rat.r));
  vec3 base=mix(uWhite,pa,uAge), pic=mix(mix(uWhite,inkc,t),ph,uAge);
  float sd=box(p,uCard,uR), inC=clamp(.5-sd*S,0.,1.);
  // 线从小块四边往外长：先冒出每条线最黑的芯，再长到原来那么粗，不是一团灰雾
  float n=noise(p*13.)*.55+noise(p*45.)*.45;
  float vis=max(smoothstep(0.,1.,(uSpread*(.55+.8*n)-max(sd,0.))/(.010+uSpread*.17)), 1.-uOn)*step(.0005,uSpread);
  vis=max(vis,inC*(1.-uOn));
  float t2=clamp((t-(1.-vis))/max(vis,.02),0.,1.);
  vec3 col=mix(mix(uWhite,inkc,t2),mix(base,ph,vis),uAge);
  if(uOn>.5&&inC>0.){
    // 四边窄窄一圈让旧画的线伸进来，接上主人的线
    float kb=(1.-smoothstep(0.,uFe,-sd))*smoothstep(0.,.05,uSpread);
    vec2 cu=(p-uCard.xy)/uCard.zw; vec4 m=texture(uMine,cu,-.4)*uMineA*(1.-kb*uEdge); float k=max(texture(uKeep,cu).a*uKeepA,smoothstep(0.,mix(.35,.06,uEdge),kb));
    vec3 c=mix(base,pic,k); c=c*(1.-m.a)+m.rgb*mix(1.,.94,uAge); col=mix(col,c,inC);
  }
  col=mix(col,uPen,uFrame*clamp(uHair*.5+.5-abs(sd)*S,0.,1.)*.9);
  float lit=uOn*inC; for(int i=0;i<4;i++) lit=max(lit,uLitA[i]*clamp(.5-box(p,uLit[i],uLit[i].z<uLit[i].w?uLit[i].z*.059:uLit[i].w*.059)*S,0.,1.));
  col*=mix(vec3(1.),vec3(.34,.34,.37),uDim*(1.-lit));
  float d=length(max(vec2(max(-p.x,p.x-1.),max(-p.y,p.y-uAsp)),0.))*S/uRes.x;
  vec3 dark=uDark+vec3(.055,.055,.052)*exp(-d*5.5)*(1.-uDim*.6);
  float rm=smoothstep(0.,1.,uRoom*1.55-.55*exp(-d*3.2)); // 暗从四周收过来，最后才到纸边
  vec3 room=mix(uWhite,dark,rm);
  o=vec4(mix(room,col,inside),1.);
}`
const PEN = [38 / 255, 66 / 255, 170 / 255]
const DEF = { age: 1, spread: 9, room: 1, mineA: 1, keepA: 0, frame: 0, on: 0, dim: 0, lit: [], blue: 0, fe: .05, edge: 0 }

export function makeStage(cv, colors) {
  let gl = null, prog, U = {}, tex = {}, src = {}, sheet = null, W = 0, H = 0, q = 1, fallback = null, paperPx = null
  const cam = { s: 100, x: 0, y: 0 }, st = { ...DEF }, card = { x: 0, y: 0, w: .2, h: .1 }
  const dpr = () => Math.min(3, devicePixelRatio || 1) * q
  try { gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }) } catch { gl = null }
  if (!gl) fallback = cv.getContext('2d')

  function build() {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x }
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    U = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (o[k] = gl.getUniformLocation(prog, k))) })
    ;['uPhoto', 'uPaper', 'uMine', 'uKeep'].forEach((n, i) => { gl.uniform1i(U[n], i); tex[n] = gl.createTexture(); blank(n) })
  }
  function blank(n) { gl.activeTexture(gl.TEXTURE0 + ['uPhoto', 'uPaper', 'uMine', 'uKeep'].indexOf(n)); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); par(false) }
  function par(mip) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR) }
  function up(n, img, mip) {
    src[n] = img; if (!gl) return; if (!img) return blank(n)
    gl.activeTexture(gl.TEXTURE0 + ['uPhoto', 'uPaper', 'uMine', 'uKeep'].indexOf(n)); gl.bindTexture(gl.TEXTURE_2D, tex[n])
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); if (mip) gl.generateMipmap(gl.TEXTURE_2D); par(mip)
  }
  if (gl) {
    build()
    cv.addEventListener('webglcontextlost', e => e.preventDefault())
    cv.addEventListener('webglcontextrestored', () => { build(); for (const n of Object.keys(src)) up(n, src[n], n !== 'uPaper'); draw() })
  }
  const size = () => { const w = cv.clientWidth, h = cv.clientHeight, d = dpr(), a = Math.round(w * d), b = Math.round(h * d); W = w; H = h; if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b } }

  function draw() {
    if (!sheet) return; size(); if (!W) return
    const d = cv.width / W
    if (!gl) return draw2d(d)
    gl.viewport(0, 0, cv.width, cv.height)
    gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform3f(U.uCam, cam.x * d, cam.y * d, cam.s * d); gl.uniform1f(U.uAsp, sheet.h / sheet.w); gl.uniform1f(U.uTex, sheet.w / (cam.s * d))
    gl.uniform4f(U.uCard, card.x, card.y, card.w, card.h); gl.uniform1f(U.uR, Math.min(card.w, card.h) * .059)
    gl.uniform1f(U.uAge, st.age); gl.uniform1f(U.uSpread, st.spread); gl.uniform1f(U.uRoom, st.room); gl.uniform1f(U.uMineA, st.mineA); gl.uniform1f(U.uKeepA, st.keepA); gl.uniform1f(U.uFrame, st.frame); gl.uniform1f(U.uOn, st.on); gl.uniform1f(U.uDim, st.dim); gl.uniform1f(U.uHair, Math.max(1, 1.1 * d)); gl.uniform1f(U.uBlueInk, st.blue); gl.uniform1f(U.uFe, Math.max(1e-5, st.fe * Math.min(card.w, card.h))); gl.uniform1f(U.uEdge, st.edge); gl.uniform1f(U.uLo, sheet.lo || .12)
    gl.uniform3fv(U.uWhite, colors.white); gl.uniform3fv(U.uDark, colors.dark); gl.uniform3fv(U.uPen, PEN)
    const L = new Float32Array(16), A = new Float32Array(4); st.lit.slice(0, 4).forEach((r, i) => { L.set([r.x, r.y, r.w, r.h], i * 4); A[i] = r.a }); gl.uniform4fv(U.uLit, L); gl.uniform1fv(U.uLitA, A)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  // 没有 WebGL2：只画最要紧的几样
  function draw2d(d) {
    const g = fallback, rgb = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round((v + (b[i] - v) * t) * 255)).join(',') + ')'
    g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.fillStyle = rgb(colors.white, colors.dark, st.room); g.fillRect(0, 0, W, H)
    const h = cam.s * sheet.h / sheet.w; g.fillStyle = rgb(colors.white, paperPx || colors.white, st.age); g.fillRect(cam.x, cam.y, cam.s, h)
    g.globalAlpha = Math.min(1, st.spread) * Math.max(.15, st.age); if (src.uPhoto) g.drawImage(src.uPhoto, cam.x, cam.y, cam.s, h); g.globalAlpha = 1
    const R = c => [cam.x + c.x * cam.s, cam.y + c.y * cam.s, c.w * cam.s, c.h * cam.s]
    if (st.dim) { g.fillStyle = 'rgba(16,17,19,' + st.dim * .62 + ')'; g.beginPath(); g.rect(cam.x, cam.y, cam.s, h); st.lit.concat(st.on ? [{ ...card, a: 1 }] : []).forEach(r => { if (r.a > .4) g.rect(...R(r)) }); g.fill('evenodd') }
    if (st.on) { const r = R(card); g.fillStyle = rgb(colors.white, paperPx || colors.white, st.age); g.fillRect(...r); if (src.uKeep && st.keepA) { patch(); g.drawImage(pi, ...r); g.globalAlpha = st.age; g.drawImage(pk, ...r); g.globalAlpha = 1 } if (src.uMine) g.drawImage(src.uMine, ...r); if (st.frame) { g.strokeStyle = 'rgba(38,66,170,' + st.frame + ')'; g.strokeRect(...r) } }
  }

  // 小块里还是原画的那部分（羊），只给没有 WebGL2 的手机用
  let pk = null, pi = null, pkOf = null
  function patch() {
    if (pkOf === src.uKeep) return pk; pkOf = src.uKeep; const w = 700, h = Math.round(700 * card.h / card.w); pk = document.createElement('canvas'); pk.width = w; pk.height = h; const g = pk.getContext('2d'), k = sheet.w
    g.drawImage(src.uPhoto, card.x * k, card.y * k, card.w * k, card.h * k, 0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(src.uKeep, 0, 0, w, h)
    pi = document.createElement('canvas'); pi.width = w; pi.height = h; const z = pi.getContext('2d'), d = g.getImageData(0, 0, w, h), p = d.data, L = (paperPx || colors.white).reduce((a, v) => a + v, 0) * 85; for (let i = 0; i < p.length; i += 4) { const t = Math.min(1, Math.max(0, (1 - (p[i] + p[i + 1] + p[i + 2]) / 3 / L - .12) / .4)); p[i + 3] *= t; p[i] = p[i + 1] = p[i + 2] = 20 } z.putImageData(d, 0, 0); return pk
  }

  let anim = 0
  // 掉帧太多就降清晰度，停下再恢复
  const pace = () => { let last = 0, slow = 0, nf = 0; return now => { const dt = last ? now - last : 16; last = now; if (++nf > 3 && dt > 30 && ++slow === 6 && q === 1) q = .6; return dt } }
  const api = {
    cam, st, card, gl: !!gl, draw,
    set(o) { Object.assign(st, o); draw() },
    reset() { Object.assign(st, DEF, { lit: [] }) },
    sheet(s, photo, paper) {
      if (sheet !== s || src.uPhoto !== photo) { up('uPhoto', photo, true); up('uPaper', paper, false); sheet = s; const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(paper, 0, 0, 1, 1); paperPx = [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v / 255) }
    },
    mine(img) { up('uMine', img, true) }, keep(img) { up('uKeep', img, true) },
    setCard(c) { Object.assign(card, c) },
    // 让大画上的 r（宽=1 的单位）正好落在屏幕的 t 上
    focus(r, t) { const s = t.w / r.w; return { s, x: t.x + t.w / 2 - (r.x + r.w / 2) * s, y: t.y + t.h / 2 - (r.y + r.h / 2) * s } },
    fit(t) { const a = sheet.h / sheet.w, s = Math.min(t.w, t.h / a); return { s, x: t.x + (t.w - s) / 2, y: t.y + (t.h - s * a) / 2 } },
    // 镜头从 a 走到 b：缩放按倍数匀速走，画面绕着同一个点退，不会甩
    at(a, b, k) { if (Math.abs(a.s - b.s) < a.s * .002) { cam.s = b.s; cam.x = a.x + (b.x - a.x) * k; cam.y = a.y + (b.y - a.y) * k } else { cam.s = a.s * Math.pow(b.s / a.s, k); const f = (cam.s - a.s) / (b.s - a.s); cam.x = a.x + (b.x - a.x) * f; cam.y = a.y + (b.y - a.y) * f } },
    run(ms, fn) { // fn(t 毫秒)
      cancelAnimationFrame(anim); return new Promise(res => {
        let t0 = 0; const p = pace()
        const step = now => { if (!t0) t0 = now; p(now); const t = Math.min(ms, now - t0); if (t >= ms) q = 1; fn(t); draw(); if (t < ms) anim = requestAnimationFrame(step); else res() }
        anim = requestAnimationFrame(step)
      })
    },
    live(fn) { // 每一帧问一次 fn(过了多少秒)，返回 true 就停。跟着手指走的镜头用它
      cancelAnimationFrame(anim); return new Promise(res => {
        const p = pace(), step = now => { const end = fn(Math.min(.2, p(now) / 1000), now); if (end) q = 1; draw(); if (end) res(); else anim = requestAnimationFrame(step) }
        anim = requestAnimationFrame(step)
      })
    },
    stop() { cancelAnimationFrame(anim); q = 1 },
    get aspect() { return sheet ? sheet.h / sheet.w : 1 }
  }
  return api
}
