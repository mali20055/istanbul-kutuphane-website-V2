# MOTION.md — Hareket Sistemi

Hareket bu uygulamada süs değil, **anlam** taşır: nereden nereye gittiğini, neyin değiştiğini, işlemin
bittiğini söyler. Tema hareketle derinleşir: **mürekkep** (çizilen çizgiler), **varak** (altın parıltı),
**cilt** (kapakların ağırlığı ve gölgesi), **mühür** (tamamlanan iş).

## 1. İlkeler

1. **Anlamlı:** her animasyon bir soruyu cevaplar (Nereye gitti? Ne değişti? Bitti mi?). Cevaplamıyorsa yok.
2. **Hızlı ve kesilebilir:** arayüz animasyonları 140–360 ms. Kullanıcı animasyon bitmeden etkileşebilir, animasyon onu beklemez.
3. **Bir görünüm, bir tören:** uzun (≥ 600 ms) "tören" animasyonları ekran başına en fazla bir tane,
   ve çoğu **oturum başına bir kez** (sessionStorage ile).
4. **Ağırlık hissi:** kitaplar hafif değildir. Kapaklar yaylı ama sönümlü hareket eder, zıplamaz.
5. **60 fps:** sadece `transform`, `opacity`, `filter`, `clip-path`. Düzen (layout) özelliği animasyonu yok.
   `will-change` sadece animasyon sırasında.
6. **Azaltılmış harekete saygı:** §6.

## 2. Kütüphaneler ve görev dağılımı

| Araç | Ne için | Notlar |
|---|---|---|
| **Motion** (`motion/react`) | Bileşen düzeyi: giriş/çıkış (`AnimatePresence`), hover/basma, `layoutId` (sekme göstergesi, seçim), sayı animasyonu, sürükleme hareketleri | Varsayılan araç. Hafif işler için önce bu |
| **GSAP** + `@gsap/react` (`useGSAP`) | Tören zaman çizelgeleri: giriş ekranı, siluet çizimi, mühür, köşebent çizimi. **Flip**: filtre/sıralama değişiminde ızgara yeniden dizilimi. **SplitText**: başlık harf animasyonları. **DrawSVG**: tek çizgi süslerin çizilmesi. **CustomEase**: eğri token'ları | Tüm eklentiler 2025'ten beri ücretsiz, `npm i gsap`. Eklentiler dinamik import ile sadece kullanan sayfada yüklenir |
| **React `<ViewTransition>`** | Rota geçişleri ve **kart → detay kapak dönüşümü** (paylaşılan öğe) | Next.js 16 App Router'da çalışır (React 19.3). Desteklemeyen tarayıcıda animasyonsuz normal geçiş. Next sürümünde gerekiyorsa `experimental.viewTransition` açılır, Faz 5'te doğrulanır |
| **WebGL (OGL veya çıplak shader)** | Sadece giriş ekranındaki **ebru** arka planı | Dinamik import, sekme gizliyken durur, DPR ≤ 1.5, düşük güçte/azaltılmış harekette statik WebP |
| CSS | Basit geçişler (renk, kenar), iskelet parıltısı, odak halkası | |

**Kullanılmayacaklar:** Lenis/yumuşak kaydırma (sanal liste ve uygulama hissiyle çatışır), Lottie
(varlık üretimi gerektirir, SVG + GSAP yeterli), Three.js (gereksiz ağırlık; istisnalar: `/panel/plan` 3B kütüphane planı ve `/tarih` 3B şehir sahnesi, K-59), parallax kaydırma efektleri.

## 3. Token'lar

`lib/motion/tokens.ts` (Motion için) ve GSAP `CustomEase` kayıtları aynı değerleri paylaşır.

**Süreler (ms):** `instant 80` · `fast 140` · `base 220` · `slow 360` · `deliberate 600` · `ceremony 1200`.
Mobilde (`pointer: coarse`) arayüz süreleri ×0.85.

