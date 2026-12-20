# 19 — Yeni keşifler: kalıp dışı araçlar, yöntemler, örnekler

2026-12-20 · araştırma süresi yaklaşık 95 dakika (aday doğrulama ~20 dk, yeni keşif ~65 dk, küçük deney ~10 dk) · 62 kaynak

Bu belge iki iş yapıyor: (1) diğer belgelerin “yeni keşif adayı” diye bıraktığı ~50 maddeyi kaynağından kısaca
yokluyor; (2) diğer belgelerin **bakmadığı** yerlerde (Hacker News, three.js forumunun 2026 vitrini, GitHub konu
etiketleri, arXiv API, Mastodon, Japonca/Çince/Yunanca/Rusça/Almanca/Fransızca/Türkçe aramalar, Eurographics 2026
programı) yeni şeyler arıyor. Önceki belgelerde geçen bir şey burada yalnız **yeni bir bilgi** eklediyse anılıyor.

---

## Kısaca

1. **Bize en çok benzeyen proje bu ay çıkmış:** *Akrotiri–Thera* (Aralık 2026, kod MIT). Bronz Çağı kentini
   tarayıcıda, **bizim kullandığımız Copernicus GLO-30 yükseltisiyle**, 463 bina izinden kodla kuruyor; binaları
   “kazıda bulunan 19 / kazı alanında yeniden kurulan 13 / kuralla üretilen 420” diye **kanıt katmanlarına** ayırıyor,
   London Charter ve Seville İlkelerine göre kendini denetliyor; hepsi tek ~200 kB HTML dosyası [S18]. A yolunun
   (yaşayan maket) neredeyse birebir şablonu.
2. **Eski sigorta haritası okumak için hazır, açık kaynaklı iki yöntem var:** *mapsnap* (Apache-2.0) eski haritadaki
   sokak adlarını OCR ile okuyup bugünkü haritayla eşleştirerek **kendiliğinden georeferanslıyor** [S1][S2];
   *ArchiveLens* (arXiv, Ekim 2026) aynı tür haritada **binanın malzemesini renginden** çıkarıyor [S3]. Bu ikinci
   fikri bu gece bir **Pervititch paftasında denedik**: basit renk eşiğiyle 0,66 saniyede ahşap (sarı) ve kâgir
   (pembe) binalar temizce ayrıldı (bkz. Denemeler).
3. **Osmanlıca etiketler artık okunabilir:** *Azra-1-Mini* (0,8 milyar parametre, Apache-2.0, Ağustos 2026) Osmanlı
   Türkçesi matbu ve rika yazı için açık OCR modeli [S9]. Alman Mavileri gibi Osmanlıca etiketli paftalarda sokak ve
   yapı adlarını otomatik okuma kapısı açılıyor (doğruluğu bizim paftalarda denenmedi).
4. **“Kitaptan kural” fikri canlı:** 900 yıllık Çin mimarlık el kitabı *Yingzao Fashi* Aralık 2026'da tarayıcıda
   parametrik yapı kurucuya dönüştürüldü [S12]. Bizde de aynı malzeme var: **Türk evi plan grameri** (Çağdaş 1996, İTÜ)
   [S13], Sinan camileri için biçim/tarif gramerleri [S15][S16] ve 1614 tarihli Osmanlı mimarlık risalesi
   *Risâle-i Mi'mâriyye* [S17]. Ev ve cami üreticisi “uydurma” değil, **yayımlanmış kurallara dayalı** olabilir.
5. **Isometric Istanbul'un yöntemi artık belgeli (02'de “doğrulanmadı” idi):** öğretmen model (GPT Image 2.5) 1.176
   örnek çiziyor, tek tek onaylanıyor; açık öğrenci model (Qwen-Image-2.1-Turbo) bütün şehri çiziyor; 16 RTX 5090 + 20
   RTX 3090 [S27]. Londra'daki eşi *tiny.london* ise şehri **tek bir görüntü olarak** gürültüden arındırıp karo
   dikişlerini kökten yok ediyor; otomatik denetim denemelerin %31'ini reddediyor [S28]. Bize: kendi 3B maketimizi
   sabit açıyla çizip **minyatür üslubunda yeniden çizdirmek**, telefona yalnız resim karosu göndermek (C yolunun
   ucuz, hafif bir türü).
6. **Canlılık için “kanıttan istatistik” fikri:** *Warsaw in voxels* gece pencere ışıklarının oranını **324 tarihli
   gece fotoğrafından** sayarak koyuyor [S22]. Biz de “pencerelerin kaçı yanıyor, limanda kaç gemi var” sorularını
   kaynaktan (fotoğraf, seyyah anlatımı) sayıyla bağlayabiliriz; süs değil, veri olur.
7. **Kaçınılacaklar da öğretici:** *Anthousa* (Boğaz arazisinde “kendiliğinden büyüyen antik kent”) güzel bir otomatik
   denetim düzeni kurmuş ama **kurmaca** bir şehir; kaynak göstermiyor [S25]. *Tides of Fortune*'ın gemi üretimi
   harika ama lisansı **ticari olmayan (PolyForm NC)**, kodu alınamaz [S24].
8. **Tarayıcıda yerel dil modeliyle “şehirle konuş” mümkün ama erken:** 1-bit Bonsai 1,7B **290 MB** indirme [S41];
   Türkçe kalitesi ve indirme yükü yüzünden bizim için doğru yol sunucudaki Kâtip + kendi doğrulanmış senaryomuz (K1–K135).

---

## Bulgular

### 1. Aday doğrulama (diğer belgelerin bıraktığı ~50 madde)

Yöntem: arXiv kimlikleri `arxiv.org/abs` başlık ve tarihiyle, npm paketleri `registry.npmjs.org` ile, GitHub depoları
sayfasından, Sketchfab modelleri resmî Data API ile, diğerleri resmî sayfadan yoklandı (2026-12-20). GitHub API bu
oturumda kapalıydı; depo sayfaları WebFetch ile okundu. “Belgede” = ilgili belgenin kaynak listesinde zaten bağlantılı,
bu turda yeniden açılmadı.

