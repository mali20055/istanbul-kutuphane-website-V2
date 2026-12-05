# ROADMAP.md — Fazlar ve Claude Code Promptları

Her faz: **yapıştırılacak prompt** + **kabul kriterleri**. Faz sonunda Claude Code §Rapor formatında
rapor verir. Kullanıcı raporu sohbetteki Claude'a iletir, Claude bir sonraki promptu onaylar veya düzeltir.

Kurallar her fazda geçerli: `CLAUDE.md` §4 (veri güvenliği, gizli bilgiler, teslim disiplini).

---

## Rapor formatı (her faz sonunda)

```
## Faz N raporu — <başlık>
1. Özet: 3–5 madde, ne değişti
2. Yapılanlar: önemli dosyalar ve ne işe yaradıkları
3. Kabul kriterleri: her madde ✅/❌ + kanıt (test çıktısı özeti, ekran görüntüsü yolu, ölçüm)
4. Belgelerden sapmalar: neyi neden farklı yaptın / belgede yanlış bulduğun ne
5. Kullanıcıdan beklenenler: kararlar, konsol işleri, onaylar (madde madde, net soru olarak)
6. Bilinen sorunlar / teknik borç
7. Eklenen bağımlılıklar ve gerekçeleri
8. QUALITY.md öz-puanı: bu fazın etkilediği başlıklar, 1–10, tek cümle gerekçe
9. Ekran görüntüleri: docs/reference/faz-N/*.webp (390 ve 1440, koyu ve açık; en fazla 10 adet)
10. Branch ve commit'ler: branch adı, push edildi mi, PR linki varsa
```

---

## Faz 0 — Kurulum ve keşif (arayüz değişmez)

```
CLAUDE.md'yi ve docs/ altındaki TÜM belgeleri oku. Bu fazda arayüze dokunma. Sırayla:

0) Git bağlantısı. Bu klasöre proje dosyaları kopyalandı ama .git klasörü yok. Çalıştır:
     git init -b main
     git remote add origin https://github.com/mali20055/istanbul_kutuphanesi_website.git
     git fetch origin
     git reset origin/main
     git branch --set-upstream-to=origin/main main
   `git status`'ta sadece CLAUDE.md, docs/ ve .claude/ yeni (izlenmeyen) görünmeli. Mevcut dosyalarda
   değişiklik görünüyorsa (satır sonu farkı olabilir) dur, neyin farklı göründüğünü bana bildir.
   Sonra: git checkout -b faz-0-kurulum

1) Mevcut kodu incele ve kısa bir keşif raporu yaz: bileşenler ne yapıyor, hangi parçalar
   korunmaya değer (ARCHITECTURE.md §1'i doğrula/düzelt), riskler.

2) Altyapı:
   - Next.js 16'ya yükselt (resmi codemod), React ve diğer bağımlılıkları güncelle. Derleme geçsin.
   - package.json: ad "istanbul-kitapligi"; script'ler: typecheck, lint, test (vitest), test:e2e
     (playwright, 390x844 ve 1440x900 projeleri), scripts:backup, scripts:profile, scripts:fixture.
   - Vitest ve Playwright'ı yapılandır, birer duman testiyle çalıştığını göster.
   - .gitignore: .env*.local, .data/, *.keystore, serviceAccount*.json, firestore-backup-*.json.
   - .env.example'ı FIREBASE.md §7'ye göre güncelle (değerler boş). metadata.json'ı kaldır.

3) Canlı veri profili (SALT OKUNUR, hiçbir yazma yok):
   - scripts/profile.mjs (firebase-admin). Kimlik: GOOGLE_APPLICATION_CREDENTIALS ortam değişkeni
     C:\Projects\istanbul-kutuphane-V2\scripts\serviceAccountKey.json yolunu göstersin. Anahtarı repoya KOPYALAMA.
   - DATA.md §2–3'teki tabloları canlı veriyle yeniden üret → docs/reference/veri-profili-canli.md.
     Temmuz yedeğiyle farkları (kitap sayısı, kapak URL biçimleri, coverSyncStatus, createdAt tipleri,
     books dışındaki koleksiyonlar) açıkça yaz.
   - scripts/export-fixture.mjs → .data/fixtures/books.json (arama testleri için, git'e girmez).

4) Firebase durumu: FIREBASE.md §3'teki kontrol listesini benimle yürüt. Benden mevcut kural metinlerini
   ve konsol bilgilerini iste, docs/reference/firebase-durum.md ve docs/reference/rules-before/'a kaydet.

5) Commit'le, branch'i push etmeden önce bana sor. Rapor formatında rapor ver.
```

