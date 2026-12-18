# Rafsız ISBN girişi (18 Aralık 2026)

Kullanıcı: “Panelde bir ton sekme var ama şu yok. Raf harici, raf bilgisi girmeden kitabın ISBN numarasını, yani
barkod numarasını girme seçeneği yok. İlla raf girmem lazım. … Raf girmeme gerek kalmadan ben ISBN numarasını
girebileyim. … Çünkü daha raflar belli değil.”

Karar kaydı: DECISIONS **K-56** ve **K-57** (künye fotoğrafı, §6), açık soru **A-33**, PRODUCT **§5.15**. Yeni bağımlılık yok, kural değişikliği yok.

## 1. Önceki durum

ISBN yazmanın üç yolu vardı, üçü de bu iş için uygun değildi:
- **Raf sayımı** (K-25) ve **fotoğrafla sayım** (K-46) önce raf seçtirir; kitabı o rafa ve sıraya da yazar.
- **Sahaf modu** (K-47) ISBN'i kayda yazabiliyordu ama asıl işi “bende var mı?” sorusu: her kitapta sonucu okuyup
  düğmeyi aramak gerekir, okutulanların listesi yoktur, seçilmeyen kitaba sonra dönülemez.
- **Kitap formu** tek tek açılıp kaydedilir.

## 2. Ne yapıldı

**Yeni ekran `/panel/isbn` “ISBN girişi”** (yalnız sahip). Panelde raf sayımının üstünde; raf sayımında raf yokken
boş durumda ve raf seçiminde “Raf olmadan ISBN gir”.

1. **Okut ya da yaz.** Telefonda kamera açık başlar (barkod okuyucu, K-54'ün lens/2×/netleme düğmeleri ve
   “Netlemiyor mu?” yardımıyla). Masaüstünde kamera kapalı başlar, “Kamerayla okut” ile açılır; bilgisayara takılı
   barkod okuyucu kutuya yazıp Enter'a bastığı için o da çalışır. Kutuya tam bir ISBN yazıp Enter yeni okutma sayılır.
2. **Kitap bulunur** (Sahaf'ın yolu, `verdictOf` artık ortak):
   - ISBN kayıtlıysa “Bu ISBN zaten kayıtlı”: yapılacak bir şey yok.
   - Değilse dört ücretsiz künye kaynağından (K-29) ad ve yazar alınır, kitaplıkta aranır: “Bu kitap mı?” (birinci
     aday altın düğmeyle “Evet, bu”), “Adı benzeyen kitaplar var”.
   - Kaynaklarda yoksa ya da ulaşılamazsa “Kitabı adıyla bul”: kutuya adından birkaç harf yazılır (yazılı ad
     önceden dolu gelir). Ulaşılamadıysa “Tekrar dene”.
   - Her satırın tamamı tek dokunuşluk düğme. Kayıtta başka bir ISBN varsa satırda kırmızı “Kayıtlı ISBN başka: …”
     yazar, bu kitaplar listenin sonuna düşer.
3. **Yalnız ISBN yazılır.** `books/{id}` → `{ isbn, updatedAt }`, merge. Raf, sıra, fiyat ve Android'den kalan
   alanlar değişmez; kart bunu söyler (“Kayda yazıldı. Raf ve sıra değişmedi.”). Kayıtta başka ISBN varsa onay
   penceresi (“Yeni ISBN’i yaz”).
4. **Geri al.** Önceki değer aynen geri yazılır; alan yoksa silinir. ISBN o arada değiştiyse geri alma reddedilir
   (başkasının yazdığı ezilmesin).
5. **Bu cihazdaki liste** (`localStorage isbn-giris:v1`, en çok 300 satır, yeniden yüklemede durur): Yazıldı /
   Cihazda (çevrimdışı sıraya alındı) / Kaydediliyor / Zaten kayıtlı / Geri alındı / Yazılamadı / Kitap seçilmedi.
   Satıra dokununca kart o okutmaya döner. “Kitap seçilmeyenler” süzgeci sonra dönmek için. “Listeyi temizle”
   onay ister; kayıtlara dokunmaz.
6. **Tekrarlar:** kamerada kalan aynı barkod yeniden sayılmaz; aynı ISBN sonra okutulursa yeni satır açılmaz, eski
   satır başa gelir. Arama kutusuna yazarken ve onay penceresi açıkken kamera okumayı bekletir.
7. **Nüsha:** “Başka bir nüshası da var mı?” aynı ISBN'i öteki nüshaya da yazar (ayrı satır, ayrı geri alma).
8. **Kitaplıkta yok:** “Kitaplıkta yok: ekle” formu ISBN'le açar (`/panel/ekle?isbn=…&kaynak=isbn`, form üstünde
   “ISBN girişinden geldin”); kaydedince bu ekrana dönülür, satır “Zaten kayıtlı” olur.
