# Araştırma: kütüphaneleri daha iyi kullanmak, ileri teknolojiler ve yeni özellikler (16 Aralık 2026)

Kullanıcının isteği: kullandığımız kütüphaneleri daha performanslı nasıl kullanırız, daha iyi bir yöntem var mı;
siteye eklenebilecek, gerçekten işe yarayan yeni özellikler (en az 15, zorlama olmadan); kullanılabilecek daha ileri
kütüphaneler. Kullanıcı bu rapordan sonra özellikleri ve teknolojileri seçecek.

Bu rapor yalnız araştırma ve öneridir: **kodda hiçbir şey değiştirilmedi.** Hataların ve ölçümlerin ayrıntısı
`docs/raporlar/site-analizi.md`'de (Rapor 1). Buradaki H-numaraları oraya gönderme yapar.

**Nasıl araştırdım:**
- Web aramaları: kaynaklar §6'da. Next.js ve Firebase belge sitelerine doğrudan erişim bu ortamda kapalı. Next.js
  için projede kurulu 16.5 belgelerini (`node_modules/next/dist/docs`) okudum, diğerleri için arama sonuçlarını.
- Firebase'in sürüm notlarını GitHub'dan okudum.
- Birkaç iddiayı kendim ölçtüm:
  - harf katlama önbelleği (Rapor 1, H19);
  - Amiri yazı tipini alt kümeleme;
  - Motion'ın hangi sayfalara indiği (üretim derlemesinin çıktısından);
  - Firebase 13.5.1'in `npm audit` uyarılarını kapatıp kapatmadığı.
- Özellik önerilerinde canlı veri profilinin sayılarını kullandım (`docs/reference/veri-profili-canli.md`, 5 Aralık).

Kısaltmalar:
- **İş:** S = yarım güne kadar, M = 1–2 gün, L = 3 gün ve üstü (tahmin).
- **Kazanç:** "ölçüldü" yazmıyorsa tahmindir.

---

## 0. Kısa sonuç

1. **Kütüphane değiştirmeye gerek yok.** Seçilen yığın doğru: Next.js, Firebase, MiniSearch, GSAP, three.js. Bir tek
   Motion'ın yeri tartışılabilir (§1.4). Asıl kazanç, mevcut kütüphaneleri **farklı kullanmakta**.
2. **En büyük üç performans kazancı:**
   - Sayfa kabuğunu sunucuda çizmek (H16). Telefonda ilk açılışın asıl sorunu bu.
   - Ziyaretçiye kataloğu Firebase SDK'sı olmadan, CDN'den düz JSON olarak vermek: ziyaretçide ~200 KB daha az JS.
   - Sahibin katalog açılışındaki arama dizini kurulumunu hızlandırmak: harf katlama önbelleği ve parça parça kurulum.
3. **Güncellemeler:**
   - Next.js 16.5.2 **acil** (güvenlik).
   - Firebase 13.5.1 beklenenden **düşük riskli**: 13.0'daki bütün kıran değişiklikler kullanmadığımız AI Logic
     modülünde. Ayrıca `npm audit`'in 4 yüksek uyarısını kapatıyor (doğruladım). Rapor 1'de Paket C'deydi, Paket B'ye
     alınabilir.
   - Motion 15 ve TypeScript 7 acele değil.
4. **İleri teknolojiler:**
   - Değer: View Transitions (tarayıcının kendi geçiş animasyonu, kütüphanesiz) ve Web Worker (arama dizini).
   - Değer, ücretsiz: gerçek kullanıcı ölçümü (Vercel Speed Insights).
   - Şimdi değer değil: cihazda yapay zekâ (transformers.js), WebGPU, React Compiler. Gerekçeleri §2'de.
5. **Özellikler: 19 öneri.** En yüksek değerli beşi:
   - Ö1 Sahaf modu: barkodla "bende var mı?".
   - Ö2 Aranan kitaplar listesi.
   - Ö3 İstatistik.
   - Ö4 Künye sayfası fotoğrafından doldurma.
   - Ö5–Ö6 Çift kayıt ve veri kalitesi paneli.

   Zayıf bulduklarımı da açıkça işaretledim.

---

## 1. Kullandığımız kütüphaneleri daha verimli kullanmak

### 1.1 Next.js 16.5

| Seçenek | Ne yapar | Kazanç | Risk / iş | Önerim |
|---|---|---|---|---|
| **16.5.2'ye geçiş** | 15 Aralık güvenlik sürümü | Güvenlik açıkları kapanır | Yama sürümü, düşük. İş S | **Hemen** (Paket A) |
| **Kabuğu sunucuda çizmek** (H16) | `(app)` grubunu saran `ClientOnly`'yi kaldırıp üst çubuk, başlık, iskelet ızgara gibi veriye bağlı olmayan kısımları sunucuda çizmek. Veriye bağlı kısımlar istemcide kalır. `/tarih` zaten böyle yapılmış | Lighthouse'un dediği 7,9–9,6 sn'lik "çizim gecikmesi" büyük ölçüde gider. `/tarih` sunucuda çizildiği için normal 4G'de 0,96 sn. Katalog ve kitap sayfasında başlık ve iskeletin ~1–1,5 sn'de görünmesini bekliyorum (tahmin). Liste yine verinin ve dizinin gelmesini bekler | Orta. Tarayıcıya özgü ayarlar (tema, sıkı ızgara) sunucu ile istemci arasında uyumsuzluk çıkarabilir. Tema betiği zaten satır içinde, bu kolaylık. İş L | **Evet**, Paket C'nin ilk işi |
| **`/tarih` bağlantılarında önyüklemeyi kapatmak** (H18) | `prefetch={false}` ya da üstüne gelince önyükleme. Next 16'nın belgesindeki "optimizing prefetching" kılavuzu | Her sayfada 111 KB GSAP indirmesi kalkar (ölçüldü) | Çok düşük. İş S | **Evet** (Paket B) |
| `experimental.inlineCss` | CSS'i ayrı dosya yerine `<style>` olarak sayfaya gömer | İlk çizimde bir istek eksilir. Ama CSS (38–59 KB) sayfalar arasında önbelleğe alınamaz hale gelir | Deneysel | **Şimdi değil.** Kabuk sunucuda çizildikten sonra ölçüp karar verelim |
| `experimental.useOffline` | Next 16.5'in yeni çevrimdışı algılaması: `useOffline` kancası, bağlantı gelince gezinti ve önyüklemeyi yeniden dener | Bizim "Çevrimdışısın" şeridimiz zaten var. Yeniden deneme güzel ama şart değil | Deneysel | **Bekle**, kararlı olunca bakılır |
| **React Compiler** (`reactCompiler: true` ya da Rust ile yazılmış `experimental.turbopackRustReactCompiler`) | Bileşenleri otomatik ezberler (memo), gereksiz yeniden çizimi azaltır | Bizdeki yavaşlık yeniden çizimden değil: dizin kurulumu, Firestore'un önbellek okuması, yazı tipleri. "%20–40 daha az yeniden çizim" iddiaları ölçümsüz anekdot. Kazancı küçük bekliyorum | Babel sürümü derlemeyi yavaşlatır; Rust sürümü deneysel | **Şimdi değil.** İstenirse ayrı dalda ölç |
| **View Transitions** (React 19.3'te hazır `<ViewTransition>`, Next'in `Link`'inde `transitionTypes`) | Sayfa geçişini tarayıcının kendisi canlandırır. Ör. katalogdaki kapak kitap sayfasındaki büyük kapağa "uçar". Animasyonu tarayıcı çizer, ek JS kütüphanesi gerekmez | Akıcı, kütüphanesiz geçiş. Chrome, Edge, Safari 18+, Firefox 144+ destekliyor (Ekim 2025'ten beri "Baseline"). Desteklemeyen tarayıcıda geçiş animasyonsuz olur, bir şey bozulmaz | MOTION.md'nin "bir görünümde tek imza an" kuralına uyulmalı. İş M | **İsteğe bağlı**, cila turunda |