**Kabul:** git bağlı ve temiz. `npm run build/typecheck/test/test:e2e` geçer (duman testleri). Canlı profil
belgesi var. Firebase durumu belgelenmiş. Arayüz değişmemiş.

---

## Faz 1 — Firebase güvenliği, giriş ve gerçek veri katmanı

```
Faz 1. FIREBASE.md, DATA.md ve ARCHITECTURE.md §5–6'yı yeniden oku. Branch: faz-1-firebase.

1) Yedek: scripts/backup.mjs yaz (DATA.md §8), çalıştır, .data/backups/ altında dosyanın boyutunu ve
   kitap sayısını raporla. Yedek olmadan bu fazdaki hiçbir kural yayınlanmaz.

2) Benden iste (adım adım, ekran ekran tarif ederek):
   a) Firebase konsolunda Web uygulaması kaydı ve config değerleri → .env.local
   b) Authentication → E-posta/Parola sağlayıcısını aç, ortak hesabı oluştur
      (e-posta önerisi: kitaplik@istanbulkutuphane.app, parolayı BEN belirleyeceğim, sana söylemeyeceğim),
      UID'yi bana ver. Kayıt olmayı kapat (FIREBASE.md §4).
   c) Yetkili alan adları: localhost

3) Uygulama:
   - lib/firebase/* (kalıcı önbellekli Firestore), AuthProvider, AuthGate, (auth)/(app) rota grupları.
   - /giris: sadece parola alanı, hata mesajları Türkçe. Görsel olarak sade ama düzgün (imza animasyonu Faz 10'da).
   - lib/books/schema.ts (toBook: asla hata fırlatmaz, zorlanan alanları sayar), BooksStore, useBooks/useBook/useSyncStatus.
   - lib/data.ts'yi ve uydurma veriyi kaldır. Mevcut arayüzü gerçek veriye geçici bir adaptörle bağla
     (görsel kalite bu fazın konusu değil): katalog 2.300+ gerçek kitabı, gerçek kapaklarla göstersin.
   - Çıkış yapınca önbellek temizliği (ARCHITECTURE.md §6).
   - Faz raporuna: toBook'un hangi alanda kaç belgeyi zorladığı.

4) Güvenlik kuralları:
   - firestore.rules, storage.rules (FIREBASE.md §5, OWNER_UID gerçek UID), firebase.json, .firebaserc.
   - Java varsa emülatör kural testleri (tests/rules). Yoksa bildir.
   - Bana FIREBASE.md §6'daki A/B seçeneğini sor. Cevabıma göre kuralları hazırla.
   - Yayınlamadan önce: yedek var mı, eski kurallar docs/reference/rules-before/'da mı kontrol et,
     sonra benim onayımla `npx firebase deploy --only firestore:rules,storage`.
   - Yayından sonra doğrula: giriş yapmadan okuma reddediliyor mu (REST ile anonim okuma denemesi), girişle okuma çalışıyor mu.

5) Vercel: projeyi bana adım adım kurdur (GitHub'dan içe aktar, ortam değişkenleri, üretim branch'i main).
   Bu branch'in önizleme dağıtımını aç. Vercel alan adını Firebase yetkili alan adlarına ekletmeyi unutma.
   Telefonumdan önizleme linkine girip parolayla girebildiğimi doğrulayalım.

Rapor formatında rapor ver.
```

