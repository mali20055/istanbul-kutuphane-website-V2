## Tarih 3B — Faz 5 raporu: şehrin katmanları (eski haritalar, yerler, kıyılar)

Tarih: 21 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-66 · Sayfa: `/panel/tarih-3b/harita` (panel parolasıyla)
Önceki teslimat: `docs/raporlar/tarih-3b-faz-4b.md`

### 1. Özet

- **Yeni deneme sayfası: katmanlı harita.** Yıl kaydırıcısıyla (MÖ 700 – 2026) şunlar görünür:
  - kıyının değişimi: kapanan limanlar, dolgular
  - o yıl var olan yerler (Wikidata)
  - yapım yıllarına göre surlar
  - o yıla yakın eski haritaların kapladığı alanlar

  Her öğeye dokununca kaynağıyla bir kart açılır. Haritanın altında aranabilir yer listesi, kıyı parçaları ve eski
  haritalar listesi var (haritanın erişilebilir eşi).
- **1453 kıyısı düzeltildi.** Önceki 1453 arazisinde Theodosius limanı (Yenikapı) açık deniz gibi çiziliyordu.
  Araştırmaya göre 1453'te orası Langa bostanıydı. Artık Theodosius ve Prosphorion kara (bostan rengi), Kadırga limanı
  açık. Bu arazi hem `/panel/tarih-3b` sahnesinde hem `/tarih` belgeselinin XI. bölümünde kullanılıyor; ikisi de
  düzeltilmiş kıyıyı gösterir.
- Üç yeni veri dosyası (`public/tarih3d/katman/`, toplam ~590 KB; bütçe 2 MB) ve onları üreten üç betik
  (`scripts/tarih3d/`). Hepsi yeniden üretilebilir; kaynak görüntülerin hiçbiri depoya girmedi.

### 2. Katmanlar

**Eski haritalar (`haritalar.json`, 18 KB).** Haritaları kendimiz oturtmadık. Allmaps'te başkalarının oturttuğu
haritaların kontrol noktaları indirildi (CC0). Her harita için yerel metre düzlemine afin oturtma yapıldı ve hatası
ölçüldü:

- `rms`: noktaların ortalama sapması
- `loo`: bir nokta dışarıda bırakılınca o noktanın sapması; gerçek hatanın daha dürüst ölçüsü
- güven sınıfı: nokta sayısına göre

60 kayıttan 33'ü şehir ölçekli harita olarak kaldı. Bölge haritaları, çok küçük parçalar ve aynı görüntünün tekrarları
elendi.

Karşılaştırmaya uygun 7 harita (en az 6 nokta, `loo` en çok 80 m):

| Harita | Nokta | Sapma | Bir nokta dışarıdayken |
|---|---|---|---|
| BnF GE C-10377, 1863 | 19 | 61 m | 73 m |
| IFEA, 1904 (küçük pafta) | 49 | 7 m | 7 m |
| Necip Bey 1918, 5 pafta | 7–32 | 15–62 m | 38–69 m |

Necip Bey paftaları kuzeye göre ~40° döndürülmüş çizilmiş; izleri haritada çapraz durur, bu doğru.
Görüntüler sayfaya konmadı; kartta Allmaps görüntüleyicisine bağlantı ve görüntünün lisansı var (Rumsey görüntüleri
CC BY-NC-SA).

**Yerler (`yerler.json`, 466 KB).** Wikidata'dan kutunun içindeki 5.588 yer, on türde:

| Tür | Yer sayısı |
|---|---|
| Cami | 781 |
| Kilise | 274 |
| Su yapısı | 1.777 |
| Sur | 347 |
| Saray, köşk | 473 |
| Türbe | 680 |
| Medrese, hamam, han | 773 |
| Anıt | 84 |
| Öteki yapılar | 394 |
| Antik yer adı | 5 |

Tarih bilgisi seyrek:

- 294 yerin yapım yılı var.
- 12 yerin yıkım yılı var.
- 27 yerin Pleiades kimliği var.

Yapım yılı olmayan yer haritada döneminin başından beri boş işaretle çizilir: Bizans 330'dan, Osmanlı 1453'ten,
19.–20. yüzyıl 1800'den. Dönemi de bilinmeyen 1.548 yer yalnız “Dönemi bilinmeyenler” açılınca görünür. Yıla göre
görünen yer sayısı:

| Yıl | Görünen yer |
|---|---|
| MÖ 700 | 0 |
| 1000 | 64 |
| 1453 | 3.871 |
| 1918 | 4.115 |
| 2026 | 4.103 (yıkıldığı bilinen ama yılı olmayanlar bugünün haritasında çizilmez) |

**Kıyılar (`kiyilar.json`, 105 KB).** Bugünkü kara Sémhur'un eski kıyı çizgisiyle kesildi. Aradaki parçalar deniz
surları ve liman ağzı çizgileriyle ayrıldı. Bugünkü denize değen parça dolgu, değmeyen parça liman havzası sayıldı.

| Parça | Kara oluşu | Kanıt | Alan |
|---|---|---|---|
| Prosphorion limanı | ~1000 (900–1000 arası doldu) | güçlü tahmin | 4,4 ha |
| Theodosius limanı | ~1300 (1100–1300) | güçlü tahmin | 18,0 ha |
| Kontoskalion (Kadırga) | ~1800 (1748–1800) | güçlü tahmin | 4,4 ha |
| Neorion | bilinmiyor (1900'e kadar su çizilir) | bilinmiyor | 2,7 ha |
| Eminönü dolgusu | 1890 | güçlü tahmin | 7,3 ha |
| Karaköy (Galata rıhtımı) | 1895 | belgeli | 1,2 ha |
| Tophane | 1957 | temsilî | 1,4 ha |
| Kennedy Caddesi | 1959 | belgeli | 45,0 ha |
| Haliç kıyı parkları | 1986 | belgeli | 10,5 ha |
| Yenikapı | 2013 | belgeli | 4,9 ha |

Ara kıyı uydurulmadı: parça ya su ya kara. Kapanma aralığında taralı çizilir. Kıyı durumları K0–K5 (araştırma 15)
yıl panelinde adıyla ve notuyla görünür.

**Surlar.** 1453 çizimindeki sur katmanları yapım yıllarına göre görünür:

| Sur | Görünen yıllar |
|---|---|
| İç kara suru | 413'ten |
| Dış sur ve hendek | 447'den |
| Deniz surları | 439'dan |
| Blakherna | 12. yüzyıl ortasından |
| Galata | 1303–1864 |

### 3. Yapılanlar

| Dosya | Ne işe yarar |
|---|---|
| `scripts/tarih3d/haritalar.py` | Allmaps anotasyonlarından afin oturtma, hata, harita izi; `BILINEN` ile ad/yıl düzeltmeleri |
| `scripts/tarih3d/yerler.py` | Wikidata sorgusu, tür grupları, yapım/yıkım yılı ve kesinliği, dönem; `TASINMIS` (Dikilitaş 390, Yılanlı Sütun 320'ler: şehre geliş yılı) |
| `scripts/tarih3d/kiyi.py`, `kiyilar.py` | Kıyı parçaları, liman ve dolgu tabloları, su/kara kuralı, halkalar |
| `scripts/tarih3d/arazi_1453.py` | 1453 arazisi artık aynı parçalarla: Theodosius ve Prosphorion kara, modern dalgakıran adacıkları yok |
| `public/tarih3d/katman/` | `haritalar.json`, `yerler.json`, `kiyilar.json`, `LISANS.txt` |
| `public/tarih3d/1453/arazi.png`, `renk.webp` | Yeniden üretildi |
| `lib/tarih3d/katmanlar.ts` | Saf hesaplar: parça su mu, kıyı durumu, yer görünürlüğü, yıla yakın harita, sur yılları, yıl yazımı (1450'ler, 15. yüzyıl), duraklar |
| `lib/tarih3d/sahne1453.ts` | Arazi kartı: hangi limanın açık, hangisinin dolu olduğu ve kaynakları |
| `components/tarih3d/Harita2B.tsx`, `HaritaYukle.tsx`, `tarih3d.css` | Katmanlı harita: 2B tuval, sürükle, iki parmakla ve tekerlekle yakınlaştır, klavye (oklar, +, −, 0), ipucu, kartlar, katman paneli, liste |
| `app/(app)/panel/tarih-3b/harita/page.tsx`, `components/panel/Panel.tsx` | Sayfa ve panel satırı |
| `tests/unit/tarih3d-katmanlar.test.ts` | 17 test: K0–K5 boşluksuz, limanların kapanma yılları, 1453'te su olan parçalar, Ayasofya karada, yerlerin zamanda görünürlüğü, getirilmiş anıt, yıkım, harita kuralları, surlar, yazım, duraklar |
| `scripts/tarih3d/README.md` | §2 güncellendi, §5 yeni (üç betiğin kullanımı) |

### 4. Kabul ölçütleri (PLAN-TASLAGI §Faz 5)

| Ölçüt | Durum |
|---|---|
| Her katmanın kaynağı, lisansı ve hizalama hatası kayıtlı | ✅ Haritalarda rms ve loo var. Kıyıda ±50–100 m (meta). Yerlerde konum Wikidata'daki gibi (kartta yazılı). |
| SALT taramaları kullanılmadı | ✅ |
| Toplam ≤ 2 MB | ✅ ~590 KB |
| Deneme sayfasında katman katman harita | 🟡 Kıyılar, yerler, surlar ve eski harita izleri var. “1786 yollar”, “1904 adalar” ve “bugün binalar” yok (§6). |

### 5. Denemeler

Playwright ile 1440×900 ve 390×844'te denendi. Denenen akışlar:

- açılış (yıl 1453)
- yıllar: MÖ 700, 1000, 1200, 1800, 1900, 2026
- sonraki durak düğmesi
- katman paneli ve eski harita izleri
- listeden Ayasofya: kart açıldı, odak kart başlığına geçti
- Theodosius limanının 1200'deki taralı hâli
- eski harita kartı
- haritaya dokunma, sürükleme ve tekerlek
- adresle açma (`?yil=1550&yer=Q12506`)
- klavye ve fare ipucu
- Esc ile kapatma
- azaltılmış hareket

Sonuç: konsolda hata yok, yatay taşma 0 px. Denetimlerin hepsi geçti: `typecheck`, `lint`, `test` (516) ve `build`.

Bulunup düzeltilenler:

- Kutunun dışı deniz gibi görünüyordu. Artık boş kalıyor; kara kenarındaki kutu çizgisi de kalktı.
- Sınır kuralı yakınlaşınca seçilen yeri ortaya getirmiyordu. Artık verinin kutusu her yandan biraz görünür kalıyor.
- 1918'de büyük haritaların izleri her yeri çizgiyle kaplıyordu. Artık yalnız yıla ±40 yıl yakın ve oturtması iyi
  olanlar çiziliyor; kabalar listede.
- Telefonda uzaktan bakınca yarımada tek altın lekeydi. Noktalar uzakta küçülüyor.
- Telefonda listeden seçince sahne üstteki sabit başlığın altına kayıyordu. Artık sayfa başına dönüyor.
- Dikilitaş “MÖ 1500” görünüyordu (Mısır'daki yapım yılı). Artık şehre geliş yılı, notuyla.

### 6. Bilinen sınırlar

- **Gerçek telefonda denenmedi.**
- Kauffer 1786, Goad 1904–06 ve Pervititch Allmaps'te yok; yollar ve adalar vektöre çevrilmedi. IFEA 1904 ve 1924
  paftalarının Goad mı Pervititch mi olduğu doğrulanmadı.
- OSM'den “bugün binalar” alınamadı: Overpass bu ortamdan bağlantıyı kesti. Faz 6'da (bugünkü evler) yeniden
  denenecek.
- Yenikapı 2012–16 dolgusunun çoğu yükseltide yok (GLO-30 daha eski). Bu yüzden Yenikapı parçası küçük (4,9 ha).
- Haydarpaşa, Kadıköy ve Beşiktaş dolguları ayrılmadı (o kıyılar için eski çizgi yok). K0'da (Neolitik) deniz
  seviyesi modellenmedi.
- Wikidata tarihleri seyrek (5.588 yerin 294'ünde yapım yılı). Osmanlı yapılarının çoğu türünden “1453'ten beri”
  sayılıyor: bu bir alt sınır, gerçek yıl değil. Kartta böyle yazıyor.
- Kendi Bizans gazetteer'ımız yapılmadı (planda vardı). Şimdilik Wikidata ve Pleiades kimlikleri kullanılıyor.

### 7. Sıradaki

Faz 6: Konut üreticisi v2, dönem stilleri (Bizans avlulu ev, Osmanlı ahşap, 19. yy kâgir sıra ev). Yerleşim için bu
fazın kıyı ve yer katmanları kullanılacak.
