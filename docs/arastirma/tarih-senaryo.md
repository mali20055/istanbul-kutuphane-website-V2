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

**1. acilis** · Açılış künyesi: başlık, “İzle” düğmesi; arkada yarımadanın 3B görüntüsü

**2. epigraf** · Karanlık; Herodotos’un cümlesi harf harf belirir

> ὡς μήτε τὰ γενόμενα ἐξ ἀνθρώπων τῷ χρόνῳ ἐξίτηλα γένηται  
> “…insanların yaptıkları zamanla silinip gitmesin, büyük ve şaşılası işler ünsüz kalmasın diye…”  
> — Herodotos, *Tarih* · MÖ 5. yüzyıl

Herodotos kitabının ilk cümlesinde yaptığı işi *historíē*, yani “araştırma” diye tanımlar; Batı dillerinde “tarih” anlamına gelen sözcük buradan türemiştir. Boğaz’a kurulan ilk köprüyü bize anlatan da bu kitaptır.

**3. ucus** · Harita **bogaz** (15.0×24.0 km)

İstanbul Boğazı, Karadeniz’i Marmara’ya bağlayan otuz bir kilometrelik bir su yoludur. En dar yerinde iki kıyıyı yalnızca yedi yüz metre kadar ayırır. Asya ile Avrupa’nın bu kadar yaklaştığı bu geçit, şehrin bütün tarihini belirleyecektir.

**4. sahne** · Harita **yarimada** (7.8×5.6 km)

Boğaz’ın güney ucunda, üç yanı suyla çevrili bir burun uzanır: kuzeyinde Haliç, doğusunda Boğaz, güneyinde Marmara vardır. Yalnızca batı yanı karaya açıktır. Bu yüzden şehrin yüzyıllar boyunca yapılan bütün büyük surları, o tek kara cephesini kapatmak için kurulacaktır.

> **Biliyor muydunuz?** Byzantion’un ilk zenginliği balıktan geldi. Strabon’un anlattığına göre Karadeniz’den inen palamut sürüleri Kalkhedon kıyısındaki beyaz bir kayadan ürküp karşı kıyıya yönelir, akıntı da onları Haliç’e sürerdi. Orada balık elle tutulacak kadar boldu. _(Strabon, *Geographika* 7.6.2)_

## I. Tarih öncesi · ~250.000 yıl önce – MÖ ~1000

**Şehrin adı:** adı yok (Plinius’a göre burunda bir yer: Lygos)

**1. yarimburgaz** · Görsel **yarimburgaz** (Ken Burns: in) · _[tartışmalı]_

İstanbul topraklarındaki en eski insan izleri, Küçükçekmece Gölü’nün kuzeyindeki Yarımburgaz Mağarası’nda bulundu. Kazılarda çakmaktaşından aletlerle birlikte beş binden fazla mağara ayısı kemiği çıktı. Kemiklerde alet izi yoktur: insanlar ayıları avlamamış, mağarayı onlarla farklı mevsimlerde paylaşmış olmalıdır. Buluntuların yaşı kesin değildir; aşağı yukarı 250.000 ile 180.000 yıl öncesine tarihlenir.

> **Biliyor muydunuz?** Yarımburgaz Mağarası 1971’de *Ali Baba ve Kırk Haramiler* filminde hazine mağarası olarak kullanıldı. Sonraki dizi çekimleri sırasında mağaradaki Bizans dönemi freskleri kazınarak tahrip edildi. _(Araştırma §1 [K10])_

**2. yenikapi-koy** · Canlı sahne **yenikapi-koyu** (çekim: yenikapi-koy)

Tarihî Yarımada’nın en eski yerleşmesi ise Yenikapı’da, bugünkü deniz seviyesinin altında ortaya çıktı. Sekiz bin yılı aşkın bu köyde ahşap kulübelerin izleri ve ölülerin cenin biçiminde kıvrılarak gömüldüğü mezarlar bulundu. Köy kurulduğunda deniz bugünkünden alçaktı; kulübeler bir dere ağzının ve sazlığın yanında duruyordu.

**3. ayak-izleri** · Canlı sahne **yenikapi-koyu** (çekim: ayak-izleri)

Yenikapı’da, yumuşak kil üzerinde bırakılmış iki bini aşkın ayak izi de korunmuştu; bu, dünyada az rastlanan bir buluntudur. Bütün bu keşifler planlı bir arkeoloji projesinin değil, 2004’te başlayan Marmaray ve metro inşaatının ürünüdür. Kazılar 2013’e kadar sürdü.

> **Biliyor muydunuz?** Aynı kazı, Bizans’ın Theodosius Limanı’nın dolgusu içinde otuzdan fazla gemi batığını da gün ışığına çıkardı. Buluntular yüzünden Marmaray projesi dört yıl gecikti. _(Araştırma §1, §17 [K11][K12])_

**4. fikirtepe** · Harita **kalkhedon** (6.8×5.0 km) · katmanlar: eskikiyi · işaretler: Yenikapı, Fikirtepe

Karşı yakada, Kadıköy’deki Fikirtepe’de de benzer bir topluluk yaşıyordu. Yarı toprağa gömülü yuvarlak kulübelerde oturan bu insanlar koyun, keçi, domuz ve sığır besliyor, yunus ve on üç tür balık avlıyordu. Ölülerini evlerinin tabanının altına gömerlerdi. Yenikapı ve Fikirtepe, avcılıktan çiftçiliğe geçen ilk köy topluluklarının izlerini taşır.

**5. lygos** · Harita **akropol** (1.9×1.5 km) · işaretler: Lygos? · _[tek kaynak]_

> “Byzantium, özgür bir devlet; eskiden Lygos denirdi.”  
> — Yaşlı Plinius, *Naturalis Historia* · MS 1. yüzyıl

Sarayburnu’ndaki yerleşmenin bilinen ilk adı yalnızca bu cümle sayesinde bize ulaştı. Lygos’u anan başka bir antik yazar yoktur; adın ne anlama geldiği ve burada kimlerin yaşadığı bilinmiyor. Topkapı Sarayı’ndaki kazılarda Tunç Çağı’na uzanan izler bulunması, burunda Byzantion’dan önce de bir yerleşme olduğunu düşündürür.

## II. Byzantion · MÖ ~667 – MÖ 513

**Şehrin adı:** Βυζάντιον · Byzantion  
**Yönetenler:** Kurucu Byzas (efsane)

**1. kalkhedon** · Harita **kalkhedon** (6.8×5.0 km) · işaretler: Kalkhedon, Byzantion

MÖ 7. yüzyılda Yunan şehirleri Akdeniz ve Karadeniz kıyılarında koloniler kuruyordu. Yunanistan’daki Megara’dan gelen göçmenler önce karşı kıyıya yerleşti ve MÖ 685 dolaylarında Kalkhedon’u, bugünkü Kadıköy’ü kurdu. Herodotos’a göre on yedi yıl sonra bir başka göçmen topluluğu karşıdaki Sarayburnu’na yerleşti. Geleneğe göre onlar da Megaralıydı ve kurdukları şehrin adı Byzantion’du.

**2. akropol** · Harita **akropol** (1.9×1.5 km) · katmanlar: akropol · çizilerek gelir: akropol · işaretler: Milion · _[geç kaynak]_

Byzantion’un akropolü, bugün Topkapı Sarayı’nın bulunduğu tepedeydi. Çok sonra yazılmış bir anlatıya göre yirmi yedi kuleli küçük bir surla çevriliydi. Bu surun karaya açılan kapılarından biri, yüzyıllar sonra imparatorluğun bütün yollarının ölçüleceği Milion’un yerinde duruyordu.

**3. korler** · Harita **kalkhedon** (6.8×5.0 km) · katmanlar: akropol · işaretler: Kalkhedon, Byzantion · _[rivayet]_

Şehrin kuruluşu sonraki yüzyıllarda bir efsaneye bağlandı. Rivayete göre kurucu Byzas Delfi kâhinine danışmış, kâhin de ona şehrini “körlerin karşısına” kurmasını söylemişti. Oysa bu sözün bilinen en eski biçimi Herodotos’ta bir Pers komutanının ağzındadır: Megabazos, bu eşsiz burnu görmeyip karşı kıyıya yerleşen Kalkhedonluların kör olması gerektiğini söylemişti.

> **Biliyor muydunuz?** Bizans İmparatorluğu’nun halkı kendine her zaman “Romalı” dedi. “Bizans” adı, imparatorluk yıkıldıktan bir asır sonra Batılı bilginlerin kitaplarında yerleşti; bunu çoğunlukla Alman tarihçi Hieronymus Wolf’un 1557’de yayımladığı kaynak derlemesine bağlarlar. Ad, bu küçük koloniden geliyordu. _(Araştırma §2 [K3][K4])_

**4. sikke** · Görsel **sikke** (Ken Burns: in)

Byzantion’un MÖ 5. ve 4. yüzyıllarda bastığı gümüş sikkelerde, bir yunusun üzerinde duran bir boğa görülür. Boğa genellikle efsanede Boğaz’ı yüzerek geçen Io’ya ve “öküz geçidi” anlamına gelen Bosporos adına bağlanır. Yunus ise şehri geçindiren denizi ve balığı simgeler.

## III. Pers köprüsü · MÖ 513 – MÖ 478

**Şehrin adı:** Byzantion (Pers egemenliğinde)  
**Yönetenler:** I. Dareios (MÖ 522–486) · Megabazos · Otanes

**1. dareios** · Harita **dar** (2.6×2.2 km)

MÖ 513’te Pers kralı I. Dareios, Karadeniz’in kuzeyindeki bozkırlarda yaşayan İskitlere karşı büyük bir sefer başlattı. Asya’dan Avrupa’ya geçmek isteyen ordunun önünde tek bir engel vardı: Boğaz.

**2. orta-nokta** · Harita **herodot** (13.0×20.5 km) · katmanlar: herodot · çizilerek gelir: herodot · işaretler: Byzantion, Hieron, Yarı yol · _[hesap]_

> “…hesabım doğruysa, Byzantion ile Karadeniz ağzındaki tapınağın tam ortasında.”  
> — Herodotos, *Tarih*

Herodotos köprünün yerini bu sözlerle tarif eder. Su yolu boyunca ölçüldüğünde bu yarı yol, Boğaz’ın en dar geçidinin bir buçuk kilometre kadar kuzeyine düşer. Köprüden üç buçuk yüzyıl sonra yazan Polybios ise köprünün en dar yerde, Avrupa yakasındaki Hermaion burnunda kurulduğunun söylendiğini aktarır. Bu burun geleneksel olarak bugünkü Rumelihisarı’nın yeri sayılır.

**3. gemi-koprusu** · Canlı sahne **pers-koprusu** (çekim: gemi-koprusu)

Köprüyü Samoslu Yunan mühendis Mandrokles kurdu. Bu, taş bir köprü değil, yan yana bağlanmış gemilerin üzerine döşenmiş bir yoldu. Herodotos köprünün uzunluğunu vermez; bu geçidin genişliği bugün yedi yüz metre kadardır.

> **Biliyor muydunuz?** Boğaz’ı köprüyle geçen bilinen ilk hükümdar bir Pers kralıydı. Herodotos’a göre köprüden geçen ordu 700.000 kişiydi ve ona 600 gemilik bir donanma eşlik ediyordu. Modern tarihçiler bu rakamları büyük ölçüde abartılı bulur. _(Herodotos 4.87–88)_

**4. dareios-resim** · Canlı sahne **pers-koprusu** (çekim: dareios-resim)

Dareios geçişten önce Boğaz kıyısına beyaz mermerden iki dikili taş diktirdi. Birine çivi yazısıyla, öbürüne Yunan harfleriyle ordusundaki bütün kavimlerin adlarını yazdırdı. Herodotos’a göre Byzantionlular bu taşları sonradan şehre taşıyıp Artemis Orthosia sunağında kullandı.

**5. mandrokles** · Canlı sahne **pers-koprusu** (çekim: mandrokles)

