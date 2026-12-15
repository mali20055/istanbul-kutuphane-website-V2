# Şehrin Hikâyesi: net arazi, titremeyen kıyılar (15 Aralık 2026)

Kullanıcının şikâyeti: uçuş videolarında arazi bulanık ve “dandik”, tepeler balon gibi; video oynarken kıyılardaki
çizgiler “çok hızlı şekilde kaybolup geri geliyor”. Gerekirse ucuz bir ücretli yol da olabilir; önce seçenekler.

Karar kaydı: DECISIONS **K-40**. Yeni bağımlılık yok (uygulamaya). Kaynak: araştırma **K135**.

## 1. Teşhis

Aynı kareyi (uçuşun 126. karesi) üç yolla çizip karşılaştırdım:

| Sebep | Etkisi | Ölçü |
|---|---|---|
| **Veri** | Mapzen Terrarium karoları Boğaz boyunca daha kaba bir kaynaktan büyütülmüş: sırtlar yuvarlak, kıyıda ~100 m'lik basamaklar | GLO-30 aynı yerde belirgin biçimde keskin; tarihî yarımadada Terrarium ayrıca ~20–35 m kaymış |
| **Abartı** | Yükseklikler 3 kat (z14'te 2 kat) abartılıydı; yumuşak veriyle birleşince tepeler şişkin | |
| **Çözünürlük** | Videolar 720p çizilip tam ekrana büyütülüyordu | |
| **Sıkıştırma** | `ucus.webm` 12 saniyede 440 KB (~290 kbps): ince çizgiler karede bir eziliyordu | |
| **Kıyı çizgisi dokuda** | Haritanın 1–2 px'lik altın kıyı ve su çizgileri eğik bakışta pikselden ince kalıyor, kare kare görünüp kayboluyordu (titremenin asıl sebebi) | |

## 2. Seçenekler (kod yazılmadan önce sunuldu)

- **A.** Mevcut three.js yöntemini düzelt + yeni veri. ~1 sn/kare taslak.
- **B.** Blender Cycles (gerçek ışık izleme). Bu makinede ~65 sn/kare (yarım çözünürlük taslak); üç video günler sürer.
- **C.** İBB 2 m sayısal yükselti modeli (yalnız İstanbul il sınırı, erişimi belirsiz).
- **D.** Google fotogerçekçi 3B karolar (ücretli API, bugünkü binalar: tarih anlatımına uymaz, lisansı kısıtlı).
- **E.** MapLibre ile sayfada canlı 3B (telefonda pil ve akıcılık riski).

Kullanıcı A ile B'nin farkını görmek istedi; aynı karenin üç hâli (eski, A, B taslağı) gönderildi.
**Karar: A** (“A daha iyi”).

## 3. Yeni yükselti verisi ✅
- **Copernicus DEM GLO-30** (30 m; AWS Açık Veri `copernicus-dem-30m`, ücretsiz lisans, atıf zorunlu). Dört karo
  (N40/N41 × E028/E029), ~85 MB, depoda değil.
- `scripts/tarih/harita/glo30.py`: dört harita katmanının ızgaralarını tek bir 14,4 m'lik tabandan üretir (~30 sn).
  GLO-30 bir yüzey modeli: şehirde binalar ~30 m'lik pürüz. Düz ve pürüzlü yerler (şehir dokusu) daha çok
  yumuşatılır, sırt ve vadiler az; deniz 0.
- Hizalama: yeni veri z11, z13 ve “dar” katmanlarında eskisiyle 1 pikselden az farklı. Tarihî yarımadada (z14) eski
  Terrarium ~20–35 m kaymıştı.

## 4. Harita ✅
- Dört altlık ve 184 ayrıntı karosu yeniden üretildi (`colorize.py`, kıyı yumuşatması GLO-30 için 20 m).
  Karolar toplam 1,5 → 1,8 MB (daha çok ayrıntı); AVIF altlıklar 33–66 KB.
- **Sémhur'un 1453 haritası** yeni z14 kara maskesine yeniden oturtuldu: kara–deniz uyuşması 0,9589 → 0,9598.
  `geo.json`'da Sémhur çizgileri (eski kıyı, Lykos, kara ve deniz surları, Galata, zincir, Blakherna), yollar,
  gemi yolu ve köprü uçları 2–35 m taşındı. Akropol, Severus, Konstantin, tünel ve ordular değişmedi.
- Köprü uçları yeni yükseltiden yeniden hesaplandı (araştırma §23'te yeni tablo, eski değerler yanında).
  En dar yer 740 → 775 m çıktı; sayfa metni ölçüyü kaynaklardan veriyor (“yedi yüz metre kadar”), değişmedi.
- Gemi yolunun en yüksek noktası 68,7 m: metindeki “en az 70 metre” değişmedi.
- Kontrol (1440 px): akropol, kara surları, gemiler, zincir görünümlerinde çizgiler kıyıya oturuyor; kapanıştaki
  “Şehrin haritası” yeni altlıkla çalışıyor, konsol hatası yok.

## 5. Videolar ✅
Üç arazi videosu (uçuş, Boğaz, gemiler) baştan çizildi. Kamera yolları aynı; son kareler haritanın başlangıç
görünümüyle aynı (`VIDEO_END` geçerli).

| | Önce | Sonra |
|---|---|---|
| Yükselti | Mapzen Terrarium | Copernicus GLO-30 |
| Çözünürlük | 1280×720 | 1920×1080 (3840×2160'ta çizilip küçültülerek, 4× MSAA) |
| Abartı | 3 kat (gemiler 2) | 1,5 kat |
| Kıyı | dokuda 1–2 px çizgi (eğik bakışta titriyordu) | ekranda sabit 1,3 px **vektör** çizgi; doku eğik bakışta çizgisiz |
| Son kare | | sayfadaki harita dokusuna yumuşak geçiş (kıyı ve su çizgileri) |
| VP9 (WebM) | CRF 41, tek geçiş | CRF 31, iki geçiş, BT.709 etiketi |
| H.264 (MP4) | CRF 27 | CRF 23, BT.709 etiketi |

**Boyutlar** (KB):

| Video | WebM önce → sonra | MP4 önce → sonra | İlk kare afişi | Son kare afişi |
|---|---|---|---|---|
| ucus (12 sn) | 430 → 2.340 | 880 → 2.879 | 14 → 22 (1280 px) | 20 → 35 (1920 px) |
| bogaz (8 sn) | 278 → 1.224 | 603 → 1.745 | 18 → 19 | 18 → 34 |
| gemiler (10 sn) | 261 → 911 | 527 → 1.347 | 9 → 7 | 17 → 27 |

Videolar `preload="none"`: yalnız sahneye yaklaşınca iner. WebM'i oynatabilen tarayıcı onu seçer, oynatamayan
(eski Safari) MP4'ü alır.

**Doğrulama:**
- Kodlanmış WebM kare kare kaynakla karşılaştırıldı: PSNR her karede ~40–42 dB, dalgalanma yok. (ffmpeg'in
  zaman damgasıyla eşleyen ölçümü her 3. karede 24 dB gösterdi; WebM'in milisaniyelik zaman tabanından kaynaklanan
  bir ölçüm hatası olduğu, kareler sırayla eşlenerek doğrulandı.)
- Renk: Chromium'da videonun son karesi kaynak PNG'den en çok 1–2 seviye farklı; etiketli kodlama her tarayıcıda
  aynı çözülsün diye.
- Sayfada video → harita geçişi (1440 px, üç video): geçişin ilk anında fark ortalama 3 seviye, renk ortalaması
  aynı (±0,3); çift görüntü yok.
- 390 px telefonda video ve harita perdeleri, künyedeki yeni lisans notu kontrol edildi.

**Önce / sonra klipleri** sohbette paylaşıldı (aynı kamera yolu, üstte canlıdaki).

**Süre:** 4 çekirdekli, GPU'suz makinede ~5 sn/kare; üç video paralel ~20 dk.

## 6. Hız
Lighthouse (telefon, `devtools` kısıtlaması, yerel `next start`), `/tarih`: LCP 2,9–4,5 sn, CLS 0,001, TBT 520–770 ms.
LCP öğesi açılış cümlesi (yazı); önceki turdaki gibi iki kümeli (~3 / ~4,2 sn). Açılış arka planı (`ucus-0.avif`)
1920 px'te 45 KB olunca yazı tipiyle aynı anda indiği için 1280 px'e (22 KB) indirildi (önce 14 KB). Videolar ilk
yüklemede inmez.

## 7. Kalanlar ve öneriler
- **Telefona dikey video:** 16:9 videolar dikey ekranda kırpılıyor (kenarlar görünmüyor). Aynı sahnelerin 9:16
  sürümü çizilebilir (~20 dk çizim + kodlama, +~3 MB); istenirse.
- **B (Blender Cycles):** gerçek gölge ve ışıkla daha sinematik görüntü; bu makinede günler sürer. Daha güçlü bir
  makinede ya da kısa bir sahne için ileride denenebilir.
- **Salacak silueti** hâlâ Terrarium'dan (`lib/tarih/siluet.ts`); kabaca bir profil olduğu için fark görünmez,
  dokunulmadı.
- Gerçek telefonda ve Safari'de (MP4, renk etiketi) denenmedi.
- A-25 (Literata) hâlâ açık.

## 8. Değişen dosyalar
- `scripts/tarih/harita/glo30.py` (yeni), `scripts/tarih/video/prep.py` (yeni), `scene.html` ve `render.cjs`
  (yeniden yazıldı), `encode.mjs`, `colorize.py`, `geo.py`, `scripts/tarih/README.md`
- `public/tarih/harita/*` (altlıklar ve karolar), `public/tarih/geo.json`, `public/tarih/video/{ucus,bogaz,gemiler}*`
- `components/tarih/FilmMedia.tsx` (video altyazıları), `components/tarih/Sections.tsx` (künye)
- `docs/DECISIONS.md` (K-40), `docs/arastirma/istanbul-tarihi.md` (K135, §23 köprü tablosu), `CLAUDE.md` (durum)
