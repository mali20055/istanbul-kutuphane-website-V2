# 03 — Byzantion ve Konstantinopolis için görsel ve mekânsal kaynaklar (MÖ 7. yy – 1453)

19 Aralık 2026 · yaklaşık 75 dk araştırma + 1 küçük veri denemesi · 41 kaynak

> Bu belge `docs/arastirma/istanbul-tarihi.md`'nin (§21 görseller, §23 koordinatlar ve sur hatları, §25 Sémhur
> hizalaması, §30 nüfus) **üstüne** kurulur; orada yazılanları tekrar etmez. Sorulan soru şu: bir 3B maket kurmak
> için **binaların yerini, izini, yüksekliğini, malzemesini, şehrin yoğunluğunu** nereden alırız ve nerede tahmin
> etmek zorundayız?
>
> Ağ notu: bu oturumda arama kotası doldu, birçok akademik site (Heidelberg, Zenon, HAL, istanbultarihi.ist,
> archive.org, OAPEN) doğrudan açılamadı. O kaynaklar için bilgi arama özetlerinden alındı ve “arama özeti” diye
> işaretlendi. Wikipedia ve Wikimedia Commons sayfaları doğrudan okundu.

## Kısaca

1. **Şehrin “kemik yapısı” iyi biliniyor, “eti” bilinmiyor.** Surlar, Mese ve forumlar, limanlar, büyük kiliseler,
   sarnıçlar, Hipodrom ve kıyı çizgisi metre-onlarca metre doğrulukla yerleştirilebilir. Ama tek bir sıradan Bizans
   evinin planı bile Konstantinopolis'te kazıyla bütün olarak bilinmiyor. Konut dokusu her dönemde **temsilî** olacak.
2. **Haritamızın soyu tek bir kaynağa çıkıyor:** Sémhur'un 1453 haritası (bugün `geo.json`'daki çizgiler), arka plan
   olarak Cplakidas'ın *Byzantine Constantinople.svg*'sini kullanıyor; o da Janin'in *Constantinople byzantine*
   atlasına, DOP 54'ün yol ağına ve NYU'nun kilise projesine dayanıyor (Commons dosya sayfaları). Yani aynı ailenin
   **kilise, forum, saray ve bölge katmanları** da CC BY-SA ile elimizde ve muhtemelen aynı hizalama dönüşümüne oturur.
3. **Bugünün en iyi temel planı yeni çıktı:** Bayülgen & Saner, *Architectural Description of Byzantine Remains in
   Istanbul (1927–2021)*, Koç Üniversitesi Yayınları 2024: 696 sayfa, **44 katlanır plan, bir kısmı 1:2.000**,
   2006 fotogrametrik kadastro planının üstüne oturtulmuş. Bir eleştirmen “çağımızın kesin haritası” diyor. Telifli;
   biz ancak ölçü ve konum **bilgisi** olarak (kendi çizgimizle) kullanabiliriz.
4. **Limanlar için açık lisanslı, akademik bir kitap var:** Daim & Kislinger (ed.), *The Byzantine Harbours of
   Constantinople* (RGZM 2021), Heidelberg Propylaeum'da **CC BY-SA 4.0** açık erişim. Preiser-Kapeller'in OSM
   tabanlı liman haritaları dahil. Bu, “uydurma yok” kuralına en uygun liman kaynağı.
5. **Yoğunluk için tek sayısal belge 5. yüzyıldan:** *Notitia Urbis Constantinopolitanae* (~425–450): 14 bölge,
   322 sokak (vicus), 4.388 *domus*, 52 revak, 153 özel hamam (arama özetleri). *Domus*'un ne demek olduğu
   tartışmalı; yani ev sayısını değil, “mahalle başına konak/apartman ölçeğini” kaba olarak verir.
6. **Geç dönemin görüntüsü bir yolcu tanıklığından:** Clavijo (1403) sur içini “bostan ve tarlalarla ayrılmış küçük
   mahalleler” diye anlatır; nüfus 1261'de ~35.000, 1453'te 30–50 bin (Wikipedia, dayandığı kaynaklarla).
   1453 haritası **sur içinin çoğu yeşil, köy kümeleri** olarak çizilmeli; tam dolu bir şehir yanlış olur.
7. **Açık koordinatlı veri setleri zayıf:** Pleiades'te sur içi için ~24 kayıt var (deneme aşağıda), Konstantin
   Forumu, Yerebatan, Milion yok. Kendi küçük “Bizans yer listemizi” (gazetteer) kurmamız gerekecek.
