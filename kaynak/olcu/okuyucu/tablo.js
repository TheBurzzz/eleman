/* ---------- kağıda bakma: çizgiler, kutular, sütunların ne olduğu ----------
   Tablonun yeri ve biçimi önceden varsayılmaz. Önce sayfadaki çizgiler ve yazılar bulunur, hangi yazının hangi kutuda olduğu
   çıkarılır; sonra içeriğe bakılıp sütunların ne olduğu anlaşılır (ölçü adı, Türkçesi, kod, tolerans, bedenler…). */
const TABLO=(()=>{
const ort=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
const orta=a=>{if(!a.length)return 0;const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1]};

/* zemin ve mürekkep: her noktanın çevresindeki zemin rengi bulunur (renkli, gölgeli kutular dahil); zeminden belirgin koyu
   olan mürekkeptir. R.m: 0 zemin, 1 siyah/gri baskı, 2 mavi/mor kalem, 3 kırmızı/pembe, 4 başka renk; +8 = çizgi aramaya yetecek koyuluk */
function murekkep(R){
  const {W,H,d}=R,K=4,w=Math.ceil(W/K),h=Math.ceil(H/K),n=w*h;const A=[new Float32Array(n),new Float32Array(n),new Float32Array(n)];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let r=0,g=0,b=0,c=0;for(let j=0;j<K;j++){const yy=y*K+j;if(yy>=H)break;for(let i=0;i<K;i++){const xx=x*K+i;if(xx>=W)break;const p=(yy*W+xx)*4;r+=d[p];g+=d[p+1];b+=d[p+2];c++}}
    const o=y*w+x;A[0][o]=r/c;A[1][o]=g/c;A[2][o]=b/c}
  // kapama (en açık, sonra en koyu komşu): yazı ve çizgiler silinir, kutu renkleri kalır
  const suz=(a,r,enb)=>{const t=new Float32Array(n),u=new Float32Array(n);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=enb?-1:1e9;for(let i=Math.max(0,x-r);i<=Math.min(w-1,x+r);i++){const q=a[y*w+i];if(enb?q>v:q<v)v=q}t[y*w+x]=v}
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=enb?-1:1e9;for(let i=Math.max(0,y-r);i<=Math.min(h-1,y+r);i++){const q=t[i*w+x];if(enb?q>v:q<v)v=q}u[y*w+x]=v}
    return u};
  const Z=A.map(a=>suz(suz(a,4,true),4,false));
  const m=new Uint8Array(W*H);
  // ince tükenmez kalemin rengi taramada soluk çıkar: tek noktaya değil, çevresindeki (harf boyu) mürekkebin ortanca rengine bakılır
  const B=12,bw=Math.ceil(W/B),bh=Math.ceil(H/B),Q=16,hm=new Uint16Array(bw*bh*Q),hk=new Uint16Array(bw*bh*Q),kova=v=>{const i=Math.floor((v+.08)*50);return i<0?0:i>15?15:i};
  for(let y=0;y<H;y++){const o=(y/K|0)*w,by=(y/B|0)*bw;for(let x=0;x<W;x++){const q=o+(x/K|0),p=(y*W+x)*4,r=d[p],g=d[p+1],b=d[p+2],zr=Z[0][q],zg=Z[1][q],zb=Z[2][q],z=zr+zg+zb,L=r+g+b;
    if(L>z*.88-6)continue;let v=8;
    if(L<z*.8-9||Math.min(r/(zr+1),g/(zg+1),b/(zb+1))<.66){
      const tr=Math.min(1.1,(r+18)/(zr+18)),tg=Math.min(1.1,(g+18)/(zg+18)),tb=Math.min(1.1,(b+18)/(zb+18)),mx=Math.max(tr,tg,tb),mn=Math.min(tr,tg,tb);
      if(mx-mn<.2||mx<.42){v|=1;if(Math.max(zr,zg,zb)-Math.min(zr,zg,zb)<34){const k=(by+(x/B|0))*Q;hm[k+kova(tb-tr)]++;hk[k+kova(tr-Math.max(tg,tb*.98))]++}}
      else if(tb>=mx-.04&&tb-tr>.16)v|=2;else if(tr>=mx-.03&&tr-tg>.16)v|=3;else v|=4}
    m[y*W+x]=v}}
  // telefon fotoğrafında siyah baskı da hafif mavi/kırmızı çıkabilir: sayfadaki yazıların çoğunun rengi "siyah" sayılır
  const tepe=H2=>{const g=new Float64Array(Q);for(let i=0;i<H2.length;i++)g[i%Q]+=H2[i];let e=0,v=-1;for(let c=0;c<Q;c++){const u=g[c]+.6*((g[c-1]||0)+(g[c+1]||0));if(u>v){v=u;e=c}}const a=g[e-1]||0,b=g[e],d=g[e+1]||0;return (e+.5+(d-a)/Math.max(1,2*(a+b+d)))/50-.08};
  const tm=Math.max(-.02,Math.min(.07,tepe(hm))),tk=Math.max(-.02,Math.min(.06,tepe(hk)));
  const renk=new Uint8Array(bw*bh),t=new Uint32Array(Q),med=(H,bx,by)=>{t.fill(0);let n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=bx+i,Yy=by+j;if(X<0||Yy<0||X>=bw||Yy>=bh)continue;const k=(Yy*bw+X)*Q;for(let c=0;c<Q;c++){t[c]+=H[k+c];n+=H[k+c]}}if(n<12)return 0;let c=0,s=0;while(c<Q&&s+t[c]<n/2){s+=t[c];c++}return (c+(n/2-s)/Math.max(1,t[c]))/50-.08};
  for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){let n=0;const k=(y*bw+x)*Q;for(let c=0;c<Q;c++)n+=hm[k+c];if(!n)continue;const a=med(hm,x,y);renk[y*bw+x]=a>tm+.047?2:med(hk,x,y)>tk+.055?3:0}
  for(let y=0;y<H;y++){const by=(y/B|0)*bw;for(let x=0;x<W;x++){const v=m[y*W+x];if((v&7)===1){const c=renk[by+(x/B|0)];if(c)m[y*W+x]=8|c}}}
  R.m=m;R.z={K,w,h,Z};return R}

/* çizgiler: yatay ya da dikey uzun koyu şeritler. Hafif eğri, kıvrık kağıtta da izlenir: çizgi, x boyunca y değeri olan bir eğridir.
   Dönen: [{a0,a1 (uzandığı aralık), y(a) (konum), kal (kalınlık)}]; dikeyde a = y, y(a) = x */
function cizgiBul(R,dikey){
  const {W,H,m}=R,U=dikey?H:W,V=dikey?W:H,enK=Math.round((dikey?W:W)*(dikey?.018:.017)),BIN=16,KAL=Math.max(8,Math.round(W*.006));
  const al=dikey?(u,v)=>m[u*W+v]:(u,v)=>m[v*W+u];
  // koşular (en çok 2 noktalık kopukluk)
  const kos=[],bas=new Int32Array(V+1);
  for(let v=0;v<V;v++){bas[v]=kos.length;let s=-1,e=-1;for(let u=0;u<=U;u++){const k=u<U&&al(u,v);if(k){if(s<0)s=u;e=u}else if(s>=0&&(u-e>2||u===U)){if(e-s+1>=enK)kos.push({v,s,e,g:-1});s=-1}}}
  bas[V]=kos.length;
  // alt alta değen koşular aynı çizgi
  const par=kos.map((_,i)=>i),bul=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};
  for(let v=1;v<V;v++)for(const dv of [1,2]){if(v-dv<0)continue;let j=bas[v-dv];const js=bas[v-dv+1];for(let i=bas[v];i<bas[v+1];i++){const a=kos[i];while(j<js&&kos[j].e<a.s-1)j++;for(let k=j;k<js&&kos[k].s<=a.e+1;k++)par[bul(i)]=bul(k)}}
  const G=new Map();kos.forEach((k,i)=>{const g=bul(i);let o=G.get(g);if(!o)G.set(g,o=[]);o.push(k)});
  const out=[];
  for(const g of G.values()){
    let u0=1e9,u1=-1;for(const k of g){if(k.s<u0)u0=k.s;if(k.e>u1)u1=k.e}
    const nb=Math.floor(u1/BIN)-Math.floor(u0/BIN)+1,b0=Math.floor(u0/BIN),say=new Float32Array(nb),top=new Float32Array(nb),mn=new Float32Array(nb).fill(1e9),mx=new Float32Array(nb).fill(-1);
    for(const k of g)for(let b=Math.floor(k.s/BIN);b<=Math.floor(k.e/BIN);b++){const a=Math.max(k.s,b*BIN),z=Math.min(k.e,b*BIN+BIN-1),n=z-a+1,i=b-b0;say[i]+=n;top[i]+=n*k.v;if(k.v<mn[i])mn[i]=k.v;if(k.v>mx[i])mx[i]=k.v}
    // ince olan parçalar (dolu koyu alan, fotoğraf değil)
    let bs=-1;const kap=i=>{if(bs<0)return;const s=bs;bs=-1;const a0=Math.max(u0,(b0+s)*BIN),a1=Math.min(u1,(b0+i)*BIN-1);if(a1-a0+1<enK*1.2)return;
      const y=[];let kl=0;for(let k=s;k<i;k++){y.push(top[k]/say[k]);kl+=say[k]/BIN}out.push({a0,a1,b0:b0+s,y,kal:kl/(i-s)})};
    for(let i=0;i<=nb;i++){const ince=i<nb&&say[i]>0&&mx[i]-mn[i]+1<=KAL*2&&say[i]/BIN<=KAL;if(ince){if(bs<0)bs=i}else kap(i)}
  }
  return birlestir(out,W,enK);
}
const yer=(l,a)=>{const n=l.y.length;let t=a/16-.5-l.b0;if(t<=0)return l.y[0]+(n>3&&t<-1?(l.y[0]-l.y[Math.min(n-1,8)])/Math.min(n-1,8)*Math.min(-t,6):0);if(t>=n-1){const k=Math.min(n-1,8);return l.y[n-1]+(n>3&&t>n?(l.y[n-1]-l.y[n-1-k])/k*Math.min(t-n+1,6):0)}const i=t|0,f=t-i;return l.y[i]*(1-f)+l.y[i+1]*f};
/* aynı hizada kopuk parçaları birleştir */
function birlestir(L,W,enK){
  L.sort((a,b)=>a.a0-b.a0);let degisti=true;
  while(degisti){degisti=false;
    for(let i=0;i<L.length&&!degisti;i++)for(let j=0;j<L.length;j++){if(i===j)continue;const p=L[i],q=L[j];if(q.a0<p.a0)continue;
      const ara=q.a0-p.a1;if(ara>W*.035)continue;
      if(ara>=-24){ // uç uca
        const o=(p.a1+q.a0)/2;if(Math.abs(yer(p,o)-yer(q,o))>Math.max(4,Math.min(9,2+Math.abs(ara)*.06)))continue;
        const son=q.b0+q.y.length,y=p.y.slice();for(let b=p.b0+p.y.length;b<q.b0;b++)y.push(yer(p,b*16+8)*(1-(b*16+8-p.a1)/Math.max(1,ara))+yer(q,b*16+8)*((b*16+8-p.a1)/Math.max(1,ara)));
        for(let b=Math.max(q.b0,p.b0+p.y.length);b<son;b++)y.push(q.y[b-q.b0]);
        const u1=p.a1-p.a0,u2=q.a1-q.a0;L[i]={a0:p.a0,a1:Math.max(p.a1,q.a1),b0:p.b0,y,kal:(p.kal*u1+q.kal*u2)/(u1+u2)};L.splice(j,1);degisti=true;break}
      else{ // üst üste (çizginin iki kenarı ayrı bulunmuş)
        const a=q.a0,z=Math.min(p.a1,q.a1);if(Math.abs(yer(p,a)-yer(q,a))<=5&&Math.abs(yer(p,z)-yer(q,z))<=5){if(q.a1<=p.a1){L.splice(j,1)}else{const y=p.y.slice();for(let b=p.b0+p.y.length;b<q.b0+q.y.length;b++)y.push(q.y[b-q.b0]);L[i]={...p,a1:q.a1,y};L.splice(j,1)}degisti=true;break}}
    }}
  return L.filter(l=>l.a1-l.a0>=enK*1.6);
}
/* yazının içindeki kısa "çizgiler" (harf dizileri, büyük harflerin gövdesi) elenir: tablo çizgisi ya uzundur ya da iki ucu bir
   başka çizgiye değer. Sonra birbirine değen çizgiler aynı tablodur. */
