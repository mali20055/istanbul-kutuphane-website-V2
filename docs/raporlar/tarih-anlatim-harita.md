# Şehrin Hikâyesi: tarihçi anlatımı, okuma harfi, kapanış haritası ve akıcılık (15 Aralık 2026)

Kullanıcı dört şey istedi:
1. Anlatım “havada kalıyor”: gerçek bir tarihçi edasıyla, gerçek kaynaklardan, tutarlı ve anlaşılır cümleler.
2. Yazılar daha büyük ve okunaklı olsun (gerekirse başka bir yazı tipi); yazıların altında kaynak satırı olmasın.
3. Sunum bitince künye yerine etkileşimli bir İstanbul haritası (dönemlere göre) ya da daha güzel bir alan.
4. Sitenin ve bu sayfanın performansı: animasyonlar arasında takılmalar, “kasarak” gelen yazılar, ana sayfa açılışı.

Karar kaydı: DECISIONS **K-39**; açık soru **A-25** (Literata sitenin geri kalanına yayılsın mı). Yeni bağımlılık yok.

## 1. Anlatım ✅
**Ne değişti:** 76 perdenin metninin hepsi baştan yazıldı. Eski metinler kısa, kopuk ve çoğu zaman yüklemsizdi
(“413. Yaklaşık iki kilometre daha batıda…”). Yenileri bir tarihçi gibi kurulu:
- her perde **kim, ne zaman, nerede, neden ve sonuç** sorularını cevaplıyor;
- dönem geçişleri bağlanıyor (“Bu sırada…”, “Şehir büyüdükçe…”);
- rivayet ile belge ayrılıyor: rivayetler sahnede “Rivayet” işaretli ve “rivayete göre” diye anlatılıyor; Belisarius
  perdesinde efsane ile tarih yan yana (“**Efsane:** … **Tarih:** …”).

Ortalama 21 → 43 sözcük (toplam 1.593 → 3.263). İzleme kipindeki süre okuma hızına göre hesaplandığı için film
uzadı. Yeni perde: 1453'ün son saldırısı (`son-saldiri`).

Örnek (Kara surları):
> **Önce:** 413. Yaklaşık iki kilometre daha batıda, Marmara'dan Haliç'e 5,7 kilometrelik yeni bir sur: doksan altı
> kuleli iç sur, önünde dış sur ve hendek. Bu üç kat savunma 1453'e kadar hiç zorla aşılmadı.
>
> **Sonra:** Şehir büyüdükçe Konstantin'in suru dar geldi. Çocuk yaştaki II. Theodosius adına devleti yöneten vali
> Anthemios, iki kilometre kadar batıda yeni bir sur yaptırdı; 413'te tamamlanan sur, Marmara'dan Haliç'e 5,7
> kilometre boyunca uzanıyordu. Doksan altı kuleli iç surun önünde bir dış sur ve geniş bir hendek vardı. Bu üç
> katlı savunma hattı 1453'e kadar hiçbir ordu tarafından zorla aşılamadı.

**Kaynaklar:**
- Projenin 134 kaynaklı araştırma dosyası: `docs/arastirma/istanbul-tarihi.md`, K1–K134 (Herodotos, Polybios,
  Prokopios, Theophanes, Dukas, Sphrantzes, Kritovulos, Barbaro, Gyllius, Evliya Çelebi, Janin, Müller-Wiener vb.).
- Tarihler, sayılar ve yer bilgileri ayrıca Vikipedi'nin ilgili İngilizce ve Türkçe maddeleriyle karşılaştırıldı.
  Bunlar oturumda yerel bir derlemden okundu; Wikimedia otomatik istekleri sınırladığı için canlı sorgu yapılmadı.
- Çelişen bilgide araştırma dosyasının “[belgeli] / [geç kaynak] / [tek kaynak]” işareti esas alındı. Tartışmalı
  olanlar sahnede öyle söyleniyor (“söylenen”, “rivayete göre”).

**Kaynak satırları:** alıntıların altındaki pasaj numaraları kaldırıldı (“Herodotos, *Tarih* 4.87” yerine
“Herodotos, *Tarih*”); yalnız yazar, eser ve gerektiğinde yüzyıl kaldı. Kaynak listesi, harita verisi, müzik ve görsel künyeleri kapanıştaki açılır “Künye” bölümünde duruyor.

Senaryo dökümü yeniden üretildi: `docs/arastirma/tarih-senaryo.md`.

