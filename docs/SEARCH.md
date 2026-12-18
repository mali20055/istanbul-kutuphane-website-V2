# SEARCH.md — Arama, Filtre ve Sıralama

Bu uygulamanın varlık sebebi: **"Bu kitap bende var mı?" sorusuna kesin cevap.** Kullanıcı Android
uygulamasında kitap varken adını yazdığı halde bulamıyordu. Bu belge önce nedenini kanıtlar, sonra yeni
motoru tanımlar.

## 1. Eski uygulama neden kitapları kaçırıyordu (kanıtlı)

Android'deki `BookSearchEngine.kt` aşamalı çalışıyor: bir aşama **tek bir sonuç bile** bulursa durur,
sonraki aşamalara geçmez. Kodu okuyup gerçek veriyle (Temmuz yedeği, 2.317 kitap) emüle ettik:

**Hata 1: "Tam eşleşme" tuzağı (en büyük sebep).** Aşama 0, sorgu bir kitabın adına/yazarına/yayınevine
*birebir eşitse* sadece o kitabı döndürüp duruyor. Bu kontrol tek kelimelik sorgularda da çalışıyor:

| Sorgu | Koleksiyonda eşleşen | Eski uygulama gösteriyor | Neden |
|---|---|---|---|
| `bizans` | 53 | **1** | Adı tam "BİZANS" olan kitap bulundu, durdu |
| `beyoglu` | 37 | **1** | Adı tam "Beyoğlu" olan kitap |
| `istanbul` | 1.617 | **9** | Adı tam "İSTANBUL" olan 9 kitap |
| `akif aydin` | 11 | **1** | Şapkasız yazılmış tek kayıtta ifade eşleşti, durdu. "ÂKİF" yazılanlar zaten bulunamıyor (Hata 3) |
| `evliya celebi seyahatnamesi` | 6 | **1** | Tam ifade eşleşmesi |

**Hata 2: 50 sonuç sınırı.** FTS aşaması `LIMIT 50` ile kesiliyor. `bogazici` 76 kitapta geçiyor,
en fazla 50'si görünür.

**Hata 3: Şapkalı harfler katlanmıyor.** Normalizer `Â Î Û`'yu düz harfe çevirmiyor. `humayunu`
araması "HÜMÂYUNU"yu, `seyahatname` araması "SEYAHATNÂMESİ"ni kaçırıyor (140 kayıt etkileniyor).

**Hata 4: Noktalama boşluksuz siliniyor.** "M.ORHAN" → "morhan", "KÜLTÜR,SANAT" → "kultursanat".
`orhan` veya `sanat` kelime-başı eşleşmesi kaçıyor (160 kayıt).

**Hata 5: Tek harfli terimler atılıyor** (`length >= 2`). "CİLT I", "II. ABDÜLHAMİD" gibi aramalar zayıflıyor.

Sonuç: aynı 22 test sorgusunda eski motorun emülasyonu çoğu sorguda kitapların küçük bir kısmını
buluyor. Önerilen motor hepsini buluyor (§9, `reference/search-golden-queries.json`).
(Not: emülasyon basitleştirilmiştir, eski motorun "fuzzy" aşaması emüle edilmedi. Yukarıdaki
1, 2 ve 3 numaralı hatalar doğrudan koddan okunmuştur.)

## 2. İlkeler

1. **Hiçbir şey gizlenmez.** Tüm terimleri içeren her kitap sonuçtadır. Sıralama iyileşir ama
   sonuç kümesi asla erken kesilmez. Sınır yok (sanal liste 2.300 sonucu rahat taşır).
2. **Türkçe ve tarihi yazıma toleranslı.** İ/ı/I/i, ş/s, ğ/g, ç/c, ö/o, ü/u, â/a, î/i, û/u eşdeğer.
   Kesme işaretli ekler ("İstanbul'un"), tire ("Kasr-ı"), yapışık noktalama ("M.Orhan") doğru bölünür.
3. **Yazım hatası affedilir, ama doğru eşleşme önce gelir.** Kesin > önek > bulanık (fuzzy).
4. **Anlık.** Her tuş vuruşunda < 50 ms (prototipte 2.317 kitapta ortalama 0,6 ms, indeks kurulumu 73 ms).
5. **Açıklanabilir.** Eşleşen kısım vurgulanır. Gevşetilmiş sonuçta neden gevşetildiği söylenir.

## 3. Mimari

