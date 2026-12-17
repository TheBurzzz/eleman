# Eleman kabuğu: Asorti Aracı'nın sekmeli penceresini (kaynak/eleman/asorti_kabugu.html) Eleman'a çevirir (Eleman/uygulama.html).
#
#   python3 kaynak/eleman/kabuk_yap.py kaynak/eleman/asorti_kabugu.html Eleman/uygulama.html
#
# Asorti'nin kendi kodu (sekmeler, Gerber, güncelleme, görünüm) olduğu gibi kalır; üstüne eklenenler:
#   - sol üstte Eleman simgesi: basınca Ana sayfa / Asorti Aracı / Ölçü Tablosu menüsü
#   - ana sayfa: 3B seçim ekranı (sistem/secim/secim.html, kaynağı kaynak/secim; iframe). WebGL yoksa eski Apple tarzı kartlı sayfa.
#     Açılışta Eleman simgesi küçülüp büyüyerek uygulamayı açar (X / Twitter'ın iOS açılışı gibi)
#   - Ölçü Tablosu için Asorti'ninkiyle aynı tarzda sekmeler (ayrı kap: #sayfalarO, ayrı kayıt: eleman-olcu-sayfalar)
#   - sayfa kendiliğinden açılmaz; açık sayfa yokken düzgün bir boş ekran
#   - çok sayfada hız: sayfalar ilk açılınca yüklenir, uzun süredir bakılmayanlar uyutulur (kaydedilip kapatılır,
#     dönünce kaldığı yerden açılır); Gerber işi ya da okuma süren sayfa hiç uyutulmaz
#   - ⚙ menüsünde açık uygulamaya göre bölümler (görünüm hepsinde ortak); sürüm yalnız ⚙ menüsünde
#   - renk: Eleman sarı, Asorti mavi (aynen), Ölçü yeşil
# Kaynak: kaynak/eleman/asorti_kabugu.html = Asorti Aracı 2.0.4'ün sekmeli penceresi (main Eleman'a geçmeden önceki
# program klasöründeki uygulama.html). Asorti'nin sekmeli penceresinde düzeltme gerekirse o dosya düzeltilir, bu betik yeniden çalıştırılır.
import os, re, sys

src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding="utf-8").read()
_KOK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
# program klasörü: Eleman (eski adı AsortiAraci)
SISTEM = os.path.join(_KOK, "Eleman" if os.path.isdir(os.path.join(_KOK, "Eleman")) else "AsortiAraci", "sistem")


def r(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:90], c)
    s = s.replace(a, b)


SQ = re.search(r'<path id="lgS" d="([^"]+)"', s).group(1)
ELEMAN_SVG = open(os.path.join(SISTEM, "eleman.svg"), encoding="utf-8").read().strip()

# ---------- başlık, simge ----------
r("try{if(window.asortiPencere&&asortiPencere.baslik)document.documentElement.classList.add('pencere')}catch(e){}",
  "document.documentElement.dataset.uyg='ana';document.documentElement.classList.add('secimVar');try{if(sessionStorage.getItem('eleman-acildi'))document.documentElement.classList.add('acildi')}catch(e){}"
  "try{if(window.asortiPencere&&asortiPencere.baslik)document.documentElement.classList.add('pencere')}catch(e){}")
r("<title>Asorti Aracı</title>", "<title>Eleman</title>")
r('href="sistem/asorti.png?v=2"', 'href="sistem/eleman.png?v=1"', 2)
r('href="sistem/asorti.ico?v=2"', 'href="sistem/eleman.ico?v=1"')

# ---------- simgeler (bir kez tanımlanır, her yerde <use> ile) ----------
SPRITE = f'''<svg id="ikonlar" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
 <linearGradient id="lgA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AACFF"/><stop offset="1" stop-color="#0068DA"/></linearGradient>
 <radialGradient id="lgH" cx=".5" cy="0" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <path id="lgS" d="{SQ}"/><clipPath id="elC"><use href="#lgS"/></clipPath>
 <linearGradient id="elG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE36E"/><stop offset="1" stop-color="#FFC21A"/></linearGradient>
 <linearGradient id="olG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3CC47C"/><stop offset="1" stop-color="#138A4A"/></linearGradient>
 <symbol id="ikEleman" viewBox="0 0 64 64"><use href="#lgS" fill="url(#elG)"/><use href="#lgS" fill="url(#lgH)"/><g clip-path="url(#elC)" fill="none" stroke="#1D1D1F" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M24.6 25.2a7.6 7.6 0 1 0 14.8 0"/><path d="M24 23.6c0-5 3.6-8.6 8-8.6s8 3.6 8 8.6z" fill="#1D1D1F"/><path d="M38.5 23.6h7"/><path d="M14.5 58c0-11 7.8-18 17.5-18s17.5 7 17.5 18"/><path d="M28 40.4l4 5.4 4-5.4"/></g></symbol>
 <symbol id="ikAsorti" viewBox="0 0 64 64"><use href="#lgS" fill="url(#lgA)"/><use href="#lgS" fill="url(#lgH)"/><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path d="M13.75 24.75L32 14.75L50.25 24.75L32 34.75Z" fill="#fff" stroke-width="2.5"/><path d="M13.75 31.75L32 41.75L50.25 31.75" stroke-opacity=".82" stroke-width="3.62"/><path d="M13.75 38.75L32 48.75L50.25 38.75" stroke-opacity=".6" stroke-width="3.62"/></g></symbol>
 <symbol id="ikOlcu" viewBox="0 0 64 64"><use href="#lgS" fill="url(#olG)"/><use href="#lgS" fill="url(#lgH)"/><rect x="12.5" y="14.5" width="39" height="35" rx="4.8" fill="#fff"/><path d="M12.5 19.3a4.8 4.8 0 0 1 4.8-4.8h29.4a4.8 4.8 0 0 1 4.8 4.8v4.7h-39z" fill="#1E9E58" fill-opacity=".22"/><path d="M12.5 19.3a4.8 4.8 0 0 1 4.8-4.8h6.9V49.5h-6.9a4.8 4.8 0 0 1-4.8-4.8z" fill="#1E9E58" fill-opacity=".14"/><g stroke="#138A4A" stroke-width="1.9" fill="none"><path d="M12.5 24h39M12.5 32.5h39M12.5 41h39"/><path d="M24.2 14.5v35M37.8 14.5v35"/></g><path d="M28 28.3h6.2M41.5 28.3h6.2M28 36.8h6.2M41.5 36.8h4.4M28 45.3h4.4M41.5 45.3h6.2" stroke="#1D1D1F" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/></symbol>
</defs></svg>
'''

ANA_CSS = r'''/* ana sayfa (Apple tarzı: büyük başlık, cam kartlar, yumuşak renk lekeleri) */
#ana{overflow-y:auto;background:radial-gradient(48vmax 38vmax at 50% -6%,rgba(255,206,64,.30),transparent 62%),radial-gradient(46vmax 42vmax at 4% 96%,rgba(120,170,255,.24),transparent 62%),radial-gradient(46vmax 42vmax at 98% 92%,rgba(70,200,130,.20),transparent 62%),var(--bg)}
html[data-theme=dark] #ana{background:radial-gradient(48vmax 38vmax at 50% -6%,rgba(255,190,40,.13),transparent 62%),radial-gradient(46vmax 42vmax at 4% 96%,rgba(40,90,220,.20),transparent 62%),radial-gradient(46vmax 42vmax at 98% 92%,rgba(30,140,80,.18),transparent 62%),var(--bg)}
.anaIc{min-height:100%;max-width:920px;margin:0 auto;padding:7vh 28px 22px;display:flex;flex-direction:column}
.anaUst{text-align:center;margin-bottom:34px}
.anaIk{display:block;width:92px;height:92px;margin:0 auto 18px;filter:drop-shadow(0 2px 3px rgba(150,105,0,.25)) drop-shadow(0 12px 26px rgba(150,105,0,.20))}
html[data-theme=dark] .anaIk{filter:drop-shadow(0 2px 4px rgba(0,0,0,.5)) drop-shadow(0 12px 28px rgba(0,0,0,.4))}
.anaUst h1{margin:0;font-size:40px;line-height:1.1;font-weight:700;letter-spacing:-.035em}
.anaUst p{margin:8px 0 0;font-size:17px;color:var(--mut);letter-spacing:-.01em}
.kartlar{display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:18px}
.kart{position:relative;display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:auto auto;column-gap:16px;row-gap:12px;align-items:center;text-align:left;padding:22px 20px 18px 22px;border:1px solid rgba(255,255,255,.75);border-radius:24px;background:linear-gradient(145deg,rgba(255,255,255,.88),rgba(255,255,255,.66));box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 10px 30px rgba(40,55,110,.10),0 1px 3px rgba(40,55,110,.07);backdrop-filter:saturate(170%) blur(18px);cursor:pointer;transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s}
html[data-theme=dark] .kart{border-color:rgba(255,255,255,.12);background:linear-gradient(145deg,rgba(58,63,86,.78),rgba(36,40,56,.72));box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 12px 32px rgba(0,0,0,.42)}
.kart:hover{transform:translateY(-3px);box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 18px 42px rgba(40,55,110,.16),0 2px 6px rgba(40,55,110,.08)}
.kart[data-u=asorti]:hover{box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 18px 42px rgba(0,104,218,.20),0 2px 6px rgba(0,60,140,.10)}
.kart[data-u=olcu]:hover{box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 18px 42px rgba(19,138,74,.20),0 2px 6px rgba(10,90,45,.10)}
.kart:active{transform:translateY(-1px) scale(.995)}
.kart:focus-visible{outline:3px solid var(--acc);outline-offset:3px}
.kIk{width:64px;height:64px;grid-row:1;grid-column:1;filter:drop-shadow(0 2px 2px rgba(0,0,0,.10)) drop-shadow(0 8px 14px rgba(0,0,0,.10))}
.kMetin{grid-row:1;grid-column:2;display:flex;flex-direction:column;gap:4px;min-width:0}
.kMetin b{font-size:19px;font-weight:650;letter-spacing:-.02em;color:var(--ink)}
.kMetin span{font-size:13.5px;line-height:1.45;color:var(--mut)}
.kOk{grid-row:1;grid-column:3;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--tabh)}
.kOk svg{width:8px;height:14px;fill:none;stroke:var(--mut);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.kart[data-u=asorti]:hover .kOk{background:#0071e3}.kart[data-u=olcu]:hover .kOk{background:#168a49}
.kart:hover .kOk svg{stroke:#fff}
.kDurum{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;min-height:24px}
.kDurum span{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:12px;background:var(--tabh);font-size:12px;color:var(--mut);font-weight:500}
.kDurum span i{width:7px;height:7px;border-radius:50%;background:var(--mut)}
.kDurum span.ok i{background:var(--ok)}.kDurum span.is i{background:#ff9f0a}.kDurum span.bad{color:var(--bad)}.kDurum span.bad i{background:var(--bad)}
.anaAlt{margin-top:auto;padding-top:40px;text-align:center;font-size:12px;color:var(--mut);letter-spacing:.2px}
.anaAlt b{font-weight:600;color:var(--ink)}
.anaAlt span:not(:empty)::before{content:' · '}'''

