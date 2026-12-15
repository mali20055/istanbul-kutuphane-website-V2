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
> — Herodotos, *Tarih* · MÖ 5. yüzyıl

Herodotos kitabının ilk cümlesinde yaptığı işi *historíē*, yani “araştırma” diye tanımlar; Batı dillerinde “tarih” anlamına gelen sözcük buradan türemiştir. Boğaz’a kurulan ilk köprüyü bize anlatan da bu kitaptır.

**3. ucus** · Video: **ucus**

İstanbul Boğazı, Karadeniz’i Marmara’ya bağlayan otuz bir kilometrelik bir su yoludur. En dar yerinde iki kıyıyı yalnızca yedi yüz metre kadar ayırır. Asya ile Avrupa’nın bu kadar yaklaştığı bu geçit, şehrin bütün tarihini belirleyecektir.

**4. sahne** · Harita **yarimada** (7.8×5.6 km)

Boğaz’ın güney ucunda, üç yanı suyla çevrili bir burun uzanır: kuzeyinde Haliç, doğusunda Boğaz, güneyinde Marmara vardır. Yalnızca batı yanı karaya açıktır. Bu yüzden şehrin yüzyıllar boyunca yapılan bütün büyük surları, o tek kara cephesini kapatmak için kurulacaktır.

> **Biliyor muydunuz?** Byzantion’un ilk zenginliği balıktan geldi. Strabon’un anlattığına göre Karadeniz’den inen palamut sürüleri Kalkhedon kıyısındaki beyaz bir kayadan ürküp karşı kıyıya yönelir, akıntı da onları Haliç’e sürerdi. Orada balık elle tutulacak kadar boldu. _(Strabon, *Geographika* 7.6.2)_

## I. Tarih öncesi · ~250.000 yıl önce – MÖ ~1000

**Şehrin adı:** adı yok (Plinius’a göre burunda bir yer: Lygos)

**1. yarimburgaz** · Görsel **yarimburgaz** (Ken Burns: in) · _[tartışmalı]_

İstanbul topraklarındaki en eski insan izleri, Küçükçekmece Gölü’nün kuzeyindeki Yarımburgaz Mağarası’nda bulundu. Kazılarda çakmaktaşından aletlerle birlikte beş binden fazla mağara ayısı kemiği çıktı. Kemiklerde alet izi yoktur: insanlar ayıları avlamamış, mağarayı onlarla farklı mevsimlerde paylaşmış olmalıdır. Buluntuların yaşı kesin değildir; aşağı yukarı 250.000 ile 180.000 yıl öncesine tarihlenir.

> **Biliyor muydunuz?** Yarımburgaz Mağarası 1971’de *Ali Baba ve Kırk Haramiler* filminde hazine mağarası olarak kullanıldı. Sonraki dizi çekimleri sırasında mağaradaki Bizans dönemi freskleri kazınarak tahrip edildi. _(Araştırma §1 [K10])_

**2. yenikapi-koy** · Harita **yenikapi** (4.6×3.3 km) · katmanlar: eskikiyi · çizilerek gelir: eskikiyi · işaretler: Yenikapı

Tarihî Yarımada’nın en eski yerleşmesi ise Yenikapı’da, bugünkü deniz seviyesinin altında ortaya çıktı. Sekiz bin yılı aşkın bu köyde ahşap kulübelerin izleri ve ölülerin cenin biçiminde kıvrılarak gömüldüğü mezarlar bulundu. Haritadaki altın çizgi Bizans çağındaki kıyıyı gösterir; o kıyının önü bugün dolgu ve karadır.

**3. ayak-izleri** · Görsel **ayakizleri** (Ken Burns: yukari)

Yenikapı’da, yumuşak kil üzerinde bırakılmış yüzlerce ayak izi de korunmuştu; bu, dünyada az rastlanan bir buluntudur. Bütün bu keşifler planlı bir arkeoloji projesinin değil, 2004’te başlayan Marmaray ve metro inşaatının ürünüdür. Kazılar 2013’e kadar sürdü.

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

> **Biliyor muydunuz?** Bizans İmparatorluğu’nun halkı kendine her zaman “Romalı” dedi. Devlete “Bizans” adını, imparatorluk yıkıldıktan bir asır sonra, 1555’te Alman tarihçi Hieronymus Wolf verdi. Ad, bu küçük koloniden geliyordu. _(Araştırma §2 [K3][K4])_

**4. sikke** · Görsel **sikke** (Ken Burns: in)

Byzantion’un MÖ 5. ve 4. yüzyıllarda bastığı gümüş sikkelerde, bir yunusun üzerinde duran bir boğa görülür. Boğa genellikle efsanede Boğaz’ı yüzerek geçen Io’ya ve “öküz geçidi” anlamına gelen Bosporos adına bağlanır. Yunus ise şehri geçindiren denizi ve balığı simgeler.

## III. Pers köprüsü · MÖ 513 – MÖ 478

**Şehrin adı:** Byzantion (Pers egemenliğinde)  
**Yönetenler:** I. Dareios (MÖ 522–486) · Megabazos · Otanes

**1. dareios** · Video: **bogaz**

