# Clipper2 (hızar motorunda parçanın bafır payı): kaynaktan Asorti sayfasına gömülen paketi üretir.
#
#   cd kaynak/secim && npm ci            (bir kez; esbuild oradan kullanılır)
#   python3 kaynak/clipper2/derle.py     (kaynak/clipper2 değişince)
#
# Üretilen (ELLE DEĞİŞTİRİLMEZ, kontrol.py denetler): Eleman/asorti_araci.html içindeki Clipper2 <script>'i
# ("<script>/* Clipper2" ile başlar, "/* C2-SON */</script>" ile biter). Sayfanın geri kalanına dokunulmaz.
import argparse, hashlib, os, shutil, subprocess, sys, tempfile

BURASI = os.path.dirname(os.path.abspath(__file__))
KOK = os.path.normpath(os.path.join(BURASI, "..", ".."))
SAYFA = os.path.join(KOK, "Eleman", "asorti_araci.html")
BAS, SON = "<script>/* Clipper2", "/* C2-SON */</script>\n"


def ozet():
    """kaynağın özeti (kontrol.py aynısını hesaplar)"""
    h = hashlib.sha256()
    for ad in ["giris.ts", "LICENSE", "package.json"] + ["src/" + a for a in sorted(os.listdir(os.path.join(BURASI, "src")))]:
        h.update(ad.encode() + b"\0" + open(os.path.join(BURASI, ad), "rb").read().replace(b"\r\n", b"\n"))
    return h.hexdigest()[:16]


def esbuild():
    for yer in (os.path.join(BURASI, "node_modules"), os.path.join(KOK, "kaynak", "secim", "node_modules")):
        e = os.path.join(yer, "esbuild", "bin", "esbuild")
        if os.path.exists(e):
            return e
    return shutil.which("esbuild")


def blok():
    esb = esbuild()
    if not esb:
        sys.exit("esbuild yok: önce  cd kaynak/secim && npm ci")
    with tempfile.TemporaryDirectory() as t:
        c = os.path.join(t, "c2.js")
        r = subprocess.run([esb, os.path.join(BURASI, "giris.ts"), "--bundle", "--format=iife", "--global-name=C2", "--minify",
                            "--target=es2019", "--legal-comments=none", "--charset=utf8", "--log-level=warning", "--outfile=" + c],
                           cwd=BURASI, capture_output=True, text=True)
        if r.returncode != 0:
            sys.exit("esbuild:\n" + r.stderr)
        kod = open(c, encoding="utf-8").read().strip()
    lis = open(os.path.join(BURASI, "LICENSE"), encoding="utf-8").read().replace("\r\n", "\n").strip()
    return (BAS + " (clipper2-ts 3.0.1, yalnız büyütme): hızar motorunda parçaların 0,05 cm'lik bafır payı.\n"
            "Kaynağı depoda: kaynak/clipper2 (OKU.txt). Üretildi: kaynak/clipper2/derle.py, kaynak özeti " + ozet() + ". Elle değiştirme.\n"
            "Copyright Angus Johnson 2010-2025. https://www.angusj.com\n" + lis + " */\n/* C2 */" + kod + SON)


def yerlestir(sayfa, b):
    i = sayfa.find(BAS)
    if i >= 0:
        j = sayfa.index(SON, i) + len(SON)
        return sayfa[:i] + b + sayfa[j:]
    k = sayfa.index("<script>\n")   # ilk kez: sayfanın asıl betiğinden önce
    return sayfa[:k] + b + sayfa[k:]


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--cikti", default=SAYFA, help="yazılacak sayfa (kontrol.py geçici bir kopya verir)")
    g = a.parse_args()
    s = open(SAYFA, encoding="utf-8", newline="").read()
    b = blok()
    open(g.cikti, "w", encoding="utf-8", newline="").write(yerlestir(s, b))
    print("Clipper2:", g.cikti, "paket", len(b.encode("utf-8")), "bayt, kaynak özeti", ozet())


if __name__ == "__main__":
    main()