function tabloCizgi(Y,D,W,H){
  const P=Math.max(16,W*.011),dYat=(l,x,y)=>x>=l.a0-P&&x<=l.a1+P&&Math.abs(yer(l,x)-y)<=P,dDik=(l,x,y)=>y>=l.a0-P&&y<=l.a1+P&&Math.abs(yer(l,y)-x)<=P;
  let y=Y.slice(),d=D.slice();
  for(let t=0;t<4;t++){const ny=y.length,nd=d.length;
    d=d.filter(l=>{const u=y.some(k=>k.a1-k.a0>(l.a1-l.a0)*.25&&dYat(k,yer(l,l.a0),l.a0)),v=y.some(k=>k.a1-k.a0>(l.a1-l.a0)*.25&&dYat(k,yer(l,l.a1),l.a1)),n=y.filter(k=>{const o=Math.max(l.a0,Math.min(l.a1,yer(k,yer(l,(l.a0+l.a1)/2))));return dYat(k,yer(l,o),o)}).length;
      return (u&&v)||(l.a1-l.a0>H*.12&&n>=2)||(l.a1-l.a0>H*.3)});
    y=y.filter(l=>{const u=d.some(k=>dDik(k,l.a0,yer(l,l.a0))),v=d.some(k=>dDik(k,l.a1,yer(l,l.a1))),n=d.filter(k=>{const o=yer(k,yer(l,(l.a0+l.a1)/2));return o>=l.a0-P&&o<=l.a1+P&&dDik(k,o,yer(l,o))}).length;
      return (u&&v)||((u||v)&&l.a1-l.a0>W*.06)||(n>=2&&l.a1-l.a0>W*.06)||l.a1-l.a0>W*.3});
    if(y.length===ny&&d.length===nd)break}
  y.forEach((l,i)=>{l.no=i});d.forEach((l,i)=>{l.no=i});
  return {y,d,P};
}
/* dikey çizgiyi geçen yazı kutuları çizgiden bölünür: yan yana iki kutunun sayısı ("10,75 11,25") tek yazı okunmasın */
function bol(B,D,R){
  const out=[],or2=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  B.forEach((b,i)=>{const q=b.q,sl=or2(q[0],q[3],.5),sg=or2(q[1],q[2],.5),h=Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1]),w=Math.hypot(sg[0]-sl[0],sg[1]-sl[1]);
    if(h>w*1.6)return;   // dik yazı ("code" gibi)
    const k=[];for(const l of D){const y=(sl[1]+sg[1])/2;if(y<l.a0-4||y>l.a1+4)continue;const x=yer(l,y);if(x<sl[0]+h*.4||x>sg[0]-h*.4)continue;const t=(x-sl[0])/(sg[0]-sl[0]),p=(l.kal/2+2.5)/w;k.push([t-p,t+p])}
    k.sort((a,b)=>a[0]-b[0]);let t0=0;const ek=(a,z)=>{if((z-a)*w<h*.25)return;const u=[or2(q[0],q[1],a),or2(q[0],q[1],z),or2(q[3],q[2],z),or2(q[3],q[2],a)];out.push(kutu(u,i,k.length>0,R))};
    for(const [a,z] of k){ek(t0,a);t0=z}ek(t0,1)});
  return out.filter(t=>t.mur>=14);
}
/* kutunun ölçüleri ve mürekkebi: siyah, mavi, kırmızı, başka renk nokta sayısı */
function kutu(q,kay,par,R){
  const x0=Math.min(q[0][0],q[3][0]),x1=Math.max(q[1][0],q[2][0]),y0=Math.min(q[0][1],q[1][1]),y1=Math.max(q[2][1],q[3][1]);
  const o={q,kay,par,x0,x1,y0,y1,cx:(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cy:(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4,h:Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1]),w:Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])};
  const n=[0,0,0,0,0,0,0,0],{W,H,m}=R,eg=(q[1][1]-q[0][1])/Math.max(1,q[1][0]-q[0][0]);
  for(let x=Math.max(0,Math.ceil(x0));x<=Math.min(W-1,x1);x++){const u=q[0][1]+(x-q[0][0])*eg,v=q[3][1]+(x-q[3][0])*eg;for(let y=Math.max(0,Math.ceil(u+o.h*.08));y<=Math.min(H-1,v-o.h*.08);y++)n[m[y*W+x]&7]++}
  o.mur=n[1]+n[2]+n[3]+n[4];o.siyah=n[1]/Math.max(1,o.mur);o.mavi=n[2]/Math.max(1,o.mur);o.kirmizi=n[3]/Math.max(1,o.mur);return o;
}
/* ---------- sayı, beden ---------- */
const trBuy=s=>String(s||"").toLocaleUpperCase("tr-TR").replace(/[İIı]/g,"I");
const harfSay=s=>(String(s||"").match(/\p{L}/gu)||[]).length;
/* yazı tek bir ölçü sayısı mı: "24,4", "18.75", "-0,5", "9½" */
const CIFT=/^\d{1,3}(?:[.,]\d{1,2})?\/\d{1,3}(?:[.,]\d{1,2})?$/;   // "32/50": rahat/esnek gibi iki ölçü, olduğu gibi yazılır
function sayi(t){const k=String(t||"").trim().match(/^(\d{1,3}\s+)?([1357])\/([248])"?$/);if(k&&+k[2]<+k[3])return {v:(k[1]?+k[1]:0)+k[2]/k[3],is:"",on:3};   // "18 1/2", "3/4"
  let s=String(t||"").replace(/\s*(?:cm|CM|Cm)\.?$/,"").replace(/\s+/g,"").replace(/^[oOQ](?=[.,]\d)/,"0").replace(/(\d)[oO]$/,"$10").replace(/^[lI|](?=\d|[.,]\d)/,"1").replace(/([.,])[oO]$/,"$10");
  if(/^[lI|]$/.test(s))s="1";const m=s.match(/^([+\-–—±]?)(\d{1,3})(?:[.,](\d{1,2}))?(½)?$/);if(!m)return null;
  return {v:parseFloat(m[2]+(m[3]?"."+m[3]:""))+(m[4]?.5:0),is:m[1]?(m[1]==="+"?"+":m[1]==="±"?"±":"-"):"",on:m[3]?m[3].length:0}}
const BH=["6XS","5XS","4XS","3XS","XXS","XS","S","M","L","XL","XXL","3XL","4XL","5XL","6XL","7XL","8XL"];
/* yazı bir beden adı mı: XS…8XL, S/M, 36, 36/38, "SPEC SIZE 10", "Gr. 38". kes: yalnız harfli bedenler ya da "size" diyenler */
function beden(t,kes){
  let s=trBuy(t).replace(/Ö/g,"O").replace(/ß/g,"SS").replace(/[^A-Z0-9\/\-+ ]/g," ").replace(/\s+/g," ").trim(),on="";if(!s||s.length>24)return null;
  const m=s.match(/^(.*?)\b(?:SIZES?|SIZ|GROSSE|GROESSE|GR|TAILLE|BEDEN|SZ|EUR|EU|UK|US|DE|IT|FR|NR)\b ?(.+)$/);if(m){on=(m[1]+" ").trim()||"SIZE";s=m[2].trim()}
  s=s.replace(/ /g,"").replace(/^(\d)X$/,"$1XL").replace(/^X(\d)L$/,"$1XL").replace(/^X(\d)S$/,"$1XS").replace(/^(X{2,})([LS])$/,(a,x,y)=>x.length===2?a:x.length+"X"+y).replace(/^2X([LS])$/,"XX$1");
  if(BH.includes(s))return {l:s,sira:BH.indexOf(s),tur:"h",on};
  const c=s.match(/^(X{0,2}[SML]|\dX[LS]|X[LS])[\/\-](X{0,2}[SML]|\dX[LS]|X[LS])$/);if(c&&BH.includes(c[1])&&BH.includes(c[2]))return {l:s.replace("-","/"),sira:BH.indexOf(c[1]),tur:"h",on};
  if(/^(OS|ONESIZE|UNI|ONE)$/.test(s))return {l:"ONE SIZE",sira:0,tur:"h",on};
  if(kes&&!on)return null;
  const n=s.match(/^(\d{1,3})(?:[\/\-](\d{1,3}))?$/);if(n&&+n[1]>=2&&+n[1]<=176&&(!n[2]||+n[2]>+n[1]))return {l:s.replace("-","/"),sira:+n[1],tur:"n",on};
  return null;
}
/* sütun sırası ile beden numarası: 10 12 14 16 18 ? 22 4 -> başlangıç 10, adım 2 (birkaçı okunamamış ya da yanlış okunmuş olabilir) */
function diziUydur(L){ // L: [[sütun sırası, sayı]]
  let en=null;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const d=(L[j][1]-L[i][1])/(L[j][0]-L[i][0]);if(![1,2,3,4,5,6].includes(d))continue;const b=L[i][1]-d*L[i][0],n=L.filter(o=>o[1]===b+d*o[0]).length;if(!en||n>en.n||(n===en.n&&d===2))en={b,d,n}}
  return en&&en.b>=0&&en.n>=Math.max(2,Math.ceil(L.length*.6))?en:null}
/* art arda gelen beden numaraları mı: 34 36 38…, 8 10 12…, 128 134 140 */
function sayiDizisi(v){if(v.length<2)return false;const f=v.slice(1).map((x,i)=>x-v[i]);return v.every(x=>Number.isInteger(x)&&x>=2&&x<=176)&&f.every(x=>x>0&&x<=12)&&Math.max(...f)<=Math.min(...f)*2&&(f[0]%2===0||f[0]===1||f[0]===6)}

/* ---------- tablonun çözümü ----------
   S: {R, Y, D, T}; F: sözlük işlevleri (en(yazı) -> 0-1 ölçü adı puanı, tr(yazı) -> 0-1 Türkçe ölçü adı puanı) */