| Aday (kaynak belge) | Sonuç | Not |
|---|---|---|
| three-vat (12) | ✅ npm 5.0.2, 6 Kas 2026, MIT | |
| three r187 `generators/` (07, 12) | ✅ npm three 0.187.0, 30 Eki 2026 | Üreteç dosyaları 07'de okunmuş |
| astronomy-engine (12) | ✅ npm 2.1.19, MIT | Son sürüm **Ara 2023**; olgun ama güncellenmiyor |
| Cinderwake (12) | ✅ forum 30 Eki 2026; r186 + WebGPU; 1.050 düşman 144 fps (yazarın sözü) | |
| Flement VAT-blender-addon (12) | ⚠️ var, 27★; **lisans dosyası sayfada görünmüyor** | Kullanmadan önce lisans sorulmalı |
| Stanford Icons of Sound (12) | ✅ sayfa açık, Ayasofya kontakion canlandırması | |
| three.quarks (12) | ✅ npm 0.18.0, 17 Kas 2026, MIT | |
| Nova3D 2607.22738, HoloCode 2612.11499, LL3M 2508.08228, HI3D 3.0 2610.11685, BLIP-3D 2612.04855, Gate3DGen 2610.31649, Hunyuan3D-Omni 2509.21245, BuildingBlock 2505.04051, ArchaeoRestore 2612.18421 (09) | ✅ dokuzu da arXiv'de, başlık ve tarih uyuyor | |
| Step1X-3D LoRA, TripoSR deneyi (09) | Belgede | |
| Ottoman Mosque Kit, turk-ccc (08) | ✅ Sketchfab API: 18 Kas 2026, **110.896 üçgen**, indirilemez (satılık) | 08'deki “29 parça” sayfa metninden |
| Mosque & Minaret Generator, Superhive (08) | ❓ **doğrulanamadı** (site Cloudflare ile kapalı) | 08'deki kaynağa güvenildi |
| Sketchfab Data API (08) | ✅ bu turda kullanıldı | |
| Meshy CC BY anıtlar (08) | Belgede | |
| Floransa DIDA Konstantin forumu (08) | ✅ API: 2018, 264.528 üçgen | |
| Calahorra, *The Great Palace* (08) | ✅ Cambridge Elements sayfası arama sonucunda çıktı | |
| Princeton surlar CAD (08) | Belgede | |
| World Labs Marble kapanışı, Atlas (10) | Belgede (curl ile doğrulanmış) | |
| Guisborough Priory splat (10) | Belgede | |
| GEAR 2607.17519, WebSplatter 2602.03207 (10) | ✅ arXiv | |
| HY-World 2.0, Apple FLiTo/UniSHARP, Unreal 5.9 splat, Genie 4 (10) | Belgede | |
| spark-shadow (10) | ✅ npm 0.1.1, 3 Ara 2026, MIT | Çok erken sürüm |
| Spark 2.4 (10) | ✅ npm @sparkjsdev/spark 2.4.0, 20 Eki 2026, MIT | |
| Frankensplat (10) | ✅ Digital Production, 18 Kas 2026: ücretsiz, tarayıcıda WebGPU ile splat eğitimi; girdi COLMAP | Eğitim WebGPU ister, izleme WebGL2 |
| three r187 GaussianSplat + SPZLoader (10) | Belgede (ölçülmüş) | |
| Mediabunny (11) | ✅ npm 1.66.8, 15 Ara 2026, **MPL-2.0** | |
| LTX-2.5 IC-LoRA, Gemini Omni Flash 1.2, Sora 2/Veo 3.1 kapanışları, Genie 4 API, bpy 5.3.1, Blender 5.3 düğümleri, blender-wan-6gb, Cosmos-Transfer 2.5, AV1 ölçümü (11) | Belgede | Fiyatlar 11'in kaynağında |
| Extended Matrix + s3dgraphy + Heriverse (16) | ✅ EM 1.5 LTS (Aralık 2028'e dek destek), **GPL-3.0**, `pip install s3dgraphy` | |
| IPTC Digital Source Type (16) | ✅ `trainedAlgorithmicMedia` terimi sözlükte | |
| IDOVIR (16) | ✅ site açık (“Infrastructure for Documentation of Virtual Reconstructions”) | Ücret/lisans bu turda okunamadı |
| Frischer & López-Menchero 2025 mühür (16) | ✅ Eurographics DL: gönüllü kayıt + hakemli uygunluk mührü | |
| HistVis 2505.17064 (16) | ✅ arXiv “Synthetic History…” | |
| Apollonio/Foschi 7+1, Münster 2024 El Kitabı (16) | Belgede | |
| octahedral-impostor + InstancedMesh2 (14) | ✅ MIT, 73★, açıklaması “**wip**” (yapım hâlinde); @three.ez/instanced-mesh npm 0.3.16, MIT | Olgunluk: deneysel |
| Compute Pressure API (14) | ✅ W3C Candidate Recommendation Draft, 21 Kas 2026 | Destek yalnız Chromium |
| DevTools CPU önayarları, Volume Shader BM notu (14) | Belgede | |
| KHR_meshopt_compression (14) | Belgede (RC) | |
| @playcanvas/splat-transform (10) | ✅ npm 3.13.1, MIT. **Ek bilgi:** `--collision-mesh` bayrağı splat'ten çarpışma ağı çıkarıyor, “streamed LOD” telefonda hafif alt küme yüklüyor [S50] | C yolunda “sokakta yürü” için gerekli |

Sonuç: uydurma çıkan aday yok. Bir aday doğrulanamadı (Superhive), biri lisans sorusu taşıyor (VAT-blender-addon),
ikisinin olgunluğu abartılmamalı (octahedral-impostor “wip”, spark-shadow 0.1).

### 2. Yeni keşifler: eski haritadan veri çıkarmak

| # | Ne | Neden ilginç (bize somut yarar) | Olgunluk | Lisans | Doğrulama |
|---|---|---|---|---|---|
| 1 | **mapsnap** (Dan Vanderkam, Eyl 2026) [S1][S2] | Sanborn sigorta haritalarını **kendiliğinden georeferanslıyor**: EasyOCR ile sokak adlarını okuyor (çıkışı yalnız o şehrin sokak sözlüğüyle sınırlanmış), iki sokak adından kavşak tahmin ediyor, OSM'deki kavşakla eşleştiriyor, RANSAC ile hatalıları eliyor. Goad (1904–06) ve Pervititch de aynı türden sigorta haritası; sokak adları Fransızca harf çevirisiyle yazılı (“Koum-kapou”). 04 “Goad ve Pervititch'i biz kendimiz oturtmalıyız” diyordu; bu, elle yüzlerce nokta koymak yerine yarı otomatik yol. | Kullanılabilir (ABD haritaları için ayarlı; bizimkine uyarlama gerek) | Apache-2.0 | Blog yazısı + GitHub sayfası |
| 2 | **ArchiveLens** (arXiv 2610.35606, Eki 2026) [S3] | Sigorta haritasından üç adım: YOLO ile bina izi, **HSV renk eşiğiyle malzeme** (tuğla/ahşap), küçük bir görsel-dil modeliyle bina üstündeki yazılar (kat, kullanım); sonuç kaynak gösterimli bir veritabanı. Pervititch'in renk kodu (A sınıfı kâgir pembe, C sınıfı ahşap sarı) tam bu yönteme uygun; bizim ev üreticimize “bu parsel ahşap, 2½ kat” bilgisi verir. **Renk adımını bu gece denedik** (Denemeler). | Araştırma (kod bağlantısı özette yok) | — | arXiv özeti |
| 3 | **MapReader** 1.8.3 (Alan Turing Enstitüsü) [S4] | Büyük harita taramalarını küçük karelere bölüp “bina var/yok, yol, su” diye az etiketle sınıflandırıyor. 175 Pervititch paftasının hangi karelerinde yapı olduğunu hızla haritalamak için. | Üretimde (Eyl 2026 sürümü) | MIT | PyPI |
| 4 | **Az örnekle harita bölütleme** (arXiv 2506.21826, ICDAR 2025) [S5] | Büyük görsel modellerin özniteliklerine yalnız 689 bin parametrelik bir katman ekleyerek **5–10 örnekle** harita bölütlüyor; ICDAR 2021 bina adası testinde PQ %67,3. Kauffer 1786 gibi tek nüsha, eğitim verisi olmayan haritalar için. | Araştırma | — | arXiv |
| 5 | **LIGHT** (arXiv 2506.22589, ICDAR 2025) [S6] | Haritada parçalanmış yazıları (“Kutchuk / Aghia / Sofia”) geometriyle birleştirip tek yer adına bağlıyor. Yer adı katmanı otomatik çıkarmak için. | Araştırma | — | arXiv |
| 6 | **Azra-1-Mini 0.8B** (OttomanNLP, Ağu 2026) [S9]; **Kraken 7.3** [S10]; **Transkribus “Ottoman Turkish Print”** [S11] | Osmanlı Türkçesi OCR. Alman Mavileri (1913–14) ve Osmanlıca vakıf/defter kayıtlarındaki adları okumak için. Azra açık ağırlıklı (Qwen3.5-Vision tabanlı), Kraken açık motor (kendi modelimizi eğitmek gerekir), Transkribus ücretsiz ama platformda çalışıyor. | Azra: yeni, doğruluk iddiası yazarların; Kraken: üretimde | Azra Apache-2.0; Kraken Apache-2.0; Transkribus platform koşulları | Hugging Face API, PyPI, arama özeti |
| 7 | **れきちず / Rekichizu** (MIERUNE, Japonya) [S7][S8] | Edo dönemi haritasını **bugünkü web haritası tasarımıyla** yeniden çiziyor; vektör karo, MapLibre `style.json` herkese açık, döndürülebilir, 3B arazi. “Eski haritanın kendisini göstermek” ile “eski şehri modern haritacılıkla çizmek” arasında üçüncü yol. Dört dönem haritamızın **vektör sürümü** için doğrudan örnek (bizde geo.json zaten var). | Üretimde | Ticari lisans “yakında”; stil URL'si açık | Site HTML'i, INTERNET Watch haberi |
| 8 | **@allmaps/maplibre** (beta.44, MIT) + **pmtiles** 4.5 (BSD) + **OpenSeadragon** 6.1 (BSD) [S47][S48][S49] | Allmaps 07'de vardı; yeni olan, georeferanslı eski paftayı **tarayıcıda anında eğip** MapLibre haritasına bindiren eklenti ve tek dosyalık karo arşivi (pmtiles: sunucusuz, Vercel'den statik). OpenSeadragon ise Lorichs'in 11 m'lik panoraması için derin yakınlaştırma; 3B değil ama telefonda en hafif “gezinme”. | Kullanılabilir (Allmaps eklentisi beta) | MIT / BSD-3 | npm |

