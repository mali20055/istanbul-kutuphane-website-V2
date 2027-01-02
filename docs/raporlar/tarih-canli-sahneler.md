## Tarih sayfası: canlı sahneler

Tarih: 31 Ara 2026 · Kararlar: K-83–K-85, K-87

### 1. Özet

Belgeselin arkasında artık bütün şehrin maketi değil, anlatılan olayın kendi yeri var. Her yer ayrı kuruldu, ışığı
önceden hesaplandı. “İçeri gir” düğmesiyle sahnenin içinde yürünüyor. Serbest gezinti sayfası `/gez` kalktı.

**41 sahne, 51 an.** Hepsinin içine girilebiliyor.

| Sahne | Tarih | Yer | Kanıt |
|---|---|---|---|
| Yenikapı’daki köy | MÖ 6000 dolayları | dış | tahmin |
| Dareios’un gemi köprüsü | MÖ 513 | dış | tahmin |
| Severus’un kuşatması | MS 193–196 | dış | tahmin |
| Konstantin Forumu | 11 Mayıs 330 | dış | tahmin |
| Porphyrios’un yarışı | 500 dolayları | dış | tahmin |
| Dikilitaş dikiliyor | 390 | dış | tahmin |
| Altmış günde onarılan surlar | 447 baharı | dış | tahmin |
| Nika Ayaklanması | Ocak 532 | dış | tahmin |
| Yeni Ayasofya | 27 Aralık 537 | dış | tahmin |
| Ayasofya’nın içi | 27 Aralık 537 | iç | belgeli |
| Yerebatan Sarnıcı | MS 541 dolayları | iç | belgeli |
| Justinianus vebası | 542 baharı | dış | tahmin |
| Rum ateşi | 717–718 kuşatması dolayları | dış | tahmin |
| Theodosius Limanı | 9. yüzyıl dolayları | dış | tahmin |
| Yükselen taht | 949 | iç | tahmin |
| Galerideki run yazısı | 11. yüzyıl | iç | tahmin |
| Aforoz fermanı | 16 Temmuz 1054 | iç | belgeli |
| Pantokrator’un hastanesi | 1136 | iç | tahmin |
| Haçlılar surda | 12 Nisan 1204 | dış | tahmin |
| Hipodrom’un atları | 1204 | dış | tahmin |
| Kariye’nin mozaikleri | 1315–1321 | iç | tahmin |
| Rumelihisarı yükseliyor | Yaz 1452 | dış | tahmin |
| Haliç’in ağzındaki zincir | Nisan 1453 | dış | tahmin |
| Karadan yürütülen gemiler | 22 Nisan 1453 | dış | tahmin |
| Yer altında savaş | Mayıs 1453 | iç | tahmin |
| Son saldırı | 29 Mayıs 1453, şafak | dış | tahmin |
| Küçük kıyamet | Eylül 1509 | dış | tahmin |
| Süleymaniye şantiyesi | 1550–1557 | dış | belgeli |
| Süleymaniye’nin içi | 1557 | iç | belgeli |
| İlk kahvehane | 1554–1555, Tahtakale | iç | tahmin |
| Kubbealtı’nda divan | 16. yüzyıl ortası | iç | tahmin |
| Saray mutfakları | 16. yüzyıl | iç | tahmin |
| Takiyüddin’in rasathanesi | 12 Kasım 1577 | iç | tahmin |
| Atmeydanı şenliği | Haziran–Temmuz 1582 | dış | tahmin |
| Fatih Camii yıkılıyor | 22 Mayıs 1766 | dış | tahmin |
| Vaka-i Hayriye | 15 Haziran 1826 | dış | tahmin |
| Galata Köprüsü | 1880’ler | dış | tahmin |
| Selimiye’deki hastane | Kasım 1854 | iç | tahmin |
| Tünel’in ilk vagonu | 17 Ocak 1875 | iç | tahmin |
| Cevahir Bedesteni | 1890 dolayları | iç | tahmin |
| Sirkeci’de Orient Express | 1890 | dış | tahmin |

### 2. Nasıl çalışıyor

- **Tek tuval.** Sayfada bir tek WebGL bağlamı var (`components/tarih/sahne/motor.ts`). Bölüm geçişinde yeni bağlam,
  yeni gölgelendirici ya da maket kurulmaz. Sıradaki sahne okunurken arkada parça parça hazırlanır.
