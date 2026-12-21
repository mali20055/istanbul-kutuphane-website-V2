## Tarih 3B — Faz 11 raporu: Antik ve Bizans bölümleri (I–X) 3B'de

Tarih: 21 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-72 · Önceki teslimat: `docs/raporlar/tarih-3b-faz-10.md`

### 1. Özet

`/tarih` belgeselinin ilk on bölümü artık 3B maketle anlatılıyor.

- **31 harita anı 3B'ye geçti** (I–X). XI. bölümün 5 anıyla birlikte belgeselde 36 an 3B.
- **Her an kendi yılında.** Bir andan ötekine geçerken şehir yıldan yıla akar:
  - evler yükselir ya da çöker;
  - surlar yapılır ya da yıkılır;
  - kıyı değişir.
- **Künyede yıl da akar.** Örnek: “Canlandırma · 532 · kaynaklara dayalı maket”.
  Yıl kesin değilse yazı yazılır: “MÖ 6. yüzyıl”, “3. yüzyıl başı”, “626 – 941”.
- **I–X tek bir sahnede:** Faz 7'nin zaman şehri. Bölümler arasında yeniden kurulmaz.
  X'ten XI'e geçerken maket 1453 sahnesine geçer. Bekleme kısa olsun diye 1453'ün verisi üç an önceden iner.
- **Yeni 3B nesneler:** bugün izi olmayan üç eski sur (§3).
- Canlılık (gemiler, martılar, duman, sokakta insanlar) zaman şehrinin kendi canlılığı. Gemi türleri yılına göre.

### 2. Bölüm bölüm

| Bölüm | 3B anlar | Yıl | Sahnedeki nesne* | 2B kalan an |
|---|---|---|---|---|
| I. Tarih öncesi | Yenikapı köyü, Fikirtepe, Lygos | MÖ 6000 dolayı; MÖ 7. yy'dan önce | 0 | — |
| II. Byzantion | bölüm başı, Kalkhedon, akropol, körler | MÖ 7. yy; MÖ 6. yy | 2 | — |
| III. Pers köprüsü | gemi köprüsü, Mandrokles | MÖ 513 | 2 | Herodotos'un orta noktası (bütün Boğaz) |
| IV. Klasik çağ | Hekate gecesi | MÖ 340, gece temsilî | 4 | bölüm başı, buğday, geçiş parası (bütün Boğaz) |
| V. Roma | bölüm başı, Severus kuşatması, Severus suru, Augusta, Khrysopolis | 193 – 324 | 4–5 | — |
| VI. Nova Roma | bölüm başı, mızrak, anıtlar | 324, 330 | 5–8 | — |
| VII. Justinianus | bölüm başı, kara surları, Nika | 413, 413 – 447, 532 | 10–13 | — |
| VIII. Kuşatmalar | bölüm başı, ordular | 626; 626 – 941 | 15 | — |
| IX. Latinler | bölüm başı, mahalleler, atlar, Altınkapı | 12. yy, 1204, 1261 | 18–19 | — |
| X. Galata | bölüm başı, Ceneviz, hisarlar, “stin Poli” | 1348, 1452 | 24–26 | — |

\* Kartı olan nesne: çizilen simge yapılar, surlar, o yılın yerleşim evreleri, yanan yangın (`yildakiNesneler`).

2B kalan dört an maketin kutusunun dışına bakıyor (bütün Boğaz, Karadeniz ağzı). Birim test bunu denetliyor.
Bunlar video, görsel ya da harita olarak kalır.

### 3. Eski surlar (3B)

Üç sur bugün ayakta değil, izi de yok. Zaman şehrine kendi hatlarıyla eklendi (`ESKI_SURLAR`).

| Sur | Yıllar | Yılların kaynağı | Hat |
|---|---|---|---|
| Akropol suru | MÖ 479 → 196 | Janin: Pausanias'tan sonra; Cassius Dio: Severus kuşatmadan sonra yıktırdı | şematik |
| Severus suru | 200 → 330 | Severus şehri kısa süre sonra yeniden kurdu; sonu bilinmiyor, şema 330'da bitirir | şematik (Zosimos'un tarifi) |
| Konstantin suru | 324 → 867 | 324'te başladı, II. Constantius bitirdi; Kedrenos: 867 depreminde Exokionion'da yıkıldı | şematik (araştırmadaki 7 nokta) |

- **Kartları var.** Yer “temsilî”, yükseklik ve biçim “temsilî”; yıllar kartın açıklamasında.
- **Zaman sayfasının olay listesinde** de görünürler: yapıldı ve yıkıldı satırları (127 → 133 olay).
- **Konstantin surunun hattı değişti.** Eski 4 noktalı kaba hat yerine araştırmadaki 7 noktalı hat
  (`KONSTANTIN_SURU`). 330–413 arası evlerin batı sınırı da bu hat.