8. **Simge yapıların ölçülü çizimleri kamu malına yakın eski yayınlarda:** Forchheimer & Strzygowski 1893
   (sarnıçlar), Ebersolt 1910 ve Labarte 1861 (Büyük Saray, varsayımsal), van Millingen 1899 (surlar). Modern ölçülü
   çizimler (Van Nice'in Ayasofya'sı, Meyer-Plath & Schneider'in kara surları, Mamboury & Wiegand) teliflidir veya
   telif durumu belirsizdir; ölçü almak serbest, çizimi kopyalamak değil.

## Bulgular

### 1. Mekânsal temel: atlaslar, planlar, açık vektörler

| # | Kaynak | Ne gösterir, hangi dönem | Ölçek / doğruluk | Erişim | Lisans | 3B'de nasıl kullanılır |
|---|---|---|---|---|---|---|
| 1 | **Müller-Wiener, *Bildlexikon zur Topographie Istanbuls*** (Wasmuth, Tübingen 1977); Türkçesi *İstanbul'un Tarihsel Topografyası* (YKY 2001; yeni baskı 22.08.2025, 536 s., çev. Ülker Sayın) | MÖ 7. yy'dan 17. yy başına kadar her yapı için madde: tarih, kalıntı, plan; 631 resim ve harita, cepte renkli katlanır harita | Kitap 1:5.000 kent paftalarını temel alıyor (IRCICA arşivindeki bir slayt); yapı planları ölçekli | Basılı; YKY 2025 baskısı D&R'de 1.200 TL (arama özeti, 19.12.2026) | Telifli | **Envanterin omurgası:** hangi yapı nerede, ne zaman, ne kalmış. Her 3B nesnenin kaynağı “MW s. …” diye yazılabilir. Çizimleri kopyalanamaz; ölçü ve konum bilgisi kendi çizimimize aktarılır |
| 2 | **Janin, *Constantinople byzantine. Développement urbain et répertoire topographique*** (1950; 2. bs. 1964) | Bizans topografyasının klasik repertuvarı; Wikipedia ve Commons haritalarının çoğunun kaynağı | Konumlar çoğu zaman metinden çıkarım | Basılı | Telifli | Doğrudan değil, Cplakidas haritası üzerinden (bkz. 5) |
| 3 | **Mango, *Le développement urbain de Constantinople (IVe–VIIe siècles)*** (Paris 1985) | 4–7. yy kentsel büyüme; 2 katlanır plan | Plan ölçeği arama özetinde yok | Basılı | Telifli | 4–6. yy katmanının hangi alanlarının dolu olduğu, sur içinde boş alanlar |
| 4 | **Berger, “Streets and Public Spaces in Constantinople”**, *DOP* 54 (2000) 161–172; Berger, *IstMitt* 47 (1997) | Sokak ağı; Berger'in 5. yy için **düzenli ızgara** varsayımı | Berger'in kendisi “oldukça varsayımsal” der; Magdalino aynı ciltte eleştirir | DOP 54 JSTOR'da; özet medievalists.net'te | Telifli | Sokak ağını üretirken iki seçenek: düzenli ızgara (Berger) ya da organik doku. Hangisini seçersek “varsayım” etiketi şart |
| 5 | **Cplakidas, *Byzantine Constantinople-en.svg*** (Commons, 2008; 2012'de Sémhur temizledi) ve aile: `-tr.svg`, `-el`, `-de`, `regiones.svg` (Dalby 2012), `viae.svg`, *Constantinople imperial district.png* | Bütün Bizans dönemi tek haritada: surlar, limanlar, forumlar, kiliseler (tanımlanamayanlar dahil), yollar, 14 bölge | Janin + DOP 54 + NYU *Byzantine Churches of Istanbul*; yazar “hata ve eksik olabilir” diyor | Commons, SVG (2.085×1.889 nominal), PNG 3.200×2.888 | **CC BY-SA 3.0 / GFDL** (seçmeli) | **Hemen kullanılabilir vektör.** Kilise ve forum noktaları → bina yerleri; bölge sınırları → mahalle yoğunluğu; yollar → sokak omurgası. Sémhur'la aynı soydan olduğu için `geo.py`'deki hizalama büyük olasılıkla az düzeltmeyle oturur (denenemedi, bkz. Denemeler) |
| 6 | **Sémhur, *Siege of Constantinople 1453 map*** (fr 2012/2015, en 2020) | 1453 kuşatması, kıyı, surlar, Lykos, limanlar | Arka planı Cplakidas; kuvvet dağılımı Guerdan, *Historia* 328 (1974) | Commons SVG | **CC BY-SA 4.0** (ayrıca 3.0–1.0, Free Art) | Zaten sitede (`geo.json`). Yeni bilgi: kaynağı Janin'e dayanıyor, yani bağımsız bir ölçüm değil |
| 7 | ***Constantinople imperial district.png*** (Cplakidas 2008) | Büyük Saray–Hipodrom–Ayasofya çevresi; **kazılmış yapılar siyah, varsayımlar gri**, Osmanlı yapıları taralı | Kaynak: Müller-Wiener 1977 s. 232; yerler “yaklaşık” | Commons, 717×812 | CC BY-SA 3.0 / GFDL | Hem veri hem **yöntem örneği:** bizim belirsizlik katmanımız (bilinen / tahmin) tam bu üç renkli mantıkla kurulabilir (bkz. belge 16) |
| 8 | **Bayülgen & Saner, *Architectural Description of Byzantine Remains in Istanbul: Excavations and Surveys in the City within the Walls (1927–2021)*** (Koç Üniv. Yay./GABAM 13, 2024; 2 cilt, xxii+696 s.) | İstanbul Arkeoloji Müzeleri'nin 1927–2021 kazı dosyalarından sur içindeki **bütün** Bizans kalıntıları | **44 katlanır plan**; 2–7 numaralı planlar 1:2.000; 2006 fotogrametrik kadastro planı üzerine | Basılı (eleştiriler: Byzantine Review 07.2025.052; DergiPark *Yıllık*) | Telifli | Kalıntıların **metre düzeyinde** yeri. “Bilinen” katmanını bundan doğrulamak en sağlamı. Kitap satın alınıp ölçüler elle aktarılabilir; harita taranıp yayımlanamaz |
| 9 | **Dark & Özgümüş, *Constantinople: Archaeology of a Byzantine Megapolis*** (Oxbow 2013) | 1998–2004 İstanbul Kurtarma Arkeolojisi yüzey araştırması; sur içinin batı ~%60'ı, Blakherna, Havariyun | Sokak sokak tarama; eleştiriler “yeni model yok, var olanı doğruluyor” | Basılı | Telifli | Batı semtlerinde (Fener, Ayakapı, Cibali, Unkapanı) Bizans izi olan yerler → seyrek ama gerçek bina noktaları |
| 10 | **Kleiss, *Topographisch-archäologischer Plan von Istanbul*** (DAI/Wasmuth 1965) | Anıt ve buluntu yerleri dizini + 1 katlanır harita | Ölçek arama özetinde yok | Basılı | Telifli | Eski ama bağımsız ikinci bir konum kaynağı (çapraz kontrol) |
| 11 | **Pleiades** (ISAW/NYU), `pleiades.datasets` v4.1, 28 May 2025 | Antik ve geç antik yer adları, koordinat ve doğruluk alanıyla | Kayıt başına “precise/rough” | GitHub CSV/JSON, Zenodo DOI 10.5281/zenodo.1193921 | **CC BY 3.0** | İstanbul için zayıf (24 sur içi kaydı; denemeye bakın). Yalnızca kimlik eşleme (bizim nesneye Pleiades URI'si) için |
| 12 | **Constantinople as Palimpsest** (Wesleyan, Torgerson & Skolnik 2021, DOI 10.34055/osf.io/ehmkx) ve geliştirilmekte olan **C-DER** (*Constantinopolitana: Database of East Rome*) | 330–1453 için öğrenci yapımı ArcGIS ansiklopedisi; altlığı Alp Eren'in Cplakidas'tan türettiği harita. C-DER “şehirde var olduğu bilinen her nesnenin” kaydını hedefliyor | Öğrenci katkısı, akademik denetimli | ArcGIS StoryMap (arcg.is/01GXyj) | Lisans belirtilmemiş (doğrulanmadı) | İçerik fikri ve kontrol listesi; veri olarak alınmaz. C-DER yayımlanırsa izlenmeli |
| 13 | **Turkish Archaeo News, “Byzantine Istanbul”** haritası | Bizans anıtlarının yerleri; **CSV ve KML indirme** sunuyor (arama özeti) | Doğruluk bilinmiyor | turkisharchaeonews.net (bu oturumda açılamadı) | Doğrulanmadı | Kendi gazetteer'imize başlangıç listesi; her nokta Wikipedia/MW ile doğrulanmalı |
| 14 | **The Byzantine Legacy — Maps of Constantinople** (David Hendrix, 2016) ve **Myles Zhang, *Time-Lapse Evolution of Istanbul's Urban Form: 330 AD to Present*** (Ocak 2025) | Hendrix: ayakta kalan kiliseler, sarnıçlar, saraylar, yollar. Zhang: QGIS + Illustrator ile 330'dan bugüne zaman atlamalı şehir dokusu filmi; kaynakları Hendrix ve “Şehri Konstantin” (2020) | Zhang'ın coğrafi referanslı haritaları **e-postayla isteniyor** | myleszhang.org (açılamadı; arama özeti) | Telifli / izinle | **Doğrudan rakip-örnek:** dönem dönem şehir dokusu animasyonu zaten yapılmış. Yöntemini (hangi dönemde hangi alan dolu) belge 02/15 ile karşılaştırmaya değer |
| 15 | **DARMC** (Harvard, Digital Atlas of Roman and Medieval Civilizations) | Roma ve Orta Çağ yolları, şehirler, su yolları; “Data Availability” sayfasında numaralı veri serileri | Bölgesel ölçek | darmc.harvard.edu | Kaynağa atıf isteniyor; açık lisans yazısı bulunamadı | Şehir içi için yetersiz; şehre gelen yollar (Via Egnatia) ve bölge haritası için |
| 16 | **Ruggeri vd., Bizans su yolları GIS verisi** (Edinburgh DataShare 10283/3177, 2014–2018) | Şehir dışındaki su kemerleri ve kanallar, shapefile | GPS + uydu yükseltisi; toplam sistem ~426 km (alternatif okumayla 565 km; *Water Supply* 2017) | DataShare | Lisans doğrulanmadı | Bozdoğan Kemeri'nden batıya uzanan su hattını haritada göstermek; şehir içi değil |
| 17 | **OpenHistoricalMap** | Zaman damgalı OSM benzeri harita | — | openhistoricalmap.org (bu oturumda açılamadı) | CC0 | İstanbul Bizans kapsamı **doğrulanamadı**. Bizim gazetteer'i oraya katkı olarak da yayımlamak düşünülebilir |

**Bize ne söylüyor:** Elimizdeki açık vektörler (5, 6, 7) şematik ama yeterince iyi; “bilinen” yerleri bunlardan çizer,
8 ve 1 ile kontrol ederiz. Açık koordinat veri setleri (11–17) beklenenden zayıf; asıl iş kendi küçük gazetteer'imiz.

### 2. Kıyı çizgisi, limanlar, su

Bugünkü DEM'in kıyısı dolgularla değişmiş (bkz. `istanbul-tarihi.md` §25). Bizans kıyısı için kanıt:

| # | Kaynak | Ne söyler | Lisans / erişim |
|---|---|---|---|
| 18 | **Algan vd. 2011**, “Holocene coastal change in the ancient harbor of Yenikapı–İstanbul…”, *Quaternary Research* | Yenikapı istifi: Holosen deniz yükselmesi (~6,8–7 bin yıl önce) Lykos ağzında bir koy açar; **4.–11. yy liman**, 11. yy'dan sonra dolma. Liman bugün kıyıdan ~500 m içeride; özgün kıyı yeni dolgunun ~400 m gerisinde | Telifli (ScienceDirect); özet ve şekiller ResearchGate'te |
| 19 | **Yenikapı yüksek enerjili tortu makalesi** (*Quaternary International*; yazar ve yıl arama özetinde yok; 557 depremiyle ilişkili tsunami yorumu) ve **Yalçın vd.** (dendrokronoloji, 36 batık) | Liman tabanının tarihlenmesi; batık sayısı kaynaklara göre 36–37 | Telifli |
| 20 | **Daim & Kislinger (ed.), *The Byzantine Harbours of Constantinople*** (RGZM, Byzanz zwischen Orient und Okzident 24, 2021; DOI 10.11588/propylaeum.911) | Marmara ve Haliç limanları, karşı kıyı iskeleleri; 15 bölüm. Haritalar Preiser-Kapeller'in OSM altlığında: Julianus ve Bukoleon limanı, Heptaskalon/Unkapanı, Neorion–Prosphorion (Kislinger'in taslağı) | **CC BY-SA 4.0**, açık erişim (Heidelberg Propylaeum) |
| 21 | Wikipedia maddeleri (Prosphorion, Harbour of Julian/Kontoskalion, tr: Theodosius Limanı) | Tarihler aşağıdaki tabloda; kaynakları Janin 1964, Müller-Wiener 1977, Berger 1988, Kızıltan 2013 | CC BY-SA (metin) |
| 22 | **Crow, Bardill & Bayliss, *The Water Supply of Byzantine Constantinople*** (JRS Monograph 11, 2008) | Sarnıçların genel konum haritası (Harita 12) ve kanal güzergâhları; Bardill'in sarnıç konkordansı | Archaeology Data Service'te bölüm bölüm PDF (ADS arch-3297-1); yeniden kullanım lisansı **doğrulanmadı** |
| 23 | **Forchheimer & Strzygowski, *Die byzantinischen Wasserbehälter von Konstantinopel*** (Viyana 1893) | Sur içinde 3 açık havuz, 40 kapalı sarnıç (+27 doğrulanamayan); plan ve kesitler | **Kamu malı** (yazarlar 1950'den önce öldü; 1893 yayını). Tarama yeri bu oturumda bulunamadı |

**Liman tablosu (3B'de hangi dönemde su, hangi dönemde kara):**

| Liman | Yer (bugün) | Kullanım | Sonu | 3B notu |
|---|---|---|---|---|
| Neorion | Bahçekapı, Haliç (Pleiades 523226) | Byzantion'dan beri (doğrulanmadı) | Geç dönemde küçülür | Byzantion sahnesinde var |
| Prosphorion | Sirkeci istasyonunun doğusu | Byzantion'dan ~1000'e | ~1000'de çamurla kapanır; 1457'de saray suru içine | 12. yy ve 1453 sahnelerinde **kara** |
| Julianus / Sophia / Kontoskalion | Kadırga, Kumkapı | 362 (Julianus), ~575 genişletme (II. Justinus), VIII. Mihail surla ve zincirle kapatır, II. Andronikos derinleştirir | 1462 Kadırga Limanı; 1748'den sonra doldurulur | 1453'te **su**, kapılı |
| Eleutherios / Theodosius | Yenikapı, Langa | 4. yy sonu – 11. yy (12. yy'a kadar kısmen) | Lykos alüvyonuyla dolar, bostan olur (Langa bostanları) | 4–6. yy'da büyük liman; 12. yy'da sığlaşmış; 1453'te **bostan** |
| Bukoleon | Büyük Saray'ın denize bakan yüzü | Saray limanı | — | Saray sahnesinin parçası |

Bu tablo ayrıca bir **dönüşüm animasyonu** öneriyor: Theodosius limanının dolup bostana dönmesi, “şehir değişiyor”
anlatısının en somut kanıtlı örneği (belge 15).

**Zemin seviyesi uyarısı:** Hipodrom'un gerçek pisti bugünkü yüzeyin ~2 m altında (Wikipedia, Hippodrome);
Theodosius limanının taban katmanı deniz seviyesinin ~6 m altında. Bugünkü Copernicus yükseltisi Bizans zemininden
birkaç metre yüksek olabilir. 1:1 maketlerde önemsiz, yakın çekim sokak sahnelerinde (C yolu) önemli.

### 3. Şehir dokusu: sokak, mahalle, ev, malzeme, yoğunluk

| # | Kaynak | Ne verir | Güven |
|---|---|---|---|
| 24 | ***Notitia Urbis Constantinopolitanae*** (~425–450; Seeck 1876; Matthews 2012 çevirisi) | 14 bölge ve her birinin yapıları; toplamlar: **322 sokak, 4.388 *domus*, 52 büyük revak, 153 özel hamam, 8 umumi hamam (*thermae*), 14 kilise, 5 tahıl ambarı** (arama özetleri: fhw.gr, Livius). Bölge V: 711 *domus*; Bölge VIII: 363 *domus* | Sayılar resmî listeden; ama ***domus*'un anlamı tartışmalı** (konak mı, apartman bloğu mu?). “4.388 ev” diye yazılmaz |
| 25 | **Anderson 2016**, “Social clustering in 5th-c. Constantinople: the evidence of the *Notitia*”, *JRA* 29: 494–508 | Notitia'dan zengin–yoksul dağılımı: hemen her mahallede yoksul apartmanları ile varlıklı evler yan yana | JRA sitesinde PDF |
| 26 | **14 regions of Constantinople** (Wikipedia) ve **Dalby'nin bölge haritası** (#5) | Bölge bölge simge yapılar (I: Büyük Saray; II: Ayasofya, Zeuxippos; III: Hipodrom, Kontoskalion; IV: Milion, Augustaion, Yerebatan; … XII: Altınkapı, Theodosius limanı; XIII: Sykai/Galata) | Bölge sınırları modern çıkarım; Notitia'nın kendi haritası yok |
| 27 | **Zenon'un yapı yasası** (CJ VIII.10.12, 476–479) — Saliou 2018, HAL halshs-01959597 | Konstantinopolis'e özgü yapı kuralları: ışık ve manzara, **balkonlar (*maeniana*)**, dükkân düzeni, evler arası mesafe. Denizi gören manzarayı **100 ayak** (~30 m) içinde kapatmak yasak: kural Zenon yasasının §4'ünde var, Justinianus'un Nov. 63'ü bu kuralın hilesini kapatır (20 Ara derinlik turunda düzeltildi: 100 ayak kuralı Justinianus'un değil Zenon'un; Saliou 2018 tam metni okundu); VI. Leon'un yasası: balkon komşu binaya **10 ayaktan** (~3 m) yakın olamaz | Hukuk metni; yasanın kendisi kuralı, uygulamayı değil gösterir |
| 28 | **Mese** (Wikipedia; Mango 2000 *DOP* 54'e dayanır) | Milion'dan Konstantin Forumu'na (~600 m), Theodosius Forumu (Beyazıt), Capitolium'da ikiye ayrılır: kuzeybatı kolu Havariyun'a, güneybatı kolu Bous ve Arkadius forumlarından Altınkapı'ya. **~25 m genişlik**, iki yanı dükkânlı revaklar. Bugünkü Divanyolu – Yeniçeriler – Ordu caddeleri izini sürer | İyi |
| 29 | **Magdalino, “Medieval Constantinople: Built Environment and Urban Development”** (Fransızcası 1996; İngilizce gözden geçirilmiş hâli Variorum 2007, s. 7–117) | Kuruluştan 1204'e üç evre; 7–8. yy daralması, 9–12. yy yeniden yapılanma, aristokrat konakları, manastırlar, İtalyan mahalleleri | AMAD'da açık erişim kaydı (arama özeti) |
| 30 | **Kondyli & Anderson (ed.), *The Byzantine Neighbourhood*** (Routledge 2022) | Bizans mahallesi kavramı, mekân ve toplum | Telifli; ayrıntı okunmadı |

**Ev tipleri, malzeme, renk — ne biliyoruz, ne bilmiyoruz:**

- **Kanıt zayıf.** Türkçe akademik yazında “Bizans evi konusunda bilgimiz çok kısıtlı” vurgusu var; fetihten
  sonraki vakıf kayıtlarında (Ayasofya Vakıfları Tahrir Defteri, 1546 İstanbul Vakıfları Tahrir Defteri, Fatih
  vakfiyeleri) Bizans'tan kalma **“kâfirî” yığma (taş/tuğla) yapılar**, çoğu tek katlı, üstlerine sonradan eklenen
  **tahta “gurfe” odalarıyla** görünüyor; yani kâgir alt + ahşap üst karma bir doku (istanbultarihi.ist, Emre Can
  Yılmaz, “Fetih ve sonrasında İstanbul'da barınma kültürü”) (20 Ara derinlik turunda düzeltildi: makale doğrudan
  okundu; “1455 ve 1477 tahrirleri” değil vakıf tahrir defterleri ve vakfiyeler anılıyor, “yarı kâgir–yarı ahşap”
  ifadesi metinde yok). Bu, 1453 sahnesindeki sıradan evler için kullanılabilecek **en yakın** belgesel kanıt.
- **Kamu yapıları için iyi kanıt:** taş ve tuğla almaşık örgü (kara surlarında iç sur kireçtaşı blok kaplama,
  7–11 sıra tuğla bandı, her biri ~40 cm; Wikipedia, Walls). Orta Bizans'ta gömme tuğla tekniği (*recessed
  brick*; bu oturumda ayrıca doğrulanmadı). Kiliselerin kubbe ve çatılarında kurşun (Latin İmparatoru II. Baldwin'in
  Büyük Saray'ın kurşun çatılarını sattığı anlatılır; Wikipedia, Great Palace).
- **Çok katlı apartman + ahşap balkon:** Zenon ve Leon'un balkon kuralları balkonun yaygın olduğunu gösterir; kat
  sayısı için doğrudan sayı bulunamadı (doğrulanmadı). Ev başına kat sayısı, çatı malzemesi (kiremit mi), cephe
  rengi **temsilî** kalmak zorunda.
- **Görsel kaynak olarak minyatürler:** Madrid Skylitzes (12. yy) ve Manasses Kroniği (14. yy) sahnelerindeki evler
  stilize; ölçü değil **üslup** kaynağı (bkz. belge 13).

**Nüfus ve yoğunluk (yalnız kaynaklı sayılar; ara değer yok):**

| Dönem | Tahmin | Kaynak | 3B için anlamı |
|---|---|---|---|
| 361 | ~300.000 | Wikipedia *Demographics of Constantinople* (Chandler & Fox 1974; Chandler 1987) | Konstantin suru içi dolmaya başlıyor |
| ~500 | 400–500 bin | aynı sayfa, Morris 2010 s. 113 | Theodosius suru içi en dolu hâl; yine de bahçe ve açık sarnıçlar var |
| 541 (veba öncesi) | ~500.000 | aynı | — |
| 7. yy | ~350.000 | aynı (Chandler; Morris küçük bulur) | Çöküş başlar; birçok yapı terk |
| 1000 / 1100 | ~500 bin / ~400 bin | aynı | Komnenos yeniden yapılanması |
| 1204 öncesi | ~400.000 | Talbot, *DOP* 47 (1993) s. 246 (Wikipedia, Constantinople) | Yoğun ama sur içinde geniş tarım alanları |
| 1203–1204 | Üç büyük yangın: Temmuz 1203 ~120 akre (~0,49 km²), ~20.000 evsiz; Ağustos 1203 “büyük yangın” ~100.000 evsiz (kaynaksız); Nisan 1204 ~15.000 evsiz | Wikipedia, *Fourth Crusade* (Phillips 2004) | 1204 sonrası sahnede yanık ve boş alanlar |
| 1261 | ~35.000; VIII. Mihail'in sonunda ~70.000 | Madden 2004; Norwich 1996 (Wikipedia) | Yarı boş şehir |
| 1350 | ~80.000 | Chandler | Kara Ölüm (1347) sonrası |
| 1403 | Clavijo: “bostan ve tarlalarla ayrılmış küçük mahalleler”, her yerde yıkık saray ve kilise; yoğunluk Marmara ve Haliç kıyılarında | Wikipedia, Constantinople (istanbultarihi.ist'e dayanır) | **“Köylerin toplamı” görüntüsünün kaynaklı dayanağı** |
| 1453 | 30–50 bin (Tedaldi 30–36 bin; Andrea di Arnaldo 50 bin; Nicolle ~50 bin) | Wikipedia, Constantinople | Sur içi alanın (Theodosius suru içi ~14 km²) büyük kısmı yeşil |

Ölçek fikri vermek için (hesap, kaynak değil): Konstantin suru içi ~6 km², Theodosius suru içi ~14 km² (Wikipedia
bilgi kutusu). 1453'te 40.000 kişi, ev başına 5–8 kişi varsayımıyla 5.000–8.000 hane eder; bu **bizim
varsayımımızdır**, sayfada sayı olarak yazılmaz, yalnızca maketteki ev adedini ayarlamak için kullanılır.

### 4. Simge yapılar: hangi kaynakta ölçülü çizim var?

Ayrıntılı yapı yapı inceleme belge 08'de. Burada yalnızca **kaynak türü ve lisans** açısından:

| Yapı | Ölçülü / bilimsel çizim | Lisans durumu | Bilinen ölçüler (3B için) | Belirsiz olan |
|---|---|---|---|---|
| Ayasofya | **Van Nice, *Saint Sophia in Istanbul: An Architectural Survey*** (Dumbarton Oaks 1965–1986, 91 cm'lik portföy, iki taksit, ~46 levha). Lazer tarama: yeraltı yapıları (De Gruyter, *pdtc-2021-0014*), üst yapı nokta bulutu Calabria Üniversitesi'nde | Van Nice telifli; tarama verisi açık değil (istek gerekir) | Kubbe 55,6 m, çap ~31 m (`istanbul-tarihi.md` §24) | 537'deki ilk (daha alçak) kubbe; Bizans dönemi avlu ve çevre yapılar |
| Büyük Saray | **Labarte 1861** (2 katlanır plan; varsayımsal), **Ebersolt 1910** (*Le Grand Palais…*, archive.org), **Mamboury & Wiegand 1934** (*Die Kaiserpaläste…*, 31 şekil, 118 levha), St Andrews kazıları 1935–38, Talbot Rice 1952–54; **Calahorra Bartolomé, *The Great Palace*** (Cambridge Elements, çevrimiçi 27 Ocak 2026, ISBN 9781009675482) **3B sanal canlandırma** içerir | Labarte ve Ebersolt kamu malı; Mamboury (ö. 1953) ve Wiegand (ö. 1936) 2024'ten beri ömür+70 ile büyük olasılıkla kamu malı (**doğrulanmadı**, yayıncı hakları ayrı); Calahorra telifli | ~16 ha, kıyıya ~33 m inen 6 teras; **alanın dörtte birinden azı kazılmış** (Wikipedia) | Pavyonların çoğunun yeri ve biçimi: yazılı kaynaktan çıkarım (*De ceremoniis*). Ebersolt'un kendisi “her canlandırma varsayımsal kalacak” der |
| Hipodrom | Kazılar (1950–51 Rüstem Duyuran; 1993'te Sultanahmet'te ortaya çıkan basamaklar); Panvinio gravürü (1600, 1580 tarihli; olasılıkla 15. yy sonu çizime dayanır); Lambert Wijts 1573; Freshfield Albümü (1574, Trinity College) | Gravürler kamu malı | ~450×130 m; ~100.000 seyirci; sphendone alt kısmı ayakta; pist bugünkü zeminin ~2 m altında | Tribünlerin yüksekliği, kathisma'nın biçimi |
| Kara surları | **Meyer-Plath & Schneider, *Die Landmauer von Konstantinopel* II** (1943; 170 s., 65 levha); **Asutay-Effenberger 2007/08** (Millennium-Studien 18, **OAPEN'de açık erişim**, lisans türü doğrulanmadı); van Millingen 1899 (kamu malı) | 1943 yayını: Schneider ö. 1952 → ömür+70 ile kamu malı olabilir; Meyer-Plath'ın ölüm yılı doğrulanmadı | İç sur 12 m yükseklik, 4,5–6 m kalınlık, 96 kule (15–20 m); dış sur 8,5–9 m, 62 kule; hendek >20 m genişlik, ~10 m derinlik; ~5,7 km (Wikipedia, Turnbull 2004'e dayanır) | Bugün sağlam: çok. **Maketin en iyi belgelenmiş parçası** |
| Blakherna | Dark & Özgümüş 2013 (bölüm); Tekfur Sarayı ve Anemas ayakta | — | Manuel suru: ~220 m, 8 yuvarlak/sekizgen + 1 kare kule, üstte ~5 m kalınlık | Sarayın kendisi neredeyse tamamen kayıp |
| Havariyun | **Ölçülü çizim yok**; kalıntı yok. Prokopios, Konstantinos Rhodios (10. yy), Mesarites (12. yy) tarifleri; Venedik San Marco benzer plan (kopya değil); Dark & Özgümüş 2002 (*Fatih Camii'nden yeni kanıt*); Mullett & Ousterhout (ed.) 2020 Dumbarton Oaks cildi (künye bu oturumda doğrulanmadı) | Metinler kamu malı (çevirileri telifli) | Haç planlı, beş kubbe | **Neredeyse tamamı varsayım**; maketlerde “temsilî” etiketi zorunlu |
| Sarnıçlar | Forchheimer & Strzygowski 1893; Crow–Bardill–Bayliss 2008 (Harita 12) | 1893 kamu malı | Yerebatan, Binbirdirek ölçülü; açık havuzlar (Aspar, Aetios, Mokios) arazide okunur | Kapalı sarnıçların bir kısmının yeri |
| Sütunlar | Konstantin sütunu (Gurlitt 1912 canlandırması), Arkadius sütunu (Freshfield 1574 çizimleri), Dikilitaş, Yılanlı Sütun | Kamu malı çizimler | `istanbul-tarihi.md` §24 | Heykelli tepe kısımları |

**Tarihleme aracı:** Bardill, *Brickstamps of Constantinople* (OUP 2004, 2 cilt). Tuğla damgalarından yapı tarihleri;
Ken Dark'ın eleştirisi: “tarihleme çoğu zaman ilk göründüğünden zayıf”. 3B'de yapı **hangi dönem sahnesine
girer** sorusunda dipnot kaynağı.

**Yakın tarihli canlandırmalar (ilham, veri değil):**

| Proje | Ne | Lisans | Bize |
|---|---|---|---|
| **Byzantium 1200** (Tayfun Öner ekibi; metinler © Albrecht Berger) | 1200 yılında şehrin yapı yapı bilgisayar canlandırmaları; Hipodrom, saray, Havariyun | “Tüm görseller © byzantium1200.com”; açık lisans yok | Yalnızca bağlantı ve karşılaştırma. Görsel kullanmak için izin gerekir |
| **FHW, *Hagia Sophia: 1500 Years of History*** (Tholos, Atina; 2015'ten) | Ayasofya'nın yapım evreleri, dijital canlandırma | Telifli | Ayasofya evreleri için referans |
| **World History Encyclopedia, Hagia Sophia 537 CE** 3B modeli | “Bir miktar sanatsal serbestlik” (yapımcının notu) | Sitenin lisansına bağlı (doğrulanmadı) | Uyarı örneği |

### 5. Görsel tanıklar (dönemin ve sonrasının resimleri)

| # | Kaynak | Dönemi gösterir mi? | Çözünürlük (Commons) | Lisans | 3B'de kullanım |
|---|---|---|---|---|---|
| 31 | **Buondelmonti, *Liber insularum Archipelagi*** haritası (özgün ~1420/1422; kopyalar farklı) | **Fetih öncesi şehrin tek haritası.** Kopyalar: Düsseldorf ULB Ms. G 13 (1485–90), BnF, Marciana Lat. X.123, Bodleian (Ms. Canon. Misc. 280, 1474), Laurenziana, Greenwich NMM (1420 tarihli), Gennadios (MapAeg dijital edisyonu) | Düsseldorf 2.184×3.181 (ULB'de en yüksek boy indirilebilir); BnF 592×746; Marciana 561×702 | Kamu malı | 1453 öncesi **hangi yapıların ayakta ve göze çarpan** olduğu (Ayasofya, Havariyun, sütunlar, Hipodrom, Blakherna), yeşil boşluklar. Konum doğruluğu düşük, şematik. Kopyalar arası farklar (bazı geç kopyalara Osmanlı eklemeleri) **bu oturumda doğrulanmadı** |
| 32 | **Vavassore, *Byzantium sive Constantineopolis*** (ağaç baskı) | Erken Osmanlı şehri, ama henüz ayakta olan Bizans anıtlarıyla (sütunlar, Hipodrom) | Germanisches Nationalmuseum kopyası 1.800×1.267 (~1535); **Houghton 51-2570 kopyası 2.592×1.836** | Kamu malı (Houghton hak iddia etmiyor) | 1453 sahnesinin silueti ve sur hattı için kontrol; Osmanlı eklemelerini (Fatih Camii, Yedikule) çıkararak okunmalı. Tarih tutarsızlığı: Commons ~1535, bizim belgemiz ~1520 |
| 33 | **Schedel, *Weltchronik*** (Nürnberg 1493) | Büyük ölçüde hayalî, kalıplaşmış şehir görünümü (yaygın görüş; ayrıca doğrulanmadı) | 1.000×1.625 | Kamu malı | **Topografya değil, üslup**: gravür estetiği, NPR gölgelendirme referansı (belge 13) |
| 34 | **Panvinio** (1600), **Freshfield Albümü** (1574), **Lambert Wijts** (1573), **Gyllius** (1561 Latince; 1729 İngilizce baskı) | Osmanlı döneminde hâlâ ayakta Bizans kalıntıları: Hipodrom, Arkadius sütunu, Yılanlı Sütun | Commons'ta çeşitli | Kamu malı | Yok olmuş anıtların biçimi (sütun kabartmaları, heykel kaideleri) |
| 35 | **Ayasofya güneybatı giriş mozaiği** (10. yy sonu) | Konstantin şehri, Justinianus Ayasofya'yı sunar: **sembolik şehir maketi** | Commons, yüksek | Eser kamu malı, fotoğraf CC0 | Sayfada “Bizanslılar şehri böyle tasvir etti” karşılaştırması; biçim kaynağı değil |
| 36 | **Tabula Peutingeriana** (Roma özgünlü Orta Çağ kopyası) ve **Du Cange'ın *Urbis Constantinopolitanae in XIV regiones divisae*** haritası (17. yy, BnF Gallica kopyaları) | Peutinger: simgesel. Du Cange: 14 bölgenin erken modern canlandırması | Commons | Kamu malı | Tarihyazımı katmanı (“şehri yeniden kurma çabası 300 yıllık”) |

### 6. 1204 sonrası seyrekleşme ve 1453 öncesi görünüm

Kanıt zinciri (yukarıdaki tablolardan): 1203–04 yangınları → Latin dönemi yağması (kurşun ve bronz sökülmesi,
Talbot 1993) → 1261'de ~35.000 kişi → Blakherna ana saray, Büyük Saray harap → 1347 Kara Ölüm → Clavijo 1403:
“bostan ve tarlalarla ayrılmış küçük mahalleler” → Buondelmonti haritasında geniş boşluklar → 1453'te 30–50 bin.

**Maket için çıkarım:** 1453 sahnesi “dolu bir Orta Çağ şehri” değil; **kıyı boyunca (Haliç ve Marmara) sıkışık
şeritler, iç kesimde kilise ve manastır çevresinde köy kümeleri, aralarda bostan, bağ, yıkıntı, açık sarnıç
çanakları (Aspar, Mokios, Aetios bostana dönmüş)**. Galata ise küçük ama kalabalık (Clavijo). Hangi semtte küme
olduğu için en iyi kaynak 1455 tahriri (İnalcık, *The Survey of Istanbul 1455*) olabilir; bu oturumda okunmadı
(belge 04 ile ortak iş).

## Dönem dönem: elimizde ne kadar kanıt var, nerede tahmin ediyoruz?

Ölçek: ●●● güçlü (ayakta ya da kazıyla ölçülü) · ●● orta (yeri bilinir, biçimi tarif/benzetme) · ● zayıf
(yalnız metin) · ○ yok (temsilî üretim).

| Katman | Byzantion (MÖ 667 – MS 324) | 4–6. yy (330–565) | Komnenos, 12. yy | 1453 |
|---|---|---|---|---|
| Kıyı çizgisi | ●● jeoarkeoloji (Yenikapı istifi); genel hat Sémhur | ●●● Sémhur + Yenikapı + liman kitabı | ●● Theodosius limanı dolmakta (11. yy sonrası) | ●●● Sémhur; Theodosius limanı bostan |
| Surlar | ● Byzas ve Severus surları yalnız metin (Patria, Zosimos); çizgilerimiz şematik | ●●● Theodosius surları ayakta; ●● Konstantin suru (metin + sarnıç dayanakları) | ●●● + Blakherna (Manuel suru ayakta) | ●●● |
| Ana yollar | ● akropol kapısı = Milion yeri | ●● Mese ve kolları bilinir; ikincil ağ Berger'in varsayımı | ●● | ●● Mese izi; Osmanlı Divanyolu aynı hatta |
| Forum, meydan | ● Strategion, Tetrastoon (yer yaklaşık) | ●● Augustaion, Konstantin, Theodosius, Bous, Arkadius forumları: yeri ●●, biçimi ● | ●● çoğu ayakta ama işlev değişmiş | ● çoğu yıkık; Konstantin sütunu ve Hipodrom ayakta |
| Simge yapılar | ○ tapınaklar (Patria'da adlar; yer belirsiz) | ●●● Ayasofya, Küçük Ayasofya, Aya İrini, Yerebatan; ●● Hipodrom; ● Büyük Saray; ● Havariyun | ●●● Pantokrator, Kariye çekirdeği; ● Blakherna sarayı; Büyük Saray çökmekte | ●●● ayakta kalanlar; ● Havariyun (1461'de yıkılacak); Büyük Saray harabe |
| Limanlar | ●● Neorion, Prosphorion (yerleri) | ●●● Julianus, Theodosius (kazı), Prosphorion | ●● Kontoskalion; İtalyan iskeleleri Haliç'te (yerleri Magdalino/Berger, **doğrulanmadı**) | ●● Kontoskalion kapılı; Haliç zinciri |
| Konut dokusu | ○ Megara kolonisi evleri: hiç kazılmadı | ● Notitia sayıları, Zenon yasası; plan yok | ● Magdalino (aristokrat konakları, manastırlar) | ● 1455/1477 tahrirleri (yarı kâgir–yarı ahşap), Clavijo |
| Yoğunluk (hangi alan dolu) | ○ yalnız akropol çevresi (Sarayburnu) | ●● Notitia bölge bölge; Mango 1985 | ● | ●● Clavijo + Buondelmonti + nüfus |
| Bina yükseklikleri | ○ | ●●● anıtlar; ○ evler | ●●● anıtlar; ○ evler | ●●● anıtlar; ○ evler |
| Malzeme, renk | ○ (Yunan kolonisi genelinden çıkarım) | ●● taş–tuğla almaşık, kurşun kubbe, mermer revak | ●● gömme tuğla, taş–tuğla almaşık (ayakta kiliseler) | ●● harap anıtlar + ahşap/karma evler |

**Özet karar önerisi:**

- **Byzantion:** dürüst olan, yalnız arazi + akropol tepesi + şematik sur + birkaç “temsilî” küme. Ev dokusu
  üretilirse açıkça “temsilî Yunan kolonisi” yazılmalı. Bu dönem için 3B'ye fazla yatırım yapılmamalı.
- **4–6. yy:** en zengin kanıt. Pilot için iyi aday olabilir (anıtlar ayakta, Notitia var), ama konut dokusu
  tamamen üretim.
- **12. yy:** Byzantium 1200'ün seçtiği dönem; anıt kanıtı iyi, ama İtalyan mahalleleri ve sarayın hâli için
  derin okuma gerekir. Bizim için “orta” öncelik.
- **1453:** **önerilen pilot (ARASTIRMA_PROMPTU'nun önerisiyle aynı)** çünkü (a) Sémhur katmanı zaten hizalı,
  (b) seyrek şehir az bina demek, yani telefonda ucuz ve **uydurma oranı düşük**, (c) Buondelmonti, Vavassore,
  Clavijo üç bağımsız tanık, (d) sayfanın anlatısının doruğu.

## Bize uygunluk

**A — Yaşayan maket (kodla üretilmiş):**
- *Yarar:* Cplakidas SVG ailesi (CC BY-SA) + `geo.json` hizalaması = simge yapıların ve forumların yeri bedava.
  Notitia bölge sayıları + Clavijo/nüfus = dönem başına ev adedi ve dağılım kuralı. Liman tablosu = su/kara
  maskesinin dönemlere göre değişimi. Sur ölçüleri = parametrik sur üreticisi için gerçek sayılar.
- *Yaramaz:* Bayülgen & Saner, Müller-Wiener, Van Nice çizimleri taranıp konamaz; yalnız ölçü okunur.
- *Neden:* repo herkese açık, CC BY-SA türevleri aynı lisansla anılmalı (zaten Sémhur için yapılıyor).

**B — Gerçekçi canlandırma (alınmış/yaptırılmış modeller):**
- *Yarar:* Ayasofya, kara surları, sarnıçlar, Hipodrom için ölçülü kaynaklar yeterli; bir modelciye “brief” olarak
  bu belgenin 4. bölümü verilebilir. Calahorra Bartolomé 2026 Büyük Saray için en güncel akademik canlandırma.
- *Yaramaz:* Havariyun ve Büyük Saray için “gerçekçi” görünüm, kanıttan fazlasını söyler; gerçekçi doku
  “kesin bilgi” izlenimi yaratır.
- *Neden:* belge 16'daki dürüstlük ilkesi. Gerçekçi yalnız ●●● yapılara.

**C — Yapay zekâ sokak sahneleri:**
- *Yarar:* Kaynak görsel olarak kamu malı gravürler (Vavassore Houghton kopyası, Buondelmonti Düsseldorf,
  Freshfield, Panvinio) yeterli çözünürlükte ve serbest.
- *Yaramaz:* Bizans **sokağının** kendisine dair hiçbir görsel tanık yok; minyatürler stilize. Üretilen her sokak
  tamamen yorum olur.
- *Neden:* `istanbul-tarihi.md` §21'deki karar (“yapay zekâyla tarihî görüntü yok”) ile çatışır. C yolu Bizans için
  ancak açıkça “yorum” bölümünde, kaynak gravürü yanında gösterilerek savunulabilir. **Bu çatışma kullanıcıya
  sorulmalı** (belge 20).

## Denemeler

**1. Pleiades'te İstanbul ne kadar dolu?** (`/tmp/claude-0/s/154294549642/scratchpad/arastirma/a03/pleiades_bbox.py`)
- Girdi: `isawnyu/pleiades.datasets` `data/gis/places.csv` (v4.1, 28 May 2025, 41.480 yer; GitHub'dan, CC BY 3.0).
- Kutu 40,98–41,05 K / 28,90–29,06 D: **63 kayıt**, 41'i “precise”; 21'i “Untitled” ve hepsi aynı kaba noktada
  (41,0 / 29,0). Kaba sur içi kutusunda **24 kayıt**: Ayasofya, Hipodrom, Dikilitaş, Yılanlı Sütun, Küçük Ayasofya,
  Theodosius Forumu, Havariyun, Neorion, Blakherna, Theodosius surları, Büyük Saray (rough), Limen tou Kaisariou…
- **Eksikler:** Konstantin Forumu ve sütunu, Milion, Augustaion, Yerebatan, Mese, Julianus limanı, Pantokrator,
  Kariye. Sonuç: Pleiades kimlik eşlemek için iyi, konum kaynağı olarak yetersiz.

**2. Wikipedia kategorilerinden toplu koordinat çekme** (`wiki_cat.py`): Wikimedia API paylaşılan vekilden **429
Too Many Requests** döndü; yapılamadı. Yöntem hazır; başka bir oturumda yavaş hızla (istek başına birkaç saniye)
denenebilir. Wikipedia `{{coord}}` değerleri bilgi (fact) olduğu için lisans sorunu yok.

**3. Cplakidas SVG'si Sémhur hizalamasına oturuyor mu?** Commons'tan SVG indirme de hız sınırına takıldı; dosyalar
alınamadı. Soy ilişkisi (Sémhur'un arka planı = Cplakidas) Commons sayfasından **doğrulandı**; geometrik çakışma
**denenmedi**. Faz önerisi: `geo.py`'nin hizalama adımını Cplakidas SVG'sine aynen uygulayıp kontrol noktalarını
(Ayasofya, Altınkapı, Çemberlitaş) karşılaştırmak; fark < 50 m ise kilise/forum katmanları doğrudan alınır.

## Açık kalanlar / doğrulanamayanlar

- Notitia toplam sayıları arama özetlerinden (fhw.gr, constantinople.carrd.co, Livius); Seeck veya Matthews
  baskısıyla karşılaştırılmadı. “9 prenses sarayı” gibi bazı kalemler çelişkili geldi, belgeye alınmadı.
- Zenon yasasındaki **kesin mesafe rakamı** (yaygın aktarım: 12 ayak) doğrulanamadı; yalnız Leon'un 10 ayak ve
  Justinianus'un 100 ayak kuralları kaynaklı.
- Asutay-Effenberger kitabının OAPEN lisans türü (CC BY-NC-ND?) ve ADS'deki JRS Monograph 11 PDF'lerinin yeniden
  kullanım lisansı doğrulanmadı.
- Mamboury & Wiegand 1934 ve Meyer-Plath & Schneider 1943 levhalarının telif durumu (ömür+70 hesabı ve yayıncı
  hakları) doğrulanmadı; kullanmadan önce hukuki bakış (belge 17).
- Buondelmonti kopyaları arasındaki farklar (hangi geç kopyada Osmanlı eklemeleri var) — Manners 1997 ve Gerola
  1931 okunamadı.
- OpenHistoricalMap'in İstanbul Bizans kapsamı, Turkish Archaeo News KML'inin içeriği, Myles Zhang'ın veri
  paylaşım koşulları, “Şehri Konstantin” (2020) projesinin kimliği doğrulanamadı.
- Bayülgen & Saner kitabının planlarının hepsinin 1:2.000 olup olmadığı; DAI'nin 2017'de yayımladığı söylenen
  fotogrametrik kadastro planının künyesi bulunamadı.
- İtalyan mahallelerinin (Venedik, Pisa, Ceneviz, Amalfi) Haliç kıyısındaki kesin sınırları bu oturumda okunmadı.
- Bizans konutunun kat sayısı, çatı malzemesi ve cephe renkleri için doğrudan kaynak bulunamadı; konut hep temsilî.

## Derinlik turu (20 Ara 2026)

Erişim 2026-12-20. Ağ açıktı ama bazı siteler (SALT, Heidelberg Propylaeum kitap sayfaları, OAPEN, AMAD, Archnet,
Wikimedia API) bot koruması, 429 ya da DNS reddi verdi; onlara dolaylı yoldan (DataCite/Crossref künyesi, IIIF
manifesti, archive.org meta verisi) bakıldı. İndirilen ham dosyalar
`/tmp/claude-0/s/154294549642/scratchpad/arastirma/derin-tarih/` altında; depoya konmadı.

### Doğrulananlar

| Kaynak | Ne doğrulandı | Bize ne yarar |
|---|---|---|
| **Turkish Archaeo News, “Byzantine Istanbul”** [16, 42] | CSV ve KML indirildi (`derin-tarih/tan/`). **50 satır / 50 nokta.** CSV başlıksız, `;` ayraçlı, 7 alan: şehir; ülke; ad (çoğu “Türkçe ad/eski ad” eğik çizgiyle); birleşik DMS koordinat; enlem (DMS); boylam (DMS); tür. Türler: kilise (`temple`) 22, sarnıç 8, sütun 4, sur 4, saray 4, manastır 3, forum 2, su kemeri 1, hipodrom 1, kalıntı 1. KML yalnız ad + nokta (WGS84). Sayfa 21.03.2018'de açılmış, son değişiklik 23.03.2019, “yapım aşamasında” notlu. **Lisans: sitenin alt bilgisinde CC BY-NC-ND 3.0** (dosyalara ayrı lisans yok). | Küçük ama temiz bir kontrol listesi. ND (türev yasak) yüzünden dosyayı olduğu gibi yeniden yayımlamak sorunlu; koordinat bir olgu olduğu için her noktayı Wikipedia/Müller-Wiener ile doğrulayıp kendi listemize yazmak doğru yol |
| **OpenHistoricalMap** [17, 43] | Overpass API'yle sorgulandı (kutu 40,95–41,12 K / 28,85–29,12 D). Kutuda 1.617 nesne; `start_date` taşıyan **174**, bunların **63'ü 1453'ten önce başlıyor**. Ama 63'ün **39'u imparatorluk ölçeğinde sınır ilişkisi** (Doğu Roma, Latin, Osmanlı sınırları); şehre özgü olan ~24 nesne: Byzantium noktası (MÖ 659), Hipodrom (2 çizgi, 324–1453), Ayasofya'nın 4 kaydı (360, 415, 537 ve bir ilişki), Konstantin sütunu, Örme ve Mısır dikilitaşları, Konstantin suru (336), Valens kemeri (373), Mese (2 çizgi, 400–1453), Theodosius surları (413), Khrysopolis, 2 kilise binası. 1453–1923 arası 57 nesnenin çoğu 1872 sonrası demiryolu ve Tünel (1875); Topkapı (1478), Sultanahmet (1616), birkaç cami ve çeşme. Lisans CC0 (API yanıtında). | OHM İstanbul için **iskelet bile değil**, birkaç simge çizgi. Kaynak olarak yaramaz; kendi gazetteer'imizi CC0 olarak oraya katkı yapmak mümkün |
| **Myles Zhang, *Time-Lapse Evolution of Istanbul's Urban Form*** [17, 45] | Sayfa doğrudan okundu (Ocak 2025, güncelleme Mayıs 2026). **Yöntem:** “bilinen ~200 büyük arkeolojik alanın” ölçekli planları (çoğu Archnet'ten, bir kısmı Columbia MCID'den) Photoshop'ta aynı ölçeğe getirilip renklendirilmiş, QGIS'te bugünkü uydu görüntüsüne georeferanslanmış; etiket ve renk Illustrator'da, yakınlaştırmalar Final Cut Pro'da. Üç dönem (330–1453, 1453–1923, 1923–), her dönemde tahmini kıyı çizgisi; Roma yolları “spekülatif” diye etiketli. **Kaynaklar:** Hendrix 2016, “Şehri Konstantin” 2020 (koordinatlar), Archnet, Columbia MCID, Commons'taki Cplakidas haritası, *Notitia*, Lanciani'nin *Forma Urbis Romae*'si (ilham; harita adı *Forma Urbis Constantinopolis*). **Veri:** “georeferanslı haritalar ve planlar için e-posta atın, paylaşırım.” **Lisans:** açık lisans yok; büyük harita Google Drive'da “(c) Myles Zhang” adıyla; film YouTube'da. | Belgedeki “e-postayla isteniyor, telifli/izinle” bilgisi doğru. Yöntemi bizimkine çok yakın (planı ölçekle → georeferansla → dönemle renklendir); dönem başına kıyı çizgisi fikri bizde de var |
| **“Şehri Konstantin” (2020)** [44] | Kimliği bulundu: **cityofconstantine.com**, “City of Constantine: Mapping the remnants of Byzantine Constantinople”. Sayfaya gömülü veriden **91 nesne** okundu: kilise 18, anıt 17, kapı 10, su yapısı 9, manastır 9, kamusal alan 7, bina 6, saray 6, sur 5, cadde 4; geometri 59 nokta, 19 çokgen, 10 çizgi, 3 daire. Her nesne **bugünkü durumuyla** etiketli: iyi 36, zayıf 19, iz (*vestigial*) 21, kayıp 15 (sınıfların tanımı “About” sayfasında). Yazar adı yok (e-posta ve X hesabı var); lisans yazılı değil → telifli say. | **“Bugün ne kadarı ayakta” sınıflaması**, belge 16'daki “bilinen / tahmin / temsilî” katmanına hazır bir dil. Koordinatlar çapraz kontrol için |
| **Zenon yasası** (CJ VIII.10.12) [31, 46] | Saliou 2018'in tam metni (HAL PDF, 55 s., Yunanca metin + Fransızca çeviri) okundu. **§2: evler arası 12 ayak (~3,6 m)** ✔ (yaygın aktarım doğru). **§4: deniz manzarasını kapatan yapıya 100 ayak (~30 m)** sınırı. **§5 balkonlar (*solaria*):** yalnız tahtadan değil “Roma usulü” yapılacak; karşılıklı iki balkon arası **10 ayak**; sokak **10 ayaktan darsa balkon ve çıkma yasak**; yerden en az **15 ayak (~4,5 m)** yüksekte; altına sütun ya da duvar konmaz; sokaktan balkona merdiven yasak (gerekçe yangın). **§6:** Milion ile Capitolium arasındaki revaklarda sütun aralarına yapılan dükkânlar en çok **6 ayak geniş, 7 ayak yüksek**, her dört sütunda bir geçit açık, dışı **mermer kaplı**. VI. Leon Nov. 113 (Scott çevirisi, okundu): balkon komşu binaya 10 ayaktan yakın olamaz ✔ | A yolu için doğrudan **kural parametresi**: Mese revak dükkânının boyu, balkon yüksekliği, dar sokakta çıkma yok. Bir yasa uygulamayı değil kuralı gösterir; “yasa böyle diyordu” diye etiketlenmeli |
| **Bayülgen & Saner** [11, 47] | Byzantine Review 07.2025.052 (P. Niewöhner) PDF'i okundu: **Plan 1** yarımadanın tamamı **1:10.000**; **Plan 2–7** altı bölge **1:2.000**; **Plan 8–44** alt bölge ya da tek yapı **1:1.000–1:200**. 2006 fotogrametrik kadastro haritasının üstüne çizilmiş, el çizimi planlar sayısal olarak yeniden çizilmiş; Schneider 1936 ve Müller-Wiener 1977 haritalarının yerini alıyor; “çağımızın kesin haritası” alıntısı ✔. Künyede yayın yılı **2025**, xxii + 696 s., 44 plan, ISBN 978-625-943349-3. | “Hepsi 1:2.000 mi?” açık sorusu kapandı. Yıl çelişkisi aşağıda |
| **Müller-Wiener, Kleiss, Meyer-Plath & Schneider** (DAI Zenon) [1, 13, 39] | MW: Tübingen, Wasmuth 1977, 534 s., 631 resim, cepte 1 renkli katlanır harita ✔. Kleiss: Tübingen 1965, 15 s. + 1 katlanır harita (ölçek kayıtta yok) ✔. Meyer-Plath & Schneider: Berlin, de Gruyter 1943, 170 s., *Denkmäler antiker Architektur* 8 ✔ | Künyeler doğru |
| **Daim & Kislinger, *The Byzantine Harbours of Constantinople*** [22, 48] | DataCite: yayıncı Propylaeum, yayın yılı **2022** (basılı RGZM baskısı 2021), lisans **CC BY-SA 4.0** ✔. Aynı ciltte Effenberger, “Constantinople / İstanbul: The Early Pictorial Sources” ve “The Kynegion District and Its Harbour in Late Byzantine and Ottoman Times” bölümleri; Almanca öncülü *Die byzantinischen Häfen Konstantinopels* (2018) | Effenberger'in erken görsel kaynaklar bölümü de CC BY-SA: Vavassore/Buondelmonti tartışması için açık lisanslı kaynak (belge 04 ile ortak) |
| **Asutay-Effenberger, *Die Landmauer von Konstantinopel-İstanbul*** [39, 49] | Crossref: De Gruyter 2007, DOI 10.1515/9783110203998, **CC BY-NC-ND 4.0** ✔ (OAPEN sayfası açılmadı) | Kara surları için açık okunur kitap; çizimleri türev yasağı yüzünden sayfaya konamaz, ölçüleri okunur |
| **Ebersolt 1910** [39, 50] | archive.org kaydı **Public Domain Mark 1.0**, PDF (6,5 MB) + JP2 ✔ | Büyük Saray canlandırma levhaları serbest |
| **istanbultarihi.ist, barınma makalesi** [34] | Yazar Emre Can Yılmaz; düzeltme §3'te. Ek: Paleologos döneminde konutta **ahşabın arttığı tahmin ediliyor**, son dönemdeki arkeolojik boşluk da bunu destekliyor; Türklerin en çok karşılaştığı tip büyük olasılıkla **“Mistra tipi” uzun, beşik çatılı, üçgen alınlıklı ev**; Panvinio'nun 16. yy ortası Atmeydanı çiziminde beşik çatılı evlerde Bizans duvar işçiliği izleri; 1478 tahririne göre nüfus ~70.000 tahmini | 1453 sahnesinin sıradan evi için daha somut bir tarif: **beşik çatı, taş-tuğla alt kat, ahşap üst oda**. Yine “temsilî” |
| **Livius, *Notitia*** [28] | 4.388 *domus* ✔ ve “4.388 ev olamaz, büyük olasılıkla özel konaklar” yorumu ✔; metnin tarihi “büyük olasılıkla 447–450”; Seeck baskısına dayanıyor. Collectio: şehrin boyu Altınkapı'dan denize **14.075 ayak**, eni **6.150 ayak** (Roma ayağı ~0,296 m ile ~4,2 × ~1,8 km; bu çeviri bizim hesabımız). Öteki toplamlar (322 sokak, 153 hamam…) bu sayfada görülmedi | Kısmen doğrulandı |
| **Byzantium 1200** [40] | Telif sayfası okundu: “bütün resimler © Byzantium 1200”; **eğitim amaçlı kullanım için e-postayla izin** isteniyor, öteki amaçlar ücretli hizmet. Yönetici **A. Tayfun Öner** (APAN kaydı, Kostenec & Öner 2007 rehberi) [55, 56] | Belgedeki “görsel kullanmak için izin gerekir” doğru; izin yolu artık belli |

### Düzeltilenler

- §3 “Ev tipleri” maddesi: “1455 ve 1477 tahrirlerinde yarı kâgir–yarı ahşap” → makalede vakıf tahrir defterleri ve
  vakfiyeler geçiyor; kâgir “kâfirî” yapı + ahşap gurfe olarak düzeltildi.
- §3 tablo satırı 27: 100 ayak deniz manzarası kuralı Justinianus'a değil, Zenon yasasının §4'üne ait; Nov. 63 hileyi
  kapatıyor. Düzeltildi.

### Yeni bulunanlar

| Ne | Ne verir | Lisans · erişim | Bize ne yarar |
|---|---|---|---|
| **Forchheimer & Strzygowski 1893** archive.org taramaları [51] | Sarnıçların plan ve kesitleri; iki tarama: Toronto (296 görüntü) ve Harvard/Google (288 görüntü, “NOT_IN_COPYRIGHT”) | Kamu malı | Belgede “tarama yeri bulunamadı” denmişti; artık var. Sarnıç sütun düzenleri için ölçü kaynağı |
| **van Millingen**, *Byzantine Constantinople: the walls…* (1899) ve *Byzantine Churches in Constantinople* (1912) [52] | Surlar ve kiliseler, plan ve fotoğraf | Kamu malı, archive.org | Sur ve kilise maketlerinde serbest başvuru |
| **Salzenberg, *Alt-christliche Baudenkmale von Constantinopel*** (Berlin 1854) [53] | Ayasofya ve öteki erken kiliselerin ölçülü renkli levhaları; Heidelberg ÜK, **IIIF manifesti**: 110 görüntü, en büyük levha **6.551 × 4.744 px** | **Public Domain Mark** | Ayasofya'nın 19. yy ortası ölçülü çizimleri, yüksek çözünürlükte ve serbest. IIIF olduğu için Allmaps vb. araçlarla doğrudan okunur |
| ***Byzantium in the Sixteenth Century*** (ed. N. Melvani, Propylaeum 2025) [54] | 12 bölüm; Asutay-Effenberger, “The City Walls of Kostantiniyye/Istanbul in the Sixteenth Century: Collapses, Repairs, and Functions”; Paribeni (Ayasofya ve komşu anıtlar Rönesans gezginlerinin gözüyle); Ar (Aya İrini); Turquois (Hipodrom, d'Aramon elçiliği 1546–53); Melvani (“Wandering through Ottoman Istanbul”) | **CC BY-SA 4.0**, açık erişim | 1453'ten sonra hâlâ ayakta olan Bizans yapılarının durumu: 1453 sahnesi ile 1559 sahnesi arasındaki köprü (belge 04 ile ortak). İçerik bu turda okunmadı, yalnız künye ve bölüm listesi |
| **City of Constantine** veri yapısı [44] | 91 nesne + durum sınıfı (yukarıda) | Lisans yok | Belirsizlik/durum katmanı için örnek |
| **The Byzantine Legacy, Constantinople** [57] | Hendrix'in sayfası açıldı; “Copyright 2016” | Telifli | Zhang'ın ana kaynağı; bizim için bağlantı ve kontrol |

### Hâlâ açık kalanlar

- Bayülgen & Saner'in yayın yılı: belgede 2024, Byzantine Review künyesinde 2025. Koç Üniversitesi kaydı açılmadı.
- Heidelberg Propylaeum kitap sayfaları (Anubis bot koruması) ve OAPEN (403) açılmadı; Daim & Kislinger ve
  *Byzantium in the Sixteenth Century* PDF'leri indirilmedi, lisanslar yalnız DataCite/Crossref'ten.
- AMAD (Magdalino) ve DergiPark *Yıllık* eleştirisi açılmadı; *Notitia*'nın öteki toplamları Seeck/Matthews
  baskısıyla karşılaştırılmadı.
- Wikimedia API bu ortamda yine 429 verdi; Cplakidas SVG'sinin Sémhur hizalamasına oturup oturmadığı hâlâ denenmedi.
- Turkish Archaeo News'in 50 noktası tek tek doğrulanmadı; konum doğruluğu bilinmiyor.
- Zhang'ın georeferanslı dosyaları için e-posta atılmadı (kullanıcı kararı).
- Mamboury & Wiegand 1934 ve Meyer-Plath & Schneider 1943 levhalarının telif durumu.

## Kaynaklar

Erişim tarihi hepsinde 2026-12-19. “(özet)” = arama motoru özetinden, sayfa doğrudan açılamadı.

1. Müller-Wiener, *Bildlexikon zur Topographie Istanbuls*, 1977 — DAI Zenon kaydı: https://zenon.dainst.org/Record/000017428 (doğrulandı 20 Ara). 1:5.000 pafta slaydı: https://openaccess.ircica.org/items/966c926f-38a2-4760-919a-99096cfc9f15/full (özet)
2. *İstanbul'un Tarihsel Topografyası*, YKY 2025 — https://www.kitapyurdu.com/kitap/istanbulun-tarihsel-topografyasi/33252.html ve https://www.dr.com.tr/yazar/wiener/s=215715 (özet; fiyat 19.12.2026)
3. Mango, *Le développement urbain de Constantinople* (1985) — JRA kaydı: https://cambridge.org/core/journals/journal-of-roman-archaeology/article/abs/le-developpement-urbain-de-constantinople-cyril-mango-le-developpement-urbain-de-constantinople-ive-viie-siecles-travaux-et-memoires-du-centre-de-recherche-dhistoire-et-civilisation-de-byzance-college-de-france-monographies-2-paris-diffusion-de-boccard-1985-72-pp-6-fig-2-plans-prix-85ff-isbn-2701800226/477CE874EE971B328CBF70AF50EDFC2F (özet)
4. Berger, “Streets and Public Spaces in Constantinople”, DOP 54 — https://www.medievalists.net/2010/11/11/streets-and-public-spaces-in-constantinople/ (özet)
5. Cplakidas, *Byzantine Constantinople-en.svg* — https://commons.wikimedia.org/wiki/File:Byzantine_Constantinople-en.svg (okundu; CC BY-SA 3.0/GFDL)
6. Cplakidas, *Byzantine Constantinople-en.png* — https://commons.wikimedia.org/wiki/File:Byzantine_Constantinople-en.png (okundu; 3.200×2.888)
7. Dalby, *Byzantine Constantinople regiones.svg* — https://commons.wikimedia.org/wiki/File:Byzantine_Constantinople_regiones.svg (okundu)
8. Cplakidas, *Constantinople imperial district.png* — https://commons.wikimedia.org/wiki/File:Constantinople_imperial_district.png (okundu; siyah/gri belirsizlik gösterimi)
9. Commons kategorisi *Maps of Constantinople* (Türkçe `-tr.svg` sürümü dahil) — https://commons.wikimedia.org/wiki/Category:Maps_of_Constantinople (okundu)
10. Sémhur, *Siege of Constantinople 1453 map-fr.svg* (kaynakları: Cplakidas, Guerdan 1974) — https://commons.wikimedia.org/wiki/File:Siege_of_Constantinople_1453_map-fr.svg (okundu) ve `-en.svg`: https://commons.wikimedia.org/wiki/File:Siege_of_Constantinople_1453_map-en.svg
11. Bayülgen & Saner (2024), Byzantine Review eleştirisi 07.2025.052 — https://ejournals.uni-muenster.de/byzrev/article/view/8887 (doğrulandı 20 Ara); DergiPark *Yıllık* eleştirisi — https://dergipark.org.tr/en/pub/yillik/article/1606819 (özet); Koç Üniv. kaydı — https://research.hub.ku.edu.tr/entities/publication/b837e0c1-3743-433b-84fa-51db1a9eee13 (özet)
12. Dark & Özgümüş (2013) — BMCR 2014.07.16: https://bmcr.brynmawr.edu/?p=30632 ; Reading projesi: https://www.reading.ac.uk/byzantinestudies/Research%20projects/istanbul.htm (özet)
13. Kleiss, *Topographisch-archäologischer Plan von Istanbul* (1965) — https://zenon.dainst.org/Record/000169177 (doğrulandı 20 Ara)
14. Pleiades datasets v4.1 (CC BY 3.0) — https://github.com/isawnyu/pleiades.datasets (README ve places.csv indirildi); Constantinopolis kaydı: https://pleiades.stoa.org/places/520998
15. Torgerson & Skolnik, *Constantinople as Palimpsest* (2021) — https://travelerslab.research.wesleyan.edu/constantinople-as-palimpsest-archiving-dossier-narrative ; harita: https://arcg.is/01GXyj ; C-DER: https://travelerslab.research.wesleyan.edu/cder (özet)
16. Turkish Archaeo News, “Byzantine Istanbul” (CSV/KML) — https://www.turkisharchaeonews.net/page/byzantine-istanbul (doğrulandı 20 Ara)
17. Myles Zhang, *Time-Lapse Evolution of Istanbul's Urban Form* (2025) — https://myleszhang.org/2025/01/10/istanbul/ (doğrulandı 20 Ara)
18. DARMC veri sayfası — https://darmc.harvard.edu/data-availability ; kaynak sayfası: https://darmc.harvard.edu/map-sources (özet)
19. Ruggeri vd., Bizans su kemerleri GIS verisi — https://datashare.ed.ac.uk/handle/10283/3177 (özet); GIS değerlendirmesi: https://researchportal.northumbria.ac.uk/en/publications/a-gis-based-assessment-of-the-byzantine-water-supply-system-of-co/ (özet)
20. Algan vd. 2011, *Quaternary Research* — https://www.sciencedirect.com/science/article/abs/pii/S0033589411000457 (özet)
21. Yenikapı yüksek enerjili tortu makalesi (Quaternary International) — https://www.sciencedirect.com/science/article/abs/pii/S1040618211001777 (özet); Yalçın vd. dendrokronoloji — https://www.researchgate.net/publication/331693760 (özet)
22. Daim & Kislinger (ed.), *The Byzantine Harbours of Constantinople* (2021, CC BY-SA 4.0) — https://books.ub.uni-heidelberg.de/propylaeum/catalog/book/911 (doğrulandı 20 Ara, DataCite üzerinden; DOI 10.11588/propylaeum.911); Külzer bölümü PDF: https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Bosphorus-BlackSea/Yenikapi-K%C3%BClzer2021.pdf
23. Wikipedia, *Prosphorion Harbour* — https://en.wikipedia.org/wiki/Prosphorion_Harbour (okundu)
24. Wikipedia, *Harbour of Julian* — https://en.wikipedia.org/wiki/Harbour_of_Julian (okundu)
25. Vikipedi, *Theodosius Limanı* — https://tr.wikipedia.org/wiki/Theodosius_Liman%C4%B1 (okundu)
26. Crow, Bardill & Bayliss, *The Water Supply of Byzantine Constantinople* (2008), ADS — https://archaeologydataservice.ac.uk/catalogue/adsdata/arch-3297-1/dissemination/jrs_11/prelims.pdf (özet)
27. Forchheimer & Strzygowski 1893, aktaran Ward, Crow vd. 2017 — https://core.ac.uk/download/80693685.pdf (özet)
28. *Notitia Urbis Constantinopolitanae* — Wikipedia: https://en.wikipedia.org/wiki/Notitia_Urbis_Constantinopolitanae (okundu); Livius: https://www.livius.org/sources/content/notitia-urbis-constantinopolitanae/ (doğrulandı 20 Ara); FHW: https://fhw.gr/chronos/projects/justinian/en/journey/j1a.html (özet)
29. Wikipedia, *14 regions of Constantinople* — https://en.wikipedia.org/wiki/14_regions_of_Constantinople (okundu)
30. Anderson 2016, JRA 29 — https://journalofromanarchaeology.com/wp-content/uploads/2020/03/JRA29_27_Anderson_v4-1.pdf (özet)
31. Saliou 2018, Zenon yasası — https://halshs.archives-ouvertes.fr/halshs-01959597 (doğrulandı 20 Ara); Justinianus Nov. 63 (Scott çevirisi): https://droitromain.univ-grenoble-alpes.fr/Anglica/N63_Scott.htm ; VI. Leon Nov. 113: https://droitromain.univ-grenoble-alpes.fr/Anglica/NL113_Scott.htm (doğrulandı 20 Ara)
32. Wikipedia, *Mese (Constantinople)* — https://en.wikipedia.org/wiki/Mese_(Constantinople) (okundu)
33. Magdalino, “Medieval Constantinople: Built Environment and Urban Development” — https://www.amad.org/jspui/handle/123456789/71262 (özet)
34. istanbultarihi.ist, “Fetih ve sonrasında İstanbul'da barınma kültürü” — https://istanbultarihi.ist/assets/uploads/pdf/fetih-ve-sonrasinda-istanbulda-barinma-kulturu-303.pdf (doğrulandı 20 Ara)
35. Wikipedia, *Demographics of Constantinople* — https://en.wikipedia.org/wiki/Demographics_of_Constantinople (okundu)
36. Wikipedia, *Constantinople* (Talbot 1993, Clavijo 1403, 1453 nüfusu) — https://en.wikipedia.org/wiki/Constantinople (okundu)
37. Wikipedia, *Fourth Crusade* (1203–04 yangınları) — https://en.wikipedia.org/wiki/Fourth_Crusade (okundu)
38. Wikipedia, *Walls of Constantinople* — https://en.wikipedia.org/wiki/Walls_of_Constantinople (okundu, ilk 100 bin karakter); *Great Palace of Constantinople* — https://en.wikipedia.org/wiki/Great_Palace_of_Constantinople ; *Hippodrome of Constantinople* — https://en.wikipedia.org/wiki/Hippodrome_of_Constantinople ; *Blachernae* — https://en.wikipedia.org/wiki/Blachernae ; *Church of the Holy Apostles* — https://en.wikipedia.org/wiki/Church_of_the_Holy_Apostles (hepsi okundu)
39. Simge yapı kaynakları: Van Nice (DO 1965–86) — https://libcat.library.tamu.edu/Record/in00001127415 (özet); Ayasofya yeraltı lazer taraması — https://www.degruyterbrill.com/document/doi/10.1515/pdtc-2021-0014/html (özet); Mamboury & Wiegand 1934 — https://www.deutsche-digitale-bibliothek.de/item/CSXYBQOTROR6Z75QHWK3TBNJWD33FIS5 (özet); Ebersolt 1910 — https://www.archive.org/download/LeGrandPalaisDeConstantinopleEtLeLivreDesCrrmonies/ (doğrulandı 20 Ara); Asutay-Effenberger — https://library.oapen.org/handle/20.500.12657/51724 (doğrulandı 20 Ara, Crossref üzerinden); Meyer-Plath & Schneider 1943 — https://zenon.dainst.org/Record/000925564 (doğrulandı 20 Ara); Bardill, *Brickstamps* — https://wrap.warwick.ac.uk/4189/ (özet)
40. Calahorra Bartolomé, *The Great Palace* (Cambridge Elements, 2026) — https://www.cambridge.org/core/elements/great-palace/C0312B828AF9296A7BDC99D2ACBCD7C9 (özet); Byzantium 1200 — https://byzantium1200.com/introduction.html (doğrulandı 20 Ara; telif notu); FHW Tholos Ayasofya — https://www.hellenic-cosmos.gr/en/tholos-hagia-sophia (özet)
41. Görsel tanıklar (Commons, okundu): Buondelmonti Düsseldorf — https://commons.wikimedia.org/wiki/File:Map_of_Constantinople_by_Cristoforo_Buondelmonti,_D%C3%BCsseldorf_copy.png ; BnF kopyası — https://commons.wikimedia.org/wiki/File:Map_of_Constantinople_(1422)_by_Florentine_cartographer_Cristoforo_Buondelmonte.jpg ; Marciana — https://commons.wikimedia.org/wiki/File:Bondelmontius_Liber_insularum_constantinople_marciana.jpg ; 15. yy haritaları kategorisi — https://commons.wikimedia.org/wiki/Category:15th-century_maps_of_Constantinople ; Vavassore GNM — https://commons.wikimedia.org/wiki/File:Giovanni_Andreas_Vavassore,_Byzantivm_sive_Costantineopolis.jpg ; Vavassore Houghton — https://commons.wikimedia.org/wiki/File:Houghton_51-2570_-_Valvassori.jpg ; Schedel — https://commons.wikimedia.org/wiki/File:Schedel_konstantinopel.jpg ; *Old maps of Constantinople* — https://commons.wikimedia.org/wiki/Category:Old_maps_of_Constantinople ; Düsseldorf ULB dijital el yazması: https://lessing.ub.uni-duesseldorf.de/ms/content/pageview/2311234 (özet)

**Derinlik turu kaynakları (erişim 2026-12-20)**

42. Turkish Archaeo News, veri dosyaları — CSV: https://www.turkisharchaeonews.net/sites/tan/files/byzantine_istanbul.csv ; KML: https://www.turkisharchaeonews.net/sites/tan/files/byzantine_istanbul.kml (indirildi; site alt bilgisi CC BY-NC-ND 3.0: https://creativecommons.org/licenses/by-nc-nd/3.0/)
43. OpenHistoricalMap Overpass API — https://overpass-api.openhistoricalmap.org/api/interpreter (sorgulandı; veri CC0)
44. City of Constantine (“Şehri Konstantin”) — https://cityofconstantine.com/ ve https://cityofconstantine.com/about (okundu; gömülü nesne verisi incelendi)
45. Myles Zhang, film — https://www.youtube.com/watch?v=wkQeEaxXqfc ; büyük harita (Google Drive) — https://bit.ly/constantinopolis
46. Saliou 2018, tam metin PDF — https://shs.hal.science/halshs-01959597v1/file/Saliou2018c.pdf (okundu); Justinianus Nov. 63 (Scott) — https://droitromain.univ-grenoble-alpes.fr/Anglica/N63_Scott.htm (okundu)
47. Niewöhner, ByzRev 07.2025.052 (PDF) — https://ejournals.uni-muenster.de/byzrev/article/view/8887/8926 ; DOI https://doi.org/10.17879/byzrev-2025-8887 (okundu)
48. DataCite, *The Byzantine Harbours of Constantinople* — https://api.datacite.org/dois/10.11588/propylaeum.911 ; Effenberger bölümü DOI 10.11588/propylaeum.911.c12064 ; Almanca öncül DOI 10.11588/propylaeum.330.453
49. Asutay-Effenberger 2007, De Gruyter (CC BY-NC-ND 4.0, Crossref) — https://doi.org/10.1515/9783110203998
50. Ebersolt 1910, archive.org kaydı — https://archive.org/details/LeGrandPalaisDeConstantinopleEtLeLivreDesCrrmonies (Public Domain Mark)
51. Forchheimer & Strzygowski 1893, archive.org — https://archive.org/details/byzantinischenwa00forc ; https://archive.org/details/diebyzantinisch00strzgoog
52. van Millingen, archive.org — https://archive.org/details/byzantineconstan00vanm_202511 ; https://archive.org/details/byzantine-churches-in-constantinople
53. Salzenberg 1854, Heidelberg ÜK IIIF manifesti — https://digi.ub.uni-heidelberg.de/diglit/iiif/salzenberg1854/manifest.json ; DOI https://doi.org/10.11588/diglit.14239 (Public Domain Mark)
54. Melvani (ed.), *Byzantium in the Sixteenth Century*, Propylaeum 2025 (CC BY-SA 4.0) — https://doi.org/10.11588/propylaeum.1609 ; Asutay-Effenberger bölümü DOI 10.11588/propylaeum.1609.c23174
55. APAN, Kostenec & Öner, *Walking thru Byzantium: Great Palace Region* (2007) kaydı — https://archive.apan.gr/en/data/accompanying-item/6991 (okundu)
56. Byzantium 1200, telif sayfası — https://byzantium1200.com/copyright.html (okundu)
57. D. Hendrix, The Byzantine Legacy, Constantinople — https://www.thebyzantinelegacy.com/constantinople (okundu)
