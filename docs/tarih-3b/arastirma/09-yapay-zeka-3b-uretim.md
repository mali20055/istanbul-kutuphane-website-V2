# 09 — Yapay zekâ ile 3B model üretimi (resimden, metinden, çok görüntüden)

20 Aralık 2026 · araştırma ~75 dk + deney ~25 dk · 52 kaynak maddesi, 65 ayrı bağlantı (resmî depo/lisans metni, makale, üretici duyurusu; bir kısmı arama özeti üzerinden, işaretli)

> **Okurken bilin:** Bu gece araştırma ortamından `tripo3d.ai`, `meshy.ai`, `hyper3d.ai`, `fal.ai` sayfaları
> doğrudan açılamadı (ağ izni yok / Cloudflare doğrulaması). Bu üç ticari aracın fiyat ve şart bilgisi **arama
> motoru özetlerinden** alındı ve “(özet)” diye işaretlendi; kullanmadan önce resmî sayfadan teyit gerekir.
> Açık modellerin lisans ve donanım bilgileri ise doğrudan depolardan ve lisans metinlerinden okundu.

## Kısaca

1. **Alan çok hızlı ilerliyor ama “simge yapı” için hâlâ yanlış araç.** Tripo H3.5 (Aralık 2026), Meshy 7.5
   (Kasım 2026), Rodin Gen-2.5 (Mayıs 2026), Hunyuan Hy3D 3.6 (Kasım 2026), TRELLIS.2 (Aralık 2025) ürün
   düzeyinde. Ama iki bağımsız akademik değerlendirme aynı şeyi söylüyor: tek nesnede iyi, **mimaride ve
   ölçü gerektiren işte yetersiz** (FBK/ISPRS 2026: “mirasın metrik belgeleme standardını karşılamıyor”;
   Eurographics DH 2025: mimari sahnelerde hata tek nesneye göre ~8 kat).
2. **Bizim deneyimiz bunu somutlaştırdı:** Lorck'un 1559 Süleymaniye gravürünü (Met, kamu malı) açık TripoSR
   modeline verdik. Arka plan silme adımı **minareleri tamamen sildi**, arka cephe uyduruldu, kubbe yumru oldu;
   arka plan silinmeyince model binayı değil **gravürün kendisini kabartma levha** olarak üretti. Kalabalık
   bir 1553 gravüründen süvari ise parçalanıp yalnız at başı kaldı. Aynı model temiz bir izometrik ev resminde
   ise derli toplu bir hacim verdi. Ders: **ham gravür girdi olamaz; önce temiz “kavram görseli” gerekir.**
3. **Nerede işe yarar:** gemi gövdeleri, kayık, araba, çeşme, tezgâh, fıçı, sandık, hayvan, stilize insan
   figürü, “kalabalığı dolduran” arka plan yapı çeşitlemeleri. Yani **doğruluğu kimsenin ölçmeyeceği, sayısı
   çok, tek tek modellemesi pahalı** nesneler. Simge yapılar (Ayasofya, Süleymaniye, Galata, surlar) **kodla /
   parametrik** (bkz. 08) ya da satın alınan modelle yapılmalı.
4. **Lisans açısından en temiz yol açık MIT/Apache modeller:** TRELLIS ve TRELLIS.2 (MIT), TripoSG/TripoSR/
   TripoSF (MIT), Direct3D-S2 (MIT), Hi3DGen (MIT), PartCrafter (MIT), Step1X-3D (Apache-2.0). Hunyuan3D 2.x
   açık ama lisansı **AB, Birleşik Krallık ve Güney Kore'yi dışlıyor** ve çıktının bu bölgelerde **“gösterilmesini”**
   de yasaklıyor (§5c) — herkese açık bir sitede risk. Türkiye bölge içinde; sorun AB'li ziyaretçi.
5. **Ücretli araçların ücretsiz katmanı bizim için zayıf:** Meshy ücretsiz çıktıları CC BY 4.0 ama yeni
   modellerin (6/7/7.5) indirmesi ücretli planda; Tripo'nun ücretsiz katmanı için kaynaklar çelişiyor (CC BY 4.0
   mı, “haklar Tripo'da” mı). Bir ay ücretli plan (~20 $) + çıktıyı **özel** tutmak en temiz ticari yol (özet).
6. **Maliyet küçük:** açık modeli kiralık GPU'da (ör. 48 GB L40S, RunPod topluluk bulutunda ~0,8–1,1 $/saat,
   özet) çalıştırmak, 100 nesnelik bir “sokak eşyası kütüphanesi”ni kabaca birkaç saatte ve 10 $'ın altında
   üretir (tahmin; kurulum süresi dahil değil). Asıl maliyet **temizlik** (Blender'da sadeleştirme, simetri,
   malzeme birliği).
7. **Stil tutarlılığının sırrı yapay zekâ dokusunu atmak:** geometriyi al, dokuyu at, bütün nesnelere kendi
   maket/minyatür malzememizi ver (bkz. 13). Böylece farklı araçlardan gelen nesneler aynı dünyaya ait görünür.
8. **Yeni ve umut verici yön: “kodla üreten” yapay zekâ.** LL3M (2025), Nova3D (Tem. 2026), HoloCode (Ara.
   2026), Scribe3D (Kas. 2026): dil modeli doğrudan **Blender Python kodu** yazıyor; çıktı simetrik, düz duvarlı,
   parçaları adlı, düzenlenebilir. Mimari için yüzey üreten modellerden çok daha uygun; 07/08'deki
   prosedürel yolla birleşir.

## Bulgular

### 1. Terimler (kısa)

| Terim | Ne demek |
|---|---|
| Resimden 3B (image-to-3D) | Tek fotoğraf/çizimden üç boyutlu model üretmek. Görünmeyen arka yüz **tahmin edilir (uydurulur)**. |
| Çok görüntüden 3B (multi-view) | Aynı nesnenin 2–4+ açıdan resmi verilir; arka yüz daha az uydurulur. |
| Metinden 3B (text-to-3D) | Yazıdan model; çoğu araç içeride önce resim üretip sonra resimden 3B yapar. |
| Üçgen / poligon sayısı | Modelin ne kadar “ağır” olduğu. Telefonda bütün sahne için birkaç yüz bin üçgen makul (bkz. 14). |
| PBR | Gerçekçi malzeme haritaları (renk, pürüzlülük, metallik, normal). |
| Retopoloji | Üretilen düzensiz yüzey ağını temiz, az poligonlu, düzenli (çoğu zaman dörtgen) ağa çevirmek. |
| UV | Dokunun modele nasıl sarılacağını gösteren açınım. |
| Su geçirmez (watertight) | Deliksiz, kapalı yüzey; baskı ve bazı işlemler için gerekir. |

