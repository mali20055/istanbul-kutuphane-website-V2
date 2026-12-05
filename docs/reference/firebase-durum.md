# Firebase durumu — Faz 0 (5 Aralık 2026)

`FIREBASE.md` §3 kontrol listesi. Kaynak: servis hesabıyla **salt okunur** API okumaları
(`scripts/firebase-status.mjs` + Firestore Admin / Firebase Management / Identity Toolkit REST GET'leri).
Hiçbir ayar değiştirilmedi. Konsoldan doğrulanması gerekenler "Kullanıcıdan bekleniyor" olarak işaretli.

## Özet

| # | Madde | Durum | Değerlendirme |
|---|---|---|---|
| 1 | Firestore kuralları | `allow read, write: if true` (tüm belgeler), yayın tarihi 11 Oca 2026 | **Kritik (K1 doğrulandı).** İnternetteki herkes 2.539 kaydı okuyabilir, değiştirebilir, silebilir |
| 2 | Storage kuralları | `allow read, write: if true` (tüm yollar), 11 Oca 2026 | **Kritik.** Herkes kapakları ve `updates/` dosyalarını silebilir/değiştirebilir |
| 3 | Authentication | **Etkin.** Sağlayıcılar: E-posta/Parola ✅, Anonim ✅. **19 kullanıcı**: 18 anonim, 1 e-posta/parola | FIREBASE.md "Auth kullanılmıyor" diyor: **yanlış**. Kayıt olma kapalı değil (`disabledUserSignup` yok) |
| 4 | Web uygulaması | **Kayıtlı:** "istanbulKutuphanesiWeb" (`1:81536753328:web:44cf…6575`, ACTIVE) | FIREBASE.md Y1 "kayıt yok" diyordu: **kayıt var**, sadece config `.env.local`'a alınmadı. Faz 1'de yeni kayıt gerekmez |
| 5 | Plan / bütçe | Cloud Billing API kapalı olduğu için okunamadı. Bucket adı (`.firebasestorage.app`) Blaze gerektirir | **Kullanıcıdan bekleniyor:** plan ve bütçe uyarısı var mı |
| 6 | Bucket konumu | `EUROPE-WEST3` (Frankfurt), bölgesel, REGIONAL | **ABD ücretsiz katman bölgesi değil**: Storage depolama ve indirme ücretli (FIREBASE.md §8). Küçük kapaklar (M5) maliyeti doğrudan düşürür |
| 7 | Firestore yedek / PITR | PITR **kapalı**, silme koruması **kapalı**, zamanlanmış yedek **yok**. Veritabanı `eur3` (Avrupa çoklu bölge) | Tek güvence yerel yedekler. Faz 0 yedeği: `.data/backups/firestore-2026-12-05T20-53-09-160Z.json` |
| 8 | Yetkili alan adları | `localhost`, `istanbulkutuphane.firebaseapp.com`, `istanbulkutuphane.web.app` | `localhost` hazır. Vercel alan adı Faz 1'de eklenecek |

## Ayrıntılar

### 1–2. Yayındaki kurallar

Tam metinler: `rules-before/firestore.rules`, `rules-before/storage.rules` (yayından birebir).

- Firestore: tek `match /{document=**}` bloğu, `allow read, write: if true`. Yorum: "Tarih kontrolünü kaldırdık,
  artık herkes erişebilir." (Test modunun süre sınırı elle kaldırılmış.)
- Storage: Firebase'in varsayılan test şablonu. Yorumda "30 gün sonra sona erer" yazıyor ama kural `if true`:
  **süresi dolmaz**, açık kalır.

### 3. Authentication

- Etkin sağlayıcılar: `email` (parola), `anonymous`. Çok faktörlü doğrulama kapalı. E-posta numaralandırma
  koruması (`enableImprovedEmailPrivacy`) **açık** ✅.
- Kullanıcılar (e-posta adresleri bu belgeye yazılmadı):
  - 18 anonim kullanıcı, 16 Ara 2025 ile 16 Eyl 2026 arasında oluşturulmuş. Android uygulamasında giriş kodu
    olmadığı için başka bir istemci (eski bir web/AI Studio sürümü?) anonim girişle oluşturmuş olabilir.
  - 1 e-posta/parola kullanıcısı: alan adı `@istanbulkutuphane.internal`, 16 Eyl 2026'da oluşturulmuş, son giriş
    aynı gün. FIREBASE.md'deki önerilen `kitaplik@istanbulkutuphane.app` **değil**.
- Kayıt olma ("kullanıcı oluşturmayı etkinleştir") açık. Kurallar sahip UID'sine kilitlenince zararsız olur,
  yine de FIREBASE.md §4'e göre kapatılmalı.

### 4. Uygulamalar

| Tür | Ad | Kimlik |
|---|---|---|
| Web | istanbulKutuphanesiWeb | `1:81536753328:web:44cf46542239437c936575` |
| Android | Istanbul Kutuphanesi | `com.istanbulkutuphanesi` |
| Android | İstanbul Kütüphanesi | `com.istanbulkutuphane.app` |

Firebase Hosting sitesi `istanbulkutuphane` tanımlı ama yayında içerik yok (404 "Site Not Found").

### 6. Storage içeriği (veri profilinden)

`kapak_gorselleri/` 2.537 nesne (260 MB), `updates/` 3 nesne (82 MB), `logs/` 3 nesne. `kapak_resimleri/`
klasörü artık yok. Bkz. `veri-profili-canli.md` §3, DECISIONS A-15.

## Kullanıcıdan bekleniyor

1. **Plan ve bütçe (madde 5):** Firebase konsolu → sol altta plan adı (Spark/Blaze). Google Cloud → Faturalandırma →
   Bütçeler ve uyarılar: bir bütçe uyarısı var mı?
2. **E-posta/parola hesabı:** `@istanbulkutuphane.internal` alan adlı hesabı sen mi oluşturdun? Ortak parola hesabı
   olarak bu mu kullanılsın (A-02), yoksa Faz 1'de yenisi mi açılsın?
3. **18 anonim kullanıcı:** hangi uygulama oluşturdu (aklına gelen bir istemci var mı)? Faz 1 kuralları anonim
   kullanıcıların erişimini keser.
4. **Açıklamalar, vektörler, konular (A-11):** 2.376 açıklamayı, 768 boyutlu vektörleri ve 22 konuyu hangi araçla
   ürettin? Hâlâ çalışan bir süreç var mı?
