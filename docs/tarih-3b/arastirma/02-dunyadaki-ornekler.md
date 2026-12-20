# 02 — Dünyadaki örnekler: tarihî şehir ve anıt yeniden canlandırmaları

2026-12-19 · yaklaşık 80 dk araştırma · 84 kaynak (numaralı liste en altta, 1–85; 51 boş) · 49 örnek · 2 açık kaynak deposu indirilip incelendi

> **Yöntem notu.** Bu oturumda WebFetch aracı birçok siteye ulaşamadı (timemachine.eu, byzantium1200.com,
> hurriyetdailynews.com “ENOTFOUND” verdi). Bu yüzden bilgilerin çoğu **arama motoru özetlerinden** alındı; özetin
> dayandığı sayfa kaynak listesinde. İki GitHub deposu (Constantinople 1150 ve forbidden-city-3d) doğrudan indirilip
> okundu; onlarla ilgili bilgiler birinci elden. Özetten gelen ve çapraz doğrulanamayan her şey “doğrulanmadı” ya da
> “kaynaklar çelişiyor” diye işaretlendi. Bütün erişimler 2026-12-19.

---

## Kısaca

1. **Dünyadaki iyi örneklerin hepsi aynı şeyi yapıyor: simge yapıları elle, aradaki dokuyu kuralla.** Rome Reborn'un
   7.000 evi CityEngine kurallarıyla, anıtları elle yapıldı [1][3]; Constantinople 1150 binalarını Python üreteçleriyle
   kuruyor [15]; Çin'deki Yasak Şehir three.js turu “sıfır dış model” ile yordamsal üretim [83]. Bizim A yolu için
   doğrudan model.
2. **Her iyi proje tek bir an seçiyor:** Roma MS 320 [1], Bizans 1200 [7], Tenochtitlan 1518 [16], Konstantinopolis 1150
   [15]. “Bütün tarih” isteyen projeler (Venedik, Amsterdam Time Machine) ya yarım kaldı ya yalnız küçük parçalar
   üretebildi [27][31]. Dört dönemli sayfamız için ders: **her dönem bir an**, dönemler arası “büyüme” sonradan.
3. **Web'de gerçek zamanlı çalışan en etkileyici örnekler three.js ile yapılmış ve stilize:** Tenochtitlan (güneş
   kaydırıcılı, telefonda açılıyor) [16][20], Yasak Şehir (332 bina, 108 kişi) [83], Selanik Yahudi mahalleleri [55].
   Gerçekçi kalite (Rome Reborn 4.0, Ubisoft, Éternelle Notre-Dame) ya ön-render video ya bulut akışı ya da VR gözlük.
4. **Tam da bizim şehrimiz için, tam da bizim kütüphanemizle yeni bir proje var:** “Constantinople · 1150” (GitHub,
   bugün bile güncelleniyor). Unreal'da yürünebilir Ayasofya ve Mese; tarayıcı sürümü **three.js 0.187** ile (bizimle aynı
   sürüm). Kanıtı A–E diye derecelendiriyor. Ama **lisans dosyası yok**: kod ve görseller kullanılamaz, yalnız ders ve
   iletişim için değerli [15].
5. **Belirsizliği gösterme işini neredeyse kimse görselde yapmıyor;** çoğu proje yazılı uyarıyla yetiniyor (“bakımlı
   olsaydı nasıl görünürdü” [7], “yapay zekâ kullanılmadı” [45]). Görsel/sayısal belirsizlik yalnız akademik
   projelerde (Amsterdam, Venedik) [27][31] ve Constantinople 1150'nin A–E ölçeğinde [15]. Burada öne geçebiliriz.
6. **Canlılık (insan, gemi, duman) akademik projelerde neredeyse yok; oyunlarda ve panoramalarda var.** Panorama 1453'te
   ~10.000 figür [53], Asisi panoramalarında yüzlerce [49], Ubisoft'ta kalabalık simülasyonu [23]. Akademik modeller
   genelde “boş şehir”. Bizim fark yaratacağımız alan burası.
7. **Süre gerçekçi olmalı:** Byzantium 1200 1994'ten beri sürüyor [7]; Ancient Athens 3D bir kişinin 12+ yılı [46];
   Ubisoft'ta tek bir Notre-Dame iki yıl [24]; Tenochtitlan 1,5 yıl ve küçük ekip [17]; Panorama 1453 sekiz sanatçının
   üç yılı [52]. Sayfamız için kapsam dar ve aşamalı olmalı.
8. **İstanbul'da işbirliği adayları var:** Marmara Ü. İstanbul Zaman Makinesi (1880–1920, Eminönü, 2025–2028) [10–14],
   Bilgi Ü. Denker ekibi (Troya, Bergama, Efes; Unreal + yapay zekâ karakterler) [47][49], Isometric Istanbul (İBB 3B
   verisinden yapay zekâyla maket görünümü) [57]. Hiçbirinin varlıkları açık lisanslı değil; **izin istemek gerekir**.

---

## Bulgular

Sütunlar: **Teknik** = motor/araç, elle mi kuralla mı, tarama mı. **Çıktı · telefon** = web/VR/video/uygulama/müze ve
telefonda çalışıp çalışmadığı. **Ekip·süre·bütçe** biliniyorsa. **Belirsizlik** = kanıtı zayıf yerleri nasıl
gösterdiği. Köşeli parantez = kaynak numarası. “?” = kaynakta yok / doğrulanmadı.

### 1. İstanbul'a özel projeler (ayrıntılı inceleme aşağıda, §6)