> “Balıklı Bosporos’u köprüleyen Mandrokles, Hera’ya gemi köprüsünün anısını adadı; Kral Dareios’un dileğini yerine getirip kendine taç, Samoslulara şan kazandı.”  
> — Mandrokles’in adak resminin yazıtı, Herodotos’un aktarımıyla

Dareios köprüden memnun kalıp Mandrokles’i cömertçe ödüllendirdi. Mandrokles de bu ödülle köprüyü ve geçen orduyu gösteren bir resim yaptırıp Samos’taki Hera tapınağına adadı. Resim kayboldu, yazıtı Herodotos sayesinde biliyoruz. Köprünün sonu ise bilinmiyor: Dareios sonuçsuz kalan İskit seferinden dönerken Boğaz’ı değil, Çanakkale Boğazı’nı kullandı.

**6. yilan** · Görsel **yilan1574** (Ken Burns: yukari)

Otuz dört yıl sonra, MÖ 479’da, Yunanistan’ı işgal eden Pers ordusu Plataia’da yenildi. Galip Yunan şehirleri ganimetin bir bölümüyle Delfi’deki Apollon tapınağına, üç başlı bronz bir yılanın taşıdığı altın bir sunak adadı. Sekiz yüz yıl sonra Konstantin bu bronz yılanı yeni başkentine getirecekti; Yılanlı Sütun bugün hâlâ Sultanahmet’te durur.

_Görsel notu: Yılanlı Sütun, başları henüz yerindeyken: 1574’te bir Alman ressamın çizimi._

> **Biliyor muydunuz?** Sunağa önce yalnızca komutan Pausanias’ı öven bir beyit kazınmıştı. Spartalılar beyiti sildirip yerine Perslere karşı savaşan otuz bir Yunan şehrinin adını yazdırdı. Bu adlar bugün de yılanın gövdesinde durur. _(Herodotos 9.81; Thukydides 1.132)_

## IV. Boğaz’ın bekçisi · MÖ 478 – MS ~70

**Şehrin adı:** Byzantion  
**Yönetenler:** Pausanias (MÖ 478) · Atina ve Sparta · II. Philippos kuşatması (MÖ 340–339)

**1. bugday** · Harita **bogaz** (15.0×24.0 km) · işaretler: Byzantion, Khrysopolis, Hieron

MÖ 478’de Plataia’nın galibi Spartalı Pausanias, Byzantion’u Perslerden aldı. Sonraki yüzyılda şehir Atina ile Sparta arasında defalarca el değiştirdi. Bunun nedeni açıktı: Atina’nın ekmeği Karadeniz’in buğdayına bağlıydı ve o buğday bu sudan geçerek gelirdi. Boğaz’ı elinde tutan, Atina’nın ikmal yolunu da elinde tutuyordu.

**2. hekate** · Harita **yarimada** (7.8×5.6 km) · katmanlar: akropol · işaretler: Byzantion · ışık: gece · _[geç kaynak]_

MÖ 340’ta Büyük İskender’in babası, Makedonya kralı II. Philippos şehri kuşattı. Çok sonra yazılan anlatılara göre karanlık ve yağmurlu bir gecede surlara gizlice yaklaşan askerler, gökte beliren ani bir ışık yüzünden fark edildi. Kurtuluşlarını ışık getiren tanrıça Hekate’ye bağlayan Byzantionlular, onun adına bir heykel diktiler.

**3. gecis-parasi** · Harita **bogaz** (15.0×24.0 km) · işaretler: Byzantion, Khrysopolis

Boğaz’dan geçen gemilerden para almak da bu çağda başladı. MÖ 410’da Atinalılar Khrysopolis’te, bugünkü Üsküdar’da bir gümrük kurup Karadeniz’den çıkan gemilerin yükünün onda birini aldı. MÖ 220’de Byzantion, komşusu Galatlara ödediği ağır haracı karşılamak için benzer bir vergi koyunca tüccarlar dönemin deniz gücü Rodos’a başvurdu. Çıkan savaşın sonunda Byzantion vergiden vazgeçmek zorunda kaldı.

> **Biliyor muydunuz?** Polybios, Byzantionluların Trakyalı komşularıyla yaşadığı bitmez savaşı Tantalos’un azabına benzetir: tarlalarını ekip en güzel ürünü alacakları anda Trakyalılar iner, ekini ya yakar ya da toplayıp götürürdü. _(Polybios 4.45)_

## V. Roma’nın taşra şehri · MS ~70 – 324

**Şehrin adı:** Byzantium (kısa bir süre Augusta Antonina)  
**Yönetenler:** Septimius Severus (193–211) · Caracalla · Licinius (308–324)

**1. severus-kusatma** · Canlı sahne **severus-kusatmasi** (çekim: severus-kusatma)

Byzantion, MS 1. yüzyılda Roma İmparatorluğu’na katıldı ve Latince adıyla Byzantium oldu. 193’te taht için iç savaş çıktığında şehir, Septimius Severus’a karşı rakibi Pescennius Niger’in tarafını tuttu. Severus’un orduları şehri üç yıl boyunca kuşattı. Çağın tarihçisi Cassius Dio’ya göre savunanlar, sura yüklenenlerin üstüne tiyatroların taşlarını ve bronz heykelleri attılar.

**2. severus-sur** · Harita **severus** (2.7×2.1 km) · katmanlar: severus · çizilerek gelir: severus · işaretler: Hipodrom · _[şematik]_

Şehir teslim olduğunda ceza ağır oldu: surları yıkıldı, şehir statüsü elinden alındı ve komşu Perinthos’a bağlı bir köye dönüştürüldü. Ancak Severus kısa süre sonra fikrini değiştirip şehri yeniden imar ettirdi. Hipodrom, Zeuksippos Hamamları ve revaklı bir cadde bu dönemde yapıldı; yeni sur eskisinin 300–400 metre batısına çekildi.

**3. augusta** · Harita **severus** (2.7×2.1 km) · katmanlar: severus · işaretler: Hipodrom

Severus, yeniden kurduğu şehre oğlu Antoninus’un, tarihteki adıyla Caracalla’nın onuruna *Augusta Antonina* adını verdi. Bu ad, baba ile oğlunun ölümünden sonra kullanılmaz oldu ve şehir yeniden Byzantium diye anıldı.

**4. khrysopolis** · Harita **sehir** (11.5×8.2 km) · katmanlar: severus · işaretler: Khrysopolis, Byzantion

4. yüzyılın başında imparatorluk yine iç savaşa sürüklendi. Batı’nın hâkimi Konstantin, Doğu’nun hâkimi Licinius’u önce Byzantium’da kuşattı. Asya yakasına kaçan Licinius, 18 Eylül 324’te Khrysopolis’te, bugünkü Üsküdar’da kesin bir yenilgiye uğradı. Bütün Roma dünyası artık tek bir imparatorun elindeydi ve Konstantin’in gözü bu burundaydı.

## VI. Yeni Roma · 324 – 395

**Şehrin adı:** Nova Roma → Konstantinopolis  
**Yönetenler:** I. Konstantin (324–337) · II. Constantius · Valens · I. Theodosius (379–395)

**1. mizrak** · Harita **konstantin** (6.0×4.3 km) · katmanlar: severus, konstantin · çizilerek gelir: konstantin · _[rivayet]_

Konstantin, yeni başkentini bu şehrin üzerine kurmaya karar verdi. 5. yüzyıl kilise tarihçisi Philostorgios’un anlattığına göre imparator, yeni sınırı mızrağı elinde yürüyerek kendisi çizdi. Çizginin bu kadar uzağa gitmesine şaşıranlara “Önümde yürüyen durana kadar” diye cevap verdi. Yeni sur, Severus surunun yaklaşık 2,8 kilometre batısına kuruldu.

**2. acilis330** · Canlı sahne **forum-330** (çekim: acilis330)

Şehir 11 Mayıs 330’da büyük törenlerle açıldı. Konstantin şehre kendi adını verdi: *Konstantinopolis*, “Konstantin’in şehri”. O yılların paralarında da bu ad yazar. *Nova Roma*, yani “Yeni Roma” ise şehrin adından çok unvanıydı. Bu ad, farklı dillerde bin altı yüz yıl yaşayacaktı.

**3. anitlar** · Canlı sahne **forum-330** (çekim: anitlar)

Konstantin yeni başkenti bir imparatorluk merkezine yaraşır anıtlarla donattı. Forumunun ortasına, tepesinde kendi heykelinin durduğu porfir bir sütun diktirdi: bugün Çemberlitaş diye bilinen sütun. İmparatorluğun bütün yollarının ölçüldüğü sıfır noktası Milion da bu dönemde kuruldu. Şehrin ana caddesi Mese, bugünkü Divanyolu’nun izinden giderdi.

**4. hipodrom** · Canlı sahne **hipodrom** (çekim: hipodrom)

Severus’un başlattığı Hipodrom da büyütüldü. Yaklaşık 430 metre uzunluğundaki bu araba yarışı pisti on binlerce seyirci alıyordu ve şehrin hem eğlence hem siyaset meydanı oldu. Pistin ortası imparatorluğun dört bir yanından getirilen anıtlarla süslendi: Delfi’den Yılanlı Sütun, 390’da da Mısır’daki Karnak’tan bir firavun dikilitaşı.

> **Biliyor muydunuz?** Sultanahmet’teki Dikilitaş, şehrin kendisinden yaklaşık 800 yıl daha yaşlıdır: Firavun III. Thutmose onu MÖ 1450 dolaylarında Karnak’taki tapınağın önüne diktirmişti. _(Araştırma §6 [K36])_

**5. dikilitas** · Canlı sahne **dikilitas-390** (çekim: dikilitas)

Dikilitaşı 390’da Hipodrom’a diktiren I. Theodosius’tu. Kaidenin Latince yazıtı işin otuz günde, Yunancası otuz iki günde bittiğini söyler; kabartmalardan biri de imparatoru locasında otururken gösterir. 395’te Theodosius öldüğünde imparatorluk iki oğlu arasında paylaşıldı. Konstantinopolis bundan sonra Doğu Roma İmparatorluğu’nun başkenti olarak yoluna devam etti.

> **Biliyor muydunuz?** Fener Rum Patriği’nin resmî unvanında bugün de “Yeni Roma” geçer. Şehir 381’de toplanan İstanbul Konsili’nin kararlarında da bu adla anılır. _(Araştırma §6 [K3])_

## VII. Surlar ve kubbe · 395 – 565

**Şehrin adı:** Konstantinopolis (halk dilinde ἡ Πόλις, “Şehir”)  
**Yönetenler:** II. Theodosius (408–450) · I. Justinianus (527–565) ve Theodora

**1. kara-surlari** · Canlı sahne **kara-surlari-447** (çekim: kara-surlari)

Şehir büyüdükçe Konstantin’in suru dar geldi. Çocuk yaştaki II. Theodosius adına devleti yöneten vali Anthemios, iki kilometre kadar batıda yeni bir sur yaptırdı; 413’te tamamlanan sur Marmara’dan Haliç’e uzanıyordu; bugün Tekfur Sarayı’na kadar olan 5,7 kilometresi duruyor. Doksan altı kuleli iç surun önünde bir dış sur ve geniş bir hendek vardı. Bu üç katlı savunma hattı 1453’e kadar hiçbir ordu tarafından zorla aşılamadı.

**2. surlar-bugun** · Canlı sahne **kara-surlari-447** (çekim: surlar-bugun)

447’de büyük bir deprem surların bir bölümünü yıktığında Hun hükümdarı Attila’nın ordusu Balkanlarda ilerliyordu. Hipodrom’un iki büyük yarış tarafı, Maviler ve Yeşiller, yüzyıllar sonra yazılmış bir anlatıya göre onarıma on altı bin kişi verdi; surlar altmış günde yeniden ayağa kaldırıldı. Dış surun da bu sırada eklendiği düşünülür.

> **Biliyor muydunuz?** San Francisco’daki Golden Gate adını Haliç’ten alır: Frémont 1846’da bu boğaza, Bizans limanına Altın Boynuz denmesiyle aynı gerekçeyle “Altın Kapı” dedi. _(Araştırma §7 [K113])_