MÖ 513’te Pers kralı I. Dareios, Karadeniz’in kuzeyindeki bozkırlarda yaşayan İskitlere karşı büyük bir sefer başlattı. Asya’dan Avrupa’ya geçmek isteyen ordunun önünde tek bir engel vardı: Boğaz.

**2. orta-nokta** · Harita **herodot** (13.0×20.5 km) · katmanlar: herodot · çizilerek gelir: herodot · işaretler: Byzantion, Hieron, Yarı yol · _[hesap]_

> “…hesabım doğruysa, Byzantion ile Karadeniz ağzındaki tapınağın tam ortasında.”  
> — Herodotos, *Tarih*

Herodotos köprünün yerini bu sözlerle tarif eder. Su yolu boyunca ölçüldüğünde bu yarı yol, Boğaz’ın en dar geçidinin bir buçuk kilometre kadar kuzeyine düşer. Üç buçuk yüzyıl sonra yazan Polybios ise köprünün en dar yerde, Avrupa yakasındaki Hermaion burnunda kurulduğunun söylendiğini aktarır. Bu burun geleneksel olarak bugünkü Rumelihisarı’nın yeri sayılır.

**3. gemi-koprusu** · Harita **dar** (2.6×2.2 km) · katmanlar: gemikoprusu · çizilerek gelir: gemikoprusu · _[şematik]_

Köprüyü Samoslu Yunan mühendis Mandrokles kurdu. Bu, taş bir köprü değil, yan yana bağlanmış gemilerin üzerine döşenmiş bir yoldu. Herodotos köprünün uzunluğunu vermez; bu geçidin genişliği bugün yedi yüz metre kadardır.

> **Biliyor muydunuz?** Boğaz’ı köprüyle geçen bilinen ilk hükümdar bir Pers kralıydı. Herodotos’a göre köprüden geçen ordu 700.000 kişiydi ve ona 600 gemilik bir donanma eşlik ediyordu. Modern tarihçiler bu rakamları büyük ölçüde abartılı bulur. _(Herodotos 4.87–88)_

**4. dareios-resim** · Görsel **darius** (Ken Burns: sag)

Dareios geçişten önce Boğaz kıyısına beyaz mermerden iki dikili taş diktirdi. Birine çivi yazısıyla, öbürüne Yunan harfleriyle ordusundaki bütün kavimlerin adlarını yazdırdı. Herodotos’a göre Byzantionlular bu taşları sonradan şehre taşıyıp Artemis Orthosia sunağında kullandı.

_Görsel notu: Dareios’un ordusu köprüde: 1850’de yayımlanmış bir kitap için hayal edilmiş sahne._

**5. mandrokles** · Harita **dar** (2.6×2.2 km) · katmanlar: gemikoprusu · işaretler: Rumelihisarı, Anadoluhisarı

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

**1. severus-kusatma** · Harita **severus** (2.7×2.1 km) · katmanlar: akropol · ışık: yangin

Byzantion, MS 1. yüzyılda Roma İmparatorluğu’na katıldı ve Latince adıyla Byzantium oldu. 193’te taht için iç savaş çıktığında şehir, Septimius Severus’a karşı rakibi Pescennius Niger’in tarafını tuttu. Severus’un orduları şehri üç yıl boyunca kuşattı. Çağın tarihçisi Cassius Dio’ya göre savunanlar, atacak taşları tükenince surlardan bronz heykeller fırlattılar.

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

**2. acilis330** · Görsel **mozaik** (Ken Burns: in)

Şehir 11 Mayıs 330’da büyük törenlerle açıldı. Resmî adı *Nova Roma*, yani “Yeni Roma”ydı. Ne var ki halk şehri kurucusunun adıyla anmayı tercih etti: *Konstantinopolis*, “Konstantin’in şehri”. Bu ad, farklı dillerde bin altı yüz yıl yaşayacaktı.

_Görsel notu: Konstantin şehri, Justinianus Ayasofya’yı Meryem’e sunar: Ayasofya’nın güneybatı girişindeki 10. yüzyıl mozaiği._

**3. anitlar** · Harita **severus** (2.7×2.1 km) · katmanlar: konstantin, yollar · çizilerek gelir: yollar · işaretler: Konstantin Sütunu, Milion, Hipodrom, Ayasofya

Konstantin yeni başkenti bir imparatorluk merkezine yaraşır anıtlarla donattı. Forumunun ortasına, tepesinde kendi heykelinin durduğu porfir bir sütun diktirdi: bugün Çemberlitaş diye bilinen sütun. İmparatorluğun bütün yollarının ölçüldüğü sıfır noktası Milion da bu dönemde kuruldu. Şehrin ana caddesi Mese, bugünkü Divanyolu’nun izinden giderdi.

**4. hipodrom** · Hipodrom planı: pist, spina, Dikilitaş, Yılanlı Sütun, Örme Dikilitaş

Severus’un başlattığı Hipodrom da büyütüldü. Yaklaşık 450 metre uzunluğundaki bu araba yarışı pisti on binlerce seyirci alıyordu ve şehrin hem eğlence hem siyaset meydanı oldu. Pistin ortası imparatorluğun dört bir yanından getirilen anıtlarla süslendi: Delfi’den Yılanlı Sütun, 390’da da Mısır’daki Karnak’tan bir firavun dikilitaşı.