## 2. Yazı tipi ve boyut ✅
**Araştırma:** koyu, hareketli bir görüntünün üstünde uzun metin için Google Fonts'taki ekran serifleri tarandı
(Literata, Source Serif 4, Newsreader, Spectral, Alegreya); hepsinde Türkçe harfler (latin-ext) var.
- EB Garamond (mevcut) bir kitap harfi: x-yüksekliği küçük (0,41 em), ince kontrastlı çizgileri koyu zeminde zayıflıyor.
- **Literata** seçildi: TypeTogether'ın Google Play Kitaplar için, ekranda uzun okuma amacıyla çizdiği harf (OFL).
  x-yüksekliği 0,51 em, yani aynı puntoda EB Garamond'dan ~%24 iri. Sağlam çizgileri koyu zeminde net kalıyor ve
  sitenin Garamond diliyle çatışmıyor.

**Boylar** (`components/tarih/film.css`):

| Metin | Önce | Sonra |
|---|---|---|
| Anlatım, telefon | EB Garamond 18 px | Literata 17,5 px (görünür boy ~%20 büyük) |
| Anlatım, tablet (≥ 640) | EB Garamond 18 px | Literata 18,5 px |
| Anlatım, masaüstü (≥ 1024) | EB Garamond 19,5 px | Literata 19–21 px (ekranla büyür) |
| Satır aralığı | 1,55 | 1,56–1,6 |
| “Biliyor muydunuz?” kartı | EB Garamond 16 px | Literata 16 / 17 px |
| Alıntı, not | EB Garamond | Literata italik 16–17 px |

**Telefonda okunurluk:** uzun metin görüntünün üstüne geldiğinde, kartın arkasına yukarıdan aşağı koyulaşan bir
okuma örtüsü konuldu. Haritanın yazıları metinle çakışmıyor.

**Yük:**
- Optik boyut eksenli kesim 4 dosya, 404 KB'tı; eksensiz değişken kesim 192 KB.
- Literata önceden yüklenmiyor; sayfa açılınca tarayıcı boşta kaldığında indiriliyor. İlk anlatım perdesine
  gelindiğinde hazır oluyor.
- Açılışın giriş cümlesi, sayfanın en büyük öğesi olarak (LCP) zaten önceden yüklenen EB Garamond italikte kaldı.
- DESIGN.md §4'e not düşüldü; Literata yalnız `/tarih`'te. Sitenin geri kalanına yayılması açık soru A-25.

## 3. Kapanış: Şehrin haritası ✅
Künyenin yerinde artık **dört dönemli, etkileşimli bir İstanbul haritası** var:

