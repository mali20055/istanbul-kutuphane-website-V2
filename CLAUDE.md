# CLAUDE.md — İstanbul Kitaplığı

Bu dosya Claude Code için kalıcı proje rehberidir. Her oturumun başında bu dosyayı, sonra yaptığın işin
ilgili olduğu `docs/` belgelerini oku. Buradaki kurallar her koşulda geçerlidir.

---

## 0. Önce bunu bil: üst klasördeki CLAUDE.md bu projeye ait değil

`C:\Projects\CLAUDE.md` **Akademik İnşaat** web sitesine ait. Claude Code üst klasörlerdeki CLAUDE.md
dosyalarını da otomatik yükler. O dosyadaki hiçbir kural (lacivert/turuncu renkler, Playfair Display,
Sanity, Resend, Cloudflare, "Akademik İnşaat" metinleri…) bu projeye **uygulanmaz**. Çelişki olursa bu
dosya ve `docs/` geçerlidir. (Kullanıcıya o dosyayı kendi proje klasörüne taşımasını önerdik.)

---

## 1. Proje nedir

Kullanıcının **kişisel İstanbul kitaplığı**: İstanbul konulu ~2.317 kitaplık fiziksel bir koleksiyon.
Kayıtlar Firebase'de (`istanbulkutuphane` projesi, `books` koleksiyonu) duruyor.

Bu web uygulaması, kullanıcının memnun olmadığı Android uygulamasının
(`C:\Projects\istanbul-kutuphane-V2`) **yerini alacak**. Android uygulaması emekliye ayrılacak.

Uygulamanın üç asıl işi (öncelik sırasıyla):

1. **Bul.** "Bu kitap bende var mı?" sorusuna kesin cevap. Arama, filtre ve sıralama kusursuz olmalı.
   Kitap varken çıkmaması kabul edilemez (bkz. `docs/SEARCH.md`: eski uygulamanın neden kaçırdığı kanıtlı).
2. **Ekle.** PC'de kapak fotoğrafını sürükle-bırak, telefonda kamerayla çek.
3. **Her yerde.** Telefona PWA olarak kurulur, sahafta zayıf sinyalde bile katalog açılır.

Ayrıca: Kütüphane Kâtibi (yapay zekâ ile konu araması) ve Mekân & Raf Planı (salon/raf bilgisi elle
girilecek) kalıyor. İstatistik ekranı sonra.

Erişim (K-26, 12 Ara 2026): site **herkese açık**: katalog, kitap sayfaları, raf planı ve Kâtip (günlük sınırla) parolasız. Ekleme, düzenleme, silme, raf işleri ve sayım **`/panel`** altında, **tek ortak parolayla**; ziyaretçi bu düğmeleri hiç görmez. Fiyatlar gizli: ziyaretçi fiyatsız kopyayı (`books_public`) okur. Arama motorlarına kapalı (`noindex`). Kayıt ol yok.

Tema: **Orta Çağ İstanbul'u**: Bizans ve Osmanlı el yazması, varak altın, deri cilt, çini, ebru.
Tema çerçevede durur, içeriğin önüne geçmez. Kapaklar sahnenin yıldızıdır.

---

## 2. Belgeler: neyi nerede bulursun