9. Üstte ilerleme: “ISBN’i kayıtlı: X / Y kitap”. Ses: okutmada kısa bip (kayıtlıysa farklı ton), yazmada onay,
   hatada uyarı; kapatılabilir (`isbn-giris:ses`).

**Kod:**
- `lib/isbn-entry/mutations.ts`: `setIsbn` (yalnız isbn + updatedAt, önceki değeri saklar, başka ISBN'i onaysız
  ezmez), `undoIsbn` (eskimiş geri almayı reddeder). Sahaf'ın `writeIsbn`'i artık bunun ince sarmalayıcısı.
- `lib/isbn-entry/log.ts`: listenin saf işlemleri (ayrıştırma bozuk satırları atlar, `touch`, `openEntries`).
- `lib/sahaf/check.ts`: `verdictOf` (Sahaf'taki sonuç zinciri saf fonksiyona çıkarıldı, iki ekran ortak).
- `components/isbn/IsbnEntry.tsx`, `components/isbn/IsbnEntryCard.tsx`, `app/(app)/panel/isbn/page.tsx`.
- Panel satırı, raf sayımı bağlantıları, kitap formunda `kaynak=isbn`, telefon üst çubuğunda “ISBN girişi”.

## 3. Denetim

- Birim testleri: `tests/unit/isbn-entry.test.ts` (17): yalnız isbn + updatedAt merge ile yazılır; önceki değer
  saklanır; başka ISBN onaysız reddedilir, onayla değişir; aynı ISBN ve olmayan kitap reddedilir; geri alma alanı
  siler ya da eski değeri yazar; eskimiş geri alma reddedilir; Sahaf `writeIsbn` kayıtlı ISBN'i ezmez, geri alması
  çalışır; liste: yeni satır, geri alınmış satırın yeniden açılması, yazılmış satırın tekrar okutulunca başa gelmesi,
  kaydet/ayrıştır, bozuk satırlar, 300 sınırı, açık okutmalar; `verdictOf`'un bütün dalları.
- Tarayıcıda, örnek veri kipinde (2.480 kitap), sahte barkod okuyucu ve sahte künye kaynaklarıyla, 390 ve 1440:
  panel satırı ve ilerleme; telefonda kamera açık, masaüstünde kapalı; künyeden adla bulma → “Evet, bu” → ISBN yazıldı,
  **rafı (s0) ve sırası (7) değişmedi**; geri al → yeniden seçilebilir; aynı barkod kamerada kalınca yeni satır yok;
  kayıtlı ISBN → “zaten kayıtlı”; kaynaklar boş → adla arama → yazıldı; kaynaklara ulaşılamadı → “Tekrar dene”;
  başka ISBN'li kitap → onay → değişti → geri al → eski ISBN geri geldi; ISBN olmayan barkod → uyarı; liste sayıları,
  süzgeç, yeniden yüklemede liste duruyor; “Kitaplıkta yok: ekle” → form ISBN'le dolu, kaydedince geri dönüldü;
  raf sayımında “Raf olmadan ISBN gir”. Konsol hatası yok.
- Gerileme: Sahaf modunda adla bulunan kitaba “ISBN’i bu kayda yaz” hâlâ yazıyor; kayıtlı ISBN “Kitaplıkta var”.
- Görsel kontrolde bulunup düzeltilen: telefonda üst çubuğun geri okunun altında ekranın kendi geri oku da vardı
  (iki geri) ve üst çubuk “Yönetim paneli” diyordu → ekran başlığı üst çubuğa taşındı (“ISBN girişi”), kamera
  ekrana daha çok sığıyor.

## 4. Denenmedi / bilinen sınırlar

- **Gerçek telefonda denenmedi.** Barkod okuyucu raf sayımı ve Sahaf'la aynı (K-25, K-54); gerçek ışıkta okuma
  hızı orada nasılsa burada da öyle.
- ~~Barkodu olmayan eski baskılarda ISBN ancak künyeden elle yazılır; künye fotoğrafından okuma bu ekranda yok (A-33).~~
  Aynı gün K-57 ile geldi (§6).
- Liste yalnız bu cihazda; telefonla başlayıp bilgisayarda sürdürülmez (yazılan ISBN'ler elbette kayıtta).
- Kitabı adla bulmak kitaplıktaki kaydın adına bağlı: adı çok farklı yazılmışsa birkaç harfle aramak gerekir.

## 5. Kullanıcıdan beklenen

Telefonda Panel → **ISBN girişi**. Kitabı al, arkasındaki barkodu okut, kart “Bu kitap mı?” diye sorarsa doğru
satıra dokun; sıradaki kitaba geç. Bulunamayanlar listede “Kitap seçilmedi” olarak kalır, sonra dönersin. Raflar
belli olunca raf sayımı bu ISBN'lerle kitapları doğrudan tanır.

## 6. Künye fotoğrafı (K-57, aynı gün)

Kullanıcı: “Şey de istiyorum künyeyi çekiyoruz ya. Oradan işte kitabın adını arasın ve eşleştirsin sonra barkodu yazsın.”

### Akış

1. **Çek.** Barkod kamerasının altında **“Künyeyi çek”**: aynı canlı kameradan fotoğraf alınır, barkod okuması
   durmaz (Android'de kameranın tam çözünürlüklü fotoğrafı, iPhone'da görüntü karesi; K-55'in `capture`'ı). Yanında
   **“Telefonun kamerasıyla”**: telefonun kendi kamera uygulaması (netlemeyen telefonlar için, K-54). Masaüstünde
   **“Künye fotoğrafı seç”** (en çok 3 fotoğraf birlikte okunur). Kitap ISBN'le ya da kaynaklarla bulunamayınca kart
   da **“Künyesini çek”** der (telefonda kameraya kaydırır, masaüstünde dosya seçtirir).
2. **Oku.** Fotoğrafla sayımın okuyucusu (`/api/kunye`, Gemini, yalnız sahip; K-46): ad, alt ad, yazar, yayınevi,
   yıl, cilt, ISBN. Okunurken kartta küçük görüntüsüyle “Künye okunuyor…”.
3. **Eşleştir.** Kitap fotoğrafla sayımın eşleştiricisiyle (`matchRead`) künyedeki adla, yazarla, yılla bulunur:
   - **“Künyeye göre bu kitap”**: tek ve güçlü aday, altın “Evet, bu”.
   - **“Künyeye göre hangisi?”**: birkaç aday.
   - **“Künyedeki adla kayıt çıkmadı”**: uzak benzerler, künyedeki adla dolu arama kutusu, “Kitaplıkta yok: ekle”.
   Kartta **“Künyede okunan”** kutusu: okunan ad ve künye bilgileri, ISBN'in barkodla uyumu, “Künyeyi yeniden çek”.
4. **Yaz.** Yine kullanıcı seçer, yine **yalnız ISBN** yazılır (K-56'nın `setIsbn`'i, geri alınabilir). Kendiliğinden
   yazma yok: yanlış eşleşme yanlış kayda ISBN yazmasın (A-33'te soruldu).

### Sıra serbest (`lib/isbn-entry/kunye.ts`)

| Durum | Ne olur |
|---|---|
| Barkod okutuldu, kitap bulunamadı, sonra künye çekildi (3 dk içinde) | Künye o okutmaya bağlanır |
| Künye çekildi, künyede ISBN yok | “Şimdi barkodu okut” + künyeye göre kitaplıktaki olası kayıt (seçilemez); okutulan ya da yazılan barkod künyeye bağlanır |
| Künye okunurken barkod okutuldu | Okuma bitince o okutmaya bağlanır |
| Künyede tek ISBN var | Barkodsuz da olur: okutma o ISBN'le açılır, listede “künyeden”; aynı barkod okutulursa “Barkod künyedeki ISBN’le aynı” |
| Künyede birden çok ISBN (takım + cilt) | Kart ISBN'leri düğme olarak sorar; barkod okutmak da olur |
| Künyedeki ISBN az önce okutulan barkoddan farklı | Künye **ayrı kitap** sayılır (bildirimle); okutulan kitaba bağlanmaz |
| Künye önce çekilmiş, sonra okutulan barkod künyedekinden farklı | Barkoddaki yazılır, kartta “barkoddakinden farklı” uyarısı (başka baskı ya da takım olabilir) |
| Okutmanın künyesi zaten var, yeni künye çekildi | Yeni kitap sayılır; aynı kitabın künyesini değiştirmek için “Künyeyi yeniden çek” |

Künyede ad okunduysa ücretsiz kaynaklara hiç bakılmaz (ad elde). Künye okuması okutmayla birlikte listede saklanır
(`isbn-giris:v1`), yeniden yüklemede kart künyeyle açılır. “Kitaplıkta yok: ekle” formu (`&kunye=<okutma>`) künyedeki
ad, yazar, yayınevi, yıl gibi boş alanları doldurur (K-46'nın künyeden doldurması; alanlarda “künyeden” etiketi).

Hatalar kartta: künye okunamadı (yeniden çek), okuma kurulu değil (yapay zekâ anahtarı yok), okuma sınırı / ağ /
sunucu (“Yeniden dene” aynı fotoğrafı yeniden gönderir). Bu ekranda kuyruk olmadığı için iletiler “yeniden
denenecek” demez, “yeniden dene” der.

### Kod

- `lib/isbn-entry/kunye.ts` (yeni, saf): `kunyeTarget` (çekilen künye hangi okutmanın), `routeRead` (okunan künye
  nereye: bağla / yeni okutma / barkod bekle / okunamadı), `isbnAgreement` (künyedeki ISBN'le uyum).
- `lib/isbn-entry/log.ts`: okutmada `kunye` (normalize edilir, boşsa atılır) ve `fromKunye`; `kunyeFromLog` (form için).
- `components/isbn/KunyeParts.tsx` (yeni): “Künyede okunan” kutusu, okuma durumu, “Künyesini çek” çağrısı,
  bekleyen künye kartı.
- `components/isbn/IsbnEntry.tsx`, `IsbnEntryCard.tsx`: çekim, okuma işleri (vazgeçilebilir, sayfadan çıkınca
  durur), künyeyle eşleşme kartı.
- `components/ui/BlobImg.tsx`: fotoğrafla sayımdaki yerel önizleme bileşeni ortak yere taşındı (davranış aynı).
- `components/form/BookForm.tsx`: `kaynak=isbn` ile gelen `kunye` okuması ISBN girişinin listesinden alınır.

### Denetim

- Birim testleri: `tests/unit/isbn-entry.test.ts` 17 → 28: künye hedefi (az önce okutulan, süresi geçmiş, yazılmış,
  kayıtlı, künyesi olan, kartın düğmesiyle zorlanan); yönlendirme (okunamadı, ISBN'siz bağlanır, aynı ISBN bağlanır,
  farklı ISBN ayrı kitap, tek ISBN yeni okutma, birden çok ISBN bekler, künye önce çekildiyse bağlanır); ISBN uyumu;
  listede künyenin saklanması, boş künyenin atılması, `kunyeFromLog`; yeniden okutulan satırın künyesini koruması.
- Tarayıcıda, örnek veri kipinde (2.480 kitap), sahte kamera (Chromium'un sahte video aygıtı), sahte barkod okuyucu,
  sahte künye okuması (`/api/kunye` yerine) ve boş kaynaklarla, **390 ve 1440, 46 kontrol, hepsi geçti**:
  (a) barkod → kaynaklar bilmiyor → “Künyesini çek” → “Künyeye göre bu kitap” → “Evet, bu” → ISBN yazıldı, **raf (s0)
  ve sıra (7) değişmedi**, sunucuya 1 fotoğraf; (b) künye önce, künyede tek ISBN → okutma “künyeden” → aynı barkod
  doğruladı, yeni satır açılmadı → yazıldı; (c) künye önce, ISBN yok → “Şimdi barkodu okut” + önizleme (seçilemez) →
  barkod → bağlandı → yazıldı; masaüstünde 2 fotoğraf birlikte gitti; (c2) okuma sürerken barkod → okuma o okutmaya
  bağlandı, künyedeki farklı ISBN uyarısı, **barkoddaki ISBN yazıldı**; (d) iki ISBN → seçim düğmeleri, cilt
  görünüyor; telefonda “Telefonun kamerasıyla” dosya seçiciyi açıyor; (e) künyedeki ISBN farklı → ayrı kitap
  bildirimi, ilk okutma künyesiz kaldı; (f) okunamayan künye → “Yeniden çek”, “Vazgeç”; (g) okunamadı → 503 “kurulu
  değil” (yeniden dene yok) → 429 “sınır” → “Yeniden dene” aynı fotoğrafı gönderdi → “kayıt çıkmadı”; (i) “Kitaplıkta
  yok: ekle” → formda ad ve ISBN künyeden, “künyeden” etiketi; (j) yeniden yüklemede künye kartta. Konsol hatası yok.
- Gerileme: K-56 akışı (390/1440) geçti; fotoğrafla sayım ve deneme sayfası (390/1440) geçti (önizleme bileşeni
  taşındığı ve form değiştiği için).
- Görsel kontrolde düzeltilen: künyenin küçük görüntüsü kutunun boyuna uzuyordu (3:4'te sabitlendi); listede
  künyeden gelen ad büyük harfle kalıyordu (öteki satırlar gibi düzenlenir); künye başka kitaba gidince küçük görüntü
  ilk kartta kalıyordu; kameraya yönlendiren ipucu çekimden sonra da duruyordu (çekince kapanır).

### Denenmedi / bilinen sınırlar

- **Gerçek telefonda ve gerçek Gemini ile denenmedi.** Okuyucu ve eşleştirici fotoğrafla sayımdakiyle aynı; orada
  nasıl okuyorsa burada da öyle (A-29: küçük puntolu ya da eski harfli künyelerde daha güçlü model gerekebilir).
- iPhone'da fotoğraf barkod kamerasının görüntü karesinden (1920×1080) alınır; künye sayfası çerçeveyi doldurmazsa
  küçük yazı okunmayabilir. O zaman “Telefonun kamerasıyla” tam çözünürlüklü çeker.
- Her çekim bir Gemini okumasıdır (fotoğrafla sayımla aynı maliyet); okuma yalnız çekince yapılır.
- Barkodu ve künyesinde ISBN'i olmayan kitapta yazılacak ISBN yoktur: kart bunu söyler (eski baskılarda çoğu zaman yoktur).

### Kullanıcıdan beklenen

Panel → **ISBN girişi**. Barkodu okut; kitap bulunamazsa kitabı aç, künye sayfasını (iç kapağın arkası) kameraya
tut, **“Künyeyi çek”**. Kart “Künyeye göre bu kitap” derse **“Evet, bu”**. Barkodu olmayan kitapta önce künyeyi çek:
künyede ISBN yazıyorsa o kullanılır; yazmıyorsa kart barkodu ister.
