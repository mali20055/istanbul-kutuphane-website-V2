# 18 — Araçlar matrisi: bütün yollar tek tabloda

20 Aralık 2026 · sentez belgesi (~1 saat) · kaynak: 01–17 numaralı belgeler (her satırın sonunda hangi belgeden geldiği
yazılı; dış bağlantılar o belgelerin “Kaynaklar” bölümünde, erişim tarihleriyle)

Bu belge yeni araştırma değil, **karşılaştırma**. Her araç ve yol, aynı altı ölçütle puanlandı. Puanlar mutlak
değil, **bizim işimize göre**: “kalite” = tarihî İstanbul sahnesinde vereceği sonuç; “telefon” = Galaxy A sınıfı orta
Android'de (14 §1) çalışabilirliği. Sayı yazılan yerde sayı ölçüm ya da belgede kaynaklı değerdir; “tahmin” yazılan
yerde tahmindir.

## Kısaca

1. **Yığın değişmiyor.** Bütün yolların ortak çekirdeği **three.js r187 (`three/webgpu` + TSL, WebGL2 yedeği)**,
   **GSAP** (kaydırma ve kamera) ve **bizim kodla ürettiğimiz geometri**. Başka motor (Babylon, PlayCanvas, Unity,
   Unreal, Cesium) hiçbir yolda sayfanın içine girmiyor; Unreal ve Blender ancak video üretim aracı (06, 11).
2. **A yolunun bütün araçları ücretsiz ve açık lisanslı.** Para çıkmıyor; maliyet tamamen emek. En pahalı iş kod değil
   **veri**: eski haritaları oturtmak (Allmaps), simge yapıların oranlarını kaynaktan çıkarmak, her nesneye yıl aralığı
   ve kaynak kartı bağlamak (04, 07, 08, 16).
3. **B yolunun ucuz kısmı Blender + kiralık GPU** (60 saniyelik ön-render için ~10–50 $, 11). **Pahalı ve riskli kısmı
   satın alınmış model**: herkese açık depoya ve `public/`'e konamıyor, yalnız videoda güvenle kullanılabiliyor (08, 17).
4. **C yolunun zemini 20 Aralık itibarıyla kaydı.** Ana adaylardan World Labs Marble 8 Ocak 2027'de kapanıyor; açık
   dünya modellerinin çoğunun lisansı AB'de gösterimi yasaklıyor; Sora 2 API ve Veo 3.1 Preview kapandı (10, 11, 17).
   Ayakta kalan temiz araçlar: three.js yerli `GaussianSplat` (+49 KB), Spark 2.4, MIT lisanslı 3B modeller
   (TRELLIS.2, TripoSG…), Wan 2.2 (Apache-2.0) ve kapalı v2v servisleri.
5. **Tek tabloda en yüksek “değer / risk” oranı:** parametrik simge yapı kiti (08), parametre olarak gönderilen konut
   dokusu (14), `three-vat` kalabalık (12), yıl aralıklı “zamanı kaydır” geçişi (15), kanıt katmanı + kaynak kartı (16),
   WebCodecs ile kaydırmaya bağlı video (11). Hepsi denendi ya da ölçüldü.
