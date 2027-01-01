# DESIGN.md — Tasarım Sistemi: "Dersaadet Kitaplığı"

## 1. Fikir

Gece, eski bir İstanbul kütüphanesi. Ceviz raflar, deri ciltler, varak altın sırt yazıları, kandil ışığı.
Ama bu bir **müze vitrini değil, her gün kullanılan bir araç**. Tema üç katmanda yaşar:

| Katman | Ne | Ölçü |
|---|---|---|
| **Sahne** | Koyu ceviz zemin, çok hafif kâğıt/deri dokusu, kandil sıcaklığında ışık | Her zaman var, fark edilmez |
| **Çerçeve** | Osmanlı cilt sanatından ödünç: **köşebent** (köşe süsü), **zencerek** (zincir bordür), **şemse** (orta madalyon), varak altın kıl çizgiler | Seyrek: başlıklar, odak anları, boş durumlar |
| **İçerik** | Kapaklar, net tipografi, okunaklı künye | Her şeyin önünde. Kapaklar yıldız |

Esin kaynakları (kopyalanmaz, ilham alınır): Osmanlı cilt kapakları (şemse-köşebent düzeni), tezhip
(altın bordürler), Bizans mozaiklerinin altın zemini, İznik çinisinin turkuaz/lapis/mercan üçlüsü,
ebru kâğıdı, eski İstanbul gravürlerinin ince çizgi dili.

## 2. İlkeler

1. **İçerik önce.** Süs, içerikle yarışıyorsa süs gider.
2. **Bir görünüm, bir imza.** Her ekranda en fazla bir "vay" anı. Gerisi sakin.
3. **Altın azdır.** Altın vurgu rengidir: odak, seçim, birincil eylem, eşleşme vurgusu. Yüzey rengi değildir.
4. **Gerçek malzeme hissi, sahte doku değil.** Doku %2–4 opaklıkta, sadece büyük yüzeylerde. Asla metnin arkasında belirgin değil.
5. **Telefon birinci sınıf.** Önce 390px tasarlanır, masaüstü genişletilir. Masaüstü fare/klavye gücünü kullanır.

## 3. Renk token'ları

Kontrast oranları hesaplandı (WCAG 2.1). Token değiştirirsen yeniden hesapla.

### 3.1 Koyu tema "Gece" (varsayılan)

| Token | Değer | Kullanım | Kontrast (zemin `bg` üzerinde) |
|---|---|---|---|
| `--bg` | `#140D08` | Sayfa zemini (ceviz-is) | — |
| `--bg-raised` | `#1E140D` | Paneller, üst çubuk | — |
| `--bg-card` | `#271A11` | Kartlar, giriş alanları | — |
| `--bg-sunken` | `#0E0905` | Kuyular, raf görünümü zemini | — |
| `--text` | `#F3E8D2` | Ana metin (parşömen) | 15.9:1 |
| `--text-2` | `#CDB89A` | İkincil metin | 10.0:1 |
| `--text-muted` | `#A08A72` | Soluk metin, yer tutucu | 5.8:1 (kartta 5.1) |
| `--gold` | `#D9AE48` | Varak: vurgu, odak, birincil eylem | 9.3:1 |
| `--gold-bright` | `#F1D27A` | Altın parıltı, hover | 13.1:1 |
| `--gold-deep` | `#9E7A22` | Altın gölgesi, kenar | dekor |
| `--on-gold` | `#1A1006` | Altın zemin üstü metin | 9.0:1 (altın üstünde) |
| `--lapis` | `#6FA3D6` | Bilgi, bağlantı ikincil (İznik mavisi) | 7.2:1 |
| `--turquoise` | `#4DB6A6` | Başarı (çini turkuazı) | 7.8:1 |
| `--coral` | `#E0705F` | Tehlike/hata (mercan kırmızısı) | 6.1:1 |
| `--amber` | `#E8A23A` | Uyarı (mükerrer vb.) | 8.9:1 |
| `--line` | `#3B291B` | Ayraçlar, kart kenarı (dekoratif) | 1.4:1 (bilgi taşımaz) |
| `--line-strong` | `#5C4330` | Belirgin ayraç | 2.1:1 (bilgi taşımaz) |
| `--border-input` | `#866A4F` | Form alanı çerçevesi | 3.8:1 (kartta 3.4) ✓ 3:1 |
| `--focus` | `#F1D27A` | Odak halkası, 2px + 2px boşluk | 13.1:1 |

