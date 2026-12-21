## Tarih 3B — Faz 6 raporu: evler ve mahalleler (dönem stilleri)

Tarih: 21 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-67 · Sayfalar: `/panel/tarih-3b` (1453 şehri),
`/panel/tarih-3b/vitrin` (“Sıradan yapılar”), `/tarih` XI. bölüm · Önceki teslimat: `docs/raporlar/tarih-3b-faz-5.md`

### 1. Özet

- **Şehrin evleri yeniden yapıldı.** Eskiden evler rastgele serpilmiş tek tip kutulardı. Artık sokak boyunca dizilir,
  önleri sokağa bakar, aralarında çıkmaz sokaklar ve bahçe boşlukları kalır.
  - Sur içinde Bizans evleri: tek katlı yığma ev, damında ahşap oda (gurfe) olan ev, avlulu ev.
  - Galata'da üç katlı, bitişik taş evler.
  - Üsküdar'da tek katlı Osmanlı evleri.
- **On ev stili, beş dönem karışımı.** Bizans'tan apartmana kadar her stilin ölçüsü, kaynağı ve kanıt düzeyi
  (`lib/tarih3d/konut.ts`) var. Biçimi temsilî olan evde pencere ve süs yok.
- **Vitrinde “Sıradan yapılar”.** Yapı vitrininde iki yeni örnek:
  - **Sıradan ev:** beş evlik bir sokak sırası, altı dönemde (~1000, 1453, ~1550, 1750, 1880, ~1960).
  - **Mahalle dokusu:** ~190 m'lik bir mahalle, beş dönemde. Planın istediği iki doku buradadır: **1453** (seyrek
    Bizans) ve **1559** (erken Osmanlı); ayrıca 1750, 1880 ve ~1960.
- Belgeselin XI. bölümü (1453) aynı şehri kullanır; yeni evler orada da görünür.
- Yeni npm bağımlılığı ve yeni veri dosyası yok: evler tarayıcıda, Worker içinde, kuralla üretilir.

### 2. Ev stilleri

Ölçüler metre. “Tepe” yerden çatının en yüksek noktası. Üçgen sayısı yakın/uzak ayrıntıda tek ev için.

| Stil | Cephe × derinlik | Kat × kat boyu | Çatı | Komşuya aralık | Çıkma | Tepe | Kanıt | Pencere | Üçgen |
|---|---|---|---|---|---|---|---|---|---|
| Bizans evi, tek kat | 6,5–9 × 7–9 | 1 × 3,6 | beşik 12° | 3–5 | — | 4,5 | temsilî | yok | 16/16 |
| Bizans evi, gurfeli | 7–9 × 8–10 | 1 × 3,4 | düz dam + ahşap oda | 3–5 | — | 6,5 | temsilî | yok | 26/26 |
| Bizans evi, avlulu | 8–11 × 12–15 | 2 × 3,4 | beşik 12° | 3,6–6 | — | 7,6 | temsilî | yok | 46/26 |
| Galata'da taş ev | 5,5–7,5 × 8–11 | 3 × 3,2 | beşik 20° | 0–0,6 | — | 11,3 | temsilî | yok | 16/16 |
| Osmanlı evi, tek kat | 6–8 × 7–9 | 1 × 3,2 | kırma 22° | 1–3 | — | 4,6 | temsilî | yok | 26/16 |
| Osmanlı evi, iki kat | 5,5–7 × 8–10 | 2 × 3 | kırma 22° | 0–1,5 | 0,9 | 7,3 | güçlü tahmin | var | 38/28 |
| Osmanlı sıra evi, üç kat | 5–6 × 8–10 | 3 × 3 | kırma 22° | 0–0,4 | 0,9 | 10,1 | güçlü tahmin | var | 44/28 |
| Kâgir sıra ev | 6–8 × 10–13 | 3 × 3,6 | kırma 16° | 0–0,2 | — | 11,8 | güçlü tahmin | var | 50/26 |
| Apartman | 10–14 × 12–16 | 6 × 3 | düz | 0–0,3 | — | 21,4 | temsilî | yok | 30/30 |
| Yıkık ev | 6–9 × 7–9 | — | yok | 2–5 | — | 3,1 | temsilî | yok | 40/30 |

Kaynaklar (kartlarda adıyla):