**Kabul:** Giriş yapmadan Firestore okunamıyor/yazılamıyor (B seçildiyse sadece okuma açık). Doğru parolayla
2.300+ gerçek kitap listeleniyor. Yedek dosyası var. Kurallar repoda ve yayında. Vercel önizlemesi telefondan açılıyor.

---

## Faz 2 — Tasarım sistemi, uygulama iskeleti, rotalar

```
Faz 2. DESIGN.md ve MOTION.md'yi baştan sona oku, ARCHITECTURE.md §3 ve §8'i oku. Branch: faz-2-iskelet.
Başlamadan önce `ui-ux-pro-max` ile "personal library catalog app, ottoman byzantine manuscript theme"
için tasarım önerisi al. DESIGN.md ile çelişen önerileri uygulama, ilginç bulduklarını raporda listele.

1) Token'lar: app/styles/tokens.css (koyu + açık tema, DESIGN.md §3), Tailwind v4 @theme eşlemesi,
   tema seçimi (yanıp sönmesiz inline betik), Ayarlar'da değiştirilebilir.
2) Fontlar: DESIGN.md §4 (latin-ext!). Tipografi ölçeği yardımcıları.
3) Hareket altyapısı: lib/motion/tokens.ts, GSAP eklentilerinin tembel kaydı, useReducedMotion,
   CustomEase eğrileri (MOTION.md §3).
4) Süs ve ikonlar: components/ornament/* ve components/icons/* (DESIGN.md §6). Tek çizgi SVG, DrawSVG'ye uygun.
   Eski ByzantineDecor'dan işe yarayanı al, gerisini yeniden çiz.
5) UI ilkelleri: components/ui/* (DESIGN.md §8, Radix + vaul + sonner + cmdk).
6) Uygulama kabuğu: TopBar (≥1024), BottomTabs + MobileHeader (<1024), OfflineBanner, CommandPalette (Ctrl+K).
7) Rotalar: useState sayfa makinesini kaldır. PRODUCT.md §4'teki tüm rotaları oluştur. Henüz yapılmamış
   ekranlar düzgün tasarlanmış "yakında" iskeletleri olsun (uydurma içerik yok). Ana sayfa (PRODUCT.md §5.2)
   bu fazda gerçek veriyle tamamlansın.
8) Geliştirme vitrini: /tasarim rotası (sadece geliştirmede): tüm token'lar, tipografi, düğmeler, form
   alanları, kartlar (gerçek bir kitapla), süsler, bildirimler. Koyu ve açık temada.
9) Playwright: her rota 390 ve 1440'ta açılıyor, yatay taşma yok, konsol hatası yok.
   Ekran görüntülerini docs/reference/faz-2/'ye koy.

DESIGN.md §12 kalite çıtasını uygula, /impeccable audit + critique çalıştır. Rapor formatında rapor ver.
```

**Kabul:** Tüm rotalar URL'li, geri tuşu çalışıyor. İki tema. Vitrin sayfası tüm bileşenleri gösteriyor.
Ana sayfa gerçek sayılarla. 390/1440 ekran görüntüleri.

---

## Faz 3 — Veri temizliği ve kapak küçük görselleri

```
Faz 3. DATA.md §5–8'i oku. Branch: faz-3-veri.
Kural: her script önce yedek kontrolü yapar, varsayılan --dry-run, rapor JSON'u üretir. --apply sadece
benim onayımla. Scriptleri idempotent yaz.

1) M1–M3 ve M6 scriptlerini yaz, hepsini --dry-run çalıştır. Her biri için "kaç belge, hangi alan, örnek
   10 önce/sonra" özetini bana göster. Onay verdiğimleri --apply ile çalıştır.
2) M4: yılı bu yıldan büyük olan kitapları listele. Doğru yılları bana sor, sadece söylediklerimi düzelt.
3) M5 küçük görseller: kapak_kucuk/{id}.webp (480px), thumbUrl, coverPath, coverColor. Kaldığı yerden
   devam edebilsin, eşzamanlılık sınırlı (örn. 8), ilerleme çıktısı versin. Önce 20 kitapta dene, sonuçları
   göster (boyut karşılaştırması), onayımla tümünü çalıştır. Eksik kapaklı kitapları atla ve say.
4) M6 çıktısı: .data/reports/kapak-eksik.csv (Excel'de Türkçe karakterler doğru, UTF-8 BOM).
5) Uygulama tarafı: Cover bileşeni thumbUrl'i kullansın, coverColor'ı yüklenirken zemin yapsın.
6) M7 (debug_logs) sadece Android emekliye ayrıldıysa ve ben onaylarsam.

Rapor formatında rapor ver: her migrasyonun sonucu (değişen belge sayısı), yeni yedek dosyası.
```