### 3.2 Açık tema "Parşömen"

| Token | Değer | Kontrast |
|---|---|---|
| `--bg` | `#F5EDDF` | — |
| `--bg-raised` | `#FCF8F0` | — |
| `--bg-card` | `#FFFDF8` | — |
| `--bg-sunken` | `#EBE0CC` | — |
| `--text` | `#24170D` | 15.0:1 |
| `--text-2` | `#55402D` | 8.4:1 |
| `--text-muted` | `#6F5A45` | 5.6:1 |
| `--gold` | `#8A6510` | 4.6:1 (metin olarak sınırda: sadece ≥ 600 ağırlık veya ≥ 18px) |
| `--on-gold` | `#FFF8E8` | 5.0:1 (altın üstünde) |
| `--lapis` | `#1E4F7E` | 7.3:1 |
| `--turquoise` | `#1D6E63` | 5.2:1 |
| `--coral` | `#9E2F22` | 6.3:1 |
| `--line` | `#E2D4BC` | dekoratif |
| `--border-input` | `#977E5C` | 3.3:1 ✓ |
| `--focus` | `#8A6510` | — |

Token'lar `app/styles/tokens.css` içinde `:root[data-theme='dark']` / `[data-theme='light']` olarak,
Tailwind v4 `@theme` ile eşlenir. Tema seçimi ilk boyamadan önce (inline script) uygulanır, yanıp sönme olmaz.

## 4. Tipografi

| Rol | Font | Ağırlıklar | Kullanım |
|---|---|---|---|
| Display | **Cormorant Garamond** | 600, 700 (+600 italik) | Sayfa başlıkları, detayda kitap adı, büyük sayılar |
| Metin (serif) | **EB Garamond** | 400, 500, 600 | Kart/liste kitap adları, açıklamalar, okunacak metin |
| Arayüz (sans) | **Alegreya Sans** | 400, 500, 700 | Düğmeler, etiketler, form, künye, meta veri, sayılar |
| Süs harfleri | **Cinzel** | 500, 700 | Küçük "kaş" (eyebrow) etiketler, bölüm başlığı üstü, rozetler. Seyrek |

- Hepsi `next/font/google`, `subsets: ['latin', 'latin-ext']` (**Türkçe İ, Ş, Ğ için latin-ext şart**.
  Mevcut sitede Cinzel sadece `latin` yükleniyor: Türkçe harfler yedek fonta düşüyor, düzeltilecek.)
- Alegreya Sans, Garamond ailesiyle aynı hümanist kökten gelir: arayüzde okunaklı, temayla uyumlu.
  Sayılar için `font-variant-numeric: tabular-nums` (liste sütunları, fiyatlar).
- **Belgesel okuma harfi (K-39, yalnız `/tarih`):** anlatım metni **Literata** (değişken ağırlık, düz + italik,
  `latin` + `latin-ext`; `components/tarih/fonts.ts`). x-yüksekliği EB Garamond'dan ~%24 büyük; koyu sahnede,
  görüntünün üstünde uzun okuma için. Boylar: 17,5 px (telefon) · 18,5 (tablet) · 19–21 (masaüstü), satır 1,56–1,6.
  Önceden yüklenmez, sayfa açılınca boşta ısıtılır. Sitenin geri kalanı yukarıdaki dört aileyle; yayılıp
  yayılmayacağı açık soru A-25.

**Ölçek** (mobil → masaüstü, `clamp`):

