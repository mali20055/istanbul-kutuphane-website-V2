## Tarih 3B — Faz 8 raporu: “Şehirde gez”

Tarih: 22 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-69 · Sayfa: `/tarih` (kapanıştaki atlas) ·
Önceki teslimat: `docs/raporlar/tarih-3b-faz-7.md`

### 1. Özet

- **Belgeselin sonunda yeni düğme: “Şehirde gez”.** Kapanıştaki “Şehrin haritası” bölümünde, dönem düğmelerinin
  üstünde durur. Basınca tam ekran bir katman açılır ve dönemin şehri 3B maket olarak gelir.
- **Dört dönem, otuz yer** (`lib/tarih/atlas.ts`, 2B atlasla aynı liste):

  | Dönem | Maketin yılı | Kapsadığı yıllar |
  |---|---|---|
  | Byzantion | 250 | MÖ 7. yüzyıl – 330 |
  | Konstantinopolis | 1150 | 330 – 1453 |
  | Kostantiniyye | 1880 | 1453 – 1923 |
  | İstanbul | 2026 | 1923'ten bugüne |

  Dönem değişince şehir Faz 7'deki gibi o yıla yürür: evler yükselir ya da çöker, kıyı dolar. Panelde dönemin
  içinde bir yıl kaydırıcısı da var (ör. Konstantinopolis'te 330–1452).
- **Yer iğneleri:** dönemin yerleri maketin üstünde altın iğnelerle durur. Bir iğneye dokununca kamera oraya uçar ve
  yanda yerin kartı açılır: adı, yılı, kısa tarihi ve varsa “Belgeselde izle” düğmesi. Bu düğme katmanı kapatır ve
  belgeselin ilgili bölümüne gider.
- **Arama:** “Yer ara” kutusu bütün dönemlerin yerlerinde arar. Başka dönemin yerine basınca dönem de değişir.
- **Küçük harita:** sağ altta; kameranın yeri ve baktığı yön bir okla görünür. Haritaya dokununca kamera oraya gider.
- **Ok düğmeleri:** sekiz düğme (dört yön, yaklaş, uzaklaş, sola dön, sağa dön). Sürüklemeden gezmek isteyen ya da
  sürükleyemeyen herkes için (WCAG 2.5.7). Telefonda bir düğmeyle açılır.
- **Maketteki her şey seçilebilir:** eve, simge yapıya ya da sura dokununca o yılın kaynak kartı açılır (Faz 7 ile
  aynı).
- **Kapatınca** katmanda seçilen dönem ve yer 2B atlasta da seçili kalır; odak “Şehirde gez” düğmesine döner.
- Yeni npm bağımlılığı ve yeni veri dosyası yok. Maket, Faz 7'nin zaman sahnesini (`ZamanSahne`) kullanır.

### 2. Nasıl çalışıyor

**Kamera sınırlı.** Gez kipinde kamera haritanın dışına çıkamaz. Uzaklık 180 m ile 14 km arasında, eğim 12° ile 80°
arasında kalır (`GEZ_SINIR`). Fare ve dokunma:

| Hareket | Fare | Dokunma |
|---|---|---|
| Kaydır | sol tuşla sürükle | bir parmakla sürükle |
| Döndür, eğ | sağ tuşla sürükle | iki parmakla çevir |
| Yaklaş | tekerlek ya da orta tuş | iki parmakla kıstır |

Belgeselde tek parmak sayfayı kaydırır; gez katmanı tam ekran olduğu için burada tek parmak haritayı kaydırır.
Telefonda katman açılınca altı saniye boyunca bir ipucu görünür: “Bir parmakla kaydırın · iki parmakla döndürüp
yaklaşın”.

**Klavye.** Katman açıkken tuşları yalnız katman dinler; belgeselin kısayolları (boşluk, oklar, F, M) çalışmaz ve
sayfa arkada kaymaz.

| Tuş | Ne yapar |
|---|---|
| Oklar ya da W A S D | Kaydırır |
| + ve − | Yaklaşır, uzaklaşır |
| Q ve E | Sola, sağa döndürür |
| Page Up, Page Down | Eğer |
| Escape | Önce aramayı temizler, sonra açık kaynak kartını kapatır, en son katmanı kapatır |
| Tab | Panelde dolaşır (dönemler, arama, yerler, düğmeler) |

Yazı kutusundayken ok ve harf tuşları kutuya gider, kamerayı oynatmaz.

**Ekran okuyucu.** Katman bir iletişim penceresidir (`role="dialog"`, `aria-modal`). Açılınca sayfanın geri kalanı
erişilemez olur (`inert`) ve odak başlığa gider. Her yer DOM'da bir liste düğmesi olarak da vardır (3B'nin HTML
ikizi); ekran okuyucu yer listesini okur. Dönem ya da yer değişince kısa bir duyuru okunur: “İstanbul, 2026.” ya da
“Ayasofya seçildi.”. Yer seçilince odak yerin başlığına, “Listeye dön” ile listeye geri gider.

