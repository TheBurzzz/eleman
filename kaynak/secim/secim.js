// Eleman ana sayfası: 3B seçim ekranı (Asorti Aracı · Ölçü Tablosu).
// Kaynak budur; Eleman/sistem/secim/secim.js bundan üretilir: python3 kaynak/secim/derle.py (elle değiştirilmez).
// Kabuk (uygulama.html) bu sayfayı #ana içinde iframe olarak açar ve iletiyle konuşur:
//   kabuk -> sayfa  {secim:1, t:'durum', gorunur, etkin}   ana sayfa görünüyor mu, pencere önde mi
//   sayfa -> kabuk  {secim:1, t:'hazir'}                   ilk kare çizildi (açılış ekranı kalkabilir)
//                   {secim:1, t:'ac', u:'asorti'|'olcu'}   kullanıcı bir uygulamayı seçti
//                   {secim:1, t:'hata'}                    WebGL yok ya da kurulamadı: kabuk eski kartlı sayfayı gösterir
// Görünmüyorken ya da pencere arkadayken hiç çizmez (ekran kartı ve işlemci boş kalır); uzun süre görünmezse
// ekran kartındaki ara belleklerini bırakır, dönünce yeniden kurar.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
{
// ============================================================ yardımcılar
const $ = s => document.querySelector(s);
const prm = new URLSearchParams(location.search);
const TEST = prm.has('t');
const AZ = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FILM = prm.has('film');
// kabukla konuşma (tek başına açıldıysa ana yoktur: deneme için)
const ana = window.parent !== window ? window.parent : null;
const yolla = m => { try { if (ana) ana.postMessage(Object.assign({ secim: 1 }, m), '*'); } catch (e) {} };
let hazirYollandi = false;
const kurulamadi = e => { try { console.error(e); } catch (x) {} if (!hazirYollandi) { hazirYollandi = true; yolla({ t: 'hata' }); } };
addEventListener('error', e => kurulamadi(e.error || e.message));
addEventListener('unhandledrejection', e => kurulamadi(e.reason));
if (TEST) document.body.classList.add('test');
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sat = x => x < 0 ? 0 : x > 1 ? 1 : x;
const yum = t => (t = sat(t), t * t * (3 - 2 * t));
const yum2 = t => (t = sat(t), t * t * t * (t * (t * 6 - 15) + 10));
const cik = t => (t = sat(t), 1 - (1 - t) ** 3);
const hdr = (hex, k) => new THREE.Color(hex).multiplyScalar(k);
let tohum = 11;
const rnd = () => { tohum |= 0; tohum = tohum + 0x6D2B79F5 | 0; let t = Math.imul(tohum ^ tohum >>> 15, 1 | tohum); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let ANIZO = 8;
const doku = (c, renkli = true) => { const t = new THREE.CanvasTexture(c); if (renkli) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANIZO; return t; };
// keskin baskı: doku bir kademe daha net okunur (yazılar ve çizgiler yumuşamasın)
const keskin = m => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\n diffuseColor *= texture2D( map, vMapUv, -.45 );\n#endif'); }; return m; };
const egri3 = (p0, c1, c2, p1, n = 10) => { const o = []; for (let i = 1; i <= n; i++) { const t = i / n, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3; o.push([a * p0[0] + b * c1[0] + c * c2[0] + d * p1[0], a * p0[1] + b * c1[1] + c * c2[1] + d * p1[1]]); } return o; };
const egri = (p0, c, p1, n = 8) => { const o = []; for (let i = 1; i <= n; i++) { const t = i / n, a = (1 - t) ** 2, b = 2 * (1 - t) * t, d = t * t; o.push([a * p0[0] + b * c[0] + d * p1[0], a * p0[1] + b * c[1] + d * p1[1]]); } return o; };
class Yay {   // kritik sönümlü yay: yumuşak, taşmasız hareket
  constructor(x, w) { this.x = x; this.v = 0; this.w = w; }
  adim(h, dt) { const w = this.w, a = w * w * (h - this.x) - 2 * w * this.v; this.v += a * dt; this.x += this.v * dt; return this.x; }
  koy(x) { this.x = x; this.v = 0; return x; }
}
function selamYaz() {
  const d = new Date(), s = d.getHours();
  const [h, p] = s < 5 ? ['İyi geceler', 'Geç oldu, ne üzerinde çalışıyoruz?'] : s < 11 ? ['Günaydın', 'Bu sabah ne üzerinde çalışıyoruz?'] : s < 17 ? ['İyi çalışmalar', 'Bugün ne üzerinde çalışıyoruz?'] : s < 22 ? ['İyi akşamlar', 'Bu akşam ne üzerinde çalışıyoruz?'] : ['İyi geceler', 'Geç oldu, ne üzerinde çalışıyoruz?'];
  $('#selamH').textContent = h; $('#selamP').textContent = p;
  $('#tarih').textContent = d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
}
selamYaz();

// ============================================================ çizici, sahne, son işlem
const ren = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance', stencil: false });
ANIZO = Math.min(16, ren.capabilities.getMaxAnisotropy());
ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.04;
ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFShadowMap; ren.shadowMap.autoUpdate = false;
const sahne = new THREE.Scene(); sahne.matrixWorldAutoUpdate = false;
const gokIsik = new THREE.HemisphereLight(0xd5deec, 0x1a1d22, .34), GOK0 = new THREE.Color(0xd5deec), _vr = new THREE.Color(), _vr2 = new THREE.Color();
sahne.environment = new THREE.PMREMGenerator(ren).fromScene(new RoomEnvironment(), 0.04).texture;
sahne.environmentIntensity = .32;
const kam = new THREE.PerspectiveCamera(30, 1, .05, 80); kam.layers.enable(1); kam.layers.enable(2);   // 1: arka plan, 2: yansımaya girmeyen ince detaylar
const spotA = new THREE.SpotLight(0xfff0dc, 24, 0, .6, .9, 2), spotO = new THREE.SpotLight(0xf2fff6, 20, 0, .6, .9, 2);
spotA.castShadow = true; spotA.shadow.mapSize.set(1024, 1024); spotA.shadow.radius = 4; spotA.shadow.bias = -.0003; spotA.shadow.normalBias = .015; spotA.shadow.camera.near = 1; spotA.shadow.camera.far = 9;
spotO.castShadow = true; spotO.shadow.mapSize.set(1024, 1024); spotO.shadow.radius = 4; spotO.shadow.bias = -.0004; spotO.shadow.normalBias = .02; spotO.shadow.camera.near = 1; spotO.shadow.camera.far = 9;
sahne.add(spotA, spotA.target, spotO, spotO.target);
{
  const a = new THREE.DirectionalLight(0xf4f6fb, .62); a.position.set(-3.2, 6.3, 5.6); a.target.position.set(.2, -.4, 0);
  sahne.add(a, a.target);
  const b = new THREE.DirectionalLight(0x7fb2ff, 1.4); b.position.set(-6, 2, -5); sahne.add(b);
  const c = new THREE.DirectionalLight(0x6fffb8, 1.1); c.position.set(6, 2, -5); sahne.add(c);
  sahne.add(gokIsik);
}
// arka plan: üretimden kesitler (video) — soğuk, koyu, ince teknik ızgara ile; nesneler ve yazılar öne çıkar
const VRENK = ["949da1", "9aa3a8", "96a0a6", "8998a3", "7c8d98", "73828b", "6a777d", "7a8385", "ada69d", "ada79e", "aca69d", "aca69c", "ada69c", "afa79d", "b0a99e", "afa69a", "a88b85", "a47f7c", "a57f7d", "a5827f", "a4807d", "a5807d", "a5807e", "a3817d", "a4948e", "aaa8a1", "aba8a1", "aba8a1", "aaa8a1", "aaa7a1", "aaa7a0", "a9a6a0", "a8a59f", "9c9d97", "686877", "504f6a", "53526d", "53526c", "474760", "403f58", "4b4a63", "4a4b5e", "677061", "778163", "767f62", "757e61", "747d61", "747d60", "747c5f", "71785c", "645d47", "5e503f", "5e503e", "5f513f", "5f513f", "60523f", "635341", "695a48", "8a7e73", "9a8f89", "9a8f89", "9a8f89", "998e89", "998e89", "998e89", "998e89", "91948f", "8d9c97", "8c9c97", "8c9b96", "8b9b96", "8a9a95", "899994", "889893", "8e9a96", "959e9a", "959e9a", "969f9b", "969f9b", "969f9b", "959f9a", "959f9a", "8e9691", "7b7b7a", "757272", "757272", "757272", "757272", "757272", "757272", "757272", "787778", "838289", "838289", "828188", "828188", "808087", "808087", "868890", "9ca0ad", "9ca1b2", "9ca2b3", "9da3b4", "9ea3b4", "9ca1b2", "9ca1b2", "9aa0ad", "929ca1"].map(h => new THREE.Color('#' + h));
const BOLUM = {"sure": 26.9, "bolum": [[0, "KUMAŞ"], [1.9, "PLOTTER"], [4.0, "KALIP"], [6.1, "KESİM"], [10.5, "DİKİM"], [18.6, "ÜRETİM"], [20.7, "KALİTE KONTROL"], [24.7, "PAKETLEME"]]};
const vid = document.createElement('video');
vid.muted = true; vid.defaultMuted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'auto';
vid.setAttribute('muted', ''); vid.setAttribute('playsinline', '');
vid.style.display = 'none'; document.body.appendChild(vid);
const vidTex = new THREE.VideoTexture(vid);
vidTex.colorSpace = THREE.SRGBColorSpace; vidTex.magFilter = THREE.LinearFilter; vidTex.minFilter = THREE.LinearMipmapLinearFilter; vidTex.generateMipmaps = true;
const arkaU = { pA: { value: new THREE.Vector3(.3, .35, .2) }, pO: { value: new THREE.Vector3(.72, .6, .2) }, T: { value: 0 }, R: { value: new THREE.Vector2(1, 1) }, M: { value: new THREE.Vector2() }, renk: { value: new THREE.Color(0x5aa7ff) }, renkGuc: { value: 0 }, gor: { value: 0 }, acik: { value: 0 }, vid: { value: vidTex }, vOran: { value: 16 / 9 }, vHazir: { value: 0 } };
let vHedef = 0, gorB = 0;   // gorB: arka planın görünürlüğü; nesnelerin girişinden bağımsız, kısa sürede (0,4 sn) gelir
const ARKA_GLSL = /* glsl */`
      uniform sampler2D vid; uniform float T, renkGuc, gor, acik, vOran, vHazir; uniform vec2 R, M; uniform vec3 renk, pA, pO;
      // arkadaki görüntü odak dışında gibi yumuşak: küçültülmüş (mip) kopyadan disk şeklinde örnekler. Önde duran nesneler hep net kalır
      vec3 vidBulanik(vec2 uv){
        vec2 t = 1. / vec2(textureSize(vid, 0));
        vec3 c = textureLod(vid, uv, 2.).rgb * 1.5;
        for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + .3; c += textureLod(vid, uv + vec2(cos(a), sin(a)) * t * 4.6, 2.2).rgb; }
        return c / 7.5;
      }
      vec3 arkaRenk(vec2 s, vec2 p){
        float ea = R.x / R.y;
        // ekranı dolduracak şekilde (kırparak), fareyle çok hafif kayan, açılışta biraz yaklaşan görüntü
        vec2 uv = s - .5;
        if (ea > vOran) uv.y *= vOran / ea; else uv.x *= ea / vOran;
        uv = uv / (1.07 + .015 * sin(T * .07) + .06 * acik) + .5 - M * vec2(.012, .008);
        vec3 v = vidBulanik(uv);
        float l = dot(v, vec3(.2126, .7152, .0722));
        v = mix(vec3(l), v, .52);                       // soluk
        v *= vec3(.8, .93, 1.12);                       // serin
        v = mix(v, l * renk * 1.4, renkGuc * .32);      // üzerine gelince uygulamanın rengi
        v *= .15 * (1. - .4 * acik);                    // koyu: önde olanlar okunsun
        v *= 1. - .55 * smoothstep(.6, 0., s.x) * smoothstep(.15, 1., s.y);   // sol üst: başlık için gölge
        v *= 1. - .35 * smoothstep(.45, 0., s.y);                                // alt: etiketler için gölge
        // nesnelerin arkasında yumuşak gölge: ekrana yapışmış gibi değil, görüntünün içinde dursunlar
        vec2 ea2 = vec2(ea, 1.);
        float gA = exp(-dot((s - pA.xy) * ea2, (s - pA.xy) * ea2) / (pA.z * pA.z)), gO = exp(-dot((s - pO.xy) * ea2, (s - pO.xy) * ea2) / (pO.z * pO.z));
        v *= 1. - .55 * max(gA, gO) * (1. - acik);
        vec3 yedek = mix(vec3(.0105, .0118, .0145), vec3(.03, .034, .042), s.y);
        vec3 col = mix(yedek, v, vHazir);
        // teknik doku: seyrek artı işaretleri, çok soluk ızgara, yavaş tarama ışığı
        vec2 q = mod(p, 96.) - 48.;
        float arti = (1. - smoothstep(.5, 1.2, min(abs(q.x), abs(q.y)))) * (1. - smoothstep(4., 5., max(abs(q.x), abs(q.y))));
        vec2 r2 = abs(mod(p, 192.) - 96.);
        float cizgi = 1. - smoothstep(.0, 1., 96. - max(r2.x, r2.y));
        float tar = exp(-pow((s.y - 1. + fract(T * .045)) * 26., 2.));
        col += vec3(.55, .68, .9) * (.032 * arti + .005 * cizgi) * (.5 + .5 * s.y) + vec3(.35, .5, .8) * .02 * tar;
        return col;
      }`;
vid.addEventListener('playing', () => { vHedef = 1; kirli = true; });
{
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: arkaU, depthTest: false, depthWrite: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, .9999, 1.); }',
    fragmentShader: ARKA_GLSL + /* glsl */`
      void main(){ gl_FragColor = vec4(arkaRenk(gl_FragCoord.xy / R, gl_FragCoord.xy) * gor, 1.); }`,
  }));
  m.frustumCulled = false; m.renderOrder = -10; m.layers.set(1); m.userData.gizle = true; sahne.add(m);
}
// sinematik son dokunuş: vinyet, gren, kenarlarda çok hafif renk kayması
const SinemaShader = {
  uniforms: { tDiffuse: { value: null }, T: { value: 0 }, vin: { value: .2 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float T, vin; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 d = vUv - .5; float r = dot(d, d);
      vec2 k = d * r * .004;
      vec3 c = vec3(texture2D(tDiffuse, vUv + k).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - k).b);
      float lu = dot(c, vec3(.2126, .7152, .0722));
      c *= mix(vec3(.985, 1., 1.025), vec3(1.01, 1., .99), smoothstep(.04, .55, lu));
      c *= 1. - vin * smoothstep(.05, .55, r * 1.6);
      c += (h(vUv * 1000. + fract(T * 7.)) - .5) * .015;
      gl_FragColor = vec4(c, 1.);
    }`,
};
// gs: gölgeli ışık sayısı, gb: gölge haritası
const SEVIYE = [
  { pr: 1.75, ms: 4, bl: true, ao: true, gs: 2, gb: 2048 },
  { pr: 1.5, ms: 4, bl: true, ao: false, gs: 2, gb: 2048 },
  { pr: 1.25, ms: 4, bl: true, ao: false, gs: 1, gb: 2048 },
  { pr: 1, ms: 2, bl: true, ao: false, gs: 1, gb: 1024 },
  { pr: 1, ms: 2, bl: true, ao: false, gs: 0, gb: 1024 },
  { pr: 1, ms: 0, bl: false, ao: false, gs: 0, gb: 1024 },
  { pr: .85, ms: 0, bl: false, ao: false, gs: 0, gb: 1024 }];
let kareNo = 0;
let sev = -1, pr = 1, comp = null, bloom = null, sinema = null, gtao = null, uyku = false;
// derinlik/AO geçişlerinde saydam şeyler (ışık iplikleri, yazı katmanları, arka plan) yer almaz
const gizli = [], gizlenebilir = []; let derinlikModu = false;
function gizlenebilirListe() {
  gizlenebilir.length = 0;
  sahne.traverse(o => { const m = o.material; if (o.isPoints || o.isLine || o.userData.gizle || (m && m.transparent)) gizlenebilir.push(o); });
}
function derinlikGizle() {
  derinlikModu = true; gizli.length = 0;
  for (const o of gizlenebilir) { if (o.visible) { o.visible = false; gizli.push(o); } }
}
function derinlikGoster() { for (const o of gizli) o.visible = true; gizli.length = 0; derinlikModu = false; }
function boyut() {
  const w = innerWidth, h = innerHeight;
  ren.setPixelRatio(pr); ren.setSize(w, h, false);
  if (comp) { comp.setPixelRatio(pr); comp.setSize(w, h); }
  arkaU.R.value.set(w * pr, h * pr);
  kam.aspect = w / h; kam.updateProjectionMatrix();
  yerlesim();
}
let kurulu = null;   // kurulu geçişlerin ayarı: { ms, ao, bl }
function gecisleriBirak() {
  if (!comp) return;
  for (const p of comp.passes) { try { if (p.dispose) p.dispose(); } catch (e) {} }
  comp.renderTarget1.dispose(); comp.renderTarget2.dispose();
  comp = null; bloom = null; gtao = null; sinema = null; kurulu = null;
}
function gecisleriKur(S) {
  gecisleriBirak();
  comp = new EffectComposer(ren, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: S.ms }));
  // sahne her karede renderTarget2'ye çizilir (kare başında okuma / yazma sırası sabitlenir); son işlem hedefi yumuşatmasız ve derinliksiz
  comp.renderTarget1.dispose();
  comp.renderTarget1 = comp.writeBuffer = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  comp.readBuffer = comp.renderTarget2;
  comp.addPass(new RenderPass(sahne, kam));
  if (S.ao) {
    gtao = new GTAOPass(sahne, kam, 4, 4, {}, { radius: .1, distanceExponent: 1.4, thickness: .6, distanceFallOff: 1, scale: 1, samples: 16 }, { lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 8, radiusExponent: 1, rings: 2, samples: 16 });
    gtao.blendIntensity = .75; gtao.overrideVisibility = derinlikGizle; gtao.restoreVisibility = derinlikGoster;
    comp.addPass(gtao);
  }
  if (S.bl) { bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .6, .5, 1.35); comp.addPass(bloom); }
  comp.addPass(new OutputPass());
  sinema = new ShaderPass(SinemaShader); comp.addPass(sinema);
  kurulu = { ms: S.ms, ao: S.ao, bl: S.bl };
}
function kalite(s, zorla) {
  s = Math.max(0, Math.min(SEVIYE.length - 1, s));
  if (s === sev && !zorla) return;
  sev = s; const S = SEVIYE[s];
  pr = S.pr < 1 ? S.pr : Math.min(S.pr, Math.max(1, devicePixelRatio));
  if (!uyku && (!kurulu || kurulu.ms !== S.ms || kurulu.ao !== S.ao || kurulu.bl !== S.bl)) gecisleriKur(S);
  spotA.castShadow = S.gs >= 1; spotO.castShadow = S.gs >= 2;
  for (const L of [spotA, spotO]) if (L.shadow.mapSize.x !== S.gb) { L.shadow.mapSize.set(S.gb, S.gb); if (L.shadow.map) { L.shadow.map.dispose(); L.shadow.map = null; } }
  boyut();
}

// ============================================================ dokular
function dokumaDoku() {
  const [c, x] = tuval(256, 256);
  x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 2) { x.fillStyle = `rgba(0,0,0,${.05 + rnd() * .06})`; x.fillRect(0, i, 256, 1); }
  for (let i = 0; i < 256; i += 2) { x.fillStyle = `rgba(0,0,0,${.03 + rnd() * .05})`; x.fillRect(i, 0, 1, 256); }
  const t = doku(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function normalHaritasi(n, ciz, guc) {
  const [c, x] = tuval(n, n); ciz(x, n);
  const v = x.getImageData(0, 0, n, n).data, H = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) H[i] = v[i * 4] / 255;
  const img = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const hl = H[j * n + (i + n - 1) % n], hr = H[j * n + (i + 1) % n], hd = H[((j + n - 1) % n) * n + i], hu = H[((j + 1) % n) * n + i];
    let nx = (hl - hr) * guc, ny = (hd - hu) * guc; const l = Math.hypot(nx, ny, 1); const k = (j * n + i) * 4;
    img.data[k] = (nx / l * .5 + .5) * 255; img.data[k + 1] = (ny / l * .5 + .5) * 255; img.data[k + 2] = (1 / l * .5 + .5) * 255; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const LIF = normalHaritasi(256, (x, n) => {   // kâğıt lifleri
  x.fillStyle = '#808080'; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 1800; i++) {
    const px = rnd() * n, py = rnd() * n, a = rnd() * 6.28, l = 3 + rnd() * 14, ac = rnd() > .5;
    x.strokeStyle = ac ? `rgba(255,255,255,${.05 + rnd() * .12})` : `rgba(0,0,0,${.05 + rnd() * .12})`; x.lineWidth = .6 + rnd() * .9;
    for (const [ox, oy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { x.beginPath(); x.moveTo(px + ox, py + oy); x.lineTo(px + ox + Math.cos(a) * l, py + oy + Math.sin(a) * l); x.stroke(); }
  }
}, 2.2);
const lifDoku = (rx, ry) => { const t = LIF.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
function dikeyGecis() {
  const [c, x] = tuval(4, 64);
  const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 4, 64); return doku(c);
}

// ============================================================ Asorti: beden renkli pastal
// tişört ön / arka: etek düz, yan dikiş düz, kol oyuntusu içe kavisli, omuz eğimli; ön yaka derin, arka yaka sığ
// .cent: çentik noktaları (ön kol oyuntusunda tek, arkada çift; yaka ortası)
function govdeSekil(l, w, on) {
  const h = l / 2, k = w / 2, kol = .37 * l, omuz = .066 * l, yaka = .173 * w, oy = .085 * w, dus = on ? .13 * l : .03 * l;
  const U = [h - kol, k], S = [h - omuz, k - oy], N = [h, yaka], C = [h - dus, 0];
  const sag = [[-h, k], U, ...egri3(U, [h - kol + .012 * l, k - oy * .8], [h - kol + (kol - omuz) * .5, k - oy * 1.02], S, 10), N, ...egri(N, [h - dus * 1.02, yaka * .95], C, 8)];
  const n = sag.length, ayna = j => 2 * n - 2 - j;
  const pts = [...sag, ...sag.slice(0, -1).reverse().map(([a, b]) => [a, -b])];
  pts.cent = on ? [6, ayna(6), n - 1] : [5, 7, ayna(5), ayna(7), n - 1];
  return pts;
}
// kısa kol: alçak, çan biçimli kol başı (koltuk altında içe kıvrılan S eğrisi), arka kol başı biraz daha dolgun,
// kol altı dikişleri kol ağzına doğru daralır, kol ağzı düz; çentik: kol tepesi, arkada çift, önde tek
function kolSekil(s, c) {
  const h = s / 2, k = c / 2, ke = k * .85, kb = .4 * s, Ab = [h - kb, k], Af = [h - kb, -k];
  const arka = egri3(Ab, [h - kb * .97, .64 * k], [h, .36 * k], [h, 0], 14);
  const on = egri3([h, 0], [h, -.33 * k], [h - kb * 1.02, -.6 * k], Af, 14);
  const pts = [[-h, ke], Ab, ...arka, ...on, [-h, -ke]];
  pts.cent = [15, 7, 9, 23];
  return pts;
}
function pastalYerlesim() {
  const BOY = { S: .62, M: .64, L: .66, XL: .68 }, EN = { S: .505, M: .53, L: .555, XL: .58 };
  const KB = { S: .22, M: .23, L: .24, XL: .25 }, KE = { S: .38, M: .40, L: .42, XL: .44 }, BL = { S: .46, M: .48, L: .50, XL: .52 };
  const W = 1.8, g = .012, kenar = .015, P = [];
  const govdeSut = [[['XL', 'ÖN'], ['XL', 'ARKA'], ['S', 'ÖN']], [['L', 'ÖN'], ['L', 'ARKA'], ['S', 'ARKA']], [['L', 'ÖN'], ['L', 'ARKA'], ['M', 'ÖN']], [['M', 'ARKA'], ['M', 'ÖN'], ['M', 'ARKA']]];
  const kolSut = [['L', 'L', 'L', 'L'], ['M', 'M', 'M', 'M'], ['XL', 'XL', 'S', 'S']];
  const biyeSut = [['S', 'M', 'M'], ['L', 'L', 'XL']];
  let x = kenar;
  govdeSut.forEach((sut, si) => {
    const uz = Math.max(...sut.map(([b]) => BOY[b]));
    let z = (W - (sut.reduce((t, [b]) => t + EN[b], 0) + g * (sut.length - 1))) / 2;
    sut.forEach(([b, p], ri) => { P.push({ beden: b, tur: 'govde', on: p === 'ÖN', pts: govdeSekil(BOY[b], EN[b], p === 'ÖN'), cx: x + uz / 2, cz: z + EN[b] / 2, th: (si + ri) % 2 ? Math.PI : 0, l: BOY[b], w: EN[b] }); z += EN[b] + g; });
    x += uz + g;
  });
  kolSut.forEach((sut, si) => {
    const uz = Math.max(...sut.map(b => KB[b]));
    let z = (W - (sut.reduce((t, b) => t + KE[b], 0) + g * (sut.length - 1))) / 2;
    sut.forEach((b, ri) => { P.push({ beden: b, tur: 'kol', pts: kolSekil(KB[b], KE[b]), cx: x + uz / 2, cz: z + KE[b] / 2, th: (si + ri) % 2 ? Math.PI : 0, l: KB[b], w: KE[b] }); z += KE[b] + g; });
    x += uz + g;
  });
  biyeSut.forEach(sut => {
    let z = (W - (sut.reduce((t, b) => t + BL[b], 0) + g * (sut.length - 1))) / 2;
    sut.forEach(b => { P.push({ beden: b, tur: 'biye', pts: [[-BL[b] / 2, -.0175], [BL[b] / 2, -.0175], [BL[b] / 2, .0175], [-BL[b] / 2, .0175]], cx: x + .0175, cz: z + BL[b] / 2, th: Math.PI / 2, l: BL[b], w: .035 }); z += BL[b] + g; });
    x += .035 + g;
  });
  const Lm = x - g + kenar;
  for (const p of P) { p.cx -= Lm / 2; p.cz -= W / 2; }
  return { Lm, W, P };
}
const BEDEN = ['S', 'M', 'L', 'XL'];
const BRENK = { S: 0xbfe2ff, M: 0x7dbbff, L: 0x4a8ff5, XL: 0x2b5fd8 };
const KATY = { S: .13, M: .27, L: .41, XL: .55 };
function asortiKur(M) {
  const g = new THREE.Group(), ic = new THREE.Group(); g.add(ic);
  const Y = pastalYerlesim(), Lm = Y.Lm, W = Y.W, HK = .017;
  const mats = [];   // karartma için
  const tut = (m, k = 'color') => { mats.push({ m, k, c: m[k].clone() }); return m; };
  // kumaş serimi: kâğıdın altında kat kat kumaş (sayı yok, renk adı yok: sadece pastal hissi). Katlar tam hizalı serilmez:
  // yan yüzler katmanlı, kenarlar milim milim oynar
  {
    const yuk = .1, gx = Lm + .12, gz = W + .08;
    const kg = new THREE.BoxGeometry(gx, yuk, gz, 64, 8, 32), ps = kg.attributes.position;
    for (let i = 0; i < ps.count; i++) {
      const x = ps.getX(i), y = ps.getY(i), z = ps.getZ(i);
      const sx = Math.abs(Math.abs(x) - gx / 2) < 1e-6 ? Math.sign(x) : 0, sz = Math.abs(Math.abs(z) - gz / 2) < 1e-6 ? Math.sign(z) : 0;
      if (!sx && !sz) continue;
      // her kat biraz farklı kayar (y), kenar boyunca dalgalı (x, z)
      const n = .5 * Math.sin(x * 2.3 + z * 1.9 + y * 55) + .3 * Math.sin(x * 6.1 - z * 4.7 - y * 120) + .2 * Math.sin(x * 15.3 + z * 11.1 + y * 31), m = .014 * (.55 + .45 * Math.sin(x * 1.3 + z * 1.1));
      ps.setXYZ(i, x + sx * n * m, y, z + sz * n * m);
    }
    kg.computeVertexNormals();
    const katlar = (() => {   // yan yüz: üst üste kumaş katları
      const [c, x] = tuval(64, 512);
      for (let y = 0; y < 512; y += 4) { const a = 1 - .45 * y / 512, k = (20 + rnd() * 16) * a | 0; x.fillStyle = `rgb(${k},${k + 7 * a | 0},${k + 24 * a | 0})`; x.fillRect(0, y, 64, 4); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(0, y + 3, 64, 1); }
      const g = x.createLinearGradient(0, 0, 0, 10); g.addColorStop(0, 'rgba(150,170,215,.55)'); g.addColorStop(1, 'rgba(150,170,215,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 10);   // üst kenarda ışık
      const t = doku(c); return t;
    })();
    const ust = dokumaDoku(); ust.repeat.set(gx / .05, gz / .05);
    const yanM = tut(new THREE.MeshPhysicalMaterial({ map: katlar, color: 0x9aa6c8, roughness: .93, sheen: .55, sheenRoughness: .6, sheenColor: new THREE.Color(0x6f80aa) }));
    const ustM = tut(new THREE.MeshPhysicalMaterial({ map: ust, color: 0x24304c, roughness: .95, sheen: .6, sheenRoughness: .55, sheenColor: new THREE.Color(0x7485b0) }));
    const altM = tut(new THREE.MeshStandardMaterial({ color: 0x121722, roughness: 1 }));
    const yigin = new THREE.Mesh(kg, [yanM, yanM, ustM, altM, yanM, yanM]);
    yigin.position.y = -yuk / 2;
    yigin.receiveShadow = true; yigin.layers.set(2); ic.add(yigin);
  }
  // pastal kâğıdı: plotter çıktısı. Alttaki kâğıtta parçaların yalnızca soluk çizgisi kalır; parçalar kalkınca görünür
  const Wc = 3072, Hc = Math.round(3072 * W / Lm), mm = Wc / (Lm * 1000);
  const px = v => (v + Lm / 2) / Lm * Wc, pz = v => (v + W / 2) / W * Hc;
  const dunya = (p, a, b) => { const c = Math.cos(p.th), s = Math.sin(p.th); return [p.cx + a * c - b * s, p.cz + a * s + b * c]; };
  const yol = (x, p) => { x.beginPath(); p.pts.forEach(([a, b], i) => { const [X, Z] = dunya(p, a, b); i ? x.lineTo(px(X), pz(Z)) : x.moveTo(px(X), pz(Z)); }); x.closePath(); };
  const kagitZemin = x => {
    x.fillStyle = '#f5f4f0'; x.fillRect(0, 0, Wc, Hc);
    for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(0,0,0,${rnd() * .018})`; x.fillRect(rnd() * Wc, rnd() * Hc, 2, 2); }
    x.strokeStyle = 'rgba(30,34,42,.5)'; x.lineWidth = 2;   // kenar cetveli (5 cm'de bir)
    for (let cm = 0; cm <= Math.round(Lm * 100); cm += 5) { const X = px(-Lm / 2 + cm / 100), b = (cm % 50 === 0 ? 14 : cm % 10 === 0 ? 9 : 5) * mm; x.beginPath(); x.moveTo(X, 0); x.lineTo(X, b); x.stroke(); }
  };
  // alttaki kâğıt (soluk parça izleri)
  {
    const [c, x] = tuval(Wc, Hc); kagitZemin(x);
    x.strokeStyle = 'rgba(40,46,58,.28)'; x.lineWidth = 2;
    for (const p of Y.P) { yol(x, p); x.stroke(); }
    const kag = new THREE.Mesh(new THREE.PlaneGeometry(Lm, W), tut(keskin(new THREE.MeshStandardMaterial({ map: doku(c), color: 0xdedcd6, roughness: .92, normalMap: lifDoku(Lm / .14, W / .14), normalScale: new THREE.Vector2(.35, .35) }))));
    kag.rotation.x = -Math.PI / 2; kag.position.y = .0012; kag.receiveShadow = true; ic.add(kag);
  }
  // ölçü çizgileri: 356 cm × 180 cm
  const olcuMat = tut(new THREE.LineBasicMaterial({ color: hdr(0xdfe9ff, 1.1), transparent: true, opacity: .55 }));
  const yaziDuz = (s, w) => {
    const [c, x] = tuval(512, 96); x.fillStyle = '#e9f1ff'; x.font = '500 54px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 256, 50);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 96 / 512), tut(new THREE.MeshBasicMaterial({ map: doku(c), transparent: true, depthWrite: false, opacity: .75 })));
    m.rotation.x = -Math.PI / 2; return m;
  };
  {
    const zf = W / 2 + .14, xl = -Lm / 2 - .14, u = .05;
    const seg = [[-Lm / 2, zf, Lm / 2, zf], [-Lm / 2, zf - u, -Lm / 2, zf + u], [Lm / 2, zf - u, Lm / 2, zf + u], [xl, -W / 2, xl, W / 2], [xl - u, -W / 2, xl + u, -W / 2], [xl - u, W / 2, xl + u, W / 2]];
    const pts = []; seg.forEach(([a, b, c, d]) => pts.push(V(a, 0, b), V(c, 0, d)));
    { const ol = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), olcuMat); ol.layers.set(2); ic.add(ol); }
    const t1 = yaziDuz(`${Math.round(Lm * 100)} cm`, .62); t1.position.set(0, .002, zf + .13); t1.layers.set(2); ic.add(t1);
    const t2 = yaziDuz('180 cm', .62); t2.position.set(xl - .13, .002, 0); t2.rotation.z = Math.PI / 2; t2.layers.set(2); ic.add(t2);
  }
  // basılı pastal (parçalar bu baskıdan kesilmiş gibi): hafif beden tonu, ince plotter çizgisi, çentik, boy ipliği, yazılar
  const TON = { S: '#e8f1ff', M: '#d6e6ff', L: '#c2d8ff', XL: '#adc9fb' }, AD = { govde: null, kol: 'KOL', biye: 'BİYE' };
  const baski = (() => {
    const [c, x] = tuval(Wc, Hc); kagitZemin(x);
    for (const p of Y.P) {
      x.fillStyle = TON[p.beden]; yol(x, p); x.fill();
      x.strokeStyle = '#20242c'; x.lineWidth = 2.6; x.lineJoin = 'round'; x.stroke();
      if (p.pts.cent) for (const i of p.pts.cent) {   // çentikler
        const n = p.pts.length, a = p.pts[(i + n - 1) % n], b = p.pts[(i + 1) % n], q = p.pts[i];
        let nx = -(b[1] - a[1]), nz = b[0] - a[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
        if (nx * -q[0] + nz * -q[1] < 0) { nx = -nx; nz = -nz; }
        const [X1, Z1] = dunya(p, q[0], q[1]), [X2, Z2] = dunya(p, q[0] + nx * .012, q[1] + nz * .012);
        x.beginPath(); x.moveTo(px(X1), pz(Z1)); x.lineTo(px(X2), pz(Z2)); x.stroke();
      }
      // boy ipliği ve yazılar parçanın boyuna yönünde
      x.save(); x.translate(px(p.cx), pz(p.cz)); x.rotate(p.th);
      const L = p.l * 1000 * mm, Ww = p.w * 1000 * mm;
      x.strokeStyle = 'rgba(32,36,44,.75)'; x.lineWidth = 2; x.setLineDash([14, 9]);
      const gl0 = -L * .3, gl1 = L * .3, gy = p.tur === 'biye' ? 0 : Ww * .2;
      x.beginPath(); x.moveTo(gl0, gy); x.lineTo(gl1, gy); x.stroke(); x.setLineDash([]);
      for (const [u, d] of [[gl0, 1], [gl1, -1]]) { x.beginPath(); x.moveTo(u + d * 18, gy - 9); x.lineTo(u, gy); x.lineTo(u + d * 18, gy + 9); x.stroke(); }
      x.fillStyle = '#1c2029'; x.textAlign = 'center'; x.textBaseline = 'middle';
      if (p.tur === 'biye') { x.font = `600 ${Math.round(11 * mm)}px Inter, sans-serif`; x.fillText(`${p.beden} · BİYE`, 0, -Ww * .05); }
      else {
        const buyuk = p.tur === 'govde' ? 58 : 40;
        x.font = `700 ${Math.round(buyuk * mm)}px Inter, sans-serif`; x.fillText(p.beden, 0, -Ww * .08);
        x.font = `600 ${Math.round((p.tur === 'govde' ? 17 : 13) * mm)}px Inter, sans-serif`;
        x.fillText(p.tur === 'govde' ? (p.on ? 'ÖN' : 'ARKA') : 'KOL', 0, -Ww * .08 + buyuk * mm * .62);
        x.font = `500 ${Math.round(10 * mm)}px Inter, sans-serif`; x.fillStyle = 'rgba(28,32,41,.6)';
        x.fillText('ÖRNEK-01', 0, gy + 16 * mm);
      }
      x.restore();
    }
    return doku(c);
  })();
  const bMat = {}, kagitLif = lifDoku(Lm / .14, W / .14);
  for (const b of BEDEN) bMat[b] = tut(keskin(new THREE.MeshStandardMaterial({ map: baski, color: 0xdedcd6, roughness: .9, emissive: BRENK[b], emissiveIntensity: 0, normalMap: kagitLif, normalScale: new THREE.Vector2(.35, .35) })));
  const parca = Y.P.map((p, j) => {
    const pg = new THREE.Group();
    const shp = new THREE.Shape(p.pts.map(([a, b]) => new THREE.Vector2(a, -b)));
    const geo = new THREE.ExtrudeGeometry(shp, { depth: .0012, bevelEnabled: false });
    {   // dokuyu pastal üzerindeki yerine göre yerleştir (parça kalkınca kendi baskısını taşır)
      const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) { const [X, Z] = dunya(p, pos.getX(i), -pos.getY(i)); uv.setXY(i, (X + Lm / 2) / Lm, 1 - (Z + W / 2) / W); }
      uv.needsUpdate = true;
    }
    const dol = new THREE.Mesh(geo, bMat[p.beden]);
    dol.rotation.x = -Math.PI / 2; dol.castShadow = dol.receiveShadow = true;
    pg.add(dol); pg.visible = false; ic.add(pg);
    return { p, pg, bi: BEDEN.indexOf(p.beden), r: [rnd(), rnd(), rnd()], sira: 0 };
  });
  [...parca].sort((a, b) => b.p.cx - a.p.cx).forEach((u, n) => u.sira = n);
  const isik = new THREE.PointLight(0x5aa7ff, 0, 0, 0); isik.position.set(0, 3.2, 1.6); ic.add(isik);
  const tik = new THREE.Mesh(new THREE.BoxGeometry(Lm + .9, 1.6, W + .9), new THREE.MeshBasicMaterial({ visible: false })); tik.position.y = .5; g.add(tik);

  const tN0 = .45, dN = .05, uN = .95;
  function guncelle(T, f, o, k) {
    // f: üzerine gelme (beden katmanları), o: açılış, k: parlaklık (karartma)
    for (const m of mats) m.m[m.k].copy(m.c).multiplyScalar(k);
    olcuMat.opacity = (.45 + .4 * f) * (1 - o * .6);
    isik.intensity = .45 * f * k;
    const dalgaT = T - 4.2, dongu = 7;
    for (const u of parca) {
      const t0 = tN0 + u.sira * dN, a = (T - t0) / uN;
      if (a < 0) { u.pg.visible = false; continue; }
      u.pg.visible = true;
      const c = cik(a), r = u.r, p = u.p;
      // beden dalgası: S → M → L → XL sırayla kalkar ve parlar (asorti)
      let w = 0;
      if (dalgaT > 0) { const l = (dalgaT % dongu) - u.bi * .32; w = l > 0 && l < 1.4 ? Math.sin(l / 1.4 * Math.PI) ** 2 : 0; }
      const ef = yum(f * 1.3 - u.bi * .1) * (1 - o);
      const y = .0015 + (1 - c) * (1.4 + r[1] * .7) + Math.sin(c * Math.PI) * .12 + KATY[p.beden] * ef + .045 * w * (1 - ef) * (1 - o);
      u.pg.position.set(p.cx + (1 - c) * (r[0] - .5) * 1.8, y, p.cz + (1 - c) * ((r[2] - .5) * 1.2 + .5));
      u.pg.rotation.set((1 - c) * (r[1] - .5) * 1.1, -p.th + (1 - c) * (r[2] - .5) * 2.6, (1 - c) * (r[0] - .5) * .7);
    }
    for (const b of BEDEN) {
      const bi = BEDEN.indexOf(b); let w = 0;
      if (dalgaT > 0) { const l = (dalgaT % dongu) - bi * .32; w = l > 0 && l < 1.4 ? Math.sin(l / 1.4 * Math.PI) ** 2 : 0; }
      bMat[b].emissiveIntensity = (.02 + .07 * w + .03 * f) * k;
    }
  }
  const KN = {}; for (const b of BEDEN) KN[b] = V(-Lm / 2 - .02, KATY[b] + .02, -W / 2 + .1);
  const katNoktasi = (b, hedef) => hedef.copy(KN[b]);
  let hedefP = null, enYakin = 1e9;
  for (const p of Y.P) {
    if (p.tur !== 'govde') continue;
    const th = ((p.th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (Math.min(th, 2 * Math.PI - th) > .1) continue;
    const d = p.cx * p.cx + p.cz * p.cz; if (d < enYakin) { enYakin = d; hedefP = p; }
  }
  const hedef = hedefP ? V(hedefP.cx, .002, hedefP.cz) : V(0, .002, 0);
  return { g, ic, guncelle, tik, Lm, W, katNoktasi, hedef };
}

// ============================================================ Ölçü Tablosu (Excel tarzı)
const SATIR = [
  ['ÖN BOY', 'FRONT LENGTH', '68', '1'], ['ARKA BOY', 'BACK LENGTH', '70', '1'], ['GÖĞÜS GENİŞLİĞİ', 'CHEST WIDTH', '52', '1'],
  ['ETEK GENİŞLİĞİ', 'HEM WIDTH', '54', '1'], ['OMUZ', 'SHOULDER', '13', '0,5'], ['KOL BOYU', 'SLEEVE LENGTH', '21', '0,5'],
  ['KOL AĞZI', 'SLEEVE OPENING', '17', '0,5'], ['YAKA AÇIKLIĞI (DİKİŞTEN DİKİŞE)', 'NECK WIDTH (SEAM TO SEAM)', '18', '0,5'],
  ['ÖN YAKA DÜŞÜKLÜĞÜ', 'FRONT NECK DROP', '9', '0,5'], ['ARKA YAKA DÜŞÜKLÜĞÜ', 'BACK NECK DROP', '2', '0,3'],
];
const KAGIT_SATIR = [
  ['A', 'Front length (HPS)', '68', '±1'], ['B', 'Back length', '70', '±1'], ['C', 'Chest width / Brustweite', '52', '±1'],
  ['D', 'Hem width', '54', '±1'], ['E', 'Shoulder', '13', '±0,5'], ['F', 'Sleeve length', '21', '±0,5'],
  ['G', 'Sleeve opening', '17', '±0,5'], ['H', 'Neck width seam to seam', '18', '±0,5'], ['I', 'Front neck drop', '9', '±0,5'], ['J', 'Back neck drop', '2', '±0,3'],
];
const POM = [
  [[590, 208], [590, 598], [606, 420]], [[434, 208], [434, 598], [418, 470], 1], [[362, 382], [662, 382], [512, 366]], [[362, 584], [662, 584], [512, 568]],
  [[574, 207], [666, 236], [630, 206]], [[668, 238], [766, 330], [736, 268]], [[766, 332], [730, 396], [770, 376]], [[452, 188], [572, 188], [512, 172]],
  [[512, 206], [512, 248], [530, 232]], [[540, 206], [540, 216], [556, 200], 1],
];
function musteriKagidi() {
  const W = 1024, H = 1448;
  const [taban, t] = tuval(W, H);
  t.fillStyle = '#f3f2ee'; t.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { t.fillStyle = `rgba(0,0,0,${rnd() * .022})`; t.fillRect(rnd() * W, rnd() * H, 1.5, 1.5); }
  t.fillStyle = '#1d1f24'; t.font = '700 34px Inter, sans-serif'; t.fillText('TECHNICAL SPECIFICATION', 64, 96);
  t.font = '500 20px Inter, sans-serif'; t.fillStyle = '#6a6f78'; t.fillText('Style ÖRNEK-01  ·  Season SS27  ·  Size M (proto)', 64, 134);
  t.textAlign = 'right'; t.fillText('Page 1 / 1', W - 64, 96); t.textAlign = 'left';
  t.strokeStyle = 'rgba(0,0,0,.16)'; t.lineWidth = 2; t.beginPath(); t.moveTo(64, 156); t.lineTo(W - 64, 156); t.stroke();
  t.strokeStyle = '#1d1f24'; t.lineWidth = 3; t.lineJoin = 'round';
  t.beginPath(); t.moveTo(572, 205);
  [[668, 236], [768, 330], [730, 398], [664, 362], [664, 600], [360, 600], [360, 362], [294, 398], [256, 330], [356, 236], [452, 205]].forEach(([a, b]) => t.lineTo(a, b));
  t.quadraticCurveTo(512, 290, 572, 205); t.stroke();
  t.setLineDash([7, 6]); t.lineWidth = 2; t.beginPath(); t.moveTo(452, 205); t.quadraticCurveTo(512, 226, 572, 205); t.stroke();
  t.beginPath(); t.moveTo(360, 588); t.lineTo(664, 588); t.stroke(); t.setLineDash([]);
  const pomCiz = (c, i, renk, kal) => {
    const [a, b, l, kesik] = POM[i];
    c.strokeStyle = renk; c.fillStyle = renk; c.lineWidth = kal; if (kesik) c.setLineDash([6, 5]);
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.setLineDash([]);
    for (const [p, q] of [[a, b], [b, a]]) { const an = Math.atan2(q[1] - p[1], q[0] - p[0]); c.beginPath(); c.moveTo(...p); c.lineTo(p[0] + Math.cos(an + .45) * 11, p[1] + Math.sin(an + .45) * 11); c.moveTo(...p); c.lineTo(p[0] + Math.cos(an - .45) * 11, p[1] + Math.sin(an - .45) * 11); c.stroke(); }
    c.beginPath(); c.arc(l[0], l[1], 13, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = '700 15px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ABCDEFGHIJ'[i], l[0], l[1] + 1); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  };
  POM.forEach((p, i) => pomCiz(t, i, '#c8463b', 2));
  const y0 = 700, rh = 56;
  t.fillStyle = '#e4e3dc'; t.fillRect(64, y0 - 52, W - 128, 52);
  t.fillStyle = '#1d1f24'; t.font = '700 20px Inter, sans-serif';
  [['POM', 76], ['Description', 146], ['M', 770], ['Tol', 866]].forEach(([s, x]) => t.fillText(s, x, y0 - 18));
  KAGIT_SATIR.forEach(([a, b, c, d], r) => {
    const y = y0 + r * rh;
    if (r % 2) { t.fillStyle = 'rgba(0,0,0,.025)'; t.fillRect(64, y, W - 128, rh); }
    t.fillStyle = '#1d1f24'; t.font = '700 21px Inter, sans-serif'; t.fillText(a, 84, y + 36);
    t.font = '500 21px Inter, sans-serif'; t.fillText(b, 146, y + 36);
    t.font = '700 23px Inter, sans-serif'; t.fillText(c, 770, y + 37);
    t.font = '500 20px Inter, sans-serif'; t.fillStyle = '#555a63'; t.fillText(d, 866, y + 36);
  });
  t.strokeStyle = 'rgba(0,0,0,.18)'; t.lineWidth = 1.5;
  for (let r = 0; r <= KAGIT_SATIR.length; r++) { t.beginPath(); t.moveTo(64, y0 + r * rh); t.lineTo(W - 64, y0 + r * rh); t.stroke(); }
  for (const x of [130, 750, 850]) { t.beginPath(); t.moveTo(x, y0 - 52); t.lineTo(x, y0 + 10 * rh); t.stroke(); }
  t.strokeStyle = 'rgba(28,64,190,.85)'; t.lineWidth = 3.2; t.lineCap = 'round';
  for (const r of [0, 2, 3, 5, 7, 8]) { const y = y0 + r * rh + 30, x = 822 + rnd() * 6; t.beginPath(); t.moveTo(x, y); t.lineTo(x + 7, y + 9); t.quadraticCurveTo(x + 12, y - 6, x + 22, y - 14); t.stroke(); }
  t.fillStyle = 'rgba(28,64,190,.85)'; t.font = 'italic 30px "Segoe Print", "Segoe Script", cursive'; t.save(); t.translate(806, y0 + 4 * rh + 38); t.rotate(-.12); t.fillText('+0,5', 0, 0); t.restore();
  t.fillStyle = '#8a8f98'; t.font = '500 17px Inter, sans-serif'; t.fillText('Customer copy  ·  all measurements in cm  ·  tolerance as stated', 64, 1330);
  const tex = doku(taban); tex.flipY = false;
  // kimlik haritası: her ölçü çizgisi (POM) kendi numarasıyla (R) ve tam kaplama (G) çizilir; bir kez yüklenir
  const [ic, ix] = tuval(W, H);
  ix.fillStyle = '#000'; ix.fillRect(0, 0, W, H);
  POM.forEach((pm, i) => {
    const [a, b, l] = pm, renk = `rgb(${(i + 1) * 20},255,0)`;
    ix.strokeStyle = renk; ix.fillStyle = renk; ix.lineWidth = 9; ix.lineCap = 'round';
    ix.beginPath(); ix.moveTo(...a); ix.lineTo(...b); ix.stroke();
    ix.beginPath(); ix.arc(l[0], l[1], 17, 0, 7); ix.fill();
  });
  const idTex = new THREE.CanvasTexture(ic); idTex.flipY = false; idTex.colorSpace = THREE.NoColorSpace;
  idTex.minFilter = idTex.magFilter = THREE.NearestFilter; idTex.generateMipmaps = false;
  const aktifU = { value: -1 };
  const isle = mat => {
    mat.onBeforeCompile = sh => {
      sh.uniforms.idHarita = { value: idTex }; sh.uniforms.aktif = aktifU;
      sh.uniforms.kBoy = { value: new THREE.Vector2(W, H) }; sh.uniforms.satir = { value: new THREE.Vector4(y0, rh, 64, W - 64) };
      sh.fragmentShader = 'uniform sampler2D idHarita; uniform float aktif; uniform vec2 kBoy; uniform vec4 satir;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        #ifdef USE_MAP
        if (aktif >= 0.) {
          vec2 px = vMapUv * kBoy;
          float r0 = satir.x + aktif * satir.y;
          if (px.x > satir.z && px.x < satir.w && px.y > r0 && px.y < r0 + satir.y) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .78, .47), .22);
          float hit = 0.;
          for (int i = 0; i < 5; i++) {
            vec2 o = i == 0 ? vec2(0.) : i == 1 ? vec2(4., 0.) : i == 2 ? vec2(-4., 0.) : i == 3 ? vec2(0., 4.) : vec2(0., -4.);
            vec4 s = texture2D(idHarita, vMapUv + o / kBoy);
            float id = floor(s.r * 255. / 20. + .5) - 1.;
            hit += (s.g > .78 && abs(id - aktif) < .5) ? (i == 0 ? 1. : .45) : 0.;
          }
          float kk = clamp(hit / 1.9, 0., 1.);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.07, .62, .34), kk * .92);
          totalEmissiveRadiance += vec3(.03, .42, .2) * kk;
        }
        #endif`);
    };
  };
  return { tex, isle, aktifU, W, H, satirY: r => y0 + r * rh + rh / 2 };
}
const GX = [[16, 104], [104, 760], [760, 1420], [1420, 1690], [1690, 2032]];
const GY = { harf: [104, 164], bas: [164, 256], veri: 256, rh: 92 };
function izgaraDokulari() {
  const W = 2048, H = 1504;
  const [gc, g] = tuval(W, H);
  g.fillStyle = 'rgba(255,255,255,.045)'; g.fillRect(104, GY.harf[0], W - 120, 60);
  g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(16, GY.harf[0], 88, 1360 - GY.harf[0]);
  g.font = '600 26px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(225,236,231,.55)';
  ['A', 'B', 'C', 'D'].forEach((h, i) => g.fillText(h, (GX[i + 1][0] + GX[i + 1][1]) / 2, 134));
  for (let r = 0; r < 13; r++) g.fillText(String(r + 1), 60, GY.bas[0] + r * 92 + 46);
  g.fillStyle = '#1b6c45'; g.fillRect(104, GY.bas[0], W - 120, 92);
  g.fillStyle = '#f2fff8'; g.font = '700 30px Inter, sans-serif';
  g.textAlign = 'left'; g.fillText('ÖLÇÜ', 128, 211); g.fillText('MEASUREMENT', 784, 211);
  g.textAlign = 'right'; g.fillText('M', 1664, 211); g.fillText('TOL ±', 2006, 211);
  g.strokeStyle = 'rgba(120,230,170,.14)'; g.lineWidth = 2;
  for (let r = 0; r <= 13; r++) { const y = GY.bas[0] + r * 92; g.beginPath(); g.moveTo(16, y); g.lineTo(2032, y); g.stroke(); }
  for (const a of [104, 760, 1420, 1690, 2032]) { g.beginPath(); g.moveTo(a, GY.harf[0]); g.lineTo(a, 1360); g.stroke(); }
  g.beginPath(); g.moveTo(16, GY.harf[0]); g.lineTo(16, 1360); g.stroke();
  g.textAlign = 'center'; g.font = '600 24px Inter, sans-serif';
  g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(104, 1378, 170, 56); g.fillStyle = '#3ddc8f'; g.fillRect(104, 1430, 170, 4);
  g.fillStyle = '#f2fff8'; g.fillText('PROTO', 189, 1407); g.fillStyle = 'rgba(225,236,231,.45)'; g.fillText('SERİ', 330, 1407); g.fillText('+', 420, 1407);
  const [yc, y] = tuval(W, H);
  y.textBaseline = 'middle';
  SATIR.forEach((s, r) => {
    const cy = GY.veri + r * 92 + 47;
    y.fillStyle = '#f1f6f3'; y.font = '500 30px Inter, sans-serif'; y.textAlign = 'left'; y.fillText(s[0], 128, cy);
    y.fillStyle = '#b9c9c0'; y.fillText(s[1], 784, cy);
    y.fillStyle = '#ffffff'; y.font = '600 32px Inter, sans-serif'; y.textAlign = 'right'; y.fillText(s[2], 1664, cy);
    y.fillStyle = '#b9c9c0'; y.font = '500 30px Inter, sans-serif'; y.fillText(s[3], 2006, cy);
  });
  return { izgara: doku(gc), yazi: doku(yc), W, H };
}
function olcuKur(M) {
  let sonR = 1, sonC = 2;   // tablonun o an seçili hücresi (ana sayfadan geçerken kamera ona yaklaşır)
  const g = new THREE.Group();
  const MK = musteriKagidi();
  const kg = new THREE.PlaneGeometry(1, 1.414).rotateX(-Math.PI / 2);
  { const uv = kg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); }
  const km = new THREE.Mesh(kg);
  const kagitMat = new THREE.MeshStandardMaterial({ map: MK.tex, color: 0xaeaca6, roughness: .86, side: THREE.DoubleSide, normalMap: lifDoku(5, 7), normalScale: new THREE.Vector2(.3, .3) });
  MK.isle(kagitMat);
  const kagitRenk = kagitMat.color.clone();
  km.material = kagitMat; km.castShadow = km.receiveShadow = true;
  const kagitG = new THREE.Group(); kagitG.add(km);
  kagitG.rotation.order = 'YXZ'; kagitG.rotation.set(1.2, .42, 0); kagitG.scale.setScalar(1.25); kagitG.position.set(-2.02, .04, -.8);
  g.add(kagitG); g.updateMatrixWorld(true);
  const isin = new THREE.Raycaster(), yerel = (px, py) => V(px / MK.W - .5, 0, -(.5 - py / MK.H) * 1.414);
  const yuzey = (px, py) => {
    const l = yerel(px, py), ust = km.localToWorld(l.clone().setY(.6)), alt = km.localToWorld(l.clone().setY(-.6));
    isin.set(ust, alt.sub(ust).normalize()); const h = isin.intersectObject(km, false)[0];
    return h ? h.point.clone().add(h.face.normal.clone().transformDirection(km.matrixWorld).multiplyScalar(.006)) : km.localToWorld(l);
  };
  const tara = new THREE.Group(); km.add(tara);
  const taraCizgi = new THREE.Mesh(new THREE.PlaneGeometry(.9, .006).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: hdr(0x3dff9a, 5), transparent: true, depthWrite: false }));
  const taraParilti = new THREE.Mesh(new THREE.PlaneGeometry(.92, .1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dikeyGecis(), color: hdr(0x3dff9a, 1.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5 }));
  taraCizgi.layers.set(2); taraParilti.layers.set(2); tara.add(taraCizgi, taraParilti);
  const IZ = izgaraDokulari();
  const PW = 2.1, PH = PW * IZ.H / IZ.W;
  const panel = new THREE.Group(); g.add(panel);
  // şeffaf cam: arkasındaki videolu arka planı (alan derinliği bulanıklığıyla aynı) ve arkada kalan föy kâğıdını gösterir.
  // Gerçek saydamlık yerine bunları kendisi çizer: böylece alan derinliği ve sıralama sorunları olmaz, ek bir çizim geçişi gerekmez.
  const camU = Object.assign({}, arkaU, { k: { value: 1 }, kagitTex: { value: MK.tex }, kagitTers: { value: new THREE.Matrix4() }, kagitIsik: { value: new THREE.Vector3(.5, .5, .5) }, tara: { value: new THREE.Vector2(0, 0) } });
  const camMat = new THREE.ShaderMaterial({
    uniforms: camU,
    vertexShader: 'varying vec3 vW, vN; varying vec2 vUv; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: ARKA_GLSL + /* glsl */`
      uniform float k; uniform sampler2D kagitTex; uniform mat4 kagitTers; uniform vec3 kagitIsik; uniform vec2 tara;
      varying vec3 vW, vN; varying vec2 vUv;
      void main(){
        vec2 p = gl_FragCoord.xy, s = p / R;
        vec3 c = arkaRenk(s, p) * gor;
        // camın arkasında kalan föy kâğıdı (kâğıdın düzlemiyle kesişim)
        vec3 ro = (kagitTers * vec4(cameraPosition, 1.)).xyz, rd = (kagitTers * vec4(vW - cameraPosition, 0.)).xyz;
        if (abs(rd.y) > 1e-5) {
          float t = -ro.y / rd.y;
          if (t > 1.) {
            vec3 h = ro + rd * t; vec2 u = vec2(h.x + .5, .5 + h.z / 1.414);
            float m = smoothstep(0., .003, min(min(u.x, 1. - u.x), min(u.y, 1. - u.y)));
            if (m > 0.) {
              vec3 kg = texture2D(kagitTex, u, 1.).rgb * kagitIsik;
              float tz = (h.z - tara.x) / .004, tg = (h.z - tara.x) / .05;
              kg += vec3(.05, 1., .32) * tara.y * (3. * exp(-tz * tz) + .25 * exp(-tg * tg)) * step(abs(h.x), .45);
              c = mix(c, kg * k, m);
            }
          }
        }
        // camın kendisi: hafif serin ton, çapraz parıltı, kenarlarda ışık
        vec3 V = normalize(cameraPosition - vW), N = normalize(vN);
        float fr = pow(1. - clamp(abs(dot(N, V)), 0., 1.), 3.);
        float d = vUv.x * .6 + vUv.y * .4, par = smoothstep(.15, .6, d) * smoothstep(1.05, .6, d);
        gl_FragColor = vec4(c * .8 + (vec3(.01, .012, .016) + vec3(.5, .56, .66) * (.014 * par + .5 * fr)) * k, 1.);
      }`,
  });
  {
    const cam = new THREE.Mesh(new RoundedBoxGeometry(PW + .1, PH + .1, .05, 4, .045), camMat); panel.add(cam);
    cam.onBeforeRender = () => { camU.kagitTers.value.copy(km.matrixWorld).invert(); };
  }
  const kenarlik = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([V(-PW / 2 - .05, -PH / 2 - .05, .026), V(PW / 2 + .05, -PH / 2 - .05, .026), V(PW / 2 + .05, PH / 2 + .05, .026), V(-PW / 2 - .05, PH / 2 + .05, .026)]), new THREE.LineBasicMaterial({ color: hdr(0xc9d2de, .75), transparent: true, opacity: .3 }));
  kenarlik.layers.set(2); panel.add(kenarlik);
  const maskeV = new Uint8Array(4 * 10 * 4);
  const maske = new THREE.DataTexture(maskeV, 4, 10, THREE.RGBAFormat); maske.needsUpdate = true;
  const icU = { izgara: { value: IZ.izgara }, yazi: { value: IZ.yazi }, maske: { value: maske }, colE: { value: [104, 760, 1420, 1690, 2032].map(v => v / IZ.W) }, rowE: { value: Array.from({ length: 11 }, (_, i) => (GY.veri + i * 92) / IZ.H) }, gor: { value: 0 }, parl: { value: .92 }, k: { value: 1 } };
  const ic = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.ShaderMaterial({
    uniforms: icU, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: /* glsl */`
      uniform sampler2D izgara, yazi, maske; uniform float colE[5]; uniform float rowE[11]; uniform float gor, parl, k; varying vec2 vUv;
      void main(){
        vec2 uv = vUv; float vt = 1. - uv.y;
        vec4 g = texture2D(izgara, uv, -.45), y = texture2D(yazi, uv, -.45);
        float r = 1., imlec = 0.;
        if (vt >= rowE[0] && vt < rowE[10] && uv.x >= colE[0] && uv.x < colE[4]) {
          int ci = 0; for (int i = 1; i < 4; i++) if (uv.x >= colE[i]) ci = i;
          int ri = 0; for (int j = 1; j < 10; j++) if (vt >= rowE[j]) ri = j;
          float m = texture2D(maske, vec2((float(ci) + .5) / 4., (float(ri) + .5) / 10.)).r;
          float f = (uv.x - colE[ci]) / (colE[ci + 1] - colE[ci]);
          r = step(f, m * 1.02);
          imlec = (m > .01 && m < .99) ? smoothstep(.014, 0., abs(f - m)) * step(abs(vt - (rowE[ri] + rowE[ri + 1]) * .5), (rowE[1] - rowE[0]) * .32) : 0.;
        }
        float s = uv.x * .55 + vt * .45, w = smoothstep(s - .14, s, gor * 1.15);
        float ya = y.a * r, a = ya + g.a * (1. - ya);
        vec3 c = (y.rgb * parl * ya + g.rgb * g.a * (1. - ya)) / max(a, .001);
        c = mix(c, vec3(.6, 4., 2.), imlec); a = max(a, imlec);
        gl_FragColor = vec4(c * k, a * w);
      }`,
  }));
  ic.position.z = .027; ic.renderOrder = 2; ic.layers.set(2); panel.add(ic);
  const [fc, fx] = tuval(2048, 96), fT = doku(fc);
  const fMat = new THREE.MeshBasicMaterial({ map: fT, transparent: true, depthWrite: false });
  const fCubuk = new THREE.Mesh(new THREE.PlaneGeometry(PW, PW * 96 / 2048), fMat);
  fCubuk.position.set(0, PH / 2 - PW * 48 / 2048, .0275); fCubuk.renderOrder = 2; fCubuk.layers.set(2); panel.add(fCubuk);
  let sonAd = null, sonIc = null;
  const fCiz = (ad, icerik) => {
    if (ad === sonAd && icerik === sonIc) return; sonAd = ad; sonIc = icerik;
    fx.clearRect(0, 0, 2048, 96);
    fx.fillStyle = 'rgba(255,255,255,.05)'; fx.strokeStyle = 'rgba(255,255,255,.1)'; fx.lineWidth = 2;
    fx.beginPath(); fx.roundRect(16, 10, 220, 76, 12); fx.fill(); fx.stroke();
    fx.beginPath(); fx.roundRect(252, 10, 1780, 76, 12); fx.fill(); fx.stroke();
    fx.textBaseline = 'middle'; fx.fillStyle = '#e8f3ee'; fx.font = '600 36px Inter, sans-serif'; fx.textAlign = 'center'; fx.fillText(ad, 126, 50);
    fx.textAlign = 'left'; fx.fillStyle = '#3ddc8f'; fx.font = '600 34px Inter, sans-serif'; fx.fillText('fx', 282, 50);
    fx.fillStyle = '#f1f6f3'; fx.font = '500 34px Inter, sans-serif'; fx.fillText(icerik, 352, 50);
    fT.needsUpdate = true;
  };
  const [dc, dx] = tuval(1024, 72), dT = doku(dc);
  dx.textBaseline = 'middle'; dx.textAlign = 'right';
  let xx = 1000; for (const [a, b] of [['Toplam: ', '324'], ['Sayım: ', '10'], ['Ortalama: ', '32,4']]) { dx.font = '600 28px Inter, sans-serif'; dx.fillStyle = '#f1f6f3'; dx.fillText(b, xx, 38); xx -= dx.measureText(b).width; dx.font = '500 28px Inter, sans-serif'; dx.fillStyle = 'rgba(225,236,231,.6)'; dx.fillText(a, xx, 38); xx -= dx.measureText(a).width + 44; }
  dT.needsUpdate = true;
  const dMat = new THREE.MeshBasicMaterial({ map: dT, transparent: true, opacity: 0, depthWrite: false });
  const dCubuk = new THREE.Mesh(new THREE.PlaneGeometry(PW / 2, PW / 2 * 72 / 1024), dMat);
  dCubuk.position.set(PW / 4 - .02, PH / 2 - 1406 / IZ.H * PH, .0275); dCubuk.renderOrder = 2; dCubuk.layers.set(2); panel.add(dCubuk);
  const hucre = (r, c, o = {}) => { const [a, b] = GX[c + 1], y0 = GY.veri + r * 92; o.x = ((a + b) / 2 / IZ.W - .5) * PW; o.y = (.5 - (y0 + 46) / IZ.H) * PH; o.w = (b - a) / IZ.W * PW; o.h = 92 / IZ.H * PH; return o; };
  const HUCRE_AD = SATIR.map((_, r) => ['A', 'B', 'C', 'D'].map(c => c + (r + 2)));
  const _h = {}, _a1 = hucre(0, 2), _a2 = hucre(9, 2), _ar = { x: _a1.x, y: (_a1.y + _a2.y) / 2, w: _a1.w, h: _a1.y - _a2.y + _a1.h };
  const vurgu = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: hdr(0x3ddc8f, .9), transparent: true, opacity: .1, depthWrite: false }));
  vurgu.position.z = .0262; vurgu.renderOrder = 1; vurgu.layers.set(2); panel.add(vurgu);
  const cerU = { boy: { value: new THREE.Vector2(1, 1) }, kal: { value: .007 }, renk: { value: hdr(0x2fe08a, 2.4) }, dolgu: { value: 0 }, op: { value: 0 } };
  const cerceve = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: cerU, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: /* glsl */`
      uniform vec2 boy; uniform float kal, dolgu, op; uniform vec3 renk; varying vec2 vUv;
      void main(){
        vec2 p = vUv * boy; float d = min(min(p.x, boy.x - p.x), min(p.y, boy.y - p.y));
        float c = 1. - smoothstep(kal, kal + .0025, d);
        vec2 q = vec2(boy.x - p.x, p.y); float tut = step(q.x, kal * 2.8) * step(q.y, kal * 2.8);
        float k = max(c, tut);
        gl_FragColor = vec4(mix(renk * .25, renk, k), max(k, dolgu) * op);
      }`,
  }));
  cerceve.position.z = .0285; cerceve.renderOrder = 3; cerceve.layers.set(2); panel.add(cerceve);
  // parçacıklar: kâğıttaki satırdan tablodaki hücreye (hepsi grup içinde)
  const PN = 10 * 56 + 10 * 34;
  const pBas = new Float32Array(PN * 3), pSon = new Float32Array(PN * 3), pZ = new Float32Array(PN * 2), pT = new Float32Array(PN * 3), pD = new Float32Array(PN);
  const satirNoktalari = KAGIT_SATIR.map((_, r) => Array.from({ length: 10 }, (_, k) => yuzey(150 + k * 78, MK.satirY(r))));
  let n = 0;
  const ekle = (r, son, t0, sure, donem) => {
    const sn = satirNoktalari[r], q = sn[Math.floor(rnd() * sn.length)].clone().lerp(sn[Math.floor(rnd() * sn.length)], rnd());
    pBas.set([q.x, q.y, q.z], n * 3); pSon.set([son.x, son.y, son.z], n * 3); pZ.set([t0, sure], n * 2); pT.set([rnd(), rnd(), rnd()], n * 3); pD[n] = donem; n++;
  };
  const tF0 = 1.1, dF = .38;
  for (let r = 0; r < 10; r++) for (let k = 0; k < 56; k++) { const c = k % 4, h = hucre(r, c); ekle(r, V(h.x + (rnd() - .5) * h.w * .8, h.y + (rnd() - .5) * h.h * .5, .03), tF0 + r * dF + rnd() * .16, .52 + rnd() * .18, 0); }
  for (let r = 0; r < 10; r++) for (let k = 0; k < 34; k++) { const h = hucre(r, 2); ekle(r, V(h.x + (rnd() - .5) * h.w * .7, h.y + (rnd() - .5) * h.h * .5, .03), 6.1 + r * 1.8 + rnd() * .14, .55 + rnd() * .15, 18); }
  const pG = new THREE.BufferGeometry();
  pG.setAttribute('position', new THREE.BufferAttribute(pBas, 3)); pG.setAttribute('son', new THREE.BufferAttribute(pSon, 3));
  pG.setAttribute('zaman', new THREE.BufferAttribute(pZ, 2)); pG.setAttribute('tohum', new THREE.BufferAttribute(pT, 3)); pG.setAttribute('donem', new THREE.BufferAttribute(pD, 1));
  const pU = { T: { value: 0 }, panelM: { value: new THREE.Matrix4() }, olcek: { value: 1 }, k: { value: 1 } };
  const parc = new THREE.Points(pG, new THREE.ShaderMaterial({
    uniforms: pU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute vec3 son; attribute vec2 zaman; attribute vec3 tohum; attribute float donem;
      uniform float T, olcek; uniform mat4 panelM; varying float vA, vS;
      void main(){
        float t0 = zaman.x;
        if (donem > 0. && T > t0) t0 += floor((T - t0) / donem) * donem;
        float t = (T - t0) / zaman.y, s = clamp(t, 0., 1.), k = s * s * (3. - 2. * s);
        vec3 bas = position, e = (panelM * vec4(son, 1.)).xyz;
        vec3 c = mix(bas, e, .5) + vec3(0., .3 + tohum.x * .35, .3) + (tohum - .5) * .3;
        vec3 p = mix(mix(bas, c, k), mix(c, e, k), k) + (tohum - .5) * .03 * sin(T * 3. + tohum.y * 20.);
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        float gor = step(0., t) * step(t, 1.);
        gl_PointSize = gor * (1.6 + tohum.z * 2.6) * olcek * (4.6 / -mv.z);
        vA = gor * (1. - pow(abs(s * 2. - 1.), 4.) * .7); vS = s;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float k; varying float vA, vS;
      void main(){
        float d = length(gl_PointCoord - .5); if (d > .5) discard;
        vec3 c = mix(vec3(.25, 2.4, 1.1), vec3(2.2, 2.6, 2.), vS * vS);
        gl_FragColor = vec4(c * k, smoothstep(.5, 0., d) * vA);
      }`,
  }));
  parc.frustumCulled = false; parc.layers.set(2); g.add(parc);
  const tik = new THREE.Mesh(new THREE.BoxGeometry(PW + 1.9, PH + .7, 1.4), new THREE.MeshBasicMaterial({ visible: false })); tik.position.set(-.45, 0, -.2); g.add(tik);
  const isik = new THREE.PointLight(0x3ddc8f, 0, 0, 0); isik.position.set(0, 2.6, 2.4); g.add(isik);

  const tFill = tF0 + 9 * dF + .9;
  function guncelle(T, f, o, k) {
    icU.gor.value = yum((T - .4) / 1.1); icU.k.value = k; pU.k.value = k;
    let akR = 1, akC = 2, degisti = false;
    for (let r = 0; r < 10; r++) {
      const s0 = tF0 + r * dF, ds = [[.5, .25], [.58, .25], [.66, .12], [.7, .1]];
      for (let c = 0; c < 4; c++) {
        const v = Math.round(sat((T - (s0 + ds[c][0])) / ds[c][1]) * 255), i = (r * 4 + c) * 4;
        if (maskeV[i] !== v) { maskeV[i] = v; degisti = true; }
        if (T >= s0 + ds[c][0]) { akR = r; akC = c; }
      }
    }
    if (degisti) maske.needsUpdate = true;
    let aktif = -1;
    if (T >= tFill) { aktif = ((Math.floor((T - tFill) / 1.8) % 10) + 10) % 10; akR = aktif; akC = 2; }
    else if (T >= tF0 + .5) aktif = akR;
    const secili = T >= tF0 + .5;
    sonR = akR; sonC = akC;
    MK.aktifU.value = aktif;
    fCiz(secili ? HUCRE_AD[akR][akC] : 'A2', secili ? SATIR[akR][akC] : '');
    const taraR = T < tFill ? sat((T - tF0) / (10 * dF)) * 10 - .5 : akR + .08 * Math.sin(T * 2);
    tara.position.set(0, .012, -(.5 - (MK.satirY(0) + taraR * 56) / MK.H) * 1.414);
    const taraOp = (T < tF0 - .2 ? 0 : T < tFill ? 1 : .55 + .2 * Math.sin(T * 3)) * k;
    taraCizgi.material.opacity = taraOp; taraParilti.material.opacity = taraOp * .5;
    panel.position.set(.05 * f, Math.sin(T * .8) * .025, .1 * f);
    panel.rotation.set(Math.sin(T * .6) * .012 * (1 - o), .12 * f * (1 - o), 0);
    panel.updateMatrix();
    pU.T.value = T; pU.panelM.value.copy(panel.matrix);
    const h = hucre(akR, akC, _h), ar = _ar;
    const se = yum(f * (1 - o));
    const x = h.x + (ar.x - h.x) * se, y = h.y + (ar.y - h.y) * se, w = h.w + (ar.w - h.w) * se, hh = h.h + (ar.h - h.h) * se;
    cerceve.position.x = x; cerceve.position.y = y; cerceve.scale.set(w, hh, 1); cerU.boy.value.set(w, hh); cerU.dolgu.value = .1 * se; cerU.op.value = secili ? k : 0;
    vurgu.position.set(((104 + 2032) / 2 / IZ.W - .5) * PW, h.y, .0262); vurgu.scale.set((2032 - 104) / IZ.W * PW, h.h, 1);
    vurgu.material.opacity = secili ? .09 * (1 - se) * k : 0;
    dMat.opacity = se * k; fMat.color.setScalar(k);
    kagitMat.color.copy(kagitRenk).multiplyScalar(k); camU.k.value = k; camU.tara.value.set(tara.position.z, taraOp);
    kenarlik.material.opacity = (.22 + .2 * f) * k;
    isik.intensity = .3 * f * k;
    return T < tF0 ? 'hazırlanıyor' : T < tFill ? 'taranıyor' : 'hazır';
  }
  const hedef = v => { const h = hucre(sonR, sonC, {}); return v.set(h.x, h.y, .028); };
  return { g, panel, guncelle, tik, PW, PH, hedef };
}

