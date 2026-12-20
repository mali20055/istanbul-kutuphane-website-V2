# 01 · Mevcut durum: `/tarih` bugün ne, yarın ne olmalı

Hazırlayan: Claude Code · 20 Ara 2026 · Ölçüm: yerel üretim derlemesi (`next start`), Playwright + Chromium, 19 Ara 2026

## Kısaca

- `/tarih` ("Şehrin Hikâyesi") bugün **17 bölüm, 82 an**dan oluşan, kaydırmayla ya da "İzle" düğmesiyle ilerleyen bir
  belgesel. Sahnelerin 36'sı harita, 27'si dönem görseli, 4'ü ön-render video, 5'i silüet.
- **Harita gerçek zamanlı 3B değil.** CSS dönüşümüyle kaydırılan ve büyütülen, gölgelendirilmiş bir **yükselti
  resmi** (Copernicus GLO-30'dan dört raster + AVIF ayrıntı karoları) ve üstünde GSAP ile çizilen SVG çizgiler
  (surlar, Mese, zincir, köprüler). Hiçbir dönemde **bina, meydan, liman, gemi, insan yok**. Kullanıcının
  "kara parçası" dediği şey tam olarak bu.
- 3B yalnız iki yerde var: (1) uçuş videoları three.js ile **çevrimdışı** kare kare çizildi; (2) sitenin başka bir
  sayfası (`/panel/plan`, K-30–K-33) zaten canlı three.js sahnesi, kalite seviyeleri ve kare süresi koruması
  çalıştırıyor. Bu kod ve deneyim yeni 3B harita için doğrudan kullanılabilir.
- Performans tavanı bugün de dar: masaüstünde kaydırırken ortalama ~39 fps, p95 kare 50 ms. Canlı 3B gelince
  bütçe baştan kurulmalı (14 numaralı belge).
- Elde zengin ve **yeniden kullanılabilir** bir temel var: doğrulanmış senaryo (K1–K135 kaynaklı), dönem tarihleri,
  34 yerin koordinatlı açıklaması, 12 simge yapının ölçülü silüet verisi, kıyı/sur/yol çizgileri, yükselti hattı.
  Yeni 3B sahne bunların **üstüne** kurulmalı, bunları atmamalı.

## Bulgular

### 1. Sayfanın yapısı

| Parça | Dosya | Ne yapar |
|---|---|---|
| Senaryo | `lib/tarih/film.ts` (999 satır) | Açılış, 17 bölüm, kapanış; her an bir `Stage` + metin + etiket (`rivayet`, `tartışmalı`, `şematik`…) |
| Zaman çizelgesi | `lib/tarih/timeline.ts` | Anları sıraya dizer, harita kamerasını (`fitCam`, `zoomPath`) ve raster/karo seçimini hesaplar |
| Sahne | `components/tarih/Stage.tsx` | Sabit, tam ekran arka plan; etkin an ±2 önceden yüklenir; harita ve silüet bir kez takılır (kamera sürekliliği) |
| Harita | `components/tarih/FilmMap.tsx` (429 satır) | Raster katmanlar CSS `transform` ile; çizgiler tam ekran SVG'de, `viewBox` kamerayla; DrawSVG ile çizim |
| Silüet | `components/tarih/Silhouette.tsx`, `lib/tarih/siluet.ts` | Salacak'tan gerçek arazi profili; 12 yapı (Ayasofya 537 … Yeni Cami 1665) gövde → kubbe → minare sırasıyla yükselir |
| Çizimler | `components/tarih/Drawings.tsx` | Ayasofya kubbe sistemi ve Hipodrom planı (SVG, ölçülü) |
| Medya | `components/tarih/FilmMedia.tsx` | Ken Burns'lü dönem görselleri (Commons), videolar |
| Kapanış atlası | `lib/tarih/atlas.ts` | 4 dönem (Byzantion, Konstantinopolis, Kostantiniyye, İstanbul), 30 yer (4 + 9 + 11 + 6), dokununca kamera iner |
| Seyir | `components/tarih/Film.tsx`, `Chrome.tsx` | IntersectionObserver ile etkin an; İzle kipi, klavye, tam ekran, müzik |
| Varlık hattı | `scripts/tarih/*` | `geo.py`, `harita/glo30.py → colorize.py → tiles.py`, `video/prep.py → render.cjs + scene.html`, `images.mjs`, `siluet.py` |

Toplam: bileşen ve kütüphane kodu ~6.700 satır.

### 2. Sahne türleri (82 an)

| Tür | Adet | Not |
|---|---|---|
| `harita` | 36 | 14 hazır görünüm (`VIEWS`: Boğaz, yarımada, akropol, Haliç, Galata…), 18 çizgi katmanı, ~40 işaret |
| `gorsel` | 27 | Commons'tan dönem eserleri, künyeli |
| `siluet` | 5 | bizans → fatih → bayezid → sinan → sultanahmet → yenicami |
| `video` | 4 | `ucus`, `bogaz`, `gemiler` (three.js ön-render, 1080p), `lorichs` (1559 panoraması üzerinde kayma) |
| `adlar` | 3 | şehrin adları |
| `grafik` | 2 | nüfus, 1477 hane sayımı |
| `ayasofya`, `hipodrom`, `atlas`, `acilis`, `epigraf` | 1'er | |

Bölümler ve tarihleri (yeni 3B sahnenin "dönem durakları" bunlardan çıkar):

| # | Bölüm | Tarih |
|---|---|---|
| I | Tarih öncesi | ~250.000 yıl önce – MÖ ~1000 |
| II | Byzantion | MÖ ~667 – MÖ 513 |
| III | Pers köprüsü | MÖ 513 – MÖ 478 |
| IV | Boğaz'ın bekçisi | MÖ 478 – MS ~70 |
| V | Roma'nın taşra şehri | MS ~70 – 324 |
| VI | Yeni Roma | 324 – 395 |
| VII | Surlar ve kubbe | 395 – 565 |
| VIII | Kuşatmalar çağı | 565 – 1081 |
| IX | 1204 | 1081 – 1261 |
| X | Galata ve iki hisar | 1261 – 1453 |
| XI | Elli üç gün | 6 Nisan – 29 Mayıs 1453 |
| XII | Yeniden kuruluş | 1453 – 1520 |
| XIII | Silüetin doğuşu | 1520 – 1600 |
| XIV | Lale ve yangın | 1600 – 1808 |
| XV | Köprü, buhar, tünel | 1808 – 1908 |
| XVI | İşgal ve kurtuluş | 1908 – 1923 |
| XVII | Metropol | 1923 – bugün |

### 3. Harita nasıl çalışıyor (ve neden "kara parçası")

- Altlık: Copernicus DEM GLO-30'dan dört raster (`z11` 1024 px, `z13` 1024 px, `z14` 1536 px, `dar` 1280 px; AVIF +
  WebP) ve ayrıntı karoları `public/tarih/harita/t/<düzey>/<sütun>-<satır>.avif`. Renklendirme `colorize.py`: deri-altın
  tonlu gölgeli kabartma, deniz koyu lacivert, kıyıda eş derinlik çizgileri (K-40).
