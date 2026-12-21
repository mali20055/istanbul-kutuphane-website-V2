## Tarih 3B — Faz 9 raporu: canlılık

Tarih: 22 Ara 2026 · Plan: `docs/tarih-3b/PLAN.md` · Karar: K-70 · Önceki teslimat: `docs/raporlar/tarih-3b-faz-8.md`

### 1. Özet

Şehir artık yaşıyor. Üç yerde:

- **“Şehirde gez”** (`/tarih` kapanışı) ve **zaman sayfası** (`/panel/tarih-3b/zaman`):
  - Boğaz'da, Haliç'te ve Marmara'da dönemine uygun gemiler gidip gelir.
  - Kıyıların üstünde martı sürüleri döner.
  - Evlerin ve vapurların bacalarından duman tüter.
  - Sokağa yaklaşınca dönemin kıyafetiyle yürüyen insanlar çıkar.
- **Belgeselde XI. bölüm** (1453 maketi):
  - Boğaz'da ve Marmara'da kayıklar ve kürekli gemiler gezer.
  - Ordugâhta ocak dumanları tüter.
  - Haliç'te gemi yok: ağzında zincir var.

Hepsi **temsilî**. Gemiye dokununca bir sınıf kartı açılır, ör. “Şehir vapuru · temsilî”. Kartta türün kısa tarihi ve
kaynakları var. Kartın iki iddiası da “temsilî”:

- biçim: türün genel biçimi, tek tek gemiler değil;
- yer: yollar suyun ortasından çizildi.

Hareket azaltma ayarı açıksa her şey durur: gemiler, kuşlar ve insanlar yerinde kalır. Durmuş sahne yine
görünür; kamera oynayınca yakındaki insanlar ve dumanlar yeniden seçilir.

Zaman sayfasında yeni bir **“Canlılık”** düğmesi var: canlılığı kapatıp açar. Ölçüm panelinde canlıların sayısı ve
maliyeti görünür (gemi, martı, kişi, duman; çağrı, üçgen, işlemci).

Yeni npm bağımlılığı ve yeni veri dosyası yok.

### 2. Ne var, nasıl seçildi

**Gemiler.** Beş tür, her biri kendi yıllarında (`GEMI_TARIFLERI`):

| Tür | Yıllar | Kartta adı | Not |
|---|---|---|---|
| Kayık | MÖ 700 – bugün | Kayık; 1453–1950 arası “pazar ve yolcu kayığı” | Kürekçisi ve kürekleriyle |
| Kürekli gemi | MÖ 660 – 1800 | Kürekli gemi, Dromon (330–1453), Kadırga (1453 sonrası) | Kürekler gölgelendiricide iner kalkar |
| Yelkenli | MÖ 660 – 1930 | Yelkenli | Karaka biçimi |
| Yandan çarklı vapur | 1854 – 1920 | Yandan çarklı vapur | Şirket-i Hayriye'nin ilk seferi 1854 |
| Şehir vapuru | 1880 – bugün | Şehir vapuru | 1985'e kadar bacası tüter |

- **Sayılar dönemle değişir.** Örnekler:
  - kayık MÖ 700'de 4, 1453'te 30, 1950'den sonra 6;
  - şehir vapuru 1880'de 5, 1950'den sonra 10.
- **Kalite seviyesi sayıyı ayarlar:** Hafif %45, Dengeli %75, Yüksek %100.
- **Altı deniz yolu** (`DENIZ_YOLLARI`): Haliç, Üsküdar, Kadıköy, Boğaz, Marmara ve açık deniz.
  - Yolların hepsi sudan geçer. Test, her gemiyi bütün turu boyunca arazi verisinde denetler: dönüş yayları dahil,
    tür başına 40 gemi, gemi başına 400 nokta.
  - Gemi yolun sağından gider, iskelede bekler, yarım daire çizerek döner.
  - Hız gerçeğin üç katı. Gerçek hızda maketin ölçeğinde gemiler duruyor gibi görünüyordu.
- **Dümen suyu.** Her geminin arkasında bir iz var: iki Kelvin kolu (19°) ve ortada köpük. Uzaktan gemiyi seçtiren
  bu iz. Gemi iskelede beklerken iz suyun altına iner, kürekler durur.

**Martılar.** Yedi sürü kıyıların üstünde döner: Eminönü, Karaköy, Sarayburnu, Üsküdar, Kadıköy, Kasımpaşa ve
Beşiktaş. Kanat çırpma gölgelendiricide yapılır; martılar arada süzülür.

**Duman.** Üç kaynaktan gelir:

- evler (bacalı evlerin %5'i, 1995'e kadar);
- vapurlar (çarklılar hep; şehir vapurları 1985'e kadar);
- XI. bölümde ordugâhın ocakları.

Her kaynakta beş topak var. Topak yükselir, rüzgârla (kuzeydoğudan) sürüklenir, büyür ve söner. Topaklar ışıksız
ve kenarlara doğru saydamlaşıyor. Gölgeli ilk denemede taşa benziyorlardı.

**İnsanlar.** Kamera sokağa yaklaşınca (1,7 km'den yakın) çıkarlar:

- **Yer:** kameranın baktığı yerin 750 m çevresinde, ayakta olan evlerin önünde.
- **Yürüyüş:** her kişi evin önünde kısa bir yolda gidip gelir. Yol eğimini izler; bacaklar sallanır.
- **Seçim:** kararlıdır; aynı ev hep aynı kişiyi verir. Kamera 120 m kayınca, uzaklık %30 değişince ya da yıl
  değişince yeniden seçilir.
- **Sayı tavanı:** Hafif 300, Dengeli 800, Yüksek 1.600.

Kıyafet dönemi (`KIYAFETLER`):

| Dönem | Yıl | Erkek | Kadın |
|---|---|---|---|
| Antik çağ | MÖ 700 | Kısa tunik | Uzun tunik, başı örtülü |
| Bizans | 330 | Uzun tunik | Uzun tunik, maforyon |
| Osmanlı | 1453 | Kaftan ve sarık | Ferace ve yaşmak |
| 19. yüzyıl | 1829 | Setre ve fes | Çarşaf, ferace |
| Cumhuriyet | 1925 | Ceket ve şapka | Etek ve ceket |
| Bugün | 1975 | Ceket, başı açık | Renkli gündelik giysi |

- **Renkler:** her dönemin kendi solgun paleti var, alçı rengine %28 yaklaştırılmış.
- **Neden boyalı:** kanıt kuralına göre (K-60) temsilî olanın alçı rengi olması gerekir. Ama figürlerde rengi
  tamamen almak dönemi okunmaz yapıyordu; ayrıntı §8'de.

### 3. Kabul ölçütleri (PLAN-TASLAGI §Faz 9)

| Ölçüt | Durum |
|---|---|
| XI'de gemiler ve ordugâh canlı | ✅ Boğaz ve Marmara'da kayıklar ve kürekli gemiler; ordugâhta ocak dumanı (Hafif'te en çok 12, ötekilerde en çok 36 ocak) |
| Gez kipinde sokağa yaklaşınca insanlar | ✅ 1,7 km'den yakında; dört dönemde de denendi |
| Gemi kiti: kayık, dromon, kadırga, kalyon, yandan çarklı vapur; kürekler gölgelendiricide | ✅ Yeni geometriler `kayik()`, `vapur(carkli)`, `kadirga(sail, kurek)`; kalyon yerine karaka biçimi (§8) |
| Martılar, duman | ✅ |
| “Hafif”: canlılık ≤ 2 ms işlemci, ≤ 8 çağrı, ≤ 60 bin üçgen | ✅ En çok 0,4 ms (masaüstünde), 8 çağrı, 7,4 bin üçgen (§4) |
| Hareket azaltmada hepsi durur | ✅ Zaman donar; konum 1,5 sn'de 0,0 m değişti (normalde 7 m) |
| Canlıların kartları “temsilî” | ✅ `canli:<tür>` sınıf kartı, iki iddia da temsilî; testte |
| Ses isteğe bağlı, varsayılan kapalı; hareket azaltmaya uyar | ⏸ Ses eklenmedi (§8) |
| Gece pencere ışıkları | ⏸ Faz 10'a (gök ve ışık) kaldı (§8) |

### 4. Ölçümler

Playwright, GPU'suz Chromium (SwiftShader), WebGL2. Gez kipinde her dönemin açılış görünümü (uzak) ve sokağa inmiş
kamera (yakın, 420 m). İşlemci süresi, canlılığın bir karede harcadığı süredir (p95); 5 sn ölçüldü.

**Hafif, 390×844:**

| Dönem | Görünüm | Gemi | Martı | Kişi | Duman | Çağrı | Üçgen | İşlemci p95 |
|---|---|---|---|---|---|---|---|---|
| Byzantion (250) | uzak | 8 | 61 | 0 | 9 | 5 | 2,5 bin | 0,1 ms |
| | yakın | 8 | 61 | 16 | 1 | 7 | 2,7 bin | 0,1 ms |
| Konstantinopolis (1150) | uzak | 12 | 61 | 0 | 24 | 5 | 4,4 bin | 0,1 ms |
| | yakın | 12 | 61 | 57 | 12 | 7 | 6,8 bin | 0,1 ms |
| Kostantiniyye (1880) | uzak | 21 | 61 | 0 | 28 | 6 | 5,3 bin | 0,2 ms |
| | yakın | 21 | 61 | 59 | 11 | 8 | 7,4 bin | 0,1 ms |
| İstanbul (2026) | uzak | 8 | 61 | 0 | 0 | 3 | 1,5 bin | 0,1 ms |
| | yakın | 8 | 61 | 75 | 0 | 5 | 6,5 bin | 0,1 ms |

**Dengeli, 1440×900:** gemi 13–36, kişi 35–182, çağrı 3–8, üçgen 2,5–32 bin, işlemci p95 0,1–0,4 ms.
Bütçe Dengeli'de ≤ 16 çağrı, ≤ 200 bin üçgen, ≤ 4 ms.

**Hareket azaltma:** canlılık her karede iş yapmıyor (işlemci 0 ms). Kamera oynayınca yakındakiler yeniden seçiliyor.

**Çizim sıklığı.** Canlılık açıkken sahne sürekli çizilir, ama sınırlı:

- Hafif ve Dengeli'de saniyede en çok 30 kare, Yüksek'te 60.
- Sahne görünmezken çizim tamamen durur: belgeselde başka bir an, sekme arkada ya da 3B kapalı.

Bilgisayarda masaüstü işlemcisiyle 0,4 ms. Telefonda bunun 4–5 katı beklenir; o da 2 ms bütçenin içinde. Gerçek
telefonda ölçülmedi.

### 5. Nasıl çalışıyor

- **Model saf ve test edilir** (`lib/tarih3d/canli.ts`). Şunları hesaplar:
  - gemi planı (hangi yıl hangi türden kaç gemi) ve tur hesabı;
  - kuş uçuşu;
  - duman kuralları ve kıyafet dönemi;
  - arazi yüksekliği: çizilen üçgenlerin kendisinden, böylece insanlar seyrek arazide de yere basar.

  Her şey kararlı bir karma (`karma`) ve tohumlu rastgele sayılarla üretilir: aynı yıl hep aynı şehri verir.
- **Çizim katmanı** (`components/tarih3d/canlilik.ts`). Çağrılar:
  - gemiler: her tür bir örnekli ağ (en çok 5 çağrı);
  - martılar: bir ağ;
  - duman: bir ağ;
  - insanlar: iki ağ (erkek, kadın).

  Kürek, kanat, yürüyüş, duman yaşı ve gemi sallantısı gölgelendiricide (TSL). İşlemci her karede yalnız gemi ve
  kuş konumlarını yazar.
- **Motor** (`components/tarih3d/motor.ts`). Yeni `canliEkle(fps, fn)` sürekli çizilen bir iş ekler; kare sıklığı
  sınırlı. Kaldırınca motor yeniden “yalnız değişince çiz” kipine döner.
- **Zaman sahnesi** (`components/tarih3d/zamanSahne.ts`) evleri canlılığa açar (`yakinEvler`): yalnız o yıl ayakta
  olan evler insan ve duman kaynağı olur.
- **Belgesel** (`components/tarih3d/BelgeselMaket.tsx`). Canlılık maketle birlikte, yalnız XI. bölüme yaklaşınca
  yüklenir ve maketle birlikte bırakılır. Ayrı paketi var, belgeselin açılışına yük getirmez.

### 6. Dosyalar

| Dosya | Ne |
|---|---|
| `lib/tarih3d/canli.ts` | Canlılık modeli: bütçe, deniz yolları, gemi tarifleri ve turu, martı sürüleri, duman kuralları, kıyafet dönemleri, arazi yüksekliği, sınıf kartları, kaynaklar |
| `lib/tarih3d/canliKit.ts` | Yaya figürü (siluet, baş, kadın/erkek), martı, dümen suyu, duman topağı |
| `lib/tarih3d/kit.ts` | `kayik()`, `vapur(carkli)`, `kurekler()`, `kadirga(sail, kurek)`; `VAPUR_BACA` |
| `components/tarih3d/canlilik.ts` | `Canlilik`: örnekli ağlar, TSL gölgelendiriciler, yakın seçim, hareket azaltma, ölçüm |
| `components/tarih3d/motor.ts` | `canliEkle` (sınırlı sıklıkta sürekli çizim) |
| `components/tarih3d/zamanSahne.ts` | Canlılığı kurar, yıla bağlar, `yakinEvler`, `setCanli`, `canliBilgi` |
| `components/tarih3d/BelgeselMaket.tsx` | XI. bölümde canlılık (kayık, kürekli gemi, ocak dumanı, martı) |
| `components/tarih3d/Zaman.tsx` | “Canlılık” düğmesi, ölçüm panelinde canlılık satırı |
| `components/tarih3d/Gez.tsx` | Künye: “evler, gemiler, insanlar ve martılar temsilî” |
| `lib/tarih3d/zaman.ts`, `zamanOlay.ts` | Canlılık kaynakları ortak sözlükte; `canli:<tür>` kartları |
| `tests/unit/tarih3d-canli.test.ts` | 19 test (§7) |

### 7. Denemeler

**Birim testleri** (19):

- deniz yolları ve her geminin bütün turu suda (test önce Ayasofya'nın kara, Haliç'in su olduğunu doğrular);
- hareket sıçramıyor;
- aynı tohum aynı plan; az gemi çok geminin önü;
- anakronizm yok: 1700'de vapur, 1950'de kürekli gemi yok; kayık her dönemde var;
- duman kuralları, kıyafet yılları ve paletleri;
- bütçe: Hafif'te ≤ 24 gemi, ≤ 80 martı; Hafif tavanında üçgen ≤ 60 bin;
- martıların yüksekliği; arazi yüksekliği çizilen araziyle aynı;
- geometrilerin büyüklüğü; dümen suyu yatay ve üstten görünür;
- kartlar temsilî, kaynakları tanımlı.

**Tarayıcıda** (Playwright, 390×844 ve 1440×900; normal ve hareket azaltma):

- Gez'de dört dönem, uzak ve yakın: canlılar doğru sayıda; konsolda hata yok.
- Gez'de bir vapura tıklama: “Şehir vapuru · temsilî” kartı açıldı.
- Hareket azaltmada gemiler 1,5 sn'de yerinden oynamadı (normalde 7 m).
- XI. bölüm (fetih, karadan gemiler, son saldırı): maket açıldı, hata yok, Boğaz'da kayıklar görünüyor.
- Zaman sayfası:
  - “Canlılık” düğmesi kapatıp açıyor (`aria-pressed`);
  - ölçüm panelinde canlılık satırı çıkıyor;
  - MÖ 700 → bugün ölçümü hatasız.

Denetimlerin hepsi geçti: `typecheck`, `lint`, `test` ve `build`.

Bulunup düzeltilenler:

- **Haliç yolu bir yerde karaya değiyordu.** Yol yeniden çizildi; Haliç'te şerit dar (20 m).
- **Duman topakları gri taşa benziyordu.** Işıksız malzeme, küre normali, kenarda saydamlık. Dengeli ve Yüksek'te
  daha yuvarlak topak kullanılıyor (80 üçgen).
- **Uzaktan gemiler seçilmiyordu.** Dümen suyu eklendi.
- **İnsanlar seyrekti.** Oran artırıldı: Hafif'te evlerin %25'i, Dengeli'de %40'ı.
- **Çarkın kutusu yanlış eksende döndürülmüştü.** Düzeltildi.
- **Yıl kaydırıcısında her adımda baştan seçim yapılıyordu.** Artık yalnız dönem değişince ya da 30 yıldan büyük
  sıçramada.

### 8. Bilinen sınırlar ve kararlar

- **Gerçek telefonda denenmedi.** Kare hızı, pil ve ısınma gerçek cihazda ölçülmeli.
- **Gece pencere ışıkları Faz 10'a kaldı.** Şehirde henüz gece yok; ışıklar gece-gündüzle birlikte gelecek.
- **Ses eklenmedi.** Plan “isteğe bağlı, varsayılan kapalı” diyor. Kamu malı ve temiz bir şehir sesi kaydı bulmak ayrı
  bir araştırma; belgeselin fon müziğiyle de çakışır. Faz 15'te değerlendirilecek.
- **CC0 hareket kaydı yerine kodla yürüyüş.** Uzaktan bakılan 1,75 m'lik figürlerde kemikli hareket fark yaratmıyor,
  paket büyütüyordu. Bacak sallanması ve gövde salınımı gölgelendiricide; kalabalığın üç ayrıntı düzeyi yerine iki
  düzey var: yakın (figür) ve uzak (yok).
- **Kalyon yerine karaka biçimi.** Kitte zaten bir yelkenli vardı (Faz 4); kalyonun ayrı biçimi uzaktan seçilmiyor.
- **Figürler boyalı (K-60'tan bilinçli sapma).** Kural temsilî olanı alçı rengi ister. Figürler dönemin solgun
  renklerini taşıyor, alçıya %28 yaklaştırılmış: kaftanı ve fesi rengiyle ayırt etmek dönemi okutuyor. Kartları
  temsilî.
- **İnsanlar evin önünde gidip gelir.** Sokak ağı yok; bir sokaktan ötekine yürüyen kalabalık için yol verisi gerekir
  (1786 yolları ertelendi, Faz 5).
- **Sayılar maket için.** Gemi ve insan sayıları dönemin gerçek nüfusunu değil, sahnenin okunurluğunu izler; kartta
  yazıyor.

### 9. Sıradaki

Faz 10: gökyüzü ve ışık.

- Dönemin güneşi ve ayı, gece-gündüz, sis.
- Gerçek gök olayları, ör. 22 Mayıs 1453'teki ay tutulması.
- Gece pencere ışıkları burada gelecek.