> **Biliyor muydunuz?** Sultanahmet’teki Dikilitaş, şehrin kendisinden yaklaşık 800 yıl daha yaşlıdır: Firavun III. Thutmose onu MÖ 1450 dolaylarında Karnak’taki tapınağın önüne diktirmişti. _(Araştırma §6 [K36])_

**5. dikilitas** · Görsel **dikilitas** (Ken Burns: sol)

Dikilitaşı Hipodrom’a diktiren I. Theodosius, kaidedeki kabartmada imparator locasında otururken görülür. 395’te Theodosius öldüğünde imparatorluk iki oğlu arasında paylaşıldı. Konstantinopolis bundan sonra Doğu Roma İmparatorluğu’nun başkenti olarak yoluna devam etti.

_Görsel notu: Dikilitaş’ın kaidesi: imparator locasında I. Theodosius._

> **Biliyor muydunuz?** Fener Rum Patriği’nin resmî unvanında bugün de “Yeni Roma” geçer. Şehir 381’de toplanan İstanbul Konsili’nin kararlarında da bu adla anılır. _(Araştırma §6 [K3])_

## VII. Surlar ve kubbe · 395 – 565

**Şehrin adı:** Konstantinopolis (halk dilinde ἡ Πόλις, “Şehir”)  
**Yönetenler:** II. Theodosius (408–450) · I. Justinianus (527–565) ve Theodora

**1. kara-surlari** · Harita **yarimada** (7.8×5.6 km) · katmanlar: konstantin, theodosius, blakherna, denizsurlari · çizilerek gelir: theodosius, blakherna, denizsurlari · işaretler: Altınkapı, Blakherna

Şehir büyüdükçe Konstantin’in suru dar geldi. Çocuk yaştaki II. Theodosius adına devleti yöneten vali Anthemios, iki kilometre kadar batıda yeni bir sur yaptırdı; 413’te tamamlanan sur, Marmara’dan Haliç’e 5,7 kilometre boyunca uzanıyordu. Doksan altı kuleli iç surun önünde bir dış sur ve geniş bir hendek vardı. Bu üç katlı savunma hattı 1453’e kadar hiçbir ordu tarafından zorla aşılamadı.

**2. surlar-bugun** · Görsel **surlar** (Ken Burns: sag)

447’de büyük bir deprem surların bir bölümünü yıktığında Hun hükümdarı Attila’nın ordusu Balkanlarda ilerliyordu. Hipodrom’un iki büyük yarış tarafı, Maviler ve Yeşiller, onarım için on altı bin kişi verdi; surlar altmış günde yeniden ayağa kaldırıldı. Dış surun da bu sırada eklendiği düşünülür.

> **Biliyor muydunuz?** San Francisco’daki Golden Gate adını Haliç’ten alır: Frémont 1846’da bu boğaza, Bizans limanına Altın Boynuz denmesiyle aynı gerekçeyle “Altın Kapı” dedi. _(Araştırma §7 [K113])_

**3. nika** · Harita **severus** (2.7×2.1 km) · katmanlar: konstantin, yollar · işaretler: Hipodrom, Ayasofya · ışık: yangin

Ocak 532’de Hipodrom’daki yarışlar bir isyana dönüştü. Normalde birbirine rakip olan Maviler ve Yeşiller, İmparator I. Justinianus’a karşı birleşip “Nika!”, yani “Yen!” diye bağırarak sokaklara döküldü. Günlerce süren yangınlarda şehrin merkezi ve Ayasofya kül oldu. Çağın tarihçisi Prokopios’a göre isyan, Hipodrom’da otuz bin kişinin öldürülmesiyle bastırıldı.

**4. ayasofya** · Ayasofya kesiti çizilir: kemerler → pandantifler → 40 pencere → kubbe

Justinianus yanan kilisenin yerine çok daha büyüğünü yaptırdı. Mimarları Trallesli Anthemios ile Miletli İsidoros’tu; yapım 532’de başladı ve yeni Ayasofya 27 Aralık 537’de açıldı. Dört büyük kemerin arasındaki pandantifler, kırk pencereli bir halkayı ve onun üzerindeki kubbeyi taşır. 558 depreminde çöken kubbe daha yüksek olarak yeniden yapıldı; tepesi bugün yerden 55,6 metre yüksektedir.

**5. ayasofya-ic** · Görsel **fossati_ic** (Ken Burns: yukari) · _[rivayet]_

Kubbenin dibindeki pencerelerden giren ışık, onu boşlukta asılı duruyormuş gibi gösterir. Ayasofya’nın kubbesi, 16. yüzyılın sonunda Roma’daki Aziz Petrus Bazilikası’nınki tamamlanana kadar bin yıldan uzun bir süre dünyanın en büyük pandantifli kubbesi olarak kaldı. Justinianus’un açılışta “Süleyman, seni geçtim!” dediği ise ancak 9. yüzyıl dolaylarında yazılmış bir efsane metninde geçer.

_Görsel notu: Ayasofya’nın içi, Fossati’nin 1852 litografisinde._