function coz(S,F){
  const {R,Y,D,T}=S,{W,H}=R;
  for(const t of T)t.sy=sayi(t.t);
  // 1) düz koordinat: eğri, kıvrık kağıtta bir satırın sayıları aynı Y'ye, bir sütununkiler aynı X'e gelsin (çizgiler boyunca kaydırılır)
  const N0=T.filter(t=>t.sy&&t.c>.6);if(N0.length<2)return {hata:"sayı yok"};
  const xr=orta(N0.map(t=>t.cx)),yr=orta(N0.map(t=>t.cy));
  const kay=(L,a,b,ar)=>{ // çizgi boyunca a'dan ar'ye gidince b ne kadar kayar
    let u=null,v=null;for(const l of L){if(a<l.a0-20||a>l.a1+20||l.a1-l.a0<W*.12)continue;const k=yer(l,a)-b;if(k<=0&&(!u||k>u.k))u={l,k};if(k>0&&(!v||k<v.k))v={l,k}}
    const f=l=>{const x=Math.max(l.a0,Math.min(l.a1,ar)),n=l.y.length;return yer(l,x)-yer(l,a)+(n>1?(l.y[n-1]-l.y[0])/((n-1)*16)*(ar-x):0)};
    if(u&&v){const p=-u.k+1,q=v.k+1;return (f(u.l)*q+f(v.l)*p)/(p+q)}if(u||v)return f((u||v).l);return null};
  const egim=L=>{const u=L.filter(l=>l.a1-l.a0>W*.12&&l.y.length>1);return u.length?orta(u.map(l=>(l.y[l.y.length-1]-l.y[0])/((l.y.length-1)*16))):0};
  const eY=egim(Y),eD=egim(D);
  const dY=(x,y)=>{const k=kay(Y,x,y,xr);return y+(k==null?eY*(xr-x):k)},dX=(x,y)=>{const k=kay(D,y,x,yr);return x+(k==null?eD*(yr-y):k)};
  for(const t of T){t.Y=dY(t.cx,t.cy);const k=dX(t.cx,t.cy)-t.cx;t.X=t.cx+k;t.X0=t.x0+k;t.X1=t.x1+k;
    // yazının içinde durduğu kutu: üst/alt, sol/sağ çizgi (düz koordinatta)
    t.ust=-1e9;t.alt=1e9;t.sol=-1e9;t.sag=1e9;
    for(const l of Y){if(t.cx<l.a0-12||t.cx>l.a1+12)continue;const y=yer(l,t.cx)-t.cy+t.Y;if(y<=t.Y){if(y>t.ust)t.ust=y}else if(y<t.alt)t.alt=y}
    for(const l of D){if(t.cy<l.a0-12||t.cy>l.a1+12)continue;const x=yer(l,t.cy)-t.cx+t.X;if(x<=t.X){if(x>t.sol)t.sol=x}else if(x<t.sag)t.sag=x}}
  const mh=orta(N0.map(t=>t.h));
  // 2) sayı sütunları: aynı dikey çizgiler arasındaki sayılar; çizgi yoksa alt alta aynı hizada duranlar
  const N=N0.filter(t=>t.h<mh*2&&t.h>mh*.45&&t.w<mh*3.4);
  const serb=t=>t.sol>-1e8&&t.sag<1e8&&t.sag-t.sol<W*.3&&t.sag-t.sol>mh*.8;
  const kumele=L=>{const K=[];
    for(const t of L.filter(serb)){let k=K.find(k=>Math.abs(k.s-t.sol)<Math.max(14,(k.g-k.s)*.18)&&Math.abs(k.g-t.sag)<Math.max(14,(k.g-k.s)*.18));if(!k)K.push(k={s:t.sol,g:t.sag,n:[]});k.n.push(t);k.s=orta(k.n.map(q=>q.sol));k.g=orta(k.n.map(q=>q.sag))}
    // iki yanı çizgisiz sayılar ve kaçan çizgi: hizası bir sütununkiyle örtüşen ona katılır
    for(const t of L.filter(t=>!serb(t)).sort((a,b)=>a.w-b.w)){let en=null,eo=0;for(const k of K){const x0=orta(k.n.map(q=>q.X0)),x1=orta(k.n.map(q=>q.X1)),o=(Math.min(x1,t.X1)-Math.max(x0,t.X0))/Math.min(x1-x0,t.w);if(o>eo){eo=o;en=k}}
      if(en&&eo>.35)en.n.push(t);else K.push({s:t.X0,g:t.X1,n:[t],b:1})}
    // aynı hizada iki küme (tablonun bir yerinde çizgi yok) tek sütundur
    for(let i=0;i<K.length;i++)for(let j=0;j<K.length;j++){if(i===j)continue;const p=K[i],q=K[j],f=k=>[orta(k.n.map(t=>t.X0)),orta(k.n.map(t=>t.X1)),orta(k.n.map(t=>t.X))],[a0,a1,ax]=f(p),[b0,b1,bx]=f(q);
      const o=(Math.min(a1,b1)-Math.max(a0,b0))/Math.min(a1-a0,b1-b0),yan=p.n.some(t=>q.n.some(u=>Math.abs(t.Y-u.Y)<mh*.5&&Math.abs(t.X-u.X)>mh*.8));if(o>.45&&Math.abs(ax-bx)<mh*1.1&&!yan){p.n.push(...q.n);K.splice(j,1);if(j<i)i--;j=-1}}
    return K};
  // 3) satırlar: aynı Y'deki sayılar
  const satirla=L=>{const s=L.slice().sort((a,b)=>a.Y-b.Y),o=[];for(const t of s){const g=o[o.length-1];if(g&&t.Y-g.Y<Math.max(mh*.55,8)){g.n.push(t);g.Y=ort(g.n.map(k=>k.Y))}else o.push({Y:t.Y,n:[t]})}return o};
  // adı olan satırlar: solunda (yoksa sağında) aynı hizada en az üç harfli yazı
  let sat=satirla(N);const yazi=T.filter(t=>!t.sy&&harfSay(t.t)>=3);
  const bant=(t,Y0)=>t.ust>-1e8&&t.alt<1e8&&t.alt-t.ust<mh*7&&Y0>t.ust-2&&Y0<t.alt+2;
  for(const s of sat){const x0=Math.min(...s.n.map(t=>t.X0));s.ad=yazi.filter(t=>t.X<x0&&(Math.abs(t.Y-s.Y)<mh*.7||bant(t,s.Y)));s.p=Math.max(0,...s.ad.map(t=>F.en(t.t)));
    const xz=Math.max(...s.n.map(t=>t.X1));s.adS=yazi.filter(t=>t.X>xz&&(Math.abs(t.Y-s.Y)<mh*.7||bant(t,s.Y)));s.pS=Math.max(0,...s.adS.map(t=>F.en(t.t)))}
  // ölçü adları sayıların sağında olabilir
  const top=k=>sat.reduce((a,s)=>a+(s[k]>=.5?s[k]:0),0),sag=top("pS")>=3&&top("pS")>top("p")*2;if(sag)for(const s of sat){s.ad=s.adS;s.p=s.pS}
  // tablo: puanlı satırları olan sayı sütunları
  for(const s of sat)for(const t of s.n)t.s=s;
  const kol=kumele(N);
  if(!kol.length)return {hata:"sayı sütunu yok"};
  // 4) asıl tablo: ölçü adı olan satırlarda en çok geçen sütun ve onunla aynı satırlarda duran öbür sütunlar
  for(const k of kol){k.p=0;const g=new Set();for(const t of k.n)if(!g.has(t.s)){g.add(t.s);k.p+=t.s.ad.length?.15+t.s.p:0}k.sats=g}
  kol.sort((a,b)=>b.p-a.p);const ana=kol[0];if(ana.p<.9){const d=devrikCoz(T,F,kol,sat,mh);if(d)return d}if(ana.p<.3)return {hata:"ölçü adı olan satır yok"};
  let satir=[...ana.sats].filter(s=>s.ad.length).sort((a,b)=>a.Y-b.Y);
  const adim0=orta(satir.slice(1).map((s,i)=>s.Y-satir[i].Y).filter(d=>d>mh*.8))||mh*2;
  // iki satırın sayı kutuları aynı ızgarada mı (sayfada iki tablo alt alta, sütunları başka yerde olabilir)
  const izgara=s=>s.n.filter(serb).map(t=>[t.sol,t.sag]),ayri=(a,b)=>{const p=izgara(a),q=izgara(b),n=Math.min(p.length,q.length);if(n<2)return false;const [u,v]=p.length<q.length?[p,q]:[q,p];
    return u.filter(([x,y])=>v.some(([k,l])=>Math.abs(x-k)<mh*.45&&Math.abs(y-l)<mh*.45)).length<n*.5};
  // tablo parçaları: arada uzun boşluk varsa ayrı (başlıktaki tarih, alttaki notlar tabloya girmesin); en güçlü parça alınır
  const parcala=L=>{const o=[[]];L.forEach((s,i)=>{if(i&&(s.Y-L[i-1].Y>Math.max(adim0*5.5,mh*9)||ayri(L[i-1],s)))o.push([]);o[o.length-1].push(s)});return o};
  const guc=L=>L.reduce((a,s)=>a+.15+s.p,0);
  let bas=parcala(satir).sort((a,b)=>guc(b)-guc(a))[0],y0=bas[0].Y,y1=bas[bas.length-1].Y,sutun=[ana];
  for(let tur=0;tur<3;tur++){
    const ic=s=>s.Y>=y0-mh*.5&&s.Y<=y1+mh*.5;
    sutun=kol.filter(k=>{const n=[...k.sats].filter(ic);return k===ana||(n.length>=2&&n.length>=[...ana.sats].filter(ic).length*.22&&n.filter(s=>s.ad.length).length>=2)});
    // aynı sütunlarda, tabloya bitişik öbür satırlar
    const aday=sat.filter(s=>s.n.some(t=>sutun.some(k=>k.n.includes(t))));const i0=aday.findIndex(s=>s.Y>=y0-1);let a=i0,z=aday.length-1;
    while(a>0&&aday[a].Y-aday[a-1].Y<=Math.max(adim0*5.5,mh*9)&&(aday[a-1].ad.length||a===i0)&&!ayri(aday[a],aday[a-1]))a--;
    z=i0;while(z<aday.length-1&&aday[z+1].Y-aday[z].Y<=Math.max(adim0*5.5,mh*9)&&!ayri(aday[z],aday[z+1]))z++;
    while(z>i0&&!aday[z].ad.length)z--;
    const n0=aday[a].Y,n1=aday[z].Y;if(n0===y0&&n1===y1)break;y0=n0;y1=n1}
  satir=sat.filter(s=>s.Y>=y0-1&&s.Y<=y1+1&&s.n.some(t=>sutun.some(k=>k.n.includes(t))));
  for(const k of sutun){const n=k.n.filter(t=>satir.includes(t.s));k.X=orta(n.map(t=>t.X));k.X0=orta(n.map(t=>t.X0));k.X1=orta(n.map(t=>t.X1));
    const c=n.filter(t=>t.sol>-1e8&&t.sag<1e8&&t.sag-t.sol<W*.3);k.sol=c.length>=n.length*.5?orta(c.map(t=>t.sol)):null;k.sag=c.length>=n.length*.5?orta(c.map(t=>t.sag)):null}
  sutun.sort((a,b)=>a.X-b.X);
  // çizgisi olmayan sütunun sınırı: komşularının ortası
  sutun.forEach((k,i)=>{const p=sutun[i-1],q=sutun[i+1];k.a=k.sol!=null?k.sol:p?Math.max((p.X+k.X)/2,k.X0-mh*2.5):k.X0-mh*1.5;k.z=k.sag!=null?k.sag:q?Math.min((q.X+k.X)/2,k.X1+mh*2.5):k.X1+mh*2.5});
  const ad0=orta(satir.slice(1).map((s,i)=>s.Y-satir[i].Y))||mh*2;
  for(let i=1;i<satir.length;i++){const p=satir[i-1],q=satir[i],f=s=>{const u=s.n.filter(t=>t.ust>-1e8&&t.alt<1e8);return u.length?[orta(u.map(t=>t.ust)),orta(u.map(t=>t.alt))]:null},a=f(p),b=f(q);
    if(a&&b&&Math.abs(a[0]-b[0])<8&&Math.abs(a[1]-b[1])<8&&a[1]-a[0]<Math.max(mh*2.1,ad0*1.5)){const pr=s=>s.n.reduce((t,k)=>t+k.siyah,0)/s.n.length;if(pr(p)>pr(q))q.Y=p.Y;q.n.push(...p.n);for(const t of p.n)t.s=q;q.ad=q.ad.concat(p.ad.filter(t=>!q.ad.includes(t)));q.p=Math.max(q.p,p.p);satir.splice(--i,1)}}
  const G={mh,sat:satir,sutun,sag,xr,yr,dX,dY,adim:orta(satir.slice(1).map((s,i)=>s.Y-satir[i].Y))||mh*2,X0:0};
  baslik(S,F,G);bantlar(G);
  return G;
}
/* yan duran tablo: ölçü adları üstte, sütun başlarında; bedenler (S, M, L ya da 36, 38) solda, satır başında */
function devrikCoz(T,F,kol,sat,mh){
  const O=[];for(const k of kol){const n=k.n.slice().sort((a,b)=>a.Y-b.Y);if(n.length<2)continue;const x0=k.b?orta(n.map(t=>t.X0))-mh*1.5:k.s,x1=k.b?orta(n.map(t=>t.X1))+mh*1.5:k.g;
    const ust=T.filter(t=>!t.sy&&t.X>x0&&t.X<x1&&t.X1-t.X0<(x1-x0)*1.25&&t.Y<n[0].Y-mh*.6&&t.Y>n[0].Y-mh*14&&t.t.trim()).sort((a,b)=>a.Y-b.Y||a.X-b.X),en=ust.map(t=>t.t).join(" ").replace(/-\s+(?=\p{Ll})/gu,"").trim();if(harfSay(en)<3)continue;O.push({en,p:F.en(en),k,n,x0,x1,ust})}
  const iyi=O.filter(o=>o.p>=.5);if(iyi.length<3||iyi.length<O.length*.5)return null;
  const X0=Math.min(...O.map(o=>o.x0)),B=[];for(const s of sat){if(O.filter(o=>o.n.some(t=>t.s===s)).length<O.length*.5)continue;
    const b=T.filter(t=>t.X<X0&&Math.abs(t.Y-s.Y)<mh*.7).map(t=>beden(t.t)).find(x=>x);B.push({s,bed:b||null})}
  if(!B.length||(B.length>1&&B.filter(b=>b.bed).length<B.length*.6))return null;O.sort((a,b)=>a.k.s-b.k.s);
  return {devrik:1,mh,olcu:O,satB:B}}
/* düz koordinattaki noktanın sayfadaki yeri */
function geri(G,X,Y){let x=X,y=Y;for(let i=0;i<4;i++){x+=X-G.dX(x,y);y+=Y-G.dY(x,y)}return [x,y]}
/* ---------- ölçü kutuları ----------
   Her satır × sütun kutusunda ne var: tek, temiz bir sayıysa o alınır. Üstüne el yazısı, tik, düzeltme gelmişse ya da hiç
   okunmamışsa kutu ayrıca, renkli kalem izleri silinerek yeniden okunur; hangi okunuşun doğru olduğuna sütunun hizasına ve
   yandaki bedenlere bakılarak karar verilir. */
/* her satırın üst ve alt sınırı: çizgiler, yoksa komşu satırlarla arasının ortası */
function bantlar(G){const {mh}=G;
  for(const s of G.sat){if(s.bos)continue;const u=s.n.filter(t=>t.ust>-1e8&&t.alt<1e8&&t.alt-t.ust<mh*7&&t.alt-t.ust>mh*.55);s.ust=u.length?orta(u.map(t=>t.ust)):null;s.alt=u.length?orta(u.map(t=>t.alt)):null}
  G.sat.forEach((s,i)=>{const p=G.sat[i-1],q=G.sat[i+1];s.a=s.ust!=null?s.ust:p?Math.max((p.Y+s.Y)/2,s.Y-mh*.9):s.Y-mh*.7;s.z=s.alt!=null?s.alt:q?Math.min((q.Y+s.Y)/2,s.Y+mh*.9):s.Y+mh*.7});
  // arasındaki çizgi silik olan iki satır (aynı kutuda iki ölçü): sınır tam ortaları
  for(let i=1;i<G.sat.length;i++){const p=G.sat[i-1],q=G.sat[i];if(q.Y-p.Y>mh*.5&&(p.z>q.Y-mh*.3||q.a<p.Y+mh*.3)){const m=(p.Y+q.Y)/2;p.z=Math.min(p.z,m);q.a=Math.max(q.a,m)}}}
