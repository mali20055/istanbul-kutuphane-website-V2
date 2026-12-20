# 14 — Performans ve teslim: 3B tarihî şehrin bütçesi

2026-12-20 · araştırma ~80 dk (+ önceki oturumun ölçümlü deneyi) · 49 dış kaynak + 6 iç belge/kod · 2 ek ölçüm

> Terimler: **Kare süresi** = bir görüntüyü çizmenin aldığı süre (16,7 ms = 60 fps, 33 ms = 30 fps). **p95** = karelerin
> %95'inin altında kaldığı süre; "takılma" ortalamada değil burada görünür. **Çizim çağrısı** = işlemcinin ekran kartına
> "şunu çiz" demesi. **Üçgen** = 3B yüzeyin en küçük parçası. **Doku belleği** = resimlerin ekran kartında kapladığı yer
> (dosya boyutundan çok daha büyük olabilir). **dpr** = cihaz piksel oranı; telefonda 3 demek her CSS pikseli için 9 gerçek
> piksel çizmek. **LOD** = uzaktaki nesneyi daha sade çizmek; **HLOD** = uzaktaki *bir mahalleyi* tek sade parça çizmek;
> **impostor** = uzaktaki nesnenin önceden çekilmiş resmini düz kartta göstermek. **meshopt / Draco** = 3B geometri
> sıkıştırma; **KTX2/Basis** = ekran kartında sıkışık kalan doku biçimi. **CDN** = dosyaları ziyaretçiye yakın sunuculardan
> dağıtan ağ.

## Kısaca

1. **Asıl bütçe üçgen ve piksel, çizim çağrısı değil.** Ölçümümüzde (yazılım GPU, göreli) kare süresi üçgen sayısıyla
   neredeyse doğrusal arttı; 100.000 ev bile 3 çizim çağrısıyla çizildi. Örnekleme (instancing) çağrı sorununu baştan
   çözüyor; geriye **ekranda kaç üçgen, kaç piksel** sorusu kalıyor. Gölge haritası maliyeti ~2 katına çıkardı;
   390 px ekranda süre 1280×720'nin yarısına indi.
2. **Telefonda gerçek ölçüt orta sınıf Android'in grafik gücü, ve Türkiye'de bu çoğunlukla Samsung Galaxy A.** 3DMark
   Wild Life Extreme: Galaxy A35 805, A55 1.001, Redmi Note 13 Pro 792; iPhone 13 2.391, iPhone 16 3.833 [S38]. Yani
   orta sınıf Android, üç–dört yıllık bir iPhone'un **~⅓'ü**. Galaxy A'ların Xclipse grafik birimi Chrome'da WebGPU
   **almıyor** (06 [K1]) → bu cihazlar **WebGL2 yedeğiyle** çalışacak. Bütçe bu cihaza göre kurulmalı.
3. **iPhone ısınınca yavaşlıyor, Galaxy A'lar yavaşlamıyor.** Aynı testin "kararlılık" puanı: iPhone 13 %74, iPhone 16 %75;
   Galaxy A35/A55 ve Redmi %98–99 [S38]. iPhone'da 10 dakikalık sürekli çizimden sonra ilk dakikanın ~¾'ü kalıyor. Bu
   yüzden telefonda **30 fps tavanı + yalnız gerektiğinde çizim** (Plan3D'de zaten var) şart.
4. **iOS Safari'de bellek tavanı gerçek bir duvar.** Sekme süreci sınırı aşınca iOS onu öldürüyor (jetsam); bir three.js
   uygulamasında çöküş ~1,48 GB'de görüldü [S25]; WebKit'te dokulu WebGL sayfalarında "yeniden yükleme döngüsü" hatası açık
   [S26]. Bizim sayfa zaten video, resim ve yazı tipi taşıyor: **3B sahnenin GPU belleği telefonda ≤ 150 MB** olmalı.
   En büyük tuzak çözünürlük: 390×844 ekran dpr 3'te, kenar yumuşatmayla **~107 MB** yalnız çizim tamponu (hesap); dpr
   1,5'te 27 MB.
5. **Teslim biçimi belli: konut dokusu "parametre" olarak, simge yapılar glTF + meshopt, dokular KTX2.** Ölçümümüzde
   50.000 ev: düz glb brotli 4,15 MB → meshopt 879 KB → Draco 1,18 MB → **parametre 282 KB**. Ek ölçüm: meshopt çözücüsü
   **6,9 KB**, Draco çözücüsü 59 KB, Basis dönüştürücüsü 217 KB (brotli); meshopt çözmesi Draco'dan **~3,5 kat hızlı**.
   Draco'ya gerek yok. KTX2 yalnız dokular büyüyünce (B yolu) devreye girmeli: 2048² bir doku GPU'da 22 MB yerine 2,8–5,6 MB.
6. **3D Tiles / akış A için gereksiz, B/C'de seçenek.** Dönem başına sahne birkaç MB; NASA'nın 3DTilesRendererJS'i
   (0.5.5, Apache-2.0) ancak bir dönem 50–100 MB'ı aşarsa (B'nin satın alınmış modelleri, C'nin splat sokakları) anlamlı.
   Varsayılan önbelleği (~430 MB) telefon için çok büyük; kurulursa 100–150 MB'a indirilmeli [S22].
7. **Barındırma: başta Vercel yeter, büyürse Cloudflare R2.** Vercel Hobby ayda 100 GB veri aktarımı veriyor, aşınca
   özellik 30 güne kadar duruyor [S3]; Pro 20 $/ay ile 1 TB [S2][S6]. R2'de çıkış (egress) **ücretsiz**, 10 GB depolama
   ücretsiz [S9]. Ziyaretçi başına ortalama 20 MB'ta: 1k ziyaret her yerde ~0 $; 10k ziyaret Hobby'yi aşar (Pro 20 $ ya da
   R2 ~0 $); 100k ziyaret Pro'da 40 $+ (ve "medya dağıtımı" adil kullanım riski), R2'de ~0 $ (+ alan adı).
8. **Bitirişte bir "performans sözleşmesi"** (12 kural, en sonda): her faz 390/1440'ta ölçülür, p95 kare süresi, çizilen
   üçgen, GPU belleği, indirme ve LCP sınırları geçilmeden canlıya alınmaz.

## Bulgular

### 1. Gerçek cihazlar: ne kadar güç var?

**a) Grafik gücü (ölçümlü, aynı test, aynı kaynak)** — UL 3DMark cihaz sayfaları [S38], erişim 2026-12-20:

| Cihaz | Grafik birimi | Wild Life Extreme | 10 dk kararlılık | WebGPU (Chrome/Safari) |
|---|---|---|---|---|
| Samsung Galaxy A35 | Exynos 1380 / Mali-G68 | 805 | %99 | Chrome Android: ARM → evet (Android 12+) |
| Samsung Galaxy A55 | Exynos 1480 / **Xclipse 530** | 1.001 | %98 | **Xclipse → "planlanmadı" (yok)** (06 [K1]) |
| Xiaomi Redmi Note 13 Pro | Snapdragon 7s Gen 2 / Adreno | 792 | %99 | evet |
| Apple iPhone 13 | A15 | 2.391 | **%74** | Safari 26 (iOS 26) → evet |
| Apple iPhone 15 | A16 | 2.887 | — | evet |
| Apple iPhone 16 | A18 | 3.833 | (Steel Nomad %75) | evet |

Notebookcheck da A55'in A54'ten %31 hızlı olduğunu ve uzun oyunlarda kısılma görmediğini yazıyor [S39]. Bu sayılar
yerel (native) Vulkan/Metal testleri; tarayıcıda WebGL ek yük getirir, ama **cihazlar arası oran** bize yeter:
orta sınıf Android ≈ iPhone 13'ün ⅓'ü.

**b) Motorların ve platformların kendi bütçeleri** (kural niteliğinde, çoğu yerel uygulama için):

