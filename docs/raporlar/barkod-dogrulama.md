# Fotoğrafla sayımda barkodla ISBN doğrulaması (16 Aralık 2026)

Kullanıcı: “Fotoğraflarla künyeyi çektikten sonra kitabın isbn sini tarayıp doğru olup olmadığını görmek istiyorum
böyle bir sistem var mı şuan”. Kamera netleme düzeltmesinden (K-54) sonra: “Kamera çalışıyor / Doğrulamayı ekle ve
canlıya al.”

Karar kaydı: DECISIONS **K-55**, açık soru **A-32**. Yeni bağımlılık yok.

## 1. Önceki durum

Künyedeki ISBN'i yapay zekâ fotoğraftan okuyordu. Son hanesi tutmayan ISBN yazılmıyordu, ama son hanesi tutan
yanlış bir ISBN'i (başka baskının numarası, yanlış okunmuş ama tesadüfen tutan) yakalamanın yolu yoktu. Barkod
okutma raf sayımında, Sahaf'ta ve kitap formunda vardı; fotoğrafla sayıma bağlı değildi.

## 2. Ne yapıldı

**Künye kamerasında (telefonda kamera açık başlar):**
- Kameranın altında **“Çektikten sonra barkodu da oku”** anahtarı. Açık başlar; kapatılırsa bu cihazda öyle kalır.
- Künyeyi çekince görüntünün altında şerit çıkar: “5. kitap: kitabı çevir, arkadaki barkodu göster.” Kitap
  çevrilip barkod gösterilince **aynı kamera okur**: ayrı pencere açılmaz, bip ve titreşim gelir, şerit sonucu söyler:
  - “barkod künyedeki ISBN ile aynı.”
  - “barkod künyedeki ISBN'den farklı; aşağıdaki listede hangisi olduğunu seç.” (dikkat sesiyle)
  - “künyede ISBN okunamadı; ISBN barkoddan alındı.”
  - “barkod okundu; künye okununca karşılaştırılacak.” (künye okununca şerit kendiliğinden güncellenir)
- Bekleme 30 saniye ya da sıradaki çekime dek sürer. İlk okunan ISBN barkodu bağlanır ve okuma durur. Fiyat ya
  da dergi barkodu ve bu oturumda başka bir fotoğrafa bağlanmış barkod bağlanmaz; şerit bunu söyler. Raf
  etiketinin karekodu sessizce geçilir. “Aynı kitaba kare” çekimi bekleyişi değiştirmez.

**Kontrol listesinde:**
- Her satırda **“Barkodla doğrula”** (künyede ISBN okunmadıysa **“Barkodu okut”**): barkod penceresi açılır
  (künye kamerası bu arada kapanır, pencere kapanınca yeniden açılır), okunan barkod o fotoğrafa bağlanır, sonuç
  bildirim olarak çıkar. Masaüstünde de çalışır (bilgisayar kamerası).
- Barkod bağlanmış satırda sonuç satırı (“Barkodla doğrulandı”, “ISBN barkoddan”, ya da farklılık kutusu) ve
  **“Barkodu kaldır”**.

**Kurallar** (`lib/sayim/photo-review.ts`, saf ve testli):
- Yalnız 978/979 ile başlayan, son hanesi tutan 13 haneli barkod ISBN sayılır.
- Barkod künyedeki ISBN ile aynıysa ya da künyede geçerli ISBN yoksa ISBN barkoddan alınır. Künyede takım ve
  cilt gibi birden çok ISBN varsa barkod hangisinin bu kitabın olduğunu söyler; ayrıca sorulmaz.
- **Farklıysa hiçbir ISBN kendiliğinden yazılmaz.** Satır “Karar bekliyor”a düşer, kullanıcı **“Barkoddaki”** ya da
  **“Künyedeki”**ni seçer. Neden: barkod, künyeden sonra kameraya gelen başka bir kitaptan okunmuş olabilir.
  Seçilene dek eşleştirme iki ISBN'e de bakar (künyedeki katalogda varsa aday olarak çıkar). Kitap elle seçilirse
  kitap kalır, ISBN yine seçilene dek yazılmaz.
- Künye okunamadı (sunucu hatası) ama barkod okunduysa fotoğraf barkodla eşleştirilir (ISBN katalogda varsa
  kesin); “Künyeyi yeniden oku” da durur.
- Kayıtta zaten başka bir ISBN varsa değiştirilmez (önceki kural, değişmedi).
- Barkodun ISBN'i “Kitabı ekle” formuna, “Başka kitap ara” penceresine ve denemede ekleme penceresine de geçer.
- Deneme sayfasında (`/panel/sayim/fotograf/demo`) hepsi aynı; kütüphaneye yazmaz.

**Barkod okuyucu:** Android'de telefonun kendi okuyucusu görüntüyü doğrudan alır. iPhone'da (ve kendi okuyucusu
olmayan tarayıcılarda) WASM okuyucu çalışır; künye kamerası 4K'ya dek açıldığı için kare 1600 piksele
küçültülür. Saniyede ~3 kez bakılır, yalnız bekleme sırasında.