**6. belisarius** · Görsel **belisariuskule** (Ken Burns: in) · _[rivayet]_

**Efsane:** Justinianus’un ünlü komutanı Belisarius sonunda gözden düşmüş, kör edilmiş ve “Belisarius’a bir obolos verin” diyerek dilenmişti. Yenikapı açığında bir zamanlar duran deniz kulesi de onun adıyla anılır.  
**Tarih:** Belisarius 562’de imparatora karşı bir komploya karışmakla suçlanıp yargılandı, ertesi yıl affedildi ve 565’te öldü. Körlük hikâyesi ölümünden yüzyıllar sonra ortaya çıkar. Kuleyi ona bağlayan çağdaş bir kaynak da yoktur; Piri Reis’e dayanan İstanbul resminde kulenin adı *Kule-i Hamza*’dır.

_Görsel notu: Nicolas de Fer, 1696: solda, Marmara kıyısının önünde denizde “Tour de Belisaire”._

## VIII. Kuşatmalar çağı · 565 – 1081

**Şehrin adı:** Konstantinopolis (uzaktan Mikligarðr, Tsarigrad, Fulin)  
**Yönetenler:** Herakleios (610–641) · III. Leon (717–741) · II. Basileios (976–1025)

**1. ordular** · Harita **sehir** (11.5×8.2 km) · katmanlar: theodosius, blakherna, denizsurlari, ordular · çizilerek gelir: ordular · _[şematik]_

Justinianus’tan sonraki dört yüz yıl boyunca şehir, neredeyse her kuşağın bir kuşatma gördüğü bir kale-başkente dönüştü. 626’da Avarlar ve Persler iki yakadan birlikte saldırdı; 674–678 ve 717–718’de Arap orduları ve donanmaları geldi; ardından Bulgarlar ve Ruslar şanslarını denedi. Hiçbiri kara surlarını aşamadı.

**2. rum-atesi** · Görsel **rumatesi** (Ken Burns: in)

Bizans’ın denizdeki en büyük silahı, kaynaklarda “Rum ateşi” diye anılan sıvı bir yangındı. Gemilerin burnundaki borulardan püskürtülen bu ateş suda sönmüyordu. Bizanslı tarihçi Theophanes onu Suriyeli mimar Kallinikos’a atfeder. 7. ve 8. yüzyıl kuşatmalarında Arap donanmaları büyük ölçüde bu silahla yakıldı.

_Görsel notu: Rum ateşi, 12. yüzyıl Madrid Skylitzes yazmasında._

> **Biliyor muydunuz?** Rum ateşinin formülü bugün bilinmiyor: bir devlet sırrıydı ve sırrıyla birlikte kayboldu. _(Araştırma §8 [K49])_

**3. uzak-adlar** · Adlar sahnesi: **disaridan**

Şehrin ünü imparatorluğun sınırlarını çoktan aşmıştı ve her halk ona kendi dilinde bir ad verdi. İskandinavlar *Mikligarðr*, “Büyük Kale” dedi; Slavlar *Tsarigrad*, “İmparatorun şehri”. Araplar Konstantinopolis adını *Qusṭanṭīniyya* biçiminde benimsedi; Çin kayıtları ise Bizans’tan *Fulin* diye söz eder.

**4. runler** · Görsel **runler** (Ken Burns: in)

Bu uzak ülkelerden gelenlerin bir kısmı şehirde iz bıraktı. Ayasofya’nın üst galerisindeki mermer korkuluğa İskandinav run harfleriyle bir yazı kazınmıştır; bugün okunabilen tek parça “…ftan”, yani Halfdan adıdır. Yazıyı büyük olasılıkla imparatorun İskandinav muhafız birliği Vareglerden biri kazıdı.

> **Biliyor muydunuz?** 949’da şehre elçi olarak gelen Cremonalı Liutprand, Magnaura Sarayı’ndaki tahtı anlatır: tahtın yanında mekanik aslanlar kükrüyor, altın kuşlar ötüyordu. _(Araştırma §8 [K59])_

## IX. 1204 · 1081 – 1261

**Şehrin adı:** Konstantinopolis (Latinler için Constantinopolis)  
**Yönetenler:** I. Aleksios Komnenos (1081–1118) · Latin imparatorları (1204–1261) · VIII. Mikhail Palaiologos

**1. mahalleler** · Harita **halic** (4.8×3.4 km) · katmanlar: theodosius, denizsurlari · işaretler: İtalyan mahalleleri

11. yüzyılın sonunda I. Aleksios Komnenos, Normanlara karşı Venedik donanmasının desteğini aldı ve karşılığında Venedikli tüccarlara Haliç kıyısında bir mahalle ile vergi ayrıcalıkları verdi. Zamanla kıyı Venedik, Pisa, Amalfi ve Ceneviz tüccarlarının mahalleleriyle doldu; 12. yüzyılın sonunda şehirde 60.000–80.000 yabancı yaşıyordu. İtalyanların zenginliğine duyulan öfke, 1182’de Latinlere karşı kanlı bir ayaklanmaya dönüştü.

**2. haclilar** · Görsel **delacroix** (Ken Burns: in)