// ============================================================ yerleşim ve kamera
let AA = null, OT = null, hazir = false, kirli = true;
const L = { dikey: false, A: { p: V(), r: V(), s: 1 }, O: { p: V(), r: V(), s: 1 }, kam: { p: V(), b: V(), tv: .2736, th: .4375 } };
function yerlesim() {
  L.dikey = kam.aspect < .9;
  if (L.dikey) {
    Object.assign(L.A, { p: V(0, .72, 0), r: V(.66, .1, 0), s: .62 });
    Object.assign(L.O, { p: V(.42, -1.62, 0), r: V(-.04, -.16, 0), s: .64 });
    L.kam = { p: V(0, .05, 7.4), b: V(0, -.28, 0), tv: .34, th: .205 };
  } else {
    Object.assign(L.A, { p: V(-1.62, -.62, .3), r: V(.6, .38, 0), s: .7 });
    Object.assign(L.O, { p: V(2.05, .2, -.25), r: V(-.04, -.38, 0), s: .9 });
    L.kam = { p: V(0, 1.0, 7.9), b: V(.05, -.05, 0), tv: .2736, th: .4375 };
  }
}
// yaylar: üzerine gelme ve açılış (hepsi ivmesiz başlar, yumuşak durur)
const Y = { fA: new Yay(0, 5.2), fO: new Yay(0, 5.2), mx: new Yay(0, 2.2), my: new Yay(0, 2.2), gir: new Yay(0, 1.7) };
const H = { fA: 0, fO: 0, oA: 0, oO: 0, mx: 0, my: 0, gir: 0 };
let T = 0, acik = null, oDur = 0;   // oDur: ÖT tablosunun geçişte durduğu toplam süre (tablo saati T - oDur; dönünce kaldığı yerden sürer)
const kp = V(), kb = V(), kpOnceki = V(), up = V(0, 1, 0);
let yatis = 0;
const lA = $('#lA'), lO = $('#lO'), katEl = [...document.querySelectorAll('.kat')];
const EK = [0, 0];
const ekranXY = (v) => { v.project(kam); EK[0] = (v.x + 1) / 2 * innerWidth; EK[1] = (1 - v.y) / 2 * innerHeight; return EK; };
const isinc = new THREE.Raycaster(), fare = new THREE.Vector2();
function sec(k) {
  if (acik) return;
  H.fA = k === 'A' ? 1 : 0; H.fO = k === 'O' ? 1 : 0;
  lA.classList.toggle('on', k === 'A'); lO.classList.toggle('on', k === 'O');
  lA.classList.toggle('kis', k === 'O'); lO.classList.toggle('kis', k === 'A');
  $('#c').style.cursor = k ? 'pointer' : 'default';
  kirli = true;
}
function nesne(e) {
  if (!hazir) return null;
  fare.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  isinc.setFromCamera(fare, kam);
  const h = isinc.intersectObjects([AA.tik, OT.tik])[0];
  return h ? (h.object === AA.tik ? 'A' : 'O') : null;
}
let uzerinde = null;
addEventListener('pointermove', e => {
  H.mx = e.clientX / innerWidth * 2 - 1; H.my = -(e.clientY / innerHeight * 2 - 1); kirli = true;
  if (e.target === $('#c')) { const k = nesne(e); if (k !== uzerinde) { uzerinde = k; sec(k); } }
});
$('#c').addEventListener('pointerleave', () => { uzerinde = null; sec(null); });
$('#c').addEventListener('click', e => { const k = nesne(e); if (k) ac(k); });
for (const el of [lA, lO]) {
  el.addEventListener('pointerenter', () => { uzerinde = el.dataset.k; sec(el.dataset.k); });
  el.addEventListener('pointerleave', () => { uzerinde = null; sec(null); });
  el.addEventListener('focus', () => sec(el.dataset.k));
  el.addEventListener('blur', () => sec(null));
  el.addEventListener('click', () => ac(el.dataset.k));
}
addEventListener('keydown', e => {
  if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) OLCUM.hidden = !OLCUM.hidden;
});
// geçiş: tıklayınca kamera seçilen nesneye doğru yavaşça ve iyice yaklaşır, öteki nesne ve yazılar söner; yolun %40'ında kabuk
// uygulamayı yumuşakça açar (ana sayfa söner, uygulama belirir). Ana sayfaya dönünce kamera aynı yoldan geri gelir.
const DAL = { k: null, yon: 0, t: 0, p: 0, p0: 0, haber: false, yer: V(), sonra: null, hiz: 1 }, DAL_SURE = 1.2, CIK_SURE = 1;
const hedefAl = k => k === 'A' ? DAL.yer.copy(AA.hedef) : OT.hedef(DAL.yer);   // nesnenin kendi koordinatında
const yumus = t => .5 - .5 * Math.cos(Math.PI * sat(t));   // yavaş başlar, yavaş biter
function dalisAdim(dt) {
  if (DAL.yon > 0) {
    DAL.t += dt; DAL.p = Math.min(1, DAL.t / DAL_SURE);
    if (!DAL.haber && DAL.p >= .4) {
      DAL.haber = true; yolla({ t: 'ac', u: DAL.k === 'A' ? 'asorti' : 'olcu' });
      if (!ana && !FILM && !TEST) setTimeout(geri, 1800);   // tek başına (deneme): bir süre sonra geri döner
    }
    if (DAL.p >= 1) { DAL.yon = 0; if (!gorunur) durumUygula(); }   // uygulamaya geçildiyse geçiş bitince durur
  } else if (DAL.yon < 0) {
    DAL.hiz += ((DAL.sonra ? 3 : 1) - DAL.hiz) * Math.min(1, dt * 10);   // öteki nesne seçildiyse dönüş yumuşakça hızlanır
    DAL.t += dt * DAL.hiz; DAL.p = DAL.p0 * Math.max(0, 1 - DAL.t / CIK_SURE);
    if (DAL.p < .45 && !DAL.sonra && document.body.classList.contains('acik')) document.body.classList.remove('acik');   // yazılar dönüşün sonunda
    if (DAL.p <= 0) { DAL.yon = 0; DAL.k = null; if (DAL.sonra) { const k = DAL.sonra; DAL.sonra = null; dalisBaslat(k); } }
  }
}
function ac(k) {
  if (!hazir || acik) return;
  sec(k); acik = k;
  if (!AZ && DAL.yon < 0 && DAL.k && DAL.k !== k) {   // öteki nesneden dönülürken tıklandı: dönüş biter bitmez bu nesneye yaklaşır (kamera sıçramaz)
    DAL.sonra = k; document.body.classList.add('acik'); kirli = true; return;
  }
  dalisBaslat(k);
}
function dalisBaslat(k) {
  DAL.t = DAL.yon < 0 && DAL.k === k ? DAL.p * DAL_SURE : 0;   // dönerken yeniden tıklandıysa kaldığı yerden
  if (DAL.k !== k || !DAL.p) hedefAl(k);   // ÖT'de geçiş boyunca tablo durur: yaklaşılan hücre seçili kalır
  DAL.k = k; DAL.yon = 1; DAL.haber = false; DAL.p = DAL.t / DAL_SURE;
  if (AZ) { DAL.yon = 0; DAL.p = 1; DAL.haber = true; yolla({ t: 'ac', u: k === 'A' ? 'asorti' : 'olcu' }); }
  document.body.classList.add('acik');
  kirli = true;
}
function geri() {
  if (!acik) return;
  acik = null;
  DAL.yon = AZ ? 0 : -1; DAL.t = 0; DAL.p0 = DAL.p; DAL.hiz = 1; DAL.sonra = null; if (AZ || DAL.p < .45) { document.body.classList.remove('acik'); if (AZ) { DAL.p = 0; DAL.k = null; } }
  uzerinde = null; sec(null); kirli = true;
}

