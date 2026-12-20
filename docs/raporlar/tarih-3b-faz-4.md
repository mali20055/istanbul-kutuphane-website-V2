## Tarih 3B — Faz 4a raporu: simge yapı kiti, hâl anahtarı, yapı vitrini

Tarih: 20 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-64 · Sayfa: `/panel/tarih-3b/vitrin` (panel parolasıyla)

Faz 4, planda 10–15 günlük bir iş. İki teslimata bölündü. **4a** bu rapordaki on yapı ve vitrin. **4b** ise kalan
yapılar (Rumeli ve Anadolu Hisarı, Topkapı, Dolmabahçe, Büyük Saray temsilî, Milion, Konstantin Forumu) ve gravürle
yan yana oran levhaları.

### 1. Özet

- Yeni **yapı vitrini**: bir yapı seçilir, yıl kaydırıcısı sürüklenir, yapı o yıldaki hâliyle ceviz bir kaide üstünde
  görünür. Önceki/sonraki hâl düğmeleri, ← → tuşları, modele dokununca kaynak kartı, “Uzak ayrıntı” düğmesi.
- **10 yapı, 44 hâl:**
  - Ayasofya (9)
  - Galata Kulesi (6; 1875–1965 külahsız)
  - Kız Kulesi (6)
  - Galata Köprüsü (5)
  - Havariyun → Fatih Camii (5; iki ayrı plan)
  - Süleymaniye, Sultanahmet, Yeni Cami (3)
  - Konstantin Sütunu (5)
  - Hipodrom (3)
- Her hâlin yılı, kısa anlatımı ve kaynak kartı var. Ölçüsü bilinmeyen kısım kartta açıkça “güçlü tahmin”, “temsilî”
  ya da “bilinmiyor” yazar. Görünüş de buna uyar: Havariyun “hayalet”, Kız Kulesi “alçı”.
- Adres paylaşılabilir: `?yapi=galatakulesi&yil=1900` doğrudan 1875 ahşap katlı hâli açar.
- Yapı değişince yıl aynı kalır (o yılda ayaktaysa). Böylece aynı yıl iki yapıya bakılabilir.
- 1453 belgesel sahnesi **hiç değişmedi** (birim testler aynen geçiyor).

### 2. Yapılanlar

| Dosya | Ne işe yarar |
|---|---|
| `lib/tarih3d/yapikit.ts` | Parametrik kit. Cami: kubbe, kasnak, 0/1/2/4 yarım kubbe, eksedra, son cemaat yeri, avlu (yakında kubbeli revak + şadırvan), minare düzenleri `on` / `avlu` / `alti`. Ayrıca minare (şerefe sayısıyla), ağırlık kulesi, Ayasofya hâlleri (basık/yüksek kubbe, payandalar, köşe minareleri), Galata Kulesi tepeleri, Kız Kulesi, köprü (duba/ayak, iki katlı, açılır), Konstantin Sütunu (heykel/haç/çember), Hipodrom (tam/harap/meydan), beş kubbeli kilise, yıkıntı |
| `lib/tarih3d/kit.ts` | Yakın/uzak ayrıntı bağlamı (`ayrintiyla`): uzakta kubbe ve silindir dilimleri ~%40'a iner, küçük süsler (şerefe korkuluğu, çemberler, pencere kaburgaları) atlanır. Varsayılan yakın: 1453 sahnesi aynı |
| `lib/tarih3d/haller.ts` | Hâl anahtarı: `YAPILAR` (10 yapı), `halAt(yapı, yıl)`, `halKarti` (dönem bir sonraki hâle kadar), `halKutlesi` (yakın/uzak), `yapiKutusu` (bütün hâlleri kapsayan kutu), `HAL_KAYNAKLARI` |
| `components/tarih3d/vitrinMotor.ts` | Vitrin çizicisi: kaide, stüdyo ışığı + gölge, yörünge kamerası (yere inmez), isteğe bağlı çizim, dokununca kart, yazıların kapladığı şeride göre kamera ortalama |
| `components/tarih3d/Vitrin.tsx`, `VitrinYukle.tsx`, `app/(app)/panel/tarih-3b/vitrin/page.tsx` | Sayfa: yapı seçimi, yıl kaydırıcısı (hâl işaretleriyle), okunur yıl/hâl/kanıt satırı, kaynak kartı, alt listede bütün yapılar ve hâller (3B açılmazsa da okunur) |
| `components/tarih3d/cizici.ts` | WebGPU/WebGL2 çizici kurulumu motordan ayrıldı; maket ve vitrin aynı yolu kullanır |
| `components/tarih3d/parcalar.tsx` | Kaynak kartı: `odakla` (kaydırıcı sürüklenirken odak kaymaz), sürüp giden dönem “–günümüz” |
| `components/panel/Panel.tsx`, `Sahne1453.tsx` | Vitrine bağlantı |
| `tests/unit/tarih3d-yapilar.test.ts` | 13 test (aşağıda) |