### 2. Ticari araçlar (Aralık 2026)

| Araç | Son sürüm (tarih) | Girdi | Çıktı | Fiyat (resmî sayfa; çoğu özet) | Çıktı hakları / şartlar | Mimaride |
|---|---|---|---|---|---|---|
| **Tripo** (VAST) | **H3.5** (önizleme 25 Kas., yayın Ara. 2026); H3.1 (Mar. 2026, yüksek ayrıntı); **Smart Mesh P1.0** (20 Mar. 2026, ~2 sn'de temiz az poligon); **P2.0** (21 Eyl. 2026, yerli dörtgen ağ: üçgende 50 bin, dörtgende 25 bin yüze kadar; “Mesh Edit” ile seçili bölgeyi yeniden üretme) | resim, çok resim, metin | GLB/FBX/OBJ/USDZ, PBR doku, otomatik iskelet (rig) | Free 0 $ (200 kredi/ay, ~8 model); Pro ~19,90–20 $/ay (3.000 kredi); Max ~90 $; Team ~110 $/koltuk **(özet; kaynaklar kuruşta ve kredide çelişiyor)** | Ücretli planda “özel” tutulan model tam ticari; **ücretsiz katman çelişkili**: bir kaynak “CC BY 4.0, atıfla”, Tripo'nun kendi yardım sayfası “ücretsiz kullanıcının girdi ve çıktılarında tüm haklar Tripo'da”, belgeleri “atıfla ticari, IP Tripo'nun” **(özet)** | P serisi düz yüzlü, az poligonlu nesnelerde iyi; ISPRS 2026'da müze nesnelerinde **en iyi medyan** (aşağıda §5). İnce öğeler ve oran doğruluğu garantisiz. |
| **Meshy** | **7.5** (27 Kas. 2026; API 4 Ara.); 7.1; 7 (10 Ağu. 2026) | resim, çok resim, metin | GLB/FBX/OBJ/USDZ/STL, PBR; **Remesh**: üçgen/dörtgen, 100–300.000 yüz (varsayılan 30.000); 7.5'te tek çalıştırmada ayrıca **az poligonlu sürüm + normal haritası** (+10 kredi) | Free 0 $ (100 kredi/ay); Pro 20 $/ay; Studio 60 $/ay; Enterprise teklif **(özet)**; Meshy 7/6 üretim ~20–25 kredi | Ücretsiz plandaki modeller **CC BY 4.0** (Meshy belgeleri, özet); **ama Meshy 6/7/7.5 modellerinin indirilmesi ücretsiz planda yok** (yardım merkezi, özet) | “Low-poly” ve remesh, oyun/web bütçesine uygun çıktı veriyor. Mimariye özel bir iddia/ölçüm bulunamadı. |
| **Hyper3D Rodin** (Deemos) | **Gen-2.5** (19 May. 2026) | resim, çok resim, metin | dörtgen ağ (4K–50K dörtgen, varsayılan 18K) ya da üçgen (2K–500K); 4K PBR (renk, normal, pürüzlülük, metallik); Gen-2.5 Fast 20K yüz sınırı | Ücretsiz katman (önizleme; yalnız onaylayınca/indirince kredi düşer); Creator ~30 $/ay, Business ~120 $/ay **(üçüncü taraf, “orta güven”)**; Gen-2.5 High 0,5 kredi, Extreme High 1 kredi | Ticari kullanım “abonelik planına göre” (resmî şart sayfasının yerelleştirilmiş sürümü, özet). Ücretsiz katmanın CC BY olduğuna dair kanıt **bulunamadı**. | Dörtgen ağ mimari düzenliliğe en yakın; ama yine de resimden tahmin. |
| **Hunyuan 3D (bulut)** | **Hy3D 3.6** (27–30 Kas. 2026) — yalnız API/ürün, **açık ağırlık değil** | resim, metin | yüksek poligon + PBR | Tencent Cloud'da yeni kullanıcıya 100 deneme kredisi; ürün sitesinde günde 5 ücretsiz deneme (özet) | Bulut şartları ayrı; incelenmedi | — |
| **Hitem3D / Hi3D** (Math Magic) | **Hi3D 3.0 / Twinkle3D** (makale 8 Eki. 2026): 2048³ çözünürlük, su geçirmez üçgen ağ, “yazı, marka, tekrar eden yapıları” koruma hedefi | resim, çok resim | yüksek çözünürlüklü ağ, (ücretli sürümde) doku | fal.ai üzerinden çok görüntülü üretim 0,30–0,90 $/çalıştırma; abonelikte ücretsiz 100 kredi **(özet)** | Ticari şart metni bulunamadı | “Tekrar eden yapılar” (pencere dizisi, kemer sırası) iddiası mimari için ilginç; **doğrulanmadı**. Altyapısı Sparc3D (aşağıda). |
| **CSM Cube** | 2026 başında “tek tıkla, parça tabanlı topoloji” hattı (özet) | resim, metin | parça parça ağ | API orta ve üst planlarda; fiyat bulunamadı | — | Değerlendirilmedi. Not: Roblox'un **Cube 3D**'si ayrı bir şey ve lisansı **yalnız araştırma** (RAIL-MS). |
| **Luma Genie** | **1 Ocak 2026'da kapatıldı** (App Store kaydı, özet) | — | — | — | — | Kullanılamaz. |
| **Sparc3D** | Makale May. 2025 (1024³ seyrek gösterim); **kodu açılmamış** (depoda yalnız makale + demo bağlantısı) | resim | ağ | — | — | Ticari karşılığı Hitem3D. |

### 3. Açık ağırlıklı modeller (kendi bilgisayarında / kiralık GPU'da çalışır)

| Model | Lisans (çıktı dahil) | Girdi → çıktı | Yerel GPU (resmî) | Not |
|---|---|---|---|---|
| **TRELLIS.2-4B** (Microsoft, Ara. 2025) | **MIT** (model + kod). Bağımlılık nvdiffrast/nvdiffrec kendi (ticari olmayan) lisansında | resim → dokulu GLB; PBR: renk, pürüzlülük, metallik, **saydamlık**; 512³–1536³ | **≥24 GB** (A100/H100'de doğrulanmış) | H100'de 512³ ~3 sn, 1024³ ~17 sn, 1536³ ~60 sn. Dışa aktarmada `decimation_target` (Space'te varsayılan 300.000 yüz) ve doku boyutu ayarı var. |
| **TRELLIS** (v1, Ara. 2024) | **MIT** | resim/metin/çok resim → Gauss, ışıma alanı, ağ, GLB; **“varyant üretimi”** (verilen kaba ağa yeni görünüm) | ≥16 GB | Varyant üretimi bizim için önemli: **kodla kurduğumuz kaba kütleye** ayrıntı/doku giydirme denemesi yapılabilir. |
| **Hunyuan3D-2.1** (Tencent, Haz. 2025) | **Tencent Hunyuan 3D 2.1 Community License**: bölge AB/BK/G.Kore hariç dünya; §5c çıktının bölge dışında **kullanılması, gösterilmesi** yasak; aylık 1 milyon üstü aktif kullanıcıda ayrı izin; §6d “çıktıda hak iddia etmiyoruz” | resim (+ çok görüntülü sürüm 2mv) → ağ + PBR doku (Hunyuan3D-Paint) | şekil 10 GB, doku 21 GB, ikisi 29 GB | Kalite açık modeller arasında üst sırada. **Herkese açık sitede AB'li ziyaretçiye gösterim riski** (bkz. 17). Hunyuan3D-2mini (küçük), Hunyuan3D-Omni (nokta bulutu, voksel, **sınır kutusu**, iskelet ile denetim), Hunyuan3D-Part (parçalara ayırma) — hepsi aynı bölge kısıtlı lisans ailesinde. **3.x sürümleri açık değil.** |
| **TripoSG** (VAST, Mar. 2025) | **MIT** | resim → yalnız geometri (GLB), `--faces` ile yüz sınırı | ≥8 GB | 1,5 milyar parametre. Dokuyu ayrı araçla ver (aşağıda §4). |
| **TripoSR** (Tripo + Stability, 2024) | **MIT** | resim → köşe renkli ağ | ~6 GB; **CPU'da da çalışır** (bizim deney) | Eski ve kaba; deney için kullandık. |
| **TripoSF** (VAST, 2025) | **MIT** | ağ VAE/yüksek çözünürlük yapı taşı | — | Araştırmacı aracı. |
| **Step1X-3D** (StepFun, May. 2025) | **Apache-2.0** | resim → geometri (1,3 milyar) + doku (3,5 milyar) | 27–29 GB (152 sn) | **LoRA ile stil uyarlaması** destekli (2B'deki stil eğitimi 3B'ye taşınabiliyor) — kendi minyatür stilimizi öğretmek için tek açık aday. “Keskin kenar örneklemesi” ile düz yüz/kenar korunuyor. |
| **Direct3D-S2** (DreamTech, May. 2025) | **MIT** | resim → 1024³ geometri (OBJ) | 512³: ≥10 GB, 1024³: ~24 GB | Keskin ayrıntı güçlü; doku yok. |
| **Hi3DGen / Stable3DGen** (Stable-X, Mar. 2025) | **MIT**; NVIDIA kütüphaneleri çıkarılmış, “ticari kullanılabilir” | resim → normal haritası üzerinden yüksek ayrıntılı geometri | belirtilmemiş | Gravürün çizgi/tarama dokusunu normal tahminine çevirmek ilginç bir deney konusu (denenmedi). |
| **PartCrafter** (NeurIPS 2025) | **MIT** | tek resim → **ayrı parçalı** ağ (parça sayısı seçilebilir); sahne sürümü var | ≥8 GB | TripoSG üstüne kurulu. Gemi = gövde + direk + yelken gibi ayrık parçalar için yararlı. |
| **SPAR3D / SF3D** (Stability, Oca. 2025) | **Stability AI Community License**: yıllık geliri 1 milyon $ altı için ücretsiz ticari kullanım, kayıt şartı; “çıktılar sizindir” | resim → UV'li, dokulu GLB; üçgen/dörtgen yeniden ağlama, hedef yüz sayısı | 7–10,5 GB | Hızlı; ama HF Space'i bu gece **derleme hatasında**. |
| **SAM 3D Objects** (Meta, Kas. 2025) | **SAM License**: dünya çapında, ticari kısıt yok; ticaret/yaptırım kuralları | gerçek fotoğraftan nesne (maske ile) → Gauss/ağ, poz ve ölçek | **≥32 GB** | Kalabalık gerçek fotoğraflarda iyi diye tanıtılıyor; ISPRS 2026'da müze nesnelerinde **en zayıf** çıktı. |
| **BLIP-3D** (3 Ara. 2026) | “tamamen açık tarif ve veri” (makale); ağırlık lisansı **doğrulanmadı** | metin/resim/çok görüntü → 3B | — | Çok yeni; 646 bin gerçek + 482 bin sentetik varlık veri seti açık. İzlenecek. |
| **Roblox Cube 3D** | **Yalnız araştırma** (RAIL-MS) | metin → ağ | — | Bizim için **kullanılamaz** (yayımlanan sitede). |

### 4. Retopoloji, UV, doku araçları

| Araç | Ne yapar | Lisans / fiyat | Bize |
|---|---|---|---|
| **Instant Meshes** | Otomatik dörtgen retopoloji (alan yönlü) | BSD tarzı açık kaynak, ücretsiz | Arka plan nesnelerinde yeterli. |
| **Blender QuadriFlow / Decimate / Mirror** | Blender içinde yeniden ağlama, sadeleştirme, **ayna** | GPL (araç), çıktı bizim | **Simetriyi zorlamak için Mirror** en ucuz düzeltme (gemi, cami cephesi). |
| **Quad Remesher** (Exoside) | Endüstri standardı otomatik dörtgen retopoloji | Indie 59,90 $ (kalıcı, **ticari olmayan**), Pro 139,90 $ kalıcı ya da 22,99 $/3 ay (resmî sayfa, özet) | Kişisel, ticari olmayan sitemiz için Indie yeterli olabilir; şart metni okunmalı. |
| **Meshy Remesh** | Bulutta üçgen/dörtgen, 100–300k hedef yüz | Meshy kredisiyle | Meshy kullanılırsa doğal adım. |
| **Tripo Smart Mesh / P2.0** | Üretimde doğrudan temiz az poligon / dörtgen | Tripo kredisiyle | Ayrı retopolojiye gerek bırakmayabilir. |
| **MeshAnything V2** | Yapay zekâyla “sanatçı tarzı” az poligon ağ | **S-Lab License: yalnız ticari olmayan** | Kişisel site için teknik olarak mümkün; dikkat. |
| **DeepMesh** | Pekiştirmeli öğrenmeyle sanatçı tarzı ağ | Apache-2.0 | Araştırma olgunluğu. |
| **xatlas / Blender Smart UV** | Otomatik UV açınımı | MIT / GPL | Kendi atlas dokumuzu bakmak için. |
| **Hunyuan3D-Paint 2.1** | Verilen **herhangi bir ağa** PBR doku | Tencent bölge lisansı | Kodla kurduğumuz binaya doku denemesi için güçlü ama lisans riski aynı. |
| **TEXTure** (2023) | Metinle ağ dokulama | **MIT** | Eski; kalite düşük. |
| **Paint3D** (2023–24) | Işıktan arındırılmış (aydınlatmasız) doku haritası | **Apache-2.0** | Gölgesiz doku istediğimiz maket stilinde yararlı olabilir. |
| **MV-Adapter** | Çok görüntülü tutarlı doku/görsel üretimi | **Apache-2.0** | Çok görüntülü kavram resmi üretmek için. |
| **StableProjectorz** | Ücretsiz masaüstü araç: Stable Diffusion görsellerini modele yansıtarak elle doku boyama | Ücretsiz (yükleyici); kaynak kodu GitHub'da; 2026 durumu **doğrulanmadı** | Birkaç kahraman nesnede sanatçı denetimli doku. |

### 5. Mimaride başarı: organik nesneden farkı (kanıt)

| Kaynak | Ne denendi | Bulgu (özetle) |
|---|---|---|
| **Farella, Rigon, Bertolasi, Remondino — ISPRS Archives XLIX-B2-2026, s. 833–840 (FBK)** | SAM3D, Tripo3D, TRELLIS.2; 8 müze nesnesi, fotogrametrik gerçek ölçüye karşı | Tripo3D en iyi medyan (geometri ve doku); TRELLIS.2 karmaşık/saydam nesnede güçlü; SAM3D en zayıf; çok malzemeli testere **hepsinde başarısız**. Sonuç: “mirasın metrik belgeleme standartlarını karşılayacak kadar doğru değil”, ama hızlı, yaklaşık görselleştirme için umut verici. Ölçek tahmin edilmiyor. |
| **Balloni vd. — Eurographics Digital Heritage 2025** | TRELLIS (1,2B); vazo, büst, **Emevî Camii minaresi**, kale, inziva yapısı; tek ve çok görüntü | Tek nesneler (minare dahil) iyi; **kale ve inziva yapısında** ortalama SSIM 0,943'e karşı 0,780, Chamfer hatası 0,0013 m'ye karşı **0,011 m**. Neden: eğitim verisi tek nesne ağırlıklı, büyük ve kapalı yüzeyli yapılar zor. Çok görüntü her durumda daha iyi. Öneri: mimaride **melez** yöntem. |
| **Oitijjo-3D — arXiv 2511.00362 (Kas. 2025)** | Google Street View → Gemini 2.5 Flash Image ile temiz görsel → “Hexagen” ile 3B; Bangladeş camileri ve sarayları | Hat bizim önerdiğimiz hatla aynı (önce temiz görsel, sonra 3B). “Saniyeler içinde” sonuç iddiası; metrik doğruluk iddiası yazarların kendi ölçümü. |
| **Sat2RealCity / BuildVerse3D — arXiv 2511.11470** | Hunyuan3D 2.5 ile metinden-resimden ~11,6 bin **sentetik bina** üretimi | Yapay zekâ binası “veri seti dolgusu” olarak kullanılabiliyor: **arka plan dolgu** rolü. |
| **BuildingBlock — SIGGRAPH 2025, arXiv 2505.04051** | Difüzyon modeliyle kutu yerleşimi + dil modeliyle kurallar + **prosedürel üretim** | Mimari için kazanan desen: yapay zekâ **planı/yerleşimi** önerir, **kural/kod** inşa eder. 07 ile birleşir. |
| **Reflect3D (“Symmetry Strikes Back”) — arXiv 2411.17763** | Tek resimden yansıma simetrisi bulup 3B üretimde kullanmak | Simetri kendiliğinden gelmiyor; ayrı adımla zorlanırsa sonuç iyileşiyor. Pratikte: Blender'da Mirror. |
| **Gate3DGen — arXiv 2610.31649 (Eki. 2026)** | Bozuk/karışık gerçek fotoğrafı 3B üreticiye vermeden önce “arındırma” | Bizim gravür deneyimizle aynı sorun: girdiyi temizlemeden kalite çöküyor. |
| **Bizim deney (aşağıda)** | Lorck 1559 Süleymaniye, Coecke 1553 süvari, TripoSR | İnce öğe (minare) kaybı, uydurulmuş arka cephe, kabartmaya dönüşme, kalabalıkta parçalanma. |

**Mimaride neden zor (özet):**

| Özellik | Organik nesne (heykel, hayvan) | Tarihî yapı | Bugünkü modellerin durumu |
|---|---|---|---|
| Simetri | Yaklaşık yeter | Kesin (eksen, cephe, kubbe merkezi) | Kendiliğinden yok; ayna ile zorlanmalı. |
| Düz yüzey, dik açı | Gerekmez | Duvar, saçak, korniş düz | “Dalgalı” duvar en yaygın kusur (bizim kontrol testinde bile). Dörtgen ağ (Rodin, Tripo P2) azaltıyor. |
| Kubbe, kemer, tonoz | — | Geometrik (yarım küre, sivri kemer) | Kubbe “yumru”, kemer resim gibi boyanmış; pencere **delik değil doku**. |
| İnce dikey öğe (minare, direk, halat) | Az | Minare, sütun, gemi halatı | **Arka plan silme adımında kayboluyor** (bizim deney). |
| Arka/yan cephe | Uydurulabilir | Belgelenmiş bir gerçekliği var | Uyduruluyor → tarihsel dürüstlükle çelişir (bkz. 16). |
| Ölçek ve oran | Önemsiz | Önemli (ör. Süleymaniye kubbesi ~26,5 m çap) | Ölçek tahmin edilmiyor (ISPRS 2026); elle oturtma gerekir. |
| İç–dış ilişki, avlu, revak | — | Avlu, şadırvan, revak açıklıkları | Kapalı tek kütleye dönüşme eğilimi. |

### 6. Stil tutarlılığı nasıl sağlanır

| Yöntem | Nasıl | Artısı | Eksisi |
|---|---|---|---|
| **Yapay zekâ dokusunu at, kendi malzememizi giydir** | Yalnız geometri al; bütün nesnelere aynı paletten, aynı gölgelendiriciden (maket/minyatür/NPR) malzeme | En güçlü birlik; doku belleği küçülür; telif sorusu azalır | Ayrıntı geometride değilse kaybolur |
| Kavram görsellerini tek elden üretmek | Aynı görüntü modeli + aynı stil referansı/LoRA ile, aynı ışık ve açıdan “ürün fotoğrafı” | 3B araçtan bağımsız tutarlılık | Görüntü modelinin lisansı (bkz. 17) |
| Step1X-3D LoRA | Kendi stilimizde küçük bir LoRA eğitmek | Açık (Apache) ve tek bu yol stili “öğretiyor” | GPU ve deneme maliyeti; olgunluk belirsiz |
| Tek araç, tek sürüm, sabit tohum (seed) | Bütün kütüphaneyi aynı model sürümüyle üretmek | Basit | Araç sürüm değiştirince kopukluk |
| Ortak sadeleştirme bütçesi | Her nesne sınıfına sabit üçgen bütçesi (ör. insan 500, araba 1.500, ev 3.000) | Görsel “yoğunluk” eşitlenir | Elle ayar |
| Doku bakımı + atlas | Bütün küçük nesnelerin dokusunu tek atlasa bakmak | Çizim çağrısı azalır (bkz. 14) | Ek iş |

### 7. Maliyet: yerel, bulut GPU, abonelik

| Yol | Ne kadar | Kaynak/not |
|---|---|---|
| Hugging Face ZeroGPU (Space demoları) | Hesapsız: **günde 2 dk** GPU; ücretsiz hesap: 5 dk; PRO: 40 dk (+ 10 dk başına 1 $ ek) | HF belgeleri (2026). Bu gece hesapsız kota, paylaşılan IP yüzünden **dolu** çıktı. Sabah ücretsiz bir HF hesabıyla birkaç deneme yapılabilir (hesap açmak kullanıcının kararı). |
| Kiralık GPU (RunPod) | RTX 4090 (24 GB) ~0,34–0,69 $/sa; L40S (48 GB) ~0,79–1,09 $/sa; A100 80 GB ~1,19–2,19 $/sa; H100 ~1,99–4,39 $/sa; saniye bazında | Resmî sayfanın farklı anlık görüntüleri (özet). 24 GB'lık 4090 TripoSG/Direct3D-S2/Hunyuan şekil için; TRELLIS.2 ve Hunyuan şekil+doku için 48 GB L40S daha rahat. |
| Kaba hesap (tahmin) | TRELLIS.2 1024³ H100'de ~17 sn; L40S'te birkaç kat yavaş varsayılırsa nesne başı ~1 dk → **100 nesne ≈ 2 saat ≈ 2–3 $** + kurulum 1–2 saat | **Tahmin, ölçülmedi.** |
| Ticari abonelik | Tripo Pro ~20 $/ay, Meshy Pro 20 $/ay, Rodin Creator ~30 $/ay | Özet; bir ay yeter. |
| Kendi bilgisayarı | ≥24 GB VRAM'li ekran kartı (RTX 3090/4090/5090) | Kullanıcının donanımı bilinmiyor (soru). |

## Bize uygunluk

**A — Yaşayan maket (kodla, stilize)**
- *Yarar:* Sokak eşyası, kayık/kadırga, araba, hayvan, stilize insan gibi **“çok sayıda, ölçüsüz” nesneler** için
  açık MIT modellerle bir kez üretilip temizlenmiş küçük bir **nesne kütüphanesi** (her biri 300–3.000 üçgen,
  dokusuz, bizim malzemeyle). Prosedürel evlerin “çatı süsü, cumba, çeşme” gibi kahraman parçaları da olabilir.
- *Yaramaz:* Simge yapılar ve mahalle dokusunun kendisi (07'deki kural tabanlı üretim daha ucuz, daha tutarlı,
  daha dürüst). Tarayıcıda canlı üretim (modeller 8–32 GB GPU istiyor) söz konusu değil; **her şey önceden üretilir**.
- *Neden:* Maket estetiğinde düz renk ve sade hacim yeterli; yapay zekânın asıl kusurları (dalgalı duvar, boyalı
  pencere) maket ölçeğinde görünmez, ama simge yapıda hemen göze batar.

**B — Gerçekçi canlandırma**
- *Yarar:* Ön-render videolarda (bkz. 11) yakın plan **kalabalık sahne dolgusu**: limandaki gemiler, tezgâhlar,
  yük hayvanları. Rodin/Tripo'nun PBR dokuları burada işe yarar. Satın alınan simge yapının çevresini doldurur.
- *Yaramaz:* Simge yapının kendisi. Gerçekçi çekimde kubbe yumrusu ve uydurulmuş arka cephe hemen sırıtır; tarihçi
  anlatımıyla (K-39) çelişir.
- *Neden:* Gerçekçilik arttıkça “yaklaşık doğru” kabul edilebilirliği azalır.

**C — Yapay zekâ sokak sahneleri**
- *Yarar:* Bu yolun doğal ortağı **10 numaralı belgedeki** sahne üreten modeller (Gauss splat, dünya modelleri);
  bu belgedeki nesne üreticiler C'de sahneye “yerleştirilecek parçalar”ı sağlar (HoloCode/SAM 3D tarzı:
  sahneyi parçalara ayır, her parçayı üret, kodla yerleştir). “Yorum” etiketiyle zaten uydurma kabul edildiği
  için arka cephe uydurması burada kabul edilebilir.
- *Yaramaz:* Şehir ölçeği. CityDreamer4D vb. **07 §6**'da incelendi; modern şehir verisiyle eğitildikleri için
  tarih uyduruyorlar — burada tekrar edilmedi.

### Nerede işe yarar, nerede yaramaz (net tablo)

| Nesne sınıfı | Yapay zekâ? | Gerekçe | Önerilen yol |
|---|---|---|---|
| Simge yapı (Ayasofya, Süleymaniye, Galata, Kız Kulesi, surlar, Hipodrom) | **Hayır** (yalnız kaba kütle taslağı/ilham) | Doğruluk, simetri, ince öğe, arka cephe uydurma; tarihsel dürüstlük | Parametrik/kod (08), satın alınan/açık lisanslı model |
| Mahalle dokusu (ahşap ev, Bizans çok katlı evi) | **Kısmen** | Düz duvar ve modül tekrarı kural tabanlıda daha iyi; yapay zekâ çeşitleme için | Prosedürel (07); yapay zekâdan 5–15 “tip ev” örneği, sonra kural ile çoğaltma |
| Gemi, kadırga, kayık, mavna | **Evet** (temizlikle) | Gövde simetrik ve kapalı; halat/serenler kaybolur | Kavram görseli → TRELLIS.2/PartCrafter → Mirror + direk/halatı elle çizgi olarak ekle |
| İnsan, kalabalık | **Evet** (stilize) | Uzaktan görünecek; ölçü önemsiz | Az poligon + otomatik iskelet (Tripo/Meshy) ya da 12'deki impostor/VAT yolu |
| At, deve, öküz arabası, martı | **Evet** | Organik; modellerin en iyi olduğu alan | Açık model; hareket için 12 |
| Sokak eşyası (çeşme, sebil, tezgâh, fıçı, sandık, mangal, sütun başlığı) | **Evet** | Küçük, kapalı, doku zengin | Açık model; atlas dokusu |
| Ağaç, servi, bahçe | **Zayıf** | İnce dallar kaybolur | Prosedürel ağaç (07) / impostor |
| Tarihî yapı “süsü” (mukarnas, başlık, kabartma) | **Kısmen** | Yakın planda iyi görünür; ama doğruluk iddiası olamaz | “Temsilî” etiketiyle |
| Yazıt, hat levhası | **Hayır** | Yazı bozulur (Hi3D 3.0 bunu çözmeyi iddia ediyor, doğrulanmadı) | 2B doku olarak elle |
| Şehir/sahne bütünü | **Hayır** (bu belgenin konusu değil) | Modern veriyle eğitilmiş | 07, 10 |

### Önerilen hat (pilot için)

1. **Kaynak ve lisans kaydı:** kamu malı gravür/fotoğraf (Met Open Access, Commons vb.); her nesneye `kaynak`, `tarih`,
   `lisans` alanı.
2. **Kavram görseli:** gravürü temiz, tek nesneli, düz arka planlı, 3/4 açılı bir görsele çevir (elle ya da görüntü
   düzenleme modeliyle; lisansı 17'de). Mümkünse 2–4 açıdan (çok görüntü). **Bu adım bir yorumdur**, etikete yazılır.
3. **3B üretim:** önce açık MIT model (TRELLIS.2; dokusuz için TripoSG/Direct3D-S2; parçalı için PartCrafter) — HF
   hesabıyla ZeroGPU ya da saatlik L40S. Toplu iş gerekirse bir aylık Tripo/Meshy Pro (çıktı özel).
4. **Temizlik (Blender):** yüzer parçaları sil, **Mirror** ile simetri, ölçeği gerçek boyuta oturt, sınıf bütçesine
   sadeleştir, gerekirse Instant Meshes/QuadriFlow, xatlas ile UV.
5. **Malzeme birliği:** yapay zekâ dokusunu at ya da küçük atlasa bak; 13'teki palet/gölgelendirici.
6. **Sıkıştırma:** `gltf-transform` ile `simplify` + `meshopt` (+ dokuluysa KTX2). Deneyde 2,31 MB → **31 KB**.
7. **Dürüstlük etiketi:** glTF `extras` içine `yontem: "yapay-zeka"`, `guven: "temsili"` (16'daki katmanlarla).

## Denemeler

**Amaç:** Herkese açık, hesapsız Hugging Face Space'leriyle kamu malı bir gravürden model üretip ölçmek.

**Girdiler (kamu malı, Met Open Access):**
- Melchior Lorck, *Sultan Süleyman ve Süleymaniye Camii* (1559 çizim; baskı 1574/1688), Met 375773 — caminin olduğu
  kısım kırpıldı (465×880 px).
- Pieter Coecke van Aelst, *Sultan Süleyman'ın At Meydanı'ndan geçişi* (1553 ağaç baskı), Met 375772 — bir süvari
  kırpıldı.
- Kontrol: TripoSR deposundaki örnek `iso_house.png` (MIT).

**Ne oldu:**
- TRELLIS.2 ve Hunyuan3D-2.1 Space'leri çalışıyordu ama **hesapsız ZeroGPU kotası dolmuştu** (“You have exceeded
  your ZeroGPU runs limit”); iki kez denendi, yapılamadı. TRELLIS (v1) Space'i yapılandırma hatasında, SPAR3D
  derleme hatasında, Step1X-3D duraklatılmış. Başka Space'ler üzerinden kotayı dolanmak **yapılmadı**. Yerel
  çalıştırma görev tanımı gereği yapılmadı.
- **CPU'da çalışan** herkese açık `AleenDG/3DGenTripoSR` Space'i (MIT, hesapsız) ile `gradio_client` üzerinden
  dört deneme yapıldı. Ölçümler `trimesh` ile.

| Deneme | Süre | Üçgen | Köşe | Dosya (GLB) | Bağlı parça | Sonuç |
|---|---|---|---|---|---|---|
| 1. Süleymaniye, arka plan silme açık | ~77 sn | 115.204 | 57.817 | 2,31 MB (OBJ 6,27 MB) | 78 | Ana kütle ve kubbe var; **4 minarenin hepsi silindi** (arka plan silme ince öğeleri yok etti); arka cephe öne benzer uydurma; kubbe yumru; köşe rengi, UV dokusu yok; su geçirmez değil. |
| 2. Süleymaniye, arka plan silme kapalı | ~74 sn | 158.876 | 79.671 | 3,18 MB | 102 | Bina değil, **gravür levhasının kabartması** (en 0,98, derinlik 0,33): kâğıdı 3B yaptı. |
| 3. Coecke süvari, silme açık | ~75 sn | 15.216 | 7.661 | 0,31 MB | 31 | Kalabalık ağaç baskıda silme yalnız **at başını** bıraktı; model parçalı ve anlamsız. |
| 4. Kontrol: temiz izometrik ev | ~71 sn | 116.004 | 58.152 | 2,32 MB | 16 | Taban, duvar, çatı bütün bir hacim; duvarlar yine dalgalı. |
| 1'in sadeleştirilmişi (`gltf-transform simplify --ratio 0.05`) | — | 5.758 | 2.943 | 82,6 KB | — | Görünüş korunuyor. |
| + `meshopt` sıkıştırma | — | 5.758 | — | **31,1 KB** | — | Web'e uygun. (Sadeleştirmesiz yalnız meshopt: 486 KB.) |

**Yorum:** TripoSR 2024'ün eski ve en zayıf modeli; TRELLIS.2/Hunyuan/Tripo H3.5 çok daha iyi hacim verir. Ama
deneyin gösterdiği iki şey model değiştirince ortadan kalkmaz: (1) **ham gravürde nesneyi zeminden ayırmak** (ince
minare, kalabalık figür) en büyük engel; (2) arka cephe ve oran **uydurulur**. Bu yüzden hatta “kavram görseli” ve
“temizlik” adımları zorunlu.

**Dosyalar (scratchpad, depoya konmadı):** `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a09/`
(`out_triposr_*.glb`, önizlemeler `prev_triposr.png`, `prev_combo.png`, `prev_control.png`; betikler
`run_triposr_space.py`, `measure.py`, `render.py`; makale metinleri `pdf/`).

## Açık kalanlar / doğrulanamayanlar

- Tripo, Meshy, Rodin **fiyat ve şart sayfaları doğrudan okunamadı** (ağ izni). Rakamlar arama özetinden; özellikle
  Tripo ücretsiz katmanının hakları **çelişkili**. Kullanmadan önce resmî sayfa okunmalı (17'ye taşınacak).
- TRELLIS.2 ve Hunyuan3D-2.1 ile gravür denemesi **yapılamadı** (kota). Sabah ücretsiz HF hesabıyla (günde 5 dk)
  aynı `lorck_mosque_in.png` ile tekrar edilebilir; betik hazır (`run_trellis2.py`, `run_hy.py`).
- Hunyuan lisansındaki “bölge dışında gösterme” maddesinin herkese açık, Türkiye'den yayımlanan ama AB'den de açılan
  bir site için nasıl yorumlanacağı **hukuki soru** (17).
- Hitem3D'nin “tekrar eden yapıları koruma” iddiası, Rodin'in “SIGGRAPH 2025 en iyi makale” dayanağı, Meshy
  7.5'in UV iddiaları: **üretici beyanı**, bağımsız ölçüm yok.
- BLIP-3D ağırlık lisansı, CSM Cube güncel fiyatı, StableProjectorz'un 2026 durumu doğrulanmadı.
- Kiralık GPU'da nesne başı süre **tahmin**; ölçülmedi.
- İstanbul Üniversitesi AVESİS'te “A Photo to Generative AI Workflow for Rapid 3D Heritage Representations” (Hunyuan3D
  2.1 ile mimari miras) adlı bir yayın kaydı arama sonucunda göründü; sayfa açılamadı, künye **doğrulanmadı**.

## Kaynaklar

Erişim tarihi hepsi için **2026-12-20**. “(özet)” = sayfa doğrudan açılamadı, arama motoru özetinden.

**Açık modeller (depo, lisans metni, makale)**
1. microsoft/TRELLIS.2 — https://github.com/microsoft/TRELLIS.2 — MIT, 4B, ≥24 GB, H100 süreleri, PBR öznitelikleri.
2. TRELLIS.2 makalesi, arXiv 2512.14692 (16 Ara. 2025) — https://arxiv.org/abs/2512.14692 — O-Voxel gösterimi.
3. microsoft/TRELLIS — https://github.com/microsoft/TRELLIS — MIT, ≥16 GB, metin/çoklu resim, varyant üretimi.
4. Tencent-Hunyuan/Hunyuan3D-2.1 — https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1 — 10/21/29 GB VRAM, PBR.
5. Tencent Hunyuan 3D 2.1 Community License — https://huggingface.co/tencent/Hunyuan3D-2.1/blob/main/LICENSE — bölge (AB/BK/G.Kore hariç), §5c gösterim yasağı, §6d çıktı.
6. Hunyuan3D-Part lisansı — https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-Part/main/LICENSE — aynı bölge kısıtı.
7. Hunyuan3D-Omni, arXiv 2509.21245 — https://arxiv.org/abs/2509.21245 — nokta bulutu/voksel/sınır kutusu ile denetim.
8. Hugging Face model listesi (tencent) — https://huggingface.co/api/models?author=tencent&search=Hunyuan3D — açık 3B ağırlıklar 2.x'te kalmış.
9. Pandaily, “Tencent Hunyuan Hy3D 3.6” — https://pandaily.com/tencent-hunyuan-hy3d-3-6-professional-3d-assets — yalnız API (özet).
10. VAST-AI-Research/TripoSG — https://github.com/VAST-AI-Research/TripoSG — MIT, 1,5B, ≥8 GB.
11. TripoSR LICENSE — https://github.com/VAST-AI-Research/TripoSR/blob/main/LICENSE — MIT (Tripo AI & Stability AI).
12. TripoSF LICENSE — https://github.com/VAST-AI-Research/TripoSF — MIT.
13. stepfun-ai/Step1X-3D — https://github.com/stepfun-ai/Step1X-3D — Apache-2.0, 27–29 GB, LoRA; makale arXiv 2505.07747.
14. DreamTechAI/Direct3D-S2 — https://github.com/DreamTechAI/Direct3D-S2 — MIT, 1024³, 10/24 GB.
15. Stable-X/Hi3DGen — https://github.com/Stable-X/Hi3DGen — MIT, NVIDIA bağımlılıkları çıkarılmış; makale arXiv 2503.22236.
16. wgsxm/PartCrafter — https://github.com/wgsxm/PartCrafter — MIT, parçalı üretim, NeurIPS 2025.
17. Stability-AI/stable-point-aware-3d + LICENSE.md — https://github.com/Stability-AI/stable-point-aware-3d — Community License (1 milyon $ eşiği), 7–10,5 GB, yeniden ağlama.
18. facebookresearch/sam-3d-objects + SAM License + setup — https://github.com/facebookresearch/sam-3d-objects — ≥32 GB, ticari kısıt yok.
19. SAM 3D makalesi, arXiv 2511.16624 — https://arxiv.org/abs/2511.16624.
20. Sparc3D deposu ve arXiv 2505.14521 — https://github.com/lizhihao6/Sparc3D — kod yok, yalnız makale/demo.
21. HI3D 3.0 (Twinkle3D), arXiv 2610.11685 — https://arxiv.org/abs/2610.11685 — 2048³, tekrar eden yapı/yazı.
22. BLIP-3D, arXiv 2612.04855 — https://arxiv.org/abs/2612.04855 — açık tarif + veri.
23. Roblox/cube LICENSE — https://github.com/Roblox/cube — yalnız araştırma (RAIL-MS).

**Ticari araçlar (çoğu özet)**
24. Tripo Smart Mesh P1.0 duyurusu — https://www.newsfilecorp.com/release/289472/ — 20 Mar. 2026.
25. Tripo P2.0 — https://3dprintingindustry.com/news/native-quad-meshes-arrive-in-ai-3d-generation-with-tripo-p2-0-255368/ — yerli dörtgen, 50k/25k yüz.
26. Tripo H3.1 — https://programminginsider.com/tripo-ai-introduces-h3-1-advancing-high-fidelity-ai-3d-generation-for-production/ (özet).
27. Tripo H3.5 — https://develop3d.com/ai/tripo-h3-5-ai-updates-3d-asset-fidelity-and-printability/ (özet).
28. Tripo fiyat/kredi belgesi — https://www.tripo3d.ai/product-doc/getting-started/pricing-credits ve https://www.tripo3d.ai/help/privacy-policy/how-to-use-tripo-models-commercially (özet; çelişkili).
29. Meshy fiyat — https://www.meshy.ai/pricing ; https://docs.meshy.ai/en/webapp/pricing (özet; CC BY 4.0).
30. Meshy ücretsiz plan — https://intercom.help/meshy/en/articles/15696428-what-is-included-on-the-free-plan (özet; 6/7 indirme yok).
31. Meshy 7 duyurusu — https://www.aap.com.au/aapreleases/cision20260812ae24698/ (özet).
32. Meshy API değişiklik günlüğü (7.5) — https://docs.meshy.ai/api/changelog (özet).
33. Meshy Remesh belgesi — https://docs.meshy.ai/en/api/remesh (özet; 100–300.000 yüz).
34. Hyper3D Rodin Gen-2.5 duyurusu — https://www.barchart.com/story/news/2134263/hyper3d-launches-rodin-gen-2-5-bringing-sculpt-level-detail-and-production-control-to-ai-3d-generation (özet).
35. Scenario, “Rodin Gen-2.5: The Essentials” — https://help.scenario.com/articles/3791851266-rodin-hyper3d-gen-2-5-models-the-essentials (özet; poligon kademeleri).
36. Hyper3D fiyat/şartlar — https://hyper3d.ai/pricing ; https://hyper3d.ai/legal/terms (özet).
37. Hitem3D/Hi3D fal fiyatı — https://fal.ai/models/hitem3d/hi3d/multi-view-to-3d (özet).
38. Luma Genie kapanışı (App Store kaydı) — https://apps.apple.com/DE/app/id1615849914 (özet; 1 Oca. 2026).
39. CSM blog — https://www.csm.ai/blog/controllable-3d-world-generation-from-any-input (özet).

**Değerlendirme ve mimari odaklı çalışmalar**
40. Farella vd., “Evaluating Generative AI for Museum Artifacts Documentation”, ISPRS Archives XLIX-B2-2026, 833–840, CC BY 4.0 — https://isprs-archives.copernicus.org/articles/XLIX-B2-2026/833/2026/ — tam metin okundu.
41. Balloni vd., “Enhancing Cultural Heritage with Generative AI…”, Eurographics Digital Heritage 2025 — https://diglib.eg.org/items/5177e1be-5778-42e0-83c4-6e769e75e028 — tam metin okundu.
42. Oitijjo-3D, arXiv 2511.00362 — https://arxiv.org/abs/2511.00362 — görsel arındırma + 3B hattı.
43. BuildingBlock, arXiv 2505.04051 (SIGGRAPH 2025) — https://arxiv.org/abs/2505.04051 — difüzyon + LLM + prosedürel.
44. Sat2RealCity / BuildVerse3D, arXiv 2511.11470 — https://arxiv.org/abs/2511.11470 — Hunyuan3D 2.5 ile sentetik binalar (özet).
45. ArchiSet (ICCV 2025) — https://openaccess.thecvf.com/content/ICCV2025/papers/Yin_ArchiSet_Benchmarking_Editable_and_Consistent_Single-View_3D_Reconstruction_of_Buildings_ICCV_2025_paper.pdf — 13.728 bina, tek görüntüden bina (özet).
46. Kodla üretim: LL3M arXiv 2508.08228; Nova3D arXiv 2607.22738; HoloCode arXiv 2612.11499; Scribe3D arXiv 2611.39576 — https://arxiv.org/abs/2607.22738 vb. — LLM Blender kodu yazıyor.
47. Girdi ve kontrol: Reflect3D arXiv 2411.17763; Gate3DGen arXiv 2610.31649; Coarse3D arXiv 2610.41231 — https://arxiv.org/abs/2610.31649 vb.

**Araçlar, altyapı, deney girdileri**
48. Instant Meshes lisansı — https://github.com/wjakob/instant-meshes ; Quad Remesher fiyat — https://exoside.com/quadremesher/quadremesher-buy/ (özet); MeshAnythingV2 S-Lab lisansı — https://github.com/buaacyw/MeshAnythingV2 ; DeepMesh (Apache) — https://github.com/zhaorw02/DeepMesh ; TEXTure (MIT) — https://github.com/TEXTurePaper/TEXTurePaper ; Paint3D (Apache) — https://github.com/OpenTexture/Paint3D ; MV-Adapter (Apache) — https://github.com/huanngzh/MV-Adapter ; StableProjectorz — https://cgpress.org/archives/stable-projectorz-an-ai-tool-for-3d-texture-generation.html (özet).
49. Hugging Face ZeroGPU kotaları — https://github.com/huggingface/hub-docs/blob/main/docs/hub/spaces-zerogpu.md — hesapsız 2 dk/gün, ücretsiz 5, PRO 40.
50. RunPod fiyat — https://www.runpod.io/pricing (özet; anlık görüntüler çelişkili).
51. Deney girdileri: Met 375773 (Lorck) — https://www.metmuseum.org/art/collection/search/375773 ; Met 375772 (Coecke) — https://www.metmuseum.org/art/collection/search/375772 ; Met Open Access API — https://metmuseum.github.io/ ; CPU Space — https://huggingface.co/spaces/AleenDG/3DGenTripoSR ; gltf-transform — https://gltf-transform.dev/
52. İlgili iç belge: şehir ölçeğinde yapay zekâ üretimi → `docs/tarih-3b/arastirma/07-prosedurel-sehir.md` §6 (CityDreamer4D, CityX, CityGenAgent…).