- Akropol anında (MÖ 6. yy) 3B sur henüz yok, çünkü sur MÖ 479'dan sonra. O anda yalnız 2B çizgisi var,
  belgeselin etiketi “geç kaynak”. Hekate gecesinde (MÖ 340) sur 3B'de.

### 4. Kabul ölçütleri (PLAN-TASLAGI §Faz 11)

| Ölçüt | Durum |
|---|---|
| Her bölüm 390 ve 1440'ta çalışır | ✅ I–X her bölümden en az bir an, iki boyutta da (§6) |
| Bölüm başına ≤ 5 MB | ✅ I. bölüme gelince ~1 MB (arazi 240 KB, renk 113 KB, kod, bölümün görselleri); sonraki bölümler 0,05–0,6 MB (§5) |
| Kart denetimi (bölüm başına 5 nesne) | 🟡 Test her nesnenin kanıtlı kartı olduğunu denetliyor. V'ten sonra her bölümde ≥ 5 nesne. I'de 0, II–III'te 2, IV'te 4 (§7) |
| 2B yedek bölüm bölüm | ✅ Faz 3 düzeni: 3B açılmazsa, GPU kaybolursa ya da veri tasarrufunda 2B harita kalır. Altta her zaman 2B harita var |

Planın kapsamı:

| Kapsam | Durum |
|---|---|
| Her sahne bir yıl, aralarda geçiş | ✅ Tek zaman şehri; anlar arasında yıl akar |
| Byzantion akropolü (şematik) | ✅ 3B sur + 2B çizgi + Byzantion evleri |
| Severus ve Konstantin surları | ✅ 3B, yıllarıyla |
| Mese ve forumlar | ✅ Yollar silik çizgi; Konstantin forumu ve Milion yapı olarak (330'dan) |
| Hipodrom, Büyük Saray (temsilî) | ✅ Faz 4 yapıları |
| Limanlar | ✅ Faz 5/7 kıyı parçaları |
| Theodosius surları | ✅ İç sur 413, deniz surları 439, dış sur 447 |
| 537 kubbesi | ✅ Ayasofya'nın hâlleri |
| 1204 İtalyan mahalleleri (tartışmalı) | 🟡 Yalnız işaret; sınırları çizilmedi |
| Galata ve hisarlar | ✅ Galata surları 1303, kule 1348, hisarlar |

Plan “~8 kurulu sahne” diyordu. Tek sahne yetti: zaman şehri bütün yılları zaten taşıyor. Bölüm değişince
yeniden kurulum yok, yalnız yıl değişiyor.

### 5. Ölçümler

Playwright, GPU'suz Chromium (SwiftShader), WebGL2, üretim derlemesi (`next start`), Dengeli.

**Aktarılan veri** (bir önceki ana göre ek):

| Gidilen an | Ek veri |
|---|---|
| Sayfa + I. bölüm (Yenikapı köyü, maket ilk kez) | 2,26 MB (sayfanın kendisi ~1,3 MB) |
| II. akropol | 0,21 MB |
| V. Severus suru | 0,05 MB |
| VI. anıtlar | 0,61 MB |
| VII. Nika | 0,27 MB |
| VIII. ordular | 0,57 MB |
| IX. atlar | 0,10 MB |
| X. Ceneviz | 0,48 MB |
| XI. zincir (1453 maketi) | 0,07 MB |

Ek verinin çoğu bölümün 2B görselleri. Maketin verisi bir kez iner.

**Süreler** (SwiftShader; gerçek ekran kartında çok daha kısa beklenir):

- Maket ilk kez: ~3,9 sn.
- X → XI geçişi (zaman şehri bırakılır, 1453 kurulur): 2,6 sn. Geri dönüş 3,0 sn. Bu sürede altta 2B harita görünür.

Gerçek telefonda ölçülmedi.

### 6. Denemeler

**Birim testleri** (`tests/unit/tarih3d.test.ts`, 33 → 39):

- reçeteler yalnız 3B bölümlerinde ve harita anlarında; I–X zaman şehrinde, XI 1453'te;
- her 3B bölümünde en az bir an; 2B kalan harita anları kutunun dışına bakıyor;
- zaman şehrinin yılı anlatı sırasıyla ilerliyor; künye yazısı;
- `yakinSahne`: en yakın reçetenin sahnesi, eşitlikte ileri;
- kart denetimi: her anda sahnedeki her nesnenin kanıtlı kartı var;
- eski surlar: kaynak yılları, hat kutunun içinde, 150'de akropol suru var, 250'de yok, 1000'de Konstantin suru yok;
- işaretler kutunun içinde;
- serilen her çizginin kutuda bir parçası var; kırpma kenarda bitiyor (Liang–Barsky).

Bütün paket: 50 dosya, 652 test geçti (25 atlandı).

**Tarayıcıda** (1440×900 ve 390×844):

- I–X her bölümden anlar: Yenikapı köyü, akropol, gemi köprüsü, Hekate gecesi, Severus suru, anıtlar, kara surları,
  Nika, ordular, atlar, Ceneviz, hisarlar, “stin Poli”;
- X → XI → X geçişi;
- İzle kipi VII. bölümde: yıl 413'ten “413 – 447”ye akıyor;
- hareket azaltma: yıl anında değişiyor;
- konsolda hata yok (yalnız GPU'suz tarayıcının “No available adapters” uyarısı).

Bulunup düzeltilenler:

- **Yollar şehri örtüyordu.** Mese ve ana yollar 3B'de tam opak şeritti. Artık 2B'deki gibi silik (%45).
- **Anıtlar anında Konstantin Sütunu ve Milion görünmüyordu.** Etiketler çakışınca kameraya yakın olan kalıyordu.
  Artık reçetedeki sıra önem sırası; kamera da batıdan bakıyor.
- **Ordu okları ince kalıyordu.** Şerit 12 → 24 m.
- Önceki raporlarda tarih yanlıştı (22 Ara). Faz 7–10 raporlarında ve K-68…K-71'de 21 Ara yapıldı.

### 7. Bilinen eksikler

- **I. bölümde 3B nesne yok.** Neolitik köyün biçimi bilinmiyor. Kıyı 2B çizgiyle, köy işaretle.
  Arazi 1453 arazisi; MÖ 6000'in kıyısını yalnız çizgi gösteriyor.
- **II–IV'te nesne az** (2–4). Byzantion'un antik yapılarının biçimi bilinmiyor; uydurmadık. Yerleşim evleri ve
  akropol suru var.
- **Pers gemi köprüsü çizgi olarak.** 3B gemiler dizilmedi. Köprünün yeri hesap, biçimi şematik.
- **İtalyan mahallelerinin sınırları çizilmedi** (tartışmalı); yalnız işaret.
- **Ordular anında beş okun ikisinin etiketi** (Avarlar, Bulgarlar) masaüstünde metin sütununun kenarına düştüğü için
  gizleniyor. Oklar görünüyor.
- **Anıtlar anında Hipodrom ve Ayasofya etiketi** çakışmada gizli. Hipodrom sonraki anda kendi sahnesiyle geliyor.
- **Hekate gecesi çok karanlık.** Gece temsilî: kuşatmanın günü bilinmiyor; o yılın 1 Haziran gecesi.
- Gerçek telefonda denenmedi.

### 8. Nasıl çalışıyor

- **`lib/tarih3d/belgesel.ts`:**
  - `BelgeselRecete`'ye `yil`, `yilYazi`, `gece` alanları.
  - `BELGESEL_BOLUMLER`: 3B'ye geçen bölümler.
  - `yakinRecete`, `yakinSahne`, `sonrakiSahne`: hangi maket takılır, hangisinin verisi önceden iner.
  - `yilKunye`: künyedeki yıl.
  - `kutuyaKirp`, `katmanCizgileri`: 2B çizgileri maketin kutusuna kırpar; ordu oklarının uçları.
- **`lib/tarih3d/zaman.ts`:** `ESKI_SURLAR` (hat, yıllar, kart); `surKarti` önce onlara bakar.
- **`lib/tarih3d/zamanUret.ts`:** eski surları Worker'da kurar (aynı sur ağı; yükselme ve çökme gölgelendiricide).
- **`lib/tarih3d/zamanOlay.ts`:** eski surların olayları; `yildakiNesneler(yil)` (kart denetimi).
- **`components/tarih3d/BelgeselMaket.tsx`:** `sahne` 'zaman' ise `ZamanSahne` kurulur. Anda `git(yil)` ile yıl
  akar (kamera uçarken, 0,9–3,2 sn). Yangın ışığı yıl yerine oturunca. `gece` için `gokAn(yil, 'gece')`.
- **`components/tarih/Stage.tsx`:** maket `key={sahne}` ile takılır; sahne değişince eskisi bırakılır.
- **`components/tarih3d/motor.ts`:** çizgide isteğe bağlı saydamlık (`opacity`).

### 9. Sonraki faz

Faz 12: Osmanlı bölümleri (XII–XIV). Sinan'ın camileri yükselir, 1660 yangını (gök: yangının yaz günü), minyatür anı.