### 1.2 Firebase

**Sürüm:**
- 12.19 → **13.5.1.** 13.0'ın kıran değişikliklerinin hepsi AI Logic (`VertexAIBackend`, `Part` türü…) modülünde.
  Firestore, Auth ve Storage'da yalnız küçük sürüm artışları var.
- 13.5.1 Firestore 4.21'i ve `@grpc/grpc-js` 1.14.7'yi getiriyor. `npm audit`'in 4 yüksek uyarısı böylece kapanıyor
  (kayıt bilgilerinden doğruladım).
- Öneri: Paket B'de, kural testleri ve uçtan uca testlerle birlikte.

**Sahip tarafı.** Bütün `books` koleksiyonu tek dinleyiciyle ve IndexedDB önbelleğiyle okunuyor. Telefon hızında
önbellekten okuma ~1,36 sn sürüyor (Rapor 1 §5.2). Firestore'un yerel önbelleğinin belge sayısı arttıkça
yavaşladığı bilinen bir durum; GitHub'da bu konuda hata kayıtları var.

| Seçenek | Kazanç | Bedel | Önerim |
|---|---|---|---|
| Olduğu gibi bırakmak | – | 2.539 kitap için kabul edilebilir | Önce diğer kazanımlar |
| Kendi anlık kopyamız: her eşitlemede kitapların sıkıştırılmış bir kopyasını `idb` ile yaz. Açılışta önce ondan çiz, Firestore dinleyicisi arkadan gelsin | Katalog daha erken görünür. Firestore'un okuma işi yine yapılır, ama kullanıcı beklemez (tahmin: ~1 sn daha erken) | Kitaplar iki yerde tutulur, tutarlılık mantığı gerekir. İş M | Dizin iyileştirmelerinden (§1.3) sonra hâlâ yavaşsa |
| Firestore önbelleğini belleğe almak (`memoryLocalCache`) | Okuma hızlanır | **Kabul edilemez:** çevrimdışı düzenlemeler sayfa yenilenince kaybolur | Hayır |

**Ziyaretçi tarafı.** Ziyaretçi, 16 belgelik fiyatsız kopyayı okumak için Firestore (153 KB), Auth (39 KB) ve
Storage (11 KB) SDK'larını indiriyor. Toplam ~200 KB. Ölçümle de görülüyor: Firebase'siz derlemede ziyaretçinin JS'si
489 KB, gerçek derlemede 691 KB.

| Seçenek | Nasıl | Kazanç | Bedel | Önerim |
|---|---|---|---|---|
| **A. Katalog JSON'u CDN'den** | Sunucu rotası (ör. `/api/katalog`) `books_public`'i REST ile okur; Kâtip'in vektör araması da sunucuda REST kullanıyor. Yanıt Vercel'in kenar önbelleğinde tutulur (`s-maxage` + `stale-while-revalidate`). Sahip yayımlayınca önbellek tazelenir. Auth yalnız giriş sayfasında ya da "bu cihazda sahip girişi oldu" işareti varsa yüklenir | Ziyaretçide ~200 KB daha az JS (ölçümden). Veri ~133 KB sıkıştırılmış JSON, kenardan gelir. Firestore okuma kotası da korunur | Ziyaretçi değişiklikleri anında değil, en geç önbellek süresi kadar (ör. 1 dk) geç görür. Çevrimdışı için service worker JSON'u saklar. İş M–L | **Evet, ama öncelik orta.** Siteyi en çok sen kullanıyorsun; bu iş ziyaretçiyi hızlandırır |
| B. Firestore Lite | Yalnız REST kullanan hafif SDK. Firebase'in kendi örneklerinde paket %70+ küçülmüş | Yine de bir SDK iner. Canlı dinleme ve çevrimdışı önbellek yok | İş M | A daha temiz |
| C. Firestore veri paketleri (`loadBundle`) | Sorgu sonucu CDN'den paket olarak gelir | Tam SDK yine gerekiyor. Firebase'in kendisi "ileri düzey" diye niteliyor | Karmaşık | Hayır |

**Firebase'in kendi araçlarıyla çözülen hatalar:**
- Çıkışta veri kaybı (H2): `waitForPendingWrites()` süre sınırıyla kullanılır. Bekleyen yazma varsa çıkış durdurulur
  ya da onay istenir.
- "Gönderilmeyi bekleyen değişiklik" göstergesi (H4): anlık görüntünün `hasPendingWrites` bilgisi kullanılır.
- Çevrimdışı katalogun silinmemesi (H15): `navigator.storage.persist()`.
  - Chrome, kurulu ya da sık kullanılan sitelerde izni çoğunlukla verir.
  - Safari kendi ölçütleriyle karar verir.
  - iOS'ta ana ekrana eklenmemiş sitelerin verisi 7 gün kullanılmayınca silinebilir.

**App Check (reCAPTCHA Enterprise):**
- Ne yapar: Firestore ve Storage'a yalnız bizim sitemizden gelen isteklerin ulaşmasını sağlar. `book_vectors`'ın
  herkese listelenebilmesi riskini azaltır (Rapor 1 §3.2).
- Bedeli: her belirteç yenilemesinde (varsayılan saatte iki kez) bir değerlendirme yapılır, kişisel sitede ücretsiz
  kotada kalır. Ama reklam engelleyiciler reCAPTCHA'yı engellerse meşru ziyaretçi de dışarıda kalır.