Kudüs’ü almak için yola çıkan Dördüncü Haçlı Seferi’nin ordusu, Venedik’e olan borcunu ödemek ve tahttan indirilmiş bir Bizans prensini yeniden tahta çıkarmak için rotasını Konstantinopolis’e çevirdi. 12 Nisan 1204’te Haçlılar Venedik gemilerinden Haliç surlarına tırmanarak şehre girdi. Bunu üç gün süren bir yağma izledi.

_Görsel notu: Delacroix, *Haçlıların Konstantinopolis’e girişi*, 1840: olaydan altı yüz yıl sonra yapılmış romantik bir tablo._

**3. atlar** · Harita **severus** (2.7×2.1 km) · katmanlar: denizsurlari, yollar · işaretler: Hipodrom, Ayasofya · ışık: yangin

Yağmada şehrin yüzyıllardır biriktirdiği hazineler Avrupa’ya dağıldı. Hipodrom’u süsleyen dört yaldızlı at heykeli Venedik’e götürüldü; bugün San Marco Bazilikası’ndadır. Seferi yöneten yaşlı ve kör Venedik Doçu Enrico Dandolo ise ertesi yıl şehirde öldü ve Ayasofya’ya gömüldü.

> **Biliyor muydunuz?** San Marco’nun “bronz” diye bilinen atları, yapılan analizlere göre aslında en az yüzde 96,67 bakırdır. _(Araştırma §9 [K66])_

**4. altinkapi** · Harita **yarimada** (7.8×5.6 km) · katmanlar: theodosius, blakherna, denizsurlari · işaretler: Altınkapı

Haçlılar şehirde bir Latin imparatorluğu kurarken Bizans soyluları İznik’e çekilip direnişi orada sürdürdü. 1261 yazında İznik İmparatorluğu’nun generali Aleksios Strategopulos, Latin garnizonu şehir dışındayken Konstantinopolis’i neredeyse rastlantıyla ele geçirdi. 15 Ağustos 1261’de VIII. Mikhail Palaiologos şehre Altınkapı’dan girdi; bu, kapıdan yapılan son zafer girişi oldu.

## X. Galata ve iki hisar · 1261 – 1453

**Şehrin adı:** Konstantinopolis (Türkler için artık İstanbul)  
**Yönetenler:** Palaiologoslar · Yıldırım Bayezid (1389–1402) · II. Mehmed

**1. ceneviz** · Harita **halic** (4.8×3.4 km) · katmanlar: theodosius, blakherna, denizsurlari, galata · çizilerek gelir: galata · işaretler: Galata Kulesi

Bizans, şehri geri almak için Venedik’in rakibi Ceneviz ile 1261’de Nymphaion Antlaşması’nı imzalamıştı. Bunun ardından Cenevizliler Haliç’in kuzey kıyısındaki Galata’ya yerleşti. Koloni zamanla izin almadan genişleyip kendi surlarını yaptı ve 1348’de surların tepesine “Kutsal Haç Kulesi”ni dikti. Bugün bu yapıyı Galata Kulesi adıyla tanıyoruz.

**2. deesis** · Görsel **deesis** (Ken Burns: in)

Palaiologoslar döneminde imparatorluk küçüldükçe başkent de boşaldı. 1330’larda şehri ziyaret ettiğini anlatan İbn Battûta, surların içinde bağlardan, bostanlardan ve köy gibi dağınık mahallelerden söz eder; 1347’de Kara Ölüm nüfusu bir kez daha azalttı. Yine de bu yoksullaşma çağında Bizans sanatı son bir kez parladı. Ayasofya’daki Deesis mozaiği bu dönemin eseridir.

_Görsel notu: Deesis mozaiği, Ayasofya, 1261’den sonra._

**3. hisarlar** · Harita **dar** (2.6×2.2 km) · işaretler: Anadoluhisarı, Rumelihisarı

Bu sırada Osmanlılar Anadolu’dan Balkanlara yayılmış, şehri dört bir yandan çevirmişti. Yıldırım Bayezid 1390’larda şehri yıllarca abluka altında tuttu ve Boğaz’ın Asya yakasına Anadoluhisarı’nı yaptırdı. 1452’de II. Mehmed de tam karşısına Rumelihisarı’nı dikti. Böylece Boğaz’ın en dar yeri, Dareios’un köprüsünün kurulduğu söylenen geçit, Osmanlıların denetimine girdi; buradan geçmek isteyen her gemi ya duracak ya da batırılmayı göze alacaktı.

> **Biliyor muydunuz?** Rumelihisarı bir yıl dolmadan yükseldi: yapımına 1452 baharında başlandı, aynı yıl bitti. Üç büyük kulesini Çandarlı Halil, Zağanos ve Saruca paşalar yaptırdı. _(Araştırma §10 [K16])_

**4. stin-poli** · Harita **yarimada** (7.8×5.6 km) · katmanlar: theodosius, blakherna, denizsurlari, galata

> στην Πόλι  
> “stin Poli”: Şehre, Şehir’de  
> — Rumların gündelik sözü

