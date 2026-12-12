# Gece çalışması raporu (11–12 Aralık 2026): arayüz, arama, Kâtip, yazma akışları, Faz 3 script'leri

> Branch: `claude/admiring-euler-bkzlsx` (`faz-3-veri` üzerine). **`main`'e dokunulmadı, production'a deploy
> edilmedi, canlı Firebase'e hiçbir şey yazılmadı ya da okunmadı.** Bütün denemeler sentetik deneme
> kitaplığıyla (2.480 uydurma kitap, yalnız geliştirmede) ve Firebase emülatörüyle yapıldı.

## 1. Özet

- **Arayüz:** giriş kapısı (WebGL ebru zemin, harf harf mürekkep başlık, varak ışığı, girişten sonra bir kez
  kapı ve mühür töreni). Yeni ana sayfa (anlık arama, İstanbul silueti, ahşap raf, on yıllar grafiği,
  sayaçlar). Her yerden açılan **Bul penceresi (Ctrl+K)**. Kitap detayında sürüklenip çevrilebilen **3B cilt**
  ve kapağın renginden ortam ışığı. Kartta eğim ve kapaktan detaya görünüm geçişi. Boş cilt biçiminde kapak
  bırakma alanı. Mekân'da raf sırtlı kutucuklar.
- **Arama (kitap varsa mutlaka çıksın):** Türkçe ek atma ("yalılarıyla" → yalı). Bitişik/ayrı yazım
  ("sultan ahmet" ↔ "sultanahmet"). Kesme işareti ("istanbul'un"). Roma ↔ Arap rakamı ("XIX" ↔ "19").
  ISBN ve yıl ile arama.
- **Kâtip:** geçici Gemini hatalarında yeniden dener. Akış yarıda koparsa gelen öneriler kaybolmaz. Devam
  soruları ("bunlardan 1950 öncesi olanlar"). Sohbet kitaba gidip dönünce korunur. Yeni ekran. Detayda
  "Benzerleri" düğmesi.
- **Ekle / düzenle / sil:** çift kaydı önleyen kilit. Düzenlemede başka cihazdan gelen değişiklik ezilmez.
  Geri yükleme ve kalıcı silme güvenli. Gelecek yıl reddedilir. Hepsi uçtan uca denendi.
- **Faz 3 script'leri (M1–M6):** yazıldı ve emülatörde denendi. Canlıda çalıştırmak sende
  (`docs/raporlar/faz-3-plan.md`).
- Gece bulunan iki eski hata da düzeltildi:
  - Uygulama ilk açılışta kendiliğinden yenileniyordu (PWA). Giriş ekranında yazılan parola siliniyordu.
  - Detay sayfasında ortam ışığı fazla koyuydu. Açık temada başlık okunmuyordu.

## 2. Yapılanlar (önemli dosyalar)