const OLCUM = $('#olcum');
const hudNo = $('#hudNo'), hudAd = $('#hudAd'), hudCubuk = $('#hudCubuk b');
let hudSon = -1;
function hudGuncelle() {
  if (!vid.duration || L.dikey) return;
  const t = vid.currentTime % BOLUM.sure;
  let i = BOLUM.bolum.length - 1; while (i > 0 && t < BOLUM.bolum[i][0]) i--;
  if (i !== hudSon) { hudSon = i; hudNo.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(BOLUM.bolum.length).padStart(2, '0'); hudAd.textContent = BOLUM.bolum[i][1]; }
  const b0 = BOLUM.bolum[i][0], b1 = i + 1 < BOLUM.bolum.length ? BOLUM.bolum[i + 1][0] : BOLUM.sure;
  hudCubuk.style.transform = `scaleX(${sat((t - b0) / (b1 - b0)).toFixed(3)})`;
}
const olcuBellek = new Map();
const boyutAl = el => { let b = olcuBellek.get(el); if (!b) { b = [el.offsetWidth, el.offsetHeight]; olcuBellek.set(el, b); } return b; };
addEventListener('resize', () => olcuBellek.clear());
document.fonts.ready.then(() => olcuBellek.clear());
const yerlestir = (el, x, y, hiza = 'orta') => {
  const [w, h] = boyutAl(el), m = 18;
  let lx = hiza === 'sol' ? x : hiza === 'sag' ? x - w : x - w / 2;
  lx = Math.max(m, Math.min(innerWidth - w - m, lx)); const ly = Math.max(m + 64, Math.min(innerHeight - h - 52, y));
  el.style.transform = `translate3d(${lx.toFixed(1)}px,${ly.toFixed(1)}px,0)`;
};
const _v1 = V(), _v2 = V(), _v3 = V(), _v4 = V(), _v5 = V(), _q = new THREE.Quaternion();
const C_SARI = new THREE.Color(0xffc93c), C_GUMUS = new THREE.Color(0xcdd6e4), C_MAVI = new THREE.Color(0x5aa7ff), C_YESIL = new THREE.Color(0x3ddc8f);
function kare(dt, ciz = true) {
  if (!AZ && !TEST) { T += dt; if (DAL.k === 'O') oDur += dt; }
  const ad = (n, d) => TEST ? Y[n].koy(H[n]) : Y[n].adim(H[n], d);
  const fA = sat(ad('fA', dt)), fO = sat(ad('fO', dt));
  const mx = ad('mx', dt), my = ad('my', dt), gir = TEST ? 1 : sat(ad('gir', dt));
  dalisAdim(dt);
  const dp = DAL.p, o = yum(dp / .5), de = yumus(dp);
  const oA = DAL.k === 'A' ? o : 0, oO = DAL.k === 'O' ? o : 0;
  // nesneler: seçilen öne gelir, diğeri geri çekilip söner
  const kA = (1 - .62 * fO) * (1 - oO), kO = (1 - .62 * fA) * (1 - oA);
  const dik = L.dikey, hz = dik ? .14 : .26;
  AA.g.position.set(L.A.p.x + (dik ? 0 : .06 * fA - .05 * fO), L.A.p.y + (dik ? .02 : .05) * fA + Math.sin(T * .6) * .018, L.A.p.z + hz * (fA - fO) - .45 * oO);
  AA.g.rotation.set(L.A.r.x - .07 * fA, L.A.r.y - .04 * fA + Math.sin(T * .25) * .015, 0, 'YXZ');
  AA.g.scale.setScalar(L.A.s);
  OT.g.position.set(L.O.p.x + (dik ? 0 : -.06 * fO + .05 * fA), L.O.p.y + .03 * fO + Math.sin(T * .55 + 1.3) * .018, L.O.p.z + hz * (fO - fA) - .45 * oA);
  OT.g.rotation.set(L.O.r.x, L.O.r.y + .07 * fO + Math.sin(T * .22 + 1) * .012, 0, 'YXZ');
  OT.g.scale.setScalar(L.O.s);
  const pa = AA.g.position, po = OT.g.position;
  spotA.position.set(pa.x - .9, pa.y + 3.1, pa.z + 2.2); spotA.target.position.copy(pa);
  spotO.position.set(po.x + 1.1, po.y + 3.1, po.z + 2.8); spotO.target.position.set(po.x + .1, po.y - .1, po.z);
  spotA.intensity = 22 * (1 - .5 * fO) * gir; spotO.intensity = 16 * (1 - .5 * fA) * gir;
  AA.g.updateWorldMatrix(false, false); OT.g.updateWorldMatrix(false, false);
  AA.guncelle(T, fA * (1 - oA), oA, kA * gir);
  const oDurum = OT.guncelle(T - oDur, fO * (1 - oO), oO, kO * gir);
  // kamera: temel → üzerine gelme → açılış (nesnenin yüzüne dik)
  const g0 = 1 - gir, sx = dik ? 0 : 1, sy = dik ? 2.2 : 1;
  kp.set(L.kam.p.x + (-.16 * fA + .16 * fO) * sx + mx * .2 + Math.sin(T * .13) * .08, L.kam.p.y + (-.02 * fA + .02 * fO) * sy + my * .12 + Math.sin(T * .11) * .04 + g0 * .9, L.kam.p.z - .1 * (fA + fO) + g0 * 3.2);
  kb.set(L.kam.b.x + (-.22 * fA + .24 * fO) * sx, L.kam.b.y + (dik ? .07 * fA - .09 * fO : -.04 * fA + .04 * fO), L.kam.b.z);
  up.set(0, 1, 0);
  if (DAL.k && de > .0005) {
    // seçilen nesneye doğru, Eleman simgesinin açılışındaki gibi iyice yaklaşır (yaklaşık 9 kat). Uzaklık üstel kısalır: büyüme baştan
    // sona aynı hızda hissedilir, yavaş başlar yavaş biter. Kamera nesneye dönmez, olduğu yerden bakarak yaklaşır.
    const merkez = DAL.k === 'A' ? AA.g.localToWorld(_v1.copy(DAL.yer)) : OT.panel.localToWorld(_v1.copy(DAL.yer));   // AA: yazısı düz bir kalıp, ÖT: seçili hücre
    kp.sub(merkez).multiplyScalar(Math.exp(Math.log(.11) * de)).add(merkez);
    kb.lerp(merkez, de);
  }
  const hx = dt > 0 ? (kp.x - kpOnceki.x) / dt : 0;
  kpOnceki.copy(kp);
  yatis += ((-hx * .02) - yatis) * Math.min(1, dt * 3);
  kam.position.copy(kp); kam.up.copy(up); kam.lookAt(kb);
  kam.rotateZ(Math.max(-.008, Math.min(.008, yatis * .3)) * (1 - o));
  // görüş açısı: hem yükseklik hem genişlik sığsın (geniş ekranda kırpma yok)
  const tv = Math.max(L.kam.tv, L.kam.th / kam.aspect) * (1 - .06 * o + .12 * g0);
  kam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(tv)); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  // ortam
  const fm = Math.max(fA, fO), tint = fA >= fO ? C_MAVI : C_YESIL;
  if (H.gir > 0 && gorB < 1) gorB = AZ ? 1 : Math.min(1, gorB + dt / .4);
  arkaU.T.value = T; arkaU.M.value.set(mx, my); arkaU.gor.value = TEST ? 1 : gorB * gorB * (3 - 2 * gorB); arkaU.acik.value = o;
  arkaU.renkGuc.value = fm; arkaU.renk.value.copy(tint);
  if (!TEST) arkaU.vHazir.value += (vHedef - arkaU.vHazir.value) * Math.min(1, dt * 2.2);
  if (vid.videoWidth) arkaU.vOran.value = vid.videoWidth / vid.videoHeight;
  if (vid.duration) {   // videonun o anki ortalama rengi: gökyüzü ışığı ve spotlar ona doğru kayar
    const u = (vid.currentTime % BOLUM.sure) * 4, i0 = Math.floor(u) % VRENK.length, i1 = (i0 + 1) % VRENK.length;
    _vr.copy(VRENK[i0]).lerp(VRENK[i1], u - Math.floor(u));
    const m = Math.max(_vr.r, _vr.g, _vr.b, .001); _vr.multiplyScalar(1 / m);   // parlaklıktan bağımsız ton
    _vr2.copy(GOK0).lerp(_vr, .55 * arkaU.vHazir.value);
    gokIsik.color.lerp(_vr2, Math.min(1, dt * 3));
    spotA.color.setRGB(1, .95, .88).lerp(_vr, .22 * arkaU.vHazir.value); spotO.color.setRGB(.95, 1, .97).lerp(_vr, .22 * arkaU.vHazir.value);
  }
  hudGuncelle();
  if (sinema) { sinema.uniforms.T.value = T; sinema.uniforms.vin.value = .2 + .12 * o; }
  // etiketler
  {
    let e = ekranXY(AA.g.localToWorld(_v1.set(0, 0, 0))); arkaU.pA.value.set(e[0] / innerWidth, 1 - e[1] / innerHeight, L.dikey ? .3 : .26);
    e = ekranXY(OT.g.localToWorld(_v1.set(-.3, 0, 0))); arkaU.pO.value.set(e[0] / innerWidth, 1 - e[1] / innerHeight, L.dikey ? .28 : .24);
    if (dik) _v1.set(-AA.Lm / 2, -.05, AA.W / 2 + .25); else _v1.set(-AA.Lm / 2, -.05, 1.25);
    e = ekranXY(AA.g.localToWorld(_v1)); const ax = e[0], ay = e[1];
    e = ekranXY(OT.g.localToWorld(_v2.set(-OT.PW / 2 + .05, -OT.PH / 2 - .2, .1))); const bx = e[0], by = e[1];
    if (dik) { yerlestir(lA, ax, ay + 4, 'sol'); yerlestir(lO, bx - 40, by + 6, 'sol'); }
    else { yerlestir(lA, ax + 30, ay, 'sol'); yerlestir(lO, bx + 20, by, 'sol'); }
    const kop = (sat(fA * 1.5 - .4) * sat(1 - oA * 3));
    for (const el of katEl) {
      if (kop <= 0) { if (el.style.opacity !== '0') el.style.opacity = '0'; continue; }
      e = ekranXY(AA.g.localToWorld(AA.katNoktasi(el.dataset.b, _v1)));
      el.style.transform = `translate3d(${(e[0] - boyutAl(el)[0] - 6).toFixed(1)}px,${(e[1] - 9).toFixed(1)}px,0)`;
      el.style.opacity = kop.toFixed(3);
    }
  }
  if (ciz && comp) { kareNo++; sahne.updateMatrixWorld(); ren.shadowMap.needsUpdate = true; comp.readBuffer = comp.renderTarget2; comp.writeBuffer = comp.renderTarget1; gpuBasla(); comp.render(dt); gpuBitir(); }
  return oDurum;
}

