# 11 — Video üretimi: sinematik uçuşlar, geçişler, yapay zekâ videosu ve teslim

2026-12-20 · araştırma ~2,5 saat (tarama + 5 küçük deney) · 48 kaynak

> Terimler: **Ön-render** = görüntünün önceden, sunucuda/bilgisayarda kare kare çizilip video olarak sunulması (telefon
> yalnız oynatır). **Gerçek zamanlı** = sahnenin ziyaretçinin cihazında saniyede 30–60 kez çizilmesi. **Cycles** =
> Blender'ın ışık izleyen (fiziksel, yavaş) çizicisi; **EEVEE** = Blender'ın oyun motoru gibi hızlı çizicisi.
> **spp** = piksel başına örnek (Cycles'ta kalite/süre ayarı). **GOP / anahtar kare aralığı** = videoda tam resim olarak
> saklanan kareler arasındaki mesafe; aradakiler yalnız farkı tutar. **v2v (video-to-video)** = var olan bir videoyu
> yapay zekâyla yeniden boyamak. **Denetim pası (control pass)** = derinlik, kenar, bölge maskesi gibi yapay zekâya
> “şekli buradan al” diyen yardımcı video. **WebCodecs** = tarayıcının video çözücüsüne doğrudan, kare kare erişim.

## Kısaca

1. **Motoru değiştirmeye gerek yok; hatta katman eklenir.** Bugünkü hat (three.js'i başsız Chromium'da kare kare
   çizip ffmpeg ile kodlamak, K-40) A yolu için zaten doğru araç: aynı sahne hem canlı hem videoda kullanılabilir, son
   kare canlı haritaya dikişsiz bağlanır. Bir üst seviye üç ek katmandan gelir: **(1) Blender** ile ışık/gölge/atmosfer
   (B), **(2) denetim pasları + yapay zekâ v2v** ile doku ve canlılık (C), **(3) daha iyi kodlama ve kaydırmaya bağlı
   oynatma** (hepsi).
2. **Blender bu konteynerde çalışıyor (yeni bilgi):** `pip install bpy` → Blender 5.3.1 (Kasım 2026) Python modülü.
   3.000 evlik deneme sahnesinde **Cycles 1080p 64 spp: 123 sn/kare**, **EEVEE (yazılım OpenGL): ~16,5 sn/kare**.
   Taslak ve betik geliştirme burada; son çizim kiralık GPU'da (RTX 4090 Vast.ai'de medyan **0,46 $/sa**, RunPod
   **0,89 $/sa**). Benchmark oranına göre 4090 bu konteynerden kabaca **~150–175 kat** hızlı (tahmin).
3. **Yapay zekâ video pazarı 2026'da altüst oldu.** OpenAI **Sora 2 API'si 24 Eylül 2026'da kapandı**; Gemini API'deki
   **Veo 3.1 Preview 22 Ekim 2026'da kapandı**, yerine **Gemini Omni Flash 1.2** geldi (kendi videonu düzenleme, ilk/son
   kare arası geçiş, 4K'ya kadar; 720p ≈ **0,07 $/sn**). Runway **Aleph 2.0** (v2v, 0,28 $/sn), Luma **Ray3.2** v2v,
   Kling 3–4.5, Seedance 2.x var. Açık modellerde **Wan 2.1 VACE / Wan 2.2 (Apache 2.0)** ve **LTX-2.5**'in
   **“Layout-to-Render” eklentisi** (kaba sahne videosunu kamera ve geometriyi koruyarak gerçekçiye çevirir) öne çıkıyor.
4. **Tarihî doğrulukla uyumlu tek yapay zekâ kullanımı: “geometri bizden, boya modelden”.** Kendi 3B sahnemizden
   derinlik/kenar pası çıkarıp modeli ona bağlamak. Denedim: bugünkü uçuş sahnesinden 5 sn'lik (81 kare) derinlik
   videosu **20 saniyede** çıkıyor. Serbest metinden üretim (text-to-video) Ayasofya'ya minare, 1453'e top arabası
   uydurur; yalnız “yorum” etiketli atmosfer anlarında kullanılmalı.