| Token | Boyut / satır | Font |
|---|---|---|
| `display-xl` | 40→64 / 1.05 | Cormorant 700 |
| `display-l` | 32→44 / 1.1 | Cormorant 700 |
| `display-m` | 26→32 / 1.15 | Cormorant 600 |
| `title` | 20→22 / 1.3 | EB Garamond 600 |
| `body-serif` | 17 / 1.55 | EB Garamond 400 |
| `card-title` | 15→16 / 1.3 | EB Garamond 500 |
| `ui` | 15 / 1.4 | Alegreya Sans 400/500 |
| `ui-s` | 13 / 1.35 | Alegreya Sans 500 |
| `eyebrow` | 11→12 / 1.2, harf aralığı .14em, BÜYÜK | Cinzel 700 |

Mobilde form alanı metni en az 16px (iOS yakınlaştırma yapmasın).

## 5. Boşluk, ızgara, şekil

- **Boşluk ölçeği** (4 tabanlı): 2, 4, 8, 12, 16, 20, 24, 32, 40, 56, 72, 96.
- **Kap genişliği:** içerik 1280px, okuma 720px. Kenar payı: mobil 16, tablet 24, masaüstü 32.
- **Kesme noktaları:** `sm 480` · `md 768` · `lg 1024` (navigasyon değişir) · `xl 1280` · `2xl 1536`.
- **Kapak ızgarası:** `grid-template-columns: repeat(auto-fill, minmax(clamp(140px, 22vw, 176px), 1fr))`, aralık 16/24.
  390px'te 2 sütun (ayarlarda "Sıkı" → 3 sütun).
- **Yarıçap:** `r-xs 2` (kapak köşeleri: kitaplar keskin köşelidir), `r-s 6` (çip, giriş), `r-m 10` (kart, düğme),
  `r-l 16` (panel, sayfa), `r-full`. Kapakların kendisi 2px'ten fazla yuvarlatılmaz.
- **Gölge** (sıcak, kahverengi tonlu, siyah değil):
  - `shadow-1`: `0 1px 2px rgb(10 6 3 / .5)`
  - `shadow-book`: kapaklar için `0 1px 1px rgb(10 6 3/.6), 0 8px 18px -6px rgb(10 6 3/.7)` + sol kenarda 3px cilt sırtı gölgesi (iç gradyan)
  - `shadow-lift`: hover'da `0 18px 40px -12px rgb(10 6 3/.8)`
  - `glow-gold`: odak/seçim `0 0 0 1px var(--gold), 0 0 24px -4px rgb(217 174 72/.35)`
- **Z-index:** taban 0 · yapışkan 10 · üst çubuk 20 · alt çubuk 20 · açılır menü 30 · sayfa/çekmece 40 · iletişim kutusu 50 · bildirim 60.

## 6. Doku ve süsleme

Hepsi `components/ornament/` altında, `aria-hidden="true"`, SVG (tek renk, `currentColor`), animasyona uygun (tek çizgi yol).

| Süs | Ne | Nerede |
|---|---|---|
| `Kosebent` | Osmanlı cilt köşe süsü, 4 köşe varyantı | Odaktaki kart (hover/seçim), detay kapağı çerçevesi, giriş paneli |
| `Zencerek` | Zincir bordür deseni, yatay ayraç | Bölüm ayraçları (sayfa başına en fazla 2) |
| `Semse` | Orta madalyon (badem biçimli) | Boş durumlar, yükleme göstergesi, "mühür" bildirimi |
| `VarakLine` | 1px altın kıl çizgi, uçlarda solan gradyan | Başlık altları, panel kenarları |
| `CiniTile` | İznik çini deseni (karo) | Sadece giriş ekranı ve ana sayfa üst bandı, %3–5 opaklık |
| `Ebru` | Ebru dalgası (WebGL shader veya önceden render edilmiş WebP) | Sadece giriş ekranı arka planı |
| `Skyline` | İstanbul silueti tek çizgi (Ayasofya, Süleymaniye, Galata, Kız Kulesi) | Ana sayfa başlığı, boş katalog |
| `PaperGrain` | `feTurbulence` gürültüsü, %2–3 | `body` arka planı (sabit, `background-attachment: fixed` yerine sabit katman) |

