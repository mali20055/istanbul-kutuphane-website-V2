# Şehrin Hikâyesi: senaryo

`/tarih` sayfasının senaryosu. **Bu dosya üretilir**: kaynağı `lib/tarih/film.ts`; değiştirmek için oradaki metni
düzeltip `node --experimental-strip-types scripts/tarih/senaryo.mjs` çalıştırın. Her bilginin dayanağı
`docs/arastirma/istanbul-tarihi.md` dosyasında (bölüm numaraları §, kaynaklar K).

## Kurgu

- **Biçim**: belgesel. Açılış, on yedi bölüm, kapanış. Her bölüm bir künyeyle açılır: bölüm numarası, dönemin adı,
  tarih aralığı ve **şehrin o dönemdeki adı**. Ardından birkaç “an” gelir; her anın bir sahnesi ve kısa bir metni var.
- **Sahne**: ekranın tamamı karanlık bir sinema salonu. Üstünde sırayla harita, görsel, video, silüet ya da çizim.
  Metin masaüstünde solda, telefonda altta, sahnenin üstünde okunur.
- **Tek harita**: bütün sayfa boyunca aynı harita (gerçek yükselti verisinden kabartma) yaşar; kamera bölümler arasında
  kayar ve yakınlaşır, her bölüm ona bir çizgi ekler (araştırma §20, §25). Böylece izleyen kişi aynı şehri, katman
  katman görür.
- **Geçişler**: aynı türden iki sahne arasında kamera hareketi (harita → harita), farklı türler arasında yavaş bir
  karartma ve aydınlanma; bölüm künyesinde başlık harf harf belirir. Uzak bir bölüme atlarken ekran tek bir yumuşak
  kesmeyle değişir (View Transitions).
- **İzleme modu**: “İzle” düğmesi sunumu kendi kendine oynatır; her an metninin uzunluğuna göre (dakikada ~180 sözcük
  okuma hızıyla) ekranda kalır. Duraklat, devam et, önceki/sonraki, hız (0,75×, 1×, 1,25×, 1,5×), tam ekran.
  Klavye: boşluk, ← →, F, Esc. Telefonda sola/sağa kaydırma önceki/sonraki an.
- **Elle kaydırma**: her an bir ekran yüksekliğinde; normal kaydırma sahneleri sırayla değiştirir.
- **Hareketi azalt**: kamera hareketleri, Ken Burns, çizim ve harf animasyonları kapanır; sahneler yumuşak geçişle
  değişir, videolar oynamaz (afişleri durur).
- **Videolar**: `ucus` (açılış: Karadeniz ağzından yarımadaya, sonu haritanın ilk karesi), `bogaz` (Dareios:
  Boğaz’ın en dar yerine iniş), `gemiler` (1453: şematik güzergâh boyunca kabartma üstünde uçuş), `lorichs`
  (1559 panoramasında yavaş yolculuk). Hepsi gerçek veriden ya da kamu malı eserden üretildi; yapay zekâyla tarihî
  görüntü üretilmedi (araştırma §26).
- **Kartlar**: “Biliyor muydunuz?” kartları yalnız belgeli ya da açıkça etiketlenmiş bilgiden (araştırma §19).
- **Etiketler**: _[rivayet]_, _[tartışmalı]_, _[geç kaynak]_, _[hesap]_, _[şematik]_, _[tek kaynak]_ sayfada da görünür.

## Açılış

**1. acilis** · Açılış künyesi: başlık, “İzle” düğmesi; arkada uçuş videosunun ilk karesi

**2. epigraf** · Karanlık; Herodotos’un cümlesi harf harf belirir

> ὡς μήτε τὰ γενόμενα ἐξ ἀνθρώπων τῷ χρόνῳ ἐξίτηλα γένηται  
> “…insanların yaptıkları zamanla silinip gitmesin, büyük ve şaşılası işler ünsüz kalmasın diye…”  
> — Herodotos, *Tarih* 1.0 · MÖ 5. yüzyıl

Herodotos kitabına *historíē*, “araştırma” dedi; “tarih” sözcüğü Batı dillerine buradan geçti. Boğaz’a kurulan ilk köprüyü bize anlatan da aynı kitap.

**3. ucus** · Video: **ucus**

Karadeniz’den Marmara’ya otuz bir kilometrelik bir su yolu. En dar yerinde iki kıyı arası yedi yüz metre kadar.

**4. sahne** · Harita **yarimada** (7.8×5.6 km)

Güneyde, üç yanı suyla çevrili bir burun. Kuzeyinde Haliç, doğusunda Boğaz, güneyinde Marmara. Batısı kara: bu şehrin bütün surları o tek kara yüzünü kapatmak için yapılacak.

> **Biliyor muydunuz?** Byzantion’un ilk serveti balıktı. Strabon’a göre palamut sürüleri Kalkhedon kıyısındaki beyaz bir kayadan korkup karşıya döner; akıntı onları Haliç’e sürer, orada elle bile tutulurlardı. _(Strabon, *Geographika* 7.6.2)_

## I. Tarih öncesi · ~250.000 yıl önce – MÖ ~1000

**Şehrin adı:** adı yok (Plinius’a göre burunda bir yer: Lygos)

**1. yarimburgaz** · Görsel **yarimburgaz** (Ken Burns: in) · _[tartışmalı]_

İstanbul ilindeki en eski insan izi Küçükçekmece Gölü’nün kuzeyinde, Yarımburgaz Mağarası’nda: çakmaktaşı aletler ve beş binden fazla mağara ayısı kemiği. Yaşı, aşağı yukarı 250.000 ile 180.000 yıl arası.