// ============================================================ döngü, ölçüm, uyarlanır kalite
const gl = ren.getContext(), tq = gl.getExtension('EXT_disjoint_timer_query_webgl2');
const sorgular = []; let sorgu = null, gpuTop = 0, gpuSay = 0;
function gpuBasla() { if (!tq || sorgular.length > 3) { sorgu = null; return; } sorgu = gl.createQuery(); gl.beginQuery(tq.TIME_ELAPSED_EXT, sorgu); }
function gpuBitir() { if (!sorgu) return; gl.endQuery(tq.TIME_ELAPSED_EXT); sorgular.push(sorgu); sorgu = null; }
function gpuOku() {
  while (sorgular.length && gl.getQueryParameter(sorgular[0], gl.QUERY_RESULT_AVAILABLE)) {
    const q = sorgular.shift(), kayip = gl.getParameter(tq.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT);
    gl.deleteQuery(q); if (!kayip) { gpuTop += ns / 1e6; gpuSay++; }
  }
}
const KAYIT = 'eleman.secim.kalite.v3';
const kaydet = () => { try { localStorage.setItem(KAYIT, JSON.stringify({ sev, enIyi })); } catch (e) {} };
let son = 0, olc = [], sonDegisim = 0, enIyi = 0, deneme = -1, denemeSay = 0, iyiSay = 0, baslangic = 0;
let rafNo = 0, kareSira = 0;
function dongu(t) {
  rafNo = requestAnimationFrame(dongu);
  if (document.hidden) { son = t; return; }
  // kimse dokunmuyorsa: 1,5 dakika sonra saniyede 30 kare, 5 dakika sonra durur (fare ya da klavyeyle hemen sürer)
  const sessiz = t - sonHareket;
  if (sessiz > 300000 && !TEST && !FILM) { bosta = true; durdur(); vid.pause(); return; }
  if (sessiz > 90000 && (++kareSira & 1)) return;
  const ham = (t - son) / 1000, dt = Math.min(ham, .05); son = t;
  if (tq) gpuOku();
  const durgun = acik && !DAL.yon && DAL.p >= 1 && !kirli;
  if (durgun) return;
  kirli = false;
  kare(dt);
  if (AZ || ham >= .5 || sessiz > 90000) { olc = []; return; }
  olc.push(ham);
  let top = 0; for (const x of olc) top += x;
  if (top < 1) return;
  let kotuN = 0; for (const x of olc) if (x > .022) kotuN++;
  const ort = top / olc.length, kotu = kotuN / olc.length; olc = [];
  const gpu = gpuSay >= 8 ? gpuTop / gpuSay : -1; gpuTop = gpuSay = 0;
  if (!OLCUM.hidden) OLCUM.textContent = `${Math.round(1 / ort)} FPS${gpu > 0 ? ' · GPU ' + gpu.toFixed(1) + ' ms' : ''} · kalite ${SEVIYE.length - sev}/${SEVIYE.length} · ${innerWidth}×${innerHeight} @${pr}`;
  if (t - baslangic < 3500 || t - sonDegisim < 1500) return;   // açılış ve kalite değişiminden hemen sonrası sayılmaz
  const zor = gpu > 0 ? gpu > 13 : (ort > .0185 && kotu > .04);
  if (deneme >= 0) {                     // üst kademe deneniyor: iki pencere boyunca rahat değilse geri dön, bir daha deneme
    if (zor || ort > .0185 || kotu > .03) { enIyi = deneme + 1; kalite(deneme + 1); sonDegisim = t; deneme = -1; kaydet(); return; }
    if (++denemeSay >= 2) { deneme = -1; kaydet(); }
    return;
  }
  if ((ort > .03 || gpu > 22) && sev < SEVIYE.length - 2) { kalite(sev + 2); enIyi = Math.max(enIyi, sev); sonDegisim = t; iyiSay = 0; kaydet(); return; }
  if (zor && sev < SEVIYE.length - 1) { kalite(sev + 1); enIyi = Math.max(enIyi, sev); sonDegisim = t; iyiSay = 0; kaydet(); return; }
  // bol pay varsa (GPU kısa sürede bitiriyor ya da hiç kare kaçmıyor) iki pencere üst üste rahatsa bir üst kademeyi dene
  const rahat = gpu > 0 ? gpu < 8.5 && kotu < .02 : (ort < .0172 && kotu === 0);
  iyiSay = rahat ? iyiSay + 1 : 0;
  if (iyiSay >= 2 && sev > enIyi && t - sonDegisim > 4000) { deneme = sev - 1; denemeSay = 0; iyiSay = 0; kalite(sev - 1); sonDegisim = t; }
}
addEventListener('resize', () => { boyut(); kirli = true; });

