# Site analizi: hatalar, bağlantı kopması, performans, kütüphaneler ve puan (16 Aralık 2026)

Kullanıcının isteği: projeyi baştan sona analiz et; olası hataları, bug'ları, veritabanı bağlantısı kopunca ne
olduğunu, kullanılan bütün kütüphaneleri ve özellikleri çıkar; performans testleri yap, sayfa geçişlerindeki
takılmaları bul (özellikle `/tarih`); sonunda 10 üzerinden puan ver.

Bu rapor yalnız analizdir: **kodda hiçbir şey değiştirilmedi.** Düzeltmeler kullanıcı seçtikten sonra yapılacak.
Araştırma ve yeni özellik önerileri ayrı raporda: `docs/raporlar/arastirma-oneriler.md`.

---

## 0. Kısa sonuç

**Puan: 7,3 / 10.** Masaüstünde hızlı, akıcı ve sağlam. Arama motoru ve veri katmanı iyi kurulmuş. 10 olmamasının
dört nedeni var:

1. **Acil güvenlik güncellemesi bekliyor.** Site Next.js 16.5.0'da. Next.js 15 Aralık'ta 16.5.x hattı için güvenlik
   sürümü yayınladı (ön duyuruya göre 8 yüksek, 1 orta, 1 düşük önemli açık). 16.5.2 aynı gün çıktı.
2. **Kötü bağlantıda veri kaybı ve takılma (deneyle doğrulandı).** Çevrimdışıyken yapılan düzenleme
   "Çıkış yap" ile **siliniyor**. Sinyal var ama veri gitmiyorsa (lie-fi) "Kaydet" düğmesi sonsuza dek dönüyor.
3. **Telefonda ilk açılış yavaş.** Normal 4G'de katalog 4,3 sn, kitap sayfası 3,2 sn. Lighthouse mobil 44–64.
   Nedenler: sayfalar JS inmeden hiç çizilmiyor, sayfa başına 660–700 KB yazı tipi, arama dizini kurulumu.
4. **Bulma kuralını çiğneyen üç arama hatası.** `"II. Abdülhamid"` hiç sonuç vermiyor. ISBN-10 ile aranan kitap
   bulunmuyor. Katalog yüklenirken "Bu raflarda bulamadım" yazıyor.

Bunlar düzeltilince (§9, Paket A ve B) puanın ~9'a çıkacağını tahmin ediyorum.

---

## 1. Nasıl ölçtüm

- **Canlı veriye hiç dokunulmadı.** Testlerde `localhost` dışındaki her ağ isteği tarayıcıda iptal edildi.
- **Atma bir üretim kopyası** (geçici git worktree, ölçüm bitince silindi) iki biçimde derlendi:
  - **Fixture:** 2.480 kitaplık **sentetik** deneme kitaplığıyla (gerçek koleksiyon değil). Ziyaretçi görünümü ve
    sayfa ölçümleri için.
  - **Emülatör:** Firebase emülatörüne (`demo-istanbulkutuphane`) aynı 2.480 sentetik kitap yüklendi. Gerçek
    Firestore SDK'sı, gerçek IndexedDB önbelleği ve gerçek yazma kuyruğuyla sahip girişi ve **bağlantı kopması
    deneyleri** burada yapıldı.
