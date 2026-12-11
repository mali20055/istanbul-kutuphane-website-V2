## Faz 2–9 raporu — Çalışan site (fixture veriyle), mobil uyum ve PWA

> Ortam: bulut oturumu (11 Aralık 2026). Canlı Firebase'e **hiç bağlanılmadı**. Her şey geliştirme
> modunda fixture verisiyle yapıldı ve denendi (`NEXT_PUBLIC_DATA_SOURCE=fixture`, parola `kitaplik`).
> Fixture'da 12 sentetik kitap var. Gerçek 2.300+ kitapla ölçüm kullanıcının bilgisayarında yapılacak.
> İstek: "siteyi belgelere göre tam çalışır hale getir, sadece Firestore'dan gerçek veriyi okuması kalsın;
> mobil uyumlu olsun, PWA olarak kurulacak."
> Faz 3 (canlı veri temizliği ve küçük kapak görselleri) canlı veriye yazdığı için **yapılmadı**.

### 1. Özet

- **Faz 2 tasarım ve iskelet:** token'lar (koyu ve açık tema), Cormorant / EB Garamond / Alegreya Sans / Cinzel,
  süsleme bileşenleri (şemse, varak çizgi, köşebent, siluet), UI kiti (Button, Field, Chip, Dialog/Drawer,
  Toaster, EmptyState). Uygulama kabuğu: masaüstünde üst çubuk, mobilde başlık ve 5 sekmeli alt çubuk
  (ortada "+"). Klavye kısayolları (`/`, Ctrl+K, N, G R/P/K, ?), çevrimdışı ve senkron hata şeritleri.
- **Faz 4 katalog:** MiniSearch ve Türkçe katlama, eş anlamlılar, sorgu dili (`yazar:`, `raf:`, `yıl:1950-1960`, `-hariç`),
  vurgulama. Fasetler: yazar, yayınevi, yıl histogramı, ebat, raf, etiket, konu ve akıllı filtreler.
  Sıralama `Intl.Collator('tr')` ile. Durum URL'de tutulur (nuqs). Sanal liste üç görünümde çalışır
  (kapak ızgarası, liste, raf sırtı). Kaydırma konumu hatırlanır. Çoklu seçimle rafa atama, etiket, CSV ve çöp kutusu.
- **Faz 5–6 detay, düzenleme, ekleme:** künye sayfası, kapak görüntüleyici, aynı yazar ve aynı yayınevi şeritleri,
  ←/→ ile önceki ve sonraki kitap. Silmek kitabı çöp kutusuna taşır (`books_trash`); 10 saniye "Geri al" süresi var.
  Form react-hook-form + zod ile. Mükerrer kitap uyarısı ve kaydedilmemiş değişiklik koruması var.
  "Kaydet ve yenisi" yayınevi, yıl, raf ve etiketi korur. Kapak eklemek için: sürükle-bırak (tüm sayfa), yapıştır,
  kamera veya galeri, HEIC dönüştürme, kırpma/döndürme, 1600 px JPEG ve 480 px WebP üretimi, baskın renk.
  Çevrimdışıyken kapaklar IndexedDB kuyruğunda bekler.
- **Faz 7 PWA:** manifest (kısayollar: Kitap Ekle, Ara), simgeler ve iOS açılış görselleri, kendi service worker'ımız.
  Kabuk önbelleklenir; sayfalar ağ-öncelikli açılır, 3,5 s sonra önbelleğe döner. Kapaklar sınırlı önbellekte tutulur.
  "Yeni sürüm hazır" bildirimi gelir. Kurulum kartı Android'de istem gösterir, iOS'ta 3 adımlı rehber.
  Firestore kalıcı önbelleği sayesinde katalog çevrimdışı açılır.
- **Faz 8–9 Mekân ve Kâtip:** salon ve raf ekleme, düzenleme, silme; raflara kitap atama; raf panelinden katalogda açma.
  Kâtip iki adımlı çalışır: sunucu soruyu genişletir, istemci en fazla 150 aday seçer, sunucu bunları akış hâlinde
  gerekçelendirir. Sunucu kimlik doğrulaması yapar (`LIBRARY_OWNER_UID`) ve hız sınırı uygular.
  Anahtar yoksa Kâtip dürüstçe "ulaşılamıyor" der ve yerel sonuçları gösterir.
- **Ayarlar:** tema, hareketi azalt, özgün imla, sık ızgara, yeni kitapta büyük harf. Çöp kutusundan geri yükleme
  ve kalıcı silme (onaylı). CSV ve JSON dışa aktarma, parola değiştirme, çıkış.

### 2. Yapılanlar