# ---------- açılış katmanı (sayfanın ilk karesinden itibaren görünür; yerel açılış ekranıyla birebir aynı) ----------
# ---------- açık görünümde Liquid Glass (sistem/eleman_cam.css): kabuk, Asorti ve Ölçü sayfaları ----------
r("createElement('iframe');f.dataset.id=id;f.addEventListener('load',()=>{f.dataset.hazir='1'});",
  "createElement('iframe');f.dataset.id=id;f.addEventListener('load',()=>{f.dataset.hazir='1'});camEkle(f);f.addEventListener('load',()=>camEkle(f));kisayolBagla(f);")

ACILIS_HTML = '<div id="acilis" aria-hidden="true"><svg class="aIk"><use href="#ikEleman"/></svg><canvas></canvas></div>\n'

JS = r'''
/* Asorti Aracı sayfasına Eleman'ın açık cam görünümü (sistem/eleman_cam.css): sayfa çizilmeden eklenir, asorti_araci.html değişmez */
function camEkle(f){let n=0;const dene=()=>{let d=null;try{d=f.contentDocument}catch(e){}
  if(d&&d.head&&d.URL&&d.URL!=='about:blank'){if(!d.getElementById('elemanCam')){d.documentElement.setAttribute('data-eleman','asorti');
    const l=d.createElement('link');l.id='elemanCam';l.rel='stylesheet';l.href='sistem/eleman_cam.css';d.head.appendChild(l)}return true}return false};
  if(dene())return;const t=setInterval(()=>{if(dene()||++n>300)clearInterval(t)},8)}
/* ================= Eleman: ana sayfa, menü, Ölçü Tablosu sekmeleri, açılış =================
   Asorti'nin sekmeleri (#tabs, #sayfalar) olduğu gibi çalışır. Ölçü Tablosu'nun sekmeleri ayrı kapta (#tabsO, #sayfalarO),
   ayrı kayıtta (eleman-olcu-sayfalar). İki uygulama birbirinin sayfasına, kaydına, haberine dokunmaz. */
let UYG='ana',GB='';

/* ---------- çok sayfada hız: sayfalar ilk açılınca yüklenir; uzun süredir bakılmayanlar uyutulur ----------
   Uyuyan sayfa kaydedilip kapatılır (sekmesi yerinde kalır), tıklanınca kaldığı yerden açılır.
   Gerber işi süren ya da kağıt okuyan sayfa hiç uyutulmaz. */
const CANLI_A=4,CANLI_O=3,sonA={},sonO={};
function kaliciA(id){const d=info[id]||{};S.ad=S.ad||{};S.ms=S.ms||{};const ms=!!d.busy;
 if(S.ad[id]!==(d.ad||'')||!!S.ms[id]!==ms){S.ad[id]=d.ad||'';if(ms)S.ms[id]=1;else delete S.ms[id];save()}}
function mesgulA(id){if((info[id]||{}).busy||(S.ms&&S.ms[id]))return true;
 try{const j=JSON.parse(localStorage.getItem('asorti-gjob-'+id)||'null');return !!(j&&Date.now()-j.t<6*3600e3&&j.st&&!['bitti','hata','iptal'].includes(j.st.asama))}catch(e){return false}}
function uyutA(){const fs=[...document.querySelectorAll('#sayfalar iframe')].filter(f=>!f.dataset.sil);let fazla=fs.length-CANLI_A;if(fazla<=0)return;
 /* yalnız kaybolacak bir şeyi olmayan sayfa uyur: boş sayfa ya da son hali kaydedilmiş sayfa (tablosu hazırlanmış).
    Sipariş formu yazılıp henüz tablo hazırlanmamış sayfa uyutulmaz (o hal kaydedilmiyor) */
 const uyuyabilir=f=>{try{const w=f.contentWindow;if(w.sayfaKaydet)w.sayfaKaydet();return !!((w.sayfaBos&&w.sayfaBos())||localStorage.getItem('asorti-sayfa-'+f.dataset.id))}catch(e){return false}};
 fs.filter(f=>f!==gosterilen&&!f.classList.contains('yukleniyor')&&!mesgulA(f.dataset.id)).sort((a,b)=>(sonA[a.dataset.id]||0)-(sonA[b.dataset.id]||0))
  .forEach(f=>{if(fazla<=0||!uyuyabilir(f))return;f.remove();fazla--})}
function bosGoster(k){if(k==='A'){gosterilen=null;document.querySelectorAll('#sayfalar iframe').forEach(x=>{x.classList.remove('on');if(x.dataset.sil)x.remove()});$('bosA').hidden=false}
 else{gosterilenO=null;document.querySelectorAll('#sayfalarO iframe').forEach(x=>{x.classList.remove('on');if(x.dataset.sil)x.remove()});$('bosO').hidden=false}}
$('bosYeniA').onclick=()=>yeni();
$('bosYeniO').onclick=()=>yeniO();

/* ---------- Ölçü Tablosu sekmeleri ---------- */
const LO='eleman-olcu-sayfalar',TO=$('tabsO');
let SO=(()=>{try{return JSON.parse(localStorage.getItem(LO)||'null')}catch(e){return null}})()||{list:[],on:''};
SO.ad=SO.ad||{};
const infoO={};for(const id of SO.list)if(SO.ad[id])infoO[id]={ad:SO.ad[id]};
let girisO=null,gosterilenO=null;
function saveO(){try{localStorage.setItem(LO,JSON.stringify(SO))}catch(e){}yerelYedek()}
function frameO(id){let f=document.querySelector('#sayfalarO iframe[data-id="'+id+'"]');
 if(!f){f=document.createElement('iframe');f.dataset.id=id;f.title='Ölçü Tablosu Aracı';f.addEventListener('load',()=>{f.dataset.hazir='1'});
  f.src='olcu_tablosu_araci.html?sayfa='+encodeURIComponent(id);$('sayfalarO').appendChild(f);kisayolBagla(f)}
 return f}
function sekmeO(id){let b=TO.querySelector('.tab[data-id="'+id+'"]');
 if(!b){b=document.createElement('div');b.className='tab';b.dataset.id=id;b.setAttribute('role','tab');
  b.innerHTML='<span class="ik"></span><span class="ad"></span><button class="x" type="button" title="Sayfayı kapat" aria-label="Sayfayı kapat">'+xIk+'</button>';
  b.addEventListener('click',e=>{if(b.dataset.kapaniyor)return;if(e.target.closest('.x'))kapatO(id);else acO(id)})}
 return b}
function cizO(){let onceki=null;
 SO.list.forEach((id,i)=>{const b=sekmeO(id),d=infoO[id]||{},yeniMi=!b.isConnected;
  let h=onceki?onceki.nextElementSibling:TO.firstElementChild;while(h&&h.dataset.kapaniyor)h=h.nextElementSibling;
  if(h!==b)TO.insertBefore(b,h);onceki=b;
  /* ışık: okurken / kaydederken yanıp söner; Excel'e kaydedilip sonra değişmeyen tablo sabit yeşil */
  const ad=d.ad||'Sayfa '+(i+1),ik='ik'+(d.busy?' is':d.bitti?' ok':''),a=b.querySelector('.ad'),k=b.querySelector('.ik');
  b.classList.toggle('on',id===SO.on);b.setAttribute('aria-selected',String(id===SO.on));
  if(a.textContent!==ad){a.textContent=ad;a.dataset.t=ad}if(k.className!==ik)k.className=ik;
  b.title=ad+(d.degisti?' · kaydedilmedi':d.bitti?' · Excel\'e kaydedildi':'');
  if(yeniMi&&girisO===id){girisO=null;if(!AZ.matches)sekmeOyna(b,true,()=>{if(b.classList.contains('on'))b.scrollIntoView({block:'nearest',inline:'nearest'})})}});
 [...TO.children].forEach(b=>{if(!b.dataset.kapaniyor&&!SO.list.includes(b.dataset.id))sekmeCik(b)});
 if(UYG==='olcu'){if(SO.on)sayfaGosterO(SO.on);else bosGoster('O')}
 anaYaz()}
function sayfaGosterO(id){if(!id)return;$('bosO').hidden=true;const f=frameO(id);sonO[id]=Date.now();if(gosterilenO===f)return;gosterilenO=f;
 const degis=()=>{if(gosterilenO!==f)return;
  document.querySelectorAll('#sayfalarO iframe').forEach(x=>{if(x!==f&&!x.classList.contains('yukleniyor'))sayfaKaldir(x)});
  f.classList.remove('yukleniyor');f.classList.add('on');setTimeout(uyutO,400)};
 if(f.dataset.hazir)return degis();
 f.classList.add('yukleniyor');let t=0;
 const hazir=()=>{clearTimeout(t);f.removeEventListener('load',hazir);if(gosterilenO===f)degis();else f.classList.remove('yukleniyor')};
 f.addEventListener('load',hazir);t=setTimeout(hazir,1500)}
function uyutO(){const fs=[...document.querySelectorAll('#sayfalarO iframe')].filter(f=>!f.dataset.sil&&!f.dataset.uyuyor);let fazla=fs.length-CANLI_O;if(fazla<=0)return;
 fs.filter(f=>f!==gosterilenO&&!f.classList.contains('yukleniyor')&&!(infoO[f.dataset.id]||{}).busy).sort((a,b)=>(sonO[a.dataset.id]||0)-(sonO[b.dataset.id]||0))
  .forEach(f=>{if(fazla<=0)return;fazla--;f.dataset.uyuyor='1';let p=null;try{p=f.contentWindow.taslakYaz&&f.contentWindow.taslakYaz(true)}catch(e){}
   Promise.race([Promise.resolve(p),new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>{if(f!==gosterilenO)f.remove();else delete f.dataset.uyuyor})})}
function acO(id){SO.on=id;saveO();cizO()}
function yeniO(){const id=yeniId();SO.list.push(id);girisO=id;acO(id)}
/* kapanan sekmenin bu bilgisayardaki tablosu da silinir (Ölçü'nün deposu: taslak-<sekme>) */
function olcuTaslakSil(id){try{const q=indexedDB.open('olcu-tablosu-araci',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');
 q.onsuccess=()=>{try{q.result.transaction('kv','readwrite').objectStore('kv').delete('taslak-'+id)}catch(e){}}}catch(e){}}
/* açılışta: sekmesi kalmamış tablolar silinir (3.2.4'e kadar kapatılan sekmenin kaydedilmemiş tablosu, sayfa kapanırken yeniden
   yazılabiliyordu; her biri taranan kağıdın görüntüsünü de tuttuğu için zamanla yer kaplardı) */
(function(){try{const q=indexedDB.open('olcu-tablosu-araci',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');
 q.onsuccess=()=>{try{const st=q.result.transaction('kv','readwrite').objectStore('kv'),r=st.getAllKeys();
  r.onsuccess=()=>{for(const k of r.result||[])if(typeof k==='string'&&k.startsWith('taslak-')&&!SO.list.includes(k.slice(7)))st.delete(k)}}catch(e){}}}catch(e){}})();
function kapatO(id){const i=SO.list.indexOf(id);if(i<0)return;const d=infoO[id]||{},f=document.querySelector('#sayfalarO iframe[data-id="'+id+'"]');
 if(d.busy){alert((d.ad||'Bu sayfa')+' şu an kağıt okuyor ya da kaydediyor. Bitince kapat.');return}
 if(d.degisti&&!confirm((d.ad?d.ad+' tablosu':'Bu sayfa')+' kapatılsın mı?\nKaydedilmemiş tablo silinir (Excel\'e kaydettiklerin durur).'))return;
 SO.list.splice(i,1);delete infoO[id];delete SO.ad[id];olcuTaslakSil(id);
 if(f)f.dataset.sil='1';
 if(!SO.list.length)SO.on='';else if(SO.on===id)SO.on=SO.list[Math.max(0,i-1)];
 saveO();cizO();if(f&&f!==gosterilenO&&!f.classList.contains('on'))f.remove();
 setTimeout(olcuEsitle,400)}
/* kapanan sekme ortak hafızaya göndermeyi bitirmeden gitmiş olabilir: açık bir Ölçü sekmesi bitirsin (gösterge de güncellenir).
   Açık Ölçü sekmesi kalmadıysa "Gönderiliyor…" takılı kalmasın; sırada kalan, Ölçü bir sonraki açılışta kendiliğinden gönderir */
function olcuEsitle(){const f=[...document.querySelectorAll('#sayfalarO iframe')].find(x=>!x.dataset.sil&&!x.dataset.uyuyor&&x.dataset.hazir);
 if(f){try{f.contentWindow.postMessage({t:'esitle'},'*')}catch(e){}return}
 const h=$('hafiza');if(h&&h.className==='gonder'){h.className='';h.querySelector('span').textContent='Ortak hafıza';h.title='Ortak hafıza'}}
TO.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){TO.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
/* Ölçü sayfalarından gelen haberler: sekme başlığı, bildirim, ortak hafıza durumu */
window.addEventListener('message',e=>{const d=e.data||{};if(d.uygulama!=='olcu'&&d.tur!=='olcu')return;
 if(d.t==='sayfa'&&SO.list.includes(d.id)){const o=infoO[d.id]||{};if(o.ad!==d.ad||o.busy!==!!d.busy||o.degisti!==!!d.degisti||o.bitti!==!!d.bitti){infoO[d.id]={ad:d.ad,busy:!!d.busy,degisti:!!d.degisti,bitti:!!d.bitti};
   if((SO.ad[d.id]||'')!==(d.ad||'')){SO.ad[d.id]=d.ad||'';saveO()}cizO()}}
 if(d.t==='bildirim'&&SO.list.includes(d.id))bildirim({tur:'excel',baslik:d.baslik||'Excel\'e kaydedildi',metin:d.metin||d.ad||'',
  ipucu:UYG!=='olcu'||d.id!==SO.on?'Tabloya gitmek için tıkla':'',tik:()=>{uygGit('olcu');acO(d.id)}});
 if(d.t==='hafiza'){const h=$('hafiza');h.className=['ok','gonder','err','yok'].includes(d.durum)?d.durum:'';h.querySelector('span').textContent=d.yazi||'Ortak hafıza';h.title=d.ipucu||'Ortak hafıza'}});
$('hafiza').onclick=e=>{e.stopPropagation();const f=document.querySelector('#sayfalarO iframe.on');if(f)try{f.contentWindow.postMessage({t:'ayarlar',bolum:'hafiza'},'*')}catch(x){}};

/* ---------- ana sayfa, sol üstteki menü, uygulamalar arası geçiş ---------- */
function selam(){const h=new Date().getHours();return h>=5&&h<11?'Günaydın':h>=11&&h<17?'İyi günler':h>=17&&h<22?'İyi akşamlar':'İyi geceler'}
function cip(c,t){return '<span class="'+c+'"><i></i>'+t+'</span>'}
function anaYaz(){if(!$('dAsorti'))return;
 const n=S.list.length,is=Object.values(info).filter(d=>d.busy).length,no=SO.list.length,dg=Object.values(infoO).filter(d=>d.degisti).length;
 const sA=n?n+' sayfa açık':'Açık sayfa yok',sO=no?no+' sayfa açık':'Açık sayfa yok';
 $('dAsorti').innerHTML=cip('',sA)+(is?cip('is',is+' Gerber işi sürüyor'):'')+(GB==='ok'?cip('ok','Gerber bağlı'):GB==='bad'?cip('bad','Gerber köprüsü kapalı'):'');
 $('dOlcu').innerHTML=cip('',sO)+(dg?cip('is',dg+' kaydedilmemiş tablo'):'');
 $('mDA').textContent=sA+(is?' · '+is+' Gerber işi sürüyor':'');
 $('mDO').textContent=sO+(dg?' · '+dg+' kaydedilmemiş':'');
 $('mDH').textContent=selam();const u=$('uMenu');u.querySelector('[data-u=asorti]').classList.toggle('acik',n>0);u.querySelector('[data-u=olcu]').classList.toggle('acik',no>0)}
function uMenu(ac){const m=$('uMenu'),b=$('logo');if(ac===undefined)ac=!m.classList.contains('on');
 m.classList.toggle('on',ac);b.setAttribute('aria-expanded',String(ac));
 if(ac){menu(false);anaYaz();m.querySelectorAll('button[data-u]').forEach(x=>x.classList.toggle('on',x.dataset.u===UYG))}}
/* uygulamalar arası kısayol: Ctrl+1 Ana sayfa, Ctrl+2 Asorti, Ctrl+3 Ölçü (sayfaların içindeyken de: kabuk iframe'lere bağlar) */
function kisayol(e){if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&/^[123]$/.test(e.key)){e.preventDefault();uygGit(['ana','asorti','olcu'][+e.key-1]);return true}return false}
function kisayolBagla(f){const bag=()=>{let d=null;try{d=f.contentDocument}catch(x){}if(!d||d.URL==='about:blank'||d.__elemanKisayol)return!!(d&&d.__elemanKisayol);
 d.__elemanKisayol=true;d.addEventListener('keydown',e=>{if(kisayol(e))try{window.focus()}catch(x){}},true);return true};
 if(!bag()){let n=0;const t=setInterval(()=>{if(bag()||++n>300)clearInterval(t)},10)}f.addEventListener('load',bag)}
document.addEventListener('keydown',e=>{kisayol(e)},true);
function uygGit(u){if(!['ana','asorti','olcu'].includes(u))u='ana';const once=UYG;UYG=u;
 document.documentElement.dataset.uyg=u;
 $('lUyg').textContent=u==='asorti'?'Asorti Aracı':u==='olcu'?'Ölçü Tablosu':'';
 if(u==='ana')$('anaSelam').textContent=selam();
 if(u==='olcu'){if(SO.on&&!SO.list.includes(SO.on))SO.on=SO.list[0]||'';cizO()}
 if(u==='asorti'){if(!S.list.length)bosGoster('A');else if(once!=='asorti'){const f=document.querySelector('#sayfalar iframe.on');try{if(f&&f.contentWindow.sayfaBelir)f.contentWindow.sayfaBelir()}catch(e){}}}
 try{localStorage.setItem('eleman-son',u)}catch(e){}
 uMenu(false);menu(false);anaYaz()}
document.body.appendChild($('uMenu'));   // uMenuTasi: #bar'ın backdrop-filter'ı panelin bulanıklığını keser
$('logo').onclick=e=>{e.stopPropagation();uMenu()};
$('uMenu').querySelectorAll('button[data-u]').forEach(b=>b.onclick=e=>{e.stopPropagation();uygGit(b.dataset.u)});
document.querySelectorAll('.kart').forEach(b=>b.onclick=()=>uygGit(b.dataset.u));
document.addEventListener('click',e=>{if(!e.target.closest('#uMenu'))uMenu(false)});
document.addEventListener('keydown',e=>{const m=$('uMenu');if(e.key==='Escape'){uMenu(false);return}
 if(!m.classList.contains('on')||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();
 const k=[...m.querySelectorAll('.uApp')],i=k.indexOf(document.activeElement),y=e.key==='ArrowRight'?1:-1;
 k[i<0?k.findIndex(x=>x.classList.contains('on')):(i+y+k.length)%k.length].focus()});
window.addEventListener('blur',()=>uMenu(false));
$('ayar').addEventListener('click',()=>uMenu(false));
$('olAyar').onclick=e=>{e.stopPropagation();menu(false);const f=document.querySelector('#sayfalarO iframe.on');if(f)try{f.contentWindow.postMessage({t:'ayarlar'},'*')}catch(x){}};
setInterval(()=>{if(UYG==='ana')$('anaSelam').textContent=selam()},60000);
uygGit('ana');

/* ---------- ana sayfa: 3B seçim ekranı (sistem/secim/secim.html, iframe) ----------
   Seçim ekranı ancak ana sayfa görünürken ve pencere öndeyken çizer: kabuk ona her değişiklikte durumu yollar
   (gorunur: ana sayfa açık ve açılış bitti; etkin: pencere önde). Uygulama seçilince kabuk o uygulamaya geçer.
   Kurulamazsa (WebGL yok, dosya yok) eski kartlı ana sayfa gelir; programın geri kalanı etkilenmez. */
let SECIM=$('secim'),secimHazirOldu=false,secimAcilis=false,secimHazirC=null;
const secimHazirS=new Promise(r=>secimHazirC=r);
function secimYolla(m){if(!SECIM)return;try{SECIM.contentWindow.postMessage(Object.assign({secim:1},m),'*')}catch(e){}}
function secimDurum(){secimYolla({t:'durum',gorunur:UYG==='ana'&&secimAcilis&&!document.hidden,etkin:!document.documentElement.classList.contains('pasif')})}
function secimAcildi(){if(secimAcilis)return;secimAcilis=true;secimDurum()}
/* seçim ekranından uygulamaya yumuşak geçiş: sahnede kamera nesneye yavaşça yaklaşırken ana sayfa yavaşça söner, uygulama
   hafifçe büyükten gelerek belirir (ikisi üst üste, acele yok) */
function secimDalis(u){const h=document.documentElement,ana=$('ana'),hedef=u==='asorti'?$('sayfalar'):$('sayfalarO');
 if(AZ.matches){uygGit(u);return}
 h.classList.add('dalis');setTimeout(()=>h.classList.remove('dalis'),420);
 ana.style.visibility='visible';
 const a=ana.animate([{opacity:1},{opacity:0}],{duration:780,easing:'cubic-bezier(.45,0,.25,1)',fill:'forwards'});
 a.onfinish=()=>{ana.style.visibility='';a.cancel()};
 uygGit(u);
 hedef.animate([{opacity:0,transform:'scale(1.025)'},{opacity:1,transform:'none'}],{duration:820,easing:'cubic-bezier(.3,0,.2,1)'})}
function secimKapat(){if(!SECIM)return;try{SECIM.remove()}catch(e){}SECIM=null;document.documentElement.classList.remove('secimVar');secimHazirC()}
window.addEventListener('message',e=>{if(!SECIM||e.source!==SECIM.contentWindow)return;const d=e.data||{};if(d.secim!==1)return;
 if(d.t==='hazir'){secimHazirOldu=true;secimHazirC();secimDurum()}
 else if(d.t==='ac'){if(UYG==='ana'&&(d.u==='asorti'||d.u==='olcu'))secimDalis(d.u)}
 else if(d.t==='hata')secimKapat()});
if(SECIM){kisayolBagla(SECIM);
 new MutationObserver(secimDurum).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-uyg']});
 document.addEventListener('visibilitychange',secimDurum);
 setTimeout(()=>{if(!secimHazirOldu)secimKapat()},12000)}   // 12 sn'de hazır olmadıysa (dosya yok, sayfa açılamadı) eski ana sayfa

/* ---------- açılış: Eleman simgesinin içine dalış (X / Twitter'ın iOS açılışı gibi, daha güçlü) ----------
   Yerel açılış ekranı (pencerenin kendisi) ve bu katman aynı görüntü: düz zemin, ortada 104 px simge. Yerel ekran kalkınca
   (Eleman haber verir): simge geri çekilir, sonra hızlanarak üstümüze gelir; adamın yüzünün içine girilir, sarı ekranı
   kaplar ve dağılırken uygulama ekrana "çarpar" (büyükten gelir, bir tık küçülüp oturur). Simge vektör çizilir: dev boyda da net. */
const KARE=__KARE__,ADAM=__ADAM__;
let acilisKalkti=false,acilisBasladi=false,acilisBekliyor=false;
if(PW)PW.addEventListener('message',e=>{if((e.data||{}).t==='acilis'){acilisKalkti=true;if(acilisBekliyor)requestAnimationFrame(acilisOyna)}});
function acilisBekle(){const ov=$('acilis');if(!ov||document.documentElement.classList.contains('acildi')){secimAcildi();return}
 if(!PW||acilisKalkti){setTimeout(acilisOyna,PW?0:350);return}
 acilisBekliyor=true;setTimeout(acilisOyna,1600)}   // Eleman haber vermezse de en geç 1,6 sn sonra
function acilisOyna(){const ov=$('acilis');if(!ov||acilisBasladi)return;acilisBasladi=true;
 try{sessionStorage.setItem('eleman-acildi','1')}catch(e){}
 const bitir=()=>{ov.remove();document.documentElement.classList.add('acildi');secimAcildi()};
 if(AZ.matches){const a=ov.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-out',fill:'forwards'});a.onfinish=bitir;return}
 const cv=ov.querySelector('canvas'),ik=ov.querySelector('.aIk'),h=document.documentElement,cs=getComputedStyle(h);
 const dpr=window.devicePixelRatio||1,W=innerWidth,H=innerHeight,S0=104,cx=W/2,cy=H/2;
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';
 const g=cv.getContext('2d'),bg=cs.getPropertyValue('--bg').trim()||'#eef0f6',ink=cs.getPropertyValue('--ink').trim()||'#1d1d1f';
 const kare=new Path2D(KARE),adam=ADAM.map(a=>({p:new Path2D(a.d),dolu:a.dolu})),pencere=h.classList.contains('pencere'),tam=h.classList.contains('tam');
 const T1=300,T2=640,FX=32,FY=28.6;   // FX,FY: adamın yüzünün ortası (simge birimi, 64'lük): içine buradan girilir
 // koyu ana sayfa (3B seçim ekranı): sahne ve video simge geri çekilirken altta başlar; simge ekranı tamamen kaplayınca açık zemin
 // kalkar, sarı söner ve ana sayfa olduğu gibi görünür (büyüyüp küçülmez: kenarında açık zemin görünmez, video ekrana oturmuş gelir)
 const koyu=UYG==='ana'&&h.classList.contains('secimVar');
 if(koyu)secimAcildi();else setTimeout(secimAcildi,T1+T2*.5);
 const dk=Math.max(W/12,H/7.6)*64/S0*1.1,LK=Math.log(dk/.82)/Math.pow(.74,1.5);   // yüzün içi ekranı p≈0,74'te kaplasın
 const io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 const yumu=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 const cizgi=(x0,y0,x1,y1)=>{g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};
 const dugmeler=()=>{if(!pencere)return;g.save();g.strokeStyle=ink;g.lineWidth=1;g.globalAlpha=.92;
  const y=Math.round(27-5)+.5,x3=Math.round(W-46+18)+.5,x2=Math.round(W-92+18)+.5,x1=Math.round(W-138+18)+.5;
  cizgi(x1,y+5,x1+10,y+5);
  if(tam){g.strokeRect(x2,y+2,7,7);cizgi(x2+2,y+2,x2+2,y);cizgi(x2+2,y,x2+9,y);cizgi(x2+9,y,x2+9,y+7);cizgi(x2+9,y+7,x2+7,y+7)}else g.strokeRect(x2,y,9,9);
  cizgi(x3,y,x3+9,y+9);cizgi(x3+9,y,x3,y+9);g.restore()};
 const simge=(s,a,odak,golge)=>{const k=S0*s/64,ox=32+(FX-32)*odak,oy=32+(FY-32)*odak;
  g.save();g.translate(cx-ox*k,cy-oy*k);g.scale(k,k);g.globalAlpha=a;
  const sari=g.createLinearGradient(0,0,0,64);sari.addColorStop(0,'#FFE36E');sari.addColorStop(1,'#FFC21A');g.fillStyle=sari;
  if(golge>.01){g.save();g.shadowColor='rgba(0,0,0,'+(.3*golge)+')';g.shadowBlur=24*s*dpr;g.shadowOffsetY=10*s*dpr;g.fill(kare);g.restore()}
  g.fill(kare);
  const isik=g.createRadialGradient(32,0,0,32,0,60.8);isik.addColorStop(0,'rgba(255,255,255,.3)');isik.addColorStop(.6,'rgba(255,255,255,0)');g.fillStyle=isik;g.fill(kare);
  g.clip(kare);g.strokeStyle='#1D1D1F';g.fillStyle='#1D1D1F';g.lineWidth=3.2;g.lineCap='round';g.lineJoin='round';
  for(const y of adam){if(y.dolu)g.fill(y.p);g.stroke(y.p)}
  g.restore()};
 const kare1=(s,a,odak,golge,za)=>{g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  if(za>0){g.globalAlpha=za;g.fillStyle=bg;g.fillRect(0,0,W,H);g.globalAlpha=1}
  if(a>0)simge(s,a,odak,golge);
  dugmeler()};
 kare1(1,1,0,0,1);cv.style.display='block';ov.style.background='transparent';ik.style.display='none';
 // uygulama: simgenin içinden çıkınca ekrana çarpar (büyükten gelir, bir tık küçülür, oturur)
 if(koyu){const b=$('bar');if(b)b.animate([{opacity:0},{opacity:1}],{duration:420,delay:T1+T2*.76,easing:'cubic-bezier(.3,0,.2,1)',fill:'backwards'})}
 else for(const e of [$('bar'),UYG==='ana'?$('ana'):null]){if(!e)continue;const r=e.getBoundingClientRect();e.style.transformOrigin=(cx-r.left)+'px '+(cy-r.top)+'px';
  const a=e.animate([{transform:'scale(1.18)',opacity:.25,easing:'cubic-bezier(.16,.8,.3,1)'},{offset:.58,transform:'scale(.982)',opacity:1,easing:'cubic-bezier(.4,0,.4,1)'},{offset:.82,transform:'scale(1.004)',opacity:1,easing:'ease-out'},{transform:'none',opacity:1}],{duration:620,delay:T1+T2*.64,fill:'backwards'});
  a.onfinish=()=>{e.style.transformOrigin=''}}
 let t0=0;
 const adim=now=>{if(!t0)t0=now;const t=now-t0;
  if(t<T1){kare1(1-.18*io(t/T1),1,0,0,1);requestAnimationFrame(adim);return}       // geri çekilir
  const p=Math.min(1,(t-T1)/T2),s=.82*Math.exp(LK*Math.pow(p,1.5));             // hızlanarak üstümüze gelir
  kare1(s,1-(koyu?yumu(.74,1,p):yumu(.7,.93,p)),yumu(0,.45,p),Math.sin(Math.PI*Math.min(1,p/.4))*.9,1-(koyu?yumu(.74,.76,p):yumu(.6,.76,p)));
  if(p<1)requestAnimationFrame(adim);else bitir()};
 requestAnimationFrame(adim)}
'''

