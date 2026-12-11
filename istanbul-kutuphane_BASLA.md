# BURADAN BAŞLA — İstanbul Kütüphanesi Web Sitesi (V2)

> Bu dosya, projeyi tek başına ilerleten bir ajan (Claude Duet / Claude Code) için
> **başlangıç noktasıdır.** Her göreve başlamadan önce bu dosyayı baştan sona oku.
> Kalıcı kurallar `CLAUDE.md`'de, ayrıntılar `docs/`'ta. Çelişkide `CLAUDE.md` + `docs/` geçerlidir
> (bkz. §0). Repo kökünde dur; önerilen ad: `BASLA.md`. (`AGENTS.md` adını `next dev` kendisi üretip
> üzerine yazdığı için kullanma.)

---

## 0. Teyit notları (11 Aralık 2026, Faz 1 başında koda bakılarak)

Bu dosyanın ilk sürümündeki `[TEYİT]` noktaları kodla ve Faz 0 belgeleriyle karşılaştırıldı.
Düzeltilenler aşağıdaki bölümlerde işlendi; özet:

| İlk sürümde yazan | Gerçek (kanıt) |
|---|---|
| "Herkese açık site, Kotlin uygulamasıyla canlı senkron, site sadece okur" | `CLAUDE.md` §1 ve `docs/DECISIONS.md` K-01/K-02: site **tek ortak parolalı özel** uygulama, Android uygulamasının **yerini alacak**, ekleme/düzenleme web'de yapılacak. Bu bir yön çelişkisi: **A-17** olarak kullanıcıya soruldu |
| "~2432 kitap (2374'ünde AI açıklaması)" | Canlı profil (5 Ara 2026): **2.539** kitap, gerçek açıklama **2.376**, `descriptionEmbedding` **2.424** (`docs/reference/veri-profili-canli.md`) |
| "21 kategori + Genel" | `categories` dizisinde **22 sabit değer** ("Genel" dahil), 2.428 kitapta dolu |
| "Admin paneli (`/yonetim`) zaten var" | **Yok.** Repoda `/yonetim` rotası hiç olmadı (git geçmişi dahil). Yazma arayüzü Faz 5–6'da gelecek |
| "Firestore güvenlik kuralları sertleştirildi" | **Hayır.** Faz 0 okumasında (5 Ara) Firestore ve Storage `allow read, write: if true` (`docs/reference/firebase-durum.md`). Faz 1'de kurallar repoda hazırlandı, **yayınlanmadı** |
| "Faz 0 bitti, `main`'de" | ✅ Doğru: Faz 0 commit'leri `main`'de (`faz-0-kurulum` branch'i uzakta yok) |
| `npm run scripts:fixture`, `npm run dev` | ✅ Doğru (`package.json`). Fixture scripti servis hesabı ister |
| §7'de "kararları DECISIONS.md'ye A-10–A-16 olarak yaz" | A-10…A-16 başka sorular (veri bulguları). Faz 1 kararları: **A-01** (kilit A/B), **A-02** (ortak hesap), **A-05** (zamanlanmış yedek), **A-17** (yön), **A-18** (video), **A-19** (kural yayını onayı) |

## 1. Proje nedir?

Kullanıcının **kişisel İstanbul kitaplığı** için web uygulaması (`CLAUDE.md` §1): ~2.500 kitaplık fiziksel
koleksiyonun kataloğu. **Orta Çağ İstanbul'u** temalı (Bizans + Osmanlı el yazması, varak altın, deri cilt).

- Aynı Firestore veritabanını (`istanbulkutuphane` projesi, `books` koleksiyonu) kullanır.
- **Erişim:** tek ortak parola ile girilir, giren herkes her şeyi yapabilir (K-02). Herkese açık değildir.
- Android (Kotlin) uygulaması (`istanbul-kutuphane-V2`) emekliye ayrılacak (K-01). Kurallar kilitlenince
  Android ne okuyabilir ne yazabilir (Seçenek A) ya da sadece okur (Seçenek B) — `docs/FIREBASE.md` §6.
- Veri (canlı profil, 5 Ara 2026): **2.539 kitap**, 2.376'sında uzun (yapay zekâ üretimi görünümlü)
  açıklama, 2.424'ünde 768 boyutlu `descriptionEmbedding`, `categories`'te 22 sabit konu.
- Blog ve video: belgelerde (`docs/PRODUCT.md`) yer almıyor → **A-18** açık soru.

> ⚠️ **A-17 (yön çelişkisi):** Bu dosyanın ilk sürümü "herkese açık, salt okunur keşif sitesi" diyordu.
> `CLAUDE.md` ve tüm `docs/` "özel, parolalı, yazan uygulama" diyor. Kullanıcı netleştirene kadar
> `CLAUDE.md`/`docs/` uygulanır.

## 2. Teknoloji

- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript strict
- Firebase JS SDK 12: Auth (e-posta/parola, tek ortak hesap), Firestore (kalıcı önbellek), Storage
- Tailwind CSS v4. Ayrıntı ve bağımlılık listesi: `docs/ARCHITECTURE.md` §2.

## 3. Kurulum ve çalıştırma

1. `.env.local` oluştur (`.env.example`'dan kopyala):
   - `GOOGLE_APPLICATION_CREDENTIALS=C:\Projects\istanbul-kutuphane-V2\scripts\serviceAccountKey.json`
     **(sadece yerel scriptler için; içeriğini OKUMA / loglamaya YAZMA)**
   - Kayıtlı `istanbulKutuphanesiWeb` web uygulamasının config'i → `NEXT_PUBLIC_FIREBASE_*`
     (Firebase konsolu → Proje ayarları → Uygulamalarınız)
   - `NEXT_PUBLIC_LIBRARY_LOGIN_EMAIL` = ortak hesabın e-postası (A-02)
   - `NEXT_PUBLIC_DATA_SOURCE` = `live` (varsayılan) | `emulator` | `fixture` (sadece geliştirme)
2. `npm install`
3. Veri seçenekleri:
   - Canlı veri: yukarıdaki config + `npm run dev`
   - Örnek veri (Firebase'siz): `NEXT_PUBLIC_DATA_SOURCE=fixture` → `npm run dev`, parola `kitaplik`.
     Kaynak: `.data/fixtures/books.json` (`npm run scripts:fixture`, servis hesabı gerekir) yoksa
     `tests/fixtures/books.sample.json` (sentetik)
   - Emülatör: `npm run emulators` + `npm run scripts:seed-emulator` (ortam değişkenleri script başlığında)
4. Komutlar (`package.json`, teyitli): `dev`, `build`, `start`, `typecheck`, `lint`, `test`, `test:e2e`,
   `test:rules` (Java gerekir), `emulators`, `rules:check`, `scripts:backup`, `scripts:profile`,
   `scripts:fixture`, `scripts:seed-emulator`, `scripts:measure-load`.

## 4. Şu anki durum

- Repo: `github.com/mali20055/istanbul-kutuphane-website-V2`. **Faz 0 bitti, `main`'de.**
- Faz branch'leri bir önceki fazın branch'inden açılır (`faz-1-firebase` → `main`'den).
- **Faz 1 kodu hazır** (`faz-1-firebase`): giriş, veri katmanı, kurallar + emülatör testleri.
  Rapor: `docs/raporlar/faz-1.md`. Kurallar **yayınlanmadı**, Vercel kurulmadı.
- Yazma arayüzü (admin/ekleme) **henüz yok**: Faz 5 (düzenleme) ve Faz 6 (ekleme).
- Canlıdaki kurallar Faz 0'da hâlâ herkese açıktı. Sırada: kullanıcı kararları (§7).

## 5. Yol haritası (büyük parçalar)

Tam liste ve promptlar: `docs/ROADMAP.md` (Faz 0–11).

1. **Faz 1 — Firebase güvenliği, giriş, gerçek veri** (kod hazır, kararlar bekliyor).
2. **Anlamsal / embedding arama** — vektörler canlıda zaten var (`descriptionEmbedding`, 768 boyut).
   Kâtip (Faz 9) bunları kullanacak (GECE_MODU.md §5.3, K-17 önerisi). Spec: `istanbul-kutuphane_EMBEDDING_SPEC.md`.
3. **Mekân & raf planı** (Faz 8) — kuşbakışı plan → raf → kitaplar.
4. Blog + video — belgelerde yok, A-18.

## 6. Kritik kurallar — ajan bunlara uymak zorunda

- **Veri uydurma yok.** Kaynak bulunamayan kitapta açıklama uydurma, boş bırak ve boş durumu dürüstçe göster.
  AI üretimi açıklamalar "doğrulanmamış" mantığıyla işaretli kalsın.
- **Canlı veriye toplu yazma:** önce yedek, varsayılan `--dry-run`, rapor JSON'u, `--apply` sadece kullanıcı onayıyla (`CLAUDE.md` §4).
- **Güvenlik kurallarını gevşetme.** Yayın sadece kullanıcı onayıyla.
- `serviceAccountKey.json` ve tüm sırları **asla** commit etme / logla / yanıtta yazma.

## 7. İNSAN GİRDİSİ / KARAR BEKLEYEN — Faz 1 bunlar olmadan tamamlanamaz

> Ajan bunlara tek başına karar vermez. Hepsi `docs/DECISIONS.md` "Açık sorular"da.

- [ ] **A-02 Ortak parola hesabı:** Firebase'de `@istanbulkutuphane.internal` adresli tek e-posta hesabı var
      (16 Eyl 2026). Bu mu kullanılacak, yoksa yenisi (`kitaplik@istanbulkutuphane.app`) mi? UID gerekli.
- [ ] **A-01 Kilit seçeneği:** A (hemen kilitle — Android çalışmaz) ya da B (`books` okuma geçici açık). Öneri: A.
- [ ] **A-19 Güvenlik kurallarını yayınlama onayı** (yedek + `npm run rules:check` sonrası).
- [ ] **A-17 Yön:** özel parolalı uygulama mı (belgeler), herkese açık okuma sitesi mi (bu dosyanın ilk sürümü)?
- [ ] **A-18 Video depolama:** Firebase Storage mı, Cloudflare R2 / Bunny.net mi? (Faz 1'i engellemez.)
- [ ] **A-05** Firestore zamanlanmış yedekleri, **A-12** vektörleri ayrı koleksiyona taşıma.

## 8. SORMADAN YAPMA (önce bana sor)

- `main` dalına push / merge
- Firestore/Storage **güvenlik kurallarını yayınlama** (`firebase deploy`)
- Production'a deploy, Vercel/Firebase konsol ayarı
- Üretim verisine yazma / silme (sadece fixture/örnek veri veya emülatörle çalış)
- Eksik alanları gerçek veriymiş gibi doldurma

Normal akış: faz branch'inde çalış → rapor `docs/raporlar/faz-N.md`'ye → branch'i push et → PR aç → özet gönder.

## 9. Çalışma kuralları (GECE_MODU.md'den)

- Bir hatayı en fazla **1 kez** düzeltmeyi dene; olmazsa `docs/raporlar/HATALAR.md`'ye yaz ve geç.
- Faz başına en fazla 2 ekran görüntüsü.
- Büyük dosyaları baştan sona okuma (yedek JSON'ları gibi).
- Faz bitince raporu ilgili `docs/raporlar/faz-X.md`'ye yaz, branch'i push et ve dur.
