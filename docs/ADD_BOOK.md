# ADD_BOOK.md — Kitap Ekleme ve Düzenleme

Hedef: telefonda kameradan kayda **30 saniye**. PC'de art arda 10 kitabı kesintisiz girmek.

## 1. Tek form, iki giriş

`/ekle` ve `/kitap/[id]/duzenle` aynı `BookForm` bileşenini kullanır. Fark: başlık, kayıt eylemi,
düzenlemede "Çöp kutusuna taşı" ve mevcut kapağı değiştirme.

Masaüstü yerleşim: solda kapak alanı (yapışkan, ~360px), sağda form. Mobil: üstte kapak alanı, altında
form, en altta yapışkan eylem çubuğu (Kaydet), klavye açıkken de görünür (`visualViewport` ile).

## 2. Kapak alanı: cihaza göre davranış

Cihaz algılaması kullanıcı aracısına göre değil, **yeteneğe** göre: `matchMedia('(pointer: coarse)')`
ve `(hover: none)` → dokunmatik birincil. İki moddaki düğmeler her cihazda erişilebilir. Sadece
**öne çıkan** değişir.

### 2.1 PC / fare-klavye (öne çıkan: sürükle-bırak)
- Büyük bırakma bölgesi: kapak oranında çerçeve, ortada "Kapak görselini buraya sürükle", altında
  "veya dosya seç · Ctrl+V ile yapıştır".
- **Sayfanın tamamı** bırakma hedefidir: dosya pencereye girince tüm ekranda bırakma katmanı açılır
  (`MOTION.md` İmza 6). Formun neresine bırakılırsa bırakılsın kapak olur.
- **Panodan yapıştırma:** form odaktayken `Ctrl+V` ile görsel (ekran görüntüsü, tarayıcıdan kopyalanan görsel).
- **Tarayıcıdan sürüklenen görsel:** `text/uri-list` gelirse ve CORS izin verirse indir. İzin vermezse
  "Bu görseli doğrudan alamadım. Bilgisayarına kaydedip sürükle" mesajı.
