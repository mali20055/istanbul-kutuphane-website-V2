# Gece çalışması: 14–15 Aralık 2026

Başlangıç: 14 Ara 21:56 (UTC). Dal: `claude/admiring-euler-bkzlsx` (main'den, 16bf13b).
Her görevin sonunda bu dosyaya kısa bir not düşülür: ne yapıldı, ne kaldı.

## Plan

### Görev 1: Hero kalitesini sitenin tamamına yaymak
1. **Envanter.** Bütün sayfa ve bölümleri listele; 390 / 820 (tablet) / 1440 px ekran görüntüsü al,
   hero düzeyinde olmayan yerleri işaretle.
2. **Ortak parçalar.** Hero'nun dilini taşıyan ortak bileşenler: sayfa başlığı (gravür bandı, Roma
   yazıtı harfli altın başlık, kandil ışığı), alt bilgi (künye), menü, düğme/kart üzerine gelme ve
   dokunma tepkileri, boş durumlar, yükleme iskeletleri, 404 ve hata sayfaları.
3. **Sayfa sayfa uygulama.** Katalog, kitap sayfası, Kâtip, Kütüphane (Mekân), Ayarlar, Giriş, Panel
   ve alt sayfaları, ana sayfanın hero altı bölümleri.
4. **Kontrol.** Üç genişlikte, koyu/açık temada, hareketi azalt açık/kapalı; konsol hatası yok.

### Görev 2: İstanbul tarihi sinematik sunum sayfası (`/tarih`)
1. **Araştırma (en az 2 saat).** Dönem dönem: tarih aralığı, yöneten, olaylar, kuşatmalar, yapılar,
   sınırlar, gündelik hayat, az bilinenler. Özel konular: I. Darius ve Samoslu Mandrokles'in Boğaz
   köprüsü; Belisarius Kulesi (efsane/gerçek); şehrin bütün adları ve kökenleri, başka dillerdeki
   adları. Belirsizler "rivayet / tartışmalı" diye işaretlenir; kaynak listesi tutulur.
   Çıktı: `docs/arastirma/istanbul-tarihi.md`.
2. **Senaryo.** Açılış, bölümler (sahneler), geçişler, "Biliyor muydunuz?" kartları, kapanış.
   Çıktı: `docs/arastirma/tarih-senaryo.md`.
3. **Görseller ve videolar.** Kamu malı / özgür lisanslı görseller (Wikimedia Commons), sıkıştırma
   (AVIF/WebP), thumbhash ön izlemeleri; ffmpeg ile ara sahne videoları (geç yüklenen).
4. **Sayfa.** Sahneler, kenarda zaman çizelgesi (tıkla-atla), GSAP (ScrollTrigger, SplitText,
   DrawSVG, CustomEase, Flip), dönemlere göre değişen silüet, harita üzerinde surların çizilmesi,
   Pers köprüsü, karadan yürüyen gemiler, Three.js ile Boğaz sahnesi.
5. **İzleme deneyimi.** Oynat/duraklat, ileri/geri, hız, tam ekran, klavye (boşluk, oklar, F, Esc),
   telefonda kaydırma hareketleri (@use-gesture), elle kaydırma.
6. **Kontrol.** Üç genişlik, hareketi azalt, performans (60 fps hedefi, geç yükleme), konsol.

### Son
Bütün denetimler (typecheck, lint, test, build, e2e) → PR → main → Vercel → sabah özeti.

## İlerleme notları

### G1.1 Envanter (22:05) ✅
15 sayfa × 3 genişlik (1440, 820, 390) ekran görüntüsü alındı. Hero düzeyinde olmayanlar:

| Sayfa / bölüm | Durum | Eksik |
|---|---|---|
| Ana sayfa: hero | ✔ referans | |
| Ana sayfa: hero altı bölümler | ◐ | Altbilgi yok; sayfa altın çizgiyle bitiyor. Başlık dili hero'yla aynı değil |
| Envanter (katalog) | ✘ | Başlık yok (yalnız ekran okuyucuya). Kimliksiz bir araç ekranı |
| Kitap sayfası | ◐ | İyi; kapak yıldız. Küçük cila |
| Kâtip | ✘ | 1440'ta ortada büyük boşluk; atmosfer yok |
| Kütüphane (Mekân) | ✘ | Düz başlık, sade boş durum |
| Ayarlar | ✘ | Düz başlık, form kartları sade |
| Giriş | ✔ | Ebru zaten imza an |
| Panel | ✘ | Düz liste başlığı |
| Kitap ekle / düzenle | ◐ | Başlık dili farklı (t-display-l), göz alıcı değil ama iş ekranı |
| Kütüphane planı | ✘ | Başlık "PANEL" kaşı + düz kart |
| Raf sayımı ve alt sayfaları | ✘ | Başlık yok / farklı; boş durumlar sade |
| 404 | ✘✘ | Next'in İngilizce siyah varsayılanı |
| Hata sayfası | ✘✘ | Yok (Next varsayılanı) |
| Yükleme ekranı | ◐ | Dönen şemse; idare eder |

Başlık stilleri birbirini tutmuyor: 7 farklı h1 biçimi (font-display 34/38/44/60 px, t-display-l, sr-only).

Karar: her sayfaya hero'nun dilini taşıyan **ortak sayfa başlığı**. Gravür, Lorichs'in 1559 İstanbul
panoramasından o sayfaya uyan bir parça (kamu malı); altın kandil ışığı; Roma yazıtı harfli altın
başlık; sayfanın adı eski dillerde (κατάλογος, كاتب, كتبخانه, ديوان, تحرير, تنظيمات…) okunuşu ve
anlamıyla, tıpkı hero'daki εἰς τὴν Πόλιν gibi.

### G1.2–G1.4 Ortak parçalar, sayfa sayfa uygulama, kontrol (22:25) ✅
**Yapılan:**
- **Sayfa başlığı** (`components/shell/PageHead.tsx`, `app/styles/plate.css`): her sayfada Lorichs 1559
  panoramasından bir levha + kandil ışığı + sayfanın adı eski dilde (yazılış · okunuş · anlam) + Cinzel varak
  altın başlık (oturumda bir kez ışık geçer). Envanter (κατάλογος, Haliç), Kâtip (كاتب, Ayasofya), Kütüphane
  (كتبخانه, Süleymaniye), Panel (ديوان, Sarayburnu), Ayarlar (تنظيمات, Kasımpaşa), Kitap ekle/düzenle (قيد /
  تصحيح, geniş ekranda), Plan ve demo (نقشه, Vavassore planı), Raf sayımı + bekleyenler + etiketler (تحرير, Fatih).
- **Levhalar** (`scripts/make-plate.mjs`, `public/img/levha/`): kâğıt tonu çıkarılıp yalnız kalem çizgisi,
  Leiden damgası silindi, yırtık kenar kırpıldı. 7 levha, her biri 46–190 KB, boşta yüklenir.
- **Künye** (altbilgi): ad, cilt sayısı, bağlantılar, görsel kaynakları, bugünün tarihi miladi + hicrî, تمّت.
  Araç ekranlarında (Kâtip sohbeti, sayım, 3D plan) gösterilmez.
- **404** (“Bu sokak haritada yok.”, Vavassore planı üzerinde kandil), **hata sınırı** (`app/(app)/error.tsx`),
  **kök hata** (`app/global-error.tsx`), **yükleme ekranı** (hero kaşıyla).
- Mikro etkileşimler: üst menüde ortadan açılan altın çizgi, panel satırlarında dokunma/üzerine gelme,
  alt sekmelerde basınca küçülme, mobil başlık düğmelerinde dokunma zemini, boş durum glifi varak çizgileri arasında.
- Hero'nun gravür yükleyicisi ve kandili ortak kancalara taşındı (`lib/plate.ts`), davranış aynı.
- DECISIONS K-36. E2E'ye 404 testi eklendi.

**Kontrol:** 1440 / 820 / 390, koyu + açık tema, hareketi azalt (tören ve kandil kapanıyor), konsol temiz.
typecheck ✓ · lint ✓ · test 208 ✓ (25 atlandı) · build ✓ · e2e 8/8 ✓.

**Kalan / bilinçli bırakılan:** kitap sayfasına levha konmadı (kapak sahnenin yıldızı, tek imza 3D kitap);
telefonda kitap ekleme formu başlıksız (hız); ana sayfanın hero altı bölümleri zaten aynı dilde, dokunulmadı.