- Tüm katalog istemcide (2.300 kayıt ≈ 1 MB). Arama tamamen istemcide, çevrimdışı da çalışır.
- **MiniSearch** (tam metin indeks, önek, bulanık, alan ağırlıkları) + kendi `fold`/`tokenize` fonksiyonlarımız.
- İndeks, Firestore dinleyicisinden gelen değişikliklerle **artımlı** güncellenir
  (`add`/`replace`/`discard`). Her değişiklikte baştan kurulmaz.
- Kod: `lib/search/` → `fold.ts`, `tokenize.ts`, `synonyms.ts`, `queryParser.ts`, `engine.ts`,
  `highlight.ts`, `facets.ts`, `sort.ts`. Her biri saf ve test edilebilir.
- Ana iş parçacığı yeterli (0,6 ms). 10.000 kitabı geçerse Web Worker'a taşınabilir.
- **Referans uygulama:** `docs/reference/search-prototype.mjs`. Bu belgedeki davranışın çalışan,
  gerçek veride test edilmiş hali. TypeScript'e taşı, iyileştir, ama altın testleri kırma.

## 4. Normalizasyon hattı

### 4.1 `fold(s)`
1. Elle eşleme: `İ I ı → i`, `Ğ ğ → g`, `Ş ş → s`, `Ç ç → c`, `Ö ö → o`, `Ü ü → u`, `Â â → a`, `Î î → i`, `Û û → u`
2. `normalize('NFD')` + birleşik işaretleri sil (`\p{M}`): diğer aksanlar (é, ä…)
3. `toLowerCase()` (eşleme sonrası dil bağımsız)

> Önemli: `toLocaleLowerCase('tr')` kullanma. "I" → "ı" olur ve "i" ile eşleşmez. Biz her şeyi "i"ye katlıyoruz.

### 4.2 `tokenize(text)`
1. `fold` uygula
2. Harf/rakam/kesme/tire dışındaki her karakterden böl (nokta, virgül, eğik çizgi, parantez, iki nokta, & …)
   → "m.orhan" → `m`, `orhan`; "kultur,sanat" → `kultur`, `sanat`
3. Kesme veya tire içeren kelime: hem parçaları hem birleşik hali
   → "istanbul'un" → `istanbul`, `un`, `istanbulun`; "kasr-i" → `kasr`, `i`, `kasri`
4. Roma rakamı (ii–xxi) ise Arap karşılığını da ekle: `xix` → `xix`, `19`
5. Tek harfli belirteçler indekste kalır (sorguda tek başına arandığında önek araması yapılmaz)

### 4.3 Eşanlamlılar / kısaltmalar (`synonyms.ts`)
Sorgu tarafında açılır (indeks değişmez):

| Sorgu | Açılım |
|---|---|
| `ibb` | istanbul büyükşehir belediyesi |
| `yky` | yapı kredi |
| `ito` | istanbul ticaret odası |
| `ttk` | türk tarih kurumu |
| `isbank`, `is bankasi` | türkiye iş bankası |
| `kollektif`, `kolektif` | ikisi birbirine |

Liste genişletilebilir. Kullanıcı ileride ayarlardan ekleyebilir (v1.1).

### 4.4 Geri çağırma genişletmeleri (11 Ara 2026, `lib/search/stem.ts`, `engine.ts`)
Sonuç kümesini yalnızca **genişletir**; temel doğruluk kümesi (§9) aynen korunur.

- **Ek atma (sorgu tarafı):** yazılan biçim kitaplıkta hiçbir belirtecin başında geçmiyorsa kökleri de
  önek olarak aranır: "yalılarıyla" → `yali`, "sokağındaki" → `sokak`, "kitabı" → `kitap` (ünsüz
  yumuşaması geri alınır). Yazılan biçim geçiyorsa kök eklenmez ("evliya" yazana "evlilik" gelmez).
- **Bitişik ↔ ayrı yazım:** dizine yan yana kelimelerin birleşik hali de girer ("Sultan Ahmet" →
  `sultanahmet`); sorguda yan yana iki kelime birleşik olarak da denenir ("boğaz içi" → `bogazici`).
- **Kesme:** sorguda kesmeden sonrası çekim ekidir; "istanbul'un fethi" kesmesiz "İstanbul Fethi"ni de bulur.
- **Roma ↔ Arap rakamı iki yönde:** "xix yüzyıl" hem "XIX." hem "19." yazılanı bulur (önceden yalnız biri).
- **ISBN** (tireli/tiresiz) ve **yayın yılı** ("1985") aranabilir; yıl sadece tam eşleşir.
- Gevşetme (VE boşsa VEYA) kelime kelime yapılır.

## 5. Sorgu dili

Serbest metin her zaman çalışır. İleri kullanıcı için (arama kutusunun altında ipucu satırı ve `?` yardım):

