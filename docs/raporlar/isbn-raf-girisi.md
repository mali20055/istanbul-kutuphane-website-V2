# ISBN ve raf girişi, tek salon (18 Aralık 2026)

Kullanıcı: “şu sitede salon ekle, salon seç gibi ifadeleri kaldır. Sadece 1 tane salon var o da 3 boyutlu halini
çizdiğimiz. … ayrıca bu son eklediğin isbn girme sistemini çok beğendim. Bunu şimdi o diğer raf haliyle olan varya
ikisini birleştir. Yani sayfada sorsun bize raf bilgisi var mı yok mu. Yok dersek sadece isbn bilgisini giricez
kitapların. Raf bilgisi var dersek hangi raf diye sorsun ve seçenekleri göstersin. Hiç raf bilgisi yoksa sistemde raf
ekle diye buton olsun ve bizi o 3 boyutlu kütüphane sayfası var ya oraya atsın.”

Karar kaydı: DECISIONS **K-58**, açık sorular **A-33** (güncellendi) ve **A-34** (yeni), PRODUCT **§5.7** ve **§5.15**.
Yeni bağımlılık yok, kural değişikliği yok, veri taşıma yok.

## 1. Önceki durum

- Mekân salon temelliydi: “Salon ekle”, salon kartları, her salonun altında rafları, salon seçimi (3D planda,
  raf atama penceresinde, kitap formunda, raf etiketlerinde), yer metinlerinde salon adı (“Salon A · Raf A-03”).
  Kütüphane ise tek salon: 3D planı çizilen.
- Kitaplara ISBN yazmanın ve onları rafa yerleştirmenin iki ayrı ekranı vardı: **raf sayımı** (`/panel/sayim`, K-25:
  önce raf seçilir, her okutma kitabı o rafa ve sıraya koyar) ve **rafsız ISBN girişi** (`/panel/isbn`, K-56/K-57:
  yalnız ISBN). İkisinin kitap bulma yolu farklıydı; künye fotoğrafı yalnız ISBN girişinde vardı.

## 2. Ne yapıldı

### Tek salon

1. **Asıl salon** = planı olan salon, yoksa ilk salon (`lib/shelves/single.ts` → `mainHall`). Raflar tek listede
   (`flatShelves`): asıl salonun rafları önce, sonra öteki salonlarınkiler, en sonda salonu silinmiş raflar. Hiçbir raf
   gizlenmez.
2. **Veriye dokunulmadı.** `halls` belgeleri ve rafların `hallId`'si olduğu gibi duruyor (3D plan `halls/{id}.plan`'da).
   Canlıda birden çok salon kaydı varsa arayüz onları tek kütüphane gibi gösterir; temizlik istenirse ayrı, yedekli,
   `--dry-run`'lı bir script gerekir (A-34).
3. **Raf yalnız 3D planda oluşturulur.** /mekan'da salon ekleme/düzenleme/silme ve raf ekleme pencereleri kalktı;
   “Raf ekle” düğmesi ve ızgaradaki ekleme kutusu `/panel/plan`'a gider. /mekan'da rafın adı, notu, sırası düzenlenir,
   raf silinir. 3D plan düzenleyicide salon seçici kalktı (planı olmayan kitaplıkta ilk kayıt “Kütüphane” adlı salonu
   açar, kullanıcı bunu görmez).
4. **Metinler:** ana sayfada “Raf planı” (“Kütüphane · N raf · M kitap rafında”, raf yoksa “Raf ekle”), istatistikte
   salon listesi yok, kitap detayında ve Sahaf'ta “Raf A-03 · 5. sıra”, raf atama penceresi ve kitap formunda düz raf
   listesi, raf etiketlerinde salon süzgeci yok, yedek ve eşitleme uyarısı metinlerinde “kütüphane planı”.
   Kullanılmayan salon kodu üretici (`lib/shelves/codes.ts`) ve testi silindi.

### Birleşik ekran: `/panel/isbn` “ISBN ve raf girişi”

