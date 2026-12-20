# 07 — Prosedürel şehir: tarihî İstanbul'u kuralla üretmek
2026-12-19 · araştırma süresi ~1 saat 15 dk (web + deney) · 41 kaynak

> **Okurken:** "Prosedürel" = elle tek tek modellemek yerine, kuralları (ör. "ev 5–9 m genişlikte, 1–3 kat, kırma
> çatı") yazıp binlerce yapıyı bilgisayara ürettirmek. "Tohum" (seed) = aynı sayıyı verince hep aynı şehri üreten
> başlangıç değeri. "InstancedMesh" = aynı şeklin binlerce kopyasını tek çizim komutuyla ekrana basan three.js nesnesi.
>
> **Çalışma koşulu notu:** Bu oturumda WebFetch çoğu siteye kapalıydı (arxiv.org, threejs.org, sidefx.com, esri.com,
> allmaps.org, itch.io, dergipark/metu PDF'leri). Bu sitelerdeki bilgiler **arama motoru özetlerinden** alındı ve
> kaynaklar listesinde "(özet)" diye işaretlendi; GitHub sayfaları ve three.js kaynak kodu doğrudan okundu. Oturumun web
> arama kotası da araştırmanın sonunda doldu; bu yüzden birkaç başlık (Houdini Labs araç listesi, CityEngine'in tarihî
> örnekleri) eksik kaldı. Bunlar "Açık kalanlar"da.

## Kısaca

1. **Bizim ölçeğimizde şehri tarayıcıda, tohumla üretmek rahatça mümkün.** Deneyde 10.000 Osmanlı evi (gövde +
   cumba + kırma çatı) Node'da **~45–65 ms**'de üretildi; toplam **~225 bin üçgen**, yalnız **5 çizim çağrısı**.
   Aynı şehri hazır model (birleşik geometri) olarak göndermek **6,9 MB**, "parsel listesi" olarak göndermek **~78 KB**.
2. **Asıl zor iş kod değil, veri:** evlerin *nereye* konacağı. Bunun için eski haritaları (Kauffer 1786, Alman
   Mavileri 1913–14, Pervititch 1922–45) **georeferanslamak** (bugünkü koordinatlara oturtmak) ve ada/bina izlerini
   çıkarmak gerekiyor. **Allmaps** bunun için bulunabilecek en iyi ücretsiz araç: tarayıcıda çalışıyor, açık kaynak,
   ürettiği veri CC0, komut satırı aracı izlediğimiz çizimleri doğrudan GeoJSON'a çeviriyor.
3. **Bilmediğimiz bir şey:** three.js **r186'dan beri** (sitede r187 var) `examples/jsm/generators/` altında resmî
   prosedürel üreteçler geliyor: `CityGenerator`, `TerrainGenerator`, `ForestGenerator`, `TreeGenerator` ve
   `city/` altında `PersonGenerator`, `CarGenerator`, `InstancedMeshGenerator`… Modern New York temalı, ama
   desenleri (tohumla belirlenen çeşitlilik, köşe başına gömülü `partId` ile tek malzemede bölge boyama, uzak görünüm
   için kutu vekiller) tam bizim ihtiyacımız. Bunlar TSL/`WebGPURenderer` malzemesi kullanıyor.
4. **Büyük masaüstü araçları (CityEngine, Houdini) bize şart değil.** CityEngine'in kalıcı lisans satışı 2025'te
   durduruldu (yalnız abonelik); Houdini Indie yıllık ~269–299 $. CGA kurallarını Python'dan çalıştıran **PyPRT**
   kişisel/ticari olmayan kullanımda ücretsiz, ama "web hizmeti/yeniden dağıtım yasak" maddesi var. B yolunda
   (sinematik video) değerlendirilebilir; A yolunda gereksiz.
5. **Blender tarafı ücretsiz ve güçlü:** Blosm (OSM'den bina, ücretsiz temel sürüm, GPL), buildify (ücretsiz
   Geometry Nodes bina kütüphanesi), Building Tools (MIT). B'deki ön-render uçuşlar için iyi; ama Osmanlı ahşap evi
   için hazır stil yok, kendimiz yazacağız.
6. **Yapay zekâyla şehir üretimi (2024–2026) hızlı ilerliyor ama hepsi modern şehir ve araştırma olgunluğunda.**
   CityDreamer4D (kodu açık), CityX, CityGenAgent (Şubat 2026), MajutsuCity, Yo'City, DeepMind'ın "Building New York
   City with Agents" (Aralık 2026). Tarihî İstanbul için doğrudan kullanılamaz; ama son makaledeki fikir — **kod yazan
   ajanın kaynaklardan yapı programı üretmesi** — simge yapılar için bizim yöntemimize çok yakın.
7. **Watabou, Townscaper/WFC gibi "oyuncak" üreteçler tarihî veri değil, ilham.** Watabou'nun açık kaynağı eski ve
   GPL-3; WFC çatı/cephe çeşitliliği için işe yarar, şehir planı için yaramaz.
8. **Bizans için bina izi yok.** 1453 öncesi konut dokusu hiçbir haritada ev ev görünmüyor; ada içi doldurma
   tamamen kuralla ve **"temsilî"** etiketiyle yapılmalı (bkz. 16). Osmanlı'nın son dönemi için ise Pervititch
   haritaları her binanın **kat sayısını ve malzemesini** veriyor: kural yerine veri.

## Bulgular

### 1. Araçlar: kim ne yapar, bize ne kadar uyar

| Araç | Ne | Lisans / fiyat (erişim 2026-12-19) | Çıktı | Bize uyum |
|---|---|---|---|---|
| **Esri CityEngine** | CGA dilinde kural yazılan, endüstri standardı şehir üreteci | Tek kullanıcı ve eşzamanlı **kalıcı lisans satışı durduruldu** (Esri, Haziran 2025); bakım teklifleri 30 Kasım 2026'ya dek. Fiyat: üçüncü taraf kaynaklar ~2.000–2.700 $/yıl diyor, **resmî fiyat bulunamadı → teklif gerekir**. "ArcGIS for Personal Use"a dahil mi: **doğrulanmadı** (Mart 2026 forum sorusu yanıtsız göründü) | FBX, OBJ, glTF vb. (kesin liste doğrulanmadı) | Düşük. Pahalı, Windows/Linux masaüstü, öğrenme eğrisi. |
| **CityEngine SDK / PRT** | CGA kurallarını çalıştıran motor (kütüphane) | Kişisel, eğitim, ticari olmayan kullanım ücretsiz; ticari kullanım için CityEngine lisansı gerekir; "yeniden dağıtım ve web hizmeti, açıkça izin verilmedikçe yasak". Son sürüm v3.5.12540, 2026-11-11 (CityEngine 2026.1) | Kodlayıcılara bağlı | Orta-düşük: lisans maddesi tarayıcıda çalıştırmayı dışlıyor; **önceden üretip glTF dışa aktarmak** gri bölge (hukuki görüş değil, bkz. 17). |
| **PyPRT** | PRT'nin Python bağlaması; CGA'yı CityEngine'siz çalıştırır | Aynı SDK şartları; sarmalayıcı kodu Apache-2.0 | 3B dosya | B için ilginç: CGA'nın olgun kural dili + Python hattı. |
| **CityEngine for Houdini (eski adı Palladio)** | CGA'yı Houdini içinde çalıştırır | Aynı SDK şartları; Houdini 20.0/20.5/21.0; v2.3.0, 17 Ara 2025 | Houdini | Yalnız Houdini seçilirse. |
| **SideFX Houdini** (+ SideFX Labs) | Düğüm tabanlı prosedürel üretim; Labs yüzlerce hazır araç | Indie: **269 $ (eski) / 299 $ (Houdini 21 sonrası) yıllık**, yıllık geliri <100 bin $ olanlar — kaynaklar çelişiyor, resmî sayfa bu oturumda açılamadı. Labs araçlarının listesi/lisansı **doğrulanmadı** | Her şey | B için en güçlüsü ama öğrenmesi en zoru. Bizim için gereksiz pahalı karmaşıklık. |
| **Blender Geometry Nodes** | Blender'ın yerleşik düğüm sistemi | Ücretsiz (GPL) | glTF, video | **B'nin omurgası** (ön-render + glTF pişirme). |
| **Blosm** (eski blender-osm) | OSM bina/arazi/Google 3D Tiles içe aktarma | Kod **GPL**; temel sürüm ücretsiz (0 $+), Pro ücretli (eski fiyat 17,80 $, doğrulanmadı) | Blender sahnesi | Cumhuriyet dönemi (05) ve bugünkü İstanbul için iyi; tarihî dönem için yalnız "ayak izinden çatı" kısmı yararlı. |
| **buildify** (Pavel Oliva) | Ücretsiz modüler Geometry Nodes bina kütüphanesi; blender-osm ile çalışır | Ücretsiz (bağış); **lisans metni bulunamadı** | Blender | Fikir/başlangıç; Blender 3.2 için yapılmış, güncelliği belirsiz. |
| **Building Tools** (ranjian0) | Tek bina dış cephe modelleme eklentisi | MIT (aggregator; LICENSE dosyası görülmedi); son itme 2025-01-28 | Blender | Simge yapı değil, tek tek ev denemesi için. |
| **SceneCity / iCity / Urbanify / ProCity / UCG** | Ücretli Blender şehir eklentileri | SceneCity Gumroad 39 $ (indirimli 19,50 $, tarih yok); iCity 75 $ (2024); Urbanify 25–99 $, **Blender 5.2+** | Blender | Modern şehir odaklı; bize uymaz. "Geometry Nodes medieval city generator" (80.lv) Orta Çağ Avrupa'sı. |
| **OSM2World** | OSM verisinden 3B model | GitHub'da **MIT** yazıyor (eski site LGPL diyordu); glTF/glb, OBJ, POV-Ray, **3D Tiles**; Java kütüphanesi ve **tarayıcıda JS modülü** | glTF, 3D Tiles | 05 (bugünkü İstanbul) için güçlü aday. |
| **Streets GL** | OSM'yi tarayıcıda canlı çizen WebGL2 motoru | MIT; OSM wiki "bakımsız" diyor, son güncelleme 2023–2024 | Canlı | Görsel ilham; kullanılmaz. |
| **Infinigen / Infinigen Indoors** (Princeton) | Blender tabanlı fotogerçekçi doğa ve iç mekân üreteci | BSD-3; yalnız NVIDIA/CUDA, Windows deneysel | Blender | **Şehir modülü yok** (bulunamadı). C yolunda iç mekân (ör. bir han odası) için uzak bir seçenek. |
| **Watabou MFCG** | Tarayıcıda Orta Çağ şehri haritası; GeoJSON dışa aktarım (0.7.3'ten beri "resmî" biçim) | Açık kaynağı (TownGeneratorOS, Haxe) **GPL-3** ve eski (su, arayüz yok). **Çıktı kullanım hakları bulunamadı** | PNG, SVG, JSON/GeoJSON | Tarihî veri değil. Kullanırsak yalnız ilham. |
| **ProbableTrain MapGenerator** | Tensör alanıyla (Chen 2008) sokak ağı üreten TypeScript aracı | LGPL-3.0; 1,5 bin yıldız | PNG, SVG, STL | Eğri sokak ağı *üretmek* için güzel; ama biz ağı **haritadan alacağız**. |
| **Realmforge** (yeni) | three.js + TypeScript prosedürel Orta Çağ dünyası: kaleler, 7 şehir, ev kitleri, ordular | GPL-3.0; 0 yıldız, 25 commit | Kaynak | İlham; GPL kodu kopyalanmamalı. "Şehri dilimleyerek (sliced) üretme" ve "uzak LOD" notları yerinde. |
| **Haven** (yeni) | three.js'te tamamen kodla üretilmiş Orta Çağ vadisi: ~150 ahşap evli surlu kasaba, 700 bin örneklenmiş çimen, PWA | **Lisans yok** (kullanılamaz) | Kaynak | Fikir: CI'da başsız Chromium ile kare süresi bütçesi denetimi (bkz. 14). |
| **three.js `generators/`** (r186+) | Resmî şehir/arazi/orman/ağaç/insan/araç üreteçleri | MIT (three.js) | three.js nesneleri | **Desen kaynağı olarak en değerlisi** (aşağıda). |

### 2. three.js'in kendi şehir üreteci (yerel kaynak koddan okundu)

Sitede kurulu sürüm (r187) `node_modules/three/examples/jsm/generators/` altında şunları içeriyor (toplam ~5.800
satır): `CityGenerator.js`, `TerrainGenerator.js`, `ForestGenerator.js`, `TreeGenerator.js`, `city/SkyscraperGenerator.js`,
`SidewalkGenerator`, `StreetlightGenerator`, `StreetTreeGenerator`, `CarGenerator`, `PersonGenerator`, `BenchGenerator`…

Bize öğrettikleri:

| Desen | Nasıl | Bizde karşılığı |
|---|---|---|
| Tohumla belirlenen çeşitlilik | `new CityGenerator({ seed: 1 })`; her kule kendi tohumunu alır | Her ada/mahalle bir tohum; aynı tohum → aynı şehir (deneyde doğrulandı) |
| Tek malzeme, çok bölge | Geometriye köşe başına `partId` gömülür; TSL malzemesi bölgeye göre renk/doku seçer | Duvar / cumba / pencere / çatı kiremidi tek malzemede |
| Örnek başına küçük tohum özniteliği | `PersonGenerator` her figüre bir "seed" verir; ten, saç, giysi gölgelendiricide hash ile seçilir | Ev rengi, pencere düzeni, çatı rengi gölgelendiricide; JS'te ek iş yok |
| Paylaşılan örnekleme altyapısı | `InstancedMeshGenerator`: tek geometri + tek malzeme + yerleşim listesi | Kalabalık (12), gemiler, ağaçlar, mezar taşları… |
| Vekil (proxy) | `buildProxy()`: her kule için düz kutu, ışık/uzak görünüm için | Uzak mahalleler için "kutu + çatı" LOD'u |

Kısıt: malzemeler `MeshStandardNodeMaterial` (TSL) → `WebGPURenderer` ister (o da WebGPU yoksa WebGL2'ye düşer).
Hangi çiziciyi seçeceğimiz 06'nın kararı. Geometri kısmı (`mergeGeometries`, `LoftGeometry`) çiziciden bağımsız.

### 3. Sokak ağı üretimi: klasik yöntemler

| Yöntem | Kaynak | Özü | Bize |
|---|---|---|---|
| L-sistemi ile yol büyütme | Parish & Müller, SIGGRAPH 2001 | Nüfus ve arazi haritasından yolları "büyütür"; ızgara/ışınsal kalıplar | Haritası olmayan dönemde (Byzantion, erken Konstantinopolis) ikincil sokakları doldurmak için |
| Tensör alanı | Chen, Esch, Wonka, Müller, Zhang, SIGGRAPH 2008 | Kullanıcı bir "yön alanı" çizer, sokaklar alan çizgilerini izler; elle düzenlenebilir | Kıyıya ve topoğrafyaya uyan eğri sokaklar; MapGenerator bunun TS uygulaması |
| Tensör alanı + kentsel tasarım (2026) | "From Sketch to Design", arXiv 2611.11561 (özet) | MapGenerator'ı ön-tasarım hattına bağlıyor | Yöntemin hâlâ yaşadığını gösterir |
| WFC / Model Synthesis | mxgmn/WaveFunctionCollapse; Townscaper (Stålberg) | Komşuluk kurallarına uyan karo dizilimi; düzensiz ızgarada organik kasaba | Çatı birleşimleri, cephe dizilimi gibi **yerel** çeşitlilik için; şehir planı için değil |

WFC kütüphaneleri (JS): `ndwfc` (2B/3B/ND, worker destekli), `three-wfc` (yapım aşamasında),
`wavefunctioncollapse` (mxgmn portu, 2B). Sınır: çelişkiye düşebilir, temel algoritmada geri izleme yok.

**Önemli tespit:** Bizim için sokak ağını *üretmek* ikincil. Osmanlı dönemleri için ağ haritalarda var (Kauffer,
Alman Mavileri); Bizans için ana eksenler (Mese, forumlar, surlar) kaynaklardan biliniyor (03). Prosedürel üretim
asıl **ada içini doldurmakta** gerekli.

### 4. Eski haritadan bina izine

| Adım | Araç | Durum / lisans | Not |
|---|---|---|---|
| Georeferans (haritayı koordinata oturtma) | **Allmaps** | Paketler/işçiler **MIT**, uygulamalar GPL-3 (CLI ve ana sayfa MIT), veri **CC0**. NLnet destekli; TU Delft; IIIF ortaklığıyla tüzel kişiliğe geçiyor | Aşağıda ayrıntılı |
| | QGIS Georeferencer | Açık kaynak, masaüstü | Klasik yol; GeoTIFF üretir |
| Bina/ada bölütleme | **MapSAM** (Segment Anything uyarlaması) | MIT; 10 örnekle bile uyum iddiası; NVIDIA/CUDA ister; eğitilmiş ağırlık paylaşılmamış | Alman Mavileri gibi renkli, temiz haritalarda denenmeye değer |
| | **MapSAM2** (SAM2, Ekim 2025) | Makale; harita zaman serilerini "video" gibi işler, binaları dönemler arası **eşleştirir** | Kauffer → Alman Mavileri → Pervititch arasında "bu bina hâlâ duruyor mu" sorusuna aday |
| | Fransa tarihî kentsel iz haritası (arXiv 2510.02097) | Çift U-Net, 1925–50 Scan Histo, 941 pafta | Ulusal ölçekte işlediğini gösteriyor |
| | NYPL Map Vectorizer + Building Inspector | MIT; eski (OpenCV + R + GIMP); Building Inspector 2019'da emekli | Fikir: makine çıkarsın, insanlar onaylasın |
| Yazı okuma | **mapKurator** (Minnesota) | Rumsey koleksiyonunda 60 bin harita; veri kartı CC BY-NC; yalnız İngilizce örnek | Osmanlıca/Rumca/Fransızca etiketlerde **doğrulanmadı** |
| | Strabo (USC) | Eski; küçük yazıları kaçırıyor | Önerilmez |

#### Allmaps: neden özellikle önemli

- **Ne:** IIIF (müzelerin görüntü paylaşım standardı) üzerinden yayımlanan harita taramalarını tarayıcıda
  georeferanslar ve **türev dosya üretmeden** (GeoTIFF/karo yok) WebGL ile anında büker. Georeferans bilgisi W3C Web
  Annotation tabanlı "Georeference Annotation" olarak saklanır (IIIF resmî uzantısı, Mayıs 2023).
- **Paketler:** `@allmaps/transform` yedi dönüşüm: `straight`, `helmert`, `polynomial` (1–3. derece),
  **`thinPlateSpline`** ("lastik levha": el çizimi, ölçeksiz eski haritalar için en uygunu), `projective`. Üstelik
  **bozulma ölçüleri** veriyor (`log2sigma` alan, `twoOmega` açı bozulması): bir haritanın ne kadar "yamuk" olduğunu
  sayıyla gösterir — tarihsel dürüstlük katmanı (16) için hazır veri.
- **CLI:** `allmaps transform svg -a <annotation>` → **taramanın piksel düzleminde çizilmiş SVG'yi GeoJSON'a çevirir.**
  Yani bir ada/bina izini eski haritanın kendi resmi üzerinde çizer, tek komutla bugünkü koordinatlara taşırız.
  `allmaps script geotiff` GDAL betiğiyle bulut-optimize GeoTIFF üretir.
- **Eklentiler:** MapLibre, OpenLayers, Leaflet.
- **İstanbul için:** Allmaps'te İstanbul haritası olup olmadığı **doğrulanamadı** (site bu oturumda açılmadı).
  Stanford'da georeferanslı, kamu malı 1919 War Office İstanbul haritası var (05 için).
- **Bize ne yarar:** (1) Kauffer/Alman Mavileri/Pervititch'i hizalamak, (2) izleri GeoJSON'a almak, (3) belki eski
  haritayı 3B maketin **zemin dokusu** olarak sermek (`@allmaps/render` ile; three.js'e aktarımı denenmedi).

### 5. Dönem stiline göre ev üretimi: parametreler

Aşağıdaki değerler **kural tablosunun ilk taslağı**dır. "Kaynaklı" sütunu boşsa değer varsayımdır ve sayfada
"temsilî" sayılmalı. Ölçülü değerler için en iyi kaynaklar: Pervititch (kat ve malzeme), Cephanecigil 1999 İTÜ tezi
(çıkmalar), METU JFA 2018 Tarihî Yarımada ahşap konut çalışması — bu oturumda tam metinleri açılamadı.

**Osmanlı ahşap evi (1453–1923)**

| Parametre | Değer / aralık | Kaynaklı? |
|---|---|---|
| Kat sayısı | 16. yy: çoğunlukla **tek kat**; sonra 2–3 kat; Balat'ta dar cepheli 3–4 kat | istanbultarihi.ist (18. yy evleri), Balat tanımları (özet) |
| Yapım | Kâgir zemin/bodrum + ahşap karkas üst katlar | birçok kaynak (özet) |
| Çıkma / cumba | Üst katlarda sokağa taşan oda/çıkma; konsol, bindirme, eğri ya da düz payandalı; "cumba" terimi 19. yy'dan sonra, oda genişliğinden dar çıkma | Cephanecigil 1999 (özet); Türkçe çalışma (özet). **Derinlik sayısı bulunamadı** (deneyde 0,6–1,0 m varsayım) |
| Çatı | Kırma ya da beşik; eğim **%25–35** (≈14–19°); saçaklı; **alaturka kiremit** | Dergipark makale (özet) |
| 19. yy sonrası | İsviçre/Avusturya dağ evi esinli **dik çatılar** | Yağcı (Dergipark) ve WIT Press IHA16 (özet) |
| Kat yüksekliği | ~3 m | varsayım |
| Parsel cephesi | 5–9 m | varsayım (Pervititch'ten ölçülmeli) |
| Renk | Boyalı ahşap (aşı boyası kırmızı-kahve, hardal, gri), boyasız eskimiş gri | görsel kaynaklar 04/13; varsayım |

**Kurşun kubbe (cami/türbe/hamam)**

| Parametre | Değer | Kaynak |
|---|---|---|
| Kaplama | ~2 mm kurşun levha; ~1 m genişlikte dökme levhalar; tepeye doğru elle daraltılarak kesilir | Cornucopia (Atik Valide, ~15 ton kurşun) (özet) |
| Biçim | Yarım küre kubbe + kasnak + geçiş öğesi (pandantif / Türk üçgeni) | Çağlar, Bor, Vural 2021 (Türk üçgeni parametrik modeli) (özet) |
| Oran | Bizans'ta büyük yarıçap → alçak kasnak eğilimi; "kesin oran değil" | Jabi & Potamianos, Cardiff (özet) |

Kodda: `LatheGeometry` ile kubbe (32 dilim ≈ 1–2 bin üçgen), kasnak için silindir, kurşun için gri-mavi metalik
malzeme + levha dikişleri için gölgelendiricide meridyen çizgileri. Büyük camiler elle/parametrik (08).

**Bizans konutu (330–1453) — büyük ölçüde temsilî**

| Parametre | Değer | Kaynak |
|---|---|---|
| Çok katlı konut | Konstantinopolis'te Roma *insula*'sına benzer çok katlı evler vardı | Ousterhout, Smarthistory (özet) |
| Yapı yasası | Zenon yasası (476–479): ışık, manzara (komşunun deniz manzarasını kapatmama), balkonlar, ana caddelerde dükkân düzeni; Justinianus 531'de tüm imparatorluğa yaydı | Saliou (Austriaca PDF, özet) |
| Mesafe/yükseklik sayıları | "12 ayak", "100 ayak" gibi değerler **doğrulanmadı** | — |
| Orta Bizans konutu | Çok az korunmuş; tipoloji belirsiz | Ousterhout (özet) |
| Çatı | Düşük eğimli kiremit (deneyde 12°) | **varsayım** |
| Malzeme | Tuğla-taş almaşık, ahşap üst kat/balkon | 03'e bak; varsayım |

### 6. Yapay zekâ destekli şehir üretimi (2023–2026) — olgunluk

| Çalışma | Yıl | Ne | Kod | Olgunluk / bize |
|---|---|---|---|---|
| InfiniCity | ICCV 2023 | 2B harita → voksel → nöral çizim | Doğrulanmadı | Araştırma; modern |
| CityDreamer4D | arXiv Oca 2025, TPAMI Ağu 2025 | Sınırsız 4B şehir (statik + trafik) | **Açık** (Ağu–Eyl 2025), PyTorch/CUDA | Araştırma; modern; çıktı nöral, düzenlenebilir mesh değil |
| CityX | 2024 (v4 Ara 2024) | Çok ajanlı LLM, OSM/uydudan **Blender Python betiği** üretir | Proje sayfası var, depo doğrulanmadı | Fikir olarak bize yakın |
| SceneCraft | 2024 | LLM ajanı → Blender kodu | Makalede "henüz yayımlanmadı" | — |
| UrbanWorld | 2024 | Kentsel dünya modeli | — | Modern |
| SynCity | Mar 2025 | Eğitimsiz 3B dünya üretimi | — | — |
| Yo'City | Kas 2025 | Kişiselleştirilmiş sınırsız şehir, öz-eleştiri ile genişleme | — | — |
| MajutsuCity | Kas 2025 | Dil güdümlü, estetiğe uyarlanan, kontrol edilebilir varlık + yerleşim | — | Stil uyarlaması ilginç |
| RAISECity / UrbanWorld2.0 | Kas 2025 | Gerçeğe hizalı şehir ölçeği, Blender işlemleri | — | Aynı arXiv no'su iki başlıkla görünüyor |
| CityGenAgent | Şub 2026 | Doğal dilden "Ada programı" + "Bina programı"; SFT + ödüllerle eğitim | Proje sayfası | Hiyerarşik program fikri bizim kural tablomuzla aynı |
| CityCode | Eki 2026 | Seyrek havadan gözlemden ajan-işletilebilir şehir | — | — |
| **Building New York City with Agents** (Google DeepMind) | Ara 2026 | Kodlama ajanı, harita/sokak/havadan görüntü ve web verisinden **bina başına yapı tanımı** çıkarıp hiyerarşik bina SDK'sıyla cephe programlar; geometrik ve görsel doğrulayıcılarla denetler | Doğrulanmadı | **En ilham verici**: bizim simge yapılar için "Claude kaynaklardan parametrik program yazsın, render'ı gravürle karşılaştırsın" iş akışının akademik karşılığı |

Sonuç: hiçbiri bugün "İstanbul 1453 üret" diyebileceğimiz araç değil; hepsi CUDA/GPU, modern veri ve araştırma kodu.
Değerli olan **yöntem**: kural/program + görsel doğrulama döngüsü.

### 7. Nerede üretilir: tarayıcıda mı, önceden mi?

| | **Tarayıcıda, çalışma anında (tohumla)** | **Önceden (Node/Blender/Python → glTF)** |
|---|---|---|
| İndirme | Çok küçük: parsel listesi ~8 B/ev (10 bin ev ≈ 78 KB) + birkaç KB kural | Büyük: 10 bin evlik birleşik gövde bile 6,9 MB (sıkıştırmasız); Draco/Meshopt ile küçülür (14) |
| İlk açılış | Üretim süresi (deney: masaüstü CPU'da ~50 ms; telefonda birkaç kat yavaş — **ölçülmedi**) → Web Worker'da yapılmalı | Ayrıştırma + GPU'ya yükleme |
| Çeşitlilik / ayrıntı | Gölgelendiricide hash ile sınırsız çeşit; geometri sade kalmalı | Blender'da istediğin kadar ayrıntı, pişmiş ışık (AO) |
| Dönemler arası geçiş | Aynı veriden anında: ev yükselir, yanar, yeniden yapılır (animasyon kolay) | Her dönem ayrı dosya; geçiş animasyonu zor |
| Doğruluk ve denetim | Aynı tohum → aynı şehir; ama "ekranda ne var" kodu çalıştırmadan görülmez | Dosya = kesin çıktı; gözden geçirmek kolay |
| B'ye büyüme | Sınırlı | Doğal (aynı veriden Blender'da sinematik) |

**Öneri: karma.** Aynı kural kodu (TypeScript) hem tarayıcıda hem Node'da çalışsın. Konut dokusu tarayıcıda, Worker'da
üretilsin; simge yapılar önceden hazırlanmış glTF olsun (08/09). Kurallar değişince Node aynı kodla "kontrol görüntüsü"
ve istatistik üretsin (CI'da deterministik parmak izi testi: deneyde aynı tohum her seferinde `1155101384` verdi).

## Bize uygunluk

**A — Yaşayan maket**
- *Yarar:* three.js + kendi küçük üretecimiz (deneydeki gibi) + Allmaps'ten gelen ada çokgenleri. 10 bin ev 225 bin
  üçgen, 5 çizim çağrısı: telefon bütçesine sığar (kesin bütçe 14'te). three.js `generators/` desenleri (partId,
  örnek tohumu, vekil kutular) doğrudan uyarlanabilir. Ücretsiz, lisans temiz (MIT + kendi kodumuz).
- *Yaramaz:* CityEngine/Houdini (pahalı, lisans tarayıcı dağıtımını kısıtlıyor), Watabou (veri değil), yapay zekâ şehir
  üreteçleri (modern, olgun değil), Streets GL (bakımsız).
- *Neden:* A'nın değeri "tarihî haritaya sadık doku + sade, tutarlı stil"; bunu küçük, bizim yazdığımız kural kodu en
  iyi verir.

**B — Gerçekçi canlandırma**
- *Yarar:* Aynı GeoJSON + aynı kurallar Blender'a (Python + Geometry Nodes) aktarılır: daha ayrıntılı ev parçaları
  (pencere, kafes, saçak altı), pişmiş ışık, Cycles ile sinematik uçuş (11). İstenirse PyPRT ile CGA (ticari olmayan
  kullanım şartıyla) ya da Houdini Indie bir aylığına denenir. Blosm Cumhuriyet dönemi/bugün için hazır.
- *Yaramaz:* Ücretli Blender şehir eklentileri (modern, stil uymaz).

**C — Yapay zekâ sokak sahneleri**
- *Yarar:* Prosedürel şehir, C'deki üretilmiş sahnelerin **iskeleti** olur: sokak sahnesi hangi adada, hangi yöne
  bakıyor, evler kaç katlı — tutarlılık sağlar. "Building NYC with Agents" tipi ajan döngüsü (kaynak → program →
  render → karşılaştır) simge yapılar için denenebilir.
- *Yaramaz:* CityDreamer4D vb. doğrudan kullanılamaz (modern eğitim verisi, tarih uydurur).

## Denemeler

**Deney: Node + three.js r187 ile prosedürel mahalle üreticisi (render yok, geometri sayımı)**
- Dosya: `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a07/deney/mahalle.mjs`
  (çalıştır: `node mahalle.mjs <evSayısı> <tohum> <osmanli|bizans>`; `STRICT=1` çakışma reddi, `OVERLAP=1` çakışma ölçümü).
- **Ne yapıyor:** Bozulmuş bir ızgara üzerinde düzensiz 7–11 köşeli "ada" çokgenleri (sokakla çevrili bloklar)
  üretir; her adanın kenarı boyunca sokağa cepheli parseller dizer (Osmanlı mahallesindeki gibi: cephe sokakta, içte
  bahçe); ara sıra boş parsel bırakır. Her ev: gövde (kutu, 1–3 kat × 3 m), 2+ katlı evlerin %55'inde üst katlardan
  sokağa taşan **cumba**, **kırma çatı** (eğim 17° ≈ %30, 0,6 m saçak). Kırma çatıda en-boy oranı değişince eğim
  bozulmasın diye 4 oran "kovası" için 4 ayrı çatı geometrisi var (ölçek hilesinin yan etkisini önleyen ucuz çözüm).
  Bizans stili: beşik çatı 12°, daha az çıkma. Renkler örnek başına (`instanceColor`). Deterministik PRNG (mulberry32).
- **Makine:** Intel Xeon 2,3 GHz (4 çekirdek), Node 22.23.5, three 0.187.0.

| Ölçüm | 1.000 ev | **10.000 ev** | 50.000 ev | 10.000 Bizans |
|---|---|---|---|---|
| Ada sayısı | 47 | 455 | 2.282 | 488 |
| Cumbalı ev | 340 | 3.712 | 18.305 | 1.376 |
| Üretim süresi (yerleşim + örnekleme) | 15 ms | **42–65 ms** (6 koşu) | 142 ms | 43 ms |
| Üçgen | 22 bin | **224.544** | 1,12 milyon | 196.512 |
| Ev başına üçgen | 22,1 | 22,5 | 22,4 | 19,7 |
| Çizim çağrısı | 5 | **5** | 5 | 3 |
| Örnek verisi (GPU'da, indirilmez) | 162 KB | 1,6 MB | 8,2 MB | 1,4 MB |
| Aynı gövdeler birleşik geometri olsa | 0,62 MB / 53 ms | **6,87 MB / ~360 ms** | 34 MB / 1,8 s | 6,87 MB |
| Gönderilecek parsel listesi (8 B/ev) | 8 KB | **78 KB** | 391 KB | 78 KB |
| Kapladığı alan | ~0,55 km | ~1,7 km | ~3,8 km | ~1,8 km |

- **Çakışma:** Basit sürümde köşelerde komşu kenarların evleri üst üste biniyor: kaplanan 1 m hücrelerin **%4,7**'si
  çakışık. `STRICT=1` ile 1 m'lik doluluk ızgarası çakışan evi reddediyor → **%0**, ama yerleşim süresi 10 bin evde
  ~170 ms'ye çıkıyor (saf JS `Set`; tipli dizi ızgarayla kolayca hızlanır). Gerçek uygulamada köşe parselleri ayrı
  kuralla (köşe evi, L plan) çözülmeli.
- **Determinizm:** Aynı tohum (1453) iki ayrı çalıştırmada aynı parmak izini (`1155101384`) verdi.
- **Yorum:** Üretim maliyeti ihmal edilebilir; darboğaz GPU (çizim) ve gölgeler olacak (14'te ölçülecek). Telefonda
  JS'in kaç kat yavaş olacağı **ölçülmedi** (genel kanı 3–5 kat; doğrulanmadı) → yine de 10 bin ev için birkaç yüz
  milisaniye, Worker'da kullanıcı fark etmez. Ev başına ~22 üçgen "maket" görünümü için yeterli; pencere/kafes gibi
  ayrıntılar geometri değil gölgelendirici (partId + UV) ile verilmeli.
- **Eksik bıraktıklarım:** Çizim/kare hızı (14'ün işi), gerçek sokak çokgeni (Allmaps'ten gelecek), köşe parselleri,
  arazi eğimine oturtma (evleri yükselti haritasından örneklemek: `TerrainGenerator.sampleHeight` benzeri).

## Önerilen üretim hattı

### A yolu (ücretsiz, tarayıcıda)

```
Eski harita (IIIF/tarama)
   │  Allmaps Editor ya da QGIS: kontrol noktaları, thinPlateSpline
   ▼
Georeferans (CC0 anotasyon)  ──►  bozulma ölçüsü = "güven" katmanı (16)
   │  QGIS'te elle izleme  ya da  MapSAM/SAM2 ile yarı otomatik (yalnız Alman Mavileri/Pervititch gibi net haritalar)
   │  allmaps transform svg → GeoJSON
   ▼
Dönem GeoJSON'u (her dönem bir dosya)
   • adalar: çokgen + {dönem, yoğunluk, stil, kat aralığı, güven: bilinen/tahmin/temsilî}
   • sokaklar: çizgi (yalnız çizim için)
   • simge yapılar: nokta + glTF kimliği (08)
   │  Node betiği (scripts/tarih/sehir/*): aynı TS kural kodu → doğrulama + istatistik + önizleme PNG
   ▼
Tarayıcı: Web Worker'da tohumla üretim → InstancedMesh (stil başına 3–6 çizim çağrısı)
   + TSL/gölgelendirici cephe ayrıntısı (partId, örnek tohumu) + uzak LOD (kutu vekil)
   + simge yapılar glTF (Meshopt/KTX2, 14)
```

Araç zinciri: **Allmaps (ya da QGIS) → QGIS/elle düzeltme → GeoJSON → kendi TS kural kütüphanemiz (three.js
`generators/` desenleriyle) → three.js InstancedMesh/BatchedMesh**. Yeni bağımlılık gerekmiyor (three zaten var;
`@allmaps/transform` yalnız betik tarafında, MIT).

### B'de nasıl büyür

1. **Aynı GeoJSON, aynı kurallar → Blender.** Kural kodunu Python'a taşımak yerine Node'da "ev listesi JSON"u
   üretip Blender Python ile her evi Geometry Nodes ile ayrıntılı kurmak (pencere, kafes, saçak, kiremit). Böylece A ve
   B'deki şehir **aynı** şehir olur; B yalnız "daha yakın çekim".
2. Sinematik uçuşlar Cycles/EEVEE ile ön-render (11); isteğe bağlı olarak ayrıntılı mahalleler glTF/3D Tiles olarak
   pişirilip yakın plan için akıtılır (14).
3. Kural dili yetmezse: PyPRT (CGA, ticari olmayan şartla) ya da Houdini Indie bir dönem için denenir — **karar
   noktası**, ücretli.
4. Simge yapılar için "ajan + doğrulayıcı" döngüsü (DeepMind 2026 makalesi gibi): kaynak çizimden parametrik program,
   render ↔ gravür karşılaştırması.

## Açık kalanlar / doğrulanamayanlar

- CityEngine'in 2026 fiyatı ve "ArcGIS for Personal Use"a dahil olup olmadığı: **teklif gerekir / doğrulanmadı**.
- Houdini Indie'nin güncel fiyatı (269 $ mı 299 $ mı): resmî sayfa açılamadı, kaynaklar çelişiyor.
- SideFX Labs'ın bina/şehir/OSM araçlarının listesi ve lisansı: **doğrulanmadı** (arama kotası doldu).
- CityEngine'le yapılmış tarihî örnekler (Pompeii, Rome Reborn dolgu yapıları vb.): aranamadı (kota); 02'ye bakılmalı.
- buildify'ın lisans metni; Watabou üreteçlerinin çıktı kullanım hakları: **bulunamadı**.
- Allmaps'te İstanbul haritası var mı; `@allmaps/render`'ın three.js dokusuna aktarılması: **denenmedi**.
- Cumba derinliği, parsel cephe genişliği, Bizans çatı eğimi, Zenon yasasındaki sayısal mesafeler: **ölçülü kaynak
  okunamadı**; tablolarda varsayım olarak işaretli. Cephanecigil 1999 tezi ve METU JFA 2018 tam metni okunmalı.
- mapKurator'ın Osmanlıca/Rumca/Fransızca harita yazılarında başarısı: **doğrulanmadı**.
- Telefon CPU'sunda üretim süresi: **ölçülmedi** (14'teki Chromium CPU kısıtlamalı deneye eklenmeli).
- OSM2World lisansı: GitHub'da MIT, eski sitede LGPL — güncel olan GitHub kabul edildi.

## Kaynaklar

Erişim tarihi hepsi için 2026-12-19. "(özet)" = sayfa bu oturumda açılamadı, bilgi arama motoru özetinden.

1. Esri, Product Sales Update – ArcGIS CityEngine — https://support.esri.com/en-us/knowledge-base/product-sales-update-arcgis-cityengine-000035055 — kalıcı lisans satışının durması, bakım 30 Kas 2026'ya dek (özet)
2. Esri Community, "Does not ArcGIS for Personal Use include…" — https://community.esri.com/t5/arcgis-cityengine-questions/does-not-arcgis-for-personal-use-include/m-p/1690668 — Mart 2026 soru (özet)
3. TrustRadius, ArcGIS CityEngine Pricing — https://www.trustradius.com/products/arcgis-cityengine/pricing — eski fiyatlar (özet; ikincil)
4. Esri/cityengine-sdk (GitHub) — https://github.com/Esri/cityengine-sdk — SDK lisansı, v3.5.12540 (2026-11-11)
5. Esri/pyprt (GitHub) — https://github.com/Esri/pyprt — CGA'yı Python'dan çalıştırma, lisans şartları
6. Esri/palladio (GitHub) — https://github.com/Esri/palladio — CityEngine for Houdini v2.3.0, 17 Ara 2025
7. SideFX, Buy — https://www.sidefx.com/buy — Indie fiyatı (özet; açılamadı)
8. shade.inc, SideFX Houdini Pricing 2026 — https://shade.inc/blog/sidefx-houdini-pricing-2026-fx-core-indie-license-costs — Indie 299 $/yıl (özet; ikincil)
9. toolradar, Houdini pricing — https://toolradar.com/tools/houdini/pricing — Indie 269 $ (özet; ikincil)
10. sideeffects/SideFXLabs (GitHub) — https://github.com/sideeffects/SideFXLabs — Labs deposu (ayrıntı yok)
11. vvoovv/blosm (GitHub) — https://github.com/vvoovv/blosm — GPL, temel/Pro farkı, çatı biçimleri
12. CG Channel, Buildify — https://www.cgchannel.com/2022/07/download-free-blender-3d-building-generator-buildify/ — ücretsiz GN bina kütüphanesi (özet)
13. ranjian0/building_tools (ecosyste.ms) — https://awesome.ecosyste.ms/projects/github.com%2Franjian0%2Fbuilding_tools — MIT, son itme 2025-01-28 (özet)
14. SceneCity (Gumroad) — https://couturier-arnaud.gumroad.com/l/scenecity — fiyat ve lisans (özet)
15. Urbanify (Superhive) — https://superhivemarket.com/products/city-generator-for-blender-procedural — Blender 5.2+ (özet)
16. tordanik/OSM2World (GitHub) — https://github.com/tordanik/OSM2World — MIT, glTF/3D Tiles, JS modülü
17. OSM Wiki, Streets GL — https://wiki.openstreetmap.org/wiki/Streets_GL — MIT, bakımsız (özet)
18. CG Channel, Infinigen Indoors (Haziran 2025) — https://www.cgchannel.com/2025/06/open-source-tool-infinigen-indoors-generates-procedural-3d-interiors/ — BSD-3, CUDA (özet)
19. watabou/TownGeneratorOS (GitHub) — https://github.com/watabou/TownGeneratorOS — GPL-3, eski sürüm uyarısı
20. watabou MFCG 0.7.3 devlog — https://watabou.itch.io/medieval-fantasy-city-generator/devlog/112574/073-bug-fixes-geojson-export — GeoJSON dışa aktarım (özet)
21. ProbableTrain/MapGenerator (GitHub) — https://github.com/ProbableTrain/MapGenerator — tensör alanıyla sokak ağı, LGPL-3.0
22. Parish & Müller, Procedural Modeling of Cities, SIGGRAPH 2001 — https://history.siggraph.org/?p=116923 — L-sistemi yol ağı (özet)
23. Chen vd., Interactive Procedural Street Modeling, SIGGRAPH 2008 — https://www.sci.utah.edu/~chengu/street_sig08/street_project.htm — tensör alanı (özet)
24. "From Sketch to Design", arXiv 2611.11561 — https://arxiv.org/pdf/2611.11561 — MapGenerator'ın 2026 kullanımı (özet)
25. mxgmn/WaveFunctionCollapse README — https://raw.githubusercontent.com/mxgmn/WaveFunctionCollapse/master/README.md — WFC, Townscaper/Bad North kullanımları, sınırlar
26. Game Developer, How Townscaper works — https://www.gamedeveloper.com/game-platforms/how-townscaper-works-a-story-four-games-in-the-making — düzensiz ızgara + WFC (özet)
27. LingDong-/ndwfc (GitHub) — https://github.com/LingDong-/ndwfc — 2B/3B/ND WFC, worker (özet)
28. bujosa/realmforge (GitHub) — https://github.com/bujosa/realmforge — three.js Orta Çağ dünya kütüphanesi, GPL-3
29. Greiye/Haven (GitHub) — https://github.com/Greiye/Haven — kodla üretilmiş Orta Çağ vadisi; lisanssız
30. three.js r187 kaynak kodu, `examples/jsm/generators/` (npm three@0.187.0, yerelde okundu) — https://github.com/mrdoob/three.js/tree/dev/examples/jsm/generators — CityGenerator, PersonGenerator vb.
31. allmaps/allmaps (GitHub) + README — https://github.com/allmaps/allmaps — paketler, lisanslar (MIT/GPL/CC0)
32. @allmaps/transform README — https://raw.githubusercontent.com/allmaps/allmaps/main/packages/transform/README.md — 7 dönüşüm, bozulma ölçüleri
33. Allmaps CLI — https://github.com/allmaps/allmaps/tree/main/apps/cli — `transform svg`, `script geotiff`
34. IIIF, Georeference Extension duyurusu (Mayıs 2023) — https://iiif.io/news/2023/05/15/georef-extension-published/ (özet)
35. Xue-Xia/MapSAM (GitHub) — https://github.com/Xue-Xia/MapSAM — MIT, SAM uyarlaması; MapSAM2: https://arxiv.org/html/2510.27547v1 (özet)
36. Mapping Historic Urban Footprints in France, arXiv 2510.02097 — https://arxiv.org/abs/2510.02097 — çift U-Net, 941 pafta (özet)
37. knowledge-computing/mapkurator-system (GitHub) — https://github.com/knowledge-computing/mapkurator-system — harita yazısı okuma hattı
38. NYPL/map-vectorizer (GitHub) — https://github.com/NYPL/map-vectorizer — MIT, eski vektörleştirici
39. CityDreamer4D (GitHub) — https://github.com/hzxie/CityDreamer4D — kod Ağu 2025, TPAMI
40. CityX — https://cityx-lab.github.io ; CityGenAgent — https://citygenagent.github.io ; Building New York City with Agents, arXiv 2612.07444 — https://arxiv.org/pdf/2612.07444 ; Yo'City arXiv 2511.18734 ; MajutsuCity arXiv 2511.20415 ; RAISECity/UrbanWorld2.0 arXiv 2511.18005 ; InfiniCity ICCV 2023 ; SceneCraft arXiv 2403.01248 (hepsi özet)
41. Osmanlı/Bizans konut ve kubbe kaynakları (hepsi özet): İTÜ, Cephanecigil, *Geleneksel İstanbul konutunda çıkma* — https://polen.itu.edu.tr/items/d9baba0f-3be7-4c06-b034-0fb92b5025f2 ; Dergipark çatı eğimi %25–35 — https://dergipark.org.tr/en/download/article-file/859388 ; istanbultarihi.ist, Eighteenth Century Istanbul Houses — https://istanbultarihi.ist/706-eighteenth-century-istanbul-houses ; WIT Press IHA16 — https://witpress.com/Secure/elibrary/papers/IHA16/IHA16017FU1.pdf ; Cornucopia, On the roof of the world — https://www.cornucopia.net/magazine/articles/on-the-roof-of-the-world/ ; Jabi & Potamianos, Cardiff — https://orca.cardiff.ac.uk/94139/1/Jabi-Potamianos-34-Final.pdf ; Saliou, Zenon yasası — https://www.austriaca.at/0xc1aa5572%200x00178c57.pdf ; Ousterhout, Smarthistory — https://smarthistory.org/middle-byzantine-secular-architecture
