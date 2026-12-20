# `/tarih` 3B — Plan taslağı (A → B → C, 20 faz)

20 Aralık 2026 · araştırma gecesinin sonucu · **kesinleşti (K-59, K-60): sade plan `PLAN.md`; bu belge fazların teknik
ayrıntısıdır** (kabul ölçütleri, araçlar, riskler). Fark: `PLAN.md` küçük düzeltmeleri “Faz 0” olarak numaralar.

Dayandığı belgeler: `arastirma/01`–`20`. Her fazın sonundaki köşeli parantez, kararın hangi belgeden geldiğini
gösterir (ör. [14 §bütçe]). Süreler **tahmindir**, iş günü cinsinden (bir iş günü ≈ bir uzun Claude Code oturumu);
takvim süresi kullanıcının deneme ve onay hızına bağlıdır.

---

## 0. Özet

- **Ne yapıyoruz:** `/tarih` belgeselinin arkasındaki düz harita, **o dönemin şehrini gösteren tek ve kalıcı bir 3B
  sahneye** dönüşüyor: araziye oturan surlar, simge yapılar, temsilî konut dokusu, limanlar, gemiler, insanlar,
  duman, dönemin gökyüzü. Kaydırma bugünkü gibi anı seçer, kamera zamanla uçar; bölüm değişince **yıl ilerler** ve
  yapılar gerçek tarih sırasıyla yükselir ya da çöker [15 §Kısaca 1–2].
- **Nasıl:** A yolu = three.js r187 (`three/webgpu` + TSL, WebGL2 yedeği), kodla üretilmiş (parametrik) simge
  yapılar ve konut, kanıt katmanı ve kaynak kartları. **Para: 0 $** [18 §A].
- **Sıra:** A (faz 1–15) → karar → B (faz 16–18, ön-render ve yakın plan) → karar → C (faz 19–20, yalnız A-36
  kararı “evet” olursa).
- **İlk faz pilot:** **1453 Konstantinopolis**, tek dönem, ayrı deneme sayfasında. Gerekçe §2.
- **Toplam emek (tahmin):** A ≈ 95–125 iş günü; B ≈ 20–30; C ≈ 12–18. A kendi başına bitmiş, canlıya alınabilir bir
  ürün; B ve C isteğe bağlı üst katlar.

## 1. Başlamadan önce (planın dışında, ayrı küçük iş)

Araştırma bugünkü sayfada 3B'den bağımsız küçük açıklar buldu. Önerimiz (S12): **ayrı, küçük bir PR**, planın
fazlarından önce. Hiçbiri 3B kodu gerektirmiyor.

| # | Açık | Nerede | Düzeltme | Belge |
|---|---|---|---|---|
| Ö1 | iOS Düşük Güç Modu'nda video oynamıyor; hata yutuluyor, ziyaretçi ilk karede kalıyor | `components/tarih/FilmMedia.tsx:142` (`el.play().catch(() => {})`) | reddedilince son kare + görünür “Oynat” düğmesi | 11 §6 |
| Ö2 | Arazi atfı eksik (EU-DEM/Copernicus, SRTM/USGS) | künye | künyeye satır | 17 §8 |
| Ö3 | `public/tarih/geo.json` (Sémhur'dan uyarlama, CC BY-SA) yanında lisans notu yok | künye + dosya yanı | not | 17 §8 |
| Ö4 | Kırpılmış görsellerde “değiştirildi” notu yok; fon müziği izninin açık depoda yeniden dağıtımı belgelenmemiş | künye, `docs/` | not; müzik izni kullanıcıya sorulur | 17 §8 |
| Ö5 | Depoda `LICENSE` dosyası yok | depo kökü | **kullanıcı kararı** (hangi lisans, ya da “tüm hakları saklı” notu) | 17 §8 |
| Ö6 | `public/` varlıkları `max-age=0`; SW `/tarih/*`'ı önbelleğe almıyor | `next.config`, SW | içerik özetli ad + `immutable` (3B varlıkları için de temel) | 14 §5 |

## 2. Neden pilot 1453?

| Aday | Artısı | Eksisi |
|---|---|---|
| **1453 (bölüm XI “Elli üç gün”)** | En güçlü anlatı anı ve sayfanın en yoğun canlılık sahnesi (gemiler, duman, gece) [15 tablo]; simge yapılar az ve iyi bilinen (kara ve deniz surları, Ayasofya, Galata, iki hisar) [03, 08]; şehrin seyrek, bostanlı hâli **dürüst ve ucuz** (az ev) [03 §Kısaca 6]; belgelenmiş gök olayları (22 Mayıs tutulması, 26 Mayıs sisi) [12 §Kısaca 6]; dünyadaki projelerin “tek an” dersine uyuyor [02 §Kısaca 2]; sayfada zaten `gemiler` videosu var, canlı karşılığıyla kıyaslanır | Karadan geçen gemilerin yolu tartışmalı (şematik etiket) |
| 1559 Sinan silueti | Lorichs panoraması güçlü kaynak; silüet büyüleyici | Konut dokusu yoğun ve “temsilî”; simge yapı sayısı fazla (pilot için büyük) [04 §Kısaca 3] |
| ~1900 kanıtlı doku | Goad + Pervititch ile bina bina kurulabilir [04 §Kısaca 1] | Georeferans ve iz çıkarma haftalar sürer; pilot için veri yükü ağır |
| Byzantion / Konstantin 330 | Az yapı | Kanıt zayıf, çoğu şematik; “vay” etkisi düşük |

**Karar:** 1453. Pilotun asıl sorusu “bu görünüm dili ve bu bütçe, orta sınıf telefonda, belgeselin içinde işler
mi?”; 1453 bu soruyu en az veriyle ve en çok anlatı değeriyle sınar.

## 3. Bütün fazlarda geçerli kurallar

**Teslim disiplini (CLAUDE.md §4):** her push'tan önce `npm run typecheck && npm run lint && npm run test && npm run build`;
her faz kendi dalında (`faz-3b-NN-kisa-ad` önerisi; ya da kullanıcının söylediği dal); `main`'e merge ve canlıya
alma **her seferinde kullanıcı onayıyla**; faz sonunda `docs/ROADMAP.md` rapor biçimi.

**Performans sözleşmesi [14 §sözleşme, özet]:**
- Telefon “Dengeli”: p95 kare ≤ 40 ms (30 fps tavan), dpr ≤ 1,5, ≤ 250k üçgen, ≤ 100 çizim çağrısı, GPU belleği
  ≤ 150 MB, ilk indirme ≤ 1,5 MB, dönem başına ≤ 5 MB. Masaüstü “Dengeli”: p95 ≤ 22 ms, ≤ 800k üçgen, ≤ 200 çağrı.
- Tek tuval, tek bağlam; her şey `dispose`; dönemler arası gidip gelince bellek başa döner.
- 3B kod ve varlıklar ilk boyamadan sonra; mobil LCP < 2,5 s (bugün ~0,3 s) bozulmaz.
- Üretim Web Worker'da; ana iş parçacığında 100 ms'den uzun görev yok.
- Yalnız gerektiğinde çiz; görsel anlarında ve sekme gizliyken çizim yok.
- WebGL2 yedeği birinci sınıf; WebGL yoksa bugünkü 2B harita + poster; sayfa asla boş kalmaz.
- **Her faz üç katmanda ölçülür:** otomatik (390/1440, CPU 4×), gerçek GPU'lu masaüstü, **gerçek telefon** (bir
  Galaxy A + bir iPhone). Ölçülmeyen faz “bitti” sayılmaz.