| Belge | İçerik | Ne zaman oku |
|---|---|---|
| `docs/README.md` | Belgelerin dizini, çalışma düzeni | İlk oturum |
| `docs/PRODUCT.md` | Ekranlar, akışlar, kabul kriterleri, görüntüleme kuralları | Her ekran işinde |
| `docs/DATA.md` | Gerçek Firestore şeması, veri profili, hedef şema, migrasyonlar | Veriye dokunan her işte |
| `docs/FIREBASE.md` | Güvenlik denetimi, auth tasarımı, kurallar, env, maliyet | Faz 1 ve her Firebase işinde |
| `docs/SEARCH.md` | Arama motoru tasarımı, eski uygulamanın hataları, testler | Faz 4 ve aramaya dokunan her işte |
| `docs/ADD_BOOK.md` | Kitap ekleme/düzenleme, kapak hattı, kamera, sürükle-bırak | Faz 5–6 |
| `docs/DESIGN.md` | Tasarım dili, token'lar, tipografi, bileşenler, kalite çıtası | Her UI işinde |
| `docs/MOTION.md` | Animasyon sistemi, kütüphaneler, imza anlar | Her UI işinde |
| `docs/ARCHITECTURE.md` | Yığın, klasör yapısı, veri katmanı, rotalar | Faz 0–2 ve yapısal kararlarda |
| `docs/PWA.md` | Manifest, service worker, iOS, çevrimdışı | Faz 7 |
| `docs/ROADMAP.md` | Fazlar ve her faz için yapıştırılacak promptlar, rapor formatı | Her faz başında |
| `docs/QUALITY.md` | 10/10 puan kartı: her başlıkta "10 neye benzer" | Her faz sonunda öz-denetim |
| `docs/DECISIONS.md` | Alınan kararlar ve açık sorular | Belirsizlikte |
| `docs/reference/` | Arama altın testleri, referans arama kodu, eski sitenin ekran görüntüleri | İlgili fazda |

---

## 3. Teknik yığın (özet; ayrıntı `docs/ARCHITECTURE.md`)

