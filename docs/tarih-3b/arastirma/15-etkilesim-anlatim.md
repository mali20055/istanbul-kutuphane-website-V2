# 15 — Etkileşim ve anlatım: kaydırmalı belgesel + 3B şehir

2026-12-20 · yaklaşık 75 dk araştırma + 1 ölçümlü deney · 44 kaynak (numaralı liste en altta)

> **Yöntem notu.** Bu oturumda WebFetch aracı çoğu siteye ulaşamadı (gsap.com, threejs.org, w3.org, pudding.cool,
> developer.chrome.com, tympanus.net, source.opennews.org "ENOTFOUND"). Doğrudan okunanlar: GitHub depoları
> (three-story-controls, camera-controls, theatre.js, scrollama, mapbox/storytelling, react-three-a11y), npm kayıt
> bilgileri (sürüm, tarih, lisans; `registry.npmjs.org`) ve three.js r187 kaynak kodu (`raw.githubusercontent.com`).
> Gerisi arama motoru özetlerinden; özetin dayandığı sayfa kaynak listesinde. Özetten gelen ve çapraz
> doğrulanamayan ayrıntılar "doğrulanmadı" diye işaretlendi. Sayfanın kendi kodu (`Film.tsx`, `Chrome.tsx`,
> `film.ts`, `atlas.ts`, `rects.ts`, `timeline.ts`) birinci elden okundu; 76 bölüm anının dökümü
> `scratchpad/arastirma/a15/beats.txt`.

---

## Kısaca

