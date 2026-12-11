// Asorti Aracı - uygulamanın arka plandaki programı (eskiden sistem\sunucu.ps1).
// Pencerenin içindeki sayfayı ve sayfanın istediği her şeyi (Excel kaydetme, Gerber, güncelleme...) yerel adresten sunar.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Collections.Specialized;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Net;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;

namespace AsortiAraci
{
    // sunucunun pencereden istedikleri (pencere yoksa / denemede boş olabilir)
    interface IPencere
    {
        bool Acik { get; }
        void Hazir();                       // görünen sayfa ekrana çizildi
        void OneGetir();
        void Tema(string tema);             // "dark" | "light"
        string KlasorSec(string baslangic); // iptal: ""
        void Guncellendi(bool yenidenBaslat);
        void KopruDegisti(string isAdi);   // köprü bir işin durumunu yazdı: sayfa beklemeden yenilesin
    }

    sealed partial class Sunucu
    {
        public volatile Ayarlar A;
        public volatile string Id;
        public IPencere Pencere;
        public readonly Kopru Kopru = new Kopru();
        HttpListener L;
        volatile bool calisiyor;
        readonly object kilit = new object();
        public volatile bool HazirGeldi;
        bool ilkNabiz;
        Timer denetci;

        static readonly Dictionary<string, string> Tipler = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { ".html", "text/html; charset=utf-8" }, { ".js", "text/javascript; charset=utf-8" }, { ".json", "application/json; charset=utf-8" },
            { ".txt", "text/plain; charset=windows-1254" }, { ".png", "image/png" }, { ".ico", "image/x-icon" }, { ".css", "text/css; charset=utf-8" },
            { ".woff2", "font/woff2" }, { ".svg", "image/svg+xml" },
            { ".gz", "application/octet-stream" }, { ".wasm", "application/wasm" }   // Ölçü Tablosu: okuma motorunun dil dosyaları
        };

        public Sunucu()
        {
            A = Ayarlar.Oku(Yer.Kok);
            Id = YeniId();
            Kopru.Etkin = A.Gerber;
            Kopru.IsDegisti = delegate(string ad) { IPencere pn = Pencere; if (pn != null) { try { pn.KopruDegisti(ad); } catch { } } };
        }

        static string YeniId() { return Process.GetCurrentProcess().Id + "-" + DateTime.Now.Ticks; }

        // dinlemeye başlar; adres kullanılıyorsa false
        public bool Baslat()
        {
            try
            {
                L = new HttpListener();
                L.Prefixes.Add("http://localhost:" + A.Port + "/");
                L.Start();
            }
            catch (Exception ex)
            {
                Kayit.Yaz("sunucu acilamadi (" + A.Port + "): " + ex.Message);
                try { if (L != null) L.Close(); } catch { }
                L = null;
                return false;
            }
            calisiyor = true;
            Thread t = new Thread(Dinle);
            t.IsBackground = true;
            t.Name = "sunucu";
            t.Start();
            Kayit.Yaz("sunucu acildi: http://localhost:" + A.Port + "/");
            return true;
        }

        // ağır olmayan ama açılışı geciktirmesin diye pencere açıldıktan sonra yapılan işler
        public void ArkaPlanBaslat()
        {
            ThreadPool.QueueUserWorkItem(delegate
            {
                try
                {
                    Kopru.BaskaKopruleriKapat(true);
                    if (A.Gerber) Kopru.Baslat(); else Kayit.Yaz("Gerber kapali (sadece asorti): kopru baslatilmadi");
                    IlkTarama();
                }
                catch (Exception ex) { Kayit.Yaz("arka plan isleri: " + ex.Message); }
            });
            denetci = new Timer(delegate { try { Kopru.Denetle(); } catch { } }, null, 10000, 5000);
        }

        public void Durdur()
        {
            calisiyor = false;
            try { if (denetci != null) denetci.Dispose(); } catch { }
            try { if (L != null) { L.Stop(); L.Close(); } } catch { }
        }

        void Dinle()
        {
            while (calisiyor)
            {
                HttpListenerContext ctx;
                try { ctx = L.GetContext(); }
                catch { if (!calisiyor) return; Thread.Sleep(50); continue; }
                ThreadPool.QueueUserWorkItem(delegate(object o) { Isle((HttpListenerContext)o); }, ctx);
            }
        }

        // ---------- yanıt ----------
        static void Yanit(HttpListenerContext ctx, int kod, byte[] veri, string tip, string onbellek)
        {
            HttpListenerResponse r = ctx.Response;
            try
            {
                r.StatusCode = kod;
                r.Headers["Cache-Control"] = onbellek ?? "no-store";
                if (tip != null) r.ContentType = tip;
                if (veri != null)
                {
                    r.ContentLength64 = veri.Length;
                    r.OutputStream.Write(veri, 0, veri.Length);
                }
            }
            finally { try { r.OutputStream.Close(); } catch { } }
        }

        static void Yanit(HttpListenerContext ctx, int kod) { Yanit(ctx, kod, null, null, null); }

        static void JsonYanit(HttpListenerContext ctx, object o)
        {
            Yanit(ctx, 200, Dosya.Utf8.GetBytes(Json.Yaz(o)), "application/json; charset=utf-8", null);
        }

        static byte[] Govde(HttpListenerContext ctx)
        {
            using (MemoryStream ms = new MemoryStream())
            {
                ctx.Request.InputStream.CopyTo(ms);
                return ms.ToArray();
            }
        }

        // adres satırındaki ?ad=... değeri (Türkçe harfler UTF-8)
        static string Sorgu(HttpListenerContext ctx, string ad)
        {
            string raw = ctx.Request.RawUrl ?? "";
            int i = raw.IndexOf('?');
            if (i < 0) return "";
            foreach (string p in raw.Substring(i + 1).Split('&'))
            {
                int j = p.IndexOf('=');
                if (j <= 0) continue;
                try
                {
                    if (Uri.UnescapeDataString(p.Substring(0, j)) == ad) return Uri.UnescapeDataString(p.Substring(j + 1).Replace('+', ' '));
                }
                catch { }
            }
            return "";
        }