**Kabul:** Onaylanan migrasyonlar uygulanmış, raporları `.data/reports/`'ta. Kapağı olan her kitapta
`thumbUrl` ve `coverColor` var. Katalog küçük görsellerle yükleniyor. Kapak eksik CSV'si hazır.

---

## Faz 4 — Katalog: arama, filtre, sıralama (uygulamanın kalbi)

```
Faz 4. SEARCH.md'yi baştan sona, PRODUCT.md §5.3'ü, DESIGN.md §8.3–8.6'yı, MOTION.md İmza 3–4'ü oku.
docs/reference/search-prototype.mjs referans uygulamadır. Branch: faz-4-katalog.

1) lib/search/* (SEARCH.md §3–8): önce testler. Birim testleri + altın testler
   (docs/reference/search-golden-queries.json, .data/fixtures/books.json) + temel doğruluk testi
   + performans testi. Hepsi yeşil olmadan arayüze geçme.
2) Artımlı indeks (Firestore docChanges ile).
3) Katalog arayüzü: arama çubuğu + öneriler, sorgu dili ipuçları, sonuç sayısı, gevşetilmiş arama
   açıklaması, eşleşme vurgusu, faset filtreler (masaüstü panel / mobil alt sayfa), aktif filtre çipleri,
   sıralama, 3 görünüm (ızgara, liste, ahşap raf), sanal liste, URL durumu (nuqs), kaydırma konumu koruma,
   boş/yükleniyor/çevrimdışı durumları.
4) Çoklu seçim (seçim çubuğu, şimdilik: dışa aktar ve çöp kutusuna taşı. Rafa ata/etiket Faz 8'de).
5) Hareket: MOTION.md İmza 3 (Flip yeniden dizilim), İmza 4 (kart hover, raftan çekme). Azaltılmış hareket karşılıkları.
6) Playwright: `bizans` ≥ 53 sonuç, `yazar:ortaylı` doğru, filtre + geri tuşu, 390'da filtre alt sayfası.
   Performans: 2.300 kitapta arama yazarken uzun görev (long task) yok, kaydırma 60 fps (ölçümü raporla).

DESIGN.md §12 kalite çıtası, /impeccable audit + critique. Rapor formatında rapor ver.
```

**Kabul:** Tüm altın testler ve temel doğruluk testi yeşil. Arama < 50 ms. 3 görünüm çalışıyor. Filtre sayıları
doğru. URL paylaşılabilir. 390'da tek elle kullanılabilir.

---

## Faz 5 — Kitap detayı, düzenleme, çöp kutusu, ayarlar

```
Faz 5. PRODUCT.md §5.4, §5.8, §7; ADD_BOOK.md §5, §9; MOTION.md İmza 5'i oku. Branch: faz-5-detay.

1) /kitap/[id]: PRODUCT.md §5.4'teki her şey. Derin link, silinmiş kitap durumu, önceki/sonraki, klavye.
2) formatTitle + splitAuthors (lib/format): en az 30 gerçek örnekle birim testi. Ayarlarda "özgün yazım".
3) Kart → detay dönüşümü: React <ViewTransition> (MOTION.md İmza 5). Next 16'da gereken yapılandırmayı
   doğrula. Desteklemeyen tarayıcıda düzgün düşüş.
4) /kitap/[id]/duzenle: BookForm (ADD_BOOK.md §5, kapak değiştirme Faz 6'da tamamlanır, şimdilik mevcut
   kapağı göster), sadece değişen alanları yaz, kaydedilmemiş değişiklik uyarısı.
5) Çöp kutusu: trashBook/restoreBook/purgeBook (writeBatch), 10 sn "Geri al", /ayarlar'da çöp kutusu listesi.
6) /ayarlar: tema, animasyonları azalt, parola değiştir, çıkış, dışa aktar (CSV UTF-8 BOM + JSON), hakkında.

Rapor formatında rapor ver.
```

