## Tarih 3B — Faz 10 raporu: gök ve ışık

Tarih: 21 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-71 · Önceki teslimat: `docs/raporlar/tarih-3b-faz-9.md`

### 1. Özet

Şehrin artık gerçek bir göğü var. Güneş ve Ay, o yılın o saatinde nerede idiyse orada.

- **Belgeselde XI. bölüm** iki gök anı kazandı:
  - **22 Mayıs 1453 akşamı:** Ay, Asya yakasından kısmen tutulmuş, bakır renginde doğar. Yeni bir “tutulma” anı.
    Kartında hesap kaydı var: tutulma kaçta başladı, en büyük anı, Ay'ın doğuşu, Güneş'in batışı.
  - **29 Mayıs şafağı:** son saldırı artık yangın ışığında değil, şafak öncesi gökte geçer. Kuzeydoğuda ağaran ufuk,
    güneyde küçülen Ay. Kartında Güneş'in doğuş saati ve Ay'ın yeri.
- **Zaman sayfası** (`/panel/tarih-3b/zaman`) ve **“Şehirde gez”**: yeni bir **gök seçimi** var:
  Maket · Şafak · Öğle · Akşam · Gece.
  - “Maket” eski oda ışığı; varsayılan o.
  - Ötekiler o yılın 1 Haziran'ının göğünü çizer. Yıl değişince Ay'ın evresi ve yeri de değişir.
  - Seçimin altında küçük bir yazı var, ör. “1 Haziran 1453 · 04.01 · Ay %35”. Önünde “hesap” etiketi.
    Dokununca hesap kaydı açılır: takvim, Güneş ve Ay'ın yüksekliği ve yönü, evre, tutulma, yöntem.