| Alan | Dosyalar | Ne işe yarar |
|---|---|---|
| Sahne | `app/styles/atmosphere.css`, `lib/motion/index.ts` | Kâğıt dokusu, kandil ışığı, imza anların CSS'i, hareket token'ları; azaltılmış harekette hepsi sade |
| Giriş | `components/gate/Ebru.tsx`, `GateReveal.tsx`, `app/(auth)/giris/LoginForm.tsx`, `components/ui/InkText.tsx` | Ebru: yarım çözünürlük, 30 fps, sekme gizliyken durur, zayıf cihazda ve azaltılmış harekette tek kare. Kapı töreni oturumda bir kez |
| Ana sayfa | `components/home/*`, `components/ornament/SkylineGrand.tsx`, `components/ui/Odometer.tsx` | "Bu kitap bende var mı?" anlık arama, rastgele kitap, on yıllar grafiği, sayaçlar |
| Bul | `components/search/Finder.tsx`, `FinderResults.tsx`, `lib/search/useQuickSearch.ts` | Ctrl+K / `/` ile her ekrandan arama |
| Detay | `components/detail/BookDetail.tsx`, `components/book/Book3D.tsx`, `components/ui/DisplayText.tsx` | 3B cilt, yer fişi, künye, "Benzerleri" |
| Katalog | `components/book/BookCard.tsx` | Eğim, varak parıltısı, görünüm geçişi |
| Ekleme | `components/form/CoverPicker.tsx`, `BookForm.tsx` | Boş cilt bırakma alanı, çift kayıt kilidi, anlık görüntüye göre fark |
| Mekân | `components/mekan/Mekan.tsx` | Raf kutucuğunda kitap sırtları (kapak renginden), kandil ışığı |
| Arama | `lib/search/stem.ts`, `tokenize.ts`, `engine.ts`, `docs/SEARCH.md` §4.4 | Geri çağırma genişletmeleri |
| Ad görüntüsü | `lib/format/title.ts` | "PHILIP MANSEL" → "Philip Mansel" (önceden "Phılıp"), "The City of …" |
| Kâtip | `lib/server/gemini.ts`, `app/api/katip/*`, `lib/katip/client.ts`, `components/katip/Katip.tsx` | Yeniden deneme, zaman aşımı, bozuk JSON'a dayanıklılık, devam sorusu, kalıcı sohbet |
| Yazma | `lib/books/mutations.ts`, `formSchema.ts`, `components/ui/Dialog.tsx`, `lib/format/number.ts` | Güvenli geri yükleme/kalıcı silme, `alertdialog`, ₺1.250,50 |
| PWA | `components/pwa/PwaClient.tsx` | İlk ziyarette gereksiz yeniden yükleme yok |
| Faz 3 | `scripts/clean-books.mjs`, `future-years.mjs`, `make-thumbs.mjs`, `missing-covers.mjs`, `scripts/lib/*` | Deneme varsayılan, yedek şartı, emülatör kipi |
| Geliştirme | `scripts/dev/demo-library.mjs`, `app/api/dev/*` | Sentetik deneme kitaplığı. **Üretimde 404**, gerçek veriye karışmaz |

## 3. Kabul kriterleri (gece listesi)

| Madde | Durum | Kanıt |
|---|---|---|
| Önce yedek, her şey geri alınabilir | ✅ | `main` = `89dcbde`, `faz-3-veri` = `3cbb56a` dokunulmadı. Gecenin bütün işi tek branch'te. Geri dönmek = PR'ı birleştirmemek. (Yerel `yedek-*` etiketleri GitHub'a gönderilemedi, oturum ağı etiket göndermeye izin vermiyor. Branch'ler yeterli.) |
| Firebase verisine dokunulmadı | ✅ | Canlıya bağlanan hiçbir komut çalıştırılmadı. Script'ler yalnız emülatörde (`demo-istanbulkutuphane`) |
| Arama: kitap varsa çıkar | ✅ | `tests/search/recall.test.ts` (ek, birleşik yazım, kesme, tire, Roma, ISBN, yıl; "evliya" "evlilik"i getirmez). 2.480 kitapta sorgu p95 ≈ 2 ms. ⚠️ İlk sorgu ≈ 140 ms (bkz. §6) |
| Altın testler gerçek veriyle | ⏳ | 25 test, gerçek fixture (`npm run scripts:fixture`) olmadan atlanıyor |
| Kâtip hatasız | ✅ (sahte API ile) | `tests/unit/katip-server.test.ts` (9). Ekran sahte API ile denendi: boş durum, cevap, devam sorusu, gezinti sonrası korunma, servis kapalıyken yerel sonuçlar |
| Ekle/düzenle/sil hatasız | ✅ | Uçtan uca (örnek veri): gelecek yıl reddi, çift Ctrl+Enter tek kayıt, fiyat/yıl görünümü, katalogda bulma, düzenleme, çöp kutusu, geri yükleme, kalıcı silme. Konsol hatası yok. `tests/unit/mutations.test.ts` |
| Faz 3 script'leri güvenli | ✅ | Emülatör tablosu: `docs/raporlar/faz-3-plan.md` "Durum" (tekrar çalıştırınca 0 değişiklik, bilinmeyen alanlar korunur) |
| 390 / 1440, koyu / açık | ✅ | `docs/reference/gece/*.webp`. Açık temada bütün ekranlar elle bakıldı |
| Azaltılmış hareket | ✅ | Giriş, ana sayfa, detay `reducedMotion: 'reduce'` ile: içerik görünür, ebru tek kare, 3B cilt düz |
| `typecheck` / `lint` / `test` / `build` | ✅ | 136 geçti, 25 atlandı (altın testler). Derleme temiz |
| `test:e2e` (390 + 1440) | ✅ | 4/4, üç kez üst üste. Duman testi yeni "Kapıyı aç" düğmesine uyarlandı |