> **Biliyor muydunuz?** Yarımburgaz Mağarası 1971’de *Ali Baba ve Kırk Haramiler* filminin hazine mağarası oldu. Sonraki bir dizi çekiminde mağaradaki Bizans freskleri kazındı. _(Araştırma §1 [K10])_

**2. yenikapi-koy** · Harita **yenikapi** (4.6×3.3 km) · katmanlar: eskikiyi · çizilerek gelir: eskikiyi · işaretler: Yenikapı

Yenikapı’da, bugünkü deniz seviyesinin altında, sekiz bin yılı aşkın bir köy: ahşap kulübeler, cenin gibi kıvrılmış gömüler. Altın çizgi Bizans çağının kıyısı: bugün dolgu ve kara.

**3. ayak-izleri** · Görsel **ayakizleri** (Ken Burns: yukari)

Kil üzerinde yüzlerce ayak izi. Onları bulan bir arkeoloji projesi değil, bir raylı sistem inşaatıydı: Marmaray ve metro kazısı (2004–2013).

> **Biliyor muydunuz?** İstanbul’un sekiz bin yılı aşkın geçmişi bir metro kazısında çıktı. Aynı kazı otuzdan fazla Bizans gemisini de buldu; proje dört yıl gecikti. _(Araştırma §1, §17 [K11][K12])_

**4. fikirtepe** · Harita **kalkhedon** (6.8×5.0 km) · katmanlar: eskikiyi · işaretler: Yenikapı, Fikirtepe

Karşı yakada, Kadıköy’de Fikirtepe: yarı toprağa gömülü yuvarlak kulübeler. Koyun, keçi, domuz, sığır besleyip yunus ve on üç tür balık avlayan küçük bir topluluk. Ölülerini evlerin tabanının altına gömerlerdi.

**5. lygos** · Harita **akropol** (1.9×1.5 km) · işaretler: Lygos? · _[tek kaynak]_

> “Byzantium, özgür bir devlet; eskiden Lygos denirdi.”  
> — Yaşlı Plinius, *Naturalis Historia* 4.46

Burnun bilinen ilk adı tek bir cümlede yaşıyor. Lygos’u anan başka antik yazar yok; ne demek olduğu, kimlerin yaşadığı bilinmiyor.

## II. Byzantion · MÖ ~667 – MÖ 513

**Şehrin adı:** Βυζάντιον · Byzantion  
**Yönetenler:** Kurucu Byzas (efsane)

**1. kalkhedon** · Harita **kalkhedon** (6.8×5.0 km) · işaretler: Kalkhedon, Byzantion

Önce karşı yaka kuruldu: Megaralı göçmenler MÖ ~685’te Kalkhedon’u, bugünkü Kadıköy’ü kurdu. Herodotos’a göre on yedi yıl sonra başka bir grup bu burna yerleşti: Byzantion.

**2. akropol** · Harita **akropol** (1.9×1.5 km) · katmanlar: akropol · çizilerek gelir: akropol · işaretler: Milion · _[geç kaynak]_

Akropol bugünkü Topkapı Sarayı’nın tepesindeydi. Sonraki bir anlatıya göre yirmi yedi kuleli küçük bir surla çevriliydi. Kapılarından biri, ileride imparatorluğun bütün yollarının ölçüleceği Milion’un yerindeydi.

**3. korler** · Harita **kalkhedon** (6.8×5.0 km) · katmanlar: akropol · işaretler: Kalkhedon, Byzantion · _[rivayet]_

Rivayete göre kurucu Byzas, Delfi kâhinine danıştı; kâhin “körlerin karşısına kur” dedi. Söz aslında bir Pers komutanına ait: Megabazos, bu eşsiz burnu görmeyip karşıya yerleşen Kalkhedonluların kör olması gerektiğini söyler.

> **Biliyor muydunuz?** Bizanslılar kendilerine “Romalı” derdi. Devlete “Bizans” adını 1555’te Alman tarihçi Hieronymus Wolf verdi; imparatorluk yıkılalı bir asır olmuştu. _(Araştırma §2 [K3][K4])_

**4. sikke** · Görsel **sikke** (Ken Burns: in)

Sikkelerinde yunus üstünde bir boğa. Boğa, Boğaz’ı yüzerek geçen Io’ya ve “öküz geçidi” demek olan Bosporos adına; yunus denize ve balığa gönderme sayılır.

## III. Pers köprüsü · MÖ 513 – MÖ 478

**Şehrin adı:** Byzantion (Pers egemenliğinde)  
**Yönetenler:** I. Dareios (MÖ 522–486) · Megabazos · Otanes

**1. dareios** · Video: **bogaz**

MÖ 513. Pers kralı I. Dareios, Karadeniz’in kuzeyindeki İskitlere yürüyor. Asya’dan Avrupa’ya geçmesi gereken bir ordu, önünde bir su.

**2. orta-nokta** · Harita **herodot** (13.0×20.5 km) · katmanlar: herodot · çizilerek gelir: herodot · işaretler: Byzantion, Hieron, Yarı yol · _[hesap]_

> “…hesabım doğruysa, Byzantion ile Karadeniz ağzındaki tapınağın tam ortasında.”  
> — Herodotos, *Tarih* 4.87

Su yolu boyunca ölçünce yarı yol, Boğaz’ın en dar geçidinin bir buçuk kilometre kadar kuzeyine düşer. Polybios daha kesin konuşur: köprü en dar yerde, bugünkü Rumelihisarı’nın burnunda kurulmuştu.

