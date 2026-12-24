/* ---------- okuma motoru: arka plan işçileri, yazı bulma, yazı okuma ----------
   Sayfanın kendisi (src.html) bu dosyayı içine gömer (derle.py). İşçi: sistem/olcu/lib/ocr/okuyucu.js. */
const HARFLER=/*__HARF__*/null;   // okuyan modelin harf listesi; 0 = boş
const OM={isci:[],sira:[],no:0,yol:"sistem/olcu/lib/ocr/okuyucu.js",kapanis:0,hata:""};
/* kaç işçi: çekirdek sayısının bir eksiği, en çok 3 (bilgisayar bu sırada kullanılabilsin) */
function omAdet(){return Math.max(1,Math.min(3,(navigator.hardwareConcurrency||2)-1))}
function omIsci(){const w=new Worker(new URL(OM.yol,location.href),{type:"module"});const o={w,is:null};
  w.onmessage=e=>{const j=o.is;o.is=null;if(j){if(e.data.hata)j.red(new Error(e.data.hata));else j.coz(e.data.r)}omDagit()};
  w.onerror=e=>{const j=o.is;o.is=null;OM.isci=OM.isci.filter(x=>x!==o);try{w.terminate()}catch(x){}if(j)j.red(new Error("okuma motoru açılamadı: "+(e.message||"")));if(!OM.isci.length){for(const s of OM.sira.splice(0))s.red(new Error("okuma motoru açılamadı"))}else omDagit()};
  return o}
function omDagit(){while(OM.sira.length){let o=OM.isci.find(x=>!x.is);if(!o){if(OM.isci.length>=omAdet())return;o=omIsci();OM.isci.push(o)}
    const j=OM.sira.shift();o.is=j;o.w.postMessage({id:++OM.no,is:j.is,...j.veri},j.ver||[])}}
function omCalis(is,veri,ver){clearTimeout(OM.kapanis);return new Promise((coz,red)=>{OM.sira.push({is,veri,ver,coz,red});omDagit()}).finally(omBosta)}
/* iş bitince bir süre bekle, sonra belleği bırak */
function omBosta(){clearTimeout(OM.kapanis);OM.kapanis=setTimeout(()=>{if(!OM.sira.length&&OM.isci.every(x=>!x.is))omKapat()},90000)}
function omKapat(){for(const o of OM.isci){try{o.w.terminate()}catch(e){}}OM.isci=[]}

/* sayfa -> yazı kutuları. uzun: küçültülmüş sayfanın uzun kenarı. Sayfa, yazıların arasından (en boş satırlardan) işçi sayısı
   kadar yatay parçaya bölünür, parçalar aynı anda aranır */
async function yaziBul(c,uzun){
  const s=Math.min(1,uzun/Math.max(c.width,c.height)),w=Math.max(32,Math.round(c.width*s/32)*32),h=Math.max(32,Math.round(c.height*s/32)*32);
  const k=document.createElement("canvas");k.width=w;k.height=h;const g=k.getContext("2d",{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.fillStyle="#fff";g.fillRect(0,0,w,h);g.drawImage(c,0,0,w,h);
  const d=g.getImageData(0,0,w,h).data,m=h>=700?Math.min(omAdet(),3):1,kes=[0];
  if(m>1){const mur=new Float32Array(h);for(let y=1;y<h;y++){let t=0;for(let x=1;x<w;x++){const i=(y*w+x)*4;t+=Math.min(90,Math.abs(d[i+1]-d[i-3]))}mur[y]=t}   // yatay değişim: yazı çok, boşluk (dikey çizgiler) az
    for(let i=1;i<m;i++){const o=Math.round(h*i/m),r=Math.round(h*.055);let e=o,v=1e18;for(let y=o-r;y<=o+r;y++){let t=0;for(let j=-2;j<=2;j++)t+=mur[y+j];t*=1+Math.abs(y-o)/r*.12;if(t<v){v=t;e=y}}kes.push(e)}}
  kes.push(h);const sx=c.width/w,sy=c.height/h;
  const L=await Promise.all(kes.slice(1).map(async(z,i)=>{const y0=kes[i],hh=z-y0,H=Math.ceil(hh/32)*32,n=w*H,b=new Uint8Array(n*3).fill(255);
    for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const o=((y+y0)*w+x)*4,p=y*w+x;b[p]=d[o+2];b[p+n]=d[o+1];b[p+2*n]=d[o]}
    const r=await omCalis("bul",{b,w,h:H},[b.buffer]);return r.map(o=>({q:o.q.map(([x,y])=>[x*sx,Math.min(y,hh)*sy+y0*sy]),p:o.p}))}));
  return L.flat();
}
/* dört köşeli bölgeyi 48 piksel yüksekliğinde düz şeride çevir (BGR düzlemsel bayt) */
const SH=48;
function serit(R,q){
  const en=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);const wq=Math.max(en(q[0],q[1]),en(q[3],q[2]),1),hq=Math.max(en(q[0],q[3]),en(q[1],q[2]),1);
  const w=Math.max(4,Math.min(2400,Math.ceil(SH*wq/hq))),b=new Uint8Array(w*SH*3),n=w*SH,{W,H,d}=R;const ol=hq/SH,ss=ol>1.6?2:1;
  for(let y=0;y<SH;y++)for(let x=0;x<w;x++){let r=0,g=0,bl=0;
    for(let j=0;j<ss;j++)for(let i=0;i<ss;i++){const u=(x+(i+.5)/ss)/w,v=(y+(j+.5)/ss)/SH;
      let sx=(q[0][0]*(1-u)+q[1][0]*u)*(1-v)+(q[3][0]*(1-u)+q[2][0]*u)*v-.5,sy=(q[0][1]*(1-u)+q[1][1]*u)*(1-v)+(q[3][1]*(1-u)+q[2][1]*u)*v-.5;
      sx=sx<0?0:sx>W-1.001?W-1.001:sx;sy=sy<0?0:sy>H-1.001?H-1.001:sy;const x0=sx|0,y0=sy|0,fx=sx-x0,fy=sy-y0,p=(y0*W+x0)*4,p2=p+W*4;
      const a=(1-fx)*(1-fy),bb=fx*(1-fy),cc=(1-fx)*fy,dd=fx*fy;
      r+=d[p]*a+d[p+4]*bb+d[p2]*cc+d[p2+4]*dd;g+=d[p+1]*a+d[p+5]*bb+d[p2+1]*cc+d[p2+5]*dd;bl+=d[p+2]*a+d[p+6]*bb+d[p2+2]*cc+d[p2+6]*dd}
    const k=ss*ss,o=y*w+x;b[o]=bl/k;b[o+n]=g/k;b[o+2*n]=r/k}
  return {b,w};
}
/* şeritleri oku. Kısa olanlar (sayılar) 320'lik şeritlere yan yana dizilir: model böyle eğitilmiş, hem hızlı hem doğru.
   Her şerit için {P: adım × harf olasılıkları, T, x: adımın şeritteki yeri (piksel)} döner. */