| Dönem | Görünüm | Katmanlar | Yer |
|---|---|---|---|
| Byzantion (MÖ 7. yüzyıl – MS 330) | Tarihî yarımadanın ucu ve Kadıköy | akropol, Severus suru | 4 |
| Konstantinopolis (330–1453) | Surlarla çevrili şehir | eski kıyı, Konstantin ve Theodosius surları, Blakherna, deniz surları, yollar, Galata | 9 |
| Kostantiniyye (1453–1923) | Şehir, Galata, Eyüp | surlar, Galata, Galata Köprüsü, Tünel | 11 |
| İstanbul (1923'ten bugüne) | Şehir ve Boğaz | surlar, Boğaz köprüleri, Galata Köprüsü, Tünel | 6 |

- Bir dönem seçilince harita o dönemin görünümüne uçar ve yalnız o dönemin katmanları görünür.
- Bir yere (haritada ya da listede) dokununca harita oraya yaklaşır ve tarihçi notu açılır.
- “**Belgeselde izle**” o yerin anlatıldığı perdeye götürür; “Dönemin haritasına dön” geri getirir.
- Yer bilgileri yerel derlemde tek tek doğrulandı. Birkaç örnek:
  - Süleymaniye'de Sinan'ın payandaları;
  - Ayasofya'nın 1935'te müze, 24 Temmuz 2020'de yeniden cami oluşu;
  - Genç Osman'ın 1622'de Yedikule'de öldürülmesi;
  - Eyüp'te kılıç kuşanma;
  - Dolmabahçe koyunun 18. yüzyılda doldurulması;
  - Galata Köprüsü'nün 1845'ten 1994'teki beşinciye kadar yenilenmesi;
  - Prost planı (1936);
  - Canonica'nın Cumhuriyet Anıtı (8 Ağustos 1928).
- Belgeselin mevcut harita altlıkları ve ayrıntı karoları kullanıldı; yeni görsel yok.
- **Erişilebilirlik:**
  - dönem düğmeleri ve yer listesi `aria-pressed`, panel `aria-live`;
  - bütün hedefler ≥ 44 px;
  - telefonda kart haritanın altında, yer seçilince not başa gelir;
  - ekrana sığmayan etiketler kenardan içeri itilir.
- Künye “Künye: kaynaklar, harita verisi, müzik ve görseller” başlıklı açılır bölümde; ardından تمّت.

Birim testi (`tests/unit/tarih-atlas.test.ts`) her dönemde en az 4 yer olduğunu ve kimliklerin tekil olduğunu
denetliyor. Ayrıca:
- yerlerin dönem çerçevesinin içinde kaldığını;
- her yerin bağlandığı perdenin var olduğunu;
- notların tam cümle olduğunu.

Duman testi dönem değiştirir, listeden ve haritadan yer seçer, geri döner.

## 4. Akıcılık ✅
Takılmaların nedenleri ölçülerek bulundu. Hepsi “her karede bir şey çok pahalıydı” türünden:

**Ana sayfa açılışı ve sayfa başlıkları (kandil):**
- Işık, kalıtılan iki CSS değişkeni (`--lx/--ly`) canlandırılarak geziyordu. Bu, her karede açılışın bütün alt
  ağacının (harfler dahil) stilinin yeniden hesaplanması demekti; uçan harfler bu yüzden “kasarak” geliyordu.
- Artık ışık, `transform` ile kayan bir disk: yalnız ekran kartında taşınıyor. Fare izleme de aynı diski taşıyor.

**Bütün site (atmosfer katmanı ve çubuklar):**
- Arka plandaki kandil ışığı 9 saniyede bir “nefes alıyordu” (opaklık %85 → 100). Hemen üstündeki kâğıt lifi katmanı
  `overlay` karışımlı olduğundan, bu neredeyse görünmez hareket her karede bütün ekranın yeniden karıştırılmasını
  gerektiriyordu. Işık durağan oldu; ayrı kenar gölgesi aynı katmana alındı. Görüntü piksel piksel aynı: en büyük
  fark 4/255 renk düzeyi, piksellerin %0,02'sinde.
- Ana sayfa gravürünün 70 saniyelik yavaş kayması (%2 → %8 büyüme) kaldırıldı. Maskeli iki tam ekran katmanı her
  karede yeniden çizdiriyordu. Hareket kandilde kaldı.
- Arka plan bulanıklığı (`backdrop-blur`) şu çubuklardan kaldırıldı: üst çubuk, telefondaki üst başlık ve alt
  sekmeler, katalog süzgeç çubuğu, kitap formunun alt çubuğu, plan düzenleyici çubuğu.
  - Bu çubuklar zaten %95–97 opaktı; bulanıklık görünmüyordu ama kaydırmanın her karesinde yeniden hesaplanıyordu.
  - Telefonda iki çubuk vardı, yani kare başına iki bulanıklık.
  - Artık düz zemin. DESIGN.md §13 cam efektini zaten yasaklıyor.
  - İletişim kutularının ve arama penceresinin arka plan bulanıklığı kaldı: durağan, ve DESIGN.md §8.7 onu istiyor.

**`/tarih`:**
- 125 ayrı ScrollTrigger (her biri açılışta ve yazı tipi gelince yeniden ölçüm yaptırıyordu) yerine tek bir
  IntersectionObserver.
- Başlık harfleri yalnız CSS ile, bulanıklık filtresi olmadan geliyor; harfler sunucuda bölünmüş.
- Perdelerde `content-visibility`: ekran dışı perdeler çizilmiyor. Perdeler aşamalı olarak çiziliyor; GSAP
  eklentileri gerektiğinde yükleniyor.
- Sayfa sunucuda çiziliyor (`app/(film)`). Açılışın arka planı da ilk boyamada geliyor; önceden JavaScript
  bekleniyordu.
- **Uzak atlamalar** (bölüm listesi, “Belgeselde izle”, adres çubuğundan perde): görünmeyen perdeler ilk kez
  çizilince boyları değişiyor, sayfa bir perde yanlış yere iniyordu. Artık birkaç kare boyunca hedefe yeniden
  oturuluyor. Kullanıcı kaydırırsa ya da tuşa basarsa bırakılıyor.
- **İzleme kipinde telefonda uzun perde:** ekrana sığmayan perdenin alt kısmı (çoğunlukla “Biliyor muydunuz?”
  kartı) çubuğun altında kalıyordu. Artık okuma süresinin ortasında oraya yavaşça iniliyor.

**Uygulama kabuğu:** arama penceresi ve bildirim şeritleri ilk boyamadan sonra geliyor. Katalog verisi ancak bir
ekran isteyince yükleniyor.

### Ölçümler
Kare hızı (`requestAnimationFrame` aralıkları), başsız Chromium, üretim derlemesi:

| Sayfa | Ekran | Önce | Sonra |
|---|---|---|---|
| Ana sayfa (açılış sonrası) | 1440 | 17–18 kare/sn (ortanca kare 50 ms) | 56–60 kare/sn (ortanca 16,7 ms) |
| Katalog | 1440 | 27–31 kare/sn | 60 (hiç > 25 ms kare yok) |
| Kâtip, Kütüphane | 1440 | – | 60 |
| `/tarih` | 1440 | – | 60 |
| Ana sayfa | 390, işlemci 4× yavaş | – | 60 (%99'u 16,8 ms altında) |
| `/tarih` | 390, işlemci 4× yavaş | – | 60 |

Bu kapta ekran kartı yok; bileşim yazılımla yapılıyor. Bu yüzden mutlak sayılar gerçek cihazdan kötü, ama oran
aynı yönde: her karede yeniden bileşen tam ekran katman sayısı azaldı.

Lighthouse, telefon, `devtools` kısıtlaması, yerel `next start`:

| `/tarih` | Tur başında | Şimdi |
|---|---|---|
| Speed Index | 6,6–7,2 sn | **4,3–4,5 sn** |
| CLS | 0,006–0,025 | **0,001** |
| FCP | 2,9–3,0 sn | 2,5–3,0 sn |
| LCP | 3,4 sn | 2,9–4,2 sn (iki kümeli, aşağıya bakın) |
| TBT | 490–690 ms | 390–720 ms |
| Puan | 0,63–0,68 | 0,61–0,80 |

**Dürüst not:**
- Yerel sunucu HTTP/1.1 ile 6 bağlantı açıyor. Kök düzen 14 yazı tipi dosyasını (~500 KB) önceden yüklüyor; CSS ve
  açılış cümlesinin yazı tipi bu kuyrukta bekliyor.
- LCP, o dosyanın hangi sırada geldiğine göre ya ~3,0 ya ~4,2 sn çıkıyor. Arka plan görseli engellenerek
  denendi; sonuç değişmedi.
- Vercel'de HTTP/2 ile istekler paralel gittiği için bu kuyruk büyük ölçüde kalkar. Gerçek alan ölçümü için
  canlıda Vercel Speed Insights'a bakılmalı.

## Kalanlar ve öneriler
- **Ana sayfa Lighthouse LCP'si 12 sn:**
  - `(app)` grubu yalnız istemcide çiziliyor ve en büyük öğe açılış töreninin sonunda beliriyor.
  - Bu bir takılma değil, ölçüm biçimi: tören akıcı (yukarıdaki tablo).
  - Puanı yükseltmenin yolu ana sayfanın sunucuda çizilmesi; bu yapısal bir iş, ayrı bir tur olarak öneriliyor.
- **Yazı tipi ön yüklemeleri:**
  - 14 dosya, ~500 KB. Türkçe harfler (ş, ğ, İ) latin-ext dosyasında olduğu için kesilmesi sayfada harf
    titremesine yol açar.
  - Bunun yerine aileler azaltılabilir (ör. Alegreya Sans'ın 3 durağan ağırlığı tek değişken dosyaya iner).
  - Karar ve deneme ayrı bir turda.
- **A-25:** Literata kitap açıklamalarına ve Kâtip cevaplarına da yayılsın mı?

## Denetimler
- typecheck ✓ · lint ✓ · test **238 ✓** (25 atlandı: emülatör ya da gerçek fixture bekleyenler) · build ✓ ·
  e2e **10/10 ✓** (390 + 1440). Tarih duman testi şunları kapsıyor:
  - kapanış haritası;
  - dönem değişimi;
  - listeden ve haritadan yer seçimi;
  - 44 px hedefler;
  - geri dönüş.
- **Ekran ekran:**
  - 1440 ve 390'da açılış (ilk karede arka plan var, sıçrama yok);
  - en uzun iki perde (Belisarius, Hisarlar);
  - izleme kipinde telefonda uzun perdenin kartı;
  - kapanış haritasında dört dönem, yer seçimi ve “Belgeselde izle”;
  - atmosfer katmanı önce/sonra piksel karşılaştırması (koyu + açık tema, 1440 + 390);
  - üst ve alt çubuklar.
- Konsol hatası yok. Hareket azaltılmışsa yeni animasyonlar kapalı; izleme kipindeki kaydırma anında yapılıyor.
- **Gerçek telefonda ve Safari'de denenmedi.** Özellikle şunlara orada bakılmalı:
  - haritada parmakla yer seçme;
  - izleme kipindeki yavaş kaydırma;
  - Literata'nın ilk anlatım perdesinde hazır olması.
