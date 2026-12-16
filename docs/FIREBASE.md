# FIREBASE.md — Firebase Denetimi, Güvenlik ve Bağlantılar

> Bu denetim kaynak kodu ve Temmuz 2026 yedeği üzerinden yapıldı. Canlı kurallar ve konsol ayarları
> ağ kısıtlaması nedeniyle **doğrulanamadı**. Faz 0 ve Faz 1'de §3'teki kontrol listesi kullanıcıyla
> birlikte konsoldan doğrulanacak.

## 1. Proje

| | |
|---|---|
| Proje kimliği | `istanbulkutuphane` |
| Proje numarası | `81536753328` |
| Storage | `istanbulkutuphane.firebasestorage.app` |
| Kullanılan ürünler | Firestore, Storage. **Authentication kullanılmıyor** (Android'de hiç giriş kodu yok) |
| Web uygulaması kaydı | Bu repoda hiç Firebase yapılandırması yok. Konsolda bir Web uygulaması kayıtlı mı bilinmiyor |
| Plan | Bucket adı `.firebasestorage.app` ile bitiyor: bu biçim 30 Ekim 2024'ten sonra oluşturulan bucket'larda kullanılıyor ve **Blaze (kullandıkça öde)** planı gerektiriyor. Yani proje büyük ihtimalle Blaze'de |

Bu web sitesi **şu an Firebase'e hiç bağlı değil**. Gösterdiği 15 kitap `lib/data.ts`'ye gömülü uydurma veridir.

## 2. Bulgular

| # | Önem | Bulgu | Etki | Çözüm |
|---|---|---|---|---|
| K1 | **Kritik** | Android uygulaması kimlik doğrulama olmadan Firestore'a yazıyor ve siliyor, Storage'a yüklüyor. Bu ancak kurallar herkese açıksa (`allow read, write: if true` veya süreli test modu) çalışır | API anahtarı APK'nın içinde zaten açık. Anahtarı bulan herkes 2.317 kaydı okuyabilir, değiştirebilir, **silebilir**. Web sitesi yayınlanınca anahtar daha da görünür olur | Faz 1: tek parolalı Auth + sahip UID'sine kilitli kurallar (§4–5) |
| Y1 | Yüksek | Web uygulaması kaydı/yapılandırması yok | Site gerçek veriye bağlanamıyor | Faz 1: konsolda Web uygulaması ekle, config'i `.env.local`'a koy |
| Y2 | Yüksek | Yedekleme düzenli değil (tek manuel yedek: 24 Temmuz 2026) | Hata veya kötü niyetli silmede veri kaybı | Faz 1: `scripts/backup.mjs`. Öneri: Firestore zamanlanmış yedekleri (§8) |
| O1 | Orta | Kapak URL'leri 3 farklı biçimde. `storage.googleapis.com/...` biçimi bucket nesnelerinin **genel okunur** olmasını gerektiriyor | Kapaklar herkese açık (kapaklar hassas değil, kabul edilebilir). Ama Storage kuralları bu URL'leri korumaz | Bilinçli karar: kapaklar genel okunur kalsın (`DECISIONS.md` K-07). Yeni yüklemeler token'lı URL ile |
| O2 | Orta | 141 kitabın kapağı Storage'da yok (`coverSyncStatus=failed`). 3 görsel iki klasörde birden var | Katalogda boş kapaklar | "Kapak eksik" filtresi + M6 CSV (`DATA.md` §7) |
| O3 | Orta | 143 belgede `id` alanı yok. 2.174 eski kayıtta `createdAt` yok, hiçbirinde `updatedAt` yok | "Son eklenen" sıralaması eski kayıtlar için çalışmaz | M2 migrasyonu. Okuyucu `doc.id` kullanır. Sıralamada tarihsiz kayıtlar sona |
| O4 | Orta | `debug_logs` koleksiyonu (Android hata günlükleri Firestore'a yazılıyor) | Gereksiz okuma/yazma, olası kişisel veri | Android kapanınca yedekle + temizle (M7) |
| D1 | Düşük | `serviceAccountKey.json` diskte duruyor (`istanbul-kutuphane-V2/scripts/`). `.gitignore`'da, commit'lenmemiş: iyi | Disk sızıntısında tam yetki | Taşıma yok. Scriptler `GOOGLE_APPLICATION_CREDENTIALS` ile kullanır. İstenirse anahtar yenilenir |
| D2 | Düşük | Public `mali20055/KutuphaneApp` reposunda `my-upload-key.keystore` (Android imza anahtarı) ve `.env` (Supabase anahtarları) commit'li | Başka proje, ama anahtarlar herkese açık | Repoyu private yap. Keystore kullanılıyorsa yenile. Supabase projesi kullanılmıyorsa sil |
| D3 | Düşük | Public `KutuphaneApp_V2` reposunda `google-services.json` (proje `kitaplikapp-fa529`) | Android config'leri yarı-herkese açıktır, düşük risk | İsteğe bağlı: repoyu private yap |

## 3. Konsol kontrol listesi (Faz 0–1, kullanıcıyla birlikte)

Claude Code kullanıcıdan şunları ister ve sonuçları `docs/reference/firebase-durum.md`'ye yazar.
Ekran görüntüsü veya metin olarak:

1. **Firestore → Kurallar**: mevcut kuralların tam metni → `docs/reference/rules-before/firestore.rules`
2. **Storage → Kurallar**: tam metin → `docs/reference/rules-before/storage.rules`
3. **Authentication**: etkin mi, hangi sağlayıcılar açık, kayıtlı kullanıcı var mı
4. **Proje ayarları → Genel → Uygulamalarınız**: Web uygulaması var mı (yoksa Faz 1'de eklenecek)
5. **Kullanım ve faturalandırma**: plan (Spark/Blaze), bütçe uyarısı var mı
6. **Storage → bucket konumu** (bölge): US-CENTRAL1/US-EAST1/US-WEST1 değilse ücretsiz katman yok
7. **Firestore → Yedeklemeler / PITR** durumu
8. **Authentication → Ayarlar → Yetkili alan adları**: `localhost` + Vercel alan adı eklenecek

## 4. Kimlik doğrulama: tek ortak parola

Gereksinim: siteye bir parolayla girilir, giren herkes her şeyi yapar, kayıt ol yok.

**Tasarım:** Firebase Authentication **E-posta/Parola** sağlayıcısı ile **tek bir ortak hesap**.
- Hesap e-postası sabit ve gerçek olması gerekmez: örn. `kitaplik@istanbulkutuphane.app`. Kullanıcı
  e-postayı hiç görmez. Uygulama `NEXT_PUBLIC_LIBRARY_LOGIN_EMAIL` ile bilir.
- Kullanıcı arayüzünde **sadece parola alanı** var. `signInWithEmailAndPassword(auth, EMAIL, parola)`.
- Parolayı Firebase doğrular (istemcide sahte kontrol yok). Kaba kuvvete karşı Firebase'in yerleşik
  hız sınırlaması var (`auth/too-many-requests` → "Çok fazla deneme. Birkaç dakika sonra tekrar dene.").
- Parola en az 12 karakter, kullanıcı belirler. Hesabı Faz 1'de kullanıcı konsoldan oluşturur
  (Authentication → Kullanıcılar → Kullanıcı ekle) ve **UID**'yi Claude Code'a verir.
- Oturum kalıcı (`browserLocalPersistence`). Çıkış: Ayarlar.
- Parola değiştirme: Ayarlar → eski parolayla yeniden doğrula → `updatePassword`. Firebase parola
  değişince yenileme belirteçlerini iptal eder: diğer cihazlar en geç ~1 saat içinde çıkış yapar.
- **Kayıt olmayı kapat:** Authentication → Ayarlar → Kullanıcı işlemleri → "Oluşturmayı (kaydolmayı)
  etkinleştir" işaretini kaldır. "E-posta numaralandırma koruması" açık kalsın.
  (Kapatılmasa bile kurallar sadece sahip UID'sine izin verdiği için başka hesaplar hiçbir şey göremez.)

Neden bu tasarım? Veri istemciden doğrudan Firestore'a gidiyor. Gerçek güvenlik **Firestore/Storage
kurallarında** olmalı. Bir Next.js middleware parolası Firestore'u korumaz. Firebase Auth + kurallar
korur.

## 5. Güvenlik kuralları (taslak; Faz 1'de `firestore.rules` ve `storage.rules` olarak repoya)

> **12 Ara 2026, K-26:** Site herkese açık. Repodaki `firestore.rules` geçerli kaynaktır: `books_public`, `halls`, `shelves`, `book_vectors` herkese okunur (yazma sahibe), `books` ve `books_trash` yalnız sahibe. Aşağıdaki taslak tarihçe olarak duruyor.
>
> **16 Ara 2026:** `wishlist` (aranan kitaplar, K-47) eklendi: **yalnız sahip** okur, yazar, siler; `validWish()` ad zorunlu, alan boyları sınırlı. Emülatör testi `tests/rules/` altında. **Yayın kullanıcıda**: kural yayınlanmadan panelde *Aranan kitaplar* “izin yok” der, tam yedekte `wishlist` “okunamadı” olarak işaretlenir; başka hiçbir şey etkilenmez.
>
> **Ziyaretçi kataloğu (K-51):** `/api/katalog` sunucusu `books_public`, `halls`, `shelves`'i Firestore REST ile **kimliksiz** okur. Bu, yukarıdaki “herkese okunur” kurallarının doğal sonucu; kural değişikliği gerekmez. Sunucuda servis hesabı yok. Yayın: `npm run rules:check` → `firebase deploy --only firestore:rules`.

`OWNER_UID` Faz 1'de gerçek UID ile değiştirilir.

```
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isOwner() {
      return request.auth != null && request.auth.uid == 'OWNER_UID';
    }
    function validBook() {
      let d = request.resource.data;
      return d.title is string && d.title.size() > 0 && d.title.size() <= 500;
    }

    match /books/{bookId} {
      allow read: if isOwner();
      allow create, update: if isOwner() && validBook();
      allow delete: if isOwner();
    }
    match /books_trash/{bookId} { allow read, write: if isOwner(); }
    match /halls/{id}          { allow read, write: if isOwner(); }
    match /shelves/{id}        { allow read, write: if isOwner(); }

    // Geri kalan her şey kapalı (debug_logs dahil)
    match /{document=**} { allow read, write: if false; }
  }
}
```

```
// storage.rules
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    function isOwner() {
      return request.auth != null && request.auth.uid == 'OWNER_UID';
    }
    function validImage() {
      return request.resource.size < 8 * 1024 * 1024
          && request.resource.contentType.matches('image/(jpeg|webp|png)');
    }

    match /kapak_gorselleri/{file} {
      allow read: if true;                       // kapaklar genel okunur (DECISIONS K-07)
      allow create, update: if isOwner() && validImage();
      allow delete: if isOwner();
    }
    match /kapak_kucuk/{file} {
      allow read: if true;
      allow create, update: if isOwner() && validImage();
      allow delete: if isOwner();
    }
    match /kapak_resimleri/{file} {              // eski klasör: sadece okunur
      allow read: if true;
      allow write: if false;
    }
    match /{allPaths=**} { allow read, write: if false; }
  }
}
```

**Kural testleri:** Java kuruluysa Firebase Emulator + `@firebase/rules-unit-testing` ile
`tests/rules/` altında: sahibin okuyup yazabildiği, anonim ve başka UID'nin hiçbir şey yapamadığı,
`books` silmenin sadece sahibe açık olduğu testleri. Java yoksa raporda belirt, kullanıcı karar verir.

**Yayınlama:** `firebase.json` + `.firebaserc` (`istanbulkutuphane`) repoya eklenir.
`npx firebase login` (kullanıcı tarayıcıda onaylar) → `npx firebase deploy --only firestore:rules,storage`.
Yayınlamadan önce: yedek alınmış olmalı ve mevcut kurallar `docs/reference/rules-before/`'a kaydedilmiş olmalı.

## 6. Android uygulamasının emekliye ayrılması

Kurallar sahip UID'sine kilitlendiği anda Android uygulaması **ne okuyabilir ne yazabilir** (giriş
kodu yok). Bu istenen sonuç, ama zamanlaması kullanıcının kararı. Faz 1'de kullanıcıya sorulacak:

- **Seçenek A — Hemen kilitle (önerilen):** Faz 1 sonunda kurallar yayınlanır, Android uygulaması o
  an çalışmaz. Web'de Faz 1 sonunda giriş + katalog listesi (basit arama) zaten olur. Kitap ekleme Faz 6'ya
  kadar beklenir veya konsoldan yapılır.
- **Seçenek B — Geçiş modu:** Faz 1'de `books` okuma herkese açık kalır (`allow read: if true`),
  yazma sahibe kilitlenir. Android sadece okuyabilir (arama/listeleme çalışır, ekleme çalışmaz).
  Faz 6 (web'de ekleme) bitince okuma da kilitlenir. Risk: o haftalarda fiyat/değer bilgisi herkese
  açık kalır (bugün de açık). Silme/değiştirme riski kapanır.

Her iki seçenekte de **yazma ve silme Faz 1'de kapanır**. Asıl risk bu.

Android kapandıktan sonra: telefondan uygulama kaldırılır, `debug_logs` temizlenir (M7), Android
paket kayıtları konsolda kalabilir (zararsız).

## 7. Ortam değişkenleri

`.env.local` (git'e girmez) ve Vercel → Project → Settings → Environment Variables:

| Değişken | Nerede | Not |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | istemci | Web uygulaması config'inden |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | istemci | `istanbulkutuphane.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | istemci | `istanbulkutuphane` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | istemci | `istanbulkutuphane.firebasestorage.app` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | istemci | `81536753328` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | istemci | Web uygulaması config'inden |
| `NEXT_PUBLIC_LIBRARY_LOGIN_EMAIL` | istemci | Ortak hesabın e-postası |
| `LIBRARY_OWNER_UID` | sunucu | Kâtip API'si belirteç doğrulamasında UID kontrolü |
| `GEMINI_API_KEY` | **sadece sunucu** | Kâtip. Asla `NEXT_PUBLIC_` değil |
| `GEMINI_MODEL` | sunucu | Güncel hızlı Gemini modeli, Faz 9'da Google'ın belgelerinden doğrulanır |
| `GEMINI_KUNYE_MODEL` | sunucu | İsteğe bağlı. Fotoğrafla sayım ve “Künyeden doldur” için künye okuma modeli; boşsa `GEMINI_MODEL` (K-46, A-29) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | **sadece sunucu** | İsteğe bağlı. Kâtip ziyaretçi sayacı sunucu örnekleri arasında paylaşılsın diye (K-44, A-27). Vercel KV adları (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) da okunur. Boşsa bellekteki sayaç |
| `GOOGLE_APPLICATION_CREDENTIALS` | sadece yerel scriptler | Servis hesabı JSON yolu |

`.env.example` bu listeyle güncellenir (değerler boş).

## 8. Maliyet notları

- **Firestore okumaları:** katalog `books` koleksiyonunu tek dinleyiciyle (`onSnapshot`) yükler. Soğuk
  açılışta ~2.300 okuma. Kalıcı önbellek (`persistentLocalCache`) sayesinde sonraki açılışlarda
  sadece değişen belgeler okunur. Dinleyici 30 dakikadan uzun kopuk kaldıysa tam okuma yeniden faturalanabilir.
  Günlük ücretsiz kota 50.000 okuma: birkaç kullanıcı için rahat.
- **Storage indirme:** tam kapaklar (~150–300 KB) yerine katalogda küçük görseller (~20–40 KB) →
  bant genişliği ~8 kat azalır. Bucket ABD'nin ücretsiz katman bölgelerinde değilse indirme ücretlidir (§3.6).
- **Bütçe uyarısı:** Google Cloud Billing → Bütçeler → örn. aylık $5 uyarısı kurulması önerilir (kullanıcı yapar).
- **Gemini:** Kâtip isteği başına birkaç bin token. Kişisel kullanımda aylık maliyet ihmal edilebilir,
  yine de API anahtarına kota sınırı konması önerilir.
- **Ziyaretçi kataloğu (K-51):** ziyaretçi artık Firestore'a bağlanmıyor; okumayı `/api/katalog` yapar. CDN'de
  kopya tazeyken (60 sn) Firestore'a hiç gidilmez; süre dolunca gelen ilk istek arka planda bir kez okur:
  16 `books_public` parçası + salon sayısı + raf sayısı kadar belge. Yani okuma sayısı ziyaretçi sayısına değil
  dakikaya bağlı: bölge başına dakikada en çok bir yenileme. Önceden her ziyaretçi aynı belgeleri kendisi okuyordu.
  Sahip değişmedi (gerçek zamanlı dinleyici, kalıcı önbellek).
- **Künye okuma (K-46):** fotoğraf başına bir Gemini isteği (görsel + kısa yapılandırılmış çıktı). Saatte en çok
  600 istek (yalnız sahip). Bir rafta 30–60 fotoğraf.
- **Zamanlanmış Firestore yedekleri:** depolama başına küçük ücret. Kullanıcı onayıyla açılır (A-05).
  Panel → *Tam yedek* altında adım adım tarif var; komut satırından:
  `gcloud firestore backups schedules create --database='(default)' --recurrence=weekly --day-of-week=SUN --retention=14w`
  (günlük yedek en çok 7 gün, haftalık en çok 14 hafta saklanır; kapakları kapsamaz.
  Kaynak: https://firebase.google.com/docs/firestore/backups)