- **Önce resim, sonra canlısı.** Her çekimin kendi karesinden alınmış geniş ve dar posteri var. Poster hemen görünür,
  sahne hazır olunca üstüne açılır. Hazır değilse kimse beklemez.
- **Bellek.** En çok üç sahne açık kalır (önceki, şimdiki, sonraki).
- **Yedek.** WebGL yoksa, veri tasarrufu açıksa ya da hareket azaltılmışsa poster kalır; metin ve kaynaklar aynıdır.
- **Üretim hattı.** `scripts/sahneler/` (kullanımı `REHBER.md`): sahne tarifi (`sahneler/<id>.mjs`) → Blender'da
  dolaylı ışık → sıkıştırma → `public/tarih/sahne/<id>`. Model, doku ve kişiler ortak havuzda tutulur.

### 3. Ölçümler

Ölçümler ekran kartı olmayan bir makinede yapıldı. Yazılımsal çizim yanıltıcı olduğu için çizim çağrıları boşa
düşürüldü; sayılar yalnız sayfanın ana iş parçacığını gösterir (`scripts/sahneler/donma.mjs`).

Aşağıdaki tablo 31 Aralık sürümünündür; sinema hattı ve yeni insanlardan sonrası `tarih-sinema-insan.md`'dedir.

| Ölçüm | Önce | Sonra |
|---|---|---|
| 41 sahnenin hazırlığında kareyi en uzun tutan adım | 285 ms | 62 ms |
| 50 ms’yi aşan adımı olan sahne | 31 | 2 |
| Geçişte harita uçuşunun sonundaki kararma (parlaklık farkı) | 10,1 | 0,4 |
| Bölüm geçişinde tek karelik renk sıçraması | 19,7 | 1,1 |
| 120 geçişte 200 ms'yi aşan ana iş | 16 | 2 |
| 120 geçişte 300 ms'yi aşan ana iş | 7 | 0 (en uzunu 234 ms) |
| Sayfa kayması (CLS, 120 geçiş) | 0,002 | 0,002 |

- **Boyut.** Bir sahne 9–26 MB. Kullanılmayan 1.076 doku ayıklandı (98 MB); sahne klasörünün tamamı 524 MB.
- **Görünüm.** 390 ve 1440 pikselde bakılan 20 görünümde taşma ve konsol hatası yok; telefonda 44 pikselden küçük dokunma
  hedefi yok.

### 4. Kanıt ve uydurma sınırı

Her sahnenin künyesinde kanıt düzeyi (belgeli, kaynağa dayalı tahmin, temsilî), kaynaklar ve neyin temsilî olduğu
yazılıdır; hepsi `/tarih/nasil-yapildi` sayfasında toplanır. Olayın dönem resmi, fotoğrafı ya da buluntusu varsa
kartta canlandırmanın yanında durur. İnsan figürleri ve bazı eşyalar `istanbul-3d` deposundaki kendi model
kitaplığımızdandır (yapay zekâ destekli modelleme); hiçbiri belge olarak sunulmaz.

### 5. Haritada kalan anlar

Yolu, sınırı ya da bütün şehri anlatan anlar 2B haritada kaldı (Megaralıların gelişi, surların genişlemesi, kuşatma
yönleri, işgal bölgeleri, köprüler, kapanış haritası). Bunların arkasında 3B maket artık yok.

### 6. Kabul ve eksikler

- 41 sahne, 51 an hazır; hepsinin son ışığı pişti, geniş ve dar posterlerine tek tek bakıldı.
- “İçeri gir” ve çıkış masaüstünde, telefonda ve hareket azaltmada denendi.
- Yeni ve metni değişen 16 anın anlatım sesi üretildi (`tarih-anlatim-sesi.md`); belgeselde sessiz an kalmadı.
- **Yapılmadı:** gerçek ekran kartında ve gerçek telefonda hız denemesi.
- **Bilinen küçük eksikler:** Vaka-i Hayriye ana karesi 264 çizim çağrısı (hedef 250); Konstantin Forumu 1,6 milyon üçgen
  (hedef 1,2); Hafif kalitede yaprak kenarı yumuşatması yok; bazı bol giysilerde kol kalkınca küçük kıvrım kalıyor.