function kutuAra(S,G,sutunlar){
  const {R,T}=S,{mh}=G,out=[];
  for(const s of G.sat)s.kutu=new Map();
  for(const k of sutunlar){
    // sütundaki temiz sayıların hizası ve rengi
    const tm=k.n.filter(t=>G.sat.includes(t.s)&&t.sy&&t.c>.9),sg=tm.filter(t=>t.siyah>.8);
    k.xo=orta((sg.length>2?sg:tm).map(t=>t.X))||k.X;k.xr=orta((sg.length>2?sg:tm).map(t=>t.X1))||k.X1;k.xl=orta((sg.length>2?sg:tm).map(t=>t.X0))||k.X0;
    for(const s of G.sat){
      const ic=T.filter(t=>t.X1>k.a+2&&t.X0<k.z-2&&t.X>k.a-mh*.3&&t.X<k.z+mh*.3&&t.Y>s.a-2&&t.Y<s.z+2&&!(s.ad||[]).includes(t));
      const sy=ic.filter(t=>t.sy&&t.X>k.a&&t.X<k.z).sort((a,b)=>b.c-a.c),h={s,k,ic,v:null,alt:[],guv:0};
      const t=sy[0],renkli=ic.some(q=>q.mavi+q.kirmizi>.12&&q.mur*(q.mavi+q.kirmizi)>60);
      if(ic.length===1&&t&&t.c>=.9&&!t.sy.is&&!t.par&&(t.mavi+(t.siyah>.4?t.kirmizi:0))<.1&&(t.sy.v<100||t.sy.on===1&&t.sy.v<200)){h.v=t.sy.v;h.on=t.sy.on;h.guv=t.c;h.t=t}
      else if(ic.length===1&&CIFT.test(ic[0].t.replace(/\s+/g,""))&&ic[0].c>.85){const [a,b]=ic[0].t.replace(/\s+/g,"").split("/").map(x=>parseFloat(x.replace(",",".")));if(a>1&&b>1){h.v=ic[0].t.replace(/\s+/g,"").replace(/\./g,",");h.guv=ic[0].c;h.cift=1}}
      // ölçü yerine yazı ("pls adjust", "tbd"): sayı diye zorlanmaz
      else if(ic.some(q=>!q.sy&&harfSay(q.t)>=3&&q.c>.85&&harfSay(q.t)>=q.t.replace(/\s/g,"").length*.7)&&!sy.length)h.yazi=ic.map(q=>q.t).join(" ");
      h.renkli=renkli;s.kutu.set(k,h);out.push(h)}}
  return out;
}
/* kutunun şeritleri: hepsi / yalnız siyah / mavisiz… Renkli izler yerine zemin rengi konur. Dönen: [{q, d (kesit), W,H, tur}] */
function kutuSerit(S,G,h){
  const {R}=S,{mh}=G,{s,k}=h,m=R.m,{K,w:zw,Z}=R.z;
  const dar=s.z-s.a<mh*3.2,ya=Math.max(s.a+3,dar?-1e9:s.Y-mh*1.1),yz=Math.min(s.z-3,dar?1e9:s.Y+mh*1.1),xa=k.a+4,xz=k.z-4;if(yz-ya<mh*.4||xz-xa<8)return [];
  const ko=[geri(G,xa,ya),geri(G,xz,ya),geri(G,xz,yz),geri(G,xa,yz)],x0=Math.max(0,Math.floor(Math.min(ko[0][0],ko[3][0]))-3),x1=Math.min(R.W-1,Math.ceil(Math.max(ko[1][0],ko[2][0]))+3),y0=Math.max(0,Math.floor(Math.min(ko[0][1],ko[1][1]))-3),y1=Math.min(R.H-1,Math.ceil(Math.max(ko[2][1],ko[3][1]))+3),w=x1-x0+1,hh=y1-y0+1;
  if(w<8||hh<8)return [];
  // kutunun içindeki mürekkep; kenardaki çizgi artığı (bütün boyu kaplayan koyu sütun/satır) sayılmaz
  const c=new Uint8Array(w*hh),n=[0,0,0,0,0],eg=(ko[1][1]-ko[0][1])/Math.max(1,ko[1][0]-ko[0][0]),ed=(ko[3][0]-ko[0][0])/Math.max(1,ko[3][1]-ko[0][1]);
  for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const X=x+x0,Yy=y+y0;if(X<ko[0][0]+(Yy-ko[0][1])*ed||X>ko[1][0]+(Yy-ko[1][1])*ed||Yy<ko[0][1]+(X-ko[0][0])*eg||Yy>ko[3][1]+(X-ko[3][0])*eg)continue;const v=m[Yy*R.W+X]&7;c[y*w+x]=v;n[v]++}
  for(let x=0;x<w;x++){let a=0;for(let y=0;y<hh;y++)if(c[y*w+x])a++;if(a>hh*.86&&(x<w*.16||x>w*.84))for(let y=0;y<hh;y++)c[y*w+x]=0}
  const es=Math.max(18,mh*mh*.02),top=n[1]+n[2]+n[3]+n[4];if(top<es)return [];
  const tur=[];if(n[1]>=es)tur.push([1]);if(n[3]>=es&&n[3]>n[1]*.12)tur.push([1,3,4]);if(n[2]>=es&&(n[2]>n[1]*.12))tur.push([1,2,3,4]);if(!tur.length)tur.push([1,2,3,4]);
  if(tur.length===1&&tur[0].length===1&&n[2]+n[3]+n[4]<es*.5)tur[0]=[1,2,3,4];
  const out=[];
  for(const tut of tur){
    // tutulan mürekkebin sınırı
    let a=w,z=-1,u=hh,v=-1;const kol=new Int32Array(w),str=new Int32Array(hh);for(let y=0;y<hh;y++)for(let x=0;x<w;x++)if(tut.includes(c[y*w+x])){kol[x]++;str[y]++}
    for(let x=0;x<w;x++)if(kol[x]>1){if(x<a)a=x;z=x}for(let y=0;y<hh;y++)if(str[y]>1){if(y<u)u=y;v=y}
    if(z-a<3||v-u<mh*.16)continue;
    // birkaç satır yazı varsa (üstte el yazısı, altta sayı) en dolu olanı; üst ve alt kenar yazıya göre
    {const o=[];let b=-1;const bs=Math.max(2,mh*.07);for(let y=u,ara=0;y<=v+1;y++){const d=y<=v&&str[y]>1;if(d){if(b<0)b=y;ara=0}else if(b>=0&&(++ara>bs||y>v)){o.push([b,y-ara]);b=-1}}
      if(o.length>1){const g=o.map(([p,q])=>{let t=0;for(let y=p;y<=q;y++)t+=str[y];return t}),e=g.indexOf(Math.max(...g));if(g[e]>=g.reduce((x,y)=>x+y,0)*.6||o[e][1]-o[e][0]>mh*.34)[u,v]=o[e]}}
    const uy=Math.max(0,u-mh*.17),vy=Math.min(hh-1,v+mh*.17);
    const d=new Uint8ClampedArray(w*hh*4),sil=new Uint8Array(w*hh);
    if(tut.length<4)for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const q=c[y*w+x];if(q&&!tut.includes(q))for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const X=x+i,Yy=y+j;if(X>=0&&Yy>=0&&X<w&&Yy<hh&&!tut.includes(c[Yy*w+X]))sil[Yy*w+X]=1}}
    for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4,p=((y+y0)*R.W+x+x0)*4,g=((y+y0)/K|0)*zw+((x+x0)/K|0);if(sil[y*w+x]){d[o]=Z[0][g];d[o+1]=Z[1][g];d[o+2]=Z[2][g]}else{d[o]=R.d[p];d[o+1]=R.d[p+1];d[o+2]=R.d[p+2]}d[o+3]=255}
    const p=mh*.16,A=Math.max(0,a-p),Zz=Math.min(w-1,z+p);
    const q=[[A,uy],[Zz,uy],[Zz,vy],[A,vy]];
    out.push({q,R:{W:w,H:hh,d},tut,x0,Xa:G.dX(A+x0,(ko[0][1]+ko[3][1])/2),Xz:G.dX(Zz+x0,(ko[0][1]+ko[3][1])/2),mur:tut.reduce((t,i)=>t+n[i],0)})}
  return out;
}
/* yalnız rakam ve ayraçlarla çöz (0/O, 1/l karışmaz): [{h, x, p}] */
function rakamCoz(o,H){const iz=rakamCoz.iz||(rakamCoz.iz=H.map((c,i)=>i===0?0:/[0-9]/.test(c)?c:/[.,]/.test(c)?",":/[+]/.test(c)?"+":/[-–—]/.test(c)?"-":c==="/"?"/":c==="½"?"½":/[oOQ]/.test(c)?"0":/[lI|]/.test(c)?"1":null));
  const C=H.length,out=[];let on=0;for(let t=0;t<o.T;t++){const p={};let b=o.P[t*C];for(let c=1;c<C;c++){const z=iz[c];if(z)p[z]=(p[z]||0)+o.P[t*C+c]}let m=0,v=b,tp=b;for(const z in p){tp+=p[z];if(p[z]>v){v=p[z];m=z}}
    if(m&&m!==on)out.push({h:m,x:(o.x0+(t+.5)*o.ad)/o.w,p:v});on=m}
  return out}
/* okunan rakam dizisinden çıkabilecek sayılar, bu sütuna uygunluk puanıyla: hizası sütununkine yakın, uzun, güvenli, yarıda
   kesilmemiş olan öne geçer. "61-1" -> 61 (1); "+0,5 6" -> 6 (0,5); "525" -> 52,5 (525) */
function adaylar(h,X,k,mh){
  const L=[],ek=(v,pu,o)=>{if(!(v>=0&&v<400))return;const e=L.find(a=>a.v===v);if(e){if(pu>e.pu)Object.assign(e,o,{pu})}else L.push({v,pu,...o})};
  for(let i=0;i<h.length;i++)for(let j=i+1;j<=Math.min(h.length,i+6);j++){const s=h.slice(i,j).map(a=>a.h).join("");const m=s.match(/^(\d{1,3})(?:,(\d{1,2}))?(½)?$/);if(!m)continue;
    const a=X(h[i].x),b=X(h[j-1].x),o=(a+b)/2,uz=Math.min(Math.abs(o-k.xo),Math.abs(b-(k.xr-mh*.3)),Math.abs(a-(k.xl+mh*.3)))/mh,p=ort(h.slice(i,j).map(a=>a.p));
    const kes=(i>0&&/[0-9,]/.test(h[i-1].h)&&a-X(h[i-1].x)<mh*.5?1:0)+(j<h.length&&/[0-9,]/.test(h[j].h)&&X(h[j].x)-b<mh*.5?1:0),tam=i===0&&j===h.length;
    const on=m[2]?(m[2].length===2&&!/[05]$/.test(m[2])?m[2][0]:m[2]):"",v=parseFloat(m[1]+(on?"."+on:""))+(m[3]?.5:0),pu=p+(j-i)*.16-uz*.55-kes*.33+(tam?.12:0),z={p,kes,uz,tam,on:on.length};
    ek(v,pu,z);if(m[2]&&m[2].length===2)ek(parseFloat(m[1]+"."+m[2][0]),pu-.2,{...z,on:1});
    if(!m[2]&&m[1].length>=2&&m[1]!=="100"&&+m[1]>=15)ek(+m[1]/10,pu-(m[1].endsWith("5")&&+m[1]>130?.12:.45),{...z,on:1,vir:1})}   // virgül görünmemiş olabilir
  return L.sort((a,b)=>b.pu-a.pu).slice(0,7)}
/* satırdaki bedenler birlikte: seri düzgün artar (ya da azalır). Her kutunun adaylarından, birlikte en tutarlı dizi seçilir */
const ikili=(a,b,g)=>{const d=(b-a)/g,r=Math.abs(d)/Math.max(6,.13*Math.max(a,b));return (r<=1?0:Math.min(2.2,.7+.8*(r-1)))+(d<0?Math.min(1.3,.12+Math.abs(d)*.22):0)};
const uclu=(d1,d2)=>{const f=Math.abs(d1-d2),t=Math.max(1.55,.55*Math.max(Math.abs(d1),Math.abs(d2)));return f<=t?0:Math.min(1.3,.25+.3*(f-t))};
/* L: [{h, i}] kutular; adayların hangisi birlikte en tutarlı: {p: toplam puan, y: her kutunun seçilen adayı} */
function enDizi(L){
  const C=L.map(o=>o.h.alt.slice(0,6));
  // durum: (önceki aday, şimdiki aday)
  let D0=new Map();for(let a=0;a<C[0].length;a++)for(let b=0;b<C[1].length;b++){const g=L[1].i-L[0].i;D0.set(a+"_"+b,{p:C[0][a].pu+C[1][b].pu-ikili(C[0][a].v,C[1][b].v,g),y:[a,b]})}
  for(let n=2;n<C.length;n++){const D1=new Map(),g1=L[n-1].i-L[n-2].i,g=L[n].i-L[n-1].i;for(const [k,o] of D0){const a=o.y[n-2],b=o.y[n-1],va=C[n-2][a].v,vb=C[n-1][b].v;for(let c=0;c<C[n].length;c++){const vc=C[n][c].v,p=o.p+C[n][c].pu-ikili(vb,vc,g)-uclu((vb-va)/g1,(vc-vb)/g),m=b+"_"+c,e=D1.get(m);if(!e||p>e.p)D1.set(m,{p,y:o.y.concat(c)})}}D0=D1}
  let en=null;for(const o of D0.values())if(!en||o.p>en.p)en=o;return en}
