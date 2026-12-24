/* Eleman · Ölçü Tablosu okuma motoru (arka plan işçisi)
   Modeller: PP-OCRv6 küçük (PaddleOCR, Apache 2.0), kaynak/olcu/okuyucu/model_yap.py ile küçültülmüş. Çalıştıran: onnxruntime-web (MIT).
   Hepsi programın içinden gelir; internet ya da başka bir servis kullanılmaz.
     bul  : küçültülmüş sayfa -> yazıların yeri (dört köşe)
     oku  : 48 piksel yüksekliğinde şeritler -> her adımda harf olasılıkları */
import * as ort from "./ort.js";
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths={wasm:new URL("./ort.wasm",import.meta.url).href};
ort.env.logLevel="error";
const M={};
function model(ad){return M[ad]||(M[ad]=(async()=>{
  const r=await fetch(new URL("./"+ad+".onnx.gz",import.meta.url));if(!r.ok)throw new Error(ad+" modeli yok ("+r.status+")");
  const b=await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  return ort.InferenceSession.create(new Uint8Array(b),{executionProviders:["wasm"],graphOptimizationLevel:"all"})})().catch(e=>{delete M[ad];throw e}))}
/* düzlemsel BGR bayt -> modelin girdisi (-1…1) */
function girdi(b){const x=new Float32Array(b.length);for(let i=0;i<b.length;i++)x[i]=b[i]/127.5-1;return x}

/* olasılık haritası -> yazı kutuları (DB sonrası işlem): eşik, bağlı lekeler, en küçük eğik dikdörtgen, biraz büyütme */
const ESIK=.3,KUTU=.5,BUYUT=1.6;
function kutular(P,W,H){
  const m=new Uint8Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x;if(P[p]>ESIK){m[p]=1;if(x+1<W)m[p+1]=1;if(y+1<H){m[p+W]=1;if(x+1<W)m[p+W+1]=1}}}
  const st=[],out=[];
  for(let s=0;s<W*H;s++){if(m[s]!==1)continue;
    const sol=new Map(),sag=new Map();st.push(s);m[s]=2;let n=0;
    while(st.length){const q=st.pop(),x=q%W,y=(q-x)/W;n++;
      if(!(sol.get(y)<=x))sol.set(y,x);if(!(sag.get(y)>=x))sag.set(y,x);
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const u=x+dx,v=y+dy;if(u<0||v<0||u>=W||v>=H)continue;const r=v*W+u;if(m[r]===1){m[r]=2;st.push(r)}}}
    if(n<9)continue;
    const pts=[];for(const [y,x] of sol){pts.push([x,y]);const z=sag.get(y);if(z!==x)pts.push([z,y])}
    const k=enKucuk(pts);if(!k||Math.min(k.w,k.h)<3)continue;
    // kutunun içindeki ortalama olasılık
    const c=Math.cos(k.a),sn=Math.sin(k.a);let t=0,a=0;const R=Math.hypot(k.w,k.h)/2;
    for(let y=Math.max(0,Math.floor(k.cy-R));y<=Math.min(H-1,Math.ceil(k.cy+R));y++)for(let x=Math.max(0,Math.floor(k.cx-R));x<=Math.min(W-1,Math.ceil(k.cx+R));x++){
      const dx=x-k.cx,dy=y-k.cy;if(Math.abs(dx*c+dy*sn)<=k.w/2+.01&&Math.abs(-dx*sn+dy*c)<=k.h/2+.01){t+=P[y*W+x];a++}}
    const puan=a?t/a:0;if(puan<KUTU)continue;
    const d=k.w*k.h*BUYUT/(2*(k.w+k.h)),w=k.w+2*d,h=k.h+2*d;
    const kose=(u,v)=>[k.cx+u*w/2*c-v*h/2*sn,k.cy+u*w/2*sn+v*h/2*c];
    // |açı| <= 45 derece: köşeler sırayla sol üst, sağ üst, sağ alt, sol alt
    const q=[kose(-1,-1),kose(1,-1),kose(1,1),kose(-1,1)];
    out.push({q,p:puan});
  }
  return out;
}
/* noktaların en küçük alanlı dikdörtgeni (dışbükey zarf + dönen kenarlar) */
function enKucuk(p){
  if(p.length<3){const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);return {cx:(x0+x1)/2,cy:(y0+y1)/2,w:x1-x0+1,h:y1-y0+1,a:0}}
  p=p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const car=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const alt=[],ust=[];for(const q of p){while(alt.length>1&&car(alt[alt.length-2],alt[alt.length-1],q)<=0)alt.pop();alt.push(q)}
  for(let i=p.length-1;i>=0;i--){const q=p[i];while(ust.length>1&&car(ust[ust.length-2],ust[ust.length-1],q)<=0)ust.pop();ust.push(q)}
  alt.pop();ust.pop();const z=alt.concat(ust);if(z.length<2)return null;
  let en=null;for(let i=0;i<z.length;i++){const a=z[i],b=z[(i+1)%z.length];let t=Math.atan2(b[1]-a[1],b[0]-a[0]);
    while(t>Math.PI/4)t-=Math.PI/2;while(t<=-Math.PI/4)t+=Math.PI/2;
    const c=Math.cos(t),s=Math.sin(t);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const q of z){const u=q[0]*c+q[1]*s,v=-q[0]*s+q[1]*c;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v}
    const al=(u1-u0)*(v1-v0);if(!en||al<en.al-1e-6||(al<en.al+1e-6&&Math.abs(t)<Math.abs(en.a))){const u=(u0+u1)/2,v=(v0+v1)/2;en={al,cx:u*c-v*s,cy:u*s+v*c,w:u1-u0,h:v1-v0,a:t}}}
  return en;
}
const IS={
  async hazir({modeller}){for(const m of modeller||[])await model(m);return {r:true}},
  async bul({b,w,h}){const s=await model("bul");const o=await s.run({x:new ort.Tensor("float32",girdi(b),[1,3,h,w])});const T=o[s.outputNames[0]];return {r:kutular(T.data,w,h)}},
  async oku({b,n,w}){const s=await model("oku");const o=await s.run({x:new ort.Tensor("float32",girdi(b),[n,3,48,w])});const T=o[s.outputNames[0]];
    const P=new Float32Array(T.data);return {r:{P,T:T.dims[1],C:T.dims[2]},t:[P.buffer]}}
};
onmessage=async e=>{const {id,is}=e.data;try{const {r,t}=await IS[is](e.data);postMessage({id,r},t||[])}catch(x){postMessage({id,hata:String(x&&x.message||x)})}};
