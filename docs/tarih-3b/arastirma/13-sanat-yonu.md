# 13 — Sanat yönü: 3B tarihî İstanbul'un görsel dili

2026-12-20 · araştırma süresi ~1,5 saat (tarama + deney) · 52 dış kaynak (bağlantılı) + 5 iç belge · 1 deney (5 stil,
5 dönem paleti, belirsizlik kodlaması, okunaklılık ölçümü) · referans panosu 46 satır (50+ bağlantı)

> Bu belge 01 (bugünkü sayfa), 02 (dünyadaki örnekler) ve 08 (simge yapı kiti) üstüne kurulur; oradaki örnekleri
> tekrar etmez, bağlantı verir. Soru şu: **İstanbul'un dört dönemini 3B'de hangi görsel dille göstermeliyiz ki hem
> sitenin temasına otursun, hem telefonda akıcı olsun, hem de "bu bir yorumdur" dürüstlüğünü taşısın?**

## Kısaca

1. **Ana öneri: “Dersaadet maketi” (müze maketi dili).** Boyasız alçı ev dokusu, bugünkü haritanın deri tonlu
   arazisi ve koyu denizi üstünde duran bir maket; tek, sıcak, alçak güneş; yumuşak gölge; belgeli simge yapılar
   gerçek malzeme renginde “boyalı”. Deneyde site renkleriyle en uyumlu, en ucuz ve telefonda en hafif yol bu çıktı
   (`deneyler/13-stil/oneri-maket.png`). Maket kendiliğinden “bu bir modeldir” der: Bigot'nun alçı Roma maketi **güncellenebilsin diye**
   modüler döküldü; Gismondi'ninki Rome Reborn'un temeli oldu [28][29].
2. **Yedek: gravür (çelik/bakır baskı dili).** Dünyaya bağlı tarama + kenar çizgisi deneyde en “el yapımı”,
   en az “oyun” görünen sonuç oldu; Lorichs, Allom, Melling gibi sayfada zaten kullanılan kaynaklarla süreklilik
   kurar. Ama açık kâğıt zemin sitenin koyu temasıyla ters: perdesiz açık metin 0,9:1 kontrastla okunmuyor;
   ya koyu metin + parşömen perde (9,2:1), ya da koyu zeminli “kazıma” varyantı gerekir. Bir ek sahne geçişi (normal + derinlik) ve bir tam ekran kenar geçişi ister.
3. **Minyatür (Matrakçı 1537) bütün sayfanın stili değil, bir “imza anı” olmalı.** Tepeden ortografik kamera +
   yüksekliği kuzeye kaydıran tek bir kesme (shear) dönüşümüyle, zemin planda, yapılar cephede görünüyor: Matrakçı'nın
   ve haritacıların “plan-eğik” (plan oblique) çiziminin aynısı [20][21]. Deneyde çalıştı, gölge ve ışık gerektirmediği
   için **en ucuz** stil. Ama kamerayı tepeye kilitler; Pentiment de düzleştirilmiş görünüm için kamerayı raya bağlamıştı [25].