- Kamera: `fitCam` görünümü güvenli alana sığdırır, `zoomPath` uzak görünümler arasında "uzaklaş-yaklaş" yayı çizer;
  hepsi tek bir kabın CSS `transform`'u. Eğim (pitch) yok, dönüş yok: harita hep **tepeden**.
- Çizgiler: `public/tarih/geo.json` (30 KB). Kaynakları Sémhur'un Konstantinopolis haritası (Commons, CC BY-SA), yükselti
  ve araştırma §23; bir kısmı açıkça `şematik` etiketli (akropol, Severus ve Konstantin surları, gemi güzergâhı).
- Dönem farkı yalnız **hangi çizgilerin** göründüğüyle anlatılıyor. Kıyı çizgisi bile bugünkü kıyı (yalnız
  `eskikiyi` katmanı Theodosius Limanı'nın eski kıyısını gösteriyor); Haliç'in, Yenikapı'nın, Sarayburnu'nun dönemle
  değişen kıyısı, dolgular, yapılar yok.

### 4. Varlık bütçesi bugün

| Klasör | Boyut |
|---|---|
| `public/tarih/ses` | 16 MB (yalnız çalınırsa iner) |
| `public/tarih/video` | 15 MB (her video MP4 + WebM, 0,9–2,9 MB; poster AVIF) |
| `public/tarih/img` | 13 MB |
| `public/tarih/harita` | 2,6 MB |
| `public/tarih/geo.json` | 30 KB |

Hepsi tembel yüklenir; ziyaretçi bir oturumda bunun ancak bir kısmını indirir (aşağıdaki ölçüm).

### 5. Ölçüm (19 Ara 2026, yerel üretim sunucusu)

| | 1440 px masaüstü | 390 px telefon (4× CPU yavaşlatma) |
|---|---|---|
| İlk yük | 1,34 MB | 1,23 MB |
| Baştan sona kaydırınca toplam | 7,5 MB (video 3,6, görsel 2,4, yazı tipi 0,69) | 5,7 MB |
| Ortalama kare hızı (kaydırırken) | ~39 fps | ~49 fps |
| p95 kare süresi | 50 ms | 33 ms |
| 50 ms'den uzun kare | 23 | 18 |
| LCP | ~0,3 s | ~0,3 s |
| Konsol hatası | yok | yok |

Yorum: LCP ve yük çok iyi; kare hızı vasat. Masaüstündeki düşüş büyük ölçüde büyük raster katmanlarının 1440 px'te
CSS ile ölçeklenmesinden ve video/görsel geçişlerinden. Telefonda (daha küçük katmanlar) daha iyi. Bu ölçüm başsız
Chromium'da, GPU'suz; gerçek cihazda sayılar farklı olur, ama **göreli** olarak 3B sahnenin bu bütçeyi
bozmaması gerektiğini gösteriyor. Ekran görüntüleri yalnız scratchpad'de (repoya konmadı).

### 6. Sitede zaten olan 3B yetenek

- `three` **0.187** bağımlılıklarda; `/panel/plan` (K-30–K-33) şunları çalıştırıyor: kalite seviyeleri
  (`components/plan/three/quality.ts`, düşük/orta/yüksek + "Otomatik"), sürekli çizimde yavaş kareler birikince seviye
  düşüren kare süresi koruması (`Plan3D.tsx`), GTAO + alan derinliği son işlemi (`post.ts`), birleşik geometri, gömülü
  AO, dokular. React Three Fiber kullanılmıyor; düz three.js + React sarmalayıcı.
- `scripts/tarih/video/scene.html`: yükselti ızgarası (z13 bütün Boğaz, z14 yarımada; 1,5× abartı) + harita dokusu +
  vektör kıyı (`Line2`) ile kamera anahtar kareleri; SS + MSAA + alt kare bulanıklığı. Yani **yükselti → three.js arazi**
  dönüşümü zaten yazılmış ve doğrulanmış.
- GSAP (tüm eklentiler), Motion; senaryo ve kamera zamanlaması GSAP zaman çizelgelerinde.

### 7. Kullanıcının istediği ile bugünkü arasındaki fark

| İstek (kullanıcının sözleri) | Bugün | Fark |
|---|---|---|
| "hangi dönemdeysek o döneme ait bir harita görelim" | Tek, bugünkü kıyılı yükselti resmi; dönem farkı yalnız çizgilerle | Dönem başına kıyı, yapı dokusu, sur, liman, mahalle |
| "binalar, meydanlar" | Bina yok (yalnız silüette 12 yapı, 2B) | Simge yapılar 3B, sıradan konut dokusu (binlerce ev), forumlar, meydanlar, Hipodrom |
| "canlı şeyler" | Hareket yalnız kamerada ve çizimde | Deniz, gemiler, insanlar, duman, ışık, gün-gece (12 numaralı belge) |
| "3 boyutlu" | Tepeden, eğimsiz | Eğik bakış, serbest ya da yönlendirilmiş kamera, yakınlaşınca ayrıntı |
| "çok önemli bir sayfa" | Belgesel akışı sağlam, kaynaklı | Akış korunmalı; 3B sahne anlatının hizmetinde (15 numaralı belge) |

### 8. Korunması gerekenler (yeni sahne bunları bozmamalı)

1. **Kaynak disiplini:** her bilgi araştırmada işaretli, tartışmalı olan etiketli, "uydurma görsel yok" ilkesi (K-37,
   `scripts/tarih/README.md`). 3B yeniden kurulum doğası gereği **yorum** içerir: bu, etiket sistemine yeni bir
   tür ("canlandırma", "yorum") eklemeyi gerektirir (16 numaralı belge).
2. **Kamera sürekliliği:** sayfanın en güçlü yanı tek bir haritada gezen kamera. 3B sahne de tek ve kalıcı olmalı.
3. **Okunaklılık:** metin perdeleri sahnenin önünde; 3B sahne arka planda kalmalı (kontrast, hareket azaltma).
4. **`prefers-reduced-motion`, klavye, tam ekran, İzle kipi**: hepsi bugün çalışıyor.
5. **Telefonda açılış:** LCP ~0,3 s; 3B sahne ilk boyamayı geciktirmemeli (önce poster/altlık, sonra sahne).
6. **Lisanslar:** Sémhur CC BY-SA, Copernicus atıf şartı, Commons künyeleri sayfada gösteriliyor (Sections.tsx).

### 9. Yeni 3B dünya sayfada nereye oturur: dört yerleşim

| Yerleşim | Nasıl | Artısı | Eksisi |
|---|---|---|---|
| **Y1. Harita perdelerinin yerine** | Bugünkü `FilmMap` (36 perde) canlı 3B sahneyle değişir; aynı `VIEWS` ve işaretler 3B kameraya çevrilir, dönem değişince sahne dönüşür | Kullanıcının tam istediği ("hangi dönemdeysek o dönemin haritası"); kamera sürekliliği korunur; tek sahne bütün sayfayı taşır | En büyük iş; 17 bölümün hepsi için dönem sahnesi gerekir; telefonda bütün sayfa 3B'ye bağlanır |
| **Y2. Kapanış atlasının yerine** | Sondaki "Şehrin haritası" (4 dönem, 30 yer) 3B olur; belgesel akışı şimdiki gibi kalır | Küçük, sınırlı, pilot için ideal; 4 dönem zaten tanımlı | Kullanıcının çoğu kapanışa kadar inmeyebilir; "her perdede dönem haritası" isteğini karşılamaz |
| **Y3. Ayrı "Şehirde gez" kipi** | Belgeselden bağımsız, serbest kameralı bir 3B kip (aynı sayfada bir düğme ya da `/tarih/gez`) | Belgeseli riske atmaz; serbest gezinti, yer kartları, dönem kaydırıcısı | İki ayrı deneyim; bakımı iki kat |
| **Y4. Karma (önerilen başlangıç düşüncesi)** | Tek bir 3B sahne motoru yazılır; önce Y2 (kapanış) ve bir pilot bölüm (ör. XI "Elli üç gün") onunla çalışır; sonra harita perdeleri bölüm bölüm Y1'e geçer; aynı motor Y3'ü de açar | Her aşamada sayfa çalışır, risk küçük adımlarla; pilot sonrası karar noktası | Geçiş süresince iki harita sistemi (2B raster + 3B) yan yana yaşar |

Bu belgenin önerisi Y4 (gerekçesi 15 ve 18 numaralı belgelerde sınanacak): sayfanın gücü olan belgesel akışını
kırmadan, 3B'yi önce dar bir yerde kanıtlamak. Kesin seçim PLAN-TASLAGI'nda ve kullanıcının kararıyla.

## Bize uygunluk (A/B/C)

- **A (yaşayan maket):** Altyapının çoğu hazır: arazi ızgarası (scene.html), three.js ve kalite seviyeleri
  (/panel/plan), koordinatlı yer listesi (atlas), yapı ölçüleri (siluet.ts), çizgiler (geo.json). Eksik: dönem kıyıları,
  yapı modelleri, ev dokusu, canlılık, sahnenin belgesel akışına bağlanması. **En doğal sonraki adım.**
- **B (gerçekçi canlandırma):** Bugünkü ön-render video hattı (`render.cjs`) B'nin "sinematik" yarısının küçük bir
  örneği. Daha gerçekçi ışık/malzeme için Blender/Unreal gibi bir ön-render ya da güçlü bir canlı sahne gerekir
  (11 numaralı belge).
- **C (yapay zekâ sahneleri):** Bugün sıfır. Sayfanın "yapay zekâyla üretilmiş tarihî görüntü yok" kuralı açıkça var
  (README); C ancak açık etiketle ("yapay zekâ canlandırması") ve kullanıcının onayıyla girer. Karar: 20 numaralı belge.

## Denemeler

- `scratchpad/arastirma/a01/olc.cjs`: Playwright ölçümü (yük, kare süreleri, LCP, konsol). Sonuçlar yukarıda §5.
- Ekran görüntüsü (1440): harita perdesi "Bölüm VI · Yeni Roma": tepeden, deri tonlu kabartma, koyu deniz; yapı yok.

## Açık kalanlar

- Gerçek telefonda (orta sınıf Android, iPhone) kare hızı ölçülmedi; bugünkü sayılar başsız Chromium'dan.
- `/panel/plan`'ın kalite seviyeleri gerçek cihazda denenmedi (CLAUDE.md §8).
- Ziyaretçilerin `/tarih`'te ne kadar kaldığı, hangi bölüme kadar indiği bilinmiyor (analitik yok). 3B yatırımının
  hangi bölümlere yoğunlaşacağı için faydalı olurdu (20 numaralı belgede soru).

## Kaynaklar

İç kaynaklar (repo, 20 Ara 2026 itibarıyla `claude/admiring-euler-bkzlsx`):

1. `lib/tarih/film.ts`: senaryo, görünümler, işaretler, katmanlar
2. `lib/tarih/timeline.ts`: `RASTERS`, karo düzeyleri, kamera
3. `lib/tarih/atlas.ts`: kapanış atlası, 4 dönem, 30 yer
4. `lib/tarih/siluet.ts`: 12 yapının ölçüleri (araştırma §24)
5. `components/tarih/FilmMap.tsx`, `Stage.tsx`, `Film.tsx`, `Silhouette.tsx`, `Drawings.tsx`
6. `scripts/tarih/README.md`: varlık hattı ve lisanslar
7. `scripts/tarih/video/scene.html`, `render.cjs`: three.js ön-render
8. `components/plan/Plan3D.tsx`, `components/plan/three/{quality,post,scene}.ts`: canlı three.js deneyimi
9. `docs/raporlar/tarih-arazi-netlik.md` (K-40), `tarih-anlatim-harita.md` (K-39), `tarih-netlik-muzik.md` (K-38)
10. `docs/DECISIONS.md`: K-37 … K-41
11. `docs/arastirma/istanbul-tarihi.md`: tarih araştırması, kaynaklar K1–K135
12. `docs/tarih-3b/ARASTIRMA_PROMPTU.md`: bu araştırmanın promptu

Dış kaynaklar:

13. Copernicus DEM GLO-30, https://registry.opendata.aws/copernicus-dem/ (erişim 20 Ara 2026)
14. three.js r187 sürüm notları, https://github.com/mrdoob/three.js/releases (erişim 20 Ara 2026)
15. Sémhur, "Map of Constantinople (1422)" vb., Wikimedia Commons, CC BY-SA, https://commons.wikimedia.org/wiki/User:Sémhur (erişim 20 Ara 2026)
