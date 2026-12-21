## Tarih 3B — Faz 18 raporu: yakın plan simge yapılar (seçenek a)

Tarih: 21 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md`, `PLAN-TASLAGI.md` §Faz 18 · Karar: K-79 · Önceki teslimat:
`docs/raporlar/tarih-3b-faz-15.md`

### 1. Özet

Faz 18'in üç seçeneğinden **(a) kendi yüksek ayrıntı modellerimiz** yapıldı. Para gerektirmiyor. Seçenek (b)
sanatçıya yaptırma, (c) satın alma ve Faz 16–17 (kiralık GPU ile Blender videoları) yapılmadı. Onlar para ister
ve sana sorulmadan başlanmaz (⛳ KN-5).

- **Beş yapının yakın plan modeli:** Ayasofya, Süleymaniye, Sultanahmet, Yeni Cami ve Galata Kulesi.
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
- **Sahnede yaklaşınca geçiş** (Gez ve zaman sayfası, Yüksek seviye): sonraki adım (§4).

### 2. Yapılar ve bütçe

Üçgen sayıları, yakın ayrıntı → yakın plan. Kurulum süresi Node'da, ilk çağrı.

| Yapı | Hâl | Yakın | Yakın plan | Kurulum |
|---|---|---|---|---|
| Ayasofya | 558, 562, 1849 | 736–2.960 | 5.112–12.164 | 13–17 ms |
| Süleymaniye | 1557 | 5.108 | 21.804 | 21 ms |
| Sultanahmet | 1617 | 6.756 | 25.956 | 20 ms |
| Yeni Cami | 1663 | 5.284 | 20.868 | 17 ms |
| Galata Kulesi | 1832, 1967 | 336 | 1.600 | 2 ms |

- Bütçe: yakın plan ≤ 40.000 üçgen (test). En ağırı Sultanahmet, 26 bin.
- Kütle yerinde kalır. Kutu yakın ayrıntıyla 1 m içinde aynı. Tepe, alem hariç, %1 içinde. Alem kubbeyi 2–4 m aşar.
- Yakın ve uzak ayrıntı değişmedi. 1453 sahnesi ve vitrinin varsayılanı aynı kütleyi çizer (test: yakın plan
  olmayan her hâlde yakın plan = yakın, birebir).
- Sayılar sadeleştirildi. Süleymaniye kasnağında 32, Sultanahmet'te 28 pencere: çapın 1,2 katı, çift sayıya
  yuvarlandı; ikisi de gerçek sayıyla tutuyor. Duvar pencerelerinin sayısı ve alınlıkların düzeni ölçülü değil,
  sıklığı bugünkü cephelerden.

### 3. Vitrin

- “Uzak ayrıntı” düğmesinin yanında **“Yakın plan”**. Yalnız yakın plan modeli olan yapıda görünür.
- Hâlin biçimi tahminse not satırı şunu yazar: “yakın ayrıntı (bu hâlin biçimi tahmin: yakın plan yok)”.
- Adres `?ayrinti=ozel|uzak`. Eski `?uzak=1` hâlâ çalışır.
- Tarayıcıda 1440 ve 390'da bakıldı. Beş yapı yakın ve yakın planda karşılaştırıldı, konsol hatası yok.

### 4. Sırada: sahnede yaklaşınca geçiş

Gez ve zaman sahnesi simge yapıları **uzak ayrıntıyla** çiziyor (en fazla 2 bin üçgen). Gez kamerası yapıya 180 m'ye
kadar yaklaşır. Plan:

- Yüksek seviyede kamera bir yakın plan yapısına ~700 m'den yaklaşınca o yapının yakın plan ağı kurulur ve gösterilir.
- Birleşik ağdaki uzak hâli gölgelendiricide gizlenir.
- Uzaklaşınca geri dönülür; arada histerezis var.
- Yıl geçişinde ve hâl değişiminde birleşik ağ gösterilir.

### 5. Dosyalar

- Yeni: `lib/tarih3d/yakinKit.ts` (pencere, pencere sırası ve halkası, alem, küre).
- Değişen:
  - `lib/tarih3d/kit.ts`: `ozel` ayrıntı düzeyi, `ozelde()`.
  - `lib/tarih3d/yapikit.ts`: minare, ağırlık kulesi, cami, Ayasofya, Galata.
  - `lib/tarih3d/haller.ts`: `yakinPlan`, `yakinPlanUygun`, `halKutlesi`.
  - `components/tarih3d/Vitrin.tsx`.
  - `tests/unit/tarih3d-yapilar.test.ts`: 6 yeni test.
- Yeni npm bağımlılığı yok.