import json
# açılışta çizilen adam: eleman.svg'deki çizgiler (simge değişirse açılış da değişir)
ADAM = [{"d": m.group(1), "dolu": bool(m.group(2))} for m in re.finditer(r'<path d="([^"]+)"( fill="#[0-9A-Fa-f]{3,6}")?\s*/>', ELEMAN_SVG.split("clip-path=")[1])]
assert len(ADAM) >= 3, ADAM
JS = JS.replace('__KARE__', json.dumps(SQ)).replace('__ADAM__', json.dumps(ADAM))

# ---------- üst çubuk: Eleman simgesi (menü) ----------
i = s.find('<div id="logo"')
j = s.find("</div>", i) + 6
assert i > 0 and s[i:j].count("lgS") >= 1
s = s[:i] + ('<button id="logo" type="button" aria-haspopup="menu" aria-expanded="false" title="Ana sayfa ve uygulamalar">'
             '<svg aria-hidden="true"><use href="#ikEleman"/></svg><span class="lAd"><b>Eleman</b><span id="lUyg"></span></span>'
             '<svg class="lOk" viewBox="0 0 12 8" aria-hidden="true"><path d="M1.6 1.8 6 6.2l4.4-4.4"/></svg></button>\n'
             ' <div id="uMenu" role="menu" aria-label="Ana sayfa ve uygulamalar"><div class="uKutu">'
             '<button type="button" role="menuitem" class="uApp" data-u="ana" style="--r:236,170,0"><span class="uIk uEv"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.6 12 3.6l8.5 7v9.1a1 1 0 0 1-1 1H15v-6.2H9v6.2H4.5a1 1 0 0 1-1-1z"/></svg></span>'
             '<i class="uNokta"></i><b>Ana sayfa</b><small id="mDH"></small></button>'
             '<button type="button" role="menuitem" class="uApp" data-u="asorti" style="--r:0,113,227"><svg class="uIk" aria-hidden="true"><use href="#ikAsorti"/></svg>'
             '<i class="uNokta"></i><b>Asorti Aracı</b><small id="mDA"></small></button>'
             '<button type="button" role="menuitem" class="uApp" data-u="olcu" style="--r:22,138,73"><svg class="uIk" aria-hidden="true"><use href="#ikOlcu"/></svg>'
             '<i class="uNokta"></i><b>Ölçü Tablosu</b><small id="mDO"></small></button></div>'
             '<div class="uAlt"><kbd>Ctrl</kbd><span>+</span><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><span>ile her yerden geçebilirsin</span></div></div>') + s[j:]
