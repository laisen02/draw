var AE=Object.create;var df=Object.defineProperty;var $E=Object.getOwnPropertyDescriptor;var FE=Object.getOwnPropertyNames;var DE=Object.getPrototypeOf,PE=Object.prototype.hasOwnProperty;var tn=(r=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(r,{get:(e,t)=>(typeof require<"u"?require:e)[t]}):r)(function(r){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+r+'" is not supported')});var ro=(r,e)=>()=>{try{return e||r((e={exports:{}}).exports,e),e.exports}catch(t){throw e=0,t}},Qt=(r,e)=>{for(var t in e)df(r,t,{get:e[t],enumerable:!0})},ME=(r,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let o of FE(e))!PE.call(r,o)&&o!==t&&df(r,o,{get:()=>e[o],enumerable:!(n=$E(e,o))||n.enumerable});return r};var Vi=(r,e,t)=>(t=r!=null?AE(DE(r)):{},ME(e||!r||!r.__esModule?df(t,"default",{value:r,enumerable:!0}):t,r));var Rx=ro((yU,Ex)=>{Ex.exports=ve;var Pt=null;try{Pt=new WebAssembly.Instance(new WebAssembly.Module(new Uint8Array([0,97,115,109,1,0,0,0,1,13,2,96,0,1,127,96,4,127,127,127,127,1,127,3,7,6,0,1,1,1,1,1,6,6,1,127,1,65,0,11,7,50,6,3,109,117,108,0,1,5,100,105,118,95,115,0,2,5,100,105,118,95,117,0,3,5,114,101,109,95,115,0,4,5,114,101,109,95,117,0,5,8,103,101,116,95,104,105,103,104,0,0,10,191,1,6,4,0,35,0,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,126,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,127,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,128,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,129,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,130,34,4,66,32,135,167,36,0,32,4,167,11])),{}).exports}catch{}function ve(r,e,t){this.low=r|0,this.high=e|0,this.unsigned=!!t}ve.prototype.__isLong__;Object.defineProperty(ve.prototype,"__isLong__",{value:!0});function wt(r){return(r&&r.__isLong__)===!0}ve.isLong=wt;var yx={},Cx={};function Tn(r,e){var t,n,o;return e?(r>>>=0,(o=0<=r&&r<256)&&(n=Cx[r],n)?n:(t=Se(r,(r|0)<0?-1:0,!0),o&&(Cx[r]=t),t)):(r|=0,(o=-128<=r&&r<128)&&(n=yx[r],n)?n:(t=Se(r,r<0?-1:0,!1),o&&(yx[r]=t),t))}ve.fromInt=Tn;function Mt(r,e){if(isNaN(r))return e?kn:Ot;if(e){if(r<0)return kn;if(r>=Sx)return Tx}else{if(r<=-Ix)return Ct;if(r+1>=Ix)return kx}return r<0?Mt(-r,e).neg():Se(r%Mo|0,r/Mo|0,e)}ve.fromNumber=Mt;function Se(r,e,t){return new ve(r,e,t)}ve.fromBits=Se;var Ku=Math.pow;function Rf(r,e,t){if(r.length===0)throw Error("empty string");if(r==="NaN"||r==="Infinity"||r==="+Infinity"||r==="-Infinity")return Ot;if(typeof e=="number"?(t=e,e=!1):e=!!e,t=t||10,t<2||36<t)throw RangeError("radix");var n;if((n=r.indexOf("-"))>0)throw Error("interior hyphen");if(n===0)return Rf(r.substring(1),e,t).neg();for(var o=Mt(Ku(t,8)),s=Ot,i=0;i<r.length;i+=8){var u=Math.min(8,r.length-i),l=parseInt(r.substring(i,i+u),t);if(u<8){var a=Mt(Ku(t,u));s=s.mul(a).add(Mt(l))}else s=s.mul(o),s=s.add(Mt(l))}return s.unsigned=e,s}ve.fromString=Rf;function zt(r,e){return typeof r=="number"?Mt(r,e):typeof r=="string"?Rf(r,e):Se(r.low,r.high,typeof e=="boolean"?e:r.unsigned)}ve.fromValue=zt;var wx=65536,uR=1<<24,Mo=wx*wx,Sx=Mo*Mo,Ix=Sx/2,vx=Tn(uR),Ot=Tn(0);ve.ZERO=Ot;var kn=Tn(0,!0);ve.UZERO=kn;var Po=Tn(1);ve.ONE=Po;var _x=Tn(1,!0);ve.UONE=_x;var Ef=Tn(-1);ve.NEG_ONE=Ef;var kx=Se(-1,2147483647,!1);ve.MAX_VALUE=kx;var Tx=Se(-1,-1,!0);ve.MAX_UNSIGNED_VALUE=Tx;var Ct=Se(0,-2147483648,!1);ve.MIN_VALUE=Ct;var U=ve.prototype;U.toInt=function(){return this.unsigned?this.low>>>0:this.low};U.toNumber=function(){return this.unsigned?(this.high>>>0)*Mo+(this.low>>>0):this.high*Mo+(this.low>>>0)};U.toString=function(e){if(e=e||10,e<2||36<e)throw RangeError("radix");if(this.isZero())return"0";if(this.isNegative())if(this.eq(Ct)){var t=Mt(e),n=this.div(t),o=n.mul(t).sub(this);return n.toString(e)+o.toInt().toString(e)}else return"-"+this.neg().toString(e);for(var s=Mt(Ku(e,6),this.unsigned),i=this,u="";;){var l=i.div(s),a=i.sub(l.mul(s)).toInt()>>>0,c=a.toString(e);if(i=l,i.isZero())return c+u;for(;c.length<6;)c="0"+c;u=""+c+u}};U.getHighBits=function(){return this.high};U.getHighBitsUnsigned=function(){return this.high>>>0};U.getLowBits=function(){return this.low};U.getLowBitsUnsigned=function(){return this.low>>>0};U.getNumBitsAbs=function(){if(this.isNegative())return this.eq(Ct)?64:this.neg().getNumBitsAbs();for(var e=this.high!=0?this.high:this.low,t=31;t>0&&(e&1<<t)==0;t--);return this.high!=0?t+33:t+1};U.isZero=function(){return this.high===0&&this.low===0};U.eqz=U.isZero;U.isNegative=function(){return!this.unsigned&&this.high<0};U.isPositive=function(){return this.unsigned||this.high>=0};U.isOdd=function(){return(this.low&1)===1};U.isEven=function(){return(this.low&1)===0};U.equals=function(e){return wt(e)||(e=zt(e)),this.unsigned!==e.unsigned&&this.high>>>31===1&&e.high>>>31===1?!1:this.high===e.high&&this.low===e.low};U.eq=U.equals;U.notEquals=function(e){return!this.eq(e)};U.neq=U.notEquals;U.ne=U.notEquals;U.lessThan=function(e){return this.comp(e)<0};U.lt=U.lessThan;U.lessThanOrEqual=function(e){return this.comp(e)<=0};U.lte=U.lessThanOrEqual;U.le=U.lessThanOrEqual;U.greaterThan=function(e){return this.comp(e)>0};U.gt=U.greaterThan;U.greaterThanOrEqual=function(e){return this.comp(e)>=0};U.gte=U.greaterThanOrEqual;U.ge=U.greaterThanOrEqual;U.compare=function(e){if(wt(e)||(e=zt(e)),this.eq(e))return 0;var t=this.isNegative(),n=e.isNegative();return t&&!n?-1:!t&&n?1:this.unsigned?e.high>>>0>this.high>>>0||e.high===this.high&&e.low>>>0>this.low>>>0?-1:1:this.sub(e).isNegative()?-1:1};U.comp=U.compare;U.negate=function(){return!this.unsigned&&this.eq(Ct)?Ct:this.not().add(Po)};U.neg=U.negate;U.add=function(e){wt(e)||(e=zt(e));var t=this.high>>>16,n=this.high&65535,o=this.low>>>16,s=this.low&65535,i=e.high>>>16,u=e.high&65535,l=e.low>>>16,a=e.low&65535,c=0,p=0,m=0,d=0;return d+=s+a,m+=d>>>16,d&=65535,m+=o+l,p+=m>>>16,m&=65535,p+=n+u,c+=p>>>16,p&=65535,c+=t+i,c&=65535,Se(m<<16|d,c<<16|p,this.unsigned)};U.subtract=function(e){return wt(e)||(e=zt(e)),this.add(e.neg())};U.sub=U.subtract;U.multiply=function(e){if(this.isZero())return Ot;if(wt(e)||(e=zt(e)),Pt){var t=Pt.mul(this.low,this.high,e.low,e.high);return Se(t,Pt.get_high(),this.unsigned)}if(e.isZero())return Ot;if(this.eq(Ct))return e.isOdd()?Ct:Ot;if(e.eq(Ct))return this.isOdd()?Ct:Ot;if(this.isNegative())return e.isNegative()?this.neg().mul(e.neg()):this.neg().mul(e).neg();if(e.isNegative())return this.mul(e.neg()).neg();if(this.lt(vx)&&e.lt(vx))return Mt(this.toNumber()*e.toNumber(),this.unsigned);var n=this.high>>>16,o=this.high&65535,s=this.low>>>16,i=this.low&65535,u=e.high>>>16,l=e.high&65535,a=e.low>>>16,c=e.low&65535,p=0,m=0,d=0,f=0;return f+=i*c,d+=f>>>16,f&=65535,d+=s*c,m+=d>>>16,d&=65535,d+=i*a,m+=d>>>16,d&=65535,m+=o*c,p+=m>>>16,m&=65535,m+=s*a,p+=m>>>16,m&=65535,m+=i*l,p+=m>>>16,m&=65535,p+=n*c+o*a+s*l+i*u,p&=65535,Se(d<<16|f,p<<16|m,this.unsigned)};U.mul=U.multiply;U.divide=function(e){if(wt(e)||(e=zt(e)),e.isZero())throw Error("division by zero");if(Pt){if(!this.unsigned&&this.high===-2147483648&&e.low===-1&&e.high===-1)return this;var t=(this.unsigned?Pt.div_u:Pt.div_s)(this.low,this.high,e.low,e.high);return Se(t,Pt.get_high(),this.unsigned)}if(this.isZero())return this.unsigned?kn:Ot;var n,o,s;if(this.unsigned){if(e.unsigned||(e=e.toUnsigned()),e.gt(this))return kn;if(e.gt(this.shru(1)))return _x;s=kn}else{if(this.eq(Ct)){if(e.eq(Po)||e.eq(Ef))return Ct;if(e.eq(Ct))return Po;var i=this.shr(1);return n=i.div(e).shl(1),n.eq(Ot)?e.isNegative()?Po:Ef:(o=this.sub(e.mul(n)),s=n.add(o.div(e)),s)}else if(e.eq(Ct))return this.unsigned?kn:Ot;if(this.isNegative())return e.isNegative()?this.neg().div(e.neg()):this.neg().div(e).neg();if(e.isNegative())return this.div(e.neg()).neg();s=Ot}for(o=this;o.gte(e);){n=Math.max(1,Math.floor(o.toNumber()/e.toNumber()));for(var u=Math.ceil(Math.log(n)/Math.LN2),l=u<=48?1:Ku(2,u-48),a=Mt(n),c=a.mul(e);c.isNegative()||c.gt(o);)n-=l,a=Mt(n,this.unsigned),c=a.mul(e);a.isZero()&&(a=Po),s=s.add(a),o=o.sub(c)}return s};U.div=U.divide;U.modulo=function(e){if(wt(e)||(e=zt(e)),Pt){var t=(this.unsigned?Pt.rem_u:Pt.rem_s)(this.low,this.high,e.low,e.high);return Se(t,Pt.get_high(),this.unsigned)}return this.sub(this.div(e).mul(e))};U.mod=U.modulo;U.rem=U.modulo;U.not=function(){return Se(~this.low,~this.high,this.unsigned)};U.and=function(e){return wt(e)||(e=zt(e)),Se(this.low&e.low,this.high&e.high,this.unsigned)};U.or=function(e){return wt(e)||(e=zt(e)),Se(this.low|e.low,this.high|e.high,this.unsigned)};U.xor=function(e){return wt(e)||(e=zt(e)),Se(this.low^e.low,this.high^e.high,this.unsigned)};U.shiftLeft=function(e){return wt(e)&&(e=e.toInt()),(e&=63)===0?this:e<32?Se(this.low<<e,this.high<<e|this.low>>>32-e,this.unsigned):Se(0,this.low<<e-32,this.unsigned)};U.shl=U.shiftLeft;U.shiftRight=function(e){return wt(e)&&(e=e.toInt()),(e&=63)===0?this:e<32?Se(this.low>>>e|this.high<<32-e,this.high>>e,this.unsigned):Se(this.high>>e-32,this.high>=0?0:-1,this.unsigned)};U.shr=U.shiftRight;U.shiftRightUnsigned=function(e){if(wt(e)&&(e=e.toInt()),e&=63,e===0)return this;var t=this.high;if(e<32){var n=this.low;return Se(n>>>e|t<<32-e,t>>>e,this.unsigned)}else return e===32?Se(t,0,this.unsigned):Se(t>>>e-32,0,this.unsigned)};U.shru=U.shiftRightUnsigned;U.shr_u=U.shiftRightUnsigned;U.toSigned=function(){return this.unsigned?Se(this.low,this.high,!1):this};U.toUnsigned=function(){return this.unsigned?this:Se(this.low,this.high,!0)};U.toBytes=function(e){return e?this.toBytesLE():this.toBytesBE()};U.toBytesLE=function(){var e=this.high,t=this.low;return[t&255,t>>>8&255,t>>>16&255,t>>>24,e&255,e>>>8&255,e>>>16&255,e>>>24]};U.toBytesBE=function(){var e=this.high,t=this.low;return[e>>>24,e>>>16&255,e>>>8&255,e&255,t>>>24,t>>>16&255,t>>>8&255,t&255]};ve.fromBytes=function(e,t,n){return n?ve.fromBytesLE(e,t):ve.fromBytesBE(e,t)};ve.fromBytesLE=function(e,t){return new ve(e[0]|e[1]<<8|e[2]<<16|e[3]<<24,e[4]|e[5]<<8|e[6]<<16|e[7]<<24,t)};ve.fromBytesBE=function(e,t){return new ve(e[4]<<24|e[5]<<16|e[6]<<8|e[7],e[0]<<24|e[1]<<16|e[2]<<8|e[3],t)}});var nb=ro(()=>{});var ob=ro(()=>{});var VT=ro((Tp,Og)=>{var Mg=(()=>{var r=typeof document<"u"&&document.currentScript?document.currentScript.src:void 0;return typeof __filename<"u"&&(r=r||__filename),(function(e){e=e||{};function t(){return ge.buffer!=Xe&&Ye(ge.buffer),si}function n(){return ge.buffer!=Xe&&Ye(ge.buffer),ai}function o(){return ge.buffer!=Xe&&Ye(ge.buffer),ii}function s(){return ge.buffer!=Xe&&Ye(ge.buffer),ui}function i(){return ge.buffer!=Xe&&Ye(ge.buffer),li}function u(){return ge.buffer!=Xe&&Ye(ge.buffer),ci}function l(){return ge.buffer!=Xe&&Ye(ge.buffer),pi}var a=typeof e<"u"?e:{},c,p;a.ready=new Promise(function(v,k){c=v,p=k});var m;typeof process<"u"&&process.listeners&&(m={uncaughtException:process.listeners("uncaughtException"),unhandledRejection:process.listeners("unhandledRejection")});var d=Object.assign({},a),f=[],h="./this.program",g=(v,k)=>{throw k},x=typeof window=="object",y=typeof importScripts=="function",w=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string",I=a.ENVIRONMENT_IS_PTHREAD||!1,_="";function $(v){return a.locateFile?a.locateFile(v,_):_+v}var A,F,O,B;function H(v){if(v instanceof Jr)return;ue("exiting due to exception: "+v)}if(w){var K=tn("fs"),ie=tn("path");y?_=ie.dirname(_)+"/":_=__dirname+"/",A=(k,L)=>(k=Yn(k)?new URL(k):ie.normalize(k),K.readFileSync(k,L?void 0:"utf8")),O=k=>{var L=A(k,!0);return L.buffer||(L=new Uint8Array(L)),L},F=(k,L,Z)=>{k=Yn(k)?new URL(k):ie.normalize(k),K.readFile(k,function(re,te){re?Z(re):L(te.buffer)})},process.argv.length>1&&(h=process.argv[1].replace(/\\/g,"/")),f=process.argv.slice(2),process.on("uncaughtException",function(k){if(!(k instanceof Jr))throw k}),process.on("unhandledRejection",function(k){throw k}),g=(k,L)=>{if(Qr())throw process.exitCode=k,L;H(L),process.exit(k)},a.inspect=function(){return"[Emscripten Module object]"};let v;try{v=tn("worker_threads")}catch(k){throw console.error('The "worker_threads" module is not supported in this node.js build - perhaps a newer version is needed?'),k}global.Worker=v.Worker}else(x||y)&&(y?_=self.location.href:typeof document<"u"&&document.currentScript&&(_=document.currentScript.src),typeof r<"u"&&r&&(_=r),_.indexOf("blob:")!==0?_=_.substr(0,_.replace(/[?#].*/,"").lastIndexOf("/")+1):_="",w||(A=v=>{var k=new XMLHttpRequest;return k.open("GET",v,!1),k.send(null),k.responseText},y&&(O=v=>{var k=new XMLHttpRequest;return k.open("GET",v,!1),k.responseType="arraybuffer",k.send(null),new Uint8Array(k.response)}),F=(v,k,L)=>{var Z=new XMLHttpRequest;Z.open("GET",v,!0),Z.responseType="arraybuffer",Z.onload=()=>{if(Z.status==200||Z.status==0&&Z.response){k(Z.response);return}L()},Z.onerror=L,Z.send(null)}),B=v=>document.title=v);w&&typeof performance>"u"&&(global.performance=tn("perf_hooks").performance);var de=console.log.bind(console),he=console.warn.bind(console);w&&(de=v=>K.writeSync(1,v+`
`),he=v=>K.writeSync(2,v+`
`));var Ie=a.print||de,ue=a.printErr||he;Object.assign(a,d),d=null,a.arguments&&(f=a.arguments),a.thisProgram&&(h=a.thisProgram),a.quit&&(g=a.quit);var ke=4,je=Atomics.load,He=Atomics.store,nt=Atomics.compareExchange,Fe;a.wasmBinary&&(Fe=a.wasmBinary);var Pe=a.noExitRuntime||!0;typeof WebAssembly!="object"&&Zr("no native wasm support detected");var ge,Dt,Et=!1,ir;function ys(v,k){v||Zr(k)}var Cs=typeof TextDecoder<"u"?new TextDecoder("utf8"):void 0;function Np(v,k,L){k>>>=0;for(var Z=k+L,re=k;v[re]&&!(re>=Z);)++re;if(re-k>16&&v.buffer&&Cs)return Cs.decode(v.buffer instanceof SharedArrayBuffer?v.slice(k,re):v.subarray(k,re));for(var te="";k<re;){var G=v[k++];if(!(G&128)){te+=String.fromCharCode(G);continue}var X=v[k++]&63;if((G&224)==192){te+=String.fromCharCode((G&31)<<6|X);continue}var Ae=v[k++]&63;if((G&240)==224?G=(G&15)<<12|X<<6|Ae:G=(G&7)<<18|X<<12|Ae<<6|v[k++]&63,G<65536)te+=String.fromCharCode(G);else{var Nt=G-65536;te+=String.fromCharCode(55296|Nt>>10,56320|Nt&1023)}}return te}function ri(v,k){return v>>>=0,v?Np(n(),v,k):""}function ni(v,k,L,Z){if(L>>>=0,!(Z>0))return 0;for(var re=L,te=L+Z-1,G=0;G<v.length;++G){var X=v.charCodeAt(G);if(X>=55296&&X<=57343){var Ae=v.charCodeAt(++G);X=65536+((X&1023)<<10)|Ae&1023}if(X<=127){if(L>=te)break;k[L++>>>0]=X}else if(X<=2047){if(L+1>=te)break;k[L++>>>0]=192|X>>6,k[L++>>>0]=128|X&63}else if(X<=65535){if(L+2>=te)break;k[L++>>>0]=224|X>>12,k[L++>>>0]=128|X>>6&63,k[L++>>>0]=128|X&63}else{if(L+3>=te)break;k[L++>>>0]=240|X>>18,k[L++>>>0]=128|X>>12&63,k[L++>>>0]=128|X>>6&63,k[L++>>>0]=128|X&63}}return k[L>>>0]=0,L-re}function oi(v,k,L){return ni(v,n(),k,L)}var Xe,si,ai,ii,Ap,ui,li,ci,pi;I&&(Xe=a.buffer);function Ye(v){Xe=v,a.HEAP8=si=new Int8Array(v),a.HEAP16=ii=new Int16Array(v),a.HEAP32=ui=new Int32Array(v),a.HEAPU8=ai=new Uint8Array(v),a.HEAPU16=Ap=new Uint16Array(v),a.HEAPU32=li=new Uint32Array(v),a.HEAPF32=ci=new Float32Array(v),a.HEAPF64=pi=new Float64Array(v)}var Kn=a.INITIAL_MEMORY||16777216;if(I)ge=a.wasmMemory,Xe=a.buffer;else if(a.wasmMemory)ge=a.wasmMemory;else if(ge=new WebAssembly.Memory({initial:Kn/65536,maximum:65536,shared:!0}),!(ge.buffer instanceof SharedArrayBuffer))throw ue("requested a shared WebAssembly.Memory but the returned buffer is not a SharedArrayBuffer, indicating that while the browser has SharedArrayBuffer it does not have WebAssembly threads support - you may need to set a flag"),w&&ue("(on node you may need: --experimental-wasm-threads --experimental-wasm-bulk-memory and/or recent version)"),Error("bad memory");ge&&(Xe=ge.buffer),Kn=Xe.byteLength,Ye(Xe);var kr,mi=[],di=[],Tr=[],$p=!1;function Qr(){return Pe}function jn(){if(a.preRun)for(typeof a.preRun=="function"&&(a.preRun=[a.preRun]);a.preRun.length;)Fp(a.preRun.shift());Is(mi)}function Qe(){$p=!0,!I&&Is(di)}function fi(){if(!I){if(a.postRun)for(typeof a.postRun=="function"&&(a.postRun=[a.postRun]);a.postRun.length;)Gg(a.postRun.shift());Is(Tr)}}function Fp(v){mi.unshift(v)}function Dp(v){di.unshift(v)}function Gg(v){Tr.unshift(v)}var Er=0,Xn=null,ur=null;function Pp(v){Er++,a.monitorRunDependencies&&a.monitorRunDependencies(Er)}function hi(v){if(Er--,a.monitorRunDependencies&&a.monitorRunDependencies(Er),Er==0&&(Xn!==null&&(clearInterval(Xn),Xn=null),ur)){var k=ur;ur=null,k()}}function Zr(v){a.onAbort&&a.onAbort(v),v="Aborted("+v+")",ue(v),Et=!0,ir=1,v+=". Build with -sASSERTIONS for more info.";var k=new WebAssembly.RuntimeError(v);throw p(k),k}var Mp="data:application/octet-stream;base64,";function gi(v){return v.startsWith(Mp)}function Yn(v){return v.startsWith("file://")}var Ze;Ze="tfjs-backend-wasm-threaded-simd.wasm",gi(Ze)||(Ze=$(Ze));function xi(v){try{if(v==Ze&&Fe)return new Uint8Array(Fe);if(O)return O(v);throw"both async and sync fetching of the wasm failed"}catch(k){Zr(k)}}function Op(){if(!Fe&&(x||y)){if(typeof fetch=="function"&&!Yn(Ze))return fetch(Ze,{credentials:"same-origin"}).then(function(v){if(!v.ok)throw"failed to load wasm binary file at '"+Ze+"'";return v.arrayBuffer()}).catch(function(){return xi(Ze)});if(F)return new Promise(function(v,k){F(Ze,function(L){v(new Uint8Array(L))},k)})}return Promise.resolve().then(function(){return xi(Ze)})}function Bp(){var v={env:Ni,wasi_snapshot_preview1:Ni};function k(G,X){var Ae=G.exports;if(a.asm=Ae,Kp(a.asm._emscripten_tls_init),kr=a.asm.__indirect_function_table,Dp(a.asm.__wasm_call_ctors),Dt=X,!I){var Nt=ee.unusedWorkers.length;ee.unusedWorkers.forEach(function(cr){ee.loadWasmModuleToWorker(cr,function(){--Nt||hi("wasm-instantiate")})})}}I||Pp("wasm-instantiate");function L(G){k(G.instance,G.module)}function Z(G){return Op().then(function(X){return WebAssembly.instantiate(X,v)}).then(function(X){return X}).then(G,function(X){ue("failed to asynchronously prepare wasm: "+X),Zr(X)})}function re(){return!Fe&&typeof WebAssembly.instantiateStreaming=="function"&&!gi(Ze)&&!Yn(Ze)&&!w&&typeof fetch=="function"?fetch(Ze,{credentials:"same-origin"}).then(function(G){var X=WebAssembly.instantiateStreaming(G,v);return X.then(L,function(Ae){return ue("wasm streaming compile failed: "+Ae),ue("falling back to ArrayBuffer instantiation"),Z(L)})}):Z(L)}if(a.instantiateWasm)try{var te=a.instantiateWasm(v,k);return te}catch(G){ue("Module.instantiateWasm callback failed with error: "+G),p(G)}return re().catch(p),{}}var zg,Hg,bi={};function Jr(v){this.name="ExitStatus",this.message="Program terminated with exit("+v+")",this.status=v}function Lp(v){var k=ee.pthreads[v];delete ee.pthreads[v],k.terminate(),cf(v),ee.runningWorkers.splice(ee.runningWorkers.indexOf(k),1),k.pthread_ptr=0}function Up(v){var k=ee.pthreads[v];k.postMessage({cmd:"cancel"})}function ws(v){var k=ee.pthreads[v];ys(k),ee.returnWorkerToPool(k)}function Wp(v){var k=ee.getNewWorker();if(!k)return 6;ee.runningWorkers.push(k),ee.pthreads[v.pthread_ptr]=k,k.pthread_ptr=v.pthread_ptr;var L={cmd:"run",start_routine:v.startRoutine,arg:v.arg,pthread_ptr:v.pthread_ptr};return k.runPthread=()=>{w&&k.ref(),k.postMessage(L,v.transferList),delete k.runPthread},k.loaded&&k.runPthread(),0}var yi={varargs:void 0,get:function(){yi.varargs+=4;var v=s()[yi.varargs-4>>>2];return v},getStr:function(v){var k=ri(v);return k}};function Ci(v){if(I)return Rr(1,1,v);ir=v,Qr()||(ee.terminateAllThreads(),a.onExit&&a.onExit(v),Et=!0),g(v,new Jr(v))}function Vp(v,k){if(ir=v,!k&&I)throw Ii(v),"unwind";Ci(v)}var wi=Vp;function Gp(v){if(v instanceof Jr||v=="unwind")return ir;g(1,v)}var ee={unusedWorkers:[],runningWorkers:[],tlsInitFunctions:[],pthreads:{},init:function(){I?ee.initWorker():ee.initMainThread()},initMainThread:function(){for(var v=8;v--;)ee.allocateUnusedWorker()},initWorker:function(){Pe=!1},setExitStatus:function(v){ir=v},terminateAllThreads:function(){for(var v of Object.values(ee.pthreads))ee.returnWorkerToPool(v);for(var v of ee.unusedWorkers)v.terminate();ee.unusedWorkers=[]},returnWorkerToPool:function(v){var k=v.pthread_ptr;delete ee.pthreads[k],ee.unusedWorkers.push(v),ee.runningWorkers.splice(ee.runningWorkers.indexOf(v),1),v.pthread_ptr=0,w&&v.unref(),cf(k)},receiveObjectTransfer:function(v){},threadInitTLS:function(){ee.tlsInitFunctions.forEach(v=>v())},loadWasmModuleToWorker:function(v,k){v.onmessage=te=>{var G=te.data,X=G.cmd;if(v.pthread_ptr&&(ee.currentProxiedOperationCallerThread=v.pthread_ptr),G.targetThread&&G.targetThread!=Mi()){var Ae=ee.pthreads[G.targetThread];Ae?Ae.postMessage(G,G.transferList):ue('Internal error! Worker sent a message "'+X+'" to target pthread '+G.targetThread+", but that thread no longer exists!"),ee.currentProxiedOperationCallerThread=void 0;return}X==="processProxyingQueue"?vs(G.queue):X==="spawnThread"?Wp(G):X==="cleanupThread"?ws(G.thread):X==="killThread"?Lp(G.thread):X==="cancelThread"?Up(G.thread):X==="loaded"?(v.loaded=!0,w&&v.unref(),k&&k(v),v.runPthread&&v.runPthread()):X==="print"?Ie("Thread "+G.threadId+": "+G.text):X==="printErr"?ue("Thread "+G.threadId+": "+G.text):X==="alert"?alert("Thread "+G.threadId+": "+G.text):G.target==="setimmediate"?v.postMessage(G):X==="callHandler"?a[G.handler](...G.args):X&&ue("worker sent an unknown command "+X),ee.currentProxiedOperationCallerThread=void 0},v.onerror=te=>{var G="worker sent an error!";throw ue(G+" "+te.filename+":"+te.lineno+": "+te.message),te},w&&(v.on("message",function(te){v.onmessage({data:te})}),v.on("error",function(te){v.onerror(te)}),v.on("detachedExit",function(){}));var L=[],Z=["onExit","onAbort","print","printErr"];for(var re of Z)a.hasOwnProperty(re)&&L.push(re);v.postMessage({cmd:"load",handlers:L,urlOrBlob:a.mainScriptUrlOrBlob||r,wasmMemory:ge,wasmModule:Dt})},allocateUnusedWorker:function(){var v,k=$("tfjs-backend-wasm-threaded-simd.worker.js");v=new Worker(k),ee.unusedWorkers.push(v)},getNewWorker:function(){return ee.unusedWorkers.length==0&&(ee.allocateUnusedWorker(),ee.loadWasmModuleToWorker(ee.unusedWorkers[0])),ee.unusedWorkers.pop()}};a.PThread=ee;function Is(v){for(;v.length>0;)v.shift()(a)}function zp(){var v=Mi(),k=s()[v+52>>>2],L=s()[v+56>>>2],Z=k-L;Qg(k,Z),Oi(k)}a.establishStackSpace=zp;function Ii(v){if(I)return Rr(2,0,v);try{wi(v)}catch(k){Gp(k)}}var Qn=[];function Hp(v){var k=Qn[v];return k||(v>=Qn.length&&(Qn.length=v+1),Qn[v]=k=kr.get(v)),k}function qp(v,k){var L=Hp(v)(k);Qr()?ee.setExitStatus(L):Yg(L)}a.invokeEntryPoint=qp;function Kp(v){ee.tlsInitFunctions.push(v)}function jp(v){Kg(v,!y,1,!x),ee.threadInitTLS()}function Xp(v){I?postMessage({cmd:"cleanupThread",thread:v}):ws(v)}function vi(v,k,L,Z){return I?Rr(3,1,v,k,L,Z):Si(v,k,L,Z)}function Si(v,k,L,Z){if(typeof SharedArrayBuffer>"u")return ue("Current environment does not support SharedArrayBuffer, pthreads are not available!"),6;var re=[],te=0;if(I&&(re.length===0||te))return vi(v,k,L,Z);if(te)return te;var G={startRoutine:L,pthread_ptr:v,arg:Z,transferList:re};return I?(G.cmd="spawnThread",postMessage(G,re),0):Wp(G)}function Yp(){return 65536}var Qp=!0;function Zp(){return Qp}function vs(v){Atomics.store(s(),v>>2,1),Mi()&&Xg(v),Atomics.compareExchange(s(),v>>2,1,0)}a.executeNotifiedProxyingQueue=vs;function Jp(v,k,L,Z){if(v==k)setTimeout(()=>vs(Z));else if(I)postMessage({targetThread:v,cmd:"processProxyingQueue",queue:Z});else{var re=ee.pthreads[v];if(!re)return;re.postMessage({cmd:"processProxyingQueue",queue:Z})}return 1}function em(v,k,L){return-1}function tm(){Zr("")}function en(v){en.shown||(en.shown={}),en.shown[v]||(en.shown[v]=1,w&&(v="warning: "+v),ue(v))}function rm(){w||y||en("Blocking on the main thread is very dangerous, see https://emscripten.org/docs/porting/pthreads.html#blocking-on-the-main-browser-thread")}function nm(){return Date.now()}function _i(){return 4294901760}function om(){return _i()}var Ss;w?Ss=()=>{var v=process.hrtime();return v[0]*1e3+v[1]/1e6}:Ss=()=>performance.timeOrigin+performance.now();function sm(v,k,L){n().copyWithin(v>>>0,k>>>0,k+L>>>0)}function am(){return w?tn("os").cpus().length:navigator.hardwareConcurrency}function im(v){var k=pf(),L=v();return Oi(k),L}function Rr(v,k){var L=arguments.length-2,Z=arguments;return im(()=>{for(var re=L,te=Bi(re*8),G=te>>3,X=0;X<L;X++){var Ae=Z[2+X];l()[G+X>>>0]=Ae}return jg(v,re,te,k)})}var _s=[];function um(v,k,L){_s.length=k;for(var Z=L>>3,re=0;re<k;re++)_s[re]=l()[Z+re>>>0];var te=v<0,G=te?bi[-v-1]:xm[v];return G.apply(null,_s)}function lm(v){try{return ge.grow(v-Xe.byteLength+65535>>>16),Ye(ge.buffer),1}catch{}}function cm(v){var k=n().length;if(v=v>>>0,v<=k)return!1;var L=_i();if(v>L)return!1;let Z=(Ae,Nt)=>Ae+(Nt-Ae%Nt)%Nt;for(var re=1;re<=4;re*=2){var te=k*(1+.2/re);te=Math.min(te,v+100663296);var G=Math.min(L,Z(Math.max(v,te),65536)),X=lm(G);if(X)return!0}return!1}function pm(){throw"unwind"}function ki(v){return I?Rr(4,1,v):52}function Ti(v,k,L,Z,re){return I?Rr(5,1,v,k,L,Z,re):70}var mm=[null,[],[]];function dm(v,k){var L=mm[v];k===0||k===10?((v===1?Ie:ue)(Np(L,0)),L.length=0):L.push(k)}function Ei(v,k,L,Z){if(I)return Rr(6,1,v,k,L,Z);for(var re=0,te=0;te<L;te++){var G=i()[k>>>2],X=i()[k+4>>>2];k+=8;for(var Ae=0;Ae<X;Ae++)dm(v,n()[G+Ae>>>0]);re+=X}return i()[Z>>>2]=re,0}function Ri(v){var k=a["_"+v];return k}function fm(v,k){t().set(v,k>>>0)}function hm(v,k,L,Z,re){var te={string:bt=>{var to=0;if(bt!=null&&bt!==0){var ex=(bt.length<<2)+1;to=Bi(ex),oi(bt,to,ex)}return to},array:bt=>{var to=Bi(bt.length);return fm(bt,to),to}};function G(bt){return k==="string"?ri(bt):k==="boolean"?!!bt:bt}var X=Ri(v),Ae=[],Nt=0;if(Z)for(var cr=0;cr<Z.length;cr++){var Jg=te[L[cr]];Jg?(Nt===0&&(Nt=pf()),Ae[cr]=Jg(Z[cr])):Ae[cr]=Z[cr]}var mf=X.apply(null,Ae);function NE(bt){return Nt!==0&&Oi(Nt),G(bt)}return mf=NE(mf),mf}function gm(v,k,L,Z){L=L||[];var re=L.every(G=>G==="number"||G==="boolean"),te=k!=="string";return te&&re&&!Z?Ri(v):function(){return hm(v,k,L,arguments,Z)}}ee.init();var xm=[null,Ci,Ii,vi,ki,Ti,Ei],Ni={__emscripten_init_main_thread_js:jp,__emscripten_thread_cleanup:Xp,__pthread_create_js:Si,_emscripten_default_pthread_stack_size:Yp,_emscripten_get_now_is_monotonic:Zp,_emscripten_notify_task_queue:Jp,_emscripten_set_offscreencanvas_size:em,abort:tm,emscripten_check_blocking_allowed:rm,emscripten_date_now:nm,emscripten_get_heap_max:om,emscripten_get_now:Ss,emscripten_memcpy_big:sm,emscripten_num_logical_cores:am,emscripten_receive_on_main_thread_js:um,emscripten_resize_heap:cm,emscripten_unwind_to_js_event_loop:pm,exit:wi,fd_close:ki,fd_seek:Ti,fd_write:Ei,memory:ge||a.wasmMemory},qg=Bp(),bm=a.___wasm_call_ctors=function(){return(bm=a.___wasm_call_ctors=a.asm.__wasm_call_ctors).apply(null,arguments)},ym=a._init=function(){return(ym=a._init=a.asm.init).apply(null,arguments)},Cm=a._init_with_threads_count=function(){return(Cm=a._init_with_threads_count=a.asm.init_with_threads_count).apply(null,arguments)},wm=a._get_threads_count=function(){return(wm=a._get_threads_count=a.asm.get_threads_count).apply(null,arguments)},Im=a._register_tensor=function(){return(Im=a._register_tensor=a.asm.register_tensor).apply(null,arguments)},vm=a._dispose_data=function(){return(vm=a._dispose_data=a.asm.dispose_data).apply(null,arguments)},Sm=a._dispose=function(){return(Sm=a._dispose=a.asm.dispose).apply(null,arguments)},_m=a._Abs=function(){return(_m=a._Abs=a.asm.Abs).apply(null,arguments)},km=a._Acos=function(){return(km=a._Acos=a.asm.Acos).apply(null,arguments)},Tm=a._Acosh=function(){return(Tm=a._Acosh=a.asm.Acosh).apply(null,arguments)},Em=a._Add=function(){return(Em=a._Add=a.asm.Add).apply(null,arguments)},Rm=a._AddN=function(){return(Rm=a._AddN=a.asm.AddN).apply(null,arguments)},Nm=a._All=function(){return(Nm=a._All=a.asm.All).apply(null,arguments)},Am=a._Any=function(){return(Am=a._Any=a.asm.Any).apply(null,arguments)},$m=a._ArgMax=function(){return($m=a._ArgMax=a.asm.ArgMax).apply(null,arguments)},Fm=a._ArgMin=function(){return(Fm=a._ArgMin=a.asm.ArgMin).apply(null,arguments)},Dm=a._Asin=function(){return(Dm=a._Asin=a.asm.Asin).apply(null,arguments)},Pm=a._Asinh=function(){return(Pm=a._Asinh=a.asm.Asinh).apply(null,arguments)},Mm=a._Atan=function(){return(Mm=a._Atan=a.asm.Atan).apply(null,arguments)},Om=a._Atan2=function(){return(Om=a._Atan2=a.asm.Atan2).apply(null,arguments)},Bm=a._Atanh=function(){return(Bm=a._Atanh=a.asm.Atanh).apply(null,arguments)},Lm=a._AvgPool=function(){return(Lm=a._AvgPool=a.asm.AvgPool).apply(null,arguments)},Um=a._AvgPool3D=function(){return(Um=a._AvgPool3D=a.asm.AvgPool3D).apply(null,arguments)},Wm=a._AvgPool3DGrad=function(){return(Wm=a._AvgPool3DGrad=a.asm.AvgPool3DGrad).apply(null,arguments)},Vm=a._AvgPoolGrad=function(){return(Vm=a._AvgPoolGrad=a.asm.AvgPoolGrad).apply(null,arguments)},Gm=a._BatchMatMul=function(){return(Gm=a._BatchMatMul=a.asm.BatchMatMul).apply(null,arguments)},zm=a._Bincount=function(){return(zm=a._Bincount=a.asm.Bincount).apply(null,arguments)},Hm=a._BitwiseAnd=function(){return(Hm=a._BitwiseAnd=a.asm.BitwiseAnd).apply(null,arguments)},qm=a._Ceil=function(){return(qm=a._Ceil=a.asm.Ceil).apply(null,arguments)},Km=a._ClipByValue=function(){return(Km=a._ClipByValue=a.asm.ClipByValue).apply(null,arguments)},jm=a._Conv2D=function(){return(jm=a._Conv2D=a.asm.Conv2D).apply(null,arguments)},Xm=a._Conv2DBackpropInput=function(){return(Xm=a._Conv2DBackpropInput=a.asm.Conv2DBackpropInput).apply(null,arguments)},Ym=a._Conv3D=function(){return(Ym=a._Conv3D=a.asm.Conv3D).apply(null,arguments)},Qm=a._Conv3DBackpropFilterV2=function(){return(Qm=a._Conv3DBackpropFilterV2=a.asm.Conv3DBackpropFilterV2).apply(null,arguments)},Zm=a._Conv3DBackpropInputV2=function(){return(Zm=a._Conv3DBackpropInputV2=a.asm.Conv3DBackpropInputV2).apply(null,arguments)},Jm=a._Cos=function(){return(Jm=a._Cos=a.asm.Cos).apply(null,arguments)},ed=a._Cosh=function(){return(ed=a._Cosh=a.asm.Cosh).apply(null,arguments)},td=a._CropAndResize=function(){return(td=a._CropAndResize=a.asm.CropAndResize).apply(null,arguments)},rd=a._Cumprod=function(){return(rd=a._Cumprod=a.asm.Cumprod).apply(null,arguments)},nd=a._Cumsum=function(){return(nd=a._Cumsum=a.asm.Cumsum).apply(null,arguments)},od=a._DenseBincount=function(){return(od=a._DenseBincount=a.asm.DenseBincount).apply(null,arguments)},sd=a._DepthToSpace=function(){return(sd=a._DepthToSpace=a.asm.DepthToSpace).apply(null,arguments)},ad=a._DepthwiseConv2dNative=function(){return(ad=a._DepthwiseConv2dNative=a.asm.DepthwiseConv2dNative).apply(null,arguments)},id=a._Diag=function(){return(id=a._Diag=a.asm.Diag).apply(null,arguments)},ud=a._Dilation2D=function(){return(ud=a._Dilation2D=a.asm.Dilation2D).apply(null,arguments)},ld=a._Dilation2DBackpropFilter=function(){return(ld=a._Dilation2DBackpropFilter=a.asm.Dilation2DBackpropFilter).apply(null,arguments)},cd=a._Dilation2DBackpropInput=function(){return(cd=a._Dilation2DBackpropInput=a.asm.Dilation2DBackpropInput).apply(null,arguments)},pd=a._Elu=function(){return(pd=a._Elu=a.asm.Elu).apply(null,arguments)},md=a._EluGrad=function(){return(md=a._EluGrad=a.asm.EluGrad).apply(null,arguments)},dd=a._Equal=function(){return(dd=a._Equal=a.asm.Equal).apply(null,arguments)},fd=a._Erf=function(){return(fd=a._Erf=a.asm.Erf).apply(null,arguments)},hd=a._Exp=function(){return(hd=a._Exp=a.asm.Exp).apply(null,arguments)},gd=a._Expm1=function(){return(gd=a._Expm1=a.asm.Expm1).apply(null,arguments)},xd=a._FlipLeftRight=function(){return(xd=a._FlipLeftRight=a.asm.FlipLeftRight).apply(null,arguments)},bd=a._Floor=function(){return(bd=a._Floor=a.asm.Floor).apply(null,arguments)},yd=a._FloorDiv=function(){return(yd=a._FloorDiv=a.asm.FloorDiv).apply(null,arguments)},Cd=a._FusedBatchNorm=function(){return(Cd=a._FusedBatchNorm=a.asm.FusedBatchNorm).apply(null,arguments)},wd=a._FusedConv2D=function(){return(wd=a._FusedConv2D=a.asm.FusedConv2D).apply(null,arguments)},Id=a._FusedDepthwiseConv2D=function(){return(Id=a._FusedDepthwiseConv2D=a.asm.FusedDepthwiseConv2D).apply(null,arguments)},vd=a._Gather=function(){return(vd=a._Gather=a.asm.Gather).apply(null,arguments)},Sd=a._GatherNd=function(){return(Sd=a._GatherNd=a.asm.GatherNd).apply(null,arguments)},_d=a._Greater=function(){return(_d=a._Greater=a.asm.Greater).apply(null,arguments)},kd=a._GreaterEqual=function(){return(kd=a._GreaterEqual=a.asm.GreaterEqual).apply(null,arguments)},Td=a._IsFinite=function(){return(Td=a._IsFinite=a.asm.IsFinite).apply(null,arguments)},Ed=a._IsInf=function(){return(Ed=a._IsInf=a.asm.IsInf).apply(null,arguments)},Rd=a._IsNan=function(){return(Rd=a._IsNan=a.asm.IsNan).apply(null,arguments)},Nd=a._LRN=function(){return(Nd=a._LRN=a.asm.LRN).apply(null,arguments)},Ad=a._LRNGrad=function(){return(Ad=a._LRNGrad=a.asm.LRNGrad).apply(null,arguments)},$d=a._LeakyRelu=function(){return($d=a._LeakyRelu=a.asm.LeakyRelu).apply(null,arguments)},Fd=a._Less=function(){return(Fd=a._Less=a.asm.Less).apply(null,arguments)},Dd=a._LessEqual=function(){return(Dd=a._LessEqual=a.asm.LessEqual).apply(null,arguments)},Pd=a._LinSpace=function(){return(Pd=a._LinSpace=a.asm.LinSpace).apply(null,arguments)},Md=a._Log=function(){return(Md=a._Log=a.asm.Log).apply(null,arguments)},Od=a._Log1p=function(){return(Od=a._Log1p=a.asm.Log1p).apply(null,arguments)},Bd=a._LogicalAnd=function(){return(Bd=a._LogicalAnd=a.asm.LogicalAnd).apply(null,arguments)},Ld=a._LogicalNot=function(){return(Ld=a._LogicalNot=a.asm.LogicalNot).apply(null,arguments)},Ud=a._LogicalOr=function(){return(Ud=a._LogicalOr=a.asm.LogicalOr).apply(null,arguments)},Wd=a._LogicalXor=function(){return(Wd=a._LogicalXor=a.asm.LogicalXor).apply(null,arguments)},Vd=a._Max=function(){return(Vd=a._Max=a.asm.Max).apply(null,arguments)},Gd=a._MaxPool=function(){return(Gd=a._MaxPool=a.asm.MaxPool).apply(null,arguments)},zd=a._MaxPool3D=function(){return(zd=a._MaxPool3D=a.asm.MaxPool3D).apply(null,arguments)},Hd=a._MaxPool3DGrad=function(){return(Hd=a._MaxPool3DGrad=a.asm.MaxPool3DGrad).apply(null,arguments)},qd=a._MaxPoolGrad=function(){return(qd=a._MaxPoolGrad=a.asm.MaxPoolGrad).apply(null,arguments)},Kd=a._MaxPoolWithArgmax=function(){return(Kd=a._MaxPoolWithArgmax=a.asm.MaxPoolWithArgmax).apply(null,arguments)},jd=a._Maximum=function(){return(jd=a._Maximum=a.asm.Maximum).apply(null,arguments)},Xd=a._Mean=function(){return(Xd=a._Mean=a.asm.Mean).apply(null,arguments)},Yd=a._Min=function(){return(Yd=a._Min=a.asm.Min).apply(null,arguments)},Qd=a._Minimum=function(){return(Qd=a._Minimum=a.asm.Minimum).apply(null,arguments)},Zd=a._MirrorPad=function(){return(Zd=a._MirrorPad=a.asm.MirrorPad).apply(null,arguments)},Jd=a._Mod=function(){return(Jd=a._Mod=a.asm.Mod).apply(null,arguments)},ef=a._Multinomial=function(){return(ef=a._Multinomial=a.asm.Multinomial).apply(null,arguments)},tf=a._Multiply=function(){return(tf=a._Multiply=a.asm.Multiply).apply(null,arguments)},rf=a._Neg=function(){return(rf=a._Neg=a.asm.Neg).apply(null,arguments)},nf=a._NonMaxSuppressionV3=function(){return(nf=a._NonMaxSuppressionV3=a.asm.NonMaxSuppressionV3).apply(null,arguments)},of=a._NonMaxSuppressionV4=function(){return(of=a._NonMaxSuppressionV4=a.asm.NonMaxSuppressionV4).apply(null,arguments)},Ai=a._NonMaxSuppressionV5=function(){return(Ai=a._NonMaxSuppressionV5=a.asm.NonMaxSuppressionV5).apply(null,arguments)},$i=a._NotEqual=function(){return($i=a._NotEqual=a.asm.NotEqual).apply(null,arguments)},ks=a._OneHot=function(){return(ks=a._OneHot=a.asm.OneHot).apply(null,arguments)},sf=a._PadV2=function(){return(sf=a._PadV2=a.asm.PadV2).apply(null,arguments)},af=a._Pow=function(){return(af=a._Pow=a.asm.Pow).apply(null,arguments)},Zn=a._Prelu=function(){return(Zn=a._Prelu=a.asm.Prelu).apply(null,arguments)},Fi=a._Prod=function(){return(Fi=a._Prod=a.asm.Prod).apply(null,arguments)},Jn=a._RealDiv=function(){return(Jn=a._RealDiv=a.asm.RealDiv).apply(null,arguments)},eo=a._Reciprocal=function(){return(eo=a._Reciprocal=a.asm.Reciprocal).apply(null,arguments)},uf=a._Relu=function(){return(uf=a._Relu=a.asm.Relu).apply(null,arguments)},R=a._Relu6=function(){return(R=a._Relu6=a.asm.Relu6).apply(null,arguments)},M=a._ResizeBilinear=function(){return(M=a._ResizeBilinear=a.asm.ResizeBilinear).apply(null,arguments)},Q=a._ResizeBilinearGrad=function(){return(Q=a._ResizeBilinearGrad=a.asm.ResizeBilinearGrad).apply(null,arguments)},ce=a._ResizeNearestNeighbor=function(){return(ce=a._ResizeNearestNeighbor=a.asm.ResizeNearestNeighbor).apply(null,arguments)},Te=a._ResizeNearestNeighborGrad=function(){return(Te=a._ResizeNearestNeighborGrad=a.asm.ResizeNearestNeighborGrad).apply(null,arguments)},Ee=a._Reverse=function(){return(Ee=a._Reverse=a.asm.Reverse).apply(null,arguments)},ae=a._RotateWithOffset=function(){return(ae=a._RotateWithOffset=a.asm.RotateWithOffset).apply(null,arguments)},se=a._Round=function(){return(se=a._Round=a.asm.Round).apply(null,arguments)},Le=a._Rsqrt=function(){return(Le=a._Rsqrt=a.asm.Rsqrt).apply(null,arguments)},Rt=a._ScatterNd=function(){return(Rt=a._ScatterNd=a.asm.ScatterNd).apply(null,arguments)},lr=a._SearchSorted=function(){return(lr=a._SearchSorted=a.asm.SearchSorted).apply(null,arguments)},Di=a._SelectV2=function(){return(Di=a._SelectV2=a.asm.SelectV2).apply(null,arguments)},Ts=a._Selu=function(){return(Ts=a._Selu=a.asm.Selu).apply(null,arguments)},lf=a._Sigmoid=function(){return(lf=a._Sigmoid=a.asm.Sigmoid).apply(null,arguments)},ot=a._Sign=function(){return(ot=a._Sign=a.asm.Sign).apply(null,arguments)},Nr=a._Sin=function(){return(Nr=a._Sin=a.asm.Sin).apply(null,arguments)},Pi=a._Sinh=function(){return(Pi=a._Sinh=a.asm.Sinh).apply(null,arguments)},ZT=a._Softmax=function(){return(ZT=a._Softmax=a.asm.Softmax).apply(null,arguments)},JT=a._Softplus=function(){return(JT=a._Softplus=a.asm.Softplus).apply(null,arguments)},eE=a._SparseFillEmptyRows=function(){return(eE=a._SparseFillEmptyRows=a.asm.SparseFillEmptyRows).apply(null,arguments)},tE=a._SparseReshape=function(){return(tE=a._SparseReshape=a.asm.SparseReshape).apply(null,arguments)},rE=a._SparseSegmentReduction=function(){return(rE=a._SparseSegmentReduction=a.asm.SparseSegmentReduction).apply(null,arguments)},nE=a._SparseToDense=function(){return(nE=a._SparseToDense=a.asm.SparseToDense).apply(null,arguments)},oE=a._Sqrt=function(){return(oE=a._Sqrt=a.asm.Sqrt).apply(null,arguments)},sE=a._Square=function(){return(sE=a._Square=a.asm.Square).apply(null,arguments)},aE=a._SquaredDifference=function(){return(aE=a._SquaredDifference=a.asm.SquaredDifference).apply(null,arguments)},iE=a._Step=function(){return(iE=a._Step=a.asm.Step).apply(null,arguments)},uE=a._StridedSlice=function(){return(uE=a._StridedSlice=a.asm.StridedSlice).apply(null,arguments)},lE=a._Sub=function(){return(lE=a._Sub=a.asm.Sub).apply(null,arguments)},cE=a._Sum=function(){return(cE=a._Sum=a.asm.Sum).apply(null,arguments)},pE=a._Tan=function(){return(pE=a._Tan=a.asm.Tan).apply(null,arguments)},mE=a._Tanh=function(){return(mE=a._Tanh=a.asm.Tanh).apply(null,arguments)},dE=a._TensorScatterUpdate=function(){return(dE=a._TensorScatterUpdate=a.asm.TensorScatterUpdate).apply(null,arguments)},fE=a._Tile=function(){return(fE=a._Tile=a.asm.Tile).apply(null,arguments)},hE=a._TopK=function(){return(hE=a._TopK=a.asm.TopK).apply(null,arguments)},gE=a._Transform=function(){return(gE=a._Transform=a.asm.Transform).apply(null,arguments)},xE=a._Transpose=function(){return(xE=a._Transpose=a.asm.Transpose).apply(null,arguments)},bE=a.__FusedMatMul=function(){return(bE=a.__FusedMatMul=a.asm._FusedMatMul).apply(null,arguments)},yE=a._malloc=function(){return(yE=a._malloc=a.asm.malloc).apply(null,arguments)},CE=a._free=function(){return(CE=a._free=a.asm.free).apply(null,arguments)},wE=a.__emscripten_tls_init=function(){return(wE=a.__emscripten_tls_init=a.asm._emscripten_tls_init).apply(null,arguments)},Mi=a._pthread_self=function(){return(Mi=a._pthread_self=a.asm.pthread_self).apply(null,arguments)},IE=a.___errno_location=function(){return(IE=a.___errno_location=a.asm.__errno_location).apply(null,arguments)},Kg=a.__emscripten_thread_init=function(){return(Kg=a.__emscripten_thread_init=a.asm._emscripten_thread_init).apply(null,arguments)},vE=a.__emscripten_thread_crashed=function(){return(vE=a.__emscripten_thread_crashed=a.asm._emscripten_thread_crashed).apply(null,arguments)},SE=a._emscripten_main_thread_process_queued_calls=function(){return(SE=a._emscripten_main_thread_process_queued_calls=a.asm.emscripten_main_thread_process_queued_calls).apply(null,arguments)},_E=a._emscripten_main_browser_thread_id=function(){return(_E=a._emscripten_main_browser_thread_id=a.asm.emscripten_main_browser_thread_id).apply(null,arguments)},jg=a._emscripten_run_in_main_runtime_thread_js=function(){return(jg=a._emscripten_run_in_main_runtime_thread_js=a.asm.emscripten_run_in_main_runtime_thread_js).apply(null,arguments)},kE=a._emscripten_dispatch_to_thread_=function(){return(kE=a._emscripten_dispatch_to_thread_=a.asm.emscripten_dispatch_to_thread_).apply(null,arguments)},Xg=a.__emscripten_proxy_execute_task_queue=function(){return(Xg=a.__emscripten_proxy_execute_task_queue=a.asm._emscripten_proxy_execute_task_queue).apply(null,arguments)},cf=a.__emscripten_thread_free_data=function(){return(cf=a.__emscripten_thread_free_data=a.asm._emscripten_thread_free_data).apply(null,arguments)},Yg=a.__emscripten_thread_exit=function(){return(Yg=a.__emscripten_thread_exit=a.asm._emscripten_thread_exit).apply(null,arguments)},Qg=a._emscripten_stack_set_limits=function(){return(Qg=a._emscripten_stack_set_limits=a.asm.emscripten_stack_set_limits).apply(null,arguments)},pf=a.stackSave=function(){return(pf=a.stackSave=a.asm.stackSave).apply(null,arguments)},Oi=a.stackRestore=function(){return(Oi=a.stackRestore=a.asm.stackRestore).apply(null,arguments)},Bi=a.stackAlloc=function(){return(Bi=a.stackAlloc=a.asm.stackAlloc).apply(null,arguments)},TE=a.dynCall_iijjiiii=function(){return(TE=a.dynCall_iijjiiii=a.asm.dynCall_iijjiiii).apply(null,arguments)},EE=a.dynCall_jiji=function(){return(EE=a.dynCall_jiji=a.asm.dynCall_jiji).apply(null,arguments)};a.keepRuntimeAlive=Qr,a.wasmMemory=ge,a.cwrap=gm,a.ExitStatus=Jr,a.PThread=ee;var Li;ur=function v(){Li||Zg(),Li||(ur=v)};function Zg(v){if(v=v||f,Er>0)return;if(I){c(a),Qe(),startWorker(a);return}if(jn(),Er>0)return;function k(){Li||(Li=!0,a.calledRun=!0,!Et&&(Qe(),c(a),a.onRuntimeInitialized&&a.onRuntimeInitialized(),fi()))}a.setStatus?(a.setStatus("Running..."),setTimeout(function(){setTimeout(function(){a.setStatus("")},1),k()},1)):k()}if(a.preInit)for(typeof a.preInit=="function"&&(a.preInit=[a.preInit]);a.preInit.length>0;)a.preInit.pop()();Zg();var Ui;m&&(Ui={uncaughtException:process.listeners("uncaughtException").filter(function(v){return!m.uncaughtException.indexOf(v)>-1}),unhandledRejection:process.listeners("unhandledRejection").filter(function(v){return!m.unhandledRejection.indexOf(v)>-1})});var Wi;if(typeof WasmBackendModule<"u")Wi=WasmBackendModule;else if(typeof e<"u")Wi=e;else throw new Error("Could not find wasm module in post.js");if(Ui){var RE=Wi._dispose;Wi._dispose=function(){RE(),Ui.uncaughtException.forEach(function(v){process.removeListener("uncaughtException",v)}),Ui.unhandledRejection.forEach(function(v){process.removeListener("unhandledRejection",v)})}}return e.ready})})();typeof Tp=="object"&&typeof Og=="object"?Og.exports=Mg:typeof define=="function"&&define.amd?define([],function(){return Mg}):typeof Tp=="object"&&(Tp.WasmBackendModuleThreadedSimd=Mg)});var zT=ro((NRe,GT)=>{GT.exports.wasmWorkerContents=`"use strict";var Module={};var ENVIRONMENT_IS_NODE=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string";if(ENVIRONMENT_IS_NODE){var nodeWorkerThreads=require("worker_threads");var parentPort=nodeWorkerThreads.parentPort;parentPort.on("message",data=>onmessage({data:data}));var fs=require("fs");Object.assign(global,{self:global,require:require,Module:Module,location:{href:__filename},Worker:nodeWorkerThreads.Worker,importScripts:function(f){(0,eval)(fs.readFileSync(f,"utf8")+"//# sourceURL="+f)},postMessage:function(msg){parentPort.postMessage(msg)},performance:global.performance||{now:function(){return Date.now()}}})}var initializedJS=false;var pendingNotifiedProxyingQueues=[];function threadPrintErr(){var text=Array.prototype.slice.call(arguments).join(" ");if(ENVIRONMENT_IS_NODE){fs.writeSync(2,text+"
");return}console.error(text)}function threadAlert(){var text=Array.prototype.slice.call(arguments).join(" ");postMessage({cmd:"alert",text:text,threadId:Module["_pthread_self"]()})}var err=threadPrintErr;self.alert=threadAlert;Module["instantiateWasm"]=(info,receiveInstance)=>{var instance=new WebAssembly.Instance(Module["wasmModule"],info);receiveInstance(instance);Module["wasmModule"]=null;return instance.exports};self.onunhandledrejection=e=>{throw e.reason??e};self.startWorker=instance=>{Module=instance;postMessage({"cmd":"loaded"})};self.onmessage=e=>{try{if(e.data.cmd==="load"){Module["wasmModule"]=e.data.wasmModule;for(const handler of e.data.handlers){Module[handler]=function(){postMessage({cmd:"callHandler",handler:handler,args:[...arguments]})}}Module["wasmMemory"]=e.data.wasmMemory;Module["buffer"]=Module["wasmMemory"].buffer;Module["ENVIRONMENT_IS_PTHREAD"]=true;if(typeof e.data.urlOrBlob=="string"){importScripts(e.data.urlOrBlob)}else{var objectUrl=URL.createObjectURL(e.data.urlOrBlob);importScripts(objectUrl);URL.revokeObjectURL(objectUrl)}WasmBackendModuleThreadedSimd(Module)}else if(e.data.cmd==="run"){Module["__emscripten_thread_init"](e.data.pthread_ptr,0,0,1);Module["establishStackSpace"]();Module["PThread"].receiveObjectTransfer(e.data);Module["PThread"].threadInitTLS();if(!initializedJS){pendingNotifiedProxyingQueues.forEach(queue=>{Module["executeNotifiedProxyingQueue"](queue)});pendingNotifiedProxyingQueues=[];initializedJS=true}try{Module["invokeEntryPoint"](e.data.start_routine,e.data.arg)}catch(ex){if(ex!="unwind"){if(ex instanceof Module["ExitStatus"]){if(Module["keepRuntimeAlive"]()){}else{Module["__emscripten_thread_exit"](ex.status)}}else{throw ex}}}}else if(e.data.cmd==="cancel"){if(Module["_pthread_self"]()){Module["__emscripten_thread_exit"](-1)}}else if(e.data.target==="setimmediate"){}else if(e.data.cmd==="processProxyingQueue"){if(initializedJS){Module["executeNotifiedProxyingQueue"](e.data.queue)}else{pendingNotifiedProxyingQueues.push(e.data.queue)}}else if(e.data.cmd){err("worker.js received unknown command "+e.data.cmd);err(e.data)}}catch(ex){if(Module["__emscripten_thread_crashed"]){Module["__emscripten_thread_crashed"]()}throw ex}};`});var HT=ro((Ep,Lg)=>{var Bg=(()=>{var r=typeof document<"u"&&document.currentScript?document.currentScript.src:void 0;return typeof __filename<"u"&&(r=r||__filename),(function(e){e=e||{};var t=typeof e<"u"?e:{},n,o;t.ready=new Promise(function(R,M){n=R,o=M});var s;typeof process<"u"&&process.listeners&&(s={uncaughtException:process.listeners("uncaughtException"),unhandledRejection:process.listeners("unhandledRejection")});var i=Object.assign({},t),u=[],l="./this.program",a=(R,M)=>{throw M},c=typeof window=="object",p=typeof importScripts=="function",m=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string",d="";function f(R){return t.locateFile?t.locateFile(R,d):d+R}var h,g,x,y;function w(R){if(R instanceof Xn)return;A("exiting due to exception: "+R)}if(m){var I=tn("fs"),_=tn("path");p?d=_.dirname(d)+"/":d=__dirname+"/",h=(R,M)=>(R=jn(R)?new URL(R):_.normalize(R),I.readFileSync(R,M?void 0:"utf8")),x=R=>{var M=h(R,!0);return M.buffer||(M=new Uint8Array(M)),M},g=(R,M,Q)=>{R=jn(R)?new URL(R):_.normalize(R),I.readFile(R,function(ce,Te){ce?Q(ce):M(Te.buffer)})},process.argv.length>1&&(l=process.argv[1].replace(/\\/g,"/")),u=process.argv.slice(2),process.on("uncaughtException",function(R){if(!(R instanceof Xn))throw R}),process.on("unhandledRejection",function(R){throw R}),a=(R,M)=>{if(ai())throw process.exitCode=R,M;w(M),process.exit(R)},t.inspect=function(){return"[Emscripten Module object]"}}else(c||p)&&(p?d=self.location.href:typeof document<"u"&&document.currentScript&&(d=document.currentScript.src),r&&(d=r),d.indexOf("blob:")!==0?d=d.substr(0,d.replace(/[?#].*/,"").lastIndexOf("/")+1):d="",h=R=>{var M=new XMLHttpRequest;return M.open("GET",R,!1),M.send(null),M.responseText},p&&(x=R=>{var M=new XMLHttpRequest;return M.open("GET",R,!1),M.responseType="arraybuffer",M.send(null),new Uint8Array(M.response)}),g=(R,M,Q)=>{var ce=new XMLHttpRequest;ce.open("GET",R,!0),ce.responseType="arraybuffer",ce.onload=()=>{if(ce.status==200||ce.status==0&&ce.response){M(ce.response);return}Q()},ce.onerror=Q,ce.send(null)},y=R=>document.title=R);var $=t.print||console.log.bind(console),A=t.printErr||console.warn.bind(console);Object.assign(t,i),i=null,t.arguments&&(u=t.arguments),t.thisProgram&&(l=t.thisProgram),t.quit&&(a=t.quit);var F=4,O;t.wasmBinary&&(O=t.wasmBinary);var B=t.noExitRuntime||!0;typeof WebAssembly!="object"&&Tr("no native wasm support detected");var H,K=!1,ie;function de(R,M){R||Tr(M)}var he=typeof TextDecoder<"u"?new TextDecoder("utf8"):void 0;function Ie(R,M,Q){M>>>=0;for(var ce=M+Q,Te=M;R[Te]&&!(Te>=ce);)++Te;if(Te-M>16&&R.buffer&&he)return he.decode(R.subarray(M,Te));for(var Ee="";M<Te;){var ae=R[M++];if(!(ae&128)){Ee+=String.fromCharCode(ae);continue}var se=R[M++]&63;if((ae&224)==192){Ee+=String.fromCharCode((ae&31)<<6|se);continue}var Le=R[M++]&63;if((ae&240)==224?ae=(ae&15)<<12|se<<6|Le:ae=(ae&7)<<18|se<<12|Le<<6|R[M++]&63,ae<65536)Ee+=String.fromCharCode(ae);else{var Rt=ae-65536;Ee+=String.fromCharCode(55296|Rt>>10,56320|Rt&1023)}}return Ee}function ue(R,M){return R>>>=0,R?Ie(Fe,R,M):""}function ke(R,M,Q,ce){if(Q>>>=0,!(ce>0))return 0;for(var Te=Q,Ee=Q+ce-1,ae=0;ae<R.length;++ae){var se=R.charCodeAt(ae);if(se>=55296&&se<=57343){var Le=R.charCodeAt(++ae);se=65536+((se&1023)<<10)|Le&1023}if(se<=127){if(Q>=Ee)break;M[Q++>>>0]=se}else if(se<=2047){if(Q+1>=Ee)break;M[Q++>>>0]=192|se>>6,M[Q++>>>0]=128|se&63}else if(se<=65535){if(Q+2>=Ee)break;M[Q++>>>0]=224|se>>12,M[Q++>>>0]=128|se>>6&63,M[Q++>>>0]=128|se&63}else{if(Q+3>=Ee)break;M[Q++>>>0]=240|se>>18,M[Q++>>>0]=128|se>>12&63,M[Q++>>>0]=128|se>>6&63,M[Q++>>>0]=128|se&63}}return M[Q>>>0]=0,Q-Te}function je(R,M,Q){return ke(R,Fe,M,Q)}var He,nt,Fe,Pe,ge,Dt,Et,ir,ys;function Cs(R){He=R,t.HEAP8=nt=new Int8Array(R),t.HEAP16=Pe=new Int16Array(R),t.HEAP32=Dt=new Int32Array(R),t.HEAPU8=Fe=new Uint8Array(R),t.HEAPU16=ge=new Uint16Array(R),t.HEAPU32=Et=new Uint32Array(R),t.HEAPF32=ir=new Float32Array(R),t.HEAPF64=ys=new Float64Array(R)}var Np=t.INITIAL_MEMORY||16777216,ri,ni=[],oi=[],Xe=[],si=!1;function ai(){return B}function ii(){if(t.preRun)for(typeof t.preRun=="function"&&(t.preRun=[t.preRun]);t.preRun.length;)li(t.preRun.shift());ur(ni)}function Ap(){si=!0,ur(oi)}function ui(){if(t.postRun)for(typeof t.postRun=="function"&&(t.postRun=[t.postRun]);t.postRun.length;)pi(t.postRun.shift());ur(Xe)}function li(R){ni.unshift(R)}function ci(R){oi.unshift(R)}function pi(R){Xe.unshift(R)}var Ye=0,Kn=null,kr=null;function mi(R){Ye++,t.monitorRunDependencies&&t.monitorRunDependencies(Ye)}function di(R){if(Ye--,t.monitorRunDependencies&&t.monitorRunDependencies(Ye),Ye==0&&(Kn!==null&&(clearInterval(Kn),Kn=null),kr)){var M=kr;kr=null,M()}}function Tr(R){t.onAbort&&t.onAbort(R),R="Aborted("+R+")",A(R),K=!0,ie=1,R+=". Build with -sASSERTIONS for more info.";var M=new WebAssembly.RuntimeError(R);throw o(M),M}var $p="data:application/octet-stream;base64,";function Qr(R){return R.startsWith($p)}function jn(R){return R.startsWith("file://")}var Qe;Qe="tfjs-backend-wasm.wasm",Qr(Qe)||(Qe=f(Qe));function fi(R){try{if(R==Qe&&O)return new Uint8Array(O);if(x)return x(R);throw"both async and sync fetching of the wasm failed"}catch(M){Tr(M)}}function Fp(){if(!O&&(c||p)){if(typeof fetch=="function"&&!jn(Qe))return fetch(Qe,{credentials:"same-origin"}).then(function(R){if(!R.ok)throw"failed to load wasm binary file at '"+Qe+"'";return R.arrayBuffer()}).catch(function(){return fi(Qe)});if(g)return new Promise(function(R,M){g(Qe,function(Q){R(new Uint8Array(Q))},M)})}return Promise.resolve().then(function(){return fi(Qe)})}function Dp(){var R={env:ws,wasi_snapshot_preview1:ws};function M(ae,se){var Le=ae.exports;t.asm=Le,H=t.asm.memory,Cs(H.buffer),ri=t.asm.__indirect_function_table,ci(t.asm.__wasm_call_ctors),di("wasm-instantiate")}mi("wasm-instantiate");function Q(ae){M(ae.instance)}function ce(ae){return Fp().then(function(se){return WebAssembly.instantiate(se,R)}).then(function(se){return se}).then(ae,function(se){A("failed to asynchronously prepare wasm: "+se),Tr(se)})}function Te(){return!O&&typeof WebAssembly.instantiateStreaming=="function"&&!Qr(Qe)&&!jn(Qe)&&!m&&typeof fetch=="function"?fetch(Qe,{credentials:"same-origin"}).then(function(ae){var se=WebAssembly.instantiateStreaming(ae,R);return se.then(Q,function(Le){return A("wasm streaming compile failed: "+Le),A("falling back to ArrayBuffer instantiation"),ce(Q)})}):ce(Q)}if(t.instantiateWasm)try{var Ee=t.instantiateWasm(R,M);return Ee}catch(ae){A("Module.instantiateWasm callback failed with error: "+ae),o(ae)}return Te().catch(o),{}}var Gg,Er;function Xn(R){this.name="ExitStatus",this.message="Program terminated with exit("+R+")",this.status=R}function ur(R){for(;R.length>0;)R.shift()(t)}function Pp(){Tr("")}function hi(){return 4294901760}function Zr(){return hi()}function Mp(R,M,Q){Fe.copyWithin(R>>>0,M>>>0,M+Q>>>0)}function gi(R){try{return H.grow(R-He.byteLength+65535>>>16),Cs(H.buffer),1}catch{}}function Yn(R){var M=Fe.length;R=R>>>0;var Q=hi();if(R>Q)return!1;let ce=(Le,Rt)=>Le+(Rt-Le%Rt)%Rt;for(var Te=1;Te<=4;Te*=2){var Ee=M*(1+.2/Te);Ee=Math.min(Ee,R+100663296);var ae=Math.min(Q,ce(Math.max(R,Ee),65536)),se=gi(ae);if(se)return!0}return!1}var Ze={varargs:void 0,get:function(){Ze.varargs+=4;var R=Dt[Ze.varargs-4>>>2];return R},getStr:function(R){var M=ue(R);return M}};function xi(R){return 52}function Op(R,M,Q,ce,Te){return 70}var Bp=[null,[],[]];function zg(R,M){var Q=Bp[R];M===0||M===10?((R===1?$:A)(Ie(Q,0)),Q.length=0):Q.push(M)}function Hg(R,M,Q,ce){for(var Te=0,Ee=0;Ee<Q;Ee++){var ae=Et[M>>>2],se=Et[M+4>>>2];M+=8;for(var Le=0;Le<se;Le++)zg(R,Fe[ae+Le>>>0]);Te+=se}return Et[ce>>>2]=Te,0}function bi(R){var M=t["_"+R];return M}function Jr(R,M){nt.set(R,M>>>0)}function Lp(R,M,Q,ce,Te){var Ee={string:ot=>{var Nr=0;if(ot!=null&&ot!==0){var Pi=(ot.length<<2)+1;Nr=ks(Pi),je(ot,Nr,Pi)}return Nr},array:ot=>{var Nr=ks(ot.length);return Jr(ot,Nr),Nr}};function ae(ot){return M==="string"?ue(ot):M==="boolean"?!!ot:ot}var se=bi(R),Le=[],Rt=0;if(ce)for(var lr=0;lr<ce.length;lr++){var Di=Ee[Q[lr]];Di?(Rt===0&&(Rt=Ai()),Le[lr]=Di(ce[lr])):Le[lr]=ce[lr]}var Ts=se.apply(null,Le);function lf(ot){return Rt!==0&&$i(Rt),ae(ot)}return Ts=lf(Ts),Ts}function Up(R,M,Q,ce){Q=Q||[];var Te=Q.every(ae=>ae==="number"||ae==="boolean"),Ee=M!=="string";return Ee&&Te&&!ce?bi(R):function(){return Lp(R,M,Q,arguments,ce)}}var ws={abort:Pp,emscripten_get_heap_max:Zr,emscripten_memcpy_big:Mp,emscripten_resize_heap:Yn,fd_close:xi,fd_seek:Op,fd_write:Hg},Wp=Dp(),yi=t.___wasm_call_ctors=function(){return(yi=t.___wasm_call_ctors=t.asm.__wasm_call_ctors).apply(null,arguments)},Ci=t._init=function(){return(Ci=t._init=t.asm.init).apply(null,arguments)},Vp=t._init_with_threads_count=function(){return(Vp=t._init_with_threads_count=t.asm.init_with_threads_count).apply(null,arguments)},wi=t._get_threads_count=function(){return(wi=t._get_threads_count=t.asm.get_threads_count).apply(null,arguments)},Gp=t._register_tensor=function(){return(Gp=t._register_tensor=t.asm.register_tensor).apply(null,arguments)},ee=t._dispose_data=function(){return(ee=t._dispose_data=t.asm.dispose_data).apply(null,arguments)},Is=t._dispose=function(){return(Is=t._dispose=t.asm.dispose).apply(null,arguments)},zp=t._Abs=function(){return(zp=t._Abs=t.asm.Abs).apply(null,arguments)},Ii=t._Acos=function(){return(Ii=t._Acos=t.asm.Acos).apply(null,arguments)},Qn=t._Acosh=function(){return(Qn=t._Acosh=t.asm.Acosh).apply(null,arguments)},Hp=t._Add=function(){return(Hp=t._Add=t.asm.Add).apply(null,arguments)},qp=t._AddN=function(){return(qp=t._AddN=t.asm.AddN).apply(null,arguments)},Kp=t._All=function(){return(Kp=t._All=t.asm.All).apply(null,arguments)},jp=t._Any=function(){return(jp=t._Any=t.asm.Any).apply(null,arguments)},Xp=t._ArgMax=function(){return(Xp=t._ArgMax=t.asm.ArgMax).apply(null,arguments)},vi=t._ArgMin=function(){return(vi=t._ArgMin=t.asm.ArgMin).apply(null,arguments)},Si=t._Asin=function(){return(Si=t._Asin=t.asm.Asin).apply(null,arguments)},Yp=t._Asinh=function(){return(Yp=t._Asinh=t.asm.Asinh).apply(null,arguments)},Qp=t._Atan=function(){return(Qp=t._Atan=t.asm.Atan).apply(null,arguments)},Zp=t._Atan2=function(){return(Zp=t._Atan2=t.asm.Atan2).apply(null,arguments)},vs=t._Atanh=function(){return(vs=t._Atanh=t.asm.Atanh).apply(null,arguments)},Jp=t._AvgPool=function(){return(Jp=t._AvgPool=t.asm.AvgPool).apply(null,arguments)},em=t._AvgPool3D=function(){return(em=t._AvgPool3D=t.asm.AvgPool3D).apply(null,arguments)},tm=t._AvgPool3DGrad=function(){return(tm=t._AvgPool3DGrad=t.asm.AvgPool3DGrad).apply(null,arguments)},en=t._AvgPoolGrad=function(){return(en=t._AvgPoolGrad=t.asm.AvgPoolGrad).apply(null,arguments)},rm=t._BatchMatMul=function(){return(rm=t._BatchMatMul=t.asm.BatchMatMul).apply(null,arguments)},nm=t._Bincount=function(){return(nm=t._Bincount=t.asm.Bincount).apply(null,arguments)},_i=t._BitwiseAnd=function(){return(_i=t._BitwiseAnd=t.asm.BitwiseAnd).apply(null,arguments)},om=t._Ceil=function(){return(om=t._Ceil=t.asm.Ceil).apply(null,arguments)},Ss=t._ClipByValue=function(){return(Ss=t._ClipByValue=t.asm.ClipByValue).apply(null,arguments)},sm=t._Conv2D=function(){return(sm=t._Conv2D=t.asm.Conv2D).apply(null,arguments)},am=t._Conv2DBackpropInput=function(){return(am=t._Conv2DBackpropInput=t.asm.Conv2DBackpropInput).apply(null,arguments)},im=t._Conv3D=function(){return(im=t._Conv3D=t.asm.Conv3D).apply(null,arguments)},Rr=t._Conv3DBackpropFilterV2=function(){return(Rr=t._Conv3DBackpropFilterV2=t.asm.Conv3DBackpropFilterV2).apply(null,arguments)},_s=t._Conv3DBackpropInputV2=function(){return(_s=t._Conv3DBackpropInputV2=t.asm.Conv3DBackpropInputV2).apply(null,arguments)},um=t._Cos=function(){return(um=t._Cos=t.asm.Cos).apply(null,arguments)},lm=t._Cosh=function(){return(lm=t._Cosh=t.asm.Cosh).apply(null,arguments)},cm=t._CropAndResize=function(){return(cm=t._CropAndResize=t.asm.CropAndResize).apply(null,arguments)},pm=t._Cumprod=function(){return(pm=t._Cumprod=t.asm.Cumprod).apply(null,arguments)},ki=t._Cumsum=function(){return(ki=t._Cumsum=t.asm.Cumsum).apply(null,arguments)},Ti=t._DenseBincount=function(){return(Ti=t._DenseBincount=t.asm.DenseBincount).apply(null,arguments)},mm=t._DepthToSpace=function(){return(mm=t._DepthToSpace=t.asm.DepthToSpace).apply(null,arguments)},dm=t._DepthwiseConv2dNative=function(){return(dm=t._DepthwiseConv2dNative=t.asm.DepthwiseConv2dNative).apply(null,arguments)},Ei=t._Diag=function(){return(Ei=t._Diag=t.asm.Diag).apply(null,arguments)},Ri=t._Dilation2D=function(){return(Ri=t._Dilation2D=t.asm.Dilation2D).apply(null,arguments)},fm=t._Dilation2DBackpropFilter=function(){return(fm=t._Dilation2DBackpropFilter=t.asm.Dilation2DBackpropFilter).apply(null,arguments)},hm=t._Dilation2DBackpropInput=function(){return(hm=t._Dilation2DBackpropInput=t.asm.Dilation2DBackpropInput).apply(null,arguments)},gm=t._Elu=function(){return(gm=t._Elu=t.asm.Elu).apply(null,arguments)},xm=t._EluGrad=function(){return(xm=t._EluGrad=t.asm.EluGrad).apply(null,arguments)},Ni=t._Equal=function(){return(Ni=t._Equal=t.asm.Equal).apply(null,arguments)},qg=t._Erf=function(){return(qg=t._Erf=t.asm.Erf).apply(null,arguments)},bm=t._Exp=function(){return(bm=t._Exp=t.asm.Exp).apply(null,arguments)},ym=t._Expm1=function(){return(ym=t._Expm1=t.asm.Expm1).apply(null,arguments)},Cm=t._FlipLeftRight=function(){return(Cm=t._FlipLeftRight=t.asm.FlipLeftRight).apply(null,arguments)},wm=t._Floor=function(){return(wm=t._Floor=t.asm.Floor).apply(null,arguments)},Im=t._FloorDiv=function(){return(Im=t._FloorDiv=t.asm.FloorDiv).apply(null,arguments)},vm=t._FusedBatchNorm=function(){return(vm=t._FusedBatchNorm=t.asm.FusedBatchNorm).apply(null,arguments)},Sm=t._FusedConv2D=function(){return(Sm=t._FusedConv2D=t.asm.FusedConv2D).apply(null,arguments)},_m=t._FusedDepthwiseConv2D=function(){return(_m=t._FusedDepthwiseConv2D=t.asm.FusedDepthwiseConv2D).apply(null,arguments)},km=t._Gather=function(){return(km=t._Gather=t.asm.Gather).apply(null,arguments)},Tm=t._GatherNd=function(){return(Tm=t._GatherNd=t.asm.GatherNd).apply(null,arguments)},Em=t._Greater=function(){return(Em=t._Greater=t.asm.Greater).apply(null,arguments)},Rm=t._GreaterEqual=function(){return(Rm=t._GreaterEqual=t.asm.GreaterEqual).apply(null,arguments)},Nm=t._IsFinite=function(){return(Nm=t._IsFinite=t.asm.IsFinite).apply(null,arguments)},Am=t._IsInf=function(){return(Am=t._IsInf=t.asm.IsInf).apply(null,arguments)},$m=t._IsNan=function(){return($m=t._IsNan=t.asm.IsNan).apply(null,arguments)},Fm=t._LRN=function(){return(Fm=t._LRN=t.asm.LRN).apply(null,arguments)},Dm=t._LRNGrad=function(){return(Dm=t._LRNGrad=t.asm.LRNGrad).apply(null,arguments)},Pm=t._LeakyRelu=function(){return(Pm=t._LeakyRelu=t.asm.LeakyRelu).apply(null,arguments)},Mm=t._Less=function(){return(Mm=t._Less=t.asm.Less).apply(null,arguments)},Om=t._LessEqual=function(){return(Om=t._LessEqual=t.asm.LessEqual).apply(null,arguments)},Bm=t._LinSpace=function(){return(Bm=t._LinSpace=t.asm.LinSpace).apply(null,arguments)},Lm=t._Log=function(){return(Lm=t._Log=t.asm.Log).apply(null,arguments)},Um=t._Log1p=function(){return(Um=t._Log1p=t.asm.Log1p).apply(null,arguments)},Wm=t._LogicalAnd=function(){return(Wm=t._LogicalAnd=t.asm.LogicalAnd).apply(null,arguments)},Vm=t._LogicalNot=function(){return(Vm=t._LogicalNot=t.asm.LogicalNot).apply(null,arguments)},Gm=t._LogicalOr=function(){return(Gm=t._LogicalOr=t.asm.LogicalOr).apply(null,arguments)},zm=t._LogicalXor=function(){return(zm=t._LogicalXor=t.asm.LogicalXor).apply(null,arguments)},Hm=t._Max=function(){return(Hm=t._Max=t.asm.Max).apply(null,arguments)},qm=t._MaxPool=function(){return(qm=t._MaxPool=t.asm.MaxPool).apply(null,arguments)},Km=t._MaxPool3D=function(){return(Km=t._MaxPool3D=t.asm.MaxPool3D).apply(null,arguments)},jm=t._MaxPool3DGrad=function(){return(jm=t._MaxPool3DGrad=t.asm.MaxPool3DGrad).apply(null,arguments)},Xm=t._MaxPoolGrad=function(){return(Xm=t._MaxPoolGrad=t.asm.MaxPoolGrad).apply(null,arguments)},Ym=t._MaxPoolWithArgmax=function(){return(Ym=t._MaxPoolWithArgmax=t.asm.MaxPoolWithArgmax).apply(null,arguments)},Qm=t._Maximum=function(){return(Qm=t._Maximum=t.asm.Maximum).apply(null,arguments)},Zm=t._Mean=function(){return(Zm=t._Mean=t.asm.Mean).apply(null,arguments)},Jm=t._Min=function(){return(Jm=t._Min=t.asm.Min).apply(null,arguments)},ed=t._Minimum=function(){return(ed=t._Minimum=t.asm.Minimum).apply(null,arguments)},td=t._MirrorPad=function(){return(td=t._MirrorPad=t.asm.MirrorPad).apply(null,arguments)},rd=t._Mod=function(){return(rd=t._Mod=t.asm.Mod).apply(null,arguments)},nd=t._Multinomial=function(){return(nd=t._Multinomial=t.asm.Multinomial).apply(null,arguments)},od=t._Multiply=function(){return(od=t._Multiply=t.asm.Multiply).apply(null,arguments)},sd=t._Neg=function(){return(sd=t._Neg=t.asm.Neg).apply(null,arguments)},ad=t._NonMaxSuppressionV3=function(){return(ad=t._NonMaxSuppressionV3=t.asm.NonMaxSuppressionV3).apply(null,arguments)},id=t._NonMaxSuppressionV4=function(){return(id=t._NonMaxSuppressionV4=t.asm.NonMaxSuppressionV4).apply(null,arguments)},ud=t._NonMaxSuppressionV5=function(){return(ud=t._NonMaxSuppressionV5=t.asm.NonMaxSuppressionV5).apply(null,arguments)},ld=t._NotEqual=function(){return(ld=t._NotEqual=t.asm.NotEqual).apply(null,arguments)},cd=t._OneHot=function(){return(cd=t._OneHot=t.asm.OneHot).apply(null,arguments)},pd=t._PadV2=function(){return(pd=t._PadV2=t.asm.PadV2).apply(null,arguments)},md=t._Pow=function(){return(md=t._Pow=t.asm.Pow).apply(null,arguments)},dd=t._Prelu=function(){return(dd=t._Prelu=t.asm.Prelu).apply(null,arguments)},fd=t._Prod=function(){return(fd=t._Prod=t.asm.Prod).apply(null,arguments)},hd=t._RealDiv=function(){return(hd=t._RealDiv=t.asm.RealDiv).apply(null,arguments)},gd=t._Reciprocal=function(){return(gd=t._Reciprocal=t.asm.Reciprocal).apply(null,arguments)},xd=t._Relu=function(){return(xd=t._Relu=t.asm.Relu).apply(null,arguments)},bd=t._Relu6=function(){return(bd=t._Relu6=t.asm.Relu6).apply(null,arguments)},yd=t._ResizeBilinear=function(){return(yd=t._ResizeBilinear=t.asm.ResizeBilinear).apply(null,arguments)},Cd=t._ResizeBilinearGrad=function(){return(Cd=t._ResizeBilinearGrad=t.asm.ResizeBilinearGrad).apply(null,arguments)},wd=t._ResizeNearestNeighbor=function(){return(wd=t._ResizeNearestNeighbor=t.asm.ResizeNearestNeighbor).apply(null,arguments)},Id=t._ResizeNearestNeighborGrad=function(){return(Id=t._ResizeNearestNeighborGrad=t.asm.ResizeNearestNeighborGrad).apply(null,arguments)},vd=t._Reverse=function(){return(vd=t._Reverse=t.asm.Reverse).apply(null,arguments)},Sd=t._RotateWithOffset=function(){return(Sd=t._RotateWithOffset=t.asm.RotateWithOffset).apply(null,arguments)},_d=t._Round=function(){return(_d=t._Round=t.asm.Round).apply(null,arguments)},kd=t._Rsqrt=function(){return(kd=t._Rsqrt=t.asm.Rsqrt).apply(null,arguments)},Td=t._ScatterNd=function(){return(Td=t._ScatterNd=t.asm.ScatterNd).apply(null,arguments)},Ed=t._SearchSorted=function(){return(Ed=t._SearchSorted=t.asm.SearchSorted).apply(null,arguments)},Rd=t._SelectV2=function(){return(Rd=t._SelectV2=t.asm.SelectV2).apply(null,arguments)},Nd=t._Selu=function(){return(Nd=t._Selu=t.asm.Selu).apply(null,arguments)},Ad=t._Sigmoid=function(){return(Ad=t._Sigmoid=t.asm.Sigmoid).apply(null,arguments)},$d=t._Sign=function(){return($d=t._Sign=t.asm.Sign).apply(null,arguments)},Fd=t._Sin=function(){return(Fd=t._Sin=t.asm.Sin).apply(null,arguments)},Dd=t._Sinh=function(){return(Dd=t._Sinh=t.asm.Sinh).apply(null,arguments)},Pd=t._Softmax=function(){return(Pd=t._Softmax=t.asm.Softmax).apply(null,arguments)},Md=t._Softplus=function(){return(Md=t._Softplus=t.asm.Softplus).apply(null,arguments)},Od=t._SparseFillEmptyRows=function(){return(Od=t._SparseFillEmptyRows=t.asm.SparseFillEmptyRows).apply(null,arguments)},Bd=t._SparseReshape=function(){return(Bd=t._SparseReshape=t.asm.SparseReshape).apply(null,arguments)},Ld=t._SparseSegmentReduction=function(){return(Ld=t._SparseSegmentReduction=t.asm.SparseSegmentReduction).apply(null,arguments)},Ud=t._SparseToDense=function(){return(Ud=t._SparseToDense=t.asm.SparseToDense).apply(null,arguments)},Wd=t._Sqrt=function(){return(Wd=t._Sqrt=t.asm.Sqrt).apply(null,arguments)},Vd=t._Square=function(){return(Vd=t._Square=t.asm.Square).apply(null,arguments)},Gd=t._SquaredDifference=function(){return(Gd=t._SquaredDifference=t.asm.SquaredDifference).apply(null,arguments)},zd=t._Step=function(){return(zd=t._Step=t.asm.Step).apply(null,arguments)},Hd=t._StridedSlice=function(){return(Hd=t._StridedSlice=t.asm.StridedSlice).apply(null,arguments)},qd=t._Sub=function(){return(qd=t._Sub=t.asm.Sub).apply(null,arguments)},Kd=t._Sum=function(){return(Kd=t._Sum=t.asm.Sum).apply(null,arguments)},jd=t._Tan=function(){return(jd=t._Tan=t.asm.Tan).apply(null,arguments)},Xd=t._Tanh=function(){return(Xd=t._Tanh=t.asm.Tanh).apply(null,arguments)},Yd=t._TensorScatterUpdate=function(){return(Yd=t._TensorScatterUpdate=t.asm.TensorScatterUpdate).apply(null,arguments)},Qd=t._Tile=function(){return(Qd=t._Tile=t.asm.Tile).apply(null,arguments)},Zd=t._TopK=function(){return(Zd=t._TopK=t.asm.TopK).apply(null,arguments)},Jd=t._Transform=function(){return(Jd=t._Transform=t.asm.Transform).apply(null,arguments)},ef=t._Transpose=function(){return(ef=t._Transpose=t.asm.Transpose).apply(null,arguments)},tf=t.__FusedMatMul=function(){return(tf=t.__FusedMatMul=t.asm._FusedMatMul).apply(null,arguments)},rf=t._malloc=function(){return(rf=t._malloc=t.asm.malloc).apply(null,arguments)},nf=t._free=function(){return(nf=t._free=t.asm.free).apply(null,arguments)},of=t.___errno_location=function(){return(of=t.___errno_location=t.asm.__errno_location).apply(null,arguments)},Ai=t.stackSave=function(){return(Ai=t.stackSave=t.asm.stackSave).apply(null,arguments)},$i=t.stackRestore=function(){return($i=t.stackRestore=t.asm.stackRestore).apply(null,arguments)},ks=t.stackAlloc=function(){return(ks=t.stackAlloc=t.asm.stackAlloc).apply(null,arguments)},sf=t.dynCall_iijjiiii=function(){return(sf=t.dynCall_iijjiiii=t.asm.dynCall_iijjiiii).apply(null,arguments)},af=t.dynCall_jiji=function(){return(af=t.dynCall_jiji=t.asm.dynCall_jiji).apply(null,arguments)};t.cwrap=Up;var Zn;kr=function R(){Zn||Fi(),Zn||(kr=R)};function Fi(R){if(R=R||u,Ye>0||(ii(),Ye>0))return;function M(){Zn||(Zn=!0,t.calledRun=!0,!K&&(Ap(),n(t),t.onRuntimeInitialized&&t.onRuntimeInitialized(),ui()))}t.setStatus?(t.setStatus("Running..."),setTimeout(function(){setTimeout(function(){t.setStatus("")},1),M()},1)):M()}if(t.preInit)for(typeof t.preInit=="function"&&(t.preInit=[t.preInit]);t.preInit.length>0;)t.preInit.pop()();Fi();var Jn;s&&(Jn={uncaughtException:process.listeners("uncaughtException").filter(function(R){return!s.uncaughtException.indexOf(R)>-1}),unhandledRejection:process.listeners("unhandledRejection").filter(function(R){return!s.unhandledRejection.indexOf(R)>-1})});var eo;if(typeof e<"u")eo=e;else if(typeof WasmBackendModuleThreadedSimd<"u")eo=WasmBackendModuleThreadedSimd;else throw new Error("Could not find wasm module in post.js");if(Jn){var uf=eo._dispose;eo._dispose=function(){uf(),Jn.uncaughtException.forEach(function(R){process.removeListener("uncaughtException",R)}),Jn.unhandledRejection.forEach(function(R){process.removeListener("unhandledRejection",R)})}}return e.ready})})();typeof Ep=="object"&&typeof Lg=="object"?Lg.exports=Bg:typeof define=="function"&&define.amd?define([],function(){return Bg}):typeof Ep=="object"&&(Ep.WasmBackendModule=Bg)});var rn=class{constructor(e,t){this.backend=e,this.dataMover=t,this.data=new WeakMap,this.dataIdsCount=0}get(e){return this.data.has(e)||this.dataMover.moveData(this.backend,e),this.data.get(e)}set(e,t){this.dataIdsCount++,this.data.set(e,t)}has(e){return this.data.has(e)}delete(e){return this.dataIdsCount--,this.data.delete(e)}numDataIds(){return this.dataIdsCount}},pr=class{refCount(e){return yt("refCount")}incRef(e){return yt("incRef")}timerAvailable(){return!0}time(e){return yt("time")}read(e){return yt("read")}readSync(e){return yt("readSync")}readToGPU(e,t){return yt("readToGPU")}numDataIds(){return yt("numDataIds")}disposeData(e,t){return yt("disposeData")}write(e,t,n){return yt("write")}move(e,t,n,o,s){return yt("move")}createTensorFromGPUData(e,t,n){return yt("createTensorFromGPUData")}memory(){return yt("memory")}floatPrecision(){return yt("floatPrecision")}epsilon(){return this.floatPrecision()===32?1e-7:1e-4}dispose(){return yt("dispose")}};function yt(r){throw new Error(`'${r}' not yet implemented or not found in the registry. This kernel may not be supported by the tfjs backend you have chosen`)}function tx(r){let e=r.length,t=0;for(;e>0;)t=Math.random()*e|0,e--,Gi(r,e,t)}function OE(r,e){if(r.length!==e.length)throw new Error(`Array sizes must match to be shuffled together First array length was ${r.length}Second array length was ${e.length}`);let t=r.length,n=0;for(;t>0;)n=Math.random()*t|0,t--,Gi(r,t,n),Gi(e,t,n)}function no(r,e,t){return Math.max(r,Math.min(e,t))}function BE(r){return r%2===0?r:r+1}function Gi(r,e,t){let n=r[e];r[e]=r[t],r[t]=n}function LE(r){let e=0;for(let t=0;t<r.length;t++)e+=r[t];return e}function UE(r,e){let t=Math.random();return e*t+(1-t)*r}function WE(r,e){let t=0;for(let n=0;n<r.length;n++){let o=Number(r[n])-Number(e[n]);t+=o*o}return t}function E(r,e){if(!r)throw new Error(typeof e=="string"?e:e())}function zi(r,e,t=""){E(oo(r,e),()=>t+` Shapes ${r} and ${e} must match`)}function ff(r){E(r!=null,()=>"The input to the tensor constructor must be a non-null value.")}function $e(r){if(r.length===0)return 1;let e=r[0];for(let t=1;t<r.length;t++)e*=r[t];return e}function VE(r){return r.length===0}function GE(r,e){if(r===e)return!0;if(r==null||e==null||r.length!==e.length)return!1;for(let t=0;t<r.length;t++)if(r[t]!==null&&e[t]!==null&&r[t]!==e[t])return!1;return!0}function oo(r,e){if(r===e)return!0;if(r==null||e==null||r.length!==e.length)return!1;for(let t=0;t<r.length;t++)if(r[t]!==e[t])return!1;return!0}function Es(r){return r%1===0}function zE(r){if(Math.tanh!=null)return Math.tanh(r);if(r===1/0)return 1;if(r===-1/0)return-1;{let e=Math.exp(2*r);return(e-1)/(e+1)}}function HE(r){let e=Math.ceil(Math.sqrt(r));return[e,Math.ceil(r/e)]}function qE(r){let e=new Uint32Array(r);for(let t=0;t<r;++t)e[t]=t;return tx(e),e}function on(r,e){return e<=r.length?r:r+" ".repeat(e-r.length)}function KE(r,e=o=>0,t,n){return new Promise((o,s)=>{let i=0,u=()=>{if(r()){o();return}i++;let l=e(i);if(t!=null&&i>=t){s();return}n!=null?n(u,l):setTimeout(u,l)};u()})}function jE(r,e){let t=1,n=-1;for(let s=0;s<r.length;++s)if(r[s]>=0)t*=r[s];else if(r[s]===-1){if(n!==-1)throw Error(`Shapes can only have 1 implicit size. Found -1 at dim ${n} and dim ${s}`);n=s}else if(r[s]<0)throw Error(`Shapes can not be < 0. Found ${r[s]} at dim ${s}`);if(n===-1){if(e>0&&e!==t)throw Error(`Size(${e}) must match the product of shape ${r}`);return r}if(t===0)throw Error(`Cannot infer the missing size in [${r}] when there are 0 elements`);if(e%t!==0)throw Error(`The implicit shape can't be a fractional number. Got ${e} / ${t}`);let o=r.slice();return o[n]=e/t,o}function Hi(r,e){let t=e.length;return r=r==null?e.map((n,o)=>o):[].concat(r),E(r.every(n=>n>=-t&&n<t),()=>`All values in axis param must be in range [-${t}, ${t}) but got axis ${r}`),E(r.every(n=>Es(n)),()=>`All values in axis param must be integers but got axis ${r}`),r.map(n=>n<0?t+n:n)}function hf(r,e){let t=[],n=[],o=e!=null&&Array.isArray(e)&&e.length===0,s=e==null||o?null:Hi(e,r).sort(),i=0;for(let u=0;u<r.length;++u){if(s!=null){if(s[i]===u&&r[u]!==1)throw new Error(`Can't squeeze axis ${u} since its dim '${r[u]}' is not 1`);(s[i]==null||s[i]>u)&&r[u]===1&&(t.push(r[u]),n.push(u)),s[i]<=u&&i++}r[u]!==1&&(t.push(r[u]),n.push(u))}return{newShape:t,keptDims:n}}function XE(r,e){return qi(r,e)}function qi(r,e){let t=null;if(r==null||r==="float32")t=new Float32Array(e);else if(r==="int32")t=new Int32Array(e);else if(r==="bool")t=new Uint8Array(e);else if(r==="string")t=new Array(e);else throw new Error(`Unknown data type ${r}`);return t}function gf(r,e){for(let t=0;t<r.length;t++){let n=r[t];if(isNaN(n)||!isFinite(n))throw Error(`A tensor of type ${e} being uploaded contains ${n}.`)}}function xf(r){return r==="bool"||r==="complex64"||r==="float32"||r==="int32"||r==="string"}function YE(r,e){return!(e==="complex64"||e==="float32"&&r!=="complex64"||e==="int32"&&r!=="float32"&&r!=="complex64"||e==="bool"&&r==="bool")}function so(r){if(r==="float32"||r==="int32")return 4;if(r==="complex64")return 8;if(r==="bool")return 1;throw new Error(`Unknown dtype ${r}`)}function bf(r){if(r==null)return 0;let e=0;return r.forEach(t=>e+=t.length),e}function ao(r){return typeof r=="string"||r instanceof String}function rx(r){return typeof r=="boolean"}function nx(r){return typeof r=="number"}function Ar(r){return Array.isArray(r)?Ar(r[0]):r instanceof Float32Array?"float32":r instanceof Int32Array||r instanceof Uint8Array||r instanceof Uint8ClampedArray?"int32":nx(r)?"float32":ao(r)?"string":rx(r)?"bool":"float32"}function io(r){return!!(r&&r.constructor&&r.call&&r.apply)}function uo(r,e){for(let t=e;t<r;++t)if(r%t===0)return t;return r}function Zt(r){let e=r.length;if(e<2)return[];let t=new Array(e-1);t[e-2]=r[e-1];for(let n=e-3;n>=0;--n)t[n]=t[n+1]*r[n+1];return t}function ox(r,e,t,n=!1){let o=new Array;if(e.length===1){let s=e[0]*(n?2:1);for(let i=0;i<s;i++)o[i]=t[r+i]}else{let s=e[0],i=e.slice(1),u=i.reduce((l,a)=>l*a)*(n?2:1);for(let l=0;l<s;l++)o[l]=ox(r+l*u,i,t,n)}return o}function nn(r,e,t=!1){if(r.length===0)return e[0];let n=r.reduce((o,s)=>o*s)*(t?2:1);if(n===0)return[];if(n!==e.length)throw new Error(`[${r}] does not match the input size ${e.length}${t?" for a complex tensor":""}.`);return ox(0,r,e,t)}function QE(r,e){if(Array.isArray(r))return r;if(e==="float32")return r instanceof Float32Array?r:new Float32Array(r);if(e==="int32")return r instanceof Int32Array?r:new Int32Array(r);if(e==="bool"||e==="string")return Uint8Array.from(new Int32Array(r));throw new Error(`Unknown dtype ${e}`)}function yf(r,e){let t=lo(r,e);for(let n=0;n<t.length;n++)t[n]=1;return t}function lo(r,e){if(e==null||e==="float32"||e==="complex64")return new Float32Array(r);if(e==="int32")return new Int32Array(r);if(e==="bool")return new Uint8Array(r);throw new Error(`Unknown data type ${e}`)}function ZE(r,e){let t=r.reduce((n,o)=>n*o,1);if(e==null||e==="float32")return nn(r,new Float32Array(t));if(e==="int32")return nn(r,new Int32Array(t));if(e==="bool")return nn(r,new Uint8Array(t));throw new Error(`Unknown data type ${e}`)}function Gt(r){r.forEach(e=>{E(Number.isInteger(e)&&e>=0,()=>`Tensor must have a shape comprised of positive integers but got shape [${r}].`)})}function JE(r,e,t){if(e===0)return 0;if(e===1)return r[0];let n=r[r.length-1];for(let o=0;o<r.length-1;++o)n+=t[o]*r[o];return n}function eR(r,e,t){if(e===0)return[];if(e===1)return[r];let n=new Array(e);for(let o=0;o<n.length-1;++o)n[o]=Math.floor(r/t[o]),r-=n[o]*t[o];return n[n.length-1]=r,n}function sn(r){return r&&r.then&&typeof r.then=="function"}var sx="tfjsflags",Rs=class{constructor(e){this.global=e,this.flags={},this.flagRegistry={},this.urlFlags={},this.getQueryParams=rR,this.populateURLFlags()}setPlatform(e,t){this.platform!=null&&(S().getBool("IS_TEST")||S().getBool("PROD")||console.warn(`Platform ${this.platformName} has already been set. Overwriting the platform with ${e}.`)),this.platformName=e,this.platform=t}registerFlag(e,t,n){if(this.flagRegistry[e]={evaluationFn:t,setHook:n},this.urlFlags[e]!=null){let o=this.urlFlags[e];S().getBool("IS_TEST")||S().getBool("PROD")||console.warn(`Setting feature override from URL ${e}: ${o}.`),this.set(e,o)}}async getAsync(e){return e in this.flags?this.flags[e]:(this.flags[e]=await this.evaluateFlag(e),this.flags[e])}get(e){if(e in this.flags)return this.flags[e];let t=this.evaluateFlag(e);if(sn(t))throw new Error(`Flag ${e} cannot be synchronously evaluated. Please use getAsync() instead.`);return this.flags[e]=t,this.flags[e]}getNumber(e){return this.get(e)}getBool(e){return this.get(e)}getString(e){return this.get(e)}getFlags(){return this.flags}get features(){return this.flags}set(e,t){if(this.flagRegistry[e]==null)throw new Error(`Cannot set flag ${e} as it has not been registered.`);this.flags[e]=t,this.flagRegistry[e].setHook!=null&&this.flagRegistry[e].setHook(t)}evaluateFlag(e){if(this.flagRegistry[e]==null)throw new Error(`Cannot evaluate flag '${e}': no evaluation function found.`);return this.flagRegistry[e].evaluationFn()}setFlags(e){this.flags=Object.assign({},e)}reset(){this.flags={},this.urlFlags={},this.populateURLFlags()}populateURLFlags(){if(typeof this.global>"u"||typeof this.global.location>"u"||typeof this.global.location.search>"u")return;let e=this.getQueryParams(this.global.location.search);sx in e&&e[sx].split(",").forEach(n=>{let[o,s]=n.split(":");this.urlFlags[o]=oR(o,s)})}};function rR(r){let e={};return r.replace(/[?&]([^=?&]+)(?:=([^&]*))?/g,(t,...n)=>(nR(e,n[0],n[1]),n.join("="))),e}function nR(r,e,t){r[decodeURIComponent(e)]=decodeURIComponent(t||"")}function oR(r,e){let t=e.toLowerCase();return t==="true"||t==="false"?t==="true":`${+t}`===t?+t:e}function S(){return Cf}var Cf=null;function ax(r){Cf=r}var wf;function If(){if(wf==null){let r;if(typeof window<"u")r=window;else if(typeof global<"u")r=global;else if(typeof process<"u")r=process;else if(typeof self<"u")r=self;else throw new Error("Could not find a global object");wf=r}return wf}function sR(){let r=If();return r._tfGlobals==null&&(r._tfGlobals=new Map),r._tfGlobals}function Ns(r,e){let t=sR();if(t.has(r))return t.get(r);{let n=e();return t.set(r,n),t.get(r)}}var Ki="Acos",ji="Acosh";var As="AddN";var Xi="ArgMax",Yi="ArgMin",Qi="Asin",Zi="Asinh",Ji="Atan",eu="Atanh",tu="Atan2",$s="AvgPool",ru="AvgPoolGrad",nu="AvgPool3D",ou="AvgPool3DGrad",Fs="BatchMatMul",su="BatchToSpaceND",an="Bincount",co="BitwiseAnd";var au="BroadcastArgs",mr="Cast",po="Ceil",Ds="ClipByValue",Ps="Complex",iu="ComplexAbs",mo="Concat",un="Conv2D",ix="Conv2DBackpropFilter",ln="Conv2DBackpropInput",Ms="Conv3D",Os="Conv3DBackpropFilterV2",Bs="Conv3DBackpropInputV2";var uu="Cosh",Ls="Cumprod",Us="Cumsum",cn="CropAndResize",lu="DenseBincount",Ws="DepthToSpace",Vs="DepthwiseConv2dNative",ux="DepthwiseConv2dNativeBackpropFilter",lx="DepthwiseConv2dNativeBackpropInput",cu="Diag",Gs="Dilation2D",vf="Dilation2DBackpropInput",Sf="Dilation2DBackpropFilter";var fo="RealDiv",pu="Einsum";var zs="EluGrad";var ho="Equal";var go="ExpandDims",xo="Expm1";var bo="Fill",pn="FlipLeftRight",yo="Floor",$r="FloorDiv",Hs="FusedBatchNorm",mu="GatherV2",qs="GatherNd",Fr="Greater",Co="GreaterEqual",dr="Identity",cx="IFFT",du="Imag",fu="IsFinite",hu="IsInf",gu="IsNan",mn="LeakyRelu",wo="Less",Dr="LessEqual",Ks="LinSpace";var xu="Log1p",bu="LogicalAnd",yu="LogicalNot",Cu="LogicalOr",px="LogicalXor";var js="LRNGrad";var Pr="Maximum",dn="MaxPool",wu="MaxPoolGrad",Iu="MaxPool3D",vu="MaxPool3DGrad",Su="MaxPoolWithArgmax",fn="Mean";var Io="Minimum",hn="MirrorPad";var Xs="Multinomial",Mr="Multiply";var vo="NotEqual",gn="NonMaxSuppressionV3",xn="NonMaxSuppressionV4",bn="NonMaxSuppressionV5",_u="OnesLike",Ys="OneHot",ku="Pack",Qs="PadV2";var yn="Prelu",So="Prod",mx="RaggedGather",dx="RaggedRange",fx="RaggedTensorToTensor",_o="Range",Zs="Real",Tu="Reciprocal",ko="Relu",To="Reshape",Cn="ResizeNearestNeighbor",Js="ResizeNearestNeighborGrad",wn="ResizeBilinear",ea="ResizeBilinearGrad",Eo="Relu6",ta="Reverse",Ro="Round",No="Rsqrt",ra="ScatterNd",na="TensorScatterUpdate",oa="SearchSorted",Ao="Select",Eu="Selu",In="Slice";var Ru="Sinh",Nu="Sign",Or="Sigmoid",Au="Softplus",Br="Sqrt";var $u="SpaceToBatchND",$o="SplitV",sa="Softmax",Fu="SparseFillEmptyRows",aa="SparseReshape",Du="SparseSegmentMean",Pu="SparseSegmentSum",ia="SparseToDense",Fo="SquaredDifference",Mu="Square",Ou="StaticRegexReplace",ua="StridedSlice",Bu="StringNGrams",Lu="StringSplit",Uu="StringToHashBucketFast";var Wu="Tanh",fr="Tile",la="TopK",vn="Transform",hr="Transpose",Vu="Unique",Gu="Unpack",hx="UnsortedSegmentSum";var Do="ZerosLike",Sn="Step",gx="FromPixels",_n="RotateWithOffset",ca="_FusedMatMul",pa="FusedConv2D",ma="FusedDepthwiseConv2D";function gr(...r){S().getBool("IS_TEST")||S().getBool("PROD")||console.warn(...r)}function aR(...r){S().getBool("IS_TEST")||S().getBool("PROD")||console.log(...r)}var zu=Ns("kernelRegistry",()=>new Map),iR=Ns("gradRegistry",()=>new Map);function _f(r,e){let t=bx(r,e);return zu.get(t)}function kf(r){return iR.get(r)}function Tf(r){let e=zu.entries(),t=[];for(;;){let{done:n,value:o}=e.next();if(n)break;let[s,i]=o,[u]=s.split("_");u===r&&t.push(i)}return t}function Hu(r){let{kernelName:e,backendName:t}=r,n=bx(e,t);zu.has(n)&&gr(`The kernel '${e}' for backend '${t}' is already registered`),zu.set(n,r)}function bx(r,e){return`${e}_${r}`}var b={};Qt(b,{arraysEqual:()=>oo,arraysEqualWithNull:()=>GE,assert:()=>E,assertNonNegativeIntegerDimensions:()=>Gt,assertNonNull:()=>ff,assertShapesMatch:()=>zi,bytesFromStringArray:()=>bf,bytesPerElement:()=>so,checkConversionForErrors:()=>gf,clamp:()=>no,computeStrides:()=>Zt,convertBackendValuesAndArrayBuffer:()=>QE,createScalarValue:()=>fR,createShuffledIndices:()=>qE,decodeString:()=>Lo,distSquared:()=>WE,encodeString:()=>Bo,fetch:()=>gR,fingerPrint64:()=>dR,flatten:()=>Ur,getArrayFromDType:()=>qi,getTypedArrayFromDType:()=>XE,hasEncodingLoss:()=>YE,hexToLong:()=>da,indexToLoc:()=>eR,inferDtype:()=>Ar,inferFromImplicitShape:()=>jE,isBoolean:()=>rx,isFunction:()=>io,isInt:()=>Es,isNumber:()=>nx,isPromise:()=>sn,isScalarShape:()=>VE,isString:()=>ao,isTypedArray:()=>Je,isValidDtype:()=>xf,locToIndex:()=>JE,makeOnesTypedArray:()=>yf,makeZerosNestedTypedArray:()=>ZE,makeZerosTypedArray:()=>lo,nearestDivisor:()=>uo,nearestLargerEven:()=>BE,now:()=>Nn,parseAxisParam:()=>Hi,randUniform:()=>UE,repeatedTry:()=>KE,rightPad:()=>on,shuffle:()=>tx,shuffleCombo:()=>OE,sizeFromShape:()=>$e,sizeToSquarishShape:()=>HE,squeezeShape:()=>hf,sum:()=>LE,swap:()=>Gi,tanh:()=>zE,toNestedArray:()=>nn,toTypedArray:()=>Oo});function qu(r){return r instanceof Float32Array||r instanceof Int32Array||r instanceof Uint8Array||r instanceof Uint8ClampedArray}var Af=Vi(Rx());var Rn=Af.default||Af;function da(r){return Rn.fromString(r,!0,16)}var Ax=da("c3a5c85c97cb3127"),En=da("b492b66fbe98f273"),st=da("9ae16a3b2f90404f");function Nf(r){return r.xor(r.shru(47))}function $x(r,e,t){let n=r.slice(e,e+t);return Rn.fromBytes(Array.from(n),!0,!0)}function Ce(r,e){return $x(r,e,8)}function Nx(r,e){return $x(r,e,4)}function Ve(r,e){return e===0?r:r.shru(e).or(r.shl(64-e))}function Lr(r,e,t=da("9ddfea08eb382d69")){let n=r.xor(e).mul(t);n=n.xor(n.shru(47));let o=e.xor(n).mul(t);return o=o.xor(o.shru(47)),o=o.mul(t),o}function lR(r,e,t,n,o,s){o=o.add(r),s=Ve(s.add(o).add(n),21);let i=o;return o=o.add(e),o=o.add(t),s=s.add(Ve(o,44)),[o.add(n),s.add(i)]}function ju(r,e,t,n){return lR(Ce(r,e),Ce(r,e+8),Ce(r,e+16),Ce(r,e+24),t,n)}function cR(r,e=r.length){if(e>=8){let t=st.add(e*2),n=Ce(r,0).add(st),o=Ce(r,e-8),s=Ve(o,37).mul(t).add(n),i=Ve(n,25).add(o).mul(t);return Lr(s,i,t)}if(e>=4){let t=st.add(e*2),n=Nx(r,0);return Lr(n.shl(3).add(e),Nx(r,e-4),t)}if(e>0){let t=r[0],n=r[e>>1],o=r[e-1],s=t+(n<<8),i=e+(o<<2);return Nf(st.mul(s).xor(Ax.mul(i))).mul(st)}return st}function pR(r,e=r.length){let t=st.add(e*2),n=Ce(r,0).mul(En),o=Ce(r,8),s=Ce(r,e-8).mul(t),i=Ce(r,e-16).mul(st);return Lr(Ve(n.add(o),43).add(Ve(s,30)).add(i),n.add(Ve(o.add(st),18)).add(s),t)}function mR(r,e=r.length){let t=st.add(e*2),n=Ce(r,0).mul(st),o=Ce(r,8),s=Ce(r,e-8).mul(t),i=Ce(r,e-16).mul(st),u=Ve(n.add(o),43).add(Ve(s,30)).add(i),l=Lr(u,n.add(Ve(o.add(st),18)).add(s),t),a=Ce(r,16).mul(t),c=Ce(r,24),p=u.add(Ce(r,e-32)).mul(t),m=l.add(Ce(r,e-24)).mul(t);return Lr(Ve(a.add(c),43).add(Ve(p,30)).add(m),a.add(Ve(c.add(n),18)).add(p),t)}function dR(r,e=r.length){let t=Rn.fromNumber(81,!0);if(e<=32)return e<=16?cR(r,e):pR(r,e);if(e<=64)return mR(r,e);let n=t,o=t.mul(En).add(113),s=Nf(o.mul(st).add(113)).mul(st),i=[Rn.UZERO,Rn.UZERO],u=[Rn.UZERO,Rn.UZERO];n=n.mul(st).add(Ce(r,0));let l=0,a=(e-1>>6)*64,c=a+(e-1&63)-63;do n=Ve(n.add(o).add(i[0]).add(Ce(r,l+8)),37).mul(En),o=Ve(o.add(i[1]).add(Ce(r,l+48)),42).mul(En),n=n.xor(u[1]),o=o.add(i[0]).add(Ce(r,l+40)),s=Ve(s.add(u[0]),33).mul(En),i=ju(r,l,i[1].mul(En),n.add(u[0])),u=ju(r,l+32,s.add(u[1]),o.add(Ce(r,l+16))),[s,n]=[n,s],l+=64;while(l!==a);let p=En.add(s.and(255).shl(1));return l=c,u[0]=u[0].add(e-1&63),i[0]=i[0].add(u[0]),u[0]=u[0].add(i[0]),n=Ve(n.add(o).add(i[0]).add(Ce(r,l+8)),37).mul(p),o=Ve(o.add(i[1]).add(Ce(r,l+48)),42).mul(p),n=n.xor(u[1].mul(9)),o=o.add(i[0].mul(9).add(Ce(r,l+40))),s=Ve(s.add(u[0]),33).mul(p),i=ju(r,l,i[1].mul(p),n.add(u[0])),u=ju(r,l+32,s.add(u[1]),o.add(Ce(r,l+16))),[s,n]=[n,s],Lr(Lr(i[0],u[0],p).add(Nf(o).mul(Ax)).add(s),Lr(i[1],u[1],p).add(n),p)}function fR(r,e){return e==="string"?Bo(r):Oo([r],e)}function hR(r,e){return r instanceof Float32Array&&e==="float32"||r instanceof Int32Array&&e==="int32"||r instanceof Uint8Array&&e==="bool"}function Oo(r,e){if(e==="string")throw new Error("Cannot convert a string[] to a TypedArray");if(Array.isArray(r)&&(r=Ur(r)),S().getBool("DEBUG")&&gf(r,e),hR(r,e))return r;if(e==null||e==="float32"||e==="complex64")return new Float32Array(r);if(e==="int32")return new Int32Array(r);if(e==="bool"){let t=new Uint8Array(r.length);for(let n=0;n<t.length;++n)Math.round(r[n])!==0&&(t[n]=1);return t}else throw new Error(`Unknown data type ${e}`)}function Nn(){return S().platform.now()}function gR(r,e){return S().platform.fetch(r,e)}function Bo(r,e="utf-8"){return e=e||"utf-8",S().platform.encode(r,e)}function Lo(r,e="utf-8"){return e=e||"utf-8",S().platform.decode(r,e)}function Je(r){return S().platform.isTypedArray!=null?S().platform.isTypedArray(r):qu(r)}function Ur(r,e=[],t=!1){if(e==null&&(e=[]),typeof r=="boolean"||typeof r=="number"||typeof r=="string"||sn(r)||r==null||Je(r)&&t)e.push(r);else if(Array.isArray(r)||Je(r))for(let n=0;n<r.length;++n)Ur(r[n],e,t);else{let n=-1;for(let o of Object.keys(r))/^([1-9]+[0-9]*|0)$/.test(o)&&(n=Math.max(n,Number(o)));for(let o=0;o<=n;o++)Ur(r[o],e,t)}return e}var Xu=class{constructor(e,t){this.backendTimer=e,this.logger=t,t==null&&(this.logger=new $f)}profileKernel(e,t,n){let o,s=()=>{o=n()},i,u=Nn();if(this.backendTimer.timerAvailable())i=this.backendTimer.time(s);else{s();for(let a of o)a.dataSync();i=Promise.resolve({kernelMs:Nn()-u})}if(S().getBool("CHECK_COMPUTATION_FOR_ERRORS"))for(let a=0;a<o.length;a++){let c=o[a];c.data().then(p=>{xR(p,c.dtype,e)})}return{kernelName:e,outputs:o,inputs:t,timeMs:i.then(a=>a.kernelMs),extraInfo:i.then(a=>a.getExtraProfileInfo!=null?a.getExtraProfileInfo():"")}}logKernelProfile(e){let{kernelName:t,outputs:n,timeMs:o,inputs:s,extraInfo:i}=e;n.forEach(u=>{Promise.all([u.data(),o,i]).then(l=>{this.logger.logKernelProfile(t,u,l[0],l[1],s,l[2])})})}};function xR(r,e,t){if(e!=="float32")return!1;for(let n=0;n<r.length;n++){let o=r[n];if(isNaN(o)||!isFinite(o))return console.warn(`Found ${o} in the result of '${t}'`),!0}return!1}var $f=class{logKernelProfile(e,t,n,o,s,i){let u=typeof o=="number"?on(`${o}ms`,9):o.error,l=on(e,25),a=t.rank,c=t.size,p=on(t.shape.toString(),14),m="";for(let d in s){let f=s[d];if(f!=null){let h=f.shape||t.shape,g=h.length;m+=`${d}: ${g}D ${g>0?h:""} `}}console.log(`%c${l}	%c${u}	%c${a}D ${p}	%c${c}	%c${m}	%c${i}`,"font-weight:bold","color:red","color:blue","color: orange","color: green","color: steelblue")}};function Fx(r,e,t){let n={},o={};for(let l=0;l<e.length;l++)n[e[l].id]=!0;for(let l=0;l<r.length;l++){let a=r[l],c=a.inputs;for(let p in c){let m=c[p],d=!1;for(let f=0;f<e.length;f++)if(n[m.id]){a.outputs.forEach(h=>n[h.id]=!0),d=!0,o[a.id]=!0;break}if(d)break}}let s={};s[t.id]=!0;let i={};for(let l=r.length-1;l>=0;l--){let a=r[l],c=a.inputs;for(let p=0;p<a.outputs.length;p++)if(s[a.outputs[p].id]){for(let m in c)s[c[m].id]=!0,i[a.id]=!0;break}}let u=[];for(let l=0;l<r.length;l++){let a=r[l];if(o[a.id]&&i[a.id]){let c={};for(let m in a.inputs){let d=a.inputs[m];n[d.id]&&(c[m]=d)}let p=Object.assign({},a);p.inputs=c,p.outputs=a.outputs,u.push(p)}}return u}function Dx(r,e,t,n){for(let o=e.length-1;o>=0;o--){let s=e[o],i=[];if(s.outputs.forEach(l=>{let a=r[l.id];a!=null?i.push(a):i.push(null)}),s.gradient==null)throw new Error(`Cannot compute gradient: gradient function not found for ${s.kernelName}.`);let u=s.gradient(i);for(let l in s.inputs){if(!(l in u))throw new Error(`Cannot backprop through input ${l}. Available gradients found: ${Object.keys(u)}.`);let a=t(()=>u[l]());if(a.dtype!=="float32")throw new Error(`Error in gradient for op ${s.kernelName}. The gradient of input ${l} must have 'float32' dtype, but has '${a.dtype}'`);let c=s.inputs[l];if(!oo(a.shape,c.shape))throw new Error(`Error in gradient for op ${s.kernelName}. The gradient of input '${l}' has shape '${a.shape}', which does not match the shape of the input '${c.shape}'`);if(r[c.id]==null)r[c.id]=a;else{let p=r[c.id];r[c.id]=n(p,a),p.dispose()}}}}var Px=20,fa=3,Ff=7;function Mx(r,e,t,n){let o=Zt(e),s=bR(r,e,t,o),i=e.length,u=Yu(r,e,t,o,s),l=["Tensor"];return n&&(l.push(`  dtype: ${t}`),l.push(`  rank: ${i}`),l.push(`  shape: [${e}]`),l.push("  values:")),l.push(u.map(a=>"    "+a).join(`
`)),l.join(`
`)}function bR(r,e,t,n){let o=$e(e),s=n[n.length-1],i=new Array(s).fill(0),u=e.length,l=t==="complex64"?ga(r):r;if(u>1)for(let a=0;a<o/s;a++){let c=a*s;for(let p=0;p<s;p++)i[p]=Math.max(i[p],ha(l[c+p],0,t).length)}return i}function ha(r,e,t){let n;return Array.isArray(r)?n=`${parseFloat(r[0].toFixed(Ff))} + ${parseFloat(r[1].toFixed(Ff))}j`:ao(r)?n=`'${r}'`:t==="bool"?n=Ox(r):n=parseFloat(r.toFixed(Ff)).toString(),on(n,e)}function Ox(r){return r===0?"false":"true"}function Yu(r,e,t,n,o,s=!0){let i=t==="complex64"?2:1,u=e[0],l=e.length;if(l===0){if(t==="complex64"){let h=ga(r);return[ha(h[0],0,t)]}return t==="bool"?[Ox(r[0])]:[r[0].toString()]}if(l===1){if(u>Px){let g=fa*i,x=Array.from(r.slice(0,g)),y=Array.from(r.slice((u-fa)*i,u*i));return t==="complex64"&&(x=ga(x),y=ga(y)),["["+x.map((w,I)=>ha(w,o[I],t)).join(", ")+", ..., "+y.map((w,I)=>ha(w,o[u-fa+I],t)).join(", ")+"]"]}return["["+(t==="complex64"?ga(r):Array.from(r)).map((g,x)=>ha(g,o[x],t)).join(", ")+"]"]}let a=e.slice(1),c=n.slice(1),p=n[0]*i,m=[];if(u>Px){for(let h=0;h<fa;h++){let g=h*p,x=g+p;m.push(...Yu(r.slice(g,x),a,t,c,o,!1))}m.push("...");for(let h=u-fa;h<u;h++){let g=h*p,x=g+p;m.push(...Yu(r.slice(g,x),a,t,c,o,h===u-1))}}else for(let h=0;h<u;h++){let g=h*p,x=g+p;m.push(...Yu(r.slice(g,x),a,t,c,o,h===u-1))}let d=l===2?",":"";m[0]="["+(u>0?m[0]+d:"");for(let h=1;h<m.length-1;h++)m[h]=" "+m[h]+d;let f=`,
`;for(let h=2;h<l;h++)f+=`
`;return m[m.length-1]=" "+m[m.length-1]+"]"+(s?"":f),m}function ga(r){let e=[];for(let t=0;t<r.length;t+=2)e.push([r[t],r[t+1]]);return e}var Jt=class{constructor(e,t,n){if(this.dtype=t,this.shape=e.slice(),this.size=$e(e),n!=null){let o=n.length;E(o===this.size,()=>`Length of values '${o}' does not match the size inferred by the shape '${this.size}'.`)}if(t==="complex64")throw new Error("complex64 dtype TensorBuffers are not supported. Please create a TensorBuffer for the real and imaginary parts separately and call tf.complex(real, imag).");this.values=n||qi(t,this.size),this.strides=Zt(e)}set(e,...t){t.length===0&&(t=[0]),E(t.length===this.rank,()=>`The number of provided coordinates (${t.length}) must match the rank (${this.rank})`);let n=this.locToIndex(t);this.values[n]=e}get(...e){e.length===0&&(e=[0]);let t=0;for(let o of e){if(o<0||o>=this.shape[t]){let s=`Requested out of range element at ${e}.   Buffer shape=${this.shape}`;throw new Error(s)}t++}let n=e[e.length-1];for(let o=0;o<e.length-1;++o)n+=this.strides[o]*e[o];return this.values[n]}locToIndex(e){if(this.rank===0)return 0;if(this.rank===1)return e[0];let t=e[e.length-1];for(let n=0;n<e.length-1;++n)t+=this.strides[n]*e[n];return t}indexToLoc(e){if(this.rank===0)return[];if(this.rank===1)return[e];let t=new Array(this.shape.length);for(let n=0;n<t.length-1;++n)t[n]=Math.floor(e/this.strides[n]),e-=t[n]*this.strides[n];return t[t.length-1]=e,t}get rank(){return this.shape.length}toTensor(){return Ht().makeTensor(this.values,this.shape,this.dtype)}},Ht=null,Uo=null,yR=null;function Bx(r){Ht=r}function Lx(r){Uo=r}function Ux(r){yR=r}var et=class{constructor(e,t,n,o){this.kept=!1,this.isDisposedInternal=!1,this.shape=e.slice(),this.dtype=t||"float32",this.size=$e(e),this.strides=Zt(e),this.dataId=n,this.id=o,this.rankType=this.rank<5?this.rank.toString():"higher"}get rank(){return this.shape.length}async buffer(){let e=await this.data();return Uo.buffer(this.shape,this.dtype,e)}bufferSync(){return Uo.buffer(this.shape,this.dtype,this.dataSync())}async array(){let e=await this.data();return nn(this.shape,e,this.dtype==="complex64")}arraySync(){return nn(this.shape,this.dataSync(),this.dtype==="complex64")}async data(){this.throwIfDisposed();let e=Ht().read(this.dataId);if(this.dtype==="string"){let t=await e;try{return t.map(n=>Lo(n))}catch{throw new Error("Failed to decode the string bytes into utf-8. To get the original bytes, call tensor.bytes().")}}return e}dataToGPU(e){return this.throwIfDisposed(),Ht().readToGPU(this.dataId,e)}dataSync(){this.throwIfDisposed();let e=Ht().readSync(this.dataId);if(this.dtype==="string")try{return e.map(t=>Lo(t))}catch{throw new Error("Failed to decode the string bytes into utf-8. To get the original bytes, call tensor.bytes().")}return e}async bytes(){this.throwIfDisposed();let e=await Ht().read(this.dataId);return this.dtype==="string"?e:new Uint8Array(e.buffer)}dispose(){this.isDisposed||(this.kerasMask&&this.kerasMask.dispose(),Ht().disposeTensor(this),this.isDisposedInternal=!0)}get isDisposed(){return this.isDisposedInternal}throwIfDisposed(){if(this.isDisposed)throw new Error("Tensor is disposed.")}print(e=!1){return Uo.print(this,e)}clone(){return this.throwIfDisposed(),Uo.clone(this)}toString(e=!1){let t=this.dataSync();return Mx(t,this.shape,this.dtype,e)}cast(e){return this.throwIfDisposed(),Uo.cast(this,e)}variable(e=!0,t,n){return this.throwIfDisposed(),Ht().makeVariable(this,e,t,n)}};Object.defineProperty(et,Symbol.hasInstance,{value:r=>!!r&&r.data!=null&&r.dataSync!=null&&r.throwIfDisposed!=null});function Df(){return Ns("Tensor",()=>et)}Df();var xr=class extends et{constructor(e,t,n,o){super(e.shape,e.dtype,e.dataId,o),this.trainable=t,this.name=n}assign(e){if(e.dtype!==this.dtype)throw new Error(`dtype of the new value (${e.dtype}) and previous value (${this.dtype}) must match`);if(!oo(e.shape,this.shape))throw new Error(`shape of the new value (${e.shape}) and previous value (${this.shape}) must match`);Ht().disposeTensor(this),this.dataId=e.dataId,Ht().incRef(this,null)}dispose(){Ht().disposeVariable(this),this.isDisposedInternal=!0}};Object.defineProperty(xr,Symbol.hasInstance,{value:r=>r instanceof et&&r.assign!=null&&r.assign instanceof Function});var Pf;(function(r){r.R0="R0",r.R1="R1",r.R2="R2",r.R3="R3",r.R4="R4",r.R5="R5",r.R6="R6"})(Pf||(Pf={}));var Mf;(function(r){r.float32="float32",r.int32="int32",r.bool="int32",r.complex64="complex64"})(Mf||(Mf={}));var Of;(function(r){r.float32="float32",r.int32="int32",r.bool="bool",r.complex64="complex64"})(Of||(Of={}));var Bf;(function(r){r.float32="float32",r.int32="float32",r.bool="float32",r.complex64="complex64"})(Bf||(Bf={}));var Lf;(function(r){r.float32="complex64",r.int32="complex64",r.bool="complex64",r.complex64="complex64"})(Lf||(Lf={}));var CR={float32:Bf,int32:Mf,bool:Of,complex64:Lf};function tt(r,e){if(r==="string"||e==="string"){if(r==="string"&&e==="string")return"string";throw new Error(`Can not upcast ${r} with ${e}`)}return CR[r][e]}function An(r){return tt(r,"int32")}function Qu(r){return r!=null&&typeof r=="object"&&"texture"in r&&r.texture instanceof WebGLTexture}function Zu(r){return typeof GPUBuffer<"u"&&r!=null&&typeof r=="object"&&"buffer"in r&&r.buffer instanceof GPUBuffer}function qe(r,e){if(r.dtype===e.dtype)return[r,e];let t=tt(r.dtype,e.dtype);return[r.cast(t),e.cast(t)]}function Ju(r){let e=[];return Wx(r,e,new Set),e}function Wx(r,e,t){if(r==null)return;if(r instanceof et){e.push(r);return}if(!wR(r))return;let n=r;for(let o in n){let s=n[o];t.has(s)||(t.add(s),Wx(s,e,t))}}function wR(r){return Array.isArray(r)||typeof r=="object"}function Uf(r){return r.kernelName!=null}var el=class{constructor(){this.registeredVariables={},this.nextTapeNodeId=0,this.numBytes=0,this.numTensors=0,this.numStringTensors=0,this.numDataBuffers=0,this.gradientDepth=0,this.kernelDepth=0,this.scopeStack=[],this.numDataMovesStack=[],this.nextScopeId=0,this.tensorInfo=new WeakMap,this.profiling=!1,this.activeProfile={newBytes:0,newTensors:0,peakBytes:0,kernels:[],result:null,get kernelNames(){return Array.from(new Set(this.kernels.map(e=>e.name)))}}}dispose(){for(let e in this.registeredVariables)this.registeredVariables[e].dispose()}},xa=class r{constructor(e){this.ENV=e,this.registry={},this.registryFactory={},this.pendingBackendInitId=0,this.state=new el}async ready(){if(this.pendingBackendInit!=null)return this.pendingBackendInit.then(()=>{});if(this.backendInstance!=null)return;let e=this.getSortedBackends();for(let t=0;t<e.length;t++){let n=e[t];if(await this.initializeBackend(n).success){await this.setBackend(n);return}}throw new Error("Could not initialize any backends, all backend initializations failed.")}get backend(){if(this.pendingBackendInit!=null)throw new Error(`Backend '${this.backendName}' has not yet been initialized. Make sure to await tf.ready() or await tf.setBackend() before calling other methods`);if(this.backendInstance==null){let{name:e,asyncInit:t}=this.initializeBackendsAndReturnBest();if(t)throw new Error(`The highest priority backend '${e}' has not yet been initialized. Make sure to await tf.ready() or await tf.setBackend() before calling other methods`);this.setBackend(e)}return this.backendInstance}backendNames(){return Object.keys(this.registryFactory)}findBackend(e){if(!(e in this.registry))if(e in this.registryFactory){let{asyncInit:t}=this.initializeBackend(e);if(t)return null}else return null;return this.registry[e]}findBackendFactory(e){return e in this.registryFactory?this.registryFactory[e].factory:null}registerBackend(e,t,n=1){return e in this.registryFactory?(gr(`${e} backend was already registered. Reusing existing backend factory.`),!1):(this.registryFactory[e]={factory:t,priority:n},!0)}async setBackend(e){if(this.registryFactory[e]==null)throw new Error(`Backend name '${e}' not found in registry`);if(this.backendName=e,this.registry[e]==null){this.backendInstance=null;let{success:t,asyncInit:n}=this.initializeBackend(e);if(!(n?await t:t))return!1}return this.backendInstance=this.registry[e],this.setupRegisteredKernels(),this.profiler=new Xu(this.backendInstance),!0}setupRegisteredKernels(){Tf(this.backendName).forEach(t=>{t.setupFunc!=null&&t.setupFunc(this.backendInstance)})}disposeRegisteredKernels(e){Tf(e).forEach(n=>{n.disposeFunc!=null&&n.disposeFunc(this.registry[e])})}initializeBackend(e){let t=this.registryFactory[e];if(t==null)throw new Error(`Cannot initialize backend ${e}, no registration found.`);try{let n=t.factory();if(n&&!(n instanceof pr)&&typeof n.then=="function"){let o=++this.pendingBackendInitId,s=n.then(i=>o<this.pendingBackendInitId?!1:(this.registry[e]=i,this.pendingBackendInit=null,!0)).catch(i=>(o<this.pendingBackendInitId||(this.pendingBackendInit=null,gr(`Initialization of backend ${e} failed`),gr(i.stack||i.message)),!1));return this.pendingBackendInit=s,{success:s,asyncInit:!0}}else return this.registry[e]=n,{success:!0,asyncInit:!1}}catch(n){return gr(`Initialization of backend ${e} failed`),gr(n.stack||n.message),{success:!1,asyncInit:!1}}}removeBackend(e){if(!(e in this.registryFactory))throw new Error(`${e} backend not found in registry`);this.backendName===e&&this.pendingBackendInit!=null&&this.pendingBackendInitId++,e in this.registry&&(this.disposeRegisteredKernels(e),this.registry[e].dispose(),delete this.registry[e]),delete this.registryFactory[e],this.backendName===e&&(this.pendingBackendInit=null,this.backendName=null,this.backendInstance=null)}getSortedBackends(){if(Object.keys(this.registryFactory).length===0)throw new Error("No backend found in registry.");return Object.keys(this.registryFactory).sort((e,t)=>this.registryFactory[t].priority-this.registryFactory[e].priority)}initializeBackendsAndReturnBest(){let e=this.getSortedBackends();for(let t=0;t<e.length;t++){let n=e[t],{success:o,asyncInit:s}=this.initializeBackend(n);if(s||o)return{name:n,asyncInit:s}}throw new Error("Could not initialize any backends, all backend initializations failed.")}moveData(e,t){let n=this.state.tensorInfo.get(t),o=n.backend,s=this.readSync(t),i=o.refCount(t);o.disposeData(t,!0),n.backend=e,e.move(t,s,n.shape,n.dtype,i),this.shouldCheckForMemLeaks()&&this.state.numDataMovesStack[this.state.numDataMovesStack.length-1]++}tidy(e,t){let n=null;if(t==null){if(typeof e!="function")throw new Error("Please provide a function to tidy()");t=e}else{if(typeof e!="string"&&!(e instanceof String))throw new Error("When calling with two arguments, the first argument to tidy() must be a string");if(typeof t!="function")throw new Error("When calling with two arguments, the 2nd argument to tidy() must be a function");n=e}let o;return this.scopedRun(()=>this.startScope(n),()=>this.endScope(o),()=>(o=t(),o instanceof Promise&&console.error("Cannot return a Promise inside of tidy."),o))}scopedRun(e,t,n){e();try{let o=n();return t(),o}catch(o){throw t(),o}}nextTensorId(){return r.nextTensorId++}nextVariableId(){return r.nextVariableId++}clone(e){let t=T.runKernel(dr,{x:e}),n={x:e},o=i=>({x:()=>{let u="float32",l={x:i},a={dtype:u};return T.runKernel(mr,l,a)}}),s=[];return this.addTapeNode(this.state.activeScope.name,n,[t],o,s,{}),t}runKernel(e,t,n){if(this.backendName==null&&this.backend,!(_f(e,this.backendName)!=null))throw new Error(`Kernel '${e}' not registered for backend '${this.backendName}'`);return this.runKernelFunc({kernelName:e,inputs:t,attrs:n})}shouldCheckForMemLeaks(){return this.ENV.getBool("IS_TEST")}checkKernelForMemLeak(e,t,n){let o=this.backend.numDataIds(),s=0;n.forEach(l=>{s+=l.dtype==="complex64"?3:1});let i=this.state.numDataMovesStack[this.state.numDataMovesStack.length-1],u=o-t-s-i;if(u>0)throw new Error(`Backend '${this.backendName}' has an internal memory leak (${u} data ids) after running '${e}'`)}runKernelFunc(e){let t,n=[],o=this.isTapeOn(),s=this.state.numBytes,i=this.state.numTensors;this.shouldCheckForMemLeaks()&&this.state.numDataMovesStack.push(0);let u;this.backendName==null&&this.backend;let l,a=Uf(e)?e.kernelName:this.state.activeScope!=null?this.state.activeScope.name:"";if(Uf(e)){let{kernelName:f,inputs:h,attrs:g}=e;this.backendName==null&&this.backend;let x=_f(f,this.backendName);E(x!=null,()=>`Cannot find registered kernel '${f}' for backend '${this.backendName}'`),u=()=>{let y=this.backend.numDataIds();l=x.kernelFunc({inputs:h,attrs:g,backend:this.backend});let w=Array.isArray(l)?l:[l];this.shouldCheckForMemLeaks()&&this.checkKernelForMemLeak(f,y,w);let I=w.map(_=>_.rank!=null?_:this.makeTensorFromTensorInfo(_));if(o){let _=this.getTensorsForGradient(f,h,I);n=this.saveTensorsForBackwardMode(_)}return I}}else{let{forwardFunc:f}=e,h=g=>{o&&(n=g.map(x=>this.keep(this.clone(x))))};u=()=>{let g=this.backend.numDataIds();l=this.tidy(()=>f(this.backend,h));let x=Array.isArray(l)?l:[l];return this.shouldCheckForMemLeaks()&&this.checkKernelForMemLeak(a,g,x),x}}let{inputs:c,attrs:p}=e,m=Uf(e)?null:e.backwardsFunc,d;return this.scopedRun(()=>this.state.kernelDepth++,()=>this.state.kernelDepth--,()=>{!this.ENV.getBool("DEBUG")&&!this.state.profiling?t=u():(d=this.profiler.profileKernel(a,c,()=>u()),this.ENV.getBool("DEBUG")&&this.profiler.logKernelProfile(d),t=d.outputs)}),o&&this.addTapeNode(a,c,t,m,n,p),this.state.profiling&&this.state.activeProfile.kernels.push({name:a,bytesAdded:this.state.numBytes-s,totalBytesSnapshot:this.state.numBytes,tensorsAdded:this.state.numTensors-i,totalTensorsSnapshot:this.state.numTensors,inputShapes:Object.keys(c).map(f=>c[f]!=null?c[f].shape:null),outputShapes:t.map(f=>f.shape),kernelTimeMs:d.timeMs,extraInfo:d.extraInfo}),Array.isArray(l)?t:t[0]}saveTensorsForBackwardMode(e){return e.map(n=>this.keep(this.clone(n)))}getTensorsForGradient(e,t,n){let o=kf(e);if(o!=null){let s=o.inputsToSave||[],i=o.outputsToSave||[],u;o.saveAllInputs?(E(Array.isArray(t),()=>"saveAllInputs is true, expected inputs to be an array."),u=Object.keys(t).map(a=>t[a])):u=s.map(a=>t[a]);let l=n.filter((a,c)=>i[c]);return u.concat(l)}return[]}makeTensor(e,t,n,o){if(e==null)throw new Error("Values passed to engine.makeTensor() are null");n=n||"float32",o=o||this.backend;let s=e;n==="string"&&ao(e[0])&&(s=e.map(l=>Bo(l)));let i=o.write(s,t,n),u=new et(t,n,i,this.nextTensorId());if(this.trackTensor(u,o),n==="string"){let l=this.state.tensorInfo.get(i),a=bf(s);this.state.numBytes+=a-l.bytes,l.bytes=a}return u}makeTensorFromDataId(e,t,n,o){n=n||"float32";let s={dataId:e,shape:t,dtype:n};return this.makeTensorFromTensorInfo(s,o)}makeTensorFromTensorInfo(e,t){let{dataId:n,shape:o,dtype:s}=e,i=new et(o,s,n,this.nextTensorId());return this.trackTensor(i,t),i}makeVariable(e,t=!0,n,o){n=n||this.nextVariableId().toString(),o!=null&&o!==e.dtype&&(e=e.cast(o));let s=new xr(e,t,n,this.nextTensorId());if(this.state.registeredVariables[s.name]!=null)throw new Error(`Variable with name ${s.name} was already registered`);return this.state.registeredVariables[s.name]=s,this.incRef(s,this.backend),s}trackTensor(e,t){this.state.numTensors++,e.dtype==="string"&&this.state.numStringTensors++;let n=0;e.dtype!=="complex64"&&e.dtype!=="string"&&(n=e.size*so(e.dtype)),this.state.numBytes+=n,this.state.tensorInfo.has(e.dataId)||(this.state.numDataBuffers++,this.state.tensorInfo.set(e.dataId,{backend:t||this.backend,dtype:e.dtype,shape:e.shape,bytes:n})),e instanceof xr||this.track(e)}incRef(e,t){this.trackTensor(e,t),this.backend.incRef(e.dataId)}removeDataId(e,t){this.state.tensorInfo.has(e)&&this.state.tensorInfo.get(e).backend===t&&(this.state.tensorInfo.delete(e),this.state.numDataBuffers--)}disposeTensor(e){if(!this.state.tensorInfo.has(e.dataId))return;let t=this.state.tensorInfo.get(e.dataId);if(this.state.numTensors--,e.dtype==="string"&&(this.state.numStringTensors--,this.state.numBytes-=t.bytes),e.dtype!=="complex64"&&e.dtype!=="string"){let n=e.size*so(e.dtype);this.state.numBytes-=n}t.backend.disposeData(e.dataId)&&this.removeDataId(e.dataId,t.backend)}disposeVariables(){for(let e in this.state.registeredVariables){let t=this.state.registeredVariables[e];this.disposeVariable(t)}}disposeVariable(e){this.disposeTensor(e),this.state.registeredVariables[e.name]!=null&&delete this.state.registeredVariables[e.name]}memory(){let e=this.backend.memory();return e.numTensors=this.state.numTensors,e.numDataBuffers=this.state.numDataBuffers,e.numBytes=this.state.numBytes,this.state.numStringTensors>0&&(e.unreliable=!0,e.reasons==null&&(e.reasons=[]),e.reasons.push("Memory usage by string tensors is approximate (2 bytes per character)")),e}async profile(e){this.state.profiling=!0;let t=this.state.numBytes,n=this.state.numTensors;this.state.activeProfile.kernels=[],this.state.activeProfile.result=await e(),this.state.profiling=!1,this.state.activeProfile.peakBytes=Math.max(...this.state.activeProfile.kernels.map(o=>o.totalBytesSnapshot)),this.state.activeProfile.newBytes=this.state.numBytes-t,this.state.activeProfile.newTensors=this.state.numTensors-n;for(let o of this.state.activeProfile.kernels)o.kernelTimeMs=await o.kernelTimeMs,o.extraInfo=await o.extraInfo;return this.state.activeProfile}isTapeOn(){return this.state.gradientDepth>0&&this.state.kernelDepth===0}addTapeNode(e,t,n,o,s,i){let u={id:this.state.nextTapeNodeId++,kernelName:e,inputs:t,outputs:n,saved:s},l=kf(e);l!=null&&(o=l.gradFunc),o!=null&&(u.gradient=a=>(a=a.map((c,p)=>{if(c==null){let m=n[p],d=lo(m.size,m.dtype);return this.makeTensor(d,m.shape,m.dtype)}return c}),o(a.length>1?a:a[0],s,i))),this.state.activeTape.push(u)}keep(e){return e.kept=!0,e}startTape(){this.state.gradientDepth===0&&(this.state.activeTape=[]),this.state.gradientDepth++}endTape(){this.state.gradientDepth--}startScope(e){let t={track:[],name:"unnamed scope",id:this.state.nextScopeId++};e&&(t.name=e),this.state.scopeStack.push(t),this.state.activeScope=t}endScope(e){let t=Ju(e),n=new Set(t.map(s=>s.id));for(let s=0;s<this.state.activeScope.track.length;s++){let i=this.state.activeScope.track[s];!i.kept&&!n.has(i.id)&&i.dispose()}let o=this.state.scopeStack.pop();this.state.activeScope=this.state.scopeStack.length===0?null:this.state.scopeStack[this.state.scopeStack.length-1],t.forEach(s=>{!s.kept&&s.scopeId===o.id&&this.track(s)})}gradients(e,t,n,o=!1){if(E(t.length>0,()=>"gradients() received an empty list of xs."),n!=null&&n.dtype!=="float32")throw new Error(`dy must have 'float32' dtype, but has '${n.dtype}'`);let s=this.scopedRun(()=>this.startTape(),()=>this.endTape(),()=>this.tidy("forward",e));E(s instanceof et,()=>"The result y returned by f() must be a tensor.");let i=Fx(this.state.activeTape,t,s);if(!o&&i.length===0&&t.length>0)throw new Error("Cannot compute gradient of y=f(x) with respect to x. Make sure that the f you passed encloses all operations that lead from x to y.");return this.tidy("backward",()=>{let u={};u[s.id]=n??IR(s.shape),Dx(u,i,a=>this.tidy(a),vR);let l=t.map(a=>u[a.id]);return this.state.gradientDepth===0&&(this.state.activeTape.forEach(a=>{for(let c of a.saved)c.dispose()}),this.state.activeTape=null),{value:s,grads:l}})}customGrad(e){return E(io(e),()=>"The f passed in customGrad(f) must be a function."),(...t)=>{E(t.every(u=>u instanceof et),()=>"The args passed in customGrad(f)(x1, x2,...) must all be tensors");let n,o={};t.forEach((u,l)=>{o[l]=u});let s=(u,l)=>(n=e(...t,l),E(n.value instanceof et,()=>"The function f passed in customGrad(f) must return an object where `obj.value` is a tensor"),E(io(n.gradFunc),()=>"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function."),n.value),i=(u,l)=>{let a=n.gradFunc(u,l),c=Array.isArray(a)?a:[a];E(c.length===t.length,()=>"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function that returns the same number of tensors as inputs passed to f(...)."),E(c.every(m=>m instanceof et),()=>"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function that returns a list of only tensors.");let p={};return c.forEach((m,d)=>{p[d]=()=>m}),p};return this.runKernelFunc({forwardFunc:s,backwardsFunc:i,inputs:o})}}readSync(e){return this.state.tensorInfo.get(e).backend.readSync(e)}read(e){return this.state.tensorInfo.get(e).backend.read(e)}readToGPU(e,t){return this.state.tensorInfo.get(e).backend.readToGPU(e,t)}async time(e){let t=Nn(),n=await this.backend.time(e);return n.wallMs=Nn()-t,n}track(e){return this.state.activeScope!=null&&(e.scopeId=this.state.activeScope.id,this.state.activeScope.track.push(e)),e}get registeredVariables(){return this.state.registeredVariables}reset(){this.pendingBackendInitId++,this.state.dispose(),this.ENV.reset(),this.state=new el;for(let e in this.registry)this.disposeRegisteredKernels(e),this.registry[e].dispose(),delete this.registry[e];this.backendName=null,this.backendInstance=null,this.pendingBackendInit=null}};xa.nextTensorId=0;xa.nextVariableId=0;function IR(r){let e=yf($e(r),"float32");return T.makeTensor(e,r,"float32")}function Wf(){let r=If();if(r._tfengine==null){let e=new Rs(r);r._tfengine=new xa(e)}return ax(r._tfengine.ENV),Bx(()=>r._tfengine),r._tfengine}var T=Wf();function vR(r,e){let t={a:r,b:e};return T.runKernel("Add",t)}var Vr={};Qt(Vr,{isBrowser:()=>Gf,isMobile:()=>kR,mockIsMobile:()=>_R});function SR(){return typeof navigator<"u"&&navigator!=null}var Vf;function _R(r){Vf=r}function kR(r){if(Vf!==void 0)return Vf;if(r||SR()){if(r||(r=navigator),r.product==="ReactNative")return!0;let e=r.userAgent||r.vendor||(typeof window<"u"?window.opera:"");if(!e){let t=r;return t.userAgentData&&t.userAgentData.mobile}return/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(e)||/1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(e.substr(0,4))}return!1}function Gf(){return typeof window<"u"&&window.document!=null||typeof WorkerGlobalScope<"u"}var ut=S();ut.registerFlag("DEBUG",()=>!1,r=>{r&&console.warn("Debugging mode is ON. The output of every math call will be downloaded to CPU and checked for NaNs. This significantly impacts performance.")});ut.registerFlag("IS_BROWSER",()=>Gf());ut.registerFlag("IS_NODE",()=>typeof process<"u"&&typeof process.versions<"u"&&typeof process.versions.node<"u");ut.registerFlag("IS_CHROME",()=>typeof navigator<"u"&&navigator!=null&&navigator.userAgent!=null&&/Chrome/.test(navigator.userAgent)&&/Google Inc/.test(navigator.vendor));ut.registerFlag("IS_SAFARI",()=>typeof navigator<"u"&&navigator!=null&&navigator.userAgent!=null&&/Safari/.test(navigator.userAgent)&&/Apple/.test(navigator.vendor));ut.registerFlag("PROD",()=>!1);ut.registerFlag("TENSORLIKE_CHECK_SHAPE_CONSISTENCY",()=>ut.getBool("DEBUG"));ut.registerFlag("DEPRECATION_WARNINGS_ENABLED",()=>!0);ut.registerFlag("IS_TEST",()=>!1);ut.registerFlag("CHECK_COMPUTATION_FOR_ERRORS",()=>ut.getBool("DEBUG"));ut.registerFlag("WRAP_TO_IMAGEBITMAP",()=>!1);ut.registerFlag("CANVAS2D_WILL_READ_FREQUENTLY_FOR_GPU",()=>!1);ut.registerFlag("USE_SETTIMEOUTCUSTOM",()=>!1);function ba(r,e){let t=r;if(Je(r))return e==="string"?[]:[r.length];if(Qu(r)){let o=r.channels||"RGBA";return[r.height,r.width*o.length]}else if(Zu(r))return[r.buffer.size/(e==null?4:so(e))];if(!Array.isArray(r))return[];let n=[];for(;Array.isArray(t)||Je(t)&&e!=="string";)n.push(t.length),t=t[0];return Array.isArray(r)&&S().getBool("TENSORLIKE_CHECK_SHAPE_CONSISTENCY")&&Gx(r,n,[]),n}function Gx(r,e,t){if(t=t||[],!Array.isArray(r)&&!Je(r)){E(e.length===0,()=>`Element arr[${t.join("][")}] is a primitive, but should be an array/TypedArray of ${e[0]} elements`);return}E(e.length>0,()=>`Element arr[${t.join("][")}] should be a primitive, but is an array of ${r.length} elements`),E(r.length===e[0],()=>`Element arr[${t.join("][")}] should have ${e[0]} elements, but has ${r.length} elements`);let n=e.slice(1);for(let o=0;o<r.length;++o)Gx(r[o],n,t.concat(o))}function Vx(r,e,t,n){if(r!=="string_or_numeric"){if(r==null)throw new Error("Expected dtype cannot be null.");if(r!=="numeric"&&r!==e||r==="numeric"&&e==="string")throw new Error(`Argument '${t}' passed to '${n}' must be ${r} tensor, but got ${e} tensor`)}}function N(r,e,t,n="numeric"){if(r instanceof Df())return Vx(n,r.dtype,e,t),r;let o=Ar(r);if(o!=="string"&&["bool","int32","float32"].indexOf(n)>=0&&(o=n),Vx(n,o,e,t),r==null||!Je(r)&&!Array.isArray(r)&&typeof r!="number"&&typeof r!="boolean"&&typeof r!="string"){let l=r==null?"null":r.constructor.name;throw new Error(`Argument '${e}' passed to '${t}' must be a Tensor or TensorLike, but got '${l}'`)}let s=ba(r,o);!Je(r)&&!Array.isArray(r)&&(r=[r]);let u=o!=="string"?Oo(r,o):Ur(r,[],!0);return T.makeTensor(u,s,o)}function zx(r,e,t,n="numeric"){if(!Array.isArray(r))throw new Error(`Argument ${e} passed to ${t} must be a \`Tensor[]\` or \`TensorLike[]\``);return r.map((s,i)=>N(s,`${e}[${i}]`,t,n))}var TR="__op";function D(r){let e=Object.keys(r);if(e.length!==1)throw new Error(`Please provide an object with a single key (operation name) mapping to a function. Got an object with ${e.length} keys.`);let t=e[0],n=r[t];t.endsWith("_")&&(t=t.substring(0,t.length-1)),t=t+TR;let o=(...s)=>{T.startScope(t);try{let i=n(...s);return sn(i)&&console.error("Cannot return a Promise inside of tidy."),T.endScope(i),i}catch(i){throw T.endScope(null),i}};return Object.defineProperty(o,"name",{value:t,configurable:!0}),o}function ER(r,e){let t=N(r,"real","complex"),n=N(e,"imag","complex");zi(t.shape,n.shape,`real and imag shapes, ${t.shape} and ${n.shape}, must match in call to tf.complex().`);let o={real:t,imag:n};return T.runKernel(Ps,o)}var tl=D({complex_:ER});function Wo(r,e,t,n){if(n==null)n=Ar(r);else if(n==="complex64")throw new Error("Cannot construct a complex64 tensor directly. Please use tf.complex(real, imag).");if(Zu(r)||Qu(r)){if(n!=="float32"&&n!=="int32")throw new Error(`Creating tensor from GPU data only supports 'float32'|'int32' dtype, while the dtype is ${n}.`);return T.backend.createTensorFromGPUData(r,e||t,n)}if(!Je(r)&&!Array.isArray(r)&&typeof r!="number"&&typeof r!="boolean"&&typeof r!="string")throw new Error("values passed to tensor(values) must be a number/boolean/string or an array of numbers/booleans/strings, or a TypedArray");if(e!=null){Gt(e);let o=$e(e),s=$e(t);E(o===s,()=>`Based on the provided shape, [${e}], the tensor should have ${o} values but has ${s}`);for(let i=0;i<t.length;++i){let u=t[i],l=i===t.length-1?u!==$e(e.slice(i)):!0;E(t[i]===e[i]||!l,()=>`Error creating a new Tensor. Inferred shape (${t}) does not match the provided shape (${e}). `)}}return!Je(r)&&!Array.isArray(r)&&(r=[r]),e=e||t,r=n!=="string"?Oo(r,n):Ur(r,[],!0),T.makeTensor(r,e,n)}function Vo(r,e,t){let n=ba(r,t);return Wo(r,e,n,t)}var It=class r{static join(e){return new r(e).slice()}constructor(e){if(this.shards=[],this.previousShardIndex=0,e==null||(e instanceof Array||(e=[e]),e=e.map(n=>Je(n)?n.buffer:n),e.length===0))return;this.bufferUniformSize=e[0].byteLength;let t=0;for(let n=0;n<e.length;n++){let o=e[n];n!==e.length-1&&o.byteLength!==this.bufferUniformSize&&(this.bufferUniformSize=void 0);let s=t+o.byteLength;this.shards.push({buffer:o,start:t,end:s}),t=s}this.shards.length===0&&(this.byteLength=0),this.byteLength=this.shards[this.shards.length-1].end}slice(e=0,t=this.byteLength){if(this.shards.length===0)return new ArrayBuffer(0);if(e=isNaN(Number(e))?0:e,t=isNaN(Number(t))?0:t,e=Math.max(0,e),t=Math.min(this.byteLength,t),t<=e)return new ArrayBuffer(0);let n=this.findShardForByte(e);if(n===-1)throw new Error(`Could not find start shard for byte ${e}`);let o=t-e,s=new ArrayBuffer(o),i=new Uint8Array(s),u=0;for(let l=n;l<this.shards.length;l++){let a=this.shards[l],p=e+u-a.start,m=u,f=Math.min(t,a.end)-a.start,h=new Uint8Array(a.buffer,p,f-p);if(i.set(h,m),u+=h.length,t<a.end)break}return s}findShardForByte(e){if(this.shards.length===0||e<0||e>=this.byteLength)return-1;if(this.bufferUniformSize!=null)return this.previousShardIndex=Math.floor(e/this.bufferUniformSize),this.previousShardIndex;function t(o){return e<o.start?-1:e>=o.end?1:0}if(t(this.shards[this.previousShardIndex])===0)return this.previousShardIndex;let n=RR(this.shards,t);return n===-1?-1:(this.previousShardIndex=n,this.previousShardIndex)}};function RR(r,e){let t=0,n=r.length;for(;t<=n;){let o=Math.floor((n-t)/2)+t,s=e(r[o]);if(s===0)return o;s<0?n=o:t=o+1}return-1}function Hx(r){S().getBool("DEPRECATION_WARNINGS_ENABLED")&&console.warn(r+" You can disable deprecation warnings with tf.disableDeprecationWarnings().")}Ux(Hx);function qt(){return T}function NR(){return T.memory()}function me(r,e){return T.tidy(r,e)}function Ue(r){Ju(r).forEach(t=>t.dispose())}function zf(r){return T.keep(r)}function AR(r){return T.setBackend(r)}function $R(){return T.ready()}function FR(){return T.backendName}function rl(r,e,t=1){return T.registerBackend(r,e,t)}function DR(){return T.backend}var Hf=typeof Buffer<"u"&&(typeof Blob>"u"||typeof atob>"u"||typeof btoa>"u");function qx(r){return Hf?Buffer.byteLength(r,"utf8"):new Blob([r]).size}function Kx(r){if(Hf)return Buffer.from(r).toString("base64");let e=new Uint8Array(r),t="";for(let n=0,o=e.length;n<o;n++)t+=String.fromCharCode(e[n]);return btoa(t)}function jx(r){if(Hf){let n=Buffer.from(r,"base64");return n.buffer.slice(n.byteOffset,n.byteOffset+n.byteLength)}let e=atob(r),t=new Uint8Array(e.length);for(let n=0;n<e.length;++n)t.set([e.charCodeAt(n)],n);return t.buffer}function nl(r,e){let t={modelTopology:r.modelTopology,format:r.format,generatedBy:r.generatedBy,convertedBy:r.convertedBy,weightsManifest:e};return r.signature!=null&&(t.signature=r.signature),r.userDefinedMetadata!=null&&(t.userDefinedMetadata=r.userDefinedMetadata),r.modelInitializer!=null&&(t.modelInitializer=r.modelInitializer),r.initializerSignature!=null&&(t.initializerSignature=r.initializerSignature),r.trainingConfig!=null&&(t.trainingConfig=r.trainingConfig),t}function Xx(r,e,t){let n={modelTopology:r.modelTopology,format:r.format,generatedBy:r.generatedBy,convertedBy:r.convertedBy};if(r.trainingConfig!=null&&(n.trainingConfig=r.trainingConfig),r.weightsManifest!=null){if(!e)throw new Error("modelJSON has weightsManifest but weightSpecs is null");if(!t)throw new Error("modelJSON has weightsManifest but weightData is null");n.weightSpecs=e,n.weightData=t}return r.signature!=null&&(n.signature=r.signature),r.userDefinedMetadata!=null&&(n.userDefinedMetadata=r.userDefinedMetadata),r.modelInitializer!=null&&(n.modelInitializer=r.modelInitializer),r.initializerSignature!=null&&(n.initializerSignature=r.initializerSignature),n}async function ol(r,e){let t,n;return r.weightsManifest!=null&&([t,n]=await e(r.weightsManifest)),Xx(r,t,n)}function br(r){if(r.modelTopology instanceof ArrayBuffer)throw new Error("Expected JSON model topology, received ArrayBuffer.");return{dateSaved:new Date,modelTopologyType:"JSON",modelTopologyBytes:r.modelTopology==null?0:qx(JSON.stringify(r.modelTopology)),weightSpecsBytes:r.weightSpecs==null?0:qx(JSON.stringify(r.weightSpecs)),weightDataBytes:r.weightData==null?0:new It(r.weightData).byteLength}}function sl(r){let e=[];for(let t of r)e.push(...t.weights);return e}var vt=class r{constructor(){this.saveRouters=[],this.loadRouters=[]}static getInstance(){return r.instance==null&&(r.instance=new r),r.instance}static registerSaveRouter(e){r.getInstance().saveRouters.push(e)}static registerLoadRouter(e){r.getInstance().loadRouters.push(e)}static getSaveHandlers(e){return r.getHandlers(e,"save")}static getLoadHandlers(e,t){return r.getHandlers(e,"load",t)}static getHandlers(e,t,n){let o=[];return(t==="load"?r.getInstance().loadRouters:r.getInstance().saveRouters).forEach(i=>{let u=i(e,n);u!==null&&o.push(u)}),o}};var qf="tensorflowjs",Kf=1,$n="models_store",Gr="model_info_store";function Yx(){if(!S().getBool("IS_BROWSER"))throw new Error("Failed to obtain IndexedDB factory because the current environmentis not a web browser.");let r=typeof window>"u"?self:window,e=r.indexedDB||r.mozIndexedDB||r.webkitIndexedDB||r.msIndexedDB||r.shimIndexedDB;if(e==null)throw new Error("The current browser does not appear to support IndexedDB.");return e}function jf(r){let e=r.result;e.createObjectStore($n,{keyPath:"modelPath"}),e.createObjectStore(Gr,{keyPath:"modelPath"})}var er=class{constructor(e){if(this.indexedDB=Yx(),e==null||!e)throw new Error("For IndexedDB, modelPath must not be null, undefined or empty.");this.modelPath=e}async save(e){if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserLocalStorage.save() does not support saving model topology in binary formats yet.");return this.databaseAction(this.modelPath,e)}async load(){return this.databaseAction(this.modelPath)}databaseAction(e,t){return new Promise((n,o)=>{let s=this.indexedDB.open(qf,Kf);s.onupgradeneeded=()=>jf(s),s.onsuccess=()=>{let i=s.result;if(t==null){let u=i.transaction($n,"readonly"),a=u.objectStore($n).get(this.modelPath);a.onsuccess=()=>{if(a.result==null)return i.close(),o(new Error(`Cannot find model with path '${this.modelPath}' in IndexedDB.`));n(a.result.modelArtifacts)},a.onerror=c=>(i.close(),o(a.error)),u.oncomplete=()=>i.close()}else{t.weightData=It.join(t.weightData);let u=br(t),l=i.transaction(Gr,"readwrite"),a=l.objectStore(Gr),c;try{c=a.put({modelPath:this.modelPath,modelArtifactsInfo:u})}catch(m){return o(m)}let p;c.onsuccess=()=>{p=i.transaction($n,"readwrite");let m=p.objectStore($n),d;try{d=m.put({modelPath:this.modelPath,modelArtifacts:t,modelArtifactsInfo:u})}catch(f){return o(f)}d.onsuccess=()=>n({modelArtifactsInfo:u}),d.onerror=f=>{a=l.objectStore(Gr);let h=a.delete(this.modelPath);h.onsuccess=()=>(i.close(),o(d.error)),h.onerror=g=>(i.close(),o(d.error))}},c.onerror=m=>(i.close(),o(c.error)),l.oncomplete=()=>{p==null?i.close():p.oncomplete=()=>i.close()}}},s.onerror=i=>o(s.error)})}};er.URL_SCHEME="indexeddb://";var Qx=r=>S().getBool("IS_BROWSER")&&!Array.isArray(r)&&r.startsWith(er.URL_SCHEME)?MR(r.slice(er.URL_SCHEME.length)):null;vt.registerSaveRouter(Qx);vt.registerLoadRouter(Qx);function MR(r){return new er(r)}function OR(r){return r.startsWith(er.URL_SCHEME)?r.slice(er.URL_SCHEME.length):r}var al=class{constructor(){this.indexedDB=Yx()}async listModels(){return new Promise((e,t)=>{let n=this.indexedDB.open(qf,Kf);n.onupgradeneeded=()=>jf(n),n.onsuccess=()=>{let o=n.result,s=o.transaction(Gr,"readonly"),u=s.objectStore(Gr).getAll();u.onsuccess=()=>{let l={};for(let a of u.result)l[a.modelPath]=a.modelArtifactsInfo;e(l)},u.onerror=l=>(o.close(),t(u.error)),s.oncomplete=()=>o.close()},n.onerror=o=>t(n.error)})}async removeModel(e){return e=OR(e),new Promise((t,n)=>{let o=this.indexedDB.open(qf,Kf);o.onupgradeneeded=()=>jf(o),o.onsuccess=()=>{let s=o.result,i=s.transaction(Gr,"readwrite"),u=i.objectStore(Gr),l=u.get(e),a;l.onsuccess=()=>{if(l.result==null)return s.close(),n(new Error(`Cannot find model with path '${e}' in IndexedDB.`));{let c=u.delete(e),p=()=>{a=s.transaction($n,"readwrite");let d=a.objectStore($n).delete(e);d.onsuccess=()=>t(l.result.modelArtifactsInfo),d.onerror=f=>n(l.error)};c.onsuccess=p,c.onerror=m=>(p(),s.close(),n(l.error))}},l.onerror=c=>(s.close(),n(l.error)),i.oncomplete=()=>{a==null?s.close():a.oncomplete=()=>s.close()}},o.onerror=s=>n(o.error)})}};var yr="/",Go="tensorflowjs_models",Zx="info",BR="model_topology",LR="weight_specs",UR="weight_data",WR="model_metadata";function Jx(r){return{info:[Go,r,Zx].join(yr),topology:[Go,r,BR].join(yr),weightSpecs:[Go,r,LR].join(yr),weightData:[Go,r,UR].join(yr),modelMetadata:[Go,r,WR].join(yr)}}function eb(r){for(let e of Object.values(r))window.localStorage.removeItem(e)}function VR(r){let e=r.split(yr);if(e.length<3)throw new Error(`Invalid key format: ${r}`);return e.slice(1,e.length-1).join(yr)}function GR(r){return r.startsWith(tr.URL_SCHEME)?r.slice(tr.URL_SCHEME.length):r}var tr=class{constructor(e){if(!S().getBool("IS_BROWSER")||typeof window>"u"||typeof window.localStorage>"u")throw new Error("The current environment does not support local storage.");if(this.LS=window.localStorage,e==null||!e)throw new Error("For local storage, modelPath must not be null, undefined or empty.");this.modelPath=e,this.keys=Jx(this.modelPath)}async save(e){if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserLocalStorage.save() does not support saving model topology in binary formats yet.");{let t=JSON.stringify(e.modelTopology),n=JSON.stringify(e.weightSpecs),o=br(e),s=It.join(e.weightData);try{this.LS.setItem(this.keys.info,JSON.stringify(o)),this.LS.setItem(this.keys.topology,t),this.LS.setItem(this.keys.weightSpecs,n),this.LS.setItem(this.keys.weightData,Kx(s));let i={format:e.format,generatedBy:e.generatedBy,convertedBy:e.convertedBy,signature:e.signature!=null?e.signature:void 0,userDefinedMetadata:e.userDefinedMetadata!=null?e.userDefinedMetadata:void 0,modelInitializer:e.modelInitializer!=null?e.modelInitializer:void 0,initializerSignature:e.initializerSignature!=null?e.initializerSignature:void 0,trainingConfig:e.trainingConfig!=null?e.trainingConfig:void 0};return this.LS.setItem(this.keys.modelMetadata,JSON.stringify(i)),{modelArtifactsInfo:o}}catch{throw eb(this.keys),new Error(`Failed to save model '${this.modelPath}' to local storage: size quota being exceeded is a possible cause of this failure: modelTopologyBytes=${o.modelTopologyBytes}, weightSpecsBytes=${o.weightSpecsBytes}, weightDataBytes=${o.weightDataBytes}.`)}}}async load(){let e=JSON.parse(this.LS.getItem(this.keys.info));if(e==null)throw new Error(`In local storage, there is no model with name '${this.modelPath}'`);if(e.modelTopologyType!=="JSON")throw new Error("BrowserLocalStorage does not support loading non-JSON model topology yet.");let t={},n=JSON.parse(this.LS.getItem(this.keys.topology));if(n==null)throw new Error(`In local storage, the topology of model '${this.modelPath}' is missing.`);t.modelTopology=n;let o=JSON.parse(this.LS.getItem(this.keys.weightSpecs));if(o==null)throw new Error(`In local storage, the weight specs of model '${this.modelPath}' are missing.`);t.weightSpecs=o;let s=this.LS.getItem(this.keys.modelMetadata);if(s!=null){let u=JSON.parse(s);t.format=u.format,t.generatedBy=u.generatedBy,t.convertedBy=u.convertedBy,u.signature!=null&&(t.signature=u.signature),u.userDefinedMetadata!=null&&(t.userDefinedMetadata=u.userDefinedMetadata),u.modelInitializer!=null&&(t.modelInitializer=u.modelInitializer),u.initializerSignature!=null&&(t.initializerSignature=u.initializerSignature),u.trainingConfig!=null&&(t.trainingConfig=u.trainingConfig)}let i=this.LS.getItem(this.keys.weightData);if(i==null)throw new Error(`In local storage, the binary weight values of model '${this.modelPath}' are missing.`);return t.weightData=jx(i),t}};tr.URL_SCHEME="localstorage://";var tb=r=>S().getBool("IS_BROWSER")&&!Array.isArray(r)&&r.startsWith(tr.URL_SCHEME)?zR(r.slice(tr.URL_SCHEME.length)):null;vt.registerSaveRouter(tb);vt.registerLoadRouter(tb);function zR(r){return new tr(r)}var il=class{constructor(){E(S().getBool("IS_BROWSER"),()=>"Current environment is not a web browser"),E(typeof window>"u"||typeof window.localStorage<"u",()=>"Current browser does not appear to support localStorage"),this.LS=window.localStorage}async listModels(){let e={},t=Go+yr,n=yr+Zx;for(let o=0;o<this.LS.length;++o){let s=this.LS.key(o);if(s.startsWith(t)&&s.endsWith(n)){let i=VR(s);e[i]=JSON.parse(this.LS.getItem(s))}}return e}async removeModel(e){e=GR(e);let t=Jx(e);if(this.LS.getItem(t.info)==null)throw new Error(`Cannot find model at path '${e}'`);let n=JSON.parse(this.LS.getItem(t.info));return eb(t),n}};var rb="://",ya=class r{constructor(){this.managers={}}static getInstance(){return r.instance==null&&(r.instance=new r),r.instance}static registerManager(e,t){E(e!=null,()=>"scheme must not be undefined or null."),e.endsWith(rb)&&(e=e.slice(0,e.indexOf(rb))),E(e.length>0,()=>"scheme must not be an empty string.");let n=r.getInstance();E(n.managers[e]==null,()=>`A model store manager is already registered for scheme '${e}'.`),n.managers[e]=t}static getManager(e){let t=r.getInstance().managers[e];if(t==null)throw new Error(`Cannot find model manager for scheme '${e}'`);return t}static getSchemes(){return Object.keys(r.getInstance().managers)}};var Xf=class{constructor(){this.messageName="setTimeoutCustom",this.functionRefs=[],this.handledMessageCount=0,this.hasEventListener=!1}fetch(e,t){return fetch(e,t)}now(){return performance.now()}encode(e,t){if(t!=="utf-8"&&t!=="utf8")throw new Error(`Browser's encoder only supports utf-8, but got ${t}`);return this.textEncoder==null&&(this.textEncoder=new TextEncoder),this.textEncoder.encode(e)}decode(e,t){return new TextDecoder(t).decode(e)}setTimeoutCustom(e,t){if(typeof window>"u"||!S().getBool("USE_SETTIMEOUTCUSTOM")){setTimeout(e,t);return}this.functionRefs.push(e),setTimeout(()=>{window.postMessage({name:this.messageName,index:this.functionRefs.length-1},"*")},t),this.hasEventListener||(this.hasEventListener=!0,window.addEventListener("message",n=>{if(n.source===window&&n.data.name===this.messageName){n.stopPropagation();let o=this.functionRefs[n.data.index];o(),this.handledMessageCount++,this.handledMessageCount===this.functionRefs.length&&(this.functionRefs=[],this.handledMessageCount=0)}},!0))}isTypedArray(e){return qu(e)}};if(S().get("IS_BROWSER")){S().setPlatform("browser",new Xf);try{ya.registerManager(tr.URL_SCHEME,new il)}catch{}try{ya.registerManager(er.URL_SCHEME,new al)}catch{}}var HR={importFetch:()=>nb()},Yf;var Qf=class{constructor(){this.util=ob(),this.textEncoder=new this.util.TextEncoder}fetch(e,t){return S().global.fetch!=null?S().global.fetch(e,t):(Yf==null&&(Yf=HR.importFetch()),Yf(e,t))}now(){let e=process.hrtime();return e[0]*1e3+e[1]/1e6}encode(e,t){if(t!=="utf-8"&&t!=="utf8")throw new Error(`Node built-in encoder only supports utf-8, but got ${t}`);return this.textEncoder.encode(e)}decode(e,t){return e.length===0?"":new this.util.TextDecoder(t).decode(e)}isTypedArray(e){return this.util.types.isFloat32Array(e)||this.util.types.isInt32Array(e)||this.util.types.isUint8Array(e)||this.util.types.isUint8ClampedArray(e)}};S().get("IS_NODE")&&!S().get("IS_BROWSER")&&S().setPlatform("node",new Qf);function fe(r,e="float32",t){return e=e||"float32",Gt(r),new Jt(r,e,t)}function qR(r,e){let t=N(r,"x","cast");if(!xf(e))throw new Error(`Failed to cast to unknown dtype ${e}`);if(e==="string"&&t.dtype!=="string"||e!=="string"&&t.dtype==="string")throw new Error("Only strings can be casted to strings");let n={x:t},o={dtype:e};return T.runKernel(mr,n,o)}var lt=D({cast_:qR});function KR(r){let t={x:N(r,"x","clone","string_or_numeric")};return T.runKernel(dr,t)}var zo=D({clone_:KR});function sb(r,e=!1){console.log(r.toString(e))}Wf();var jR={buffer:fe,cast:lt,clone:zo,print:sb};Lx(jR);function XR(r,e){let t=N(r,"a","add"),n=N(e,"b","add");[t,n]=qe(t,n);let o={a:t,b:n};return T.runKernel("Add",o)}var ne=D({add_:XR});function YR(r,e){let t=N(r,"a","floorDiv"),n=N(e,"b","floorDiv");[t,n]=qe(t,n);let o={a:t,b:n};return T.runKernel($r,o)}var ab=D({floorDiv_:YR});function QR(r,e){let t=N(r,"a","div"),n=N(e,"b","div");if([t,n]=qe(t,n),t.dtype==="int32"&&n.dtype==="int32")return ab(t,n);let o={a:t,b:n},s={};return T.runKernel(fo,o,s)}var Me=D({div_:QR});function ZR(r,e){let t=N(r,"a","mul"),n=N(e,"b","mul");[t,n]=qe(t,n);let o={a:t,b:n};return T.runKernel(Mr,o)}var Y=D({mul_:ZR});function JR(r){let e=N(r,"x","abs");if(e.dtype==="complex64"){let t={x:e};return T.runKernel(iu,t)}else{let t={x:e};return T.runKernel("Abs",t)}}var ib=D({abs_:JR});function eN(r,e,t,n,o="NHWC",s){let i=r[3],u=[...e,i],l=lb(o);return eh(r,u,t,s,n,null,null,l)}function tN(r,e,t,n,o,s,i="channelsLast"){let[u,l]=Ca(e),a;if(i==="channelsLast")a=[u,l,r[3],r[3]];else if(i==="channelsFirst")a=[u,l,r[1],r[1]];else throw new Error(`Unknown dataFormat ${i}`);return eh(r,a,t,n,o,s,!1,i)}function rN(r,e,t,n,o,s,i="NDHWC"){let[u,l,a]=Zf(e),c,p;if(i==="NDHWC")p="channelsLast",c=[u,l,a,r[4],r[4]];else if(i==="NCDHW")p="channelsFirst",c=[u,l,a,r[1],r[1]];else throw new Error(`Unknown dataFormat ${i}`);return ub(r,c,t,n,o,!1,p,s)}function eh(r,e,t,n,o,s,i=!1,u="channelsLast"){let[l,a,c,p]=[-1,-1,-1,-1];if(u==="channelsLast")[l,a,c,p]=r;else if(u==="channelsFirst")[l,p,a,c]=r;else throw new Error(`Unknown dataFormat ${u}`);let[m,d,,f]=e,[h,g]=Ca(t),[x,y]=Ca(n),w=qo(m,x),I=qo(d,y),{padInfo:_,outHeight:$,outWidth:A}=sN(o,a,c,h,g,w,I,s,u),F=i?f*p:f,O;return u==="channelsFirst"?O=[l,F,$,A]:u==="channelsLast"&&(O=[l,$,A,F]),{batchSize:l,dataFormat:u,inHeight:a,inWidth:c,inChannels:p,outHeight:$,outWidth:A,outChannels:F,padInfo:_,strideHeight:h,strideWidth:g,filterHeight:m,filterWidth:d,effectiveFilterHeight:w,effectiveFilterWidth:I,dilationHeight:x,dilationWidth:y,inShape:r,outShape:O,filterShape:e}}function ub(r,e,t,n,o,s=!1,i="channelsLast",u){let[l,a,c,p,m]=[-1,-1,-1,-1,-1];if(i==="channelsLast")[l,a,c,p,m]=r;else if(i==="channelsFirst")[l,m,a,c,p]=r;else throw new Error(`Unknown dataFormat ${i}`);let[d,f,h,,g]=e,[x,y,w]=Zf(t),[I,_,$]=Zf(n),A=qo(d,I),F=qo(f,_),O=qo(h,$),{padInfo:B,outDepth:H,outHeight:K,outWidth:ie}=aN(o,a,c,p,x,y,w,A,F,O,u),de=s?g*m:g,he;return i==="channelsFirst"?he=[l,de,H,K,ie]:i==="channelsLast"&&(he=[l,H,K,ie,de]),{batchSize:l,dataFormat:i,inDepth:a,inHeight:c,inWidth:p,inChannels:m,outDepth:H,outHeight:K,outWidth:ie,outChannels:de,padInfo:B,strideDepth:x,strideHeight:y,strideWidth:w,filterDepth:d,filterHeight:f,filterWidth:h,effectiveFilterDepth:A,effectiveFilterHeight:F,effectiveFilterWidth:O,dilationDepth:I,dilationHeight:_,dilationWidth:$,inShape:r,outShape:he,filterShape:e}}function nN(r,e,t,n,o){n==null&&(n=th(r,e,t));let s=r[0],i=r[1],u=wa((s-e+2*n)/t+1,o),l=wa((i-e+2*n)/t+1,o);return[u,l]}function oN(r,e,t,n,o,s){o==null&&(o=th(r,e[0],n[0]));let i=[0,0,0,t];for(let u=0;u<3;u++)r[u]+2*o>=e[u]&&(i[u]=wa((r[u]-e[u]+2*o)/n[u]+1,s));return i}function th(r,e,t,n=1){let o=qo(e,n);return Math.floor((r[0]*(t-1)-t+o)/2)}function Ca(r){return typeof r=="number"?[r,r,r]:r.length===2?[r[0],r[1],1]:r}function Zf(r){return typeof r=="number"?[r,r,r]:r}function qo(r,e){return e<=1?r:r+(r-1)*(e-1)}function sN(r,e,t,n,o,s,i,u,l){let a,c,p;if(typeof r=="number"){a={top:r,bottom:r,left:r,right:r,type:r===0?"VALID":"NUMBER"};let d=nN([e,t],s,n,r,u);c=d[0],p=d[1]}else if(r==="same"){c=Math.ceil(e/n),p=Math.ceil(t/o);let m=Math.max(0,(c-1)*n+s-e),d=Math.max(0,(p-1)*o+i-t),f=Math.floor(m/2),h=m-f,g=Math.floor(d/2),x=d-g;a={top:f,bottom:h,left:g,right:x,type:"SAME"}}else if(r==="valid")a={top:0,bottom:0,left:0,right:0,type:"VALID"},c=Math.ceil((e-s+1)/n),p=Math.ceil((t-i+1)/o);else if(typeof r=="object"){let m=l==="channelsLast"?r[1][0]:r[2][0],d=l==="channelsLast"?r[1][1]:r[2][1],f=l==="channelsLast"?r[2][0]:r[3][0],h=l==="channelsLast"?r[2][1]:r[3][1];a={top:m,bottom:d,left:f,right:h,type:m===0&&d===0&&f===0&&h===0?"VALID":"EXPLICIT"},c=wa((e-s+m+d)/n+1,u),p=wa((t-i+f+h)/o+1,u)}else throw Error(`Unknown padding parameter: ${r}`);return{padInfo:a,outHeight:c,outWidth:p}}function aN(r,e,t,n,o,s,i,u,l,a,c){let p,m,d,f;if(r==="valid"&&(r=0),typeof r=="number"){p={top:r,bottom:r,left:r,right:r,front:r,back:r,type:r===0?"VALID":"NUMBER"};let g=oN([e,t,n,1],[u,l,a],1,[o,s,i],r,c);m=g[0],d=g[1],f=g[2]}else if(r==="same"){m=Math.ceil(e/o),d=Math.ceil(t/s),f=Math.ceil(n/i);let h=(m-1)*o+u-e,g=(d-1)*s+l-t,x=(f-1)*i+a-n,y=Math.floor(h/2),w=h-y,I=Math.floor(g/2),_=g-I,$=Math.floor(x/2),A=x-$;p={top:I,bottom:_,left:$,right:A,front:y,back:w,type:"SAME"}}else throw Error(`Unknown padding parameter: ${r}`);return{padInfo:p,outDepth:m,outHeight:d,outWidth:f}}function wa(r,e){if(!e)return Math.trunc(r);switch(e){case"round":return Math.round(r);case"ceil":return Math.ceil(r);case"floor":return Math.floor(r);default:throw new Error(`Unknown roundingMode ${e}`)}}function Jf(r){let[e,t,n]=Ca(r);return e===1&&t===1&&n===1}function Ia(r,e){return Jf(r)||Jf(e)}function ul(r){return Ca(r).every(e=>e>0)}function lb(r){if(r==="NHWC")return"channelsLast";if(r==="NCHW")return"channelsFirst";throw new Error(`Unknown dataFormat ${r}`)}function Fn(r,e,t){if(t!=null){if(typeof e=="string")throw Error(`Error in ${r}: pad must be an integer when using dimRoundingMode ${t} but got pad ${e}.`);if(typeof e=="number")E(Es(e),()=>`Error in ${r}: pad must be an integer when using dimRoundingMode ${t} but got pad ${e}.`);else if(typeof e=="object")e.forEach(n=>{n.forEach(o=>{E(Es(o),()=>`Error in ${r}: pad must be an integer when using dimRoundingMode ${t} but got pad ${o}.`)})});else throw Error(`Error in ${r}: Unknown padding parameter: ${e}`)}}function iN(r,e){let n={x:N(r,"x","reshape","string_or_numeric")},o={shape:e};return T.runKernel(To,n,o)}var _e=D({reshape_:iN});function uN(r,e=0){E(r.length>=1,()=>"Pass at least one tensor to concat");let t=zx(r,"tensors","concat","string_or_numeric");if(t[0].dtype==="complex64"&&t.forEach(s=>{if(s.dtype!=="complex64")throw new Error(`Cannot concatenate complex64 tensors with a tensor
          with dtype ${s.dtype}. `)}),t.length===1)return zo(t[0]);let n=t,o={axis:e};return T.runKernel(mo,n,o)}var cb=D({concat_:uN});function lN(r){let t={x:N(r,"x","sigmoid","float32")};return T.runKernel(Or,t)}var ll=D({sigmoid_:lN});function cN(r,e,t){let n=N(r,"x","slice","string_or_numeric");if(n.rank===0)throw new Error("Slicing scalar is not possible");let o={x:n},s={begin:e,size:t};return T.runKernel(In,o,s)}var va=D({slice_:cN});function pN(r,e,t){let n=N(r,"x","bincount"),o=N(e,"weights","bincount");E(n.dtype==="int32",()=>`Error in bincount: input dtype must be int32, but got ${n.dtype}`),E(t>=0,()=>`size must be non-negative, but got ${t}.`),E(o.size===n.size||o.size===0,()=>`Error in bincount: weights must have the same size as input or0-length, but got input shape: ${n.shape}, weights shape: ${o.shape}.`);let s={x:n,weights:o},i={size:t};return T.runKernel(an,s,i)}var pb=D({bincount_:pN});function mN(r,e){let t=N(r,"broadcastTo","x"),n=t.shape;if(Gt(e),e.length<t.rank)throw new Error(`broadcastTo(): shape.length=${e.length} < input.rank=${t.rank}.`);if(e.length>t.rank){let a=t.shape.slice();for(;a.length<e.length;)a.unshift(1);t=_e(t,a)}let o=t.shape,s=Array.from(e);for(let a=e.length-1;a>=0;a--)if(o[a]===e[a])s[a]=1;else if(t.shape[a]!==1)throw new Error(`broadcastTo(): [${n}] cannot be broadcast to [${e}].`);if(s.map((a,c)=>a>1?c:-1).filter(a=>a>=0).length===0)return zo(t);let u={x:t},l={reps:s};return T.runKernel(fr,u,l)}var Dn=D({broadcastTo_:mN});function cl(r,e,t){Gt(r),t=t||Ar(e);let n={shape:r,value:e,dtype:t};return T.runKernel(bo,{},n)}function dN(r,e,t,n,o="NHWC",s=[1,1],i){let u=N(r,"x","conv2d","float32"),l=N(e,"filter","conv2d","float32"),a=u,c=!1;u.rank===3&&(c=!0,a=_e(u,[1,u.shape[0],u.shape[1],u.shape[2]])),E(a.rank===4,()=>`Error in conv2d: input must be rank 4, but got rank ${a.rank}.`),E(l.rank===4,()=>`Error in conv2d: filter must be rank 4, but got rank ${l.rank}.`),Fn("conv2d",n,i);let p=o==="NHWC"?a.shape[3]:a.shape[1];E(p===l.shape[2],()=>`Error in conv2d: depth of input (${p}) must match input depth for filter ${l.shape[2]}.`),E(Ia(t,s),()=>`Error in conv2D: Either strides or dilations must be 1. Got strides ${t} and dilations '${s}'`),E(ul(s),()=>"Error in conv2D: Dilated rates should be larger than 0."),E(ul(t),()=>"Error in conv2D: Strides should be larger than 0.");let m={x:a,filter:l},d={strides:t,pad:n,dataFormat:o,dilations:s,dimRoundingMode:i},f=T.runKernel(un,m,d);return c?_e(f,[f.shape[1],f.shape[2],f.shape[3]]):f}var mb=D({conv2d_:dN});function fN(r,e,t,n,o,s="NHWC",i){E(r.length===e.rank,()=>`Length of inShape (${r.length}) and rank of dy (${e.rank}) must match`);let u=r,l=e,a=!1;e.rank===3&&(a=!0,l=_e(e,[1,e.shape[0],e.shape[1],e.shape[2]]),u=[1,r[0],r[1],r[2]]),E(u.length===4,()=>`Error in conv2dDerInput: inShape must be length 4, but got length ${u.length}.`),E(l.rank===4,()=>`Error in conv2dDerInput: dy must be rank 4, but got rank ${l.rank}`),E(t.rank===4,()=>`Error in conv2dDerInput: filter must be rank 4, but got rank ${t.rank}`);let c=s==="NHWC"?u[3]:u[1],p=s==="NHWC"?l.shape[3]:l.shape[1];E(c===t.shape[2],()=>`Error in conv2dDerInput: depth of input (${c}) must match input depth for filter ${t.shape[2]}.`),E(p===t.shape[3],()=>`Error in conv2dDerInput: depth of output (${p}) must match output depth for filter ${t.shape[3]}.`),Fn("conv2dDerInput",o,i);let m={dy:l,filter:t},d={strides:n,pad:o,dataFormat:s,dimRoundingMode:i,inputShape:u},f=T.runKernel(ln,m,d);return a?_e(f,[f.shape[1],f.shape[2],f.shape[3]]):f}var db=D({conv2DBackpropInput_:fN});function hN(r,e,t,n,o,s){let i=N(r,"x","conv2dTranspose"),u=N(e,"filter","conv2dTranspose");return db(t,i,u,n,o,"NHWC",s)}var fb=D({conv2dTranspose_:hN});var Cr={};Qt(Cr,{assertAndGetBroadcastShape:()=>Kt,getBroadcastDims:()=>hb,getReductionAxes:()=>pl});function hb(r,e){let t=r.length,n=[];for(let o=0;o<t;o++){let s=t-1-o,i=r[s]||1;(e[e.length-1-o]||1)>1&&i===1&&n.unshift(s)}return n}function pl(r,e){let t=[];for(let n=0;n<e.length;n++){let o=r[r.length-n-1],s=e.length-n-1,i=e[s];(o==null||o===1&&i>1)&&t.unshift(s)}return t}function Kt(r,e){let t=Math.max(r.length,e.length),n=new Array(t);for(let o=0;o<t;o++){let s=r[r.length-o-1];s==null&&(s=1);let i=e[e.length-o-1];if(i==null&&(i=1),s===1)n[t-o-1]=i;else if(i===1)n[t-o-1]=s;else if(s!==i){let u=`Operands could not be broadcast together with shapes ${r} and ${e}.`;throw Error(u)}else n[t-o-1]=s}return n}function gN(r,e,t){let n=N(e,"a","where"),o=N(t,"b","where"),s=N(r,"condition","where","bool"),i=Kt(Kt(s.shape,n.shape),o.shape),u=Dn(s,i),l=Dn(n,i),a=Dn(o,i),c={condition:u,t:l,e:a};return T.runKernel(Ao,c)}var nh=D({where_:gN});function xN(r){let t={x:N(r,"x","zerosLike")};return T.runKernel(Do,t)}var ct=D({zerosLike_:xN});function bN(r,...e){let t=e.map((o,s)=>N(o,`tensors${s}`,"einsum")),n={equation:r};return T.runKernel(pu,t,n)}var Ko=D({einsum_:bN});function yN(r){let t={x:N(r,"x","elu","float32")};return T.runKernel("Elu",t)}var gb=D({elu_:yN});function oh(r,e){for(let t=0;t<r.length;++t)if(r[r.length-t-1]!==e-1-t)return!1;return!0}function xb(r,e,t){let n=r.length+e.length,o=[],s=0,i=0;for(let u=0;u<n;u++)t.indexOf(u)===-1?o.push(r[s++]):o.push(e[i++]);return o}function CN(r,e){let t=[],n=r.length;for(let s=0;s<n;s++)e.indexOf(s)===-1&&t.push(r[s]);let o=e.map(s=>r[s]);return[t,o]}function sh(r,e){let t=e.map(n=>1);return xb(r,t,e)}function wN(r,e,t){E(oh(e,t),()=>`${r} supports only inner-most axes for now. Got axes ${e} and rank-${t} input.`)}function IN(r,e){if(oh(r,e))return null;let t=[];for(let n=0;n<e;++n)r.indexOf(n)===-1&&t.push(n);return r.forEach(n=>t.push(n)),t}function vN(r){return r.map((e,t)=>[t,e]).sort((e,t)=>e[1]-t[1]).map(e=>e[0])}function SN(r,e){let t=[];for(let n=e-r;n<e;++n)t.push(n);return t}function _N(r,e){let t=N(r,"base","pow"),n=N(e,"exp","pow");[t,n]=qe(t,n);let o={a:t,b:n};return T.runKernel("Pow",o)}var ah=D({pow_:_N});function rt(r,e){if((Je(r)&&e!=="string"||Array.isArray(r))&&e!=="complex64")throw new Error("Error creating a new Scalar: value must be a primitive (number|boolean|string)");if(e==="string"&&Je(r)&&!(r instanceof Uint8Array))throw new Error("When making a scalar from encoded string, the value must be `Uint8Array`.");return Wo(r,[],[],e)}function kN(r){let t={x:N(r,"x","sqrt","float32")};return T.runKernel(Br,t)}var Bt=D({sqrt_:kN});function TN(r){let e=N(r,"x","square"),t={};return T.runKernel("Square",{x:e},t)}var At=D({square_:TN});function EN(r,e=null,t=!1){let n=N(r,"x","sum");n.dtype==="bool"&&(n=lt(n,"int32"));let o={x:n},s={axis:e,keepDims:t};return T.runKernel("Sum",o,s)}var wr=D({sum_:EN});function RN(r,e=0){let t=N(r,"x","expandDims","string_or_numeric");E(e<=t.rank,()=>"Axis must be <= rank of the tensor");let n={input:t},o={dim:e};return T.runKernel(go,n,o)}var bb=D({expandDims_:RN});function NN(r,e){let t=N(r,"x","tile","string_or_numeric");E(t.rank===e.length,()=>`Error in transpose: rank of input ${t.rank} must match length of reps ${e}.`);let n={x:t},o={reps:e};return T.runKernel(fr,n,o)}var yb=D({tile_:NN});function AN(r,e){let t=N(r,"a","greater","string_or_numeric"),n=N(e,"b","greater","string_or_numeric");[t,n]=qe(t,n),Kt(t.shape,n.shape);let o={a:t,b:n};return T.runKernel(Fr,o)}var ih=D({greater_:AN});function $N(r){let t={input:N(r,"input","imag")};return T.runKernel(du,t)}var Cb=D({imag_:$N});function FN(r,e=.2){let n={x:N(r,"x","leakyRelu")},o={alpha:e};return T.runKernel(mn,n,o)}var wb=D({leakyRelu_:FN});function DN(r,e){let t=N(r,"a","lessEqual","string_or_numeric"),n=N(e,"b","lessEqual","string_or_numeric");[t,n]=qe(t,n),Kt(t.shape,n.shape);let o={a:t,b:n};return T.runKernel(Dr,o)}var Ib=D({lessEqual_:DN});function vb(r,e){E(io(r),()=>"The f passed in variableGrads(f) must be a function"),E(e==null||Array.isArray(e)&&e.every(a=>a instanceof xr),()=>"The varList passed in variableGrads(f, varList) must be an array of variables");let t=e!=null;if(!t){e=[];for(let a in T.registeredVariables)e.push(T.registeredVariables[a])}let n=t?e.filter(a=>!a.trainable):null,o=e.length;e=e.filter(a=>a.trainable),E(e.length>0,()=>`variableGrads() expects at least one of the input variables to be trainable, but none of the ${o} variables is trainable.`);let s=!0,{value:i,grads:u}=T.gradients(r,e,null,s);E(u.some(a=>a!=null),()=>"Cannot find a connection between any variable and the result of the loss function y=f(x). Please make sure the operations that use variables are inside the function f passed to minimize()."),E(i.rank===0,()=>`The f passed in variableGrads(f) must return a scalar, but it returned a rank-${i.rank} tensor`);let l={};return e.forEach((a,c)=>{u[c]!=null&&(l[a.name]=u[c])}),n?.forEach(a=>l[a.name]=null),{value:i,grads:l}}function PN(r){let t={x:N(r,"x","neg")};return T.runKernel("Neg",t)}var Sb=D({neg_:PN});function MN(r,e){let t=N(r,"a","sub"),n=N(e,"b","sub");[t,n]=qe(t,n);let o={a:t,b:n};return T.runKernel("Sub",o)}var at=D({sub_:MN});function ON(r,e,t,n,o){let s=N(r,"x","maxPool"),i=1,u=s,l=!1;s.rank===3&&(l=!0,u=_e(s,[1,s.shape[0],s.shape[1],s.shape[2]])),E(u.rank===4,()=>`Error in maxPool: input must be rank 4 but got rank ${u.rank}.`),E(Ia(t,i),()=>`Error in maxPool: Either strides or dilations must be 1. Got strides ${t} and dilations '${i}'`),Fn("maxPool",n,o);let a={x:u},c={filterSize:e,strides:t,pad:n,dimRoundingMode:o},p=T.runKernel(dn,a,c);return l?_e(p,[p.shape[1],p.shape[2],p.shape[3]]):p}var _b=D({maxPool_:ON});function BN(r,e){let t=N(r,"a","maximum"),n=N(e,"b","maximum");[t,n]=qe(t,n),t.dtype==="bool"&&(t=lt(t,"int32"),n=lt(n,"int32")),Kt(t.shape,n.shape);let o={a:t,b:n};return T.runKernel(Pr,o)}var kb=D({maximum_:BN});function LN(r,e=null,t=!1){let o={x:N(r,"x","mean")},s={axis:e,keepDims:t};return T.runKernel(fn,o,s)}var uh=D({mean_:LN});function ka(r,e="float32"){if(Gt(r),e==="complex64"){let n=ka(r,"float32"),o=ka(r,"float32");return tl(n,o)}let t=lo($e(r),e);return T.makeTensor(t,r,e)}function UN(r,e,t){E(t==="reflect"||t==="symmetric",()=>`Invalid mode. Mode must be either reflect or symmetric. Got ${t}.`);let n=N(r,"x","mirrorPad");if(n.rank===0)throw new Error("mirrorPad(scalar) is not defined. Pass non-scalar to mirrorPad");E(e.length===n.rank,()=>`Padding doesn't match input. Must be ${n.rank}. Got ${e.length}.`);let o=t==="reflect"?1:0;for(let u=0;u<n.rank;u++)E(e[u].length===2,()=>"Invalid number of paddings. Must be length of 2 each."),E(e[u][0]>=0&&e[u][0]<=n.shape[u]-o&&e[u][1]>=0&&e[u][1]<=n.shape[u]-o,()=>`Padding in dimension ${u} cannot be greater than or equal to ${n.shape[u]-o} or less than 0 for input of shape ${n.shape}`);let s={paddings:e,mode:t},i={x:n};return T.runKernel(hn,i,s)}var Tb=D({mirrorPad_:UN});function WN(r,e=null,t=!1){r=N(r,"x","moments");let n=Hi(e,r.shape),o=uh(r,n,t),s=o.shape;t||(s=sh(o.shape,n));let i=At(at(lt(r,"float32"),_e(o,s))),u=uh(i,n,t);return{mean:o,variance:u}}var Eb=D({moments_:WN});function VN(r,e){let t=N(r,"x","prelu"),n=N(e,"alpha","prelu"),o={x:t,alpha:n};return T.runKernel(yn,o)}var Rb=D({prelu_:VN});function lh(r,e,t=1,n="float32"){if(t===0)throw new Error("Cannot have a step of zero");let o={start:r,stop:e,step:t,dtype:n};return T.runKernel(_o,{},o)}function GN(r){let t={input:N(r,"input","real")};return T.runKernel(Zs,t)}var Nb=D({real_:GN});function zN(r){let t={x:N(r,"x","relu")};return T.runKernel(ko,t)}var fl=D({relu_:zN});function HN(r){let t={x:N(r,"x","relu6")};return T.runKernel(Eo,t)}var Ab=D({relu6_:HN});function qN(r){let t={x:N(r,"x","round")};return T.runKernel(Ro,t)}var $b=D({round_:qN});function KN(r,e,t=0){let o={x:N(r,"x","split")},s={numOrSizeSplits:e,axis:t};return T.runKernel($o,o,s)}var Fb=D({split_:KN});function jN(r,e){let t=N(r,"x","squeeze","string_or_numeric");return _e(t,hf(t.shape,e).newShape)}var Db=D({squeeze_:jN});function XN(r,e=0){let n={x:N(r,"x","step")},o={alpha:e};return T.runKernel(Sn,n,o)}var Pb=D({step_:XN});function pt(r,e){ff(r);let t=ba(r,e);if(t.length!==1)throw new Error("tensor1d() requires values to be a flat/TypedArray");return Wo(r,null,t,e)}var Xo={};Qt(Xo,{calculateShapes:()=>Ob,validateInput:()=>Mb,validateUpdateShape:()=>ch});function ch(r,e,t){let n=e.rank>1?e.shape[e.rank-1]:1,o=e.rank>1?e.rank-1:1,s=`Must have updates.shape = indices.shape[:batchDim] + shape[sliceDim:], got updates.shape: ${t.shape}, indices.shape: ${e.shape}, shape: ${r}, sliceDim: ${n}, and batchDim: ${o}.`;if(t.rank<o)throw new Error(s+` update.rank < ${o}. `);if(r.length<n+(t.rank-o))throw new Error(s+` Output shape length < ${n+(t.rank-o)}`);if(t.rank!==o+r.length-n)throw new Error(s+` update.rank != ${o+r.length-n}`);for(let i=0;i<o;++i)if(t.shape[i]!==e.shape[i])throw new Error(s+` updates.shape[${i}] (${t.shape[i]}) != indices.shape[${i}] (${e.shape[i]}).`);for(let i=0;i<t.rank-o;++i)if(t.shape[i+o]!==r[i+n])throw new Error(s+` updates.shape[${i+o}] (${t.shape[i+o]}) != shape[${i+o}] (${r[i+o]})`)}function Mb(r,e,t){if(e.rank<1)throw new Error(`tf.scatterND() expects the indices to be rank 1 or higher, but the rank was ${e.rank}.`);if(r.rank<1)throw new Error(`tf.scatterND() expects the updates to be rank 1 or higher, but the rank was ${r.rank}.`);if(e.dtype!=="int32")throw new Error(`The dtype of 'indices' should be int32, but got dtype: ${e.dtype}`);if(t.length<1)throw new Error(`Output rank must be greater or equal to 1, but got shape: ${t}`);if(t.length===0){if(e.size===0)throw new Error(`Indices specified for empty output. indices shape: ${e.shape}`);if(r.size===0)throw new Error(`Updates specified for empty output. updates shape: ${r.shape}`)}ch(t,e,r)}function Ob(r,e,t){let n=e.shape.length,o=n>1?e.shape[n-1]:1,s=t.length,i=1;for(let p=o;p<s;++p)i*=t[p];let u=o<1?1:o,l=$e(e.shape)/u,a=[...Zt(t.slice(0,o)),1],c=$e(t);return{sliceRank:o,numUpdates:l,sliceSize:i,strides:a,outputSize:c}}function Bb(r,e){let t=[];for(let s=0;s<e.length;s++)e[s]&&t.push(s);let n=fe(r,"int32"),o=fe([t.length,r.length],"int32");for(let s=0;s<t.length;s++){let i=n.indexToLoc(t[s]),u=s*r.length;o.values.set(i,u)}return o.toTensor()}function YN(r,e,t){let n=N(r,"x","transpose");if(e==null&&(e=n.shape.map((i,u)=>u).reverse()),E(n.rank===e.length,()=>`Error in transpose: rank of input ${n.rank} must match length of perm ${e}.`),e.forEach(i=>{E(i>=0&&i<n.rank,()=>`All entries in 'perm' must be between 0 and ${n.rank-1} but got ${e}`)}),n.rank<=1)return n.clone();let o={x:n},s={perm:e};return n.dtype==="complex64"?me(()=>{let i=Nb(n),u=Cb(n);return i=T.runKernel(hr,{x:i},s),u=T.runKernel(hr,{x:u},s),t&&(u=Sb(u)),tl(i,u)}):T.runKernel(hr,o,s)}var QN=D({transpose_:YN});function ZN(r,e,t){if(t==null||t==="linear")return r;if(t==="relu")return Y(r,Pb(e));throw new Error(`Cannot compute gradient for fused activation ${t}.`)}function JN(r,e){let t=e,n=pl(r.shape,e.shape);return n.length>0&&(t=wr(t,n)),_e(t,r.shape)}function e2(r,e,t,n){if(e==="linear")return r;if(e==="relu")return fl(r);if(e==="elu")return gb(r);if(e==="relu6")return Ab(r);if(e==="prelu")return Rb(r,t);if(e==="leakyrelu")return wb(r,n);if(e==="sigmoid")return ll(r);throw new Error(`Unknown fused activation ${e}.`)}var t2=(r,e)=>!(r>0)||e==="linear";function r2(r,e,t,n,o="bilinear",s=0){let i=N(r,"image","cropAndResize"),u=N(e,"boxes","cropAndResize","float32"),l=N(t,"boxInd","cropAndResize","int32"),a=u.shape[0];E(i.rank===4,()=>`Error in cropAndResize: image must be rank 4,but got rank ${i.rank}.`),E(u.rank===2&&u.shape[1]===4,()=>`Error in cropAndResize: boxes must be have size [${a},4] but had shape ${u.shape}.`),E(l.rank===1&&l.shape[0]===a,()=>`Error in cropAndResize: boxInd must be have size [${a}] but had shape ${u.shape}.`),E(n.length===2,()=>`Error in cropAndResize: cropSize must be of length 2, but got length ${n.length}.`),E(n[0]>=1&&n[1]>=1,()=>`cropSize must be atleast [1,1], but was ${n}`),E(o==="bilinear"||o==="nearest",()=>`method must be bilinear or nearest, but was ${o}`);let c={image:i,boxes:u,boxInd:l},p={method:o,extrapolationValue:s,cropSize:n};return T.runKernel(cn,c,p)}var Lb=D({cropAndResize_:r2});function n2(r){let e=N(r,"image","flipLeftRight","float32");E(e.rank===4,()=>`Error in flipLeftRight: image must be rank 4,but got rank ${e.rank}.`);let t={image:e};return T.runKernel(pn,t,{})}var Ub=D({flipLeftRight_:n2});function o2(r){let e=N(r,"image","grayscaleToRGB"),t=e.rank-1,n=e.shape[t];E(e.rank>=2,()=>`Error in grayscaleToRGB: images must be at least rank 2, but got rank ${e.rank}.`),E(n===1,()=>`Error in grayscaleToRGB: last dimension of a grayscale image should be size 1, but got size ${n}.`);let o=new Array(e.rank);return o.fill(1,0,t),o[t]=3,yb(e,o)}var Wb=D({grayscaleToRGB_:o2});function s2(r){let e=N(r,"image","RGBToGrayscale"),t=e.rank-1,n=e.shape[t];E(e.rank>=2,()=>`Error in RGBToGrayscale: images must be at least rank 2, but got rank ${e.rank}.`),E(n===3,()=>`Error in RGBToGrayscale: last dimension of an RGB image should be size 3, but got size ${n}.`);let o=e.dtype,s=lt(e,"float32"),i=pt([.2989,.587,.114]),u;switch(e.rank){case 2:u=Ko("ij,j->i",s,i);break;case 3:u=Ko("ijk,k->ij",s,i);break;case 4:u=Ko("ijkl,l->ijk",s,i);break;case 5:u=Ko("ijklm,m->ijkl",s,i);break;case 6:u=Ko("ijklmn,n->ijklm",s,i);break;default:throw new Error("Not a valid tensor rank.")}return u=bb(u,-1),lt(u,o)}var Vb=D({rgbToGrayscale_:s2});function a2(r,e,t=0,n=.5){let o=N(r,"image","rotateWithOffset","float32");E(o.rank===4,()=>`Error in rotateWithOffset: image must be rank 4,but got rank ${o.rank}.`);let s={image:o},i={radians:e,fillValue:t,center:n};return T.runKernel(_n,s,i)}var Gb=D({rotateWithOffset_:a2});function Lt(r,e,t,n,o,s){n==null&&(n=.5),o==null&&(o=Number.NEGATIVE_INFINITY),s==null&&(s=0);let i=r.shape[0];return t=Math.min(t,i),E(0<=n&&n<=1,()=>`iouThreshold must be in [0, 1], but was '${n}'`),E(r.rank===2,()=>`boxes must be a 2D tensor, but was of rank '${r.rank}'`),E(r.shape[1]===4,()=>`boxes must have 4 columns, but 2nd dimension was ${r.shape[1]}`),E(e.rank===1,()=>"scores must be a 1D tensor"),E(e.shape[0]===i,()=>`scores has incompatible shape with boxes. Expected ${i}, but was ${e.shape[0]}`),E(0<=s&&s<=1,()=>`softNmsSigma must be in [0, 1], but was '${s}'`),{maxOutputSize:t,iouThreshold:n,scoreThreshold:o,softNmsSigma:s}}function i2(r,e,t,n=.5,o=Number.NEGATIVE_INFINITY){let s=N(r,"boxes","nonMaxSuppression","float32"),i=N(e,"scores","nonMaxSuppression","float32"),u=Lt(s,i,t,n,o);t=u.maxOutputSize,n=u.iouThreshold,o=u.scoreThreshold;let l={maxOutputSize:t,iouThreshold:n,scoreThreshold:o};return T.runKernel(gn,{boxes:s,scores:i},l)}var zb=D({nonMaxSuppression_:i2});function Hb(r,e,t){let n=u2(r,e,t),o=n<0?-(n+1):n;r.splice(o,0,e)}function u2(r,e,t){return c2(r,e,t||l2)}function l2(r,e){return r>e?1:r<e?-1:0}function c2(r,e,t){let n=0,o=r.length,s=0,i=!1;for(;n<o;){s=n+(o-n>>>1);let u=t(e,r[s]);u>0?n=s+1:(o=s,i=!u)}return i?n:-n-1}function hl(r,e,t,n,o){return ph(r,e,t,n,o,0)}function gl(r,e,t,n,o,s){return ph(r,e,t,n,o,0,!1,s,!0)}function xl(r,e,t,n,o,s){return ph(r,e,t,n,o,s,!0)}function ph(r,e,t,n,o,s,i=!1,u=!1,l=!1){let a=[];for(let g=0;g<e.length;g++)e[g]>o&&a.push({score:e[g],boxIndex:g,suppressBeginIndex:0});a.sort(qb);let c=s>0?-.5/s:0,p=[],m=[];for(;p.length<t&&a.length>0;){let g=a.pop(),{score:x,boxIndex:y,suppressBeginIndex:w}=g;if(x<o)break;let I=!1;for(let _=p.length-1;_>=w;--_){let $=p2(r,y,p[_]);if($>=n){I=!0;break}if(g.score=g.score*m2(n,c,$),g.score<=o)break}g.suppressBeginIndex=p.length,I||(g.score===x?(p.push(y),m.push(g.score)):g.score>o&&Hb(a,g,qb))}let d=p.length,f=t-d;u&&f>0&&(p.push(...new Array(f).fill(0)),m.push(...new Array(f).fill(0)));let h={selectedIndices:p};return i&&(h.selectedScores=m),l&&(h.validOutputs=d),h}function p2(r,e,t){let n=r.subarray(e*4,e*4+4),o=r.subarray(t*4,t*4+4),s=Math.min(n[0],n[2]),i=Math.min(n[1],n[3]),u=Math.max(n[0],n[2]),l=Math.max(n[1],n[3]),a=Math.min(o[0],o[2]),c=Math.min(o[1],o[3]),p=Math.max(o[0],o[2]),m=Math.max(o[1],o[3]),d=(u-s)*(l-i),f=(p-a)*(m-c);if(d<=0||f<=0)return 0;let h=Math.max(s,a),g=Math.max(i,c),x=Math.min(u,p),y=Math.min(l,m),w=Math.max(x-h,0)*Math.max(y-g,0);return w/(d+f-w)}function m2(r,e,t){let n=Math.exp(e*t*t);return t<=r?n:0}function qb(r,e){return r.score-e.score||r.score===e.score&&e.boxIndex-r.boxIndex}async function d2(r,e,t,n=.5,o=Number.NEGATIVE_INFINITY){let s=N(r,"boxes","nonMaxSuppressionAsync"),i=N(e,"scores","nonMaxSuppressionAsync"),u=Lt(s,i,t,n,o);t=u.maxOutputSize,n=u.iouThreshold,o=u.scoreThreshold;let l=await Promise.all([s.data(),i.data()]),a=l[0],c=l[1],{selectedIndices:p}=hl(a,c,t,n,o);return s!==r&&s.dispose(),i!==e&&i.dispose(),pt(p,"int32")}var Kb=d2;function f2(r,e,t,n=.5,o=Number.NEGATIVE_INFINITY,s=0){let i=N(r,"boxes","nonMaxSuppression"),u=N(e,"scores","nonMaxSuppression"),l=Lt(i,u,t,n,o,s);t=l.maxOutputSize,n=l.iouThreshold,o=l.scoreThreshold,s=l.softNmsSigma;let a={boxes:i,scores:u},c={maxOutputSize:t,iouThreshold:n,scoreThreshold:o,softNmsSigma:s},p=T.runKernel(bn,a,c);return{selectedIndices:p[0],selectedScores:p[1]}}var jb=D({nonMaxSuppressionWithScore_:f2});async function h2(r,e,t,n=.5,o=Number.NEGATIVE_INFINITY,s=0){let i=N(r,"boxes","nonMaxSuppressionAsync"),u=N(e,"scores","nonMaxSuppressionAsync"),l=Lt(i,u,t,n,o,s);t=l.maxOutputSize,n=l.iouThreshold,o=l.scoreThreshold,s=l.softNmsSigma;let a=await Promise.all([i.data(),u.data()]),c=a[0],p=a[1],{selectedIndices:m,selectedScores:d}=xl(c,p,t,n,o,s);return i!==r&&i.dispose(),u!==e&&u.dispose(),{selectedIndices:pt(m,"int32"),selectedScores:pt(d)}}var Xb=h2;function g2(r,e,t,n=.5,o=Number.NEGATIVE_INFINITY,s=!1){let i=N(r,"boxes","nonMaxSuppression"),u=N(e,"scores","nonMaxSuppression"),l=Lt(i,u,t,n,o,null),a=l.maxOutputSize,c=l.iouThreshold,p=l.scoreThreshold,m={boxes:i,scores:u},d={maxOutputSize:a,iouThreshold:c,scoreThreshold:p,padToMaxOutputSize:s},f=T.runKernel(xn,m,d);return{selectedIndices:f[0],validOutputs:f[1]}}var Yb=D({nonMaxSuppressionPadded_:g2});async function x2(r,e,t,n=.5,o=Number.NEGATIVE_INFINITY,s=!1){let i=N(r,"boxes","nonMaxSuppressionAsync"),u=N(e,"scores","nonMaxSuppressionAsync"),l=Lt(i,u,t,n,o,null),a=l.maxOutputSize,c=l.iouThreshold,p=l.scoreThreshold,[m,d]=await Promise.all([i.data(),u.data()]),{selectedIndices:f,validOutputs:h}=gl(m,d,a,c,p,s);return i!==r&&i.dispose(),u!==e&&u.dispose(),{selectedIndices:pt(f,"int32"),validOutputs:rt(h,"int32")}}var Qb=x2;function b2(r,e,t=!1,n=!1){let o=N(r,"images","resizeBilinear");E(o.rank===3||o.rank===4,()=>`Error in resizeBilinear: x must be rank 3 or 4, but got rank ${o.rank}.`),E(e.length===2,()=>`Error in resizeBilinear: new shape must 2D, but got shape ${e}.`),E(n===!1||t===!1,()=>"Error in resizeBilinear: If halfPixelCenters is true, alignCorners must be false.");let s=o,i=!1;o.rank===3&&(i=!0,s=_e(o,[1,o.shape[0],o.shape[1],o.shape[2]]));let[]=e,u={images:s},l={alignCorners:t,halfPixelCenters:n,size:e},a=T.runKernel(wn,u,l);return i?_e(a,[a.shape[1],a.shape[2],a.shape[3]]):a}var Zb=D({resizeBilinear_:b2});function y2(r,e,t=!1,n=!1){let o=N(r,"images","resizeNearestNeighbor");E(o.rank===3||o.rank===4,()=>`Error in resizeNearestNeighbor: x must be rank 3 or 4, but got rank ${o.rank}.`),E(e.length===2,()=>`Error in resizeNearestNeighbor: new shape must 2D, but got shape ${e}.`),E(o.dtype==="float32"||o.dtype==="int32",()=>"`images` must have `int32` or `float32` as dtype"),E(n===!1||t===!1,()=>"Error in resizeNearestNeighbor: If halfPixelCenters is true, alignCorners must be false.");let s=o,i=!1;o.rank===3&&(i=!0,s=_e(o,[1,o.shape[0],o.shape[1],o.shape[2]]));let[]=e,u={images:s},l={alignCorners:t,halfPixelCenters:n,size:e},a=T.runKernel(Cn,u,l);return i?_e(a,[a.shape[1],a.shape[2],a.shape[3]]):a}var Jb=D({resizeNearestNeighbor_:y2});function C2(r,e="binary",t=!1,n=.5){let o=N(r,"image","threshold"),s=.2989,i=.587,u=.114,l=o.shape[0]*o.shape[1],a=Y(pt([n]),255),c,p,m,d;if(E(o.rank===3,()=>`Error in threshold: image must be rank 3,but got rank ${o.rank}.`),E(o.shape[2]===3||o.shape[2]===1,()=>`Error in threshold: image color channel must be equal to 3 or 1but got ${o.shape[2]}.`),E(o.dtype==="int32"||o.dtype==="float32",()=>`Error in dtype: image dtype must be int32 or float32,but got dtype ${o.dtype}.`),E(e==="otsu"||e==="binary",()=>`Method must be binary or otsu, but was ${e}`),o.shape[2]===3){[c,p,m]=Fb(o,[1,1,1],-1);let g=Y(c,s),x=Y(p,i),y=Y(m,u);d=ne(ne(g,x),y)}else d=r;if(e==="otsu"){let g=pb(lt($b(d),"int32"),Vo([]),256);a=w2(g,l)}let f=t?Ib(d,a):ih(d,a);return lt(Y(f,255),"int32")}function w2(r,e){let t=pt([-1]),n=pt([0]),o=pt([0]),s,i,u,l,a,c;for(let p=0;p<r.size-1;p++){s=va(r,0,p+1),i=va(r,p+1),a=Me(wr(s),e),c=Me(wr(i),e);let m=wr(Y(s,lh(0,s.size)));u=Me(m,wr(s));let d=cl(i.shape,s.size),f=ne(lh(0,i.size),d),h=Y(i,f);l=Me(wr(h),wr(i));let g=at(u,l),x=at(u,l),y=Y(a,c);o=Y(Y(y,g),x);let w=ih(o,n);n=nh(w,o,n),t=nh(w,pt([p]),t)}return t}var ey=D({threshold_:C2});function I2(r,e,t="nearest",n="constant",o=0,s){let i=N(r,"image","transform","float32"),u=N(e,"transforms","transform","float32");E(i.rank===4,()=>`Error in transform: image must be rank 4,but got rank ${i.rank}.`),E(u.rank===2&&(u.shape[0]===i.shape[0]||u.shape[0]===1)&&u.shape[1]===8,()=>"Error in transform: Input transform should be batch x 8 or 1 x 8"),E(s==null||s.length===2,()=>`Error in transform: outputShape must be [height, width] or null, but got ${s}.`);let l={image:i,transforms:u},a={interpolation:t,fillMode:n,fillValue:o,outputShape:s};return T.runKernel(vn,l,a)}var ty=D({transform_:I2});var v2={flipLeftRight:Ub,grayscaleToRGB:Wb,resizeNearestNeighbor:Jb,resizeBilinear:Zb,rgbToGrayscale:Vb,rotateWithOffset:Gb,cropAndResize:Lb,nonMaxSuppression:zb,nonMaxSuppressionAsync:Kb,nonMaxSuppressionWithScore:jb,nonMaxSuppressionWithScoreAsync:Xb,nonMaxSuppressionPadded:Yb,nonMaxSuppressionPaddedAsync:Qb,threshold:ey,transform:ty};var S2=new Map,_2=new Map,bl=class{getClassName(){return this.constructor.className}static fromConfig(e,t){return new e(t)}},mh=class r{constructor(){this.classNameMap={}}static getMap(){return r.instance==null&&(r.instance=new r),r.instance}static register(e){r.getMap().classNameMap[e.className]=[e,e.fromConfig]}};function ry(r,e,t){E(r.className!=null,()=>"Class being registered does not have the static className property defined."),E(typeof r.className=="string",()=>"className is required to be a string, but got type "+typeof r.className),E(r.className.length>0,()=>"Class being registered has an empty-string as its className, which is disallowed."),typeof e>"u"&&(e="Custom"),typeof t>"u"&&(t=r.className);let n=t,o=e+">"+n;return mh.register(r),S2.set(o,r),_2.set(r,o),r}var mt=class extends bl{minimize(e,t=!1,n){let{value:o,grads:s}=this.computeGradients(e,n);if(n!=null){let i=n.map(u=>({name:u.name,tensor:s[u.name]}));this.applyGradients(i)}else this.applyGradients(s);return Ue(s),t?o:(o.dispose(),null)}get iterations(){return this.iterations_==null&&(this.iterations_=0),this.iterations_}incrementIterations(){this.iterations_=this.iterations+1}computeGradients(e,t){return vb(e,t)}dispose(){this.iterations_!=null&&Ue(this.iterations_)}async saveIterations(){return this.iterations_==null&&(this.iterations_=0),{name:"iter",tensor:rt(this.iterations_,"int32")}}async getWeights(){throw new Error("getWeights() is not implemented for this optimizer yet.")}async setWeights(e){throw new Error(`setWeights() is not implemented for this optimizer class ${this.getClassName()}`)}async extractIterations(e){return this.iterations_=(await e[0].tensor.data())[0],e.slice(1)}};Object.defineProperty(mt,Symbol.hasInstance,{value:r=>r.minimize!=null&&r.computeGradients!=null&&r.applyGradients!=null});var yl=class extends mt{static get className(){return"Adadelta"}constructor(e,t,n=null){super(),this.learningRate=e,this.rho=t,this.epsilon=n,this.accumulatedGrads=[],this.accumulatedUpdates=[],n==null&&(this.epsilon=T.backend.epsilon())}applyGradients(e){(Array.isArray(e)?e.map(n=>n.name):Object.keys(e)).forEach((n,o)=>{let s=T.registeredVariables[n],i=!1;this.accumulatedGrads[o]==null&&(this.accumulatedGrads[o]={originalName:`${n}/accum_grad`,variable:me(()=>ct(s).variable(i))}),this.accumulatedUpdates[o]==null&&(this.accumulatedUpdates[o]={originalName:`${n}/accum_var`,variable:me(()=>ct(s).variable(i))});let u=Array.isArray(e)?e[o].tensor:e[n];if(u==null)return;let l=this.accumulatedGrads[o].variable,a=this.accumulatedUpdates[o].variable;me(()=>{let c=ne(Y(l,this.rho),Y(At(u),1-this.rho)),p=Y(Me(Bt(ne(a,this.epsilon)),Bt(ne(l,this.epsilon))),u),m=ne(Y(a,this.rho),Y(At(p),1-this.rho));l.assign(c),a.assign(m);let d=ne(Y(p,-this.learningRate),s);s.assign(d)})}),this.incrementIterations()}dispose(){this.accumulatedUpdates!=null&&(Ue(this.accumulatedGrads.map(e=>e.variable)),Ue(this.accumulatedUpdates.map(e=>e.variable)))}async getWeights(){let e=[...this.accumulatedGrads,...this.accumulatedUpdates];return[await this.saveIterations()].concat(e.map(t=>({name:t.originalName,tensor:t.variable})))}async setWeights(e){e=await this.extractIterations(e);let t=e.length/2,n=!1;this.accumulatedGrads=e.slice(0,t).map(o=>({originalName:o.name,variable:o.tensor.variable(n)})),this.accumulatedUpdates=e.slice(t,t*2).map(o=>({originalName:o.name,variable:o.tensor.variable(n)}))}getConfig(){return{learningRate:this.learningRate,rho:this.rho,epsilon:this.epsilon}}static fromConfig(e,t){return new e(t.learningRate,t.rho,t.epsilon)}};var Cl=class extends mt{static get className(){return"Adagrad"}constructor(e,t=.1){super(),this.learningRate=e,this.initialAccumulatorValue=t,this.accumulatedGrads=[]}applyGradients(e){(Array.isArray(e)?e.map(n=>n.name):Object.keys(e)).forEach((n,o)=>{let s=T.registeredVariables[n];this.accumulatedGrads[o]==null&&(this.accumulatedGrads[o]={originalName:`${n}/accumulator`,variable:me(()=>cl(s.shape,this.initialAccumulatorValue).variable(!1))});let i=Array.isArray(e)?e[o].tensor:e[n];if(i==null)return;let u=this.accumulatedGrads[o].variable;me(()=>{let l=ne(u,At(i));u.assign(l);let a=ne(Y(Me(i,Bt(ne(l,T.backend.epsilon()))),-this.learningRate),s);s.assign(a)})}),this.incrementIterations()}dispose(){this.accumulatedGrads!=null&&Ue(this.accumulatedGrads.map(e=>e.variable))}async getWeights(){return[await this.saveIterations()].concat(this.accumulatedGrads.map(e=>({name:e.originalName,tensor:e.variable})))}async setWeights(e){e=await this.extractIterations(e);let t=!1;this.accumulatedGrads=e.map(n=>({originalName:n.name,variable:n.tensor.variable(t)}))}getConfig(){return{learningRate:this.learningRate,initialAccumulatorValue:this.initialAccumulatorValue}}static fromConfig(e,t){return new e(t.learningRate,t.initialAccumulatorValue)}};var wl=class extends mt{static get className(){return"Adam"}constructor(e,t,n,o=null){super(),this.learningRate=e,this.beta1=t,this.beta2=n,this.epsilon=o,this.accumulatedFirstMoment=[],this.accumulatedSecondMoment=[],me(()=>{this.accBeta1=rt(t).variable(),this.accBeta2=rt(n).variable()}),o==null&&(this.epsilon=T.backend.epsilon())}applyGradients(e){let t=Array.isArray(e)?e.map(n=>n.name):Object.keys(e);me(()=>{let n=at(1,this.accBeta1),o=at(1,this.accBeta2);t.forEach((s,i)=>{let u=T.registeredVariables[s],l=!1;this.accumulatedFirstMoment[i]==null&&(this.accumulatedFirstMoment[i]={originalName:`${s}/m`,variable:me(()=>ct(u).variable(l))}),this.accumulatedSecondMoment[i]==null&&(this.accumulatedSecondMoment[i]={originalName:`${s}/v`,variable:me(()=>ct(u).variable(l))});let a=Array.isArray(e)?e[i].tensor:e[s];if(a==null)return;let c=this.accumulatedFirstMoment[i].variable,p=this.accumulatedSecondMoment[i].variable,m=ne(Y(c,this.beta1),Y(a,1-this.beta1)),d=ne(Y(p,this.beta2),Y(At(a),1-this.beta2)),f=Me(m,n),h=Me(d,o);c.assign(m),p.assign(d);let g=ne(Y(Me(f,ne(Bt(h),this.epsilon)),-this.learningRate),u);u.assign(g)}),this.accBeta1.assign(Y(this.accBeta1,this.beta1)),this.accBeta2.assign(Y(this.accBeta2,this.beta2))}),this.incrementIterations()}dispose(){this.accBeta1.dispose(),this.accBeta2.dispose(),this.accumulatedFirstMoment!=null&&Ue(this.accumulatedFirstMoment.map(e=>e.variable)),this.accumulatedSecondMoment!=null&&Ue(this.accumulatedSecondMoment.map(e=>e.variable))}async getWeights(){let e=[...this.accumulatedFirstMoment,...this.accumulatedSecondMoment];return[await this.saveIterations()].concat(e.map(t=>({name:t.originalName,tensor:t.variable})))}async setWeights(e){e=await this.extractIterations(e),me(()=>{this.accBeta1.assign(ah(this.beta1,this.iterations_+1)),this.accBeta2.assign(ah(this.beta2,this.iterations_+1))});let t=e.length/2,n=!1;this.accumulatedFirstMoment=e.slice(0,t).map(o=>({originalName:o.name,variable:o.tensor.variable(n)})),this.accumulatedSecondMoment=e.slice(t,t*2).map(o=>({originalName:o.name,variable:o.tensor.variable(n)}))}getConfig(){return{learningRate:this.learningRate,beta1:this.beta1,beta2:this.beta2,epsilon:this.epsilon}}static fromConfig(e,t){return new e(t.learningRate,t.beta1,t.beta2,t.epsilon)}};var Il=class extends mt{static get className(){return"Adamax"}constructor(e,t,n,o=null,s=0){super(),this.learningRate=e,this.beta1=t,this.beta2=n,this.epsilon=o,this.decay=s,this.accumulatedFirstMoment=[],this.accumulatedWeightedInfNorm=[],me(()=>{this.iteration=rt(0).variable(),this.accBeta1=rt(t).variable()}),o==null&&(this.epsilon=T.backend.epsilon())}applyGradients(e){let t=Array.isArray(e)?e.map(n=>n.name):Object.keys(e);me(()=>{let n=at(1,this.accBeta1),o=Me(-this.learningRate,ne(Y(this.iteration,this.decay),1));t.forEach((s,i)=>{let u=T.registeredVariables[s],l=!1;this.accumulatedFirstMoment[i]==null&&(this.accumulatedFirstMoment[i]={originalName:`${s}/m`,variable:ct(u).variable(l)}),this.accumulatedWeightedInfNorm[i]==null&&(this.accumulatedWeightedInfNorm[i]={originalName:`${s}/v`,variable:ct(u).variable(l)});let a=Array.isArray(e)?e[i].tensor:e[s];if(a==null)return;let c=this.accumulatedFirstMoment[i].variable,p=this.accumulatedWeightedInfNorm[i].variable,m=ne(Y(c,this.beta1),Y(a,1-this.beta1)),d=Y(p,this.beta2),f=ib(a),h=kb(d,f);c.assign(m),p.assign(h);let g=ne(Y(Me(o,n),Me(m,ne(h,this.epsilon))),u);u.assign(g)}),this.iteration.assign(ne(this.iteration,1)),this.accBeta1.assign(Y(this.accBeta1,this.beta1))}),this.incrementIterations()}dispose(){this.accBeta1.dispose(),this.iteration.dispose(),this.accumulatedFirstMoment!=null&&Ue(this.accumulatedFirstMoment.map(e=>e.variable)),this.accumulatedWeightedInfNorm!=null&&Ue(this.accumulatedWeightedInfNorm.map(e=>e.variable))}async getWeights(){throw new Error("getWeights() is not implemented for Adamax yet.")}async setWeights(e){throw new Error("setWeights() is not implemented for Adamax yet.")}getConfig(){return{learningRate:this.learningRate,beta1:this.beta1,beta2:this.beta2,epsilon:this.epsilon,decay:this.decay}}static fromConfig(e,t){return new e(t.learningRate,t.beta1,t.beta2,t.epsilon,t.decay)}};var Yo=class extends mt{static get className(){return"SGD"}constructor(e){super(),this.learningRate=e,this.setLearningRate(e)}applyGradients(e){(Array.isArray(e)?e.map(n=>n.name):Object.keys(e)).forEach((n,o)=>{let s=Array.isArray(e)?e[o].tensor:e[n];if(s==null)return;let i=T.registeredVariables[n];me(()=>{let u=ne(Y(this.c,s),i);i.assign(u)})}),this.incrementIterations()}setLearningRate(e){this.learningRate=e,this.c!=null&&this.c.dispose(),this.c=zf(rt(-e))}dispose(){this.c.dispose()}async getWeights(){return[await this.saveIterations()]}async setWeights(e){if(e=await this.extractIterations(e),e.length!==0)throw new Error("SGD optimizer does not have settable weights.")}getConfig(){return{learningRate:this.learningRate}}static fromConfig(e,t){return new e(t.learningRate)}};var vl=class extends Yo{static get className(){return"Momentum"}constructor(e,t,n=!1){super(e),this.learningRate=e,this.momentum=t,this.useNesterov=n,this.accumulations=[],this.m=rt(this.momentum)}applyGradients(e){(Array.isArray(e)?e.map(n=>n.name):Object.keys(e)).forEach((n,o)=>{let s=T.registeredVariables[n];this.accumulations[o]==null&&(this.accumulations[o]={originalName:`${n}/momentum`,variable:me(()=>ct(s).variable(!1))});let i=this.accumulations[o].variable,u=Array.isArray(e)?e[o].tensor:e[n];u!=null&&me(()=>{let l,a=ne(Y(this.m,i),u);this.useNesterov?l=ne(Y(this.c,ne(u,Y(a,this.m))),s):l=ne(Y(this.c,a),s),i.assign(a),s.assign(l)})}),this.incrementIterations()}dispose(){this.m.dispose(),this.accumulations!=null&&Ue(this.accumulations.map(e=>e.variable))}setMomentum(e){this.momentum=e}async getWeights(){return[await this.saveIterations()].concat(this.accumulations.map(e=>({name:e.originalName,tensor:e.variable})))}async setWeights(e){e=await this.extractIterations(e);let t=!1;this.accumulations=e.map(n=>({originalName:n.name,variable:n.tensor.variable(t)}))}getConfig(){return{learningRate:this.learningRate,momentum:this.momentum,useNesterov:this.useNesterov}}static fromConfig(e,t){return new e(t.learningRate,t.momentum,t.useNesterov)}};var Sl=class extends mt{static get className(){return"RMSProp"}constructor(e,t=.9,n=0,o=null,s=!1){if(super(),this.learningRate=e,this.decay=t,this.momentum=n,this.epsilon=o,this.accumulatedMeanSquares=[],this.accumulatedMoments=[],this.accumulatedMeanGrads=[],this.centered=s,o==null&&(this.epsilon=T.backend.epsilon()),e==null)throw new Error("learningRate for RMSPropOptimizer must be defined.")}applyGradients(e){(Array.isArray(e)?e.map(n=>n.name):Object.keys(e)).forEach((n,o)=>{let s=T.registeredVariables[n],i=!1;this.accumulatedMeanSquares[o]==null&&(this.accumulatedMeanSquares[o]={originalName:`${n}/rms`,variable:me(()=>ct(s).variable(i))}),this.accumulatedMoments[o]==null&&(this.accumulatedMoments[o]={originalName:`${n}/momentum`,variable:me(()=>ct(s).variable(i))}),this.accumulatedMeanGrads[o]==null&&this.centered&&(this.accumulatedMeanGrads[o]={originalName:`${n}/mg`,variable:me(()=>ct(s).variable(i))});let u=Array.isArray(e)?e[o].tensor:e[n];if(u==null)return;let l=this.accumulatedMeanSquares[o].variable,a=this.accumulatedMoments[o].variable;me(()=>{let c=ne(Y(l,this.decay),Y(At(u),1-this.decay));if(this.centered){let p=this.accumulatedMeanGrads[o].variable,m=ne(Y(p,this.decay),Y(u,1-this.decay)),d=Me(Y(u,this.learningRate),Bt(at(c,ne(At(m),this.epsilon)))),f=ne(Y(a,this.momentum),d);l.assign(c),p.assign(m),a.assign(f);let h=at(s,f);s.assign(h)}else{let p=ne(Y(l,this.decay),Y(At(u),1-this.decay)),m=ne(Y(a,this.momentum),Me(Y(u,this.learningRate),Bt(ne(p,this.epsilon))));l.assign(p),a.assign(m);let d=at(s,m);s.assign(d)}})}),this.incrementIterations()}dispose(){this.accumulatedMeanSquares!=null&&Ue(this.accumulatedMeanSquares.map(e=>e.variable)),this.accumulatedMeanGrads!=null&&this.centered&&Ue(this.accumulatedMeanGrads.map(e=>e.variable)),this.accumulatedMoments!=null&&Ue(this.accumulatedMoments.map(e=>e.variable))}async getWeights(){let e=[...this.accumulatedMeanSquares,...this.accumulatedMoments];return this.centered&&e.push(...this.accumulatedMeanGrads),[await this.saveIterations()].concat(e.map(t=>({name:t.originalName,tensor:t.variable})))}async setWeights(e){e=await this.extractIterations(e);let t=this.centered?e.length/3:e.length/2,n=!1;this.accumulatedMeanSquares=e.slice(0,t).map(o=>({originalName:o.name,variable:o.tensor.variable(n)})),this.accumulatedMoments=e.slice(t,t*2).map(o=>({originalName:o.name,variable:o.tensor.variable(n)})),this.centered&&(this.accumulatedMeanGrads=e.slice(t*2,t*3).map(o=>({originalName:o.name,variable:o.tensor.variable(n)})))}getConfig(){return{learningRate:this.learningRate,decay:this.decay,momentum:this.momentum,epsilon:this.epsilon,centered:this.centered}}static fromConfig(e,t){return new e(t.learningRate,t.decay,t.momentum,t.epsilon,t.centered)}};var k2=[yl,Cl,wl,Il,vl,Sl,Yo];function ny(){for(let r of k2)ry(r)}var T2="model",E2=".json",R2=".weights.bin";function oy(r){return new Promise(e=>setTimeout(e)).then(r)}var Qo=class r{constructor(e){if(!S().getBool("IS_BROWSER"))throw new Error("browserDownloads() cannot proceed because the current environment is not a browser.");e.startsWith(r.URL_SCHEME)&&(e=e.slice(r.URL_SCHEME.length)),(e==null||e.length===0)&&(e=T2),this.modelJsonFileName=e+E2,this.weightDataFileName=e+R2}async save(e){if(typeof document>"u")throw new Error("Browser downloads are not supported in this environment since `document` is not present");let t=It.join(e.weightData),n=window.URL.createObjectURL(new Blob([t],{type:"application/octet-stream"}));if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserDownloads.save() does not support saving model topology in binary formats yet.");{let o=[{paths:["./"+this.weightDataFileName],weights:e.weightSpecs}],s=nl(e,o),i=window.URL.createObjectURL(new Blob([JSON.stringify(s)],{type:"application/json"})),u=this.modelJsonAnchor==null?document.createElement("a"):this.modelJsonAnchor;if(u.download=this.modelJsonFileName,u.href=i,await oy(()=>u.dispatchEvent(new MouseEvent("click"))),e.weightData!=null){let l=this.weightDataAnchor==null?document.createElement("a"):this.weightDataAnchor;l.download=this.weightDataFileName,l.href=n,await oy(()=>l.dispatchEvent(new MouseEvent("click")))}return{modelArtifactsInfo:br(e)}}}};Qo.URL_SCHEME="downloads://";var N2=r=>S().getBool("IS_BROWSER")&&!Array.isArray(r)&&r.startsWith(Qo.URL_SCHEME)?A2(r.slice(Qo.URL_SCHEME.length)):null;vt.registerSaveRouter(N2);function A2(r="model"){return new Qo(r)}function dh(r,e,t,n){i(r),t=t??0,n=n??1,u(t,n);let o=0,s=l=>(l.then(a=>{let c=t+ ++o/r.length*(n-t);return e(c),a}),l);function i(l){E(l!=null&&Array.isArray(l)&&l.length>0,()=>"promises must be a none empty array")}function u(l,a){E(l>=0&&l<=1,()=>`Progress fraction must be in range [0, 1], but got startFraction ${l}`),E(a>=0&&a<=1,()=>`Progress fraction must be in range [0, 1], but got endFraction ${a}`),E(a>=l,()=>`startFraction must be no more than endFraction, but got startFraction ${l} and endFraction ${a}`)}return Promise.all(r.map(s))}async function sy(r,e){e==null&&(e={});let t=e.fetchFunc==null?S().platform.fetch:e.fetchFunc,n=r.map(p=>t(p,e.requestInit,{isBinary:!0})),u=(e.onProgress==null?await Promise.all(n):await dh(n,e.onProgress,0,.5)).map(p=>p.arrayBuffer());return e.onProgress==null?await Promise.all(u):await dh(u,e.onProgress,.5,1)}function ay(r,e){var t;let n=e.fetchFunc==null?S().platform.fetch:e.fetchFunc,o=0,s;return(t=e.onProgress)===null||t===void 0||t.call(e,0),new ReadableStream({pull:async i=>{for(var u;o<r.length;){s||(s=(await n(r[o],e.requestInit,{isBinary:!0})).body.getReader());let{done:l,value:a}=await s.read();if(l){o++,s=void 0,(u=e.onProgress)===null||u===void 0||u.call(e,o/r.length);continue}i.enqueue(a);return}i.close()}})}var F2="application/octet-stream",D2="application/json",Ta=class{constructor(e,t){if(this.DEFAULT_METHOD="POST",t==null&&(t={}),this.weightPathPrefix=t.weightPathPrefix,this.weightUrlConverter=t.weightUrlConverter,t.fetchFunc!=null?(E(typeof t.fetchFunc=="function",()=>"Must pass a function that matches the signature of `fetch` (see https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)"),this.fetch=t.fetchFunc):this.fetch=S().platform.fetch,E(e!=null&&e.length>0,()=>"URL path for http must not be null, undefined or empty."),Array.isArray(e)&&E(e.length===2,()=>`URL paths for http must have a length of 2, (actual length is ${e.length}).`),this.path=e,t.requestInit!=null&&t.requestInit.body!=null)throw new Error("requestInit is expected to have no pre-existing body, but has one.");this.requestInit=t.requestInit||{},this.loadOptions=t}async save(e){if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserHTTPRequest.save() does not support saving model topology in binary formats yet.");let t=Object.assign({method:this.DEFAULT_METHOD},this.requestInit);t.body=new FormData;let n=[{paths:["./model.weights.bin"],weights:e.weightSpecs}],o=nl(e,n);if(t.body.append("model.json",new Blob([JSON.stringify(o)],{type:D2}),"model.json"),e.weightData!=null){let i=It.join(e.weightData);t.body.append("model.weights.bin",new Blob([i],{type:F2}),"model.weights.bin")}let s=await this.fetch(this.path,t);if(s.ok)return{modelArtifactsInfo:br(e),responses:[s]};throw new Error(`BrowserHTTPRequest.save() failed due to HTTP response status ${s.status}.`)}async loadModelJSON(){let e=await this.fetch(this.path,this.requestInit);if(!e.ok)throw new Error(`Request to ${this.path} failed with status code ${e.status}. Please verify this URL points to the model JSON of the model to load.`);let t;try{t=await e.json()}catch{let i=`Failed to parse model JSON of response from ${this.path}.`;throw this.path.endsWith(".pb")?i+=" Your path contains a .pb file extension. Support for .pb models have been removed in TensorFlow.js 1.0 in favor of .json models. You can re-convert your Python TensorFlow model using the TensorFlow.js 1.0 conversion scripts or you can convert your.pb models with the 'pb2json'NPM script in the tensorflow/tfjs-converter repository.":i+=" Please make sure the server is serving valid JSON for this request.",new Error(i)}let n=t.modelTopology,o=t.weightsManifest;if(n==null&&o==null)throw new Error(`The JSON from HTTP path ${this.path} contains neither model topology or manifest for weights.`);return t}async load(){if(this.loadOptions.streamWeights)return this.loadStream();let e=await this.loadModelJSON();return ol(e,t=>this.loadWeights(t))}async loadStream(){let e=await this.loadModelJSON(),t=await this.getWeightUrls(e.weightsManifest),n=sl(e.weightsManifest),o=()=>ay(t,this.loadOptions);return Object.assign(Object.assign({},e),{weightSpecs:n,getWeightStream:o})}async getWeightUrls(e){let t=Array.isArray(this.path)?this.path[1]:this.path,[n,o]=P2(t),s=this.weightPathPrefix||n,i=[],u=[];for(let l of e)for(let a of l.paths)this.weightUrlConverter!=null?u.push(this.weightUrlConverter(a)):i.push(s+a+o);return this.weightUrlConverter&&i.push(...await Promise.all(u)),i}async loadWeights(e){let t=await this.getWeightUrls(e),n=sl(e),o=await sy(t,this.loadOptions);return[n,o]}};Ta.URL_SCHEME_REGEX=/^https?:\/\//;function P2(r){let e=r.lastIndexOf("/"),t=r.lastIndexOf("?"),n=r.substring(0,e),o=t>e?r.substring(t):"";return[n+"/",o]}function fh(r){return r.match(Ta.URL_SCHEME_REGEX)!=null}var iy=(r,e)=>{if(typeof fetch>"u"&&(e==null||e.fetchFunc==null))return null;{let t=!0;if(Array.isArray(r)?t=r.every(n=>fh(n)):t=fh(r),t)return uy(r,e)}return null};vt.registerSaveRouter(iy);vt.registerLoadRouter(iy);function uy(r,e){return new Ta(r,e)}var _l={};Qt(_l,{prepareAndValidate:()=>ly});function ly(r,e){let t=r.shape.length,n=e.shape.length;if(t<1)throw new Error(`tf.gatherND() expects the input to be rank 1 or higher, but the rank was ${t}.`);if(n<1)throw new Error(`tf.gatherND() expects the indices to be rank 1 or higher, but the rank was ${n}.`);if(e.dtype!=="int32")throw new Error(`tf.gatherND() expects the indices to be int32 type, but the dtype was ${e.dtype}.`);if(e.shape[n-1]>t)throw new Error(`index innermost dimension length must be <= tensor rank; saw: ${e.shape[n-1]} vs. ${t}`);if($e(r.shape)===0)throw new Error(`Requested more than 0 entries, but input is empty. Input shape: ${r.shape}.`);let o=e.shape,s=o[o.length-1],i=1;for(let p=0;p<o.length-1;++p)i*=o[p];let u=r.shape,l=o.slice();l.pop();let a=1;for(let p=s;p<t;++p)a*=u[p],l.push(u[p]);let c=[...Zt(r.shape).map(p=>p/a),1].slice(0,s);return[l,i,a,c]}var Oe={};Qt(Oe,{assertParamsValid:()=>B2,computeFlatOffset:()=>G2,computeOutShape:()=>U2,getNormalizedAxes:()=>W2,isSliceContinous:()=>V2,maskToAxes:()=>L2,parseSliceParams:()=>z2,sliceInfo:()=>H2,startForAxis:()=>xy,startIndicesWithElidedDims:()=>fy,stopForAxis:()=>by,stopIndicesWithElidedDims:()=>hy,stridesForAxis:()=>gy,stridesWithElidedDims:()=>py});var hh=-2,O2=-1;function B2(r,e,t){let n=r.shape.length;E(n===e.length,()=>`Error in slice${n}D: Length of begin ${e} must match the rank of the array (${n}).`),E(n===t.length,()=>`Error in slice${n}D: Length of size ${t} must match the rank of the array (${n}).`);for(let o=0;o<n;++o)E(e[o]+t[o]<=r.shape[o],()=>`Error in slice${n}D: begin[${o}] + size[${o}] (${e[o]+t[o]}) would overflow input.shape[${o}] (${r.shape[o]})`)}function L2(r){let e=[],t=0;for(;r>0;)r&1&&e.push(t),r/=2,t++;return e}function U2(r,e,t){let n=[];for(let o=0;o<r.length;o++)n[o]=Math.ceil((e[o]-r[o])/t[o]);return n}function py(r,e,t,n){let o=[...r];for(let s=o.length;s<n.length;s++)o.push(1);for(let s=0;s<t;s++)s===0?o[e]=1:(o.splice(e,0,1),o.pop());return o}function my(r,e,t){return t<=r?t:t-(e-1)}function dy(r,e){let t=[];for(let n=0;n<r;n++)t.push(e+n);return t}function W2(r,e,t,n,o,s,i,u,l){let a=r.length,c=new Array(a),p=new Array(a),m=new Array(a);if(e.length&&t>0){let d=e[0],f=t+1;c=fy(i,d,f,n,r),p=hy(u,d,f,o,r),m=py(s,d,f,r)}else for(let d=0;d<a;d++)c[d]=xy(i,n,s,r,d,l),p[d]=by(u,o,s,r,d,l),m[d]=gy(s,d,l);return{begin:c,end:p,strides:m}}function fy(r,e,t,n,o){let s=[...o],i=dy(t,e);for(let u=0;u<s.length;u++)if(i.indexOf(u)>-1)s[u]=0;else{let l=my(e,t,u),a=n[l];r&1<<l&&(a=0),s[u]=a}return s}function hy(r,e,t,n,o){let s=[...o],i=dy(t,e);for(let u=0;u<s.length;u++)if(i.indexOf(u)>-1)s[u]=Number.MAX_SAFE_INTEGER;else{let l=my(e,t,u),a=n[l];r&1<<l&&(a=Number.MAX_SAFE_INTEGER),s[u]=a}for(let u=0;u<s.length;u++){let l=o[u];s[u]<0&&(s[u]+=l),s[u]=no(0,s[u],o[u])}return s}function gy(r,e,t){let n=r[e];return(t&1<<e||n==null)&&(n=1),n}function xy(r,e,t,n,o,s){let i=e[o],u=t[o]||1;(r&1<<o||s&1<<o||i==null)&&(u>0?i=Number.MIN_SAFE_INTEGER:i=Number.MAX_SAFE_INTEGER);let l=n[o];return i<0&&(i+=l),i=no(0,i,l-1),i}function by(r,e,t,n,o,s){let i=e[o],u=t[o]||1;(r&1<<o||s&1<<o||i==null)&&(u>0?i=Number.MAX_SAFE_INTEGER:i=Number.MIN_SAFE_INTEGER);let l=n[o];return i<0&&(i+=l),u>0?i=no(0,i,l):i=no(-1,i,l-1),i}function V2(r,e,t){let n=t.length;for(let o=0;o<t.length;o++)if(t[o]>1){n=o;break}for(let o=n+1;o<t.length;o++)if(e[o]>0||t[o]!==r[o])return!1;return!0}function G2(r,e){let t=r.length>0?r[r.length-1]:1;for(let n=0;n<r.length-1;n++)t+=r[n]*e[n];return t}function z2(r,e,t){let n,o=r.shape.length;typeof e=="number"?n=[e,...new Array(o-1).fill(0)]:e.length<o?n=e.concat(new Array(o-e.length).fill(0)):n=e.slice(),n.forEach(i=>{E(i!==-1,()=>"slice() does not support negative begin indexing.")});let s;return t==null?s=new Array(o).fill(-1):typeof t=="number"?s=[t,...new Array(o-1).fill(-1)]:t.length<o?s=t.concat(new Array(o-t.length).fill(-1)):s=t,s=s.map((i,u)=>i>=0?i:(E(i===-1,()=>`Negative size values should be exactly -1 but got ${i} for the slice() size at index ${u}.`),r.shape[u]-n[u])),[n,s]}function H2(r,e,t,n,o,s,i,u,l){let a;if(n==null?(a=new Array(e.length),a.fill(1)):a=n,i!=null&&(i&i-1)!==0)throw new Error("Multiple ellipses in slice is not allowed.");let c=!1,p={dims:a.length,numAddAxisAfterEllipsis:0,begin:e.slice(),end:t.slice(),strides:a.slice(),beginMask:o,endMask:s,ellipsisMask:i,newAxisMask:u,shrinkAxisMask:l};for(let w=0;w<p.dims;w++)c&&(1<<w&u)!==0&&p.numAddAxisAfterEllipsis++,1<<w&i&&(c=!0);c||(p.ellipsisMask|=1<<p.dims,p.dims++);let m={dims:r.length,beginMask:0,endMask:0,beginValid:!1,endValid:!1};q2(p,m);let d=!0,f=!0,h=!0,g=[],x=[];for(let w=0;w<r.length;++w){if(m.strides[w]===0)throw Error(`strides[${w}] must be non-zero`);let I=!!(m.shrinkAxisMask&1<<w),_=r[w];if(_===-1){g.push(I?1:-1);continue}let $=[m.beginMask&1<<w,m.endMask&1<<w],A=[m.strides[w]>0?0:-1,m.strides[w]>0?_:_-1];if(I&&m.strides[w]<=0)throw Error("only stride 1 allowed on non-range indexing.");h=h&&m.strides[w]===1;let F=!!(m.beginMask&1<<w&&m.endMask&1<<w);if(m.beginValid&&m.endValid){if(I){let K=m.begin[w]<0?_+m.begin[w]:m.begin[w];if(m.begin[w]=K,m.end[w]=m.begin[w]+1,K<0||K>=_)throw Error(`slice index ${m.begin[w]} of dimension ${w} out of bounds.`)}else m.begin[w]=cy(m.begin[w],0,m.strides[w],_,$,A),m.end[w]=cy(m.end[w],1,m.strides[w],_,$,A);let H=m.strides[w]===1&&m.begin[w]===0&&m.end[w]===_;d=d&&H,f=f&&(w===0&&m.strides[w]===1||H)}else d=d&&m.strides[w]===1&&F,f=f&&(w===0&&m.strides[w]===1||F);let O,B=!1;if(m.beginValid&&m.endValid?(O=m.end[w]-m.begin[w],B=!0):I?(O=1,B=!0):F&&_>=0&&(m.strides[w]<0?O=-_:O=_,B=!0),B){let H;O===0||O<0!=m.strides[w]<0?H=0:H=Math.trunc(O/m.strides[w])+(O%m.strides[w]!==0?1:0),g.push(H)}else g.push(-1)}for(let w=0;w<m.finalShapeGatherIndices.length;++w){let I=m.finalShapeGatherIndices[w];I>=0?x.push(g[I]):I===hh&&x.push(1)}return{finalShapeSparse:x.filter((w,I)=>m.finalShapeGatherIndices[I]!==hh),finalShape:x,isIdentity:d,sliceDim0:f,isSimpleSlice:h,begin:m.begin,end:m.end,strides:m.strides}}function q2(r,e){e.beginMask=0,e.endMask=0,e.shrinkAxisMask=0;let t=0;e.beginValid=r.begin!=null,e.endValid=r.end!=null,e.begin=new Array(e.dims),e.end=new Array(e.dims),e.strides=new Array(e.dims),e.finalShapeGatherIndices=[],e.finalShapeGatherIndicesSparse=[],e.inputShapeGatherIndicesSparse=new Array(e.dims);for(let n=0;n<r.dims;n++)if(1<<n&r.ellipsisMask){let o=Math.min(e.dims-(r.dims-n)+1+r.numAddAxisAfterEllipsis,e.dims);for(;t<o;t++)e.begin[t]=0,e.end[t]=0,e.strides[t]=1,e.beginMask|=1<<t,e.endMask|=1<<t,e.finalShapeGatherIndices.push(t),e.finalShapeGatherIndicesSparse.push(-1),e.inputShapeGatherIndicesSparse[t]=n}else if(1<<n&r.newAxisMask)e.finalShapeGatherIndices.push(hh),e.finalShapeGatherIndicesSparse.push(-1);else{if(t===e.begin.length)throw Error(`Index out of range using input dim ${t}; input has only ${e.dims} dims, ${e.begin.length}.`);r.begin!=null&&(e.begin[t]=r.begin[n]),r.end!=null&&(e.end[t]=r.end[n]),e.strides[t]=r.strides[n],r.beginMask&1<<n&&(e.beginMask|=1<<t),r.endMask&1<<n&&(e.endMask|=1<<t),r.shrinkAxisMask&1<<n?(e.finalShapeGatherIndices.push(O2),e.finalShapeGatherIndicesSparse.push(-1),e.shrinkAxisMask|=1<<t):(e.finalShapeGatherIndices.push(t),e.finalShapeGatherIndicesSparse.push(n)),e.inputShapeGatherIndicesSparse[t]=n,t++}}function cy(r,e,t,n,o,s){if(o[e])return t>0?s[e]:s[e+1&1];{let i=r<0?n+r:r;return i<s[0]?s[0]:i>s[1]?s[1]:i}}var K2=typeof requestAnimationFrame<"u"?requestAnimationFrame:typeof setImmediate<"u"?setImmediate:r=>r();function kl(){return new Promise(r=>K2(()=>r()))}var C={};Qt(C,{ERF_A1:()=>cA,ERF_A2:()=>pA,ERF_A3:()=>mA,ERF_A4:()=>dA,ERF_A5:()=>fA,ERF_P:()=>lA,PARALLELIZE_THRESHOLD:()=>Tl,RowPartitionType:()=>rr,SELU_SCALE:()=>uA,SELU_SCALEALPHA:()=>iA,applyActivation:()=>e2,assertAndGetBroadcastShape:()=>Kt,assertAxesAreInnerMostDims:()=>wN,assertParamsConsistent:()=>j2,assignToTypedArray:()=>CA,axesAreInnerMostDims:()=>oh,calculateShapes:()=>Ob,checkEinsumDimSizes:()=>kA,checkPadOnDimRoundingMode:()=>Fn,combineLocations:()=>xb,combineRaggedTensorToTensorShapes:()=>Y2,complexWithEvenIndex:()=>xA,complexWithOddIndex:()=>bA,computeConv2DInfo:()=>eh,computeConv3DInfo:()=>ub,computeDefaultPad:()=>th,computeDilation2DInfo:()=>eN,computeOptimalWindowSize:()=>eA,computeOutAndReduceShapes:()=>CN,computeOutShape:()=>X2,computePool2DInfo:()=>tN,computePool3DInfo:()=>rN,convertConv2DDataFormat:()=>lb,decodeEinsumEquation:()=>SA,eitherStridesOrDilationsAreOne:()=>Ia,expandShapeToKeepDim:()=>sh,exponent:()=>IA,exponents:()=>wA,fromStringArrayToUint8:()=>KA,fromUint8ToStringArray:()=>qA,getAxesPermutation:()=>IN,getBroadcastDims:()=>hb,getComplexWithIndex:()=>yA,getEinsumComputePath:()=>TA,getEinsumPermutation:()=>_A,getFusedBiasGradient:()=>JN,getFusedDyActivation:()=>ZN,getImageCenter:()=>tA,getInnerMostAxes:()=>SN,getPermuted:()=>nA,getRaggedRank:()=>Z2,getReductionAxes:()=>pl,getReshaped:()=>rA,getReshapedPermuted:()=>oA,getRowPartitionTypesHelper:()=>Q2,getSliceBeginCoords:()=>sA,getSliceSize:()=>aA,getSparseFillEmptyRowsIndicesDenseShapeMismatch:()=>AA,getSparseFillEmptyRowsNegativeIndexErrorMessage:()=>$A,getSparseFillEmptyRowsOutOfRangeIndexErrorMessage:()=>FA,getSparseReshapeEmptyTensorZeroOutputDimErrorMessage:()=>MA,getSparseReshapeInputOutputMismatchErrorMessage:()=>BA,getSparseReshapeInputOutputMultipleErrorMessage:()=>OA,getSparseReshapeMultipleNegativeOneOutputDimErrorMessage:()=>DA,getSparseReshapeNegativeOutputDimErrorMessage:()=>PA,getSparseSegmentReductionIndicesOutOfRangeErrorMessage:()=>VA,getSparseSegmentReductionNegativeSegmentIdsErrorMessage:()=>LA,getSparseSegmentReductionNonIncreasingSegmentIdsErrorMessage:()=>UA,getSparseSegmentReductionSegmentIdOutOfRangeErrorMessage:()=>WA,getUndoAxesPermutation:()=>vN,isIdentityPermutation:()=>EA,log:()=>aR,mergeRealAndImagArrays:()=>hA,prepareAndValidate:()=>ly,prepareSplitSize:()=>NA,segment_util:()=>xh,shouldFuse:()=>t2,slice_util:()=>Oe,splitRealAndImagArrays:()=>gA,stridesOrDilationsArePositive:()=>ul,tupleValuesAreOne:()=>Jf,upcastType:()=>tt,validateDefaultValueShape:()=>J2,validateInput:()=>Mb,validateUpdateShape:()=>ch,warn:()=>gr});function j2(r,e){let t=r[0].length;r.forEach((o,s)=>{E(o.length===t,()=>`Error in concat${t}D: rank of tensors[${s}] must be the same as the rank of the rest (${t})`)}),E(e>=0&&e<t,()=>`Error in concat${t}D: axis must be between 0 and ${t-1}.`);let n=r[0];r.forEach((o,s)=>{for(let i=0;i<t;i++)E(i===e||o[i]===n[i],()=>`Error in concat${t}D: Shape of tensors[${s}] (${o}) does not match the shape of the rest (${n}) along the non-concatenated axis ${s}.`)})}function X2(r,e){let t=r[0].slice();for(let n=1;n<r.length;n++)t[e]+=r[n][e];return t}var rr;(function(r){r[r.FIRST_DIM_SIZE=0]="FIRST_DIM_SIZE",r[r.VALUE_ROWIDS=1]="VALUE_ROWIDS",r[r.ROW_LENGTHS=2]="ROW_LENGTHS",r[r.ROW_SPLITS=3]="ROW_SPLITS",r[r.ROW_LIMITS=4]="ROW_LIMITS",r[r.ROW_STARTS=5]="ROW_STARTS"})(rr||(rr={}));function Y2(r,e,t){let n=new Array;if(t==null&&e==null)return n;if(e==null)for(;n.length<r+t.length;)n.push(-1);else n=e.slice();if(t==null)return n;if(r+t.length!==n.length)throw new Error(`rt input.shape and shape=${e} are incompatible: rt input.rank = ${r+t.length}, but shape.rank = ${n.length}`);for(let o=1;o<t.length;++o){let s=t[o],i=n[n.length-t.length+o],u=n[i];if(s>=0)if(u>=0){if(u!==s)throw new Error(`rt input.shape and shape=${e} are incompatible: rt input.shape[${o+r}] = ${s} but shape[${o+r}] = ${u}`)}else n[i]=s}return n}function Q2(r){let e={FIRST_DIM_SIZE:rr.FIRST_DIM_SIZE,VALUE_ROWIDS:rr.VALUE_ROWIDS,ROW_LENGTHS:rr.ROW_LENGTHS,ROW_SPLITS:rr.ROW_SPLITS,ROW_LIMITS:rr.ROW_LIMITS,ROW_STARTS:rr.ROW_STARTS},t=[];for(let n of r)if(n in e)t.push(e[n]);else break;return t}function Z2(r){return r.length===0?0:r[0]===rr.FIRST_DIM_SIZE?r.length-1:r.length}function J2(r,e){if(r==null||e==null)return;let t=r.length,n=e.length;if(t>=n)throw new Error(`defaultValue.shape=${r} and ragged tensor flatValues.shape=${e}, are incompatible: defaultValue.rank = ${t} must be less than ragged tensor input flatValues.rank = ${n})`);for(let o=0;o<Math.min(t,n-1);++o){let s=r[o],i=e[o+1];if(s>=0&&i>=0&&s!==1&&s!==i)throw new Error(`defaultValue.shape=${r}, and ragged tensor input flatValues.shape=${e} are incompatible: defaultValue.shape[${o-r.length}] = ${s} but ragged tensor input.flatValues.shape[${o-r.length}] = ${i}`)}}var Tl=30;function eA(r){return r<=Tl?r:uo(r,Math.floor(Math.sqrt(r)))}function tA(r,e,t){let n=t*(typeof r=="number"?r:r[0]),o=e*(typeof r=="number"?r:r[1]);return[n,o]}function rA(r,e,t,n=!0){let o=[];if(n)o=o.concat(e.slice(0)),o.push(r[0]/t),o=o.concat(r.slice(1));else{o=o.concat(r[0]);let s=e.length;for(let i=0;i<s;++i)o=o.concat([r[i+1]/e[i],e[i]]);o=o.concat(r.slice(s+1))}return o}function nA(r,e,t=!0){let n=[];if(t){n.push(e);for(let o=e+1;o<r;++o)o<=2*e?(n.push(o),n.push(o-(e+1))):n.push(o)}else{let o=[],s=[];for(let i=1;i<r;++i)i>=e*2+1||i%2===1?s.push(i):o.push(i);n.push(...o),n.push(0),n.push(...s)}return n}function oA(r,e,t,n=!0){let o=[];n?o.push(r[0]/t):o.push(r[0]*t);for(let s=1;s<r.length;++s)s<=e.length?n?o.push(e[s-1]*r[s]):o.push(r[s]/e[s-1]):o.push(r[s]);return o}function sA(r,e){let t=[0];for(let n=0;n<e;++n)t.push(r[n][0]);return t}function aA(r,e,t){let n=r.slice(0,1);for(let o=0;o<t;++o)n.push(r[o+1]-e[o][0]-e[o][1]);return n}var iA=1.7580993408473768,uA=1.0507009873554805;var lA=.3275911,cA=.254829592,pA=-.284496736,mA=1.421413741,dA=-1.453152027,fA=1.061405429;function hA(r,e){if(r.length!==e.length)throw new Error(`Cannot merge real and imag arrays of different lengths. real:${r.length}, imag: ${e.length}.`);let t=new Float32Array(r.length*2);for(let n=0;n<t.length;n+=2)t[n]=r[n/2],t[n+1]=e[n/2];return t}function gA(r){let e=new Float32Array(r.length/2),t=new Float32Array(r.length/2);for(let n=0;n<r.length;n+=2)e[n/2]=r[n],t[n/2]=r[n+1];return{real:e,imag:t}}function xA(r){let e=Math.ceil(r.length/4),t=new Float32Array(e),n=new Float32Array(e);for(let o=0;o<r.length;o+=4)t[Math.floor(o/4)]=r[o],n[Math.floor(o/4)]=r[o+1];return{real:t,imag:n}}function bA(r){let e=Math.floor(r.length/4),t=new Float32Array(e),n=new Float32Array(e);for(let o=2;o<r.length;o+=4)t[Math.floor(o/4)]=r[o],n[Math.floor(o/4)]=r[o+1];return{real:t,imag:n}}function yA(r,e){let t=r[e*2],n=r[e*2+1];return{real:t,imag:n}}function CA(r,e,t,n){r[n*2]=e,r[n*2+1]=t}function wA(r,e){let t=new Float32Array(r/2),n=new Float32Array(r/2);for(let o=0;o<Math.ceil(r/2);o++){let s=(e?2:-2)*Math.PI*(o/r);t[o]=Math.cos(s),n[o]=Math.sin(s)}return{real:t,imag:n}}function IA(r,e,t){let n=(t?2:-2)*Math.PI*(r/e),o=Math.cos(n),s=Math.sin(n);return{real:o,imag:s}}var gh="->",vA=/->/g,yy=",",Cy="...";function SA(r,e){r=r.replace(/\s/g,"");let t=(r.length-r.replace(vA,"").length)/gh.length;if(t<1)throw new Error("Equations without an arrow are not supported.");if(t>1)throw new Error(`Equation must contain exactly one arrow ("${gh}").`);let[n,o]=r.split(gh);E(n.indexOf(Cy)===-1,()=>`The ellipsis notation ("${Cy}") is not supported yet.`);let s=n.split(yy),i=s.length;if(e!==i)throw new Error(`Expected ${i} input tensors, received ${e}`);if(i>2)throw new Error("Support for more than 2 input tensors is not implemented yet.");let u=[];for(let m=0;m<o.length;++m){let d=o[m];if(!s.some(f=>f.indexOf(d)!==-1))throw new Error(`Output subscripts contain the label ${d} not present in the input subscripts.`);u.indexOf(d)===-1&&u.push(d)}for(let m=0;m<n.length;++m){let d=n[m];u.indexOf(d)===-1&&d!==yy&&u.push(d)}let l=new Array(s.length);for(let m=0;m<i;++m){if(new Set(s[m].split("")).size!==s[m].length)throw new Error(`Found duplicate axes in input component ${s[m]}. Support for duplicate axes in input is not implemented yet.`);l[m]=[];for(let d=0;d<s[m].length;++d)l[m].push(u.indexOf(s[m][d]))}let a=u.length,c=o.length,p=[];for(let m=c;m<a;++m)p.push(m);return{allDims:u,summedDims:p,idDims:l}}function _A(r,e){let t=new Array(r);t.fill(-1);for(let o=0;o<e.length;++o)t[e[o]]=o;let n=[];for(let o=0;o<r;++o)t[o]===-1&&n.push(o);return t=t.filter(o=>o!==-1),{permutationIndices:t,expandDims:n}}function kA(r,e,t){let n=new Array(r);for(let o=0;o<t.length;++o){let s=t[o].shape;for(let i=0;i<e[o].length;++i)n[e[o][i]]===void 0?n[e[o][i]]=s[i]:E(n[e[o][i]]===s[i],()=>`Expected dimension ${n[e[o][i]]} at axis ${i} of input shaped ${JSON.stringify(s)}, but got dimension ${s[i]}`)}}function TA(r,e){let t=r,n=[],o=0;r.length===0&&t.push(-1),o=r.length+1;for(let i=0;i<o;++i)n.push([]);let s=[];for(let i=0;i<t.length;++i){let u=t[i],l=RA(e,u);for(let a of l)s.indexOf(a)===-1&&(n[i].push(a),s.push(a))}return{path:t,steps:n}}function EA(r){return r.every((e,t)=>e===t)}function RA(r,e){let t=[];for(let n=0;n<r.length;++n)(r[n].length===0||r[n].indexOf(e)!==-1||e===-1)&&t.push(n);return t}function NA(r,e,t=0){let n=[];if(typeof e=="number")E(r.shape[t]%e===0,()=>"Number of splits must evenly divide the axis."),n=new Array(e).fill(r.shape[t]/e);else{let o=e.reduce((i,u)=>(u===-1&&(i+=1),i),0);E(o<=1,()=>"There should be only one negative value in split array.");let s=e.indexOf(-1);if(s!==-1){let i=e.reduce((u,l)=>l>0?u+l:u);e[s]=r.shape[t]-i}E(r.shape[t]===e.reduce((i,u)=>i+u),()=>"The sum of sizes must match the size of the axis dimension."),n=e}return n}function AA(r){return`Received SparseTensor with denseShape[0] = 0 but
  indices.shape[0] = ${r}`}function $A(r,e){return`indices(${r}, 0) is invalid: ${e} < 0`}function FA(r,e,t){return`indices(${r}, 0) is invalid: ${e} >= ${t}`}function DA(r,e){return`only one output dimension may be -1, not both ${r} and ${e}`}function PA(r,e){return`size ${r} must be non-negative, not ${e}`}function MA(){return"reshape cannot infer the missing input size for an empty tensor unless all specified input sizes are non-zero"}function OA(r,e){let t=$e(r),n=$e(e);return`Input to reshape is a SparseTensor with ${t}
  dense values, but the requested shape requires a multiple of ${n}. inputShape=${r} outputShape= ${e}`}function BA(r,e){let t=$e(r),n=$e(e);return`Input to reshape is a tensor with ${t} dense values, but the requested shape has ${n}. inputShape=${r} outputShape=${e}`}function LA(){return"segment ids must be >= 0"}function UA(){return"segment ids are not increasing"}function WA(r,e){return`Segment id ${r} out of range [0, ${e}), possibly because segmentIds input is not sorted.`}function VA(r,e,t){return`Bad: indices[${r}] == ${e} out of range [0, ${t})`}var xh={};Qt(xh,{collectGatherOpShapeInfo:()=>HA,computeOutShape:()=>zA,segOpComputeOptimalWindowSize:()=>GA});function GA(r,e){let t=!1,n;for(r<=Tl?(n=r,t=!0):n=uo(r,Math.floor(Math.sqrt(r)));!t;)n>e||n===r?t=!0:n=uo(r,n+1);return n}function zA(r,e,t){let n=[],o=r.length;for(let s=0;s<o;s++)s!==e?n.push(r[s]):n.push(t);return n}function HA(r,e,t,n){let o=e.shape.length,s=r.shape.length;if(n!==0&&(n<-o||n>o))throw new Error(`Expect batchDims in the range of [-${o}, ${o}], but got ${n}`);if(n<0&&(n+=o),n>s)throw new Error(`batchDims (${n}) must be less than rank(x) (
    ${s}).`);if(t<n)throw new Error(`batchDims (${n}) must be less than or equal to axis (${t}).`);for(let p=0;p<n;++p)if(r.shape[p]!==e.shape[p])throw new Error(`x.shape[${p}]: ${r.shape[p]} should be equal to indices.shape[${p}]: ${e.shape[p]}.`);let i=r.shape[t],u=[],l=1,a=1,c=1;for(let p=0;p<n;++p)u.push(r.shape[p]),l*=r.shape[p];for(let p=n;p<t;p++)u.push(r.shape[p]),a*=r.shape[p];for(let p=n;p<o;p++)u.push(e.shape[p]);for(let p=t+1;p<s;p++)u.push(r.shape[p]),c*=r.shape[p];return{batchSize:l,sliceSize:c,outerSize:a,dimSize:i,outputShape:u}}function qA(r){try{return r.map(e=>Lo(e))}catch(e){throw new Error(`Failed to decode encoded string bytes into utf-8, error: ${e}`)}}function KA(r){return r.map(e=>Bo(e))}var nr={};Qt(nr,{nonMaxSuppressionV3Impl:()=>hl,nonMaxSuppressionV4Impl:()=>gl,nonMaxSuppressionV5Impl:()=>xl,whereImpl:()=>Bb});ny();var Pn={},El={alpha:!1,antialias:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1,depth:!1,stencil:!1,failIfMajorPerformanceCaveat:!0};function wy(r,e){Pn[r]=e}function St(r,e){if(!(r in Pn)||e!=null){let n=YA(r,e);if(n!==null)Pn[r]=n;else return console.log("Could not get context for WebGL version",r),null}let t=Pn[r];return t==null||t.isContextLost()?(delete Pn[r],St(r)):(t.disable(t.DEPTH_TEST),t.disable(t.STENCIL_TEST),t.disable(t.BLEND),t.disable(t.DITHER),t.disable(t.POLYGON_OFFSET_FILL),t.disable(t.SAMPLE_COVERAGE),t.enable(t.SCISSOR_TEST),t.enable(t.CULL_FACE),t.cullFace(t.BACK),Pn[r])}function XA(r){if(!S().getBool("IS_SAFARI")&&typeof OffscreenCanvas<"u"&&r===2)return new OffscreenCanvas(300,150);if(typeof document<"u")return document.createElement("canvas");throw new Error("Cannot create a canvas in this context")}function YA(r,e){if(r!==1&&r!==2)throw new Error("Cannot get WebGL rendering context, WebGL is disabled.");let t=e??XA(r);return t.addEventListener("webglcontextlost",n=>{n.preventDefault(),delete Pn[r]},!1),S().getBool("SOFTWARE_WEBGL_ENABLED")&&(El.failIfMajorPerformanceCaveat=!1),r===1?t.getContext("webgl",El)||t.getContext("experimental-webgl",El):t.getContext("webgl2",El)}var zr;(function(r){r[r.DENSE=0]="DENSE",r[r.SHARED_BATCH=1]="SHARED_BATCH"})(zr||(zr={}));var Ke;(function(r){r[r.RENDER=0]="RENDER",r[r.UPLOAD=1]="UPLOAD",r[r.PIXELS=2]="PIXELS",r[r.DOWNLOAD=3]="DOWNLOAD"})(Ke||(Ke={}));var Ge;(function(r){r[r.UNPACKED_FLOAT16=0]="UNPACKED_FLOAT16",r[r.UNPACKED_FLOAT32=1]="UNPACKED_FLOAT32",r[r.PACKED_4X1_UNSIGNED_BYTE=2]="PACKED_4X1_UNSIGNED_BYTE",r[r.PACKED_2X2_FLOAT32=3]="PACKED_2X2_FLOAT32",r[r.PACKED_2X2_FLOAT16=4]="PACKED_2X2_FLOAT16"})(Ge||(Ge={}));function Mn(r,e){return[e,r]}function Iy(r,e){return r*e}function Ea(r){let e=b.sizeFromShape(r),t=Math.ceil(e/4);return b.sizeToSquarishShape(t)}function or(r,e){return[Math.max(1,Math.ceil(e/2)),Math.max(1,Math.ceil(r/2))]}function vy(r,e){let[t,n]=or(r,e);return t*n*4}function Ra(r,e){let t=r,n,o,s,i,u,l,a,c,p,m;return S().getNumber("WEBGL_VERSION")===2?(n=t.R32F,o=t.R16F,s=t.RGBA16F,i=t.RGBA32F,u=t.RED,a=4,c=1,p=t.HALF_FLOAT,m=t.FLOAT,l=t.RGBA8):(n=r.RGBA,o=r.RGBA,s=r.RGBA,i=t.RGBA,u=r.RGBA,a=4,c=4,p=e!=null?e.HALF_FLOAT_OES:null,m=r.FLOAT,l=r.RGBA),{internalFormatFloat:n,internalFormatHalfFloat:o,internalFormatPackedHalfFloat:s,internalFormatPackedFloat:i,textureFormatFloat:u,downloadTextureFormat:l,downloadUnpackNumChannels:a,defaultNumChannels:c,textureTypeHalfFloat:p,textureTypeFloat:m}}function W(r,e){let t=e();return S().getBool("DEBUG")&&QA(r),t}function QA(r){let e=r.getError();if(e!==r.NO_ERROR)throw new Error("WebGL Error: "+e$(r,e))}var ZA=596e-10,JA=65504;function Sy(r){return!!(S().getBool("WEBGL_RENDER_FLOAT32_ENABLED")||r===0||ZA<Math.abs(r)&&Math.abs(r)<JA)}function e$(r,e){switch(e){case r.NO_ERROR:return"NO_ERROR";case r.INVALID_ENUM:return"INVALID_ENUM";case r.INVALID_VALUE:return"INVALID_VALUE";case r.INVALID_OPERATION:return"INVALID_OPERATION";case r.INVALID_FRAMEBUFFER_OPERATION:return"INVALID_FRAMEBUFFER_OPERATION";case r.OUT_OF_MEMORY:return"OUT_OF_MEMORY";case r.CONTEXT_LOST_WEBGL:return"CONTEXT_LOST_WEBGL";default:return`Unknown error code ${e}`}}function Na(r,e){return Ir(r,()=>r.getExtension(e),'Extension "'+e+'" not supported on this browser.')}function _y(r,e){let t=Ir(r,()=>r.createShader(r.VERTEX_SHADER),"Unable to create vertex WebGLShader.");if(W(r,()=>r.shaderSource(t,e)),W(r,()=>r.compileShader(t)),r.getShaderParameter(t,r.COMPILE_STATUS)===!1)throw console.log(r.getShaderInfoLog(t)),new Error("Failed to compile vertex shader.");return t}function ky(r,e){let t=Ir(r,()=>r.createShader(r.FRAGMENT_SHADER),"Unable to create fragment WebGLShader.");if(W(r,()=>r.shaderSource(t,e)),W(r,()=>r.compileShader(t)),S().get("ENGINE_COMPILE_ONLY"))return t;if(r.getShaderParameter(t,r.COMPILE_STATUS)===!1)throw Ih(e,r.getShaderInfoLog(t)),new Error("Failed to compile fragment shader.");return t}var t$=/ERROR: [0-9]+:([0-9]+):/g;function Ih(r,e){let t=t$.exec(e);if(t==null){console.log(`Couldn't parse line number in error: ${e}`),console.log(r);return}let n=+t[1],o=r.split(`
`),s=o.length.toString().length+2,i=o.map((p,m)=>b.rightPad((m+1).toString(),s)+p),u=0;for(let p=0;p<i.length;p++)u=Math.max(i[p].length,u);let l=i.slice(0,n-1),a=i.slice(n-1,n),c=i.slice(n);console.log(l.join(`
`)),console.log(e.split(`
`)[0]),console.log(`%c ${b.rightPad(a[0],u)}`,"border:1px solid red; background-color:#e3d2d2; color:#a61717"),console.log(c.join(`
`))}function Ty(r){return Ir(r,()=>r.createProgram(),"Unable to create WebGLProgram.")}function Ey(r,e){if(W(r,()=>r.linkProgram(e)),!S().get("ENGINE_COMPILE_ONLY")&&r.getProgramParameter(e,r.LINK_STATUS)===!1)throw console.log(r.getProgramInfoLog(e)),new Error("Failed to link vertex and fragment shaders.")}function Nl(r,e){if(W(r,()=>r.validateProgram(e)),r.getProgramParameter(e,r.VALIDATE_STATUS)===!1)throw console.log(r.getProgramInfoLog(e)),new Error("Shader program validation failed.")}function Ry(r,e){let t=Ir(r,()=>r.createBuffer(),"Unable to create WebGLBuffer");return W(r,()=>r.bindBuffer(r.ARRAY_BUFFER,t)),W(r,()=>r.bufferData(r.ARRAY_BUFFER,e,r.STATIC_DRAW)),t}function Ny(r,e){let t=Ir(r,()=>r.createBuffer(),"Unable to create WebGLBuffer");return W(r,()=>r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,t)),W(r,()=>r.bufferData(r.ELEMENT_ARRAY_BUFFER,e,r.STATIC_DRAW)),t}function Ay(r){return Ir(r,()=>r.createTexture(),"Unable to create WebGLTexture.")}function $y(r,e){let t=S().getNumber("WEBGL_MAX_TEXTURE_SIZE");if(r<=0||e<=0){let n=`[${r}x${e}]`;throw new Error("Requested texture size "+n+" is invalid.")}if(r>t||e>t){let n=`[${r}x${e}]`,o=`[${t}x${t}]`;throw new Error("Requested texture size "+n+" greater than WebGL maximum on this browser / GPU "+o+".")}}function Fy(r){return Ir(r,()=>r.createFramebuffer(),"Unable to create WebGLFramebuffer.")}function vh(r,e,t,n,o,s,i){let u=r.getAttribLocation(e,t);return u===-1?!1:(W(r,()=>r.bindBuffer(r.ARRAY_BUFFER,n)),W(r,()=>r.vertexAttribPointer(u,o,r.FLOAT,!1,s,i)),W(r,()=>r.enableVertexAttribArray(u)),!0)}function r$(r,e,t){o$(r,t),W(r,()=>r.activeTexture(r.TEXTURE0+t)),W(r,()=>r.bindTexture(r.TEXTURE_2D,e))}function Dy(r,e,t){return Ir(r,()=>r.getUniformLocation(e,t),'uniform "'+t+'" not present in program.')}function Py(r,e,t){return r.getUniformLocation(e,t)}function My(r,e,t,n){W(r,()=>r$(r,e,n)),W(r,()=>r.uniform1i(t,n))}function Al(r,e,t){W(r,()=>r.bindFramebuffer(r.FRAMEBUFFER,t)),W(r,()=>r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,e,0))}function Sh(r,e){W(r,()=>r.bindFramebuffer(r.FRAMEBUFFER,e)),W(r,()=>r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,null,0))}function Aa(r){let e=r.checkFramebufferStatus(r.FRAMEBUFFER);if(e!==r.FRAMEBUFFER_COMPLETE)throw new Error("Error binding framebuffer: "+n$(r,e))}function n$(r,e){switch(e){case r.FRAMEBUFFER_INCOMPLETE_ATTACHMENT:return"FRAMEBUFFER_INCOMPLETE_ATTACHMENT";case r.FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT:return"FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT";case r.FRAMEBUFFER_INCOMPLETE_DIMENSIONS:return"FRAMEBUFFER_INCOMPLETE_DIMENSIONS";case r.FRAMEBUFFER_UNSUPPORTED:return"FRAMEBUFFER_UNSUPPORTED";default:return`unknown error ${e}`}}function Ir(r,e,t){let n=W(r,()=>e());if(n==null)throw new Error(t);return n}function o$(r,e){let t=r.MAX_COMBINED_TEXTURE_IMAGE_UNITS-1,n=e+r.TEXTURE0;if(n<r.TEXTURE0||n>t){let o=`[gl.TEXTURE0, gl.TEXTURE${t}]`;throw new Error(`textureUnit must be in ${o}.`)}}function Hr(r,e=2){return b.sizeFromShape(r.slice(0,r.length-e))}function qr(r){if(r.length===0)throw Error("Cannot get rows and columns of an empty shape array.");return[r.length>1?r[r.length-2]:1,r[r.length-1]]}function $a(r){let e=[1,1,1];return r.length===0||r.length===1&&r[0]===1||(e=[Hr(r),...qr(r)]),e}function Oy(r,e=!1){let t=S().getNumber("WEBGL_MAX_TEXTURE_SIZE"),n=S().getNumber("WEBGL_MAX_SIZE_FOR_NARROW_TEXTURE");n===1/0&&S().getBool("WEBGL_AUTO_SQUARIFY_NARROW_TEXTURE_SHAPE")&&(n=t/2),e&&(t=t*2,n=n*2,r=r.map((u,l)=>l>=r.length-2?b.nearestLargerEven(r[l]):r[l]),r.length===1&&(r=[2,r[0]])),r.length!==2&&(r=b.squeezeShape(r).newShape);let o=b.sizeFromShape(r),s=null;r.length<=1&&o<=t?s=[1,o]:r.length===2&&r[0]<=t&&r[1]<=t?s=r:r.length===3&&r[0]*r[1]<=t&&r[2]<=t?s=[r[0]*r[1],r[2]]:r.length===3&&r[0]<=t&&r[1]*r[2]<=t?s=[r[0],r[1]*r[2]]:r.length===4&&r[0]*r[1]*r[2]<=t&&r[3]<=t?s=[r[0]*r[1]*r[2],r[3]]:r.length===4&&r[0]<=t&&r[1]*r[2]*r[3]<=t&&(s=[r[0],r[1]*r[2]*r[3]]);let i=s!=null&&Math.max(...s)>n&&Math.min(...s)<=(e?2:1)&&Math.min(...s)>0;if(s==null||i)if(e){let u=Hr(r),l=2,a=2;r.length&&([l,a]=qr(r)),o=u*(l/2)*(a/2),s=b.sizeToSquarishShape(o).map(c=>c*2)}else s=b.sizeToSquarishShape(o);return s}function Rl(r){return r%2===0}function On(r,e){if(r=r.slice(-2),e=e.slice(-2),b.arraysEqual(r,e)||!r.length||!e.length||r[0]===0||r[1]===0||e[0]===0||e[1]===0)return!0;if(r.length!==e.length){let t=r[r.length-1],n=e[e.length-1];if(t===n||Rl(t)&&Rl(n)&&(r[0]===1||e[0]===1))return!0}return r[1]===e[1]&&Rl(r[0])&&Rl(e[0])}var yh,Ch;function By(r){if(yh==null){let e=St(r);yh=e.getParameter(e.MAX_TEXTURE_SIZE)}return yh}function Ly(r){if(Ch==null){let e=St(r);Ch=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS)}return Math.min(16,Ch)}function Uy(r){if(r===0)return 0;let e,t=St(r);return $t(t,"EXT_disjoint_timer_query_webgl2")&&r===2?e=2:$t(t,"EXT_disjoint_timer_query")?e=1:e=0,e}function $t(r,e){return r.getExtension(e)!=null}function _h(r){try{if(St(r)!=null)return!0}catch(e){return console.log("Error when getting WebGL context: ",e),!1}return!1}function Wy(r){if(r===0)return!1;let e=St(r);if(r===1){if(!$t(e,"OES_texture_float"))return!1}else if(!$t(e,"EXT_color_buffer_float"))return!1;return wh(e)}function Vy(r){if(r===0)return!1;let e=St(r);if(r===1){if(!$t(e,"OES_texture_float")||!$t(e,"WEBGL_color_buffer_float"))return!1}else{if($t(e,"EXT_color_buffer_float"))return wh(e);let n="EXT_color_buffer_half_float";if($t(e,n)){let o=e.getExtension(n);return s$(e,o)}return!1}return wh(e)}function wh(r){let e=Ra(r),t=r.createTexture();r.bindTexture(r.TEXTURE_2D,t),r.texImage2D(r.TEXTURE_2D,0,e.internalFormatFloat,1,1,0,e.textureFormatFloat,e.textureTypeFloat,null);let s=r.createFramebuffer();r.bindFramebuffer(r.FRAMEBUFFER,s),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,t,0);let i=r.checkFramebufferStatus(r.FRAMEBUFFER)===r.FRAMEBUFFER_COMPLETE;return r.bindTexture(r.TEXTURE_2D,null),r.bindFramebuffer(r.FRAMEBUFFER,null),r.deleteTexture(t),r.deleteFramebuffer(s),i}function s$(r,e){let t=Ra(r,e),n=r.createTexture();r.bindTexture(r.TEXTURE_2D,n),r.texImage2D(r.TEXTURE_2D,0,t.internalFormatHalfFloat,1,1,0,t.textureFormatFloat,t.textureTypeHalfFloat,null);let i=r.createFramebuffer();r.bindFramebuffer(r.FRAMEBUFFER,i),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,n,0);let u=r.checkFramebufferStatus(r.FRAMEBUFFER)===r.FRAMEBUFFER_COMPLETE;return r.bindTexture(r.TEXTURE_2D,null),r.bindFramebuffer(r.FRAMEBUFFER,null),r.deleteTexture(n),r.deleteFramebuffer(i),u}function Gy(r){return r!==2?!1:St(r).fenceSync!=null}function sr(r,e){Array.isArray(r)||(r=[r]),r.forEach(t=>{t!=null&&b.assert(t.dtype!=="complex64",()=>`${e} does not support complex64 tensors in the WebGL backend.`)})}var j=S();j.registerFlag("HAS_WEBGL",()=>j.getNumber("WEBGL_VERSION")>0);j.registerFlag("WEBGL_VERSION",()=>_h(2)?2:_h(1)?1:0);j.registerFlag("WEBGL_CHECK_NUMERICAL_PROBLEMS",()=>!1);j.registerFlag("WEBGL_BUFFER_SUPPORTED",()=>j.get("WEBGL_VERSION")===2);j.registerFlag("WEBGL_CPU_FORWARD",()=>!0);j.registerFlag("WEBGL_FORCE_F16_TEXTURES",()=>!1);j.registerFlag("WEBGL_PACK",()=>j.getBool("HAS_WEBGL"));j.registerFlag("WEBGL_PACK_NORMALIZATION",()=>j.getBool("WEBGL_PACK"));j.registerFlag("WEBGL_PACK_CLIP",()=>j.getBool("WEBGL_PACK"));j.registerFlag("WEBGL_PACK_DEPTHWISECONV",()=>j.getBool("WEBGL_PACK"));j.registerFlag("WEBGL_PACK_BINARY_OPERATIONS",()=>j.getBool("WEBGL_PACK"));j.registerFlag("WEBGL_PACK_UNARY_OPERATIONS",()=>j.getBool("WEBGL_PACK"));j.registerFlag("WEBGL_PACK_ARRAY_OPERATIONS",()=>j.getBool("WEBGL_PACK"));j.registerFlag("WEBGL_PACK_IMAGE_OPERATIONS",()=>j.getBool("WEBGL_PACK"));j.registerFlag("WEBGL_PACK_REDUCE",()=>j.getBool("WEBGL_PACK"));j.registerFlag("WEBGL_LAZILY_UNPACK",()=>j.getBool("WEBGL_PACK"));j.registerFlag("WEBGL_CONV_IM2COL",()=>j.getBool("WEBGL_PACK"));j.registerFlag("WEBGL_PACK_CONV2DTRANSPOSE",()=>j.getBool("WEBGL_PACK"));j.registerFlag("WEBGL_MAX_TEXTURE_SIZE",()=>By(j.getNumber("WEBGL_VERSION")));j.registerFlag("WEBGL_MAX_TEXTURES_IN_SHADER",()=>Ly(j.getNumber("WEBGL_VERSION")));j.registerFlag("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION",()=>{let r=j.getNumber("WEBGL_VERSION");return r===0?0:Uy(r)});j.registerFlag("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE",()=>j.getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")>0&&!Vr.isMobile());j.registerFlag("WEBGL_RENDER_FLOAT32_CAPABLE",()=>Wy(j.getNumber("WEBGL_VERSION")));j.registerFlag("WEBGL_RENDER_FLOAT32_ENABLED",()=>j.getBool("WEBGL_FORCE_F16_TEXTURES")?!1:j.getBool("WEBGL_RENDER_FLOAT32_CAPABLE"));j.registerFlag("WEBGL_DOWNLOAD_FLOAT_ENABLED",()=>Vy(j.getNumber("WEBGL_VERSION")));j.registerFlag("WEBGL_FENCE_API_ENABLED",()=>Gy(j.getNumber("WEBGL_VERSION")));j.registerFlag("WEBGL_SIZE_UPLOAD_UNIFORM",()=>j.getBool("WEBGL_RENDER_FLOAT32_ENABLED")?4:0);j.registerFlag("WEBGL_DELETE_TEXTURE_THRESHOLD",()=>-1,r=>{if(typeof r!="number")throw new Error(`WEBGL_DELETE_TEXTURE_THRESHOLD must be a number but got ${r}.`);if(r<0&&r!==-1)throw new Error(`WEBGL_DELETE_TEXTURE_THRESHOLD must be -1 (indicating never delete) or at least 0, but got ${r}.`)});j.registerFlag("WEBGL_FLUSH_THRESHOLD",()=>Vr.isMobile()?1:-1,r=>{if(typeof r!="number")throw new Error(`WEBGL_FLUSH_THRESHOLD must be a number but got ${r}.`);if(r<0&&r!==-1)throw new Error(`WEBGL_FLUSH_THRESHOLD must be -1 (indicating never manual flush) or at least 0, but got ${r}.`)});j.registerFlag("CPU_HANDOFF_SIZE_THRESHOLD",()=>128);j.registerFlag("WEBGL_USE_SHAPES_UNIFORMS",()=>!1);j.registerFlag("TOPK_LAST_DIM_CPU_HANDOFF_SIZE_THRESHOLD",()=>1e5);j.registerFlag("TOPK_K_CPU_HANDOFF_THRESHOLD",()=>128);j.registerFlag("WEBGL_EXP_CONV",()=>!1);j.registerFlag("SOFTWARE_WEBGL_ENABLED",()=>j.getBool("IS_TEST"));j.registerFlag("WEBGL_MAX_SIZE_FOR_NARROW_TEXTURE",()=>1/0);j.registerFlag("WEBGL_AUTO_SQUARIFY_NARROW_TEXTURE_SHAPE",()=>!1);j.registerFlag("WEBGL2_ISNAN_CUSTOM",()=>!1);j.registerFlag("ENGINE_COMPILE_ONLY",()=>!1);function we(){let r,e,t,n,o,s,i,u,l,a;return S().getNumber("WEBGL_VERSION")===2?(r="#version 300 es",e="in",t="out",n="in",o="texture",s="outputColor",i="out vec4 outputColor;",u=S().getBool("WEBGL2_ISNAN_CUSTOM")?`
      bool isnan_custom(float val) {
        uint floatToUint = floatBitsToUint(val);
        return (floatToUint & 0x7fffffffu) > 0x7f800000u;
      }

      bvec4 isnan_custom(vec4 val) {
        return bvec4(isnan_custom(val.x),
          isnan_custom(val.y), isnan_custom(val.z), isnan_custom(val.w));
      }

      #define isnan(value) isnan_custom(value)
    `:"",l="",a=`
      #define round(value) newRound(value)
      int newRound(float value) {
        return int(floor(value + 0.5));
      }

      ivec4 newRound(vec4 value) {
        return ivec4(floor(value + vec4(0.5)));
      }
    `):(r="",e="attribute",t="varying",n="varying",o="texture2D",s="gl_FragColor",i="",u=`
      #define isnan(value) isnan_custom(value)
      bool isnan_custom(float val) {
        return (val > 0. || val < 1. || val == 0.) ? false : true;
      }
      bvec4 isnan_custom(vec4 val) {
        return bvec4(isnan(val.x), isnan(val.y), isnan(val.z), isnan(val.w));
      }
    `,l=`
      uniform float INFINITY;

      bool isinf(float val) {
        return abs(val) == INFINITY;
      }
      bvec4 isinf(vec4 val) {
        return equal(abs(val), vec4(INFINITY));
      }
    `,a=`
      int round(float value) {
        return int(floor(value + 0.5));
      }

      ivec4 round(vec4 value) {
        return ivec4(floor(value + vec4(0.5)));
      }
    `),{version:r,attribute:e,varyingVs:t,varyingFs:n,texture2D:o,output:s,defineOutput:i,defineSpecialNaN:u,defineSpecialInf:l,defineRound:a}}function jt(r,e,t="index"){let n=b.computeStrides(e);return n.map((o,s)=>{let i=`int ${r[s]} = ${t} / ${o}`,u=s===n.length-1?`int ${r[s+1]} = ${t} - ${r[s]} * ${o}`:`index -= ${r[s]} * ${o}`;return`${i}; ${u};`}).join("")}function Bn(r,e,t="index"){let n=b.computeStrides(e);return n.map((o,s)=>{let i=`int ${r[s]} = ${t} / outShapeStrides[${s}]`,u=s===n.length-1?`int ${r[s+1]} = ${t} - ${r[s]} * outShapeStrides[${s}]`:`index -= ${r[s]} * outShapeStrides[${s}]`;return`${i}; ${u};`}).join("")}function a$(r,e){let t=r.length,n=r.map(s=>`${e}[${s}]`),o=new Array(t-1);o[t-2]=n[t-1];for(let s=t-3;s>=0;--s)o[s]=`(${o[s+1]} * ${n[s+1]})`;return o}function zy(r,e,t="index"){let n=r.map((s,i)=>i),o=a$(n,e);return o.map((s,i)=>{let u=`int ${r[i]} = ${t} / ${o[i]}`,l=i===o.length-1?`int ${r[i+1]} = ${t} - ${r[i]} * ${o[i]}`:`index -= ${r[i]} * ${o[i]}`;return`${u}; ${l};`}).join("")}function Zo(r){let e=b.computeStrides(r).map(t=>t.toString());return`
  int getFlatIndex(ivec3 coords) {
    return coords.x * ${e[0]} + coords.y * ${e[1]} + coords.z;
  }
`}function Jo(){return`
  int getFlatIndex(ivec3 coords) {
    return coords.x * outShapeStrides[0] + coords.y * outShapeStrides[1] + coords.z;
  }
`}var Fl=`
  const float FLOAT_MAX = 1.70141184e38;
  const float FLOAT_MIN = 1.17549435e-38;

  lowp vec4 encode_float(highp float v) {
    if (isnan(v)) {
      return vec4(255, 255, 255, 255);
    }

    highp float av = abs(v);

    if(av < FLOAT_MIN) {
      return vec4(0.0, 0.0, 0.0, 0.0);
    } else if(v > FLOAT_MAX) {
      return vec4(0.0, 0.0, 128.0, 127.0) / 255.0;
    } else if(v < -FLOAT_MAX) {
      return vec4(0.0, 0.0,  128.0, 255.0) / 255.0;
    }

    highp vec4 c = vec4(0,0,0,0);

    highp float e = floor(log2(av));
    highp float m = exp2(fract(log2(av))) - 1.0;

    c[2] = floor(128.0 * m);
    m -= c[2] / 128.0;
    c[1] = floor(32768.0 * m);
    m -= c[1] / 32768.0;
    c[0] = floor(8388608.0 * m);

    highp float ebias = e + 127.0;
    c[3] = floor(ebias / 2.0);
    ebias -= c[3] * 2.0;
    c[2] += floor(ebias) * 128.0;

    c[3] += 128.0 * step(0.0, -v);

    return c / 255.0;
  }
`;var{getBroadcastDims:Hy}=C;function qy(r,e,t){let n=[];if(r.forEach(d=>{let f=b.sizeFromShape(d.shapeInfo.logicalShape);if(d.shapeInfo.isUniform?n.push(`uniform float ${d.name}${f>1?`[${f}]`:""};`):(n.push(`uniform sampler2D ${d.name};`),n.push(`uniform int offset${d.name};`)),t.enableShapeUniforms){let{uniformShape:h}=Dl(t.packedInputs,d.shapeInfo.logicalShape,d.shapeInfo.texShape);switch(h.length){case 1:n.push(`uniform int ${d.name}Shape;`);break;case 2:n.push(`uniform ivec2 ${d.name}Shape;`);break;case 3:n.push(`uniform ivec3 ${d.name}Shape;`);break;case 4:n.push(`uniform ivec4 ${d.name}Shape;`);break;default:break}n.push(`uniform ivec2 ${d.name}TexShape;`)}}),t.enableShapeUniforms){switch(e.logicalShape.length){case 1:n.push("uniform int outShape;");break;case 2:n.push("uniform ivec2 outShape;"),n.push("uniform int outShapeStrides;");break;case 3:n.push("uniform ivec3 outShape;"),n.push("uniform ivec2 outShapeStrides;");break;case 4:n.push("uniform ivec4 outShape;"),n.push("uniform ivec3 outShapeStrides;");break;default:break}n.push("uniform ivec2 outTexShape;")}t.customUniforms&&t.customUniforms.forEach(d=>{n.push(`uniform ${d.type} ${d.name}${d.arrayIndex?`[${d.arrayIndex}]`:""};`)});let o=n.join(`
`),s=r.map(d=>i$(d,e,t.packedInputs,t.enableShapeUniforms)).join(`
`),i=e.texShape,u=we(),l=c$(u),a,c,p=d$(u);return e.isPacked?(a=u$(e.logicalShape,i,t.enableShapeUniforms),c=m$(u)):(a=l$(e.logicalShape,i,t.enableShapeUniforms),c=p$(u)),t.packedInputs&&(p+=x$),[p,l,c,o,a,s,t.userCode].join(`
`)}function ts(r,e=!1){let t=r.shapeInfo.logicalShape;switch(t.length){case 0:return R$(r,e);case 1:return A$(r,e);case 2:return F$(r,e);case 3:return P$(r,e);case 4:return O$(r,e);case 5:return B$(r);case 6:return L$(r);default:throw new Error(`${t.length}-D input sampling is not yet supported`)}}function Ky(r,e){switch(r.shapeInfo.logicalShape.length){case 0:return E$(r);case 1:return N$(r,e);case 2:return $$(r,e);case 3:return D$(r,e);default:return M$(r,e)}}function i$(r,e,t=!1,n){let o="";t?o+=Ky(r,n):o+=ts(r,n);let s=r.shapeInfo.logicalShape,i=e.logicalShape;return s.length<=i.length&&(t?o+=U$(r,e):o+=W$(r,e)),o}function u$(r,e,t){switch(r.length){case 0:return jy();case 1:return b$(r,e,t);case 2:return k$(r,e,t);case 3:return C$(r,e,t);default:return I$(r,e,t)}}function l$(r,e,t){switch(r.length){case 0:return jy();case 1:return y$(r,e,t);case 2:return T$(r,e,t);case 3:return w$(r,e,t);case 4:return v$(r,e,t);case 5:return S$(r,e);case 6:return _$(r,e);default:throw new Error(`${r.length}-D output sampling is not yet supported`)}}function c$(r){return`
    float sampleTexture(sampler2D textureSampler, vec2 uv) {
      return ${r.texture2D}(textureSampler, uv).r;
    }
  `}function p$(r){return`
    void setOutput(float val) {
      ${r.output} = vec4(val, 0, 0, 0);
    }
  `}function m$(r){return`
    void setOutput(vec4 val) {
      ${r.output} = val;
    }
  `}function d$(r){return`${r.version}
    precision highp float;
    precision highp int;
    precision highp sampler2D;
    ${r.varyingFs} vec2 resultUV;
    ${r.defineOutput}
    const vec2 halfCR = vec2(0.5, 0.5);

    struct ivec5
    {
      int x;
      int y;
      int z;
      int w;
      int u;
    };

    struct ivec6
    {
      int x;
      int y;
      int z;
      int w;
      int u;
      int v;
    };

    uniform float NAN;
    ${r.defineSpecialNaN}
    ${r.defineSpecialInf}
    ${r.defineRound}

    int imod(int x, int y) {
      return x - y * (x / y);
    }

    int idiv(int a, int b, float sign) {
      int res = a / b;
      int mod = imod(a, b);
      if (sign < 0. && mod != 0) {
        res -= 1;
      }
      return res;
    }

    //Based on the work of Dave Hoskins
    //https://www.shadertoy.com/view/4djSRW
    #define HASHSCALE1 443.8975
    float random(float seed){
      vec2 p = resultUV * seed;
      vec3 p3  = fract(vec3(p.xyx) * HASHSCALE1);
      p3 += dot(p3, p3.yzx + 19.19);
      return fract((p3.x + p3.y) * p3.z);
    }

    ${f$}
    ${h$}
    ${g$}
  `}var f$=`
vec2 uvFromFlat(int texNumR, int texNumC, int index) {
  int texR = index / texNumC;
  int texC = index - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
vec2 packedUVfrom1D(int texNumR, int texNumC, int index) {
  int texelIndex = index / 2;
  int texR = texelIndex / texNumC;
  int texC = texelIndex - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,h$=`
vec2 packedUVfrom2D(int texelsInLogicalRow, int texNumR,
  int texNumC, int row, int col) {
  int texelIndex = (row / 2) * texelsInLogicalRow + (col / 2);
  int texR = texelIndex / texNumC;
  int texC = texelIndex - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,g$=`
vec2 packedUVfrom3D(int texNumR, int texNumC,
    int texelsInBatch, int texelsInLogicalRow, int b,
    int row, int col) {
  int index = b * texelsInBatch + (row / 2) * texelsInLogicalRow + (col / 2);
  int texR = index / texNumC;
  int texC = index - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,x$=`
  float getChannel(vec4 frag, vec2 innerDims) {
    vec2 modCoord = mod(innerDims, 2.);
    return modCoord.x == 0. ?
      (modCoord.y == 0. ? frag.r : frag.g) :
      (modCoord.y == 0. ? frag.b : frag.a);
  }
  float getChannel(vec4 frag, int dim) {
    float modCoord = mod(float(dim), 2.);
    return modCoord == 0. ? frag.r : frag.g;
  }
`;function jy(){return`
    int getOutputCoords() {
      return 0;
    }
  `}function b$(r,e,t){let n=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)];return n[0]===1?t?`
      int getOutputCoords() {
        return 2 * int(resultUV.x * ceil(float(outTexShape[1]) / 2.0));
      }
    `:`
      int getOutputCoords() {
        return 2 * int(resultUV.x * ${n[1]}.0);
      }
    `:n[1]===1?t?`
      int getOutputCoords() {
        return 2 * int(resultUV.y * ceil(float(outTexShape[0]) / 2.0));
      }
    `:`
      int getOutputCoords() {
        return 2 * int(resultUV.y * ${n[0]}.0);
      }
    `:t?`
    int getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      return 2 * (resTexRC.x * packedTexShape[1] + resTexRC.y);
    }
  `:`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${n[0]}, ${n[1]}));
      return 2 * (resTexRC.x * ${n[1]} + resTexRC.y);
    }
  `}function y$(r,e,t){return e[0]===1?t?`
      int getOutputCoords() {
        return int(resultUV.x * float(outTexShape[1]));
      }
    `:`
      int getOutputCoords() {
        return int(resultUV.x * ${e[1]}.0);
      }
    `:e[1]===1?t?`
      int getOutputCoords() {
        return int(resultUV.y * float(outTexShape[0]));
      }
    `:`
      int getOutputCoords() {
        return int(resultUV.y * ${e[0]}.0);
      }
    `:t?`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(outTexShape[0], outTexShape[1]));
      return resTexRC.x * outTexShape[1] + resTexRC.y;
    }
  `:`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${e[0]}, ${e[1]}));
      return resTexRC.x * ${e[1]} + resTexRC.y;
    }
  `}function C$(r,e,t){if(t)return`
    ivec3 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      int texelsInLogicalRow = int(ceil(float(outShape[2]) / 2.0));
      int texelsInBatch = texelsInLogicalRow * int(ceil(float(outShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;

      int b = index / texelsInBatch;
      index -= b * texelsInBatch;

      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec3(b, r, c);
    }
  `;let n=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)],o=Math.ceil(r[2]/2),s=o*Math.ceil(r[1]/2);return`
    ivec3 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${n[0]}, ${n[1]}));
      int index = resTexRC.x * ${n[1]} + resTexRC.y;

      int b = index / ${s};
      index -= b * ${s};

      int r = 2 * (index / ${o});
      int c = imod(index, ${o}) * 2;

      return ivec3(b, r, c);
    }
  `}function w$(r,e,t){if(t)return`
  ivec3 getOutputCoords() {
    ivec2 resTexRC = ivec2(resultUV.yx *
                           vec2(outTexShape[0], outTexShape[1]));
    int index = resTexRC.x * outTexShape[1] + resTexRC.y;
    ${Bn(["r","c","d"],r)}
    return ivec3(r, c, d);
  }
`;let n=jt(["r","c","d"],r);return`
    ivec3 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;
      ${n}
      return ivec3(r, c, d);
    }
  `}function I$(r,e,t){if(t)return`
    ivec4 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;

      int texelsInLogicalRow = int(ceil(float(outShape[3]) / 2.0));
      int texelsInBatch = texelsInLogicalRow * int(ceil(float(outShape[2]) / 2.0));
      int texelsInBatchN = texelsInBatch * outShape[1];

      int b2 = index / texelsInBatchN;
      index -= b2 * texelsInBatchN;

      int b = index / texelsInBatch;
      index -= b * texelsInBatch;

      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec4(b2, b, r, c);
    }
  `;let n=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)],o=Math.ceil(r[r.length-1]/2),s=o*Math.ceil(r[r.length-2]/2),i=s,u="",l="b, r, c";for(let a=2;a<r.length-1;a++)i*=r[r.length-a-1],u=`
      int b${a} = index / ${i};
      index -= b${a} * ${i};
    `+u,l=`b${a}, `+l;return`
    ivec${r.length} getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${n[0]}, ${n[1]}));
      int index = resTexRC.x * ${n[1]} + resTexRC.y;

      ${u}

      int b = index / ${s};
      index -= b * ${s};

      int r = 2 * (index / ${o});
      int c = imod(index, ${o}) * 2;

      return ivec${r.length}(${l});
    }
  `}function v$(r,e,t){if(t)return`
    ivec4 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(outTexShape[0], outTexShape[1]));
      int index = resTexRC.x * outTexShape[1] + resTexRC.y;
      ${Bn(["r","c","d","d2"],r)}
      return ivec4(r, c, d, d2);
    }
  `;let n=jt(["r","c","d","d2"],r);return`
    ivec4 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;
      ${n}
      return ivec4(r, c, d, d2);
    }
  `}function S$(r,e){let t=jt(["r","c","d","d2","d3"],r);return`
    ivec5 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx * vec2(${e[0]},
                             ${e[1]}));

      int index = resTexRC.x * ${e[1]} + resTexRC.y;

      ${t}

      ivec5 outShape = ivec5(r, c, d, d2, d3);
      return outShape;
    }
  `}function _$(r,e){let t=jt(["r","c","d","d2","d3","d4"],r);return`
    ivec6 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;

      ${t}

      ivec6 result = ivec6(r, c, d, d2, d3, d4);
      return result;
    }
  `}function k$(r,e,t){let n=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)];if(b.arraysEqual(r,e))return t?`
      ivec2 getOutputCoords() {
        ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
        return 2 * ivec2(resultUV.yx * vec2(packedTexShape[0], packedTexShape[1]));
      }
    `:`
      ivec2 getOutputCoords() {
        return 2 * ivec2(resultUV.yx * vec2(${n[0]}, ${n[1]}));
      }
    `;let o=Math.ceil(r[1]/2);return t?`
    ivec2 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      int texelsInLogicalRow = int(ceil(float(outShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));

      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;
      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec2(r, c);
    }
  `:`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${n[0]}, ${n[1]}));

      int index = resTexRC.x * ${n[1]} + resTexRC.y;
      int r = 2 * (index / ${o});
      int c = imod(index, ${o}) * 2;

      return ivec2(r, c);
    }
  `}function T$(r,e,t){return b.arraysEqual(r,e)?t?`
      ivec2 getOutputCoords() {
        return ivec2(resultUV.yx * vec2(outTexShape[0], outTexShape[1]));
      }
    `:`
      ivec2 getOutputCoords() {
        return ivec2(resultUV.yx * vec2(${e[0]}, ${e[1]}));
      }
    `:r[1]===1?t?`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(outTexShape[0], outTexShape[1]));
        int index = resTexRC.x * outTexShape[1] + resTexRC.y;
        return ivec2(index, 0);
      }
    `:`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(${e[0]}, ${e[1]}));
        int index = resTexRC.x * ${e[1]} + resTexRC.y;
        return ivec2(index, 0);
      }
    `:r[0]===1?t?`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(outTexShape[0], outTexShape[1]));
        int index = resTexRC.x * outTexShape[1] + resTexRC.y;
        return ivec2(0, index);
      }
    `:`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(${e[0]}, ${e[1]}));
        int index = resTexRC.x * ${e[1]} + resTexRC.y;
        return ivec2(0, index);
      }
    `:t?`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(outTexShape[0], outTexShape[1]));
      int index = resTexRC.x * outTexShape[1] + resTexRC.y;
      int r = index / outShape[1];
      int c = index - r * outShape[1];
      return ivec2(r, c);
    }
  `:`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;
      int r = index / ${r[1]};
      int c = index - r * ${r[1]};
      return ivec2(r, c);
    }
  `}function Ln(r){return`offset${r}`}function E$(r){let e=r.name,t="get"+e.charAt(0).toUpperCase()+e.slice(1),n=we();return`
    vec4 ${t}() {
      return ${n.texture2D}(${e}, halfCR);
    }
  `}function R$(r,e){let t=r.name,n="get"+t.charAt(0).toUpperCase()+t.slice(1);if(r.shapeInfo.isUniform)return`float ${n}() {return ${t};}`;let[o,s]=r.shapeInfo.texShape;if(o===1&&s===1)return`
      float ${n}() {
        return sampleTexture(${t}, halfCR);
      }
    `;let i=Ln(t);if(e)return`
    float ${n}() {
      vec2 uv = uvFromFlat(${t}TexShape[0], ${t}TexShape[1], ${i});
      return sampleTexture(${t}, uv);
    }
  `;let[u,l]=r.shapeInfo.texShape;return`
    float ${n}() {
      vec2 uv = uvFromFlat(${u}, ${l}, ${i});
      return sampleTexture(${t}, uv);
    }
  `}function N$(r,e){let t=r.name,n="get"+t.charAt(0).toUpperCase()+t.slice(1),o=r.shapeInfo.texShape,s=we();if(e)return`
    vec4 ${n}(int index) {
      ivec2 packedTexShape = ivec2(ceil(float(${t}TexShape[0]) / 2.0), ceil(float(${t}TexShape[1]) / 2.0));
      vec2 uv = packedUVfrom1D(
        packedTexShape[0], packedTexShape[1], index);
      return ${s.texture2D}(${t}, uv);
    }
  `;let i=[Math.ceil(o[0]/2),Math.ceil(o[1]/2)];return`
    vec4 ${n}(int index) {
      vec2 uv = packedUVfrom1D(
        ${i[0]}, ${i[1]}, index);
      return ${s.texture2D}(${t}, uv);
    }
  `}function A$(r,e){let t=r.name,n="get"+t.charAt(0).toUpperCase()+t.slice(1);if(r.shapeInfo.isUniform)return`
      float ${n}(int index) {
        ${rs(r)}
      }
    `;let o=r.shapeInfo.texShape,s=o[0],i=o[1];if(i===1&&s===1)return`
      float ${n}(int index) {
        return sampleTexture(${t}, halfCR);
      }
    `;let u=Ln(t);return i===1?e?`
      float ${n}(int index) {
        vec2 uv = vec2(0.5, (float(index + ${u}) + 0.5) / float(${t}TexShape[0]));
        return sampleTexture(${t}, uv);
      }
    `:`
      float ${n}(int index) {
        vec2 uv = vec2(0.5, (float(index + ${u}) + 0.5) / ${s}.0);
        return sampleTexture(${t}, uv);
      }
    `:s===1?e?`
      float ${n}(int index) {
        vec2 uv = vec2((float(index + ${u}) + 0.5) / float(${t}TexShape[1]), 0.5);
        return sampleTexture(${t}, uv);
      }
    `:`
      float ${n}(int index) {
        vec2 uv = vec2((float(index + ${u}) + 0.5) / ${i}.0, 0.5);
        return sampleTexture(${t}, uv);
      }
    `:e?`
    float ${n}(int index) {
      vec2 uv = uvFromFlat(${t}TexShape[0], ${t}TexShape[1], index + ${u});
      return sampleTexture(${t}, uv);
    }
  `:`
    float ${n}(int index) {
      vec2 uv = uvFromFlat(${s}, ${i}, index + ${u});
      return sampleTexture(${t}, uv);
    }
  `}function $$(r,e){let t=r.shapeInfo.logicalShape,n=r.name,o="get"+n.charAt(0).toUpperCase()+n.slice(1),s=r.shapeInfo.texShape,i=s[0],u=s[1],l=we();if(s!=null&&b.arraysEqual(t,s))return e?`
      vec4 ${o}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${n}TexShape[1], ${n}TexShape[0]);

        return ${l.texture2D}(${n}, uv);
      }
    `:`
      vec4 ${o}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${u}.0, ${i}.0);

        return ${l.texture2D}(${n}, uv);
      }
    `;if(e)return`
    vec4 ${o}(int row, int col) {
      ivec2 packedTexShape = ivec2(ceil(float(${n}TexShape[0]) / 2.0), ceil(float(${n}TexShape[1]) / 2.0));
      int valuesPerRow = int(ceil(float(${n}Shape[1]) / 2.0));
      vec2 uv = packedUVfrom2D(valuesPerRow, packedTexShape[0], packedTexShape[1], row, col);
      return ${l.texture2D}(${n}, uv);
    }
  `;let a=[Math.ceil(s[0]/2),Math.ceil(s[1]/2)],c=Math.ceil(t[1]/2);return`
    vec4 ${o}(int row, int col) {
      vec2 uv = packedUVfrom2D(${c}, ${a[0]}, ${a[1]}, row, col);
      return ${l.texture2D}(${n}, uv);
    }
  `}function F$(r,e){let t=r.shapeInfo.logicalShape,n=r.name,o="get"+n.charAt(0).toUpperCase()+n.slice(1),s=r.shapeInfo.texShape;if(s!=null&&b.arraysEqual(t,s)){if(e)return`
      float ${o}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${n}TexShape[1], ${n}TexShape[0]);
        return sampleTexture(${n}, uv);
      }
    `;let m=s[0],d=s[1];return`
    float ${o}(int row, int col) {
      vec2 uv = (vec2(col, row) + halfCR) / vec2(${d}.0, ${m}.0);
      return sampleTexture(${n}, uv);
    }
  `}let{newShape:i,keptDims:u}=b.squeezeShape(t),l=i;if(l.length<t.length){let m=ns(r,l),d=["row","col"];return`
      ${ts(m,e)}
      float ${o}(int row, int col) {
        return ${o}(${os(d,u)});
      }
    `}if(r.shapeInfo.isUniform)return`
      float ${o}(int row, int col) {
        int index = round(dot(vec2(row, col), vec2(${t[1]}, 1)));
        ${rs(r)}
      }
    `;let a=s[0],c=s[1],p=Ln(n);return c===1?e?`
      float ${o}(int row, int col) {
        float index = dot(vec3(row, col, ${p}), vec3(${n}Shape[1], 1, 1));
        vec2 uv = vec2(0.5, (index + 0.5) / float(${n}TexShape[0]));
        return sampleTexture(${n}, uv);
      }
    `:`
    float ${o}(int row, int col) {
      float index = dot(vec3(row, col, ${p}), vec3(${t[1]}, 1, 1));
      vec2 uv = vec2(0.5, (index + 0.5) / ${a}.0);
      return sampleTexture(${n}, uv);
    }
  `:a===1?e?`
      float ${o}(int row, int col) {
        float index = dot(vec3(row, col, ${p}), vec3(${n}Shape[1], 1, 1));
        vec2 uv = vec2((index + 0.5) / float(${n}TexShape[1]), 0.5);
        return sampleTexture(${n}, uv);
      }
    `:`
    float ${o}(int row, int col) {
      float index = dot(vec3(row, col, ${p}), vec3(${t[1]}, 1, 1));
      vec2 uv = vec2((index + 0.5) / ${c}.0, 0.5);
      return sampleTexture(${n}, uv);
    }
  `:e?`
      float ${o}(int row, int col) {
        // Explicitly use integer operations as dot() only works on floats.
        int index = row * ${n}Shape[1] + col + ${p};
        vec2 uv = uvFromFlat(${n}TexShape[0], ${n}TexShape[1], index);
        return sampleTexture(${n}, uv);
      }
    `:`
  float ${o}(int row, int col) {
    // Explicitly use integer operations as dot() only works on floats.
    int index = row * ${t[1]} + col + ${p};
    vec2 uv = uvFromFlat(${a}, ${c}, index);
    return sampleTexture(${n}, uv);
  }
`}function D$(r,e){let t=r.shapeInfo.logicalShape,n=r.name,o="get"+n.charAt(0).toUpperCase()+n.slice(1),s=r.shapeInfo.texShape,i=[Math.ceil(s[0]/2),Math.ceil(s[1]/2)];if(t[0]===1){let m=t.slice(1),d=[1,2],f=ns(r,m),h=["b","row","col"];return`
        ${Ky(f,e)}
        vec4 ${o}(int b, int row, int col) {
          return ${o}(${os(h,d)});
        }
      `}let u=we();if(e)return`
    vec4 ${o}(int b, int row, int col) {
      ivec2 packedTexShape = ivec2(ceil(float(${n}TexShape[0]) / 2.0), ceil(float(${n}TexShape[1]) / 2.0));
      int valuesPerRow = int(ceil(float(${n}Shape[2]) / 2.0));
      int texelsInBatch = valuesPerRow * int(ceil(float(${n}Shape[1]) / 2.0));
      vec2 uv = packedUVfrom3D(
        packedTexShape[0], packedTexShape[1], texelsInBatch, valuesPerRow, b, row, col);
      return ${u.texture2D}(${n}, uv);
    }
  `;let l=i[0],a=i[1],c=Math.ceil(t[2]/2),p=c*Math.ceil(t[1]/2);return`
    vec4 ${o}(int b, int row, int col) {
      vec2 uv = packedUVfrom3D(
        ${l}, ${a}, ${p}, ${c}, b, row, col);
      return ${u.texture2D}(${n}, uv);
    }
  `}function P$(r,e){let t=r.shapeInfo.logicalShape,n=r.name,o="get"+n.charAt(0).toUpperCase()+n.slice(1),s=t[1]*t[2],i=t[2],{newShape:u,keptDims:l}=b.squeezeShape(t),a=u;if(a.length<t.length){let h=ns(r,a),g=["row","col","depth"];return`
        ${ts(h,e)}
        float ${o}(int row, int col, int depth) {
          return ${o}(${os(g,l)});
        }
      `}if(r.shapeInfo.isUniform)return`
      float ${o}(int row, int col, int depth) {
        int index = round(dot(vec3(row, col, depth),
                          vec3(${s}, ${i}, 1)));
        ${rs(r)}
      }
    `;let c=r.shapeInfo.texShape,p=c[0],m=c[1],d=r.shapeInfo.flatOffset;if(m===s&&d==null)return e?`
      float ${o}(int row, int col, int depth) {
        int stride1 = ${n}Shape[2];
        float texR = float(row);
        float texC = dot(vec2(col, depth), vec2(stride1, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${n}TexShape[1], ${n}TexShape[0]);
        return sampleTexture(${n}, uv);
      }
    `:`
        float ${o}(int row, int col, int depth) {
          float texR = float(row);
          float texC = dot(vec2(col, depth), vec2(${i}, 1));
          vec2 uv = (vec2(texC, texR) + halfCR) /
                     vec2(${m}.0, ${p}.0);
          return sampleTexture(${n}, uv);
        }
      `;if(m===i&&d==null)return e?`
      float ${o}(int row, int col, int depth) {
        float texR = dot(vec2(row, col), vec2(${n}Shape[1], 1));
        float texC = float(depth);
        vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${n}TexShape[1], ${n}TexShape[0]);
        return sampleTexture(${n}, uv);
      }
    `:`
    float ${o}(int row, int col, int depth) {
      float texR = dot(vec2(row, col), vec2(${t[1]}, 1));
      float texC = float(depth);
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${m}.0, ${p}.0);
      return sampleTexture(${n}, uv);
    }
  `;let f=Ln(n);return e?`
    float ${o}(int row, int col, int depth) {
      // Explicitly use integer operations as dot() only works on floats.
      int stride0 = ${n}Shape[1] * ${n}Shape[2];
      int stride1 = ${n}Shape[2];
      int index = row * stride0 + col * stride1 + depth + ${f};
      vec2 uv = uvFromFlat(${n}TexShape[0], ${n}TexShape[1], index);
      return sampleTexture(${n}, uv);
    }
    `:`
      float ${o}(int row, int col, int depth) {
        // Explicitly use integer operations as dot() only works on floats.
        int index = row * ${s} + col * ${i} + depth + ${f};
        vec2 uv = uvFromFlat(${p}, ${m}, index);
        return sampleTexture(${n}, uv);
      }
  `}function M$(r,e){let t=r.name,n="get"+t.charAt(0).toUpperCase()+t.slice(1),o=we();if(e)return`
    vec4 ${n}(int b2, int b, int row, int col) {
      int valuesPerRow = int(ceil(float(${t}Shape[3]) / 2.0));
      int texelsInBatch = valuesPerRow * int(ceil(float(${t}Shape[2]) / 2.0));
      int index = b * texelsInBatch + (row / 2) * valuesPerRow + (col / 2);
      texelsInBatch *= ${t}Shape[1];
      index = b2 * texelsInBatch + index;
      ivec2 packedTexShape = ivec2(ceil(float(${t}TexShape[0]) / 2.0), ceil(float(${t}TexShape[1]) / 2.0));
      int texR = index / packedTexShape[1];
      int texC = index - texR * packedTexShape[1];
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(packedTexShape[1], packedTexShape[0]); return ${o.texture2D}(${t}, uv);
    }
  `;let s=r.shapeInfo.logicalShape,i=s.length,u=r.shapeInfo.texShape,l=[Math.ceil(u[0]/2),Math.ceil(u[1]/2)],a=l[0],c=l[1],p=Math.ceil(s[i-1]/2),m=p*Math.ceil(s[i-2]/2),d="int b, int row, int col",f=`b * ${m} + (row / 2) * ${p} + (col / 2)`;for(let h=2;h<i-1;h++)d=`int b${h}, `+d,m*=s[i-h-1],f=`b${h} * ${m} + `+f;return`
    vec4 ${n}(${d}) {
      int index = ${f};
      int texR = index / ${c};
      int texC = index - texR * ${c};
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${c}, ${a});
      return ${o.texture2D}(${t}, uv);
    }
  `}function O$(r,e){let t=r.shapeInfo.logicalShape,n=r.name,o="get"+n.charAt(0).toUpperCase()+n.slice(1),s=t[3],i=t[2]*s,u=t[1]*i,{newShape:l,keptDims:a}=b.squeezeShape(t);if(l.length<t.length){let y=ns(r,l),w=["row","col","depth","depth2"];return`
      ${ts(y,e)}
      float ${o}(int row, int col, int depth, int depth2) {
        return ${o}(${os(w,a)});
      }
    `}if(r.shapeInfo.isUniform)return`
      float ${o}(int row, int col, int depth, int depth2) {
        int index = round(dot(vec4(row, col, depth, depth2),
                          vec4(${u}, ${i}, ${s}, 1)));
        ${rs(r)}
      }
    `;let c=r.shapeInfo.flatOffset,p=r.shapeInfo.texShape,m=p[0],d=p[1],f=`int stride2 = ${n}Shape[3];`,h=`int stride1 = ${n}Shape[2] * stride2;`,g=`int stride0 = ${n}Shape[1] * stride1;`;if(d===u&&c==null)return e?`
      float ${o}(int row, int col, int depth, int depth2) {
        ${f}
        ${h}
        float texR = float(row);
        float texC =
            dot(vec3(col, depth, depth2),
                vec3(stride1, stride2, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${n}TexShape[1], ${n}TexShape[0]);
        return sampleTexture(${n}, uv);
      }
    `:`
      float ${o}(int row, int col, int depth, int depth2) {
        float texR = float(row);
        float texC =
            dot(vec3(col, depth, depth2),
                vec3(${i}, ${s}, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${d}.0, ${m}.0);
        return sampleTexture(${n}, uv);
      }
    `;if(d===s&&c==null)return e?`
      float ${o}(int row, int col, int depth, int depth2) {
        float texR = dot(vec3(row, col, depth),
                         vec3(${n}Shape[1] * ${n}Shape[2], ${n}Shape[2], 1));
        float texC = float(depth2);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${n}TexShape[1], ${n}TexShape[0]);
        return sampleTexture(${n}, uv);
      }
    `:`
      float ${o}(int row, int col, int depth, int depth2) {
        float texR = dot(vec3(row, col, depth),
                         vec3(${t[1]*t[2]}, ${t[2]}, 1));
        float texC = float(depth2);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${d}.0, ${m}.0);
        return sampleTexture(${n}, uv);
      }
    `;let x=Ln(n);return e?`
    float ${o}(int row, int col, int depth, int depth2) {
      // Explicitly use integer operations as dot() only works on floats.
      ${f}
      ${h}
      ${g}
      int index = row * stride0 + col * stride1 +
          depth * stride2 + depth2;
      vec2 uv = uvFromFlat(${n}TexShape[0], ${n}TexShape[1], index + ${x});
      return sampleTexture(${n}, uv);
    }
  `:`
    float ${o}(int row, int col, int depth, int depth2) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${u} + col * ${i} +
          depth * ${s} + depth2;
      vec2 uv = uvFromFlat(${m}, ${d}, index + ${x});
      return sampleTexture(${n}, uv);
    }
  `}function B$(r){let e=r.shapeInfo.logicalShape,t=r.name,n="get"+t.charAt(0).toUpperCase()+t.slice(1),o=e[4],s=e[3]*o,i=e[2]*s,u=e[1]*i,{newShape:l,keptDims:a}=b.squeezeShape(e);if(l.length<e.length){let h=ns(r,l),g=["row","col","depth","depth2","depth3"];return`
      ${ts(h)}
      float ${n}(int row, int col, int depth, int depth2, int depth3) {
        return ${n}(${os(g,a)});
      }
    `}if(r.shapeInfo.isUniform)return`
      float ${n}(int row, int col, int depth, int depth2, int depth3) {
        float index = dot(
          vec4(row, col, depth, depth2),
          vec4(${u}, ${i}, ${s}, ${o})) +
          depth3;
        ${rs(r)}
      }
    `;let c=r.shapeInfo.flatOffset,p=r.shapeInfo.texShape,m=p[0],d=p[1];if(d===u&&c==null)return`
      float ${n}(int row, int col, int depth, int depth2, int depth3) {
        int texR = row;
        float texC = dot(vec4(col, depth, depth2, depth3),
                         vec4(${i}, ${s}, ${o}, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${d}.0, ${m}.0);
        return sampleTexture(${t}, uv);
      }
    `;if(d===o&&c==null)return`
      float ${n}(int row, int col, int depth, int depth2, int depth3) {
        float texR = dot(
          vec4(row, col, depth, depth2),
          vec4(${e[1]*e[2]*e[3]},
               ${e[2]*e[3]}, ${e[3]}, 1));
        int texC = depth3;
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${d}.0, ${m}.0);
        return sampleTexture(${t}, uv);
      }
    `;let f=Ln(t);return`
    float ${n}(int row, int col, int depth, int depth2, int depth3) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${u} + col * ${i} + depth * ${s} +
          depth2 * ${o} + depth3 + ${f};
      vec2 uv = uvFromFlat(${m}, ${d}, index);
      return sampleTexture(${t}, uv);
    }
  `}function L$(r){let e=r.shapeInfo.logicalShape,t=r.name,n="get"+t.charAt(0).toUpperCase()+t.slice(1),{newShape:o,keptDims:s}=b.squeezeShape(e);if(o.length<e.length){let g=ns(r,o),x=["row","col","depth","depth2","depth3","depth4"];return`
      ${ts(g)}
      float ${n}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        return ${n}(${os(x,s)});
      }
    `}let i=e[5],u=e[4]*i,l=e[3]*u,a=e[2]*l,c=e[1]*a;if(r.shapeInfo.isUniform)return`
      float ${n}(int row, int col, int depth,
                  int depth2, int depth3, int depth4) {
        int index = round(dot(
          vec4(row, col, depth, depth2),
          vec4(${c}, ${a}, ${l}, ${u})) +
          dot(
            vec2(depth3, depth4),
            vec2(${i}, 1)));
        ${rs(r)}
      }
    `;let p=r.shapeInfo.flatOffset,m=r.shapeInfo.texShape,d=m[0],f=m[1];if(f===c&&p==null)return`
      float ${n}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        int texR = row;
        float texC = dot(vec4(col, depth, depth2, depth3),
          vec4(${a}, ${l}, ${u}, ${i})) +
               float(depth4);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${f}.0, ${d}.0);
        return sampleTexture(${t}, uv);
      }
    `;if(f===i&&p==null)return`
      float ${n}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        float texR = dot(vec4(row, col, depth, depth2),
          vec4(${e[1]*e[2]*e[3]*e[4]},
               ${e[2]*e[3]*e[4]},
               ${e[3]*e[4]},
               ${e[4]})) + float(depth3);
        int texC = depth4;
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${f}.0, ${d}.0);
        return sampleTexture(${t}, uv);
      }
    `;let h=Ln(t);return`
    float ${n}(int row, int col, int depth,
                  int depth2, int depth3, int depth4) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${c} + col * ${a} + depth * ${l} +
          depth2 * ${u} + depth3 * ${i} + depth4 + ${h};
      vec2 uv = uvFromFlat(${d}, ${f}, index);
      return sampleTexture(${t}, uv);
    }
  `}function rs(r){let e=r.name,t=b.sizeFromShape(r.shapeInfo.logicalShape);return t<2?`return ${e};`:`
    for (int i = 0; i < ${t}; i++) {
      if (i == index) {
        return ${e}[i];
      }
    }
  `}function U$(r,e){let t=r.name,n=t.charAt(0).toUpperCase()+t.slice(1),o="get"+n+"AtOutCoords",s=r.shapeInfo.logicalShape.length,i=e.logicalShape.length,u=Hy(r.shapeInfo.logicalShape,e.logicalShape),l=J(i),a=i-s,c,p=["x","y","z","w","u","v"];s===0?c="":i<2&&u.length>=1?c="coords = 0;":c=u.map(y=>`coords.${p[y+a]} = 0;`).join(`
`);let m="";i<2&&s>0?m="coords":m=r.shapeInfo.logicalShape.map((y,w)=>`coords.${p[w+a]}`).join(", ");let d="return outputValue;",h=b.sizeFromShape(r.shapeInfo.logicalShape)===1,x=b.sizeFromShape(e.logicalShape)===1;if(s===1&&!h&&!x)d=`
      return vec4(outputValue.xy, outputValue.xy);
    `;else if(h&&!x)i===1?d=`
        return vec4(outputValue.x, outputValue.x, 0., 0.);
      `:d=`
        return vec4(outputValue.x);
      `;else if(u.length){let y=s-2,w=s-1;u.indexOf(y)>-1&&u.indexOf(w)>-1?d="return vec4(outputValue.x);":u.indexOf(y)>-1?d="return vec4(outputValue.x, outputValue.y, outputValue.x, outputValue.y);":u.indexOf(w)>-1&&(d="return vec4(outputValue.xx, outputValue.zz);")}return`
    vec4 ${o}() {
      ${l} coords = getOutputCoords();
      ${c}
      vec4 outputValue = get${n}(${m});
      ${d}
    }
  `}function W$(r,e){let t=r.name,n=t.charAt(0).toUpperCase()+t.slice(1),o="get"+n+"AtOutCoords",s=e.texShape,i=r.shapeInfo.texShape,u=r.shapeInfo.logicalShape.length,l=e.logicalShape.length;if(!r.shapeInfo.isUniform&&u===l&&r.shapeInfo.flatOffset==null&&b.arraysEqual(i,s))return`
      float ${o}() {
        return sampleTexture(${t}, resultUV);
      }
    `;let a=J(l),c=Hy(r.shapeInfo.logicalShape,e.logicalShape),p=l-u,m,d=["x","y","z","w","u","v"];u===0?m="":l<2&&c.length>=1?m="coords = 0;":m=c.map(h=>`coords.${d[h+p]} = 0;`).join(`
`);let f="";return l<2&&u>0?f="coords":f=r.shapeInfo.logicalShape.map((h,g)=>`coords.${d[g+p]}`).join(", "),`
    float ${o}() {
      ${a} coords = getOutputCoords();
      ${m}
      return get${n}(${f});
    }
  `}function J(r){if(r<=1)return"int";if(r===2)return"ivec2";if(r===3)return"ivec3";if(r===4)return"ivec4";if(r===5)return"ivec5";if(r===6)return"ivec6";throw Error(`GPU for rank ${r} is not yet supported`)}function Dl(r,e,t){let{newShape:n,keptDims:o}=b.squeezeShape(e),s=e.length,i=r&&s===3&&e[0]===1,u=i?e.slice(1):n,l=!r&&s>1&&!b.arraysEqual(e,t)&&n.length<s||i;return{useSqueezeShape:l,uniformShape:l?u:e,keptDims:o}}function ns(r,e){let t=JSON.parse(JSON.stringify(r));return t.shapeInfo.logicalShape=e,t}function os(r,e){return e.map(t=>r[t]).join(", ")}function Yy(r,e,t,n){let o=t.map((c,p)=>{let m={logicalShape:c.shape,texShape:c.isUniform?null:c.texData.texShape,isUniform:c.isUniform,isPacked:c.isUniform?!1:c.texData.isPacked,flatOffset:null};return c.texData!=null&&c.texData.slice!=null&&c.texData.slice.flatOffset>0&&(m.flatOffset=c.texData.slice.flatOffset),{name:e.variableNames[p],shapeInfo:m}}),s=o.map(c=>c.shapeInfo),i={logicalShape:n.shape,texShape:n.texData.texShape,isUniform:!1,isPacked:n.texData.isPacked,flatOffset:null},u=qy(o,i,e),l=ky(r.gl,u),a=r.createProgram(l);return S().get("ENGINE_COMPILE_ONLY")?{program:e,fragmentShader:l,source:u,webGLProgram:a,inShapeInfos:s,outShapeInfo:i,variablesLocations:null,customUniformLocations:null,infLoc:null,nanLoc:null,outShapeLocation:null,outShapeStridesLocation:null,outTexShapeLocation:null}:(r.buildVao(a),Object.assign({program:e,fragmentShader:l,source:u,webGLProgram:a,inShapeInfos:s,outShapeInfo:i},kh(r,e,a)))}function kh(r,e,t){let n=[],o=[],s,i,u,l=null,a=null;a=r.getUniformLocation(t,"NAN",!1),S().getNumber("WEBGL_VERSION")===1&&(l=r.getUniformLocation(t,"INFINITY",!1));let c=!1;for(let p of e.variableNames){let m={name:p,uniform:r.getUniformLocation(t,p,c),offset:r.getUniformLocation(t,`offset${p}`,c)};e.enableShapeUniforms&&(m.shape=r.getUniformLocation(t,`${p}Shape`,c),m.texShape=r.getUniformLocation(t,`${p}TexShape`,c)),n.push(m)}if(e.enableShapeUniforms&&(s=r.getUniformLocation(t,"outShape",c),u=r.getUniformLocation(t,"outShapeStrides",c),i=r.getUniformLocation(t,"outTexShape",c)),e.customUniforms)for(let p of e.customUniforms)o.push(r.getUniformLocation(t,p.name,c));return{variablesLocations:n,customUniformLocations:o,infLoc:l,nanLoc:a,outShapeLocation:s,outShapeStridesLocation:u,outTexShapeLocation:i}}function Xy(r,e){if(r.length!==e.length)throw Error(`Binary was compiled with ${r.length} inputs, but was executed with ${e.length} inputs`);r.forEach((t,n)=>{let o=t.logicalShape,s=e[n],i=s.shape;if(!b.arraysEqual(o,i))throw Error(`Binary was compiled with different shapes than the current args. Shapes ${o} and ${i} must match`);if(t.isUniform&&s.isUniform)return;let u=t.texShape,l=s.isUniform?null:s.texData.texShape;if(!b.arraysEqual(u,l))throw Error(`Binary was compiled with different texture shapes than the current args. Shape ${u} and ${l} must match`)})}function Qy(r,e,t,n,o){e.program.enableShapeUniforms||(Xy(e.inShapeInfos,t),Xy([e.outShapeInfo],[n]));let s=n.texData.texture,i=n.texData.texShape;n.texData.isPacked?r.setOutputPackedMatrixTexture(s.texture,i[0],i[1]):r.setOutputMatrixTexture(s.texture,i[0],i[1]),r.setProgram(e.webGLProgram),r.bindVertexArray(e.webGLProgram.vao),S().getNumber("WEBGL_VERSION")===1&&e.infLoc!==null&&r.gl.uniform1f(e.infLoc,1/0),e.nanLoc!==null&&r.gl.uniform1f(e.nanLoc,NaN);for(let l=0;l<t.length;++l){let a=t[l],{uniform:c,offset:p,shape:m,texShape:d}=e.variablesLocations[l];if(m){let{uniformShape:f}=Dl(e.program.packedInputs,a.shape,a.texData.texShape);switch(f.length){case 1:r.gl.uniform1iv(m,new Int32Array(f));break;case 2:r.gl.uniform2iv(m,new Int32Array(f));break;case 3:r.gl.uniform3iv(m,new Int32Array(f));break;case 4:r.gl.uniform4iv(m,new Int32Array(f));break;default:break}}if(d&&r.gl.uniform2i(d,a.texData.texShape[0],a.texData.texShape[1]),c!=null){if(a.isUniform){if(b.sizeFromShape(a.shape)<2)r.gl.uniform1f(c,a.uniformValues[0]);else{let f=a.uniformValues;f instanceof Float32Array||(f=new Float32Array(f)),r.gl.uniform1fv(c,f)}continue}a.texData.slice!=null&&p!=null&&r.gl.uniform1i(p,a.texData.slice.flatOffset),r.setInputMatrixTexture(a.texData.texture.texture,c,l)}}let u=e.outShapeLocation;if(u)switch(n.shape.length){case 1:r.gl.uniform1iv(u,new Int32Array(n.shape));break;case 2:r.gl.uniform2iv(u,new Int32Array(n.shape));break;case 3:r.gl.uniform3iv(u,new Int32Array(n.shape));break;case 4:r.gl.uniform4iv(u,new Int32Array(n.shape));break;default:break}if(e.outShapeStridesLocation){let l=b.computeStrides(n.shape);switch(n.shape.length){case 2:r.gl.uniform1iv(e.outShapeStridesLocation,new Int32Array(l));break;case 3:r.gl.uniform2iv(e.outShapeStridesLocation,new Int32Array(l));break;case 4:r.gl.uniform3iv(e.outShapeStridesLocation,new Int32Array(l));break;default:break}}if(e.outTexShapeLocation&&r.gl.uniform2i(e.outTexShapeLocation,n.texData.texShape[0],n.texData.texShape[1]),e.program.customUniforms&&o)for(let l=0;l<e.program.customUniforms.length;++l){let a=e.program.customUniforms[l],c=e.customUniformLocations[l],p=o[l];if(a.type==="float")r.gl.uniform1fv(c,p);else if(a.type==="vec2")r.gl.uniform2fv(c,p);else if(a.type==="vec3")r.gl.uniform3fv(c,p);else if(a.type==="vec4")r.gl.uniform4fv(c,p);else if(a.type==="int")r.gl.uniform1iv(c,p);else if(a.type==="ivec2")r.gl.uniform2iv(c,p);else if(a.type==="ivec3")r.gl.uniform3iv(c,p);else if(a.type==="ivec4")r.gl.uniform4iv(c,p);else throw Error(`uniform type ${a.type} is not supported yet.`)}r.executeProgram()}function Zy(r,e,t){let n="";e.concat(t).forEach(i=>{let u=i.texData!=null&&i.texData.slice!=null&&i.texData.slice.flatOffset>0;if(r.enableShapeUniforms&&!i.isUniform){let l=i.texData.texShape,{useSqueezeShape:a,uniformShape:c,keptDims:p}=Dl(r.packedInputs,i.shape,l),m="",d="",f="";if(c.length===1&&r.packedInputs){let _=[Math.ceil(l[0]/2),Math.ceil(l[1]/2)];m=`${_[0]>1}_${_[1]>1}`}else if(c.length===2&&!r.packedInputs)d=`${c[0]>1}_${c[1]>1}`;else if(c.length>2&&!r.packedInputs){let _=b.computeStrides(c);f=`${_[0]===l[1]}_${_[_.length-1]===l[1]}`}let h=i.shape.length,g=c.length===2&&b.arraysEqual(i.shape,l),x=b.sizeFromShape(i.shape)===1,y=C.getBroadcastDims(i.shape,t.shape),w=!r.packedInputs&&h===t.shape.length&&b.arraysEqual(l,t.texData.texShape),I=r.packedInputs||c.length>2?"":`${l[0]>1}_${l[1]>1}`;n+=`${h}_${w}_${a?p:""}_${c.length}_${x}_${y}_${g}_${m}_${d}_${f}_${I}_${u}`}else{let l=i.isUniform?"uniform":i.texData.texShape;n+=`${i.shape}_${l}_${u}`}});let o=r.userCode,s=r.constructor.name;return s+="_"+n+"_"+o+`${S().getNumber("WEBGL_VERSION")}`,s}function pe(r){return S().getBool("WEBGL_USE_SHAPES_UNIFORMS")&&r<=4}var Pl=class{constructor(e){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.outPackingScheme=zr.DENSE,this.customUniforms=[{name:"texShape",type:"ivec2"}];let t=we();this.outputShape=e,this.enableShapeUniforms=pe(this.outputShape.length),this.userCode=`
      ivec3 outCoordsFromFlatIndex(int index) {
        ${this.enableShapeUniforms?Bn(["r","c","d"],e):jt(["r","c","d"],e)}
        return ivec3(r, c, d);
      }

      void main() {
        ivec2 resTexRC = ivec2(resultUV.yx * vec2(texShape[0], texShape[1]));
        int index = 4 * (resTexRC.x * texShape[1] + resTexRC.y);

        vec4 result = vec4(0.);

        for (int i=0; i<4; i++) {
          int flatIndex = index + i;
          ivec3 rc = outCoordsFromFlatIndex(flatIndex);
          result[i] = getA(rc.x, rc.y, rc.z);
        }

        ${t.output} = result;
      }
    `}};var Ml=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outPackingScheme=zr.DENSE,this.customUniforms=[{name:"texShape",type:"ivec2"}];let t=we();this.outputShape=e,this.enableShapeUniforms=pe(this.outputShape.length),this.userCode=`
      ivec3 outCoordsFromFlatIndex(int index) {
        ${this.enableShapeUniforms?Bn(["r","c","d"],e):jt(["r","c","d"],e)}
        return ivec3(r, c, d);
      }

      void main() {
        ivec2 resTexRC = ivec2(resultUV.yx * vec2(texShape[0], texShape[1]));
        int index = 4 * (resTexRC.x * texShape[1] + resTexRC.y);

        vec4 result = vec4(0.);

        for (int i=0; i<4; i++) {
          int flatIndex = index + i;
          ivec3 rc = outCoordsFromFlatIndex(flatIndex);
          result[i] = getChannel(getA(rc.x, rc.y, rc.z), vec2(rc.y, rc.z));
        }

        ${t.output} = result;
      }
    `}};var Ol=class{constructor(e){this.variableNames=["A"],this.outTexUsage=Ke.DOWNLOAD;let t=we();this.outputShape=e,this.userCode=`
      ${Fl}

      void main() {
        float x = getAAtOutCoords();
        ${t.output} = encode_float(x);
      }
    `}};var Bl=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!1,this.outTexUsage=Ke.DOWNLOAD;let t=we();this.outputShape=e,this.userCode=`
      ${Fl}

      void main() {
        ivec3 coords = getOutputCoords();
        float x = getChannel(getAAtOutCoords(), vec2(coords.y, coords.z));
        ${t.output} = encode_float(x);
      }
    `}};var z$={R:0,G:1,B:2,A:3},Fa=class{constructor(e,t=!1,n="RGBA"){this.variableNames=["A"],this.customUniforms=[{name:"texShape",type:"ivec2"}];let o=we();this.outputShape=e,this.enableShapeUniforms=pe(this.outputShape.length);let s="result";t&&(s="floor(result * 255. + 0.5)");let i="";for(let u=0;u<n.length;u++){let l=n[u];i+=`
          if(offset == ${u}) {
            result = values[${z$[l]}];
          }`}this.userCode=`
      ${this.enableShapeUniforms?Jo():Zo(e)}

      void main() {
        ivec3 coords = getOutputCoords();
        int flatIndex = getFlatIndex(coords);
        float result = 0.;
        int offset = imod(flatIndex, ${n.length});

        flatIndex = idiv(flatIndex, ${n.length}, 1.);

        int r = flatIndex / texShape[1];
        if (r < texShape[0]) {
          int c = imod(flatIndex, texShape[1]);
          vec2 uv = (vec2(c, r) + halfCR) / vec2(texShape[1], texShape[0]);
          vec4 values = ${o.texture2D}(A, uv);
          ${i}
        }
        ${o.output} = vec4(${s}, 0., 0., 0.);
      }
    `}};var Ll=class{constructor(e,t=!1){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.customUniforms=[{name:"texShape",type:"ivec2"}];let n=we();this.outputShape=e,this.enableShapeUniforms=pe(this.outputShape.length);let o="",s="result";t&&(s="floor(result * 255. + 0.5)");for(let i=0;i<=1;i++)for(let u=0;u<=1;u++){let l=i*2+u;o+=`
          localCoords = coords;
          if(localCoords[2] + ${u} < ${this.enableShapeUniforms?"outShape[2]":`${e[2]}`}) {
          localCoords[2] += ${u};
          if (localCoords[1] + ${i} < ${this.enableShapeUniforms?"outShape[1]":`${e[1]}`}) {
            localCoords[1] += ${i};

            flatIndex = getFlatIndex(localCoords);
            offset = imod(flatIndex, 4);

            flatIndex = idiv(flatIndex, 4, 1.);

            int r = flatIndex / texShape[1];
            int c = imod(flatIndex, texShape[1]);
            vec2 uv = (vec2(c, r) + halfCR) / vec2(texShape[1], texShape[0]);
            values = ${n.texture2D}(A, uv);

            if (offset == 0) {
              result[${l}] = values[0];
            } else if (offset == 1) {
              result[${l}] = values[1];
            } else if (offset == 2) {
              result[${l}] = values[2];
            } else {
              result[${l}] = values[3];
            }
          }
        }
        `}this.userCode=`
        ${this.enableShapeUniforms?Jo():Zo(e)}

        void main() {
          ivec3 coords = getOutputCoords();

          vec4 result = vec4(0.);
          int flatIndex, r, c, offset;
          ivec3 localCoords;
          vec2 uv;
          vec4 values;

          ${o}

          ${n.output} = ${s};
        }
    `}};function Jy(r){let e=we(),t=`${e.version}
    precision highp float;
    ${e.attribute} vec3 clipSpacePos;
    ${e.attribute} vec2 uv;
    ${e.varyingVs} vec2 resultUV;

    void main() {
      gl_Position = vec4(clipSpacePos, 1);
      resultUV = uv;
    }`;return _y(r,t)}function eC(r){let e=new Float32Array([-1,1,0,0,1,-1,-1,0,0,0,1,1,0,1,1,1,-1,0,1,0]);return Ry(r,e)}function tC(r){let e=new Uint16Array([0,1,2,2,1,3]);return Ny(r,e)}function Da(r,e,t,n,o,s){$y(e,t);let i=Ay(r),u=r.TEXTURE_2D;return W(r,()=>r.bindTexture(u,i)),W(r,()=>r.texParameteri(u,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE)),W(r,()=>r.texParameteri(u,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE)),W(r,()=>r.texParameteri(u,r.TEXTURE_MIN_FILTER,r.NEAREST)),W(r,()=>r.texParameteri(u,r.TEXTURE_MAG_FILTER,r.NEAREST)),S().getNumber("WEBGL_VERSION")===1?W(r,()=>r.texImage2D(u,0,n,e,t,0,o,s,null)):W(r,()=>r.texStorage2D(u,1,n,e,t)),W(r,()=>r.bindTexture(r.TEXTURE_2D,null)),{texture:i,texShape:[t,e]}}function Th(r){return r.internalFormatFloat}function rC(r,e,t,n){let[o,s]=Mn(e,t);return Da(r,o,s,Th(n),n.textureFormatFloat,r.FLOAT)}function Eh(r){return r.internalFormatHalfFloat}function nC(r,e,t,n){let[o,s]=Mn(e,t);return Da(r,o,s,Eh(n),n.textureFormatFloat,n.textureTypeHalfFloat)}function Rh(r){return r.downloadTextureFormat}function oC(r,e,t,n){let[o,s]=Mn(e,t);return Da(r,o,s,Rh(n),r.RGBA,r.UNSIGNED_BYTE)}function Nh(r){return r.internalFormatPackedFloat}function sC(r,e,t,n){let[o,s]=or(e,t);return Da(r,o,s,Nh(n),r.RGBA,r.FLOAT)}function Ah(r){return r.internalFormatPackedHalfFloat}function aC(r,e,t,n){let[o,s]=or(e,t);return Da(r,o,s,Ah(n),r.RGBA,n.textureTypeHalfFloat)}function iC(r,e,t){return W(r,()=>r.bindBuffer(r.ARRAY_BUFFER,t)),vh(r,e,"clipSpacePos",t,3,20,0)&&vh(r,e,"uv",t,2,20,12)}function uC(r,e,t,n,o,s){W(r,()=>r.bindTexture(r.TEXTURE_2D,e));let i,u,l;o instanceof Uint8Array?(i=new Uint8Array(t*n*4),u=r.UNSIGNED_BYTE,l=r.RGBA):(i=new Float32Array(t*n*4),u=r.FLOAT,l=s.internalFormatPackedFloat),i.set(o),S().getNumber("WEBGL_VERSION")===2?W(r,()=>r.texSubImage2D(r.TEXTURE_2D,0,0,0,t,n,r.RGBA,u,i)):W(r,()=>r.texImage2D(r.TEXTURE_2D,0,l,t,n,0,r.RGBA,u,i)),W(r,()=>r.bindTexture(r.TEXTURE_2D,null))}function lC(r,e,t){W(r,()=>r.bindTexture(r.TEXTURE_2D,e)),t.data instanceof Uint8Array?S().getNumber("WEBGL_VERSION")===2?W(r,()=>r.texSubImage2D(r.TEXTURE_2D,0,0,0,t.width,t.height,r.RGBA,r.UNSIGNED_BYTE,t.data)):W(r,()=>r.texImage2D(r.TEXTURE_2D,0,r.RGBA,t.width,t.height,0,r.RGBA,r.UNSIGNED_BYTE,t.data)):S().getNumber("WEBGL_VERSION")===2?W(r,()=>r.texSubImage2D(r.TEXTURE_2D,0,0,0,r.RGBA,r.UNSIGNED_BYTE,t)):W(r,()=>r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,t)),W(r,()=>r.bindTexture(r.TEXTURE_2D,null))}function cC(r,e,t,n){let o=r.createBuffer();W(r,()=>r.bindBuffer(r.PIXEL_PACK_BUFFER,o));let u=4*4*e*t;return W(r,()=>r.bufferData(r.PIXEL_PACK_BUFFER,u,r.STREAM_READ)),W(r,()=>r.readPixels(0,0,t,e,r.RGBA,r.FLOAT,0)),W(r,()=>r.bindBuffer(r.PIXEL_PACK_BUFFER,null)),o}function pC(r,e,t){let n=r,o=new Float32Array(t);return n.bindBuffer(n.PIXEL_PACK_BUFFER,e),n.getBufferSubData(n.PIXEL_PACK_BUFFER,0,o),n.bindBuffer(n.PIXEL_PACK_BUFFER,null),o}function mC(r,e,t,n){let[o,s]=Mn(e,t),i=4,u=new Uint8Array(Iy(e*t,i));return W(r,()=>r.readPixels(0,0,o,s,n.downloadTextureFormat,r.UNSIGNED_BYTE,u)),new Float32Array(u.buffer)}function dC(r,e,t,n,o,s,i,u){let l=r,a=new Float32Array(vy(s,i));return l.bindBuffer(l.PIXEL_PACK_BUFFER,e),l.getBufferSubData(l.PIXEL_PACK_BUFFER,0,a),l.bindBuffer(l.PIXEL_PACK_BUFFER,null),a}function fC(r,e,t){let n=new Float32Array(e*t*4);return W(r,()=>r.readPixels(0,0,t,e,r.RGBA,r.FLOAT,n)),n}var ss=class{constructor(e){this.outputTexture=null,this.program=null,this.disposed=!1,this.itemsToPoll=[];let t=S().getNumber("WEBGL_VERSION");if(e!=null?(this.gl=e,wy(t,e)):this.gl=St(t),e=this.gl,S().getNumber("WEBGL_VERSION")===2){let s=e;this.createVertexArray=()=>W(s,()=>s.createVertexArray()),this.bindVertexArray=i=>W(s,()=>s.bindVertexArray(i)),this.deleteVertexArray=i=>W(s,()=>s.deleteVertexArray(i)),this.getVertexArray=()=>W(s,()=>s.getParameter(s.VERTEX_ARRAY_BINDING))}else if(e!=null){let s=e.getExtension("OES_vertex_array_object");if(s==null)throw new Error("All WebGL1 implementations are expected to offer OES_vertex_array_object.");this.createVertexArray=()=>W(e,()=>s.createVertexArrayOES()),this.bindVertexArray=i=>W(e,()=>s.bindVertexArrayOES(i)),this.deleteVertexArray=i=>W(e,()=>s.deleteVertexArrayOES(i)),this.getVertexArray=()=>W(e,()=>e.getParameter(s.VERTEX_ARRAY_BINDING_OES))}let n="WEBGL_color_buffer_float",o="EXT_color_buffer_half_float";if(this.parallelCompilationExtension=this.gl.getExtension("KHR_parallel_shader_compile"),S().getNumber("WEBGL_VERSION")===1){let s="OES_texture_float",i="OES_texture_half_float";if(this.textureFloatExtension=Na(this.gl,s),$t(this.gl,i))this.textureHalfFloatExtension=Na(this.gl,i);else if(S().get("WEBGL_FORCE_F16_TEXTURES"))throw new Error("GL context does not support half float textures, yet the environment flag WEBGL_FORCE_F16_TEXTURES is set to true.");if(this.colorBufferFloatExtension=this.gl.getExtension(n),$t(this.gl,o))this.colorBufferHalfFloatExtension=Na(this.gl,o);else if(S().get("WEBGL_FORCE_F16_TEXTURES"))throw new Error("GL context does not support color renderable half floats, yet the environment flag WEBGL_FORCE_F16_TEXTURES is set to true.")}else if(n="EXT_color_buffer_float",$t(this.gl,n))this.colorBufferFloatExtension=this.gl.getExtension(n);else if($t(this.gl,o))this.colorBufferHalfFloatExtension=this.gl.getExtension(o);else throw new Error("GL context does not support color renderable floats");this.vertexBuffer=eC(this.gl),this.indexBuffer=tC(this.gl),this.framebuffer=Fy(this.gl),this.textureConfig=Ra(this.gl,this.textureHalfFloatExtension)}get debug(){return S().getBool("DEBUG")}dispose(){if(this.disposed)return;this.program!=null&&console.warn("Disposing a GPGPUContext that still has a bound WebGLProgram. This is probably a resource leak, delete the program with GPGPUContext.deleteProgram before disposing."),this.outputTexture!=null&&console.warn("Disposing a GPGPUContext that still has a bound output matrix texture.  This is probably a resource leak, delete the output matrix texture with GPGPUContext.deleteMatrixTexture before disposing.");let e=this.gl;W(e,()=>e.finish()),W(e,()=>e.bindFramebuffer(e.FRAMEBUFFER,null)),W(e,()=>e.deleteFramebuffer(this.framebuffer)),W(e,()=>e.bindBuffer(e.ARRAY_BUFFER,null)),W(e,()=>e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,null)),W(e,()=>e.deleteBuffer(this.indexBuffer)),this.disposed=!0}createFloat32MatrixTexture(e,t){return this.throwIfDisposed(),rC(this.gl,e,t,this.textureConfig)}createFloat16MatrixTexture(e,t){return this.throwIfDisposed(),nC(this.gl,e,t,this.textureConfig)}createUnsignedBytesMatrixTexture(e,t){return this.throwIfDisposed(),oC(this.gl,e,t,this.textureConfig)}uploadPixelDataToTexture(e,t){this.throwIfDisposed(),lC(this.gl,e,t)}uploadDenseMatrixToTexture(e,t,n,o){this.throwIfDisposed(),uC(this.gl,e,t,n,o,this.textureConfig)}createFloat16PackedMatrixTexture(e,t){return this.throwIfDisposed(),aC(this.gl,e,t,this.textureConfig)}createPackedMatrixTexture(e,t){return this.throwIfDisposed(),sC(this.gl,e,t,this.textureConfig)}deleteMatrixTexture(e){this.throwIfDisposed(),this.outputTexture===e&&(Sh(this.gl,this.framebuffer),this.outputTexture=null),W(this.gl,()=>this.gl.deleteTexture(e))}downloadByteEncodedFloatMatrixFromOutputTexture(e,t,n){return this.downloadMatrixDriver(e,()=>mC(this.gl,t,n,this.textureConfig))}downloadPackedMatrixFromBuffer(e,t,n,o,s,i){return dC(this.gl,e,t,n,o,s,i,this.textureConfig)}downloadFloat32MatrixFromBuffer(e,t){return pC(this.gl,e,t)}createBufferFromTexture(e,t,n){this.bindTextureToFrameBuffer(e);let o=cC(this.gl,t,n,this.textureConfig);return this.unbindTextureToFrameBuffer(),o}createAndWaitForFence(){let e=this.createFence(this.gl);return this.pollFence(e)}createFence(e){let t,n;if(S().getBool("WEBGL_FENCE_API_ENABLED")){let o=e,s=o.fenceSync(o.SYNC_GPU_COMMANDS_COMPLETE,0);e.flush(),n=()=>{let i=o.clientWaitSync(s,0,0);return i===o.ALREADY_SIGNALED||i===o.CONDITION_SATISFIED},t=s}else S().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")>0?(t=this.beginQuery(),this.endQuery(),n=()=>this.isQueryAvailable(t,S().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))):n=()=>!0;return{query:t,isFencePassed:n}}downloadMatrixFromPackedTexture(e,t,n){return this.downloadMatrixDriver(e,()=>fC(this.gl,t,n))}createProgram(e){this.throwIfDisposed();let t=this.gl;this.vertexShader==null&&(this.vertexShader=Jy(t));let n=Ty(t);W(t,()=>t.attachShader(n,this.vertexShader)),W(t,()=>t.attachShader(n,e)),Ey(t,n);let o=Object.assign(n,{vao:this.createVertexArray()});return this.debug&&Nl(t,o),o}buildVao(e){this.setProgram(e),this.bindVertexArray(e.vao);let t=this.gl;W(t,()=>t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,this.indexBuffer)),iC(t,e,this.vertexBuffer)}deleteProgram(e){this.throwIfDisposed(),e===this.program&&(this.program=null),e!=null&&(W(this.gl,()=>this.gl.deleteProgram(e)),this.deleteVertexArray(e.vao))}setProgram(e){this.throwIfDisposed(),this.program=e,this.program!=null&&this.debug&&Nl(this.gl,this.program),W(this.gl,()=>this.gl.useProgram(e))}getUniformLocation(e,t,n=!0){return this.throwIfDisposed(),n?Dy(this.gl,e,t):Py(this.gl,e,t)}getAttributeLocation(e,t){return this.throwIfDisposed(),W(this.gl,()=>this.gl.getAttribLocation(e,t))}getUniformLocationNoThrow(e,t){return this.throwIfDisposed(),this.gl.getUniformLocation(e,t)}setInputMatrixTexture(e,t,n){this.throwIfDisposed(),this.throwIfNoProgram(),My(this.gl,e,t,n)}setOutputMatrixTexture(e,t,n){this.setOutputMatrixTextureDriver(e,n,t)}setOutputPackedMatrixTexture(e,t,n){this.throwIfDisposed();let[o,s]=or(t,n);this.setOutputMatrixTextureDriver(e,o,s)}setOutputMatrixWriteRegion(e,t,n,o){this.setOutputMatrixWriteRegionDriver(n,e,o,t)}setOutputPackedMatrixWriteRegion(e,t,n,o){throw new Error("setOutputPackedMatrixWriteRegion not implemented.")}debugValidate(){this.program!=null&&Nl(this.gl,this.program),Aa(this.gl)}executeProgram(){this.throwIfDisposed(),this.throwIfNoProgram();let e=this.gl;if(this.debug){let t=this.getVertexArray();console.assert(t===this.program.vao,"VAO changed between setProgram and executeProgram!"),this.debugValidate()}W(e,()=>e.drawElements(e.TRIANGLES,6,e.UNSIGNED_SHORT,0))}blockUntilAllProgramsCompleted(){this.throwIfDisposed(),W(this.gl,()=>this.gl.finish())}getQueryTimerExtension(){return this.disjointQueryTimerExtension==null&&(this.disjointQueryTimerExtension=Na(this.gl,S().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2?"EXT_disjoint_timer_query_webgl2":"EXT_disjoint_timer_query")),this.disjointQueryTimerExtension}getQueryTimerExtensionWebGL2(){return this.getQueryTimerExtension()}getQueryTimerExtensionWebGL1(){return this.getQueryTimerExtension()}beginQuery(){if(S().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2){let n=this.gl,o=this.getQueryTimerExtensionWebGL2(),s=n.createQuery();return n.beginQuery(o.TIME_ELAPSED_EXT,s),s}let e=this.getQueryTimerExtensionWebGL1(),t=e.createQueryEXT();return e.beginQueryEXT(e.TIME_ELAPSED_EXT,t),t}endQuery(){if(S().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2){let t=this.gl,n=this.getQueryTimerExtensionWebGL2();t.endQuery(n.TIME_ELAPSED_EXT);return}let e=this.getQueryTimerExtensionWebGL1();e.endQueryEXT(e.TIME_ELAPSED_EXT)}async waitForQueryAndGetTime(e){return await b.repeatedTry(()=>this.disposed||this.isQueryAvailable(e,S().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))),this.getQueryTime(e,S().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))}getQueryTime(e,t){if(t===0)return null;if(t===2){let n=this.gl;return n.getQueryParameter(e,n.QUERY_RESULT)/1e6}else{let n=this.getQueryTimerExtensionWebGL1();return n.getQueryObjectEXT(e,n.QUERY_RESULT_EXT)/1e6}}isQueryAvailable(e,t){if(t===0)return!0;if(t===2){let n=this.gl,o=this.getQueryTimerExtensionWebGL2(),s=n.getQueryParameter(e,n.QUERY_RESULT_AVAILABLE);return this.disjoint==null&&(this.disjoint=this.gl.getParameter(o.GPU_DISJOINT_EXT)),s&&!this.disjoint}else{let n=this.getQueryTimerExtensionWebGL1(),o=n.getQueryObjectEXT(e,n.QUERY_RESULT_AVAILABLE_EXT);return this.disjoint==null&&(this.disjoint=this.gl.getParameter(n.GPU_DISJOINT_EXT)),o&&!this.disjoint}}pollFence(e){return new Promise(t=>{this.addItemToPoll(()=>e.isFencePassed(),()=>t())})}pollItems(){let e=q$(this.itemsToPoll.map(t=>t.isDoneFn));for(let t=0;t<=e;++t){let{resolveFn:n}=this.itemsToPoll[t];n()}this.itemsToPoll=this.itemsToPoll.slice(e+1)}addItemToPoll(e,t){if(this.itemsToPoll.push({isDoneFn:e,resolveFn:t}),this.itemsToPoll.length>1)return;let n;"setTimeoutCustom"in S().platform&&(n=S().platform.setTimeoutCustom.bind(S().platform)),b.repeatedTry(()=>(this.pollItems(),this.itemsToPoll.length===0),()=>0,null,n)}bindTextureToFrameBuffer(e){this.throwIfDisposed(),Al(this.gl,e,this.framebuffer),this.debug&&Aa(this.gl)}unbindTextureToFrameBuffer(){this.outputTexture!=null?(Al(this.gl,this.outputTexture,this.framebuffer),this.debug&&Aa(this.gl)):Sh(this.gl,this.framebuffer)}downloadMatrixDriver(e,t){this.bindTextureToFrameBuffer(e);let n=t();return this.unbindTextureToFrameBuffer(),n}setOutputMatrixTextureDriver(e,t,n){this.throwIfDisposed();let o=this.gl;Al(o,e,this.framebuffer),this.debug&&Aa(o),this.outputTexture=e,W(o,()=>o.viewport(0,0,t,n)),W(o,()=>o.scissor(0,0,t,n))}setOutputMatrixWriteRegionDriver(e,t,n,o){this.throwIfDisposed(),W(this.gl,()=>this.gl.scissor(e,t,n,o))}throwIfDisposed(){if(this.disposed)throw new Error("Attempted to use disposed GPGPUContext.")}throwIfNoProgram(){if(this.program==null)throw new Error("No GPU program is currently set.")}};function q$(r){let e=0;for(;e<r.length&&r[e]();++e);return e-1}var rg={};Qt(rg,{addImpl:()=>Dh,bincountImpl:()=>xC,bincountReduceImpl:()=>bC,bitwiseAndImpl:()=>Ph,castImpl:()=>Fh,ceilImpl:()=>Mh,concatImpl:()=>Ma,equalImpl:()=>Oh,expImpl:()=>Bh,expm1Impl:()=>Lh,floorDivImpl:()=>Wh,floorImpl:()=>Uh,gatherNdImpl:()=>yC,gatherV2Impl:()=>CC,greaterEqualImpl:()=>Gh,greaterImpl:()=>Vh,lessEqualImpl:()=>Hh,lessImpl:()=>zh,linSpaceImpl:()=>wC,logImpl:()=>qh,maxImpl:()=>IC,maximumImpl:()=>Kh,minimumImpl:()=>jh,multiplyImpl:()=>La,negImpl:()=>vC,notEqualImpl:()=>Xh,prodImpl:()=>_C,raggedGatherImpl:()=>TC,raggedRangeImpl:()=>RC,raggedTensorToTensorImpl:()=>$C,rangeImpl:()=>Ua,rsqrtImpl:()=>Qh,scatterImpl:()=>FC,sigmoidImpl:()=>DC,simpleAbsImpl:()=>hC,sliceImpl:()=>us,sparseFillEmptyRowsImpl:()=>PC,sparseReshapeImpl:()=>MC,sparseSegmentReductionImpl:()=>OC,sqrtImpl:()=>BC,squaredDifferenceImpl:()=>Zh,staticRegexReplaceImpl:()=>Jh,stridedSliceImpl:()=>LC,stringNGramsImpl:()=>Wa,stringSplitImpl:()=>Va,stringToHashBucketFastImpl:()=>Ga,subImpl:()=>tg,tileImpl:()=>UC,topKImpl:()=>VC,transposeImpl:()=>SC,uniqueImpl:()=>Ha});function Ul(r,e){Array.isArray(r)||(r=[r]),r.forEach(t=>{t!=null&&b.assert(t.dtype!=="complex64",()=>`${e} does not support complex64 tensors in the CPU backend.`)})}function hC(r){let e=new Float32Array(r.length);for(let t=0;t<r.length;++t)e[t]=Math.abs(r[t]);return e}function xe(r){return(e,t,n,o,s)=>{let i=C.assertAndGetBroadcastShape(e,t),u=i.length,l=b.computeStrides(i),a=b.sizeFromShape(i),c=b.getTypedArrayFromDType(s,a),p=e.length,m=t.length,d=b.computeStrides(e),f=b.computeStrides(t),h=C.getBroadcastDims(e,i),g=C.getBroadcastDims(t,i);if(h.length+g.length===0)for(let x=0;x<c.length;++x)c[x]=r(n[x%n.length],o[x%o.length]);else for(let x=0;x<c.length;++x){let y=b.indexToLoc(x,u,l),w=y.slice(-p);h.forEach(A=>w[A]=0);let I=b.locToIndex(w,p,d),_=y.slice(-m);g.forEach(A=>_[A]=0);let $=b.locToIndex(_,m,f);c[x]=r(n[I],o[$])}return[c,i]}}function as(r){let{inputs:e,backend:t}=r,{real:n,imag:o}=e,s=t.data.get(n.dataId).values,i=t.data.get(o.dataId).values,u=t.makeTensorInfo(n.shape,"complex64"),l=t.data.get(u.dataId);return l.complexTensorInfos={real:t.makeTensorInfo(n.shape,"float32",s),imag:t.makeTensorInfo(o.shape,"float32",i)},u}function Wl(r,e,t="float32"){if(t==="complex64"){let o=Wl(r,e,"float32"),s=Wl(r,e,"float32");return as({inputs:{real:o,imag:s},backend:r})}let n=b.makeZerosTypedArray(b.sizeFromShape(e),t);return r.makeTensorInfo(e,t,n)}function $h(r){let{inputs:e,backend:t}=r,{x:n}=e;return t.incRef(n.dataId),{dataId:n.dataId,shape:n.shape,dtype:n.dtype}}function gC(r){let{inputs:e,backend:t}=r,{input:n}=e,o=t.data.get(n.dataId).complexTensorInfos.real,s=t.data.get(o.dataId).values;return t.makeTensorInfo(o.shape,o.dtype,s)}function Fh(r,e,t,n){if(n==="int32"){let o=Int32Array.from(r);return[e,"int32",o]}if(n==="bool"){let o=b.toTypedArray([0],t),[s,i]=xe((u,l)=>u!==l?1:0)(e,[],r,o,"bool");return[i,"bool",s]}throw new Error(`Error in Cast: failed to cast ${t} to ${n}`)}function Pa(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{dtype:s}=n;if(s==="complex64"){if(o.dtype==="complex64")return $h({inputs:{x:o},backend:t});let c=Wl(t,o.shape,o.dtype),p=Pa({inputs:{x:o},backend:t,attrs:{dtype:"float32"}}),m=as({inputs:{real:p,imag:c},backend:t});return t.disposeIntermediateTensorInfo(c),t.disposeIntermediateTensorInfo(p),m}if(o.dtype==="complex64"){let c=gC({inputs:{input:o},backend:t}),p=Pa({inputs:{x:c},backend:t,attrs:{dtype:s}});return t.disposeIntermediateTensorInfo(c),p}if(!b.hasEncodingLoss(o.dtype,s)){let c=$h({inputs:{x:o},backend:t});return{dataId:c.dataId,shape:c.shape,dtype:s}}let i=t.data.get(o.dataId).values,[u,l,a]=Fh(i,o.shape,o.dtype,s);return t.makeTensorInfo(u,l,a)}function be(r,e,t,n){return t==null?({inputs:o,backend:s})=>{let{a:i,b:u}=o,l=s;Ul([i,u],r);let a=l.data.get(i.dataId).values,c=l.data.get(u.dataId).values,p=i.dtype==="string"?C.fromUint8ToStringArray(a):a,m=i.dtype==="string"?C.fromUint8ToStringArray(c):c,d=n||i.dtype,[f,h]=e(i.shape,u.shape,p,m,d);return l.makeTensorInfo(h,d,f)}:({inputs:o,backend:s})=>{let{a:i,b:u}=o,l=s;if(i.dtype==="complex64"||u.dtype==="complex64"){let a=Pa({inputs:{x:i},backend:l,attrs:{dtype:"complex64"}}),c=l.data.get(a.dataId),p=c.complexTensorInfos.real,m=c.complexTensorInfos.imag,d=l.data.get(p.dataId).values,f=l.data.get(m.dataId).values,h=Pa({inputs:{x:u},backend:l,attrs:{dtype:"complex64"}}),g=l.data.get(h.dataId),x=g.complexTensorInfos.real,y=g.complexTensorInfos.imag,w=l.data.get(x.dataId).values,I=l.data.get(y.dataId).values,[_,$,A]=t(i.shape,u.shape,d,f,w,I),F=l.makeTensorInfo(A,"float32",_),O=l.makeTensorInfo(A,"float32",$),B=as({inputs:{real:F,imag:O},backend:l});return l.disposeIntermediateTensorInfo(a),l.disposeIntermediateTensorInfo(h),l.disposeIntermediateTensorInfo(F),l.disposeIntermediateTensorInfo(O),B}else{let a=l.data.get(i.dataId).values,c=l.data.get(u.dataId).values,p=n||i.dtype,[m,d]=e(i.shape,u.shape,a,c,p);return l.makeTensorInfo(d,p,m)}}}function is(r){return(e,t,n,o,s,i)=>{let u=C.assertAndGetBroadcastShape(e,t),l=b.sizeFromShape(u),a=u.length,c=b.computeStrides(u),p=b.getTypedArrayFromDType("float32",l),m=b.getTypedArrayFromDType("float32",l),d=C.getBroadcastDims(e,u),f=C.getBroadcastDims(t,u),h=C.mergeRealAndImagArrays(n,o),g=C.mergeRealAndImagArrays(s,i),x=e.length,y=b.computeStrides(e),w=t.length,I=b.computeStrides(t);if(d.length+f.length===0)for(let _=0;_<p.length;_++){let $=_%h.length,A=_%g.length,F=r(h[$*2],h[$*2+1],g[A*2],g[A*2+1]);p[_]=F.real,m[_]=F.imag}else for(let _=0;_<p.length;_++){let $=b.indexToLoc(_,a,c),A=$.slice(-x);d.forEach(K=>A[K]=0);let F=b.locToIndex(A,x,y),O=$.slice(-w);f.forEach(K=>O[K]=0);let B=b.locToIndex(O,w,I),H=r(h[F*2],h[F*2+1],g[B*2],g[B*2+1]);p[_]=H.real,m[_]=H.imag}return[p,m,u]}}var Dh=xe(((r,e)=>r+e)),K$=is(((r,e,t,n)=>({real:r+t,imag:e+n}))),R7=be("Add",Dh,K$);function xC(r,e,t,n,o){let s=b.sizeFromShape(n),i=b.makeZerosTypedArray(o,t);for(let u=0;u<r.length;u++){let l=r[u];if(l<0)throw new Error("Input x must be non-negative!");l>=o||(s>0?i[l]+=e[u]:i[l]+=1)}return i}function bC(r,e,t,n=!1){let o=r.shape[0],s=r.shape[1],i=fe([o,t],e.dtype);for(let u=0;u<o;u++)for(let l=0;l<s;l++){let a=r.get(u,l);if(a<0)throw new Error("Input x must be non-negative!");a>=t||(n?i.set(1,u,a):e.size>0?i.set(i.get(u,a)+e.get(u,l),u,a):i.set(i.get(u,a)+1,u,a))}return i}var Ph=xe(((r,e)=>r&e)),M7=be(co,Ph);function We(r){return(e,t,n)=>{let o=b.getArrayFromDType(t,e.length);for(let s=0;s<e.length;++s)o[s]=r(e[s],n);return o}}function Vl(r,e,t){let n=We(e);return dt(r,n,t)}function dt(r,e,t){return({inputs:n,attrs:o,backend:s})=>{let{x:i}=n;Ul(i,r);let u=s,l=u.data.get(i.dataId).values,a;if(i.dtype==="string"){if(!Array.isArray(l))throw new Error("String tensor's value was not an instance of Array");a=C.fromUint8ToStringArray(l)}else a=l;let c=t||i.dtype,p=e(a,c,o);return u.makeTensorInfo(i.shape,c,p)}}var Mh=We(r=>Math.ceil(r)),K7=dt(po,Mh);function Ma(r,e,t,n){let o=b.getArrayFromDType(t,b.sizeFromShape(e));if(n&&t!=="string"){let s=0;r.forEach(i=>{let u=b.sizeFromShape(i.shape);o.set(i.vals,s),s+=u})}else{let s=0;r.forEach(i=>{let u=t==="string"?C.fromUint8ToStringArray(i.vals):i.vals,l=0;for(let a=0;a<i.shape[0];++a){let c=a*e[1]+s;for(let p=0;p<i.shape[1];++p)o[c+p]=u[l++]}s+=i.shape[1]})}return o}var Oh=xe((r,e)=>r===e?1:0),eQ=be(ho,Oh,null,"bool");var Bh=We(r=>Math.exp(r)),sQ=dt("Exp",Bh,"float32");var Lh=We(r=>Math.expm1(r)),cQ=dt(xo,Lh);var Uh=We(r=>Math.floor(r)),hQ=dt(yo,Uh);var Wh=xe((r,e)=>Math.floor(r/e)),CQ=be($r,Wh,null,"int32");function yC(r,e,t,n,o,s,i,u,l){let a=fe([n,s],t);for(let c=0;c<n;c++){let p=[],m=0;for(let d=0;d<o;d++){let f=r[c*o+d];m+=f*i[d],p.push(f)}if(m<0||m>=l/s)throw new Error(`Invalid indices: ${p} does not index into ${u}`);for(let d=0;d<s;d++)a.values[c*s+d]=e.get(...e.indexToLoc(m*s+d))}return a}function CC(r,e,t){let n=fe(t,r.dtype);for(let o=0;o<n.size;++o){let i=n.indexToLoc(o).slice(),u=i[0],l=i[2],a=e.locToIndex([u,l]);i[2]=e.values[a];let c=r.locToIndex(i);0<=c&&c<r.values.length&&(n.values[o]=r.values[c])}return n}var Vh=xe((r,e)=>r>e?1:0),RQ=be(Fr,Vh,null,"bool");var Gh=xe((r,e)=>r>=e?1:0),DQ=be(Co,Gh,null,"bool");var zh=xe((r,e)=>r<e?1:0),LQ=be(wo,zh,null,"bool");var Hh=xe((r,e)=>r<=e?1:0),zQ=be(Dr,Hh,null,"bool");function wC(r,e,t){let n=(e-r)/(t-1),o=b.makeZerosTypedArray(t,"float32");o[0]=r;for(let s=1;s<o.length;s++)o[s]=o[s-1]+n;return o}var qh=We(r=>Math.log(r)),QQ=dt("Log",qh);function IC(r,e,t,n){let o=b.getTypedArrayFromDType(n,b.sizeFromShape(t));for(let s=0;s<o.length;++s){let i=s*e,u=r[i];for(let l=0;l<e;++l){let a=r[i+l];(Number.isNaN(a)||a>u)&&(u=a)}o[s]=u}return o}var Kh=xe(((r,e)=>Math.max(r,e))),oZ=be(Pr,Kh);var jh=xe(((r,e)=>Math.min(r,e))),lZ=be(Io,jh);var La=xe(((r,e)=>r*e)),j$=is(((r,e,t,n)=>({real:r*t-e*n,imag:r*n+e*t}))),fZ=be(Mr,La,j$);function vC(r,e,t){let n=b.createScalarValue(-1,t);return La([],e,n,r,t)}var Xh=xe(((r,e)=>r!==e?1:0)),IZ=be(vo,Xh,null,"bool");function SC(r,e,t,n,o){let s=e.length,i=b.sizeFromShape(e),u=b.computeStrides(e),l=b.computeStrides(o),a=b.getTypedArrayFromDType(t,b.sizeFromShape(o));for(let c=0;c<i;++c){let p=b.indexToLoc(c,s,u),m=new Array(p.length);for(let f=0;f<m.length;f++)m[f]=p[n[f]];let d=b.locToIndex(m,s,l);a[d]=r[c]}return a}function _C(r,e,t,n){let[o,s]=C.computeOutAndReduceShapes(r,n),i=tt(e,"int32"),u=b.makeZerosTypedArray(b.sizeFromShape(o),i),l=b.sizeFromShape(s);for(let a=0;a<u.length;++a){let c=a*l,p=1;for(let m=0;m<l;++m)p*=t[c+m];u[a]=p}return{outVals:u,outShape:o,outDtype:i}}function X$(r,e,t){r.forEach((n,o)=>{if(n<0||n>=t){let s=b.indexToLoc(o,e.length,b.computeStrides(e)).join(",");throw new Error(`indices[${s}] = ${n} is not in [0, ${t})`)}})}function Y$(r,e){for(let t=0;t<r.length;++t){let n=r[t],o=t===r.length-1?e:r[t+1].length;if(n.length===0)throw new Error("Ragged splits may not be empty");if(n[0]<0)throw new Error("Ragged splits must be non-negative");if(n[n.length-1]>o)throw new Error("Ragged splits must not point past values");for(let s=1;s<n.length;++s)if(n[s-1]>n[s])throw new Error("Ragged splits must be sorted in ascending order")}}function Q$(r,e,t,n){let o=[],s=0,i=e.length-1+t.length,u=new Array(i).fill(null).map(()=>[0]);Y$(t,n);let l=1;for(let a=0;a<e.length-1;++a){l*=e[a];let c=e[a+1];for(let p=1;p<l+1;++p)u[a].push(p*c)}for(let a=0;a<r.length;++a){let c=r[a],p=r[a]+1;for(let m=0;m<t.length;++m){let d=t[m],f=m+e.length-1;if(f>=0){let h=u[f],g=h[h.length-1]-d[c];for(let x=c;x<p;++x)u[f].push(d[x+1]+g)}c=d[c],p=d[p]}p!==c&&(o.push([c,p]),s+=p-c)}return{outSplits:u,valueSlices:o,numValues:s}}function Z$(r){let e=[];for(let t=0;t<r.length;++t){let n=r[t].length,o=b.getArrayFromDType("int32",n);e.push(o),r[t].forEach((s,i)=>o[i]=s)}return e}function kC(r,e){let t=r.slice(0,e);for(;t.length<e;)t.push(1);for(let n=e;n<r.length;n++)t[e-1]*=r[n];return t}function J$(r,e,t,n,o,s){let i=kC(e,2)[1],u=kC(s,2)[1],l=0;for(let a of t)for(let c=a[0];c<a[1];++c){for(let p=0;p<n;++p)o[l*u+p]=r[c*i+p];++l}}function eF(r,e,t,n,o){let s=e.slice();s[0]=o;let i=b.getArrayFromDType(t,b.sizeFromShape(s)),u=r.length,l=u===0?0:u/e[0];return J$(r,e,n,l,i,s),[i,s]}function TC(r,e,t,n,o,s,i,u){if(r.length===0)throw new Error("paramsNestedSplits must be non empty");if(e[0].length===0)throw new Error("Split tensors must not be scalars");let l=e[0][0]-1;if(X$(s,i,l),n.length===0)throw new Error("params.rank must be nonzero");let a=n[0],{outSplits:c,valueSlices:p,numValues:m}=Q$(s,i,r,a),d=Z$(c),f=eF(t,n,o,p,m);return[d,f[0],f[1]]}var EC=2147483647;function RC(r,e,t,n,o,s,i){if(e.length>1)throw new Error("starts must be a scalar or vector");if(o.length>1)throw new Error("limits must be a scalar or vector");if(i.length>1)throw new Error("deltas must be a scalar or vector");let u=e.length===0,l=o.length===0,a=i.length===0,c=[];u||c.push(e[0]),l||c.push(o[0]),a||c.push(i[0]);for(let g=1;g<c.length;++g)if(c[g]!==c[g-1])throw new Error("starts, limits, and deltas must have the same shape");let p=c.length===0?1:c[0],m=b.getArrayFromDType("int32",p+1);m[0]=0;for(let g=0;g<p;++g){let x=u?r[0]:r[g],y=l?n[0]:n[g],w=a?s[0]:s[g];if(w===0)throw new Error("Requires delta != 0");let I;if(w>0&&y<x||w<0&&y>x)I=0;else if(I=Math.ceil(Math.abs((y-x)/w)),I>EC)throw new Error(`Requires ((limit - start) / delta) <= ${EC}`);m[g+1]=m[g]+I}let d=m[p],f=b.getArrayFromDType(t,d),h=0;for(let g=0;g<p;++g){let x=m[g+1]-m[g],y=u?r[0]:r[g],w=a?s[0]:s[g];for(let I=0;I<x;++I)f[h++]=y,y+=w}return[m,f]}var Ut=C.RowPartitionType,Yh=class r{constructor(e,t,n,o,s,i,u,l,a,c){this.shape=e,this.shapeShape=t,this.values=n,this.valuesShape=o,this.valuesDType=s,this.defaultValue=i,this.defaultValueShape=u,this.rowPartitionValues=l,this.rowPartitionValuesShapes=a,this.rowPartitionTypes=C.getRowPartitionTypesHelper(c),this.raggedRank=C.getRaggedRank(this.rowPartitionTypes)}getRowPartitionTypeByDimension(e){return this.rowPartitionTypes[0]===Ut.FIRST_DIM_SIZE?this.rowPartitionTypes[e+1]:this.rowPartitionTypes[e]}getRowPartitionTensor(e){return this.rowPartitionTypes[0]===Ut.FIRST_DIM_SIZE?this.rowPartitionValues[e+1]:this.rowPartitionValues[e]}getMaxWidth(e){let t=this.getRowPartitionTensor(e-1);switch(this.getRowPartitionTypeByDimension(e-1)){case Ut.VALUE_ROWIDS:return r.getMaxWidthValueRowID(t);case Ut.ROW_SPLITS:return r.getMaxWidthRowSplit(t);default:throw new Error(`Cannot handle partition type ${Ut[this.getRowPartitionTypeByDimension(e-1)]}`)}}static getMaxWidthRowSplit(e){let t=e.length;if(t===0||t===1)return 0;let n=0;for(let o=0;o<t-1;++o){let s=e[o+1]-e[o];s>n&&(n=s)}return n}static getMaxWidthValueRowID(e){let t=e.length;if(t===0)return 0;let n=0,o=e[0],s=0;for(let i=1;i<t;++i){let u=e[i];u!==o&&(o=u,s=Math.max(i-n,s),n=i)}return Math.max(t-n,s)}tensorShapeFromTensor(e,t,n=!0){if(t.length===0){if(e[0]===-1)return[];throw new Error("The only valid scalar shape tensor is the fully unknown shape specified as -1.")}return AC(e,n)}calculateOutputSize(e){let t=this.valuesShape,n=this.defaultValueShape;C.validateDefaultValueShape(n,t);let o=this.tensorShapeFromTensor(this.shape,this.shapeShape),i=C.combineRaggedTensorToTensorShapes(this.raggedRank,o,t);i[0]<0&&(i[0]=e);for(let u=1;u<=this.raggedRank;++u)i[u]<0&&(i[u]=this.getMaxWidth(u));return i}calculateFirstParentOutputIndex(e,t,n){let o=Math.min(e,n),s=[],i=0;for(let u=0;u<o;++u,i+=t)s.push(i);for(let u=o;u<e;++u)s.push(-1);return b.assert(s.length===e,()=>"Final length of result must be equal to firstDimension."),s}calculateOutputIndexRowSplit(e,t,n,o){let s=e.length,i=[];for(let u=0;u<s-1;++u){let l=e[u+1]-e[u],a=Math.min(o,l),c=t[u];c===-1&&(a=0);for(let p=0;p<a;++p)i.push(c),c+=n;for(let p=0;p<l-a;++p)i.push(-1)}if(s>0&&i.length!==e[s-1])throw new Error("Invalid row split size.");return i}calculateOutputIndexValueRowID(e,t,n,o){let s=e.length,i=[];if(s===0)return[];let u=0,l=e[0];if(l>=t.length)throw new Error(`Got currentValueRowId=${l}, which is not less than ${t.length}`);let a=t[l];i.push(a);for(let c=1;c<s;++c){let p=e[c];if(p===l)a>=0&&(++u,u<o?a+=n:a=-1);else{if(u=0,l=p,p>=t.length)throw new Error(`Got nextValueRowId=${p} which is not less than ${t.length}`);a=t[p]}i.push(a)}if(i.length!==e.length)throw new Error("Invalid row ids.");return i}calculateOutputIndex(e,t,n,o){let s=this.getRowPartitionTensor(e),i=this.getRowPartitionTypeByDimension(e);switch(i){case Ut.VALUE_ROWIDS:return this.calculateOutputIndexValueRowID(s,t,n,o);case Ut.ROW_SPLITS:if(s.length-1>t.length)throw new Error(`Row partition size is greater than output size: ${s.length-1} > ${t.length}`);return this.calculateOutputIndexRowSplit(s,t,n,o);default:throw new Error(`Unsupported partition type: ${Ut[i]}`)}}getFirstDimensionSize(){let e=this.rowPartitionValues[0];if(this.rowPartitionTypes.length===0)throw new Error("No row_partition_types given.");let t=this.rowPartitionTypes[0];switch(t){case Ut.FIRST_DIM_SIZE:return e[0];case Ut.VALUE_ROWIDS:throw new Error("Cannot handle VALUE_ROWIDS in first dimension.");case Ut.ROW_SPLITS:return this.rowPartitionValuesShapes[0][0]-1;default:throw new Error(`Cannot handle type ${Ut[t]}`)}}compute(){if(this.rowPartitionValues[0].length<=0)throw new Error("Invalid first partition input. Tensor requires at least one element.");let t=this.getFirstDimensionSize(),n=this.calculateOutputSize(t),o=new Array(this.raggedRank+1);o[o.length-1]=1;for(let l=o.length-2;l>=0;--l)o[l]=o[l+1]*n[l+1];let s=AC(n,!1),i=b.getArrayFromDType(this.valuesDType,b.sizeFromShape(s));if(o[0]*n[0]>0){let l=this.calculateFirstParentOutputIndex(t,o[0],n[0]);for(let a=1;a<=this.raggedRank;++a)l=this.calculateOutputIndex(a-1,l,o[a],n[a]);this.setOutput(this.raggedRank,l,i,s)}return[s,i]}setOutput(e,t,n,o){if(n.length===0)return;let s=this.values,i=n,u=o.slice();u=u.slice(e+1);let l=b.sizeFromShape(u),a=t.length,c=this.defaultValue;if(c.length!==l&&c.length!==1){let f=this.defaultValueShape;me(()=>{let h=_e(c,f);c=Dn(h,u).dataSync()})}let p=0,m=0,d=0;for(let f=0;f<=a;++f){let h=f<a?t[f]:-1;if(h===d){++d;continue}if(m<d){let g=s.subarray(p*l),x=i.subarray(m*l),y=(d-m)*l;NC(x,g,y)}if(f>=a){let g=n.length;h=Math.floor(g/l)}if(h>d)if(this.defaultValue.length===1)i.subarray(d*l,h*l).fill(this.defaultValue[0]),d=h;else for(;h>d;){let g=i.slice(d*l);NC(g,c,l),++d}h<0?(p=f+1,m=d):(p=f,m=d,d=m+1)}}};function NC(r,e,t){for(let n=0;n<t;n++)r[n]=e[n]}function AC(r,e){let t=[];for(let n of r){if(n<0){if(!e)throw new Error(`Dimension ${n} must be >= 0`);if(n<-1)throw new Error(`Dimension ${n} must be >= -1`);n=-1}t.push(n)}return t}function $C(r,e,t,n,o,s,i,u,l,a){return new Yh(r,e,t,n,o,s,i,u,l,a).compute()}function Ua(r,e,t,n){let o=r===e,s=r<e&&t<0,i=e<r&&t>1;if(o||s||i)return b.makeZerosTypedArray(0,n);let u=Math.abs(Math.ceil((e-r)/t)),l=b.makeZerosTypedArray(u,n);e<r&&t===1&&(t=-1),l[0]=r;for(let a=1;a<l.length;a++)l[a]=l[a-1]+t;return l}var Qh=We(r=>1/Math.sqrt(r)),LZ=dt(No,Qh);function FC(r,e,t,n,o,s,i,u,l,a){let c=[n/o,o],p=r.values,m=e.values;if(n===0)return fe(t,e.dtype);let d=l instanceof Jt?l:fe(c,e.dtype);typeof l=="string"||typeof l=="number"?d.values.fill(l):typeof l=="boolean"&&d.values.fill(+l);for(let f=0;f<s;f++){let h=[],g=0;for(let x=0;x<i;x++){let y=p[f*i+x];h.push(y),g+=y*u[x]}if(g<0||g>=n/o)throw new Error(`Invalid indices: ${h} does not index into ${t}`);for(let x=0;x<o;x++)a?d.values[g*o+x]+=m[f*o+x]:d.values[g*o+x]=e.rank===0?m[0]:m[f*o+x]}return d}var DC=We(r=>1/(1+Math.exp(-r))),qZ=Vl(Or,r=>1/(1+Math.exp(-r)));function us(r,e,t,n,o){let s=Oe.isSliceContinous(n,e,t),i=b.sizeFromShape(t),u=b.computeStrides(n);if(s){let p=Oe.computeFlatOffset(e,u);return o==="string"?r.slice(p,p+i):r.subarray(p,p+i)}let l=o==="string"?C.fromUint8ToStringArray(r):r,a=fe(n,o,l),c=fe(t,o);for(let p=0;p<c.size;++p){let m=c.indexToLoc(p),d=m.map((f,h)=>f+e[h]);c.set(a.get(...d),...m)}return o==="string"?C.fromStringArrayToUint8(c.values):c.values}function PC(r,e,t,n,o,s,i){let u=e[0],l=s[0],a=new Array(l),c=new Array(u),p=e[1];if(l===0){if(u!==0)throw new Error(C.getSparseFillEmptyRowsIndicesDenseShapeMismatch(u));let g=b.getArrayFromDType(t,0),x=b.getArrayFromDType(o,0);return[g,[0,p],x,a,c]}let m=!0,d=0,f=new Array(l).fill(0);for(let g=0;g<u;++g){let x=r[g*p];if(x<0)throw new Error(C.getSparseFillEmptyRowsNegativeIndexErrorMessage(g,x));if(x>=l)throw new Error(C.getSparseFillEmptyRowsOutOfRangeIndexErrorMessage(g,x,l));++f[x],m=m&&x>=d,d=x}let h=!0;for(let g=0;g<l;++g){let x=f[g]===0;a[g]=x,h=h&&!x,f[g]=Math.max(f[g],1),g>0&&(f[g]+=f[g-1])}if(h&&m){let g=r,x=n;for(let y=0;y<u;++y)c[y]=y;return[g,[u,p],x,a,c]}else{let g=f[l-1],x=b.getArrayFromDType(t,g*p),y=b.getArrayFromDType(o,g),w=new Array(l).fill(0);for(let I=0;I<u;++I){let _=r[I*p],$=w[_],A=(_===0?0:f[_-1])+$;w[_]++;for(let F=0;F<p;++F)x[A*p+F]=r[I*p+F];y[A]=n[I],c[I]=A}for(let I=0;I<l;++I)if(w[I]===0){let $=I===0?0:f[I-1];x[$*p+0]=I;for(let A=1;A<p;++A)x[$*p+A]=0;y[$]=i}return[x,[g,p],y,a,c]}}function MC(r,e,t,n,o){let s=b.sizeFromShape(n),i=e[0],u=o.length,l=[],a=1,c=-1;for(let g=0;g<u;++g){let x=o[g];if(x===-1){if(c!==-1)throw new Error(C.getSparseReshapeMultipleNegativeOneOutputDimErrorMessage(c,g));c=g,l.push(1)}else{if(x<0)throw new Error(C.getSparseReshapeNegativeOutputDimErrorMessage(g,x));a*=x,l.push(x)}}if(c!==-1){if(a<=0)throw new Error(C.getSparseReshapeEmptyTensorZeroOutputDimErrorMessage());let g=Math.trunc(s/a);if(a*g!==s)throw new Error(C.getSparseReshapeInputOutputMultipleErrorMessage(n,l));l[c]=g}if(b.sizeFromShape(l)!==s)throw new Error(C.getSparseReshapeInputOutputMismatchErrorMessage(n,l));let m=n.length,d=[];if(m>0){d[m-1]=1;for(let g=m-2;g>=0;--g)d[g]=d[g+1]*n[g+1]}let f=[];if(u>0){f[u-1]=1;for(let g=u-2;g>=0;--g)f[g]=f[g+1]*l[g+1]}let h=b.getArrayFromDType(t,i*u);for(let g=0;g<i;++g){let x=0;for(let y=0;y<m;++y)x+=r[g*m+y]*d[y];for(let y=0;y<u;++y)h[g*u+y]=Math.trunc(x/f[y]),x%=f[y]}return[h,[i,u],l]}function OC(r,e,t,n,o,s=!1,i=0){let u=n.length,l=[e[0],r.length/e[0]],a=l[1],p=u>0?o[u-1]+1:0;if(p<0)throw new Error(C.getSparseSegmentReductionNegativeSegmentIdsErrorMessage());let m=e.slice();m[0]=p;let d=m.reduce((w,I)=>w*I,1),f=b.getArrayFromDType(t,d);if(u===0)return p>0&&f.fill(i),[f,m];if(p<=0)throw new Error(C.getSparseSegmentReductionNegativeSegmentIdsErrorMessage());let h=0,g=1,x=0,y=o[h];for(;;){let w=0;if(g<u){if(w=o[g],y===w){++g;continue}if(y>=w)throw new Error(C.getSparseSegmentReductionNonIncreasingSegmentIdsErrorMessage())}if(y<0||y>=p)throw new Error(C.getSparseSegmentReductionSegmentIdOutOfRangeErrorMessage(y,p));y>x&&f.fill(i,x*a,y*a);for(let I=h;I<g;++I){let _=n[I];if(_<0||_>=l[0])throw new Error(C.getSparseSegmentReductionIndicesOutOfRangeErrorMessage(I,n[I],l[0]));for(let $=0;$<a;$++)f[y*a+$]+=r[_*a+$]}if(s)for(let I=0;I<a;I++)f[y*a+I]/=g-h;if(h=g,++g,x=y+1,y=w,g>u)break}return x<p&&f.fill(i,x*a,p*a),[f,m]}var BC=We(r=>Math.sqrt(r)),s9=Vl(Br,r=>Math.sqrt(r));var Zh=xe(((r,e)=>{let t=r-e;return t*t})),c9=be(Fo,Zh);var Jh=We((r,e)=>{let{pattern:t,replaceGlobal:n,rewrite:o}=e;return r.replace(new RegExp(t,n?"g":""),o)}),h9=dt(Ou,Jh);function LC(r,e,t,n){let o=fe(r,e.dtype);for(let s=0;s<o.size;s++){let i=o.indexToLoc(s),u=new Array(i.length);for(let l=0;l<u.length;l++)u[l]=i[l]*t[l]+n[l];o.set(e.get(...u),...i)}return o}var eg=class{constructor(e,t,n,o,s,i){this.separator=b.encodeString(e),this.nGramWidths=t,this.leftPad=b.encodeString(n),this.rightPad=b.encodeString(o),this.padWidth=s,this.preserveShort=i}getPadWidth(e){return Math.min(this.padWidth<0?e-1:this.padWidth,e-1)}getNumNGrams(e,t){let n=this.getPadWidth(t);return Math.max(0,e+2*n-t+1)}createNGrams(e,t,n,o,s,i){for(let u=0;u<s;++u){let l=this.getPadWidth(i),a=Math.max(0,l-u),c=Math.max(0,l-(s-(u+1))),p=i-(a+c),m=t+(a>0?0:u-l),d=0;d+=a*this.leftPad.length;for(let y=0;y<p;++y)d+=e[m+y].length;d+=c*this.rightPad.length;let f=a+c+p-1;d+=f*this.separator.length,n[o+u]=new Uint8Array(d);let h=n[o+u],g=0,x=y=>y.forEach(w=>h[g++]=w);for(let y=0;y<a;++y)x(this.leftPad),x(this.separator);for(let y=0;y<p-1;++y)x(e[m+y]),x(this.separator);if(p>0){x(e[m+p-1]);for(let y=0;y<c;++y)x(this.separator),x(this.rightPad)}else{for(let y=0;y<c-1;++y)x(this.rightPad),x(this.separator);x(this.rightPad)}}}compute(e,t){let n=e.length,o=t.length;if(o>0){let l=t[0];if(l!==0)throw new Error(`First split value must be 0, got ${l}`);for(let a=1;a<o;++a){let c=t[a]>=l;if(c=c&&t[a]<=n,!c)throw new Error(`Invalid split value ${t[a]}, must be in [${l}, ${n}]`);l=t[a]}if(l!==n)throw new Error(`Last split value must be data size. Expected ${n}, got ${l}`)}let s=o-1,i=b.getArrayFromDType("int32",o);if(n===0||o===0){let l=new Array(n);for(let a=0;a<=s;++a)i[a]=0;return[l,i]}i[0]=0;for(let l=1;l<=s;++l){let a=t[l]-t[l-1],c=0;this.nGramWidths.forEach(p=>{c+=this.getNumNGrams(a,p)}),this.preserveShort&&a>0&&c===0&&(c=1),i[l]=i[l-1]+c}let u=new Array(i[s]);for(let l=0;l<s;++l){let a=t[l],c=i[l];if(this.nGramWidths.forEach(p=>{let m=t[l+1]-t[l],d=this.getNumNGrams(m,p);this.createNGrams(e,a,u,c,d,p),c+=d}),this.preserveShort&&c===i[l]){let p=t[l+1]-t[l];if(p===0)continue;let m=p+2*this.padWidth;this.createNGrams(e,a,u,c,1,m)}}return[u,i]}};function Wa(r,e,t,n,o,s,i,u){return new eg(t,n,o,s,i,u).compute(r,e)}function tF(r,e,t,n){if(!r.length)return;if(e.length===0){for(let s=0;s<r.length;++s)n.push(r.subarray(s,s+1));return}if(e.length===1){let s=e[0],i=r.indexOf(s);for(;i!==-1;){let u=r.subarray(0,i);(!t||u.length!==0)&&n.push(u),r=r.subarray(i+1),i=r.indexOf(s)}(!t||r.length!==0)&&n.push(r);return}let o=0;for(let s=0;s<r.length+1;s++)if(s===r.length||e.indexOf(r[s])!==-1){let i=r.subarray(o,s);(!t||i.length!==0)&&n.push(i),o=s+1}}function Va(r,e,t){let n=r.length,o=[],s=0,i=0,u=new Array(n);for(let m=0;m<n;++m){let d=o.length;tF(r[m],e,t,o);let f=o.length-d;u[m]=f,s+=f,i=Math.max(i,f)}let l=b.getArrayFromDType("int32",s*2),a=new Array(s),c=[n,i],p=0;for(let m=0;m<n;++m)for(let d=0;d<u[m];++d)l[p*2]=m,l[p*2+1]=d,a[p]=o[p],++p;return[l,a,c]}function Ga(r,e){let t=b.getArrayFromDType("int32",r.length);for(let n=0;n<r.length;++n)t[n]=b.fingerPrint64(r[n]).modulo(e).getLowBitsUnsigned();return t}var tg=xe(((r,e)=>r-e)),rF=is(((r,e,t,n)=>({real:r-t,imag:e-n}))),E9=be("Sub",tg,rF);function UC(r,e){let t=new Array(r.rank);for(let o=0;o<t.length;o++)t[o]=r.shape[o]*e[o];let n=fe(t,r.dtype);for(let o=0;o<n.values.length;++o){let s=n.indexToLoc(o),i=new Array(r.rank);for(let l=0;l<i.length;l++)i[l]=s[l]%r.shape[l];let u=r.locToIndex(i);n.values[o]=r.values[u]}return n}var za=(r,e)=>{let t=e.value-r.value;return t===0?r.index-e.index:t};function WC(r,e,t=0,n=r.length-1){for(;n>t;){if(n-t>600){let u=n-t+1,l=e-t+1,a=Math.log(u),c=.5*Math.exp(2*a/3),p=.5*Math.sqrt(a*c*(u-c)/u)*Math.sign(l-u/2),m=Math.max(t,Math.floor(e-l*c/u+p)),d=Math.min(n,Math.floor(e+(u-l)*c/u+p));WC(r,e,m,d)}let o=r[e],s=t,i=n;for(b.swap(r,t,e),za(r[n],o)>0&&b.swap(r,t,n);s<i;){for(b.swap(r,s,i),s++,i--;za(r[s],o)<0;)s=s+1;for(;za(r[i],o)>0;)i=i-1}za(r[t],o)===0?b.swap(r,t,i):(i=i+1,b.swap(r,i,n)),i<=e&&(t=i+1),e<=i&&(n=i-1)}}function VC(r,e,t,n,o){let s=e[e.length-1],[i,u]=[r.length/s,s],l=b.getTypedArrayFromDType(t,i*n),a=b.getTypedArrayFromDType("int32",i*n);for(let p=0;p<i;p++){let m=p*u,d=r.subarray(m,m+u),f=new Array(d.length);d.forEach((y,w)=>f[w]={value:y,index:w}),n<f.length&&(WC(f,n),f=f.slice(0,n)),o&&f.sort(za);let h=p*n,g=l.subarray(h,h+n),x=a.subarray(h,h+n);for(let y=0;y<n;y++)g[y]=f[y].value,x[y]=f[y].index}let c=e.slice();return c[c.length-1]=n,[fe(c,t,l),fe(c,"int32",a)]}function Ha(r,e,t,n){let o=b.parseAxisParam(e,t)[0],s=[1,t[0],1];for(let f=0;f<o;f++)s[0]*=t[f];s[1]=t[o];for(let f=o+1;f<t.length;f++)s[2]*=t[f];let i=new Map,u=new Int32Array(t[o]),l=new Jt(s,n,r),a=[],c=s[0]===1&&s[2]===1;for(let f=0;f<t[o];f++){let h;if(c)h=r[f].toString();else{let x=[];for(let y=0;y<s[0];y++)for(let w=0;w<s[2];w++)x.push(l.get(y,f,w));h=x.join(",")}let g=i.get(h);if(g!=null)u[f]=g;else{let x=i.size;i.set(h,x),u[f]=x,a.push(f)}}let p=s.slice();p[1]=i.size;let m=new Jt(p,n);a.forEach((f,h)=>{for(let g=0;g<s[0];g++)for(let x=0;x<s[2];x++)m.set(l.get(g,f,x),g,h,x)});let d=t.slice();return d[o]=p[1],{outputValues:m.values,outputShape:d,indices:u}}var{addImpl:GC,bincountImpl:Gl,bincountReduceImpl:zC,bitwiseAndImpl:HC,castImpl:qC,ceilImpl:KC,concatImpl:jC,equalImpl:XC,expImpl:YC,expm1Impl:QC,floorImpl:ZC,gatherNdImpl:JC,gatherV2Impl:ew,greaterImpl:tw,greaterEqualImpl:rw,lessImpl:nw,lessEqualImpl:ow,linSpaceImpl:sw,logImpl:aw,maxImpl:iw,maximumImpl:uw,minimumImpl:lw,multiplyImpl:cw,negImpl:pw,notEqualImpl:mw,prodImpl:dw,raggedGatherImpl:fw,raggedRangeImpl:hw,raggedTensorToTensorImpl:gw,rangeImpl:xw,rsqrtImpl:bw,scatterImpl:yw,sigmoidImpl:Cw,simpleAbsImpl:zl,sliceImpl:ww,sparseFillEmptyRowsImpl:Iw,sparseReshapeImpl:vw,sparseSegmentReductionImpl:Hl,sqrtImpl:Sw,staticRegexReplaceImpl:_w,stridedSliceImpl:kw,stringNGramsImpl:Tw,stringSplitImpl:Ew,stringToHashBucketFastImpl:Rw,subImpl:Nw,tileImpl:Aw,topKImpl:$w,transposeImpl:Un,uniqueImpl:Fw}=rg;function ng(r,e){return["x","y","z","w","u","v"].slice(0,e).map(t=>`${r}.${t}`)}function Re(r,e){return e===1?[r]:ng(r,e)}function Dw(r,e){if(r===1)return"rc";let t="";for(let n=0;n<r;n++)t+=e[n],n<r-1&&(t+=",");return t}var ql=class{constructor(e){if(this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.outputShape=e,this.rank=e.length,this.enableShapeUniforms=pe(this.outputShape.length),this.rank===0)this.userCode=`
        void main() {
          setOutput(vec4(getA(), 0., 0., 0.));
        }
      `;else{let t=Re("rc",this.rank),n=J(this.rank),o=this.getOutOfBoundsCondition(t),s=this.getSetup(t),i=this.getOutput(t);this.userCode=`
        void main() {
          ${n} rc = getOutputCoords();

          if(${o}) {
            setOutput(vec4(0));
          } else {
            ${s}

            setOutput(vec4(${i}));
          }
        }
      `}}getSourceCoordsArr(e){let t=[];for(let n=0;n<=1;n++)for(let o=0;o<=1;o++){let s=`${n===0?"r":"rp1"}, ${o===0?"c":"cp1"}`;for(let i=2;i<this.rank;i++)s=`${e[e.length-1-i]},`+s;t.push(s)}return t}getOutOfBoundsCondition(e){if(this.rank===1)return`rc > ${this.enableShapeUniforms?"outShape":this.outputShape[0]}`;let t="";for(let n=this.rank-2;n<this.rank;n++)t+=`${e[n]} >= ${this.enableShapeUniforms?`outShape[${n}]`:this.outputShape[n]}`,n<this.rank-1&&(t+="||");return t}getSetup(e){if(this.rank===1)return"";let t=e.slice(-2),n=this.enableShapeUniforms?`outShape[${this.rank} - 1]`:this.outputShape[this.rank-1],o=this.enableShapeUniforms?`outShape[${this.rank} - 2]`:this.outputShape[this.rank-2];return`
      int r = ${t[0]};
      int c = ${t[1]};
      int rp1 = r + 1;
      int cp1 = c + 1;

      bool cEdge = cp1 >= ${n};
      bool rEdge = rp1 >= ${o};
    `}getOutput(e){let t=this.getSourceCoordsArr(e);return this.rank===1?`getA(rc), (rc + 1 >= ${this.enableShapeUniforms?"outShape":this.outputShape[0]} ? 0. : getA(rc + 1)), 0, 0`:`getA(${t[0]}),
            cEdge ? 0. : getA(${t[1]}),
            rEdge ? 0. : getA(${t[2]}),
            rEdge || cEdge ? 0. : getA(${t[3]})`}};var ls=class{constructor(e,t){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"inputShape",type:"ivec3"}],this.outputShape=e,this.enableShapeUniforms=pe(this.outputShape.length);let n="";for(let o=0;o<4;o++){let s="thisRC = rc;";o%2===1&&(s+="thisRC.z += 1;"),o>1&&(s+="thisRC.y += 1;"),n+=`
        ${s}
        ${o>0?"if(thisRC.y < rows && thisRC.z < cols){":""}
          int flatIndex = getFlatIndex(thisRC);

          ivec3 inputRC = inputCoordsFromReshapedOutCoords(flatIndex);
          vec2 inputRCInnerDims = vec2(float(inputRC.y),float(inputRC.z));

          result[${o}] =
            getChannel(getA(inputRC.x, inputRC.y, inputRC.z), inputRCInnerDims);
        ${o>0?"}":""}
      `}this.userCode=`
      ${nF(t,this.enableShapeUniforms)}
      ${this.enableShapeUniforms?Jo():Zo(e)}

      void main() {
        ivec3 rc = getOutputCoords();

        vec4 result = vec4(0.);

        ivec3 thisRC;
        int rows = ${this.enableShapeUniforms?"outShape[1]":e[1]};
        int cols = ${this.enableShapeUniforms?"outShape[2]":e[2]};

        ${n}

        setOutput(result);
      }
    `}};function nF(r,e){return`
    ivec3 inputCoordsFromReshapedOutCoords(int index) {
      ${e?zy(["r","c","d"],"inputShape"):jt(["r","c","d"],r)}
      return ivec3(r, c, d);
    }
  `}var Kl=class{constructor(e){this.gpgpu=e,this.numUsedTextures=0,this.numFreeTextures=0,this._numBytesAllocated=0,this._numBytesFree=0,this.freeTextures={},this.usedTextures={},this.logEnabled=!1}acquireTexture(e,t,n){let o=Mw(t,n),s=Ow(e,o,n);s in this.freeTextures||(this.freeTextures[s]=[]),s in this.usedTextures||(this.usedTextures[s]=[]);let i=Pw(e,o,this.gpgpu.gl,this.gpgpu.textureConfig,n);if(this.freeTextures[s].length>0){this.numFreeTextures--,this.numUsedTextures++,this._numBytesFree-=i,this.log();let l=this.freeTextures[s].pop();return this.usedTextures[s].push(l),l}let u;return o===Ge.PACKED_2X2_FLOAT32?u=this.gpgpu.createPackedMatrixTexture(e[0],e[1]):o===Ge.PACKED_2X2_FLOAT16?u=this.gpgpu.createFloat16PackedMatrixTexture(e[0],e[1]):o===Ge.UNPACKED_FLOAT32?u=this.gpgpu.createFloat32MatrixTexture(e[0],e[1]):o===Ge.UNPACKED_FLOAT16?u=this.gpgpu.createFloat16MatrixTexture(e[0],e[1]):o===Ge.PACKED_4X1_UNSIGNED_BYTE&&(u=this.gpgpu.createUnsignedBytesMatrixTexture(e[0],e[1])),this.usedTextures[s].push(u),this.numUsedTextures++,this._numBytesAllocated+=i,this.log(),u}releaseTexture(e,t,n,o){if(this.freeTextures==null)return;let s=Mw(n,o),i=Ow(t,s,o);i in this.freeTextures||(this.freeTextures[i]=[]);let u=Pw(t,s,this.gpgpu.gl,this.gpgpu.textureConfig,o),l=S().getNumber("WEBGL_DELETE_TEXTURE_THRESHOLD");l!==-1&&this._numBytesAllocated>l?(this.gpgpu.deleteMatrixTexture(e.texture),this._numBytesAllocated-=u):(this.freeTextures[i].push(e),this.numFreeTextures++,this._numBytesFree+=u),this.numUsedTextures--;let a=this.usedTextures[i],c=a&&a.indexOf(e);if(c==null||c<0)throw new Error("Cannot release a texture that was never provided by this texture manager");a[c]=a[a.length-1],a.pop(),this.log()}log(){if(!this.logEnabled)return;let e=this.numFreeTextures+this.numUsedTextures;console.log("Free/Used",`${this.numFreeTextures} / ${this.numUsedTextures}`,`(${e})`);let t=this._numBytesFree/this._numBytesAllocated;console.log(`Bytes allocated: ${this._numBytesAllocated}`),console.log(`Bytes unused: ${this._numBytesFree} (${Math.round(100*t)}%)`)}get numBytesAllocated(){return this._numBytesAllocated}get numBytesFree(){return this._numBytesFree}getNumUsedTextures(){return this.numUsedTextures}getNumFreeTextures(){return this.numFreeTextures}dispose(){if(this.freeTextures!=null){for(let e in this.freeTextures)this.freeTextures[e].forEach(t=>{this.gpgpu.deleteMatrixTexture(t.texture)});for(let e in this.usedTextures)this.usedTextures[e].forEach(t=>{this.gpgpu.deleteMatrixTexture(t.texture)});this.freeTextures=null,this.usedTextures=null,this.numUsedTextures=0,this.numFreeTextures=0,this._numBytesAllocated=0,this._numBytesFree=0}}};function oF(r,e){let t=r;if(e===t.R32F)return 4;if(e===t.R16F)return 2;if(e===t.RGBA32F)return 16;if(e===r.RGBA)return 16;if(e===t.RGBA16F)return 8;if(e===t.RGBA8)return 4;throw new Error(`Unknown internal format ${e}`)}function Pw(r,e,t,n,o){let s=sF(e,n),i;if(o){let[l,a]=or(r[0],r[1]);i=l*a}else{let[l,a]=Mn(r[0],r[1]);i=l*a}let u=oF(t,s);return i*u}function sF(r,e){switch(r){case Ge.PACKED_2X2_FLOAT32:return Nh(e);case Ge.PACKED_2X2_FLOAT16:return Ah(e);case Ge.UNPACKED_FLOAT32:return Th(e);case Ge.UNPACKED_FLOAT16:return Eh(e);case Ge.PACKED_4X1_UNSIGNED_BYTE:return Rh(e);default:throw new Error(`Unknown physical texture type ${r}`)}}function aF(r){return S().getBool("WEBGL_RENDER_FLOAT32_ENABLED")?r?Ge.PACKED_2X2_FLOAT32:Ge.UNPACKED_FLOAT32:r?Ge.PACKED_2X2_FLOAT16:Ge.UNPACKED_FLOAT16}function Mw(r,e){if(r===Ke.UPLOAD)return Ge.PACKED_2X2_FLOAT32;if(r===Ke.RENDER||r==null)return aF(e);if(r===Ke.DOWNLOAD||r===Ke.PIXELS)return Ge.PACKED_4X1_UNSIGNED_BYTE;throw new Error(`Unknown logical texture type ${r}`)}function Ow(r,e,t){return`${r[0]}_${r[1]}_${e}_${t}`}var ze=class{constructor(e,t){this.variableNames=["A"],this.outputShape=e,this.enableShapeUniforms=pe(this.outputShape.length),this.userCode=`
      float unaryOperation(float x) {
        ${t}
      }

      void main() {
        float x = getAAtOutCoords();
        float y = unaryOperation(x);

        setOutput(y);
      }
    `}},Be="if (isnan(x)) return x;",Bw="return x;",og="return abs(x);";var Lw="return (x >= 0.0) ? x : (exp(x) - 1.0);",Uw=Be+`
  return (x < 0.0) ? 0.0 : x;
`,Ww=Be+`
  return (x < 0.0) ? 0.0 : min(6.0, x);
`,ar="return x;",Vw="return 1.0 / (1.0 + exp(-1.0 * x));";var zw="return x;",Hw=`
  vec4 result;

  result.r = (x.r >= 0.0) ? x.r : (exp(x.r) - 1.0);
  result.g = (x.g >= 0.0) ? x.g : (exp(x.g) - 1.0);
  result.b = (x.b >= 0.0) ? x.b : (exp(x.b) - 1.0);
  result.a = (x.a >= 0.0) ? x.a : (exp(x.a) - 1.0);

  return result;
`,qw=`
  vec4 result = x * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,Kw=`
  vec4 result = min(x, vec4(6.)) * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,jw="return 1.0 / (1.0 + exp(-1.0 * x));",ft=class{constructor(e,t){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e,this.enableShapeUniforms=pe(this.outputShape.length),this.userCode=`
      vec4 unaryOperation(vec4 x) {
        ${t}
      }

      void main() {
        vec4 x = getAAtOutCoords();
        vec4 y = unaryOperation(x);

        setOutput(y);
      }
    `}};var jl=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!1,this.outputShape=e,this.enableShapeUniforms=pe(this.outputShape.length);let t=e.length,n=Re("rc",t),o=J(t),s=Dw(t,n),i=n.slice(-2),u=t<=1?"rc":`vec2(${i.join(",")})`;this.userCode=`
      void main() {
        ${o} rc = getOutputCoords();
        vec4 packedInput = getA(${s});

        setOutput(getChannel(packedInput, ${u}));
      }
    `}};var uF=nr.whereImpl,lF=1e-7,cF=1e-4,Xl={};function pF(r){return r in Xl||(Xl[r]={}),Xl[r]}var mF=S().getNumber("CPU_HANDOFF_SIZE_THRESHOLD"),dF=600;function fF(){return S().global.screen==null?1024:S().global.screen.height*S().global.screen.width*window.devicePixelRatio*dF/1024/1024}var qa=class r extends pr{nextDataId(){return r.nextDataId++}constructor(e){if(super(),this.pendingRead=new WeakMap,this.pendingDisposal=new WeakSet,this.dataRefCount=new WeakMap,this.numBytesInGPU=0,this.uploadWaitMs=0,this.downloadWaitMs=0,this.lastGlFlushTime=0,this.warnedAboutMemory=!1,this.pendingDeletes=0,this.disposed=!1,!S().getBool("HAS_WEBGL"))throw new Error("WebGL is not supported on this device");let t;if(e!=null){if(e instanceof ss)t=e;else{let n=St(S().getNumber("WEBGL_VERSION"),e);t=new ss(n)}this.binaryCache={},this.gpgpuCreatedLocally=!1}else{let n=St(S().getNumber("WEBGL_VERSION"));t=new ss(n),this.binaryCache=pF(S().getNumber("WEBGL_VERSION")),this.gpgpuCreatedLocally=!0}this.gpgpu=t,this.canvas=this.gpgpu.gl.canvas,this.textureManager=new Kl(this.gpgpu),this.numMBBeforeWarning=fF(),this.texData=new rn(this,qt())}numDataIds(){return this.texData.numDataIds()-this.pendingDeletes}writeTexture(e,t,n,o,s,i){let u=this.makeTensorInfo(t,n),l=this.texData.get(u.dataId);l.isPacked=!1,l.texture={texture:e,texShape:[o,s]},l.texShape=[o,s];let a=$a(t),c=new Fa(a,!1,i),p=this.runWebGLProgram(c,[u],n,[[o,s]]);return p.shape=t,l.texture=null,this.disposeIntermediateTensorInfo(u),p.dataId}write(e,t,n){if((S().getBool("WEBGL_CHECK_NUMERICAL_PROBLEMS")||S().getBool("DEBUG"))&&this.checkNumericalProblems(e),n==="complex64"&&e!=null)throw new Error("Cannot write to a complex64 dtype. Please use tf.complex(real, imag).");let o={id:this.nextDataId()};return this.texData.set(o,{shape:t,dtype:n,values:e,usage:Ke.UPLOAD,refCount:1}),o}refCount(e){return this.texData.has(e)?this.texData.get(e).refCount:0}incRef(e){let t=this.texData.get(e);t.refCount++}decRef(e){if(this.texData.has(e)){let t=this.texData.get(e);t.refCount--}}move(e,t,n,o,s){if(S().getBool("DEBUG")&&this.checkNumericalProblems(t),o==="complex64")throw new Error("Cannot write to a complex64 dtype. Please use tf.complex(real, imag).");this.texData.set(e,{shape:n,dtype:o,values:t,usage:Ke.UPLOAD,refCount:s})}disposeIntermediateTensorInfo(e){this.disposeData(e.dataId)}readSync(e){let t=this.texData.get(e),{values:n,dtype:o,complexTensorInfos:s,slice:i,shape:u,isPacked:l}=t;if(i!=null){let m;l?m=new ft(u,ar):m=new ze(u,ar);let d=this.runWebGLProgram(m,[{dataId:e,shape:u,dtype:o}],o),f=this.readSync(d.dataId);return this.disposeIntermediateTensorInfo(d),f}if(n!=null)return this.convertAndCacheOnCPU(e);if(o==="string")return n;let a=this.activeTimers!=null,c;a&&(c=b.now());let p;if(o==="complex64"){let m=this.readSync(s.real.dataId),d=this.readSync(s.imag.dataId);p=C.mergeRealAndImagArrays(m,d)}else p=this.getValuesFromTexture(e);return a&&(this.downloadWaitMs+=b.now()-c),this.convertAndCacheOnCPU(e,p)}async read(e){if(this.pendingRead.has(e)){let f=this.pendingRead.get(e);return new Promise(h=>f.push(h))}let t=this.texData.get(e),{values:n,shape:o,slice:s,dtype:i,complexTensorInfos:u,isPacked:l}=t;if(s!=null){let f;l?f=new ft(o,ar):f=new ze(o,ar);let h=this.runWebGLProgram(f,[{dataId:e,shape:o,dtype:i}],i),g=this.read(h.dataId);return this.disposeIntermediateTensorInfo(h),g}if(n!=null)return this.convertAndCacheOnCPU(e);if(S().getBool("DEBUG")&&!S().getBool("WEBGL_DOWNLOAD_FLOAT_ENABLED")&&S().getNumber("WEBGL_VERSION")===2)throw new Error("tensor.data() with WEBGL_DOWNLOAD_FLOAT_ENABLED=false and WEBGL_VERSION=2 not yet supported.");let a=null,c;if(i!=="complex64"&&S().get("WEBGL_BUFFER_SUPPORTED")){c=this.decode(e);let f=this.texData.get(c.dataId);a=this.gpgpu.createBufferFromTexture(f.texture.texture,...Ea(o))}this.pendingRead.set(e,[]),i!=="complex64"&&await this.gpgpu.createAndWaitForFence();let p;if(i==="complex64"){let f=await Promise.all([this.read(u.real.dataId),this.read(u.imag.dataId)]),h=f[0],g=f[1];p=C.mergeRealAndImagArrays(h,g)}else if(a==null)p=this.getValuesFromTexture(e);else{let f=b.sizeFromShape(o);p=this.gpgpu.downloadFloat32MatrixFromBuffer(a,f)}if(c!=null&&this.disposeIntermediateTensorInfo(c),a!=null){let f=this.gpgpu.gl;W(f,()=>f.deleteBuffer(a))}let m=this.convertAndCacheOnCPU(e,p),d=this.pendingRead.get(e);return this.pendingRead.delete(e),d.forEach(f=>f(m)),this.pendingDisposal.has(e)&&(this.pendingDisposal.delete(e),this.disposeData(e)&&qt().removeDataId(e,this),this.pendingDeletes--),m}readToGPU(e,t={}){let n=this.texData.get(e),{values:o,shape:s,slice:i,dtype:u,isPacked:l,texture:a}=n;if(u==="complex64")throw new Error("Does not support reading texture for complex64 dtype.");if(i!=null){let d;l?d=new ft(s,ar):d=new ze(s,ar);let f=this.runWebGLProgram(d,[{dataId:e,shape:s,dtype:u}],u),h=this.readToGPU(f,t);return this.disposeIntermediateTensorInfo(f),h}if(a==null)throw o!=null?new Error("Data is not on GPU but on CPU."):new Error("There is no data on GPU or CPU.");let c=this.decode(e,t.customTexShape),p=qt().makeTensorFromTensorInfo(c),m=this.texData.get(c.dataId);return Object.assign({tensorRef:p},m.texture)}bufferSync(e){let t=this.readSync(e.dataId);if(e.dtype==="string")try{let n=t.map(o=>b.decodeString(o));return fe(e.shape,e.dtype,n)}catch{throw new Error("Failed to decode encoded string bytes into utf-8")}return fe(e.shape,e.dtype,t)}checkNumericalProblems(e){if(e!=null)for(let t=0;t<e.length;t++){let n=e[t];if(!Sy(n))throw S().getBool("WEBGL_RENDER_FLOAT32_CAPABLE")?Error(`The value ${n} cannot be represented with your current settings. Consider enabling float32 rendering: 'tf.env().set('WEBGL_RENDER_FLOAT32_ENABLED', true);'`):Error(`The value ${n} cannot be represented on this device.`)}}getValuesFromTexture(e){let{shape:t,dtype:n,isPacked:o}=this.texData.get(e),s=b.sizeFromShape(t);if(S().getBool("WEBGL_DOWNLOAD_FLOAT_ENABLED")){let m=this.decode(e),d=this.texData.get(m.dataId),f=this.gpgpu.downloadMatrixFromPackedTexture(d.texture.texture,...Ea(t)).subarray(0,s);return this.disposeIntermediateTensorInfo(m),f}let i=S().getBool("WEBGL_PACK")&&o===!0,u=i?$a(t):t,l=i?new Bl(u):new Ol(u),a=this.runWebGLProgram(l,[{shape:u,dtype:n,dataId:e}],"float32"),c=this.texData.get(a.dataId),p=this.gpgpu.downloadByteEncodedFloatMatrixFromOutputTexture(c.texture.texture,c.texShape[0],c.texShape[1]).subarray(0,s);return this.disposeIntermediateTensorInfo(a),p}timerAvailable(){return S().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0}time(e){let t=this.activeTimers,n=[],o=!1;this.programTimersStack==null?(this.programTimersStack=n,o=!0):this.activeTimers.push(n),this.activeTimers=n,e();let s=b.flatten(this.activeTimers.map(l=>l.query)).filter(l=>l!=null),i=b.flatten(this.activeTimers.map(l=>l.name)).filter(l=>l!=null);this.activeTimers=t,o&&(this.programTimersStack=null);let u={uploadWaitMs:this.uploadWaitMs,downloadWaitMs:this.downloadWaitMs,kernelMs:null,wallMs:null};return(async()=>{if(S().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0){let l=await Promise.all(s);u.kernelMs=b.sum(l),u.getExtraProfileInfo=()=>l.map((a,c)=>({name:i[c],ms:a})).map(a=>`${a.name}: ${a.ms}`).join(", ")}else u.kernelMs={error:"WebGL query timers are not supported in this environment."};return this.uploadWaitMs=0,this.downloadWaitMs=0,u})()}memory(){return{unreliable:!1,numBytesInGPU:this.numBytesInGPU,numBytesInGPUAllocated:this.textureManager.numBytesAllocated,numBytesInGPUFree:this.textureManager.numBytesFree}}startTimer(){return S().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?this.gpgpu.beginQuery():{startMs:b.now(),endMs:null}}endTimer(e){return S().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?(this.gpgpu.endQuery(),e):(e.endMs=b.now(),e)}async getQueryTime(e){if(S().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0)return this.gpgpu.waitForQueryAndGetTime(e);let t=e;return t.endMs-t.startMs}disposeData(e,t=!1){if(this.pendingDisposal.has(e))return!1;if(!this.texData.has(e))return!0;if(t?this.texData.get(e).refCount=0:this.texData.get(e).refCount--,!t&&this.texData.get(e).refCount>0)return!1;if(this.pendingRead.has(e))return this.pendingDisposal.add(e),this.pendingDeletes++,!1;this.releaseGPUData(e);let{complexTensorInfos:n}=this.texData.get(e);return n!=null&&(this.disposeData(n.real.dataId,t),this.disposeData(n.imag.dataId,t)),this.texData.delete(e),!0}releaseGPUData(e){let{texture:t,dtype:n,texShape:o,usage:s,isPacked:i,slice:u}=this.texData.get(e),l=u&&u.origDataId||e,a=this.dataRefCount.get(l);a>1?this.dataRefCount.set(l,a-1):(this.dataRefCount.delete(l),t!=null&&(this.numBytesInGPU-=this.computeBytes(o,n),this.textureManager.releaseTexture(t,o,s,i)));let c=this.texData.get(e);c.texture=null,c.texShape=null,c.isPacked=!1,c.slice=null}getTexture(e){return this.uploadToGPU(e),this.texData.get(e).texture.texture}getDataInfo(e){return this.texData.get(e)}shouldExecuteOnCPU(e,t=mF){return S().getBool("WEBGL_CPU_FORWARD")&&e.every(n=>this.texData.get(n.dataId).texture==null&&b.sizeFromShape(n.shape)<t)}getGPGPUContext(){return this.gpgpu}where(e){C.warn("tf.where() in webgl locks the UI thread. Call tf.whereAsync() instead");let t=e.dataSync();return uF(e.shape,t)}packedUnaryOp(e,t,n){let o=new ft(e.shape,t),s=this.compileAndRun(o,[e],n);return qt().makeTensorFromTensorInfo(s)}abs(e){if(this.shouldExecuteOnCPU([e])&&e.dtype!=="complex64"){let o=zl(this.texData.get(e.dataId).values);return this.makeOutput(e.shape,e.dtype,o)}if(S().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(e,og,e.dtype);let t=new ze(e.shape,og),n=this.compileAndRun(t,[e]);return qt().makeTensorFromTensorInfo(n)}makeTensorInfo(e,t,n){let o;if(t==="string"&&n!=null&&n.length>0&&b.isString(n[0])){let s=n.map(i=>b.encodeString(i));o=this.write(s,e,t)}else o=this.write(n,e,t);return this.texData.get(o).usage=null,{dataId:o,shape:e,dtype:t}}makeOutput(e,t,n){return qt().makeTensorFromTensorInfo(this.makeTensorInfo(e,t,n),this)}unpackTensor(e){let t=new jl(e.shape);return this.runWebGLProgram(t,[e],e.dtype)}packTensor(e){let t=new ql(e.shape);return this.runWebGLProgram(t,[e],e.dtype,null,!0)}packedReshape(e,t){let n=[Hr(e.shape),...qr(e.shape)],o={dtype:e.dtype,shape:n,dataId:e.dataId},s=[Hr(t),...qr(t)],i=new ls(s,n),u=!0,l=[n],a=this.runWebGLProgram(i,[o],e.dtype,l,u);return{dataId:a.dataId,shape:t,dtype:a.dtype}}decode(e,t){let n=this.texData.get(e),{isPacked:o,shape:s,dtype:i}=n;if(t!=null){let m=b.sizeFromShape(s),d=t[0]*t[1]*4;b.assert(m<=d,()=>"customTexShape is too small. Row * Column * 4 should be equal or larger than the size of the tensor data.")}let u=$a(s),l;o?l=new Ml(u):l=new Pl(u);let a=!0,c=[t??Ea(u)],p=this.runWebGLProgram(l,[{shape:u,dtype:i,dataId:e}],i,c,a,t);return{dtype:i,shape:s,dataId:p.dataId}}runWebGLProgram(e,t,n,o,s=!1,i){let u=this.makeTensorInfo(e.outputShape,n),l=this.texData.get(u.dataId);if(e.packedOutput&&(l.isPacked=!0),e.outPackingScheme===zr.DENSE){let x=i??Ea(e.outputShape);l.texShape=x.map(y=>y*2)}if(e.outTexUsage!=null&&(l.usage=e.outTexUsage),b.sizeFromShape(u.shape)===0)return l.values=b.getTypedArrayFromDType(u.dtype,0),u;let a=[],c=t.map(x=>{if(x.dtype==="complex64")throw new Error("GPGPUProgram does not support complex64 input. For complex64 dtypes, please separate the program into real and imaginary parts.");let y=this.texData.get(x.dataId);if(y.texture==null){if(!e.packedInputs&&b.sizeFromShape(x.shape)<=S().getNumber("WEBGL_SIZE_UPLOAD_UNIFORM"))return{shape:x.shape,texData:null,isUniform:!0,uniformValues:y.values};e.packedInputs&&(y.isPacked=!0,y.shape=x.shape)}if(this.uploadToGPU(x.dataId),!!y.isPacked!=!!e.packedInputs)x=y.isPacked?this.unpackTensor(x):this.packTensor(x),a.push(x),y=this.texData.get(x.dataId);else if(y.isPacked&&!On(y.shape,x.shape)){let w=x,I=x.shape;x.shape=y.shape,x=this.packedReshape(x,I),a.push(x),y=this.texData.get(x.dataId),w.shape=I}return{shape:x.shape,texData:y,isUniform:!1}});this.uploadToGPU(u.dataId);let p={shape:u.shape,texData:l,isUniform:!1},m=Zy(e,c,p),d=this.getAndSaveBinary(m,()=>Yy(this.gpgpu,e,c,p)),f=this.activeTimers!=null,h;f&&(h=this.startTimer()),S().get("ENGINE_COMPILE_ONLY")||Qy(this.gpgpu,d,c,p,o),a.forEach(x=>this.disposeIntermediateTensorInfo(x)),f&&(h=this.endTimer(h),this.activeTimers.push({name:e.constructor.name,query:this.getQueryTime(h)}));let g=S().getNumber("WEBGL_FLUSH_THRESHOLD");if(g>0){let x=b.now();x-this.lastGlFlushTime>g&&(this.gpgpu.gl.flush(),this.lastGlFlushTime=x)}if(!S().getBool("WEBGL_LAZILY_UNPACK")&&l.isPacked&&s===!1){let x=this.unpackTensor(u);return this.disposeIntermediateTensorInfo(u),x}return u}compileAndRun(e,t,n,o,s=!1){return n=n||t[0].dtype,this.runWebGLProgram(e,t,n,o,s)}getAndSaveBinary(e,t){return e in this.binaryCache||(this.binaryCache[e]=t()),this.binaryCache[e]}getTextureManager(){return this.textureManager}dispose(){this.disposed||(S().getBool("IS_TEST")||Object.keys(this.binaryCache).forEach(t=>{this.gpgpu.deleteProgram(this.binaryCache[t].webGLProgram),delete this.binaryCache[t]}),this.textureManager.dispose(),this.canvas!=null&&typeof HTMLCanvasElement<"u"&&this.canvas instanceof HTMLCanvasElement?this.canvas.remove():this.canvas=null,this.gpgpuCreatedLocally&&(this.gpgpu.program=null,this.gpgpu.dispose()),this.disposed=!0)}floatPrecision(){return this.floatPrecisionValue==null&&(this.floatPrecisionValue=me(()=>{if(!S().get("WEBGL_RENDER_FLOAT32_ENABLED")){let e=S().getBool("DEBUG");S().set("DEBUG",!1);let t=this.abs(rt(1e-8)).dataSync()[0];if(S().set("DEBUG",e),t>0)return 32}return 16})),this.floatPrecisionValue}epsilon(){return this.floatPrecision()===32?lF:cF}uploadToGPU(e){let t=this.texData.get(e),{shape:n,dtype:o,values:s,texture:i,usage:u,isPacked:l}=t;if(i!=null)return;let a=this.activeTimers!=null,c;a&&(c=b.now());let p=t.texShape;if(p==null&&(p=Oy(n,l),t.texShape=p),s!=null){let m=$a(n),d,f=p[1],h=p[0],g=s instanceof Uint8Array||s instanceof Uint8ClampedArray;(l||!g)&&([f,h]=or(p[0],p[1])),l?d=new Ll(m,g):d=new Fa(m,g);let x=g?[h,f]:p,y=this.makeTensorInfo(x,o),w=this.texData.get(y.dataId);g?w.usage=Ke.PIXELS:w.usage=Ke.UPLOAD,w.texShape=x,this.gpgpu.uploadDenseMatrixToTexture(this.getTexture(y.dataId),f,h,s);let I=[[h,f]],$=this.runWebGLProgram(d,[y],o,I,!0),A=this.texData.get($.dataId);t.texShape=A.texShape,t.isPacked=A.isPacked,t.usage=A.usage,S().get("ENGINE_COMPILE_ONLY")?this.disposeData($.dataId):(t.texture=A.texture,t.values=null,this.texData.delete($.dataId)),this.disposeIntermediateTensorInfo(y),a&&(this.uploadWaitMs+=b.now()-c)}else{let m=this.acquireTexture(p,u,o,l);t.texture=m}}convertAndCacheOnCPU(e,t){let n=this.texData.get(e),{dtype:o}=n;return t!=null&&(n.values=hF(t,o)),n.values}acquireTexture(e,t,n,o){if(this.numBytesInGPU+=this.computeBytes(e,n),!this.warnedAboutMemory&&this.numBytesInGPU>this.numMBBeforeWarning*1024*1024){let s=(this.numBytesInGPU/1024/1024).toFixed(2);this.warnedAboutMemory=!0,console.warn(`High memory usage in GPU: ${s} MB, most likely due to a memory leak`)}return this.textureManager.acquireTexture(e,t,o)}computeBytes(e,t){return e[0]*e[1]*b.bytesPerElement(t)}checkCompileCompletion(){for(let[,e]of Object.entries(this.binaryCache))this.checkCompletion_(e)}async checkCompileCompletionAsync(){let e=[];if(this.gpgpu.parallelCompilationExtension){for(let[,t]of Object.entries(this.binaryCache))e.push(this.checkCompletionAsync_(t));return Promise.all(e)}else{for(let[,t]of Object.entries(this.binaryCache)){let n=new Promise(o=>{try{this.checkCompletion_(t),o(!0)}catch(s){throw s}});e.push(n)}return Promise.all(e)}}async checkCompletionAsync_(e){return this.gpgpu.gl.getProgramParameter(e.webGLProgram,this.gpgpu.parallelCompilationExtension.COMPLETION_STATUS_KHR)?this.checkCompletion_(e):(await kl(),this.checkCompletionAsync_(e))}checkCompletion_(e){if(this.gpgpu.gl.getProgramParameter(e.webGLProgram,this.gpgpu.gl.LINK_STATUS)===!1)throw console.log(this.gpgpu.gl.getProgramInfoLog(e.webGLProgram)),this.gpgpu.gl.getShaderParameter(e.fragmentShader,this.gpgpu.gl.COMPILE_STATUS)===!1?(Ih(e.source,this.gpgpu.gl.getShaderInfoLog(e.fragmentShader)),new Error("Failed to compile fragment shader.")):new Error("Failed to link vertex and fragment shaders.");return!0}getUniformLocations(){for(let e of Object.values(this.binaryCache)){this.gpgpu.buildVao(e.webGLProgram);let{variablesLocations:t,customUniformLocations:n,infLoc:o,nanLoc:s,outShapeLocation:i,outShapeStridesLocation:u,outTexShapeLocation:l}=kh(this.gpgpu,e.program,e.webGLProgram);e.variablesLocations=t,e.customUniformLocations=n,e.infLoc=o,e.nanLoc=s,e.outShapeLocation=i,e.outShapeStridesLocation=u,e.outTexShapeLocation=l}}createTensorFromGPUData(e,t,n){e.channels=e.channels||"RGBA";let{texture:o,height:s,width:i,channels:u}=e,l=qt().backend;if(!l.gpgpu.gl.isTexture(o))throw new Error("The texture is invalid. Also, please make sure the texture and the TFJS WebGL backend are using the same canvas. If you want to use your own custom canvas, you have to create and use the custom TFJS WebGL backend created from the canvas through 'new tf.MathBackendWebGL(customCanvas)'.");let a=l.writeTexture(o,t,n,s,i,u);return qt().makeTensorFromDataId(a,t,n,l)}};qa.nextDataId=0;function hF(r,e){if(e==="float32"||e==="complex64")return r;if(e==="int32"||e==="bool"){let t=e==="int32"?new Int32Array(r.length):new Uint8Array(r.length);for(let n=0;n<t.length;++n)t[n]=Math.round(r[n]);return t}else throw new Error(`Unknown dtype ${e}`)}Vr.isBrowser()&&rl("webgl",()=>new qa,2);var cs=`
  if (isnan(a)) return a;
  if (isnan(b)) return b;
`;var ht=class{constructor(e,t,n){this.variableNames=["A","B"],this.outputShape=C.assertAndGetBroadcastShape(t,n),this.enableShapeUniforms=pe(this.outputShape.length),this.userCode=`
      float binaryOperation(float a, float b) {
        ${e}
      }

      void main() {
        float a = getAAtOutCoords();
        float b = getBAtOutCoords();
        setOutput(binaryOperation(a, b));
      }
    `}};var kt=`
  result.r = isNaN.r ? NAN : result.r;
  result.g = isNaN.g ? NAN : result.g;
  result.b = isNaN.b ? NAN : result.b;
  result.a = isNaN.a ? NAN : result.a;
`;var _t=class{constructor(e,t,n,o=!1){this.variableNames=["A","B"],this.supportsBroadcasting=!0,this.packedInputs=!0,this.packedOutput=!0,this.outputShape=C.assertAndGetBroadcastShape(t,n);let s=this.outputShape.length;this.enableShapeUniforms=pe(s);let i="";if(o)if(s===0||b.sizeFromShape(this.outputShape)===1)i=`
          result.y = 0.;
          result.z = 0.;
          result.w = 0.;
        `;else if(i=`
          ${J(s)} coords = getOutputCoords();
        `,s===1)this.enableShapeUniforms?i+=`
            result.y = (coords + 1) >= outShape ? 0. : result.y;
            result.z = 0.;
            result.w = 0.;
          `:i+=`
            result.y = (coords + 1) >= ${this.outputShape[0]} ? 0. : result.y;
            result.z = 0.;
            result.w = 0.;
          `;else{let l=Re("coords",s);this.enableShapeUniforms?i+=`
            bool nextRowOutOfBounds =
              (${l[s-2]} + 1) >= outShape[${s} - 2];
            bool nextColOutOfBounds =
              (${l[s-1]} + 1) >= outShape[${s} - 1];
            result.y = nextColOutOfBounds ? 0. : result.y;
            result.z = nextRowOutOfBounds ? 0. : result.z;
            result.w = nextColOutOfBounds || nextRowOutOfBounds ? 0. : result.w;
          `:i+=`
            bool nextRowOutOfBounds =
              (${l[s-2]} + 1) >= ${this.outputShape[s-2]};
            bool nextColOutOfBounds =
              (${l[s-1]} + 1) >= ${this.outputShape[s-1]};
            result.y = nextColOutOfBounds ? 0. : result.y;
            result.z = nextRowOutOfBounds ? 0. : result.z;
            result.w = nextColOutOfBounds || nextRowOutOfBounds ? 0. : result.w;
          `}this.userCode=`
      vec4 binaryOperation(vec4 a, vec4 b) {
        ${e}
      }

      void main() {
        vec4 a = getAAtOutCoords();
        vec4 b = getBAtOutCoords();

        vec4 result = binaryOperation(a, b);
        ${i}

        setOutput(result);
      }
    `}};function Ne(r){let{inputs:e,backend:t}=r,{x:n}=e;return t.incRef(n.dataId),{dataId:n.dataId,shape:n.shape,dtype:n.dtype}}var Xw={kernelName:dr,backendName:"webgl",kernelFunc:Ne};function gt(r){let{inputs:e,backend:t}=r,{real:n,imag:o}=e,s=t.makeTensorInfo(n.shape,"complex64"),i=t.texData.get(s.dataId),u=Ne({inputs:{x:n},backend:t}),l=Ne({inputs:{x:o},backend:t});return i.complexTensorInfos={real:u,imag:l},s}var Yw={kernelName:Ps,backendName:"webgl",kernelFunc:gt};var sg="return (a < 0.) ? b * a : a;",ag=`
  vec4 aLessThanZero = vec4(lessThan(a, vec4(0.)));
  return (aLessThanZero * (b * a)) + ((vec4(1.0) - aLessThanZero) * a);
`;function gF(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{alpha:s}=n,i=t.makeTensorInfo([],"float32",b.createScalarValue(s,"float32")),u=S().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new _t(ag,o.shape,i.shape):new ht(sg,o.shape,i.shape),l=t.runWebGLProgram(u,[o,i],"float32");return t.disposeIntermediateTensorInfo(i),l}var Qw={kernelName:mn,backendName:"webgl",kernelFunc:gF};var ig="return (a < 0.) ? b * a : a;",ug=`
  vec4 aLessThanZero = vec4(lessThan(a, vec4(0.)));
  return (aLessThanZero * (b * a)) + ((vec4(1.0) - aLessThanZero) * a);
`;function xF(r){let{inputs:e,backend:t}=r,{x:n,alpha:o}=e,s=S().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new _t(ug,n.shape,o.shape):new ht(ig,n.shape,o.shape);return t.runWebGLProgram(s,[n,o],"float32")}var Zw={kernelName:yn,backendName:"webgl",kernelFunc:xF};var Wt="if (isnan(x)) return x;";function z({opSnippet:r,packedOpSnippet:e,cpuKernelImpl:t,dtype:n}){return({inputs:o,backend:s})=>{let{x:i}=o,u=s,l=n||i.dtype;if(u.shouldExecuteOnCPU([i])&&t!=null){let p=u.texData.get(i.dataId),m=t(p.values,l);return u.makeTensorInfo(i.shape,l,m)}let a=S().getBool("WEBGL_PACK_UNARY_OPERATIONS")&&e!=null,c;return a?c=new ft(i.shape,e):c=new ze(i.shape,r),u.runWebGLProgram(c,[i],l)}}function le({opSnippet:r,packedOpSnippet:e,checkOutOfBounds:t=!1,supportsComplex:n=!1,cpuKernelImpl:o,dtype:s}){return({inputs:i,backend:u})=>{let{a:l,b:a}=i,c=u;if(n&&l.dtype==="complex64"){let f=c.texData.get(l.dataId),h=c.texData.get(a.dataId),[g,x]=[[f.complexTensorInfos.real,h.complexTensorInfos.real],[f.complexTensorInfos.imag,h.complexTensorInfos.imag]].map(w=>{let[I,_]=w,$={dataId:I.dataId,dtype:I.dtype,shape:l.shape},A={dataId:_.dataId,dtype:_.dtype,shape:a.shape},F=new ht(r,l.shape,a.shape);return c.runWebGLProgram(F,[$,A],tt(I.dtype,_.dtype))}),y=gt({inputs:{real:g,imag:x},backend:c});return c.disposeIntermediateTensorInfo(g),c.disposeIntermediateTensorInfo(x),y}let p=s||tt(l.dtype,a.dtype);if((l.dtype==="string"||a.dtype==="string"||c.shouldExecuteOnCPU([l,a]))&&o!=null){let f=c.texData.get(l.dataId).values,h=c.texData.get(a.dataId).values,g=l.dtype==="string"?C.fromUint8ToStringArray(f):f,x=l.dtype==="string"?C.fromUint8ToStringArray(h):h,[y,w]=o(l.shape,a.shape,g,x,p),I=c.makeTensorInfo(w,p),_=c.texData.get(I.dataId);return _.values=y,I}let m=S().getBool("WEBGL_PACK_BINARY_OPERATIONS")&&e!=null,d;return m?d=new _t(e,l.shape,a.shape,t):d=new ht(r,l.shape,a.shape),c.runWebGLProgram(d,[l,a],p)}}function vr(r,e=!1){if(r==="linear")return e?zw:Bw;if(r==="relu")return e?qw:Uw;if(r==="elu")return e?Hw:Lw;if(r==="relu6")return e?Kw:Ww;if(r==="prelu")return e?ug:ig;if(r==="leakyrelu")return e?ag:sg;if(r==="sigmoid")return e?jw:Vw;throw new Error(`Activation ${r} has not been implemented for the WebGL backend.`)}var ps=class{constructor(e,t,n,o=!1,s=!1,i=!1,u=null,l=!1,a=!1){this.variableNames=["matrixA","matrixB"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=n,this.enableShapeUniforms=pe(this.outputShape.length);let c=o?e[1]:e[2],p=Math.ceil(c/2),m=o?"i * 2, rc.y":"rc.y, i * 2",d=s?"rc.z, i * 2":"i * 2, rc.z",f=o?["a.xxyy","a.zzww"]:["a.xxzz","a.yyww"],h=s?["b.xzxz","b.ywyw"]:["b.xyxy","b.zwzw"],g="",x="";u&&(l?g=`vec4 activation(vec4 a) {
          vec4 b = getPreluActivationWeightsAtOutCoords();
          ${u}
        }`:a?g=`vec4 activation(vec4 a) {
          vec4 b = getLeakyreluAlphaAtOutCoords();
          ${u}
        }`:g=`vec4 activation(vec4 x) {
          ${u}
        }`,x="result = activation(result);");let y=i?"result += getBiasAtOutCoords();":"";i&&this.variableNames.push("bias"),l&&this.variableNames.push("preluActivationWeights"),a&&this.variableNames.push("leakyreluAlpha");let w="rc.x",I="rc.x";e[0]<t[0]?w=`imod(rc.x, ${e[0]})`:t[0]<e[0]&&(I=`imod(rc.x, ${t[0]})`),this.userCode=`
      ${g}
      // Don't use uniform for sharedDimensionPacked for performance.
      const float sharedDimension = ${p}.0;

      vec4 dot2x2ARowBCol(ivec3 rc) {
        vec4 result = vec4(0);
        int batchA = ${w};
        int batchB = ${I};
        for (int i = 0; i < ${p}; i++) {
          vec4 a = getMatrixA(batchA, ${m});
          vec4 b = getMatrixB(batchB, ${d});

          // These swizzled products need to be separately added.
          // See: https://github.com/tensorflow/tfjs/issues/1735
          result += (${f[0]} * ${h[0]});
          result += (${f[1]} * ${h[1]});
        }
        return result;
      }

      void main() {
        ivec3 rc = getOutputCoords();
        vec4 result = dot2x2ARowBCol(rc);

        ${y}

        ${x}

        setOutput(result);
      }
    `}};var lg={REAL:"return areal * breal - aimag * bimag;",IMAG:"return areal * bimag + aimag * breal;"},Ka=class{constructor(e,t,n){this.variableNames=["AReal","AImag","BReal","BImag"],this.outputShape=C.assertAndGetBroadcastShape(t,n),this.userCode=`
      float binaryOpComplex(
          float areal, float aimag, float breal, float bimag) {
        ${e}
      }

      void main() {
        float areal = getARealAtOutCoords();
        float aimag = getAImagAtOutCoords();
        float breal = getBRealAtOutCoords();
        float bimag = getBImagAtOutCoords();
        setOutput(binaryOpComplex(areal, aimag, breal, bimag));
      }
    `}};var Jw="return a * b;";function ja(r){let{inputs:e,backend:t}=r,{a:n,b:o}=e,s=C.upcastType(n.dtype,o.dtype);if(n.dtype==="complex64"){let u=t.texData.get(n.dataId),l=t.texData.get(o.dataId),a=new Ka(lg.REAL,n.shape,o.shape),c=new Ka(lg.IMAG,n.shape,o.shape),p=[{dataId:u.complexTensorInfos.real.dataId,dtype:u.complexTensorInfos.real.dtype,shape:n.shape},{dataId:u.complexTensorInfos.imag.dataId,dtype:u.complexTensorInfos.imag.dtype,shape:n.shape},{dataId:l.complexTensorInfos.real.dataId,dtype:l.complexTensorInfos.real.dtype,shape:o.shape},{dataId:l.complexTensorInfos.imag.dataId,dtype:l.complexTensorInfos.imag.dtype,shape:o.shape}],m=t.runWebGLProgram(a,p,"float32"),d=t.runWebGLProgram(c,p,"float32"),f=gt({inputs:{real:m,imag:d},backend:t});return t.disposeIntermediateTensorInfo(m),t.disposeIntermediateTensorInfo(d),f}if(t.shouldExecuteOnCPU([n,o])){let u=t.texData.get(n.dataId),l=t.texData.get(o.dataId),[a,c]=cw(n.shape,o.shape,u.values,l.values,s),p=t.makeTensorInfo(c,s),m=t.texData.get(p.dataId);return m.values=a,p}let i;return S().getBool("WEBGL_PACK_BINARY_OPERATIONS")?i=new _t(Jw,n.shape,o.shape):i=new ht(Jw,n.shape,o.shape),t.runWebGLProgram(i,[n,o],s)}var eI={kernelName:Mr,backendName:"webgl",kernelFunc:ja};function tI(r,e,t){let n=[Hr(r.shape),...qr(r.shape)],o={dtype:r.dtype,shape:n,dataId:r.dataId},s=[Hr(e),...qr(e)],i=new ls(s,n),u=!0,l=[n],a=t.runWebGLProgram(i,[o],r.dtype,l,u);return{dataId:a.dataId,shape:e,dtype:a.dtype}}function P(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{shape:s}=n,i=t,u=b.sizeFromShape(o.shape),l=b.inferFromImplicitShape(s,u),a=b.sizeFromShape(l);b.assert(u===a,()=>`The new shape (${l}) has ${a} elements and the old shape (${o.shape}) has ${u} elements. The new shape and old shape must have the same number of elements.`);let c=i.texData.get(o.dataId);return c.isPacked&&!On(o.shape,l)&&!(c.texture!==null&&On(c.shape,l))?tI(o,l,i):(i.incRef(o.dataId),{dataId:o.dataId,shape:l,dtype:o.dtype})}var rI={kernelName:To,backendName:"webgl",kernelFunc:P};var Xa=class{constructor(e,t){this.variableNames=["x"];let{windowSize:n,batchSize:o,inSize:s,outSize:i}=e;this.outputShape=[o,i];let u=Math.floor(n/4)*4,l=n%4,a="sumValue += dot(values, ones);";if(t!=null){let p=1/t;a=`sumValue += dot(values * ${b.isInt(p)?p.toPrecision(2):p}, ones);`}let c="";s%n>0&&(c=`
        if (inIdx < 0 || inIdx >= ${s}) {
          return 0.0;
        }
      `),this.userCode=`
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float getValue(int batch, int inIdx) {
        ${c}
        return getX(batch, inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${n};

        float sumValue = 0.0;

        for (int i = 0; i < ${u}; i += 4) {
          int inIdx = inOffset + i;
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          ${a}
        }

        int inIdx = inOffset + ${u};
        if (${l===1}) {
          vec4 values = vec4(getValue(batch, inIdx), 0.0, 0.0, 0.0);

          ${a}
        } else if (${l===2}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1), 0.0, 0.0);

          ${a}
        } else if (${l===3}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2), 0.0);

          ${a}
        }
        setOutput(sumValue);
      }
    `}};var Yl=class{constructor(e,t){this.variableNames=["x"];let{windowSize:n,batchSize:o,inSize:s,outSize:i}=e;this.outputShape=[o,i];let u="0.0",l="";t==="prod"?u="1.0":t==="min"?(u="1.0 / 1e-20",l="min"):t==="max"&&(u="-1.0 / 1e-20",l="max");let a=`${t}(${t}(${t}(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])`;t==="sum"?a="sumValue":t==="prod"?a="prodValue":t==="all"?a="allValue":t==="any"&&(a="anyValue");let c=Math.floor(n/4)*4,p=n%4,m=`
      if (${t==="sum"}) {
        sumValue += dot(values, ones);
      } else if (${t==="prod"}) {
        vec2 tmp = vec2(values[0], values[1]) * vec2(values[2], values[3]);
        prodValue *= tmp[0] * tmp[1];
      } else {
        minMaxValue = ${l}(values, minMaxValue);
        if (${t==="min"} || ${t==="max"}) {
          minMaxValue = ${l}(values, minMaxValue);
          bvec4 isNaN = isnan(values);
          if (isNaN.r || isNaN.g || isNaN.b || isNaN.a) {
            minMaxValue = vec4(NAN);
          }
        }
      }
    `,d="vec4";t==="all"?(u="1.0",m=`
        bool reducedAllValue = all(values);
        float floatedReducedAllValue = float(reducedAllValue);
        allValue = float(allValue >= 1.0 && floatedReducedAllValue >= 1.0);
      `,d="bvec4"):t==="any"&&(u="0.0",m=`
        bool reducedAnyValue = any(values);
        float floatedReducedAnyValue = float(reducedAnyValue);
        anyValue = float(anyValue >= 1.0 || floatedReducedAnyValue >= 1.0);
      `,d="bvec4");let f="";s%n>0&&(f=`
        if (inIdx < 0 || inIdx >= ${s}) {
          return initializationValue;
        }
      `),this.userCode=`
      const float initializationValue = ${u};
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float getValue(int batch, int inIdx) {
        ${f}
        return getX(batch, inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${n};

        vec4 minMaxValue = vec4(${u});
        float prodValue = 1.0;
        float sumValue = 0.0;
        float allValue = 1.0;
        float anyValue = 0.0;

        for (int i = 0; i < ${c}; i += 4) {
          int inIdx = inOffset + i;
          ${d} values = ${d}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          ${m}
        }

        int inIdx = inOffset + ${c};
        if (${p===1}) {
          ${d} values = ${d}(
            getValue(batch, inIdx),
            initializationValue,
            initializationValue,
            initializationValue
          );

          ${m}
        } else if (${p===2}) {
          ${d} values = ${d}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            initializationValue,
            initializationValue
          );

          ${m}
        } else if (${p===3}) {
          ${d} values = ${d}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            initializationValue
          );

          ${m}
        }
        setOutput(${a});
      }
    `}};function yF(r){let e=[];for(;e.length===0||e[e.length-1].outSize!==1;){let t=e.length?e[e.length-1].outSize:r[1],n=C.computeOptimalWindowSize(t);e.push({inSize:t,windowSize:n,outSize:Math.ceil(t/n)})}return e}function Tt(r,e,t,n){let o=yF(r.shape),s=r;for(let i=0;i<o.length;i++){let{inSize:u,windowSize:l,outSize:a}=o[i],c,p;t==="mean"?c=i===0?new Xa({windowSize:l,inSize:u,batchSize:r.shape[0],outSize:a},u):new Xa({windowSize:l,inSize:u,batchSize:r.shape[0],outSize:a}):c=new Yl({windowSize:l,inSize:u,batchSize:r.shape[0],outSize:a},t),p=s,s=n.runWebGLProgram(c,[s],e),p.dataId!==r.dataId&&n.disposeIntermediateTensorInfo(p)}return s}var Ql=class{constructor(e,t){this.variableNames=["A"];let n=new Array(e.length);for(let i=0;i<n.length;i++)n[i]=e[t[i]];this.outputShape=n,this.rank=n.length;let o=J(this.rank),s=CF(t);this.userCode=`
    void main() {
      ${o} resRC = getOutputCoords();
      setOutput(getA(${s}));
    }
    `}};function CF(r){let e=r.length;if(e>6)throw Error(`Transpose for rank ${e} is not yet supported`);let t=["resRC.x","resRC.y","resRC.z","resRC.w","resRC.u","resRC.v"],n=new Array(e);for(let o=0;o<r.length;o++)n[r[o]]=t[o];return n.join()}var Zl=class{constructor(e,t){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0;let n=new Array(e.length);for(let c=0;c<n.length;c++)n[c]=e[t[c]];if(this.outputShape=n,this.rank=n.length,this.rank>6)throw Error(`Packed transpose for rank ${this.rank} is not yet supported.`);let o=J(this.rank),s=ng("rc",this.rank),i=new Array(this.rank);for(let c=0;c<t.length;c++)i[t[c]]=s[c];let u=`vec2(${i.slice(-2).join()})`,l=`++${s[this.rank-1]} < ${n[this.rank-1]}`,a=`getChannel(getA(${i.join()}), ${u})`;this.userCode=`
    void main() {
      ${o} rc = getOutputCoords();
      vec4 result = vec4(0.);
      result[0] = ${a};
      if(${l}) {
        result[1] = ${a};
      }
      --${s[this.rank-1]};
      if(++${s[this.rank-2]} < ${n[this.rank-2]}) {
        result[2] = ${a};
        if(${l}) {
          result[3] = ${a};
        }
      }
      setOutput(result);
    }
    `}};function Kr(r,e,t){let n=S().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new Zl(r.shape,e):new Ql(r.shape,e);return t.runWebGLProgram(n,[r],r.dtype)}function nI(r,e,t,n){let o=e,s=r.shape.length,i=b.parseAxisParam(o,r.shape),u=i,l=C.getAxesPermutation(u,s),a=l!=null,c=r;a&&(c=Kr(r,l,n),u=C.getInnerMostAxes(u.length,s)),C.assertAxesAreInnerMostDims("sum",u,s);let[p,m]=C.computeOutAndReduceShapes(c.shape,u),d=p;t&&(d=C.expandShapeToKeepDim(p,i));let f=b.sizeFromShape(m),g=b.sizeFromShape(r.shape)/f,x=P({inputs:{x:c},attrs:{shape:[g,f]},backend:n}),y=An(r.dtype),w=Tt(x,y,"sum",n),I=P({inputs:{x:w},attrs:{shape:d},backend:n});return n.disposeIntermediateTensorInfo(x),n.disposeIntermediateTensorInfo(w),a&&n.disposeIntermediateTensorInfo(c),I}function Wn(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{axis:s,keepDims:i}=n;return nI(o,s,i,t)}var oI={kernelName:"Sum",backendName:"webgl",kernelFunc:Wn};function ye(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{perm:s}=n,i=t,u=o.shape.length,l=new Array(u);for(let c=0;c<l.length;c++)l[c]=o.shape[s[c]];let a;if(i.shouldExecuteOnCPU([o])){let p=i.texData.get(o.dataId).values,m=Un(p,o.shape,o.dtype,s,l);a=i.makeTensorInfo(l,o.dtype);let d=i.texData.get(a.dataId);d.values=m}else a=Kr(o,s,i);return a}var sI={kernelName:hr,backendName:"webgl",kernelFunc:ye};var cg=1e3;function Vn({a:r,b:e,transposeA:t,transposeB:n,backend:o,bias:s=null,preluActivationWeights:i=null,leakyreluAlpha:u=0,activation:l=null}){let a=r.shape.length,c=e.shape.length,p=t?r.shape[a-2]:r.shape[a-1],m=n?e.shape[c-1]:e.shape[c-2],d=t?r.shape[a-1]:r.shape[a-2],f=n?e.shape[c-2]:e.shape[c-1],h=r.shape.slice(0,-2),g=e.shape.slice(0,-2),x=b.sizeFromShape(h),y=b.sizeFromShape(g),I=Cr.assertAndGetBroadcastShape(r.shape.slice(0,-2),e.shape.slice(0,-2)).concat([d,f]);b.assert(p===m,()=>`Error in matMul: inner shapes (${p}) and (${m}) of Tensors with shapes ${r.shape} and ${e.shape} and transposeA=${t} and transposeB=${n} must match.`);let _=t?[x,p,d]:[x,d,p],$=n?[y,f,m]:[y,m,f],A=P({inputs:{x:r},backend:o,attrs:{shape:_}}),F=P({inputs:{x:e},backend:o,attrs:{shape:$}}),O=[A,F],B=Math.max(x,y),H=t?A.shape[1]:A.shape[2],K=s!=null,ie=i!=null,de=l==="leakyrelu",he=l!=null?vr(l,!0):null,Ie=K||ie||de||he!=null,ue;if((d===1||f===1)&&H>cg&&Ie===!1){let je=A,He=F;t&&(je=ye({inputs:{x:A},backend:o,attrs:{perm:[0,2,1]}}),O.push(je)),n&&(He=ye({inputs:{x:F},backend:o,attrs:{perm:[0,2,1]}}),O.push(He));let nt=f!==1,Fe=f===1,Pe=je;nt&&(Pe=P({inputs:{x:je},backend:o,attrs:{shape:[B,H,1]}}),O.push(Pe));let ge=f===1?2:1,Dt=He;Fe&&(Dt=P({inputs:{x:He},backend:o,attrs:{shape:[B,1,H]}}),O.push(Dt));let Et=ja({inputs:{a:Pe,b:Dt},backend:o});ue=Wn({inputs:{x:Et},backend:o,attrs:{axis:ge,keepDims:!0}}),O.push(Et)}else{let je=tt(r.dtype,e.dtype),He=new ps(_,$,[B,d,f],t,n,K,he,ie,de),nt=[A,F];if(s!=null&&nt.push(s),ie&&nt.push(i),de){let Fe=o.makeTensorInfo([],"float32",b.createScalarValue(u,"float32"));nt.push(Fe),O.push(Fe)}ue=o.runWebGLProgram(He,nt,je)}let ke=P({inputs:{x:ue},backend:o,attrs:{shape:I}});O.push(ue);for(let je of O)o.disposeIntermediateTensorInfo(je);return ke}function wF(r){let{inputs:e,backend:t,attrs:n}=r,{a:o,b:s,bias:i,preluActivationWeights:u}=e,{transposeA:l,transposeB:a,activation:c,leakyreluAlpha:p}=n;return Vn({a:o,b:s,transposeA:l,transposeB:a,backend:t,bias:i,preluActivationWeights:u,leakyreluAlpha:p,activation:c})}var aI={kernelName:ca,backendName:"webgl",kernelFunc:wF};var iI="return abs(x);";function IF(r){let{inputs:e,backend:t}=r,{x:n}=e;if(t.shouldExecuteOnCPU([n])&&n.dtype!=="complex64"){let s=t.texData.get(n.dataId),i=zl(s.values);return t.makeTensorInfo(n.shape,n.dtype,i)}let o;return S().getBool("WEBGL_PACK_UNARY_OPERATIONS")?o=new ft(n.shape,iI):o=new ze(n.shape,iI),t.runWebGLProgram(o,[n],n.dtype)}var uI={kernelName:"Abs",backendName:"webgl",kernelFunc:IF};var vF=Be+`
  if (abs(x) > 1.) {
    return NAN;
  }
  return acos(x);
`,SF=z({opSnippet:vF}),lI={kernelName:Ki,backendName:"webgl",kernelFunc:SF};var _F=Be+`
  if (x < 1.0) return NAN;
return log(x + sqrt(x * x - 1.0));`,kF=z({opSnippet:_F}),cI={kernelName:ji,backendName:"webgl",kernelFunc:kF};var pI="return a + b;",TF=le({opSnippet:pI,packedOpSnippet:pI,supportsComplex:!0,cpuKernelImpl:GC}),mI={kernelName:"Add",backendName:"webgl",kernelFunc:TF};var Jl=class{constructor(e,t){this.outputShape=[],this.outputShape=e,this.variableNames=t.map((s,i)=>`T${i}`);let n=[];this.variableNames.forEach(s=>{n.push(`float v${s} = get${s}AtOutCoords();`)});let o=this.variableNames.map(s=>`v${s}`).join(" + ");this.userCode=`
      void main() {
        ${n.join(`
        `)}

        float result = ${o};
        setOutput(result);
      }
    `}};var ec=class{constructor(e,t){this.outputShape=[],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e,this.variableNames=t.map((s,i)=>`T${i}`);let n=[];this.variableNames.forEach(s=>{n.push(`vec4 v${s} = get${s}AtOutCoords();`)});let o=this.variableNames.map(s=>`v${s}`).join(" + ");this.userCode=`
      void main() {
        ${n.join(`
        `)}

        vec4 result = ${o};
        setOutput(result);
      }
    `}};function tc(r){let{inputs:e,backend:t}=r,n=e;if(n.length===1)return Ne({inputs:{x:n[0]},backend:t});if(n.length>S().getNumber("WEBGL_MAX_TEXTURES_IN_SHADER")){let l=Math.floor(n.length/2),a=tc({inputs:n.slice(0,l),backend:t}),c=tc({inputs:n.slice(l),backend:t});return tc({inputs:[a,c],backend:t})}let o=n.map(l=>l.dtype).reduce((l,a)=>tt(l,a)),s=n.map(l=>l.shape),u=S().getBool("WEBGL_PACK")?new ec(n[0].shape,s):new Jl(n[0].shape,s);return t.runWebGLProgram(u,n,o)}var dI={kernelName:As,backendName:"webgl",kernelFunc:tc};function EF(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{axis:s,keepDims:i}=n,u=o.shape.length,l=b.parseAxisParam(s,o.shape),a=l,c=C.getAxesPermutation(a,u),p=o;c!=null&&(p=ye({inputs:{x:o},backend:t,attrs:{perm:c}}),a=C.getInnerMostAxes(a.length,u)),C.assertAxesAreInnerMostDims("all",a,u);let[m,d]=C.computeOutAndReduceShapes(p.shape,a),f=b.sizeFromShape(d),h=P({inputs:{x:p},backend:t,attrs:{shape:[-1,f]}}),g=Tt(h,h.dtype,"all",t),x;if(i){let y=C.expandShapeToKeepDim(m,l);x=P({inputs:{x:g},backend:t,attrs:{shape:y}})}else x=P({inputs:{x:g},backend:t,attrs:{shape:m}});return t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(g),c!=null&&t.disposeIntermediateTensorInfo(p),x}var fI={kernelName:"All",backendName:"webgl",kernelFunc:EF};function RF(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{axis:s,keepDims:i}=n,u=o.shape.length,l=b.parseAxisParam(s,o.shape),a=l,c=C.getAxesPermutation(a,u),p=o;c!=null&&(p=ye({inputs:{x:o},backend:t,attrs:{perm:c}}),a=C.getInnerMostAxes(a.length,u)),C.assertAxesAreInnerMostDims("any",a,u);let[m,d]=C.computeOutAndReduceShapes(p.shape,a),f=b.sizeFromShape(d),h=P({inputs:{x:p},backend:t,attrs:{shape:[-1,f]}}),g=Tt(h,h.dtype,"any",t),x;if(i){let y=C.expandShapeToKeepDim(m,l);x=P({inputs:{x:g},backend:t,attrs:{shape:y}})}else x=P({inputs:{x:g},backend:t,attrs:{shape:m}});return t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(g),c!=null&&t.disposeIntermediateTensorInfo(p),x}var hI={kernelName:"Any",backendName:"webgl",kernelFunc:RF};var oc=class{constructor(e,t,n){this.variableNames=["A"];let{windowSize:o,batchSize:s,outSize:i}=e;n||this.variableNames.push("bestIndicesA"),this.outputShape=[s,i];let u=t==="max"?">":"<",l=n?"inOffset + i;":"round(getBestIndicesA(batch, inOffset + i));";this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${o};

        int bestIndex = inOffset;
        float bestValue = getA(batch, bestIndex);

        for (int i = 0; i < ${o}; i++) {
          int inIdx = ${l};
          float candidate = getA(batch, inIdx);
          if (candidate ${u} bestValue) {
            bestValue = candidate;
            bestIndex = inIdx;
          }
        }
        setOutput(float(bestIndex));
      }
    `}};var sc=class{constructor(e,t,n,o){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,b.assert(e.length>2,()=>`Packed arg${n.charAt(0).toUpperCase()+n.slice(1)} supports only inputs with rank above 2.`);let s=e[e.length-1],i=Math.ceil(s/t);this.outputShape=e.slice(0,-1),i>1&&this.outputShape.push(i),o||this.variableNames.push("bestIndicesA");let u=this.outputShape,l=u.length,a=J(l),c=Re("coords",l),p,m;if(i===1){m=l+1;let F=J(m);p=`
        ${F} sourceLocR = ${F}(${c.join()}, 0);
        ++${c[l-1]};
        ${F} sourceLocG = ${F}(${c.join()}, 0);
        ++${c[l-2]};
        ${F} sourceLocA = ${F}(${c.join()}, 0);
        --${c[l-1]};
        ${F} sourceLocB = ${F}(${c.join()}, 0);
        --${c[l-2]};`}else m=l,p=`
        ${a} sourceLocR = coords;
        ++${c[l-1]};
        ${a} sourceLocG = coords;
        ++${c[l-2]};
        ${a} sourceLocA = coords;
        --${c[l-1]};
        ${a} sourceLocB = coords;
        --${c[l-2]};`;let d=["x","y","z","w","u","v"].slice(0,m),f="."+d[m-1],h=d.map(F=>"int "+F),g=Re("sourceLocR",m-1).concat("inIdx.r"),x=Re("sourceLocG",m-1).concat("inIdx.g"),y=Re("sourceLocB",m-1).concat("inIdx.b"),w=Re("sourceLocA",m-1).concat("inIdx.a"),I=n==="max"?"greaterThan":"lessThan",_=o?"":`
          inIdx = round(vec4(getBestIndicesAChannel(${g.join()}),
                             getBestIndicesAChannel(${x.join()}),
                             getBestIndicesAChannel(${y.join()}),
                             getBestIndicesAChannel(${w.join()})));`,$=`vec4(
            getAChannel(${g.join()}),
            hasNextCol ? getAChannel(${x.join()}) : 0.,
            hasNextRow ? getAChannel(${y.join()}) : 0.,
            hasNextRow && hasNextCol ? getAChannel(${w.join()}) : 0.)`,A=o?"":`
      float getBestIndicesAChannel(${h.join()}) {
        return getChannel(getBestIndicesA(${d.join()}),
                                          vec2(${d.slice(-2).join()}));
      }`;this.userCode=`
      float getAChannel(${h.join()}) {
        return getChannel(getA(${d.join()}),
                               vec2(${d.slice(-2).join()}));
      }
      ${A}
      void main() {
        ${a} coords = getOutputCoords();
        bool hasNextCol = ${c[l-1]} < ${u[l-1]-1};
        bool hasNextRow = ${c[l-2]} < ${u[l-2]-1};
        ${p}
        ivec4 srcIdx = ivec4(sourceLocR${f}, sourceLocG${f},
          sourceLocB${f}, sourceLocA${f}) * ${t};
        ivec4 inIdx = srcIdx;
        vec4 bestIndex = vec4(inIdx);
        vec4 bestValue = ${$};

        for (int i = 0; i < ${t}; i++) {
          inIdx = srcIdx;
          ${_}
          vec4 candidate = ${$};
          bvec4 nan = isnan(candidate);
          bvec4 replace = bvec4(
            vec4(${I}(candidate, bestValue)) * (vec4(1.0) - vec4(nan)));

          bestValue = vec4(replace.x  ? candidate.x : bestValue.x,
                           replace.y  ? candidate.y : bestValue.y,
                           replace.z  ? candidate.z : bestValue.z,
                           replace.w  ? candidate.w : bestValue.w);
          bestIndex = mix(bestIndex, vec4(inIdx), vec4(replace));
          srcIdx++;
        }
        setOutput(bestIndex);
      }
    `}};function gI(r,e,t,n=null){let o=e.shape[0],s=e.shape[1];n!=null&&(o=n.shape[0],s=n.shape[1]);let i=C.computeOptimalWindowSize(s),u={windowSize:i,inSize:s,batchSize:o,outSize:Math.ceil(s/i)},l=new oc(u,t,n==null),a=[e];n!=null&&a.push(n);let c=r.runWebGLProgram(l,a,"int32");if(c.shape[1]===1)return c;let p=gI(r,e,t,c);return r.disposeIntermediateTensorInfo(c),p}function xI(r,e,t,n=null){let o=n!=null?n.shape:e.shape,s=o[o.length-1],i=C.computeOptimalWindowSize(s),u=new sc(o,i,t,n==null),l=n==null?[e]:[e,n],a=r.runWebGLProgram(u,l,"int32");if(a.shape.length===e.shape.length){let c=xI(r,e,t,a);return r.disposeIntermediateTensorInfo(a),c}return a}function ac(r,e,t,n){let o=[t];if(C.assertAxesAreInnerMostDims("arg"+n.charAt(0).toUpperCase()+n.slice(1),o,e.shape.length),!S().getBool("WEBGL_PACK_REDUCE")||e.shape.length<=2){let s=[],i=r.texData.get(e.dataId),u=i!==null&&i.isPacked,l=e;u&&(l=r.unpackTensor(e),s.push(l));let[a,c]=C.computeOutAndReduceShapes(l.shape,o),p=b.sizeFromShape(c),m=P({inputs:{x:l},backend:r,attrs:{shape:[-1,p]}});s.push(m);let d=gI(r,m,n);s.push(d);let f=P({inputs:{x:d},backend:r,attrs:{shape:a}});return s.forEach(h=>r.disposeIntermediateTensorInfo(h)),f}return xI(r,e,n)}function NF(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{axis:s}=n,i=b.parseAxisParam(s,o.shape),u=C.getAxesPermutation(i,o.shape.length),l=o,a=[];u!=null&&(l=ye({inputs:{x:o},backend:t,attrs:{perm:u}}),a.push(l),i=C.getInnerMostAxes(i.length,l.shape.length)),C.assertAxesAreInnerMostDims("argMax",[i[0]],l.shape.length);let c=ac(t,l,i[0],"max");return a.forEach(p=>t.disposeIntermediateTensorInfo(p)),c}var bI={kernelName:Xi,backendName:"webgl",kernelFunc:NF};function AF(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{axis:s}=n,i=b.parseAxisParam(s,o.shape),u=C.getAxesPermutation(i,o.shape.length),l=o,a=[];u!=null&&(l=ye({inputs:{x:o},backend:t,attrs:{perm:u}}),a.push(l),i=C.getInnerMostAxes(i.length,l.shape.length)),C.assertAxesAreInnerMostDims("argMin",[i[0]],l.shape.length);let c=ac(t,l,i[0],"min");return a.forEach(p=>t.disposeIntermediateTensorInfo(p)),c}var yI={kernelName:Yi,backendName:"webgl",kernelFunc:AF};var $F=Be+`
  if (abs(x) > 1.) {
    return NAN;
  }
  return asin(x);
`,FF=z({opSnippet:$F}),CI={kernelName:Qi,backendName:"webgl",kernelFunc:FF};var DF=Be+"return log(x + sqrt(x * x + 1.0));",PF=z({opSnippet:DF}),wI={kernelName:Zi,backendName:"webgl",kernelFunc:PF};var MF=Be+`
  return atan(x);
`,OF=z({opSnippet:MF}),II={kernelName:Ji,backendName:"webgl",kernelFunc:OF};var BF=cs+`
  return atan(a, b);
`,LF=`
  vec4 result = atan(a, b);
  bvec4 isNaNA = isnan(a);
  bvec4 isNaNB = isnan(b);
  bvec4 isNaN = bvec4(isNaNA.x || isNaNB.x, isNaNA.y || isNaNB.y, isNaNA.z || isNaNB.z, isNaNA.w || isNaNB.w);
  `+kt+`
  return result;
`,UF=le({opSnippet:BF,packedOpSnippet:LF}),vI={kernelName:tu,backendName:"webgl",kernelFunc:UF};var WF=Be+`
  if ((x < -1.0) || (x > 1.0)) return NAN;
return (log(1.0 + x) - log(1.0 - x)) / 2.0;`,VF=z({opSnippet:WF}),SI={kernelName:eu,backendName:"webgl",kernelFunc:VF};var Xt=class{constructor(e,t,n,o=!1,s=!1){if(this.variableNames=["x"],t==="avg"&&n)throw new Error("Cannot compute positions for average pool.");let i=e.filterWidth,u=e.strideHeight,l=e.strideWidth,a=e.dilationHeight,c=e.dilationWidth,p=e.effectiveFilterHeight,m=e.effectiveFilterWidth,d=e.padInfo.top,f=e.padInfo.left;this.outputShape=e.outShape;let h=t==="avg",g=`((batch  * ${e.inHeight} + xR) * ${e.inWidth} + xC) * ${e.inChannels} + d`,x=`(xR * ${e.inWidth} + xC) * ${e.inChannels} + d`,y="0.0";if(h||(y="-1.0 / 1e-20"),n){this.userCode=`
        const ivec2 strides = ivec2(${u}, ${l});
        const ivec2 pads = ivec2(${d}, ${f});

        void main() {
          ivec4 coords = getOutputCoords();
          int batch = coords[0];
          int d = coords[3];

          ivec2 xRCCorner = coords.yz * strides - pads;
          int xRCorner = xRCCorner.x;
          int xCCorner = xRCCorner.y;

          // max/min x(?, ?, d) to get y(yR, yC, d).
          // ? = to be determined
          float minMaxValue = 0.0;
          float minMaxValueFound = 0.0;
          int minMaxPosition = 0;
          float avgValue = 0.0;

          for (int wR = 0; wR < ${p};
              wR += ${a}) {
            int xR = xRCorner + wR;

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int wC = 0; wC < ${m};
                wC += ${c}) {
              int xC = xCCorner + wC;

              if (xC < 0 || xC >= ${e.inWidth}) {
                continue;
              }

              float value = getX(batch, xR, xC, d);

              // If a min / max value has already been found, use it. If not,
              // use the current value.
              float currMinMaxValue = mix(
                  value, minMaxValue, minMaxValueFound);
              if (value >= currMinMaxValue) {
                minMaxValue = value;
                minMaxValueFound = 1.0;
                minMaxPosition = ${o?s?g:x:`wR * ${m} + wC`};
              }
            }
          }
          setOutput(float(minMaxPosition));
        }
      `;return}let w="max",I=`${t}(${t}(${t}(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])`;t==="avg"&&(I="avgValue / max(count, 1.0)");let _=Math.floor(i/4)*4,$=i%4,A=`
      if (${h}) {
        avgValue += dot(values, ones);
      } else {
        minMaxValue = ${w}(values, minMaxValue);
      }
    `;this.userCode=`
      const ivec2 strides = ivec2(${u}, ${l});
      const ivec2 pads = ivec2(${d}, ${f});
      const float initializationValue = ${y};
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float count = 0.0;

      float getValue(int batch, int xR, int xC, int d) {
        if (xC < 0 || xC >= ${e.inWidth}) {
          return initializationValue;
        }
        count += 1.0;
        return getX(batch, xR, xC, d);
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d = coords[3];

        ivec2 xRCCorner = coords.yz * strides - pads;
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // max/min x(?, ?, d) to get y(yR, yC, d).
        // ? = to be determined
        vec4 minMaxValue = vec4(${y});
        float avgValue = 0.0;
        count = 0.0;

        for (int wR = 0; wR < ${p};
            wR += ${a}) {
          int xR = xRCorner + wR;

          if (xR < 0 || xR >= ${e.inHeight}) {
            continue;
          }

          for (int wC = 0; wC < ${_}; wC += 4) {
            int xC = xCCorner + wC * ${c};

            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              getValue(batch, xR, xC + ${c}, d),
              getValue(batch, xR, xC + 2 * ${c}, d),
              getValue(batch, xR, xC + 3 * ${c}, d)
            );

            ${A}
          }

          int xC = xCCorner + ${_};
          if (${$===1}) {
            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              initializationValue,
              initializationValue,
              initializationValue
            );

            ${A}
          } else if (${$===2}) {
            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              getValue(batch, xR, xC + ${c}, d),
              initializationValue,
              initializationValue
            );

            ${A}
          } else if (${$===3}) {
            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              getValue(batch, xR, xC + ${c}, d),
              getValue(batch, xR, xC + 2 * ${c}, d),
              initializationValue
            );

            ${A}
          }
        }
        setOutput(${I});
      }
    `}},jr=class{constructor(e,t,n,o=!1,s=!1){if(this.variableNames=["x"],t==="avg"&&n)throw new Error("Cannot compute positions for average pool.");let i=e.filterWidth,u=e.strideDepth,l=e.strideHeight,a=e.strideWidth,c=e.dilationDepth,p=e.dilationHeight,m=e.dilationWidth,d=e.effectiveFilterDepth,f=e.effectiveFilterHeight,h=e.effectiveFilterWidth,g=e.padInfo.front,x=e.padInfo.top,y=e.padInfo.left;this.outputShape=e.outShape;let w=t==="avg",I="0.0";if(w||(I="-1.0 / 1e-20"),n){this.userCode=`
        const ivec3 strides =
            ivec3(${u}, ${l}, ${a});
        const ivec3 pads = ivec3(${g}, ${x}, ${y});

        void main() {
          ivec5 coords = getOutputCoords();
          int batch = coords.x;
          int ch = coords.u;

          ivec3 xCorner = ivec3(coords.y, coords.z, coords.w) * strides - pads;
          int xDCorner = xCorner.x;
          int xRCorner = xCorner.y;
          int xCCorner = xCorner.z;

          // max/min x(?, ?, ?, ch) to get y(yD, yR, yC, ch).
          // ? = to be determined
          float minMaxValue = 0.0;
          float minMaxValueFound = 0.0;
          int minMaxPosition = 0;

          for (int wD = 0; wD < ${d};
              wD += ${c}) {
            int xD = xDCorner + wD;

            if (xD < 0 || xD >= ${e.inDepth}) {
              continue;
            }

            for (int wR = 0; wR < ${f};
                wR += ${p}) {
              int xR = xRCorner + wR;

              if (xR < 0 || xR >= ${e.inHeight}) {
                continue;
              }

              for (int wC = 0; wC < ${h};
                  wC += ${m}) {
                int xC = xCCorner + wC;

                if (xC < 0 || xC >= ${e.inWidth}) {
                  continue;
                }

                float value = getX(batch, xD, xR, xC, ch);

                // If a min / max value has already been found, use it. If not,
                // use the current value.
                float currMinMaxValue = mix(
                    value, minMaxValue, minMaxValueFound);
                if (value >= currMinMaxValue) {
                  minMaxValue = value;
                  minMaxValueFound = 1.0;
                  minMaxPosition = ${o?s?`(((batch * ${e.inDepth} + xD) * ${e.inHeight} + xR) * ${e.inWidth} + xC) * ${e.inChannels} + ch`:`((xD * ${e.inHeight} + xR) * ${e.inWidth} + xC) * ${e.inChannels} + ch`:`wD * ${f} * ${h} +
                      wR * ${h} + wC`};
                }
              }
            }
          }
          setOutput(float(minMaxPosition));
        }
      `;return}let _="max",$=`${t}(${t}(${t}(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])`;t==="avg"&&($="avgValue / max(count, 1.0)");let A=Math.floor(i/4)*4,F=i%4,O=`
      if (${w}) {
        avgValue += dot(values, ones);
      } else {
        minMaxValue = ${_}(values, minMaxValue);
      }
    `;this.userCode=`
      const ivec3 strides =
        ivec3(${u}, ${l}, ${a});
      const ivec3 pads = ivec3(${g}, ${x}, ${y});
      const float initializationValue = ${I};
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float count = 0.0;

      float getValue(int batch, int xD, int xR, int xC, int ch) {
        if (xC < 0 || xC >= ${e.inWidth}) {
          return initializationValue;
        }
        count += 1.0;
        return getX(batch, xD, xR, xC, ch);
      }

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int ch = coords.u;

        ivec3 xCorner = ivec3(coords.y, coords.z, coords.w) * strides - pads;
        int xDCorner = xCorner.x;
        int xRCorner = xCorner.y;
        int xCCorner = xCorner.z;

        // max/min x(?, ?, ?, d) to get y(yD, yR, yC, ch).
        // ? = to be determined
        vec4 minMaxValue = vec4(${I});
        float avgValue = 0.0;
        count = 0.0;

        for (int wD = 0; wD < ${d};
            wD += ${c}) {
          int xD = xDCorner + wD;

          if (xD < 0 || xD >= ${e.inDepth}) {
            continue;
          }

          for (int wR = 0; wR < ${f};
            wR += ${p}) {
            int xR = xRCorner + wR;

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int wC = 0; wC < ${A}; wC += 4) {
              int xC = xCCorner + wC * ${m};

              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                getValue(batch, xD, xR, xC + ${m}, ch),
                getValue(batch, xD, xR, xC + 2 * ${m}, ch),
                getValue(batch, xD, xR, xC + 3 * ${m}, ch)
              );

              ${O}
            }

            int xC = xCCorner + ${A};
            if (${F===1}) {
              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                initializationValue,
                initializationValue,
                initializationValue
              );

              ${O}
            } else if (${F===2}) {
              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                getValue(batch, xD, xR, xC + ${m}, ch),
                initializationValue,
                initializationValue
              );

              ${O}
            } else if (${F===3}) {
              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                getValue(batch, xD, xR, xC + ${m}, ch),
                getValue(batch, xD, xR, xC + 2 * ${m}, ch),
                initializationValue
              );

              ${O}
            }
          }
        }
        setOutput(${$});
      }
    `}};function GF(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e;sr(o,"avgPool");let{filterSize:s,strides:i,pad:u,dimRoundingMode:l}=n,a=1;b.assert(C.eitherStridesOrDilationsAreOne(i,a),()=>`Error in avgPool: Either strides or dilations must be 1. Got strides ${i} and dilations '${a}'`);let c=C.computePool2DInfo(o.shape,s,i,a,u,l);if(c.filterWidth===1&&c.filterHeight===1&&b.arraysEqual(c.inShape,c.outShape))return Ne({inputs:{x:o},backend:t});let p=new Xt(c,"avg",!1);return t.runWebGLProgram(p,[o],"float32")}var _I={kernelName:$s,backendName:"webgl",kernelFunc:GF};function zF(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{filterSize:s,strides:i,pad:u,dimRoundingMode:l,dataFormat:a}=n,c=[1,1,1],p=C.computePool3DInfo(o.shape,s,i,c,u,l,a),m=new jr(p,"avg",!1);return t.runWebGLProgram(m,[o],"float32")}var kI={kernelName:nu,backendName:"webgl",kernelFunc:zF};var ic=class{constructor(e){this.variableNames=["dy"],this.outputShape=e.inShape;let t=e.filterHeight,n=e.filterWidth,o=e.strideHeight,s=e.strideWidth,i=e.dilationHeight,u=e.dilationWidth,l=e.effectiveFilterHeight,a=e.effectiveFilterWidth,c=l-1-e.padInfo.top,p=a-1-e.padInfo.left,m=1/(t*n);this.userCode=`
      const ivec2 pads = ivec2(${c}, ${p});
      const float avgMultiplier = float(${m});

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];

        ivec2 dyRCCorner = coords.yz - pads;
        int dyRCorner = dyRCCorner.x;
        int dyCCorner = dyRCCorner.y;

        // Convolve dy(?, ?, d) with pos mask(:, :, d) to get dx(xR, xC, d).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${l};
            wR += ${i}) {
          float dyR = float(dyRCorner + wR) / ${o}.0;

          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          for (int wC = 0; wC < ${a};
            wC+= ${u}) {
            float dyC = float(dyCCorner + wC) / ${s}.0;

            if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            float dyValue = getDy(b, idyR, idyC, d);

            dotProd += dyValue * avgMultiplier;
          }
        }
        setOutput(dotProd);
      }
    `}},uc=class{constructor(e){this.variableNames=["dy"],this.outputShape=e.inShape;let t=e.filterDepth,n=e.filterHeight,o=e.filterWidth,s=e.strideDepth,i=e.strideHeight,u=e.strideWidth,l=e.dilationDepth,a=e.dilationHeight,c=e.dilationWidth,p=e.effectiveFilterDepth,m=e.effectiveFilterHeight,d=e.effectiveFilterWidth,f=p-1-e.padInfo.front,h=m-1-e.padInfo.top,g=d-1-e.padInfo.left,x=1/(t*n*o);this.userCode=`
      const ivec3 pads = ivec3(${f}, ${h}, ${g});
      const float avgMultiplier = float(${x});

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int ch = coords.u;

        ivec3 dyCorner = ivec3(coords.y, coords.z, coords.w) - pads;
        int dyDCorner = dyCorner.x;
        int dyRCorner = dyCorner.y;
        int dyCCorner = dyCorner.z;

        // Convolve dy(?, ?, ?, d) with pos mask(:, :, :, ch) to get
        // dx(xD, xR, xC, ch).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;

        for (int wD = 0; wD < ${p};
            wD += ${l}) {
          float dyD = float(dyDCorner + wD) / ${s}.0;

          if (dyD < 0.0 || dyD >= ${e.outDepth}.0 || fract(dyD) > 0.0) {
            continue;
          }
          int idyD = int(dyD);

          for (int wR = 0; wR < ${m};
              wR += ${a}) {
            float dyR = float(dyRCorner + wR) / ${i}.0;

            if (dyR < 0.0 || dyR >= ${e.outHeight}.0 ||
                fract(dyR) > 0.0) {
              continue;
            }
            int idyR = int(dyR);

            for (int wC = 0; wC < ${d};
                wC += ${c}) {
              float dyC = float(dyCCorner + wC) / ${u}.0;

              if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                  fract(dyC) > 0.0) {
                continue;
              }
              int idyC = int(dyC);

              float dyValue = getDy(batch, idyD, idyR, idyC, ch);

              dotProd += dyValue * avgMultiplier;
            }
          }
        }
        setOutput(dotProd);
      }
    `}};function HF(r){let{inputs:e,backend:t,attrs:n}=r,{dy:o,input:s}=e,i=s,{filterSize:u,strides:l,pad:a,dimRoundingMode:c}=n,p=[1,1,1],m=C.computePool3DInfo(i.shape,u,l,p,a,c),d=new uc(m);return t.runWebGLProgram(d,[o],i.dtype)}var TI={kernelName:ou,backendName:"webgl",kernelFunc:HF};function qF(r){let{inputs:e,backend:t,attrs:n}=r,{dy:o,input:s}=e,i=s;sr([o,s],"avgPoolGrad");let{filterSize:u,strides:l,pad:a}=n,c=C.computePool2DInfo(i.shape,u,l,1,a),p=new ic(c);return t.runWebGLProgram(p,[o],i.dtype)}var EI={kernelName:ru,backendName:"webgl",kernelFunc:qF};function KF(r){let{inputs:e,backend:t,attrs:n}=r,{a:o,b:s}=e,{transposeA:i,transposeB:u}=n;return Vn({a:o,b:s,transposeA:i,transposeB:u,backend:t})}var RI={kernelName:Fs,backendName:"webgl",kernelFunc:KF};var lc=class{constructor(e,t,n,o,s,i){this.outputShape=[],this.variableNames=["x","mean","variance"],C.assertAndGetBroadcastShape(e,t),C.assertAndGetBroadcastShape(e,n);let u="0.0";o!=null&&(C.assertAndGetBroadcastShape(e,o),this.variableNames.push("offset"),u="getOffsetAtOutCoords()");let l="1.0";s!=null&&(C.assertAndGetBroadcastShape(e,s),this.variableNames.push("scale"),l="getScaleAtOutCoords()"),this.outputShape=e,this.userCode=`
      void main() {
        float x = getXAtOutCoords();
        float mean = getMeanAtOutCoords();
        float variance = getVarianceAtOutCoords();
        float offset = ${u};
        float scale = ${l};
        float inv = scale * inversesqrt(variance + float(${i}));
        setOutput(dot(vec3(x, -mean, offset), vec3(inv, inv, 1)));
      }
    `}};var cc=class{constructor(e,t,n,o,s,i){this.packedInputs=!0,this.packedOutput=!0,this.variableNames=["x","mean","variance"],C.assertAndGetBroadcastShape(e,t),C.assertAndGetBroadcastShape(e,n);let u="vec4(0.0)";o!=null&&(C.assertAndGetBroadcastShape(e,o),this.variableNames.push("offset"),u="getOffsetAtOutCoords()");let l="vec4(1.0)";s!=null&&(C.assertAndGetBroadcastShape(e,s),this.variableNames.push("scale"),l="getScaleAtOutCoords()"),this.outputShape=e,this.userCode=`
      void main() {
        vec4 offset = ${u};
        vec4 scale = ${l};

        vec4 x = getXAtOutCoords();
        vec4 mean = getMeanAtOutCoords();
        vec4 variance = getVarianceAtOutCoords();

        vec4 inv = scale * inversesqrt(variance + vec4(${i}));

        setOutput((x - mean) * inv + offset);
      }
    `}};var jF=({inputs:r,backend:e,attrs:t})=>{let{x:n,mean:o,variance:s,offset:i,scale:u}=r;b.assert(o.shape.length===s.shape.length,()=>"Batch normalization gradient requires mean and variance to have equal ranks."),b.assert(i==null||o.shape.length===i.shape.length,()=>"Batch normalization gradient requires mean and offset to have equal ranks."),b.assert(u==null||o.shape.length===u.shape.length,()=>"Batch normalization gradient requires mean and scale to have equal ranks.");let{varianceEpsilon:l}=t;l==null&&(l=.001);let a=[n,o,s],c=null;i!=null&&(c=i.shape,a.push(i));let p=null;u!=null&&(p=u.shape,a.push(u));let m=S().getBool("WEBGL_PACK_NORMALIZATION")?new cc(n.shape,o.shape,s.shape,c,p,l):new lc(n.shape,o.shape,s.shape,c,p,l);return e.runWebGLProgram(m,a,a[0].dtype)},NI={kernelName:Hs,backendName:"webgl",kernelFunc:jF};var pc=class{constructor(e){this.variableNames=["source"],this.outputShape=e,this.rank=e.length;let t=J(this.rank);this.customUniforms=[{name:"start",arrayIndex:this.rank,type:"int"}];let n=XF(this.rank),o,s=e.map((i,u)=>`sourceLoc.${pg[u]} = start[${u}] + coords.${pg[u]};`);o=`
        ${t} sourceLoc;
        ${t} coords = getOutputCoords();
        ${s.join(`
`)}
      `,this.userCode=`
      void main() {
        ${o}
        setOutput(getSource(${n}));
      }
    `}},pg=["x","y","z","w","u","v"];function XF(r){if(r===1)return"sourceLoc";if(r<=6)return pg.slice(0,r).map(e=>"sourceLoc."+e).join(",");throw Error(`Slicing for rank ${r} is not yet supported`)}var mc=class{constructor(e){this.variableNames=["source"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e,this.rank=e.length,this.customUniforms=[{name:"start",arrayIndex:this.rank,type:"int"}];let t=J(this.rank),n=Re("coords",this.rank),o=Re("sourceLoc",this.rank),s=this.rank===1?"sourceLoc":`vec2(${o.slice(-2).join()})`,i=`getChannel(getSource(${o.join()}), ${s})`,u=`
      result.x = ${i};
      if (++${n[this.rank-1]} < ${e[this.rank-1]}) {
        ++${o[this.rank-1]};
        result.y = ${i};
        --${o[this.rank-1]};
      }
    `,l=this.rank===1?"":`
      --${n[this.rank-1]};
      if (++${n[this.rank-2]} < ${e[this.rank-2]}) {
        ++${o[this.rank-2]};
        result.z = ${i};
        if (++${n[this.rank-1]} < ${e[this.rank-1]}) {
          ++${o[this.rank-1]};
          result.w = ${i};
        }
      }
    `,a=this.rank<=4?`sourceLoc = coords +
            ${t}(${e.map((c,p)=>`start[${p}]`).join()});`:e.map((c,p)=>`${o[p]} = ${n[p]} + start[${p}];`).join(`
`);this.userCode=`
      void main() {
        ${t} coords = getOutputCoords();
        ${t} sourceLoc;
        ${a}
        vec4 result = vec4(0.);
        ${u}
        ${l}
        setOutput(result);
      }
    `}};function YF(r,e,t,n){let o=n.texData.get(r.dataId),s=n.makeTensorInfo(t,r.dtype),i=n.texData.get(s.dataId);Object.assign(i,o),i.refCount=1,i.shape=t,i.dtype=r.dtype;let u=Oe.computeFlatOffset(e,b.computeStrides(r.shape));o.slice&&(u+=o.slice.flatOffset),i.slice={flatOffset:u,origDataId:o.slice&&o.slice.origDataId||r.dataId};let l=n.dataRefCount.get(i.slice.origDataId)||1;return n.dataRefCount.set(i.slice.origDataId,l+1),s}function Yt(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{begin:s,size:i}=n,[u,l]=Oe.parseSliceParams(o,s,i);if(Oe.assertParamsValid(o,u,l),b.sizeFromShape(l)===0)return t.makeTensorInfo(l,o.dtype,[]);if(t.shouldExecuteOnCPU([o])||o.dtype==="string"){let p=t.texData.get(o.dataId),m=ww(p.values,u,l,o.shape,o.dtype);return t.makeTensorInfo(l,o.dtype,m)}let{isPacked:a}=t.texData.get(o.dataId),c=Oe.isSliceContinous(o.shape,u,l);if(a||!c){let p=S().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new mc(l):new pc(l),m=[u];return t.runWebGLProgram(p,[o],o.dtype,m)}return t.uploadToGPU(o.dataId),YF(o,u,l,t)}var AI={kernelName:In,backendName:"webgl",kernelFunc:Yt};var QF=r=>{let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{blockShape:s,crops:i}=n;b.assert(o.shape.length<=4,()=>"batchToSpaceND for rank > 4 with a WebGL backend not implemented yet");let u=s.reduce((y,w)=>y*w),l=C.getReshaped(o.shape,s,u),a=C.getPermuted(l.length,s.length),c=C.getReshapedPermuted(o.shape,s,u),p=C.getSliceBeginCoords(i,s.length),m=C.getSliceSize(c,i,s.length),d=[],f=P({inputs:{x:o},backend:t,attrs:{shape:l}}),h=ye({inputs:{x:f},backend:t,attrs:{perm:a}}),g=P({inputs:{x:h},backend:t,attrs:{shape:c}}),x=Yt({inputs:{x:g},backend:t,attrs:{begin:p,size:m}});return d.push(f),d.push(h),d.push(g),d.forEach(y=>t.disposeIntermediateTensorInfo(y)),x},$I={kernelName:su,backendName:"webgl",kernelFunc:QF};function ZF(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,weights:s}=e,{size:i}=n,u=t.readSync(o.dataId),l=t.readSync(s.dataId),a=Gl(u,l,s.dtype,s.shape,i);return t.makeTensorInfo([i],s.dtype,a)}var FI={kernelName:an,backendName:"webgl",kernelFunc:ZF};var JF=`
  int r = int(a.r) & int(b.r);
  int g = int(a.g) & int(b.g);
  int rb = int(a.b) & int(b.b);
  int ra = int(a.a) & int(b.a);
  return vec4(r, g, rb, ra);
`,eD=`
  return float(int(a.r) & int(b.r));
`;function tD(r){let{inputs:e,backend:t}=r,{a:n,b:o}=e,s=S().getBool("WEBGL_PACK_BINARY_OPERATIONS"),i=S().getNumber("WEBGL_VERSION");if(t.shouldExecuteOnCPU([n,o])||i===1){let l=t.texData.get(n.dataId).values,a=t.texData.get(o.dataId).values,[c,p]=HC(n.shape,o.shape,l,a,n.dtype),m=t.makeTensorInfo(p,n.dtype),d=t.texData.get(m.dataId);return d.values=c,m}let u;return s?u=new _t(JF,n.shape,o.shape,!1):u=new ht(eD,n.shape,o.shape),t.runWebGLProgram(u,[n,o],n.dtype)}var DI={kernelName:co,backendName:"webgl",kernelFunc:tD};function rD(r){let{inputs:e,backend:t}=r,{s0:n,s1:o}=e,s=t.readSync(n.dataId),i=t.readSync(o.dataId),u=C.assertAndGetBroadcastShape(Array.from(s),Array.from(i));return t.makeTensorInfo([u.length],"int32",Int32Array.from(u))}var PI={kernelName:au,backendName:"webgl",kernelFunc:rD};var nD="return float(a != b);",mg=le({opSnippet:nD,cpuKernelImpl:mw,dtype:"bool"}),MI={kernelName:vo,backendName:"webgl",kernelFunc:mg};function Sr(r){let{inputs:e,backend:t}=r,{input:n}=e,o=t.texData.get(n.dataId);return Ne({inputs:{x:o.complexTensorInfos.real},backend:t})}var OI={kernelName:Zs,backendName:"webgl",kernelFunc:Sr};var oD="return float(int(x));";function BI(r,e){let t=new ze(r.shape,oD),n=e.runWebGLProgram(t,[r],"int32");return{dataId:n.dataId,shape:n.shape,dtype:n.dtype}}function dg(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{dtype:s}=n;if(s==="complex64"){if(o.dtype==="complex64")return Ne({inputs:{x:o},backend:t});let i=ka(o.shape),u=dg({inputs:{x:o},backend:t,attrs:{dtype:"float32"}}),l=gt({inputs:{real:u,imag:i},backend:t});return i.dispose(),t.disposeIntermediateTensorInfo(u),l}if(o.dtype==="complex64"){let i=Sr({inputs:{input:o},backend:t}),u=dg({inputs:{x:i},backend:t,attrs:{dtype:s}});return t.disposeIntermediateTensorInfo(i),u}if(!b.hasEncodingLoss(o.dtype,s)){let i=Ne({inputs:{x:o},backend:t});return{dataId:i.dataId,shape:i.shape,dtype:s}}if(t.shouldExecuteOnCPU([o])){let i=t.texData.get(o.dataId).values,[u,l,a]=qC(i,o.shape,o.dtype,s);return t.makeTensorInfo(u,l,a)}if(s==="int32")return BI(o,t);if(s==="bool"){let i=t.makeTensorInfo([],"bool",b.getTypedArrayFromDType("bool",1)),l=mg({inputs:{a:o,b:i},backend:t});return t.disposeIntermediateTensorInfo(i),l}throw new Error(`Error in Cast: failed to cast ${o.dtype} to ${s}`)}var LI={kernelName:mr,backendName:"webgl",kernelFunc:dg};var UI="return ceil(x);",sD=z({opSnippet:UI,packedOpSnippet:UI,cpuKernelImpl:KC}),WI={kernelName:po,backendName:"webgl",kernelFunc:sD};var dc=class{constructor(e){this.variableNames=["A"],this.customUniforms=[{name:"minVal",type:"float"},{name:"maxVal",type:"float"}],this.outputShape=e,this.userCode=`

      void main() {
        float value = getAAtOutCoords();
        if (isnan(value)) {
          setOutput(value);
          return;
        }

        setOutput(clamp(value, minVal, maxVal));
      }
    `}};var fc=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"minVal",type:"float"},{name:"maxVal",type:"float"}],this.outputShape=e,this.userCode=`
      void main() {
        vec4 value = getAAtOutCoords();

        if (any(isnan(value))) {
          setOutput(value);
          return;
        }

        setOutput(clamp(value, vec4(minVal), vec4(maxVal)));
      }
    `}};function aD(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{clipValueMin:s,clipValueMax:i}=n,u;S().getBool("WEBGL_PACK_CLIP")?u=new fc(o.shape):u=new dc(o.shape);let l=[[s],[i]];return t.runWebGLProgram(u,[o],o.dtype,l)}var VI={kernelName:Ds,backendName:"webgl",kernelFunc:aD};var hc=class{constructor(e){this.variableNames=["real","imag"],this.outputShape=e,this.userCode=`
      void main() {
        float re = abs(getRealAtOutCoords());
        float im = abs(getImagAtOutCoords());
        float mx = max(re, im);

        // sadly the length function in glsl is not underflow-safe
        // (at least not on Intel GPUs). So the safe solution is
        // to ensure underflow-safety in all cases.
        setOutput(
          mx == 0.0 ? 0.0 : mx * length(vec2(1, min(re, im)/mx))
        );
      }
    `}};function GI(r,e){return{dataId:e.dataId,dtype:e.dtype,shape:r.shape}}function iD(r){let{inputs:e,backend:t}=r,{x:n}=e,o=t.texData.get(n.dataId),s=new hc(n.shape),i=[GI(n,o.complexTensorInfos.real),GI(n,o.complexTensorInfos.imag)];return t.runWebGLProgram(s,i,i[0].dtype)}var zI={kernelName:iu,backendName:"webgl",kernelFunc:iD};var gc=class{constructor(e){this.outputShape=[],this.outputShape=C.computeOutShape(e,1),this.variableNames=e.map((i,u)=>`T${u}`);let t=new Array(e.length-1);t[0]=e[0][1];for(let i=1;i<t.length;i++)t[i]=t[i-1]+e[i][1];let n=[`if (yC < ${t[0]}) setOutput(getT0(yR, yC));`];for(let i=1;i<t.length;i++){let u=t[i-1];n.push(`else if (yC < ${t[i]}) setOutput(getT${i}(yR, yC-${u}));`)}let o=t.length,s=t[t.length-1];n.push(`else setOutput(getT${o}(yR, yC-${s}));`),this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int yR = coords.x;
        int yC = coords.y;

        ${n.join(`
        `)}
      }
    `}};var bc=class{constructor(e,t){this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[],this.outputShape=C.computeOutShape(e,t);let n=this.outputShape,o=n.length,s=J(o),i=Re("coords",o),u=["x","y","z","w","u","v"].slice(0,o);this.variableNames=e.map((h,g)=>`T${g}`);let l=new Array(e.length-1);l[0]=e[0][t];for(let h=1;h<l.length;h++)l[h]=l[h-1]+e[h][t];let a=u[t],c=u.slice(-2),p=u.join(),m=`if (${a} < ${l[0]}) {
        return getChannel(
            getT0(${p}), vec2(${c.join()}));
        }`;for(let h=1;h<l.length;h++){let g=l[h-1];m+=`
        if (${a} < ${l[h]}  && ${a} >= ${l[h-1]}) {
          return getChannel(
            getT${h}(${xc(u,a,g)}),
            vec2(${xc(c,a,g)}));
        }`}let d=l.length,f=l[l.length-1];m+=`
        return getChannel(
          getT${d}(${xc(u,a,f)}),
          vec2(${xc(c,a,f)}));`,this.userCode=`
      float getValue(${u.map(h=>"int "+h)}) {
        ${m}
      }

      void main() {
        ${s} coords = getOutputCoords();
        vec4 result = vec4(getValue(${i}), 0., 0., 0.);

        ${i[o-1]} = ${i[o-1]} + 1;
        if (${i[o-1]} < ${n[o-1]}) {
          result.g = getValue(${i});
        }

        ${i[o-2]} = ${i[o-2]} + 1;
        if (${i[o-2]} < ${n[o-2]}) {
          result.a = getValue(${i});
        }

        ${i[o-1]} = ${i[o-1]} - 1;
        if (${i[o-2]} < ${n[o-2]} &&
            ${i[o-1]} < ${n[o-1]}) {
          result.b = getValue(${i});
        }
        setOutput(result);
      }
    `}};function xc(r,e,t){let n=r.indexOf(e);return r.map((s,i)=>i===n?`${s} - ${t}`:s).join()}function Gn(r){let{inputs:e,backend:t}=r,{input:n}=e,o=t.texData.get(n.dataId);return Ne({inputs:{x:o.complexTensorInfos.imag},backend:t})}var HI={kernelName:du,backendName:"webgl",kernelFunc:Gn};function ms(r,e,t){let n=r[0].dtype;if(n==="complex64"){let d=r.map(y=>Sr({inputs:{input:y},backend:t})),f=r.map(y=>Gn({inputs:{input:y},backend:t})),h=ms(d,e,t),g=ms(f,e,t),x=gt({inputs:{real:h,imag:g},backend:t});return d.forEach(y=>t.disposeIntermediateTensorInfo(y)),f.forEach(y=>t.disposeIntermediateTensorInfo(y)),t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(g),x}let o=t.shouldExecuteOnCPU(r);if(n==="string"&&(o=!0),o){let d=r.map(I=>{let $=[-1,b.sizeFromShape(I.shape.slice(e))];return P({inputs:{x:I},backend:t,attrs:{shape:$}})}),f=d.map(I=>({vals:t.readSync(I.dataId),shape:I.shape})),h=C.computeOutShape(d.map(I=>I.shape),1),g=d[0].shape[0]===1,x=jC(f,h,n,g),y=C.computeOutShape(r.map(I=>I.shape),e),w=t.makeTensorInfo(y,n,x);return d.forEach(I=>t.disposeIntermediateTensorInfo(I)),w}let s=r.filter(d=>b.sizeFromShape(d.shape)>0),i=S().getBool("WEBGL_PACK_ARRAY_OPERATIONS")&&s[0].shape.length>1;if(s.length===1){let d=i?new ze(r[0].shape,ar):new ft(r[0].shape,ar);return t.runWebGLProgram(d,r,n)}let u=S().getNumber("WEBGL_MAX_TEXTURES_IN_SHADER");if(s.length>u){let d=[];for(let h=0;h<s.length;h+=u){let g=s.slice(h,h+u);d.push(ms(g,e,t))}let f=ms(d,e,t);for(let h of d)t.disposeIntermediateTensorInfo(h);return f}if(i){let d=new bc(s.map(f=>f.shape),e);return t.runWebGLProgram(d,s,n)}let{tensors2D:l,outShape:a}=uD(s,e,t),c=new gc(l.map(d=>d.shape)),p=t.runWebGLProgram(c,l,n);l.forEach(d=>t.disposeIntermediateTensorInfo(d));let m=P({inputs:{x:p},attrs:{shape:a},backend:t});return t.disposeIntermediateTensorInfo(p),m}function uD(r,e,t){let n=C.computeOutShape(r.map(s=>s.shape),e);return{tensors2D:r.map(s=>P({inputs:{x:s},attrs:{shape:[-1,b.sizeFromShape(s.shape.slice(e))]},backend:t})),outShape:n}}function fg(r){let{inputs:e,backend:t,attrs:n}=r,{axis:o}=n,s=b.parseAxisParam(o,e[0].shape)[0],i=e.map(a=>a.shape);C.assertParamsConsistent(i,s);let u=C.computeOutShape(e.map(a=>a.shape),s);if(b.sizeFromShape(u)===0)return t.makeTensorInfo(u,e[0].dtype,[]);let l=e.filter(a=>b.sizeFromShape(a.shape)>0);return l.length===1?Ne({inputs:{x:l[0]},backend:t}):ms(l,s,t)}var qI={kernelName:mo,backendName:"webgl",kernelFunc:fg};var ds=class{constructor(e,t=!1,n=null,o=!1,s=!1){this.variableNames=["x","W"],this.outputShape=e.outShape;let i=e.padInfo.top,u=e.padInfo.left,l=e.strideHeight,a=e.strideWidth,c=e.dilationHeight,p=e.dilationWidth,m=e.filterHeight,d=e.filterWidth,f=Math.floor(e.inChannels/4)*4,h=e.inChannels%4,g=e.dataFormat==="channelsLast",x=g?1:2,y=g?2:3,w=g?3:1,I="",_="";n&&(o?I=`float activation(float a) {
          float b = getPreluActivationWeightsAtOutCoords();
          ${n}
        }`:s?I=`float activation(float a) {
          float b = getLeakyreluAlphaAtOutCoords();
          ${n}
        }`:I=`
          float activation(float x) {
            ${n}
          }
        `,_="result = activation(result);");let $=t?"result += getBiasAtOutCoords();":"";t&&this.variableNames.push("bias"),o&&this.variableNames.push("preluActivationWeights"),s&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${I}

      const ivec2 strides = ivec2(${l}, ${a});
      const ivec2 pads = ivec2(${i}, ${u});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d2 = coords[${w}];

        ivec2 xRCCorner =
            ivec2(coords[${x}], coords[${y}]) * strides - pads;
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // Convolve x(?, ?, d1) with w(:, :, d1, d2) to get y(yR, yC, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${m}; wR++) {
          int xR = xRCorner + wR * ${c};

          if (xR < 0 || xR >= ${e.inHeight}) {
            continue;
          }

          for (int wC = 0; wC < ${d}; wC++) {
            int xC = xCCorner + wC * ${p};

            if (xC < 0 || xC >= ${e.inWidth}) {
              continue;
            }

            for (int d1 = 0; d1 < ${f}; d1 += 4) {
              vec4 wValues = vec4(
                getW(wR, wC, d1, d2),
                getW(wR, wC, d1 + 1, d2),
                getW(wR, wC, d1 + 2, d2),
                getW(wR, wC, d1 + 3, d2)
              );

              if (${g}) {
                vec4 xValues = vec4(
                  getX(batch, xR, xC, d1),
                  getX(batch, xR, xC, d1 + 1),
                  getX(batch, xR, xC, d1 + 2),
                  getX(batch, xR, xC, d1 + 3)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec4 xValues = vec4(
                  getX(batch, d1, xR, xC),
                  getX(batch, d1 + 1, xR, xC),
                  getX(batch, d1 + 2, xR, xC),
                  getX(batch, d1 + 3, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }
            }

            if (${h===1}) {

              if (${g}) {
                dotProd +=
                    getX(batch, xR, xC, ${f}) *
                    getW(wR, wC, ${f}, d2);
              } else {
                dotProd +=
                    getX(batch, ${f}, xR, xC) *
                    getW(wR, wC, ${f}, d2);
              }

            } else if (${h===2}) {
              vec2 wValues = vec2(
                getW(wR, wC, ${f}, d2),
                getW(wR, wC, ${f} + 1, d2)
              );

              if (${g}) {
                vec2 xValues = vec2(
                  getX(batch, xR, xC, ${f}),
                  getX(batch, xR, xC, ${f} + 1)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec2 xValues = vec2(
                  getX(batch, ${f}, xR, xC),
                  getX(batch, ${f} + 1, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }

            } else if (${h===3}) {
              vec3 wValues = vec3(
                getW(wR, wC, ${f}, d2),
                getW(wR, wC, ${f} + 1, d2),
                getW(wR, wC, ${f} + 2, d2)
              );

              if (${g}) {
                vec3 xValues = vec3(
                  getX(batch, xR, xC, ${f}),
                  getX(batch, xR, xC, ${f} + 1),
                  getX(batch, xR, xC, ${f} + 2)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec3 xValues = vec3(
                  getX(batch, ${f}, xR, xC),
                  getX(batch, ${f} + 1, xR, xC),
                  getX(batch, ${f} + 2, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }

            }
          }
        }

        float result = dotProd;
        ${$}
        ${_}
        setOutput(result);
      }
    `}},yc=class{constructor(e){this.variableNames=["x","W"],this.outputShape=e.outShape;let t=e.padInfo.front,n=e.padInfo.top,o=e.padInfo.left,s=e.strideDepth,i=e.strideHeight,u=e.strideWidth,l=e.dilationDepth,a=e.dilationHeight,c=e.dilationWidth,p=e.filterDepth,m=e.filterHeight,d=e.filterWidth,f=Math.floor(e.inChannels/4)*4,h=e.inChannels%4;this.userCode=`
      const ivec3 strides = ivec3(${s}, ${i}, ${u});
      const ivec3 pads = ivec3(${t}, ${n}, ${o});

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int d2 = coords.u;

        ivec3 xFRCCorner = ivec3(coords.y, coords.z, coords.w) * strides - pads;
        int xFCorner = xFRCCorner.x;
        int xRCorner = xFRCCorner.y;
        int xCCorner = xFRCCorner.z;

        // Convolve x(?, ?, ?, d1) with w(:, :, :, d1, d2) to get
        // y(yF, yR, yC, d2). ? = to be determined. : = across all
        // values in that axis.
        float dotProd = 0.0;
        for (int wF = 0; wF < ${p}; wF++) {
          int xF = xFCorner + wF * ${l};

          if (xF < 0 || xF >= ${e.inDepth}) {
            continue;
          }

          for (int wR = 0; wR < ${m}; wR++) {
            int xR = xRCorner + wR * ${a};

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int wC = 0; wC < ${d}; wC++) {
              int xC = xCCorner + wC * ${c};

              if (xC < 0 || xC >= ${e.inWidth}) {
                continue;
              }

              for (int d1 = 0; d1 < ${f}; d1 += 4) {
                vec4 xValues = vec4(
                  getX(batch, xF, xR, xC, d1),
                  getX(batch, xF, xR, xC, d1 + 1),
                  getX(batch, xF, xR, xC, d1 + 2),
                  getX(batch, xF, xR, xC, d1 + 3)
                );
                vec4 wValues = vec4(
                  getW(wF, wR, wC, d1, d2),
                  getW(wF, wR, wC, d1 + 1, d2),
                  getW(wF, wR, wC, d1 + 2, d2),
                  getW(wF, wR, wC, d1 + 3, d2)
                );

                dotProd += dot(xValues, wValues);
              }

              if (${h===1}) {
                dotProd +=
                  getX(batch, xF, xR, xC, ${f}) *
                  getW(wF, wR, wC, ${f}, d2);
              } else if (${h===2}) {
                vec2 xValues = vec2(
                  getX(batch, xF, xR, xC, ${f}),
                  getX(batch, xF, xR, xC, ${f} + 1)
                );
                vec2 wValues = vec2(
                  getW(wF, wR, wC, ${f}, d2),
                  getW(wF, wR, wC, ${f} + 1, d2)
                );
                dotProd += dot(xValues, wValues);
              } else if (${h===3}) {
                vec3 xValues = vec3(
                  getX(batch, xF, xR, xC, ${f}),
                  getX(batch, xF, xR, xC, ${f} + 1),
                  getX(batch, xF, xR, xC, ${f} + 2)
                );
                vec3 wValues = vec3(
                  getW(wF, wR, wC, ${f}, d2),
                  getW(wF, wR, wC, ${f} + 1, d2),
                  getW(wF, wR, wC, ${f} + 2, d2)
                );
                dotProd += dot(xValues, wValues);
              }
            }
          }
        }
        setOutput(dotProd);
      }
    `}};var fs=class{constructor(e,t=!1,n=null,o=!1,s=!1){this.variableNames=["x","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=pe(this.outputShape.length);let i=e.padInfo.left,u=e.strideWidth,l=e.dilationWidth,a=e.filterHeight,c=e.filterWidth,p=c,m=`
       int xR; int xC; int xCOffset;
       vec4 wTexel; vec4 previous; vec4 final;`;for(let g=0;g<c;g++)m+=`
           vec4 xTexelC${g*2};
           int xTexelC${g*2}Ready;
           vec4 xTexelC${g*2+1};
           int xTexelC${g*2+1}Ready;
           vec4 xC${g};`;m+=`
     for (int r = 0; r < ${a}; r++) {
      for (int d1 = 0; d1 < ${e.inChannels}; d1 += 2) {
       `;for(let g=0;g<c;g++)m+=`
           xTexelC${g*2} = vec4(0.0);
           xTexelC${g*2}Ready = 0;
           xTexelC${g*2+1} = vec4(0.0);
           xTexelC${g*2+1}Ready = 0;
           xC${g} = vec4(0.0);`;m+=`
         xR = xRCorner + r * dilations[0];
         if (xR >=0 && xR < inDims[0]) {
       `;for(let g=0;g<(p+1)/2;g++){let x=g*2;if(m+=`
           xC = xCCorner + ${x*l};
           `,u===1){if(x<c&&(i%2===1?(m+=`
                 xCOffset = xC + 1;
                 if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x}Ready == 0) {
                   xTexelC${x} = getX(batch, xR, xCOffset, d1);

                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${x}.zw = vec2(0.0);
                   }
                   xTexelC${x}Ready = 1;
                 }
               `,l===1&&x>0?m+=`
                 xC${x} = vec4(xTexelC${x-2}.zw, xTexelC${x}.xy);
                 `:m+=`
                   xCOffset = xC + 1 - 2;

                   if (xCOffset >= 0 && xCOffset < inDims[1]) {
                     previous = getX(batch, xR, xCOffset, d1);

                     // Need to manually clear unused channels in case
                     // we're reading from recycled texture.
                     if (xCOffset + 1 >= inDims[1]) {
                       previous.zw = vec2(0.0);
                     }

                     xC${x} = vec4(previous.zw, xTexelC${x}.xy);
                   } else {
                     xC${x} = vec4(0.0, 0.0, xTexelC${x}.xy);
                   }
                   `):m+=`
                 if (xC >= 0 && xC < inDims[1] && xTexelC${x}Ready == 0) {
                   xTexelC${x} = getX(batch, xR, xC, d1);
                   if (xC + 1 >= inDims[1]) {
                     xTexelC${x}.zw = vec2(0.0);
                   }
                   xTexelC${x}Ready = 1;
                 }

                 xC${x} = xTexelC${x};
                 `,x+1<c)){let y=i%2===0?b.nearestLargerEven(l):l;l%2===0&&i%2===1||l%2!==0&&i%2!==1?(m+=`
                   xCOffset = xC + imod(pads[1], 2) + ${y};

                   if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x+1}Ready == 0) {
                     xTexelC${x+1} = getX(batch, xR, xCOffset, d1);

                     // Need to manually clear unused channels in case
                     // we're reading from recycled texture.
                     if (xCOffset + 1 >= inDims[1]) {
                       xTexelC${x+1}.zw = vec2(0.0);
                     }
                     xTexelC${x+1}Ready = 1;
                   }
                   `,l>1?m+=`
                     xCOffset -= 2;
                     if (xCOffset >= 0 && xCOffset < inDims[1]) {
                      previous = getX(batch, xR, xCOffset, d1);
                      xC${x+1} = vec4(previous.zw, xTexelC${x+1}.xy);
                     } else {
                      xC${x+1} = vec4(0.0, 0.0, xTexelC${x+1}.xy);
                     }
                     `:m+=`
                     xC${x+1} = vec4(xTexelC${x}.zw, xTexelC${x+1}.xy);
                     `):y===1?m+=`
                     xC${x+1} = xTexelC${x};
                     `:m+=`
                     xCOffset = xC + ${y};

                     if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x+1}Ready == 0) {
                       xTexelC${x+1} = getX(batch, xR, xCOffset, d1);
                       if (xCOffset + 1 >= inDims[1]) {
                         xTexelC${x+1}.zw = vec2(0.0);
                       }
                       xTexelC${x+1}Ready = 1;
                     }

                     xC${x+1} = xTexelC${x+1};
                     `}}else x<c&&(i%2===1?(m+=`
                 xCOffset = xC + 1 - strides[1];
                 if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x}Ready == 0) {
                   xTexelC${x} = getX(batch, xR, xCOffset, d1);
                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${x}.zw = vec2(0.0);
                   }
                   xTexelC${x}Ready = 1;
                 }

                 if(xC + 1 >= 0 && xC + 1 < inDims[1] && xTexelC${x+1}Ready == 0) {
                   xTexelC${x+1} = getX(batch, xR, xC + 1, d1);
                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xC + 2 >= inDims[1]) {
                     xTexelC${x+1}.zw = vec2(0.0);
                   }
                   xTexelC${x+1}Ready = 1;
                 }

                 xC${x} = vec4(xTexelC${x}.zw, xTexelC${x+1}.zw);
               `,x+1<c&&(m+=`
                   final = vec4(0.0);
                   xCOffset = xC + 1 + strides[1];
                   if(xCOffset >= 0 && xCOffset < inDims[1]) {
                     final = getX(batch, xR, xCOffset, d1);
                   }
                   xC${x+1} = vec4(xTexelC${x+1}.xy, final.xy);
                 `)):(m+=`
                 if(xC >= 0 && xC < inDims[1] && xTexelC${x}Ready == 0) {
                   xTexelC${x} = getX(batch, xR, xC, d1);
                   if (xC + 1 >= inDims[1]) {
                     xTexelC${x}.zw = vec2(0.0);
                   }
                   xTexelC${x}Ready = 1;
                 }

                 xCOffset = xC + strides[1];
                 if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x+1}Ready == 0) {
                   xTexelC${x+1} = getX(batch, xR, xCOffset, d1);
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${x+1}.zw = vec2(0.);
                   }
                   xTexelC${x+1}Ready = 1;
                 }

                 xC${x} = vec4(
                   xTexelC${x}.xy, xTexelC${x+1}.xy);
               `,x+1<c&&(m+=`
                   xC${x+1} = vec4(xTexelC${x}.zw, xTexelC${x+1}.zw);
                 `)));x<c&&(m+=`
             wTexel = getW(r, ${x}, d1, d2);
             dotProd += xC${x}.xxzz * vec4(wTexel.xy, wTexel.xy);
             if(d1 + 1 < ${e.inChannels}) {
               dotProd += xC${x}.yyww * vec4(wTexel.zw, wTexel.zw);
             }
           `,x+1<c&&(m+=`
               wTexel = getW(r, ${x+1}, d1, d2);
               dotProd += xC${x+1}.xxzz * vec4(wTexel.xy, wTexel.xy);
               if(d1 + 1 < ${e.inChannels}) {
                 dotProd += xC${x+1}.yyww * vec4(wTexel.zw, wTexel.zw);
               }
             `))}m+=`
     }
   `,m+=`
     }
   `,m+=`
     }
   `;let d="",f="";n&&(o?d=`vec4 activation(vec4 a) {
           vec4 b = getPreluActivationWeightsAtOutCoords();
           ${n}
         }`:s?d=`vec4 activation(vec4 a) {
           vec4 b = getLeakyreluAlphaAtOutCoords();
           ${n}
         }`:d=`vec4 activation(vec4 x) {
           ${n}
         }`,f="result = activation(result);");let h=t?"result += getBiasAtOutCoords();":"";t&&this.variableNames.push("bias"),o&&this.variableNames.push("preluActivationWeights"),s&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
       ${d}

       void main() {
         ivec4 coords = getOutputCoords();
         int batch = coords.x;
         ivec2 xRCCorner = coords.yz * strides - pads;
         int d2 = coords.w;
         int xRCorner = xRCCorner.x;
         int xCCorner = xRCCorner.y;

         //intialize dotProd with a small epsilon seems to reduce GPU accuracy loss.
         vec4 dotProd = vec4(0.000000000000001);

         ${m}

         vec4 result = dotProd - vec4(0.000000000000001);
         ${h}
         ${f}
         setOutput(result);
       }
     `}};var Cc=class{constructor(e,t){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"inputShape",type:"ivec4"},{name:"pad",type:"ivec2"},{name:"stride",type:"ivec2"},{name:"dilation",type:"ivec2"},{name:"inChannels",type:"int"},{name:"itemsPerBlockRow",type:"int"},{name:"outWidth",type:"int"}],this.outputShape=e,this.enableShapeUniforms=pe(this.outputShape.length);let{dataFormat:n}=t,o=we(),s=n==="channelsLast",i=s?1:2,u=s?2:3,l=this.enableShapeUniforms?"if(blockIndex < outShape[2] && pos < outShape[1]) {":`if(blockIndex < ${e[2]} && pos < ${e[1]}) {`,a="";for(let c=0;c<=1;c++)for(let p=0;p<=1;p++)a+=`
          blockIndex = rc.z + ${p};
          pos = rc.y + ${c};

          ${l}
            offsetY = int(blockIndex / outWidth) * stride[0] - pad[0];
            d0 = offsetY + dilation[0] * (pos / itemsPerBlockRow);

            if(d0 < inputShape[${i}] && d0 >= 0) {
              // Use custom imod instead mod. On Intel GPU, mod may generate
              // unexpected value.
              // https://github.com/tensorflow/tfjs/issues/5447
              offsetX = imod(blockIndex, outWidth) * stride[1] - pad[1];
              d1 = offsetX + dilation[1] * (imod(pos, itemsPerBlockRow) /
                  inChannels);

              if(d1 < inputShape[${u}] && d1 >= 0) {

                ch = imod(pos, inChannels);

                if (${s}) {
                  innerDims = vec2(d1, ch);
                  result[${c*2+p}] = getChannel(
                    getA(rc.x, d0, int(innerDims.x),
                    int(innerDims.y)), innerDims);
                } else {
                  innerDims = vec2(d0, d1);
                  result[${c*2+p}] = getChannel(
                    getA(rc.x, ch, int(innerDims.x),
                    int(innerDims.y)), innerDims);
                }
              }
            }
          }
        `;this.userCode=`
      void main() {
        ivec3 rc = getOutputCoords();

        vec4 result = vec4(0);

        int blockIndex, pos, offsetY, d0, offsetX, d1, ch;
        vec2 innerDims;

        ${a}

        ${o.output} = result;
      }
    `}};function wc(r,e){let t=r.length;return t>=3?e?[...r.slice(0,-3),r[t-3]*r[t-2],r[t-1]]:[...r.slice(0,-3),r[t-3],r[t-2]*r[t-1]]:!e&&t===1&&r[0]>1?[r[0],1]:null}function Ic({x:r,filter:e,convInfo:t,backend:n,bias:o=null,preluActivationWeights:s=null,leakyreluAlpha:i=0,activation:u=null}){let l=r.shape,a=n.texData.get(r.dataId),c=t.inChannels,p=l[0]*l[1]*l[2],m=t.outChannels,d=t.dataFormat==="channelsLast",f=!1,h=!1,g,x=[];if(s!=null){let I=wc(s.shape,d);I!=null&&(s=P({inputs:{x:s},backend:n,attrs:{shape:I}}),x.push(s))}if(o!=null){let I=wc(o.shape,d);I!=null&&(o=P({inputs:{x:o},backend:n,attrs:{shape:I}}),x.push(o))}if(!((p===1||m===1)&&c>cg)&&a.isPacked&&d&&a.texture!=null&&l[2]%2!==0&&b.arraysEqual(a.shape.slice(-3),l.slice(-3))){let I=l[0]*l[1]*(l[2]+1),_={dataId:r.dataId,shape:[1,I,t.inChannels],dtype:r.dtype},$=a.shape;a.shape=a.shape.slice(),a.shape[a.shape.length-2]++,b.assert(On(a.shape,_.shape),()=>`packed reshape ${a.shape} to ${_.shape} isn't free`);let A=P({inputs:{x:e},backend:n,attrs:{shape:[1,t.inChannels,t.outChannels]}});x.push(A);let F=Vn({a:_,b:A,backend:n,transposeA:f,transposeB:h,bias:o,activation:u,preluActivationWeights:s,leakyreluAlpha:i}),O=n.texData.get(F.dataId);b.assert(O.isPacked,()=>"batchMatMul result is expected to be packed"),a.shape=$,O.shape=t.outShape,g=Ne({inputs:{x:F},backend:n}),g.shape=t.outShape,x.push(F)}else{let I=t.outHeight*t.outWidth,_=P({inputs:{x:r},backend:n,attrs:{shape:d?[t.batchSize,I,t.inChannels]:[t.batchSize,t.inChannels,I]}}),$=P({inputs:{x:e},backend:n,attrs:{shape:[1,t.inChannels,t.outChannels]}}),A=Vn({a:d?_:$,b:d?$:_,transposeA:!d,transposeB:h,backend:n,bias:o,activation:u,preluActivationWeights:s,leakyreluAlpha:i});g=P({inputs:{x:A},backend:n,attrs:{shape:t.outShape}}),x.push(_),x.push($),x.push(A)}for(let I of x)n.disposeIntermediateTensorInfo(I);return g}function vc({x:r,filter:e,convInfo:t,backend:n,bias:o=null,preluActivationWeights:s=null,leakyreluAlpha:i=0,activation:u=null}){let{filterWidth:l,filterHeight:a,inChannels:c,outWidth:p,outHeight:m,dataFormat:d}=t,f=d==="channelsLast",h=l*a*c,g=m*p,x=[t.batchSize,h,g],y=!0,w=!1,I=[];if(s!=null){let ke=wc(s.shape,f);ke!=null&&(s=P({inputs:{x:s},backend:n,attrs:{shape:ke}}),I.push(s))}if(o!=null){let ke=wc(o.shape,f);ke!=null&&(o=P({inputs:{x:o},backend:n,attrs:{shape:ke}}),I.push(o))}let _=P({inputs:{x:e},backend:n,attrs:{shape:[1,h,b.sizeFromShape(e.shape)/h]}});I.push(_);let $=new Cc(x,t),A=[r.shape,[t.padInfo.top,t.padInfo.left],[t.strideHeight,t.strideWidth],[t.dilationHeight,t.dilationWidth],[t.inChannels],[t.filterWidth*t.inChannels],[t.outWidth]],F=n.runWebGLProgram($,[r],"float32",A),O=P({inputs:{x:F},backend:n,attrs:{shape:x}});I.push(F),I.push(O);let B=o!=null,H=s!=null,K=u==="leakyrelu",ie=u?vr(u,!0):null,de=new ps(f?O.shape:_.shape,f?_.shape:O.shape,f?[t.batchSize,g,t.outChannels]:[t.batchSize,t.outChannels,g],y,w,B,ie,H,K),he=f?[O,_]:[_,O];if(o&&he.push(o),H&&he.push(s),K){let ke=n.makeTensorInfo([],"float32",b.createScalarValue(i,"float32"));he.push(ke),I.push(ke)}let Ie=n.runWebGLProgram(de,he,"float32"),ue=P({inputs:{x:Ie},backend:n,attrs:{shape:t.outShape}});I.push(Ie);for(let ke of I)n.disposeIntermediateTensorInfo(ke);return ue}function lD(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,filter:s}=e,{strides:i,pad:u,dataFormat:l,dilations:a,dimRoundingMode:c}=n,p=C.convertConv2DDataFormat(l),m=C.computeConv2DInfo(o.shape,s.shape,i,a,u,c,!1,p),d;if(m.filterHeight===1&&m.filterWidth===1&&m.dilationHeight===1&&m.dilationWidth===1&&m.strideHeight===1&&m.strideWidth===1&&(m.padInfo.type==="SAME"||m.padInfo.type==="VALID"))d=Ic({x:o,filter:s,convInfo:m,backend:t});else if(m.strideWidth<=2&&p==="channelsLast"&&S().getBool("WEBGL_EXP_CONV")){let h=new fs(m),g=[[m.padInfo.top,m.padInfo.left],[m.strideHeight,m.strideWidth],[m.dilationHeight,m.dilationWidth],[m.inHeight,m.inWidth]];d=t.runWebGLProgram(h,[o,s],"float32",g)}else if(S().getBool("WEBGL_CONV_IM2COL"))d=vc({x:o,filter:s,convInfo:m,backend:t});else{let h=new ds(m);d=t.runWebGLProgram(h,[o,s],"float32")}let f=P({inputs:{x:d},backend:t,attrs:{shape:m.outShape}});return t.disposeIntermediateTensorInfo(d),f}var KI={kernelName:un,backendName:"webgl",kernelFunc:lD};var Sc=class{constructor(e){this.variableNames=["x","dy"],this.outputShape=e.filterShape;let t=e.strideHeight,n=e.strideWidth,o=e.padInfo.top,s=e.padInfo.left,i=e.dataFormat==="channelsLast";this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int wR = coords.x;
        int wC = coords.y;
        int d1 = coords.z;
        int d2 = coords.w;

        // Convolve x(?, ?, d1) with dy(:, :, d2) to get dw(wR, wC, d1, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;

        for (int b = 0; b < ${e.batchSize}; b++) {
          for (int yR = 0; yR < ${e.outHeight}; yR++) {
            int xR = wR + yR * ${t} - ${o};

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int yC = 0; yC < ${e.outWidth}; yC++) {
              int xC = wC + yC * ${n} - ${s};

              if (xC < 0 || xC >= ${e.inWidth}) {
                continue;
              }

              ${i?`float dyValue = getDy(b, yR, yC, d2);
              float xValue = getX(b, xR, xC, d1);
              dotProd += (xValue * dyValue);`:`float dyValue = getDy(b, d2, yR, yC);
              float xValue = getX(b, d1, xR, xC);
              dotProd += (xValue * dyValue);`}
            }
          }
        }
        setOutput(dotProd);
      }
    `}},_c=class{constructor(e){this.variableNames=["dy","W"],this.outputShape=e.inShape;let t=e.filterHeight,n=e.filterWidth,o=e.strideHeight,s=e.strideWidth,i=e.dataFormat==="channelsLast",u=t-1-e.padInfo.top,l=n-1-e.padInfo.left,a=i?1:2,c=i?2:3,p=i?3:1;this.userCode=`
      const ivec2 pads = ivec2(${u}, ${l});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d1 = coords[${p}];

        ivec2 dyCorner = ivec2(coords[${a}], coords[${c}]) - pads;
        int dyRCorner = dyCorner.x;
        int dyCCorner = dyCorner.y;

        // Convolve dy(?, ?, d2) with w(:, :, d1, d2) to compute dx(xR, xC, d1).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${t}; wR++) {
          float dyR = float(dyRCorner + wR) / ${o}.0;

          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          int wRPerm = ${t} - 1 - wR;

          for (int wC = 0; wC < ${n}; wC++) {
            float dyC = float(dyCCorner + wC) / ${s}.0;

            if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            int wCPerm = ${n} - 1 - wC;

            for (int d2 = 0; d2 < ${e.outChannels}; d2++) {

              if (${i}) {
                float xValue = getDy(batch, idyR, idyC, d2);
                float wValue = getW(wRPerm, wCPerm, d1, d2);
                dotProd += xValue * wValue;
              } else {
                float xValue = getDy(batch, d2, idyR, idyC);
                float wValue = getW(wRPerm, wCPerm, d1, d2);
                dotProd += xValue * wValue;
              }

            }
          }
        }
        setOutput(dotProd);
      }
    `}},kc=class{constructor(e){this.variableNames=["x","dy"],this.outputShape=e.filterShape;let t=e.strideDepth,n=e.strideHeight,o=e.strideWidth,s=e.padInfo.front,i=e.padInfo.top,u=e.padInfo.left;this.userCode=`
      void main() {
        ivec5 coords = getOutputCoords();
        int wF = coords.x;
        int wR = coords.y;
        int wC = coords.z;
        int d1 = coords.w;
        int d2 = coords.u;

        float dotProd = 0.0;

        for (int b = 0; b < ${e.batchSize}; b++) {
          for (int yF = 0; yF < ${e.outDepth}; yF++) {
            int xF = wF + yF * ${t} - ${s};

            if (xF < 0 || xF >= ${e.inDepth}) {
              continue;
            }

            for (int yR = 0; yR < ${e.outHeight}; yR++) {
              int xR = wR + yR * ${n} - ${i};

              if (xR < 0 || xR >= ${e.inHeight}) {
                continue;
              }

              for (int yC = 0; yC < ${e.outWidth}; yC++) {
                int xC = wC + yC * ${o} - ${u};

                if (xC < 0 || xC >= ${e.inWidth}) {
                  continue;
                }

                float dyValue = getDy(b, yF, yR, yC, d2);
                float xValue = getX(b, xF, xR, xC, d1);
                dotProd += (xValue * dyValue);
              }
            }
          }
        }
        setOutput(dotProd);
      }
    `}},Tc=class{constructor(e){this.variableNames=["dy","W"],this.outputShape=e.inShape;let t=e.filterDepth,n=e.filterHeight,o=e.filterWidth,s=e.strideDepth,i=e.strideHeight,u=e.strideWidth,l=t-1-e.padInfo.front,a=n-1-e.padInfo.top,c=o-1-e.padInfo.left;this.userCode=`
      const ivec3 pads = ivec3(${l}, ${a}, ${c});

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int d1 = coords.u;


        ivec3 dyCorner = ivec3(coords.y, coords.z, coords.w) - pads;
        int dyFCorner = dyCorner.x;
        int dyRCorner = dyCorner.y;
        int dyCCorner = dyCorner.z;

        float dotProd = 0.0;
        for (int wF = 0; wF < ${t}; wF++) {
          float dyF = float(dyFCorner + wF) / ${s}.0;

          if (dyF < 0.0 || dyF >= ${e.outDepth}.0 || fract(dyF) > 0.0) {
            continue;
          }
          int idyF = int(dyF);

          int wFPerm = ${t} - 1 - wF;

          for (int wR = 0; wR < ${n}; wR++) {
            float dyR = float(dyRCorner + wR) / ${i}.0;

            if (dyR < 0.0 || dyR >= ${e.outHeight}.0 ||
              fract(dyR) > 0.0) {
              continue;
            }
            int idyR = int(dyR);

            int wRPerm = ${n} - 1 - wR;

            for (int wC = 0; wC < ${o}; wC++) {
              float dyC = float(dyCCorner + wC) / ${u}.0;

              if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                  fract(dyC) > 0.0) {
                continue;
              }
              int idyC = int(dyC);

              int wCPerm = ${o} - 1 - wC;

              for (int d2 = 0; d2 < ${e.outChannels}; d2++) {
                float xValue = getDy(batch, idyF, idyR, idyC, d2);
                float wValue = getW(wFPerm, wRPerm, wCPerm, d1, d2);
                dotProd += xValue * wValue;
              }
            }
          }
        }
        setOutput(dotProd);
      }
    `}};function cD(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,dy:s}=e,{strides:i,pad:u,dataFormat:l,dimRoundingMode:a,filterShape:c}=n,p=C.convertConv2DDataFormat(l),m=C.computeConv2DInfo(o.shape,c,i,1,u,a,!1,p),d=new Sc(m);return t.runWebGLProgram(d,[o,s],"float32")}var jI={kernelName:ix,backendName:"webgl",kernelFunc:cD};var Ec=class{constructor(e){this.variableNames=["dy","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"strides",type:"vec2"}],this.outputShape=e.inShape,this.enableShapeUniforms=pe(this.outputShape.length);let t=e.filterHeight,n=e.filterWidth,o=t-1-e.padInfo.top,s=n-1-e.padInfo.left;this.userCode=`
      const ivec2 pads = ivec2(${o}, ${s});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d1 = coords[3];

        ivec2 dyCorner = ivec2(coords[1], coords[2]) - pads;
        int dyRCorner = dyCorner.x;
        int dyCCorner = dyCorner.y;

        vec4 result = vec4(0.);
        for (int wR = 0; wR < ${t}; wR++) {
          float dyR = float(dyRCorner + wR) / strides[0];
          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);
          int wRPerm = ${t} - 1 - wR;

          for (int wC = 0; wC < ${n}; wC++) {
            int wCPerm = ${n} - 1 - wC;

            float dyC = float(dyCCorner + wC) / strides[1];
            bool idyCVal = (dyC >= 0.0) && (dyC < ${e.outWidth}.0)
              && (fract(dyC) == 0.0);
            int idyC = int(dyC);

            float dyC2 = float(dyCCorner + wC + 1) / strides[1];
            bool idyCVal2 = (dyC2 >= 0.0) && (dyC2 < ${e.outWidth}.0)
              && (fract(dyC2) == 0.0);
            int idyC2 = int(dyC2);

            if (idyCVal && idyCVal2) {
              for (int d2 = 0; d2 < ${e.outChannels}; d2 += 2) {
                vec4 wValue = getW(wRPerm, wCPerm, d1, d2);
                vec4 dySample = getDy(batch, idyR, idyC, d2);
                vec4 dySample2 = (idyC / 2 == idyC2 / 2) ?
                  dySample : getDy(batch, idyR, idyC2, d2);

                vec2 dyValue = mod(float(idyC), 2.) == 0. ?
                  dySample.xy : dySample.zw;
                result.xy += vec2(dot(dyValue, wValue.xy),
                  dot(dyValue, wValue.zw));

                dyValue = mod(float(idyC2), 2.) == 0. ?
                  dySample2.xy : dySample2.zw;
                result.zw += vec2(dot(dyValue, wValue.xy),
                  dot(dyValue, wValue.zw));
              }
            } else if (idyCVal) {
              for (int d2 = 0; d2 < ${e.outChannels}; d2 += 2) {
                vec4 wValue = getW(wRPerm, wCPerm, d1, d2);
                vec4 dySample = getDy(batch, idyR, idyC, d2);
                vec2 dyValue = mod(float(idyC), 2.) == 0. ?
                  dySample.xy : dySample.zw;
                result.xy += vec2(dot(dyValue, wValue.xy),
                  dot(dyValue, wValue.zw));
              }
            } else if (idyCVal2) {
              for (int d2 = 0; d2 < ${e.outChannels}; d2 += 2) {
                vec4 wValue = getW(wRPerm, wCPerm, d1, d2);
                vec4 dySample = getDy(batch, idyR, idyC2, d2);
                vec2 dyValue = mod(float(idyC2), 2.) == 0. ?
                  dySample.xy : dySample.zw;
                result.zw += vec2(dot(dyValue, wValue.xy),
                  dot(dyValue, wValue.zw));
              }
            }
          }
        }
        setOutput(result);
      }
    `}};function pD(r){let{inputs:e,backend:t,attrs:n}=r,{dy:o,filter:s}=e,{inputShape:i,strides:u,pad:l,dataFormat:a,dimRoundingMode:c}=n,p=C.convertConv2DDataFormat(a),m=C.computeConv2DInfo(i,s.shape,u,1,l,c,!1,p);if(S().getBool("WEBGL_PACK_CONV2DTRANSPOSE")&&p==="channelsLast"){let d=[[m.strideHeight,m.strideWidth]],f=new Ec(m);return t.runWebGLProgram(f,[o,s],"float32",d)}else{let d=new _c(m);return t.runWebGLProgram(d,[o,s],"float32")}}var XI={kernelName:ln,backendName:"webgl",kernelFunc:pD};function mD(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,filter:s}=e,{strides:i,pad:u,dilations:l}=n,a=C.computeConv3DInfo(o.shape,s.shape,i,l,u),c=new yc(a);return t.runWebGLProgram(c,[o,s],"float32")}var YI={kernelName:Ms,backendName:"webgl",kernelFunc:mD};function dD(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,dy:s}=e,{strides:i,pad:u,filterShape:l}=n,a=C.computeConv3DInfo(o.shape,l,i,1,u),c=new kc(a);return t.runWebGLProgram(c,[o,s],"float32")}var QI={kernelName:Os,backendName:"webgl",kernelFunc:dD};function fD(r){let{inputs:e,backend:t,attrs:n}=r,{dy:o,filter:s}=e,{pad:i,strides:u,inputShape:l}=n,a=C.computeConv3DInfo(l,s.shape,u,1,i),c=new Tc(a);return t.runWebGLProgram(c,[o,s],"float32")}var ZI={kernelName:Bs,backendName:"webgl",kernelFunc:fD};var hD=Wt+`
  return cos(x);
`,gD=`
  vec4 result = cos(x);
  bvec4 isNaN = isnan(x);
  ${kt}
  return result;
`,xD=z({opSnippet:hD,packedOpSnippet:gD}),JI={kernelName:"Cos",backendName:"webgl",kernelFunc:xD};var bD=`
  float e2x = exp(-x);
  return (e2x + 1.0 / e2x) / 2.0;
`,yD=z({opSnippet:bD}),ev={kernelName:uu,backendName:"webgl",kernelFunc:yD};var Rc=class{constructor(e,t,n,o,s){this.variableNames=["Image","Boxes","BoxInd"],this.outputShape=[];let[i,u,l,a]=e,[c]=t,[p,m]=n;this.outputShape=[c,p,m,a];let d=o==="bilinear"?1:0,[f,h]=[`${u-1}.0`,`${l-1}.0`],[g,x,y]=p>1?[`${(u-1)/(p-1)}`,"(y2-y1) * height_ratio",`y1*${f} + float(y)*(height_scale)`]:["0.0","0.0",`0.5 * (y1+y2) * ${f}`],[w,I,_]=m>1?[`${(l-1)/(m-1)}`,"(x2-x1) * width_ratio",`x1*${h} + float(x)*(width_scale)`]:["0.0","0.0",`0.5 * (x1+x2) * ${h}`];this.userCode=`
      const float height_ratio = float(${g});
      const float width_ratio = float(${w});
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int y = coords[1];
        int x = coords[2];
        int d = coords[3];

        // get box vals
        float y1 = getBoxes(b,0);
        float x1 = getBoxes(b,1);
        float y2 = getBoxes(b,2);
        float x2 = getBoxes(b,3);

        // get image in batch index
        int bInd = round(getBoxInd(b));
        if(bInd < 0 || bInd >= ${i}) {
          return;
        }

        float height_scale = ${x};
        float width_scale = ${I};

        float in_y = ${y};
        if( in_y < 0.0 || in_y > ${f} ) {
          setOutput(float(${s}));
          return;
        }
        float in_x = ${_};
        if( in_x < 0.0 || in_x > ${h} ) {
          setOutput(float(${s}));
          return;
        }

        vec2 sourceFracIndexCR = vec2(in_x,in_y);
        if(${d} == 1) {
          // Compute the four integer indices.
          ivec2 sourceFloorCR = ivec2(sourceFracIndexCR);
          ivec2 sourceCeilCR = ivec2(ceil(sourceFracIndexCR));

          float topLeft = getImage(b, sourceFloorCR.y, sourceFloorCR.x, d);
          float bottomLeft = getImage(b, sourceCeilCR.y, sourceFloorCR.x, d);
          float topRight = getImage(b, sourceFloorCR.y, sourceCeilCR.x, d);
          float bottomRight = getImage(b, sourceCeilCR.y, sourceCeilCR.x, d);

          vec2 fracCR = sourceFracIndexCR - vec2(sourceFloorCR);

          float top = topLeft + (topRight - topLeft) * fracCR.x;
          float bottom = bottomLeft + (bottomRight - bottomLeft) * fracCR.x;
          float newValue = top + (bottom - top) * fracCR.y;
          setOutput(newValue);
        } else {
          // Compute the coordinators of nearest neighbor point.
          ivec2 sourceNearestCR = ivec2(floor(
            sourceFracIndexCR + vec2(0.5,0.5)));
          float newValue = getImage(b, sourceNearestCR.y, sourceNearestCR.x, d);
          setOutput(newValue);
        }
      }
    `}};var CD=r=>{let{inputs:e,backend:t,attrs:n}=r,{image:o,boxes:s,boxInd:i}=e,{cropSize:u,method:l,extrapolationValue:a}=n,c=new Rc(o.shape,s.shape,u,l,a);return t.runWebGLProgram(c,[o,s,i],"float32")},tv={kernelName:cn,backendName:"webgl",kernelFunc:CD};var zn;(function(r){r.Prod="*",r.Sum="+"})(zn||(zn={}));var Ya=class{constructor(e,t,n,o){this.op=e,this.outputShape=t,this.variableNames=["x"],this.customUniforms=[{name:"index",type:"float"}];let s=this.outputShape.length,i=this.op===zn.Prod?"1.0":"0.0",u=n?i:`getX(${rv(s,"coords",this.op)})`,l=this.outputShape[this.outputShape.length-1],a="",c="";n?(a=o?`end != ${l-1}`:"end != 0",c=o?"end + 1":"end - 1"):(a=o?`end + pow2 < ${l}`:"end >= pow2",c=o?"end + pow2":"end - pow2"),this.userCode=`
      void main() {
        ${J(s)} coords = getOutputCoords();
        int end = ${nv(s,"coords",this.op)};
        float val = ${u};
        int pow2 = int(pow(2.0, index));
        if (${a}) {
          int idx = ${c};
          ${nv(s,"coords",this.op)} = idx;
          val ${this.op}= getX(${rv(s,"coords",this.op)});
        }
        setOutput(val);
      }
    `}};function rv(r,e,t){if(r===1)return`${e}`;if(r===2)return`${e}.x, ${e}.y`;if(r===3)return`${e}.x, ${e}.y, ${e}.z`;if(r===4)return`${e}.x, ${e}.y, ${e}.z, ${e}.w`;throw new Error(`Cumulative ${t} for rank ${r} is not yet supported`)}function nv(r,e,t){if(r===1)return`${e}`;if(r===2)return`${e}.y`;if(r===3)return`${e}.z`;if(r===4)return`${e}.w`;throw new Error(`Cumulative ${t} for rank ${r} is not yet supported`)}function Nc(r,e,t,n,o,s){let i=e.shape.length,u=C.getAxesPermutation([n],i),l=e;u!=null&&(l=ye({inputs:{x:e},backend:t,attrs:{perm:u}}));let a=C.getInnerMostAxes(1,i)[0];if(a!==i-1)throw new Error(`WebGL cumprod shader expects an inner-most axis=${e.shape.length-1} but got axis=${n}`);let c=l.shape[a],p=Ne({inputs:{x:l},backend:t});for(let m=0;m<=Math.ceil(Math.log2(c))-1;m++){let d=new Ya(r,l.shape,!1,s),f=[[m]],h=p;p=t.runWebGLProgram(d,[p],p.dtype,f),t.disposeIntermediateTensorInfo(h)}if(o){let m=new Ya(r,l.shape,o,s),d=p;p=t.runWebGLProgram(m,[p],p.dtype),t.disposeIntermediateTensorInfo(d)}if(u!=null){let m=C.getUndoAxesPermutation(u),d=ye({inputs:{x:p},backend:t,attrs:{perm:m}});return t.disposeIntermediateTensorInfo(p),t.disposeIntermediateTensorInfo(l),d}return p}function wD(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{axis:s,exclusive:i,reverse:u}=n;return Nc(zn.Prod,o,t,s,i,u)}var ov={kernelName:Ls,backendName:"webgl",kernelFunc:wD};function ID(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{axis:s,exclusive:i,reverse:u}=n;return Nc(zn.Sum,o,t,s,i,u)}var sv={kernelName:Us,backendName:"webgl",kernelFunc:ID};function vD(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,weights:s}=e,{size:i,binaryOutput:u}=n;if(o.shape.length===1){let l=t.readSync(o.dataId),a=t.readSync(s.dataId),c=Gl(l,a,s.dtype,s.shape,i);return t.makeTensorInfo([i],s.dtype,c)}else if(o.shape.length===2){let l=t.bufferSync(o),a=t.bufferSync(s),c=zC(l,a,i,u);return t.makeTensorInfo(c.shape,s.dtype,c.values)}throw new Error(`Error in denseBincount: input must be at most rank 2, but got rank${o.shape.length}.`)}var av={kernelName:lu,backendName:"webgl",kernelFunc:vD};var Ac=class{constructor(e,t,n){this.variableNames=["x"],this.outputShape=[],this.outputShape=e,this.blockSize=t,this.dataFormat=n,this.userCode=`
    void main() {
      ivec4 coords = getOutputCoords();
      int b = coords[0];
      int h = ${this.getHeightCoordString()};
      int w = ${this.getWidthCoordString()};
      int d = ${this.getDepthCoordString()};

      int in_h = h / ${t};
      int offset_h = imod(h, ${t});
      int in_w = w / ${t};
      int offset_w = imod(w, ${t});
      int offset_d = (offset_h * ${t} + offset_w) *
        ${this.getOutputDepthSize()};
      int in_d = d + offset_d;

      float result = ${this.getInputSamplingString()};
      setOutput(result);
    }
  `}getHeightCoordString(){return this.dataFormat==="NHWC"?"coords[1]":"coords[2]"}getWidthCoordString(){return this.dataFormat==="NHWC"?"coords[2]":"coords[3]"}getDepthCoordString(){return this.dataFormat==="NHWC"?"coords[3]":"coords[1]"}getOutputDepthSize(){return this.dataFormat==="NHWC"?this.outputShape[3]:this.outputShape[1]}getInputSamplingString(){return this.dataFormat==="NHWC"?"getX(b, in_h, in_w, in_d)":"getX(b, in_d, in_h, in_w)"}};function SD(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{blockSize:s,dataFormat:i}=n,u=o.shape[0],l=i==="NHWC"?o.shape[1]:o.shape[2],a=i==="NHWC"?o.shape[2]:o.shape[3],c=i==="NHWC"?o.shape[3]:o.shape[1],p=l*s,m=a*s,d=c/(s*s),f=i==="NHWC"?[u,p,m,d]:[u,d,p,m],h=new Ac(f,s,i);return t.runWebGLProgram(h,[o],o.dtype)}var iv={kernelName:Ws,backendName:"webgl",kernelFunc:SD};var hs=class{constructor(e,t=!1,n=null,o=!1,s=!1){this.variableNames=["x","W"],this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=pe(this.outputShape.length);let i=e.filterHeight,u=e.filterWidth,l=e.outChannels/e.inChannels,a="",c="";n&&(o?a=`float activation(float a) {
          float b = getPreluActivationWeightsAtOutCoords();
          ${n}
        }`:s?a=`float activation(float a) {
          float b = getLeakyreluAlphaAtOutCoords();
          ${n}
        }`:a=`
          float activation(float x) {
            ${n}
          }
        `,c="result = activation(result);");let p=t?"result += getBiasAtOutCoords();":"";t&&this.variableNames.push("bias"),o&&this.variableNames.push("preluActivationWeights"),s&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${a}

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        ivec2 xRCCorner = coords.yz * strides - pads;
        int d2 = coords.w;
        int d1 = d2 / ${l};
        int q = d2 - d1 * ${l};

        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // Convolve x(?, ?, d1) with w(:, :, d1, q) to get y(yR, yC, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        // TO DO(dsmilkov): Flatten the two for loops and vec4 the operations.
        for (int wR = 0; wR < ${i}; wR++) {
          int xR = xRCorner + wR * dilations[0];

          if (xR < 0 || xR >= inDims[0]) {
            continue;
          }

          for (int wC = 0; wC < ${u}; wC++) {
            int xC = xCCorner + wC * dilations[1];

            if (xC < 0 || xC >= inDims[1]) {
              continue;
            }

            float xVal = getX(batch, xR, xC, d1);
            float wVal = getW(wR, wC, d1, q);
            dotProd += xVal * wVal;
          }
        }

        float result = dotProd;
        ${p}
        ${c}
        setOutput(result);
      }
    `}};var gs=class{constructor(e,t=!1,n=null,o=!1,s=!1){this.variableNames=["x","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=pe(this.outputShape.length);let i=e.outChannels/e.inChannels,u=e.padInfo.left,l=e.strideWidth,a=e.dilationWidth,c=e.filterHeight,p=e.filterWidth,m=p,d=`
      int xR; int xC; int xCOffset;
      vec4 wTexel; vec4 previous; vec4 final;`;for(let x=0;x<p;x++)d+=`
          vec4 xTexelC${x*2};
          int xTexelC${x*2}Ready;
          vec4 xTexelC${x*2+1};
          int xTexelC${x*2+1}Ready;
          vec4 xC${x};`;d+=`
    for (int r = 0; r < ${c}; r++) {
      `;for(let x=0;x<p;x++)d+=`
          xTexelC${x*2} = vec4(0.0);
          xTexelC${x*2}Ready = 0;
          xTexelC${x*2+1} = vec4(0.0);
          xTexelC${x*2+1}Ready = 0;
          xC${x} = vec4(0.0);`;d+=`
        xR = xRCorner + r * dilations[0];
        if (xR >=0 && xR < inDims[0]) {
      `;for(let x=0;x<(m+1)/2;x++){let y=x*2;if(d+=`
          xC = xCCorner + ${y*a};
          `,l===1){if(y<p&&(u%2===1?(d+=`
                xCOffset = xC + 1;
                if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${y}Ready == 0) {
                  xTexelC${y} = getX(batch, xR, xCOffset, d1);

                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${y}.zw = vec2(0.0);
                  }
                  xTexelC${y}Ready = 1;
                }
              `,a===1&&y>0?d+=`
                xC${y} = vec4(xTexelC${y-2}.zw, xTexelC${y}.xy);
                `:d+=`
                  xCOffset = xC + 1 - 2;

                  if (xCOffset >= 0 && xCOffset < inDims[1]) {
                    previous = getX(batch, xR, xCOffset, d1);

                    // Need to manually clear unused channels in case
                    // we're reading from recycled texture.
                    if (xCOffset + 1 >= inDims[1]) {
                      previous.zw = vec2(0.0);
                    }

                    xC${y} = vec4(previous.zw, xTexelC${y}.xy);
                  } else {
                    xC${y} = vec4(0.0, 0.0, xTexelC${y}.xy);
                  }
                  `):d+=`
                if (xC >= 0 && xC < inDims[1] && xTexelC${y}Ready == 0) {
                  xTexelC${y} = getX(batch, xR, xC, d1);
                  if (xC + 1 >= inDims[1]) {
                    xTexelC${y}.zw = vec2(0.0);
                  }
                  xTexelC${y}Ready = 1;
                }

                xC${y} = xTexelC${y};
                `,y+1<p)){let w=u%2===0?b.nearestLargerEven(a):a;a%2===0&&u%2===1||a%2!==0&&u%2!==1?(d+=`
                  xCOffset = xC + imod(pads[1], 2) + ${w};

                  if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${y+1}Ready == 0) {
                    xTexelC${y+1} = getX(batch, xR, xCOffset, d1);

                    // Need to manually clear unused channels in case
                    // we're reading from recycled texture.
                    if (xCOffset + 1 >= inDims[1]) {
                      xTexelC${y+1}.zw = vec2(0.0);
                    }
                    xTexelC${y+1}Ready = 1;
                  }
                  `,a>1?d+=`
                    xCOffset -= 2;
                    if (xCOffset >= 0 && xCOffset < inDims[1]) {
                     previous = getX(batch, xR, xCOffset, d1);
                     xC${y+1} = vec4(previous.zw, xTexelC${y+1}.xy);
                    } else {
                     xC${y+1} = vec4(0.0, 0.0, xTexelC${y+1}.xy);
                    }
                    `:d+=`
                    xC${y+1} = vec4(xTexelC${y}.zw, xTexelC${y+1}.xy);
                    `):w===1?d+=`
                    xC${y+1} = xTexelC${y};
                    `:d+=`
                    xCOffset = xC + ${w};

                    if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${y+1}Ready == 0) {
                      xTexelC${y+1} = getX(batch, xR, xCOffset, d1);
                      if (xCOffset + 1 >= inDims[1]) {
                        xTexelC${y+1}.zw = vec2(0.0);
                      }
                      xTexelC${y+1}Ready = 1;
                    }

                    xC${y+1} = xTexelC${y+1};
                    `}}else y<p&&(u%2===1?(d+=`
                xCOffset = xC + 1 - strides[1];
                if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${y}Ready == 0) {
                  xTexelC${y} = getX(batch, xR, xCOffset, d1);
                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${y}.zw = vec2(0.0);
                  }
                  xTexelC${y}Ready = 1;
                }

                if(xC + 1 >= 0 && xC + 1 < inDims[1] && xTexelC${y+1}Ready == 0) {
                  xTexelC${y+1} = getX(batch, xR, xC + 1, d1);
                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xC + 2 >= inDims[1]) {
                    xTexelC${y+1}.zw = vec2(0.0);
                  }
                  xTexelC${y+1}Ready = 1;
                }

                xC${y} = vec4(xTexelC${y}.zw, xTexelC${y+1}.zw);
              `,y+1<p&&(d+=`
                  final = vec4(0.0);
                  xCOffset = xC + 1 + strides[1];
                  if(xCOffset >= 0 && xCOffset < inDims[1]) {
                    final = getX(batch, xR, xCOffset, d1);
                  }
                  xC${y+1} = vec4(xTexelC${y+1}.xy, final.xy);
                `)):(d+=`
                if(xC >= 0 && xC < inDims[1] && xTexelC${y}Ready == 0) {
                  xTexelC${y} = getX(batch, xR, xC, d1);
                  if (xC + 1 >= inDims[1]) {
                    xTexelC${y}.zw = vec2(0.0);
                  }
                  xTexelC${y}Ready = 1;
                }

                xCOffset = xC + strides[1];
                if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${y+1}Ready == 0) {
                  xTexelC${y+1} = getX(batch, xR, xCOffset, d1);
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${y+1}.zw = vec2(0.);
                  }
                  xTexelC${y+1}Ready = 1;
                }

                xC${y} = vec4(
                  xTexelC${y}.xy, xTexelC${y+1}.xy);
              `,y+1<p&&(d+=`
                  xC${y+1} = vec4(xTexelC${y}.zw, xTexelC${y+1}.zw);
                `)));y<p&&(d+=`
            wTexel = getW(r, ${y}, d1, q);
            dotProd += xC${y} * vec4(wTexel.xz, wTexel.xz);
          `,y+1<p&&(d+=`
              wTexel = getW(r, ${y+1}, d1, q);
              dotProd += xC${y+1} * vec4(wTexel.xz, wTexel.xz);
            `))}d+=`
    }
  `,d+=`
      }
    `;let f="",h="";n&&(o?f=`vec4 activation(vec4 a) {
          vec4 b = getPreluActivationWeightsAtOutCoords();
          ${n}
        }`:s?f=`vec4 activation(vec4 a) {
          vec4 b = getLeakyreluAlphaAtOutCoords();
          ${n}
        }`:f=`vec4 activation(vec4 x) {
          ${n}
        }`,h="result = activation(result);");let g=t?"result += getBiasAtOutCoords();":"";t&&this.variableNames.push("bias"),o&&this.variableNames.push("preluActivationWeights"),s&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${f}

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        ivec2 xRCCorner = coords.yz * strides - pads;
        int d2 = coords.w;
        int d1 = d2 / ${i};
        int q = d2 - d1 * ${i};
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        //intialize dotProd with a small epsilon seems to reduce GPU accuracy loss.
        vec4 dotProd = vec4(0.000000000000001);

        ${d}

        vec4 result = dotProd - vec4(0.000000000000001);
        ${g}
        ${h}
        setOutput(result);
      }
    `}};function _D(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,filter:s}=e,{strides:i,pad:u,dilations:l,dimRoundingMode:a}=n,c=l;c==null&&(c=[1,1]),b.assert(C.eitherStridesOrDilationsAreOne(i,c),()=>`Error in depthwiseConv2d: Either strides or dilations must be 1. Got strides ${i} and dilations '${c}'`);let p=C.computeConv2DInfo(o.shape,s.shape,i,c,u,a,!0),m;S().getBool("WEBGL_PACK_DEPTHWISECONV")&&p.strideWidth<=2&&p.outChannels/p.inChannels===1?m=new gs(p):m=new hs(p);let d=[[p.padInfo.top,p.padInfo.left],[p.strideHeight,p.strideWidth],[p.dilationHeight,p.dilationWidth],[p.inHeight,p.inWidth]];return t.runWebGLProgram(m,[o,s],"float32",d)}var uv={kernelName:Vs,backendName:"webgl",kernelFunc:_D};var $c=class{constructor(e){this.variableNames=["x","dy"],this.outputShape=e.filterShape;let t=e.strideHeight,n=e.strideWidth,o=e.padInfo.top,s=e.padInfo.left,i=e.outChannels/e.inChannels;this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int wR = coords.x;
        int wC = coords.y;
        int d1 = coords.z;
        int dm = coords.w;
        int d2 = d1 * ${i} + dm;

        float dotProd = 0.0;

        // TO DO: Vec4 over the batch size
        for (int b = 0; b < ${e.batchSize}; b++) {
          for (int yR = 0; yR < ${e.outHeight}; yR++) {
            int xR = wR + yR * ${t} - ${o};

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int yC = 0; yC < ${e.outWidth}; yC++) {
              int xC = wC + yC * ${n} - ${s};

              if (xC < 0 || xC >= ${e.inWidth}) {
                continue;
              }

              float dyValue = getDy(b, yR, yC, d2);
              float xValue = getX(b, xR, xC, d1);
              dotProd += (xValue * dyValue);
            }
          }
        }
        setOutput(dotProd);
      }
    `}},Fc=class{constructor(e){this.variableNames=["dy","W"],this.outputShape=e.inShape;let t=e.filterHeight,n=e.filterWidth,o=e.strideHeight,s=e.strideWidth,i=t-1-e.padInfo.top,u=n-1-e.padInfo.left,l=e.outChannels/e.inChannels;this.userCode=`
      const ivec2 pads = ivec2(${i}, ${u});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d1 = coords[3];
        ivec2 dyCorner = coords.yz - pads;
        int dyRCorner = dyCorner.x;
        int dyCCorner = dyCorner.y;

        float dotProd = 0.0;

        for (int wR = 0; wR < ${t}; wR++) {
          float dyR = float(dyRCorner + wR) / ${o}.0;

          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          int wRPerm = ${t} - 1 - wR;

          for (int wC = 0; wC < ${n}; wC++) {
            float dyC = float(dyCCorner + wC) / ${s}.0;

            if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            int wCPerm = ${n} - 1 - wC;

            // TO DO: Vec4 over the channelMul
            for (int dm = 0; dm < ${l}; dm++) {
              int d2 = d1 * ${l} + dm;
              float xValue = getDy(batch, idyR, idyC, d2);
              float wValue = getW(wRPerm, wCPerm, d1, dm);
              dotProd += xValue * wValue;
            }
          }
        }
        setOutput(dotProd);
      }
    `}};function kD(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,dy:s}=e,{strides:i,dilations:u,pad:l,dimRoundingMode:a,filterShape:c}=n,p=C.computeConv2DInfo(o.shape,c,i,u,l,a,!0),m=new $c(p);return t.runWebGLProgram(m,[o,s],"float32")}var lv={kernelName:ux,backendName:"webgl",kernelFunc:kD};function TD(r){let{inputs:e,backend:t,attrs:n}=r,{dy:o,filter:s}=e,{strides:i,dilations:u,pad:l,dimRoundingMode:a,inputShape:c}=n,p=C.computeConv2DInfo(c,s.shape,i,u,l,a,!0),m=new Fc(p);return t.runWebGLProgram(m,[o,s],"float32")}var cv={kernelName:lx,backendName:"webgl",kernelFunc:TD};var Dc=class{constructor(e){this.variableNames=["X"],this.outputShape=[e,e],this.userCode=`
      void main() {
          ivec2 coords = getOutputCoords();
          float val = coords[0] == coords[1] ? getX(coords[0]) : 0.0;
          setOutput(val);
      }
    `}};function ED(r){let{inputs:e,backend:t}=r,{x:n}=e,o=[...n.shape,...n.shape],s=b.sizeFromShape(n.shape),i=P({inputs:{x:n},backend:t,attrs:{shape:[s]}}),u=new Dc(s),l=t.runWebGLProgram(u,[i],i.dtype),a=P({inputs:{x:l},backend:t,attrs:{shape:o}});return t.disposeIntermediateTensorInfo(i),t.disposeIntermediateTensorInfo(l),a}var pv={kernelName:cu,backendName:"webgl",kernelFunc:ED};var Pc=class{constructor(e){this.variableNames=["x","W"],this.outputShape=e.outShape;let{inHeight:t,inWidth:n,padInfo:o,strideHeight:s,strideWidth:i,filterHeight:u,filterWidth:l,dilationHeight:a,dilationWidth:c}=e,{top:p,left:m}=o;this.userCode=`
      const ivec2 strides = ivec2(${s}, ${i});
      const ivec2 pads = ivec2(${p}, ${m});
      const float neg_infinity = -3.4e38;

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        int d1 = coords.w;
        ivec2 outTopLeftCorner =
            coords.yz * strides - pads;
        int hBeg = outTopLeftCorner.x;
        int wBeg = outTopLeftCorner.y;

        float curVal = neg_infinity;
        for (int h = 0; h < ${u}; h++) {
          int hIn = hBeg + h * ${a};

          if (hIn >= 0 && hIn < ${t}) {
            for (int w = 0; w < ${l}; w++) {
              int wIn = wBeg + w * ${c};

              if (wIn >= 0 && wIn < ${n}) {
                float xVal = getX(batch, hIn, wIn, d1);
                float wVal = getW(h, w, d1);

                float val = xVal + wVal;
                if (val > curVal) {
                  curVal = val;
                }
              }
            }
          }
        }

        float result = curVal;
        setOutput(result);
      }
    `}};function RD(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,filter:s}=e,{strides:i,pad:u,dilations:l}=n,a=C.computeDilation2DInfo(o.shape,s.shape,i,u,"NHWC",l),c,p=new Pc(a);c=t.runWebGLProgram(p,[o,s],"float32");let m=P({inputs:{x:c},backend:t,attrs:{shape:a.outShape}});return t.disposeIntermediateTensorInfo(c),m}var mv={kernelName:Gs,backendName:"webgl",kernelFunc:RD};function ND(r){let{inputs:e,backend:t,attrs:n}=r,{equation:o}=n,s=e,{allDims:i,summedDims:u,idDims:l}=C.decodeEinsumEquation(o,s.length);C.checkEinsumDimSizes(i.length,l,s);let{path:a,steps:c}=C.getEinsumComputePath(u,l),p=c.length,m=null,d=i.length,f=[];for(let h=0;h<p;++h){for(let g of c[h]){let{permutationIndices:x,expandDims:y}=C.getEinsumPermutation(d,l[g]),w;C.isIdentityPermutation(x)?w=s[g]:(w=ye({inputs:{x:s[g]},backend:t,attrs:{perm:x}}),f.push(w));let I=w.shape.slice();for(let _=0;_<y.length;++_)I.splice(y[_],0,1);b.arraysEqual(w.shape,I)||(w=P({inputs:{x:w},backend:t,attrs:{shape:I}}),f.push(w)),m===null?m=w:(m=ja({inputs:{a:w,b:m},backend:t}),f.push(m))}h<p-1&&(a[h]>=0&&(m=Wn({inputs:{x:m},backend:t,attrs:{axis:a[h]-(i.length-d),keepDims:!1}}),f.push(m)),d--)}for(let h of f)h!==m&&t.disposeIntermediateTensorInfo(h);return m}var dv={kernelName:pu,backendName:"webgl",kernelFunc:ND};var AD="return (x >= 0.0) ? x : (exp(x) - 1.0);",$D=`
  vec4 result;

  result.r = (x.r >= 0.0) ? x.r : (exp(x.r) - 1.0);
  result.g = (x.g >= 0.0) ? x.g : (exp(x.g) - 1.0);
  result.b = (x.b >= 0.0) ? x.b : (exp(x.b) - 1.0);
  result.a = (x.a >= 0.0) ? x.a : (exp(x.a) - 1.0);

  return result;
`,FD=z({opSnippet:AD,packedOpSnippet:$D}),fv={kernelName:"Elu",backendName:"webgl",kernelFunc:FD};var DD="return (b >= 0.0) ? a : a * (b + 1.0);",PD=`
  vec4 bGTEZero = vec4(greaterThanEqual(b, vec4(0.)));
  return (bGTEZero * a) + ((vec4(1.0) - bGTEZero) * (a * (b + vec4(1.0))));
`,MD=r=>{let{inputs:e,backend:t}=r,{dy:n,y:o}=e,s=S().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new _t(PD,n.shape,o.shape):new ht(DD,n.shape,o.shape);return t.runWebGLProgram(s,[n,o],n.dtype)},hv={kernelName:zs,backendName:"webgl",kernelFunc:MD};var OD=`
  return vec4(equal(a, b));
`,BD="return float(a == b);",LD=le({opSnippet:BD,packedOpSnippet:OD,dtype:"bool",cpuKernelImpl:XC}),gv={kernelName:ho,backendName:"webgl",kernelFunc:LD};var UD=`
  // Error function is calculated approximately with elementary function.
  // See "Handbook of Mathematical Functions with Formulas,
  // Graphs, and Mathematical Tables", Abramowitz and Stegun.
  float p = ${C.ERF_P};
  float a1 = ${C.ERF_A1};
  float a2 = ${C.ERF_A2};
  float a3 = ${C.ERF_A3};
  float a4 = ${C.ERF_A4};
  float a5 = ${C.ERF_A5};

  float sign = sign(x);
  x = abs(x);
  float t = 1.0 / (1.0 + p * x);
  return sign * (1.0 - (((((a5*t + a4)*t) + a3)*t + a2)*t + a1)*t*exp(-x*x));
`,WD=z({opSnippet:UD}),xv={kernelName:"Erf",backendName:"webgl",kernelFunc:WD};var VD=Wt+`
  return exp(x);
`,GD=`
  vec4 result = exp(x);
  bvec4 isNaN = isnan(x);
  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,xg=z({opSnippet:VD,packedOpSnippet:GD,cpuKernelImpl:YC,dtype:"float32"}),bv={kernelName:"Exp",backendName:"webgl",kernelFunc:xg};function Mc(r){let{inputs:e,attrs:t,backend:n}=r,{dim:o}=t,{input:s}=e,i=s.shape.length,u=s.shape.slice(),l=o;return o<0&&(b.assert(-(i+1)<=o,()=>`Axis must be in the interval [${-(i+1)}, ${i}]`),l=i+o+1),u.splice(l,0,1),P({inputs:{x:s},backend:n,attrs:{shape:u}})}var yv={kernelName:go,backendName:"webgl",kernelFunc:Mc};var Cv="return exp(x) - 1.0;",zD=z({opSnippet:Cv,packedOpSnippet:Cv,cpuKernelImpl:QC}),wv={kernelName:xo,backendName:"webgl",kernelFunc:zD};var Qa=class{constructor(e,t,n){this.variableNames=["real","imag"];let o=t[1];this.outputShape=t;let s=n?`2.0 * ${Math.PI}`:`-2.0 * ${Math.PI}`,i=n?`${o}.0`:"1.0",u;if(e==="real")u="return real * expR - imag * expI;";else if(e==="imag")u="return real * expI + imag * expR;";else throw new Error(`FFT component must be either "real" or "imag", got ${e}.`);this.userCode=`
      const float exponentMultiplier = ${s};

      float unaryOpComplex(float real, float expR, float imag, float expI) {
        ${u}
      }

      float mulMatDFT(int batch, int index) {
        float indexRatio = float(index) / float(${o});
        float exponentMultiplierTimesIndexRatio =
            exponentMultiplier * indexRatio;

        float result = 0.0;

        for (int i = 0; i < ${o}; i++) {
          // x = (-2|2 * PI / N) * index * i;
          float x = exponentMultiplierTimesIndexRatio * float(i);
          float expR = cos(x);
          float expI = sin(x);
          float real = getReal(batch, i);
          float imag = getImag(batch, i);

          result +=
              unaryOpComplex(real, expR, imag, expI) / ${i};
        }

        return result;
      }

      void main() {
        ivec2 coords = getOutputCoords();
        setOutput(mulMatDFT(coords[0], coords[1]));
      }
    `}};function Oc(r,e,t){let n=t.texData.get(r.dataId),o=b.sizeFromShape(r.shape),s=r.shape[r.shape.length-1],i=o/s,u=P({inputs:{x:r},backend:t,attrs:{shape:[i,s]}}),l=u.shape,a=new Qa("real",l,e),c=new Qa("imag",l,e),p=[{dataId:n.complexTensorInfos.real.dataId,dtype:n.complexTensorInfos.real.dtype,shape:l},{dataId:n.complexTensorInfos.imag.dataId,dtype:n.complexTensorInfos.imag.dtype,shape:l}],m=t.runWebGLProgram(a,p,"float32"),d=t.runWebGLProgram(c,p,"float32"),f=gt({inputs:{real:m,imag:d},backend:t});t.disposeIntermediateTensorInfo(m),t.disposeIntermediateTensorInfo(d);let h=P({inputs:{x:f},backend:t,attrs:{shape:r.shape}});return t.disposeIntermediateTensorInfo(u),t.disposeIntermediateTensorInfo(f),h}function qD(r){let{inputs:e,backend:t}=r,{input:n}=e;return Oc(n,!1,t)}var Iv={kernelName:"FFT",backendName:"webgl",kernelFunc:qD};var Bc=class{constructor(e,t){this.outputShape=[],this.customUniforms=[{name:"value",type:"float"}],this.variableNames=["x"],this.outputShape=e,this.userCode=`
      void main() {
        // Input can be obtained from uniform value.
        setOutput(value);
      }
    `}};function _r(r){let{backend:e,attrs:t}=r,{shape:n,value:o}=t,{dtype:s}=t;if(s=s||b.inferDtype(o),s==="string"){let i=b.getArrayFromDType(s,b.sizeFromShape(n));return i.fill(o),e.makeTensorInfo(n,s,i)}else{let i=new Bc(n,o),u=[[o]];return e.runWebGLProgram(i,[],s,u)}}var vv={kernelName:bo,backendName:"webgl",kernelFunc:_r};var Lc=class{constructor(e){this.variableNames=["Image"],this.outputShape=[];let t=e[2];this.outputShape=e,this.userCode=`
        void main() {
          ivec4 coords = getOutputCoords();
          int x = coords[2];

          int coordX = ${t} - x - 1;
          float outputValue;
          if(coordX >= 0 && coordX < ${t}) {
            outputValue = getImage(coords[0], coords[1], coordX, coords[3]);
          } else {
            outputValue = getImage(coords[0], coords[1], coords[2], coords[3]);
          }
          setOutput(outputValue);
        }
    `}};var Sv={kernelName:pn,backendName:"webgl",kernelFunc:({inputs:r,backend:e})=>{let{image:t}=r,n=e,o=new Lc(t.shape);return n.runWebGLProgram(o,[t],t.dtype)}};var _v="return floor(x);",KD=z({opSnippet:_v,packedOpSnippet:_v,cpuKernelImpl:ZC}),kv={kernelName:yo,backendName:"webgl",kernelFunc:KD};var jD=`
  float s = sign(a) * sign(b);
  int ia = round(a);
  int ib = round(b);
  if (ib != 0) {
    // Windows (D3D) wants guaranteed non-zero int division at compile-time.
    return float(idiv(ia, ib, s));
  } else {
    return NAN;
  }
`,XD=`
  ivec4 ia = round(a);
  ivec4 ib = round(b);
  bvec4 cond = notEqual(ib, ivec4(0));
  ivec4 result = ivec4(0);
  vec4 s = sign(a) * sign(b);

  // Windows (D3D) wants guaranteed non-zero int division at compile-time.
  if (cond[0]) {
    result[0] = idiv(ia[0], ib[0], s[0]);
  }
  if (cond[1]) {
    result[1] = idiv(ia[1], ib[1], s[1]);
  }
  if (cond[2]) {
    result[2] = idiv(ia[2], ib[2], s[2]);
  }
  if (cond[3]) {
    result[3] = idiv(ia[3], ib[3], s[3]);
  }
  return vec4(result);
`,YD=le({opSnippet:jD,packedOpSnippet:XD,dtype:"int32"}),Tv={kernelName:$r,backendName:"webgl",kernelFunc:YD};var Uc=class{constructor(e){this.variableNames=["A"];let t=we(),[n,o]=e;this.outputShape=e,this.userCode=`
      void main() {
        ivec3 coords = getOutputCoords();
        int texR = coords[0];
        int texC = coords[1];
        int depth = coords[2];
        vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${o}.0, ${n}.0);

        vec4 values = ${t.texture2D}(A, uv);
        float value;
        if (depth == 0) {
          value = values.r;
        } else if (depth == 1) {
          value = values.g;
        } else if (depth == 2) {
          value = values.b;
        } else if (depth == 3) {
          value = values.a;
        }

        setOutput(floor(value * 255.0 + 0.5));
      }
    `}};var Wc=class{constructor(e){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0;let t=we(),[n,o]=e;this.outputShape=e,this.userCode=`
      void main() {
        ivec3 coords = getOutputCoords();
        int texR = coords[0];
        int texC = coords[1];
        int depth = coords[2];

        vec4 result = vec4(0.);

        for(int row=0; row<=1; row++) {
          for(int col=0; col<=1; col++) {
            texC = coords[1] + row;
            depth = coords[2] + col;

            vec2 uv = (vec2(texC, texR) + halfCR) /
                       vec2(${o}.0, ${n}.0);
            vec4 values = ${t.texture2D}(A, uv);
            float value;
            if (depth == 0) {
              value = values.r;
            } else if (depth == 1) {
              value = values.g;
            } else if (depth == 2) {
              value = values.b;
            } else if (depth == 3) {
              value = values.a;
            }

            result[row * 2 + col] = floor(value * 255.0 + 0.5);
          }
        }

        ${t.output} = result;
      }
    `}};var Ev={kernelName:gx,backendName:"webgl",kernelFunc:QD},xs,bg=S().getBool("CANVAS2D_WILL_READ_FREQUENTLY_FOR_GPU");function QD(r){let{inputs:e,backend:t,attrs:n}=r,{pixels:o}=e,{numChannels:s}=n,i=typeof HTMLVideoElement<"u"&&o instanceof HTMLVideoElement,u=typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement,[l,a]=i?[o.videoWidth,o.videoHeight]:[o.width,o.height],c=[a,l],p=[a,l,s];if(u||i){let h=S().getBool("CANVAS2D_WILL_READ_FREQUENTLY_FOR_GPU");(xs==null||h!==bg)&&(bg=h,xs=document.createElement("canvas").getContext("2d",{willReadFrequently:bg})),xs.canvas.width=l,xs.canvas.height=a,xs.drawImage(o,0,0,l,a),o=xs.canvas}let m=t.makeTensorInfo(c,"int32");t.texData.get(m.dataId).usage=Ke.PIXELS,t.gpgpu.uploadPixelDataToTexture(t.getTexture(m.dataId),o);let d=S().getBool("WEBGL_PACK")?new Wc(p):new Uc(p),f=t.runWebGLProgram(d,[m],"int32");return t.disposeData(m.dataId),f}function ZD(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,filter:s,bias:i,preluActivationWeights:u}=e,{strides:l,pad:a,dataFormat:c,dilations:p,dimRoundingMode:m,activation:d,leakyreluAlpha:f}=n,h=C.convertConv2DDataFormat(c),g=C.computeConv2DInfo(o.shape,s.shape,l,p,a,m,!1,h),x,y=[],w=i!=null,I=u!=null,_=d==="leakyrelu",$=()=>{let F=[o,s],O=(B,H)=>{if(H==="NCHW"&&B.shape.length===1&&B.shape[0]!==1){let K=P({inputs:{x:B},backend:t,attrs:{shape:[B.shape[0],1,1]}});return y.push(K),K}return B};if(w&&F.push(O(i,c)),I&&F.push(O(u,c)),_){let B=t.makeTensorInfo([],"float32",b.createScalarValue(f,"float32"));F.push(B),y.push(B)}return F};if(g.filterHeight===1&&g.filterWidth===1&&g.dilationHeight===1&&g.dilationWidth===1&&g.strideHeight===1&&g.strideWidth===1&&(g.padInfo.type==="SAME"||g.padInfo.type==="VALID"))x=Ic({x:o,filter:s,convInfo:g,backend:t,bias:i,activation:d,preluActivationWeights:u,leakyreluAlpha:f});else if(g.strideWidth<=2&&h==="channelsLast"&&S().getBool("WEBGL_EXP_CONV")){let F=d?vr(d,!0):null,O=new fs(g,w,F,I,_),B=[[g.padInfo.top,g.padInfo.left],[g.strideHeight,g.strideWidth],[g.dilationHeight,g.dilationWidth],[g.inHeight,g.inWidth]],H=$();x=t.runWebGLProgram(O,H,"float32",B)}else if(S().getBool("WEBGL_CONV_IM2COL"))x=vc({x:o,filter:s,convInfo:g,backend:t,bias:i,activation:d,preluActivationWeights:u,leakyreluAlpha:f});else{let F=d?vr(d,!1):null,O=new ds(g,w,F,I,_),B=$();x=t.runWebGLProgram(O,B,"float32")}let A=P({inputs:{x},backend:t,attrs:{shape:g.outShape}});return y.push(x),y.forEach(F=>t.disposeIntermediateTensorInfo(F)),A}var Rv={kernelName:pa,backendName:"webgl",kernelFunc:ZD};function JD(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,filter:s,bias:i,preluActivationWeights:u}=e,{strides:l,pad:a,dilations:c,dimRoundingMode:p,activation:m,leakyreluAlpha:d}=n,f=[],h=c;h==null&&(h=[1,1]),b.assert(C.eitherStridesOrDilationsAreOne(l,h),()=>`Error in depthwiseConv2d: Either strides or dilations must be 1. Got strides ${l} and dilations '${h}'`);let g=C.computeConv2DInfo(o.shape,s.shape,l,h,a,p,!0),x=S().getBool("WEBGL_PACK_DEPTHWISECONV")&&g.strideWidth<=2&&g.outChannels/g.inChannels===1,y=m?vr(m,x):null,w=[o,s],I=i!=null,_=u!=null,$=m==="leakyrelu";if(I&&w.push(i),_&&w.push(u),$){let B=t.makeTensorInfo([],"float32",b.createScalarValue(d,"float32"));w.push(B),f.push(B)}let A;x?A=new gs(g,I,y,_,$):A=new hs(g,I,y,_,$);let F=[[g.padInfo.top,g.padInfo.left],[g.strideHeight,g.strideWidth],[g.dilationHeight,g.dilationWidth],[g.inHeight,g.inWidth]],O=t.runWebGLProgram(A,w,"float32",F);return f.forEach(B=>t.disposeIntermediateTensorInfo(B)),O}var Nv={kernelName:ma,backendName:"webgl",kernelFunc:JD};var Vc=class{constructor(e,t,n,o){this.sliceDim=e,this.strides=t,this.paramsShape=o,this.variableNames=["x","indices"],this.outputShape=n;let s=J(n.length),i=`
    int index;`;for(let u=0;u<this.sliceDim;u++)i+=`
          index = round(getIndices(coords[0], ${u}));
          out_of_bounds = out_of_bounds || index < 0;
          out_of_bounds = out_of_bounds || index >= ${this.paramsShape[u]};
          flattenIndex += index * ${this.strides[u]};`;this.userCode=`
         void main() {
          ${s} coords = getOutputCoords();
          int flattenIndex = 0;
          bool out_of_bounds = false;

          ${i}

          setOutput(out_of_bounds ? 0.0 : getX(flattenIndex, coords[1]));
        }
      `}};function eP(r){let{inputs:e,backend:t}=r,{params:n,indices:o}=e,s=o.shape,i=s[s.length-1],u=b.sizeFromShape(n.shape),[l,a,c,p]=C.prepareAndValidate(n,o),m=P({inputs:{x:o},backend:t,attrs:{shape:[a,i]}}),d=P({inputs:{x:n},backend:t,attrs:{shape:[b.sizeFromShape(n.shape)/c,c]}});if(t.shouldExecuteOnCPU([n,o])||n.dtype==="string"){let x=t.readSync(o.dataId),y=t.bufferSync(n),w=JC(x,y,n.dtype,a,i,c,p,n.shape,u);return t.makeTensorInfo(l,n.dtype,w.values)}let f=new Vc(i,p,[a,c],n.shape),h=t.runWebGLProgram(f,[d,m],d.dtype),g=P({inputs:{x:h},backend:t,attrs:{shape:l}});return t.disposeIntermediateTensorInfo(m),t.disposeIntermediateTensorInfo(d),t.disposeIntermediateTensorInfo(h),g}var Av={kernelName:qs,backendName:"webgl",kernelFunc:eP};var Gc=class{constructor(e,t){this.variableNames=["A","indices"],this.outputShape=t,this.rank=t.length;let n=J(this.rank),o=tP(e,2);this.userCode=`
      void main() {
        ${n} resRC = getOutputCoords();
        int index = int(getIndices(resRC.x, resRC.z));
        float inBounds = (index >= 0) && (index < ${e[2]}) ? 1.0 : 0.0;
        setOutput(inBounds * getA(${o}));
      }
    `}};function tP(r,e){let t=["resRC.x","resRC.y","resRC.z","resRC.w"],n=[];for(let o=0;o<r.length;o++)o===2?n.push("index"):n.push(`${t[o]}`);return n.join()}function yg(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,indices:s}=e,{axis:i,batchDims:u}=n,l=b.parseAxisParam(i,o.shape)[0];if(S().get("DEBUG")){let y=t.readSync(s.dataId),w=o.shape[l];for(let I=0;I<y.length;++I){let _=y[I];b.assert(_<=w-1&&_>=0,()=>`GatherV2: the index value ${_} is not in [0, ${w-1}]`)}}let a=C.segment_util.collectGatherOpShapeInfo(o,s,l,u),c=b.sizeFromShape(s.shape),p=[],m=P({inputs:{x:o},backend:t,attrs:{shape:[a.batchSize,a.outerSize,a.dimSize,a.sliceSize]}}),d=P({inputs:{x:s},backend:t,attrs:{shape:[a.batchSize,c/a.batchSize]}});p.push(m),p.push(d);let f=[a.batchSize,a.outerSize,c/a.batchSize,a.sliceSize];if(t.shouldExecuteOnCPU([o,s])||o.dtype==="string"){let y=t.bufferSync(d),w=t.bufferSync(m),I=ew(w,y,f);return p.forEach(_=>t.disposeIntermediateTensorInfo(_)),t.makeTensorInfo(a.outputShape,I.dtype,I.values)}let h=new Gc(m.shape,f),g=t.runWebGLProgram(h,[m,d],m.dtype);p.push(g);let x=P({inputs:{x:g},backend:t,attrs:{shape:a.outputShape}});return p.forEach(y=>t.disposeIntermediateTensorInfo(y)),x}var $v={kernelName:mu,backendName:"webgl",kernelFunc:yg};var rP="return float(a > b);",nP=`
  return vec4(greaterThan(a, b));
`,oP=le({opSnippet:rP,packedOpSnippet:nP,cpuKernelImpl:tw,dtype:"bool"}),Fv={kernelName:Fr,backendName:"webgl",kernelFunc:oP};var sP="return float(a >= b);",aP=`
  return vec4(greaterThanEqual(a, b));
`,iP=le({opSnippet:sP,packedOpSnippet:aP,dtype:"bool",cpuKernelImpl:rw}),Dv={kernelName:Co,backendName:"webgl",kernelFunc:iP};function uP(r){let{inputs:e,backend:t}=r,{input:n}=e;return Oc(n,!0,t)}var Pv={kernelName:cx,backendName:"webgl",kernelFunc:uP};var lP="return float(!isnan(x) && !isinf(x));",cP=z({opSnippet:lP,dtype:"bool"}),Mv={kernelName:fu,backendName:"webgl",kernelFunc:cP};var pP="return float(isinf(x));",mP=z({opSnippet:pP,dtype:"bool"}),Ov={kernelName:hu,backendName:"webgl",kernelFunc:mP};var dP="return float(isnan(x));",fP=z({opSnippet:dP,dtype:"bool"}),Bv={kernelName:gu,backendName:"webgl",kernelFunc:fP};var hP="return float(a < b);",gP=`
  return vec4(lessThan(a, b));
`,xP=le({opSnippet:hP,packedOpSnippet:gP,cpuKernelImpl:nw,dtype:"bool"}),Lv={kernelName:wo,backendName:"webgl",kernelFunc:xP};var bP="return float(a <= b);",yP=`
  return vec4(lessThanEqual(a, b));
`,CP=le({opSnippet:bP,packedOpSnippet:yP,cpuKernelImpl:ow,dtype:"bool"}),Uv={kernelName:Dr,backendName:"webgl",kernelFunc:CP};function wP(r){let{backend:e,attrs:t}=r,{start:n,stop:o,num:s}=t,i=sw(n,o,s);return e.makeTensorInfo([i.length],"float32",i)}var Wv={kernelName:Ks,backendName:"webgl",kernelFunc:wP};var IP=Wt+`
  return x < 0.0 ? 0./0. : log(x);
`,vP=`
  vec4 result = log(x);
  bvec4 isNaN = isnan(x);
  result.r = isNaN.r ? x.r : (x.r < 0.0 ? 0./0. : result.r);
  result.g = isNaN.g ? x.g : (x.g < 0.0 ? 0./0. : result.g);
  result.b = isNaN.b ? x.b : (x.b < 0.0 ? 0./0. : result.b);
  result.a = isNaN.a ? x.a : (x.a < 0.0 ? 0./0. : result.a);
  return result;
`,SP=z({opSnippet:IP,packedOpSnippet:vP,cpuKernelImpl:aw}),Vv={kernelName:"Log",backendName:"webgl",kernelFunc:SP};var _P=Wt+`
  return log(1.0 + x);
`,kP=z({opSnippet:_P}),Gv={kernelName:xu,backendName:"webgl",kernelFunc:kP};var TP="return float(a >= 1.0 && b >= 1.0);",EP=`
  return vec4(
    vec4(greaterThanEqual(a, vec4(1.0))) *
    vec4(greaterThanEqual(b, vec4(1.0))));
`,RP=le({opSnippet:TP,packedOpSnippet:EP,dtype:"bool"}),zv={kernelName:bu,backendName:"webgl",kernelFunc:RP};var NP="return float(!(x >= 1.0));",AP=z({opSnippet:NP}),Hv={kernelName:yu,backendName:"webgl",kernelFunc:AP};var $P="return float(a >= 1.0 || b >= 1.0);",FP=`
  return min(
    vec4(greaterThanEqual(a, vec4(1.0))) +
    vec4(greaterThanEqual(b, vec4(1.0))),
    vec4(1.0));
`,DP=le({opSnippet:$P,packedOpSnippet:FP,dtype:"bool"}),qv={kernelName:Cu,backendName:"webgl",kernelFunc:DP};var zc=class{constructor(e,t,n,o,s){this.variableNames=["x"],this.outputShape=[];let i=t,u=e[3]-1;this.outputShape=e;let l,a=`float(${n}) + float(${o}) * sum`;s===.5?l=`inversesqrt(${a})`:s===1?l=`1.0/(${a})`:l=`exp(log(${a}) * float(-${s}));`,this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int r = coords[1];
        int c = coords[2];
        int d = coords[3];
        float x = getX(b, r, c, d);
        float sum = 0.0;
        for (int j = -${i}; j <= ${i}; j++) {
          int idx = d + j;
          if (idx >= 0 && idx <=  ${u}) {
            float z = getX(b, r, c, idx);
            sum += z * z;
          }
        }
        float val = x * ${l};
        setOutput(val);
      }
    `}};var Hc=class{constructor(e,t,n,o,s){this.variableNames=["x"],this.outputShape=[],this.packedInputs=!0,this.packedOutput=!0;let i=t,u=e[3]-1;this.outputShape=e;let l,a=`float(${n}) + float(${o}) * sum`;s===.5?l=`inversesqrt(${a})`:s===1?l=`1.0/(${a})`:l=`exp(log(${a}) * float(-${s}));`,this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords.x;
        int r = coords.y;
        int c = coords.z;
        int d = coords.w;

        bool hasNextCol = d < ${this.outputShape[3]};
        bool hasNextRow = c < ${this.outputShape[2]};

        vec4 sum = vec4(0.);
        vec4 xFragAtOutputCoords = getX(b, r, c, d);

        vec4 xAtOutputCoords = vec4(
          getChannel(xFragAtOutputCoords, vec2(c, d)),
          hasNextCol ?
            getChannel(xFragAtOutputCoords, vec2(c, d + 1)) : 0.0,
          hasNextRow ?
            getChannel(xFragAtOutputCoords , vec2(c + 1, d)) : 0.0,
          (hasNextRow && hasNextCol) ?
            getChannel(xFragAtOutputCoords, vec2(c + 1, d + 1)) : 0.0
        );

        int firstChannel = d - ${i};
        vec2 cache = vec2(0.);
        if(firstChannel >= 0){
          vec4 firstChannelFrag = getX(b, r, c, firstChannel);
          cache.x = getChannel(firstChannelFrag, vec2(c, firstChannel));
            if(hasNextRow){
              cache.y = getChannel(firstChannelFrag, vec2(c + 1, firstChannel));
            }
        }

        ivec2 depth = ivec2(d, d + 1);
        for (int j = - ${i}; j <= ${i}; j++) {
          ivec2 idx = depth + j;
          bvec2 aboveLowerBound = greaterThanEqual(idx, ivec2(0));
          bvec2 belowUpperBound = lessThanEqual(idx, ivec2(${u}));

          bool depthInRange = aboveLowerBound.x && belowUpperBound.x;
          bool depthPlusOneInRange = aboveLowerBound.y && belowUpperBound.y;

          if(depthInRange || depthPlusOneInRange){
            vec4 z = vec4(0.);
            vec4 xFragAtCurrentDepth;
            z.xz = cache.xy;
            if(depthPlusOneInRange && hasNextCol){
              xFragAtCurrentDepth = idx.y != d ?
                getX(b, r, c, idx.y) : xFragAtOutputCoords;
              z.y = getChannel(xFragAtCurrentDepth, vec2(c, idx.y));
              if(hasNextRow){
                z.w = getChannel(xFragAtCurrentDepth, vec2(c + 1, idx.y));
              }
            }
            cache.xy = z.yw;
            sum += z * z;
          }
        }
        vec4 result = xAtOutputCoords * ${l};
        setOutput(result);
      }
    `}};var PP=r=>{let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{depthRadius:s,bias:i,alpha:u,beta:l}=n,a=S().getBool("WEBGL_PACK_NORMALIZATION")?new Hc(o.shape,s,i,u,l):new zc(o.shape,s,i,u,l);return t.runWebGLProgram(a,[o],o.dtype)},Kv={kernelName:"LRN",backendName:"webgl",kernelFunc:PP};var Kc=class{constructor(e,t,n,o,s){this.variableNames=["inputImage","outputImage","dy"],this.outputShape=[],this.outputShape=e,this.depth=e[3],this.depthRadius=t,this.bias=n,this.alpha=o,this.beta=s,this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int r = coords[1];
        int c = coords[2];

        float result = 0.0;
        for (int d = 0; d < ${this.depth}; ++d) {
          int depthBegin = int(max(0.0, float(d - ${t})));
          int depthEnd = int(min(float(${this.depth}),
              float(d + ${t} + 1)));

          const int MIN_DEPTH_BEGIN = 0;
          const int MAX_DEPTH_END = ${this.depth};

          float norm = 0.0;
          for (int k = MIN_DEPTH_BEGIN; k < MAX_DEPTH_END; ++k) {
            if (k < depthBegin){
              continue;
            }
            else if (k >= depthBegin && k < depthEnd) {
              norm += getInputImage(b, r, c, k) * getInputImage(b, r, c, k);
            }
            else {
              break;
            }
          }

          norm = float(${o}) * norm + float(${n});

          for(int k = MIN_DEPTH_BEGIN; k < MAX_DEPTH_END; ++k){
            if (k < depthBegin){
              continue;
            }
            else if (k >= depthBegin && k < depthEnd){
              float dyi = -2.0 * float(${o})
                * float(${s})
                * getInputImage(b, r, c, k) * getOutputImage(b, r, c, d)
                / norm;
              if (k == d) {
                dyi += pow(norm, -1.0 * ${s});
              }
              if (k == coords[3]) {
                dyi *= getDy(b, r, c, d);
                result += dyi;
              }
            }
            else {
              break;
            }
          }
      }
      setOutput(result);
      }
    `}};var MP=r=>{let{inputs:e,backend:t,attrs:n}=r,{x:o,y:s,dy:i}=e,{depthRadius:u,bias:l,alpha:a,beta:c}=n,p=new Kc(o.shape,u,l,a,c);return t.runWebGLProgram(p,[o,s,i],o.dtype)},jv={kernelName:js,backendName:"webgl",kernelFunc:MP};function Xv(r,e,t,n){let o=b.sizeFromShape(e),i=b.sizeFromShape(r.shape)/o,u=P({inputs:{x:r},attrs:{shape:[i,o]},backend:n}),l=Tt(u,r.dtype,"max",n),a=P({inputs:{x:l},attrs:{shape:t},backend:n});return n.disposeIntermediateTensorInfo(u),n.disposeIntermediateTensorInfo(l),a}function Cg(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{reductionIndices:s,keepDims:i}=n,u=o.shape.length,l=b.parseAxisParam(s,o.shape),a=l,c=C.getAxesPermutation(a,u),p=c!=null,m=t.shouldExecuteOnCPU([o]),d=o;if(p){if(m){let w=t.texData.get(d.dataId).values,I=new Array(u);for(let A=0;A<I.length;A++)I[A]=o.shape[c[A]];let _=Un(w,o.shape,o.dtype,c,I);d=t.makeTensorInfo(I,o.dtype);let $=t.texData.get(d.dataId);$.values=_}else d=Kr(o,c,t);a=C.getInnerMostAxes(a.length,u)}C.assertAxesAreInnerMostDims("max",a,u);let[f,h]=C.computeOutAndReduceShapes(d.shape,a),g=f;i&&(g=C.expandShapeToKeepDim(f,l));let x;if(m){let w=t.texData.get(d.dataId).values,I=iw(w,b.sizeFromShape(h),g,o.dtype);x=t.makeTensorInfo(g,o.dtype);let _=t.texData.get(x.dataId);_.values=I}else x=Xv(d,h,g,t);return p&&t.disposeIntermediateTensorInfo(d),x}var Yv={kernelName:"Max",backendName:"webgl",kernelFunc:Cg};var OP=cs+`
  return max(a, b);
`,BP=`
  vec4 result = vec4(max(a, b));
  bvec4 isNaNA = isnan(a);
  bvec4 isNaNB = isnan(b);
  bvec4 isNaN = bvec4(isNaNA.x || isNaNB.x, isNaNA.y || isNaNB.y, isNaNA.z || isNaNB.z, isNaNA.w || isNaNB.w);
  `+kt+`
  return result;
`,LP=le({opSnippet:OP,packedOpSnippet:BP,cpuKernelImpl:uw}),Qv={kernelName:Pr,backendName:"webgl",kernelFunc:LP};function UP(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e;sr(o,"maxPool");let{filterSize:s,strides:i,pad:u,dimRoundingMode:l}=n,a=1;b.assert(C.eitherStridesOrDilationsAreOne(i,a),()=>`Error in maxPool: Either strides or dilations must be 1. Got strides ${i} and dilations '${a}'`);let c=C.computePool2DInfo(o.shape,s,i,a,u,l);if(c.filterWidth===1&&c.filterHeight===1&&b.arraysEqual(c.inShape,c.outShape))return Ne({inputs:{x:o},backend:t});let p=new Xt(c,"max",!1);return t.runWebGLProgram(p,[o],o.dtype)}var Zv={kernelName:dn,backendName:"webgl",kernelFunc:UP};function WP(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{filterSize:s,strides:i,pad:u,dataFormat:l,dimRoundingMode:a}=n,c=[1,1,1],p=C.computePool3DInfo(o.shape,s,i,c,u,a,l),m=new jr(p,"max",!1);return t.runWebGLProgram(m,[o],o.dtype)}var Jv={kernelName:Iu,backendName:"webgl",kernelFunc:WP};var Xc=class{constructor(e){this.variableNames=["dy","maxPos"],this.outputShape=e.inShape;let t=e.strideHeight,n=e.strideWidth,o=e.dilationHeight,s=e.effectiveFilterHeight,i=e.effectiveFilterWidth,u=s-1-e.padInfo.top,l=i-1-e.padInfo.left,a=s*i-1;this.userCode=`
      const ivec2 pads = ivec2(${u}, ${l});

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];

        ivec2 dyRCCorner = coords.yz - pads;
        int dyRCorner = dyRCCorner.x;
        int dyCCorner = dyRCCorner.y;

        // Convolve dy(?, ?, d) with pos mask(:, :, d) to get dx(xR, xC, d).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${s};
          wR += ${o}) {
          float dyR = float(dyRCorner + wR) / ${t}.0;

          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          for (int wC = 0; wC < ${i}; wC++) {
            float dyC = float(dyCCorner + wC) / ${n}.0;

            if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            float dyValue = getDy(b, idyR, idyC, d);
            int maxPosValue = ${a} - int(getMaxPos(b, idyR, idyC, d));

            // Get the current value, check it against the value from the
            // position matrix.
            int curPosValue = wR * ${i} + wC;
            float mask = float(maxPosValue == curPosValue ? 1.0 : 0.0);

            dotProd += dyValue * mask;
          }
        }
        setOutput(dotProd);
      }
    `}},Yc=class{constructor(e){this.variableNames=["dy","maxPos"],this.outputShape=e.inShape;let t=e.strideDepth,n=e.strideHeight,o=e.strideWidth,s=e.dilationDepth,i=e.dilationHeight,u=e.dilationWidth,l=e.effectiveFilterDepth,a=e.effectiveFilterHeight,c=e.effectiveFilterWidth,p=l-1-e.padInfo.front,m=a-1-e.padInfo.top,d=c-1-e.padInfo.left,f=l*a*c-1;this.userCode=`
      const ivec3 pads = ivec3(${p}, ${m}, ${d});

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int ch = coords.u;

        ivec3 dyCorner = ivec3(coords.y, coords.z, coords.w) - pads;
        int dyDCorner = dyCorner.x;
        int dyRCorner = dyCorner.y;
        int dyCCorner = dyCorner.z;

        // Convolve dy(?, ?, ?, ch) with pos mask(:, :, :, d) to get
        // dx(xD, xR, xC, ch).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;

        for (int wD = 0; wD < ${l};
           wD += ${s}) {
          float dyD = float(dyDCorner + wD) / ${t}.0;

          if (dyD < 0.0 || dyD >= ${e.outDepth}.0 || fract(dyD) > 0.0) {
            continue;
          }
          int idyD = int(dyD);

          for (int wR = 0; wR < ${a};
              wR += ${i}) {
            float dyR = float(dyRCorner + wR) / ${n}.0;

            if (dyR < 0.0 || dyR >= ${e.outHeight}.0 ||
                fract(dyR) > 0.0) {
              continue;
            }
            int idyR = int(dyR);

            for (int wC = 0; wC < ${c};
                wC += ${u}) {
              float dyC = float(dyCCorner + wC) / ${o}.0;

              if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                  fract(dyC) > 0.0) {
                continue;
              }
              int idyC = int(dyC);

              float dyValue = getDy(batch, idyD, idyR, idyC, ch);
              int maxPosValue = ${f} -
                  int(getMaxPos(batch, idyD, idyR, idyC, ch));

              // Get the current value, check it against the value from the
              // position matrix.
              int curPosValue =
                  wD * ${a} * ${c} +
                  wR * ${c} + wC;
              float mask = float(maxPosValue == curPosValue ? 1.0 : 0.0);

              dotProd += dyValue * mask;
            }
          }
        }
        setOutput(dotProd);
      }
    `}};function VP(r){let{inputs:e,backend:t,attrs:n}=r,{dy:o,input:s}=e,i=s,{filterSize:u,strides:l,pad:a,dimRoundingMode:c}=n,p=[1,1,1],m=C.computePool3DInfo(i.shape,u,l,p,a,c),d=new jr(m,"max",!0),f=t.runWebGLProgram(d,[i],i.dtype),h=new Yc(m),g=t.runWebGLProgram(h,[o,f],i.dtype);return t.disposeIntermediateTensorInfo(f),g}var eS={kernelName:vu,backendName:"webgl",kernelFunc:VP};function GP(r){let{inputs:e,backend:t,attrs:n}=r,{dy:o,input:s,output:i}=e,u=s;sr([s,i],"maxPoolGrad");let{filterSize:l,strides:a,pad:c,dimRoundingMode:p}=n,m=C.computePool2DInfo(u.shape,l,a,1,c,p),d=!0,f=new Xt(m,"max",d),h=t.runWebGLProgram(f,[u],u.dtype),g=new Xc(m),x=t.runWebGLProgram(g,[o,h],u.dtype);return t.disposeIntermediateTensorInfo(h),x}var tS={kernelName:wu,backendName:"webgl",kernelFunc:GP};function rS(r,e,t,n){let o=new Xt(t,"max",!1),s=n.runWebGLProgram(o,[r],"float32");o=new Xt(t,"max",!0,!0,e);let i=n.runWebGLProgram(o,[r],"float32");return[s,i]}var nS={kernelName:Su,backendName:"webgl",kernelFunc:({inputs:r,attrs:e,backend:t})=>{let{x:n}=r,{filterSize:o,strides:s,pad:i,includeBatchInIndex:u}=e,l=t;b.assert(n.shape.length===4,()=>`Error in maxPool: input must be rank 4 but got rank ${n.shape.length}.`);let a=[1,1];b.assert(C.eitherStridesOrDilationsAreOne(s,a),()=>`Error in maxPool: Either strides or dilations must be 1. Got strides ${s} and dilations '${a}'`);let c=C.computePool2DInfo(n.shape,o,s,a,i),[p,m]=rS(n,u,c,l);return[p,m]}};function oS(r,e,t,n){let o=b.sizeFromShape(e),i=b.sizeFromShape(r.shape)/o,u=P({inputs:{x:r},attrs:{shape:[i,o]},backend:n}),l=Tt(u,"float32","mean",n),a=P({inputs:{x:l},attrs:{shape:t},backend:n});return n.disposeIntermediateTensorInfo(u),n.disposeIntermediateTensorInfo(l),a}var sS={kernelName:fn,backendName:"webgl",kernelFunc:({inputs:r,attrs:e,backend:t})=>{let{x:n}=r,{keepDims:o,axis:s}=e,i=t,u=n.shape.length,l=b.parseAxisParam(s,n.shape),a=l,c=C.getAxesPermutation(a,u),p=c!=null,m=i.shouldExecuteOnCPU([n]),d=[],f=n;if(p){if(m){let I=i.texData.get(f.dataId).values,_=new Array(u);for(let F=0;F<_.length;F++)_[F]=n.shape[c[F]];let $=Un(I,n.shape,n.dtype,c,_);f=i.makeTensorInfo(_,n.dtype);let A=i.texData.get(f.dataId);A.values=$}else f=Kr(n,c,i);d.push(f),a=C.getInnerMostAxes(a.length,u)}C.assertAxesAreInnerMostDims("sum",a,u);let[h,g]=C.computeOutAndReduceShapes(f.shape,a),x=h;o&&(x=C.expandShapeToKeepDim(h,l));let y=oS(f,g,x,i);for(let w of d)i.disposeIntermediateTensorInfo(w);return y}};function zP(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{axis:s,keepDims:i}=n,u=o.shape.length,l=b.parseAxisParam(s,o.shape),a=l,c=C.getAxesPermutation(a,u),p=o;c!=null&&(p=ye({inputs:{x:o},backend:t,attrs:{perm:c}}),a=C.getInnerMostAxes(a.length,o.shape.length)),C.assertAxesAreInnerMostDims("min",a,u);let[m,d]=C.computeOutAndReduceShapes(p.shape,a),f=b.sizeFromShape(d),h=P({inputs:{x:p},backend:t,attrs:{shape:[-1,f]}}),g=Tt(h,h.dtype,"min",t),x;if(i){let y=C.expandShapeToKeepDim(m,l);x=P({inputs:{x:g},backend:t,attrs:{shape:y}})}else x=P({inputs:{x:g},backend:t,attrs:{shape:m}});return t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(g),c!=null&&t.disposeIntermediateTensorInfo(p),x}var aS={kernelName:"Min",backendName:"webgl",kernelFunc:zP};var HP=cs+`
  return min(a, b);
`,qP=`
  vec4 result = vec4(min(a, b));
  bvec4 isNaNA = isnan(a);
  bvec4 isNaNB = isnan(b);
  bvec4 isNaN = bvec4(isNaNA.x || isNaNB.x, isNaNA.y || isNaNB.y, isNaNA.z || isNaNB.z, isNaNA.w || isNaNB.w);
  `+kt+`
  return result;
`,KP=le({opSnippet:HP,packedOpSnippet:qP,cpuKernelImpl:lw}),iS={kernelName:Io,backendName:"webgl",kernelFunc:KP};var Zc=class{constructor(e,t,n){this.variableNames=["x"],this.outputShape=t.map((c,p)=>c[0]+e[p]+c[1]);let o=e.length,s=J(o),i=t.map(c=>c[0]).join(","),u=t.map((c,p)=>c[0]+e[p]).join(","),l=["coords[0]","coords[1]","coords[2]","coords[3]"].slice(0,o),a=n==="reflect"?0:1;if(o===1){this.userCode=`
        int start = ${i};
        int end = ${u};

        void main() {
          int outC = getOutputCoords();
          if (outC < start) {
            outC = start * 2 - outC - ${a};
          } else if(outC >= end) {
            outC = (end - 1) * 2 - outC + ${a};
          }
          setOutput(getX(outC - start));
        }
      `;return}this.userCode=`
      ${s} start = ${s}(${i});
      ${s} end = ${s}(${u});

      void main() {
        ${s} outC = getOutputCoords();
        for (int i = 0; i < ${o}; i++) {
          if (outC[i] < start[i]) {
            outC[i] = start[i] * 2 - outC[i] - ${a};
          } else if(outC[i] >= end[i]) {
            outC[i] = (end[i] - 1) * 2 - outC[i] + ${a};
          }
        }
        ${s} coords = outC - start;
        setOutput(getX(${l}));
      }
    `}};var Jc=class{constructor(e,t,n){this.variableNames=["x"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=t.map((f,h)=>f[0]+e[h]+f[1]);let o=e.length,s=J(o),i=t.map(f=>f[0]).join(","),u=t.map((f,h)=>f[0]+e[h]).join(","),l=Re("rc",o),a=Re("source",o),c=`${l[o-1]} < ${this.outputShape[o-1]}`,p=o===1?"source":`vec2(${a.slice(-2).join()})`,m=n==="reflect"?0:1,d="";if(o===1){let f=`
        ${s} source = rc;
        if (source < start) {
          source = start * 2 - source - ${m};
        } else if (source >= end) {
          source = (end - 1) * 2 - source + ${m};
        }
        source -= start;
      `;d=`
        ${s} rc = outputLoc;
        ${f}
        result[0] = getChannel(getX(${a.join()}), ${p});
        ${l[o-1]} += 1;
        if(${c}) {
          ${f}
          result[1] = getChannel(getX(${a.join()}), ${p});
        }
      `}else{let f=`
        ${s} source = rc;
        ${s} lt = ${s}(lessThan(source, start));
        ${s} gte = ${s}(greaterThanEqual(source, end));
        ${s} orig = 1 - (lt + gte);
        source = orig * source +
                lt * (start * 2 - source - ${m}) +
                gte * ((end - 1) * 2 - source + ${m});
        source -= start;
      `;d=`
        ${s} rc = outputLoc;
        ${f}
        result[0] = getChannel(getX(${a.join()}), ${p});
        ${l[o-1]} += 1;
        if(${c}) {
          ${f}
          result[1] = getChannel(getX(${a.join()}), ${p});
        }
        rc = outputLoc;
        ${l[o-2]} += 1;
        if(${l[o-2]} < ${this.outputShape[o-2]}) {
          ${f}
          result[2] = getChannel(getX(${a.join()}), ${p});
          ${l[o-1]} += 1;
          if(${c}) {
            ${f}
            result[3] = getChannel(getX(${a.join()}), ${p});
          }
        }
      `}this.userCode=`
      const ${s} start = ${s}(${i});
      const ${s} end = ${s}(${u});

      void main() {
        ${s} outputLoc = getOutputCoords();
        vec4 result = vec4(0.);
        ${d}
        setOutput(result);
      }
    `}};var jP=({inputs:r,backend:e,attrs:t})=>{let{x:n}=r,{paddings:o,mode:s}=t,i=S().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new Jc(n.shape,o,s):new Zc(n.shape,o,s);return e.runWebGLProgram(i,[n],n.dtype)},uS={kernelName:hn,backendName:"webgl",kernelFunc:jP};var XP=`if (b == 0.0) return NAN;
  return mod(a, b);`,YP=`
  vec4 result = mod(a, b);
  bvec4 isNaN = equal(b, vec4(0.0));
  `+kt+`
  return result;
`,QP=le({opSnippet:XP,packedOpSnippet:YP}),lS={kernelName:"Mod",backendName:"webgl",kernelFunc:QP};var ep=class{constructor(e,t,n){this.variableNames=["probs"],this.customUniforms=[{name:"seed",type:"float"}],this.outputShape=[e,n],this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];

        float r = random(seed);
        float cdf = 0.0;

        for (int i = 0; i < ${t-1}; i++) {
          cdf += getProbs(batch, i);

          if (r < cdf) {
            setOutput(float(i));
            return;
          }
        }

        // If no other event happened, last event happened.
        setOutput(float(${t-1}));
      }
    `}};var ZP=`
if (a == b) {
  return 1.0;
};
return a / b;`,JP=`
  // vec4 one = vec4(equal(a, b));
  // return one + (vec4(1.0) - one) * a / b;
  vec4 result = a / b;
  if(a.x == b.x) {
    result.x = 1.;
  }
  if(a.y == b.y) {
    result.y = 1.;
  }
  if(a.z == b.z) {
    result.z = 1.;
  }
  if(a.w == b.w) {
    result.w = 1.;
  }

  return result;
`,Ig=le({opSnippet:ZP,packedOpSnippet:JP,checkOutOfBounds:!0}),cS={kernelName:fo,backendName:"webgl",kernelFunc:Ig};var pS="return a - b;",vg=le({opSnippet:pS,packedOpSnippet:pS,supportsComplex:!0,cpuKernelImpl:Nw}),mS={kernelName:"Sub",backendName:"webgl",kernelFunc:vg};function Sg(r){let{inputs:e,backend:t,attrs:n}=r,{logits:o}=e,{dim:s}=n,i=b.parseAxisParam([s],o.shape),u=Cg({inputs:{x:o},backend:t,attrs:{reductionIndices:i,keepDims:!1}}),l=C.expandShapeToKeepDim(u.shape,i),a=P({inputs:{x:u},backend:t,attrs:{shape:l}}),c=vg({inputs:{a:o,b:a},backend:t}),p=xg({inputs:{x:c},backend:t}),m=Wn({inputs:{x:p},backend:t,attrs:{axis:i,keepDims:!1}}),d=P({inputs:{x:m},backend:t,attrs:{shape:l}}),f=Ig({inputs:{a:p,b:d},backend:t});return t.disposeIntermediateTensorInfo(u),t.disposeIntermediateTensorInfo(a),t.disposeIntermediateTensorInfo(c),t.disposeIntermediateTensorInfo(p),t.disposeIntermediateTensorInfo(m),t.disposeIntermediateTensorInfo(d),f}var dS={kernelName:sa,backendName:"webgl",kernelFunc:Sg};function eM(r){let{inputs:e,backend:t,attrs:n}=r,{logits:o}=e,{numSamples:s,seed:i,normalized:u}=n,l=u?o:Sg({inputs:{logits:o},backend:t,attrs:{dim:o.shape.length-1}}),a=l.shape[0],c=l.shape[1],p=new ep(a,c,s),m=[[i]],d=t.runWebGLProgram(p,[l],"int32",m);return u||t.disposeIntermediateTensorInfo(l),d}var fS={kernelName:Xs,backendName:"webgl",kernelFunc:eM};var tM=Be+`
  return -x;
`,rM=`
  vec4 result = -x;
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`;function nM(r){let{inputs:e,backend:t}=r,{x:n}=e;if(t.shouldExecuteOnCPU([n])){let s=t.texData.get(n.dataId),[i,u]=pw(s.values,n.shape,n.dtype);return t.makeTensorInfo(u,n.dtype,i)}let o;return S().getBool("WEBGL_PACK_UNARY_OPERATIONS")?o=new ft(n.shape,rM):o=new ze(n.shape,tM),t.runWebGLProgram(o,[n],n.dtype)}var hS={kernelName:"Neg",backendName:"webgl",kernelFunc:nM};var oM=nr.nonMaxSuppressionV3Impl;function sM(r){C.warn("tf.nonMaxSuppression() in webgl locks the UI thread. Call tf.nonMaxSuppressionAsync() instead");let{inputs:e,backend:t,attrs:n}=r,{boxes:o,scores:s}=e,{maxOutputSize:i,iouThreshold:u,scoreThreshold:l}=n,a=t.readSync(o.dataId),c=t.readSync(s.dataId),{selectedIndices:p}=oM(a,c,i,u,l);return t.makeTensorInfo([p.length],"int32",new Int32Array(p))}var gS={kernelName:gn,backendName:"webgl",kernelFunc:sM};var aM=nr.nonMaxSuppressionV4Impl;function iM(r){C.warn("tf.nonMaxSuppression() in webgl locks the UI thread. Call tf.nonMaxSuppressionAsync() instead");let{inputs:e,backend:t,attrs:n}=r,{boxes:o,scores:s}=e,{maxOutputSize:i,iouThreshold:u,scoreThreshold:l,padToMaxOutputSize:a}=n,c=t.readSync(o.dataId),p=t.readSync(s.dataId),{selectedIndices:m,validOutputs:d}=aM(c,p,i,u,l,a);return[t.makeTensorInfo([m.length],"int32",new Int32Array(m)),t.makeTensorInfo([],"int32",new Int32Array([d]))]}var xS={kernelName:xn,backendName:"webgl",kernelFunc:iM};var uM=nr.nonMaxSuppressionV5Impl;function lM(r){C.warn("tf.nonMaxSuppression() in webgl locks the UI thread. Call tf.nonMaxSuppressionAsync() instead");let{inputs:e,backend:t,attrs:n}=r,{boxes:o,scores:s}=e,{maxOutputSize:i,iouThreshold:u,scoreThreshold:l,softNmsSigma:a}=n,c=t.readSync(o.dataId),p=t.readSync(s.dataId),m=i,d=u,f=l,h=a,{selectedIndices:g,selectedScores:x}=uM(c,p,m,d,f,h);return[t.makeTensorInfo([g.length],"int32",new Int32Array(g)),t.makeTensorInfo([x.length],"float32",new Float32Array(x))]}var bS={kernelName:bn,backendName:"webgl",kernelFunc:lM};var tp=class{constructor(e,t,n,o){this.variableNames=["indices"],this.outputShape=[e,t],this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int index = round(getIndices(coords.x));
        setOutput(mix(float(${o}), float(${n}),
                      float(index == coords.y)));
      }
    `}};var cM=r=>{let{inputs:e,backend:t,attrs:n}=r,{indices:o}=e,{dtype:s,depth:i,onValue:u,offValue:l}=n,a=b.sizeFromShape(o.shape),c=new tp(a,i,u,l),p=P({inputs:{x:o},backend:t,attrs:{shape:[a]}}),m=t.runWebGLProgram(c,[p],s);t.disposeIntermediateTensorInfo(p);let d=[...o.shape,i],f=P({inputs:{x:m},backend:t,attrs:{shape:d}});return t.disposeIntermediateTensorInfo(m),f},yS={kernelName:Ys,backendName:"webgl",kernelFunc:cM};function Za(r){let{inputs:e,backend:t}=r,{x:n}=e;if(n.dtype==="complex64"){let o=Sr({inputs:{input:n},backend:t}),s=Za({inputs:{x:o},backend:t}),i=Gn({inputs:{input:n},backend:t}),u=Za({inputs:{x:i},backend:t}),l=gt({inputs:{real:s,imag:u},backend:t});return t.disposeIntermediateTensorInfo(o),t.disposeIntermediateTensorInfo(s),t.disposeIntermediateTensorInfo(i),t.disposeIntermediateTensorInfo(u),l}else return _r({attrs:{shape:n.shape,dtype:n.dtype,value:n.dtype==="string"?"":0},backend:t})}var CS={kernelName:Do,backendName:"webgl",kernelFunc:Za};function wS(r){let{inputs:e,backend:t}=r,{x:n}=e;if(n.dtype==="string")throw new Error("onesLike is not supported under string dtype");if(n.dtype==="complex64"){let o=Sr({inputs:{input:n},backend:t}),s=wS({inputs:{x:o},backend:t}),i=Gn({inputs:{input:n},backend:t}),u=Za({inputs:{x:i},backend:t}),l=gt({inputs:{real:s,imag:u},backend:t});return t.disposeIntermediateTensorInfo(o),t.disposeIntermediateTensorInfo(s),t.disposeIntermediateTensorInfo(i),t.disposeIntermediateTensorInfo(u),l}else return _r({attrs:{shape:n.shape,dtype:n.dtype,value:1},backend:t})}var IS={kernelName:_u,backendName:"webgl",kernelFunc:wS};function pM(r){let{inputs:e,backend:t,attrs:n}=r,{axis:o}=n;if(e.length===1)return Mc({inputs:{input:e[0]},backend:t,attrs:{dim:o}});let s=e[0].shape,i=e[0].dtype;e.forEach(c=>{b.assertShapesMatch(s,c.shape,"All tensors passed to stack must have matching shapes"),b.assert(i===c.dtype,()=>"All tensors passed to stack must have matching dtypes")});let u=[],l=e.map(c=>{let p=Mc({inputs:{input:c},backend:t,attrs:{dim:o}});return u.push(p),p}),a=fg({inputs:l,backend:t,attrs:{axis:o}});return u.forEach(c=>t.disposeIntermediateTensorInfo(c)),a}var vS={kernelName:ku,backendName:"webgl",kernelFunc:pM};var rp=class{constructor(e,t,n){this.variableNames=["x"],this.customUniforms=[{name:"value",type:"float"}],this.outputShape=t.map((a,c)=>a[0]+e[c]+a[1]);let o=e.length,s=J(o),i=t.map(a=>a[0]).join(","),u=t.map((a,c)=>a[0]+e[c]).join(","),l=["coords[0]","coords[1]","coords[2]","coords[3]"].slice(0,o);if(o===1){this.userCode=`
        int start = ${i};
        int end = ${u};

        void main() {
          int outC = getOutputCoords();
          if (outC < start || outC >= end) {
            setOutput(value);
          } else {
            setOutput(getX(outC - start));
          }
        }
      `;return}this.userCode=`
      ${s} start = ${s}(${i});
      ${s} end = ${s}(${u});

      void main() {
        ${s} outC = getOutputCoords();
        if (any(lessThan(outC, start)) || any(greaterThanEqual(outC, end))) {
          setOutput(value);
        } else {
          ${s} coords = outC - start;
          setOutput(getX(${l}));
        }
      }
    `}};var np=class{constructor(e,t,n){this.variableNames=["x"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"value",type:"float"}],this.outputShape=t.map((h,g)=>h[0]+e[g]+h[1]);let o=e.length,s=J(o),i=t.map(h=>h[0]).join(","),u=t.map((h,g)=>h[0]+e[g]).join(","),l=Re("rc",o),a=Re("source",o),c=`${l[o-1]} < ${this.outputShape[o-1]}`,p=o===1?"source":`vec2(${a.slice(-2).join()})`,m=[`${s} rc = outputLoc;`,`${l[o-1]} += 1;
       if(${c}) {
      `,o===1?"":`}
       rc = outputLoc;
       ${l[o-2]} += 1;
       if(${l[o-2]} < ${this.outputShape[o-2]}) {`,o===1?"":`  ${l[o-1]} += 1;
         if(${c}) {`],d=o===1?"rc < start || rc >= end":"any(lessThan(rc, start)) || any(greaterThanEqual(rc, end))",f="";for(let h=0,g=o===1?2:4;h<g;h++)f+=`
        ${m[h]}
        if (${d}) {
          result[${h}] = float(value);
        } else {
          ${s} source = rc - start;
          result[${h}] = getChannel(getX(${a.join()}), ${p});
        }
      `;f+=o===1?"} ":"}}",this.userCode=`
      const ${s} start = ${s}(${i});
      const ${s} end = ${s}(${u});

      void main() {
        ${s} outputLoc = getOutputCoords();
        vec4 result = vec4(0.);
        ${f}
        setOutput(result);
      }
    `}};var _g=r=>{let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{paddings:s,constantValue:i}=n;if(b.sizeFromShape(o.shape)===0){let a=s.map((c,p)=>c[0]+o.shape[p]+c[1]);return _r({backend:t,attrs:{shape:a,value:i,dtype:o.dtype}})}let u=S().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new np(o.shape,s,i):new rp(o.shape,s,i),l=[[i]];return t.runWebGLProgram(u,[o],o.dtype,l)},SS={kernelName:Qs,backendName:"webgl",kernelFunc:_g};var mM=`
  if(a < 0.0 && floor(b) < b){
    return NAN;
  }
  if (b == 0.0) {
    return 1.0;
  }
  return (round(mod(b, 2.0)) != 1) ?
      pow(abs(a), b) : sign(a) * pow(abs(a), b);
`,dM=`
  // isModRound1 has 1 for components with round(mod(b, 2.0)) == 1, 0 otherwise.
  vec4 isModRound1 = vec4(equal(round(mod(b, 2.0)), ivec4(1)));
  vec4 multiplier = sign(a) * isModRound1 + (vec4(1.0) - isModRound1);
  vec4 result = multiplier * pow(abs(a), b);

  // Ensure that a^0 = 1, including 0^0 = 1 as this correspond to TF and JS
  bvec4 isExpZero = equal(b, vec4(0.0));
  result.r = isExpZero.r ? 1.0 : result.r;
  result.g = isExpZero.g ? 1.0 : result.g;
  result.b = isExpZero.b ? 1.0 : result.b;
  result.a = isExpZero.a ? 1.0 : result.a;

  bvec4 isNaN1 = lessThan(a, vec4(0.0));
  bvec4 isNaN2 = lessThan(floor(b), b);
  bvec4 isNaN = bvec4(isNaN1.x && isNaN2.x, isNaN1.y && isNaN2.y, isNaN1.z && isNaN2.z, isNaN1.w && isNaN2.w);
  `+kt+`
  return result;
`,fM=le({opSnippet:mM,packedOpSnippet:dM}),_S={kernelName:"Pow",backendName:"webgl",kernelFunc:fM};function hM(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{axis:s,keepDims:i}=n,u=o.shape.length,l=[],a=b.parseAxisParam(s,o.shape),c=a,p=C.getAxesPermutation(c,u),m=o;p!=null&&(m=ye({inputs:{x:o},backend:t,attrs:{perm:p}}),c=C.getInnerMostAxes(c.length,u),l.push(m)),C.assertAxesAreInnerMostDims("prod",c,u);let d;if(t.shouldExecuteOnCPU([m])){let f=t.texData.get(m.dataId).values,{outVals:h,outShape:g,outDtype:x}=dw(m.shape,m.dtype,f,c);d=t.makeTensorInfo(g,x,h)}else{let[f,h]=C.computeOutAndReduceShapes(m.shape,c),g=b.sizeFromShape(h),x=P({inputs:{x:m},backend:t,attrs:{shape:[-1,g]}}),y=An(o.dtype),w=Tt(x,y,"prod",t);d=P({inputs:{x:w},backend:t,attrs:{shape:f}}),l.push(x),l.push(w)}if(i){l.push(d);let f=C.expandShapeToKeepDim(d.shape,a);d=P({inputs:{x:d},backend:t,attrs:{shape:f}})}return l.forEach(f=>t.disposeIntermediateTensorInfo(f)),d}var kS={kernelName:So,backendName:"webgl",kernelFunc:hM};function gM(r){let{inputs:e,backend:t,attrs:n}=r,{paramsNestedSplits:o,paramsDenseValues:s,indices:i}=e,{outputRaggedRank:u}=n,l=o.map(x=>t.readSync(x.dataId)),a=o.map(x=>x.shape),c=t.readSync(s.dataId),p=t.readSync(i.dataId),[m,d,f]=fw(l,a,c,s.shape,s.dtype,p,i.shape,u),h=m.map(x=>t.makeTensorInfo([x.length],"int32",x)),g=t.makeTensorInfo(f,s.dtype,d);return h.concat([g])}var TS={kernelName:mx,backendName:"webgl",kernelFunc:gM};function xM(r){let{inputs:e,backend:t}=r,{starts:n,limits:o,deltas:s}=e,i=t.readSync(n.dataId),u=t.readSync(o.dataId),l=t.readSync(s.dataId),[a,c]=hw(i,n.shape,n.dtype,u,o.shape,l,s.shape),p=t.makeTensorInfo([a.length],"int32",a),m=t.makeTensorInfo([c.length],n.dtype,c);return[p,m]}var ES={kernelName:dx,backendName:"webgl",kernelFunc:xM};function bM(r){let{inputs:e,backend:t,attrs:n}=r,{shape:o,values:s,defaultValue:i,rowPartitionTensors:u}=e,{rowPartitionTypes:l}=n,a=t.readSync(o.dataId),c=t.readSync(s.dataId),p=t.readSync(i.dataId),m=u.map(g=>t.readSync(g.dataId)),d=u.map(g=>g.shape),[f,h]=gw(a,o.shape,c,s.shape,s.dtype,p,i.shape,m,d,l);return t.makeTensorInfo(f,s.dtype,h)}var RS={kernelName:fx,backendName:"webgl",kernelFunc:bM};var kg=r=>{let{backend:e,attrs:t}=r,{start:n,stop:o,step:s,dtype:i}=t,u=xw(n,o,s,i);return e.makeTensorInfo([u.length],i,u)},NS={kernelName:_o,backendName:"webgl",kernelFunc:kg};var yM="return 1.0 / x;",CM=z({opSnippet:yM}),AS={kernelName:Tu,backendName:"webgl",kernelFunc:CM};var wM=Be+`
  return (x < 0.0) ? 0.0 : x;
`,IM=`
  vec4 result = x * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,vM=z({opSnippet:wM,packedOpSnippet:IM}),$S={kernelName:ko,backendName:"webgl",kernelFunc:vM};var SM=Be+`
  return (x < 0.0) ? 0.0 : min(6.0, x);
`,_M=`
  vec4 result = min(x, vec4(6.)) * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,kM=z({opSnippet:SM,packedOpSnippet:_M}),FS={kernelName:Eo,backendName:"webgl",kernelFunc:kM};var op=class{constructor(e,t,n,o,s){this.variableNames=["A"],this.outputShape=[];let[i,u,l,a]=e;this.outputShape=[i,t,n,a];let c=[o&&t>1?u-1:u,o&&n>1?l-1:l],p=[o&&t>1?t-1:t,o&&n>1?n-1:n],m;s?m="(vec2(yRC) + vec2(0.5)) * effectiveInputOverOutputRatioRC - vec2(0.5)":m="vec2(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec2 effectiveInputOverOutputRatioRC = vec2(
          ${c[0]/p[0]},
          ${c[1]/p[1]});
      const vec2 inputShapeRC = vec2(${u}.0, ${l}.0);

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        ivec2 yRC = coords.yz;

        // Fractional source index.
        vec2 sourceFracIndexRC = ${m};

        // Compute the four integer indices.
        ivec2 sourceFloorRC = ivec2(max(sourceFracIndexRC, vec2(0.0)));
        ivec2 sourceCeilRC = ivec2(
          min(inputShapeRC - 1.0, ceil(sourceFracIndexRC)));

        float topLeft = getA(b, sourceFloorRC.x, sourceFloorRC.y, d);
        float bottomLeft = getA(b, sourceCeilRC.x, sourceFloorRC.y, d);
        float topRight = getA(b, sourceFloorRC.x, sourceCeilRC.y, d);
        float bottomRight = getA(b, sourceCeilRC.x, sourceCeilRC.y, d);

        vec2 fracRC = sourceFracIndexRC - vec2(sourceFloorRC);

        float top = topLeft + (topRight - topLeft) * fracRC.y;
        float bottom = bottomLeft + (bottomRight - bottomLeft) * fracRC.y;
        float newValue = top + (bottom - top) * fracRC.x;

        setOutput(newValue);
      }
    `}};var sp=class{constructor(e,t,n,o,s){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[];let[i,u,l,a]=e;this.outputShape=[i,t,n,a];let c=[o&&t>1?u-1:u,o&&n>1?l-1:l],p=[o&&t>1?t-1:t,o&&n>1?n-1:n],m;s?m="(vec3(yRC) + vec3(0.5)) * effectiveInputOverOutputRatioRC - vec3(0.5)":m="vec3(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec3 effectiveInputOverOutputRatioRC = vec3(
          ${c[0]/p[0]},
          ${c[1]/p[1]},
          ${c[1]/p[1]});
      const vec3 inputShapeRC = vec3(${u}.0, ${l}.0,
                                     ${l}.0);

      float getAValue(int b, int r, int c, int d) {
        return getChannel(getA(b, r, c, d), vec2(c, d));
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        // Calculate values for next column in yRC.z.
        ivec3 yRC = coords.yzz + ivec3(0, 0, 1);

        // Fractional source index.
        vec3 sourceFracIndexRC = ${m};

        // Compute the four integer indices.
        ivec3 sourceFloorRC = ivec3(max(sourceFracIndexRC, vec3(0.0)));
        ivec3 sourceCeilRC = ivec3(
          min(inputShapeRC - 1.0, ceil(sourceFracIndexRC)));

        // Should we calculate next column and row elements in 2x2 packed cell.
        bool hasNextCol = d < ${a-1};
        bool hasNextRow = coords.z < ${n-1};

        // In parallel, construct four corners for all four components in
        // packed 2x2 cell.
        vec4 topLeft = vec4(
          getAValue(b, sourceFloorRC.x, sourceFloorRC.y, d),
          hasNextCol ? getAValue(b, sourceFloorRC.x, sourceFloorRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceFloorRC.x, sourceFloorRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceFloorRC.x, sourceFloorRC.z, d + 1) : 0.0);

        vec4 bottomLeft = vec4(
          getAValue(b, sourceCeilRC.x, sourceFloorRC.y, d),
          hasNextCol ? getAValue(b, sourceCeilRC.x, sourceFloorRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceCeilRC.x, sourceFloorRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceCeilRC.x, sourceFloorRC.z, d + 1) : 0.0);

        vec4 topRight = vec4(
          getAValue(b, sourceFloorRC.x, sourceCeilRC.y, d),
          hasNextCol ? getAValue(b, sourceFloorRC.x, sourceCeilRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceFloorRC.x, sourceCeilRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceFloorRC.x, sourceCeilRC.z, d + 1) : 0.0);

        vec4 bottomRight = vec4(
          getAValue(b, sourceCeilRC.x, sourceCeilRC.y, d),
          hasNextCol ? getAValue(b, sourceCeilRC.x, sourceCeilRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceCeilRC.x, sourceCeilRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceCeilRC.x, sourceCeilRC.z, d + 1) : 0.0);

        vec3 fracRC = sourceFracIndexRC - vec3(sourceFloorRC);

        vec4 top = mix(topLeft, topRight, fracRC.yyzz);
        vec4 bottom = mix(bottomLeft, bottomRight, fracRC.yyzz);
        vec4 newValue = mix(top, bottom, fracRC.x);

        setOutput(newValue);
      }
    `}};function TM(r){let{inputs:e,backend:t,attrs:n}=r,{images:o}=e,{alignCorners:s,halfPixelCenters:i,size:u}=n,[l,a]=u,c=S().getBool("WEBGL_PACK_IMAGE_OPERATIONS")?new sp(o.shape,l,a,s,i):new op(o.shape,l,a,s,i);return t.runWebGLProgram(c,[o],"float32")}var DS={kernelName:wn,backendName:"webgl",kernelFunc:TM};var ap=class{constructor(e,t,n){this.variableNames=["dy"],this.outputShape=[],this.outputShape=t;let[,o,s]=t,[,i,u]=e,l=[n&&i>1?o-1:o,n&&u>1?s-1:s],a=[n&&i>1?i-1:i,n&&u>1?u-1:u],c=l[0]/a[0],p=l[1]/a[1],m=1/c,d=1/p,f=Math.ceil(m)*2+2,h=Math.ceil(d)*2+2;this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        int r = coords[1];
        int c = coords[2];

        float accumulator = 0.0;

        const float heightScale = float(${c});
        const float widthScale = float(${p});

        const float invHeightScale = float(${m});
        const float invWidthScale = float(${d});

        const int winHeight = int(${f});
        const int winWidth = int(${h});

        // Compute bounds for where in dy we will look
        float startRLerp = floor(float(r) * invHeightScale);
        int startDyR = int(startRLerp - float(winHeight / 2));

        float startCLerp = floor(float(c) * invWidthScale);
        int startDyC = int(startCLerp - float(winWidth / 2));

        // Loop over dy
        for (int dyROffset = 0; dyROffset < winHeight; dyROffset++) {
          int dyR = dyROffset + startDyR;

          // Guard against the window exceeding the bounds of dy
          if (dyR < 0 || dyR >= ${i}) {
            continue;
          }

          for (int dyCOffset = 0; dyCOffset < winWidth; dyCOffset++) {
            int dyC = dyCOffset + startDyC;

            // Guard against the window exceeding the bounds of dy
            if (dyC < 0 || dyC >= ${u}) {
              continue;
            }

            float dxR = float(dyR) * heightScale;
            int topDxRIndex = int(floor(dxR));
            int bottomDxRIndex = int(min(ceil(dxR), ${o-1}.0));
            float dxRLerp = dxR - float(topDxRIndex);
            float inverseDxRLerp = 1.0 - dxRLerp;

            float dxC = float(dyC) * widthScale;
            int leftDxCIndex = int(floor(dxC));
            int rightDxCIndex = int(min(ceil(dxC), ${s-1}.0));
            float dxCLerp = dxC - float(leftDxCIndex);
            float inverseDxCLerp = 1.0 - dxCLerp;

            if (r == topDxRIndex && c == leftDxCIndex) {
              // topLeft
              accumulator +=
                getDy(b, dyR, dyC, d) * inverseDxRLerp * inverseDxCLerp;
            }

            if (r == topDxRIndex && c == rightDxCIndex) {
              // topRight
              accumulator += getDy(b, dyR, dyC, d) * inverseDxRLerp * dxCLerp;
            }

            if (r == bottomDxRIndex && c == leftDxCIndex) {
              // bottomLeft
              accumulator += getDy(b, dyR, dyC, d) * dxRLerp * inverseDxCLerp;
            }

            if (r == bottomDxRIndex && c == rightDxCIndex) {
              // bottomRight
              accumulator += getDy(b, dyR, dyC, d) * dxRLerp * dxCLerp;
            }
          }
        }
        // End loop over dy

        setOutput(accumulator);
      }
    `}};function EM(r){let{inputs:e,backend:t,attrs:n}=r,{images:o,dy:s}=e,{alignCorners:i}=n,u=new ap(s.shape,o.shape,i);return t.runWebGLProgram(u,[s],s.dtype)}var PS={kernelName:ea,backendName:"webgl",kernelFunc:EM};var ip=class{constructor(e,t,n,o,s){this.variableNames=["A"],this.outputShape=[];let[i,u,l,a]=e;this.outputShape=[i,t,n,a];let c=[o&&t>1?u-1:u,o&&n>1?l-1:l],p=[o&&t>1?t-1:t,o&&n>1?n-1:n],m=o?"0.5":"0.0",d;s?d="max((vec2(yRC) + vec2(0.5)) * effectiveInputOverOutputRatioRC, vec2(0.0))":d="vec2(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec2 effectiveInputOverOutputRatioRC = vec2(
          ${c[0]/p[0]},
          ${c[1]/p[1]});
      const vec2 inputShapeRC = vec2(${u}.0, ${l}.0);

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        ivec2 yRC = coords.yz;

        // Fractional source index.
        vec2 sourceFracIndexRC = ${d};

        // Compute the coordinators of nearest neighbor point.
        ivec2 sourceNearestRC = ivec2(
          min(inputShapeRC - 1.0, floor(sourceFracIndexRC + ${m})));
        float newValue = getA(b, sourceNearestRC.x, sourceNearestRC.y, d);

        setOutput(newValue);
      }
    `}};var up=class{constructor(e,t,n,o,s){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[];let[i,u,l,a]=e;this.outputShape=[i,t,n,a];let c=[o&&t>1?u-1:u,o&&n>1?l-1:l],p=[o&&t>1?t-1:t,o&&n>1?n-1:n],m=o?"0.5":"0.0",d;s?d="max((vec3(yRC) + vec3(0.5)) * effectiveInputOverOutputRatioRC, vec3(0.0))":d="vec3(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec3 effectiveInputOverOutputRatioRC = vec3(
          ${c[0]/p[0]},
          ${c[1]/p[1]},
          ${c[1]/p[1]});
      const vec3 inputShapeRC = vec3(${u}.0, ${l}.0,
                                     ${l}.0);

      float getAValue(int b, int r, int c, int d) {
        return getChannel(getA(b, r, c, d), vec2(c, d));
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        // Calculate values for next column in yRC.z.
        ivec3 yRC = coords.yzz + ivec3(0, 0, 1);

        // Fractional source index.
        vec3 sourceFracIndexRC = ${d};

        // Compute the coordinators of nearest neighbor point.
        ivec3 sourceNearestRC = ivec3(
          min(inputShapeRC - 1.0, floor(sourceFracIndexRC + ${m})));

        // Should we calculate next column and row elements in 2x2 packed cell.
        bool hasNextCol = d < ${a-1};
        bool hasNextRow = coords.z < ${n-1};

        vec4 newValue = vec4(
          getAValue(b, sourceNearestRC.x, sourceNearestRC.y, d),
          hasNextCol ? getAValue(b, sourceNearestRC.x, sourceNearestRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceNearestRC.x, sourceNearestRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceNearestRC.x, sourceNearestRC.z, d + 1) : 0.0);

        setOutput(newValue);
      }
    `}};function RM(r){let{inputs:e,backend:t,attrs:n}=r,{images:o}=e,{alignCorners:s,halfPixelCenters:i,size:u}=n,[l,a]=u,c=S().getBool("WEBGL_PACK_IMAGE_OPERATIONS")?new up(o.shape,l,a,s,i):new ip(o.shape,l,a,s,i);return t.runWebGLProgram(c,[o],o.dtype)}var MS={kernelName:Cn,backendName:"webgl",kernelFunc:RM};var lp=class{constructor(e,t,n){this.variableNames=["dy"],this.outputShape=[],this.outputShape=t;let[,o,s]=t,[,i,u]=e,l=[n&&i>1?o-1:o,n&&u>1?s-1:s],a=[n&&i>1?i-1:i,n&&u>1?u-1:u],c=l[0]/a[0],p=l[1]/a[1],m=1/c,d=1/p,f=Math.ceil(m)*2+2,h=Math.ceil(d)*2+2;this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        int r = coords[1];
        int c = coords[2];

        float accumulator = 0.0;

        const float heightScale = float(${c});
        const float widthScale = float(${p});

        const float invHeightScale = float(${m});
        const float invWidthScale = float(${d});

        const int winHeight = int(${f});
        const int winWidth = int(${h});

        // Compute bounds for where in dy we will look
        float startRLerp = floor(float(r) * invHeightScale);
        int startDyR = int(floor(startRLerp - float(winHeight / 2)));

        float startCLerp = floor(float(c) * invWidthScale);
        int startDyC = int(floor(startCLerp - float(winWidth / 2)));

        // Loop over dy
        for (int dyROffset = 0; dyROffset < winHeight; dyROffset++) {
          int dyR = dyROffset + startDyR;

          // Guard against the window exceeding the bounds of dy
          if (dyR < 0 || dyR >= ${i}) {
            continue;
          }

          for (int dyCOffset = 0; dyCOffset < winWidth; dyCOffset++) {
            int dyC = dyCOffset + startDyC;

            // Guard against the window exceeding the bounds of dy
            if (dyC < 0 || dyC >= ${u}) {
              continue;
            }

            float sourceFracRow =
              float(${l[0]}) *
                (float(dyR) / float(${a[0]}));

            float sourceFracCol =
                float(${l[1]}) *
                  (float(dyC) / float(${a[1]}));

            int sourceNearestRow = int(min(
                float(int(${o}) - 1),
                ${n} ? float(round(sourceFracRow)) :
                                  float(floor(sourceFracRow))));

            int sourceNearestCol = int(min(
                float(int(${s}) - 1),
                ${n} ? float(round(sourceFracCol)) :
                                  float(floor(sourceFracCol))));

            if (r == sourceNearestRow && c == sourceNearestCol) {
              accumulator += getDy(b, dyR, dyC, d);
            }
          }
        }
        // End loop over dy

        setOutput(accumulator);
      }
    `}};function NM(r){let{inputs:e,backend:t,attrs:n}=r,{images:o,dy:s}=e,{alignCorners:i}=n,u=new lp(s.shape,o.shape,i);return t.runWebGLProgram(u,[s],s.dtype)}var OS={kernelName:Js,backendName:"webgl",kernelFunc:NM};var cp=class{constructor(e,t){this.variableNames=["x"];let n=e.length;if(n>4)throw new Error(`WebGL backend: Reverse of rank-${n} tensor is not yet supported`);if(this.outputShape=e,n===1){this.userCode=`
        void main() {
          int coord = getOutputCoords();
          setOutput(getX(${e[0]} - coord - 1));
        }
      `;return}let o=u=>t.indexOf(u)!==-1&&e[u]!==1?`${e[u]} - coords[${u}] - 1`:`coords[${u}]`,s=e.map((u,l)=>o(l)).join(","),i=J(n);this.userCode=`
      void main() {
        ${i} coords = getOutputCoords();
        setOutput(getX(${s}));
      }
    `}};var pp=class{constructor(e,t){this.variableNames=["x"],this.packedInputs=!0,this.packedOutput=!0;let n=e.length;if(n>4)throw new Error(`WebGL backend: Reverse of rank-${n} tensor is not yet supported`);this.outputShape=e;let o=Re("rc",n),s=`${o[n-1]} + 1 < ${this.outputShape[n-1]}`,i=`${o[n-2]} + 1 < ${this.outputShape[n-2]}`,u=J(n);n===1?this.userCode=`
        void main(){
          int rc = getOutputCoords();
          vec4 result = vec4(0.);
          result.r = getChannel(getX(${e[0]} - rc - 1),
            ${e[0]} - rc - 1);
          if(${s}){
              result.g = getChannel(getX(${e[0]} - (rc  + 1) - 1),
                ${e[0]} - (rc  + 1) - 1);
          }
          setOutput(result);
        }
      `:this.userCode=`
        void main() {
          ${u} rc = getOutputCoords();
          vec4 result = vec4(0.);
          result.r = ${l(o.slice())};
          if(${s}){
            result.g = ${a(o.slice())};
          }
          if(${i}) {
            result.b = ${c(o.slice())};
            if(${s}) {
              result.a = ${p(o.slice())};
            }
          }
          setOutput(result);
        }
    `;function l(f){return m(f)}function a(f){return f[n-1]="("+f[n-1]+" + 1)",m(f)}function c(f){return f[n-2]="("+f[n-2]+" + 1)",m(f)}function p(f){return f[n-1]="("+f[n-1]+" + 1)",f[n-2]="("+f[n-2]+" + 1)",m(f)}function m(f){let h=e.map((y,w)=>d(w,f)),g=h.join(","),x=h.slice(-2).join(",");return`getChannel(getX(${g}), vec2(${x}))`}function d(f,h){return t.indexOf(f)!==-1&&e[f]!==1?`${e[f]} - ${h[f]} - 1`:`${h[f]}`}}};function AM(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{dims:s}=n,i=o.shape.length,u=b.parseAxisParam(s,o.shape);if(i===0)return Ne({inputs:{x:o},backend:t});let l=S().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new pp(o.shape,u):new cp(o.shape,u);return t.runWebGLProgram(l,[o],o.dtype)}var BS={kernelName:ta,backendName:"webgl",kernelFunc:AM};var mp=class{constructor(e,t){this.variableNames=["Image"],this.outputShape=[],this.customUniforms=[{name:"params",type:"vec4"}];let n=e[1],o=e[2];this.outputShape=e;let s="";typeof t=="number"?s=`float outputValue = ${t.toFixed(2)};`:s=`
        vec3 fill = vec3(${t.join(",")});
        float outputValue = fill[coords[3]];`,this.userCode=`
        void main() {
          ivec4 coords = getOutputCoords();
          int x = coords[2];
          int y = coords[1];
          float coordXFloat = (float(x) - params[0]) * params[3] -
            (float(y) - params[1]) * params[2];
          float coordYFloat = (float(x) - params[0]) * params[2] +
            (float(y) - params[1]) * params[3];
          int coordX = int(round(coordXFloat + params[0]));
          int coordY = int(round(coordYFloat + params[1]));
          ${s}
          if(coordX >= 0 && coordX < ${o} && coordY >= 0 && coordY < ${n}) {
            outputValue = getImage(coords[0], coordY, coordX, coords[3]);
          }
          setOutput(outputValue);
        }
    `}};var LS={kernelName:_n,backendName:"webgl",kernelFunc:({inputs:r,attrs:e,backend:t})=>{let{image:n}=r,{radians:o,fillValue:s,center:i}=e,u=t,l=new mp(n.shape,s),[a,c]=C.getImageCenter(i,n.shape[1],n.shape[2]),p=[[a,c,Math.sin(o),Math.cos(o)]];return u.runWebGLProgram(l,[n],n.dtype,p)}};var $M=`
  // OpenGL ES does not support round function.
  // The algorithm is based on banker's rounding.
  float base = floor(x);
  if ((x - base) < 0.5) {
    return floor(x);
  } else if ((x - base) > 0.5) {
    return ceil(x);
  } else {
    if (mod(base, 2.0) == 0.0) {
      return base;
    } else {
      return base + 1.0;
    }
  }
`,FM=z({opSnippet:$M}),US={kernelName:Ro,backendName:"webgl",kernelFunc:FM};var DM="return inversesqrt(x);",PM=z({opSnippet:DM,cpuKernelImpl:bw}),WS={kernelName:No,backendName:"webgl",kernelFunc:PM};var Xr=class{constructor(e,t,n,o,s,i,u=!0,l=!1){this.variableNames=["updates","indices","defaultValue"],this.outputShape=i;let a=J(s.length),c=J(i.length),p="";n===1?p="i":n===2&&(p="i, j");let m=`getIndices(${p})`,d="";o===1?d="i":o===2&&(d="i, coords[1]");let f=`getUpdates(${d})`,h="";l&&(h="coords[0], coords[1]");let g=`getDefaultValue(${h})`,x=t>1?"strides[j]":"strides";this.userCode=`
        ${a} strides = ${a}(${s});

        void main() {
          ${c} coords = getOutputCoords();
          float sum = 0.0;
          bool found = false;
          for (int i = 0; i < ${e}; i++) {
            int flattenedIndex = 0;
            for (int j = 0; j < ${t}; j++) {
              int index = round(${m});
              flattenedIndex += index * ${x};
            }
            if (flattenedIndex == coords[0]) {
              sum += ${f};
              found = true;
            }
          }
          setOutput(mix(${g}, sum, float(found)));
        }
      `}};var dp=class{constructor(e,t,n,o,s,i,u=!0,l=!1){this.variableNames=["updates","indices","defaultValue"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=i;let a=J(s.length),c=J(i.length),p="";n===1?p="i":n===2&&(p="i, j");let m=`getIndices(${p})`,d="";o===1?d="i":o===2&&(d="i, coords[1]");let f=`getUpdates(${d})`,h="";l&&(h="coords[0], coords[1]");let g=`getDefaultValue(${h})`,x=t>1?"strides[j]":"strides",y=t>1?"strides[j + 1]":"strides";this.userCode=`
        ${a} strides = ${a}(${s});

        void main() {
          ${c} coords = getOutputCoords();
          vec4 sum = vec4(0.);
          vec4 found = vec4(0.);
          for (int i = 0; i < ${e}; i+=2) {
            ivec2 flattenedIndex = ivec2(0);
            for (int j = 0; j < ${t}; j+=2) {
              ivec4 index = round(${m});
              flattenedIndex += index.xz * ${x};
              if (j + 1 < ${t}) {
                flattenedIndex += index.yw * ${y};
              }
            }
            if (flattenedIndex[0] == coords[0] || flattenedIndex[1] == coords[0] ||
                flattenedIndex[0] == coords[0] + 1 || flattenedIndex[1] == coords[0] + 1) {
              vec4 updVals = ${f};
              if (flattenedIndex[0] == coords[0]) {
                sum.xy += updVals.xy;
                found.xy = vec2(1.);
              } else if (flattenedIndex[0] == coords[0] + 1) {
                sum.zw += updVals.xy;
                found.zw = vec2(1.);
              }
              if (flattenedIndex[1] == coords[0]) {
                sum.xy += updVals.zw;
                found.xy = vec2(1.);
              } else if (flattenedIndex[1] == coords[0] + 1) {
                sum.zw += updVals.zw;
                found.zw = vec2(1.);
              }
            }
          }
          setOutput(mix(${g}, sum, found));
        }
      `}};function MM(r){let{inputs:e,backend:t,attrs:n}=r,{indices:o,updates:s}=e,{shape:i}=n,{sliceRank:u,numUpdates:l,sliceSize:a,strides:c,outputSize:p}=C.calculateShapes(s,o,i),m=[p/a,a];if(p===0)return t.makeTensorInfo(i,o.dtype);let d=P({inputs:{x:o},backend:t,attrs:{shape:[l,u]}}),f=P({inputs:{x:s},backend:t,attrs:{shape:[l,a]}}),h=t.makeTensorInfo([],"float32",new Float32Array([0])),g;S().getBool("WEBGL_PACK")?g=new dp(l,u,d.shape.length,f.shape.length,c,m):g=new Xr(l,u,d.shape.length,f.shape.length,c,m);let x=t.runWebGLProgram(g,[f,d,h],f.dtype),y=P({inputs:{x},backend:t,attrs:{shape:i}});return t.disposeIntermediateTensorInfo(d),t.disposeIntermediateTensorInfo(f),t.disposeIntermediateTensorInfo(x),t.disposeIntermediateTensorInfo(h),y}var VS={kernelName:ra,backendName:"webgl",kernelFunc:MM};var fp=class{constructor(e,t,n,o){this.variableNames=["sortedSequence","values"],this.customUniforms=[{name:"numInputs",type:"int"}],this.outputShape=[e,n];let s="while (left < right) {",i=`for (int i = 0; i < ${Math.ceil(Math.log2(t+1))}; ++i) { if (left >= right) break;`,u=S().getNumber("WEBGL_VERSION")===2?s:i,l=o==="left"?"<":"<=";this.userCode=`
       int findBound(int batch, float value) {
         int left = 0;
         int right = numInputs;
         int mid;
         ${u}
           mid = (left + right) / 2;
           if (getSortedSequence(batch, mid) ${l} value) {
             left = mid + 1;
           } else {
             right = mid;
           }
         }
         return right;
       }

       void main() {
         ivec2 coords = getOutputCoords();
         int batch = coords[0];
         int valueIndex = coords[1];

         float value = getValues(batch, valueIndex);

         setOutput(float(findBound(batch, value)));
       }
     `}};function OM(r){let{inputs:e,backend:t,attrs:n}=r,{sortedSequence:o,values:s}=e,{side:i}=n,u=new fp(o.shape[0],o.shape[1],s.shape[1],i),l=[[o.shape[1]]];return t.runWebGLProgram(u,[o,s],"int32",l)}var GS={kernelName:oa,backendName:"webgl",kernelFunc:OM};var hp=class{constructor(e,t,n){this.variableNames=["c","a","b"],this.outputShape=t;let o,s;if(n>4)throw Error(`Where for rank ${n} is not yet supported`);if(n===1)s="resRC",o="resRC";else{let u=["resRC.x","resRC.y","resRC.z","resRC.w"],l=[],a=[];for(let c=0;c<t.length;c++)a.push(`${u[c]}`),c<e&&l.push(`${u[c]}`);o=l.join(),s=a.join()}let i=J(n);this.userCode=`
      void main() {
        ${i} resRC = getOutputCoords();
        float cVal = getC(${o});
        if (cVal >= 1.0) {
          setOutput(getA(${s}));
        } else {
          setOutput(getB(${s}));
        }
      }
    `}};function BM(r){let{inputs:e,backend:t}=r,{condition:n,t:o,e:s}=e,i=new hp(n.shape.length,o.shape,o.shape.length);return t.runWebGLProgram(i,[n,o,s],tt(o.dtype,s.dtype))}var zS={kernelName:Ao,backendName:"webgl",kernelFunc:BM};var LM=`
  // Stable and Attracting Fixed Point (0, 1) for Normalized Weights.
  // see: https://arxiv.org/abs/1706.02515
  float scaleAlpha = ${C.SELU_SCALEALPHA};
  float scale = ${C.SELU_SCALE};
  return (x >= 0.0) ? scale * x : scaleAlpha * (exp(x) - 1.0);
`,UM=z({opSnippet:LM}),HS={kernelName:Eu,backendName:"webgl",kernelFunc:UM};var WM=Wt+`
  return 1.0 / (1.0 + exp(-1.0 * x));
`,VM=`
  vec4 result = 1.0 / (1.0 + exp(-1.0 * x));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,GM=z({opSnippet:WM,packedOpSnippet:VM,cpuKernelImpl:Cw}),qS={kernelName:Or,backendName:"webgl",kernelFunc:GM};var zM=`
  if (isnan(x)) { return 0.0; }
  return sign(x);
`,HM=z({opSnippet:zM}),KS={kernelName:Nu,backendName:"webgl",kernelFunc:HM};var qM=Wt+`
  return sin(x);
`,KM=`
  vec4 result = sin(x);
  bvec4 isNaN = isnan(x);
  ${kt}
  return result;
`,jM=z({opSnippet:qM,packedOpSnippet:KM}),jS={kernelName:"Sin",backendName:"webgl",kernelFunc:jM};var XM=`
  float e2x = exp(x);
  return (e2x - 1.0 / e2x) / 2.0;
`,YM=z({opSnippet:XM}),XS={kernelName:Ru,backendName:"webgl",kernelFunc:YM};var QM=`
  float epsilon = 1.1920928955078125e-7;
  float threshold = log(epsilon) + 2.0;

  bool too_large = x > -threshold;
  bool too_small = x < threshold;

  float result;
  float exp_x = exp(x);

  if (too_large){
    result = x;
  }
  else if (too_small){
    result = exp_x;
  }
  else{
    result = log(exp_x + 1.0);
  }
  return result;
`,ZM=z({opSnippet:QM}),YS={kernelName:Au,backendName:"webgl",kernelFunc:ZM};var JM=r=>{let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{blockShape:s,paddings:i}=n;b.assert(o.shape.length<=4,()=>"spaceToBatchND for rank > 4 with a WebGL backend not implemented yet");let u=s.reduce((x,y)=>x*y),l=[[0,0]];l.push(...i);for(let x=1+s.length;x<o.shape.length;++x)l.push([0,0]);let a=[],c=_g({inputs:{x:o},backend:t,attrs:{paddings:l,constantValue:0}}),p=C.getReshaped(c.shape,s,u,!1),m=C.getPermuted(p.length,s.length,!1),d=C.getReshapedPermuted(c.shape,s,u,!1),f=P({inputs:{x:c},backend:t,attrs:{shape:p}}),h=ye({inputs:{x:f},backend:t,attrs:{perm:m}}),g=P({inputs:{x:h},backend:t,attrs:{shape:d}});return a.push(c),a.push(f),a.push(h),a.forEach(x=>t.disposeIntermediateTensorInfo(x)),g},QS={kernelName:$u,backendName:"webgl",kernelFunc:JM};function eO(r){let{inputs:e,backend:t}=r,{indices:n,values:o,denseShape:s,defaultValue:i}=e;if(s.shape.length!==1)throw new Error(`Dense shape must be a vector, saw:
         ${s.shape}`);if(n.shape.length!==2)throw new Error(`Indices must be a matrix, saw:
         ${n.shape}`);if(o.shape.length!==1)throw new Error(`Values must be a vector, saw:
         ${o.shape}`);if(i.shape.length!==0)throw new Error(`Default value must be a scalar, saw:
        ${i.shape}`);let u=t.readSync(n.dataId),l=t.readSync(o.dataId),a=t.readSync(s.dataId),c=t.readSync(i.dataId)[0],[p,m,d,f,h]=Iw(u,n.shape,n.dtype,l,o.dtype,a,c);return[t.makeTensorInfo(m,n.dtype,p),t.makeTensorInfo([m[0]],o.dtype,d),t.makeTensorInfo([f.length],"bool",new Uint8Array(f.map(g=>Number(g)))),t.makeTensorInfo([h.length],n.dtype,new Int32Array(h))]}var ZS={kernelName:Fu,backendName:"webgl",kernelFunc:eO};function tO(r){let{inputs:e,backend:t}=r,{inputIndices:n,inputShape:o,newShape:s}=e;if(n.shape.length!==2)throw new Error(`Input indices should be a matrix but received shape ${n.shape}`);if(o.shape.length!==1)throw new Error(`Input shape should be a vector but received shape ${o.shape}`);if(s.shape.length!==1)throw new Error(`Target shape should be a vector but received shape ${s.shape}`);let i=Array.from(t.readSync(o.dataId)),u=t.readSync(n.dataId),l=Array.from(t.readSync(s.dataId)),[a,c,p]=vw(u,n.shape,n.dtype,i,l);return[t.makeTensorInfo(c,n.dtype,a),t.makeTensorInfo([p.length],s.dtype,new Int32Array(p))]}var JS={kernelName:aa,backendName:"webgl",kernelFunc:tO};function rO(r){let{inputs:e,backend:t}=r,{data:n,indices:o,segmentIds:s}=e;if(n.shape.length<1)throw new Error("Data should be at least 1 dimensional but received scalar");if(o.shape.length!==1)throw new Error(`Indices should be a vector but received shape
              ${o.shape}`);if(s.shape.length!==1)throw new Error(`Segment ids should be a vector but received shape
              ${s.shape}`);let i=t.readSync(n.dataId),u=t.readSync(o.dataId),l=t.readSync(s.dataId),[a,c]=Hl(i,n.shape,n.dtype,u,l,!0);return t.makeTensorInfo(c,n.dtype,a)}var e_={kernelName:Du,backendName:"webgl",kernelFunc:rO};function nO(r){let{inputs:e,backend:t}=r,{data:n,indices:o,segmentIds:s}=e;if(n.shape.length<1)throw new Error("Data should be at least 1 dimensional but received scalar");if(o.shape.length!==1)throw new Error(`Indices should be a vector but received shape
             ${o.shape}`);if(s.shape.length!==1)throw new Error(`Segment ids should be a vector but received shape
             ${s.shape}`);let i=t.readSync(n.dataId),u=t.readSync(o.dataId),l=t.readSync(s.dataId),[a,c]=Hl(i,n.shape,n.dtype,u,l);return t.makeTensorInfo(c,n.dtype,a)}var t_={kernelName:Pu,backendName:"webgl",kernelFunc:nO};function oO(r){let{inputs:e,backend:t,attrs:n}=r,{sparseIndices:o,sparseValues:s,defaultValue:i}=e,{outputShape:u}=n,{sliceRank:l,numUpdates:a,sliceSize:c,strides:p,outputSize:m}=C.calculateShapes(s,o,u),d=!1;if(s.dtype==="string"){let x=t.bufferSync(o),y=t.bufferSync(s),w=b.decodeString(t.readSync(i.dataId)[0]),I=yw(x,y,u,m,c,a,l,p,w,d);return t.makeTensorInfo(u,I.dtype,I.values)}let f=new Xr(a,l,o.shape.length,s.shape.length,p,[m,1],d),h=t.runWebGLProgram(f,[s,o,i],s.dtype),g=P({inputs:{x:h},backend:t,attrs:{shape:u}});return t.disposeIntermediateTensorInfo(h),g}var r_={kernelName:ia,backendName:"webgl",kernelFunc:oO};function sO(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{numOrSizeSplits:s,axis:i}=n,u=b.parseAxisParam(i,o.shape)[0],l=C.prepareSplitSize(o,s,u),a=o.shape.length,c=new Array(a).fill(0),p=o.shape.slice();return l.map(m=>{let d=[...p];d[u]=m;let f=Yt({inputs:{x:o},backend:t,attrs:{begin:c,size:d}});return c[u]+=m,f})}var n_={kernelName:$o,backendName:"webgl",kernelFunc:sO};var o_="return sqrt(x);",aO=z({opSnippet:o_,packedOpSnippet:o_,cpuKernelImpl:Sw}),s_={kernelName:Br,backendName:"webgl",kernelFunc:aO};var iO="return x * x;",uO=z({opSnippet:iO}),a_={kernelName:Mu,backendName:"webgl",kernelFunc:uO};var i_="return (a - b) * (a - b);",lO=le({opSnippet:i_,packedOpSnippet:i_}),u_={kernelName:Fo,backendName:"webgl",kernelFunc:lO};function cO(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e;if(o.dtype!=="string")throw new Error("Input must be of datatype string");let s=t.readSync(o.dataId),i=C.fromUint8ToStringArray(s),u=_w(i,"string",n);return t.makeTensorInfo(o.shape,"string",u)}var l_={kernelName:Ou,backendName:"webgl",kernelFunc:cO};function pO({inputs:r,attrs:e,backend:t}){let{x:n}=r,o=Be+`
    return x > 0.0 ? 1.0 : float(${e.alpha});
  `,s=new ze(n.shape,o);return t.runWebGLProgram(s,[n],n.dtype)}var c_={kernelName:Sn,backendName:"webgl",kernelFunc:pO};var gp=class{constructor(e,t,n){this.variableNames=["x"],this.outputShape=n;let o=n.length,s=J(n.length),i=J(n.length),u="";if(o===1)u="coords * strides + begin";else{let l=0;u=n.map((a,c)=>(l++,n.length===1?`coords * strides[${c}] + begin[${c}]`:`coords[${l-1}] * strides[${c}] + begin[${c}]`)).join(",")}this.userCode=`
      ${s} begin = ${s}(${e});
      ${s} strides = ${s}(${t});

      void main() {
        ${i} coords = getOutputCoords();
        setOutput(getX(${u}));
      }
    `}};function mO(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{begin:s,end:i,strides:u,beginMask:l,endMask:a,ellipsisMask:c,newAxisMask:p,shrinkAxisMask:m}=n,{finalShapeSparse:d,finalShape:f,isIdentity:h,sliceDim0:g,isSimpleSlice:x,begin:y,end:w,strides:I}=Oe.sliceInfo(o.shape,s,i,u,l,a,c,p,m),_;if(h)_=P({inputs:{x:o},backend:t,attrs:{shape:f}});else if(g||x){b.assert(o.shape.length>=1,()=>`Input must have rank at least 1, got: ${o.shape.length}`);let A=Oe.computeOutShape(y,w,I),F=Yt({inputs:{x:o},backend:t,attrs:{begin:y,size:A}});_=P({inputs:{x:F},backend:t,attrs:{shape:f}}),t.disposeIntermediateTensorInfo(F)}else if(t.shouldExecuteOnCPU([o])){let F=t.readSync(o.dataId),O=fe(o.shape,o.dtype,F),B=kw(d,O,I,y);_=t.makeTensorInfo(f,o.dtype,B.values)}else{let F=new gp(y,I,d);_=t.runWebGLProgram(F,[o],o.dtype)}let $=P({inputs:{x:_},backend:t,attrs:{shape:f}});return t.disposeIntermediateTensorInfo(_),$}var p_={kernelName:ua,backendName:"webgl",kernelFunc:mO};function dO(r){let{inputs:e,backend:t,attrs:n}=r,{separator:o,nGramWidths:s,leftPad:i,rightPad:u,padWidth:l,preserveShortSequences:a}=n,{data:c,dataSplits:p}=e,m=t.readSync(c.dataId),d=t.readSync(p.dataId),[f,h]=Tw(m,d,o,s,i,u,l,a);return[t.makeTensorInfo([f.length],"string",f),t.makeTensorInfo(p.shape,"int32",h)]}var m_={kernelName:Bu,backendName:"webgl",kernelFunc:dO};function fO(r){let{inputs:e,backend:t,attrs:n}=r,{skipEmpty:o}=n,{input:s,delimiter:i}=e;if(s.dtype!=="string")throw new Error("Input must be of datatype string");if(s.shape.length!==1)throw new Error(`Input must be a vector, got shape: ${s.shape}`);if(i.shape.length!==0)throw new Error(`Delimiter must be a scalar, got shape: ${i.shape}`);let u=t.readSync(s.dataId),l=t.readSync(i.dataId)[0],[a,c,p]=Ew(u,l,o),m=c.length;return[t.makeTensorInfo([m,2],"int32",a),t.makeTensorInfo([m],"string",c),t.makeTensorInfo([2],"int32",new Int32Array(p))]}var d_={kernelName:Lu,backendName:"webgl",kernelFunc:fO};function hO(r){let{inputs:e,backend:t,attrs:n}=r,{numBuckets:o}=n,{input:s}=e;if(s.dtype!=="string")throw new Error("Input must be of datatype string");if(o<=0)throw new Error("Number of buckets must be at least 1");let i=t.readSync(s.dataId),u=Rw(i,o);return t.makeTensorInfo(s.shape,"int32",u)}var f_={kernelName:Uu,backendName:"webgl",kernelFunc:hO};var gO="return tan(x);",xO=z({opSnippet:gO}),h_={kernelName:"Tan",backendName:"webgl",kernelFunc:xO};var bO=`
  float e2x = exp(-2.0 * abs(x));
  return sign(x) * (1.0 - e2x) / (1.0 + e2x);
`,yO=z({opSnippet:bO}),g_={kernelName:Wu,backendName:"webgl",kernelFunc:yO};function CO(r){let{inputs:e,backend:t,attrs:n}=r,{tensor:o,indices:s,updates:i}=e,{}=n,{sliceRank:u,numUpdates:l,sliceSize:a,strides:c,outputSize:p}=C.calculateShapes(i,s,o.shape),m=[p/a,a];if(p===0)return t.makeTensorInfo(o.shape,s.dtype);let d=P({inputs:{x:s},backend:t,attrs:{shape:[l,u]}}),f=P({inputs:{x:i},backend:t,attrs:{shape:[l,a]}}),h=P({inputs:{x:o},backend:t,attrs:{shape:m}}),g=new Xr(l,u,d.shape.length,f.shape.length,c,m,!1,!0),x=t.runWebGLProgram(g,[f,d,h],h.dtype),y=P({inputs:{x},backend:t,attrs:{shape:o.shape}});return t.disposeIntermediateTensorInfo(d),t.disposeIntermediateTensorInfo(f),t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(x),y}var x_={kernelName:na,backendName:"webgl",kernelFunc:CO};var xp=class{constructor(e,t){this.variableNames=["A"];let n=new Array(e.length);for(let i=0;i<n.length;i++)n[i]=e[i]*t[i];this.outputShape=n,this.rank=n.length;let o=J(this.rank),s=wO(e);this.userCode=`
      void main() {
        ${o} resRC = getOutputCoords();
        setOutput(getA(${s}));
      }
    `}};function wO(r){let e=r.length;if(e>5)throw Error(`Tile for rank ${e} is not yet supported`);if(e===1)return`imod(resRC, ${r[0]})`;let t=["resRC.x","resRC.y","resRC.z","resRC.w","resRC.u"],n=[];for(let o=0;o<r.length;o++)n.push(`imod(${t[o]}, ${r[o]})`);return n.join()}function Rg(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{reps:s}=n;if(o.dtype==="string"||o.shape.length>5){let l=t.readSync(o.dataId),a=o.dtype==="string"?l.map(m=>b.decodeString(m)):l,c=fe(o.shape,o.dtype,a),p=Aw(c,s);return t.makeTensorInfo(p.shape,p.dtype,p.values)}let i=new xp(o.shape,s);return t.runWebGLProgram(i,[o],o.dtype)}var b_={kernelName:fr,backendName:"webgl",kernelFunc:Rg};var bp=class{constructor(e){this.variableNames=["x","indices"],this.customUniforms=[{name:"n",type:"int"},{name:"firstPass",type:"int"},{name:"negativeInf",type:"float"},{name:"dir",type:"int"},{name:"inc",type:"int"}],this.outputShape=e,this.userCode=`
       void main() {
         ivec2 coords = getOutputCoords();
         int batch = coords[0];
         int elemIdx = coords[1];

         // We compare elements pair-wise within a group of size 2 * inc.
         // The comparing rule for each group alternates between ascending
         // and descending. Within each group, we compare each pair at
         // positions i and i+inc. To decide whether an element at position i
         // is x0 or x1, we mod it by 2 * inc, if the result is smaller than
         // inc, it is in the first half of the group, we denote it as x0,
         // otherwise we denote it as x1.
         // For example, as shown in the Bitonic top K paper referenced above,
         // Figure5(a) shows that element[1] is in the
         // second half of the group when group size is 2, but it is in the
         // first half of the group when group size is 4.

         bool isFirstInPair = imod(elemIdx, 2 * inc) < inc;
         int i = isFirstInPair ? elemIdx : elemIdx - inc;

         int i0 = firstPass == 1 ? i : int(getIndices(batch, i));
         int i1 = firstPass == 1 ? i + inc : int(getIndices(batch, i + inc));
         float x0 = i0 < n ? getX(batch, i0) : negativeInf;
         float x1 = i1 < n ? getX(batch, i1) : negativeInf;

         // Denotes which direction indices are in (ascending or descending).
         bool reverse = imod(elemIdx, 2 * dir) >= dir;
         bool isGreater = x0 > x1 || (x0 == x1 && i1 > i0);
         if (reverse == isGreater) { // Elements in opposite order of direction
           int iTemp = i0;
           i0 = i1;
           i1 = iTemp;
         }
         if (isFirstInPair) {
            setOutput(float(i0));
         } else {
            setOutput(float(i1));
         }
       }
     `}},yp=class{constructor(e){this.variableNames=["x","indices"],this.customUniforms=[{name:"n",type:"int"},{name:"firstPass",type:"int"},{name:"k",type:"int"}],this.outputShape=e,this.userCode=`
    void main() {
         // Takes max of indices (0, k), (1, k + 1), (2, k + 2) ...
         ivec2 coords = getOutputCoords();
         int batch = coords[0];
         int elemIdx = coords[1];

         // The output size is half of the previous size.
         // If the previous sequence is | | | | _ _ _ _  | | | |  _ _ _ _ (k=4),
         // we only need to output the indices at positions |, the indices at
         // positions _ can be thrown away, see Figure5(b) After Phase 2
         // (Merge phase) in the Bitonic Top K paper referenced above.
         // For example, the paper shows we only need to output the orange bars.
         // The output sequence should look like this | | | | | | | |.
         // Because the sequence is halved, to map the output index back
         // to the previous sequence to find the corresponding value,
         // we need to double the index. When we double the index,
         // we basically interpolate a position, so 2i looks like
         // | _ | _ | _ | _ | _ | _ | _. We move the | to the first k position
         // of each 2k positions by - elemIdx % k. E.g. for output at
         // index 4,5,6,7, we want to get the corresponding element at
         // original index 8,9,10,11, for output at index 8,9,10,11,
         // we want to get the corresponding element at original index
         // 16,17,18,19, so on and so forth.

         int i = elemIdx < k ? elemIdx : (elemIdx * 2 - imod(elemIdx, k));
         int i0 = firstPass == 1 ? i : int(getIndices(batch, i));
         int i1 = firstPass == 1 ? i + k : int(getIndices(batch, i + k));

         float x0 = getX(batch, i0);
         float x1 = i1 < n ? getX(batch, i1) : x0;

         setOutput(x0 >= x1 ? float(i0) : float(i1));
       }
     `}};function Hn(r,e){e!==null&&r.disposeIntermediateTensorInfo(e)}function y_(r){let e=1;for(;e<r;)e*=2;return e}function IO(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{k:s,sorted:i}=n,u=S().getNumber("TOPK_LAST_DIM_CPU_HANDOFF_SIZE_THRESHOLD"),l=S().getNumber("TOPK_K_CPU_HANDOFF_THRESHOLD"),a=o.shape,c=a[a.length-1];if(t.shouldExecuteOnCPU([o])||c<u||s>l){let B=t.readSync(o.dataId),[H,K]=$w(B,a,o.dtype,s,i);return[t.makeTensorInfo(H.shape,H.dtype,H.values),t.makeTensorInfo(K.shape,K.dtype,K.values)]}if(s===0)return a[a.length-1]=0,[t.makeTensorInfo(a,o.dtype,[]),t.makeTensorInfo(a,"int32",[])];if(c===1)return[o,_r({attrs:{shape:a,dtype:"int32",value:0},backend:t})];let p=t.texData.get(o.dataId),m=p!==null&&p.isPacked,d=m?t.unpackTensor(o):o,h=b.sizeFromShape(a)/c,g=P({inputs:{x:d},attrs:{shape:[h,c]},backend:t});m&&Hn(t,d);let x=y_(s),y=y_(c),w=null,I=()=>w===null?[g,g]:[g,w],_=(B,H,K)=>{let ie=I(),de=new bp(K),Ie=[[c],[w===null?1:0],[Number.NEGATIVE_INFINITY],[B],[H]],ue=w;w=t.runWebGLProgram(de,ie,"int32",Ie),Hn(t,ue)};for(let B=1;B<x;B*=2){let H=B*2;for(let K=B;K>=1;K/=2)_(H,K,[h,y])}for(let B=y;B>x;B/=2){let H=I(),K=new yp([h,B/2]),de=[[c],[w===null?1:0],[x]],he=w;w=t.runWebGLProgram(K,H,"int32",de),Hn(t,he);let Ie=x/2,ue=Ie*2;for(let ke=Ie;ke>=1;ke/=2)_(ue,ke,w.shape)}let $=w;w=Yt({inputs:{x:w},backend:t,attrs:{begin:0,size:[h,s]}}),Hn(t,$);let A=yg({inputs:{x:g,indices:w},backend:t,attrs:{axis:1,batchDims:1}});Hn(t,g);let F=a.slice(0,-1);F.push(s),$=w,w=P({inputs:{x:w},attrs:{shape:F},backend:t}),Hn(t,$);let O=A;return A=P({inputs:{x:A},attrs:{shape:F},backend:t}),Hn(t,O),[A,w]}var C_={kernelName:la,backendName:"webgl",kernelFunc:IO};var Cp=class{constructor(e,t,n,o,s,i){this.variableNames=["Image","Transforms"],this.outputShape=i;let u=n==="nearest"?1:2,l;switch(o){case"constant":l=1;break;case"reflect":l=2;break;case"wrap":l=3;break;case"nearest":l=4;break;default:l=1;break}this.userCode=`
            float mapCoord(float outCoord, float len) {
              float inCoord = outCoord;
              if(${l} == 2) {
                if (inCoord < 0.0) {
                  if (len <= 1.0) {
                    inCoord = 0.0;
                  } else {
                    float sz2 = 2.0 * len;
                    if (inCoord < sz2) {
                      inCoord = sz2 * float(int(float(-inCoord / sz2))) +
                      inCoord;
                    }
                    inCoord = inCoord < -len ? inCoord + sz2 : -inCoord - 1.0;
                  }
                } else if (inCoord > len - 1.0) {
                  if (len <= 1.0) {
                    inCoord = 0.0;
                  } else {
                    float sz2 = 2.0 * len;
                    inCoord -= sz2 * float(int(float(inCoord / sz2)));
                    if (inCoord >= len) {
                      inCoord = sz2 - inCoord - 1.0;
                    }
                  }
                }
                return clamp(inCoord, 0.0, len - 1.0);
              } else if (${l} == 3) {
                if (inCoord < 0.0) {
                  if (len <= 1.0) {
                    inCoord = 0.0;
                  } else {
                    float sz = len - 1.0;
                    inCoord += len * (float(int(float(-inCoord / sz))) + 1.0);
                  }
                } else if (inCoord > len - 1.0) {
                  if (len <= 1.0) {
                    inCoord = 0.0;
                  } else {
                    float sz = len - 1.0;
                    inCoord -= len * float(int(float(inCoord / sz)));
                  }
                }
                return clamp(inCoord, 0.0, len - 1.0);
              } else if (${l} == 4) {
                return clamp(outCoord, 0.0, len - 1.0);
              } else {
                return outCoord;
              }
            }

            float readWithFillValue(int batch, int coordY, int coordX,
              int channel) {
              float outputValue;
              if (0 <= coordY && coordY < ${e} && 0 <= coordX && coordX < ${t}) {
                  outputValue = getImage(batch, coordY, coordX, channel);
              } else {
                outputValue = float(${s});
              }
              return outputValue;
            }

            void main() {
              ivec4 coords = getOutputCoords();
              float outputValue;
              int batch = coords[0];
              int x = coords[2];
              int y = coords[1];
              int channel = coords[3];
              float xf = float(x);
              float yf = float(y);
              float a1 = getTransforms(batch, 0);
              float a2 = getTransforms(batch, 1);
              float a3 = getTransforms(batch, 2);
              float b1 = getTransforms(batch, 3);
              float b2 = getTransforms(batch, 4);
              float b3 = getTransforms(batch, 5);
              float c1 = getTransforms(batch, 6);
              float c2 = getTransforms(batch, 7);
              float projection = c1 * xf + c2 * yf + 1.0;
              if (projection == 0.0) {
                outputValue = float(${s});
              } else {
                float inX = (a1 * xf + a2 * yf + a3) / projection;
                float inY = (b1 * xf + b2 * yf + b3) / projection;
                float mapX = mapCoord(inX, float(${t}));
                float mapY = mapCoord(inY, float(${e}));

                if (${u} == 1) {
                  int coordY = int(round(mapY));
                  int coordX = int(round(mapX));
                  outputValue = readWithFillValue(batch, coordY, coordX,
                    channel);
                } else {
                  float yFloor = floor(mapY);
                  float xFloor = floor(mapX);
                  float yCeil = yFloor + 1.0;
                  float xCeil = xFloor + 1.0;
                  float valueYFloor = (xCeil - mapX) *
                  readWithFillValue(batch, int(yFloor), int(xFloor), channel) +
                  (mapX - xFloor) *
                  readWithFillValue(batch, int(yFloor), int(xCeil), channel);
                  float valueYCeil = (xCeil - mapX) *
                  readWithFillValue(batch, int(yCeil), int(xFloor), channel) +
                  (mapX - xFloor) *
                  readWithFillValue(batch, int(yCeil), int(xCeil), channel);
                  outputValue = (yCeil - mapY) * valueYFloor +
                  (mapY - yFloor) * valueYCeil;
                }
              }
              setOutput(outputValue);
            }
        `}};function vO(r){let{inputs:e,backend:t,attrs:n}=r,{image:o,transforms:s}=e,{interpolation:i,fillMode:u,fillValue:l,outputShape:a}=n,[c,p,m,d]=o.shape,[f,h]=a??[p,m],g=[c,f,h,d],x=new Cp(p,m,i,u,l,g);return t.runWebGLProgram(x,[o,s],"float32")}var w_={kernelName:vn,backendName:"webgl",kernelFunc:vO};function SO(r){let{inputs:e,attrs:t,backend:n}=r,{axis:o}=t,{x:s}=e;sr(s,"unique"),console.warn("WARNING: ","UI might be locked temporarily as data is being downloaded");let i=n.readSync(s.dataId),{outputValues:u,outputShape:l,indices:a}=Fw(i,o,s.shape,s.dtype);return[n.makeTensorInfo(l,s.dtype,u),n.makeTensorInfo([a.length],"int32",a)]}var I_={kernelName:Vu,backendName:"webgl",kernelFunc:SO};function _O(r){let{inputs:e,backend:t,attrs:n}=r,{value:o}=e,{axis:s}=n;s<0&&(s+=o.shape.length);let i=o,u=i.shape.length,l=o.shape[s],a=new Array(u-1),c=0;for(let h=0;h<u;h++)h!==s&&(a[c++]=i.shape[h]);let p=[],m=new Array(u).fill(0),d=i.shape.slice();d[s]=1;let f=new Array(l);for(let h=0;h<f.length;h++){m[s]=h;let g=Yt({inputs:{x:i},backend:t,attrs:{begin:m,size:d}}),x=P({inputs:{x:g},backend:t,attrs:{shape:a}});f[h]=x,p.push(g)}return p.forEach(h=>t.disposeIntermediateTensorInfo(h)),f}var v_={kernelName:Gu,backendName:"webgl",kernelFunc:_O};var wp=class{constructor(e,t){this.variableNames=["x","segmentIds"];let n=e.windowSize,o=e.batchSize,s=e.inSize,i=e.numSegments,u=i*Math.ceil(s/n);this.outputShape=[o,u];let l="0.0",a="sumValue",c=Math.floor(n/4)*4,p=n%4,m=`
        sumValue += dot(values, segFilter);
    `,d="";s%n>0&&(d=`
        if (inIdx < 0 || inIdx >= ${s}) {
          return initializationValue;
        }
      `);let f="";s%n>0&&(f=`
        if (inIdx < 0 || inIdx >= ${s}) {
          return -1.0;
        }
      `),this.userCode=`
      const float initializationValue = ${l};

      float getValue(int batch, int inIdx) {
        ${d}
        return getX(batch, inIdx);
      }

      float getSegmentIdAtIndex(int inIdx) {
        ${f}
        return getSegmentIds(inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = int(floor(float(outIdx) / float(
          ${i})) * float(${n}));
        int currentSeg = int(mod(float(outIdx), float(${i})));

        float sumValue = 0.0;

        for (int i = 0; i < ${c}; i += 4) {
          int inIdx = inOffset + i;
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 1)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 2)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 3)) == currentSeg ? 1 : 0
          );

          ${m}
        }

        int inIdx = inOffset + ${c};
        if (${p===1}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            initializationValue,
            initializationValue,
            initializationValue
          );

          int inIdxSeg = int(getSegmentIdAtIndex(inIdx));

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            0,
            0,
            0
          );

          ${m}
        } else if (${p===2}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            initializationValue,
            initializationValue
          );

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 1)) == currentSeg ? 1 : 0,
              0,
              0
          );

          ${m}
        } else if (${p===3}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            initializationValue
          );

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 1)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 2)) == currentSeg ? 1 : 0,
            0
          );

          ${m}
        }
        setOutput(${a});
      }
    `}};function kO(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,segmentIds:s}=e,{numSegments:i}=n,u=o.shape.length,l=[],a=0,c=C.getAxesPermutation([a],u),p=o;c!=null&&(p=ye({inputs:{x:o},backend:t,attrs:{perm:c}}),l.push(p),a=C.getInnerMostAxes(1,u)[0]);let m=C.segment_util.computeOutShape(p.shape,a,i),d=b.sizeFromShape([p.shape[a]]),f=P({inputs:{x:p},backend:t,attrs:{shape:[-1,d]}});l.push(f);let h=An(o.dtype),g=(I,_,$,A,F)=>{let O=I.shape[0],B=I.shape[1],H=C.segment_util.segOpComputeOptimalWindowSize(B,F),K={windowSize:H,inSize:B,batchSize:O,numSegments:F},ie=new wp(K,_),de=t.compileAndRun(ie,[I,$],A);if(l.push(de),de.shape[1]===F)return de;let he=kg({backend:t,attrs:{start:0,stop:F,step:1,dtype:"float32"}}),Ie=Rg({inputs:{x:he},backend:t,attrs:{reps:[B/H]}});return l.push(he),l.push(Ie),g(de,_,Ie,A,F)},x=g(f,"unsortedSegmentSum",s,h,i),y=P({inputs:{x},backend:t,attrs:{shape:m}}),w=y;if(c!=null){l.push(y);let I=C.getUndoAxesPermutation(c);w=ye({inputs:{x:w},backend:t,attrs:{perm:I}})}return l.forEach(I=>t.disposeIntermediateTensorInfo(I)),w}var S_={kernelName:hx,backendName:"webgl",kernelFunc:kO};var TO=[aI,uI,lI,cI,mI,dI,fI,hI,bI,yI,CI,wI,II,vI,SI,_I,kI,TI,EI,RI,NI,$I,FI,DI,PI,LI,WI,VI,Yw,zI,qI,KI,jI,XI,YI,QI,ZI,JI,ev,tv,ov,sv,av,iv,uv,lv,cv,pv,mv,dv,fv,hv,gv,xv,bv,yv,wv,Iv,vv,Sv,kv,Tv,Ev,Rv,Nv,Av,$v,Fv,Dv,Xw,Pv,HI,Mv,Ov,Bv,Qw,Lv,Uv,Wv,Vv,Gv,zv,Hv,qv,Kv,jv,Yv,Qv,Zv,Jv,eS,tS,nS,sS,aS,iS,uS,lS,fS,eI,hS,gS,xS,bS,MI,yS,IS,vS,SS,_S,Zw,kS,TS,ES,RS,NS,OI,cS,AS,$S,FS,rI,DS,PS,MS,OS,BS,LS,US,WS,VS,GS,zS,HS,qS,KS,jS,XS,AI,dS,YS,QS,ZS,JS,e_,t_,r_,n_,s_,a_,u_,l_,c_,p_,m_,d_,f_,mS,oI,h_,g_,x_,b_,C_,w_,sI,I_,v_,S_,CS];for(let r of TO)Hu(r);var q;(function(r){r[r.float32=0]="float32",r[r.int32=1]="int32",r[r.bool=2]="bool",r[r.string=3]="string",r[r.complex64=4]="complex64"})(q||(q={}));var Yr;(function(r){r[r.linear=0]="linear",r[r.relu=1]="relu",r[r.relu6=2]="relu6",r[r.prelu=3]="prelu",r[r.leakyrelu=4]="leakyrelu",r[r.sigmoid=5]="sigmoid",r[r.elu=6]="elu"})(Yr||(Yr={}));var __;function EO(r){__=r.wasm.cwrap(ca,null,["number","array","number","number","array","number","number","number","number","number","number","number","number"])}function RO(r){let{inputs:e,backend:t,attrs:n}=r,{a:o,b:s,bias:i,preluActivationWeights:u}=e;if(o.dtype!=="float32"||s.dtype!=="float32")throw new Error("_FusedMatMul for non non-float32 tensors not yet supported.");let{transposeA:l,transposeB:a,activation:c,leakyreluAlpha:p}=n,m=t.dataIdMap.get(o.dataId).id,d=t.dataIdMap.get(s.dataId).id,f=0;if(i!=null){let F=t.dataIdMap.get(i.dataId);if(F.shape.length!==1)throw new Error(`_FusedMatMul only supports rank-1 bias but got rank ${F.shape.length}.`);f=F.id}let h=u==null?0:t.dataIdMap.get(u.dataId).id,g=Yr[c];if(g==null)throw new Error(`${c} activation not yet supported for FusedConv2D in the wasm backend.`);let x=l?o.shape[2]:o.shape[1],y=a?s.shape[1]:s.shape[2],w=Cr.assertAndGetBroadcastShape(o.shape.slice(0,-2),s.shape.slice(0,-2)),I=t.makeOutput([...w,x,y],o.dtype),_=t.dataIdMap.get(I.dataId).id,$=new Uint8Array(new Int32Array(o.shape).buffer),A=new Uint8Array(new Int32Array(s.shape).buffer);return __(m,$,o.shape.length,d,A,s.shape.length,l,a,g,f,h,p||0,_),I}var k_={kernelName:ca,backendName:"wasm",setupFunc:EO,kernelFunc:RO};function V(r,e){let t;function n(s){t=s.wasm.cwrap(r,null,["number","number","number"])}function o(s){let{backend:i,inputs:{x:u}}=s,l=i.dataIdMap.get(u.dataId).id,a=i.makeOutput(u.shape,e||u.dtype),c=i.dataIdMap.get(a.dataId).id;return b.sizeFromShape(a.shape)===0||t(l,q[u.dtype],c),a}return{kernelName:r,backendName:"wasm",setupFunc:n,kernelFunc:o}}var T_=V("Abs");var E_=V(Ki);var R_=V(ji);function oe(r,e,t){let n;function o(i){n=i.wasm.cwrap(r,null,["number","array","number","number","array","number","number","number"])}function s(i){let{backend:u,inputs:l}=i,{a,b:c}=l,p=u.dataIdMap.get(a.dataId).id,m=u.dataIdMap.get(c.dataId).id,d=t??a.dtype,f=C.assertAndGetBroadcastShape(a.shape,c.shape),h=u.makeOutput(f,d);if(b.sizeFromShape(f)===0)return h;let g=new Uint8Array(new Int32Array(a.shape).buffer),x=new Uint8Array(new Int32Array(c.shape).buffer),y=u.dataIdMap.get(h.dataId).id;return n(p,g,a.shape.length,m,x,c.shape.length,q[a.dtype],y),h}return{kernelName:r,backendName:"wasm",setupFunc:o,kernelFunc:s}}var NO=!0,N_=oe("Add",NO);var A_;function AO(r){A_=r.wasm.cwrap(As,null,["array","number","number","number"])}function $O(r){let{inputs:e,backend:t}=r,n=t.makeOutput(e[0].shape,e[0].dtype);if(b.sizeFromShape(n.shape)===0)return n;let o=e.map(u=>t.dataIdMap.get(u.dataId).id),s=new Uint8Array(new Int32Array(o).buffer),i=t.dataIdMap.get(n.dataId).id;return A_(s,o.length,q[n.dtype],i),n}var $_={kernelName:As,backendName:"wasm",setupFunc:AO,kernelFunc:$O};function qn(r){let{inputs:{x:e},backend:t}=r;if(e.dtype==="string")return Vo(t.readSync(e.dataId),e.shape,e.dtype);let n=t.makeOutput(e.shape,e.dtype),o=t.typedArrayFromHeap(e);return t.typedArrayFromHeap(n).set(o),n}var F_={kernelName:dr,backendName:"wasm",kernelFunc:qn};var D_;function FO(r){D_=r.wasm.cwrap(hr,null,["number","array","number","number","number","array","number"])}function Ft(r){let{inputs:e,backend:t,attrs:n}=r,[o,s]=PO(e.x.shape,n.perm),i=!0;for(let f=0;f<s.length;f++)s[f]!==f&&(i=!1);let u=DO(e.x.shape,n.perm),l={dataId:e.x.dataId,shape:o,dtype:e.x.dtype};if(i){let f=qn({inputs:e,backend:t});return f.shape=u,f}let a=t.makeOutput(u,l.dtype),c=t.dataIdMap.get(l.dataId).id,p=t.dataIdMap.get(a.dataId).id,m=new Uint8Array(new Int32Array(s).buffer),d=new Uint8Array(new Int32Array(l.shape).buffer);return D_(c,d,l.shape.length,q[l.dtype],p,m,s.length),a}function DO(r,e){let t=new Array(r.length);for(let n=0;n<t.length;n++)t[n]=r[e[n]];return t}function PO(r,e){let t=[],n=[];for(let o=0;o<r.length;++o)r[o]!==1&&t.push(r[o]),r[e[o]]!==1&&n.push(e[o]);for(let o=0;o<n.length;++o){let s=-1;for(let i=0;i<n.length;++i)n[i]>=o&&(s===-1||n[s]>n[i])&&(s=i);n[s]=o}return[t,n]}var P_={kernelName:hr,backendName:"wasm",kernelFunc:Ft,setupFunc:FO};function it(r,e,t){let n=r.shape,o=r.shape.length,s=b.parseAxisParam(e,n),i=s,u=C.getAxesPermutation(i,o),l=null,a=!1;if(u!=null){let c=new Array(o);for(let d=0;d<c.length;d++)c[d]=n[u[d]];i=C.getInnerMostAxes(i.length,o),l=Ft({inputs:{x:r},attrs:{perm:u},backend:t});let p=t.dataIdMap.get(r.dataId).id;t.dataIdMap.get(l.dataId).id!==p&&(a=!0)}return{transposed:l,originalAxes:s,axes:i,inputWasTransposed:a}}var M_;function MO(r){M_=r.wasm.cwrap("All",null,["number, number, number"])}function OO(r){let{backend:e,inputs:t,attrs:n}=r,{axis:o,keepDims:s}=n,{x:i}=t,l=e.dataIdMap.get(i.dataId).id,a=i,{transposed:c,axes:p,originalAxes:m,inputWasTransposed:d}=it(i,o,e);if(d){let w=e.dataIdMap.get(c.dataId).id;a=c,l=w}let f=a.shape.length;C.assertAxesAreInnerMostDims("all",p,f);let[h,g]=C.computeOutAndReduceShapes(a.shape,p),x=b.sizeFromShape(g),y=e.makeOutput(h,i.dtype);if(b.sizeFromShape(a.shape)!==0){let w=e.dataIdMap.get(y.dataId).id;M_(l,x,w)}if(d&&e.disposeData(c.dataId),s){let w=C.expandShapeToKeepDim(y.shape,m);y.shape=w}return y}var O_={kernelName:"All",backendName:"wasm",setupFunc:MO,kernelFunc:OO};var B_;function BO(r){B_=r.wasm.cwrap("Any",null,["number, number, number"])}function LO(r){let{backend:e,inputs:t,attrs:n}=r,{axis:o,keepDims:s}=n,{x:i}=t,l=e.dataIdMap.get(i.dataId).id,a=i,{transposed:c,axes:p,originalAxes:m,inputWasTransposed:d}=it(i,o,e);if(d){let w=e.dataIdMap.get(c.dataId).id;a=c,l=w}let f=a.shape.length;C.assertAxesAreInnerMostDims("any",p,f);let[h,g]=C.computeOutAndReduceShapes(a.shape,p),x=b.sizeFromShape(g),y=e.makeOutput(h,i.dtype);if(b.sizeFromShape(a.shape)!==0){let w=e.dataIdMap.get(y.dataId).id;B_(l,x,w)}if(d&&e.disposeData(c.dataId),s){let w=C.expandShapeToKeepDim(y.shape,m);y.shape=w}return y}var L_={kernelName:"Any",backendName:"wasm",setupFunc:BO,kernelFunc:LO};function Ip(r){let e;function t(o){e=o.wasm.cwrap(r,null,["number","number","number","number","number"])}function n(o){let{backend:s,inputs:i,attrs:u}=o,{axis:l}=u,{x:a}=i,c=s.dataIdMap.get(a.dataId).id,p=c,m=a,{transposed:d,axes:f,inputWasTransposed:h}=it(a,l,s);if(h){let _=s.dataIdMap.get(d.dataId).id;_!==c&&(m=d,p=_)}let g=m.shape.slice(0,-1),x=s.makeOutput(g,"int32"),y=s.dataIdMap.get(x.dataId).id,w=b.sizeFromShape(x.shape),I=m.shape[f[0]];return e(p,q[m.dtype],w,I,y),h&&s.disposeData(d.dataId),x}return{kernelName:r,backendName:"wasm",setupFunc:t,kernelFunc:n}}var U_=Ip(Xi);var W_=Ip(Yi);var V_=V(Qi);var G_=V(Zi);var z_=V(Ji);var H_=oe(tu,!1);var q_=V(eu);var K_;function UO(r){K_=r.wasm.cwrap($s,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function WO(r){let{inputs:e,attrs:t,backend:n}=r,o=e.x,s=n.dataIdMap.get(o.dataId).id,{filterSize:i,strides:u,pad:l,dimRoundingMode:a}=t,c=C.computePool2DInfo(o.shape,i,u,1,l,a),p=c.filterHeight,m=c.filterWidth,d=c.padInfo.top,f=c.padInfo.right,h=c.padInfo.bottom,g=c.padInfo.left,x=c.strideHeight,y=c.strideWidth,w=c.inChannels;if(c.dataFormat!=="channelsLast")throw new Error(`wasm backend does not support dataFormat:'${c.dataFormat}'. Please use 'channelsLast'.`);if(c.dilationWidth!==1||c.dilationHeight!==1)throw new Error(`was backend only supports average pooling with dilation = [1, 1], got [${c.dilationHeight}, ${c.dilationWidth}].`);let I=n.makeOutput(c.outShape,"float32"),_=n.dataIdMap.get(I.dataId).id;return K_(s,o.shape[0],o.shape[1],o.shape[2],p,m,d,f,h,g,x,y,w,_),I}var j_={kernelName:$s,backendName:"wasm",setupFunc:UO,kernelFunc:WO};var X_;function VO(r){X_=r.wasm.cwrap("AvgPool3D",null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function GO(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{filterSize:s,strides:i,pad:u,dimRoundingMode:l,dataFormat:a}=n,c=C.computePool3DInfo(o.shape,s,i,1,u,l,a),p=t.makeOutput(c.outShape,o.dtype);return X_(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(p.dataId).id,c.batchSize,c.inChannels,c.inDepth,c.inHeight,c.inWidth,c.outDepth,c.outHeight,c.outWidth,c.strideDepth,c.strideHeight,c.strideWidth,c.dilationDepth,c.dilationHeight,c.dilationWidth,c.effectiveFilterDepth,c.effectiveFilterHeight,c.effectiveFilterWidth,c.padInfo.front,c.padInfo.top,c.padInfo.left),p}var Y_={kernelName:nu,backendName:"wasm",setupFunc:VO,kernelFunc:GO};var Q_;function zO(r){Q_=r.wasm.cwrap("AvgPool3DGrad",null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function HO(r){let{inputs:e,backend:t,attrs:n}=r,{dy:o,input:s}=e,{filterSize:i,strides:u,pad:l,dimRoundingMode:a}=n,c=C.computePool3DInfo(s.shape,i,u,1,l,a),p=t.makeOutput(s.shape,s.dtype);return Q_(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(p.dataId).id,c.batchSize,c.inChannels,c.inDepth,c.inHeight,c.inWidth,c.outDepth,c.outHeight,c.outWidth,c.strideDepth,c.strideHeight,c.strideWidth,c.dilationDepth,c.dilationHeight,c.dilationWidth,c.effectiveFilterDepth,c.effectiveFilterHeight,c.effectiveFilterWidth,c.padInfo.front,c.padInfo.top,c.padInfo.left,c.filterDepth,c.filterHeight,c.filterWidth),p}var Z_={kernelName:ou,backendName:"wasm",setupFunc:zO,kernelFunc:HO};var J_;function qO(r){J_=r.wasm.cwrap("AvgPoolGrad",null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function KO(r){let{inputs:e,backend:t,attrs:n}=r,{dy:o,input:s}=e,{filterSize:i,strides:u,pad:l}=n,a=C.computePool2DInfo(s.shape,i,u,1,l),c=t.makeOutput(s.shape,s.dtype);return J_(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(c.dataId).id,a.batchSize,a.inChannels,a.inHeight,a.inWidth,a.outHeight,a.outWidth,a.strideHeight,a.strideWidth,a.dilationHeight,a.dilationWidth,a.effectiveFilterHeight,a.effectiveFilterWidth,a.padInfo.top,a.padInfo.left,a.filterHeight,a.filterWidth),c}var e0={kernelName:ru,backendName:"wasm",setupFunc:qO,kernelFunc:KO};function De(r){let{inputs:e,attrs:t}=r,{x:n}=e,{shape:o}=t,s=b.sizeFromShape(n.shape),i=b.inferFromImplicitShape(o,s);return b.assert(s===b.sizeFromShape(i),()=>`new shape: ${i}, old shape: ${n.shape}. New shape and old shape must have the same number of elements.`),r.backend.incRef(n.dataId),{dataId:n.dataId,shape:i,dtype:n.dtype}}var t0={kernelName:To,backendName:"wasm",kernelFunc:De};var r0;function jO(r){r0=r.wasm.cwrap(Fs,null,["number","array","number","number","array","number","number","number","number"])}function XO(r){let{inputs:e,backend:t,attrs:n}=r,{a:o,b:s}=e,{transposeA:i,transposeB:u}=n;if(o.dtype!=="float32"||s.dtype!=="float32")throw new Error("BatchMatMul for non non-float32 tensors not yet supported.");let l=o.shape.length,a=s.shape.length,c=i?o.shape[l-2]:o.shape[l-1],p=u?s.shape[a-1]:s.shape[a-2],m=i?o.shape[l-1]:o.shape[l-2],d=u?s.shape[a-2]:s.shape[a-1],f=o.shape.slice(0,-2),h=s.shape.slice(0,-2),g=b.sizeFromShape(f),x=b.sizeFromShape(h),w=Cr.assertAndGetBroadcastShape(o.shape.slice(0,-2),s.shape.slice(0,-2)).concat([m,d]);b.assert(c===p,()=>`Error in matMul: inner shapes (${c}) and (${p}) of Tensors with shapes ${o.shape} and ${s.shape} and transposeA=${i} and transposeB=${u} must match.`);let I=i?[g,c,m]:[g,m,c],_=u?[x,d,p]:[x,p,d],$=De({inputs:{x:o},backend:t,attrs:{shape:I}}),A=De({inputs:{x:s},backend:t,attrs:{shape:_}}),F=t.dataIdMap.get($.dataId).id,O=t.dataIdMap.get(A.dataId).id,B=i?$.shape[2]:$.shape[1],H=u?A.shape[1]:A.shape[2],K=Math.max(g,x),ie=t.makeOutput([K,B,H],$.dtype),de=t.dataIdMap.get(ie.dataId).id,he=new Uint8Array(new Int32Array($.shape).buffer),Ie=new Uint8Array(new Int32Array(A.shape).buffer);return r0(F,he,$.shape.length,O,Ie,A.shape.length,i,u,de),t.disposeData($.dataId),t.disposeData(A.dataId),ie.shape=w,ie}var n0={kernelName:Fs,backendName:"wasm",setupFunc:jO,kernelFunc:XO};function Vt(r){let{inputs:{x:e},attrs:{begin:t,size:n},backend:o}=r,[s,i]=Oe.parseSliceParams(e,t,n),u=Oe.isSliceContinous(e.shape,s,i),l=o.readSync(e.dataId),a=o.makeOutput(i,e.dtype),c=b.computeStrides(e.shape),p=o.dataIdMap.get(a.dataId);if(u){let f=Oe.computeFlatOffset(s,c);return e.dtype==="string"?p.stringBytes=l.slice(f,f+b.sizeFromShape(i)):o.typedArrayFromHeap(a).set(l.subarray(f,f+b.sizeFromShape(i))),a}if(e.dtype==="string"){let f=us(l,s,i,e.shape,e.dtype);return p.stringBytes=f,a}let m=o.typedArrayFromHeap(a),d=e.shape.length;if(d===2)YO(l,c[0],m,s,i);else if(d===3)QO(l,c[0],c[1],m,s,i);else if(d===4)ZO(l,c[0],c[1],c[2],m,s,i);else{let f=us(l,s,i,e.shape,e.dtype);m.set(f)}return a}function YO(r,e,t,n,o){let s=0,i=n[0],u=n[1],l=i+o[0];for(let a=i;a<l;a++){let c=a*e+u;t.set(r.subarray(c,c+o[1]),s),s+=o[1]}}function QO(r,e,t,n,o,s){let i=0,u=o[0],l=o[1],a=o[2],c=u+s[0],p=l+s[1];for(let m=u;m<c;m++)for(let d=l;d<p;d++){let f=m*e+d*t+a;n.set(r.subarray(f,f+s[2]),i),i+=s[2]}}function ZO(r,e,t,n,o,s,i){let u=0,l=s[0],a=s[1],c=s[2],p=l+i[0],m=a+i[1],d=c+i[2],f=s[3];for(let h=l;h<p;h++)for(let g=a;g<m;g++)for(let x=c;x<d;x++){let y=h*e+g*t+x*n+f;o.set(r.subarray(y,y+i[3]),u),u+=i[3]}}var o0={kernelName:In,backendName:"wasm",kernelFunc:Vt};function JO(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{blockShape:s,crops:i}=n,u=s.reduce((x,y)=>x*y),l=C.getReshaped(o.shape,s,u),a=C.getPermuted(l.length,s.length),c=C.getReshapedPermuted(o.shape,s,u),p=C.getSliceBeginCoords(i,s.length),m=C.getSliceSize(c,i,s.length),d=De({inputs:{x:o},backend:t,attrs:{shape:l}}),f=Ft({inputs:{x:d},backend:t,attrs:{perm:a}}),h=De({inputs:{x:f},backend:t,attrs:{shape:c}}),g=Vt({inputs:{x:h},backend:t,attrs:{begin:p,size:m}});return t.disposeData(d.dataId),t.disposeData(f.dataId),t.disposeData(h.dataId),g}var s0={kernelName:su,backendName:"wasm",kernelFunc:JO};var a0;function eB(r){a0=r.wasm.cwrap(an,null,["number","number","boolean","number","number","number"])}function tB(r){let{backend:e,inputs:t,attrs:n}=r,{x:o,weights:s}=t,{size:i}=n,u=s.shape.reduce((p,m)=>p*m,1)!==0,l=o.shape.length===1?[i]:[o.shape[0],i],a=e.makeOutput(l,s.dtype);function c(p){return e.dataIdMap.get(p.dataId).id}return a0(c(o),i,u,c(s),q[s.dtype],c(a)),a}var i0={kernelName:an,backendName:"wasm",setupFunc:eB,kernelFunc:tB};var rB=!0,u0=oe(co,rB);function nB(r){let{inputs:e,backend:t}=r,{s0:n,s1:o}=e,s=t.typedArrayFromHeap(n),i=t.typedArrayFromHeap(o),u=C.assertAndGetBroadcastShape(Array.from(s),Array.from(i));return t.makeOutput([u.length],"int32",void 0,new Int32Array(u))}var l0={kernelName:au,backendName:"wasm",kernelFunc:nB};function xt(r){let{inputs:{x:e},attrs:{dtype:t},backend:n}=r,o=n.makeOutput(e.shape,t),s=n.typedArrayFromHeap(e);return n.typedArrayFromHeap(o).set(s),o}var c0={kernelName:mr,backendName:"wasm",kernelFunc:xt};var p0=V(po);var m0;function oB(r){m0=r.wasm.cwrap(Ds,null,["number","number","number","number"])}function sB(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{clipValueMin:s,clipValueMax:i}=n,u=t.dataIdMap.get(o.dataId).id,l=t.makeOutput(o.shape,o.dtype),a=t.dataIdMap.get(l.dataId).id;return m0(u,s,i,a),l}var d0={kernelName:Ds,backendName:"wasm",setupFunc:oB,kernelFunc:sB};function Ng(r){let{inputs:e,backend:t}=r,n=b.parseAxisParam(r.attrs.axis,e[0].shape)[0],o=e.map(d=>d.shape);C.assertParamsConsistent(o,n);let s=C.computeOutShape(e.map(d=>d.shape),n),i=e.filter(d=>b.sizeFromShape(d.shape)>0);if(i.length===1)return qn({inputs:{x:i[0]},backend:t});let u=t.makeOutput(s,e[0].dtype);if(b.sizeFromShape(s)===0)return u;if(i[0].dtype==="string"){let d=i.map(w=>{let _=[-1,b.sizeFromShape(w.shape.slice(n))];return De({inputs:{x:w},backend:t,attrs:{shape:_}})}),f=d.map(w=>({vals:t.readSync(w.dataId),shape:w.shape}));s=C.computeOutShape(d.map(w=>w.shape),1);let h=d[0].shape[0]===1,g=Ma(f,s,e[0].dtype,h),x=C.computeOutShape(i.map(w=>w.shape),n);u.shape=x;let y=t.dataIdMap.get(u.dataId);return y.stringBytes=C.fromStringArrayToUint8(g),d.forEach(w=>t.disposeData(w.dataId)),u}let l=b.sizeFromShape(i[0].shape.slice(0,n)),a=0,c=i.map(d=>{let f=b.sizeFromShape(d.shape.slice(n));return a+=f,f}),p=i.map(d=>t.typedArrayFromHeap(d)),m=t.typedArrayFromHeap(u);for(let d=0;d<l;d++){let f=d*a;for(let h=0;h<p.length;h++){let g=c[h],x=d*g,y=p[h].subarray(x,x+g);m.set(y,f),f+=g}}return u}var f0={kernelName:mo,backendName:"wasm",kernelFunc:Ng};var h0;function aB(r){h0=r.wasm.cwrap(un,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function iB(r){let{inputs:e,attrs:t,backend:n}=r,{x:o,filter:s}=e,i=n.dataIdMap.get(o.dataId).id,u=n.dataIdMap.get(s.dataId).id,{strides:l,dilations:a,pad:c,dimRoundingMode:p,dataFormat:m}=t,d=C.convertConv2DDataFormat(m),f=C.computeConv2DInfo(o.shape,s.shape,l,a,c,p,!1,d),h=f.filterHeight,g=f.filterWidth,x=f.padInfo.top,y=f.padInfo.right,w=f.padInfo.bottom,I=f.padInfo.left,_=f.dilationHeight,$=f.dilationWidth,A=f.strideHeight,F=f.strideWidth,O=f.inChannels,B=f.outChannels,H=f.padInfo.type==="SAME"?1:0;if(f.dataFormat!=="channelsLast")throw new Error(`wasm backend Conv2D does not support dataFormat:'${f.dataFormat}'. Please use 'channelsLast'.`);let K=n.makeOutput(f.outShape,"float32"),ie=n.dataIdMap.get(K.dataId).id;return h0(i,o.shape[0],o.shape[1],o.shape[2],u,h,g,x,y,w,I,H,_,$,A,F,O,B,ie),K}var g0={kernelName:un,backendName:"wasm",setupFunc:aB,kernelFunc:iB};var x0;function uB(r){x0=r.wasm.cwrap(ln,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function lB(r){let{backend:e,inputs:t,attrs:n}=r,{dy:o,filter:s}=t,{strides:i,pad:u,dataFormat:l,dimRoundingMode:a,inputShape:c}=n,p=1,m=C.convertConv2DDataFormat(l),d=C.computeConv2DInfo(c,s.shape,i,p,u,a,!1,m),{batchSize:f,filterHeight:h,filterWidth:g,inChannels:x,inHeight:y,inWidth:w,outChannels:I,outHeight:_,outWidth:$,strideHeight:A,strideWidth:F}=d,O=h-1-d.padInfo.top,B=g-1-d.padInfo.left,H=d.dataFormat==="channelsLast",K=b.computeStrides(d.inShape),ie=b.computeStrides(o.shape),[de,he,Ie]=b.computeStrides(s.shape),ue=K[0],ke=H?K[1]:K[2],je=H?K[2]:1,He=H?1:K[1],nt=ie[0],Fe=H?ie[1]:ie[2],Pe=H?ie[2]:1,ge=H?1:ie[1],Dt=e.makeOutput(d.inShape,"float32"),Et=e.dataIdMap.get(Dt.dataId).id,ir=e.dataIdMap.get(o.dataId).id,ys=e.dataIdMap.get(s.dataId).id;return x0(ir,ys,f,h,g,y,w,x,_,$,I,A,F,O,B,de,he,Ie,ue,ke,je,He,nt,Fe,Pe,ge,Et),Dt}var b0={kernelName:ln,backendName:"wasm",setupFunc:uB,kernelFunc:lB};var y0;function cB(r){y0=r.wasm.cwrap(Ms,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function pB(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,filter:s}=e,{strides:i,pad:u,dilations:l}=n;if(o.dtype!=="float32")throw new Error(`Tensor x must have dtype float32, got ${o.dtype}`);if(s.dtype!=="float32")throw new Error(`Tensor filter must have dtype float32, got ${s.dtype}`);let a=C.computeConv3DInfo(o.shape,s.shape,i,l,u),c=t.makeOutput(a.outShape,o.dtype);return y0(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(s.dataId).id,t.dataIdMap.get(c.dataId).id,a.batchSize,a.inDepth,a.inHeight,a.inWidth,a.inChannels,a.outDepth,a.outHeight,a.outWidth,a.outChannels,a.strideDepth,a.strideHeight,a.strideWidth,a.dilationDepth,a.dilationHeight,a.dilationWidth,a.filterDepth,a.filterHeight,a.filterWidth,a.padInfo.front,a.padInfo.top,a.padInfo.left),c}var C0={kernelName:Ms,backendName:"wasm",setupFunc:cB,kernelFunc:pB};var w0;function mB(r){w0=r.wasm.cwrap(Os,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function dB(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,dy:s}=e,{strides:i,pad:u,filterShape:l}=n;if(o.dtype!=="float32")throw new Error(`Tensor dy must have dtype float32, got ${o.dtype}`);if(s.dtype!=="float32")throw new Error(`Tensor filter must have dtype float32, got ${s.dtype}`);let a=C.computeConv3DInfo(o.shape,l,i,1,u),c=t.makeOutput(a.filterShape,s.dtype);return w0(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(s.dataId).id,t.dataIdMap.get(c.dataId).id,a.batchSize,a.inDepth,a.inHeight,a.inWidth,a.inChannels,a.outDepth,a.outHeight,a.outWidth,a.outChannels,a.strideDepth,a.strideHeight,a.strideWidth,a.dilationDepth,a.dilationHeight,a.dilationWidth,a.filterDepth,a.filterHeight,a.filterWidth,a.padInfo.front,a.padInfo.top,a.padInfo.left),c}var I0={kernelName:Os,backendName:"wasm",setupFunc:mB,kernelFunc:dB};var v0;function fB(r){v0=r.wasm.cwrap(Bs,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function hB(r){let{inputs:e,backend:t,attrs:n}=r,{dy:o,filter:s}=e,{pad:i,strides:u,inputShape:l}=n;if(o.dtype!=="float32")throw new Error(`Tensor dy must have dtype float32, got ${o.dtype}`);if(s.dtype!=="float32")throw new Error(`Tensor filter must have dtype float32, got ${s.dtype}`);let a=C.computeConv3DInfo(l,s.shape,u,1,i),c=t.makeOutput(a.inShape,o.dtype);return v0(t.dataIdMap.get(s.dataId).id,t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(c.dataId).id,a.batchSize,a.inDepth,a.inHeight,a.inWidth,a.inChannels,a.outDepth,a.outHeight,a.outWidth,a.outChannels,a.strideDepth,a.strideHeight,a.strideWidth,a.dilationDepth,a.dilationHeight,a.dilationWidth,a.filterDepth,a.filterHeight,a.filterWidth,a.padInfo.front,a.padInfo.top,a.padInfo.left),c}var S0={kernelName:Bs,backendName:"wasm",setupFunc:fB,kernelFunc:hB};var _0=V("Cos");var k0=V(uu);var Ag;(function(r){r[r.bilinear=0]="bilinear",r[r.nearest=1]="nearest"})(Ag||(Ag={}));var T0;function gB(r){T0=r.wasm.cwrap(cn,null,["number","number","number","number","array","number","number","number","number","number"])}function xB(r){let{backend:e,inputs:t,attrs:n}=r,{method:o,extrapolationValue:s,cropSize:i}=n,{image:u,boxes:l,boxInd:a}=t,c=l.shape[0],[p,m]=i,d=[c,p,m,u.shape[3]],f=e.dataIdMap.get(u.dataId),h;u.dtype!=="float32"&&(h=xt({backend:e,inputs:{x:u},attrs:{dtype:"float32"}}),f=e.dataIdMap.get(h.dataId));let g=f.id,x=e.dataIdMap.get(l.dataId).id,y=e.dataIdMap.get(a.dataId).id,w=e.makeOutput(d,"float32"),I=e.dataIdMap.get(w.dataId).id,_=new Uint8Array(new Int32Array(u.shape).buffer);return T0(g,x,y,c,_,p,m,Ag[o],s,I),h!=null&&e.disposeData(h.dataId),w}var E0={kernelName:cn,backendName:"wasm",setupFunc:gB,kernelFunc:xB};var R0;function bB(r){R0=r.wasm.cwrap(Ls,null,["number","number","number","number","number","number"])}function yB(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{axis:s,exclusive:i,reverse:u}=n,l=o.shape.length;b.assert(o.dtype==="float32"||o.dtype==="int32",()=>`cumprod does not support ${o.dtype} tensors in the WASM backend`);let a=C.getAxesPermutation([s],l),c=o;a!==null&&(c=Ft({inputs:{x:o},attrs:{perm:a},backend:t}));let p=C.getInnerMostAxes(1,l)[0];C.assertAxesAreInnerMostDims("cumprod",[p],l);let m=t.makeOutput(c.shape,c.dtype),d=c.shape[p],f=t.dataIdMap.get(c.dataId).id,h=t.dataIdMap.get(m.dataId).id;R0(f,i?1:0,u?1:0,d,h,q[o.dtype]);let g=m;if(a!==null){let x=C.getUndoAxesPermutation(a);g=Ft({inputs:{x:m},attrs:{perm:x},backend:t}),t.disposeData(c.dataId),t.disposeData(m.dataId)}return g}var N0={kernelName:Ls,backendName:"wasm",setupFunc:bB,kernelFunc:yB};var A0;function CB(r){A0=r.wasm.cwrap(Us,null,["number","number","number","number","number","number"])}function wB(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{axis:s,exclusive:i,reverse:u}=n,l=o.shape.length;b.assert(o.dtype==="float32"||o.dtype==="int32",()=>`cumsum does not support ${o.dtype} tensors in the WASM backend`);let a=C.getAxesPermutation([s],l),c=o;a!==null&&(c=Ft({inputs:{x:o},attrs:{perm:a},backend:t}));let p=C.getInnerMostAxes(1,l)[0];C.assertAxesAreInnerMostDims("cumsum",[p],l);let m=t.makeOutput(c.shape,c.dtype),d=c.shape[p],f=t.dataIdMap.get(c.dataId).id,h=t.dataIdMap.get(m.dataId).id;A0(f,i?1:0,u?1:0,d,h,q[o.dtype]);let g=m;if(a!==null){let x=C.getUndoAxesPermutation(a);g=Ft({inputs:{x:m},attrs:{perm:x},backend:t}),t.disposeData(c.dataId),t.disposeData(m.dataId)}return g}var $0={kernelName:Us,backendName:"wasm",setupFunc:CB,kernelFunc:wB};var F0;function IB(r){F0=r.wasm.cwrap("DenseBincount",null,["number","array","number","number","boolean","number","number","boolean","number"])}function vB(r){let{backend:e,inputs:t,attrs:n}=r,{x:o,weights:s}=t,{size:i,binaryOutput:u}=n,l=s.shape.reduce((m,d)=>m*d,1)!==0,a=o.shape.length===1?[i]:[o.shape[0],i],c=e.makeOutput(a,s.dtype);function p(m){return e.dataIdMap.get(m.dataId).id}return F0(p(o),new Uint8Array(new Int32Array(o.shape).buffer),o.shape.length,i,l,p(s),q[s.dtype],u,p(c)),c}var D0={kernelName:lu,backendName:"wasm",setupFunc:IB,kernelFunc:vB};var P0;function SB(r){P0=r.wasm.cwrap(Ws,null,["number","number","number","array","number","array","array","number","number"])}function _B(r){let{backend:e,inputs:t,attrs:n}=r,{x:o}=t,{blockSize:s,dataFormat:i}=n,u=o.shape[0],l=i==="NHWC"?o.shape[1]:o.shape[2],a=i==="NHWC"?o.shape[2]:o.shape[3],c=i==="NHWC"?o.shape[3]:o.shape[1],p=l*s,m=a*s,d=c/(s*s),f=i==="NHWC"?[u,p,m,d]:[u,d,p,m],h=e.makeOutput(f,"float32"),x=e.dataIdMap.get(o.dataId).id,y=new Uint8Array(new Int32Array(b.computeStrides(o.shape)).buffer),w=new Uint8Array(new Int32Array(f).buffer),I=new Uint8Array(new Int32Array(b.computeStrides(f)).buffer),_=e.dataIdMap.get(h.dataId).id;return P0(x,s,i==="NHWC"?1:0,y,o.shape.length-1,w,I,f.length,_),h}var M0={kernelName:Ws,backendName:"wasm",setupFunc:SB,kernelFunc:_B};var O0;function kB(r){O0=r.wasm.cwrap(Vs,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function TB(r){let{inputs:e,attrs:t,backend:n}=r,{x:o,filter:s}=e,i=n.dataIdMap.get(o.dataId).id,u=n.dataIdMap.get(s.dataId).id,{strides:l,dilations:a,pad:c,dimRoundingMode:p}=t,m=a??[1,1],d=C.computeConv2DInfo(o.shape,s.shape,l,m,c,p,!0),f=d.filterHeight,h=d.filterWidth,g=d.padInfo.top,x=d.padInfo.right,y=d.padInfo.bottom,w=d.padInfo.left,I=d.dilationHeight,_=d.dilationWidth,$=d.strideHeight,A=d.strideWidth,F=d.inChannels,O=d.outChannels,B=d.padInfo.type==="SAME"?1:0;if(d.dataFormat!=="channelsLast")throw new Error(`wasm backend DepthwiseConv2dNative does not support dataFormat:'${d.dataFormat}'. Please use 'channelsLast'.`);let H=n.makeOutput(d.outShape,"float32"),K=n.dataIdMap.get(H.dataId).id;return O0(i,o.shape[0],o.shape[1],o.shape[2],u,f,h,g,x,y,w,B,I,_,$,A,F,O,K),H}var B0={kernelName:Vs,backendName:"wasm",setupFunc:kB,kernelFunc:TB};var L0;function EB(r){L0=r.wasm.cwrap("Diag",null,["number","number","number","number"])}function RB(r){let{inputs:e,backend:t}=r,{x:n}=e,o=b.sizeFromShape(n.shape),s=t.makeOutput([...n.shape,...n.shape],n.dtype);return L0(t.dataIdMap.get(n.dataId).id,q[n.dtype],o,t.dataIdMap.get(s.dataId).id),s}var U0={kernelName:cu,backendName:"wasm",setupFunc:EB,kernelFunc:RB};var W0;function NB(r){W0=r.wasm.cwrap(Gs,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function AB(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,filter:s}=e,{strides:i,pad:u,dilations:l}=n;if(o.dtype!==s.dtype)throw new Error(`Dilation2D error: x must have the same dtype as filter. Got ${o.dtype} and ${s.dtype}`);let a=C.computeDilation2DInfo(o.shape,s.shape,i,u,"NHWC",l),c=t.makeOutput(a.outShape,o.dtype);return W0(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(s.dataId).id,t.dataIdMap.get(c.dataId).id,q[o.dtype],a.batchSize,a.inChannels,a.inHeight,a.inWidth,a.outHeight,a.outWidth,a.strideHeight,a.strideWidth,a.dilationHeight,a.dilationWidth,a.filterHeight,a.filterWidth,a.padInfo.top,a.padInfo.left),c}var V0={kernelName:Gs,backendName:"wasm",setupFunc:NB,kernelFunc:AB};var G0;function $B(r){G0=r.wasm.cwrap(Sf,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function FB(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,filter:s,dy:i}=e,{strides:u,pad:l,dilations:a}=n;if(o.dtype!==s.dtype||o.dtype!==i.dtype)throw new Error(`Dilation2DBackpropFilter error: x must have the same dtype as filter and dy. Got ${o.dtype}, ${s.dtype}, and ${i.dtype}`);let c=C.computeDilation2DInfo(o.shape,s.shape,u,l,"NHWC",a),p=t.makeOutput(s.shape,s.dtype);return G0(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(s.dataId).id,t.dataIdMap.get(i.dataId).id,t.dataIdMap.get(p.dataId).id,q[o.dtype],c.batchSize,c.inChannels,c.inHeight,c.inWidth,c.outHeight,c.outWidth,c.strideHeight,c.strideWidth,c.dilationHeight,c.dilationWidth,c.filterHeight,c.filterWidth,c.padInfo.top,c.padInfo.left),p}var z0={kernelName:Sf,backendName:"wasm",setupFunc:$B,kernelFunc:FB};var H0;function DB(r){H0=r.wasm.cwrap(vf,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function PB(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,filter:s,dy:i}=e,{strides:u,pad:l,dilations:a}=n;if(o.dtype!==s.dtype||o.dtype!==i.dtype)throw new Error(`Dilation2DBackpropInput error: x must have the same dtype as filter and dy. Got ${o.dtype}, ${s.dtype}, and ${i.dtype}`);let c=C.computeDilation2DInfo(o.shape,s.shape,u,l,"NHWC",a),p=t.makeOutput(o.shape,o.dtype);return H0(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(s.dataId).id,t.dataIdMap.get(i.dataId).id,t.dataIdMap.get(p.dataId).id,q[o.dtype],c.batchSize,c.inChannels,c.inHeight,c.inWidth,c.outHeight,c.outWidth,c.strideHeight,c.strideWidth,c.dilationHeight,c.dilationWidth,c.filterHeight,c.filterWidth,c.padInfo.top,c.padInfo.left),p}var q0={kernelName:vf,backendName:"wasm",setupFunc:DB,kernelFunc:PB};var K0=V("Elu");var j0;function MB(r){j0=r.wasm.cwrap(zs,null,["number","number","number"])}function OB(r){let{inputs:e,backend:t}=r,{dy:n,y:o}=e,s=t.makeOutput(o.shape,"float32"),i=u=>t.dataIdMap.get(u.dataId).id;return j0(i(o),i(n),i(s)),s}var X0={kernelName:zs,backendName:"wasm",setupFunc:MB,kernelFunc:OB};var BB=!1,Y0=oe(ho,BB,"bool");var Q0=V("Erf");var Z0=V("Exp","float32");function vp(r){let{inputs:e,attrs:t,backend:n}=r,{input:o}=e,{dim:s}=t,i=o.shape.length,u=o.shape.slice(),l=s;return s<0&&(b.assert(-(i+1)<=s,()=>`Axis must be in the interval [${-(i+1)}, ${i}]`),l=i+s+1),u.splice(l,0,1),De({inputs:{x:o},backend:n,attrs:{shape:u}})}var J0={kernelName:go,backendName:"wasm",kernelFunc:vp};var ek=V(xo,"float32");function $g(r){let{attrs:{shape:e,value:t},backend:n}=r,{attrs:{dtype:o}}=r;o=o||b.inferDtype(t);let s=n.makeOutput(e,o);return n.typedArrayFromHeap(s).fill(t),s}var tk={kernelName:bo,backendName:"wasm",kernelFunc:$g};var rk;function LB(r){rk=r.wasm.cwrap(pn,null,["number","number","number","number","number","number"])}function UB(r){let{inputs:e,backend:t}=r,{image:n}=e,o=t.makeOutput(n.shape,n.dtype),s=t.dataIdMap.get(n.dataId).id,i=t.dataIdMap.get(o.dataId).id,[u,l,a,c]=n.shape;return rk(s,u,l,a,c,i),o}var nk={kernelName:pn,backendName:"wasm",kernelFunc:UB,setupFunc:LB};var ok=V(yo);var WB=!1,sk=oe($r,WB);var ak;function VB(r){ak=r.wasm.cwrap(Hs,null,["number","number","number","number","number","number","number"])}function GB(r){let{backend:e,inputs:t,attrs:n}=r,{varianceEpsilon:o}=n,{x:s,mean:i,variance:u,offset:l,scale:a}=t,c=e.dataIdMap.get(s.dataId).id,p=e.dataIdMap.get(i.dataId).id,m=e.dataIdMap.get(u.dataId).id,d=l!=null?e.dataIdMap.get(l.dataId).id:0,f=a!=null?e.dataIdMap.get(a.dataId).id:0,h=e.makeOutput(s.shape,s.dtype);if(b.sizeFromShape(s.shape)===0)return h;let g=e.dataIdMap.get(h.dataId).id;return ak(c,p,m,d,f,o,g),h}var ik={kernelName:Hs,backendName:"wasm",setupFunc:VB,kernelFunc:GB};var uk;function zB(r){uk=r.wasm.cwrap(pa,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function HB(r){let{inputs:e,attrs:t,backend:n}=r,{x:o,filter:s,bias:i,preluActivationWeights:u}=e,{strides:l,pad:a,dilations:c,dataFormat:p,dimRoundingMode:m,activation:d,leakyreluAlpha:f}=t,h=C.computeConv2DInfo(o.shape,s.shape,l,c,a,m),g=Yr[d];if(g==null)throw new Error(`${d} activation not yet supported for FusedConv2D in the wasm backend.`);let x=n.dataIdMap.get(o.dataId).id,y=n.dataIdMap.get(s.dataId).id,w=h.outChannels,I=0;if(i!=null){let Pe=n.dataIdMap.get(i.dataId);if(Pe.shape.length!==1)throw new Error(`FusedConv2D only supports rank-1 bias but got rank ${Pe.shape.length}.`);if(Pe.shape[0]!==w)throw new Error(`FusedConv2D bias shape (${Pe.shape}) does not match the number of output channels (${w})`);I=Pe.id}let _=h.filterHeight,$=h.filterWidth,A=h.padInfo.top,F=h.padInfo.right,O=h.padInfo.bottom,B=h.padInfo.left,H=h.dilationHeight,K=h.dilationWidth,ie=h.strideHeight,de=h.strideWidth,he=h.inChannels,Ie=h.padInfo.type==="SAME"?1:0,ue=h.batchSize,ke=h.inHeight,je=h.inWidth;if(p!=="NHWC")throw new Error(`wasm backend FusedConv2D does not support dataFormat:'${p}'. Please use 'NHWC'.`);let He=n.makeOutput(h.outShape,"float32"),nt=n.dataIdMap.get(He.dataId).id,Fe=u==null?0:n.dataIdMap.get(u.dataId).id;return uk(x,ue,ke,je,y,_,$,I,A,F,O,B,Ie,H,K,ie,de,he,w,g,Fe,f||0,nt),He}var lk={kernelName:pa,backendName:"wasm",setupFunc:zB,kernelFunc:HB};var ck;function qB(r){ck=r.wasm.cwrap(ma,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function KB(r){let{inputs:e,attrs:t,backend:n}=r,{x:o,filter:s,bias:i,preluActivationWeights:u}=e,{strides:l,pad:a,dilations:c,dataFormat:p,dimRoundingMode:m,activation:d,leakyreluAlpha:f}=t,h=C.computeConv2DInfo(o.shape,s.shape,l,c,a,m,!0),g=Yr[d];if(g==null)throw new Error(`${d} activation not yet supported for FusedDepthwiseConv2D in the wasm backend.`);let x=n.dataIdMap.get(o.dataId).id,y=n.dataIdMap.get(s.dataId).id,w=h.outChannels,I=0;if(i!=null){let Pe=n.dataIdMap.get(i.dataId);if(Pe.shape.length!==1)throw new Error(`FusedDepthwiseConv2D only supports rank-1 bias but got rank ${Pe.shape.length}.`);if(Pe.shape[0]!==w)throw new Error(`FusedDepthwiseConv2D bias shape (${Pe.shape}) does not match the number of output channels (${w})`);I=Pe.id}let _=h.filterHeight,$=h.filterWidth,A=h.padInfo.top,F=h.padInfo.right,O=h.padInfo.bottom,B=h.padInfo.left,H=h.dilationHeight,K=h.dilationWidth,ie=h.strideHeight,de=h.strideWidth,he=h.inChannels,Ie=h.padInfo.type==="SAME"?1:0,ue=h.batchSize,ke=h.inHeight,je=h.inWidth;if(p!=="NHWC")throw new Error(`wasm backend FusedDepthwiseConv2D does not support dataFormat:'${p}'. Please use 'NHWC'.`);let He=n.makeOutput(h.outShape,"float32"),nt=n.dataIdMap.get(He.dataId).id,Fe=u==null?0:n.dataIdMap.get(u.dataId).id;return ck(x,ue,ke,je,y,_,$,I,A,F,O,B,Ie,H,K,ie,de,he,w,g,Fe,f||0,nt),He}var pk={kernelName:ma,backendName:"wasm",setupFunc:qB,kernelFunc:KB};var mk;function jB(r){mk=r.wasm.cwrap(qs,null,["number","number","number","number","number","number","array","number"])}function XB(r){let{backend:e,inputs:t}=r,{params:n,indices:o}=t,[s,i,u,l]=_l.prepareAndValidate(n,o),a=e.makeOutput(s,n.dtype);if(i===0)return a;let c=o.shape,p=c[c.length-1],d=e.dataIdMap.get(n.dataId).id,h=e.dataIdMap.get(o.dataId).id,g=new Uint8Array(new Int32Array(l).buffer),x=e.dataIdMap.get(a.dataId).id;return mk(d,q[n.dtype],h,i,p,u,g,x),a}var dk={kernelName:qs,backendName:"wasm",setupFunc:jB,kernelFunc:XB};var fk;function YB(r){fk=r.wasm.cwrap("Gather",null,["number","number","array","number","number","number","array","number"])}function QB(r){let{backend:e,inputs:t,attrs:n}=r,{x:o,indices:s}=t,{axis:i,batchDims:u}=n,l=b.parseAxisParam(i,o.shape)[0],a=e.readSync(s.dataId),c=o.shape[l];for(let O=0;O<a.length;++O){let B=a[O];b.assert(B<=c-1&&B>=0,()=>`GatherV2: the index value ${B} is not in [0, ${c-1}]`)}let p=C.segment_util.collectGatherOpShapeInfo(o,s,l,u),m=De({inputs:{x:o},attrs:{shape:[p.batchSize,p.outerSize,p.dimSize,p.sliceSize]},backend:e}),d=b.sizeFromShape(s.shape),f=De({inputs:{x:s},attrs:{shape:[p.batchSize,d/p.batchSize]},backend:e}),h=[p.batchSize,p.outerSize,d/p.batchSize,p.sliceSize],g=e.makeOutput(h,o.dtype);if(b.sizeFromShape(o.shape)===0)return g;let x=m.shape.length-1,w=e.dataIdMap.get(m.dataId).id,_=e.dataIdMap.get(f.dataId).id,$=e.dataIdMap.get(g.dataId).id,A=new Uint8Array(new Int32Array(b.computeStrides(m.shape)).buffer),F=new Uint8Array(new Int32Array(b.computeStrides(h)).buffer);return fk(w,q[o.dtype],A,x,_,p.batchSize,F,$),e.disposeData(m.dataId),e.disposeData(f.dataId),g.shape=p.outputShape,g}var hk={kernelName:mu,backendName:"wasm",setupFunc:YB,kernelFunc:QB};var ZB=!1,gk=oe(Fr,ZB,"bool");var JB=!1,xk=oe(Co,JB,"bool");var bk=V(fu,"bool");var yk=V(hu,"bool");var Ck=V(gu,"bool");var wk;function eL(r){wk=r.wasm.cwrap(mn,null,["number","number","number","number"])}function tL(r){let{inputs:{x:e},attrs:{alpha:t},backend:n}=r,o=n.dataIdMap.get(e.dataId).id,s=n.makeOutput(e.shape,"float32");if(b.sizeFromShape(e.shape)!==0){let i=n.dataIdMap.get(s.dataId).id;wk(o,q[e.dtype],t,i)}return s}var Ik={kernelName:mn,backendName:"wasm",setupFunc:eL,kernelFunc:tL};var rL=!1,vk=oe(wo,rL,"bool");var nL=!1,Sk=oe(Dr,nL,"bool");var _k;function oL(r){_k=r.wasm.cwrap(Ks,null,["number","number","number","number"])}function sL(r){let{attrs:e,backend:t}=r,{start:n,stop:o,num:s}=e,i=Math.floor(s),u=t.makeOutput([i],"float32");return _k(t.dataIdMap.get(u.dataId).id,n,o,i),u}var kk={kernelName:Ks,backendName:"wasm",setupFunc:oL,kernelFunc:sL};var Tk=V("Log");var Ek=V(xu);var aL=!1,Rk=oe(bu,aL,"bool");var Nk=V(yu);var iL=!1,Ak=oe(Cu,iL,"bool");var uL=!1,$k=oe(px,uL,"bool");var Fk;function lL(r){Fk=r.wasm.cwrap("LRN",null,["number","number","number","number","number","number","number"])}function cL(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{depthRadius:s,bias:i,alpha:u,beta:l}=n;if(o.dtype!=="float32")throw new Error("LRN error: x must have dtype float32");let a=t.makeOutput(o.shape,o.dtype);return Fk(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(a.dataId).id,o.shape[3],s,i,u,l),a}var Dk={kernelName:"LRN",backendName:"wasm",setupFunc:lL,kernelFunc:cL};var Pk;function pL(r){Pk=r.wasm.cwrap(js,null,["number","number","number","number","number","number","number","number","number"])}function mL(r){let{inputs:e,backend:t,attrs:n}=r,{x:o,y:s,dy:i}=e,{depthRadius:u,bias:l,alpha:a,beta:c}=n;if(o.dtype!=="float32"||s.dtype!=="float32"||i.dtype!=="float32")throw new Error("LRNGrad error: x, y, and dy must have dtype float32");let p=t.makeOutput(o.shape,o.dtype);return Pk(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(s.dataId).id,t.dataIdMap.get(i.dataId).id,t.dataIdMap.get(p.dataId).id,i.shape[3],u,l,a,c),p}var Mk={kernelName:js,backendName:"wasm",setupFunc:pL,kernelFunc:mL};var Ok;function dL(r){Ok=r.wasm.cwrap("Max",null,["number","number","number","number"])}function fL(r){let{backend:e,inputs:t,attrs:n}=r,{reductionIndices:o,keepDims:s}=n,{x:i}=t,l=e.dataIdMap.get(i.dataId).id,a=i,{transposed:c,axes:p,originalAxes:m,inputWasTransposed:d}=it(i,o,e);if(d){let w=e.dataIdMap.get(c.dataId).id;a=c,l=w}let f=a.shape.length;C.assertAxesAreInnerMostDims("max",p,f);let[h,g]=C.computeOutAndReduceShapes(a.shape,p),x=b.sizeFromShape(g),y=e.makeOutput(h,i.dtype);if(b.sizeFromShape(a.shape)!==0){let w=e.dataIdMap.get(y.dataId).id;Ok(l,q[i.dtype],x,w)}if(d&&e.disposeData(c.dataId),s){let w=C.expandShapeToKeepDim(y.shape,m);y.shape=w}return y}var Bk={kernelName:"Max",backendName:"wasm",setupFunc:dL,kernelFunc:fL};var hL=!1,Lk=oe(Pr,hL);var Uk;function gL(r){Uk=r.wasm.cwrap(dn,null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function xL(r){let{inputs:e,attrs:t,backend:n}=r,o=e.x,s=n.dataIdMap.get(o.dataId).id;b.assert(o.dtype==="float32",()=>`Error in MaxPool: only float32 input is supported. Got ${o.dtype}.`);let{filterSize:i,strides:u,pad:l,dimRoundingMode:a}=t,c=C.computePool2DInfo(o.shape,i,u,1,l,a),p=c.filterHeight,m=c.filterWidth,d=c.padInfo.top,f=c.padInfo.right,h=c.padInfo.bottom,g=c.padInfo.left,x=c.dilationHeight,y=c.dilationWidth,w=c.strideHeight,I=c.strideWidth,_=c.inChannels,$=c.outChannels;if(c.dataFormat!=="channelsLast")throw new Error(`wasm backend does not support dataFormat:'${c.dataFormat}'. Please use 'channelsLast'.`);let A=n.makeOutput(c.outShape,"float32"),F=n.dataIdMap.get(A.dataId).id;return Uk(s,o.shape[0],o.shape[1],o.shape[2],p,m,d,f,h,g,x,y,w,I,_,$,F),A}var Wk={kernelName:dn,backendName:"wasm",setupFunc:gL,kernelFunc:xL};var Vk;function bL(r){Vk=r.wasm.cwrap("MaxPool3D",null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function yL(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{filterSize:s,strides:i,pad:u,dimRoundingMode:l,dataFormat:a}=n,c=C.computePool3DInfo(o.shape,s,i,1,u,l,a),p=t.makeOutput(c.outShape,o.dtype);return Vk(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(p.dataId).id,c.batchSize,c.inChannels,c.inDepth,c.inHeight,c.inWidth,c.outDepth,c.outHeight,c.outWidth,c.strideDepth,c.strideHeight,c.strideWidth,c.dilationDepth,c.dilationHeight,c.dilationWidth,c.effectiveFilterDepth,c.effectiveFilterHeight,c.effectiveFilterWidth,c.padInfo.front,c.padInfo.top,c.padInfo.left),p}var Gk={kernelName:Iu,backendName:"wasm",setupFunc:bL,kernelFunc:yL};var zk;function CL(r){zk=r.wasm.cwrap("MaxPool3DGrad",null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function wL(r){let{inputs:e,backend:t,attrs:n}=r,{dy:o,input:s}=e,{filterSize:i,strides:u,pad:l,dimRoundingMode:a}=n,c=C.computePool3DInfo(s.shape,i,u,1,l,a),p=t.makeOutput(s.shape,s.dtype);return zk(t.dataIdMap.get(s.dataId).id,t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(p.dataId).id,c.batchSize,c.inChannels,c.inDepth,c.inHeight,c.inWidth,c.outDepth,c.outHeight,c.outWidth,c.strideDepth,c.strideHeight,c.strideWidth,c.dilationDepth,c.dilationHeight,c.dilationWidth,c.effectiveFilterDepth,c.effectiveFilterHeight,c.effectiveFilterWidth,c.padInfo.front,c.padInfo.top,c.padInfo.left),p}var Hk={kernelName:vu,backendName:"wasm",setupFunc:CL,kernelFunc:wL};var qk;function IL(r){qk=r.wasm.cwrap("MaxPoolGrad",null,["number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function vL(r){let{inputs:e,backend:t,attrs:n}=r,{dy:o,input:s}=e,{filterSize:i,strides:u,pad:l,dimRoundingMode:a}=n,c=C.computePool2DInfo(s.shape,i,u,1,l,a),p=t.makeOutput(s.shape,s.dtype);return qk(t.dataIdMap.get(s.dataId).id,t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(p.dataId).id,c.batchSize,c.inChannels,c.inHeight,c.inWidth,c.outHeight,c.outWidth,c.strideHeight,c.strideWidth,c.dilationHeight,c.dilationWidth,c.effectiveFilterHeight,c.effectiveFilterWidth,c.padInfo.top,c.padInfo.left),p}var Kk={kernelName:wu,backendName:"wasm",setupFunc:IL,kernelFunc:vL};var jk;function SL(r){jk=r.wasm.cwrap("MaxPoolWithArgmax",null,["number","number","number","number","boolean","number","number","number","number","number","number","number","number","number","number","number","number","number","number"])}function _L(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{filterSize:s,strides:i,pad:u,includeBatchInIndex:l}=n;b.assert(o.shape.length===4,()=>`Error in maxPool: input must be rank 4 but got rank ${o.shape.length}.`);let a=[1,1];b.assert(C.eitherStridesOrDilationsAreOne(i,a),()=>`Error in maxPool: Either strides or dilations must be 1. Got strides ${i} and dilations '${a}'`);let c=C.computePool2DInfo(o.shape,s,i,[1,1],u),p=t.makeOutput(c.outShape,o.dtype),m=t.makeOutput(c.outShape,"int32");return jk(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(p.dataId).id,t.dataIdMap.get(m.dataId).id,q[o.dtype],l,c.batchSize,c.inChannels,c.inHeight,c.inWidth,c.outHeight,c.outWidth,c.strideHeight,c.strideWidth,c.dilationHeight,c.dilationWidth,c.effectiveFilterHeight,c.effectiveFilterWidth,c.padInfo.top,c.padInfo.left),[p,m]}var Xk={kernelName:Su,backendName:"wasm",setupFunc:SL,kernelFunc:_L};var Yk;function kL(r){Yk=r.wasm.cwrap(fn,null,["number, number, number"])}function TL(r){let{backend:e,inputs:t,attrs:n}=r,{axis:o,keepDims:s}=n,{x:i}=t,u=e.dataIdMap.get(i.dataId).id,l=u,a=i,{transposed:c,axes:p,originalAxes:m,inputWasTransposed:d}=it(i,o,e),f=p;if(d){let I=e.dataIdMap.get(c.dataId).id;I!==u&&(a=c,l=I,f=C.getInnerMostAxes(f.length,a.shape.length))}C.assertAxesAreInnerMostDims("mean",f,a.shape.length);let[h,g]=C.computeOutAndReduceShapes(a.shape,f),x=b.sizeFromShape(g),y=a;a.dtype!=="float32"&&(y=xt({backend:e,inputs:{x:a},attrs:{dtype:"float32"}}),l=e.dataIdMap.get(y.dataId).id);let w=e.makeOutput(h,"float32");if(b.sizeFromShape(a.shape)!==0){let I=e.dataIdMap.get(w.dataId).id;Yk(l,x,I)}if(d&&e.disposeData(c.dataId),s){let I=C.expandShapeToKeepDim(w.shape,m);w.shape=I}return a.dtype!=="float32"&&e.disposeData(y.dataId),w}var Qk={kernelName:fn,backendName:"wasm",setupFunc:kL,kernelFunc:TL};var Zk;function EL(r){Zk=r.wasm.cwrap("Min",null,["number","number","number","number"])}function RL(r){let{backend:e,inputs:t,attrs:n}=r,{axis:o,keepDims:s}=n,{x:i}=t,u=e.dataIdMap.get(i.dataId).id,l=u,a=i,{transposed:c,axes:p,originalAxes:m,inputWasTransposed:d}=it(i,o,e);if(d){let w=e.dataIdMap.get(c.dataId).id;w!==u&&(a=c,l=w)}let f=a.shape.length;C.assertAxesAreInnerMostDims("min",p,f);let[h,g]=C.computeOutAndReduceShapes(a.shape,p),x=b.sizeFromShape(g),y=e.makeOutput(h,a.dtype);if(b.sizeFromShape(a.shape)!==0){let w=e.dataIdMap.get(y.dataId).id;Zk(l,q[i.dtype],x,w)}if(d&&e.disposeData(c.dataId),s){let w=C.expandShapeToKeepDim(y.shape,m);y.shape=w}return y}var Jk={kernelName:"Min",backendName:"wasm",setupFunc:EL,kernelFunc:RL};var NL=!1,e1=oe(Io,NL);var Fg;(function(r){r[r.reflect=0]="reflect",r[r.symmetric=1]="symmetric"})(Fg||(Fg={}));var t1;function AL(r){t1=r.wasm.cwrap(hn,null,["number","array","number","number","array","array","number","number"])}function $L(r){let{inputs:{x:e},backend:t,attrs:{paddings:n,mode:o}}=r,s=n.map((f,h)=>f[0]+e.shape[h]+f[1]),i=t.dataIdMap.get(e.dataId).id,u=t.makeOutput(s,e.dtype),l=t.dataIdMap.get(u.dataId).id,a=new Uint8Array(new Int32Array(e.shape).buffer),c=n.map(f=>f[0]),p=n.map(f=>f[1]),m=new Uint8Array(new Int32Array(c).buffer),d=new Uint8Array(new Int32Array(p).buffer);return t1(i,a,e.shape.length,q[e.dtype],m,d,Fg[o],l),u}var r1={kernelName:hn,backendName:"wasm",kernelFunc:$L,setupFunc:AL};var n1;function FL(r){n1=r.wasm.cwrap(sa,null,["number","number","number","number"])}function Dg(r){let{backend:e,inputs:{logits:t},attrs:{dim:n}}=r,o=e.dataIdMap.get(t.dataId).id,s=e.makeOutput(t.shape,t.dtype),i=e.dataIdMap.get(s.dataId).id,u=t.shape[n],l=b.sizeFromShape(t.shape)/u;return b.sizeFromShape(s.shape)===0||n1(o,i,u,l),s}var o1={kernelName:sa,backendName:"wasm",setupFunc:FL,kernelFunc:Dg};var s1;function DL(r){s1=r.wasm.cwrap(Xs,null,["number","number","number","number","number","number"])}function PL(r){let{inputs:e,backend:t,attrs:n}=r,{logits:o}=e,{numSamples:s,seed:i,normalized:u}=n;if(o.dtype!=="float32")throw new Error(`Tensor logits must have dtype float32, got ${o.dtype}`);let l=u?o:Dg({inputs:{logits:o},backend:t,attrs:{dim:o.shape.length-1}}),[a,c]=l.shape,p=t.makeOutput([a,s],"int32");return s1(t.dataIdMap.get(l.dataId).id,a,c,s,i,t.dataIdMap.get(p.dataId).id),u||t.disposeData(l.dataId),p}var a1={kernelName:Xs,backendName:"wasm",setupFunc:DL,kernelFunc:PL};var i1=oe("Mod",!0);var ML=!0,u1=oe(Mr,ML);var l1=V("Neg");function bs(r,e){let t=new Int32Array(r.wasm.HEAPU8.buffer,e,4),n=t[0],o=t[1],s=t[2],i=t[3];return r.wasm._free(e),{pSelectedIndices:n,selectedSize:o,pSelectedScores:s,pValidOutputs:i}}var c1;function OL(r){c1=r.wasm.cwrap(gn,"number",["number","number","number","number","number"])}function BL(r){let{backend:e,inputs:t,attrs:n}=r,{iouThreshold:o,maxOutputSize:s,scoreThreshold:i}=n,{boxes:u,scores:l}=t,a=e.dataIdMap.get(u.dataId).id,c=e.dataIdMap.get(l.dataId).id,p=c1(a,c,s,o,i),{pSelectedIndices:m,selectedSize:d,pSelectedScores:f,pValidOutputs:h}=bs(e,p);return e.wasm._free(f),e.wasm._free(h),e.makeOutput([d],"int32",m)}var p1={kernelName:gn,backendName:"wasm",setupFunc:OL,kernelFunc:BL};var m1;function LL(r){m1=r.wasm.cwrap(xn,"number",["number","number","number","number","number","bool"])}function UL(r){let{backend:e,inputs:t,attrs:n}=r,{iouThreshold:o,maxOutputSize:s,scoreThreshold:i,padToMaxOutputSize:u}=n,{boxes:l,scores:a}=t,c=e.dataIdMap.get(l.dataId).id,p=e.dataIdMap.get(a.dataId).id,m=m1(c,p,s,o,i,u),{pSelectedIndices:d,selectedSize:f,pSelectedScores:h,pValidOutputs:g}=bs(e,m);e.wasm._free(h);let x=e.makeOutput([f],"int32",d),y=e.makeOutput([],"int32",g);return[x,y]}var d1={kernelName:xn,backendName:"wasm",setupFunc:LL,kernelFunc:UL};var f1;function WL(r){f1=r.wasm.cwrap(bn,"number",["number","number","number","number","number","number"])}function VL(r){let{backend:e,inputs:t,attrs:n}=r,{iouThreshold:o,maxOutputSize:s,scoreThreshold:i,softNmsSigma:u}=n,{boxes:l,scores:a}=t,c=e.dataIdMap.get(l.dataId).id,p=e.dataIdMap.get(a.dataId).id,m=f1(c,p,s,o,i,u),{pSelectedIndices:d,selectedSize:f,pSelectedScores:h,pValidOutputs:g}=bs(e,m);e.wasm._free(g);let x=e.makeOutput([f],"int32",d),y=e.makeOutput([f],"float32",h);return[x,y]}var h1={kernelName:bn,backendName:"wasm",setupFunc:WL,kernelFunc:VL};var GL=!1,g1=oe(vo,GL,"bool");var x1;function zL(r){x1=r.wasm.cwrap(Ys,null,["number","number","number","number","number"])}function HL(r){let{inputs:e,backend:t,attrs:n}=r,{indices:o}=e,{dtype:s,depth:i,onValue:u,offValue:l}=n,a=t.makeOutput([...o.shape,i],s),c=t.dataIdMap.get(a.dataId).id,m=t.dataIdMap.get(o.dataId).id;return x1(m,i,u,l,c),a}var b1={kernelName:Ys,backendName:"wasm",setupFunc:zL,kernelFunc:HL};function qL(r){let{inputs:{x:e},backend:t}=r,n=t.makeOutput(e.shape,e.dtype);return t.typedArrayFromHeap(n).fill(1),n}var y1={kernelName:_u,backendName:"wasm",kernelFunc:qL};function KL(r){let{inputs:e,backend:t,attrs:n}=r,{axis:o}=n;if(e.length===1)return vp({inputs:{input:e[0]},backend:t,attrs:{dim:o}});let s=e[0].shape,i=e[0].dtype;e.forEach(c=>{b.assertShapesMatch(s,c.shape,"All tensors passed to stack must have matching shapes"),b.assert(i===c.dtype,()=>"All tensors passed to stack must have matching dtypes")});let u=[],l=e.map(c=>{let p=vp({inputs:{input:c},backend:t,attrs:{dim:o}});return u.push(p),p}),a=Ng({inputs:l,backend:t,attrs:{axis:o}});return u.forEach(c=>t.disposeData(c.dataId)),a}var C1={kernelName:ku,backendName:"wasm",kernelFunc:KL};var w1;function jL(r){w1=r.wasm.cwrap(Qs,null,["number","array","number","number","array","array","number","number"])}function XL(r){let{inputs:{x:e},backend:t,attrs:{paddings:n,constantValue:o}}=r,s=n.map((h,g)=>h[0]+e.shape[g]+h[1]);if(b.sizeFromShape(e.shape)===0)return $g({backend:t,attrs:{shape:s,value:o,dtype:e.dtype}});let i=t.dataIdMap.get(e.dataId).id,u=t.makeOutput(s,e.dtype),a=t.dataIdMap.get(u.dataId).id,c=new Uint8Array(new Int32Array(e.shape).buffer),p=n.map(h=>h[0]),m=n.map(h=>h[1]),d=new Uint8Array(new Int32Array(p).buffer),f=new Uint8Array(new Int32Array(m).buffer);return w1(i,c,e.shape.length,q[e.dtype],d,f,o,a),u}var Sp={kernelName:Qs,backendName:"wasm",kernelFunc:XL,setupFunc:jL};var YL=!1,I1=oe("Pow",YL);var v1;function QL(r){v1=r.wasm.cwrap(yn,null,["number","number","number"])}function ZL(r){let{inputs:e,backend:t}=r,{x:n,alpha:o}=e,s=t.dataIdMap.get(n.dataId).id,i=t.dataIdMap.get(o.dataId).id,u=s,l=n,a=l;l.dtype!=="float32"&&(a=xt({backend:t,inputs:{x:n},attrs:{dtype:"float32"}}),u=t.dataIdMap.get(a.dataId).id);let c=t.makeOutput(n.shape,"float32"),p=t.dataIdMap.get(c.dataId).id;return v1(u,i,p),l.dtype!=="float32"&&t.disposeData(a.dataId),c}var S1={kernelName:yn,backendName:"wasm",setupFunc:QL,kernelFunc:ZL};var _1;function JL(r){_1=r.wasm.cwrap(So,null,["number","number","number","number"])}function e3(r){let{backend:e,inputs:t,attrs:n}=r,{axis:o,keepDims:s}=n,{x:i}=t,u=e.dataIdMap.get(i.dataId).id,l=u,a=i,{transposed:c,axes:p,originalAxes:m,inputWasTransposed:d}=it(i,o,e),f=p;if(d){let w=e.dataIdMap.get(c.dataId).id;w!==u&&(a=c,l=w,f=C.getInnerMostAxes(f.length,a.shape.length))}C.assertAxesAreInnerMostDims("prod",f,a.shape.length);let[h,g]=C.computeOutAndReduceShapes(a.shape,f),x=b.sizeFromShape(g),y=e.makeOutput(h,a.dtype);if(b.sizeFromShape(a.shape)!==0){let w=e.dataIdMap.get(y.dataId).id;_1(l,x,q[y.dtype],w)}if(d&&e.disposeData(c.dataId),s){let w=C.expandShapeToKeepDim(y.shape,m);y.shape=w}return y}var k1={kernelName:So,backendName:"wasm",setupFunc:JL,kernelFunc:e3};var t3=r=>{let{backend:e,attrs:t}=r,{start:n,stop:o,step:s,dtype:i}=t,u=Ua(n,o,s,i),l=e.makeOutput([u.length],i);return e.typedArrayFromHeap(l).set(u),l},T1={kernelName:_o,backendName:"wasm",kernelFunc:t3};var r3=!0,E1=oe(fo,r3);var R1=V(Tu);var N1=V(ko);var A1=V(Eo);var $1;function n3(r){$1=r.wasm.cwrap(wn,null,["number","number","number","number","number","number","number","number","number","number"])}function o3(r){let{backend:e,inputs:t,attrs:n}=r,{images:o}=t,{alignCorners:s,halfPixelCenters:i,size:u}=n,[l,a]=u,[c,p,m,d]=o.shape,f=[c,l,a,d],h=e.dataIdMap.get(o.dataId),g;h.dtype!=="float32"&&(g=xt({backend:e,inputs:{x:o},attrs:{dtype:"float32"}}),h=e.dataIdMap.get(g.dataId));let x=h.id,y=e.makeOutput(f,"float32");if(b.sizeFromShape(o.shape)===0)return y;let w=e.dataIdMap.get(y.dataId).id;return $1(x,c,p,m,d,l,a,s?1:0,i?1:0,w),g!=null&&e.disposeData(g.dataId),y}var F1={kernelName:wn,backendName:"wasm",setupFunc:n3,kernelFunc:o3};var D1;function s3(r){D1=r.wasm.cwrap(ea,null,["number","number","number","array","array","boolean"])}function a3(r){let{inputs:e,backend:t,attrs:n}=r,{images:o,dy:s}=e,{alignCorners:i}=n,u=t.makeOutput(o.shape,"float32"),l=t.dataIdMap.get(o.dataId),a;return l.dtype!=="float32"&&(a=xt({backend:t,inputs:{x:o},attrs:{dtype:"float32"}}),l=t.dataIdMap.get(a.dataId)),D1(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(s.dataId).id,t.dataIdMap.get(u.dataId).id,new Uint8Array(new Int32Array(o.shape).buffer),new Uint8Array(new Int32Array(s.shape).buffer),i),a!=null&&t.disposeData(a.dataId),u}var P1={kernelName:ea,backendName:"wasm",setupFunc:s3,kernelFunc:a3};var M1;function i3(r){M1=r.wasm.cwrap(Cn,null,["number","number","number","number","number","number","number","number","number","number"])}function u3(r){let{backend:e,inputs:t,attrs:n}=r,{images:o}=t,{alignCorners:s,halfPixelCenters:i,size:u}=n,[l,a]=u,[c,p,m,d]=o.shape,f=[c,l,a,d],h=e.makeOutput(f,"float32");if(b.sizeFromShape(o.shape)===0)return h;let g=e.dataIdMap.get(o.dataId),x;g.dtype!=="float32"&&(x=xt({backend:e,inputs:{x:o},attrs:{dtype:"float32"}}),g=e.dataIdMap.get(x.dataId));let y=g.id,w=e.dataIdMap.get(h.dataId).id;return M1(y,c,p,m,d,l,a,s?1:0,i?1:0,w),x!=null&&e.disposeData(x.dataId),h}var O1={kernelName:Cn,backendName:"wasm",setupFunc:i3,kernelFunc:u3};var B1;function l3(r){B1=r.wasm.cwrap(Js,null,["number","number","number","array","array","boolean"])}function c3(r){let{inputs:e,backend:t,attrs:n}=r,{images:o,dy:s}=e,{alignCorners:i}=n,u=t.makeOutput(o.shape,"float32"),l=t.dataIdMap.get(o.dataId),a;return l.dtype!=="float32"&&(a=xt({backend:t,inputs:{x:o},attrs:{dtype:"float32"}}),l=t.dataIdMap.get(a.dataId)),B1(t.dataIdMap.get(o.dataId).id,t.dataIdMap.get(s.dataId).id,t.dataIdMap.get(u.dataId).id,new Uint8Array(new Int32Array(o.shape).buffer),new Uint8Array(new Int32Array(s.shape).buffer),i),a!=null&&t.disposeData(a.dataId),u}var L1={kernelName:Js,backendName:"wasm",setupFunc:l3,kernelFunc:c3};var U1;function p3(r){U1=r.wasm.cwrap(ta,null,["number","array","number","array","number","number"])}function m3(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{dims:s}=n,i=b.parseAxisParam(s,o.shape);if(o.shape.length===0)return qn({inputs:{x:o},backend:t});let u=t.makeOutput(o.shape,o.dtype),l=t.dataIdMap.get(o.dataId).id,a=t.dataIdMap.get(u.dataId).id,c=new Uint8Array(new Int32Array(i).buffer),p=new Uint8Array(new Int32Array(o.shape).buffer);U1(l,c,i.length,p,o.shape.length,a);let m=De({inputs:{x:u},attrs:{shape:o.shape},backend:t});return t.disposeData(u.dataId),m}var W1={kernelName:ta,backendName:"wasm",kernelFunc:m3,setupFunc:p3};var V1;function d3(r){V1=r.wasm.cwrap(_n,null,["number","number","number","number","number","number","number","number","array","number","number"])}function f3(r){let{inputs:e,backend:t,attrs:n}=r,{image:o}=e,{radians:s,fillValue:i,center:u}=n,l=t.makeOutput(o.shape,o.dtype),a=t.dataIdMap.get(o.dataId).id,c=t.dataIdMap.get(l.dataId).id,[p,m,d,f]=o.shape,[h,g]=C.getImageCenter(u,m,d),x=i===0,y=255,w=typeof i=="number"?[i,i,i,x?0:y]:[...i,y],I=new Uint8Array(new Int32Array(w).buffer);return V1(a,p,m,d,f,s,h,g,I,w.length,c),l}var G1={kernelName:_n,backendName:"wasm",kernelFunc:f3,setupFunc:d3};var z1=V(Ro);var H1=V(No);var q1;function h3(r){q1=r.wasm.cwrap(ra,null,["number","number","number","number","number","number","array","number","number"])}function g3(r){let{backend:e,inputs:t,attrs:n}=r,{indices:o,updates:s}=t,{shape:i}=n,u=e.makeOutput(i,s.dtype);if(b.sizeFromShape(i)===0)return u;let{sliceRank:l,numUpdates:a,sliceSize:c,strides:p,outputSize:m}=Xo.calculateShapes(s,o,i),f=e.dataIdMap.get(o.dataId).id,g=e.dataIdMap.get(s.dataId).id,x=new Uint8Array(new Int32Array(p).buffer),y=e.dataIdMap.get(u.dataId).id;return q1(f,g,q[s.dtype],l,a,c,x,m,y),u}var K1={kernelName:ra,backendName:"wasm",setupFunc:h3,kernelFunc:g3};var j1;function x3(r){j1=r.wasm.cwrap(oa,null,["number","number","number","number","number","number","bool","number"])}function b3(r){let{inputs:e,backend:t,attrs:n}=r,{sortedSequence:o,values:s}=e,{side:i}=n;if(o.dtype!==s.dtype)throw new Error(`SearchSorted error: sorted_sequence must have the same dtype as values. Got ${o.dtype} and ${s.dtype}`);let u=t.makeOutput(s.shape,"int32");function l(a){return t.dataIdMap.get(a.dataId).id}return j1(l(o),l(s),o.shape[0],o.shape[1],s.shape[1],q[o.dtype],i==="left",l(u)),u}var X1={kernelName:oa,backendName:"wasm",setupFunc:x3,kernelFunc:b3};var Y1;function y3(r){Y1=r.wasm.cwrap("SelectV2",null,["number","number","number","number","number"])}function C3(r){let{inputs:e,backend:t}=r,{condition:n,t:o,e:s}=e,i=t.dataIdMap.get(n.dataId).id,u=t.dataIdMap.get(o.dataId).id,l=t.dataIdMap.get(s.dataId).id,a=t.makeOutput(o.shape,o.dtype),c=t.dataIdMap.get(a.dataId).id,p=n.shape.length,m=o.shape.length,d=p===0||p>1||m===1?1:b.sizeFromShape(o.shape.slice(1));return Y1(i,u,l,d,c),a}var Q1={kernelName:Ao,backendName:"wasm",kernelFunc:C3,setupFunc:y3};var Z1=V(Eu);var J1;function w3(r){J1=r.wasm.cwrap(Or,null,["number","number"])}function I3(r){let{backend:e,inputs:{x:t}}=r,n=e.dataIdMap.get(t.dataId).id,o=e.makeOutput(t.shape,t.dtype),s=e.dataIdMap.get(o.dataId).id;return b.sizeFromShape(o.shape)===0||J1(n,s),o}var eT={kernelName:"Sigmoid",backendName:"wasm",setupFunc:w3,kernelFunc:I3};var tT=V(Nu);var rT=V("Sin");var nT=V(Ru);var oT=V(Au);function v3(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,{blockShape:s,paddings:i}=n,u=b.sizeFromShape(s),l=[[0,0]];l.push(...i);for(let $=1+s.length;$<o.shape.length;++$)l.push([0,0]);let a=Sp.kernelFunc({inputs:{x:o},backend:t,attrs:{paddings:l,constantValue:0}}),c=C.getReshaped(a.shape,s,u,!1),p=C.getPermuted(c.length,s.length,!1),m=C.getReshapedPermuted(a.shape,s,u,!1),h=De({inputs:{x:a},backend:t,attrs:{shape:c}}),y=Ft({inputs:{x:h},backend:t,attrs:{perm:p}}),_=De({inputs:{x:y},backend:t,attrs:{shape:m}});return t.disposeData(a.dataId),t.disposeData(h.dataId),t.disposeData(y.dataId),_}var sT={kernelName:$u,backendName:"wasm",kernelFunc:v3};var aT;function S3(r){aT=r.wasm.cwrap("SparseFillEmptyRows","number",["number","number","number","number","number","number","number","number","number","number","number","number"])}function _3(r){let{backend:e,inputs:t}=r,{indices:n,values:o,denseShape:s,defaultValue:i}=t,u=n.shape[0],l=n.shape[1],a=e.readSync(s.dataId)[0],c=[u+a,l],p=e.dataIdMap.get(n.dataId).id,m=e.dataIdMap.get(o.dataId).id,d=e.dataIdMap.get(i.dataId).id,f=e.makeOutput(c,n.dtype),h=e.dataIdMap.get(f.dataId).id,g=e.makeOutput(c.slice(0,1),o.dtype),x=e.dataIdMap.get(g.dataId).id,y=e.makeOutput([a],"bool"),w=e.dataIdMap.get(y.dataId).id,I=e.makeOutput([u],n.dtype),_=e.dataIdMap.get(I.dataId).id,$=e.makeOutput([4],"int32"),A=e.dataIdMap.get($.dataId).id,F=aT(p,m,q[o.dtype],u,a,l,d,h,x,w,_,A),O=e.readSync($.dataId),B;switch(O[0]){case 1:{B=C.getSparseFillEmptyRowsIndicesDenseShapeMismatch(O[1]);break}case 2:{B=C.getSparseFillEmptyRowsNegativeIndexErrorMessage(O[1],O[2]);break}case 3:B=C.getSparseFillEmptyRowsOutOfRangeIndexErrorMessage(O[1],O[2],O[3]);break;default:B=""}if(e.disposeData($.dataId),B)throw e.disposeData(f.dataId),e.disposeData(g.dataId),e.disposeData(y.dataId),e.disposeData(I.dataId),new Error(B);let H=f,K=g;return F!==c[0]&&(H=Vt({inputs:{x:f},attrs:{begin:0,size:[F,l]},backend:e}),K=Vt({inputs:{x:g},attrs:{begin:0,size:F},backend:e}),e.disposeData(f.dataId),e.disposeData(g.dataId)),[H,K,y,I]}var iT={kernelName:Fu,backendName:"wasm",setupFunc:S3,kernelFunc:_3};var uT;function k3(r){uT=r.wasm.cwrap(aa,null,["number","number","number","number","number","number","number"])}function T3(r){let{backend:e,inputs:t}=r,{inputIndices:n,inputShape:o,newShape:s}=t;if(n.shape.length!==2)throw new Error(`Input indices should be a matrix but received shape
        ${n.shape}`);if(o.shape.length!==1)throw new Error(`Input shape should be a vector but received shape
        ${o.shape}`);if(s.shape.length!==1)throw new Error(`Target shape should be a vector but received shape ${s.shape}`);let i=e.dataIdMap.get(n.dataId).id,u=e.dataIdMap.get(o.dataId).id,l=e.dataIdMap.get(s.dataId).id,a=n.shape[0],c=b.sizeFromShape(s.shape),p=e.makeOutput([a,c],n.dtype),m=e.dataIdMap.get(p.dataId).id,d=e.makeOutput([c],s.dtype),f=e.dataIdMap.get(d.dataId).id,h=e.makeOutput([3],"int32"),g=e.dataIdMap.get(h.dataId).id;uT(i,u,l,a,m,f,g);let x=e.readSync(h.dataId),y;switch(x[0]){case 0:{y=C.getSparseReshapeMultipleNegativeOneOutputDimErrorMessage(x[1],x[2]);break}case 1:{y=C.getSparseReshapeNegativeOutputDimErrorMessage(x[1],x[2]);break}case 2:y=C.getSparseReshapeEmptyTensorZeroOutputDimErrorMessage();break;case 3:{let w=Array.from(e.readSync(o.dataId)),I=Array.from(e.readSync(d.dataId));y=C.getSparseReshapeInputOutputMultipleErrorMessage(w,I);break}case 4:{let w=Array.from(e.readSync(o.dataId)),I=Array.from(e.readSync(d.dataId));y=C.getSparseReshapeInputOutputMismatchErrorMessage(w,I);break}default:y=""}if(e.disposeData(h.dataId),y)throw e.disposeData(p.dataId),e.disposeData(d.dataId),new Error(y);return[p,d]}var lT={kernelName:aa,backendName:"wasm",setupFunc:k3,kernelFunc:T3};var cT;function _p(r){cT=r.wasm.cwrap("SparseSegmentReduction",null,["number","number","number","number","number","number","number","number","number"])}function kp(r,e){let{backend:t,inputs:n}=r,{data:o,indices:s,segmentIds:i}=n,u=s.shape[0],l=t.readSync(i.dataId,u-1,u)[0],c=u>0?l+1:0;if(c<0)throw new Error(C.getSparseSegmentReductionNegativeSegmentIdsErrorMessage());let p=o.shape.slice();p[0]=c;let m=t.dataIdMap.get(o.dataId).id,d=t.dataIdMap.get(s.dataId).id,f=t.dataIdMap.get(i.dataId).id,h=t.makeOutput(p,o.dtype),g=t.dataIdMap.get(h.dataId).id,x=t.makeOutput([4],"int32"),y=t.dataIdMap.get(x.dataId).id;cT(m,q[o.dtype],o.shape[0],d,f,g,y,e,0);let w=t.readSync(x.dataId),I;switch(w[0]){case 0:{I=C.getSparseSegmentReductionNegativeSegmentIdsErrorMessage();break}case 1:{I=C.getSparseSegmentReductionNonIncreasingSegmentIdsErrorMessage();break}case 2:I=C.getSparseSegmentReductionSegmentIdOutOfRangeErrorMessage(w[1],w[2]);break;case 3:I=C.getSparseSegmentReductionIndicesOutOfRangeErrorMessage(w[1],w[2],w[3]);break;default:I=""}if(t.disposeData(x.dataId),I)throw t.disposeData(h.dataId),new Error(I);return h}function E3(r){return kp(r,!0)}var pT={kernelName:Du,backendName:"wasm",setupFunc:_p,kernelFunc:E3};function R3(r){return kp(r,!1)}var mT={kernelName:Pu,backendName:"wasm",setupFunc:_p,kernelFunc:R3};var dT;function N3(r){dT=r.wasm.cwrap(ia,null,["number","number","number","number","number","number","number","number","array","number","number"])}function A3(r){let{backend:e,inputs:t,attrs:n}=r,{sparseIndices:o,sparseValues:s,defaultValue:i}=t,{outputShape:u}=n,l=e.makeOutput(u,i.dtype);if(b.sizeFromShape(u)===0)return l;let{sliceRank:a,numUpdates:c,sliceSize:p,strides:m,outputSize:d}=C.calculateShapes(s,o,u),f=e.dataIdMap.get(o.dataId).id,h=e.dataIdMap.get(s.dataId).id,g=e.dataIdMap.get(i.dataId).id,x=new Uint8Array(new Int32Array(m).buffer),y=e.dataIdMap.get(l.dataId).id;return dT(f,h,s.shape.length,g,q[i.dtype],a,c,p,x,d,y),l}var fT={kernelName:ia,backendName:"wasm",setupFunc:N3,kernelFunc:A3};function $3(r){let{inputs:e,attrs:t,backend:n}=r,{x:o}=e,{numOrSizeSplits:s,axis:i}=t,u=b.parseAxisParam(i,o.shape)[0],l=C.prepareSplitSize(o,s,u),a=new Array(o.shape.length).fill(0),c=o.shape.slice();return l.map(p=>{let m=[...c];m[u]=p;let d=Vt({inputs:{x:o},attrs:{begin:a,size:m},backend:n});return a[u]+=p,d})}var hT={kernelName:$o,backendName:"wasm",kernelFunc:$3};var gT=V(Br);var xT=V(Mu);var F3=!0,bT=oe(Fo,F3);var yT;function D3(r){yT=r.wasm.cwrap(Sn,null,["number","number","number","number"])}function P3(r){let{backend:e,inputs:t,attrs:n}=r,{alpha:o}=n,{x:s}=t,i=e.dataIdMap.get(s.dataId).id,u=e.makeOutput(s.shape,s.dtype),l=e.dataIdMap.get(u.dataId).id;return yT(i,o,q[s.dtype],l),u}var CT={kernelName:Sn,backendName:"wasm",setupFunc:D3,kernelFunc:P3};var wT;function M3(r){wT=r.wasm.cwrap(ua,null,["number","array","number","array","array","array","array","array","number","number"])}function O3(r){let{backend:e,inputs:t,attrs:n}=r,{x:o}=t,{begin:s,end:i,strides:u,beginMask:l,endMask:a,ellipsisMask:c,newAxisMask:p,shrinkAxisMask:m}=n,{finalShapeSparse:d,finalShape:f,isIdentity:h,sliceDim0:g,isSimpleSlice:x,begin:y,end:w,strides:I}=Oe.sliceInfo(o.shape,s,i,u,l,a,c,p,m),_;if(h)_=De({inputs:{x:o},backend:e,attrs:{shape:f}});else if(g||x){b.assert(o.shape.length>=1,()=>`Input must have rank at least 1, got: ${o.shape.length}`);let $=Oe.computeOutShape(y,w,I),A=Vt({inputs:{x:o},backend:e,attrs:{begin:y,size:$}});_=De({inputs:{x:A},backend:e,attrs:{shape:f}}),e.disposeData(A.dataId)}else{let $=e.makeOutput(d,"float32"),A=e.dataIdMap.get(o.dataId).id,F=new Uint8Array(new Int32Array(b.computeStrides(o.shape)).buffer),O=new Uint8Array(new Int32Array(y).buffer),B=new Uint8Array(new Int32Array(w).buffer),H=new Uint8Array(new Int32Array(I).buffer),K=new Uint8Array(new Int32Array(d).buffer),ie=new Uint8Array(new Int32Array(b.computeStrides(d)).buffer),de=e.dataIdMap.get($.dataId).id;wT(A,F,o.shape.length,O,B,H,K,ie,d.length,de),_=De({inputs:{x:$},backend:e,attrs:{shape:f}}),e.disposeData($.dataId)}return _}var IT={kernelName:ua,backendName:"wasm",setupFunc:M3,kernelFunc:O3};function B3(r){let{backend:e,inputs:t,attrs:n}=r,{data:o,dataSplits:s}=t,{separator:i,nGramWidths:u,leftPad:l,rightPad:a,padWidth:c,preserveShortSequences:p}=n,m=e.readSync(o.dataId),d=e.readSync(s.dataId),[f,h]=Wa(m,d,i,u,l,a,c,p),g=e.makeOutput([f.length],"string"),x=e.dataIdMap.get(g.dataId);x.stringBytes=f;let y=e.makeOutput(s.shape,"int32");return e.typedArrayFromHeap(y).set(h),[g,y]}var vT={kernelName:Bu,backendName:"wasm",kernelFunc:B3};function L3(r){let{backend:e,inputs:t,attrs:n}=r,{input:o,delimiter:s}=t,{skipEmpty:i}=n,u=e.readSync(o.dataId),l=e.readSync(s.dataId),[a,c,p]=Va(u,l[0],i),m=c.length,d=e.makeOutput([m,2],"int32");e.typedArrayFromHeap(d).set(a);let h=e.makeOutput([m],"string"),g=e.dataIdMap.get(h.dataId);g.stringBytes=c;let x=e.makeOutput([2],"int32");return e.typedArrayFromHeap(x).set(p),[d,h,x]}var ST={kernelName:Lu,backendName:"wasm",kernelFunc:L3};function U3(r){let{backend:e,inputs:t,attrs:n}=r,{input:o}=t,{numBuckets:s}=n,i=e.readSync(o.dataId),u=Ga(i,s),l=e.makeOutput(o.shape,"int32");return e.typedArrayFromHeap(l).set(u),l}var _T={kernelName:Uu,backendName:"wasm",kernelFunc:U3};var W3=!0,kT=oe("Sub",W3);var TT;function V3(r){TT=r.wasm.cwrap("Sum",null,["number","number","number","number"])}function G3(r){let{backend:e,inputs:t,attrs:n}=r,{axis:o,keepDims:s}=n,{x:i}=t,u=e.dataIdMap.get(i.dataId).id,l=u,a=i,{transposed:c,axes:p,originalAxes:m,inputWasTransposed:d}=it(i,o,e),f=p;if(d){let w=e.dataIdMap.get(c.dataId).id;w!==u&&(a=c,l=w,f=C.getInnerMostAxes(f.length,a.shape.length))}C.assertAxesAreInnerMostDims("sum",f,a.shape.length);let[h,g]=C.computeOutAndReduceShapes(a.shape,f),x=b.sizeFromShape(g),y=e.makeOutput(h,a.dtype);if(b.sizeFromShape(a.shape)!==0){let w=e.dataIdMap.get(y.dataId).id;TT(l,x,q[y.dtype],w)}if(d&&e.disposeData(c.dataId),s){let w=C.expandShapeToKeepDim(y.shape,m);y.shape=w}return y}var ET={kernelName:"Sum",backendName:"wasm",setupFunc:V3,kernelFunc:G3};var RT=V("Tan");var NT=V(Wu);var AT;function z3(r){AT=r.wasm.cwrap(na,null,["number","number","number","number","number","number","array","number","number","number"])}function H3(r){let{backend:e,inputs:t,attrs:n}=r,{tensor:o,indices:s,updates:i}=t,{}=n,u=e.makeOutput(o.shape,o.dtype);if(b.sizeFromShape(o.shape)===0)return u;let{sliceRank:l,numUpdates:a,sliceSize:c,strides:p,outputSize:m}=Xo.calculateShapes(i,s,o.shape),f=e.dataIdMap.get(s.dataId).id,g=e.dataIdMap.get(i.dataId).id,y=e.dataIdMap.get(o.dataId).id,w=new Uint8Array(new Int32Array(p).buffer),I=e.dataIdMap.get(u.dataId).id;return AT(f,g,q[i.dtype],l,a,c,w,m,I,y),u}var $T={kernelName:na,backendName:"wasm",setupFunc:z3,kernelFunc:H3};var FT;function q3(r){FT=r.wasm.cwrap(fr,null,["number","array","number","array","number","number"])}function K3(r){let{inputs:e,backend:t,attrs:n}=r,{x:o}=e,s=t.dataIdMap.get(o.dataId).id,{reps:i}=n,u=new Array(o.shape.length);for(let m=0;m<u.length;m++)u[m]=o.shape[m]*i[m];let l=new Uint8Array(new Int32Array(o.shape).buffer),a=new Uint8Array(new Int32Array(u).buffer),c=t.makeOutput(u,o.dtype),p=t.dataIdMap.get(c.dataId).id;return FT(s,l,o.shape.length,a,u.length,q[c.dtype],p),c}var DT={kernelName:fr,backendName:"wasm",setupFunc:q3,kernelFunc:K3};var PT;function j3(r){PT=r.wasm.cwrap(la,null,["number","array","number","number","number","bool","number","number"])}var X3=({inputs:r,backend:e,attrs:t})=>{let{x:n}=r,{k:o,sorted:s}=t,i=e.dataIdMap.get(n.dataId).id,u=new Uint8Array(new Int32Array(n.shape).buffer),l=n.shape.slice();l[l.length-1]=o;let a=e.makeOutput(l,n.dtype),c=e.dataIdMap.get(a.dataId).id,p=e.makeOutput(l,"int32"),m=e.dataIdMap.get(p.dataId).id;return PT(i,u,n.shape.length,q[n.dtype],o,s,c,m),[a,p]},MT={kernelName:la,backendName:"wasm",setupFunc:j3,kernelFunc:X3};var OT;function Y3(r){OT=r.wasm.cwrap(vn,null,["number","number","bool","number","number","number","number","number","number","array","number","array","number","number","number","number","number"])}function Q3(r){let{backend:e,inputs:t,attrs:n}=r,{image:o,transforms:s}=t,{interpolation:i,fillMode:u,fillValue:l,outputShape:a}=n,[c,p,m,d]=o.shape,[f,h]=a??[p,m],g=[c,f,h,d],x=new Uint8Array(new Int32Array(b.computeStrides(o.shape)).buffer),y=new Uint8Array(new Int32Array(b.computeStrides(g)).buffer),w=e.makeOutput(g,o.dtype),I=e.dataIdMap.get(w.dataId).id,$=e.dataIdMap.get(o.dataId).id,F=e.dataIdMap.get(s.dataId).id,O=i==="nearest"?1:2,B;switch(u){case"constant":B=1;break;case"reflect":B=2;break;case"wrap":B=3;break;case"nearest":B=4;break;default:B=1;break}return OT($,F,s.shape[0]>1,c,f,h,d,m,p,x,o.shape.length-1,y,g.length-1,O,B,l,I),w}var BT={kernelName:vn,backendName:"wasm",setupFunc:Y3,kernelFunc:Q3};function Z3(r){let{inputs:e,attrs:t,backend:n}=r,{axis:o}=t,{x:s}=e,{outputValues:i,outputShape:u,indices:l}=Ha(n.readSync(s.dataId),o,s.shape,s.dtype);return[n.makeOutput(u,s.dtype,void 0,i),n.makeOutput([l.length],"int32",void 0,l)]}var LT={kernelName:Vu,backendName:"wasm",kernelFunc:Z3};function J3(r){let{inputs:e,backend:t,attrs:n}=r,{value:o}=e,{axis:s}=n;s<0&&(s+=o.shape.length);let i=o.shape[s],u=o.shape.length,l=new Array(u-1),a=0;for(let d=0;d<u;d++)d!==s&&(l[a++]=o.shape[d]);let c=new Array(i),p=new Array(u).fill(0),m=o.shape.slice();m[s]=1;for(let d=0;d<c.length;d++)p[s]=d,c[d]=Vt({inputs:{x:o},attrs:{begin:p,size:m},backend:t});return c.map(({dataId:d,dtype:f})=>({dataId:d,dtype:f,shape:l}))}var UT={kernelName:Gu,backendName:"wasm",kernelFunc:J3};function eU(r){let{inputs:{x:e},backend:t}=r,n=t.makeOutput(e.shape,e.dtype);return t.typedArrayFromHeap(n).fill(0),n}var WT={kernelName:Do,backendName:"wasm",kernelFunc:eU};var tU=[k_,T_,E_,R_,N_,$_,O_,L_,U_,W_,V_,G_,z_,H_,q_,j_,e0,Y_,Z_,n0,s0,i0,u0,l0,c0,p0,d0,f0,g0,b0,C0,I0,S0,_0,k0,E0,N0,$0,D0,M0,B0,U0,V0,z0,q0,K0,X0,Y0,Q0,Z0,J0,ek,tk,nk,ok,sk,ik,lk,pk,dk,hk,gk,xk,F_,bk,yk,Ck,Ik,vk,Sk,kk,Ek,Tk,Rk,Nk,Ak,$k,Dk,Mk,Bk,Lk,Wk,Gk,Hk,Kk,Xk,Qk,Jk,e1,r1,a1,i1,u1,l1,p1,d1,h1,g1,b1,y1,C1,Sp,I1,S1,k1,T1,E1,R1,N1,A1,t0,F1,P1,O1,L1,W1,G1,z1,H1,K1,X1,Q1,Z1,eT,tT,rT,nT,o0,o1,oT,sT,iT,lT,pT,mT,fT,hT,gT,xT,bT,CT,IT,vT,ST,_T,kT,ET,RT,NT,$T,DT,MT,BT,P_,LT,UT,WT];for(let r of tU)Hu(r);var Pg=S();Pg.registerFlag("WASM_HAS_SIMD_SUPPORT",async()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,9,1,7,0,65,0,253,15,26,11]))}catch{return!1}});Pg.registerFlag("WASM_HAS_MULTITHREAD_SUPPORT",async()=>{if(Pg.get("IS_NODE"))return!1;try{return new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]))}catch{return!1}});var Wg=Vi(VT()),jT=Vi(zT()),Vg=Vi(HT());var qT=Wg.default||Wg,rU=Vg.default||Vg,ti=class extends pr{constructor(e){super(),this.wasm=e,this.dataIdNextNumber=1,this.wasm.tfjs.initWithThreadsCount(aU),iU=this.wasm.tfjs.getThreadsCount(),this.dataIdMap=new rn(this,qt())}write(e,t,n){let o={id:this.dataIdNextNumber++};return this.move(o,e,t,n,1),o}numDataIds(){return this.dataIdMap.numDataIds()}async time(e){let t=b.now();return e(),{kernelMs:b.now()-t}}move(e,t,n,o,s){let i=this.dataIdNextNumber++;if(o==="string"){let c=t;this.dataIdMap.set(e,{id:i,stringBytes:c,shape:n,dtype:o,memoryOffset:null,refCount:s});return}let u=b.sizeFromShape(n),l=u*b.bytesPerElement(o),a=this.wasm._malloc(l)>>>0;this.dataIdMap.set(e,{id:i,memoryOffset:a,shape:n,dtype:o,refCount:s}),this.wasm.tfjs.registerTensor(i,u,a),t!=null&&this.wasm.HEAPU8.set(new Uint8Array(t.buffer,t.byteOffset,l),a)}async read(e){return this.readSync(e)}readSync(e,t,n){let{memoryOffset:o,dtype:s,shape:i,stringBytes:u}=this.dataIdMap.get(e);if(s==="string")return(t==null||t===0)&&(n==null||n>=u.length)?u:u.slice(t,n);t=t||0,n=n||b.sizeFromShape(i);let l=b.bytesPerElement(s),a=this.wasm.HEAPU8.slice(o+t*l,o+n*l);return oU(a.buffer,s)}disposeData(e,t=!1){if(this.dataIdMap.has(e)){let n=this.dataIdMap.get(e);if(n.refCount--,!t&&n.refCount>0)return!1;this.wasm._free(n.memoryOffset),this.wasm.tfjs.disposeData(n.id),this.dataIdMap.delete(e)}return!0}refCount(e){return this.dataIdMap.has(e)?this.dataIdMap.get(e).refCount:0}incRef(e){let t=this.dataIdMap.get(e);t!=null&&t.refCount++}floatPrecision(){return 32}getMemoryOffset(e){return this.dataIdMap.get(e).memoryOffset}dispose(){this.wasm.tfjs.dispose(),"PThread"in this.wasm&&this.wasm.PThread.terminateAllThreads(),this.wasm=null}memory(){return{unreliable:!1}}makeOutput(e,t,n,o){let s;if(n==null)s=this.write(o??null,e,t);else{let i=this.dataIdNextNumber++;s={id:i},this.dataIdMap.set(s,{id:i,memoryOffset:n,shape:e,dtype:t,refCount:1});let u=b.sizeFromShape(e);this.wasm.tfjs.registerTensor(i,u,n)}return{dataId:s,shape:e,dtype:t}}typedArrayFromHeap({shape:e,dtype:t,dataId:n}){let o=this.wasm.HEAPU8.buffer,{memoryOffset:s}=this.dataIdMap.get(n),i=b.sizeFromShape(e);switch(t){case"float32":return new Float32Array(o,s,i);case"int32":return new Int32Array(o,s,i);case"bool":return new Uint8Array(o,s,i);default:throw new Error(`Unknown dtype ${t}`)}}};function nU(r){return(e,t)=>(b.fetch(r,{credentials:"same-origin"}).then(n=>{n.ok||e.env.a(`failed to load wasm binary file at '${r}'`),n.arrayBuffer().then(o=>{WebAssembly.instantiate(o,e).then(s=>{t(s.instance,s.module)})})}),{})}function KT(r,e,t){if(Ug!=null)return Ug;let n="tfjs-backend-wasm.wasm";return r&&e?n="tfjs-backend-wasm-threaded-simd.wasm":r&&(n="tfjs-backend-wasm-simd.wasm"),ei!=null&&ei[n]!=null?ei[n]:t+n}async function XT(){let[r,e]=await Promise.all([S().getAsync("WASM_HAS_SIMD_SUPPORT"),S().getAsync("WASM_HAS_MULTITHREAD_SUPPORT")]);return new Promise((t,n)=>{let o={};o.locateFile=(u,l)=>{if(u.endsWith(".worker.js")){let a=jT.wasmWorkerContents.replace(/\n/g,"\\n"),c=new Blob([a],{type:"application/javascript"});return URL.createObjectURL(c)}return u.endsWith(".wasm")?KT(r,e,Ja??l):l+u},YT&&(o.instantiateWasm=nU(KT(r,e,Ja??"")));let s=!1;o.onAbort=()=>{if(s||Rp)return;Rp=!0,n({message:"Make sure the server can serve the `.wasm` file relative to the bundled js file. For more details see https://github.com/tensorflow/tfjs/blob/master/tfjs-backend-wasm/README.md#using-bundlers"})};let i;e&&r&&Ug==null?(o.mainScriptUrlOrBlob=new Blob(["var WasmBackendModuleThreadedSimd = "+qT.toString()],{type:"text/javascript"}),i=qT(o)):i=rU(o),i.then(u=>{s=!0,Rp=!1;let l=null;u.tfjs={init:u.cwrap("init",null,[]),initWithThreadsCount:u.cwrap("init_with_threads_count",null,["number"]),getThreadsCount:u.cwrap("get_threads_count","number",[]),registerTensor:u.cwrap("register_tensor",null,["number","number","number"]),disposeData:u.cwrap("dispose_data",l,["number"]),dispose:u.cwrap("dispose",l,[])},t({wasm:u})}).catch(n)})}function oU(r,e){switch(e){case"float32":return new Float32Array(r);case"int32":return new Int32Array(r);case"bool":return new Uint8Array(r);default:throw new Error(`Unknown dtype ${e}`)}}var sU=["tfjs-backend-wasm.wasm","tfjs-backend-wasm-simd.wasm","tfjs-backend-wasm-threaded-simd.wasm"],Ug=null,Ja=null,ei={},Rp=!1,YT=!1;function QT(r,e=!1){if(Rp)throw new Error("The WASM backend was already initialized. Make sure you call `setWasmPaths()` before you call `tf.setBackend()` or `tf.ready()`");if(typeof r=="string")Ja=r;else{ei=r;let t=sU.filter(n=>ei[n]==null);if(t.length>0)throw new Error(`There were no entries found for the following binaries: ${t.join(",")}. Please either call setWasmPaths with a map providing a path for each binary, or with a string indicating the directory where all the binaries can be found.`)}YT=e}var aU=-1,iU=-1;var uU=2;rl("wasm",async()=>{let{wasm:r}=await XT();return new ti(r)},uU);export{ne as add,DR as backend,cb as concat,mb as conv2d,fb as conv2dTranspose,Ue as dispose,Me as div,S as env,FR as getBackend,v2 as image,zf as keep,_b as maxPool,NR as memory,Tb as mirrorPad,Eb as moments,Y as mul,kl as nextFrame,$R as ready,fl as relu,AR as setBackend,QT as setWasmPaths,ll as sigmoid,va as slice,Bt as sqrt,Db as squeeze,at as sub,Vo as tensor,me as tidy,QN as transpose};
/*! Bundled license information:

@tensorflow/tfjs-core/dist/backends/backend.js:
@tensorflow/tfjs-core/dist/util_base.js:
@tensorflow/tfjs-core/dist/global_util.js:
@tensorflow/tfjs-core/dist/ops/complex.js:
@tensorflow/tfjs-core/dist/ops/clone.js:
@tensorflow/tfjs-core/dist/ops/add.js:
@tensorflow/tfjs-core/dist/ops/floorDiv.js:
@tensorflow/tfjs-core/dist/ops/div.js:
@tensorflow/tfjs-core/dist/ops/mul.js:
@tensorflow/tfjs-core/dist/ops/conv_util.js:
@tensorflow/tfjs-core/dist/ops/reshape.js:
@tensorflow/tfjs-core/dist/ops/concat.js:
@tensorflow/tfjs-core/dist/ops/bincount.js:
@tensorflow/tfjs-core/dist/ops/broadcast_to.js:
@tensorflow/tfjs-core/dist/ops/fill.js:
@tensorflow/tfjs-core/dist/ops/conv2d.js:
@tensorflow/tfjs-core/dist/ops/conv2d_backprop_input.js:
@tensorflow/tfjs-core/dist/ops/where.js:
@tensorflow/tfjs-core/dist/ops/elu.js:
@tensorflow/tfjs-core/dist/ops/pow.js:
@tensorflow/tfjs-core/dist/ops/expand_dims.js:
@tensorflow/tfjs-core/dist/ops/tile.js:
@tensorflow/tfjs-core/dist/ops/greater.js:
@tensorflow/tfjs-core/dist/ops/imag.js:
@tensorflow/tfjs-core/dist/ops/leaky_relu.js:
@tensorflow/tfjs-core/dist/ops/less_equal.js:
@tensorflow/tfjs-core/dist/ops/sub.js:
@tensorflow/tfjs-core/dist/ops/max_pool.js:
@tensorflow/tfjs-core/dist/ops/maximum.js:
@tensorflow/tfjs-core/dist/ops/mirror_pad.js:
@tensorflow/tfjs-core/dist/ops/moments.js:
@tensorflow/tfjs-core/dist/ops/prelu.js:
@tensorflow/tfjs-core/dist/ops/real.js:
@tensorflow/tfjs-core/dist/ops/relu.js:
@tensorflow/tfjs-core/dist/ops/relu6.js:
@tensorflow/tfjs-core/dist/ops/split.js:
@tensorflow/tfjs-core/dist/ops/squeeze.js:
@tensorflow/tfjs-core/dist/ops/image/crop_and_resize.js:
@tensorflow/tfjs-core/dist/ops/image/flip_left_right.js:
@tensorflow/tfjs-core/dist/ops/image/rotate_with_offset.js:
@tensorflow/tfjs-core/dist/ops/nonmax_util.js:
@tensorflow/tfjs-core/dist/ops/image/non_max_suppression.js:
@tensorflow/tfjs-core/dist/backends/non_max_suppression_impl.js:
@tensorflow/tfjs-core/dist/ops/image/non_max_suppression_async.js:
@tensorflow/tfjs-core/dist/ops/image/non_max_suppression_with_score.js:
@tensorflow/tfjs-core/dist/ops/image/non_max_suppression_with_score_async.js:
@tensorflow/tfjs-core/dist/ops/image/non_max_suppression_padded.js:
@tensorflow/tfjs-core/dist/ops/image/non_max_suppression_padded_async.js:
@tensorflow/tfjs-core/dist/ops/image/resize_bilinear.js:
@tensorflow/tfjs-core/dist/ops/image/resize_nearest_neighbor.js:
@tensorflow/tfjs-core/dist/ops/ops.js:
@tensorflow/tfjs-core/dist/ops/rotate_util.js:
@tensorflow/tfjs-core/dist/backends/kernel_impls.js:
@tensorflow/tfjs-backend-cpu/dist/utils/binary_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Complex.js:
@tensorflow/tfjs-backend-cpu/dist/utils/zeros_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Identity.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Real.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Cast.js:
@tensorflow/tfjs-backend-cpu/dist/utils/binary_utils.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Add.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Bincount_impl.js:
@tensorflow/tfjs-backend-cpu/dist/utils/unary_impl.js:
@tensorflow/tfjs-backend-cpu/dist/utils/unary_utils.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Concat_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Equal.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/FloorDiv.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/GatherV2_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Greater.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/GreaterEqual.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Less.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/LessEqual.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/LinSpace_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Max_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Maximum.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Minimum.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Multiply.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Neg.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/NotEqual.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Transpose_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Prod.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Range_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Scatter_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Slice.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/SquaredDifference.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/StridedSlice_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Sub.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/TopK_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Unique_impl.js:
@tensorflow/tfjs-backend-cpu/dist/shared.js:
@tensorflow/tfjs-backend-webgl/dist/kernel_utils/shared.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Identity.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Complex.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/LeakyRelu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Prelu.js:
@tensorflow/tfjs-backend-webgl/dist/kernel_utils/kernel_funcs_utils.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Multiply.js:
@tensorflow/tfjs-backend-webgl/dist/kernel_utils/reshape.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Reshape.js:
@tensorflow/tfjs-backend-webgl/dist/mean_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/kernel_utils/reduce.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Transpose_impl.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Sum_impl.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Sum.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Transpose.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/BatchMatMul_impl.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Abs.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Acos.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Acosh.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Add.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/AddN.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/All.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Any.js:
@tensorflow/tfjs-backend-webgl/dist/kernel_utils/arg_min_max.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/ArgMax.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/ArgMin.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Asin.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Asinh.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Atan.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Atan2.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Atanh.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/AvgPool.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/AvgPool3D.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/AvgPool3DGrad.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/AvgPoolGrad.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/BatchMatMul.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/BatchNorm.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Slice.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/BatchToSpaceND.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Bincount.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/NotEqual.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Real.js:
@tensorflow/tfjs-backend-webgl/dist/kernel_utils/int.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Cast.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Ceil.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/ClipByValue.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/ComplexAbs.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Imag.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Concat_impl.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Concat.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Conv2D_impl.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Conv2D.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Conv2DBackpropFilter.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Conv2DBackpropInput.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Conv3D.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Conv3DBackpropFilterV2.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Conv3DBackpropInputV2.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Cos.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Cosh.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/CropAndResize.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/DenseBincount.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/DepthToSpace.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/DepthwiseConv2dNative.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/DepthwiseConv2dNativeBackpropFilter.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/DepthwiseConv2dNativeBackpropInput.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Diag.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Dilation2D.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Elu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/EluGrad.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Equal.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Erf.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Exp.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Expm1.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/FFT_impl.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/FFT.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Fill.js:
@tensorflow/tfjs-backend-webgl/dist/flip_left_right_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/FlipLeftRight.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Floor.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/FloorDiv.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/FusedConv2D.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/FusedDepthwiseConv2D.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/GatherNd.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/GatherV2.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Greater.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/GreaterEqual.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/IFFT.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/IsFinite.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/IsInf.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/IsNaN.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Less.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/LessEqual.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/LinSpace.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Log.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Log1p.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/LogicalAnd.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/LogicalNot.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/LogicalOr.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/LRN.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/LRNGrad.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Max_impl.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Max.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Maximum.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/MaxPool.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/MaxPool3D.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/MaxPool3DGrad.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/MaxPoolGrad.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/MaxPoolWithArgmax_impl.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/MaxPoolWithArgmax.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Mean_impl.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Mean.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Min.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Minimum.js:
@tensorflow/tfjs-backend-webgl/dist/mirror_pad_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/mirror_pad_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/MirrorPad.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Mod.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/RealDiv.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Sub.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Softmax.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Multinomial.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Neg.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/NonMaxSuppressionV3.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/NonMaxSuppressionV4.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/NonMaxSuppressionV5.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/OneHot.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/ZerosLike.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/OnesLike.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Pack.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/PadV2.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Pow.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Prod.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Range.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Reciprocal.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Relu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Relu6.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/ResizeBilinear.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/ResizeBilinearGrad.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/ResizeNearestNeighbor.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/ResizeNearestNeighborGrad.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Reverse.js:
@tensorflow/tfjs-backend-webgl/dist/rotate_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/RotateWithOffset.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Round.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Rsqrt.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/ScatterNd.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Select.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Selu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Sigmoid.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Sign.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Sin.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Sinh.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Softplus.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/SpaceToBatchND.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/SparseToDense.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/SplitV.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Sqrt.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/SquaredDifference.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Step.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/StridedSlice.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Tan.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Tanh.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Tile.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/TopK.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Unpack.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/UnsortedSegmentSum.js:
@tensorflow/tfjs-backend-webgl/dist/register_all_kernels.js:
@tensorflow/tfjs-backend-webgl/dist/index.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Identity.js:
@tensorflow/tfjs-backend-wasm/dist/kernel_utils/shared.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Conv2DBackpropInput.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Cumsum.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Equal.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Fill.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Floor.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Mean.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Softmax.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Neg.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/NonMaxSuppressionV4.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/NotEqual.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/OneHot.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/OnesLike.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Pack.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Prod.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Range.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Reverse.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Select.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/SplitV.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Sqrt.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Step.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/TopK.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/ZerosLike.js:
@tensorflow/tfjs-backend-wasm/dist/register_all_kernels.js:
@tensorflow/tfjs-backend-wasm/dist/flags_wasm.js:
@tensorflow/tfjs-backend-wasm/dist/base.js:
  (**
   * @license
   * Copyright 2020 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-core/dist/environment.js:
@tensorflow/tfjs-core/dist/util.js:
@tensorflow/tfjs-core/dist/tape.js:
@tensorflow/tfjs-core/dist/tensor.js:
@tensorflow/tfjs-core/dist/types.js:
@tensorflow/tfjs-core/dist/device_util.js:
@tensorflow/tfjs-core/dist/ops/broadcast_util.js:
@tensorflow/tfjs-core/dist/ops/axis_util.js:
@tensorflow/tfjs-core/dist/browser_util.js:
@tensorflow/tfjs-core/dist/ops/concat_util.js:
@tensorflow/tfjs-core/dist/ops/reduce_util.js:
@tensorflow/tfjs-core/dist/index.js:
@tensorflow/tfjs-backend-webgl/dist/tex_util.js:
@tensorflow/tfjs-backend-webgl/dist/webgl_util.js:
@tensorflow/tfjs-backend-webgl/dist/shader_compiler.js:
@tensorflow/tfjs-backend-webgl/dist/gpgpu_math.js:
@tensorflow/tfjs-backend-webgl/dist/gpgpu_util.js:
@tensorflow/tfjs-backend-webgl/dist/gpgpu_context.js:
@tensorflow/tfjs-backend-webgl/dist/texture_manager.js:
@tensorflow/tfjs-backend-webgl/dist/unaryop_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/backend_webgl.js:
@tensorflow/tfjs-backend-webgl/dist/binaryop_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/reduce_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/transpose_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/argminmax_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/pool_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/avg_pool_backprop_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/batchnorm_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/slice_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/clip_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/concat_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/conv_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/conv_backprop_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/crop_and_resize_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/conv_gpu_depthwise.js:
@tensorflow/tfjs-backend-webgl/dist/dilation_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/gather_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/lrn_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/max_pool_backprop_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/multinomial_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/onehot_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/pad_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/resize_bilinear_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/reverse_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/select_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/strided_slice_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/tile_gpu.js:
  (**
   * @license
   * Copyright 2017 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-core/dist/log.js:
@tensorflow/tfjs-core/dist/profiler.js:
@tensorflow/tfjs-core/dist/tensor_format.js:
@tensorflow/tfjs-core/dist/tensor_util.js:
@tensorflow/tfjs-core/dist/engine.js:
@tensorflow/tfjs-core/dist/tensor_util_env.js:
@tensorflow/tfjs-core/dist/ops/operation.js:
@tensorflow/tfjs-core/dist/ops/tensor_ops_util.js:
@tensorflow/tfjs-core/dist/ops/tensor.js:
@tensorflow/tfjs-core/dist/io/types.js:
@tensorflow/tfjs-core/dist/globals.js:
@tensorflow/tfjs-core/dist/io/io_utils.js:
@tensorflow/tfjs-core/dist/io/router_registry.js:
@tensorflow/tfjs-core/dist/io/indexed_db.js:
@tensorflow/tfjs-core/dist/io/local_storage.js:
@tensorflow/tfjs-core/dist/io/model_management.js:
@tensorflow/tfjs-core/dist/ops/abs.js:
@tensorflow/tfjs-core/dist/ops/sigmoid.js:
@tensorflow/tfjs-core/dist/ops/slice.js:
@tensorflow/tfjs-core/dist/ops/zeros_like.js:
@tensorflow/tfjs-core/dist/ops/scalar.js:
@tensorflow/tfjs-core/dist/ops/sqrt.js:
@tensorflow/tfjs-core/dist/ops/sum.js:
@tensorflow/tfjs-core/dist/gradients.js:
@tensorflow/tfjs-core/dist/ops/neg.js:
@tensorflow/tfjs-core/dist/ops/zeros.js:
@tensorflow/tfjs-core/dist/ops/range.js:
@tensorflow/tfjs-core/dist/ops/round.js:
@tensorflow/tfjs-core/dist/ops/step.js:
@tensorflow/tfjs-core/dist/ops/tensor1d.js:
@tensorflow/tfjs-core/dist/backends/where_impl.js:
@tensorflow/tfjs-core/dist/ops/transpose.js:
@tensorflow/tfjs-core/dist/serialization.js:
@tensorflow/tfjs-core/dist/optimizers/optimizer.js:
@tensorflow/tfjs-core/dist/optimizers/adadelta_optimizer.js:
@tensorflow/tfjs-core/dist/optimizers/adagrad_optimizer.js:
@tensorflow/tfjs-core/dist/optimizers/adam_optimizer.js:
@tensorflow/tfjs-core/dist/optimizers/adamax_optimizer.js:
@tensorflow/tfjs-core/dist/optimizers/sgd_optimizer.js:
@tensorflow/tfjs-core/dist/optimizers/momentum_optimizer.js:
@tensorflow/tfjs-core/dist/optimizers/rmsprop_optimizer.js:
@tensorflow/tfjs-core/dist/io/browser_files.js:
@tensorflow/tfjs-core/dist/io/weights_loader.js:
@tensorflow/tfjs-core/dist/io/http.js:
@tensorflow/tfjs-core/dist/io/passthrough.js:
@tensorflow/tfjs-core/dist/io/io.js:
@tensorflow/tfjs-core/dist/ops/array_ops_util.js:
@tensorflow/tfjs-core/dist/ops/selu_util.js:
@tensorflow/tfjs-core/dist/ops/erf_util.js:
@tensorflow/tfjs-core/dist/backends/complex_util.js:
@tensorflow/tfjs-core/dist/ops/segment_util.js:
@tensorflow/tfjs-core/dist/backends/backend_util.js:
@tensorflow/tfjs-backend-webgl/dist/canvas_util.js:
@tensorflow/tfjs-backend-webgl/dist/glsl_version.js:
@tensorflow/tfjs-backend-webgl/dist/shader_compiler_util.js:
@tensorflow/tfjs-backend-webgl/dist/encode_float_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/encode_float_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/encode_matrix_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/encode_matrix_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/packing_util.js:
@tensorflow/tfjs-backend-webgl/dist/pack_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/reshape_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/unaryop_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/unpack_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/binaryop_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/mulmat_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/binaryop_complex_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/batchnorm_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/clip_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/complex_abs_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/depth_to_space_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/conv_packed_gpu_depthwise.js:
@tensorflow/tfjs-backend-webgl/dist/conv_backprop_gpu_depthwise.js:
@tensorflow/tfjs-backend-webgl/dist/fft_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/FromPixels_utils/from_pixels_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/FromPixels_utils/from_pixels_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/lrn_grad_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/resize_bilinear_backprop_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/resize_nearest_neighbor_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/resize_nearest_neighbor_backprop_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/scatter_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/segment_gpu.js:
  (**
   * @license
   * Copyright 2018 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-core/dist/kernel_registry.js:
@tensorflow/tfjs-core/dist/flags.js:
@tensorflow/tfjs-core/dist/platforms/platform_browser.js:
@tensorflow/tfjs-core/dist/platforms/platform_node.js:
@tensorflow/tfjs-core/dist/ops/square.js:
@tensorflow/tfjs-core/dist/ops/fused_util.js:
@tensorflow/tfjs-core/dist/backends/non_max_suppression_util.js:
@tensorflow/tfjs-core/dist/io/progress.js:
@tensorflow/tfjs-backend-webgl/dist/flags_webgl.js:
@tensorflow/tfjs-backend-webgl/dist/decode_matrix_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/decode_matrix_packed_gpu.js:
@tensorflow/tfjs-backend-cpu/dist/cpu_util.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Tile_impl.js:
@tensorflow/tfjs-backend-webgl/dist/transpose_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/addn_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/addn_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/argminmax_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/slice_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/concat_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/im2col_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/diag_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/fill_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/FromPixels.js:
@tensorflow/tfjs-backend-webgl/dist/lrn_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/pad_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/resize_bilinear_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/resize_nearest_neighbor_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/reverse_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Square.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/types.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/_FusedMatMul.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/unary_kernel.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Abs.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/binary_kernel.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Add.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/AddN.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Transpose.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/ArgMax.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/AvgPool.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Reshape.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/BatchMatMul.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Slice.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Cast.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/ClipByValue.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Concat.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Conv2D.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Cos.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/CropAndResize.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/DepthToSpace.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/DepthwiseConv2dNative.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Exp.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/ExpandDims.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/FlipLeftRight.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/FloorDiv.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/FusedBatchNorm.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/FusedConv2D.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/FusedDepthwiseConv2D.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/GatherNd.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/GatherV2.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Greater.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/GreaterEqual.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/LeakyRelu.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Less.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/LessEqual.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Log.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/LogicalAnd.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/LogicalNot.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/LogicalOr.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/LogicalXor.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Max.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Maximum.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/MaxPool.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Min.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Minimum.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Multiply.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/NonMaxSuppression_util.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/NonMaxSuppressionV3.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/NonMaxSuppressionV5.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/PadV2.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Pow.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Prelu.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/RealDiv.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Relu.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Relu6.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/ResizeBilinear.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/RotateWithOffset.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Rsqrt.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/ScatterNd.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Sigmoid.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Sin.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Square.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/SquaredDifference.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Sub.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Sum.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Tanh.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Tile.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Unpack.js:
@tensorflow/tfjs-backend-wasm/dist/backend_wasm.js:
@tensorflow/tfjs-backend-wasm/dist/index.js:
  (**
   * @license
   * Copyright 2019 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-core/dist/platforms/is_typed_array_browser.js:
@tensorflow/tfjs-core/dist/ops/image/rgb_to_grayscale.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/BitwiseAnd.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/StaticRegexReplace.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/BitwiseAnd.js:
@tensorflow/tfjs-backend-webgl/dist/conv_backprop_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/scatter_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/StaticRegexReplace.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Acos.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Acosh.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/argminmax_kernel.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/ArgMin.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Asin.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Asinh.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Atan.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Atan2.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Atanh.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/AvgPool3D.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/AvgPool3DGrad.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/AvgPoolGrad.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Bincount.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/BitwiseAnd.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/BroadcastArgs.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Conv3D.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Conv3DBackpropFilterV2.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Conv3DBackpropInputV2.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/DenseBincount.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Diag.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Dilation2D.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Dilation2DBackpropFilter.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Dilation2DBackpropInput.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/EluGrad.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Erf.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Expm1.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/IsFinite.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/IsInf.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Log1p.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/LRN.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/LRNGrad.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/MaxPool3D.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/MaxPool3DGrad.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/MaxPoolGrad.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/MaxPoolWithArgmax.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Multinomial.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Mod.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/ResizeBilinearGrad.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/ResizeNearestNeighborGrad.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/SearchSorted.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Selu.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Sign.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Sinh.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Softplus.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Unique.js:
  (**
   * @license
   * Copyright 2023 Google LLC.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-core/dist/hash_util.js:
@tensorflow/tfjs-core/dist/ops/einsum.js:
@tensorflow/tfjs-core/dist/ops/image/grayscale_to_rgb.js:
@tensorflow/tfjs-core/dist/ops/image/transform.js:
@tensorflow/tfjs-core/dist/ops/slice_util.js:
@tensorflow/tfjs-core/dist/backends/einsum_util.js:
@tensorflow/tfjs-core/dist/ops/sparse/sparse_fill_empty_rows_util.js:
@tensorflow/tfjs-core/dist/ops/sparse/sparse_reshape_util.js:
@tensorflow/tfjs-core/dist/ops/sparse/sparse_segment_reduction_util.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/GatherNd_Impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/SparseFillEmptyRows_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/SparseReshape_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/SparseSegmentReduction_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/StringNGrams_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/StringSplit_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/StringToHashBucketFast_impl.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/BroadcastArgs.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Einsum.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/SparseFillEmptyRows.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/SparseReshape.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/SparseSegmentMean.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/SparseSegmentSum.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/StringNGrams.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/StringSplit.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/StringToHashBucketFast.js:
@tensorflow/tfjs-backend-webgl/dist/transform_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Transform.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/All.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Any.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/BatchToSpaceND.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Ceil.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Cosh.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Elu.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/MirrorPad.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Round.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/SpaceToBatchND.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/SparseFillEmptyRows.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/SparseReshape.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/SparseSegmentReduction.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/SparseSegmentMean.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/SparseSegmentSum.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/SparseToDense.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/StridedSlice.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/StringNGrams.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/StringSplit.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/StringToHashBucketFast.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Tan.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Transform.js:
  (**
   * @license
   * Copyright 2021 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-core/dist/ops/buffer.js:
@tensorflow/tfjs-core/dist/ops/cast.js:
@tensorflow/tfjs-core/dist/ops/print.js:
@tensorflow/tfjs-core/dist/base_side_effects.js:
@tensorflow/tfjs-core/dist/ops/mean.js:
@tensorflow/tfjs-core/dist/base.js:
@tensorflow/tfjs-backend-webgl/dist/base.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/kernel_utils.js:
  (**
   * @license
   * Copyright 2020 Google Inc. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-core/dist/ops/image/threshold.js:
  (**
   * @license
   * Copyright 2021 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * https://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-core/dist/optimizers/register_optimizers.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/RaggedRange_impl.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/RaggedRange.js:
  (**
   * @license
   * Copyright 2022 Google LLC.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-core/dist/ops/ragged_to_dense_util.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/RaggedGather_impl.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/RaggedTensorToTensor_impl.js:
@tensorflow/tfjs-backend-webgl/dist/conv_packed_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Cum_impl.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Cumprod.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Cumsum.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/RaggedGather.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/RaggedTensorToTensor.js:
@tensorflow/tfjs-backend-webgl/dist/search_sorted_gpu.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/SearchSorted.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/TensorScatterUpdate.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/Cumprod.js:
@tensorflow/tfjs-backend-wasm/dist/kernels/TensorScatterUpdate.js:
  (**
   * @license
   * Copyright 2022 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-backend-cpu/dist/kernels/Abs.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Ceil.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Exp.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Expm1.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Floor.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Log.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Rsqrt.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Sigmoid.js:
@tensorflow/tfjs-backend-cpu/dist/kernels/Sqrt.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/_FusedMatMul.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/ExpandDims.js:
@tensorflow/tfjs-backend-webgl/dist/kernels/Unique.js:
  (**
   * @license
   * Copyright 2020 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the License);
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an AS IS BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-backend-wasm/dist/kernels/IsNan.js:
  (**
   * @license
   * Copyright 2022 The TensorFlow Authors. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the License);
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an AS IS BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-backend-wasm/dist/kernels/LinSpace.js:
  (**
   * @license
   * Copyright 2023 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-backend-wasm/dist/kernels/Reciprocal.js:
  (**
   * @license
   * Copyright 2022 The TensorFlow Authors. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-backend-wasm/dist/kernels/ResizeNearestNeighbor.js:
  (**
   * @license
   * Copyright 2019 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the 'License');
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an 'AS IS' BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)

@tensorflow/tfjs-backend-wasm/dist/version.js:
  (** @license See the LICENSE file. *)
*/