const ARA=44,BLOK=320;
async function seritOku(S,ilerle){
  const C=HARFLER.length,out=new Array(S.length),kutu=[];   // kutu: {W, parca:[{i,x}]}
  const sira=S.map((s,i)=>i).sort((a,b)=>S[a].w-S[b].w);let cur=null,x=0;
  for(const i of sira){const w=S[i].w;if(w>BLOK-ARA*2){kutu.push({W:Math.ceil(Math.max(w,BLOK)/32)*32,parca:[{i,x:0}]});continue}
    if(!cur||x+w>BLOK){cur={W:BLOK,parca:[]};kutu.push(cur);x=0}cur.parca.push({i,x});x+=w+ARA}
  // aynı genişlikteki kutular birlikte (4'erli) gider
  kutu.sort((a,b)=>b.W-a.W);const isler=[];
  for(let k=0;k<kutu.length;){const W=kutu[k].W;let n=1;const en=Math.max(1,Math.min(4,Math.floor(1600/W)));while(n<en&&k+n<kutu.length&&W-kutu[k+n].W<=64)n++;isler.push({W,g:kutu.slice(k,k+n)});k+=n}
  let bit=0;
  await Promise.all(isler.map(async is=>{
    const {W,g}=is,n=g.length,b=new Uint8Array(n*3*SH*W).fill(128),kat=SH*W;
    g.forEach((kt,j)=>kt.parca.forEach((p,a)=>{const s=S[p.i],w=s.w,m=w*SH,son=a+1<kt.parca.length?kt.parca[a+1].x:Math.min(W,p.x+w+(w<BLOK-ARA*2?ARA:0));
      for(let c=0;c<3;c++){ // zemin: üst ve alt kenarın ortancası
        const t=[];for(let q=0;q<w;q++){t.push(s.b[c*m+q],s.b[c*m+m-w+q])}t.sort((u,v)=>u-v);const z=t[t.length>>1];
        for(let y=0;y<SH;y++){const o=(j*3+c)*kat+y*W+p.x;b.set(s.b.subarray(c*m+y*w,c*m+y*w+w),o);if(son>p.x+w)b.fill(z,o+w,o+son-p.x)}}}));
    const r=await omCalis("oku",{b,n,w:W},[b.buffer]);const ad=W/r.T;
    g.forEach((kt,j)=>kt.parca.forEach(p=>{const w=S[p.i].w,t0=Math.max(0,Math.floor((p.x-ARA*.4)/ad)),t1=Math.min(r.T,Math.ceil((p.x+w+ARA*.4)/ad));
      out[p.i]={P:r.P.slice((j*r.T+t0)*C,(j*r.T+t1)*C),T:t1-t0,ad,x0:t0*ad-p.x,w}}));
    bit+=n;if(ilerle)ilerle(bit/kutu.length)}));
  return out;
}
/* en olası harfler: {t: yazı, c: ortalama güven, h: [{h, x (0-1, şerit boyunca), p}]} */
function harfCoz(o){const C=HARFLER.length,h=[];let on=-1;
  for(let t=0;t<o.T;t++){let m=0,v=-1;const k=t*C;for(let c=0;c<C;c++)if(o.P[k+c]>v){v=o.P[k+c];m=c}
    if(m&&m!==on)h.push({h:HARFLER[m],x:(o.x0+(t+.5)*o.ad)/o.w,p:v});on=m}
  while(h.length&&h[0].h===" ")h.shift();while(h.length&&h[h.length-1].h===" ")h.pop();
  const s=h.filter(a=>a.h!==" ");return {t:h.map(a=>a.h).join(""),c:s.length?s.reduce((a,b)=>a+b.p,0)/s.length:0,h}}