r('<body>\n<div id="bar">', '<body>\n' + SPRITE + ACILIS_HTML + '<div id="bar">')
r('<div id="tabs" role="tablist"></div>', '<div id="tabs" role="tablist" aria-label="Asorti sayfaları"></div><div id="tabsO" role="tablist" aria-label="Ölçü Tablosu sayfaları"></div>')
r('<div id="durum" title="Gerber köprüsünün durumu">', '<button id="hafiza" type="button" title="Ölçü Tablosu ortak hafızası"><i></i><span>Ortak hafıza</span></button>\n  <div id="durum" title="Gerber köprüsünün durumu">')
# ---------- ⚙ menüsü: açık uygulamaya göre bölümler ----------
r('  <h4>Excel kayıt klasörü</h4>', '  <div class="mAsorti">\n  <h4>Excel kayıt klasörü</h4>')
r('<div id="gbNot"></div></div>\n  <div class="alt">',
  '<div id="gbNot"></div></div>\n  </div>\n'
  '  <div class="mOlcu"><h4>Ölçü Tablosu</h4>\n'
  '  <div class="blok"><div class="not">Müşteriler ve şablonlar, kayıt klasörleri, tarayıcı, ortak hafıza.</div>\n'
  '   <div class="satir dug"><button type="button" id="olAyar">Ölçü Tablosu ayarları…</button></div></div></div>\n'
  '  <div class="alt">')