- **Önerim:** önce yalnız izleme kipinde aç (zorlamadan), ölçümlere bak, sonra karar ver.

### 1.3 Arama (MiniSearch)

MiniSearch kalmalı:
- 10 KB;
- önek ve bulanık arama ile alan ağırlıklandırması yerleşik;
- 238 birim testi (arama altın testleri dahil) ona göre ayarlı.

Değerlendirdiğim iki alternatif:
- **FlexSearch:** daha hızlı ama Türkçe katlamayı ve bulanıklığı bizim kadar ince ayarlatmıyor.
- **Orama:** tam metin ile vektör aramayı birleştiriyor ama daha büyük.

Motor değiştirmek, "kitap varken çıkmaması kabul edilemez" kuralı için gereksiz risk.

Hızlandırma yolları (sahibin katalog açılışı, telefon hızında 3,1–3,6 sn):

| Seçenek | Kazanç | Bedel | Önerim |
|---|---|---|---|
| **Harf katlama önbelleği** (H19) | Ölçüldü: katlama 4–5 kat hızlı (67 → 15 ms, Node). Telefon hızında 565 ms'lik payın ~430 ms'i gider (tahmin) | Birkaç satır, sonuç birebir aynı | **Evet** (Paket B) |
| **Parça parça kurulum** (`addAllAsync`, MiniSearch 7.2'de var; biz `addAll` kullanıyoruz) | Toplam süre aynı, ama ana iş parçacığı kilitlenmez. Kullanıcı kaydırabilir, yazabilir | Az. Kurulum bitene kadar "katalog hazırlanıyor" durumu gerekir (H10 ile aynı iş) | **Evet** (Paket B) |
| **Raf değişiminde yalnız etkilenen kitapları yeniden dizinlemek** | Her raf değişiminde dizinin baştan kurulması kalkar (Node'da 143 ms) | Az | **Evet** |
| **Web Worker** (dizin ayrı iş parçacığında, `Comlink` gibi küçük bir yardımcıyla ya da elle) | ~1,5 sn'lik kurulum tamamen ana iş parçacığından çıkar. Sorgu başına ~1 ms mesaj gecikmesi (tahmin); 50 ms hedefinin çok altında | Kitap nesneleri iki tarafta tutulur, bellek artar. İş M | Önceki üçünden sonra hâlâ >0,5 sn takılma varsa |
| Hazır dizini kaydetmek (`toJSON` / `loadJSONAsync`) | Teoride kurulum atlanır | MiniSearch'ün kendi notlarına göre yüklemek, yeniden kurmaktan her zaman hızlı değil. Sürüm değişince bozulur | **Hayır** |

### 1.4 Animasyon: GSAP ve Motion

- **GSAP kalmalı.** Yalnız `/tarih`'te kullanılıyor, bütün eklentileri ücretsiz, sahneleri onunla kurulu. Tek sorun
  önyükleme (H18).
- **Motion** derleme çıktısına göre (bugün ölçtüm) 43 KB ile yalnız üç sayfaya iniyor:
  - ana sayfa;
  - kitap sayfası;
  - `/tarih`.

  Kullanıldığı yerler: kitabın 3B eğilmesi (`Book3D`: yay ve hareket değerleri), sayaç (`Odometer`: `animate`) ve
  `/tarih`'teki tek bir `layoutId`.

| Seçenek | Kazanç | Bedel | Önerim |
|---|---|---|---|
| **LazyMotion + `m`** (Motion'ın kendi küçültme yolu; özellikler sonradan yüklenir) | Belgelere göre başlangıç ~5 KB'a iner. Ama `animate` ve yay kancaları ayrı sayıldığı için bizdeki gerçek kazancı 10–20 KB tahmin ediyorum, ölçmeden söz vermem | Az. İş S | **Evet**, düşük riskli yol |
| Motion'ı tamamen kaldırmak: yayı ~40 satırlık kendi kodumuzla, sayacı `requestAnimationFrame` ile, `/tarih`'teki iğneyi zaten orada olan GSAP Flip ile yapmak | 3 sayfada 43 KB (ölçüldü) | `docs/MOTION.md` ve ARCHITECTURE Motion'ı yığının parçası sayıyor; belge değişikliği ve senin kararın gerekir. `Book3D`'nin "hissi" yeniden ayarlanmalı | Yalnız en hafif siteyi istersen |
| Motion 15'e geçiş | Bilinmiyor | 13 ve 14 için "kıran değişiklik yok" notu var, 15'in notunu bulamadım | Kaldırılmazsa, notu okunduktan sonra |

### 1.5 Yazı tipleri

Bugün sayfa başına 18–19 dosya, 660–700 KB. Derleme çıktısını tek tek inceledim:
- EB Garamond, Cormorant, Cinzel ve Literata zaten **değişken** yazı tipi (tek dosya bütün kalınlıklar). Sorun yok.
- **Alegreya Sans Google'da değişken değil:** 3 kalınlık = 3 ayrı dosya takımı.
- Türkçe harfler (ğ, ş, İ, ı) latin-ext alt kümesinde. Bu alt küme atılamaz.

| Seçenek | Kazanç | Bedel | Önerim |
|---|---|---|---|
| **Amiri'yi sitedeki 11 Arapça sözcüğün harfleriyle alt kümelemek** (altbilgideki تمّت ve sayfa başlıklarındaki Osmanlıca sözler), `next/font/local` ile sunmak | **Ölçüldü:** 134 KB → ~29 KB | Yeni Osmanlıca söz eklenince alt kümeyi yeniden üretmek gerekir (küçük bir script). Görsel kontrol şart | **Evet** (Paket B) |
| Alegreya Sans'ta 3 yerine 2 kalınlık (500'ü 400 ya da 700'e yaklaştırmak) | ~31 KB | Tasarımda küçük bir değişiklik, DESIGN.md'ye bakılmalı | **Evet**, tasarım onayıyla |
| Önceden yüklemeyi yalnız ilk ekranın yazı tiplerine indirmek (italik ve Cinzel önyüklenmesin) | Bayt azalmaz, ama ~486 KB'lık önyükleme JS ile yarışmaz. Telefonda ilk çizim öne gelir (tahmin) | Az | **Evet** (Paket B) |
| Bütün yazı tiplerini Türkçe + Latin harflerle elle alt kümelemek | %30–40 daha az (tahmin) | **Riskli:** kitap adlarında Fransızca, Almanca ve Osmanlıca transkripsiyon harfleri (â, î, û, ḥ, ṣ…) var. Eksik harf, yedek yazı tipine düşen çirkin bir kelime demek | **Hayır** |

Üç "evet" ile sayfa başına ~135 KB daha az yazı tipi (Amiri 105 + Alegreya 31) ve daha az çekişme.

### 1.6 Service worker: elle yazılmış mı, Serwist mi? (A-21)

- **Serwist:** artık `@serwist/turbopack` yolu var (esbuild-wasm gerektiriyor). Next 16 uyumluluğu resmî olarak
  doğrulanmış değil.
- **Bizim service worker'ımız:** küçük ve anlaşılır. Rapor 1'de bulunan kusurları yerinde düzeltilebilir:
  - bayat kapak bağlantısı;
  - önbelleğe yazma hatası;
  - kotaya ağır gelen opaque yanıtlar;
  - zaman aşımında yanlış sayfa;
  - budanmayan statik önbellek.
- **Önerim:** elle yazılmış service worker kalsın, beş kusur düzeltilsin. A-21'in cevabı "şimdilik geçiş yok" olabilir.

### 1.7 Kâtip'in sunucu tarafı (H14)

Sorun: ziyaretçi sınırları (saatte 12, günde 40, site geneli günde 400) her sunucu örneğinin belleğinde tutuluyor.
Ayrıca `/api/katip/sec` site tavanına bağlı değil.

| Seçenek | Nasıl | Artı | Eksi | Önerim |
|---|---|---|---|---|
| **Upstash Redis + `@upstash/ratelimit`** | HTTP ile çalışan paylaşılan sayaç | En az yetki: sunucuya yalnız bu sayaca erişen bir anahtar eklenir. Ücretsiz katman kişisel site için fazlasıyla yeter (kayan pencere başına birkaç komut) | Yeni bir hizmet ve yeni bir sunucu sırrı (Vercel ortam değişkeni, git'e girmez) | **Evet** |
| Firestore'da sayaç belgesi | Sunucu REST ile sayaç artırır | Yeni hizmet yok | Sunucumuzda yönetici kimliği yok (REST'i kullanıcının belirteciyle ya da kimliksiz çağırıyor). Ya geniş yetkili bir servis hesabı Vercel'e konur ya da kurallarla "yalnız +1" sayaç açılır. Ama o sayacı başkası da artırıp Kâtip'i bir günlüğüne kapatabilir | İkinci seçenek |
| Vercel WAF hız sınırı kuralı | Kod yok; Hobby'de 1 kural, sabit pencere | IP başına kısa süreli taşkını keser | Günlük site tavanını tutamaz | Upstash'e **ek olarak** |

Her durumda:
- Gemini ve REST çağrılarına zaman aşımı (`AbortSignal.timeout`);
- `/sec`'e site tavanı ve kapatma anahtarı;
- `Origin` denetimi;
- Google Cloud'da Gemini için bütçe uyarısı.

### 1.8 Görseller, barkod, HEIC

- **`images.unoptimized` kalmalı.** Vercel Hobby'de görsel dönüştürme ayda 5.000 ile sınırlı, aşınca 402 hatası
  dönüyor. Kendi küçük kapaklarımız ve thumbhash yer tutucularımız doğru yol.
- **Barkod:** `barcode-detector` (zxing-wasm) kalmalı. Safari'de yerel `BarcodeDetector` hâlâ kapalı.
- **HEIC:** `heic2any` 0.0.4'te kalmış, bakımı durmuş görünüyor.
  - Daha güncel alternatif `heic-to`: libheif'in sürümlerini takip ediyor; son sürüm 1.6.7, libheif 1.23.7 ile.
  - Önerim: iPhone fotoğrafıyla gerçek bir denemeden sonra geçelim. Şu an çalışan bir şeyi körlemesine değiştirmeyelim.

### 1.9 Geliştirme araçları

- **TypeScript 7** (yerel derleyici): tip denetimi 8–12 kat hızlı. Next 16.3+ `experimental.useTypeScriptCli` ile
  destekliyor.
  - Bedel: TS 7'de JavaScript derleyici API'si yok. ESLint'in TypeScript ayrıştırıcısı (typescript-eslint) bu API'yi
    kullanıyor; bir süre iki TypeScript sürümü yan yana gerekebilir.
  - Yalnız geliştirmeyi hızlandırır, siteye etkisi yok. **Acele yok.**
- **ESLint 10, Vitest, Playwright:** sürüm takibi. Siteye etkisi yok.

---

## 2. Daha ileri teknolojiler: hangisi bize değer?

| Teknoloji | Ne kazandırır | Bizdeki karşılığı | Bedel | Önerim |
|---|---|---|---|---|
| **View Transitions** (tarayıcı + React 19.3) | Kütüphanesiz, akıcı sayfa geçişleri | Kapaktan kitap sayfasına geçiş | Az | **Evet**, cila turunda (§1.1) |
| **Web Worker** | Ağır işi ana iş parçacığından çıkarır | Arama dizini | Orta | Gerekirse (§1.3) |
| **Vercel Speed Insights** (gerçek kullanıcı ölçümü) | Gerçek telefonlardan LCP, INP, CLS | Bütün ölçümlerimiz sentetik; senin telefonunda gerçekte ne olduğunu bilmiyoruz | Ücretsiz katman: 30 günde 10.000 olay, Hobby'de 7 günlük görünüm. Yeni paket: `@vercel/speed-insights` | **Evet**, küçük ve bilgi verici |
| **transformers.js** (cihazda gömme modeli, WebGPU/WASM) | Kâtip'in anlam aramasını çevrimdışı, sunucusuz yapmak | Türkçe için uygun modeller var: EmbeddingGemma, Türkçeye ince ayarlı multilingual-e5 ve DUSUNEN Rota 270M. BGE-M3 telefon için çok büyük | Model indirmesi yüzlerce MB'a kadar çıkabilir. Sahafta zayıf sinyalde gerçekçi değil. Bizim sunucu taraflı vektörlerimiz zaten çalışıyor | **Şimdi hayır.** İleride yalnız masaüstünde deneme olabilir |
| **three.js WebGPURenderer + TSL** | Yeni grafik API'si, ağır sahnelerde hız. WebGL2'ye kendiliğinden düşer. Safari/iOS 26'da WebGPU var | 3B plan | Son işlem zinciri (GTAO, bloom, DOF) TSL düğümlerine taşınmalı. Plan şu an sorunsuz | **Hayır** (sorun yok, risk var) |
| **React Compiler** | Otomatik ezberleme | Küçük | Derleme süresi / deneysellik | **Şimdi değil** (§1.1) |
| **Gemini görsel girdi** | Fotoğraftan yapılandırılmış bilgi çıkarma | Künye sayfasından kitap bilgisi (Ö4) | Jeton başına ücret. Ücretsiz katmanda içerik Google'ın ürün geliştirmesinde kullanılabilir (künye sayfası hassas değil) | **Evet**, Ö4 seçilirse |
| **Tesseract.js** (cihazda OCR) | Çevrimdışı metin tanıma | Ö4'ün çevrimdışı yedeği | Türkçe dil dosyası birkaç MB. Eski baskılarda doğruluk sınırlı, yapılandırma (hangisi yazar, hangisi yayınevi) yok | Gemini'den sonra, gerekirse |
| **Web Speech API** (sesli arama) | Sesle arama | Bul (Ö18) | iOS'ta kısmi destek. 2021 tarihli bir WebKit kaydına göre ana ekrana eklenmiş uygulamada çalışmıyordu; bugünkü durumu doğrulanmadı. Türkçe de denenmedi | Yalnız deneme |
| **Web Share Target** | Başka uygulamadan "Paylaş → Kitaplık" | Ö14 | **Yalnız Android Chrome**; iOS Safari desteklemiyor | Android kullanıyorsan evet |
| **Firestore zamanlanmış yedekleri** | Günlük/haftalık otomatik yedek, 14 haftaya kadar saklama | Ö7 | Blaze planı gerekiyor (proje büyük ihtimalle Blaze'de, FIREBASE.md). Ücreti küçük ama sayfadan doğrulamadım. Kapak dosyalarını (260 MB) kapsamaz | Ö7 seçilirse en temiz yol |

**Değerlendirip gerek görmediklerim:**
- **Partytown:** dış betiğimiz yok.
- **TanStack Query, Zustand:** kendi depomuz işini görüyor.
- **SQLite/PGlite (tarayıcıda veritabanı):** Firestore'un önbelleği bu işi yapıyor; ikinci bir veritabanı karmaşıklık
  katar.
- **Recharts ve benzeri grafik kütüphaneleri:** ~136 KB sıkıştırılmış. İstatistik için `/tarih`'teki gibi elle SVG
  yeterli ve temaya uyar.
- **Million.js:** React Compiler'ın yaptığını yapar, bize gerekmiyor.
- **Vercel'in görsel optimizasyonu:** §1.8.

---

## 3. Yeni özellik önerileri

**Seçme ölçütüm:** ~2.500 kitaplık bir İstanbul koleksiyonunun sahibine somut bir iş görsün. Mevcut veriyle
çalışabilsin ya da veri girişi makul olsun. Sitenin üç asıl işine (bul, ekle, her yerde) hizmet etsin.

**Önerirken kullandığım gerçek veri** (canlı profil, 5 Aralık):
- 2.539 kitap.
- **ISBN yalnız 140 kitapta dolu.** Raf sayımında barkodla doluyor.
- Yazar alanında 1.745 farklı ham değer. "KOLLEKTİF" dört farklı yazımla geçiyor ("KOLLEKTİF", "KOLLEKTİF ",
  "Kollektif", "KOLEKTİF").
- 1.091 farklı yayınevi yazımı; 26 kitapta "YAYINEVİ BİLGİSİ YOK".
- Yılı geleceği gösteren 6, sıfır olan 11 kayıt.
- Eklenme tarihi yalnız 366 kitapta var.
- 22 konu.
- 2.424 kitapta açıklama vektörü.
- Bütün kitaplarda alış fiyatı ve güncel değer.
- Kapaklar Storage'da 260 MB.

**Zaten var, önermedim:**
- CSV/JSON dışa aktarma;
- ana sayfada rastgele kitap;
- son eklenenler;
- eklerken ad benzerliği uyarısı;
- fiyat ve güncel değer alanları;
- çöp kutusu;
- QR raf etiketleri;
- sayımda barkod;
- kitap sayfasındaki "Benzerleri" (Kâtip'e soru olarak gidiyor);
- "imzalı", "ilk baskı" gibi nüsha özellikleri (etiketlerle yapılabiliyor).

### 3.1 Özet tablo

| No | Özellik | Ne işe yarar | Veri hazır mı | İş | Önerim |
|---|---|---|---|---|---|
| Ö1 | **Sahaf modu: barkodla "bende var mı?"** | Sahafta kitabın barkodunu okut, anında "Var: B salonu, 3. raf" ya da "Yok" | Kısmen (ISBN 140 kitapta). Aşağıdaki yedek yol bunu çözüyor | M | **Yüksek** |
| Ö2 | **Aranan kitaplar listesi** | Almak istediklerin. Sahaf modunda okutulan kitap listendeyse "Aradığın kitap!" der | Yeni, sen girersin | M | **Yüksek** |
| Ö3 | **İstatistik** (Faz 11) | Koleksiyonun resmi: konu, yayınevi, dönem, ebat, raf doluluğu, değer | Büyük ölçüde hazır | M | **Yüksek** |
| Ö4 | **Künye sayfasından doldurma** | ISBN'siz eski kitabı eklerken iç kapağın fotoğrafını çek; ad, yazar, yayınevi, yıl dolsun, sen onayla | Gerekmez | M | **Yüksek** |
| Ö5 | **Olası çift kayıtlar** | Katalogdaki mükerrer kayıtları bulur, birleştirme ya da çöp kutusu önerir | Hazır | S–M | **Orta-yüksek** |
| Ö6 | **Veri kalitesi paneli + ad birleştirme** | Eksik/şüpheli alanların listesi; "KOLLEKTİF"/"KOLEKTİF" gibi farklı yazımları tek seferde birleştirme | Hazır | M | **Orta-yüksek** |
| Ö7 | **Düzenli yedek** | Kitap verisinin kendiliğinden ve düzenli yedeklenmesi | Hazır | S / M | **Orta-yüksek** |
| Ö8 | **Anında benzerler ve raf komşuları** | Kitap sayfasında Kâtip'e gitmeden 6 benzer kitap ve aynı raftakiler | Hazır (2.424 vektör) | S–M | Orta |
| Ö9 | **Yazar ve yayınevi sayfaları** | Bir yazarın/yayınevinin bütün kitapları, yılları, rafları | Hazır (Ö6 ile daha iyi) | S–M | Orta |
| Ö10 | **Seriler ve çok ciltli eserler** | Ansiklopedi ve dizilerde hangi ciltlerin eksik olduğu | Yeni alan (seri adı, cilt no); bir kısmı addan çıkarılabilir | M | Orta |
| Ö11 | **Edinim bilgisi** | Nereden (sahaf adı), ne zaman alındı; yıllara ve sahaflara göre harcama | Fiyat var; yer ve tarih yeni | S | Orta |
| Ö12 | **Ödünç takibi** | Kime, ne zaman verildi; kitap sayfasında "ödünçte" | Yeni | S–M | Kitap ödünç veriyorsan |
| Ö13 | **Paylaşılan bağlantıda kapak önizlemesi** | WhatsApp'ta kitap bağlantısı kapak ve adla görünür | Hazır | S–M | Orta |
| Ö14 | **"Paylaş → Kitaplık" (Android)** | Nadirkitap'ta ya da bir sahafın sayfasında gördüğün kitabı paylaş, Bul açılsın | Gerekmez | S–M | Android kullanıyorsan orta |
| Ö15 | **Semt ve dönem haritası** | Kitapları konu aldıkları semtlere ve dönemlere göre `/tarih`'in haritasında göstermek | Yeni etiket; bir kısmı addan çıkarılabilir | L | Orta (temaya çok uygun, veri işi büyük) |
| Ö16 | **Kişisel notlar ve okuma durumu** | Okudum/okuyorum, notlar, alıntılar. Notlar aranabilir: "hangi kitapta okumuştum?" | Yeni | S–M | Orta-düşük |
| Ö17 | **Seçkiler** | "Bizans üzerine 10 temel kitap" gibi paylaşılabilir listeler | Yeni | M | Düşük-orta |
| Ö18 | **Sesli arama** | Bul'da mikrofon | Gerekmez | S | Düşük (deneme) |
| Ö19 | **Raf fotoğrafından toplu tespit** | Rafın fotoğrafından sırt yazılarını okuyup kitaplarla eşleştirmek | Gerekmez | L | Düşük (deneysel) |

### 3.2 Ayrıntılar: yüksek öncelikliler

**Ö1. Sahaf modu: barkodla "bende var mı?"**
- **Neden:** CLAUDE.md'deki ilk iş "Bul". Sahafta kitabın adını yazmaktansa barkodu okutmak saniyeler kazandırır.
  Katalog çevrimdışı açıldığı için zayıf sinyalde de çalışır.
- **Dürüst sorun:** ISBN yalnız 140 kitapta dolu. Barkod tek başına kitapların %95'inde "yok" der. Bu, "kitap varken
  çıkmaması kabul edilemez" kuralını çiğner.
- **Çözüm:** ISBN katalogda yoksa sitedeki ISBN sorgusu (4 ücretsiz kaynak) ad ve yazarı bulur. Sonra katalogda ad +
  yazar ile aranır: "ISBN'le kayıtlı değil ama adıyla şu kitap var".
  - Bu kaynakların Türkçe kitaplardaki kapsamı sınırlı. Künye bulunamazsa ad yazma kutusu açılır; ekran asla
    "yok" demez, "ISBN'le eşleşmedi" der.
  - Çevrimdışıysa: "ISBN eşleşmedi; adıyla aramak için bağlantı gerekiyor" ya da adı yazma kutusu.
  - Eşleşme onaylanınca ISBN kitaba yazılabilir (sahip). Böylece veri her taramada iyileşir.
- Tarayıcı ve ISBN 10↔13 çevirisi hazır (raf sayımı). H11 (ISBN tam eşleşme) düzeltilmeli.

**Ö2. Aranan kitaplar listesi**
- Yeni koleksiyon (yalnız sahip). Ad, yazar ve varsa ISBN ile kayıt.
- Sahaf modunda ve Bul'da eşleşince öne çıkar.
- "Aldım" denince kitap ekleme formu bu bilgilerle dolu açılır, kayıt listeden düşer.
- Ziyaretçiye gösterilip gösterilmeyeceği senin kararın. Hediye almak isteyen bir dost için faydalı olabilir.

**Ö3. İstatistik**

Mevcut veriyle yapılabilenler:
- konulara göre dağılım (22 konu);
- en çok kitabı olan yazarlar ve yayınevleri;
- basım yılı on yıllara göre;
- ebat dağılımı;
- **toplam raf uzunluğu tahmini** (sayfa sayısından kalınlık; 3B plan bunu zaten hesaplıyor). Yeni raf planlarken işe
  yarar;
- raf doluluk oranları (sayım ilerledikçe);
- kapak ve açıklama kapsamı.

Yalnız sahibe:
- toplam alış fiyatı ve güncel değer;
- değer artışı;
- en değerli kitaplar.

Grafikler elle SVG, tema renkleriyle; kütüphane yok.

Dürüst not: "yıllara göre eklenen kitap" grafiği yalnız 366 kitabı kapsar, çünkü eski kayıtlarda eklenme tarihi yok.
Bu grafik ya hiç konmamalı ya bu not açıkça yazılmalı.

**Ö4. Künye sayfasından doldurma**
- **Neden:** ISBN yalnız %5,5 kitapta var. Sahaflardan gelen eski kitapların çoğunda ISBN hiç yok. Bu kitapları eklemek
  şu an elle yazmak demek.
- **Akış:** ekleme formunda "Künyeden doldur" → iç kapağın ya da künye sayfasının fotoğrafı → sunucu Gemini'ye görsel
  gönderir → ad, yazar, yayınevi, yıl, sayfa döner → alanlar dolar, sen kontrol edip kaydedersin.
- **Kâtip'in Gemini anahtarı kullanılır.**
- **Maliyet:** kitap başına çok küçük (jeton başına ücret). Ücretsiz katmanda Google içeriği ürün geliştirmede
  kullanabilir; künye sayfası hassas değil.
- **Kural:** "uydurma yok". Model bir alanı okuyamazsa boş bırakır, tahmin yazmaz. Formda hangi alanın görselden
  geldiği işaretlenir.

**Ö5. Olası çift kayıtlar**
- **Neden:** veri üç ayrı kaynaktan birleşmiş: eski toplu içe aktarma (2.102 sayısal kimlik), Android (294 UUID),
  Firestore (143). Bir kayıtta konum alanına bile "2 ADET VAR" yazılmış. Çift kayıt olasılığı gerçek.
- **Nasıl:** katlanmış ad + yazar + yıl benzerliğiyle panelde bir "olası çiftler" listesi.
- Her çift için yan yana karşılaştırma ve "ikisini de tut" / "birini çöp kutusuna taşı" seçeneği.
- Hiçbir şey kendiliğinden silinmez.

**Ö6. Veri kalitesi paneli ve ad birleştirme**
- **Liste:** yıl 0 ya da gelecekte, yayınevi "BİLGİSİ YOK", kapağı eksik, açıklaması yok, rafı yok…
- **Birleştirme:** bir adın farklı yazımlarını tek yazıma çevirir.
  - Katalog süzgeci büyük/küçük harf ve boşluk farkını zaten birleştiriyor (kodda doğruladım): "KOLLEKTİF" ile
    "Kollektif" tek seçenek olarak görünüyor.
  - Ayrı kalanlar **gerçek yazım farkları**: "KOLEKTİF" (tek L, 3 kitap) ya da bir yayınevinin kısaltması ile uzun adı.
    Yayınevlerinde 1.091 ham yazım, büyük/küçük harf ve boşluk temizlenince 1.031'e iniyor; kalan farkları ancak
    birleştirme aracı toplar.
  - Kazanç: süzgeç ve yazar/yayınevi sayfaları (Ö9) bir kişinin ya da yayınevinin bütün kitaplarını tek yerde gösterir.
- **Faz 3 script'leri** (M1–M6) temizliği bir kez yapar. Panel sonradan oluşan bozukluğu yakalar ve elle düzeltmeyi
  kolaylaştırır.
- **Toplu yazma kuralları geçerli:**
  - önce önizleme;
  - `merge` ile yazma;
  - 450 işlem sınırı (H24);
  - geri alınabilirlik için önce JSON yedek.

**Ö7. Düzenli yedek.** Senin kuralın: "Firebase'deki kitap verilerini asla silme, bozma". Bunun en iyi sigortası
düzenli yedek. Üç yol var:

| Yol | Nasıl | Artı | Eksi |
|---|---|---|---|
| a. Hatırlatma | Panelde "son yedek 30 gün önce" uyarısı + tek tıkla JSON indirme (indirme zaten var) | İş S, yeni yetki yok | Senin hatırlaman gerekir |
| b. Firestore zamanlanmış yedekleri | Firebase konsolundan günlük/haftalık, 14 haftaya kadar saklama | Kod yok, Google'ın kendi aracı | Blaze gerekir (büyük ihtimalle var). Kapakları kapsamaz. Küçük bir ücret |
| c. GitHub Actions ile zamanlanmış `scripts:backup` | Servis hesabı GitHub sırrına konur, yedek özel depoya ya da çıktı olarak saklanır | Tam kontrol | Servis hesabı anahtarının bir kopyası GitHub'a gider. CLAUDE.md'nin ruhuna ters, **senin açık onayın gerekir** |

Vercel'in zamanlanmış görevleri (Hobby'de günde bir kez) de düşünülebilirdi. Ama sunucumuzda yönetici kimliği yok, oraya
geniş yetkili bir anahtar koymak gerekir. Bu yüzden önermiyorum.

Önerim: **a + b**. Kapaklar için ayrıca yılda birkaç kez elle Storage yedeği.

### 3.3 Ayrıntılar: orta ve düşük öncelikliler

- **Ö8 Anında benzerler:**
  - Bugünkü "Benzerleri" düğmesi Kâtip'e soru gönderiyor: yavaş ve ziyaretçinin günlük hakkından yiyor.
  - Benzerler bir script'le önceden hesaplanıp kitap başına 6 kimlik olarak saklanırsa kitap sayfası anında ve
    çevrimdışı gösterir.
  - Aynı rafın komşuları zaten bilinen veri (`shelfPos`).
  - Script canlıya yazacağı için kuralı geçerli: önce deneme, sonra onay.
- **Ö9 Yazar ve yayınevi sayfaları:** küçük iş, Ö6'dan sonra çok daha temiz çalışır (yazım birliği).
- **Ö10 Seriler:**
  - İstanbul koleksiyonlarında çok ciltli eserler sık (ansiklopediler, diziler).
  - Seri adı ve cilt no alanları eklenir, bir kısmı "CİLT 3" gibi addan önerilir.
  - Kaç kitabı etkilediğini gerçek veriye bakmadan bilemem. Önce bir sayım yapılabilir (salt okunur).
- **Ö11 Edinim bilgisi:** fiyat alanı var ama nereden ve ne zaman alındığı yok. Yalnız bundan sonra eklenen kitaplarda
  dolu olur; eski kitaplar boş kalır, bu dürüstçe gösterilmeli.
- **Ö12 Ödünç takibi:** kitap ödünç veriyorsan gerçekten işe yarar, vermiyorsan gereksiz. Bu yüzden önceliği sana
  bırakıyorum.
- **Ö13 Paylaşım önizlemesi:**
  - Kitap sayfasında "Paylaş" düğmesi zaten var, ama bağlantı WhatsApp'ta çıplak görünüyor.
  - Sunucuda `generateMetadata` ile kapak ve ad eklenir. Sayfanın gövdesi istemcide kalsa da çalışır, H16'yı beklemez.
  - Site `noindex` kalır; önizleme arama motorunu ilgilendirmez.
- **Ö14 Android paylaş hedefi:** manifest'e `share_target` eklenir. Paylaşılan metinden ISBN ya da ad çıkarılıp Bul
  açılır. iPhone'da çalışmaz.
- **Ö15 Semt ve dönem haritası:**
  - `/tarih`'in kapanış haritası hazır altlık.
  - Kitaplara semt etiketi gerekir. Addan (Galata, Üsküdar, Fener…) otomatik öneri çıkarılabilir, ama kalan çoğu kitap
    için senin girişin gerekir.
  - Temaya çok uygun, veri işi büyük.
- **Ö16 Notlar:** yalnız sahip. Aranabilir olması "bul" işine hizmet eder. Okuma takibi senin alışkanlığına bağlı.
- **Ö17 Seçkiler:** paylaşmayı seviyorsan güzel. Yoksa katalog süzgeci + paylaşılan bağlantı aynı işi kısmen görüyor.
- **Ö18 Sesli arama:** ucuz ama iOS'ta güvenilmez, Türkçe doğruluğu denenmedi. Deneme olarak.
- **Ö19 Raf fotoğrafından tespit:**
  - 2026'da bunu yapan uygulamalar var, ama bağımsız doğruluk verisi bulamadım.
  - Sırtı dar, yatık yazılı Türkçe kitaplarda zor.
  - Raf sayımına yardımcı olabilir. Şimdilik deneysel.

### 3.4 Zorlama olacağı için önermediklerim

- **Okuma hedefleri, rozetler, oyunlaştırma:** koleksiyon kataloğunun ruhuna uymaz.
- **Ziyaretçi yorumları, beğeni:** kişisel kitaplık; denetim yükü getirir.
- **Otomatik piyasa fiyatı** (ör. Nadirkitap'tan): açık bir API yok. Sayfa kazımak hem kırılgan hem kurallara aykırı
  olabilir.
- **Çoklu kullanıcı / üyelik:** K-26 kararına ters.
- **Yazdırılabilir envanter PDF'i:** CSV zaten var. Sigorta için gerekirse tarayıcının yazdırma özelliğiyle ucuza
  yapılır, ayrı özellik saymadım.

---

## 4. Önerilen sıra

1. **Adım 1: Paket A** (Rapor 1 §9). Next.js 16.5.2 ile başlar: veri kaybı ve takılma düzeltmeleri, üç arama hatası,
   `/tarih`'te kaydırma ve müzik. Tahmini 1 gün.
2. **Adım 2: Paket B ve bu raporun hızlı kazanımları** (yarım–1 gün):
   - Firebase 13.5.1;
   - harf katlama önbelleği ve parça parça kurulum;
   - raf değişiminde kısmi dizinleme;
   - `/tarih` önyüklemesi;
   - Amiri alt kümesi, Alegreya 2 kalınlık, önyükleme düzeni;
   - `storage.persist()`;
   - LazyMotion;
   - kullanılmayan paketler;
   - Speed Insights.
3. **Adım 3: mimari** (karar gerektirir, birkaç gün):
   - kabuğun sunucuda çizilmesi (H16);
   - ziyaretçi kataloğunun CDN'den verilmesi;
   - Kâtip sayacı (Upstash);
   - service worker kusurları.
4. **Adım 4: seçtiğin özellikler.** Önerdiğim başlangıç: Ö1 + Ö2 (birlikte tasarlanmalı), Ö3, Ö4, Ö5 + Ö6, Ö7a.

Her adım ayrı dalda ve ayrı PR olarak. Her biri önce emülatör ve sentetik veriyle denenir. Canlıya alma ve canlı veriye
yazan her şey senin onayınla.

---

## 5. Karar vermen gerekenler

1. **Paket A'ya Next.js 16.5.2 ile başlayayım mı?** (Önerim: evet, hemen.)
2. **Hangi özellikler?** Numaralarıyla söylemen yeter (ör. "Ö1, Ö2, Ö3, Ö4, Ö6").
3. **Mimari:**
   - (a) kabuğu sunucuda çizmek;
   - (b) ziyaretçi kataloğunu Firebase'siz CDN'den vermek.

   İkisi ayrı ayrı evet/hayır. (Önerim: a evet; b evet ama a'dan sonra.)
4. **Motion:** LazyMotion ile küçültmek mi (önerim), tamamen kaldırmak mı?
5. **Kâtip sayacı:** Upstash (önerim, yeni ücretsiz hizmet + bir sunucu sırrı) mı, Firestore sayacı mı?
6. **Yedek:** Ö7'de a + b mi (önerim), yoksa c de olsun mu?
7. **Telefonun Android mi, iPhone mu?** Ö14 ve Ö18'in değeri buna bağlı.
8. **Kitap ödünç veriyor musun?** Ö12'nin değeri buna bağlı.

Hiçbir karar `docs/DECISIONS.md`'ye işlenmedi. Seçimlerinden sonra K-42'den başlayarak kaydedeceğim.

---

## 6. Kaynaklar

**Next.js ve React**
- [Next.js: Aralık 2026 güvenlik sürümü duyurusu](https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026)
- Next.js 16.5 belgeleri (projede kurulu, `node_modules/next/dist/docs`):
  - `reactCompiler`, `turbopackRustReactCompiler`;
  - `inlineCss`, `useOffline`, `useTypeScriptCli`;
  - "optimizing prefetching" kılavuzu;
  - View Transitions.
- View Transitions:
  - [web.dev: Same-document view transitions are now Baseline Newly available](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available);
  - [Chrome: What's new in view transitions (2025)](https://developer.chrome.com/blog/view-transitions-in-2025);
  - [caniuse: View Transitions](https://caniuse.com/view-transitions).
- [TypeScript 7.0 duyurusu](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)

**Firebase**
- [Firebase JS SDK değişiklik günlüğü (13.0.0)](https://raw.githubusercontent.com/firebase/firebase-js-sdk/main/packages/firebase/CHANGELOG.md)
- [Firebase JS sürüm notları](https://firebase.google.com/support/release-notes/js)
- [Cloud Firestore Lite Web SDK](https://firebase.google.com/docs/firestore/solutions/firestore-lite)
- [Firebase blog: Trim your JavaScript bundles with Firestore Lite](https://firebase.blog/posts/2023/03/trim-javascript-bundles-firestore-lite)
- [Firestore veri paketleri](https://firebase.google.com/docs/firestore/bundles)
- [Firestore yedekleme ve geri yükleme (zamanlanmış yedekler)](https://firebase.google.com/docs/firestore/backups)
- Firestore yerel önbellek yavaşlığı:
  - [firebase-js-sdk #4954](https://github.com/firebase/firebase-js-sdk/issues/4954);
  - [firebase-js-sdk #8696](https://github.com/firebase/firebase-js-sdk/issues/8696).
- [App Check: reCAPTCHA Enterprise sağlayıcısı](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider)

**Depolama ve PWA**
- [web.dev: Persistent storage](https://web.dev/articles/persistent-storage)
- [WebKit: depolama politikası güncellemeleri](https://webkit.org/blog/14403/updates-to-storage-policy/)
- [Serwist: Turbopack ile kullanım](https://serwist.pages.dev/docs/next/turbo)
- [WebKit hata kaydı 194593: Web Share Target](https://bugs.webkit.org/show_bug.cgi?id=194593)
- [caniuse: BarcodeDetector](https://caniuse.com/mdn-api_barcodedetector)

**Arama ve animasyon**
- [MiniSearch değişiklik günlüğü](https://github.com/lucaong/minisearch/blob/master/CHANGELOG.md)
- [Motion: LazyMotion](https://motion.dev/docs/react-lazy-motion)
- [Motion: React yükseltme kılavuzu](https://motion.dev/docs/react-upgrade-guide)

**Vercel**
- [Görsel optimizasyonu sınırları ve ücretleri](https://vercel.com/docs/image-optimization/limits-and-pricing)
- [Speed Insights sınırları ve ücretleri](https://vercel.com/docs/speed-insights/limits-and-pricing)
- [Speed Insights ücretsiz katman duyurusu](https://vercel.com/changelog/speed-insights-free-tier)
- [WAF hız sınırlama](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)
- [Cron Jobs sınırları](https://vercel.com/docs/cron-jobs/usage-and-pricing)

**Kâtip, yapay zekâ, ses, görüntü**
- [Upstash Ratelimit](https://upstash.com/docs/oss/sdks/ts/ratelimit/overview)
- [Gemini API ücretleri](https://ai.google.dev/gemini-api/docs/pricing)
- [transformers.js: WebGPU kılavuzu](https://huggingface.co/docs/transformers.js/guides/webgpu)
- [three.js: WebGPURenderer](https://threejs.org/manual/en/webgpurenderer)
- [caniuse: Speech Recognition](https://caniuse.com/speech-recognition)
- WebKit'te konuşma tanıma hata kayıtları: [225298](https://bugs.webkit.org/show_bug.cgi?id=225298),
  [239816](https://bugs.webkit.org/show_bug.cgi?id=239816)
- [heic-to](https://github.com/hoppergee/heic-to)
- [heic2any](https://github.com/alexcorvi/heic2any)