### G2.1 Araştırma (22:26 – 00:26 UTC) ✅
**Çıktı:** `docs/arastirma/istanbul-tarihi.md` (~1.540 satır, 31 bölüm, 134 kaynak).

**Yapılan:**
- Tarih öncesinden bugüne 18 dönem: tarih aralığı, yönetenler, olaylar, kuşatmalar, yapılar, sınırlar (surlar),
  gündelik hayat, az bilinenler. Her bilgi `[belgeli] / [geç kaynak] / [tartışmalı] / [rivayet] / [hesap]` işaretli.
- Özel konular: Dareios'un gemi köprüsü ve Samoslu Mandrokles (Herodotos 4.83–4.144 birincil metinden okundu;
  köprünün yeri Herodotos'un tarifiyle haritada hesaplandı); Belisarius ve "Belisarius Kulesi" (efsane / belge
  ayrımı); şehrin 40'ı aşkın adı (Lygos'tan İstanbul'a, Mikligarðr, Tsarigrad, Fulin, Bolis, Kushta…).
- 43 "Biliyor muydunuz?" kartı, dönem geçiş motifleri, hükümdar çizelgesi, nüfus tablosu, yazım kılavuzu.
- **Harita verisi** (gerçek): Mapzen yükselti karolarından kabartma; Sémhur'un 1453 haritası gerçek araziye
  hizalandı (%96 kara/deniz uyumu, ±100 m), surlar, limanlar, Haliç zinciri, gemilerin karadan yolu koordinata
  çevrildi. Köprü uçları ve Boğaz'ın en dar yeri (~740 m) ölçüldü. Gemilerin aştığı sırt: en az ~70 m (hesap).
- **Silüet verisi**: Salacak kıyısından gerçek arazi profili + 16 yapının yön, uzaklık, yükseklikleri.
- **Video denemeleri**: yapay zekâyla "tarihî görüntü" üretilmeyecek (uydurma olur). Gerçek veriden: three.js ile
  Karadeniz ağzından tarihî yarımadaya kabartma uçuşu (prototip çalışıyor, kare başına 0,3 sn), gravürlerden Ken
  Burns (6 sn ≈ 390 KB).
- İki bağımsız doğrulama turu (benden bağımsız bir okuyucu, yerel Vikipedi derlemi ve Perseus metinleriyle): ilkinde
  22 düzeltme; ikincisinde 42 kartın 22'si daha temkinli ya da düzeltilmiş hâliyle yeniden yazıldı (ör. San Marco
  atları "bronz" değil bakır; Sphrantzes'in sayımı 4.773 + 200; "dünyanın" değil "Avrupa'nın en büyük şehri").