r('title="Ayarlar: görünüm, gece ışığı, Excel kayıt klasörü, güncelleme"', 'title="Ayarlar: görünüm, gece ışığı, uygulama ayarları, güncelleme"')

# ---------- ana sayfa, boş sayfa ekranları, Ölçü sayfalarının kabı ----------
ANA = '''<main id="ana" aria-label="Ana sayfa"><iframe id="secim" src="sistem/secim/secim.html" title="Ana sayfa"></iframe><div class="anaIc">
 <div class="anaUst"><svg class="anaIk" aria-hidden="true"><use href="#ikEleman"/></svg><h1 id="anaSelam">Merhaba</h1><p>Hangi işi yapalım?</p></div>
 <div class="kartlar">
  <button type="button" class="kart" data-u="asorti"><svg class="kIk" aria-hidden="true"><use href="#ikAsorti"/></svg>
   <span class="kMetin"><b>Asorti Aracı</b><span>Siparişi yaz, asortiyi hesapla, Excel'e kaydet. Pastalları Gerber'e gönder.</span></span>
   <span class="kDurum" id="dAsorti"></span><span class="kOk" aria-hidden="true"><svg viewBox="0 0 12 20"><path d="M2 2l8 8-8 8"/></svg></span></button>
  <button type="button" class="kart" data-u="olcu"><svg class="kIk" aria-hidden="true"><use href="#ikOlcu"/></svg>
   <span class="kMetin"><b>Ölçü Tablosu Aracı</b><span>Müşteri kağıdını tara, ölçü tablosunu kontrol et, Excel'e kaydet ve yazdır.</span></span>
   <span class="kDurum" id="dOlcu"></span><span class="kOk" aria-hidden="true"><svg viewBox="0 0 12 20"><path d="M2 2l8 8-8 8"/></svg></span></button>
 </div>
 <div class="anaAlt">Created by <b>Şamil Yeşil</b></div>
</div></main>
'''
ARTI = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>'
BOS_A = ('<div class="bosEkran" id="bosA" hidden><div class="bosK"><svg class="bosIk" aria-hidden="true"><use href="#ikAsorti"/></svg>'
         '<h2>Asorti Aracı</h2><p>Açık sayfa yok. Yeni bir sayfa aç; siparişi yaz, asortiyi hesapla.</p>'
         '<button type="button" class="bosYeni" id="bosYeniA">' + ARTI + 'Yeni sayfa</button></div></div>')
BOS_O = ('<div class="bosEkran" id="bosO" hidden><div class="bosK"><svg class="bosIk" aria-hidden="true"><use href="#ikOlcu"/></svg>'
         '<h2>Ölçü Tablosu Aracı</h2><p>Açık sayfa yok. Yeni bir sayfa aç; müşteri kağıdını tara ya da PDF\'ini bırak.</p>'
         '<button type="button" class="bosYeni" id="bosYeniO">' + ARTI + 'Yeni sayfa</button></div></div>')
r('<div id="sayfalar"></div>', ANA + '<div id="sayfalar">' + BOS_A + '</div><div id="sayfalarO">' + BOS_O + '</div>')