| Kaynak | Çizim çağrısı | Üçgen | Not |
|---|---|---|---|
| PlayCanvas (web) [S42] | düşük uç telefon 100–200 | — | "Masaüstü binlerce çağrıyı 60 fps'te kaldırır" |
| Unreal mobil [S41] | Galaxy Tab S6 ~700, düşük uç < 500 (yerel) | araba gövdesi ~500k köşe | Web değil; tarayıcıda çağrı daha pahalı |
| Meta Quest [S40] | Quest 2: 200–300 (orta simülasyon) | Quest 2: 750k–1M; Quest 3: 1,3–1,8M | Yerel, iki göz; Quest 2 ≈ üst-orta telefon yongası |
| Spark splat (10 [K2][K3]) | — | Android 1–2 M splat, iPhone 1–3 M | Splat için |
| three.js forumu / bloglar [S47] | "100–150" | "mobilde < 500k" | Yöntemsiz; yalnız yön gösterir |
| 06'daki bağımsız kıyas (endel, M1 Pro) | three `WebGPURenderer` 60 fps'te 2,5 bin ayrı nesne, `WebGLRenderer` 9,1 bin | örnekli 123 bin nesne | Masaüstü; telefonda 3–5 kat az beklenir |

**c) three.js'e özgü uyarı:** `WebGPURenderer` nesne başına işlemci yükünde `WebGLRenderer`'dan ~2 kat yavaş, ilk karede
5–10 kat (06 §4, [S47]). Bu yüzden 06'nın "telefonda 100–200 çağrı" önerisini **≤ 100**'e sıkılaştırıyoruz.

**d) iOS 26 WebGPU'nun ilk ayları sarsıldı:** Safari 26 WebGPU'yu varsayılan açtı [S29]. Ama ilk sürümlerde örnekli köşe
tamponlarıyla **çökme ve bellek şişmesi** (WebKit 302711, kare başına binlerce bellek bariyeri; sonradan düzeltildi) ve tuval
titremesi (301627, Construct motoru "WebGPU şimdilik kullanılamaz, WebGL'e dönüyoruz" dedi) raporlandı [S27][S28].
Hangi iOS sürümünde düzeldiği **doğrulanmadı**. Sonuç: iPhone'da WebGPU'yu **gerçek cihazda sınamadan** varsayılan yapma;
bir "WebGL'e zorla" anahtarı (three: `forceWebGL`) tut.

**e) Bir benchmark dersi:** 32.604 tarayıcı ölçümlük bir 2026 raporu, "%86 WebGPU" iddiasını Ağustos 2026'da geri çekti:
kayıtlar istenen API'ye göre etiketlenmiş, ama çizim sessizce WebGL'e düşmüş [S48]. Kendi ölçümlerimizde **gerçekte hangi
arka ucun çizdiğini** (`renderer.backend.isWebGPUBackend`) her satıra yazmalıyız.

### 2. Bellek sınırları ve bağlam kaybı

| Konu | Bulgu | Kaynak |
|---|---|---|
| iOS Safari sekme sınırı | Belgelenmiş tek sayı yok. iOS 26'da bir three.js uygulaması `Memory pressure relief: res = 1.482.604.544` sonrası `jetsam ... per-process-limit` ile öldü; süreç sınırı "active 2048" yazıyordu. Yani bu cihazda **~1,4–1,5 GB'de çöküş** (tek rapor) | [S25] |
| Dokulu WebGL'de yeniden yükleme döngüsü | WebKit 300782 açık: bellek baskısında sayfa kendini yeniden yükleyip tekrar çöküyor | [S26] |
| Çizim tamponu (hesap) | Renk 4 B + derinlik 4 B, 4× MSAA, + çözüm tamponu. 390×844: dpr 1 → 12 MB, **1,5 → 27 MB**, 2 → 47 MB, **3 → 107 MB**. 1440×900: dpr 1 → 47 MB, 1,5 → 105 MB, 2 → 187 MB. Son işlem (GTAO, bloom) her biri ek tampon | bu belge (hesap; döşemeli GPU'larda MSAA belleği daha az olabilir, **doğrulanmadı**) |
| Gölge haritası (hesap) | 2048² derinlik 16 MB, 1024² 4 MB | hesap |
| Doku (hesap) | 2048² RGBA + mip = 22,4 MB; ETC1S→ETC2 RGB 2,8 MB; UASTC→ASTC 4×4 5,6 MB | hesap; [S19] |
| Geometri (hesap) | 50k ev örnekli: 3,2 MB matris + tek ev; 50k ev birleşik (konum+normal, indeksli): ~22 MB | hesap |
| Chrome bağlam sınırı | Aynı anda en çok 16 canlı WebGL bağlamı; aşılınca en eskisi kaybolur ("Too many active WebGL contexts") | [S34] |
| Bağlam kaybı | `webglcontextlost` olayı; sürücü sıfırlanması, bellek baskısı, arka plana atma. 2015'ten beri her tarayıcıda | [S33] |
| Depolama kotası | Safari 17+: kaynak başına disk %60'ına kadar, sormadan; ama ITP ile kullanılmayan sitenin verisi silinebilir | [S30] |

**Bize ne yarar:** Telefonda dpr'yi 1,5'te kesmek tek başına ~80 MB kazandırıyor. Sayfada **tek bir** 3B bağlam olmalı
(dönem değişince yeni tuval açılmaz, sahne içeriği değişir). Bağlam kaybolursa sayfa ölmemeli: bugünkü 2B raster harita
(`FilmMap`) yedek olarak durur; bağlam geri gelince sahne parametre verisinden yeniden kurulur (ucuz, bkz. §3).

### 3. Teslim biçimleri

**a) Geometri sıkıştırma (deney + kaynak):**

| | meshopt (`EXT_/KHR_meshopt_compression`) | Draco (`KHR_draco_mesh_compression`) |
|---|---|---|
| Dosya (50k ev, brotli sonrası, ölçüm) | **879 KB** | 1,18 MB |
| Çözücü boyutu (three r187 `libs/`, brotli 11, ölçüm) | **6,9 KB** (JS, WASM gömülü) | 58,7 KB (48,7 KB WASM + 10 KB sarmalayıcı) |
| Çözme süresi (Node, Xeon 2,3 GHz, ölçüm, 50k ev) | **18 ms** (sıkıştırmasız glb 12 ms) | 64 ms |
| Yapımcı beyanı | SIMD ile masaüstünde 1–3 GB/s (JS), 3–6 GB/s (C++); köşe sırası GPU dostu kalır [S17] | Köşe sırasını bozar, çözme yavaş (meshopt yazarının değerlendirmesi) [S17] |
| Standart durumu | `KHR_meshopt_compression` **Release Candidate**; `EXT_` sürümü yaygın; three r187 `GLTFLoader` **ikisini de** okuyor (kaynak kodda doğrulandı) [S18] | Onaylı Khronos uzantısı |
| Örnekleme | `EXT_mesh_gpu_instancing` ile birlikte örnek dönüşümlerini de sıkıştırır [S18] | Yalnız geometri |

Sonuç: **meshopt**. Draco yalnız dışarıdan Draco'lu gelen bir modelde gerekir; o da hatta `gltf-transform` ile meshopt'a çevrilir.

**b) Doku: KTX2 / Basis Universal** [S19][S20]:

| | ETC1S | UASTC | JPEG/WebP/AVIF |
|---|---|---|---|
| GPU'da | sıkışık kalır (~4 bit/piksel) | sıkışık kalır (~8 bit/piksel) | **açılır** (32 bit/piksel) |
| Kalite | düz renk, tek renkli alanlarda iyi; doygun komşu renklerde blok kusuru | yüksek; normal ve ORM haritaları için | iyi |
| Dosya | küçük | büyük (RDO + zstd ile küçülür) | en küçük (AVIF) |
| Khronos örneği | Lamba: JPG+PNG 13 MB dosya → **96 MB GPU**; KTX2 (UASTC+ETC1S) 10 MB dosya → **21 MB GPU** | | |
| Maliyet | Basis dönüştürücü **217 KB** brotli (ölçüm) + WASM derleme | | yok |

Bize: A yolu (stilize maket) **dokusuz ya da tek küçük atlas** ile yaşar (köşe rengi, gölgelendiricide desen); 217 KB'lık
dönüştürücüye değmez. B yolunda (satın alınmış, dokulu simge yapılar) KTX2 şart: renk haritası ETC1S, normal/AO UASTC.
Dikkat: cihaz sıkışık biçimi desteklemezse KTX2 RGBA'ya açılır ve kazanç kaybolur; `KTX2Loader.detectSupport(renderer)`.

**c) Parametrik teslim (deney):** Evleri geometri değil **sayı listesi** (konum, ölçü, dönüş, tip) olarak gönderip tarayıcıda
üretmek: 50k ev 282 KB (5,6 B/ev). Üretim 50k ev örnekli 20 ms (masaüstü, ana iş parçacığı). 07'nin "karma" önerisiyle
(konut tarayıcıda, simge yapı glTF) birebir uyumlu. Bağlam kaybında da sahneyi saniyeler içinde yeniden kurmayı sağlar.