**Kalan / sınırlar:** Wikimedia Commons paylaşılan IP yüzünden hız sınırı (429) veriyor; görseller dakikada bir,
sırayla iniyor (şimdilik 29/50). Bazı ayrıntılar doğrulanamadı ve sayfada ya kullanılmayacak ya yumuşak dille
anılacak (liste dosyanın §28'inde).


### G2.2 Senaryo, görseller, videolar (00:26 – 00:58 UTC) ✅
**Çıktı:** `lib/tarih/film.ts` (senaryo verisi), `docs/arastirma/tarih-senaryo.md` (okunur hâli: 17 bölüm, 81 an,
21 “Biliyor muydunuz?” kartı), `public/tarih/` (harita, görseller, videolar), `scripts/tarih/` (hepsini üreten betikler).

**Yapılan:**
- **Kurgu:** açılış (başlık, Herodotos epigrafı, Boğaz uçuşu), on yedi bölüm, kapanış (adlar, künye). Her bölüm
  künyeyle açılır: numara, dönem, tarih, şehrin o zamanki adı. Sahne türleri: video, harita (tek harita, kamera
  dolaşır, çizgiler çizilerek gelir), görsel (Ken Burns), silüet, Ayasofya kesiti, Hipodrom planı, grafik, adlar.
- **Harita:** gerçek yükseltiden üç katman (bütün Boğaz, tarihî yarımada, en dar geçit; AVIF 40–140 KB);
  surlar, kıyı, Mese, Galata, zincir Sémhur haritasından; gemi yolu, köprüler, Herodotos'un ölçüsü hesaptan.
- **Düzeltme:** Herodotos'un “yarı yol”u su yolu boyunca yeniden ölçüldü: Boğaz 24,2 km, yarısı Baltalimanı–
  Kanlıca açığı (en dar yerin ~1,5 km kuzeyi). Araştırmadaki eski “~21 km, Bebek–Rumelihisarı” yanlıştı; düzeltildi.
- **Görseller:** 27 Commons görseli (kamu malı / CC), her birinin sanatçısı, yılı, lisansı ve Türkçe alt metni;
  AVIF 640/1280 + WebP yedeği + thumbhash ön izleme (toplam 8,2 MB, sayfada yalnız yakındakiler yüklenir).
- **Videolar (4):** three.js ile gerçek yükseltiden üç uçuş (Boğaz'a giriş, Dareios'un geçidi, 1453 gemi yolu)
  + Lorichs 1559 panoramasından gravür kaydırması. WebM 260–430 KB (Lorichs ~2 MB), MP4 yedek, AVIF afişler.
  Her videonun son karesi bir sonraki harita görünümüyle aynı yerde biter; harita oradan devralır.
- **Silüet:** Salacak'tan gerçek arazi profili + 12 yapı (Ayasofya'dan Yeni Cami'ye), minareleri dönemine göre.

**Kalan:** sayfanın kendisi (G2.3). Commons'tan inmeyen birkaç görsel (Bellini'nin II. Mehmed portresi, San Marco
atları vb.) yerine eldeki görseller kullanıldı; senaryo bunlara göre yazıldı.

### G2.3–G2.6 Sayfa, animasyonlar, izleme modu, kontrol (00:58 – 02:05 UTC) ✅
**Çıktı:** `app/(app)/tarih/page.tsx`, `components/tarih/*` (13 dosya), `lib/tarih/timeline.ts` (saf mantık, birim testli),
`tests/unit/tarih-timeline.test.ts` (21 test). Menüde **Tarih** (masaüstü üst menü, telefonda alt sekme), ana sayfada
“Şehrin Hikâyesi” bandı, künyede bağlantı.

**Yapı:** sabit, hep koyu bir **sahne** + üstünden kayan **perdeler** (her an bir ekran). Elle kaydırma her zaman çalışır;
ScrollTrigger hangi anın etkin olduğunu söyler, sahne katmanları birbirine geçer. 98 an (açılış, 17 bölüm künyesi + 79 perde,
kapanış), izleme modunda ~16 dk.

**Sahneler:**
- **Harita** (tek harita, kamera dolaşır): dört altlık (z11 / z13 / z14 / dar, gerçek yükselti), kamera van Wijk
  yakınlaş–kaydır–yaklaş yoluyla gider (GSAP + CustomEase “kamera”). Surlar, kıyı, Mese, Pers köprüsü, Haliç zinciri,
  1453 gemi yolu, Galata köprüleri **DrawSVG** ile çizilerek gelir; Konstantin → Theodosius surlarının genişlemesi
  katman katman. Yer adları çakışmasın diye sağ/sol/üst/alt yerleşimi kendisi seçer. Video bitince harita videonun son
  karesiyle aynı yerden devralır. Yangın (1204) ve gece (Hekate) için kızıl/mavi ışık.
- **Görseller:** Ken Burns (yön senaryoda), thumbhash ön izleme, AVIF/WebP, yalnız yakındakiler yüklenir; her görselin
  altında sanatçı · yıl · lisans.
- **Videolar** (4, gerçek veriden): yalnız sahneye yaklaşınca yüklenir (`preload="none"`), hareketi azaltta son kare.
- **Ayasofya kesiti** (kemer → pandantif → kırk pencere → kubbe, sırayla çizilir), **Hipodrom planı** (spina, dikilitaş,
  Yılanlı Sütun; MotionPath ile bir araba pistte döner). Telefonda ayrı, okunur düzen (numaralı lejant).
- **Silüet:** Salacak'tan gerçek sırt profili; adım adım kubbeler ve minareler yükselir (Bizans → Fatih → Bayezid →
  Sinan → Sultanahmet → Yeni Cami), 1660 yangını. Sırtın arkasında kalan yapı etiketlenmez; telefonda yeni gelenlere odaklanır.