| Kaynak | Neyin dayanağı |
|---|---|
| Zenon'un yapı yasası (CJ VIII.10.12, 476–479) | Bizans evleri arasında 12 ayak (~3,6 m) |
| Yılmaz, “Fetih ve sonrasında barınma kültürü” | Fetihten sonra vakıf kayıtlarındaki Bizans'tan kalma, çoğu tek katlı yığma evler ve gurfeler |
| Özkaya, 18. yüzyıl vakıf kayıtları | Evlerin %9'u tek, %59'u iki, %32'si üç katlı; 16. yüzyılda çoğunlukla tek kat |
| Çobancaoğlu vd., METU JFA 2018 | Çıkma 80–100 cm, sıra ev parseli 5–6 × 8–10 m, iki-dört eğimli çatı |
| Çokuğraş ve Gençer, ITU A|Z 2016 | Kat yüksekliği sınırları, kâgir zorunluluğu |
| 1865 Hocapaşa yangını üzerine tez | Yangından sonra ahşap yasağı ve kâgir sıra ev |

Dönem karışımları (`DOKU_DONEMLERI`):

| Dönem | Başlangıç | Karışım | Sıklık | Kanıt |
|---|---|---|---|---|
| Geç Bizans | 1204 | tek kat %55, gurfeli %25, avlulu %20 | seyrek (0,45) | temsilî (Clavijo'nun “bostanlarla ayrılmış küçük mahalleleri”) |
| Erken Osmanlı | 1453 | Osmanlı tek kat %72, gurfeli %16, Bizans tek kat %12 | 0,7 | güçlü tahmin |
| 18. yüzyıl | 1700 | tek %9, iki %59, üç %32 | 0,9 | belgeli (Özkaya) |
| 19. yüzyıl sonu | 1870 | iki %34, üç %36, kâgir %30 | sık | temsilî |
| Apartmanlaşma | 1950 | apartman %72, kâgir %18, üç kat %10 | sık | temsilî |

### 3. Mahalle kuralı (sokak dizisi)

`lib/tarih3d/doku.ts`, saf ve Worker'a uygun:

1. **Sokaklar.** Bölgenin merkezinden başlayan ana sokak 4 m'lik adımlarla ilerler. Yönü düşük frekanslı bir gürültüyle
   ±30° kadar kıvrılır. Her ana sokağın iki yanına, evin iki derinliği artı sokak kadar uzakta paralel sokaklar açılır.
   45–115 m'de bir dik sokak çıkar; bunların üçte biri 14–40 m'lik çıkmazdır. Sokak başka bir sokağa yaklaşınca durur
   (T kavşak). Tohumlar merkeze yakınlık sırasıyla işlenir; mahalle ortadan dışa büyür.
2. **Adaylar.** Her sokağın iki yanına ev adayları konur: önü sokağa bakar, karışımdan stil seçilir, cephe parselin
   aralığından.
3. **Seçim.** Adaylar merkezden uzaklık ve seyreklik gürültüsüyle sıralanır. Bir aday şu durumlarda elenir:
   - başka bir eve değiyor (döndürülmüş dikdörtgen kesişme testi)
   - bir sokağa taşıyor
   - yasak alanda (deniz, surların iç bandı, simge yapıların çevresi, bölge sınırı)

Aynı tohum aynı mahalleyi verir. Çıktı stil başına örnek dizisi: `[x, y, z, dönüş, ölçek ×3, ton]`. Her stil tek bir
`InstancedMesh` olur.

### 4. 1453 şehri

| Bölge | Karışım | Not |
|---|---|---|
| Sur içi (17 küme) | Geç Bizans, seyrek | Kümelerin yeri eskisi gibi (Haliç kıyısı en sık); içleri artık sokaklı |
| Galata (surlar içi) | Ceneviz taş evi %80, Bizans tek kat %20 | Sık; sokaklar 35° yönünde |
| Üsküdar | Osmanlı tek kat %85, Bizans tek kat %15 | 1453'te Osmanlı köyü |

Kalite seviyesine göre ev sayısı ve hazırlık:

| Kalite | Genişlik | Ev | Dizme (Worker) | Toplam üçgen | Çizim çağrısı | GPU belleği |
|---|---|---|---|---|---|---|
| Yüksek | 1440 | 5.053 | 77 ms | 553.892 | 14 | 174 MB |
| Dengeli | 1440 | 3.833 | 81 ms | 242.484 | 14 | 69 MB |
| Düşük | 390 | 2.341 | 46 ms | 144.720 | 14 | 26 MB |

Dengeli bütçe (≤ 250 bin üçgen, ≤ 100 çizim çağrısı) tutuyor. Ölçümler bu sunucuda, GPU'suz tarayıcıda (yazılımla çizim).

**Yük denemesi.** `?evler=50000` (1.000–80.000) sur içine tek bir sık bölge kurar; ölçüm paneli açılır ve
“tarihî değil” notu çıkar. 1440 genişlikte, Yüksek kalitede:

- 50.000 ev
- 1.457.822 üçgen, 13 çizim çağrısı, 177 MB GPU belleği
- dizme 395 ms (Worker'da)

Aynı 50 bin ev Node'da 170–270 ms arasında (son ölçüm 207 ms: sokak 52, aday 54, seçim 101 ms).

### 5. Vitrin: sıradan yapılar

Vitrinin yapı seçicisinde iki grup var: “Simge yapılar” (17) ve “Sıradan yapılar” (2). Sıradan yapılar simge yapı
listesinden (`YAPILAR`) ayrı tutulur (`SINIFLAR`, `lib/tarih3d/siniflar.ts`): şehir sahneleri onları bir yere koymaz.
Kartları **sınıf kartı**dır.

**Sıradan ev:** aynı sokaktan beş ev, önleri aynı hizada.

| Dönem | Sıra | Görünüş |
|---|---|---|
| ~1000 | tek kat, avlulu, tek, tek, avlulu | alçı |
| 1453 | tek kat ve gurfeli evler | alçı |
| ~1550 | Osmanlı tek kat, arada gurfeli Bizans evi | alçı |
| 1750 | iki ve üç katlı çıkmalı evler | boyalı, pencereli |
| 1880 | kâgir sıra evler, arada ahşap | boyalı, pencereli |
| ~1960 | iki apartman arasında üç katlı eski ev | alçı |

**Mahalle dokusu:** aynı kuralla, aynı tohumla düz zeminde. Her dönem alçıdır, çünkü sokak ağı kuralla üretildi
(kartta “plan: temsilî”).

| Dönem | Ev |
|---|---|
| 1453 | 104 |
| 1559 | 161 |
| 1750 | 207 |
| 1880 | 230 |
| ~1960 | 132 |

Üçgen: yakında en çok ~10 bin (1880), uzakta en çok ~4 bin. Kaide, yuvarlak mahallede kutunun köşesine değil evlerin
en uzak noktasına göre kurulur; yoksa mahalle kaidenin ortasında küçük kalıyordu.

### 6. Yapılanlar

| Dosya | Ne işe yarar |
|---|---|
| `lib/tarih3d/konut.ts` | Stil tablosu, kaynaklar, dönem karışımları, ağırlıklı seçim (three'siz, Worker'a uygun) |
| `lib/tarih3d/konutKit.ts` | Ev geometrileri (beşik/kırma çatı, çıkma, gurfe, avlu duvarı, pencere kanalı); `dokuKutlesi` örnekleri tek geometriye çevirir |
| `lib/tarih3d/doku.ts` | Sokak dizisi yerleşimi: sokak ızgarası, aday dizisi, kova sıralama, kesişme testi; aşama süreleri |
| `lib/tarih3d/uret.ts`, `uret.worker.ts` | 1453 evleri yeni kuralla: maskeler (deniz, sur bandı, simge yapı çevresi), üç bölge, stil başına dizi; `evSayisi` yük denemesi |
| `components/tarih3d/motor.ts`, `yukle.ts`, `Sahne1453.tsx` | Stil başına `InstancedMesh`; `?evler=` ve ölçüm panelinde “Ev” satırı |
| `lib/tarih3d/kit.ts` | Yeni malzeme kanalları: pencere, cephe |
| `lib/tarih3d/sahne1453.ts` | Ev kartı yenilendi (sokak dizisi, gurfe, avlu; Zenon kaynağı) |
| `lib/tarih3d/siniflar.ts`, `haller.ts` | Sıradan ev ve mahalle dokusu; `yapiAl` iki listeye bakar; sınıf kartı; kaide yarıçapı |
| `components/tarih3d/Vitrin.tsx`, `vitrinMotor.ts` | Seçicide iki grup, “dönem 3/5” yazımı, kaide yarıçapı |
| `tests/unit/tarih3d-konut.test.ts` | 24 test: stil ölçüleri ve kaynakları, temsilîde pencere yok, üçgen bütçesi, normaller, kesişme testi, belirlenimcilik, çakışmasızlık, yasak alan, sokağa bakma, seyrelme, 50 bin ev süresi, sınıf örnekleri |
| `tests/unit/tarih3d.test.ts` | 1453 dokusu (Bizans ve Galata stilleri var, çıkmalı Osmanlı evi yok), yük denemesi |

### 7. Kabul ölçütleri (PLAN-TASLAGI §Faz 6)

| Ölçüt | Durum |
|---|---|
| 1453 ve 1559 için iki doku | ✅ 1453 şehirde ve vitrinde; 1559 vitrinde (1559 şehir sahnesi sonraki fazların işi) |
| Deneme sayfasında stil karşılaştırması | ✅ Vitrin, “Sıradan yapılar” |
| `temsilî` evde pencere ve süs yok | ✅ Testte: pencere yalnız güçlü tahmin stillerde ve yalnız yakın ayrıntıda |
| Üretim Worker'da ≤ 200 ms | 🟡 1453 şehri (2–5 bin ev) 46–81 ms. 50 bin ev Node'da ~210 ms, GPU'suz tarayıcıda 395 ms; gerçek telefonda ölçülmedi |
| 50 bin ev telefonda “Dengeli” bütçede | ⏳ Gerçek cihaz gerekiyor. 50 bin ev 1,46 milyon üçgen eder; Dengeli bütçeye ancak uzak semtlerde birleştirilmiş ya da düz görünümle sığar (§9) |

### 8. Denemeler

Playwright ile 1440×900 ve 390×844'te denendi:

- 1453 sahnesi üç kalitede ve `?evler=50000` ile
- Haliç kıyısına yakından bakış: sokaklar, sokağa bakan evler, gurfeler, bahçe boşlukları
- vitrinde Sıradan ev'in altı dönemi, 1750 kaynak kartı
- Mahalle dokusunun beş dönemi ve uzak ayrıntısı
- `/tarih` XI. bölüm: maket yeni evlerle açıldı

Sonuç: konsolda hata yok, yatay taşma 0 px. Denetimlerin hepsi geçti: `typecheck`, `lint`, `test` (542) ve `build`.

Bulunup düzeltilenler:

- Mahalleler uzun şeritler gibi uzuyordu: tohumlar ilk sokağın uzak ucundan işleniyordu. Merkeze yakınlık sırasına
  geçildi.
- 50 bin ev ilk sürümde ~490–580 ms sürüyordu. Sabit dizili ızgaralar, ayırma yapmayan kesişme testi, kova sıralama ve
  önce çakışma sonra sokak denetimiyle ~170–270 ms'ye indi.
- Tarayıcıda 5 bin evin dizilmesi 135 ms sürüyordu: sur içi denetimi 338 köşeli çokgende yapılıyordu. Izgara maskeyle
  77 ms.
- Çatı yüksekliği hesabı saçağı da sayıyordu; tepe yüksekliği geometriyle tutmuyordu. Düzeltildi.
- 50 bin ev testinde 48.433'te kalıyordu (sokak kapasitesi düşük). Kapasite katsayısı yükseltildi.

### 9. Bilinen sınırlar

- **Gerçek telefonda denenmedi.** 50 bin ev ve p95 kare süresi gerçek cihazda ölçülmeli.
- **50 bin ev Dengeli bütçeye sığmaz.** 50 bin ev ~1,46 milyon üçgen eder; Dengeli bütçe 250 bin. Bunun için uzak
  semtlerin birleştirilmesi ya da düz görüntüyle çizilmesi (planda HLOD/impostor) gerekiyor. Bu fazda yapılmadı;
  1453 şehri zaten 2–5 bin evle bütçe içinde.
- **Bugünkü binalar (OSM izi ve GEM-15 yüksekliği) yok.** Overpass bu ortamdan erişilemedi (Faz 5'te de böyleydi).
  Apartman şimdilik temsilî bir stil.
- **Parametre ikili biçimi yapılmadı.** Evler veriden değil kuraldan geldiği için gerek kalmadı; bir dönem elle
  düzeltilmiş ev listesi isterse yeniden düşünülecek.
- **`BatchedMesh` yerine stil başına `InstancedMesh`.** 10 stil = en çok 10 çizim çağrısı; şimdilik yeterli.
- **Yangın sonrası yeniden yapım (tohum değişimi), bostan ve yarım yapı** Faz 7'ye kaldı. Yıkık ev stili hazır ama
  1453'te kullanılmıyor (kuşatmadaki hasara kaynak bulunmadı).
- Sur içi kümelerin yerleri Faz 1'deki gibi (Clavijo, Buondelmonti, araştırma 03); mahallelerin gerçek yerleri ve
  adları yok.
- Ev stillerinin hepsinin biçimi, Osmanlı çıkmalı ev ve kâgir sıra ev dışında, temsilî.

### 10. Sıradaki

Faz 7: zamanı kaydır. Yapılar yapım yılına göre yükselir ya da yıkılır, kıyılar değişir, yangın bantları geçer.
Deneme sayfasında MÖ 600'den bugüne bir yıl kaydırıcısı olacak. Bu fazın dönem karışımları oradaki mahallelerin
temeli.