# ---------- görünüm (CSS) ----------
CSS = '''
/* ================= Eleman ================= */
/* renk: Eleman sarı, Asorti mavi (aynen), Ölçü yeşil. Açık uygulama html[data-uyg] ile seçilir */
html[data-uyg=ana]{--acc:#b57d00;--accs:rgba(245,176,0,.17)}
html[data-theme=dark][data-uyg=ana]{--acc:#ffc93c;--accs:rgba(255,201,60,.18)}
html[data-uyg=olcu]{--acc:#168a49;--accs:rgba(22,138,73,.12)}
html[data-theme=dark][data-uyg=olcu]{--acc:#34c77b;--accs:rgba(52,199,123,.2)}
/* sol üst: Eleman simgesi, basınca menü */
#logo{border:0;background:transparent;font:inherit;cursor:pointer;border-radius:11px;margin-left:-6px;padding:5px 14px 5px 6px;gap:9px;transition:background .2s}
#logo:hover,#logo[aria-expanded=true]{background:var(--tabh)}
#logo:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
#logo>svg:first-child{filter:drop-shadow(0 1px 1.5px rgba(150,105,0,.28)) drop-shadow(0 3px 6px rgba(150,105,0,.12))}
#logo .lAd{display:flex;align-items:center}
#logo b{font-weight:680;color:var(--ink)}
#lUyg{color:var(--mut);font-weight:500}
#lUyg:not(:empty)::before{content:'›';display:inline-block;margin:0 7px 0 8px;opacity:.55;font-weight:400}
#logo .lOk{width:11px;height:8px;fill:none;stroke:var(--mut);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;margin-left:2px;transition:transform .28s cubic-bezier(.2,.8,.2,1)}
#logo[aria-expanded=true] .lOk{transform:rotate(180deg)}
html.pencere #bar #logo{app-region:no-drag;-webkit-app-region:no-drag}
/* sol üstteki uygulama değiştirici: Eleman simgesinden yayılan cam panel, üç büyük uygulama kutusu (Dock / Cmd-Tab gibi) */
/* panel gövdeye taşınır (bkz. uMenuTasi): üst çubuğun kendi bulanıklığı, içindekilerin arkadaki sayfayı bulanıklaştırmasını engelliyor */
#uMenu{position:fixed;top:52px;left:8px;z-index:40;width:468px;padding:10px;border-radius:24px;
 background:rgba(255,255,255,.76);-webkit-backdrop-filter:blur(30px) saturate(1.9);backdrop-filter:blur(30px) saturate(1.9);border:1px solid rgba(255,255,255,.88);
 box-shadow:inset 1px 1px 0 rgba(255,255,255,.95),0 0 0 1px rgba(30,44,90,.08),0 12px 28px -12px rgba(30,44,90,.3),0 36px 84px -24px rgba(30,44,90,.46);
 transform-origin:26px 0;opacity:0;visibility:hidden;transform:translateY(-8px) scale(.94);
 transition:opacity .15s ease-in,transform .2s cubic-bezier(.4,0,.6,1),visibility 0s linear .2s;app-region:no-drag;-webkit-app-region:no-drag}
html[data-theme=dark] #uMenu{background:rgba(34,38,52,.8);border-color:rgba(255,255,255,.13);
 box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 0 0 1px rgba(0,0,0,.45),0 36px 84px -24px rgba(0,0,0,.78)}
#uMenu.on{opacity:1;visibility:visible;transform:none;transition:opacity .2s ease-out,transform .4s cubic-bezier(.2,.9,.25,1.12),visibility 0s}
#uMenu .uKutu{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#uMenu .uApp{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:16px 8px 13px;border:0;border-radius:17px;background:transparent;
 color:var(--ink);cursor:pointer;text-align:center;font:inherit;transition:background .2s,box-shadow .2s,transform .28s cubic-bezier(.2,.9,.25,1.15)}
#uMenu.on .uApp{animation:uGel .44s cubic-bezier(.2,.9,.25,1.1) backwards}
#uMenu.on .uApp:nth-child(2){animation-delay:.045s}#uMenu.on .uApp:nth-child(3){animation-delay:.09s}
@keyframes uGel{from{opacity:0;transform:translateY(10px) scale(.95)}}
#uMenu .uApp:hover{background:rgba(255,255,255,.62);transform:translateY(-2px);
 box-shadow:inset 1px 1px 0 rgba(255,255,255,.95),0 0 0 1px rgba(30,44,90,.06),0 12px 24px -12px rgba(30,44,90,.38)}
html[data-theme=dark] #uMenu .uApp:hover{background:rgba(255,255,255,.08);box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 12px 24px -12px rgba(0,0,0,.6)}
#uMenu .uApp:active{transform:scale(.97)}
#uMenu .uApp:focus-visible{outline:2px solid rgb(var(--r));outline-offset:2px}
#uMenu .uApp.on{background:rgba(var(--r),.13);box-shadow:inset 0 0 0 1.5px rgba(var(--r),.5),0 12px 26px -14px rgba(var(--r),.6)}
html[data-theme=dark] #uMenu .uApp.on{background:rgba(var(--r),.2);box-shadow:inset 0 0 0 1.5px rgba(var(--r),.62),0 12px 26px -14px rgba(var(--r),.55)}
#uMenu .uIk{width:58px;height:58px;flex:none;margin-bottom:9px;filter:drop-shadow(0 7px 12px rgba(var(--r),.36)) drop-shadow(0 1px 2px rgba(0,0,0,.14));
 transition:transform .32s cubic-bezier(.2,.9,.25,1.25)}
#uMenu .uApp:hover .uIk{transform:scale(1.07) translateY(-1px)}
#uMenu .uEv{display:grid;place-items:center;border-radius:15px;background:linear-gradient(#ffe36e,#ffc21a)}
#uMenu .uEv svg{width:30px;height:30px;fill:none;stroke:#1d1d1f;stroke-width:1.8;stroke-linejoin:round}
#uMenu .uApp b{font-size:13.5px;font-weight:650;letter-spacing:-.01em}
#uMenu .uApp small{font-size:11.5px;color:var(--mut);line-height:1.3;min-height:30px;max-width:136px}
#uMenu .uNokta{position:absolute;top:80px;left:50%;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:rgb(var(--r));opacity:0;transition:opacity .2s}
#uMenu .uApp.acik .uNokta{opacity:.85}
#uMenu .uAlt{display:flex;align-items:center;justify-content:center;gap:5px;margin:8px 6px 1px;padding-top:9px;border-top:1px solid var(--line);font-size:11.5px;color:var(--mut)}
#uMenu .uAlt span:last-child{margin-left:4px}
#uMenu kbd{font:600 11px/1 inherit;font-family:inherit;min-width:20px;text-align:center;padding:3px 6px;border-radius:6px;color:var(--ink);background:rgba(255,255,255,.75);
 box-shadow:inset 0 -1px 0 rgba(30,44,90,.14),0 0 0 1px rgba(30,44,90,.1)}
html[data-theme=dark] #uMenu kbd{background:rgba(255,255,255,.1);box-shadow:inset 0 -1px 0 rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.13)}
@media (prefers-reduced-motion:reduce){#uMenu,#uMenu .uApp,#uMenu .uIk{transition:none;animation:none}}
/* sekme şeritleri: açık uygulamanınki görünür, geçerken yumuşakça belirir */
html[data-uyg=ana] #serit>*{display:none}
html[data-uyg=asorti] #tabsO,html[data-uyg=olcu] #tabs{display:none}
#tabsO{display:flex;align-items:center;gap:4px;overflow-x:auto;scrollbar-width:none;padding:6px 2px;min-width:0;scroll-behavior:smooth}
#tabsO::-webkit-scrollbar{display:none}
html[data-uyg=asorti] #tabs,html[data-uyg=olcu] #tabsO,html:not([data-uyg=ana]) #yeni{animation:serGir .34s cubic-bezier(.2,.8,.2,1)}
@keyframes serGir{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
/* Gerber durumu yalnız Asorti'de; bağlantı sorunu her yerde görünür */
html:not([data-uyg=asorti]) #durum:not(.bad):not(.bekle){display:none}
#hafiza{display:none;align-items:center;gap:6px;height:28px;padding:0 10px;border:0;border-radius:14px;background:var(--tabh);font-size:12px;color:var(--mut);cursor:pointer}
html[data-uyg=olcu] #hafiza{display:flex}
#hafiza:hover{color:var(--ink)}
#hafiza i{width:7px;height:7px;border-radius:50%;background:var(--mut)}
#hafiza.ok i{background:var(--ok);box-shadow:0 0 0 3px rgba(31,157,85,.18)}
#hafiza.gonder i{background:#ff9f0a;animation:nb 1.2s ease-in-out infinite}
#hafiza.err i{background:#ff9f0a}
#hafiza.yok i{background:var(--bad)}
#menu .mAsorti,#menu .mOlcu{display:none}
html[data-uyg=asorti] #menu .mAsorti,html[data-uyg=olcu] #menu .mOlcu{display:block}
/* katmanlar: ana sayfa, Asorti sayfaları, Ölçü sayfaları. Geçişler yumuşak; gizli olan çalışmaya devam eder */
#ana,#sayfalarO{position:absolute;top:54px;left:0;right:0;bottom:0;overflow:hidden}
#sayfalarO iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:none;background:var(--bg)}
#sayfalarO iframe.on{display:block;z-index:2}
#sayfalarO iframe.yukleniyor{display:block;visibility:hidden;z-index:0}
#ana,#sayfalar,#sayfalarO{transition:opacity .34s cubic-bezier(.2,.8,.2,1),transform .42s cubic-bezier(.2,.8,.2,1),visibility 0s}
html:not([data-uyg=ana]) #ana,html:not([data-uyg=asorti]) #sayfalar,html:not([data-uyg=olcu]) #sayfalarO{visibility:hidden;opacity:0;pointer-events:none;transition:opacity .22s ease,transform .22s ease,visibility 0s linear .22s}
html:not([data-uyg=ana]) #ana{transform:scale(.985)}
@media (prefers-reduced-motion:reduce){#ana,#sayfalar,#sayfalarO{transition:none!important}}
/* açık sayfa yokken: boş ekran */
/* "bos" adı kullanılmaz: Asorti'nin ayarlarında .yol.bos var (Excel klasörü seçilmedi); çakışınca ayarları kapatıyordu */
.bosEkran{position:absolute;inset:0;z-index:3;display:grid;place-items:center;padding:24px}
.bosEkran[hidden]{display:none}
#bosA{background:radial-gradient(55vmax 48vmax at 10% 6%,rgba(120,170,255,.30),transparent 62%),radial-gradient(50vmax 44vmax at 92% 10%,rgba(190,160,255,.22),transparent 62%),radial-gradient(56vmax 50vmax at 78% 98%,rgba(255,200,170,.25),transparent 62%),var(--bg)}
#bosO{background:radial-gradient(55vmax 48vmax at 10% 6%,rgba(90,200,140,.28),transparent 62%),radial-gradient(50vmax 44vmax at 92% 10%,rgba(180,215,140,.22),transparent 62%),radial-gradient(56vmax 50vmax at 78% 98%,rgba(255,205,175,.24),transparent 62%),var(--bg)}
html[data-theme=dark] #bosA{background:radial-gradient(55vmax 48vmax at 10% 6%,rgba(40,80,200,.30),transparent 62%),radial-gradient(56vmax 50vmax at 78% 98%,rgba(90,50,120,.25),transparent 62%),var(--bg)}
html[data-theme=dark] #bosO{background:radial-gradient(55vmax 48vmax at 10% 6%,rgba(20,110,60,.30),transparent 62%),radial-gradient(56vmax 50vmax at 78% 98%,rgba(60,90,40,.22),transparent 62%),var(--bg)}
.bosK{text-align:center;max-width:440px;animation:bosGir .5s cubic-bezier(.2,.8,.2,1) both}
@keyframes bosGir{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}
.bosIk{width:84px;height:84px;display:block;margin:0 auto 18px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.10)) drop-shadow(0 12px 24px rgba(0,0,0,.12))}
.bosK h2{margin:0;font-size:28px;font-weight:700;letter-spacing:-.03em}
.bosK p{margin:10px 0 24px;font-size:15px;line-height:1.5;color:var(--mut)}
.bosYeni{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 22px 0 18px;border:0;border-radius:22px;color:#fff;font:600 15px/1 inherit;cursor:pointer;
 background:linear-gradient(180deg,#4da6ff,#0071e3);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 8px 22px rgba(0,113,227,.32);transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s}
#bosYeniO{background:linear-gradient(180deg,#3cc47c,#168a49);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 8px 22px rgba(22,138,73,.30)}
.bosYeni:hover{transform:translateY(-2px)}.bosYeni:active{transform:scale(.97)}
.bosYeni svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}
/* ana sayfa: 3B seçim ekranı (sistem/secim/secim.html). Pencerenin tamamını kaplar; ana sayfadayken üst çubuk saydam, yazı ve
   düğmeleri açık renk (sahne hep koyu). WebGL yoksa ya da kurulamazsa secimVar kalkar, eski kartlı sayfa görünür */
#secim{display:none}
html.secimVar #secim{display:block;position:absolute;inset:0;width:100%;height:100%;border:0;background:#15181d;color-scheme:dark}
html.secimVar #ana{top:0;background:#15181d}
html.secimVar #ana .anaIc{display:none}
html.secimVar[data-uyg=ana] #ana{transition:opacity .6s cubic-bezier(.3,0,.2,1),transform .6s cubic-bezier(.3,0,.2,1),visibility 0s}
html.secimVar:not([data-uyg=ana]) #ana{transform:none}
html.secimVar body #bar{transition:background-color .45s ease,border-color .45s ease,box-shadow .45s ease}
html.secimVar:is([data-uyg=ana],.dalis) body #bar{background:transparent;border-bottom-color:transparent;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}
html.secimVar:is([data-uyg=ana],.dalis) body #bar>:is(#logo,#sag,#pk){--ink:#f3f3f1;--mut:rgba(235,238,245,.62);--tabh:rgba(255,255,255,.1);--line:rgba(255,255,255,.14);--acc:#ffc93c;--accs:rgba(255,201,60,.18)}
html.secimVar[data-uyg=ana] body #pk button:hover{background:rgba(255,255,255,.08)}
html.secimVar[data-uyg=ana] body #pk button:active{background:rgba(255,255,255,.13)}
html.secimVar[data-uyg=ana] body #pk #pkK:hover{background:#c42b1c}
html.secimVar:is([data-uyg=ana],.dalis) body #logo::after{opacity:0}
/* açılış: Eleman simgesi ortada; küçülüp büyüyerek uygulamayı açar */
#acilis{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;background:var(--bg);pointer-events:none}
#acilis .aIk{width:104px;height:104px;display:block}
#acilis canvas{position:absolute;left:0;top:0;display:none}
html.acildi #acilis{display:none}
''' + ANA_CSS + '''
'''
r("</style></head>", CSS + "</style></head>")

