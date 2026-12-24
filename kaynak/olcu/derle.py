# Ölçü Tablosu Aracı: kaynaktan tek dosyalık programı üretir.
#
#   python kaynak/olcu/derle.py
#       -> Eleman/olcu_tablosu_araci.html  (Eleman içindeki hali: anahtarsız, müşteri şablonları gömülü değil;
#          şablonlar Eleman'da gizli ortak hafızadan / kurulumdaki yerel dosyadan gelir)
#
#   python kaynak/olcu/derle.py --sablonlar <gizli/sablonlar.json> --anahtar <github_pat_...> --cikti <yol>
#       -> tarayıcıda tek başına çalışan hali (şablonlar ve anahtar içinde). BU DOSYA GITHUB'A KONMAZ.
#
# Kurallar: anahtar (github_pat_...) ve müşteri şablonları (sablonlar.json) herkese açık bu depoya asla girmez.
import base64, os, sys

D = os.path.dirname(os.path.abspath(__file__))
KOK = os.path.normpath(os.path.join(D, "..", ".."))
# program klasörü: Eleman (eski adı AsortiAraci; depoda ad değişince ikisi de çalışsın)
PROG = os.path.join(KOK, "Eleman") if os.path.isdir(os.path.join(KOK, "Eleman")) else os.path.join(KOK, "AsortiAraci")
SISTEM = os.path.join(PROG, "sistem")


def arg(ad, varsayilan=None):
    if ad in sys.argv:
        return sys.argv[sys.argv.index(ad) + 1].strip()
    return varsayilan


v = lambda f: open(os.path.join(D, "veri", f), encoding="utf-8").read()
b64 = lambda p: base64.b64encode(open(p, "rb").read()).decode()

s = open(os.path.join(D, "src.html"), encoding="utf-8").read()
s = s.replace("/*__DICT__*/null", v("dict.json")).replace("/*__TYP__*/null", v("tipik_olculer.json"))
s = s.replace("/*__GLOSS__*/null", v("sozluk.json"))
s = s.replace("/*__TREN__*/null", v("tr_en.json"))   # Türkçe → İngilizce öneri (eski tablolardan, tr_en_yap.py)
# kağıdı okuyan betikler (okuyucu/): motorun sayfa tarafı, tabloyu anlama, satırları kurma. Motorun kendisi (işçi, modeller)
# sistem/olcu/lib/ocr klasöründe; okuyucu.js oraya olduğu gibi kopyalanır (kontrol.py aynı olduklarına bakar)
ok = lambda f: open(os.path.join(D, "okuyucu", f), encoding="utf-8").read()
s = s.replace("/*__OKUYUCU__*/", ok("oku.js").replace("/*__HARF__*/null", ok("harfler.json").strip()) + ok("tablo.js") + ok("kagit.js"))
if not arg("--cikti"):   # kontrol.py ve deneme çıktıları depodaki dosyalara dokunmaz
    with open(os.path.join(SISTEM, "olcu", "lib", "ocr", "okuyucu.js"), "w", encoding="utf-8", newline="\n") as f:
        f.write(ok("okuyucu.js"))
s = s.replace("/*__INTER1__*/", b64(os.path.join(SISTEM, "inter-latin.woff2")))
s = s.replace("/*__INTER2__*/", b64(os.path.join(SISTEM, "inter-latin-ext.woff2")))
sab = arg("--sablonlar")
if sab:
    s = s.replace("/*__TPLS__*/null", open(sab, encoding="utf-8").read())
for k in ["/*__DICT__*/", "/*__TYP__*/", "/*__GLOSS__*/", "/*__TREN__*/", "/*__INTER1__*/", "/*__INTER2__*/", "/*__OKUYUCU__*/", "/*__HARF__*/"]:
    assert k not in s, k
assert s.count("/*__TOKEN__*/") == 1
anahtar = arg("--anahtar")
if anahtar:
    s = s.replace("/*__TOKEN__*/", anahtar)
cikti = arg("--cikti", os.path.join(PROG, "olcu_tablosu_araci.html"))
if (anahtar or sab) and os.path.normpath(os.path.dirname(os.path.abspath(cikti))).startswith(KOK):
    sys.exit("Anahtarlı ya da şablonlu hali depo klasörüne yazılmaz (herkese açık). --cikti ile depo dışına ver.")
open(cikti, "w", encoding="utf-8", newline="\n").write(s)
print(cikti, len(s))