**3. gemi-koprusu** · Harita **dar** (2.6×2.2 km) · katmanlar: gemikoprusu · çizilerek gelir: gemikoprusu · _[şematik]_

Köprüyü Samoslu mühendis Mandrokles kurdu: yan yana bağlanmış gemilerin üstüne döşenmiş bir yol. Uzunluğu yazılı değil; bu geçit bugün yedi yüz metre kadar.

> **Biliyor muydunuz?** Boğaz’ı köprüleyen bilinen ilk hükümdar bir Pers kralıydı. Herodotos’a göre ordusu 700.000 kişi, donanması 600 gemiydi; modern tarihçiler bu rakamları abartılı bulur. _(Herodotos 4.87–88)_

**4. dareios-resim** · Görsel **darius** (Ken Burns: sag)

Dareios kıyıya iki beyaz mermer taş diktirdi; birine Asur, öbürüne Yunan harfleriyle ordusundaki bütün kavimleri yazdırdı. Taşlar sonra Byzantion’a taşınıp bir sunakta kullanıldı.

_Görsel notu: Dareios’un ordusu köprüde: 1850’de yayımlanmış bir kitap için hayal edilmiş sahne._

**5. mandrokles** · Harita **dar** (2.6×2.2 km) · katmanlar: gemikoprusu · işaretler: Rumelihisarı, Anadoluhisarı

> “Balıklı Bosporos’u köprüleyen Mandrokles, Hera’ya gemi köprüsünün anısını adadı; Kral Dareios’un dileğini yerine getirip kendine taç, Samoslulara şan kazandı.”  
> — Mandrokles’in adak resminin yazıtı, Herodotos 4.88

Köprünün sonu yazılı değil. Dareios dönüşte buradan değil, Çanakkale’den geçti.

**6. yilan** · Görsel **yilan1574** (Ken Burns: yukari)

Otuz dört yıl sonra Persler Yunanistan’da, Plataia’da yenildi. Ganimetle Delfi’ye üç başlı bronz bir yılan adandı. Sekiz yüz yıl sonra Konstantin onu bu şehre getirecek; bugün Sultanahmet’te duruyor.

_Görsel notu: Yılanlı Sütun, başları henüz yerindeyken: 1574’te bir Alman ressamın çizimi._

> **Biliyor muydunuz?** Yılanlı Sütun’un gövdesinde Perslere karşı savaşan otuz bir Yunan şehrinin adı yazılı. _(Herodotos 9.81; Thukydides 1.132)_

## IV. Boğaz’ın bekçisi · MÖ 478 – MS ~70

**Şehrin adı:** Byzantion  
**Yönetenler:** Pausanias (MÖ 478) · Atina ve Sparta · II. Philippos kuşatması (MÖ 340–339)

**1. bugday** · Harita **bogaz** (15.0×24.0 km) · işaretler: Byzantion, Khrysopolis, Hieron

MÖ 478’de Spartalı Pausanias şehri Perslerden aldı. Sonra Atina ile Sparta arasında el değiştirdi: Atina’nın buğdayı Karadeniz’den, yani bu sudan geçiyordu.

**2. hekate** · Harita **yarimada** (7.8×5.6 km) · katmanlar: akropol · işaretler: Byzantion · ışık: gece · _[geç kaynak]_

MÖ 340. Makedonyalı II. Philippos karanlık, yağmurlu bir gecede surlara yanaşırken gökte bir ışık belirdi, baskın fark edildi. Şehir, ışığı getiren Hekate’ye bir heykel dikti.

**3. gecis-parasi** · Harita **bogaz** (15.0×24.0 km) · işaretler: Byzantion, Khrysopolis

Boğaz’dan geçiş parası en az 2.400 yaşında: Atinalılar MÖ 410’da Khrysopolis’te Karadeniz’den çıkan gemilerden onda bir aldı. MÖ 220’de Byzantion da vergi koyunca “denizlerin efendisi” Rodos savaş açtı; Byzantion geri adım attı.

> **Biliyor muydunuz?** Polybios, Byzantionluların hâlini Tantalos’un azabına benzetti: tarlayı ekip en güzel ürünü aldıkları anda Trakyalılar inip ya yakar ya götürürdü. _(Polybios 4.45)_

## V. Roma’nın taşra şehri · MS ~70 – 324

**Şehrin adı:** Byzantium (kısa bir süre Augusta Antonina)  
**Yönetenler:** Septimius Severus (193–211) · Caracalla · Licinius (308–324)

**1. severus-kusatma** · Harita **severus** (2.7×2.1 km) · katmanlar: akropol · ışık: yangin

193. Şehir imparatorluk kavgasında yanlış adayı tuttu. Septimius Severus’un orduları üç yıl kuşattı. Çağın tarihçisi Cassius Dio’ya göre taşları bitince surlardan bronz heykel fırlattılar.

**2. severus-sur** · Harita **severus** (2.7×2.1 km) · katmanlar: severus · çizilerek gelir: severus · işaretler: Hipodrom · _[şematik]_

Ceza ağırdı: surlar yıkıldı, şehir bir köye indirildi. Sonra Severus fikrini değiştirip yeniden kurdu: Hipodrom, Zeuksippos Hamamları, revaklı bir cadde ve 300–400 metre batıda yeni bir sur.

**3. augusta** · Harita **severus** (2.7×2.1 km) · katmanlar: severus · işaretler: Hipodrom

Şehre oğlunun adını verdi: *Augusta Antonina*. Ad, ikisinden sonra unutuldu.

