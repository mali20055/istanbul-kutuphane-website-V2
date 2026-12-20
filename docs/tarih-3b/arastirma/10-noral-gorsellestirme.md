# 10 — Nöral ve yeni nesil görüntüleme (Gaussian splat, dünya modelleri, C yolu)
20 Aralık 2026 · araştırma ~2 saat (web + scratchpad deneyleri) · 52 kaynak

> **Terimler.** *Splat* (3D Gaussian Splatting, 3DGS): sahneyi milyonlarca yarı saydam, renkli “bulutçuk”la
> anlatan yöntem; fotoğraflardan ya da yapay zekâdan üretilir, tarayıcıda çizilir. *SH (küresel harmonik)*:
> bakış açısına göre değişen parlaklık bilgisi; dosyanın en büyük parçası. *LoD*: uzaktaki ayrıntıyı azaltma.
> *Dünya modeli*: tek görüntüden ya da metinden gezilebilir sahne (video ya da 3B) üreten yapay zekâ.
> *Feed-forward*: sahneyi saatlerce eğitmeden, tek geçişte (saniyeler) üreten model.
> Motorlar ve paket boyutları için `06-web-3b-motorlari.md` (§9 splat tablosu); burada tekrar edilmedi.

## Kısaca

1. **Ana araç ortadan kalkıyor: World Labs Marble 8 Ocak 2027'de kapanıyor.** Yeni hesap açılamıyor, 8 Aralık
   2026'dan beri plan ve kredi satışı yok; dosyalar 28 Şubat 2027'de siliniyor. World Labs AMD'ye katılıyor; yerine
   gelen ürün **Atlas** (görüntü → poz/derinlik → splat; bir “refined” splat üretimi 5 $). Marble'a dayanan bir C
   planı bugünden geçersiz [K6][K7][K9][K10].
2. **Telefon gerçeği: ~1 milyon splat bugünün amiral gemisinde ~25–30 kare/sn, 2020 telefonunda ~10 kare/sn.**
   Bağımsız ölçüm (WebSplatter, Şub 2026): 1,06 M splat → iPhone 15 Pro Max 38,5 ms, Snapdragon 8 Gen 3 33,6 ms,
   Snapdragon 865 105 ms kare süresi [K15]. PlayCanvas'ın kendi ölçümü: iPhone 13 Pro Max'te 1 M splat WebGL2'de
   38 fps, WebGPU'da 78 fps [K13]. **Orta sınıf telefon için gerçekçi bütçe 300–500 bin splat.**
3. **Boyut ölçüldü (bu gece, scratchpad):** 742 bin splatlık örnek sahne PLY'de **184 MB**, SPZ'de **14,5 MB**
   (SH dahil, 12,7× küçük), SH'siz SPZ'de 12,5 MB; 300 bine indirilip SH atılınca **5,2 MB**. Marble'ın örnek
   sokak sahnesi: 500 bin splat **7,7 MB**, 2 milyon **30,8 MB** SPZ. Yani bir “sokak vinyeti” telefonda
   ~5–8 MB'lık (SOG biçiminde 3,6–5,8 MB), sonradan yüklenen bir dosya [Deneyler].
4. **Spark 2.4 olgun ama ağır; three.js'in yerli splat'i hafif ama yalın.** Spark'ı three'ye eklemek bu gece
   ölçüldü: **+691 KB (brotli)** (çoğu gömülü WASM işçisi). three r187 yerli `GaussianSplat` + `SPZLoader`
   `WebGPURenderer` üstüne yalnız **+49 KB** ekliyor, ama LoD/akış yok [Deneyler][K1][K11].
5. **Tek görüntüden “gezilebilir sahne” tarihî gravür için dürüst değil; “gravürün içine bir adım” dürüst.**
   Tek görüntüden üreten her model görünmeyen yüzeyleri **uyduruyor** (kendi belgeleri de söylüyor: “görmediği
   yerler bulanık ya da icat”) [K10][K31]. Gravür ayrıca fotoğraf değil: perspektifi ve ışığı sanatçının (Allom
   romantik, süslü; bkz. 04). Önerimiz: kamerayı gravürcünün bakış noktası çevresinde birkaç adımla sınırlamak,
   kaynağı yan yana göstermek, uydurulan bölgeleri görsel olarak ayırmak.
6. **Açık dünya modellerinin lisansı bizim için mayın tarlası.** Tencent HY-World 2.0 / HunyuanWorld / Voyager /
   WorldPlay: AB, Birleşik Krallık, Güney Kore'de **çıktının gösterilmesi bile** lisans dışı (herkese açık site AB'den
   açılır) [K20][K21]. NVIDIA Lyra 2.0: ağırlıklar “kamuya gösterilemez” [K23]. Apple SHARP/FLiTo: yalnız araştırma
   [K25][K26]. FlashWorld: CC BY-NC-SA [K24]. **Temiz görünen tek açık seçenek Matrix-3D (MIT)**, ama metin→panorama
   kısmı FLUX LoRA'sına dayanıyor [K22].
7. **En güçlü ve dürüst C örneği zaten var: Guisborough Priory (Ara 2026).** Bugünkü harabenin taraması (splat) +
   üstüne elle kurulmuş camlar, sunak, mum alayı; her bilgi noktası “belgeli / çıkarım / spekülasyon” etiketli;
   three.js'te, tarayıcıda. Bizim için şablon: **bugün kalanı tara, kaybolanı modelle, etiketle** [K32].
8. **Işık splat'in zayıf yanı:** splat çekildiği günün ışığını sonsuza dek taşır; yeniden aydınlatma ve gölge
   henüz yan paketlerde (spark-shadow 0.1, Babylon 9) [K32][K37]. Gün–gece döngüsünde splat'ler “boyalı dekor” kalır.

## Bulgular

### 1. Web oynatıcıları (Aralık 2026 durumu)

