## Tarih 3B — Faz 7 raporu: zaman geçişi (şehrin zamanı)

Tarih: 21–22 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-68 · Sayfa: `/panel/tarih-3b/zaman` (yeni) ·
Önceki teslimat: `docs/raporlar/tarih-3b-faz-6.md`

### 1. Özet

- **Yeni deneme sayfası: “Şehrin zamanı”.** Bir yıl kaydırıcısı var: MÖ 700'den 2026'ya. Kaydırdıkça şehir büyür,
  yanar ve yeniden kurulur.
  - Evler yapım yılına göre yerden yükselir, yıkılınca çöker.
  - Simge yapılar hâlden hâle geçer (Ayasofya'nın minareleri, Galata Kulesi'nin külahı, Yeni Cami'nin yarım hâli).
  - Kıyı parçaları dolguyla karaya döner; Theodosius limanı dolar.
  - Surlar yapıldıkları yılda yükselir; Galata suru 1864'te yıkılır.
  - Dört büyük yangın yalnız kendi anında şehrin üstünde kor gibi parlar: 532, 1203–1204, 1660, 1865.
- **İzle düğmesi:** şehir duraktan durağa kendi kendine ilerler. Bugüne varınca yeniden basılırsa kısa bir
  solmayla başa döner.
- **Olay listesi (127 olay):** yerleşim, yangın, yapı, kıyı ve sur olayları. Bir olaya basınca maket o yıla gider,
  kamera olayın yerine uçar ve olayın kaynak kartı açılır. Liste aynı zamanda 3B'nin HTML ikizidir: ekran okuyucu ve
  3B açılmayan cihaz da aynı bilgiye ulaşır.
- **Yerine bırakılan yapının izi (hayalet kontur):** yıkılan yapının yerinde ince altın bir kontur kalır.
  - Havariyun Kilisesi: 1462'den sonra Fatih Camii'nin altında.
  - Büyük Saray: 1610'dan sonra.
  - Konstantin Forumu: 1500'den sonra.
  - Milion: 1500–1967 arası.
- **Beş kamera:** bütün şehir, Tarihî yarımada, Sur içi yakından, Galata ve Pera, Üsküdar ve Kadıköy.
- Yeni npm bağımlılığı ve yeni veri dosyası yok. Şehir tarayıcıda, Worker içinde kuralla üretilir; kıyı parçaları
  Faz 5'in `kiyilar.json` dosyasından okunur.

### 2. Nasıl çalışıyor

**Bütün dönemler tek seferde kurulur.** Sayfa açılırken Worker bütün dönemlerin evlerini bir kez üretir. Her evin
yapım ve yıkım yılı, yangın kartı ya da yerleşim kartı vardır. Yıl değişince CPU'da yalnız birkaç sayı değişir:

- yıl değişkeni (gölgelendiriciye tek sayı);
- kıyı parçalarının kara oranı (parça başına bir sayı);
- her örnek dizisinin `count` değeri: diziler yapım yılına göre sıralı, ikili aramayla bulunur;
- yangın merkezi, ekseni ve gücü.

Yükselme ve çökme gölgelendiricide hesaplanır:

| Olay | Süre | Görünüm |
|---|---|---|
| Yapım | 6 yıl | Ev yerden yükselir |
| Yıkım | 3 yıl | Ev çöker ve küçülür |

Gölge geçişi de aynı konumdan çizildiği için gölgeler yapılarla birlikte yükselir.

**Evler kuşak × tür dizilerinde.** Her yapım dönemi (kuşak: 0, 600, 1000, 1300, 1500, 1650, 1800, 1900) ve her ev
türü için bir `InstancedMesh` var. Gizli diziler hiç çizilmez. Bu düzen çizim çağrısını 238'den 85'e indirdi.

**Mahalleler eşit yayılır.** Bir bölge 300 m aralıklı bir ızgarayla mahallelere bölünür; her mahalleye merkeze
yakınlığa göre ev düşer (`mahallelere`). Önceki sürümde büyük bölgeler merkezden dışa dolduruluyordu ve geniş boş
alanlar kalıyordu.

**Yangın kuralı:**

- Yangın yılında bandın içindeki evler çöker.
- Bant sonraki on iki yılda yeniden kurulur: Nika %95, Haçlı yangınları %30, 1660 %90, 1865 %85.
- Yeniden kurulan evler o dönemin stil karışımıyla gelir: 1865'ten sonra kâgir sıra ev.
- Parıltı yılın yarım yıl öncesinden üç yıl sonrasına kadar sürer. Benekli ve yumuşak kenarlıdır, ışık
  turuncuya kayar; hareket azaltmada titremez.

**Kıyı kuralı:** her kıyı parçası (`kiyilar.json`, 11 parça) `karaYili`'ndan önce su, sonra kara. Geçiş 8 yıllık
yumuşak bir kayma ile olur. Yılı bilinmeyen limanlar (Neorion) 1900'e kadar su sayılır. Dolgu karası açık kum
rengindedir; böylece yeni kara ayırt edilir.

**Seçim:** sahnede bir eve, yapıya ya da sura dokununca o nesnenin o yıldaki kartı açılır. Kartlar şunlardır:

- ev: yerleşim evresinin ya da yangın sonrası yeniden yapımın sınıf kartı;
- simge yapı: o yılki hâlinin kartı;
- sur: sur kartı;
- iz: hayalet kart.

Ölmüş ya da henüz yapılmamış örnek seçilmez.

### 3. Yerleşim sıraları

| Sıra | Evreler |
|---|---|
| Tarihî Yarımada | MÖ 660 Byzantion · 196 Roma kenti · 330 Konstantinopolis · 440 Theodosius surlarının içi · 610 Veba ve kuşatmalar · 800 Orta Bizans · 1204 Latin işgali ve geç Bizans · 1453 Fetihten sonra · 1700 18. yüzyıl · 1870 19. yüzyıl · 1950 Apartmanlar |
| Galata ve Pera | 1267 Ceneviz Galata'sı · 1550 bağlar · 1870 Pera · 1950 Beyoğlu |
| Kasımpaşa ve Hasköy | 1520 Tersane mahalleleri · 1850 · 1960 |
| Üsküdar | MÖ 400 Khrysopolis · 1352 Osmanlı Üsküdar'ı · 1550 Selatin camileri çevresinde · 1750 · 1960 |
| Kadıköy | MÖ 685 Kalkhedon · 640 Köy · 1460 Osmanlı köyü · 1870 Banliyö · 1955 Apartmanlar |
| Eyüp | 1458 Eyüp Sultan çevresi · 1700 · 1960 |
| Beşiktaş | 1600 Saray bahçeleri ve köy · 1860 · 1960 |
| Kara surlarının dışı | 1955 Sur dışına yayılma |

Her evrenin kartı, kaynağı ve kanıt düzeyi var (çoğu temsilî). Ev sayıları nüfusla orantılı değil, sıklığı
gösterir; sayfada da böyle yazıyor.

### 4. Kabul ölçütleri (PLAN-TASLAGI §Faz 7)

| Ölçüt | Durum |
|---|---|
| Yapım yılına göre sıralı örnekler + `count` + gölgelendiricide yükselme | ✅ |
| Kıyı katmanı solmaları (K0→K5) | ✅ Parça parça, yıla göre; kaydırıcının altında “kıyı K3” gibi durum yazar |
| Yangın bantları (532, 1204, 1660, 1865), yalnız kendi anında | ✅ Testte: parıltı yalnız yılın −0,5…+3 aralığında |
| Hayalet kontur (Havariyun → Fatih) | ✅ Dört iz; testte Havariyun izi Fatih'in altında ve 1462'den önce yok |
| Hareket azaltmada çapraz solma | ✅ Geçiş anında, sahne 420 ms solup gelir; İzle duraktan durağa atlar |
| İzle kipinde süre kuralı | ✅ `gecisSuresi` (uzun atlama ≤ 2,6 sn) + durakta bekleme (`oynatAdimi`) |
| Deneme sayfasında yıl kaydırıcısı: MÖ 600 → bugün | ✅ MÖ 700 → 2026 |
| Geçiş CPU ≤ 2 ms/kare | ✅ GPU'suz tarayıcıda (1440, Dengeli) yıl değişimi p95 **0,2 ms**, en kötü 0,2 ms. Gerçek telefonda ölçülmedi |
| Anakronizm listesi testten geçiyor (ör. 1900'de Galata külahı yok) | ✅ 9 test (araştırma 16 §6c): Galata külahı 1875–1966 yok; Ayasofya minare ve payandaları; Sultanahmet, Süleymaniye; Yeni Cami yarım hâli; Fatih ve Havariyun; Kız Kulesi; Çemberlitaş; Galata Köprüsü ve Dolmabahçe; hiçbir hâl kendi yılından önce yok. Konutta: fetihten önce Osmanlı evi, 1865'ten önce kâgir sıra ev, 1950'den önce apartman yok |

### 5. Ölçümler

Playwright, GPU'suz Chromium (SwiftShader), WebGL2, 1440×900, Dengeli kalite:

| Ölçü | Değer |
|---|---|
| Sayfanın hazır olması | 3,6–3,9 sn |
| Worker'da üretim + sahne kurulumu | 1,06–1,31 sn + 0,53–0,6 sn |
| Bütün dönemlerin evi | 29.568 |
| 1453'te görünen ev | 1.978 |
| Sahnedeki üçgen | 214 bin (bütçe 250 bin) |
| Çizim çağrısı | 83–85 (bütçe 100) |
| GPU belleği | 68–77 MB |
| Yıl değişimi (CPU) | p95 0,2 ms |

Kare süresi GPU'suz tarayıcıda anlamlı değildir (yazılımla çizim); gerçek telefonda ölçülmeli. Sayfadaki “Ölçüm”
paneli 10 saniyede MÖ 700'den bugüne gider ve iki sayı verir: kare p95 ve yıl değişimi p95.

### 6. Dosyalar

| Dosya | Ne |
|---|---|
| `lib/tarih3d/zaman.ts` | Yerleşim sıraları ve evreler, yangınlar, büyüme, izler, dönem adları, duraklar, geçiş süresi, kameralar, sahne tanımı |
| `lib/tarih3d/zamanUret.ts` | Worker'da zaman şehri: evlerin yapım ve yıkım yılı, kuşak × tür grupları, mahallelere yayma, yangın yıkımı ve yeniden kuruluş, kıyı maskesi, surlar, hâl kütleleri |
| `lib/tarih3d/zamanOlay.ts` | Olay listesi (yeri ve kartıyla), yangın ve iz kartları, yıl kartı çözümü |
| `components/tarih3d/zamanSahne.ts` | Sahne: TSL ile yükselme ve çökme, kıyı parçaları, yangın parıltısı, birleşik sur ve simge yapı ağları, seçim, `setYil` ve `git` |
| `components/tarih3d/Zaman.tsx`, `ZamanYukle.tsx`, `app/(app)/panel/tarih-3b/zaman/page.tsx` | Deneme sayfası |
| `components/tarih3d/motor.ts` | `kurOzel`, `ekleAnim`, `isikKaris`, `golgeYenile`, `odakla`, örnek başına seçim (`secFn`), görünmeyen nesne seçilmez |
| `components/tarih3d/tarih3d.css` | `.t3z` bölümü: kamera düğmeleri, yıl paneli, olay listesi |
| `components/panel/Panel.tsx`, `Sahne1453.tsx` | Panele ve 1453 sayfasına bağlantı |
| `tests/unit/tarih3d-zaman.test.ts` | 43 test: büyüme, anakronizm, evreler, yangınlar, izler, geçiş, kıyı maskesi, üretici, olaylar ve kartlar, kameralar |

### 7. Denemeler

Playwright ile 1440×900 ve 390×844'te:

- yıllar MÖ 500, 532, 1204, 1453, 1660, 1900, 2026;
- beş kamera, seçim ve kartlar;
- İzle, durdurma, başa sarma;
- olay listesinden olay seçme (kamera olayın yerine uçtu);
- hareket azaltma kipi;
- 10 saniyelik ölçüm.

Konsolda hata yok. Denetimlerin hepsi geçti: `typecheck`, `lint`, `test` (585) ve `build`.

Bulunup düzeltilenler:

- **Çizim çağrısı 238 idi** (bütçe 100). Surlar ve simge yapılar birleşik ağlara, evler kuşak gruplarına alındı: 85.
- **Şehirde geniş boş alanlar ve ev şeritleri** vardı: büyük bölgeler merkezden dışa doluyordu. Mahallelere eşit
  yayma.
- **Yangın düz turuncu bir leke gibiydi.** Gürültü benekleri, yumuşak kenar, evlerde kor; ışık karışımı yarıya indi.
- **1862'de Beşiktaş'ta kâgir sıra ev vardı** (1865 yangınından önce). Beşiktaş 19. yüzyıl karışımı düzeltildi;
  evre düzeyinde test eklendi.
- **“Yenikapı dolgusu dolgusu”:** kıyı olay adları tekrar etmiyor; test var.
- **İzle bugünden başa sararken 2.700 yılı hızla geri oynatıyordu.** Artık kısa bir solmayla atlıyor.
- **Olay listesinden seçince maket üst çubuğun altına kayıyordu.** Kaydırma payı eklendi; kamera da olayın yerine
  uçuyor.
- **Ev sayısı ölmüş evleri de sayıyordu.** Yalnız ayakta olanlar sayılıyor.

### 8. Bilinen sınırlar

- **Gerçek telefonda denenmedi.** Kare p95 ve 30 bin evlik kurulumun süresi gerçek cihazda ölçülmeli.
- **Ev sayıları sıklığı gösterir, nüfusu değil.** Mahallelerin yerleri ve sınırları kaynaklardan kabaca; sokaklar
  kuralla.
- **Yangın bantları elips.** Kaynaklardaki tariften kaba alanlar; gerçek yangın haritası (ör. 1865 için) oturtulmadı.
- **Kıyıda yalnız 11 parça.** Kıyının dolgular dışındaki değişimleri (Lykos deltası, Bizans limanlarının yavaş
  dolması) parça parça değil.
- **1453 sonrası simge yapıların hepsi yok.** Sinan camilerinin çoğu, çeşmeler, hanlar ve hamamlar sonraki fazların
  işi (Faz 12).
- **Bugünkü binalar (OSM) yok;** apartmanlar temsilî. Bu ortamdan Overpass'a erişilemedi.
- Sayfa deneme; belgesele bağlanması Faz 8 (Şehirde gez) ve Faz 11–13'te.

### 9. Sıradaki

Faz 8: “Şehirde gez” v1. Belgeselin sonunda serbestçe gezilebilen şehir: dört dönem, otuz yer, yere dokununca kart.
Bu fazın zaman sahnesi oranın temeli olacak.