// ============================================================ görünürlük: çiz / dur / uyu
// gorunur: kabuk ana sayfayı gösteriyor; etkin: Eleman penceresi önde. İkisi de olmadıkça kare çizilmez, video durur.
let gorunur = !ana, etkin = true, girisBasladi = false, pasifT = 0, uykuT = 0, sonHareket = performance.now(), bosta = false;
const hareket = () => { sonHareket = performance.now(); if (bosta) { bosta = false; durumUygula(); } };
for (const o of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(o, hareket, { passive: true });
function baslat() { if (rafNo || !hazir) return; son = performance.now(); olc = []; sonDegisim = son; rafNo = requestAnimationFrame(dongu); }
function durdur() { if (rafNo) cancelAnimationFrame(rafNo); rafNo = 0; }
function uyu() {   // uzun süre görünmedi: son işlem ara bellekleri ve gölge haritaları bırakılır (dokular kalır)
  if (uyku || gorunur) return;
  uyku = true; gecisleriBirak();
  for (const L of [spotA, spotO]) if (L.shadow.map) { L.shadow.map.dispose(); L.shadow.map = null; }
}
function uyan() { if (!uyku) return; uyku = false; kalite(sev, true); kirli = true; }
function videoOynat() { if (vid.src && vid.paused) vid.play().catch(() => {}); }
function girisBaslat() {
  if (girisBasladi) return; girisBasladi = true;
  H.gir = 1;
  if (vid.readyState >= 2) { vHedef = 1; arkaU.vHazir.value = 1; vidTex.needsUpdate = true; }   // video hazırsa yavaşça belirmeyi beklemez
  document.body.classList.remove('bas'); document.body.classList.add('hazir');
  if (AZ) { T = 9; Y.gir.koy(1); }
  baslangic = performance.now();
}
function durumUygula() {
  clearTimeout(pasifT); clearTimeout(uykuT);
  if (!hazir) return;
  if (gorunur && etkin) { if (bosta) return; uyan(); girisBaslat(); baslat(); videoOynat(); return; }
  if (gorunur) { pasifT = setTimeout(() => { durdur(); vid.pause(); }, 1200); return; }   // pencere arkada: biraz sonra durur
  if (DAL.yon > 0) return;   // uygulamaya dalış sürüyor: bitince durur (dalisAdim)
  durdur(); vid.pause();
  uykuT = setTimeout(uyu, 20000);
}
addEventListener('message', e => {
  const d = e.data || {};
  if (!ana || e.source !== ana || d.secim !== 1 || d.t !== 'durum') return;
  const once = gorunur;
  gorunur = !!d.gorunur; etkin = d.etkin !== false;
  if (gorunur && !once) { selamYaz(); if (acik) geri(); }   // ana sayfaya dönüş: açılan uygulamadan geri çekilir
  if (gorunur && etkin) { sonHareket = performance.now(); bosta = false; }   // pencereye dönüldü: hareket sayılır
  durumUygula();
});
// arka plan videosu: sıkıştırılmış dosyadan (programın sunucusu yalnız bilinen dosya türlerini verir; .gz okunur)
async function videoYukle() {
  try {
    if (!window.DecompressionStream) return;
    const r = await fetch('uretim.mp4.gz');
    if (!r.ok) return;
    const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).blob();
    vid.src = URL.createObjectURL(new Blob([b], { type: 'video/mp4' }));
    if (TEST || (gorunur && etkin && girisBasladi)) vid.play().catch(() => {});
    // ilk kare çözülsün: açılışta ana sayfa göründüğünde video yerinde olsun
    if (vid.readyState < 2) await new Promise(r => { vid.addEventListener('loadeddata', r, { once: true }); vid.addEventListener('error', r, { once: true }); setTimeout(r, 2000); });
    if (vid.readyState >= 2) vidTex.needsUpdate = true;
  } catch (e) {}
}