İkonlar: **lucide-react**, `strokeWidth={1.5}`, 20/24px. Temalı 8 özel glif (`components/icons/`):
kitap sırtı, divit (kalem), mühür, kandil, Galata, kubbe, lale, rüzgârgülü. Navigasyon ve boş
durumlarda. Emoji ikon yok.

## 7. Kapak sanatı (kapak yokken veya yüklenirken)

Mevcut `BookCoverArt` bileşeni geliştirilir. Kapağı olmayan veya yüklenmekte olan kitap için,
kitap kimliğinden **belirlenimci** (her seferinde aynı) bir "bez/deri cilt" üretilir:
- Zemin: 8 cilt rengi (ceviz, kestane, bordo, lacivert, zümrüt, mürdüm, hardal, is), kimlikten seçilir.
- Çerçeve: ince altın şemse-köşebent düzeni.
- Ortada kitap adı Cinzel ile 3–4 satır, altında yazar EB Garamond italik.
- Kapak eksik kitaplarda sağ altta küçük "kapak yok" işareti (sadece katalogda değil, detayda "Kapak ekle" düğmesi).
Gerçek kapak yüklenince kapak sanatından **çapraz geçişle** (180 ms) gerçek görsele geçilir.

## 8. Bileşenler

Erişilebilir ilkel bileşenler **Radix UI** üzerine kurulur (Dialog, Popover, DropdownMenu, Tooltip,
Checkbox, Slider, Toggle, Tabs, ScrollArea). Mobil alt sayfalar **vaul**, bildirimler **sonner**,
komut paleti **cmdk** (`ARCHITECTURE.md` §3).

### 8.1 Düğmeler
| Tür | Görünüm |
|---|---|
| `primary` | Varak: `--gold` zemin, üstte %12 açık ince parıltı gradyanı, `--on-gold` metin, Alegreya Sans 700. Hover: `--gold-bright`, 1px yukarı. Basılı: 0.98 ölçek |
| `secondary` | Saydam zemin, 1px `--gold` kenar, `--gold` metin |
| `ghost` | Saydam, `--text-2`, hover'da `--bg-card` |
| `danger` | `--coral` kenar/metin. Onay iletişim kutusunda dolu |
| Boyut | `s` 36 · `m` 44 (varsayılan, dokunmatik asgari) · `l` 52 |
| Yükleniyor | Metin yerinde kalır, solda küçük şemse dönen gösterge, düğme genişliği değişmez |

### 8.2 Form alanları
- Yükseklik 44 (mobil 48), `--bg-card` zemin, 1px `--border-input`, `r-s`. Odakta 1px `--gold` + `glow-gold`.
- Etiket alanın üstünde (yüzen etiket yok). Yardım metni altında `ui-s` `--text-muted`. Hata `--coral` + ikon.
- Sayısal alanlarda `inputmode`, `enterKeyHint`. Para alanında sağda "₺".

### 8.3 Kitap kartı (`BookCard`)
- **Izgara kartı:** kapak (2:3 oranında ayrılmış yer, `object-fit: cover`, `shadow-book`, sol kenarda cilt sırtı
  gölgesi), altında ad (`card-title`, 2 satır kırp), yazar (`ui-s`, `--text-2`, 1 satır), yıl (`ui-s`, `--text-muted`).
  Hover (fare): kapak 6px yükselir, 3D eğim en fazla 6°, altın kenar parıltısı kapak üstünden geçer, köşebentler belirir.
  Seçim modunda sol üstte onay kutusu (44px dokunma alanı).
- **Liste satırı:** 56px küçük kapak, ad (EB Garamond 500), yazar · yayınevi · yıl (Alegreya Sans), sağda raf rozeti. 64px yükseklik.
- **Raf görünümü (sırt):** kitap sırtı genişliği sayfa sayısından (12–44px), yüksekliği ebattan (sizeClass),
  rengi `coverColor`'dan (yoksa kimlikten), sırtta dikey yazılmış ad (Cinzel, varak altın). Raf: ceviz tahta
  (CSS gradyan + ince gölge), her 1 rafta ekran genişliği kadar kitap. Sırta dokununca kitap raftan
  çekilip kapağını gösterir (`MOTION.md` İmza 4).

