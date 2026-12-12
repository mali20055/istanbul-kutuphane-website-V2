# Herkese açık site ve yönetim paneli (K-26), 12 Aralık 2026

Dal: `claude/admiring-euler-bkzlsx` · Taban: `main` 7c7e1b1

## İstek

1. "Site güncellendi, sayfayı yenile" bildirimi sayfa yenilendikten sonra da geliyordu.
2. Site herkese açılsın; ekleme, silme, düzenleme, raf ekleme ve düzenleme gibi her şey ayrı, parolalı bir panelde olsun.
   Dışarıdan girenler bu sayfaları hiç görmesin.
3. "Bu kitap bende var mı?" gibi sahibin ağzından yazılmış metinler yabancı ziyaretçiye göre yeniden yazılsın.

Kullanıcının seçimleri: fiyatlar **gizli**; Kâtip **herkese, günlük sınırla**; Google **şimdilik kapalı**; raf bilgisi **görünsün**.

## Yapılanlar

### 1. Güncelleme bildirimi

Neden oluyordu: sayfa açılırken yeni service worker "bekliyor" durumuna düşüyordu ve her yüklemede bildirim çıkıyordu.
Yenileme de sorunu çözmüyordu, çünkü sekme açık kaldıkça eski worker sayfayı yönetmeye devam ediyordu.

Şimdi:
- Sayfa yüklenirken bekleyen bir sürüm varsa sessizce devreye alınır. Sayfalar zaten ağdan geldiği için ekrandaki
  sürüm günceldir; yenilemeye gerek yoktur.
- Bildirim yalnız sayfa açıkken (yüklemeden 60 sn sonra) yeni bir sürüm gelirse ve bir kez çıkar.
- "Yenile" basılırsa yeni sürüm devreye alınıp sayfa yenilenir. Kapatılırsa sürüm yine sessizce devreye alınır,
  bildirim tekrar çıkmaz.

### 2. Ziyaretçi ve panel

| | Ziyaretçi (parolasız) | Yönetim (`/panel`, parolayla) |
|---|---|---|
| Ana sayfa, arama, katalog, filtreler | ✓ | ✓ |
| Kitap sayfası, yer fişi (salon, raf, sıra) | ✓ | ✓ |
| Raf planı | salt okunur | düzenlenir |
| Kâtip | ✓, sınırlı | ✓ |
| Alış fiyatı, güncel değer, fiyat sıralaması | ✗ (veri hiç gönderilmez) | ✓ |
| Kitap ekle, düzenle, çöp kutusu, toplu işlem | ✗ (düğme yok) | ✓ |
| Raf/salon ekleme, sıralama, raf sayımı, etiketler | ✗ | ✓ |
| Dışa aktarma, parola değişikliği | ✗ | ✓ |
| Bakım süzgeçleri (kapak eksik, raf atanmamış) | ✗ | ✓ |

- Yeni rotalar: `/panel`, `/panel/ekle`, `/panel/duzenle/[id]`, `/panel/sayim` (ve `bekleyenler`, `etiketler`).
  Hepsi parola kapısının arkasında. Ziyaretçi giriş ekranına (`/giris?sonra=…`) yönlenir.
- Eski adresler (`/ekle`, `/sayim…`, `/kitap/:id/duzenle`) yeni yerlerine yönlenir. Ana ekran kısayolu `/panel/ekle`.
- Giriş: Ayarlar'ın altında "Yönetim girişi". Giriş yapınca panel açılır, üst çubukta "Kitap Ekle" ve panel simgesi
  görünür. Panelde "Oturumu kapat" ziyaretçi görünümüne döner.
- Panel içeriği: hızlı işler (kitap ekle, raf sayımı, raf planı, toplu işlem), bakım listesi, herkese açık kopyanın
  durumu, çöp kutusu, dışa aktarma (fiyatlar dahil), parola, oturum.

### 3. Fiyatlar nasıl gizli kalıyor (önemli)

Firestore kuralları bir belgenin bazı alanlarını gizleyemez: `books` okunabiliyorsa fiyatlar da okunur.
Bu yüzden ziyaretçi `books`'u **hiç okumaz**. Okuduğu şey fiyatsız bir kopyadır:

- `books_public/p00 … p15`: 16 parça belge. Her kitap, kimliğinin özetine göre bir parçaya düşer.
  Ziyaretçi ~2.300 belge yerine 16 belge okur (yaklaşık 1,6 MB, ilk ziyarette; sonra önbellekten).