**4. khrysopolis** · Harita **sehir** (11.5×8.2 km) · katmanlar: severus · işaretler: Khrysopolis, Byzantion

18 Eylül 324. Konstantin, rakibi Licinius’u karşı kıyıda, Khrysopolis’te (Üsküdar) yendi. Roma dünyasının tek hâkimi artık bu burnu seyrediyordu.

## VI. Yeni Roma · 324 – 395

**Şehrin adı:** Nova Roma → Konstantinopolis  
**Yönetenler:** I. Konstantin (324–337) · II. Constantius · Valens · I. Theodosius (379–395)

**1. mizrak** · Harita **konstantin** (6.0×4.3 km) · katmanlar: severus, konstantin · çizilerek gelir: konstantin · _[rivayet]_

Rivayete göre Konstantin mızrağıyla yürüyerek yeni sınırı çizdi. “Neden bu kadar ileri?” diyenlere: “Önümde yürüyen durana kadar.” Sur, eskisinin yaklaşık 2,8 kilometre batısına kuruldu.

**2. acilis330** · Görsel **mozaik** (Ken Burns: in)

11 Mayıs 330: açılış. Resmî adı *Nova Roma*, “Yeni Roma”. Halk ise başka bir ad kullandı: *Konstantinopolis*, Konstantin’in şehri.

_Görsel notu: Konstantin şehri, Justinianus Ayasofya’yı Meryem’e sunar: Ayasofya’nın güneybatı girişindeki 10. yüzyıl mozaiği._

**3. anitlar** · Harita **severus** (2.7×2.1 km) · katmanlar: konstantin, yollar · çizilerek gelir: yollar · işaretler: Konstantin Sütunu, Milion, Hipodrom, Ayasofya

Porfir bir sütun ve tepesinde Konstantin’in heykeli (bugün Çemberlitaş); bütün yolların sıfır noktası Milion; ana cadde Mese; ve büyütülmüş Hipodrom.

**4. hipodrom** · Hipodrom planı: pist, spina, Dikilitaş, Yılanlı Sütun, Örme Dikilitaş

Yaklaşık 450 metre uzunluğunda bir yarış pisti. Ortasına dünyanın dört yanından anıtlar geldi: Delfi’den Yılanlı Sütun, 390’da Karnak’tan bir firavun dikilitaşı.

> **Biliyor muydunuz?** Sultanahmet’teki Dikilitaş şehrin kendisinden yaklaşık 800 yıl daha yaşlı: III. Thutmose onu MÖ ~1450’de Karnak’ta diktirmişti. _(Araştırma §6 [K36])_

**5. dikilitas** · Görsel **dikilitas** (Ken Burns: sol)

395’te imparatorluk ikiye bölündü; Konstantinopolis Doğu’nun başkenti oldu.

_Görsel notu: Dikilitaş’ın kaidesi: imparator locasında I. Theodosius._

> **Biliyor muydunuz?** Fener Rum Patriği’nin resmî unvanında bugün de “Yeni Roma” geçer; şehir 381 İstanbul Konsili’nde de bu adla anılır. _(Araştırma §6 [K3])_

## VII. Surlar ve kubbe · 395 – 565

**Şehrin adı:** Konstantinopolis (halk dilinde ἡ Πόλις, “Şehir”)  
**Yönetenler:** II. Theodosius (408–450) · I. Justinianus (527–565) ve Theodora

**1. kara-surlari** · Harita **yarimada** (7.8×5.6 km) · katmanlar: konstantin, theodosius, blakherna, denizsurlari · çizilerek gelir: theodosius, blakherna, denizsurlari · işaretler: Altınkapı, Blakherna

413. Yaklaşık iki kilometre daha batıda, Marmara’dan Haliç’e 5,7 kilometrelik yeni bir sur: doksan altı kuleli iç sur, önünde dış sur ve hendek. Bu üç kat savunma 1453’e kadar hiç zorla aşılmadı.

**2. surlar-bugun** · Görsel **surlar** (Ken Burns: sag)

447’de deprem surları yıktığında Attila yaklaşıyordu. Hipodrom’un iki yarış tarafı, Maviler ve Yeşiller, onarıma on altı bin kişi verdi; surlar altmış günde ayağa kalktı. Dış surun bu sırada eklendiği düşünülür.

> **Biliyor muydunuz?** San Francisco’nun Golden Gate’i adını Haliç’ten alır: Frémont 1846’da boğaza, Bizans limanına Altın Boynuz denmesiyle aynı gerekçeyle Altın Kapı dedi. _(Araştırma §7 [K113])_

**3. nika** · Harita **severus** (2.7×2.1 km) · katmanlar: konstantin, yollar · işaretler: Hipodrom, Ayasofya · ışık: yangin

Ocak 532. Hipodrom’da Maviler ve Yeşiller birleşip “Nika!”, “Yen!” diye bağırdı. Şehrin merkezi yandı; Ayasofya da. Prokopios’a göre isyan otuz bin ölüyle bastırıldı.

**4. ayasofya** · Ayasofya kesiti çizilir: kemerler → pandantifler → 40 pencere → kubbe

Beş yıl sonra, 27 Aralık 537: yeni Ayasofya. Mimarları Trallesli Anthemios ve Miletli İsidoros. Önce dört büyük kemer, sonra pandantifler, sonra kırk pencereli halka, en son kubbe: yerden 55,6 metre.

**5. ayasofya-ic** · Görsel **fossati_ic** (Ken Burns: yukari) · _[rivayet]_