**3. porphyrios** · Canlı sahne **hipodrom** (çekim: porphyrios)

Yarış sürücüleri bu şehrin yıldızlarıydı. En ünlüleri Porphyrios, 500 dolaylarında hem Maviler hem Yeşiller için yarıştı ve altmış yaşında hâlâ pistteydi. Hipodrom’un ortasına onun için birkaç bronz heykel dikildi. Heykeller kayboldu, ama ikisinin mermer kaidesi bugün İstanbul Arkeoloji Müzeleri’nde: üzerlerinde arabasıyla Porphyrios, onu selamlayan taraftarlar ve atlarının adları görülür.

> **Biliyor muydunuz?** Kazanan sürücünün, yendiği rakibinin atlarını alıp yeniden yarışmasına ve bir daha kazanmasına *diversium* denirdi. Kaidelerdeki şiirler Porphyrios’un bunu tek günde iki kez başardığını söyler. _(A. Cameron, *Porphyrius the Charioteer* (1973))_

**4. nika** · Canlı sahne **nika** (çekim: nika)

Ocak 532’de Hipodrom’daki yarışlar bir isyana dönüştü. Normalde birbirine rakip olan Maviler ve Yeşiller, İmparator I. Justinianus’a karşı birleşip “Nika!”, yani “Yen!” diye bağırarak sokaklara döküldü. Günlerce süren yangınlarda şehrin merkezi ve Ayasofya kül oldu. Çağın tarihçisi Prokopios’a göre isyan, Hipodrom’da otuz bin kişinin öldürülmesiyle bastırıldı.

**5. ayasofya** · Canlı sahne **ayasofya-537** (çekim: ayasofya)

Justinianus yanan kilisenin yerine çok daha büyüğünü yaptırdı. Mimarları Trallesli Anthemios ile Miletli İsidoros’tu; yapım 532’de başladı ve yeni Ayasofya 27 Aralık 537’de açıldı. Dört büyük kemerin arasındaki pandantifler, kırk pencereli bir halkayı ve onun üzerindeki kubbeyi taşır. Aralık 557 depreminde çatlayan ilk kubbe, 558 Mayıs’ında onarılırken çöktü ve daha yüksek olarak yeniden yapıldı; tepesi bugün yerden 55,6 metre yüksektedir.

**6. ayasofya-ic** · Canlı sahne **ayasofya-ic** (çekim: ayasofya-ic) · _[rivayet]_

Kubbenin dibindeki pencerelerden giren ışık, onu boşlukta asılı duruyormuş gibi gösterir. Ayasofya’nın kubbesi, 16. yüzyılın sonunda Roma’daki Aziz Petrus Bazilikası’nınki tamamlanana kadar bin yıldan uzun bir süre dünyanın en büyük pandantifli kubbesi olarak kaldı. Justinianus’un açılışta “Süleyman, seni geçtim!” dediği ise ancak 9. yüzyıl dolaylarında yazılmış bir efsane metninde geçer.

**7. sarnic** · Canlı sahne **yerebatan** (çekim: sarnic)

Kubbenin gölgesinde bir de yeraltı yapısı yükseldi. Prokopios, kurak yazlarda şehre su kalsın diye Justinianus’un bir bazilikanın avlusunu kazdırıp dev bir sarnıca çevirttiğini anlatır. Bugün *Yerebatan* dediğimiz bu salonun tonozlarını 336 mermer sütun taşır. Sütunların birçoğunun başka yapılardan toplandığı düşünülür; ikisinin altında, biri yan, biri baş aşağı duran Medusa başları vardır. Neden böyle konduklarını kesin olarak bilen yok.

> **Biliyor muydunuz?** Sarnıcı 1540’larda Avrupalılara tanıtan Petrus Gyllius, evlerinin bodrumundaki kuyudan su çeken, hatta balık tutan İstanbulluların izini sürmüştü. Üstünde yaşayanların çoğu altında ne olduğunu bilmiyordu. _(P. Gyllius, *De topographia Constantinopoleos* 2.20)_

**8. veba** · Canlı sahne **veba-542** (çekim: veba) · _[tartışmalı]_

542 baharında şehre veba ulaştı. O günleri burada yaşayan Prokopios, sokakların boşaldığını, her işin durduğunu, dışarıda en çok ölü taşıyanlara rastlandığını yazar. Justinianus cenazeler için Theodoros adlı görevlisine para verdi. Mezar yeri kalmayınca ölüler karşı kıyıya, Sykai (bugünkü Galata) surlarının kulelerine götürüldü. İmparator da hastalandı ama iyileşti. Prokopios en ağır günlerde günde beş bin, hatta on binden fazla kişinin öldüğünü söyler. Bugünün tarihçileri bu sayılara ihtiyatla yaklaşıyor; salgının etkisi hâlâ tartışılıyor.

> **Biliyor muydunuz?** Hastalığın adını 2013’te bir mezarlık doğruladı. Bavyera’daki Aschheim’da 6. yüzyılda birlikte gömülen kişilerin dişlerinde veba bakterisi *Yersinia pestis*’in izi bulundu. _(M. Harbeck ve ark., *PLoS Pathogens* 9 (2013))_

**9. belisarius** · Görsel **belisariuskule** (Ken Burns: in) · _[rivayet]_

**Efsane:** Justinianus’un ünlü komutanı Belisarius sonunda gözden düşmüş, kör edilmiş ve “Belisarius’a bir obolos verin” diyerek dilenmişti. Yenikapı açığında bir zamanlar duran deniz kulesi de onun adıyla anılır.  
**Tarih:** Belisarius 562’de imparatora karşı bir komploya karışmakla suçlanıp yargılandı, ertesi yıl affedildi ve 565’te öldü. Körlük hikâyesi ölümünden yüzyıllar sonra ortaya çıkar. Kuleyi ona bağlayan çağdaş bir kaynak da yoktur; Piri Reis’e dayanan İstanbul resminde kulenin adı *Kule-i Hamza*’dır.

_Görsel notu: Nicolas de Fer, 1696: solda, Marmara kıyısının önünde denizde “Tour de Belisaire”._

## VIII. Kuşatmalar çağı · 565 – 1081

**Şehrin adı:** Konstantinopolis (uzaktan Mikligarðr, Tsarigrad, Fulin)  
**Yönetenler:** Herakleios (610–641) · III. Leon (717–741) · II. Basileios (976–1025)

**1. ordular** · Harita **sehir** (11.5×8.2 km) · katmanlar: theodosius, blakherna, denizsurlari, ordular · çizilerek gelir: ordular · _[şematik]_

Justinianus’tan sonraki dört yüz yıl boyunca şehir, neredeyse her kuşağın bir kuşatma gördüğü bir kale-başkente dönüştü. 626’da Avarlar ve Persler iki yakadan birlikte saldırdı; 670’lerde ve 717–718’de Arap orduları ve donanmaları geldi (ilk kuşatmanın yılları bugün de tartışılıyor); ardından Bulgarlar ve Ruslar şanslarını denedi. Hiçbiri kara surlarını aşamadı.

**2. rum-atesi** · Canlı sahne **rum-atesi** (çekim: rum-atesi)

Bizans’ın denizdeki en büyük silahı, kaynaklarda “Rum ateşi” diye anılan sıvı bir yangındı. Gemilerin burnundaki borulardan püskürtülen bu ateş suda sönmüyordu. Bizanslı tarihçi Theophanes onu Suriyeli mimar Kallinikos’a atfeder. 7. ve 8. yüzyıl kuşatmalarında pek çok Arap gemisi bu silahla yakıldı; donanmalar en ağır kayıplarını ise dönüş yolundaki fırtınalarda verdi.

> **Biliyor muydunuz?** Rum ateşinin formülü bugün bilinmiyor: bir devlet sırrıydı ve sırrıyla birlikte kayboldu. _(Araştırma §8 [K49])_

**3. theodosius-limani** · Canlı sahne **theodosius-limani** (çekim: theodosius-limani)

Bu yüzyıllarda şehrin en önemli limanlarından biri Marmara kıyısında, bugünkü Yenikapı’daydı. I. Theodosius’un yaptırdığı liman zamanla dere çamuruyla doldu ve karaya karıştı. 2004’te başlayan kazılarda dolgusundan binlerce amfora ile 5. yüzyıldan 11. yüzyıl başına uzanan 37 batık çıktı. Biri, 9. yüzyıldan kalma, boyu dokuz metreyi biraz aşan küçük bir yük teknesiydi. Gemilerin kiminin fırtınada battığı, kiminin de eskidiği için limana bırakıldığı düşünülüyor.

> **Biliyor muydunuz?** O küçük tekne, Yenikapı 12, batığından yola çıkılarak yeniden yapıldı ve 2017’de Tuzla’da denize indirildi. 2019’da İstanbul’daki Rahmi M. Koç Müzesi’nde sergilendi. _(*Hürriyet Daily News*, “Replica of ancient shipwreck at Rahmi Koç Museum”, 22 Şubat 2019)_

**4. uzak-adlar** · Adlar sahnesi: **disaridan**

Şehrin ünü imparatorluğun sınırlarını çoktan aşmıştı ve her halk ona kendi dilinde bir ad verdi. İskandinavlar *Mikligarðr*, “Büyük Kale” dedi; Slavlar *Tsarigrad*, “İmparatorun şehri”. Araplar Konstantinopolis adını *Qusṭanṭīniyya* biçiminde benimsedi; Çin kayıtları ise Bizans’tan *Fulin* diye söz eder.

**5. magnaura** · Canlı sahne **magnaura** (çekim: magnaura)

949’da şehre elçi olarak gelen Cremonalı Liutprand, Magnaura Sarayı’nda gördüklerini yazdı. Tahtın önünde yaldızlı tunçtan bir ağaç duruyor, dallarındaki kuşların her biri kendi türünün sesini çıkarıyordu; altın kaplı aslanlar kuyruklarını yere vurup kükrüyordu. Liutprand üç kez yere kapandı. Başını kaldırdığında, az önce biraz yüksekte oturan imparator tavana yakın bir yere çıkmıştı ve üstünde başka bir giysi vardı.

> **Biliyor muydunuz?** Liutprand tahtın nasıl yükseldiğini anlayamadı; üzüm cenderesinin kollarını kaldıran türden bir araç olabileceğini düşündü. Aslanlardan ise korkmadı: neyle karşılaşacağını önceden sorup öğrenmişti. _(Liutprand, *Antapodosis* 6.5)_

**6. runler** · Canlı sahne **runler** (çekim: runler)

Bu uzak ülkelerden gelenlerin bir kısmı şehirde iz bıraktı. Ayasofya’nın üst galerisindeki mermer korkuluğa İskandinav run harfleriyle bir yazı kazınmıştır; bugün okunabilen tek parça “…ftan”, yani Halfdan adıdır. Yazıyı büyük olasılıkla imparatorun İskandinav muhafız birliği Vareglerden biri kazıdı.

> **Biliyor muydunuz?** 1975’te karşıdaki kuzey galerisinin bir nişinde ikinci bir run yazısı görüldü. Orada da kısa bir ad okunuyor: Ári ya da Árni. _(M. G. Larsson, *Fornvännen* 84 (1989))_

**7. aforoz** · Canlı sahne **aforoz-1054** (çekim: aforoz)

16 Temmuz 1054 Cumartesi, Ayasofya’da ayin başlarken Kardinal Humbert ile iki papalık elçisi sunağa yürüdü, üstüne bir aforoz belgesi bıraktı ve çıktı. Bir altdiyakon peşlerinden koşup belgeyi geri vermek istedi; almadılar, belge yere düştü. Metin iki kiliseyi değil, Patrik Mihail Kerularios’u ve yandaşlarını hedef alıyordu. Birkaç gün sonra patriğin sinodu da elçileri aforoz etti. O gün kimse Hristiyanlığın ikiye bölündüğünü düşünmedi; kopuş, 1204’ün de ağırlığıyla, zamanla yerleşti.

