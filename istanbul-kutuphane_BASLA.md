# BURADAN BAŞLA — İstanbul Kütüphanesi Web Sitesi (V2)

> Bu dosya, projeyi tek başına ilerleten bir ajan (Claude Duet / Claude Code) için
> **tek doğru kaynaktır.** Her göreve başlamadan önce bu dosyayı baştan sona oku.
> Repo kökünde dur; önerilen ad: `BASLA.md` (veya `AGENTS.md`).

---

## 1. Proje nedir?

Baba için, Kotlin mobil uygulamasıyla **canlı senkron** çalışan, **Bizans /
Konstantinopolis temalı** kitap keşif sitesi. Herkese açık, gerçek bir site.

- Aynı Firestore veritabanını kullanır (Kotlin uygulamasıyla ortak). Baba telefonda
  kitap eklediğinde sitede otomatik görünür. **Site okuma amaçlı; yazma uygulamada
  / admin panelinde.**
- Veri: ~2432 kitap (2374'ünde AI açıklaması var), 21 kategori + "Genel".
- Ek içerik: blog yazıları ve videolar (video depolama kararı ayrı konuşulacak —
  Firebase Storage veya Cloudflare R2 / Bunny.net).

## 2. Teknoloji

- Next.js (App Router) + React + TypeScript
- Backend: Firebase / Firestore (okuma). Admin yazma için Firebase Authentication.
- Tema: koyu tonlar, mozaik/altın vurgular, Bizans atmosferi.

## 3. Kurulum ve çalıştırma

> Kesin komutları repodaki `package.json`, `docs/ROADMAP.md` ve kurulum notundan teyit et.

1. `.env.local` oluştur:
   - `GOOGLE_APPLICATION_CREDENTIALS=C:\Projects\istanbul-kutuphane-V2\scripts\serviceAccountKey.json`
     **(bu dosyanın içeriğini OKUMA / loglamaya YAZMA)**
   - Kayıtlı `istanbulKutuphanesiWeb` web uygulamasının config'ini servis hesabıyla
     **salt okunur** alıp `NEXT_PUBLIC_FIREBASE_*` olarak yaz.
2. `npm install`
3. `npm run scripts:fixture`  (örnek/fixture verisi)
4. Geliştirme: `npm run dev` (teyit et)

## 4. Şu anki durum

- Repo: `github.com/mali20055/istanbul-kutuphane-website-V2`. **Faz 0 bitti, `main`'de.**
- Faz branch'leri bir önceki fazın branch'inden açılır (`faz-1-firebase` → `main`'den).
- Admin paneli (`/yonetim`) zaten var: şifre korumalı, "kitap ekle" + "konum ata".
- Firestore güvenlik kuralları sertleştirildi (okuma herkese açık, yazma sadece admin).
- **Sırada: Faz 1 — Firebase** (`docs/ROADMAP.md`'deki Faz 1 promptu). Branch: `faz-1-firebase`.

## 5. Yol haritası (büyük parçalar)

1. **Faz 1 — Firebase bağlantısı** (şimdi) — bkz. §7 açık kararlar.
2. **Anlamsal / embedding arama** — projenin büyük özelliği. Mimari konuşuldu, **henüz
   inşa edilmedi.** Ayrı spec: `EMBEDDING_SPEC.md`.
3. **Görsel kat planı sayfası** — kuşbakışı harita → bölgeye tıkla → yakınlaşma
   animasyonuyla cepheden raf görünümü → kitap listesi.
4. Blog + video altyapısı (depolama kararı sonrası).

## 6. Kritik kurallar — ajan bunlara uymak zorunda

- **Veri uydurma yok.** ISBN boş; kaynak bulunamayan kitapta açıklama uydurma,
  `[KAYNAK YOK]` bırak. AI üretimi her açıklama "doğrulanmamış" mantığıyla işaretli kalsın.
- **Yazma yetkisi yalnızca admin.** Site tarafı Firestore'u sadece okur. Güvenlik
  kurallarını gevşetme.
- `serviceAccountKey.json` ve tüm sırları **asla** commit etme / logla / yanıtta yazma.

## 7. İNSAN GİRDİSİ / KARAR BEKLEYEN — Faz 1 bunlar olmadan ilerleyemez

> Ajan bunları soramadan tek başına karar vermemeli. **Önce bu kararları ver ve
> `docs/DECISIONS.md`'ye net yaz (A-10–A-16).** `docs/GECE_MODU.md` §5'te taslak
> cevaplar var; onları kesinleştir.

- [ ] **Ortak parola hesabı:** Firebase'de `@istanbulkutuphane.internal` adresli hesap
      var. Bu mu kullanılacak, yoksa yenisi mi açılacak?
- [ ] **Kilit seçeneği:** A (hemen kilitle — eski mobil uygulama çalışmaz) ya da
      B (okuma geçici açık kalır). **Öneri: A.**
- [ ] **Güvenlik kurallarını yayınlama onayı.**
- [ ] **Video depolama:** Firebase Storage mı, Cloudflare R2 / Bunny.net mi? (maliyet).

## 8. SORMADAN YAPMA (önce bana sor)

- `main` dalına push / merge
- Firestore **güvenlik kurallarını yayınlama** (deploy)
- Production'a deploy
- Üretim verisine yazma / silme (sadece fixture/örnek veriyle çalış)
- `[KAYNAK YOK]` / eksik alanları gerçek veriymiş gibi doldurma

Normal akış: `faz-1-firebase` branch'inde çalış → rapor `docs/raporlar/faz-1.md`'ye →
branch'i push et → bana özet gönder.

## 9. Çalışma kuralları (GECE_MODU.md'den)

- Bir hatayı en fazla **1 kez** düzeltmeyi dene; olmazsa `docs/raporlar/HATALAR.md`'ye
  yaz ve geç.
- Faz başına en fazla 2 ekran görüntüsü.
- Büyük dosyaları baştan sona okuma.
- Faz bitince raporu ilgili `docs/raporlar/faz-X.md`'ye yaz, branch'i push et ve dur.