Işık pencerelerin arasından girince kubbe asılı görünür. Kubbesi bin yılı aşkın bir süre dünyanın en büyük pandantifli kubbesi kaldı. Justinianus’un “Süleyman, seni geçtim!” dediği ise 9. yüzyıl civarı bir efsane metninde.

_Görsel notu: Ayasofya’nın içi, Fossati’nin 1852 litografisinde._

**6. belisarius** · Görsel **belisariuskule** (Ken Burns: in) · _[rivayet]_

**Efsane:** Justinianus’un komutanı Belisarius kör edilip “Belisarius’a bir obolos verin” diye dilendi; Yenikapı açığındaki kule de onun adını taşır.  
**Tarih:** Belisarius 562’de yargılandı, 563’te affedildi, 565’te öldü. Körlük hikâyesi yüzyıllar sonra çıkar. Kuleyi ona bağlayan çağdaş bir kaynak yok; Piri Reis’in haritasında adı *Kule-i Hamza*.

_Görsel notu: Nicolas de Fer, 1696: solda, Marmara kıyısının önünde denizde “Tour de Belisaire”._

## VIII. Kuşatmalar çağı · 565 – 1081

**Şehrin adı:** Konstantinopolis (uzaktan Mikligarðr, Tsarigrad, Fulin)  
**Yönetenler:** Herakleios (610–641) · III. Leon (717–741) · II. Basileios (976–1025)

**1. ordular** · Harita **sehir** (11.5×8.2 km) · katmanlar: theodosius, blakherna, denizsurlari, ordular · çizilerek gelir: ordular · _[şematik]_

Dört yüz yıl boyunca neredeyse her kuşak bir kuşatma gördü: 626’da Avarlar ve Persler, 674–678 ve 717–718’de Araplar, sonra Bulgarlar ve Ruslar. Kara surları hiç aşılmadı.

**2. rum-atesi** · Görsel **rumatesi** (Ken Burns: in)

Silahın adı Rum ateşi: suda sönmeyen, sıvı bir yangın. Arap donanmaları onunla yakıldı.

_Görsel notu: Rum ateşi, 12. yüzyıl Madrid Skylitzes yazmasında._

> **Biliyor muydunuz?** Rum ateşinin formülü bugün bilinmiyor: devlet sırrıydı ve sırrıyla birlikte kayboldu. _(Araştırma §8 [K49])_

**3. uzak-adlar** · Adlar sahnesi: **disaridan**

Uzaktan herkes başka bir ad verdi. İskandinavlar *Mikligarðr*, “Büyük Kale”. Slavlar *Tsarigrad*, “İmparatorun şehri”. Araplar *Qusṭanṭīniyya*. Çin kayıtları *Fulin*.

**4. runler** · Görsel **runler** (Ken Burns: in)

Ayasofya’nın üst galerisinde mermere kazınmış bir run yazısı; okunabilen parça “…ftan”, yani Halfdan. Muhtemelen imparatorun İskandinav muhafızlarından, Vareglerden biri.

> **Biliyor muydunuz?** Anlatılara göre Magnaura’daki tahtın yanında mekanik aslanlar kükrer, kuşlar öterdi. 949’da gelen elçi Liutprand böyle bir taht anlatır. _(Araştırma §8 [K59])_

## IX. 1204 · 1081 – 1261

**Şehrin adı:** Konstantinopolis (Latinler için Constantinopolis)  
**Yönetenler:** I. Aleksios Komnenos (1081–1118) · Latin imparatorları (1204–1261) · VIII. Mikhail Palaiologos

**1. mahalleler** · Harita **halic** (4.8×3.4 km) · katmanlar: theodosius, denizsurlari · işaretler: İtalyan mahalleleri

Haliç kıyısında Venedik, Pisa, Amalfi ve Ceneviz tüccarlarının mahalleleri. 12. yüzyılın sonunda yaklaşık 400.000 kişinin 60.000–80.000’i yabancıydı. 1182’de öfke kanlı bir ayaklanmaya döndü.

**2. haclilar** · Görsel **delacroix** (Ken Burns: in)

12 Nisan 1204. Kudüs’e gitmesi gereken Dördüncü Haçlı ordusu, Venedik gemilerinden Haliç surlarına tırmandı. Üç gün yağma.

_Görsel notu: Delacroix, *Haçlıların Konstantinopolis’e girişi*, 1840: olaydan altı yüz yıl sonra yapılmış romantik bir tablo._

**3. atlar** · Harita **severus** (2.7×2.1 km) · katmanlar: denizsurlari, yollar · işaretler: Hipodrom, Ayasofya · ışık: yangin

Hipodrom’un dört yaldızlı at heykeli Venedik’e götürüldü; bugün San Marco’da. Seferin başındaki yaşlı ve kör Doç Enrico Dandolo şehirde öldü ve Ayasofya’ya gömüldü.

> **Biliyor muydunuz?** San Marco’nun “bronz” denen atları aslında en az %96,67 bakır. _(Araştırma §9 [K66])_

**4. altinkapi** · Harita **yarimada** (7.8×5.6 km) · katmanlar: theodosius, blakherna, denizsurlari · işaretler: Altınkapı

1261. İznik’ten gelen bir general şehri neredeyse rastlantıyla geri aldı. 15 Ağustos’ta VIII. Mikhail Palaiologos Altınkapı’dan girdi: kapının son zafer girişi.

## X. Galata ve iki hisar · 1261 – 1453

**Şehrin adı:** Konstantinopolis (Türkler için artık İstanbul)  
**Yönetenler:** Palaiologoslar · Yıldırım Bayezid (1389–1402) · II. Mehmed