> **Biliyor muydunuz?** Elçileri gönderen Papa IX. Leo nisanda ölmüştü; yetkilerinin o gün hâlâ geçerli olup olmadığı bugün de tartışılır. Karşılıklı aforozları Papa VI. Paulus ile Patrik Athenagoras ancak 7 Aralık 1965’te kaldırdı. _(The Great Schism: Medieval Myth?, Medievalists.net, 2026; Katolik-Ortodoks Ortak Bildirisi, 7 Aralık 1965)_

## IX. 1204 · 1081 – 1261

**Şehrin adı:** Konstantinopolis (Latinler için Constantinopolis)  
**Yönetenler:** I. Aleksios Komnenos (1081–1118) · Latin imparatorları (1204–1261) · VIII. Mikhail Palaiologos

**1. pantokrator** · Canlı sahne **pantokrator-hastanesi** (çekim: pantokrator)

II. İoannes Komnenos ile eşi Eirene’nin kurduğu Pantokrator Manastırı’nın, bugünkü Zeyrek Camii’nin, bir de hastanesi vardı. Ekim 1136 tarihli vakfiye elli yatağı beş koğuşa böler; her koğuşun hekimini, yatakların örtüsünü, haftada iki yıkanmayı tek tek yazar. Kadınlar koğuşunda bir kadın hekim de çalışırdı. Binadan bugüne bir şey kalmadı; hastaneyi yalnız bu belgeden tanıyoruz.

> **Biliyor muydunuz?** Vakfiye ayrıntıyı seviyordu: hastanenin üç ocağına yılda yirmi araba kömür, her yatağa hasır, döşek, yastık ve örtü, kışın da iki battaniye daha ayrılmıştı. _(P. Gautier, *Revue des études byzantines* 32 (1974))_

**2. mahalleler** · Harita **halic** (4.8×3.4 km) · katmanlar: theodosius, denizsurlari · işaretler: İtalyan mahalleleri

11. yüzyılın sonunda I. Aleksios Komnenos, Normanlara karşı Venedik donanmasının desteğini aldı ve karşılığında Venedikli tüccarlara Haliç kıyısında bir mahalle ile vergi ayrıcalıkları verdi. Zamanla kıyı Venedik, Pisa, Amalfi ve Ceneviz tüccarlarının mahalleleriyle doldu; 12. yüzyılın sonunda şehirde 60.000–80.000 yabancı yaşıyordu. İtalyanların zenginliğine duyulan öfke, 1182’de Latinlere karşı kanlı bir ayaklanmaya dönüştü.

**3. haclilar** · Canlı sahne **hacli-1204** (çekim: haclilar)

Kudüs’ü almak için yola çıkan Dördüncü Haçlı Seferi’nin ordusu, Venedik’e olan borcunu ödemek ve tahttan indirilmiş Bizans imparatoru ile oğlunu tahta çıkarmak için rotasını Konstantinopolis’e çevirdi. 12 Nisan 1204’te Haçlılar Venedik gemilerinden Haliç surlarına tırmanarak şehre girdi. Bunu üç gün süren bir yağma izledi.

**4. atlar** · Canlı sahne **atlar-1204** (çekim: atlar)

Yağmada şehrin yüzyıllardır biriktirdiği hazineler Avrupa’ya dağıldı. Hipodrom’u süsleyen dört yaldızlı at heykeli Venedik’e götürüldü; bugün San Marco Bazilikası’ndadır. Seferin önderlerinden, yaşlı ve kör Venedik Doçu Enrico Dandolo ise ertesi yıl şehirde öldü ve Ayasofya’ya gömüldü.

> **Biliyor muydunuz?** San Marco’nun “bronz” diye bilinen atları, yapılan analizlere göre aslında en az yüzde 96,67 bakırdır. _(Araştırma §9 [K66])_

**5. altinkapi** · Harita **yarimada** (7.8×5.6 km) · katmanlar: theodosius, blakherna, denizsurlari · işaretler: Altınkapı

Haçlılar şehirde bir Latin imparatorluğu kurarken Bizans soyluları İznik’e çekilip direnişi orada sürdürdü. 1261 yazında İznik İmparatorluğu’nun generali Aleksios Strategopulos, Latin garnizonu şehir dışındayken Konstantinopolis’i neredeyse rastlantıyla ele geçirdi. 15 Ağustos 1261’de VIII. Mikhail Palaiologos şehre Altınkapı’dan girdi; bu, kapıdan yapılan son zafer girişi oldu.

## X. Galata ve iki hisar · 1261 – 1453

**Şehrin adı:** Konstantinopolis (Türkler için artık İstanbul)  
**Yönetenler:** Palaiologoslar · Yıldırım Bayezid (1389–1402) · II. Mehmed

**1. ceneviz** · Harita **halic** (4.8×3.4 km) · katmanlar: theodosius, blakherna, denizsurlari, galata · çizilerek gelir: galata · işaretler: Galata Kulesi

Bizans, şehri geri almak için Venedik’in rakibi Ceneviz ile 1261’de Nymphaion Antlaşması’nı imzalamıştı. Bunun ardından Cenevizliler Haliç’in kuzey kıyısındaki Galata’ya yerleşti. Koloni zamanla izin almadan genişleyip kendi surlarını yaptı ve 1348’de surların tepesine “Kutsal Haç Kulesi”ni dikti. Bugün bu yapıyı Galata Kulesi adıyla tanıyoruz.

**2. deesis** · Görsel **deesis** (Ken Burns: in)

Palaiologoslar döneminde imparatorluk küçüldükçe başkent de boşaldı. 1330’larda şehri ziyaret ettiğini anlatan İbn Battûta, surların içinde bağlardan, bostanlardan ve köy gibi dağınık mahallelerden söz eder; 1347’de Kara Ölüm nüfusu bir kez daha azalttı. Yine de bu yoksullaşma çağında Bizans sanatı son bir kez parladı. Ayasofya’daki Deesis mozaiği bu dönemin eseridir.

_Görsel notu: Deesis mozaiği, Ayasofya, 1261’den sonra._

**3. kariye** · Canlı sahne **kariye-1320** (çekim: kariye)

Aynı dönemin öbür büyük eseri, surların yakınındaki Khora Manastırı’nın kilisesi, bugünkü Kariye Camii’dir. İmparatorun en yakın devlet adamı Theodoros Metokhites, 1315 ile 1321 arasında kiliseyi mozaik ve fresklerle bezetti. Kapının üstündeki mozaikte diz çökmüş, kilisesinin modelini İsa’ya uzatır. 1328’de imparator tahtını yitirince o da gözden düşüp sürüldü. Döndüğünde kendi onarttığı manastıra çekildi ve 1332’de orada öldü.

> **Biliyor muydunuz?** Metokhites kitaplığını da Khora’ya bırakmıştı. Sürgündeyken keşişlere yazdığı mektupta kitaplarına iyi bakmalarını istedi. _(I. Ševčenko, *The Kariye Djami* IV (1975))_

**4. hisarlar** · Canlı sahne **rumeli-hisari** (çekim: hisarlar)

Bu sırada Osmanlılar Anadolu’dan Balkanlara yayılmış, şehri dört bir yandan çevirmişti. Yıldırım Bayezid 1390’larda şehri yıllarca abluka altında tuttu ve Boğaz’ın Asya yakasına Anadoluhisarı’nı yaptırdı. 1452’de II. Mehmed de tam karşısına Rumelihisarı’nı dikti. Böylece Boğaz’ın en dar yeri, Dareios’un köprüsünün kurulduğu söylenen geçit, Osmanlıların denetimine girdi; buradan geçmek isteyen her gemi ya duracak ya da batırılmayı göze alacaktı.

> **Biliyor muydunuz?** Rumelihisarı bir yıl dolmadan yükseldi: yapımına 1452 baharında başlandı, aynı yıl bitti. Üç büyük kulesini Çandarlı Halil, Zağanos ve Saruca paşalar yaptırdı. _(Araştırma §10 [K16])_

**5. stin-poli** · Harita **yarimada** (7.8×5.6 km) · katmanlar: theodosius, blakherna, denizsurlari, galata

> στην Πόλι  
> “stin Poli”: Şehre, Şehir’de  
> — Rumların gündelik sözü

Türkler bu dönemde şehre artık İstanbul diyordu. Ad, Rumların gündelik konuşmada şehirden söz ederken kullandığı “stin Poli”, yani “Şehre, Şehir’de” sözünden türemişti. 1403’te şehri ziyaret eden Kastilyalı elçi Clavijo da Rumların buraya *Escomboli* dediğini yazar.

## XI. Elli üç gün · 6 Nisan – 29 Mayıs 1453

**Şehrin adı:** Konstantinopolis  
**Yönetenler:** XI. Konstantinos Palaiologos (1449–1453) · II. Mehmed (1451–1481)

**1. zincir** · Canlı sahne **halic-zinciri** (çekim: zincir)

Kuşatma 6 Nisan 1453’te başladı. Bizanslılar, Osmanlı donanmasının Haliç’e girmesini önlemek için limanın ağzına şehirden Galata’ya uzanan kalın bir zincir gerdi. İmparatorun sırdaşı Sphrantzes’in sayımına göre surları savunacak yalnızca 4.773 Rum ve 200 yabancı vardı. Karşılarında on binlerce kişilik bir ordu ve dökümcü Orban’ın döktüğü dev toplar duruyordu.

> **Biliyor muydunuz?** Haliç’i 1453’te kapattığı kabul edilen zincirin parçaları bugün İstanbul Arkeoloji Müzeleri’nde ve Rumelihisarı’nın bahçesinde sergileniyor. _(Araştırma §11 [K5][K16])_

**2. top-atesi** · Canlı sahne **halic-zinciri** (çekim: top-atesi)

Osmanlı topları en ağır ateşi, Lykos deresinin vadisine, surların en zayıf kesimine yöneltti. Denizde ise ilk başarı Bizans’ın oldu: 20 Nisan’da yardım getiren dört Hristiyan gemisi Osmanlı donanmasını yararak zincirin ardındaki limana sığındı. Bu yenilgi üzerine II. Mehmed donanma komutanı Baltaoğlu’nu görevden aldı.

**3. gemiler-karadan** · Canlı sahne **karadan-gemiler** (çekim: gemiler-karadan)

Zinciri aşamayan II. Mehmed cesur bir çözüme başvurdu. 21’i 22 Nisan’a bağlayan gece Osmanlı gemileri Boğaz kıyısında karaya çekildi, yağlanmış kızaklar üzerinde Galata’nın arkasındaki tepelerden aşırıldı ve Kasımpaşa’dan Haliç’e indirildi. Sabah olduğunda zincirin ardındaki limanda yetmiş kadar Osmanlı gemisi vardı.

**4. gemiler-harita** · Canlı sahne **karadan-gemiler** (çekim: gemiler-harita) · _[hesap]_

Gemilerin hangi yoldan geçtiği tam olarak bilinmiyor; kaynaklar genellikle Beşiktaş–Dolmabahçe kıyısından başlayıp Kasımpaşa’da biten bir güzergâhtan söz eder. Bugünkü arazi verilerine göre Boğaz’dan Haliç’e Galata surlarının dışından inen her yol, en az 70 metre yüksekliğinde bir sırtı aşmak zorundadır. Bu, yirmi katlı bir binanın yüksekliğine denk gelir.

**5. zonaro** · Canlı sahne **karadan-gemiler** (çekim: zonaro)

Haliç’e inen gemiler savunmayı derinden sarstı: zaten az olan askerler şimdi Haliç surlarına da dağıtılmak zorundaydı. Mayıs boyunca bombardıman, lağımlar ve kıtlık sürdü; kuşatılmışlar her olağandışı olayı bir alamet gibi okumaya başladı.

**6. lagim** · Canlı sahne **lagim-savasi** (çekim: lagim)

Savaş yer altında da sürdü. Zağanos Paşa’nın emrindeki madenciler, Sırbistan’ın Novo Brdo gümüş ocaklarından getirilmişti; Kaligaria’da, bugünkü Eğrikapı yakınında surun altına tünel kazıyorlardı. İlk lağım 16 Mayıs’ta bulundu. Savunmada bu işi Johannes Grant yönetiyordu: adamları toprağı dinleyip karşı tünel açtı, içeri girip direkleri ateşe verdi. Tavan, kazanların üstüne çöktü. 25 Mayıs’a kadar yeni lağımlar bulundu, hiçbiri suru yıkamadı.