- **Telefon koşulları:** 390×844 ekran, CPU 4× yavaşlatılmış (orta sınıf telefon). Ağ iki türlü:
  - "yavaş 4G": 1,6 Mb/sn, 150 ms (Lighthouse'un mobil profili);
  - "normal 4G": 9 Mb/sn, 60 ms (CLAUDE.md §5'teki "4G" hedefi).
- **Araçlar:** Playwright + Chrome DevTools Protocol (LCP, CLS, uzun görevler, uzun animasyon kareleri (LoAF),
  kare aralıkları, CPU profili, yığın), Lighthouse 12 (mobil), Node mikro-ölçümleri.
- **Kod denetimi:** veri katmanını ben okudum. `/tarih`, panel yazma akışları ve arama/Kâtip/sunucu için üç
  yardımcı ajan tarandı. Önemli bulguların hepsini kendim kodda ya da deneyle doğruladım. Doğrulayamadıklarım
  §3.2'de ayrı ve "güven" notuyla.
- **Sınırlar:**
  - Gerçek telefonda denenmedi (iOS Safari ve gerçek kamera dahil).
  - Gerçek 2.317 kitaplık veriyle denenmedi. Sentetik veri boyut olarak yakın, içerik olarak farklı.
  - Emülatör sıkıştırma yapmadığı için ziyaretçinin veri indirme süresi emülatörde ölçülemedi; hesapla verildi (§5.1).

---

## 2. Puan kartı

| Başlık | Ağırlık | Puan | Neden |
|---|---|---|---|
| Veri güvenliği | %15 | 7,0 | Artı: yazmalar `merge` ve fark tabanlı, silme çöp kutusuna, kurallar sahibin UID'ine bağlı, yedek script'leri var. Eksi: çevrimdışı düzenleme çıkışta siliniyor (deney), lie-fi'de kayıt bitmiyor (deney), yeni kitapta kapak dosyası silinebiliyor (kod) |
| Bulma (arama doğruluğu) | %15 | 7,5 | Türkçe katlama güçlü, 238 birim testi geçiyor, tuş başına 0,4–2 ms. Eksi: Roma rakamlı tırnaklı arama, ISBN-10/13 ve bulanık ISBN, yüklenirken "bulamadım" |
| Masaüstü hız | %5 | 9,0 | LCP 0,3–1,4 sn, katalog kaydırma kusursuz 60 fps |
| Telefon: ilk açılış | %10 | 5,0 | Normal 4G: katalog 4,3 sn, kitap 3,2 sn. Yavaş 4G: 5–9 sn. Lighthouse mobil 44–64. JS 690–790 KB, font 660–700 KB |
| Telefon: tekrar açılış | %10 | 7,5 | Service worker ile ana sayfa 0,8 sn, `/tarih` 0,2 sn. Katalog 3–4,5 sn: önbellek okuma + arama dizini |
| Akıcılık (geçişler, kaydırma, `/tarih`) | %10 | 8,0 | Geçişler 0,2–0,7 sn, en kötü kare 280 ms. Bellek sabit. `/tarih`'te telefonda kaydırma hatası ve arka planda çalan müzik |
| Çevrimdışı / PWA | %10 | 7,0 | Yazma kuyruğu çalışıyor (deney). Eksi: `storage.persist()` yok, eşitlenmemiş değişiklik göstergesi yok, service worker'da bayat kapak riski |
| Güvenlik | %10 | 6,5 | Kurallar, belirteç doğrulama ve sır yönetimi iyi. Eksi: Next.js güvenlik yaması alınmadı, Kâtip ziyaretçi sınırı sunucu örneğine bağlı |
| Erişilebilirlik | %5 | 8,5 | Lighthouse 96–99. Küçük eksikler (§3.1 H29) |
| Kod ve test | %5 | 8,0 | TypeScript strict, 238 birim + kural + e2e testleri. 4 kullanılmayan paket |
| Tasarım ve özgünlük | %5 | 9,0 | Tema tutarlı, imza anlar yerinde (benim yargım; ölçü değil) |
| **Toplam** | %100 | **7,3** | |

---

## 3. Hatalar ve riskler

Önem dereceleri:
- **Kritik:** veri kaybı ya da güvenlik.
- **Yüksek:** ana işi (bul, ekle, her yerde) bozar.
- **Orta:** belirli durumda bozar ya da yanıltır.
- **Düşük:** cila.

"Kanıt" sütunu:
- **Deney:** çalıştırıp gördüm.
- **Kod:** kodu okuyup doğruladım.
- **Ölçüm:** sayıyla gösterdim.

### 3.1 Doğrulanmış bulgular

| # | Önem | Alan | Ne oluyor | Kanıt | Yer | Önerilen düzeltme |
|---|---|---|---|---|---|---|
| H1 | **Kritik** | Güvenlik | Next.js 16.5.0 kullanılıyor; 15 Aralık güvenlik sürümü (16.5.x hattı, ön duyuruda 8 yüksek önemli açık) alınmadı. 16.5.2, 15 Aralık 18:55'te yayınlandı | npm kayıt tarihleri + Next.js duyurusu | `package.json` | `next` ve `eslint-config-next` → 16.5.2. Yama sürümü, düşük risk |
| H2 | **Kritik** | Veri | Çevrimdışıyken kaydedilen düzenleme, ardından "Çıkış yap" denince **kayboluyor**. Ekran önce "Değişiklikler kaydedildi." diyor. Çıkış, Firestore'un yerel kuyruğunu (`clearIndexedDbPersistence`) siliyor | **Deney C3** (§4) | `lib/firebase/auth-ops.ts:26-27`, `components/panel/Panel.tsx:150-156` | Çıkıştan önce bekleyen yazma var mı bak (`hasPendingWrites`/`waitForPendingWrites`, süre sınırıyla). Varsa uyar, çıkışı engelle ya da "yine de çık" onayı iste |
| H3 | Yüksek | Veri / kullanım | Sinyal var ama veri gitmiyorsa (lie-fi, sahafta sık) "Kaydet" düğmesi 20+ sn döner, hiçbir şey söylemez; bağlantı düzelince tamamlanır. Firestore yazmayı zaten cihaza sıraya koymuş durumda, bekletmenin anlamı yok | **Deney C2** | `lib/backend/firestore-backend.ts:71-82` | Sunucu onayını en fazla ~6–8 sn bekle; sonra "Cihaza kaydedildi, bağlantı gelince gönderilecek" de ve devam et |
| H4 | Orta | Kullanım | Çevrimdışı kayıt "Değişiklikler kaydedildi." diyor, oysa yalnız cihazda. Eşitlenmemiş değişiklik sayısı hiçbir yerde görünmüyor (depo `hasPendingWrites`'ı tutuyor ama arayüz göstermiyor) | Deney C1/C3 | `lib/store/collection.ts:84`, `components/form/BookForm.tsx:210` | Durum şeridine "3 değişiklik gönderilmeyi bekliyor" ve dürüst bildirim metni |
| H5 | Yüksek | Veri | Yeni kitap eklenirken bağlantı kötüyse ve form kapanırsa (geri tuşu, sekme kapanması) yüklenmiş kapak dosyaları siliniyor: temizlik kancası "kaydedilmedi" sanıyor (`markSaved` sunucu onayından sonra çağrılıyor) | Kod | `lib/images/useCover.ts:20-107`, `components/form/BookForm.tsx:170-215` | `markSaved`'i yazma kuyruğa girer girmez çağır ya da temizliği kayıt bitene kadar ertele |
| H6 | Orta | Ekleme | Kapak yüklemesi bir kez başarısız olunca reddedilmiş söz `job.current`'ta kalıyor; kapak değiştirilmedikçe "Kaydet" anında hata veriyor. Yükleme için zaman aşımı yok (SDK 10 dk × 3 deneme) | Kod | `lib/images/useCover.ts` | Hatada işi sıfırla, "tekrar dene" düğmesi, makul zaman aşımı |
| H7 | Orta | Veri | Salon silme, salonun 3B planını (`hall.plan`) da siliyor; onay penceresi yalnız "Salon boş" diyor | Kod | `lib/shelves/mutations.ts:55-68` | Planı da sileceğini açıkça söyle ya da planı çöp kutusuna taşı |
| H8 | Orta | Plan | Plan düzenleyicideki yerel taslak, sayfa açıldıktan 500 ms sonra siliniyor (`dirty=false` iken) | Kod | `components/plan/PlanEditor.tsx:70-130` | Taslağı yalnız kayıt başarılı olunca sil |
| H9 | Yüksek | Bulma | Tırnak içinde Roma rakamı: `"II. Abdülhamid"`, `"XIX. yüzyıl"` **0 sonuç**. Belirteçleyici Roma rakamının Arap karşılığını öbeğin ortasına ekliyor, öbek eşleşmesi bozuluyor | Deney (sınama testi) | `lib/search/tokenize.ts:21` | Ek terimi öbek dizisine değil ayrı alana koy; altın teste ekle |
| H10 | Yüksek | Bulma | Katalog yüklenirken (ya da yükleme hata verdiyse) Bul ve Katalog "Bu raflarda bulamadım." yazıyor. Özellikle `/tarih`'ten Bul açılınca (kitaplık orada geç başlatılıyor) | Kod | `components/search/FinderResults.tsx:42`, `components/catalog/Catalog.tsx:151,340` | Yüklenirken "Katalog hazırlanıyor…", hata durumunda "Katalog yüklenemedi" |
| H11 | Orta-Yüksek | Bulma | ISBN araması bulanık: kitaplıkta olmayan `9789750800036` 3 kitap getiriyor. ISBN-13 kayıtlı kitap ISBN-10 ile (`9750800012`, `975-08-0001-2`) bulunmuyor. 10+ haneli her sayı ISBN sanılıyor | Deney (sınama testi) | `lib/search/queryParser.ts`, `lib/search/engine.ts` | ISBN'i tam eşleşmeyle ara; 10↔13 çevir; bulanıklığı ISBN'de kapat |
| H12 | Yüksek | `/tarih` | Telefonda yana tek kaydırma birden çok sahne atlıyor: 120 px → 2, 220 px → 4, 300 px → 7 sahne. GSAP Observer her 48 px'te bir adım veriyor | **Deney** (dokunmatik kaydırma) | `components/tarih/Film.tsx:550-559` | Bir dokunuşta en çok bir adım (`onDragEnd`/`onRelease`'te karar ya da kilit) |
| H13 | Orta | `/tarih` | Sekme gizlenince ya da telefon kilitlenince müzik durmuyor: söndürme `requestAnimationFrame` ile yapılıyor, gizli sayfada rAF çalışmadığı için `pause()` hiç çağrılmıyor | Kod (+önceki deney) | `components/tarih/music.ts:44-56,82-83`, `Film.tsx:423-429` | Gizlenince doğrudan `pause()` ya da zamanlayıcıyla söndür |
| H14 | Orta | Maliyet / güvenlik | Kâtip ziyaretçi sınırları her sunucu örneğinin belleğinde (Vercel birden çok örnek açar, soğuk başlangıçta sıfırlanır). `/api/katip/sec` ne günlük site tavanına ne de "Kâtip'i kapat" anahtarına (`GENEL_GUNLUK=0`) bağlı; istemcinin gönderdiği aday listesiyle model çağrısı yapıyor | Kod | `lib/server/auth.ts:63-71, 99-120`; `app/api/katip/sec/route.ts:31` | Paylaşılan sayaç (Upstash Redis ya da Firestore), `/sec`'e site tavanı + kapatma, Origin denetimi, Gemini bütçe uyarısı |
| H15 | Orta | Çevrimdışı | Uygulama `navigator.storage.persist()` istemiyor. Depolama dolunca tarayıcı çevrimdışı kataloğu (IndexedDB + SW önbelleği) silebilir | Kod (grep: hiç yok) | — | Her açılışta `persist()` iste (yüklü PWA'da çoğunlukla verilir) |
| H16 | Orta | Performans | `(app)` grubundaki her sayfa yalnız tarayıcıda çiziliyor (`ClientOnly`): JS inmeden ekranda yalnız bekleme simgesi var. Telefondaki ilk açılış yavaşlığının ana nedeni | Ölçüm (Lighthouse "render delay" 7,9–9,6 sn) | `app/(app)/layout.tsx` | Kabuğu sunucuda çiz, veriye bağlı kısmı istemcide (`/tarih`'te yapıldığı gibi) |
| H17 | Düşük-Orta | Performans | Gravür levhaları iki kez iniyor: ana sayfada 340 KB fazladan. `new Image()` CORS'suz, CSS maskesi CORS'lu istiyor | **Deney**: `crossOrigin='anonymous'` ile tek indirmeye düştü | `lib/plate.ts:21,46` | `img.crossOrigin = 'anonymous'` |
| H18 | Düşük-Orta | Performans | `/tarih` bağlantısı olan her sayfada `/tarih`'in JS'si ön-yükleniyor (GSAP 111 KB) | **Deney** (önyükleme engellenince GSAP inmedi) | `components/shell/Colophon.tsx`, üst çubuk bağlantıları | `/tarih` bağlantılarında `prefetch={false}` ya da üstüne gelince önyükle |
| H19 | Düşük-Orta | Performans | Arama dizini kurulumunun en pahalı parçası harf katlama: her harfte Unicode düzenli ifadesi (telefon hızında 565 ms). Basit önbellekle aynı sonuç 4–5 kat hızlı | **Ölçüm** (CPU profili + Node mikro-ölçüm: 67 → 15 ms) | `lib/search/fold.ts:11` | Harf → sonuç `Map` önbelleği |
| H20 | Düşük | Performans | Sitede yalnız 11 Arapça harfli sözcük var: altbilgideki تمّت ve sayfa başlıklarındaki Osmanlıca sözler (كاتب, كتبخانه…, K-36). Altbilgi her sayfada olduğu için Amiri'nin 134 KB'lık tam Arap alt kümesi her sayfada iniyor | Ölçüm (alt küme denemesi: bu 11 sözcüğün harfleriyle **~29 KB**) | `components/shell/Colophon.tsx:73-75`, `components/shell/PageHead.tsx:20-27`, `app/layout.tsx` | Amiri'yi bu harflerle alt kümeleyip `next/font/local` ile sun (yeni Osmanlıca söz eklenince alt küme yeniden üretilir) |
| H21 | Düşük | Performans | Sayfa başına 18–19 yazı tipi dosyası (660–700 KB); 14–18'i ilk 200 ms'de başlıyor, ~486 KB'ı önceden yükleniyor ve JS ile yarışıyor | Ölçüm | `app/layout.tsx:21-29` | Yalnız ilk ekranın yazı tiplerini önceden yükle; Alegreya'da 3 yerine 2 kalınlık; italiği önceden yükleme |
| H22 | Düşük | Görsel kararlılık | Telefonda katalog, kitap ve Mekân'da CLS 0,14–0,18 (eşik 0,1): yükleme sırasında ekranda görünen altbilgi, içerik gelince aşağı itiliyor | Ölçüm (kayma kaynağı: `FOOTER.colophon`) | `components/shell/AppShell.tsx` / `Colophon.tsx` | Yüklenirken ana alana en az ekran yüksekliği ver ya da altbilgiyi sonra göster |
| H23 | Orta | Bağlantı | Dinleyici hata verince "Tekrar dene" `stop()` + `start()` yapıyor; `stop()` boş liste yaydığı için katalog bir an boş görünüyor ("bulamadım" ile birleşince yanıltıcı) | Kod | `lib/store/collection.ts` | Yeniden başlatırken son listeyi koru |
| H24 | Orta | Veri | Yazmalar 450'lik parçalara bölünüyor; 450'den büyük toplu işlemlerde (toplu raf/etiket) bir parça yazılıp diğeri yazılmayabilir | Kod | `lib/backend/firestore-backend.ts:71-82` | Toplu işlemleri 450 ile sınırla ya da yarım kalanı raporla |
| H25 | Düşük | Performans | Ziyaretçi Firebase Storage SDK'sını gereksiz indiriyor (11 KB) | Ölçüm | — | Storage'ı yalnız panelde dinamik yükle |
| H26 | Düşük | Bakım | Kullanılmayan paketler: `@gsap/react`, `class-variance-authority`, `tw-animate-css`, `@tailwindcss/typography`. `autoprefixer` Tailwind 4'te gereksiz; `autoprefixer` ve `postcss` `dependencies`'de (devDependencies olmalı) | grep | `package.json` | Kaldır / taşı (pakete girmedikleri için hız etkisi yok) |
| H27 | Düşük | Bağlantı | Hata şeridi yalnız kitaplar için; raf ve salon dinleyicisi hata verirse sessiz | Kod | `components/shell/SyncErrorBanner.tsx` | Şeridi bütün koleksiyonlara bağla |
| H28 | Düşük | Ölçüt | Ana sayfa LCP'si açılış gösterisinin sonuna bağlı (~5–7 sn, ağdan bağımsız): "İstanbul" kelimesi uçup üst çubuğa yerleşince sayılıyor. Kullanıcı boş ekran görmüyor; site `noindex` olduğu için arama sıralamasına etkisi yok | Ölçüm (LCP öğesi üst çubuk başlığı) | `components/shell/MobileHeader.tsx:34`, `NameHero` | Gerekirse büyük bir öğe baştan görünsün; şart değil |
| H29 | Düşük | Erişilebilirlik | Lighthouse: ana sayfada küçük dokunma hedefi (`target-size`), katalog/kitapta başlık sırası (`heading-order`), `/tarih`'te bir kontrast uyarısı | Lighthouse | — | Tek tek düzelt |

### 3.2 Yardımcıların bildirdiği, tek tek doğrulamadığım bulgular

Kod incelemesinden çıktılar, akla yatkınlar ama kendim çalıştırıp görmedim. Güven, kodu ne kadar okuduğuma göre.

| Alan | Bulgu | Güven |
|---|---|---|
| Ekleme | iPhone'da 24 MP fotoğrafta "Atla" ile 16,7 MP tuval sınırı aşılabilir; ölçüm için açılan görüntü kapatılmıyor | Orta |
| Sayım | ISBN çakışma penceresi tarayıcıyı açık bırakıyor, bekleyen satır bayat kalıyor; sayımda "geri al" bayat olabilir; iPhone'da bip sesi yok (AudioContext devam ettirilmiyor) | Orta |
| Panel | Mekân'da sıralama ve Ayarlar'da önbellek yenileme çevrimdışıyken yakalanmamış söz reddi | Orta |
| Form | zod hata metinleri bazı yerlerde İngilizce; bazı alanlarda `htmlFor`/`aria-describedby` eksik | Orta |
| Bellek | Bazı nesne URL'leri (`createObjectURL`) serbest bırakılmıyor; Storage'da sahipsiz dosya kalabiliyor | Orta |
| `/tarih` | İzle'den Tab tuşu kapanış haritasına atlıyor; son perdede ↓ aynı perdenin başına dönüyor; duraklat/sürdür sonrası ilerleme çubuğu kayıyor; gizli kontroller odaklanabilir; g+M kısayolu hem müziği açıyor hem geziniyor; iOS Düşük Güç kipinde poster takılı kalabilir | Orta |
| `/tarih` | Geç gelen `geo.json` uçuşu yeniden başlatıyor; indirme hatası yakalanmıyor ve kalıcı önbellekte kalıyor | Orta |
| `/tarih` perf | Uçuş sırasında her karede `querySelectorAll` ve öznitelik yazımı; ~125 perde tek seferde işleniyor; 67 KB anlatım JS içinde; ilk İzle'de 7–9 MB ses (`preload='auto'`) | Orta |
| `/tarih` | Adres çubuğu gizlenip açılırken sahne baştan kuruluyor iddiası. **Ölçtüm: önemsiz.** 6 yükseklik değişiminde en kötü kare 52–80 ms, 250 karede 2 düşen kare | Ölçüldü, sorun değil |
| Arama | `raf:A-3` A-30/A-31'i buluyor, A-03'ü bulmuyor; yıl araması bulanık (1985 → 1975/1984/1986/1995); `1950-1970` aralığı ve `-yazar:` dışlama çalışmıyor; her raf değişiminde bütün dizin yeniden kuruluyor (Node'da 143 ms) | Yüksek (sınama testleriyle) |
| Sunucu | Gemini ve Firestore REST çağrılarında zaman aşımı yok | Yüksek (kod) |
| Service worker | Kapak meta yanıtını (getDownloadURL) önce önbellekten veriyor: kapak değişince eski bağlantı (+ aynı adreste 1 yıllık önbellek başlığı); önbelleğe yazma hata verirse `undefined` dönüyor; opaque yanıtlar kotada ~7 MB sayılıyor; gezinti 3,5 sn'de zaman aşımına uğrarsa `/kitap/<id>` için `/katalog` veriliyor; statik önbellek hiç budanmıyor | Orta |
| Firestore | `book_vectors` herkese listelenebilir (okuma maliyeti riski; App Check yok) | Orta |
| Kullanım | 403 mesajı yanlış; süzgeçte "Tümünü göster" 300'de kesiliyor; yıl kutuları tarayıcı geçmişine kayıt ekliyor | Orta |

### 3.3 Belge uyumsuzluğu

- `docs/PWA.md` küçük kapak önbelleğini "en fazla 3.000 giriş" diye anlatıyor, kod 400 kullanıyor.
  Bu, açık soru **A-20**'nin cevabıyla bilinçli değiştirilmiş; yalnız PWA.md güncellenmemiş. Yeni açık soru
  gerekmiyor; düzeltme işinde PWA.md'deki tablo güncellenmeli.

---

## 4. Veritabanı bağlantısı kopunca ne oluyor

Deneyler emülatörde, gerçek Firestore SDK'sıyla, sahip oturumunda yapıldı (C1–C3). Diğerleri kod okumasından.

| Durum | Ne oluyor | Veri güvende mi | Kanıt |
|---|---|---|---|
| Uçak modu, katalogda gezinme | Katalog IndexedDB önbelleğinden açılıyor; "Çevrimdışısın" şeridi çıkıyor | Evet | Deney |
| **C1.** Uçak modunda düzenleyip kaydet | Yazma cihazda sıraya giriyor, kitap sayfasına dönülüyor. Bağlantı gelince emülatöre ulaştı | Evet, ama ekran "kaydedildi" diyor (H4) | **Deney** |
| **C2.** Lie-fi (sinyal var, cevap yok) | "Kaydet" 5 sn'de de 20 sn'de de dönüyor, mesaj yok. Bağlantı düzelince 15 sn içinde tamamlandı | Evet, ama kullanıcı bunu bilemiyor (H3) | **Deney** |
| **C3.** Uçak modunda kaydet → "Çıkış yap" → bağlantı gelir | Çıkış yerel kuyruğu sildi; **değişiklik sunucuya hiç ulaşmadı** | **Hayır** (H2) | **Deney** |
| Kapak yüklerken bağlantı kopar | 3 deneme, sonra "Kapak yüklenemedi"; tekrar kaydet anında hata (H6) | Kitap kaydedilmez, form kalır | Kod |
| Yeni kitap + lie-fi + formdan çıkış | Yüklenen kapak dosyaları silinir (H5) | Kapak kaybolur | Kod |
| Dinleyici hata verir (izin, kota) | Kitaplar için kırmızı şerit + "Tekrar dene"; raflar ve salonlar sessiz (H27); yeniden başlatırken liste bir an boş (H23) | Evet | Kod |
| Firestore belge sınırı (1 MiB) | Ziyaretçi kataloğu 16 parça; en büyüğü 142 KB. Sentetik veriyle ~7 kat pay var | Şimdilik evet | Ölçüm |
| Uzun süre çevrimdışı (günler) | Önbellek duruyor, ama `persist()` olmadığı için depolama dolunca silinebilir (H15). Yüklenmemiş iOS sitesinde 7 gün kullanılmayan veri silinir; ana ekrana eklenmiş PWA'da bu sınır yok | Risk | Kod + WebKit belgeleri |
| Birden çok sekme | `persistentMultipleTabManager`: sorunsuz | Evet | Kod |
| Kâtip / Gemini çökerse | Genişletme hata verirse kelime adaylarıyla devam ediyor; seçim akışı kopunca gelen öneriler korunuyor. Ama sunucu çağrılarında zaman aşımı yok | Veri riski yok | Kod |
| Vercel'e ulaşılamaz, uygulama açık | Uygulama önbellekten çalışıyor; daha önce açılmamış `/kitap/<id>` için 3,5 sn sonra katalog veriliyor | Veri riski yok | Kod |

Sonuç: Firestore'un kendi çevrimdışı kuyruğu güvenilir. Sorunlar uygulamanın onu nasıl sunduğunda:
1. Çıkışta kuyruğu silmek.
2. Onayı süresiz beklemek.
3. Kullanıcıya dürüst durum göstermemek.

Üçü de küçük, yerel düzeltmeler.

---

## 5. Performans

### 5.1 İlk açılış (önbellek boş)

**Masaüstü (1440 px, sınırsız ağ, ms):**

| Sayfa | LCP | TBT | CLS |
|---|---|---|---|
| `/` | 5.352 (gösteri, H28) | 242 | 0 |
| `/katalog` | 1.168 | 304 | 0,065 |
| `/kitap/…` | 1.356 | 209 | 0,151 |
| `/mekan` | 276 | 171 | 0,076 |
| `/katip` | 460 | 337 | – |
| `/tarih` | 224 | 0 | 0 |
| `/giris` | 380 | – | – |

**Telefon (390 px, CPU 4×), iki ağda, ms:**

| Sayfa | LCP normal 4G | LCP yavaş 4G | TBT | CLS |
|---|---|---|---|---|
| `/` | 6.668 (gösteri) | 5.108 | 1.611 | 0 |
| `/katalog` | 4.320 | 9.324 | 2.267 | 0,176 |
| `/kitap/…` | 3.152 | 8.608 | 1.340 | 0,153 |
| `/mekan` | 1.364 | 5.044 | 1.036 | 0,140 |
| `/katip` | 1.500 | 4.932 | 1.174 | 0,003 |
| `/tarih` | **960** | 2.288 | **143** | 0 |
| `/giris` | 1.364 | 4.560 | 357 | 0 |

- CLAUDE.md hedefi "mobil LCP < 2,5 sn (4G)":
  - Normal 4G'de `/tarih`, `/mekan`, `/katip`, `/giris` hedefi tutturuyor.
  - `/katalog` ve `/kitap` tutturamıyor.
  - Ana sayfa ölçüt olarak tutturamıyor (gösteri).
- **Bu sayılar sentetik veriyle fixture derlemesinden.** Gerçek üretimde ziyaretçi ayrıca Firestore + Auth SDK'sı
  indiriyor: emülatör derlemesinde ziyaretçinin JS'si **691 KB**, sahibinki **789 KB** (sıkıştırılmış).
  Fixture'da 489 KB.
- Ziyaretçi kataloğunun verisi: 16 parça, 1,87 MB ham JSON, sıkıştırılmış **~133 KB**. Normal 4G'de ~0,15 sn,
  yavaş 4G'de ~0,7 sn.

**Lighthouse mobil (fixture derlemesi):**

| Sayfa | Performans | Erişilebilirlik | En iyi uygulamalar | SEO |
|---|---|---|---|---|
| `/` | 48 | 97 | 100 | 63* |
| `/katalog` | 44 | 99 | 100 | 63* |
| `/kitap/…` | 46 | 99 | 100 | 63* |
| `/tarih` | 64 | 96 | 100 | 60* |

\* SEO düşük çünkü site bilerek `noindex` (K-26). Sorun değil.

Lighthouse'un LCP ayrıştırması hepsinde aynı şeyi söylüyor: süre indirmede değil **çizim gecikmesinde**
(render delay 7,9–9,6 sn). Sayfalar JS çalışmadan çizilmiyor (H16).

### 5.2 Tekrar açılış (service worker + önbellek dolu, telefon, yavaş 4G, CPU 4×)

| Sayfa | LCP | Hazır |
|---|---|---|
| `/` | 832 ms | 977 ms |
| `/kitap/…` | 2.480 ms | 2.302 ms |
| `/tarih` | 216 ms | 633 ms |
| `/katalog` (sahip, gerçek Firestore, IndexedDB'den) | – | **3.092–3.641 ms**, bloklama 1,7–2,5 sn |

Sahibin her gün yaşadığı katalog açılışının (3,1–3,6 sn) dökümü, CPU profili:

| İş | Süre (CPU 4×) |
|---|---|
| Arama dizini kurulumu (MiniSearch + Türkçe katlama) | ~1.500 ms; bunun 565 ms'i tek başına harf katlama işlevi (H19) |
| Firestore'un IndexedDB'den 2.480 belgeyi okuması ve çözmesi | ~1.360 ms |
| Diğer (React, çöp toplama) | ~400 ms |

### 5.3 Sayfa geçişleri (telefon, CPU 4×, gerçek Firestore SDK'lı derleme)

Geçişler aynı belge içinde yapıldı. "Hazır": tıklamadan hedef sayfanın içeriği görünene kadar.

| Geçiş | Hazır | 50 ms üstü kare | En uzun kare | Düşen kare |
|---|---|---|---|---|
| `/` → `/katalog` | 730 ms | 1 | 180 ms | 4 |
| `/katalog` → kitap | 256 ms | 3 | 106 ms | 3 |
| kitap → geri | 190 ms | 1 | 167 ms | 1 |
| `/katalog` → `/mekan` | 294 ms | 2 | 62 ms | 1 |
| `/mekan` → `/katip` | 270 ms | 1 | 67 ms | 1 |
| `/katip` → `/tarih` | 269 ms | 1 | 80 ms | 3 |
| `/tarih` → `/katalog` | 426 ms | 2 | 127 ms | 3 |
| `/katalog` → `/tarih` (2.) | 184 ms | 1 | 129 ms | 1 |
| `/tarih` → `/` | 239 ms | 1 | 124 ms | 1 |
| `/` → `/tarih` (3.) | 198 ms | 0 | – | 1 |
| `/tarih` → geri | 339 ms | 1 | **277 ms** | 1 |

- **Donma yok.** En kötü an `/tarih`'ten geri dönüş (277 ms tek kare, telefon hızında). Nedeni iki farklı yerleşim
  grubu arasında (`(film)` → `(app)`) kabuğun yeniden kurulması.
- **Bellek:** 11 geçişten (3'ü `/tarih`) sonra 29,8 MB, çöp toplama sonrası aynı. **Sızıntı yok.**
- **Masaüstünde** geçişlerin hiçbirinde hissedilir takılma yok.

### 5.4 `/tarih` (özellikle istendi)

- **İlk açılış:** sayfanın en hızlısı. Normal 4G'de LCP 0,96 sn, TBT 143 ms. Sunucuda çiziliyor; K-39'daki
  iyileştirmeler işini görüyor.
- **Perde perde ilerleme** (telefon, CPU 4×, 18 perde, her biri 3 sn):
  - 11 perdede 50 ms'yi aşan kare yok.
  - En kötüleri açılıştan sonraki epigraf (150 ms), Yenikapı koyu ve Dareios (117 ms).
  - Toplamda 9 kare 80 ms'yi aştı. Bunların çoğu React'in iş kuyruğundan (`MessagePort`), yani perde değişiminde
    yapılan güncellemelerden.
- **Boşta:** bir perdede beklerken ana iş parçacığı neredeyse boş. Yenikapı'da sürekli küçük bir kompozitör
  animasyonu var, maliyeti önemsiz.
- **Adres çubuğu gizlenip açılırken:** önemsiz (§3.2'deki ölçüm).
- **Asıl sorunlar takılma değil davranış:**
  - telefonda kaydırmanın birden çok sahne atlaması (H12);
  - müziğin arka planda çalmaya devam etmesi (H13);
  - her sayfada `/tarih`'in GSAP'ının önyüklenmesi (H18).

### 5.5 Kaydırma ve boşta çalışma

| Ölçüm | Sonuç |
|---|---|
| Katalog kaydırma, masaüstü (30 × 700 px) | Karelerin %95'i 17 ms; düşen kare 0. **Kusursuz** |
| Katalog kaydırma, telefon CPU 4× | Medyan 17 ms, %95'i 33 ms, en kötü 67 ms; 202 karenin 9'u düştü (kapak çözme anları). İyi |
| Ana sayfa boşta | Açılış gösterisi sürerken (ilk ~8–10 sn) ana iş parçacığı sürekli boyuyor (telefon hızında ~%24 dolu). Gösteri bitince **tamamen boş** (2 sn'de 0 boyama) |
| `/katalog` boşta | Boş (2 sn'de 2 ms iş) |

### 5.6 Paket ve yazı tipi dökümü

**Ziyaretçi, ana sayfa (gerçek SDK'lı derleme, sıkıştırılmış):**
- react-dom 72 KB
- Next çalışma zamanı ve uygulama ~200 KB
- Firestore 153 KB
- Firebase Auth 39 KB
- Storage 11 KB (gereksiz)
- Motion 43 KB
- GSAP 111 KB (`/tarih` önyüklemesi)
- sanal liste + diğer 25 KB
- Radix/vaul 23 KB
- MiniSearch 10 KB
- sonner 9 KB

**Toplam 691 KB.** Sahipte form ve kırpma (zod + react-easy-crop 68 KB) ile barkod (14 KB) eklenince 789 KB.

**Yalnız gerektiğinde inenler (doğru yapılmış):**
- three.js 166 KB, yalnız 3B planda;
- heic2any 329 KB (1,3 MB açık), yalnız HEIC fotoğrafta;
- zxing-wasm, yalnız taramada.

**Yazı tipleri, sayfa başına 18–19 dosya, 660–700 KB:**

| Aile | Dosya | Boyut | Not |
|---|---|---|---|
| EB Garamond | düz + italik, latin + latin-ext | ~286 KB önyüklü | |
| Alegreya Sans | 3 kalınlık × 2 alt küme | 93 KB | değişken değil |
| Cormorant Garamond | – | 68 KB | |
| Cinzel | – | 39 KB | |
| Amiri | 3 dosya | 134 KB | sitede 11 sözcük için; alt kümeyle ~29 KB (H20) |
| Literata | – | 192 KB | yalnız `/tarih` |

Türkçe harfler (ğ, ş, İ, ı) latin-ext alt kümesinde olduğu için o alt küme atılamaz. Kazanç önyükleme sırasında,
Amiri'de ve kalınlık sayısında (Rapor 2).

---

## 6. Kütüphaneler ve özellikler envanteri

### 6.1 Kütüphaneler

Sürümlerde parantez içi: bugün çıkmış en yeni sürüm (`npm outdated`, 16 Ara).

| Kütüphane | Sürüm | Ne için | Nerede / maliyet | Durum |
|---|---|---|---|---|
| next | 16.5.0 (16.5.2) | Çatı, yönlendirme, sunucu | Her yer | **Güvenlik yaması bekliyor** (H1) |
| react, react-dom | 19.3.1 | Arayüz | 72 KB | Güncel |
| firebase | 12.19 (13.5.1) | Firestore (önbellekli dinleyici), Auth, Storage | 153 + 39 + 11 KB | 13.x'e geçiş `npm audit`'in gRPC uyarısını kapatır; uyarı tarayıcıyı etkilemiyor, sunucu Firebase SDK'sı kullanmıyor (REST) |
| minisearch | 7.2 | Tam metin arama | 10 KB | İyi seçim; maliyet kurulumda |
| gsap | 3.15 | `/tarih` animasyonları (Observer, ScrollTo, DrawSVG, Flip, MotionPath, CustomEase) | 111 KB, yalnız `/tarih` (ama önyükleniyor) | Güncel |
| motion | 12.43 (15.0.3) | Kitabın 3B eğilmesi (`Book3D`), sayaç (`Odometer`), `/tarih`'te tek bir `layoutId` | 43 KB; yalnız ana sayfa, kitap sayfası ve `/tarih` (derleme çıktısından doğrulandı) | Ana sürüm geride; yalnız 3 bileşende kullanılıyor, `LazyMotion` ile küçülür |
| three | 0.187 | 3B kütüphane planı | 166 KB, yalnız planda | Güncel |
| @tanstack/react-virtual | 3.14 (3.15) | Katalog sanal listesi | küçük | Güncel |
| nuqs | 2.10 | Arama/süzgeç durumunu adreste tutma | küçük | Güncel |
| react-hook-form, @hookform/resolvers (7.0), zod 4 | – | Kitap formu, doğrulama | yalnız panel | resolvers ana sürüm geride |
| @radix-ui/react-dialog, vaul | – | Pencere, alt çekmece | 23 KB | Güncel |
| sonner | 2.0 | Bildirimler | 9 KB | Güncel |
| react-easy-crop | 6.2 | Kapak kırpma | yalnız panel | Güncel |
| heic2any | 0.0.4 | iPhone HEIC → JPEG | 329 KB, isteğe bağlı | Bakımı durmuş görünüyor |
| barcode-detector (zxing-wasm) | 3.2 | Barkod okuma (iOS'ta yerel API yok) | isteğe bağlı | Gerekli: Safari'de BarcodeDetector hâlâ kapalı |
| idb | 8.0 | IndexedDB yardımcısı | küçük | Güncel |
| thumbhash | 0.1 | Kapak yer tutucusu (bulanık önizleme) | küçük | Güncel |
| uqr | 0.1 | Raf etiketi QR'ı | küçük | Güncel |
| jose | 6.3 | Sunucuda kimlik belirteci doğrulama | sunucu | Güncel, doğru kullanılmış |
| @google/genai | 2.32 (3.10) | Kâtip (Gemini) | sunucu | Ana sürüm geride |
| lucide-react | 0.577 (1.93) | İkonlar | ağaç sallama ile küçük | 1.x çıkmış |
| clsx, tailwind-merge | – | `cn()` sınıf birleştirme | küçük | Kullanılıyor (42 dosya) |
| tailwindcss 4.3, @tailwindcss/postcss | – | Stil | CSS 38–59 KB | Güncel |
| @gsap/react, class-variance-authority, tw-animate-css, @tailwindcss/typography | – | **Kullanılmıyor** | 0 | Kaldırılabilir (H26) |
| autoprefixer | 10.4 | **Gereksiz** (Tailwind 4 kendisi yapıyor) | 0 | Kaldırılabilir |
| Geliştirme | TypeScript 5.9 (7.0), ESLint 9 (10), Vitest 5, Playwright 1.65, firebase-tools 15, firebase-admin 14, sharp | Test, script, derleme | – | TypeScript 7 (yerel derleyici) tip denetimini 8–12 kat hızlandırıyor; Next 16.3+ destekliyor |

**`npm audit`:**
- Üretim: 4 yüksek uyarı, hepsi `@firebase/firestore` içindeki Node'a özgü `@grpc/grpc-js`.
- Tarayıcı paketi gRPC kullanmıyor, sunucu kodu da Firebase SDK'sı yerine REST kullanıyor. Bu yüzden canlıda
  erişilebilir değil.
- Geliştirme bağımlılıklarında (firebase-tools vb.) 16 orta, 2 yüksek uyarı var; siteye girmiyorlar.

### 6.2 Özellikler ve rotalar

**Ziyaretçi (parolasız):**

| Rota | Ne yapar |
|---|---|
| `/` | Açılış gösterisi (εἰς τὴν Πόλιν → İstanbul), raf şeridi, son eklenenler, rastgele kitap, Adın hikâyesi |
| `/katalog` | Envanter: arama, süzgeç (koleksiyon, konu, yayınevi, yıl, raf…), sıralama, ızgara/liste, sanal liste |
| `/kitap/[id]` | Kitap sayfası (fiyatsız) |
| `/katip` | Kütüphane Kâtibi: soruyu Gemini ile genişletir, anlam araması (vektör), aday seçimi ve gerekçe (günlük sınırla) |
| `/mekan` | Salonlar ve raflar, 3B plan görünümü |
| `/tarih` | Şehrin Hikâyesi belgeseli: 70'i aşkın perde, uçuş videoları, haritalar, izleme modu, fon müziği, kapanışta dönemli etkileşimli harita |
| `/giris` | Yönetim girişi (tek ortak parola) |
| `/ayarlar` | Tema, hareketi azalt, özgün yazımı göster, sıkı kapak ızgarası, yeni kitapları büyük harfle kaydet, uygulama kurulumu; sahip için çöp kutusu |

**Her sayfada:** Bul (her yerden arama, `/` kısayolu), klavye kısayolları, çevrimdışı şeridi.

**Panel (`/panel`, parolalı):**
- Kitap ekle (sürükle-bırak, kamera, HEIC, kırpma, ISBN ile doldurma: 4 ücretsiz kaynak, baskı seçimi) ve düzenle.
- Çöp kutusu ve geri yükleme (Ayarlar içinde).
- Toplu seçim işlemleri.
- CSV/JSON dışa aktarma.
- Parola değiştirme.
- 3B plan düzenleyici (`/panel/plan`) ve yerleştirme demosu.
- Raf sayımı (`/panel/sayim`): barkodla sırayla okutma, bekleyenler, raf etiketleri (QR).

**Sunucu API'leri:**
- `/api/isbn`, `/api/isbn/kapak` (ISBN künye ve kapak vekili);
- `/api/katip/genislet`, `/sec`, `/vektor`;
- geliştirme rotaları (üretimde 404).

**PWA:** elle yazılmış service worker (`/sw.js`), manifest, kısayollar.

**Arka plan:** sahip kaydettikçe ziyaretçi kopyasını (`books_public`, 16 parça) güncelleyen yayıncı.

---

## 7. Sağlam olanlar (dokunmayalım)

- **Yazmalar:** fark tabanlı ve `merge` ile; Android'den kalan bilinmeyen alanlar silinmiyor. Silme = çöp kutusu.
  Kalıcı silmede ek koruma.
- **Firestore kuralları** sahibin UID'ine bağlı. Ziyaretçi fiyatsız kopyayı okuyor. Sunucu belirteçleri `jose` ile
  doğru doğrulanıyor. Geliştirme rotaları üretimde kapalı. ISBN kapak vekili SSRF'e açık değil.
- **Çevrimdışı yazma kuyruğu** gerçekten çalışıyor (C1).
- **Arama:**
  - Türkçe katlama ve eş anlamlılar güçlü.
  - Tuş başına 0,4–2 ms; CLAUDE.md hedefi 50 ms'nin çok altında.
  - Toplam 238 birim testi geçiyor (arama altın testleri dahil; 25 test gerçek veri bekliyor).
- **Ağır kütüphaneler** (three.js, heic2any, zxing) yalnız gerektiğinde iniyor. three.js'te temizlik eksiksiz.
- **`/tarih`:** tek IntersectionObserver, sunucuda çizim, `content-visibility`. İlk açılışı sitenin en hızlısı.
- **Bellek:** sayfalar arasında sızıntı yok.

---

## 8. Daha önce bilinenlerle ilişki

- **A-20** (kapak önbelleği opaque): H15 ve §3.2'deki service worker maddeleriyle birlikte ele alınmalı.
- **A-21** (Serwist yerine elle SW): Serwist'in artık `@serwist/turbopack` yolu var. Değerlendirmesi Rapor 2'de.
- **A-22** (Kâtip geliştirme hatırlatması): H14 (sınırlar) Kâtip fazının ilk işi olmalı.

---

## 9. Önerilen düzeltme sırası (kullanıcı onayı bekliyor)

**Paket A: acil, küçük, risksiz (tahmini 1 gün)**
1. Next.js 16.5.2 (H1).
2. Çıkışta bekleyen yazma koruması (H2).
3. Kayıtta zaman aşımı + dürüst mesaj + "gönderilmeyi bekleyen" sayacı (H3, H4).
4. Yeni kitapta kapak silinmesi (H5) ve kapak işi sıfırlama (H6).
5. Arama: Roma rakamı (H9), yüklenirken "bulamadım" (H10), ISBN tam eşleşme ve 10↔13 (H11). Her biri altın teste eklenir.
6. `/tarih`: tek dokunuşta tek sahne (H12), gizlenince müzik durur (H13).
7. Salon silmede plan uyarısı (H7), plan taslağı (H8).

**Paket B: performans hızlı kazanımları (yarım–1 gün)**
- Harf katlama önbelleği (H19);
- levha `crossOrigin` (H17);
- `/tarih` önyüklemesi (H18);
- Amiri (H20) ve yazı tipi önyükleme (H21);
- altbilgi kayması (H22);
- `storage.persist()` (H15);
- ziyaretçide Storage SDK (H25);
- kullanılmayan paketler (H26);
- Firebase 13.5.1: `npm audit` uyarılarını kapatır; 13.0'ın kıran değişiklikleri yalnız kullanmadığımız AI Logic'te
  (Rapor 2 §1.2).

**Paket C: mimari, karar gerektirir (Rapor 2'de seçenekleriyle)**
- Kabuğu sunucuda çizmek (H16).
- Ziyaretçi kataloğunu Firestore'suz, CDN'den sunmak.
- Arama dizinini Web Worker'a almak.
- Kâtip için paylaşılan sayaç (H14).
- Motion 15 / TypeScript 7 geçişleri.