        // ---------- istekler ----------
        void Isle(HttpListenerContext ctx)
        {
            string yol = "", m = "";
            try
            {
                yol = Uri.UnescapeDataString(ctx.Request.Url.AbsolutePath).TrimStart('/');
                m = ctx.Request.HttpMethod;
                // Yalnız programın kendi sayfası: tarayıcıda açık başka bir sitenin sayfası bu adrese istek gönderemesin
                // (Excel klasörüne dosya yazdırmak, Gerber'e iş göndermek gibi). Tarayıcılar başka siteden gelen istekte
                // "Origin" başlığını o sitenin adresiyle gönderir; programın sayfası kendi adresini, betikler hiç göndermez.
                string kaynakSite = ctx.Request.Headers["Origin"];
                if (!string.IsNullOrEmpty(kaynakSite) && !string.Equals(kaynakSite, "http://localhost:" + A.Port, StringComparison.OrdinalIgnoreCase))
                {
                    Yanit(ctx, 403);
                    return;
                }
                switch (yol)
                {
                    case "nabiz": Nabiz(ctx); return;
                    case "kapaniyor": HazirGeldi = false; Yanit(ctx, 200); return;
                    case "hazir":
                        if (m != "POST") break;
                        HazirGeldi = true;
                        Yanit(ctx, 200);
                        if (Pencere != null) Pencere.Hazir();
                        return;
                    case "pencere":
                        {
                            bool ac = Pencere != null && Pencere.Acik;
                            JsonYanit(ctx, Json.H("acik", ac, "hazir", ac && HazirGeldi));
                            return;
                        }
                    case "one-getir":
                        if (m != "POST") break;
                        Yanit(ctx, 200);
                        if (Pencere != null) Pencere.OneGetir();
                        return;
                    case "ping": Yanit(ctx, 200, Dosya.Utf8.GetBytes("ok"), "text/plain", null); return;
                    case "surum":
                        {
                            IDictionary y = Surum.Yerel();
                            Ayarlar a = A;
                            JsonYanit(ctx, Json.H("surum", Json.Str(y, "surum"), "tarih", Json.Str(y, "tarih"), "gerber", a.Gerber, "otopastal", a.Otopastal, "guncelleme", a.Guncelleme.Length > 0));
                            return;
                        }
                    case "tema":
                        if (m != "POST") break;
                        {
                            string tv = Sorgu(ctx, "v");
                            if (tv == "dark" || tv == "light")
                            {
                                if (Kullanici.Al("tema") != tv) { try { Kullanici.Yaz("tema", tv); } catch { } }
                                if (Pencere != null) Pencere.Tema(tv);
                            }
                            Yanit(ctx, 200);
                            return;
                        }
                    case "konum":
                        {
                            OrderedDictionary k = IpKonum();
                            JsonYanit(ctx, k != null ? (object)k : Json.H("hata", "konum bulunamadi"));
                            return;
                        }
                    case "excel/klasor":
                        if (m != "GET") break;
                        JsonYanit(ctx, ExcelDurum());
                        return;
                    case "excel/klasor-sec":
                        if (m != "POST") break;
                        ExcelKlasorSec(ctx);
                        return;
                    case "excel/kaydet":
                        if (m != "POST") break;
                        JsonYanit(ctx, ExcelKaydet(ctx));
                        return;
                    case "excel/ac":
                        if (m != "POST") break;
                        JsonYanit(ctx, ExcelAc(ctx));
                        return;
                    case "pastal": Pastal(ctx); return;
                    case "pastal-veri": PastalVeri(ctx); return;
                    case "hizar-liste": HizarListe(ctx); return;
                    case "hizar-hafiza": HizarHafiza(ctx, m); return;
                    case "model": Model(ctx); return;
                    case "gerber-tablo": GerberTablo(ctx); return;
                    case "gerber/tara": GerberTara(ctx, m); return;
                    case "gerber/uygula":
                        if (m != "POST") break;
                        JsonYanit(ctx, GerberUygula());
                        return;
                    case "guncelleme": JsonYanit(ctx, GuncellemeVarMi(Sorgu(ctx, "taze") == "1")); return;
                    case "guncelle":
                        if (m != "POST") break;
                        GuncelleIstek(ctx);
                        return;
                    case "onceki-surum": JsonYanit(ctx, OncekiSurum()); return;
                    case "geri-don":
                        if (m != "POST") break;
                        GeriDonIstek(ctx);
                        return;
                    case "yerel-kayit": YerelKayit(ctx, m); return;
                }
                if (yol.StartsWith("olcu/") && OlcuIstek(ctx, yol, m)) return;   // Ölçü Tablosu Aracı (SunucuOlcu.cs)
                DosyaIstek(ctx, yol, m);
            }
            catch (Exception ex)
            {
                Kayit.Yaz("istek hatasi (" + m + " /" + yol + "): " + ex.Message);
                try { Yanit(ctx, 500); } catch { }
            }
        }

        void Nabiz(HttpListenerContext ctx)
        {
            if (!ilkNabiz)
            {
                ilkNabiz = true;
                try { File.Delete(Yer.Yol("kopru", "log", "acilis.txt")); } catch { }   // eski açılışın "açılıyor" işareti
            }
            Ayarlar a = A;
            JsonYanit(ctx, Json.H("kopru", Kopru.Calisiyor, "gerber", a.Gerber, "otopastal", a.Otopastal, "id", Id));
        }

        // ---------- dosyalar ve köprü klasörleri ----------
        void DosyaIstek(HttpListenerContext ctx, string yol, string m)
        {
            if (yol.Length == 0) yol = "uygulama.html";
            if (yol.Contains("..") || yol.Contains(":") || yol.Contains("\\")) { Yanit(ctx, 400); return; }
            string dosya = Path.Combine(Yer.Kok, yol.Replace('/', Path.DirectorySeparatorChar));
            if (m == "GET" || m == "HEAD")
            {
                string ext = Path.GetExtension(dosya);
                // sayfanın okuduğu yerler: kendi .html dosyaları, sistem\ ve köprü klasörü (ayarlar, kullanıcı bilgileri, sayfa yedeği verilmez)
                int bolu = yol.IndexOf('/');
                string ilk = bolu < 0 ? "" : yol.Substring(0, bolu);
                bool izinli = bolu < 0 ? ext.Equals(".html", StringComparison.OrdinalIgnoreCase) : (ilk == "sistem" || ilk == "kopru");
                if (!izinli || !File.Exists(dosya) || !Tipler.ContainsKey(ext)) { Yanit(ctx, 404); return; }
                byte[] veri = null;
                for (int i = 0; i < 10 && veri == null; i++)
                {
                    try { veri = Dosya.PaylasimliOku(dosya); }
                    catch { Thread.Sleep(100); }
                }
                if (veri == null) { Yanit(ctx, 503); return; }
                // yazı tipi değişmez: her açılışta yeniden yüklenmesin
                Yanit(ctx, 200, m == "HEAD" ? null : veri, Tipler[ext], ext.Equals(".woff2", StringComparison.OrdinalIgnoreCase) ? "max-age=31536000, immutable" : null);
                return;
            }
            if ((m == "PUT" || m == "POST") && Regex.IsMatch(yol, "^kopru/(gelen|iptal)/[A-Za-z0-9._\\-]+$"))
            {
                byte[] veri = Govde(ctx);
                Directory.CreateDirectory(Path.GetDirectoryName(dosya));
                string gecici = dosya + ".yaziliyor";
                File.WriteAllBytes(gecici, veri);
                if (File.Exists(dosya)) File.Delete(dosya);
                File.Move(gecici, dosya);
                Kopru.Uyandir();   // köprü 3 sn beklemeden işe başlasın
                Yanit(ctx, 200);
                return;
            }
            if (m == "DELETE" && Regex.IsMatch(yol, "^kopru/gelen/[A-Za-z0-9._\\-]+$"))
            {
                if (File.Exists(dosya)) { File.Delete(dosya); Yanit(ctx, 200); } else Yanit(ctx, 404);
                return;
            }
            Yanit(ctx, 405);
        }

        // ---------- Excel ----------
        static string ExcelKlasor() { return Kullanici.Al("excel_klasor"); }

        static OrderedDictionary ExcelDurum()
        {
            string k = ExcelKlasor();
            return Json.H("klasor", k, "var", k.Length > 0 && Directory.Exists(k));
        }

