# Kamera netlemiyor: doğru lens, lens düğmesi, 2×, dokunarak netleme, telefonun kamerasıyla yedek yol (16 Aralık 2026)

Kullanıcı: “Web sitede kamera açınca kamera bir türlü netlemiyor. Netlemediği için de okumuyor barkodu. Normal
telefon kamerasını açıyorum gayet netliyor. Ne künyeyi ne de barkodu netleyemiyorum.”

Karar kaydı: DECISIONS **K-54**. Yeni bağımlılık yok. Telefon modeli bilinmiyor (A-30, A-31).

## 1. Neden

Sitede kamera `facingMode: 'environment'` ile açılıyordu: “arka kamera hangisiyse”. Çok lensli telefonlarda
tarayıcının seçtiği lens her zaman ana lens değil.

- **Android (özellikle Samsung):** tarayıcı çoğu kez ultra geniş ya da telefoto lensi açıyor. Bu lensler
  çoğunlukla **sabit odaklı**: kitap barkodu ve künye mesafesinde hiç netlemiyorlar. Aynı sorunu yaşayan açık
  kaynak projeler de çözümü ana lensi adıyla seçmekte bulmuş (Chrome'da adı `camera2 0, facing back`).
- **iPhone Pro:** ana kameranın en yakın netleme mesafesi ~15–20 cm. Telefonun kendi kamerası daha yakına
  gelince kendiliğinden makro lense geçer; web'den açılan kamerada bu geçiş güvenilir değil (WebKit'te açık
  hata kayıtları var).
- Telefonun kendi kamera uygulaması her iki durumu da kendisi çözdüğü için “normal kamerada netliyor”.

Bu, sahte kamerayla burada yeniden üretilebilen bir hata değil; gerçek cihaza bağlı. Çözüm bu yüzden hem
doğru lensi seçmek hem de her telefonda elle çıkış yolu bırakmak.

## 2. Ne yapıldı

**Doğru lens (`lib/camera/lens.ts`, `lib/camera/open.ts`):**
- Kamera izni alındıktan sonra lens listesi okunur. Android'de ana lens açık değilse kamera kapatılıp ana
  lensle yeniden açılır (bir kez; sonraki açılışlar doğrudan ana lensle).