function seriSec(s,K){
  let L=K.map((k,i)=>({h:s.kutu.get(k),i})).filter(o=>o.h&&o.h.alt.length);if(L.length<3)return;
  let en=enDizi(L);if(!en)return;
  // üstü karalanmış kutunun hiçbir okunuşu diziye uymuyorsa ötekileri bozmasın: dışarıda kalır, ölçüsü boş bırakılır (kağıttan bakılacak)
  for(let t=0;t<2&&L.length>=4;t++){let kt=null;for(let i=0;i<L.length;i++){if(!L[i].h.yeniden)continue;const e=enDizi(L.filter((_,j)=>j!==i));if(e&&(!kt||e.p>kt.e.p))kt={e,i}}
    if(!kt||kt.e.p+.3<en.p)break;const h=L[kt.i].h;h.eski=h.v;h.v=null;h.guv=0;h.uymaz=1;L.splice(kt.i,1);en=kt.e}
  const v=en.y.map((c,n)=>L[n].h.alt[c].v);
  L.forEach((o,n)=>{const h=o.h,e=h.alt[en.y[n]];h.kus=0;
    const g=n?(v[n]-v[n-1])/(o.i-L[n-1].i):null,g2=n+1<v.length?(v[n+1]-v[n])/(L[n+1].i-o.i):null;
    if((g!=null&&ikili(v[n-1],v[n],o.i-L[n-1].i)>.5&&(g2==null||ikili(v[n],v[n+1],L[n+1].i-o.i)>.5))||(g==null&&g2!=null&&ikili(v[n],v[n+1],L[n+1].i-o.i)>.5))h.kus=1;
    if(h.v!==e.v){h.seri=1;h.eski=h.v;h.v=e.v;h.on=e.on;h.guv=Math.min(e.p,.75)}
    else if(L.length>=4&&!h.kus&&h.yeniden&&e.tam&&!e.kes)h.guv=Math.max(h.guv,Math.min(.95,e.p))});
}
/* 100 cm'yi geçebilen ölçüler; ötekilerde önüne yapışmış tik ("✓53" -> 153, 353) daha olası */
const UZUN=/LENG|LENTG|LAENG|LANG|LÄNG|LONGU|\bBOY|BELT|GURTEL|GÜRTEL|KUSAK|KUŞAK|STRAP|\bBAND|GESAMT|FULL|TOTAL|TOUR|ROUND|SWEEP|UMFANG|CIRC|TAM/;
/* bütün ölçü kutularını oku. A: {serit(R,q), oku(şeritler) -> sonuçlar, harf} */
async function sayilar(S,G,K,A,F){
  const L=kutuAra(S,G,K),is=[];
  for(const h of L)if(h.v==null&&!h.yazi){h.kes=kutuSerit(S,G,h);for(const p of h.kes)is.push({h,p})}
  const O=is.length?await A.oku(is.map(o=>A.serit(o.p.R,o.p.q))):[];
  is.forEach(({h,p},i)=>{const r=rakamCoz(O[i],A.harf),X=x=>p.Xa+(p.Xz-p.Xa)*x;h.dolu=true;h.ham=(h.ham||[]).concat(p.tut.length+":"+r.map(a=>a.h).join(""));
    for(const e of adaylar(r,X,h.k,G.mh)){if(p.tut.length===4&&h.renkli)e.pu-=.1;const o=h.alt.find(a=>a.v===e.v);if(!o)h.alt.push(e);else if(e.pu>o.pu)Object.assign(o,e);else o.pu+=.04}});
  for(const h of L)h.temiz=h.v!=null&&!h.cift;
  for(const h of L){const ad=h.s.en||h.s.trBaski||"",uzun=UZUN.test(trBuy(ad).replace(/\([^)]*\)?/g," "));
    // aynı satırda temiz okunmuş öbür sayılar (öteki beden, gelen numunenin ölçüsü): ona yakın okunuş daha olası
    const yan=h.alt.length>1?[...h.s.kutu.values()].filter(q=>q!==h&&q.temiz).map(q=>q.v):[];
    for(const e of h.alt){if(yan.some(v=>Math.abs(e.v-v)<=Math.max(1.5,v*.12)))e.pu+=.35;if(F&&F.tip&&ad)e.pu+=F.tip(ad,e.v);if(e.v>=100&&!uzun)e.pu-=.5}h.alt.sort((a,b)=>b.pu-a.pu);
    if(h.v==null&&h.alt.length){const e=h.alt[0];h.v=e.v;h.on=e.on;h.guv=e.kes||!e.tam||e.vir?Math.min(e.p,.7):e.p;h.yeniden=1}
    else if(h.v!=null&&!h.cift&&!h.alt.length){h.alt=[{v:h.v,pu:1.9,p:h.guv,tam:true,on:h.on,kes:0}];if(!h.on&&h.v>=100&&h.v%10===5)h.alt.push({v:h.v/10,pu:1.2,p:.6,on:1,vir:1})}}
  const B=K.filter(k=>k.rol==="beden");if(B.length>=3)for(const s of G.sat)seriSec(s,B);
  G.oku=is.length;return L;
}
/* ---------- okunamayan başlık kutuları ----------
   Renkli/desenli zeminde beyaz yazı gibi soluk başlıklar ("XS S M" çizgili gri üstünde): kutunun karşıtlığı açılıp (gerekirse
   ters çevrilip) yeniden okunur; yalnız beden adı aranır. */
async function baslikOku(S,F,G,A){
  const {R}=S,{mh,sutun}=G,bed=sutun.filter(k=>k.rol==="beden");if(bed.length>=2||(bed.length===1&&sutun.filter(k=>!k.rol).length===0))return false;
  const aday=sutun.filter(k=>!k.rol&&k.sol!=null&&k.sag!=null);if(aday.length<2)return false;
  const ilk=G.sat[0],is=[];
  for(const k of aday){ // sütunun en üstteki sayısının üstündeki kutu
    const t=k.n.filter(t=>G.sat.includes(t.s)).sort((a,b)=>a.Y-b.Y)[0];if(!t)continue;let ust=null,alt=null;const [cx]=geri(G,k.X,ilk.a);
    for(const l of S.Y){if(cx<l.a0-10||cx>l.a1+10)continue;const y=G.dY(cx,yer(l,cx));if(y<ilk.a+8&&y>ilk.a-8)alt=y;}
    alt=alt==null?ilk.a:alt;for(const l of S.Y){if(cx<l.a0-10||cx>l.a1+10)continue;const y=G.dY(cx,yer(l,cx));if(y<alt-mh*.7&&(ust==null||y>ust))ust=y}
    if(ust==null||alt-ust>mh*5)ust=alt-mh*2;
    const [x0,y0]=geri(G,k.sol+4,ust+4),[x1,y1]=geri(G,k.sag-4,alt-4),a=Math.max(0,Math.round(x0)),b=Math.max(0,Math.round(y0)),w=Math.min(R.W-1,Math.round(x1))-a,h=Math.min(R.H-1,Math.round(y1))-b;if(w<14||h<14)continue;
    const L=new Float32Array(w*h),v=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=((y+b)*R.W+x+a)*4;const q=(R.d[p]+R.d[p+1]+R.d[p+2])/3;L[y*w+x]=q;v.push(q)}
    // desen bulanıklaştırılır, sonra en koyu/en açık uçlar açılır
    const B2=new Float32Array(w*h),r=Math.max(1,Math.round(mh/40));for(let y=0;y<h;y++)for(let x=0;x<w;x++){let t=0,n=0;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=x+i,Yy=y+j;if(X<0||Yy<0||X>=w||Yy>=h)continue;t+=L[Yy*w+X];n++}B2[y*w+x]=t/n}
    // dikey çizgili desen: her sütunun ortancası zemine eşitlenir
    {const g=orta([...B2]);for(let x=0;x<w;x++){const t=[];for(let y=0;y<h;y++)t.push(B2[y*w+x]);const f=orta(t)-g;for(let y=0;y<h;y++)B2[y*w+x]-=f}}
    const sr=[...B2].sort((p,q)=>p-q),p2=sr[Math.floor(sr.length*.02)],p5=sr[Math.floor(sr.length*.5)],p98=sr[Math.floor(sr.length*.98)];if(p98-p2<8)continue;const ters=p98-p5>p5-p2;
    const uc=ters?p98:p2,d=new Uint8ClampedArray(w*h*4),kr=new Uint8Array(w*h);for(let i=0;i<w*h;i++){const q=Math.max(0,Math.min(1,(B2[i]-uc)/(p5-uc)));d[i*4]=d[i*4+1]=d[i*4+2]=q*255;d[i*4+3]=255;kr[i]=q<.45?1:0}
    // yazının kendisi: en dolu yatay şerit
    const st=new Int32Array(h);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)st[y]+=kr[y*w+x];const es=Math.max(2,w*.05),g=[];let q0=-1;for(let y=0;y<=h;y++){const v=y<h&&st[y]>=es;if(v&&q0<0)q0=y;if(!v&&q0>=0){g.push([q0,y-1]);q0=-1}}
    const bir=[];for(const o of g){const p=bir[bir.length-1];if(p&&o[0]-p[1]<=mh*.09)p[1]=o[1];else bir.push(o.slice())}
    const top=o=>{let t=0;for(let y=o[0];y<=o[1];y++)t+=st[y];return t},en=bir.filter(o=>o[1]-o[0]>mh*.24&&o[1]-o[0]<mh*1.2).sort((p,q)=>top(q)-top(p))[0];if(!en)continue;
    let xa=w,xz=0;for(let x=1;x<w-1;x++){let n=0;for(let y=en[0];y<=en[1];y++)n+=kr[y*w+x];if(n>=Math.max(2,(en[1]-en[0])*.16)){if(x<xa)xa=x;if(x>xz)xz=x}}if(xz-xa<4)continue;
    const pa=mh*.2,q=[[Math.max(0,xa-pa),Math.max(0,en[0]-pa)],[Math.min(w-1,xz+pa),Math.max(0,en[0]-pa)],[Math.min(w-1,xz+pa),Math.min(h-1,en[1]+pa)],[Math.max(0,xa-pa),Math.min(h-1,en[1]+pa)]];is.push({k,R:{W:w,H:h,d},q})}
  if(!is.length)return false;const O=await A.oku(is.map(o=>A.serit(o.R,o.q)));
  const B=new Map();is.forEach((o,i)=>{const t=A.coz(O[i]),b=beden(t.t);if(b&&(b.tur==="h"||b.sira%2===0)&&t.c>.4&&(!B.has(o.k)||B.get(o.k).c<t.c))B.set(o.k,{b,c:t.c})});
  // sıra: harfli bedenler artan dizi olmalı; okunamayanlar aradan doldurulur
  let L=aday.map((k,i)=>({k,i,o:B.get(k)})).filter(o=>o.o);if(L.filter(o=>o.o.b.tur==="h").length>=2)L=L.filter(o=>o.o.b.tur==="h");
  if(L.length<2)return false;const v=L.map(o=>[o.i,o.o.b.sira]);let en=null;const adim=L[0].o.b.tur==="h"?[1]:[1,2];for(const [i,s] of v)for(const d of adim){const n=v.filter(([j,q])=>q===s+d*(j-i)).length;if(!en||n>en.n)en={b:s-d*i,d,n}}
  if(en.n<2||en.n<L.length*.55)return false;const tur=L[0].o.b.tur;
  const i0=Math.min(...L.map(o=>o.i)),i1=Math.max(...L.map(o=>o.i));
  aday.forEach((k,i)=>{if(i<i0||i>i1)return;const q=en.b+en.d*i,l=tur==="h"?BH[q]:String(q);if(!l||q<0)return;k.bed={l,sira:q,tur,on:"",tahmin:B.has(k)&&B.get(k).b.sira===q?0:1};k.rol="beden"});
  icerikRol(G);G.bas=G.bas||{Y:ilk.a-mh,sec:[]};return true;
}
/* ---------- numune bedeni: hangi sütun yazılacak ----------
   Kağıtta ne görülüyorsa: tek beden varsa o; bir sütun boyalıysa (gölgeli, renkli) o; yazıda "sample size M", "Fitting / Measurements M"
   gibi bir şey varsa o. Hiçbiri yoksa M (numaralıda 38), "kontrol et" işaretiyle. */
const NUM1=/(?:SAMPLE|PROTO|BASE|MUSTER|NUMUNE|FITTING|SMS|KOLLEKTION)[A-Z ]*(?:SIZE|GROSSE|GR\.?|BEDENI?)?\s*[:=\-]?\s*\(?(XXS|XS|S|M|L|XL|XXL|\dXL|\d{2})\)?(?![A-Z0-9%])/,NUM2=/MEASUREMENTS?\s+(?:SIZE\s+|IN\s+|GR\.?\s*)?(XXS|XS|S|M|L|XL|XXL|\d{2})\s*(?:[:)]|$)/,NUM3=/^(?:SAMPLE )?SIZE\s*[:=]?\s*(XXS|XS|S|M|L|XL|XXL|\dXL|\d{2})$/;
const numuneYazi=t=>{const u=trBuy(t).replace(/Ö/g,"O"),m=u.match(NUM1)||u.match(NUM2)||u.match(NUM3),b=m&&beden(m[1]);return b?b.l:""};
function numune(S,G){
  const {R,T}=S,{sutun,mh}=G;let bed=sutun.filter(k=>k.rol==="beden");
  if(!bed.length){const l=T.filter(t=>t.Y<G.sat[0].Y).map(t=>numuneYazi(t.t)).find(x=>x)||"";const k=sutun.filter(k=>k.rol==="istenen").pop()||sutun.find(k=>!k.rol)||sutun.find(k=>k.rol==="olculen")||sutun[0];return {k,l,sure:true,neden:"tek"}}
  // aynı bedenin düzeltilmiş hali: "SPEC SIZE 10 · RECEIVED · ADJUSTS · SPEC" → son SPEC
  for(const k of bed){k.son=null;for(let i=sutun.indexOf(k)+1;i<sutun.length&&sutun[i].rol!=="beden";i++)if(sutun[i].rol==="istenen")k.son=sutun[i]}
  if(bed.length===1)return {k:bed[0],sure:true,neden:"tek"};
  // boyalı (gölgeli, renkli, noktalı) sütun: kutu kenarlarının ortalama rengi komşu sütunlarınkinden belirgin farklı
  const renk=k=>{const v=[[],[],[]];for(const s of G.sat){const [x,y]=geri(G,(k.a+k.z)/2,s.Y),w=k.z-k.a;let en=null;
      for(const [u,q] of [[-.44,-.3],[.3,.44]]){const t=[0,0,0];let n=0;for(let X=Math.round(x+u*w);X<=x+q*w;X+=2)for(let Yy=Math.round(y-mh*.3);Yy<=y+mh*.3;Yy+=2){if(X<0||Yy<0||X>=R.W||Yy>=R.H)continue;const p=Yy*R.W+X,c=R.m[p]&7;if(c===2||c===3)continue;t[0]+=R.d[p*4];t[1]+=R.d[p*4+1];t[2]+=R.d[p*4+2];n++}
        if(n>8){const c=t.map(x=>x/n),l=c[0]+c[1]+c[2];if(!en||l>en.l)en={c,l}}}   // sayının, tikin değmediği yan
      if(en)en.c.forEach((c,i)=>v[i].push(c))}return v.map(orta)};
  // ışık sayfa boyunca hafif değişebilir: sütunların renginden geçen doğrudan sapma
  const C=bed.map(renk),n=bed.length;let D;
  if(n===2)D=[0,1].map(i=>Math.max(...C[i].map((x,j)=>C[1-i][j]-x)));
  else{const sap=[0,1,2].map(j=>{const e=[];for(let i=0;i<n;i++)for(let k=i+1;k<n;k++)e.push((C[k][j]-C[i][j])/(k-i));const m=n>4?orta(e):0,b=orta(C.map((c,i)=>c[j]-m*i));return C.map((c,i)=>Math.abs(c[j]-m*i-b))});D=C.map((c,i)=>Math.max(sap[0][i],sap[1][i],sap[2][i]))}
  const e=D.indexOf(Math.max(...D)),d2=Math.max(...D.filter((_,i)=>i!==e));
  if(D[e]>=(n===2?12:7.5)&&(n===2||d2<=D[e]*.42))return {k:bed[e],sure:true,neden:"boyalı"};
  // yazıda geçen numune bedeni
  const ad=new Map(bed.map(k=>[k.bed.l,k]));
  for(const t of T){const l=numuneYazi(t.t),k=l&&ad.get(l);if(k)return {k,sure:true,neden:"yazı"}}
  // yalnız bir bedenin ölçüleri tik'lenmiş, işaretlenmiş (numune o bedende ölçülmüş)
  const im=bed.map(k=>G.sat.filter(s=>{const h=s.kutu&&s.kutu.get(k);return h&&h.ic.some(t=>t.mur*(t.mavi+t.kirmizi)>40||(!t.sy&&t.siyah<.5))}).length),en=Math.max(...im),e2=im.indexOf(en);
  if(en>=Math.max(3,G.sat.length*.35)&&im.every((x,i)=>i===e2||x<=en*.45))return {k:bed[e2],sure:false,neden:"işaretli"};
  const v=["M","38","40","36","10","12","L","S"].map(l=>ad.get(l)).find(x=>x)||bed[Math.floor((bed.length-1)/2)];
  return {k:v,sure:false,neden:"varsayım"};
}
/* ---------- ölçü adları ----------
   Ad bölgesindeki yazılar satırlara dağıtılır (her yazı tek satıra), dikey çizgilere ya da hizaya göre ad sütunları ayrılır
   (kod, İngilizce/Almanca ad, Türkçesi). Baskı ile el yazısı renginden ve okunma güveninden ayrılır. */