- **Grafikler:** nüfus (MÖ 667 → 2024, telefonda satır düzeni, log ölçek) ve 1477 tahriri hane dağılımı.
- **Adlar:** dışarıdan verilen adlar (Mikligarðr, Tsarigrad, Rūmiyyat al-kubrā…), finalde bütün adlar **Flip** ile
  dağılıp “İstanbul”da toplanır. Künye: kaynaklar, harita/video verisi, görsel lisansları.

**İzleme modu:** “İzle” → her an kendi süresi kadar (metin uzunluğu + sahne süresi) kalır, kendiliğinden ilerler.
Oynat/duraklat, önceki/sonraki, hız (0,75 / 1 / 1,25 / 1,5×), tam ekran (sinema: menüler gizlenir). Klavye: **Boşluk**,
**← →**, **↑ ↓**, **Home/End**, **F**, **Esc**. Telefonda sağa/sola kaydırma (GSAP Observer), bölüm listesi alttan açılır.
Masaüstünde solda bölüm çizelgesi (tıkla-atla, etkin bölüm işaretçisi motion `layoutId` ile kayar). Uzak atlamalarda
View Transitions ile yumuşak kararma. Adres çubuğu `#bolum-…` / `#an-kimligi` ile güncellenir; bağlantı doğrudan o ana açılır.

**Kontrol:** 1440 / 820 / 390 px'te bütün bölümlerin hemen her anı ekran görüntüsüyle gözden geçirildi; bulunan sorunlar
düzeltildi (harita kenarında boşluk → z11 katmanı + kamera sınırı; künyede yer adları; görsel altyazısının görselin üstüne
binmesi; parlak görselde okunmayan çizelge ve künye; yer adı çakışmaları; silüette GSAP `smoothOrigin` kaynaklı yüzen
gövdeler ve etiketlerin su hizasına düşmesi; telefonda 6 px'lik çizim yazıları; grafiklerin küçük kalması; künyenin
arkasındaki büyük “İstanbul”; Boşluk tuşunun İzle düğmesini yeniden tetiklemesi; View Transition atlanma hatası).
Etkileşim testi (İzle, boşta denetimlerin gizlenmesi, Boşluk, oklar, hız, F + Esc, End/Home, çizelgeden atlama, telefonda
bölüm listesi) 1440 ve 390'da geçti; hareketi azalt açıkken de geçti (video isteği 0, çizimler tam, adlar son hâlinde).
Konsol hatası/uyarısı yok. İlk yükleme (390): yalnız 14 KB'lık açılış afişi; LCP bir metin öğesi (geliştirme sunucusunda 1,1 sn).

**Bilinçli tercihler:** Three.js sayfada çalışmıyor; Boğaz uçuşları onunla **önceden** çizilip video yapıldı (telefonda pil
ve 60 fps için). @use-gesture yerine GSAP Observer (zaten yüklü), Rive yerine SVG + GSAP (yeni bağımlılık ve el yapımı
çizim dosyası gerekmesin). Bağımlılık eklendi: `gsap`, `@gsap/react`, `thumbhash` (K-37).

**Kalan:** gerçek telefonda (iOS Safari, Android Chrome) deneme; iOS'ta tam ekran yalnız sinema modu (Safari `requestFullscreen`
vermiyor).

### Son: denetimler ve canlıya alma (02:00 – 02:11 UTC) ✅
- typecheck ✓ · lint ✓ · test **229 ✓** (25 atlandı: emülatör/gerçek fixture bekleyenler) · build ✓ · e2e **10/10 ✓** (390 + 1440).
- E2E'ye `/tarih` duman testi eklendi (açılış, 44 px dokunma hedefleri, İzle → Boşluk ile duraklat, oklar, End/Home,
  paylaşılan bölüm bağlantısı, yatay taşma yok, konsol temiz). Test iki gerçek kusur yakaladı, düzeltildi:
  1. Oklara (ya da ileri düğmesine, telefonda kaydırmaya) hızlı art arda basınca kaydırma bitmeden her basış aynı
     sahneye gidiyordu; artık basışlar birikir (üç kez → üç sahne).
  2. Ekrana sığmayan Künye'ye atlayınca sayfa sonuna hizalanıyor, başlık görünmüyordu; artık baştan açılıyor.
