# Ölçü Tablosu okuma motoru: PP-OCRv6 küçük modellerinden (PaddleOCR, Apache 2.0) Eleman'ın kullandığı dosyaları üretir.
#
#   pip download rapidocr==3.10.1 --no-deps        (modeller bu paketin içinde: rapidocr/models/*.onnx)
#   python3 kaynak/olcu/okuyucu/model_yap.py <model klasörü>
#       -> Eleman/sistem/olcu/lib/ocr/bul.onnx.gz   yazının yerini bulan model
#       -> Eleman/sistem/olcu/lib/ocr/oku.onnx.gz   yazıyı okuyan model
#       -> kaynak/olcu/okuyucu/harfler.json          okuyan modelin harf listesi (0 = boş)
#
# Okuyan modelin son katmanı 18.710 harf (Çince, Japonca…) için; burada yalnız Latin harfleri (Türkçe, İngilizce, Almanca,
# Fransızca, İskandinav), rakamlar ve işaretler bırakılır: dosya 21 MB'tan ~6 MB'a iner, okuma hızlanır. Ağırlıklar yarım
# duyarlılıkla (float16) saklanır, yüklenirken float32'ye çevrilir (sonuç aynı).
import gzip, json, os, sys
import numpy as np
import onnx
from onnx import helper, numpy_helper, TensorProto

D = os.path.dirname(os.path.abspath(__file__))
CIKTI = os.path.normpath(os.path.join(D, "..", "..", "..", "Eleman", "sistem", "olcu", "lib", "ocr"))

HARF = ("".join(chr(c) for c in range(33, 127))
        + "ÇçĞğİıÖöŞşÜüÂâÎîÛû" + "Ääßẞ" + "ÀÁÉÈÊËÍÏÔŒÙàáéèêëíïôœùúóÓÚñÑ" + "ÅåÆæØø"
        + "½¼¾±°×÷–—‘’“”„•·…→←↔√✓✔≤≥²³€£§«»")


def kisalt(m):
    """kullanılmayan harfleri son katmandan çıkar"""
    har = [p.value for p in m.metadata_props if p.key == "character"][0].split("\n")
    tum = ["<bos>"] + har + [" "]
    w = next(t for t in m.graph.initializer if t.name == "linear_8.w_0")
    b = next(t for t in m.graph.initializer if t.name == "linear_8.b_0")
    W, B = numpy_helper.to_array(w), numpy_helper.to_array(b)
    assert W.shape[1] == len(tum) == B.shape[0], (W.shape, len(tum))
    sec, harfler = [0], [""]
    for h in dict.fromkeys(HARF):
        if h in har:
            sec.append(1 + har.index(h)); harfler.append(h)
        else:
            print("modelde yok:", h)
    sec.append(len(tum) - 1); harfler.append(" ")
    w.CopyFrom(numpy_helper.from_array(W[:, sec], w.name))
    b.CopyFrom(numpy_helper.from_array(B[sec], b.name))
    m.graph.output[0].type.tensor_type.shape.dim[2].dim_value = len(sec)
    del m.metadata_props[:]
    return harfler


def sade(m):
    """boş (Identity) düğümleri at; çıktı adını koru"""
    g = m.graph
    son = {o.name for o in g.output}
    yer = {}
    kalan = []
    for n in g.node:
        for i, a in enumerate(n.input):
            while a in yer:
                a = yer[a]
            n.input[i] = a
        if n.op_type == "Identity" and n.output[0] not in son:
            yer[n.output[0]] = n.input[0]
        else:
            kalan.append(n)
    del g.node[:]
    g.node.extend(kalan)
    del g.value_info[:]


def yarim(m):
    """float32 ağırlıkları float16 sakla, yüklenince Cast ile float32"""
    g = m.graph
    yeni = []
    for t in list(g.initializer):
        if t.data_type != TensorProto.FLOAT:
            continue
        a = numpy_helper.to_array(t)
        if a.size < 64:
            continue
        h = a.astype(np.float16)
        if not np.isfinite(h).all():
            continue
        ad = t.name
        g.initializer.remove(t)
        g.initializer.append(numpy_helper.from_array(h, ad + "_y"))
        yeni.append(helper.make_node("Cast", [ad + "_y"], [ad], to=TensorProto.FLOAT))
    dugum = yeni + list(g.node)
    del g.node[:]
    g.node.extend(dugum)


def yaz(m, ad):
    onnx.checker.check_model(m)
    os.makedirs(CIKTI, exist_ok=True)
    v = m.SerializeToString()
    p = os.path.join(CIKTI, ad)
    with open(p, "wb") as f:
        with gzip.GzipFile(filename="", mode="wb", fileobj=f, compresslevel=9, mtime=0) as z:
            z.write(v)
    print(ad, len(v), "->", os.path.getsize(p))


if __name__ == "__main__":
    kl = sys.argv[1]
    bul = onnx.load(os.path.join(kl, "PP-OCRv6_det_small.onnx"))
    sade(bul); yarim(bul); yaz(bul, "bul.onnx.gz")
    oku = onnx.load(os.path.join(kl, "PP-OCRv6_rec_small.onnx"))
    harfler = kisalt(oku)
    sade(oku); yarim(oku); yaz(oku, "oku.onnx.gz")
    json.dump(harfler, open(os.path.join(D, "harfler.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(len(harfler), "harf")