Türkler bu dönemde şehre artık İstanbul diyordu. Ad, Rumların gündelik konuşmada şehirden söz ederken kullandığı “stin Poli”, yani “Şehre, Şehir’de” sözünden türemişti. 1403’te şehri ziyaret eden Kastilyalı elçi Clavijo da Rumların buraya *Escomboli* dediğini yazar.

## XI. Elli üç gün · 6 Nisan – 29 Mayıs 1453

**Şehrin adı:** Konstantinopolis  
**Yönetenler:** XI. Konstantinos Palaiologos (1449–1453) · II. Mehmed (1451–1481)

**1. zincir** · Harita **halic** (4.8×3.4 km) · katmanlar: theodosius, blakherna, denizsurlari, galata, zincir · çizilerek gelir: zincir

Kuşatma 6 Nisan 1453’te başladı. Bizanslılar, Osmanlı donanmasının Haliç’e girmesini önlemek için limanın ağzına şehirden Galata’ya uzanan kalın bir zincir gerdi. İmparatorun sırdaşı Sphrantzes’in sayımına göre surları savunacak yalnızca 4.773 Rum ve 200 yabancı vardı. Karşılarında on binlerce kişilik bir ordu ve dökümcü Orban’ın döktüğü dev toplar duruyordu.

> **Biliyor muydunuz?** Haliç’i 1453’te kapattığı kabul edilen zincirin parçaları bugün İstanbul Arkeoloji Müzeleri’nde ve Rumelihisarı’nın bahçesinde sergileniyor. _(Araştırma §11 [K5][K16])_

**2. top-atesi** · Görsel **tavernier** (Ken Burns: sol)

Osmanlı topları en ağır ateşi, Lykos deresinin vadisine, surların en zayıf kesimine yöneltti. Denizde ise ilk başarı Bizans’ın oldu: 20 Nisan’da yardım getiren dört Hristiyan gemisi Osmanlı donanmasını yararak zincirin ardındaki limana sığındı. Bu yenilgi üzerine II. Mehmed donanma komutanı Baltaoğlu’nu görevden aldı.

_Görsel notu: Kuşatma, Jean Le Tavernier’nin 1455’ten sonra yaptığı minyatürde._

**3. gemiler-karadan** · Video: **gemiler** · _[şematik]_

Zinciri aşamayan II. Mehmed cesur bir çözüme başvurdu. 21’i 22 Nisan’a bağlayan gece Osmanlı gemileri Boğaz kıyısında karaya çekildi, yağlanmış kızaklar üzerinde Galata’nın arkasındaki tepelerden aşırıldı ve Kasımpaşa’dan Haliç’e indirildi. Sabah olduğunda zincirin ardındaki limanda yetmiş kadar Osmanlı gemisi vardı.

**4. gemiler-harita** · Harita **gemiler** (5.6×3.7 km) · katmanlar: galata, zincir, gemiler, denizsurlari · işaretler: Diplokionion, Pera sırtı, Kasımpaşa · _[hesap]_

Gemilerin hangi yoldan geçtiği tam olarak bilinmiyor; kaynaklar genellikle Beşiktaş–Dolmabahçe kıyısından başlayıp Kasımpaşa’da biten bir güzergâhtan söz eder. Bugünkü arazi verilerine göre Boğaz’dan Haliç’e Galata surlarının dışından inen her yol, en az 70 metre yüksekliğinde bir sırtı aşmak zorundadır. Bu, yirmi katlı bir binanın yüksekliğine denk gelir.

**5. zonaro** · Görsel **zonaro_gemiler** (Ken Burns: sag)

Haliç’e inen gemiler savunmayı derinden sarstı: zaten az olan askerler şimdi Haliç surlarına da dağıtılmak zorundaydı. Mayıs boyunca bombardıman, lağımlar ve kıtlık sürdü; şehirde ay tutulması ve sis gibi olaylar kötüye yoruldu. Mayıs ayının sonunda II. Mehmed son saldırıya karar verdi.

_Görsel notu: Fausto Zonaro, *Gemilerin Haliç’e indirilmesi*, 1908._

**6. son-saldiri** · Harita **yarimada** (7.8×5.6 km) · katmanlar: lykos, theodosius, blakherna, denizsurlari, galata · işaretler: Topkapı · ışık: yangin

Saldırı 29 Mayıs’ta gece yarısından sonra başladı ve üç dalga hâlinde sürdü: önce düzensiz birlikler, ardından Anadolu askerleri, en son yeniçeriler. Kara surlarının savunmasını yöneten Cenevizli komutan Giovanni Giustiniani ağır yaralanıp çekilince savunma çöktü. Son imparator XI. Konstantinos Palaiologos’un nasıl öldüğü bilinmiyor; kaynakların çoğu onun sokaklarda savaşarak öldüğünü yazar.

**7. giris** · Görsel **zonaro_giris** (Ken Burns: in)

II. Mehmed aynı gün şehre girdi ve doğruca Ayasofya’ya gitti. Yağmayı durdurdu, binaları kendi malı ilan etti; Ayasofya camiye çevrildi ve 1 Haziran’da orada ilk cuma namazı kılındı. Yirmi bir yaşındaki sultan artık “Fatih” diye anılıyordu ve kendini Roma imparatorlarının mirasçısı sayarak *Kayser-i Rûm* unvanını kullandı.

