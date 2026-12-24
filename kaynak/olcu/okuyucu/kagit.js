/* ---------- kağıdı oku ----------
   Kağıda önce bakılır: yazılar nerede, kağıt düz mü, tablonun satırları ve sütunları nasıl (tablo.js). Sonra anlaşılan tabloya
   göre okunur ve satırlar kurulur: ölçü adı, Türkçesi (sözlükten, kağıttaki baskıdan ya da el yazısından), numune bedeninin
   ölçüsü; öteki bedenlerin ölçüleri de saklanır (r.kag) ki beden değiştirilince kağıttaki o sütun gelsin. */
const KAGIT=(()=>{
const hyp=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),{ort,orta,harfSay,trBuy}=TABLO;
const nefes=()=>new Promise(r=>setTimeout(r));   // ekran donmasın

/* ölçü adı, Türkçe ad ve ölçü aralığı puanları (sözlükten); her okumada yeniden kurulur, çünkü sözlük öğrenerek değişir */
const KOD_ON=/^\s*(?:\(?\d{1,2}\s*[.):]\s*|[A-Za-z]{1,2}\d{0,2}\s*[.):]\s*|[A-Z]{1,3}\s?\d{1,3}\s+|\d{1,2}\s+(?=[A-Za-zÄÖÜÇĞİŞ]{3}))(?=[^A-Za-z]*[A-Za-z]{2})/;
function sozluk(){
  // hangi kelime İngilizce/Almanca, hangisi Türkçe: eski tablolarda iki yanı karışık yazılmış satırlar da var, çok geçtiği taraf sayılır
  const TW=new Map(),ek=(x,n)=>{for(const w of trKat(x).split(" "))if(w.length>=2)TW.set(w,(TW.get(w)||0)+n)};
  for(const [,e] of DICT)ek(e.tr,e.n||1);for(const [k,v] of Object.entries(TREN))ek(k,v.reduce((a,x)=>a+x[1],0));
  const trS=w=>TW.get(w)||0,enS=w=>VOCAB.get(w)||VOCAB.get(normEn(w))||0,enMi=w=>enS(w)>0&&enS(w)>=trS(w)*.34,KL=[...TW.keys()].filter(w=>trS(w)>=enS(w)*.34),K=new Set(KL);
  const kM=new Map(),enKel=w=>{let v=kM.get(w);if(v===undefined)kM.set(w,v=enMi(w)||(w.length>=4&&!K.has(w)&&enMi(fixTokens(w))));return v};
  const L0=new Map(),bak=s=>{let r=L0.get(s);if(!r)L0.set(s,r=lookup0(s));return r};
  const tM=new Map(),tr=s=>{s=String(s||"");let p=tM.get(s);if(p===undefined){const w=trKat(s).split(" ").map(x=>x.replace(/^\d+(?=[A-Z]{3})/,"")).filter(x=>(x.length>=3||/^(?:ON|EN|AG|IC|UC)$/.test(x))&&/[A-Z]/.test(x));p=0;
      if(w.length&&w.join("").length>=3)p=w.filter(x=>K.has(x)||(x.length>=5&&!enMi(x)&&KL.some(y=>Math.abs(y.length-x.length)<=1&&lev(x,y)<=1))).length/w.length;tM.set(s,p)}return p};
  const en1=s=>{const t=s.replace(/^[^A-Za-zÇĞİÖŞÜçğıöşüÄÖÜäöüß0-9(]+/,"");if((t.match(/[A-Za-z]/g)||[]).length<3)return 0;
    const w=normEn(t).replace(/[^A-ZÄÖÜ ]/g," ").split(/\s+/).filter(x=>x.length>=3),pay=w.length?w.filter(enKel).length/w.length:0;if(w.length&&!pay&&tr(t)>=.99)return 0;   // Türkçe ad
    const r=bak(t);return r.status==="ok"?1:r.status==="chk"?.8:.6*pay};
  const eM=new Map(),en=s=>{s=String(s||"");let p=eM.get(s);if(p===undefined){p=en1(s);if(p<1&&KOD_ON.test(s))p=Math.max(p,en1(s.replace(KOD_ON,"")));eM.set(s,p)}return p};
  const pM=new Map(),tip=(ad,v)=>{let t=pM.get(ad);if(t===undefined){const r=bak(ad),g=r.status==="ok"?1:r.status==="chk"&&(r.skor||0)>=.9?.6:0,u=g?TYP.get(normEn(r.en)):null;t=u?[u[0],u[1],g]:null;pM.set(ad,t)}
      if(!t)return 0;const [a,b,g]=t;return (v>=a*.8&&v<=b*1.2?.35:v>=a*.6&&v<=b*1.5?.1:-.5)*g};
  return {en,tr,tip,bak,enKel};
}
/* el yazısı sözlüğü: eski tablolarda ve şablonlarda geçen Türkçe ölçü adları */
let ELS=null,ELS_N="";
function elSoz(){const no=DICT.size+"_"+Object.keys(MEM.tr).length;if(ELS&&ELS_N===no)return ELS;const L=[],V=new Map(),ek=(t,n)=>{if(!t)return;const k=trKat(t),o=V.get(k);if(o)o.n+=n;else{const y={t,n};V.set(k,y);L.push(y)}};
  for(const t of TPL)ek(t.tr,60);for(const [,e] of DICT)ek(e.tr,Math.min(400,e.n||1));for(const v of Object.values(MEM.tr))ek(v,3);for(const [k,v] of Object.entries(TREN))ek(k,v.reduce((a,x)=>a+x[1],0));
  ELS_N=no;return ELS=TABLO.elSozluk(L)}

/* ---------- kağıt düz mü ----------
   Yazı kutuları dikeyse kağıt yan taranmıştır. Ters mi: birkaç yazı okunur; ters yazıyı motor güvensiz okur (düz >= 0,9, ters <= 0,78) */
const guven=O=>{let a=0,n=0;for(const o of O){const h=harfCoz(o);a+=h.c*h.t.length;n+=h.t.length}return n>=8?a/n:0};
async function yonCoz(c,B){
  const olc=B=>B.map(b=>({b,w:hyp(b.q[0],b.q[1]),h:hyp(b.q[0],b.q[3])}));let L=olc(B),ya=0,di=0,yan=false;
  for(const k of L){if(k.w>k.h*2.2)ya+=k.w;else if(k.h>k.w*2.2)di+=k.h}
  if(di>ya*1.6&&di>c.width*.5){yan=true;c=cevir(c,90);B=await yaziBul(c,1600);L=olc(B)}
  const R=resim(c),A=L.filter(k=>k.w>k.h*2.2&&k.w<k.h*8&&k.b.p>.65).sort((a,b)=>b.b.p-a.b.p),n=Math.min(8,A.length),S=[];for(let i=0;i<n;i++)S.push(A[Math.floor(i*A.length/n)].b.q);
  let ters=false;if(n>=3){const d=guven(await seritOku(S.map(q=>serit(R,q))));if(d<.87){const t=guven(await seritOku(S.map(q=>serit(R,[q[2],q[3],q[0],q[1]]))));ters=t>d+.06}}
  if(ters){const {width:W,height:H}=c;c=cevir(c,180);B=B.map(b=>({p:b.p,q:[b.q[2],b.q[3],b.q[0],b.q[1]].map(([x,y])=>[W-x,H-y])}))}
  return {c,B,yon:yan?(ters?270:90):ters?180:0};
}
const resim=c=>({W:c.width,H:c.height,d:c.getContext("2d",{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data});
/* eğik sayfayı düzelt; yazı kutuları da aynı açıyla döner */
function duzelt(c,B){const a=egimBul(c);if(Math.abs(a)<.05)return {c,B};const r=-a*Math.PI/180,s=Math.sin(r),k=Math.cos(r),W=c.width,H=c.height;
  return {c:dondur(c,-a),B:B.map(b=>({p:b.p,q:b.q.map(([x,y])=>[W/2+(x-W/2)*k-(y-H/2)*s,H/2+(x-W/2)*s+(y-H/2)*k])}))}}

/* ---------- model ve kumaş ----------
   Etiket ve değeri: "ARTICLE: | PALOMA", "Quality:" ve altında "95% cotton…", "COMPOSITION: 100% Cotton slub". Etiket yoksa
   kumaş "%"li yazıdan, model tek başına duran büyük harfli addan bulunur. */
const ETIKET=[["art",/^ac?r?ti[ck](?:le|el)\b[^:]*[:.]?$|^artikel\b[^:]*[:.]?$/i],["stil",/^(?:style|model|modell)\s*-?(?:name|bezeichnung)?\s*[:.]$|^(?:style\s?name|modellname)\b[:.]?$/i],["no",/^(?:style|model|modell|art|ref)\s*[.-]?\s*(?:no|nr|number|ref|code)?\s*[.:]+$|^style n(?:o|umber)\b[^:]*:?$/i],
  ["tanim",/^(?:description|beschreibung)\s*[:.]$/i],["kalip",/^(?:pattern reference|base)\s*[:.]$/i],
  ["kumas",/^(?:quality|qualit[äa]t|composition|zusammensetzung|material|fabric composition|content)\s*[:.]?$/i],["kumas2",/^(?:fabric|stoff|shell|main fabric)\s*[:.]$/i],
  ["baska",/^(?:season|saison|supplier|lieferant|colou?r|farbe|sizes?|gr[öo](?:ss|ß)en?|program|date|datum|tarih|customer|kunde|weight|gewicht|sample|muster|pattern|comments?|modify on|supplier code|cut direction|fabric supplier[^:]*|fabric number|pcs[^:]*|sketch|kollektion)\s*[:.]?$/i]];
const MODEL_DEGIL=new Set("LADIES LADY MENS WOMENS WOMAN GIRLS BOYS BASIC JERSEY SINGLE DRESS SHIRT TSHIRT TOP PYJAMA PYJAMAS NIGHTSHIRT SKIRT PANTS TROUSERS BLOUSE LONGSLEEVE SHORT LONG SLEEVE REPEAT DEVELOPMENT SUPPLIER SAMPLE COLLECTION KOLLEKTION SKETCH FINAL REPORT RAPOR TEKSTIL TEXTILE MEASUREMENTS MEASUREMENT MEASURES SPECIFICATION PRODUCTION GARMENT SHEET ONAYLI SIZE SIZES STYLE TARIH DATE SEASON SPRING SUMMER AUTUMN WINTER COMMENT COMMENTS COLOUR COLOR QUALITY ARTICLE CUSTOMER PROGRAM TOLERANCE TOLERANCES DESCRIPTION OLCU TABLOSU LTD STI SAN TIC KONFEKSIYON WITH AND THE NEW OLD GMBH FITTING POSITION REQUIRED IMPROVEMENTS POM DIM TOL CODE REF GRADING UST ALT JERSEYSHIRT NIGHTDRESS CARDIGAN HOODIE SWEATSHIRT LEGGINGS TUNIC TUNIK KLEID HOSE BLUSE ROCK DAMEN HERREN".split(" "));
function kagitBilgi(S,G,y1){
  const T=S.T.filter(t=>t.Y<y1&&t.t.trim()&&t.c>.5),h=orta(T.map(t=>t.h))||30,E=[];
  const tur=x=>{x=x.trim().replace(/^\d{1,2}\s*[.)]\s*/,"");for(const [k,re] of ETIKET)if(re.test(x))return k;return ""};
  for(const t of T){let k=tur(t.t),d="";if(!k){const m=t.t.match(/^(.{2,28}?[:;])\s*(.+)$/);if(m){k=tur(m[1].replace(";",":"));d=m[2]}}if(k)E.push({k,t,d:d.trim()})}
  const et=new Set(E.map(e=>e.t));
  for(const e of E){if(e.d)continue;const t=e.t;
    // aynı satırda, bir sonraki etiketten önce; yoksa hemen altında
    const sag=T.filter(o=>o!==t&&Math.abs(o.Y-t.Y)<h*.6&&o.X0>t.X1-h*.5).sort((a,b)=>a.X0-b.X0)[0];
    const alt=T.filter(o=>o!==t&&!et.has(o)&&o.Y>t.Y+h*.5&&o.Y<t.Y+h*2.9&&(Math.abs(o.X0-t.X0)<h*1.5||(o.X>t.X0&&o.X<t.X1))).sort((a,b)=>a.Y-b.Y)[0];
    // değerler etiketlerin altındaysa (yan yana birkaç etiket, hiçbirinin sağında değer yok) altındaki alınır
    if(sag&&!et.has(sag)&&(!alt||sag.X0-t.X1<h*9))e.d=sag.t;else if(alt)e.d=alt.t;e.v=e.d}
  const deger=(...k)=>E.filter(e=>k.includes(e.k)&&e.d).map(e=>e.d);
  // kumaş: etiketli değer ("%" varsa öncelikli), yoksa "95% cotton 5% elastane" gibi duran yazı
  const yuz=x=>/\d\s*%\s*\p{L}{3}/u.test(x),Q=deger("kumas").concat(deger("kumas2").filter(yuz));
  let qual=Q.find(yuz)||T.filter(t=>yuz(t.t)&&t.t.length<90).map(t=>t.t.replace(/^[^:]{3,20}:\s*/,""))[0]||Q.find(x=>harfSay(x)>=4&&!TABLO.BASLIK_SOZ.test(trBuy(x)))||"";
  const baska=new Set(E.filter(e=>e.k==="baska"&&e.d).flatMap(e=>trKat(e.d).split(" ")));
  // model adı: harfli ilk kelime ("Paloma Repeat" -> PALOMA), numaralı modelde numara ("25-048")
  const musteri=new Set((typeof CUSTS!=="undefined"?CUSTS:[]).flatMap(c=>trKat(c.name).split(" ")).filter(x=>x.length>2));
  const ad=(x,kod)=>{for(const w of String(x).replace(/["“”]/g," ").split(/[\s,;:/]+/)){const u=artUp(w.replace(/[^\p{L}\p{N}\-]/gu,"").replace(/^-+|-+$/g,""));if(/[A-ZÇĞİÖŞÜ]{2}/.test(u)&&!/^\d/.test(u)){if(!MODEL_DEGIL.has(u)&&!musteri.has(u))return u.replace(/[^A-ZÇĞİÖŞÜÄ\-]/g,"").replace(/^-+|-+$/g,"")}else if(kod&&/^\d[\dA-Z]*(?:-[\dA-Z]+)+$/.test(u)&&!/^\d{1,2}-\d{1,2}-\d{2,4}$/.test(u))return u}return ""};
  const ilk=(L,kod)=>{for(const x of L){const a=ad(x,kod);if(a&&!VOCAB.has(a))return a}return ""};
  // açıklamada model adı en baştadır ("PALOMA Short sleeve…"); "Ladies Jersey…" model değildir
  const ilkK=L=>{for(const x of L){const a=ad(String(x).trim().split(/\s+/)[0]||"",false);if(a&&!VOCAB.has(a))return a}return ""};
  let art=ilk(deger("art"),false)||ilk(deger("stil"),false)||ilkK(deger("kalip"))||ilkK(deger("tanim"))||ilk(deger("art","stil"),true)||deger("no").map(x=>ad(x.replace(/^[\d\s./]+-?/,""),false)).find(a=>a&&a.length>=4&&!VOCAB.has(a))||"";
  const kodlu=T.map(t=>t.t.trim()).find(x=>/^\d{2,4}-\d{2,4}(?:-\d{2,5})?$/.test(x)&&/\d{3}/.test(x)&&!/^\d{1,2}-\d{1,2}-\d{2,4}$/.test(x))||"";
  if(!art)art=kodlu;   // numaralı model: "1126-1026", "25-002"
  if(!art){ // tek başına duran büyük harfli ad: en çok geçen, sonra en iri
    const M=new Map();for(const t of T){if(et.has(t)||t.c<.9)continue;const w=t.t.trim();if(!/^[A-ZÇĞİÖŞÜ][A-ZÇĞİÖŞÜ\-]{2,14}$/.test(w))continue;const a=artUp(w);if(MODEL_DEGIL.has(a)||musteri.has(a)||baska.has(trKat(a))||VOCAB.has(a)||K_BEDEN.test(a))continue;const o=M.get(a)||{a,n:0,h:0};o.n++;o.h=Math.max(o.h,t.h);M.set(a,o)}
    const L=[...M.values()].sort((a,b)=>b.n-a.n||b.h-a.h);if(L.length&&(L[0].n>1||L[0].h>=h*.9))art=L[0].a}
  if(!art)art=ilk(deger("no"),true);
  return {art,qual:normQual(qual),qualRaw:qual};
}
const K_BEDEN=/^(?:X{0,3}S|M|X{0,3}L|\dXL)$/;

/* ---------- satırlar ---------- */
/* satırın kağıttaki yeri (piksel): [üst, alt] */
function satirYer(G,s,xa,xz){const [,a1]=TABLO.geri(G,xa,s.a),[,a2]=TABLO.geri(G,xz,s.a),[,z1]=TABLO.geri(G,xa,s.z),[,z2]=TABLO.geri(G,xz,s.z);return [Math.max(0,Math.min(a1,a2)),Math.max(z1,z2)]}
/* satırın görüntüsü: adından numune ölçüsüne kadar (src: sayfa, kanvas ya da resim) */
function satirResmi(src,x0,x1,y0,y1){const W=src.naturalWidth||src.width,H=src.naturalHeight||src.height,p=Math.max(2,(y1-y0)*.05),sx=Math.max(0,x0),sy=Math.max(0,y0-p),sw=Math.min(W,x1)-sx,sh=Math.min(H-sy,y1-y0+2*p);if(sw<8||sh<6)return null;
  const c=document.createElement("canvas"),k=Math.min(1,760/sw);c.width=Math.max(1,Math.round(sw*k));c.height=Math.max(1,Math.round(sh*k));const g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.82)}
/* ölçü kutusunun görüntüsü (elle düzeltilen sayı deftere bununla gider) */
function hucreResmi(src,q,W,H){const p=Math.max(3,(q.b-q.a)*H*.1),sx=Math.max(0,q.x0*W-p),sy=Math.max(0,q.a*H-p),sw=Math.min(W-sx,(q.x1-q.x0)*W+2*p),sh=Math.min(H-sy,(q.b-q.a)*H+2*p);if(sw<8||sh<8)return null;
  const c=document.createElement("canvas"),k=Math.min(1,600/sw);c.width=Math.round(sw*k);c.height=Math.round(sh*k);c.getContext("2d").drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.85)}
/* baskıdaki adın sözlükteki karşılığı: başındaki kod/numara, sonuna karışan yazı denenerek en iyi okunuş */
const kelimeler=x=>trBuy(x).split(/[^A-ZÄÖÜ]+/).filter(w=>w.length>=3);
function adTemizle(F,x){
  x=kopukBirlestir(x.replace(/\b(HSP|HPS)(?=or\b)/gi,"$1 ")).replace(/^[\s\-–—|.,:;*•]+|[\s|:;,\-–—]+$/g,"");
  if(F.bak(x).status==="ok")return x;
  // "1/2" başındaki 1 kaybolmuş ("/2 waist"); el yazısındaki 1/2 ("112") baskının sonuna yapışmış
  if(/^\/?2\s+(?=[A-Za-z]{3})/.test(x)&&F.en(x.replace(/^\/?2\s+/,""))>=.5)x=x.replace(/^\/?2\s+/,"1/2 ");
  if(/^1\/2\b/.test(x))x=x.replace(/\s+(?:112|1\/2|l12|1l2|12)$/i,"");
  // sondaki tek tük harfler ("Inside Leg 4", "…sleeve l", "…seam L e"): el yazısının kırıntısı
  let w=x.split(/\s+/),atti=false;while(w.length>1){const k=w[w.length-1],h=harfSay(k);if((h>0&&h<=2&&!/^(?:cm|cms|mm|cb|cf|\d+\s?cm\)?|a\/h|[^A-Za-z]*\d.*)$/i.test(k)&&!/[)"”]$/.test(k))||(atti&&h===0)){w.pop();atti=atti||h>0}else break}
  return harfSay(w.join(" "))>=4?w.join(" "):x}
function adBak(F,en,tr){let b=null;const dene=x=>{if(harfSay(x)<2)return;const r=F.bak(x),p=r.status==="ok"?3:r.status==="chk"?2+(r.skor||.78)*.5:F.en(x);if(!b||p>b.p+.05)b={x,p}};
  en=adTemizle(F,en);if(KOD_ON.test(en))dene(en.replace(KOD_ON,""));dene(en);if(!b)return null;
  // sona karışmış anlamsız kelimeler atılınca sözlükte tam karşılığı çıkıyorsa ("Collar height at mid back AMa"), işaretli
  if(b.p<3){const w=b.x.split(/\s+/);for(let c=1;c<=3&&w.length-c>=2;c++){const at=w.slice(-c);if(at.some(x=>/[()]/.test(x)||kelimeler(x).some(F.enKel)))break;const x=w.slice(0,-c).join(" ");
      if(at.some(y=>harfSay(y)>=3)&&F.bak(x).status==="ok")return {x,lk:{...lookup(x,tr),status:"chk"}}}}
  return {x:b.x,lk:lookup(b.x,tr)}}
/* üstünden yazı geçen baskı kelime ortasından bölünmüş okunabilir: "Shoul der leng th" */
function kopukBirlestir(x){const w=String(x||"").split(/\s+/),kat=k=>trBuy(k).replace(/[^A-Z]/g,"");for(let i=0;i+1<w.length;i++){const a=kat(w[i]),b=kat(w[i+1]);if(a.length<2||b.length<2||a.length+b.length<5||(VOCAB.has(a)&&VOCAB.has(b)))continue;if((VOCAB.get(fixTokens(a+b))||0)>=3&&!/[^A-Za-z]$/.test(w[i]))w.splice(i,2,w[i]+w[i+1])}return w.join(" ")}
const ayniAd=(a,b)=>{const s=x=>trKat(x).replace(/\d+ ?CM\b|\b\d+\b/g," ").replace(/\s+/g," ").trim(),x=s(a),y=s(b);return !!x&&!!y&&(x.replace(/ /g,"")===y.replace(/ /g,"")||x.startsWith(y+" ")||y.startsWith(x+" "))};

/* 1) kağıda bak: yazıların yeri, yön, eğrilik, çizgiler ve her yazının okunuşu */
async function bak(canvas){
  const sr={};let ts=performance.now();const z=k=>{const t=performance.now();sr[k]=Math.round(t-ts);ts=t};
  setProg(.05,"Kağıda bakılıyor…");
  let B=await yaziBul(canvas,1600);z("bul");
  setProg(.2,"Kağıdın yönüne bakılıyor…");
  const yn=await yonCoz(canvas,B);z("yon");
  const d=duzelt(yn.c,yn.B),src=d.c;B=d.B;const R=resim(src);await nefes();
  setProg(.25,"Tablonun satırlarına, sütunlarına bakılıyor…");await nefes();
  TABLO.murekkep(R);const C=TABLO.tabloCizgi(TABLO.cizgiBul(R,false),TABLO.cizgiBul(R,true),R.W,R.H);await nefes();
  const T=TABLO.bol(B,C.d,R),S={R,Y:C.y,D:C.d,T};z("cizgi");
  const O=await seritOku(T.map(k=>serit(R,k.q)),p=>setProg(.28+p*.5,"Kağıt okunuyor… %"+Math.round(p*100)));
  T.forEach((k,i)=>{const h=harfCoz(O[i]);k.t=h.t;k.c=h.c;k.ch=h.h;k.o=O[i]});z("oku");
  return {S,src,yon:yn.yon,sr};
}
/* 2) tabloyu anla, satırları kur. Sayfada birden çok tablo olabilir (üstte bluz, altta pantolon): en güçlüsünden başlanır,
   kalan yazılarda yeniden aranır */
async function coz(o,base,onceki){
  const {S,src,sr}=o,{T}=S;let ts=performance.now();const z=k=>{const t=performance.now();sr[k]=(sr[k]||0)+Math.round(t-ts);ts=t};
  const F=sozluk(),son={rows:[],info:{art:"",qual:"",qualRaw:""},sizeLbl:null,img:"",yon:o.yon,sure:sr,neden:""},tablolar=[];
  let kalan=T;
  for(let tur=0;tur<4;tur++){
    const S1={...S,T:kalan},G=TABLO.coz(S1,F);if(!tur)window.__kagit={S,G,F,src,sr};
    if(G.hata){if(tur)break;son.neden=G.hata;for(const t of T)if(t.Y==null){t.X=t.cx;t.Y=t.cy;t.X0=t.x0;t.X1=t.x1}son.info=kagitBilgi(S,G,src.height);return son}
    if(tur){const L=G.devrik?G.olcu.map(o=>o.p):G.sat.map(s=>s.p),n=L.filter(p=>p>=.8).length;if(n<3||n<L.length*.6)break}
    const r=G.devrik?devrikSatirlar(F,G,src,onceki):await satirlar(S1,F,G,src,onceki,z);r.Y=G.devrik?Math.min(...G.olcu.flatMap(o=>o.ust.map(t=>t.Y))):r.ust;tablolar.push(r);
    if(!onceki&&r.sizeLbl)onceki={l:r.sizeLbl};
    const [x0,x1,y0,y1]=r.alan,n=kalan.length;kalan=kalan.filter(t=>!(t.Y>=y0&&t.Y<=y1&&t.X>=x0&&t.X<=x1));if(kalan.length===n)break}
  const ana=tablolar[0];Object.assign(son,{sizeLbl:ana.sizeLbl,bedenler:ana.bedenler,beden:ana.beden,bosAd:tablolar.flatMap(t=>t.bosAd||[])});
  tablolar.sort((a,b)=>a.Y-b.Y);let i=0;for(const t of tablolar)for(const r of t.rows){r.paperIdx=base+i++;son.rows.push(newRow(r))}
  son.info=kagitBilgi(S,ana.G,tablolar[0].Y);z("satir");
  return son;
}
async function satirlar(S,F,G,src,onceki,z){
  const pg=0,W=src.width,H=src.height,y4=v=>Math.round(v*1e4)/1e4,son={rows:[],bosAd:[],G};
  setProg(.8,"Ölçüler kontrol ediliyor…");await nefes();
  const A={serit,oku:seritOku,coz:harfCoz,harf:HARFLER};
  son.ust=G.sat[0].a;
  await TABLO.baslikOku(S,F,G,A);TABLO.adlar(S,F,G);
  const K=G.sutun.filter(k=>!k.rol||["beden","istenen","olculen"].includes(k.rol));
  await TABLO.sayilar(S,G,K,A,F);
  let N=TABLO.numune(S,G);const bed=G.sutun.filter(k=>k.rol==="beden");
  // sayfanın ikinci tablosu, ikinci sayfa: ilkinde bulunan numune bedeni
  if(onceki&&onceki.l&&N.neden!=="boyalı"){const k=bed.find(k=>nSz(k.bed.l)===nSz(onceki.l));if(k&&k!==N.k)N={k,sure:true,neden:"önceki"}}
  z("olcu");setProg(.93,"El yazısına bakılıyor…");await nefes();
  const M=N.k.son||N.k,nb=N.k.bed?nSz(N.k.bed.l):"",uc=G.sat.flatMap(s=>s.h?s.h.flatMap(h=>h.b.concat(h.e)):[]);
  const xSol=Math.min(...uc.map(p=>p.x0),M.a)-G.mh*.6,xSag=G.sag?Math.max(...uc.map(p=>p.x1),M.z)+G.mh*.4:M.z;
  const sozEl=G.sat.some(s=>s.elP&&s.elP.length)?elSoz():null;
  for(let i=0;i<G.sat.length;i++){const s=G.sat[i],h=s.kutu&&s.kutu.get(M);
    const [y0,y1]=satirYer(G,s,G.sag?M.a:xSol,G.sag?xSag:M.z),[mx0]=TABLO.geri(G,M.a,s.Y),[mx1]=TABLO.geri(G,M.z,s.Y),[sx0]=TABLO.geri(G,G.sag?M.a-G.mh*.3:xSol,s.Y),[sx1]=TABLO.geri(G,xSag,s.Y);
    const ham=[s.en,s.trBaski].filter(x=>x).join(" ")||s.elYazi||s.diger;
    // hiçbir bedende ölçüsü olmayan satır: kağıtta kutuları boşsa (bu modelde olmayan ölçü, bölüm başlığı, dikiş notu) tabloya alınmaz,
    // sayısı söylenir; kutusunda yazı ("pls adjust") ya da okunamayan sayı varsa ve adı bir ölçü adıysa alınır
    const taninan=F.en(s.en)>=.8||F.tr(s.trBaski)>=.8,ist=G.sutun.filter(k=>bed.length?k.rol==="beden"||k===M:K.includes(k)).map(k=>s.kutu&&s.kutu.get(k)).filter(q=>q);
    // boş kutuların üstünden geçen çizgi, tik: tek rakam (0, 1, 7…) gibi okunur, ölçü sayılmaz
    const cizik=q=>q.yeniden&&(/^[017]$/.test(q.v)||(q.guv<.86&&String(q.v).length===1));
    if(ist.length>2&&(s.en||s.trBaski||!(s.elP&&s.elP.length))){const d=ist.filter(q=>q.v!=null&&!cizik(q));if(!d.length||(d.length<=ist.length*.3&&!(s.elP&&s.elP.length)&&d.every(q=>q.yeniden&&q.guv<.86)))for(const q of ist)if(q.yeniden||q.v==null){q.v=null;q.dolu=false;q.ic=[]}}
    if(!ist.some(q=>q.v!=null&&(!s.bos||q.guv>=.6))||(s.bos&&harfSay(ham)<3)){
      if(!taninan||!ist.some(q=>q.dolu||q.yazi||q.ic.length)){if(taninan&&!TABLO.BASLIK_SOZ.test(trBuy(s.en).replace(/^[^A-Z]+/,"")))son.bosAd.push(s.en||s.trBaski);if(s.bos||taninan)continue}}
    else if(s.bos&&!taninan&&!(s.elP&&s.elP.length)&&F.en(s.en)<.5)continue;
    const deger=h&&h.v!=null?h.v:"",dolu=G.sutun.some(k=>{const q=s.kutu&&s.kutu.get(k);return q&&q.v!=null});
    if(!ham&&!dolu)continue;
    if(ham&&isIgnored(ham))continue;
    const r=satir(F,s,h,sozEl);if(!r)continue;
    // yalnız benzerine eşlenmiş ad ve ölçü o ölçünün her zamanki aralığının çok dışında ("Cuff tab width" 2,3 ≠ CUFF WIDTH): başka bir ölçüdür
    if(r.status==="chk"&&!r.elden&&r.skor&&r.skor<.9&&typeof deger==="number"&&!plaus(r.en,deger).ok)Object.assign(r,{en:fixTokens(normEn(r.orig)),tr:s.trBaski?up(s.trBaski):"",trOto:false,grp:grupBul(s.diger),after:"",status:"new"});
    // öteki bedenlerin ölçüleri (yalnız beden değiştirilince kullanılır, Excel'e yazılmaz): [ölçü, şüpheli, kutunun yeri]
    if(bed.length>1&&nb){r.kag={};for(const k of bed){const c=k.son||k,q=s.kutu.get(c);if(q&&(q.v!=null||q.dolu))r.kag[nSz(k.bed.l)]=[q.v??"",q.v!=null&&supheli(r,q)?1:0,y4(TABLO.geri(G,c.a,s.Y)[0]/W),y4(TABLO.geri(G,c.z,s.Y)[0]/W)]}}
    r.m=deger;r.mOku=deger;r.mChk=deger!==""&&supheli(r,h);
    r.yer={pg,a:y4(y0/H),b:y4(y1/H),sx:y4(sx0/W),x0:y4(mx0/W),x1:y4(mx1/W)};if(G.sag)r.yer.sz=y4(sx1/W);r.mImg=hucreResmi(src,r.yer,W,H);r.snip=satirResmi(src,sx0,sx1,y0,y1);
    r.hw=s.elP&&s.elP.length||r.status==="unread"?hiCrop(src,y0,y1,mx1):null;if(r.status==="unread")r.wasUnread=true;
    son.rows.push(r)}
  const sn=G.sat[G.sat.length-1],gen=G.sutun[G.sutun.length-1].z;
  return Object.assign(son,{sizeLbl:N.k.bed?N.k.bed.l:N.l||null,bedenler:bed.map(k=>k.bed.l),beden:N,alan:[xSol-G.mh,Math.max(gen,xSag)+G.mh,(G.bas&&G.bas.sec.length?G.bas.Y:son.ust)-G.mh,sn.z+G.mh*.3]})}
/* yan duran tablo (adlar üstte, bedenler solda): her sütun bir ölçü */
function devrikSatirlar(F,G,src,onceki){
  const W=src.width,H=src.height,y4=v=>Math.round(v*1e4)/1e4,{mh}=G,B=G.satB,l=b=>b.bed?nSz(b.bed.l):"",bl=B.filter(b=>b.bed);
  let n=bl.length>1?null:B[0],sure=true,neden="tek";if(!n&&onceki)n=bl.find(b=>l(b)===nSz(onceki.l));if(!n){sure=false;neden="varsayım";n=["M","38","40","36","S"].map(x=>bl.find(b=>l(b)===x)).find(x=>x)||bl[bl.length>>1]}
  const rows=[];for(const o of G.olcu){const bul=b=>o.n.find(t=>t.s===b.s),t=bul(n);const r=satir(F,{en:o.en,trBaski:"",elP:[],h:null},null,null);if(!r||r.status==="unread"&&!t)continue;
    const kt=t=>t.c<.9?1:0,yk=t=>[Math.max(0,t.cy-mh*.8),t.cy+mh*.8];r.kag={};for(const b of bl){const q=bul(b);if(q)r.kag[l(b)]=[q.sy.v,kt(q)]}
    r.m=t?t.sy.v:"";r.mOku=r.m;r.mChk=!!t&&(kt(t)>0||(r.status!=="new"&&!plaus(r.en,r.m).ok));
    const us=o.ust,hx0=Math.min(...us.map(t=>t.x0)),hx1=Math.max(...us.map(t=>t.x1)),hy0=Math.min(...us.map(t=>t.y0)),hy1=Math.max(...us.map(t=>t.y1)),q=t||o.n[0],[a,b]=yk(q),x0=Math.min(hx0,q.x0)-mh*.3,x1=Math.max(hx1,q.x1)+mh*.3;
    r.yer={pg:0,a:y4(a/H),b:y4(b/H),x0:y4(x0/W),x1:y4(x1/W)};r.mImg=hucreResmi(src,r.yer,W,H);
    // görüntü: üstteki adı ve ölçüsü yan yana
    {const c=document.createElement("canvas"),y=hy1-hy0+6,k=Math.max(y,b-a);c.width=Math.round((x1-x0)*2);c.height=Math.round(k);const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(src,x0,hy0-3,x1-x0,y,0,(k-y)/2,x1-x0,y);g.drawImage(src,x0,a,x1-x0,b-a,x1-x0,(k-b+a)/2,x1-x0,b-a);r.snip=c.toDataURL("image/jpeg",.85)}
    rows.push(r)}
  const ys=G.olcu.flatMap(o=>o.ust.map(t=>t.Y)),X=G.olcu.flatMap(o=>[o.x0,o.x1]);
  return {rows,G,sizeLbl:n&&n.bed?n.bed.l:null,bedenler:bl.map(b=>b.bed.l),beden:{k:n,sure,neden},alan:[Math.min(...X)-mh*8,Math.max(...X)+mh,Math.min(...ys)-mh,Math.max(...B.map(b=>b.s.Y))+mh]}}
async function oku(canvas,base,onceki){const t=performance.now(),o=await bak(canvas),r=await coz(o,base,onceki);for(const q of r.rows)if(q.yer)q.yer.pg=Math.floor(base/1000);r.img=o.src.toDataURL("image/jpeg",.7);r.sure.hepsi=Math.round(performance.now()-t);return r}
/* okunan ölçüden emin değil miyiz: güveni düşük, komşu bedenlere uymuyor ya da bu ölçünün her zamanki aralığının çok dışında */
function supheli(r,h){return !h||h.guv<.86||h.kus>0||(h.seri&&h.eski!=null)||!!h.duz||(typeof h.v==="number"&&r.status!=="new"&&!plaus(r.en,h.v).ok)}
/* bir tablo satırı -> ad, Türkçe, durum */
function satir(F,s,h,sozEl){
  const a=s.en?adBak(F,s.en,s.trBaski):null,lk=a?a.lk:null,bilinen=lk&&lk.status!=="new";
  // el yazısı: eski tablolardaki adlardan hangisi (beklenen ada biraz artı)
  let el=null;if(sozEl&&s.elP&&s.elP.length){const p=elParca(s.elP),bek=lk&&lk.tr?trKat(lk.tr):"";if(p.length)el=TABLO.elOku(p,HARFLER,sozEl,ad=>bek&&trKat(ad)===bek?1.2:0)}
  const r={en:"",tr:"",trOto:false,grp:"",after:"",ipucu:"",status:"new",orig:"",origTr:s.trBaski||""};
  const enAnlamli=a&&(bilinen||F.en(a.x)>=.25||(harfSay(a.x)>=5&&s.en&&baskiGuven(s)>.8));
  // baskı bir ölçü adı değil ("Image:"), yanındaki el yazısı açık: satır el yazısınındır
  const elSatir=el&&el.guv>=.66&&el.harf>=3&&!bilinen&&!s.trBaski&&(!a||F.en(a.x)<.25);
  if(enAnlamli&&!elSatir){Object.assign(r,{en:lk.en||up(a.x),tr:lk.tr||(s.trBaski?up(s.trBaski):""),trOto:!!lk.tr,grp:lk.grp||"",after:lk.after||"",ipucu:lk.ipucu||"",status:lk.status,skor:lk.skor||0,orig:a.x});
    if(el&&!s.trBaski)elKarari(r,lk,el,a.x)}
  else if(s.trBaski){r.tr=up(s.trBaski);const en=trdenEn(r.tr);if(en)turkcedenAl(r,en)}
  else if(el&&el.guv>=.55&&el.harf>=3){r.tr=el.ad;r.trOto=true;const en=trdenEn(el.ad);if(en)turkcedenAl(r,en);r.status="chk";r.elden=1}
  else{r.status="unread";r.ocrText=[s.en,s.elYazi,s.diger].filter(x=>x).join(" ")}
  if(!r.grp||s.diger){const g=grupBul(s.diger);if(g)r.grp=g}
  return r;
}
/* el yazısı parçaları okunma sırasıyla; baştaki "1/2", "112", tire atılır (sözlükteki adlarda yok) */
function elParca(L){L=L.slice().sort((x,y)=>Math.abs(x.Y-y.Y)<x.tk.h*.6?x.x0-y.x0:x.Y-y.Y).filter(p=>harfSay(p.t)>0||L.length===1);if(!L.length)return L;
  const p=L[0],ch=p.tk.ch;let a=p.a;while(a<p.z-2&&(/[^\p{L}]/u.test(ch[a].h)||(/[lI]/.test(ch[a].h)&&/[\d/ ]/.test(ch[a+1].h))))a++;
  if(a>p.a){const h=ch.slice(a,p.z);if(harfSay(h.map(c=>c.h).join(""))>=2)L[0]={...p,a,t:h.map(c=>c.h).join("")}}return L}
const baskiGuven=s=>{const p=s.h?s.h.flatMap(h=>h.b):[];return p.length?ort(p.map(x=>x.c)):0};
function turkcedenAl(r,en){r.en=en;r.enOneri=true;r.status="chk";const d=DICT.get(normEn(en));if(d){r.after=d.after||"";r.grp=d.grp||""}}
/* basılı adın yanında el yazısı Türkçe var: sözlük zaten kesin biliyorsa o kalır; ad yeni ya da yalnız benzerine eşlendiyse
   el yazısı belirler (yazan kişi ölçünün ne olduğunu biliyor) */
const boyAdi=x=>{const t=trKat(x);return /(^| )BOYU?$/.test(t)&&!/\b(KOL|KUSAK|KEMER|CEP|ARKA|YAN|IC|PENS|PAT|YIRTMAC|YAKA|SLIT)\b/.test(t)&&t!=="OMUZ BOYU"};
function elKarari(r,lk,el,ham){
  if(r.tr&&boyAdi(r.tr)&&boyAdi(el.ad))return;   // "Boy" / "Beden boyu" / "Ön boy": aynı ölçü, sözlükteki adıyla
  // sözlüğün önerdiği ad da yazılana (hemen hemen) aynı derecede uyuyor: o kalır
  if(r.tr&&el.aday.some(o=>o.fark<3&&ayniAd(r.tr,o.ad)))return;
  if(el.harf<3)return;
  if(lk.status==="ok"&&lk.tr){if(!(el.guv>=.85&&el.fark>=3))return;   // kesin eşleşme: yalnız çok açık okunan başka ad, o da işaretli
    const L=TREN[trKat(el.ad)];if(!L||!L.some(([en])=>normEn(en)===normEn(lk.en)))return;r.tr=el.ad;r.trOto=true;r.status="chk";r.elden=1;return}
  if(el.guv<(lk.tr?.66:.55)||(lk.tr&&el.fark<1.2))return;
  const en=trdenEn(el.ad),ortak=en?toks(en).filter(w=>w.length>2&&toks(ham).includes(w)).length:0;
  if(lk.status==="chk"&&lk.tr){ // benzerine eşlenmiş ad el yazısıyla çelişiyor: el yazısının ölçüsü, adı uyuyorsa oradan
    if(en&&ortak){r.en=en;const d=DICT.get(normEn(en));r.after=d&&d.after||"";r.grp=d&&d.grp||""}else{r.en=fixTokens(normEn(ham));r.after="";r.grp=""}}
  r.tr=el.ad;r.trOto=true;r.status="chk";r.elden=1;
}
function grupBul(t){const u=normEn(t||"");if(!u||u.length>24)return "";for(const g of groupList())if(g&&normEn(g)===u)return g;for(const [g,re] of Object.entries(GROUP_WORD))if(re.test(u))return g;return ""}
return {oku,bak,coz,satirResmi,hucreResmi,kagitBilgi,sozluk,elSoz,satir,adBak,yonCoz,duzelt};
})();