**Eğriler:**
| Ad | Değer | Kullanım |
|---|---|---|
| `quill` | `cubic-bezier(.22, 1, .36, 1)` | Varsayılan çıkış: girişler, açılmalar |
| `silk` | `cubic-bezier(.65, 0, .35, 1)` | Yer değiştirmeler, sayfa geçişleri |
| `ink` | `cubic-bezier(.16, 1, .3, 1)` | Çizgi çizimleri (DrawSVG), uzun törenler |
| `press` | `cubic-bezier(.4, 0, .2, 1)` | Basma geri bildirimi |
| `leaf` (yay) | `{ type: 'spring', stiffness: 380, damping: 34, mass: 0.9 }` | Kapak kalkması, sürükleme bırakma |
| `tome` (yay) | `{ type: 'spring', stiffness: 220, damping: 28, mass: 1.2 }` | Ağır nesneler: detaya büyüyen kapak, raftan çekilen kitap |

**Kademe (stagger):** liste girişlerinde 24 ms, en fazla 12 öğe (sonrakiler kademesiz). Asla tüm sayfa kademeli değil.

## 4. İmza anlar (10)

Her biri için azaltılmış hareket karşılığı §6'da.

### İmza 1: Giriş kapısı (`/giris`)
- Arka plan: koyu ceviz üstünde **ebru** desenleri çok yavaş akar (shader, altın ve lapis damarlar, %35 opaklık).
- "İstanbul Kitaplığı" başlığı: SplitText ile harfler 40 ms kademeyle mürekkep gibi belirir, ardından
  soldan sağa **varak parıltısı** geçer (maskeli gradyan, 900 ms).
- Parola kutusu, köşebentlerin DrawSVG ile çizilmesiyle belirir (600 ms).
- **Doğru parola:** şemse mühür ortada 90° döner, iki yarıya ayrılıp cilt kapağı gibi yanlara açılır
  (clip-path), ana sayfa arkadan görünür (toplam ~1100 ms, tıklanınca atlanabilir).
- **Yanlış parola:** kutu yatay 3 salınım (Motion, 320 ms), kenar mercan rengine döner.
- Kullanılabilirlik: alan 400 ms içinde odaklanabilir olmalı, tören beklenmez.

### İmza 2: Ana sayfa siluet ve sayılar
- Oturumun ilk ziyaretinde başlık bandındaki İstanbul silueti (Ayasofya, Süleymaniye, Galata, Kız Kulesi)
  DrawSVG ile soldan sağa çizilir (1400 ms, `ink`), sonra hafif varak dolgu.
- Koleksiyon sayıları 0'dan değil, **son görülen değerden** yeni değere sayar (odometer, 600 ms).

### İmza 3: Katalog yeniden dizilimi
- Filtre/sıralama/arama değişince **ekrandaki** kartlar (en fazla 40) GSAP **Flip** ile yeni konumlarına
  akar (`silk`, 360 ms), giren kartlar 0.96 → 1 ölçek + solma, çıkanlar solar (140 ms).
  40'tan fazla kart değişiyorsa sadece çapraz solma.
- Sanal liste ile uyum: Flip durumu `data-flip-id` ile değişiklikten hemen önce yakalanır, render sonrası `Flip.from`.
- Sonuç sayısı odometer (220 ms).
- Hızlı yazarken her tuşta Flip başlatılmaz: arama yazarken sadece solma, yazmayı bırakınca (250 ms) dizilim.

### İmza 4: Kapak dokunuşu ve raftan çekme
- Izgara kartı hover (fare): kapak `leaf` yayıyla 6px kalkar, işaretçiye göre en fazla 6° 3D eğim,
  kapak üstünden çapraz **varak parıltısı** geçer (bir kez, 700 ms), köşebentler DrawSVG ile çizilir.
- Raf görünümü: sırta dokunma → kitap raftan 24px dışarı kayar ve 90° dönerek kapağını gösterir (`tome`),
  ikinci dokunuş detayı açar.