_Görsel notu: Fausto Zonaro, *Fatih’in İstanbul’a girişi*, 1903._

> **Biliyor muydunuz?** 29 Mayıs 1453 bir salı günüydü. Rumlar arasında salı o günden beri uğursuz sayılır. _(Araştırma §11 [K6])_

## XII. Yeniden kuruluş · 1453 – 1520

**Şehrin adı:** Kostantiniyye (halk dilinde İstanbul; söz oyunuyla İslambol)  
**Yönetenler:** II. Mehmed · II. Bayezid (1481–1512) · I. Selim (1512–1520)

**1. iskan** · Grafik: **hane1477** (yalnız kaynaklı noktalar)

Fetihten sonra şehir büyük ölçüde boşalmıştı. II. Mehmed önce gönüllü göçmenlere ev, bağ ve bahçe vaat etti; bu yeterli olmayınca Anadolu’nun ve Rumeli’nin dört bir yanından aileleri zorla getirtti. Kaçan Rumların dönmesine izin verildi ve 1454’te Gennadios Skholarios patrik yapıldı. 1477’de yapılan sayım şehirde 15.174 hane olduğunu gösterir.

**2. katmanlar** · Harita **yarimada** (7.8×5.6 km) · katmanlar: theodosius, blakherna, denizsurlari, galata · işaretler: Topkapı Sarayı, Fatih Camii, Eski Saray, Bedesten, Yedikule, Eyüp

Yeni başkentin anıtları eski şehrin tam üzerine yükseldi. Topkapı Sarayı, Byzantion’un kurulduğu akropol tepesine; Fatih Camii, Konstantin’in gömülü olduğu Havariler Kilisesi’nin yerine yapıldı. Şehrin ortasında Eski Saray ile bugünkü Kapalıçarşı’nın çekirdeği olan Bedesten kuruldu, Altınkapı’nın arkasına Yedikule eklendi. Şehir, eski katmanlarının üzerine yeniden yazılıyordu.

**3. leonardo** · Görsel **leonardo** (Ken Burns: sag)

Fatih’in oğlu II. Bayezid de şehri büyütmeyi sürdürdü. 1502–1503 yıllarında Haliç’in iki yakasını birleştirecek bir köprü tasarımı aranırken Leonardo da Vinci bir öneri gönderdi: 240 metre kadar uzunlukta, tek kemerli bir taş köprü. Köprü hiçbir zaman yapılmadı.

_Görsel notu: Leonardo da Vinci’nin Haliç köprüsü taslağı, 1502._

> **Biliyor muydunuz?** 1492’de İspanya’dan kovulan Sefarad Yahudileri II. Bayezid döneminde şehre yerleşti. İstanbul’da basılan ilk kitap da onlardan çıktı: ibn Nahmias kardeşlerin İbranice bastığı *Arba’ah Turim* (1493; bazı araştırmacılara göre 1503–1504). _(Araştırma §12 [K127])_

**4. schedel** · Görsel **schedel** (Ken Burns: sol)

Osmanlı belgelerinde şehrin resmî adı, Arapça Qusṭanṭīniyya’dan gelen *Kostantiniyye* oldu. Halk ise ona İstanbul demeyi sürdürdü. Bunların yanında bilinçli bir söz oyunu da doğdu: “İslam’ı bol” anlamına gelen *İslambol*. Aynı yıllarda Avrupa’da basılan Nürnberg Kroniği ise şehri hâlâ Konstantinopolis diye gösteriyordu.

_Görsel notu: Nürnberg Kroniği’nde Konstantinopolis, 1493._

## XIII. Silüetin doğuşu · 1520 – 1600

**Şehrin adı:** Kostantiniyye (onur adları Dersaadet, Âsitâne)  
**Yönetenler:** I. Süleyman (1520–1566) · II. Selim · III. Murad · Mimar Sinan (1539–1588)

**1. siluet-bizans** · Silüet, Salacak’tan: **bizans**

Şehrin yüzündeki değişimi görmek için karşı kıyıya, Üsküdar’daki Salacak’a geçelim. 1453’te Tarihî Yarımada’nın tepelerinde yükselen en büyük yapı Ayasofya’nın kubbesiydi; çevresinde Bizans’tan kalan yapılar vardı.

**2. siluet-fatih** · Silüet, Salacak’tan: **bayezid**

Camiye çevrilen Ayasofya’ya minareler eklendi. Ardından dördüncü tepede Fatih Camii, üçüncü tepede II. Bayezid’in camisi yükseldi. Silüette ilk Osmanlı kubbeleri belirmeye başladı.

**3. siluet-sinan** · Silüet, Salacak’tan: **sinan** · _[şematik]_

Bugün tanıdığımız silüeti ise büyük ölçüde Mimar Sinan çizdi. 1539’dan 1588’deki ölümüne kadar yarım yüzyıl boyunca saray başmimarı olan Sinan, şehrin tepelerini birer birer büyük camilerle taçlandırdı. Şehzade (1548), Süleymaniye (1557) ve Rüstem Paşa camileri bunların başında gelir; Ayasofya’ya da destek duvarları ve minareler ekledi.