- **Gece pencere ışıkları** (Faz 9'dan kalan): gece evlerin pencereleri yanar.
  - Yakında pencere pencere: duvarlarda pencere ızgarası, pencerelerin üçte biri yanık.
  - Uzakta evlerin %30'u hafifçe parlar.
  - Duman da gece kararır.

Neyin hesap, neyin temsilî olduğu kartın son satırında yazıyor (§2).

Yeni bir **geliştirme** bağımlılığı var: `astronomy-engine` (§6). Sayfaya girmez.

### 2. Ne hesap, ne temsilî (K-60 kanıt kuralı)

| Şey | Durum | Nasıl |
|---|---|---|
| Güneş ve Ay'ın yeri | **hesap** | Meeus, *Astronomical Algorithms*: Güneş (bölüm 25) ve Ay (bölüm 47, ana terimler); ΔT Espenak–Meeus. Ay'a paralaks uygulanır; kırılma yok |
| Ay'ın evresi | **hesap** | Meeus 48 |
| Tutulma: Ay'ın ne kadarı yerin gölgesinde | **hesap** | Gölge yarıçapı Danjon kuralıyla (%2 büyütme); iki dairenin örtüşmesi |
| Tarih ve takvim | **hesap** | 15 Ekim 1582'den önce Jülyen, sonra Gregoryen; saat yerel ortalama güneş saati |
| Göğün renkleri, alacakaranlık | temsilî | Güneş yüksekliğine göre ön ayarlar (`DURAKLAR`) |
| Yıldızlar | temsilî | Yeri rastgele; Ay yüksekken azalır |
| Pencere ışıkları | temsilî | Hangi pencerenin yandığı rastgele ama kararlı |
| Güneş ve Ay'ın büyüklüğü | temsilî | **İki kat büyük** çizilir; gerçek boyda maketin ufkunda seçilmiyordu |
| Işığın yönü | temsilî | En az 5° yükseklikte tutulur; ufka yakın güneşte şehir kararmasın |

Kartın son satırı (`GOK_YONTEM`) bunu söylüyor:

> Güneş ve Ay’ın yeri Meeus’un formülleriyle hesaplandı, astronomy-engine kitaplığıyla denetlendi (Güneş ≤ 0,05°,
> Ay ≤ 0,1°; antik çağda ≤ 0,5°). Saat yerel ortalama güneş saatidir. Göğün renkleri, yıldızlar ve pencere ışıkları
> temsilî; Güneş ve Ay iki kat büyük çizilir.

### 3. 1453'ün iki gök kaydı

Kayıtlar betikle üretildi (`scripts/tarih3d/gok.mjs` → `lib/tarih3d/gokKayit.ts`). Betik iki hesabı yan yana yapar:
astronomy-engine ve bizim kodumuz. Saatler 1 dakikadan, yerler 0,1°'den fazla ayrılırsa test düşer.

**22 Mayıs 1453** (Jülyen; yerel güneş saati):

| Olay | Saat |
|---|---|
| Kısmi evrenin başı | 17.40 |
| Tutulmanın en büyük anı (örtülme %77; Ay ufkun 2,8° altında) | 19.10 |
| Ay doğuşu | 19.23 |
| Güneş batışı | 19.24 |
| Kısmi evrenin sonu | 20.39 |

Sahne anı 19.35: Ay 1° yükseklikte, azimut 123° (Asya yakası), %68'i hâlâ gölgede. Güneş 2,5° ufkun altında.

**29 Mayıs 1453** (Jülyen; Gregoryen 7 Haziran):

- Güneş 04.27'de doğdu.
- Sahne anı 04.02: Güneş ufkun 4,8° altında, azimut 54°.
- Ay güneyde (azimut 161°), 40° yükseklikte, %64'ü aydınlık, küçülüyor.

**Kaynaklar.** Araştırma notuna (`docs/arastirma/istanbul-tarihi.md` §11, K6) eklendi:

- tutulmanın bir kehaneti gerçekleştirdiği inancı [rivayet] (Guillermier & Koutchmy 1999);
- dört gün sonraki sis ve kubbedeki ışık (Kritovulos, 1954 çevirisi, s. 59);
- hesaplanan saatler [hesap].

Belgeselin yazısı bunları ayrı tutar. Anlatı “söylendi”, “yazar” der; kart “Hesap (…)” diye başlar.

### 4. Kabul ölçütleri (PLAN-TASLAGI §Faz 10)

| Ölçüt | Durum |
|---|---|
| Güneş/Ay konumu ve tutulmalar | ✅ Kendi Meeus kodumuz; astronomy-engine ile denetlendi (§6) |
| Gök + güneş ışığı | ✅ TSL gök kubbesi, Güneş yüksekliğine göre ışık ön ayarı, Ay ışığı |
| Anların ışık ön ayarı | ✅ Belgesel reçetesinde `gok` alanı (`tutulma-1453`, `safak-1453`) |
| Belgelenmiş hava (26 Mayıs sisi, 1660 yangınının yaz günü) | ⏸ Sis anlatıda ve kaynakta, görüntüsü yok; 1660 günü Faz 12'ye (§9) |
| Gece / gündüz | ✅ Beş kip; gece pencere ışıkları |
| Görsel etiketi “hesap” | ✅ Belgesel kartında ve gök seçiminin altında |
| XI'de 22 Mayıs akşamı tutulmuş ayın doğuşu | ✅ Yeni “tutulma” anı |
| XI'de 29 Mayıs şafağı | ✅ “Son saldırı” anı |
| Her gök olayının hesap kaydı kartta | ✅ Testte: kart, kayıttaki her saati, %77'yi ve 2,8°'yi içeriyor |
| Telefonda ek maliyet ≤ 1 ms | ✅ Her karede iş yok; ölçülen işlemci p95 değişmedi (§5). Gerçek telefonda ölçülmedi |

### 5. Ölçümler

Playwright, GPU'suz Chromium (SwiftShader), WebGL2. “Şehirde gez”, açılış görünümü; aynı kamerada önce Maket, sonra
Gece. İşlemci süresi, bir karenin JavaScript tarafı (p95, 5 sn).

| Ekran | Dönem | Kip | Çağrı | Üçgen | İşlemci p95 |
|---|---|---|---|---|---|
| 1440×900, Dengeli | Kostantiniyye (1880) | Maket | 32 | ~316 bin | 1,50 ms |
| | | Gece | 33 | ~316 bin | 0,70 ms |
| 390×844, Hafif | Konstantinopolis (1150) | Maket | 19 | — | 0,70 ms |
| | | Gece | 20 | — | 0,70 ms |

- **+1 çizim çağrısı:** gök kubbesi. Pencere ışıkları evlerin kendi gölgelendiricisinde; ek çağrı yok.
- **İşlemci farkı yok.** Maket'teki 1,50 ms ilk saniyelerin ısınması; ikisi de aynı karede aynı işi yapıyor.
- **Gök hesabı yalnız değişince çalışır:** yıl ya da kip değişince bir kez.
  - Süre: p50 0,03 ms, p95 0,05 ms (4.380 hesap, MÖ 600 → 2026, beş kip).
  - İlk sürümde 0,29 ms idi: gün doğumu aranırken her adımda Ay da hesaplanıyordu. Artık arama yalnız Güneş'i
    hesaplıyor (`gunesYuksekligi`), sekiz kat hızlandı. İzle'de yıl her karede değişse de telefonda ≤ 0,2 ms.
- **Ekran kartı.** SwiftShader'da kare süresi p95 104 → 121 ms (390, Hafif). Bu yazılımla çizim: gök kubbesi tam ekran
  bir gölgelendirici. Gerçek ekran kartında maliyeti ~0,1 ms beklenir. Gerçek telefonda ölçülmedi.
- **Gölge haritası** yalnız ışığın yönü ≈ 0,3°'den çok değişince yeniden çizilir. Yıl kaydırılırken her yıl yeniden
  çizilmez.

### 6. Yeni bağımlılık: `astronomy-engine` (yalnız geliştirme)

- **Ne:** Don Cross'un gökbilim kitaplığı, MIT lisanslı, bağımlılıksız. VSOP87 ve tam Ay kuramıyla çalışır; sonuçları
  NOVAS ve JPL Horizons ile denetlenmiş.
- **Neden:** Kendi hesabımızın doğruluğunu bağımsız bir kaynakla sınamak. Tutulma saatleri bir tarih iddiası;
  “hesap” etiketinin arkasında durabilmeli.
- **Nerede:** `devDependencies`. Yalnız iki yerde kullanılıyor:
  - birim testleri (`tests/unit/tarih3d-gok.test.ts`);
  - kayıt betiği (`scripts/tarih3d/gok.mjs`).
- **Neden sayfada değil:** Kitaplığın küçültülmüş hâli 116 KB. Sayfanın gereksinimi (Güneş ve Ay'ın yeri, evre,
  gölge) ~350 satırlık kendi kodumuzla karşılanıyor ve denetimden geçiyor.
- **Sınanan:**

| Ne | Sınır |
|---|---|
| Güneş, MÖ 700 – 2026 | ≤ 0,05° |
| Ay, 1000 sonrası (yüzeyden, paralakslı) | ≤ 0,1° |
| Ay, antik çağ | ≤ 0,5° |
| Ay evresi | ≤ 0,01 |
| Güneş doğuşu | ≤ 2 dk |
| ΔT | astronomy-engine ile aynı formül |

`three-atmosphere` / `SkyMesh` kullanılmadı. Kendi gök kubbemiz tek bir TSL düğümü: ek paket yok, telefonda ucuz,
renkleri belgeselin paletine uyuyor.

### 7. Nasıl çalışıyor

- **`lib/tarih3d/gok.ts`:** saf hesap.
  - `gokAni(jd)`: Güneş, Ay ve gölge.
  - `gunesGecisi`: doğuş ve batış.
  - `gokYonu`: ufuk yönünü maketin eksenine çevirir.
  - Takvim, Jülyen günü, ΔT.
- **`lib/tarih3d/gokIsik.ts`:** hesaptan ışığa.
  - `gokAyari(an)`: gök renkleri, sis, yarıküre ışığı, Güneş ya da Ay ışığı, Ay diskinin gölgesi.
  - `gokAn(yil, kip)`: kipin saati ve yazısı.
  - `kayitAyari(id)`: belgeselin kayıtlı anları.
- **`components/tarih3d/gokKubbe.ts`:**
  - `GokKubbe`: `scene.backgroundNode` için TSL düğümü (gradyan, Güneş halesi ve diski, evreli ve tutulmuş Ay, yıldızlar).
  - `pencereIsigi(gece)`: evlerin parıltı düğümü.
- **`components/tarih3d/motor.ts`:** `setGok(ayar | null)`. Gökyüzü, sis rengi, ışık tabanı ve gece değeri.
  Yangın ışığı gökle karışır: tabanı gök verir, yangın üstüne biner.
- **`components/tarih3d/GokSecimi.tsx`:** `useGok` ve seçim düğmeleri; Zaman ve Gez'de ortak.
- **Belgesel:** reçetede `gok: 'tutulma-1453'`. Maket o anda göğü kurar, künyeye “gök hesap” ekler.

### 8. Denemeler

**Birim testleri** (yeni 29; `tarih3d-gok` 15, `tarih3d-gokisik` 14):

- Jülyen günü, takvim sınırı, gidiş-dönüş;
- Güneş, Ay, evre, doğuş astronomy-engine ile;
- 22 Mayıs tutulması:
  - en büyük anda Ay ufkun altında;
  - örtülme %77 ± 3;
  - bir gün önce ve sonra tutulma yok;
- kayıt yeniden hesaplanınca aynı;
- ışık ön ayarları:
  - öğle;
  - Aylı ve Aysız gece;
  - ışık ≥ 5°;
  - Güneş yüksekliğinde sıçrama yok;
- kip saatleri MÖ 500, 537, 1453, 1880, 2020'de sırada;
- yazılarda Jülyen / Gregoryen / MÖ;
- belgesel kartları kayıttaki her saati içeriyor.

**Tarayıcıda** (Playwright, 1440×900 Dengeli ve 390×844 Hafif):

- **Zaman sayfası, 1453:** beş kip. Alçak kamerayla batıya bakınca Güneş diski batış göğünde doğru yerde (≈ 2,9°).
  Gece dağınık sıcak pencereler.
- **Belgesel:**
  - “tutulma” anı: Asya yakasının üstünde bakır renkli, kısmen tutulmuş Ay; “HESAP” etiketi ve kart; künyede “gök hesap”;
  - “son saldırı”: kuzeydoğuda şafak.
- **Gez:**
  - 1440'ta Kostantiniyye (1880) ile beş kip: gece pencere ızgarası, akşam sıcak ışık;
  - 390'da Konstantinopolis (1150): gök satırı dönem satırının altına sığıyor, hesap yazısı okunuyor.
- Konsolda hata yok (yalnız GPU'suz tarayıcının “No available adapters” uyarısı).

Bulunup düzeltilenler:

- **Akşam turuncuya boğuluyordu.** Sis rengi doğrudan ufuktan alınıyordu; artık ufukla zemin arası.
- **Gece ve alacakaranlık çok karanlıktı.** Yarıküre ışığı gece için yükseltildi (gece mavisi, 0,72).
- **Gece göğünde kızıl bir parıltı vardı.** Güneş halesinin tabanı Güneş −18°'nin altındayken sıfır.
- **Uzak evler gece tek renk turuncuydu.** Ortalama parıltı yerine her evin %30 olasılıkla yanması.
- **Yıldızlar ve pencereler bazı açılarda kayboluyordu.** TSL `hash` tohumu tam sayıya çeviriyor; tohumlar pozitif tam
  sayı yapıldı.
- **Duman gece açık gri parlıyordu.** Rengi gece %78 kararıyor.
- **Telefonda tutulma anının yazısı ve kartı ekranı dolduruyordu.** İkisi de kısaltıldı.
- **Yıl kaydırılırken gölge her yıl yeniden çiziliyordu.** Eşik ≈ 0,3°.

Denetimlerin hepsi geçti: `typecheck`, `lint`, `test` ve `build`.

### 9. Bilinen sınırlar ve kararlar

- **Gerçek telefonda denenmedi.** Gök kubbesinin ekran kartı maliyeti gerçek cihazda ölçülmeli.
- **1660 yangınının yaz günü Faz 12'ye.** O bölüm (XII–XIV) 1660 yangınını 3B'ye taşıyacak; gök orada yangın gününe
  bağlanacak.
- **26 Mayıs sisi görüntü olarak yok.** Anlatıda ve kaynakta var. Sisin kendi anı, belgesel bölümleri 3B'ye geçerken
  (Faz 11–13) değerlendirilecek.
- **Ay ışığında gölgeler soluk.** Gece ışık Ay'dan gelir ve gölge de onun yönünden düşer, ama Ay ışığı zayıf
  (en çok 0,55; evre ve tutulmayla kısılır). Ay ışığına ayrı bir gölge ayarı yapılmadı.
- **Gün hep 1 Haziran.** Zaman sayfasında ve Gez'de gök her yıl aynı günü gösterir; mevsim seçimi yok. Belgeselin
  anları kendi tarihlerini taşır.
- **Kırılma yok.** Ufka yakın Güneş ve Ay ~0,5° alçak çizilir. Saatler kırılmalı ufukla (−0,833°) hesaplanır.

### 10. Sıradaki

Faz 11: antik ve Bizans bölümleri (I–X) 3B'ye geçer. Her bölüm bir yıl ve yıl aralığında kurulu bir sahne olur;
haritanın yerini maket alır.