### 8.4 Arama çubuğu
- Yükseklik 52, `r-full` değil `r-m`, solda büyüteç, sağda temizle ve (masaüstü) `/` kısayol ipucu kutucuğu.
- Odakta genişler (masaüstü üst çubukta 320 → 560px), altın kenar.
- Öneri açılır listesi: gruplar (Yazarlar, Yayınevleri, Kitaplar), klavyeyle gezilebilir (cmdk).

### 8.5 Eşleşme vurgusu
`mark`: zemin yok, `--gold-bright` metin rengi, 2px altın alt çizgi (`text-decoration-thickness: 2px; text-underline-offset: 3px`).

### 8.6 Filtreler
- Masaüstü: solda 280px yapışkan panel, bölümler açılır-kapanır, aranabilir listeler (ilk 8 + "Tümünü göster").
- Mobil: "Filtrele (3)" düğmesi → vaul alt sayfası (%90 yükseklik), altta yapışkan "1.204 kitabı göster" düğmesi
  (sayı canlı). Sürükleyerek kapanır.
- Seçili filtreler katalog üstünde çip satırı (yatay kaydırılır), her çipte ×, sonda "Temizle".
- Yıl aralığı: çift tutamaklı kaydırıcı, üstünde on yıl histogramı (sütunlar seçili aralıkta altın).

### 8.7 İletişim kutusu ve sayfa
- İletişim kutusu: `--bg-raised`, `r-l`, köşebent süslü üst kenar, arka plan `rgb(8 5 2 / .7)` + 4px blur.
- Mobilde iletişim kutuları alt sayfa olarak açılır (vaul).

### 8.8 Bildirim ("mühür")
sonner, özel tema: `--bg-raised`, solda küçük mühür/şemse ikonu (başarıda turkuaz, hatada mercan),
`ui` metin, "Geri al" eylemi altın metin düğme.

### 8.9 Boş durumlar
Ortalanmış: tek çizgi glif/illüstrasyon (Skyline parçası, şemse, raf), `display-m` başlık, bir cümle
açıklama, bir eylem. Örnekler:
- Arama sonucu yok: "Bu raflarda bulamadım." + öneriler (yazımı kontrol et, filtreleri temizle, Kâtibe sor).
- Raf tanımlı değil: "Henüz raf yok." + "Raf ekle" (3D kütüphane planına götürür; tek salon, K-58).
- Çöp kutusu boş: "Çöp kutusu boş."

### 8.10 İskeletler
Kart biçiminde, `--bg-card` zemin üstünde soldan sağa yavaş altın parıltı (1.6 s). 300 ms'den kısa yüklemede gösterilmez.

### 8.11 Navigasyon
- **Üst çubuk (masaüstü):** 64px, `--bg-raised` + alt kenarda `VarakLine`. Logo: küçük şemse + "İstanbul Kitaplığı" (Cormorant 700).
  Aktif sekme: altın metin + altında 2px altın çizgi (sekmeler arasında kayarak geçer).
- **Alt sekme çubuğu (mobil):** 64px + `env(safe-area-inset-bottom)`, 5 öğe, ortadaki "+" 56px altın daire,
  çubuktan 12px taşar. Aktif öğe: altın ikon + etiket. Kaydırırken gizlenmez (sabit erişim önemli).
- **Mobil üst çubuk:** 52px, sayfa başlığı + arama ikonu + menü. Katalogda aşağı kaydırınca küçülür.

## 9. Duyarlı davranış