**1. ceneviz** · Harita **halic** (4.8×3.4 km) · katmanlar: theodosius, blakherna, denizsurlari, galata · çizilerek gelir: galata · işaretler: Galata Kulesi

Haliç’in karşısına Cenevizliler yerleşti ve kendi surlarını yaptı. 1348’de bir kule yükseldi; adı “Kutsal Haç Kulesi”, bugünkü Galata Kulesi.

**2. deesis** · Görsel **deesis** (Ken Burns: in)

Surların içi boşalıyordu: bağlar, bostanlar, köy gibi mahalleler. 1347’de Kara Ölüm. Ama sanat son bir kez parladı.

_Görsel notu: Deesis mozaiği, Ayasofya, 1261’den sonra._

**3. hisarlar** · Harita **dar** (2.6×2.2 km) · işaretler: Anadoluhisarı, Rumelihisarı

Osmanlılar yaklaşıyordu. Yıldırım Bayezid Asya yakasına Anadoluhisarı’nı yaptırdı. 1452’de II. Mehmed karşısına Rumelihisarı’nı dikti: Boğaz’ın en dar yeri, Dareios’un geçtiği yer.

> **Biliyor muydunuz?** Rumelihisarı bir yıl dolmadan yükseldi: 1452 baharında başlandı, aynı yıl bitti. Üç büyük kulesini üç paşa yaptırdı. _(Araştırma §10 [K16])_

**4. stin-poli** · Harita **yarimada** (7.8×5.6 km) · katmanlar: theodosius, blakherna, denizsurlari, galata

> στην Πόλι  
> “stin Poli”: Şehre, Şehir’de  
> — Rumların gündelik sözü

Türkler şehre artık İstanbul diyordu. Ad, Rumların şehirden söz ederken kullandığı sözden geliyordu. 1403’te Kastilyalı elçi Clavijo yazar: Rumlar buraya *Escomboli* der.

## XI. Elli üç gün · 6 Nisan – 29 Mayıs 1453

**Şehrin adı:** Konstantinopolis  
**Yönetenler:** XI. Konstantinos Palaiologos (1449–1453) · II. Mehmed (1451–1481)

**1. zincir** · Harita **halic** (4.8×3.4 km) · katmanlar: theodosius, blakherna, denizsurlari, galata, zincir · çizilerek gelir: zincir

6 Nisan 1453. Haliç’in ağzına zincir gerildi. Surların ardında Sphrantzes’in saydığı 4.773 Rum ve 200 yabancı; karşılarında on binlerce asker ve Orban’ın dev topu.

> **Biliyor muydunuz?** Zincirin parçaları bugün İstanbul Arkeoloji Müzeleri’nde ve Rumeli Hisarı’nın bahçesinde. _(Araştırma §11 [K5][K16])_

**2. top-atesi** · Görsel **tavernier** (Ken Burns: sol)

En ağır ateş Lykos vadisine, surların en zayıf yerine. 20 Nisan’da dört gemi Osmanlı donanmasını yarıp zincirin ardına geçti.

_Görsel notu: Kuşatma, Jean Le Tavernier’nin 1455’ten sonra yaptığı minyatürde._

**3. gemiler-karadan** · Video: **gemiler** · _[şematik]_

21–22 Nisan gecesi. Donanma Boğaz kıyısından kızaklarla karaya çekildi, Galata’nın arkasındaki tepeler aşıldı, gemiler Kasımpaşa’dan Haliç’e indi. Sabah zincirin içinde yetmiş kadar gemi vardı.

**4. gemiler-harita** · Harita **gemiler** (5.6×3.7 km) · katmanlar: galata, zincir, gemiler, denizsurlari · işaretler: Diplokionion, Pera sırtı, Kasımpaşa · _[hesap]_

Tam güzergâh tartışmalı. Bugünkü araziye göre Boğaz’dan Haliç’e Galata surlarının dışından inen her yol en az ~70 metrelik bir sırtı aşıyor: yirmi katlı bir bina kadar.

**5. zonaro** · Görsel **zonaro_gemiler** (Ken Burns: sag)

29 Mayıs, şafaktan önce: üç dalga saldırı. Cenevizli komutan Giustiniani yaralanıp çekilince savunma çöktü. XI. Konstantin’in nasıl öldüğü bilinmiyor.

_Görsel notu: Fausto Zonaro, *Gemilerin Haliç’e indirilmesi*, 1908._

**6. giris** · Görsel **zonaro_giris** (Ken Burns: in)

II. Mehmed şehre girdi ve Ayasofya’ya gitti. 1 Haziran’da orada ilk cuma namazı kılındı. Fatih kendini Roma’nın mirasçısı saydı: *Kayser-i Rûm*.

_Görsel notu: Fausto Zonaro, *Fatih’in İstanbul’a girişi*, 1903._

> **Biliyor muydunuz?** 29 Mayıs 1453 bir salıydı. Rumlar arasında salı o günden beri uğursuz sayılır. _(Araştırma §11 [K6])_

## XII. Yeniden kuruluş · 1453 – 1520

**Şehrin adı:** Kostantiniyye (halk dilinde İstanbul; söz oyunuyla İslambol)  
**Yönetenler:** II. Mehmed · II. Bayezid (1481–1512) · I. Selim (1512–1520)

**1. iskan** · Grafik: **hane1477** (yalnız kaynaklı noktalar)

Şehir boşalmıştı. Mehmed önce gönüllü göç çağırdı; olmayınca Anadolu’dan ve Rumeli’den aileleri zorla getirtti. 1477 sayımı: 15.174 hane.