> **Biliyor muydunuz?** Savunmada bulunan Jacopo Tetaldi on dört lağım sayar. Savunucuların tünellere duman verdiğini, su saldığını, kimi zaman da yer altında göğüs göğüse dövüştüğünü anlatır. _(E. Pears, *The Destruction of the Greek Empire* (1903), Tetaldi’den)_

**7. tutulma** · Harita **yarimada** (7.8×5.6 km) · katmanlar: theodosius, blakherna, denizsurlari, galata · ışık: gece · _[hesap]_

22 Mayıs akşamı Ay, şehrin üzerinde kararmış olarak doğdu: kısmi bir Ay tutulmasıydı. Hesaba göre tutulmanın en büyük anında Ay henüz ufkun altındaydı ve Asya yakasından tutulmuş hâlde yükseldi. Bunun şehrin sonunu bildiren bir kehaneti gerçekleştirdiği söylendi. Dört gün sonra şehri koyu bir sis kapladı; Kritovulos, sis kalkınca Ayasofya’nın kubbesinde görülen tuhaf ışığın Tanrı’nın şehri terk edişine yorulduğunu yazar.

> **Biliyor muydunuz?** Hesap (22 Mayıs 1453, Jülyen takvimi; yerel güneş saati): tutulma 17.40’ta başladı, en büyük anı 19.10’du; Ay’ın %77’si gölgedeydi ama Ay ufkun 2,8° altındaydı. Ay 19.23’te tutulmuş doğdu, Güneş 19.24’te battı; tutulma 20.39’da bitti. _(Hesap: Meeus, astronomy-engine ile denetlendi · Araştırma §11 [K6])_

**8. son-saldiri** · Canlı sahne **son-saldiri** (çekim: son-saldiri)

Saldırı 29 Mayıs’ta gece yarısından sonra başladı ve üç dalga hâlinde sürdü: önce düzensiz birlikler, ardından Anadolu askerleri, en son yeniçeriler. Kara surlarının savunmasını yöneten Cenevizli komutan Giovanni Giustiniani ağır yaralanıp çekilince savunma çöktü. Son imparator XI. Konstantinos Palaiologos’un nasıl öldüğü bilinmiyor; kaynakların çoğu onun surdaki gediğin ve kapının çevresinde öldüğünü yazar.

> **Biliyor muydunuz?** Hesap (29 Mayıs 1453, Jülyen takvimi; Gregoryen takvimle 7 Haziran): İstanbul’da Güneş yerel güneş saatiyle 04.27’de doğdu. Şafaktan önce gökte, güneyde 40° yükseklikte, %64’ü aydınlık, küçülen bir Ay vardı. _(Hesap: Meeus, astronomy-engine ile denetlendi)_

**9. giris** · Görsel **zonaro_giris** (Ken Burns: in)

II. Mehmed aynı gün şehre girdi ve doğruca Ayasofya’ya gitti. Yağmayı durdurdu, binaları kendi malı ilan etti; Ayasofya camiye çevrildi ve 1 Haziran’da orada ilk cuma namazı kılındı. Yirmi bir yaşındaki sultan artık “Fatih” diye anılıyordu ve kendini Roma imparatorlarının mirasçısı sayarak *Kayser-i Rûm* unvanını kullandı.

_Görsel notu: Fausto Zonaro, *Fatih’in İstanbul’a girişi*, 1903._

> **Biliyor muydunuz?** 29 Mayıs 1453 bir salı günüydü. Rumlar arasında salı o günden beri uğursuz sayılır. _(Araştırma §11 [K6])_

## XII. Yeniden kuruluş · 1453 – 1520

**Şehrin adı:** Kostantiniyye (halk dilinde İstanbul; söz oyunuyla İslambol)  
**Yönetenler:** II. Mehmed · II. Bayezid (1481–1512) · I. Selim (1512–1520)

**1. iskan** · Grafik: **hane1477** (yalnız kaynaklı noktalar)

Fetihten sonra şehir büyük ölçüde boşalmıştı. II. Mehmed önce gönüllü göçmenlere ev, bağ ve bahçe vaat etti; bu yeterli olmayınca Anadolu’nun ve Rumeli’nin dört bir yanından aileleri zorla getirtti. Kaçan Rumların dönmesine izin verildi ve 1454’te Gennadios Skholarios patrik yapıldı. 1477’de yapılan sayım, Galata’yla birlikte 16.324 hane olduğunu gösterir.

**2. katmanlar** · Harita **yarimada** (7.8×5.6 km) · katmanlar: theodosius, blakherna, denizsurlari, galata · işaretler: Topkapı Sarayı, Fatih Camii, Eski Saray, Bedesten, Yedikule, Eyüp

Yeni başkentin anıtları eski şehrin tam üzerine yükseldi. Topkapı Sarayı, Byzantion’un kurulduğu akropol tepesine; Fatih Camii, Konstantin’in gömülü olduğu Havariler Kilisesi’nin yerine yapıldı. Şehrin ortasında Eski Saray ile bugünkü Kapalıçarşı’nın çekirdeği olan Bedesten kuruldu, Altınkapı’nın arkasına Yedikule eklendi. Şehir, eski katmanlarının üzerine yeniden yazılıyordu.

**3. leonardo** · Görsel **leonardo** (Ken Burns: sag)

Fatih’in oğlu II. Bayezid de şehri büyütmeyi sürdürdü. 1502–1503 yıllarında Haliç’in iki yakasını birleştirecek bir köprü tasarımı aranırken Leonardo da Vinci bir öneri gönderdi: 240 metre kadar uzunlukta, tek kemerli bir taş köprü. Köprü hiçbir zaman yapılmadı.

_Görsel notu: Leonardo da Vinci’nin Haliç köprüsü taslağı, 1502._

> **Biliyor muydunuz?** 1492’de İspanya’dan kovulan Sefarad Yahudileri II. Bayezid döneminde şehre yerleşti. İstanbul’da basılan ilk kitap da onlardan çıktı: ibn Nahmias kardeşlerin İbranice bastığı *Arba’ah Turim* (1493; bazı araştırmacılara göre 1503–1504). _(Araştırma §12 [K127])_

**4. schedel** · Görsel **schedel** (Ken Burns: sol)

Osmanlı belgelerinde şehrin resmî adı, Arapça Qusṭanṭīniyya’dan gelen *Kostantiniyye* oldu. Halk ise ona İstanbul demeyi sürdürdü. Bunların yanında bilinçli bir söz oyunu da doğdu: “İslam’ı bol” anlamına gelen *İslambol*. Aynı yıllarda Avrupa’da basılan Nürnberg Kroniği ise şehri hâlâ Konstantinopolis diye gösteriyordu.

_Görsel notu: Nürnberg Kroniği’nde Konstantinopolis, 1493._

**5. deprem-1509** · Canlı sahne **deprem-1509** (çekim: deprem-1509)

10 Eylül 1509 gecesi şehir büyük bir depremle sarsıldı. Dönemin tarihçisi Rûhî 109 mescidin yıkıldığını yazar, ama sonraki araştırmalar bu kadar yıkımı doğrulayamadı; minarelerin çoğu hasar gördü, surların onlarca burcu yıkıldı ya da çatladı. Artçılar haftalarca sürdü. Halk evine dönmeye korktu, bahçelerde ve meydanlarda çadırlarda yattı. Bu felaket *kıyamet-i suğra*, “küçük kıyamet” diye anıldı.

> **Biliyor muydunuz?** Onarım için Anadolu’dan ve Rumeli’den on binlerce işçi ve binlerce usta getirildi, her haneden 22 akçe toplandı. Şehir surlarının onarımı 29 Mart 1510’da başladı, 1 Haziran’da bitti. _(K. Sawai, *Mediterranean World* 22 (2015))_

## XIII. Silüetin doğuşu · 1520 – 1600

**Şehrin adı:** Kostantiniyye (onur adları Dersaadet, Âsitâne)  
**Yönetenler:** I. Süleyman (1520–1566) · II. Selim · III. Murad · Mimar Sinan (1539–1588)

**1. siluet-bizans** · Silüet, Salacak’tan: **bizans**

Şehrin yüzündeki değişimi görmek için karşı kıyıya, Üsküdar’daki Salacak’a geçelim. 1453’te Tarihî Yarımada’nın tepelerinde yükselen en büyük yapı Ayasofya’nın kubbesiydi; çevresinde Bizans’tan kalan yapılar vardı.

**2. siluet-fatih** · Silüet, Salacak’tan: **bayezid**

Camiye çevrilen Ayasofya’ya minareler eklendi. Ardından dördüncü tepede Fatih Camii, üçüncü tepede II. Bayezid’in camisi yükseldi. Silüette ilk Osmanlı kubbeleri belirmeye başladı.

**3. siluet-sinan** · Silüet, Salacak’tan: **sinan** · _[şematik]_

Bugün tanıdığımız silüeti ise büyük ölçüde Mimar Sinan çizdi. 1539’dan 1588’deki ölümüne kadar yarım yüzyıl boyunca saray başmimarı olan Sinan, şehrin tepelerini birer birer büyük camilerle taçlandırdı. Şehzade (1548), Süleymaniye (1557) ve Rüstem Paşa camileri bunların başında gelir; Ayasofya’ya da destek duvarları ve minareler ekledi.

**4. suleymaniye-santiye** · Canlı sahne **suleymaniye-santiye** (çekim: suleymaniye-santiye)

Süleymaniye’nin yapımı 1550’de başladı. Yalnız defterleri kalan son beş buçuk yılda iki milyon altı yüz binden çok iş günü harcandı. Çalışanların yarıdan çoğu ücretliydi; yanlarında acemi oğlanlar ve az sayıda forsa vardı. Ücretler her haftanın sonunda deftere işlendi ve bu defterlerin büyük bölümü bugün elimizde. 3.523 ustanın adını sayarlar: yarıya yakını Müslüman, yarıdan biraz fazlası Hristiyandı.

> **Biliyor muydunuz?** Kubbe kapanıp yazısı yazıldığında iskele hâlâ içerideydi. Sinan’ı çekemeyenler padişaha bunun kusur gizlemek için olduğunu, kubbenin duracağının şüpheli olduğunu anlattı. _(Sai Mustafa Çelebi, *Tezkiretü’l-bünyân*)_

**5. suleymaniye-ic** · Canlı sahne **suleymaniye-ic** (çekim: suleymaniye-ic)

Cami 1557’de açıldı. İçeride yükü dört fil ayağı taşır; yanlardaki pencereli büyük duvarların altında dört yekpare granit sütun durur. Süs azdır: çini yalnız mihrabın çevresinde ve bazı pencerelerin üstünde kullanıldı, taş yüzeyler yalın bırakıldı. Kubbeye, gökleri ve yeri yerinde tutanı anan bir ayet yazıldı.

> **Biliyor muydunuz?** Kaynaklara göre dört sütunun biri İstanbul’da Kıztaşı yakınından, biri İskenderiye’den gemiyle, biri Baalbek’ten, biri de saray bahçesinden getirildi. _(Sai Mustafa Çelebi, *Tezkiretü’l-bünyân*)_

**6. kahvehane** · Canlı sahne **kahvehane-1555** (çekim: kahvehane)

O yıllarda Tahtakale’de şehrin alışık olmadığı bir yer açıldı. Tarihçi Peçevî, Halepli Hakem ile Şamlı Şems’in 1554–1555’te birer büyük dükkân tutup kahve satmaya başladığını yazar. Gelenlerin kimi kitap okuyor, kimi tavla ya da satranç oynuyor, kimi şairlerin yeni gazellerini dinliyordu. Kahvehane öyle tutuldu ki bir süre sonra oturacak yer bulmak güçleşti.

> **Biliyor muydunuz?** III. Murad kahvehaneleri kapattırmak istediyse de emri uygulanamadı. _(Araştırma §13 [K88][K128])_

**7. lorichs** · Video: **lorichs**