| Öğe | 390px | 768px | 1440px |
|---|---|---|---|
| Navigasyon | Alt sekme + üst ince çubuk | Alt sekme | Üst çubuk |
| Katalog filtre | Alt sayfa | Alt sayfa | Sol panel |
| Kapak ızgarası | 2 sütun (sıkı: 3) | 4 sütun | 6–7 sütun |
| Kitap detayı | Kapak üstte tam genişlik | Kapak solda | Kapak solda yapışkan, künye sağda |
| Form | Tek sütun, yapışkan alt kaydet | İki sütun | Kapak solda yapışkan, form sağda |
| Kâtip | Tam ekran sohbet | Ortalanmış 720px | Ortalanmış 720px + sağda seçili kitap önizlemesi |

Dokunmatikte hover efektleri yok (`@media (hover: hover)` içinde). Uzun basma = seçim.

## 10. Erişilebilirlik

- Semantik HTML (`nav`, `main`, `search` rolü, `button` gerçek düğme). Kartlar tek bağlantı (iç içe bağlantı yok).
- Odak halkası her etkileşimli öğede görünür (`:focus-visible`, 2px `--focus` + 2px ofset).
- Sanal listede klavyeyle gezinme: ok tuşları ızgarada hücre değiştirir, Enter açar.
- Görsellerin `alt`'ı: "‹Kitap adı› kapağı". Kapak sanatı `aria-hidden` + görünmez metin.
- Canlı bölgeler: sonuç sayısı, bildirimler, yükleme ilerlemesi.
- `prefers-reduced-motion`: `MOTION.md` §6.
- Renk tek başına bilgi taşımaz (hata = renk + ikon + metin).

## 11. Metin ve ses tonu

Sıcak, kısa, insan gibi. Tema küçük dokunuşlarla (kâtip, raf, cilt), abartısız. Ünlem yağmuru yok.

| Durum | Evet | Hayır |
|---|---|---|
| Kayıt başarılı | "Kitaplığa eklendi." | "Harika! 🎉 Kitap başarıyla eklendi!!" |
| Arama boş | "Bu raflarda bulamadım." | "Sonuç bulunamadı." |
| Silme onayı | "Çöp kutusuna taşınsın mı? Sonradan geri alabilirsin." | "Emin misiniz?" |
| Hata | "Kapak yüklenemedi. Bağlantını kontrol edip tekrar dene." | "Error 403: storage/unauthorized" |
| Çevrimdışı | "Çevrimdışısın. Son senkronize katalog gösteriliyor." | "Ağ hatası!" |

Hitap "sen". Düğmeler fiil ("Kaydet", "Rafa ata", "Geri al").

## 12. Kalite çıtası (her faz sonunda kontrol)

