# Eleman - yayından önce denetim (main'e itmeden önce çalıştır):  python3 kaynak/kontrol.py
#
# Üç sohbet (Asorti, Ölçü, Eleman) aynı depoya yazıyor. Bu dosyalar elle değil, kaynağından üretilir:
#   Eleman/uygulama.html           <- kaynak/eleman/asorti_kabugu.html + kaynak/eleman/kabuk_yap.py
#   Eleman/olcu_tablosu_araci.html <- kaynak/olcu/src.html + kaynak/olcu/derle.py
#   Eleman/sistem/secim/           <- kaynak/secim (3B seçim ekranı). 3.14.0'da programdan çıktı; klasör geri konursa denetlenir.
# Üretilen dosya elle düzeltilirse, bir sonraki üretimde o düzeltme sessizce kaybolur (Kasım 2026'da iki kez oldu:
# Ölçü sekmesinin ışığı / "Gönderiliyor…" düzeltmesi yalnız uygulama.html'de, kaldırılan bir açıklama yalnız
# olcu_tablosu_araci.html'de kalmıştı). Bu betik ikisini yeniden üretip depodakiyle karşılaştırır, sürüm numaralarına
# ve sayfaların JavaScript'ine de bakar. Hiçbir dosyayı değiştirmez.
import json, os, re, shutil, subprocess, sys, tempfile

KOK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
PROG = os.path.join(KOK, "Eleman") if os.path.isdir(os.path.join(KOK, "Eleman")) else os.path.join(KOK, "AsortiAraci")
hata = []


def uret(betik, args):
    r = subprocess.run([sys.executable, os.path.join(KOK, betik)] + args, cwd=KOK, capture_output=True, text=True)
    if r.returncode != 0:
        hata.append(betik + " çalışmadı:\n" + (r.stderr or r.stdout)[-800:])
        return False
    return True


def ayni(a, b, ad, nasil):
    if not os.path.exists(a):
        return
    if open(a, "rb").read() != open(b, "rb").read():
        hata.append(ad + " kaynağından üretilenle aynı değil. Üretilen dosya elle değiştirilmiş olabilir: değişikliği " + nasil
                    + " içine taşı, sonra yeniden üret (yoksa bir sonraki üretimde kaybolur).")