### 3. Yeni keşifler: mimarinin kuralları (biçim grameri, kitaptan kural)

| # | Ne | Neden ilginç | Olgunluk | Lisans | Doğrulama |
|---|---|---|---|---|---|
| 9 | **Yingzao Fashi parametrik kurucu** (Shi Yan, 13 Ara 2026) [S12] | 1103 tarihli Çin mimarlık el kitabını tarayıcıda parametrik oyuncağa çevirmiş: taban, kat, çatı, sütun değişiyor, bina parçalarına ayrılıyor, kesit alınıyor, malzeme listesi ve OpenSCAD kaynağı, metne kaynak gösterimi. Bize **yöntem dersi**: kural kaynağı yazılı bir eser olunca “temsilî ev” uydurma olmaktan çıkar. | Deneysel (yazar hata olabileceğini söylüyor) | Belirtilmemiş | HN gönderisi + site |
| 10 | **Türk evi biçim grameri** — Çağdaş 1996 (*Environment and Planning B*, İTÜ) [S13]; sofa merkezli gramer (Erem & Abbasoğlu Ermiyagil 2016) ve Processing'e aktarılmış uygulaması (Güzelci 2014) [S14] | Anadolu ve Rumeli'de beş yüzyıllık ev örneklerinden çıkarılmış, **ev planı üreten parametrik kurallar**. Ahşap evin planı ve kütlesi (sofa, oda, çıkma) için yayımlanmış ölçüt; 07'deki ev üreticisine akademik dayanak. | Akademik, olgun (30 yıllık literatür) | Makale telifli; **kural bilgisi** kendi kodumuzla kullanılabilir | RePEc özeti, arama özetleri |
| 11 | **Sinan camileri için tarif grameri** (TU Delft/TU/e, “Typological descriptions as generative guides for historical architecture”) [S15]; Şener & Görgül 2008 cami gramer yazılımı (İTÜ JFA) ve Sinan camilerinin mukarnas gramerleri (*Heritage Science* 2022) [S16] | Klasik dönem camilerini bir ontolojiyle parametrik tarif edip örnek üretiyor. 08'deki parametrik kubbe-minare kitine “oran ve kütle sırası” kuralı verir. | Akademik | Makale | Arama özeti; TU Delft sayfası bu oturumda okunamadı |
| 12 | **Risâle-i Mi'mâriyye** (Cafer Efendi, 1614; Crane'in tıpkıbasım + çevirisi, Brill 1987) [S17] | Sedefkâr Mehmed Ağa üzerine Osmanlı mimarlık risalesi; ölçü ve terim sözlüğü içerir. Yingzao Fashi'nin Osmanlı karşılığı gibi kullanılabilir mi, **ölçü içeriği bu turda doğrulanmadı**. | Birincil kaynak | Metin kamu malı; çeviri telifli | Cambridge/Zenon kayıtları |
| 13 | **ProxyBuild** (arXiv 2609.23386), **ProcGen3D** (arXiv 2511.07142), **Pro-DG** (arXiv 2504.01571, CGF 2026) [S19][S20][S21] | Görüntüden **düzenlenebilir kural/program** çıkarma: ProxyBuild yazıdan parçalı bina; ProcGen3D tek resimden prosedürel çizge (MCTS ile resme sadık); Pro-DG cepheden hiyerarşik düzen çıkarıp kat ekleme/pencere taşıma. 09 “yapay zekâ simge yapı için yanlış araç” diyordu; bunlar ise **çıktısı kural olan** yapay zekâ, ki dürüstlük için daha uygun (kural okunabilir, düzeltilebilir). | Araştırma | Kod durumu tek tek bakılmadı | arXiv |
| 14 | **ProcTex** (arXiv 2501.17895, Eurographics 2026) [S23] | Prosedürel bir şekil **ailesinin** hepsine tutarlı, etkileşimli hızda doku üretimi. Binlerce evin ahşap/sıva dokusunu tek tarzda tutmak (B yolu) için. | Araştırma | — | arXiv + EG 2026 programı |
| 15 | **Commonplace kernel** (Aralık 2026) [S40] | Mimarlık için yazılmış, %100 TypeScript, tarayıcıda çalışan geometri çekirdeği; MCP sunucusu var (dil modeli doğrudan modelleyebiliyor). Kubbe, kemer, sur dişi gibi katı model işlemleri için three.js'in eksik yanı. | Erken | Apache-2.0 | HN gönderisi + test sayfası |

### 4. Yeni keşifler: tarayıcıda yaşayan tarihî ve stilize şehirler (2026)