6. **Bilinçli olarak dışarıda bırakılanlar:** React Three Fiber (gerek yok), Draco (meshopt daha küçük çözücü, daha
   hızlı), 3D Tiles (A'da gereksiz), Google Photorealistic 3D Tiles (türetme ve önbellek yasağı), Hunyuan/HY-World
   (AB gösterim yasağı), Synty (yalnız oyun lisansı), Mixamo ham dosyası (açık depoda riskli), CityEngine (abonelik,
   A'da gereksiz).

## Puan anahtarı

| Ölçüt | ●●● | ●● | ● |
|---|---|---|---|
| Kalite (bizim sahnede) | belirgin sıçrama | iyi | sınırlı |
| Maliyet | 0 $ | < 100 $ tek sefer | abonelik / > 100 $ / teklif |
| Emek (öğrenme + uygulama) | günler | 1–3 hafta | aylar |
| Telefon (Galaxy A, WebGL2) | rahat | bütçeyle olur | zor / yok |
| Lisans riski | yok (MIT/Apache/CC0/kamu malı) | şartlı (atıf, BY-SA, ODbL, NC) | yüksek (yeniden dağıtım ya da gösterim yasağı) |
| Yığına uyum | doğrudan three.js içinde | yan araç (çevrimdışı) | ayrı motor / ayrı hizmet |

## Bulgular: matris

### 1. Çizim motoru ve sahne çekirdeği

| Araç | Ne işe | Kalite | Maliyet | Emek | Telefon | Lisans | Uyum | Not | Belge |
|---|---|---|---|---|---|---|---|---|---|
| **three.js r187 `WebGPURenderer` + TSL** | canlı şehir sahnesi | ●●● | ●●● | ●● | ●● (WebGL2'ye kendiliğinden düşer) | ●●● MIT | ●●● zaten bağımlılık | WebGL yolundan +90 KB brotli; nesne başı yük ~1,5–2,3× (örnekleme şart) | 06 §3–6 |
| three.js `WebGLRenderer` (Plan3D'deki) | aynı, eski yol | ●● | ●●● | ●●● (bildiğimiz) | ●●● | ●●● | ●●● | yeni TSL araçlarını (SunLight, WaterMesh, GaussianSplat) almaz | 06 §1 |
| React Three Fiber v10 | bildirimsel sahne | ●● | ●●● | ●● | ●● | ●●● | ● beta, desenimize aykırı | **seçilmedi** | 06 §5 |
| Babylon.js 9 | atmosfer, splat gölgesi | ●●● | ●●● | ● (yeniden yazım) | ●● | ●●● | ● ~3× paket | **seçilmedi** | 06 §5 |
| PlayCanvas 2.25 / SuperSplat | büyük splat akışı | ●●● (splat) | ●●● | ●● | ●● | ●●● | ● ayrı kip olarak | yalnız C'de ayrı görüntüleyici adayı | 06 §9, 10 |
| CesiumJS / deck.gl / MapLibre 3B | coğrafi küre | ● (bize “harita” kokar) | ●●● | ●● | ●● | ●●● | ● | **seçilmedi** | 06 §5 |
| 3DTilesRendererJS 0.5.5 | parça parça akış | ●● | ●●● | ●● | ●● (önbellek 100–150 MB'a indirilmeli) | ●●● Apache | ●●● three eklentisi | yalnız dönem > 50–100 MB olursa (B/C) | 06 §7, 14 §6 |
| `three-virtual-geometry` 0.1.3 | GPU'da LOD, ayıklama | ●●● | ●●● | ●● | ● yalnız WebGPU | ●●● MIT | ●● deneysel | masaüstü “Yüksek” seviyesi için not | 06 §7 |
| Unity 6.6 / Godot / Unreal web | — | ●●● | ●● | ● | ● (onlarca MB) | ●● | ● | **seçilmedi** | 06 §5 |
| Unreal Pixel Streaming | bulutta çizim | ●●● | ● kullanıcı başına GPU | ● | ●●● (video) | ●● | ● | **seçilmedi** | 06 §5 |

### 2. Geometri üretimi: konut dokusu ve simge yapılar

| Araç / yol | Ne işe | Kalite | Maliyet | Emek | Telefon | Lisans | Uyum | Not | Belge |
|---|---|---|---|---|---|---|---|---|---|
| **Kendi parametrik simge yapı kitimiz** (kubbe, minare, sur, kule, haç-kubbe kilise) | Ayasofya, Süleymaniye, surlar, Galata… | ●●● (siluet ve kütle doğru) | ●●● | ●● ~15–20 iş günü bütün dönemler | ●●● Süleymaniye 6,5k üçgen / 30 KB | ●●● bizim | ●●● | “hâl anahtarı” ile dönem hâlleri; deneyde çalıştı | 08 §Kısaca 2–3 |
| **Kendi konut üreticimiz (tohum + parsel listesi)** | 5k–50k ev | ●● (temsilî, stilize) | ●●● | ●● | ●●● 50k ev 282 KB parametre | ●●● | ●●● | 10k ev Node'da 45–65 ms; 5 çizim çağrısı | 07, 14 Deney 1b |
| three.js `CityGenerator` / `PersonGenerator` / `TreeGenerator` (r185+) | desen ve başlangıç kodu | ●● (modern NY teması) | ●●● | ●●● | ●●● | ●●● MIT | ●●● TSL | doğrudan değil, **desen** olarak | 06 §3, 07 §Kısaca 3 |
| **Allmaps** (georeferans, iz → GeoJSON) | eski haritayı oturtmak | ●●● | ●●● | ●● (birkaç gün / harita) | — (çevrimdışı) | ●●● açık kaynak, çıktı CC0 | ●● yan araç | Goad, Pervititch, Kauffer için | 07, 04 §Kısaca 4 |
| QGIS | aynı, masaüstü | ●●● | ●●● | ●● | — | ●●● GPL (çıktı serbest) | ●● | Allmaps'e yedek | 04 |
| HUMS deposu (Pervititch → LOD3 glTF) | 1900 dokusu örneği | ●● | ●●● | ●● | — | ●●● MIT | ●● | yöntem örneği | 04 §Kısaca 7 |
| TimeWalk Map_Reader / SAM ile iz çıkarma | haritadan bina izi | ●● | ●●● (yerel GPU ya da kiralık) | ●● | — | ●● (modele göre) | ●● | doğrulama elle | 04 §Kısaca 7 |
| OSM bina izleri (Overpass) | bugünkü doku (1923–) | ●●● | ●●● | ●●● | ●●● Fatih ~0,6 MB gzip | ●● **ODbL** (karışan veri ODbL olur) | ●● | yükseklik etiketi %0,2–3,6 | 05 §Kısaca 1, 17 §7 |
| **GEM-15** (Google, 15 m DSM + DTM) | bina yüksekliği, binasız zemin | ●●● | ●●● | ●●● | ●●● | ●● CC BY 4.0 (atıf) | ●●● | bugünkü GLO-30'un “şehir pürüzü” sorununu çözer | 05 §Kısaca 2 |
| Copernicus GLO-30 (bugünkü) | arazi | ●● | ●●● | — (var) | ●●● | ●● atıf eksik (17 §8) | ●●● | yüzey modeli, binalı | 01, 17 |
| EMODnet batimetri | deniz tabanı | ●● (Haliç boş) | ●●● | ●●● | ●●● | ●● atıf | ●●● | Haliç elle | 05 §Kısaca 3 |
| İBB 3B kent modeli (LOD2/LOD3) | bugünkü bina modeli | ●●● | ● bina başı 8–30 TL (LOD2), 2.160 TL (LOD3) | ●● | ●● | ● sözleşme + izin | ●● | yalnız B, izinle | 05 §Kısaca 4 |
| Google Photorealistic 3D Tiles | bugünkü şehir | ●●● | ●● (1.000 oturum/ay ücretsiz) | ●●● | ●● | ● önbellek/türetme/30 sn+ video yasak | ●● | **seçilmedi** | 05 §Kısaca 5, 17 |
| Blender + Blosm / buildify / Building Tools | ön-render sahne kurulumu | ●●● | ●●● (Blosm temel ücretsiz) | ●● | — (video) | ●●● GPL/MIT | ●● | B'nin video hattı | 07 §Kısaca 5 |
| CityEngine / PyPRT | CGA kuralları | ●●● | ● abonelik; PyPRT ticari olmayan | ●● | — | ● “web hizmeti yasak” (PyPRT) | ● | **seçilmedi** | 07 §Kısaca 4 |
| Houdini Indie | prosedürel üretim | ●●● | ● ~269–299 $/yıl | ● | — | ●● | ● | **seçilmedi** | 07 |
| Watabou / WFC | ilham, çatı çeşitliliği | ● | ●●● | ●●● | — | ●● GPL-3 (Watabou) | ● | yalnız ilham | 07 §Kısaca 7 |
| Sketchfab CC BY / CC0 modeller | 3–4 simge yapı uyarlaması | ●● (azı işe yarar) | ●●● | ●● (temizlik) | ●● | ●● atıf; BY-SA uyarlamaya bulaşır | ●● glTF | 728 modelden İstanbul için elle sayılır | 08 §Kısaca 1, 17 §2 |
| Satın alınmış model (Fab, CGTrader, TurboSquid) | B yakın plan | ●●● | ●● (model başına; teklif gerekir) | ●● | ● (ağır) | ● **açık depoya/`public/`'e konamaz**; TurboSquid motor için e-posta onayı | ● | **yalnız ön-render videoda** | 08 §Kısaca 5, 17 §3 |
| Sanatçıya yaptırma | B yakın plan | ●●● | ● (teklif gerekir, fiyat bilinmiyor) | ●● | ●● | ●●● (sözleşmeyle bizim) | ●● | lisans sorununu kökten çözer | 08 §Kısaca 7 |

### 3. Yapay zekâyla 3B nesne

| Araç | Ne işe | Kalite | Maliyet | Emek | Telefon | Lisans | Uyum | Not | Belge |
|---|---|---|---|---|---|---|---|---|---|
| **TRELLIS.2 / TripoSG / TripoSR** (açık, MIT) | sokak eşyası, kayık, araba, hayvan | ●● (tek nesne iyi, mimari kötü) | ●●● kiralık GPU 100 nesne < 10 $ (tahmin) | ●● (temizlik asıl iş) | ●● (sadeleştirmeyle) | ●●● MIT | ●● glTF | gravür doğrudan girdi olamaz (deney: minareler silindi) | 09 §Kısaca 2–6 |
| Step1X-3D (Apache-2.0), Direct3D-S2, Hi3DGen, PartCrafter (MIT) | aynı | ●● | ●●● | ●● | ●● | ●●● | ●● | yedek adaylar | 09 §Kısaca 4 |
| Meshy 7.5 / Tripo H3.5 / Rodin Gen-2.5 (kapalı) | aynı, daha hızlı | ●● | ●● ~20 $ bir ay (Meshy ücretli = özel çıktı) | ●●● | ●● | ●● (ücretsiz katman CC BY / belirsiz) | ●● | bir aylık plan yeter | 09 §Kısaca 5, 17 §6 |
| Hunyuan3D / Hy3D | aynı | ●●● | ●●● | ●● | ●● | ● **AB/BK/G. Kore'de gösterim yasağı** | ●● | **seçilmedi** | 09 §Kısaca 4, 17 §6 |
| **Kod yazan YZ** (LL3M, Nova3D, HoloCode, Scribe3D: Blender Python üretir) | mimari parça taslağı | ●● (araştırma düzeyi) | ●●● | ●● | ●●● (çıktı temiz) | ●● (modele göre) | ●● | bizim parametrik yolla birleşir | 09 §Kısaca 8 |
| Meshy ile üretilmiş hazır anıtlar (Sketchfab, CC BY) | uzak plan dolgu | ● (oranlar uydurma) | ●●● | ●●● | ●● | ●● | ●● | yalnız “temsilî” uzak plan | 08 §Kısaca 6 |

### 4. Canlılık: insan, gemi, deniz, gökyüzü, ses

| Araç | Ne işe | Kalite | Maliyet | Emek | Telefon | Lisans | Uyum | Not | Belge |
|---|---|---|---|---|---|---|---|---|---|
| **`three-vat`** (MIT, v5) | kalabalık (VAT) | ●●● | ●●● | ●●● | ●●● 500 figür 3 çağrı, ~0 ms işlemci | ●●● | ●●● WebGL + WebGPU aynı dosya | ölçüldü | 12 §Kısaca 2 |
| Quaternius / Kenney (CC0) | figür ve hareket | ●● (modern kıyafet) | ●●● | ●●● | ●●● | ●●● CC0, depoya konur | ●●● | kıyafeti kodla dönemleştir | 12 §Kısaca 3 |
| Mixamo | hareket | ●●● | ●●● | ●●● | ●●● | ● ham dosya dağıtılamaz | ●● | açık depoda riskli | 12 §Kısaca 3 |
| Synty | hazır karakter | ●● | ●● | ●●● | ●●● | ● yalnız “video oyunu” | ●● | **seçilmedi** | 12 §Kısaca 3 |
| Kendi gemi kiti (kayık, kadırga, kalyon, vapur) | deniz trafiği | ●● | ●●● | ●● | ●●● 40 gemi ~0 ms | ●●● | ●●● | kürekler köşe gölgelendiricide | 12 §Kısaca 5 |
| Stilize su (düz + iki dalga + köpük) | Boğaz, Haliç | ●● | ●●● | ●●● | ●●● | ●●● | ●●● | maket diline uygun | 12 §Kısaca 4 |
| three.js `WaterMesh` | yansımalı su | ●●● | ●●● | ●●● | ●● | ●●● | ●●● | “Dengeli” ve üstü. **`Water2` kullanılmaz:** r188 geliştirme dalında kaldırıldı (geçiş notu; 20 Ara doğrulandı) | 06 §8 + derinlik turu, 12 |
| FFT okyanus (WebGPU) | gerçekçi deniz | ●●● | ●● (Water Pro ücretli) / açık hazır paket yok | ● | ● | ●● | ●● | **ertelendi** | 12 §Kısaca 4 |
| Boids (kendi) | kuş, martı | ●● | ●●● | ●●● | ●●● 200 kuş 0,1 ms | ●●● | ●●● | | 12 |
| **`astronomy-engine`** (MIT) | tarihî güneş, ay, tutulma | ●●● (kanıtlı gök) | ●●● | ●●● | ●●● | ●●● | ●●● | 22 Mayıs 1453 tutulması doğrulandı | 12 §Kısaca 6 |
| Takram `three-atmosphere` | tarihe göre gökyüzü | ●●● | ●●● | ●● | ●● (WebGPU sürümü daha iyi) | ●●● MIT | ●●● | | 12 §Kısaca 6, 06 §8 |
| three.js `SkyMesh`, `SunLight` | gökyüzü, kademeli gölge | ●● | ●●● | ●●● | ●● | ●●● | ●●● | çekirdekte | 06 §3 |
| Freesound CC0 / CC BY | çarşı, martı, kürek, semantron | ●● | ●●● | ●●● | ●●● | ●●● / ●● | ●●● | NC'den kaçın; ezan kayıtları modern | 12 §Kısaca 7, 17 §7 |
| BBC ses arşivi | ses | ●●● | ●●● | ●●● | ●●● | ● yalnız kişisel/eğitim | ●●● | **seçilmedi** | 17 §7 |

### 5. Nöral görselleştirme (splat, dünya modelleri)

| Araç | Ne işe | Kalite | Maliyet | Emek | Telefon | Lisans | Uyum | Not | Belge |
|---|---|---|---|---|---|---|---|---|---|
| **three.js yerli `GaussianSplat` + `SPZLoader`** | splat gösterimi | ●● (LoD/akış yok) | ●●● | ●●● | ●● (300–500 bin splat) | ●●● | ●●● +49 KB | C'nin ilk tercihi | 10 §Kısaca 4 |
| Spark 2.4 | splat, LoD, akış | ●●● | ●●● | ●● | ●● | ●●● MIT | ●● +691 KB brotli | büyük sahne gerekirse | 10 §Kısaca 4 |
| SPZ / SOG biçimi | splat sıkıştırma | — | ●●● | ●●● | ●●● 300 bin splat 5,2 MB | ●●● | ●●● | ölçüldü (PLY 184 MB → SPZ 14,5 MB) | 10 §Kısaca 3 |
| World Labs Marble | görüntüden dünya | ●●● | — | — | — | ● çıktı kişisel lisans | — | **8 Ocak 2027'de kapanıyor** | 10 §Kısaca 1 |
| World Labs Atlas | görüntü → splat | ●● | ●● 5 $ / refined splat | ●●● | ●● | ●● (şartlar okunmalı) | ●● | yeni, olgunluğu bilinmiyor | 10 §Kısaca 1 |
| Matrix-3D (MIT) | metin/görüntü → panorama → 3B | ●● | ●●● (kiralık GPU) | ●● | ●● | ●● (FLUX LoRA'ya dayanıyor) | ●● | açık seçeneklerin tek temizi | 10 §Kısaca 6 |
| HY-World / Voyager / WorldPlay, Lyra 2.0, Apple SHARP, FlashWorld | dünya modelleri | ●●● | ●●● | ●● | ●● | ● gösterim yasağı / NC / araştırma | ● | **seçilmedi** | 10 §Kısaca 6 |
| Telefonla tarama (bugünkü kalıntı) → splat | “bugün kalanı tara” | ●●● | ●●● | ●● | ●● | ●● (müze içinde Bakanlık izni) | ●●● | Guisborough Priory şablonu | 10 §Kısaca 7, 17 §5 |

### 6. Video (ön-render, B ve C)

| Araç | Ne işe | Kalite | Maliyet | Emek | Telefon | Lisans | Uyum | Not | Belge |
|---|---|---|---|---|---|---|---|---|---|
| **Bugünkü hat: başsız three.js + ffmpeg** | A videoları | ●● | ●●● | ●●● (var) | ●●● | ●●● | ●●● | son kare canlı sahneye dikişsiz | 11 §Kısaca 1 |
| **Blender 5.3 (`pip install bpy`)** + EEVEE / Cycles | B videoları | ●●● | ●●● (yazılım) | ●● 3–5 gün ilk sahne | ●●● (video) | ●●● GPL (çıktı serbest) | ●● | konteynerde çalışıyor, ölçüldü | 11 §Kısaca 2 |
| Kiralık GPU (Vast 4090 ~0,46 $/sa, RunPod ~0,89 $/sa) | son çizim | — | ●● 60 sn video ~10–50 $ | ●●● | — | ●●● | ●● | fiyatlar 20 Ara | 11 §Kısaca 2 |
| SheepIt | ücretsiz çiftlik | ●●● | ●●● | ●● | — | ● dosyalar gönüllüye gider | ●● | yalnız kendi/CC0 varlıklarla | 11 §Kısaca 8 |
| Unreal 5.8 Movie Render Graph | en üst video kalitesi | ●●● | ●●● (lisans) / ● GPU masaüstü | ● | — | ●● | ● | yalnız hazır Unreal varlığı alınırsa | 11 §Kısaca 8 |
| Wan 2.2 / VACE (Apache-2.0), LTX-2.5 Layout-to-Render | v2v boya (geometri bizden) | ●● | ●●● ~5–10 $ | ●● | — | ●●● / ●● | ●● | “yorum” etiketiyle | 11 §Kısaca 3–4 |
| Gemini Omni Flash 1.2 / Runway Aleph 2.0 / Luma Ray3.2 | kapalı v2v | ●●● | ●● ~31–84 $ (60 sn × 5 deneme) | ●●● | — | ●● (servis şartları; Kling'de marka şartı) | ●● | Sora 2 API ve Veo 3.1 Preview kapandı | 11 §Kısaca 3, 17 §6 |
| **AV1 + H.264 ikilisi** | kodlama | ●●● (%40 küçük) | ●●● | ●●● | ●●● (AV1 yoksa H.264) | ●●● | ●●● | VP9 gereksiz | 11 §Kısaca 5 |
| **WebCodecs (Mediabunny)** | kaydırmaya bağlı video | ●●● 240/240 kare, ~5 ms | ●●● | ●● | ●● (iPhone'da denenmedi) | ●●● MPL-2.0 (belgede doğrulanmalı) | ●●● | `<video>.currentTime` 240'ın ~50'si | 11 §Kısaca 6 |

### 7. Teslim, barındırma, performans

| Araç | Ne işe | Kalite | Maliyet | Emek | Telefon | Lisans | Uyum | Not | Belge |
|---|---|---|---|---|---|---|---|---|---|
| **Parametre olarak gönderim** (konut) | ev dokusu | — | ●●● | ●● | ●●● 50k ev 282 KB | ●●● | ●●● | Draco'nun ~¼'ü | 14 §Kısaca 5 |
| **glTF + meshopt** (simge yapı) | model sıkıştırma | — | ●●● | ●●● | ●●● çözücü 6,9 KB | ●●● MIT | ●●● | Draco'dan ~3,5× hızlı çözme | 14 §Kısaca 5 |
| Draco | aynı | — | ●●● | ●●● | ●● çözücü 59 KB | ●●● | ●●● | **seçilmedi** | 14 §Kısaca 5 |
| KTX2 / Basis | doku sıkıştırma | — | ●●● | ●● | ●●● 2048² 22 MB → 2,8–5,6 MB GPU | ●●● | ●●● (dönüştürücü 217 KB) | yalnız dokular büyüyünce (B) | 14 §Kısaca 5 |
| Kalite seviyeleri + kare süresi bekçisi (Plan3D'den) | telefon koruması | — | ●●● | ●●● (var) | ●●● | ●●● | ●●● | 30 fps tavan, dpr ≤ 1,5 | 14 §4 |
| Vercel Hobby / Pro | barındırma | — | ●●● 100 GB/ay; Pro 20 $/ay 1 TB | ●●● | — | — | ●●● | aşınca özellik duruyor | 14 §Kısaca 7 |
| Cloudflare R2 | büyük varlık | — | ●●● çıkış ücretsiz, 10 GB ücretsiz | ●● | — | — | ●● | B/C videoları ve splat için | 14 §Kısaca 7 |

### 8. Anlatım, etkileşim, doğruluk

| Araç / yöntem | Ne işe | Kalite | Maliyet | Emek | Telefon | Lisans | Uyum | Not | Belge |
|---|---|---|---|---|---|---|---|---|---|
| **GSAP (mevcut) + “kaydırma anı seçer, kamera zamanla uçar”** | belgesel akışı | ●●● | ●●● | ●●● (var) | ●●● | ●●● | ●●● | 3B'de korunacak model | 15 §Kısaca 1 |
| **Yıl aralıklı nesne + sıralı `count`** | dönem geçişi | ●●● | ●●● | ●●● | ●●● 50k evde ~0 ms | ●●● | ●●● | denendi | 15 §Kısaca 2 |
| camera-controls | “Şehirde gez” kamerası | ●●● | ●●● | ●●● | ●●● | ●●● MIT | ●●● | sınırlı kamera | 15 §Kısaca 4 |
| HTML ikiz (kendi) | erişilebilirlik | ●●● | ●●● | ●● | ●●● | ●●● | ●●● | WCAG 2.2 / 2.5.7 | 15 §Kısaca 5 |
| **Extended Matrix (`em.json`, s3dgraphy)** | paradata dili | ●●● | ●●● | ●● | — | ●● GPL-3 (araç); şemayı kendimiz yazarsak serbest | ●● | USVs / USVn ayrımı | 16 §Kısaca 4 |
| Kanıt katmanı (5 düzey, renk + desen) | belirsizliği göstermek | ●●● | ●●● | ●● | ●●● | ●●● | ●●● | renk körlüğünde denendi | 16 §Kısaca 8 |

## Bize uygunluk: önerilen araç setleri

### A — Yaşayan maket (önerilen ana yol)

| Katman | Seçilen araç |
|---|---|
| Motor | three.js r187 `three/webgpu` + TSL, WebGL2 yedeği; GSAP; `next/dynamic` ile sonradan yükleme |
| Görünüm dili | “Dersaadet maketi” (13): alçı doku + boyalı belgeli yapılar + tek güneş; minyatür yalnız bir imza anda |
| Arazi | GEM-15 DTM (binasız zemin) + EMODnet; Haliç elle |
| Konut | kendi tohumlu üretici, parametre listesi olarak (≤ 300 KB/dönem), `InstancedMesh`/`BatchedMesh` |
| Konut konumu | Allmaps (Goad, Pervititch, Kauffer, Stolpe), 1923– için OSM (ODbL notuyla) |
| Simge yapılar | kendi parametrik kit (hâl anahtarı), glTF + meshopt; 3–4 tanesi CC BY modelden uyarlama |
| Canlılık | `three-vat` + CC0 hareket + kodla dönem kıyafeti; kendi gemi kiti; stilize su; boids |
| Gök ve ışık | `astronomy-engine` + `three-atmosphere` / `SkyMesh` + `SunLight` |
| Geçiş | yıl aralıklı nesneler, “zamanı kaydır” |
| Doğruluk | kaynak kartı, kanıt katmanı, beş yeni görsel etiketi, Extended Matrix'ten esinli şema |
| Teslim | Vercel; 30 fps tavan, dpr ≤ 1,5, 14'teki bütçe tablosu |
| **Para** | **0 $** |
| **Emek (tahmin)** | motor + pilot 4–6 hafta; bütün dönemler 3–5 ay (bkz. PLAN-TASLAGI) |

### B — Gerçekçi canlandırma (A'nın üstüne)

| Katman | Seçilen araç |
|---|---|
| Ön-render | Blender 5.3 bpy betiği, aynı kamera yolları; taslak konteynerde, son çizim Vast/RunPod 4090 |
| Yakın plan simge yapı | sanatçıya yaptırma (öncelik, lisans temiz) ya da satın alma — **yalnız videoda** |
| Bugünkü kent | İBB LOD2 (izin + sözleşmeyle), yalnız video |
| Dokular | KTX2; dönem malzeme kütüphanesi (13'e göre) |
| Kodlama ve oynatma | AV1 + H.264, WebCodecs/Mediabunny ile kaydırmaya bağlı, `play()` reddinde son kare + düğme |
| Barındırma | Cloudflare R2 (çıkış ücretsiz) |
| **Para** | GPU ~10–50 $ (60 sn video); model satın alma / yaptırma **teklif gerekir** (bu gece fiyat uydurulmadı) |

### C — Yapay zekâ sahneleri (yalnız A-36 kararından sonra)

| Katman | Seçilen araç |
|---|---|
| Sahne | “gravürün içine bir adım”: kamera gravürcünün bakış noktasında sınırlı; ya da bugünkü kalıntının taraması + üstüne modellenmiş eksik |
| Splat gösterim | three.js yerli `GaussianSplat` (+49 KB); büyükse Spark ya da ayrı PlayCanvas kipi |
| Üretim | Atlas (5 $/splat) ya da Matrix-3D (MIT); telefonla kendi taramamız (müze dışında) |
| Video | Wan 2.2 / VACE (açık) ya da Omni Flash (kapalı), **derinlik/kenar pasıyla bağlı** |
| Etiket | “yapay zekâ” görsel etiketi + kaynak gravür yan yana + kayıt dosyası |
| **Para** | ~10–100 $ (11'in tahmini); Marble'a dayanmıyor |

## Ek: 13 (sanat yönü) ve 19 (yeni keşifler) sonrası eklenen satırlar

### 9. Görünüm dili (13)

| Stil | Kalite | Maliyet | Telefon (göreli, yazılım GPU) | Okunaklılık (perdeyle) | Karar | Belge |
|---|---|---|---|---|---|---|
| **Maket (“Dersaadet maketi”)**: alçı doku, deri tonu arazi, tek güneş | ●●● site temasıyla en uyumlu | ●●● | ●●● gölgesizken düz stille aynı (55/52 ms) | 7,2:1 (%62 ceviz perde) | **ana yön** | 13 §Kısaca 1 |
| Gravür (tarama + kenar), koyu “kazıma” çeşidi | ●●● en el yapımı | ●●● | ●● ek sahne geçişi | 5,3:1 | yedek | 13 §Kısaca 2 |
| Minyatür (plan-eğik kesme dönüşümü) | ●●● imza an olarak | ●●● | ●●● en ucuz | 6,0:1 | yalnız bir anda | 13 §Kısaca 3 |
| Gerçekçi (PBR) | ●● (fazla iddia) | ● | ● | — | yalnız B ön-render | 13 §Kısaca 4 |
| Toon / low-poly | ● (oyun kokar) | ●●● | ●●● | — | **seçilmedi** | 13 §Kısaca 4 |
| postprocessing `TiltShiftEffect` (Zlib) | ●● | ●●● | ● tam çözünürlükte pahalı | metin bandını sakinleştirir | “Yüksek”te | 13 |

### 10. Veri ve yöntem keşifleri (19)

| Araç | Ne işe | Lisans | Olgunluk | Plana etkisi | Belge |
|---|---|---|---|---|---|
| **Akrotiri–Thera** (Ara 2026) | tarayıcıda kodla kurulan tarihî kent, kanıt katmanlı | ●●● MIT | çalışıyor; telefon “deneysel”, yalın WebGPU | Faz 1'in mimari şablonu | 19 §Kısaca 1 |
| **mapsnap** | sigorta haritasını OCR + OSM ile otomatik georeferans | ●●● Apache-2.0 | ABD haritalarına ayarlı | Faz 5'te Goad/Pervititch | 19 §Kısaca 2 |
| ArchiveLens yöntemi (renk → malzeme) | paftadan ahşap/kâgir | — (yöntem) | bizim denemede 0,66 s | Faz 13 | 19 §Kısaca 2 |
| Azra-1-Mini | Osmanlıca OCR | ●●● Apache-2.0 | bizim paftalarda denenmedi | Faz 5 (Alman Mavileri) | 19 §Kısaca 3 |
| Türk evi grameri, Sinan gramerleri, Yingzao Fashi örneği | kurala dayalı üretim | makale (yöntem serbest) | akademik | Faz 6 | 19 §Kısaca 4 |
| Isometric Istanbul / tiny.london hattı | maketi üslup modeliyle yeniden çizmek | ● Qwen-Image yalnız araştırma | çalışıyor (başkalarında) | Faz 19 adayı | 19 §Kısaca 5 |
| fSpy / HistReNeRF | eski fotoğrafın kamera açısı | ●●● / makale | olgun / araştırma | Faz 13 imza an | 19 |
| Warsaw in voxels | fotoğraftan sayılmış canlılık (pencere ışığı) | ●●● MIT | çalışıyor | Faz 9 ilkesi | 19 §Kısaca 6 |
| Stillwater / AFK City | kaydırmayla yükselti karışımı / gölge vekilleri | ●●● MIT / forum | çalışıyor (r186) | Faz 7 ve 1 | 19 en umut verici 7 |
| Tides of Fortune gemi üretimi | gemiler | ● PolyForm NC | — | **alınamaz** | 19 §Kısaca 7 |

## Denemeler

Bu belge için yeni deney yapılmadı. Tablodaki ölçümler şu belgelerin deneylerinden: 06 (paket boyutu), 07 (konut
üretim süresi), 08 (simge yapı üçgen ve boyut), 09 (TripoSR gravür), 10 (splat boyutu, paket ekleri), 11 (Blender,
AV1, kaydırma), 12 (VAT, boids, gemi), 14 (ev sayısı × kare süresi, dosya boyutu, çözücü), 15 (dönem geçişi).

## Açık kalanlar / doğrulanamayanlar

- **Hiçbir ölçüm gerçek telefonda yapılmadı.** Kare süreleri yazılım GPU'sunda (SwiftShader) alındı; yalnız göreli.
  Pilot fazın ilk işi Galaxy A sınıfı bir cihazda ve bir iPhone'da ölçmek.
- Satın alma ve sanatçı fiyatları bilinmiyor: teklif gerekir.
- Mediabunny'nin lisansı ve iPhone'da WebCodecs ile kaydırma davranışı ayrıca doğrulanmalı.

## Kaynaklar

Bu belge sentezdir; dış kaynaklar ilgili belgelerin kaynak listelerindedir (erişim 19–20 Ara 2026):
- `01-mevcut-durum.md` — bugünkü sayfa, ölçümler
- `04-kaynaklar-osmanli.md`, `05-kaynaklar-cumhuriyet.md` — harita ve veri kaynakları
- `06-web-3b-motorlari.md` — motorlar, paket boyutu deneyi
- `07-prosedurel-sehir.md` — prosedürel üretim, Allmaps
- `08-simge-yapilar.md` — Sketchfab taraması, parametrik kit
- `09-yapay-zeka-3b-uretim.md` — YZ 3B araçları, lisanslar
- `10-noral-gorsellestirme.md` — splat, dünya modelleri, Marble kapanışı
- `11-video-uretimi.md` — Blender, GPU fiyatları, YZ video, AV1, WebCodecs
- `12-canlilik.md` — VAT, gemiler, su, gökyüzü, ses
- `14-performans-teslim.md` — bütçe, teslim biçimleri, barındırma
- `15-etkilesim-anlatim.md` — anlatım modeli, gez kipi, erişilebilirlik
- `13-sanat-yonu.md` — stil deneyleri, okunaklılık
- `16-tarihsel-dogruluk.md` — paradata, etiketler
- `17-lisans-hukuk.md` — lisans risk sınıflaması
- `19-yeni-kesifler.md` — yeni araçlar, Pervititch renk deneyi