**d) gltf-transform hattı** (CLI 4.5.0, npm 4.5.1, MIT) [S21] — B/C'de dışarıdan gelen her model için tek komut zinciri:

```
gltf-transform inspect model.glb                       # üçgen, çağrı, doku boyu raporu
gltf-transform dedup / prune / weld / join / instance  # tekrarları at, çağrıyı azalt, örnekle
gltf-transform simplify model.glb lod1.glb --ratio 0.25 --error 0.001   # LOD zinciri (meshoptimizer)
gltf-transform resize --width 1024 --height 1024       # doku tavanı
gltf-transform etc1s / uastc                           # KTX2 (KTX-Software gerekir)
gltf-transform meshopt --level medium                  # geometri sıkıştırma
```

CI'da `inspect` çıktısı bütçe tablosuyla karşılaştırılır (sözleşme kural 5).

**e) Akış: 3D Tiles 1.1 + 3DTilesRendererJS** [S22][S23][S24]: 3D Tiles 1.1 karolara doğrudan glTF koyuyor (eski b3dm/i3dm
kullanımdan kalktı); HLOD ağacı ve "ekran-uzayı hatası" ile yakınlaşınca ayrıntı geliyor. 3DTilesRendererJS 0.5.5
(15 Ara 2026), three/Babylon/PlayCanvas, Apache-2.0; varsayılan `errorTarget` 16 px, önbellek `minBytesSize` ~322 MB,
`maxBytesSize` ~430 MB ve "önbellek sınırları kesin tavan; dolunca ayrıntı durur" uyarısı. Cesium'un varsayılanları da benzer:
512 MB + 512 MB taşma, `maximumScreenSpaceError` 16 [S24]. **Bu sayılar masaüstü harita uygulamaları için**; telefonda bizim
150 MB tavanımıza indirilmeli. Paket +17 KB (06 Deney 1: 143 KB brotli three dahil). **A için gerekmez**; B'de bir dönem 50 MB'ı
aşarsa ya da C'de sokak splat'ları için (Spark'ın kendi LoD akışı var, 10) düşünülür.

**f) LOD, HLOD, impostor:**

| Teknik | Ne zaman | three.js'te | Not |
|---|---|---|---|
| Örnekleme + mesafe kırpma | Her ev, gemi, insan | `InstancedMesh`; `@three.ez/instanced-mesh` (BVH ile kırpma, LOD) | Deneyde 100k ev 3 çağrı |
| Ev tipi başına LOD | Yakın 0–300 m tam, uzak sade | tip başına 2–3 `InstancedMesh` | 5–10 tip × 3 LOD = 15–30 çağrı |
| HLOD (mahalle bloğu) | 1 km+ uzak semtler | önceden pişmiş birleşik blok (meshoptimizer `simplify`, `LockBorder`) | Uzaktan şehir "doku" gibi okunur |
| Oktahedral impostor | Uzak ağaç, kubbe, minare | agargaro `octahedral-impostor` (deneme aşaması; demo 200k ağaç telefonda) [S46] | "Henüz tam kullanılabilir değil" (yazarı); izlenecek |
| Meshlet / sanal geometri | Masaüstü "Yüksek" | `MeshletDrawingPipeline`, `three-virtual-geometry` (06 §7) | Yalnız WebGPU, deneysel |

**g) Web Worker ve OffscreenCanvas:** OffscreenCanvas + WebGL2 Safari **17**'den, WebGPU bağlamı Safari 26'dan beri var
[S32]. Ama sahneyi işçide çizmek GSAP kaydırma bağı ve DOM etiketleriyle zor. Öneri: **üretim işçide** (parametre çöz,
geometri/örnek tamponlarını kur, `Transferable` ile ana iş parçacığına aktar), **çizim ana iş parçacığında**. Uzun görev
ölçümü (sözleşme kural 7) ana iş parçacığında takılma gösterirse OffscreenCanvas'a geçilir. Gölgelendirici derleme takılması
için `renderer.compileAsync()` (three r158+) ilk görünümden önce çağrılır.

### 4. Kalite seviyeleri ve dinamik çözünürlük: `/panel/plan`'dan ne alınır?

`components/plan/three/quality.ts` + `Plan3D.tsx` okundu:

| Plan3D'de olan | Yeni şehre uygun mu | Değişmesi gereken |
|---|---|---|
| 3 seviye (Yüksek/Dengeli/Hafif), her birinde **dpr tavanı** (2 / 1,75 / 1,25), gölge, son işlem | ✅ yapı aynen | Telefon tavanları 1,5 / 1,25 / 1; dördüncü seviye "**Durağan**" (WebGL yok: poster + 2B harita) |
| `detectTier`: yazılım GPU, `deviceMemory`, çekirdek, dokunmatik ekran, eski Mali/Adreno düzenli ifadesi | ✅ başlangıç tahmini olarak | iPhone tek tip "Apple GPU" döner (model ayırt edilemez). WebGPU yolunda bağlam yerine `GPUAdapter.info`. `@pmndrs/detect-gpu` (GFXBench tabanlı) seçenek, ama verisi **Aralık 2025'te dondu** [S44] |
| `probeTier`: deneme bağlamı açıp hemen `loseContext()` | ✅ (16 bağlam sınırına takılmaz) | — |
| Kare süresi koruması: sürekli çizimde son 50 karenin **ortancası > 45 ms** ise seviye düşer; oturumda kalır | 🟡 fikir doğru | Ölçüt ortanca değil **p95**; eşik telefonda 40 ms, masaüstünde 22 ms; önce **dpr'yi 0,25 adımla düşür**, sonra seviye; 5 s iyi giderse geri yükselt (histerezis). Plan3D hiç yükseltmiyor |
| **Yalnız gerektiğinde çizim** (`render()` kare ister; kamera durunca döngü durur) | ✅ en değerli parça (pil, ısı) | Canlılık (deniz, duman) varsa telefonda 30 fps tavanı: her ikinci `rAF`'ta çiz |
| `webglcontextlost` → "çizilemedi" ekranı | 🟡 | Kayıpta 2B haritaya dön, `webglcontextrestored`'da parametrelerden yeniden kur; WebGPU'da `device.lost` |
| Görünürlük | ❌ yok | `IntersectionObserver` + `document.hidden`: sahne ekranda değilse döngü durur |
| `WebGLRenderer` + `EffectComposer` | ❌ yeni sahne `three/webgpu` + TSL (06 önerisi) | Seviye mantığı API'den bağımsız; dosya ortak bir `quality` modülüne taşınabilir |

Benzer hazır örnekler: Babylon `SceneOptimizer` (hedef 60 fps, 2 s aralıkla ölç, sırayla gölge → son işlem → doku → donanım
ölçekleme) [S43]; bizim yazacağımız bunun 50 satırlık eşi. Chrome masaüstünde **Compute Pressure API** (`PressureObserver`,
"thermals"/"cpu": nominal/fair/serious/critical) ısınmayı doğrudan bildiriyor; ama Chrome Android ve Safari'de **yok** [S31]
→ yalnız masaüstünde ek sinyal.

### 5. İlk boyama, ön yükleme, önbellek

- **LCP'yi 3B belirlemez:** LCP adayları `<img>`, SVG içi resim, video posteri, CSS arka plan resmi ve metin bloklarıdır;
  `<canvas>` aday değildir [S35]. Bugünkü LCP ~0,3 s (01 §5). Koruma yolu: 3B kod `next/dynamic` (`ssr:false`) ile ve ancak
  sahne perdesine yaklaşınca (`IntersectionObserver`, `rootMargin` ~1 ekran) ya da LCP'den sonra boşta yüklenir; `<head>`'e
  3B ön yükleme konmaz; dosyalar `fetch(..., { priority: 'low' })`.
- **Poster (yer tutucu):** her dönem için aynı sahneden çevrimdışı çizilmiş bir AVIF (390 ve 1440 için iki boy, ~60–150 KB).
  Sahne hazır olana kadar o görünür, sonra çapraz geçiş. Aynı poster `prefers-reduced-motion`, "Durağan" seviye ve bağlam
  kaybının da yedeği.