| # | Ne | Neden ilginç | Olgunluk | Lisans | Doğrulama |
|---|---|---|---|---|---|
| 16 | **Akrotiri–Thera, MÖ 1628** (Chad Justice, Ara 2026) [S18] | Yukarıda Kısaca 1. Tek HTML ~200 kB, hiç model/resim/ses dosyası yok; 463 bina izi, **kanıt katmanı** (19 kazı / 13 yeniden kurma / 420 kural); GLO-30 + EMODnet; London Charter öz denetimi; ses Web Audio ile canlı üretiliyor. Eksikleri: three.js yok (yalın WebGPU), telefon “deneysel”, arkeolog denetimi yok. | Kullanılabilir demo | Kod MIT; veri CC BY / CC BY-SA | GitHub sayfası |
| 17 | **Museum of Ages** (Ekim 2026) [S29] | Leonardo müzesi; her durak **dört dereceli etiket**: belgelenmiş / yeniden kurulmuş / varsayımsal / bilinmiyor; ayrıntı görünümünde kaynaklar. WebGPU, yoksa WebGL2; dokular CC0 taramalardan; 7 dil; amacı hastalık/engel yüzünden müzeye gidemeyenler. 16'nın etiket şemasının **yaşayan, sade bir örneği**. | Üretimde | Site; kod açık değil | HN + site |
| 18 | **WITHIN / 入画** (Ekim 2026) [S30] | *Qingming Irmak Kıyısı* tomar resmini kodla üretilmiş, gezilebilir 3B sahneye çeviriyor: kaydırmalı rehberli tur, yörünge, yürüme, gün/akşam/gece; tekrar eden binalar örneklemeli; “arkeolojik değil, **sanatsal yorum**” diye etiketli. Matrakçı 1537 ve Lorichs 1559 için **A ile C arasında köprü**: gravürden yapay zekâ sahnesi yerine gravürün **kodla yorumu**. | Kullanılabilir | MIT (üçüncü taraf varlıklar ayrı) | Forum + GitHub |
| 19 | **Warsaw in voxels** (Kas 2026) [S22] | Tarih/saat/hava kaydırıcısı, tıklanınca yayaya dönüşen kalabalık; **gece pencere ışıkları 324 tarihli fotoğraftan**, yaprak zamanı fenoloji kayıtlarından, kar ERA5'ten. Telefonda **750 bin üçgen** tavanı, kare süresine göre kendini ayarlayan çözünürlük, LiDAR–OSM yükseklik çapraz denetimi. | Üretimde | Kod MIT; veri ODbL + GUGiK | GitHub + HN |
| 20 | **ajacc.io** (Aralık 2026) [S31] | Bütün Ajaccio kenti açık kadastro + LiDAR'dan **kuralla**, anıtlar fotoğraftan elle; düz renk + çizgi (**ligne claire / çizgi roman**) üslubu; 60 m karolar; telefonda dokunmatik. “Binalar kurala, anıtlar ele uyar” ilkesi 02'nin bulgusuyla aynı; üslup ise minyatürün düz renk + kontur diline yakın. | Üretimde | Site; kod açık değil | Forum + site |
| 21 | **AFK City** (Kas 2026) [S32] | three.js **r186**, binalar BatchedMesh, araç/ağaç InstancedMesh; **gölge ve su yansıması için gerçek şehir yerine vekil kutular** (şehir bir kez çiziliyor); telefondan masaüstüne kalite kademeleri; şehir izlerken kendini kuruyor. “Şehir büyüyor” dönem geçişi ve telefonda gölge maliyeti için. | Üretimde | Kapalı | Forum |
| 22 | **Stillwater** (Ara 2026) [S33] | Tek yükselti düzlemi, köşe gölgelendiricide **iki sahnenin yüksekliğini kaydırmayla karıştırıyor** (“dağlar denizden yükseliyor”, kesme yok); ağaçlar aynı fonksiyonla zemine oturuyor; tek geçişte bloom + tilt-shift + gren. Dönemler arası kıyı değişimi (Yenikapı limanının dolması, Haliç kıyısı) için tam bizim ihtiyaç. | Kullanılabilir | MIT | Forum + GitHub |
| 23 | **Masjid al-Haram kalabalığı** (Eyl 2026) [S34] | 5.000 ajan, **sosyal kuvvet** modeli, yoğunluk–hız bağı (Kâbe yakınında kalabalık kendiliğinden yavaşlıyor), kapıdan giriş-çıkış, namaz saflarına geçiş; 5.000 ajanda tek çekirdekte 10,6 ms/adım (30 Hz). Bayram namazı, Hipodrom, cuma çıkışı gibi “kalabalığın bir amacı olduğu” sahneler için. Telefon kare hızı ölçülmemiş. | Kullanılabilir | MIT | GitHub sayfası |
| 24 | **Tides of Fortune** (Kas 2026) [S24] | **6 parametrik gövdeden 27 gemi tipi**, kod ile yelken ve arma, 12 Gerstner dalgası GPU'da + aynı dalganın CPU kopyası (gemi gördüğün yüzeyde yüzüyor, yalpalıyor), 200 m ötede hafif gövde; tamamı ~700 kB. Kadırga, karaka, kayık için **fikir**; kod lisansı ticari olmayan kullanım (PolyForm NC) olduğundan alınamaz. | Üretimde (masaüstü) | PolyForm Noncommercial 1.0 | Forum + GitHub |
| 25 | **Swatow 2000** (son güncelleme Ara 2026) [S26] ve **Anthousa** (son güncelleme Kas 2026) [S25] | Swatow: eski Shantou sokakları WebGPU ile, kaynak/tahmin ayrımı ayrı belgede (`references.md`), aynı sahne film de üretiyor (bizim video hattımız gibi). Anthousa: Boğaz arazisinde **kurmaca** “büyüyen kent”; “yapay zekâ önerir, kod karar verir” ilkesi ve her itmede çalışan görsel denetim (silüet IoU, karo dikişi kapısı) **iyi**, kaynaksız kurmaca tarih **kötü** örnek. | Swatow kullanılabilir; Anthousa deneysel | İkisi de MIT | GitHub sayfaları |
| 26 | **hex-map-wfc** (Felix Turner, Mar 2026) [S35] | three.js WebGPU + TSL ile dalga fonksiyonu çöküşü (WFC): 4.100 altıgen, yol/nehir/kıyı/köy, tohumla belirleyici, ~20 s. Byzantion öncesi kıyı köyleri ya da surdışı bostan/bağ dokusu için kuralla “doku”. | Kullanılabilir | MIT, 448★ | Makale + GitHub |

### 5. Yeni keşifler: yapay zekâyla üslup (C ve B yolu için)