1. **Bugünkü sayfa zaten doğru modelde: "kaydırmayla tetiklenen, zamanla oynayan" anlar.** Kaydırma hangi anın etkin
   olduğunu seçer (ekranın %55'indeki çizgi), kamera o ana **zamanla** gider (GSAP tween). Bu, Mapbox'un hikâye
   şablonunun, Google'ın 3D Storytelling çözümünün ve NYT R&D'nin "StoryPoint" denetiminin de modeli [12][13][7].
   3B'ye geçerken **bu model korunmalı**; kamerayı kaydırma çubuğuna doğrudan bağlamak (scrub) İzle kipini, klavyeyi,
   ekran okuyucuyu ve hareket azaltmayı birlikte zorlaştırır.
2. **Dönemler arası dönüşümün en iyi aracı "kamerayı değil zamanı kaydırmak".** Her yapıya bir yapım ve yıkım yılı
   ver (4D şehir modellerinin ortak fikri [20][21][22]); bir `yıl` değeri değişince yapılar gerçek sırasıyla yükselir
   ya da çöker. Kamera sabit kalır, mide bulandırmaz, ve **animasyonun kendisi bilgi taşır** (Fatih Camii, Havariyun'un
   çöktüğü yerde yükselir). Deneyimiz: yapım yılına göre sıralanmış 50.000 evde bir dönem geçişi CPU'da ~0 ms;
   gölgelendirici yükseltiyor, `count` henüz yapılmamışları hiç çizmiyor (§Denemeler).
3. **Dünyadaki iyi örnekler kaydırmayı "bölüm seçici", kamerayı "zamanlı uçuş" olarak kullanıyor**; kamerayı
   kaydırmaya bağlayanlar (Apple ürün sayfaları, Codrops tipi galeriler) kısa ve tek nesneli sahnelerde [24][29].
   Uzun belgesellerde (NYT Notre-Dame, Getty Persepolis) kaydırma adım adım ilerletiyor, arada önceden çizilmiş video
   ile canlı WebGL harmanlanıyor [1][2][9].
4. **"Şehirde gez" kipi belgeselin içinde değil, yanında olmalı**: tam ekran bir katman, iki parmakla ya da düğmelerle
   kaydırma (Google Maps/MapLibre'nin "işbirlikçi jest" çözümü [35][36]), sınırlı kamera (camera-controls [16]),
   dokununca açılan yer kartları (kapanış atlasının 30 yeri hazır), arama ve küçük harita. Belgeselde tek parmak
   **sayfayı** kaydırmaya devam eder.
5. **Erişilebilirliğin anahtarı "anlatım DOM'da, sahne süs"**: metin perdeleri zaten HTML; 3B sahne bilgi taşımayan
   bir eşlikçi olursa ekran okuyucu ve klavye için hiçbir şey kaybolmaz. Gez kipinde her yerin bir **HTML ikizi**
   olmalı (Babylon.js'in "HTML twin" yaklaşımı [38]; three.js'te elle). WCAG 2.2'nin yeni maddesi **2.5.7 Sürükleme**
   haritayı tam olarak örnek veriyor: sürükleyerek gezilen haritada ok düğmeleri şart [33].
6. **Hareket azaltmada kamera uçmaz, keser ya da solar**; dönem geçişi iki durum arasında çapraz solmaya döner,
   sürekli canlılık (gemi, duman, yavaş kamera kayması) durur ama **bilgi aynen kalır** (NRK ilkesi [26]; web.dev:
   büyük nesnelerin ölçeklenmesi ve kayması tetikleyici [30]).
7. **82 anın ~40'ı 3B sahneye doğal geçer** (35 harita anı + kapanış atlası + 5 silüet anı Salacak kamerasıyla);
   27 dönem görseli, 2 ölçülü çizim, grafikler ve adlar **DOM'da kalmalı**, 3B sahne o sırada kararıp durmalı
   (pil ve okunaklılık). Görselleri sahnede "pano" yapmak hem okunaklılığı hem "kostüm olmasın" kuralını zorlar.
8. **Yerleşim önerisi Y4 (karma), ama sırası değişsin:** önce motor + kapanış atlasının 3B hâli (= Gez kipinin ilk
   sürümü, Y2+Y3), sonra pilot bölüm XI "Elli üç gün" (4 harita anı + gemiler), sonra bölüm bölüm Y1. Etkileşim
   açısından gerekçe §9.3'te.

---

## Bulgular

### 1. Bugünkü seyir modeli (koddan, birinci elden)

| Parça | Bugün nasıl | 3B için anlamı |
|---|---|---|
| Etkin an | Tek `IntersectionObserver`, `rootMargin: '-55% 0px -45% 0px'`: ekranın %55'indeki çizgiyi kesen perde etkin (`Film.tsx`) | 3B sahne yalnız `active` değişince **yeni bir kamera hedefi** alır; kaydırma piksel piksel sahneye bağlı değil. Ana iş parçacığı serbest kalır |
| Kamera | `fitCam` görünümü (`VIEWS`: merkez + genişlik/yükseklik metre) güvenli alana (`rects.ts`) sığdırır; uzak görünümler arasında `zoomPath` "uzaklaş-yaklaş" yayı | 3B'de aynı veri bir **kamera pozuna** çevrilir (hedef nokta, uzaklık, eğim, yön). Uzaklaş-yaklaş yayının bilinen en iyi biçimi van Wijk–Nuij yolu (Mapbox `flyTo`'nun dayandığı yöntem) [17] |
| Güvenli alan | Masaüstünde metin solda (~%34, en çok 540 px), sahne sağda; telefonda sahne üstte (%56), metin altta; perde arkasında karartma (`.film-scrim`) | 3B kamera merkezini güvenli alana kaydırmak gerekir: `camera.setViewOffset` (izdüşüm merkezini kaydırır, kamera yerinden oynamaz) ya da camera-controls'un `setFocalOffset`'i [16] |
| İzle kipi | Her anda `dwell` kadar bekler (en az 5,2 sn; çizimli harita anında en az 7 sn), sonra `goTo(i+1, 'smooth')` ile kaydırır; hız 0,75–1,5× | Kamera uçuşu `dwell`'in içinde bitmeli; uçuş süresi hızla ölçeklenmeli; duraklatınca uçuş ve sürekli canlılık da durmalı |
| Uzak atlama | 2'den uzak atlamada `startViewTransition` + anlık kaydırma | 3B'de uzak atlama = **ışınlanma + solma** (kamera ara yolu uçmaz) |
| Klavye | Boşluk oynat/duraklat, ← → ↑ ↓ önceki/sonraki, F tam ekran, M müzik, Home/End | Gez kipinde ok tuşları **kamerayı** taşımak isteyecek (OrbitControls varsayılanı ok tuşları [19]); kipler ayrılmalı (§7) |
| Dokunma | GSAP `Observer` yana kaydırmada bir sahne ileri/geri; dikey kaydırma doğal | Belgeselde tek parmak dikey kaydırma **sayfaya** ait kalmalı; 3B sahne dokunmayı yutmamalı (`pointer-events: none`) |
| Hareket azaltma | `reduced` → anlık geçiş, Ken Burns yok, video yerine son kare (`still`) | Aynı sözleşme 3B'ye: uçuş yok, kayma yok, dönüşüm = çapraz solma |
| Kapanış atlası | `.film-atlas` sona gelinene dek `inert` (Tab sırasında değil); 4 dönem, 30 yer, dokununca kamera iner | Gez kipinin çekirdeği zaten bu: yerler, metinler, "belgeselde izle" bağlantıları (`onJump`) |

`docs/MOTION.md` §2 "Kullanılmayacaklar" listesinde **Three.js** ("gereksiz ağırlık") ve **Lenis/yumuşak kaydırma**
var. Birincisi `/tarih` için zaten aşıldı (ön-render hattı, `/panel/plan`); 3B harita kararıyla bu madde
`/tarih` için açıkça güncellenmeli (`DECISIONS.md` açık sorusu). İkincisi korunmalı: 3B için yumuşak kaydırma
kütüphanesi gerekmez, çünkü kamera kaydırmaya değil ana bağlı.

### 2. Dünyadan örnekler: kamera neye bağlı, metin nerede, telefonda ne yapıyor

| Örnek (yıl) | Kamera bağlantısı | Metin ↔ sahne | Telefonda | Bizim için ders | Kaynak |
|---|---|---|---|---|---|
| **NYT, Notre-Dame** (Nisan ve Temmuz 2019) | Yangından 24 saat sonra döndürülebilir 3B model; Temmuz'daki "neredeyse tamamen kaybedilen" haberi tarayıcıda gerçek zamanlı WebGL, kaydırmayla adım adım ilerliyor (adım/scrub ayrıntısı **doğrulanmadı**) | Metin blokları sahnenin üstünden geçer, her blok bir kamera durumu | Var (ayrıntı doğrulanmadı) | Malofiej altın ve SND "Best in Show". Gerçek zamanlı 3B'nin haberde kabul gördüğü an; anlatı adımlarla, sahne arka planda | [1][2] |
| **NYT R&D, three-story-controls** (2022) ve SIGGRAPH 2024 "Spatial storytelling in the newsroom" | Kütüphane beş kip sunuyor: serbest, **kaydırmaya bağlı yol** (AnimationClip'i kaydırmayla sarar), **hikâye noktaları** (noktalar arası zamanlı geçiş), yol noktaları, hafif sallanma (3DOF) | Kamera yolu bir yardımcı araçla elle kaydedilip JSON'a dökülüyor | Dokunma ve kaydırma uyarlayıcıları var | En yakın hazır örnek; **iki kipi birlikte** sunması bizim "anlar + zaman kaydırması" önerimizin aynısı. Kütüphane 2022'den beri yayımlanmadı (1.0.6) | [3][4][5] |
| **Washington Post**, "A Cicada's Life", sürücüsüz araç açıklaması | three.js; Cicada'da React + React Three Fiber | Kaydırmalı, modeller sahnede canlandırılıyor | Doğrulanmadı | Büyük gazeteler bile düz three.js ya da R3F kullanıyor; bizim yığın (düz three.js + React sarmalayıcı) aynı aile | [6][7] |
| **Getty, Persepolis Reimagined** (2022, Media.Monks) | Kaydırma şehri açar ve kamerayı Milletler Kapısı'na doğru götürür; altı yer ayrı ayrı gezilir; geçişlerde önceden çizilmiş video ile canlı WebGL harmanlanıyor | Tarih notları yer yer; küratörlerle haftalık toplantı | Awwwards jürisi: masaüstü ve mobilde başarılı | **Tarihî şehir için en yakın biçim**: belgesel akışı + yer yer serbest bakış; video ile canlı sahnenin birlikte yaşaması (bizim ön-render videolarımız gibi) | [8][9][10] |
| **Chartogne-Taillet** (Immersive Garden proje sayfasında; bir özette ajans "Mooders" — yapımcı **doğrulanmadı**; Awwwards/FWA/CSSDA günün sitesi) | Elle çizilmiş harita, suluboya efektleri; her parselin tarihi üstüne gelince açılıyor | Harita = içerik dizini | Doğrulanmadı | "Harita + yer kartı" kipinin tema ile birleştiği iyi örnek; dokunmatikte üstüne gelme olmadığı için dokunma karşılığı gerekir | [11] |
| **Mapbox storytelling şablonu** (BSD-3) | Bölüm başına `center/zoom/pitch(0–60)/bearing`; geçiş `flyTo`/`easeTo`/`jumpTo`; bölüme girişte katman opaklığı; scrollama ile tetikleniyor | Metin kartı sol/sağ/orta; 750 px altında hep orta | Evet | **Bizim `film.ts` anlarının birebir karşılığı**: her an bir kamera + katman reçetesi. Katmanlar gizlenmez, opaklık 0'da bekler (ilk çizim doğru olsun diye) | [12] |
| **Google 3D Storytelling** (Photorealistic 3D Tiles + CesiumJS) | JSON'da bölümler; her sahne için konum, eğim, yuvarlanma; otomatik yörünge | Gazeteciler için tasarlanmış | Evet | Aynı reçete fikri; telif atfı zorunlu. Bugünkü İstanbul için bilgi, tarihî sahne için değil | [13][14] |
| **Apple ürün sayfaları** | Kaydırmaya bağlı görüntü dizisi `<canvas>`'ta (her kaydırma konumu bir kare) | Kısa, tek nesne | Evet | Kaydırmaya bağlı oynatma kısa geçişler için güzel; 11 numaralı belge bunu video için ölçtü (WebCodecs sıralı çözme) | [24] |
| **NRK** (Norveç kamu yayıncısı) | CSS kaydırmaya bağlı animasyonlar | Haber metni önde | Evet | Hareket azaltmada animasyon hiç başlamıyor, **içeriğin tamamı yine erişilebilir**; bu bizim sözleşmemizle aynı | [26] |
| **The Pudding** (rehber) | scrollama (IntersectionObserver) | Yapışkan (sticky) tam ekran görsel, üstünden geçen metin | Telefonda az adım, kısa tut; yana kaydırma/dokunma navigasyonunu önermiyor (tarayıcı davranışını ezdiği için) | Bizim telefondaki yana kaydırma kısayolu ek bir yol olarak kalabilir ama ana yol dikey kaydırma olmalı (bugünkü gibi) | [27][28] |
| **OpenNews, "3D Tour de France"** ve **"Rewind: Red Planet"** | Her sahnenin kamera ve nesne değerleri JSON'da; ikinci yazı kaydırmaya bağlı 3B'nin başarım ve kullanılabilirlik sorunlarını anlatıyor | — | — | Kamera reçetesini veri olarak tutmak; kaydırmaya bağlı 3B'nin bedeli | [29] |
| **Museum of London, Great Fire 350** | Gün gün ilerleyen anlatı; yangın 17. yy haritasında, bugünkü haritaya geçiş düğmesi | Hikâye simgeleri haritada | Web | 1204, 1660, 1865 yangınları için doğrudan şablon: **gün gün yayılma + "bugün burası" düğmesi** | [31] |
| **Dresden 4D tarayıcı** (HistStadt4D) | Zaman kaydırıcısı: seçilen yılda olmayan yapı 3B modelden kaybolur | Yapıya tıklayınca tarihî fotoğraflar | Web | Dönem kaydırıcısının en sade çalışan örneği | [21][22] |
| **Venice TimeMachine Atlas** | Zaman kaydırıcısı şehrin 1000 yıllık gelişimini oynatır; seçili yapılar 3B'de, adı ve süresiyle | — | Web | Yapıya "ne zamandan ne zamana" bilgisi = bizim `from/to` alanımız | [23] |
| **Mapbox "Boston Coastlines"**, **Hong Kong kıyı haritası**, **Google Earth Timelapse** | Kıyı katmanlarını göster/gizle; dolgu projeleri tarihleriyle; uydu görüntüsü zaman atlaması | — | Web | Kıyı dolgusunu **katman katman** göstermek okunaklı; biçim dönüşümü (morph) şart değil | [25] |
| **Tenochtitlan, forbidden-city-3d, Constantinople 1150** | 02 numaralı belgede | | | Güneş kaydırıcısı, serbest yürüyüş, dürüstlük derecelendirmesi | 02 [16][83][15] |

**Bulunamayan/doğrulanamayan örnekler:** BBC'nin "Rome" kaydırmalı 3B işi (aramada yalnız BBC belgeselleri için
yapılmış Roma canlandırmaları çıktı [44]); Google Arts & Culture'ın Notre-Dame/Kremlin 3B kaydırmalı sayfası
(bulunamadı; Ubisoft'un Notre-Dame VR/360° turu var ama kaydırmalı değil); Reuters Graphics'in 3B yapım yazısı;
Bloomberg'in 2024 Notre-Dame yeniden açılış sayfası (var, tekniği doğrulanmadı). 2025–2026 için ödüllü yeni bir 3B
yeniden kurulum haberi bulunamadı; Malofiej/SND listeleri doğrudan okunamadı.

### 3. Kamerayı neye bağlamalı: üç model

| Model | Nasıl | Artısı | Eksisi | Kimler |
|---|---|---|---|---|
| **K1. Kaydırmaya bağlı (scrub)** | Kaydırma oranı → kamera yolu üzerindeki nokta (`curve.getPointAt(t)`); GSAP `scrub: 1` gibi bir gecikmeyle yumuşatılır [18] | Okur hızı kendisi belirler; geri sarılabilir; "elle tutulur" his | Hızlı fiske = hızlı uçuş (baş dönmesi); İzle kipi kaydırmayı programla sürer, kamera da onunla sürüklenir; klavyede adım adım kaydırma kamerayı sarsar; ekran okuyucu için anlamsız; telefonda adres çubuğu yükseklik değiştirince yeniden ölçüm | Apple, Codrops galerileri, three-story-controls `ScrollControls` [3][24] |
| **K2. Kaydırmayla tetiklenen, zamanla oynayan** | Kaydırma bir anı etkinleştirir, kamera o anın pozuna sabit sürede uçar; uçuş yarıda kesilebilir | İzle, klavye, bağlantıyla gelme, hareket azaltma hepsi aynı yoldan; kamera hızı tasarımcının elinde; ana iş parçacığı boş | Okur uçuşu geri saramaz (ama bir önceki ana döner) | **Bizim bugünkü sayfa**, Mapbox şablonu, Google 3D Storytelling, three-story-controls `StoryPointControls` [12][13][3] |
| **K3. Zamana bağlı (oynatıcı)** | Video gibi akar; kaydırma yok | Sinematik | Okurun kontrolü az | İzle kipi; ön-render videolar |

**Öneri:** K2 ana model. K1 yalnız iki yerde: (a) **"zaman kaydırması"**: bölüm geçişlerinde kamera sabitken yıl
değeri kaydırmaya bağlanır (§5); (b) bugünkü ön-render videoların yerini alan kısa uçuşlar, 11 numaralı belgenin
WebCodecs yöntemiyle ya da canlı sahnede kısa bir yol olarak. Her iki K1 bölümü de hareket azaltmada K2'ye düşer
(bölümün sonundaki durum doğrudan gösterilir).

GSAP ScrollTrigger'ın bu iş için gereken özellikleri: `scrub` sayı alırsa oynatma kafası kaydırma çubuğunu o kadar
saniyede yakalar; `snap: 'labels'` zaman çizelgesindeki etiketlere oturur; mobilde adres çubuğu yüzünden yeniden
ölçümü önleyen `ignoreMobileResize` yeni sürümlerde varsayılan olarak açık [18]. GSAP 3.15.1 (4 Kas 2026), "Standard
'no charge'" lisans [42].

### 4. Kamera yolları: araçlar ve teknikler

| Araç / teknik | Ne işe yarar | Durum, lisans (20 Ara 2026) | Bize |
|---|---|---|---|
| `THREE.CatmullRomCurve3` | Ara noktalardan geçen yumuşak eğri | r187'de varsayılan tür **centripetal** (sivri dönüş ve düğüm yapmaz); `getPointAt(u)` yay uzunluğuna göre örnekler (`arcLengthDivisions = 200`), yani **sabit hız** [41] | Uzun uçuşlar (Boğaz turu, gemilerin karadan yolu) için; kamera hedefi (bakış noktası) için ayrı bir ikinci eğri |
| van Wijk–Nuij uzaklaş-yaklaş yolu | İki görünüm arasında "en verimli" yay: uzaklaş, kay, yaklaş | Mapbox/MapLibre `flyTo` bunu uygular; `curve` varsayılanı kullanıcı çalışmasındaki ortalama; başta ve sonda yumuşaklık bozulur, sık kesilen animasyonda zayıf [17] | Bugünkü `zoomPath`'in 3B sürümü; GSAP ease ile başı-sonu yumuşatılır |
| **camera-controls** (yomotsu) | OrbitControls benzeri ama yumuşak geçişli: `setLookAt`, `fitToBox`, sınır kutusu, en az/en çok uzaklık ve açı, `setFocalOffset`, dokunma parmak sayısına göre eylemler, Promise döndüren geçişler | 3.1.2, 17 Kas 2025, MIT [16][42] | **Hem belgesel kamerası hem Gez kipi için tek denetleyici** adayı: belgeselde programla `setLookAt(..., true)`, Gez'de kullanıcıya açılır |
| `OrbitControls` / `MapControls` (three.js) | Yerleşik; MapControls tek parmakla kaydırır | Ok tuşları varsayılan (`listenToKeyEvents` gerekir), `min/maxTargetRadius`, `maxPolarAngle` [19] | Yeterli ama geçişler elle yazılmalı |
| **three-story-controls** (NYT R&D) | Kamera teçhizatı (pan/tilt/dolly), kaydırma ve hikâye noktası kipleri, **kamera kaydedici yardımcı** (JSON dışa aktarır) | 1.0.6, 2022, Apache-2.0; gsap 3.6.1 ve three r129+ ister [3][42] | Doğrudan bağımlılık olarak eski; **kamera kaydedici fikri** alınmalı (geliştirme kipinde "bu pozu kaydet" düğmesi → `film.ts`'e yapıştır) |
| **Theatre.js** | Görsel zaman çizelgesi düzenleyicisi; kamera ve her değişken | core 0.7.2 (Mayıs 2024) Apache-2.0; studio **AGPL-3.0** (yalnız geliştirmede); 1.0 kapalı depoda sürüyor [15][42] | Güzel ama durgun; AGPL'li studio'yu açık depoda geliştirme aracı olarak kullanmak lisans açısından sorun değil ama bağımlılık riski. **Önerilmez**, GSAP zaman çizelgesi yeter |
| Blender'da yol çizip JSON'a dökmek | Kamera yolunu 3B programda çizip three.js'te `CatmullRomCurve3` ile yeniden kurmak (Blender Z yukarı, three.js Y yukarı: eksen çevirisi) | Codrops, Tem 2026 (doğrudan okunamadı; arama özeti) [29] | Ön-render videolarla aynı yolu canlı sahnede kullanmanın yolu |
| `PerspectiveCamera.setViewOffset` | Görüntü merkezini kaydırır | three.js çekirdeği | Metin sütununun yanındaki güvenli alanı "ekranın ortası" yapmak; kamera pozları ekran boyundan bağımsız kalır |
| CSS kaydırmaya bağlı animasyonlar (`animation-timeline`) | Kaydırmaya bağlı DOM animasyonu, ana iş parçacığı dışında | Safari 26'da var; Firefox 159'da (27 Eki 2026) varsayılan açık ve MDN'de "Baseline newly available" (**tek kaynak**: InfoQ) [32]; Chrome 145'te "scroll-triggered" (tetiklenen) animasyonlar [34] | 3B için değil; ilerleme çubuğu, perde girişleri gibi DOM işlerinde GSAP'a hafif bir seçenek |
| scrollama | IntersectionObserver ile adım tetikleme | 3.2.0, Haz 2022, MIT [27][42] | Gerek yok: aynı işi `Film.tsx`'teki tek gözlemci yapıyor |

**Kamera reçetesi önerisi (veri biçimi):** bugünkü `MapView { c, w, h }` korunur, 3B için isteğe bağlı alanlar
eklenir: `pitch` (varsayılan ~50°), `heading` (varsayılan 0 = kuzey yukarı), `year` (sahnenin yılı), `lens`
("genis" | "tele"). Böylece 2B harita ile 3B sahne aynı reçeteyi okur ve geçiş döneminde ikisi yan yana yaşayabilir
(Y4). Varsayılan **kuzey yukarı**: okur 2B haritadan ve küçük haritadan alıştığı yönü kaybetmez; dönüş yalnız
anlamı olan anlarda (Salacak'tan bakış batıya, gemilerin yolu kuzeyden güneye).

### 5. Dönemler arası dönüşüm teknikleri

**Temel fikir: zaman bir veri boyutu.** Schindler ve Dellaert'in "4D Cities" çalışması tarihî fotoğraflardan her
yapının bir **var olma aralığını** ve her fotoğrafın tarihini birlikte kestiriyor [20]; 2012'de yayımlanan bir çalışma
aynı şeyi veri modelinde yapıyor: her geometriye "yapım yılı" ve "yıkım yılı", görünüm seçilen yıla göre süzülür [21];
Dresden'in 4D tarayıcısı ve 2025'teki modüler 4D web çerçevesi bunu bir zaman kaydırıcısına bağlıyor [21][22].
Bizim için: **her yapı, kıyı parçası, sur ve liman `{ from, to, kesinlik }` taşır.** "Kesinlik" 16 numaralı
belgedeki bilinen/tahmin/temsilî katmanlarıyla aynı alan.

| Teknik | Ne gösterir | Nasıl | Tema ve dürüstlük | Örnek / kaynak |
|---|---|---|---|---|
| **Yükselme / çökme** | Yapılış, yıkılış | Gölgelendiricide `uYear` ile yükseklik ölçeği (0→1, ~25 yıllık pencere); yapım yılına göre sıralı örneklerde `count` henüz yapılmamışları çizmez | Sakin, maket gibi; **sırası bilgi taşır** | Deney (§Denemeler) |
| **Yangın bandı** | 1204, 1660, 1782, 1865 yangınları | Gürültü eşiği + kenarda kor rengi (dissolve) [37]; yayılma yönü gerçek kaynağa göre (Great Fire 350'nin gün gün haritası gibi [31]) | Yalnız yangında; parlama 3/sn sınırının altında (WCAG 2.3.1). Kapsamı bilinmeyen yangın **şematik** etiketli | Codrops 2025 dissolve [37] |
| **Kıyı dolgusu** | Theodosius limanının dolması, Kadırga, 19. yy rıhtımları, Yenikapı dolgusu | (a) Kıyı başına bir işaretli uzaklık alanı (SDF) dokusu, iki dönem arası `mix` + `smoothstep` [39][40]; (b) daha basit: kıyı katmanları arasında çapraz solma (Boston Coastlines [25]) | (b) daha dürüst: arada uydurma ara kıyı yok. (a) yalnız iki kanıtlı kıyı arasında ve "yaklaşık" etiketiyle | 03 belgesi limanların tarih tablosu |
| **Hayalet** | Kaybolan yapının yeri (Havariyun → Fatih, Büyük Saray → Sultanahmet) | Kaybolan yapı tamamen silinmez; ince altın çizgi kontur ya da %15 opak "iz" olarak kalır | Belirsizlik gösterimiyle aynı dil (16) | 02 belgesindeki "kaynağı görünür kılmak" kalıbı |
| **Çizgi çizimi** | Surlar, Mese, zincir, köprüler | Bugünkü DrawSVG'nin 3B karşılığı: `Line2` üzerinde kesikli çizgi kaydırması; surlar önce çizgi, sonra duvar olarak yükselir | Bugünkü "mürekkep" dilini korur | Mevcut `geo.json` |
| **Işık ve hava** | Gece (Hekate), yangın, sabah (1453 saldırısı) | Ön ayarlı ışık/gök durumları (`tint` alanının 3B karşılığı) | Abartısız; dönem paleti 13 numaralı belgede | Mevcut `tint: gece | yangin` |
| **Kesme + perde** | Uzak atlamalar, hareket azaltma | İki çizim arasında ekran görüntüsü çapraz solması (View Transitions ya da iki render hedefi) | Her durumda güvenli | Mevcut `film-vt` |

**Kaçınılacak:** bilim kurgu tadında parlak kenarlı "ışınlanma" efekti, parçacık yağmuru, her geçişte aynı efekt
(CLAUDE.md §5 "kostüm olmasın"). Dissolve yalnız yangına ayrılsın; yapılar "inşa edilir" gibi yükselsin.

**Dürüstlük kuralı (önemli):** kaydırıcı ya da zaman kaydırması **yalnız modelin kurulduğu yıllarda durur** (bölüm
anları). Aradaki yıllarda yalnız tarihi bilinen yapılar hareket eder; konut dokusu iki kurulu an arasında yalnız
solarak değişir ve "temsilî" etiketini taşır. Aksi hâlde kaydırıcı "her yılın şehrini biliyoruz" izlenimi verir.

### 6. Dönem kaydırıcısı (timeline) arayüzleri

| Örnek | Biçim | Ders |
|---|---|---|
| Dresden 4D tarayıcı [22] | Yatay kaydırıcı; yapı o yılda yoksa kaybolur | Sade, anlaşılır; ama sürekli yıl, kanıt boşluklarını gizler |
| Venice TimeMachine Atlas [23] | Kaydırıcı + oynat düğmesi; yapı kartında "süre" | Oynat düğmesi = bizim İzle kipine benzer |
| Tenochtitlan (02 [16]) | Gün saati kaydırıcısı | Zaman değil ışık; canlılık için iyi bir ek |
| Google Earth Timelapse [25] | Yıl kaydırıcısı + oynatma | Veri her yıl için var; bizde yok |
| Great Fire 350 [31] | Gün gün adımlar + "bugünkü harita" anahtarı | **Kesikli adım + bugünle karşılaştırma** bizim için en uygun |

**Öneri:** Belgeselde ayrı bir kaydırıcı **yok**; masaüstündeki kenar çizelgesi (`Rail`, 17 bölüm + tarihler) zaten
bir dönem çizelgesi ve dokunulunca o bölüme gidiyor. Gez kipinde ise **kesikli dönem kaydırıcısı**: 6–8 durak
(ör. MÖ 600, 330, 565, 1200, 1453, 1600, 1900, bugün), her durak bir kurulu sahne; durakta "bugün burası"
karşılaştırma anahtarı. Klavyede kaydırıcı `role="slider"` ile `aria-valuetext="1453, Konstantinopolis"`; ok
tuşlarıyla durak durak.

### 7. "Şehirde gez" serbest kipi

| Konu | Öneri | Gerekçe / kaynak |
|---|---|---|
| Nerede | Kapanış atlasının yerine ve her harita anında küçük bir "Bu sahnede gez" düğmesiyle açılan **tam ekran katman** (`role="dialog"`, odak tuzağı değil odak yönetimi, Esc ile çıkış ve aynı ana dönüş) | Belgesel kaydırması ile kamera sürükleme aynı parmakta çatışmaz |
| Denetleyici | camera-controls: belgesel kamerasıyla aynı nesne; Gez'de kullanıcı girişleri açılır | Yumuşak geçiş, sınır kutusu, `fitToBox` [16] |
| Sınırlar | Hedef nokta İstanbul sınır kutusunda (Boğaz girişi–Yeşilköy, Eyüp–Kadıköy); en az uzaklık ~150 m, en çok ~25 km; eğim 20°–75° (ufka bakış yok: arazi ve sis biter, şehir dışı boş); dönüş serbest ama "kuzeyi göster" düğmesi | Okur "dünyanın kenarına" düşmesin; boş alan görünmesin |
| Telefonda jestler | Tek parmak kaydır, iki parmak yakınlaştır/döndür (tam ekran katmanda `touch-action: none`). Belgesel içinde küçük gömülü sahne olursa **işbirlikçi jest**: tek parmak sayfayı kaydırır, "haritayı taşımak için iki parmak" uyarısı | Google Maps `gestureHandling: 'cooperative'`, MapLibre/Mapbox `cooperativeGestures` [35][36] |
| Sürükleme karşılığı | Ok düğmeleri (kaydır), +/− (yakınlaştır), ↺ ↻ (döndür), "başa dön" | WCAG 2.2 **2.5.7** haritayı örnek veriyor; 2.5.1 kıstırma için +/− [33] |
| Klavye | Kamera tuşları yalnız sahne odaktayken: oklar kaydır, Shift+ok döndür, +/− yakınlaştır, 0 başa dön; Tab yer listesinde gezer, Enter yere uçar | Belgeselin ok tuşlarıyla (önceki/sonraki) çakışmasın; three.js OrbitControls varsayılanı oklar [19] |
| Yer kartları | 30 atlas yeri + simge yapılar: sahnede küçük iğne (DOM etiket, `CSS2DRenderer` ya da kendi izdüşümümüz), dokununca kamera iner ve kart açılır; kartta "Belgeselde izle" (bugünkü `beat` bağlantısı), kaynak ve kesinlik etiketi | Bugünkü atlasın davranışı; Persepolis'in altı yeri [8] |
| Arama | Yer listesinin üstünde süzgeç kutusu; `Intl.Collator('tr')`, Türkçe büyük/küçük harf; bugünkü ve eski adlar (Çemberlitaş = Konstantin Sütunu) | 30–60 yer için arama kütüphanesi gereksiz |
| Küçük harita | Bugünkü 2B yükselti resmi (zaten var) köşede, kameranın görüş üçgeniyle; dokununca oraya uçar | Yön kaybını önler; 2B altlık boşa gitmez |
| Dönem | §6'daki kesikli kaydırıcı; dönem değişince kamera yerinde kalır, şehir dönüşür | "Kamerayı değil zamanı değiştir" |
| Kalite | `/panel/plan`'daki kalite seviyeleri ve kare süresi koruması | 01 §6 |

**Google Earth / Cesium tarzı tam küre gezinme gerekmez**: alan küçük (≈25 × 15 km), sınırlı yörünge kamerası
yeter; küre gezinmesi telefonda kaybolma riskini artırır.

### 8. Erişilebilirlik

**Yaklaşım:** anlatımın tamamı DOM'da kalır (bugün olduğu gibi); `<canvas>` `aria-hidden` bir eşlikçidir ve
belgeselde odak almaz. Gez kipinde ise canvas'ın yanında her yerin **HTML ikizi** (görünmez değil: yer listesi
olarak görünür) bulunur. Bu, Babylon.js'in resmî erişilebilirlik paketinin ("HTML twin": sahne nesneleri için DOM
ikizleri, ekran okuyucu ve klavye bunlar üzerinden nesneye ulaşır) [38], React Three Fiber'ın `@react-three/a11y`
paketinin (DOM ile eşlenmiş odak, `A11yAnnouncer`; 2022'den beri yeni sürüm yok) [42][43] ve three.js forumunda
2025'te tartışılan "HTML öğelerini 3B nesnelere eşle, ayrı erişilebilirlik menüsü" çözümünün [43] ortak fikri.
Araştırma tarafı: ASSETS 2025'te SceneVR (dokunmatik "sahne okuma", etiketli nesneler), 2023'te yedi kör katılımcıyla
sanal ortam gezinme çalışması, ekran okuyucuda veri görselleştirmeyi **yapı/gezinme/betimleme** diye üç eksende
düşünen 2022 çalışması [44]. Hepsinin ortak sonucu: 3B uzamı birebir taşımaya çalışmak yerine **etiketli ve
sıralı bir yapı** sunmak. Bizim yer listesi + dönem + bölüm yapısı tam bu.

**Hareket azaltma (`prefers-reduced-motion` + sitedeki "Animasyonları azalt" ayarı):** web.dev, büyük nesnelerin
ölçeklenmesini ve kaymasını tetikleyici sayıyor (kamera uçuşu tam bu) [30]; WebKit, ayar değiştiğinde dinleyiciyle
hemen tepki vermeyi öneriyor [30]; Mapbox'ta azaltılmış harekette iki görünüm arasında animasyonsuz geçiş önerisi
var, three.js forumundaki bir sanal tur kamera geçişini atlıyor [30]. Bizim kuralımız (MOTION.md §6 "hareket yok,
değişim var") ile birebir.

### 9. Bizim sayfaya uygulama

#### 9.1 82 an tür tür: hangisi 3B sahneye dönüşür

| Tür (adet) | 3B'de ne olur | Not |
|---|---|---|
| `harita` (35 bölümde + 1 kapanış) | **3B kamera çekimi**: `view` → kamera pozu; `layers` → araziye oturan çizgi ve surlar; `marks` → iğneler; `draw` → çizgi çizimi + yükselme; `tint` → ışık ön ayarı; `year` → şehrin hâli | En çok kullanılan görünümler: `yarimada` 6, `severus` 6, `sehir`, `kalkhedon`, `halic`, `dar`, `bogaz` 3'er. 14 görünümün her biri bir kez ayarlanır, bütün anlar paylaşır |
| `siluet` (5) | **3B sahneden Salacak bakışı**: kamera Salacak'ta, tele lens, batıya; yapılar `year` ile sırayla yükselir (Bizans → Fatih → Bayezid → Sinan → Sultanahmet → Yeni Cami); `fire` anı yangın ışığı | Bugünkü ölçülü 2B silüet düşük kalite seviyesinde ve hareket azaltmada yedek olarak kalır; 3B'de aynı ölçülerin (siluet.ts) kullanılması tutarlılık sağlar |
| `video` (4) | `ucus`, `bogaz`, `gemiler`: aynı araziden çizilmişti; yüksek seviyede canlı kamera yolu (CatmullRom), düşük seviyede bugünkü video. `lorichs`: panorama üzerinde kayma, **video kalır** | Persepolis'te de video ile canlı WebGL harmanlanıyor [9] |
| `gorsel` (27) | **DOM'da kalır** (Ken Burns, künye); arkadaki 3B sahne kararır ve çizimi durur. İsteğe bağlı: görselin konusu haritadaysa köşede küçük "yerini göster" iğnesi | Sahnede "pano" yapmak: eğik görülen resim okunmaz, telefonda küçük kalır, tema "kostüm"e kayar. Önerilmez |
| `ayasofya`, `hipodrom` (2) | 2B ölçülü çizim kalır; ileride 3B kesit (B yolu) | Ölçülü çizim zaten dürüst ve okunaklı |
| `grafik` (2), `adlar` (3), `acilis`, `epigraf` | DOM'da kalır; 3B yok ya da donuk arka plan | Açılış LCP'si için 3B hiç gerekmez |
| `atlas` (1) | **Gez kipinin ilk sürümü** | §7 |

Sonuç: ~41 an (35 + 1 + 5) 3B sahnede; ~41 an DOM'da. Sahne yarı zamanda çizim yapmaz: **istek üzerine çizim**
(render on demand) ve görsel anlarında durma, telefonda pil için en büyük kazanç.

#### 9.2 İzle kipi ile 3B kameranın uyumu

| Kural | Neden |
|---|---|
| Kamera uçuşu süresi = `min(2,4 sn, 0,9 + 0,3 × mesafe katsayısı) / hız`; her durumda `dwell`'in %45'inden kısa | Bugünkü kaydırma süresiyle aynı mantık; okurun metni okumaya başladığında sahne durmuş olsun |
| Uçuş metin girişiyle aynı anda başlar, yarıda kesilebilir (yeni an gelirse yeni hedefe döner, sıçramaz) | camera-controls geçişleri yarıda yeni hedefe yönelebilir [16] |
| İzlerken anın içinde yavaş "nefes" hareketi (çok küçük yörünge, ~1°/sn) yalnız İzle kipinde, yalnız hareket azaltma kapalıyken | Ken Burns'ün 3B karşılığı; elle gezerken sahne durgun kalır (okuma) |
| Duraklat → kamera, canlılık ve zaman kaydırması durur; Devam → kaldığı yerden | WCAG 2.2.2 |
| Sinema kipi (tam ekran) → güvenli alan yeniden ölçülür, `setViewOffset` güncellenir, kamera pozu aynı kalır | Bugünkü `keepInPlace` mantığı |
| Bağlantıyla gelme (`#bolum-xi`) ve uzak atlama → kamera **ışınlanır**, çapraz solma | Uzun uçuş baş döndürür ve bekletir |
| Sekme gizlenince → çizim döngüsü durur | MOTION.md §7 |

#### 9.3 Y1–Y4: etkileşim açısından değerlendirme

| Ölçüt | Y1 Harita perdeleri yerine | Y2 Kapanış atlası yerine | Y3 Ayrı "Şehirde gez" | Y4 Karma |
|---|---|---|---|---|
| Kullanıcının isteği ("hangi dönemdeysek o dönemin haritası") | ✔✔ tam | ✖ yalnız sonda | ✔ ama ayrı yerde | ✔✔ aşamalı |
| Kamera sürekliliği (sayfanın en güçlü yanı) | ✔✔ tek sahne | ✔ sonda | ✖ iki ayrı kamera | ✔ geçişte iki sistem yan yana (2B → 3B arası solma) |
| İzle kipi ve klavye | Kamera reçetesi aynı kaldıkça ✔ | ✔ | Gez'de İzle yok | ✔ |
| Telefonda kaydırma çatışması | Sahne dokunma almazsa ✔ | Atlas zaten yana kaydırmayı ayırıyor (`ignore: '.atlas-list'`) | Tam ekran katmanda ✔ | ✔ |
| Erişilebilirlik riski | Düşük (anlatım DOM'da) | Orta (gezinme) | Orta | Düşük → orta |
| Kapsam/takvim riski | Yüksek: 17 bölüm, 6+ dönem sahnesi | Düşük: 4 dönem | Orta | Düşük başlar, adım adım büyür |
| Pil/ısınma | Bütün sayfa boyunca 3B | Yalnız sonda | Yalnız açılınca | Kontrollü |

**Öneri (etkileşim gözüyle):** Y4, şu sırayla: (1) **motor + kapanış atlası 3B** (= Gez kipinin ilk sürümü; Y2 ve Y3
tek işte birleşir, 4 dönem tanımlı, yerler hazır); (2) **pilot bölüm XI "Elli üç gün"**: 4 harita anı (zincir,
gemilerin yolu, son saldırı, İzle akışı) ve `gemiler` videosunun canlı karşılığı; belgesel içinde 3B'nin İzle,
klavye ve hareket azaltmayla uyumunu kanıtlar; (3) bölüm bölüm Y1, dönüşüm tablosundaki sırayla. Her adımda eski 2B
harita, düşük kalite seviyesi ve WebGL'siz tarayıcı için yedek olarak kalır.

#### 9.4 Metin perdeleri ile sahnenin okunaklılığı

| Sorun | Çözüm |
|---|---|
| Kamera hedefi metnin altında kalır | `setViewOffset` ile izdüşüm merkezi güvenli alanın ortasına; görünüm sığdırma güvenli alana göre (bugünkü `fitCam`) |
| Hareketli 3B arka plan metni okutmaz | Metin hiçbir zaman doğrudan sahnenin üstünde değil: mevcut karartma (`.film-scrim`) korunur; sahne metin tarafında ek bir koyulaşma (vinyet) alır; perde okunurken kamera durgun |
| Etiketler metin sütununa taşar | İğne etiketleri güvenli alan dışına düşünce gizlenir ya da kenara itilir |
| Kontrast | Metin her zaman ≥ 4,5:1 (karartma rengi üzerinde ölçülür, sahne en parlak durumda — yangın ışığı — test edilir) |
| Telefonda sahne küçük (%56) | Telefonda eğim biraz daha dik (tepeden bakışa yakın), simge yapı ölçekleri biraz abartılı (maket dili), etiket sayısı yarıya |

---

## Bize uygunluk

- **A (yaşayan maket):** Etkileşim modeli A ile en uyumlu yol. Gerçek zamanlı sahne olduğu için "zamanı kaydırma"
  (yapıların yükselip çökmesi) ve Gez kipi mümkün; kamera reçeteleri bugünkü `VIEWS`'tan türer. Deney gösteriyor ki
  dönem geçişi CPU'yu yormuyor; asıl bütçe 14 numaralı belgedeki üçgen ve piksel bütçesi.
- **B (gerçekçi canlandırma):** Ön-render uçuşlar belgeselin K1/K3 parçalarında (videolar) kalır; Persepolis'in
  "video + canlı WebGL" harmanı örnek [9]. Gez kipinde B ancak canlı modellerle olur; ön-render video gezilmez.
  Video ile canlı sahne arasında geçiş için videonun son karesi = canlı kameranın ilk pozu olmalı (bugünkü
  `camFromVideoEnd` bunu 2B için yapıyor).
- **C (yapay zekâ sahneleri):** Etkileşim açısından ayrı bir "sokak seviyesi" kip: Gez kipinde bir yere inince
  "sokaktan bak (yorum)" düğmesi açılır, splat sahnesi ayrı yüklenir, kalıcı bir "yapay zekâ canlandırması" bandı
  taşır. Belgesel akışına (kaydırmaya) girmemeli: okur "belgesel" ile "yorum"u karıştırmamalı.

---

## Öneri: etkileşim modeli, dönüşüm tablosu, kontrol listesi

### Önerilen etkileşim modeli

Sayfa bugünkü gibi **dikey kaydırılan bir belgesel** olarak kalır: metin perdeleri DOM'da akar, tek gözlemci etkin
anı seçer, arkadaki **tek ve kalıcı 3B sahne** o anın kamera reçetesine **zamanlı ve kesilebilir** bir uçuşla gider
(kaydırmaya bağlı değil). Her bölüm geçişinde kamera sabit kalırken **yıl ilerler**: yapılar gerçek tarihleri sırasıyla
yükselir ya da çöker, kıyı katmanları solarak değişir, yangınlar yalnız kendi anında görünür; bu "zaman kaydırması"
isteğe göre kaydırmaya bağlanabilir, hareket azaltmada iki durum arası çapraz solmaya döner. Görsel, grafik ve ad
anlarında sahne kararır ve durur. İzle kipi aynı yolu kendisi sürer. İsteyen okur herhangi bir harita anında ya da
kapanışta **"Şehirde gez"**e geçer: tam ekran, sınırlı yörünge kamerası, kesikli dönem kaydırıcısı, yer listesi
(HTML ikizleri), arama, küçük harita ve "Belgeselde izle" dönüşü. Anlatımın tamamı DOM'da kaldığı için sahne
olmadan da (WebGL yok, veri tasarrufu, düşük güç) belgesel eksiksiz okunur.

```
               ┌───────────────────────── BELGESEL (varsayılan) ─────────────────────────┐
 kaydırma /    │  DOM perdeler (metin, görsel, künye)       3B sahne (aria-hidden)       │
 ← → / İzle ──►│  IntersectionObserver → etkin an  ──────►  kamera reçetesi: c,w,h,      │
               │                                            pitch, heading, year, tint   │
               │   an türü:  harita ─► kamera uçuşu (zamanlı, kesilebilir)              │
               │             siluet ─► Salacak kamerası + yıl ilerler                    │
               │             bölüm başı ─► kamera durur, YIL ilerler (dönüşüm)           │
               │             gorsel/grafik/adlar ─► sahne kararır, çizim durur           │
               │   hareket azaltma: uçuş → kesme, dönüşüm → çapraz solma, kayma yok      │
               └──────────────┬───────────────────────────────────────▲────────────────┘
                     "Bu sahnede gez" / kapanış                "Belgeselde izle" / Esc
                              ▼                                       │
               ┌──────────────────────── ŞEHİRDE GEZ (tam ekran) ──────┴───────────────┐
               │  yörünge kamerası (sınırlı)   + / − / oklar / ↺ ↻ / başa dön (2.5.7)  │
               │  kesikli dönem kaydırıcısı (6–8 durak, "bugün burası")                 │
               │  yer listesi = HTML ikizleri (Tab, Enter → uç), arama, küçük harita    │
               │  yer kartı: metin, kaynak, kesinlik etiketi, "Belgeselde izle"         │
               │  (C yolu) "Sokaktan bak · yorum" → ayrı splat sahnesi, kalıcı bant     │
               └───────────────────────────────────────────────────────────────────────┘
```

### 17 bölüm için dönüşüm tablosu (taslak)

Tarihler ve olaylar `lib/tarih/film.ts` anlarından ve 03/04 belgelerinden; **kesin sahne içeriği 03, 04, 08 ve 16
numaralı belgelerle doğrulanmalı**. "Belirir/kaybolur" = o bölüm başındaki zaman kaydırmasında ve bölüm içindeki
anlarda değişen şeyler. Kıyı durumları: **K0** Neolitik (Lykos ağzında koy), **K1** antik–erken Bizans (Theodosius
ve Julianus limanları açık, Prosphorion açık), **K2** ~1200 (Prosphorion dolmuş, Theodosius sığlaşmış), **K3**
1453–1700 (Theodosius bostan, Kadırga açık), **K4** ~1900 (Kadırga dolmuş, rıhtımlar), **K5** bugün (Yenikapı
dolgusu, sahil yolları) [03 §2].

| # | Bölüm · sahne yılı | Belirir | Kaybolur / değişir | Kıyı | Işık / canlılık | Etiket |
|---|---|---|---|---|---|---|
| I | Tarih öncesi · ~MÖ 6000 | Yenikapı'da birkaç kulübe, Fikirtepe; ayak izi işareti | Bütün şehir (sahne yalnız arazi + su) | K0 | Sisli sabah | temsilî |
| II | Byzantion · ~MÖ 600 | Akropolde küçük surlu şehir; karşıda Kalkhedon; kolonist gemileri | — | K1 | Gün ışığı | şematik, geç kaynak |
| III | Pers köprüsü · MÖ 513 | Boğaz'ın dar yerinde gemi köprüsü (anda belirir, sonra kaybolur) | Köprü | K1 | Gemiler, ordu (çok küçük) | şematik, hesap |
| IV | Boğaz'ın bekçisi · ~MÖ 340 | Byzantion biraz büyür; Boğaz'da tahıl gemileri | — | K1 | **Gece** (Hekate) | temsilî, geç kaynak |
| V | Roma'nın taşra şehri · 196 → ~203 | Severus'un daha geniş suru, Hipodrom'un başlangıcı | Eski sur **çöker** (kuşatma, yangın ışığı) | K1 | Yangın → gün | şematik |
| VI | Yeni Roma · 330 | Konstantin suru (çizgi → duvar), Mese, Konstantin Forumu ve sütunu, Milion, Hipodrom büyür, Büyük Saray, Havariyun; konut dokusu genişler | — | K1 | Tören günü | şematik, rivayet (mızrak) |
| VII | Surlar ve kubbe · 413 → 537 | **Theodosius kara surları**, deniz surları, Blakherna; Theodosius limanı dolu gemi; 537 kubbesi | Nika (532): Hipodrom çevresi ve eski Ayasofya **yanar** | K1 | Yangın bandı (532) | bilinen (surlar), temsilî (doku) |
| VIII | Kuşatmalar çağı · 626–941 | Kuşatan ordular ve filolar (geçici), Rum ateşi anı | Konut dokusu seyrelir | K1 → K2 (Prosphorion ~1000'de dolar) | Deniz savaşı | şematik |
| IX | 1204 · 1180 → 1204 | Haliç kıyısında İtalyan mahalleleri ve iskeleleri | 1204 yangınları; Hipodrom'un bronz atları **kalkar** | K2 | Yangın bandı | tartışmalı (yerler), şematik (kapsam) |
| X | Galata ve iki hisar · 1348 → 1452 | Galata surları ve kulesi, Anadoluhisarı, Rumelihisarı | Şehir boşalır: bostanlar, harabeler | K2 → K3 (Theodosius bostan) | Sakin | temsilî (doku) |
| XI | **Elli üç gün · 1453 (pilot)** | Haliç zinciri, Osmanlı ordugâhı, toplar ve duman, karadan geçen gemiler | 29 Mayıs gece: yangın ve duman | K3 | **En yoğun canlılık**: gemiler, duman, gece | hesap/şematik (gemilerin yolu), temsilî (ordugâh) |
| XII | Yeniden kuruluş · 1453 → 1520 | Eski Saray, Bedesten, Yedikule, Topkapı (akropolde), Eyüp, **Fatih Camii** | **Havariyun çöker, yerinde Fatih yükselir** (hayalet konturla) | K3 | Şantiye tozu | bilinen |
| XIII | Silüetin doğuşu · 1520 → 1600 | Sinan'ın camileri (Şehzade, Süleymaniye…), Tophane'de rasathane | Rasathane kısa ömürlü (yıkım tarihi 04/08'de doğrulanacak) | K3 | **Salacak kamerası**, yapılar sırayla yükselir | bilinen, şematik (silüet ölçüleri) |
| XIV | Lale ve yangın · 1600 → 1808 | Sultanahmet (1609–17), Yeni Cami (1665) | **1660 yangını** (şehrin ~2/3'ü) → ahşap doku yeniden; Kadırga limanı 1748 sonrası dolmaya başlar | K3 → K4 | Yangın bandı, sonra lale bahçeleri | bilinen (yapılar), temsilî (doku) |
| XV | Köprü, buhar, tünel · 1845 → 1875 | Galata Köprüsü (1845), vapurlar (1851), Dolmabahçe (1856), Tünel (1875); 1865 Hocapaşa sonrası ızgara sokaklar | Ahşap doku yer yer kâgire döner | K4 | Duman bacaları, vapurlar | bilinen (Goad paftaları olan yerlerde) |
| XVI | İşgal ve kurtuluş · 1918 → 1923 | İtilaf donanması Boğaz'da, bölge renkleri | 1918 Fatih–Cibali yangını (**doğrulanmadı**) | K4 | Gri, kapalı hava | şematik (bölgeler) |
| XVII | Metropol · 1973 → bugün | Üç köprü (1973, 1988, 2016), Marmaray (2013), surların ötesine taşan doku (OSM) | Tarihî doku bugünkü dokunun altında kalır | **K5** (Yenikapı dolgusu) | Gece ışıkları; kazıda **Theodosius limanının** yeniden bulunuşu → Bölüm I'e bağlanır | bilinen |

Gözlem: 17 bölüm aslında **~8 kurulu sahne** ister (I, II–IV, V–VI, VII–VIII, IX–X, XI–XII, XIII–XIV, XV–XVII);
aradaki farklar zaman kaydırmasıyla. Bu, 02 numaralı belgenin "her dönem bir an" dersiyle uyumlu ve kapsamı küçültür.

### Erişilebilirlik kontrol listesi

| # | Madde | WCAG 2.2 | Belgesel | Gez |
|---|---|---|---|---|
| 1 | Anlatımın tamamı DOM'da; canvas `aria-hidden`, odak almaz | 1.1.1, 1.3.1 | ✔ | — |
| 2 | Gez kipinde her yer, dönem ve denetimin görünür HTML karşılığı (yer listesi, kaydırıcı, düğmeler); canvas'a kısa bir `aria-label` ("İstanbul 1453, kuşbakışı 3B harita") | 1.1.1, 4.1.2 | — | ✔ |
| 3 | Dönem ve yer değişiminin `aria-live="polite"` duyurusu ("1453'e geçildi", "Ayasofya: kamera indi") | 4.1.3 | ✔ | ✔ |
| 4 | Klavyeyle tam kullanım: belgeselde bugünkü tuşlar; Gez'de oklar yalnız sahne odaktayken, Tab yer listesinde, Enter uçar, Esc çıkar ve odağı açan düğmeye geri verir | 2.1.1, 2.1.2, 2.4.3 | ✔ | ✔ |
| 5 | Görünür odak halkası; yapışkan oynatma çubuğu ve kenar çizelgesi odaklı öğeyi örtmez | 2.4.7, **2.4.11** | ✔ | ✔ |
| 6 | Sürüklemenin tek dokunuşlu karşılığı: ok, +/−, döndür, başa dön düğmeleri | **2.5.7**, 2.5.1 | — | ✔ |
| 7 | Dokunma hedefi ≥ 44 × 44 px (WCAG asgarisi 24 px; site çıtası 44) | **2.5.8** | ✔ | ✔ |
| 8 | 5 sn'den uzun süren kendiliğinden hareket (gemiler, duman, kamera nefesi) için duraklatma; İzle duraklayınca hepsi durur | 2.2.2 | ✔ | ✔ |
| 9 | Yangın, top ateşi, şimşek: saniyede 3'ten fazla parlama yok; büyük kırmızı alanda yanıp sönme yok | 2.3.1 | ✔ | ✔ |
| 10 | Hareket azaltma (sistem + site ayarı): kamera uçuşu → kesme/solma; zaman kaydırması → çapraz solma; nefes, kayma, dalga döngüsü kapalı; ayar sayfa açıkken değişirse hemen uygulanır | 2.3.3 | ✔ | ✔ |
| 11 | Metin kontrastı ≥ 4,5:1 sahnenin en parlak durumunda (yangın ışığı) ölçülür; iğne etiketleri arka plan kutulu | 1.4.3, 1.4.11 | ✔ | ✔ |
| 12 | Belgeselde tek parmak dikey kaydırma her zaman sayfaya ait; gömülü sahnede işbirlikçi jest | 2.5.1 (dolaylı) | ✔ | ✔ |
| 13 | WebGL yoksa / veri tasarrufu / düşük güç: 2B harita ve videolarla aynı belgesel (bugünkü sayfa) | (sağlamlık) | ✔ | Gez düğmesi gizlenir |
| 14 | "Temsilî / şematik / yorum" etiketleri yalnız renkle değil, metinle de (yer kartında ve sahne köşesinde) | 1.4.1 | ✔ | ✔ |
| 15 | Sayfa başlığı ve bölüm bağlantıları (`#bolum-…`) 3B'den bağımsız çalışır; geri tuşu Gez'den belgesele döner | 2.4.2, 2.4.5 | ✔ | ✔ |
| 16 | Ekran okuyucuyla (VoiceOver iOS, TalkBack, NVDA) bir tam bölüm ve Gez'de üç yer denemesi; Playwright'ta klavye duman testi | — | ✔ | ✔ |

---

## Denemeler

**D1. Dönem dönüşümü: zamanı gölgelendiricide mi, CPU'da mı ilerletmeli?**
Dosyalar: `scratchpad/arastirma/a15/www/era.html`, `run.cjs`, sonuçlar `results2.jsonl`, notlar `NOTLAR.md`.
Kurulum: N kutu-ev, merkezden dışa büyüyen bir şehir; her evin yapım yılı (300–1900) ve %15'inin yıkım yılı. 120
karede yıl 300'den 1900'e ilerler (bir "zaman kaydırması"). Başsız Chromium 1243, **SwiftShader (yazılım GPU)**:
mutlak süreler gerçek GPU'yu temsil etmez, yalnız yöntemleri karşılaştırır (14 numaralı belgedeki deneyle aynı ortam).

| Ev | Yöntem | JS süresi / kare (medyan) | Kare süresi medyan / p95 |
|---|---|---|---|
| 5.000 | gölgelendirici, hepsi çizilir | 0 ms | 27,3 / 42,1 ms |
| 5.000 | **sıralı + count** | 0 ms | 23,8 / 41,8 ms |
| 20.000 | gölgelendirici, hepsi çizilir | 0 ms | 61,8 / 104,4 ms |
| 20.000 | her karede CPU'da yeniden yazma | 0,6 ms | 43,3 / 108,8 ms |
| 20.000 | **sıralı + count** | 0 ms | 41,6 / 103,4 ms |
| 50.000 | gölgelendirici, hepsi çizilir | 0 ms | 126,1 / 240,7 ms |
| 50.000 | her karede CPU'da yeniden yazma | 1,5 ms | 69,4 / 226,5 ms |
| 50.000 | **sıralı + count** | 0 ms | 73,0 / 218,1 ms |
| 20.000 (390×844) | sıralı + count | 0 ms | 22,3 / 49,6 ms |
| 20.000 (390×844) | CPU'da yeniden yazma | 0,6 ms | 23,8 / 47,5 ms |

Okuma:
1. **Dönem geçişi CPU için bedava sayılır**: 50.000 evin matrislerini her karede yeniden yazmak bile ~1,5 ms.
   Yani dönüşüm animasyonu ana iş parçacığını (kaydırma, metin) takılatmaz.
2. Asıl maliyet **henüz var olmayan evleri yine de çizmek**: "hepsini çiz, gölgelendiricide küçült" yöntemi, geçişin
   ilk yarısında 1,5–1,8 kat daha yavaş. Çözüm: evleri bir kez yapım yılına göre sırala, her karede yalnız
   `mesh.count`'u ikili aramayla ayarla; yükselme ve çökme gölgelendiricide. CPU'da yeniden yazmakla aynı hız,
   sıfır JS işi, tek bir `uYear` değeri. Yıkılanlar (`to`) gölgelendiricide sıfıra çökertilir (ilk denemede yalnız
   yükseklik sıfırlandığı için zeminde ince bir kare kalıyordu; düzeltildi).
3. p95'ler yöntemden bağımsız (geçişin sonunda bütün evler ayakta). Telefonda dönüşüm sırasında da kare bütçesini
   belirleyen şey yine toplam üçgen ve piksel (14 numaralı belge).
4. Sonuç: veri biçimi `{ from, to }` + yapım yılına göre sıralı örnekler, dönüşüm motorunun tamamı. Farklı ev tipleri
   için tip başına bir `InstancedMesh`, her biri kendi içinde sıralı.

Ekran görüntüsü alınmadı (yöntem karşılaştırması; görsel bir iddia yok).

---

## Açık kalanlar / doğrulanamayanlar

- **Gerçek telefonda** kamera uçuşu + metin kaydırması birlikte denenmedi; iOS Safari'de sabit (`position: fixed`)
  WebGL katmanının adres çubuğu açılıp kapanırken yeniden boyutlanması özel test ister (bugünkü sayfa bunu 2B için
  çözüyor: `keepInPlace`).
- NYT Notre-Dame (2019) ve WaPo işlerinin kamerayı kaydırmaya mı, adımlara mı bağladığı **doğrulanmadı** (sayfalar
  okunamadı). BBC "Rome", Google Arts & Culture Notre-Dame/Kremlin kaydırmalı 3B sayfaları **bulunamadı**.
- Firefox 159'da kaydırmaya bağlı CSS animasyonlarının varsayılan açılması tek kaynaklı (InfoQ, Ara 2026).
- Codrops'un 2026 Blender kamera yolu yazısı ve 2025 dissolve yazısı doğrudan okunamadı; ayrıntılar arama özetinden.
- `camera-controls`'un klavye desteği README'de belgelenmemiş (yalnız "keyboard events" örneği var); Gez kipinin
  klavye katmanı büyük olasılıkla kendimiz yazacağız.
- Theatre.js 1.0'ın ne zaman ve hangi lisansla çıkacağı belirsiz.
- Dönüşüm tablosundaki 1918 yangını, rasathanenin yıkım tarihi, İtalyan iskelelerinin yerleri ve 19. yy rıhtım
  tarihleri 04 / 16 belgeleriyle doğrulanmalı.
- `MOTION.md` "Three.js kullanılmayacak" maddesi ile 3B harita kararı çelişiyor; `DECISIONS.md`'de açık soru olarak
  yazılmalı (bu belge yazmadı; ORTAK kuralı gereği başka dosyaya dokunulmadı).

---

## Kaynaklar

Erişim tarihi hepsinde 2026-12-20. "(özet)" = bilgi arama motoru özetinden, sayfa doğrudan okunamadı.

İç kaynaklar: `components/tarih/Film.tsx`, `Chrome.tsx`, `Stage.tsx`, `rects.ts`, `film.css`; `lib/tarih/film.ts`,
`timeline.ts`, `atlas.ts`; `docs/MOTION.md`; `docs/tarih-3b/arastirma/01`, `02`, `03`, `04`, `11` (birinci elden).

1. FlowingData, "What happened at Notre-Dame" (2019) — https://flowingdata.com/2019/04/17/what-happened-at-notre-dame — NYT'nin 24 saatte yayımladığı döndürülebilir 3B model (özet).
2. Online Graphics / Malofiej listesi (iguacel) — https://iguacel.github.io/malofiej/ — NYT Notre-Dame: Malofiej altın, SND Best in Show, tarayıcıda gerçek zamanlı WebGL (özet). Ayrıca Archinect, "How Notre-Dame was almost totally lost" — https://archinect.com/news/article/150146656/how-notre-dame-was-almost-totally-lost (özet).
3. NYT R&D, three-story-controls — https://github.com/nytimes/three-story-controls — CameraRig, ScrollControls, StoryPointControls, kamera kaydedici; Apache-2.0 (okundu).
4. Archinect, "The New York Times R&D team dives into photogrammetry" — https://archinect.com/news/article/150209146/the-new-york-times-r-d-team-dives-into-photogrammetry — iki açık kaynak kütüphane, kaydırmaya bağlı glTF kamera yolu demosu (özet).
5. Khurana, Patanjali, Bartzokas, "Spatial storytelling in the Newsroom: Reconstructing news events in 3D", SIGGRAPH 2024 Talks, DOI 10.1145/3641233.3664727 — https://history.siggraph.org/?p=160714 — bilgisayarlı görü, mekânsal ses, 3D Tiles (özet).
6. Webby Awards, Washington Post "A Cicada's Life" — https://www.webbyawards.com/crafted-with-code/a-cicadas-life/ — three.js + React Three Fiber (özet).
7. Storybench, WaPo sürücüsüz araç 3B yapım röportajı — https://www.storybench.org/?p=11616 — Invision + three.js (özet).
8. Getty, "Take a Journey to Ancient Persia with Persepolis Reimagined" — https://getty.edu/news/take-a-journey-to-ancient-persia-with-persepolis-reimagined — tarihçi + yaratıcı + teknoloji işbirliği, UCLA (özet).
9. Awwwards, "Case study: Getty Persepolis Reimagined" — https://awwwards.com/case-study-getty-persepolis-reimagined.html ; Dutch Digital Design — https://www.dutchdigital.design/cases/persepolis-reimagined — Clarisse ana sahne, WebGL 2, video + canlı WebGL geçişleri, kaydırmayla Milletler Kapısı'na ilerleyiş (özet).
10. Awwwards Annual Awards 2022, Developer Site of the Year — https://www.awwwards.com/annual-awards-2022/developer-site-of-the-year ; Jing Daily — https://jingdailyculture.com/getty-museum-persia-digital-phygital-experience/ — mobilde başarım, altı yer (özet).
11. Immersive Garden proje sayfası, Chartogne-Taillet — https://immersive-g.com/projects/chartogne-taillet-1 ; https://www.awwwards.com/sites/chartogne-taillet — elle çizilmiş harita, suluboya, parsel parsel tarih (özet).
12. Mapbox, storytelling şablonu — https://github.com/mapbox/storytelling — bölüm reçetesi (center/zoom/pitch/bearing, flyTo/easeTo/jumpTo, onChapterEnter opaklık), scrollama, BSD-3 (okundu).
13. Google Maps Platform, "3D Storytelling getting started" — https://developers.google.com/maps/architecture/3d-storytelling-getting-started — gazeteciler için bölümler, kamera, JSON (özet).
14. Google, "Work with a 3D Tiles renderer" — https://developers.google.com/maps/documentation/tile/use-renderer ; Cesium, Photorealistic 3D Tiles — https://cesium.com/learn/cesiumjs-learn/cesiumjs-photorealistic-3d-tiles/ — atıf zorunluluğu (özet).
15. Theatre.js deposu — https://github.com/theatre-js/theatre — core Apache-2.0, studio AGPL-3.0, 1.0 kapalı depoda (okundu).
16. yomotsu/camera-controls — https://github.com/yomotsu/camera-controls — yumuşak geçişler, fitToBox, sınırlar, dokunma eylemleri, MIT (okundu).
17. van Wijk & Nuij, "Smooth and efficient zooming and panning", InfoVis 2003 — https://www.win.tue.nl/~vanwijk/zoompan.pdf ; Mapbox flyTo seçenekleri — https://docs.mapbox.com/mapbox-gl-js/example/flyto-options/ — flyTo bu yöntemi uygular; başta/sonda yumuşaklık sınırı (Reach & North 2019 eleştirisi, özet).
18. GSAP ScrollTrigger belgesi — https://gsap.com/docs/v3/Plugins/ScrollTrigger/ — `scrub` sayısı, `snap: 'labels'`, `normalizeScroll`, `ignoreMobileResize` varsayılanı (özet).
19. three.js r187 `OrbitControls.js`, `MapControls.js` — https://github.com/mrdoob/three.js/tree/r187/examples/jsm/controls — `keys` (oklar), `min/maxTargetRadius`, MapControls tek parmak kaydırma (kaynak kodu okundu).
20. Schindler & Dellaert, 4D Cities (CVPR 2007, 2010) — https://dellaert.github.io/files/Schindler07cvpr.pdf ; https://4d-cities.cc.gatech.edu/atlanta/ — yapı başına var olma aralığı, 200+ görüntüde elle köşe eşleme (özet + proje sayfası özeti).
21. "Dynamically viewing how buildings changed over time" (Int. J. Digital Earth, 2012), DOI 10.1080/17538947.2012.739662 — https://informahealthcare.com/doi/abs/10.1080/17538947.2012.739662 — her geometriye yapım/yıkım yılı (özet). TU Dresden HistStadt4D — https://tu-dresden.de/codip/projekte/projektoverview/HistStadt4D (özet).
22. Uni Jena, "A city stroll through time and space" (4D-Browser) — https://lichtgedanken.uni-jena.de/en/2497/a-city-stroll-through-time-and-space ; ISPRS Archives XLVIII-M-9-2025, modüler 4D web çerçevesi — https://isprs-archives.copernicus.org/articles/XLVIII-M-9-2025/1043/2025/ — zaman kaydırıcısıyla yapıların görünüp kaybolması (özet).
23. MapTiler, "TimeMachine Atlas: history of Europe on the map with a timeline" (2018) — https://www.maptiler.com/blog/2018/10/timemachine-atlas.html — Venedik, 1000 yıl, 3B yapılar ve süre bilgisi (özet).
24. CSS-Tricks, Apple AirPods Pro kaydırma animasyonu — https://css-tricks.com/?p=308477 ; GSAP forumu görüntü dizisi konusu — https://gsap.com/community/forums/topic/25188-airpods-image-sequence-animation-using-scrolltrigger/ (özet).
25. Mapbox, "Boston Coastlines" — https://docs.mapbox.com/resources/demos-and-projects/boston-coastlines ; ICC 2015, "Visualizing Land Reclamation in Hong Kong" — https://icaci.org/files/documents/ICC_proceedings/ICC2015/papers/10/691.html ; Google Maps Blog, Timelapse — https://maps.googleblog.com/2013/05/a-picture-of-earth-through-time.html (özet).
26. Chrome for Developers, "How NRK uses scroll-driven animations" — https://developer.chrome.com/blog/nrk-casestudy — hareket azaltmada içerik eksiksiz (özet).
27. scrollama — https://github.com/russellsamora/scrollama — IntersectionObserver, `offset`, `progress`, yapışkan görsel kalıbı, vh uyarısı, MIT (okundu).
28. The Pudding, "Responsive scrollytelling best practices" — https://pudding.cool/process/responsive-scrollytelling/ ; "Scrollytelling sticky" — https://pudding.cool/process/scrollytelling-sticky/ — telefonda az adım, yana kaydırmaya karşı görüş (özet).
29. OpenNews Source, "How we made 3D Tour de France" — https://source.opennews.org/articles/how-we-made-3d-tour-de-france/ ; "How we made Rewind: Red Planet" — https://source.opennews.org/articles/how-we-made-rewind-red-planet/ ; Codrops, "Building a Scroll-Driven 3D Gallery Using a Blender Camera Path" (Tem 2026) — https://tympanus.net/codrops/2026/07/07/building-a-scroll-driven-3d-gallery-using-a-blender-camera-path-with-three-js-and-gsap/ (özet).
30. web.dev, "Animation and motion" — https://web.dev/learn/accessibility/motion ; WebKit, "Responsive Design for Motion" — https://webkit.org/blog/7551/responsive-design-for-motion/ ; Mapbox GL JS sorun #8288 — https://github.com/mapbox/mapbox-gl-js/issues/8288 ; MDN prefers-reduced-motion (özet).
31. Museum of London, "Great Fire 350" — https://museumoflondon.org.uk/discover/great-fire-350 — gün gün yayılma, 17. yy haritası, bugünkü harita anahtarı (özet).
32. InfoQ, "Firefox 159 scroll animations" (Ara 2026) — https://infoq.com/news/2026/12/firefox-159-scroll-animations ; WebKit, "WebKit Features in Safari 26.0" — https://webkit.org/blog/17333/webkit-features-in-safari-26-0/ (özet; Firefox iddiası tek kaynak).
33. W3C, Understanding WCAG 2.2 SC 2.5.7 Dragging Movements — https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements ; SC 2.5.1 — https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures ; F108, G219 (özet; harita örneği belgede).
34. Chrome for Developers, Modern Web Guidance: Scrollytelling — https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/scrollytelling ; "Scroll-triggered animations" (Chrome 145) — https://developer.chrome.com/blog/scroll-triggered-animations (özet).
35. Google Maps JS, Cooperative Gesture Handling — https://developers.google.com/maps/documentation/javascript/examples/interaction-cooperative (özet).
36. MapLibre GL JS, Cooperative gestures — https://maplibre.org/maplibre-gl-js/docs/examples/cooperative-gestures/ ; Mapbox — https://docs.mapbox.com/mapbox-gl-js/example/cooperative-gestures (özet).
37. Codrops, "Implementing a Dissolve Effect with Shaders and Particles in Three.js" (Şub 2025) — https://tympanus.net/codrops/2025/02/17/implementing-a-dissolve-effect-with-shaders-and-particles-in-three-js/ — gürültü eşiği, `uProgress`/`uEdge`, seçici bloom (özet).
38. Babylon.js, "Accessibility Scene Tree for Screen Readers" — https://doc.babylonjs.com/toolsAndResources/accessibility/screenReaders (ayna: https://documentation-epx38z8s4-babylonjs.vercel.app/toolsAndResources/accessibility/screenReaders) ; npm `@babylonjs/accessibility` 9.40.0, 14 Ara 2026, Apache-2.0 (özet + npm kaydı).
39. Turk & O'Brien, "Shape Transformation Using Variational Implicit Functions" — https://faculty.cc.gatech.edu/~turk/my_papers/schange.pdf ; Bournemouth Ü., SDF ile 2B biçim dönüşümü — https://eprints.bournemouth.ac.uk/33366/1/Morphing_SIIMS_124158_VA.pdf (özet).
40. DEV Community, "Morphing geometric shapes with SDF in GLSL" — https://dev.to/den4ic/morphing-geometric-shapes-with-sdf-in-glsl-fragment-shaders-and-visualization-in-jetpack-compose-5db8 ; gamedev.net ShaderLab "smooth SDF blending" — https://gamedev.net/shaderlab/28-smooth-sdf-blending/ (özet).
41. three.js r187 `CatmullRomCurve3.js`, `Curve.js` — https://github.com/mrdoob/three.js/blob/r187/src/extras/curves/CatmullRomCurve3.js — varsayılan `centripetal`, `getPointAt` yay uzunluğu (kaynak kodu okundu).
42. npm kayıtları (registry.npmjs.org, okundu): gsap 3.15.1 (2026-11-04, Standard no-charge), three 0.187.0 (2026-10-30, MIT), camera-controls 3.1.2 (2025-11-17, MIT), three-story-controls 1.0.6 (2022-05-12, Apache-2.0), @theatre/core 0.7.2 (2024-05-19, Apache-2.0), scrollama 3.2.0 (2022-06-17, MIT), lenis 1.3.32 (2026-12-18, MIT), @react-three/a11y 3.0.0 (2022-05-15, MIT), a3model 1.0.8 (2025-02-12, MIT), maplibre-gl 6.23.0 (2026-12-18, BSD-3), 3d-tiles-renderer 0.5.5 (2026-12-15, Apache-2.0).
43. pmndrs/react-three-a11y — https://github.com/pmndrs/react-three-a11y (okundu) ; three.js forumu, "Accessibility for 3D websites" (Eyl 2025) — https://discourse.threejs.org/t/accessibility-for-3d-websites/87092 (özet) ; SitePoint, "Scrolljacking and Accessibility" — https://www.sitepoint.com/scrolljacking-accessibility/ — NVDA ile klavye sırası ve odak sorunları (özet).
44. Erişilebilirlik araştırmaları: Zong vd., "Rich Screen Reader Experiences for Accessible Data Visualization" (EuroVis 2022) — https://ar5iv.labs.arxiv.org/html/2205.04917 ; Piçarra vd., CHI EA 2023 — https://techandpeople.github.io/downloads/CHI_2023_LBW_Accessible_VEs.pdf ; SceneVR (ASSETS 2025) — https://dub.washington.edu/posts/2025/communityday/kneitmix_assets2025.pdf (özet). BBC Roma canlandırmaları (TV için, web değil): Reading Ü. Virtual Rome — https://research.reading.ac.uk/virtualrome/about/ (özet).