Danimarkalı ressam Melchior Lorichs 1559’da Haliç’in karşısından, Galata’dan bakarak şehrin on bir metreyi aşan bir panoramasını çizdi. Süleymaniye’nin yeni tamamlandığı yıllara ait bu çizim, silüetin oluştuğu anın eşsiz bir tanığıdır. Bu sitedeki levhalar da onun 1902’de yapılan tıpkıbasımından alındı.

**8. sinan-portre** · Görsel **lokman_sinan** (Ken Burns: in)

Sinan, Kayseri yöresinde Hristiyan bir ailede doğdu. 1512’de devşirme olarak İstanbul’a getirildi, yeniçeri ocağında yetişti ve seferlerde askerî mühendis olarak ün kazandı. Öldüğünde Süleymaniye’nin yanında, kendi yaptığı sade bir türbeye gömüldü. Bu yüzyılda şehrin onur adları da çoğaldı: *Dersaadet*, “Mutluluk Kapısı”; *Âsitâne*, “Eşik”; *Pâyitaht*, “Tahtın ayağı”.

_Görsel notu: Ölçü çubuklu ak sakallı figür Mimar Sinan olarak bilinir: Kanuni’nin türbesinin yapımı, 1579 minyatürü._

**9. kubbealti** · Canlı sahne **kubbealti** (çekim: kubbealti)

Topkapı’nın ikinci avlusunda, Kanuni’nin ilk yıllarında yenilenen kubbeli odada devlet haftada dört gün toplanıyordu. Sadrazam, vezirler, kazaskerler, defterdarlar ve nişancı şafakta yerlerini alır; hem devlet işlerini görüşür hem şikâyetleri dinlerdi. Kadın erkek, Müslüman ya da gayrimüslim, davası olan arzuhalini buraya kadar getirebilirdi. Padişahlar Fatih’ten beri divana başkanlık etmeyi adım adım bırakmıştı; Kanuni de toplantılara katılmıyordu. Ama yukarıda, Adalet Kulesi’ne açılan kafesli bir pencere vardı; padişah dilerse arkasına geçer, görünmeden dinlerdi.

> **Biliyor muydunuz?** Pencereden ilk söz eden, sonradan nişancı olan Celâlzade Mustafa Çelebi’dir. Ona göre padişah vezirlerin oturduğu divanhaneyi ara sıra buradan izler, işlerin doğru yürüyüp yürümediğine kendi gözüyle bakardı. _(Celâlzade Mustafa Çelebi’den aktaran Gülru Necipoğlu, *Architecture, Ceremonial, and Power* (1991))_

**10. saray-mutfagi** · Canlı sahne **topkapi-mutfak** (çekim: saray-mutfagi)

1574’te çıkan bir yangın saray mutfaklarını harap etti; onarımı Mimar Sinan üstlendi. Yan yana on birimin her birinde önde hazırlık yeri, arkada yemeğin piştiği ocaklar vardı. Yamaklar, kalfalar ve ustalar bu kazanlardan her gün en az dört beş bin kişiye yemek çıkarırdı. Divan günlerinde siniler yalnız vezirlere gitmezdi: davası için avluda bekleyen halk da, askerler de saray yemeğinden payını alırdı.

> **Biliyor muydunuz?** Yeniçerilere maaşlarının dağıtıldığı ulufe günlerinde bu sayı on beş bini bulabiliyordu. Zehre karşı bir önlem olarak, pişen yemekleri önce aşçılar, sonra çaşnigir tadardı. _(Fatma Sedes, “Topkapı Palace Kitchens… Matbah-ı Amire”, *Aydın Gastronomy* 9/2 (2025))_

**11. rasathane** · Canlı sahne **rasathane** (çekim: rasathane)

1577’de astronom Takiyüddin Tophane sırtında bir rasathane kurdu; Danimarka’da Tycho Brahe’nin Uraniborg’u da aynı yıllarda yükseliyordu. Aynı yıl gökte büyük bir kuyruklu yıldız göründü, ardından veba geldi. Biyografi yazarı Atâî’ye göre Şeyhülislam Kadızade, yıldızları gözlemenin felaket getireceğini söyledi; yapı Ocak 1580’de padişahın emriyle yıktırıldı.

**12. senlik** · Canlı sahne **senlik-1582** (çekim: senlik)

1582 yazında III. Murad, oğlu Mehmed’in sünneti için eski Hipodrom’da, Atmeydanı’nda elli günü aşan bir şenlik düzenledi. Loncalar işliklerini arabalara kurup meydandan geçti: camcılar ocağın başında, hamamcılar tekerlekli bir hamamın içinde çalışıyordu; mimarlar Süleymaniye’nin bir maketini taşıdı. Padişah alayları İbrahim Paşa Sarayı’na eklenen köşkten izledi. O günler *Sûrnâme-i Hümâyun*’un minyatürlerinde bugün de görülebiliyor.

> **Biliyor muydunuz?** Alayların en gösterişli parçası nahıllardı: iskeletine balmumundan çiçek ve meyve dizilen, bereketi simgeleyen ağaçlar. En büyüklerini kalabalık bir ekip taşır, dört yandan iplerle doğrulturdu. _(A. T. Demirbaş, *MSGSÜ Sosyal Bilimler* 24 (2021); taşınışı için John Covel’in günlüğü, Edirne şenliği, 1675)_

## XIV. Lale ve yangın · 1600 – 1808

**Şehrin adı:** Kostantiniyye (sikkelerde İslambol)  
**Yönetenler:** I. Ahmed (1603–1617) · III. Ahmed ve Nevşehirli İbrahim Paşa · III. Selim

**1. sultanahmet** · Silüet, Salacak’tan: **yenicami**

17. yüzyılın başında I. Ahmed, Hipodrom’un kenarında, Bizans Büyük Sarayı’nın kalıntıları üzerinde altı minareli bir cami yaptırdı. Mimar Sedefkâr Mehmed Ağa’nın eseri olan Sultanahmet Camii 1617’de tamamlandı. Silüetin son büyük parçası ise 1665’te Eminönü’nde bitirilen Yeni Cami oldu.

**2. yangin** · Silüet, Salacak’tan: **yenicami** + yangın ışığı

Evlerinin çoğu ahşap olan İstanbul’un en büyük düşmanı yangındı; neredeyse her kuşak büyük bir yangın gördü. Temmuz 1660’ta kırk dokuz saat süren yangında şehrin üçte ikisi kül oldu. Düzenli bir itfaiyenin ilk adımı ancak 1720’de atıldı: Müslüman olup Gerçek Davud adını alan Fransız asıllı bir mühendisin yaptığı tulumbalarla, yeniçeri ocağı içinde bir tulumbacı birliği kuruldu.

> **Biliyor muydunuz?** 17. yüzyılın ortası için verilen rakamlara göre şehre her yıl 4 milyon koyun ve 3 milyon kuzu sürülür, günde 500 ton un tüketilirdi. _(Araştırma §13–§14 [K91])_

**3. levni** · Görsel **surname22b** (Ken Burns: in)

1718’den 1730’a uzanan Lale Devri’nde Sadrazam Nevşehirli İbrahim Paşa’nın yönetimi altında Batı’yla ilk yakınlaşma başladı. Kâğıthane’deki Sadabad köşklerinde eğlenceler düzenlendi, lale merakı tutkuya dönüştü; nakkaş Levnî dönemin şenliklerini minyatürlerine geçirdi. 1729’da İbrahim Müteferrika’nın matbaası ilk kitabını bastı: iki ciltlik Arapça-Türkçe sözlük *Vankulu Lügati*. Dönem 1730’da Patrona Halil İsyanı’yla kapandı.

_Görsel notu: Levnî, *Surnâme-i Vehbî*, 1720 şenliği._

**4. deprem-1766** · Canlı sahne **deprem-1766** (çekim: deprem-1766)

22 Mayıs 1766 sabahı, kurban bayramının üçüncü günü, büyük bir deprem şehri vurdu. Fatih’in 1470’te biten camisinin kubbesi çöktü, minareleri yıkıldı. Namaz bitmiş, kalabalık dağılmıştı; yine de yüzden fazla medrese öğrencisinin enkaz altında kaldığı yazılır. Hassa mimarları şehrin yapılarını tek tek dolaşıp hasarı kayda geçirdi. III. Mustafa camiyi başka bir planla yeniden yaptırdı: bugünkü Fatih Camii, 1771’de açılan bu ikinci yapıdır.

> **Biliyor muydunuz?** Şadırvanlı avlu, taçkapı ve minarelerin alt kısımları ise Fatih’in yapısından kaldı. _(TDV İslâm Ansiklopedisi, “Fâtih Camii ve Külliyesi”)_

## XV. Köprü, buhar, tünel · 1808 – 1908

**Şehrin adı:** Kostantiniyye (1876 Anayasası’nda “İstanbul”)  
**Yönetenler:** II. Mahmud (1808–1839) · Abdülmecid · Abdülaziz · II. Abdülhamid

**1. vaka-i-hayriye** · Canlı sahne **vaka-i-hayriye** (çekim: vaka-i-hayriye)

19. yüzyıl İstanbul için modernleşme yüzyılı oldu ve top sesleriyle başladı. Haziran 1826’da II. Mahmud’un talimli yeni birliğine karşı çıkan yeniçeriler, kazanlarını Etmeydanı’na taşıdı; bu, başkaldırı demekti. 15 Haziran’da topçular, medrese öğrencileri ve mahalle halkı kışlaları kuşattı. Kapı topla açıldı, ahşap odalar yandı ve dört buçuk yüzyıllık ocak ortadan kalktı. Dönemin tarihçileri bu güne *Vaka-i Hayriye*, “Hayırlı Olay” dedi.

> **Biliyor muydunuz?** “Kazan kaldırmak” deyimi buradan kalmadır. Her ortanın yemeği büyük bir kazanda pişerdi; kazanın meydana çıkarılması padişahın yemeğini, yani buyruğunu geri çevirmek anlamına gelirdi. _(K. Beydilli, “Vak‘a-i Hayriyye”, *TDV İslâm Ansiklopedisi* 42)_

**2. galata-koprusu** · Canlı sahne **galata-koprusu** (çekim: galata-koprusu)

Yeniçeri ocağının kalkmasını 1839’da Gülhane’de okunan Tanzimat Fermanı izledi; devlet ve başkent köklü bir dönüşüme girdi. 1845’te Karaköy ile Eminönü arasına ilk Galata Köprüsü kuruldu. Köprüden geçmek paralıydı: iki ucunda beyaz önlüklü tahsildarlar durur, yayadan, yük taşıyandan ve arabadan ayrı ücret alırdı. Köprü parası ancak 31 Mayıs 1930’da kaldırıldı.

**3. abdullah** · Canlı sahne **galata-koprusu** (çekim: abdullah)

Boğaz’ın iki yakası da buharla birbirine yaklaştı. 1851’de kurulan Şirket-i Hayriye, Osmanlı Devleti’nin ilk anonim şirketiydi. İngiltere’den getirttiği yandan çarklı vapurlar 1854’te Üsküdar’a ilk seferini yaptı ve vapur kısa sürede İstanbullunun gündelik hayatının parçası oldu.

**4. selimiye** · Canlı sahne **selimiye-hastanesi** (çekim: selimiye)

1854’te Kırım Savaşı’na giren İngiltere, Üsküdar’daki Selimiye Kışlası’nı askerî hastane olarak kullandı. Florence Nightingale ile otuz sekiz hemşire 4 Kasım’da geldiğinde koğuşlar dolmuş, yaralılar koridorlara yatırılmıştı. Nightingale geceleri elinde katlanır bir fenerle yatakların arasında dolaşırdı; “Lambalı Kadın” adı buradan kaldı. Ölümleri asıl azaltan ise ertesi bahar lağımların temizlenmesi ve koğuşların havalandırılması oldu.

> **Biliyor muydunuz?** Şubat 1855’te Selimiye’deki her yüz hastadan 42’si ölüyordu. Nightingale savaştan sonra bu sayıları grafiklere döktü ve askerlerin çoğunu yaraların değil, hastalığın öldürdüğünü gösterdi. _(National Army Museum, *Florence Nightingale*)_

