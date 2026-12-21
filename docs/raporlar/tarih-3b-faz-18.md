## Tarih 3B — Faz 18 raporu: yakın plan simge yapılar (seçenek a)

Tarih: 21 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md`, `PLAN-TASLAGI.md` §Faz 18 · Karar: K-79 · Önceki teslimat:
`docs/raporlar/tarih-3b-faz-15.md`

### 1. Özet

Faz 18'in üç seçeneğinden **(a) kendi yüksek ayrıntı modellerimiz** yapıldı. Para gerektirmiyor. Seçenek (b)
sanatçıya yaptırma, (c) satın alma ve Faz 16–17 (kiralık GPU ile Blender videoları) yapılmadı. Onlar para ister
ve sana sorulmadan başlanmaz (⛳ KN-5).

- **Beş yapının yakın plan modeli:** Ayasofya, Süleymaniye, Sultanahmet, Yeni Cami ve Galata Kulesi. Sonra üç cami
  daha: Fatih, Şehzade, Mihrimah (§2a).
  Yakın ayrıntının üstüne şunlar eklendi:
  - pencereler: kasnakta, alınlıklarda, yarım kubbelerde ve dış duvarlarda;
  - kasnak payandaları;
  - kubbe, minare ve ağırlık kulelerinde alem;
  - şerefe altı çıkmalar;
  - sütunlu son cemaat yeri ve revaklı avlu;
  - direkli, saçaklı şadırvan;
  - Galata'da teras korkuluğu ve kat kat pencereler.
- **Kanıt sınırı:** yakın plan yalnız biçimi “ayakta” ya da “belgeli” olan hâllerde çizilir. Biçimi tahmin olan
  hâlde yakın ayrıntıda kalınır; pencere ve süs kanıtı aşmaz. Örnek: Ayasofya'nın 537 kubbesi ve 1453–1577
  minare hâlleri. Testli.
- **Doku dosyası yok.** Plan KTX2 dokulardan söz ediyordu. Maket dili (K-60, araştırma 13) köşe rengiyle çalışıyor,
  ayrıntı geometride. İndirme yükü 0: model, tarayıcıda koddan kurulur.
- **Vitrinde “Yakın plan” düğmesi** (`/panel/tarih-3b/vitrin`): uzak, yakın ve yakın plan karşılaştırılabilir.
- **Sahnede yaklaşınca geçiş** (zaman sayfası, Gez ve belgeselin 3B anları; Yüksek seviye): kamera yapıya ~700 m
  yaklaşınca yakın plan kütlesi işçide kurulur ve uzak kütlenin yerini alır (§4).

### 2. Yapılar ve bütçe

Üçgen sayıları, yakın ayrıntı → yakın plan. Kurulum süresi Node'da, ilk çağrı.

| Yapı | Hâl | Yakın | Yakın plan | Kurulum |
|---|---|---|---|---|
| Ayasofya | 558, 562, 1849 | 736–2.960 | 5.112–12.164 | 13–17 ms |
| Süleymaniye | 1557 | 5.108 | 21.804 | 21 ms |
| Sultanahmet | 1617 | 6.756 | 25.956 | 20 ms |
| Yeni Cami | 1663 | 5.284 | 20.868 | 17 ms |
| Galata Kulesi | 1832, 1967 | 336 | 1.600 | 2 ms |
| Fatih Camii (§2a) | 1771 | 4.324 | 18.728 | — |
| Şehzade Camii (§2a) | 1548 | 4.324 | 17.980 | — |
| Mihrimah Sultan Camii (§2a) | 1570 | 1.716 | 8.560 | — |

- Bütçe: yakın plan ≤ 40.000 üçgen (test). En ağırı Sultanahmet, 26 bin.
- Kütle yerinde kalır. Kutu yakın ayrıntıyla 1 m içinde aynı. Tepe, alem hariç, %1 içinde. Alem kubbeyi 2–4 m aşar.
- Yakın ve uzak ayrıntı değişmedi. 1453 sahnesi ve vitrinin varsayılanı aynı kütleyi çizer (test: yakın plan
  olmayan her hâlde yakın plan = yakın, birebir).
- Sayılar sadeleştirildi. Süleymaniye kasnağında 32, Sultanahmet'te 28 pencere: çapın 1,2 katı, çift sayıya
  yuvarlandı; ikisi de gerçek sayıyla tutuyor. Duvar pencerelerinin sayısı ve alınlıkların düzeni ölçülü değil,
  sıklığı bugünkü cephelerden.

### 2a. Genişletme: üç cami daha

Faz 18'in ilk teslimatından sonra (aynı gün) yakın plan, cami kitini kullanan ve kanıt sınırından geçen öbür
yapılara açıldı. Yeni model yazılmadı: cami kitinin yakın plan ayrıntısı (pencereler, alemler, şerefe çıkmaları,
revaklı avlu, şadırvan) bu üç yapıya da uyuyor.

- **Eklenenler:**
  - **Fatih Camii**, 1771 hâli: biçim “ayakta”.
  - **Şehzade Camii**, 1548: biçim “belgeli”.
  - **Mihrimah Sultan Camii** (Edirnekapı), ~1570: biçim “belgeli”.
- **Kanıt sınırı yüzünden eklenmeyenler** (iddialar yükseltilmedi):
  - Bayezid, biçim “güçlü tahmin”.
  - Rüstem Paşa, biçim “temsilî”: köşegendeki yarım kubbeler kitte yok.
  - Eyüp, biçim “temsilî”.
  - Fatih'in 1470 ilk camisi, “güçlü tahmin”.
- **Kanıt sınırı yüzünden eklenmeyen öbür yapılar** (cami dışı; ayrıca kendi ayrıntılarını isterdi):
  - Rumeli Hisarı: 1452 güçlü tahmin; 1958 hâlinde biçim iddiası yok.
  - Kız Kulesi, Beyazıt Kulesi, Sirkeci: temsilî.
  - Haydarpaşa: güçlü tahmin.
  - Dolmabahçe, Topkapı: biçimleri belgeli değil.
- **Sahnede:** zaman sayfasında, 1900, Yüksek. Aday sayısı 8 → 11. Kamera yaklaşınca üçü de yakın plana geçti:

  | Yapı | Uzaklık | Ek üçgen |
  |---|---|---|
  | Şehzade | 420 m | +18.0 bin |
  | Mihrimah | 380 m | +8.6 bin |
  | Fatih | 450 m | +18.7 bin |

  Konsolda hata yok; yalnız SwiftShader sürücü uyarıları vardı, onlar öncekiyle aynı. En ağır çift değişmedi: Süleymaniye ile Yeni Cami.
- **Vitrinde:** üçünde de “Yakın plan” düğmesi var. 1440'ta bakıldı.
- **Testler:**
  - yakın planlı yapı listesi sekiz yapı;
  - kubbe alemi denetimi altı camide;
  - bütçe, kütle ve pencere denetimleri her uygun hâlde (artık 11).

### 3. Vitrin

- “Uzak ayrıntı” düğmesinin yanında **“Yakın plan”**. Yalnız yakın plan modeli olan yapıda görünür.
- Hâlin biçimi tahminse not satırı şunu yazar: “yakın ayrıntı (bu hâlin biçimi tahmin: yakın plan yok)”.
- Adres `?ayrinti=ozel|uzak`. Eski `?uzak=1` hâlâ çalışır.
- Tarayıcıda 1440 ve 390'da bakıldı. Beş yapı yakın ve yakın planda karşılaştırıldı, konsol hatası yok.

### 4. Sahnede yaklaşınca geçiş (ikinci adım)

Zaman sahnesi simge yapıları **uzak ayrıntıyla** çiziyor, yapı başına en fazla ~2 bin üçgen. Bu sahne zaman sayfasında,
Gez'de ve belgeselin 3B anlarında kullanılıyor. Gez kamerası yapıya 180 m'ye kadar yaklaşabiliyor.

**Nasıl çalışıyor (yalnız Yüksek seviye):**

- **Aday:** zaman şehrindeki yakın planlı hâller; bugün 8 tane.
  - Ayasofya 558, 562, 1849.
  - Galata Kulesi 1832, 1967.
  - Süleymaniye, Sultanahmet, Yeni Cami 1663.
- **Seçim (kare başına):**
  - Kameradan yapıya uzaklık 700 m'nin altına inince yakın plan açılır, 850 m'yi geçince kapanır. Aradaki pay,
    sınırda gidip gelmeyi önler.
  - Hâl tam ayakta olmalı: yükselen ya da çöken hâlde yakın plan yok.
  - Aynı anda en çok 2 yapı, en yakın olanlar.
  - Ölçülen maliyet: çağrı başına 0,001 ms.
- **Kurulum:** kütle sahneyle açılan tek işçide (Worker) kurulur; ana iş parçacığı beklemez. İşçi açılamazsa ana iş
  parçacığında kurulur. Kütle gelince birleşik ağdaki uzak hâl gölgelendiricide merkezine büzülür: çizilmez, gölge de
  düşürmez. Yerine yakın plan ağı görünür.
- **Ortak işlemler:** yakın plan da uzak kütlenin işlemlerinden geçer: kanıt boyası (renk ve desen), yamaçta temel
  eteği, seçim ve kaynak kartı, gölge.
- **Bellek:** en çok 4 kütle tutulur. Fazlası bırakılır, ağ boş kalır.
- **Derleme:** gölgelendirici sahne kurulurken gizli bir tutucuyla önceden derlenir; ilk geçişte takılma olmaz.
- **Hâl değişince:** yıl değişip hâl değişirse ya da yapı yıkılırsa uzak kütleye dönülür.
- **Seviyeler:** Hafif ve Dengeli'de hiçbir şey değişmez.

**Tarayıcıda denendi** (1440, yazılımla çizim, geliştirme sunucusu):

| Durum | Sonuç |
|---|---|
| Zaman sayfası 1900, Süleymaniye'ye 520 m | Süleymaniye ve Yeni Cami yakın planda, +42,7 bin üçgen, +2 çizim çağrısı |
| Ayasofya ile Sultanahmet arası | ikisi de yakın planda, +38,1 bin üçgen |
| 780 m'ye çıkınca / 1400 m'ye çıkınca / yine 780 m | açık kalır / kapanır / kapalı kalır (pay çalışıyor) |
| 1560 (Süleymaniye yükseliyor), 1450 (yok), 1700 | yakın plan yok / yok / var |
| İlk yaklaşmadan görünmesine | 1,3 sn (işçi ve modül ilk kez yükleniyor; yazılımla çizim) |
| Kanıt kipi (K) | yakın plan da düzeyinin rengiyle boyanır |
| Gez, Kostantiniyye (1880), Ayasofya'ya 380 m | Ayasofya ve Sultanahmet yakın planda |
| Gez, Galata Kulesi'ne 260 m | uzak kütle kalır: 1875 hâlinin biçimi tahmin (kanıt sınırı) |
| Konsol | hata yok |

En çok iki yapı birlikte görünüyor. En ağır çift Süleymaniye ile Yeni Cami: +43 bin üçgen. Yüksek seviyenin sahnesi zaten
~700 bin üçgen, artış %6. Gerçek telefonda ve gerçek ekran kartında ölçülmedi.

### 5a. Canlıda bulunan hata: servis çalışanı işçileri karıştırıyordu (K-80)

İkinci adım (PR #49) canlıya çıkınca Gez'de Süleymaniye'ye yaklaştım. Yakın plan gelmedi. İşçinin mesajlarını
dinledim: yakın plan işçisi kendi kodunu değil, **zaman şehri işçisinin** kodunu çalıştırıyordu
(`Cannot read properties of undefined (reading 'kara_ic')`). Yanıtında istek numarası olmadığı için istek asılı kaldı.

- **Neden:** Turbopack her Web Worker'ı aynı başlatıcı dosyadan (`turbopack-worker-*.js`) açar. Hangi işçinin
  çalışacağını adresin `#params=` parçası söyler. Servis çalışanı `/_next/static/` dosyalarını önbellekten veriyordu.
  Önbellek eşleşmesi `#` parçasını yok sayar ve saklı yanıt ilk açılan işçinin (zaman şehri) adresini taşır. Böylece
  sonradan açılan her işçi zaman şehrinin kodunu çalıştırıyordu.
