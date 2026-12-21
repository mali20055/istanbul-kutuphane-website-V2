## Tarih 3B — Faz 14 raporu: kanıt katmanı ve “Bu sahne nasıl yapıldı”

Tarih: 21 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-75 · Önceki teslimat: `docs/raporlar/tarih-3b-faz-13.md`

### 1. Özet

Maketteki her şeyin ne kadarının bilindiği artık bir düğmeyle görünüyor. **Kanıt** düğmesi (klavyede **K**)
şehri kartların düzeyine göre boyar: beş düzey, beş renk, renk körlüğünde de ayrışsın diye her birinin ayrı deseni.
Yanında bir lejant, düzey başına sayılar ve ekran okuyucu için sahnedeki nesnelerin listesi açılır; listeden bir
yapı seçilince kaynak kartı açılır.

- **Her yerde:** belgeselin bütün 3B anları (oynatma çubuğunda düğme), zaman sayfası, “Şehirde gez”, 1453 deneme
  sayfası. Belgeselde katman açık kalır: bir 3B andan ötekine geçince kapanmaz.
- **Kaynak kartı büyüdü:** düzey örneği, görsel etiketler (canlandırma, temsilî, varsayım, bugünden), “nasıl
  kuruldu” satırı (Extended Matrix'in US / USVs / USVn ayrımı) ve tartışmalı yapılarda **Tartışma** bölümü.
- **Üç tartışma yazıldı:** Büyük Saray'ın köşkleri nerede ve nasıldı, Konstantin Sütunu'nun heykeli hangi yıl düştü
  (1106 / 1150), Havariyun nasıl görünüyordu. Her görüşün kaynağı ve hangisini neden seçtiğimiz kartta.
- **Yeni sayfa `/tarih/nasil-yapildi`:** maketin yöntemi ve dürüstlük kaydı. 170 kartın hepsi, 82 kaynak, beş düzey,
  veriler, tartışmalar, “yapmadıklarımız”. Sunucuda çizilir; belgeselin künyesinden ve her lejanttan bağlantı.
- **Küçük kullanıcı testi yönergesi:** `docs/tarih-3b/kullanici-testi-kanit.md` (5–8 kişi, 7 soru, kayıt tablosu,
  başarı ölçütü). Testi kullanıcı yapacak; sonuç bir sonraki oturumda uygulanır.
- Yeni npm bağımlılığı yok. Katman bir malzeme değişimidir: çizim çağrısı ve üçgen sayısı artmaz.

### 2. Model (14a)

`lib/tarih3d/kanitKatmani.ts` (yeni) ve `lib/tarih3d/kanit.ts`:

| Düzey | Renk | Desen | Anlamı |
|---|---|---|---|
| Ayakta | parlak altın `#f1d27a` | dolu | bugün duruyor ya da kazıyla ölçülü |
| Belgeli | kiremit `#d76f0d` | dolu | açık çağdaş kaynak (ölçülü çizim, ayrıntılı tarif, harita) |
| Güçlü tahmin | mavi `#258ed8` | eğik çizgi | kaynak var ama bulanık; benzerleriyle tamamlandı |
| Temsilî | gri `#aca8a8` | nokta | böyle yapılar vardı; tek tek bunlar değil |
| Bilinmiyor | mor `#9d5285` | kafes | kaynak yok ya da çelişiyor; bir öneri gösteriyoruz |

- **Kartın düzeyi en zayıf iddiasıdır** (`overall`). Bugün ayakta duran Ayasofya'nın 1453 kartı bu yüzden “güçlü
  tahmin”: maketteki kütlesi sadeleştirildi.
- **Renk denetimi** (`tests/unit/tarih3d-kanit.test.ts` ve palet doğrulayıcı, koyu zemin `#1b1510`): normal görüşte en
  kötü çift ΔE 17,7 (≥ 15), renk körlüğünde en kötü 12,7 deutan, 13,7 tritan (≥ 8); zemine kontrast her renkte ≥ 3:1.
  Doğrulayıcı açıklık ve doygunluk uyarısı veriyor: gri bilerek renksiz (temsilî, bir iddia taşımaz), altın bilerek
  en parlak (en güçlü düzey). Belgeli ile ayakta aynı desende (dolu): ikisi de “biliniyor”, renk ve lejant ayırır.
- **Nasıl kuruldu** (`kurulusTuru`): biçim iddiasından. Ayakta → bulunan (US); belgeli ve güçlü tahmin → kanıttan
  kuruldu (USVs); temsilî → benzerlerinden kuruldu (USVn); bilinmiyor → kurulmadı, yalnız yer (hayalet). Eşleme
  araştırma 16 §8'den.
- **Görsel etiketler** (`gorselEtiketler`): her kart “canlandırma”; temsilî kart “temsilî”; tartışmalı kart
  “varsayım”; bugünkü şehrin kartı “bugünden”. “Yapay zekâ” etiketi tanımlı ama hiçbir kartta yok (K-37); test bunu
  denetler.
- **Sahnedeki nesnelerin listesi** (`kanitListesi`): tekrarsız, düzeye sonra ada göre sıralı (Türkçe sıralama).

Zaman şehrinde yıla göre listelenen nesneler:

| Yıl | Nesne | Ayakta | Belgeli | Güçlü tahmin | Temsilî | Bilinmiyor |
|---|---|---|---|---|---|---|
| MÖ 500 | 2 | 0 | 0 | 0 | 2 | 0 |
| 330 | 8 | 0 | 0 | 0 | 7 | 1 |
| 1000 | 15 | 0 | 1 | 6 | 6 | 2 |
| 1453 | 26 | 0 | 1 | 14 | 8 | 3 |
| 1559 | 37 | 1 | 2 | 15 | 13 | 6 |
| 1750 | 42 | 1 | 6 | 13 | 16 | 6 |
| 1880 | 45 | 1 | 6 | 16 | 18 | 4 |
| 2026 | 52 | 2 | 6 | 21 | 20 | 3 |

### 3. Sahnede boya (14b)

`components/tarih3d/kanitBoya.ts` (yeni), TSL gölgelendirici:

- **Renk ve desen gölgelendiricide**, ekran uzayında (CSS pikseli): uzaktaki evde de yakındaki kulede de aynı
  sıklıkta, titremez. Desen çizgileri aynı rengin koyusu: renk yine okunur, desen siyah beyazda da.
- **Açıklık bir uniform** (`kanit`, 0–1): 300 ms'de geçer, hareket azaltmada anında. 0 iken eski görünüş birebir
  korunur. Arazi katman açıkken griye çekilip koyulaşır: renkli nesneler öne çıkar.
- **Boyananlar:** 1453 sahnesinde arazi, simge yapılar (köşe başına düzey niteliği), hayaletler, konturlar, parça
  dizileri, evler; zaman şehrinde arazi, evler (örnek başına düzey), surlar, simge yapı hâlleri (hâl başına kart),
  hayaletler, kayıp yapıların izleri, bugünkü şehir; canlılıkta gemiler, kuşlar, insanlar (temsilî), duman.
- **Düzeltme:** henüz yapılmamış ya da yıkılmış surlar zemine yatık durur; ilk denemede bunlar kıyı boyunca mavi
  şeritler gibi boyanıyordu (akropol anı, MÖ 6. yy). Artık yalnız ayaktaki sur boyanır.
- **Düzeltme:** kayıp yapıların izleri (Havariyun, Büyük Saray, Konstantin Forumu, Milion) sahnede mor çiziliyor ama
  lejant listesinde yoktu; şimdi listede ve sayfada, kartlarıyla.

### 4. Arayüz (14c)

| Yer | Düğme | Lejant | Klavye |
|---|---|---|---|
| Belgesel (`/tarih`) | oynatma çubuğunda, yalnız 3B an görünürken | künyenin altında tek satır şerit | K |
| Zaman sayfası | araç çubuğunda | sağ üstte, sayılar ve liste | K |
| Şehirde gez | kapatma düğmesinin solunda | sağ üstte (telefonda küçük haritanın solunda) | K (Gez'in kendi tuş dinleyicisinde) |
| 1453 deneme sayfası | araç çubuğunda | normal lejantın yerine | K |

- **Künye** katman açıkken “· kanıt katmanı açık” der: ekran görüntüsü alan biri neye baktığını bilir.
- **Belgeselde durum ortak** (`components/tarih3d/kanitDurum.ts`, three yüklemeyen küçük bir depo): düğme oynatma
  çubuğunda (Film), boya maketin içinde; ikisi aynı durumu okur. 3B an ekrandan çıkınca düğme kaybolur.
- **Ekran okuyucu:** düğme `aria-pressed`, `aria-keyshortcuts="K"`; lejantın her satırı renk, desen ve anlamı tam
  cümleyle okur (“Güçlü tahmin, mavi, eğik çizgili: …. Bu sahnede 16 nesne.”); “Sahnedeki nesneler” listesi düğmeli.
- **Telefon (390 px):** lejant sıkı (iki sütun, liste ve bağlantı tek satır); zaman sayfasında kamera düğmelerinin
  altında, 1453'te alttaki düğme sırasının üstünde, Gez'de küçük haritanın solunda. Sahne araç çubuğu telefonda yalnız
  simge (üç düğme başlığın üstüne biniyordu); yazı ekran okuyucuda kalır.

### 5. “Bu sahne nasıl yapıldı” (`/tarih/nasil-yapildi`)

- Bölümler: Kısaca (düzey sayıları), Beş düzey (desenler, nasıl kuruldu, görsel etiketler), Veriler ve yöntem
  (arazi, kıyılar ve surlar, eski haritalar, simge yapılar, evler, bugünkü şehir, gök, canlılık), Tartışmalı yerler,
  Bütün kartlar (dört grup, açılır), Yapmadıklarımız, Kaynaklar (numaralı; kartlarda `[n]` ile bağlı).
- **Kartlar:** 1453 maketi 26, simge yapılar hâl hâl ve izler 96, mahalleler/eski surlar/yangınlar/bugün 43,
  gemiler 5 = **170**. Düzeyler: ayakta 2, belgeli 12, güçlü tahmin 47, temsilî 96, bilinmiyor 13.
- İç notlar (“Faz 5”, “K-66”, “araştırma 03”) ziyaretçi metninden süzülür (`icNotsuz`).
- **Boyut:** HTML 657 KB (gzip 77 KB), RSC 351 KB (gzip 40 KB). İlk sürüm 1.063 KB idi: her bağlantıda tekrar eden
  uzun sınıf listeleri kısa CSS sınıflarına (`nasil.css`) taşındı.
- 390 ve 1440'ta denendi: yatay taşma yok, sayfa hatası yok.

### 6. Kabul ölçütleri (PLAN §Faz 14)

| Ölçüt | Durum |
|---|---|
| Beş düzeyli katman aç/kapa; renk + desen; renk körlüğünde ayrışıyor | ✅ (§2; ΔE denetimi testte) |
| Beş görsel etiket | ✅ dördü kartlarda; “yapay zekâ” tanımlı, hiçbir kartta yok (K-37) |
| Her nesnede kaynak kartı, USVs/USVn ayrımı | ✅ “nasıl kuruldu” satırı; listedeki her kimliğin kartı açılıyor (test) |
| Tartışmalı yapılarda alternatif | ✅ 3 tartışma; seçim ve gerekçe kartta |
| Sahne künyesi her ekran görüntüsünde | ✅ belgesel, zaman, Gez, 1453; katman açıkken künye söyler |
| “Bu sahne nasıl yapıldı” sayfası | ✅ `/tarih/nasil-yapildi` |
| Katman her bölümde çalışıyor | ✅ belgeselin bütün 3B anları (1453 ve zaman sahnesi), denendi: XI ve II. bölüm |
| Ekran okuyucu eşdeğeri | ✅ lejant cümleleri ve nesne listesi |
| Küçük kullanıcı testi (5–8 kişi), sonuç rapora | 🟡 **yönerge hazır, test kullanıcıda** (`docs/tarih-3b/kullanici-testi-kanit.md`) |

### 7. Beş kart denetimi

Tohumlu rastgele seçimle beş kart kaynaklarına göre okundu:

| Kart | Denetlenen | Sonuç |
|---|---|---|
| Tarihî Yarımada: veba ve kuşatmalar (610–799) | 541 ve 747 vebaları, 626 Avar-Pers, 674–718 Arap kuşatmaları, 8. yy nüfusu birkaç on bin | ✅ |
| Konstantin Sütunu (1150–1453) | heykel 1106'da düştü, yerine haç; bugün ~35 m; porfir | ✅ |
| Havariyun Kilisesi (550–1461) | 550'de açıldı, 1461'de yıkıldı, Fatih Camii yerinde; biçim Mesarites'ten | ✅ |
| Tarihî Yarımada: fetihten sonra (1453–1699) | 1477'de ~80 bin, 16. yy ortası ~500 bin; vakıf kayıtlarında yığma evler | ✅ (tahminler kaynakta aralık) |
| Kürekli gemi (MÖ 660–1800) | Yenikapı'da 37 batık, kürekli savaş gemileri; kadırgalar 18. yy sonuna dek | ✅ |

### 8. Denemeler

- **Birim testleri:** `tarih3d-kanit.test.ts` (yeni, 17 test): renk ayrışması (normal, protan, deutan, tritan), desen,
  lejant cümleleri, liste, görsel etiketler, nasıl kuruldu, tartışmaların kaynakları, “yapay zekâ” yok, kartsız nesne
  yok, izler listede, sayfanın verisi. Bütün takım: 693 geçti, 25 atlandı.
- **Tarayıcıda** (Playwright, GPU'suz Chromium, Dengeli zorlanarak; 1440 × 900 ve 390 × 844):
  - 1453 sayfası: K → düğme basılı, künye eki, 26 nesne, listeden Havariyun kartı tartışmasıyla; K → kapanır.
  - Belgesel: açılışta düğme yok; XI. bölümde K → açık, şerit; II. bölüme (zaman sahnesi) geçince açık kalır; açılışa
    dönünce düğme kaybolur. Akropol anında kıyı şeridi yok.
  - Zaman sayfası 1880 ve 2026; Gez (Kostantiniyye, 1880): düğme, K, lejant, listeden kart, kapatma.
  - Hareket azaltma: 1453 ve belgesel, katman anında açılıp kapanıyor.
  - Hiçbirinde sayfa hatası yok.

### 9. Ertelenenler ve bilinen kusurlar

- **Kullanıcı testi** yapılmadı (insanla yapılır; yönerge hazır).
- **Katman açıkken iddia ayrıntısı yok:** yapının yeri belgeli, biçimi tahmin olsa da tek renk (en zayıf iddia)
  görünür. İddia başına renk (ör. yer altta, biçim üstte) karmaşık bulundu; kartta ayrıntı var.
- **Kıyıdaki ince beyaz çizgiler** (dalga kıyısı) katmandan bağımsız, Faz 14'ten önce de vardı.
- Sayfa HTML'i 657 KB: 170 kart sunucuda çizildiği için. Sıkıştırılmış aktarım 77 KB; kartlar kapalı `details` içinde.
- Gerçek telefonda denenmedi (öbür fazlar gibi; Faz 15'in işi).

### 10. Dosyalar

- Yeni: `lib/tarih3d/kanitKatmani.ts`, `lib/tarih3d/nasilYapildi.ts`, `components/tarih3d/kanitBoya.ts`,
  `components/tarih3d/kanitDurum.ts`, `components/tarih3d/KanitKatmani.tsx`, `components/tarih3d/NasilYapildi.tsx`,
  `components/tarih3d/kanit.css`, `components/tarih3d/nasil.css`, `app/(film)/tarih/nasil-yapildi/page.tsx`,
  `tests/unit/tarih3d-kanit.test.ts`, `docs/tarih-3b/kullanici-testi-kanit.md`.
- Değişen: `lib/tarih3d/kanit.ts` (etiket ve tartışma tipleri), `haller.ts` (Büyük Saray ve Konstantin tartışmaları),
  `sahne1453.ts` (Havariyun tartışması), `zamanOlay.ts` (hâl kartı, izler listede), `bugun.ts` (bugünden etiketi);
  `motor.ts`, `zamanSahne.ts`, `canlilik.ts` (boya); `Sahne1453.tsx`, `Zaman.tsx`, `Gez.tsx`, `BelgeselMaket.tsx`,
  `parcalar.tsx` (kart); `components/tarih/Film.tsx`, `Chrome.tsx` (oynatma çubuğu), `Sections.tsx` (künye bağlantısı);
  `components/shell/PageHead.tsx` (ἱστορία başlığı); CSS: `tarih3d.css`, `gez.css`, `belgesel.css`.