**5. tunel** · Canlı sahne **tunel-1875** (çekim: tunel)

Karaköy’den Beyoğlu’na tırmanan dik yokuş da bir çözüm bekliyordu. 17 Ocak 1875’te iki semt arasında yeraltından işleyen Tünel açıldı. Londra metrosundan sonra dünyanın en eski ikinci yeraltı kent demiryolu olan Tünel, bugün de çalışmaktadır.

> **Biliyor muydunuz?** Boğaz’ın altından tren geçirme fikri Marmaray’dan en az 122 yıl eskidir: 1891’de Simon Préault, içinden buharlı trenlerin geçeceği bir tüp önerdi. _(Araştırma §15 [K114])_

**6. bedesten** · Canlı sahne **bedesten** (çekim: bedesten)

Eski şehirde ise alışverişin kalbi hâlâ Kapalıçarşı’ydı; onun kalbi de Fatih’in yaptırdığı on beş kubbeli Cevahir Bedesteni. Mücevher, silah ve antika burada satılır, tüccar parasını kalın duvarların içindeki mahzenlerde saklatırdı. Işık yalnız çatı altındaki küçük pencerelerden girer, yangın korkusuyla içeride tütün içilmezdi. 1870’lerde gelen İtalyan yazar Edmondo De Amicis burayı çarşıdan çok müzeye benzetti.

**7. orient-express** · Canlı sahne **orient-express** (çekim: orient-express)

Paris’ten İstanbul’a aktarmasız ilk tren 1 Haziran 1889’da yola çıktı; yolculuk 67 buçuk saat sürüyordu. 3 Kasım 1890’da Prusyalı mimar August Jasmund’un tasarladığı Sirkeci Garı açıldı. Orient Express’in yataklı ve yemekli vagonları diplomatları, tüccarları ve meraklı gezginleri üç gecede Haliç kıyısına indiriyordu. Vagonlar bugün akla gelen lacivert renkte değildi: cilalı tik ağacıyla kaplıydı, lacivert 1922’de geldi.

**8. payitaht** · Görsel **yenicami1895** (Ken Burns: in)

> “Devlet-i Osmaniyenin payitahtı İstanbul şehridir.”  
> — Kanun-ı Esasî, 1876

İlk Osmanlı anayasası Kanun-ı Esasî, 1876’da devletin başkentini resmî metinde “İstanbul” adıyla andı. 1874 sayımına göre şehrin nüfusu 827.750’ydi. Pera’da Avrupai mağazalar ve fotoğraf stüdyoları açılıyor, Sirkeci’ye trenler geliyordu; İstanbul bir dünya şehrinin görünümünü kazanıyordu.

_Görsel notu: Yeni Cami ve Eminönü, 1895 civarı fotokrom._

## XVI. İşgal ve kurtuluş · 1908 – 1923

**Şehrin adı:** Kostantiniyye / İstanbul (işgal kuvvetleri için Constantinople)  
**Yönetenler:** V. Mehmed Reşad · VI. Mehmed Vahdeddin

**1. bolgeler** · Harita **sehir** (11.5×8.2 km) · katmanlar: theodosius, galata · işaretler: Eski şehir, Pera–Galata, Kadıköy–Üsküdar

Birinci Dünya Savaşı’nı kaybeden Osmanlı Devleti’nin başkenti, Mondros Ateşkesi’nin ardından işgal edildi. 13 Kasım 1918’de İtilaf donanması İstanbul önlerine demirledi. Şubat 1919’da işgal yönetimi şehri üç polis bölgesine ayırdı: surların içindeki eski şehir Fransızlara, Pera ve Galata İngilizlere, Kadıköy ve Üsküdar İtalyanlara verildi. Resmî işgal 16 Mart 1920’de geldi.

**2. isgal-foto** · Görsel **isgal** (Ken Burns: sol)

İşgal, şehirde direnişi de doğurdu. 23 Mayıs 1919’da Sultanahmet Meydanı’nda İzmir’in işgaline karşı büyük bir miting düzenlendi. Aynı yıllarda Rusya’daki iç savaştan kaçan yaklaşık 150.000 Rus mülteci, nüfusu bir milyonu bulmayan şehre sığındı.

_Görsel notu: İşgal yıllarında Galata rıhtımı (fotoğrafın tarihi belirsiz)._

> **Biliyor muydunuz?** Beyoğlu’ndaki pasajın “Çiçek Pasajı” adı, yaygın anlatıya göre o yıllarda orada çiçek satan Rus mülteci kızlardan gelir. _(Araştırma §16 [K131] (yaygın anlatı))_

**3. kurtulus** · Görsel **kurtulus** (Ken Burns: in)

Kurtuluş Savaşı kazanılıp 24 Temmuz 1923’te Lozan Antlaşması imzalandıktan sonra İtilaf kuvvetleri şehri boşalttı. 6 Ekim 1923’te Türk birlikleri İstanbul’a girdi. Bir hafta sonra, 13 Ekim’de, Ankara yeni devletin başkenti oldu. Böylece 330’dan beri, yaklaşık bin altı yüz yıldır süren başkentlik sona erdi.

_Görsel notu: Türk birlikleri şehirde, 6 Ekim 1923._

## XVII. Metropol · 1923 – bugün

**Şehrin adı:** İstanbul

**1. ad** · Adlar sahnesi: **istanbul**

Cumhuriyet, halk dilinde yüzyıllardır yaşayan adı şehrin tek resmî adı yaptı. 1930’dan itibaren Türkiye yabancı ülkelerden de şehre İstanbul demelerini istedi. Değişiklik o kadar dikkat çekti ki 1953’te bir Amerikan şarkısının konusu oldu: “Istanbul (Not Constantinople)”.

**2. kopruler** · Harita **bogaz** (15.0×24.0 km) · katmanlar: kopruler · çizilerek gelir: kopruler · işaretler: Boğaziçi Köprüsü, Fatih Sultan Mehmet, Yavuz Sultan Selim

Boğaz’ın iki yakası 20. yüzyılda kalıcı olarak birleşti. Cumhuriyet’in ellinci yılında, 1973’te Boğaziçi Köprüsü açıldı; onu 1988’de Fatih Sultan Mehmet ve 2016’da Yavuz Sultan Selim köprüleri izledi. Fatih Sultan Mehmet Köprüsü, Dareios’un gemi köprüsünün geleneksel yerine çok yakındır: iki köprüyü aynı dar geçitte iki bin beş yüz yıl ayırır.

**3. nufus** · Grafik: **nufus** (yalnız kaynaklı noktalar)

İkinci Dünya Savaşı’ndan sonra İstanbul, Anadolu’dan büyük bir göç almaya başladı ve şehrin kenarlarında gecekondu mahalleleri yükseldi. Aynı yıllarda şehrin çok dilli yapısı da değişti: 6–7 Eylül 1955 olayları Rum nüfusunun göçünü hızlandırdı. 1950’de bir milyon kadar olan nüfus elli yılda on katına çıktı; bugün İstanbul’da on beş milyonu aşkın insan yaşıyor.

**4. bugun** · Görsel **panorama2014** (Ken Burns: sag)

29 Ekim 2013’te Marmaray, Boğaz’ın altından geçen ilk demiryolu olarak açıldı. Bu projenin kazısı Yenikapı’da Theodosius Limanı’nı, otuzdan fazla Bizans gemisini ve sekiz bin yılı aşkın bir köyü gün ışığına çıkarmıştı. Şehrin en yeni yapısı, en eski geçmişine açılan kapı oldu; hikâyemiz de başladığı yere, Yenikapı’ya döndü.

## Kapanış

**1. adlar** · Adlar sahnesi: **hepsi**

Yirmi yedi yüzyıl boyunca bu şehre kurucuları, fatihleri, tüccarları ve uzak komşuları onlarca ad verdi. Bu adların çoğu kendi çağıyla birlikte unutuldu. Geriye, Rumların “Şehre” deyişinden doğan İstanbul kaldı.

**2. sehrin-haritasi** · Şehrin haritası: dönem seçilir, yerlere dokunulur (aşağıda “Şehrin haritası”); altında katlanır künye

## Şehrin haritası

Kapanıştaki etkileşimli harita (`lib/tarih/atlas.ts`). Her dönemde o çağın yerleri; bir yere dokununca kamera
oraya iner ve aşağıdaki metin açılır. “Belgeselde izle”, yeri anlatan ana götürür.

### Byzantion · MÖ 7. yüzyıl – MS 330

Megaralı göçmenlerin Sarayburnu’na kurduğu Byzantion, dokuz yüzyıl boyunca orta büyüklükte bir Yunan şehri olarak kaldı ve zenginliğini Boğaz’dan geçen ticaretten aldı. 2. yüzyılın sonunda Septimius Severus şehri kuşatıp surlarını yıktırdı, ardından daha geniş bir alanda yeniden kurdurdu.

_Katmanlar: akropol, severus_

**Akropol** (bugün Topkapı Sarayı) · an: `akropol`  
Byzantion’un çekirdeği, üç yanı denizle çevrili Sarayburnu tepesindeki akropoldü. Çok sonra yazılmış bir anlatıya göre küçük şehir yirmi yedi kuleli bir surla çevriliydi. Aynı tepe, iki bin yılı aşkın bir süre sonra II. Mehmed’in yeni sarayına yer olacaktı.

**Kalkhedon** (bugün Kadıköy) · an: `kalkhedon`  
Megaralıların Asya yakasında kurduğu şehir, Herodotos’a göre Byzantion’dan on yedi yıl daha eskidir. Aynı yazarın aktardığına göre Pers komutanı Megabazos, karşıdaki çok daha elverişli yeri görmeden burayı seçtikleri için Kalkhedonluları “kör” saymıştı. 451’de burada toplanan Kalkhedon Konsili, şehrin adını Hristiyanlık tarihine de yazdırdı.

**Khrysopolis** (bugün Üsküdar) · an: `khrysopolis`  
Byzantion’un tam karşısında, Asya kıyısındaki iskele ve kasaba; adı “altın şehir” demektir. 18 Eylül 324’te Konstantin, Licinius’u burada yendi ve Roma dünyasının tek hâkimi oldu. Bu zafer, Byzantion’un başkent olma yolunu açtı.

**Severus’un şehri** (Hipodrom’un başlangıcı) · an: `severus-sur`  
Septimius Severus, iç savaşta rakibini destekleyen Byzantion’u uzun bir kuşatmadan sonra aldı ve cezalandırmak için surlarını yıktırdı. Kısa süre sonra fikrini değiştirdi: şehri yeniden imar ettirdi, surları batıya genişletti ve 203 dolaylarında bir hipodromun yapımını başlattı. Hipodrom’u Konstantin tamamlayacaktı.

### Konstantinopolis · 330 – 1453

Konstantin 330’da şehri Roma İmparatorluğu’nun yeni başkenti olarak açtı. 413’te tamamlanan kara surları şehri 1453’e kadar korudu; Ayasofya, Hipodrom ve saraylar bu surların içinde yükseldi. 1204’te Haçlıların yağmaladığı şehir 1261’de Bizans’a döndü, ama eski gücüne bir daha kavuşamadı.

_Katmanlar: eskikiyi, konstantin, theodosius, blakherna, denizsurlari, yollar, galata_

**Ayasofya** (537) · an: `ayasofya`  
Bugünkü yapı, 532’deki Nika ayaklanmasında yanan kilisenin yerine I. Justinianus’un yaptırdığı üçüncü Ayasofya’dır. Mimarları Trallesli Anthemios ile Miletli İsidoros’tu; 27 Aralık 537’de açılan kilise, dünyanın en geniş kapalı mekânıydı. Patriğin kilisesiydi ve imparatorlar burada taç giyerdi.

**Hipodrom** (bugün Sultanahmet Meydanı) · an: `hipodrom`  
Yaklaşık 430 metre uzunluğundaki araba yarışı pisti şehrin hem eğlence hem siyaset meydanıydı. Maviler ve Yeşiller adlı yarış tarafları burada imparatoru alkışlar ya da protesto ederdi; 532’deki Nika ayaklanması da burada başladı ve burada kanla bastırıldı. 1204’te Haçlılar, Hipodrom’u süsleyen bronz atları Venedik’e götürdü.

