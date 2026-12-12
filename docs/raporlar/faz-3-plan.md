# Faz 3 — veri temizliği script'leri: plan (11 Ara 2026)

Kullanıcı isteğiyle "planla, not et, gece yap" olarak ayrıldı. Ortak kurallar (CLAUDE.md §4, DATA.md §7):
varsayılan **deneme**, `--apply` sadece kullanıcı onayıyla, taze yedek (≤ 24 saat) şart, her çalışmada
`.data/reports/<isim>-<zaman>.json`, idempotent, yazmalar alan bazında `update` (bilinmeyen alanlara dokunmaz),
`books` üzerinde silme yok. Ortak yardımcılar: `scripts/lib/safety.mjs`, saf karar mantığı:
`scripts/lib/cleanup-core.mjs` (birim testli).

## Kullanıcıdan beklenen (vektör taşıma, prob eşleşti: K-24)
1. `.env.local`'a ekle:
   ```
   KATIP_EMBED_MODEL=gemini-embedding-001
   KATIP_EMBED_DOC_TASK=RETRIEVAL_DOCUMENT
   KATIP_EMBED_QUERY_TASK=RETRIEVAL_QUERY
   KATIP_EMBED_TEXT=aciklama
   ```
2. `npm run scripts:backup` → `npm run scripts:migrate-vectors -- --apply` → `npm run scripts:migrate-vectors -- --verify`
3. `npx firebase deploy --only firestore:indexes` (silme sorusu gelirse **N**)
4. `npm run scripts:embed-books` (deneme: vektörsüz 137 kitabın maliyeti), onaylarsan `-- --apply`
5. Merge sonrası Vercel'e `GEMINI_MODEL` ve `KATIP_EMBED_*` değişkenleri
6. `strip-book-vectors` en son, ayrı onayla (katalog yükü 26,8 MB → 4,2 MB)

## Script'ler
| Kod | Script | Ne yapar | Yazma |
|---|---|---|---|
| M1–M3 | `clean-books.mjs` | title/author/publisher/size: trim + tek boşluk (BÜYÜK HARF'e dokunmaz); eksik `id` → belge kimliği (farklıysa sadece rapor); `pages` metin → sayı/null; description "AÇIKLAMA YOK" → "". Serbest metinli `location` ("2 ADET VAR") sadece raporlanır | `BulkWriter.update` + `lastUpdateTime` önkoşulu (okuma ile yazma arasında değişen belge atlanır). Rapor her değişikliğin eski değerini tutar (geri alma kaydı). `updatedAt` değiştirilmez (sıralama kirlenmesin) |
| M4 | `future-years.mjs` | yıl > bu yıl (6 kitap, ör. 2055/5026) listesi; 0 yıllılar (11) bilgi | Sadece `--apply --set=ID:1955` ile verilen kimlikler, ve sadece hâlâ hatalı yıldaysa |
| M5 | `make-thumbs.mjs` | imageUrl → Storage nesnesi → sharp ile 480px WebP q80 → `kapak_kucuk/{id}.webp` (token'lı URL, `sourceGeneration` metadata'sı) → `thumbUrl`, `coverPath`, `coverColor` (web ile aynı renk formülü) | Bucket tek seferde listelenir; kapağı olmayan atlanır/sayılır; kaldığı yerden devam; eşzamanlılık 8; `--limit=20` denemesi yerelde `.data/thumbs-sample/`'a yazar ve boyut karşılaştırır (hiçbir şey yüklemez) |
| M6 | `missing-covers.mjs` | `.data/reports/kapak-eksik.csv` (UTF-8 BOM, `;`, CRLF): id; ad; yazar; yayınevi; yıl; neden; imageUrl | Yazmaz (yedek + salt okunur bucket listesi) |
| M7 | — | `debug_logs` yedek + temizlik | Android kapandıktan sonra, onayla |

Test: Firestore + Storage emülatöründe deneme → uygula → tekrar (idempotent) → bilinmeyen alanlar korunuyor mu.

## Durum (11–12 Ara 2026 gecesi)
M1–M6 yazıldı, emülatörde denendi (canlıya **hiçbir şey yazılmadı**). Kasıtlı bozuk 7 kitaplık tohum:

| Script | Deneme | Uygula | Tekrar (idempotent) | Korunanlar |
|---|---|---|---|---|
| `clean-books` | 3 kitap / 6 değişiklik | 3 yazıldı | 0 değişecek | bilinmeyen alan (`android_alani`), `updatedAt`, farklı `id`, serbest raf metni, gerçek açıklamanın iç boşlukları |
| `future-years` | 2 gelecek yıl listelendi | yalnız `--set` verilenler; hatası düzelmiş olan atlandı; 2099 reddedildi | — | diğer kitaplar |
| `make-thumbs` | karar sayıları | 4 küçük kapak + `thumbUrl`/`coverPath` (`coverColor` yalnız boşsa) | 4 güncel; kaynak kapak değişince 1 "yenile" | kullanıcının kapak rengi |
| `missing-covers` | CSV: BOM, `;`, CRLF; boş / başka site / depoda yok | yazmaz | — | — |

Emülatörde denemek için: `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199`
tanımlıyken script'ler demo projesine bağlanır, servis hesabını hiç kullanmaz, yedek şartını atlar.

**Kullanıcının canlıda sırası** (her biri önce deneme, raporu oku, sonra `-- --apply`):
`scripts:backup` → `scripts:clean-books` → `scripts:future-years` (listeyi bana göster, doğru yılları birlikte
belirleyelim) → `scripts:make-thumbs -- --limit=20` (örneklere bak) → `scripts:make-thumbs` → `scripts:missing-covers`.