**Yerleşim.** Telefonda panel alttan çıkan bir sayfa (ekranın %46'sı); maket üstte. 900 px'ten geniş ekranda panel
solda 348 px genişliğinde. Düğmeler en az 44 px; yıl kaydırıcısı 32 px yüksekliğinde.

**3B açılamazsa** (WebGL yok, GPU kaybı) katman açılır ama maketin yerine bir not çıkar: “Bu cihazda 3B maket
açılamadı.” Panel, liste, arama ve yer kartları yine çalışır; kapatınca 2B harita seçilen yerle devam eder.

**Yalnız istenince yüklenir.** Katmanın kodu ve maketin verisi yalnız düğmeye basılınca indirilir; belgesel
açılırken hiçbir şey yüklenmez. Bu yüzden veri tasarrufu kipinde de düğme durur: indirmeyi ziyaretçi kendisi ister.

### 3. Kabul ölçütleri (PLAN-TASLAGI §Faz 8)

| Ölçüt | Durum |
|---|---|
| Kapanışta “Şehirde gez” düğmesi → dönem seç → uç | ✅ |
| 4 dönem, 30 yer (`atlas.ts`) | ✅ Dönem yılları `lib/tarih3d/gez.ts`; yerin yılı dönemin aralığında (testte) |
| Tam ekran katman, sınırlı kamera | ✅ `GEZ_SINIR`; sınır `jumpTo` ve `flyTo`'da da uygulanır |
| İki parmak / düğmeyle gezinme; belgeselde tek parmak sayfayı kaydırır | ✅ Belgeselin kendisine dokunulmadı; katman tam ekran |
| Yer kartları (dokun → aç), arama, küçük harita | ✅ |
| HTML ikiz (her yer DOM'da) ve ok düğmeleri (WCAG 2.5.7) | ✅ |
| Klavyeyle tam gezinme | ✅ Oklar/WASD, + −, Q E, Page Up/Down, Escape, Tab; denemede doğrulandı |
| Ekran okuyucu yer listesini okuyor | ✅ Liste düğmeleri, `aria-live` duyuru, `inert`; gerçek ekran okuyucuyla (VoiceOver, TalkBack) denenmedi |
| Telefonda iki parmak ipucu | ✅ Dokunmatik ekranda 6 sn |
| 390 ve 1440 | ✅ İkisinde de bütün akış denendi |

### 4. Ölçümler

Playwright, GPU'suz Chromium (SwiftShader), WebGL2. Her dönemin açılış görünümünde, bütün şehir görünürken:

| Dönem (yıl) | Dengeli 1440×900: üçgen | çağrı | Hafif 390×844: üçgen | çağrı |
|---|---|---|---|---|
| Byzantion (250) | 151 bin | 12 | 96 bin | 12 |
| Konstantinopolis (1150) | 186 bin | 14 | 117 bin | 13 |
| Kostantiniyye (1880) | 291 bin | 28 | 180 bin | 28 |
| İstanbul (2026) | 334 bin | 14 | 207 bin | 14 |

| Ölçü | Değer |
|---|---|
| Katmanın açılması (düğmeden maketin görünmesine) | 1,9–2,9 sn |
| GPU belleği | Dengeli 82 MB, Hafif 35 MB |
| Dönem değişimi (yıla yürüme) | 1,6–3,4 sn (hareket azaltmada anında, kısa solma) |

Bütçe (araştırma 14): telefon Hafif ≤ 100 bin üçgen ve ≤ 50 çağrı, telefon Dengeli ≤ 250 bin ve ≤ 100 çağrı,
masaüstü Dengeli ≤ 800 bin. Çağrılar her yerde bütçenin içinde. Üçgen sayısı masaüstünde bütçenin içinde; telefonda
bütün şehrin göründüğü açılış görünümünde 1880 ve 2026 bütçeyi aşıyor (bkz. §8).

**Ayakta olmayan evler artık çizilmiyor.** Ölçerken gördüm ki Faz 7'nin ev dizileri yapım yılına göre sıralıydı ve
`count` yalnız henüz yapılmamışları dışarıda bırakıyordu. Yanmış ve yıkılmış evler de çiziliyordu (gölgelendiricide
sıfır boya çöküyordu, ama köşeleri yine işleniyordu). 1880'de çizilen 10.369 evin yalnız 5.658'i ayaktaydı.

Çözüm: her ev grubu iki sırada iki örnekli ağda tutulur: yapım sırası ve yıkım sırası (`yikimSirasi`). Her yıl
`count`'u küçük olan ağ çizilir, öteki gizlenir; çizim çağrısı artmaz. Artık her dönemde çizilen ev sayısı ayakta
olan ev sayısına eşit. Kazanç: Dengeli 1880'de 379 binden 291 bine, Hafif 1880'de 233 binden 180 bine. Bedeli GPU
belleğinde 3 MB. Zaman sayfası (`/panel/tarih-3b/zaman`) da aynı kazancı alır.

### 5. Motor düzeltmeleri

Denemeler sırasında motorda üç kusur bulundu; üçü de bütün 3B sayfalara yarar:

- **Kamera sınırda dururken motor durmadan çiziyordu.** Kamera en uzak noktadayken kayan nokta payı yüzünden
  OrbitControls her karede “değişti” diyordu (14000 yerine 14000,000000000002). Artık kameranın gerçekten oynayıp
  oynamadığına bakılıyor (`kameraOynadi`); sınırlar da küçük bir payla veriliyor.
- **Ağır yükte uçuşlar bitmiyordu.** Bazı tarayıcılarda `requestAnimationFrame`'in verdiği zaman damgası yük altında
  ilerlemeyebiliyor. Motor artık kendi saatini (`performance.now()`) kullanıyor.
- **Maket siyah görünüyordu.** 3B tuvali yalnız belgeselin sahnesi hazır olunca görünür yapan kural gez katmanında
  da geçerliydi; katmanın kendi `data-ready` işareti eklendi.

### 6. Dosyalar

| Dosya | Ne |
|---|---|
| `lib/tarih3d/gez.ts` | Dönemlerin maket yılı ve kamerası, yerlerin 3B konumu, dönemin yerleri, arama, küçük harita dönüşümleri |
| `lib/tarih3d/gezAdim.ts` | Kamera sınırları (`GEZ_SINIR`), bir adımın kameraya etkisi (`adimPoz`), tuş → eylem (`tusEylemi`) |
| `components/tarih3d/Gez.tsx`, `gez.css` | Tam ekran katman: maket, iğneler, panel, dönemler, arama, yer kartı, küçük harita, ok düğmeleri, klavye, odak yönetimi, ipucu, 3B açılmazsa not |
| `components/tarih/GezDugmesi.tsx` | Kapanıştaki düğme; katman tembel yüklenir (yalnız basınca indirilir) |
| `components/tarih/Sections.tsx`, `film.css` | Düğmenin atlasa yerleşmesi |
| `components/tarih3d/motor.ts` | Gez kipi (fare ve dokunma eşlemesi, sınırlar, `adim`), `onKamera`, kamera oynadı mı denetimi, kendi saati |
| `components/tarih3d/zamanSahne.ts`, `lib/tarih3d/zaman.ts` | Ev gruplarının iki sırası (`yikimSirasi`, `ayaktaSayisi`); yapılmamış evin taban izi de gizli |
| `tests/unit/tarih3d-gez.test.ts` | 12 test: dönem yılları ve aralıkları, yerlerin konumu, arama, harita dönüşümleri, adımlar, sınırlar, tuşlar |
| `tests/unit/tarih3d-zaman.test.ts` | Yıkım sırası ve ayakta sayısı testi; büyümede taban izi |

### 7. Denemeler

Playwright ile 390×844 ve 1440×900'de, normal ve hareket azaltma kipinde:

- düğmeyle açılış; odak başlıkta; sayfanın geri kalanı `inert` (9/9);
- klavyeyle kaydırma ve döndürme (küçük haritadaki ok yer değiştirdi), sayfa arkada kaymadı, belgeselin
  kısayolları çalışmadı;
- dönem değişimi (Konstantinopolis → İstanbul, 2026'ya 1,6–3,4 sn), duyuru “İstanbul, 2026.”;
- arama “ayasofya”: üç dönemden üç sonuç; başka dönemin yerine basınca dönem ve yıl değişti, iğne seçildi;
- telefonda ok düğmeleri ve küçük harita kamerayı oynattı;
- “Listeye dön” odağı listeye götürdü; Escape aramayı temizledi, sonra katmanı kapattı; odak düğmeye döndü,
  `inert` kalmadı, sayfa kaydırması geri geldi; 2B atlasın dönemi katmandakiyle aynıydı;
- “Belgeselde izle” katmanı kapatıp ilgili bölüme kaydırdı;
- WebGL yokken: not çıktı, liste ve seçim çalıştı;
- Faz 7 zaman sayfası (MÖ 500, 1453, 1660, 1900, 2026) ve XI. bölüm maketi gerilemesiz.

Konsolda hata yok. Denetimlerin hepsi geçti: `typecheck`, `lint`, `test` ve `build`.

Bulunup düzeltilenler:

- **Odak kaybolunca tuşlar belgesele gidiyordu.** Odaktaki düğme kaybolunca (ör. “Listeye dön”) odak sayfaya
  düşüyor, oklar belgeseli oynatıyordu. Tuşlar artık pencere düzeyinde, katmana yakalanıyor; odak dışarıdaysa
  başlığa getiriliyor.
- **Arama kutusunda Escape katmanı kapatıyordu.** Önce aramayı temizliyor.
- **Her çizimde iğnelerin bağlantısı yenileniyordu.** İğneler kalıcı bileşen oldu.
- **Okuma harfi yoktu.** Panel belgeselin okuma harfini (Literata) kullanıyor.
- **Telefonda dönem düğmelerinin alt yarısı kesikti** (canlı denetimde görüldü): yatay kayan satır, panel kısalınca
  sıkışıyordu. Satır artık sıkışmıyor, yalnız liste kısalıyor; 390×640'ta da 44 px.
- Başlığın odak çerçevesi üstteki küçük başlığın üstüne biniyordu; çerçeve başlığa yaklaştı.
- Ölçüm betiği önce yanlış kaliteyi ölçüyordu (kalite adres satırından değil, tarayıcıda kayıtlı seçimden okunuyor);
  düzeltildi. Yukarıdaki sayılar doğru kaliteyle.

### 8. Bilinen sınırlar

- **Gerçek telefonda denenmedi.** Dokunma hareketleri, ipucu, alttan çıkan panel ve kare hızı gerçek cihazda
  denenmeli. Gerçek ekran okuyucuyla (VoiceOver, TalkBack) da denenmedi.
- **Telefonda üçgen bütçesi:** bütün şehrin göründüğü açılış görünümünde 1880 (Hafif 180 bin, Dengeli 291 bin) ve
  2026 (Hafif 207 bin, Dengeli 334 bin) telefon bütçesini aşıyor. Ayakta olmayan evler artık çizilmiyor; kalan yük
  gerçek: o yıllarda 3.400–6.600 ev ayakta. Çaresi uzaktaki evleri daha kaba çizmek (uzak ayrıntı düzeyi) ve
  arazinin uzak parçalarını seyreltmek; gerçek telefondaki kare hızına göre Faz 15'te karar verilecek.
- **Yer iğneleri dönemin bütün yerleri;** yer sayısı az olduğu için kümeleme gerekmedi.
- **Kamera sınırları dikdörtgen.** Denizin üstünde de gezilebilir; kıyıya yapışma yok.
- **GPU'suz tarayıcıda 1440'ta normal hareketle bir dönem geçişi 41 sn sürdü** (yazılımla çizim). Hareket azaltma
  kipinde ve 390'da sorun yok; gerçek GPU'da sorun beklenmiyor.

### 9. Sıradaki

Faz 9: canlılık. Limanda gemiler ve kayıklar, sokakta dönem kıyafetiyle insanlar, kuşlar, bacalardan duman, gece
pencere ışıkları. Bütçe: Hafif ≤ 2 ms işlemci ve ≤ 8 çağrı; hareket azaltmada hepsi durur.