## 4. Belgelerden sapmalar

- **GSAP kullanılmadı** (MOTION.md GSAP öneriyor). Bütün imza anlar CSS (`@keyframes`, görünüm geçişleri) ve
  Motion ile yapıldı. Ek paket yok, ana pakete ~25 KB eklenmedi. Sonuç ekranda aynı. → `DECISIONS.md` A-23.
- **Kâtip saatlik istek sınırı 40 → 150** (`lib/server/auth.ts`). Ortak parola tek kullanıcı demek ve devam
  soruları iki istek tüketiyor. 40 sınırı bir akşam oturumunda doluyordu. → A-24.
- **Script'lere emülatör kipi** eklendi. `FIRESTORE_EMULATOR_HOST` tanımlıysa demo projeye bağlanır ve
  servis hesabını kullanmaz. Canlı davranış değişmedi (yedek şartı, deneme varsayılanı aynı).
- SEARCH.md'ye §4.4 "Geri çağırma genişletmeleri" eklendi (yeni davranışın belgesi).

## 5. Senden beklenenler

1. **Önizlemeye bak.** PR'daki Vercel önizlemesi. Önizleme canlı veriyi okur. Orada kitap eklersen gerçek
   kaydı değiştirir: denemeyi önizlemede yapma, ya da yaptığın değişikliği geri al. Önizlemede giriş
   "yetkisiz alan adı" derse Firebase Console → Authentication → Settings → Yetkili alan adlarına önizleme
   adresini ekle. Ya da yerelde `git checkout claude/admiring-euler-bkzlsx && npm run dev` ile bak.
2. **Beğenirsen birleştirme onayı:** PR → `main`. Ben birleştirmedim.
3. **istanbularsiv.org**'u Firebase Yetkili alan adlarına ekle (K-23), eklemediysen.
4. **Kâtip anlam araması (vektör taşıma):** `docs/raporlar/faz-3-plan.md` "Kullanıcıdan beklenen":
   `.env.local` KATIP_EMBED satırları → yedek → `migrate-vectors` uygula/doğrula →
   `firebase deploy --only firestore:indexes` (silme sorusuna **N**) → `embed-books` → Vercel ortam
   değişkenleri → en son `strip-book-vectors`.
5. **Faz 3 temizliği (canlı):** her biri önce deneme, raporu oku, sonra `-- --apply`:
   `scripts:backup` → `scripts:clean-books` → `scripts:future-years` (listeyi bana getir, doğru yılları
   birlikte belirleyelim) → `scripts:make-thumbs -- --limit=20` (örneklere bak) → `scripts:make-thumbs` →
   `scripts:missing-covers`.
6. **Altın arama testleri:** `npm run scripts:fixture` çıktısıyla (gerçek veri, salt okunur)
   `npm run test` koş, sonucu bana ilet.
7. **Hatırlatma (A-22):** Kâtip'i "çok çok daha" geliştirme isteğin duruyor. Bu gece dayanıklılık, devam
   soruları, kalıcı sohbet ve "Benzerleri" yapıldı. Sırada vektör araması (madde 4), rafa/salona göre
   süzme ve beğendim/beğenmedim geri bildirimi var.