- **Eskiden beri:** aynı hata Faz 13'ten beri **bugünkü binalar** işçisini de vuruyordu. O işçinin ana iş parçacığında
  yedek yolu olduğu için görünür bir kusur yoktu. Ama 182 bin binanın çokgenleri işçide değil ana iş parçacığında
  kuruluyordu (İstanbul döneminde açılışta takılma).
- **Düzeltme:**
  - Servis çalışanı işçi betiklerine hiç dokunmaz (`destination: worker` ya da `turbopack-worker-`). Dosya zaten
    değişmez, tarayıcının kendi önbelleği yeter.
  - Yeni servis çalışanı etkinleşince eski sürümlerin sakladığı başlatıcıları siler.
  - Yakın plan kurucusu numarasız yanıtı “işçi bozuk” sayar. Bekleyen istekler ana iş parçacığında kurulur, asılı kalmaz.
- **Sınama:**
  - Yerel üretim derlemesinde iki işçi de kendi yanıtını veriyor: yakın plan `no, ok, geo` (196 bin köşe), bugünkü
    binalar `ok, out`.
  - Birim testi `tests/unit/sw-isci.test.ts` (3 test): işçi başlatıcısı önbellekten verilmez; sıradan statik dosya yine
    önbellekten; etkinleşince yalnız işçi başlatıcıları silinir. Düzeltme geri alınınca iki test kırılıyor.
  - Canlıda, kalıcı bir tarayıcı profiliyle iki aşama:

    | Aşama | Servis çalışanı | Saklı işçi başlatıcısı | Yakın plan işçisinin yanıtı |
    |---|---|---|---|
    | Yayından önce (#49) | `8133ad04` | 1 | `ok, error` (`kara_ic`): zaman şehrinin kodu |
    | Yayından sonra (#50), aynı profil | `e08c877a` (açılışta devrede) | 0 (silindi) | `no, ok, geo` (196 bin köşe) |

    Süleymaniye canlıda Gez'de yakın planda (pencere sıraları, alemler, avlu kubbeleri). Konsolda hata yok.
- **Ziyaretçide:** sayfa açılışta bekleyen yeni servis çalışanını ilk dakika içinde sessizce devreye alır
  (`PwaClient`). Yani düzeltme bir sonraki ziyarette gelir. O ana kadar yakın plan ana iş parçacığında kurulur.

### 5. Dosyalar

- Yeni:
  - `lib/tarih3d/yakinKit.ts`: pencere, pencere sırası ve halkası, alem, küre.
  - `lib/tarih3d/yakinPlan.ts`: aday kuralı, eşikli seçim, kütle.
  - `lib/tarih3d/yakin.worker.ts`.
  - `tests/unit/tarih3d-yakin.test.ts`: 8 test.
- Değişen:
  - `lib/tarih3d/kit.ts`: `ozel` ayrıntı düzeyi, `ozelde()`.
  - `lib/tarih3d/yapikit.ts`: minare, ağırlık kulesi, cami, Ayasofya, Galata.
  - `lib/tarih3d/haller.ts`: `yakinPlan`, `yakinPlanUygun`, `halKutlesi`.
  - `components/tarih3d/Vitrin.tsx`.
  - `components/tarih3d/zamanSahne.ts`: `zyakin` niteliği, gizleme dizisi, yakın plan ağları, `yakinBilgi()`.
  - `components/tarih3d/yukle.ts`: `yakinKurucu`, işçi ve yedek yol.
  - `lib/tarih3d/zamanUret.ts`: hâlin temel eteği inişi `dusus`.
  - `tests/unit/tarih3d-yapilar.test.ts`: 6 yeni test.
  - `app/sw.js/route.ts`: işçi betikleri servis çalışanına uğramaz, eski başlatıcılar silinir (K-80).
  - `tests/unit/sw-isci.test.ts` (yeni): 3 test.
- Yeni npm bağımlılığı yok.

### 6. Açık kalanlar

- **Gerçek cihaz:** telefonda ve gerçek ekran kartında ölçüm yok. Yüksek seviye telefonda varsayılan değil.
- **Diğer yapılar:** sekiz yapının yakın planı var (§2a). Öbürlerinin biçimi tahmin ya da temsilî. Yakın plan için
  önce kanıtları güçlenmeli: ölçülü bir rölöve ya da yayımlanmış plan.
- **1453 sahnesi:** Ayasofya'nın 1317 hâli ve Galata'nın 1348 hâli tahmin olduğu için 1453 sahnesinde yakın plan yok.
- **Ücretli seçenekler:** (b) sanatçıya yaptırma, (c) satın alma ve Faz 16–17 (kiralık GPU ile Blender videoları) para
  ister. Senin kararını bekliyor (⛳ KN-5).
