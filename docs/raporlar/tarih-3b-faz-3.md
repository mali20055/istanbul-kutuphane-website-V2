## Tarih 3B — Faz 3 raporu: belgeselde ilk bölüm (XI “Elli üç gün”)

Tarih: 20 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-63 · Sayfa: `/tarih#bolum-fetih` (herkese açık)

### 1. Özet

- `/tarih` belgeselinde XI. bölüm (“Elli üç gün”, 1453) artık düz harita yerine **1453 maketini** gösteriyor.
  Bölüm başlığında şehrin bütünü, sonra kamera Haliç zincirine iner; zincir araziye çizilerek gelir.
- **Karadan gemiler:** kamera Galata'nın arkasındaki sırta bakar; gemilerin yolu Diplokionion'dan (Beşiktaş–
  Dolmabahçe) Kasımpaşa'ya araziye çizilir; Pera sırtı (~70 m) işaretlidir.
- **Son saldırı:** kamera ordugâhın (Otağ) üstünden kara surlarına, Topkapı'ya (St. Romanos kapısı) bakar;
  sahne yangın ışığına döner, Lykos deresi çizilidir.
- Görsel ve video anlarında (top ateşi, gemiler videosu, Zonaro, giriş) maket saklanır, eski düzen aynen sürer.
- **Diğer 16 bölüm hiç değişmedi.** Maket yalnız XI'e iki an kala yüklenir, uzaklaşınca bırakılır; sayfanın açılışı
  three.js'i ve 3B veriyi hiç indirmez (ölçüldü). Veri tasarrufu açıksa ya da cihaz 3B kuramazsa 2B harita kalır.

### 2. Yapılanlar

| Dosya | Ne işe yarar |
|---|---|
| `lib/tarih3d/belgesel.ts` | XI'in reçeteleri: görünüm, kamera yönü/yükselişi, çizgiler (çizilerek gelenler), ad etiketleri, işaretler, ışık; `geo.json` yollarını enlem/boylama çeviren ters izdüşüm |
| `components/tarih3d/BelgeselMaket.tsx` | Belgesel katmanı: motoru `interactive: false` kurar, anın reçetesine uçar ya da ışınlanır, etiketleri ve çizgileri değiştirir; hata olursa sessizce çekilir (2B harita kalır) |
| `components/tarih3d/belgesel.css` | Katmanın solması (1,1 sn; hareket azaltmada 0,25 sn), etiket ve künye satırı |
| `components/tarih3d/motor.ts` | `setCizgiler` (araziye serilen şerit, çizilerek gelme), `setIsik` (gündüz / yangın), etiket önceliği (`oncelik`), dar ekranda etiket uzaklık sınırı |
| `components/tarih/Stage.tsx` | Maket katmanı haritanın üstünde, perdenin altında; `next/dynamic` (sunucuda yok), ±2 anda takılır, ±5 dışında bırakılır |
| `components/tarih/Film.tsx` | Sahneye İzle hızı, oynuyor mu, veri tasarrufu bilgisi |
| `components/tarih/Sections.tsx` | Künyeye maketin notu (canlandırma, kaynakları, renklerin anlamı) |
| `tests/unit/tarih3d.test.ts` | 5 yeni test (toplam 31): reçeteler yalnız XI'in harita anlarında, görünüm anın haritasıyla aynı, etiket/çizgi var, ters izdüşüm, çizgiler maketin kutusunda ve zincir 600–1100 m |

### 3. Kabul ölçütleri (PLAN-TASLAGI §Faz 3)

| Ölçüt | Durum |
|---|---|
| İzle kipi baştan sona takılmadan | ✅ bulut tarayıcısında XI baştan sona İzle ile oynadı (stin-poli → leonardo, 186 sn), 3B yalnız 4 harita anında açık, hata yok |
| Klavye ← → ve Boşluk | ✅ ← → ile 390 ve 1440'ta anlar arası geçiş denendi; Boşluk İzle'yi başlattı |
| Hareket azaltmada uçuş yok | ✅ kod yolu: hareket azaltmada her geçiş ışınlanma, çizgiler anında tam, solma 0,25 sn |
| Yangın ışığında metin kontrastı ≥ 4,5:1 | ✅ ekran görüntüsünden ölçüldü: 1440'ta ~15:1, 390'da ~14,6:1 (metin perdenin koyu zemininde) |
| Diğer 16 bölüm değişmedi | ✅ birim test: reçete yalnız XI'de ve yalnız harita anında |
| Mobil LCP değişmedi | ✅ açılışta three.js ve 3B veri indirilmiyor (Playwright ile ağ kaydı) |
| `gemiler` videosunun canlı karşılığı | ⏸ ertelendi: video kalıyor (aşağıda) |

### 4. Denemeler

- Playwright (bulut, SwiftShader WebGL2), 1440×900 ve 390×844: XI'in bütün anları ← → ile; her anda maketin açık/
  kapalı olduğu ve görünen etiketler kaydedildi; İzle kipi baştan sona; açılışta ağ kaydı.
- `npm run typecheck && npm run lint && npm run test && npm run build` geçti.

### 5. Bilinen sınırlar / açık

- **Gerçek telefonda denenmedi.** Bulut tarayıcısında yazılım GPU'su var; telefonda akıcılık ölçülmeli.
- Telefonda uzun metinli anlarda (ör. zincir) metin maketin alt yarısını örter; 2B haritada da böyleydi.
  Etiketler perdenin altında kalır, okunurluğu bozmaz.
- `gemiler` videosu yerinde kaldı. Canlı karşılığı (maket üstünde kayan gemiler) Faz 9 “canlılık”la birlikte
  daha doğal olacak.
- İzle kipinde kamera anın içinde durur; yavaş dönüş (nefes alan kamera) eklenmedi, Faz 7–8'de bakılacak.
- Maketin kutu kenarları uzak açılarda görünür (masa üstü maket gibi); bilerek bırakıldı.

### 6. Sıradaki

Faz 4: önemli yapılar kütüphanesi (kubbe, minare, kule, sur parçaları; Ayasofya, Galata Kulesi, Kız Kulesi gibi
yapıların dönem hâlleri) ve deneme sayfasında “yapı vitrini”.