**Kabul:** Derin linkler çalışıyor. Düzenleme sadece değişen alanları yazıyor (Firestore'da `updatedAt` güncel).
Silinen kitap geri yükleniyor. CSV Excel'de Türkçe karakterlerle açılıyor.

---

## Faz 6 — Kitap ekleme

```
Faz 6. ADD_BOOK.md'yi baştan sona, MOTION.md İmza 6–7'yi oku. Branch: faz-6-ekleme.

1) lib/images/*: decode (EXIF yönü), HEIC dönüştürme (dinamik), yeniden boyutlandırma (1600 JPEG + 480 WebP),
   coverColor hesaplama. Birim testleri (boyut hesapları, tür doğrulama).
2) CoverPicker: PC'de tam sayfa bırakma katmanı, dosya seç, Ctrl+V; dokunmatikte "Kamerayla çek" /
   "Galeriden seç" (ADD_BOOK.md §2). CropDialog (react-easy-crop).
3) Arka plan yükleme + atomik kayıt + hata yolları (ADD_BOOK.md §4). Yetim dosya temizliği.
4) Form alanları ve otomatik tamamlamalar (yazar, yayınevi, ebat çipleri, raf ve etiket alanları
   Faz 8'e kadar devre dışı ama yerleri hazır).
5) Mükerrer kontrolü (ADD_BOOK.md §6).
6) Çevrimdışı kapak kuyruğu (ADD_BOOK.md §7).
7) Art arda ekleme modu (§8). Mühür animasyonu (İmza 7), sürükle-bırak kapısı (İmza 6).
8) Düzenlemede kapak değiştirme.
9) Playwright (emülatörde): dosya bırakma ile ekleme, yapıştırma, zorunlu alan doğrulaması.
   Gerçek telefonda test listesi hazırla (iOS Safari + Android Chrome), ben test edip sonucu söyleyeceğim.

ADD_BOOK.md §10 kabul kriterlerini tek tek raporla. Rapor formatında rapor ver.
```

**Kabul:** ADD_BOOK.md §10'daki tüm maddeler.

---

## Faz 7 — PWA

```
Faz 7. PWA.md'yi baştan sona oku. Branch: faz-7-pwa.
1) Manifest, ikonlar (şemse tasarımı, DESIGN.md renkleri), iOS açılış görselleri, appleWebApp metadata.
2) Serwist (Turbopack uyumu: @serwist/turbopack. Olmazsa configurator modu veya --webpack. Kararı raporla).
3) Önbellek stratejisi (PWA.md §3), güncelleme akışı (§5), kurulum kartı Android + iOS rehberi (§6).
4) Çevrimdışı senaryoları test et: uçak modunda açılış, arama, ekleme + senkron.
5) Vercel'e önizleme dağıtımı yap. Telefonda kurulum için bana adım adım test listesi ver.
PWA.md §9 kabul kriterlerini raporla.
```

**Kabul:** PWA.md §9.

---

## Faz 8 — Mekân & Raf, etiketler, toplu işlemler

```
Faz 8. PRODUCT.md §5.7, DATA.md §5, MOTION.md İmza 9'u oku. Branch: faz-8-mekan.
1) halls/shelves koleksiyonları, kurallar güncellemesi (emülatör testleriyle), store + mutations.
2) /mekan: salon ve raf tanımlama/düzenleme/sıralama, şematik plan görünümü, raf → kitaplar, boş durum.
3) Kitap formunda raf ve etiket alanlarını etkinleştir (yerinde yeni raf/etiket oluşturma).
4) Katalogda raf/salon ve etiket fasetleri, "Raf atanmamış" akıllı filtresi, raf kodu arama (raf:A-03).
5) Toplu işlemler: çoklu seçim → Rafa ata, Etiket ekle/çıkar (500'lük batch, ilerleme, geri al).
6) Detayda "Rafta göster" → planda vurgulu raf.
7) Kullanıcıya hızlı veri girişi akışı öner: "rafın önünde dur, raftaki kitapları ara-seç, ata" (mobil).
Rapor formatında rapor ver.
```

**Kabul:** Raf kodu değişince kitaplar bozulmuyor. 100 kitaba toplu raf ataması < 3 sn ve geri alınabiliyor.
Plan boşken anlamlı boş durum.

---

## Faz 9 — Kütüphane Kâtibi (AI)

```
Faz 9. PRODUCT.md §5.6, ARCHITECTURE.md §9, MOTION.md İmza 8'i oku. Branch: faz-9-katip.
1) Google'ın güncel Gemini belgelerinden hızlı/ucuz modeli ve yapılandırılmış çıktı API'sini doğrula,
   GEMINI_MODEL'i ona göre öner. GEMINI_API_KEY'i benden iste (.env.local + Vercel, sadece sunucu).
2) /api/katip/genislet ve /api/katip/sec: jose ile ID belirteci doğrulama, yapılandırılmış çıktı,
   id doğrulama, akış (streaming), hata ve zaman aşımı yönetimi.
3) İstemci akışı: genişlet → yerel aday seçimi (≤150) → seç. Gemini yoksa yerel sonuçlarla düşüş.
4) Arayüz: soru alanı, koleksiyondan türetilmiş örnek soru çipleri, akışla gelen cevap, kitap kartları
   + gerekçeler, sınırların dürüst açıklaması, mürekkep göstergesi.
5) Testler: belirteçsiz istek 401, yabancı UID 401, uydurma id'ler ayıklanıyor (sahte model yanıtıyla birim testi).
10 gerçek soruyla deneme yap, soruları ve önerilen kitapları rapora yaz. Rapor formatında rapor ver.
```

**Kabul:** Cevaplarda koleksiyon dışı kitap yok. API anahtarı istemci paketinde yok (derleme çıktısında ara).
Yetkisiz istek reddediliyor.

---

## Faz 10 — İmza animasyonlar ve son cila

```
Faz 10. MOTION.md ve DESIGN.md'yi yeniden oku, QUALITY.md'yi oku. Branch: faz-10-cila.
1) Eksik imza anları tamamla: İmza 1 (giriş kapısı + ebru shader), İmza 2 (siluet + odometer),
   İmza 10 (gezinti) ve önceki fazlarda sadeleştirilmiş olanlar.
2) Azaltılmış hareket karşılıklarını tek tek doğrula (MOTION.md §6). Ayarlardaki "Animasyonları azalt".
3) Performans: Lighthouse (mobil) hedefleri: Performans ≥ 90, Erişilebilirlik ≥ 95, En iyi uygulamalar ≥ 95.
   4× CPU yavaşlatmada imza anların fps ölçümü. Paket boyutu analizi, ağır parçaları tembel yükle.
4) Erişilebilirlik turu: yalnız klavyeyle tüm akışlar, ekran okuyucuyla (NVDA veya VoiceOver) katalog ve ekleme.
5) 390 ve 1440'ta, iki temada tüm ekranların son ekran görüntüleri.
6) /impeccable polish, audit, critique. QUALITY.md puan kartını tam doldur, 9'un altındaki her başlık
   için ne eksik olduğunu yaz.
Rapor formatında rapor ver.
```

**Kabul:** QUALITY.md'de her başlık ≥ 9 veya kullanıcı onaylı gerekçe. Lighthouse hedefleri.

---

## Faz 11 — İstatistik (sonra)

Kapsam Faz 10 sonrası kullanıcıyla netleşecek. Android'deki fikirler (koleksiyon değeri ve değer artışı,
on yıl dağılımı, yazar/yayınevi rekorları, raf doluluğu, ebat dağılımı, son 30 gün) başlangıç listesi.
Grafik dili DESIGN.md ile, sayılar canlı veriden.