- Kopyada yalnız ad, yazar, yayınevi, yıl, sayfa, ebat, açıklama, ISBN, kapak, raf, sıra, konular, etiketler
  ve tarihler var. `purchase_price`, `current_value` ve tanımadığımız (Android'den kalan) alanlar girmez.
- Kopyayı **senin tarayıcın** yazar. Panel açıkken kitaplar sunucuyla eşitlendiğinde ve bekleyen yazma yokken
  parçaları hesaplar, yalnız değişeni yazar. Ekleme, düzenleme ya da silmeden birkaç saniye sonra ziyaretçi görür.
- Güvenlik: kopya %90'dan fazla küçülecekse (örneğin önbellek yarım yüklendiyse) yazmaz ve panelde uyarır.
  `books`'a hiç dokunmaz.
- Sunucuda sır yok, servis hesabı yok, Vercel'de yeni ortam değişkeni zorunlu değil.

### 4. Kâtip ziyaretçiye

- Sahip eskisi gibi. Ziyaretçi IP başına saatte 12 ve günde 40 soru sorabilir; tüm ziyaretçilerin günlük toplamı 400.
  Değerler `KATIP_ZIYARETCI_SAATLIK`, `KATIP_ZIYARETCI_GUNLUK` ve `KATIP_ZIYARETCI_GENEL_GUNLUK` ile değişir.
  `KATIP_ZIYARETCI_GENEL_GUNLUK=0` Kâtibi ziyaretçilere kapatır.
- Sayaçlar sunucu belleğinde tutulur (Vercel birden çok örnek açarsa yaklaşık). Kesin tavan için Google AI Studio'da
  anahtarın kotasını sınırla.
- Ziyaretçinin anlam araması `book_vectors` üzerinden belirteçsiz çalışır (koleksiyon artık herkese okunur).
  Gemini'ye fiyat gitmez; sınır dolunca yerel arama sonuçları gösterilir.

### 5. Metinler

- Ana sayfa: "Aradığın kitap *burada* mı?" ve "İstanbul üzerine özel bir kitaplık. Adından, yazarından ya da
  yayınevinden birkaç harf yeter; yazdıkça raflar cevap verir."
- Ziyaretçi ana sayfada "Kataloğu gez" düğmesini görür; "Kitap Ekle" düğmesi yalnız sahibe görünür.
- Arama: "Kitaplıkta ara: ad, yazar, yayınevi…"
- Kâtip: "…raflardan bulayım", "Bu konuda kitaplıkta bir şey bulamadım."
- Ziyaretçinin boş durumları: "Katalog şu an boş görünüyor." / "Raf planı henüz hazır değil." /
  "Bu kitap bulunamadı."
- Alt menüdeki "Giriş" sekmesi artık "Ana sayfa": "Giriş" parola ekranıyla karışıyordu.
- Raf planı ziyaretçiye "N kitap rafında" der, "rafa atanmamış" sayısını göstermez.

### 6. Kurallar (`firestore.rules`)

- `books`, `books_trash`: yalnız sahip (değişmedi).
- `books_public`: herkes okur, yalnız sahip `p00–p15` yazar.
- `halls`, `shelves`, `book_vectors`: herkes okur, yalnız sahip yazar.
- `npm run rules:check`: `books_public`'in herkese açık okuması artık yanlışlıkla "Seçenek B" sayılmıyor.

## Denetim

- `npm run typecheck`, `npm run lint`: temiz.
- `npm run test`: 161 geçti, 25 atlandı (altın testler gerçek fixture bekliyor). Yeni testler:
  - fiyatın kopyaya girmemesi;
  - kopyadan okunan kitabın aynı kalması;
  - parçaların kararlı ve dengeli olması;
  - ziyaretçi modunda parçaların açılması;
  - Kâtip ziyaretçi sınırları.
- `npm run test:rules` (emülatör): 21 geçti. Yeni testler:
  - ziyaretçi `books` ve `books_trash` okuyamaz;
  - ziyaretçi `books_public`, raf ve vektör okur ama yazamaz;
  - sahip yalnız `p00–p15` yazar.
- `npm run build`: başarılı.
- `npm run test:e2e` (390 + 1440): 6/6. Ziyaretçi ana sayfası parolasız açılır ve ekleme düğmesi görmez; `/panel`
  ve `/ekle` giriş ekranına yönlenir; `noindex` duruyor.
- Örnek veriyle uçtan uca (390 ve 1440):
  - Kopya yokken ziyaretçi boş katalog görür.
  - Sahip girince kopya yayımlanır: 16 parça, 2.480 kitap, fiyat alanı yok.
  - Ziyaretçi katalogda fiyat sıralaması, seçim kutusu ve ekleme bağlantısı görmez.
  - Kitap sayfasında düzenleme, çöp ve fiyat yok; yer fişi var.
  - Raf planında ekleme düğmesi yok; `/panel/sayim` girişe yönlenir.
  - Konsol hatası yok.
- Sahip akışları yeni rotalarda:
  - ekle → kaydet → detay;
  - düzenle;
  - çöp kutusu, geri yükle, kalıcı sil;
  - raf sayımı (bilinen ISBN, karekodla raf, bekleyen eşleştirme, sayımdan yeni kitap).
  Hepsi geçti.

## Senin yapman gerekenler (sırayla)

1. **Birleştirme** (`main`). Kurallar yayınlanana dek ziyaretçi boş katalog görür; senin kullanımın etkilenmez.
2. **Kuralları yayınla:** `npm run scripts:backup` → `npm run rules:check` → `firebase deploy --only firestore:rules`.
3. **Bir kez panele gir** (`/giris`). Kopya kendiliğinden yayımlanır. Panelde "Herkese açık katalog" bölümü
   "Ziyaretçiler N kitabın hepsini görüyor" demeli.
4. İsteğe bağlı: Vercel'e `KATIP_ZIYARETCI_*` değerlerini gir ve AI Studio'da Gemini kotasını sınırla.

## Bilinen sınırlar

- Kopyayı sahibin tarayıcısı yazar. Android'den ya da konsoldan yapılan bir değişiklik, panel bir sonraki açılışında
  yayımlanır.
- Kâtip sayaçları sunucu örneği başına tutulur; kesin tavan Gemini kotasıdır.
- Gerçek telefonda ve canlı veriyle denenmedi (bu ortamdan canlı Firebase'e erişilmiyor).