### İmza 5: Kart → detay dönüşümü
- `<ViewTransition name={'cover-' + id}>` hem kartta hem detayda. Kapak ızgaradaki yerinden detaydaki büyük
  konumuna büyür. Detay içeriği (başlık, künye) 24 ms kademeyle 8px aşağıdan gelir.
- Geri dönüşte ters yönde küçülür ve listedeki yerine oturur (kaydırma konumu korunmuş olmalı).

### İmza 6: Sürükle-bırak kapısı (`/ekle`, PC)
- Dosya pencereye girer girmez: ekran kenarlarında **zencerek** bordür DrawSVG ile çizilir (360 ms),
  ortada şemse yavaşça "nefes alır" (ölçek 1 ↔ 1.04, 1600 ms döngü), metin: "Bırak, kapak olsun".
- Bırakınca görsel bırakılan noktadan kapak çerçevesine uçar (`leaf`) ve kâğıt gibi oturur (hafif gölge açılması).
- Yükleme ilerlemesi: kapak çevresinde ince altın halka dolar.

### İmza 7: Mühür (kayıt tamam)
- Kaydet → kapak üstüne şemse mühür iner (ölçek 1.4 → 1, 260 ms, `press`), mürekkep halkası dışa yayılıp
  solar (420 ms). Ardından kapak küçülerek alt sekme çubuğundaki "Raflar" ikonuna (masaüstünde üst
  çubuktaki "Raflar"a) doğru uçar ve ikon bir kez parlar: "kitaplığa girdi".
- Android'de `navigator.vibrate(12)` (destek varsa).
- Art arda modda tören kısa sürüm (mühür + halka, uçuş yok, toplam 400 ms).

### İmza 8: Kâtip yazıyor (`/katip`)
- Bekleme göstergesi: divit ucundan çıkan mürekkep izi kıvrılarak bir satır çizer (DrawSVG döngü).
- Yanıt akışla gelir, metin kelime kelime belirir (opaklık, kayma yok).
- Önerilen kitap kartları sırayla (80 ms kademe) "raftan çekilir": soldan 16px kayarak ve dönerek gelir.

### İmza 9: Mekân & Raf (`/mekan`)
- ~~Salon seçilince rafları sırayla kandil ışığıyla aydınlanır.~~ Uygulanmadı; K-58 ile tek salon, salon seçimi yok.
- Rafa tıklayınca o raftaki kitap sırtları soldan sağa dizilir (24 ms kademe, en fazla 30).
- Kitap detayından "Rafta göster" ile gelince ilgili raf 2 kez yumuşakça nabız atar.

### İmza 10: Gezinti iskeleti
- Rota geçişleri: `<ViewTransition>` ile içerik çapraz solma + 8px dikey kayma (220 ms).
- Sekme göstergesi (masaüstü altın çizgi, mobil altın ikon zemini) `layoutId` ile sekmeler arasında kayar.
- Alt sayfalar (vaul) yerel hissiyatla, yay ile açılır ve sürüklenerek kapanır.
- Bildirimler alttan 12px kayarak, sağa kaydırılarak kapanır.

## 5. Mikro etkileşimler (her yerde)

- Düğme basma: 0.98 ölçek (`press`, 80 ms). Birincil düğmede hover'da varak parıltısı (CSS).
- Onay kutusu: tik işareti DrawSVG ile çizilir (140 ms).
- Çip ekleme/çıkarma: genişlik yerine ölçek + solma, komşular `layout` ile kayar.
- Akordeon/filtre bölümleri: yükseklik yerine `grid-template-rows: 0fr → 1fr` geçişi (CSS) veya Motion `layout`.
- Arama kutusu odak: genişleme (masaüstü) + altın kenar.
- Sonuç vurguları (`mark`): yeni arama sonucunda alt çizgi soldan sağa çizilir (180 ms), sadece ilk 20 sonuçta.