        void ExcelKlasorSec(HttpListenerContext ctx)
        {
            string sec = "";
            try { if (Pencere != null) sec = Pencere.KlasorSec(ExcelKlasor()); }
            catch (Exception ex) { Kayit.Yaz("klasor secilemedi: " + ex.Message); }
            if (sec.Length > 0 && Directory.Exists(sec))
            {
                Kullanici.Yaz("excel_klasor", sec);
                Kayit.Yaz("excel klasoru: " + sec);
                JsonYanit(ctx, ExcelDurum());
            }
            else
            {
                OrderedDictionary d = ExcelDurum();
                d["iptal"] = true;
                JsonYanit(ctx, d);
            }
        }

        static bool ExcelAdGecerli(string n)
        {
            return n.Length > 0 && n.Length < 200 && !Regex.IsMatch(n, "[\\\\/:*?\"<>|]") && Regex.IsMatch(n, "\\.xls[xm]$", RegexOptions.IgnoreCase) && !n.StartsWith(".");
        }

        static bool KilitliMi(Exception ex)
        {
            int h = System.Runtime.InteropServices.Marshal.GetHRForException(ex) & 0xFFFF;
            if (h == 32 || h == 33) return true;   // dosya başka programda açık / kilitli
            return Regex.IsMatch(ex.Message ?? "", "being used|kullan|another process|ba.ka bir i.lem", RegexOptions.IgnoreCase);
        }

        OrderedDictionary ExcelKaydet(HttpListenerContext ctx)
        {
            string ad = Sorgu(ctx, "ad"), mod = Sorgu(ctx, "mod"), k = ExcelKlasor();
            if (!ExcelAdGecerli(ad)) return Json.H("hata", "Dosya adı geçersiz.");
            if (!(k.Length > 0 && Directory.Exists(k))) return Json.H("klasoryok", true);
            byte[] veri = Govde(ctx);
            if (veri.Length < 100) return Json.H("hata", "Dosya boş geldi.");
            string hedef = Path.Combine(k, ad);
            if (File.Exists(hedef))
            {
                if (mod == "yeni")
                {
                    string kok = Path.GetFileNameWithoutExtension(ad), uz = Path.GetExtension(ad);
                    int i = 2;
                    while (File.Exists(Path.Combine(k, kok + " (" + i + ")" + uz))) i++;
                    ad = kok + " (" + i + ")" + uz;
                    hedef = Path.Combine(k, ad);
                }
                else if (mod != "ustune") return Json.H("var", true, "ad", ad, "klasor", k);
            }
            string gecici = Path.Combine(k, "~asorti_" + Guid.NewGuid().ToString("N").Substring(0, 8) + ".tmp");
            try
            {
                File.WriteAllBytes(gecici, veri);
                if (!File.Exists(hedef)) File.Move(gecici, hedef);
                else
                {
                    try { File.Replace(gecici, hedef, null); }
                    catch (Exception ex)
                    {
                        if (KilitliMi(ex)) throw;
                        File.Copy(gecici, hedef, true);
                        try { File.Delete(gecici); } catch { }
                    }
                }
            }
            catch (Exception ex)
            {
                try { File.Delete(gecici); } catch { }
                if (KilitliMi(ex) || ex is UnauthorizedAccessException || Regex.IsMatch(ex.Message ?? "", "access|eri.im", RegexOptions.IgnoreCase)) return Json.H("kilitli", true, "ad", ad);
                return Json.H("hata", ex.Message);
            }
            Kayit.Yaz("excel kaydedildi: " + hedef);
            return Json.H("ok", true, "ad", ad, "klasor", k, "yol", hedef);
        }

        static OrderedDictionary ExcelAc(HttpListenerContext ctx)
        {
            string ad = Sorgu(ctx, "ad"), nasil = Sorgu(ctx, "nasil"), k = ExcelKlasor();
            if (!(k.Length > 0 && Directory.Exists(k))) return Json.H("hata", "Kayıt klasörü yok.");
            if (nasil == "klasor" && ad.Length == 0) { Process.Start("explorer.exe", "\"" + k + "\""); return Json.H("ok", true); }
            if (!ExcelAdGecerli(ad)) return Json.H("hata", "Dosya adı geçersiz.");
            string yol = Path.Combine(k, ad);
            if (!File.Exists(yol)) return Json.H("hata", "Dosya bulunamadı.");
            if (nasil == "klasor") Process.Start("explorer.exe", "/select,\"" + yol + "\"");
            else
            {
                ProcessStartInfo si = new ProcessStartInfo(yol);
                si.UseShellExecute = true;
                Process.Start(si);
            }
            return Json.H("ok", true);
        }

        // ---------- Gerber pastalı: boy, en, verim (depolama alanındaki mark.ctl -> mark???.mar) ----------
        void Pastal(HttpListenerContext ctx)
        {
            string al = Sorgu(ctx, "alan"), pa = Sorgu(ctx, "ad");
            if (!Regex.IsMatch(al, "^[^\\\\/:*?\"<>|]+$") || al.Contains("..") || !Regex.IsMatch(pa, "^[^\\\\/:*?\"<>|]+$")) { JsonYanit(ctx, Json.H("var", false, "mesaj", "gecersiz ad")); return; }
            try { JsonYanit(ctx, PastalBilgi(al, pa)); }
            catch (Exception ex) { JsonYanit(ctx, Json.H("var", false, "mesaj", ex.Message)); }
        }

        OrderedDictionary PastalBilgi(string alan, string ad)
        {
            long o; string mesaj;
            byte[] s = PastalKaydi(alan, ad, out o, out mesaj);
            if (s == null) return Json.H("var", false, "mesaj", mesaj);
            double en = BitConverter.ToDouble(s, 258) * 2.54, boy = BitConverter.ToDouble(s, 274) * 2.54, ver = BitConverter.ToDouble(s, 308);
            if (double.IsNaN(boy) || boy < 0 || boy > 100000 || double.IsNaN(ver) || ver < 0 || ver > 100) return Json.H("var", false, "mesaj", "pastal kaydi tanınmadı");
            return Json.H("var", true, "ad", ad.ToUpperInvariant(), "en_cm", Math.Round(en, 2), "boy_cm", Math.Round(boy, 2), "verim", Math.Round(ver, 2));
        }

        // Hızar yerleşim önizlemesi: pastalın ham kaydı (parça şekilleri, takımlar) sayfaya verilir, sayfa kendisi çözer.
        // Yalnız okunur; Gerber'e hiçbir şey yazılmaz.
        void PastalVeri(HttpListenerContext ctx)
        {
            string al = Sorgu(ctx, "alan"), pa = Sorgu(ctx, "ad");
            if (!Regex.IsMatch(al, "^[^\\\\/:*?\"<>|]+$") || al.Contains("..") || !Regex.IsMatch(pa, "^[^\\\\/:*?\"<>|]+$")) { JsonYanit(ctx, Json.H("var", false, "mesaj", "gecersiz ad")); return; }
            try
            {
                long o; string mesaj;
                byte[] s = PastalKaydi(al, pa, out o, out mesaj);
                if (s == null) { JsonYanit(ctx, Json.H("var", false, "mesaj", mesaj)); return; }
                OrderedDictionary y = Json.H("var", true, "ad", pa.ToUpperInvariant(), "ofs", o, "veri", Convert.ToBase64String(s));
                if (Sorgu(ctx, "cizgi") == "1") y["cizgi"] = PastalCizgileri(al, pa);
                List<object> ek = PastalEkleri(al, pa);
                if (ek.Count > 0) y["ek"] = ek;
                JsonYanit(ctx, y);
            }
            catch (Exception ex) { JsonYanit(ctx, Json.H("var", false, "mesaj", ex.Message)); }
        }

