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