5. **AV1 artık ana biçim olabilir.** Aynı uçuş klibinde AV1, H.264 (bugünkü MP4) kalitesine **%40 daha küçük** dosyayla
   ulaştı (1,64 MB'a karşı 2,76 MB, ölçüldü). AV1 küresel tam destek ~%81; iPhone'da yalnız donanım çözücülü
   cihazlarda (15 Pro ve sonrası). Önerilen ikili: **AV1 + H.264**; VP9 gereksizleşiyor.
6. **Kaydırmaya bağlı video (scroll-scrub) ölçüldü — en önemli teknik bulgu.** `<video>.currentTime` ile 4 saniyelik
   bir kaydırmada normal kodlanmış dosya **240 adımın yalnız ~50'sinde** yeni kare gösterdi (takılma). Her 10 karede
   anahtar kare ~150; her kare anahtar ~238 ama dosya 4–6 kat büyük. **WebCodecs (Mediabunny kütüphanesi) ile aynı
   normal, küçük dosyada ileri kaydırma 240/240 kare, ~5 ms.** Yani akıcı kaydırma ve küçük dosya birlikte mümkün.
7. **Telefonda kendiliğinden oynatma kırılgan:** iOS **Düşük Güç Modu**'nda sessiz video bile kendiliğinden oynamıyor;
   bizim `FilmVideo` bileşeni `play()` hatasını sessizce yutuyor, ziyaretçi ilk kare afişinde kalıyor. WebCodecs ile
   tuvale çizmek bu kurala tabi olmayabilir (gerçek iPhone'da doğrulanmadı).
8. **Unreal 5.8** (Movie Render Graph üretime hazır, video/görüntü üretimi ücretsiz lisans) en yüksek kaliteyi verir ama
   GPU'lu masaüstü, onlarca GB kurulum ve uzun öğrenme ister; bizim için **yalnız hazır Unreal varlığı satın alınırsa**
   anlamlı. **SheepIt** ücretsiz Blender çiftliği ama dosyalarımız gönüllülerin makinesine gider (satın alınmış modelde
   lisans riski).

## Bulgular

### 1. Bugünkü hat ve sınırları (K-40)

| Öğe | Bugün | Not |
|---|---|---|
| Motor | three.js r187, başsız Chromium, yazılım WebGL (SwiftShader) | `scripts/tarih/video/render.cjs` + `scene.html` |
| Kalite | 3840×2160 çizip 1920×1080'e küçültme, 4× MSAA, vektör kıyı çizgisi | Gölge, ışık, atmosfer yok: harita dokusu + yükselti |
| Süre | ~5 sn/kare (4 çekirdek); üç video paralel ~20 dk | K-40 raporu |
| Kodlama | VP9 WebM (CRF 31, 2 geçiş) + H.264 MP4 (CRF 23) | Belge 06'da “AV1/HEVC” yazıyor; doğrusu VP9 + H.264 |
| Boyut | 3 arazi videosu toplam ~5,9 MB (iki biçim), sayfada biri iner | `public/tarih/video` |
| Oynatma | Zamanla oynar (kaydırmaya bağlı değil), `preload` yakınlaşınca, `play().catch(() => {})` | Düşük Güç Modu'nda sessizce durur |

**Bize ne söylüyor:** Hattın en değerli yanı **sahnenin kodla tanımlı olması** (kamera yolları, veriler, son kare =
harita). Yeni motorlar bunu bozmadan eklenmeli: aynı kamera JSON'u, aynı şehir verisi (glTF) Blender'a da, yapay zekâya
denetim pası olarak da gider.

### 2. Ön-render motorları

| Motor | Sürüm (Ara 2026) | Kalite | Bu konteynerde (GPU'suz) | GPU'da | Lisans / maliyet | Öğrenme | Bizim için |
|---|---|---|---|---|---|---|---|
| **three.js (bugünkü hat)** | r187 | Stilize, ışıksız; WebGPU ile SSGI/VXGI eklenebilir (belge 06) | ✅ ~5 sn/kare 1080p (4K'dan küçültme) | Yerel GPU'lu tarayıcıda çok hızlı | MIT, ücretsiz | Zaten biliyoruz | **A'nın videoları için en iyi**: canlı sahneyle birebir aynı görünüm |
| **three-gpu-pathtracer** | 0.0.31 (9 Ara 2026) | Fiziksel ışık izleme, three sahnesiyle | Yazılım WebGL'de çok yavaş (denenmedi) | Kiralık GPU'lu başsız Chrome'da makul | MIT | Düşük (three bilen için) | Ara yol: Blender'a geçmeden yumuşak gölge/GI; olgunluğu 0.0.x |
| **Blender EEVEE** | 5.3.1 (10 Kas 2026) | Oyun motoru kalitesi + iyi gölge, hacimsel sis, yeni “Material Lighting” düğümleri (stilize/minyatür gölgelendirme için) | ✅ Mesa llvmpipe ile **~16,5 sn/kare** 1080p, 8 örnek (ölçüldü) | ~1–3 sn/kare (tahmin, doğrulanmadı) | GPL (çıktı serbest), ücretsiz | Orta; Python ile tam sürülebilir | **B için birinci aday**: hızlı, stilize ve gerçekçi arası her şey |
| **Blender Cycles** | 5.3.1 | Fiziksel ışık; en “sinematik” | ✅ **123 sn/kare** 1080p 64 spp + OIDN gürültü giderme (ölçüldü) | 4090'da kabaca <1–30 sn/kare (sahneye göre, tahmin) | GPL, ücretsiz | Orta | B'nin 2–3 “vitrin” anı için (gün batımında Ayasofya vb.) |
| **Unreal 5.8 MRG** | 5.8 (Haz 2026); Movie Render Graph “üretime hazır” | Lumen/Nanite ile en yüksek gerçek zamanlı kalite; hazır şehir/doğa varlıkları | ❌ GPU şart | Kiralık Windows/Linux GPU masaüstü | Video/görüntü (lineer) üretimi ücretsiz; 10 M$ üstü ciroda koltuk 1.850 $/yıl | **Yüksek** (editör, Sequencer, MRG) | Yalnız Unreal varlığı (Fab) alınırsa veya Bilgi Ü. gibi bir ekiple çalışılırsa |
| **Unity HDRP + Recorder** | Unity 6 | Unreal'a yakın | ❌ GPU şart | — | Personal ücretsiz (200 bin $ altı) | Yüksek | Gerekçe yok |
| **Godot Movie Maker** | 4.x (`--write-movie`, `--fixed-fps`) | Orta (Forward+), kare atlamasız çevrimdışı kayıt | Vulkan/OpenGL yazılım sürücüsüyle olası (denenmedi) | Hızlı | MIT | Orta | Blender'dan üstün yanı yok; Godot belgesi de “Cycles/EEVEE daha iyi görüntü” diyor |

**Blender'ı komut satırından sürmek:** PyPI'deki `bpy` paketi (5.3.1, yalnız Python 3.13, 427 MB) Blender'ı
arayüzsüz bir Python kütüphanesi olarak kurar. Sahne kurma, glTF içe alma, kamera yolunu JSON'dan okuma, çizme —
hepsi tek betik. Bizim yığına en uygun hâli: `scripts/tarih/video/` altında bir `blender/` betiği, aynı kamera anahtar
karelerini (`SC` tablosu) okur. EEVEE başsız çalışmak için EGL ister (bu konteynerde `libegl1`, Mesa kurulunca çalıştı;
Vulkan yok uyarısı zararsız).

**Blender'ın tarihî şehir örneği:** Thomas Kole'nin *A Portrait of Tenochtitlan*'ı (belge 02, #38) tamamen Blender
(EEVEE/Cycles) ile, küçük ekip ~1,5 yıl; `.blend` dosyası CC BY 4.0. Bizim B yolumuzun kalite ve yöntem çıtası.

### 3. Bulut GPU ve çizim çiftlikleri (resmî sayfalar, 2026-12-20)

| Hizmet | Ne | Fiyat (saatlik, tek GPU) | Faturalama | Hesap/ödeme | Bizim için |
|---|---|---|---|---|---|
| **Vast.ai** | Pazar yeri (bireysel/veri merkezi sağlayıcılar) | Doğrulanmış, isteğe bağlı teklifler (API sorgusu, 64'er teklif): **RTX 4090 medyan 0,46 $** (en düşük 0,36), RTX 5090 0,74 (0,41), RTX 3090 0,24 (0,17), A6000 0,49, L40S 0,67, H100 SXM 2,87 | Saniye/dakika (pazar) | Hesap + ön ödemeli kredi | **En ucuz**; güvenilirlik sağlayıcıya göre değişir |
| **RunPod** | Pod (adanmış GPU) | RTX 4090 **0,89 $**, RTX 5090 1,39, L4 0,69, A40 0,59, RTX A6000 0,69, L40S 1,09, A100 PCIe 2,09, H100 PCIe 2,89 (“15 Ara 2026 güncel”) | **Saniye başı** | Hesap + kredi | Kolay, hazır şablonlar (ComfyUI, Blender) |
| **Lambda** | Veri merkezi GPU | A6000 1,09 $, A100 40 GB 1,99, GH200 2,59, H100 SXM 4,69–4,89, B200 7,79–7,99 (GPU başına, sayfa düzeninden çıkarım) | Saat | Hesap | Pahalı; tüketici RTX kartı yok |
| **Paperspace** (DigitalOcean) | Not defteri/makine | A4000 **0,76 $**, A6000 1,89; ücretsiz katman “herkese açık projeler” | Saat | Hesap | Ücretsiz katman denenebilir (GPU garantisi yok) |
| **Google Colab** | Not defteri | — | Hesaplama birimi | Google hesabı | Fiyat sayfası oturum açmadan okunamadı (**doğrulanmadı**) |
| **SheepIt** | **Ücretsiz** topluluk Blender çiftliği | 0 $ | Puan: başkalarının işini çizerek kazanılır; bakiye çok eksiye düşerse proje duraklar | Hesap | Bu konteynerin 4 çekirdeği bile puan kazanabilir. **Ama .blend dosyası gönüllülere gider**: CC0/kendi modellerimizde sorun yok, satın alınmış modelde lisans ihlali riski. Aynı anda 3 proje; yalnız NVIDIA GPU |
| **GarageFarm** | Yönetilen Blender çiftliği | CPU 0,024–0,072 $/GHz·sa; GPU 0,004–0,012 $/OB·sa; RTX 6000 Pro düğümü 3,22–25,76 $/sa | İş başına | Hesap | Teslim tarihi sıkışırsa; bizim ölçeğe pahalı |
| **RebusFarm** | Yönetilen çiftlik | CPU 1,41 sent/GHz·sa, GPU 0,53 sent/OB·sa; **29,38 $ deneme kredisi**, kart bilgisi gerekmez | İş başına | Hesap | Deneme kredisiyle bir B klibi bedavaya çizilebilir (tahmin) |

Not: A100/H100 gibi yapay zekâ kartları ışık izleme çekirdeği (RT) taşımaz; Cycles/EEVEE için RTX 4090/5090, L40S,
A6000 gibi kartlar daha verimli (genel bilgi; bu turda ayrı kaynakla doğrulanmadı). Yapay zekâ video modelleri için ise
VRAM belirleyici (aşağıda).

**Hız tahmini (Blender Open Data, Blender 5.0, OptiX/CPU medyan puanları):** RTX 5090 14.388, RTX 4090 10.592,
RTX 3090 4.869; en iyi masaüstü CPU'lar ~600 (Ryzen 9 9950X 597), çift Xeon E5-2697 v4 567. Bu konteyner (4 sanal
çekirdek Xeon 2,3 GHz) çekirdek oranıyla ~60–70 puan eder (**tahmin**) → RTX 4090 ≈ 150–175 kat. Bizim 123 sn'lik
Cycles karesi 4090'da kabaca ~1 sn (sahne yükleme hariç).

### 4. Yapay zekâ videosu (2026 sonu durumu)

#### 4.1 Kapalı (API/abonelik) modeller

Fiyatlar: Runway geliştirici API'si birçok modeli tek sayfada listeliyor (1 kredi = 0,01 $); Google ve Luma kendi
sayfalarından. Erişim 2026-12-20.

| Model | v2v (kendi videomuzu düzenleme) | İlk/son kare | Fiyat | Not |
|---|---|---|---|---|
| **Google Veo 3.1** | — | ✓ | Runway üzerinden 0,10–0,40 $/sn; Luma'da 140 kredi/sn | **Gemini API'de Preview 22 Eki 2026'da kapandı**; Google'ın kurumsal platformunda GA sürüm sürüyor |
| **Gemini Omni Flash 1.2** (Google) | ✓ yükleyerek, ≤15 sn; **AB/AEA, İsviçre, BK'da kapalı** (Türkiye'de açık görünüyor) | ✓ 3–10 sn | 360p 0,023 $/sn · 720p ~0,07 · 1080p ~0,104 · 4K ~0,209 (Gemini API) | Ses dahil, 6 referans görsel, uzatma 30 sn'ye kadar, **SynthID filigranı** (görünmez) |
| **OpenAI Sora 2 / 2 Pro** | — | — | — | **API 24 Eyl 2026'da kapandı**, yerine bir şey yok |
| **Runway Aleph 2.0** | ✓ (ana işi bu) | — | 0,28 $/sn (en az 0,56 $) | “Bir çekimi tarif ederek değiştir” |
| **Runway Gen-4.5 / Gen-4 Turbo** | — | ✓ | 0,12 / 0,05 $/sn | Abonelik: 15 $/ay = 625 kredi ≈ Gen-4.5'te 52 sn |
| **Kling 3.0 / 4 / 4.5** | Kling 4: ✓ girdi videosuyla | ✓ | 3.0 Pro 0,12 $/sn; Kling 4 1080p girdi videolu ~0,28 $/sn (liste 14,1+14,1 kredi/sn) | Runway üzerinden fiyat; Kling'in kendi sayfası bu turda okunmadı |
| **Luma Ray3.2** | ✓ v2v: 1080p 144 kredi/sn | ✓ | Plus 30 $/ay = 10.000 kredi (ticari kullanım) ≈ ayda 69 sn 1080p v2v | HDR/EXR çıktı seçeneği; “Reframe” |
| **Seedance 2.x** (ByteDance) | ✓ girdi/referans videosu | ✓ | 2.6 1080p 0,72 $/sn + girdi 0,36 $/sn | Pahalı uç |
| **Genie 4** (Google) | — (etkileşimli dünya akışı) | görselden tohum | ~0,10 $/sn **oturum başına** | WebRTC ile canlı yürünebilir dünya; herkese açık sayfada **ziyaretçi başı maliyet** → yaramaz (belge 10) |

#### 4.2 Açık ağırlıklı modeller (kiralık GPU'da çalıştırılır)

| Model | Lisans | v2v / denetim | Donanım | Bizim için |
|---|---|---|---|---|
| **Wan 2.1 VACE** (1.3B, 14B) | **Apache 2.0** | ✓ derinlik/poz/maske ile video, referans görsel, düzenleme | 1.3B: ~8 GB VRAM, 480p; 14B: 480p/720p | **En temiz lisans**; Blender/three derinlik pasıyla kamera kontrolü yaygın iş akışı (blender-wan-6gb) |
| **Wan 2.2** (TI2V-5B, A14B) | Apache 2.0 | metin/görselden video; Animate-2 (Ağu 2026) | 5B: 24 GB (RTX 4090), **720p 5 sn < 9 dk** | Görselden (gravürden) kısa canlanma |
| **LTX-2.3 / LTX-2.5** (Lightricks, 22B) | LTX-2.x Topluluk Lisansı: yıllık cirosu 10 M$ altına **ücretsiz**; çıktıda hak iddiası yok | ✓ IC-LoRA'lar: **Layout-to-Render**, Refine-Details, Restore, Day-to-Night, Relight, Motion-Track/Union-Control | Büyük; fp8/int8/nvfp4 sürümleri var (VRAM bu turda doğrulanmadı) | **Kaba render → gerçekçi** için en doğrudan araç (Kas 2026). Erişim Hugging Face'te onaylı (iletişim bilgisi paylaşılır) |
| **HunyuanVideo 1.5** (Tencent) | Tencent Hunyuan Topluluk Lisansı: **AB, BK, Güney Kore hariç**; çıktının bölge dışında “gösterilmesi” de lisans dışı | t2v, i2v | — | **Herkese açık sitede risk** (AB'den ziyaretçi = bölge dışında gösterim?). Kullanmayalım |
| **NVIDIA Cosmos-Transfer 2.5 / Cosmos 3** | NVIDIA Open Model License / OpenMDW-1.1 (ticari serbest) | Transfer: derinlik/bölütleme/kenardan video | Cosmos3-Super 64B (çok büyük) | Robotik odaklı; Transfer 2.5 “simülasyondan gerçekçiye” fikrinin tam karşılığı ama tarihî estetikte denenmemiş |
| **SeedVR2, FlashVSR** (video büyütme) | Apache 2.0 | çözünürlük artırma | 3B/7B | 720p yapay zekâ çıktısını 1080p'ye çıkarmak için |

#### 4.3 “Kaba 3B uçuş → yapay zekâ ile ayrıntılandırma” yöntemi

2026'da film yapımcılarının yerleşik kalıbı: sahneyi Blender'da gri kutularla kur, gerçek kamerayı canlandır,
**derinlik (ve gerekirse bölge/kenar) videosunu** çıkar, video modeli yalnız “nasıl göründüğünü” boyasın. Kaynaklar aynı
gerekçeyi söylüyor: modeller “iyi çizer, kötü yönetmendir”; denetim pası kamerayı ve yerleşimi sabitler, kestirilmiş
derinlikten farklı olarak **titremez** (dev.to yazısı; Wan 2.1 VACE için 832×480, 16 fps, 81 kare önerisi).

Bizim için uyarlaması:

1. **Denetim pasları three.js'ten zaten çıkar.** Deney (§Denemeler): bugünkü `ucus` sahnesine 10 satırlık bir
   “derinlik kipi” ekleyince 81 karelik 832×480 derinlik videosu 20 saniyede, aynı karelerin renkli hâli 53 saniyede
   çıktı. Kıyı maskesi (deniz/kara) ve bina kimliği pası da aynı yolla üretilebilir.
2. **Referans görsel = dönem kaynağı.** Omni Flash 6, Wan VACE ve LTX referans görsel alır: Lorichs panoraması,
   Matrakçı minyatürü, Melling gravürü (kamu malı, belge 04). Model doku ve renk dilini oradan alır.
3. **İlk/son kare kilidi.** Omni Flash ve Wan FLF2V “şu kareden başla, şu karede bit” der: yapay zekâ klibi canlı
   haritanın son karesine dikişsiz bağlanır (bugünkü `VIDEO_END` mantığı korunur).
4. **Süre sınırları:** Omni düzenlemede ≤15 sn, VACE 81 kare (5 sn) parçalar + “context window”; 12 sn'lik uçuş 2–3
   parçada işlenir, parça sınırlarında tutarlılık sorunu çıkabilir (bağımsız kıyas bulunamadı, **doğrulanmadı**).

**Tarihî doğruluk ve dürüstlük:**

- Yapay zekâ ayrıntı **uydurur**: pencere sayısı, kubbe biçimi, gemi tipi. Geometri bizim doğrulanmış modelimizden
  gelirse uydurma “doku” düzeyinde kalır; metinden üretim ise yapı düzeyinde uydurur. Simge yapılarda serbest üretim
  yapılmamalı.
- Belgesel dünyasının ölçütü: Archival Producers Alliance (APA, 2024) ilkeleri — birincil kaynak öncelikli, yapay zekâ
  kullanımı izleyiciye açıkça bildirilmeli (filigran/etiket), kullanılan araçlar künyede anılmalı, her kullanım kayıt
  altında tutulmalı. PBS bu ilkeleri yayın standartlarına aldı.
- Google çıktıları **SynthID** görünmez filigranı taşır; LTX lisansı çıktıda işaretleme yükümlülüklerine (AB Yapay Zekâ
  Yasası) uymayı şart koşar. Bizim etiket: künyede “Yapay zekâ yorumu: [araç], [referans gravür]; mimari ayrıntılar
  temsilîdir” (K-39 anlatımıyla çelişmemeli; belge 16).
- Lisans: Wan (Apache) en temiz; LTX 10 M$ altı serbest; Hunyuan bölge kısıtı yüzünden uzak durulmalı; kapalı
  hizmetlerde çıktı hakları ve kullanım şartları belge 17'de ayrıca okunmalı (bu turda yalnız fiyat/özellik okundu).

### 5. Kodlama (ölçüldü)

**Deney:** Bugünkü `ucus.mp4` (1920×1080, 12 sn, 360 kare) kayıpsız açıldı, aynı kaynaktan yeniden kodlandı; kalite,
kareler sırayla eşlenerek PSNR/SSIM ile ölçüldü. Kaynak zaten H.264 olduğu için H.264 biraz kayırılmış olabilir; MP4 ve
WebM kapları arasında aynı bit akışı bile ~1–2 dB farklı ölçüldü (ölçüm yöntemi), bu yüzden **yalnız aynı kap içinde**
karşılaştırın.

| Kodlama (MP4) | Boyut | PSNR (dB) | SSIM | Kodlama süresi (4 çekirdek) |
|---|---|---|---|---|
| H.264 CRF 23 (bugünkü ayar) | **2.756 KB** | 46,3 | 0,9926 | 14 sn |
| H.264 CRF 26 | 2.095 KB | 44,9 | 0,9899 | 17 sn |
| HEVC CRF 26 (`hvc1`) | 1.689 KB | 45,0 | 0,9898 | 24 sn |
| **AV1 (SVT-AV1 1.7, ön ayar 5) CRF 35** | **1.644 KB** | 46,0 | 0,9920 | 43 sn |
| AV1 CRF 40 | 1.221 KB | 45,4 | 0,9908 | 40 sn |
| *(WebM)* VP9 CRF 31, tek geçiş | 2.272 KB | 47,1 | 0,9902 | 46 sn |
| *(WebM)* AV1 CRF 40 | 1.221 KB | 47,1 | 0,9915 | 40 sn |
| 1280×720 H.264 CRF 23 | 1.543 KB | 42,5* | 0,9855* | 11 sn |

\* 1080p kaynağa göre (büyütülerek ölçüldü): küçük ekranda fark görünmez, büyük ekranda yumuşar.

**Tarayıcı desteği (caniuse verisi, 2026-12-20):**

| Biçim | Tam destek | Not |
|---|---|---|
| H.264 (MP4) | %97,5 | Her yerde; yedek olarak şart |
| VP9 (WebM) | %96,7 | iOS Safari artık destekliyor; ama AV1 varken anlamı azaldı |
| **AV1** | **%81 tam + %15 kısmi** | Safari/iOS 17+: **yalnız donanım çözücülü cihazlar** (iPhone 15 Pro, M3 Mac ve sonrası); Chrome 70+, Firefox, Samsung tam |
| HEVC | %18 tam + %77 kısmi | Safari/iOS tam; Chrome donanım varsa; Firefox kısmi |
| WebCodecs | %92 | iOS/Safari 16.4+ (yalnız video), Firefox 130+ |

**Öneri:** `<source>` sırası **AV1 MP4 → H.264 MP4**. Tarayıcı `type="video/mp4; codecs=av01…"` ile AV1'i
çözemiyorsa H.264'e geçer. VP9 WebM üçüncü dosya olarak gereksiz (depoda ve CDN'de yer kaplar). HEVC'yi yalnız
Safari'de H.264'ten küçük dosya için eklemeye değer mi: eşit kalitede ölçülmedi, şimdilik hayır.

**Telefona dikey video:** HTML standardı `<source media="…">`'yı 2023'te geri aldı; Firefox ve Chrome yeniden
uyguladı, Safari hiç bırakmamıştı. Yani `media="(orientation: portrait)"` ile 9:16 sürüm sunulabilir (K-40'ın
“kalanlar”ındaki dikey video isteği). Döndürmede kaynak değişimi davranışı denenmedi.

**HLS/DASH (akış) gerekli mi?** 8–15 saniyelik klipler için **hayır**: `-movflags +faststart`'lı tek MP4 yeterli,
tarayıcı aralık istekleriyle (range) akıtır. HLS (Safari yerli, diğerleri `hls.js` 1.7.5, Apache-2.0) ancak klipler
30 sn'yi geçer ve telefona/masaüstüne farklı bit hızı gerekirse anlamlı; `shaka-player`/`dash.js` gereksiz.

**Uzunluk–boyut dengesi:** AV1 CRF 35–38'de 1080p uçuş ~1,1–1,4 Mbit/sn → 10 sn ≈ 1,4–1,7 MB. Sayfa başına 4–6 klip
(yalnız yaklaşınca iner) ≈ 6–10 MB toplam: bugünkü 3,6 MB'ın 2–3 katı. Telefonda 720p sürüm (yarı boyut) önerilir.

### 6. Kendiliğinden oynatma kuralları (telefon)

| Kural | Kaynak | Bize etkisi |
|---|---|---|
| Sessiz (`muted`) veya ses izi olmayan video kullanıcı dokunmadan oynar; `playsinline` yoksa iPhone tam ekrana geçer | WebKit iOS politikası, Chrome autoplay, MDN | Bugünkü bileşen doğru (`muted playsInline`) |
| iOS'ta `autoplay`lı video yalnız ekranda görünürken oynar, görünmezse durur; `play()` ekran dışında da çağrılabilir | WebKit | Sorun yok |
| **iOS Düşük Güç Modu'nda kendiliğinden oynatma kapalı** (sessiz videoda da `NotAllowedError`); Safari kendi oynat düğmesini gösterir | WebKit hata kayıtları 216887, 219889; geliştirici forumları | **Bizde sessiz hata**: `play().catch(() => {})` → ziyaretçi ilk kare afişinde kalır. Çözüm: reddedilince son kare (`-1.avif`) + kendi oynat düğmemiz |
| `navigator.getAutoplayPolicy()` ile önceden sorulabilir (Firefox; diğerlerinde destek sınırlı) | MDN | İsteğe bağlı |
| Veri tasarrufu / `prefers-reduced-motion` | (bileşende zaten var) | Son kare gösteriliyor ✓ |

### 7. Kaydırmaya bağlı video (scroll-scrub): ölçüldü

Kaydırmaya bağlı oynatma = video kaydırmayla ileri geri sarılır (Apple ürün sayfaları gibi). Sorun: `currentTime`
yalnız anahtar karelere ucuzca gidebilir; normal kodlamada saniyede bir veya daha seyrek anahtar kare olduğu için
görüntü “atlar” (hontran.dev, muffinman.io). Yaygın çözüm her kareyi anahtar yapmak (`-g 1`), bedeli dosya boyutu.

**Deney (Chromium 1243, başsız, yazılım çözme, 4 çekirdek; 1280×720, 12 sn klip; 4 sn'de baştan sona kaydırma =
240 animasyon karesi):**

| Yöntem · dosya | Boyut | Gösterilen farklı kare (240'tan) | Arama gecikmesi medyan / p95 |
|---|---|---|---|
| `<video>` · AV1, anahtar kare her 150 karede (normal) | 814 KB | **47–50** | 53–56 / 180–200 ms |
| `<video>` · AV1, her 30 | 982 KB | 110–112 | 25 / 47–49 ms |
| `<video>` · AV1, her 10 | 1.405 KB | 132–156 | 18–20 / 29–36 ms |
| `<video>` · AV1, her kare | 3.641 KB | 237–239 | 8–10 / 12–15 ms |
| `<video>` · H.264, her 150 | 1.702 KB | 56–59 | 46–52 / 154–159 ms |
| `<video>` · H.264, her 10 | 2.811 KB | 152–159 | 17–18 / 26–29 ms |
| `<video>` · H.264, her kare | 8.516 KB | 236–239 | 9–10 / 14 ms |
| **WebCodecs (Mediabunny), sıralı çözme** · AV1 her 150 | **814 KB** | **240** | **5 / 10 ms** |
| WebCodecs sıralı · H.264 her 150 | 1.702 KB | 241 | 5 / 8 ms |
| WebCodecs rastgele erişim · AV1 her 150 | 814 KB | 33 | 85 / 269 ms |
| WebCodecs rastgele erişim · H.264 her 10 | 2.811 KB | 199 | 15 / 24 ms |
| Görüntü dizisi (360 kare WebP q75, 1280 px) | 11,1 MB | (hepsi) | — |
| Görüntü dizisi (JPEG) | 18,9 MB | (hepsi) | — |

1080p'de her kare anahtar H.264: **15,8 MB** (normalin 5,7 katı); her 5 karede 6,9 MB; her 15'te 4,3 MB; AV1 her 10
karede 2,6 MB (bugünkü normal H.264 kadar).

**Yorum:**

- İleri kaydırma (anlatımın %90'ı) için **WebCodecs + sıralı çözme** açık ara en iyisi: çözücü sıfırlanmadan bir
  sonraki kareleri çözer; dosya normal boyutta kalır. Geri kaydırmada anahtar kareye dönmek gerekir → **her 30 karede
  (1 sn) anahtar kare** iyi bir orta yol (+%20 boyut).
- Bellek: 1080p bir kare RGBA'da 8,3 MB; 360 kareyi önbelleğe almak 3 GB eder → **önbelleğe almak yok**, küçük bir
  halka arabellek + yerinde çözme.
- `Mediabunny` (1.66.8, 15 Ara 2026, **MPL-2.0**, saf TypeScript; MP4/WebM okuma, `CanvasSink`) tam paket 767 KB
  (gzip 200 KB); yalnız gereken parçalar alınırsa küçülür (ölçülmedi). Daha hafif seçenek: `mp4box.js` (BSD-3, 2.6.0)
  + çıplak WebCodecs. `scrolly-video` (MIT) bu fikrin hazır bileşeni ama 2025'ten beri güncellenmemiş.
- Telefonlar donanım çözücü kullanır, sonuç farklı olabilir; **gerçek iPhone/Android'de denenmedi**. WebCodecs bir
  medya öğesi olmadığı için Düşük Güç Modu'nun kendiliğinden oynatma yasağına takılmaması beklenir (**doğrulanmadı**).
- Hareket azaltmada kaydırmaya bağlı video da durmalı: sabit kare + metin.

## Bize uygunluk

### Nerede gerçek zamanlı 3B, nerede önceden çizilmiş video?

| Sahne türü | Gerçek zamanlı (three.js) | Ön-render video | Neden |
|---|---|---|---|
| Dönem haritası, “şehirde gez”, yer kartları | ✅ | — | Etkileşim, metin, erişilebilirlik; telefon kaldırır (belge 06, 14) |
| Perdeler arası uzun uçuş (12–20 sn), açılış | (A'da olası) | ✅ | Pil/ısı; ağır ayarlar (binlerce ev, gölge, sis) videoda bedava |
| Dönüşüm anları (şehir büyür, yangın, kıyı dolar) | ✅ (A, stilize) | ✅ (B, sinematik) | A canlı “maket” dönüşümü; B 1–2 vitrin anı |
| Kalabalık, gemi filosu yakın plan | sınırlı (örnekleme) | ✅ | Telefonda binlerce animasyonlu insan zor |
| Gravürün canlanması (Lorichs, Melling) | — | ✅ (C, yapay zekâ, etiketli) | Ancak videoyla mümkün |
| Hareket azaltma / Düşük Güç / zayıf cihaz | sabit kare | son kare görseli | Herkese aynı bilgi |

### A — Yaşayan maket

- **Yarar:** Bugünkü three.js hattı A'nın kendi sahnesini videoya çevirir: canlı sahnede telefonun kaldıramadığı
  ayarlar (gölge, sis, 50 bin ev, alt kare hareket bulanıklığı) videoda açılır, son kare canlı sahneye eşlenir. Ücretsiz,
  bu konteynerde çalışır (~5 sn/kare). Kaydırmaya bağlı oynatma WebCodecs ile eklenebilir.
- **Yaramaz:** Blender/Unreal A için gereksiz: iki ayrı görünüm (video ile canlı sahne farklı görünür) dikişi bozar.
- **Öneri:** A'nın her perdesine en çok 1 video; AV1+H.264; Düşük Güç yedeği.

### B — Gerçekçi canlandırma

- **Yarar:** Blender EEVEE (çoğu an) + Cycles (2–3 vitrin anı), A'nın şehir verisi glTF ile Blender'a, simge yapılar
  satın alınmış/yaptırılmış modellerle; kamera yolları aynı JSON. Betik bu konteynerde yazılıp taslakla denenir, son
  çizim Vast.ai/RunPod'da bir gecede.
- **Yaramaz:** Unreal'ı sıfırdan öğrenmek (aylar); SheepIt'i satın alınmış modellerle kullanmak (lisans); 1080p'yi
  Cycles'ı bu konteynerde çizmek (6 sahne ≈ 60 saat).
- **Dikkat:** B'nin videosu A'nın canlı haritasına bağlanırken görsel fark büyür; geçişte kısa çapraz soldurma veya
  “sahne kapanışı” gerekir.

### C — Yapay zekâ sahneleri

- **Yarar:** (1) **Kendi render'ımız üstüne v2v** (derinlik/kenar denetimli; Wan VACE, LTX Layout-to-Render, Omni
  Flash, Aleph): maket görünümüne dönem dokusu, duman, kalabalık hissi; (2) **gravürden görselden-videoya** 5–8 sn
  “canlanan gravür”, ilk/son kare kilitli. İkisi de “yorum” etiketiyle.
- **Yaramaz:** Metinden serbest üretimle simge yapı göstermek (uydurma); Hunyuan (bölge lisansı); Genie gibi
  ziyaretçi başı ücretli canlı akış; Sora (kapandı).
- **Risk:** Model ve API ömrü kısa (Sora ve Veo Preview bir yıl içinde kapandı) → çıktıları **dosya olarak sakla**,
  hattı tek sağlayıcıya bağlama; açık model yedeği (Wan/LTX) hazır olsun.

## Önerilen hat

```
şehir verisi (A, glTF/JSON) + kamera yolları (JSON, VIDEO_END ile)
   │
   ├─► three.js başsız (bugünkü render.cjs)  ──► A videoları (renkli)   ─┐
   │        └─► denetim pasları: derinlik, kıyı/bölge maskesi, kenar     │
   ├─► Blender bpy betiği (aynı kamera) ──► taslak burada, son çizim     ├─► ffmpeg: AV1 MP4 (CRF ~35, GOP 30)
   │        kiralık GPU'da (EEVEE/Cycles) ──► B videoları                │        + H.264 MP4 yedek, 16:9 + 9:16
   └─► yapay zekâ v2v / i2v (denetim pası + dönem referansı,             │        + AVIF ilk/son kare
            ilk/son kare kilidi) ──► C klipleri (“yorum”)               ─┘
                                                     │
sayfa: <video muted playsinline> (zamanla oynayan klipler; play() reddinde son kare + düğme)
       WebCodecs/Mediabunny → <canvas> (kaydırmaya bağlı sahneler); hareket azaltmada sabit kare
künye: motor, veri, araç, istem, referans gravür, “temsilî/yorum” etiketi; kayıt dosyası (APA önerisi)
```

### Kaba maliyet (6 sahne × 10 sn = 60 sn video, 1080p 30 fps = 1.800 kare; her biri 3 deneme turu)

| Kalem | Yol | Süre / birim | Para |
|---|---|---|---|
| A videoları | three.js, bu konteyner | ~5 sn/kare → 1.800 kare ≈ 2,5 sa/tur (4 çekirdek paralel) | **0 $** |
| B, EEVEE | Vast 4090 (0,46 $/sa) | 1–3 sn/kare (tahmin) → 0,5–1,5 sa/tur + kurulum ~2 sa | **~2–5 $** |
| B, Cycles (vitrin anları) | Vast 4090 / RunPod 4090 | 5–30 sn/kare (tahmin, sahneye göre) → 2,5–15 sa/tur | **~4–40 $** (3 tur) |
| B, deneme kredisiyle | RebusFarm | 29,38 $ hediye kredi | 0 $ (bir kez) |
| B, SheepIt | topluluk | kuyruğa bağlı | 0 $ (yalnız kendi/CC0 varlıklar) |
| C, v2v kapalı | Omni Flash 1080p ~0,104 $/sn | 60 sn × 5 deneme | **~31 $** |
| C, v2v kapalı | Aleph 2.0 0,28 $/sn | 60 sn × 5 deneme | ~84 $ |
| C, v2v kapalı | Luma Plus aboneliği | ayda ~69 sn 1080p v2v | 30 $/ay |
| C, açık model | Wan 2.2 5B / VACE, kiralık 4090 | 5 sn 720p < 9 dk → 12 parça × 5 deneme ≈ 9 sa | **~5–10 $** + kurulum günü |
| C, açık model büyük | LTX-2.5 22B, L40S/A100 (0,67–2,09 $/sa) | doğrulanmadı | ~10–40 $ (tahmin) |
| Kodlama | SVT-AV1 bu konteynerde | 12 sn klip ~40 sn | 0 $ |
| Teslim | Vercel/CDN | +6–10 MB sayfa başına (yalnız yaklaşınca) | belge 14 |

**Toplam kaba:** A yalnız emek (0 $); B **~10–50 $**; C **~10–100 $** (açık model mi kapalı mı). Pahalı uç (işaretli):
GarageFarm/Seedance/Aleph'le çok tur, veya Unreal için GPU'lu bulut masaüstü (saatlik + haftalarca öğrenme).

**Süre kaba:** Blender betiği ve ilk B sahnesi 3–5 gün; denetim pası + ilk C denemesi 1–2 gün; AV1 + WebCodecs oynatıcı
2–3 gün (gerçek telefon testleri dahil).

## Denemeler

Tüm dosyalar: `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a11/` (depoda değil).

| # | Ne | Nasıl | Sonuç |
|---|---|---|---|
| D1 | Blender konteynerde | `pip install bpy` (5.3.1 tekerleği 427 MB, Python 3.13 sanal ortam); `scripts/city.py`: 3.000 örneklenmiş kutu ev + kubbe + gök + güneş | Cycles CPU 960×540 32 spp: **16,3 sn**; 1920×1080 64 spp + OIDN: **122,9 sn/kare** |
| D2 | EEVEE başsız | `apt install libegl1 libegl-mesa0 libgl1-mesa-dri` sonrası EGL + llvmpipe | 1920×1080, 8 örnek: ilk kare 19,1 sn (gölgelendirici derleme), sonra **16,4–16,5 sn/kare**. Vulkan uyarısı zararsız |
| D3 | Kodlayıcı karşılaştırması | `scripts/enc.sh`, `scripts/measure.sh` (kareler `setpts=N` ile eşlenir) | §5 tablosu: AV1 CRF 35 = H.264 CRF 23 kalitesi, %40 küçük |
| D4 | Kaydırmaya bağlı oynatma | `seek/page.html` + `seek.cjs` (`<video>`), `seek/wc.html` + `wc.cjs` (Mediabunny) | §7 tablosu: normal dosyada `<video>` ~50/240 kare; WebCodecs sıralı 240/240 |
| D5 | Denetim pası | `depthexp/`: `scene.html` kopyasına derinlik kipi (`overrideMaterial`, yakın beyaz); mevcut `vdata` verisiyle | 81 kare 832×480 derinlik: **19,7 sn**; renkli: 52,9 sn; `depth.mp4` 166 KB. Görüntü: `depthexp/cmp.jpg` |

Gözlem (D5): yukarıdan bakışta arazinin derinlik farkı küçük, deniz düz; yapay zekâya yalnız derinlik değil **kara/deniz
maskesi ve kıyı kenarı** da verilmeli. Yapay zekâ modelinin kendisi GPU olmadığı için çalıştırılmadı.

## Açık kalanlar / doğrulanamayanlar

- Yapay zekâ v2v'nin **bizim sahnemizde** sonucu (tutarlılık, parça sınırları, tarihî üslup) denenmedi: GPU ve API
  anahtarı yok. İlk faz denemesinde 1 klip açık modelle (kiralık GPU) ve 1 klip Omni Flash ile kıyaslanmalı.
- EEVEE/Cycles'ın kiralık 4090'daki gerçek süresi (sahne gerçek olunca) ölçülmedi; tablodaki aralıklar tahmin.
- LTX-2.5'in VRAM ihtiyacı ve süresi (model kartı oturum açmadan okunamıyor).
- Google Colab fiyatı (oturum gerekiyor); Kling'in kendi API fiyatı (Runway üzerinden alındı).
- Unreal'ın 5.8'den yeni sürümü var mı: bu turda bakılmadı.
- SheepIt'te dosyaların gönüllülere nasıl açıldığı ve satın alınmış model lisanslarıyla uyumu: SSS'de açık madde
  bulunamadı; kullanmadan önce kullanım şartları okunmalı.
- Düşük Güç Modu'nda `currentTime` ile sarmanın ve WebCodecs'in çalışıp çalışmadığı: gerçek iPhone'da denenmeli.
- `<source media>` ile yön değişince kaynağın yeniden seçilip seçilmediği.
- Kapalı yapay zekâ hizmetlerinin çıktı sahipliği/kamusal kullanım maddeleri (belge 17'ye).
- Belge 06'daki “videolar AV1/HEVC'ye kodlanıyor” ifadesi yanlış: bugün VP9 + H.264 (K-40). Düzeltilmesi önerilir.

## Kaynaklar

Erişim tarihi hepsi için 2026-12-20 (aksi yazılmadıkça).

1. `docs/raporlar/tarih-arazi-netlik.md` (K-40) ve `scripts/tarih/video/*` — bugünkü hat, ayarlar, boyutlar (iç kaynak).
2. PyPI, bpy 5.3.1. https://pypi.org/project/bpy/ — Blender'ın Python modülü, Python 3.13, GPL-3.0.
3. Blender 5.3 sürüm notları. https://developer.blender.org/docs/release_notes/5.3/ — 10 Kasım 2026'da çıktı.
4. Blender 5.3: EEVEE & Viewport. https://developer.blender.org/docs/release_notes/5.3/eevee/ — Material Lighting düğümleri (stilize gölgelendirme), panoramik kamera, Linux'ta Vulkan varsayılan.
5. Blender Open Data (OptiX+CPU, Blender 5.0). https://opendata.blender.org/benchmarks/query/?compute_type=OPTIX&compute_type=CPU&group_by=device_name&blender_version=5.0.0 — 4090 10.592, 5090 14.388, 3090 4.869 medyan puan.
6. Blender Open Data (yalnız CPU). https://opendata.blender.org/benchmarks/query/?compute_type=CPU&group_by=device_name&blender_version=5.0.0 — CPU puanları (9950X 597 vb.).
7. Unreal Engine 5.8 duyurusu. https://www.unrealengine.com/news/unreal-engine-5-8-is-now-available — Movie Render Graph üretime hazır.
8. Unreal Engine lisansı. https://www.unrealengine.com/en-US/license — lineer içerik ücretsiz; 10 M$ üstü ciroda 1.850 $/koltuk/yıl.
9. Godot, Creating movies. https://docs.godotengine.org/en/stable/tutorials/animation/creating_movies.html — `--write-movie`, çevrimdışı kayıt.
10. Unity fiyatlandırma. https://unity.com/products/pricing-updates — Personal, 200 bin $ sınırı.
11. three-gpu-pathtracer (npm). https://www.npmjs.com/package/three-gpu-pathtracer — 0.0.31, 9 Ara 2026, MIT.
12. RunPod fiyatları. https://www.runpod.io/pricing — “15 Ara 2026 güncel”, saniye başı faturalama.
13. Vast.ai fiyatları ve herkese açık teklif API'si. https://vast.ai/pricing ; https://console.vast.ai/api/v0/bundles/ — doğrulanmış, isteğe bağlı tek GPU teklifleri (sorgu 2026-12-20 06:2x UTC).
14. Lambda fiyatları. https://lambda.ai/pricing — veri merkezi GPU'ları.
15. Paperspace fiyatları. https://www.paperspace.com/pricing — A4000 0,76 $/sa, A6000 1,89 $/sa.
16. SheepIt SSS. https://www.sheepit-renderfarm.com/faq — ücretsiz, puan sistemi, 3 eşzamanlı proje, telif sahibe ait, AMD GPU yok.
17. GarageFarm fiyatları. https://garagefarm.net/pricing — GHz·sa ve OB·sa oranları, GPU düğüm saatlikleri.
18. RebusFarm. https://rebusfarm.net/en/ — 1,41 sent/GHzh, 0,53 sent/OBh, 29,38 $ deneme kredisi.
19. Gemini API, Video generation. https://ai.google.dev/gemini-api/docs/video — Veo 3.1 Preview 22 Eki 2026'da kapandı; Omni Flash ve Genie 4.
20. Gemini API, Omni Flash rehberi. https://ai.google.dev/gemini-api/docs/omni — v2v düzenleme, ilk/son kare, sınırlar (AEA/İsviçre/BK), SynthID.
21. Gemini Omni Flash model kartı. https://ai.google.dev/gemini-api/docs/models/gemini-omni-flash — 3–15 sn, 4K'ya kadar, 24 fps.
22. Gemini API fiyatları. https://ai.google.dev/gemini-api/docs/pricing — Omni Flash 1.2 saniye başı eşdeğerleri; Genie 4 ~0,10 $/sn.
23. Gemini API, Genie 4. https://ai.google.dev/gemini-api/docs/genie — WebRTC/WebSocket canlı dünya oturumu.
24. OpenAI, Video generation with Sora. https://platform.openai.com/docs/guides/video-generation — Sora 2 ve Videos API 24 Eyl 2026'da kapandı.
25. Runway geliştirici API fiyatları. https://docs.dev.runwayml.com/guides/pricing/ — Aleph 2.0, Gen-4.5, Veo 3.1, Kling, Seedance, Omni Flash, Wan kredi oranları.
26. Runway fiyatları. https://runwayml.com/pricing — 0/15 $ planlar, Aleph 2.0, Gen-4.5.
27. Luma fiyatları. https://lumalabs.ai/pricing — Ray3.2 v2v kredi/sn, Plus 30 $/ay ticari kullanım.
28. Wan2.2-TI2V-5B model kartı. https://huggingface.co/Wan-AI/Wan2.2-TI2V-5B — Apache-2.0, 24 GB, 720p 5 sn < 9 dk.
29. Wan2.1-VACE-14B model kartı. https://huggingface.co/Wan-AI/Wan2.1-VACE-14B — Apache-2.0, v2v/denetimli üretim, 1.3B ~8 GB.
30. Wan-AI Hugging Face modelleri (API listesi). https://huggingface.co/Wan-AI — Wan 2.2 Animate-2 (Ağu 2026); Wan 3 açık ağırlık yok.
31. LTX-2.x Topluluk Lisansı. https://github.com/Lightricks/LTX-2/blob/main/LICENSE-2_x — 10 M$ ciro eşiği, çıktıda hak iddiası yok, işaretleme yükümlülüğü.
32. LTX-2.5 Layout-To-Render IC-LoRA. https://huggingface.co/Lightricks/LTX-2.5-22b-IC-LoRA-Layout-To-Render — video-to-video, “kamera ve geometriyi sürücüden koru” örnekleri (meta veri okundu; kart oturum ister).
33. Lightricks Hugging Face modelleri. https://huggingface.co/Lightricks — LTX-2.3/2.5 ve IC-LoRA listesi (Kas 2026).
34. HunyuanVideo-1.5 lisansı. https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5/blob/master/LICENSE — AB/BK/Güney Kore hariç bölge, çıktının bölge dışında gösterimi yasak.
35. NVIDIA Cosmos3-Super model kartı. https://huggingface.co/nvidia/Cosmos3-Super — OpenMDW-1.1, 64B; ve Cosmos-Transfer2.5: https://huggingface.co/nvidia/Cosmos-Transfer2.5-2B (NVIDIA Open Model License).
36. SeedVR2 ve FlashVSR. https://huggingface.co/ByteDance-Seed/SeedVR2-3B ; https://huggingface.co/JunhaoZhuang/FlashVSR — Apache-2.0 video büyütme.
37. N. Sharma, “Make AI Video Follow Your Camera” (dev.to). https://dev.to/neeraj_sharma_757fbb49aa7/make-ai-video-follow-your-camera-a-tested-blender-script-for-depth-guided-video-models-5890 — Blender derinlik pası → Wan VACE, 832×480/16 fps/81 kare.
38. blender-wan-6gb (GitHub). https://github.com/arasarkan/blender-wan-6gb — Blender derinlik → Wan 2.1 VACE 1.3B, 6 GB VRAM (arama özeti; depo bu ortamdan açılamadı, **doğrudan okunmadı**).
39. PBS Standards, APA yapay zekâ ilkeleri. https://www.pbs.org/standards/blogs/standards-articles/archival-producers-alliance-develops-guidelines-for-ai-use-in-documentaries — belgeselde yapay zekâ için şeffaflık ve kayıt.
40. caniuse verisi (AV1, HEVC, WebCodecs, WebM, MPEG-4). https://github.com/Fyrd/caniuse/tree/main/features-json — destek yüzdeleri ve notlar (iOS AV1 yalnız donanımla).
41. WebKit, New video policies for iOS. https://webkit.org/blog/6784/new-video-policies-for-ios/ — sessiz autoplay, playsinline, görünürlük.
42. Chrome, Autoplay policy. https://developer.chrome.com/blog/autoplay — sessiz autoplay her zaman serbest, MEI.
43. MDN, Autoplay guide. https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay — `play()` sözü, `getAutoplayPolicy`.
44. WebKit hata 219889 ve 216887 (Düşük Güç Modu). https://bugs.webkit.org/show_bug.cgi?id=219889 ; https://bugs.webkit.org/show_bug.cgi?id=216887 — LPM'de autoplay kapalı (arama özetiyle okundu).
45. S. Jehl, Responsive video. https://scottjehl.com/posts/responsive-video/ — `<source media>` standarda döndü, Firefox ve Chrome'da kararlı sürümde.
46. Kaydırmaya bağlı video: H. Tran, “Scroll-scrubbed video stutters? Fix the keyframes”. https://www.hontran.dev/blog/scroll-scrubbed-video-stutters-fix ; muffinman.io, “Scrubbing videos using JavaScript”. https://muffinman.io/blog/scrubbing-videos-using-javascript/ — `-g 1` yöntemi ve tarayıcı farkları.
47. npm kayıtları: mediabunny 1.66.8 (MPL-2.0) https://www.npmjs.com/package/mediabunny ; mp4box 2.6.0 (BSD-3) https://www.npmjs.com/package/mp4box ; scrolly-video 0.0.24 (MIT) https://www.npmjs.com/package/scrolly-video ; hls.js 1.7.5 (Apache-2.0) https://www.npmjs.com/package/hls.js — sürüm, lisans, tarih.
48. Belge 02, #38: Thomas Kole, A Portrait of Tenochtitlan (Blender, .blend CC BY 4.0) — iç bağlantı `02-dunyadaki-ornekler.md`.