| Yazım | Anlam |
|---|---|
| `galata kulesi` | Tüm kelimeler (VE), her alanda |
| `"altın yıllar"` | Tam ifade (ardışık, katlanmış) |
| `yazar:ortaylı` | Sadece yazar alanı (`yazar:`, `y:`) |
| `yayınevi:iletişim` | Sadece yayınevi (`yayınevi:`, `yayinevi:`, `yay:`) |
| `ad:bizans` | Sadece kitap adı (`ad:`, `başlık:`) |
| `yıl:1990-2000`, `yıl:<1950`, `yıl:2010` | Yıl aralığı (filtreye dönüşür, çip olarak görünür) |
| `1950-1970` | Çıplak yıl aralığı: iki uç da yıla benziyorsa yayın yılı süzgeci (16 Ara 2026) |
| `raf:A-03` | Raf kodu. Harf ve rakam öbekleriyle karşılaştırılır, baştaki sıfırlar önemsiz: `raf:A-3` A-03'ü bulur, A-30'u bulmaz; `raf:A1` A1-1'i bulur, A10-1'i bulmaz |
| `etiket:mimari` | Etiket |
| `-dergi` | Hariç tut |
| `-yazar:ortaylı`, `-raf:A1`, `-etiket:imzalı` | Alanlı dışlama (16 Ara 2026; önceden olumlu süzgeç sanılıyordu) |
| `9789750800016`, `975-08-0001-2` | ISBN: **birebir** eşleşme, ISBN-10 ↔ ISBN-13 çevrilir. Yalnız 10 ya da 13 hane ISBN sayılır |
| `istanb*` | Açık önek (zaten varsayılan) |

Tırnak içindeki ifadede Roma rakamı Arap karşılığına çevrilerek karşılaştırılır: `"II. Abdülhamid"` ile
`"2. Abdülhamid"` aynı kitabı bulur. İfade alanlar arasında (addan yazara) taşmaz.

Ayrıştırıcı hataya dayanıklıdır: tanımsız `xyz:` öneki düz metin sayılır. Tırnak kapanmamışsa satır sonuna kadar ifade.

## 6. Eşleştirme ve sıralama

**Alanlar ve ağırlıklar:** `title` ×3 · `author` ×2 · `publisher` ×1 · raf kodu ×1 · etiketler ×1.5 · `description` ×0.2

**Terim başına eşleşme:**
- Önek: terim uzunluğu ≥ 2 ise
- Bulanık: ≥ 5 harf → %20 düzenleme mesafesi, 4 harf → 1, ≤ 3 → yok. **Rakam içeren terimde bulanıklık yok**
  (16 Ara 2026): `1985` 1975'i, bir ISBN başka bir ISBN'i bulmaz. Yayın yılı belirteci (`y1985`) önek de almaz.
- MiniSearch ağırlıkları: kesin 1, önek 0,375, bulanık 0,45 (varsayılanlar, testle ayarlanabilir)

**Birleştirme:** varsayılan VE. Sonuç sıfırsa otomatik VEYA'ya geçilir ve kullanıcıya söylenir
("Tüm kelimeleri içeren kitap yok, en yakın sonuçlar"). Sonuç asla sessizce boş kalmaz: VEYA da boşsa
"Bulunamadı" ekranı + öneriler (yazımı kontrol et, filtreleri temizle, Kâtibe sor).

**Sonradan skor artırma** (ilgi sıralaması):
- Ad veya yazar sorguyla birebir aynı (katlanmış): ×5
- Ad veya yazar sorguyu kelime sınırında ardışık ifade olarak içeriyor: ×3
- Adın ilk kelimesi sorgunun ilk terimiyle başlıyor: ×1,3
- Eşitlikte: Türkçe alfabetik ad

**İlgi dışı sıralamalar** (kullanıcı seçerse) eşleşme kümesini değiştirmez, sadece sırayı değiştirir.
Türkçe alfabetik: `new Intl.Collator('tr', { sensitivity: 'base', numeric: true })` → "İstanbulum 9" < "İstanbulum 38".
Tarihsiz/yılsız kayıtlar her yönde **sona**.

## 7. Filtreler ve fasetler

Filtreler arama sonucuna uygulanır (önce arama, sonra filtre). Her faset seçeneğinin yanındaki sayı,
**diğer fasetler uygulanmış ama bu faset uygulanmamış** küme üzerinden hesaplanır (standart çoklu seçim
faset mantığı). 2.300 kayıtta bu hesap < 5 ms.