| # | Ne | Neden ilginç | Olgunluk | Lisans | Doğrulama |
|---|---|---|---|---|---|
| 27 | **Isometric Istanbul'un yöntemi** (Yahya Bedirhan Pak, Eki 2026) [S27] | İBB 3B İstanbul'dan sabit izometrik açıyla 24.601 karo alınıyor; **öğretmen model** (GPT Image 2.5) 1.176 örneği çiziyor, her biri elle onaylanıyor; **öğrenci model** (Qwen-Image-2.1-Turbo) bu örneklerle eğitilip bütün şehri sekiz adımda çiziyor; bloklar örtüşüyor, dikiş yumuşatılıyor; 16 RTX 5090 + 20 RTX 3090. Kaynak tablosu ve lisanslar açıkça yazılı. 02'deki “yöntem doğrulanmadı” notunu kapatır. Dikkat: öğrenci modelin lisansı **Qwen Research License** (ticari değil). | Üretimde | Harita ticari değil; İBB Açık Veri Lisansı | Site belgeleri (TR/EN) |
| 28 | **tiny.london** (Boris Starkov, Eki 2026) [S28] | Karo karo çizdirmenin sınırını sayıyla gösteriyor: 169 sınırın **55'inde görünür dikiş** (çatı deseni, ağaç üslubu, su tonu kırılıyor). Çözüm: şehri **tek gizli (latent) görüntü** olarak örtüşen pencerelerle arındırmak → dikiş oluşacak yer yok. Öğretmen çıktıları render ve OSM'ye karşı otomatik denetleniyor (%31 ret); LoRA tek H100'de 3 sa 50 dk; son çizim 31 GPU-saat; toplam ~70 H100-saat. Önceki isometric.nyc deposu MIT. **Bize:** dönem maketimizi (A) sabit kamerayla çizip, onaylı birkaç yüz örnekle eğitilmiş bir üslup modeliyle **minyatür/gravür karosuna** çevirmek; telefona yalnız WebP karo gider (3B yük yok). Tarihsel dürüstlük için güzel yanı: geometri bizim kanıtlı maketimiz, yapay zekâ yalnız “fırça”. | Üretimde (yöntem) | isometric.nyc kodu MIT; Qwen modeli araştırma lisansı | Yöntem sayfası |
| 29 | **Palette-Adapter** (arXiv 2509.02000, Eurographics 2026) [S36] | Görüntü üreten modeli **verilen renk paletine** bağlıyor, istenmeyen tonları bastırabiliyor. Her dönem için DESIGN.md paletine sadık yapay zekâ görseli; “yapay zekâ kokmasın” için. | Araştırma | — | arXiv + EG programı |
| 30 | **Mürekkep → suluboya açılışı** (Invi & Tation, Ara 2026) [S37]; **guilloche çizgi kalınlığı** [S38]; **Graph-based Black and White Stylization** (Mould ve ark., EG 2026) [S39] | Kaydırdıkça resmi önce mürekkeple çizen, sonra rengi suluboya yayılmasıyla dolduran three.js gölgelendiricisi (ürün kapalı, teknik anlatılıyor); guilloche desende **çizgi kalınlığını değiştirerek** ton verme (gravür taramasının özü); siyah-beyaz üslup için çizge tabanlı yöntem. Gravür/minyatür NPR'ı (fotogerçekçi olmayan çizim) için üç farklı kaynak. | Teknik fikir / araştırma | Invi kapalı; diğerleri yayın | Forum, Mastodon, EG programı |

### 6. Yeni keşifler: eski fotoğraf, kamera, ses, koku, erişilebilirlik, yerel dil modeli

| # | Ne | Neden ilginç | Olgunluk | Lisans | Doğrulama |
|---|---|---|---|---|---|
| 31 | **HistReNeRF** (arXiv 2608.15420, Ağu 2026) [S42] + **fSpy** [S43] | Arşiv fotoğrafının **çekildiği kamera konumunu** bugünkü sahnenin içinde buluyor (230 arşiv fotoğrafı, 3 Avrupa simge yapısı). fSpy ise tek fotoğraftan kaçış noktalarıyla kamerayı eşleyen ücretsiz araç (Blender eklentisi var). Bize: Abdullah Frères/Sébah fotoğraflarını 3B sahnemizde **tam doğru açıdan** göstermek: kamera o noktaya uçar, fotoğraf sahnenin üstüne oturur, “1890'da buradan böyle görünüyordu” (yeniden fotoğraflama). Kanıtı en güçlü “canlandırma” bu. | HistReNeRF araştırma; fSpy olgun | fSpy GPL-3.0 (araç olarak kullanılır, koda girmez) | arXiv, GitHub |
| 32 | **Odeuropa Koku Tarihi Ansiklopedisi** [S44] + **Virtual Vauxhall Gardens** (arXiv 2505.13612) [S45] | Ansiklopedi 1600–1920 arası ~120 kokunun hikâyesi, 2 milyondan çok “burun tanığı” kaydı. Vauxhall, VR'da koku cihazıyla sahne eşlemeyi ölçmüş. Biz koku cihazı kullanmayız; ama “bu sokak neye kokardı” kartı (balık, katran, kahve, tabakhane) **kaynaklı metin** olarak sayfaya duyusal katman ekler. İstanbul maddesi bulunamadı. | Ansiklopedi üretimde | Site koşulları okunmadı | Site + arXiv |
| 33 | **Europeana API ses araması** [S46]; **Maksudyan, *Acoustics of Empire*** (OUP 2024) [S51]; Koç Ü. *Soundscape of Istanbul* [S52] | Europeana'da “Istanbul” ses kaydı 518; lisans süzgeciyle bakınca 406'sı telifli, CC BY 1, CC BY-SA 1, geri kalanı NC; Naturalis'in 104 kuş kaydı (martı vb. için bakılabilir, NC). Maksudyan İstanbul'u sınıf ve dine göre ayrışan “ses manzaraları” olarak yazıyor: ezan/çan/çarşı sesinin **hangi mahallede** duyulacağına tarihçi dayanağı. Koç arşiv sayfası bu turda **404** verdi. Ayrıca Akrotiri ve Tides of Fortune sesi dosyasız, Web Audio ile **canlı üretiyor** (rüzgâr, dalga). | Kaynak | Kayıt kayıt değişir | Europeana API (api2demo anahtarı), arama özetleri |
| 34 | **Tarayıcıda yerel dil modeli**: Bonsai 1,7B 1-bit (Hugging Face, Nis 2026, **290 MB**) [S41]; @mlc-ai/web-llm 0.2.89, @huggingface/transformers 4.3.2, @wllama/wllama 4.1.0 [S53]; WebGPU dağıtım yükü ölçümü (arXiv 2604.02344) [S54] | “Şehirle konuş” rehberi sunucusuz, ücretsiz çalışabilir. Ama 290 MB indirme, telefonda ısınma, Türkçe kalitesi belirsiz; WebGPU'nun işlem başına doğrulama yükü (Vulkan'da 24–36 µs, Metal'de 32–71 µs) küçük modellerde bile hissediliyor. Bizim için öneri: **Kâtip'i (sunucu) kullan**, cevabı yalnız doğrulanmış senaryo ve yer kartlarından (K1–K135) üret. | Deneysel | Apache-2.0 / MIT | HF API, npm, arXiv |
| 35 | **Touch Mapper** [S55] ve **Cloudburst** (tactile.earth, Ara 2026) [S56] | Touch Mapper OSM'den (OSM2World ile) **3B baskıya / kabartma baskıya hazır dokunsal harita** üretiyor; bir üniversitede kör öğrenci için kampüs haritası yapılmış. Sayfanın “dönem haritası”ndan dokunsal sürüm (sur, Haliç, yedi tepe) erişilebilirlik için ucuz ve anlamlı bir ek. Cloudburst, kabartma haritaya su döküp aktığını gösteriyor: Haliç'in ve Lykos vadisinin şehri nasıl biçimlendirdiğini anlatmak için oyunsu fikir. | Touch Mapper üretimde; Cloudburst sanat projesi | Touch Mapper **AGPL-3.0** (servis olarak kullanılır; koda alınmaz) | GitHub + HN |
| 36 | **Türkiye'den 2023–2025 çalışmaları**: Kersten & Büyüksalih 2025 (BİMTAŞ + HafenCity: Rumeli Hisarı, Selimiye VR) [S57]; Buhur vd. 2023 (İBB LiDAR'dan Eminönü LoD3, oyun motoru + OSM) [S58]; antik kentlerde 15 sanal rekonstrüksiyon projesinin karşılaştırması (JASA 2023, Yaşar Ü.) [S59] | Hiçbiri Bizans/Osmanlı kent dokusunu kurmuyor (Türkçe ve Yunanca aramalarda **bulunamadı**; bu başlı başına bulgu: alan boş). Ama veri sahibini gösteriyor: **İBB/BİMTAŞ** Rumeli Hisarı lazer taraması ve Tarihî Yarımada hava LiDAR'ına sahip. Akademik iş birliği ya da izin istenecekse kapı burası. | Yayın | CC BY 4.0 (ISPRS); dergi | ISPRS sayfası, DergiPark |

