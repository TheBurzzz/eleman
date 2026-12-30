# Eleman — ortak durum notu

Bu dosya üç sohbetin (Asorti Aracı, Ölçü Tablosu Aracı, Eleman) ortak defteridir.
Her sohbet işe başlamadan önce bunu okur, iş bitince "Son durum" bölümünü günceller.

## Dallar (branch)

| Dal | Ne | Kural |
|---|---|---|
| `main` | Yayındaki **Eleman** (9 Kasım 2026'dan beri, 3.2.0; öncesinde Asorti Aracı 2.x). Kurulu programlar (iş bilgisayarı) güncellemeyi buradan alır. | Yalnız `eleman`'da hazır olan girer, ileri sararak: `git push origin eleman:main`. main'de ayrı iş yapılmaz. Her yayında `surum.json` sürümü artar (Releases'a kendiliğinden eklenir). |
| `eleman` | **Geliştirme dalı**: üç sohbet de burada çalışır. Evdeki deneme kurulumu bu daldan güncellenir. | Asorti, Ölçü ve Eleman düzeltmeleri buraya; hazır olunca main'e. |
| ~~`exe-deneme`~~ | **Kaldırıldı** (9 Kasım 2026): Asorti Aracı artık yalnız Eleman'ın içinde. | Asorti düzeltmesi `eleman`'da (aşağıda "Asorti ya da Ölçü değişince"). |
| ~~`surum-vX.Y.Z`, `arsiv`~~ | **Kaldırıldı** (7 Kasım 2026, kullanıcının isteği): eski sürümler artık GitHub **Releases**'ta (etiket `v1.0.0`…`v2.0.4`, `ilk-deneme`). | Yeni sürüm dalı açılmaz. |

## Değişmeyecekler (çalışan hiçbir şey bozulmasın diye)

