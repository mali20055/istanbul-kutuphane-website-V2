# Rafsız ISBN girişi (18 Aralık 2026)

Kullanıcı: “Panelde bir ton sekme var ama şu yok. Raf harici, raf bilgisi girmeden kitabın ISBN numarasını, yani
barkod numarasını girme seçeneği yok. İlla raf girmem lazım. … Raf girmeme gerek kalmadan ben ISBN numarasını
girebileyim. … Çünkü daha raflar belli değil.”

Karar kaydı: DECISIONS **K-56**, açık soru **A-33**, PRODUCT **§5.15**. Yeni bağımlılık yok, kural değişikliği yok.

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
- Barkodu olmayan eski baskılarda ISBN ancak künyeden elle yazılır; künye fotoğrafından okuma bu ekranda yok (A-33).
- Liste yalnız bu cihazda; telefonla başlayıp bilgisayarda sürdürülmez (yazılan ISBN'ler elbette kayıtta).
- Kitabı adla bulmak kitaplıktaki kaydın adına bağlı: adı çok farklı yazılmışsa birkaç harfle aramak gerekir.

## 5. Kullanıcıdan beklenen

Telefonda Panel → **ISBN girişi**. Kitabı al, arkasındaki barkodu okut, kart “Bu kitap mı?” diye sorarsa doğru
satıra dokun; sıradaki kitaba geç. Bulunamayanlar listede “Kitap seçilmedi” olarak kalır, sonra dönersin. Raflar
belli olunca raf sayımı bu ISBN'lerle kitapları doğrudan tanır.