## 6. Azaltılmış hareket (`prefers-reduced-motion: reduce`)

`lib/motion/useReducedMotion` + CSS medya sorgusu. Kural: **hareket yok, değişim var.**

| Öğe | Azaltılmış hali |
|---|---|
| Ebru shader | Statik WebP görsel |
| SplitText / DrawSVG törenleri | Son hâli doğrudan, 150 ms solma |
| Flip yeniden dizilim | Anında yeni düzen, 120 ms solma |
| 3D eğim, varak parıltısı | Yok, sadece gölge değişimi |
| Kart → detay dönüşümü | 150 ms çapraz solma |
| Mühür | Mühür ikonu solarak belirir, uçuş yok |
| Kâtip mürekkep göstergesi | Statik "Kâtip yazıyor…" metni |
| Odometer | Doğrudan yeni sayı |

Uygulama içi ayar: Ayarlar → "Animasyonları azalt" (sistem ayarından bağımsız açılabilir).

## 7. Performans bütçesi

- Ana pakete GSAP çekirdeği dahil olabilir (~25 KB gz). Eklentiler (Flip, SplitText, DrawSVG, CustomEase)
  ve shader **sadece kullanan rotada** dinamik yüklenir.
- Düşük güçlü cihaz sezgisi (`navigator.hardwareConcurrency <= 4` veya `deviceMemory <= 4`) → shader statik,
  3D eğim kapalı, Flip eşiği 20 karta düşer.
- Sekme görünmezken (`visibilitychange`) döngüsel animasyonlar durur.
- **Motion `LazyMotion` ile** (K-42): bileşenler `m.*`, özellik paketi (`domAnimation`; düzen animasyonu gereken
  `/tarih` için `domMax`) ilk çizimden sonra ayrı parça olarak iner. Ana sayfanın sayacı kitaplıksız küçük bir kare döngüsü.
- **Tören boyamadan önce karar verir** (K-50, H16): kabuk sunucuda çizildiği için başlık töreni hidrasyonu beklerse
  yazı önce görünür, sonra silinip yeniden belirirdi. Bunun yerine `<head>`'deki satır içi betik ilk oturum açılışında
  `<html data-intro="…">` koyar (`lib/motion/intro.ts`); CSS animasyonu `:root[data-intro^='baslik:']` seçicisiyle
  boyamadan başlar, hidrasyon onu yeniden başlatmaz. Azaltılmış hareket (sistem ya da ayar) varsa betik işareti hiç
  koymaz: son hâl doğrudan çizilir. Yeni bir tören eklerken aynı kalıp kullanılır; `useCeremony` `hydrated && play` döner.
- Her imza an Chrome DevTools Performance'ta 4× CPU yavaşlatmada 60 fps'e yakın kalmalı. Faz 10'da ölçülür.

## 8. `/tarih` 3B sahnesi (K-59 … K-79)

Belgeselin arkasındaki maket, “Şehirde gez” ve zaman sayfası aynı motoru kullanır (`components/tarih3d/motor.ts`,
three r187 `three/webgpu`, WebGL2 yedeği). K-37'nin (4) maddesi `/tarih` için K-59'la kalktı; aşağıdaki kurallar onun
yerini tutar. Sayfanın imza anı tektir: XIII. bölümdeki minyatür (K-73); 3B sahnenin geri kalanı çerçevedir, süs değil.