- **Depo adı `eleman` OLDU** (kullanıcı 7 Kasım 2026 gece değiştirdi: "hepsi tek yerde, Eleman adı altında, düzenli dursun";
  eski adı `asorti-araci`). Varsayılan dal `eleman`, açıklama "Eleman · Asorti Aracı ve Ölçü Tablosu bir arada".
  Yerel klonlar: `git remote set-url origin https://github.com/TheBurzzz/eleman`. GitHub eski adresleri (git, raw.githubusercontent, codeload, API) yeni
  ada yönlendirir; iş bilgisayarındaki v2.0.4 bu yönlendirmeyle güncellenir. Eleman 3.1.0+ ikisini sırayla dener
  (`ElemanDepolari`: önce `TheBurzzz/eleman`, 404'te `TheBurzzz/asorti-araci`); kurulum `eleman-<dal>` ve `asorti-araci-<dal>`
  klasör adlarını tanır. Varsayılan dal `eleman` yapılır (depo sayfası ve Download ZIP Eleman'ı verir; güncelleyiciler dalı
  açıkça yazdığı için etkilenmez). **Eski adla yeni bir depo açılmaz** (yönlendirme bozulur). Sohbetler depoyu yeni adla
  (`TheBurzzz/eleman`) eklemeli. Ortak hafıza ayrı gizli depo olarak kalır (`eleman-hafiza`; anahtarlar yalnız ona erişir).
- **Program klasörü depoda `Eleman/`** (9 Kasım 2026'dan beri; önce `AsortiAraci/`). 3.2.0+ güncelleyici (Guncelleme.cs,
  sunucu.ps1) ve kurulum (Kurulum.ps1) iki adı da tanır (önce Eleman); derle.py, kabuk_yap.py ve surum.yml de. v2.x ve
  Eleman ≤3.1.0 yalnız `AsortiAraci/`'yi bildiği için artık güncellenemez (kullanıcı kabul etti: evdeki eski kurulum gerekirse
  GitHub'dan indirilip Kurulum.bat ile yeniden kurulur, ayarlar korunur). **Aşağıdaki eski notlarda geçen `AsortiAraci/...`
  depo yolları artık `Eleman/...`.**
- Kurulum klasörü iş bilgisayarında `C:\Eleman\program` (30 Aralık 2026, kullanıcı: her şey tek klasörde; kodlar `C:\Eleman\kod`). Öncesi `C:\AsortiAraci`;
  evdeki kurulum hâlâ orada olabilir, kurulum sihirbazı ikisini de tanır. OTOPASTAL bağlantısı klasöre değil C sürücüsünün paylaşımına bağlı.
- `AsortiAraci.exe` dosya adı şimdilik aynı; görünen ad (pencere, görev yöneticisi, bildirim, uyarılar) **Eleman**.
- Sunucu adresi `localhost:8642` aynı (sayfaların yerel kaydı bu adrese bağlı).

## Herkese açık depoya asla girmeyenler

- Okur-yazar ortak hafıza anahtarı (`github_pat_…`, `anahtar.txt`): yalnız kullanıcının bilgisayarlarında. Salt-okur anahtar
  yalnız karışık yazılmış hâliyle girer (aşağıda "Anahtarlar").
- Müşteri şablonları (`sablonlar.json`: müşteri adları, logolar), müşteri kağıtları/taramaları, KESİM RAPORLARI,
  deneme verileri (`base.json`). Bunlar gizli `eleman-hafiza` deposunda ya da Eleman sohbetinin çalışma alanında durur.
- Kök `.gitignore`: `anahtar.txt`, `guncelleme_anahtari.txt`, `sablonlar.json`, `olcu_sablonlar.json` yanlışlıkla eklenmesin.

## Anahtarlar (kullanıcının kararı, 6 Kasım 2026 gece)

Kullanıcı: "uygulamayı indirdiğim an kendinden anahtarlı olsun; müşteri bilgileri çok gizli değil." Önce gizli depo
düşünüldü; kullanıcı istemedi (başka bilgisayarda adını yazıp programı gösterebilmek, hesabına girmeden indirebilmek
istiyor). **Program deposu herkese açık kalır.** Karar:
- **Güncel karar (6 Kasım 2026, 22:58):** "her pc hem öğrensin hem öğretsin; 1 yıl sonra başka bir bilgisayara geçtiğimde
  sana 'bu benim bilgisayarım' demek zorunda kalmayayım." Asıl kullanım iş bilgisayarı, ev deneme. Bu yüzden **programın
  içindeki anahtar** (`SunucuOlcu.cs` → `OKUMA`, ters + "eleman-okuma" ile XOR + base64; GitHub'daki adı `eleman-okuma`,
  yalnız `eleman-hafiza`) her kurulumda kullanılır ve kullanıcı onu GitHub'da **Contents: Read and write** yapar
  (✓ 9 Kasım 2026'da iş bilgisayarından denendi: okuyor, yazabiliyor; deneme yanlış sha ile yapıldı, hiçbir şey değişmedi).
  Düz yazılmaz çünkü GitHub herkese açık depoda gördüğü anahtarı iptal eder; gizleme değildir, kurcalayan çözebilir
  (kullanıcı kabul etti: müşteriler gizli değil, başkası kullanmıyor). Başkası da kullanırsa öğrendikleri ortak olur.
- Sunucu `salt` hep false. Ölçü Tablosu yazmayı dener; GitHub 403 derse (anahtar yalnız okuyorsa) kendiliğinden yalnız
  okumaya geçer (`SYNC.salt`, "Ortak hafıza (okuma)"), bir sonraki açılışta yine dener.
- Koruma: ortak hafıza silinir ya da bilgisayarın bildiğinin yarısından azı kalırsa (`saves`, en az 20) o bilgisayardaki
  kopya geri yüklenir. Müşterilerden yarısı ya da fazlası (en az 2) birden kaybolursa yeniden gönderilir; tek tük kaybolan
  başka bilgisayarda silinmiştir, burada da silinir (yeni gönderilen 2 dk sayılmaz). GitHub her sürümü saklar.
- `anahtar.txt` (ayrı okur-yazar anahtar) artık şart değil; evde var, kalabilir (programdaki anahtar iptal edilse de o
  bilgisayar yazmaya devam eder). İş bilgisayarına konması gerekmiyor.
- Güncellemeler herkese açık yoldan, eskisi gibi. 3.0.2'deki `guncelleme_anahtari.txt` desteği boşta bekler (dosya yoksa
  hiçbir şey yapmaz); depo bir gün gizli yapılırsa işe yarar.

## Tasarım kararları (6 Kasım 2026, kullanıcı)

- **Eleman**: sarı tema. Simge: sarı kare üstünde siyah çizgili, kasketli yardımcı eleman (`sistem/eleman.svg`).
- **Asorti Aracı**: mavi, **aynen kalır**.
- **Ölçü Tablosu Aracı**: yeşil tema; simge Excel'i / tabloyu andıran yeşil tablo (`sistem/olcu.svg`). Cetvel/metre simgesi kaldırıldı.
  Kullanımı Asorti gibi: üst çubukta sekmeler ("Sayfa 1", "+ Yeni sayfa").
- Açık/koyu görünüm yalnız **⚙ Ayarlar → Görünüm** içinde (Açık / Koyu / Otomatik + Gece ışığı). Üst çubukta ayrı tema düğmesi yok.
- Ana sayfa Apple tasarımından örnek alır; üç uygulama aynı tasarım dilinde (Inter, cam kartlar, yumuşak gölgeler).
- "Created by Şamil Yeşil" imzası her yerde kalır.
- **Arayüzde açıklama yazısı yok** (24 Kasım 2026, kullanıcı: "uygulamanın karman çorman açıklamalarla dolu olmasını
  istemiyorum"). Yeni özelliğe açıklama paragrafı, "şuna bas" cümlesi ya da "örn. …" yer tutucusu eklenmez; gerekiyorsa kısa
  `title` ipucu. Uyarı / hata mesajları ve durum satırları kalır.
- Eleman'ın ilk sürümünde **el yazısı okuma modeli** bulunacak (unutulmayacak).

### Ana sayfa: iki kartlı sade sayfa (22 Aralık 2026, kullanıcı; 3.14.0'dan beri)
- Kullanıcı: "bu uygulamanın açılışı daha pratik olması için bir önceki açılış ekranına geri dönmek istiyorum". Ana sayfa 3.11.6'daki
  hali: selam, "Hangi işi yapalım?", Asorti ve Ölçü Tablosu kartları (canlı durum satırıyla). Eleman iş hızlandırmak için var:
  açılışa bekleten, oyalayan bir şey eklenmez.

### (Kaldırıldı, 3.14.0) Ana sayfa: 3B seçim ekranı (16 Aralık 2026, kullanıcı; 3.12.0 – 3.13.1)
- Açılışta uzun tanıtım videosu yok: Eleman doğrudan AA / ÖT seçim ekranıyla açılır. Eleman yalnız Asorti üstüne kurulu değil.
- Koyu ve havalı ama "nargile cafe" kadar karanlık değil; parlak "teknolojik" deneme çok kötü bulundu. PS3 / eski işletim sistemi
  havası (ışık dalgaları, yansıyan zemin) istenmedi; arkada üretimden hızlı tanıtım videosu (kumaş, plotter, kalıp, kesim, dikim,
  kalite, paketleme) beğenildi.
- Kutu / kart yok: iki nesne tek sahnede serbest durur; geçişler video gibi yumuşak, fareyle AA ↔ ÖT geçişi pratik (savrulma yok).
- Yazı: Inter (eğik serif istenmedi); günün saatine göre selam ve soru ("İyi akşamlar / Bu akşam ne üzerinde çalışıyoruz?").
- AA: pastal gerçek plotter çıktısı gibi (beyaz kâğıt, ince çizgi, çentik, boy ipliği, beden harfi, ÖN / ARKA / KOL); parçalar pastalın
  boyuna yatar; ön / arka / kol kalıpları gerçeğe benzer. Kat sayısı, renk adı, beden çipleri (S 1 · M 2 …) yok; asorti yalnız
  "işin içinde matematik var" diye sezdirilir (üzerine gelince parçalar beden beden kalkar).
- ÖT: Excel tablosu şeffaf cam tablette (arkadaki video görünür; yansıma kötü bulundu), yanında düz ölçü föyü (kıvrık köşe yok).
  Mezura istenmedi.
- Kaldırılanlar: "Önizleme · …" alt yazısı, Ctrl 1 / Ctrl 2 etiketleri, "TR / EN". "Created by Şamil Yeşil" altta ortada.
- Nesneler net (HD) olmalı; sabit 60 FPS, zorlanma görüntüsü olmasın. F tuşu ölçüm gösterir.
- Uygulamaya geçiş (3.12.3'ten beri): tek, yavaş başlayıp yavaş biten hareket (1,2 sn); kamera seçilen nesneye açılıştaki Eleman
  simgesi gibi iyice yaklaşır (AA: pastalda yazısı düz duran gövde kalıbı, ÖT: seçili hücre), ana sayfa yumuşakça söner. Hızlı dalış,
  nesneye dönme, geri çekilme, hız bulanıklığı istenmedi (3.12.1 "çok hızlı, çok hareket ediyor" bulundu). Hız ve yumuşaklık beğenildi.
- Açılış (3.12.4'ten beri): simge ekranı kaplayıp sarı sönünce ana sayfa olduğu gibi görünür; arkadaki video o anda ekrana oturmuş ve
  oynuyor olmalı. Ana sayfa katmanı açılışta da dönüşte de ölçeklenmez (küçülünce kenarda açık zemin beyaz çerçeve gibi görünüyordu).

## Ölçü Tablosu kaynağı

- Kaynak: `kaynak/olcu/src.html` + `kaynak/olcu/veri/` (ölçü sözlüğü vb.). Eleman içindeki hali:
  `python kaynak/olcu/derle.py` → `Eleman/olcu_tablosu_araci.html` (anahtarsız, şablonsuz).
- Masaüstündeki tek başına hali depo dışına derlenir: `derle.py --sablonlar <gizli> --anahtar <gizli> --cikti <depo dışı>`.
- Sunucu tarafı: `Eleman/sistem/uygulama/SunucuOlcu.cs` (yalnız `/olcu/...` adresleri), kitaplıklar `Eleman/sistem/olcu/`.
- Kağıdı okuyan bölüm (3.16.0'dan beri): `kaynak/olcu/okuyucu/` (oku.js, tablo.js, kagit.js; derle.py sayfaya koyar), motoru
  `Eleman/sistem/olcu/lib/ocr/` (modeller, onnxruntime-web; `okuyucu.js` kaynaktan kopya, kontrol.py bakar).

## Asorti ya da Ölçü değişince (9 Kasım 2026'dan beri)

- **Asorti düzeltmesi** (Asorti sohbeti): `eleman` dalında `Eleman/asorti_araci.html` düzeltilir (exe-deneme yok).
  Asorti'nin sekmeli penceresi (sekmeler, Gerber durumu, güncelleme) değişecekse kaynağı `kaynak/eleman/asorti_kabugu.html`
  (Asorti 2.0.4'ün `uygulama.html`'i) düzeltilir ve kabuk yeniden üretilir:
  `python3 kaynak/eleman/kabuk_yap.py kaynak/eleman/asorti_kabugu.html Eleman/uygulama.html` (`uygulama.html` elle düzeltilmez).
- **Ölçü Tablosu düzeltmesi** (Ölçü sohbeti): `kaynak/olcu/src.html` eleman dalında düzeltilir, `python3 kaynak/olcu/derle.py`
  çalıştırılır (Eleman/olcu_tablosu_araci.html yenilenir). Masaüstündeki tek başına hali gerekirse depo dışına derlenir.
- **Ana sayfa düzeltmesi**: kartlı ana sayfa `kaynak/eleman/kabuk_yap.py`'de (`ANA`, `.kart`); kabuk yeniden üretilir.
  3B seçim ekranı 3.14.0'da kaldırıldı; kaynağı `kaynak/secim`'de, geri getirme yolu `kaynak/secim/OKU.txt`'de.
- **Üretilen iki dosya ELLE DEĞİŞTİRİLMEZ** (hangi sohbet olursa olsun): `Eleman/uygulama.html` (kaynağı `kaynak/eleman/kabuk_yap.py`
  + `asorti_kabugu.html`) ve `Eleman/olcu_tablosu_araci.html` (kaynağı `kaynak/olcu/src.html`). Elle yapılan değişiklik bir sonraki
  üretimde sessizce kaybolur; 25 Kasım 2026'da iki tane bulundu (aşağıda "Son durum").
- **Yayın** (iş bilgisayarına gitsin): `Eleman/surum.json` (sürüm, tarih, kullanıcının göreceği Türkçe notlar) ve
  `Program.cs` AssemblyVersion artar, **`python3 kaynak/kontrol.py` "Denetim tamam" demeli** (üretilen dosyalar kaynaklarıyla
  aynı mı, iki sürüm numarası uyumlu mu, sayfalarda JavaScript sözdizimi hatası var mı; hiçbir dosyayı değiştirmez), `eleman`'a
  itilir, sonra `git push origin eleman:main`. Releases'a `surum.yml` ekler.
- **Bakım**: dal silme ve sürüm başlığı `.github/workflows/bakim.yml` ile (workflow_dispatch; API:
  `POST repos/TheBurzzz/eleman/actions/workflows/bakim.yml/dispatches`). Git vekili dal silmeye ve depo ayarına izin vermiyor;
  varsayılan dalı yalnız kullanıcı değiştirebilir (şimdilik `eleman`).
- C# değişikliğinden sonra derleme denemesi (Linux, mono, Windows'taki csc.exe gibi C# 5): `KopruIcte.cs` yerine küçük bir taslak
  sınıfla `mcs -langversion:5` (Eleman sohbetinde `/home/claude/is/derle/derle.sh`).

## Son durum

- 2026-11-06 (Eleman sohbeti, öğleden sonra):
  - `eleman` dalı açıldı (main = v2.0.4'ten). main'e dokunulmadı.
  - Simgeler ve açılış ekranı Eleman; pencere, uyarı, bildirim, görev yöneticisi adı "Eleman". Ölçü sunucu bölümü (`/olcu/...`) eklendi.
  - Eleman kabuğu (`uygulama.html`): Apple tarzı ana sayfa (selam, iki uygulama kartı, canlı durum), üst çubukta
    Asorti Aracı / Ölçü Tablosu düğmeleri, Ölçü için Asorti'ninkiyle aynı sekmeler, ⚙ menüsünde açık uygulamanın bölümü,
    Ölçü'nün ortak hafıza durumu üst çubukta. Açılışta ana sayfa gelir.
  - Ölçü Tablosu: yeşil tema, tablo simgesi, tema düğmesi kaldırıldı, Eleman içinde başlıksız, sekme başına ayrı taslak,
    müşteri şablonları `/olcu/sablonlar`'dan (kurulumdaki gizli `olcu_sablonlar.json`).
  - Önizleme kullanıcının bilgisayarında: `Masaüstü\Ölçü Tablosu Aracı\exe-hazirlik\eleman_onizleme\Eleman.html`
    (sadece görünüş; sunucu yok, yazılanlar gerçek programlara karışmaz).
  - İş bilgisayarının kopyası Eleman sohbetinin çalışma alanında: `/home/claude/eleman-arsiv`
    (`is_pc_C` = C:\AsortiAraci ayarlar/kayıtlar/sayfalar, `is_pc_masaustu` = KESİM RAPORLARI + Ölçü Tablosu Aracı klasörü,
    `is_pc_ornekler` = son ölçü tabloları, müşteri logoları, bir tarama örneği). Gizli: GitHub'a konmaz.

- 2026-11-06 akşam: **Eleman 3.0.0** (yalnız `eleman` dalında). Kurulum sihirbazı Eleman adıyla; GitHub ZIP klasör adından
  (`asorti-araci-eleman`) güncelleme dalı `eleman` yazılır, böylece evdeki deneme kurulumu `eleman` dalındaki düzeltmeleri alır.
  Kullanıcıya evde denemesi için `Eleman_kurulum.zip` verildi (içinde anahtar.txt; GitHub'da yok).
  Linux'ta uçtan uca denendi: gerçek C# sunucusu (mono) + kabuk + Ölçü: şablonlar gizli depodan indi, PDF okundu (10 sn),
  Excel'e kaydedildi, Asorti sayfası açıldı. Tek 404: `kopru/alanlar.json` (Gerber'siz kurulumda zaten yok, eskiden de böyle).
  Deneme araçları (Eleman sohbeti): `/home/claude/is/e2e/e2e.py`, `/home/claude/is/derle/derle.sh`, `/home/claude/is/parse.ps1` (pwsh 7.4).

- 2026-11-06 gece: **Eleman 3.0.1** (yalnız `eleman` dalı; kullanıcının evdeki kurulumu bu daldan güncellenir).
  Kullanıcının kısaltmaları: **AA** = Asorti Aracı, **ÖT** = Ölçü Tablosu.
  - Simge: kurulumdaki derleme (sistem/ortak.ps1) de eleman.ico kullanır; kısayollar (Kisayol.cs) eleman.ico'ya bağlanır,
    güncellenen kurulumlarda masaüstü / Başlat'taki "Asorti Araci.lnk" adı "Eleman.lnk" olur (görev çubuğuna sabitlenmişe dokunulmaz).
  - Açılış (X / Twitter iOS gibi): yerel açılış ekranı (Acilis.cs) düz zemin + ortada 104 px simge (sistem/acilis/orta_*.png
    yalnız simge). Sayfa da aynı görüntüyle açılır (#acilis); yerel ekran kalkınca Eleman sayfaya {t:"acilis"} yollar, simge
    küçülüp büyür, içi pencere olur ve uygulama görünür (tuval, ~0,9 sn). Aynı oturumda yenilemede oynamaz (sessionStorage).
  - Üst çubuk: AA / ÖT düğmeleri kalktı; sol üstteki Eleman simgesi menü açar (Ana sayfa, AA, ÖT). Etiket: "Eleman › Asorti Aracı".
  - Sayfa kendiliğinden açılmaz; boşken AA / ÖT boş ekranı (Yeni sayfa düğmesi). Ana sayfada sürüm yazmaz (yalnız ⚙).
  - Hız: sayfalar ilk açılınca yüklenir; AA'da en çok 4, ÖT'de 3 sayfa canlı, gerisi uyur (AA: yalnız boş ya da tablosu
    kaydedilmiş sayfa uyur; Gerber işi süren uyumaz. ÖT: okuma / kayıt sürerken uyumaz, uyumadan önce taslakYaz(true)).
    Sekme adları kalıcı (S.ad / SO.ad).
  - ÖT: müşteri döşemeleri (şablondaki logo + ad; sıra Sorgenfri, Lykka, Deerberg, Heiter, sonra alfabetik), başlıkta
    "＋ Müşteri ekle" ve "Sıfırla" (AA'daki gibi; Kaydet'teki "Yeni tablo" kalktı), Tara'da bağlı tarayıcının adı ya da
    "Tarayıcı bağlı değil", "Kağıdı yanda aç": taranan kağıt solda, seçili satırın kağıttaki yeri işaretli (satırlarda yer:{pg,a,b}),
    "✓ Onayla" düğmesi. Eleman sekmesinde tablo kaydedilse de sekmede durur, program açılınca sessizce geri gelir.

- 2026-11-06 gece: **Eleman 3.0.2** (yalnız `eleman`): anahtarlı güncelleme (yukarıdaki "Gizli depo" 1. aşama),
  güncelleme yedeğine `olcu_tablosu_araci.html` de girdi, kök `.gitignore`. Linux'ta mono ile denendi: anahtarla surum.json,
  zipball (302 → codeload, 10 MB, `TheBurzzz-asorti-araci-<sha>/AsortiAraci/...`). (Gizli depo planı sonra iptal edildi.)
- 2026-11-06 gece: **Eleman 3.0.3** (yalnız `eleman`): salt-okur hafıza (yukarıda "Anahtarlar"). Kullanıcının `eleman-okuma`
  anahtarı `OKUMA`'da karışık yazılı (düz hâli yalnız Eleman sohbetinin çalışma alanında, depoda yok). Okuma izni
  raw.githubusercontent ile doğrulandı (sahte anahtar 404, bu anahtar 200); yazma izni yokluğu token sayfasının ekran görüntüsüyle
  doğrulandı: yalnız `TheBurzzz/eleman-hafiza`, Contents Read-only, Metadata Read-only, süresiz. (Buradan api.github.com /
  github.com denemesi olmaz: vekil kendi kimliğini koyuyor.) Anahtar değişecekse: önce yeni salt-okur token → `OKUMA`
  yeniden karışık yazılır → yeni sürüm yayınlanır → kurulumlar güncellenince eskisi silinir (önce silinirse yeni kurulumlar müşterisiz kalır). mono + Playwright (GitHub taklit) ile denendi:
  okuma anahtarıyla yalnız GET (hafiza.json, sablonlar), PUT/DELETE hiç yok; yerel öğrenilen, eklenen ve silinen
  müşteri yerelde kalıyor; `anahtar.txt` varken `salt:false`, okur-yazar anahtar.

- 2026-11-06 gece: **Eleman 3.0.4** (yalnız `eleman`), Ölçü Tablosu (kullanıcı Eleman sohbetinden istedi):
  - Logo: şablonlarda müşteri logosu F7:I10 kutusundan taşıyor (Lykka üst/alt, Strikkeby ve Story of Mine yanlar; Excel'de
    gölgeli beyaz kart olarak görünüyor). `buildXlsx` → `logoSigdir`: merkezi boş bir birleşik hücreye düşen resim o kutuya
    oranı korunarak, ortalanarak, %9 payla sığdırılır (oneCellAnchor). Şirket logosu (D2) ve nokta şekli dokunulmaz.
    Önizleme sütun pikselleri Excel'deki gibi (`xlPx`: (256w+18)/256*7; eskiden w*7+5). LibreOffice ve önizlemeyle 7 müşteri denendi.
  - Beden dizisi: `SZ={list,sample,base,elle}`; "Beden dizisi" menüsü (şablondaki, hazır harf/numara dizileri, son elle
    yazılanlar `ota_beden_son`, elle yaz). Dizideki bir bedene basınca kağıttan araya giren beden geri alınır. Müşteri
    değişince / boş tabloda şablondakine döner; taramadan sonra elle seçilen dizi kalır. Az bedenli dizide yazdırma alanı
    şablonun genişliğinde kalır (Development başlığı kesilmesin).

- 2026-11-06 gece: **Eleman 3.0.5** (yalnız `eleman`): her kurulum ortak hafızaya yazar (yukarıda "Anahtarlar"), 403'te
  yalnız okumaya geçer, silinen / bozulan hafıza ve müşteriler geri yüklenir. Playwright + GitHub taklidiyle 6 durum denendi
  (yazabilen, 403, hafıza 404, hafıza küçülmüş, 3 müşteriden 2'si kayıp, 1'i silinmiş).

- 2026-11-06 gece: **Eleman 3.0.6** (yalnız `eleman`):
  - Açılış (kullanıcı: "daha efektli, logonun içine giriliyormuş gibi, ekrana çarpıyormuş gibi, saçma efekt yok"): simge
    vektör çizilir (`ADAM` = eleman.svg'deki çizgiler, kabuk_yap.py çıkarır). 300 ms geri çekilme (0,82), 640 ms dalış
    (üstel büyüme, yakınlaşma merkezi simge ortasından yüze kayar: FX,FY=32,28.6; yüzün içi ekranı p≈0,74'te kaplar),
    sarı dağılırken üst çubuk ve ana sayfa "çarpar" (1,18 → 0,982 → 1,004 → 1, 620 ms). Toplam ≈1,3 sn. Kareler denendi.
  - Ölçü Tablosu `logoIsle`: müşteri logosunun zemini kırpılır (saydam ya da düz renk; düz renk zemin yumuşak kenarla
    saydam yapılır), PNG olur (`xl/media/eleman_logoN.png`, eski resim kullanılmıyorsa silinir), gölgesi kaldırılır, kutuya
    %5 payla sığar. Desenli zemine (Deerberg) dokunulmaz. Müşteri döşemelerinde de kırpılmış logo. JSZip'e
    `createFolders:false` (çıktıda klasör girdisi kalmasın). LibreOffice ile 7 müşteri denendi.

- 2026-11-06 gece: **Eleman 3.0.7** (yalnız `eleman`): açık görünüm "Liquid Glass" (kullanıcı: "gece modu çok güzel, açık
  tema da hayran bıraksın"). Tek dosya: `AsortiAraci/sistem/eleman_cam.css`, yalnız `html:not([data-theme=dark])`:
  kabuk (`[data-uyg]`, kabuk_yap.py `</style></head>`'e <link> ekler), Asorti sayfaları (kabuk iframe'e `camEkle(f)` ile
  <link> ekler ve `data-eleman="asorti"` yapar; **asorti_araci.html değişmedi**), Ölçü (src.html `data-eleman="olcu"` + <link>).
  Değişkenler (--bg #e2e7f0, --glass daha saydam, --gb/--hi parlak kenar, --sh ince çizgi + derinlik, --btn cam kapsül,
  --bl1..5 canlı lekeler); bileşen kuralları `:where()` ile (sayfanın temel kuralı kadar özgül; .btn.pri, .btn.duz,
  button.exb gibi özellere dokunmaz). Kartlarda backdrop-filter yalnız saturate (blur yok: zemin yumuşak, kaydırmada pahalı).
  Yerel açılış zemini (Acilis.cs) açıkta 226,231,240 (yeni --bg ile aynı, geçişte renk atlamasın). Koyu görünüm piksel
  piksel aynı kaldı (karşılaştırıldı). **Asorti sohbeti:** açık temada renk değişkenlerini değiştirirse eleman_cam.css'e de bakmalı.

- 2026-11-07 gece: **Eleman 3.0.8** (yalnız `eleman`): ⚙'deki Asorti ayarlarının hiçbir düğmesi çalışmıyordu. Sebep:
  3.0.1'de boş ekran için eklenen `.bos{position:absolute;inset:0;z-index:3}` kuralı, Asorti'nin Excel klasörü yazısındaki
  `.yol.bos` (klasör seçilmemiş) ile çakıştı; yazı bütün menünün üstünü kapattı. Sınıf `.bosEkran` oldu.
  **Kural:** kabuk_yap.py'de main'in kullandığı sınıf adları (bos, ok, on, ad, x, ik, t, is, bekle, bad, tab ...) kapsamsız
  kullanılmaz; yeni sınıflara Eleman'a özgü ad verilir. Playwright ile ⚙'deki her düğmenin üstte olduğu ve çalıştığı denendi.

- 2026-11-07 gece: **Eleman 3.0.9** (yalnız `eleman`): sol üstteki uygulama değiştirici yeniden (kullanıcı: "fena değil ama çok
  daha güzel bir şey istiyorum"). `#uMenu`: Eleman simgesinden yayılan cam panel (468 px), üç büyük kutu `.uApp[data-u]`
  (58 px simge, ad, durum: `#mDH` selam, `#mDA`, `#mDO`; açık sayfası olanın simgesi altında nokta `.acik .uNokta`;
  seçili olan kendi renginde `--r`), kutular sırayla gelir, ok tuşlarıyla gezilir. Panel açılışta `body`'ye taşınır:
  `#bar`'ın backdrop-filter'ı içindeki elemanın arkayı bulanıklaştırmasını engelliyor (backdrop root). Bu yüzden ⚙ menüsünün
  açık temadaki `--pop`'u .92 (neredeyse opak). Kısayol: Ctrl+1/2/3 (`kisayol`, `kisayolBagla`: Asorti ve Ölçü iframe'lerinin
  belgesine de bağlanır). Playwright: ok tuşları + Enter, Ölçü ve Asorti içindeyken Ctrl+2/3/1 denendi.

- 2026-11-07 gece: **Eleman 3.1.0** (yalnız `eleman`): depo adı `eleman`'a hazırlık (yukarıda "Değişmeyecekler"): güncelleyici
  iki adı dener (mono'da denendi: eski adlı ayar, ayarsız, başka depo), eski PowerShell sunucusu da; kurulum yeni klasör adını
  tanır; README Eleman'ın vitrin sayfası oldu (simge, iki uygulama, kurulum, klasörler, dallar).

- 2026-11-07 gece: **README'de tanıtım videosu** (yalnız README, program ve sürüm aynı): 4:23 sesli tanıtım, demo verisiyle
  (gerçek müşteri belgesi yok). Video depoda değil, GitHub eki: `https://github.com/user-attachments/assets/767b67ba-…`
  (ücretsiz planda 10 MB sınırı: 720p, 24 fps; ilk 1,5 sn giriş kartı, oynatıcı siyah kare göstermesin). README düzenlenirken
  bu adres tek başına bir satırda, üstü altı boş kalmalı; `<video>` etiketine çevrilmemeli (giriş yapmış kullanıcıda oynamıyor).
  mp4 depoya konmamalı: güncelleyici dalın zip'ini indiriyor, her güncelleme büyür. Oynatıcı sessiz başlıyor, üstünde not var.

- 2026-11-09 sabah: **Eleman 3.2.0 main'e geçti, iş bilgisayarı Eleman oldu** (kullanıcı iş bilgisayarından: "programı tamamen
  elemana çevirelim … yeni güncelleme iş yerindeki pc'me güncelleme olarak gelsin").
  - 3.2.0: güncelleyici ve kurulum `Eleman/` ve `AsortiAraci/` klasör adlarını tanır; sürüm notları 2.0.4 kullanıcısına göre.
  - Önce iş bilgisayarının yedeği: `C:\AsortiAraci\yedek_asorti_2.0.4_eleman_oncesi` (program dosyaları, ayarlar, yerel kayıtlar,
    WebView2 Local Storage; 78 dosya, 3,3 MB). Güncelleyicinin kendi yedeği `C:\AsortiAraci\yedek`.
  - `git push origin eleman:main` (ileri sarma). Releases: **Eleman v3.2.0** (surum.yml, Latest); v2.0.4'ün başlığından
    "(iş bilgisayarındaki sürüm)" kalktı. `exe-deneme` silindi (bakim.yml). Dallar: `main`, `eleman`. Varsayılan dal `eleman`
    (vekil depo ayarına izin vermiyor; main yapmak isterse kullanıcı Settings'ten değiştirir).
  - İş bilgisayarı (KALIP1) kayıtları: 08:46:03 "guncellendi: 2.0.4 -> 3.2.0", 08:46:07 Windows csc ile derlendi, pencere
    yeniden açıldı, "kisayollar uygulamaya baglandi (6 kisayol)", kurulum klasöründeki `Asorti Araci.lnk` → `Eleman.lnk`.
    Asorti sayfaları (yerel_kayit.json) yerinde. Ölçü şablonları (olcu_sablonlar.json) Ölçü Tablosu ilk açılınca iner.
  - Aynı sabah kullanıcının onayıyla ("hemen değiştir") depodaki program klasörü `Eleman/` oldu (sürüm aynı, 3.2.0;
    iş bilgisayarı yeni yoldan sürümü görüyor). Evdeki eski kurulum artık güncellenemez, gerekirse yeniden kurulur.

- 2026-11-09 öğle (Asorti sohbeti): **Eleman 3.2.1**, çizgili üründe **Kol birimi ayrı** seçeneği (kullanıcı: "beden birimini
  ayrı, kol birimini ayrı şekilde yapabilme seçeneği olsun"; o sabah bir çizgili sayfada kol birimini aynı bedenlere ikinci grup
  olarak yazmıştı).
  - `asorti_araci.html`: kol grupları `bgk`, seçenek `bkOn` (grup işlevleri `bgAdd/bgDel/bgSet/bgTog(k, …)`, k=0 beden, 1 kol).
    Sayfa ve Excel kaydında `bgk` (kapalıyken null; eski kayıtlarda yok → seçenek kapalı açılır).
  - Excel / yazdırma: BEDEN BİRİMLERİ'nin altında (2 boş satır) aynı biçimde sarı KOL BİRİMLERİ. Kapalıyken çıktı eskisiyle aynı.
  - Seçenek açılınca kol tablosu boşsa: beden tablosunda aynı bedene ikinci kez yazılmış gruplar kola taşınır, yoksa beden
    grupları birimsiz kopyalanır ("Beden gruplarını kopyala" düğmesi de var). Çizgili tablo aynı bedenlerle yeniden
    hazırlanınca birimler kalır (önceden siliniyordu).
  - Playwright (kabuk içinden, açık ve koyu): seçenek, taşıma, kopyalama, kolda farklı gruplama, uyarılar, Excel (LibreOffice
    ile bakıldı), yazdırma, sayfa kaydı ve yeniden açılış, eski kayıt, çizgisiz iş. Sayfa hatası yok.

- 2026-11-09 öğleden sonra (Asorti sohbeti): **Eleman 3.2.2**, köprü düzeltmesi. Kullanıcı bir ek tabloyu (kontrast cep, tek
  pastal, OTOPASTAL'sız) Gerber'e gönderince "Durdu: Pastal olusmadi" çıktı, ama pastal oluşmuştu.
  - Sebep (`kopru.ps1` `PastalAdim`): `-not ($st | Where-Object …)`. Tek pastallı işte durum '' iken (engine.que'de henüz yok)
    filtre tek bir '' döndürür, PowerShell onu yanlış sayar → "hazır" → pastal kaydı yok → hata. v2.0.4'ün 6 sn önbelleğinden beri
    ilk bakış hep amsubmit'ten önce okunan metne düşüyor, yani tek pastallı işler (ek tablolar) her seferinde düşebilirdi;
    çok pastallı işte de ['ok',''] erken "hazır" sayılıyordu. 6 Kasım'daki tek pastallı iş v2.0.3'teydi (önbellek yok), sorun yoktu.
    Aynı '' Batch kapatılırken "bitmiş" sayıldığı için köprü Batch'i pastal yazılırken kapatmaya başlamıştı
    (pastal 13:00:19'da yazıldı, Batch 13:00:20'de zorla kapatıldı; pastal dosyası tam).
  - Düzeltme: sayıyla bakılır (`@(...).Count`). Batch "tamamlandı" deyip pastal kaydı henüz görünmüyorsa, Batch hata demediyse
    60 sn beklenir. Batch kapatılırken '' de bitmemiş sayılır (iş bittikten sonra en fazla 15 sn beklenir).
  - pwsh benzetimi (gerçek işlevler, sahte engine.que ve .ctl), eski ve yeni karşılaştırmalı: tek pastal Batch yazmadan /
    yazarken / "tamamlandı" ama kayıt yok / kayıt geldi; Batch başarısız; 60 sn'de gelmedi; çok pastallı; Batch'i kapatma.

- 2026-11-09 öğleden sonra (Asorti sohbeti): **Eleman 3.2.3**, Gerber adları 20 harf (kullanıcı: "gerberin harf sınırı var … ben
  urt-c yerine u-c veya ur-c yazıyordum … program izin vermezse sen de benim yaptığım gibi yap").
  - Sınır, iş bilgisayarındaki 166 Gerber klasörünün .ctl kayıtlarından: en uzun ad 20 harf (4343 pastal tam 20). Kullanıcının
    elle kısaltmaları da oradan görüldü: `…-UR1-2`, `…-UR-H`, `…-U1-E`, `…-U-H2`, `…-U4-TOF` (URT → UR → U, gerisi aynen).
  - `asorti_araci.html`: `gAd(model, no, harf)` URT → UR → U, U ile de sığmazsa model adının sonu kısalır; üretim pastalları,
    diğer kumaşlar, ek tablolar (`xAd`) ve Gerber'den boy / verim okuma hep bunu kullanır. Denemeler `gAsAd` (MODEL-AS01,
    sığmazsa model kısalır); köprü eski denemeleri silerken aynı kısaltmayla da arar. Kısaltınca iki ad aynı olursa gönderilmez,
    uyarı çıkar. Adı 20'ye sığanlar eskisiyle aynı (önceki işlerin adları değişmez).

- 2026-11-09 öğleden sonra (Asorti sohbeti, kullanıcının isteğiyle ÖT'de): **Eleman 3.2.4**, ÖT imzası AA gibi ("öt daki imzam
  aa gibi değil. aa gibi olsun"). `kaynak/olcu/src.html`: imza `<main>`'in içinden çıktı, `</main>`'den sonra `<footer class="imza">`
  (AA'daki gibi); `.gomulu body{display:flow-root}`, `.gomulu main{min-height:calc(100vh - 94px);margin-bottom:22px}`; yan yana
  görünümde imza da içerikle aynı sol boşluğu alır. `derle.py` ile yeniden üretildi (değişiklikten önce derleme, depodakiyle
  bayt bayt aynıydı). Kabuk içinde ölçüldü: iki uygulamada da imza pencerenin dibinden 20,8 px yukarıda (1920×1048 ve
  1366×700); ÖT'nin boş sayfadaki 14 px kaydırması kalktı; uzun sayfada imza içeriğin hemen altında.

- 2026-11-11 sabah (Eleman sohbeti): **Eleman 3.2.5**, genel tarama (kullanıcı: "uygulamayı güzelce tara, oluşabilecek hataları önle,
  ÖT'nin ortak hafızası için geliştirme düşün"). İş bilgisayarı kayıtlarında (9–11 Kasım) program hatası yok; Ölçü Tablosu iş
  bilgisayarındaki Eleman'da henüz hiç kullanılmamış (`olcu_klasorler` yok, ortak hafıza 3 Kasım'dan beri 4 kayıtta).
  - **Ortak hafıza eşitlemesi (`kaynak/olcu/src.html`, `syncNow`) yeniden**: birden çok Ölçü sekmesi aynı sırayı (`ota_bekleyen`)
    aynı anda gönderiyordu → kayıtlar iki-üç kez sayılıyordu (3 sekmede 9 kayıt uzakta 19 yerine 22–27 `saves`), sıradan
    `slice(q.length)` ile düşüldüğü için yeni kayıt kaybolabiliyordu. Şimdi: her deltanın `id`'si var; ortak hafıza son 400
    uygulananı `uyg`'da tutar (aynı delta bir kez işlenir: çift gönderim, cevabı kaybolan PUT); sıradan kimlikle düşülür
    (`siradanDus`); sekmeler `navigator.locks` ("ota-esitle", şablonlar "ota-sablon") ile sırayla eşitler; başka sekme son 20 sn'de
    eşitlediyse ve sıra boşsa GitHub'a gidilmez (`ota_son_esit` = {t,d}); `storage` olayıyla öbür sekmelerin hafızası ve göstergesi
    yenilenir. Eski sürümler (≤3.2.4) `uyg`'u bozmadan geri yazar. **"Sıradaki işler 3" bitti.**
  - `ghGet`: 1 MB'ı geçen dosyada GitHub `content`'i boş verir → eskiden boş hafıza sanılırdı; şimdi `git/blobs/<sha>`'dan okunur,
    bozuk JSON'da eşitleme durur (üstüne yazılmaz). Dosya hiç yoksa (404) ve bu bilgisayar bir şey biliyorsa geri yükler
    (eskiden yalnız 20+ kayıtta; azsa yerel hafıza da siliniyordu).
  - `learn`: ölçü aralığı (`typ`) yalnız bilinen aralığın 0,5–2 katı içindeki değerle genişler (virgülsüz 525 gibi bir değer
    bütün bilgisayarlarda "tuhaf değer" uyarısını kalıcı kapatıyordu). `sablonEsitle` başta `CUSTOM`'ı IndexedDB'den tazeler.
  - Kapatılan Ölçü sekmesinin taslağı sayfa kapanırken yeniden yazılıyordu (taranan kağıt görüntüleriyle IndexedDB'de kalıyordu):
    `sekmeKapandi()` (iframe `data-sil`) ile yazılmaz; kabuk açılışta sekmesi olmayan `taslak-*` kayıtlarını siler.
  - `Sunucu.cs` `Isle`: `Origin` başlığı varsa ve `http://localhost:<port>` değilse 403 (tarayıcıdaki başka bir site
    `/excel/kaydet`, `/kopru/gelen` gibi adreslere POST gönderemesin). Programın sayfası kendi adresini, betikler (hizli_ac.vbs,
    Program.cs) hiç göndermez. **Yeni bir sayfa / iframe eklenirse `sandbox` ya da `data:` adresi kullanılmamalı** (Origin `null` olur).
  - Ölçü ayarları: "Son eşitleme" satırı; Hakkında'da Eleman'ın sürümü.
  - Denemeler (Eleman sohbeti, `/home/claude/is/tarama`: gerçek C# sunucusu mono'da + Chrome + sha denetimli sahte GitHub):
    `t_yaris.py` (3 sekme yarışı, düzeltmeden önce 3/3 hatalı, sonra 4/4), `t_hafiza.py` (1 MB üstü, silinen dosya, kaybolan cevap,
    403, internetsiz, eski sıra, iki bilgisayar: 8/8), `t_sekme.py` (uyuma, kapatma, yeniden açılış, sahipsiz taslak: 5/5),
    `t_genel.py` (kağıt oku → kaydet → öğren), `t_asorti.py` (sipariş → hesap → Excel), `t_typ.py`. ESLint `no-undef`: temiz.
  - **Öneriler (yapılmadı, kullanıcıya sunuldu):** öğrenilenleri görme / silme ekranı (silme `sil` deltasıyla herkese yayılır);
    paylaşılan klasördeki elle yapılmış tablolardan toplu öğrenme (yalnız okuma); el yazısı modeli hâlâ yok (0 örnek toplandı);
    main'e çıkmadan önce deneme kanalı; ⚙'de Ölçü ayarları; ana sayfada son işler.

- 2026-11-11 akşam (Eleman sohbeti): **Eleman 3.3.0**, ortak hafıza için dört özellik (kullanıcı: "sırasıyla 1'den 4'e kadar yap").
  Hepsi `kaynak/olcu/src.html` + `SunucuOlcu.cs`; Ölçü ayarları → Ortak hafıza bölümünde.
  1. **Geçmiş tablolardan öğrenme** (yalnız Eleman'da). Klasör `kullanici.json` → `olcu_havuz` (öneri: masaüstündeki
     "Ortak Ölçü Tabloları", kullanıcı bir kez onaylar). Sunucu: `/olcu/havuz`, `/olcu/havuz-sec`, `/olcu/havuz-liste`,
     `/olcu/havuz-dosya` — **yalnız okur, o klasöre hiçbir şey yazmaz** (kural aynen geçerli). Sayfa: `havuzOku` (şablon düzeni:
     D sütununda MEASUREMENT başlığı; D=İngilizce, E=Türkçe, B:C birleşik=grup, F..L beden değerleri; başka düzen atlanır),
     sayımlar bu bilgisayarda IndexedDB `havuz_ist`; `havuzTuret`: sözlükte olmayan ad ≥2 tabloda → `extra`, Türkçesi boş olana
     ≥3 tabloda aynı Türkçe → `tr`, ≥3 tabloda geçen ölçünün %5–%95 aralığı → `typ`. Okunan dosyaların kısa özetleri ortak hafızada
     `hv` (başka bilgisayar yeniden saymaz), sayısı `havuz`. Açılıştan 15 sn sonra, 12 saatte bir, dosya başına 30 ms arayla.
     Not: programla gelen sözlük (`veri/dict.json`) zaten Kasım başındaki ~1200 tablodan çıkarılmıştı; bu özelliğin kazancı
     sonradan (elle, başka bilgisayarda) yapılan tabloların da sürekli katılması. Klasörde 2299 xlsx var (11 Kasım).
  2. **Öğrenilenleri gör / sil**: `ogrModal`; silme `sil:{alan:[anahtar]}` deltasıyla gider (`applyDelta` siler), herkesten kalkar.
  3. **Eski bir güne dön**: `geriModal`; GitHub commit listesi (`commits?path=`), seçilen hal `ghGet(ref)` ile okunur, yeni commit
     olarak yazılır, `donem` artar: öbür bilgisayarların "geri yükleme" koruması (yarıdan az kayıt) bu durumda çalışmaz, hale uyar.
     Gerçek GitHub'da buradan denenemedi (vekil); anahtarın Contents iznine commit listesi dahildir.
  4. **Kimin öğrettiği**: `/olcu/durum` → `pc` (bilgisayar adı); her delta `pc`, `t` taşır; hafızada `kay["tür:anahtar"]=[pc,t]`
     (n ad, t Türkçe, q kumaş, x yeni ölçü, y aralık) ve `kim[pc]={n,h,t}`; commit iletisi "hafıza güncellendi (N) · PC".
  - Denemeler: `/home/claude/is/tarama/t_yeni.py` (iş bilgisayarından kopyalanan 22 gerçek tabloyla; klasörün değişmediği özetle
    doğrulandı) 9/9; önceki denemeler yeniden: yarış 3/3, hafıza 8/8, sekme 5/5, genel akış.

- 2026-11-19 (Ölçü sohbeti): **Eleman 3.3.2**, kağıdın yönü. Kullanıcı ilk kez Eleman'dan taradı; kağıt camda ters duruyordu,
  hiçbir satır okunamadı (kullanıcı: "kağıdı tarayıcıya nasıl koyduğum fark etmesin … iki yönlü de koyabileyim").
  - `kaynak/olcu/src.html` → `yonBul`: sayfanın 1000 px'lik temizlenmiş kopyasının orta bandı (%25–75) 0°, 180°, 90°, 270° sırayla
    hızlıca okunur; güveni ≥55 olan sözlük kelimeleri sayılır (VOCAB + sözlükteki Türkçe kelimeler + başlık kelimeleri). Puanı ≥8 olan
    ilk yön seçilir (0° dışındaki yön 0°'ın 2 katı+2'yi de geçmeli); bantta yazı azsa (kısa tablo, boş sayfa) bütün sayfaya bakılır.
    Sonra eskisi gibi deskew → temizle → oku; "Kağıdı yanda aç" ve satırların kağıttaki yeri çevrilmiş sayfaya göre.
    Mesaj: "Kağıt ters/yan taranmıştı, düz çevrilip okundu."
  - `cevir`: tam sayılı `setTransform` (pikseller birebir taşınır; `rotate` + yarım piksel kayması görüntüyü bulanıklaştırıyordu).
  - Ölçek kısa kenara göre (tarama 2480, fotoğraf en az 2000, PDF `pdfCiz(...,true)`): yan duran sayfa küçülmesin; dik sayfada eskisiyle aynı.
  - Denemeler (Ölçü sohbeti, Playwright, gerçek tarama örnekleri): düz kağıtta 3.3.1 ile birebir aynı sonuç (FJONNA ve JELDRA PDF,
    tarayıcı JPEG'i, 2 telefon fotoğrafı); aynı kağıt 0°/90°/180°/270° → satırlar, değerler ve kağıttaki yerler birebir aynı (kayıpsız PNG);
    yanlış yönde puan 0–1, doğru yönde 27–102. Süre: düz kağıtta +~1,2 sn, ters kağıtta +~3 sn. Müşteri seçili akışta ters tarama
    `handleFile` ile: 25 satır, model ve beden doğru, sayfa hatası yok.

- 2026-11-19 öğlen (Ölçü sohbeti): **Eleman 3.3.3**, kullanıcının dört isteği (`kaynak/olcu/src.html` + `Eleman/uygulama.html`).
  - **Sekme ışığı / kapatma hatası** (kullanıcı: Excel'e kaydedip çıktı aldı, ışık yanıp sönüyor, sekmeyi kapatırken "şu an kağıt
    okuyor ya da kaydediyor" diyor). Neden: kaydet düğmesi `durumBildir()`'i `KAYDEDIYOR` hâlâ true iken çağırıyor, `finally`'de
    false olunca haber vermiyordu → kabuk `busy:true`'da kalıyordu (3.0'dan beri). Şimdi `finally`'de de `durumBildir()`.
    Yeni durum: `KAYDEDILDI` (Excel'e kaydedildi, sonra değişmedi) → mesajda `bitti`; kabukta Ölçü sekmesi `ik ok` (sabit yeşil,
    başlık "Excel'e kaydedildi"), `degisti()` / yeni kağıt / boş tablo / sıfırla sıfırlar; taslakta `kaydedildi` (uyuyan sekme
    açılınca yine yeşil). Asorti sekmelerine dokunulmadı.
  - **hood grubu**: `GROUPS0` + `GROUP_WORD.hood` (`\bHOOD\b|KAPUZE`). Taranan kağıtta `kapsonGrubu` HOOD geçen grupsuz satırları
    hood yapar (öğrenilen hafızada HOOD WIDTH/LENGTH grubu "" olduğu için sözlükten değil burada). Elle "—" yapılan satır `grpEl`:
    `autoGroup` onu gruba geri çekmez (pocket vb. için de geçerli; önceden tek satır gruptan çıkarılamıyordu).
  - **Onayla**: ölçü kutusuna yazınca (`mTyped`) satırın adı şüpheli (`chk`) değilse Onayla düğmesi hemen kalkar. Onayla zaten
    yazılan değeri bırakır (okunan değere dönmez); kullanıcı sordu: "7'yi silip 21 yazıp onaylarsam hangisini doğru sayar" → 21.
  - **El yazısı defterine sayı örnekleri**: taranan her satırda `mOku` (okunan değer) ve `mImg` (`sayiCrop`: M sütunu hücresi,
    sağa el yazısı payı, ~2–7 KB JPEG). Kayıtta elle yazılıp okunandan farklı olan değer → örnek `{tur:"sayi",img,m,oku,satir,en,tr,
    musteri,model}`; aynı satır yeniden değişirse aynı `satir` kimliğiyle yeniden gider (sonuncusu geçerli). `eleman-hafiza`
    `olcu-tablosu/el_yazisi/YYYY-MM/`. 19 Kasım öğlen defterde toplam 2 örnek vardı (ikisi de o sabah, Lykka INKGE, basılı satır).
  - Denemeler (Ölçü sohbeti, `scratchpad/e2e`: Eleman klasörü http'de + Playwright): gerçek kabukta sekme 3.3.2'de kaydettikten sonra
    `ik is` + kapatma uyarısı (hata yeniden üretildi), 3.3.3'te `ik ok`, değişince normal, kapatma sorunsuz. 3.3.2 ile 3.3.3 aynı
    kağıtları birebir aynı okuyor (Fjonna, Jeldra, 2 fotoğraf, ters Fjonna, yapay kapşonlu kağıt); tek fark HOOD satırlarının grubu.
    Onayla, defter örnekleri (düzeltilmeyen gitmez, ikinci kayıtta tekrar gitmez), hood boşaltma; Asorti sekmesi açılıyor; ESLint
    `no-undef` yalnız eski iki tanıdık (`showDirectoryPicker`, `asortiPencere`).

- 2026-11-19 öğleden sonra (Ölçü sohbeti): **Eleman 3.3.4**, yaka açıklığı kuralı (kullanıcı: "yaka açıklığı varsayılan olarak içten
  içe gelsin; ölçü tablosunda dikişten dikişe yazıyorsa varsayılan yapma, bir şey yazmıyorsa varsayılanı kullan").
  - `lookup(raw, trKagit)` → `yakaKurali`: sonuç düz `NECK WIDTH` ya da şablondaki iki hali (`(INSIDE)`, `(SEAM TO SEAM)`) ise
    kağıttaki satır yazısına (İngilizce + varsa Türkçe) bakılır: SEAM / SIEM / DİKİŞ / NAHT / SØM TIL SØM geçiyor ve INSIDE / İÇTEN /
    INNEN geçmiyorsa `NECK WIDTH (SEAM TO SEAM)`, yoksa `NECK WIDTH (INSIDE)`; ad ve Türkçe sözlükten (şablon yazımı).
    Öğrenilen hafıza "dikişten dikişe" dese bile kağıtta yazmıyorsa içten içe. "NECK WIDTH SEAM TO SEAM" (parantezsiz, sözlükte),
    "EDGE TO EDGE", "NECK WIDTH 1" gibi başka bir şey yazanlara dokunulmaz. NECK DROP'a dokunulmadı.
  - Elle yazılan düz NECK WIDTH (Türkçesi elle yazılmamışsa) da içten içe; satırdaki seçimden "—" seçilirse düz kalır.
  - Denemeler: 15 tek tek eşleştirme; yapay iki kağıt (düz → içten içe, seam to seam → aynen); Fjonna, Jeldra, wa1 (seam to seam)
    3.3.3 ile birebir aynı, wa0 (düz neck width) artık içten içe; başka fark yok. Yedi müşteri şablonunun hepsinde iki satır var:
    NECK WIDTH (INSIDE) ve NECK WIDTH (SEAM TO SEAM).

- 2026-11-19 öğleden sonra (Ölçü sohbeti): **Eleman 3.3.5**, Almanca ve yanlış yazılmış İngilizce. Kullanıcı: "müşterilerin çoğu
  Alman; bazen İngilizceyi yanlış yazıyorlar, bazen ölçü adlarını Almanca yazıyorlar (nadir). Her şeyi İngilizce düşünme."
  **Bundan sonra her yeni kural (anahtar kelime, eşleştirme) Almancayı da düşünmeli.**
  - `DE_PARCA` (Almanca parça → İngilizce: WEITE/BREITE→WIDTH, LÄNGE→LENGTH, HÖHE→HEIGHT, BRUST, TAILLE, HÜFTE, SAUM→BOTTOM, ÄRMEL,
    ARMLOCH, AUSSCHNITT→NECK, KAPUZE, TASCHE, BUND→WAISTBAND, VORNE/HINTEN, HM→CB, VM→CF, NAHT→SEAM …). `deBol`: bileşik kelimeyi
    parçalara böler (bağlayıcı S/N/EN/ES; AM, ZU gibi kısalar yalnız tek başına); `deBol(s,true)`: bileşikte bir parçanın bir harfi
    yanlış okunmuş olabilir (KAPUZENHTHE = KAPUZE+N+HÖHE). `almancaCevir`: kelime kelime çeviri; NECK DEPTH→NECK DROP,
    SHOULDER WIDTH→SHOULDER TO SHOULDER, TOTAL/FRONT LENGTH→FRONT LENGTH FROM HPS.
  - `lookup0`: öğrenilen → SYN → sözlük → **katlanmış eşleşme** (`katliBul`: Ä=A, Ö=O, Ü=U, ß=SS; kağıtta BANDLÄNGE, öğrenilen
    BANDLANGE) → **Almanca**: çeviri bilinen ölçüyse o (status `chk`, `orig` Almanca ad; benzerlikle eşleşme yalnız skor ≥ 0,9) →
    benzerlik → yeni (Almanca ad kalır, `ipucu` = İngilizcesi; Türkçe önerisi `glossHint(r.ipucu||r.en)`).
  - `fixTokens`: yer değiştirme de düzeltilir (WIDHT, LENTGH, HEGIHT, POISTION). Sözlükte hiç olmayan kelime: bir harf farkı ya da
    yer değiştirme; eski tablolarda da yanlış yazılmış kelime (WIDHT 7 kez): yalnız yer değiştirme ve doğrusu ≥ 50 ve ≥ 20 kat
    yaygınsa (CENTRE/CENTER kalır). Almanca kelimeye dokunulmaz (HOHE → HOLE olmasın).
  - Yön bulma: `yonKanon` (büyük harf, şapkasız: width → WIDTH, LÄNGE → LANGE, Türkçe harfler de) + Almanca kelimeler.
    Başlık: Messpunkt / Bezeichnung / Maße satırı beden etiketi; Artikel, Qualität/Material, Farbe, Lieferant, Größe etiketleri
    (yalnız İngilizcesi yoksa). Gruplar: TASCHE, KRAGEN, ABNÄHER, GÜRTEL, KAPUZE.
  - Denemeler (`scratchpad/e2e/t_almanca*.py`): 65 tek tek ad; sözlüğün 6168 yazılışı (her ad, küçük harfli, " I" ekli, harf
    yer değiştirmiş, harf eksik) 3.3.4 ile: sözlükteki hiçbir ad ve küçük harfli yazılış değişmedi, bulunan hiçbir şey kaybolmadı,
    farklar yalnız yanlış yazılışlarda (çoğu doğru ada bağlandı). 20 gerçek sayfa (Fjonna, Jeldra, 8 WhatsApp fotoğrafı, 2 PDF,
    çevrilmiş halleri) 3.3.4 ile birebir aynı, yönler aynı (doğru yönde puan biraz arttı, yanlış yönde 0–2). Yapay Almanca kağıt:
    3.3.4'te ters/yan konunca hiç okunmuyordu, şimdi 0/90/180'de aynı 16 satır, model, kumaş, beden 38.

- 2026-11-19 öğleden sonra (Ölçü sohbeti): **Eleman 3.3.6**, "Gönderiliyor…" takılması (kullanıcı: "benden ne bekliyor, bir
  butona mı basmamı istiyor? kendi otomatik yapsın"). Gönderme zaten kendiliğindendi ama takılıyordu: `learn()` örnek gönderimini
  (`syncSamples`) ve hafıza eşitlemesini (`syncNow`) aynı anda başlatıyordu; iki commit GitHub'da çakışınca (409) `syncSamples`
  duruyor, kalan örnekler 5 dakikalık eşitlemeye ya da pencere değişene kadar bekliyordu (eleman-hafiza'da görüldü: 13:56'daki
  kaydın örnekleri 13:59'da gitti). Sahte GitHub'la 3.3.5'te aynısı üretildi (1 örnek gitti, 10'u kaldı).
  - `syncSamples` artık `syncNow` ile aynı kilitte (`ota-esitle`): sekmeler ve iki iş sırayla yazar, çakışmaz.
  - **Defter dosyası biçimi değişti:** bir gönderimdeki örnekler tek dosyada `{ornekler:[...]}` (yol
    `el_yazisi/YYYY-MM/<t>_<id>_<adet>.json`, ~700 KB'a kadar). 3.3.6'dan önceki dosyalar tek örnek (doğrudan nesne). Defteri
    okuyacak araç ikisini de okumalı.
  - 409 / 5xx / internet: 4 kez artan beklemeyle yeniden dener, olmazsa 30 sn sonra yine. Sıra (IndexedDB `hw_kuyruk`) ekleme ve
    çıkarmada kilitli (`ota-hw-sira`): gönderim sürerken gelen yeni kaydın örnekleri silinmez (önceden silinebiliyordu).
  - `learn()`: önce öğrenilenler (`syncNow`), sonra örnekler (`addSamples(smp,true)` + `syncNow().finally(syncSamples)`).
  - Kabuk: Ölçü sekmesi kapanınca (`kapatO`) açık bir Ölçü sekmesine `{t:"esitle"}` gider, yarım kalan gönderimi o bitirir;
    hiç Ölçü sekmesi kalmadıysa gösterge "Gönderiliyor…"da kalmaz (sırada kalan Ölçü bir sonraki açılışta gider).
  - Göstergenin ipucu: "Öğrenilenler ortak hafızaya kendiliğinden gönderiliyor, birkaç saniye sürer. Senin bir şey yapmana gerek yok".
  - Denemeler (`scratchpad/e2e/t_gonder*.py`, `t_sekme2.py`, sahte GitHub: aynı anda iki yazma 409): kayıttan ~3 sn sonra
    "Ortak hafıza", 11 örnek tek dosyada, çakışma 0; iki anlık hata (500, bağlantı) + gönderim sürerken ikinci kayıt: 20 örneğin
    hepsi gitti; kaydedip sekmeyi 250 ms'de kapatınca: iki sekmede öteki bitirdi, tek sekmede gösterge takılmadı. Sekme ışığı,
    Asorti sekmesi, ESLint aynı.

- 2026-11-20 sabah (Ölçü sohbeti): **Eleman 3.3.7**, en üst satır atlanıyordu (kullanıcı: "son 3-4 tabloda en üst satırı okumuyor,
  elle satır açıyorum"; Lykka designsheet, Inskai). Neden: ilk satırın sayısının hemen sağına tik atılmış ("61-|"); OCR "A1"
  okuyor, sayı sayılmadığı için `analyse` M sütununun başını (`topY`) ikinci sayıdan hesaplıyor, ilk satır tablonun dışında
  kalıyordu (kullanıcının ekran görüntüsündeki kağıtla birebir üretildi; 3.3.6'da 16, 3.3.7'de 17 satır).
  - `analyse`: başlık (M sütunundaki beden etiketi ya da MEASUREMENTS / MESSPUNKT / DESCRIPTION) ile ilk okunan sayı arasında
    2,5 satır yüksekliğinden büyük boşluk varsa oraya, başlık yoksa bir satır aralığı yukarısına bakılır (`ekUst`); bu ek bölgedeki
    satır yalnız adı bilinen bir ölçüyse (`lookup0` ok) alınır, harfli okunan sayısı boşaltılır (`refineNums` hücreyi yalnız
    rakamla yeniden okur). Başlık ile ilk sayı arası olağansa hiçbir şey değişmez.
  - `BASLIK` / `basliksiz`: başlık kelimesiyle başlayan satır (ilk satırla tek satır okunmuş olabilir) başlıktan sonrası bilinen
    ölçüyse atılmaz.
  - `cleanNum`: sayının sağına yapışık tik "61-1" / "61~|" → 61 (emin değil, sarı).
  - Denemeler: 27 sayfa (gerçek + yapay + Almanca, çevrilmiş halleri) 3.3.6 ile birebir aynı; sahte kelimelerle `analyse`
    (tikli ilk sayı: 3.3.6 satırı atıyor, 3.3.7 alıyor; olağan tablo aynı).

- 2026-11-20 sabah (Asorti sohbeti): **Eleman 3.4.0**, kullanıcının iki isteği: (1) "alt-üst takım / çizgili gibi panolu işler
  için de bir seçenek … 1 panodan kaç beden, kaç kol çıkıyor yazacağım alan … asorti yapılmıyor ama ek asorti tabloları kalsın …
  seçenekler uygulamanın temasına uygun olsun"; (2) "astar ve kontrast cep … gerbere gönderip oto pastala gönderme seçeneği de
  olsun ama kendim yapma seçeneği de olsun".
  - Sipariş kartı: iki onay kutusu yerine "İş türü" tek seçim (Normal · Alt-üst takım · Çizgili ürün · Panolu iş), simgeli
    kartlar (`turUI`, `turSec`; `tkTog` / `cizTog` ona yönlenir). Yeni bayrak `ord.panolu`.
  - Asortisiz işler için `info.asz` (= çizgili || panolu): "asorti yok" anlamında `info.cizgili`'ye bakan her yer (ek tablolar
    sipariş adetlerinden, ana Gerber gönderimi kapalı, fazla kesim yok…) artık `info.asz`'a bakar; çizgiliye özgü birim
    tabloları `info.cizgili`'de kaldı.
  - Panolu iş: kart `#stp` (2. adım), gruplar `pnr` [{s:[beden], b:'1,5', k:'2'}], varsayılan tek grup bütün bedenler, kolda
    "= 4 kol" ipucu. Excel / yazdırma: sarı PANO BİRİMLERİ; BEDEN PANO BİRİMİ ve KOL PANO BİRİMİ ikişer sütun birleşik, değer
    "1 PANODAN 1,5 İŞ" (kullanıcının elle yaptığı tablolardaki gibi; iş bilgisayarındaki KESİM RAPORLARI'nda 2 örnek vardı).
    Kayıtta `pnr`; aynı bedenlerle yeniden hazırlayınca gruplar kalır.
  - Ek tablolar (yalnız astar ve kontrast cep, OTOPASTAL kuruluysa): "OTOPASTAL yerleştirsin / Kendim yerleştireceğim" (tür
    başına son seçim `localStorage asorti-xoto`). OTOPASTAL seçiliyse sipariş dosyasına `# kuyruksuz` yazılmaz, köprü ana
    pastallar gibi kuyruğa ekler (köprüde değişiklik yok). Bitince boy, BİRİM ve verim tabloya yazılır, bildirim çıkar;
    sürerken Durdur var. Kayıtta `xt[].oto`.
  - Çizgili / panolu işte Excel'deki sipariş tablosunun TOPLAM sütunu (n+2) artık genişlik alıyor (eskiden dar kalıyordu).
  - Denendi (Playwright, kabuk içinden, açık ve koyu): iş türü seçimi; panolu kart, Excel (LibreOffice ile bakıldı), yazdırma,
    sayfa kaydı, yeniden hazırlama, türler arası geçiş, eski kayıt; kontrast cep OTOPASTAL (sahte köprü sonucuyla: yerleşim,
    bitti, yerleşemedi, bildirim), astar kendim. Eski ve yeni sürümle aynı normal iş: Excel bayt bayt aynı; çizgili işte yalnız
    TOPLAM sütun genişliği farklı. Çizgili ve Gerber ad denemeleri yeniden geçti.

- 2026-11-20 öğlen (Asorti sohbeti): **Eleman 3.4.1**, panolu iş düzeltmeleri (kullanıcı: "1 panodan değil de mesela 2 panodan
  1 iş olacak … sadece 1 pano üzerinden düşünme"; "bedenin ayrı olsun kolun ayrı olsun, yan yana olunca kafa karıştırıyor …
  ön arka 1 adet kol şeklinde birim vericem … biraz özgür olmalı"; "alt üst takım hariç … tek satırla başlaması lazım").
  - Panolu iş artık çizgilideki "kol birimi ayrı" gibi: iki kutu (BEDEN PANO BİRİMİ, KOL PANO BİRİMİ), her birinin kendi beden
    grupları `pnB` / `pnK` [{s:[beden], b:'serbest yazı'}], varsayılan birer grup bütün bedenler. Birim serbest yazı; yalnız sayı
    yazılırsa "1 PANODAN … İŞ" olur (yanında önizleme), kolda "N PANODAN M İŞ" ise "= 2M kol" ipucu. Kol boşsa kol tablosu
    yazılmaz (uyarı yok); bedende birim yoksa uyarı.
  - Excel / yazdırma: 3.4.0'daki yan yana tek tablo kalktı; çizgilinin `birim` tablosu kullanılıyor (`metin:true` yazıyı olduğu
    gibi yazar, `gen:3` birimi 3 sütun birleşik yazar): sarı BEDEN PANO BİRİMİ | BİRİM, altında KOL PANO BİRİMİ | BİRİM.
    Çizgili çıktısı aynı (gen 1).
  - 3.4.0 kaydı (`pnr`, b/k ve bp/kp) açılınca pnB/pnK'ye çevrilir.
  - İş türü: takım dışındaki türe geçince boş satırlar silinir (yazılı satır kalır), tek satır kalır.
  - Denendi (Playwright, açık ve koyu): iki bölüm, serbest yazı, ipuçları, uyarılar, Excel (LibreOffice ile bakıldı), yazdırma,
    sayfa kaydı, yeniden hazırlama, 3.4.0 kaydı; satır sayısı her tür geçişinde. Eski / yeni normal iş Excel'i bayt bayt aynı,
    çizgili yalnız TOPLAM sütunu (3.4.0'dan beri); çizgili denemeleri yeniden geçti.

- 2026-11-20 öğleden sonra (Asorti sohbeti): **Eleman 3.4.2**, alt-üst takımda ÜST'ün asorti tablosu üstte, ALT'ınki altta
  (kullanıcı yazdırma görüntüsünü gönderdi: "üstün asorti tablosu üstte olsun, altınki de altta olsun").
  - Yalnız görünen sıra: `mainSira()` (takımda mainBlocks'un tersi) Excel (`outBlocks`), yazdırma ve ekrandaki sonuç tablosu
    (`show0`) için. `mainBlocks()` sırası (k: 0 ALT, 1 ÜST) aynı kaldı: Gerber kumaş eni (gW / gW2), model adları ve kayıtlı
    sayfalar ona bağlı. Yazdırmada FAZLA KESİM son ana tablodan (artık ALT) sonra; etiketler "ÜST = ALT", "ÜST ve ALT aynı asorti".
  - Denendi: takım işinde ekran, yazdırma, Excel sırası ÜST → ALT; normal iş Excel'i eskisiyle bayt bayt aynı.

- 2026-11-23 sabah (Asorti sohbeti): **Eleman 3.4.3**, sonuçtaki fazla kesim yüzdesi göze çarpan küçük özet şeridinde
  (kullanıcı: aceleyle çalışırken "siparişin %…" yazısını göremiyor, geçenlerde %5'i geçen asortiyi üretime vermiş; önce %5'te
  kırmızı istedi, sonra "%5'te değil, benim yazdığım sınırı geçince uyarsın" dedi).
  - `fkOz(s)`: show0 kutusunun başında Seçenek · Pastal · Fazla kesim (+N adet) · Siparişe oranı (büyük yüzde, sınır çizgisi
    olan küçük çubuk, "✓ %Y sınırı içinde" / "! %Y sınırını aşıyor" etiketi). Sınır = Ayarlar'daki Y ("Toplam fazla kesim en
    fazla %"); aşınca kutu kırmızı (3 kez yumuşak nabız, reduced-motion'da yok). Takım / süre doldu notları şeridin sağında.
  - Hesap Y'yi zaten aşmaz; aşım elle asorti değişikliğinde ya da hesaptan sonra Y düşürülünce olur. Y değişince `fkTazele()`
    şeridi, kontrol kutusunu ve uyarıyı hemen yeniler.
  - `actBtn()`: aşımda Yazdır / Excel düğmelerinin üstünde kırmızı bildirim (`#fkuy`, `bildir` görünümü). chk satırı
    "%X — %Y sınırını aşıyor" (eski "’ünü" eki her sayıya uymuyordu). Aşım 1 haneye yuvarlanınca sınıra eşit görünürse 2 hane.
  - Ek asorti tabloları, Excel ve yazdırma değişmedi.
  - Denendi (Playwright, açık ve koyu, geniş ve dar): sınır içinde, Y düşürülünce aşım, elle değişiklikle aşım, Y geri alınınca
    yeşile dönme, takım + süre doldu notları, ek tablo hesabı, yuvarlama.

- 2026-11-23 öğle (Asorti sohbeti): **Eleman 3.4.4**, özet şeridinde Pastal kutusu yerine "Sıradaki çözüm" düğmesi
  (kullanıcı: "pastal sayısını göstermesi gereksiz olmuş, onun yerine sıradaki çözüm butonu oraya gelebilir").
  - `fkOz`: Seçenek · [Sıradaki çözüm ›] · Fazla kesim · Siparişe oranı. `fkSira()` (hesap sürerken ya da tek çözümde bir şey
    yapmaz; tek çözümde düğme kapalı, "Bu ayarlarla başka çözüm bulunmadı"). Alttaki aynı düğme kaldırıldı; altta Baştan hesapla
    ve Katları yeniden hesapla kaldı. Düğme şeritte sabit yerde: art arda basınca oran yanında değişir.
  - Denendi (Playwright, açık ve koyu): iki tık 1/15 → 3/15, şerit güncel; tek çözümde kapalı; konsol hatası yok.
  - Not: kullanıcı tamamen Türkçe konuşulmasını istedi (3.4.3 sonrası bir yanıt yanlışlıkla İngilizce gitmişti).

- 2026-11-23 öğle (Asorti sohbeti): **Eleman 3.4.5**, sonuç tablosunun altındaki "Fazla — RENK: XS 0 · S 0 …" satırları küçük
  tabloya döndü (kullanıcı: temaya uygun, az yer kaplasın, abartılı olmasın ama bedenlerdeki fazlalıklar dikkat çeksin).
  - `fzTab(R,T,id)`: başlık satırı "Fazla kesim | bedenler", her renk bir satır; 0 soluk, artı mavi etiket (`.fzp`), Max + (T)
    sınırını aşan ya da eksik (−) kırmızı etiket (`.fzr`, title açıklamalı). Kart `.fzk` (inbg, ince kenar, 14px köşe,
    `width:fit-content`), beden sütunları eşit (46px), sayılar tabular.
  - `fzOz(s)` ana sonuç için (renk sırası mainSira: takımda ÜST üstte); ek asorti tablolarında da aynı tablo (T = tablonun
    Max +'sı; tek asortide bitir / ana asortinin katı modunda sınırsız). "Max +" (T) ve Y değişince `fkTazele()` tabloyu da yeniler.
  - chk satırı "+T’i aşıyor" yerine "bir bedende fazla kesim +T sınırını aşıyor" (ek her sayıya uymuyordu).
  - Denendi (Playwright, açık ve koyu): normal, T düşürülünce kırmızı, elle azaltınca eksik (−), takım (ÜST üstte), hızar ek
    tablosu; konsol hatası yok.

- 2026-11-23 öğle (Asorti sohbeti): **Eleman 3.4.6**, Gerber bölümündeki "Kumaş: ☑ K  H → ek asorti tablosundan  ☐ S" satırı
  sade etiketlere döndü (kullanıcı: "burayı da düzelt, abartılı olmasın, diğer istediklerim geçerli").
  - `gFabUI`: `.fbr` satırı, "Kumaş" etiketi; her kumaş tipi bir `.fb` hap: onay kutusu + harf + adı (`fbAd`, FABN'den: K ana kumaş,
    H hızar, S işaret kalıbı…; adı bilinmeyen harf yalnız harf). Seçili hap mavi tonlu (`:has(input:checked)`), ek asorti
    tablosundan gidenler (FABX) kesik çizgili, tıklanmaz: "H hızar → ek asorti tablosundan". Seçim mantığı, en kutusu aynı.
  - Denendi (Playwright, açık ve koyu): K kaldır/işaretle (info.gFab), S işaretleyince en kutusu, bilinmeyen harf.

- 2026-11-23 öğle (Asorti sohbeti): **Eleman 3.4.7**, kumaş satırı yalnız bilgi (kullanıcı: "işaret kalıbı için en yazmana gerek
  yok, onu ben kendim yapacağım; sadece model dosyasında hangi parçaların olduğunu oradan öğrenmek istiyorum").
  - `gFabUI`: "Modelde" + etiketler: K ana kumaş (mavi, "bu siparişle Gerber'e gider"), FABX harfleri kesik çizgili
    "→ ek asorti tablosundan", ötekiler (S işaret kalıbı, bilinmeyen harf) düz, "Gerber'e gönderilmez". Onay kutusu, en kutusu yok.
  - `gBuild`: ana kumaş her zaman gider; modeldeki öteki harfler için sipariş yazılmaz (eski kayıttaki `gFab` seçimi, ör. K kapalı
    ya da S açık, artık etkisiz; `gFab` kayıtta duruyor, okunmuyor). `gXfor` kalktı.
  - Denendi (Playwright, açık ve koyu): satır, kutu yok; eski seçim {K:false,S:true} ile gBuild yalnız K siparişleri, uyarı yok.

- 2026-11-23 öğleden sonra (Asorti sohbeti): **Eleman 3.5.0**, "En verimli asortiyi bul" yenilendi (kullanıcı: bazen 15 dk bekleyip
  6-7 metrelik pastal çıkıyor; metre sınırı olsun ama katı olmasın, toleransı ben belirlemeyeyim; asorti sayısı vermeden çalışsın,
  bazen verebilirim). Kullanıcının cevapları: önemli olan masa değil bir pastalın en fazla boyu; 3 m'nin toleransı yüksek, 5 m'nin
  düşük olsun; 5 m az yapılıyor ama yapılıyor; 6,5 ve 7 m asla. Bekleme ~10 dk (takımda iki katı). Düğme Ayarlar'da, Hesapla'nın yanında.
  - Ayarlar: "Pastal boyu en fazla (m)" (`#L`, işle saklanır `set.L`, son kullanılan `localStorage asorti-boy`), "🔎 En verimli asortiyi
    bul" (`#araB`) ve panel (`#araP`): kumaş eni / yön (takımda iki model) ve müşteri klasörü (`aW`, `aW2`, `aY`, `aY2`, `aAr`, info'ya
    yazılır, `araEs` sonuçtaki Gerber kutularını da günceller), Başlat / Vazgeç, süre tahmini; iş sürerken gStHtml durumu, bitince Kapat.
    Gerber bölümündeki eski düğme kalktı. Hesapla eskisi gibi asorti sayısı ister.
  - Tolerans `araTol(L)`: oran %13 − (L−3)·%4, %3–%17 arası, 15–40 cm; 3 m → 3,39 · 3,5 → 3,89 · 4 → 4,36 · 5 → 5,25 m; `ARA_SERT` 6 m asla.
  - Akış: (1) ölçüm işi `_olc_` (MODEL-AS00, gereken her bedenden 1 adet, takımda iki model) → bir adedin boyu: ölçek s, beden başına
    büyüme %4 (`araR`); önbellek `gdb.models[m].olc` (anahtar: en # yön # kumaş # beden dizisi) ya da tablodaki PASTAL BOYU varsa atlanır;
    üretim pastalları ve denemeler bitince de öğrenilir (`araOgren`). (2) `araDeneme`: beden başına tahmini boy w, P = en çok
    min(6, (L+tol)/en kısa adet, Ayarlar'daki asorti sayısı); çözücüye `lw:{w,max}` (tahmini boyu L+tol'u aşan asorti hiç üretilmez),
    plus:1; `araAday`: en iyi çözüm + her adımda en az yeni asorti isteyen çözüm, en çok `ARA_BUT`=8 yeni asorti (ölçülmüş bedava);
    deneme işi `_ara_` (AS01…). (3) `gAraBitir`: R0 (ölçüm) + deneme sonuçları; toleransı aşan pastalı seçenek elenir; L'yi geçen
    pastal için verimden 1,5·(aşım/tolerans) puan düşülür (en çok 4); mesajda en uzun pastal, elenen sayısı, bir adedin boyu.
  - Kopya (deneme pastalı üretime) için kumaş harfi gBuild'dekiyle aynı (`araFab`); AS00 de MODEL-ASnn temizliğine giriyor (köprü değişmedi).
  - `show()` sonuç yokken bir şey çizmez (en verimli hesaplamadan başlayabildiği için). Sayfa yeniden açılınca süren iş panelde görünür.
  - Denendi (Playwright + sahte köprü, açık ve koyu): 2,5 m (ölçüm + 7 deneme, en uzun 2,43), önbellekle ölçümsüz, asorti sayısı 3,
    1,2 m (tolerans içi 1,27 seçildi), 6,5 yazınca 6 m, takım (2 ölçüm + 12 deneme), durdurma, Kapat / yeniden aç, Hesapla, Excel,
    kopya satırı (URT1=AS05…), önceki şerit ve fazla tablosu testleri.

- 2026-11-23 akşam (Asorti sohbeti): **Eleman 3.5.1**, "Pastal boyu en fazla (m)" yeni işte boş (kullanıcı: "varsayılan olarak 5 geldi,
  boş olmasını istiyorum"). 3.5.0'daki son kullanılan değeri hatırlama (`localStorage asorti-boy`) kalktı, anahtar açılışta silinir;
  kayıtlı iş açılınca o işin `set.L` değeri gelir. Denendi: yeni iş boş, kayıtlı iş 4,5, yeni sayfada anahtar yok.

- 2026-11-23 akşam (Asorti sohbeti): **Eleman 3.5.2**, `#L` kutusundaki "ör. 3,5" placeholder'ı kalktı (kullanıcı: "ör. 3 yazıyor, o da
  yazmasın, asorti sayısı gibi boş olsun"; dar kutuda "ör. 3" diye kesik görünüyordu).

- 2026-11-23 akşam (Asorti sohbeti): **Eleman 3.6.0**, müşteriye bölünen renk tıklamayla (kullanıcı: "RENK - MÜŞTERİ" yazmak yerine
  tıklayayım, kendisi toplasın, kesim raporunda eskisi gibi görünsün; her renk kendi içinde: mavi1 mavi2, yeşil1 yeşil2…).
  - Veri değişmedi: `ord.rows` düz kalır (RENK - MÜŞTERİ … RENK TOPLAM), Excel / kayıt / parse aynı. Form `grpla(R)` ile parse()'daki
    kuralla gruplar (TOPLAM satırından önceki, adı RENK ile başlayan satırlar), `grpSira()` satırları form sırasına getirir (dizinler
    rd() sonrasıyla aynı). `ngSatir()`: normal satır (× · + müşteri), renk başlığı `tr.gh` (ad `.gad`, TOPLAM etiketi, toplamlar `.gt`
    salt okunur, × grubu siler (onay), + müşteri ekler), müşteri satırı `tr.gc` (↳, ad; numara ise kutu boş, yer tutucu "müşteri n",
    `data-n`). `mBol` satırı gruba çevirir (adetler 1. müşteriye, 2. boş, imleç 2.'de), `mEkle`, `mSil` (tek müşteri kalırsa renk tek
    satıra döner), `gSil`. `rd()` grupları düzleştirir (boş ad → ilk boş numara), takımda kısım renk satırında, müşteriler aynı kısımda.
    `tt()` müşteri adedi yazılırken renk toplamını da günceller. Alttaki uzun açıklama kısaldı.
  - Denendi (Playwright, açık ve koyu): böl, 3. müşteri, sil → tek satır, grup sil, renk adı değişince müşteri adları, eski düz kayıt
    (araya başka renk girmiş) gruplu görünüm, takım, Tabloyu hazırla (renk toplamı ve parts), yazdırma, Excel satırları ve TOPLAM formülleri.

- 2026-11-24 (Asorti sohbeti): **Eleman 3.6.1**, bölünen renk kullanıcının gerçek kesim raporu düzeninde (kullanıcı: "bazen böyle de
  gelebiliyor ama senin yaptığın tablo buna uygun olmuyor"; elle hazırladığı raporda: RENK, RENK MÜŞTERİ (müşteri kırmızı), TOPLAM).
  - İç biçim aynı (`ord.rows`: X = ana sipariş, "X - EK" = diğer müşteri, "X TOPLAM"); Excel'e yazarken `raporDuzen(R)`: grup önü/arkası
    boş satır (24.75), üye satırı `setR` ile zengin metin (X + kırmızı EK, şablon yazı tipinden `rPr`), toplam satırı yalnız "TOPLAM"
    (kırmızı, ortalı, altı çizili `redC`). 9 satıra sığıyor ama son satır TOPLAM ise H=19 (ASORTİ ile arada boşluk kalsın).
  - Gruplama tek yerde: `grupBul(N,gevsek)` (boş satır grubu keser; "TOPLAM" tek başına ise üstündeki ortak önekli satırlar üye).
    parse(), loadForeign() (elle yapılmış rapor) ve form `grpla()` bunu kullanır; openSaved eski/yeni düzeni ayırt edip adetleri karşılaştırır.
  - Renk sayfasında A8 artık TOPLAM satırına bağlı formül değil rengin adı (gerçek dosyadaki gibi), adetler toplam satırından.
  - Form: + müşteri → 1. satır "ana sipariş" (boş ad), 2. satır müşteri adı; boş ad = ana sipariş, sonraki boşlar numara alır.
  - Denendi: form + Excel (LibreOffice çizimi), kullanıcının elle yaptığı rapor gruplu açılıyor (toplamlar doğru), kaydedilen dosya
    yanlış uyarısız açılıyor, adet değişince uyarıyor, normal sipariş çıktısı 3.6.0 ile parça parça aynı, t19/t20 eski senaryolar.

- 2026-11-24 öğlen (Asorti sohbeti): **Eleman 3.6.2**, müşteri grubu işaretleyip toplamayla (kullanıcı: 3.6.1'deki "+ müşteri" düzeni
  karışık, ana sipariş kutusuna rengi yazınca "BEIGE BEIGE" çıktı; "2 satırı yazayım, işaretleyip toplayayım").
  - Form: her satırın solunda yuvarlak işaret (`input.sc`), altta `#gTop` "Seçilenleri topla" (2+ satır; seçili satır bir gruptaysa
    grubun hepsi katılır, aradaki satırlar grubun altına geçer). Grup: üyeler `tr.rw.gm[data-grup]` (ad hücresinde mavi çizgi), altında
    `tr.gtop` (kırmızı TOPLAM, `td.gq` toplamlar, "ayır" = `gAyir`), gruplar arası `tr.gbos`. Üye silinip tek kalınca grup çözülür.
  - Veri: üyeler tam adıyla {name,v,g,grup:n}, arkalarında {name:'RENK TOPLAM',v:[],grup:n,top:1}. Renk adı `renkAdi()` = ortak kelime
    başı (yoksa ilk üye). `grpla()` açık biçimi (`top` varsa) ya da eski adlı biçimi ("X - EK") okur; `grpSira()` çizimden önce
    düzenler, eskiyi tam adlara çevirir. `uyeParca()` adı siyah baş + kırmızı müşteri kısmı diye böler, ad aynen kalır.
  - parse() grupları adlardan tahmin etmez: mkBase yazdığı düzeni `pDZ` ile verir (`dzGrup`), ortak adı olmayan grup da doğru okunur.
    loadForeign (elle yapılmış rapor) hâlâ `grupBul(…,true)`. applyState grup/top alanlarını korur. Kayıtlı dosya karşılaştırması
    paylaşılan metinleri de okur, adları "-"siz karşılaştırır (3.6.0 düzeni de yanlış uyarı vermez). mkBase: aynı renk adı iki kez
    çıkarsa uyarır. Ok tuşları yuvarlaklara gitmez.
  - Denendi (Playwright açık/koyu): işaretle-topla, araya giren satır, var olan gruba katma, aynı grup seçiliyken düğme kapalı, üye
    silme, ayır, ortak adsız grup, aynı renk uyarısı, adsız satır uyarısı, takım (kısım gruba yayılır), Excel + LibreOffice çizimi,
    yazdırma, kaydedip açma, 3.6.0 ve 3.6.1 kayıtları, kullanıcının elle yaptığı rapor, normal sipariş çıktısı 3.6.1 ile aynı.

- 2026-11-24 öğlen (Asorti sohbeti): **Eleman 3.6.3**, sipariş tablosunun altındaki müşteri toplama açıklaması (`div.m`) silindi (kullanıcı: "bu açıklamayı sil, boş kalsın").

- 2026-11-24 öğleden sonra (Asorti sohbeti): **Eleman 3.6.4**, açıklama yazıları kaldırıldı (kullanıcı dört açıklamayı gösterip
  "uygulamanın karman çorman açıklamalarla dolu olmasını istemiyorum" dedi). Asorti: Gerber'e gönder açıklaması (OTOPASTAL var/yok;
  bağlantı kapalıysa yalnız "bu bilgisayarda Gerber bağlantısı kapalı"), ek asorti tabloları `#xdesc` (xDraw'daki metin de), ek satırlar
  notu, kaydet kartındaki `.ipucu`, çizgili ve panolu kart paragrafları, alt-üst takım "boş bırakırsan ART kullanılır" (iki yerde),
  çizgili/ek tablo Gerber satırlarındaki açıklamalar, en verimli sonucundaki "Gerber'e gönder'e bas…" cümlesi, Dosya olarak kaydet
  sonrası CSV Getir talimatı, ek tablo "oluşturuldu" sonrası talimat, elle yapılmış Excel açılınca "kontrol edip…" kısmı. Uyarı/hata
  mesajları ve `title` ipuçları kaldı. Ölçü: "4 Ölçüler" başlığındaki "satırları ⋮⋮ ile sürükle…" kaldırıldı.
  - Denendi: sayfanın bütün hâlleri (boş, form, tablo, sonuç, ek tablo, en verimli paneli, çizgili, panolu, takım) ekran görüntüsüyle;
    t30/t31 (müşteri toplama), elle yapılmış rapor, kayıtlı dosya açma, normal sipariş çıktısı 3.6.1 ile aynı; Ölçü sayfası hatasız açılıyor.

- 2026-11-25 (Eleman sohbeti): **genel gözden geçirme** (kullanıcı: "derinlemesine baktığında yaşanacak sorun görebiliyor musun").
  Program dosyası değişmedi, sürüm aynı (3.6.4), iş bilgisayarına güncelleme gitmez.
  - İş bilgisayarı kayıtları (12–25 Kasım): program hatası yok; 22 güncelleme, hepsi derlendi; 19 Excel (AA), 8 Ölçü tablosu
    (19–20 Kasım, yalnız Lykka KOL). 19 Kasım akşamı program açıkken bilgisayar kapanmış ("uygulama kapandi" yok): pencere Windows
    kapanırken (`CloseReason.WindowsShutDown`) sayfalara `kapanmadan` / `yedekAl` yaptırmıyor (öneri, yapılmadı).
  - **Üretilen dosyalarda kaynağında olmayan değişiklik (düzeltildi):** (1) 3.3.3 sekme ışığı (`bitti` → `ik ok`) ve 3.3.6
    `olcuEsitle` yalnız `Eleman/uygulama.html`'deydi; kabuk yeniden üretilseydi ikisi de kaybolurdu → `kabuk_yap.py`'ye taşındı.
    (2) 3.6.4'te Ölçü başlığındaki açıklama yalnız `olcu_tablosu_araci.html`'den silinmişti, `src.html`'de duruyordu → kaynaktan da
    silindi. İkisi de şimdi kaynaktan birebir üretiliyor. Yeni: `kaynak/kontrol.py` (yukarıda "Yayın").
  - Denemeler 3.6.4 üzerinde yeniden (`/home/claude/is/tarama`): ortak hafıza yarışı 3/3, hafıza durumları 8/8, Ölçü sekmeleri 5/5,
    geçmiş tablolar / silme / geri alma / kaynak (test beklentileri eski hafızaya göre; davranış doğru), kağıt oku → kaydet → öğren,
    AA sipariş → hesap → Excel; mono derleme, PowerShell, ESLint temiz.
  - Ortak hafıza (eleman-hafiza): 76 KB; 12 kayıt, 1379 geçmiş tablo, 368 ölçü aralığı; el yazısı defteri 33 örnek (hedef ~300).
  - Ortak klasör (12–25 Kasım): 29 tablonun 21'i "Dell" adlı bilgisayarda Excel'de elle (13 SORGENFRI-KOL, yalnız M = ÖT'nin işi;
    8 LYKKA-URT-14, bütün bedenler); 7'si Eleman ile (LYKKA-KOL); 1 LETOILE (WING - ÜST, S–XXL, şablon düzeninde) elle.
    Kullanıcıya soruldu: Dell kimin, Eleman oraya kurulsun mu; ÖT bütün bedenleri de okusun mu (URT tabloları), Letoile şablonu.
  - Önerildi (yapılmadı): Windows kapanırken kaydetme; ⚙'de "önceki sürüme dön" (`yedek` klasöründen); boştaki Tesseract
    işçisini kapatma (sekme başına bellek).

- 2026-11-25 (Eleman sohbeti): **Eleman 3.7.0** (kullanıcı: "1 ve 2'yi yap"). Ayrıca: "Dell" Fatoş ablanın bilgisayarı, Eleman
  oraya kurulmayacak; URT tabloları elle yapılır (ÖT kağıttan yine yalnız numune bedenini okur).
  - **⚙ → Önceki sürüme dön** (yalnız `yedek\`te şimdikinden eski bir sürüm varsa görünür; ipucu "Eleman vX · tarih").
    Sunucu: `GET /onceki-surum`, `POST /geri-don` (Guncelleme.cs: OncekiSurum / GeriDonIstek / GeriDon). Yedek, güncelleyicinin
    her güncellemeden önce aldığı kopya (sayfalar, surum.json, `sistem\` = kaynaklar + derlenmiş exe + damga, köprü betikleri;
    3.7.0'dan beri `sistem\olcu\*.ps1` de). Dönüş: şimdiki sürümün getirip yedekte olmayan `.cs` dosyaları `.eski` olur,
    yedek `Kopyala` ile yerine konur (açık exe `.yeni` → pencere yeniden açılır), yedekte exe yoksa yeniden derlenir.
    Ayarlar, çalışma sayfaları, Gerber ayarları değişmez. `kullanici.json` → `atla_surum` = bırakılan sürüm: kendiliğinden
    yeniden önerilmez, ⚙ → Güncellemeleri denetle gösterir. Dönüşten sonra yedek = şimdiki sürüm, düğme kalkar.
    Gerber'de süren iş ya da AA / ÖT'de süren iş varken dönmez. Yazı: "vX sürümüne dönüldü" (`eleman-geri-donus` işareti;
    pencere yeniden açılınca da). 3.7.0'dan ilk dönüş 3.6.4'e olur: 3.6.4 `atla_surum`'u bilmez (3.7.0'ı yine önerir) ve
    "güncellendi" yazar.
  - **Windows kapanırken / görev yöneticisinden kapatılırken** pencere önce sayfalara `kapanmadan()` (sayfalar son halini
    kaydeder) ve `yedekAl()` (disk yedeği, eşzamanlı) yaptırır (Pencere.cs: KapanmadanKaydet; ≤ ~2 sn; Windows beklerse
    kapanış ekranında "Eleman açık sayfaları kaydediyor"). Windows kapanmaktan vazgeçerse pencere çalışmaya devam eder.
    Güncelleme sonrası yeniden açılışta da aynısı yapılır.
  - **Disk yedeği zamanlı:** yedek yazılırken `eleman-yedek-t` hem diske hem pencerenin yerel kaydına yazılır; açılışta disk
    yedeği yeniyse (pencerenin yerel kaydı diske geç iner, kapanışta kaybolabilir) her şey diskten gelir. Yerel boşsa eskisi gibi.
  - Denemeler (`/home/claude/is/tarama`): t_geri 5/5 (3.7.0 → 3.6.4 gerçek dosyalarla), t_geri2 4/4 (ileriki dönüşler, yeniden
    açılış yazısı, yedek yoksa hata), t_zaman 8/8, atla_surum 5/5 (`/home/claude/is/atla`), eski denemeler (yarış 3/3,
    hafıza 8/8, sekmeler 5/5, genel, asorti) temiz; mono derleme, PowerShell, kontrol.py temiz.

- 2026-11-25 akşam (Asorti sohbeti): **Eleman 3.8.0**, yönlü + yönsüz desenli iş (kullanıcı: 3 renk desenli kumaş, 2'si yönsüz 1'i
  yönlü; asortiler ayrı olabilir, Gerber'de adlar çakışmasın, "en verimli asortiyi bul" yön kuralını hiç unutmasın). Kullanıcının
  kendi raporlarında (Haziran 2026) aynı düzen var: tek kesim raporu, altında sarı başlıklı YÖNSÜZ ve YÖNLÜ asorti tabloları; Gerber'de
  aynı modelin URT1… ve URT-1… pastalları.
  - Form: iş türü kartı `yonlu` (TUR), tabloda "Desen" sütunu (`select.gy`, satırda `y:1`); toplanan müşteri grubunda desen ortak
    (`gsEs`, rd/grpla/grpSira/grupla `y`'yi taşır). Kartlar 5'e sığsın diye `.turlar` minmax 196px / 1080px.
  - Veri: `ord.yonlu`, satır `y`, pastal `y:1` (yönlü grup; k bütün renkler için, öbür grubun renkleri 0). mkBase: `info.yonlu`, `info.yn`;
    setTk: `info.yon={N,Y}` (renk dizinleri; ikisi de dolu olmalı). mainBlocks: `{id:'n',title:'YÖNSÜZ'}`, `{id:'y',title:'YÖNLÜ'}`,
    `pf` pastal süzgeci; ölçü anahtarları `n|…` / `y|…`. Kayıt (getState/applyState) `yonlu`, `y` korunur; tablo yeniden hazırlanınca
    renklerin grubu değiştiyse asortiler korunmaz (`yonAyni`).
  - Hesap: iki grup aynı anda (`gAraRun` ×2), fazla kesim % sınırı her grubun kendi adedine göre; `yonBirles` seçenek çiftlerini
    (az pastal, az fazla kesim) 15'e kadar birleştirir. Katları yeniden hesapla grup grup (kilit = grubun asortileri).
  - Ekran: grup başına ayrı tablo (`yonTablo`, pastallar grupta 1'den). Excel/yazdırma `outBlocks` (pf), renk sayfası rengin kendi
    grubunun pastalları. Kontroller/uyarılar grup başlığıyla.
  - Gerber: `gMods` aynı modeli iki kez verir (blok n/y), `gYon` sabit (n/y), seçici yok, iki kumaş eni (`gW`, `gW2`), `gYonHatirla`
    yönlü işte modelin yönünü değiştirmez. Adlar `gAd(m,no,Lt,ay)`: yönsüz MODEL-URT1…, yönlü MODEL-URT-1…. Kuyruk / rapor okuma
    URT-n'yi yönlüye, URTn'yi yönsüze bağlar (qApply'de `pre.length>1` düzeltmesi).
  - En verimli: grup başına ölçüm (AS00 / AS50), deneme (AS01… / AS51…), `ARA_BUT_Y=6` (iki grup ~14 dk), `araDenemeY`,
    `gAraBitirY` (her grubun en verimlisi; belirgin daha verimliyse 1 pastal fazlası seçenek, düğmeyle). Ölçüm önbelleği
    `gdb.models[m].olcs[en#serim#kumaş#bedenler]` (aynı modelin iki yönü ayrı saklanır; `olc` eski biçim de okunur).
  - Denendi (Playwright, açık/koyu; köprü taklidi serime göre boy veriyor): form, hesap, iki tablo, Gerber'e gönder (adlar, en, serim),
    Excel (LibreOffice çizimi) ve renk sayfaları, yazdırma, kaydedip açma, sayfa geri yükleme, müşteri grubu + desen, katları yeniden
    hesapla, en verimli (ölçüm + deneme + üretime kopya), rapor/kuyruk okuma, tahmini kumaş; normal ve takım işleri eskisi gibi
    (normal sipariş Excel'i 3.6.1 ile parça parça aynı), müşteri toplama denemeleri temiz.

- 2026-11-25 akşam (Asorti sohbeti): **Eleman 3.8.1**, ek asorti tablosu "Kontrast cep" → "Kontrast" (kullanıcı: kontrast yaka da
  oluyor). Düğme "+ Kontrast", başlık "(Hızar, Tela, Kontrast…)", yeni tablonun adı KONTRAST (`XK.cep.base`). İç tür adı `cep` aynı
  kaldı (kayıtlı işler bozulmasın), Gerber adı yine MODEL-URT-C.

- 2026-11-26 (Ölçü sohbeti): **Eleman 3.8.2**, kullanıcının iki isteği (Deerberg DORIKA).
  - **Kumaş kısalıyordu:** "76% BAUMWOLLE (BIO), 22% POLYESTER, 2% ELASTANE" yazınca "22% POLYESTER, 2% ELASTANE" kalıyordu.
    `normQual`'daki kumaş adı deseni parantezi kabul etmediği için "(BIO)" olan parça hiç eşleşmiyor, atılıyordu (3.8.1'de aynısı
    üretildi). Şimdi kumaş adında `( ) / . & ' ®` olabilir, parantez boşlukları düzelir ("( BIO )" → "(BIO)"); **% sayısı kadar parça
    çıkmazsa yazılan olduğu gibi kalır** (hiçbir parça atılmaz). "60% Baumwolle/Cotton", "52% Polyamid (recycled)" da artık tam.
  - **Excel'de yalnız numune bedeninin başlığı** (kullanıcı: "sadece ölçüsünü yazdığım beden yazsın, öteki seriler yazmasın"):
    `buildXlsx` beden başlık satırında yalnız `mCol`'a (numune, ör. M) yazar; dizideki öteki bedenlerin hücreleri şablon biçimiyle
    (çizgi, gri) boş kalır, sütunlar yerinde. Ortak klasördeki elle yapılmış Deerberg-TUNILLIA ile aynı düzen (H13'te yalnız "M").
    "Beden dizisi" yine M'nin hangi sütunda olacağını belirler.
  - Denemeler (`/home/claude/is_olcu`): 11 kumaş yazımı 3.8.1 / 3.8.2; Deerberg şablonuyla Excel (başlık, çizgi/dolgu, grup,
    yazdırma alanı) ve önizleme; `kaynak/kontrol.py` "Denetim tamam".

- 2026-11-26 öğleden sonra (Ölçü sohbeti): **Eleman 3.8.3**, kumaş elle yazılınca yine kısalıyordu (kullanıcı: "güncelleyip kumaşı
  tekrar yazdım ama başka yere tıkladığım anda kısalıyor"). Neden: DORIKA kaydında `learn()` alandaki (3.8.1'in kısalttığı) yazıyı
  kağıttan okunan yazıya düzeltme diye öğrenmişti; ortak hafızada `qual`: `76%BAUMWOLLEBIO22%POLYESTER2%ELASTANE` →
  "22% POLYESTER, 2% ELASTANE". Elle yazılan aynı anahtara düştüğü için `normQual` öğrenileni koyuyordu (3.8.2'de üretildi).
  - `normQual(q, elle)`: kullanıcının yazdığına (`#fQual` change) öğrenilen uygulanmaz, yalnız biçim; kağıttan okunana öğrenilen,
    **ama öğrenilen yazıda % sayısı eksikse kullanılmaz** (yanlış öğrenilmiş kısaltma her bilgisayarda hemen etkisiz).
  - `learn()`: kumaş düzeltmesi yalnız alan programın kendi biçimlediğinden farklıysa ya da öğrenilen alandan farklıysa yazılır
    (DORIKA yeniden kaydedilince yanlış kayıt doğrusuyla değişir, delta herkese gider). Ortak hafızaya elle dokunulmadı.
  - Deneme: 3.8.2 elle yazılanı kısaltıyor (aynı hata), 3.8.3 bırakıyor; kağıttan okunan da tam; doğru öğrenilenler (BAUMWOLIE →
    BAUMWOLLE) yine uygulanıyor; kaydedince yanlış öğrenilen düzeliyor, düzeltilmeyen kumaş öğrenilmiyor. `kontrol.py` tamam.

- 2026-11-27 (Asorti sohbeti): **Eleman 3.8.4**, ek asorti tablolarına "Katları yeniden hesapla" (kullanıcı: bütün ek tablolara ana
  asortideki gibi). Sonuç tablosunda asorti kutuları düzenlenebilir (`input.xa`, `xEd`: fazla kesim yeniden, o tablonun Gerber boyu
  silinir), düğme `xKatHesap`: ana çözücü `solve` fix kipinde (kilit = tablodaki boş olmayan asortiler, `gAraRun`). Kendi asortisinde
  tablonun Max + ve fazla kesim %'si; tek asortide ve ana asortinin katında sınırsız (T = toplam ihtiyaç, en az fazla kesim); en az kat ve
  "tüm renkler" Ayarlar'dan. Bulunamazsa tablo olduğu gibi kalır, uyarı yazar. Denendi: hızar (renk), tela (toplam), tek asorti, ana
  asortinin katı, olmayacak sınır, Excel'e düzenlenmiş hali; ana asorti, yönlü + yönsüz, takım denemeleri temiz.

- 2026-11-27 (Ölçü sohbeti): **Eleman 3.8.5**, ölçü sırası (kullanıcı, Deerberg PITTARA: "yeni kelimeler yazdım ama daha
  kaydetmediğim için öğrenmedi… boy istediğim yerde değil, kollarla ilgili ölçüler istediğim yerde değil"). Tabloyu kağıttaki
  İngilizceyle elle yazmış (FULL LENGTH FROM HPS = BOY, 1/2 CHEST WIDTH = GÖGÜS, ARMHOLE ACROSS = KOLEVİ, LOWER SLEEVE WIDTH 1/2 =
  KOLUCU…); şablonda İngilizcesi olmayanlar sıralayınca en alta düşüyordu (3.8.4'te ekrandaki sırası birebir çıktı).
  - **Türkçe adla yer** (`trKat`, `trSlot`, şablonda `TPL[].trk`): yazılan Türkçe şablondaki Türkçeyle eşitse (Ğ/G, İ/I… ve boşluk
    fark etmez: KOLBOYU = KOL BOYU) o yer; değilse yazılan kelimelerin hepsi şablondaki adda geçiyorsa en az fazla kelimeli tek ad
    (BOY → OMUZDAN ÖN BOY). İki farklı ada eşit uyarsa karar yok (YAKA YÜKSEKLİĞİ: YAKA UCU / ARKA YAKA; geçmişte yeri hep değişik).
    Fazlası olan ad (ETEK KIVIRMA ⊃ ETEK) eşleşmez: geçmişte çoğu en altta. Kaydetmeyi beklemez, sıralarken o anki Türkçeye bakar.
  - İngilizce: `slotOf` baştaki/sondaki "1/2", "HALF", "(1/2)" olmadan da bakar; `EXTRA_SYN`'e FULL LENGTH (FROM/FR HPS), ARMHOLE
    ACROSS, LOWER SLEEVE (WIDTH) (yalnız sıra için; `SYN` / adlandırma değişmedi).
  - Sıra anahtarı `siraAnahtar(r)`: 1) elle yer (`r.elle`, `r.elleYer`) 2) İngilizce yer / şablon grubu (`dogalYer`) 3) öğrenilen
    konum (`r.after`, yoksa sözlükteki: elle yazılan satıra da) 4) Türkçe yer 5) en alt. **"__END__" zayıf**: eski `learn()` "altında
    tam şablon satırı yok" diye yazıyordu (pantolon tablolarında hep), Türkçe yer varsa o kazanır. Sıralama kararlı: eşit yerdekiler
    şimdiki sıralarıyla (önce `paperIdx`).
  - **Hata düzeltildi:** `dict.json`'daki "__END__"/"__START__" `normEn`'den geçip "END"/"START" oluyordu (alt çizgi boşluğa); hiç
    tanınmıyordu. Şimdi `konumNorm` olduğu gibi bırakır.
  - **Elle yer:** sürükle-bırak, ↑ ↓ ve satırın ＋'sı (araya ekleme) `elleYerle(r)`: satır üstündeki satırın sıra anahtarını alır
    (en üste taşınınca en üst); "Şablona göre sırala" ve kayıttaki sıralama onu yerinde bırakır, kayıtta "şablon sırasında değil"
    sorusu da çıkmaz. Tutamağı (⋮⋮) renkli, açıklamalı. "Kağıttaki sıra" elle yerleri siler. Taslakta saklanır.
  - `learn()` konumu `konumOgren`: şablon satırı ve İngilizcesinden yeri olan "" (adından bulunur); Türkçesinden ya da öğrenilenden
    bulunan yerde duruyorsa "" / o konum; elle taşındıysa ya da başka yerdeyse ("Bu sırayla kaydet") tablodaki yeri: üstündeki yeri
    olan ilk satırın şablon ölçüsü; altında yeri olan yoksa "__END__", ama Türkçesinden yeri olan ya da elle bir ölçünün hemen altına
    konan için o ölçünün altı (güçlü). Komşuluk artık tam şablon adına değil sıra anahtarına göre (müşterinin kendi İngilizcesiyle
    yazılmış tablolarda da doğru öğrenir).
  - Denemeler (`/home/claude/is_olcu`): PITTARA arayüzden elle yazılıp sıralandı (3.8.4 ekran görüntüsündeki sırayı verdi, 3.8.5:
    BOY en üstte, KOLEVİ · PAZU · KOLUCU · KOLBOYU birlikte, ETEK/KOLUCU KIVIRMA ve YIRTMAÇ en altta); sürükleme, ↑↓, ＋, en üste
    taşıma, kağıttaki sıra, "Bu sırayla kaydet" öğrenmesi ve sonraki tabloda uygulanması. Ortak klasördeki 1375 tablo (yalnız
    okundu): karışık sıradan şablona göre sıralayınca onun kaydettiği sıraya göre taşınması gereken satır elle yazılmışta %12,2 →
    %9,9, taranmışta %10,7 → %9,9; tam doğru tablo 346 → 380 / 377 → 384. 8 fotoğraf + 2 PDF taraması: okuma aynı, 2 kağıtta sıra
    değişti (PAZU kol ölçülerinin yanına, pantolonda BOY üste). `kontrol.py` tamam.

- 2026-11-27 öğlen (Ölçü sohbeti): **Eleman 3.8.6**, kullanıcının kuralı: "ön boy ve arka boy her zaman altlı üstlü olmalı, ön boy
  yukarıda, arka boy onun bir satır altında" (Deerberg LIVVKA etek: BACK LENGHT = ARKA BOY cep grubunun altına düşüyordu; sözlükte
  "__END__", Türkçesi şablonda yok). Geçmiş tablolarda da hep böyle (ARKA BOY'un üstünde 131 kez ÖN BOY, 30 kez OMUZDAN ÖN BOY…).
  - `boyTuru(tr)`: Türkçede yalnız OMUZDAN/OMUZ/NOKTASINDAN/ORTADAN/ORTA/MERKEZDEN/ÖN/ARKA/BOY(U) varsa ve BOY geçiyorsa "on" / "arka"
    (ARKA PENS BOYU, ARKA ROBA BOYU, ARKA AĞ sayılmaz). `arkaBoyMu`: Türkçesiyle; Türkçesi yoksa İngilizcesiyle (`ARKA_BOY_EN`:
    BACK/BECK LENG…, CENTRE/CENTER BACK LENG/HEIGHT, CB LENG; BACK DART/RISE/YOKE değil). `onBoyMu`: Türkçesi ön boy ya da
    İngilizcesinin / Türkçesinin şablondaki yeri FROM LENGTH FR HPS (`onBoyYeri`).
  - `siraAnahtarlari(rows)` (sıralama, `elleYerle`, `learn` hepsi bunu kullanır): yeri bilinmeyen ön boy (ör. OMUZ NOKTASINDAN ÖN
    BOY) şablonun ön boy yerine; arka boy en sondaki ön boyun anahtarı + 0,001. `orderRows0` sonra arka boyu ön boyun tam altına
    koyar (araya hiçbir satır girmez). Elle taşınan (`r.elle`) arka boy yerinde kalır; ön boy yoksa arka boy kendi yerinde.
  - Denemeler: LIVVKA (elle yazılmış ve taranmış, kağıt karışık sırada da) ÖN BOY · ARKA BOY · BEL…; elbise, pantolon, ön boysuz,
    yalnız İngilizce, arka boyun altına sürükleme, arka boyu elle taşıma. 1375 tablo: taşınması gereken %9,9 → %9,2, tam doğru
    380 → 411 (elle yazılmış) / 384 → 415 (taranmış); 3.8.5'ten kötüleşen tablo yok. 10 tarama: okuma ve sıra 3.8.5 ile aynı.

- 2026-11-27 öğleden sonra (Ölçü sohbeti): **Eleman 3.8.7**, ÖT'ye "Kayıtlı Excel'i aç" (kullanıcı: "ÖT'ye AA gibi Excel'den aç
  seçeneği gelsin"). 2. adımda "Kağıtsız, boş tabloyla başla"nın yanında yeşil düğme (`#excelBtn`, AA'daki `#ldb` gibi
  `showOpenFilePicker` id "olcu-tablolari", yoksa / hata verirse `#excelFile`); kağıt alanına bırakılan .xlsx/.xlsm da açılır
  (`handleFile` → `excelAc`). AA gibi gizli durum saklanmıyor: sayfanın kendisi okunur (Excel'de elle yapılan değişiklikler de gelir).
  - `excelOku(buf)`: D'de MEASUREMENTS başlığı; ARTICLE/SUPPLIER/QUALITY/DATE (tarih Excel sayısı ya da "27,11.2026" yazısı);
    satırlar D/E, grup B:C birleşiminden, F…AD ölçüler (sayı 4 basamağa yuvarlanır); hücre dolgusundan gri (numune) sütun.
  - `musteriBul`: dosya adının başı (şablon öneki: SORGENFRI-, Deerberg-, LYKKA-…), yoksa SUPPLIER; seçili müşteriden başkaysa o
    seçilir; bulunamazsa seçili müşteri, o da yoksa "önce müşteriyi seç".
  - `excelDizi`: yazılı beden başlıkları aynı yerde duran ilk dizi (şablondaki, son kullanılan, hazır diziler; 3.8.2'den beri yalnız
    numunenin başlığı yazıldığı için boş başlıkların adı diziden): ör. G'de 36 → 34 36 38…; uyan yoksa dosyadaki başlıklar.
  - **Seri atılmış tablo** (birden çok sütunda ölçü, ör. LYKKA-URT-14/KAHTIA, DEERBERG-URT-5/PITTARA): bütün bedenler `r.olc`'de
    (beden → ölçü), numune gri sütun (yoksa M ya da ortadaki), not "Öteki bedenlerin ölçüleri de korunur". Numune çipine basınca
    `olcGecis` o bedenin ölçülerini getirir (yazılan saklanır); `buildXlsx` öteki bedenleri yerine ve ölçüsü olan bedenin başlığını
    yazar. Beden dizisi değişince dizide olmayan dolu bedenler için uyarı (dizi geri gelince ölçüler yine orada).
  - Açılan tablo: `KAYDEDILDI=true`, `DEGISTI=false` (sekme ışığı "bitti"), dosya adı dosyanınki (otomatik addan farklıysa elle
    yazılmış sayılır), `paperIdx` Excel'deki sıra. Kaydetmek her zamanki gibi müşterinin klasörüne; "zaten var" sorusunda artık
    klasörün adı da yazıyor (başka klasörden açılan dosyanın adaşının üstüne bilmeden yazmasın).
  - Denemeler: ortak klasörden (yalnız okundu) 17 tablo açılıp yeniden kaydedildi: ÖT'nin kaydettiklerinde içerik aynı (yalnız boşluk
    temizliği, eski tablolarda boş beden başlıkları 3.8.2 kuralıyla gitti); KAHTIA 7 beden, PITTARA-URT5 8 beden (numune 38, gri)
    birebir korundu; S'ye geçip değiştirince Excel'de S, M yerinde. Düğme (seçici taklidi), sürükle-bırak, kaydedilmemiş tablo
    sorusu, bozuk / ölçü tablosu olmayan dosya, taslak, öğrenme; normal kayıt 3.8.6 ile bayt bayt aynı; sıralama ve taramalar aynı.

- 2026-11-30 (Ölçü sohbeti): **Eleman 3.8.8**, öneriler (kullanıcı: "bazı ölçülerin sadece Türkçesini yazıyorum, İngilizcesini
  öneri olarak doldur; İngilizce yazınca da Türkçesini öner; eski kaydedilen ölçü tablosu hafızasından bak").
  - **Türkçeden İngilizce** (`trdenEn`): satırın İngilizcesi boşsa (ya da programın önerisiyse, `r.enOneri`) Türkçe değişince öneri
    yazılır, satır sarı (`chk`, ✓ Onayla). Puan: eski tablolar (`veri/tr_en.json` = `TREN`: bu Türkçeye yazılan İngilizceler, 2 yılda
    yarıya inen ağırlıkla; bu müşterininki ayrıca eklenir, müşteri adı yerine `musKod` = FNV-1a 36 tabanı 5 hane) + ortak hafızada
    öğrenilenler (az ağır: `MEM.extra` 3+3n en çok 15, `MEM.tr` 6, `MEM.names` 4; aynı İngilizce için en büyüğü) + şablondaki Türkçe
    (50). Türkçe birebir yoksa yazım farkıyla en yakın anahtar (`trYakin`, ≥%85). Türkçe silinince öneri gider; ✓ ya da elle
    yazılınca öneri sayılmaz. `TREN` `kaynak/olcu/tr_en_yap.py` ile ortak klasördeki 1375 tablodan (yalnız okundu; girdiler depoya
    girmez) üretildi; `derle.py` `/*__TREN__*/` ile gömer. Geçmiş tablolarla deneme: şablon dışı Türkçelerde müşteri + yenilik
    ağırlığı küçük ama tutarlı fark yapıyor (sonraki aylardaki tablolar üstünde %53 → %55); son 9 tablonun 160 satırında öneri
    %79 birebir aynı (farkların çoğu kağıdın yazışı: 1/2 CHEST WIDTH ↔ CHEST WIDTH, ACROSS FRONT… ↔ FRONT WİDTH).
  - **İngilizceden Türkçe**: sözlükte birebir varsa eskisi gibi (artık `trFor` ile senin Türkçe tercihin); yoksa `lookup` (yazım
    düzeltme, eş anlamlı, Almanca, benzer ≥0,78) Türkçesi öneri, belirsizse Türkçe kutusu sarı (`input.oneri`, yalnız elle yazılan
    satırda; taranan satırların görünüşü aynı). Program yazdıysa (`r.trOto`: taramada sözlükten, boş tabloda şablondan, ya da öneri)
    İngilizce değişince Türkçe de yenilenir; senin yazdığın Türkçeye dokunulmaz.
  - **İmleç hatası düzeldi:** İngilizce yazıp Tab / Enter'a basınca `change` → `renderTable` geçilen kutuyu yok ediyordu, imleç
    sayfaya düşüyordu (3.8.7'de de). Değişiklikten sonra çizim bir sonraki işe kalır (`sonraCiz`), `renderTable` imleci satır kimliği
    (`tr[data-id]`) ve kutuyla geri koyar; Tab ile gelinen / boş kutuda yeni yazının hepsi seçili gelir (yazınca öneri değişir).
  - Denemeler: Deerberg / Sorgenfri / Lykka için öneriler (YAKA ENİ: HEM HEIGHT AT NECK / COLLAR WIDTH; OMUZ DÖNÜŞÜ…), klavyeyle
    yazma (Tab, Enter, silme, ✓, önerinin üstüne yazma, taranan satırı düzeltme), sarı kutular; sıralama, Excel'den açma, taramalar
    3.8.7 ile aynı; normal kayıt bayt bayt aynı. `kontrol.py` tamam.

- 2026-12-03 (Asorti sohbeti): **Eleman 3.8.9**, Gerber'de aynı isim varsa yeni adla gönderme (kullanıcı, köprü "Bu siparişler
  klasörde zaten var: …-URT1…4" deyip durunca: "urt-1 gibi yapma seçeneği de sun, sadece üstüne yazma olmasın").
  - **Ad sırası** (`gAd` 5. değişken `v`): normal işte URT1 → URT-1 → URT1-2 → URT1-3…; yönlü + yönsüz işte URT1 / URT-1 →
    URT1-2 / URT-1-2…; ek tablo URT-H → URT-H-2… (20 harf kısaltması sonek dahil). Kullanıcının depolarında hepsi zaten var:
    URT-N çoğu kez aynı modelin URTn'siyle yan yana (ikinci takım), URTn-2, URT-H-2 de kullanılmış. `gAdlar(v)` ana adlar.
  - **Durum kutusu** (`gStHtml`, `cakisBtn`): açıklama yazısı yerine iki düğme: "Üzerine yaz" (`gTekrar(1)`, işin adıyla
    `# uzerine-yaz`) ve "MODEL-URT-1… adıyla gönder" (`gTekrar(0)`, `title` bütün yeni adlar). O ad da varsa köprü yine durur,
    düğme bir sonrakini önerir. Ek tabloda (`xJobHtml`, `xTekrar`) aynısı; tablonun "var olanın üzerine yaz" kutusu değişmez.
  - **Ad işte kalır**: `info.gSeri` (sayfa kaydında `gSeri`, ek tabloda `x.seri`, `gJob.seri` / `x.job.seri`); `gBuild`, `gOku`,
    `xAd` onunla. Tablo yeniden hazırlanınca model adı aynıysa korunur (yoksa başkasının URT1'inin üzerine yazmaya dönerdi).
    Gönderilemezse (en yok, köprüye yazılamadı) eski ada döner.
  - **Okuma**: kuyruk (`qApply`) ve rapor (`rApply`) URT-1, URT1-2, URT-1-2, UR1, UR-H, URT-H-2'yi tanır (önceden UR1 ve UR-H de
    tanınmıyordu; MODEL-URT tek başına tela sanılmaz). Kuyrukta aynı pastalın birden çok adı varsa: işin son gönderilen adı, yoksa
    en yenisi.
  - Sahte köprüye "zaten var" eklendi (`/test/var`). Denendi (açık / koyu): çakışma → URT-1 → tekrar çakışma → üzerine yaz →
    URT1-2; gönderilemeyince eski ad; kayıt / yeniden hazırlama / kayıttan açma; kuyruk ve rapor; ek tablo (URT-H-2, üzerine yaz);
    yönlü + yönsüz (URT1-2 / URT-1-2); takım, en verimli (kopya), yönlü testleri eskisi gibi. `kontrol.py` tamam.

- 2026-12-03 (Asorti sohbeti): **Eleman 3.8.10**, "zaten var"dan sonra en verimli asorti pastalları yeniden yerleşiyordu
  (kullanıcı: "adıyla gönder'e bastım, en verimlileri tekrardan OTOPASTAL'a gönderdi"). Sebep yeni ad değil, eski hata: `gSend`
  köprüye bırakır bırakmaz `info.gAs` (deneme pastallarının kopya bilgisi) siliniyordu; ilk gönderim çakışmayla dursa da ikinci
  gönderimde `# kopya` yoktu, köprü de denemeleri silip hepsini OTOPASTAL'a verdi (3.8.8'in "Üzerine yazarak tekrar gönder"inde de
  böyleydi). Kullanıcının işinde: 11:15 gönderimi `# kopya` ile, 11:38 ve 11:39 kopyasız; URT-1 denemeyle aynı çıktı (278,43 cm %77,33).
  - Düzeltme: iş `as` ile saklanır (`gJob.as`); önceki gönderim `hata` ya da `iptal` ile bittiyse `gSend` kopya bilgisini geri alır.
    Çakışma köprünün ilk denetimi, denemeler o sırada silinmemiş olur; sonraki bir hatada silinmişse köprü zaten yeniden yerleştirir
    (`KopyaYap`). İş bittiyse (`bitti`) geri alınmaz.
  - Denendi (sahte köprü): en verimli → çakışma → yeni adla (kopya URT-1=AS04…) / üzerine yaz (kopya var) / bittikten sonra
    gönderim (kopya yok) / durdurup yeniden gönderim (kopya var); 3.8.9 denemeleri aynı. `kontrol.py` tamam.

- 2026-12-04 (Asorti sohbeti): **Eleman 3.9.0**, "Tek asortide bitir" ve parça seçimi (kullanıcı: kemer ve cepler ayrı kesilecek,
  adetlerden ayrı kemer-cep asortisi pastalı yapacağım ama onlar da K olduğu için öteki parçaları da alıyor; tek asorti seçeneği
  olmadığından asorti sayısına 60, fazla kesime 10 yazınca program ve bilgisayar dondu).
  - **Tek asortide bitir** (`#O1`, Ayarlar, işle saklanır `set.O1`): Hesapla `solveOne` ile (ek tablolardaki gibi; `runX`, x:1 one:1),
    yönlü + yönsüzde her grup ayrı (`yonBirles`), takımda ana renkler; asorti sayısı yetmezse "en az N olmalı". Açıkken Max +,
    fazla kesim %, istenmeyen asorti sayıları ve En verimli asortiyi bul kapalı (`birTog`, sütun soluk). Katları yeniden hesapla
    tek asortide sınırsız (T = toplam, cap 1e9). Tek asortisiz asorti sayısı en fazla `PMAX`=8 (ana tablo ve ek tablolar): 6'da ~31 sn,
    10'da 7 sn, 15'te 40 sn süre doldu, 30'da 700 MB, 60'ta bellek doldu (node, 6 beden 2 renk).
  - **Parça seçimi**: uygulamaya `/model?alan=&ad=` (Sunucu.cs `GerberModel.Oku`): model.ctl → model???.mod, parça satırı 41 bayt
    "=+" ile başlar; +9 ad (cp1254, 21), +30 giriş, +31 X aynalı, +32 Y aynalı, +33 XY, +34 yarım parça, +35 bölme, +36 eklenebilir,
    +37 kumaş tipi (4). Kullanıcının 9669 modeli, 57640 parçasıyla doğrulandı (hepsi ardışık, hepsi "=+", +33..+35 hep 0; 71 modelde
    aynı parça iki satır; 82 parça adında Türkçe harf). Model adı İ'siz karşılaştırılır (sayfa İPEK'i IPEK yazıyor).
  - Sayfa: Gerber bölümünde ve En verimli panelinde "Parçalar" hapları (`gPrcUI`, `.gprc`, `.fb.fbp`): ana kumaş harfindeki (K) adedi
    olan parçalar, model adı öneki atılmış, hepsi seçili. Tik kaldırılınca `info.gHar[MODEL]` (kayıtta `gHar`, tablo yeniden
    hazırlanınca model aynıysa korunur). Gönderirken `gPrcHazir` satırları tazeler, `gMdl`: seçim varsa CSV'ye `=:model` bölümü
    (`m:` MODEL-Pxxx = gKes(model,15) + "-P" + satırların FNV-1a'sı 3 harf, `c:` asıl model, seçilen satırlar p/i/x/[y/r/h/d/a:N]/f;
    K dışı satırlar da girer) ve siparişler `m:MODEL-Pxxx`. Pastal adları değişmez (MODEL-URT1). Deneme pastalları da bu modelle:
    `prm.md`, MODEL-Pxxx-ASnn (köprü temizliği `m:` satırlarından önek alıyor, köprü değişmedi); `gAsImza` `md`, `araKey` seçimi içerir.
    Parça okunamazsa (eski uygulama, klasörde model yok) seçim varken gönderim durur, uyarı verir; seçim yoksa her şey eskisi gibi.
  - csvimprt'in `=:model` bölümü `userroot\csvtools\csvimp.doc`'ta (kullanıcının bilgisayarında, örnek mtm_data.txt); var olan modelde
    köprünün "N" cevabı o öğeyi bırakır. Kullanıcının bilgisayarında csvimprt ile henüz denenmedi: ilk kullanımda bakılacak.
  - Denendi: C# mono ile (C# 5) derlendi, `GerberModel.Oku` kullanıcının gerçek model dosyalarıyla (Türkçe ad, çift satır, Y aynalı,
    eklenemez parça). Sayfa sahte köprüyle (açık / koyu): hapler, KEMER + CEP kaldır → MODEL-Pxxx (boy kısaldı), hepsi seçili → asıl model,
    tek asorti 60 → yalnız KEMER + CEP, parça kalmadı uyarısı, katları yeniden, az asorti sayısı, normalde 60 → uyarı, kayıt / açma /
    yeniden hazırlama, yönlü + yönsüz tek asorti, ek tablo sınırı, En verimli (ölçüm + deneme MODEL-Pxxx-ASnn, üretim kopyası), /model
    yokken. 3.8.10 denemeleri (çakışma, kopya, Excel 3.6.1 ile aynı, yönlü, takım, toplama) eskisi gibi. `kontrol.py` tamam.

- 2026-12-04 (Asorti sohbeti): **Eleman 3.9.1**, ana asortinin kumaşı seçilebilir; ⚙ sürüm bölümü.
  - Kullanıcı: bazen yalnız hızar ya da kontrast asortisi gerekiyor ama önce hep K asortisini oluşturmak zorundayım; varsayılan K olsun,
    bazen yalnız H parçalarının asortisini yapabileyim.
  - Gerber bölümündeki "Modelde" satırı (yalnız bilgi) "Kumaş" seçimi oldu (`gFabUI`, tek seçim `.fb.fbs`): modeldeki harfler, S (işaret
    kalıbı) seçilmez; "→ ek asorti tablosundan" yazısı kalktı. `info.gKum` (kayıtta `gKum`, model aynıysa yeniden hazırlamada korunur),
    `gKum()` geçersizse varsayılan (modelin K'sı ya da Ayarlar'daki kumaş tipi). `araFab()` = `gKum()`: sipariş `0:`, deneme ve ölçüm
    pastalları, kopya imzası, ölçüm önbelleği anahtarı, parça hapları seçilen kumaşla. Kumaş ve parça satırları En verimli panelinde de
    (`.gprc` data-y g/a, ayrı radio adları).
  - Adlar: K dışı harf seçilince `gKumEk()`: MODEL-URT1-H, yönlüde URT-1-H, yeni adda URT1-H-2 (K pastallarıyla karışmasın; depolarda
    URTn-K, URTn-E gibi adlar var). Kuyruk (`qApply`) yalnız bu işin harfini alır (K işinde URT1-H atlanır, H işinde URT1); rapor
    (`rApply`) yönlü bloğunda URT-1-H'yi tanır.
  - ⚙ (kabuk_yap.py): "Güncellemeleri denetle" `.alt` satırında yazı-düğmesiydi, "Önceki sürüme dön" hemen altında küçük yazı
    (kullanıcı: birine basarken ötekine basılabiliyor, abartısız düzenle). Şimdi "Sürüm" başlıklı kart (`.sur`, `.srs`): 1. satır
    "Eleman vX" + Güncellemeleri denetle düğmesi; çizgiyle ayrılmış 2. satır (`#geriSat`, yalnız yedekte eski sürüm varsa)
    "Önceki sürüm vY" + kırmızı "Geri dön" düğmesi; onay sorusu aynı.
  - Denendi (sahte köprü, açık / koyu): K → H seçimi (parçalar HIZAR), gönderim 0:H URT1-H/URT2-H, tek asorti H, kuyrukta URT1-H alınır
    URT1 atlanır, kayıt / açma / yeniden hazırlama, K'ya dönüş 0:K URT1, En verimli H ile (denemeler 0:H, üretim kopyası URT1-H=ASnn);
    ⚙ ekran görüntüsü; 3.9.0 denemeleri (parça seçimi, tek asorti, çakışma, kopya, Excel 3.6.1 ile aynı, yönlü, takım) eskisi gibi.
    `kontrol.py` tamam.

- 2026-12-04 (Asorti sohbeti): **Eleman 3.9.2**, Gerber sipariş tabloları iş başına (kullanıcı: "burası kullanılıyor mu? bafırı bir önceki
  asortide silmiştim, şimdi tekrar silik geliyor; düzen çekelim ya da başka bir şey yapalım"; seçimi: her işte ayrı).
  - Eskiden Gerber bölümünde satır içi "tablolar" (`gdb.cfg` ln, ly, a, b, g, f) bütün işlerde ortaktı. Şimdi sayfada "Gerber tabloları"
    (kapalı gelir, `gTabUI`, `#gTabK`): serim limiti yönsüz / yönlü, yazdırım, blok bafır (Yok seçeneği), çıt; seçim yalnız o işe
    (`info.gTab`, kayıtta `gTab`, model aynıysa yeniden hazırlamada korunur). Seçilmeyen alan ⚙'teki varsayılandan (`gTb(k)`):
    `gLay`, bütün sipariş satırları (ana, ölçüm, deneme, yönlü deneme, ek tablo) ve kopya imzası `gTb` ile. Kumaş tipi alanı kalktı
    (Kumaş satırı; `cfg.f` yalnız model bilgisi yokken).
  - Seçenekler uygulamanın `/gerber-tablo?alan=` ucundan (Sunucu.cs `GerberModel.Tablolar`: lay.ctl, annot.ctl, block.ctl; 64 baytlık
    kayıt, silinmemiş ve +20'de üç küçük harf, son boş kayıt atlanır; alan yoksa bütün klasörlerin birleşimi). Klasörde olmayan değer
    kırmızı "· bu klasörde yok". Liste yoksa (eski uygulama) elle yazılır. Çıt tabloları klasörde değil (P-NOTCH varsayılan): elle.
  - ⚙ (kabuk_yap.py) "Gerber sipariş tabloları" (`#gtB`, `gtGoster`): varsayılanlar aynı localStorage kaydında (`asorti-gerber-v1` cfg),
    açık sayfalar `storage` olayıyla alır. Geçiş (`cfgS`=2, sayfada da ⚙'te de): bafır boşsa BAFIR-005 (kullanıcının siparişlerinin
    neredeyse hepsi BAFIR-005, YAZ-DKSLI, TEK-FARKLIYON-NES / TEK-AYNIYON-NES; arada BAFIR-03 / 05).
  - Denendi (sahte köprü + kullanıcının gerçek tablo dosyaları mono ile): geçiş, kapalı / açık görünüm, bu işte bafır Yok → `b:` boş,
    ⚙'te yazdırım değişince açık sayfaya gelir (işin kendi seçimi kalır), olmayan tablo kırmızı, kayıt / açma / yeniden hazırlama,
    ek tablo işin seçimiyle, yeni iş varsayılanlarla; açık / koyu ekran görüntüleri; 3.9.1 denemeleri eskisi gibi. `kontrol.py` tamam.

- 2026-12-04 (Ölçü sohbeti): **Eleman 3.9.3**, sol yarıdaki tablo da okunuyor (kullanıcı: JARA kağıdının ekran görüntüsü, "0 satır
  okundu", "bunu niye okuyamadı"; Lykka designsheet: dar tablo, adlar + M, Türkçesi sağda el yazısıyla).
  - Neden: `analyse()` M sütununu yalnız sağ yarıdaki sayılarda arıyordu (`(x0+x1)/2>W*.5`); bu kağıtta M sütunu sayfanın ortasına
    (≈0,49 W) düştü → "Ölçü sütunu bulunamadı". Kağıt ters taranmıştı ama yön doğru bulunmuştu, sorun o değil.
  - Şimdi önce eskisi gibi sağ yarı (`s1`); sonra W*.2'nin sağındaki sayılar sağ kenarına göre sütunlara ayrılır (`sutunlar`), sütunun
    gücü = solunda ≥3 harfli kelime olan sayı adedi (`adli`). Sağ yarıda sütun yoksa ya da soldaki çok daha güçlüyse
    (p ≥ max(2·p1, p1+4)) o alınır: güçlü sütunların hepsi (çok bedende ortadaki seçilsin), sütunun en uzun kesintisiz parçası
    (başlıkta aynı hizaya düşen "95 %" gibi sayılar katılmasın). Sağ yarıda sütunu olan kağıtlarda bu kısım hiç değişmedi.
  - Sayılar: `cleanNum` artık `alt` da veriyor (5'le biten 3 haneli sayının kendisi; 200'ü aşan ya da 1/4/7 ile başlayan sayının sağdaki
    1-2 hanesi). `plausAlt`: sayı TYP aralığına uymuyorsa (ve /10'u x,5 değilse) ilk uyan öbür okunuş, yine sarı (`mChk`). Kemer boyu
    175 (TYP 165-190) 17,5 oluyordu; tikle yapışan "+0,5 6" → "1736" → 3,6 oluyordu, şimdi 6. Kağıt dışı denemede (1-200 arası sayılar,
    önüne 1/4/7 eklenmiş halleri, 15 ölçü) değişen her sonuç eskiden de aralık dışıydı.
  - M hücresinde rakam yok ama yazı varsa ("pls adjust": sütunun içinde ≥4 harf, biri ≥3 harfli kelime) `yazi`: `refineNums` o hücreyi
    okumuyor (rakam modunda "2" uyduruyordu), kutu boş ve sarı kalıyor.
  - Taranan resim saklanmıyor (`olcu_tarama_*.jpg` gönderilince siliniyor, 0 satırda taslak da yok); denemeler ekran görüntüsündeki
    kağıttan (3 kat büyütülmüş, düz ve ters): 26 satırın hepsi doğru (hip width boş: kağıtta "pls adjust", el yazısıyla 55), altta el
    yazısı için 1 okunamadı satırı (eskisi gibi). INSKAI ekran görüntüsü, sentetik kağıtlar (klasik, sağda çok beden, solda dar tablo ±
    sağda sayılı notlar, solda çok beden), Lykka size set comment taramaları: eskisiyle aynı (yalnız kemer boyu 175). `kontrol.py` tamam.

- 2026-12-04 akşam: **README tanıtım videosu yenilendi** (yalnız README; program ve sürüm aynı, 3.9.3). Kullanıcı: "videoyu
  revize et … yeni ses ve müzik ile olacak ama müziği çok azcık arttırabilirsin … ilk kez videosunu hazırlamışız gibi anlat".
  4:24, Emel (edge-tts) + aynı asansör müziği; müzik konuşurken anlatımın 16 dB, aralarda 11 dB altında (önceki 18/13).
  Ekranlar 3.9.3'ten, yalnız demo verisi: LUNA modeli, DEMO klasörü, uydurma müşteriler (Avelin, Fjeldmo, Merova, Ostrand) ve
  uydurma ölçü kağıdı. Sıra: ana sayfa, menü; Asorti (sipariş, iş türleri, kurallar, hesap, sıradaki çözüm, Gerber'e gönder,
  parça seçimi, Gerber tabloları, en verimli asorti, aynı adla sipariş, ek tablolar, Excel, sekmeler); Ölçü (müşteri, tarama,
  renkler, kağıt yanda, öğrenme, şablona göre sırala, önizleme, ortak hafıza); ayarlar (görünüm, gece ışığı, Gerber bağlantısı,
  sürüm). Yeni adres `https://github.com/user-attachments/assets/582f4711-…` (eskisi e848875c). Kurallar aynı: adres tek
  başına bir satırda, `<video>` etiketi yok, mp4 depoya konmaz (aktarım için açılan `gecici-video` dalı silindi).

- 2026-12-08 (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.9.4**, tireyle biten Gerber modelleri (kullanıcı: "MALIND
  modeli hem sorgen30'da hem lykka30'da var; MALINDUSA gibi benzer adlar olduğu için karışmasın diye MALIND- yapıyoruz ama Eleman
  MALIND- yazmadıkça SORGEN30'daki kalıpları görmüyor, başka müşterideki MALIND'i görüyor; MALIND- yazınca da sipariş dosyalarını
  MALIND-- yaptı").
  - Kullanıcının bilgisayarında (alanlar.json, 166 klasör): 136 model tireyle bitiyor; 45 adın tireli ve tiresiz hali farklı
    klasörlerde (MALIND-: SORGEN26-30, LYKKA-24…29; MALIND: LYKKA-30, LYKKA-21…23, SORGEN24). 5 klasörde ikisi birden var
    (FATOS: SILA / SILA-, KARISIK: SENSA-1 / SENSA-1-, PROMISSS, ETAM--ES, ETAMESKI): orada yazılanın kendisi alınır.
  - Sayfa: `gModsYaz()` (eski `gMods`, yazılan adlar); `gMods()` = `gGerAd`: seçilen klasörde yazılan ad yoksa kökü aynı olan ad
    (`gKok` = sondaki tireler atılmış; önce KÖK-, sonra KÖK) → `m:`, `c:`, `/model?ad=`, kumaş tipleri, parça hapları, `gdb` kayıtları
    klasördeki asıl adla. `gArHas` kökle karşılaştırır (★ listesi, "model yok" uyarısı); varsayılan klasör eskisi gibi eşleşen klasörlerin
    en son kullanılanı (bugün SORGEN30). Ad farklıysa listede ve notta gösterilir (`gArAdi`): "★ bu model burada (MALIND-)",
    "✔ model bu klasörde (MALIND-)".
  - Adlar kökle: `gAd` MALIND-URT1 (yeni ad MALIND-URT-1, H işi MALIND-URT2-H), `gAsAd` MALIND-AS01, `gMdl` MALIND-Pxxx (`c:` yine asıl
    model MALIND-), `gPrcKisa` (MALIND-ARKA → ARKA). Aynı klasördeki SILA ile SILA- artık aynı adları alır (SILA-URT1): çakışırsa 3.8.9'un
    "zaten var" düğmeleri. Rapor okuma (`rApply`) model adını kökle eşler; kuyruk (`qApply`) zaten önek + ayraç atıyordu.
  - Köprü (kopru.ps1): deneme temizliğinde önek kökten, desen `-+AS\d+` (MALIND-AS01 ve 3.9.4 öncesinin MALIND--AS01'i).
  - Kullanıcının 8 Aralık 12:55'te gönderdiği MALIND--URT1…4 sipariş ve pastalları SORGEN30'da duruyor (Yapılmamış); program silmez.
  - Denendi (sahte sunucu + gerçek sayfa, Chrome; `/home/claude/test_aa/t_tire.py` 17/17): MALIND → SORGEN30, m:MALIND-, MALIND-URT1/2,
    parçalar MALIND-'den kısa adla, kumaş K/H, parça seçimi MALIND-P4N2 (c:MALIND-), deneme ve yeni adlar; LYKKA-30 seçilince m:MALIND;
    rapor (model_names MALIND-) MALIND işine yazılıyor; MALIND- yazınca tek tire; ABC / ABC- aynı klasörde → yazılan; MALINDE eskisi
    gibi; 20 harf kısaltma. Köprü deseni pwsh ile (MALINDUSA-AS01, MALIND-URT1 silinmez; bütün .ps1 sözdizimi temiz). `kontrol.py` tamam.

- 2026-12-08 öğleden sonra (Eleman sohbeti): **Eleman 3.9.5**, ⚙'de "Gelişmiş ayarlar" (kullanıcı: "Gerber sipariş tabloları bölümü
  ayarları çok kalabalık yaptı; oyunlardaki gibi gelişmiş ayarlar olsun, öyle açılsın, her zaman ulaşmak isteyeceğim bölüm değil";
  sonra "gerber bağlantısı ve excel ayarı da ekstrada olsa iyi olur"; "hoş bir şekilde aşağı kayarak açılsın, sert bir açılış olmasın").
  - kabuk_yap.py: `.mAsorti`'nin başında `#gelB` satırı "Gelişmiş ayarlar ›" (blok görünümünde, `title` içindekiler); altında
    `#gelK.gelK` > `.gelIc`: Excel kayıt klasörü, Gerber bağlantısı, Gerber sipariş tabloları (`#gtB`). Ana sayfada ve Ölçü'de görünmez.
  - Açılış: `hidden` değil, grid satırı 0fr → 1fr (.5s cubic-bezier(.4,0,.2,1)) + saydamlık + içerik 10 px aşağı kayar; ok .4s döner.
    Kapalıyken `inert` (düğmelere sekmeyle de ulaşılmaz). Açılınca bölüm görünmüyorsa menü yavaşça kayar (düğme üstte kalır).
    `gelAc(ac, aninda)`; `menu(on)`: `exGoster(); gbGoster(); gtGoster(); gelAc(false, true)` (menü her açılışta kapalı, animasyonsuz).
    `prefers-reduced-motion`'da animasyon yok. Seçimler eskisi gibi (`asorti-gerber-v1` cfg, `/excel/klasor`, `/gerber/tara`).
  - 3.9.5'in notlarına 3.9.4'ünkiler de kondu (kullanıcının bilgisayarı 3.9.3'teydi; güncelleme yalnız son sürümün notlarını gösterir).
  - Denendi (sahte sunucu, gerçek kabuk, Chrome; `/home/claude/test_aa/t_gelismis.py` 11/11): ana sayfada yok; Asorti'de kapalı (0 px,
    inert), açılış 60 ms arayla 0 → 16 → 120 → 327 → 441 → 529 → 567 → 594 → 604 px, kapanış tersi; tablo seçimi kaydı; menü yeniden
    açılınca hemen kapalı; menü 1103 → 498 px; açık / koyu ekran görüntüleri. `kontrol.py` tamam.

- 2026-12-08 öğleden sonra (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.9.6**, ek satır düğmeleri (kullanıcı: "Ek satırlar
  (Biye, Hızar…) bölümüne kontrast biye, telalı biye eklensin; hızar çıkartılsın; sırasıyla biye, kontrast biye, telalı biye olarak
  gözüksün; başka satır ekle butonu da kalsın"). Kullanıcı 3.9.5'e güncellemişti.
  - `#st3`: + BİYE, + KONTRAST BİYE, + TELALI BİYE, + Başka satır (`exAdd`); başlık "Ek satırlar (Biye…)". Satırların Excel'e yazılışı ve
    Excel'den okunuşu değişmedi (genel "AD: değer"; adlara özel işlem yok).
  - Denendi (`/home/claude/test_aa/t_ek.py` 4/4): düğme sırası, başlık, dört satır sırayla (değerler CM'li), ekran görüntüsü. `kontrol.py` tamam.

- 2026-12-08 akşamüstü (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.10.0**, hızar yerleşim önizlemesi. Kullanıcı: "bütün
  müşterilere yaptığım hızar pastallarını iyice incele … tek tuşla hızar pastallarını otomatik yerleştirme fikri var ama otopastal bunu
  yapamaz … kesimcinin kolay kesmesi için biz bu şekilde yerleştiriyoruz"; sonra "eklemeye başla", yönsüz için "En verimli" ve "programın
  yönüne sadık" iki seçenek, "yakaların tam oturması lazım, görüntü olarak düzenli görünmesi lazım".
  - İnceleme (yalnız okuma): 132 müşteri klasöründe 3.127 hızar pastalı (2024'ten beri ~700, çoğu kullanıcının bilgisayarından, `ILK`).
    Kurallar (kullanıcı doğruladı): her ek-tablo asortisi pastalda bir bölüm, aralarına enine çizgi; bölümde enine sıralar, aynı beden
    bir arada, büyükten küçüğe; takımın bütün parçaları aynı yöne (yönlüde hepsi aynı yön, yönsüzde Gerber 1 takım düz 1 takım dönük
    verir, kullanıcı verim için nadiren takım takım çevirir); sırada önce büyük parçalar takım takım, sonra küçükler (ayak gibi);
    parçalar arası 1 mm (Gerber tamponu 0,5+0,5).
  - Gerber dosyaları (çözüldü): `mark???.mar` kaydında bölüm 21 = 96 baytlık yerleşim kayıtları (tip, takım, X/Y merkez, yarı en/boy
    inç, bayraklar: 0x0080 sağ-sol ayna, 0x2000 Gerber'in yönsüz dönüş önerisi, alt 3 bit uygulanan yön 0/4=180°/7=ayna/3=ikisi);
    bölüm 13/14 = parça tipleri (ad, beden: tek bayt <65 ise sayı beden, alan in² @56, çevre @64) ve sıkıştırılmış dış çizgi (ilk nokta
    mutlak, sonrakiler fark, 1/10000 inç; işlem baytı: bit7 2 bayt ek, bit4=0 önek baytı (önek &15==9 ise iki int32 özel kayıt, nokta
    sayılmaz), bit6-5 boy: 00 int8, 01 12 bit (yüksek dörtlükler önde), 10 int16, 11 20 bit (yüksek dörtlükler sonda)). Kullanıcının
    çizdiği enine çizgiler `mext???.mex` bölüm 28'de (94 baytlık kayıt, 4 nokta int32, 1/10000 inç). Yerleşmemiş ve yerleşmiş
    sürüm arasında yalnız `.mar` bölüm 1 (durum, boy, verim, sayaçlar) ve bölüm 21 değişir; `.mex` temel bölümleri aynı kalır.
  - Sunucu: `/pastal-veri?alan=&ad=` (yalnız okur, `PastalKaydi` ortak; `/pastal` da onu kullanıyor) pastal kaydını base64 + dosyadaki
    yeriyle verir. AA: `hz*` işlevleri (çözücü, yerleşim, çizim); ek tabloda OTOPASTAL'a gitmeyen işlerde "Yerleşim önizlemesi" düğmesi,
    iş "Gerber'de oluşturuldu" olunca kendiliğinden açılır; yönsüzde En verimli / Gerber'in yönü (`localStorage eleman-hz-yon`).
    Bölümler tablonun asortilerinden (`hzBolumler`, takımlar bedenle eşlenir; uymazsa bölümsüz + uyarı).
  - Kullanıcının 7 pastalıyla deneme (aynı bölümler, aynı en): MALIND 98,5/103,2 cm, KATRINA 110,6/117,4, ANDYRIE 163,4/166,3,
    JULICKA 114,4/115,2, MENNIKA eşit, LEONA 237,5/233,9, KIM-JACKET 310,2/286,9 (karışık parçalı işlerde program geride).
  - Denendi: `/home/claude/test_aa/t_hizar.py` 12/12 (gerçek MALIND-URT-H kaydı), eski denemeler 17/17, 11/11, 4/4; C# mono ile derlendi
    (yalnız ortamda olmayan PowerShell kitaplığı hataları, değişiklikten önce de aynı). `kontrol.py` tamam.
  - Sıradaki: Gerber'e yazma (önce ayrı deneme klasöründe, kullanıcının izniyle; şimdiye kadar Gerber yalnız okundu); karışık parçalı
    işler (KIM-JACKET gibi: dikdörtgenleri sütun yapma).

- 2026-12-08 akşamüstü (Eleman sohbeti): **Eleman 3.10.1**, siparişteki beden adı Gerber modelindekinden farklı (kullanıcı: "en verimli
  asortiyi bulması için iş gönderdim ve 4 metreyi seçtim ama böyle hata veriyor ve pastalları oluşturmuyor"; Batch'te iş "SİPARİŞ
  YÜKLENEMEDİ"). Sebep: modelin parçalarındaki kural tablosunda en büyük beden X3L, siparişte 3XL; Batch modelde olmayan bedenli siparişi
  açamıyor. Köprü bu durumu tanımadığı için 10 dakika bekleyip "Batch 10 dakikada pastallari hazirlamadi" dedi. 4 metrenin ilgisi yok.
  - Uygulama (Sunucu.cs `GerberModel.Bedenler`): /model cevabında `bedenler`, modelin parçalarından (piece.ctl -> piece???.pce, kayıt yeri
    model dosyasındaki gibi): +42 beden sayısı, +46 taban beden, +54 taban bedenin sırası, +56 harfli (1) / sayılı (0), +57 sayılıda adım,
    +59 kural tablosu, +98'den her beden 10 bayt (harfliyse 8 harflik ad, sayılıysa 2 baytlık sayı). Taban beden listede kendi sırasında
    değilse kayıt tanınmamış sayılır; parçaların listeleri birleşir (bazı modellerde parçaların beden listeleri farklı). Kullanıcının
    bilgisayarında 167 klasörde 1277 parça kaydı bu kurala uydu; parçaları klasörde olmayan modellerde `bedenler` gelmez.
  - Sayfa: `bzEs` önce aynı ad, sonra büyük/küçük harf farkı, sonra 3XL = X3L = XXXL, 2XL = XXL = X2L, 2XS = XXS, 036 = 36 (birden çok
    aday varsa eşleşmez). `gBzYaz(L)` sipariş dosyasındaki her `s:` satırını kendi siparişinin modeline göre yazar (parça seçimli
    MODEL-Pxxx'in asıl modeli `=:model` bölümündeki `c:` satırından): üretim (`gBuild`), ek tablolar (`xSend`), en verimli ölçüm ve
    denemeler (`araBasla`, `araDeneme`, `araDenemeY`). Bedenler gönderirken tazelenir (`gBzHazir`). Modelde olmayan beden varsa üretimde,
    ek tabloda ve en verimli başlarken sorulur ("… modelinde 4XL bedeni yok. Modelin bedenleri: … Yine de gönderilsin mi?"); denemeler
    sormaz. Uygulama bedenleri vermezse (eski uygulama, okunamayan model) her şey eskisi gibi.
  - Köprü: `EngineStatus` Y.KLENEMED (SİPARİŞ YÜKLENEMEDİ) -> 'yuklenemedi'. İşin bütün siparişleriyse hemen hata ("Batch siparisi
    acamadi (siparis yuklenemedi): … Siparisteki bedenler modelde var mi bak."); bir kısmıysa onlar sonuçta `siparis yuklenemedi` diye
    düşer, iş diğerleriyle sürer. Batch'i kapatırken bekleme de bunu bitmiş sayar.
  - Hızar yerleşim önizlemesi (3.10.0): Gerber'deki pastalda beden artık modelin adıyla (X3L) olduğu için `hzBolumler` ve `hzBno`
    bedenleri `bzN` ile karşılaştırır (3XL = X3L = XXXL, XXL = 2XL; sıralama XXS < XS < … < XXL < 3XL < 4XL, sayılar eskisi gibi).
  - Denendi: C# (mcs) kullanıcının dosyalarının kopyasıyla (X3L'li, 3XL'li ve sayılı bedenli modeller; parça dosyası yok ya da yarım:
    parçalar gelir, bedenler gelmez). Sayfa (sahte sunucu + Chrome; `/home/claude/test/t60.py`, `t60b.py`): üretim, deneme kopyalı üretim,
    en verimli normal ve yönlü (ölçüm + deneme), parça seçimi, ek tablo X3L ile gidiyor; eksik bedende soru, vazgeçince iş gitmiyor; bedenler
    yokken ve model 3XL'liyken değişiklik yok; t53, t49 eskisi gibi. Köprü pwsh 7.4 ile (`EngineStatus`, `PastalAdim` sahte Batch
    durumlarıyla 14/14; bütün .ps1 sözdizimi temiz). Önizleme eşleşmesi ve sırası `t60c.py`. 3.10.0'la birleşince hepsi yeniden
    denendi. `kontrol.py` tamam.
  - Kullanıcının 8 Aralık 15:17'de gönderdiği ölçüm siparişi (MODEL-AS00) klasörde duruyor; yeniden gönderince üzerine yazılır.

- 2026-12-08 akşam (Eleman sohbeti): **Eleman 3.10.2**, ek asorti tablolarında istenmeyen asorti sayıları (kullanıcı: "ek asorti
  tablolarına da istenmeyen asorti sayıları eklensin ama tabi daha yüksek rakamlar da olsun"). Kullanıcı 3.10.1'e güncelleyip en verimli
  asortiyi, üretimi (deneme kopyası) ve hızar tablosunu X3L'li modelle sorunsuz çalıştırmıştı.
  - Her ek tablonun kartında (kendi asortisi) "İstenmeyen asorti sayıları" 1'li … 8'li (`PMAX`), ana asortidekiyle aynı görünüm
    (`.tg` düğmeleri; sınıf `xpc`, ana asortinin `.pc`'lerinden ayrı). Tabloya özel: `x.yok`, kayıtta (`getState().xt[].yok`) saklanır,
    yeni tablo boş gelir. Tek asortide bitir'de soluk ve kapalı (kullanılmaz, işaretler durur); ana asortinin katında görünmez.
  - Çözücü (`solveX(..., yok)`): DP sonunda her pastalın parça sayısı istenmeyenlerdense o durum seçilmez (DP durumu pastal başına parça
    sayısını tuttuğu için tam sonuç). 1…P'nin hepsi işaretliyse "İşaretli istenmeyen asorti sayıları yüzünden denenecek asorti kalmadı.";
    çözüm yoksa öneriye "ya da istenmeyen asorti sayılarını azalt" eklenir.
  - Denendi (sahte sunucu + Chrome; `/home/claude/test/t61.py`, açık ve koyu): 8 düğme ve başlıklar; işaretsiz 8+7+4 → 4, 7, 8 işaretli
    6+6+5 (15 çözümün hiçbirinde işaretli sayı yok); yeniden çizim, kayıt / açma; hepsi işaretli ve P=4'te 1-4 uyarısı; tek asortide kapalı;
    yeni tabloda boş. t49, t53 eskisi gibi. `kontrol.py` tamam.

- 2026-12-08 akşam (Eleman sohbeti): **Eleman 3.10.3**, Güncelle'ye basınca "Gerber'e gönderilen pastallar var. Onlar bitince güncelle."
  (kullanıcı: "BÖYLE DİYOR", ekran görüntüsü). Sebep: 16:48'deki üretim işi (bütün pastallar denemelerden kopyalandı) bitmişti ama köprü
  durum dosyasını "sirada"dan sonra hiç yazamadı ("durum dosyasi yazilamadi (2 sn boyunca kullanimdaydi)" üç kez) ve iş dosyasını
  isleniyor\'dan bitti\'ye taşıyamadı: ikisi de o sırada başka bir programda açıktı (yer değiştirme / taşıma olmuyor). Sayfa işi sürüyor
  sandı (`busy`), uygulamanın `SurenIs`'i de isleniyor\'daki dosyayı süren iş saydı. Bu hata yalnız bugün 9 kez görülmüş (13:39, 13:57,
  13:58, 16:48), daha önce hiç yok.
  - Kullanıcının bilgisayarında elle düzeltildi: sonuc\…json köprünün yazacağı son durumla (bitti, üç pastal kopyalandı, boy / verim
    günlükten), iş dosyası bitti\'ye taşındı; sayfa birkaç saniyede "bitti"yi okudu.
  - Köprü: `DosyaYaz` yer değiştirme yarı süre olmazsa dosyanın içine doğrudan yazar (FileShare ReadWrite|Delete; BOM'lu). Yine
    yazılamazsa durum `bekleyenDurum`'a girer, ana döngü (`BekleyenleriYaz`) her turda yeniden dener (daha yeni durum yazılınca eskisi
    düşer). `IsKapat` ve açılıştaki yarım iş taşıması taşıyamazsa `tasinacak`'a koyar, ana döngü yeniden dener (açılışta artık hata
    fırlatmaz).
  - Denendi (pwsh 7.4; `/tmp/pwsh/t/test_yaz.ps1` 10/10): ilk yazma, yer değiştirme + BOM, klasör yokken bekleme ve sonra yazma, yeni
    durumun eskisini silmesi, yerinde yazma (kısa metin, Türkçe), taşınamayan dosyanın sonra taşınması; `test_kopru.ps1` 14/14; bütün .ps1
    sözdizimi temiz. (Linux'ta yer değiştirme kilitle engellenemediği için yerinde yazmaya geçiş ayrıca denendi.) `kontrol.py` tamam.

- 2026-12-08 akşam (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.10.4**, hızar önizlemesine sütun dizilişi. Kullanıcı:
  "bazı yanlış dizilimlerin var hızarda ama yazarak nasıl anlatırım bilmiyorum" ve ekran videosu verdi (`Kalıp Çizim Videoları\bandicam
  2026-12-08 17-19-40-317.mp4`, 138 sn, sessiz): BETZIALINA-URT-H (SORGEN30, 3 asorti, 24 hilal biçimli ON-PRZ parçası, yönsüz).
  - Videoda: Eleman önizlemesi "boy 106,0 cm · verim %22,2" (Gerber'in yönü). Kullanıcı Gerber'de her asortiyi kumaşın ENİ boyunca TEK
    SÜTUN yapıyor: alt kenardan (y=0,05) başlayıp en büyük bedenden küçüğe yukarı; parçalar sütunun soluna dayalı (kutu solu = bölüm
    başı + 0,05); bir düz bir 180° dönük (Gerber'in 0x2000 yönü aynen; aynı bedenin hangi takımının önce geleceğini yön sırayla
    değişecek şekilde seçiyor) ve birbirinin içine oturuyor (komşu parçalar arası 0,13 cm = Gerber'in DM'si; dikey adım ~19 cm,
    parça kutusu ~25 cm). Bölüm genişliği = en geniş parça + 0,1; çizgi bölüm sonu + 0,05. Sonuç 70,26 cm, %33,5 (markajm.mar 4.
    yuva, mextamz.mex; okundu, hiçbir şey yazılmadı).
  - Eski motor yalnız enine sıralar (A) ve tip bantları (B) deniyordu: parçalar X boyunca sıkıştırılıyor, sıralar arası iç içe
    geçemiyordu → 106,0 / 107,0 cm.
  - Yeni C) `hzSutunDuzen`: parçalar sütunda Y boyunca sıkıştırılır (koordinatlar yer değiştirilip aynı profil makinesi `hzKoy`
    kullanılır; `hzKoy`'a isteğe bağlı `dy0` eklendi, dar parça sütunun sağına da denenir), sıra = sınıf, büyük beden → küçük, takım;
    aynı (sınıf, beden) grubunda hangi takımın ve hangi yönün geleceği 6 genişlikli ışın aramasıyla (puan: sütun başı, sonra sütunun
    üstü); sütun dolunca yanına yeni sütun. `hzBolum` A/B'den iyisini seçtikten sonra C %0,5'ten fazla kısaysa C'yi alır.
  - Sonuç (sayfanın kendi motoruyla, node; bölümler tablodan): BETZIALINA 70,3 cm hem "En verimli" hem "Gerber'in yönü" (kullanıcınınki
    70,26; sıra ve yönler birebir aynı). Diğer örnekler değişmedi (MALIND 98,5 / Gerber yönü 103,2, JULICKA 114,4, LEONA 237,5, MENNIKA
    45,5, ANDYRIE 163,4 / 180,0, KATRINA 110,6 / 119,5, KIM-JACKET 310,2); kullanıcının çizgileriyle bölünen 11 hızar pastalında C yalnız
    BETZIALINA'da seçiliyor. Zorla C ile dizilen bütün örneklerde çakışma yok.
  - Denendi: `t_hizar.py` 12/12, `t_tire` 17/17, `t_gelismis` 11/11, `t_ek` 4/4, `kontrol.py` tamam.
  - Görülen ama yapılmayan (karışık işler, ANDYLINA-URT-H 290,7 / 280,3, KIM-JACKET 310,2 / 286,9): kullanıcı yaka parçalarını takım
    takım (Ü A Ü A) aynı sıraya koyuyor, küçük parçaları (ayak) sıranın sonuna; dikdörtgenleri bölümün sonunda kumaşın eni boyunca
    sütunlara diziyor (aynı beden üst üste). Program bu işlerde tip bantlarını seçiyor (Ü ayrı, A ayrı bant; dikdörtgenler sıra sıra).

- 2026-12-08 gece (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.11.0**, hızar hafızası. Kullanıcı: "her şeyi benim hızar
  pastallarımdan ilham alarak bir öğren ve bir zeka geliştir … her yapılanı öğrenen bir beyni olsun programın"; yarından sonra hızar
  pastallarının videolarını atacak (izleyip kuralları düzeltmek bizde).
  - Bu sırada iş bilgisayarı bağlı değildi (oturum ev bilgisayarına, desktop-jd1b05b, bağlandı), Gerber depoyu toplu okuyamadım. Onun
    yerine öğrenmeyi Eleman'ın kendisi yapıyor; geliştirme elimdeki 11 hızar pastalıyla (SORGEN30, BELLADI, COUNTRY, DEERB-27, LAFIANCE,
    LYKKA-30) sınandı. SORGEN30'da tek başına 54 hızar pastalı var (hepsi ILK), bütün alanlarda bin(ler) olabilir.
  - Sunucu (salt okunur): `/hizar-liste` (alan boşsa alan adları; alan verilirse adı `-H\d*$` olan silinmemiş kayıtlar: ad, t = mark.ctl
    @30, kim = @54; `d` = mark.ctl'nin yazılma zamanı, sayfa aynı `d`yi gönderirse dosya okunmaz, `ayni:true`), `/pastal-veri?…&cizgi=1`
    (kayda ek olarak çizgiler: mext.ctl -> mext???.mex 28. bölüm, her çizgi [x0,y0,x1,y1] cm; Python cizgi.py ile aynı sonuç, mono ile
    sınandı), `/hizar-hafiza` GET / POST (kurulum klasöründe `hizar_hafiza.json`, 30 dakikada bir `hizar_hafiza.onceki.json` yedeği,
    40 MB sınırı; güncelleme dosyaya dokunmaz).
  - Sayfa: `hzhOgren` açılıştan 90 sn sonra, sonra 20 dakikada bir ve her önizlemede 4 sn sonra çalışır (aynı anda bir tane): alanları sırayla
    sorar (250 ms arayla), değişmiş alanın yeni / değişmiş hızar pastallarını birer birer okur (900 ms arayla), `hzhCikar` ile kaydeder:
    tp = tipler [ad, beden, en, boy], bl = çizgilerle ayrılan bölümler, parça [tip, takım, yön kodu (fl&7), x (bölüm başından kutu ortası),
    y]. Yerleştirilmemiş pastal `{bos:1}`. 60 yeni kayıtta / alan sonunda (≥10) / tur sonunda yazar; 6000 kayıttan fazlası en eskiden atılır.
    `hzCoz`'a y (@14), `hzTakimlar`'a B (aynasız taban şekiller) ve SK (şekli okunamayan parça adları) eklendi; yerleştirilmiş pastalın
    dikdörtgen yedeğinden 0,05 tampon düşülür.
  - Kullanım (`hzhBolum`, `hzYerlestir(…, haf)`): bölümün parça adları (çoklu küme) hafızada varsa, en çok kaydı olan baş harflerin
    (kim) kayıtları, yeniden eskiye: (1) birebir: aynı beden + aynı parça takımları (Gerber yönünde dönük takımlar onun dönük
    takımlarına), parça boyutları ±0,25, ene sığıyor -> onun konumları aynen, her zaman seçilir; (2) yapısıyla: takımlar büyükten küçüğe
    eşlenir, yön onun (Gerber yönünde takımın dönüşü), bölümü x boşluklarıyla bloklara, blokları %80 / %60 örtüşmeyle sıralara ya da
    sütunlara ayırıp onun sırasıyla `hzKoy` ile yeniden sıkıştırır, her blokta kısası; ilk 8 benzerin en kısası, programınkinden en çok %5
    uzunsa seçilir. Önizlemede karşılığı olan bölüm varsa "Senin dizişin / Programın" (localStorage `eleman-hz-haf`), başlığın ipucunda
    hafızadaki pastal sayısı; şekli okunamayan parçalar kesik çizgili, soluk.
  - Sonuçlar (node, sayfanın motoru): pastalın kendisi hafızadayken 11 pastalın hepsinde onun boyu (KATRINA 117,4, KIM-JACKET 286,9,
    MENNIKA 45,5, LEONA 233,9, ANDYRIE 166,2, ANDYLINA 280,3, BETZIALINA 70,3, JULICKA 115,2, MALIND 103,2 …; Gerber yönünde ANDYRIE
    onunkiyle uyuşmadığı için programın). Yalnız bir bölümü hafızadayken diğer bölümler: MALIND onun bölüm boylarının aynısı (24,9 /
    25,4 / 26,5 / 25,9), KIM 95,5–97,1 (onunki 95,3–95,7), BETZIALINA, MENNIKA aynı, JULICKA 44,3 (44,1); ANDYRIE ve bazı ANDYLINA
    yeniden sıkıştırmaları uzun (%5 kuralı eliyor).
  - Sınandı: `t_hafiza.py` 14/14 (öğrenme turu, değişmeyen pastal / alan yeniden okunmuyor, önizleme 103,2 = onun MALIND'i, "Programın"
    98,5, seçim hatırlanıyor), `t_hizar` 12/12, `t_tire` 17/17, `t_gelismis` 11/11, `t_ek` 4/4, `kontrol.py`, C# derlemesi (yalnız
    KopruIcte'nin bilinen PowerShell hataları).
  - Bilinen: ANDYLINA-ARKA-AYPARC (ay parçası) dış çizgisi çözülemiyor (alan tutmuyor; 0xa0 + önek 0x19 özel kaydından sonra kayıyor),
    kutusuyla çiziliyor, birebir dizişte kutular üst üste görünür.

- 2026-12-09 sabah (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.11.1**, hızar motoru bütün hızar pastallarıyla sınanıp
  güçlendirildi. Kullanıcı iş bilgisayarında: "ihtiyacın olan her bilgiyi alabilirsin". Bilgisayarda 3.10.3 kuruluydu (3.10.4 / 3.11.0
  alınmamıştı).
  - Toplu çıkarım (salt okunur, VM'de node ile sayfanın motoru): 167 alanda adı -H ile biten 754 yerleştirilmiş hızar pastalı (680 ILK,
    49 FTM, 25 eski), 1356 bölüm, şekli tam okunan 1177 bölüm. Program onun bölümlerini (onun yerleştirdiği parçalarla, bölüm bölüm)
    dizdi: başta toplam 50.613 cm / onunki 45.523 (+%11,2); 667 bölüm onunkiyle aynı ya da kısa (≤ %1), 283 bölüm %15'ten uzun.
  - Bulunanlar (onun alışkanlıkları): (1) aynalı kopyası olan parçaları (sağ / sol ön pervaz, yaka ayakları) takım takım değil, aynı yöne
    bakanları bir arada üst üste diziyor (ELLENALI, HANIEA, SALSENA: ince eğik pervazlar paralel yığın, biri altta biri üstte, arada
    arka pervazlar); program "/" ile "\"yi yan yana koyup V yapıyordu. (2) Kavisli yakaları (alt / üst yaka, ayak) kumaşın eni boyunca
    TEK SÜTUN yapıyor ve ORTALIYOR, kavisler iç içe geçiyor (ANDYA, MAILYSA: 51,6 / 47,2; program 94 / 85 idi, sola dayadığı için geçmiyordu).
    (3) Hızar pastalında takımın bütün parçaları olmayabilir (ANATOLIE-C: 7 parçadan 2'si), bir takımın parçaları ayrı bölümlerde olabilir
    (IDA, IVETA); karşılaştırma bölüm bölüm yalnız onun yerleştirdikleriyle yapıldı.
  - Motor: `hzTakimlar` takıma M (0x80 ayna) ekler. A sıralar, B tip bantları, C sütunlar `ay` ile aynalı kopyaları ayrı gruplar; `hzBolum`
    aynalı parça varsa ikisini de dener. C: birim = takım + sınıf + ayna; aile = sınıf + ayna; ışın her adımda her ailenin sıradaki
    bedenini dener, puan = sütunda boşa kalan alan (aile değiştirmek +0,5); tek sütuna sığmazsa ≤ 4 ailenin bütün sıraları (ışın 4);
    hizalama iki türlü denenir: sola dayalı (dar parça yan yana adımlarla) ya da sola / ortaya / sağa (hangisi en alçak).
  - Sonuç: toplam 47.410 / 45.523 (+%4,1); 768 bölüm ≤ %1, 202 bölüm > %15, 261 bölümde program %3'ten kısa. Kalan en kötüler: JACKI-OLI
    kapaklar (x1,9), 1-CLARA yaka+pat, IVYNNA, ELLENALI (pervaz-arka pervaz-pervaz sandviçi tek sütuna sığmıyor, 65,7 / 40,3), ABISS, MIRA.
    Önizleme süresi pastal başına ~0,1–0,7 sn.
  - Şekli okunamayan parçalar: 94 pastalda 1605 / 20.410 parça (%8): ARKA-PRZ, ON-PRZ, YAKA, MOSTRA, AYPARCASI … (çözücü kayıyor).
  - Hafıza dolu başlasın diye aynı kodla (hzhCikar) bütün alanlardan `C:\AsortiAraci\hizar_hafiza.json` üretildi: 780 kayıt (754 bölümlü,
    26 boş), 166 alanın `tara` zamanı. Geçici çözümleme dosyaları: `C:\AsortiAraci\hizar_analiz\` (motor_vm.js, maden.js); VM'de
    `$HOME/hz2` (tum3.jsonl: pastal başına bölüm boyları, onun / programın).

- 2026-12-11 (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.11.2**, LUCIELLE videosuna göre sıralar. Kullanıcı Eleman'a
  LUCIELLE-URT-H hızar pastalını oluşturtmuş, önizleme 163,1 cm / %65,2 (ekran görüntüsü). Aynı dizilimi Gerber'de kendisi yapıp
  videoya almış (`Kalıp Çizim Videoları\LUCIELLE-HIZAR.mp4`, 342 sn) ve BELLADI\LUCIELLE-URT-H olarak kaydetmiş: 145,13 cm, %73,23,
  en 153, 72 parça (markbpf.mar 7. yuva, mextcbo.mex; salt okundu). Sözü: "parçaların hepsini ille alt bölüme dayamaya çalışıyorsun …
  içiçe geçirmek yerine alta dayamayı daha önemli görüyorsun. önemli olan kısa boy çıkartmak ve kumaşın eninden mümkün olduğunca
  fazla faydalanmak".
  - Onun dizişi (bölüm başına ~48 cm, 3 bölüm): her bölümde 3 sıra; alttaki iki sırada alt / üst yakalar takım takım (14 ALT, 14 ÜST,
    10 ÜST, 10 ALT …) kavisleri iç içe, parçalar 0–2,5 cm aşağı yukarı kaymış (alta dayalı değil); sonda ayaklar. Üst sırada 8 apolet
    bölüm başına dayalı tek sütun (y 95,6–145,9; sıra ~50,6 cm, öteki sıralardan yüksek) ve yanında 4 ayak. Sıralar enin tamamını
    kullanıyor (48 + 48 + 50,6).
  - Motor: `hzKoyS` (sıra bandında parça alta, ¼, ½, ¾, üste denenir; sağ ucu en solda kalan seçilir, eşitlikte alttaki; `istif`
    verilirse bandın yarısından alçak parça kendi boyu adımlarıyla üst üste), `hzSiraDuzen(…, ay, ger)`: ger = sıralar enin tamamına
    eşit pay (hR = W/R − G), artan en için ayrı küçük sıra yok, istiflenen sınıfların (en uzun parçanın yarısından alçak) bütün
    parçaları tek birim (hepsi aynı sırada, sıranın başında düzgün sütun, iyileştirmede birlikte taşınır). ger=false eski davranış
    (yalnız `hzKoyS`'in dikey serbestliği eklendi). `hzBolum` dört sıra çeşidini (ay × ger) dener; tip bantları ve hafıza dizişi de
    `hzKoyS` kullanır. Hızlandırma: `hzProfS` parçanın profilini yalnız kapladığı örneklerde hesaplar ve parçaya göre saklar,
    `hzKutuS`, `hzDon` (WeakMap), genleştirme kareköksüz; sonuçlar aynı, ~2 kat hızlı.
  - Sonuç: LUCIELLE 146,6 (onunki 145,1; önceki 163,1). Bütün hızar pastalları (1181 şekli tam bölüm): toplam program 46.647 / onunki
    45.674 (+%2,1; önceki +%4,1), 839 bölüm ≤ %1, 163 bölüm > %15, 322 bölümde program %3'ten kısa; önceki motora göre 377 bölüm
    kısaldı, 8 bölüm biraz uzadı (en çok ELTJE b2 +1,5). Örnekler: KIM-JACKET 310,2 → 290,8 (onunki 286,9), LEONA 237,5 → 233,6, KATRINA
    110,6 → 108,2, JULICKA 114,2 → 112,1. Süre: pastal başına ~0,1–1,2 sn.
  - Sınandı: `t_hizar` 12/12, `t_hafiza` 14/14, `t_tire` 17/17, `t_gelismis` 11/11, `t_ek` 4/4, `kontrol.py`.

- 2026-12-11 öğle (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.11.3**, sırada zincir gibi iç içe geçme. Kullanıcı
  3.11.2'nin LUCIELLE karşılaştırmasında 1. bölümün alt sırasındaki 14 alt / üst yakayı işaretledi: "benimkisi gibi oturmuyor …
  sadece işaretlediğim yerde değil başka yerlerde de yapıyorsun bu hatayı". Onunkinde 14 ALT y 1,43'te (alttan 1,4 cm yukarıda),
  14 ÜST y 0,05'te, adım 8,1; programda ikisi de alta dayalıydı, adım 8,7 (ilk parça alta konunca ikincisi onun altına inemiyordu).
  - `hzKoyK(S,P,xmin,h,yh)`: parçanın sol profili bant içinde 0,05 cm adımlarla kaydırılarak (profil bir kez hesaplanır, kayma
    örnek indeksiyle) en çok iç içe geçtiği yer bulunur; eşitlikte ortası `yh`ye en yakın olan. Zincir: sıranın ilk parçası bandın
    ortasında, sonrakiler bir öncekinin ortasına yakın; sıra bitince en alttaki parça bandın altına gelecek kadar aşağı indirilir.
  - Kullanıldığı yerler: `hzSiraDuzen`'de son geçiş (her sıra zincirle yeniden, kısalırsa alınır; atama ve iyileştirme eski hızlı
    yolla), tip bantları (zincir ve alt / orta / üst denemeli ikisi de, kısası), hafıza dizişinin sıraları.
  - Sonuç: LUCIELLE 145,0 (onunki 145,1); işaretlenen yerde 14 ALT y 1,45, 14 ÜST y 0,05, x 8,2 (onunkiyle aynı). Bütün hızar
    pastalları: önceki sürüme göre 185 bölüm kısaldı, 9 bölüm 0,7–1,7 cm uzadı (tip bantları sonra ikisini de denemeye çevrildi);
    toplam 46.647 → 46.469 (onunki 45.674, +%1,7); 861 bölüm ≤ %1, 159 bölüm > %15, 342 bölümde program %3'ten kısa. Örnekler:
    JULICKA 111,6, LEONA 233,2, ANDYRIE 159,1, KATRINA 107,0.
  - Sınandı: `t_hizar` 12/12, `t_hafiza` 14/14 (3.11.2'de ayrıca `t_tire`, `t_gelismis`, `t_ek`), `kontrol.py`.

- 2026-12-11 öğleden sonra (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.11.4**, hızar önizlemesinde ende sıkıştırma.
  Kullanıcı 3.11.3'ün LUCIELLE karşılaştırmasında sıralar arasındaki boşlukları işaretledi: "parçaları her zaman enden birbirlerine
  sıkıca yerleştirmen çok önemli çünkü üretim anında kumaş eni daralırsa daha az sorun yaşanır. ama içiçe geçen parçaları bir bütün
  olarak düşünmeye devam etmen lazım … sırf enden daha fazla yer kalsın diye de içiçe geçmiş parçaları bozup boyu uzatmamak çok
  önemli." Onun pastallarında parçalar alt kenardan (y 0,05) başlar, boş en üstte kalır; programda (ger sıraları eni paylaşıyordu)
  sıralar arasında 3–4 cm boşluk, üstte 0,7–3 cm vardı.
  - `hzEnSik(yer)`: bölümün parçaları boyuna kaydırılmadan (x aynı) alt kenara doğru indirilir. Kutuları kesişen (iç içe geçmiş)
    parçalar bir öbek; öbekler alttan yukarı sırayla (en çok 3 tur), altındaki parçalara 0,1 cm (disk) kalana ya da K'ye kadar.
    Kesit `hzKesit`: 0,025 cm'lik dilimin tamamındaki en alt / en üst nokta (uç kaçmaz). Yan yana duran parçalar (kutular y'de
    kesişir, x'te ayrık) kayınca kenarlar arası gerçek uzaklık (`hzKenarD`) 0,1'in (zaten yakınsa o uzaklığın) altına inmez, gerekirse
    ikiye bölünerek. Motorun 0,05 cm'lik örneklemesi yüzünden soldaki komşusuna 0,1'den yakın kalmış öbek (LUCIELLE'de 10 alt yakanın
    ucu iki 10 apoletin arasına girmiş, 0,072) inemiyorsa en çok 0,05 cm sağa itilip yeniden denenir; bölümün sağ ucunu aşmaz (boy aynı).
  - `hzYerlestir` her bölüme uygular (programın, hafızadan birebir ve yeniden sıkıştırılmış dizişler); `hzBolum`'da boyu 0,1 mm içinde
    aynı iki dizişten sıkıştırılınca daha az en kullanan seçilir (`r.sik` saklanır). Sonuçta `bos` = en − en üst nokta; önizlemede
    "boş en X cm" (title: kumaş bu kadar daralsa da sığar).
  - Sonuç (iş bilgisayarında salt okunarak, 681 hızar pastalı, 1360 bölüm): boy hiçbir bölümde değişmedi; programın ortalama boş eni
    14,6 → 18,2 cm (onunki 14,3); 0,08 cm'den yakın parça çifti 833 → 812, hiçbir bölümde artmadı; süre ort. 5 ms, en çok 98 ms.
    LUCIELLE'de bölümlerin üstünde 6,5 / 3,2 / 4,0 cm boş (onunki 6,8 / 3,3 / 3,8; önce 3,1 / 1,4 / 0,7). Onun pastallarına
    uygulanınca ortalama 1,1 cm değişir (240 bölümde 1 cm'den çok: ANDYA-BRM-H, EILINAJA-URT-H gibi parçaları iki kenara dizdiği
    pastallar tek blok olur; "her zaman" dediği için hafızadan dizişte de sıkıştırılıyor, kullanıcıya söylendi).
  - Sınandı: `t_hizar` 12/12, `t_hafiza` 14/14, `t_tire` 17/17, `t_gelismis` 11/11, `t_ek` 4/4, `kontrol.py`; deneme pastallarının
    boyları aynı (MALIND 97,9, KIM-JACKET 290,8 …).

- 2026-12-11 öğleden sonra (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.11.5**, hızar hafızası yalnız URT; pastalın ek
  kaydındaki parçalar. Kullanıcı: "ANDYA-BRM-H öncelikle BRM yazdığı için birim pastalı o, sen sadece URT'lere odaklan. Ben birim
  verirken ortalama bir şey veriyorum. … senin gösterdiğin gibi değil benim yerleşimim … bazı parçaları bütün halde hareket
  ettirmek için o parçaları birleştiriyorum". EILINAJA-URT-H'nin iki kenara dizilmesinin sebebi kumaşın ortasındaki hataymış
  (hatalı kumaşları sonra öğretecek; önce hızar).
  - Bulgu: ANDYA-BRM-H (LYKKA-29) Gerber'de 20 parça (verim %71,76), mark kaydında 16 yerleşim (%57,57). Kalan 4'ü (ikinci L takımı,
    takım 4) pastalın ek kaydında: `mext.ctl` -> `mext???.mex`, 17. bölüm, mark'ın 21. bölümüyle aynı 96 baytlık yerleşim kaydı
    (tip, sıra, takım, x, y, yarı en, yarı boy, bayrak). Takım numarası 10000 olan kayıtlar (1486 tane; LUCIELLE'de 5) pastala
    sayılmıyor (verim onlarsız tutuyor; parça menüsü gibi). Bütün hızar pastallarında takımı < 10000 olan ek parça: 31 pastalda 116
    (çoğu BRM; URT'de 4 pastal: ALLY, ANYA, 24ETMIA, 41-5251-8596-O). URT hızar pastallarının 361 / 363'ünde mark + ek parçalardan
    hesaplanan verim Gerber'inkiyle aynı (kalan 2: boş CANDY, bozuk kayıt); takımların parça sayısı hep eşit, alanı iki katına çıkmış
    tip yok: "birleştirilmiş" parçalar kayıtta ayrı ayrı duruyor, çözmeyi şaşırtmıyor (önizlemeye bakılmıyor, kayıt okunuyor).
  - `Sunucu.cs`: `MextBolumu` (ek kaydın bölümü), `PastalEkleri` (17. bölüm, takımı < 10000) -> `/pastal-veri` yanıtında `ek`
    ([tip, takım, x, y, yarı en, yarı boy, bayrak], cm; yalnız varsa). mono `mcs -langversion:5` ile derlendi (taslaklarla), ANDYA'da 4 kayıt.
  - Sayfa: `hzCoz(b64,ofs,ek)` ekleri `m.yer`e katar (hafıza öğrenmesi ve önizleme). Hafıza yalnız URT: `hzhURT`, öğrenme turu URT
    olmayanı okumaz, `hzhSozluk` / `hzhSay` yalnız URT. Hafıza biçimi 2: yüklenince URT olmayan kayıtlar silinir, URT'lerin zamanı -1
    (bir kez yeniden okunurlar, ek parçalarıyla), `tara` sıfırlanır.
  - URT ölçüleri (kullanıcının bilgisayarından kaydedilmiş 320 URT hızar pastalı, 952 bölüm): sıkıştırmayla boy hiç değişmedi;
    bölüm başına ortalama boş en program 16,9 cm (sıkıştırmadan önce 13,5), onunki 13,3; pastal başına en dar yerde program 12,4,
    onunki 9,4. Şekilleri çözülen bölümlerde toplam boy program / onunki +%2,1 (832 bölüm; 605'i %1 içinde, 110'u %15'ten uzun).
  - Sınandı: `t_hafiza` 16/16 (yeni: birim pastalı öğrenilmez ve eski biçim hafızadan atılır; ek kayıttaki parça okunur),
    `t_hizar` 12/12, `kontrol.py`.

- 2026-12-11 öğleden sonra (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.11.6**, parça dış çizgisi çözücüsü. Kullanıcı
  "modeli önce iyice iyileştirmemiz lazım" dedi (Gerber'e yazma sonra). URT hızar pastallarının 48'inde bazı parça tiplerinin
  çizgisi çözülemiyordu (dikdörtgen sayılıyordu; çoğu arka pervaz, sonra yaka, ay parçası, mostra, ön pervaz).
  - `hzSekil` kuralları: (1) önek baytının alt yarısı 9 ise 4'er baytlık iki sayıdan (eğri bilgisi) SONRA normal adım (xy) gelir ve
    nokta odur; yalnız önek E9 ise eski kural (o iki sayı mutlak, nokta değil, adım yok). (2) ilk kayıt 8 bitlik (sz 0) ise ardından
    6 baytlık bir bilgi kaydı gelir (int32 + int16; nokta değil, npt sayısına katılır). Doğrulama: alan kayıttaki alanla ‰1 içinde.
  - Sonuç: hızar pastallarındaki 8868 tip kaydında çözülemeyen tip adı 18 (hepsi URT olmayan eski / birim pastallarında); 363 URT
    hızar pastalının hepsinde bütün parçalar çözülüyor. 952 URT bölümünde program / onunki toplam %7,5 → %4,4 (bütün bölümler),
    88 bölüm değişti (83 kısaldı, 5 uzadı), %1 içinde 628 → 652, %15'ten uzun 184 → 153. Çizgisi yeni çözülen kavisli arka pervaz
    bölümlerinde program hâlâ çok uzun: sıradaki model işi.
  - Sınandı: `t_hizar` 12/12, `t_hafiza` 16/16, `t_tire` 17/17, `t_gelismis` 11/11, `t_ek` 4/4, `kontrol.py`.
  - GitHub'a gönderme otomatik güvenlik denetimine takıldı (hassas bilgi); kullanıcı açıkça isterse gönderilecek.

- 2026-12-16 akşam (giriş ekranı sohbeti, kullanıcının isteğiyle): **Eleman 3.12.0**, yeni ana sayfa: 3B seçim ekranı. Önizlemesi
  aynı gün claude.ai'de birlikte geliştirildi (kararlar yukarıda "Tasarım kararları → Ana sayfa"); kullanıcı "bunu elemana ekle,
  eksikleri ve performansı iyice gözden geçirerek ekle" dedi.
  - Sahne: three.js r170 (`kaynak/secim/secim.js`), esbuild ile tek dosya (`Eleman/sistem/secim/secim.js`, ~630 KB); CDN yok,
    Inter yerel (`sistem/inter-*.woff2`). Dış 3B model yok: kumaş serimi ve föy kâğıdı kodla çizilir (Tripo3D'nin ücretsiz planında
    yapılan model ticari olmayan kullanım içindi; iş yerinde kullanıldığı için konmadı). Arka plan videosu Pexels kliplerinden kurgu
    (27 sn, 1280×720, 4,8 MB) `sistem/secim/uretim.mp4.gz`: programın sunucusu .mp4 vermediği (Tipler) için .gz; sayfa
    DecompressionStream ile çözüp bellekten oynatır. C# değişmedi.
  - Kabuk: `#ana` içinde `iframe#secim` (aynı köken). Ana sayfadayken pencere boyu (üst çubuğun arkasına kadar), üst çubuk saydam,
    yazı / düğmeler açık renk (`html.secimVar[data-uyg=ana]`). İleti: kabuk → `{secim:1,t:'durum',gorunur,etkin}` (MutationObserver:
    `data-uyg` ve `html.pasif`); sayfa → `hazir` / `ac` / `hata`. Yerel açılış ekranı seçim ekranının ilk karesi hazır olunca kalkar
    (en geç 2,5 sn); giriş animasyonu Eleman simgesinin açılışı uygulamayı gösterirken başlar. Tıklayınca kamera nesneye yaklaşır,
    300 ms sonra kabuk uygulamaya geçer; Ctrl+1 ile dönünce kamera geri çekilir. WebGL yoksa ya da 12 sn'de hazır olmazsa eski kartlı
    ana sayfa (yedek olarak duruyor).
  - Başarım: pencere Chromium'un arka plan kısıtlamalarını kapattığı için (`Pencere.cs`: --disable-background-timer-throttling …)
    sayfa kendisi durur: ana sayfa görünmüyorsa hemen, pencere arkadaysa / küçültülmüşse 1,2 sn sonra (kare istemez, video durur);
    20 sn görünmezse son işlem ara belleklerini bırakır; kimse dokunmazsa 1,5 dk sonra 30 kare, 5 dk sonra durur. Alan derinliği geçişi
    kaldırıldı (arka plan videosu kendi içinde mip'ten bulanık; nesneler hep net). Kenar yumuşatma yalnız sahnenin çizildiği hedefte;
    eski önizlemede kalite değişince geçişlerin ara bellekleri sızıyordu, düzeltildi; GTAO yalnız en üst kademede kurulur.
  - Sınandı (Linux, Chrome + SwiftShader, `uygulama.html` deneme sunucusuyla): açılış, ana sayfa, AA'yı tıklayınca Asorti'ye geçiş,
    Ctrl+1 ile dönüş, iframe içinden Ctrl+3, pencere arkadayken kare isteği 0 ve video durmuş, 23 sn uygulamada kaldıktan sonra dönüşte
    yeniden kurulum, WebGL kapalıyken eski ana sayfa; `kontrol.py` (seçim ekranı denetimi eklendi: sayfa kaynağıyla aynı, paketin
    özeti kaynağınkiyle aynı, node_modules varsa yeniden üretip karşılaştırır). Gerçek WebView2'de (iş bilgisayarı) henüz denenmedi.
- 2026-12-17 gece (giriş ekranı sohbeti): **Eleman 3.12.1**, uygulamaya dalış. Kullanıcı: "tıkladığımda animasyon yarıda kesilip
  direkt AA sayfası açılıyor … açılışta Eleman simgesinin içine giriyormuşuz gibi olsun, AA ve ÖT sayfası yumuşak açılsın".
  - Sahne: açma artık yay değil zaman çizelgesi (`DAL`, 0,95 sn): önce bir tık geri, nesne ekrana sığar (p .45), sonra hızlanarak
    yüzeyin içine (uzaklık × e^(−3,1·d^1,6), görünen büyüklük 22 kat; görüş açısı biraz açılır, pozlama artar, ortadan dışa hız
    bulanıklığı `zb`). Hedef AA'da pastalın ortasına en yakın, yazısı düz duran gövde parçası (L ÖN), ÖT'de seçili hücre (70).
    Yolun %68'inde kabuğa `ac` gider; görünmez olsa da dalış bitene kadar çizer. Dönüşte içeriden dışarı (0,9 sn, hızlı çıkış),
    yazılar kamera dışarı çıkınca belirir.
  - Kabuk: `secimDalis(u)`: ana sayfa 460 ms'de öne doğru büyüyerek (1,06) söner (görünür kalır), uygulama katmanı 680 ms'de 1,14'ten
    yerine oturur; üst çubuk 300 ms ana sayfa görünümünde kalır, renkleri 0,45 sn'de geçer.
- 2026-12-17 gece (giriş ekranı sohbeti): **Eleman 3.12.2**, yumuşak geçiş (3.12.1'in dalışı yerine; 3.12.1 yalnız eleman dalına çıktı).
  Kullanıcı dalışın önizlemesini görünce: "çok hızlı oluyor animasyon ve çok hareket ediyor. direkt soft bir şekilde animasyon geçişi olsun".
  - Sahne: 1,2 sn, yavaş başlayıp yavaş biten (kosinüs) tek hareket: kamera seçilen nesneye doğru yolun %40'ı kadar yaklaşır, bakışı
    nesneye %75 kayar; nesneye dönüp dik bakma, geri çekilme, içine dalma, hız bulanıklığı, pozlama ve görüş açısı oyunu YOK. Öteki nesne
    söner ve biraz (0,45) geri gider. %40'ta kabuğa `ac`. Dönüş 1 sn, aynı yoldan; yazılar sonunda belirir.
  - Kabuk (`secimDalis`): ana sayfa 780 ms'de söner (ölçek yok), uygulama 820 ms'de 1,025'ten belirir; ana sayfaya dönüşte ana sayfa
    0,6 sn'de belirir. Kullanıcı geçişlerde yumuşaklık istiyor: hızlı, savrulan kamera eklenmez (yaklaşmanın derinliği 3.12.3'te istendi).
- 2026-12-17 gece (giriş ekranı sohbeti): **Eleman 3.12.3**, derin yaklaşma. Kullanıcı: "geçiş softluğu çok iyi ama ikonlara daha da
  yaklaşması lazım. giriş ekranında eleman ikonunun yakınlaştığı gibi ama çok hızlı değil; şu anki hız ve geçiş softluğu çok iyi".
  - Sahne: süre (1,2 sn), kosinüs eğrisi, %40'ta `ac`, kabuktaki söndürmeler aynı. Kamera uzaklığı üstel kısalır: uzaklık ×
    0,11^d (yaklaşık 9 kat büyüme, büyüme her an aynı hızda hissedilir), bakış hedefe tam kayar. Hedef nesnenin kendi koordinatında
    tıklanınca alınır (`DAL.yer`): AA'da pastalın ortasına en yakın, yazısı düz duran gövde kalıbı (`AA.hedef`), ÖT'de o an seçili hücre
    (`OT.hedef`, `sonR/sonC`). ÖT'nün saati geçişte durur (`oDur`: tablo saati T − oDur; dönünce kaldığı yerden sürer, sıçramaz), AA'da
    beden dalgası geçişte kalıpları kaldırmaz. Dönerken öteki nesneye tıklanırsa (`DAL.sonra`) dönüş yumuşakça 3 kat hızlanır, bitince
    o nesneye yaklaşır (önceden kamera sıçrıyordu).
  - Sınandı (SwiftShader, adımlı çekim): AA ve ÖT yaklaşma / dönüş, dönüşte öteki nesneye tıklama (kare farklarında sıçrama yok),
    `kontrol.py`. Önizleme videosu kullanıcıya gönderildi.
  - 17 Aralık sabah kullanıcı iş bilgisayarındayken onayladı: main'e gönderildi, GitHub Release v3.12.3 oluştu (3.12.1 ve
    3.12.2 yalnız eleman dalında kalmıştı; iş bilgisayarı 3.12.0'dan doğrudan 3.12.3'e geçer).
- 2026-12-17 sabah (giriş ekranı sohbeti, kullanıcı iş bilgisayarında): **Eleman 3.12.4**, açılışta video ekrana oturmuş gelir. Kullanıcı:
  "açılışta arka planda oynayan video ekrana tam oturmuyor ve çerçeve çok kısa bir süre beyaz oluyor ama göze çok batıyor. Eleman logosu
  ekranı kaplayıp açılış menüsü ekrana geldiğinde video ekrana oturmuş olsun".
  - Sebep (sahte saatle kare kare çekimde ölçüldü): kabuğun açılıştaki "çarpma" animasyonu `#ana`'yı 1,18'den 0,982'ye küçültüp
    1,004'e büyütüyordu ve gecikmede saydamlığı 0,25'ti. Küçükken açık `--bg` kenarlarda ~250 ms beyaz çerçeve gibi görünüyordu (kenar
    parlaklığı 204, içi 15). Sahne ve video simgenin yarısında başlıyor, video ve arka plan yavaşça beliriyordu.
  - Kabuk (`acilisOyna`, `koyu` = secimVar ve ana sayfa): `#ana`'ya animasyon yok; `secimAcildi` simge animasyonunun başında (sahne,
    giriş, video altta başlar; ilk ağır kareler simgenin yavaş geri çekilme anına düşer). Açık zemin simge ekranı tamamen kapladıktan
    sonra kalkar (p .74–.76), sarı p .74–1'de söner; üst çubuk yalnız saydamlıkla gelir (420 ms, ölçek yok). Eski kartlı ana sayfada
    (WebGL yok) eski çarpma animasyonu aynen. Dönüşte `html.secimVar:not([data-uyg=ana]) #ana{transform:none}`: ana sayfa yalnız
    saydamlıkla gelir.
  - Sahne: arka planın görünürlüğü (`gor`) nesnelerin girişinden (`gir`, yavaş yay) ayrıldı: `gorB` 0,4 sn'de gelir. Video ilk karesi
    çözülünce hazır sayılır (`loadeddata`, en geç 2 sn); `hazir` haberi videoyu da bekler (en geç 1,5 sn daha), ısınma karesi videonun
    ilk karesini yükler; giriş başlarken video hazırsa `vHazir` hemen 1.
  - Sınandı: Playwright sahte saatiyle açılış 25 ms'lik karelerle (önce / sonra); `kabuk.py` (pencere arkada 0 kare, uygulamada geçiş
    bitince 0 kare, Ctrl+1 / Ctrl+3); dönüşte `#ana` dönüşümü `none`. `kontrol.py` tamam.
  - Kullanıcının onayıyla main'e gönderildi (17 Aralık 10.22), GitHub Release v3.12.4 oluştu.

- 2026-12-17 akşam (Eleman sohbeti): **Eleman 3.13.0**, kat kutuları ve oksuz sayı kutuları. Kullanıcı: "kat adetlerini değiştirme
  özelliği gelsin. kat adetini değiştirdiğimde yeniden hesaplansın"; ardından "sayıların yanında yukarı aşağı oklar var ya o sistemi
  bütün her yerden çıkar onu kullanmıyorum ve hep yanlıslıkla tıklıyorum".
  - Ana asorti (`katHucre`, `katEd`): kat hücreleri sayı kutusu. Yazılan kat pastalın `fk`'sına (renk → kat) girer ve "Katları yeniden
    hesapla" yolundan (`fixMode`) çözülür: asortiler aynı, elle yazılan katlar sabit, öbürleri en az fazla kesimle. Kutu boşaltılınca
    serbest. Sınırlar içinde olmuyorsa sınırlar gevşetilip yeniden (`katGevsek`: Max + = sipariş toplamı, % sınırsız, en az kat yok; not
    çıkar); sipariş hiç karşılanamıyorsa katlar yazıldığı gibi kalır (`katDogrudan`, eksik kesim uyarısı). Elle yazılan kutu mavi.
    Alt-üst takımda eş rengin (ALT) katı ana rengine yazılır (ikisi de değişir); toplam olan tek rengin katı yazılamaz. Yönlüde iki grup
    ayrı çözülür, her grubun kendi sabit katlarıyla. "Katları yeniden hesapla" da sabit katları korur; Baştan hesapla, başka çözüm ve
    yeniden hazırlanan tabloda sabit kat yok. Kayıtta (`getState().sol.pastals[].fk`) saklanır.
  - Çözücü: `solve(..., fk)`: `col` sabit katın alt ve üst sınırını o değer yapar. Çıktı kata göre sıralandığı için fix modunda her pastal
    kilitteki sırasını (`o`) taşır; `katTasi` sabit katları bununla yeni pastallara geçirir (yönlüde grup grup), `o` sonra silinir.
    Ek tablolarda aynısı (`xKatHucre`, `xKatEd`, `xKatHesap` gevşek / doğrudan, `x.err` notu).
  - Olay tablo yeniden çizilmeden önce alınır (pastal ve çözüm o anki); sayfadan kalkmış kutunun olayı ve eski çözümden gelen olay yok
    sayılır. Tab ile sonraki kutuya geçince yeniden çizimden sonra imleç o kutuda kalır (`odakla`).
  - Sayı kutularında oklar yok: `input[type=number]` `appearance:textfield` + spin düğmeleri gizli (bütün sayı kutuları yalnız Asorti
    sayfasında; ÖT ve kabukta sayı kutusu yok). Kat kutusunun ortasına tıklayınca okun üstüne gelip sayının bir artması da böylece bitti.
  - Denendi (sahte sunucu + Chrome; `/home/claude/test/t62.py`, açık ve koyu): +3 → öbür katlar ayarlanıyor, sınırlar içinde; kata göre
    yeri değişen pastalda sabit kat onunla gidiyor; Katları yeniden hesapla koruyor; kayıt / açma; boşaltınca ilk çözüm; 500 → gevşek
    + not; bir rengin bütün katları 0 → yazıldığı gibi + eksik kesim uyarısı; Tab'la sonraki kutuda kalma; alt-üst (ALT yazınca ÜST de);
    yönlü (yönlü grubun pastalı); ek tablo (+2, 400 gevşek, boş). 50 sayı kutusunun hiçbirinde ok yok. t49, t53, t61 eskisi gibi
    (`ac.py` 3.12 ana sayfası için `uygGit('asorti')` ile açıyor). `kontrol.py` tamam.

- 2026-12-18 (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.13.1**, hızar motorunda parçalar arası 1 mm kesin (Clipper2).
  Kullanıcı: "Clipper2 deneyelim" (AA için GitHub önerilerinden; sparrow ve HiGHS denenip eklenmedi, ESICUP gereksiz bulundu). Sonuçta
  boy kazancı olmadığı için önce beğenmedi; "bafır 005'e bağlı kalmalıyız" deyince Gerber'in 1 mm'sinin tam bu olduğu (kendi pastallarında
  yan yana 2.566 çift tam 1 mm) ve eski motorun altına indiği gösterildi; "gerbere yazarken işimize yarayacak diyorsan yazalım" dedi ve
  kütüphanenin depoya alınmasını istedi ("bu reponun sahibi yarın bir gün bu repoyu kaldırırsa bizim program hata vermez dimi").
  - Neden: bant yerleşimi (`hzKoy`) parçanın sol / sağ kenarını 0,05 cm'lik örneklerin ortasında ölçüp yaklaşık bir disk çekirdeğiyle
    (komşu örneğe 0,0866) 0,1 cm bırakıyordu; iki örnek arasında kalan uçlar yaklaşabiliyordu. Kullanıcının 322 URT hızar pastalında
    (955 bölüm, programın kendi dizişi, hafızasız) 6.482 çift 1 mm'den yakındı, 619'u 0,8 mm'den, en yakını 0,47 mm. Onun kendi
    pastallarında (Gerber) bütün çiftler ≥ 0,0995 cm (birleştirdiği 38 değen çift dışında): Gerber 1 mm'yi kesin tutuyor.
  - `hzTampon(P)`: Clipper2 (clipper2-ts 3.0.1, Boost lisansı; yalnız `inflatePathsD`, ~90 KB; asorti_araci.html'de ayrı `<script>`,
    `/* C2 */ … /* C2-SON */`, lisans metniyle) ile 0,05 + 0,0005 cm yuvarlak büyütme (yay hatası 0,0005, hassasiyet 6 basamak),
    WeakMap'te; Clipper2 yoksa kutunun tamponu. Tamponları değmeyen iki parça arası en az 0,1 cm.
  - Kütüphane depoda: `kaynak/clipper2/` (src = npm paketindeki TypeScript kaynağı, değiştirilmedi; LICENSE; `giris.ts`; `package.json`
    `sideEffects:false`; OKU.txt). `python3 kaynak/clipper2/derle.py` (esbuild `kaynak/secim/node_modules`'dan) sayfadaki `<script>`'i
    yeniden üretir; başlığında kaynak özeti. `kontrol.py` özeti her zaman, esbuild varsa sayfayı bayt bayt denetler (`derle` adı
    seçim ekranınınkiyle karışmasın diye importlib ile yüklenir). Kaynaktan üretilen paket npm'deki dist'ten üretilenle 13.242 parça
    şeklinde (düz, 180°, çevrilmiş) birebir aynı sonucu veriyor. Program internetten bir şey indirmez.
  - `hzProf`: tamponun her yatay dilimdeki (`HZ.DP` = 0,0125 cm) en sol / en sağ noktası, dilimin tamamında. `hzKoy`: tamponlar dilim
    dilim değmesin; çekirdek (`hzGD`) kalktı; yeni sağ kenar dizisi istenince kurulur (`get sag`, denenip bırakılan konuma kopya yok).
    `HZ.DY` (0,05) aşağı yukarı kaydırma adımı olarak kaldı; `hzKoyK` adım başına DY/DP dilim kaydırır, kazanamayacak adımı erken bırakır.
    DP 0,05 ile toplam boy +%0,25, 0,025 ile +%0,14 çıkmıştı (çapraz iç içe geçen pervazlarda dilim payı birikiyordu).
  - Üst üste dizilen parçalar (`hzKoyS` istif, sütunda yan yana `yer1`): bir sonrakinin yeri `hzIst`: iki tampon aynı dilime düşmesin
    (aralık 1 mm + en çok 0,0125 cm). Kayan nokta için +0,0001 (LUCIELLE apoletleri 0,05'lik dilimle ikinci sütuna taşıyordu).
  - `hzEnSik`: kenarlar arası gerçek uzaklık denetimi (`yan`) yalnız kutuları ayrık yan komşulara değil, altta olmayan bütün komşulara
    (iç içe kıvrımlar); sınır 0,1 − 0,0001 (önce 0,098). Sütunlarda ve hafıza dizişinde çevrilmiş şekil `hzTp` ile saklanır.
  - Sonuç (aynı 955 bölüm): 1 mm'den yakın çift 6.482 → 0 (sıkıştırmadan önce de sonra da); toplam boy 37.184 → 37.197 cm (+%0,03;
    380 bölüm aynı, ortanca +0,02 cm; 8 bölüm 0,5 cm'den çok uzun: ULIFI 1. bölüm +13,3, RYKKA 4. +5,6, eski dizişleri ancak 1 mm'nin
    altına inerek sığıyordu; 9 bölüm 0,5 cm'den çok kısa: EHLINE −19,8, WIETA −7,1); ortalama boş en 16,70 → 16,76 cm; süre ortalama
    167 → 169 ms, en çok 2,1 → 1,6 sn. Kullanıcının kendi boylarına göre önce %4,44, şimdi %4,48 uzun.
  - Denendi: `/home/claude/c2/olc.js` (URT ham kayıtları iş bilgisayarından salt okunarak, `C:\AsortiAraci\hizar_analiz\urt_ham.jsonl`);
    t_hizar 12/12, t_hafiza 16/16, t_tire 17/17, t_ek 4/4 (t_gelismis eski kartlı ana sayfayı arıyor, değişiklikten önce de geçmiyordu).
    `kontrol.py` tamam (bozulmuş paketi yakaladığı da denendi).

- 2026-12-22 (Eleman sohbeti): **Eleman 3.14.0**, ana sayfa önceki kartlı haline döndü. Kullanıcı: "arayüzü değiştirmiştik … bu uygulamanın
  açılışı daha pratik olması için bir önceki açılış ekranına geri dönmek istiyorum".
  - `kabuk_yap.py` 3.11.6'daki haline alındı (3.12.0 – 3.12.4'ün 3B seçim ekranı bölümleri çıktı); üretilen `Eleman/uygulama.html`
    3.11.6'nınkiyle bayt bayt aynı. O tarihten beri kabukta başka değişiklik yoktu; 3.13.0 ve 3.13.1 Asorti sayfasında, duruyor.
  - `Eleman/sistem/secim/` (5,4 MB: sahne paketi ve video) programdan çıktı; kaynağı `kaynak/secim`'de, derlenmişi v3.13.1'de.
    Güncelleme eski dosyaları silmediği için kurulu bilgisayarlarda `sistem\secim` kalır (kullanılmaz; 3.13.1'e geri dönülürse gerekir).
  - Pencere artık sahnenin ilk karesini beklemez (en çok 2,5 sn'ydi), yalnız yazı tipini (en çok 0,8 sn).
  - `kontrol.py`: 3B ekran yalnız `Eleman/sistem/secim` varsa denetlenir.
  - Denendi: `t_ana` 8/8 (iki kart, tek tık, Ctrl+1/2/3, yenileme, koyu görünüm, 3B ekrandan istek yok), `t_gelismis` 11/11 (kartlı ana
    sayfa dönünce yine geçiyor), `t_hizar` 12/12, `t_hafiza` 16/16, `t_tire` 17/17, `t_ek` 4/4, `kontrol.py`.

- 2026-12-22 (Eleman sohbeti, kullanıcının isteğiyle AA'da): **Eleman 3.15.0**, otomatik hızar dizme kaldırıldı; ana asortide OTOPASTAL'sız pastal.
  - Kullanıcı: "otomatik hızar çizme mantıgını tamamen kaldıralım onu öğretmek çok çok olacak. ben kendim çizmekle devam edicem". Çıkanlar:
    yerleşim motoru ve önizleme (`hz*`), hızar hafızası (`hzh*`, 20 dakikada bir arka planda okuma), Clipper2 (sayfadaki betik ve
    `kaynak/clipper2`), sunucuda `/pastal-veri`, `/hizar-liste`, `/hizar-hafiza` (`MextBolumu`, `PastalEkleri`, `PastalCizgileri`).
    3.10.0 – 3.13.1 kayıtları geçmiş olarak duruyor; kod v3.14.0 etiketinde. Hızar otomatik dizme, video ile öğretme ve hatalı kumaş
    işleri listeden çıktı; kullanıcı istemeden yeniden açma.
  - Kalanlar: hızar asorti tablosu, "Gerber'de pastalını oluştur" (boş pastal), "Gerber'den boy ve verimi al" (3.9.6'daki halleri).
  - Kurulu bilgisayarda `hizar_hafiza.json`, `hizar_hafiza.onceki.json` artık kullanılmaz (güncelleme silmez).
  - Kullanıcı: "bazen bu asortide pastal yerleşiminde kendi elimle bir şeyler yapmam gerekiyor ama otopastala göndermeden pastallar
    oluşmuyor. sadece pastalları oluşturma butonu da olsun". Ana Gerber bölümüne "Sadece pastalları oluştur" (`gSend(null,1)`) ve
    "Gerber'den boy ve verimi al" (`gOku`, önceden yalnız OTOPASTAL'sız kurulumda) eklendi. `gBuild(bos)`: bütün pastallar
    `# kuyruksuz:`, `# kopya:` yok; bu asortinin yerleşmiş deneme pastalları (`info.gAs`) varsa `# temizle-deneme` yazılmaz ve `gAs`
    kalır (sonra Gerber'e gönder yine kopyalar). `gJob.bos`: aynı ad varken üzerine yaz / yeni ad da OTOPASTAL'sız sürer. Köprüde
    değişiklik yok (ek tablolardaki yolun aynısı: amsubmit MED, kuyruğa eklenmez).
  - Denendi: `t_pastal` 20/20 (yeni; iki gönderme yolu, aynı ad, okuma, hızar tablosu, arka planda okuma yok), `t_kayitlar` (kullanıcının 73
    kayıtlı işi 3.14.0 ile aynı açılıyor, 27'si hızar tablolu), `t_ana` 8/8, `t_gelismis` 11/11, `t_ek` 4/4, `t_tire` 17/17; `/pastal`
    okuması 189 gerçek kayıtta eskisiyle aynı (C# 5 derlemesiyle); tanımsız ad yok (eslint).

- 2026-12-24 (Ölçü sohbeti): **Eleman 3.16.0**, kağıdı okuyan bölüm baştan yazıldı. Kullanıcı (BEANTINE kağıdı yanlış okununca): "farklı
  bir öt geldiğinde okuyamıyor. uygulamanın kafasına tek bir ölçü tablosu şekli var. ölçü tablosu nasıl olursa olsun önce baksın bu ölçü
  tablosu nasılmış bakan bir zeka olsun. ezbere tabloyu yerleştiren bir şey istemiyorum."
  - Eski yol (`sayfaOku`: Tesseract + `analyse()`, tek "M" sütunu varsayan) yalnız yedek: motor açılamazsa (dosyası eksik) çalışır.
  - Motor: PP-OCRv6 small (PaddleOCR, Apache 2.0) yazı bulma + okuma, onnxruntime-web (MIT) ile tarayıcının içinde; internet, servis yok.
    Okuma modelinin son katmanı 18.710 harften 182'ye (Latin, Türkçe, Almanca, rakam) indirildi, ağırlıklar float16 (`model_yap.py`).
    Arka plan işçileri: çekirdek − 1, en çok 3; 90 sn boşta kalınca kapanır (3 işçi ~650 MB). Paket ~13 MB büyüdü (zip).
  - `tablo.js`: zemin/mürekkep haritası (siyah baskı, mavi/kırmızı kalem), çizgi izleme (eğri, eğik kağıt), satır ve sütunlar, sütunların
    rolü (ad, Türkçesi, kod, tolerans, seri, beden, "at sample / required", RECEIVED / SPEC), başlık ve bedenler (soluk başlık yeniden
    okunur), numune sütunu (boyalı → yazı "Measurements M" → tik'lenmiş sütun → M/38), kutular (tik'in, düzeltmenin altındaki baskı renkli
    mürekkep silinip yeniden okunur; adaylar arasından bedenler boyunca tutarlı dizi seçilir, uymayan boş bırakılır), adlar solda ya da
    sağda, yan duran tablo (adlar üstte), sayfada birden çok tablo, iki dilli adlar, el yazısı (eski tablolardaki ~1270 Türkçe ad CTC ile sınanır).
  - `kagit.js`: yön (ters yazıda okuma güveni düşer), eğrilik, model/kumaş (etiket + değer, etiketsiz kumaş, tek başına duran ad),
    satırlar. El yazısı: ad sözlükte kesinse sözlük kalır; yeni ya da benzerine eşlenen adda el yazısı belirler (sarı, `r.elden`).
    Hiçbir bedende ölçüsü olmayan satır tabloya alınmaz, sayısı durum satırında söylenir.
  - `r.kag={beden:[ölçü, şüpheli, x0, x1]}`: kağıttaki bütün bedenler. Excel'e yalnız numune bedeni yazılır (25 Kasım kararı aynı); beden
    düğmesine basınca ölçüler ve satır görüntüleri o sütundan gelir (`kagGecis`, `kagResim`). Numune bedeni şablonun dizisinde yoksa
    (kağıt 36 38 40…) dizi kağıttan alınır (`SZ.kag`; yeni kağıtta şablona döner). Kağıt panelinde okunan kutu işaretli (`.kpHucre`).
  - Sözlük: ölçü + "nasıl ölçüldüğü" (CHEST WIDTH 2 CM BELOW ARMHOLE) ölçünün kendisine, BICEP, HEM SWEEP, X FRONT… bilinen karşılığına
    sarı öneri (`olcuBasi`, `ES_OLCU`); CB LENGTH = ARKA ORTADAN BOY; "100% COTTON, SLUB" kısalmıyor.
  - Denendi: BEANTINE (16 satır × 7 beden, 112 ölçünün hepsi doğru), 23 üretim sayfası (9 müşteri; baskı ölçüleri tik ve düzeltmelerin
    altından), JARA, INSKAI, 5 eski yapay kağıt, 9 yeni yapay düzen (çizgisiz, adlar sağda, Almanca numaralı, yan duran, çift ölçülü, iki
    tablo, tek sütun liste, kodlu, zebra), ters / yan / eğik kopyalar, çok sayfalı PDF, model ya da işçi dosyası yokken eski yola düşme.
    Deneme araçları: `/home/claude/is_olcu` (`hz.py` önbellekteki okumalarla, `sen.py`, `son_deneme.py`). Müşteri kağıtları depoya girmez.
  - Bilinen sınır: siyah kalemle üstü kapatılmış sayı boş kalır; elle yazılan sayılar okunur ama hep sarı.

- 2026-12-24 (Ölçü sohbeti): **Eleman 3.16.1**, aynı adda dosya varken yeni adla kaydetme. Kullanıcı: "öt da aynı klasörde aynı isimle
  baska dosya varsa sadece üstüne yazmasın baska seçenekte olsun".
  - `adSor` (src.html): "X.xlsx zaten var" penceresinde ad kutusu (ilk boş ad "X (2)"; eki seçili gelir, doğrudan "-V2" yazılabilir) ve
    Vazgeç / Üzerine yaz / Yeni adla kaydet. Yazılan ad da varsa yeniden sorar. Yeni adla kaydedilince ad kutusu o ada geçer, sonraki
    kayıt da o dosyaya gider.
  - Öndeki (yeşil) düğme: dosya bu tablonun kendi kaydıysa ya da tablo o dosyadan açıldıysa "Üzerine yaz"; başka dosyaysa ya da sonradan
    değiştirildiyse (Excel'de elle düzeltilmiş olabilir) "Yeni adla kaydet". Bunu `SON_KAYIT` (müşteri, ad, tarih, klasör) bilir; taslakla saklanır.
  - Dosya Excel'de açıksa yalnız uyarı yazısı yerine aynı pencere: Vazgeç / Tekrar dene / Yeni adla kaydet.
  - `SunucuOlcu.cs`: `var` ve `kilitli` cevaplarında `yeni` (ilk boş ad), `var` ve `ok` cevaplarında `tarih` (son değişiklik, ms). Sayfa
    bunlar olmadan da (eski exe) çalışır. Klasöre yazma izni yoksa artık "Excel'de açık" denmiyor.
  - Ölçüsü kağıtta hiç yazmayan satırın tabloya alınmaması (3.16.0) yerinde: ortak klasördeki son 700 tablonun gerçek olanlarında böyle
    satır 1000'de 1 (yalnız okundu, bir şey yazılmadı).
  - Denendi: C# sunucusu mono ile (`mcs -langversion:5`) gerçekten çalıştırılıp sayfa ona karşı (24 durum: yeni dosya, kendi dosyası, başka
    dosya, sonradan değişmiş, yazılan ad da var, boş / aynı / geçersiz ad, Excel'de açık, eski exe, taslaktan ve Excel'den açılan) ve
    tarayıcı dalı; koyu görünüm, dar pencere.
  - **Dikkat (deneme yaparken):** exe sunucusu programın içindeki gerçek hafıza anahtarını verir; sayfa deneme kaydını ortak hafızaya
    göndermeye kalkar. Denemede `api.github.com` ve `/olcu/anahtar` mutlaka kapatılmalı (bu sefer istekler 401 döndü, hafızaya bir şey girmedi).

- 2026-12-25 (Eleman sohbeti): **Eleman 3.16.2**, "bu klasörde … modeli yok" yazısı canlı. Kullanıcı (ekran görüntüsü: model Gerber'de duruyor,
  denemeler çizilmiş, yazı hâlâ kırmızı): "bu hatayı daha önceden de yaptı ama bu sefer kalıpları çizdi ama yine hata gösteriyor. bu
  kalıpların ismi az önce değişti ama pastal oluşturma işleminden önce değişti. … bulalım ve düzeltelim". 3.9.4'teki sebep başkaydı (tireyle
  biten ad).
  - Sebep: sayfa klasör / model listesini (`kopru\alanlar.json`) yalnız açılırken bir kez okuyordu. Köprü dosyayı 2 dakikada bir yazar ama ilk
    yazışı Eleman açıldıktan birkaç saniye sonradır; sayfa o an dosyadaki bir önceki günün listesini okuyordu. Kullanıcı modelin adını 09:33'te
    değiştirmiş (model.ctl'de eski ad silinmiş kayıt olarak duruyor), Eleman'ı 09:53'te açmış; liste önceki günden kaldığı için sayfa gün
    boyu "yok" dedi. Pastallar çizildi çünkü köprü listeye bakmaz. Eski sürümle aynısı kuruldu (`t70_eski.py`): yazı kalıyor, kumaş ve
    parça hapları gelmiyor, göndermeden önce boşuna soruyor.
  - Uygulama (Sunucu.cs): yeni `/modeller?ad=A|B[&alan=X]`: bütün klasörlerin model adları o anda model.ctl'lerden (cp1254, silinmişler hariç; son
    kullanılan klasör başta). `ad`'daki modeller nesne gelir: `kumas` (harfler) ve `z` (son kayıt zamanı, kayıtta +30). Değişmeyen model.ctl
    (boyut + zaman) bellekten; `alan` verilirse o klasör dosyasından. ~10.000 model: ilk 60 ms, sonra 5 ms (mono). `Oku`'nun parça okuyan kısmı
    `Parcalar` oldu (ikisi de kullanır; eski ve yeni cevap aynı).
  - Sayfa: `gAlanYukle(alan)` `/modeller`'i, yoksa (eski yol) alanlar.json'u okur. `gAlanBak`: sayfa ekrandayken 6-8 sn'de bir, sayfaya dönünce /
    tıklayınca, model adı değişince; arka plandaki sayfa sormaz. Göndermeden önce (`gSend`, `xSend`, `araBasla`, `gOrder`) hep yeniden okunur.
    Değişiklik varsa (`gAlanIm`) yazı, klasör listesi, kumaş ve parça hapları tazelenir (`gBzHazir`); model Gerber'de yeniden kaydedilince de.
  - Yan bulgu, düzeltildi: açılışta süren işi izlemeye devam eden satır hiç çalışmıyordu (`araCiz` daha tanımlanmamış `info`'ya bakıp hata
    veriyordu). İş, sayfa kapalıyken bittiyse yeniden açılınca "yerleştiriyor"da kalıyor, sayfa meşgul sayılıyordu. Artık sayfa kaldığı yerden
    açıldıktan sonra `gPoll` başlar (önce başlarsa kayıttaki `meas` sonucu ezerdi).
  - Köprü değişmedi (alanlar.json'u yazmaya devam eder: eski yol için).
  - Denendi: bu sefer sahte sunucu yerine gerçek C# sunucusu (mono, `mcs -langversion:5`) + sahte Gerber deposu (`depo.py`: gerçek kayıt düzeni) +
    sahte köprü + Chrome (`/home/claude/test/t70.py`, `t71.py`, `t72.py`): ad sabah değişmiş; açıkken değişen, geri değişen, silinen, tireyle
    kaydedilen model; parça eklenmesi; bayat listeyle gönderme (soru yok), model gerçekten yokken gönderme (soruyor); en verimli, ek tablo,
    alt-üst, yönlü, panolu, çizgili; `/modeller`'siz eski yol; arka planda istek yok; süren iş. Kullanıcının 166 klasöründeki 9702 modelde (yalnız
    okundu) yeni okuma köprünün listesiyle aynı; tek fark Türkçe harfler, köprü onları yanlış çeviriyordu. `kontrol.py` tamam.

- 2026-12-30 (Claude Code, iş bilgisayarında): **Eleman 3.16.3**, "durum dosyasi yazilamadi (2 sn boyunca kullanimdaydi)" hatasının asıl sebebi.
  - Sebep: `IsBasla`'da deneme öneklerini çıkaran satır (3.9.4) `$k` değişkenine model adını yazıyordu. PowerShell büyük / küçük harf ayırmaz:
    `$k` ile köprü klasörünü tutan `$K` aynı değişkendir. O andan `IsBasla` bitene kadar `Durum` ve `IsKapat` olmayan bir klasöre yazmaya
    çalışıyordu. Dosyayı tutan başka program yoktu; 3.10.3'ün yeniden denemesi işi kurtarıyor ama sebebi gidermiyordu.
  - Kayıtlar: 15-29 Aralık'ta temizliğe ulaşan (`# temizle-deneme:evet`) 12 işin 12'sinde var, ötekilerin (21) hiçbirinde yok.
  - Düzeltme: değişkenin adı `$kokAd`. `kopru.ps1`'e yeni `$k` ekleme (`ReadQueue`'daki döngü kendi içinde kaldığı için zararsız).
  - Denendi: `IsBasla` gerçek koddan alınıp ayrı klasörde, taklit Gerber programlarıyla çalıştırıldı (Windows PowerShell 5.1): normal, kopyalı,
    Gerber'in almadığı, tireyle biten, uzun adlı model, temizliksiz. Eski köprü 5'inde hata verip 5-8 sn bekliyor; yenisi altısında da temiz,
    en çok 0,6 sn; silinen deneme sayıları aynı. Gerçek Gerber'e gönderimle denenmedi.
  - İkinci etkisi (devir notundan, kodda doğrulandı): bütün pastallar denemelerden kopyalandıysa `IsKapat` da bozuk `$K` ile çağrılıyor, `tasinacak`'a
    yanlış hedef giriyordu. Yeniden denemeler tutmuyor, dosya program yeniden açılana kadar `isleniyor\`'da kalıyordu; o sürede güncelleme ve geri dönüş
    "süren iş var" diye reddediliyor, Batch kendiliğinden kapanmıyordu. 3.10.3 kaydındaki "başka bir programda açıktı" teşhisi yanlıştı, o günkü
    "Güncelle" sorunu da bu hatadandı. 3.10.3'ün yeniden denemesi yine işe yarar, kalsın.
- 2026-12-30: **Windows'ta geliştirme** (devir notundan; örnek dosyalarda denetlendi). Depoda `core.autocrlf` kapalı olmalı, yoksa `kontrol.py` üretilen
  sayfaları farklı bulur. Dosyaların biçimi korunur: BOM + CRLF `sistem/uygulama/*.cs`; BOM + LF `bul.ps1`, `tara.ps1`, `sunucu.ps1`, `Kurulum.ps1`,
  `OKU_BENI.txt`; BOM'suz LF sayfalar, `.py`, `.js`, `.json`, `.md`, `kopru.ps1`, `ortak.ps1`; BOM'suz CRLF `kuyruga_ekle.ps1`, `kuyruktan_sil.ps1`,
  `acilis.cs`, `Kurulum.bat`. BOM'suz `.ps1` dosyalarına Türkçe harf yazılmaz (PowerShell 5.1 cp1254 okur).

- 2026-12-30, kullanıcının kararları: "En verimli asorti" **verime göre** seçmeye devam eder (toplam kumaşa göre sıralama istenmedi); OTOPASTAL süresi
  pastal başına **1 dakika** kalır. Yeniden önerilmez.

## Sıradaki işler
0. **Sürüm arşivi = GitHub Releases.** 32 sürüm (ilk-deneme, v1.0.0–v1.1.22, v2.0.0–v2.0.4) bir kerelik GitHub Actions işiyle
   taşındı, `surum-v*`, `arsiv`, `surum-test` dalları silindi (dallar: eleman, main, exe-deneme). Bu oturumlardan etiket ve
   Release oluşturulamıyor (git vekili etiket itmeye 403, API Release yazmaya izin vermiyor); işi Actions yapar:
   `.github/workflows/surum.yml` main'de `Eleman/surum.json` değişince `v<sürüm>` Release'ini kendisi ekler
   (9 Kasım 2026'dan beri çalışıyor: Eleman v3.2.0).
   Kurulum, Releases zip'inin klasör adındaki sürüm numarasını (eleman-1.1.22) dal sanmaz.
0. ✓ 9 Kasım 2026: depoda program klasörü `Eleman/` (3.2.0 güncelleyici ve kurulum iki adı da tanır). Kullanıcı
   "her şey tamamen Eleman olsun" dedi; bilgisayardaki kurulum klasörü `C:\AsortiAraci` ve `AsortiAraci.exe` adı yine aynı
   (Gerber bağlantısı, WebView2 profili; yukarıda "Değişmeyecekler"), görünen her yer Eleman.

1. ✓ Müşteri şablonları gizli `eleman-hafiza` deposunda: `olcu-tablosu/veri/sablonlar.json` (2026-11-06, 7 müşteri).
   Eleman ilk açılışta `anahtar.txt` ile oradan indirip `olcu_sablonlar.json` olarak saklar, 6 saatte bir arka planda tazeler
   (SunucuOlcu.cs: OlcuSablonIndir). Bu klasör çalışan Ölçü Tablosu'nun okuduğu `olcu-tablosu/sablonlar/` değildir, ona karışmaz.
   Claude'un GitHub uygulaması artık `eleman-hafiza`'ya da erişebiliyor.
2. ✓ Masaüstü kısayolunun adı ve simgesi "Eleman" (kurulum ve güncelleme).
3. ✓ (3.2.5) Ölçü: birden çok sekme açıkken eşitleme sırayla, kayıtlar kimlikli (çift sayım yok).
4. ⚙ menüsünde Ölçü'nün ayarları (şimdilik düğme Ölçü'nün kendi ayar penceresini açıyor).
5. ✓ 9 Kasım 2026: kullanıcı "programı tamamen Eleman'a çevirelim" dedi; 3.2.0 main'e geçti, iş bilgisayarı güncellemeyle Eleman'a geçer.
6. El yazısı okuma modeli: 3.16.0'da Türkçe ölçü adları sözlükle sınanarak okunuyor; ayrı model gerekirse aşağıdaki plan. Örnek azdı: 19 Kasım 2026'da defterde 2 örnek;
   3.3.3'ten beri düzeltilen sayılar da giriyor. Kullanıcıya söylenen: ~300 örnek birikince ilk okuyucu kurulur (Tesseract'ı
   defterdeki satır/hücre görüntüleriyle ince ayar ya da rakam için küçük model; sözlük ve tipik ölçü aralığıyla birlikte),
   sonra örnek arttıkça iyileşir. Sayıyı `eleman-hafiza` → `olcu-tablosu/el_yazisi/` altından say.
