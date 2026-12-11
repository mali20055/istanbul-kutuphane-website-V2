## Faz 1 raporu — Firebase güvenliği, giriş ve gerçek veri katmanı (kod kısmı)

> Ortam: bulut oturumu (11 Aralık 2026). Servis hesabına ve `.env.local`'a erişim **yok**: canlı
> Firebase'e hiç bağlanılmadı. Her şey emülatör ve fixture/örnek veriyle yapıldı ve test edildi.
> Durum: 🟡 **kısmen** — kod hazır, kullanıcı kararları ve konsol işleri bekleniyor (§5).

### 1. Özet

- **Veri katmanı:** Firebase istemcisi (kalıcı önbellekli Firestore), `NEXT_PUBLIC_DATA_SOURCE = live | emulator | fixture`,
  `toBook` (asla hata fırlatmaz, zorlanan alanları sayar), `BooksStore` + `useBooks / useBook / useSyncStatus`.
- **Giriş:** `/giris` (sadece parola, göster/gizle, Türkçe hata mesajları, yanlışta sarsılma), `AuthProvider`,
  `AuthGate`, `(auth)/(app)` rota grupları, çıkışta dinleyici kapatma + `terminate` + `clearIndexedDbPersistence`.
- **Uydurma veri kaldırıldı:** `lib/data.ts`, `lib/types.ts` ve uydurma veriye bağlı tüm eski görünümler silindi.
  Yerine geçici, sade bir gerçek veri katalog ekranı (gerçek kapaklar, basit Türkçe katlamalı arama).
- **Kurallar:** `firestore.rules`, `storage.rules` (FIREBASE.md §5, Seçenek A, `OWNER_UID` yer tutuculu),
  `firebase.json`, `.firebaserc`. Emülatörde **17/17 kural testi** (A ve B varyantı). **Yayınlanmadı.**
- **Belgeler:** BASLA.md ve EMBEDDING_SPEC.md'deki `[TEYİT]` noktaları koda/Faz 0 belgelerine göre düzeltildi;
  DECISIONS.md'ye A-17…A-19 ve K-15…K-18 (onay bekliyor) eklendi.

### 2. Yapılanlar

