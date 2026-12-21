## Tarih 3B — Faz 13 raporu: yakın dönem (XV–XVII) ve bugünkü şehir

Tarih: 21 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-74 · Önceki teslimat: `docs/raporlar/tarih-3b-faz-12.md`

### 1. Özet

`/tarih` belgeselinin son üç bölümü (XV Modernleşme, XVI İşgal, XVII Cumhuriyet) artık 3B maketle anlatılıyor.
Zaman şehri bugüne kadar uzanıyor: 1995'ten sonra temsilî evlerin yerini **bugünkü İstanbul'un gerçek bina izleri** alır.

- **Bugünkü şehir:** OpenStreetMap'teki 182.174 bina izi, yükseklikleri çoğunlukla GEM-15 yüzey modelinden. Altı
  bölge, dört ayrıntı düzeyi; kalite seviyesi her bölgenin düzeyini seçer. Zaman şehrinde, “Şehirde gez”de ve
  belgeselde.
- **6 yeni simge yapı (26 → 32):** Boğaziçi, Fatih Sultan Mehmet, Haliç Metro ve Atatürk köprüleri, Haydarpaşa ve
  Sirkeci garları. Galata Köprüsü bugünkü hattına yeniden yerleştirildi. Olay listesi 149 → 161.
- **6 yeni 3B an (44 → 50):** Galata Köprüsü sudan yükselir (1840 → 1852), Tünel'in hattı (1875), 1919 işgal
  bölgeleri (şematik), Boğaz'ın iki köprüsü bugünkü şehrin içinde. Belgeselin on yedi bölümünün hepsinde 3B an var.
- **Künyede OSM atfı** (ODbL): bugünkü binaların göründüğü yıllarda belgeselde, zaman sayfasında ve Gez'de.
- Yeni npm bağımlılığı yok. Yeni veri: `public/tarih3d/bugun/` (17 dosya, 1,7 MB; bir ziyaretçi bunun bir kısmını
  indirir, §2.3).

### 2. Bugünkü şehir (13a–b)

#### 2.1 Veri

`scripts/tarih3d/bugun.py` (Python, salt okunur; ağa yalnız indirme için çıkar):

| Girdi | Ne | Lisans |
|---|---|---|
| BBBike İstanbul özütü (`Istanbul.osm.pbf`, Aralık 2026) | bina izleri, `height` ve `building:levels` etiketleri, sınıf | ODbL 1.0 |
| GEM-15 v1.1, w28s41 karosu (Google) | 15 m yüzey (DSM) ve zemin (DTM) modeli | CC BY 4.0 |