**Kod:** `components/sayim/useBarcodeWatch.ts` (künye kamerasında okuma), `components/sayim/IsbnScanDialog.tsx`
(kitap formundaki pencereden ayrıldı, iki yer ortak kullanıyor), `components/sayim/PhotoCount.tsx` (şerit,
anahtar, satırlar), `components/sayim/usePhotoSession.ts` (`setBarcode`), `PhotoItem.barcode` (bu cihazdaki
oturumda; sunucuya gitmez).

## 3. Denetim

- Birim testleri: `tests/unit/photo-review.test.ts` +12 (17 test): barkod ISBN mi (dergi, ürün, ISBN-10, son
  hane); dört durum ve seçim; künyedeki ISBN'in son hanesi tutmuyorsa barkoddaki; farkta karar, seçilenin
  yazılması, elle seçimde ISBN'in bekletilmesi; farkta iki ISBN'le eşleştirme; takım + cilt; barkod katalogdaki
  ISBN'le tutunca künye okunmasa da kesin eşleşme; hata + barkod; başka kitabın barkodu (ad tutmuyor → sorulur);
  kayıtta başka ISBN; elle seçimde barkoddaki; forma yazılacak ISBN.
- Tarayıcıda, örnek veri kipinde, sahte kamera, 390 ve 1440 (görülen barkodu test belirledi):
  aynı → şerit önce “künye okununca karşılaştırılacak”, sonra “aynı”; farklı → şerit uyarısı, satır “Hangisi?”,
  “Barkoddaki” seçilince ISBN eklenecek; fiyat barkodu → “ISBN değil”; önceki kitabın barkodu → “3. fotoğrafa
  bağlı”; künyede ISBN yok → “barkoddan alındı”; anahtar kapalı → şerit yok, tercih kaydedildi; künye okunamadı →
  satırdan “Barkodu okut” → pencere açıkken künye kamerasının yayını kapalı → katalogdaki kitapla “ISBN tuttu”,
  “Künyeyi yeniden oku” → pencere kapanınca künye kamerası yeniden açıldı; katalogda yok → barkod → “Kitabı ekle”
  bağlantısında ve formda ISBN barkoddan. Kaydet: dört kitap 3–6. sıralara, ISBN'ler beklendiği gibi yazıldı.
  Konsol hatası yok (testin bilerek döndürdüğü 413 dışında).
- Gerçek çözümleme: 1920×1080 barkodlu sahte video, tarayıcının kendi okuyucusu yokken (iPhone'daki yol):
  çekimden barkodun okunmasına ~0,5 sn, satırdaki pencerede ~0,8 sn. Konsol hatası yok.
- Deneme sayfası (390, 1440): şerit “aynı”, deneme listesine ekleme penceresinde ISBN barkoddan; `books`
  kayıtlarında değişiklik yok, ağa yazma isteği yok.
- Gerileme: fotoğrafla sayım (K-46) ve deneme (K-53) betikleri. Fotoğrafla sayım betiğinin sonucu, değişiklikler
  geçici olarak geri alınıp eski kodla da koşularak karşılaştırıldı: birebir aynı. Deneme betiğinde bir bildirim
  balonu alttaki çubuğun düğmesini birkaç saniye örttü (betik bekleyecek şekilde düzeltildi; önceden de olabilen
  bir üst üste binme, bu işle gelmedi).
- Görsel kontrolde bulunup düzeltilen: farklılık kutusundaki iki seçim düz yazı gibi görünüyordu (seçim düğmesi
  olduğu anlaşılmıyordu) → işaretli/işaretsiz seçim kutuları; seçimden sonra da “seçene kadar yazılmaz” yazıyordu
  → “Seçtiğin ISBN yazılacak”.

## 4. Denenmedi / bilinen sınırlar

- **Gerçek telefonda denenmedi.** Sahte kamera okuma akışını ve WASM çözümlemesini sınar; gerçek ışıkta, eğik
  tutulmuş, parlak kapaklı kitaplarda okuma hızını sınayamaz.
- Kendiliğinden okuma bir yanlışa açık: künyeyi çektikten sonra kitap çevrilmeden sıradaki kitabın arka kapağı
  kameraya gelirse onun barkodu bağlanır. Künyede ISBN varsa “farklı” çıkar ve karar ister; künyede ISBN yoksa ya
  da künye okunamadıysa yakalayacak bir şey yok, yalnız şeritte hangi kitaba bağlandığı yazar. İstenirse anahtar
  kapatılır (A-32).
- Barkodu olmayan kitaplarda (eski baskılar) değişen bir şey yok; ISBN yalnız künyeden.
- Barkod yalnız bu cihazdaki oturumda durur; kayıtta ayrıca “barkodla doğrulandı” bilgisi tutulmaz.

## 5. Kullanıcıdan beklenen

Telefonda fotoğrafla sayımı (ya da önce denemeyi) aç. Anahtar açık gelir:
1. Künyeyi çek, kitabı çevir, arka kapaktaki barkodu göster, şeride bak.
2. “Farklı” çıkarsa listede “Barkoddaki” ya da “Künyedeki”ni seç. Yanlış bağlandıysa “Barkodu kaldır”.
3. Akışı yavaşlatırsa anahtarı kapat; gerektiğinde satırdan “Barkodla doğrula” kullanılır.