**2. katmanlar** · Harita **yarimada** (7.8×5.6 km) · katmanlar: theodosius, blakherna, denizsurlari, galata · işaretler: Topkapı Sarayı, Fatih Camii, Eski Saray, Bedesten, Yedikule, Eyüp

Topkapı Sarayı eski akropolün, yani Byzantion’un kurulduğu tepenin üstüne; Fatih Camii Konstantin’in mezarının, Havariler Kilisesi’nin yerine yapıldı. Şehir eski katmanlarının üstüne yazılıyordu.

**3. leonardo** · Görsel **leonardo** (Ken Burns: sag)

1502–1503. II. Bayezid Haliç’e bir köprü istedi. Leonardo da Vinci 240 metrelik tek kemerli bir taş köprü çizdi. Yapılmadı.

_Görsel notu: Leonardo da Vinci’nin Haliç köprüsü taslağı, 1502._

> **Biliyor muydunuz?** 1492’de İspanya’dan kovulan Yahudiler şehre yerleşti. Şehirde basılan ilk kitap da İbranice’ydi: ibn Nahmias kardeşlerin bastığı *Arba’ah Turim* (1493; kimine göre 1503–1504). _(Araştırma §12 [K127])_

**4. schedel** · Görsel **schedel** (Ken Burns: sol)

Resmî adı *Kostantiniyye*: Arapça Qusṭanṭīniyya’dan. Halk dilinde İstanbul. Bir de söz oyunu: *İslambol*, “İslam’ı bol”.

_Görsel notu: Nürnberg Kroniği’nde Konstantinopolis, 1493._

## XIII. Silüetin doğuşu · 1520 – 1600

**Şehrin adı:** Kostantiniyye (onur adları Dersaadet, Âsitâne)  
**Yönetenler:** I. Süleyman (1520–1566) · II. Selim · III. Murad · Mimar Sinan (1539–1588)

**1. siluet-bizans** · Silüet, Salacak’tan: **bizans**

Karşı kıyıdan, Salacak’tan bakalım. 1453’te tepelerde yalnız Ayasofya’nın kubbesi ve Bizans’tan kalanlar vardı.

**2. siluet-fatih** · Silüet, Salacak’tan: **bayezid**

Ayasofya’ya minareler eklendi; dördüncü tepeye Fatih Camii, üçüncü tepeye Bayezid Camii.

**3. siluet-sinan** · Silüet, Salacak’tan: **sinan** · _[şematik]_

Ve Mimar Sinan: elli yıla yakın baş mimarlıkta tepeleri birer birer taçlandırdı. Şehzade (1548), Süleymaniye (1557), Rüstem Paşa, Ayasofya’nın batı minareleri.

**4. lorichs** · Video: **lorichs**

1559’da Danimarkalı ressam Melchior Lorichs on bir metreyi aşan bir panoramayla bu silüeti tam doğarken çizdi. Bu kitaplığın levhaları onun 1902 tıpkıbasımından.

**5. sinan-portre** · Görsel **lokman_sinan** (Ken Burns: in)

Şehrin onur adları çoğaldı: *Dersaadet*, “Mutluluk Kapısı”; *Âsitâne*, “Eşik”; *Pâyitaht*, “tahtın ayağı”.

_Görsel notu: Ölçü çubuklu ak sakallı figür Mimar Sinan olarak bilinir: Kanuni’nin türbesinin yapımı, 1579 minyatürü._

> **Biliyor muydunuz?** İstanbul’un ilk kahvehanesi 1554 ya da 1555’te açıldı. III. Murad kapatılmalarını emretti, emir uygulanmadı. _(Araştırma §13 [K88][K128])_

**6. rasathane** · Görsel **taqi** (Ken Burns: sol)

1577: Takiyüddin’in Tophane sırtındaki rasathanesi, Tycho Brahe’ninkiyle aynı yıllarda kuruldu. Üç yıl sonra yıktırıldı.

_Görsel notu: Takiyüddin’in rasathanesi, *Şehinşahnâme*, 1581 civarı._

## XIV. Lale ve yangın · 1600 – 1808

**Şehrin adı:** Kostantiniyye (sikkelerde İslambol)  
**Yönetenler:** I. Ahmed (1603–1617) · III. Ahmed ve Nevşehirli İbrahim Paşa · III. Selim

**1. sultanahmet** · Silüet, Salacak’tan: **yenicami**

1617: Hipodrom’un kenarında, Bizans Büyük Sarayı’nın üstünde altı minareli Sultanahmet Camii. 1665’te Eminönü’nde Yeni Cami.

**2. yangin** · Silüet, Salacak’tan: **yenicami** + yangın ışığı

Ahşap şehrin kaderi yangındı. 1660’ta kırk dokuz saat süren yangında şehrin üçte ikisi yandı. 1720’de ilk tulumbacı ocağı kuruldu.

> **Biliyor muydunuz?** 17. yüzyıl ortası için verilen rakamlara göre şehre her yıl 4 milyon koyun ve 3 milyon kuzu sürülür, günde 500 ton un tüketilirdi. _(Araştırma §13–§14 [K91])_

**3. levni** · Görsel **surname22b** (Ken Burns: in)

Lale Devri (1718–1730): Sadabad köşkleri, lale merakı, Levnî’nin minyatürleri. 1729’da İbrahim Müteferrika’nın matbaasından ilk Arap harfli Türkçe kitap çıktı: *Vankulu Lügati*, iki cilt, 500 adet.