- **Dönem dönem ön yükleme:** ziyaretçi N. dönemin ortasına gelince (N+1) dönemin **temel katmanı** (parametreler + simge
  yapıların düşük LOD'u) boşta indirilir; yüksek LOD ancak o döneme girince. `navigator.connection.saveData` açıksa ya da
  `effectiveType` 2g/3g ise ön yükleme yok (bu API yalnız Chromium'da; Safari'de "iyi bağlantı" varsayılmaz).
- **Önbellek başlıkları (önemli bulgu):** Next.js `public/` dosyalarına `Cache-Control: public, max-age=0` veriyor [S8];
  yani her ziyarette yeniden doğrulama isteği. Vercel CDN statik dosyayı dağıtım boyunca kenarda tutuyor [S7], ama tarayıcı
  her seferinde soruyor. Öneri: 3B dosya adları **içerik özetiyle** (`sehir-1453.3f9a1c.bin`) ve `next.config.ts`
  `headers()` ile `/tarih/3b/*` için `public, max-age=31536000, immutable`.
- **Service worker:** sitedeki SW (elle yazılmış, `app/sw.js/route.ts`) yalnız `/_next/static`, `/icons`, `/zxing`,
  `/_next/image` önbelleğe alıyor; `/tarih/*` hiç önbellenmiyor. 3B için ayrı bir `kitaplik-tarih-3b` önbelleği, **sayı/boyut
  sınırlı** (son 2 dönem, ≤ 30 MB) ve "çevrimdışı için indir" gibi açık bir düğme olmadan **ön-önbellek yok** (telefon
  depolamasını ziyaretçiye sormadan doldurmayalım). Video için SW'de `Range` isteklerine dikkat (Workbox'ın ayrı modülü
  gerekiyor; bizim elle yazılmış SW'de de) [S37].

### 6. Barındırma ve maliyet

**Fiyatlar (resmî sayfalar, erişim 2026-12-20):**

| Hizmet | Ücretsiz | Ücretli | Önemli koşul |
|---|---|---|---|
| **Vercel Hobby** | 100 GB/ay Fast Data Transfer, 1M CDN isteği [S3] | — | Aşınca "çoğu durumda 30 gün beklemek" gerekir [S3]; CLI ile yükleme ≤ 100 MB [S5] |
| **Vercel Pro** | 20 $/ay platform ücreti (içinde 20 $ kredi) [S6]; Flat Rate CDN ilk kademe **1 TB + 1M istek** dahil [S2] | Sonraki kademe 20 $/ay → 50 TB; isteğe bağlı fiyat fra1: **0,15 $/GB**, 2,60 $/1M istek [S4] | Flat Rate "medya/dosya dağıtımı bant genişliğinin çoğunu oluşturuyorsa" kapsam dışı; Vercel projeyi Flex'e taşıyabilir [S2] |
| **Cloudflare R2** | 10 GB-ay depolama, 1M A, 10M B işlemi [S9] | 0,0185 $/GB-ay (1 Oca 2027'den yeni abonelere; eskiye 15 Mar 2027'ye kadar 0,015), B işlemi 0,36 $/1M | **Çıkış ücretsiz**; `r2.dev` adresi "üretim dışı" — önbellek/WAF için **kendi alan adı** (Cloudflare'de) gerekir [S10]; büyük dosya için CDN kısıtı R2 içeriğine uygulanmaz [S11] |
| **Bunny CDN** | 14 gün deneme | Avrupa/K. Amerika 0,01 $/GB, Asya/Okyanusya 0,03 $/GB, Orta Doğu/Afrika 0,06 $/GB; aylık en az 1 $ [S12] | İstanbul PoP'u ağ sayfasında **"Asya"** başlığı altında [S13] → Türkiye trafiği muhtemelen 0,03 $/GB (**doğrulanmadı**) |
| **GitHub Pages** | site ≤ 1 GB, **yumuşak** 100 GB/ay bant [S14] | — | Ticari kullanım yasak (bizimki değil); tek dosya ≤ 100 MiB [S16] |
| **GitHub Releases** | dosya < 2 GiB, toplam ve bant sınırsız [S15] | — | Tarayıcıdan `fetch` için CORS başlığı vermediği ve yönlendirdiği bilinir (**bu oturumda doğrulanmadı**) → sahne varlığı için uygun değil; yalnız arşiv/yedek |

**Senaryolar** (yalnız 3B varlık trafiği; sayfanın bugünkü 1–7,5 MB'ı ayrı; vergi hariç; Vercel isteğe bağlı fiyatı fra1 varsayımıyla):

| Aylık ziyaret × 3B indirme | Toplam | Vercel Hobby | Vercel Pro | R2 (+Cloudflare önbelleği) | Bunny (0,03 $/GB) |
|---|---|---|---|---|---|
| 1k × 20 MB | 20 GB | 0 $ | 20 $ (zaten varsa 0 ek) | 0 $ | 1 $ (asgari) |
| 1k × 50 MB | 50 GB | 0 $ | 20 $ | 0 $ | 1,5 $ |
| 10k × 20 MB | 200 GB | ❌ sınır (100 GB) | 20 $ | 0 $ | 6 $ |
| 10k × 50 MB | 500 GB | ❌ | 20 $ | 0 $ | 15 $ |
| 100k × 20 MB | 2 TB | ❌ | 40 $ (2. kademe) — ya da adil kullanım dışı sayılırsa ~300 $ isteğe bağlı | 0 $ (B işlemi ≤ 4M, ücretsiz kotada) | 60 $ |
| 100k × 50 MB | 5 TB | ❌ | 40 $ / ~750 $ | 0 $ | 150 $ |

R2 sütunu varsayımı: depolama ≤ 1 GB (4 dönem × birkaç sürüm), ziyaret başına ≤ 40 dosya isteği; Cloudflare önbelleği
önde olduğundan çoğu istek R2'ye hiç ulaşmaz. Tek gerçek maliyet bir alan adının Cloudflare DNS'inde olması.

**Bize:** Sitenin bugünkü trafiği bilinmiyor (Vercel panelinde kullanıcıda). Pilot ve A yolu (dönem başına ≤ 5 MB, ziyaret
başına ortalama ~5–10 MB) için **Vercel `public/` yeter**. Kalıcı çözüm olarak 3B varlıklar baştan **tek bir taban URL**
arkasından okunmalı (`NEXT_PUBLIC_TARIH3B_URL`), böylece R2'ye taşımak tek ayar olur. B/C'ye geçerken (splat, dokulu
modeller, ziyaret başına 20–50 MB) R2 önerilir. Hesap açma ve alan adı kararı kullanıcıda.

## Önerilen bütçe (dönem sahnesi başına)

Gerekçe: ölçümlerimizdeki doğrusallık (§Denemeler), orta sınıf Android = iPhone 13'ün ⅓'ü [S38], PlayCanvas/Meta/Unreal
kural sayıları [S40–S42], three `WebGPURenderer`'ın nesne başı yükü (06), iOS bellek duvarı [S25], ısınma [S38], bugünkü
sayfa ölçümü (01 §5). Bunlar **başlangıç değerleri**; pilot fazda gerçek telefonda kalibre edilir.

| | Telefon "Hafif" | Telefon "Dengeli" (varsayılan) | Masaüstü "Dengeli" | Masaüstü "Yüksek" |
|---|---|---|---|---|
| Hedef cihaz | eski/düşük Android, WebGL2 | Galaxy A55, iPhone 12–13 | dizüstü tümleşik GPU | ayrık GPU, M serisi |
| Kare hızı hedefi | 30 fps tavan | 30 fps tavan | 60 fps | 60 fps |
| **p95 kare süresi** | ≤ 40 ms | ≤ 40 ms | ≤ 22 ms | ≤ 18 ms |
| dpr tavanı | 1 | 1,5 | 1,5 | 2 |
| **Çizilen üçgen / kare** (gölge geçişi dahil) | ≤ 100k | ≤ 250k | ≤ 800k | ≤ 2M |
| **Çizim çağrısı / kare** | ≤ 50 | ≤ 100 | ≤ 200 | ≤ 400 |
| Gerçek zamanlı gölge | yok (pişmiş AO) | yalnız yakın çevre, 1024² | güneş, 2048² | kademeli (`SunLight`) |
| Son işlem | yok | yok | hafif (AO) | AO + TRAA/bloom |
| **GPU belleği** (doku + geometri + tamponlar) | ≤ 80 MB | ≤ 150 MB | ≤ 300 MB | ≤ 600 MB |
| bunun doku kısmı | ≤ 24 MB | ≤ 64 MB | ≤ 128 MB | ≤ 256 MB |
| **İlk indirme** (sahne açılışı, LCP'den sonra, brotli) | ≤ 0,8 MB | ≤ 1,5 MB | ≤ 3 MB | ≤ 3 MB |
| **Dönem başına toplam** | ≤ 3 MB | ≤ 5 MB | ≤ 12 MB | ≤ 20 MB |
| Bütün sayfa (4 dönem, baştan sona) ek 3B | ≤ 10 MB | ≤ 20 MB | ≤ 40 MB | ≤ 60 MB |
| Sahne hazır olma (poster → canlı) | ≤ 2 s (4G) | ≤ 3 s (4G) | ≤ 2 s | ≤ 2 s |
| Ana iş parçacığında en uzun görev | ≤ 100 ms | ≤ 100 ms | ≤ 50 ms | ≤ 50 ms |
| Canlılık (12 §7) | ≤ 2 ms işlemci, ≤ 8 çağrı | ≤ 4 ms, ≤ 16 çağrı | serbest | WebGPU özellikleri |
| 10 dk sürekli kullanımda | kare hızı düşüşü ≤ %20 | ≤ %20 | — | — |

Notlar:
- "İlk indirme" içinde three + sahne kodu (~216–235 KB brotli, 06 Deney 1), ilk dönemin parametreleri (≤ 300 KB),
  simge yapıların düşük LOD'u ve arazi. 4G'de (~10 Mbit/s varsayımı) 1,5 MB ≈ 1,2 s.
- Telefonda 30 fps tavanı bilinçli: pil ve ısınma (iPhone %74 kararlılık) için 60'ı kovalamıyoruz; kaydırma akıcılığını
  belirleyen tarayıcının kendi kaydırması, sahnenin 30 fps'i değil.
- 12 numaralı belgenin canlılık bütçesi (≤ 60k / ≤ 200k üçgen) bu tablonun **içinde** sayılır.
- 06'nın "telefonda 100–200 çağrı" önerisi ≤ 100'e indirildi (WebGPURenderer nesne başı yükü, WebGL2 yedeği olan Galaxy A).

## Ölçüm yöntemi (her fazda)

**Üç katman:**

| Katman | Nasıl | Ne ölçülür | Sınır |
|---|---|---|---|
| 1. Otomatik (CI veya yerel, her PR) | Playwright + Chromium; 390×844 (dpr 3, dokunmatik) ve 1440×900 (dpr 1 ve 2); CDP `Emulation.setCPUThrottlingRate` 4 (telefon); sabit kamera yolu (GSAP zaman çizelgesi sabit hızda oynatılır); 60 s | `rAF` aralıkları → p50/p95/p99; `renderer.info.render.calls/triangles`, `memory.geometries/textures`; kendi GPU bellek sayacımız (doku+tampon bayt toplamı); `PerformanceResourceTiming.transferSize` (ilk / dönem başı / toplam); LCP (`PerformanceObserver`); uzun görev / LoAF; **gerçek arka uç** (WebGPU/WebGL) | Başsız Chromium yazılım GPU (SwiftShader) kullanır: kare süresi **mutlak değil göreli**; üçgen, çağrı, bellek, indirme, LCP ise kesin |
| 2. Gerçek GPU'lu masaüstü | Aynı betik başlı Chrome ile (`--headless=new` yerine görünür pencere, gerçek GPU) + DevTools'ta **kalibre edilmiş** "orta seviye telefon" CPU önayarı (DevTools Ayarlar → Kısıtlama → Kalibre et) [S36] | Aynı ölçüler, gerçek GPU süresi (`stats-gl`, `trackGPU`, zamanlayıcı sorgusu) [S45] | Telefon GPU'sunu temsil etmez |
| 3. Gerçek telefon (her faz sonunda, elle) | En az **bir Galaxy A (Exynos/Xclipse → WebGL2)** ve **bir iPhone (iOS 26, WebGPU)**. Android: `chrome://inspect` uzaktan hata ayıklama + Performance paneli; iPhone: Mac'te Safari Web Inspector (Timelines: Rendering Frames, Memory). Sahneye gizli bir `?olc=1` paneli (stats-gl + `renderer.info` + arka uç) | p95 kare süresi; **10 dk ısınma testi** (dakika dakika fps); pil düşüşü (%/10 dk); Safari Memory timeline tepe değeri; çökme/yeniden yükleme var mı | Gerçek kabul ölçütü budur |

**Araçlar:** Chrome DevTools Performance (+ kalibre CPU kısıtlama) [S36]; Spector.js (tek kareyi yakalayıp her çizim
çağrısını görmek; çağrı patlamasını bulmak için); `stats-gl` 4.2.3 (FPS + CPU + GPU zamanı, WebGL ve WebGPU, işçi desteği;
Safari'de GPU zamanı için "WebGL Timer Queries" bayrağı gerekir) [S45]; three'nin kendi `renderer.info` ve WebGPU
`Inspector`'ı (06 §3); `gltf-transform inspect` (dosya bütçesi) [S21]; Lighthouse (mobil, LCP). `r3f-perf` yalnız React Three
Fiber içindir, bize gerekmez.

**Kabul ölçütü (her faz):** yukarıdaki bütçe tablosunun ilgili sütunu + "konsol hatası yok" + "LCP bugünkünden kötü değil
(≤ 2,5 s mobil, hedef ≤ 1 s)" + "`prefers-reduced-motion` açıkken WebGL döngüsü çalışmıyor" + rapor tablosu (390/1440 ×
seviye × arka uç).

## Bize uygunluk

### A — Yaşayan maket
- **Yarar:** Bütçe en rahat burada. Parametrik konut (50k ev ≈ 282 KB), örnekleme (3–30 çağrı), meshopt'lu simge yapılar
  (08'de Süleymaniye 6,5k üçgen / 30 KB), dokusuz ya da tek atlas. Dönem başına 2–5 MB rahat sığar; Vercel yeter.
- **Dikkat:** Üçgen sayısı ev sayısıyla doğrusal: yarımadanın tamamını tam ayrıntıyla değil, **yakın 1–3 bin ev tam, gerisi
  sade blok/HLOD** çizmek. Gölge yalnız yakın çevreye ya da pişmiş AO.
- **Yaramaz:** 3D Tiles, KTX2 dönüştürücüsü, Draco — gereksiz ağırlık.

### B — Gerçekçi canlandırma
- **Yarar:** gltf-transform hattı (simplify → KTX2 → meshopt) satın alınmış modelleri bütçeye sokar; dokulu modellerde KTX2
  GPU belleğini ~4–5 kat düşürür [S19]. Ön-render uçuş videoları telefonda canlı sahnenin yerini alabilir (bugün 0,9–2,9 MB/video).
- **Dikkat:** Bir simge yapının "Yüksek" modeli 100k+ üçgen ve 20–50 MB doku olabilir → telefonda yalnız düşük LOD, yüksek LOD
  masaüstünde. Bir dönem 50 MB'ı aşarsa 3DTilesRendererJS + R2 düşünülür.

### C — Yapay zekâ sokak sahneleri (splat)
- **Yarar:** 10'daki bütçe (telefonda 300–500k splat, dpr 1–1,5) bu belgeyle uyumlu; splat sahneleri **ayrı kip**, açık bir
  "sahneyi aç" düğmesiyle (3,6–5,2 MB / 300k splat, 10).
- **Dikkat:** Splat dosyaları ziyaret başına indirmeyi en çok büyüten şey; R2 burada gerçek kazanç. three'nin yerli
  `GaussianSplat`'ı WebGPURenderer ister; iOS WebGPU kararlılığı gerçek cihazda sınanmadan varsayılan yapılmamalı.

## Denemeler

### Deney 1 — 5k/20k/50k/100k ev: yöntem, gölge, çözünürlük (kaynak: bu oturumun ölçümü, 20 Ara 2026)

Dosyalar: `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a14/` (`www/houses.html`, `run.cjs`, `results*.jsonl`).

Ortam: başsız Chromium (Playwright), ANGLE → Vulkan → **SwiftShader (yazılım GPU, CPU'da)**. Mutlak sayılar gerçek
GPU'yu temsil ETMEZ; yalnız GÖRELİ ölçek (üçgen, yöntem, gölge, çözünürlük etkisi) için. Sahne: elips içinde sokak
boşluklu rastgele evler (gövde 10–12 üçgen + beşik çatı 6 üçgen ≈ 18 üçgen/ev), zemin, yarım küre ışık + güneş,
MeshStandardMaterial, MSAA açık, 1280×720 (aksi yazılmadıkça), kamera şehrin etrafında döner. Kare süresi =
render + 1 piksel readPixels (GPU'yu bekletmek için).

| Ev | Yöntem | Gölge | Çözünürlük | Çağrı | Üçgen (çizilen) | Medyan ms | p95 ms |
|---|---|---|---|---|---|---|---|
| 0 (yalnız zemin) | — | yok | 1280×720 | 3 | 20 | 15,6 | 24,4 |
| 5.000 | InstancedMesh | yok | 1280×720 | 3 | 90 k | 49,8 | 66,9 |
| 5.000 | birleşik (merged) | yok | 1280×720 | 3 | 90 k | 45,9 | 75,0 |
| 5.000 | BatchedMesh | yok | 1280×720 | 3 | 71 k (kırpma) | 67,2 | 106,1 |
| 20.000 | InstancedMesh | yok | 1280×720 | 3 | 360 k | 147,9 | 189,0 |
| 20.000 | birleşik | yok | 1280×720 | 3 | 360 k | 152,0 | 227,4 |
| 20.000 | BatchedMesh | yok | 1280×720 | 3 | 285 k | 223,4 | 311,0 |
| 50.000 | InstancedMesh | yok | 1280×720 | 3 | 900 k | 316,2 | 334,1 |
| 50.000 | birleşik | yok | 1280×720 | 3 | 900 k | 218,5 | 224,6 |
| 50.000 | BatchedMesh | yok | 1280×720 | 3 | 705 k | 393,5 | 451,6 |
| 100.000 | InstancedMesh | yok | 1280×720 | 3 | 1,8 M | 494,8 | 529,7 |
| 20.000 | InstancedMesh | **var** (PCF 2048) | 1280×720 | 5 | 720 k | 319,2 | 338,0 |
| 20.000 | BatchedMesh | **var** | 1280×720 | 5 | 641 k | 402,1 | 437,2 |
| 20.000 | InstancedMesh | yok | **390×844** | 3 | 360 k | 77,1 | 94,2 |
| 50.000 | BatchedMesh | yok | **390×844** | 3 | 290 k | 152,7 | 182,3 |

Okuma (göreli):
1. Maliyet üçgenle neredeyse doğrusal; çizim çağrısı sorun değil (hepsi 3–5 çağrı). Gerçek GPU'da da şehir için asıl
   bütçe üçgen + piksel doldurma; çağrı sayısı instancing/merge ile zaten çözülüyor.
2. Gölge haritası maliyeti ~2 katına çıkarıyor (gölge geçişi bütün üçgenleri yeniden çiziyor) → telefonda gerçek
   zamanlı gölge yerine pişmiş AO/gölge ya da yalnız yakın çevreye gölge.
3. BatchedMesh SwiftShader'da en yavaşı (multi-draw öykünmesi + örnek başına kırpma CPU'da); gerçek GPU'da sonucu
   değişebilir — telefonda ölçülmeli. Farklı ev tiplerini tek çağrıda çizmenin yolu o; alternatif: tip başına bir
   InstancedMesh (5–10 tip = 10–20 çağrı, sorun değil).
4. Çözünürlük etkisi büyük: 390×844 (0,33 MP) 1280×720'nin (0,92 MP) yarısı süre → telefonda dpr sınırı (≤1,5–2) şart.
5. Uzak evler için LOD/impostor: 50k evin çoğu ekranda birkaç piksel; üçgen bütçesi yakındaki birkaç bin eve
   harcanmalı (07/12 belgelerindeki LOD önerileriyle uyumlu).

**Bu belgenin yorumu:** Zemin tek başına 15,6 ms (yazılım GPU'nun piksel maliyeti); 5k ev +34 ms, 20k +132 ms, 50k +300 ms,
100k +479 ms → ev başına kabaca sabit maliyet. 50k'da birleşik örnekliden hızlı (218 / 316 ms), 5k–20k'da eşit: büyük
sayıda örnekli çizimin köşe başı matris maliyeti görünüyor; ama birleşik geometri bellekte ~7 kat büyük (22 MB / 3,2 MB, §2)
ve dönemler arası "ev yükselir/yanar" animasyonu örneklemede kolay. Karar: **tip başına InstancedMesh**, uzak bloklar birleşik
HLOD. Bütçe tablosundaki telefon "Dengeli" ≤ 250k üçgen, deneydeki 390×844 + 360k üçgen satırının (77 ms yazılımda) altında
kalacak şekilde seçildi; gerçek telefonda pilotla kalibre edilecek.

### Deney 1b — dosya boyutu (kaynak: bu oturumun ölçümü)

Dosya boyutu deneyi (`tools/gen.mjs`, `param2.mjs`; aynı rastgele şehir, normal yok, indeksli):

| Ev | Üçgen | glb ham | glb br | glb+meshopt (quantize) br | glb+Draco br | parametrik 9 B/ev br | parametrik sıralı+delta+SoA br |
|---|---|---|---|---|---|---|---|
| 5.000 | 70 k | 1,44 MB | 413 KB | 102 KB | 122 KB | 39 KB | 30 KB |
| 20.000 | 280 k | 5,76 MB | 1,64 MB | 372 KB | 478 KB | 157 KB | 114 KB |
| 50.000 | 700 k | 14,4 MB | 4,15 MB | 879 KB | 1,18 MB | 391 KB | 282 KB (5,6 B/ev) |

Okuma: (a) meshopt, Draco'dan küçük (brotli sonrası) ve çözmesi daha hızlı; (b) evleri geometri olarak değil
**parametre** olarak (konum, boyut, dönüş, tip) gönderip tarayıcıda (işçide) üretmek ~3 kat daha küçük — ve rastgele
boyutlar en kötü durum; gerçek veride tip sınıfları ile daha da küçülür. Üretim süresi: 50k ev InstancedMesh 20 ms,
birleşik 236 ms (ana iş parçacığında; işçiye taşınabilir).
08'den: parametrik Süleymaniye 6,5 k üçgen / 30 KB br; 20 cami 93 ms, 5,7 km sur 98 ms (Node).
10'dan: splat 300k ≈ 3,6–5,2 MB; Spark +691 KB br, three yerli splat +49 KB.
12'den: 5.000 yaya köşe gölgelendiricide ~0 ms CPU; figür üçgeni maliyeti belirler.

### Deney 2 (ek, bu belge) — çözme süresi ve çözücü boyutu

Dosyalar: `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a14/ek/decode.mjs`, `ek/decode.txt`. Aynı `out/*.bin` dosyaları,
`@gltf-transform/core` 4.5.1 `readBinary` (meshoptimizer 1.3.0 çözücüsü, draco3dgltf 1.5.9), Node 22, Intel Xeon 2,3 GHz,
5 koşunun ortancası (ilk koşu atıldı). Telefonda 3–5 kat yavaş beklenir (**tahmin**).

| Ev | glb (sıkıştırmasız) | glb + meshopt | glb + Draco |
|---|---|---|---|
| 5.000 | 1,9 ms | 2,4 ms | 6,3 ms |
| 20.000 | 5,8 ms | 8,5 ms | 22,8 ms |
| 50.000 | 12,2 ms | 18,0 ms | 63,7 ms |

Çözücü/dönüştürücü boyutu (three 0.187.0 `examples/jsm/libs/`, Node `zlib` brotli 11):

| Dosya | Ham | gzip 9 | brotli 11 |
|---|---|---|---|
| `meshopt_decoder.module.js` | 29,3 KB | 7,7 KB | **6,9 KB** |
| `draco/gltf/draco_decoder.wasm` + `draco_wasm_wrapper.js` | 250,9 KB | 74,8 KB | **58,7 KB** |
| `basis/basis_transcoder.wasm` + `.js` | 584,9 KB | 260,5 KB | **217,3 KB** |

Okuma: meshopt sıkıştırmasız dosyaya göre yalnız %40–50 ek çözme süresi getiriyor (50k evde +6 ms), Draco ~5 kat. Çözücü
farkı 52 KB. Basis dönüştürücüsü tek başına three'nin WebGL paketinden (126 KB) büyük: KTX2 yalnız gerçekten doku taşıyan
yolda (B) yüklenmeli.

### Hesaplar (ölçüm değil)
Çizim tamponu, gölge haritası, doku ve geometri belleği §2'deki tabloda; formüller: piksel × (4 B renk + 4 B derinlik) × 4
örnek + 4 B çözüm; doku 4/3 × en × boy × bayt/piksel (mip dahil).

## Açık kalanlar / doğrulanamayanlar

- **Gerçek telefonda tek bir kare bile ölçülmedi.** Bütçe tablosu kaynaklı tahmin + yazılım GPU'da göreli ölçüm. Pilot fazın
  ilk işi: Galaxy A (WebGL2) + iPhone (iOS 26 WebGPU) üzerinde Deney 1'in 390 px satırlarını yeniden almak.
- iOS Safari'nin **belgelenmiş** sekme bellek sınırı yok; ~1,4–1,5 GB tek bir forum raporu [S25]. Cihaz RAM'ine göre
  değiştiği bilinir; eski iPhone'larda daha düşük olabilir.
- WebKit 302711'in (iOS WebGPU örnekleme çökmesi) düzeltmesinin hangi Safari 26.x sürümüne girdiği doğrulanmadı.
- Döşemeli mobil GPU'larda MSAA tamponunun gerçek belleği (Apple'da "memoryless" olabilir) doğrulanmadı; §2'deki sayılar üst sınır.
- Bunny'de Türkiye trafiğinin hangi fiyat bölgesine düştüğü (İstanbul PoP'u "Asya" listesinde) doğrulanmadı.
- GitHub Releases dosyalarının CORS davranışı bu oturumda sınanmadı.
- Vercel Hobby'nin "yalnız ticari olmayan kişisel kullanım" şartı bu oturumda okunan sayfalarda bulunamadı (sitemiz zaten
  kişisel; risk düşük).
- Sitenin bugünkü aylık ziyaret ve veri aktarımı bilinmiyor (Vercel panelinde, kullanıcıda); maliyet tablosu senaryo.
- `WebFetch` aracı bu oturumda vercel.com, cloudflare.com, bunny.net adlarını çözemedi; aynı sayfalar kabuktan `curl` ile
  (resmî `.md` sürümleri) okundu.
- `@pmndrs/detect-gpu` verisi Aralık 2025'te dondu; 2026 cihazlarını tanımayabilir [S44].
- `octahedral-impostor` kütüphanesinin lisansı ve olgunluğu GitHub API kısıtı yüzünden okunamadı; yazarı "henüz
  tam kullanılabilir değil" diyor [S46].

## Performans sözleşmesi (planın her fazında uyulacak kurallar)

1. **Bütçe tablosu yasa:** her faz, bu belgedeki telefon "Dengeli" ve masaüstü "Dengeli" sütunlarını geçmeden birleştirilmez.
   Aşan şey ya küçültülür ya "Yüksek" seviyeye taşınır.
2. **Tek sahne, tek bağlam:** sayfada bir tane 3B tuval; dönem değişince içerik değişir, tuval/renderer yeniden açılmaz.
   Her kaldırılan nesne `dispose` edilir; faz sonunda 4 dönem gidip gelince `renderer.info.memory` başa döner.
3. **Az çağrı, çok örnek:** ev, gemi, insan, ağaç örneklenmiş çizilir; sahnede ayrı `Mesh` sayısı telefonda ≤ 100 çağrıyı
   aşmaz. Uzak semtler HLOD/impostor; tam ayrıntı yalnız yakın 1–3 bin eve.
4. **Çözünürlük tavanı:** telefonda dpr ≤ 1,5, masaüstünde ≤ 2; kare süresi kötüleşince önce dpr düşer, sonra seviye;
   iyi giderse geri çıkar.
5. **Teslim biçimi:** konut = parametre ikili dosyası; yapı = glTF + meshopt; doku = KTX2 (yalnız gerektiğinde); poster = AVIF.
   Draco yok. Her 3B dosya içerik özetli ad + `immutable` önbellek başlığıyla, tek taban URL'den (`NEXT_PUBLIC_TARIH3B_URL`).
   CI'da `gltf-transform inspect` ve dosya boyu bütçe kontrolü.
6. **LCP'ye dokunma:** 3B kod ve varlıklar ilk boyamadan sonra ve sahneye yaklaşınca yüklenir; `<head>`'e 3B ön yükleme
   konmaz; her sahnenin önünde posteri var. Mobil LCP ≤ 2,5 s (hedef bugünkü ~0,3 s'ye yakın).
7. **Ana iş parçacığı serbest:** üretim (parametre çözme, geometri kurma) Web Worker'da; gölgelendiriciler
   `compileAsync` ile önceden; 100 ms'den uzun görev yok (telefon).
8. **Yalnız gerektiğinde çiz:** kamera ve canlılık durunca döngü durur; sahne ekran dışında ya da sekme gizliyken çizim yok;
   telefonda 30 fps tavanı.
9. **Hareket azaltma ve yedek:** `prefers-reduced-motion` → canlılık durur, kamera geçişleri kesme olur (ya da poster);
   WebGL/WebGPU yoksa, bağlam kaybolursa ya da "Durağan" seviyedeyse bugünkü 2B harita + poster çalışır; sayfa hiçbir zaman
   boş kalmaz.
10. **WebGL2 yedeği birinci sınıf:** her özellik önce WebGL2'de (Galaxy A) bütçeye sığmalı; yalnız-WebGPU özellikleri yalnız
    "Yüksek"te. iPhone'da WebGPU, gerçek cihazda sınanana kadar bir anahtarla kapatılabilir olmalı.
11. **Her faz üç katmanda ölçülür:** otomatik (390/1440, CPU 4×, p95, çağrı, üçgen, bellek, indirme, LCP, gerçek arka uç),
    gerçek GPU'lu masaüstü, **gerçek telefon** (bir Galaxy A + bir iPhone; 10 dk ısınma, pil, Safari bellek tepesi).
    Sonuç tablosu faz raporuna girer; ölçülmeyen faz "bitti" sayılmaz.
12. **Maliyet ve barındırma kararı kullanıcıda:** dönem başına indirme bütçeyi aşacaksa ya da aylık 3B trafik 80 GB'a
    (Hobby'nin %80'i) yaklaşırsa durulur, R2/Pro seçeneği maliyet tablosuyla kullanıcıya sorulur.

## Kaynaklar

Erişim tarihi hepsinde 2026-12-20 (iç belgeler aynı gün okundu).

**İç kaynaklar**
- [İ1] `docs/tarih-3b/arastirma/01-mevcut-durum.md` §4–§6 — bugünkü /tarih ölçümü (1,34 MB yük, 7,5 MB kaydırma, ~39 fps, LCP ~0,3 s).
- [İ2] `docs/tarih-3b/arastirma/06-web-3b-motorlari.md` §2–§7 — WebGPU desteği, endel kıyası, paket boyutları, WebGPURenderer nesne yükü.
- [İ3] `docs/tarih-3b/arastirma/10-noral-gorsellestirme.md` §3 — telefonda splat bütçesi.
- [İ4] `docs/tarih-3b/arastirma/12-canlilik.md` §7 — canlılık öğelerinin maliyeti.
- [İ5] `components/plan/three/quality.ts`, `components/plan/Plan3D.tsx` — mevcut kalite seviyeleri ve kare süresi koruması.
- [İ6] `app/sw.js/route.ts`, `next.config.ts` — mevcut service worker kapsamı ve başlıklar.

**Dış kaynaklar**
- [S1] Vercel, "Pricing on Vercel" — https://vercel.com/docs/pricing — Hobby/Pro kaynak tablosu (son güncelleme 16 Ara 2026).
- [S2] Vercel, "Flat Rate CDN" — https://vercel.com/docs/pricing/flat-rate-cdn — Pro'da 1 TB dahil, 20/100/300 $ kademeleri, medya dağıtımı kapsam dışı.
- [S3] Vercel, "Hobby Plan" — https://vercel.com/docs/plans/hobby — 100 GB Fast Data Transfer, aşınca 30 gün bekleme.
- [S4] Vercel, "Regional pricing: Frankfurt (fra1)" — https://vercel.com/docs/pricing/regional-pricing/fra1 — 0,15 $/GB, 2,60 $/1M istek.
- [S5] Vercel, "Limits" — https://vercel.com/docs/limits — statik dosya yükleme 100 MB (Hobby) / 1 GB (Pro).
- [S6] Vercel, "Pro Plan" — https://vercel.com/docs/plans/pro-plan — 20 $/ay platform ücreti, 20 $ kredi.
- [S7] Vercel, "CDN cache" — https://vercel.com/docs/cdn-cache — statik dosyalar dağıtım boyunca kenarda; immutable yollar.
- [S8] Next.js, "public folder" — https://github.com/vercel/next.js/blob/canary/docs/01-app/03-api-reference/03-file-conventions/public-folder.mdx — `Cache-Control: public, max-age=0`.
- [S9] Cloudflare, "R2 pricing" — https://developers.cloudflare.com/r2/pricing/ — ücretsiz kota, 0,0185 $/GB-ay (2027), çıkış ücretsiz.
- [S10] Cloudflare, "R2 public buckets" — https://developers.cloudflare.com/r2/buckets/public-buckets/ — r2.dev üretim dışı, önbellek için özel alan adı.
- [S11] Cloudflare blog, "Goodbye, section 2.8" — https://blog.cloudflare.com/updated-tos/ — R2'de barınan büyük dosya/video CDN'den sunulabilir.
- [S12] Bunny, "CDN pricing" — https://bunny.net/pricing/cdn/ — bölge fiyatları, aylık 1 $ asgari.
- [S13] Bunny, "Network" — https://bunny.net/network/ — İstanbul PoP'u Asya listesinde.
- [S14] GitHub Docs, "GitHub Pages limits" — https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits — 1 GB site, 100 GB/ay yumuşak bant.
- [S15] GitHub Docs, "About releases" — https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases — dosya < 2 GiB, bant sınırsız.
- [S16] GitHub Docs, "About large files on GitHub" — https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github — 100 MiB engel.
- [S17] zeux/meshoptimizer README ve js/README — https://github.com/zeux/meshoptimizer — çözücü hızı (1–3 / 3–6 GB/s), Draco karşılaştırması, simplify/LockBorder.
- [S18] Khronos, `KHR_meshopt_compression` — https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_meshopt_compression — Release Candidate; instancing verisini de sıkıştırır.
- [S19] Khronos, "KTX Artist Guide" — https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md — ETC1S/UASTC, lamba örneği 96 MB → 21 MB.
- [S20] three.js docs, `KTX2Loader` — https://threejs.org/docs/pages/KTX2Loader.html — dönüştürücü yolu, `detectSupport`.
- [S21] glTF Transform CLI — https://gltf-transform.dev/cli — komut listesi (inspect, simplify, etc1s/uastc, meshopt, instance, join).
- [S22] NASA-AMMOS/3DTilesRendererJS README ve core API — https://github.com/NASA-AMMOS/3DTilesRendererJS — 0.5.5, Apache-2.0, `errorTarget` 16, önbellek ~322/430 MB.
- [S23] CesiumGS/3d-tiles README — https://github.com/CesiumGS/3d-tiles — 3D Tiles 1.1, glTF karo içeriği, OGC.
- [S24] CesiumJS, `Cesium3DTileset` — https://cesium.com/learn/cesiumjs/ref-doc/Cesium3DTileset.html — `cacheBytes` 512 MB, SSE 16.
- [S25] three.js forum, "Memory limit crash on iOS 26" (Eyl 2025) — https://discourse.threejs.org/t/memory-limit-crash-on-ios-26/86978 — jetsam per-process-limit, ~1,48 GB.
- [S26] WebKit Bugzilla 300782 — https://bugs.webkit.org/show_bug.cgi?id=300782 — bellek baskısında WebGL/dokulu sayfa yeniden yükleme döngüsü.
- [S27] WebKit Bugzilla 302711 — https://bugs.webkit.org/show_bug.cgi?id=302711 — iOS WebGPU örnekli köşe tamponu çökmesi, 1,6 GB bellek; düzeltildi.
- [S28] WebKit Bugzilla 301627 — https://bugs.webkit.org/show_bug.cgi?id=301627 — iOS 26 WebGPU tuval titremesi; Construct WebGL'e döndü.
- [S29] WebKit, "WebKit Features in Safari 26.0" — https://webkit.org/blog/17333/webkit-features-in-safari-26-0/ — WebGPU iOS/iPadOS/macOS 26'da.
- [S30] WebKit, "Updates to Storage Policy" — https://webkit.org/blog/14403/updates-to-storage-policy/ — kaynak başına disk %60, tahliye koşulları.
- [S31] MDN, "Compute Pressure API" + browser-compat-data — https://developer.mozilla.org/en-US/docs/Web/API/Compute_Pressure_API — "thermals"; yalnız Chrome 125+ masaüstü.
- [S32] MDN browser-compat-data, `OffscreenCanvas` — https://github.com/mdn/browser-compat-data/blob/main/api/OffscreenCanvas.json — WebGL2 Safari 17, WebGPU Safari 26.
- [S33] MDN, `webglcontextlost` — https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/webglcontextlost_event — bağlam kaybı olayı.
- [S34] WebKit commit "Creating a large number of WebGL contexts should recycle older contexts" — https://webkit.googlesource.com/WebKit/+/70e10861eb2fbd9d0862fd8702874c25ae5d8bfd%5E%21 — diğer tarayıcılarda 16 bağlam sınırı (arama özetinden; Plotly forumu da aynı).
- [S35] web.dev, "Largest Contentful Paint" — https://web.dev/articles/lcp — LCP adayı öğeler (canvas yok), iyi eşik 2,5 s.
- [S36] Chrome DevTools, "Throttling settings" — https://developer.chrome.com/docs/devtools/settings/throttling — düşük/orta telefon için kalibre CPU önayarları.
- [S37] Chrome Workbox, "Serving cached audio and video" — https://developer.chrome.com/docs/workbox/serving-cached-audio-and-video — SW'de Range istekleri.
- [S38] UL Benchmarks (3DMark) cihaz sayfaları — https://benchmarks.ul.com/hardware/phone/Samsung+Galaxy+A55+review (ayrıca …/Samsung+Galaxy+A35+review, …/Xiaomi+Redmi+Note+13+Pro+review, …/Apple+iPhone+13+review, …/Apple+iPhone+15+review, …/Apple+iPhone+16+review) — Wild Life Extreme ve kararlılık.
- [S39] Notebookcheck, "Early Galaxy A55 review…" — https://www.notebookcheck.net/Early-Galaxy-A55-review-reveals-considerable-31-GPU-performance-bump-vs-Galaxy-A54-and-disappointing-charging-speed.809844.0.html — Xclipse 530, %31.
- [S40] Meta, "Unity performance (Quest)" — https://developers.meta.com/horizon/documentation/unity/unity-perf/ — Quest 2/3 çizim çağrısı ve üçgen aralıkları.
- [S41] Epic, "Optimization and development best practices for mobile projects in Unreal Engine" — https://dev.epicgames.com/documentation/en-us/unreal-engine/optimization-and-development-best-practices-for-mobile-projects-in-unreal-engine — Tab S6 ~700 çağrı.
- [S42] PlayCanvas, "Optimization guidelines" — https://developer.playcanvas.com/user-manual/optimization/guidelines/ — düşük uç telefonda 100–200 çağrı.
- [S43] Babylon.js, "Scene Optimizer" — https://doc.babylonjs.com/features/featuresDeepDive/scene/sceneOptimizer — hedef fps'e göre kademeli kalite düşürme.
- [S44] pmndrs/detect-gpu README — https://github.com/pmndrs/detect-gpu — GPU sınıflandırma; GFXBench verisi Aralık 2025'te dondu.
- [S45] stats-gl README — https://github.com/RenaudRohlinger/stats-gl — 4.2.3; CPU/GPU zamanı, WebGL/WebGPU, Safari bayrağı.
- [S46] three.js forum, "A forest of octahedral impostors" (Ağu 2025) — https://discourse.threejs.org/t/a-forest-of-octahedral-impostors/85735 — 200k ağaç, InstancedMesh2 + BVH + meshopt LOD + impostor.
- [S47] three.js forum, "WebGPURenderer 2x slower CPU and 5-10x slower first frame…" — https://discourse.threejs.org/t/webgpurenderer-2x-slower-cpu-and-5-10x-slower-first-frame-than-webglrenderer-on-many-mesh-scenes-r183-same-on-both-backends/91904 — (arama özetinden; 06 ile aynı yönde).
- [S48] Volume Shader BM, "32,604 Browser GPU Runs and the WebGPU Correction" (güncelleme 12 Ara 2026) — https://www.volumeshader.dev/en/blog/browser-gpu-benchmark-report-2026 — WebGPU etiketli koşuların WebGL'e düştüğü için geri çekilen iddia.
- [S49] endel/webgpu-webgl-benchmarks — https://github.com/endel/webgpu-webgl-benchmarks — (06 [K10] üzerinden) motor kıyası, M1 Pro.