## 6. Bilinen sorunlar / teknik borç

- Sentetik deneme kitaplığıyla ölçüldü. **Gerçek 2.317 kitapla bakılmadı** (oturumdan canlıya erişim yok).
- Kâtip gerçek Gemini ile değil, sahte API ile denendi. Sunucu tarafı birim testli.
- İlk arama ≈ 140 ms. Açıklama dizini ve kelime haznesi ilk sorguda tembel kuruluyor. Sonraki sorgular ≈ 2 ms.
  Hedef < 50 ms. Boşta ön ısıtma (`requestIdleCallback`) ile düzeltilebilir.
- Yabancı ad sezgisi: büyük harfle yazılmış "BERLIN" hâlâ "Berlın" görünür. ASCII I ile yazılmış Türkçe
  ("TARIHI") ayırt edilemez. Ayarlar → "Özgün yazımı göster" her zaman çıkış yolu.
- Dev sunucusundaki ebru, headless tarayıcıda "GPU stall" uyarısı veriyor (yazılım GL). Gerçek cihazda yok.
- PWA ve 3B cilt gerçek telefonda denenmedi.

## 7. Eklenen bağımlılıklar

Yok. (`sharp` daha önce devDependency olarak vardı. `make-thumbs` onu kullanıyor.)

## 8. QUALITY.md öz-puanı

| Başlık | Puan | Gerekçe |
|---|---|---|
| Bul (arama) | 9 | Türkçe ek, birleşik yazım, rakam biçimleri kapsandı. Gerçek veriyle altın testler bekleniyor |
| Görsel kimlik | 9 | Orta Çağ havası çerçevede (ebru, varak, köşebent, kandil). Kapaklar sahnenin yıldızı. Görünüm başına tek imza an |
| Hareket | 8 | İmza anlar ve azaltılmış hareket tam. GSAP Flip yerine görünüm geçişi |
| Kâtip | 8 | Hatalara dayanıklı. Anlam araması kullanıcının taşıma adımını bekliyor |
| Yazma güvenliği | 9 | Kilit, fark, çöp kutusu akışı uçtan uca. Gerçek veride deneme bekliyor |
| Erişilebilirlik | 8 | `alertdialog`, odak halkaları, giriş ekranında 44 px hedefler e2e ile ölçülü. Ekran okuyucuyla tam tur yapılmadı |
| Performans | 7 | Sorgu ≈ 2 ms. İlk sorgu ≈ 140 ms ve gerçek cihaz LCP ölçülmedi |

## 9. Ekran görüntüleri

`docs/reference/gece/`: 1440 koyu (giriş, ana sayfa, katalog, detay, Kâtip, ekle), 1440 açık (Mekân boş
durum, Ayarlar), 390 açık (ana sayfa, detay). Hepsi **sentetik deneme kitaplığıyla** çekildi. Kitap adları ve
kapaklar uydurma.

## 10. Branch ve commit'ler

`claude/admiring-euler-bkzlsx`, push edildi. `faz-3-veri` sonrası commit'ler:

- `f0db524` Sahne katmanı, Bul penceresi, 3B cilt, yeni ana sayfa
- `11b357d` Giriş kapısı, 3B detay, kart eğimi ve kapak geçişi
- `566758c` Kâtip dayanıklılığı, devam soruları, kalıcı sohbet
- `218d841` Arama geri çağırma genişletmeleri, yabancı ad görüntüsü
- `616d3dc` Yazma akışları
- `6e53236` Faz 3 script'leri M1–M6
- `3138ec1` Boş cilt kapak alanı, Mekân raf sırtları, şapkalı harf
- `de88ee2` Detay ortam ışığı düzeltmesi
- `ab18f53` PWA ilk ziyarette yenileme düzeltmesi, duman testi
- (bu rapor)