_Görsel notu: Levnî, *Surnâme-i Vehbî*, 1720 şenliği._

## XV. Köprü, buhar, tünel · 1808 – 1908

**Şehrin adı:** Kostantiniyye (1876 Anayasası’nda “İstanbul”)  
**Yönetenler:** II. Mahmud (1808–1839) · Abdülmecid · Abdülaziz · II. Abdülhamid

**1. galata-koprusu** · Harita **galata** (2.6×2.0 km) · katmanlar: galata, galatakoprusu · çizilerek gelir: galatakoprusu

1845: Haliç’in üstüne ilk Galata Köprüsü. Geçmek paralıydı; köprü parası 31 Mayıs 1930’a kadar toplandı.

**2. abdullah** · Görsel **abdullah_kopru** (Ken Burns: sag)

1851’de kurulan Şirket-i Hayriye, Osmanlı’nın ilk anonim şirketi, Boğaz’a vapurlar çıkardı; ilk sefer 1854’te Üsküdar’a.

_Görsel notu: Galata Köprüsü, Abdullah Frères, 1880–1893._

**3. tunel** · Harita **galata** (2.6×2.0 km) · katmanlar: galata, galatakoprusu, tunel · çizilerek gelir: tunel · işaretler: Karaköy, Beyoğlu

17 Ocak 1875: Karaköy’den Beyoğlu’na Tünel. Londra’dan sonra dünyanın en eski ikinci yeraltı kent demiryolu.

> **Biliyor muydunuz?** Boğaz’ın altından tren fikri Marmaray’dan en az 122 yıl eski: 1891’de Simon Préault, içinden buharlı trenlerin geçeceği bir tüp önerdi. _(Araştırma §15 [K114])_

**4. payitaht** · Görsel **yenicami1895** (Ken Burns: in)

> “Devlet-i Osmaniyenin payitahtı İstanbul şehridir.”  
> — Kanun-ı Esasî, 1876

Nüfus 1874’te 827.750.

_Görsel notu: Yeni Cami ve Eminönü, 1895 civarı fotokrom._

## XVI. İşgal ve kurtuluş · 1908 – 1923

**Şehrin adı:** Kostantiniyye / İstanbul (işgal kuvvetleri için Constantinople)  
**Yönetenler:** V. Mehmed Reşad · VI. Mehmed Vahdeddin

**1. bolgeler** · Harita **sehir** (11.5×8.2 km) · katmanlar: theodosius, galata · işaretler: Eski şehir, Pera–Galata, Kadıköy–Üsküdar

13 Kasım 1918: İtilaf donanması İstanbul önlerine demirledi. 1919’da şehir üç polis bölgesine ayrıldı: eski şehir Fransızlara, Pera–Galata İngilizlere, Kadıköy ve Üsküdar İtalyanlara.

**2. isgal-foto** · Görsel **isgal** (Ken Burns: sol)

23 Mayıs 1919’da Sultanahmet’te İzmir’in işgaline karşı büyük miting. Aynı yıllarda yaklaşık 150.000 Rus mülteci şehre sığındı.

_Görsel notu: İşgal yıllarında Galata rıhtımı (fotoğrafın tarihi belirsiz)._

> **Biliyor muydunuz?** Beyoğlu’ndaki pasajın “Çiçek Pasajı” adı, anlatıya göre, çiçek satan Rus mülteci kızlardan. _(Araştırma §16 [K131] (yaygın anlatı))_

**3. kurtulus** · Görsel **kurtulus** (Ken Burns: in)

6 Ekim 1923: Türk birlikleri şehre girdi. Bir hafta sonra, 13 Ekim’de başkent Ankara oldu. 330’dan beri süren, yaklaşık 1.600 yıllık başkentlik bitti.

_Görsel notu: Türk birlikleri şehirde, 6 Ekim 1923._

## XVII. Metropol · 1923 – bugün

**Şehrin adı:** İstanbul

**1. ad** · Adlar sahnesi: **istanbul**

1930’dan itibaren Türkiye dünyadan şehrin Türkçe adını kullanmasını istedi. 1953’te bir Amerikan şarkısı bile bunu anlattı: “Istanbul (Not Constantinople)”.

**2. kopruler** · Harita **bogaz** (15.0×24.0 km) · katmanlar: kopruler · çizilerek gelir: kopruler · işaretler: Boğaziçi Köprüsü, Fatih Sultan Mehmet, Yavuz Sultan Selim

Boğaz’ın üstüne üç asma köprü: 1973, 1988, 2016. Ortadaki Fatih Sultan Mehmet Köprüsü, Dareios’un gemi köprüsünün geleneksel yerine çok yakın: aynı dar geçit, 2.500 yıl arayla.

**3. nufus** · Grafik: **nufus** (yalnız kaynaklı noktalar)

1950’lerden sonra Anadolu’dan büyük göç. Nüfus 1950’de bir milyon kadardı; elli yılda on katına çıktı.

**4. bugun** · Görsel **panorama2014** (Ken Burns: sag)

2013’te Marmaray Boğaz’ın altından geçti. Kazısı Yenikapı’da Theodosius Limanı’nı, otuzdan fazla Bizans batığını ve sekiz bin yılı aşkın bir köyü çıkardı. Hikâye başladığı yere döndü.

## Kapanış

**1. adlar** · Adlar sahnesi: **hepsi**

Aynı burun, yirmi yedi yüzyıl, onlarca ad.

**2. kunye** · Künye: kaynaklar, görseller, veri

---

Toplam: 17 bölüm, 81 an, 21 kart.
