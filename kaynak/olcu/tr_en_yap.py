# Türkçe → İngilizce öneri tablosu (kaynak/olcu/veri/tr_en.json): kullanıcının kaydettiği eski ölçü tablolarından.
#
#   python kaynak/olcu/tr_en_yap.py <tablolar.json> <sablonlar.json>
#
# tablolar.json: Ortak Ölçü Tabloları'ndaki tabloların satırları [{"f": "KLASÖR/dosya.xlsx", "t": değişme zamanı (sn),
#   "rows": [[grup, İngilizce, Türkçe], ...]}] (kullanıcının bilgisayarında yalnız okunarak çıkarılır; depoya girmez).
# sablonlar.json: gizli müşteri şablonları (yalnız müşteri adı ve dosya adı öneki için; depoya girmez).
# Çıktı: {Türkçe anahtar: [[İngilizce, sayı, {müşteri kodu: sayı}], ...]}. Müşteri adı yazılmaz, kodu (FNV-1a, 36 tabanı,
# 5 hane; sayfadaki musKod ile aynı) yazılır. Yeni tablo daha ağır sayılır (2 yılda yarıya iner).
import json, os, re, sys, collections

def kat(s):   # sayfadaki trKat ile aynı
    s = str(s or "").upper()
    for a, b in [("İ", "I"), ("Î", "I"), ("Ì", "I"), ("Í", "I"), ("Ğ", "G"), ("Ü", "U"), ("Û", "U"), ("Ù", "U"), ("Ú", "U"),
                 ("Ş", "S"), ("Ö", "O"), ("Ç", "C"), ("Â", "A"), ("À", "A"), ("Á", "A"), ("Ä", "A")]:
        s = s.replace(a, b)
    return re.sub(r"[^A-Z0-9]+", " ", s).strip()

def kod(ad):
    h = 0x811c9dc5
    for ch in kat(ad).replace(" ", ""):
        h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    a = "0123456789abcdefghijklmnopqrstuvwxyz"; s = ""
    while True:
        h, r = divmod(h, 36); s = a[r] + s
        if h == 0: break
    return s[:5]

def main(tab, sab, cikti):
    T = json.load(open(tab, encoding="utf-8")); S = json.load(open(sab, encoding="utf-8"))
    on = [(kat(t["prefix"]).replace(" ", ""), t["name"]) for t in S if t.get("prefix")]
    def musteri(f):
        ad = kat(f.split("/")[-1].rsplit(".", 1)[0]).replace(" ", ""); kl = kat(f.split("/")[0]).replace(" ", "")
        for p, n in sorted(on, key=lambda x: -len(x[0])):
            if ad.startswith(p): return n
        for t in S:
            if not t.get("prefix") and kat(t["name"]).replace(" ", "") in kl: return t["name"]
        for p, n in on:
            if kl.startswith(p[:6]): return n
        return None
    son = max(t["t"] for t in T)
    C = collections.defaultdict(lambda: collections.defaultdict(lambda: [0.0, collections.Counter()]))
    for t in T:
        m = musteri(t["f"]); k = kod(m) if m else None; w = 0.5 ** ((son - t["t"]) / (730 * 86400))
        for b, en, tr in t["rows"]:
            tk = kat(tr); en = re.sub(r"\s+", " ", str(en or "").upper()).strip()
            if not tk or not en or len(en) > 70 or not re.search("[A-Z]", en): continue
            x = C[tk][en]; x[0] += w
            if k: x[1][k] += w
    out = {}
    for tk, ens in C.items():
        L = sorted(ens.items(), key=lambda x: -x[1][0]); tut = []
        for i, (en, (n, mc)) in enumerate(L):
            ust = any(c > 0 and c == max(ens[e][1][k] for e in ens) for k, c in mc.items())
            if i < 3 or ust:
                mm = {k: round(c, 1) for k, c in mc.items() if c >= 0.5}
                tut.append([en, round(n, 1), mm] if mm else [en, round(n, 1)])
        out[tk] = tut[:6]
    s = json.dumps(out, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    open(cikti, "w", encoding="utf-8", newline="\n").write(s)
    print(cikti, len(out), "Türkçe ad,", len(s), "bayt")

if __name__ == "__main__":
    D = os.path.dirname(os.path.abspath(__file__))
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.join(D, "veri", "tr_en.json"))