**Doğruluk kuralları [16 §kurallar, özet]:**
- Her 3B nesnenin kaynak kartı ve yıl aralığı var; kartsız nesne birleştirilmez (birim test).
- Ayrıntı kanıtı aşmaz; `temsilî` nesneye pencere, süs, yazı, gerçekçi doku yok.
- Her sahnede künye (“Canlandırma · yıl · kaynaklar”) ve kanıt katmanı.
- Geçmiş idealize edilmez (harabe, bostan, yarım yapı veridir); şehir boş da bırakılmaz (canlılar `temsilî`).
- Faz sonunda 5 rastgele nesnenin kartı kaynağa karşı denetlenir, sonuç rapora.

**Lisans kuralları [17]:** depo herkese açık → depoya yalnız MIT/Apache/CC0/kamu malı ya da bizim ürettiğimiz;
CC BY ve CC BY-SA atıfla, BY-SA uyarlama kendi dosyasında; satın alınmış/kısıtlı varlık depoya ve `public/`'e
**hiç** girmez (yalnız ön-render videoda); OSM izleriyle karışan veri ODbL notu taşır.

**Erişilebilirlik [15 §5–6]:** anlatım DOM'da, sahne süs; hareket azaltmada uçuş yok (kesme/solma), canlılık durur,
bilgi kalır; klavye ve ekran okuyucu yolu eşdeğer; Gez kipinde ok düğmeleri (WCAG 2.5.7).

**Tema [CLAUDE.md §5, 13]:** “yapay zekâ kokmasın, kostüm olmasın”; görünümde en fazla bir imza an; kapaklar ve
metin önde, sahne çerçeve.

---

## 4. Fazlar

Gösterim: **Amaç · Kapsam · Çıktı (kullanıcının göreceği) · Bağımlılık · Araçlar · Süre · Kabul · Risk · Deneme ·
Karar.** ⛳ = karar noktası (devam etmeden kullanıcıya sorulur).

### A yolu — Yaşayan maket

---

#### Faz 1 — Pilot: 1453 Konstantinopolis (tek dönem, ayrı deneme sayfası)

- **Amaç:** Görünüm dilini, motor seçimini ve telefon bütçesini tek dönemde, gerçek cihazda kanıtlamak. Belgesele
  henüz dokunmadan.