### 7. Aranıp bulunamayanlar (bu da bilgi)

| Arama | Sonuç |
|---|---|
| Yunanca “Κωνσταντινούπολη ψηφιακή ανασύνθεση 3D” | Yalnız Byzantium 1200 ve Harvard Omeka sayfası; Yunan üniversitelerinden kent ölçeğinde proje yok [S60] |
| Almanca “Konstantinopel 3D Rekonstruktion” | Esri CityEngine örneği (02'de var), TU Darmstadt tek yapı projesi; kent modeli yok |
| Fransızca “reconstitution numérique Constantinople” | Collège de France 2025 “30 yıllık dijital Konstantinopolis” etkinliği (02/03'te var) |
| Rusça “Константинополь 3D реконструкция” | Yok; yalnız Rome Reborn haberleri |
| Çince “数字故宫/数字敦煌 + 3DGS” | Yöntem yazıları var, kurumların açık aracı yok; Song dönemi Suzhou (平江图) H-BIM çalışması ve L-sistemiyle antik Çin kenti üretimi (MTAP 2023) bulundu [S61] |
| Japonca “江戸 3D 復元” | Kent ölçeğinde 3B yok; ama Rekichizu (madde 7) ve EDO-Maps yer adı veritabanı var |
| Reddit, Bluesky | Bu oturumdan **erişilemedi** (403/boş yanıt); yerine HN, three.js forumu ve Mastodon tarandı |
| Kadir Has, Özyeğin, ODTÜ | İstanbul tarihî kent 3B projesi bulunamadı |

---

## Bize uygunluk

**A — yaşayan maket**
- *Yarar:* Akrotiri (kanıt katmanlı kural kenti), Türk evi ve cami gramerleri (kuralların kaynağı), ArchiveLens + bizim
  renk denememiz (ahşap/kâgir dağılımı 1900 kipi için gerçek veri), mapsnap (Goad/Pervititch georeferansı),
  Stillwater (dönem geçişinde yükselti karışımı), AFK City (telefonda gölge vekili), Warsaw (fotoğraftan sayılmış ışık
  oranları), Masjid al-Haram (amaçlı kalabalık), hex-map-wfc (kırsal doku).
- *Yaramaz:* Tides of Fortune kodu (lisans), Anthousa (kurmaca), Commonplace kernel şimdilik gereksiz (08'in kiti yeterli).
- *Neden:* A'nın en zor işi veri ve kural; bu bulgular ikisini de “kaynaklı” hâle getiriyor.

**B — gerçekçi canlandırma**
- *Yarar:* ProcTex (tutarlı doku ailesi), Pro-DG (cephe düzeni), Palette-Adapter (palete sadık doku/görsel),
  HistReNeRF/fSpy (eski fotoğrafları ön-render uçuşlarına tam açıyla bindirmek).
- *Yaramaz:* çoğu araştırma kodu; üretime girmeden önce kod/lisans tek tek yoklanmalı.

**C — yapay zekâ sahneleri**
- *Yarar:* Isometric Istanbul / tiny.london hattı (bizim maketimiz + üslup modeli = minyatür karoları; telefonda
  en ucuz “zengin” görüntü), WITHIN (gravürün kodla yorumu, “sanatsal yorum” etiketi), splat-transform'un çarpışma ağı
  (splat sokakta yürüme), Museum of Ages'in dört dereceli etiketi.
- *Yaramaz:* Qwen-Image'ın araştırma lisansı (herkese açık sitede kullanmadan önce lisans okunmalı; 17'ye not),
  tarayıcıda yerel dil modeli (ağır, Türkçe belirsiz).
- *Neden:* C'nin riski “uydurma”; burada geometriyi kanıtlı maketten alıp yapay zekâyı yalnız üslup için kullanmak
  dürüstlük sorununu büyük ölçüde çözüyor.

---

## Denemeler

**Pervititch paftasında renkten malzeme (ArchiveLens'in renk adımı), scratchpad: `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a19/hsv_test.py`**

- Girdi: *Stamboul – secteur Kutchuk-aghia Sofia*, J. Pervititch 1922–23, revize Nisan 1924, pafta 10; Commons'ta
  **kamu malı** (BnF taraması), 1920 × 2233 px sürümü. Lejant (Commons) ile karşılaştırıldı: A sınıfı kâgir pembe/kırmızı,
  C sınıfı ahşap karkas sarı; B sınıfı ve “karma” yapılar renk + simge karışımı.
- Yöntem: PIL ile HSV'ye çevir, üç sabit eşik (sarı 30–55°, pembe 330–15°, yeşil 60–140°), 2 adım morfolojik açma,
  bağlı bileşen say. Hiç eğitim yok.
- Sonuç: **0,66 s**. Sarı (ahşap) piksellerin %9,5'i, 446 bileşen; pembe (kâgir) %3,3, 93 bileşen. Görsel bindirmede
  Küçük Ayasofya, medrese, “Écuries de la Préfecture” ve hamam pembe; mahalle dokusu sarı çıktı; sınıflar temiz ayrıldı.
- Sınırlar: bileşen sayısı bina sayısı değil (parsel çizgileri binaları böler, bitişikler birleşir); bahçe yeşili
  soluk olduğundan eşik altında kaldı; B sınıfı ve karma yapılar ayrıştırılmadı; kat sayısı (“2”, “2½”, “3 E.”) için
  OCR/görsel-dil modeli gerek. Yani **malzeme dağılımı hazır, bina bina envanter için bina izi ayrımı (madde 2–4) gerek.**
- Lisans: pafta kamu malı; indirilen görsel ve bindirme yalnız scratchpad'de (`dl/overlay.jpg`), depoya konmadı.

---

## Açık kalanlar / doğrulanamayanlar

- **Goad paftalarının hazır georeferanslı sürümü:** arama özeti, MIT Kütüphaneleri haberinin “georeferanslı sürümler
  Harvard Geospatial Repository'de” dediğini aktarıyor; haber sayfası artık “bulunamadı” veriyor, Archnet Vercel denetimine
  takıldı, Harvard/MIT GeoBlacklight aramaları bu oturumdan yanıt vermedi. **Doğrulanmadı.** Doğruysa 04'teki “kendimiz
  oturtmalıyız” işi kısalır; ilk iş olarak bakılmalı.
- Blender 5.3'ün “Gaussian splat desteği” HN başlığında geçiyor, resmî sürüm sayfasının metninde bulunamadı. Doğrulanmadı.
- Azra-1-Mini'nin doğruluk iddiaları yazarların kendi ölçümü; Alman Mavileri yazılarında denenmedi.
- Sinan tarif grameri makalesinin (TU Delft) künyesi ve yılı arama özetinden; sayfa okunamadı.
- Risâle-i Mi'mâriyye'nin ölçü/oran içeriği doğrulanmadı.
- Koç Ü. *Soundscape of Istanbul* sayfası 404; arşivin bugünkü yeri ve lisansı bilinmiyor.
- Superhive (Mosque & Minaret Generator) bu turda açılamadı; VAT-blender-addon'un lisansı sayfada görünmüyor.
- Reddit ve Bluesky taranamadı.
- Not: Commons'tan görsel indirirken bir istekte kullanıcı aracısı (User-Agent) dizesine projenin adı yazıldı; içerik
  yalnız kamu malı bir görsel isteğiydi, başka bilgi gönderilmedi. Sonraki isteklerde genel ad kullanıldı.

---

## En umut verici 7 (ve neden)

1. **Akrotiri–Thera şablonu** [S18] — Aynı yükselti verisi, aynı “kanıt katmanı” dürüstlüğü, tek dosyalık hafiflik.
   A pilotunun (1453) mimarisini kopyalamak için en kısa yol; MIT.
2. **Pervititch/Goad'dan malzeme ve kat: renk eşiği + ArchiveLens + mapsnap** [S1][S3] — Bu gece 0,66 s'de çalıştı.
   1900 kipinde **gerçek** ahşap/kâgir dağılımı, “temsilî ev” yerine “kanıtlı ev” demek; ardından mapsnap ile yarı
   otomatik georeferans.
3. **Maket → üslup modeli → minyatür karoları (Isometric Istanbul + tiny.london hattı)** [S27][S28] — Telefonda 3B
   yükü olmadan “zengin” bir dönem görüntüsü; geometri bizim, yapay zekâ yalnız fırça. Kiralık GPU ile ucuz; lisans
   (Qwen araştırma lisansı) ayrıca çözülmeli.
4. **Yayımlanmış mimari gramerler (Çağdaş 1996 Türk evi, Sinan camileri) + Yingzao Fashi örneği** [S12][S13][S15] —
   Ev ve cami üreticisini akademik kurala bağlar; sayfanın “nasıl kurduk” notu için de güçlü malzeme.
5. **Eski fotoğrafı kamera açısıyla sahneye bindirmek (fSpy / HistReNeRF)** [S42][S43] — Ucuz, etkileyici ve
   kanıtın kendisini gösteren bir “imza an”; 1890 fotoğrafı ile maketin aynı karede buluşması.
6. **Museum of Ages'in dört dereceli etiketi + Warsaw'un “fotoğraftan sayılmış canlılık” ilkesi** [S29][S22] —
   16'daki dürüstlük şemasını okurun anlayacağı sadelikte uygulamak; canlılığı süs değil veri yapmak.
7. **Stillwater'ın yükselti karışımı + AFK City'nin gölge vekilleri** [S33][S32] — Dönem geçişinde kıyının ve
   şehrin dönüşümünü kesmeden göstermek ve bunu telefonda ucuza yapmak; ikisi de r186/WebGL2 ile bizim yığında çalışıyor.

---

## Kaynaklar

Hepsine erişim: 2026-12-20.

- [S1] Dan Vanderkam, “Introducing mapsnap” (10 Eyl 2026) — https://www.danvk.org/2026/09/10/mapsnap.html — OCR + OSM kavşak + RANSAC ile otomatik georeferans.
- [S2] danvk/mapsnap — https://github.com/danvk/mapsnap — Apache-2.0, 24★.
- [S3] ArchiveLens, arXiv 2610.35606 — https://arxiv.org/abs/2610.35606 — Sanborn'da YOLO bina izi + HSV malzeme + VLM öznitelik.
- [S4] MapReader (PyPI 1.8.3, 13 Eyl 2026) — https://pypi.org/project/mapreader/ — MIT.
- [S5] Few-Shot Segmentation of Historical Maps, arXiv 2506.21826 — https://arxiv.org/abs/2506.21826 — ICDAR 2025.
- [S6] LIGHT, arXiv 2506.22589 — https://arxiv.org/abs/2506.22589 — ICDAR 2025, harita yazılarını bağlama.
- [S7] れきちず (Rekichizu) — https://rekichizu.jp/ — MapLibre style.json herkese açık, ticari lisans “yakında”.
- [S8] INTERNET Watch, 22 May 2024 — https://internet.watch.impress.co.jp/docs/column/chizu/1593240.html — vektör karoya geçiş, 3B arazi.
- [S9] OttomanNLP/Azra-1-Mini-0.8b — https://huggingface.co/OttomanNLP/Azra-1-Mini-0.8b — Apache-2.0, 7 Ağu 2026.
- [S10] kraken (PyPI 7.3, 4 Ara 2026) — https://pypi.org/project/kraken/ — Apache-2.0 OCR/HTR motoru.
- [S11] Transkribus, Ottoman Turkish Print — https://www.transkribus.org/en/model/ottoman-turkish-print — platformda ücretsiz model.
- [S12] Show HN: Yingzao Fashi parametric builder (13 Ara 2026) — https://news.ycombinator.com/item?id=50877427 ve https://shi-yan.github.io/yingzaofashi/
- [S13] Çağdaş, G. (1996) “A Shape Grammar: The Language of Traditional Turkish Houses”, *Environment and Planning B* 23(4) — https://ideas.repec.org/a/sae/envirb/v23y1996i4p443-464.html — DOI 10.1068/b230443.
- [S14] İKÜ açık erişim, “A Shape Grammar Based Expert System to Generate Traditional Turkish House Plan Layouts” — https://openaccess.iku.edu.tr/entities/publication/ef566dce-88db-44ac-8d3b-22f8fe35ebe5/full — Güzelci, Processing uygulaması (arama özeti).
- [S15] “Typological descriptions as generative guides for historical architecture” (Sinan camileri) — https://research.tudelft.nl/en/publications/typological-descriptions-as-generative-guides-for-historical-arch — arama özeti; sayfa okunamadı.
- [S16] Şener & Görgül 2008, İTÜ A|Z JFA — https://www.az.itu.edu.tr/jfa/article/view/577 ; Sinan mukarnas grameri, *Heritage Science* 2022 — https://link.springer.com/10.1186/s40494-022-00647-z
- [S17] Crane (çev.), *Risāle-i Miʿmāriyye* (Brill 1987), Cambridge RMES kaydı — https://www.cambridge.org/core/journals/review-of-middle-east-studies/article/risalei-mimariyye-an-earlyseventeenthcentury-ottoman-treatise-on-architecture-by-cafer-efendi-facsimile-with-translation-and-notes-by-howard-crane-studies-in-islamic-art-and-architecture-vol-1-126-pages-appendix-bibliography-index-to-arabic-persian-and-turkish-technical-terms-general-index-facsimile-in-83-blwh-plates-e-j-brill-leiden-1987-guilders-120-ca-5500/640A2BCBF348A11C704B7496C9A03C5C
- [S18] chadjustice25/akrotiri-thera-abyssal-garden — https://github.com/chadjustice25/akrotiri-thera-abyssal-garden — demo https://chadjustice25.github.io/akrotiri-thera-abyssal-garden/ ; MIT kod, CC BY/BY-SA veri.
- [S19] ProxyBuild, arXiv 2609.23386 — https://arxiv.org/abs/2609.23386
- [S20] ProcGen3D, arXiv 2511.07142 — https://arxiv.org/abs/2511.07142
- [S21] Pro-DG, arXiv 2504.01571 — https://arxiv.org/abs/2504.01571 — CGF 2026.
- [S22] stared/warsaw-vibe-voxel — https://github.com/stared/warsaw-vibe-voxel ; HN — https://news.ycombinator.com/item?id=50339221 — MIT, 54★.
- [S23] ProcTex, arXiv 2501.17895 — https://arxiv.org/abs/2501.17895 — Eurographics 2026.
- [S24] Tides of Fortune — https://discourse.threejs.org/t/96867 ve https://github.com/silvestroz/tides-of-fortune — PolyForm Noncommercial 1.0.0.
- [S25] changsheng0804-blip/Anthousa-live — https://github.com/changsheng0804-blip/Anthousa-live — MIT, kurmaca kent.
- [S26] ckdavid233/swatow-2000 — https://github.com/ckdavid233/swatow-2000 — MIT, WebGPU.
- [S27] Isometric Istanbul belgeleri — https://isometricistanbul.com/tr/docs ve https://yahyapak.dev/projects/isometric-istanbul — öğretmen/öğrenci model, GPU sayıları, lisans tablosu.
- [S28] Boris Starkov, “Drawing all of London as one image” (Eki 2026) — https://tiny.london/how/ — dikiş ölçümü, tek latent, maliyetler; isometric.nyc deposunun MIT olduğu bilgisi.
- [S29] Museum of Ages — https://museumofages.org/ ; HN — https://news.ycombinator.com/item?id=50085022
- [S30] WITHIN — https://discourse.threejs.org/t/95556 ve https://github.com/fatasia/within — MIT.
- [S31] ajacc.io — https://ajacc.io/en/ ; forum https://discourse.threejs.org/t/98779 — IGN Licence Ouverte 2.0 verisi.
- [S32] AFK City — https://discourse.threejs.org/t/96910 ; https://afkcity.com/
- [S33] Stillwater — https://discourse.threejs.org/t/98778 ; https://github.com/RuHRabin/stillwater — MIT.
- [S34] alzin/The-Great-Mosque-of-Mecca-Masjid-al-Haram — https://github.com/alzin/The-Great-Mosque-of-Mecca-Masjid-al-Haram — MIT.
- [S35] Felix Turner, “Building a Procedural Hex Map with WFC” — https://felixturner.github.io/hex-map-wfc/article/ ; https://github.com/felixturner/hex-map-wfc — MIT, 448★.
- [S36] Palette Aligned Image Diffusion, arXiv 2509.02000 — https://arxiv.org/abs/2509.02000
- [S37] Invi & Tation, three.js forumu — https://discourse.threejs.org/t/98817
- [S38] smithkm, guilloche çizgi kalınlığı (Mastodon) — https://mastodon.social/@smithkm/117636580853000656
- [S39] Eurographics 2026 bildiri listesi (Graph-based Black and White Stylization; ProcTex; MPACT) — https://kesen.realtimerendering.com/eg2026Papers.htm
- [S40] Commonplace kernel — https://commonplace-technologies.github.io/kernel/testbed/ ; HN https://news.ycombinator.com/item?id=50822260 — Apache-2.0.
- [S41] Bonsai 1-bit WebGPU — https://huggingface.co/spaces/webml-community/bonsai-webgpu ; HN https://news.ycombinator.com/item?id=47790827 — 290 MB.
- [S42] HistReNeRF, arXiv 2608.15420 — https://arxiv.org/abs/2608.15420
- [S43] fSpy — https://fspy.io/ ; https://github.com/stuffmatic/fSpy — GPL-3.0, 2,7k★.
- [S44] Odeuropa, Encyclopedia of Smell History and Heritage — https://encyclopedia.odeuropa.eu/
- [S45] Virtual Vauxhall Gardens, arXiv 2505.13612 — https://arxiv.org/abs/2505.13612
- [S46] Europeana Search API (ses, “Istanbul”, RIGHTS ve DATA_PROVIDER yüzleri) — https://api.europeana.eu/record/v2/search.json — 518 kayıt.
- [S47] @allmaps/maplibre (npm 1.0.0-beta.44) — https://www.npmjs.com/package/@allmaps/maplibre — MIT.
- [S48] pmtiles (npm 4.5.0) — https://www.npmjs.com/package/pmtiles — BSD-3-Clause.
- [S49] openseadragon (npm 6.1.1) — https://www.npmjs.com/package/openseadragon — BSD-3-Clause.
- [S50] PlayCanvas, “Turning a Gaussian Splat Into a Videogame” (22 Nis 2026) — https://blog.playcanvas.com/turning-a-gaussian-splat-into-a-videogame/ — `--collision-mesh`, streamed LOD.
- [S51] Maksudyan, “Acoustics of Empire” bölümü (PDF) — https://cmb.hu-berlin.de/fileadmin/user_upload/Maksudyan_Acoustics_of_Empire.pdf — arama özetinden.
- [S52] Koç Ü., Soundscape of Istanbul — https://soundscapeofistanbul.ku.edu.tr/en/?p=455 — bu turda 404.
- [S53] npm: @mlc-ai/web-llm 0.2.89, @huggingface/transformers 4.3.2, @wllama/wllama 4.1.0 — https://www.npmjs.com/
- [S54] WebGPU dispatch overhead, arXiv 2604.02344 — https://arxiv.org/abs/2604.02344
- [S55] skarkkai/touch-mapper — https://github.com/skarkkai/touch-mapper ; https://touch-mapper.org — AGPL-3.0, 227★.
- [S56] Cloudburst — https://tactile.earth/cloudburst/ ; HN https://news.ycombinator.com/item?id=50924255
- [S57] Kersten & Büyüksalih 2025, ISPRS Archives XLVIII-M-6-2025, 161–167 — https://isprs-archives.copernicus.org/articles/XLVIII-M-6-2025/161/2025/ — CC BY 4.0.
- [S58] Buhur vd. 2023, *Geomatik* — https://dergipark.org.tr/tr/pub/geomatik/article/1133484 — İBB LiDAR'dan Eminönü LoD3.
- [S59] “Mirasın Korunmasında Dijital Yaklaşım: Antik Kentlerde 3B Sanal Rekonstrüksiyon Uygulamaları” — https://gcris.yasar.edu.tr/handle/123456789/10508 — 15 projenin karşılaştırması (arama özeti).
- [S60] Harvard Omeka, “Virtual Recreation of Constantinople Under Byzantine Rule” — https://hum54-15.omeka.fas.harvard.edu/items/show/1442 — Yunanca aramanın tek kent ölçeği sonucu.
- [S61] “Procedural modeling and layout method for a generic ancient Chinese city” (MTAP 2023) — https://www.aminer.cn/pub/65733f62939a5f4082d7a20b/procedural-modeling-and-layout-method-for-a-generic-ancient-chinese-city — arama özeti.
- [S62] Pervititch, *Stamboul – secteur Kutchuk-aghia Sofia* (pafta 10) ve lejant, Wikimedia Commons (kamu malı) — https://commons.wikimedia.org/wiki/Category:Jacques_Pervititch%27s_maps_of_Istanbul-Fatih ve https://commons.wikimedia.org/wiki/File:Pervititch-Maps_of_Istanbul-Legend.jpg — deneyin girdisi.

Ek doğrulama kaynakları (aday tablosu): arXiv abs sayfaları (12 kimlik), registry.npmjs.org (three-vat, three.quarks,
@three.ez/instanced-mesh, mediabunny, astronomy-engine, spark-shadow, @sparkjsdev/spark, three, @playcanvas/splat-transform),
Sketchfab Data API (`/v3/models/9af1a809…`, `/v3/models/052aaa68…`), https://www.extendedmatrix.org/ ,
https://cv.iptc.org/newscodes/digitalsourcetype/ , https://diglib.eg.org/handle/10.2312/dh20253007 ,
https://www.w3.org/TR/compute-pressure/ , https://discourse.threejs.org/t/96133 (Cinderwake),
https://digitalproduction.com/2026/11/18/frankensplat-browser-gaussian-splat-training/ , https://idovir.com/ ,
https://ccrma.stanford.edu/groups/iconsofsound/auralizations/ , https://github.com/agargaro/octahedral-impostor ,
https://github.com/flement/VAT-blender-addon .