        // Hızar hafızası: depolama alanlarındaki hızar pastallarının listesi (adı -H ile biten, silinmemiş kayıtlar).
        // alan boşsa alanların adları. Yalnız okunur; Gerber'e hiçbir şey yazılmaz.
        void HizarListe(HttpListenerContext ctx)
        {
            string al = Sorgu(ctx, "alan"), st = Path.Combine(A.Depo, "storage");
            try
            {
                if (al.Length == 0)
                {
                    List<object> L = new List<object>();
                    if (Directory.Exists(st))
                        foreach (string d in Directory.GetDirectories(st))
                            if (File.Exists(Path.Combine(Path.Combine(d, "data"), "mark.ctl"))) L.Add(Path.GetFileName(d));
                    JsonYanit(ctx, Json.H("var", true, "alanlar", L));
                    return;
                }
                if (!Regex.IsMatch(al, "^[^\\\\/:*?\"<>|]+$") || al.Contains("..")) { JsonYanit(ctx, Json.H("var", false, "mesaj", "gecersiz ad")); return; }
                string ctl = Path.Combine(Path.Combine(Path.Combine(st, al), "data"), "mark.ctl");
                if (!File.Exists(ctl)) { JsonYanit(ctx, Json.H("var", false, "mesaj", al + " klasoru bulunamadi")); return; }
                // d: mark.ctl'nin son yazılma zamanı; sayfa bir öncekini gönderirse ve değişmemişse dosya okunmaz
                string zaman = (new FileInfo(ctl).LastWriteTimeUtc.Ticks / 10000).ToString(CultureInfo.InvariantCulture);
                if (Sorgu(ctx, "d") == zaman) { JsonYanit(ctx, Json.H("var", true, "alan", al, "d", zaman, "ayni", true)); return; }
                byte[] c = Dosya.PaylasimliOku(ctl);
                Encoding lat = Encoding.GetEncoding(28591);
                List<object> liste = new List<object>();
                for (int i = 0; i + 64 <= c.Length; i += 64)
                {
                    if (c[i + 25] != 0) continue;   // silinmiş kayıt
                    string n = lat.GetString(c, i, 20).Split('\0')[0].Trim();
                    if (n.Length == 0 || !Regex.IsMatch(n, "-H\\d*$", RegexOptions.IgnoreCase)) continue;
                    liste.Add(Json.H("ad", n, "t", (long)BitConverter.ToUInt32(c, i + 30), "kim", lat.GetString(c, i + 54, 3).Split('\0')[0].Trim()));
                }
                JsonYanit(ctx, Json.H("var", true, "alan", al, "d", zaman, "liste", liste));
            }
            catch (Exception ex) { JsonYanit(ctx, Json.H("var", false, "mesaj", ex.Message)); }
        }

        // pastalın ek kaydı (mext.ctl -> mext???.mex): kaydın bölümü (mm içinde o'dan başlayan u bayt); yoksa false
        bool MextBolumu(string alan, string ad, out byte[] mm, out long o, out long u)
        {
            mm = null; o = 0; u = 0;
            string dd = Path.Combine(Path.Combine(Path.Combine(A.Depo, "storage"), alan), "data"), ctl = Path.Combine(dd, "mext.ctl");
            if (!File.Exists(ctl)) return false;
            byte[] c = Dosya.PaylasimliOku(ctl);
            Encoding lat = Encoding.GetEncoding(28591);
            string ek = null; int slot = 0; ad = ad.ToUpperInvariant();
            for (int i = 0; i + 64 <= c.Length; i += 64)
            {
                if (c[i + 25] != 0) continue;
                if (lat.GetString(c, i, 20).Split('\0')[0].Trim().ToUpperInvariant() == ad) { ek = lat.GetString(c, i + 20, 3); slot = c[i + 23]; }
            }
            if (ek == null) return false;
            string f = Path.Combine(dd, "mext" + ek + ".mex");
            if (!File.Exists(f)) return false;
            mm = Dosya.PaylasimliOku(f);
            if (16 + 64 * slot + 8 > mm.Length) return false;
            o = BitConverter.ToUInt32(mm, 16 + 64 * slot); u = BitConverter.ToUInt32(mm, 20 + 64 * slot);
            return u >= 160 && o + u <= mm.Length;
        }

        // kullanıcının pastala sonradan eklediği parçalar (ek kaydın 17. bölümü, 96 baytlık yerleşim kayıtları; Gerber verimi bunlarla
        // hesaplar). Takım numarası 10000 ve üstü olanlar pastala sayılmaz (parça menüsü gibi), alınmaz.
        // Her biri [tip, takım, x, y, yarı en, yarı boy, bayrak]; uzunluklar cm
        List<object> PastalEkleri(string alan, string ad)
        {
            List<object> L = new List<object>();
            try
            {
                byte[] mm; long o, u;
                if (!MextBolumu(alan, ad, out mm, out o, out u)) return L;
                long b = BitConverter.ToInt32(mm, (int)o + 4 * 17) - o, son = u;
                if (b <= 0 || b >= u) return L;
                for (int k = 0; k < 40; k++) { long v = BitConverter.ToInt32(mm, (int)o + 4 * k) - o; if (v > b && v < son) son = v; }
                for (long i = o + b; i + 96 <= o + son; i += 96)
                {
                    int t = BitConverter.ToInt16(mm, (int)i), tk = BitConverter.ToInt16(mm, (int)i + 4);
                    if (t < 0 || tk < 0 || tk >= 10000) continue;
                    List<object> r = new List<object> { t, tk };
                    for (int k = 0; k < 4; k++) r.Add(Math.Round(BitConverter.ToDouble(mm, (int)i + 6 + 8 * k) * 2.54, 4));
                    r.Add((int)BitConverter.ToUInt16(mm, (int)i + 38));
                    L.Add(r);
                }
            }
            catch { }
            return L;
        }