# ---------- davranış (Asorti'nin koduna dokunulan yerler) ----------
# yerel yedek: Eleman'ın kayıtları da (eleman-...) diske yedeklensin
r("for(const k in d)if(k.startsWith('asorti-')&&", "for(const k in d)if((k.startsWith('asorti-')||k.startsWith('eleman-'))&&")
r("if(k&&k.startsWith('asorti-'))d[k]=localStorage.getItem(k)", "if(k&&(k.startsWith('asorti-')||k.startsWith('eleman-')))d[k]=localStorage.getItem(k)")
# yerel yedek zamanlı: disk yedeği pencerenin yerel kaydından yeniyse açılışta ondan geri gelir (bilgisayar program açıkken kapanırsa)
r("/* çalışma sayfaları ve ayarlar pencerenin yerel kaydında (localStorage) durur; ayrıca diskte de yedeklenir (yerel_kayit.json).\n   Yeni pencere (ör. uygulama ilk kez kendi penceresinde açılınca) boş başlıyorsa her şey o yedekten geri gelir. */\n(()=>{try{if(localStorage.getItem('asorti-sayfalar')!==null||!/^https?:$/.test(location.protocol))return;\n const x=new XMLHttpRequest();x.open('GET','/yerel-kayit',false);x.send();if(x.status!==200)return;\n const d=JSON.parse(x.responseText||'{}');for(const k in d)if((k.startsWith('asorti-')||k.startsWith('eleman-'))&&typeof d[k]==='string'&&localStorage.getItem(k)===null)localStorage.setItem(k,d[k])}catch(e){}})();\nvar yedekT=0,yedekSon='';\nfunction yedekVeri(){const d={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(k.startsWith('asorti-')||k.startsWith('eleman-')))d[k]=localStorage.getItem(k)}return JSON.stringify(d)}\nfunction yerelYedek(hemen){clearTimeout(yedekT);\n const yap=()=>{try{const v=yedekVeri();if(v==='{}'||v===yedekSon)return;yedekSon=v;fetch('/yerel-kayit',{method:'POST',body:v,keepalive:v.length<60000}).catch(()=>{yedekSon=''})}catch(e){}};\n if(hemen)yap();else yedekT=setTimeout(yap,1500)}\n/* pencere kapanmadan hemen önce (uygulama penceresi çağırır): yedek beklemeden yazılsın */\nwindow.yedekAl=()=>{try{const v=yedekVeri();if(v==='{}')return false;const x=new XMLHttpRequest();x.open('POST','/yerel-kayit',false);x.send(v);yedekSon=v;return x.status===200}catch(e){return false}};",
  '/* çalışma sayfaları ve ayarlar pencerenin yerel kaydında (localStorage) durur; ayrıca diskte de yedeklenir (yerel_kayit.json).\n   Yerel kayıt boşsa ya da disk yedeği ondan yeniyse açılışta her şey disk yedeğinden geri gelir. Disk yedeği hemen yazılır; pencerenin\n   yerel kaydı diske birkaç saniye (çok yazılınca daha da) geç iner: program kapanırken bilgisayar kapanırsa ya da elektrik giderse eski\n   kalabilir. Hangisinin yeni olduğu yedek zamanından anlaşılır ("eleman-yedek-t": yedek yazılırken ikisine de yazılır). */\n(()=>{try{if(!/^https?:$/.test(location.protocol))return;\n const x=new XMLHttpRequest();x.open(\'GET\',\'/yerel-kayit\',false);x.send();if(x.status!==200)return;\n const d=JSON.parse(x.responseText||\'{}\'),bos=localStorage.getItem(\'asorti-sayfalar\')===null,yeni=(+d[\'eleman-yedek-t\']||0)>(+localStorage.getItem(\'eleman-yedek-t\')||0);\n if(!bos&&!yeni)return;\n for(const k in d)if((k.startsWith(\'asorti-\')||k.startsWith(\'eleman-\'))&&typeof d[k]===\'string\'&&(yeni||localStorage.getItem(k)===null))localStorage.setItem(k,d[k])}catch(e){}})();\nvar yedekT=0,yedekSon=\'\';\nfunction yedekVeri(){const d={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k!==\'eleman-yedek-t\'&&(k.startsWith(\'asorti-\')||k.startsWith(\'eleman-\')))d[k]=localStorage.getItem(k)}return JSON.stringify(d)}\nfunction zamanli(v){const t=String(Date.now());try{localStorage.setItem(\'eleman-yedek-t\',t)}catch(e){}return v.slice(0,-1)+\',"eleman-yedek-t":"\'+t+\'"}\'}\nfunction yerelYedek(hemen){clearTimeout(yedekT);\n const yap=()=>{try{const v=yedekVeri();if(v===\'{}\'||v===yedekSon)return;yedekSon=v;fetch(\'/yerel-kayit\',{method:\'POST\',body:zamanli(v),keepalive:v.length<60000}).catch(()=>{yedekSon=\'\'})}catch(e){}};\n if(hemen)yap();else yedekT=setTimeout(yap,1500)}\n/* pencere kapanmadan hemen önce (uygulama penceresi çağırır): yedek beklemeden yazılsın */\nwindow.yedekAl=()=>{try{const v=yedekVeri();if(v===\'{}\')return false;const x=new XMLHttpRequest();x.open(\'POST\',\'/yerel-kayit\',false);x.send(zamanli(v));yedekSon=v;return x.status===200}catch(e){return false}};')
# ⚙: Gerber sipariş tabloları (serim limiti, yazdırım, blok bafır, çıt): yeni asortilerin varsayılanları. Asorti sayfasında her iş
# kendi seçimini yapar (eskiden sayfadaki "tablolar" satırı bütün işlerde ortaktı, birinde silinen bafır ötekinde de silik geliyordu).
# Kullanıcı (3.9.5): "ayarlar bölümünü çok kalabalık yaptı, oyunlardaki gibi gelişmiş ayarlar olsun, her zaman ulaşmak isteyeceğim bölüm
# değil"; ardından "gerber bağlantısı ve excel ayarı da ekstrada olsa iyi olur": Asorti'nin üç bölümü (Excel kayıt klasörü, Gerber
# bağlantısı, Gerber sipariş tabloları) "Gelişmiş ayarlar" satırının altında; menü her açılışta kapalı gelir, satıra basınca açılır.
r('  <div class="mAsorti">\n  <h4>Excel kayıt klasörü</h4>', '  <div class="mAsorti">\n'
  '  <button type="button" class="gel" id="gelB" aria-expanded="false" aria-controls="gelK" title="Excel kayıt klasörü, Gerber bağlantısı, Gerber sipariş tabloları">Gelişmiş ayarlar'
  '<svg class="gelOk" viewBox="0 0 10 10" aria-hidden="true"><path d="M3.5 1.5L7 5l-3.5 3.5"/></svg></button>\n'
  '  <div id="gelK" class="gelK" inert><div class="gelIc">\n  <h4>Excel kayıt klasörü</h4>')
r('<div id="gbNot"></div></div>\n  </div>\n', '<div id="gbNot"></div></div>\n'
  '  <h4>Gerber sipariş tabloları</h4>\n  <div class="blok" id="gtB"></div>\n  </div></div>\n  </div>\n')
r("if(on){exGoster();gbGoster()}", "if(on){exGoster();gbGoster();gtGoster();gelAc(false,true)}")
r("</style></head>", "#gtB .gts:first-child{margin-top:0}.gts{flex-direction:column;align-items:stretch;gap:5px}.gts select{flex:none;min-width:0}"
  ".gts input{flex:none;min-width:0;height:28px;border-radius:8px;border:1px solid var(--line);background:var(--on);color:var(--ink);font:inherit;font-size:12.5px;padding:0 8px}"
  ".gel{display:flex;align-items:center;justify-content:space-between;width:100%;height:40px;margin:0 0 12px;padding:0 12px;border:0;border-radius:12px;"
  "background:var(--tabh);color:var(--ink);font:inherit;font-size:13px;text-align:left;cursor:pointer}.gel:hover{color:var(--acc)}"
  ".gelOk{width:10px;height:10px;fill:none;stroke:var(--mut);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;transition:transform .4s ease}"
  ".gel[aria-expanded=true] .gelOk{transform:rotate(90deg)}"
  ".gelK{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .5s cubic-bezier(.4,0,.2,1),opacity .45s ease}"
  ".gelK.ac{grid-template-rows:1fr;opacity:1}.gelIc{min-height:0;overflow:hidden;transform:translateY(-10px);transition:transform .5s cubic-bezier(.4,0,.2,1)}"
  ".gelK.ac .gelIc{transform:none}.gelK.sabit,.gelK.sabit .gelIc,.gel.sabit .gelOk{transition:none!important}"
  "@media (prefers-reduced-motion:reduce){.gelK,.gelIc,.gelOk{transition:none!important}}\n</style></head>")
# ⚙: sürüm bölümü. Güncellemeleri denetle ile önceki sürüme dönüş ayrı satırlarda, araları çizgili, gerçek düğme (eskiden alt alta
# iki küçük yazıydı, birine basarken ötekine basılabiliyordu). Dönüş satırı yalnız yedekte daha eski bir sürüm varsa görünür.
r('<div class="alt"><span id="surum"></span><button id="denetle" type="button">Güncellemeleri denetle</button></div>',
  '<h4>Sürüm</h4>\n  <div class="blok sur"><div class="srs"><span id="surum"></span><button id="denetle" type="button">Güncellemeleri denetle</button></div>'
  '<div class="srs srg" id="geriSat" hidden><span id="geriAd"></span><button id="geriDon" type="button">Geri dön</button></div></div>')
r("</style></head>", ".sur{padding:2px 12px}.srs{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:46px;font-size:13px;color:var(--ink)}"
  ".srs button{height:28px;padding:0 14px;border:0;border-radius:8px;background:var(--on);box-shadow:0 1px 2px rgba(0,0,0,.12);cursor:pointer;font-size:12.5px;color:var(--ink);white-space:nowrap}"
  ".srs button:hover{background:var(--accs);color:var(--acc)}.srs button:disabled{opacity:.5;cursor:default}.srs[hidden]{display:none}"
  ".srg{border-top:1px solid var(--line)}.srg span{color:var(--mut)}.srg button{color:#d70015}.srg button:hover{background:rgba(215,0,21,.09);color:#d70015}"
  "html[data-theme=dark] .srg button,html[data-theme=dark] .srg button:hover{color:#ff6961}html[data-theme=dark] .srg button:hover{background:rgba(255,105,97,.14)}\n</style></head>")
# güncellemeden sonraki "vX sürümüne güncellendi" yazısı önceki sürüme dönüşte "dönüldü" olsun
r("function guncellendiYaz(g){yaziKilit=Date.now()+6000;durumYaz('ok','v'+g+' sürümüne güncellendi');setTimeout(nabiz,6100)}",
  "function guncellendiYaz(g){let geri=false;try{geri=localStorage.getItem('eleman-geri-donus')===g;localStorage.removeItem('eleman-geri-donus')}catch(e){}yaziKilit=Date.now()+6000;durumYaz('ok','v'+g+' sürümüne '+(geri?'dönüldü':'güncellendi'));setTimeout(nabiz,6100)}")
# görünüm ve "kaydet" haberi Ölçü sayfalarına da gitsin
r("document.querySelectorAll('#sayfalar iframe').forEach(f=>{try{f.contentDocument.documentElement.dataset.theme=t}catch(e){}temaYolla(f,t)})",
  "document.querySelectorAll('#sayfalar iframe,#sayfalarO iframe').forEach(f=>{try{f.contentDocument.documentElement.dataset.theme=t}catch(e){}temaYolla(f,t)})")
r("function sayfalarKaydetsin(){document.querySelectorAll('#sayfalar iframe').forEach(",
  "function sayfalarKaydetsin(){document.querySelectorAll('#sayfalar iframe,#sayfalarO iframe').forEach(")
# Yeni sayfa: açık uygulamanın sekmesi
r("$('yeni').onclick=yeni;", "$('yeni').onclick=()=>UYG==='olcu'?yeniO():yeni();")
r("$('serit').addEventListener('dblclick',e=>{if(e.target===$('serit')||e.target===$('tabs'))yeni()});",
  "$('serit').addEventListener('dblclick',e=>{if(UYG==='ana')return;if(e.target===$('serit')||e.target===$('tabs')||e.target===$('tabsO'))UYG==='olcu'?yeniO():yeni()});")
r("$('surum').textContent=j.surum?'Asorti Aracı v'+j.surum:'';", "$('surum').textContent=j.surum?'Eleman v'+j.surum:'';")
r("confirm('Asorti Aracı v'+G.yeni", "confirm('Eleman v'+G.yeni")
r("masaüstündeki Asorti Aracı simgesinden aç", "masaüstündeki Eleman simgesinden aç")
r("durumYaz(j.kopru?'ok':'bad',j.kopru?'Gerber bağlı':'Gerber köprüsü kapalı')}", "durumYaz(j.kopru?'ok':'bad',j.kopru?'Gerber bağlı':'Gerber köprüsü kapalı');GB=j.gerber===false?'yok':j.kopru?'ok':'bad';anaYaz()}")
# Asorti sekme adları ve Gerber işi bilgisi kalıcı (sayfa uyurken / program yeniden açılınca sekme adı kalsın)
r("const info={};", "const info={};for(const id of (S.list||[]))if(S.ad&&S.ad[id])info[id]={ad:S.ad[id]};")
r("info[d.id]={ad:d.ad,busy:d.busy,bitti:d.bitti};ciz()}}", "info[d.id]={ad:d.ad,busy:d.busy,bitti:d.bitti};kaliciA(d.id);ciz()}}")
r("S.list.splice(i,1);delete info[id];", "S.list.splice(i,1);delete info[id];if(S.ad)delete S.ad[id];if(S.ms)delete S.ms[id];")
# sayfa kendiliğinden açılmaz: son sayfa kapanınca boş ekran
r("if(!S.list.length){const n=yeniId();S.list.push(n);giris=n;S.on=n}else if(S.on===id)S.on=S.list[Math.max(0,i-1)];",
  "if(!S.list.length)S.on='';else if(S.on===id)S.on=S.list[Math.max(0,i-1)];")
