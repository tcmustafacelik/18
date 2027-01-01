# 18 · Bu depo yalnız açılış sayfasıdır

Uygulamanın kodu bu herkese açık depoda **durmaz** (S1002). `index.html` küçük bir açılış sayfasıdır: kodu cihazın GitHub anahtarıyla
özel `18-veri` deposundan (`dagitim/index.html`), misafirler ise linklerindeki anahtarla `18-paylasim` deposundan (`dagitim/index.html`) indirir,
telefonda saklar ve oradan açar. Anahtarı / linki / onaylanmış isteği olmayan biri yalnız giriş ekranını görür.

- **Kaynak kod:** gizli `tcmustafacelik/18-veri` deposu, `kaynak/` klasörü. Önce oranın `CLAUDE.md` dosyasını oku.
- **Yayın:** derlenen uygulama bu depoya DEĞİL, `18-veri/dagitim/index.html` ve `18-paylasim/dagitim/index.html` olarak gönderilir.
  Bu depodaki `index.html` (açılış sayfası) yalnız açılış davranışı değişirse elle düzenlenir.
- `sw.js`, `manifest.webmanifest`, simgeler, `fonts/`, `yazi/`, `k/*.txt` (şifreli kısa linkler) uygulamaya aittir.
- `lib/` (S1035): uygulamanın kullandığı açık kaynak kütüphanelerin kendi kopyaları (pdf.js, ExcelJS, jsPDF, JSZip, pdf-lib, qrcode, ZXing, Tesseract + Türkçe dil verisi); lisansları `lib/lisans/`. Dış sunuculara bağımlılığı kaldırır; sürüm değişirse uygulamadaki `LIB_ESLE` tablosu da güncellenir. Eski `gizli/` adresi kaldırıldı (S1006).
- Bu depo herkese açık: kişisel veri, birlik bilgisi, uygulama kodu, kod haritası buraya konmaz.