5. **Önce soru: “Raf bilgisi var mı?”** İki büyük seçenek: “Yok, yalnız ISBN” (`?raf=yok`) ve “Var, rafı seçeceğim”
   (`?raf=sec`; altında “Sistemde N raf var.” ya da “Sistemde henüz raf yok: önce 3D kütüphane planında rafları
   ekle.”). Altında “Kaldığın yerden: …” (son seçim bu cihazda) ve ilerleme (ISBN'i kayıtlı, rafı belli).
6. **Raf seçimi** (`?raf=sec`): rafların ızgarası (kod, ad, kitap sayısı), raf etiketini kamerayla okutma, “Kaldığın
   yerden: A1-1”, “Raf ekle” (3D plan), “Fotoğrafla say”, “Rafsız ISBN gir”, “Raf etiketlerini yazdır”, eski sayımdan
   bekleyen varsa “Eşleşme bekleyenler (N)”. **Hiç raf yoksa:** “Sistemde henüz raf yok” + **“Raf ekle”** → 3D kütüphane
   planı, yanında “Rafsız devam et”. Fotoğrafla sayımın raf seçimi de aynı bileşen (`ShelfPicker`).
7. **Rafsız giriş** (`?raf=yok`): K-56/K-57 aynen (yalnız ISBN; raf ve sıra değişmez). Burada rafın karekodu
   okutulursa raflı girişe geçilir.
8. **Raflı giriş** (`?raf=<id>`): üstte raf kartı (kod, ad, “Bu rafta N kitap · Sıradaki: M. sıra”, “Rafı değiştir”).
   - **ISBN'i kayıtlı kitap** okutulunca hemen bu rafa, sıradaki numaraya konur (raf sayımı gibi). Başka raftaysa
     taşınır (“Taşındı”, kartta “Önceki yeri: A1-2.”). Zaten bu raftaysa yeri değişmez, yeni satır açılmaz
     (“Zaten bu rafta: N. sıra.”).
   - **ISBN'i kayıtlı olmayan kitap:** ISBN girişinin kartı (kaynaklar, künye, adla arama). “Evet, bu” deyince ISBN,
     raf ve sıra birlikte yazılır (`placeBook`, merge). Kayıtta başka ISBN varsa: “Yeni ISBN’i yaz ve rafa koy” ya da
     “Eski ISBN kalsın, yalnız rafa koy”.
   - **Sıra okutulduğu anda ayrılır** (`touchShelf`, `nextShelfPos`): kitap sonra seçilse de okutulduğu sıraya konur;
     sıradaki numara kayıtlardakinin, eski bekleyenlerin ve bu cihazda ayrılmışların en büyüğünden sonra gelir.
     Seçilmeden kalan satır aynı rafta yeniden okutulursa sırasını korur.
   - **Barkodsuz kitap:** “Barkodsuz kitap: adıyla bul” → kitap adıyla bulunur, ISBN yazılmadan rafa konur. Künyede
     ISBN yoksa künyeye göre bulunan kitabın satırında “Rafa koy”. Barkodsuz kitap çoksa fotoğrafla sayıma bağlantı.
   - **Rafı değiştirmek:** başka rafın karekodunu okutmak yeter; kamera kapanmaz. Silinmiş rafın etiketi uyarı verir.
   - **Geri al:** ISBN, raf ve sıra eski hâline (olmayan alanlar silinir). Kitap o arada başka yere konduysa geri
     alınmaz (“Bu kitap o zamandan beri başka bir yere konmuş”).
   - **Liste** (aynı `isbn-giris:v1`): satırda sıra rozeti, “A1-1 · ISBN · saat”, durum: Rafa kondu / Taşındı / Zaten
     bu rafta / Yazıldı / Geri alındı / Yazılamadı / Kitap seçilmedi. Özet: “N kitap rafa kondu · N kitaba ISBN yazıldı ·
     N okutmada kitap seçilmedi”.
   - **Kitaplıkta yok: ekle** → form ISBN, raf ve ayrılan sırayla açılır (“Kitap A1-1 rafına, 5. sıraya konacak.”);
     kaydedince raflı girişe dönülür.
9. **Eski adresler:** `/panel/sayim` artık sunucuda yönlendirme (`?raf=<id>` → `/panel/isbn?raf=<id>`, yoksa
   `?raf=sec`). `/sayim` kısayolu bunun üstünden çalışır. Bekleyenler ve raf etiketleri eski adreslerinde.
   Eşleşme bekleyenlerden “Kitaplıkta yok” ile açılan form artık “Eşleşme bekleyenlerden geldin” der ve kaydedince
   bekleyenlere döner (önceden sayım ekranına dönerdi); fotoğrafla sayımdan gelen form değişmedi.
10. **Panel:** “Raf sayımı” satırı kalktı; tek satır “ISBN ve raf girişi”. “Rafları düzenle” satırı “yeni raf 3D planda
   eklenir” der. Telefon üst çubuğunda başlık “ISBN ve raf girişi”.

**Kod:**
- Yeni: `lib/shelves/single.ts`, `components/isbn/RafSorusu.tsx`, `components/isbn/IsbnEntryPage.tsx` (kip yönlendirici),
  `components/isbn/mode.ts` (son seçim), `components/sayim/ShelfPicker.tsx` (raf seçimi, iki ekran ortak).
- Değişen: `components/isbn/IsbnEntry.tsx` (raflı kip: yerleştirme, sıra, barkodsuz, karekod, geri alma),
  `IsbnEntryCard.tsx` (raflı kart dalları), `KunyeParts.tsx` (“Rafa koy”), `lib/isbn-entry/log.ts` (satırda raf, sıra,
  yerleştirme kaydı, önceki raf), `components/mekan/*`, `components/plan/PlanEditor.tsx`, `components/form/BookForm.tsx`
  ve salon gösteren öteki ekranlar.
- Silinen: `components/sayim/Sayim.tsx`, `ScanSession.tsx`, `ManualIsbn.tsx` (işleri birleşik ekranda),
  `lib/shelves/codes.ts`; `lib/shelves/mutations.ts`'ten `saveHall`/`deleteHall`.
- Yerleştirme ve geri alma raf sayımının yazmalarıyla aynı (`lib/sayim/mutations.ts`: `placeBook`, `undoPlacement`,
  `placementIsCurrent`); kurallar değişmedi.

## 3. Denetim

- Birim testleri: `tests/unit/isbn-entry.test.ts` 28 → 36 (raflı okutma: yeni satırın sıra alması, seçilmemiş satırın
  sırasını koruması / başka rafta yeni sıra, rafa konmuş satırın başa gelmesi, geri alınmış satırın temizlenmesi,
  rafsız okutmanın raflı satırı rafsız açması, sıradaki numara, saklama/okuma, barkodsuz satırlar);
  `tests/unit/single-hall.test.ts` (2): asıl salon seçimi, tek liste sırası.
- Tarayıcıda, örnek veri kipinde (2.480 kitap), sahte barkod/karekod okuyucu ve sahte künye kaynaklarıyla, **390 ve
  1440**:
  - **Raflı akış:** soru → raf seçimi → A1-1; ISBN'i kayıtlı X kendiliğinden 1. sıraya; A1-2'deki Y okutuldu → taşındı;
    X yeniden okutuldu → bildirim, yeni satır yok; ISBN'siz kitap “Evet, bu” → ISBN + raf + 3. sıra; geri al → alanlar
    eski hâline (olmayanlar silindi); yeniden seçince yine 3. sıra; iki yeni okutma 4 ve 5'i ayırdı, sonra seçilen kitap
    4'e kondu; barkodsuz kitap → 6; başka ISBN'li kitapta “Eski ISBN kalsın” → 7, ISBN değişmedi; sayılar; A1-2'nin
    karekodu → kamera açık kalarak rafa geçildi; bilinmeyen karekod uyarısı; yeniden yüklemede liste duruyor;
    “Kitaplıkta yok: ekle” → form raf ve sırayla, kaydedince A1-1/5 (masaüstü); “Kaldığın yerden”; rafsızdayken
    karekod → raflıya geçti.
  - **Raf yokken:** soru “Sistemde henüz raf yok”, raf seçiminde boş durum, “Raf ekle” → `/panel/plan`, /mekan boş
    durumu. 1440'ta devamı: 3D planda taslak → Kaydet → tek “Kütüphane” salonu, 264 raf → soru “Sistemde 264 raf var”
    → raflar listede → /mekan'da salon yok.
  - **“Salon” sözcüğü** şu sayfalarda yok: /mekan (planlı ve plansız), ana sayfa, /istatistik, /panel, raf etiketleri,
    fotoğrafla sayım, raf seçimi, kitap detayı, kitap formu, 3D plan.
  - Konsol hatası yok.
- **Bekleyenler:** eski bir bekleyen (A1-1, 3. sıra) → form şeridi → kaydet → bekleyenlere dönüldü, kitap A1-1/3'te,
  bekleyen silindi, “Hepsi eşleşti” (390/1440).
- **Gerileme:** K-56 rafsız akışı (soru → “Yok” üstünden) ve K-57 künye akışı 390/1440 geçti; fotoğrafla sayım (4 kitap
  beklenen raf, sıra ve ISBN'le kaydedildi) ve deneme sayfası (0 yazma isteği) geçti; form değişikliğinden sonra raflı akış ve fotoğrafla sayım yeniden geçti.

## 4. Denenmedi / bilinen sınırlar

- **Gerçek telefonda ve gerçek Gemini ile denenmedi.** Kamera, barkod okuyucu ve künye okuyucu K-54/K-55/K-57'dekiyle
  aynı.
- **Eşleşmeyen okutmalar bu cihazın listesinde kalır.** Eski raf sayımı “Sonra eşleştir” deyince okutmayı rafın
  `pending` alanına (Firestore) yazardı; birleşik ekran yazmaz, satır “Kitap seçilmedi” olarak listede kalır ve sırasını
  korur. Bu yüzden telefonda başlanan seçim bilgisayarda sürdürülmez. Eski bekleyenler varsa `/panel/sayim/bekleyenler`
  hâlâ çalışır.
- Sıra numarası okutma sırasıdır: yanlış sırada okutulan kitabı düzeltmek için kitabı geri alıp yeniden seçmek ya da
  doğru yerde yeniden okutmak gerekir (A-33).
- Canlıda birden çok salon kaydı olup olmadığı bilinmiyor (A-34); varsa raflar yine görünür, salon adları görünmez.

## 5. Kullanıcıdan beklenen

Telefonda Panel → **ISBN ve raf girişi**. Raflar henüz belli değilse “Yok, yalnız ISBN”. Raflar belliyse “Var, rafı
seçeceğim” → rafı seç (ya da rafın etiketini okut), kitapları soldan sağa okut; kart sorarsa doğru kitaba dokun. Başka
rafa geçince o rafın etiketini okut. Raf hiç yoksa “Raf ekle” seni 3D kütüphane planına götürür; planı kaydedince
raflar burada görünür.