4. **Gerçekçi (Rome Reborn / Assassin's Creed) canlı sahnede önerilmez.** “Bu gerçekti” der; kanıtın taşımadığı
   ayrıntıyı (cephe, renk, kalabalık) uydurmaya zorlar; en pahalı yol. Yalnız B yolunda ön-render “yer kartı” ve
   sinematik anlar için. **Toon/low-poly** ise oyun kokar ve temadan kopar.
5. **Dönemler: “sabit gövde, değişen ışık”.** Geometri ve malzeme dili bütün dönemlerde aynı kalır; dönem kimliğini
   ışık, palet, atmosfer ve canlılık taşır. Deneyde beş dönem yalnız ayar değerleriyle (güneş, gök, sis, renk
   derecelendirme, duman/fener) ayrıştı; ek model ya da doku gerekmedi. Her dönemde **en fazla bir** “ortam imzası”
   (1537 minyatür, 1838 gravür, 1900–1950 siyah-beyaz fotoğraf → renk) DESIGN.md'nin “bir görünüm, bir imza” ilkesine uyar.
6. **Dürüstlük malzemeyle kodlanabilir:** belgeli = boyalı (gerçek malzeme rengi), temsilî doku = boyasız alçı,
   varsayım = yarı saydam hayalet + altın kontur. Algı araştırmaları kaba/çizim görünümünün daha az kesin algılandığını
   ve eleştiriyi davet ettiğini gösteriyor [11][13].
7. **Okunaklılık ölçüldü:** perdesiz hiçbir stilde açık metin 4,5:1'i geçmiyor (0,9–2,0:1). Koyu ceviz %62 perdeyle
   maket 7,2:1, gravür 5,3:1, minyatür 6,0:1. Metin bandında sahne sakin olmalı; eğik-kaydırma (tilt-shift)
   bulanıklığı tam o banda düşürülürse ikisi birden çözülür.
8. **Teknik tuzaklar:** three r187'de `PCFSoftShadowMap` kaldırılmış (deneyde konsol uyarısı); VSM yumuşak gölgesi
   yazılım GPU'sunda kareyi ~5× yavaşlattı (241 → ~1.150 ms). Ekran uzayında tarama/dither kamera hareketinde “yüzer”
   (Obra Dinn'in yıllarca uğraştığı sorun [4]) → tarama dünyaya bağlanmalı. Tam çözünürlükte eğik-kaydırma
   gölgeden pahalı → yarım çözünürlük ya da yalnız masaüstü.

## Bulgular

### 1. Altı seçenek bir bakışta

Telefon sütunundaki sayılar bu belgenin deneyinden: aynı sahne (1.100 ev, 220 ağaç, 7 gemi, 5 simge yapı, 575 m kara
suru; ~51 bin üçgen), 1200×700, yazılım GPU'su (SwiftShader). **Mutlak değer telefon değildir, yalnız stiller arası
göreli maliyettir**; gerçek cihaz ölçümü 14 numaralı belgenin işi.

| Seçenek | Ne der (dürüstlük) | Üretim maliyeti | Göreli kare maliyeti (deney) | Site/sayfa uyumu | Metin okunaklılığı (açık metin, p5 kontrast: perdesiz / %45 / %65) | Örnekler |
|---|---|---|---|---|---|---|
| **(a) Maket / diorama / eğik-kaydırma** | “Bu bir model, bir hipotez.” Eğik-kaydırma beyne “küçük” der [19] | **Düşük**: köşe rengi, doku yok; 08'in kiti doğrudan | gölgesiz 55 ms (düzle aynı) · PCF gölge 115 · + eğik-kaydırma 241 · VSM ~1.150 | **Çok iyi**: deri arazi + koyu deniz = bugünkü harita; ceviz kaide | 1,6 / 4,2 / 7,2 | Gismondi, Bigot, Holyland, Miniatürk, Tenochtitlan |
| **(b) Minyatür (Matrakçı)** | “Bu bir tasvir, dönemin kendi gözüyle.” | **En düşük**: ışık yok, düz renk + kenar | 78–91 ms (gölgesiz) | Kültürel bağ en güçlü; ama kamera tepeye kilitli | 1,1 / 3,2 / 6,0 (en “meşgul” zemin) | Matrakçı 1537, Piri Reis, Pentiment |
| **(c) Gravür / mürekkep NPR** | “Bu bir çizim, bir yorum.” | **Orta**: tarama + kenar geçişi; moiré/yüzme ayarı emek ister | 164–178 ms | Sayfadaki gravürlerle süreklilik; açık zemin koyu temaya ters | 0,9 / 2,7 / 5,3 (koyu metin + %62 parşömen: 9,2) | Lorichs, Allom, Obra Dinn, Moebius gölgelendiricisi |
| **(d) Suluboya / kâğıt** | “Bu bir resim.” | **Orta-yüksek**: çok örnekli filtre (Kuwahara vb.), zamansal tutarlılık sorunu [17][18] | denenmedi; filtre başına onlarca doku okuması | Allom'un renkli baskıları, Preziosi; ama hareket hâlinde “titreşir” | denenmedi | Heckel painterly [6], MNPR [18] |
| **(e) Yumuşak gerçekçi** | “Bu gerçekti.” (tehlikeli) | **En yüksek**: PBR doku, model satın alma ve lisans (08 §5) | en ağır (doku belleği + gölge + AO) | Temayla çatışmaz ama sitenin el yazması dilinden kopar | fotoğraf gibi karmaşık zemin | Rome Reborn, AC Revelations, Byzantium 1200 |
| **(f) Stilize low-poly / toon** | “Bu bir oyun.” | Düşük | 125 ms (dış çizgi üçgenleri ikiye katlar: 102k → 153k) | Zayıf: “oyun/yapay zekâ kokusu” (CLAUDE.md §5) | 1,4 / 3,8 / 6,7 | Townscaper, Bad North, Tiny Glade |

Görüntüler: `deneyler/13-stil/stiller.png` (beş stil + gravürün harita ölçeği), `oneri-maket.png` (site renkleriyle maket).

#### (a) Maket: neden ilk sırada

- **Gelenek ve dürüstlük:** Bigot'nun alçı *Plan de Rome*'u 1:400 ölçekli, ~70 m², 102 modülden oluşuyor ve
  “güncellemeyi kolaylaştırmak için” parçalı dökülmüş [28]. Gismondi'nin 1:250 *Plastico*'su Rome Reborn 1.0'ın
  temeli oldu [29], 02 §3. Fransız *plans-reliefs* (kale maketleri) geleneğinden geliyor [28]. Yani maket, alanın
  kendi içinde “bilgi değiştikçe yenilenen hipotez” anlamı taşıyor: bizim etiket sistemiyle (K-37) aynı ruh.
- **İstanbul'da tanıdık:** Miniatürk'te 60 İstanbul yapısı [31]; İBB Kültür AŞ + ModelPort'un Tarihi Yarımada maketi
  400.000 m²'yi 87 kat küçültüyor, “yüzlerce kaynak ve uzman” ile beş yılda, çoğu 3B yazıcıyla, 10.000'i aşkın
  figürle yapılmış [30]. Ziyaretçi için “maket” = “şehrin anlatılan hâli”.
- **Bilim:** Held, Cooper ve Banks (2010) bulanıklık deseninin görünen ölçeği değiştirdiğini deneyle gösterdi:
  doğru bulanıklık sahneyi “küçük” gösterir [19]. Eğik-kaydırma bu yüzden “maket” der. Bizim için iki yüzü var:
  dürüst bir çerçeve (“bu bir modeldir”), ama aşırı kullanılırsa oyuncak hissi. **Az ve yalnız yakın planda.**
- **Tenochtitlan dersi:** Kole'nin 1518 şehri tek ışık, tek palet, tek an; tarayıcıda görüntüleyicisi var [27]. Stil
  “gerçekçi-stilize” arası; asıl etkisi tutarlı sanat yönünden geliyor (02 “En etkileyici 5”).

#### (b) Minyatür: imza anı olarak

- Matrakçı'nın 1537 İstanbul'u (İÜ Kütüphanesi T. 5964, *Beyân-ı Menâzil*) kuşbakışı ile karşıdan bakışı aynı
  resimde birleştirir; yapılar düz renk ve kontur, zemin plan [32][33]. Benzeri Piri Reis'in *Kitâb-ı Bahriye*
  levhaları (panoda).
- **Teknik karşılığı haritacılıkta var:** “plan oblique relief” (Jenny & Patterson 2007) yüksekliği ekranda kuzeye
  kaydırarak planı bozmadan kabartma gösterir; 2015'te web haritaları için de önerildi [20][21][22]. Deneyde aynı
  dönüşümü binalara uyguladım (`z -= y · 0,95`, tepeden ortografik kamera): sonuç Matrakçı'ya şaşırtıcı yakın
  (`stiller.png` 4). Dönüşüm köşe gölgelendiricisinde 0→1 arası bir değişkenle **canlandırılabilir**: kamera tepeye
  kalkarken şehir “minyatüre döner”. Bu, Kostantiniyye perdesi için tek ve güçlü bir imza anı.
- **Neden bütün sayfa değil:** kamera serbest dönemez (eğik bakışta kesme bozulur); Pentiment ekibi de “aşırı
  düzleştirme” için oyuncuyu raylara bağladığını yazıyor [25]. Ayrıca zemin açık ve desenli, metin için en zor zemin
  (parlaklık sapması 0,28; en yüksek).

#### (c) Gravür: güçlü yedek

- **Yapılan:** Lambert ışığı (gölgeler dahil) hesaplanıyor, sonra parlaklık **dünya koordinatına bağlı** tarama
  çizgilerine çevriliyor: aydınlık yüz boş, yarı gölge tek yön, gölge çift yön, koyu üç yön; deniz gravür
  geleneğindeki yatay dalgalı çizgilerle; üstüne derinlik + normal farkından kenar çizgisi. Uzakta çizgiler piksele
  sığmayınca düz tona geçiliyor (moiré'yi önler).
- **Neden dünyaya bağlı:** Lucas Pope, Obra Dinn'de ekran uzayı dither'ın hareket hâlinde “kıvranan piksel
  yığınına” döndüğünü, çözüm için doku uzayı, hareket bükme ve küre eşlemesi denediğini anlatıyor [4]. Ekim 2026'da
  yayımlanan R3F Sketch Material aynı sorunu taramayı nesne uzayında üç düzlemli (triplanar) yaparak çözüyor:
  “çizgiler kamera hareket edince modele yapışık kalır” [7]. Bizim kaydırmayla hareket eden kameramız için şart.
- **Koyu “kazıma” varyantı** (`gravur-koyu.png`): zemin ceviz, çizgi parşömen; çizgi = ışık. Site temasına daha
  yakın; açık metinle %65 perdede 6,7:1. Ama ayar ister (aydınlık zeminde çizgi yoğunluğu fazla).
- **Maliyet:** normal + derinlik ön-geçişi (üçgen sayısı ikiye katlanır: 102k → 204k) + tam ekran kenar geçişi.

#### (d) Suluboya

Denenmedi. Bousseau ve ark. (2006) başlığından itibaren asıl sorunun **zamansal tutarlılık** olduğunu söylüyor [17];
MNPR (Montesdeoca 2017) bunu sanatçı denetimli çözüyor ama Maya'da [18]. Heckel'in Kuwahara filtresi tarayıcıda
güzel sonuç veriyor, ama aylarca ayar ve çok sayıda doku okuması [6]. **Telefonda kaydırmalı sahne için riskli;
ön-render yer kartları ve geçiş anları için uygun** (B yolu).

#### (e) Gerçekçi

02'deki Kingdom Come tasarımcısının sözü özetliyor: tarihçi “bilmiyorum” diyebilir, dünya kuran diyemez. Gerçekçi
görüntü her bilinmeyeni bir seçimle doldurur ve okura bunu **olgu** gibi sunar. Ayrıca 08 §5: satın alınan
modeller herkese açık depoya konamaz. B yolunda ön-render ve “bu bir canlandırmadır” etiketiyle.

#### (f) Low-poly / toon

Ucuz ve okunaklı, ama Townscaper/Bad North/Tiny Glade dili “sevimli oyun” der [35][36][37]. Sitenin “yapay zekâ
kokmasın, kostüm olmasın” ilkesiyle en zor bağdaşan seçenek. (İlginç not: Townscaper oyuncuları “Eski Bizans”
şehirleri kuruyor [panoda]; yani dil İstanbul'a uygulanabiliyor, ama bizim tonumuz bu değil.)

### 2. Stil ve dürüstlük: algı araştırması ne diyor

| Kaynak | Bulgu | Bize anlamı |
|---|---|---|
| Strothotte ve ark. 1994 [11] | Mimari çizimlerde görünen kesinlik, izleyicinin tasarımı “ön çalışma” mı “bitmiş proje” mi sandığını ve bilgiye ne kadar güvendiğini etkiler; “beş dakikalık eskiz”den olgun el çizimine ayarlanabilir kesinlikte görüntü üretmişler | Kesinliği **görsel dille ayarlamak** mümkün ve meşru |
| Schumann ve ark. 1996 (CHI) [12] | NPR görüntülerin CAD'de etkisini ölçen çalışma; özeti yayıncı tarafından gizli, **tam metin okunmadı** (alanda “mimarlar erken tasarımda eskiz görünümünü tercih eder” diye anılır; doğrulanmadı) | — |
| Wood ve ark. 2012 [13] | Kabalık (sketchiness) sıralı ölçekte algılanıyor ama kişiden kişiye çok değişiyor; açıkça kaba görselde katılım ve eleştiriye isteklilik artıyor; alan yargısını bozuyor | “Varsayım” katmanı kaba çizgiyle gösterilebilir; ama **tek başına** değil, yazılı etiketle |
| Bigot *Plan de Rome* [28] | Model modüler, güncellenebilir; tarihçiler “sanatçının düşünün gerçekleşmesi” diye övmüş | Maket = yaşayan hipotez |
| Constantinople 1150 (02 §6) | Her ayrıntı A–E kanıt notlu | Etiket sistemi görselle birleşmeli |

**Öneri: üç malzeme katmanı** (deney: `deneyler/13-stil/belirsizlik.png`; 16 numaralı belgeyle ayrıntılanmalı)

| Kanıt düzeyi (08'in ●●●/●●/● ölçüsü) | Görünüş | Neden |
|---|---|---|
| ●●● belgeli (ayakta ya da ölçülü kazı) | **Boyalı**: gerçek malzeme rengi (Ayasofya'nın kırmızımsı sıvası, kurşun kubbe, kesme taş) | Maketçinin “bitirdiği” parça |
| ●● yeri bilinir, biçimi tarif | **Boyasız alçı** (ev dokusu dahil) | Maketin varsayılan hâli; tarafsız |
| ● varsayım | **Hayalet**: %15–20 saydam alçı + altın kontur | Altın sitede “seçim/odak” rengi; dokununca kaynak kartı açılır |

Bu kodlama renk körlüğüne dayanmaz (doku/saydamlık farkı) ve yazılı etiketle birlikte kullanılır (DESIGN.md §10:
“renk tek başına bilgi taşımaz”).

### 3. NPR teknik araç kutusu (three r187 ve çevresi)

| Teknik | Ne yapar | Elimizde ne var | Maliyet | Tuzak |
|---|---|---|---|---|
| **Kenar çizgisi: ekran uzayı (derinlik + normal)** | Derinlik ve normal farkından çizgi; Saito & Takahashi'nin G-tampon fikri [14] | Heckel'in adım adım anlatımı [5]; three r187 `SobelOperatorNode` (TSL, renk üstünde); bizim deneyde 4 komşulu kendi geçişimiz | +1 normal geçişi (üçgen ×2) + 1 tam ekran geçiş | Kalınlık piksel cinsinden: DPR'ye göre ayarla; uzakta gürültü |
| **Kenar: ters gövde (inverted hull)** | Nesneyi şişirip arka yüzünü koyu çizer | `OutlineEffect` (WebGL), `ToonOutlinePassNode` (WebGPU, yalnız toon malzeme) [10] | Üçgen ×2 (deney: 102k → 153k) | İç kenarları çizmez |
| **Kenar: geometriden** | `EdgesGeometry` ile kenarları bir kez çıkar, çizgi olarak çiz | three çekirdeği; R3F Sketch bunları titrek, köşeyi aşan çizgilere çeviriyor [7] | Çizgi sayısı kadar; ön-hesap | WebGL'de çizgi 1 px; kalın çizgi için `Line2` |
| **Tarama (hatching)** | Ton → çizgi yoğunluğu | Praun ve ark. 2001 “ton sanat haritaları” [15]; dünya/nesne uzayı triplanar (R3F Sketch [7], bizim deney) | Malzeme içinde, ek geçiş yok | Ekran uzayında yüzer [4]; uzakta moiré → düz tona geçiş |
| **Dither (1-bit)** | Bayer / mavi gürültü eşikleme | Obra Dinn günlükleri [1][2][3][4]; Surma'nın Ditherpunk yazısı [24] | Ucuz | Hareket hâlinde göz yorar; Pope 640×360'tan 960×540'a çıkmak zorunda kaldı [2] |
| **Toon** | Işığı 2–4 basamağa böler | `MeshToonMaterial` + 3 piksel `gradientMap` | En ucuz | Oyun dili |
| **Gooch / sıcak-soğuk** | Işık yönünü sıcak, gölgeyi soğuk tonla verir | Gooch ve ark. 1998 [16]; birkaç satır | Ucuz | — Maket ışığında soğuk gök + sıcak güneşle aynı etki doğal geliyor |
| **Suluboya / boyacı** | Kuwahara, pigment birikimi, kâğıt dokusu | Heckel 2024 [6]; MNPR [18]; Codrops'ta Aralık 2026 TSL mürekkep/tarama yazısı (arama özeti, **okunmadı**) [44] | Yüksek | Zamansal tutarlılık [17] |
| **Eğik-kaydırma (tilt-shift)** | Odak bandı dışında bulanıklık | `postprocessing` 6.39.6 `TiltShiftEffect` (Zlib, Kas 2026 güncel) [8]; three `BokehPass`, TSL `DepthOfFieldNode`; bizim iki geçişli bulanıklık | Deneyde tam çözünürlükte gölgeden pahalı (+125 ms) | Yarım çözünürlükte yap; telefonda kapalı ya da çok hafif |
| **Plan-eğik izdüşüm** | Zemin planda, yapı cephede | Jenny & Patterson [20][21]; deneyde 1 satırlık köşe dönüşümü | ~0 | Kamera tepeden sabit |
| **Renk derecelendirme / LUT** | Dönem tonu (doygunluk, sepya, kontrast) | three `LUTPass`, TSL `Lut3DNode`, `Sepia`, `BleachBypass`; `postprocessing` LUT/Sepia/HueSaturation [8]; bizim tek geçiş | 1 tam ekran geçiş | Metin değil, yalnız sahne |
| **Ortam örtme (AO)** | Köşe koyulukları | `n8ao` 2.1.2 (CC0, 17 Ara 2026 güncel); sitede GTAO `/panel/plan`'da var | Orta-yüksek | Maket için gereksiz: alçı maket ışığı zaten yumuşak; istenirse **fırınlanmış** (köşe rengine) |
| **Gölge** | — | r187'de `PCFSoftShadowMap` kaldırıldı (deney konsolu: “PCFSoftShadowMap has been removed. Using PCFShadowMap instead.”); `VSMShadowMap` yumuşak | VSM ~5× (deney) | Sahne durağansa gölgeyi bir kez çiz ve dondur (`shadowMap.autoUpdate = false`) |
| **Ön-render çizgi** (B yolu) | Blender Freestyle (çizgi motoru), Grease Pencil “Line Art” değiştiricisi | Blender 5.3 kılavuzu [39][40] | Çevrimdışı | Video boyutu |
| Malzeme yaması | Hazır malzemeye gölgelendirici eklemek | `three-custom-shader-material` 6.4.0 (MIT, Eki 2025); ya da `onBeforeCompile` (deneyde) | — | three sürüm yükseltmelerinde kırılabilir |

### 4. Dönemler arası görsel ayrım

#### 4a. Sabit stil mi, değişen stil mi?

| Strateji | Artısı | Eksisi | Karar |
|---|---|---|---|
| Her dönem kendi “kaynak dili” (Bizans mozaik, 1537 minyatür, 1838 gravür, 1900 fotoğraf) | Dürüst ve zekice: “bilgimiz bu belgeden geliyor” der | N stil × bakım; kamera sürekliliği (01 §8) kırılır; kostüm riski | ✗ bütünüyle |
| Sabit stil, sabit ışık | En ucuz | Dönemler birbirine benzer; kullanıcının “hangi dönemdeysek o dönemin haritası” isteği zayıf kalır | ✗ |
| **Sabit gövde + dönem ışığı/paleti + dönem başına en çok bir ortam imzası** | Ucuz (yalnız ayar değerleri), süreklilik, dönem kimliği güçlü; imza anı “kaynağın dili”ni bir kez gösterir | İmza anları ayrıca tasarlanmalı | ✓ **öneri** |

Deney: `deneyler/13-stil/donemler.png`. Aynı sahne, beş dönem; değişen yalnız güneş yönü/rengi/şiddeti, gök ışığı,
üstel sis, birkaç malzeme rengi, son geçişte doygunluk/kontrast/ton/sepya/vinyet/gren, ve iki canlılık öğesi
(1453 duman, 19. yy fenerleri).

#### 4b. Dönem palet tablosu (öneri)

Renkler sRGB onaltılık; “kaynak” sütunu paletin neye dayandığını söyler. Palet **temsilî**dir: 04 numaralı belge
de renkleri tek kaynağa dayandırmamayı, “temsilî” etiketlemeyi öneriyor (04 §4, Renkler satırı).

| Dönem (sitedeki atlas) | Seçilen an | Işık | Palet | Malzeme vurgusu | Atmosfer / canlılık | Ortam imzası (en çok bir) | Paletin dayanağı |
|---|---|---|---|---|---|---|---|
| **Byzantion** (MÖ 667 – MS 330) | MS 2. yy sonu (Severus) | Sabah, doğudan alçak güneş (Boğaz'dan doğan), sıcak (~3.500 K) | mermer `#EFE8DA`, kireçtaşı `#D9C7A8`, pişmiş toprak kiremit `#B8643F`, zeytin/servi `#6E7A4A` | Az yapı; çoğu **boyasız alçı** (kanıt ●) | Hafif sıcak pus; liman, kürekli gemiler | — (kanıt zayıf; imza yerine “hayalet” katmanı) | Ege kenti genel malzemesi; temsilî |
| **Konstantinopolis** (330 – 1453) | 1200 (Byzantium 1200 ile karşılaştırılabilir) | Öğleden önce, berrak | almaşık tuğla `#A8583C` + harç `#D8CBB4`, kurşun kubbe `#8C939B`, mermer sütun `#EFE8DA`; **mozaik altını `#C9A24A` yalnız seçili yapıda** | Ayasofya, Havariyun, Hipodrom boyalı (belgeliler) | Hipodrom kalabalığı, Mese, liman | Ayasofya yer kartında içerideki altın mozaik (ön-render, B) | Ayasofya ve Kariye'nin ayakta duran malzemesi [panoda]; Byzantium 1200 |
| **1453 kuşatması** (bir perde) | 29 Mayıs öncesi | Bahar, kapalı, dağınık; düşük kontrast | doygunluk ~%55; sur taşı `#BDB2A0`; top dumanı `#5A534B`; ateş `#FF7A30` (yalnız noktasal) | Kara surları ön planda | Duman sütunları surlar boyunca, gemiler, Haliç zinciri | — (dumanın kendisi imza) | Kuşatma anlatısı (sayfa senaryosu); renkler temsilî |
| **Kostantiniyye I** (1453 – 1700) | 1537 / 1559 | Öğle, berrak | kurşun kubbe `#8C939B`, kesme taş `#E6DDCB`, kiremit `#B9473A`, servi `#3D6B3A`, deniz | Selâtin camileri boyalı | Kadırgalar, tersane | **Matrakçı anı**: plan-eğik minyatüre dönüşüm (düz renk, mürekkep kontur, kıvrımlı deniz) | Matrakçı 1537, Lorichs 1559 [panoda] |
| **Kostantiniyye II** (1700 – 1808) | Lale Devri (1720'ler) | İlkbahar öğleden sonra, altın | boyalı ahşap ev cepheleri **aşı boyası `#E3C27E`, gül kurusu `#D49378`, açık yeşil `#B9C6A8`** (temsilî); lale kırmızısı `#C8603F` yalnız bahçe/kayık vurgusu; **kubbeler kurşun kalır** | Sahilsaraylar, çeşmeler | Kayıklar, bahçe şenlikleri | — (Levni'nin *Surname*'i yer kartında) | Levni *Surname-i Vehbi*, Melling [panoda]; ev renkleri **temsilî** (04: renk kuralları doğrulanamadı) |
| **Kostantiniyye III** (1808 – 1923) | 1838 (Allom) → 1900 | Akşamüstü / alacakaranlık | is tutmuş ahşap `#7A6248`, kâgir (1865 sonrası) `#B8A68A`; sepya derecelendirme | Galata Köprüsü, vapurlar, tramvay | **Fenerler önce Pera'da** (gaz aydınlatmasının yayılış sırası; kesin tarih bu belgede **doğrulanmadı**); vapur dumanı | **Gravür anı** (Allom dili) ya da **fotoğraf tonu** (Abdullah Frères, Sébah) | Allom 1838, fotokrom baskılar (1890'lar) [41], Albert Kahn otokromları (Konstantinopolis kayıtları var [42]) |
| **İstanbul** (1923 – bugün) | 1930'lar → bugün | Berrak öğle | siyah-beyaz fotoğraf tonu (sepya ~%8, kontrast 1,18) → kaydırdıkça **renge açılır** | Prost planı bulvarları | Otomobil, vapur, kalabalık | **Siyah-beyazdan renge geçiş** (tek imza) | Dönem fotoğrafları; bugün için OSM (05) |

Dönem renklerini **sabit malzeme dili** içinde tutmak önemli: kubbe hep kurşun griyse dönemler arası tek fark
ışık ve vurgu olur, okur yapıyı dönemden dönemle tanır. Deneyin ilk sürümünde Lale Devri için kubbeleri turkuaza
boyadım: güzel ama **tarihsel olarak yanlış** (kurşun kubbe turkuaz değildir). Düzeltildi; bu, “dönem paleti”nin
yapıların gerçek malzemesini ezmemesi gerektiğinin canlı örneği.

#### 4c. Geçişler

- **Dönem sınırı:** ışık ve palet değerleri kaydırmaya bağlı olarak 1–1,5 saniyelik bir aralıkta karışır (tek
  uniform takımı). Yapı değişimleri (yükselen kubbe, yanan mahalle) 15 numaralı belgenin konusu.
- **İmza anları:** kaydırmaya bağlı tek dönüşüm (minyatür için kesme 0 → 1, fotoğraf için doygunluk 0 → 1). Aynı
  görünümde iki imza olmaz.
- **`prefers-reduced-motion`:** karışım yerine anında geçiş; eğik-kaydırma kapalı; imza dönüşümü son hâliyle
  gösterilir (animasyonsuz).

### 5. Site temasıyla uyum ve metin okunaklılığı

#### 5a. DESIGN.md → 3B sahne eşlemesi

| DESIGN.md | 3B karşılığı |
|---|---|
| “Tema çerçevede durur, içerik önce” | Sahne **sakin**: tek ışık, az renk, süs yok; anlatıyı metin taşır |
| `--bg` `#140D08` ceviz | Sahne zemini ve maket kaidesinin kenarı |
| Bugünkü harita (`colorize.py`): arazi rampası `(58,41,25)` → `(150,121,80)`, deniz `(12,19,23)` | Maketin arazisi bu rampadan (`#705534` civarı), deniz aynı koyu ton. Deneyde (`oneri-maket.png`) alçı evler bu zeminde en iyi “öne çıktı” |
| `--text` `#F3E8D2` parşömen | Alçı rengi `#EFE8DA` ona yakın: sahne ile metin aynı aileden |
| “Altın azdır”, `--gold` = odak/seçim | Altın **yalnız** seçili yapının konturu ve “varsayım” hayaletinin konturu. Kubbeleri, sınırları altına boyamak yok |
| `--lapis`, `--turquoise` (İznik) | Çini renkleri yalnız yer kartlarında (yakın plan); şehir ölçeğinde görünmez |
| “Bir görünüm, bir imza” | Dönem başına en çok bir ortam imzası (§4) |
| Literata (K-39) | Sahne üstündeki anlatı metni değişmez; sahne ona uyar |

#### 5b. Ölçüm: açık metin (`#F3E8D2`) sahnenin sol alt bandında (görüntünün ~%14'ü)

Her piksel için WCAG kontrastı; tabloda en kötü %5'lik dilim (p5). Perde: koyu ceviz `#140D08`, verilen opaklıkta.
Görsel: `deneyler/13-stil/okunaklik.png`.

| Görüntü | Perdesiz | %45 perde | %65 perde | Zemin parlaklık sapması |
|---|---|---|---|---|
| Düz | 1,8 | 4,7 | 7,7 | 0,159 |
| Maket | 1,6 | 4,2 | 7,2 | 0,168 |
| Maket, site renkleri (öneri) | 1,6 | 4,2 | 7,2 | 0,150 |
| Gravür (açık kâğıt) | 0,9 | 2,7 | 5,3 | 0,267 |
| Gravür, koyu metin + %65 parşömen perde | — | — | **9,2** | — |
| Gravür, koyu “kazıma” | 1,4 | 3,8 | 6,7 | 0,196 |
| Minyatür | 1,1 | 3,2 | 6,0 | 0,284 |
| Toon | 1,4 | 3,8 | 6,7 | 0,204 |
| Dönem: Byzantion | 2,0 | 4,9 | 8,0 | 0,123 |
| Dönem: 1453 | 3,4 | 7,2 | 10,1 | 0,066 |
| Dönem: Lale Devri | 1,4 | 3,8 | 6,7 | 0,230 |
| Dönem: 19. yy | 8,3 | 11,7 | 13,4 | 0,024 |
| Dönem: Cumhuriyet | 1,5 | 4,1 | 7,1 | 0,208 |

**Kurallar (öneri):** metin bandında koyu ceviz perde ≥ %60 (gradyanla); metnin arkasındaki sahne parçası
eğik-kaydırmayla yumuşatılır ve kamera o bölgeye yüksek ayrıntı koymaz; her dönem için bu ölçüm otomatik teste
dönüştürülür (Playwright ekran görüntüsü + p5 kontrast ≥ 4,5). En zor dönemler Lale Devri (canlı palet) ve
minyatür anı; en kolay 19. yy (karanlık).

### 6. Referans panosu (46 satır; dosya indirilmedi)

Erişim: 2026-12-20. ✓ = bu oturumda adres açıldı (HTTP 200); ◇ = başka belgede doğrulanmış bağlantı.

| # | Ne | Bağlantı | Neden bakmalı |
|---|---|---|---|
| **Fiziksel maketler ve panoramalar** ||||
| 1 | Gismondi, *Plastico di Roma imperiale* (1:250) | https://museociviltaromana.it/en/node/4430 ✓ | Bütün şehir maketinin ölçüsü ve tek renkli alçı dili |
| 2 | Bigot, *Plan de Rome* (1:400, alçı, 102 modül) + sanal sürümü | https://rome.unicaen.fr/en/home/ ✓ | Maketin “güncellenebilir hipotez” olarak yaşaması; maket ↔ sanal ikiz |
| 3 | Holyland Kudüs maketi (1:50) | https://en.wikipedia.org/wiki/Holyland_Model_of_Jerusalem ✓ | Bilimsel güncellemelerle yenilenen maket |
| 4 | Miniatürk | https://en.wikipedia.org/wiki/Miniat%C3%BCrk ✓ | İstanbul halkının tanıdığı maket dili |
| 5 | Tarihi Yarımada maketi (İBB + ModelPort, 1:87, 10.000+ figür) | https://dailysabah.com/arts/events/istanbuls-historical-peninsula-replicated-in-detailed-miniature-model ✓ | Canlılık + maket: figür, duman, hareket |
| 6 | London 1840 maketi + projeksiyon (V&A) | https://www.vam.ac.uk/blog/projects/all-i-survey-london-1840 ✓ | Maketin üstüne ışıkla anlatı |
| 7 | Asisi, *Rome 312* panoraması | https://www.asisi.de/en/panorama/rome-312 ✓ | Tek anı binlerce figürle anlatmak |
| 8 | Panorama 1453 Tarih Müzesi | https://en.wikipedia.org/wiki/Panorama_1453_History_Museum ✓ | Aynı olay, panorama dili (telifli; yalnız referans) |
| **Minyatür ve el yazması haritalar** ||||
| 9 | Matrakçı Nasuh, İstanbul (1537) | https://commons.wikimedia.org/wiki/File:Matrak%C3%A7%C4%B1_Nasuh_-_%C4%B0stanbul.jpg ✓ | Plan-eğik imza anının kaynağı |
| 10 | Public Domain Review: Matrakçı'nın haritaları | https://publicdomainreview.org/collection/the-maps-of-matrakci-nasuh-ottoman-polymath ✓ | Matrakçı üslubu ve hak durumu (PD) |
| 11 | Piri Reis, Konstantinopolis (Walters W.658) | https://commons.wikimedia.org/wiki/File:Piri_Reis_-_Map_of_the_City_of_Constantinople_-_Walters_W658370B_-_Full_Page.jpg ✓ | Deniz kıvrımları, yapı simgeleri |
| 12 | *Kitâb-ı Bahriye*, İstanbul (1629 nüshası) | https://commons.wikimedia.org/wiki/File:%C4%B0stanbul,_1629_(Kitab-%C4%B1_Bahriye).jpg ✓ | Aynı dilin başka bir el |
| 13 | Buondelmonti, Konstantinopolis (Düsseldorf nüshası) | https://commons.wikimedia.org/wiki/File:Map_of_Constantinople_by_Cristoforo_Buondelmonti,_D%C3%BCsseldorf_copy.png ✓ | Bizans'ın son yüzyılı; Batı minyatür dili |
| 14 | Levni, *Surname-i Vehbi* | https://commons.wikimedia.org/wiki/Category:Surname-%C4%B1_Vehbi_of_Ahmed_III ✓ | Lale Devri paleti |
| 15 | Osmanlı minyatürü (genel) | https://en.wikipedia.org/wiki/Ottoman_miniature ✓ | Düz renk, gerçekçilik kaygısı yok |
| **Gravür, panorama, resim** ||||
| 16 | Lorichs, *Prospect of Constantinople* (1559) | https://commons.wikimedia.org/wiki/Category:Prospect_of_Constantinople_(1559) ✓ | Gravür/mürekkep dilinin İstanbul'daki zirvesi |
| 17 | Lorichs, Leiden dijital koleksiyonu | https://digitalcollections.universiteitleiden.nl/view/item/2026523 ✓ | Yüksek çözünürlük, çizgi yoğunluğu incelemesi |
| 18 | Allom & Walsh (1838), NYPL | https://digitalcollections.nypl.org/collections/constantinople-and-the-scenery-of-the-seven-churches-of-asia-minor-illustrated ◇ | 19. yy gravür anı; ışık ve atmosfer |
| 19 | Melling | https://en.wikipedia.org/wiki/Antoine_Ignace_Melling ◇ | 18. yy sonu ışık, Boğaz kıyısı |
| 20 | Vavassore, *Byzantium sive Constantineopolis* | https://commons.wikimedia.org/wiki/File:Giovanni_Andreas_Vavassore,_Byzantivm_sive_Costantineopolis.jpg ◇ | Ağaç baskı kuşbakışı |
| 21 | Kauffer–Le Chevalier planı (1776/1786) | https://commons.wikimedia.org/wiki/File:Plan_de_la_ville_de_Constantinople_et_de_ses_faubourgs,_tant_en_Europe_qu%27en_Asie_-_lev%C3%A9_g%C3%A9om%C3%A9triquement_en_1776_par_Fr._Kauffer_;_v%C3%A9rifi%C3%A9_et_augment%C3%A9_en_1786_par_le_m%C3%AAme_Fr._Kauffer_et_par_M._Le_Chevalier_-_btv1b53027654c.jpg ◇ | Harita sanatı: tarama ve el yazısı |
| **Fotoğraf ve renk** ||||
| 22 | Sébah & Joaillier, Galata Kulesi'nden panorama | https://commons.wikimedia.org/wiki/File:Panorama_de_Constantinople,_pris_de_La_Tour_de_Galata_-_par_Sebah_%26_Joaillier._LCCN2007660407.tif ◇ | 19. yy sonu fotoğraf tonu |
| 23 | Robertson & Beato panoraması | https://artsandculture.google.com/asset/panorama-of-constantinople-james-robertson-and-felice-beato/UwEHl9qaVWzjbA ✓ | Albümin baskı tonu |
| 24 | Abdullah Frères | https://en.wikipedia.org/wiki/Abdullah_Fr%C3%A8res ✓ | Saray fotoğrafçıları; ton referansı |
| 25 | Fotokrom süreci | https://en.wikipedia.org/wiki/Photochrom ✓ | 1890'ların renkli baskısı: 19. yy paleti için |
| 26 | Albert Kahn, *Archives de la Planète* portalı (otokrom) | https://collections.albert-kahn.hauts-de-seine.fr/ ✓ | 1910'ların gerçek renkli fotoğrafı; Konstantinopolis kayıtları var (lisans **doğrulanmadı**) |
| 27 | Kariye (Chora) | https://en.wikipedia.org/wiki/Chora_Church ✓ | Bizans mozaik paleti |
| **NPR ve stilize oyunlar** ||||
| 28 | Obra Dinn geliştirme günlükleri | https://dukope.com/devlogs/obra-dinn/tig-32/ ✓ | 1-bit dither'ın hareket sorunu ve çözümleri |
| 29 | Pentiment sanat yönü (Hannah Kennedy) | https://www.gamedeveloper.com/art/deep-dive-the-art-of-pentiment ✓ | El yazması/ağaç baskı dilinin oyuna çevrilmesi, kamera kısıtı |
| 30 | Townscaper | https://www.townscapergame.com/ ✓ | Prosedürel ev dokusu + illüstratif ışık |
| 31 | Bad North | https://www.badnorth.com/ ✓ | Ada-diorama çerçevesi |
| 32 | Tiny Glade (Pounce Light) | https://pouncelight.games/tiny-glade/ ✓ | Diorama ışığı, yumuşak gölge |
| 33 | Sable (Moebius esinli) | https://en.wikipedia.org/wiki/Sable_(video_game) ✓ | Kenar çizgisi + düz renk |
| 34 | Ōkami (sumi-e) | https://en.wikipedia.org/wiki/%C5%8Ckami ✓ | Mürekkep resmi dilinin 3B'si |
| 35 | Townscaper'da “Eski Bizans” | https://www.gog.com/forum/townscaper/old_byzantium_in_townscaper ✓ | Oyuncuların İstanbul'u bu dille kurması (uyarı örneği) |
| **Mimari görselleştirme ve web** ||||
| 36 | *A Portrait of Tenochtitlan* + tarayıcı görüntüleyici | https://retratodetenochtitlan.mx/ ✓ | En yakın hedef: tek ışık, tek palet, tek an |
| 37 | Byzantium 1200 | https://www.byzantium1200.com/ ✓ | İstanbul'un ön-render yeniden kurulumu (telifli) |
| 38 | Rome Reborn 2.0 (Esri vaka çalışması) | https://www.esri.com/software/cityengine/industries/rome-reborn ✓ | Gerçekçi uç; kural tabanlı ev dokusu |
| 39 | Isometric NYC | https://isometric.nyc/ ✓ | Maket havasında 2B karo şehir |
| 40 | Yasak Şehir, three.js | https://discourse.threejs.org/t/procedurally-generated-forbidden-city-full-first-person-walkthrough-zero-external-3d-models/95838 ✓ | Kodla mimari; stilize-gerçekçi arası |
| **Harita sanatı ve teknik örnekler (ek)** ||||
| 41 | Eduard Imhof | https://en.wikipedia.org/wiki/Eduard_Imhof ✓ | Kabartma gölgelendirme ustası; hava perspektifi |
| 42 | Relief Shading (ETH) ve plan-eğik kabartma | https://reliefshading.com/ ✓ · https://ikgrelief.ethz.ch/design/plan-oblique-relief/ | Bugünkü harita dilimiz + minyatür anının kartografik karşılığı |
| 43 | Daniel Huffman, Blender'da kabartma | https://somethingaboutmaps.wordpress.com/2017/11/16/creating-shaded-relief-in-blender/ ✓ | Ön-render arazi ışığı |
| 44 | Moebius tarzı son işlem (Heckel) | https://blog.maximeheckel.com/posts/moebius-style-post-processing/ ✓ | Kenar + tarama + titrek çizgi, R3F |
| 45 | R3F Sketch Material canlı demo | https://r3f-sketch-material.vercel.app/ ✓ | Nesneye yapışık tarama, “kalem değiştirince yeniden çizilme” geçişi |
| 46 | three.js örnekleri: outline, toon, sobel, dof | https://threejs.org/examples/webgl_postprocessing_outline.html ✓ · https://threejs.org/examples/webgl_materials_toon.html ✓ · https://threejs.org/examples/webgpu_postprocessing_sobel.html ✓ · https://threejs.org/examples/webgpu_postprocessing_dof_basic.html ✓ | Hazır yapı taşları |

## Bize uygunluk

### A — Yaşayan maket
- **Yarar:** Önerilen sanat yönü doğrudan A'nın adı. 08'in kitiyle köşe rengi + tek ışık + dönem ayarları yeter;
  doku yok, model satın alma yok. Deneyde 1.100 ev + simge yapılar tek birleşik ağda ~51 bin üçgen; düz stil ile
  maket (gölgesiz) aynı maliyette. Belirsizlik kodlaması (boyalı / alçı / hayalet) A'nın en ucuz dürüstlük aracı.
- **Yaramaz:** VSM yumuşak gölge ve tam çözünürlüklü eğik-kaydırma telefonda. Bunlar kalite seviyesine bağlanmalı
  (`/panel/plan`'daki düşük/orta/yüksek düzeni, 01 §6).
- **Neden:** tema, dürüstlük, maliyet ve okunaklılık aynı yönü gösteriyor.

### B — Gerçekçi canlandırma
- **Yarar:** Gerçekçilik canlı sahnede değil, **yer kartlarında** (bir yapıya dokununca açılan ön-render
  görüntü/kısa video) ve sinematik ara geçişlerde. Orada suluboya (Kuwahara), gravür (Freestyle/Line Art) ya da
  gerçekçi Eevee/Cycles kullanılabilir; ama “canlandırma” etiketiyle.
- **Yaramaz:** canlı sahnenin gerçekçiliğe kayması: maket diliyle yan yana gerçekçi bir Ayasofya “kostüm” olur.

### C — Yapay zekâ sahneleri
- **Yarar:** Stil seçimi C'yi kolaylaştırır: gravür ya da minyatür dilindeki bir yapay zekâ sahnesi “yorum”
  olduğunu görsel olarak da söyler. Isometric NYC (02) maket havasının 2B yapay zekâ karolarıyla da kurulabildiğini
  gösteriyor.
- **Yaramaz:** gerçekçi yapay zekâ görüntüsü: hem “bu gerçekti” der hem de doğrulanamaz. Steam'deki *Sultan's
  Decree* sayfası minyatür üslubundaki portrelerin yapay zekâyla üretildiğini açıkça beyan ediyor [43]: alanda
  beyan normu oluşuyor, biz de beyan etmeliyiz.

## Önerilen sanat yönü

### Ana: “Dersaadet maketi”

**Tanım (bir cümle):** Bugünkü deri tonlu harita bir müze kaidesine dönüşür; üstünde boyasız alçıdan bir şehir
durur; belgeli simge yapılar boyanmıştır; varsayımlar hayalettir; tek, sıcak bir güneş dönemi anlatır.

| Bileşen | Karar |
|---|---|
| Zemin | Bugünkü `colorize.py` rampası (deri), deniz `#0C1317` civarı; kaide kenarı ceviz `#2A1C10` |
| Ev dokusu | Boyasız alçı `#EFE8DA`–`#F1EBDF`, kiremit `#C78A68` (yumuşatılmış); dönemde ahşap tonları ayarla |
| Simge yapılar | Belgeliyse gerçek malzeme rengi; değilse alçı; varsayımsa hayalet + altın kontur |
| Işık | Tek yönlü güneş (dönem tablosu), soğuk gök ışığı (Gooch etkisi), AO yok ya da fırınlanmış |
| Gölge | PCF, durağan sahnede bir kez çiz; yüksek seviyede yumuşatma; telefonda düşük çözünürlüklü |
| Son işlem | Masaüstünde yarım çözünürlüklü eğik-kaydırma (metin bandına denk), vinyet, %2–3 gren (DESIGN.md: doku %2–4) |
| Altın | Yalnız odak/seçim ve varsayım konturu |
| İmzalar | 1537 minyatür dönüşümü; 1838 gravür ya da 1900 fotoğraf tonu; 1923 siyah-beyazdan renge |

**Gerekçe:** (1) site temasıyla en uyumlu (deneyde site renkleriyle, `oneri-maket.png`); (2) “model = hipotez”
geleneğiyle dürüst; (3) en ucuz ve telefonda en hafif (gölgesiz maliyeti düz stille aynı); (4) koyu zemin,
sayfanın açık metniyle uyumlu (%62 perdede 7,2:1); (5) dönem ayrımı yalnız ayar değerleriyle yapılabiliyor;
(6) A → B → C geçişinde dil bozulmadan B (yer kartları) ve C (yorum sahneleri) eklenebiliyor.

### Yedek: “Gravür” (iki biçimi)

- **Açık kâğıt** (Lorichs/Allom): anlatı metni bu kipte parşömen panelde **koyu** yazılır (9,2:1). Sayfa düzeninde
  değişiklik ister.
- **Koyu kazıma** (ceviz zemin, parşömen çizgi): sayfa düzeni aynı kalır; ayar emeği ister.
- Ne zaman ana olur: kullanıcı “daha el yapımı, daha kitap gibi” isterse ya da maket denemesi “oyuncak” bulunursa.
  Maliyeti makete göre ~1,5–3× (normal ön-geçişi + kenar geçişi), ama gölge yumuşatma gerekmediği için telefonda
  VSM'li maketten ucuz.

## Kaçınılacaklar

1. **Gerçekçi canlı sahne** (PBR dokulu, foto gerçekçi): “bu gerçekti” der, kanıt taşımaz, pahalı.
2. **Dönem paletinin malzemeyi ezmesi:** kurşun kubbeyi turkuaza, taşı altına boyamak (deneyde yaptım, düzelttim).
3. **Altın yağmuru:** kubbeleri, surları, kıyıyı altınla çizmek (DESIGN.md §2.3 “altın azdır”).
4. **Her dönemde başka stil:** sürekli stil değişimi = kostüm + kamera sürekliliğinin kaybı.
5. **Ekran uzayında tarama/dither:** kaydırırken yüzer; tarama dünyaya bağlanmalı [4][7].
6. **Uzakta ince çizgi:** moiré; uzaklıkta düz tona geçiş şart (deneyde `fwidth` ile).
7. **Perdesiz metin:** hiçbir stil perdesiz 4,5:1 vermiyor.
8. **Eğik-kaydırmayı her yerde, tam çözünürlükte:** hem pahalı hem “oyuncak” hissi; az ve masaüstünde.
9. **VSM / yüksek çözünürlüklü dinamik gölge telefonda;** `PCFSoftShadowMap`'e güvenmek (r187'de yok).
10. **Toon/low-poly “sevimli oyun” dili,** emoji renkli paletler, parlak doygun mavi deniz.
11. **Glassmorphism, anlamsız gradyan, her bölümde aynı solma** (CLAUDE.md §5) sahne üstü arayüzde de geçerli.
12. **Yapay zekâ çıktısını stil kılıfıyla saklamak:** minyatür ya da gravür görünümü “yorum” etiketinin yerini tutmaz.
13. **Sis ve pusla ayrıntı saklamak:** dönem atmosferi kanıtsız bölgeleri gizlemek için kullanılmaz; kanıtsız bölge
    hayalet katmanla açıkça gösterilir.

## Denemeler

**Deney: aynı sahne, beş stil, beş dönem** — kod `deneyler/13-stil/scene.js.txt`, `shot.cjs.txt` (uzantı `.txt`,
sitenin lint/derleme hattına girmesin diye); çalışma kopyası
`/tmp/claude-0/s/154294549642/scratchpad/arastirma/a13/exp/`.

- **Nasıl:** three r187 (`WebGLRenderer` + `EffectComposer`), 08'in kiti (`kit.mjs`) + basit kırma çatılı ev üreteci,
  servi/yuvarlak ağaç, gemiler; Playwright + başsız Chromium (SwiftShader). Parametreler: `style`, `period`, `cam`,
  `site`, `belirsiz`, `inv`, `sh`, `ts`.
- **Stiller:** düz (08'in ışığı); maket (alçı, balsa/deri kaide, VSM gölge, iki geçişli eğik-kaydırma, vinyet + gren);
  gravür (Lambert → dünyaya bağlı tarama, gravür denizi, derinlik + normal kenar); minyatür (plan-eğik kesme,
  düz renk, yön tonlaması, kıvrımlı deniz, kenar); toon (`MeshToonMaterial` + `OutlineEffect`).
- **Dönemler:** Byzantion, 1453, Lale Devri, 19. yy, Cumhuriyet (yalnız ayar değerleri + duman/fener).
- **Ek:** belirsizlik kodlaması; site renkleriyle maket; koyu kazıma gravür; okunaklılık ölçümü (Python, WCAG).

**Ölçüm (1200×700, DPR 1, yazılım GPU'su, 8 kare ortalaması; yalnız göreli):**

| Stil | ms/kare | Çizim çağrısı | Üçgen/kare (gölge ve ön-geçişler dahil) |
|---|---|---|---|
| Düz, gölgesiz | 52 | 8 | 51k |
| Maket, gölgesiz, eğik-kaydırmasız | 55 | 8 | 51k |
| Düz, PCF 4096 | 108–121 | 9 | 102k |
| Maket, PCF, eğik-kaydırmasız | 115 | — | 102k |
| Maket, PCF + eğik-kaydırma (2 × 13 dokunuş, tam çözünürlük) | 241 | — | 102k |
| Maket, VSM + eğik-kaydırma | 1.146–1.244 | 18 | 102k |
| Gravür | 164–184 | 17 | 204k |
| Minyatür | 78–91 | 15 | 102k |
| Toon | 125 | 13 | 153k |

**Sonuç:** maket dilinin kendisi bedava; bedel gölge yumuşatma ve tam ekran bulanıklıkta. Minyatür en ucuz.
Gravür iki kat üçgen ve bir ek geçiş ister. Bu sayılar telefonda farklı olur; 14 numaralı belgedeki gerçek bütçe
ölçümüyle birleştirilmeli.

**Görüntüler (hepsi kendi çizimimiz, ≤ 200 KB):** `deneyler/13-stil/stiller.png`, `donemler.png`,
`oneri-maket.png`, `belirsizlik.png`, `gravur-koyu.png`, `okunaklik.png`.

**Gözlemler:**
- Maket, site renkleriyle (deri arazi + koyu deniz) belirgin biçimde daha “bizim” görünüyor; açık balsa zemin
  “oyuncak” diyor.
- Gravür, harita ölçeğinde bile okunuyor ama ayrıntı yoğunluğu metnin arkasında fazla.
- Minyatür kesmesi kubbeleri dikine uzatıyor (yumurta biçimi); Matrakçı'da da kubbeler cepheden çizilir, ama
  abartı katsayısı (deneyde 1,15) yapı bazında ayarlanmalı.
- 1453 dumanı sprite'larla zayıf kaldı: duman 12 numaralı belgenin yöntemleriyle (parçacık, hacim) yapılmalı.
- Deneyin ilk Lale Devri paleti kubbeleri turkuaza boyadı (yanlış); düzeltildi.

## Açık kalanlar / doğrulanamayanlar

- **“Lorenzo maketleri”:** bu adla bir İstanbul/Konstantinopolis maketi bulunamadı; arama Lorichs panoraması,
  Gismondi ve Bigot maketlerini döndürdü. Kastedilen kaynak kullanıcıya sorulmalı.
- **“Sayın 'Hayalet'”:** minyatür estetiğinde böyle bir 3B çalışma bulunamadı. Minyatür üslubunda bulunanlar 2B:
  *Nakkash: A Miniature Adventure* (arama özetine göre 2026 2. çeyrekte çıkması planlanan, kolaj minyatür
  mikro-oyunlar; kaynak sayfası artık 404, **doğrulanmadı**) [45], *Sultan's Decree* (yapay zekâ beyanlı) [43].
  Minyatür dilinde **3B** bir oyun/proje bulunamadı: bu boşluk bizim için fırsat.
- Schumann ve ark. 1996'nın bulguları (özet gizli, tam metin okunmadı).
- SIGGRAPH 2025'te stilize gerçek zamanlı çizim üzerine bir **kurs** bulunamadı; yalnız “Stylization in Unreal
  Engine” Labs oturumu (arama sonucu, sayfası okunmadı) [46].
- Codrops'un Aralık 2026 TSL mürekkep/tarama yazısı (site bu ortamdan açılmadı) [44].
- Albert Kahn otokromlarının yeniden kullanım lisansı; fotokrom koleksiyonunun (Library of Congress) erişimi bu
  ortamdan engellendi.
- Gaz aydınlatmasının İstanbul'da yayılış sırası ve tarihleri (Dolmabahçe Gazhanesi'nin tarihi kaynakta yok).
- Tüm başarım sayıları yazılım GPU'sundan; gerçek telefon ölçümü yok.
- Lale Devri ev renkleri temsilî (04: renk kuralları doğrulanamadı).

## Kaynaklar

Erişim tarihi hepsi için **2026-12-20**.

İç belgeler: `docs/DESIGN.md` (renk token'ları, ilkeler); `docs/tarih-3b/arastirma/01-mevcut-durum.md`;
`02-dunyadaki-ornekler.md` (örnekler, Kingdom Come alıntısı, Constantinople 1150); `04-kaynaklar-osmanli.md`
(renk ve konut notları); `08-simge-yapilar.md` (kit, lisans tuzakları); `scripts/tarih/harita/colorize.py`
(harita renkleri).

1. Lucas Pope, “Dither Upgrade” (Obra Dinn günlüğü, TIGSource arşivi) — https://dukope.com/devlogs/obra-dinn/tig-02/ — Bayer ve mavi gürültü karşılaştırması.
2. Lucas Pope, “Dithering Revisited” — https://dukope.com/devlogs/obra-dinn/tig-18/ — 960×540'a çıkış, Werness yöntemi.
3. Lucas Pope, “Shades and Lines / Upscaling” — https://dukope.com/devlogs/obra-dinn/tig-31/ — doku ve çizgiyi ayrı büyütme.
4. Lucas Pope, “Dithering Process / Hold Still Please / Stabilizing the Dither” — https://dukope.com/devlogs/obra-dinn/tig-32/ — ekran uzayı dither'ın hareket sorunu ve eşleme denemeleri.
5. Maxime Heckel, “Moebius-style post-processing and other stylized shaders” (26 Mar 2024) — https://blog.maximeheckel.com/posts/moebius-style-post-processing/ — Sobel (derinlik + normal), tarama, titrek çizgi.
6. Maxime Heckel, “On Crafting Painterly Shaders” (29 Eki 2024) — https://blog.maximeheckel.com/posts/on-crafting-painterly-shaders/ — Kuwahara ile tarayıcıda boyacı görünüm.
7. Abhishek Verma, “R3F Sketch Material” (three.js forumu, 17 Eki 2026; MIT) — https://discourse.threejs.org/t/r3f-sketch-material-a-hand-drawn-ballpoint-look-for-any-mesh-all-in-the-shader/95455 · demo https://r3f-sketch-material.vercel.app/ — nesne uzayı triplanar tarama, ters gövde + `EdgesGeometry`.
8. pmndrs/postprocessing — https://github.com/pmndrs/postprocessing · npm 6.39.6 (Zlib, son güncelleme 1 Kas 2026; paket içinde `TiltShiftEffect`, `DepthOfFieldEffect`, `OutlineEffect`, `SepiaEffect`, LUT vb. sınıfları doğrudan görüldü).
9. three.js örnekleri — https://threejs.org/examples/webgl_postprocessing_outline.html, https://threejs.org/examples/webgl_materials_toon.html, https://threejs.org/examples/webgpu_postprocessing_sobel.html, https://threejs.org/examples/webgpu_postprocessing_dof_basic.html.
10. three.js 0.187.0 kaynağı (`node_modules/three`): `examples/jsm/effects/OutlineEffect.js`, `src/nodes/display/ToonOutlinePassNode.js`, `examples/jsm/tsl/display/{SobelOperatorNode,Lut3DNode,DepthOfFieldNode,Sepia,PixelationPassNode,RetroPassNode}.js`; `PCFSoftShadowMap` kaldırılma uyarısı deney konsolunda — https://github.com/mrdoob/three.js
11. T. Strothotte ve ark., “How to Render Frames and Influence People”, *Computer Graphics Forum* 13(3), 1994 — https://doi.org/10.1111/1467-8659.1330455 — görünen kesinlik ve güven.
12. J. Schumann ve ark., “Assessing the effect of non-photorealistic rendered images in CAD”, CHI '96 — https://doi.org/10.1145/238386.238398 — özet okunamadı.
13. J. Wood ve ark., “Sketchy Rendering for Information Visualization”, IEEE TVCG 2012 — https://doi.org/10.1109/TVCG.2012.262 · açık erişim özet https://openaccess.city.ac.uk/id/eprint/1274/ — kabalık algısı, katılım.
14. T. Saito, T. Takahashi, “Comprehensible rendering of 3-D shapes”, SIGGRAPH 1990 — https://doi.org/10.1145/97880.97901 — G-tampon ve kenar çizgisi.
15. E. Praun ve ark., “Real-time hatching”, SIGGRAPH 2001 — https://doi.org/10.1145/383259.383328 · https://hhoppe.com/hatching.pdf
16. A. Gooch ve ark., “A non-photorealistic lighting model for automatic technical illustration”, SIGGRAPH 1998 — https://doi.org/10.1145/280814.280950
17. A. Bousseau ve ark., “Interactive watercolor rendering with temporal coherence and abstraction”, NPAR 2006 — https://doi.org/10.1145/1124728.1124751
18. S. E. Montesdeoca ve ark., “Art-directed watercolor stylization of 3D animations in real-time”, *Computers & Graphics* 2017 — https://doi.org/10.1016/j.cag.2017.03.002
19. R. T. Held, E. A. Cooper, J. F. O'Brien, M. S. Banks, “Using blur to affect perceived distance and size”, *ACM TOG* 2010 — https://doi.org/10.1145/1731047.1731057 — eğik-kaydırmanın bilimsel temeli (özet okundu).
20. B. Jenny, T. Patterson, “Introducing Plan Oblique Relief”, *Cartographic Perspectives* 57, 2007 — https://doi.org/10.14714/cp57.279
21. B. Jenny, J. Buddeberg, C. Hoarau, J. Liem, “Plan oblique relief for web maps”, *CaGIS* 2015 — https://doi.org/10.1080/15230406.2015.1015169
22. ETH Zürih, Relief Shading — https://reliefshading.com/ · plan-eğik sayfası https://ikgrelief.ethz.ch/design/plan-oblique-relief/
23. Daniel Huffman, “Creating Shaded Relief in Blender” (2017, güncel. 2023) — https://somethingaboutmaps.wordpress.com/2017/11/16/creating-shaded-relief-in-blender/
24. Surma, “Ditherpunk” — https://surma.dev/things/ditherpunk/
25. Hannah Kennedy, “Deep Dive: Behind the evocative medieval manuscript art of Pentiment”, *Game Developer*, 25 Oca 2023 — https://www.gamedeveloper.com/art/deep-dive-the-art-of-pentiment — 13 kişilik ekip, düzleştirme için raylı hareket.
26. Wikipedia, *Pentiment (video game)* — https://en.wikipedia.org/wiki/Pentiment_(video_game) — el yazması, erken baskı, ağaç baskı; Nürnberg Kroniği.
27. Thomas Kole, *A Portrait of Tenochtitlan* — https://tenochtitlan.thomaskole.nl/ · görüntüleyici https://retratodetenochtitlan.mx/ — 1,5 yıl, danışman listesi.
28. Université de Caen Normandie, *Plan de Rome* — https://rome.unicaen.fr/en/home/ — Bigot maketi 1:400, ~70 m², 102 modül, *plans-reliefs* geleneği.
29. Museo della Civiltà Romana, “Model of imperial Rome” — https://museociviltaromana.it/en/node/4430 — Gismondi maketi (ölçü 1:250 ve 1933–37 yapım bilgisi arama özetinden; sayfa gövdesi okunamadı).
30. Daily Sabah, “Istanbul's historical peninsula replicated in detailed miniature model” — https://dailysabah.com/arts/events/istanbuls-historical-peninsula-replicated-in-detailed-miniature-model — 1:87, 10.000+ figür, 5 yıl.
31. Wikipedia, *Miniatürk* — https://en.wikipedia.org/wiki/Miniat%C3%BCrk — 2003, 60 İstanbul yapısı.
32. Public Domain Review, “The Maps of Matrakçı Nasuh, Ottoman Polymath” — https://publicdomainreview.org/collection/the-maps-of-matrakci-nasuh-ottoman-polymath — üslup, PD hak etiketi.
33. Wikimedia Commons, *Matrakçı Nasuh – İstanbul* — https://commons.wikimedia.org/wiki/File:Matrak%C3%A7%C4%B1_Nasuh_-_%C4%B0stanbul.jpg
34. Wikipedia, *Return of the Obra Dinn* — https://en.wikipedia.org/wiki/Return_of_the_Obra_Dinn
35. Wikipedia, *Townscaper* — https://en.wikipedia.org/wiki/Townscaper · https://www.townscapergame.com/
36. *Bad North* resmî site — https://www.badnorth.com/ · https://en.wikipedia.org/wiki/Bad_North
37. Wikipedia, *Tiny Glade* — https://en.wikipedia.org/wiki/Tiny_Glade — iki kişilik stüdyo, Bevy tabanlı “diorama” oyunu · https://pouncelight.games/tiny-glade/
38. Wikipedia, *Sable* — https://en.wikipedia.org/wiki/Sable_(video_game)
39. Blender 5.3 Kılavuzu, Freestyle — https://docs.blender.org/manual/en/latest/render/freestyle/introduction.html
40. Blender 5.3 Kılavuzu, Line Art değiştiricisi — https://docs.blender.org/manual/en/latest/grease_pencil/modifiers/generate/line_art.html
41. Wikipedia, *Photochrom* — https://en.wikipedia.org/wiki/Photochrom
42. Musée Albert-Kahn, Portail Images (69.000+ kayıt, *Archives de la Planète*) — https://collections.albert-kahn.hauts-de-seine.fr/ — “constantinople” araması sonuç bağlantıları döndürdü (kayıtlar tek tek okunmadı); lisans okunmadı.
43. Steam, *Sultan's Decree* — https://store.steampowered.com/app/4691130 — Steam'in “AI Generated Content Disclosure” bölümü: yapay zekâ görselleri geliştiricinin “Osmanlı minyatür üslubuna uydurduğu” beyan edilmiş (sayfa okundu).
44. Codrops, “Building a Procedural & Organic Texture Shader with Three.js and TSL” (3 Ara 2026) — https://tympanus.net/codrops/2026/12/03/procedural-organic-texture/ — arama özeti; site bu ortamdan açılmadı.
45. *Nakkash: A Miniature Adventure* (arama sonucu, GamerMarkt) — https://www.gamermarkt.com/blog/?p=6884 — sayfa 404; doğrulanmadı.
46. ACM SIGGRAPH History Archives, “Stylization in Unreal Engine” (SIGGRAPH 2025 Labs) — https://history.siggraph.org/?p=217764 — arama sonucu; okunmadı.
47. npm, `three-custom-shader-material` 6.4.0 (MIT, 12 Eki 2025) — https://www.npmjs.com/package/three-custom-shader-material
48. npm, `n8ao` 2.1.2 (CC0, 17 Ara 2026) — https://www.npmjs.com/package/n8ao
49. Wikipedia, *Dolmabahçe Gazhanesi* (tr) — https://tr.wikipedia.org/wiki/Dolmabah%C3%A7e_Gazhanesi — gaz aydınlatması (tarih vermiyor).
50. Wikipedia, *Ottoman miniature* — https://en.wikipedia.org/wiki/Ottoman_miniature
51. Wikipedia, *Eduard Imhof* — https://en.wikipedia.org/wiki/Eduard_Imhof
52. Wikipedia, *Ōkami* — https://en.wikipedia.org/wiki/%C5%8Ckami

Ayrıca referans panosundaki ◇ işaretli bağlantılar 02, 03 ve 04 numaralı belgelerden alındı ve orada doğrulandı.