- Kabul edilen türler: JPEG, PNG, WebP, HEIC/HEIF (iPhone'dan bilgisayara aktarılmış), GIF (ilk kare).
  En fazla 25 MB girdi. Çok sayfalı/animasyonlu görselde ilk kare.
- Birden fazla dosya bırakılırsa: ilki kapak, kullanıcıya "Toplu ekleme" önerilir (v1.1, şimdilik uyarı).

### 2.2 Telefon / dokunmatik (öne çıkan: kamera)
- İki büyük düğme: **"Kamerayla çek"** ve **"Galeriden seç"**.
- Kamera: `<input type="file" accept="image/*" capture="environment">`. Doğrudan arka kamera açılır.
  Yerel kamera uygulaması kullanılır: en iyi görüntü kalitesi, odak, flaş, iOS ve Android'de PWA
  içinde de çalışır. (Kendi `getUserMedia` önizlemesi v1'de yok. Yerel kamera daha güvenilir.)
- Galeri: aynı input `capture` olmadan.
- Çekim sonrası doğrudan kırpma ekranına geçilir.

## 3. Görsel hattı (istemcide, hepsi `lib/images/` altında saf fonksiyonlar)

```
dosya ─▶ türü doğrula ─▶ (HEIC ise heic2any ile JPEG'e çevir, dinamik import)
      ─▶ createImageBitmap(file, { imageOrientation: 'from-image' })   // EXIF yönü düzelir
      ─▶ KIRPMA ekranı (kullanıcı) ─▶ kırpılmış bitmap
      ─▶ tam boy:  uzun kenar 1600px, JPEG q=0.85      (OffscreenCanvas varsa worker'da)
      ─▶ küçük:    uzun kenar 480px,  WebP q=0.80 (WebP kodlanamıyorsa JPEG)
      ─▶ önizleme: anında forma (object URL), yükleme arka planda başlar
```

**Kırpma ekranı** (`react-easy-crop`):
- Varsayılan oran serbest, hızlı seçenekler: "Kitap (2:3)", "Kare", "Serbest".
- Döndür 90°, ince döndürme kaydırıcısı (±15°, eğik çekimler için).
- Çift dokunuş/tekerlek ile yakınlaştırma. Büyük "Kırp ve kullan" ve "Atla (olduğu gibi kullan)".
- Mobilde tam ekran, düğmeler başparmak bölgesinde.
- (v1.1 fikri: kapak kenarlarını otomatik algılama + perspektif düzeltme. v1'de yok.)

Meta veri temizliği: canvas'tan yeniden kodlama EXIF/GPS bilgisini zaten siler. Bu bilinçli bir özelliktir.

## 4. Yükleme ve atomik kayıt

Android'deki "atomik yazma" fikri korunur, web'e uyarlanır:

1. **Kimlik önce:** form açılınca `newId = doc(collection(db,'books')).id` üretilir.
2. **Yükleme hemen başlar:** kapak seçilip kırpılınca kullanıcı formu doldururken arka planda
   `uploadBytesResumable` ile `kapak_gorselleri/{newId}.jpg` ve `kapak_kucuk/{newId}.webp` yüklenir.
   İlerleme halkası kapak üzerinde.
3. **Kaydet'e basılınca:** yükleme bitmediyse bitmesi beklenir (düğmede ilerleme). Bitince URL'ler
   alınır, `setDoc(books/{newId}, {...alanlar, imageUrl, thumbUrl, coverPath, coverSyncStatus:'synced', id, createdAt, updatedAt})`.
4. **Hata durumları:**
   - Yükleme 3 kez başarısız (1 sn, 2 sn, 4 sn bekleyerek) → "Kapak yüklenemedi. Kitabı kapaksız kaydet
     veya tekrar dene." Veri asla kaybolmaz.
   - Firestore yazımı başarısız → yüklenen görseller silinir (yetim önleme), form verisi korunur.
   - Kullanıcı kapağı değiştirirse/kaldırırsa önceki yükleme iptal edilir.
   - Kullanıcı kaydetmeden çıkarsa: sadece bu oturumda yüklenmiş ve belgeye bağlanmamış dosyalar silinir.
5. **Düzenlemede kapak değişimi:** aynı yola üzerine yazılır. URL token'ı değiştiği için önbellek
   sorunu olmaz. Eski token'sız URL'ler için `?v=updatedAt` eklenir.

## 5. Form alanları

| Alan | Bileşen | Kurallar |
|---|---|---|
| ISBN | metin + "Okut" (kamera) + "Bilgileri getir" | K-29: geçerli ISBN girilince Google Books, Open Library, Crossref, Internet Archive'a aynı anda sorulur; bulunan baskılar listelenir, kullanıcı seçtiğini forma yazdırır (kapak isteğe bağlı). Kitaplıkta aynı ISBN varsa uyarı. Kayıtta 13 hane tiresiz |
| **Kitap adı*** | metin, büyük | Zorunlu, 1–500 karakter. Yazarken mükerrer kontrolü (§6) |
| Yazar(lar) | çoklu değer girişi (çip) + otomatik tamamlama | Mevcut 1.587 yazardan öneri (katlanmış arama). Enter/virgül yeni yazar. Kayıtta `author` alanına ", " ile birleştirilir |
| Yayınevi | otomatik tamamlamalı metin | Mevcut 941 yayınevinden öneri, sayılarıyla. Yeni değer serbest |
| Yayın yılı | sayı, `inputmode="numeric"` | 1400–(bu yıl+1). Dışındaysa uyarı ama engel değil |
| Sayfa | sayı | 1–10000 |
| Ebat | metin + hızlı çipler | Çipler: koleksiyonda en sık 8 ebat (13,5x19,5 · 13,5x21 · 16,5x24 · 14x21 · 17x24 · 16x24 · 13x19,5 · 14x20). Biçim "GxY cm" önerilir, zorlanmaz |
| Alış fiyatı (₺) | para girişi | tr-TR biçim: "1.250,50". `inputmode="decimal"` |
| Güncel değer (₺) | para girişi | Boşsa alış fiyatı önerilir (tek dokunuşla kopyala) |
| Raf | aranabilir seçim | Tanımlı raflar: "A-03 · adı" (tek salon, K-58). Raf yoksa "Raf ekle" → 3D kütüphane planı (`/panel/plan`); raflar yalnız orada oluşturulur |
| Etiketler | çip girişi + öneri | Mevcut etiketlerden öneri, yeni etiket oluşturma |
| Açıklama / Not | çok satırlı, otomatik büyüyen | Serbest |

- Doğrulama: zod şeması (`lib/books/formSchema.ts`), react-hook-form. Hata mesajları alanın altında, Türkçe, insan diliyle.
- Yazım: kullanıcı nasıl yazarsa öyle kaydedilir (trim + çoklu boşluk tek). Koleksiyonun geri kalanı
  BÜYÜK HARF olduğu için ayarlarda "Yeni kitapları büyük harfle kaydet" seçeneği (varsayılan: açık,
  tutarlılık için, `DECISIONS.md` K-09). Görüntüleme her durumda `formatTitle` ile.
- Alanlar arası geçiş: mobilde klavyenin "İleri" tuşu bir sonraki alana geçer (`enterKeyHint`).

## 6. Mükerrer kontrolü ("Bu kitap zaten var mı?")

Kitap adı alanında 3+ karakterden sonra, 150 ms debounce ile:
- Arama motoruyla (`SEARCH.md`) sadece ad + yazar alanlarında ara.
- Skoru yüksek ilk 3 sonuç form altında kapaklarıyla belirir: "Benzer kitaplar zaten kitaplığında:".
  Her biri tıklanınca yeni sekmede/sayfada detay açılır (form verisi kaybolmaz).
- Katlanmış ad birebir aynıysa belirgin uyarı (altın değil, kehribar/uyarı rengi): "Bu adla bir kitap zaten var".
- Engellemez: aynı kitabın ikinci nüshası olabilir. Kaydet'te tekrar sormaz.

## 7. Çevrimdışı ekleme

- Firestore yazımları çevrimdışıyken yerel önbelleğe yazılır ve bağlantı gelince otomatik gönderilir.
- Storage yüklemesi çevrimiçi gerektirir. Çevrimdışıyken:
  1. Görseller (tam + küçük blob) IndexedDB'de `pendingCovers` tablosuna yazılır.
  2. Kitap belgesi `coverSyncStatus: 'pending'` ile kaydedilir (kapak yerine yerel önizleme gösterilir).
  3. Bağlantı gelince (`online` olayı + uygulama açılışında) kuyruk işlenir: yükle → belgeyi güncelle → kuyruktan sil.
  4. Kullanıcıya rozet: "1 kapak yüklenmeyi bekliyor".
- Background Sync API sadece Chromium'da var. Kuyruğu uygulama açıkken işlemek yeterli ve her tarayıcıda çalışır.

## 8. Art arda ekleme modu

- "Kaydet ve yenisini ekle" (masaüstünde `Ctrl+Shift+Enter`): kayıt sonrası form temizlenir. **Yayınevi,
  yıl, ebat, raf ve etiketler korunur** (aynı seriden kitaplar art arda girilir). Başlık alanına odaklanılır.
- Kayıt onayı kısa ve tatmin edici (`MOTION.md` İmza 7: mühür), akışı kesmez.

## 9. Düzenleme ve silme

- Düzenleme formu mevcut değerlerle dolu. Değişmeyen alanlar yazılmaz (sadece fark + `updatedAt`).
- Kaydedilmemiş değişiklikle çıkışta onay ("Değişiklikler kaydedilmedi. Çık / Kal").
- **Çöp kutusuna taşı:** onay iletişim kutusu → `books_trash`'e taşı → katalogda kaybolur → 10 sn
  "Geri al" bildirimi. Çöp kutusu `/ayarlar` altında. Kalıcı silme orada, ayrı onayla. Kalıcı silmede
  kapak dosyaları da silinir.

## 10. Kabul kriterleri

- [ ] 390px telefonda (iOS Safari + Android Chrome, kurulu PWA dahil) "Kamerayla çek" arka kamerayı açar, kırp, kaydet akışı < 30 sn.
- [ ] 1440px masaüstünde bir JPEG/PNG/HEIC dosyası pencerenin herhangi bir yerine bırakılınca kapak olur.
- [ ] `Ctrl+V` ile panodaki ekran görüntüsü kapak olur.
- [ ] EXIF yönü yanlış (yan çekilmiş) telefon fotoğrafları doğru yönde görünür.
- [ ] 12 MB'lık bir telefon fotoğrafı ~300 KB tam + ~30 KB küçük görsele iner.
- [ ] Yükleme sırasında bağlantı kesilirse veri kaybolmaz, kapak bağlantı gelince yüklenir.
- [ ] Mükerrer uyarısı: `BİZANS` yazınca adı "BİZANS" olan mevcut kitap kapağıyla görünür.
- [ ] Art arda modda yayınevi/yıl/ebat/raf korunur.
- [ ] Silinen kitap çöp kutusundan geri yüklenince kapağı ve tüm alanlarıyla geri gelir.