async function yukle() {
  await Promise.race([Promise.all(['400 32px Inter', '500 32px Inter', '600 32px Inter', '700 32px Inter'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]);
  return {};
}
(async () => {
  let kayitli = null; try { kayitli = JSON.parse(localStorage.getItem(KAYIT) || 'null'); } catch (e) {}
  if (TEST) { enIyi = +(prm.get('q') || 3); kalite(enIyi); }
  else if (kayitli && kayitli.sev >= 0 && kayitli.sev < SEVIYE.length) { enIyi = Math.min(kayitli.enIyi || 0, kayitli.sev); kalite(kayitli.sev); }
  else kalite(3);
  if (TEST || prm.has('olc')) OLCUM.hidden = !prm.has('olc');
  const vy = videoYukle();
  const M = await yukle();
  AA = asortiKur(M); OT = olcuKur(M);
  sahne.add(AA.g, OT.g); gizlenebilirListe(); sahne.updateMatrixWorld();
  yerlesim();
  if (ren.compileAsync) await ren.compileAsync(sahne, kam); else ren.compile(sahne, kam);
  hazir = true;
  if (TEST) {
    document.body.classList.remove('bas'); document.body.classList.add('hazir');
    T = +prm.get('t');
    await vy;
    if (vid.src) {
      if (vid.readyState < 1) await new Promise(r => vid.addEventListener('loadedmetadata', r, { once: true }));
      vid.currentTime = +(prm.get('vt') || 7.2);
      await new Promise(r => vid.addEventListener('seeked', r, { once: true }));
      vidTex.needsUpdate = true; arkaU.vHazir.value = 1; vHedef = 1; hudGuncelle();
    }
    const h = prm.get('h'); if (h) sec(h);
    const ak = prm.get('ac'); if (ak) { acik = ak; DAL.k = ak; hedefAl(ak); DAL.yon = 0; DAL.p = prm.has('p') ? +prm.get('p') : +(prm.get('e') || 1); document.body.classList.add('acik'); }
    H.mx = +(prm.get('mx') || 0); H.my = +(prm.get('my') || 0); H.gir = 1;
    kare(0); kare(0);
    document.title = 'HAZIR';
    return;
  }
  if (FILM) {   // deneme: saat dışarıdan adımlanır
    await vy; videoOynat();
    document.body.classList.remove('bas'); document.body.classList.add('hazir');
    H.gir = 1;
    window.__adim = (dt, n = 1) => { for (let i = 0; i < n; i++) kare(dt, i === n - 1); };
    window.__sec = k => { uzerinde = k; sec(k); }; window.__ac = k => ac(k); window.__geri = () => geri();
    document.title = 'HAZIR';
    return;
  }
  await Promise.race([vy, new Promise(r => setTimeout(r, 1500))]);   // açılışta video hazır gelsin (en geç 1,5 sn daha beklenir)
  kare(0);   // giriş başlamadan bir kare: gölgelendiriciler, dokular ve videonun ilk karesi ekran kartında hazır olsun
  hazirYollandi = true; yolla({ t: 'hazir' });
  durumUygula();
})();
}