- **Kapsam:**
  - **Görünüm dili (13'ün önerisi, S3):** “Dersaadet maketi”: bugünkü haritanın deri tonlu arazisi ve koyu denizi
    üstünde boyasız alçı konut, belgeli simge yapılar gerçek malzeme renginde, tek sıcak alçak güneş. Belirsizlik
    malzemeyle: belgeli = boyalı, temsilî = alçı, varsayım = hayalet + altın kontur. Yedek dil gravür (koyu “kazıma”
    çeşidi) aynı sahnede bir anahtarla denenir. Metin bandında koyu ceviz perde %62–65 (ölçülen 7,2:1) [13 §Kısaca 1–7].
  - Mimari şablon: **Akrotiri–Thera** (MIT, Aralık 2026; aynı GLO-30 yükseltisi, “bulunan / yeniden kurulan /
    kuralla üretilen” kanıt katmanları) kodu okunur, desenleri alınır [19 §Kısaca 1].
  - Deneme sayfası `/panel/tarih-3b` (parola arkasında; `/panel/plan/demo` deseni) ya da kullanıcının seçtiği yer.
  - Arazi: GEM-15 DTM (binasız zemin) + EMODnet; kıyı durumu K3 (Theodosius limanı bostan, Kadırga açık) [05, 15].
  - Theodosius kara surları + deniz surları + Blakherna; Galata surları ve kulesi; Ayasofya (1453 öncesi hâli);
    Haliç zinciri; Anadoluhisarı ve Rumelihisarı — **parametrik kitle** [08 kit].
  - Konut: “bostanlarla ayrılmış küçük mahalleler” (Clavijo 1403) — seyrek, temsilî, tohumlu [03 §Kısaca 6, 07].
  - 20–40 gemi (kendi gemi kiti), stilize su, basit gökyüzü; Osmanlı ordugâhı kara tarafında **temsilî** küme.
  - Kalite seviyeleri (Hafif/Dengeli/Yüksek) ve kare süresi bekçisi (`/panel/plan`'dan uyarlama) [14 §4].
  - Sahne künyesi + ilk kaynak kartları (10–15 nesne); kanıt katmanının **taslağı** (aç/kapa).
  - Ölçüm düzeneği: sayfaya gömülü küçük ölçüm paneli (p95, üçgen, çağrı, bellek) + Playwright betiği.
- **Çıktı:** telefonda ve masaüstünde açılan, döndürülebilen bir 1453 şehri; dört sabit kamera (Haliç, kara surları,
  Galata'dan bakış, Boğaz); ölçüm tablosu.
- **Bağımlılık:** S1 (canlı 3B izni, A-35), S3 (sanat yönü, 13), S6 (telefon hedefi), S11 (hangi cihazlar).
- **Araçlar:** three.js r187 `three/webgpu` + TSL; meshopt; kendi kit; GEM-15; Allmaps gerekmez (pilot ölçeği).
- **Süre:** 8–10 iş günü.
- **Kabul:** telefon “Dengeli” bütçesi içinde (gerçek Galaxy A + iPhone, 10 dk ısınma dahil); 1440'ta p95 ≤ 22 ms;
  ilk indirme ≤ 1,5 MB; 15 nesnenin kartı denetlendi; konsol hatası yok; WebGL kapalı tarayıcıda boş ekran yok.
- **Risk:** sanat yönü tutmaz (→ 13'teki gravür yedeğiyle yan yana deneme); Galaxy A'da gölge pahalı (→ sahne
  durağanken gölgeyi bir kez çizip dondur, `shadowMap.autoUpdate = false`; pişmiş AO). r187'de `PCFSoftShadowMap`
  kaldırıldı (kaynakta doğrulandı), VSM yazılım GPU'sunda ~5× yavaş [13 §Kısaca 8].
- **Deneme:** 390 ve 1440 ekran görüntüleri, telefon ekran kaydı (kullanıcı çeker), ölçüm tablosu.
- ⛳ **KN-1:** Görünüm dili ve performans tamam mı? “Devam / stili değiştir / dur.” Bu karar bütün planı belirler.

#### Faz 2 — Motor çekirdeği (pilotu kalıcı mimariye dönüştürmek)

- **Amaç:** Pilotun deneme kodunu, 17 bölümün paylaşacağı tek bir sahne motoruna çevirmek.
- **Kapsam:** `lib/tarih3d/` (öneri): sahne kaydı; **yıl aralıklı nesne** modeli (`{from, to, kesinlik, kaynak}`);
  kaynak kartı şeması (16 §8 TypeScript taslağı); kamera reçeteleri (bugünkü `VIEWS` → 3B poz, `setViewOffset` ile
  güvenli alan) [15 §1]; istek üzerine çizim; Web Worker'da üretim; `compileAsync`; bağlam kaybı ve 2B yedek;
  varlık taban URL'si (`NEXT_PUBLIC_TARIH3B_URL`), içerik özetli ad + `immutable`; CI'da boyut bütçesi.
- **Çıktı:** kullanıcı açısından pilotla aynı görüntü, ama hızlı açılış ve dönemsiz nesne yok; kaynak kartları
  tıklanınca açılıyor.
- **Bağımlılık:** KN-1.
- **Araçlar:** three.js, Web Worker, Vitest (kart ve yıl testleri), Playwright (390/1440 ölçüm).
- **Süre:** 5–7 iş günü.
- **Kabul:** her nesnenin kartı ve yılı var (birim test); 4 kez sahne kur/kaldır → `renderer.info.memory` başa döner;
  WebGL yokken 2B harita; açılış ≤ 3 s (4G simülasyonu).
- **Risk:** `WebGPURenderer`'ın nesne başı yükü [06 §4] → örnekleme disiplini. r188 (henüz geliştirme dalında)
  `Water2`, `Refractor`, `ProgressiveLightMap`'i kaldırıyor, `LightProbe` ışık vermiyor: bunlara bağlanma; three 0.187.x'te sabit [06 derinlik turu].
- **Deneme:** kart açılışı, WebGL kapalı yedek, bellek grafiği.

#### Faz 3 — Belgeselde ilk bölüm: XI “Elli üç gün”

- **Amaç:** 3B sahneyi belgeselin içine sokmak ve İzle, klavye, hareket azaltma, tam ekran ile uyumunu kanıtlamak.
- **Kapsam:** XI'in 4 harita anı (zincir, gemilerin karadan yolu, son saldırı, İzle akışı) 3B kamera reçetesine;
  `gemiler` videosunun canlı karşılığı (yüksek seviyede canlı, düşükte video kalır); 2B → 3B geçişi (solma);
  `fitCam` → `setViewOffset`; İzle kipinde uçuş süresi kuralı (`dwell`'in %45'i) [15 §9.2]; uzak atlamada ışınlanma;
  hareket azaltmada kesme; ekran okuyucu metni değişmez.
- **Çıktı:** `/tarih#bolum-xi` açılınca 1453 şehri; kaydırdıkça kamera zincire, ordugâha, surlara gidiyor.
- **Bağımlılık:** Faz 2.
- **Araçlar:** GSAP (mevcut), camera-controls (MIT) [15].
- **Süre:** 4–5 iş günü.
- **Kabul:** İzle kipi baştan sona takılmadan; klavye ← → ve Boşluk; `prefers-reduced-motion`'da uçuş yok;
  metin kontrastı yangın ışığında ≥ 4,5:1; diğer 16 bölüm **hiç değişmedi** (gerileme testi); mobil LCP değişmedi.
- **Risk:** telefonda kaydırma ile dokunma çatışması (→ sahne `pointer-events: none`).
- **Deneme:** XI bölümünün 390/1440 ekran kaydı.
- ⛳ **KN-2:** Belgeselin içinde 3B “doğru hissettiriyor mu”? Canlıya alınsın mı (yalnız XI, geri kalan 2B)?

#### Faz 4 — Simge yapı kiti v1 ve “hâl anahtarı”

- **Amaç:** 17 bölümde gereken ~25–35 simge yapının parametrik kütüphanesi.
- **Kapsam:** kubbe/yarım kubbe/eksedra/minare/ağırlık kulesi/avlu/sur + kule tipleri/haç-kubbe kilise (pilottan
  genelleştirme) [08 kit]. Hâl anahtarlı yapılar: Ayasofya (≥ 8 hâl), Galata Kulesi (6; 1875–1965 külahsız!),
  Kız Kulesi (6), Galata Köprüsü (5), Havariyun → Fatih Camii (iki plan) [08 §Kısaca 3, 16 §6]. Ayrıca Hipodrom,
  Konstantin Forumu ve sütunu, Milion, Büyük Saray (**temsilî**), Topkapı, Süleymaniye, Sultanahmet, Yeni Cami,
  Rumeli/Anadolu Hisarı, Dolmabahçe. Ölçüler kamu malı çizimlerden (Salzenberg, Fossati, Gurlitt…) ve yayımlanmış
  ölçülerden; telifli çizim **kopyalanmaz** [08 §Kısaca 4, 17].
- **Çıktı:** deneme sayfasında “yapı vitrini”: her yapı, hâl kaydırıcısıyla.
- **Bağımlılık:** Faz 2.
- **Araçlar:** kendi kit; glTF + meshopt; isteğe bağlı 3–4 CC BY modelden uyarlama (atıflı).
- **Süre:** 10–15 iş günü (08'in tahmini 15–20 günün A kısmı).
- **Kabul:** her yapı ≤ 15k üçgen (uzak LOD ≤ 2k); her hâlin kartı ve yılı; 5 yapı silueti eski gravür/fotoğrafla yan
  yana (oran kontrolü); toplam ≤ 1 MB brotli.
- **Risk:** kimlik (oran) yakalanamaz → her yapı için bir “karşılaştırma levhası” ve kullanıcı onayı.
- **Deneme:** yapı vitrini ekran görüntüleri, gravürle yan yana levhalar.

#### Faz 5 — Veri hattı: georeferans, yer listesi, kıyılar

- **Amaç:** Konut ve yapıların **nereye** konacağını kaynaktan çıkarmak.
- **Kapsam:** Allmaps ile Kauffer 1786, Goad 1904–06 (Stamboul), Pervititch (seçili paftalar), Stolpe 1882 (Harvard
  GeoTIFF) oturtma [04, 07]; Bizans yer listesi (gazetteer) — Pleiades eksiklerini kapatan kendi listemiz [03 §Kısaca 7];
  kıyı durumları K0–K5 GeoJSON [15]; Cplakidas/Sémhur katmanlarının hizalaması (BY-SA, atıf) [03 §Kısaca 2];
  1923– için OSM izleri (ODbL notuyla) ve GEM-15 yükseklikleri [05]. **Hazır olan:** Allmaps'te tarihî yarımadayı kapsayan en az 60 georeferanslı harita var (Necip Bey 1918 1:5.000,
  Guédik-Pacha 1922 1:10.000, Stolpe 1882 1:15.000; çoğu Rumsey koleksiyonundan; görüntü lisansı doğrulanacak);
  Kauffer, Alman Mavileri ve Pervititch yok [07 derinlik turu]. Harvard GeoTIFF'lerinin şartı “yalnız eğitim, ticari değil”: kullanmadan önce
  şart kullanıcıyla tartılır. Alman Mavileri bina izi vermiyor (evler çizilmemiş, adanın çevresinde gri bant); ev
  dokusu için Goad ve Pervititch [04 derinlik turu]. **İlk iş:** Goad'un Harvard'da hazır
  georeferanslı sürümü var mı (19'da yalnız arama özeti); yoksa **mapsnap** (Apache-2.0: sokak adı OCR + OSM kavşağı
  + RANSAC) ile yarı otomatik oturtma; Osmanlıca etiketler için Azra-1-Mini (Apache-2.0) denemesi [19 §Kısaca 2–3]. Hepsi `scripts/tarih3d/` altında,
  yeniden üretilebilir; kaynak taramaları depoya girmez, yalnız bizim çıkardığımız vektör.
- **Çıktı:** deneme sayfasında katman katman harita: “1786 yollar”, “1904 adalar”, “bugün binalar”, kıyılar.
- **Bağımlılık:** Faz 2 (paralel yürüyebilir).
- **Araçlar:** Allmaps (CLI), QGIS (gerekirse), Overpass, GDAL.
- **Süre:** 6–8 iş günü.
- **Kabul:** her katmanın kaynak, lisans ve hizalama hatası (m) kayıtlı; SALT taramaları (CC BY-NC-ND) **kullanılmadı**
  ya da kullanıcı izniyle [17 §Kısaca 4]; toplam ≤ 2 MB.
- **Risk:** eski harita hizalama hatası → hata payı kartta, sahnede “yaklaşık” etiketi.

#### Faz 6 — Konut üreticisi v2: dönem stilleri

- **Amaç:** 5k–50k evlik dokuyu dönemin karakteriyle ve bütçe içinde üretmek.
- **Kapsam:** kurallar yayımlanmış gramerlere dayanır: Türk evi plan grameri (Çağdaş 1996), Sinan camileri tarif
  gramerleri, *Risâle-i Mi'mâriyye* (1614; içerik doğrulanacak) [19 §Kısaca 4]; ölçüler METU JFA 2018'den (çıkma
  80–100 cm, sıra ev parseli 5–6 m × 8–10 m, sıra evde 3 kat, 18. yy kayıtlarında %59 iki katlı) [07 derinlik turu]. Stil aileleri: geç antik/Bizans (avlulu, düz/kırma çatı, **temsilî**), Osmanlı ahşap (cumba, kırma
  çatı, saçak), 19. yy kâgir sıra ev, bugünkü (OSM izi + GEM-15 yüksekliği). Parametre ikili biçimi (≤ 300 KB/dönem;
  50k ev 282 KB ölçüldü) [14 Deney 1b]; `BatchedMesh`; uzak semt HLOD/impostor; yangın sonrası yeniden yapım için
  tohum değişimi; bostan, harabe, yarım yapı [16 kural 8].
- **Çıktı:** 1453 ve 1559 için iki doku; deneme sayfasında stil karşılaştırması.
- **Bağımlılık:** Faz 4, 5; S3 sanat yönü.
- **Araçlar:** kendi üretici (Worker'da), three.js `CityGenerator` desenleri [07 §Kısaca 3].
- **Süre:** 6–8 iş günü.
- **Kabul:** 50k ev telefonda “Dengeli” bütçede (gerçek cihaz); üretim Worker'da ≤ 200 ms; `temsilî` evde pencere/süs yok.

#### Faz 7 — Zamanı kaydır: dönem geçişleri

- **Amaç:** Bölüm değiştikçe yapıların yükselmesi/çökmesi, kıyıların değişmesi, yangın bantları.
- **Kapsam:** yapım yılına göre sıralı örnekler + `count` + gölgelendiricide yükselme [15 §Kısaca 2, deney];
  kıyı katmanı solmaları (K0→K5); yangın bantları (532, 1204, 1660, 1865) — yalnız kendi anında; hayalet kontur
  (Havariyun → Fatih); hareket azaltmada çapraz solma; İzle kipinde süre kuralı.
- **Çıktı:** deneme sayfasında yıl kaydırıcısı: MÖ 600 → bugün, şehir büyüyüp yanıp yeniden kuruluyor.
- **Bağımlılık:** Faz 4, 5, 6.
- **Süre:** 4–5 iş günü.
- **Kabul:** geçiş CPU ≤ 2 ms/kare; anakronizm listesi (16 §6c) testten geçiyor (ör. 1900'de Galata külahı yok).

#### Faz 8 — Kapanış atlası 3B = “Şehirde gez” v1

- **Amaç:** Sayfanın sonundaki atlası 3B'ye çevirmek; ziyaretçi dönem seçip şehirde serbestçe gezsin.
- **Kapsam:** 4 dönem, 30 yer (mevcut `atlas.ts`); tam ekran katman; camera-controls ile sınırlı kamera; iki
  parmak/düğmeyle gezinme (belgeselde tek parmak sayfayı kaydırır); yer kartları (dokun → aç), arama, küçük harita;
  **HTML ikiz** (her yer DOM'da da var) ve ok düğmeleri (WCAG 2.5.7) [15 §Kısaca 4–5].
- **Çıktı:** kapanışta “Şehirde gez” düğmesi → dönem seç → uç.
- **Bağımlılık:** Faz 2, 4, 6 (en az iki dönem).
- **Süre:** 6–8 iş günü.
- **Kabul:** klavyeyle tam gezinme; ekran okuyucu yer listesini okuyor; telefonda iki parmak ipucu; 390/1440.
- ⛳ **KN-3:** Gez kipi ve XI canlıya alınsın mı? (İlk görünür büyük adım.)

#### Faz 9 — Canlılık: insanlar, gemiler, kuşlar, duman

- **Amaç:** Kullanıcının istediği “canlı şeyler”, kademeli bütçeyle.
- **Kapsam:** `three-vat` kalabalık (MIT) + CC0 hareket (Quaternius/Kenney) + **kodla dönem kıyafeti** (tunik, kaftan,
  sarık; `PersonGenerator` deseni) [12 §Kısaca 2–3]; üç kademeli LOD (nokta/kart → basit figür → az sayıda ayrıntılı);
  gemi kiti genişletme (kayık, dromon, kadırga, kalyon, yandan çarklı vapur; kürekler köşe gölgelendiricide); boids
  kuş/martı; duman ve ateş (kart + gürültü); pencere ışıkları (gece); isteğe bağlı ortam sesi (**varsayılan kapalı**,
  S9; CC0/CC BY, semantron/çan dönem kuralı) [12 §Kısaca 7].
- **Çıktı:** XI'de gemiler ve ordugâh canlı; Gez kipinde sokağa yaklaşınca insanlar.
- **Bağımlılık:** Faz 2; S9.
- **Süre:** 6–8 iş günü.
- **Kabul:** “Hafif” seviyede canlılık ≤ 2 ms işlemci, ≤ 8 çağrı, ≤ 60k üçgen [12 §Kısaca 8]; hareket azaltmada her şey
  durur; canlıların kartı `temsilî`; ses açılınca bile `prefers-reduced-motion` saygılı.

#### Faz 10 — Gök ve ışık: kanıtlı gökyüzü

- **Amaç:** Her anın ışığını ve gökyüzünü tarihe bağlamak.
- **Kapsam:** `astronomy-engine` (MIT) ile güneş/ay konumu ve tutulmalar (22 Mayıs 1453 kısmi tutulma, ay tutulmuş
  doğdu — doğrulandı) [12 §Kısaca 6]; `three-atmosphere` / `SkyMesh` + `SunLight`; anların `tint` alanı → ışık ön
  ayarı; belgelenmiş hava (26 Mayıs 1453 sisi, 1660 yangınının yaz günü); gece/gündüz; görsel etiketi (“hesap”).
- **Çıktı:** XI'de 22 Mayıs akşamı tutulmuş ayın doğuşu; 29 Mayıs şafağı.
- **Bağımlılık:** Faz 2.
- **Süre:** 3–4 iş günü.
- **Kabul:** her gök olayının hesap kaydı kartta; telefonda ek maliyet ≤ 1 ms.

#### Faz 11 — Antik ve Bizans sahneleri (bölüm I–X)

- **Amaç:** İlk on bölümü 3B'ye taşımak; 15'in “~8 kurulu sahne” gözlemiyle: I; II–IV; V–VI; VII–VIII; IX–X.
- **Kapsam:** her sahne bir yıl + yıl aralığında geçiş; Byzantion akropolü (şematik), Severus ve Konstantin surları,
  Mese ve forumlar, Hipodrom, Büyük Saray (**temsilî**, kazının ¼'ünden azı biliniyor) [16 §6], limanlar (Daim &
  Kislinger, CC BY-SA) [03 §Kısaca 4], Theodosius surları, 537 kubbesi, 1204 İtalyan mahalleleri (tartışmalı),
  Galata ve hisarlar. Konut yoğunluğu Notitia (~425–450) ve Clavijo'ya göre [03].
- **Bağımlılık:** Faz 4–7.
- **Süre:** 10–14 iş günü.
- **Kabul:** her bölüm 390/1440; bölüm başına ≤ 5 MB; kart denetimi (bölüm başına 5 nesne); 2B yedek bölüm bölüm çalışıyor.
- ⛳ **KN-4:** Bizans bölümleri canlıya alınsın mı?

#### Faz 12 — Osmanlı sahneleri (bölüm XII–XIV)

- **Amaç:** 1453 sonrası yeniden kuruluş, Sinan silueti, lale ve yangın.
- **Kapsam:** Eski Saray, Bedesten, Yedikule, Topkapı, Eyüp, Fatih Camii (ilk plan → 1766 sonrası plan); **Salacak
  kamerası** ile 3B silüet (bugünkü `siluet.ts` ölçüleri; yapılar sırayla yükselir) [15 §9.1]; Sinan camileri;
  Sultanahmet (1609–17), Yeni Cami (1597–1665); **1660 yangını** ve ahşap dokunun yeniden yapımı; Kadırga limanının
  dolması. **Minyatür imza anı** (yalnız bu bölümde, tek kez): kamera tepeye, tek kesme dönüşümüyle plan-eğik
  görünüm (Matrakçı 1537'ye yakın; deneyde en ucuz stil) [13 §Kısaca 3]. Kaynak: Lorichs 1559, Matrakçı 1537 (topolojik), Kauffer 1786 [04].
- **Bağımlılık:** Faz 4–7, 9.
- **Süre:** 8–10 iş günü.
- **Kabul:** 2B silüet hareket azaltmada ve “Hafif”te yedek olarak kalır; silüet 3B'de ölçülü çizimle örtüşür (fark ≤ %5).

#### Faz 13 — Modern sahneler (bölüm XV–XVII)

- **Amaç:** 19. yy'dan bugüne: kanıtlı doku ve kıyının dolması.
- **Kapsam:** Goad + Pervititch ile **bina bina 1900 dokusu**: malzeme paftanın renginden (renk eşiği bir
  Pervititch paftasında 0,66 s'de ahşap/kâgiri ayırdı; ArchiveLens yöntemi) [19 §Kısaca 2]; eski fotoğraflar fSpy ile
  kamera açısı bulunup sahneye bindirilir (“1890 fotoğrafı ile maket aynı karede”, imza an adayı) [19 en umut verici 5]; (kat sayısı, malzeme; Pervititch 2016'dan beri kamu
  malı; SALT taraması değil, Commons/BnF kopyası) [04, 17]; Galata Köprüsü hâlleri, vapurlar, Dolmabahçe, Tünel;
  1865 sonrası ızgara sokaklar; 1918–23 işgal (şematik); bugün: OSM + GEM-15, üç köprü, Marmaray, Yenikapı dolgusu
  (K5) [05 §Kısaca 7].
- **Bağımlılık:** Faz 5, 6, 7.
- **Süre:** 8–10 iş günü.
- **Kabul:** bugünkü doku Fatih ilçesi ≤ 1 MB; ODbL atfı künyede; 1900 dokusunda ada başına kaynak paftası kartta.

#### Faz 14 — Kanıt katmanı ve dürüstlük

- **Amaç:** Sayfayı dünyadaki çoğu projeden ayıracak dürüstlük katmanını tamamlamak [02 §Kısaca 5, 16].
- **Kapsam:** beş düzeyli kanıt katmanı (renk + desen + ayrıntı; renk körlüğünde ayrışıyor) aç/kapa; beş yeni görsel
  etiketi (canlandırma, temsilî, varsayım, bugünden, yapay zekâ); her nesnede kaynak kartı (USVs/USVn ayrımı,
  Extended Matrix'ten esinli); tartışmalı yapılarda alternatif ya da “bilinmiyor”; sahne künyesi her ekran
  görüntüsünde; “Bu sahne nasıl yapıldı” sayfası (paradata); **küçük kullanıcı testi** (5–8 kişi, kanıt
  katmanını doğru okuyor mu) [16 §Kısaca 3].
- **Bağımlılık:** Faz 11–13.
- **Süre:** 5–6 iş günü.
- **Kabul:** katman her bölümde çalışıyor; ekran okuyucu eşdeğeri; test sonuçları rapora.

#### Faz 15 — Sertleştirme, gerçek cihaz turu, A'nın tamamı canlıda

- **Amaç:** A yolunu bitirmek.
- **Kapsam:** bütün sayfada performans sözleşmesi denetimi (4 dönem gidip gelme, 10 dk ısınma, iOS bellek tepesi);
  bağlam kaybı; WebGL'siz tarayıcı; SW ve önbellek (içerik özetli 3B varlıklar); `docs/MOTION.md` ve `docs/DESIGN.md`
  güncellemesi (K-37 ve A-35 kararına göre); `/impeccable audit` + `critique`; barındırma trafiği (Vercel 100 GB/ay
  sınırına yaklaşırsa R2 sorusu) [14 §Kısaca 7].
- **Süre:** 4–6 iş günü.
- **Kabul:** QUALITY.md puan kartı; bütün bölümler 390/1440; mobil LCP < 2,5 s; erişilebilirlik denetimi temiz.
- ⛳ **KN-5:** A bitti. B'ye geçilsin mi? (bütçe S7, satın alma S8)

### B yolu — Gerçekçi canlandırma (A'nın üstüne)

#### Faz 16 — Blender ön-render hattı

- **Amaç:** Aynı şehir verisinden, aynı kamera yollarıyla sinematik videolar.
- **Kapsam:** `bpy` betiği (Blender 5.3, konteynerde çalıştığı doğrulandı) [11 §Kısaca 2]: şehir JSON/glTF → Blender
  sahnesi; ışık/atmosfer/gölge; taslak burada (EEVEE ~16,5 sn/kare yazılım), son çizim kiralık 4090'da (Vast ~0,46 $/sa)
  — **ödeme kullanıcı onayıyla**; AV1 + H.264 ikilisi [11 §Kısaca 5]; son kare = canlı kameranın ilk pozu.
- **Çıktı:** 1453 için 10 sn'lik bir B klibi, A'nın canlı sahnesine dikişsiz bağlanan.
- **Bağımlılık:** KN-5; S7 (≤ 50 $).
- **Süre:** 5–7 iş günü.
- **Kabul:** klip ≤ 3 MB (AV1, 1080p, 10 sn); canlıya geçişte sıçrama yok; maliyet raporu.

#### Faz 17 — Kaydırmaya bağlı video ve oynatıcı

- **Amaç:** Videoları telefonda akıcı ve güvenilir oynatmak.
- **Kapsam:** WebCodecs (Mediabunny) ile kaydırmaya bağlı oynatma (240/240 kare, ~5 ms ölçüldü) [11 §Kısaca 6];
  `play()` reddinde son kare + düğme (Ö1'in genellenmesi); iPhone'da gerçek cihaz denemesi; varlıklar R2'den
  (çıkış ücretsiz) ya da Vercel'den [14].
- **Süre:** 4–6 iş günü.
- **Kabul:** iPhone Düşük Güç Modu'nda bile içerik görünür; kaydırmada takılma yok (gerçek telefon).

#### Faz 18 — Yakın plan simge yapılar ve “Yüksek” seviye

- **Amaç:** Ayasofya, Süleymaniye, Topkapı gibi 3–5 yapı için yakın plan kalitesi.
- **Kapsam:** seçenekler (S8): (a) kendi yüksek ayrıntı modellerimiz (canlıda, KTX2 dokularla, “Yüksek” seviyede);
  (b) sanatçıya yaptırma (lisans temiz, teklif gerekir); (c) satın alma — **yalnız ön-render videoda** [08 §Kısaca 5,
  17 §Kısaca 3]. 3D Tiles yalnız dönem 50–100 MB'ı aşarsa [14 §Kısaca 6]. Dokular dönem malzeme kütüphanesiyle (13).
- **Süre:** 10–15 iş günü (seçeneğe göre; sanatçı süresi ayrı).
- **Kabul:** satın alınmış dosya depoda ve `public/`'te **yok** (CI kontrolü); “Yüksek” seviye masaüstü bütçesinde.
- ⛳ **KN-6:** C'ye geçilsin mi? (A-36 / S2 kararı)

### C yolu — Yapay zekâ sahneleri (yalnız A-36 “evet” ise)

#### Faz 19 — “Gravürün içine bir adım” deneyi

- **Amaç:** C'nin dürüst biçimini tek sahnede sınamak; Marble kapanışından bağımsız.
- **Kapsam:** iki aday sınanır: (1) **maket → üslup modeli → resim karoları** (Isometric Istanbul / tiny.london
  hattı: geometri bizden, yapay zekâ yalnız fırça; telefona yalnız resim gider; Qwen-Image lisansı yalnız araştırma,
  temiz model seçilmeli) [19 §Kısaca 5]; (2) tek gravür (ör. kamu malı bir 19. yy görünümü) → derinlik/splat; kamera gravürcünün bakış noktası
  çevresinde birkaç adımla sınırlı; kaynak gravür yan yana; uydurulan bölgeler görsel olarak ayrık; “yapay zekâ”
  etiketi ve kayıt dosyası (araç, sürüm, istem, tarih) [10 §Kısaca 5, 16 kural 10]. Araç adayları: Atlas (5 $/splat),
  Matrix-3D (MIT), açık v2v (Wan 2.2/VACE, derinlik pasıyla bağlı) [10, 11]. Hunyuan/HY-World **hayır** (AB gösterim
  yasağı) [17].
- **Süre:** 5–8 iş günü.
- **Kabul:** sahne ≤ 8 MB (SPZ/SOG), yalnız istenince yüklenir; three.js yerli `GaussianSplat` (+49 KB);
  kullanıcı denetimi ve onayı.

#### Faz 20 — Sokak seviyesi “yorum” kipi

- **Amaç:** Gez kipinde birkaç yerde “sokaktan bak (yorum)”.
- **Kapsam:** Guisborough Priory şablonu: **bugün kalanı tara** (müze dışında, kendi telefon çekimimiz; müze içi
  Bakanlık izni gerekir [17 §Kısaca 5]) → splat; **kaybolanı modelle** (A kitinden) → üstüne; her bilgi noktası
  “belgeli / çıkarım / spekülasyon” etiketli [10 §Kısaca 7]. Belgesel akışına girmez; ayrı kip, kalıcı bant.
- **Süre:** 7–10 iş günü.
- **Kabul:** 3–5 yer; her biri ≤ 8 MB; telefonda 300–500 bin splat bütçesi [10 §Kısaca 2]; etiket hiç kapanmıyor.

---

## 5. Bağımlılık ve takvim özeti

```
Ön iş (Ö1–Ö6, ayrı PR)
   │
Faz 1 pilot ──⛳KN-1──► Faz 2 motor ─┬─► Faz 3 XI belgeselde ──⛳KN-2
                                      ├─► Faz 4 yapı kiti ─┐
                                      ├─► Faz 5 veri hattı ┼─► Faz 6 konut ─► Faz 7 zaman ─► Faz 8 Gez v1 ──⛳KN-3
                                      ├─► Faz 9 canlılık   │
                                      └─► Faz 10 gök       │
                                                           └─► Faz 11 Bizans ──⛳KN-4 ─► Faz 12 Osmanlı ─► Faz 13 modern
                                                                                                             │
                                                     Faz 14 kanıt katmanı ◄──────────────────────────────────┘
                                                                │
                                                     Faz 15 sertleştirme ──⛳KN-5
                                                                │
                                         Faz 16 Blender ─► Faz 17 oynatıcı ─► Faz 18 yakın plan ──⛳KN-6
                                                                                                    │
                                                                        Faz 19 gravür deneyi ─► Faz 20 yorum kipi
```

| Yol | Fazlar | Emek (tahmin, iş günü) | Para |
|---|---|---|---|
| Ön iş | Ö1–Ö6 | 1 | 0 $ |
| A | 1–15 | ~95–125 | 0 $ |
| B | 16–18 | ~20–30 | GPU ~10–50 $; model/sanatçı **teklif** |
| C | 19–20 | ~12–18 | ~10–100 $ (11'in tahmini) |

Fazlar 4, 5, 9, 10 motor bittikten sonra kısmen paralel yürüyebilir; ama her biri ayrı dal ve ayrı rapor.

## 6. Ölçülmesi gereken ilk şeyler (pilotun ilk günü)

Bu gece hiçbir şey gerçek telefonda ölçülmedi (yazılım GPU, göreli). Pilotun ilk günü:
1. Kullanıcının telefonu ve bir Galaxy A sınıfı cihazda pilot sahne: p95, ısınma, pil, Safari bellek tepesi (S11).
2. WebGL2 ve WebGPU yolunun aynı sahnede farkı (06'nın `WebGPURenderer` yük uyarısı).
3. Gölgenin telefonda bedeli (yazılım GPU'da ~2 kat).
4. dpr 1 / 1,5 / 2 arasında görüntü farkı ve süre.

## 7. Bu planın değiştirmediği ve değiştirdiği kararlar

- **Değiştirir (onay gerekir):** K-37 (4) “Three.js sayfada çalışmaz” → A-35; `docs/MOTION.md` §2'deki “Three.js
  gereksiz ağırlık” maddesi `/tarih` için güncellenir.
- **C için ayrıca:** K-37 (1) “YZ görüntüsü yok” → A-36.
- **Değiştirmez:** belgeselin metni ve tarihçi anlatımı (K-39), 17 bölüm ve 82 an, İzle kipi, müzik, kapanış atlası
  verisi; açılış (K-35) ve LCP hedefi.