- Maketin kutusundaki **182.174 bina** (kutu dışı 437.109, 14 m²'den küçük 3.084 iz atlandı).
- **Yükseklik kaynağı:** OSM `height` 10.697 · kat sayısı × 3,1 m 5.074 · **GEM-15 154.866** (izin içindeki 15 m
  hücrelerde yüzey − zemin ortancası) · varsayılan (2 kat) 11.537. Her binanın kaynağı dosyada bir bayrakla durur.
- **Bölgeler:** Tarihî Yarımada (1453 sur içi, 250 m genişletilmiş), Galata–Beyoğlu–Beşiktaş, Boğaz'ın Avrupa kıyısı,
  Üsküdar, Kadıköy, kuzey (Şişli, Kağıthane, Eyüp, Zeytinburnu). Ortanca yükseklik 7–11 m, %95'lik 15–24 m.
- **Düzeyler:** bina bina · ada (6 m'ye kadar sokaklar kapalı) · kaba ada (12 m) · uzak kütle (24 m). Biçim: kendi
  ikili biçimimiz (`IST1`, 0,5 m ızgara, değişken uzunluklu tamsayı), `lib/tarih3d/bugun.ts` çözer.
- **Kabul:** Tarihî Yarımada bina bina **540 KB** (gzip 392 KB) ≤ 1 MB ✅.

#### 2.2 Sahnede

- Çokgenler **Web Worker'da** kütleye çevrilir (düz çatı, avlular delik, taban araziye oturur). İşçi açılamazsa ana
  iş parçacığında.
- **Yıl geçişi:** katman 1995'te 4 yılda yükselir; temsilî evler bu sürenin ilk yarısında çöker (yeni kütleler boş
  yerde yükselsin). 1925'ten itibaren veri önceden iner (zaman sayfası); belgeselde 1900'den sonraki her anda. Bu bir veri katmanı değişimidir, binaların yapım yılı
  değil; kart bunu söyler (OSM izlerinin çoğunda yapım yılı yok).
- Simge yapıların alanındaki OSM izleri çizilmez (garların, sarayların altındaki kütleler maketle çakışmasın).
- Gece pencere ışıkları bu katmanda da yanar (Faz 10'un gölgelendiricisi).
- Seçilince kart: “Bugünkü şehir: OpenStreetMap bina izleri”, yükseklik kaynakları ve düzey.

#### 2.3 Kalite seviyesine göre

| Seviye | Yarımada | Beyoğlu | Beşiktaş, Üsküdar, Kadıköy | Kuzey |
|---|---|---|---|---|
| Yüksek | bina | bina | ada | kaba |
| Dengeli | ada | ada | kaba | uzak |
| Dengeli, telefon | ada | ada | uzak | uzak |
| Hafif | — | — | — | — |

Ölçüm (zaman sayfası, 2026, bütün şehir; SwiftShader, gerçek ekran kartı değil):

| Ekran ve seviye | Bugün katmanı | İnen | Sahne toplamı |
|---|---|---|---|
| 1440, Yüksek | 63.114 kütle, 0,94 M üçgen | 1,24 MB | 1,37 M üçgen (≤ 2 M), 13–19 çağrı, 216 MB |
| 1440, Dengeli | 358 bin üçgen | 0,41 MB | 514 bin |
| 390, Dengeli (telefon) | 277 bin üçgen | 0,31 MB | 433 bin |
| 390, Hafif | kapalı | 0 | 219 bin |

**Dürüst not:** telefonun Dengeli bütçesi (250 bin üçgen) Faz 13'ten önce de 358 bin ile aşılıyordu; bugün katmanı
telefonda 277 bin daha ekliyor (toplam 433 bin). Gerçek telefonda ölçülmedi; Faz 15'in işi.

### 3. Yeni simge yapılar (13c)

Yer ve yön OpenStreetMap hatlarından (orta nokta, uçtan uca yön); ölçüler Vikipedi'den (İngilizce ve Türkçe,
21 Ara 2026'da okundu). Köprülerin açıklıkları ayrıca arazideki su genişliğiyle denetlendi.

| Yapı | Hâller | Ölçü | Not |
|---|---|---|---|
| Boğaziçi Köprüsü | 1973 | 1.560 m, ana açıklık 1.074, kuleler 165 m, tabliye 33,4 m, deniz açıklığı 64 m, eğik askılar | kuleler kıyıda (arazide su −525 … +500 m) |
| Fatih Sultan Mehmet | 1988 | 1.510 m, 1.090, kuleler yoldan 105 m, tabliye 39 m, düşey askılar | açılış günü kaynaklarda farklı (3 Haziran / 3 Temmuz) |
| Haliç Metro Köprüsü | 2014 | 936 m, kuleler 65 m, tabliye denizden 13 m, 12,6 m; döner bölüm Unkapanı yanında | eğik askılı, yelpaze kablolar |
| Atatürk Köprüsü | 1836 Hayratiye (ahşap dubalı, ~400 m), 1875 demir, 1912 Galata'dan taşınan, 1936 fırtına (yok), 1940 bugünkü (477 × 25 m) | | 1875 köprüsünün boyu kaynaklarda 480 / 780 m (İng./Tr. Vikipedi): “güçlü tahmin” |
| Haydarpaşa Garı | 1908, 1917 patlama ve onarım, 2010 çatı yangını | U planı OSM'den; çatı GEM-15'te 26–31 m, en yüksek ~35 m | açılış 1908 (Tr.) / 1909 (İng.); mimarların adları kaynaklarda farklı; 1917'den önceki kule boyu temsilî |
| Sirkeci Garı | 1890 | 96 × 21 m iz OSM'den, gövde ~10 m, saat kuleleri ~15 m (GEM-15) | biçim temsilî (Jasmund'un cephesi sadeleştirildi) |

- **Galata Köprüsü yeniden yerleşti:** bugünkü köprünün OSM hattına (41,02001 / 28,97318, yön 29°; eskiden 16°).
- **Haydarpaşa'nın dolgusu arazide yarı yarıya su:** GLO-30 arazisinde dolgu tam yok; gar kıyıya oturuyor ama
  arkasındaki rıhtım suyun içinde kalıyor. Kıyı parçası eklemek ertelendi. *Sonra (K-78):* `haydarpasa` kıyı
  parçası eklendi (2,3 ha, 1899–1908); gar 1908'den sonra karada. Faz 15 raporu §14.
- Köprüler suda durur: temel eteği ve ev temizleme alanı uygulanmaz.

### 4. Belgeselde XV–XVII (13d)

| Bölüm | An | Yıl | Kamera | Ne görünür |
|---|---|---|---|---|
| XV | bölüm başı | 1840 | Galata, 200° | köprüsüz Haliç ağzı |
| XV | Galata Köprüsü | 1852 | Galata, 125° (köprüyü yandan) | 1845 köprüsü sudan yükselir; Galata Köprüsü, Galata Kulesi, Yeni Cami |
| XV | Tünel | 1875 | Galata, 255° (yamaç yandan) | Karaköy'den Beyoğlu'na hat çizilerek gelir |
| XVI | bölüm başı | 1918 | şehir, 190° | — |
| XVI | işgal bölgeleri | 1919 | şehir, 190° | üç bölge sınırı (şematik) ve adları |
| XVII | köprüler | 1973 – 2016 (sahne 2016) | Boğaziçi–FSM arası, 200° | iki köprü, bugünkü şehir, Dareios'un gemi köprüsünün yeri |

- **İşgal bölgeleri şematik:** Fransız bölgesi kara ve deniz surlarının izinden (2B haritanın sur çizgilerinin uç
  noktaları), İngiliz (Pera–Galata) ve İtalyan (Kadıköy–Üsküdar) bölgeleri semtlerin kabaca çevresi. Künyede
  “bölge sınırları şematik”. Renkler (mavi, turuncu, mor) renk körlüğü denetiminden geçti (en kötü komşu ΔE 23,
  tritan 13); kimliği ayrıca her bölgenin adı taşır. Testte: her bölgenin işareti yalnız kendi halkasının içinde.
- **Köprüler anı kendi görünümüyle:** 2B harita bütün Boğaz'ı gösterir, maketin kutusundan taşar. 3B an kutunun
  içinde, Boğaziçi ile FSM arasında; künyede “Yavuz Sultan Selim Köprüsü maketin dışında, kuzeyde”. Test bu istisnayı
  denetler (2B görünüm kutu dışında, 3B görünüm kutunun içinde, gerekçe yazılı).
- **Künye uzayınca sarılır** ve koyu bir zemin üstünde durur: bugünkü şehrin açık renkli binaları üstünde de okunur.
- 2B kalan 5 harita anı (Herodot'un Boğaz'ı, Bizans'ın geçiş parası gibi) kutunun dışına bakar; değişmedi.

### 5. Kabul ölçütleri (PLAN-TASLAGI §Faz 13)

| Ölçüt | Durum |
|---|---|
| Bugünkü doku, Fatih ilçesi ≤ 1 MB | ✅ 540 KB bina bina (Dengeli'de ada düzeyi 113 KB) |
| ODbL atfı künyede | ✅ bugünkü binaların göründüğü yıllarda (≥ 1995) belgesel, zaman sayfası, Gez; ayrıca `LISANS.txt` ve kart |
| 1900 dokusunda ada başına kaynak paftası kartta | ❌ **ertelendi** (§7) |
| Galata Köprüsü hâlleri, Dolmabahçe, Tünel | ✅ köprünün beş hâli Faz 4'ten, yeri bugün düzeldi; Dolmabahçe Faz 4'ten; Tünel hattı belgeselde |
| 1918–23 işgal (şematik) | ✅ |
| Bugün: OSM + GEM-15, üç köprü, Marmaray, Yenikapı dolgusu | 🟡 OSM + GEM-15 ✅; köprülerden ikisi kutuda (YSS dışarıda); Yenikapı dolgusu Faz 5'in kıyı parçasında (K5); Marmaray yeraltında, çizilmedi |
| Vapurlar | ✅ Faz 9'un canlılığından (yılına göre) |
| Belgesel baştan sona 3B | ✅ on yedi bölümün hepsinde 3B an (50); kutu dışı 5 harita anı 2B |

### 6. Ölçümler (belgesel)

Playwright, GPU'suz Chromium (SwiftShader), WebGL2, üretim derlemesi (`next start`), Dengeli.

| An | Ek inen veri | Ne iner |
|---|---|---|
| (ilk 3B an, XI'den önce) | 0,59 MB, ~3,2 sn | arazi 240 KB, renk 113 KB, yapılar |
| XV bölüm başı | 0,04 MB | |
| Galata Köprüsü | 0,08 MB | harita karoları |
| Tünel | 0,33 MB | Yeni Cami 1895 fotoğrafı (334 KB, 2B levha) |
| XVI bölüm başı | 0,01 MB | |
| İşgal bölgeleri | 0,14 MB + bugün ~0,39 MB | bugünkü şehir burada **önceden** iner (aşağıda) |
| Köprüler | ~0,4 MB (hesap: 0,79 − bugün) | 2014 panoraması 228 KB |

Bölüm başına ≤ 1 MB ✅. İlk ölçümde bugünkü şehir ancak köprüler anında iniyordu (0,79 MB) ve binalar kamera
uçuşundan sonra birden beliriyordu. Düzeltme: 1900'den sonraki her zaman anında sahne bugün verisini önceden ister
(`ZamanSahne.bugunOnceden`). Dengeli'de altı dosya: Yarımada ada 111 KB, Üsküdar kaba 71, kuzey uzak 60, Kadıköy kaba
54, Beyoğlu ada 47, Beşiktaş kaba 42. Öndeki anlar indikten sonra her an ≤ 0,3 sn'de görünür.

Bu kapsayıcının 4 çekirdeği olduğu için ayarsız tarayıcı **Hafif** seçiyor (`tahminEt`: ≤ 4 çekirdek ve dar ekran);
ölçümler Dengeli zorlanarak alındı. Hafif'te bugün katmanı kapalıdır, köprüler anında Boğaz kıyıları boş görünür.

### 7. Ertelenenler ve bilinen kusurlar

- **1900 dokusu (Goad / Pervititch paftalarından bina bina):** ertelendi. Elimizde oturtulmuş tek uygun pafta IFEA'nın
  1904 paftası (0,13 km²; Gallica). Renkten bina izi çıkarmak ayrı bir veri hattı ister ve bu turda zaman yetmedi.
  1880–1990 arası şehir Faz 6–7'nin temsilî evleriyle kalıyor (kart “temsilî”).
- **Eski fotoğrafla aynı kare (fSpy):** yapılmadı.
- ~~**1995–99 geçişinde** eğimli arazide çatılar kısa süre kıymık gibi görünüyor~~: düzeldi (K-78, Faz 15 raporu §14).
- ~~**Haydarpaşa dolgusu** arazide eksik (§3)~~: kıyı parçası eklendi (K-78). Marmaray ve Yenikapı aktarma merkezi
  çizilmedi.
- **Telefon bütçesi** aşılıyor (§2.3); gerçek telefonda ölçülmedi.
- Gerçek telefonda denenmedi (öbür fazlar gibi).

### 8. Denemeler

- **Birim testleri:** `tarih3d-bugun.test.ts` (yeni: çözücü, bölge ızgarası, düzey seçimi, kart, ODbL atfı),
  `tarih3d-yapilar.test.ts` (köprüler ve garlar: kutuda, kaynaklı, ölçüler, Atatürk'ün hâlleri, Haydarpaşa'nın
  yükseklikleri), `tarih3d.test.ts` (yeni bölümler, işgal bölgeleri, kutu içi görünüm istisnası). Bütün takım:
  676 geçti, 25 atlandı.
- **Tarayıcıda** (1440 × 900 ve 390 × 844, hareket azaltma dahil): dört yeni an, zaman sayfası 2016–2026, sayfa
  hatası yok. Ekran görüntüleri kontrol edildi: köprü yandan, Tünel hattı, üç bölge halkası, Boğaz köprüleri, künye.