- Etkileşim denetimi üretim derlemesinde 1440 ve 390'da yeniden koşuldu (hareketi azalt açık/kapalı): hata yok.
- PWA: service worker `/tarih` görsel ve videolarını önbelleğe almıyor (kurulumda ~10 MB inmesin); sayfa ziyaret
  edilince kendisi çevrimdışı açılır.
- Belgeler: DECISIONS **K-37**, ARCHITECTURE (bağımlılık + klasörler), CLAUDE.md durum satırı, `scripts/tarih/README.md`.

## Sabah özeti
- **Görev 1 (hero kalitesi bütün sitede):** bitti. Her sayfada Lorichs gravürlü ortak başlık + eski dilde sayfa adı,
  künye altbilgisi, kendi 404 / hata / yükleme ekranları (K-36).
- **Görev 2 (`/tarih`, Şehrin Hikâyesi):** bitti. 2 saatlik araştırma (134 kaynak, iki bağımsız doğrulama turu),
  17 bölümlük senaryo, 27 Commons görseli, gerçek yükselti verisinden 4 video, dört katmanlı gerçek harita;
  sayfa, izleme modu, klavye, telefon kaydırması, hareketi azalt. Menüde “Tarih”, ana sayfada bant.
- **Denetimler:** hepsi geçti; masaüstü, tablet, telefon genişliklerinde ekran ekran bakıldı.
- **Senin için kalanlar:** gerçek telefonda (iOS Safari, Android Chrome) bir tur izlemek; iPhone'da tam ekran yerine
  “sinema” kipi açılır (Safari sayfaya tam ekran vermiyor). Önceki geceden: `npm run scripts:backup` →
  `scripts:set-collection` (deneme, sonra `--apply`, `--verify`) ve yeni Firestore kurallarının yayını hâlâ sende.

### Ek kalite turu: performans ve erişilebilirlik (02:12 – 02:26 UTC) ✅
Görevler canlıya alındıktan sonra yapıldı (PR #19, canlıda). Toplam çalışma: 21:56 – 02:26 UTC, ~4,5 saat.
- **Akıcılık** (390 px, işlemci 4 kat yavaşlatılmış, üretim derlemesi): harita kamera geçişleri 57,6 fps, silüet 58,4,
  görsel geçişleri + elle kaydırma 55,8, adlar 59,8; karelerin %95'i ≤ 16,8 ms. Sahne değişiminde tek bir kısa takılma
  (yavaşlatılmışta 50–80 ms, gerçek hızda ~15 ms): React'in sahneyi değiştirmesi + yerleşim. Kabul edilebilir, dokunulmadı.
- **LCP** (390 px, 4G + işlemci 4 kat yavaş): ana sayfa 1,4 sn, Envanter 1,7 sn, `/tarih` **2,7 → 1,7–2,2 sn**
  (açılıştaki alt yazı, başlığın harfleri netleşirken gelir; eskiden harfler bitince geliyordu).
  Not: bütün uygulama tarayıcıda çiziliyor (`ClientOnly`); “yavaş 4G”de (1,6 Mb/sn) her sayfa ~5 sn. En büyük pay
  önceden yüklenen fontlar (~530–670 KB). Ayrı bir iş olarak önerilir: font ağırlıklarını azaltmak / yalnız ilk ekranda
  gerekenleri önceden yüklemek.
- **Erişilebilirlik** (axe-core 4, WCAG 2.1 AA): ana sayfa, Envanter, Kâtip, Ayarlar, Giriş, 404: ihlal yok. Düzeltilenler:
  `/tarih`'te telefondaki “Bölümler” düğmesinin adı görünen bölüm numarasını içeriyor; “Biliyor muydunuz?” kartları
  aynı adlı yer imi (landmark) yığını oluşturmuyor (`role="note"`); Kütüphane sayfası yüklenirken de başlığını (h1)
  gösteriyor. Kalan tek uyarı bilinçli: etkin olmayan perdelerin yazısı soluk (%18) tutuluyor; etkin perde ve
  denetimler iki genişlikte de temiz.
- Denetimler yeniden: typecheck ✓ · lint ✓ · test 229 ✓ · build ✓ · e2e 10/10 ✓.