**Konstantin Sütunu** (bugün Çemberlitaş) · an: `anitlar`  
Konstantin kendi adını taşıyan forumun ortasına porfir taşından bir sütun diktirdi; tepesinde imparatorun heykeli duruyordu. Heykel 1106’da şiddetli bir fırtınada düştü. 1515 dolaylarında Osmanlılar gövdeyi demir çemberlerle sağlamlaştırdı; Türkçe adı Çemberlitaş buradan gelir.

**Havariler Kilisesi** (bugün Fatih Camii) · an: `katmanlar`  
Konstantin’in başlattığı kiliseyi oğlu II. Konstantius tamamladı ve babasını buraya gömdü. Mese’nin kuzey kolu üzerindeki kilise şehrin en kalabalık kiliselerinden biri oldu; imparatorların çoğu burada toprağa verildi. 1460’ların başında yıktırılan kilisenin yerine Fatih Camii yapıldı.

**Altınkapı** (bugün Yedikule) · an: `altinkapi`  
Kara surlarının Marmara ucundaki tören kapısı. Zaferle dönen imparator şehre bu kapıdan girer, Mese boyunca halkın alkışları arasında Büyük Saray’a kadar ilerlerdi. Bu kapıdan yapılan son büyük giriş, VIII. Mikhail Palaiologos’un 15 Ağustos 1261’de şehri Latinlerden geri alışıydı.

**Blakherna** (bugün Ayvansaray) · an: `kara-surlari`  
Kara surlarının Haliç’e indiği kuzey uçtaki saray semti. Komnenos hanedanı döneminde Blakherna Sarayı, şehrin doğu ucundaki eski Büyük Saray’ın yerini alarak imparatorların en sevdiği konut oldu. Yanındaki Blakherna Kilisesi, Meryem Ana’ya adanmış en önemli tapınak ve Ayasofya’dan sonra şehrin ikinci kilisesiydi.

**St. Romanos Kapısı** (bugün Topkapı) · an: `son-saldiri`  
Kara surlarının Lykos deresi vadisine indiği bu kesim savunmanın en zayıf yeriydi. 1453 kuşatmasında Osmanlıların büyük topu bu kapının karşısına kuruldu; Türkçe adı Topkapı buradan gelir. Geleneğe göre son imparator XI. Konstantinos, 29 Mayıs’ta bu kapının yakınında savaşarak öldü.

**Theodosius Limanı** (bugün Yenikapı) · an: `bugun`  
Lykos deresinin ağzında, poyraza karşı korunaklı bir koyda kurulan bu büyük ticaret limanı 5. ve 10. yüzyıllar arasında kullanıldı. Mısır’dan tahıl getiren gemiler yüklerini burada boşaltırdı. Liman zamanla dolarak karaya dönüştü ve 2004’teki Marmaray kazısına kadar toprağın altında kaldı.

**Galata** (Ceneviz kolonisi) · an: `ceneviz`  
Haliç’in kuzey kıyısındaki Galata, 1267’den sonra Bizans’ın müttefiki Cenevizlilere bırakıldı. Koloni zamanla kendi surlarını yaptı ve 1348’de bugün Galata Kulesi diye bilinen kuleyi dikti. Haliç’in ağzını kapatan zincirin bir ucu bu kıyıdaydı.

### Kostantiniyye · 1453 – 1923

II. Mehmed 1453’te aldığı şehri yeniden nüfuslandırdı ve Osmanlı Devleti’nin başkenti yaptı. Saray Bizans akropolünün bulunduğu tepeye, selâtin camileri şehrin tepelerine yerleşti; şehrin silüeti iki yüzyıl içinde yeniden çizildi. 19. yüzyılda köprüler ve Tünel, Haliç’in iki yakasını tek bir şehre bağladı.

_Katmanlar: theodosius, blakherna, denizsurlari, galata, galatakoprusu, tunel_

**Topkapı Sarayı** (1459) · an: `katmanlar`  
II. Mehmed, Byzantion’un akropol tepesinde 1459’da yeni bir sarayın yapımını başlattı. Önceleri “Yeni Saray” denen yapı yaklaşık dört yüzyıl boyunca padişahların konutu ve devletin yönetim merkezi oldu. 1856’da Abdülmecid sarayı Dolmabahçe’ye taşıdı; hazine ve kütüphane Topkapı’da kaldı.

**Ayasofya Camii** (1453) · an: `giris`  
II. Mehmed şehre girdiği gün Ayasofya’ya gitti; kilise camiye çevrildi ve 1 Haziran 1453’te ilk cuma namazı burada kılındı. Bin yıllık yapı yorgunluk belirtileri göstermeye başlayınca, II. Selim döneminde Mimar Sinan dış duvarlara payandalar ekleyerek onu güçlendirdi ve batı ucuna iki büyük minare yaptı.

**Sultanahmet Camii** (1609–1617) · an: `sultanahmet`  
I. Ahmed’in Hipodrom’un kenarında, Ayasofya’nın karşısında yaptırdığı cami. Mimarı, Sinan’ın öğrencisi Sedefkâr Mehmed Ağa’dır. İçini kaplayan binlerce İznik çinisi ve ağırlıkla mavi renkli süslemeler, ona Avrupa dillerindeki “Mavi Cami” adını verdi.

**Süleymaniye** (1550–1557) · an: `siluet-sinan`  
Kanuni Sultan Süleyman için Mimar Sinan’ın yaptığı külliye; kitabesine göre temeli 1550’de atıldı, cami 1557’de açıldı. Camiyi medreseler, darüşşifa, imaret, kervansaray ve hamam çevreler. Süleyman’ın ve Hürrem Sultan’ın türbeleri kıble duvarının arkasındadır; Sinan da hamilerinin yakınına, caminin kuzeyinde bugün kendi adını taşıyan caddenin kenarına gömüldü.

**Fatih Camii** (1463–1470) · an: `katmanlar`  
Havariler Kilisesi’nin yerine yapılan, şehrin ilk büyük selâtin külliyesi. 1463–1470 arasında yapılan ilk cami 1766 depreminde ağır hasar gördü; bugünkü yapı 1771’de farklı bir planla yeniden yapıldı.

**Kapalıçarşı** (1455’ten) · an: `katmanlar`  
II. Mehmed, şehrin ekonomisini canlandırmak için 1455–56 kışında bir bedestenin yapımını başlattı. Değerli malların saklandığı ve satıldığı bu kârgir yapının çevresinde zamanla üstü örtülü sokaklardan oluşan büyük bir çarşı büyüdü.

**Yedikule** (1450’lerin sonu) · an: `katmanlar`  
II. Mehmed, Altınkapı’nın arkasına yedi kuleli bir hisar yaptırdı. Hisar önce devlet hazinesi olarak kullanıldı, sonra uzun süre zindan oldu: genç padişah II. Osman 1622’de yeniçeriler tarafından burada öldürüldü.

**Eyüp Sultan** (1458) · an: `katmanlar`  
Hz. Muhammed’in sahabesi Ebu Eyyûb el-Ensârî’nin, 670’lerdeki Arap kuşatması sırasında burada öldüğüne inanılır. II. Mehmed fetihten yalnızca beş yıl sonra, 1458’de mezarın yanına bir külliye yaptırdı. Yeni padişahlar tahta çıkınca buraya gelir ve Osman Gazi’nin kılıcını kuşanırdı.

**Galata Köprüsü** (1845) · an: `galata-koprusu`  
Eminönü ile Karaköy arasındaki ilk köprü 1845’te, Abdülmecid’in annesi Bezmiâlem Valide Sultan’ın isteğiyle ahşaptan yapıldı. Köprüden geçmek paralıydı ve köprü parası ancak 1930’da kalktı. Aynı yerdeki köprü birkaç kez yenilendi; bugünkü köprü 1994’te açılan beşincisidir.

**Tünel** (1875) · an: `tunel`  
Karaköy’den Beyoğlu’na tırmanan dik yokuşun altında işleyen kısa yeraltı füniküleri 17 Ocak 1875’te açıldı. Londra metrosundan sonra dünyanın en eski ikinci yeraltı kent demiryoludur ve bugün de çalışır.

**Dolmabahçe Sarayı** (1856) · an: `gemiler-harita`  
Osmanlı donanmasının demirlediği bu koy 18. yüzyılda yavaş yavaş doldurularak padişahların bahçesi oldu; Dolmabahçe adı buradan gelir. Abdülmecid’in yaptırdığı Avrupa üslubundaki saray 1856’da tamamlandı ve saray halkı Topkapı’dan buraya taşındı.

### İstanbul · 1923’ten bugüne

1923’te başkent Ankara’ya taşındı ve İstanbul, bir imparatorluğun merkezi olmaktan çıkıp Cumhuriyet’in en büyük şehri oldu. 20. yüzyılın ikinci yarısında göçle büyüyen şehir surların çok ötesine taştı. Boğaz’ın iki yakasını bugün üç asma köprü ve denizin altından geçen tüneller birbirine bağlıyor.

_Katmanlar: theodosius, kopruler, galatakoprusu, tunel_

**Yenikapı** (Marmaray kazısı) · an: `bugun`  
Marmaray ve metro istasyonu için 2004’te başlayan kazı, Theodosius Limanı’nı ve içinde otuzdan fazla Bizans gemisini ortaya çıkardı. Kazının en alt katmanında sekiz bin yılı aşkın bir köyün izleri bulundu. 29 Ekim 2013’te açılan Marmaray, Boğaz’ın altından geçen ilk demiryoludur.

**Ayasofya** (müze 1935, cami 2020) · an: `ayasofya-ic`  
1931’de ibadete kapatılan Ayasofya, 1935’te Cumhuriyet’in müzesi olarak yeniden açıldı ve yıllarca Türkiye’nin en çok ziyaret edilen yapısı oldu. 2020’de yeniden camiye çevrildi; ilk cuma namazı 24 Temmuz 2020’de kılındı.

**Sultanahmet Meydanı** (eski Hipodrom) · an: `dikilitas`  
Bizans Hipodromu’nun yerindeki meydan. Pistin ortasını süsleyen anıtlardan üçü hâlâ yerinde duruyor: 390’da dikilen Mısır dikilitaşı, Delfi’den getirilen Yılanlı Sütun ve Örme Dikilitaş. Pistin güney ucundaki kemerli destek yapısının, Sphendone’nin alt bölümü de bugüne ulaştı.

**Kara surları** (413) · an: `kara-surlari`  
413’te tamamlanan kara surları bugün de Marmara’dan Haliç’e kadar Tarihî Yarımada’yı boydan boya keser. 1453’ten sonra askerî önemini yitiren surlar uzun süre şehrin batı sınırı olarak kaldı; İstanbul ancak 20. yüzyılda onların çok ötesine taştı. 1980’lerden beri süren geniş bir onarım programı yürütülüyor.

**Taksim** (Cumhuriyet Anıtı, 1928)  
İtalyan heykeltıraş Pietro Canonica’nın yaptığı Cumhuriyet Anıtı 8 Ağustos 1928’de Taksim Meydanı’nda açıldı. 1936’da Atatürk’ün daveti üzerine şehrin planını hazırlamaya başlayan Fransız şehirci Henri Prost’un kararıyla meydanın yanındaki eski Topçu Kışlası yıkıldı; yerinde bugün Gezi Parkı var.

**Boğaziçi Köprüsü** (1973) · an: `kopruler`  
Boğaz’ın iki yakasını birleştiren ilk köprü, Cumhuriyet’in ellinci yılında, 1973’te açıldı; tamamlandığında dünyanın en uzun açıklıklı dördüncü asma köprüsüydü. 2016’da adı 15 Temmuz Şehitler Köprüsü olarak değiştirildi. Onu 1988’de Fatih Sultan Mehmet, 2016’da Yavuz Sultan Selim köprüleri izledi.

---

Toplam: 17 bölüm, 104 an, 41 kart.