| Klasör / dosya | Ne işe yarıyor |
|---|---|
| `app/styles/tokens.css`, `app/globals.css` | DESIGN.md token'ları, koyu/açık tema, odak halkası, `prefers-reduced-motion` |
| `components/ui/*`, `components/ornament/*` | UI kiti ve süslemeler |
| `components/shell/*`, `app/(app)/layout.tsx` | Kabuk, alt sekmeler, kısayollar, şeritler |
| `lib/backend/*` | Firestore / fixture soyutlaması. Yazmalar varsayılan `merge`. Çevrimdışıyken commit beklenmez |
| `lib/store/collection.ts` | Genel canlı koleksiyon deposu. Ham belgeleri tutar, böylece çöp kutusuna **tam kopya** gider |
| `lib/books/mutations.ts`, `trash.ts`, `trash-actions.ts` | Ekle, düzenle, rafa ata, etiket, çöp kutusu ve geri yükleme |
| `lib/search/*` | Katlama, belirteçleme, eş anlamlılar, sorgu ayrıştırıcı, motor, vurgulama, sıralama, fasetler |
| `lib/catalog/*`, `components/catalog/*` | URL durumu, katalog hattı, arama çubuğu, filtre paneli, sanal sonuçlar, seçim çubuğu |
| `components/book/*`, `components/detail/*` | Kapak, kart, satır, sırt, güvenli zengin metin, detay sayfası |
| `lib/images/*`, `components/form/*` | Kapak hattı, bekleyen kapak kuyruğu, kırpma, kitap formu, otomatik tamamlama |
| `components/mekan/*`, `lib/shelves/*` | Mekân & Raf planı |
| `lib/server/*`, `lib/katip/*`, `app/api/katip/*`, `components/katip/*` | Kâtip (sunucu tarafı Gemini; anahtar istemciye gitmez) |
| `app/manifest.ts`, `app/sw.js/route.ts`, `lib/pwa.ts`, `components/pwa/*`, `public/icons/*`, `app/favicon.ico` | PWA |
| `components/settings/*`, `lib/settings*.ts`, `lib/export.ts` | Ayarlar, tema betiği (FOUC yok), dışa aktarma |

### 3. Kabul kriterleri