| Dosya | Ne işe yarıyor |
|---|---|
| `lib/firebase/config.ts` | Web config (`NEXT_PUBLIC_*`), veri kaynağı seçimi (üretimde daima `live`), eksik config listesi |
| `lib/firebase/client.ts` | Tekil `initializeApp`, `persistentLocalCache` + çoklu sekme, emülatör bağlantısı |
| `lib/firebase/auth-ops.ts` | `signInWithEmailAndPassword` + `browserLocalPersistence`, çıkışta önbellek silme. Tembel yüklenir |
| `lib/auth/session.ts`, `fixture-session.ts`, `messages.ts` | Giriş/çıkış/oturum dinleme; fixture oturumu (sadece geliştirme); hata kodu → Türkçe mesaj |
| `lib/auth/AuthProvider.tsx`, `AuthGate.tsx` | Oturum durumu; oturum açılınca `books` dinleyicisini başlatır, kapanınca durdurur; `/giris?sonra=…` yönlendirmesi |
| `lib/books/schema.ts` | `Book` tipi, `toBook`, `coercionReport`, `splitAuthors`, `sizeClassOf`, `toMillis` |
| `lib/books/store.ts` | `useSyncExternalStore` deposu, `docChanges` ile artımlı güncelleme, `onBookChanges` (Faz 4 arama indeksi için) |
| `lib/data-source/*` | Kaynak soyutlaması: Firestore `onSnapshot(includeMetadataChanges)` ve fixture |
| `app/(auth)/giris/*` | Parola ekranı |
| `app/(app)/layout.tsx`, `page.tsx`, `TemporaryCatalog.tsx` | Korunan grup + **geçici** katalog (Faz 2/4'te silinecek) |
| `app/api/dev/fixture/route.ts` | Sadece geliştirme: örnek veriyi verir, üretimde 404 |
| `components/book/Cover.tsx` | `thumbUrl ?? imageUrl`, oran rezervli, `loading="lazy"`, hata/eksikte kapak sanatı |
| `firestore.rules`, `storage.rules`, `firebase.json`, `.firebaserc` | Kurallar (yayınlanmadı) ve emülatör ayarı |
| `tests/rules/*`, `vitest.rules.config.mts` | Kural testleri (`npm run test:rules`) |
| `tests/unit/schema.test.ts`, `books-store.test.ts`, `auth-messages.test.ts` | Birim testleri |
| `tests/fixtures/books.sample.json` | 12 **sentetik** kayıt (canlı verinin biçim tuhaflıklarını taklit eder; gerçek koleksiyon değil) |
| `scripts/rules-check.mjs` | Yayına hazırlık denetimi: `OWNER_UID` yer tutucusu, yedek (≤24 saat), `rules-before/`. Yayın yapmaz |
| `scripts/rules-owner.mjs` | `OWNER_UID` → gerçek UID (sadece yerel dosya) |
| `scripts/seed-emulator.mjs` | Emülatöre örnek veri + ortak hesap; `FIRESTORE_EMULATOR_HOST` yoksa durur |
| `scripts/measure-load.mjs` | A-12 ölçümü: en yeni yerel yedekten belge başına bayt, vektörlü/vektörsüz |
| `scripts/export-fixture.mjs` | Fixture'a `updatedAt`, `isbn`, `hasDescription`, vektör varlığı eklendi (vektörün kendisi değil) |
| `next.config.ts` | `X-Robots-Tag: noindex`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`; `images.unoptimized` |

### 3. Kabul kriterleri

| Kriter (ROADMAP Faz 1) | Durum | Kanıt |
|---|---|---|
| Yedek alındı (`.data/backups/`) | ❌ bu oturumda yapılamaz | Servis hesabı yok. `scripts/backup.mjs` Faz 0'dan hazır; Faz 0 yedeği kullanıcının diskinde (2.626 belge, 51 MB) |
| Konsol: web config, ortak hesap + UID, kayıt olmayı kapat, yetkili alan adı | ❌ kullanıcı işi | §5 |
| `lib/firebase/*`, AuthProvider, AuthGate, rota grupları | ✅ | Kod + e2e (oturumsuz `/` → `/giris`) |
| `/giris`: sadece parola, Türkçe hatalar | ✅ | Fixture modunda yanlış parola → "Parola yanlış.", doğru parola → katalog (390 ve 1440, konsol hatası 0) |
| `toBook` asla hata fırlatmaz, zorlanan alanları sayar | ✅ | `tests/unit/schema.test.ts` (bozuk tipler, null, dizi…) |
| BooksStore, useBooks/useBook/useSyncStatus | ✅ | `tests/unit/books-store.test.ts` (added/modified/removed, çıkışta boşalma) |
| `lib/data.ts` ve uydurma veri kaldırıldı | ✅ | `git rm` (13 dosya) |
| Katalog 2.300+ gerçek kitabı gerçek kapaklarla gösteriyor | ⏳ canlıda doğrulanamadı | Fixture ile çalışıyor; canlı config gelince `npm run dev` ile görülecek |
| Çıkışta önbellek temizliği | ✅ kod / ⏳ canlı | `signOutAndClear` (terminate + clearIndexedDbPersistence); fixture'da çıkış → `/giris` doğrulandı |
| toBook zorlama raporu | 🟡 | Canlı veriyle koşulamadı. Geliştirmede ilk tam senkronda konsola yazılır (`[toBook] … zorlanan alanlar`). Profil verisinden beklenen: `title` (99 baş/son boşluk; temizlik zorlama sayılmaz), `publisher` 26 ("YAYINEVİ BİLGİSİ YOK"), `pages` 1 ("Açıklama Yok"), `year` 11 (0 → null), `description` ≤163 ("AÇIKLAMA YOK"). Kullanıcı yerelde `live` ile açınca kesin sayılar çıkar |
| Kurallar repoda (`OWNER_UID` gerçek UID) | 🟡 | Repoda, yer tutucuyla (UID kullanıcıdan bekleniyor) |
| Emülatör kural testleri | ✅ | `npm run test:rules`: **17/17** (Firestore A + B, Storage). Java bu ortamda vardı |
| A/B sorusu | ✅ soruldu | DECISIONS A-01, §5 |
| Kurallar yayında + anonim REST okuma reddi | ❌ bilerek yapılmadı | SORMADAN YAPMA listesi. A-19 |
| Vercel önizlemesi telefondan | ❌ kullanıcı işi | §5 |
| Kalite kapısı | ✅ | `typecheck` ✓, `lint` ✓, `test` 21/21 ✓, `build` ✓, `test:e2e` 4/4 ✓ (390 + 1440), `test:rules` 17/17 ✓ |
| Fixture/emülatör kodu üretim paketinde yok | ✅ | `.next/static` içinde `api/dev/fixture`, fixture oturum anahtarı, emülatör adresleri aranıp **bulunmadı** |

### 4. Belgelerden sapmalar

1. **Geçici adaptör yerine geçici ekran.** ROADMAP "mevcut arayüzü geçici adaptörle bağla" diyor. Eski görünümler
   uydurma alanlar gösteriyordu (raf kodu, yer numarası, dil, alıntı, "2200+ cilt", uydurma salonlar, sahte Kâtip).
   Bunları gerçek veriyle beslemek `CLAUDE.md` §4 "uydurma yok" kuralını çiğnerdi. Bu yüzden eski görünümler
   silindi (git geçmişinde ve `docs/reference/eski-site/` görüntülerinde duruyor), `BookCoverArt` ve `ByzantineDecor`
   korundu. Yerine `app/(app)/TemporaryCatalog.tsx`. Faz 2 rotaları ve kabuğu baştan kuracağı için kayıp yok.
2. **`toBook` zod'suz.** DATA.md §4 "zod ile" diyor; okuma dönüştürücüsü düz TypeScript ile yazıldı (asla
   fırlatmama garantisi daha net, bağımlılık yok). zod Faz 5 form şemasıyla eklenecek.
3. **`Book` tipi K-15'e göre:** `categories` → `topics` (konular), `tags` → yeni `tags`, `location` ham değer
   (raf eşleşmesi Faz 8'de). DATA.md §4 hâlâ "categories = etiketler" diyor; K-15 onaylanınca DATA.md güncellenir.
   `hasEmbedding` eklendi (vektörün kendisi okunmaz).
4. **Okuyucu `id` alanı yerine daima belge kimliğini kullanır** (alan farklıysa bile). Canlıda fark 0.
5. **Gelecek yıllar (A-14) zorlanmaz:** 2055 gibi değerler olduğu gibi kalır (rozetle gösterilecek).
6. **Ek güvenlik başlıkları:** `X-Content-Type-Options: nosniff`, `Permissions-Policy`'ye `geolocation=()`.
7. **Geçici site ikonu** (`app/icon.svg`): favicon 404'ü konsol hatası üretiyordu. Faz 7 şemse ikonu yerine geçer.
8. **BASLA.md yön çelişkisi** (A-17): BASLA'nın ilk sürümü "herkese açık, salt okunur, `/yonetim` var, kurallar
   sertleştirildi" diyordu. Kodda `/yonetim` hiç yok, Faz 0'da kurallar `if true` idi. BASLA.md düzeltildi,
   yön sorusu açık bırakıldı; bu fazda `CLAUDE.md`/`docs/` uygulandı.
9. **EMBEDDING_SPEC.md:** `aiSummary` → `description`, `embedding` → `descriptionEmbedding` (768 boyut, canlıda
   2.424 belgede zaten var), `enrich-books.js` bu repoda yok. Model adı ve vektör indeksi Faz 9'da teyit edilecek.
10. **Playwright:** `PW_CHROMIUM_PATH` ortam değişkeniyle önceden kurulu Chromium kullanılabiliyor (boşsa davranış aynı).

### 5. Kullanıcıdan beklenenler (net sorular)

1. **A-02 — Ortak hesap:** Firebase'deki mevcut `@istanbulkutuphane.internal` hesabını mı kullanalım, yoksa yeni
   `kitaplik@istanbulkutuphane.app` hesabı mı açalım? Hangisiyse: konsol → Authentication → Kullanıcılar →
   hesabın **UID**'sini kopyalayıp bana ver (parolayı söyleme). Yeni hesapsa parolayı (≥12 karakter) sen belirle.
2. **A-01 — Kilit seçeneği:** A (hemen kilitle; Android tamamen durur) mı, B (`books` okuma geçici herkese açık;
   Android sadece okur) mu? Öneri: **A**.
3. **A-19 — Kural yayını onayı:** UID ve A/B gelince, senin bilgisayarında sırayla:
   `npm run scripts:backup` → `node scripts/rules-owner.mjs <UID>` → `npm run test:rules` → `npm run rules:check` →
   **onayınla** `npx firebase login` + `npx firebase deploy --only firestore:rules,storage`. Sonra anonim REST okuma
   reddini ve girişle okumayı birlikte doğrularız.
4. **A-17 — Yön:** Site özel/parolalı mı (belgeler), herkese açık okuma sitesi mi (BASLA'nın ilk sürümü)?
5. **Konsol işleri (A-02'den sonra):** Authentication → Ayarlar → Kullanıcı işlemleri → "Oluşturmayı (kaydolmayı)
   etkinleştir" kapat; Anonim sağlayıcıyı kapat (18 anonim kullanıcı var; kurallar zaten keser). Yetkili alan adları:
   `localhost` hazır, Vercel alan adı eklenecek.
6. **`.env.local`:** `NEXT_PUBLIC_FIREBASE_*` (kayıtlı `istanbulKutuphanesiWeb` uygulamasından) ve
   `NEXT_PUBLIC_LIBRARY_LOGIN_EMAIL`. Sonra `npm run dev` → giriş → konsoldaki `[toBook]` raporunu bana ilet.
7. **A-12 ölçümü:** yedek alınınca `npm run scripts:measure-load` çıktısını ilet (vektörleri taşıma kararı için).
8. **Vercel:** GitHub'dan içe aktar, ortam değişkenleri (FIREBASE.md §7), üretim branch'i `main`; bu branch'in
   önizlemesi. Adım adım birlikte yaparız.
9. Faz 1'i engellemeyenler: **A-18** (video depolama), **A-05** (zamanlanmış yedek), K-15…K-18 onayı.

### 6. Bilinen sorunlar / teknik borç

- Geçici katalog sanal liste değil (60'lık dilimlerle artımlı çizim); 2.500 kitapta kabul edilebilir, Faz 4'te sanal liste.
- Geçici arama `includes` tabanlı basit katlama; asıl motor Faz 4 (SEARCH.md).
- Renkler hâlâ sabit hex; token'lar Faz 2.
- Vektörler istemciye iniyor (A-12): canlıda soğuk yük ~17–24 MB olabilir. Ölçüm ve karar bekleniyor.
- Emülatör modunda Storage bağlı değil (Faz 6'da yükleme ile).
- `next dev` kökte `AGENTS.md` üretiyor ve `next-env.d.ts`'yi değiştiriyor; commit'e alınmadı.

### 7. Eklenen bağımlılıklar

| Paket | Gerekçe |
|---|---|
| `firebase@12` | ARCHITECTURE.md §2 listesinde (Auth, Firestore, Storage) |
| `@firebase/rules-unit-testing` (dev) | ARCHITECTURE.md §2 listesinde (kural testleri) |

### 8. QUALITY.md öz-puanı (bu fazın etkilediği başlıklar)

| Başlık | Puan | Gerekçe |
|---|---|---|
| Veri güvenliği / güvenlik | 6 | Kurallar yazıldı ve 17 testle doğrulandı ama yayında değil; canlı veri hâlâ herkese açık olabilir |
| Gerçek veri, uydurma yok | 8 | Uydurma veri ve görünümler tamamen kaldırıldı; canlı veriyle doğrulama bekliyor |
| Erişilebilirlik (giriş ekranı) | 7 | Etiketli alan, `aria-live` hata, ≥44px hedefler, görünür odak, azaltılmış hareket; tam tur Faz 10 |
| Performans | 5 | Kalıcı önbellek hazır; vektör yükü (A-12) çözülmeden mobil hedefler riskli |
| Görsel kalite | 3 | Bilerek sade (bu fazın konusu değil) |

### 9. Ekran görüntüleri

- `docs/reference/faz-1/gecici-katalog-390.png`, `gecici-katalog-1440.png` (fixture modu, sentetik veri; koyu tema).

### 10. Branch ve commit'ler

- Branch: `faz-1-firebase` (`main`'den). Push edildi, PR: https://github.com/mali20055/istanbul-kutuphane-website-V2/pull/1. `main`'e merge **yok**.