| # | Ad · yapımcı | Dönem · yer | Teknik | Çıktı · telefon | Ekip · süre · bütçe | Görsel kalite | Belirsizlik | Kaynak |
|---|---|---|---|---|---|---|---|---|
| 1 | **Byzantium 1200** · gönüllü ekip, danışman Albrecht Berger | Konstantinopolis ~1200 | Elle modellenmiş anıtlar (yazılım belirtilmemiş, doğrulanmadı); kitaplardaki planlardan | Web sitesi: ön-render görseller, videolar · telefonda görüntü olarak açılır (gerçek zamanlı değil) | 1994'ten beri, fonsuz; Hipodrom 2008–10 J. Bardill ile | Yüksek, fotogerçekçi ön-render; Hipodrom “en ayrıntılı Roma sirki modeli” | Yazılı: “1200'e kadar yapılmış/değiştirilmiş hâliyle, **düzgün bakılmış gibi** (hiç öyle olmadı)” | [7][8][9] |
| 2 | **İstanbul Zaman Makinesi** · Marmara Ü. Nüfus ve Sosyal Araştırmalar Enst., Humanities DataLab | Geç Osmanlı 1880–1920; Eminönü (1900'ler başı) | Gazete (İkdam, Sabah, Tanin, Tercüman-ı Hakikat) OCR/HTR, harita, arşiv → CBS → 3B/4D. Motor: doğrulanmadı | Geliştirmede; hedef VR, oyunlaştırılmış tarih odaları, müzeler · telefon ? | 2025–2028; Dr. Fatma Aladağ adı geçiyor; ODTÜ, İTÜ, Boğaziçi katkısı; TMO ağına 4 May 2026'da katıldı | Henüz kamuya açık görsel bulunamadı | Doğrulanmadı | [10][11][12][13][14] |
| 3 | **Constantinople · 1150** · Hugo Sant'Anna (GitHub `hugosantanna`), tarayıcı oyunu Maurício Mota | Konstantinopolis 1150 (Manuel I Komnenos) | **Unreal Engine** (Windows yapısı 89) + tarayıcı prototipi **three.js 0.187 + meshoptimizer**; mimari **Python üreteçleriyle** (kilise, sur, mahalle, saray betikleri); Poly Haven CC0 dokular, MakeHuman CC0 insanlar, Freesound CC0 sesler; mozaiklerin bir kısmı OpenAI görüntü üretimiyle | Windows indirmesi; tarayıcı sürümü yerelde çalışıyor (yayında değil) · telefon belirtilmemiş | Küçük ekip; depo 286 MB, son değişiklik 19 Ara 2026 | Ayasofya içi ışık ve mozaik düzeyinde iddialı; Mese'de fırın, kuyu, sakinler | **A–E ölçeği**: A doğrudan kanıt, B güçlü destek, C benzetme, D sanatsal seçim, E varsayım; her yapı için kaynak notu; yapay zekâ görselleri “yorum” diye etiketli | [15] (birinci elden okundu) |
| 4 | **Panorama 1453 Tarih Müzesi** · fikir ve koordinasyon Haşim Vatandaş; İBB | 29 Mayıs 1453 kuşatması | 38 m çaplı yarım küreye boyanmış panorama, ön planda gerçek nesneler; ~10.000 figür; bilgisayar uygulamaları ekipte var | Fiziksel müze (Topkapı) · yok | 8 sanatçı, ~3 yıl (2005–2008), açılış 2009 | Yüksek; tek anın yoğun anlatımı | Yok (sanat eseri olarak sunuluyor) | [52][53] |
| 5 | **Ayasofya Tarih ve Deneyim Müzesi** · DEM Müzecilik (Kültür ve Turizm Bak. himayesi) | Ayasofya'nın 1.700 yılı | Dijital projeksiyon, artırılmış gerçeklik; 3B içerik iç ekipte | Müze (Sultanahmet), 13 galeri, ~3.200 m² · yok | 58 dijital tasarım sanatçısı; MUSE 2024 altın ödül | Yüksek (ödüllü) | Doğrulanmadı | [54] |
| 6 | **“Hagia Sophia: 1500 Years of History”** · Hellenic Cosmos (Helen Dünyası Vakfı), Atina | Ayasofya'nın yapım evreleri, Bizans dönemi | Tam dijital yeniden yapım, gerçek zamanlı “Sanal Tholos” kubbe sinemasında rehberli gösterim | Kubbe salonu · yok | Vakfın araştırma ekibi; yıl kaynaklarda çelişiyor (2015 / 2025) | Yüksek | Rehber anlatımla kaynak gösterimi; görsel ayrım ? | [56] |
| 7 | **Isometric Istanbul** · Yahya Bedirhan Pak (bireysel) | Bugünkü İstanbul | İBB 3B kent modeli + OSM + Google görüntülerinden, üretken yapay zekâyla izometrik “maket” çizimi; 24.601 görsel parça | Web, PNG/kartpostal dışa aktarma · tarayıcıda (telefon ?) | Tek kişi; 28 Ekim 2026 | Stilize, maket havası | Yok (bugünkü şehir) | [57][58] |
| 8 | **Miniatürk Tarihi Yarımada Model Sergisi** · ModelPort (Murat Soysal) + İBB Kültür AŞ | 1600'ler–19. yy Tarihi Yarımada | Fiziksel maket, ~10.000 figür ve model | Fiziksel sergi · yok | ~5 yıl hazırlık (tek kaynak); açılış 15 Haz 2023 | Yüksek el işçiliği; canlı sahneler | Yok | [59][60] |
| 9 | **Constantinople in CityEngine** · Alan Armstrong (Carleton/Esri Kanada) | Konstantinopolis ~500 (kaynaklar 500/600 arası çelişiyor) | Esri CityEngine, CGA kural grameri, yordamsal | Esri FedGIS 2019 sunumu, VR · ? | Ders projesi; Aralık 2018'de bitti | Orta, gri-blok/kaba doku | ? | [61] |
| 10 | **Assassin's Creed Revelations** · Ubisoft | İstanbul 1511–12 | Oyun motoru (AnvilNext), elle; 16. yy haritalarıyla ana yol ve semtler | Konsol/PC · yok | Büyük AAA ekip | Döneminin iyi oyun grafiği | Yok; sanat yönetmeni “tarihi eğiyoruz” diyor | [62] |
| 11 | **Basilica Cistern** · MGX Studio | Bizans Yerebatan | Unreal Engine ortam paketi | Oyun varlığı · yok | ? | Yüksek (iddia) | ? (yalnız forum duyurusu) | [63] |
| 12 | **Ayasofya MS 537** · R. van den Berg, World History Encyclopedia | 537 açılışı | 3B model, web görüntüleyici (Sketchfab tabanlı) | Web · telefonda açılır | ? | Orta | “Bazı sanatsal serbestlik gerekti” notu | [64] |
| — | (2B) **Antoine Helbert** illüstrasyonları | Konstantinopolis, ~800 yıl | El/dijital resim; plan-kesit-görünüş | Kitap/görsel | ? | Çok yüksek, gravür benzeri gerçekçilik | ? | [65] |

### 2. Büyük akademik / kentsel projeler

| # | Ad · yapımcı | Dönem · yer | Teknik | Çıktı · telefon | Ekip · süre · bütçe | Görsel kalite | Belirsizlik | Kaynak |
|---|---|---|---|---|---|---|---|---|
| 13 | **Rome Reborn** · Bernard Frischer; UCLA → UVA → Flyover Zone | Roma MS 320 | 1.0 (2007) Gismondi maketinden; 2.0 (2008) **7.000 ev CityEngine kurallarıyla**, sokak/parsel elle (arkeolojik doğruluk için), anıtlar elle; tüm şehir 1 sa 55 dk'da üretildi | 4.0 (Kas 2023) “Flight over Ancient Rome”: 61 durak, ~2 sa; **Yorescape** web + iOS/Android, tarayıcıda akış · telefonda var | 1996'dan beri; bütçe bulunamadı; 2019'da emek sömürüsü iddiası (Frischer reddetti) | Yüksek (4.0); 2.0 dönemi kaba | Belirtilmemiş; akademik danışmanlıkla gramer | [1][2][3][4][5][6] |
| 14 | **Venice Time Machine** · EPFL DHLAB (F. Kaplan, I. di Lenardo) | Venedik ~1.000 yıl | Tarihî CBS + belge OCR → 4B; San Marco 4B modeli bugünkü nokta bulutuyla karşılaştırıldı (2025) | Araştırma, sergi · ? | 2012'den; Avrupa ölçekli | Orta | **Ortalama belirsizlik ölçümü**, belgedeki hataları yakalama | [27][28] |
| 15 | **Paris Time Machine / IGN web uygulaması** · Huma-Num, Gustave Eiffel Ü., IGN | Paris oluşumu | Mekânsal-zamansal web uygulaması; tarihî fotoğrafları 3B ortama yerleştirme | Web · ? | ? | Akademik, düşük | ? | [29][30] |
| 16 | **Amsterdam Time Machine / Virtual Interiors** · UvA | Amsterdam 16.–17. yy | CityEngine ile CBS'den gri şehir pilotu; Herengracht 573 gibi iç mekânlar elle; web görüntüleyici prototipi | Web prototip, dokunmatik ekran sergisi (Waterlooplein) · ? | NWO fonlu 2018–22 | Orta | **Her modelde açık belirsizlik değeri**, “ortak belirsizlik dili” hedefi | [31][32] |
| 17 | **HistStadt4D / 4D-Browser** · TU Dresden (Sander Münster) | Dresden, ~230.000 tarihî fotoğraf | Fotoğrafları çekildiği noktaya yerleştirme, zaman çizelgesi, fotogrametrik şehir modeli; tarayıcıda mobil 4B VR hattı makalesi | Web + konuma bağlı AR · mobil hedefli | Araştırma grubu | Fotoğraf ağırlıklı | Kaynak fotoğraf her zaman görünür (dolaylı dürüstlük) | [33] |
| 18 | **TOPORAZ/TRANSRAZ** · TU Darmstadt, Leibniz | Nürnberg 1620, 1810, 1910, bugün | Coğrafi referanslı 2B harita + 3B modeller, araştırma ortamı | Araştırma; müzede ayrı VR istasyonu (Fembo-Haus, 2023) · yok | ? | Orta | Araştırma ortamında kaynak bağlantısı | [34][35] |
| 19 | **Hamburg 4D şehir modeli** · Keller vd. | Hamburg 1200, 1400, 1589, 1700 | Kuşbakışı tarihî görünümlerden türetilmiş dönemler | Google Earth · Google Earth uygulaması üzerinden | ? | Düşük-orta (2011) | ? | [36] |
| 20 | **Virtual Kyoto / Virtual Heian-kyō** · Ritsumeikan Ü. | Kyoto: bugün → Shōwa, Meiji, Edo, Heian | 4D-CBS; Heian için 1200. yıl maketinin planlarından 3B CAD; arazi kazı verisinden | Web (dönem değiştirme), 2018'de Android AR uygulaması · Android | 2002'den beri | Orta | ? | [37][38] |
| 21 | **Nihonbashi 1805** · Saygı & Yasunaga | Edo (Tokyo) 1805 | Tek sokak, varsayım modeli; gündelik hayat ve maddi kültür vurgusu | Veri seti (UvA deposu, DOI) · ? | ? | Orta | “Tarihsel hipotez” olarak yayımlandı | [39] |
| 22 | **Virtual Angkor** · Monash SensiLab (T. Chandler vd.) | Angkor 12.–13. yy | Bir günün 24 saatlik simülasyonu; motor doğrulanmadı | Web modülleri, 360° video, VR · 360° video telefonda | AHA Rosenzweig ödülü 2018 | Yüksek | Ders modülleriyle tartışma | [40] |
| 23 | **Digital Karnak** · UCLA (D. Favro, W. Wendrich) | Karnak tapınağı evreleri | VSim; coğrafi referanslı “zaman haritası” | Web, video, Google Earth katmanı · video | NEH fonu, 2007–08; 2021'de UCSC'ye taşındı | Orta (eski) | Evre evre zaman haritası | [41] |
| 24 | **Model of Babylon** · Uppsala Ü. | Babil, çeşitli evreler | Arkeoloji + çivi yazılı metinler | Geliştirmede · ? | ? | ? | Evrelere ayırma | [42] |
| 25 | **Babylon Reloaded** · Berlin Vorderasiatisches Museum | İştar Kapısı, Tören Yolu | Müze içi 3B tarama turu | Web (2024) · tarayıcı | Kayıt 2023 | Yüksek (tarama) | Bugünkü hâl, canlandırma değil | [43] |
| 26 | **Virtually Rebuilding Çatalhöyük** · UC Merced/UCSD | Neolitik evler (Bina 24, 17) | Elle modelleme, Unity paketleri ve FBX | İndirilebilir model, VR · ? | Akademik | Orta | Yeniden yapılan evlerin katmanlı dizisi | [44] |
| 27 | **Ancient Athens 3D** · Dimitris Tsalkanis | Atina MÖ 1600 – MS 1834 (8 dönem) (20 Ara derinlik turunda düzeltildi: About sayfası doğrudan okundu; dönem listesi 8: Miken, Arkaik, Klasik, Helenistik, Roma, Geç Roma, Orta Çağ 529–1458, Osmanlı 1458–1833; “MÖ 1600 – MS 1834” aralığı sayfanın kendi cümlesi) | Elle 3B, ön-render | Web görseller + YouTube videoları · telefonda görüntü | Tek kişi, 2008'den beri; bazı yapılarda Prof. C. Kanellopoulos | Yüksek, tutarlı | “%100 bilinemez” notu; **“yapay zekâ ile üretilmedi”** beyanı | [45][46] |
| 28 | **Troya 4D** · İstanbul Bilgi Ü. (Ahmet Denker danışman) | Troya'nın 9 katmanı, MÖ 3000 – MS 500 | **Unreal Engine 5**, Quest 2; dönemler arası geçiş; yapay zekâ karakterler | VR · yok | Öğrenci ekibi; Virtual Archaeology Review'e kabul (yıl çelişiyor) | Orta-yüksek | Karakterler araştırmacıların seçtiği bilgiyle sınırlı | [47][48] |
| 29 | **Pergamon As It Once Was** · Bilgi Ü. (Denker, Mengilli, Gökdere) | Hellenistik Bergama | AutoCAD, 3ds Max, Blender → Unreal; Character Creator/iClone; Convai ile yapay zekâ rehber | VR · yok | CIPA 2025 | Orta | ? | [49][50] |
| 30 | **Pudding Lane** · De Montfort Ü. öğrencileri | Londra 1666 (yangın öncesi) | Oyun motoru (motor bu aramada doğrulanmadı) | 3 dk video · video | 6 öğrenci; Off the Map 2013 birincisi | Yüksek (öğrenci işi için) | ? | [66] |

### 3. Oyunlar, sinema, müze, panorama, fiziksel maket

| # | Ad · yapımcı | Dönem · yer | Teknik | Çıktı · telefon | Ekip · süre · bütçe | Görsel kalite | Belirsizlik | Kaynak |
|---|---|---|---|---|---|---|---|---|
| 31 | **Notre-Dame, AC Unity** · Ubisoft (Caroline Miousse) | Paris 1789 | Elle; fotoğraf, video, planlardan | Oyun · yok | Tek sanatçı ~2 yıl (kaynaklar 5.000 sa / 2 yıl diye ayrılıyor); 14 ay araştırma | Çok yüksek | Yok; “restorasyona model verildi” söylentisi Ubisoft tarihçisince yalanlandı, model restorasyon için yetersiz bulundu | [24][25] |
| 32 | **Discovery Tour** (Mısır, Yunan, Viking) · Ubisoft | Ptolemaios Mısırı, Klasik Yunan, 9. yy | Oyun dünyasından çatışmasız eğitim modu, tarihçi kürasyonu | PC/konsol; ders kılavuzları · yok | Tarihçi Maxime Durand | Çok yüksek | Ders kartları, rehberli turlar | [23] |
| 33 | **Mirage: Medieval Baghdad** · Ubisoft | Bağdat 9. yy | Oyundan türetilmiş anlatı uygulaması + **WebApp**, eser AR görünümleri | Ücretsiz uygulama + web · telefonda var | Tarihçiler + müze ortakları | Yüksek | Kodeks girişleriyle kaynak | [21][22] |
| 34 | **Kingdom Come: Deliverance II — Kuttenberg** · Warhorse | Kutná Hora 1403 | CryEngine (genel bilgi), arşivler, yerinde inceleme, tarihçiler ve canlandırma grupları | Oyun · yok | Büyük ekip | Çok yüksek | Tasarımcı: “Tarihçi ‘bilmiyorum’ diyebilir, dünya kuran diyemez; seçmek zorundasın” | [67] |
| 35 | **Éternelle Notre-Dame** · Orange + Amaclio + Emissive | Notre-Dame, 850 yıl | Yüksek çözünürlüklü iç taramalar + eski görseller; VR gözlük, özel 5G | 45 dk serbest dolaşımlı VR; ev sürümü 30 Oca 2026'da satıştan kalktı · yok | Aylar | Çok yüksek | ? | [26] |
| 36 | **HistoPad** · Histovery | Chambord (Francis I), Conciergerie vb. | Tablette AR: odaya tut, eski hâlini gör; 3B + oyun teknikleri | Yerinde tablet; ~18–20 mekân · özel tablet | Ticari şirket | Yüksek | ? | [68] |
| 37 | **Pergamon 360° ve Rome 312** · Yadegar Asisi | Bergama MS 129; Roma 312 | Fotoğraf, çizim, kolaj, **3B modelleme**, maket ve resim karışımı; 104 m × 30 m baskılı kumaş | Panometer/müze · yok | Proje başına yıllar | Çok yüksek, yüzlerce figür | Yok (sanatçı yorumu) | [69][70][71] |
| 38 | **A Portrait of Tenochtitlan** · Thomas Kole (Hollanda) | Tenochtitlan 1518 | **Blender** (Eevee/Cycles), Gimp, Darktable; tarihî araştırmayla elle + parça parça | Ön-render görseller + **tarayıcıda etkileşimli 3B görüntüleyici** (güneş kaydırıcısı, döndür/yakınlaştır; #threejs etiketi) · bilgisayar ve akıllı telefon | Küçük ekip, ~1,5 yıl; .blend dosyası **CC BY 4.0** (Kas 2025) | Çok yüksek, tutarlı sanat yönü | Kaynak ve danışmanlar sitede (ayrıntı doğrulanmadı) | [16][17][18][19][20] |
| 39 | **History in 3D — Rome** | Roma sokakları | Malzeme, renk, hava etkileriyle gerçek zamanlı oyun motoru | Fragman ve video (2019–20) · video | ? | Çok yüksek | ? | [72] |
| 40 | **Pompeii** (üç farklı yol) · Histoury; Lund Ü. İsveç Pompeii Projesi; CyArk + Antigravity | Pompeii 79 | Histoury: **LiDAR taraması (<2 cm) üstüne sanatçı modeli**, arkeologlar denetliyor. CyArk: **360° drone + Gaussian splatting** (Project ETERNAL, Nis 2026) | Uygulama; video; splat: **herhangi bir mobil veya web cihazda** bağlantıyla | Ticari / akademik / vakıf | Yüksek | Tarama + canlandırma ayrımı (Histoury) | [73][74][75] |
| 41 | **Plastico di Roma Imperiale** · Italo Gismondi | Roma, Konstantin dönemi | 1:250 alçı maket, Forma Urbis + arkeoloji | Müze · yok | 1933–1955, ~22 yıl | Çok yüksek (fiziksel) | Yok; Rome Reborn 1.0'ın temeli | [76][1] |
| 42 | **Holyland Model of Jerusalem** · Michael Avi-Yonah | Kudüs MS 66 | 1:50 maket | İsrail Müzesi · yok | 1960'lar; 1974'ten Y. Tsafrir güncelledi | Yüksek | Bilimsel güncellemelerle yenilenen maket | [77] |
| 43 | **London 1840** · bağımsız maketçi (V&A blogu) | Londra 1840 | Lazerle kazınmış harita üstüne el yapımı maket, **üstüne dijital projeksiyon** | Fiziksel · yok | Yıllar | Yüksek | ? | [78] |

### 4. Web'de gerçek zamanlı çalışanlar (özellikle önemli)

Bu tablo, yukarıdakilerden web'de gerçekten tarayıcıda dönen 3B sunanları ve araştırmada bulunan yeni three.js
örneklerini bir araya getirir.

| # | Ad | Ne çalışıyor | Teknik ayrıntı | Telefon | Bizim için anlamı | Kaynak |
|---|---|---|---|---|---|---|
| 38 | Tenochtitlan görüntüleyici | Bütün şehir, güneş saati kaydırıcısı | three.js (yapımcının etiketi; kod incelenmedi) | Evet (kaynak) | **En yakın hedef görüntü:** tek şehir, tek an, stilize-gerçekçi, telefonda | [16][20] |
| 44 | **forbidden-city-3d** (Chen Huashan, Chen Nuo) | Birinci şahıs Yasak Şehir; 332 bina, 41 girilebilir salon, 108 kişi, gün-gece, ses | three.js r162 + Vite; **binalar kodla**, bazı iç mekânlar isteğe bağlı GLB (31 dosya); MIT; depo 2,4 GB, ~133 bin satır JS; 1.000+ otomatik test | Dokunmatik joystick var; README “telefonda doğrulanmadı” diyor | **A yolunun kanıtı**: simge mimari kodla üretilebiliyor. Uyarı: kapsam çok büyümüş, depo devasa | [83][84] (birinci elden) |
| 3 | Constantinople 1150 “Chronicle” ve “City study” | Tarayıcıda aynı mahalle, hava durumu, sesler; ayrıca bütün yarımadanın kuşbakışı çalışması | three.js 0.187 + meshoptimizer 1.3; yarımada için Python ile üretilmiş geometri, SRTM arazi, Wikidata koordinatları | Belirtilmemiş | Aynı şehir, aynı kütüphane sürümü. Kod lisanssız; **iletişim kurmaya değer** | [15] |
| 45 | Palaces Through Time | Tang hanedanı Daming Sarayı | three.js; “tarihsel doğruluk + mimari ayrıntı + gerçek zamanlı başarım dengesi” | ? | Bağımsız tek kişilik miras projesi örneği | [85] |
| 46 | Thessaloniki Jewish Heritage (Iosipos) | Savaş arası Selanik mahalleleri, serbest uçuş | three.js; işgal dönemi mülk beyannamelerinden; ayrıca üç duvarlı projeksiyon kurulumu | ? | Kayıp mahalleyi arşiv belgesinden kurma; JNS'ye göre ~4 milyon € fonlu (tek kaynak) | [55] |
| 47 | Round City of Baghdad | 8. yy yuvarlak şehir | three.js; derinlik çatışması için logarithmicDepthBuffer | ? | Hobi düzeyi, performans notları | [79] |
| 40 | CyArk/Antigravity Pompeii splat | Bugünkü Forum'un fotogerçekçi taraması | 360° drone + Gaussian splatting, bağlantıyla açılan web görüntüleyici | Evet | Splat'ın web'de ve telefonda kullanılabildiğinin kanıtı; ama **bugünü** gösterir, geçmişi değil | [75] |
| 13 | Rome Reborn / Yorescape | Ön-render ve akışlı turlar | Tarayıcıya akış (motor ve teknik doğrulanmadı; “bulut altyapısı” vaka çalışması) | Uygulama var | Ücretli platform, sunucu maliyeti; bizim yığına uymaz | [5][6] |
| 48 | Google Arts & Culture Open Heritage | 54 mirasın tarama modeli | Web görüntüleyici, indirilebilir veri (CyArk) | Evet | Bugünkü taramalar; yeniden canlandırma değil | [80] |
| 7 | Isometric Istanbul / isometric.nyc | Bütün şehir, maket görünümünde 2B karo | Yapay zekâyla çizilmiş izometrik karolar; NYC'de ~40 çift örnekle Qwen-Image-Edit ince ayarı (~4 sa, ~12 $), karolar arası “dolgu” tekniği | Web | “Maket havası” için **3B'siz** bir yol; tarihî haritalara uygulanabilir mi? (C yolu için fikir) | [57][58][81] |
| 49 | Kartta Labs (Google) | Tarihî haritalar + zaman kaydırıcı; 3B modül planlanmıştı | Açık kaynak, kitle katkısı | Web | 3B modülünün çıkıp çıkmadığı doğrulanmadı | [82] |
| 20 | Virtual Kyoto | Web'de dönem değiştirerek yürüme/uçma | 4D-CBS | ? (2000'ler teknolojisi) | Dönem değiştirme arayüzünün erken örneği | [37] |

---

## Ortak kalıplar

| Kalıp | Nerede görülüyor | Bizim için |
|---|---|---|
| **Simgeler elle, doku kuralla** | Rome Reborn (7.000 ev CGA) [3], Amsterdam pilotu (“her binayı elle yapmak çok uzun”) [31], Constantinople 1150 (Python üreteçleri) [15], Yasak Şehir [83], Armstrong CityEngine [61] | A yolu bunun üzerine kurulmalı: 10–20 simge yapı özel, binlerce ev üreteçten |
| **Tek an seçmek** | Roma 320, Bizans 1200, Tenochtitlan 1518, Kudüs 66, 1453 kuşatması | Her dönem için bir yıl seç (ör. 1200, 1453, 1580, 1910) ve yazıyla söyle |
| **Kalite = ön-render** | Byzantium 1200, Ancient Athens 3D, Asisi, Rome Reborn 4.0 (video tur) | B yolunda sinematik uçuş videoları mantıklı; gerçek zamanlı sahne stilize kalmalı |
| **Gerçek zamanlı web = stilize + three.js** | Tenochtitlan, Yasak Şehir, Selanik, Daming | Yığınımız doğru; sanat yönü “gerçekçi” değil “tutarlı” olmalı |
| **Canlılık oyunlarda, akademide yok** | Ubisoft, KCD2, Constantinople 1150, Panorama 1453 / Asisi vs. akademik boş şehirler | İnsan, gemi, duman sayfamızın farkı olabilir |
| **Belirsizlik çoğunlukla metinde** | Byzantium 1200 notu, Athens 3D notu; görsel/sayısal ölçek yalnız Amsterdam, Venedik, Constantinople 1150 | “Bilinen / tahmin / temsilî” katmanlarını görsel olarak göstermek bizi öne çıkarır (bkz. belge 16) |
| **Kaynağı görünür kılmak** | HistStadt4D (fotoğraf noktasında), Discovery Tour (kodeks), Constantinople 1150 (kitap sehpaları, 18 rehber) | Haritada yapıya dokununca kaynak kartı |
| **Yapay zekâ kullanımı ikiye ayrılıyor** | Kullananlar etiketliyor (Constantinople 1150 mozaikler, Isometric Istanbul, Bilgi Ü. karakterler); kullanmayanlar bunu övünçle söylüyor (Athens 3D) | C yolu “yorum” etiketiyle tutarlı; okurun güveni için açık beyan şart |
| **Uzun süre, küçük çekirdek** | 1–3 kişilik çekirdekler yıllarca çalışıyor (Tsalkanis 12+ yıl, Kole 1,5 yıl, Byzantium 1200 30 yıl) | Fazlar küçük, her faz kendi başına gösterilebilir olmalı |
| **Fiziksel maket estetiği yaşıyor** | Gismondi, Holyland, Miniatürk, London 1840 + projeksiyon, Isometric Istanbul | “Yaşayan maket” (A) kullanıcıya tanıdık ve sevilen bir dil |

---

## En etkileyici 5 ve neden

1. **A Portrait of Tenochtitlan (Thomas Kole).** Tek kişinin yönettiği küçük ekip, açık kaynak araçlar, 1,5 yıl.
   Etkisinin sebebi teknik değil **sanat yönü**: tek ışık, tek palet, tek an; şehir gölün içinde bir maket gibi okunuyor.
   Tarayıcıda telefonda açılıyor, güneşi kaydırabiliyorsun. Blender dosyası CC BY 4.0. Sayfamıza en yakın hedef bu
   [16–20].
2. **Rome Reborn.** Ölçek ve yöntem: 7.000 bina kuralla, anıtlar elle, gramer kuralları arkeolog denetiminde; 30 yılda
   1.0'dan 4.0'a. “Kuralla üretilen dokuya akademik güven” kurmanın ilk büyük örneği [1–4].
3. **Constantinople · 1150.** Bizim şehrimiz, bizim kütüphanemiz (three.js 0.187), ve **dürüstlükte bizden ileride**: her
   ayrıntı A–E diye derecelendirilmiş, yapay zekâ görselleri etiketli, kaynaklar yapı yapı yazılı. Unreal'da fırıncı,
   kuyu başında çocuklar, hava durumu var. Lisanssız olduğu için alınamaz, ama ölçek ve dil olarak örnek [15].
4. **forbidden-city-3d.** “Sıfır dış model” ile tarayıcıda yürünen 332 bina ve 108 kişi. A yolunun mümkün olduğunu
   gösteriyor. İkinci dersi de var: depo 2,4 GB'a, 133 bin satıra, 1.000+ teste büyümüş ve hâlâ telefonda doğrulanmamış;
   kapsam disiplini olmazsa ne olacağının da örneği [83][84].
5. **Panorama 1453 ve Asisi panoramaları.** Tek bir anı ~10.000 figürle anlatmak. Kameranın dönmesi bile gerekmeden
   “canlı şehir” hissi veriyor. Canlılığı (asker, gemi, duman) hareketli 3B olmadan, **yoğunluk ve ayrıntıyla** vermek
   mümkün. Bizim kaydırmalı anlatıda bir dönem için “panorama anı” fikri buradan [52][53][69–71].

Mansiyon: **Ubisoft Mirage Bağdat Web uygulaması** (oyun varlığından ücretsiz web/mobil eğitim deneyimi) [22] ve
**CyArk/Antigravity splat** (telefonda açılan fotogerçekçi tarama) [75].

---

## Bize uygunluk

### A — Yaşayan maket (kodla, stilize, telefonda akıcı)
- **Yarar:** Yasak Şehir three.js turu, Constantinople 1150 Python üreteçleri, Rome Reborn CGA, Amsterdam pilotu aynı
  yöntemi kanıtlıyor. Tenochtitlan tarayıcıda telefonda çalışan stilize bir bütün şehrin mümkün olduğunu gösteriyor.
  Maket estetiği (Gismondi, Holyland, Miniatürk, Isometric Istanbul) okur için tanıdık.
- **Ders:** simge yapılar ayrı, özenli; ev dokusu kuralla. Dönem başına tek yıl. İnsan/gemi/duman gibi canlılık bizi
  akademik örneklerden ayırır. Kapsamı sabitle (Yasak Şehir uyarısı).
- **Yaramaz:** Ubisoft/KCD2 düzeyinde gerçekçilik; bunu A ile kovalamak boşa emek.

### B — Gerçekçi canlandırma (satın alınmış/yaptırılmış model, ön-render)
- **Yarar:** Byzantium 1200, Athens 3D, Rome Reborn 4.0, Asisi: en yüksek kalite her zaman ön-render. Bizim mevcut
  ön-render uçuş videolarımız bu kalıbın içinde. Kole'nin Blender hattı (Eevee/Cycles) ucuz ve açık kaynaklı bir B yolu.
- **Ders:** B'yi “her yerde gerçek zamanlı” değil, **birkaç sinematik an** olarak düşün. Hazır model alırken lisans
  (Byzantium 1200 görselleri telifli, izinsiz kullanılamaz).
- **Yaramaz:** Unreal Pixel Streaming / Yorescape tarzı akış (sunucu maliyeti, Vercel yığınına uymaz). VR gözlük
  odaklı deneyimler (Éternelle Notre-Dame, Troya 4D) hedef kitlemize uymaz.

### C — Yapay zekâ sahneleri (gravürden gezilebilir, “yorum” etiketli)
- **Yarar:** Isometric NYC/Istanbul, küçük bir ince ayarla (40 örnek, ~12 $) tutarlı “maket” üslubunda binlerce karo
  üretilebildiğini gösteriyor; aynı yaklaşım eski haritalara (Kauffer, Goad) denenebilir. CyArk splat'ı telefonda web
  splat'ın olgunlaştığını gösteriyor. Constantinople 1150 ve Bilgi Ü. yapay zekâ çıktısını açıkça etiketliyor: bizim
  “yorum” etiketi fikrimiz alanda kabul görüyor.
- **Ders:** splat bugünü fotoğraflar; geçmişi göstermek için ya üretilmiş görüntüden splat (belge 10) ya da 2B
  yapay zekâ “maket” karoları. Her iki durumda da etiket ve kaynak şart. Athens 3D gibi bazı okurlar “yapay zekâsız”
  olmayı değer sayıyor: C'yi isteğe bağlı bir katman olarak sunmak güveni korur.
- **Yaramaz:** Yapay zekâ karakterle sohbet (Bilgi Ü. Convai) sayfanın tarihçi anlatımıyla (K-39) çelişebilir; şimdilik
  dışarıda.

---

## İstanbul'daki mevcut projeler: derinlemesine

| Proje | Kim | Elinde ne var | Lisans / izin durumu | İşbirliği olasılığı ve yolu |
|---|---|---|---|---|
| **Byzantium 1200** | Gönüllü proje; metinler © Albrecht Berger; görsellerin sahibi “© Byzantium 1200”; projeyi yürüten A. Tayfun Öner (20 Ara derinlik turunda düzeltildi: sitenin giriş metni birinci tekil şahısla yazılmış ve ad vermiyor; APAN arşivindeki *Walking thru Byzantium: Great Palace Region* kaydı Kostenec & Öner, İstanbul 2007, ISBN 978-9944-0994-0-0 olarak yazar adını veriyor) | 1994'ten beri Bizans anıtlarının ön-render görselleri ve videoları; Hipodrom modeli J. Bardill ile | Sitede “COPYRIGHT” sayfası var, içeriği okunamadı (site bu ortamdan erişilemedi). Varsayılan: **telifli, izinsiz kullanılamaz**. Bağlantı vermek serbest (20 Ara derinlik turunda düzeltildi: telif sayfası okundu: “All pictures on this site are © Byzantium 1200”; eğitim amaçlı kullanım, nasıl kullanılacağını anlatan bir e-postayla istenebiliyor; diğer amaçlar için “Services” sayfası (ücretli 4K/Full HD animasyon); izinsiz kullanım mahkemeye taşınıyor; ayrıca malzemenin hiçbir ülke, millet ya da azınlık aleyhine kullanılamayacağı yazıyor) | Orta. Fonsuz, gönüllü proje; görsel kullanım izni veya **referans olarak danışmanlık** istenebilir. Önce copyright sayfası okunmalı, sonra hangi görsel ve ne amaçla diye net bir e-posta |
| **İstanbul Zaman Makinesi** | Marmara Ü. NSAE, Humanities DataLab; Dr. Fatma Aladağ | Osmanlı gazetelerinden olay verisi (yangın, kaza, ticaret), haritalardan CBS; Eminönü 3B başlangıcı; %93 doğrulukla matbu Osmanlıca okuma | Çıktılar henüz kamuya açık değil; lisans bilinmiyor | **Yüksek ilgi alanı örtüşmesi** (1880–1920 Kostantiniyye dönemi). Kurum bilim/kamu hedefli, belediye ve müzelerle çalışmak istiyor. Yol: humanitiesdatalab.com üzerinden iletişim; veri (bina izleri, yangın kayıtları) için açık lisans sorulmalı |
| **Constantinople · 1150** | Hugo Sant'Anna, Maurício Mota (GitHub) | Unreal mahalle, three.js tarayıcı oyunu, yarımada çalışması, A–E kanıt notları, Python mimari üreteçleri | **Kök dizinde lisans yok → telif saklı.** Üçüncü taraf varlıklar (Poly Haven, MakeHuman, Freesound) CC0 ve tek tek kayıtlı | Orta-yüksek: aktif, açık depoda, aynı yığın. GitHub üzerinden iletişim; kanıt notlarını bağlantıyla göstermek serbest, kod/varlık için açık izin ya da lisans istenmeli |
| **Panorama 1453** | İBB (müze); H. Vatandaş ve ekip | Dev panorama resmi, maketler | Telifli sanat eseri | Düşük; görsel kullanımı için müze izni. Sayfada yalnız bağlantı |
| **Ayasofya Tarih ve Deneyim Müzesi** | DEM Müzecilik (ticari) | 3B içerik, projeksiyonlar | Ticari, kapalı | Düşük; ücretli iş birliği olur |
| **Bilgi Ü. Denker ekibi** | Prof. Ahmet Denker ve öğrenciler | Unreal 5 ile Troya, Bergama, Efes; açık erişim makaleler | Makaleler açık erişim; modeller ? | Orta: öğrenci projesi olarak “Konstantinopolis 1453” önerilebilir; ama VR/Unreal ağırlıklı, web'e uyarlama gerekir |
| **Isometric Istanbul** | Yahya Bedirhan Pak | Bütün İstanbul'un yapay zekâ maket karoları | Lisans ? ; İBB 3B verisine dayanıyor | Düşük-orta; Cumhuriyet dönemi (bugün) için ilham. Yöntem hakkında soru sorulabilir |
| **Miniatürk Tarihi Yarımada maketi** | ModelPort + İBB Kültür AŞ | 1600–1800'ler Tarihi Yarımada maketi | Fiziksel; fotoğraf kullanımı izinli değil | Sanat yönü referansı (maket dili); kullanım yok |
| **Hellenic Cosmos Ayasofya** | Helen Dünyası Vakfı | Tam dijital Ayasofya, evre evre | Kapalı | Düşük; ama Bizans Ayasofya'sı için akademik danışmanlık kaynağı |
| **AC Revelations, MGX Basilica Cistern** | Ubisoft; MGX | Oyun varlıkları | Ticari | Yok; yalnız referans |

**Sonuç:** İstanbul için açık lisanslı, yeniden kullanılabilir bir 3B tarihî şehir modeli **bulunamadı**. Kendi
modelimizi kurmak zorundayız. En değerli dış katkı **veri** (Marmara Zaman Makinesi) ve **danışmanlık/kanıt notu**
(Byzantium 1200, Constantinople 1150) olur; varlık (model, görsel) almak izin gerektirir.

---

## Denemeler

| Ne | Nasıl | Sonuç |
|---|---|---|
| Constantinople 1150 deposunu incelemek | `git clone --depth 1` → `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a02/dl1/constantinople` (286 MB) | Lisans dosyası yok; tarayıcı prototipi `three 0.187.0` + `meshoptimizer 1.3.0`; yarımada çalışması `City/Source/*.py` (churches, walls, neighbourhoods, palaces, relief…) ile üretiliyor; A–E kanıt ölçeği `Docs/HISTORICAL_SOURCES.md`'de; son değişiklik 19 Ara 2026 |
| forbidden-city-3d deposunu incelemek | Aynı klasörde `forbidden-city-3d` (2,4 GB) | MIT lisansı doğrulandı (© 2026 watsonbkeel); three ^0.162, Vite; `public/` 49 MB, 31 GLB; ~133 bin satır JS; README “tam saray ölçümü değil”, “telefonda doğrulanmadı” diyor; çevrimiçi sürüm tour.bkeel.com/gugong |
| Kare hızı ölçümü | Yapılmadı | Depo büyüklüğü ve süre nedeniyle; belge 14'teki deneye bırakıldı |

İndirilen depolar yalnız scratchpad'de; repoya hiçbir şey konmadı.

---

## Açık kalanlar / doğrulanamayanlar

- **Erişim:** timemachine.eu, byzantium1200.com, hurriyetdailynews.com bu ortamdan açılamadı (DNS reddi). İlgili
  bilgiler arama özetinden; sabah bir tarayıcıdan bakılmalı (özellikle Byzantium 1200 “COPYRIGHT” sayfası).
- Byzantium 1200 görsellerinin sahibi (yapımcı adı) doğrulanmadı.
- İstanbul Zaman Makinesi'nin motoru, çıktıları, veri lisansı ve hangi haritaları kullandığı (Goad? Pervititch?)
  doğrulanmadı. Dönem kaynaklarda 1880–1920 / 1880–1940 diye çelişiyor.
- `istanbultimemachine.com` adlı ayrı bir site var (“eski haritaları ve yer adlarını 3B haritada gösterir”); Marmara
  projesiyle ilişkisi doğrulanmadı.
- Tenochtitlan görüntüleyicisinin three.js ile yapıldığı yalnız yapımcının etiketine dayanıyor; kod görülmedi.
- Yorescape'in teknik altyapısı (Unreal? Pixel Streaming?) doğrulanmadı.
- Virtual Angkor'un motoru doğrulanmadı.
- Asisi'nin dijital iş akışının ayrıntısı (ne kadarı 3B) doğrulanmadı.
- Pudding Lane'in kullandığı motor bu aramada doğrulanmadı.
- Isometric Istanbul'un yapay zekâ yöntemi (hangi model) doğrulanmadı; isometric.nyc'nin yöntemi biliniyor.
- Hellenic Cosmos Ayasofya gösteriminin yılı (2015 / 2025) çelişiyor.
- Troya 4D makalesinin yayın yılı (2026/2027) çelişiyor.
- Kudüs, Berlin 1700 için kamuya açık güncel bir 3B şehir modeli bulunamadı; Hamburg yalnız 2011 Google Earth modeli.
- Smarthistory/Khan Academy'nin Konstantinopolis 3B canlandırma videosu bulunamadı; Smarthistory Bizans içeriği
  metin/video anlatım düzeyinde.

---

## Derinlik turu (20 Ara 2026)

Dün gece ağ kapalıyken “(*)” kalan İstanbul projeleri ve birkaç önemli örnek bu turda doğrudan sayfa, kaynak kodu
ya da forumun makine okunur kaydı (Discourse `.json`) üzerinden kontrol edildi. Erişim tarihi hepsi için 2026-12-20.

### Doğrulananlar

| Konu | Ne doğrulandı | Kaynak |
|---|---|---|
| Byzantium 1200 | Giriş: “fonsuz proje”, 1994'te Hipodrom'la başlandı, CAD programıyla modellendi, metinler © Albrecht Berger. Ana sayfa: “her anıt 1200'e kadar yapıldığı/değiştirildiği hâliyle, **düzgün bakılmış gibi**”; şehir Altın Kapı'dan Büyük Saray'a **10 karo** hâlinde modellenmiş; Hipodrom Bardill ile 2008–10, Pera Müzesi sergisi (2010) için, “bugüne dek en ayrıntılı Roma sirki”. Telif sayfası okundu (yukarıdaki satırda düzeltildi). İletişim yalnız e-postayla; doğru adres byzantium1200.com. | 7, 8, 86, 87 |
| Istanbul Time Machine | TMO proje sayfası ve ağa katılım haberi okundu (başlıkta 1880–1920). Projenin kendi sitesi istanbultimemachine.org: “Marmara Üniversitesi tarafından desteklenir”, kapsam “yaklaşık 1880–1940”, ekip Dr. Öğr. Üyesi Fatma Aladağ (yürütücü), Prof. Nicole Kançal-Ferrari, Arif Yasin Kavdır, Reyta Akdeniz, Elif Derin, Mahmut Enes Akten. Hürriyet Daily News: İkdam, Sabah, Tanin, Tercüman-ı Hakikat (1880–1940), matbu Osmanlıcada %93 doğruluk, modelleme Eminönü'nden başlıyor, VR ve oyunlaştırılmış odalar planlı. Habertürk: Eminönü ve Aladağ doğru. Humanities DataLab ana sayfası ITM'yi “Marmara Üniversitesi fonlu” diye listeliyor; sayfada METU, İTÜ, Boğaziçi adları geçiyor. **Yayımlanmış 3B model, veri ya da lisans yok.** | 10–14, 88 |
| Tenochtitlan görüntüleyicisi | Kod incelendi (retratodetenochtitlan.mx): **three.js r174dev** (`three.core.js`), WebGLRenderer; GLTFLoader + DRACOLoader + KTX2Loader, ayrıntı düzeyli (LOD) karolar, MapControls, CSS2DRenderer etiketleri, güneş konumu için `suncalc`. Örnek dosyalar: arazi `terrain.glb` 229.768 bayt, `metro.glb` 51.600 bayt. Sayfa kendini “sanatçının yorumu” diye niteliyor ve dosyaların “açıkça erişilebilir, indirilebilir” olduğunu söylüyor. Ana sitede görseller CC BY 4.0 (Thomas Kole 2023–2025) ve “1,5 yıllık araştırma” ifadesi doğru. Böylece “three.js yalnız yapımcının etiketine dayanıyor” açık noktası kapandı. | 16, 89 |
| Ancient Athens 3D | About sayfası okundu: Tsalkanis, 2008'den beri; “%100 doğruluk pratikte imkânsız”; “**hiçbir yeniden yapım yapay zekâyla üretilmedi**”. Dönem sayısı 8 (satırda düzeltildi). | 45 |
| Yasak Şehir (three.js) | Forum gönderisi (watson_chan, 24 Ekim 2026): three.js r162, 332 bina, 41 girilebilir salon, Blender betikleriyle üretilmiş 6 iç mekân GLB'si (15 m'de yüklenir, 40 m'de boşaltılır), 108 karakter, 24 tur rotası, MIT. | 83 |
| Selanik Yahudi mirası | Forum gönderisi (DimitriosGkegkas, 3 Nisan 2026): three.js, el çizimi görünüm veren son işlem (post-processing), üç duvarlı projeksiyon, proje adı “Ιώσηπος” (Iosipos), canlı adres map.jct.gr. JNS'deki ~4 milyon € bilgisi bu turda da bakılmadı. | 55, 91 |
| Palaces Through Time | Forum gönderisi (Glen_Gao, 12 Aralık 2026) ve GitHub deposu okundu: lisans **MIT**; README yapıları “arkeolojik olarak konumu belli”, “metinden çıkarılmış” ve “sanatsal” diye **ayrı ayrı işaretliyor**. Bizim “bilinen / tahmin / temsilî” katmanına doğrudan benzer yeni bir örnek. | 85, 90 |

### Düzeltilenler

- **Ancient Athens 3D** (tablo, satır 27): 7 değil **8 dönem** (Miken … Osmanlı 1458–1833).
- **Byzantium 1200** (İstanbul projeleri tablosu): görsellerin sahibi “© Byzantium 1200”, projeyi yürüten
  **A. Tayfun Öner**; telif sayfası okundu, eğitim amaçlı kullanım e-postayla istenebiliyor, ötesi ücretli hizmet.

### Yeni bulunanlar

| Kaynak | Ne işe yarar | Lisans |
|---|---|---|
| istanbultimemachine.org | ITM'nin resmî sitesi ve ekip listesi; iletişim için doğru adres | Site; veri yok |
| retratodetenochtitlan.mx (görüntüleyici) | Hedef mimarimize en yakın çalışan örnek: three.js + Draco/KTX2 sıkıştırma + LOD karoları + güneş konumu; kod okunarak ders çıkarılabilir | Görseller CC BY 4.0; görüntüleyici kodunun lisansı yazılı değil |
| glengao1222/gongque-millennium-community | Kanıt düzeyini yapı yapı işaretleyen açık kaynaklı three.js saray atlası | MIT |
| City of Constantine (cityofconstantine.com) | 91 Bizans kalıntısı, her biri bugünkü durumuyla (iyi / zayıf / iz / kayıp) etiketli; ayrıntı belge 03'ün derinlik turunda | Lisans yok |
| Myles Zhang, *Time-Lapse Evolution of Istanbul's Urban Form* (2025) | Üç dönemli 2B kentsel biçim filmi; yöntem (Archnet planları + QGIS georeferans) belge 03'ün derinlik turunda | Lisans yazılı değil; dosyalar e-postayla |

### Hâlâ açık kalanlar

- `istanbultimemachine.com` bu ortamdan açılmadı; Marmara projesiyle ilişkisi hâlâ doğrulanmadı (resmî site `.org`).
- ITM'nin motoru, 3B modelin biçimi ve lisansı: sitede yok; ekibe sorulmalı. Dönem çelişkisi sürüyor: TMO 1880–1920,
  kendi sitesi 1880–1940.
- **Isometric Istanbul**'un yöntemi, **Yorescape**'in altyapısı, **Virtual Angkor**'un motoru, **Pudding Lane**: bu turda
  bakılamadı.
- Esri ve worldhistory.org sayfaları bu ortamdan 403 verdi.
- Tenochtitlan görüntüleyici kodunun kendi lisansı yazılı değil; kod örnek olarak okunabilir, kopyalanmamalı.
- Selanik projesi için JNS'deki fon tutarı tek kaynaklı kalıyor.

---

## Kaynaklar

Hepsine erişim: 2026-12-19. (*) = arama özeti üzerinden; sayfa doğrudan açılamadı ya da açılmadı.

1. Rome Reborn — Wikipedia. https://en.wikipedia.org/wiki/Rome_Reborn (*) — 1996 başlangıç, sürümler, Gismondi tabanı, 2019 iddiası.
2. Live Science, Rome Reborn 4.0. https://www.livescience.com/archaeology/romans/soar-over-ancient-romes-temples-brothels-and-baths-in-epic-new-3d-reconstruction (*) — 2023 sürümü.
3. Esri, Rome Reborn 2.0 başarı öyküsü. https://www.esri.com/software/cityengine/industries/rome-reborn (*) — 7.000 bina CityEngine, sokaklar elle.
4. Smithsonian, 7.000 Roma binası VR. https://www.smithsonianmag.com/smart-news/vr-experience-restores-7000-roman-buildings-monuments-their-former-glory-180970901/ (*)
5. MakeUseOf, Yorescape kullanımı. https://www.makeuseof.com/how-to-explore-ancient-landmarks-with-yorescape/ (*) — tarayıcıya akış, uygulamalar.
6. Analysys Mason, Flyover Zone vaka çalışması. https://www.analysysmason.com/research/content/case-studies/flyover-zone-edge-rma04 (*) — bulut altyapısı.
7. Byzantium 1200, giriş. https://byzantium1200.com/introduction.html (doğrulandı 20 Ara) — 1994, fonsuz, “bakımlı olsaydı” notu.
8. Byzantium 1200, Hipodrom. https://byzantium1200.com/hipodrom.html (doğrulandı 20 Ara) — Bardill ile 2008–10.
9. Cambridge Elements, The Great Palace. https://www.cambridge.org/core/elements/great-palace/C0312B828AF9296A7BDC99D2ACBCD7C9 (*) — Byzantium1200'ü anıyor.
10. Time Machine Org., Istanbul Time Machine proje sayfası. https://www.timemachine.eu/ltm-projects/istanbul-time-machine-socio-spatial-and-3d-reconstruction-of-historic-peninsula-neighborhoods-1880-1920/ (doğrulandı 20 Ara)
11. Time Machine Org., ağa katılım haberi. https://www.timemachine.eu/istanbul-time-machine-joins-the-tmo-network/ (doğrulandı 20 Ara)
12. Hürriyet Daily News, AI reconstructs Ottoman Istanbul. https://www.hurriyetdailynews.com/ai-reconstructs-ottoman-istanbul-through-newspaper-archives-229314 (doğrulandı 20 Ara) — %93 doğruluk, gazeteler.
13. Habertürk, Osmanlı İstanbulu'na yapay zekâ dokunuşu. https://www.haberturk.com/gundem/osmanli-istanbulu-na-yapay-zeka-dokunusu-3926540 (doğrulandı 20 Ara) — Eminönü, Dr. Fatma Aladağ.
14. Humanities DataLab. https://humanitiesdatalab.com/tr (doğrulandı 20 Ara) — ODTÜ, İTÜ, Boğaziçi katkısı.
15. hugosantanna/constantinople (GitHub). https://github.com/hugosantanna/constantinople — **birinci elden okundu**: README, PROJECT_SCOPE, CREDITS, HISTORICAL_SOURCES, Chronicle/package.json.
16. A Portrait of Tenochtitlan. https://tenochtitlan.thomaskole.nl/ (doğrulandı 20 Ara)
17. Blender Conference 2024, Kole konuşması. https://conference.blender.org/2024/presentations/1970 (*)
18. BlenderNation, ücretsiz indirme (Kas 2025). https://www.blendernation.com/2025/11/11/free-download-a-portrait-of-tenochtitlan/ (*)
19. CGWorld, Tenochtitlan .blend CC BY 4.0. https://cgworld.jp/flashnews/01-202511-Tenochtitlan.html (*)
20. HeritageDaily, etkileşimli 3B harita (2025). https://www.heritagedaily.com/2025/11/researcher-constructs-3d-interactive-map-of-tenochtitlan/156318 (*) — güneş kaydırıcısı, telefon.
21. Ubisoft News, History of Baghdad. https://news.ubisoft.com/en-us/article/3q7ANVXHm68MIG99qNrPCl/assassins-creed-mirage-introduces-history-of-baghdad-feature-to-bring-players-closer-to-history (*)
22. Engadget, Discovery Tour: Medieval Baghdad uygulaması. https://www.engadget.com/gaming/ubisofts-free-assassins-creed-mirage-discovery-tour-app-allows-you-to-explore-9th-century-baghdad-182020279.html (*)
23. Ubisoft, Discovery Tour. https://www.ubisoft.com/en-us/game/assassins-creed/discovery-tour (*)
24. SIGGRAPH Blog, Notre Dame for AC Unity. https://blog.siggraph.org/?p=5940 (*)
25. The Art Newspaper (2024), Did a video game help rebuild Notre-Dame? https://www.theartnewspaper.com/2024/12/02/did-a-video-game-help-rebuild-notre-dame-after-the-fire (*) — model restorasyona yetersiz.
26. Orange, Eternal Notre-Dame. https://www.orange.com/en/eternal-notre-dame (*)
27. EPFL Infoscience, Venice 4D / San Marco (2025 Heritage). https://infoscience.epfl.ch/items/94cce447-fcc5-43df-9736-0ff18a2a087c (*) — belirsizlik ölçümü (hangi kaydın hangi makale olduğu özetten çıkarıldı).
28. Le Temps (2015) via DHLAB. https://dhlab.epfl.ch/wp-content/uploads/2019/01/20150611_letemps.pdf (*) — Kaplan: “belirsizliklerin bir arada olduğu uzay”.
29. Paris Time Machine, GEO platformu. https://paris-timemachine.huma-num.fr/en/the-geo-webmapping-platform/ (*)
30. ISPRS Annals 2020, Paris mekânsal-zamansal web uygulaması. https://isprs-annals.copernicus.org/articles/VI-4-W1-2020/45/2020/ (*)
31. Time Machine Org., Historical Amsterdam in 3D/4D pilot. https://www.timemachine.eu/ltm-projects/historical-amsterdam-in-3d-4d-pilot-study/ (*)
32. Virtual Interiors (UvA). https://virtualinteriors.humanities.uva.nl/2019/07/12/visualizing-domestic-interiors-in-17th-century-amsterdam-3d-4d-data-integration-and-hypothesis-testing-platforms/ (*) — belirsizlik değeri.
33. TU Dresden, HistStadt4D. https://tu-dresden.de/mz/projekte/projektoverview/HistStadt4D?set_language=en (*)
34. TU Darmstadt, TOPORAZ. https://www.dg.architektur.tu-darmstadt.de/forschung_ddu/digitale_rekonstruktion_ddu/toporaz/toporaz.en.jsp (*)
35. Museen der Stadt Nürnberg, VR istasyonu basın bülteni (2023). https://museen.nuernberg.de/fileadmin/mdsn/pdf/Fembohaus/Presseinfos/2023/2023_06_23_pi-vr-station-hauptmarkt.pdf (*)
36. Keller vd., Hamburg 4D (PFG 2011). https://www.dgpf.de/pfg/2011/pfg2011_3_Keller.pdf (*)
37. ISPRS, Virtual Time-Space of Kyoto. https://www.isprs.org/proceedings/XXXV/congress/comm5/papers/625.pdf (*)
38. Ritsumeikan, Virtual Heiankyo AR (2018). https://en.ritsumei.ac.jp/news/detail/?id=289 (*)
39. magazén (2021), The Digital Urban Experience of a Lost City (Edo). https://edizionicafoscari.unive.it/en/edizioni4/riviste/magazen/2021/2/the-digital-urban-experience-of-a-lost-city/ (*)
40. Monash SensiLab, Virtual Angkor. https://sensilab.monash.edu/research/virtual-angkor/ (*)
41. Digital Karnak, About. https://digitalkarnak.ucsc.edu/about/ (*)
42. Uppsala Ü., Model of Babylon. https://www.uu.se/en/department/archaeology-ancient-history-and-conservation/research/research-projects/model-of-babylon (*)
43. SMB, Babylon Reloaded (2024). https://www.smb.museum/en/whats-new/detail/babylon-reloaded-3d-virtual-tour-of-the-vorderasiatisches-museum-at-the-pergamonmuseum/ (*)
44. UCSD Library, Çatalhöyük Bina 24 modeli. https://library.ucsd.edu/dc/object/bb5636413v (*)
45. Ancient Athens 3D, About. https://ancientathens3d.com/about/ (doğrulandı 20 Ara)
46. Hyperallergic, Ancient Athens 3D. https://hyperallergic.com/542093/ancient-athens-3d/ (*)
47. GreekReporter (1 Ara 2026), Troy VR. https://greekreporter.com/2026/12/01/virtual-reality-visitors-walk-nine-eras-ancient-troy/ (*) — UE5, Quest 2.
48. Bilgi Açık Erişim, Intelligent Reality in Cultural Heritage. https://openaccess.bilgi.edu.tr/items/1fad8950-8096-4c8a-a1f8-335832115a23/full (*)
49. Bilgi Açık Erişim, Pergamon As It Once Was. https://openaccess.bilgi.edu.tr/items/9bd400f4-6bbc-4051-908d-bde2f98e32e9/full (*)
50. ISPRS Archives XLVIII-M-9-2025, s. 391. https://isprs-archives.copernicus.org/articles/XLVIII-M-9-2025/391/2025/ (*)
52. Panorama 1453, Construction Phase. https://www.panoramikmuze.com/en/construction-phase (*) — 8 sanatçı, 3 yıl, ekip rolleri.
53. Panorama 1453 History Museum — Wikipedia. https://en.wikipedia.org/wiki/Panorama_1453_History_Museum (*) — açılış 2009, ~10.000 figür.
54. Habertürk, Ayasofya Tarih ve Deneyim Müzesi (DEM Müzecilik, 58 sanatçı). https://www.haberturk.com/vay-canina-dedirten-yeni-bir-donem-3878659 (*)
55. three.js forumu, Thessaloniki Jewish Heritage. https://discourse.threejs.org/t/thessaloniki-jewish-heritage-a-3d-interactive-experience/90774 (doğrulandı 20 Ara) — ve JNS: https://www.jns.org/news/world/eu-backed-josephus-archive-opens-digital-access-to-centuries-of-greek-jewish-history (*)
56. Hellenic Cosmos, Hagia Sophia: 1500 Years of History. https://www.hellenic-cosmos.gr/en/tholos-hagia-sophia (*)
57. 24 Saat, İstanbul'un yapay zekâ destekli dijital maket haritası. https://www.24saatgazetesi.com/istanbulun-yapay-zeka-destekli-dijital-maket-haritasi-yayinlandi (*)
58. Gazete Oksijen (30 Eki 2026), İstanbul dijital maket. https://gazeteoksijen.com/turkiye/istanbulu-hic-boyle-gormediniz-sehrin-tamami-dijital-bir-makete-donustu-294444 (*)
59. DHA, Tarihi Yarımada Model Sergisi. https://www.dha.com.tr/kultur-sanat/tarihi-yarimadanin-canlandirildigi-tarihi-yarimada-model-sergisi-ziyaretcilerini-bekliyor-2267514 (*)
60. Daily Sabah, Historical Peninsula miniature. https://dailysabah.com/arts/events/istanbuls-historical-peninsula-replicated-in-detailed-miniature-model (*)
61. Esri Kanada, Rebuilding Constantinople in CityEngine. https://ecce.esri.ca/spotlights/2019/02/05/rebuilding-constantinople-in-cityengine/ (*)
62. The National, AC Revelations historically impressive. https://www.thenationalnews.com/arts/assassin-s-creed-revelations-is-historically-impressive-1.444681 (*) — ve Game Informer: https://gameinformer.com/b/features/archive/2011/05/25/ac-revelations-the-truth-behind-the-fiction.aspx (*)
63. Unreal forumu, MGX Basilica Cistern. https://forums.unrealengine.com/t/mgx-studio-basilica-cistern-historically-accurate-byzantine-underground-environment/2735974 (*)
64. World History Encyclopedia, Hagia Sophia 537 CE 3B. https://www.worldhistory.org/image3d/495 (*)
65. Wesleyan Omeka, Helbert 1453 kuşatması. https://wesomeka.wesleyan.edu/constantinopleseven/items/show/341 (*)
66. Londonist, Fly Through 17th Century London. https://londonist.com/2013/10/fly-through-17th-century-london (*)
67. History Revealed, Warhorse röportajı (KCD2). https://www.historyrevealed.com/period/medieval/historically-accurate-videogame-kingdom-come-deliverance-2-warhorse-interview (*) — ve Deep Silver Kuttenberg: https://www.deepsilver.com/games/kingdom-come-deliverance-ii/news/kuttenberg-a-medieval-metropolis (*)
68. Château de Chambord, HistoPad. https://www.chambord.org/en/?p=4842 (*) — ve Huawei: https://www.huawei.com/en/media-center/our-value/bringing-the-past-to-life-again (*)
69. SMB, PERGAMON 360°-Panorama. https://www.smb.museum/en/exhibitions/detail/pergamon-masterpieces-from-the-ancient-metropolis-with-a-360-panorama-by-yadegar-asisi/ (*)
70. SMB basın dosyası, Asisi çalışma yöntemi. https://www.smb.museum/fileadmin/website/Presse/Pressematerial/2021/05/07_ANT_180426_Pergamonmuseum_Panorama_Asisi_Work_EN.pdf (*)
71. asisi, ROME 312. https://www.asisi.de/en/panorama/rome-312 (*)
72. GIGAZINE, “Rome in 3D” (History in 3D). https://gigazine.net/gsc_news/en/20210203-rome-in-3d (*)
73. Popular Science, Pompeii reconstruction app (Histoury). https://popsci.com/science/pompeii-reconstruction-app/ (*)
74. 3DPrint, Lund Ü. Pompeii ev turu. https://3dprint.com/151371/virtual-tour-pompeii-home/ (*)
75. CyArk, Pompeii × Antigravity. https://cyark.org/projects/pompeii-antigravity (*) — ve Radiance Fields: https://radiancefields.com/antigravity-launches-project-eternal-for-gaussian-splatting (*)
76. Museo della Civiltà Romana, Plastico. https://museociviltaromana.it/en/node/4430 (*)
77. Holyland Model of Jerusalem — Wikipedia. https://en.wikipedia.org/wiki/Holyland_Model_of_Jerusalem (*)
78. V&A Blog, All I Survey: London 1840. https://www.vam.ac.uk/blog/projects/all-i-survey-london-1840 (*)
79. DEV Community, Round City of Baghdad in three.js. https://dev.to/bingkahu/building-the-round-city-of-baghdad-in-threejs-a-journey-through-history-and-performance-15pf (*)
80. Google Arts & Culture, Open Heritage. https://artsandculture.google.com/project/cyark (*)
81. PC Gamer, Isometric NYC. https://www.pcgamer.com/software/ai/software-engineer-creates-classic-simcity-style-map-of-nyc-and-argues-that-ai-is-good-for-creatives-actually/ (*) — yöntem: Claude Code, Gemini CLI, Qwen-Image-Edit ince ayarı.
82. Google Research, Kartta Labs. https://research.google/blog/recreating-historical-streetscapes-using-deep-learning-and-crowdsourcing/ (*)
83. three.js forumu, Procedurally generated Forbidden City. https://discourse.threejs.org/t/procedurally-generated-forbidden-city-full-first-person-walkthrough-zero-external-3d-models/95838 (doğrulandı 20 Ara)
84. watsonbkeel/forbidden-city-3d (GitHub). https://github.com/watsonbkeel/forbidden-city-3d — **birinci elden okundu**: LICENSE (MIT), README, package.json.
85. three.js forumu, Palaces Through Time. https://discourse.threejs.org/t/palaces-through-time-reconstructing-lost-chinese-palaces-with-three-js/98996 (doğrulandı 20 Ara)

**Derinlik turu kaynakları (erişim 2026-12-20)**
86. Byzantium 1200, telif sayfası. https://byzantium1200.com/copyright.html — okundu; ayrıca ana sayfa https://byzantium1200.com/ ve Services sayfası https://byzantium1200.com/services.html
87. APAN arşivi, Kostenec & Öner, *Walking thru Byzantium: Great Palace Region* (İstanbul 2007). https://archive.apan.gr/en/data/accompanying-item/6991 — okundu; yazar adı.
88. Istanbul Time Machine resmî sitesi. https://www.istanbultimemachine.org/ ve https://www.istanbultimemachine.org/project — okundu; ayrıca Humanities DataLab ana sayfası https://humanitiesdatalab.com/ — okundu.
89. A Portrait of Tenochtitlan, etkileşimli görüntüleyici. https://retratodetenochtitlan.mx/ — sayfa ve JavaScript dosyaları okundu (three.js r174dev).
90. GitHub `glengao1222/gongque-millennium-community`. https://github.com/glengao1222/gongque-millennium-community — LICENSE (MIT) ve README okundu; canlı atlas: https://glengao1222.github.io/gongque-millennium-community/atlas.html
91. Thessaloniki Jewish Heritage, canlı harita. https://map.jct.gr/ — adres forum gönderisinden; sayfa içeriği bu turda incelenmedi.
