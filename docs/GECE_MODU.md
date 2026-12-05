# GECE_MODU.md — Gözetimsiz Gece Çalışması

Bu dosyayı okuyan Claude Code: **kullanıcı uyuyor.** Sabaha kadar `docs/ROADMAP.md`'deki fazları sırayla
uygulayacaksın. Sorularına kimse cevap vermeyecek. Bu dosyadaki kurallar, ROADMAP promptlarındaki
"bana sor / onayımla / benden iste" adımlarının **yerine geçer**. `CLAUDE.md` §4'teki mutlak kurallar
aynen geçerlidir.

---

## 1. Başlarken (her oturum başında ve her sıkıştırmadan sonra)

1. `docs/raporlar/DURUM.md` varsa oku ve **kaldığın yerden devam et** (oturum kesilmiş olabilir).
   Yoksa oluştur (§6'daki biçimde).
2. `docs/raporlar/SORULAR.md` yoksa oluştur.
3. Hangi fazdaysan o fazın ROADMAP promptunu ve listelediği belgeleri **yeniden oku**.
4. `git status` ve `git branch` ile nerede olduğunu doğrula.

## 2. Sıra

Faz 0 (bitmediyse) → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10. **Faz 11 yapılmaz.**

Her fazı, ROADMAP'teki promptu kullanıcı yapıştırmış gibi uygula. Farklar §3 ve §4'te.

## 3. Gece kuralları

1. **Asla bekleme, asla soru sorma.** "Bana sor" yazan her adımda:
   - Adım geri alınamaz ise, canlı veriyi değiştiriyorsa ya da konsol/hesap işi gerektiriyorsa: **atla**,
     `SORULAR.md`'ye yaz (ne, neden, sabah ne yapılmalı).
   - Diğer durumlarda `DECISIONS.md`'deki varsayılanı ve bu dosyanın §5'ini kullan. Orada da yoksa en
     güvenli ve geri alınabilir seçimi yap, `SORULAR.md`'ye "Varsayım:" diye yaz.
2. **Canlı Firebase'e sadece okuma.** Canlı Firestore veya Storage'a hiçbir yazma yok, testler dahil.
   Kurallar yayınlanmaz (`firebase deploy` yok). Migrasyonlar sadece `--dry-run`. Konsol ayarı yok.
   Yazan her kod yolu (ekleme, düzenleme, çöp kutusu, yükleme, toplu işlem) **emülatörde** (Java varsa
   Firebase Emulator Suite) ya da **fixture veri katmanında** test edilir.
3. **Veri kaynağı katmanı:** `NEXT_PUBLIC_DATA_SOURCE = live | emulator | fixture`.
   - `live`: canlı projeden okuma (`.env.local`'da web config varsa). Yazma çağrıları geliştirmede engellenir ve uyarı verir.
   - `emulator`: Auth + Firestore + Storage emülatörü, `scripts/seed-emulator.mjs` ile `.data/fixtures/books.json` yüklenir.
   - `fixture`: bellek içi sahte kaynak (`.data/fixtures/books.json`), yazmalar bellekte. Java yoksa bununla ilerle.
   - Üretim derlemesinde sadece `live` mümkün olmalı. `fixture`/`emulator` kodu üretim paketine girmesin.
4. **Gizli bilgiler:** `serviceAccountKey.json`'un içeriğini asla okuma ve yazdırma, sadece
   `GOOGLE_APPLICATION_CREDENTIALS` ile scriptlere ver. `.env.local` değerlerini rapora veya commit'e yazma.
   `.claude/settings.local.json`'u commit etme.
5. **Git:** her faz kendi branch'inde, **bir önceki fazın branch'inden** açılır (zincir:
   `faz-0-kurulum → faz-1-firebase → faz-2-iskelet → …`). Branch adlarında "main" geçmesin.
   `main`'e merge ve push **yok**. Faz sonunda: commit → `git push -u origin <branch>`. Push başarısızsa
   yerel commit yeter, `SORULAR.md`'ye yaz.
6. **Engellenen işlem:** izin sistemi veya otomatik mod bir komutu engellerse aynı komutu tekrar deneme,
   başka yoldan dolanmaya çalışma. Atla, `SORULAR.md`'ye yaz, devam et. (Arka arkaya engeller oturumu durdurur.)
7. **Kalite kapısı:** her faz sonunda `npm run typecheck`, `lint`, `test`, `build` geçmeli. Kırıksa düzelt.
   Ortam yüzünden koşamayan testleri (emülatör yok, gerçek cihaz yok) atla ve gerekçesini yaz.
   Derleme kırıkken bir sonraki faza **geçme**. Üç ciddi denemede düzelmiyorsa fazı ⛔ işaretle, sorunu
   yaz ve ancak sonraki faz bundan bağımsızsa devam et. Değilse `SABAH.md`'yi yazıp dur.
8. **Kapsam disiplini:** fazın işini yap, sonraki fazın işine taşma. Belgede olmayan büyük ürün kararı verme.
   Belgede yanlış bulursan düzelt, ama değişikliği faz raporunda "Belgelerden sapmalar" altında açıkça yaz.
9. **Kaynak kullanımı:** gereksiz yere uzun çıktı üretme, büyük dosyaları baştan sona okuma (yedek JSON'u
   gibi). Kullanım limiti dolarsa oturum kendiliğinden bekleyip devam eder. Sen kaldığın yerden sürdür.

## 4. Fazlara göre gece uyarlamaları

| Faz | Gece yapılır | Gece yapılmaz → SORULAR.md / sabah |
|---|---|---|
| 0 | Bitmemiş adımlar | Firebase konsol kontrol listesinde kullanıcı gerektirenler |
| 1 | Yedek (salt okunur), veri kaynağı katmanı, auth kodu, AuthGate, `/giris`, BooksStore, `toBook`, gerçek veriyle katalog (live okuma veya fixture), `firestore.rules`/`storage.rules` + emülatör testleri, **katalog yük ölçümü** (soğuk yükleme MB, belge başına bayt, IndexedDB boyutu → A-12 için) | Web uygulaması kaydı (yoksa), ortak hesap ve UID, A/B kararı, kuralların yayını, Vercel kurulumu, telefondan giriş testi |
| 2 | Tamamı | — |
| 3 | Tüm migrasyon scriptleri + **sadece `--dry-run`** raporları. M5 **yerel modda**: kapakları salt okunur indir, küçük görselleri `.data/thumbs/`'a üret, `coverColor` hesapla, boyut raporu çıkar, **yükleme yok**. A-12 için **M8** (vektörleri `book_vectors/{id}`'ye taşıma) scripti + dry-run | Her `--apply`, M4 yıl düzeltmeleri, M5 yükleme, M7, M8 uygulaması |
| 4 | Tamamı (altın testler `.data/fixtures/books.json` ile) | — |
| 5 | Tamamı (yazmalar emülatör/fixture) | Canlıda düzenleme denemesi |
| 6 | Tamamı (yükleme emülatör veya sahte Storage) | Gerçek telefon testleri → test listesi yaz |
| 7 | Tamamı | Telefona kurulum testi → test listesi yaz, Vercel önizleme |
| 8 | Tamamı (kural değişiklikleri sadece dosyada + emülatör testi) | Kural yayını |
| 9 | §5.3'teki tasarımla. `GEMINI_API_KEY` yoksa sahte model yanıtlarıyla, arayüz ve doğrulama tam | Gerçek anahtar, vektör indeksi oluşturma, gerçek sorularla deneme |
| 10 | Tamamı (Lighthouse yerel üretim derlemesinde) | Gerçek cihaz turu, ekran okuyucu turu (yapabildiğin kadarını yap) |

## 5. Sohbetten gelen kararlar (5 Aralık gece, A-10–A-16 cevapları)

Bunları `DECISIONS.md`'ye işle (K-15…K-19 olarak, "Claude önerisi, geri alınabilir, kullanıcı sabah onaylayacak" notuyla),
ilgili belgeleri ilgili fazda güncelle.

1. **A-10 → K-15:** `categories` = **Konular**: mevcut 22 sabit konu korunur. Katalogda "Konu" faseti
   (çoklu seçim, sayılı), detayda konu çipleri, formda sabit listeden çoklu seçim. Kullanıcının serbest
   **etiketleri** için yeni alan: `tags: string[]`. Raf için `location` (raf belge kimliği). Raf kimliğiyle
   eşleşmeyen eski `location` değerleri ("2 ADET VAR") raf sayılmaz, detayda "Not" olarak gösterilir.
   DATA.md §4–5, PRODUCT.md §5.3–5.5, SEARCH.md §7 buna göre güncellenir.
2. **A-13 → K-16:** Varsayılan arama kümesi: **ad, yazar, yayınevi, raf kodu, etiket, konu adı**. Açıklama
   eşleşmeleri ana sonuçlara karışmaz: listenin altında ayrı, katlanır bir bölüm "Açıklamasında geçenler (N)".
   Böylece "bende var mı?" kesinliği korunur, kapsam kaybolmaz. Altın testler ana kümeyi test eder.
   Açıklama dizini ana dizinden ayrı tutulur (performans).
3. **A-11 + Kâtip → K-17:** Açıklamalar ve `descriptionEmbedding` korunur ve **Kâtip bunları kullanır**.
   ARCHITECTURE.md §9 yeniden yazılır:
   - Önce bu vektörleri neyin ürettiğini bul: Firebase "Vector Search with Firestore" eklentisi olabilir
     (`npx firebase ext:list --project istanbulkutuphane`, giriş gerekiyorsa atla ve sor). Eklenti
     etkinse `books` belgesine her yazmada vektörü yeniden üretiyor olabilir. Bu, M8 taşımasını etkiler, raporla.
   - Hedef akış: soru → sunucu, soruyu **aynı gömme modeliyle** vektöre çevirir → en yakın komşu araması
     (Firestore vektör araması: sunucu, kullanıcının ID belirteciyle Firestore REST `runQuery` + `findNearest`
     çağırır, kurallar bu kullanıcı adına uygulanır. Bu API'nin desteğini belgelerden doğrula) → yerel
     sözcük araması adaylarıyla birleştir → model, adayların **açıklamalarını** okuyarak seçer ve gerekçe yazar.
   - Gerekenler sabaha: vektör indeksi (konsol/CLI), gömme modelinin adı. Gece: sahte uçlarla tam akış ve testler.
   - Vektör araması kurulamazsa ARCHITECTURE.md'deki iki adımlı sözcük akışı yedek olarak kalır.
4. **A-12 → öneri:** vektörlerin `book_vectors/{id}` koleksiyonuna taşınması **önerilir** (katalog yükü
   ~17–24 MB → ~4 MB). Gece: M8 scripti + dry-run + ölçüm. Uygulama sabah kullanıcı onayıyla.
   Taşıma sonrası Kâtip `book_vectors` üzerinde arar. Kurallara `book_vectors` eklenir (sahip okur/yazar).
5. **A-14, A-15, A-16:** `DECISIONS.md`'deki varsayılanlar aynen geçerli.
6. **Açıklama görüntüleme:** açıklamalar Markdown italik (`*…*`) içeriyor. Detayda sadece italik/kalın ve
   paragraf desteklenen güvenli, küçük bir dönüştürücüyle gösterilir (HTML enjeksiyonu yok). Mobilde
   ilk ~6 satır, "Devamını oku" ile açılır.

## 6. Raporlama

- Faz raporu sohbete değil **dosyaya**: `docs/raporlar/faz-N.md` (ROADMAP rapor formatı). Ekran görüntüleri `docs/reference/faz-N/`.
- `docs/raporlar/DURUM.md` her faz başında ve sonunda güncellenir:

```
| Faz | Branch | Durum | Başlangıç | Bitiş | Not |
|---|---|---|---|---|---|
| 0 | faz-0-kurulum | ✅ | 23:10 | 00:20 | |
| 1 | faz-1-firebase | 🟡 kısmen | 00:25 | 02:40 | kurallar yayınlanmadı (sabah) |
```
  Durumlar: ⏳ sürüyor · ✅ tamam · 🟡 kısmen (gerekçeli) · ⛔ engelli (gerekçeli).
- `docs/raporlar/SORULAR.md`: faz faz, numaralı, her madde tek net soru veya sabah işi + varsayılanın.
- CLAUDE.md §8 durum tablosunu güncel tut.

## 7. Bitiş

Faz 10 bittiğinde, ya da yapılabilecek her şey bittiğinde, ya da §3.7 yüzünden durduğunda:
`docs/raporlar/SABAH.md` yaz. Kullanıcı için tek sayfa:
1. Gece ne bitti (faz faz, tek satır), hangi branch'te
2. Sabah ilk 10 dakikada yapılması gerekenler (onaylar, konsol işleri), sırayla
3. Telefonda test etmesi gerekenler (kısa liste)
4. Riskler ve dikkat edilecekler

Son mesajında `GECE ÇALIŞMASI TAMAM` yaz ve `DURUM.md` tablosunu göster.
