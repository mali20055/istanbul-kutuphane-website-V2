## Tarih 3B — Faz 12 raporu: Osmanlı bölümleri (XII–XIV) 3B'de

Tarih: 21 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-73 · Önceki teslimat: `docs/raporlar/tarih-3b-faz-11.md`

### 1. Özet

`/tarih` belgeselinin XII–XIV. bölümleri (Kostantiniyye, Sinan, Lale Devri) artık 3B maketle anlatılıyor.

- **8 an 3B'ye geçti:** 1 harita anı (Fatih'in şehri) ve 7 silüet anı. Belgeselde 3B an sayısı 36 → 44.
- **Silüet 3B'de, Salacak'tan.** Kamera Üsküdar'daki Salacak sırtında durur ve yarımadaya bakar. Yapılar yılına göre
  yükselir. Yükseklikler 3 kat abartılı; künyede yazar.
- **Minyatür imza anı (tek kez):** XII. bölümde kamera tepeye çıkar, şehir kâğıt rengine döner ve yapılar plan-eğik
  çizimle “ayağa kalkar” (Matrakçı'nın 1537 minyatürüne yakın düzen).
- **1660 yangını:** 24 Temmuz 1660 akşamının göğü (günü kaynaklı, saati temsilî), yangın ışığı. Sonra şehir 1720'ye
  akar: Yeni Cami tamamlanır, mahalleler yeniden yapılır.
- **9 yeni simge yapı** (17 → 26): Bayezid, Şehzade, Rüstem Paşa, Mihrimah (Edirnekapı), Eyüp Sultan camileri,
  Yedikule, Eski Saray, Beyazıt Kulesi, Cevahir Bedesteni. Hepsinin kaynaklı kartı ve yıllara göre hâlleri var.
- Yeni npm bağımlılığı yok. Yeni veri dosyası yok: yapılar Worker'da kuralla üretilir.

### 2. An an

| Bölüm | An | Yıl (künye) | Kamera | Etiketlenen yapılar |
|---|---|---|---|---|
| XII | Fatih'in şehri (`katmanlar`) | 1455 – 1478 (sahne 1478) | **minyatür**: tepeden, dar açı | Eyüp, Fatih Camii, Eski Saray, Topkapı, Yedikule (Bedesten Eski Saray'la çakışınca gizlenir) |
| XIII | bölüm başı | 1453 | Salacak, 238°, 15° pencere | — |
| XIII | Bizans silüeti | 1453 | Salacak, 238° | Ayasofya, Konstantin Sütunu |
| XIII | ilk Osmanlı kubbeleri | 1512 | Salacak, 259° | Bayezid, Fatih (Havariyun izi) |
| XIII | Sinan'ın silüeti | 1539 – 1588 (sahne 1588) | Salacak, 257° | Şehzade, Süleymaniye, Rüstem Paşa, Bayezid |
| XIV | bölüm başı | 1617 | Salacak, 238° | — |
| XIV | Sultanahmet | 1623 | Salacak, 238° | Sultanahmet, Ayasofya |
| XIV | 1660 yangını | 1660 → 1720 | Salacak, 258° | Süleymaniye, Yeni Cami |