function harfRenk(S,t){ // her harfin mürekkebinde mavi kalem payı (0-1), mürekkep yoksa null
  const {W,m}=S.R,q=t.q;return t.ch.map(c=>{const x=q[0][0]+(q[1][0]-q[0][0])*c.x,yo=(q[0][1]+q[3][1])/2+((q[1][1]-q[0][1])+(q[2][1]-q[3][1]))/2*c.x,r=t.h*.2,n=[0,0,0,0,0,0,0,0];
    for(let y=Math.max(0,Math.round(yo-t.h*.36));y<=yo+t.h*.36;y++)for(let X=Math.max(0,Math.round(x-r));X<=x+r;X++)n[m[y*W+X]&7]++;const b=n[1]+n[2]+n[3]+n[4];return b<6||c.h===" "?null:n[2]/b})}
/* yazının içindeki İngilizce/Almanca bölüm: bilinen ölçü kelimelerinin en yoğun olduğu aralık. "1/2 largeur taille 1/2 waist width"
   -> "1/2 waist width". Dönen: {t, p (yaklaşık bilinen kelime sayısı), a, z (kelime aralığı)} */
const BAG=/^(?:FROM|FR|FM|OF|TO|AT|THE|IN|ON|OR|AND|WITH|INCL|BIS|VON|AM|AN|MIT|UND|HPS|HSP|SNP|CB|CF|A\/H|@|\(?\d[\d.,\/]*\"?\)?|\(?\d+ ?CMS?\)?|1\/2)$/;
function enParca(F,x){const w=String(x||"").split(/\s+/).filter(k=>k);let en={p:0,t:"",a:0,z:0},p=0,a=0;
  w.forEach((k,i)=>{const s=trBuy(k).replace(/^[^A-Z0-9(@]+|[,;:.\-–—]+$/g,""),v=BAG.test(s)?.15:harfSay(s)<3?-.35:F.en(k.replace(/[^\p{L}\/\-]/gu,""))>=.5?1:-.9;
    if(p<=0){p=0;a=i}p+=v;if(p>en.p+.001)en={p,t:w.slice(a,i+1).join(" "),a,z:i+1}});
  return en}
/* baskının bitip el yazısının başladığı harf sırası (yoksa 0) */
function kuyruk(F,t){const W=[];let b=-1;t.ch.forEach((c,i)=>{if(c.h===" "){if(b>=0)W.push([b,i]);b=-1}else if(b<0)b=i;else if(t.ch[i-1].h===")"&&/\p{L}/u.test(c.h)){W.push([b,i]);b=i}});if(b>=0)W.push([b,t.ch.length]);if(W.length<2)return 0;
  const hf=(a,z)=>t.ch.slice(W[a][0],W[z-1][1]),yz=(a,z)=>hf(a,z).map(c=>c.h).join(""),gv=(a,z)=>ort(hf(a,z).filter(c=>c.h!==" ").map(c=>c.p)),tum=F.en(t.t);let en=null;if(tum>=1||F.tr(t.t)>=.99)return 0;   // olduğu gibi bilinen ad bölünmez
  for(let i=1;i<W.length;i++){const p=yz(0,i),q=yz(i,W.length);if(harfSay(p)<3||harfSay(q)<2)continue;const pe=enParca(F,p),eq=F.en(q),ep=Math.max(F.en(p),pe.z>=p.split(" ").length-1?F.en(pe.t):0);   // iki dilli adda son bölüm
    if(ep<.25||eq>.5||enParca(F,q).p>=1)continue;   // önü anlamlı, ardı İngilizce değil
    const cp=gv(0,i),cq=gv(i,W.length),tq=F.tr(q),dus=cp>.96&&(cp-cq>.06||cq<.9);if(!(ep>=.5?(tq>=.5&&harfSay(q)>=3)||dus||(ep>tum+.15&&cq<.93):dus))continue;
    const pu=ep*1.2+Math.min(.3,Math.max(0,cp-cq))*2.2+tq*.5+i*.03;if(!en||pu>en.pu)en={pu,i:W[i][0]}}
  if(!en)return 0;
  // baskının son kelimesi yazıya değmiş ("point to poin|oM-cn"): güvenle okunan ve anlamlı olan kısmı baskıda kalır
  let j=en.i;while(j<t.ch.length&&(t.ch[j].h===" "||t.ch[j].p>=.9))j++;const ek=t.ch.slice(en.i,j).map(c=>c.h).join("").trim();if(harfSay(ek)>=3&&F.tr(ek)<.5&&trBuy(ek).split(/[^A-ZÄÖÜ]+/).filter(w=>w.length>=3).every(F.enKel))return j;
  return en.i}
/* bir yazıyı baskı / el yazısı parçalarına böl */
function elAyir(S,F,t,sutunRenk){
  if(t.parca)return t.parca;const renk=harfRenk(S,t),n=t.ch.length;const P=(a,z,el)=>{const h=t.ch.slice(a,z);while(h.length&&h[0].h===" ")h.shift();while(h.length&&h[h.length-1].h===" ")h.pop();return {t:h.map(c=>c.h).join(""),el,c:h.length?ort(h.filter(c=>c.h!==" ").map(c=>c.p)):0,x0:t.X0+(t.X1-t.X0)*(h.length?h[0].x:0),x1:t.X0+(t.X1-t.X0)*(h.length?h[h.length-1].x:1),Y:t.Y,tk:t,a,z}};
  // tam okunan bilinen ad baskıdır (renkli taramada siyah baskı da yer yer mavi çıkabilir)
  if(t.c>=.97&&harfSay(t.t)>=4&&(F.en(t.t)>=.8||F.tr(t.t)>=.99))return t.parca=[P(0,n,false)];
  // mavi kalem: hepsi mi, yoksa siyah baskının ardından mı başlıyor
  if(sutunRenk!==2){const d=renk.map((f,i)=>f==null?null:{f,i}).filter(x=>x),M=ort(d.map(o=>o.f)),bas=ort(d.slice(0,Math.max(1,Math.ceil(d.length/3))).map(o=>o.f));
    if(d.length&&M>=.24&&(bas>=.13||d.length<=3))return t.parca=[P(0,n,true)];
    if(d.length>=4){let en=null;for(let j=2;j<d.length;j++){const a=ort(d.slice(0,j).map(o=>o.f)),b=ort(d.slice(j).map(o=>o.f));if(a>.1||b<.2)continue;const pu=(b-a)*Math.sqrt(d.length-j)*(1-a*2);if(!en||pu>en.pu)en={pu,i:d[j].i}}
      if(en){let i=en.i;for(const k of [0,-1,1,-2])if(t.ch[i+k]&&t.ch[i+k].h===" "){i+=k;break}return t.parca=[P(0,i,false),P(i,n,true)].filter(p=>p.t)}}}
  // siyah kalem: anlamlı baskının ardında güvensiz okunan ya da Türkçe olan kelimeler ("1/2 chest width 112 Gogus")
  {const kq=kuyruk(F,t);if(kq)return t.parca=[P(0,kq,false),P(kq,n,true)].filter(p=>p.t)}
  // kelime sınırı bulunamadıysa okunma güveni düşen kuyruk ("1/2 Bust (1" below armhole) 1/2 Göğüs…")
  if(t.c<.97&&n>=8&&F.tr(t.t)<.6){let en=null;const pr=t.ch.map(c=>c.h===" "?null:Math.log(Math.max(.05,c.p)));
    for(let i=4;i<n-1;i++){const a=pr.slice(0,i).filter(x=>x!=null),b=pr.slice(i).filter(x=>x!=null);if(a.length<4||b.length<2)continue;const f=ort(a)-ort(b);if(ort(a)>-.03&&ort(b)<-.09){const bl=t.ch[i].h===" "||t.ch[i-1].h===" "?.02:0,pu=f*Math.sqrt(b.length)+bl;if(!en||pu>en.pu)en={pu,i}}}
    // sınır bir kelimenin ortasına düştüyse kelimenin sonuna al ("1/2 Hem widt|h1" -> "width|1")
    if(en&&t.ch[en.i].h!==" "&&t.ch[en.i-1].h!==" ")for(const k of [1,2,3,-1,-2]){const i=en.i+k;if(i<4||i>n)continue;const w=t.ch.slice(0,i).map(c=>c.h).join("").split(/[^\p{L}]+/u).pop(),son=i>=n||!/\p{Ll}/u.test(t.ch[i].h);if(harfSay(w)>=3&&son&&F.en(w)>=.5){en.i=i;break}}
    if(en&&en.i<n){const u=P(0,en.i,false),v=P(en.i,n,true),tum=F.en(t.t);if(F.en(u.t)>=tum||tum<.75)return t.parca=[u,v].filter(p=>p.t)}}
  const el=t.c<.9&&harfSay(t.t)>=2&&F.en(t.t)<.75&&F.tr(t.t)<.75&&!/^[A-Z0-9]{1,4}$/.test(t.t.trim())&&enParca(F,t.t).p<1.9;
  return t.parca=[P(0,n,el)];
}
function adlar(S,F,G){
  const {T}=S,{mh}=G,x1=G.sutun[0].a+mh*.3,xS=G.sutun[G.sutun.length-1].z-mh*.3,yan=t=>G.sag?t.X>xS:t.X<x1;let ys=G.sat[0].a-2,yz=G.sat[G.sat.length-1].z+2;
  {// tablo, okunabilen ilk sayıdan önce başlayıp sonuncudan sonra sürebilir: bitişik satırlar da alınır (aynı sütun çizgileri varsa)
    const tav=G.bas&&G.bas.sec.length?G.bas.Y+mh*.45:-1e9,kol=G.sutun.find(k=>k.sol!=null&&k.sag!=null),cizgi=X=>Y=>S.D.some(l=>{const [x,y]=geri(G,X,Y);return y>=l.a0-6&&y<=l.a1+6&&Math.abs(yer(l,y)-x)<10}),sl=kol?cizgi(kol.sol):null,sg=kol?cizgi(kol.sag):null;
    const uy=T.filter(t=>yan(t)&&harfSay(t.t)>=3&&t.h<mh*2.4&&t.Y>tav);
    for(let n=0;n<60;n++){const c=ys+2,t=uy.find(t=>t.Y<c&&(t.ust>-1e8&&t.alt<1e8?Math.abs(t.alt-c)<12&&t.alt-t.ust<mh*4.5&&(!kol||(sl(t.Y)&&sg(t.Y))):c-t.Y<G.adim*1.25&&F.en(t.t)>=.8));if(!t)break;ys=(t.ust>-1e8&&t.alt<1e8?t.ust:t.Y-mh*.6)-2}
    for(let n=0;n<60;n++){const c=yz-2,t=uy.find(t=>t.Y>c&&(t.ust>-1e8&&t.alt<1e8?Math.abs(t.ust-c)<12&&t.alt-t.ust<mh*4.5&&(!kol||(sl(t.Y)&&sg(t.Y))):t.Y-c<G.adim*1.25&&F.en(t.t)>=.8));if(!t)break;yz=(t.ust>-1e8&&t.alt<1e8?t.alt:t.Y+mh*.6)+2}}
  const L=T.filter(t=>yan(t)&&t.Y>ys&&t.Y<yz&&t.t.trim()&&t.h<mh*2.4);
  for(const s of G.sat)s.ad=[];const art=[];
  for(const t of L){let en=null;for(const s of G.sat){const ic=t.Y>=s.a-1&&t.Y<=s.z+1,d=Math.abs(t.Y-s.Y);if(ic&&(!en||d<en.d))en={s,d}}
    if(en)en.s.ad.push(t);else art.push(t)}
  // değeri olmayan ölçü satırları: iki ölçü satırının arasında, kendi kutusunda duran ad
  const ek=[];for(const t of art.sort((a,b)=>a.Y-b.Y)){if(harfSay(t.t)<3)continue;const g=ek.find(g=>(t.ust>-1e8&&t.alt<1e8&&Math.abs(g.ust-t.ust)<8&&Math.abs(g.alt-t.alt)<8)||Math.abs(g.Y-t.Y)<mh*.5);
    if(g){g.ad.push(t)}else ek.push({Y:t.Y,ust:t.ust>-1e8?t.ust:null,alt:t.alt<1e8?t.alt:null,ad:[t],n:[],p:F.en(t.t),bos:1,a:t.ust>-1e8?t.ust:t.Y-mh*.6,z:t.alt<1e8?t.alt:t.Y+mh*.6})}
  for(const t of art)if(harfSay(t.t)<3){const g=ek.find(g=>t.Y>g.a&&t.Y<g.z);if(g)g.ad.push(t)}
  // ad sütunları: dikey çizgi şeritleri; çizgi yoksa sol kenar hizası
  const tum=G.sat.concat(ek).sort((a,b)=>a.Y-b.Y),K=[],serb=t=>t.sol>-1e8&&t.sag<1e8&&t.sag-t.sol>mh*.6;
  const hep=tum.flatMap(s=>s.ad.map(t=>({s,t})));
  for(const {t} of hep.filter(o=>serb(o.t))){let k=K.find(k=>Math.abs(k.s-t.sol)<16&&Math.abs(k.g-t.sag)<16);if(!k)K.push(k={s:t.sol,g:t.sag,n:[]});k.n.push(t)}
  const kalan=hep.filter(o=>!serb(o.t)).map(o=>o.t).sort((a,b)=>a.X0-b.X0);
  for(const t of kalan){let k=K.find(k=>t.X>k.s&&t.X<k.g&&k.n.length>=2);if(k){k.n.push(t);continue}k=K.find(k=>k.b&&Math.abs(k.x-t.X0)<mh*1.2);if(!k){K.push(k={s:t.X0-mh*.5,g:G.sag?1e9:x1,n:[],b:1,x:t.X0})}k.n.push(t);k.x=orta(k.n.map(q=>q.X0));k.s=k.x-mh*.5}
  // sol kenarı aynı hizada olan iki şerit aynı sütundur (kenar çizgisi bir yerde görünüp bir yerde kaybolmuş)
  for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const a=K[i],b=K[j],xa=orta(a.n.map(t=>t.X0)),xb=orta(b.n.map(t=>t.X0));if(Math.abs(xa-xb)>mh*.9)continue;
    const sa=new Set(hep.filter(o=>a.n.includes(o.t)).map(o=>o.s)),ort2=hep.filter(o=>b.n.includes(o.t)&&sa.has(o.s)).length;if(ort2>Math.min(a.n.length,b.n.length)*.25)continue;a.n.push(...b.n);if(b.n.length>a.n.length*.5){a.s=b.s;a.g=b.g}K.splice(j,1);j=i}
  // tek tük (birkaç satırda) görülen şerit, içinde kaldığı büyük şeride katılır
  K.sort((a,b)=>b.n.length-a.n.length);for(let i=K.length-1;i>0;i--){const k=K[i];if(k.n.length>=Math.max(2,tum.length*.25))continue;const o=orta(k.n.map(t=>t.X)),u=K.find((q,j)=>j<i&&o>q.s-4&&o<q.g+4)||(k.b?K.filter((q,j)=>j<i&&q.b&&q.x<o).sort((a,b)=>b.x-a.x)[0]:null);if(u){u.n.push(...k.n);K.splice(i,1)}}
  K.sort((a,b)=>orta(a.n.map(t=>t.X0))-orta(b.n.map(t=>t.X0)));
  for(const k of K){const b=k.n.filter(t=>t.c>.93);k.renk=b.length&&ort(b.map(t=>t.mavi))>.5?2:1}
  const kac=new Map();K.forEach((k,i)=>k.n.forEach(t=>kac.set(t,i)));
  for(const s of tum){s.h=K.map(()=>({b:[],e:[]}));for(const t of s.ad){const i=kac.get(t);for(const p of elAyir(S,F,t,K[i].renk))(p.el?s.h[i].e:s.h[i].b).push(p)}
    // baskı adın sağında, aynı hizada: el yazısından sonra gelen ya da Türkçe olan parça el yazısı sayılır ("1/2 sleeve hem | 2 kolucu")
    for(const h of s.h){if(!h.b.length||!(h.e.length||h.b.length>1))continue;for(const p of h.b.slice()){const sol=(L,f)=>L.some(q=>q!==p&&Math.abs(q.Y-p.Y)<mh*.6&&q.x0<p.x0-mh*.3&&f(q));
        if(F.en(p.t)>=.5&&p.c>=.97)continue;const te=F.tr(p.t);
        if((sol(h.e,()=>true)&&(p.c<.97||te>=.5))||(te>=.5&&F.en(p.t)<.5&&harfSay(p.t)>=3&&sol(h.b,q=>F.en(q.t)>=.5||enParca(F,q.t).p>=1))){h.b.splice(h.b.indexOf(p),1);p.el=true;h.e.push(p)}}}
    for(const h of s.h){const dz=L=>{L.sort((a,b)=>a.Y-b.Y);const o=[];for(const p of L){const g=o[o.length-1];if(g&&p.Y-g.Y<mh*.5)g.n.push(p);else o.push({Y:p.Y,n:[p]})}return o.flatMap(g=>g.n.sort((a,b)=>a.x0-b.x0)).map(p=>p.t).join(" ").replace(/\s+/g," ").trim()};h.yazi=dz(h.b);h.el=dz(h.e)}}
  // hangi sütun ne: ölçü adı sözlüğünde en çok karşılığı olan sütun ad, Türkçe karşılığı olan Türkçesi, kısa harf/rakamlılar kod
  K.forEach((k,i)=>{const d=tum.map(s=>s.h[i].yazi).filter(x=>x);k.say=d.length;k.uz=ort(d.map(harfSay));k.en=d.reduce((a,x)=>a+F.en(x),0);k.tr=d.reduce((a,x)=>a+F.tr(x),0);k.kod=d.length>0&&k.uz<=3.6&&d.filter(x=>/^[A-ZÇĞİÖŞÜ]{0,3}[\s.\-]?\d{0,3}[a-z]?[.)]?$|^[a-z]{1,2}[.)]?$/.test(x)).length>=d.length*.6&&k.en<d.length*.3});
  const ad=K.map((k,i)=>({k,i})).filter(o=>!o.k.kod);let en=ad.slice().sort((a,b)=>(b.k.en-b.k.tr*.5)-(a.k.en-a.k.tr*.5))[0],tr=null;
  if(en)tr=ad.filter(o=>o!==en&&o.k.tr>=Math.max(1.5,o.k.say*.45)&&o.k.tr>o.k.en*.8).sort((a,b)=>b.k.tr-a.k.tr)[0]||null;
  // tek sütun ve o da Türkçe: ad yok, yalnız Türkçesi var
  if(en&&!tr&&en.k.tr>en.k.en*1.6&&en.k.tr>=en.k.say*.6){tr=en;en=null}
  G.adK={K,en:en?en.i:-1,tr:tr?tr.i:-1};
  for(const s of tum){const hE=en?s.h[en.i]:null,hT=tr?s.h[tr.i]:null;s.en=hE?hE.yazi:"";s.trBaski=hT?hT.yazi:"";s.elP=s.h.flatMap((h,i)=>K[i].kod?[]:h.e);s.elYazi=s.h.map((h,i)=>K[i].kod?"":h.el).filter(x=>x).join(" ");s.kod=s.h.filter((h,i)=>K[i].kod).map(h=>h.yazi).join(" ").trim();
    // ad ve Türkçe sütunu dışındaki baskı (grup adı kutusu: "pocket", "collar")
    s.diger=s.h.filter((h,i)=>!K[i].kod&&!(en&&i===en.i)&&!(tr&&i===tr.i)).map(h=>h.yazi).filter(x=>x).join(" ")}
  // iki dilli ad ("1/2 largeur taille / 1/2 waist width"): satırların çoğunda varsa bilinen dildeki yarısı alınır
  const bol2=x=>x.replace(/(\d)\s*\/\s*(\d)/g,"$1⁄$2").split(/\s*\/\s*/).map(p=>p.replace(/⁄/g,"/").trim()).filter(p=>harfSay(p)>=3);
  const iki=tum.filter(s=>bol2(s.en).length>=2);if(iki.length>=Math.max(3,tum.filter(s=>s.en).length*.45)){const pu=[0,0];for(const s of iki){const b=bol2(s.en);pu[0]+=F.en(b[0]);pu[1]+=F.en(b[b.length-1])}
    const son=pu[1]>=pu[0];for(const s of iki){const b=bol2(s.en);s.enTum=s.en;s.en=son?b.slice(1).join(" / "):b[0];if(son&&b.length>2)s.en=b.slice(1).sort((x,y)=>F.en(y)-F.en(x))[0]}G.ikiDil=1;
    for(const s of tum){if(iki.includes(s)||!s.en)continue;const e=enParca(F,s.en);if(e.a>0&&e.p>=1&&F.en(e.t)>=F.en(s.en)){const w=s.en.split(/\s+/);s.enTum=s.en;s.en=(w[0]==="1/2"&&w[e.a]!=="1/2"?"1/2 ":"")+w.slice(e.a).join(" ")}}}
  // adı öbür şeride ya da el yazısına düşmüş satır ("Front total length…" sayfada kaymış)
  for(const s of tum)if(!s.en&&!s.trBaski)for(const x of [s.diger,s.elYazi]){const e=enParca(F,x);if(e.p>=1.9&&F.en(e.t)>=.5){s.en=e.t;s.enTum=x;if(x===s.diger)s.diger="";else{s.elYazi="";s.elP=[]}break}}
  for(const s of tum)if(s.bos&&s.ust!=null&&s.alt!=null)s.Y=(s.ust+s.alt)/2;
  G.sat=tum;bantlar(G);return tum;
}
/* ---------- el yazısı ----------
   Okuyan model el yazısını harf harf tam okuyamaz ("Yoka agililig"); ama her adımda hangi harfin ne kadar olası olduğunu söyler.
   Eski tablolarda geçen Türkçe ölçü adlarının her biri bu olasılıklarla sınanır (CTC): yazılana en çok uyan ad bulunur.
   Büyük/küçük harf, ı/i, ğ/g, ş/s… ve boşluk fark etmez; el yazısında karışan harfler (a/o, u/v, k/h…) hoş görülür. */