- [ ] Ekran 390px ve 1440px'te, koyu ve açık temada, gerçek veriyle kontrol edildi (Playwright ekran görüntüleri rapora eklendi)
- [ ] Yatay taşma yok (390px'te `document.documentElement.scrollWidth === 390`)
- [ ] Dokunma hedefleri ≥ 44px, aralarında ≥ 8px
- [ ] Odak sırası mantıklı, her öğede görünür odak
- [ ] Kontrast: metin ≥ 4.5:1, büyük metin/form çerçevesi ≥ 3:1
- [ ] Yükleniyor / boş / hata / çevrimdışı durumları tasarlandı
- [ ] Yerleşim kayması yok (CLS < 0.05), kapak alanları ayrılmış
- [ ] Animasyonlar `prefers-reduced-motion`'da sadeleşiyor
- [ ] Türkçe karakterler tüm fontlarda doğru (İ, ı, Ş, ş, Ğ, ğ özellikle Cinzel'de)
- [ ] Konsolda hata/uyarı yok
- [ ] `/impeccable audit` + `critique` bulguları değerlendirildi
- [ ] "Yapay zekâ kokusu" listesi (§13) temiz

## 13. Yasaklar (yapay zekâ kokusu ve kostüm)

- Üç eşit kartlık jenerik ızgaralar (ana sayfada asimetrik düzen tercih et)
- Her bölümde aynı "aşağıdan solarak gelme" animasyonu
- Mor/mavi gradyanlar, glassmorphism, neon parıltı
- Emoji ikonlar, "🚀", "✨" süslemeleri
- Uydurma metin/rakam ("2.200+ cilt" gibi sabit yazılar: sayılar canlı veriden)
- Her öğede altın kenar (altın azdır)
- Okunmayı zorlaştıran süslü font kullanımı (Cinzel'le paragraf, Cormorant'la 13px metin)
- Arka planda belirgin desen + üstünde metin
- Rastgele dönen/zıplayan dekoratif öğeler
- Bağlamsız "Bizans" klişeleri: her yerde haç, kartal, mozaik. Tema ima edilir, bağırılmaz

## 14. `/tarih` 3B sahnesi: görünüm dili (K-59 … K-76)

Belgesel sahnesi **hep koyu** (K-37). 3B maket bu sahnenin içinde durur; tema kuralları (§2, §13) ona da uyar.

- **“Dersaadet maketi”** (K-60): 2B haritanın deri tonlu arazisi ve koyu denizi üstünde boyasız alçı konut; belgeli simge
  yapılar kendi malzeme renginde; tek, sıcak, alçak güneş. Belirsizlik malzemeyle söylenir: belgeli = boyalı,
  temsilî = alçı, bilinmeyen = hayalet + altın kontur. Ayrıntı kanıtı aşmaz: `temsilî` nesnede pencere, süs, yazı ya da
  gerçekçi doku yok.
- **Künye her sahnede** (“Canlandırma · yıl · kaynaklara dayalı maket”, gök hesaplıysa “gök hesap”, OSM varsa ODbL
  atfı). Sahnenin ekran görüntüsü künyesiz alınamaz.
- **Etiketler** DOM'da: koyu yarı saydam hap (%78), Cinzel büyük harf 12 px, alt satırı EB Garamond italik; işaretler
  altın kenarlı. Anlatım metni sahnenin üstünde değil kendi bandında.
- **Kanıt katmanı** (K-75): beş düzey hem renk hem desenle; renk körlüğünde ayrışır (en kötü komşu ΔE 12,7). Renkler
  sahneye özel, sitenin token'larına girmez:

  | Düzey | Renk | Desen | Nasıl kuruldu |
  |---|---|---|---|
  | Ayakta | `#F1D27A` altın | dolu | US (bulunan) |
  | Belgeli | `#D76F0D` turuncu | dolu | USVs (kanıttan) |
  | Güçlü tahmin | `#258ED8` mavi | tarama | USVs (kanıttan) |
  | Temsilî | `#ACA8A8` gri | nokta | USVn (benzerlerinden) |
  | Bilinmiyor | `#9D5285` mor | kafes, hayalet | kurulmadı |

- **Telefonda** (≤ 640 px) sahne araç çubukları yalnız simge (44 px), lejant sahnenin kendi düğmelerini örtmez; Gez'de
  lejant küçük haritanın solunda tek sütun.
- **Gravür harita** (K-88): belgeselin ve kapanışın haritası koyu zeminde altın çizgi: eş yükselti taraması, kıyı boyunca
  iki ince su çizgisi, temsilî evler çizgiyle aynı tonda. Simge yapılar taş, kiremit ve kurşun tonlarında, tek sıcak ışıkta. Sıcak
  kırmızı ordu, zincir ve yangının, mavi suyun ve akarsuyun rengidir; tek ayrık 1919'un işgal bölgeleri.
- **Levha:** yerin üstünde ince direk, ad (Cinzel), altında yıl ve tek satır bilgi. Sığmayan levha gizlenir, üst üste binmez. Metin kartının ve düğmelerin altına girmez.
- **Canlandırma videosu** (K-89): yatay ekranı kaplar; dik ekranda enine dolan 5:4 kutu, üst ve alt kenarı zemine karışır. Sol altta
  (dikte altında) adı ve “Temsilî · yapay zekâ ile üretildi” yazısı video boyunca kalır.
- **İmza anı tek:** XIII. bölümün minyatürü (K-73). Uçuşlar, yıl akışı ve canlılık imza sayılmaz, süs gibi de
  kullanılmaz.