- Next.js 16 (App Router, Turbopack), React 19, TypeScript **strict**
- Tailwind CSS v4 (token'lar CSS değişkeni olarak, `docs/DESIGN.md`)
- Firebase JS SDK (Auth e-posta/parola, Firestore kalıcı önbellek, Storage)
- Arama: MiniSearch + kendi Türkçe normalizer'ımız (`docs/SEARCH.md`)
- Animasyon: Motion (`motion/react`) + GSAP (tüm eklentiler ücretsiz) — `docs/MOTION.md`
- Form: react-hook-form + zod; URL durumu: nuqs; liste: @tanstack/react-virtual
- PWA: Serwist; Hosting: Vercel; Test: Vitest + Playwright

Kütüphane eklemeden önce `docs/ARCHITECTURE.md`'deki listeye bak. Listede olmayan bir bağımlılık
ekleyeceksen gerekçesini rapora yaz.

---

## 4. Mutlak kurallar

**Veri güvenliği (en önemli kural):**
- Canlı Firestore'a toplu yazan/silen her script: önce yedek alır, varsayılan `--dry-run`'dır, rapor
  JSON'u üretir, ancak kullanıcı açıkça onay verince `--apply` ile çalışır. İstisna yok.
- Hiçbir koşulda koleksiyon silme, toplu silme, `books` üzerinde geri alınamaz işlem yapma.
- Kitap silme = **çöp kutusuna taşıma** (`books_trash`), geri yüklenebilir. Kalıcı silme sadece
  çöp kutusundan, ayrı onayla.
- Yazmalar `merge` ile yapılır; bilmediğin alanları (Android'den kalan) silme.

**Gizli bilgiler:**
- Firebase web config değerleri `NEXT_PUBLIC_` olabilir (zaten herkese açık tasarlanmıştır).
- `GEMINI_API_KEY`, servis hesabı anahtarı ve benzeri sunucu sırları asla istemciye, asla git'e.
- Servis hesabı anahtarı `C:\Projects\istanbul-kutuphane-V2\scripts\serviceAccountKey.json`'da duruyor.
  Bu repoya **kopyalama**. Scriptler yolunu `GOOGLE_APPLICATION_CREDENTIALS` ortam değişkeninden alır.
- `.env.local`, `.data/`, yedek JSON'ları `.gitignore`'da olmalı. Commit'ten önce kontrol et.

**Gerçek veri, uydurma yok:**
- `lib/data.ts`'deki 15 örnek kitap, uydurma salonlar/raflar, uydurma "AI" cevapları kaldırılacak.
- Veri yoksa (raf tanımlanmamış, kapak eksik, açıklama yok) bunu dürüstçe ve güzel tasarlanmış boş
  durumlarla göster.

**Türkçe:**
- Tüm arayüz metinleri Türkçe ve doğal (çeviri kokmasın). Sıralama `Intl.Collator('tr')`, büyük/küçük
  harf `toLocaleUpperCase('tr-TR')` / `toLocaleLowerCase('tr-TR')`. Sayılar ve para `Intl.NumberFormat('tr-TR')`.
- Kod tanımlayıcıları İngilizce, yorumlar Türkçe veya İngilizce olabilir.

**Teslim disiplini:**
- Her push'tan önce: `npm run typecheck && npm run lint && npm run test && npm run build` geçmeli.
  Vercel'de düşen deploy olmasın.
- Her faz ayrı branch: `faz-N-kisa-ad`. Küçük, anlamlı commit'ler. `main`'e merge kullanıcı onayıyla.
- Faz bitince `docs/ROADMAP.md`'deki **rapor formatında** rapor ver. Kullanıcı raporu Claude'a
  (sohbetteki asistan) iletiyor, bir sonraki promptu o hazırlıyor.

---

## 5. Kalite çıtası (özet; tam liste `docs/DESIGN.md` §12 ve `docs/QUALITY.md`)

- Her ekran **390px telefon** ve **1440px masaüstü**nde, **gerçek veriyle** (2.300+ kitap) kontrol edilir.
- Dokunma hedefi ≥ 44×44px. Metin kontrastı ≥ 4.5:1, form çerçeveleri ≥ 3:1 (token'lar hesaplı, değiştirirsen yeniden hesapla).
- Klavyeyle tam kullanım, görünür odak halkası, `prefers-reduced-motion` desteği.
- Arama: tuşa basıştan sonuca < 50 ms (2.300 kitapta). Katalog sanal listeyle 60 fps kayar.
- Mobil LCP < 2.5 s (4G). Animasyonlar sadece `transform`/`opacity`/`filter`.
- Yerleşim kayması yok: kapak alanları en-boy oranıyla rezerve edilir.
- **Yapay zekâ kokmasın:** jenerik 3'lü eşit kart ızgarası, her bölümde aynı fade-up, emoji ikon,
  anlamsız gradyan, glassmorphism, "Lorem", uydurma rakam, "🚀 Hoş geldiniz!" tonu yok.
- **Kostüm olmasın:** tema süs yağmuru değildir. Bir görünümde en fazla bir "imza" süsleme anı.

---

## 6. Çalışma prensipleri

**Kod yazmadan önce:** ilgili belgeyi oku → mevcut kodu oku (varsayım yapma) → 3–6 maddelik plan yaz.

**Belgeyle çelişki bulursan:** dur, kullanıcıya bildir, `docs/DECISIONS.md` "Açık sorular"a ekle.
Belgeyi kendi kafana göre değiştirme. Küçük ve bariz düzeltmeleri yap, raporda belirt.

**Her büyük değişiklikten sonra:** `npm run dev` ile çalıştır, 390px ve 1440px'te bak, konsol hatası
olmasın, tip hatası olmasın.

**Skill'ler** (`.claude/skills/` altında, varsa kullan):
- `ui-ux-pro-max`: yeni ekran/bileşen öncesi tasarım zekâsı (`python .claude/skills/ui-ux-pro-max/scripts/search.py "<konu>" --design-system`).
  Çıkan öneriler `docs/DESIGN.md` ile çelişirse **DESIGN.md kazanır**.
- `design-system`, `ui-styling`: bileşen ve stil kalıpları.
- `/impeccable` (globalde kuruluysa): `audit`, `critique`, `animate`, `polish`. Her faz sonunda
  `audit` + `critique` çalıştır, bulguları rapora ekle.
- Resmî `frontend-design` eklentisi kuruluysa UI işlerinde kullan.

**Sorman gerekenler:** geri alınamaz veri işlemleri, maliyet doğuran Firebase/Vercel ayarları,
belgede olmayan ürün kararları. Bunların dışında makul varsayımla ilerle ve raporda belirt.

---

## 7. Komutlar

```bash
npm run dev          # geliştirme (Turbopack)
npm run build        # üretim derlemesi
npm run start        # üretim sunucusu
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm run test         # vitest (birim + arama altın testleri)
npm run test:e2e     # playwright (390px + 1440px duman testleri)
npm run scripts:backup  # Firestore yedeği → .data/backups/ (servis hesabı gerekir)
npm run scripts:profile # canlı veri profili → docs/reference/veri-profili-canli.md (salt okunur)
npm run scripts:fixture # arama fixture'ı → .data/fixtures/books.json (salt okunur)
npm run test:rules   # Firestore/Storage kural testleri (Firebase emülatörü, Java gerekir)
npm run emulators    # Auth + Firestore + Storage emülatörü (demo-istanbulkutuphane)
npm run scripts:seed-emulator # emülatöre örnek veri + ortak hesap (canlıya asla yazmaz)
npm run scripts:measure-load  # A-12: yerel yedekten katalog yük ölçümü (ağ kullanmaz)
npm run rules:check  # kurallar yayına hazır mı (UID, yedek, eski kurallar). YAYIN YAPMAZ
npm run scripts:set-collection # K-28 M7: koleksiyonsuz kitaplara 'istanbul' (deneme; --apply, --verify)
npm run scripts:anlatim # belgeselin sesli anlatımı: eksikleri ve krediyi listeler (--uret: üretir, kredi harcar)
```

Veri kaynağı (sadece geliştirme): `.env.local` → `NEXT_PUBLIC_DATA_SOURCE=live|emulator|fixture`.
Fixture modunda parola `kitaplik`. Üretim derlemesi daima `live`.

Script'ler `GOOGLE_APPLICATION_CREDENTIALS`'ı `.env.local`'dan okur (`node --env-file-if-exists`).

---

## 8. Durum (Claude Code günceller)

| Faz | Konu | Durum |
|---|---|---|
| 0 | Kurulum, keşif raporu | ✅ `main`'e merge edildi |
| 1 | Firebase güvenliği, giriş, gerçek veri katmanı, yedek | 🟡 `faz-1-firebase`: kurallar **yayında** (Seçenek A, 11 Ara 2026); Vercel kullanıcıda (`docs/raporlar/faz-1.md`) |
| 2 | Tasarım sistemi + uygulama iskeleti + rotalar | 🟡 `faz-2-iskelet` (fixture ile hazır; `docs/raporlar/faz-2-9.md`) |
| 3 | Veri temizliği ve kapak küçük görselleri (scriptler) | 🟡 M1–M6 yazıldı, emülatörde denendi; canlıda çalıştırmak kullanıcıda (`docs/raporlar/faz-3-plan.md`) |
| 4 | Katalog: arama, filtre, sıralama | 🟡 `faz-4-katalog` (altın testler gerçek fixture bekliyor) |
| 5 | Kitap detay, düzenleme, çöp kutusu | 🟡 `faz-5-detay` |
| 6 | Kitap ekleme (sürükle-bırak, kamera, kırpma) | 🟡 `faz-6-ekleme`; ISBN ile doldurma (K-29, 4 ücretsiz kaynak, baskı seçimi) canlıda |
| 7 | PWA | 🟡 `faz-7-pwa` (gerçek cihazda denenmedi) |
| 8 | Mekân & Raf, etiketler, toplu işlemler | 🟡 `faz-8-mekan`; **tek salon** (K-58: salon arayüzü yok, raflar yalnız 3D planda oluşturulur, salon kayıtları silinmedi); raf sayımı (K-25, `docs/raporlar/raf-sayimi.md`) K-58 ile ISBN ve raf girişine katıldı; 3D kütüphane planı `/panel/plan` (K-30, K-31: bağımsız göz ölçüsü, arka sıra, dolan raflar); yerleştirme animasyonu demosu `/panel/plan/demo` (K-32; K-34: varsayılan “Kırmızı işaret”); 3D görünüm kalitesi ve kalite seviyeleri (K-33, gerçek cihazda denenmedi); fotoğrafla raf sayımı `/panel/sayim/fotograf` (K-46, gerçek telefonda ve gerçek Gemini ile denenmedi); evdeki kitaplarla yazmasız denemesi `/panel/sayim/fotograf/demo` (K-53); kamera netleme düzeltmesi: doğru lens, lens düğmesi, 2×, dokunarak netleme, telefonun kamerasıyla yedek yol (K-54, `docs/raporlar/kamera-netleme.md`, gerçek telefonda denenmedi); fotoğrafla sayımda barkodla ISBN doğrulaması: künye kamerasında çekimden sonra barkod, satırda “Barkodla doğrula”, farkta karar (K-55, `docs/raporlar/barkod-dogrulama.md`, gerçek telefonda denenmedi); **ISBN ve raf girişi** `/panel/isbn` (K-58): önce “Raf bilgisi var mı?”; yoksa barkodu okut, kitabı seç, kayda yalnız ISBN yazılır (K-56); künyeyi çek, kitap künyedeki adla bulunur, barkod/künyedeki ISBN yazılır (K-57); raf seçildiyse kitap okutulduğu sırayla o rafa da konur, raf yoksa “Raf ekle” 3D plana götürür; `/panel/sayim` buraya yönlenir (`docs/raporlar/isbn-girisi.md`, `docs/raporlar/isbn-raf-girisi.md`, gerçek telefonda ve gerçek Gemini ile denenmedi) |
| 9 | Kütüphane Kâtibi (AI) gerçek veriyle | 🟡 canlıda çalışıyor (sözcük adayları); K-21 anlam araması kodu `faz-3-veri`'de, script'ler kullanıcıda. Geliştirme hatırlatması A-22 |
| 10 | İmza animasyonlar ve son cila | 🟡 gece çalışması `claude/admiring-euler-bkzlsx` (arayüz, arama, Kâtip, yazma akışları; `docs/raporlar/gece-11-12-aralik.md`); herkese açık site + `/panel` (K-26, `docs/raporlar/herkese-acik.md`; yeni kuralların yayını kullanıcıda); ana sayfa açılışı “εἰς τὴν Πόλιν → İSTANBUL” (K-35, `docs/raporlar/istanbul-adi.md`); açılışın dili bütün sayfalarda (K-36); **Şehrin Hikâyesi** `/tarih` belgeseli (K-37, `docs/raporlar/gece-14-15-aralik.md`, gerçek telefonda denenmedi); tam ekran düzeltmesi, harita ayrıntı karoları, net görseller, fon müziği (K-38, `docs/raporlar/tarih-netlik-muzik.md`); tarihçi anlatımı, okuma harfi Literata, kapanışta dönemli **Şehrin haritası**, site genelinde akıcılık (K-39, `docs/raporlar/tarih-anlatim-harita.md`; açık soru A-25); net arazi ve titremeyen kıyılar: Copernicus GLO-30 yükseltisi, harita yeniden, 1080p uçuşlar (K-40, `docs/raporlar/tarih-arazi-netlik.md`); yeni fon müziği, beş parça birleşik ~18 dk (K-41); **site analizi + öneriler turu** (16 Ara 2026, `docs/raporlar/site-analizi.md`, `arastirma-oneriler.md`, `oneriler-uygulama.md`): hata düzeltmeleri H1–H29, fotoğrafla raf sayımı ve künyeden doldurma (K-46), Sahaf modu + aranan kitaplar (K-47, `wishlist` kuralının yayını kullanıcıda), veri bakımı (K-48), tam yedek (K-45), kabuk sunucuda (K-50), ziyaretçi kataloğu CDN'den (K-51) |
| 11 | İstatistik | 🟡 `/istatistik` (K-49, ECharts K-43; herkese açık, değer bölümü yalnız sahibe) `claude/admiring-euler-bkzlsx`'te, gerçek veriyle canlıda bakılmadı (`docs/raporlar/oneriler-uygulama.md`) |
| 12 | `/tarih` 3B şehir | 🟡 plan: 21 faz (0–20), pilot 1453, “Dersaadet maketi” (K-59, K-60; `docs/tarih-3b/PLAN.md`, teknik ayrıntı `PLAN-TASLAGI.md`, araştırma `docs/tarih-3b/arastirma/`); **Faz 0 ✅** (video oynatma yedeği, atıflar); **Faz 1 ilk sürüm** `/panel/tarih-3b` (K-61: three/webgpu maket, kuralla şehir, kaynak kartları, kalite seviyeleri, ölçüm paneli; `docs/raporlar/tarih-3b-faz-1.md`, veri hattı `scripts/tarih3d/`; gerçek telefonda ölçülmedi); **Faz 2 ✅** ortak motor (K-62: sahne kaydı, kur/kaldır ile bellek başa döner, kamera reçeteleri, GPU kaybında 2B yedek, içerik özetli veri adresleri; `docs/raporlar/tarih-3b-faz-2.md`); **Faz 3 ✅** belgeselde XI. bölüm 3B maketle (K-63: zincir, karadan gemiler, son saldırı; yalnız o bölüme yaklaşınca yüklenir, veri tasarrufunda ve 3B kurulamazsa 2B harita; `docs/raporlar/tarih-3b-faz-3.md`, gerçek telefonda denenmedi); **Faz 4 ✅** simge yapı kiti + hâl anahtarı (K-64, K-65: 17 yapı, 65 hâl, yakın ≤ 15k / uzak ≤ 2k üçgen; yapı vitrini `/panel/tarih-3b/vitrin`; eşlik eden yapı, eski fotoğrafla oran levhaları (3 yapı; 5 aday Commons 429 yüzünden indirilemedi); `docs/raporlar/tarih-3b-faz-4.md`, `tarih-3b-faz-4b.md`); **Faz 5 🟡** şehrin katmanları (K-66: Allmaps harita izleri ve oturtma hatası, Wikidata yer listesi, kıyı durumları K0–K5; 1453 kıyısı düzeltildi: Theodosius limanı Langa bostanı; deneme sayfası `/panel/tarih-3b/harita`; 1786 yolları, 1904 adaları, OSM binaları ertelendi; `docs/raporlar/tarih-3b-faz-5.md`); **Faz 6 🟡** evler ve mahalleler (K-67: on ev stili, beş dönem karışımı, sokak dizisi kuralı Worker'da; 1453 şehri sokaklı Bizans mahalleleri, Galata taş evleri, Üsküdar; vitrinde “Sıradan yapılar”: Sıradan ev ve Mahalle dokusu 1453/1559/1750/1880/~1960; `?evler=50000` yük denemesi; bugünkü binalar ve telefonda 50 bin ev ölçümü bekliyor; `docs/raporlar/tarih-3b-faz-6.md`); **Faz 7 ✅** zaman geçişi `/panel/tarih-3b/zaman` (K-68: MÖ 700 → bugün yıl kaydırıcısı ve İzle; evler gölgelendiricide yükselir ve çöker, kuşak × tür dizileri, 85 çizim çağrısı; dört yangın bandı, 11 kıyı parçası, hayalet izler (Havariyun → Fatih); 127 olaylık liste, seçince kamera olayın yerine uçar; yıl değişimi p95 0,2 ms; gerçek telefonda denenmedi; `docs/raporlar/tarih-3b-faz-7.md`); **Faz 8 ✅** “Şehirde gez” (K-69: `/tarih` kapanışında düğme → tam ekran 3B katman; 4 dönem, 30 yer, yer kartı, arama, küçük harita, ok düğmeleri, klavye, ekran okuyucu için liste; ayakta olmayan evler artık çizilmiyor; gerçek telefonda denenmedi; `docs/raporlar/tarih-3b-faz-8.md`); **Faz 9 ✅** canlılık (K-70: beş gemi türü yılına göre ve dümen suyu, martılar, ev/vapur/ordugâh dumanı, dönem kıyafetiyle yürüyen insanlar; Gez, zaman sayfası (“Canlılık” düğmesi) ve XI. bölüm; Hafif ≤ 8 çağrı, ölçülen 0,2 ms; hareket azaltmada durur; gece ışıkları Faz 10'a; gerçek telefonda denenmedi; `docs/raporlar/tarih-3b-faz-9.md`); **Faz 10 ✅** gök ve ışık (K-71: Güneş ve Ay'ın yeri, evre ve tutulma Meeus'la hesap, `astronomy-engine` yalnız testte denetçi; XI. bölümde 22 Mayıs 1453 tutulmuş Ay doğuşu ve 29 Mayıs şafağı, hesap kartıyla; zaman sayfasında ve Gez'de “Gök” seçimi Maket/Şafak/Öğle/Akşam/Gece, altında hesap kaydı; gece pencere ışıkları; renkler, yıldızlar, iki kat disk temsilî; gerçek telefonda denenmedi; `docs/raporlar/tarih-3b-faz-10.md`); **Faz 11 ✅** Antik ve Bizans bölümleri (K-72: I–X'in 31 harita anı zaman şehrinde, her an kendi yılında, anlar arasında şehir yıldan yıla akar, künyede yıl; akropol, Severus ve Konstantin surları 3B kartlarıyla; X → XI'de 1453 maketine geçiş, verisi önceden iner; kutu dışı 4 an 2B; bölüm başına ≤ 1 MB; gerçek telefonda denenmedi; `docs/raporlar/tarih-3b-faz-11.md`); **Faz 12 ✅** Osmanlı bölümleri (K-73: XII–XIV'ün 8 anı 3B; silüet Salacak'tan, ölçülü çizimle ≤ %5, yükseklikler 3 kat, gök temsilî akşam; Fatih'in şehrinde tek minyatür anı; 1660 yangını günüyle, sonra 1720'ye akış; 9 yeni simge yapı (26); yamaçta yapılar yere oturur; hareket azaltmada ve Hafif'te silüet 2B; gerçek telefonda denenmedi; `docs/raporlar/tarih-3b-faz-12.md`); **Faz 13 🟡** yakın dönem ve bugünkü şehir (K-74: OSM'nin 182 bin bina izi + GEM-15 yüksekliği, 1995'te temsilî evlerin yerini alır, altı bölge × dört düzey, kaliteye göre; Boğaziçi, FSM, Haliç Metro, Atatürk köprüleri, Haydarpaşa, Sirkeci (32 yapı); XV–XVII'de 6 an: Galata Köprüsü, Tünel, 1919 işgal bölgeleri şematik, Boğaz köprüleri; künyede OSM atfı; 1900 dokusu ertelendi; gerçek telefonda denenmedi; `docs/raporlar/tarih-3b-faz-13.md`); **Faz 14 🟡** kanıt katmanı (K-75: “Kanıt” düğmesi ve K, beş düzey renk + desenle (renk körlüğü denetimi), belgesel, zaman, Gez ve 1453'te; lejant, ekran okuyucu listesi; kartta görsel etiketler, nasıl kuruldu (US/USVs/USVn), 3 tartışma; **“Bu sahne nasıl yapıldı”** `/tarih/nasil-yapildi` (170 kart, 82 kaynak); küçük kullanıcı testi yönergesi `docs/tarih-3b/kullanici-testi-kanit.md`, test kullanıcıda; gerçek telefonda denenmedi; `docs/raporlar/tarih-3b-faz-14.md`); **Faz 15 🟡** sertleştirme, **A yolu bitti** (K-76: kare döngüsünün çoğalması düzeldi, geliştirmede bekçi; 10 dk ısınma ve dönem gidip gelmede bellek düz; bağlam kaybında 2B ve Gez'de Yeniden dene; WebGL'siz 2B; 3B veri servis çalışanında `kitaplik-tarih3b`; axe ekranda temiz; açılış başlığı telefonda tek satır, CLS 0,001; LCP normal 4G ~1,0 sn; MOTION.md §8, DESIGN.md §14; gerçek telefon turu kullanıcıda; B yolu (Faz 16+) para ister, sorulmadan başlanmaz; `docs/raporlar/tarih-3b-faz-15.md`); ek (K-77): Boğaz'ın dar yerinde kamera maketin kenarını göstermiyor, gece seçilir; ek (K-78): yamaçta bugünkü binalar kıymıksız yükselir, Haydarpaşa dolgusu kıyı parçası (gar 1908'den sonra karada); **Faz 18 🟡** yakın plan simge yapılar, seçenek (a) para harcamadan (K-79: Ayasofya, Süleymaniye, Sultanahmet, Yeni Cami, Fatih, Şehzade, Mihrimah, Galata Kulesi pencereli, alemli, revaklı; ≤ 40 bin üçgen; yalnız biçimi ayakta/belgeli hâllerde; doku yok, geometri; vitrinde “Yakın plan”; Yüksek'te zaman sayfası, Gez ve belgeselde 700 m'ye yaklaşınca yakın plan, işçide kurulur; gerçek cihazda ölçülmedi; `docs/raporlar/tarih-3b-faz-18.md`); ek (K-80): servis çalışanı işçi betiklerini önbellekten verdiği için her işçi zaman şehri kodunu çalıştırıyordu (Faz 13'ten beri bugünkü binalar ana iş parçacığında kuruluyordu, yakın plan hiç gelmiyordu); işçiler artık SW'ye uğramaz; **serbest gezi `/gez` V13** (K-81, K-82: dört dönemin yürünen şehri; küçük açılış, dokusuz kalmayan evler, sınırlı çizim hızı, 1890 Ayasofya çevresi düzeltildi; kenar yumuşatma ve tam çözünürlük hız için kısılmaz; motor `istanbul-3d` deposunda; gerçek ekran kartında ve telefonda ölçülmedi; `docs/raporlar/gezi-v13-performans.md`); **canlı sahneler** (K-83–K-85, K-87, 31 Ara 2026; 41 sahne, 51 an): `/gez` kalktı, `/tarih`'e yönlenir; belgeselin arkasında bütün şehrin maketi yerine olayın kendi yeri canlanır, “İçeri gir” ile içinde yürünür; motor `components/tarih/sahne/`, üretim hattı `scripts/sahneler/` (`REHBER.md`); yeni sahnede `node scripts/sahneler/donma.mjs <id>` ile hazırlık adımları ölçülür; gerçek ekran kartında ve telefonda ölçülmedi; `docs/raporlar/tarih-canli-sahneler.md`; **sesli anlatım** (K-86, 31 Ara 2026): “İzle”de metinler ve ardından “Biliyor muydunuz?” kutuları (K-90) okunur, perdenin saati sestir; `film.ts` metni değişince o perde sessiz kalır, `npm run scripts:anlatim -- --uret` ile yenilenir; gerçek telefonda denenmedi; `docs/raporlar/tarih-anlatim-sesi.md`; **altın gravür harita** (K-88, 1 Oca 2027): kahverengi kabartma harita ve uçuş videoları kalktı, harita tarayıcıda canlı çizilir (`components/tarih/gravur/`, sahneleme `lib/tarih/gravur.ts`); “İçeri gir” her anın kendi yerinden başlar; harita ya da kurgu değişince `node scripts/tarih/gravur/kareler.mjs`; gerçek ekran kartında ve telefonda ölçülmedi; `docs/raporlar/tarih-gravur-harita.md`; **canlandırma videoları** (K-89, 1 Oca 2027): üç anda anlatımdan sonra yapay zekâ ile üretilmiş temsilî video (`lib/tarih/canlandirma.ts`, `components/tarih/Canlandirma.tsx`); üretim ücretli, bütçe onayı ister; `docs/raporlar/tarih-canlandirma-videolari.md`; **sinema hattı ve yeni insanlar** (K-91–K-93, 2 Oca 2027): 41 sahne film sırasıyla çizilir (`components/tarih/sahne/sinema.ts`, `gorunus.ts`), anlatım sürerken 155 plana kesilir (`kurgu.ts`; `cek.mjs --aday` → `kurgu-secim.json` → `kurgu-yaz.mjs`), insanlar parça parça kurulur ve gerçek hareket kaydıyla oynar (`scripts/sahneler/insan/`, `kadro-yaz.mjs`, elle ayar `kadro-ozel.json`), “Uç” ile havadan gezilir, girişler bölüm sonundadır; gerçek ekran kartında ve telefonda ölçülmedi; `docs/raporlar/tarih-sinema-insan.md` |