**4. lorichs** · Video: **lorichs**

Danimarkalı ressam Melchior Lorichs 1559’da Haliç’in karşısından, Galata’dan bakarak şehrin on bir metreyi aşan bir panoramasını çizdi. Süleymaniye’nin yeni tamamlandığı yıllara ait bu çizim, silüetin oluştuğu anın eşsiz bir tanığıdır. Bu sitedeki levhalar da onun 1902’de yapılan tıpkıbasımından alındı.

**5. sinan-portre** · Görsel **lokman_sinan** (Ken Burns: in)

Sinan, Kayseri yöresinde Hristiyan bir ailede doğdu. 1512’de devşirme olarak İstanbul’a getirildi, yeniçeri ocağında yetişti ve seferlerde askerî mühendis olarak ün kazandı. Öldüğünde Süleymaniye’nin yanında, kendi yaptığı sade bir türbeye gömüldü. Bu yüzyılda şehrin onur adları da çoğaldı: *Dersaadet*, “Mutluluk Kapısı”; *Âsitâne*, “Eşik”; *Pâyitaht*, “Tahtın ayağı”.

_Görsel notu: Ölçü çubuklu ak sakallı figür Mimar Sinan olarak bilinir: Kanuni’nin türbesinin yapımı, 1579 minyatürü._

> **Biliyor muydunuz?** İstanbul’un ilk kahvehanesi 1554 ya da 1555’te açıldı. Kahvehaneler kısa sürede şehrin sohbet yerleri oldu; III. Murad onları kapattırmak istediyse de emri uygulanamadı. _(Araştırma §13 [K88][K128])_

**6. rasathane** · Görsel **taqi** (Ken Burns: sol)

1577’de astronom Takiyüddin Tophane sırtında bir rasathane kurdu; Danimarka’da Tycho Brahe’nin Uraniborg’u da aynı yıllarda yükseliyordu. Ancak aynı yıl görülen büyük kuyruklu yıldızın ardından gelen veba ve ölümler rasathaneye bağlandı. Yapı 1580’de yıktırıldı.

_Görsel notu: Takiyüddin’in rasathanesi, *Şehinşahnâme*, 1581 civarı._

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

## XV. Köprü, buhar, tünel · 1808 – 1908

**Şehrin adı:** Kostantiniyye (1876 Anayasası’nda “İstanbul”)  
**Yönetenler:** II. Mahmud (1808–1839) · Abdülmecid · Abdülaziz · II. Abdülhamid

**1. galata-koprusu** · Harita **galata** (2.6×2.0 km) · katmanlar: galata, galatakoprusu · çizilerek gelir: galatakoprusu

19. yüzyıl, İstanbul için modernleşme yüzyılı oldu. II. Mahmud’un 1826’da yeniçeri ocağını kaldırması ve 1839’da Gülhane’de okunan Tanzimat Fermanı, devleti ve başkenti köklü bir dönüşüme soktu. 1845’te Karaköy ile Eminönü arasına ilk Galata Köprüsü kuruldu. Köprüden geçmek paralıydı; köprü parası ancak 31 Mayıs 1930’da kaldırıldı.

**2. abdullah** · Görsel **abdullah_kopru** (Ken Burns: sag)

Boğaz’ın iki yakası da buharla birbirine yaklaştı. 1851’de kurulan Şirket-i Hayriye, Osmanlı Devleti’nin ilk anonim şirketiydi. İngiltere’den getirttiği yandan çarklı vapurlar 1854’te Üsküdar’a ilk seferini yaptı ve vapur kısa sürede İstanbullunun gündelik hayatının parçası oldu.

_Görsel notu: Galata Köprüsü, Abdullah Frères, 1880–1893._

**3. tunel** · Harita **galata** (2.6×2.0 km) · katmanlar: galata, galatakoprusu, tunel · çizilerek gelir: tunel · işaretler: Karaköy, Beyoğlu

Karaköy’den Beyoğlu’na tırmanan dik yokuş da bir çözüm bekliyordu. 17 Ocak 1875’te iki semt arasında yeraltından işleyen Tünel açıldı. Londra metrosundan sonra dünyanın en eski ikinci yeraltı kent demiryolu olan Tünel, bugün de çalışmaktadır.

> **Biliyor muydunuz?** Boğaz’ın altından tren geçirme fikri Marmaray’dan en az 122 yıl eskidir: 1891’de Simon Préault, içinden buharlı trenlerin geçeceği bir tüp önerdi. _(Araştırma §15 [K114])_

**4. payitaht** · Görsel **yenicami1895** (Ken Burns: in)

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
Yaklaşık 450 metre uzunluğundaki araba yarışı pisti şehrin hem eğlence hem siyaset meydanıydı. Maviler ve Yeşiller adlı yarış tarafları burada imparatoru alkışlar ya da protesto ederdi; 532’deki Nika ayaklanması da burada başladı ve burada kanla bastırıldı. 1204’te Haçlılar, Hipodrom’u süsleyen bronz atları Venedik’e götürdü.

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

Toplam: 17 bölüm, 82 an, 21 kart.