- **Silüet anlarında gök temsilî akşam** (o yılın 1 Haziran'ı; künyede “gök temsilî”). Güneş yarımadanın arkasında,
  yapılar göğe karşı koyu: 2B silüetin ışığı.
- **İki yıl kaydırıldı.** Zaman şehrinde bir yapı tamamlandığı yıldan sonra 6 yılda yükselir (Faz 7 kuralı). Etiketli
  yapı anında tam boyunda olsun diye “ilk Osmanlı kubbeleri” 1506 yerine **1512**, Sultanahmet 1617 yerine **1623**
  (bölüm başından buraya gelirken cami yükselir). Test bunu denetliyor.
- **Sultanahmet anının künyesi** artık sahnenin yılı (1623). Eski “1609 – 1617” yazısı kalktı.

### 3. Yeni simge yapılar

| Yapı | Yer | Hâller | Ölçünün kaynağı |
|---|---|---|---|
| Bayezid Camii | 41.0103, 28.9653 | 1506 | Vikipedi: kubbe 16,78 m, yükseklik 44 m, 2 yarım kubbe, kanatların ucunda 2 minare |
| Şehzade Camii | 41.0138, 28.9572 | 1548 | kubbe 19 m, 37 m; 4 yarım kubbe; 2 minare 55 m, ikişer şerefe |
| Rüstem Paşa Camii | 41.0176, 28.9687 | 1563 | yüksek kaide (altında dükkânlar), 1 minare |
| Mihrimah Sultan (Edirnekapı) | 41.0292, 28.9358 | 1570 (yaklaşık) | kubbe 20 m, 37 m; 1 minare |
| Eyüp Sultan Camii | 41.0480, 28.9338 | 1458 (temsilî), 1798 yapım hâlinde, 1800 | 1798–1800 yeniden yapıldı, minareler hariç |
| Yedikule | 40.9932, 28.9234 | 1458 | beşgen; 2 Bizans kulesi, Altınkapı'nın 2 kulesi, 3 Osmanlı yuvarlak kulesi |
| Eski Saray | 41.0130, 28.9643 | 1458 saray, 1687 yandı (kütle yok), 1866 Harbiye binası | Evliya: kurşun örtülü dikdörtgen sur; 1687 yangını; Bourgerois 1865–66 |
| Beyazıt Kulesi | 41.0128, 28.9649 | 1749 ahşap, 1756 yandı/yeniden ahşap, 1828 taş (85 m) | Senekerim Balyan, 1828 |
| Cevahir Bedesteni | 41.0106, 28.9685 | 1461 | 43,30 × 29,50 m, 3 × 5 kubbe |

- **Fatih Camii'nin minareleri 58 m** (silüet çiziminin ölçüsü, araştırma §24). Kartında “temsilî”.
- **Eski Saray'ın içi temsilî:** sur belgeli, köşklerin sayısı, yeri ve biçimi uydurma değil ölçek için. Kart
  “temsilî”, maket alçı rengi. Önce “biçim bilinmiyor” (yarı saydam altın hayalet) denendi; silüetin ortasında
  parlayan bir kutu gibi duruyordu ve surun kendisi belgeli olduğu için geri alındı.
- **Kit:** cami kitine iki minare düzeni (`kanat`: giriş cephesinin iki ucu; `tek`) ve kaide (`kaide`: teras) eklendi.
  Yeni kitler: `yedikule`, `bedesten`, `eskiSaray`, `beyazitKulesi`. Üçgen bütçesi testte (yakın ≤ 15k, uzak ≤ 2k).

### 4. Silüet ölçüsü (kabul: fark ≤ %5)

2B silüet (`lib/tarih/siluet.ts`) Salacak'tan ölçülü bir çizim: her yapının açısı, uzaklığı ve en yüksek noktası.
3B maket aynı ölçülerle denetleniyor (`tests/unit/tarih3d.test.ts`):

- **Yer:** silüetteki 12 yapının Salacak'tan açısı ≤ 2°, uzaklığı ≤ %5 tutar.
- **Yükseklik:** 10 yapının maketteki en yüksek noktası silüetinkini ≤ %5 tutar (Sinan'ın ölümü 1588; Sultanahmet ve
  Yeni Cami 1665). Galata Kulesi dışarıda: 2B bugünkü külahı çizer, 3B o yılın hâlini (külah 1509 ve 1831'de değişti).
- **Kamera:** `salacakPoz` gözü Salacak'a koyar (yerden 120 m, Kız Kulesi kadrajın altında kalsın diye), bakış
  açısı silüetteki açıyla aynı; pencere genişliği (14–24°) dar ekranda büyür. Testte.
- Yükseklikler ekranda 3 kat (`dikey: 3`). Bu bir “kesme” dönüşümüyle yapılır: geometri değişmez, yalnız görüntü.

### 5. Minyatür imza anı

- Kamera tepeye çıkar (eğim 88°), görüş açısı 22°'ye daralır.
- 1,8 sn'de tek bir dönüşüm devreye girer: yükseklik 5 kat ve her nokta yüksekliği kadar kuzeye kayar. Yapılar ve
  surlar haritanın üstünde plan-eğik “ayağa kalkar”. Işık yumuşar, renkler kâğıt tonuna döner.
- Hareket azaltmada dönüşüm beklemeden gelir. Bu görünüm yalnız bu anda; başka ana geçince maket olağan hâline döner.
- Künye: “minyatür düzeni, yükseklikler abartılı”.

### 6. Kabul ölçütleri (PLAN-TASLAGI §Faz 12)

| Ölçüt | Durum |
|---|---|
| 2B silüet hareket azaltmada ve Hafif'te yedek olarak kalır | ✅ Bu iki durumda silüet anlarında maket açılmaz, 2B ölçülü çizim kalır. Harita anları (minyatür dahil) 3B'de. |
| Silüet 3B'de ölçülü çizimle örtüşür (fark ≤ %5) | ✅ Yer ve yükseklik testte (§4) |
| Eski Saray, Bedesten, Yedikule, Topkapı, Eyüp, Fatih (ilk plan → 1766 sonrası) | ✅ Topkapı ve Fatih'in iki planı Faz 4'ten; öbürleri yeni |
| Salacak kamerası, yapılar sırayla yükselir | ✅ Anlar arasında şehir yıldan yıla akar; yapılar yıllarında yükselir |
| Sinan camileri | ✅ Şehzade, Süleymaniye, Rüstem Paşa, Mihrimah |
| Sultanahmet (1609–17), Yeni Cami (1597–1665) | ✅ Yeni Cami'nin üç hâli (yapım, terk, tamam) Faz 4'ten |
| 1660 yangını ve ahşap dokunun yeniden yapımı | ✅ Yangın bandı Faz 7'den; an 1720'ye akar, mahalleler yeniden yükselir |
| Kadırga limanının dolması | ✅ Faz 7'nin kıyı parçası (Kontoskalion, ~1800); XIV'ten sonraki akışta |
| Minyatür imza anı (tek kez) | ✅ Testte: tek minyatür reçetesi |

### 7. Yol üstünde düzeltilenler

- **Temel eteği.** Büyük yapılar yamaçta havada duruyordu (Eski Saray'ın 444 m'lik suru, 3 kat yükseklikte belirgin).
  Artık yapının taban dikdörtgenindeki en alçak arazi bulunuyor, yerdeki köşeler oraya kadar iniyor (en çok 40 m).
  Bütün zaman şehrinde geçerli (zaman sayfası, Gez, belgesel).
- **Kenardaki etiket.** Güvenli alanın kenarına taşan etiket gizleniyordu; artık yarı genişliğine kadar içeri kayıyor.
  Dar ekranda kenardaki yapıların adı görünüyor.
- **Telefonda künye** iki üç satıra sarılıyor (eklerle uzadı, önceden kesiliyordu).

### 8. Ölçümler

Playwright, GPU'suz Chromium (SwiftShader), WebGL2, üretim derlemesi (`next start`), Dengeli.

**Aktarılan veri** (bir önceki ana göre ek; ölçüm X. bölümün son anından başladı):

| Gidilen an | Ek veri | Ne indi |
|---|---|---|
| X. “stin Poli” (sayfa + zaman şehri ilk kez) | 1,14 MB | sayfa, arazi, maketin kodu |
| XI. son saldırı (1453 maketi) | 0,22 MB | 1453 sahnesi |
| XII. Fatih'in şehri (minyatür; zaman şehrine dönüş) | 0,12 MB | bölümün 2B görselleri (Schedel, Leonardo) |
| XIII. bölüm başı, Bizans silüeti | 0 MB | — |
| XIII. ilk Osmanlı kubbeleri | 0,07 MB | 2B görsel |
| XIII. Sinan'ın silüeti | 1,90 MB | sonraki anın videosu (Lorichs, 1,9 MB) |
| XIV. bölüm başı, Sultanahmet, 1660 yangını | 0–0,07 MB | 2B görseller |

Maketin kendisi XII–XIV için yeni veri indirmiyor: yeni yapılar Worker'da kuralla üretiliyor, zaman şehrinin verisi
I. bölümde inmişti. Ek verinin hepsi belgeselin 2B görselleri ve videosu. Kabul sınırı (bölüm başına ≤ 5 MB) tutuyor.

**Süreler** (SwiftShader; gerçek ekran kartında çok daha kısa beklenir): XI → XII geçişinde (1453 bırakılır, zaman
şehri yeniden kurulur) maket ~2 sn'de görünür; silüet anları arasında maket hemen görünür (≤ 0,4 sn), kamera
uçuşunu ve şehrin yıl akışını sürdürür. Kurulum sırasında altta 2B harita ya da 2B silüet görünür.

Gerçek telefonda ölçülmedi.

### 9. Denemeler

**Birim testleri** (`tests/unit/tarih3d.test.ts`, 39 → 45; bütün takım 657 geçti, 25 atlandı):

- silüet ölçüsü: yer (açı ≤ 2°, uzaklık ≤ %5) ve yükseklik (≤ %5);
- yeni yapılar listede, kutuda; Eski Saray 1687'den sonra yok, 1866'da Harbiye binası; Beyazıt Kulesi 85 m;
- tek minyatür anı; silüet anlarının hepsi Salacak'tan; 1660 yangınının günü ve sonraki akışı;
- etiketli yapılar o yılda ayakta ve yükselişini bitirmiş;
- Salacak kamerası: göz Salacak'ta, bakış açısı doğru, dar ekranda pencere büyür.

**Tarayıcıda** (1440 × 900 ve 390 × 844): 8 anın hepsi, hareket azaltmada (silüet anları 2B, minyatür 3B), sayfa
hatası yok. Ekran görüntüleri kontrol edildi: etiketler, künye, gök, yangın ışığı, minyatür kadrajı (Eyüp'ten
Yedikule'ye).

### 10. Açık kalanlar

- **Gerçek telefonda denenmedi** (öbür fazlar gibi).
- **Minyatür üslubu sade:** kâğıt tonu, plan-eğik dönüşüm ve yumuşak ışık. Minyatürün yapıları büyütme ve
  renkli yüzey alışkanlığı yok; tek dönüşüm planın “en ucuz stil” kararıydı.
- **Minyatür anında kadrajın batı ucu** (dünya kutusunun kenarı) metin panelinin altında ince bir çizgi gibi görünüyor.
- **Zaman şehrinde yükselme kuralı:** yapı tamamlandığı yıldan sonra 6 yılda yükselir. Yapımı belgeli yapılar için
  yükselişin yapım yıllarına alınması (örn. Bayezid 1501–06) daha doğru olur; ama yapım başlangıcı verisi yok ve
  Fetih'ten hemen sonraki yapılar 1453'ten önce yükselmeye başlardı. Ertelendi.
- Lorichs 1559 ve Kauffer 1786 kaynaklarından ek doku yok (plan: kaynak; bu fazda yalnız yapılar).
