# GECE ARAŞTIRMASI: “Şehrin Hikâyesi” için dönem dönem yaşayan 3B İstanbul

> Bu promptu yapıştıran oturum için. Kullanıcı uyuyor; **en az 5 saat** araştırma yapacaksın ve sabah
> 15–20 belgelik bir araştırma dizisi, bir plan taslağı ve planlama promptu bırakacaksın. **Site koduna
> dokunmuyorsun.** Bu bir araştırma gecesi, uygulama gecesi değil.

---

## 0. Önce oku (her oturum başında ve her bağlam sıkıştırmasından sonra)

1. `CLAUDE.md` (özellikle §4 mutlak kurallar, §5 kalite çıtası). Üst klasördeki Akademik İnşaat CLAUDE.md'si geçersiz.
2. `docs/tarih-3b/arastirma/DURUM.md` varsa oku ve **kaldığın yerden devam et**. Yoksa oluştur (§7'deki biçimde).
3. Sayfanın bugünkü hâli:
   - kod: `components/tarih/*` (özellikle `FilmMap.tsx`, `Stage.tsx`, `atlas-store.ts`), `app/(app)/tarih/`;
   - veri: `public/tarih/` (harita altlıkları, ayrıntı karoları, `geo.json`, videolar), `scripts/tarih/*`;
   - kararlar: `docs/DECISIONS.md` K-37…K-41 ve A-25;
   - raporlar: `docs/raporlar/tarih-netlik-muzik.md`, `tarih-anlatim-harita.md`, `tarih-arazi-netlik.md`;
   - içerik: `docs/arastirma/istanbul-tarihi.md`, `docs/arastirma/tarih-senaryo.md`;
   - tasarım dili: `docs/DESIGN.md`, `docs/MOTION.md`.
4. Bu dosyanın tamamı.

---

## 1. Kullanıcının isteği (kendi sözleri)

> “Biz bir tarih sayfası yaptık ya. 3 boyutlu İstanbul haritası falan var. Ama bu çok düşük düzeyde kaldı. … O sayfada
> artık hangi dönemdeysek o döneme ait bir harita görelim. … Sadece kara parçası yerine o döneme ait binalar, meydanlar,
> canlı şeyler istiyorum. O sayfayı daha da geliştirelim, çok önemli bir sayfa orası.”
>
> “A'dan C'ye giden uzunca bir planlama yap. Bu planlamanın ilk adımı çok detaylı araştırma. İnternetin altını üstüne
> getirsin … Araştırma sadece belli kalıplara bağlı kalmasın; belki senin de bilmediğin yeni bir kütüphane veya 3B model
> aracı falan öğreneceğiz. Çok geniş kapsamlı istiyorum.”

Kullanıcıya önceden sunulan üç yol (bunlar **başlangıç noktası**; araştırma bunları sorgulayabilir, değiştirebilir,
yenilerini ekleyebilir):

- **A. Yaşayan maket:** müze maketi / minyatür havasında, kodla üretilmiş evler ve simge yapılar, gemiler, insanlar,
  duman. Ücretsiz, telefonda akıcı.
- **B. Gerçekçi canlandırma:** A'nın üstüne satın alınmış / yaptırılmış simge yapılar, gerçekçi dokular, sinematik
  çizilmiş (ön-render) uçuşlar.
- **C. Yapay zekâ sokak sahneleri:** dönem gravürlerinden üretilmiş, içinde gezilebilen sahneler (ör. Gaussian splat),
  “yorum” etiketiyle.

Hedef: A → B → C sırasıyla ilerleyen, **15–20 fazlık** ayrıntılı bir uygulama planı. Bu gece yalnız araştırma ve plan
taslağı; fazlar sonra, kullanıcı onayıyla uygulanacak.

---

## 2. Değişmez kısıtlar (araştırmayı bunlara göre süz, ama bunları da sorgulamaktan çekinme; çatışırsa yaz)

- **Sayfa:** `/tarih`, herkese açık, Next.js 16 + React 19 + three.js (r187) + GSAP. Vercel'de barınıyor.
  Varlıklar `public/` altından ya da ayrı bir depolamadan (CDN) gelebilir.
- **Cihazlar:** 390 px telefon (orta sınıf Android, iPhone) ve 1440 px masaüstü. Telefonda pil ve ısınma önemli.
  `prefers-reduced-motion` desteği şart. Mobil LCP < 2,5 s hedefi sayfa açılışı için geçerli; 3B sahne sonradan yüklenebilir.
- **Tema:** Orta Çağ İstanbul'u, el yazması, varak, minyatür. “Yapay zekâ kokmasın, kostüm olmasın” (`CLAUDE.md` §5).
- **Tarihsel dürüstlük:** uydurma yok. Kanıtı zayıf yeniden canlandırmalar “temsilî/varsayım” diye işaretlenmeli.
  Sayfanın tarihçi anlatımıyla (K-39) çelişmemeli.
- **Lisans:** kullanılacak her veri, model, doku, harita ve araç çıktısının lisansı açık olmalı. Repo **herkese açık**.
- **Para:** ücretsiz yollar öncelikli; ucuz ücretli yollar (aylık küçük abonelik, tek seferlik model alımı, saatlik GPU
  kirası) seçenek olarak sunulabilir. Pahalı yollar da yazılır ama ayrıca işaretlenir.
- **Bu gece yasak:** site koduna, `main`'e, canlı Firebase'e, Vercel ayarlarına dokunmak; hesap açmak, ödeme yapmak,
  API anahtarı istemek; telif altındaki bir şeyi indirip depoya koymak.
- **Bu gece serbest:** web araştırması, belgeleri okumak, npm/pip paketlerini **scratchpad'de** kurup küçük deneyler
  (ör. 10.000 evlik bir three.js sahnesinin kare hızı, bir splat dosyasının boyutu, glTF sıkıştırma oranı), ekran
  görüntüsü almak (kendi deneylerinin), bulguları belgeye yazmak.

---

## 3. Araştırmanın ruhu

- **Kalıplara bağlı kalma.** Bilinen araçları (three.js, CityEngine, Blender, Tripo, Spark…) doğrula ama asıl değer
  **bilmediğimiz** şeylerde. Her konuda bilinçli olarak “2025–2026'da çıkmış, adı az duyulmuş ne var?” diye ara.
- **Nerelere bakılır** (her başlıkta en az birkaçı):
  - GitHub (konu etiketleri, yıldız sırası, son 12 ayda yayımlananlar, “awesome-*” listeleri);
  - three.js forumu “Showcase” ve “Resources”, Babylon/PlayCanvas forumları, r/threejs, r/proceduralgeneration,
    r/GaussianSplatting, r/blender, Hacker News;
  - SIGGRAPH / SIGGRAPH Asia 2025–2026, Eurographics, CVPR/ICCV/ECCV 2025–2026 makaleleri, arXiv (cs.GR, cs.CV);
  - dijital miras: CIPA, ISPRS arşivleri, Digital Heritage kongreleri, “Time Machine” ağı, Europeana, Getty;
  - müze ve belgesel yapımcılarının yapım günlükleri (making-of), oyun stüdyolarının GDC konuşmaları;
  - Türk kaynakları: İBB, SALT Araştırma, İstanbul Araştırmaları Enstitüsü, istanbultarihi.ist, Dergipark, İTÜ/Marmara
    projeleri, Panorama 1453 Müzesi'nin yapım bilgileri.
- **Her iddianın kaynağı olsun.** Bağlantı + erişim tarihi. Doğrulayamadığını “doğrulanmadı” diye yaz. Fiyatları resmî
  sayfadan al; bulamazsan “teklif gerekir” de, uydurma.
- **Karşılaştır, sırala, öner.** Her belgede “bize ne yarar, ne yaramaz, neden” bölümü olsun. Listeyle yetinme.
- **Derinlik + genişlik dengesi.** Önce her başlığı genişçe tara, sonra en umut vericilerde derine in (belgelerini oku,
  örneklerini çalıştır, gerekiyorsa küçük deney yap).
- **Ağ kısıtı:** bu ortamın kabuk ağı yalnız bazı adreslere açık (npm, pypi, github vb.). Web sayfaları için WebSearch /
  WebFetch araçlarını kullan; bir site reddederse başka resmî kaynağa geç, aynı adresi zorlama.

---

## 4. Araştırma başlıkları ve belgeler

Çıktılar `docs/tarih-3b/arastirma/` altına. Her başlık bir belge (bazıları ikiye bölünebilir). **En az 15, en çok 22
belge.** Sıra önemli değil; numaralar düzen için.

| No | Belge | İçerik (asgari) |
|---|---|---|
| 01 | `01-mevcut-durum.md` | Bugünkü `/tarih` sayfasının envanteri: hangi perdeler, hangi 3B/harita/video varlıkları, boyutları, kare hızları (390/1440 ölçümü), zayıf yanlar. Yeni 3B dünyanın nereye oturacağı (kapanış haritası mı, her perde mi, ayrı bir “şehirde gez” bölümü mü). |
| 02 | `02-dunyadaki-ornekler.md` | Dünyadaki tarihî şehir yeniden canlandırmaları: Rome Reborn, Byzantium 1200, Venice/Paris/Amsterdam Time Machine, Istanbul Time Machine, Pompeii, Notre-Dame (Ubisoft), Angkor, Kyoto, Hamburg, Nürnberg, Troya 4D (Bilgi Ü.), Pergamon, oyunların “keşif turları”… En az **25** örnek. Her biri: hangi teknik, hangi araçlar, ekip ve süre, web'de mi, telefon desteği, ne kadar etkileyici, bizim için ders. |
| 03 | `03-kaynaklar-bizans.md` | Byzantion → Konstantinopolis (MÖ 7. yy – 1453) için **görsel ve mekânsal** kaynaklar: arkeolojik planlar (Müller-Wiener, Mango, Berger, Bardill, Yenikapı kazıları), eski kıyı çizgisi, liman ve forumlar, surlar, saraylar, kiliseler; nüfus ve yerleşim yoğunluğu; ev tipleri (çok katlı insulae, ahşap/tuğla). Lisans ve erişim. |
| 04 | `04-kaynaklar-osmanli.md` | Kostantiniyye (1453–1923): Buondelmonti, Vavassore, **Matrakçı Nasuh 1537**, **Melchior Lorichs 1559 panoraması**, Braun–Hogenberg, **Kauffer 1776/1786**, Melling, Allom, **Alman Mavileri (1913–14)**, Goad ve **Pervititch** sigorta haritaları, eski fotoğraflar (Abdullah Frères, Sébah & Joaillier, Robertson). Hangisi hangi yüzyılın şehir dokusunu verir, nerede, hangi çözünürlükte, hangi lisansla. Ahşap ev, mahalle, çarşı, han tipolojileri. |
| 05 | `05-kaynaklar-cumhuriyet.md` | 1923 → bugün: Prost planı, havadan fotoğraflar (1946, 1966, 1982 vb.), OpenStreetMap ve İBB açık verisi (bina izleri, yükseklik), bugünkü 3B veriler (İBB 3B kent modeli? Google 3D Tiles? OSM Buildings?), lisansları. |
| 06 | `06-web-3b-motorlari.md` | three.js (WebGPU, TSL, r18x yenilikleri), React Three Fiber/drei, Babylon.js, PlayCanvas, Needle Engine, CesiumJS, 3D Tiles Renderer, deck.gl, MapLibre 3B, Godot/Unity/Unreal web çıktısı, Unreal Pixel Streaming, yeni çıkanlar. Telefon performansı, paket boyutu, WebGPU desteği (Safari dahil), bizim yığına uyum. |
| 07 | `07-prosedurel-sehir.md` | Kuralla şehir üretimi: CityEngine (CGA), Houdini (SideFX Labs), Blender Geometry Nodes ve eklentileri (Blosm, buildify, City Generator…), OSM2World, Streets GL, Infinigen, Watabou üreteçleri, wave function collapse, L-sistemleri, eğri sokak ağı üretimi, eski haritadan bina izi çıkarma (vektörleştirme, yapay zekâyla bölütleme). Dönem stiline göre ev üretimi. Tarayıcıda mı üretilir, önceden mi? |
| 08 | `08-simge-yapilar.md` | Ayasofya, Hipodrom, Büyük Saray, Theodosius surları, Konstantin forumu ve sütunu, Havariyun, Blakherna, Galata Kulesi, Topkapı, Fatih/Süleymaniye/Sultanahmet camileri, Rumeli/Anadolu Hisarı, Kız Kulesi, Dolmabahçe, Galata Köprüsü'nün beş hâli… Her biri için: plan/kesit kaynakları, mevcut 3B modeller (Sketchfab, CGTrader, TurboSquid, akademik taramalar) ve lisansları, kodla parametrik kurmanın zorluğu. |
| 09 | `09-yapay-zeka-3b-uretim.md` | Resimden/metinden 3B: Tripo, Rodin (Hyper3D), Meshy, Hunyuan3D (açık), TRELLIS 2, CSM, Luma, Sparc3D, Hitem3D, yeni çıkanlar. Gravürden simge yapı üretme denemesi (mümkünse ücretsiz katmanla ya da açık modelle **scratchpad'de**). Topoloji, doku, boyut, lisans, maliyet. Tutarlı stil nasıl sağlanır. |
| 10 | `10-noral-gorsellestirme.md` | Gaussian splatting (Spark 2.x, gsplat, Radix, three.js yerli desteği), 4D splat, NeRF, “dünya modelleri” (World Labs Marble, Genie vb.), görüntüden sahne üretme; web'de akış, LOD, boyut, telefon başarımı. Tarihî sahneye dürüst kullanım (yorum etiketi). |
| 11 | `11-video-uretimi.md` | Sinematik ara geçişler için: Blender Cycles/EEVEE, Unreal Movie Render Queue, bulut GPU kirası (RunPod, Vast.ai vb. saatlik fiyat), yapay zekâ videosu (Veo, Sora, Kling, Runway, Wan, açık modeller) ve tarihî doğrulukla ilişkisi; AV1/HEVC kodlama, akışlı oynatma. |
| 12 | `12-canlilik.md` | Kalabalık (instancing, vertex animation textures, impostor), gemiler ve kürekli kadırgalar, deniz/su gölgelendiricileri, kuşlar (boids), duman, ateş, hava durumu, gün–gece, mevsim, pencere ışıkları, ezan/çan/martı/liman sesi (mekânsal ses). Hazır kütüphaneler ve örnekler. |
| 13 | `13-sanat-yonu.md` | Görsel dil: maket/diorama, tilt-shift, minyatür (Matrakçı) estetiğinde 3B, gravür/mürekkep NPR gölgelendirme, suluboya, “gerçekçi” ile “stilize” arasında ne seçilmeli. Dönemler arası görsel ayrım (renk paleti, ışık). Referans panosu: bağlantılı en az 30 görsel referans (dosya değil, bağlantı). `DESIGN.md` ile uyum. |
| 14 | `14-performans-teslim.md` | Bütçeler: üçgen, çizim çağrısı, doku belleği, indirme boyutu (telefon/masaüstü). glTF + Draco/Meshopt, KTX2/Basis, gltf-transform, 3D Tiles ile akış, LOD/HLOD, impostor, örnekleme (instancing), web worker'da üretim, kalite seviyeleri. Vercel ve depolama (Cloudflare R2 vb.) maliyetleri. **Ölçümlü küçük deney:** scratchpad'de 5k/20k/50k ev, telefon CPU kısıtlamasıyla (Chromium) kare hızı. |
| 15 | `15-etkilesim-anlatim.md` | Kaydırmayla anlatım + 3B (scrollytelling), dönem kaydırıcısı ve dönemler arası **dönüşüm** (şehir büyüyor, kıyı doluyor, yapı yanıyor/yeniden yapılıyor), kamera yolları, “şehirde gez” serbest kipi, yer bilgisi kartları, klavye ve ekran okuyucu erişilebilirliği, hareket azaltma. İyi örnekler (NYT, Pudding, Google Arts & Culture…). |
| 16 | `16-tarihsel-dogruluk.md` | Sanal yeniden canlandırmada dürüstlük ilkeleri: London Charter, Seville Principles, belirsizlik görselleştirme (renk/saydamlık/çizgi), kaynak gösterme, “bilinen / tahmin / temsilî” katmanları. Tarihçilerin eleştirileri. Bizim sayfaya uygulanması. |
| 17 | `17-lisans-hukuk.md` | CC lisansları ve 3B modeller, harita ve fotoğrafların telif durumu (kamu malı?), Türkiye'de kültür varlıklarının görüntüsünün ticari olmayan kullanımı, yapay zekâ çıktılarının sahipliği, araç sözleşmelerinin (Tripo, Marble vb.) ticari/kamusal kullanım maddeleri. Hukuki tavsiye değil; riskleri sırala. |
| 18 | `18-araclar-matrisi.md` | Bütün belgelerdeki araç ve yolların tek tabloda karşılaştırması: kalite, maliyet, öğrenme/uygulama süresi, telefon başarımı, lisans riski, bizim yığına uyum. A, B, C için önerilen araç setleri. |
| 19 | `19-yeni-kesifler.md` | Araştırma sırasında karşılaşılan, beklenmedik, adı az bilinen araç, kütüphane, makale, yöntem. **En az 15 madde**, her biri: ne, neden ilginç, olgunluk, bağlantı. |
| 20 | `20-riskler-sorular.md` | Teknik, tarihsel, hukuki, maliyet ve zaman riskleri; kullanıcıya sorulacak kararlar (ör. stil, bütçe, hangi dönem önce, telefonda canlı mı video mu). |
| 00 | `00-OZET.md` | **En son yazılır.** 2 sayfalık yönetici özeti: en önemli 10 bulgu, önerilen yol, beklenen sonuç, kaba maliyet ve süre. Sade Türkçe; teknik terimler kısa açıklamalı. |

Ayrıca en sonda:

- `PLAN-TASLAGI.md`: A → B → C, **15–20 faz**. Her faz: amaç, kapsam, çıktılar (kullanıcının göreceği şey),
  bağımlılıklar, araçlar, kabaca süre, kabul ölçütleri (390/1440, kare hızı, boyut, doğruluk), riskler, bu fazın sonunda
  kullanıcıya gösterilecek deneme (ekran görüntüsü/video). İlk faz mutlaka **tek dönemlik pilot** olsun (önerilen
  1453 Konstantinopolis, ama araştırma başka diyorsa gerekçesiyle değiştir). Fazlar arası karar noktalarını işaretle.
- `PLANLAMA-PROMPTU.md`: sabah kullanıcının yapıştıracağı, planı kesinleştirip ilk fazı başlatacak prompt. İçinde
  okunacak belgeler, kullanıcıya sorulacak açık kararlar ve her faz için uygulanacak kurallar (bu repo'nun teslim
  disiplini: typecheck/lint/test/build, 390/1440 kontrolü, canlıya almadan önce sor).

---

## 5. Her belgenin biçimi

```
# NN — Başlık
Tarih · araştırma süresi (yaklaşık) · kaç kaynak

## Kısaca (5–8 madde: bize ne söylüyor)
## Bulgular (alt başlıklarla; tablo kullan)
## Bize uygunluk (A / B / C için ayrı ayrı: yarar, yaramaz, neden)
## Denemeler (yaptıysan: ne, nasıl, sonuç, ölçü; dosyalar scratchpad'de)
## Açık kalanlar / doğrulanamayanlar
## Kaynaklar (her biri bağlantı + erişim tarihi + 1 satır not)
```

- Türkçe, doğal, sade. Kod tanımlayıcıları ve ürün adları özgün hâliyle.
- Her belge en az **12 kaynak** (02 ve 04 en az 25). Kaynak sayısı değil kaynak kalitesi önemli: resmî belge, makale,
  yapımcı açıklaması > blog yazısı.
- Fiyat, sürüm, lisans gibi değişken bilgilerin yanına erişim tarihi.
- Ekran görüntüsü depoya **konmaz** (repo herkese açık, lisans belirsiz); bağlantı verilir. Kendi deney görüntülerin
  `docs/tarih-3b/arastirma/deneyler/` altına küçük (≤ 200 KB) konabilir.

---

## 6. Çalışma yöntemi

1. **Genişlik turu (ilk ~1,5 saat):** her başlık için hızlı tarama; bulduklarını `DURUM.md`'deki “ham notlar”a yaz.
   Paralel çalışmak için başlık başına alt ajan kullanabilirsin (her birine bu dosyanın §2, §3, §5'ini ve kendi
   başlığını ver; sonuçlarını sen doğrula, ajanın kendinden emin yanlışlarını eleme). Aynı anda en çok 4–5 ajan.
2. **Derinlik turu (~2,5 saat):** en umut verici 8–10 yolda belgeleri oku, örnekleri çalıştır, küçük deneyleri yap
   (özellikle 14'teki kare hızı deneyi, 09'daki açık model denemesi, 10'daki splat boyutu, 07'deki prosedürel ev üretimi).
3. **Yeni keşif turu (~45 dk):** bilerek kalıp dışına çık. “2026 procedural city”, “browser historical
   reconstruction”, “splat city”, “AI 3D asset pipeline web”, “vertex animation crowd webgpu” gibi aramaları farklı
   dillerde (İngilizce, Türkçe, Almanca, Fransızca, Yunanca, Japonca) dene. 19'u doldur.
4. **Sentez (~1 saat):** 18 (matris), 20 (riskler), 00 (özet), PLAN-TASLAGI, PLANLAMA-PROMPTU.
5. **Öz denetim:** her belgede kaynak sayısı, erişim tarihleri, “bize uygunluk” bölümü var mı? Uydurma fiyat ya da
   doğrulanmamış iddia kesinmiş gibi yazılmış mı? Plan 15–20 faz mı, ilk faz pilot mu?

Süre bir alt sınırdır: 5 saat dolmadan bitirdiğini düşünürsen zayıf belgeleri derinleştir, yeni keşif turunu uzat,
denemeleri çoğalt. Ama dolgu yazma; söyleyecek yeni bir şey yoksa yazma.

---

## 7. Durum dosyası ve kayıt

`docs/tarih-3b/arastirma/DURUM.md`:

```
# Araştırma durumu
Başlangıç: … · Son güncelleme: …
## Belgeler (✅ bitti / 🟡 yarım / ⬜ başlanmadı, kaynak sayısı)
## Şu an ne yapıyorum
## Ham notlar (kısa, bağlantılı)
## Denemeler (scratchpad yolu, sonuç)
```

- Her belge bitince: `DURUM.md`'yi güncelle, **commit + push** (`claude/admiring-euler-bkzlsx`; dal `main`'den yeni
  açılmış olmalı). Konteyner gece kapanabilir; push edilmeyen iş kaybolur.
- Commit iletileri Türkçe, kısa: `Araştırma: 07 prosedürel şehir`. Model adı yazılmaz.
- Commit'e girmez: scratchpad, büyük indirmeler, telifli görseller, `.env*`, `next-env.d.ts` değişikliği.
- PR açma, `main`'e dokunma. Sabah kullanıcı bakıp karar verecek.

---

## 8. Sabah kullanıcıya bırakılacak kısa not (sohbete)

Sade Türkçe, en fazla 15 satır:
- ne kadar sürdü, kaç belge, kaç kaynak, kaç deney;
- en önemli 5 bulgu (biri mutlaka “bilmediğimiz bir şey” olsun);
- önerilen yol ve ilk faz (pilot);
- kullanıcının vermesi gereken kararlar (en çok 5);
- `docs/tarih-3b/arastirma/00-OZET.md` ve `PLANLAMA-PROMPTU.md` nerede.