| Faset | Kaynak | Not |
|---|---|---|
| Yazar | `authors[]` (bölünmüş) | Aranabilir liste, sayıya göre sıralı, "Kollektif" ayrı |
| Yayınevi | `publisher` (trim) | Aranabilir. Varyantlar (sondaki boşluk) birleşik |
| Yıl | `year` | Aralık kaydırıcı + on yıl histogramı |
| Ebat | `sizeClass` | Cep / Orta / Büyük / Albüm, altında ham değerler |
| Raf | `shelfId` → raf (tek salon, K-58) | Tanım varsa |
| Etiket | `tags[]` | Tanım varsa |
| Akıllı | türetilmiş | Kapak eksik · Raf atanmamış · Açıklaması olan · Son 30 gün |

URL biçimi (nuqs): `/katalog?q=bizans&yazar=ilber-ortayli,celik-gulersoy&yil=1990-2010&ebat=orta&sira=yil-azalan&gorunum=liste`

## 8. Vurgulama

`highlight(original, queryTerms)`: katlanmış metindeki eşleşme konumlarını **orijinal metne** geri
eşler (katlama karakter sayısını değiştirebilir, ör. "İ" → "i̇" tuzağı. Kendi eşlememiz 1:1 tutulur,
NFD adımı için konum haritası tutulur). Görüntüleme `formatTitle` sonrası metinde yapılır. Eşleşen
parçalar `<mark>` (altın alt çizgi, `DESIGN.md` §8.5).

## 9. Testler

**Altın testler:** `docs/reference/search-golden-queries.json` → `tests/search/golden.test.ts`.
Her sorgu için: sonuç sayısı ≥ `beklenenEnAz` ve `mutlakaIcermeli` listesindeki tüm kimlikler sonuçta.
Test verisi: `scripts/export-fixture.mjs` ile canlı veriden `.data/fixtures/books.json` (git'e girmez).
Fixture yoksa test atlanır ve uyarı verir (CI'da eski yedekten küçük bir anonim fixture kullanılabilir).

**Temel doğruluk testi (sayılardan bağımsız):** her altın sorgu için fixture üzerinde "her sorgu
kelimesi (eşanlamlılar açılmış) ad/yazar/yayınevi belirteçlerinden birinin başında geçiyor" kümesi
hesaplanır. Motorun bu kümeye **%100 geri çağırma** yapması şarttır (prototipteki `truth()`).
Canlı veride kitap silindiyse `beklenenEnAz` tutmayabilir, bu test yine geçerlidir.

**Birim testleri:**
- `fold`: tüm Türkçe ve şapkalı harfler, "İ" tuzağı, karışık metin
- `tokenize`: kesme, tire, yapışık noktalama, Roma rakamı, sayı+nokta ("1.KİTAP")
- `queryParser`: tüm sözdizimi, bozuk girdi
- `highlight`: katlanmış konum → orijinal konum, çoklu eşleşme, örtüşme
- `sort`: Türkçe sıralama (Ç, Ğ, İ, Ö, Ş, Ü doğru yerde), sayısal ("9" < "38"), tarihsizler sonda

**Performans testi:** 2.317 kayıtta indeks kurulumu < 300 ms, sorgu p95 < 10 ms (CI makinesinde).

Temmuz yedeğindeki karşılaştırma (önerilen motor / eski uygulama emülasyonu / beklenen en az):

```
bizans                       53 /    1 / 53
beyoglu                      42 /    1 / 37
istanbul                   1618 /    9 / 1617
akif aydin                   11 /    1 / 11
humayunu                      3 /    0 / 2
evliya celebi seyahatnamesi   6 /    1 / 6
bogazici                     84 /   50 / 76
yky                          66 /    4 / 66
ilber ortyli (yazım hatası)  10 /    0 / 8
```

## 10. Arama arayüzü ayrıntıları

- Arama kutusu her ekranda bir dokunuş uzaklıkta (masaüstü `/`, mobil üst çubuk ikonu, ana sayfada büyük kutu).
- Yazarken: anında sonuç. Mobilde klavye "Ara" tuşu klavyeyi kapatır, sonuçlar kalır.
- Boşken: son aramalar (silinebilir) + "Deneyebileceklerin" (koleksiyondan türetilmiş: en kalabalık
  yazarlar/yayınevleri).
- Öneri açılır listesi (≥ 2 harf): yazar ve yayınevi önerileri ("Yazar: İlber Ortaylı · 8 kitap"),
  ilk 5 kitap, "Tüm sonuçları gör (53)".
- Sonuç sayısı değişimi animasyonlu, kartlar yeniden dizilirken akışkan (`MOTION.md` İmza 3).
- `mark` vurguları erişilebilir: ekran okuyucu için sonuç sayısı `aria-live="polite"`.
