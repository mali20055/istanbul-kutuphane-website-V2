# Öneriler turu raporu: hatalar, performans, Ö1–Ö7, fotoğrafla sayım, istatistik (16 Aralık 2026)

Kullanıcının isteği: *“Sen bu özelliği ekle. Bu ve diğer bütün önerilerini de ekle Ö7'ye kadar olanları. İstatistik
sayfasını detaylı yap, üstünkörü yapma ve ayrıca kaliteli grafik kütüphaneleri kullan. Performans iyileştirmelerini
de uygula, hataları düzelt.”*

“Bu özellik” = kullanıcının önerdiği **fotoğrafla raf sayımı**: ISBN'i eksik kitapların künye sayfası raf raf
fotoğraflanır, yapay zekâ ISBN'i okur, kitapla eşleştirir, rafını atar.

Dayanak raporlar: `site-analizi.md` (hatalar H1–H29, puan 7,3/10), `arastirma-oneriler.md` (Ö1–Ö19, karar soruları).
Kararlar: `DECISIONS.md` **K-42…K-52**; açık sorular **A-26…A-30**.

---

## Öneriler turu raporu

### 1. Özet

- **Hatalar:** H1–H27 düzeltildi. H28 tasarım gereği kaldı (ana sayfa LCP'si açılış gösterisine bağlı). H29'un
  başlık sorunu düzeltildi; beş sayfada Lighthouse erişilebilirlik 1,0. Analizin §3.2 küçük bulguları da kapandı.
  Ayrıca bu turda bulunan, K-36'dan beri duran bir hata düzeltildi: telefonda düğmeli sayfa başlıkları harf harf
  kırılıyordu.
- **Yeni özellikler:**
  - Fotoğrafla raf sayımı (`/panel/sayim/fotograf`).
  - Ö1 Sahaf modu (`/sahaf`) ve Ö2 Aranan kitaplar (`/panel/aranan`).
  - Ö3 ayrıntılı İstatistik (`/istatistik`, ECharts).
  - Ö4 Künyeden doldur (kitap formu).
  - Ö5 çift kayıtlar, Ö6 veri kalitesi ve ad birleştirme (`/panel/veri`).
  - Ö7 tam yedek ve hatırlatma.
- **Performans:**
  - Kabuk artık sunucuda çiziliyor (H16): Lighthouse mobilde katalog 0,47 → 0,63, LCP 7,5 → 3,3 sn.
  - Ziyaretçi kataloğu CDN'den geliyor, Firebase SDK'sı inmiyor: katalog JS'si 624 → 407 KB, kitaplar 6,5–7,5 sn
    yerine 3,2–3,8 sn'de görünüyor.
  - Yazı tipleri, arama dizini, önyükleme ve paket temizliği.
- **Güvenlik ve veri:**
  - Next.js 16.5.2 güvenlik sürümü.
  - Kuyruktaki yazmalar artık çıkışta kaybolmuyor.
  - Kapak dosyaları silinmiyor.
  - Kâtip sınırı sunucu örnekleri arasında paylaşılabiliyor (Upstash isteğe bağlı).
- **Öz-puan:** 7,3 → **≈ 8,2 / 10** (§8; ağırlıklar analiz raporundaki gibi).

### 2. Yapılanlar

**Hatalar ve veri güvenliği** (commit `3732274`, `688d9ab`, `1bcb044`, `c9879ba`, `5512613`, `3b37a70`, `835f0f1`)

| Hata | Ne düzeldi | Ana dosyalar |
|---|---|---|
| H1 | Next.js 16.5.0 → 16.5.2 (15 Aralık güvenlik sürümü) | `package.json` |
| H2–H4 | Kayıt sunucu onayını en çok 8 sn bekler, gelmezse “cihaza kaydedildi, bağlantı gelince gönderilecek” der. Bekleyen yazma sayısı şeritte görünür. Gönderilmemiş değişiklik varken çıkış önce sorar | `lib/books/write-feedback.ts`, `lib/backend/pending.ts`, `components/shell/OfflineBanner.tsx`, `lib/auth/session.ts` |
| H5, H6 | Kaydedilirken formdan çıkılsa da yeni kitabın kapağı silinmez. Takılan yükleme 30 sn sonra yeniden denenir. Başarısız iş saklanmaz | `lib/backend/firestore-backend.ts`, `lib/images/useCover.ts`, `components/form/BookForm.tsx` |
| H7, H8 | Salon silme onayı 3B planın da gideceğini söyler. Plan taslağı yalnız kayıtta ya da “At” denince silinir | `components/mekan/Mekan.tsx`, `components/plan/PlanEditor.tsx` |
| H9–H11 | `"II. Abdülhamid"` ve `"XIX. yüzyıl"` bulunur. ISBN birebir aranır, 10↔13 çevrilir. Rakamlı terimde bulanıklık yok. `1950-1970` yıl süzgecidir. `-yazar:`/`-raf:` dışlar. `raf:A-3` = A-03. Katalog yüklenirken “bulamadım” denmez | `lib/search/engine.ts`, `queryParser.ts`, `tokenize.ts`; `tests/search/engine.test.ts` |
| H12, H13 | `/tarih`'te bir kaydırma bir sahne ilerletir (önce 2–7 sahne atlıyordu). Sekme gizlenince müzik hemen durur | `components/tarih/Film.tsx`, `components/tarih/music.ts` |
| H14 | Kâtip ziyaretçi sayacı Upstash tanımlıysa orada (yoksa bellekte). Seçim adımı bilete bağlı. Başka siteden gelen istek reddedilir. Zaman aşımları eklendi | `lib/server/limits.ts`, `lib/server/auth.ts`, `app/api/katip/*` |
| H15 | Sahipte ve kurulu uygulamada `storage.persist()` istenir. SW kusurları düzeldi: bayat kapak bağlantısı, önbellek yazma hatası, depolama %80 budaması | `app/sw.js/route.ts`, `components/pwa/PwaClient.tsx` |
| H16 | `(app)` kabuğu sunucuda çiziliyor. Açılış töreni boyamadan önce karar veriyor (`<html data-intro>`) | `app/(app)/layout.tsx`, `lib/motion/intro.ts`, `lib/settings-script.ts` |
| H17–H22, H25, H26 | Ayrıntısı aşağıda, “Performans” başlığında | |
| H23, H24, H27 | “Tekrar dene” kataloğu boşaltmadan bağlanır. Yarım kalan toplu işin kaçının yazıldığı söylenir. Salon ve raf hataları da şeritte | `lib/store/collection.ts`, `lib/backend/firestore-backend.ts`, `components/shell/SyncErrorBanner.tsx` |
| H29 | “Bulunamadı” ekranında `h1` var. Lighthouse erişilebilirlik 1,0 (/, /katalog, /istatistik, /sahaf, /tarih) | |
| §3.2 | Kırpma 3200 px ile sınırlı (iPhone tuval sınırı). Nesne URL'leri bırakılıyor. iPhone'da bip çalıyor. Zod hata metinleri Türkçe. Kâtip 403 mesajları ayrıldı. Süzgeç listesi 300'de kesilmiyor. `/tarih` klavye kusurları düzeldi | çeşitli |
| Yeni | Telefonda düğmeli sayfa başlığı harf harf kırılıyordu (“ARA/NAN/KİTA/PLA/R”; K-36'dan beri). Metin sütununa 24rem taban verildi, düğmeler alt satıra iniyor | `components/shell/PageHead.tsx` |

**Performans** (commit `6d9a9b6`, `887c3d7`, `5a80bc8`)

- **Arama dizini:** harf katlama önbelleği ile dizin ~%35 daha hızlı kuruluyor (H19). Raf değişince yalnız kodu
  değişen kitaplar yeniden dizinleniyor: 130 ms → ~1 ms (sayımda her okutmada).
- **Görseller ve önyükleme:**
  - Gravür levhaları CORS kipinde iniyor, iki kez inmiyor (H17).
  - `/tarih` bağlantıları yalnız üstüne gelince ya da dokununca önceden indiriliyor (H18).
- **Yazı tipleri:**
  - Amiri yalnız sitedeki Osmanlıca sözlerin harflerini içeriyor: 109 → 30 KB (H20).
  - İtalik EB Garamond önceden yüklenmiyor; önyükleme 486 → 368 KB (H21).
  - Bu turda yeni başlıklar için eksik iki harf (ئ, ف) eklendi.
- **Yerleşim kayması:** sayfa en az bir ekran boyunda; altbilgi yüklenirken itilmiyor (H22).
- **Paketler:**
  - Storage SDK yalnız kapak yüklerken iniyor (H25).
  - Beş kullanılmayan paket kaldırıldı (H26).
  - Motion LazyMotion ile küçüldü (K-42).
  - Firebase 13.5.1.
- **Ziyaretçi kataloğu CDN'den** (K-51):
  - Ziyaretçi kataloğu `/api/katalog` adresinden tek JSON olarak alıyor (sunucu Firestore REST'i kimliksiz okuyor;
    Vercel CDN'i 60 sn taze, 10 dk bayat, hata olursa 1 gün eski kopya veriyor).
  - Ziyaretçide Firebase SDK'sı hiç inmiyor.
  - Oturum (Auth) yalnız `/giris`'te, `/panel`'de ya da bu cihazda sahip girişi bilindiğinde açılıyor.
  - Son katalog Cache Storage'da tutuluyor (çevrimdışı açılış için).
  - **Yedek yol (bu turun sonunda eklendi):** CDN çevrim içiyken hata verirse ve cihazda kopya yoksa ziyaretçi o
    oturum için eskisi gibi Firebase'den okuyor. Böylece CDN'in canlıda denenmemiş olması kimseyi boş katalogda
    bırakmıyor (`lib/books/cdn-source.ts` `onCatalogFailure`, `lib/books/store.ts` `fallBackToFirebase`).

**Yeni özellikler** (commit `9c50cd3`, `cc2f551`, `f83a2e6`, `4d0283b`)

| Özellik | Yer | Ne yapar | Ana dosyalar |
|---|---|---|---|
| Fotoğrafla raf sayımı (kullanıcının fikri) | `/panel/sayim/fotograf` | Raf seçilir, künye sayfaları çekilir (uygulama içi kamera 4K'ya dek, galeri, sürükle-bırak). Gemini künyeyi okur; sağlaması tutmayan ISBN atılır, tahmin yok. Eşleştirme motoru (ISBN, nadirlik ağırlıklı ad benzerliği, yazar, yayınevi, yıl, cilt) sonuçları dört gruba ayırır: kesin / hangisi / katalogda yok / okunamadı. **Yazmadan önce kontrol listesi**; tek seferde kaydet (raf, sıra, eksikse ISBN; merge, ≤450'lik parçalar) ve toplu geri al. Oturum IndexedDB'de, sayfa kapansa da kalır | `app/api/kunye/route.ts`, `lib/server/kunye.ts`, `lib/kunye/*`, `lib/sayim/photo-*.ts`, `components/sayim/PhotoCount.tsx`, `usePhotoSession.ts` |
| Ö4 Künyeden doldur | kitap formu | Künye fotoğrafından yalnız **boş** alanlar dolar; dolan alanlarda “künyeden” işareti çıkar | `components/form/KunyeFill.tsx`, `components/form/BookForm.tsx` (`applyKunye`) |
| Ö1 Sahaf modu | `/sahaf` (herkese açık) | Barkod ya da ISBN → “bende var / yok” ve rafı. ISBN kayıtlı değilse künye bulunur, kitaplıkta adıyla aranır; eşleşene ISBN tek dokunuşla yazılır (sahip; geri alınabilir) | `components/sahaf/*`, `lib/sahaf/*` |
| Ö2 Aranan kitaplar | `/panel/aranan` | İstek listesi (`wishlist`, yalnız sahip). Sahafta ve Bul'da “Aradığın kitap” diye çıkar. “Aldım” kitap formunu doldurur | `components/wishlist/*`, `lib/wishlist/*`, `firestore.rules` |
| Ö5 Olası çiftler | `/panel/veri` | Aynı ad + yazar ya da aynı ISBN, yan yana. “Bunu tut” boş alanları tamamlar, fazlasını **çöp kutusuna** taşır (`mergedInto`). “Ayrı kitaplar” işareti `notDuplicateOf` alanında | `lib/quality/duplicates.ts`, `lib/quality/mutations.ts`, `components/quality/*` |
| Ö6 Veri kalitesi + ad birleştirme | `/panel/veri` | Eksik ya da şüpheli dokuz alan, her biri katalogda *Bakım* süzgeciyle açılır. Aynı yazarın/yayınevinin farklı yazımları: önizleme → JSON yedeği → yalnız o alan merge → geri al | `lib/quality/*` |
| Ö7 Yedek | `/panel` | Tam yedek: kitaplar ham haliyle, çöp kutusu, salonlar, raflar, aranan listesi (`scripts/backup.mjs` biçimi). 30 günde bir hatırlatma. Firestore zamanlanmış yedeğinin tarifi | `lib/backup/*`, `docs/FIREBASE.md` §8 |
| Ö3 İstatistik | `/istatistik` (herkese açık; değer bölümü yalnız sahibe) | **Bölümler:** genel bakış, konular ve birlikte görülen konular, on yıllar ve yıllar, yazarlar ve yayınevleri, sayfa ve ebat, adda geçen semtler, raf doluluğu (3B plandan), alan kapsamı, eklenme, değer. **Grafikler:** ECharts 6 (SVG çizici, aria); her grafiğin tablo ikizi var, çubuğa dokununca Envanter o süzgeçle açılır. **Veri dürüstlüğü:** bilinmeyen değer sayılmaz, dışarıda kalan kayıt sayısı her grafikte yazar. **Palet:** renk körlüğü ve kontrast denetiminden geçti | `lib/stats/compute.ts`, `lib/stats/echarts-setup.ts`, `components/stats/*` |

**Belgeler:**
- `DECISIONS.md`: K-42…K-52, A-26…A-30; A-05 güncellendi.
- `DATA.md`: `notDuplicateOf`, `mergedInto`, `wishlist`, yedek biçimi, §9 katalog yükü.
- `FIREBASE.md`: wishlist kuralı, kimliksiz REST, yeni ortam değişkenleri, maliyet.
- `PRODUCT.md`: güncel rota haritası §4.1, ekranlar §5.9–§5.13.
- `ARCHITECTURE.md`: yığın tablosu, H16 kuralları, ziyaretçi yolu, tembel oturum.
- `PWA.md` (katalog önbelleği), `MOTION.md` (LazyMotion), `CLAUDE.md` durum tablosu, `.env.example`
  (`GEMINI_KUNYE_MODEL`).

### 3. Kabul kriterleri

| Ölçüt | Durum | Kanıt |
|---|---|---|
| Fotoğrafla sayım: künye okunur, eşleşir, raf atanır | ✅ (kod + test) | `kunye-read`, `kunye-route`, `photo-match`, `photo-review` birim testleri. Uçtan uca denendi: örnek veri, sahte künye okuması, 390 ve 1440; kamera Chromium'un sahte kamerasıyla |
| Fotoğrafla sayım: **yazmadan önce kontrol**, merge, ≤450'lik parça, geri al | ✅ | `photo-review.test.ts`, `sayim.test.ts`. Yazma yalnız “Kaydet”le |
| Fotoğrafla sayım gerçek telefonda ve gerçek Gemini ile | ❌ denenmedi | Bu oturumda gerçek cihaz ve canlı anahtar yok (§6) |
| Ö1 Sahaf: var/yok + raf; ISBN'siz kitap adla bulunur | ✅ | `sahaf-check.test.ts`, ekran `sahaf-sonuc-390-koyu.webp` |
| Ö2 Aranan: yalnız sahip okur/yazar | ✅ (emülatör) | `tests/rules` wishlist testleri. **Kural canlıda yayınlanmadı** (kullanıcıda) |
| Ö3 İstatistik ayrıntılı, kaliteli grafik kütüphanesi | ✅ | 10 bölüm, ECharts, tablo ikizleri, `stats.test.ts`. Ekranlar `istatistik-*.webp` |
| Ö3 Ziyaretçiye fiyat ya da değer görünmez | ✅ | Ziyaretçi denemesi: sayfada `₺` yok, değer bölümü yok |
| Ö4 Künyeden doldur yalnız boş alanları doldurur | ✅ (kod + uçtan uca) | `applyKunye` dolu alanı atlar (kod). Uçtan uca: “katalogda yok” → form künyeden dolu açılır → kaydet → sayıma döner. Okuma doğrulaması `kunye-read.test.ts`. Formun kendisine birim testi yok (§6) |
| Ö5 Çift birleştirme siler değil **çöp kutusuna taşır** | ✅ | `quality-duplicates.test.ts`. `books_trash` kaydında `mergedInto` |
| Ö6 Ad birleştirme: önizleme, yedek, yalnız o alan, geri al | ✅ | `quality-names.test.ts`, `quality.test.ts` |
| Ö7 Tam yedek bilinmeyen alanları korur | ✅ | `backup.test.ts` (Android'den kalan alanlar ham haliyle) |
| H1–H27 düzeltildi | ✅ | Her hata için birim testi ya da deney (commit mesajlarında) |
| Ziyaretçi Firebase SDK'sı indirmez | ✅ | Emülatör denemesi: ziyaretçide 0 Firebase isteği, 0 Firebase JS dosyası (10 rota). Sahipte 15 rota temiz |
| CDN düşerse ziyaretçi yine kitapları görür | ✅ (emülatör) | `/api/katalog` bilerek 502'ye düşürüldü: 2.480 kitap 1,4–1,8 sn'de Firebase'den, hata yazısı yok (390 ve 1440) |
| Canlı Vercel CDN'i önbellekten veriyor (`x-vercel-cache: HIT`) | ❌ denenmedi | Önizleme dağıtımı yapılmadı (§6) |
| 390 ve 1440'ta taşma yok, konsol hatası yok | ✅ | Örnek veri kipinde ziyaretçi ve sahip rotaları. Başlık düzeltmesi sonrası 390/768/1440 ölçüldü |
| `typecheck`, `lint`, `test`, `build`, `test:e2e` | ✅ | Tip ve lint temiz. **367 test geçti, 25 atlandı** (36 dosya; atlananlar emülatör ve gerçek fixture bekleyen altın testler). Derleme 31 sayfa. E2e **10/10** (390 + 1440) |

### 4. Belgelerden sapmalar

- **Grafikler:** araştırma raporu “elle SVG” önermişti. Kullanıcı “kaliteli grafik kütüphanesi” istediği için
  ECharts seçildi (K-43; Recharts, visx ve Chart.js ile karşılaştırması orada).
- **Rota tablosu:** `PRODUCT.md`'deki rota tablosu `/panel` ve yeni sayfaları içermiyordu; §4.1 güncel harita
  olarak eklendi.
- **Yığın listesi:** `ARCHITECTURE.md`'nin yığın tablosu artık kullanılmayan paketleri sayıyordu (cva,
  `@gsap/react`, typography). Düzeltildi.
- **Başlık hatası:** `PageHead` K-36'dan beri düğmeli sayfalarda telefonda başlığı harf harf kırıyordu. Belgede
  yazılı değildi; düzeltildi.
- **Ziyaretçi okuma yolu:** belgeler ziyaretçinin Firebase SDK'sı ile okuduğunu varsayıyordu. K-51 ile değişti,
  `ARCHITECTURE.md` §5–6, `DATA.md` §9 ve `PWA.md` §4 yeniden yazıldı.
- **Cevapsız sorular:** araştırma raporunun karar soruları 3–8 cevapsız kaldı. Önerilen yollar uygulandı ve her
  biri DECISIONS'ta “(Soru N cevapsız; önerilen yol)” diye işaretlendi; geri dönülebilir.

### 5. Kullanıcıdan beklenenler

1. **Canlıya alma:** `claude/admiring-euler-bkzlsx` için PR açılıp `main`'e birleştirilsin mi? Vercel otomatik yayınlar.
2. **Firestore kuralları:** `wishlist` kuralı yayınlanmadan Aranan kitaplar canlıda “izin yok” der. Komutlar:
   `npm run rules:check`, sonra `npx firebase deploy --only firestore:rules`. Bu iş kullanıcıda.
3. **Ziyaretçi gecikmesi (A-26):** ziyaretçi değişiklikleri en geç ~1 dk (CDN bayatsa ~10 dk) sonra görür. Uygun mu?
4. **Upstash (A-27):** Kâtip sınırının gerçekten tutması için ücretsiz hesap ve iki değer Vercel'e girilsin mi?
   İsteğe bağlı.
5. **Speed Insights (A-28):** Vercel panelinden açılsın mı? Ücretsiz katman bilgisi doğrulanmadı.
6. **Zamanlanmış yedek (A-05):** Blaze planında, küçük ücretli. Tarif panelde ve `FIREBASE.md` §8'de.
7. **Künye modeli (A-29):** ilk gerçek raf denemesinden sonra flash-lite yetiyor mu, birlikte bakalım.
8. **Gerçek cihazda deneme:** fotoğrafla sayım ve sahaf modu gerçek telefonda bir rafla denenmeli. Önce evdeki kitaplarla, kütüphaneye yazmadan denenebilir: `/panel/sayim/fotograf/demo` (aşağıdaki ek).
9. **Sonraki tur (A-30):** Ö8–Ö19'dan hangileri? Telefon Android mi iPhone mu, kitap ödünç veriliyor mu?
10. **Hatırlatma (A-22):** Kâtip “çok çok daha” geliştirilecekti. Sıradaki büyük işlerden biri olarak bekliyor.

### 6. Bilinen sorunlar / teknik borç

- **Arama dizini ana iş parçacığında kuruluyor.** Veri yüklüyken Lighthouse TBT'si katalogda 1.730–2.760 ms. Asıl
  çare dizini Web Worker'a taşımak; büyük bir iş, ayrı tura bırakıldı.
- **H28:** ana sayfa LCP'si açılış gösterisinin sonuna bağlı (~5–7 sn). Tasarım gereği; gösteri kısaltılmadıkça
  ölçüt böyle kalır. Veri yüklüyken ana sayfa Lighthouse 0,38–0,39.
- **Fotoğrafla sayım** gerçek telefonda ve gerçek Gemini ile denenmedi. Küçük puntolu ya da Osmanlıca künyelerde
  okuma oranı bilinmiyor (A-29).
- **CDN kataloğu canlı Vercel'de denenmedi.** Canlıya alındıktan sonra yapılacak kontrol:
  - `curl -sI https://istanbularsiv.org/api/katalog` iki kez çalıştırılır; ikincisinde `x-vercel-cache: HIT`
    beklenir.
  - 502 gelirse Vercel günlüğünde hata satırına bakılır.
  - O sırada ziyaretçiler yedek yol sayesinde Firebase'den okumaya devam eder; tarayıcı konsolunda
    `[katalog] … Firebase ile okunuyor` uyarısı görünür.
- **Kimliksiz okuma kurallara dayanıyor.** `/api/katalog` Firestore REST'i API anahtarsız ve kimliksiz okuyor; bu,
  `books_public`, `halls` ve `shelves`'in kurallarda herkese açık olmasına dayanıyor. Kurallar ileride kapatılırsa
  uç nokta 502 verir; ziyaretçi yedek yola düşer, o da aynı kurallarla okuyamaz.
- **Kâtip sınırı:** Upstash girilmezse ziyaretçi sınırı her sunucu örneğinde ayrı tutulur (gevşek).
- **Aranan kitaplar:** `wishlist` kuralı yayınlanana kadar canlıda çalışmaz.
- **Tekrar açılış:** telefonda tekrar açılış (service worker + önbellek) bu turda yeniden ölçülmedi.
- **Altın testler:** 25 test hâlâ gerçek fixture ya da emülatör bekliyor (önceki turlardan).
- **Künyeden doldurmanın** “yalnız boş alan” kuralının ayrı birim testi yok; kural `BookForm` içinde. Ayrı bir
  saf işleve çıkarılıp test edilmeli.

### 7. Eklenen bağımlılıklar ve gerekçeleri

| Paket | Neden |
|---|---|
| `echarts` 6.1 | İstatistik grafikleri (K-43). Modüler kurulum, yalnız `/istatistik`'te dinamik iner (~167 KB gzip) |
| `@vercel/speed-insights` | Gerçek kullanıcı hız ölçümü (K-52). Panelden açılmadıkça veri toplamaz, sorgu dizgisi göndermez |

- **Yükseltilenler:** `next` 16.5.2, `eslint-config-next` 16.5.2, `firebase` 13.5.1,
  `@firebase/rules-unit-testing` 6, `postcss` (geliştirme bağımlılığı).
- **Kaldırılanlar:** `@gsap/react`, `autoprefixer`, `class-variance-authority`, `@tailwindcss/typography`,
  `tw-animate-css`.
- **Bilerek eklenmeyenler:** Upstash için paket eklenmedi (düz `fetch`). Kamera, eşleştirme ve yedek için ek kütüphane
  yok.

### 8. QUALITY öz-puanı

Ağırlıklar analiz raporu §2'deki gibi.

| Başlık | Ağırlık | Önce | Şimdi | Gerekçe |
|---|---|---|---|---|
| Veri güvenliği | %15 | 7,0 | 8,5 | Çıkışta kayıp, lie-fi'de takılma ve kapak silinmesi kapandı. Toplu işler önizleme + yedek + geri al ile. Tam yedek panelde. Zamanlanmış yedek hâlâ kapalı |
| Bulma | %15 | 7,5 | 8,5 | Roma rakamı, ISBN birebir, yıl aralığı, dışlama ve raf kodu düzeldi. Sahaf modu ISBN'siz kitabı adla buluyor. Gerçek fixture altın testleri bekliyor |
| Masaüstü hız | %5 | 9,0 | 9,0 | Değişmedi, gerilemedi |
| Telefon: ilk açılış | %10 | 5,0 | 6,5 | LCP katalogda 7,5 → 3,3 sn. Ziyaretçi JS'si −217 KB. Veri yüklüyken TBT hâlâ yüksek (arama dizini) |
| Telefon: tekrar açılış | %10 | 7,5 | 7,5 | Yeniden ölçülmedi |
| Akıcılık | %10 | 8,0 | 8,5 | `/tarih` kaydırma ve müzik hataları düzeldi. Dizin güncellemesi 130 → 1 ms |
| Çevrimdışı / PWA | %10 | 7,0 | 8,5 | `storage.persist`, bekleyen yazma sayacı, SW kusurları düzeldi. Ziyaretçinin çevrimdışı kopyası var |
| Güvenlik | %10 | 6,5 | 8,0 | Next.js yaması alındı. Kâtip sınırları ve köken denetimi eklendi. Upstash girilmezse sınır gevşek |
| Erişilebilirlik | %5 | 8,5 | 9,0 | Beş sayfada Lighthouse 1,0. Grafiklerin tablo ikizi ve aria'sı var |
| Kod ve test | %5 | 8,0 | 8,5 | 238 → 367 birim testi. Paket temizliği yapıldı |
| Tasarım ve özgünlük | %5 | 9,0 | 9,0 | Yeni ekranlar aynı dilde. Başlık kırılma hatası düzeldi |
| **Toplam** | | **7,3** | **≈ 8,2** | |

### 9. Ekran görüntüleri

`docs/reference/oneriler/` (9 dosya, 376 KB; örnek veri kipi):

| Dosya | Ekran | Genişlik ve tema |
|---|---|---|
| `katalog-390-koyu.webp` | Katalog | 390, koyu |
| `kitap-390-koyu.webp` | Kitap sayfası | 390, koyu |
| `istatistik-390-koyu.webp` | İstatistik | 390, koyu |
| `istatistik-yillar-1440-acik.webp` | İstatistik, yıllar grafiği | 1440, açık |
| `mekan-1440-koyu.webp` | Mekân | 1440, koyu |
| `sahaf-sonuc-390-koyu.webp` | Sahaf modu sonucu | 390, koyu |
| `panel-aranan-390-acik.webp` | Aranan kitaplar | 390, açık |
| `panel-veri-1440-acik.webp` | Veri bakımı | 1440, açık |
| `osmanlica-basliklar.webp` | Yeni Osmanlıca başlıklar Amiri ile | — |

Repo herkese açık olduğu için **değer bölümünün** (fiyatlar) görüntüsü bilerek konmadı.

### 10. Branch ve commit'ler

Branch: `claude/admiring-euler-bkzlsx`, push edildi. Taban: `main` `60af51e` (PR #23). PR henüz açılmadı.

| Commit | Konu |
|---|---|
| `ccd6cb2` | Analiz ve araştırma raporları |
| `3732274` | H1 Next.js 16.5.2 |
| `688d9ab` | H2–H4, H23, H24, H27 |
| `1bcb044` | H5, H6 |
| `c9879ba` | H9–H11 |
| `5512613` | H7, H8, H12, H13 |
| `3b37a70` | H14, H15 |
| `835f0f1` | §3.2 bulguları |
| `6d9a9b6` | Performans (H17–H22, H25, H26, LazyMotion, Speed Insights, Firebase 13, H29) |
| `9c50cd3` | Fotoğrafla raf sayımı, künyeden doldur |
| `cc2f551` | Sahaf modu, aranan kitaplar |
| `f83a2e6` | Veri bakımı, tam yedek |
| `4d0283b` | İstatistik (ECharts) |
| `887c3d7` | H16 kabuk sunucuda |
| `5a80bc8` | Ziyaretçi kataloğu CDN'den |
| `4a0c38e` | CDN yedek yolu, başlık düzeltmesi, Amiri harfleri, belgeler, rapor, ekran görüntüleri |
| `a12278a` | `.gitignore`: Python önbelleği |
| (bu commit) | Fotoğrafla sayımın denemesi (K-53, aşağıdaki ek) |

---

## Ek: fotoğrafla sayımın denemesi (K-53)

Kullanıcı: “fotoğrafla raf sayımı için bir demo arayüzü hazırla. Test edebileyim. Yani direkt gerçek kütüphanede değil de evdeki kendi kitaplarım ile bi test edeyim.”

**Ne yapıldı:** `/panel/sayim/fotograf/demo` (yalnız sahip). Gerçek sayımın ekranı, deneme kipinde:

- **Evdeki kitapların:** ad, yazar, yayınevi, yıl yazılır (ISBN'siz, katalogdaki kayıtlar gibi). Liste bu cihazda (`localStorage` `sayim:deneme:v1`). Doluysa bölüm kapalı açılır, kamera öne gelir.
- **Katalogla da eşleştir** (varsayılan açık): evdeki kitap katalogda da varsa onu bulur. Katalog **yalnız okunur**.
- Künyeler **gerçekten** okunur (`/api/kunye`, Gemini). Eşleştirme gerçek sayımdaki kodla.
- Her satırda **Yapay zekânın okuduğu:** bütün alanlar (ad, yazar, çeviren, yayınevi, yıl, baskı, ISBN, tutmayan ISBN, sayfa, cilt, dizi), yazının netliği, okuma süresi.
- **Denemede kaydet:** sıra ve künyeden gelen ISBN yalnız deneme listesine yazılır. Katalog kitabı seçildiyse “Gerçek sayımda: N. sıra · ISBN … eklenecekti. Katalogdaki kayda dokunulmadı.”
- **Kitabı ekle / Listede yok, ekle:** künyeden dolu pencere, deneme listesine ekler (gerçekte kitap formu açılır).
- **Geri al**, **Baştan başla** (fotoğraflar ve deneme sıraları silinir, liste kalır), **Listeyi temizle**.
- Giriş: Panel → “Fotoğrafla sayım (deneme)”; fotoğrafla sayımın raf seçimi → “Önce evdeki kitaplarla dene” (raf tanımlı değilse de).

**Yazma olmadığının kanıtı:**

- `lib/sayim/photo-demo.ts` veri katmanını içe aktarmaz. `tests/unit/photo-demo.test.ts` bunu denetler (7 test; eşleştirme, kayıt, geri al, sıfırlama da).
- Örnek veri kipinde Playwright ile uçtan uca, 390 ve 1440, koyu ve açık. Akış: liste, 5 sahte künye (evdeki, katalogdaki, yok, okunamadı, yazarsız), ekle, katalogdan aday seç, kaydet, geri al, baştan başla, katalog anahtarı, arama penceresi, sayfa yenileme. **Her adımdan sonra kütüphane verisi baştakiyle aynıydı**, GET dışı istek gitmedi, konsol hatası yok.
- Gerçek akış gerilemesi: aynı sahte künyelerle eski betik, değişiklikten önceki ve sonraki kodda birebir aynı sonucu verdi.

**Denemede bulunup düzeltilenler:** “Baştan başla” onay penceresi açık kalıyordu (gerçek akış sayfadan çıktığı için görünmüyordu); raf tanımlı değilken denemeye bağlantı yoktu ve başlık “Raf sayımı” diyordu; telefonda liste bölümü kamerayı ekranın altına itiyordu (artık açılır kapanır).

**Denenmedi:** gerçek Gemini ile (bu oturumda anahtar yok) ve gerçek telefonda. Deneme, canlıda ya da `GEMINI_API_KEY` tanımlı bir Vercel önizlemesinde sahip girişiyle çalışır.