- **Lens düğmesi** (görüntünün sol üstü, ancak birden çok arka lens varsa): lensler arasında dolaşır, seçilen
  lens bu cihazda **adıyla** hatırlanır (iPhone'da kimlikler her açılışta değişir). Android adları “Ana lens,
  Lens 2…”, iPhone adları “Ana kamera, Üçlü, Çift geniş, Ultra geniş, Telefoto” (İngilizce ve Türkçe etiketler).
- iPhone'da tarayıcının seçimi korunur; değiştirmek kullanıcıda (hangi lensin iyi netlediği modele göre değişiyor).

**Görüntü sırasında (telefon destekliyorsa görünür):**
- **2×** yakınlaştırma: telefon 20–25 cm uzakta, netleyebildiği mesafede tutulur; barkod yine büyük görünür.
- **Dokunarak netleme:** görüntüye dokununca o noktaya netler (halka belirir), 3 sn sonra sürekli odağa
  döner. Yalnız kamera odak denetimi bildiriyorsa çıkar (sabit odaklı lenste çıkmaz).
- Barkod kamerası artık 1080p istiyor (720p'de uzaktan tutulunca çizgiler seçilemiyordu); künye kamerası
  4K'ya dek (değişmedi).

**“Netlemiyor mu?”** (kameranın altında, kapalı başlar): kısa öğütler (uzaklık, 2×, lens, dokunma; yalnız
o telefonda olanlar yazılır) ve telefonun kendi kamerasına çıkış:
- Barkod: **“Barkodun fotoğrafından oku”**. Telefonun kamerasıyla çekilen (ya da galeriden seçilen)
  fotoğraftaki barkod okunur, canlı okumayla aynı yola gider. Yan çekilmiş fotoğraf da okunur; ISBN
  barkodu (978/979) önce gelir. Barkod yoksa “Fotoğrafta barkod bulunamadı” uyarısı.
- Künye: **“Telefonun kamerasıyla çek”** doğrudan telefonun kamerasını açar, fotoğraf sıraya eklenir. Çok kitap
  varsa: hepsi önce telefonun kamerasıyla çekilir, sonra “Galeriden” ile birlikte seçilir.

**Nerede:** raf sayımı (barkod), fotoğrafla sayım (künye), Sahaf modu, kitap formundaki “Barkodu kamerayla
okut” penceresi, raf etiketi karekodu (yalnız lens ve 2×).

## 3. Denetim

- Birim testleri (`tests/unit/camera-lens.test.ts`, 13): Samsung sıralaması ve ana lens, tercih adla,
  Firefox etiketleri, ön kameranın `camera 0` olduğu telefonlar, iPhone İngilizce ve Türkçe adlar, iPhone'da
  yeni kimliklerle tercih, boş etiketler (izin öncesi), masaüstü kameraların dışarıda kalması, lens döngüsü,
  dokunulan noktanın görüntüdeki yeri (`object-cover` kırpması).
- Birim testleri (`tests/unit/camera-open.test.ts`, 12): Android'de ilk açılışta ultra genişten ana lense
  geçiş (ilk yayın kapanır), ana lens zaten açıksa tek açılış, izin varsa doğrudan ana lens, seçilmiş lensin
  önceliği, istenen lens açılamazsa tarayıcının seçimine düşme, sürekli odak; iPhone'da yeniden açmama ve
  yakınlaştırma izni istememe, tercih edilen lensin yeni kimlikle adından bulunması; dokunarak netleme ve
  yakınlaştırma yeteneklerinin okunması.
- Tarayıcıda sahte çok lensli kamera (Playwright; lens listesi, seçilen lens, yetenekler ve
  `applyConstraints` taklit edilip kaydedildi), örnek veri kipinde, 390 ve 1440:
  - **Android taklidi** (tarayıcı ultra genişi seçiyor): ultra geniş → ana lense geçti; “Ana lens” düğmesi,
    2×, dokunma katmanı göründü; lens değişince seçilen lens açıldı ve hatırlandı; sayfa yenilenince
    doğrudan o lens açıldı; 2× ve 1× `zoom` 2/1 gönderdi; dokunma `pointsOfInterest` + `single-shot` gönderdi.
  - **iPhone taklidi** (Türkçe adlar): yeniden açma yok, “Ana kamera”; 2× ve dokunma düğmesi yok (yetenek yok);
    lens döngüsü Üçlü → Çift geniş.
  - Barkodsuz fotoğrafta uyarı; yan çekilmiş barkod fotoğrafı okundu ve kitap rafa yerleşti. Künyede
    telefon kamerası girdisi `capture=environment`, fotoğraf sıraya girdi.
  - Sahaf, kitap formu penceresi (ISBN alanı doldu), raf karekodu: düğmeler ve yardım yerinde.
  - Konsol hatası yok; GET dışı istek yok (örnek veri kipi).
- Gerileme: fotoğrafla sayım ve deneme betikleri (K-46, K-53) aynı sonucu verdi.

## 4. Denenmedi / bilinen sınırlar

- **Gerçek telefonda denenmedi.** Sahte kamera lens seçimini ve düğmeleri sınar; gerçek odak davranışını sınayamaz.
- iPhone'da yakınlaştırma ve dokunarak netleme Safari'nin bildirdiğine bağlı; bildirmezse düğmeler çıkmaz,
  yalnız lens düğmesi ve telefon kamerası yolu kalır.
- iPhone etiketlerinin Türkçe biçimleri tahmin (İngilizceleri bilinen); tutmazsa lens yine listelenir, adı
  “Kamera N” olur.
- Telefonun kamerasıyla çekip galeriden toplu seçmede sıra, dosyaların tarihine göre. iPhone fotoğraf
  seçicisi tarihleri değiştirebilir; sıra yanlışsa oklarla düzeltilir (önceden de böyleydi).

## 5. Kullanıcıdan beklenen

Telefonda: raf sayımını ya da Sahaf modunu aç, kamera açılınca sol üstteki lens düğmesine bak.
1. Barkod netleşmiyorsa lensi değiştir; telefonu 20–25 cm uzakta tut, varsa 2×'e bas, barkoda dokun.
2. Hiçbiri olmazsa “Netlemiyor mu?” → “Barkodun fotoğrafından oku”.
3. Telefonun modelini ve hangi lensin netlediğini yaz; gerekirse o modele göre varsayılanı değiştiririz.