| Oynatıcı | Sürüm · lisans | Çizici | LoD / akış | Biçimler | Durum, not | Kaynak |
|---|---|---|---|---|---|---|
| **Spark** (sparkjsdev, World Labs) | 2.4.0 (19 Eki 2026) · MIT | three.js `WebGLRenderer`, WebGL2 (“%98+ cihaz”); sıralama CPU'da WASM işçisinde | **Var:** LoD ağacı, `.RAD` biçimi, 64K'lık parçalarla HTTP akışı, 16 M splatlık sabit GPU havuzu (sanal bellek) | PLY, sıkıştırılmış PLY, SPZ (v4 okuma 2.4'te), SPLAT, KSPLAT, SOG, RAD | Çok sahneyi tek sırada çizer (mesh ile doğru karışır), dyno gölgelendirici grafiği (renk, açılma, dağılma efektleri), iskelet animasyonu. Şirket AMD'ye geçiyor; proje açık kaynak ve topluluk katkılı | [K1][K2][K3][K4][K5] |
| **Spark Radix** | 0.0.2 (16 Ara 2026) · MIT | `WebGPURenderer`, GPU'da radix sıralama | — | — | Çok erken (0.0.x) | [K38] |
| **three.js yerli `GaussianSplat`** | r186'dan beri · MIT | Yalnız `WebGPURenderer` (WebGL2 yedeği dahil), `WebGLRenderer` değil; GPU'da sayma sıralaması | Yok | PLY, SPZ (v1–v4), SPLAT, KSPLAT, glTF `KHR_gaussian_splatting` | “Minimal renderer” diye tanımlı; ışın seçimi var | [K11] |
| **GaussianSplats3D** (mkkellogg) | 0.4.7 (Oca 2025) · MIT | WebGL | Yok | PLY, SPLAT, KSPLAT | **Geliştirme durdu**; README Spark'ı öneriyor. iPhone 15 Pro Max'te tarayıcıyı çökertti (WebSplatter testi) | [K12][K15] |
| **Gaussian Splat Lite** | 1.11.1 (Kas 2026) · Apache-2.0 | three, WebGPU/WebGL2, GPU sıralama | Akışlı LoD | PLY, SPZ, SOG, RAD, LCC2 | Derinlik yazımıyla mesh karışımı; yeni keşif (06'da) | [K38] |
| **PlayCanvas / SuperSplat** | motor 2.25, viewer 1.44 · MIT | WebGPU compute (yoksa WebGL2) | **Otomatik akışlı LoD**, bütçe kipi | PLY, SOG, … | SuperSplat 3 (Eyl 2026) WebGPU'ya geçti; düzenleyici + yayın; ayrı motor | [K13][K14] |
| **Babylon.js 9** | 9.40 · Apache-2.0 | ikisi | — | PLY, SPZ, SOG | Splat **gölge atar**, üçgen splat (06) | 06 [K18] |
| **Luma web** | — | — | — | — | Splat yüklemeleri 2024'te askıya alındı; 2026'da 3B yakalama ürün olarak görünmüyor (çelişkili raporlar, **doğrulanmadı**) | [K34] |

**Biz three r187 kullanıyoruz:** motor değiştirmeye gerek yok (06'nın sonucu doğrulandı). Seçim iki yol:
küçük, tek parça vinyetler için **yerli `GaussianSplat`** (sahne `WebGPURenderer` ile kurulursa), büyük/çok parçalı
ve akışlı sahneler için **Spark** (WebGL2, +~690 KB).

### 2. Dosya biçimleri ve sıkıştırma

| Biçim | Ne | Tipik boyut (bayt/splat) | Kim okur | Not |
|---|---|---|---|---|
| PLY (3DGS ham) | Kayan noktalı, SH3 ile 62 özellik | **~248** (ölçüldü) | Herkes | Yalnız ara biçim |
| Sıkıştırılmış PLY (PlayCanvas) | Parça başına nicemleme | SH3'lü ~61, SH'siz ~16 (ölçüldü) | Spark, PlayCanvas, splat-transform | three r187'nin `GaussianSplatPLYLoader`'ında bu biçime dair kod görmedik |
| **SPZ** (Niantic, MIT) | Nicemleme + gzip (v4: zstd) | SH3'lü ~19,5; SH'siz ~15–17 (ölçüldü) | Spark, three r187, Babylon, Unreal 5.9, Postshot | glTF uzantısı için de önerilen sıkıştırma [K17][K18] |
| **SOG** (PlayCanvas) | WebP dokulara paketlenmiş, SH paleti | SH'siz **~12** (ölçüldü: SPZ'den %25–30 küçük) | PlayCanvas, Spark, Babylon, Gaussian Splat Lite | three r187'de yükleyici yok; SH'li dönüşüm GPU ister (CPU'da çok yavaş) |
| **RAD** (Spark 2.0) | 64K splatlık sütun-düzenli parçalar, LoD ağacı, rastgele erişim | SPZ'ye yakın (+ LoD düğümleri) | Spark, Gaussian Splat Lite | İlk 64K parça gelince kaba görüntü hemen çıkar; kalan parçalar bakışa göre öncelikli iner [K5] |
| KSPLAT, SPLAT | Eski | — | Eski oynatıcılar | Yeni işte gereksiz |
| glTF `KHR_gaussian_splatting` | Standart kap | — | three r187 | Khronos sayfasında “**Complete, Ratified**” [K17]; SPZ sıkıştırma uzantısının durumu **doğrulanmadı** |

### 3. Telefonda kaç splat akıcı? (ölçümlü kaynaklar)

| Kaynak | Cihaz | Sahne | Sonuç | Güven |
|---|---|---|---|---|
| WebSplatter (Pekin Ü. + Alibaba, arXiv Şub 2026) | iPhone 15 Pro Max (Safari) | bicycle-c, 1,06 M | 38,5 ms/kare (~26 fps) en iyi; GaussianSplats3D çöktü | Bağımsız, hakemsiz [K15] |
| aynı | Redmi K70 Pro (SD 8 Gen 3, Chrome) | aynı | 33,6 ms (~30 fps); en iyi WebGL rakip 55 ms | aynı |
| aynı | Oppo Find X2 (SD 865) | aynı | 105 ms (~10 fps) | aynı |
| PlayCanvas blog (2026) | iPhone 13 Pro Max, 642×1126 | 1 M / 2 M / 4 M | WebGL2 38 / 35 / 20 fps; WebGPU 78 / 73 / 42 fps | Üretici [K13] |
| Spark belgeleri | — | — | Önerilen bütçe: Android 1–2 M, iPhone 1–3 M, Quest 3 ≤1 M; otomatik LoD bütçesi Android 1 M, iOS 1,5 M, masaüstü 2,5 M | Üretici, kural niteliğinde [K2][K3] |
| Mobile-GS (ICLR 2026) | SD 8 Gen 3 (yerel uygulama, web değil) | — | 116–127 fps ilk, **ısınınca 74 fps** | Isınma etkisini gösteriyor [K16] |

**Yorum:** Üretici sayıları tam ekran değil, yarım çözünürlükte ve soğuk cihazda. Bizim 390 px hedefimiz ve
pil/ısınma kaygımız için: **orta sınıf Android'de 300–500 bin splat, `devicePixelRatio` 1–1,5, `maxStdDev` √5**
(Spark'ın VR önerisi), WebGPU varsa daha fazlası. Isınma için sahne yalnız görünürken çizilmeli (Spark 2.3'te
“isteğe bağlı çizim” var [K4]).

### 4. Mesh ile karıştırma, ışık ve gölge sınırları

- **Karışım:** Spark tüm splat'leri tek listede sıralayıp tek çizim çağrısıyla çizer, opak three nesneleriyle
  Z-tamponunda doğru birleşir (`depthTest` açık) [K2]. Yani A yolundaki kodla üretilmiş evler ve gemiler
  (mesh) ile splat vinyeti aynı sahnede durabilir. Saydam mesh'lerle (su, cam) sıralama sorunları beklenir.
- **Işık:** Splat ışığı “pişmiş”tir. Guisborough yapımcısı: “splat'in ışığı çekim gününün ışığıdır, sonsuza dek”;
  çözümü gece sahnesi ve sadece mum ışığının figürleri aydınlatması [K32]. Spark'ta `dynamic-lighting` örneği ve
  dyno ile renk/ton değiştirme var; gerçek yeniden aydınlatma yok [K1].
- **Gölge:** `spark-shadow` 0.1.1 (MIT, Ara 2026): splat'in kendine ve mesh'lere gölge düşürmesi, three ışıklarıyla
  [K37]; Babylon 9'da yerleşik [06]. Unreal tarafında GaussFX yeniden aydınlatma (yeni keşif) [K49].
- **Sonuç:** Gün–gece döngüsü (12. belge) splat vinyetlerinde yalnız genel renk tonuyla taklit edilir.

### 5. Splat üretimi: fotoğraftan (bugün var olan yapılar)

| Araç | Tür · lisans / fiyat | Bize | Kaynak |
|---|---|---|---|
| **gsplat** (Nerfstudio) | Açık kod, Apache-2.0 | Bulut GPU'da eğitim; ticari kullanım serbest (orijinal INRIA kodu ticari değil) | [K36][K46] |
| **Brush** | Açık, Apache-2.0; WebGPU ile her GPU'da, tarayıcıda bile eğitir | CUDA'sız; Mac'te de | [K35] |
| **Frankensplat** | Tarayıcıda WebGPU eğitim (COLMAP girdisi), Kas 2026 | Yeni keşif; olgunluk **doğrulanmadı** | [K35b] |
| **Postshot** (Jawset) | Masaüstü (Windows + NVIDIA). Free: ticari değil, dışa aktarma yok; **Indie: PLY/SPZ dışa aktarma + ticari**; Studio | Fiyatlar sayfada JS ile yükleniyor, **doğrulanmadı** | [K33] |
| **Scaniverse** (Niantic Spatial) | Telefonda, cihaz üstünde, ücretsiz; SPZ dışa aktarma; 360° video yalnız ücretli planlarda | Sur, sarnıç, çarşı içi taraması için en kolay giriş | [K50] |
| Polycam, KIRI | Bulut; fiyatlar kaynaklar arasında çelişkili | **Doğrulanmadı** | [K50] |
| Luma | 3B yakalama fiilen bırakılmış görünüyor | Kullanma | [K34] |
| Video → splat (feed-forward) | WorldMirror 2.0 (Tencent lisansı), NoPo4D (açık), VGGT ailesi | Telefon videosundan dakikada sahne; lisansa bak | [K20][K48] |

Unreal Engine 5.9 (Ara 2026) PLY/SPZ'yi doğrudan içeri alıyor: B yolunun ön-render videoları için splat'ler artık
Unreal'de de kullanılabilir [K49].

### 6. Tek görüntüden / metinden 3B sahne: dünya modelleri

| Model | Ne üretir | Erişim · lisans (çıktı dahil) | Donanım | Bizim için | Kaynak |
|---|---|---|---|---|---|
| **World Labs Marble** | Görüntü/metin → ~2 M (ve 500k) splat, çarpışma mesh'i, 360° panorama | **8 Oca 2027'de kapanıyor**, yeni hesap yok. Ticari hak Pro planındaydı | Bulut | **Kullanılamaz** | [K6][K7][K8] |
| **World Labs Atlas** | Görüntüleri pozla → yeni bakışlar üret → splat (SPZ, örnekte 2 M); Viewfinder / Chisel / API | Kredi: 1.000 kredi = 1 $; refined splat 5.000 kredi (**5 $**), 18 dk örnek. Kullanım şartları ve çıktı hakları **okunmadı / doğrulanmadı** | Bulut | Ücretli seçenek; “görmediği yerler bulanık ya da icat” diye kendisi uyarıyor | [K10] |
| **Google Genie 3 / Genie 4** (Project Genie) | Gerçek zamanlı **video** dünyası (3B dosya değil); oturum 3 dk'ya kadar (Genie 3) | Yalnız Google AI Ultra aboneleri; ABD ile başladı, 18 Kas 2026'da Genie 4 | Bulut akış | **Siteye gömülemez, dışa aktarım yok**; olsa olsa ilham | [K19] |
| **Tencent HY-World 2.0** (Nis–May 2026) | Metin/görüntü → panorama → yol → genişletme → **3DGS + mesh**; ayrıca video/foto → 3B (WorldMirror 2.0) | Ağırlık + kod açık; **Tencent topluluk lisansı: AB/BK/G. Kore hariç; bu bölgelerde çıktıyı göstermek bile yasak**; >1 M MAU başvuru | Büyük: HY-Pano-2 ~80 B parametre (425 M'lik Qwen LoRA seçeneği var), WorldStereo-2 ~17 B; CUDA 12.8, FlashAttention | Kalite en yüksek açık seçenek ama **herkese açık site için lisans riski yüksek** | [K20] |
| HunyuanWorld 1.0 / Voyager / HY-WorldPlay | Panorama tabanlı dünya; Voyager RGB-D video; WorldPlay etkileşimli video | Aynı bölge yasağı | GPU | Aynı risk | [K21] |
| **Skywork Matrix-3D** (Ağu 2025) | Görüntü/metin → panoramik video → 3DGS (ileri beslemeli ya da optimizasyonla) | **MIT** (kod + ağırlık); metin→panorama için FLUX LoRA (FLUX.1-dev lisansı ayrı, **doğrulanmadı**), video için Wan LoRA | 12–19 GB VRAM düşük kipte; tam hat ≥16 GB | **Lisans bakımından en temiz açık seçenek**; kiralık GPU'da denenebilir | [K22] |
| NVIDIA **Lyra 2.0** (Nis 2026) | Uzun kamera yollu video → 3B | Kod Apache-2.0 ama **ağırlıklar: “kamuya gösterilemez, üretimde kullanılamaz”** | H100/GB200 | Kullanılamaz | [K23] |
| **FlashWorld** (Eki 2025) | Görüntü/metin → 3DGS, saniyeler içinde | Kod Apache-2.0, **ağırlık CC BY-NC-SA 4.0** | GPU | Ticari olmayan kişisel site için belki; “SA” çıktıya bulaşır mı belirsiz | [K24] |
| Apple **SHARP** (Ara 2025) / **UniSHARP** (Haz 2026) / **FLiTo** (Ara 2026) | Tek fotoğraf → yakın bakışlar için metrik 3DGS, <1 sn; FLiTo nesne → splat/mesh | **Ağırlıklar yalnız araştırma** (apple-amlr) | SHARP CPU'da da çalışır (çizim CUDA ister) | Deney için ideal, yayın için değil | [K25][K26] |
| Meta **WorldGen** (Kas 2025) | Metin → oyun motoruna hazır, mesh tabanlı dünya | Kod/ağırlık yayımı **doğrulanmadı** | — | İzlenecek | [K27] |
| Google Bolt3D, CAT3D | Görüntü(ler) → 3DGS | Kod/ağırlık yayımlanmadı (**doğrulanmadı**) | — | Yok | [K28] |
| Snap **Wonderland** | Tek görüntü → 3B sahne (video difüzyon) | Araştırma | — | Yok | [K29] |
| Niantic **CompleteSplat** | Tek görüntü → gizli yüzeyleri de içeren splat (difüzyon) | Araştırma | — | Yöntem olarak ilginç | [K31] |
| **GEAR** (Tem 2026) | **Klasik tablodan** 3DGS: önce tabloyu “geometriye uygun” bir girdiye çevirir, sonra tek görüntü modeliyle kurar, sonra tablonun görünüşüne geri uydurur | Eğitimsiz çerçeve; kod **doğrulanmadı** | — | **Bizim sorumuza en yakın makale** | [K30] |

### 7. Tarihî bir gravürden gezilebilir sahne: ne kadar gerçekçi?

Örnek: Allom'un “Galata'dan İstanbul” levhası (1838, kamu malı, 04. belge). Bugünkü araçlarla zincir:

1. **Gravürü “fotoğraflaştırma”** (renk, gölge, malzeme): dünya modelleri fotoğrafla eğitildiği için çıplak gravürde
   geometri kararsız; GEAR makalesi de bunu ilk adım olarak koyuyor [K30]. Bu adım **birinci yorum katmanıdır**:
   renkleri, dokuları, ışığı model seçer.
2. **Derinlik + görünmeyenin üretimi** (HY-World, Matrix-3D, Atlas, SHARP): görünen cepheler gravüre sadık kalır;
   **arka sokaklar, avlular, yan cepheler tamamen icattır.** Atlas belgeleri bunu açıkça yazıyor (“görmediği yerler
   bulanık ya da icat”) [K10]. **İkinci yorum katmanı.**
3. **Splat'e çevirme ve küçültme:** 500 bin splat ≈ 7–8 MB SPZ; LoD ile akış.

| Bakış | Sonuç | Dürüstlük |
|---|---|---|
| Gravürcünün yerinden ±2–5 m oynayan kamera (“gravürün içine adım”) | Etkileyici: paralaks, derinlik, sis; görüntü büyük ölçüde gravürden | **İyi**, yorum etiketiyle |
| 30–90° dönmek | Yanlar ve arkalar icat; mimari üslup kayar (Avrupa ya da “genel Doğu” klişesi riski) | Zayıf; açık uyarı şart |
| Sokakta yürümek | Neredeyse tamamı uydurma; tarihçi anlatımıyla (K-39) çelişir | **Kabul edilemez** |

**Ek sorunlar:** Allom gibi romantik gravürler oranları abartır (04'te “ölçü için değil”); model bu abartıyı
“gerçek geometri” diye 3B'ye taşır. Kalabalık figürler 3B'de bozuk, erimiş insanlara dönüşür (FLiTo bile
insanlarda zayıf olduğunu söylüyor [K26]). Dönem gemileri, kubbe kurşunu gibi ayrıntılar modelin kendi
önyargısıyla dolar. FBK'nin 2026 müze nesneleri değerlendirmesi ve Brunel tezi (Bamiyan, Palmira) de üretilen
yeniden canlandırmaların ancak **ayrı bir doğrulama çerçevesinden** geçince “miras” sayılabileceğini savunuyor
[K42][K43].

**Kısa hüküm:** C yolu “şehirde gez” olarak değil, **“gravüre gir”** olarak yapılırsa dürüst ve güzel olur.
Asıl “gezilebilir şehir” A/B yolunun (kodla ve elle kurulan, kaynaklı modeller) işidir.

### 8. 4D (hareketli) splat, stilize splat, yeniden aydınlatma

| Konu | Durum (Ara 2026) | Bize |
|---|---|---|
| **4D splat** (su, insan) | Akışlı 4DGS ticari ürünlerde (Gracia: ~120 bin splat/kare için ~80 Mbit/s; VoxaVerse) — **bant genişliği telefona ağır**; Mobile-4DGS (Eki 2026) iPhone 14'te 132 fps ama 0,36 M nokta, araştırma [K16][K47] | Tarihî sahnede çekilmiş 4D yok. Hareket için: Spark dyno ile splat'lere dalgalanma/rüzgâr (örnek: `interactive-ripples`), ya da **mesh su + mesh gemi** (12. belge) |
| **Stilize splat** (gravür, suluboya) | Eğitim sırasında stil aktarımı: StylizedGS, G-Style, ReGS (gerçek zamanlı çizim, eğitim GPU ister) [K39] | Daha ucuz yol: **ekran-uzayı NPR gölgelendirici** (tarama/mürekkep) splat'lere de uygulanır, çünkü splat'ler aynı çerçeveye çizilir; Spark dyno ile sepya/mürekkep tonu. 13. belgeyle uyumlu |
| **Yeniden aydınlatma** | Araştırma + yan paket: spark-shadow, Babylon 9 gölgesi, GaussFX (Unreal) [K37][K49] | Web'de olgun değil; vinyetleri sabit ışıkla tasarla |
| **Geçiş efektleri** | Spark örnekleri: `splat-reveal-effects`, `splat-dissolve-effects`, `splat-transitions` [K1] | **Gravürden 3B'ye “açılma” animasyonu** için doğrudan kullanılabilir |

### 9. Nöral LoD, nöral doku sıkıştırma, videodan sahne

- **Splat LoD (olgun):** Spark `.RAD` (Tiny-LoD hızlı, Bhatt-LoD kaliteli; 64K parçalar; 16 M splatlık sanal havuz)
  [K3][K5]; PlayCanvas akışlı LoD (24 M splatlık müze sahnesi “hemen açılıyor”) [K13]; Cesium 3D Tiles splat LoD
  (06); akademik: LODGE (bellek kısıtlı cihaz), Hierarchical 3DGS (INRIA) [K41].
- **Nöral doku sıkıştırma (NTC, Intel TSNC):** D3D12 “Cooperative Vectors” üstünde, masaüstü yerel oyun dünyası;
  **WebGPU'da yok** [K40]. Bizim için KTX2/Basis (14. belge) yeterli. İzle, kullanma.
- **Videodan sahne:** HY-World 2.0'ın WorldMirror'u, NoPo4D, VGGT ailesi: poz bilmeden tek geçişte 3B [K20][K48].
  Bizim kullanımımız yalnız bugünkü yapıların telefon videosu (B yolu taramaları).

## Bize uygunluk

### A — Yaşayan maket
- **Yarar:** Az. Splat ile maket estetiği çelişir (splat fotogerçekçi, bulanık kenarlı). Tek fayda: dyno ile
  prosedürel splat (duman, sis, kalabalık parıltısı) — Spark'ın `procedural-splats`, `particle-*` örnekleri.
  Ama bunlar three'nin kendi parçacıklarıyla da yapılır; 690 KB'lık Spark'a değmez.
- **Yaramaz:** Ana şehir dokusu. Mesh + örnekleme (07, 12, 14) daha hafif, aydınlatılabilir, stilize edilebilir.

### B — Gerçekçi canlandırma
- **Yarar (yüksek):** Bugün ayakta olan yapıların **gerçek taraması**: Theodosius surlarından bir kesit, Yerebatan,
  Ayasofya avlusu, Galata Kulesi çevresi, Rumeli Hisarı. Telefonla (Scaniverse, ücretsiz) ya da gsplat/Brush ile
  (açık). Üstüne kayıp parçaları mesh olarak koymak (Guisborough şablonu) [K32]. Unreal 5.9 splat'i içeri aldığı
  için ön-render videolarda da kullanılabilir [K49].
- **Dikkat:** Anıt alanlarında drone ve ticari çekim izinleri (17. belge; **doğrulanmadı**). Başkasının taramasını
  kullanmak lisansa bağlı; Ayasofya'nın 2022 bakanlık taraması kamuya açık değil [K51].

### C — Yapay zekâ sokak sahneleri
- **Yarar:** “Gravüre gir” vinyetleri: 4–8 seçilmiş kamu malı levha (Allom, Melling, Preziosi, Lorichs'ten
  ayrıntılar), her biri ≤500 bin splat, ≤8 MB, sonradan yüklenir, kamerası sınırlı, yan yana kaynak.
- **Yaramaz:** Gezilebilir sokaklar, dönem kalabalığı, Genie tarzı video dünyaları (gömülemez), Marble (kapanıyor),
  Tencent ve NVIDIA modelleri (lisans).
- **Gerçekçi değerlendirme:**

| Ölçüt | Puan | Neden |
|---|---|---|
| Kalite | Orta-iyi (dar açıda), kötü (geniş açıda) | Tek görüntü sınırı; gravür fotoğraf değil |
| Dürüstlük | Ancak kurallarla | İki yorum katmanı (fotoğraflaştırma + görünmeyeni üretme) |
| Boyut | İyi | 300–500 bin splat → 5–8 MB SPZ; RAD ile ilk görüntü ~64K splatla hemen |
| Telefon | Orta | Orta sınıfta 300–500 bin akıcı; ısınma için yalnız görünürken çiz |
| Maliyet | Düşük-orta | Matrix-3D için saatlik GPU kirası (11. belgede fiyatlar) ya da Atlas'ta sahne başı ~5 $ + görüntü üretimleri |
| Lisans riski | Araca göre çok değişken | Bkz. §6 tablosu |

#### Önerilen araç zinciri (C)

1. **Kaynak:** kamu malı gravür, yüksek çözünürlük (NYPL, Gutenberg, Wikimedia; 04). Künye + bağlantı saklanır.
2. **Geometri:** **Matrix-3D (MIT)** kiralık GPU'da (≥24 GB) **ya da** ücretli **Atlas** (şartları okunduktan
   sonra). Karşılaştırma ve iç değerlendirme için SHARP/HY-World denenebilir ama **çıktısı yayımlanmaz**.
3. **Temizlik ve küçültme:** `@playcanvas/splat-transform` (MIT, CLI; Spark/PlayCanvas kullanılacaksa SOG çıktısı ~%25–30 daha küçük): kırp (`--filter-box`), uçuşanları at
   (`--filter-floaters`), SH'yi at (`-H 0`), 300–500 bine indir (`--decimate`), SPZ'ye yaz. Bu gece ölçüldü (§Denemeler).
4. **LoD ve akış (gerekirse):** Spark `build-lod --quality` → `.RAD` (Rust gerekir).
5. **Görüntüleme:** Sayfa `WebGPURenderer` kullanıyorsa three'nin yerli `GaussianSplat`'i (+49 KB), değilse ya da akış
   gerekiyorsa Spark 2.4 (+690 KB, `next/dynamic` ile yalnız vinyete girince).
6. **Kaynak haritası (yenilik, bizim önerimiz):** Splat merkezlerini gravürün kamerasına geri izdüşür; gravürde
   görünen ve derinliği tutarlı splat'lere `provenance = 1`, gerisine `0` yaz (yan dosya ya da ek sütun;
   splat-transform `--sog-blind` ile SOG'da saklanabilir). Görüntülemede `0` olanlar soluk/taramalı çizilir.
7. **Etiket ve kayıt:** her vinyete JSON künye: kaynak levha, model adı/sürümü, tarih, ayarlar, lisanslar, “bilinen /
   tahmin / temsilî” özeti (16. belge).

#### “Yorum” etiketi nasıl uygulanır

| Katman | Uygulama |
|---|---|
| **Giriş** | Vinyet her zaman **kaynak gravürle açılır**; gravür “çözülerek” 3B'ye döner (Spark `splat-reveal`/`dissolve` örnekleri ya da kendi geçişimiz). İzleyici önce kanıtı görür. |
| **Sürekli rozet** | Köşede, sayfanın diliyle uyumlu küçük bir şerit: “**Yorum** — Allom'un 1838 gravüründen yapay zekâyla üretilmiş üç boyutlu canlandırma. Görünmeyen yüzler uydurmadır.” Ekran okuyucuda da okunur. |
| **Görsel ayrım** | `provenance = 0` (icat) bölgeler soluk, sepya ya da ince taramalı; “kanıt modu” düğmesiyle tamamen gizlenebilir. |
| **Kamera sınırı** | Gravürcünün bakış noktasından en çok birkaç metre ve ~±25° (kesin değer pilotta ayarlanır); sınırda yumuşak geri itme. İcat bölgeler zaten pek görünmez. |
| **Bilgi noktaları** | Guisborough'daki gibi her işaret “belgeli / çıkarım / spekülasyon” etiketli [K32]. |
| **Künye paneli** | Kaynak levha (bağlantı), model ve sürüm, üretim tarihi, lisanslar, “neyi bilmiyoruz”. |
| **Hareket azaltma** | `prefers-reduced-motion`: 3B yerine gravür + kısa, durdurulabilir video; ya da tamamen durağan. |
| **Tutarlılık** | Tarihçi anlatımında (K-39) adı geçen hiçbir bilgi vinyetle çelişmez; çelişki varsa vinyet çıkar. |

## Denemeler

Hepsi `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a10/` altında; hiçbiri depoya konmadı.

**D1 — Spark paket boyutu.** `@sparkjsdev/spark@2.4.0` + `three@0.187.0` kuruldu; esbuild ile küçültülmüş ESM paket,
Python brotli (kalite 11) ile ölçüldü.

| Paket | Ham | gzip | brotli |
|---|---|---|---|
| three (WebGLRenderer + küp) | 532 KB | 132 KB | **110 KB** |
| three + Spark (`SparkRenderer` + `SplatMesh`) | 3.237 KB | 1.084 KB | **801 KB** (→ Spark payı ~691 KB) |
| three/webgpu (WebGPURenderer + küp) | 818 KB | — | **181 KB** |
| three/webgpu + `GaussianSplat` + `SPZLoader` | 1.054 KB | — | **230 KB** (→ splat payı ~49 KB) |

Spark paketinin içinde ~2,4 MB'lık base64 blok var (WASM'li işçi). npm paketi açılmış hâliyle 17 MB (harita
dosyalarıyla). 06'daki “~650 KB br ek” tahmini doğrulandı (biz 691 KB ölçtük).

**D2 — Splat dosyası boyutu ve sayısı.** Örnek: Voxel51'in Hugging Face veri setindeki “train” sahnesi
(Tanks & Temples, 7.000 adım, Apache-2.0 etiketli) [K45]; ayrıca World Labs'ın herkese açık örnek dışa aktarımları
(“narrow European cobblestone lane”, yalnız ölçüm için, lisansı belirtilmemiş) [K7]. Dönüşüm:
`@playcanvas/splat-transform@3.13.1` (CPU).

| Dosya | Splat | SH | Boyut | Bayt/splat | Süre |
|---|---|---|---|---|---|
| train PLY (ham) | 741.883 | 3 | **184,0 MB** | 248 | — |
| → sıkıştırılmış PLY | 741.883 | 3 | 45,5 MB | 61 | 6 sn |
| → SPZ v4 | 741.883 | 3 | **14,5 MB** | 19,5 | 4,5 sn |
| → SPZ, SH'siz | 741.883 | 0 | 12,5 MB | 16,8 | 2,7 sn |
| → sıkıştırılmış PLY, SH'siz | 741.883 | 0 | 12,1 MB | 16,3 | 2,3 sn |
| → **300 bine indir + SH'siz, SPZ** | 300.000 | 0 | **5,2 MB** | 17,2 | 48 sn (indirme) |
| Marble sokak, 500k SPZ (v2) | 500.000 | 0 | **7,7 MB** | 15,4 | — |
| Marble sokak, 2M SPZ | 2.000.000 | 0 | **30,8 MB** | 15,4 | — |
| Marble sokak, 2M PLY (sunucu başlığı) | 2.000.000 | 0 | 136,0 MB | 68 | — |
| Marble sokak, HQ mesh GLB / çarpışma GLB (başlık) | — | — | 117,5 MB / 0,96 MB | — | — |

Gözlem: Marble'ın üretilmiş sahnesinde “ortalama üst üste binme” (fill ratio) 500k'da **23,8**, gerçek taramada
**1,1**: üretilmiş sahneler çok sayıda iri, yarı saydam splat içeriyor; bu **telefonda piksel/karıştırma yükünü
artırır** (Spark belgesinin “küçük alanda yoğun splat GPU'yu boğar” uyarısıyla uyumlu [K2]). Üretilmiş
vinyetlerde splat sayısı kadar **ekran kaplaması** da bütçelenmeli.

**D3 — SOG dönüşümü.** SH'siz dosyalarda saniyeler: 300 bin splat → **3,63 MB SOG** (aynı veri SPZ'de 5,17 MB),
Marble 500k → **5,78 MB SOG** (SPZ 7,71 MB). Yani SOG SH'siz vinyetlerde SPZ'den ~%25–30 küçük; ama three'nin yerli
yükleyicisi okumuyor (Spark, PlayCanvas, Babylon, Gaussian Splat Lite okuyor). SH3'lü 742 bin splatın SOG'u
CPU'da (GPU yok) SH paleti kümelemesi yüzünden 20+ dakikada bitmedi.

**Yapılamayanlar (ortam izni):** Spark'ın Rust `build-lod` aracını derleyip `.RAD` boyutu ölçmek ve Apple SHARP'ı
CPU'da kamu malı bir gravürle (Allom) denemek planlandı; ikisi de bu oturumun otomatik izin denetimince
engellendi. Pilot fazda kullanıcı onayıyla yapılmalı.

## Açık kalanlar / doğrulanamayanlar

- **SH'li SOG boyutu** ölçülemedi (CPU'da bitmedi); SH'siz SOG ölçüldü (D3). Görsel kalite farkı (SPZ ↔ SOG) gözle karşılaştırılmadı.
- **`.RAD` dosya boyutu ve ilk görüntüye kadar geçen süre** ölçülmedi (Rust derlemesi engellendi).
- **Atlas kullanım şartları** (çıktı sahipliği, kamuya gösterim) okunmadı; ürün Kasım 2026'da çıktı, şartlar değişebilir.
- **Matrix-3D'nin görüntü→3B yolunda FLUX'a ihtiyaç var mı** (FLUX.1-dev ticari olmayan lisans) ayrıntısı doğrulanmadı.
- **Bir gravürden üretimin gerçek görüntüsü** yok; değerlendirme yöntemlerin belgelerine ve makalelere dayanıyor.
  İlk C pilotunda tek levhayla denenmeli.
- Postshot, Polycam, KIRI, Scaniverse **fiyatları** doğrulanmadı (sayfalar JS ile ya da kaynaklar çelişkili).
- Genie 4'ün Türkiye'den erişimi ve fiyatı (AI Ultra) bu oturumda resmî sayfadan okunmadı (arama özeti: 250 $/ay).
- `KHR_gaussian_splatting` onaylı; SPZ sıkıştırma uzantısının durumu doğrulanmadı.
- WebFetch bazı alan adlarına (sparkjs.dev, docs.worldlabs.ai, blog.google) DNS hatası verdi; bu sayfalar kabukta
  `curl` ile okundu (içerik birinci elden).

## Kaynaklar

Erişim tarihi hepsi için **20 Aralık 2026** (aksi yazılmadıkça). (*) = arama motoru özetinden, sayfa açılmadı.

- [K1] sparkjsdev, *Spark* README ve `examples/` — https://github.com/sparkjsdev/spark — MIT, WebGL2, biçimler, efekt örnekleri (depo klonlanıp okundu).
- [K2] Spark belgeleri, *Performance Tuning* — https://github.com/sparkjsdev/spark/blob/main/docs/docs/performance.md — cihaz başına splat bütçeleri, `maxStdDev`, antialias.
- [K3] Spark belgeleri, *Getting Started with Level-of-Detail* — https://github.com/sparkjsdev/spark/blob/main/docs/docs/lod-getting-started.md — `lod: true`, `.RAD`, `paged`, otomatik bütçeler (Android 1 M, iOS 1,5 M).
- [K4] Spark *CHANGELOG* — https://github.com/sparkjsdev/spark/blob/main/CHANGELOG.md — 2.4.0 (19 Eki 2026), SPZ v4, isteğe bağlı çizim (2.3).
- [K5] World Labs, *Streaming 3DGS worlds on the web* (14 Nis 2026) — https://www.worldlabs.ai/blog/spark-2.0 — RAD biçimi, 64K parça, 16 M sanal havuz, Tiny/Bhatt LoD.
- [K6] World Labs Docs, *Marble discontinuation* — https://docs.worldlabs.ai/discontinuation — kapanış takvimi (8 Ara 2026, 8 Oca 2027, 28 Şub 2027).
- [K7] World Labs Docs, *Exporting from Marble* ve *Export file specs* — https://docs.worldlabs.ai/marble/export/gaussian-splat , https://docs.worldlabs.ai/marble/export/specs — 2 M / 500k SPZ/PLY, mesh, örnek dosyalar.
- [K8] World Labs Docs, *Subscriptions & billing* — https://docs.worldlabs.ai/marble/support/account-billing — planlar, ticari hak Pro'da.
- [K9] World Labs, *World Labs is Joining AMD* (28 Eyl 2026) — https://www.worldlabs.ai/blog/amd-announcement
- [K10] World Labs Atlas Developer Docs — https://docs.atlas.worldlabs.ai/llms.txt ; *Billing* https://docs.atlas.worldlabs.ai/billing ; *Make splats* https://docs.atlas.worldlabs.ai/scene-to-splats ; *How to use Atlas* https://docs.atlas.worldlabs.ai/how-to-use-atlas — kredi fiyatı, 5 $ splat, “görmediği yerler icat” uyarısı.
- [K11] three.js r187 npm paketi, `examples/jsm/objects/GaussianSplat.js`, `loaders/SPZLoader.js` — https://www.npmjs.com/package/three — yalnız WebGPURenderer, SPZ v1–v4 (kaynak okundu).
- [K12] mkkellogg, *GaussianSplats3D* README — https://github.com/mkkellogg/GaussianSplats3D — “no longer in active development”, Spark'ı öneriyor.
- [K13] PlayCanvas Blog, *New in SuperSplat: WebGPU and Streaming Bring Huge Performance Wins* (2026) — https://blog.playcanvas.com/new-in-supersplat-webgpu-and-streaming-bring-huge-performance-wins — M4 Max ve iPhone 13 Pro Max fps tabloları, WebGPU ~%85.
- [K14] PlayCanvas, *splat-transform* — https://github.com/playcanvas/splat-transform — MIT CLI (3.13.1, deneyde kullanıldı).
- [K15] Han ve ark., *WebSplatter* (arXiv 2602.03207, Şub 2026) — https://arxiv.org/abs/2602.03207 — telefon ölçümleri, GaussianSplats3D çökmesi.
- [K16] *Mobile-GS* (arXiv 2603.11531, ICLR 2026) — https://arxiv.org/abs/2603.11531 ; *Mobile-4DGS* (arXiv 2610.05289) — https://arxiv.org/abs/2610.05289 — ısınma etkisi; 4D telefonda.
- [K17] Khronos, *KHR_gaussian_splatting* — https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_gaussian_splatting — “Complete, Ratified”.
- [K18] Niantic Labs, *spz* — https://github.com/nianticlabs/spz — MIT.
- [K19] Google, *Genie 4 is now available* (18 Kas 2026) — https://blog.google/innovation-and-ai/models-and-research/google-deepmind/genie-4-now-available-project-genie/ ; Google Labs yardım (*) https://support.google.com/labs/answer/16875695
- [K20] Tencent, *HY-World 2.0* model kartı ve lisansı — https://huggingface.co/tencent/HY-World-2.0 , https://github.com/Tencent-Hunyuan/HY-World-2.0/blob/main/License.txt — bölge yasağı (çıktı gösterimi dahil).
- [K21] Tencent, *HunyuanWorld-1* lisansı — https://huggingface.co/tencent/HunyuanWorld-1 ; Voyager — https://github.com/Tencent-Hunyuan/HunyuanWorld-Voyager ; HY-WorldPlay — https://github.com/Tencent-Hunyuan/HY-WorldPlay
- [K22] Skywork, *Matrix-3D* (arXiv 2508.08086) ve README — https://arxiv.org/abs/2508.08086 , https://github.com/SkyworkAI/Matrix-3D — MIT, VRAM, FLUX/Wan LoRA.
- [K23] NVIDIA, *Lyra 2.0* (arXiv 2604.13036) ve model kartı — https://arxiv.org/abs/2604.13036 , https://huggingface.co/nvidia/Lyra-2.0 — araştırma lisansı, kamuya gösterim yasak.
- [K24] *FlashWorld* (arXiv 2510.13678) — https://arxiv.org/abs/2510.13678 ; ağırlık lisansı https://huggingface.co/imlixinyang/FlashWorld — CC BY-NC-SA 4.0.
- [K25] Apple, *SHARP* (arXiv 2512.10685) — https://arxiv.org/abs/2512.10685 , https://github.com/apple/ml-sharp , https://huggingface.co/apple/Sharp ; *UniSHARP* (arXiv 2606.07514) — https://arxiv.org/abs/2606.07514
- [K26] Radiance Fields, *Apple's FLiTo Turns One Image Into Splats in One Step* (17 Ara 2026) — https://radiancefields.com/apples-flito-turns-one-image-into-splats-in-one-step
- [K27] Meta, *WorldGen* (arXiv 2511.16825) — https://arxiv.org/abs/2511.16825
- [K28] *Bolt3D* (arXiv 2503.14445) — https://arxiv.org/abs/2503.14445 ; *CAT3D* (arXiv 2405.10314) — https://arxiv.org/abs/2405.10314
- [K29] *Wonderland* (arXiv 2412.12091) — https://arxiv.org/abs/2412.12091
- [K30] *GEAR: Reconstruction of Classical Paintings via Geometry Grounding and Appearance Restitution* (arXiv 2607.17519) — https://arxiv.org/abs/2607.17519
- [K31] Niantic, *Complete Gaussian Splats from a Single Image with Denoising Diffusion Models* (arXiv 2508.21542) — https://arxiv.org/abs/2508.21542
- [K32] Lewis Alexander, *Putting the Glass Back in a Splat of Guisborough Priory* (Radiance Fields, 17 Ara 2026) — https://radiancefields.com/putting-the-glass-back-in-a-splat-of-guisborough-priory — tarama + yorum katmanı, belgeli/çıkarım/spekülasyon etiketleri, telefon dersleri.
- [K33] Jawset, *Postshot Pricing* — https://activation.jawset.com/shop/pricing — Free/Indie/Studio özellikleri (fiyat okunamadı).
- [K34] Radiance Fields, *Radiance Field Uploads Suspended on Luma AI* (Kas 2024) — https://radiancefields.com/radiance-field-uploads-suspended-on-luma-ai ; 2026 durumu (*) https://radiancefields.com/luma-ai-to-sunset-flythroughs-on-january-1-2026
- [K35] Arthur Brussee, *Brush* — https://github.com/ArthurBrussee/brush — Apache-2.0. [K35b] (*) Digital Production, *Frankensplat trains splats in your browser* (18 Kas 2026) — https://digitalproduction.com/2026/11/18/frankensplat-browser-gaussian-splat-training/
- [K36] Nerfstudio, *gsplat* — https://github.com/nerfstudio-project/gsplat — Apache-2.0.
- [K37] npm, *spark-shadow* 0.1.1 — https://www.npmjs.com/package/spark-shadow ; Radiance Fields (*) https://radiancefields.com/spark-shadow-adds-real-time-gaussian-splat-shadows-to-spark
- [K38] npm, *gaussian-splat-lite* 1.11.1 ve *@sparkjsdev/radix* 0.0.2 — https://www.npmjs.com/package/gaussian-splat-lite , https://www.npmjs.com/package/@sparkjsdev/radix
- [K39] Stil aktarımı: *StylizedGS* (arXiv 2404.05220) https://arxiv.org/abs/2404.05220 ; *G-Style* (arXiv 2408.15695) https://arxiv.org/abs/2408.15695 ; *ReGS* (NeurIPS 2024) https://arxiv.org/abs/2407.07220
- [K40] Intel, *Texture Set Neural Compression* — https://www.intel.com/content/www/us/en/developer/topic-technology/gamedev/tsnc.html ; *Hardware Accelerated Neural Block Texture Compression with Cooperative Vectors* (arXiv 2506.06040) — https://arxiv.org/abs/2506.06040 (*)
- [K41] *LODGE* (arXiv 2505.23158) — https://arxiv.org/abs/2505.23158 ; Kerbl ve ark., *A Hierarchical 3D Gaussian Representation…* (arXiv 2406.12080) — https://arxiv.org/abs/2406.12080
- [K42] Farella, Rigon, Bertolasi, Remondino (FBK), ISPRS Archives XLIX-B2-2026, 833 — https://isprs-archives.copernicus.org/articles/XLIX-B2-2026/833/2026/ (*) — SAM 3D, Tripo, TRELLIS 2 müze nesnelerinde.
- [K43] Arzomand, *Heritage-Aligned Reconstruction Framework* (Brunel Ü. doktora tezi, 2026) — https://bura.brunel.ac.uk/bitstream/2438/33949/1/FulltextThesis.pdf (*)
- [K44] Jamil & Brennan, *Frontiers in Computer Science* (2025) — https://www.frontiersin.org/articles/10.3389/fcomp.2025.1515609/full (*) — splat'leri görsel eser olarak değerlendirme.
- [K45] Voxel51, *gaussian_splatting* veri seti — https://huggingface.co/datasets/Voxel51/gaussian_splatting — deney örneği (Apache-2.0 etiketi).
- [K46] Radiance Fields, *Radiance Field License Comparison* — https://radiancefields.com/radiance-field-license-comparison
- [K47] (*) CG Channel, Gracia 4DGS akışı (Nis 2026) — https://www.cgchannel.com/tag/gracia/ ; VoxaVerse — https://radiancefields.com/platforms/voxaverse
- [K48] *NoPo4D* — https://github.com/bralani/NoPo4D (*) — poz bilmeden dinamik feed-forward.
- [K49] Radiance Fields ana sayfası (20 Ara 2026): Unreal 5.9 yerli splat, GaussFX yeniden aydınlatma, threepp LoD, TypeGPU Kit 0.2 — https://radiancefields.com/ ; https://radiancefields.com/gaussfx-renderer-relights-gaussian-splats-in-unreal-5-8
- [K50] (*) Scaniverse App Store — https://apps.apple.com/us/app/id1541433223 ; Niantic Spatial fiyat — https://nianticspatial.com/pricing ; Polycam — https://poly.cam/pricing ; KIRI — https://www.kiriengine.app/pricing
- [K51] (*) AMNA, *Türkiye completes detailed scan to create 'digital twin' of Hagia Sophia* — https://amna.gr/en/article/828698/Turkiye-completes-detailed-scan-to-create-digital-twin-of-Hagia-Sophia
