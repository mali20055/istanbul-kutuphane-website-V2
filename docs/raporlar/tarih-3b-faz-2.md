## Tarih 3B — Faz 2 raporu: ortak motor çekirdeği

Tarih: 20 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-62 · Sayfa: `/panel/tarih-3b` (parolalı)

### 1. Özet

- 1453 denemesinin kodu, ileride bütün bölümlerin kullanacağı **tek bir motora** çevrildi. Görünen şehir aynı;
  değişen, altındaki düzen.
- **Sahne kaydı:** her dönem (bugün yalnız 1453) bir tanımdan oluşuyor: yıl, künye, kaynaklar, kartlar, yapılar,
  gemiler, kameralar, etiketler, veri klasörü. Bir denetim, kartı olmayan ya da yılı tutmayan (“dönemsiz”)
  nesneyi yakalıyor; üretici de yılı tutmayan nesneyi hiç çizmiyor.
- **Bellek başa dönüyor:** motor tek tuval ve tek GPU bağlamıyla çalışıyor; dönem sahnesi kurulup kaldırılıyor.
  Deneme sayfasındaki yeni “Bellek: 4 kez kur ve kaldır” düğmesi bunu ölçüyor (bulut tarayıcısında: geometri
  11 → 11, doku 5 → 5, bellek 174 → 174 MB).
- **Kamera reçeteleri:** belgeseldeki 2B harita görünümleri (Haliç, yarımada…) 3B kamera pozuna çevrilebiliyor;
  görünüm metnin örtmediği alana sığıyor. Uçuşlar yarıda kesilebiliyor, süreleri İzle kipine uyuyor. Faz 3'te
  XI. bölüm bunu kullanacak.
- **Daha sağlam:** sekme gizliyken ya da sahne görünmezken çizim yok; GPU bağlamı kaybolursa (sürücü sıfırlanırsa)
  sayfa düz haritaya dönüyor; veri dosyaları içerik özetiyle isteniyor ve bir yıl önbellekte kalıyor; aynı sahneye
  dönmek yeniden indirmiyor, yeniden üretmiyor; gölgelendiriciler ilk kareden önce derleniyor.

### 2. Yapılanlar

| Dosya | Ne işe yarar |
|---|---|
| `lib/tarih3d/sahne.ts` | Sahne tanımı türleri, `yildaMi`, `denetle` (kartsız, dönemsiz, bilinmeyen kaynaklı nesne) |
| `lib/tarih3d/sahneler.ts` | Sahne kaydı (`'1453'`), `sahneAl` |
| `lib/tarih3d/sahne1453.ts` | Türler ortak dosyaya taşındı; `SAHNE_1453` tanımı eklendi |
| `lib/tarih3d/uret.ts`, `uret.worker.ts` | Üretici kayda bağlandı (`sahne` girdisi); yılı tutmayan yapı ve gemi grubu atlanır (`stats.skipped`) |
| `lib/tarih3d/kamera.ts` | Poz ↔ konum, görünüm → poz (güvenli alana sığdırma), `setViewOffset` kaydırması, uçuş süresi kuralı, ara poz (kısa yoldan yön, logaritmik uzaklık, uzak yerde yay) |
| `lib/tarih3d/varlik.ts`, `varliklar.ts` | İçerik özetli veri adresleri; taban adres `NEXT_PUBLIC_TARIH3B_URL` |
| `scripts/tarih3d/surum.mjs` | `public/tarih3d/*` → `lib/tarih3d/varliklar.ts` (özet + boy) |
| `next.config.ts` | `/tarih3d/*?v=…` için `Cache-Control: public, max-age=31536000, immutable` |
| `components/tarih3d/motor.ts` | Kalıcı motor: oda (ışık, su, sis) bir kez; `kur`/`kaldir`; `compileAsync`; `setSafe` (görünüm kaydırması); `flyTo`/`jumpTo` (poz); `setVisible`; sekme gizlenince durma; bağlam kaybında `onLost`; `interactive: false` (belgesel: dokunma sayfaya ait); `setLabels` (anahtarlı etiketler); `bellekDenemesi` |
| `components/tarih3d/yukle.ts` | Sahneye göre yükleme; ham veri ve üretilmiş şehir bellekte (başarısız istek önbellekte kalmaz) |
| `components/tarih3d/parcalar.tsx` | Kaynak kartı ve renk açıklaması ortak dosyada (Faz 3'te belgesel de kullanacak) |
| `components/tarih3d/Sahne1453.tsx` | Yeni motora bağlandı; “Bellek” düğmesi; ölçüm paneli etiketlerin altına girmez; bağlam kaybında yedek |
| `tests/unit/tarih3d.test.ts` | 11 yeni test (toplam 26): sahne denetimi, dönemsiz nesneyi yakalama, üreticinin yıl koruması, kamera reçeteleri, uçuş süresi, ara poz, sürüm özetleri, boyut bütçesi, adresler |

### 3. Kabul ölçütleri (PLAN-TASLAGI §Faz 2)

| Ölçüt | Durum |
|---|---|
| Her nesnenin kartı ve yılı var (birim test) | ✅ `denetle` + üretici koruması + test |
| 4 kez kur/kaldır → bellek başa döner | ✅ bulut tarayıcısında (SwiftShader, WebGL2) 11→11 geometri, 5→5 doku, 174→174 MB |
| WebGL yokken 2B harita | ✅ ayrıca GPU bağlamı kaybında da (Playwright ile `loseContext`) |
| Açılış ≤ 3 s (4G) | 🟡 ölçülmedi; veri 377 KB (ilk indirmede), artık bir yıl önbellekte; ikinci açılış indirmesiz |
| CI'da boyut bütçesi | ✅ birim test: sahne başına ilk indirme ≤ 1,5 MB, klasör ≤ 5 MB |

### 4. Denemeler

- Playwright (bulut, SwiftShader WebGL2), 1440×900 ve 390×844: açılış 2–5,4 sn (yazılım GPU'su), kameralar,
  etikete dokununca kart (Galata Kulesi), bellek denemesi, önbellek başlıkları (`?v=…` → `immutable`),
  WebGL'siz tarayıcıda yedek, bağlam kaybında yedek; sayfa hatası yok.
- `npm run typecheck && npm run lint && npm run test && npm run build` geçti (472 test).

### 5. Bilinen sınırlar / açık

- Gerçek telefonda ölçülmedi (Faz 1'den bekleyen p95 sayısı hâlâ gerekli).
- WebGPU yolunda bağlam kaybı denenmedi (bulut tarayıcısında WebGPU yok); kod iki yolda da aynı kancayı kullanıyor.
- Üretici bugün yalnız 1453 için; yeni dönemler (Faz 6, 11–13) kendi üreticisini ya da genelleşmiş ev üreticisini
  kayda ekleyecek.

### 6. Sıradaki

Faz 3: `/tarih` XI. bölüm “Elli üç gün”: harita anlarında 1453 maketi, kaydırdıkça kamera zincire, ordugâha,
surlara gidiyor; İzle kipi, klavye ve hareket azaltma uyumlu; diğer bölümler değişmiyor.