r("sekmeCik(b)});\n sayfaGoster(S.on);", "sekmeCik(b)});\n if(S.on)sayfaGoster(S.on);else bosGoster('A');")
r("function sayfaGoster(id){const f=frame(id);if(gosterilen===f)return;gosterilen=f;",
  "function sayfaGoster(id){$('bosA').hidden=true;const f=frame(id);sonA[id]=Date.now();if(gosterilen===f)return;gosterilen=f;")
r("f.classList.remove('yukleniyor');f.classList.add('on');\n  try{const w=f.contentWindow;if(w&&w.sayfaBelir)w.sayfaBelir()}catch(e){}};",
  "f.classList.remove('yukleniyor');f.classList.add('on');\n  try{const w=f.contentWindow;if(w&&w.sayfaBelir)w.sayfaBelir()}catch(e){};setTimeout(uyutA,400)};")
# bildirime / Windows bildirimine tıklayınca Asorti'ye geçilir
r("tik:d.id!==S.on?()=>ac(d.id):null", "tik:(d.id!==S.on||UYG!=='asorti')?()=>{uygGit('asorti');ac(d.id)}:null")
r("ipucu:d.id!==S.on?'Sayfaya gitmek için tıkla':''", "ipucu:(d.id!==S.on||UYG!=='asorti')?'Sayfaya gitmek için tıkla':''")
r("if(d.t==='git'&&S.list.includes(d.id))ac(d.id);", "if(d.t==='git'&&S.list.includes(d.id)){uygGit('asorti');ac(d.id)}")
# açılış: sayfa kendiliğinden açılmaz; arkada yalnız Gerber işi süren sayfalar yüklenir (diğerleri ilk açılınca)
r("if(!S.list.length)yeni();else{if(!S.list.includes(S.on))S.on=S.list[0];ac(S.on);",
  "if(!S.list.length){S.on='';ciz()}else{if(!S.list.includes(S.on))S.on=S.list[0];ac(S.on);")
r("const digerleri=()=>S.list.forEach(frame),", "const digerleri=()=>S.list.forEach(id=>{if(id!==S.on&&mesgulA(id))frame(id)}),")
r("function ciz(){let onceki=null;", "function ciz(){setTimeout(()=>{try{anaYaz()}catch(e){}},0);let onceki=null;")
# açılış ekranı: Eleman ana sayfayla açılır; ekran çizilince yerel açılış ekranı kalkar ve simge uygulamayı açar
r("(()=>{const f=document.querySelector('#sayfalar iframe[data-id=\"'+S.on+'\"]');let gitti=false;",
  "(()=>{const f=UYG==='ana'?null:document.querySelector('#sayfalar iframe[data-id=\"'+S.on+'\"]');let gitti=false;")
r(" const gonder=()=>{if(gitti)return;gitti=true;fetch('/hazir',{method:'POST',body:'{}'}).catch(()=>{})},",
  " const gonder=()=>{if(gitti)return;gitti=true;fetch('/hazir',{method:'POST',body:'{}'}).catch(()=>{});acilisBekle()},")
r(" if(!f)return bildir();", " if(!f)return Promise.race([Promise.all([document.fonts.ready,secimHazirS]),new Promise(r=>setTimeout(r,2500))]).then(()=>setTimeout(bildir,40),bildir);")
JS += r'''
/* ---------- ⚙ Gerber sipariş tabloları: yeni asortilerin varsayılanları (Asorti sayfasının localStorage kaydı, cfg) ---------- */
const GT_K='asorti-gerber-v1',GT_V={a:'YAZ-DKSLI',b:'BAFIR-005',g:'P-NOTCH',ly:'TEK-AYNIYON-NES',ln:'TEK-FARKLIYON-NES'},
 GT=[['ln','Serim limiti · yönsüz','lay'],['ly','Serim limiti · yönlü','lay'],['a','Yazdırım','annot'],['b','Blok bafır','block'],['g','Çıt','']],
 gtEsc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
let gtL=null;
function gtOku(){let d={};try{d=JSON.parse(localStorage.getItem(GT_K)||'{}')||{}}catch(e){}d.cfg=Object.assign({},GT_V,d.cfg||{});
 if(!d.cfgS){if(!d.cfg.b)d.cfg.b='BAFIR-005';d.cfgS=2;try{localStorage.setItem(GT_K,JSON.stringify(d))}catch(e){}}return d}
function gtYaz(k,v){const d=gtOku();d.cfg[k]=v;try{localStorage.setItem(GT_K,JSON.stringify(d))}catch(e){}}
async function gtGoster(){const B=$('gtB');if(!B)return;
 if(!gtL){try{const j=await (await fetch('/gerber-tablo',{cache:'no-store'})).json();gtL=j&&j.var?j:{}}catch(e){gtL={}}}
 const c=gtOku().cfg;
 B.innerHTML=GT.map(([k,t,L])=>{const v=c[k]||'',ls=gtL[L]||[];let h;
  if(ls.length){const o=(k=='b'?['']:[]).concat(ls);if(v&&!ls.includes(v))o.push(v);h='<select data-k="'+k+'">'+o.map(x=>'<option value="'+gtEsc(x)+'"'+(x===v?' selected':'')+'>'+(x?gtEsc(x):'Yok')+'</option>').join('')+'</select>'}
  else h='<input data-k="'+k+'" value="'+gtEsc(v)+'" spellcheck="false">';
  return '<div class="satir gts"><span>'+t+'</span>'+h+'</div>'}).join('');
 B.querySelectorAll('[data-k]').forEach(e=>e.onchange=()=>gtYaz(e.dataset.k,e.value.trim().toLocaleUpperCase('tr')))}

/* ---------- ⚙ Gelişmiş ayarlar: nadiren gereken bölümler kapalı durur (menü her açılışta kapalı gelir) ---------- */
/* yumuşak açılır kapanır; açılınca bölüm menüde görünmüyorsa menü de yavaşça kayar (düğme üstte kalır). aninda: menü açılırken animasyonsuz kapat */
function gelAc(ac,aninda){const b=$('gelB'),k=$('gelK'),m=$('menu');if(!b||!k)return;b.setAttribute('aria-expanded',ac?'true':'false');k.inert=!ac;
 if(aninda){k.classList.add('sabit');b.classList.add('sabit');k.classList.toggle('ac',ac);void k.offsetHeight;k.classList.remove('sabit');b.classList.remove('sabit');return}
 k.classList.toggle('ac',ac);if(!ac)return;
 k.addEventListener('transitionend',function f(e){if(e.target!==k||e.propertyName!=='grid-template-rows')return;k.removeEventListener('transitionend',f);
  if(!k.classList.contains('ac'))return;const r=k.getBoundingClientRect(),mr=m.getBoundingClientRect(),bt=b.getBoundingClientRect(),
   ek=Math.min(r.bottom-mr.bottom+14,bt.top-mr.top-14);if(ek>0)m.scrollBy({top:ek,behavior:'smooth'})})}
$('gelB').onclick=()=>gelAc($('gelB').getAttribute('aria-expanded')!=='true');

/* ---------- önceki sürüme dönüş (⚙): son güncellemeden önceki sürüm kurulumdaki yedekte durur ---------- */
async function oncekiYaz(){const b=$('geriDon'),sat=$('geriSat');if(!b||!sat)return;
 try{const j=await (await fetch('/onceki-surum',{cache:'no-store'})).json();if(j&&j.var){b.dataset.surum=j.surum;$('geriAd').textContent='Önceki sürüm v'+j.surum;sat.title=j.tarih?'Eleman v'+j.surum+' · '+j.tarih:'';sat.hidden=false}else sat.hidden=true}catch(e){sat.hidden=true}}
$('geriDon').onclick=async()=>{const b=$('geriDon'),hedef=b.dataset.surum;if(!hedef||guncelleniyor)return;
 if(Object.values(info).some(d=>d.busy)){alert('Gerber\'e gönderilen pastallar var. Onlar bitince dön.');return}
 if(Object.values(infoO).some(d=>d.busy)){alert('Ölçü Tablosu bir kağıt okuyor ya da kaydediyor. Bitince dön.');return}
 if(!confirm('Eleman v'+hedef+' sürümüne dönülsün mü?\n\nÇalışma sayfaların ve ayarların korunur. Pencere birkaç saniye içinde kendiliğinden yenilenir.'))return;
 const eskiId=sunucuId,
  isaret=v=>{try{if(v){localStorage.setItem('asorti_guncelleme',v);localStorage.setItem('eleman-geri-donus',v)}else{localStorage.removeItem('asorti_guncelleme');localStorage.removeItem('eleman-geri-donus')}}catch(e){}},
  birak=m=>{isaret(null);guncelleniyor=false;b.disabled=false;nabiz();if(m)alert(m)};
 b.disabled=true;guncelleniyor=true;menu(false);durumYaz('bekle','Önceki sürüme dönülüyor…');sayfalarKaydetsin();
 isaret(hedef);   // pencere yeniden açılırsa yeni pencere de dönülen sürümü yazsın (güncellemedeki gibi)
 let hata=null;try{const j=await (await fetch('/geri-don',{method:'POST',body:'{}',cache:'no-store'})).json();if(!j.ok)hata=j.hata||'bilinmeyen hata'}catch(e){}
 if(hata){birak(hata);return}
 await bekle(800);const t0=Date.now();let acildi=false;
 while(Date.now()-t0<90000){try{const r=await fetch('/nabiz',{cache:'no-store'});if(r.ok){const j=await r.json();if(j.id&&j.id!==eskiId){acildi=true;break}}}catch(e){}await bekle(400)}
 if(!acildi){birak('Önceki sürüme dönülemedi. Birazdan tekrar dene.');return}
 try{sessionStorage.setItem('asorti-guncellendi',hedef)}catch(e){}
 yenileniyor=true;sayfalarKaydetsin();setTimeout(()=>location.reload(),200)};
oncekiYaz();
'''
r("/* açılışta önce görünen sayfa yüklenir, diğerleri hemen ardından", JS + "/* açılışta önce görünen sayfa yüklenir, diğerleri hemen ardından")
# açık cam dosyası en sonda: kabuğun kendi stilinden sonra gelsin
r("</style></head>", '</style><link rel="stylesheet" href="sistem/eleman_cam.css"></head>')
open(out, "w", encoding="utf-8", newline="\n").write(s)
print("Eleman kabuğu:", out, len(s))