| Kriter | Durum | Kanıt |
|---|---|---|
| `typecheck && lint && test && build` | ✅ | Temiz. Vitest: 76 geçti, 24 atlandı (altın arama testleri `.data/fixtures/books.json` istiyor; kullanıcıda `npm run scripts:fixture` sonrası koşar) |
| E2E duman (390 + 1440) | ✅ | `playwright test`: 4/4. Konsol hatası yok (eksik `favicon.ico` 404'ü giderildi) |
| Her ekran 390 px ve 1440 px, yatay taşma yok | ✅ | Tüm rotalar Playwright ile gezildi, `scrollWidth ≤ innerWidth` |
| Uçtan uca akışlar (fixture) | ✅ | Kırpmalı ekleme; düzenleme; mükerrer uyarısı; çıkış onayı; salon/raf ekleme ve atama (`raf:A-03` araması 1 sonuç); çöp kutusu ve geri al; çöpteki kitap bağlantısı ve geri yükleme (raf korunuyor); shift ile aralık seçimi (4 kitap); mobil filtre çekmecesi ("N kitabı göster", URL `?akilli=aciklamali`, geri tuşu); açık tema; Kâtip yedek yolu |
| Dokunma hedefi ≥ 44 px | ✅ | Kabuk, form ve çekmece düğmeleri 44 px; alt "+" 56 px |
| Üretim paketinde fixture verisi yok | ✅ | `.next/static` içinde fixture metinleri arandı, sonuç boş. `getBackend()` üretimde daima Firestore |
| Arama < 50 ms (2.300 kitap), 60 fps kaydırma, mobil LCP < 2,5 s | ⏳ | Gerçek veri bu oturumda yok. Kullanıcı `npm run scripts:fixture` ile ölçer. A-12 (vektörler belgede ~17–24 MB) LCP'yi doğrudan etkiler |
| Çevrimdışı açılış | 🟡 | SW üretim derlemesinde kayıtlanıyor, `/sw.js` geçerli JS. Ziyaret edilmemiş `/kitap/[id]` çevrimdışıyken bölüm, katalog veya ana sayfa kabuğuna düşer. Gerçek cihazda denenmedi |
| `/impeccable audit + critique` | ❌ | Bu ortamda kurulu değil; kendi 390/1440 incelemem yapıldı (§9) |

### 4. Belgelerden sapmalar

- **Serwist yerine elle yazılmış SW** (`app/sw.js/route.ts`, her derlemede sürümlenir) → A-21.
- **Raf sırası sürükle-bırak yerine ok düğmeleriyle** değişir (mobilde daha güvenilir; sürükleme Faz 10'a).
- **Konular yalnız faset**; açıklamalar varsayılan aramada değil, ayrı "Açıklamalarda" bölümünde (A-13, K-16).
- **`tags` yeni alan** (K-15 onay bekliyor). `categories` salt okunur "Konu" olarak kullanılıyor (A-10).
- **Kâtip yalnız künyeyle** (ad, yazar, yayınevi, yıl) çalışıyor; açıklamalar ve `descriptionEmbedding` vektörleri kullanılmıyor (A-11, K-17).
- **"Diğer" filtreleri** (sayfa ve fiyat aralığı) yapılmadı.
- **Telefonun donanım geri tuşu**, kaydedilmemiş değişiklik korumasını atlayabiliyor (uygulama içi bağlantılar ve sekme kapatma korunuyor).
- **Detayda silme** sonrası sayfadan çıkılmıyor: "Çöp kutusunda" durumu gösteriliyor, böylece "Geri al" bildirimi kaybolmuyor.

### 5. Kullanıcıdan beklenenler

1. **A-01 / A-02 / A-19:** kilit seçeneği (A/B), ortak hesap ve UID, kuralların yayını (Faz 1'den bekliyor).
2. **Vercel ortam değişkenleri:** `NEXT_PUBLIC_FIREBASE_*` (6 adet). Kâtip için ayrıca yalnız sunucuda `GEMINI_API_KEY`,
   `LIBRARY_OWNER_UID` ve isteğe bağlı `GEMINI_MODEL` (A-07).
3. **Gerçek veriyle ilk deneme (yerelde):** `.env.local` ile `npm run dev`. Sonra `npm run scripts:fixture && npm run test`
   (altın arama testleri) ve `npm run scripts:measure-load` (A-12).
4. **A-12:** vektörler ayrı koleksiyona taşınsın mı? Katalog soğuk yüklemesinin hızı buna bağlı.
5. **A-20:** Storage CORS (isteğe bağlı, çevrimdışı kapaklar için).
6. **Faz 3:** küçük kapak görselleri ve veri temizliği scriptleri (dry-run ve onaylı, sizin bilgisayarınızda).
7. Merge sırası: PR #1 (Faz 1) → bu PR. `main`'e merge sizin onayınızla.

### 6. Bilinen sorunlar / teknik borç

- Ara commit'ler tek tek derlenmeyebilir; yalnız zincirin ucu (`faz-9-katip`) doğrulandı.
- Fixture küçük (12 kitap); fasetlerin ve sanal listenin büyük veri davranışı gerçek veriyle izlenmeli.
- `/mekan`'da raf sırası düğmeleri masaüstünde fareyle üzerine gelince görünür; mobilde raf panelinden düzenlenir.
- Katalog araç çubuğu 390 px'te iki satıra kırılıyor (kabul edilebilir, sıkışma yok).
- Kâtip gerçek Gemini ile denenmedi (anahtar yok); protokol ve yedek yol test edildi.

### 7. Eklenen bağımlılıklar

nuqs (URL durumu), @tanstack/react-virtual (sanal liste), minisearch (arama), react-hook-form + zod
(form; @hookform/resolvers zaten vardı), @radix-ui/react-dialog ve vaul (masaüstü diyalog ve mobil çekmece),
sonner (bildirim), react-easy-crop (kırpma), heic2any (iPhone HEIC), idb (bekleyen kapak kuyruğu),
jose (Kâtip API'sinde Firebase ID token doğrulama; `firebase-admin` gerekmez). Hepsi ARCHITECTURE.md listesinde
ya da gerekçesi burada.

### 8. QUALITY.md öz-puanı

| Başlık | Puan | Gerekçe |
|---|---|---|
| Bul (arama, filtre) | 8 | Motor ve sorgu dili tam, URL'de kalıcı; gerçek veriyle altın testler henüz koşmadı |
| Ekle | 8 | Sürükle-bırak, kamera, kırpma ve çevrimdışı kuyruk var; gerçek Storage'a yükleme denenmedi |
| Mobil / PWA | 7 | 390 px'te temiz, kurulabilir; gerçek iOS/Android cihaz ve çevrimdışı saha denemesi yok |
| Tasarım | 8 | Tema çerçevede, kapaklar önde, imza an tek (şemse); `/impeccable` denetimi yok |
| Erişilebilirlik | 8 | Klavye, odak, 44 px, `sr-only` başlıklar, azaltılmış hareket; ekran okuyucuyla tam tur yapılmadı |
| Veri güvenliği | 9 | Silme = çöp kutusu (tam kopya), `merge` yazma, üretimde fixture yok, sırlar sunucuda |

### 9. Ekran görüntüleri

`docs/reference/faz-2-9/`: `m-home`, `m-katalog`, `m-filtre`, `m-detay`, `m-ekle` (390 px, koyu);
`d-katalog`, `d-detay`, `d-kirp`, `d-mekan-dolu` (1440 px, koyu); `d-acik-home` (1440 px, açık). Hepsi fixture verisi.

### 10. Branch ve commit'ler

Zincir: `faz-1-firebase` → `faz-2-iskelet` → `faz-4-katalog` → `faz-5-detay` → `faz-6-ekleme` → `faz-7-pwa` →
`faz-8-mekan` → `faz-9-katip`. Hepsi push edildi. PR: `faz-9-katip` → `faz-1-firebase` (Faz 1 merge olunca tabanı `main` olur).