        // pastalda çizilen çizgiler (mext.ctl -> mext???.mex, 28. bölüm): her çizgi [en küçük x, en küçük y, en büyük x, en büyük y] cm
        List<object> PastalCizgileri(string alan, string ad)
        {
            List<object> L = new List<object>();
            try
            {
                string dd = Path.Combine(Path.Combine(Path.Combine(A.Depo, "storage"), alan), "data"), ctl = Path.Combine(dd, "mext.ctl");
                if (!File.Exists(ctl)) return L;
                byte[] c = Dosya.PaylasimliOku(ctl);
                Encoding lat = Encoding.GetEncoding(28591);
                string ek = null; int slot = 0; ad = ad.ToUpperInvariant();
                for (int i = 0; i + 64 <= c.Length; i += 64)
                {
                    if (c[i + 25] != 0) continue;
                    if (lat.GetString(c, i, 20).Split('\0')[0].Trim().ToUpperInvariant() == ad) { ek = lat.GetString(c, i + 20, 3); slot = c[i + 23]; }
                }
                if (ek == null) return L;
                string f = Path.Combine(dd, "mext" + ek + ".mex");
                if (!File.Exists(f)) return L;
                byte[] mm = Dosya.PaylasimliOku(f);
                if (16 + 64 * slot + 8 > mm.Length) return L;
                long o = BitConverter.ToUInt32(mm, 16 + 64 * slot), u = BitConverter.ToUInt32(mm, 20 + 64 * slot);
                if (u < 160 || o + u > mm.Length) return L;
                long b28 = BitConverter.ToInt32(mm, (int)o + 4 * 28) - o, son = u;
                if (b28 <= 0 || b28 >= u) return L;
                for (int k = 0; k < 40; k++) { long v = BitConverter.ToInt32(mm, (int)o + 4 * k) - o; if (v > b28 && v < son) son = v; }
                for (long i = o + b28; i + 5 <= o + son; )
                {
                    int n = mm[i + 3];
                    if (mm[i] == 1 && mm[i + 1] == 0 && mm[i + 2] == 3 && n >= 2 && n <= 16 && i + 5 + 8 * n <= o + son)
                    {
                        double x0 = double.MaxValue, y0 = double.MaxValue, x1 = double.MinValue, y1 = double.MinValue;
                        for (int k = 0; k < n; k++)
                        {
                            double x = BitConverter.ToInt32(mm, (int)(i + 5 + 8 * k)) * 2.54e-4, y = BitConverter.ToInt32(mm, (int)(i + 9 + 8 * k)) * 2.54e-4;
                            x0 = Math.Min(x0, x); y0 = Math.Min(y0, y); x1 = Math.Max(x1, x); y1 = Math.Max(y1, y);
                        }
                        L.Add(new List<object> { Math.Round(x0, 2), Math.Round(y0, 2), Math.Round(x1, 2), Math.Round(y1, 2) });
                        i += 5 + 8 * n;
                    }
                    else i++;
                }
            }
            catch { }
            return L;
        }

        // hızar hafızası: Eleman'ın kullanıcının hızar pastallarından öğrendikleri (kurulum klasöründe hizar_hafiza.json)
        static readonly object hafizaKilit = new object();
        void HizarHafiza(HttpListenerContext ctx, string m)
        {
            string f = Yer.Yol("hizar_hafiza.json");
            if (m == "GET")
            {
                byte[] v = null;
                lock (hafizaKilit) { try { if (File.Exists(f)) v = File.ReadAllBytes(f); } catch { } }
                Yanit(ctx, 200, v ?? Dosya.Utf8.GetBytes("{}"), "application/json; charset=utf-8", null);
                return;
            }
            if (m != "POST") { Yanit(ctx, 405); return; }
            byte[] veri = Govde(ctx);
            if (veri.Length > 40 * 1024 * 1024) { JsonYanit(ctx, Json.H("hata", "cok buyuk")); return; }
            string metin = Dosya.Utf8.GetString(veri);
            IDictionary d = null;
            try { d = Json.Oku(metin) as IDictionary; } catch { }
            if (d == null || !d.Contains("k")) { JsonYanit(ctx, Json.H("hata", "gecersiz")); return; }
            lock (hafizaKilit)
            {
                try
                {
                    if (File.Exists(f) && (DateTime.Now - new FileInfo(f).LastWriteTime).TotalMinutes > 30) File.Copy(f, Yer.Yol("hizar_hafiza.onceki.json"), true);
                    Dosya.GuvenliYaz(f, metin, Dosya.Utf8);
                }
                catch (Exception ex) { Kayit.Yaz("hizar hafizasi yazilamadi: " + ex.Message); JsonYanit(ctx, Json.H("hata", ex.Message)); return; }
            }
            JsonYanit(ctx, Json.H("ok", true));
        }

        // depolama alanındaki mark.ctl -> mark???.mar: pastalın kaydı (bayt dizisi) ve kaydın dosyadaki yeri
        // (kaydın içindeki bölüm adresleri dosya başına göre yazılı olduğu için yeri de gerekir)
        byte[] PastalKaydi(string alan, string ad, out long ofs, out string mesaj)
        {
            ofs = 0; mesaj = "";
            string dd = Path.Combine(Path.Combine(Path.Combine(A.Depo, "storage"), alan), "data");
            string ctl = Path.Combine(dd, "mark.ctl");
            if (!File.Exists(ctl)) { mesaj = alan + " klasoru bulunamadi"; return null; }
            byte[] c = Dosya.PaylasimliOku(ctl);
            Encoding lat = Encoding.GetEncoding(28591);
            ad = ad.ToUpperInvariant();
            string ek = null;
            int slot = 0;
            for (int i = 0; i + 64 <= c.Length; i += 64)
            {
                if (c[i + 25] != 0) continue;   // silinmiş kayıt
                string n = lat.GetString(c, i, 20).Split('\0')[0].Trim();
                if (n.ToUpperInvariant() == ad) { ek = lat.GetString(c, i + 20, 3); slot = c[i + 23]; }
            }
            if (ek == null) { mesaj = ad + " pastali " + alan + " klasorunde yok"; return null; }
            byte[] mm = Dosya.PaylasimliOku(Path.Combine(dd, "mark" + ek + ".mar"));
            if (16 + 64 * slot + 8 > mm.Length) { mesaj = "pastal kaydi okunamadi"; return null; }
            long o = BitConverter.ToUInt32(mm, 16 + 64 * slot), u = BitConverter.ToUInt32(mm, 20 + 64 * slot);
            if (o + u > mm.Length || u < 316) { mesaj = "pastal kaydi okunamadi"; return null; }
            byte[] s = new byte[u];
            Array.Copy(mm, o, s, 0, u);
            ofs = o;
            return s;
        }

        // ---------- Gerber modelinin parçaları (Asorti Aracı'nda parça seçimi için) ----------
        void Model(HttpListenerContext ctx)
        {
            string al = Sorgu(ctx, "alan"), ad = Sorgu(ctx, "ad");
            if (!Regex.IsMatch(al, "^[^\\\\/:*?\"<>|]+$") || al.Contains("..") || !Regex.IsMatch(ad, "^[^\\\\/:*?\"<>|]+$")) { JsonYanit(ctx, Json.H("var", false, "mesaj", "gecersiz ad")); return; }
            try { JsonYanit(ctx, GerberModel.Oku(Path.Combine(Path.Combine(Path.Combine(A.Depo, "storage"), al), "data"), ad)); }
            catch (Exception ex) { JsonYanit(ctx, Json.H("var", false, "mesaj", ex.Message)); }
        }

        // Gerber sipariş tabloları (serim limiti, yazdırım, blok bafır): bir müşteri klasörünün, alan boşsa hepsinin
        void GerberTablo(HttpListenerContext ctx)
        {
            string al = Sorgu(ctx, "alan");
            if (al.Length > 0 && (!Regex.IsMatch(al, "^[^\\\\/:*?\"<>|]+$") || al.Contains(".."))) { JsonYanit(ctx, Json.H("var", false, "mesaj", "gecersiz ad")); return; }
            try { JsonYanit(ctx, GerberModel.Tablolar(Path.Combine(A.Depo, "storage"), al)); }
            catch (Exception ex) { JsonYanit(ctx, Json.H("var", false, "mesaj", ex.Message)); }
        }

