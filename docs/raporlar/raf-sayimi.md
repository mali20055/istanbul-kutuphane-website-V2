# Raf sayımı: rapor (12 Aralık 2026)

Amaç: 2.500 kitabın ISBN'ini, rafını ve raftaki sırasını tek tek düzenleme ekranı açmadan,
telefonla barkod okutarak kaydetmek. Karar: `DECISIONS.md` K-25.

> **18 Aralık 2026 (K-58):** Raf sayımı ayrı ekran olarak kalmadı; rafsız ISBN girişiyle birleşti:
> **Panel → ISBN ve raf girişi** (`/panel/isbn`), “Raf bilgisi var mı?” → “Var, rafı seçeceğim”. Tek salon var;
> raflar 3D kütüphane planında oluşturulur. `/panel/sayim` oraya yönlendirir. Ayrıntı: `docs/raporlar/isbn-raf-girisi.md`.
> Aşağısı ilk sürümün kaydıdır.

## Nasıl çalışır

1. **Hazırlık (bir kez).** Mekân'da salonları ve rafları tanımla. `Mekân → Raf sayımı → Raf etiketlerini yazdır`
   ile A4'e 21'er karekodlu etiket bas (70×42 mm), her rafın kenarına yapıştır.
2. **Rafı seç.** `Raf etiketini okut` ile karekodu okut ya da listeden rafa dokun.
3. **Okut.** Kitapları soldan sağa, üst kattan alta doğru arka kapaktaki barkoddan okut. Her okutmada:
   - ISBN kayıtlı bir kitaba aitse: kitap o rafa ve sıradaki numaraya yazılır (titreşim + kısa ses).
   - Kayıtlı değilse (ilk turda hepsi böyle: canlı veride ISBN yok): "Bu kitap hangisi?" penceresi açılır,
     arama kutusu hazır. Kitabı seçince ISBN de kitaba yazılır; ikinci sayımda doğrudan tanınır.
   - Acele varsa **Sonra eşleştir**: okutma rafta sırasıyla bekler (`Eşleşme bekleyenler`), sonra masa başında
     bağlanır.
   - Kitaplıkta yoksa **Kitaplıkta yok** → ekleme formu ISBN, raf ve sırayla dolu açılır; kaydedince sayıma dönülür.
4. **Barkodsuz kitap** ya da okunmayan barkod: `Barkodsuz kitap` (aramayla seç) veya `ISBN yaz`.
5. Her satırda **Geri al** var: kitabın eski ISBN/raf/sıra değerleri geri yazılır.
6. Başka rafa geçmek için yeni rafın karekodunu okutmak yeterli.

Aynı anda birden fazla telefon farklı raflarda çalışabilir. Zayıf sinyalde okutma beklemez; yazma arkada
tamamlanır, satırda "Kaydediliyor…" görünür.

## Veri

- `books`: `isbn` (13 hane, denetim hanesi doğrulanmış), `location` (raf kimliği), yeni `shelfPos` (sıra).
  Tek kitap, `merge`; bilinmeyen alanlara dokunulmaz. Rafı değişen kitabın `shelfPos`'u silinir.
- `shelves/{id}.pending`: bağlanmamış okutmalar. Eşleşince aynı yazmada silinir.
- Firestore kuralları değişmedi (kitapta yalnız başlık zorunlu).
- Toplu yazma yok; her okutma tek belge. Yine de **sayıma başlamadan önce yedek al**: `npm run scripts:backup`.

## Ekranlar

`/sayim` (raf seçimi ve okuma), `/sayim/bekleyenler`, `/sayim/etiketler`. Girişi Mekân başlığındaki
**Raf sayımı** düğmesi. Kitap detayındaki Yer fişi artık "Soldan N. kitap" gösteriyor; Mekân'daki raf
listeleri sıraya göre diziliyor.

## Bağımlılıklar

- `barcode-detector` 3.2.6: Android Chrome'da tarayıcının yerel okuyucusu, iPhone'da zxing WASM.
  WASM `public/zxing/3.1.9/` altında kendi sunucumuzdan; service worker önbelleğe alır (çevrimdışı çalışır).
  Paket güncellenip dosya güncellenmezse `tests/unit/zxing-wasm.test.ts` düşer.
- `uqr` 0.1.3: etiket karekodu (SVG, bağımlılıksız).
- `/api/isbn` (sunucu): eşleştirme penceresine Google Books / Open Library'den başlık önerisi. Anahtarsız
  Google kotası paylaşımlı ve sık doluyor; Vercel'e `GOOGLE_BOOKS_API_KEY` eklenirse daha güvenilir.
  Çalışmazsa sessizce atlanır, arama yine elle yapılır.

## Denetim

- `typecheck`, `lint`, `test` (150 test; yeni: ISBN 7, sayım 6, WASM özeti 1), `build`, e2e: geçti.
- Sahte kamera (Chromium'a EAN-13 ve karekod videosu verilerek), fixture verisiyle, 390 ve 1440 px,
  koyu ve açık tema:
  - Kayıtlı ISBN okundu ve rafa yazıldı: ~410 ms. Geri al eski değerleri döndürdü.
  - Bilinmeyen ISBN → pencere 350 ms'de açıldı → arama → seçim: ISBN + raf + sıra yazıldı.
  - Sonra eşleştir → bekleyenler → eşleştir: ayrılan sıraya yerleşti, bekleyen silindi.
  - Kitaplıkta yok → ekleme formu dolu → kaydet → sayıma dönüş, bekleyen silindi.
  - Raf karekodu okutulunca doğru raf açıldı. Konsol hatası yok.

## Bilinenler / sonraki adımlar

- **Gerçek telefonda denenmedi.** Linux'ta yerel okuyucu olmadığı için test hep WASM yolundan geçti.
  Android'de yerel, iPhone'da WASM yolu çalışacak; ilk denemeyi tek rafta yapın.
- Kamera izni için site HTTPS olmalı (istanbularsiv.org zaten öyle).
- Kapaktan yapay zekâ ile tanıma (barkodsuz eski kitaplar için) yapılmadı, isteğe bağlı sonraki adım.
- Katalogda "raf sırasına göre" sıralama henüz yok.