| Hareket | Normal | Azaltılmış hareket |
|---|---|---|
| Kamera, an → an | Yay; süresi uzaklığa göre, İzle'de anın süresine sığar | Kesme (ışınlanma) |
| Uzak atlama (aradaki anlar atlandı) | Kesme | Kesme |
| Yıl akışı (zaman şehri) | Şehir yıldan yıla akar (~1–5 sn); evler gölgelendiricide yükselir ve çöker | O yılın hâli doğrudan |
| Canlılık (gemi, kayık, insan, martı, duman) | Ayrı döngü, Hafif ve Dengeli'de 30 fps tavanı | Döngü kurulmaz; sahne durgun |
| Yangın korları | Titrer | Durgun |
| Silüet ve minyatür | Kamera varınca yükseklik abartısı ve minyatür 1,8 sn'de açılır | Silüet 2B çizimde kalır; minyatür son hâliyle |
| Kanıt katmanı (K) | 300 ms geçiş | Hemen |
| Gök (Maket/Şafak/Öğle/Akşam/Gece) | Işık yumuşakça döner | Hemen |
| Yakın plan (Yüksek, K-79) | Kesme: uzak kütle ile yakın plan aynı karede yer değiştirir (kütle aynı, yalnız ayrıntı gelir) | Aynı |

Kurallar:

- **Yalnız gerektiğinde çiz.** Durağan sahnede kare çizilmez; kamera, yıl ya da canlılık oynarken çizilir. Sekme
  gizliyken, görsel ve video anlarında ve sahne ekran dışındayken hiç çizilmez.
- **Tek döngü.** Motor her karede bir kez döner; sonraki kare yalnız henüz istenmemişse istenir. Faz 15'te bulunan
  hata: döngünün içinden `kick()` çağrılınca kare iki kez isteniyordu, canlılık açıkken kopyalar çoğalıyor ve yıl
  akarken bir karede sahne yüzlerce kez çiziliyordu. Geliştirmede aynı karede ikinci döngü bir kez uyarı verir.
- **Kare koruması:** sürekli çizimde 90 karenin ortancası 45 ms'yi aşarsa çözünürlük 0,25 adım düşer (en az 1×), o
  sayfada kalıcı.
- **Bellek başa döner** (K-62): sahneden sahneye geçerken eski motor bütün kaynaklarıyla bırakılır, WebGL bağlamı
  hemen kapatılır. Faz 15 ölçümü: dört dönem arasında üç tur gidip gelince tampon, doku ve render tamponu sayıları her
  durakta birebir aynı; 3B'siz bölüme dönünce sıfır (`docs/raporlar/tarih-3b-faz-15.md`).
- **Gölgelendiriciler önceden derlenir** (`compileAsync`): sahne hazır olmadan görünmez, ilk karede takılma olmaz.
- **Ağır iş ana iş parçacığında değil:** şehir, bugünkü binalar ve yakın plan kütleleri işçide (Worker) kurulur;
  kamera kayarken uzun görev olmaz. Yakın planın seçimi kare başına ~0,001 ms; 700 m'de açılır, 850 m'de kapanır.
- **Anlatım DOM'da.** Sahne `aria-hidden`; her bilginin ekran okuyucu eşdeğeri var (kanıt listesi, Gez'deki yer listesi).
- **Canlandırma videosu (K-89):** anlatım bitince metin 0,6 sn'de çekilir, video 1 sn'de belirir; bitmesine 1,5 sn kala sıradaki
  sahne altında belirir, video 0,75 sn bekleyip söner (son kare donup durmaz). Haritada önce kamera 2,8 sn'de videonun ilk
  karesine uçar. Video örtünce 3B çizim durur. Hareket azaltmada kendiliğinden açılmaz.
- **Gravür harita (K-88):** kameranın, yükselen yapıların ve levhaların saati perdenin saatidir (`perde-saati.ts`); ses
  beklerse harita da bekler. Söz bitince kamera yavaşça süzülür (dakikada birkaç derece), ani hareket yok. Yavaş cihazda
  önce uzaktaki evler, sonra (en az 0,8'e kadar) çözünürlük azalır. Hareket azaltmada her an son hâliyle, duran kare olarak gelir.
- 3B açılmazsa, GPU bağlamı kaybolursa ya da hareket azaltma/Hafif'te silüet anıysa altta duran 2B harita ve silüet
  görünür; sayfa asla boş kalmaz.