        // ---------- Gerber / OTOPASTAL'ı otomatik bulma (sistem\tara.ps1 ayrı süreçte arar) ----------
        Process taramaP, taramaIlkP;
        DateTime taramaBas;
        string TaramaDosya { get { return Yer.Yol("kopru", "log", "tarama.json"); } }
        string TaramaIlkDosya { get { return Yer.Yol("kopru", "log", "tarama_ilk.json"); } }

        bool TaramaBaslat(string cikti, bool taze)
        {
            lock (kilit)
            {
                Process p = taze ? taramaIlkP : taramaP;
                try { if (p != null && !p.HasExited) return false; } catch { }
                if (!taze) { try { File.Delete(cikti); } catch { } }   // eski sonuç yeni sanılmasın
                p = Betik.Baslat(Yer.Yol("sistem", "tara.ps1"), "-Cikti \"" + cikti + "\"" + (taze ? " -Taze" : ""));
                if (taze) taramaIlkP = p; else { taramaP = p; taramaBas = DateTime.Now; }
                return true;
            }
        }

        static object TaramaOku(string f)
        {
            try { if (File.Exists(f)) return Json.Oku(File.ReadAllText(f, Encoding.UTF8)); } catch { }
            return null;
        }

        // bilgi taraması: bu sürümün tarama kodu ilk kez çalışıyorsa bir kere (hiçbir ayarı değiştirmez)
        void IlkTarama()
        {
            object eski = TaramaOku(TaramaIlkDosya);
            string s = Json.Str(eski, "surum");
            if (eski == null || s.Length == 0 || Surum.No(s) < new Version(1, 1, 17))
            {
                try { if (TaramaBaslat(TaramaIlkDosya, true)) Kayit.Yaz("bilgisayar taramasi baslatildi (sadece bilgi icin, ayarlara dokunmaz)"); } catch { }
            }
        }

        // taramanın önerisi şu anki ayarlarla birleşir: çalışan bir ayar boş ya da eksik bir bulguyla asla değişmez
        OrderedDictionary TaramaOneri(object r)
        {
            object o = Json.Al(r, "oneri");
            if (r == null || o == null) return null;
            Ayarlar a = A;
            OrderedDictionary s = new OrderedDictionary(StringComparer.Ordinal);
            string amSimdi = a.AccuMark;
            bool amOk = amSimdi.Length > 0 && File.Exists(Path.Combine(amSimdi, "csvimprt.exe"));
            s["accumark"] = Json.Str(o, "accumark").Length > 0 ? Json.Str(o, "accumark") : (amOk ? amSimdi : "");
            s["gerber"] = ((string)s["accumark"]).Length > 0;
            s["userroot"] = Json.Str(o, "userroot").Length > 0 ? Json.Str(o, "userroot") : a.Userroot;
            object ur = Json.Al(r, "userroot");
            double alan = 0;
            double.TryParse(Json.Str(ur, "alan"), NumberStyles.Float, CultureInfo.InvariantCulture, out alan);
            s["depo"] = (Json.Str(o, "depo").Length > 0 && ur != null && alan > 0) ? Json.Str(o, "depo") : a.Depo;
            string kuSimdi = a.Kuyruk;
            bool kuOk = false;
            try { kuOk = kuSimdi.Length > 0 && (File.Exists(kuSimdi) || Directory.Exists(kuSimdi)); } catch { }
            if (Json.Str(o, "kuyruk").Length > 0) { s["kuyruk"] = Json.Str(o, "kuyruk"); s["otopastal"] = Json.Str(o, "otopastal"); s["surucu"] = Json.Str(o, "surucu"); s["surucu2"] = Json.Str(o, "surucu2"); }
            else if (kuOk) { s["kuyruk"] = kuSimdi; s["otopastal"] = a.Otopastal; s["surucu"] = a.Surucu; s["surucu2"] = a.Surucu2; }
            else { s["kuyruk"] = ""; s["otopastal"] = "yok"; s["surucu"] = a.Surucu; s["surucu2"] = a.Surucu2; }
            return s;
        }

        void GerberTara(HttpListenerContext ctx, string m)
        {
            if (m == "POST")
            {
                bool b = false;
                try { b = TaramaBaslat(TaramaDosya, false); } catch (Exception ex) { Kayit.Yaz("tarama baslatilamadi: " + ex.Message); }
                JsonYanit(ctx, Json.H("basladi", b));
                return;
            }
            string kb = Yer.Yol("kurulum_paketi", "Kurulum.bat");
            bool calis = false;
            lock (kilit) { try { calis = taramaP != null && !taramaP.HasExited; } catch { } }
            object r0 = calis ? null : TaramaOku(TaramaDosya);
            JsonYanit(ctx, Json.H("calisiyor", calis, "sure", calis ? (int)(DateTime.Now - taramaBas).TotalSeconds : 0, "rapor", r0, "oneri", TaramaOneri(r0), "ayar", A.GerberAyar(), "kurulum", File.Exists(kb) ? kb : ""));
        }

        static bool SurenIs()
        {
            foreach (string k in new string[] { Yer.Yol("kopru", "gelen"), Yer.Yol("kopru", "isleniyor") })
            {
                try { if (Directory.Exists(k) && Directory.GetFiles(k, "*.txt").Length > 0) return true; } catch { }
            }
            return false;
        }

        OrderedDictionary GerberUygula()
        {
            lock (kilit)
            {
                OrderedDictionary deg = TaramaOneri(TaramaOku(TaramaDosya));
                if (deg == null) return Json.H("hata", "Önce \"Otomatik bul\" ile ara.");
                if (SurenIs()) return Json.H("hata", "Gerber'de süren bir iş var. Pastallar bitince dene.");
                try { Ayarlar.Yaz(Yer.Kok, deg); }
                catch (Exception ex) { return Json.H("hata", "Ayarlar yazılamadı: " + ex.Message); }
                A = Ayarlar.Oku(Yer.Kok);
                try { File.Delete(Yer.Yol("kopru", "surucu.txt")); } catch { }
                Kopru.Durdur();
                Kopru.Etkin = A.Gerber;
                if (A.Gerber) Kopru.Baslat();
                StringBuilder sb = new StringBuilder();
                foreach (DictionaryEntry e in deg) sb.Append(' ').Append(e.Key).Append('=').Append(Json.Metin(e.Value));
                Kayit.Yaz("gerber ayarlari otomatik bulunanlarla degisti:" + sb);
                return Json.H("ok", true, "ayar", A.GerberAyar());
            }
        }

        // ---------- internet bağlantısının konumu (gün doğumu / batımı için) ----------
        OrderedDictionary konum;
        OrderedDictionary IpKonum()
        {
            if (konum != null) return konum;
            Web.Hazirla();
            foreach (string u in new string[] { "https://ipwho.is/", "https://ipapi.co/json/", "https://freeipapi.com/api/json" })
            {
                try
                {
                    object j = Json.Oku(Web.Metin(u, 6000));
                    string lat = Json.Str(j, "latitude"), lon = Json.Str(j, "longitude");
                    double la, lo;
                    if (double.TryParse(lat, NumberStyles.Float, CultureInfo.InvariantCulture, out la) && double.TryParse(lon, NumberStyles.Float, CultureInfo.InvariantCulture, out lo))
                    {
                        string sehir = Json.Str(j, "city");
                        if (sehir.Length == 0) sehir = Json.Str(j, "cityName");
                        konum = Json.H("lat", la, "lon", lo, "sehir", sehir, "kaynak", u);
                        return konum;
                    }
                }
                catch { }
            }
            return null;
        }

