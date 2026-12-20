# 06 — Web'de 3B şehir: motorlar ve çevresi

2026-12-19 · araştırma ~90 dk (tarama + üç küçük deney) · 38 kaynak

> Terimler: **WebGL2** = tarayıcıların 2017'den beri desteklediği eski grafik arabirimi. **WebGPU** = yeni arabirim
> (daha az “çizim çağrısı” yükü, **compute** yani ekran kartında genel hesap). **Çizim çağrısı (draw call)** = işlemcinin
> ekran kartına “şunu çiz” demesi; şehirde binlerce ayrı nesne varsa asıl darboğaz budur. **Örnekleme (instancing)** =
> aynı modeli tek çağrıda binlerce kez çizmek. **TSL** = three.js'in yeni gölgelendirici dili; bir kez yazılır, hem
> WebGPU'ya (WGSL) hem WebGL2'ye (GLSL) çevrilir. **Splat** = Gaussian splat, fotoğraftan üretilen nokta-bulutu sahne.

## Kısaca

1. **three.js ile devam.** r180–r187 arasında three.js, bizim istediğimiz şeylerin çoğunu *çekirdeğe* soktu: güneş için
   kademeli gölge (`SunLight`, WebGL'de de), yerli Gaussian splat (`GaussianSplat`, r186), ışık sondası ızgarası
   (`LightProbeGrid`, WebGL eşi de var), voksel küresel aydınlatma (VXGI), su (`WaterMesh`), gökyüzü (`SkyMesh`),
   kümelenmiş ışık (gece pencere ışıkları için), GPU'da meshlet/LOD çizim hattı ve **kodla şehir/ağaç/insan üreteçleri**
   (`CityGenerator`, `PersonGenerator`, `TreeGenerator`…). Başka motora geçmek için ortada güçlü bir gerekçe yok.
2. **WebGPU artık her büyük tarayıcıda var ama herkeste değil.** Safari 26 (iOS/iPadOS/macOS 26) varsayılan açık;
   Chrome Android yalnız Android 12+ ve Qualcomm/ARM/Intel GPU'da (Samsung Xclipse “planlanmadı”); Firefox Android
   bayrak arkasında. (20 Ara derinlik turunda düzeltildi: masaüstü Safari 26'da WebGPU yalnız **macOS 26 Tahoe**'da varsayılan açık, daha eski macOS'ta Safari 26 kurulu olsa da kapalı; Samsung Xclipse için gpuweb wiki'de “planlanmadı” değil **“TBD” (tarih yok)** yazıyor; iOS 27 de çıktı ve WebGPU'lu.) **WebGL2 yedeği şart.** Neyse ki three.js'in `WebGPURenderer`'ı WebGPU yoksa kendiliğinden WebGL2'ye düşer.
3. **WebGPU otomatik hız değildir.** Ayrı ayrı binlerce nesnede three.js'in `WebGPURenderer`'ı eski `WebGLRenderer`'dan
   işlemci tarafında **~1,5–2,3 kat yavaş**, ilk karede 2–6 kat yavaş (kendi ölçümüm, forum raporu ve bağımsız bir kıyas
   aynı yönde). Kazanç ancak **örnekleme/BatchedMesh + compute** (kalabalık, parçacık, GPU'da ayıklama) ile gelir.
4. **Bizim için asıl kural: sahnede “az sayıda büyük çizim”.** Evler, gemiler, insanlar örneklenmiş/toplu çizilmeli;
   bu kuralla hem WebGL hem WebGPU yolu telefonda rahat (40.000 örnekli kutu bile çerçeve başına < 1 ms işlemci).
5. **Babylon.js 9 ve PlayCanvas 2.25 güçlü** (Babylon'da fiziksel atmosfer, splat gölgesi; PlayCanvas'ta en iyi splat
   akışı) ama ikisi de tek başına bizim minimal three.js sahnemizden **~3 kat büyük paket** ve yığının yeniden yazılması
   demek. Yalnız “C: splat sokak sahnesi” ayrı bir gömülü görüntüleyici olarak PlayCanvas/SuperSplat düşünülebilir.
6. **Godot/Unity/Unreal web'e uygun değil:** Godot web'de WebGPU yok ve onlarca MB; Unity 6.6'da WebGPU destekli ama
   varsayılan değil, paket büyük; Unreal'ın resmî web çıktısı yok, Pixel Streaming kullanıcı başına GPU sunucusu ister.
   Bunlar ancak **B yolu için ön-render video üretim aracı** olarak anlamlı.
7. **Coğrafi motorlar (CesiumJS, deck.gl, MapLibre) bize fazla “harita” kokar** ve WebGPU'da geride; tarihî, dönemli,
   stilize bir şehirde gereksiz. Ama NASA'nın **3DTilesRendererJS**'i (three.js eklentisi) çok büyük bir şehir modelini
   parça parça akıtmak gerekirse doğru araç.
8. **React Three Fiber'a geçmeye gerek yok.** Projemiz three.js'i doğrudan (imperatif) kullanıyor (`components/plan/`),
   GSAP'la kaydırma bağlantısı da öyle kolay. R3F v10 (WebGPU varsayılan) hâlâ beta; GLSL araçları (`postprocessing`)
   `/legacy` yolunda kalıyor.

## Bulgular

### 1. Bugün projemizde three.js nasıl kullanılıyor

| Yer | Ne | Not |
|---|---|---|
| `components/tarih/FilmMap.tsx`, `Stage.tsx` | `/tarih` haritası **three.js değil**: yükselti katmanları CSS dönüşümüyle, çizgiler tam ekran SVG (GSAP DrawSVG) | Sayfada canlı 3B yok |
| `scripts/tarih/video/scene.html` + `render.cjs` | Uçuş videoları three.js ile **çevrimdışı** çiziliyor (başsız tarayıcı, süper örnekleme, `Line2`) sonra VP9 (WebM) + H.264 (MP4) olarak kodlanıyor (ffprobe ile doğrulandı, 20 Ara) | B yolunun “ön-render” kası zaten var |
| `components/plan/Plan3D.tsx`, `three/*.ts` | `/panel/plan`: imperatif `WebGLRenderer`, `next/dynamic` ile geç yükleme, **3 kalite seviyesi** (`quality.ts`: dpr, gölge, son işlem), `InstancedMesh` kitap sırtları, `EffectComposer` + `GTAOPass` + `BokehPass` | Kalite seviyesi deseni yeni 3B şehre aynen taşınabilir; `EffectComposer` geçişleri GLSL'dir, `WebGPURenderer`'da çalışmaz |

`package.json`: `three ^0.187.0`, `@types/three ^0.187.0`; R3F/drei yok. Yani yeni 3B dünya **sıfırdan** yazılacak ve
hangi çizericiyle (WebGL/WebGPU) başlayacağını serbestçe seçebiliriz.

### 2. WebGPU tarayıcı desteği (Aralık 2026)

| Tarayıcı / platform | Durum | Kaynak |
|---|---|---|
| Chrome/Edge masaüstü (Win, Mac, ChromeOS) | 113'ten beri açık | [K1] |
| Chrome Android | 121+, **Android 12+ ve Qualcomm/ARM/Intel GPU**; Imagination GPU Android 16+ (139); **Samsung Xclipse ve diğerleri “planlanmadı”** (20 Ara derinlik turunda düzeltildi: wiki'de “👷 TBD”, yani çalışılıyor ama tarih yok) | [K1] |
| Chrome Linux | Intel Gen12+ (144), NVIDIA+Wayland (147); diğerleri bayrakla | [K1] |
| Safari macOS / **iOS / iPadOS 26** / visionOS | **26 sürümünde varsayılan açık** (20 Ara derinlik turunda düzeltildi: macOS'ta yalnız **macOS 26 Tahoe** ve sonrasında; caniuse masaüstü Safari 26–27'yi bu yüzden “kısmi” sayıyor. iOS/iPadOS 26.0'dan beri, iOS 27.x'te de tam) | [K1][K2][K41][K42] |
| Firefox Windows | 141'den beri | [K1] |
| Firefox macOS | Apple Silicon 145 (macOS 26) / 147 (hepsi); Intel Mac yalnız Nightly | [K1] |
| Firefox Linux | yalnız Nightly, “2026'da” bekleniyor | [K1] |
| **Firefox Android** | **bayrak arkasında, varsayılan kapalı** | [K1] |

Sonuç: iOS 26'dan eski iPhone'lar, Samsung Exynos/Xclipse'li Galaxy'ler, eski Android'ler ve Firefox Android WebGPU'suz.
PlayCanvas, WebGPU'nun “kullanıcıların ~%85'ine ulaştığını” söylüyor (üretici beyanı, bağımsız doğrulanmadı) [K14].
Biz için anlamı: **WebGL2 yedeği pazarlık konusu değil.**

### 3. three.js r180 → r187: bize dokunan yenilikler

Sürüm tarihleri npm'den: r180 3 Eyl 2025 … r186 8 Eyl 2026, **r187 30 Eki 2026 (en son)**; geçiş rehberinde 187→188
bölümü açılmış, r188 yolda [K3][K4].

| Özellik | Ne işe yarar (bizim için) | Çizerici | Sürüm / kaynak |
|---|---|---|---|
| `SunLight` (kademeli gölge haritası, CSM) | Bütün şehre düşen güneş gölgesi; yakında keskin, uzakta kaba | **WebGL ve WebGPU** | r186 [K3]; addon başlığı “büyük sahneler için, diorama için uygun değil” |
| `GaussianSplat` + PLY/SPZ/SPLAT/KSPLAT/glTF `KHR_gaussian_splatting` yükleyicileri | C yolu splat sahneleri ek kütüphanesiz | `WebGPURenderer` (WebGL2 yedeğiyle dahil), **`WebGLRenderer` değil** | r186 [K5][K6] |
| `LightProbeGrid` / `LightProbeGridWebGL` | GPU'da pişirilen ışık sondası ızgarası: sokak aralarına yumuşak dolaylı ışık | ikisi de | r187–188 [K4]; addon (20 Ara derinlik turunda düzeltildi: ilk kez **r184**'te geldi (#33125, WebGL); r186'da WebGL sürümü `LightProbeGridWebGL` adını aldı ve `WebGPURenderer` sürümü eklendi (#33911, #33913); r187'de pişirme ~4× hızlandı (#34909); r188'de eski `LightProbe` kullanımdan kalkıyor, yerine bu ızgara öneriliyor [K39][K4]) |
| `VXGINode` (voksel koni izleme) | Gerçek zamanlı dolaylı ışık; durağan şehir için | **yalnız WebGPU** | addon başlığı |
| `SSGINode`, `GTAONode`, `TRAANode`, `TAAUNode`, FSR1 | Ekran uzayı GI, ortam kapanması, zamansal kenar yumuşatma, **düşük çözünürlükten büyütme** (telefonda kazanç) | `WebGPURenderer` (TSL) | örnekler listesi [K7] |
| `LightMapper` | Işık haritasını tarayıcıda/derlemede ilerleyerek pişirme (VXGI veya sonda ızgarasından) | WebGPU | addon |
| `ClusteredLighting` (Forward+) | Gece binlerce pencere/fener ışığı | `WebGPURenderer` | addon; örnek `webgpu_lights_clustered_city` |
| `WaterMesh`, `SkyMesh`, `webgpu_ocean`, `webgpu_compute_water`, `webgpu_tsl_raging_sea` | Haliç/Boğaz suyu, gökyüzü | `WebGPURenderer` (WebGL'de eski `Water`/`Sky`) | [K7] |
| `MeshletDrawingPipeline` + `BundleGroup` | Nanite benzeri: 64 üçgenlik kümeler, otomatik LOD zinciri, GPU'da ayıklama, tek dolaylı çizim | **yalnız WebGPU arka ucu**, “deneysel” | addon başlığı; örnek `webgpu_meshlets_city` |
| `webgpu_occlusion` (örtme sorgusu), `webgpu_struct_drawindirect`, render bundle | Görünmeyeni çizmeme, dolaylı çizim | WebGPURenderer | [K7] |
| **Üreteçler:** `CityGenerator`, `SkyscraperGenerator`, `PersonGenerator` (yürüyen alçak poligon kalabalık, 2 örnekli çizim), `TreeGenerator`, `ForestGenerator` (500.000 ağaç tek çizim), `TerrainGenerator` | Bizim “A yaşayan maket” fikrinin **resmî örnek kodu**: TSL malzemeler + örnekleme + tohumla (seed) belirlenen üretim | `three/webgpu` ister (WebGL2 yedeğiyle çalışıyor, bkz. Deney 3) | r187 paketinde `examples/jsm/generators/` |
| BatchedMesh: örnek başına saydamlık (r183), `BatchNode` iyileştirmesi (r182), WEBGL_multi_draw yedeği (r184) | Farklı ev tiplerini tek çağrıda | ikisi de | [K3] |
| Inspector (`renderer.inspector`) | Tarayıcıda performans/parametre paneli | WebGPURenderer | örnekler |

Geçiş notları (bizi etkileyebilecekler) [K4]: `PCFSoftShadowMap` kalktı (`PCFShadowMap` artık yumuşak); `PostProcessing`
→ `RenderPipeline` adı değişti; GTAO daha koyu/geniş (r185–186); `SSRPass`, `TAARenderPass` r188'de kaldırılıyor;
`renderAsync()` kullanımdan düştü, önce `await renderer.init()`.

**Bilinen zayıflık:** forumda r183 için “4.000 ayrı nesne, 8M üçgen: WebGL 4,5 ms / ilk kare 32 ms, WebGPURenderer 9,7 ms /
167 ms; `forceWebGL` ile de aynı” raporu var; neden nesne başına bağlama grubu/arabellek yönetimi [K8] (forum sayfası bu
ortamdan açılamadı, arama özetinden). r182 için de gölge kalitesi/performans gerilemesi raporu var [K9]. Deney 2 bunu doğruluyor.
(20 Ara derinlik turunda düzeltildi: iki konu da doğrudan okundu. [K8]'de `forceWebGL` “aynı” değil: 10,3 ms / ilk kare **344 ms**, yani WebGL2 yedeğinde ilk kare daha da kötü. Kök neden GitHub #30560 hâlâ **açık**, “yüksek öncelik”; Eylül 2026'da r186 WebGL2 yedeğinde yeni bir işlemci gerilemesi bildirilmiş [K40]. [K9] r182 gerilemesi için bakımcı Mugen87 “dev'de düzeltildi, r183 belirgin hız getirir” dedi; gölgenin “sertleşmesi” WebGL ile WebGPU'nun farklı gölge sapması (`shadow.bias`, öneri -0,0005) ve süzgecinden; r186'da `PCFShadowMap` yumuşak hâle geldi.)

### 4. WebGPU'nun gerçek kazancı: ölçümlü kaynaklar

**Bağımsız, tekrarlanabilir kıyas (endel/webgpu-webgl-benchmarks, 2026)** [K10] — Apple M1 Pro, macOS 26, Chrome 155 +
Safari 26; three r187, PlayCanvas 2.24.1, Babylon 9.36, Babylon Lite 1.39, PixiJS 3D 0.1; ~3.400 koşu. Chrome+WebGPU satırları:

| Test | three.js | PlayCanvas | Babylon.js | Babylon Lite | PixiJS 3D |
|---|---|---|---|---|---|
| Paket, glTF + gölge + bloom (brotli) | **194 KB** | 272 KB | 864 KB | 192 KB | 263 KB |
| Sponza ilk kare | 289 ms | 234 ms | 409 ms | 240 ms | 297 ms |
| 60 fps'e sığan hareketli ayrı nesne | 2,5 bin | 9,4 bin | 2,3 bin | 3,3 bin | 65,8 bin |
| 60 fps'e sığan hareketli **örneklenmiş** nesne | 123 bin | 128 bin | 86,6 bin | 132,9 bin | 127 bin |
| 100 bin nesnelik dünya, varsayılan / durağan yol | 33 / 7,1 ms | 19 / 5,3 ms | 74 / 9,6 ms | — / 2,1 ms | 2,4 / 2,4 ms |
| Sponza + gölge + 31 ışık + bloom | 46 ms | 5,1 ms | 6,5 ms | 5,4 ms | 4,3 ms |
| Sponza + 256 ışık | **8,0 ms** | 16 ms | 13 ms | 13 ms | — |
| İskeletli kalabalık, tek klip | 621 | 634 | **32,8 bin** | ≥6,4 bin | 4,1 bin |
| **Compute, 1M parçacık** | 7,4 ms | 7,2 ms | 7,2 ms | 9,7 ms | — |

Aynı kaynağın WebGPU–WebGL2 notu: **three.js'in klasik `WebGLRenderer`'ı 9,1 bin ayrı nesneyi taşırken
`WebGPURenderer` 2,5 bin**; Babylon'da da nesne başına işte WebGL2 önde; Safari'de Babylon nesne başına maliyeti 4–6 kat.
Tek makine, tek GPU; “başka donanımda sıralama değişir” uyarısı kaynakta var.

Ne öğreniyoruz:
- **Çizim çağrısı kazancı kendiliğinden gelmiyor.** Gelmesi için render bundle (Babylon “snapshot rendering” [K11],
  three `BundleGroup`), GPU'da ayıklama, dolaylı çizim gerekiyor; bunlar da çoğunlukla **durağan** sahnelerde işe yarıyor
  (Babylon belgesi ve forum: video doku, görünürlük değişimi, gölge yenileme hızında kısıtlar) [K11].
- **Compute gerçek ve WebGL'de yok:** 1M parçacık ~7 ms (üç motor eşit). Kalabalık, kuş sürüsü (`webgpu_compute_birds`),
  duman, yağmur (`webgpu_compute_particles_rain`), su yüzeyi WebGPU'da GPU'da simüle edilir. WebGL2 yedeğinde bunların
  **daha basit** bir eşi (köşe gölgelendiricide zamanla oynatılan animasyon, vertex animation texture) gerekir.
- Bağımsız olmayan “10×, 1000%” iddialarına itibar etme; arama sonuçlarındaki blog rakamları yöntemsiz [K12].
- three.js çok ışıkta (256 ışık 8 ms) en iyisi; bu, gece sahnesinde pencere ışıkları için iyi haber (kümelenmiş ışık).

### 5. Motorlar tek tek

Sürüm/lisans npm kayıtlarından (erişim 2026-12-19) [K13]; paket boyutları **kendi ölçümüm** (Deney 1).

| Motor | Son sürüm · lisans | WebGPU durumu | Telefon | Büyük sahne (akış/LOD/örtme) | Gölge · su · atmosfer · GI | Splat | Bizim yığına geçiş | Topluluk |
|---|---|---|---|---|---|---|---|---|
| **three.js** | r187 (30 Eki 2026) · MIT | `WebGPURenderer` olgun, WebGL2'ye kendiliğinden düşer; TSL | İyi; kalite seviyeleri bizde var | `LOD`, `InstancedMesh`, `BatchedMesh` (+`webgl_batch_lod_bvh`), meshlet hattı (WebGPU), örtme sorgusu; akış için 3DTilesRendererJS | CSM `SunLight`, PCF/VSM; `WaterMesh`/okyanus; `SkyMesh`; sonda ızgarası, SSGI, VXGI, ışık haritası pişirme | Yerli `GaussianSplat` (r186) + Spark 2.4, Radix, gaussian-splat-lite | **Sıfır** (zaten kullanıyoruz) | En büyük; haftalık değişim hızlı (kırılımlar) |
| **React Three Fiber + drei + postprocessing** | fiber 9.8.2 kararlı, **10.0 beta.1** (5 Ara 2026); drei 10.7.9; postprocessing 6.39 (Zlib) | v10'da WebGPU **varsayılan**; GLSL araçları `@react-three/fiber/legacy` [K15] | three ile aynı | three ile aynı + drei yardımcıları (`Instances`, `Detailed`, `Bvh`…) | `postprocessing` GLSL → WebGPU'da yok, TSL `RenderPipeline` gerekir | three'ninkiler | Orta: kodu bileşene çevirmek; ~40 KB br ek + three tümüyle yüklenir (ağaç sallama kaybı ~26 KB) | Çok büyük |
| **Babylon.js** | 9.40 (9.0: 26 Mar 2026) · Apache-2.0 | Tam; WGSL yerli (8.0'dan beri); snapshot rendering | İyi ama Safari'de nesne başı maliyet yüksek [K10] | Floating origin + “Large World Rendering”, Frame Graph, kümelenmiş ışık (9.0) | **Fiziksel atmosfer eklentisi**, hacimsel ışık, IBL gölgeleri, alan ışıkları [K16][K17] | Var; 9.0'da **splat gölge atar**, SOG, üçgen splat [K18] | Yüksek: her şey yeniden; paket ~370 KB br (minimal sahne) | Büyük, Microsoft destekli |
| **Babylon Lite** (yeni) | npm `@babylonjs/lite` 1.48 (ilk: 4 Haz 2026) · Apache-2.0 | **Yalnız WebGPU, WebGL yedeği yok** | WebGPU'suz telefonda açılmaz | MeshLoD akışı (`.mlod`) | PBR+IBL; özellik eşitliği “öncelik” | belirsiz | Yüksek + yedek yok | Küçük, genç [K19] |
| **PlayCanvas** (engine + editor) | 2.25.0 · MIT | WebGPU öncelikli, WebGL2 yedek; **compute tabanlı splat çizici** | En iyi splat başarımı iddiası (mobil ~2×, üretici) [K14] | **Splat için otomatik akışlı LOD** (oktree, bütçe; 2.23'te uzaklık temelli); örgü için klasik | kümelenmiş ışık, yumuşak gölge, TAA/SSAO | **Sınıfının en iyisi**: SuperSplat düzenleyici + görüntüleyici, SOG biçimi | Yüksek (ayrı motor); `@playcanvas/react` var; ~414 KB br minimal | Orta-büyük (17,5 bin yıldız) |
| **Needle Engine** | 6.0 alpha / 5.1 kararlı · npm “MIT” | three.js'in **kendi çatalı** (`@needle-tools/three` 0.186) | iyi | Unity/Blender'dan ışık haritası, LOD | Unity/Blender'da pişir | — (doğrulanmadı) | Yüksek: three çatalına bağlanma; ticari koşullar **doğrulanmadı** | Küçük, ticari |
| **CesiumJS** | 1.148 · Apache-2.0 | **Değişiklik listesinde WebGPU yok** (WebGL) [K20] | Ağır | 3D Tiles'ın kendisi (HLOD, akış) | Küre atmosferi, gölge | 3D Tiles içinde splat + **hiyerarşik LOD** (Nis 2026), özel gölgelendirici (1.148) [K21] | Çok yüksek; dünya küresi bize gereksiz | Büyük (GIS) |
| **3DTilesRendererJS** (NASA-AMMOS) | 0.5.5 · Apache-2.0 | README'de WebGPU geçmiyor | iyi (LRU önbellek ayarı şart) | **3D Tiles akışı, HLOD**; nicelenmiş arazi, Deep Zoom, vektör karo | — | — | **Düşük**: three eklentisi (+ Babylon/PlayCanvas/R3F); ~17 KB br ek | Orta (2,6 bin yıldız) [K22] |
| **deck.gl** | 9.4.2 · MIT | “**Üretime hazır değil**”, katman katman; son işlem WebGPU'da yok [K23] | iyi (2B veri) | Veri görselleştirme katmanları | — | — | Bize uymaz (veri haritası) | Büyük (vis.gl) |
| **MapLibre GL + three** | 6.23 · BSD-3 | Proje sayfası “geliyor”; değişiklik listesinde yok | iyi | Vektör karo, bina uzatma, arazi, küre; three özel katmanı [K24] | gölgeli three model örneği | — | Orta; ama bugünkü haritamız zaten kendi yazımımız | Büyük |
| **Godot 4 (web)** | 4.x · MIT | **WebGPU yok**; yalnız Compatibility (WebGL2); C# web'e çıkamaz [K25] | Zayıf; ~23–27 MB (4.1 ölçümü) | motor içi | motor içi | — | Çok yüksek (iframe) | Büyük |
| **Unity 6 (web)** | 6.6 · ticari | WebGPU 6.6'da destekli ama **varsayılan değil**, WebGL2 varsayılan; Safari/Firefox'ta eksik uzantılar, async compute yok [K26] | Orta-zayıf, paket büyük | motor içi | URP | eklentilerle | Çok yüksek (iframe) | Çok büyük |
| **Unreal 5** | ticari | **Resmî web çıktısı yok**; Pixel Streaming = sunucuda GPU, video akışı [K27]; 3. taraf WebGPU port (SimplyStream/Strata, UE 5.6–5.8) [K28] | Akışta iyi görüntü, ama gecikme + kullanıcı başına sunucu | Nanite/Lumen (sunucuda) | en iyi | — | Kabul edilemez (sunucu maliyeti, herkese açık sayfa) | — |
| **Bevy / wgpu (Rust→WASM)** | — · MIT/Apache | wgpu ile WebGPU + WebGL2 | Orta; WASM büyük (eski ölçüm 15–30 MB, sıkıştırılmış ~4 MB) [K29] | motor içi | iyi | — | Çok yüksek (Rust) | Orta |
| **A-Frame** | 1.8.0 (Haz 2026, three r184) · MIT | 1.7'den beri WebGPU+TSL [K30] | iyi | three'ninki | three'ninki | eklenti | Düşük ama gereksiz (XR odaklı HTML katmanı) | Orta |
| **Threlte** (Svelte) / **TresJS** (Vue) | 8.7 / 5.13 · MIT | Threlte `@threlte/core/webgpu`; Tres 5'te deneysel [K31] | three | three | three | three | Yok (biz React'tayız) | Orta |
| **PixiJS 3D** (yeni) | açık beta (12 Kas 2026) · MIT | WebGPU, WebGL2 yedek | kıyasta sahne grafında çok hızlı [K10] | yeni | yeni | — | Yüksek, çok genç [K32] | PixiJS topluluğu |
| **Galacean** (Ant Group) | 1.6.14 · MIT | WebGL (WebGPU görmedim) | mobil odaklı | — | — | — | Yüksek | Çin ağırlıklı |
| **Orillusion** | 0.9.5 · MIT | **Yalnız WebGPU**, “beta, ticari kullanım önerilmez” | WebGPU'suz telefonda yok | — | GI iddiası | — | Yüksek | Durgun [K33] |
| **Wonderland Engine** | 1.6 · ticari (yıllık 120 bin $'a kadar ücretsiz, üstü %10 — **önizleme sitesinden, doğrulanmadı**) | WebGL2 | XR'de iyi | GI sonda hacimleri (1.4) | — | — | Yüksek | Küçük |
| **Filament (web)** | npm 1.53 (2024) · Apache-2.0 | web derlemesi WebGL2; WebGPU web'de **doğrulanmadı** | iyi PBR | — | — | — | Yüksek, web paketi bakımsız görünüyor | — |
| **WAMR3D** (yeni) | — | Rust/WASM, kendi WebGPU çizicisi, three benzeri API | — | — | — | — | Deneysel, ~2 aylık | — |

### 6. Paket boyutu (Deney 1, esbuild + brotli 11, kendi ölçümüm)

Aynı küçük sahne: kamera, yönlü ışık + gölge, kutu, glTF yükleyici.

| Paket | min | gzip | **brotli** |
|---|---|---|---|
| three `WebGLRenderer` (ağaç sallanmış) | 607 KB | 152 KB | **126 KB** |
| three `WebGPURenderer` (+TSL, WebGL2 yedeği içinde) | 1.029 KB | 267 KB | **216 KB** |
| three WebGPU + CityGenerator + SunLight + WaterMesh + GaussianSplat | 1.089 KB | 289 KB | **235 KB** |
| three tümü (`import *`, R3F'nin yaptığı) | 732 KB | — | 152 KB |
| R3F 9 + React + three (boş sahne) | 1.130 KB | 310 KB | 249 KB (React tek başına 58) |
| R3F + drei (`useGLTF`, `OrbitControls`, `Environment`) | 1.272 KB | 354 KB | 286 KB |
| 3DTilesRendererJS + three | 675 KB | 172 KB | 143 KB |
| Spark 2.4 + three (WASM gömülü) | 3.161 KB | 1.057 KB | **782 KB** |
| Babylon.js 9.40 (modüler içe aktarım) | 2.085 KB | 488 KB | 369 KB |
| PlayCanvas 2.25 | 2.069 KB | 532 KB | 414 KB |
| MapLibre GL 6.23 | 965 KB | 256 KB | 213 KB |

Yorum: WebGPU yolu WebGL yolundan ~90 KB (brotli) fazla. Sayfa açılışını (LCP) etkilemez, çünkü 3B sahne zaten
`next/dynamic` ile sonradan yüklenecek (Plan3D'deki gibi). Spark'ın 780 KB'ı göz önünde: C yolunda three'nin yerli
`GaussianSplat`'ı daha hafif seçenek.

### 7. Büyük sahne yönetimi: bizim ölçeğimizde ne lazım

Bizim sahnemiz: tarihî yarımada + Galata + Üsküdar kıyısı, dönem başına **~5.000–50.000 ev**, ~20–40 simge yapı,
yüzlerce gemi, binlerce insan/duman. Bu, “şehir dijital ikizi” değil; tek glTF'e sığmayabilir ama 3D Tiles'a da muhtaç değil.

| Teknik | three.js'te karşılığı | Ne zaman |
|---|---|---|
| Örnekleme | `InstancedMesh` (tek tip ev × binlerce) | Her zaman (A'nın temeli) |
| Toplu çizim | `BatchedMesh` (farklı ev tipleri tek çağrı, örnek başı görünürlük/saydamlık) | 10–30 ev tipi olunca |
| LOD | `LOD`, `BatchedMesh` + BVH örneği (`webgl_batch_lod_bvh`), meshoptimizer ile basitleştirme | Simge yapılar, yakın plan |
| Sahte uzak (impostor) | düz kart dokusu; `three-virtual-geometry` / meshlet hattı (WebGPU) | Uzak semtler |
| Akış | `3d-tiles-renderer` (glTF karoları, HLOD) | Ancak sahne 50–100 MB'ı aşarsa |
| Örtme | `webgpu_occlusion` (sorgu), meshlet hattında GPU ayıklama | Sokak seviyesi “gez” kipinde |
| GPU-güdümlü | `MeshletDrawingPipeline` + `BundleGroup` (yalnız WebGPU, deneysel) | Masaüstü “ultra” seviye; telefonda gerekmez |

Yeni keşif: **`three-virtual-geometry` 0.1.3** (MIT, Ekim 2026), “three.js WebGPU için sanal geometri: otomatik küme LOD
ve GPU'da ayıklama, milyarlarca üçgen”; meshoptimizer + MIT `nanite-webgpu` temelli; durağan örgüler [K34]. three'nin
kendi meshlet hattıyla aynı fikir; ikisi de WebGPU'suz cihazda devre dışı.

### 8. Gölge, su, atmosfer, gerçekçi ışık

| İhtiyaç | three.js (WebGPU / WebGL2) | Babylon 9 | PlayCanvas |
|---|---|---|---|
| Şehir boyu güneş gölgesi | `SunLight` CSM (ikisinde) | CSM | CSM |
| Gün–gece, gökyüzü | `SkyMesh` (TSL) / `Sky` | **Fiziksel atmosfer eklentisi** (gökyüzü + hava perspektifi) [K16] | skybox |
| Fiziksel atmosfer + bulut | takram `three-geospatial`: atmosfer + hacimsel bulut (MIT, beta; WebGPU yeniden yazımı: atmosfer bitti, bulut sürüyor) [K35] | yerli | — |
| Su | `WaterMesh` (yansımalı düz su), okyanus, compute su / `Water` (GLSL) | su malzemesi | — |
| Dolaylı ışık (GI) | sonda ızgarası (ikisinde), SSGI, **VXGI (yalnız WebGPU)**, `LightMapper` pişirme; `three-gpu-pathtracer` (WebGPU örneği var) ön-render için | IBL gölgeleri, OpenPBR | ışık haritası |
| Gece ışıkları | `ClusteredLighting` | kümelenmiş ışık | kümelenmiş ışık |
| Sis, hacimsel ışık | `webgpu_volume_lighting`, `webgpu_fog_height`, `webgpu_custom_fog_scattering` | hacimsel ışık (9.0) | — |

Telefon notu: SSGI/VXGI/hacimsel ışık telefonda pahalı. Telefonda doğru yol **pişirilmiş ışık** (ışık haritası veya sonda
ızgarası bir kez pişer, sonra bedava) + CSM'nin 2 kademesi + TAAU ile düşük çözünürlükten büyütme.

### 9. Gaussian splat (C yolu) motorlara göre

| Seçenek | Çizerici | Akış / LOD | Not |
|---|---|---|---|
| three yerli `GaussianSplat` (r186) | `WebGPURenderer` (WebGL2 yedeği dahil) | kesit ayıklama, SH, ışın seçimi | ek paket yok [K5][K6] |
| Spark 2.4 (World Labs) | `WebGLRenderer` (WebGL2, “%98+ cihaz”) | 2.0'dan beri **LoD ağacı + `.RAD` akış** (HTTP Range) | ~650 KB br ek [K36] |
| Spark Radix 0.0.x | `WebGPURenderer`, GPU'da radix sıralama, tek çizim | — | M3 Max'te Spark'tan 1,37× (üretici) [K37] |
| gaussian-splat-lite 1.11 | WebGPU/WebGL2 | akışlı LOD, PLY/SPZ/SOG/RAD/LCC2 | yeni keşif [K13] |
| PlayCanvas / SuperSplat | WebGPU compute + WebGL2 | **otomatik akışlı LOD, bütçe** | 24M splat 60 fps (masaüstü, üretici) [K14] |
| Babylon 9 | ikisi | — | splat gölge atar [K18] |
| CesiumJS | WebGL | 3D Tiles hiyerarşik LOD | coğrafi [K21] |

Ayrıntı 10 numaralı belgede; burada sonuç: **C yolu için motor değiştirmeye gerek yok**, three'nin yerli splat'i ya da
Spark yeter; çok büyük sokak taramalarında PlayCanvas'ın akışlı LOD'u ayrı bir görüntüleyicide değerlendirilebilir.

## Bize uygunluk

### A — Yaşayan maket (kodla üretilmiş, stilize, telefonda akıcı)
- **Yarar:** three.js. r187'nin üreteçleri (`CityGenerator`, `PersonGenerator`, `TreeGenerator`, `ForestGenerator`) tam
  bu işin şablonu: tohumla üretim, TSL malzemede örnek başına renk çeşitlemesi (`hash(seed)`), az sayıda örneklenmiş çizim.
  Kendi “Bizans evi / Osmanlı ahşap evi / cami” üreteçlerimizi aynı desende yazarız. `SunLight` + `SkyMesh` + `WaterMesh`
  + kalite seviyeleri (Plan3D'den) yeter.
- **Çizerici:** **`WebGPURenderer`** ile başla (TSL bir kez yazılır, WebGPU'da compute'lu kalabalık/duman, WebGL2'de
  kendiliğinden yedek). Şart: sahne **az sayıda büyük çizimle** kurulmalı (Deney 2: ayrı nesnelerde WebGPURenderer yavaş).
  Telefonda alt sınır cihazı (WebGPU'suz Android) WebGL2 yedeğinde test edilmeli.
- **Yaramaz:** Babylon/PlayCanvas (yeniden yazım, 3× paket), Cesium/deck.gl (harita aracı), oyun motorları (paket, iframe).

### B — Gerçekçi canlandırma (satın alınmış/yaptırılmış modeller, ön-render videolar)
- **Yarar:** Canlı sahnede yine three.js (glTF + KTX2 + Meshopt, `LightProbeGrid`/`LightMapper` ile pişirilmiş ışık,
  `LOD`). **Ön-render** için mevcut `scripts/tarih/video` hattı (başsız tarayıcıda three) WebGPU'ya taşınırsa SSGI/VXGI/
  hacimsel ışık ve hatta `three-gpu-pathtracer` ile **telefonun kaldıramayacağı kaliteyi videoya** çizebiliriz.
  Blender (Cycles/EEVEE) veya Unreal (Movie Render Queue) da yalnız **video üretim aracı** olarak bu yola girer (11. belge).
- **Yaramaz:** Unreal Pixel Streaming (kullanıcı başına GPU sunucusu; herkese açık sayfa için sürdürülemez),
  Unity/Godot web derlemesi.

### C — Yapay zekâ sokak sahneleri (splat, “yorum” etiketiyle)
- **Yarar:** three'nin yerli `GaussianSplat`'ı (yeni bağımlılık yok, `WebGPURenderer` ister) ya da Spark 2.x (WebGL,
  akışlı LOD). Splat'i örgü sahneyle aynı derinlikte karıştırmak three'de doğal.
- **Ayrı seçenek:** büyük splat'ler için PlayCanvas/SuperSplat görüntüleyicisini ayrı bir “sahneye gir” kipinde gömmek
  (sayfa yığınına karışmaz). Karar ancak splat boyutları belli olunca (10. belge).

## Denemeler (dosyalar `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a06/`)

**Deney 1 — paket boyutu.** `src/*.js` küçük sahneler, `esbuild --bundle --minify`, brotli 11. Sonuç §6'daki tablo.

**Deney 2 — işlemci tarafı çizim maliyeti** (`www/bench.html`, `bench.mjs`, `bench-results.jsonl`). Chrome 158 başsız,
**SwiftShader** (yazılımsal GPU) — bu yüzden mutlak kare hızı anlamsız; ölçülen, `renderer.render()` çağrısının ana iş
parçacığında harcadığı süre (JS + komut hazırlama). 128×128 tuval, 4 geometri × 4 malzeme, 40 karenin medyanı.
`gl` = `WebGLRenderer`, `gpugl` = `WebGPURenderer({forceWebGL:true})`, `gpu` = `WebGPURenderer` (WebGPU).

| Sahne | N | görünür çizim (gl) | gl medyan / ilk kare | gpugl medyan / ilk | gpu medyan / ilk |
|---|---|---|---|---|---|
| ayrı `Mesh` | 1.000 | 270 | 0,7 / 34 ms | 1,2 / 73 ms | 1,0 / 59 ms |
| ayrı `Mesh` | 4.000 | 1.111 | 2,1 / 26 ms | 3,2 / 94 ms | 4,3 / 100 ms |
| ayrı `Mesh` | 10.000 | 2.775 | **5,6** / 30 ms | **13,1** / 151 ms | **11,0** / 185 ms |
| `InstancedMesh` ×4 | 4.000 | 4 | 0,3 / 23 ms | 0,6 / 56 ms | 0,6 / 42 ms |
| `InstancedMesh` ×4 | 40.000 | 4 | **0,4** / 27 ms | **0,9** / 57 ms | **0,6** / 54 ms |
| `BatchedMesh` | 4.000 | 1 | 0,7 / 53 ms | 1,0 / 111 ms | 1,2 / 87 ms |
| `BatchedMesh` | 40.000 | 1 | 4,7 / 323 ms | 5,7 / 462 ms | 5,7 / 344 ms |

Okuma: (1) ayrı nesnelerde `WebGPURenderer` her iki arka uçta 1,5–2,3× yavaş, ilk kare 2–6× yavaş — forum raporu ve
bağımsız kıyasla tutarlı. (2) **Örneklemede fark önemsiz**: 40.000 ev < 1 ms. (3) `BatchedMesh` 40.000'de işlemci
tarafında ayıklama/sıralama yüzünden ~5 ms; çok sayıda örnekte `InstancedMesh` daha ucuz, `BatchedMesh` çeşitlilik için.
(4) Gerçek GPU kazancı (compute) bu ortamda ölçülemez; telefonda ölçüm 14. belgede/sonraki fazda yapılmalı.

**Deney 3 — three.js `CityGenerator` WebGL2 yedeğinde çalışıyor mu** (`www/city.html`, `city.mjs`, `city-gpu.png`,
`city-gpugl.png`; 390×844). Tohum 3: 37 örgü, 374 örnek, **0,75 M üçgen**, üretim ~150 ms (yazılımsal CPU'da), çizim
medyanı 1,1 ms (WebGPU) / 1,4 ms (WebGL2 yedeği); WebGL2 yedeğinde ilk kare 1,0 s (gölgelendirici derleme, SwiftShader).
Görüntü iki arka uçta da doğru. Sonuç: TSL ile yazılmış üreteç deseni yedek yolda da çalışıyor.

## Net öneri

1. **Mevcut three.js ile devam.** Yeni 3B şehir için **`three/webgpu` + TSL** ile yaz; `WebGPURenderer` WebGPU'yu
   destekleyen cihazda WebGPU, ötekinde WebGL2 kullanır. Plan3D gibi `WebGLRenderer`'da kalan eski kodu taşımaya gerek yok
   (ayrı sayfa). Tek dikkat: Plan3D'deki `EffectComposer`/`GTAOPass` deseni yeni sahnede kullanılamaz; TSL
   `RenderPipeline` + `ao()`/`traa()` kullanılır.
2. **Mimari kural:** ev/insan/gemi/ağaç = `InstancedMesh`/`BatchedMesh`; çizim çağrısı bütçesi (önerilen kural, ölçüm değil; 14. belgede ölçülmeli) telefonda ~100–200,
   masaüstünde ~500. Kalabalık ve duman WebGPU'da compute ile, WebGL2'de köşe gölgelendiricide zamana bağlı animasyonla
   (aynı TSL kodundan iki yol: `renderer.backend.isWebGPUBackend`).
3. **WebGL2 yedeği şart** (Firefox Android, Samsung Xclipse, iOS < 26, eski Android). Yalnız-WebGPU özellikler
   (VXGI, meshlet hattı, compute simülasyonu) **yalnız “yüksek” kalite seviyesinde** ve yedeği olarak.
   `prefers-reduced-motion`'da canlılık durur, sahne durağan çizilir.
4. **Başka motora ne zaman geçilir?** (a) C yolunda çok büyük (yüz milyonlarca) splat sokak taramaları akıtılacaksa:
   PlayCanvas/SuperSplat görüntüleyicisi **ayrı kip** olarak; (b) fiziksel atmosfer/hacimsel bulut şart ve takram'ın
   WebGPU sürümü yetmezse Babylon'un atmosferi — ama bu tek başına motor değişikliğine değmez; (c) hiçbir koşulda
   Unity/Unreal/Godot web derlemesi değil; Unreal/Blender ancak ön-render video aracı.
5. **R3F'ye geçme.** v10 beta; bizim imperatif + GSAP kaydırma desenimiz çalışıyor; React yalnız kabuk ve kartlar için.
6. **Sürüm disiplini:** three her 1–2 ayda kırıcı değişiklik getiriyor (geçiş rehberi uzun). `three` sürümünü sabitle
   (`0.187.x`), yükseltmeyi ayrı küçük işte yap, geçiş rehberini oku.

## Açık kalanlar / doğrulanamayanlar

- **Gerçek telefonda ölçüm yok.** Deney 2 yazılımsal GPU'da; orta sınıf Android (WebGL2 yedeği) ve iPhone (Safari 26
  WebGPU) üzerinde kare hızı ve ısınma ölçülmeli (14. belge / pilot fazı).
- iOS 26 ve Android 12+/Adreno-Mali kurulu tabanının **Türkiye'deki payı** bulunamadı; WebGPU erişim oranı yalnız
  PlayCanvas'ın “~%85” beyanı (doğrulanmadı).
- Bu ortamdan `threejs.org`, `discourse.threejs.org`, `blog.playcanvas.com`, `arxiv.org` açılamadı; bu sayfalardaki
  iddialar arama motoru özetinden alındı (kaynak listesinde işaretli). WebSplatter (arXiv 2602.03207, WebGPU splat,
  cihazlar arası) makalesi okunamadı.
- Needle Engine'in ticari lisans koşulları, Wonderland Engine fiyatı (önizleme sitesi), Filament web'in WebGPU durumu,
  Galacean'ın WebGPU planı, PlayCanvas editörünün açık kaynak olup olmadığı **doğrulanmadı**.
- Unity 6.6 WebGPU'nun mobil tarayıcı başarımı için kaynak bulunamadı.
- Web araması kotası çalışmanın sonunda doldu; takram atmosferinin WebGPU sürümünün yayın tarihi ve r188'in kesin içeriği
  aranamadı (geçiş rehberinden kısmen).

## Derinlik turu (20 Ara 2026)

Dün gece ağ ve arama kotası yüzünden açılamayan sayfalar bugün doğrudan okundu (GitHub sürüm sayfaları, three.js wiki'nin
ham metni, forum iletileri JSON olarak, WebKit blogu, caniuse ham verisi, takram deposu, npm kayıtları). threejs.org ve
GitHub API'si bu oturumda da kapalıydı; yerine GitHub web sayfaları, `raw.githubusercontent.com` ve sitedeki
`node_modules/three` (0.187.0) kaynak kodu kullanıldı.

### Doğrulananlar

| İddia (belgede) | Sonuç | Kaynak |
|---|---|---|
| r187 en son sürüm (30 Eki 2026) | **Doğru.** npm `latest` = 0.187.0; r188 **henüz çıkmadı** (20 Ara). `dev` dalında `REVISION = '188dev'` | [K13][K45] |
| `WebGPURenderer` WebGPU yoksa kendiliğinden WebGL2'ye düşer | **Doğru**, kaynak kodda: `forceWebGL` yoksa önce `WebGPUBackend`, olmazsa `getFallback()` ile `WebGLBackend` ve konsola “WebGPU is not available, running under WebGL2 backend” uyarısı. Yani ayrıca bir şey yazmaya gerek yok; ama hangi arka uçta olduğumuzu `renderer.backend.isWebGPUBackend` ile okuyup kalite seviyesini ona göre seçmeliyiz | [K43] |
| `SunLight` r186'da, iki çizicide | **Doğru.** r186: WebGL'e CSM'li `SunLight` (#34221), WebGPU desteği (#34259), kademe sayısı 2'ye indi, addon'a taşındı (#34326); r187: “yalnız büyük sahnelerde kullan” (#34586) | [K39] |
| Yerli `GaussianSplat` r186 | **Doğru.** r186: TSL ile WebGPU/WebGL çizici + glTF (#33950), SH (#34215), kesit ayıklama (#34254), ışın seçimi (#34284); `GaussianSplatMesh` → `GaussianSplat` (#34306). r188'de yeni `antialiased`/`filterSize` seçenekleri (eğitimle eşleşmeli; SPZ'de dosyadan okunur) | [K39][K4] |
| VXGI, meshlet hattı, `LightMapper`, kümelenmiş ışık | **Doğru**, sürümleri: `VXGINode` r186 (#34402); `MeshletDrawingPipeline` + `VisibilityBufferDrawingPipeline` r187 (#35191); `LightMapper` r187 (#34991); `ClusteredLighting` r187'de **WebGL2 yedeği** de kazandı (#34978) | [K39] |
| Geçiş notları: `PostProcessing` → `RenderPipeline`, `renderAsync()` düştü, `PCFSoftShadowMap` kalktı, `SSRPass`/`TAARenderPass` r188'de kalkıyor | **Doğru**, sürümleri: `RenderPipeline` 182→183; `renderAsync` 180→181; `PCFSoftShadowMap` 185→186; `SSRPass`, `TAARenderPass` 187→188 bölümünde | [K4] |
| Safari 26 WebGPU varsayılan açık | **Doğru** (WebKit, 15 Eyl 2025: “now shipping in Safari 26.0 for macOS, iOS, iPadOS, and visionOS”; WebKit three.js'i Safari 26'da “work great” diye anıyor). Masaüstü için Tahoe kısıtı satırında düzeltildi | [K41][K1] |
| PlayCanvas'ın “WebGPU ~%85” beyanı | **Doğrulandı, kaynağı caniuse.** caniuse (17 Ara 2026 verisi): küresel **%86,74 tam + %3,25 kısmi** | [K14][K42] |
| WebGPURenderer çok nesnede yavaş ([K8]) | **Doğru**, kök neden açık hata #30560 (nesne başı UBO/bağlama grubu); bakımcılar “WebGPU'ya özgü bir şeye ihtiyacın yoksa `WebGLRenderer`'da kal” diyor | [K8][K40] |
| takram atmosferi: “WebGPU yeniden yazımı: atmosfer bitti, bulut sürüyor” | **Doğru, ama ince ayrıntılı.** README tablosu: atmosphere “Done”, clouds “Work in progress”, core “Done”. WebGPU girişi `@takram/three-atmosphere/webgpu`: ilk kez **0.15.0 (1 Kas 2025)**, 0.18.0'dan beri three ≥ 0.182 ister. Son sürüm **0.19.1** (npm: 6 May 2026; değişiklik günlüğü 26 May yazıyor). `WEBGPU.md` hâlâ “work-in-progress” diyor; paket “Beta” | [K44] |

### Düzeltilenler (satırında işaretlendi)

| Yer | Eski | Doğrusu |
|---|---|---|
| Kısaca 2, §2 tablo | Safari macOS 26'da varsayılan açık | Yalnız **macOS 26 Tahoe**'da; eski macOS'ta Safari 26 olsa da kapalı |
| Kısaca 2, §2 tablo | Samsung Xclipse “planlanmadı” | gpuweb wiki: “👷 TBD” (çalışılıyor, tarih yok) |
| §3 tablo, `LightProbeGrid` | r187–188 | **r184**'te geldi; r186'da WebGPU sürümü; r187'de 4× hızlı pişirme |
| §3 “Bilinen zayıflık” | `forceWebGL` ile “aynı” | 10,3 ms / ilk kare 344 ms (daha kötü); r182 gerilemesi r183'te giderildi (bakımcı beyanı) |

### Yeni bulunanlar

| Bulgu | Neden önemli | Kaynak |
|---|---|---|
| **r188 (henüz yayımlanmadı) kırılımları:** `Water2`, `Refractor`, `WaterRefractionShader` **kaldırılıyor**; `ProgressiveLightMap` kaldırılıyor (yerine `ProgressiveLightMapGPU`, WebGPU); `LightProbe` kullanımdan kalkıyor ve **artık ışık vermiyor**; `AmbientLight`/`HemisphereLight` artık yansıma da ekliyor; standart malzemede çok sekmeli AO (AO zayıflar, `GTAONode.scale` artırılmalı); `Float16BufferAttribute` `Float16Array` ister | 12 numaralı belge (canlılık) ve 18 (matris) `Water2`'yi öneriyor: r188'e geçince **`Water2` yok**. Ya `WaterMesh`/`Water2Mesh` (TSL) seçilmeli ya da `three` 0.187.x'te sabit kalınmalı (06 öneri 6 bunu zaten söylüyor). Işık ve AO değişiklikleri r188'e geçişte sahnenin görünüşünü değiştirir: yükseltme ayrı, görsel karşılaştırmalı bir iş olmalı | [K4] |
| r185'te `CityGenerator` (#33817), `TerrainGenerator`/`ForestGenerator` (#33873) geldi; r186–187'de iyileştirildi | 07'deki “r186'dan beri” düzeltildi; üreteçler **dört sürümdür** pakette | [K39] |
| caniuse iOS kırılımı: iOS Safari kullanımının **~%75**'i iOS 26+ (WebGPU'lu), **~%25**'i iOS 26 öncesi (WebGPU'suz) | iPhone ziyaretçilerinin dörtte biri WebGL2 yedeğine düşer: “iPhone = WebGPU” varsayımı yanlış olur. 14'teki test cihazı listesine **iOS 18'li bir iPhone** da eklenmeli | [K42] (kendi hesabım, caniuse `usage_global`) |
| caniuse Samsung Internet 24+ için WebGPU'yu “var” sayıyor; gpuweb wiki ise Xclipse GPU'yu “TBD” diyor | Tarayıcı sürümü destekliyor olsa da GPU engel listesi yüzünden Exynos/Xclipse'li Galaxy'de WebGPU açılmayabilir; **sürüm tablosuna değil cihazda `navigator.gpu.requestAdapter()` sonucuna** güvenilmeli | [K42][K1] |
| GitHub #30560 (çok nesnede UBO yükü) 2025'ten beri açık; Eylül 2026'da r186 WebGL2 yedeğinde ek işlemci gerilemesi bildirildi, yanıtsız | “Az sayıda büyük çizim” kuralı (öneri 2) şart; WebGL2 yedeğinde üreteç sahneleri ayrıca ölçülmeli | [K40] |
| takram deposunda son işleme **27 May 2026**; ~7 aydır sessiz | “Fiziksel atmosfer” için takram'a bağlanmak bakım riski taşır; three'nin kendi `SkyMesh`'i (r186'da gerçekçi bulut eklendi, #33942) daha güvenli ilk seçim | [K44][K39] |
| `three-virtual-geometry` (MIT, 0.1.3) README'si: M4 Pro'da 5,7 milyar üçgen 160–230 fps, kare başına ≤ 0,6 ms işlemci | Üretici ölçümü; yalnız WebGPU. Masaüstü “ultra” için ilginç, telefonda gereksiz (değerlendirme değişmedi) | [K34] |

### Diğer belgelerle tutarlılık

- **10 (nöral):** “yerli `GaussianSplat` yalnız `WebGPURenderer` (WebGL2 yedeği dahil)” ile r186 notları (#33950 “for WebGPU/WebGL”) **uyumlu**. r188'deki `antialiased`/`filterSize` seçenekleri 10'a not olarak eklenmeli (bu belgenin kapsamında değil).
- **14 (performans):** Safari 26 WebGPU [S29] ve iOS 26'nın ilk aylarındaki sorunlar ile **uyumlu**; 14'ün “≤ 100 çizim” bütçesi 06'nın “100–200” önerisinden sıkı, 14 daha güncel (14 bunu zaten not etmiş). Yeni: iPhone trafiğinin ~%25'i WebGPU'suz.
- **12 (canlılık) ve 18 (matris):** `Water2` önerisi r188 ile **çelişecek** (yukarıda). 12'nin takram “WebGPU/TSL sürümü ayrı ve çalışır” ifadesi doğru, ama bakım sessizliği eklenmeli.

### Hâlâ açık kalanlar

- **Gerçek telefonda ölçüm** hâlâ yok (Galaxy A WebGL2 yedeği, iOS 26 ve iOS 18 iPhone).
- r188'in çıkış tarihi ve kesin içeriği: yalnız geçiş rehberinin 187→188 bölümü okundu; sürüm notu yok. threejs.org (resmî kılavuz) bu oturumda da açılmadı (DNS); `WebGPURenderer` kılavuz sayfası okunamadı, yerine kaynak kod okundu.
- Babylon.js 9 duyurusu (blogs.windows.com) ve Babylon snapshot belgesi bu oturumda da tam okunamadı (sayfa boş döndü); [K11], [K16] hâlâ arama özetinden.
- iOS 26'nın desteklediği en eski iPhone (donanım alt sınırı) bu turda doğrulanmadı.
- Türkiye'ye özgü tarayıcı/iOS sürüm payı bulunamadı; caniuse rakamları küresel.

## Kaynaklar (erişim: 2026-12-19)

- [K1] gpuweb, *Implementation Status* (wiki, 2 Eki 2026 güncel) — https://github.com/gpuweb/gpuweb/wiki/Implementation-Status — tarayıcı/platform bazında WebGPU durumu; birincil kaynak.
- [K2] web.dev, *WebGPU is now supported in major browsers* (25 Kas 2025) — https://web.dev/blog/webgpu-supported-major-browsers — Safari 26 ile tüm büyük tarayıcılarda (doğrulandı 20 Ara).
- [K3] three.js GitHub sürüm notları r181–r187 — https://github.com/mrdoob/three.js/releases — SunLight/CSM, BatchedMesh, WebGPU düzeltmeleri.
- [K4] three.js *Migration Guide* (wiki) — https://github.com/mrdoob/three.js/wiki/Migration-Guide — r180→r188 kırıcı değişiklikleri, LightProbeGrid, RenderPipeline.
- [K5] Radiance Fields, *three.js Merges a Native Gaussian Splat Renderer for WebGPU in r186* — https://radiancefields.com/three.js-merges-a-native-gaussian-splat-renderer-for-webgpu-in-r186 — yerli splat (arama özetinden; addon kaynağıyla doğrulandı).
- [K6] three.js r187 paket kaynağı (`examples/jsm/objects/GaussianSplat.js`, `lights/SunLight.js`, `lighting/*`, `pipelines/*`, `generators/*`) — https://www.npmjs.com/package/three — addon başlık yorumları doğrudan okundu.
- [K7] three.js r187 örnek listesi — https://raw.githubusercontent.com/mrdoob/three.js/r187/examples/files.json — 243 WebGPU örneği (city/meshlets/ocean/vxgi/sunlight…).
- [K8] three.js forumu, *WebGPURenderer ~2× slower CPU and 5–10× slower first frame than WebGLRenderer on many-mesh scenes (r183)* — https://discourse.threejs.org/t/webgpurenderer-2x-slower-cpu-and-5-10x-slower-first-frame-than-webglrenderer-on-many-mesh-scenes-r183-same-on-both-backends/91904 — (doğrulandı 20 Ara; `…/t/91904.json` ile curl).
- [K9] three.js forumu, *[WebGPU] Significant performance drop and shadow quality regression in r182 vs WebGL r170* — https://discourse.threejs.org/t/webgpu-significant-performance-drop-and-shadow-quality-regression-in-r182-vs-webgl-r170/89322 — (doğrulandı 20 Ara; 4 ileti, 20–21 Oca 2026, bakımcı yanıtı r183'e işaret ediyor).
- [K10] endel, *webgpu-webgl-benchmarks* — https://github.com/endel/webgpu-webgl-benchmarks — beş motorun tekrarlanabilir WebGPU/WebGL2 kıyası (three r187, Babylon 9.36, PlayCanvas 2.24); en değerli ölçüm kaynağı.
- [K11] Babylon.js belgesi, *WebGPU Snapshot Rendering* — https://documentation-epx38z8s4-babylonjs.vercel.app/setup/support/webGPU/webGPUOptimization/webGPUSnapshotRendering — render bundle ile çizim yükü azaltma ve kısıtları (arama özetinden).
- [K12] abratabia, *WebGL vs WebGPU for Games* — https://www.abratabia.com/webgl/webgl-vs-webgpu.php — yöntemsiz blog rakamlarına örnek (güvenilmez diye anıldı).
- [K13] npm kayıt verileri (`npm view`) — https://www.npmjs.com — three, R3F, drei, Babylon, PlayCanvas, Needle, Cesium, deck.gl, MapLibre, Threlte, TresJS, Galacean, Orillusion, Spark, gaussian-splat-lite, @babylonjs/lite, three-virtual-geometry sürüm/lisans/tarih.
- [K14] PlayCanvas Blog, *New in SuperSplat: WebGPU and Streaming Bring Huge Performance Wins* (3 Haz 2026) — https://blog.playcanvas.com/new-in-supersplat-webgpu-and-streaming-bring-huge-performance-wins — compute splat, akışlı LOD, “WebGPU ~%85” (kaynağı caniuse); iPhone 13 Pro Max'te 1–4M splat WebGL2 38→20 fps, WebGPU 78→42 fps (~2×) (doğrulandı 20 Ara); ayrıca https://developer.playcanvas.com/user-manual/gaussian-splatting/building/lod-streaming/
- [K15] pmndrs, *react-three-fiber releases* — https://github.com/pmndrs/react-three-fiber/releases — v10 beta.1 (5 Ara), WebGPU varsayılan, `/legacy`.
- [K16] Microsoft Windows Developer Blog, *Announcing Babylon.js 9.0* (26 Mar 2026) — https://blogs.windows.com/windowsdeveloper/2026/03/26/announcing-babylon-js-9-0/ — kümelenmiş ışık, hacimsel ışık, atmosfer, büyük dünya (arama özetinden).
- [K17] Microsoft Windows Developer Blog, *Announcing Babylon.js 8.0* (27 Mar 2025) — https://blogs.windows.com/windowsdeveloper/2025/03/27/announcing-babylon-js-8-0/ — yerli WGSL, IBL gölgeleri, alan ışıkları.
- [K18] Radiance Fields, *Babylon.js V9.0: 3DGS Gets Shadows, SOGs, and Triangle Splatting Support* — https://radiancefields.com/babylon.js-v9.0-3dgs-gets-shadows-sogs-and-triangle-splatting-support-announced
- [K19] BabylonJS, *Babylon-Lite* (README + `docs/lite/00-welcome.md`) — https://github.com/BabylonJS/Babylon-Lite — yalnız WebGPU, 19× küçük, 3–4× hızlı (üretici).
- [K20] CesiumGS, *CHANGES.md* — https://raw.githubusercontent.com/CesiumGS/cesium/main/CHANGES.md — WebGPU girdisi yok; splat düzeltmeleri, 1.148 özel gölgelendirici.
- [K21] Cesium Blog, *Introducing 3D Gaussian Splats with Hierarchical Level of Detail Using 3D Tiles* (27 Nis 2026) — https://cesium.com/blog/2026/04/27/3d-gaussian-splats-lod/
- [K22] NASA-AMMOS, *3DTilesRendererJS* (README, CHANGELOG) — https://github.com/NASA-AMMOS/3DTilesRendererJS — three/Babylon/PlayCanvas/R3F, LRU önbellek uyarısı.
- [K23] deck.gl belgesi, *WebGPU* — https://deck.gl/docs/developer-guide/webgpu — “still a work in progress and is not production ready” (doğrulandı 20 Ara).
- [K24] MapLibre GL JS örnekleri, *Add a 3D model using three.js* / *on globe* / *with shadow* — https://maplibre.org/maplibre-gl-js/docs/examples/add-a-3d-model-using-threejs/
- [K25] Godot belgeleri (master), *Exporting for the Web* — https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/export/exporting_for_web.rst — WebGPU yok, C# web'e çıkmaz.
- [K26] Unity Manual 6.6, *WebGPU limitations* — https://docs.unity3d.com/Manual/WebGPU-limitations.html — Safari/Firefox'ta bazı uzantılar yok, web'de yalnız pişirilmiş GI (doğrulandı 20 Ara) — ve *Web graphics APIs* https://docs.unity3d.com/Manual/web-graphics-apis-intro.html (arama özetinden).
- [K27] Epic, *Pixel Streaming 2 overview* — https://dev.epicgames.com/documentation/unreal-engine/pixel-streaming-2-overview-in-unreal-engine — ve maliyet tartışması https://forums.unrealengine.com/t/pixel-streaming-cost/660659
- [K28] GamesBeat, *SimplyStream unlocks web compatibility for Unreal Engine 5 (WebGPU)* — https://gamesbeat.com/simplystream-unlocks-web-compatibility-for-unreal-engine-5-enabling-high-quality-webgpu-gaming-in-the-browser/ — 3. taraf port.
- [K29] Bevy, *Bevy + WebGPU* — https://bevy.org/news/bevy-webgpu/ — ve Bevy Cheatbook WASM boyutu (0.12, eski) https://bevy-cheatbook.github.io/platforms/wasm/size-opt.html
- [K30] A-Frame Blog, *A-Frame 1.8.0* — https://aframe.io/blog/aframe-v1.8.0/ — three r184; WebGPU 1.7'de.
- [K31] Threlte `packages/core/CHANGELOG.md` — https://github.com/threlte/threlte — `@threlte/core/webgpu`; TresJS *web-gpu* belgesi https://tresjs-docs.netlify.app/api/advanced/web-gpu
- [K32] PixiJS Blog, *Introducing PixiJS 3D* (12 Kas 2026) — https://pixijs.com/blog/pixi-3d-open-beta — açık beta; Safari/iPhone'da ayıklama işlemcide, büyük toplu çizimde compute'a geçiyor (doğrulandı 20 Ara).
- [K33] Orillusion README — https://github.com/Orillusion/orillusion — yalnız WebGPU, beta; Galacean README https://github.com/galacean/engine — WebGL.
- [K34] `three-virtual-geometry` README — https://unpkg.com/three-virtual-geometry@0.1.3/README.md — küme LOD, GPU ayıklama; 0.1.3 (10 Eki 2026), MIT; ölçümler üreticinin (M4 Pro, Chrome 154) (doğrulandı 20 Ara).
- [K35] takram, *three-geospatial* — https://github.com/takram-design-engineering/three-geospatial — atmosfer/bulut, WebGPU yeniden yazım durumu.
- [K36] sparkjsdev, *Spark* README — https://github.com/sparkjsdev/spark — ve World Labs, *Spark 2.0* https://www.worldlabs.ai/blog/spark-2.0 — LoD, `.RAD` akış.
- [K37] Radiance Fields, *Spark Radix Brings WebGPU Splat Rendering to three.js* — https://radiancefields.com/spark-radix-brings-webgpu-splat-rendering-to-threejs
- [K38] Proje kodu — `components/plan/Plan3D.tsx`, `components/plan/three/{quality,post,scene}.ts`, `components/tarih/{FilmMap,Stage}.tsx`, `scripts/tarih/video/scene.html`, `scripts/tarih/README.md` — mevcut kullanım envanteri.
- [K39] three.js GitHub sürüm sayfaları r184 (16 Nis 2026), r185 (1 Tem), r186 (24 Eyl; npm 0.186.0: 8 Eyl), r187 (30 Eki) — https://github.com/mrdoob/three.js/releases/tag/r186 (ve `…/tag/r184`, `r185`, `r187`) — PR numaralarıyla değişiklikler (doğrudan okundu, erişim 2026-12-20).
- [K40] mrdoob/three.js #30560, *WebGPURenderer: Current UBO system has severe performance issues with many render items* — https://github.com/mrdoob/three.js/issues/30560 — açık, “High priority”; son etkinlik 15 Eyl 2026 (erişim 2026-12-20).
- [K41] WebKit, *WebKit Features in Safari 26.0* (15 Eyl 2025) — https://webkit.org/blog/17333/webkit-features-in-safari-26-0/ — “WebGPU … now shipping in Safari 26.0 for macOS, iOS, iPadOS, and visionOS” (curl ile okundu, erişim 2026-12-20).
- [K42] caniuse ham verisi, `features-json/webgpu.json` ve `fulldata-json/data-2.0.json` (güncelleme 17 Ara 2026) — https://github.com/Fyrd/caniuse — WebGPU küresel %86,74 tam + %3,25 kısmi; masaüstü Safari notu “only enabled by default on macOS 26 Tahoe or later”; iOS sürüm payları (erişim 2026-12-20).
- [K43] three.js r187 kaynak kodu, `src/renderers/webgpu/WebGPURenderer.js` ve `src/renderers/common/Renderer.js` (`getFallback`) — https://github.com/mrdoob/three.js/blob/r187/src/renderers/webgpu/WebGPURenderer.js — otomatik WebGL2 yedeği (yerel `node_modules/three` 0.187.0'dan okundu, 2026-12-20).
- [K44] takram-design-engineering/three-geospatial — README (“Status of WebGPU support”), `packages/atmosphere/WEBGPU.md`, `packages/atmosphere/CHANGELOG.md`, commit listesi — https://github.com/takram-design-engineering/three-geospatial ; npm `@takram/three-atmosphere` 0.19.1, `@takram/three-clouds` 0.7.6 (MIT) (erişim 2026-12-20).
- [K45] three.js `dev` dalı `src/constants.js` (`REVISION = '188dev'`) — https://raw.githubusercontent.com/mrdoob/three.js/dev/src/constants.js — ve npm kaydı (`latest` 0.187.0) (erişim 2026-12-20).