tmp = tempfile.mkdtemp(prefix="eleman_kontrol_")
try:
    # 1) kabuk
    k = os.path.join(tmp, "uygulama.html")
    if uret(os.path.join("kaynak", "eleman", "kabuk_yap.py"), [os.path.join("kaynak", "eleman", "asorti_kabugu.html"), k]):
        ayni(k, os.path.join(PROG, "uygulama.html"), "Eleman/uygulama.html", "kaynak/eleman/kabuk_yap.py ya da asorti_kabugu.html")
    # 2) Ölçü Tablosu (anahtarsız, şablonsuz: depodaki hali)
    o = os.path.join(tmp, "olcu_tablosu_araci.html")
    if uret(os.path.join("kaynak", "olcu", "derle.py"), ["--cikti", o]):
        ayni(o, os.path.join(PROG, "olcu_tablosu_araci.html"), "Eleman/olcu_tablosu_araci.html", "kaynak/olcu/src.html ya da kaynak/olcu/okuyucu/")
    # 2a) Ölçü Tablosu'nun okuma motoru: işçi kaynağıyla aynı, modeller ve motor dosyaları yerinde (biri eksikse kağıt eski yolla okunur)
    lo = os.path.join(PROG, "sistem", "olcu", "lib", "ocr")
    ayni(os.path.join(KOK, "kaynak", "olcu", "okuyucu", "okuyucu.js"), os.path.join(lo, "okuyucu.js"), "Eleman/sistem/olcu/lib/ocr/okuyucu.js", "kaynak/olcu/okuyucu/okuyucu.js")
    for ad, enaz in (("ort.js", 50000), ("ort.wasm", 10000000), ("bul.onnx.gz", 3000000), ("oku.onnx.gz", 5000000)):
        if not os.path.exists(os.path.join(lo, ad)) or os.path.getsize(os.path.join(lo, ad)) < enaz:
            hata.append("Eleman/sistem/olcu/lib/ocr/" + ad + " yok ya da eksik (Ölçü Tablosu'nun okuma motoru).")
    # 2b) 3B seçim ekranı (3.12.0-3.13.1 arası ana sayfaydı, şimdi kullanılmıyor: yalnız Eleman/sistem/secim varsa bakılır):
    #     sayfa kaynağıyla aynı, paketin ilk satırındaki özet kaynağınkiyle aynı.
    #     kaynak/secim/node_modules varsa (npm ci) paket yeniden üretilip bayt bayt karşılaştırılır.
    sk = os.path.join(KOK, "kaynak", "secim")
    sp = os.path.join(PROG, "sistem", "secim")
    if os.path.isdir(sk) and os.path.isdir(sp):
        ayni(os.path.join(sk, "secim.html"), os.path.join(sp, "secim.html"), "Eleman/sistem/secim/secim.html", "kaynak/secim/secim.html")
        try:
            sys.path.insert(0, sk)
            sys.dont_write_bytecode = True   # kaynak klasörüne __pycache__ bırakmasın
            import derle as secim_derle
            bas = open(os.path.join(sp, "secim.js"), encoding="utf-8").readline()
            if bas != secim_derle.bas_satiri():
                hata.append("Eleman/sistem/secim/secim.js kaynağından üretilmemiş (özet farklı): kaynak/secim/secim.js değişti ama "
                            "python3 kaynak/secim/derle.py çalıştırılmadı ya da paket elle değiştirildi.")
            elif os.path.isdir(os.path.join(sk, "node_modules", "esbuild")):
                st = os.path.join(tmp, "secim")
                if uret(os.path.join("kaynak", "secim", "derle.py"), ["--cikti", st]):
                    ayni(os.path.join(st, "secim.js"), os.path.join(sp, "secim.js"), "Eleman/sistem/secim/secim.js", "kaynak/secim/secim.js")
            if not os.path.exists(os.path.join(sp, "uretim.mp4.gz")):
                hata.append("Eleman/sistem/secim/uretim.mp4.gz yok (ana sayfanın arka plan videosu).")
        except Exception as e:
            hata.append("Seçim ekranı denetlenemedi: " + str(e))
    # 3) sürüm: surum.json ile uygulamanın kendi sürümü aynı olmalı
    try:
        s = json.loads(open(os.path.join(PROG, "surum.json"), encoding="utf-8-sig").read())["surum"]
        p = open(os.path.join(PROG, "sistem", "uygulama", "Program.cs"), encoding="utf-8-sig").read()
        a = re.search(r'AssemblyVersion\("([0-9.]+)"\)', p).group(1)
        if a != s + ".0":
            hata.append("Sürüm uyuşmuyor: surum.json " + s + ", Program.cs AssemblyVersion " + a + " (ikisi birlikte artmalı).")
    except Exception as e:
        hata.append("Sürüm okunamadı: " + str(e))
    # 4) sayfaların JavaScript'i (node varsa): sözdizimi hatası olan sayfa iş bilgisayarında hiç açılmaz
    if shutil.which("node"):
        for ad in ("uygulama.html", "asorti_araci.html", "olcu_tablosu_araci.html"):
            js = "const s=require('fs').readFileSync(process.argv[1],'utf8');let n=0;for(const m of s.matchAll(/<script(?![^>]*src)[^>]*>([\\s\\S]*?)<\\/script>/g)){try{new Function(m[1])}catch(e){console.log(e.message);n++}}process.exit(n?1:0)"
            r = subprocess.run(["node", "-e", js, os.path.join(PROG, ad)], capture_output=True, text=True)
            if r.returncode != 0:
                hata.append(ad + " içinde JavaScript sözdizimi hatası: " + r.stdout.strip()[:300])
        sj = os.path.join(PROG, "sistem", "secim", "secim.js")
        if os.path.exists(sj):
            r = subprocess.run(["node", "-e", "try{new Function(require('fs').readFileSync(process.argv[1],'utf8'))}catch(e){console.log(e.message);process.exit(1)}", sj], capture_output=True, text=True)
            if r.returncode != 0:
                hata.append("sistem/secim/secim.js içinde JavaScript sözdizimi hatası: " + r.stdout.strip()[:300])
finally:
    shutil.rmtree(tmp, ignore_errors=True)

if hata:
    print("DENETİM GEÇMEDİ:\n- " + "\n- ".join(hata))
    sys.exit(1)
print("Denetim tamam: üretilen dosyalar kaynaklarıyla aynı, sürümler uyumlu, sayfalarda sözdizimi hatası yok.")