        // ---------- çalışma sayfalarının yedeği (pencerenin yerel kaydı: sayfalar, Gerber işleri, görünüm) ----------
        // Edge'deki eski pencereden yeni pencereye geçerken ve tarayıcı kaydı bozulursa geri gelsin diye diskte de tutulur.
        static readonly object yedekKilit = new object();
        void YerelKayit(HttpListenerContext ctx, string m)
        {
            string f = Yer.Yol("yerel_kayit.json");
            if (m == "GET")
            {
                byte[] v = null;
                lock (yedekKilit) { try { if (File.Exists(f)) v = File.ReadAllBytes(f); } catch { } }
                Yanit(ctx, 200, v ?? Dosya.Utf8.GetBytes("{}"), "application/json; charset=utf-8", null);
                return;
            }
            if (m != "POST") { Yanit(ctx, 405); return; }
            byte[] veri = Govde(ctx);
            string metin = Dosya.Utf8.GetString(veri);
            IDictionary d = null;
            try { d = Json.Oku(metin) as IDictionary; } catch { }
            if (d == null || d.Count == 0) { JsonYanit(ctx, Json.H("hata", "gecersiz")); return; }
            lock (yedekKilit)
            {
                try
                {
                    if (File.Exists(f))
                    {
                        FileInfo fi = new FileInfo(f);
                        if ((DateTime.Now - fi.LastWriteTime).TotalMinutes > 10) File.Copy(f, Yer.Yol("yerel_kayit.onceki.json"), true);
                    }
                    Dosya.GuvenliYaz(f, metin, Dosya.Utf8);
                }
                catch (Exception ex) { Kayit.Yaz("yerel kayit yazilamadi: " + ex.Message); }
            }
            JsonYanit(ctx, Json.H("ok", true));
        }
    }

    // internetten okuma (GitHub sürümü, konum)
    // Gerber modeli (depolama alanında model.ctl -> model???.mod): her parça satırı 41 bayt, "=+" ile başlar (koşul, işlem);
    // +9 parça adı (20 harf), +30 giriş adedi, +31 X'te aynalı, +32 Y'de aynalı, +33 X ve Y'de aynalı, +34 yarım parça, +35 bölme,
    // +36 parça eklenebilir (1/0), +37 kumaş tipi (4 harf). Asorti Aracı, ana kumaşın tiki kaldırılan parçaları pastala girmesin diye
    // bu satırlardan ayrı bir model yazar (CSV içe alma, =:model); asıl modele dokunulmaz.
    static class GerberModel
    {
        public static OrderedDictionary Oku(string dd, string ad)
        {
            string ctl = Path.Combine(dd, "model.ctl");
            if (!File.Exists(ctl)) return Json.H("var", false, "mesaj", "klasor bulunamadi");
            byte[] c = Dosya.PaylasimliOku(ctl);
            Encoding tr = Encoding.GetEncoding(1254);
            ad = Buyuk(ad);
            string ek = null;
            int slot = 0;
            for (int i = 0; i + 64 <= c.Length; i += 64)
            {
                if (c[i + 25] != 0) continue;   // silinmiş kayıt
                string n = Buyuk(tr.GetString(c, i, 20).Split('\0')[0]), s = Encoding.ASCII.GetString(c, i + 20, 3);
                if (n == ad && Regex.IsMatch(s, "^[a-z]{3}$")) { ek = s; slot = c[i + 23]; }
            }
            if (ek == null) return Json.H("var", false, "mesaj", ad + " modeli bu klasorde yok");
            string mf = Path.Combine(dd, "model" + ek + ".mod");
            if (!File.Exists(mf)) return Json.H("var", false, "mesaj", "model dosyasi yok");
            byte[] m = Dosya.PaylasimliOku(mf);
            int e = 16 + 64 * slot;
            if (e + 8 > m.Length) return Json.H("var", false, "mesaj", "model kaydi okunamadi");
            long o = BitConverter.ToUInt32(m, e), u = BitConverter.ToUInt32(m, e + 4);
            if (o <= 0 || o + u > m.Length) return Json.H("var", false, "mesaj", "model kaydi okunamadi");
            int son = (int)(o + u), j = -1;
            for (int k = (int)o; k + 1 < son; k++) if (m[k] == 0x3D && m[k + 1] == 0x2B) { j = k; break; }
            List<object> L = new List<object>();
            for (; j >= 0 && j + 41 <= son && m[j] == 0x3D && m[j + 1] == 0x2B; j += 41)
            {
                string p = tr.GetString(m, j + 9, 21).Split('\0')[0].Trim();
                if (p.Length == 0) break;
                L.Add(Json.H("ad", p, "i", (int)m[j + 30], "x", (int)m[j + 31], "y", (int)m[j + 32], "r", (int)m[j + 33], "h", (int)m[j + 34],
                    "d", (int)m[j + 35], "a", (int)m[j + 36], "f", tr.GetString(m, j + 37, 4).Split('\0')[0].Trim()));
            }
            if (L.Count == 0) return Json.H("var", false, "mesaj", "modelde parca bulunamadi");
            OrderedDictionary r = Json.H("var", true, "ad", ad, "parcalar", L);
            try
            {
                List<string> P = new List<string>();
                foreach (object x in L) P.Add((string)((OrderedDictionary)x)["ad"]);
                List<object> bz = Bedenler(dd, P, tr);
                if (bz != null) r["bedenler"] = bz;
            }
            catch { }
            return r;
        }

        // modelin bedenleri, parçalardan (piece.ctl -> piece???.pce, kayıt yeri model dosyasındaki gibi): +42 beden sayısı, +46 taban beden,
        // +54 taban bedenin sırası, +56 harfli (1) ya da sayılı (0), +98'den itibaren her beden 10 bayt (harfliyse ad, sayılıysa 2 baytlık sayı).
        // Taban beden listede kendi sırasında değilse kayıt tanınmamış sayılır. Sayfa siparişteki bedeni modeldeki adıyla yazar (3XL -> X3L);
        // Batch modelde olmayan bedenli siparişi açamaz ("SİPARİŞ YÜKLENEMEDİ").
        static List<object> Bedenler(string dd, List<string> parcalar, Encoding tr)
        {
            string ctl = Path.Combine(dd, "piece.ctl");
            if (!File.Exists(ctl)) return null;
            byte[] c = Dosya.PaylasimliOku(ctl);
            Dictionary<string, KeyValuePair<string, int>> yer = new Dictionary<string, KeyValuePair<string, int>>();
            for (int i = 0; i + 64 <= c.Length; i += 64)
            {
                if (c[i + 25] != 0) continue;   // silinmiş kayıt
                string s = Encoding.ASCII.GetString(c, i + 20, 3);
                if (Regex.IsMatch(s, "^[a-z]{3}$")) yer[Buyuk(tr.GetString(c, i, 20).Split('\0')[0])] = new KeyValuePair<string, int>(s, c[i + 23]);
            }
            Dictionary<string, byte[]> dosya = new Dictionary<string, byte[]>();
            List<object> L = new List<object>();
            int bak = 0;
            foreach (string p in parcalar)
            {
                KeyValuePair<string, int> y;
                if (!yer.TryGetValue(Buyuk(p), out y)) continue;
                if (++bak > 40) break;
                byte[] m;
                if (!dosya.TryGetValue(y.Key, out m))
                {
                    string f = Path.Combine(dd, "piece" + y.Key + ".pce");
                    m = File.Exists(f) ? Dosya.PaylasimliOku(f) : new byte[0];
                    dosya[y.Key] = m;
                }
                int e = 16 + 64 * y.Value;
                if (e + 8 > m.Length) continue;
                long o = BitConverter.ToUInt32(m, e), u = BitConverter.ToUInt32(m, e + 4);
                if (o <= 0 || o + u > m.Length || u < 108) continue;
                int b = (int)o, n = BitConverter.ToUInt16(m, b + 42), t = BitConverter.ToUInt16(m, b + 54);
                bool harf = m[b + 56] != 0;
                if (n < 1 || n > 99 || t >= n || 98 + 10 * n > u) continue;
                List<string> B = new List<string>();
                for (int k = 0; k < n; k++) B.Add(BedenAd(m, b + 98 + 10 * k, harf, tr));
                if (B[t] != BedenAd(m, b + 46, harf, tr) || B.Exists(x => x.Length == 0)) continue;
                foreach (string x in B) if (!L.Contains(x)) L.Add(x);
            }
            return L.Count > 0 ? L : null;
        }

        static string BedenAd(byte[] m, int i, bool harf, Encoding tr)
        {
            return harf ? tr.GetString(m, i, 8).Split('\0')[0].Trim() : BitConverter.ToUInt16(m, i).ToString(CultureInfo.InvariantCulture);
        }

        // klasördeki tablo listeleri: lay.ctl (serim limiti), annot.ctl (yazdırım), block.ctl (blok bafır); kayıt 64 bayt, silinmemiş
        // ve +20'de üç küçük harf (son kayıt boş işarettir)
        public static OrderedDictionary Tablolar(string storage, string alan)
        {
            if (!Directory.Exists(storage)) return Json.H("var", false, "mesaj", "Gerber klasoru yok");
            string[] dirs = alan.Length > 0 ? new string[] { Path.Combine(storage, alan) } : Directory.GetDirectories(storage);
            OrderedDictionary o = Json.H("var", true);
            foreach (string t in new string[] { "lay", "annot", "block" })
            {
                SortedSet<string> s = new SortedSet<string>(StringComparer.Ordinal);
                foreach (string d in dirs)
                {
                    string ctl = Path.Combine(Path.Combine(d, "data"), t + ".ctl");
                    if (!File.Exists(ctl)) continue;
                    byte[] c;
                    try { c = Dosya.PaylasimliOku(ctl); } catch { continue; }
                    for (int i = 0; i + 64 <= c.Length; i += 64)
                    {
                        if (c[i + 25] != 0 || !Regex.IsMatch(Encoding.ASCII.GetString(c, i + 20, 3), "^[a-z]{3}$")) continue;
                        string n = Encoding.GetEncoding(1254).GetString(c, i, 20).Split('\0')[0].Trim().ToUpperInvariant();
                        if (n.Length > 0) s.Add(n);
                    }
                }
                o[t] = new List<object>(s);
            }
            return o;
        }

        // sayfa model adını İ'siz yazar (İPEK -> IPEK): karşılaştırmada ikisi aynı sayılır
        static string Buyuk(string x) { return x.Trim().ToUpperInvariant().Replace('\u0130', 'I').Replace('\u0131', 'I'); }
    }

    static class Web
    {
        static bool hazir;
        public static void Hazirla()
        {
            if (hazir) return;
            hazir = true;
            try { ServicePointManager.SecurityProtocol |= SecurityProtocolType.Tls12; } catch { }
        }

        public static string Metin(string url, int zamanAsimi)
        {
            HttpWebRequest r = (HttpWebRequest)WebRequest.Create(url);
            r.Timeout = zamanAsimi;
            r.ReadWriteTimeout = zamanAsimi;
            r.UserAgent = "AsortiAraci";
            using (WebResponse y = r.GetResponse())
            using (Stream s = y.GetResponseStream())
            using (StreamReader sr = new StreamReader(s, Encoding.UTF8)) return sr.ReadToEnd();
        }

        // gizli depodan okuma (GitHub anahtarıyla, dosyanın kendisi)
        public static string MetinAnahtarla(string url, int zamanAsimi, string anahtar)
        {
            HttpWebRequest r = (HttpWebRequest)WebRequest.Create(url);
            r.Timeout = zamanAsimi;
            r.ReadWriteTimeout = zamanAsimi;
            r.UserAgent = "Eleman";
            r.Accept = "application/vnd.github.raw";
            r.Headers["Authorization"] = "Bearer " + anahtar;
            using (WebResponse y = r.GetResponse())
            using (Stream s = y.GetResponseStream())
            using (StreamReader sr = new StreamReader(s, Encoding.UTF8)) return sr.ReadToEnd();
        }

        // gizli deponun zip'i: GitHub kısa ömürlü bir indirme adresine yönlendirir; anahtar o adrese gönderilmez
        public static void IndirAnahtarla(string url, string hedef, int zamanAsimi, string anahtar)
        {
            HttpWebRequest r = (HttpWebRequest)WebRequest.Create(url);
            r.Timeout = zamanAsimi;
            r.ReadWriteTimeout = zamanAsimi;
            r.UserAgent = "Eleman";
            r.Accept = "application/vnd.github+json";
            r.Headers["Authorization"] = "Bearer " + anahtar;
            r.AllowAutoRedirect = false;
            string yer = null;
            HttpWebResponse cevap;
            try { cevap = (HttpWebResponse)r.GetResponse(); }
            catch (WebException ex)
            {
                cevap = ex.Response as HttpWebResponse;
                if (cevap == null || (int)cevap.StatusCode < 300 || (int)cevap.StatusCode >= 400) throw;
            }
            using (HttpWebResponse y = cevap)
            {
                int k = (int)y.StatusCode;
                if (k >= 300 && k < 400) yer = y.Headers["Location"];
                else
                {
                    using (Stream s = y.GetResponseStream())
                    using (FileStream fs = File.Create(hedef)) s.CopyTo(fs);
                    return;
                }
            }
            if (string.IsNullOrEmpty(yer)) throw new Exception("GitHub indirme adresi vermedi");
            Indir(yer, hedef, zamanAsimi);
        }

        public static void Indir(string url, string hedef, int zamanAsimi)
        {
            HttpWebRequest r = (HttpWebRequest)WebRequest.Create(url);
            r.Timeout = zamanAsimi;
            r.ReadWriteTimeout = zamanAsimi;
            r.UserAgent = "AsortiAraci";
            using (WebResponse y = r.GetResponse())
            using (Stream s = y.GetResponseStream())
            using (FileStream fs = File.Create(hedef)) s.CopyTo(fs);
        }
    }
}