const EL={A:"o.28 4.2",B:"6.3 8.35 k.1",C:"e.12 o.1 (.3",D:"o.18 a.12",E:"c.3 l.12 t.08 £.4 €.4",F:"p.12 t.1",G:"6.35 9.3 p.2 s.12 j.12 y.12 c.1",H:"k.2 n.15 l.08",I:"1.6 l.5 |.6 !.5 j.3 r.15 t.1 /.3",J:"i.2 y.2 g.1",K:"h.3 t.28 l.15 x.2 b.1 r.1 f.12",L:"1.5 i.3 |.4 t.15 k.1 e.08",
  M:"n.25 w.2 r.08",N:"r.18 m.2 u.18 v.1 h.08",O:"0.7 a.3 d.12 u.08 e.08 c.1 6.15 q.2",P:"f.12 r.1 g.08",R:"n.2 v.1 i.12 s.08 e.05",S:"5.45 j.2 g.15 r.08 z.08 (.15 s1",T:"k.22 l.18 f.18 1.12 i.1 +.5",U:"v.45 n.18 o.12 a.08 w.1 y.08",V:"u.4 r.12 n.1 y.1",Y:"j.25 g.2 u.12 v.15 4.1 f.08",Z:"2.6 7.15 r.12 e.06 3.1"};
const elA="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
let EL_M=null;
function elHarf(H){ // sınıf -> [[harf sırası, pay]]
  if(EL_M&&EL_M.H===H)return EL_M;const kat=c=>{const u=trBuy(c).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/İ|ı/g,"I").replace("Ø","O").replace("Æ","A").replace("ß","S");return u.length===1&&elA.includes(u)?u:""};
  const m=H.map((c,i)=>{const k=i?kat(c):"";return k?[[elA.indexOf(k),1]]:[]});
  for(const [h,s] of Object.entries(EL))for(const o of s.split(" ")){const c=o[0],p=parseFloat(o.slice(1));H.forEach((x,i)=>{if(i&&(x===c||kat(x)===c.toUpperCase()&&/[a-z]/.test(c)))m[i].push([elA.indexOf(h),p])})}
  const bos=H.map((c,i)=>i===0||(!m[i].length));return EL_M={H,m,bos}}