### 3. Kabul ölçütleri (PLAN §Faz 4)

| Ölçüt | Durum |
|---|---|
| Her yapı ≤ 15k üçgen | ✅ en ağır Sultanahmet 6.756 (test her hâli denetler) |
| Uzak ayrıntı ≤ 2k üçgen | ✅ en ağır Sultanahmet 1.958 (test) |
| Her hâlin kartı ve yılı | ✅ test: yıllar artan ve tek; kart dönemi bir sonraki hâle kadar; her iddianın kaynağı tanımlı; her kartta yer iddiası |
| Doğrulanmış yükseklikler | ✅ test (%3 içinde): Ayasofya 55,6 m (537 kubbesi 6,25 m daha basık), Galata 62,59 m, Süleymaniye minaresi 76 m, Sultanahmet 64 m, Yeni Cami 52 m, Konstantin Sütunu ~50 m |
| Toplam ≤ 1 MB brotli | ✅ yapılar kodla üretiliyor, model dosyası yok |
| 5 yapı silueti gravürle yan yana | ⏸ Faz 4b'ye kaldı (kamu malı levhalarla: Fossati 1852, Grelot 1680 …) |
| Plandaki diğer yapılar | ⏸ Faz 4b: Rumeli/Anadolu Hisarı, Topkapı, Dolmabahçe, Büyük Saray (temsilî), Milion, Konstantin Forumu |

Ölçüler ve yıllar Vikipedi (İngilizce) maddelerinden 20 Ara 2026'da okundu ve sitenin araştırması 08 ile
karşılaştırıldı. Fatih Camii'nin ilk hâli yalnız araştırma 08'den. Kız Kulesi'nin hiçbir hâlinin ölçüsü yayımlanmamış,
bütün hâlleri temsilî. Ayasofya minarelerinin boyları ve ara dönem değişiklikleri kaynaklarda çelişiyor, “güçlü tahmin”.

### 4. Denemeler

- Playwright (bulut, SwiftShader WebGL2), 1440×900 ve 390×844. Denenenler:
  - bütün yapılar ve Ayasofya'nın bütün hâlleri
  - yıl kaydırıcısı, önceki/sonraki düğmeleri, ← → tuşları
  - kart açıkken hâl değiştirme (odak düğmede kalıyor)
  - modele dokununca kart, uzak ayrıntı, adresle yeniden açma
- Sonuç: konsolda hata yok, iki genişlikte de yatay taşma 0 px.
- Bulunup düzeltilenler:
  - Kaidede yüzey çakışması (titreyen koyu çizgiler).
  - Telefonda uzun yapı adının paneli taşırması.
  - Hâl değişince kaidenin kayması: kaide artık bütün hâlleri kapsıyor.
  - Gölgelerin okunmaması: ortam ışığı kısıldı.
- `npm run typecheck && npm run lint && npm run test && npm run build` geçti (490 test).

### 5. Bilinen sınırlar / açık

- **Gerçek telefonda denenmedi.**
- Kit kütle düzeyinde: pencere, kemer, çini yok (yakın plan ayrıntı Faz 18).
- Hâl geçişi anlık (yükselme/çökme animasyonu Faz 7'de).
- 1453 belgesel sahnesi hâlâ kendi eski yapı fonksiyonlarını kullanıyor. Hâl anahtarına geçiş, dönem sahneleri
  kurulurken (Faz 7/11) yapılacak; 1453 hâlleri anahtarda var (`halAt(ayasofya, 1453)` → “Camiye çevrildi”).
- Galata Köprüsü'nün ilk iki ahşap hâlinin ölçüleri temsilî. 1912 köprüsünün alt kat dükkânları sadeleştirildi.

### 6. Sıradaki

Faz 4b: kalan yapılar ve gravürle yan yana oran levhaları. Sonra Faz 5 (eski haritaları oturtmak).
