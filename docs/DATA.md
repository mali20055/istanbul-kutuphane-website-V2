# DATA.md — Veri

> Kaynak: Android uygulamasının kodu (`Book.kt`, `FirestoreService.kt`, `StorageService.kt`) ve
> `C:\Projects\istanbul-kutuphane-V2\scripts\firestore-backup-2026-07-24T16-17-06-722Z.json` yedeğinin
> analizi (2.317 kitap). Canlı veride sayılar değişmiş olabilir. **Faz 0'da canlı veriyle yeniden
> profil çıkarılacak** (`scripts/profile.mjs`, salt okunur).

## 1. Kaynaklar

| | |
|---|---|
| Firebase projesi | `istanbulkutuphane` (proje no 81536753328) |
| Firestore | `(default)` veritabanı, koleksiyon `books`. Ayrıca `debug_logs` (Android'in yazdığı ~87 kayıt) |
| Storage bucket | `istanbulkutuphane.firebasestorage.app` |
| Kapak klasörleri | `kapak_gorselleri/` (asıl), `kapak_resimleri/` (eski) |
| Android paketleri | `com.istanbulkutuphane.app`, `com.istanbulkutuphanesi` |

## 2. `books` koleksiyonu: gerçek şema

Belge kimliği = kitap kimliği. Alanlar (Temmuz yedeğindeki doluluk ile):

| Alan | Tip (gerçekte) | Dolu | Not |
|---|---|---|---|
| `id` | string | 2.174 / 2.317 | **143 belgede yok.** Belge kimliği ile aynı olmalı |
| `title` | string | 2.317 | %97'si BÜYÜK HARF. 102'sinde baş/son boşluk, 62'sinde çift boşluk |
| `author` | string | 2.317 | 1.587 farklı değer. "KOLLEKTİF" (134) ve "KOLLEKTİF " (31) gibi boşluk varyantları. Birden çok yazar `,` `-` `&` ile ayrılmış |
| `publisher` | string | 2.317 | 941 farklı değer. "YAYINEVİ BİLGİSİ YOK" (26) |
| `year` | number (int) | 2.311 | 1820–2055. **2055 bir veri hatası** (KONSTANTİNOPOLİS / İSTANBUL İMPARATORLUK) |
| `pages` | number | 2.316 | **1 kayıtta string "Açıklama Yok"** |
| `size` | string | 2.248 | "13,5x19,5 cm" biçimi. En sık: 13,5x19,5 (199), 13,5x21 (130) |
| `price` | number (int/float) | 2.317 | Alış fiyatı, ₺ |
| `current_value` | number (int/float) | 2.317 | Güncel değer, ₺ (snake_case, Android'den) |
| `description` | string | 2.246 | **1.974'ü "AÇIKLAMA YOK" veya boş.** Gerçek açıklamalar kısa ("3 CİLT …") |
| `imageUrl` | string | 2.317 | 3 farklı URL biçimi (§6) |
| `coverSyncStatus` | string | 2.317 | `synced` / `failed` (141) / `pending` |
| `createdAt` | Timestamp \| null | 143 | Sadece uygulamadan eklenenlerde. 2.174 eski kayıtta yok |
| `updatedAt` | Timestamp \| null | 0 | Hiçbirinde yok |
| `isbn` | string | 0 | Hepsi boş |
| `location` | string | 0 | Raf konumu. Hepsi boş, **raf kodu için kullanılacak** |
| `category` | string | 0 | Hepsi boş (eski tekil kategori) |
| `categories` | string[] | 0 | Hepsi boş, **etiketler için kullanılacak** |

Android `Book.kt` bu alanları `Long` bekliyor, yazarken `createdAt`'i milisaniye `Long` olarak
yazıyor olabilir. Yedekte `createdAt` Timestamp göründü. **Okuyucu her iki biçimi de kabul etmeli**
(Timestamp, number ms, ISO string, null).

### Kimlik biçimleri
- Eski toplu içe aktarma: 5–7 haneli sayısal string (`"2812793"`, `"108098"`)
- Firestore otomatik kimlik (`"07Bwfc66TT2A6VmqJL23"`)
- Android'in UUID'leri (boş kimlikle eklenenlerde)

Web: yeni kitaplarda `doc(collection(db,'books')).id` (Firestore otomatik kimlik) kullan ve `id`
alanına da yaz. Eski kimliklere dokunma (kapak dosya adları onlara bağlı).

## 3. Veri profili (arama ve arayüz tasarımını etkileyenler)

- 2.317 kitabın **1.617'sinde** adında/yazarında/yayınevinde "İstanbul" ile başlayan bir kelime geçiyor (İstanbul, İstanbul'un, İstanbulum…). Tek kelimelik
  aramalar çok sonuç döndürür: sıralama ve filtre kritik.
- **731** adda kesme işareti (İSTANBUL'UN, BEYOĞLU'NDAN). Ekli aramalar önemli.
- **160** kayıtta noktalama boşluksuz yapışık (M.ORHAN, KÜLTÜR,SANAT, 1.KİTAP, XX.NCİ).
- **140** kayıtta şapkalı harf (Â Î Û): HÜMÂYUNU, SEYAHATNÂMESİ, ÂKİF.
- **369** adda tek karakterli kelime var (CİLT I, 1.KİTAP, A. MELEK), ayrıca Roma rakamları (XIX. YÜZYIL).
- Seriler: "İSTANBULUM 38" (56 kitap), "TOPKAPI SARAYI MÜZESİ 1", "SAYI 14".
- Yıllar: ağırlık 1990–2020 (1.761 kitap). On yıl dağılımı: 1980'ler 115, 1990'lar 323, 2000'ler 606,
  2010'lar 832, 2020'ler 280.
- En kalabalık yayınevleri: İBB Kültür A.Ş. (112), İBB (78), İstanbul 2010 Avrupa Kültür Başkenti (70),
  YKY (47), İş Bankası Kültür (45).
- Açıklama alanı fiilen boş. Arama ve Kâtip ad/yazar/yayınevi/yıla dayanmalı.

## 4. İstemci tarafı model (TypeScript)

`lib/books/schema.ts` içinde zod ile **okuma sırasında zorlayarak dönüştüren** şema:

```ts
// Okuma: Firestore belgesi → Book (asla hata fırlatmaz; bozuk alanı varsayılana çeker ve uyarı listesine yazar)
export type Book = {
  id: string;                 // belge kimliği (id alanı yoksa doc.id)
  title: string;              // trim + çift boşluk tek
  author: string;             // trim
  authors: string[];          // author'dan türetilir (ayraçlar: ',', ' - ', '&', ' ve ' dikkatli)
  publisher: string;          // trim; "YAYINEVİ BİLGİSİ YOK" → ''
  year: number | null;        // 0 → null
  pages: number | null;       // sayıya çevrilemezse null
  size: string;               // trim
  sizeClass: 'cep' | 'orta' | 'buyuk' | 'album' | null; // size'dan türetilir (yükseklik cm)
  price: number | null;       // alış
  currentValue: number | null;// current_value
  description: string;        // "AÇIKLAMA YOK" → ''
  imageUrl: string;           // tam kapak
  thumbUrl: string | null;    // küçük kapak (Faz 3'ten sonra)
  coverColor: string | null;  // baskın renk (Faz 3'ten sonra)
  coverStatus: 'ok' | 'missing' | 'pending'; // coverSyncStatus + imageUrl'den türetilir
  shelfId: string | null;     // location alanından (raf belge kimliği)
  tags: string[];             // categories alanından
  createdAt: number | null;   // ms
  updatedAt: number | null;   // ms
};
```

**Yazma:** `bookToFirestore(partial)` sadece değişen alanları yazar, `setDoc(..., { merge: true })`.
Firestore alan adları **değişmez** (`current_value`, `location`, `categories` aynen kalır), böylece
geçiş döneminde eski veriler ve scriptler bozulmaz. Her yazmada `updatedAt: serverTimestamp()`;
eklemede `createdAt: serverTimestamp()` ve `id`.

## 5. Hedef şema: eklenecekler (geriye uyumlu, yeniden adlandırma yok)

### `books` belgesine yeni/yeniden kullanılan alanlar
| Alan | Tip | Anlam |
|---|---|---|
| `location` | string | **Raf belge kimliği** (`shelves/{id}`), boş = atanmamış. (Raf kodu değil kimlik: kod değişince kitaplar bozulmaz) |
| `categories` | string[] | **Etiketler** (serbest, kullanıcı oluşturur, Türkçe küçük harfle normalize edilmiş anahtar + görünen ad) |
| `thumbUrl` | string | Küçük kapak (480px uzun kenar, WebP) |
| `coverPath` | string | Storage yolu (`kapak_gorselleri/{id}.jpg`), URL biçiminden bağımsız referans |
| `coverColor` | string | Kapağın baskın rengi (`#RRGGBB`): raf görünümünde sırt rengi, kart yüklenirken zemin |
| `searchVersion` | number | Gerekirse ileride arama alanı türetmek için (şimdilik kullanılmıyor) |
| `isbn` | string | (Mevcut alan, hepsi boş.) Raf sayımında barkoddan doldurulur: yalnız rakam, 13 hane (ISBN-10 okunursa 13'e çevrilir), denetim hanesi doğrulanmış |
| `shelfPos` | number | Raftaki sıra (soldan sağa, 1'den). Raf sayımı yazar; `location` değişince silinir (eski raftaki sıra anlamsız kalır) |
| `collection` | string | **Koleksiyon anahtarı** (K-28): `istanbul`, `boyut`, `hasan-ali-yucel`, `ataturk`, `imaj` (adları `lib/books/collections.ts`). Her kitap tek koleksiyonda. Alan yoksa okuyucu `istanbul` sayar; mevcut kitaplara `scripts:set-collection` (M7) yazar. Etiketten (`tags`) ve konudan (`categories`) ayrıdır |
| `notDuplicateOf` | string[] | **“Ayrı kitaplar” işareti** (K-48, Ö5): veri bakımında “bunlar çift değil” denen kayıtların kimlikleri, iki kayda da karşılıklı yazılır (merge). Olası çiftler listesi bu çiftleri bir daha önermez. Herkese açık kopyaya (`books_public`) girmez |

### Yeni koleksiyonlar
```
halls/{hallId}       { name, floor?, description?, color?, order, plan?, createdAt, updatedAt }
                     // plan: K-30 3D planı, JSON metni (lib/plan/model.ts); yoksa alan yok
shelves/{shelfId}    { code: "A-03", hallId, label?, order, note?, createdAt, updatedAt,
                       pending?: { [anahtar]: { isbn, pos, at } } }   // sayımda okunup kitaba bağlanmamış barkodlar
books_trash/{bookId} { ...silinen kitabın tam kopyası, deletedAt, mergedInto? }
                     // mergedInto: çift kayıt birleştirmesinde tutulan kaydın kimliği (K-48); geri yüklenince silinir
books_public/p00…p15 { items: { [bookId]: herkese açık kayıt }, count }   // K-26: fiyatsız kopya
wishlist/{id}        { title, author, publisher, year, isbn, note, createdAt, updatedAt }   // K-47: aranan kitaplar, yalnız sahip
```
- `wishlist` (K-47, Ö2): almak istenen kitaplar. **Yalnız sahip** okur ve yazar (`firestore.rules`); ziyaretçi ve herkese açık kopya görmez. `isbn` 13 haneli tiresiz ya da boş. “Aldım” → kitap formu dolu açılır, kitap kaydedilince belge silinir (kitap verisine dokunmaz). Okuyucu `lib/wishlist/schema.ts`.
- `books_public` (K-26): ziyaretçinin okuduğu kopya. Kayıtta yalnız `lib/books/public.ts` `PUBLIC_FIELDS` alanları (ad, yazar, yayınevi, yıl, sayfa, ebat, açıklama, ISBN, kapak alanları, `location`, `shelfPos`, konular, etiketler, tarihler milisaniye) ve vektörü varsa `hasEmbedding: true` bulunur. `purchase_price`, `current_value` ve bilinmeyen alanlar **asla** girmez. Kopyayı sahibin tarayıcısı `books`'tan üretir (`lib/books/public-sync.ts`); `books`'a yazmaz, parçayı `merge` olmadan bütün yazar (kendi ürettiği belge).
- Silme = `books/{id}` → `books_trash/{id}` taşıma, tek `writeBatch` içinde. Geri yükleme tersi.
- Raf silinirse: o raftaki kitapların `location`'ı boşaltılır (toplu, onaylı), raf silme engellenmez.
- `debug_logs`: Android emekliye ayrıldıktan sonra yedeklenip temizlenir (kullanıcı onayıyla, Faz 3).

## 6. Kapak görselleri

Mevcut `imageUrl` biçimleri (Temmuz yedeği):
1. `https://storage.googleapis.com/istanbulkutuphane.firebasestorage.app/kapak_resimleri/<id>` (2.124): bucket'ın genel okunur olmasını gerektirir
2. `https://firebasestorage.googleapis.com/v0/b/istanbulkutuphane.firebasestorage.app/o/<...>` (131): token'lı indirme URL'si
3. `https://storage.googleapis.com/istanbulkutuphane.firebasestorage.app/kapak_gorselleri/<id>` (62)

Temmuz 24'te `fix-all-storage.js` çalıştırılmış ve çoğu kayıt `kapak_gorselleri/`'ne taşınmış görünüyor
(denetim çıktısı: 2.175 `kapak_gorselleri`, 142 `kapak_resimleri` referansı). Canlı durumu Faz 0
profili netleştirir. **141 kitabın görseli hiçbir klasörde yok** (`coverSyncStatus=failed`).

Web kuralları:
- `<img>` için her üç biçim de çalışmalı. `next.config.ts` → `images.remotePatterns` iki host için.
- Katalogda **küçük görsel** (`thumbUrl`) kullanılır. Yoksa tam görsel `loading="lazy"` + `decoding="async"`.
- Vercel görsel optimizasyonu kullanılmaz (`unoptimized`): kendi küçük görsellerimizi üretiyoruz.
  Vercel ücretsiz planının dönüşüm kotası 2.300 kapakla hızla dolar.
- Yeni yüklemeler: `kapak_gorselleri/{id}.jpg` (1600px uzun kenar, JPEG q≈0.85) +
  `kapak_kucuk/{id}.webp` (480px, WebP q≈0.8). `imageUrl` ve `thumbUrl` indirme URL'leri.

## 7. Migrasyonlar ve temizlik (Faz 3)

Hepsi `scripts/` altında, Node + `firebase-admin`, **idempotent**, varsayılan `--dry-run`, her çalışmada
`.data/reports/<isim>-<zaman>.json` raporu. Çalıştırmadan önce `scripts/backup.mjs` zorunlu (script
yedek dosyası yoksa ya da 24 saatten eskiyse durur).

| Kod | İş | Not |
|---|---|---|
| M0 | `profile.mjs`: salt okunur canlı profil (bu belgedeki tabloyu yeniden üretir) | Faz 0 |
| M1 | `title`/`author`/`publisher`/`size`: trim + çoklu boşluk tek | Görünen metin değişmez |
| M2 | Eksik `id` alanını belge kimliğiyle doldur (143) | Eski `fix-missing-ids.js` mantığı |
| M3 | `pages` string → sayı veya null; `description` "AÇIKLAMA YOK" → "" | |
| M4 | `year` > bu yıl olanları listele, **kullanıcı onayıyla** düzelt (2055 → ?) | Otomatik düzeltme yok |
| M5 | Küçük kapak üret: her kitap için Storage'dan oku → 480px WebP → `kapak_kucuk/` → `thumbUrl`, `coverPath`, `coverColor` yaz | sharp kullanır; kaldığı yerden devam edebilir |
| M6 | Kapağı eksik kitapları CSV'ye dök (141) | Kullanıcı yeniden fotoğraflayacak; uygulamada "Kapak eksik" filtresi de var |
| M7 | `debug_logs` yedeği + temizlik | Android kapandıktan sonra, onayla |

M1 ve M3 BÜYÜK HARF'i **değiştirmez**. Görüntüleme düzeni `formatTitle()` ile yapılır (`PRODUCT.md` §7).

## 8. Yedekleme

- `scripts/backup.mjs`: tüm `books`, `halls`, `shelves`, `books_trash` → `.data/backups/firestore-<zaman>.json`.
  (Eski repodaki `backup-firestore.js` uyarlanır.)
- **Panelden tam yedek** (K-45, Ö7): Panel → *Tam yedek* tek JSON indirir (`istanbul-kitapligi-yedek-<zaman>.json`,
  `lib/backup/serialize.ts`). Biçim:
  ```
  { generatedAt, source: 'panel', format: 1,
    collections: ['books','books_trash','halls','shelves','wishlist'], totalDocs, counts: {…},
    missing: { [koleksiyon]: neden },   // okunamayan (ör. wishlist kuralı yayınlanmamışsa)
    fromCache: [ … ],                   // sunucudan doğrulanamayıp cihaz önbelleğinden alınanlar
    notes: [ … ], data: { [koleksiyon]: { [belgeId]: belge } } }
  ```
  Kitaplar **ham haliyle** (fiyatlar ve Android'den kalan bilinmeyen alanlar dahil). Firestore türleri
  `{ __type: 'timestamp' | 'geopoint' | 'reference', … }` olarak yazılır; Kâtip vektörleri yedeğe girmez, yerine
  `{ __type: 'vector', dimensions, omitted: true }` (yeniden üretilebilir, `book_vectors`'ta da duruyor). Son yedeğin
  zamanı bu cihazda (`localStorage` `yedek:son`); 30 gün geçince panel hatırlatır.
- Proje Blaze planında (`FIREBASE.md` §2), Firestore **zamanlanmış yedekleri** (günlük 7 gün, haftalık 14 haftaya dek
  saklanır) açılması önerilir. Maliyeti çok düşüktür ama kullanıcı onayı gerekir (A-05). Adım adım tarif panelde
  ve `FIREBASE.md`'de.
- Kapaklar Storage'da. İsteğe bağlı: `scripts/backup-covers.mjs` ile yerel kopya.

## 9. Ziyaretçi kataloğu yükü (`/api/katalog`, K-51)

Ziyaretçi Firestore SDK'sı yüklemez; kataloğu bu uç noktadan tek JSON olarak alır.

```
GET /api/katalog  →  { v: 1, at: <ms>, books: { [id]: kayıt }, halls: { [id]: belge }, shelves: { [id]: belge } }
Cache-Control: public, max-age=0, s-maxage=60, stale-while-revalidate=600, stale-if-error=86400
```
- `books`: `books_public` parçalarının (`p00…p15`) `items` alanları birleşmiş hali; kayıt biçimi aynen `books_public`
  kaydı (fiyat yok, `PUBLIC_FIELDS`). `halls` ve `shelves` belgelerin tamamı (Firestore kurallarında zaten herkese açık).
- Sunucu Firestore REST'i **kimliksiz** okur (`lib/server/public-catalog.ts`); kural değişikliği gerekmez. Zaman
  damgaları ISO metne çevrilir (istemci okuyucuları zaten kabul ediyor), `bytes` alanları atlanır.
- Önbellek: Vercel CDN'i 60 sn taze, 10 dk bayat sunar; Firestore hata verirse bir gün eski kopya. İstemci son
  kopyayı Cache Storage'da (`kitaplik-katalog`) tutar, çevrimdışı açılışta onu gösterir (`lib/books/cdn-source.ts`).
- Boyut (2.480 kitap, demo verisi): 1,6 MB ham, ~120 KB gzip. Sürüm (`v`) değişirse istemci eski kopyayı yok sayar.
- Hata: kaynak yapılandırılmamışsa 503, Firestore okunamazsa 502 (ikisi de `no-store`). İstemci çevrim içiyken bu
  yanıtı alır ve cihazda kopya yoksa o sayfa oturumu için Firebase SDK ile `books_public`'i okumaya döner (yedek yol).