/* parçaların adım × harf olasılıkları (yan yana eklenir) */
function elOlas(parca,H){
  const {m,bos}=elHarf(H),C=H.length,N=elA.length+1,sat=[];
  for(const p of parca){const o=p.tk.o,x=i=>p.tk.ch[i]?p.tk.ch[i].x:null,a=p.a>0?(x(p.a-1)+x(p.a))/2:-1,z=p.z<p.tk.ch.length?(x(p.z-1)+x(p.z))/2:2;
    for(let t=0;t<o.T;t++){const X=(o.x0+(t+.5)*o.ad)/o.w;if(X<a||X>z)continue;const r=new Float64Array(N);let b=0;for(let c=0;c<C;c++){const q=o.P[t*C+c];if(q<1e-5)continue;const v=Math.pow(q,.62);if(bos[c])b=Math.max(b,v);else for(const [k,pay] of m[c])r[k+1]+=v*pay}r[0]=b;
      let top=0;for(let k=0;k<N;k++)top+=r[k];top=Math.max(top,1e-6);for(let k=0;k<N;k++)r[k]=Math.log(Math.max(k?.0035:.006,r[k]/top));sat.push(r)}}
  return sat}
/* sözlük: [{t: ad, n: kaç kez geçmiş}] → sınanacak yazılar (son kelimesi kısaltılmış halleriyle: "ÖN YAKA DÜŞ") */
function elSozluk(L){const M=new Map(),kat=s=>trBuy(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Z0-9 ]+/g," ").replace(/\s+/g," ").trim();
  for(const {t,n} of L){const w=kat(t);if(w.replace(/[^A-Z]/g,"").length<3||w.length>34)continue;const o=M.get(w);if(o){o.n+=n;continue}M.set(w,{ad:t,n})}
  const out=[];for(const [w,o] of M){const k=w.replace(/ /g,""),on=Math.min(2.2,Math.log10(1+o.n)*.9);out.push({ad:o.ad,w:k,on,n:o.n});const p=w.split(" ");
    if(p.length>1&&o.n>=3){const s=p[p.length-1];for(const u of [3,4])if(s.length>=u+2)out.push({ad:o.ad,w:p.slice(0,-1).join("")+s.slice(0,u),on:on-1.1,n:o.n,kisa:1});if(p.length>=2&&p[0].length>=5&&p.length<=3)out.push({ad:o.ad,w:p[0].slice(0,3)+p.slice(1).join(""),on:on-1.6,n:o.n,kisa:1})}}
  for(const o of out)o.i=Int16Array.from([...o.w].map(c=>elA.indexOf(c)+1));return out}
/* CTC: bu adın yazılana uygunluğu (log olasılık) */
function elPuan(S,w){const T=S.length,L=w.length,N=2*L+1;if(T<L)return -1e9;let a=new Float64Array(N).fill(-1e9),b;a[0]=S[0][0];a[1]=S[0][w[0]];
  for(let t=1;t<T;t++){const s=S[t];b=new Float64Array(N).fill(-1e9);const i0=Math.max(0,N-2*(T-t)-1),i1=Math.min(N-1,2*t+1);
    for(let i=i0;i<=i1;i++){let m=a[i];if(i>0&&a[i-1]>m)m=a[i-1];if(i>1&&(i&1)&&w[(i-1)/2]!==w[(i-3)/2]&&a[i-2]>m)m=a[i-2];if(m>-1e8)b[i]=m+((i&1)?s[w[(i-1)/2]]:s[0])}a=b}
  return Math.max(a[N-1],a[N-2])}
/* parcalar: el yazısı parçaları; soz: elSozluk; ek(ad) -> bu satırda beklenen adlara artı puan. Dönen: {ad, guv 0-1, ikinci} */
function elOku(parcalar,H,soz,ek){
  const S=elOlas(parcalar,H),T=S.length;if(T<4)return null;let us=0;for(const s of S){let m=-1e9;for(const v of s)if(v>m)m=v;us+=m}   // en iyi harf yolu
  // uzunluk elemesi: okunan harf sayısının yarısı – iki katı
  const n=parcalar.reduce((a,p)=>a+p.t.replace(/[^\p{L}\d]/gu,"").length,0),en=[];
  for(const o of soz){if(o.w.length<Math.max(2,n*.5)||o.w.length>Math.max(5,n*1.9+2))continue;const p=elPuan(S,o.i);if(p<-1e8)continue;en.push({o,p:p-us,s:p-us+o.on+(ek?ek(o.ad):0)})}
  if(!en.length)return null;en.sort((a,b)=>b.s-a.s);const kk=x=>trBuy(x).normalize("NFD").replace(/[^A-Z0-9]/g,""),b=en[0],bk=kk(b.o.ad),i=en.find(e=>{const k=kk(e.o.ad);return !k.startsWith(bk)&&!bk.startsWith(k)});
  const kal=b.p/Math.max(4,b.o.w.length),fark=i?b.s-i.s:6;   // harf başına kayıp, ikinciyle ara
  const aday=[];for(const e of en){if(b.s-e.s>5||aday.length>7)break;if(!aday.some(x=>x.ad===e.o.ad))aday.push({ad:e.o.ad,fark:b.s-e.s})}
  return {ad:b.o.ad,kal,fark,harf:n,w:b.o.w,ikinci:i?i.o.ad:"",aday,guv:Math.max(0,Math.min(1,1.15+kal*.62))*Math.min(1,.45+fark*.22)}}
/* ---------- sütunların ne olduğu ---------- */
const ROL=[["tol",/\bTOL|TOLERAN|\+ ?\/ ?-|^\+-$|±|TOL ?\(/],["seri",/GRAD|SPRUNG|INCREMENT|\bSERI/],["fark",/DIFF|ADJUST|CORRECT|CHANGE|ABWEICH|DEVIAT|FARK/],
  ["yorum",/COMMENT|REMARK|\bNOTE|BEMERK/],["istenen",/REQUIR|\bSOLL|TARGET|\bNEW\b|REQUEST|APPROV|ISTENEN|\bSPEC|OLMASI/],["olculen",/SAMPLE|RECEIV|ACTUAL|MEASURED|MUSTER|\bIST\b|GEMESS|NUMUNE|\bMADE\b|\bPROTO\b/]];
const rol=t=>{const s=trBuy(t);for(const [r,re] of ROL)if(re.test(s))return r;return ""};
const BASLIK_SOZ=/^(CODE|DIM|POM|POINT|POS|POSITION|DESCRIPTION|BESCHREIBUNG|BEZEICHNUNG|MEASUREMENTS?|MEASURES?|MESSPUNKTE?|MA(SS|ß)E?|MASSTABELLE|SIZES?|GROSSE|OLCU|TOP MEASUREMENTS?|BOTTOM MEASUREMENTS?)\b/;
function baslik(S,F,G){
  const {T}=S,{mh,sutun}=G,x0=sutun[0].a-mh,x1=sutun[sutun.length-1].z+mh;
  const kolda=(t,k)=>t.X>k.a-2&&t.X<k.z+2,kolu=t=>sutun.find(k=>kolda(t,k));
  // aday başlık satırları: ilk satırların kendisi ve üstündekiler
  const ilk=G.sat[0].Y,son=G.sat[G.sat.length-1].Y,ust=T.filter(t=>t.X>x0&&t.X<x1&&t.Y<ilk+Math.max(G.adim*2.6,(son-ilk)*.35)&&t.Y>ilk-Math.max(G.adim*8,mh*14)&&t.h<mh*3.2);
  const sr=[];for(const t of ust.slice().sort((a,b)=>a.Y-b.Y)){const g=sr[sr.length-1];if(g&&t.Y-g.Y<mh*.6){g.n.push(t);g.Y=ort(g.n.map(k=>k.Y))}else sr.push({Y:t.Y,n:[t]})}
  let en=null;
  for(const s of sr){
    const ad=T.filter(t=>t.X<x0+mh&&Math.abs(t.Y-s.Y)<mh*.8&&harfSay(t.t)>=2),adT=ad.map(t=>trBuy(t.t)).join(" "),olcuAd=Math.max(0,...ad.map(t=>F.en(t.t))),bs=ad.some(t=>BASLIK_SOZ.test(trBuy(t.t).replace(/^[^A-Z]+/,"")));
    const L=[];for(const t of s.n){const k=kolu(t);if(!k)continue;const b=beden(t.t);if(b)L.push({t,k,b})}
    const basili=Math.max(0,...ad.filter(t=>t.c>.95).map(t=>F.en(t.t)));
    const h=L.filter(o=>o.b.tur==="h"||o.b.on),n=L.filter(o=>o.b.tur==="n"&&!o.b.on).sort((a,b)=>a.t.X-b.t.X);let sec=h;
    if(!h.length&&n.length&&(bs||basili<.8||s.n.some(t=>!t.sy&&rol(t.t)))){const v=n.map(o=>o.b.sira),dz=n.length>=3?diziUydur(n.map(o=>[sutun.indexOf(o.k),o.b.sira])):null;
      if(dz&&dz.n>=3){ // aradaki okunamayan bedenler de bulunur
        sec=n.filter(o=>o.b.sira===dz.b+dz.d*sutun.indexOf(o.k));const i0=Math.min(...sec.map(o=>sutun.indexOf(o.k))),i1=Math.max(...n.map(o=>sutun.indexOf(o.k)));
        for(let i=i0;i<=i1;i++)if(!sec.some(o=>o.k===sutun[i]))sec.push({k:sutun[i],t:{c:0,X:sutun[i].X},b:{l:String(dz.b+dz.d*i),sira:dz.b+dz.d*i,tur:"n",on:"",tahmin:1}})}
      else if(n.length>=2?sayiDizisi(v):(sutun.length===1||bs)&&v[0]>=2&&v[0]<=64&&v[0]%2===0)sec=n}
    const roller=s.n.filter(t=>kolu(t)&&!t.sy&&rol(t.t)).length;
    const adim1=sec===n&&n.length>=3&&!bs&&!roller&&diziUydur(n.map(o=>[sutun.indexOf(o.k),o.b.sira]));if(adim1&&adim1.d===1)continue;   // 58 59 60 61: ölçü satırı da olabilir
    const p=sec.length*2+roller+(bs?1:0)-(s.Y>ilk+mh*.5?.6:0);if((sec.length||roller)&&(!en||p>en.p+.01))en={p,Y:s.Y,sec,bs,s};
  }
  G.bas=en;
  // başlık satırı ve üstündekiler ölçü satırı değildir
  if(en&&en.sec.length)G.sat=G.sat.filter(s=>s.Y>en.Y+mh*.5);
  const ilk2=G.sat.length?G.sat[0].Y:ilk;
  for(const k of sutun){k.bed=null;const o=en&&en.sec.filter(o=>o.k===k).sort((a,b)=>b.t.c-a.t.c)[0];if(o)k.bed=o.b;
    // başlık yazısı: sütunun üstünde, ilk satıra kadar olan, bu sütuna sığan yazılar
    const y=T.filter(t=>kolda(t,k)&&t.X1-t.X0<(k.z-k.a)*1.35&&t.Y<ilk2-mh*.5&&t.Y>(en?en.Y:ilk2)-G.adim*2.2&&!t.sy).sort((a,b)=>a.Y-b.Y||a.X-b.X);
    k.yazi=y.map(t=>t.t).join(" ");k.rol=k.bed?(rol(k.yazi)==="tol"?"tol":"beden"):rol(k.yazi)}
  // okunamayan beden: iki yanındaki belliyse arası doldurulur (XS ? M → S; 36 ? 40 → 38)
  const bs=sutun.filter(k=>k.rol==="beden"),kb=sutun.map((k,i)=>i);
  for(let i=0;i<sutun.length;i++){const k=sutun[i];if(k.rol)continue;const p=sutun.slice(0,i).reverse().find(q=>q.rol==="beden"),q=sutun.slice(i+1).find(q=>q.rol==="beden");
    if(p&&q&&sutun.indexOf(q)-sutun.indexOf(p)===2&&p.bed.tur===q.bed.tur){if(p.bed.tur==="h"&&q.bed.sira-p.bed.sira===2)k.bed={l:BH[p.bed.sira+1],sira:p.bed.sira+1,tur:"h",on:"",tahmin:1};
      else if(p.bed.tur==="n"&&(q.bed.sira-p.bed.sira)%2===0)k.bed={l:String((p.bed.sira+q.bed.sira)/2),sira:(p.bed.sira+q.bed.sira)/2,tur:"n",on:"",tahmin:1};if(k.bed)k.rol="beden"}}
  icerikRol(G);
}
/* başlıksız sütun: hep küçük sayılar (0,5 / 1) ve yanında beden sütunları varsa tolerans */
function icerikRol(G){const {sutun}=G;
  for(const k of sutun)if(!k.rol&&sutun.length>1){const v=k.n.filter(t=>G.sat.includes(t.s)).map(t=>t.sy);if(v.length>=3&&v.every(s=>s.v<=2)&&new Set(v.map(s=>s.v)).size<=4&&sutun.some(q=>q!==k&&q.rol==="beden"))k.rol="tol"}
}
return {murekkep,cizgiBul,tabloCizgi,bol,kutu,coz,geri,kutuAra,kutuSerit,rakamCoz,adaylar,seriSec,sayilar,bantlar,baslikOku,enParca,kuyruk,BASLIK_SOZ,numune,elSozluk,elOku,adlar,elAyir,harfRenk,sayi,beden,sayiDizisi,diziUydur,harfSay,trBuy,yer,ort,orta};
})();
