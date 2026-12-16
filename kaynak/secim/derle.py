# Eleman ana sayfası (3B seçim ekranı): kaynaktan programın dosyalarını üretir.
#
#   cd kaynak/secim && npm ci          (bir kez: three.js ve esbuild, package.json'daki sürümlerle)
#   python3 kaynak/secim/derle.py      (kaynak/secim/secim.js ya da secim.html değişince)
#
# Üretilenler (ELLE DEĞİŞTİRİLMEZ, kontrol.py denetler):
#   Eleman/sistem/secim/secim.js    <- kaynak/secim/secim.js + three.js (tek dosya, küçültülmüş; ilk satırda kaynağın özeti)
#   Eleman/sistem/secim/secim.html  <- kaynak/secim/secim.html (aynen)
# Arka plan videosu bir kez konur (derlemede değişmez):  python3 kaynak/secim/derle.py --video uretim.mp4
#   -> Eleman/sistem/secim/uretim.mp4.gz  (programın sunucusu .mp4 vermez, .gz verir; sayfa açarken çözer)
import argparse, gzip, hashlib, json, os, shutil, subprocess, sys

BURASI = os.path.dirname(os.path.abspath(__file__))
KOK = os.path.normpath(os.path.join(BURASI, "..", ".."))
HEDEF = os.path.join(KOK, "Eleman", "sistem", "secim")


def ozet():
    """kaynağın özeti: sayfa kodu ve kullanılan sürümler (kontrol.py aynısını hesaplar)"""
    h = hashlib.sha256()
    for ad in ("secim.js", "package.json"):
        h.update(open(os.path.join(BURASI, ad), "rb").read().replace(b"\r\n", b"\n"))
    return h.hexdigest()[:16]


def bas_satiri():
    return "/* Eleman ana sayfası (3B seçim ekranı). Üretildi: kaynak/secim/derle.py, kaynak özeti " + ozet() + ". Elle değiştirme. */\n"


def paketle(cikti):
    esb = os.path.join(BURASI, "node_modules", "esbuild", "bin", "esbuild")
    if not os.path.exists(esb) or not os.path.isdir(os.path.join(BURASI, "node_modules", "three")):
        sys.exit("node_modules yok: önce  cd kaynak/secim && npm ci")
    r = subprocess.run([esb, os.path.join(BURASI, "secim.js"), "--bundle", "--format=iife", "--minify", "--target=es2022",
                        "--legal-comments=eof", "--charset=utf8", "--log-level=warning", "--outfile=" + cikti],
                       cwd=BURASI, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("esbuild:\n" + r.stderr)
    govde = open(cikti, encoding="utf-8").read()
    open(cikti, "w", encoding="utf-8", newline="\n").write(bas_satiri() + govde)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--cikti", default=HEDEF, help="üretilen dosyaların klasörü (kontrol.py geçici klasör verir)")
    a.add_argument("--video", help="arka plan videosu (mp4): sıkıştırılıp konur")
    g = a.parse_args()
    os.makedirs(g.cikti, exist_ok=True)
    paketle(os.path.join(g.cikti, "secim.js"))
    shutil.copyfile(os.path.join(BURASI, "secim.html"), os.path.join(g.cikti, "secim.html"))
    if g.video:
        with open(g.video, "rb") as f, gzip.GzipFile(os.path.join(g.cikti, "uretim.mp4.gz"), "wb", 9, mtime=0) as z:
            shutil.copyfileobj(f, z)
    print("seçim ekranı:", g.cikti, os.path.getsize(os.path.join(g.cikti, "secim.js")), "bayt")


if __name__ == "__main__":
    main()
