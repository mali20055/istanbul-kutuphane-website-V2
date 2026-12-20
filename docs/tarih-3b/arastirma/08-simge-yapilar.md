# 08 — Simge yapılar: her dönemin anıtlarını 3B'ye taşımak

2026-12-20 · araştırma süresi ~1,5 saat (tarama + deney) · 60 kaynak (bağlantılı) + 2 deney

> Bu belge 03 (Bizans kaynakları) ve 04 (Osmanlı kaynakları) belgelerinin üstüne kurulur; oradaki atlas,
> harita ve kanıt tablolarını tekrar etmez, bağlantı verir. Burada soru şu: **hangi simge yapıyı, hangi
> kaynaktan, hangi yolla (kod / hazır model / tarama / yapay zekâ / sanatçı) ve hangi dönem hâliyle** kurarız?

## Kısaca

1. **İstanbul'un simge yapıları için açık lisanslı, doğru ve web'e hazır bir 3B model kitaplığı yok.**
   Sketchfab'ı programla (resmî Data API ile) 130'u aşkın arama terimiyle taradım: 728 tekil model, bunların
   354'ü indirilebilir; ama işe yarar, doğru ve CC BY/CC0 olan İstanbul anıtı **bir elin parmaklarını geçmiyor**.
   CyArk/OpenHeritage3D (Türkiye'den yalnız Çatalhöyük), Europeana (İstanbul anıtı 0) ve Smithsonian (0)
   açık depolarında da İstanbul simge yapısı **bulunamadı**. Akademik lazer taramalar (Ayasofya, Süleymaniye,
   kara surları, Rumeli Hisarı) var ama **verisi açık değil**.
2. **En büyük fırsat kodla parametrik kurmak.** Bir günden kısa sürede yazdığım deney kiti (kubbe, yarım kubbe,
   eksedra, minare, ağırlık kulesi, avlu, sur + kule tipleri, Bizans haç-kubbe kilisesi, Galata Kulesi'nin
   iki külahı) **Süleymaniye'yi 6,5 bin üçgen / 30 KB (Brotli), 500 m kara surunu 5,4 bin üçgen** ile çıkardı.
   Bütün 1559 sahnesinin simge yapıları telefonda rahat sığar. Zor olan geometri değil, **her yapının
   kimliğini (oranlar, kütle sırası) doğru yakalamak**.
3. **Dönemle değişen hâller asıl anlatı malzemesi.** Ayasofya en az 8, Galata Kulesi 6, Kız Kulesi 6,
   Galata Köprüsü 5 belgeli hâl geçirmiş; Fatih Camii'nin ilk hâli (tek yarım kubbe) 1766 depreminde yok olmuş,
   Havariyun 1461–62'de yıkılıp yerine Fatih Camii yapılmış. Parametrik kurgu bu hâlleri **tek bir “hâl
   anahtarı” değiştirerek** gösterebilir; satın alınan model gösteremez.
4. **Kamu malı ölçülü çizim hazinesi büyük ve çoğu indirilebilir:** Salzenberg 1854, Fossati 1852, Lethaby &
   Swainson 1894, Texier & Pullan 1864, van Millingen 1899/1912, Gurlitt 1907–12, *Architecture ottomane* 1873,
   Ebersolt 1910, Labarte 1861, Forchheimer & Strzygowski 1893, Grelot 1680 (archive.org, MIT Dome, Heidelberg).
   Modern ölçülü çizimler (Van Nice, Mainstone, Müller-Wiener, Kuban, Necipoğlu, Eldem–Akozan) telifli:
   **ölçü almak serbest, çizimi yayımlamak değil.**
5. **Satın almanın iki tuzağı var.** (a) Sketchfab mağazası kapandı, ücretli modeller Fab'a taşındı;
   (b) TurboSquid/CGTrader/Fab lisansları modelin **kaynak dosyasının herkese açık bir depoda dağıtılmasını
   yasaklıyor**. Bizim depo herkese açık: satın alınan model `public/` altına **konamaz**; ayrı, erişimi
   korunan bir depolamadan bile servis edilse tarayıcıda indirilebilir kalır (risk; belge 17).
   TurboSquid'deki Ayasofya modellerinin çoğu üstelik **“Editorial”** lisanslı (değiştirme yasağı).
6. **Yapay zekâyla üretilmiş anıt modelleri çoğalıyor** (Sketchfab'da Meshy çıktısı Ayasofya/Sultanahmet,
   CC BY, 2025–26). Siluet tutuyor, ayrıntı ve oranlar uydurma. Bizim için “temsilî” etiketli uzak plan
   adayı, yakın plan için değil (belge 09).
7. **Önerilen yapı kitaplığı:** simge yapıların **~%80'i kodla** (ortak kitten), 3–4 yapı **mevcut CC BY
   modelden uyarlama** (Ayasofya Osmanlı hâli, Kız Kulesi, Rumeli Hisarı taraması), yakın plan “yer kartları”
   için **sanatçı ya da satın alma** (B yolu, teklif gerekir). Tahmini emek A için **~15–20 iş günü**,
   bütün dönemler.

## Bulgular

### 1. Yapı listesi: dönem başına seçim ve gerekçe

Seçim ölçütleri: (1) **siluette görünür mü** (haritadan bakan göz neyi tanır), (2) **anlatıda geçiyor mu**
(`docs/arastirma/istanbul-tarihi.md` ve sayfanın tarihçi anlatımı), (3) **kanıt düzeyi** (●●● ayakta ya da
ölçülü kazı · ●● yeri bilinir, biçimi tarif · ● varsayım), (4) **dönemler arası dönüşüm gösteriyor mu**.

#### Byzantion (MÖ 667 – MS 330): az ve temsilî

Belge 03 bu dönemde mekânsal kanıtın zayıf olduğunu gösteriyor. Öneri: **6 öğe, hepsi “temsilî”**.

| Yapı / öğe | Neden | Kanıt | Not |
|---|---|---|---|
| Akropol (Sarayburnu) ve tapınaklar | Şehrin çekirdeği; Konstantin akropolde Artemis-Selene, Aphrodite ve Apollon Zeuxippos tapınaklarını bulmuş (Wikipedia, *Byzantium*) | ● | Kodla “Yunan tapınağı” kiti; yer ve biçim varsayım |
| Septimius Severus suru (203'te yeniden kuruluş) | Kentin sınırını çizer | ● | Hattı belge 03'teki atlaslardan; sur kitiyle |
| Severus Hipodromu'nun başlangıcı ve Zeuxippos Hamamı | Sonraki dönemin Hipodrom'una köprü | ● | Hipodrom kitinin küçük hâli |
| Tetrastoon (sonradan Augustaion) | Meydan | ● | Revak kiti |
| Neorion / Prosphorion limanları | Haliç kıyısı, gemiler (belge 12) | ●● | Kıyı ve iskele |
| Gotlar Sütunu (Gülhane) | Ayakta kalan nadir Roma anıtı | ●●● (biçim) | Sütun kiti; tarihlemesi bu oturumda **doğrulanmadı**, dipnot |

#### Konstantinopolis (330–1453): 15 yapı

| # | Yapı | Neden | Kanıt | Hangi kiplerde görünür |
|---|---|---|---|---|
| 1 | **Ayasofya** | Şehrin simgesi; 537/562 kubbe öyküsü | ●●● | 537, 562, 1204, 1453 |
| 2 | Aya İrini | Ayasofya'nın komşusu, ayakta | ●●● | hepsi |
| 3 | **Havariyun** (Kutsal Havariler) | İmparator mezarları; 1461'de yıkılıp yerine Fatih Camii | ● | 550–1461 (yıkım sahnesi) |
| 4 | **Büyük Saray** | Teraslarla denize iner; 1453'te harap | ●/●● | 500–1200 (temsilî) |
| 5 | **Hipodrom** + dikilitaş + Yılanlı Sütun + Örme Sütun | ~450×130 m, ~100 bin seyirci; üç anıt bugün ayakta | ●●/●●● | hepsi (Osmanlı'da Atmeydanı) |
| 6 | **Konstantin forumu ve sütunu** (Çemberlitaş) | Şehrin kuruluş anıtı; sütun ~50 m'ydi | ●●/●●● | 330– |
| 7 | Theodosius forumu (Forum Tauri) | Beyazıt'ta kemer parçaları ayakta | ●● | 393– |
| 8 | Milion | Yolların sıfır noktası; küçük ama anlatıda önemli | ●● | 330– |
| 9 | **Kara surları** (üçlü sistem: iç sur, dış sur, hendek) | Şehrin en iyi belgelenmiş büyük yapısı; 1453 kuşatması | ●●● | 413– |
| 10 | Deniz surları | Kıyı çizgisini tanımlar | ●● | 330– |
| 11 | Blakherna (Tekfur Sarayı, Manuel suru) | 1081 sonrası saray merkezi; 1453'te en kritik kesim | ●● | 1081– |
| 12 | Pantokrator (Zeyrek) | Üç kiliseli Komnenos külliyesi (1118–1136) | ●●● | 1136– |
| 13 | Kariye (Khora) | Paleolog dönemi; 1315–21 Metokhites onarımı | ●●● | hepsi |
| 14 | **Bozdoğan Kemeri** | Kentin su damarı; 921 m'si ayakta | ●●● | 368– |
| 15 | Yerebatan Sarnıcı | Yeraltında; haritada görünmez, “yer kartı” için | ●●● | 532– |

#### Kostantiniyye (1453–1923): 15 yapı

| # | Yapı | Neden | Kanıt | Dönüşüm |
|---|---|---|---|---|
| 1 | **Rumeli Hisarı** (1452) ve Anadolu Hisarı (1393–94) | Fethin hazırlığı; Boğaz'ın en dar yeri (660 m) | ●●● | 1452 inşa sahnesi |
| 2 | Yedikule (1457–58) | Altınkapı'yı içine alan Osmanlı hazinesi/zindanı | ●●● | Bizans kulesi + 3 yeni kule |
| 3 | **Topkapı Sarayı** | 1459–1856 saray; avlular dizisi | ●●● | 1574 ve 1665 yangınları |
| 4 | **Fatih Camii — ilk hâli** (1463–70) | Havariyun'un yerinde; tek yarım kubbe | ●● | 1766 depremi → 1771 dört yarım kubbe |
| 5 | **Süleymaniye** (1550–57) | Siluetin kralı; 4 minare, 10 şerefe | ●●● | 1660 yangını, 1766 depremi |
| 6 | **Sultanahmet** (1609–17) | 6 minare, Hipodrom'un kenarı | ●●● | — |
| 7 | **Yeni Cami** (1597–1665) | Eminönü kıyısının yüzü; yarım kalış ve 1660 yangını | ●●● | 1603–1660 yıkıntı hâli |
| 8 | **Ayasofya — minareli hâl** | Fetihten sonra cami; minareler ve Sinan payandaları | ●●● | 1481 öncesi → 1577 → 1847–49 |
| 9 | **Galata Kulesi** | Haliç'in karşı kıyısının simgesi | ●●● | külah 6 hâl |
| 10 | **Kız Kulesi** | Boğaz girişinin simgesi | ●●/●●● | 6 hâl |
| 11 | **Tersane-i Amire** (Kasımpaşa) | 1515'te 160 göz; kadırgalar (belge 12) | ●● | göz sayısı değişir |
| 12 | Kapalıçarşı (Cevahir Bedesteni 1460/61) | Kubbe denizi; ticaret | ●●● | yangınlar, 1894 depremi |
| 13 | Dolmabahçe Sarayı (1843–56) | Sarayın Boğaz'a taşınması | ●●● | Beşiktaş Sahil Sarayı'nın yerinde |
| 14 | **Galata Köprüsü'nün hâlleri** | 1845, 1863, 1875, 1912, 1994 | ●●● | 5 hâl |
| 15 | Şehzade / Mihrimah / Bayezid (kit tekrarıyla) | Siluetin geri kalanı | ●●● | — |

#### İstanbul (1923–): 8–10 yapı

| Yapı | Neden | Not |
|---|---|---|
| Taksim Cumhuriyet Anıtı (Pietro Canonica, 8 Ağustos 1928) | Cumhuriyetin ilk büyük anıtı | Heykeller ölçekte görünmez; kütle + “yer kartı” |
| Boğaziçi Köprüsü (1973; 1.560 m, kule 165 m) | Kıtaları bağlar | Asma köprü kodla kolay |
| Fatih Sultan Mehmet Köprüsü (1988; 1.510 m, kule 105 m) | ikinci köprü | aynı kit |
| Yavuz Sultan Selim Köprüsü (2016; 2.164 m, kule 322 m) | harita kapsamı dışında kalabilir | aynı kit |
| Atatürk Kültür Merkezi (1969; 1970 yangını; 2018 yıkım; 2021 yeni bina) | Taksim'in yüzü, dönüşüm öyküsü | 3 hâl |
| Galata Köprüsü (1994; 490 m, 42 m genişlik, baskül) | 1912 köprüsünün 1992 yangını | köprü kiti |
| Haydarpaşa Garı (1908) | Anadolu kapısı | kütle |
| Bugünkü kent dokusu | OSM / İBB verisi | belge 05 |

### 2. Ölçülü çizim ve plan kaynakları

#### 2a. Kamu malı ve indirilebilir (en değerli bulgu)

Bunların hepsi 19. yy ya da öncesi, ya da yazarı 70 yılı aşkın süre önce ölmüş. **Plan ve kesitlerden
ölçü almak her durumda serbest;** çizimi sayfada göstermek için kamu malı olmak gerekir.

| Kaynak | Yıl | İçerik (3B için) | Nerede | Lisans / durum (20 Ara 2026) |
|---|---|---|---|---|
| **Salzenberg, *Alt-christliche Baudenkmale von Constantinopel*** | 1854 | Ayasofya ve diğer Bizans kiliselerinin **ölçülü plan, kesit, cephe** levhaları (39 levha + harita) | Heidelberg UB `salzenberg1854`; Columbia levha taramaları | Eser kamu malı; Heidelberg dijital kopyasının lisansı bu oturumda okunamadı (bot duvarı) — **doğrulanmadı** |
| **Fossati, *Aya Sofia, Constantinople*** | 1852 | 1847–49 onarımı sonrası Ayasofya görünümleri (litografi) | archive.org `fossati-aya-sofia-constantinople` | **Public Domain Mark** |
| **Lethaby & Swainson, *The Church of Sancta Sophia*** | 1894 | Ayasofya yapı çözümlemesi, çizimler | archive.org `churchsanctasop00swaigoog` | kamu malı (1894) |
| **Texier & Pullan, *Byzantine Architecture*** | 1864 | Bizans yapıları çizimleri | archive.org `ByzantineArchitectureIllustrated` | **Public Domain Mark** |
| **van Millingen, *Byzantine Constantinople: the Walls…*** | 1899 | Kara ve deniz surları, kapılar, kule planları | archive.org `bub_gb_OtRhtAWWC0IC` | **Public Domain Mark** |
| **van Millingen, *Byzantine Churches in Constantinople*** | 1912 | Kilise planları (Pantokrator, Kariye vb.) | archive.org `byzantinechurche014623mbp` | kamu malı |
| **Gurlitt, *Die Baukunst Konstantinopels*** | 1907–12 | Bizans ve Osmanlı yapılarının ölçülü levhaları (3 cilt, 2 levha cildi) | archive.org `gri_33125014992479` (Getty) | Gurlitt ö. 1938 → kamu malı |
| ***Architecture ottomane* (Usûl-i Mi'mârî-i Osmânî)** | 1873 | Osmanlı düzenleri, Süleymaniye planı vb. | MIT Dome (Aga Khan Visual Archive) | **“No known copyright restrictions”** (kayıt 1721.3/65926) |
| **Ebersolt, *Le Grand Palais de Constantinople*** | 1910 | Büyük Saray varsayımsal planı | archive.org | **Public Domain Mark** |
| **Labarte, *Le palais impérial de Constantinople*** | 1861 | Büyük Saray + Ayasofya çevresi canlandırması | archive.org `lepalaisimprial00labagoog` | kamu malı |
| **Forchheimer & Strzygowski, *Die byzantinischen Wasserbehälter*** | 1893 | Sarnıç planları (Yerebatan, Binbirdirek) | archive.org `byzantinischenwa00forc` | kamu malı |
| **Grelot, *Relation nouvelle d'un voyage de Constantinople*** | 1680 | **“Plans levez par l'auteur”**: Ayasofya'nın 17. yy minareli hâli, plan ve görünüşler | archive.org `gri_relationnouv00grel` | kamu malı |
| Gyllius (Gilles), *Antiquities of Constantinople* (İng. 1729) | 1561/1729 | 16. yy'da ayakta Bizans kalıntıları | archive.org | kamu malı |
| Demangel & Mamboury, *Le quartier des Manganes* | 1939 | Mangana bölgesi kazı planları | archive.org | Mamboury ö. 1953; Demangel'in ölüm yılı **doğrulanmadı** |

Not: MIT Dome'da aynı arşivden Gurlitt 1912 levhaları da “No known copyright restrictions” olarak işaretli;
ama aynı arşivdeki **Aga Khan Documentation Center** çizimleri (ör. Şehzade planı) “All rights reserved”.
Kayıt kayıt bakmak gerekir. Archnet'teki Süleymaniye CAD (DWG) planı Gülru Necipoğlu'na ait; hakları
sayfada okunamadı (**doğrulanmadı**).

#### 2b. Modern ölçülü çalışmalar (telifli; ölçü kaynağı, görsel kaynağı değil)

| Yapı | Kaynak | Ne verir |
|---|---|---|
| Ayasofya | Van Nice, *Saint Sophia… Architectural Survey* (1965–86; belge 03); **Mainstone, *Hagia Sophia: Architecture, Structure and Liturgy*** (Thames & Hudson 1988; kitap için özel hazırlanmış plan ve çizimler) | Kesin ölçü; 537 ve 562 kubbeleri arasındaki fark |
| Hipodrom | Akyürek, *The Hippodrome of Constantinople* (CUP 2021); Byzantium 1200 + J. Bardill (2008–10, Pera Müzesi sergisi) | Spina, kathisma, carceres canlandırması |
| Büyük Saray | **Calahorra Bartolomé, *The Great Palace*** (Cambridge Elements, 27 Ocak 2026): metin + arkeoloji + çizim → **3B sanal canlandırma** | En yeni akademik canlandırma; model indirilemiyor |
| Kara surları | Meyer-Plath & Schneider 1943; Asutay-Effenberger 2007 (belge 03) | Kule kule numaralı ölçüler |
| Sinan camileri | Kuran, *Sinan: The Grand Old Master* (1987); Necipoğlu, *The Age of Sinan* (2005); Kuban | Planlar, kesitler (içerik bu oturumda doğrulanmadı) |
| Fatih dönemi | E. H. Ayverdi, *Osmanlı Mi'mârîsinde Fâtih Devri* | Fatih Camii ilk hâli restitüsyonu, Rumeli Hisarı (içerik **doğrulanmadı**) |
| Topkapı | **Eldem & Akozan, *Topkapı Sarayı: Bir Mimari Araştırma*** (1982); Eldem arşivi SALT Araştırma'da | Rölöve ve araştırma raporları |
| Tümü | Müller-Wiener, *Bildlexikon* (1977) | Aynı ölçekte yapı planları (belge 03) |

#### 2c. Lazer tarama ve fotogrametri (akademik; veri açık değil)

| Yapı | Çalışma | Yöntem | Veri |
|---|---|---|---|
| Ayasofya yeraltı yapıları | Diker & Esmer 2021 (*Preservation, Digital Technology & Culture*); İTÜ + müze müdürlüğü, Haziran–Temmuz 2020 | Faro Focus 150S; üst yapı için Calabria Üniversitesi nokta bulutuyla birleştirme | Kamuya açık değil |
| Süleymaniye | Kuçak, Mete, Dervişoğlu, Alkan, Yanalak (İTÜ), ISPRS Archives XLVIII-M-6-2025 | Leica P40 + Cyclone Register 360 | Kamuya açık değil |
| Rumeli Hisarı | ISPRS Archives XLII-2-W9, 2019: **BİMTAŞ** (İBB şirketi) Rumeli Hisarı sanal 3B modelini **Unity**'ye aktarmış, kent modeli ve araziyle birleştirmiş | Nokta bulutu + doku | İBB'de; kamuya açık değil (**iş birliği adayı**) |
| Kara surları (T61 zindanları) | Bayram vd., ISPRS Annals II-5-W3, 2015 | TLS (Faro Focus 3D) ↔ fotogrametri karşılaştırması | Açık değil |
| Konstantin forumu (kemer, tapınak, stoa) | Floransa Üniversitesi DIDA (Verdiani, Ricci, Pasquali), Sketchfab 2018 | Sanal canlandırma (264 bin–4,2 milyon üçgen) | Görüntülenebilir, **indirilemez**, lisans yok |

### 3. Mevcut 3B modeller

#### 3a. Sketchfab taraması (yöntem ve sonuç)

Sketchfab'ın resmî **Data API v3** arama uç noktası (`/v3/search?type=models&downloadable=true&q=…`)
her model için **lisans, üçgen sayısı, glb boyutu, doku sayısı ve en büyük doku çözünürlüğü** döndürüyor
(hesap gerekmiyor; indirme için gerekiyor). 32 yapı kümesi, ~130 terim (İngilizce + Türkçe), indirilebilir ve
beğeniye göre iki geçiş. Sonuç: **728 tekil model; 354'ü indirilebilir** (238 CC BY, 49 CC BY-NC, 40 CC BY-NC-SA,
9 “Free Standard”, 8 CC BY-NC-ND, 6 CC0, 4 CC BY-SA). Çoğu alakasız (sütun başlıkları, mezar taşları,
eşyalar). İstanbul simge yapısı olup **işe yarar** olanlar aşağıda. Ham veri ve betik:
`/tmp/claude-0/s/154294549642/scratchpad/arastirma/a08/data/sketchfab_all.json`, `…/a08/scripts/sf.py`.

Sketchfab lisans süzgeci için URL kalıbı: `https://sketchfab.com/search?type=models&features=downloadable&licenses=322a749bcfa841b29dff1e8a1bb74b0b&q=istanbul`
(CC BY kimliği; CC0: `7c23a1ba438d4306920229c12afcb5f9`; API'nin `/v3/licenses` listesinden).

| Model (Sketchfab) | Yazar | Lisans | Üçgen | glb | Doku | Durum / web'e uygunluk | Değerlendirme |
|---|---|---|---|---|---|---|---|
| **Hagia Sophia (Ayasofya-i Kebir Camii)** `04b270ff…` (2026-11-03) | mikaillbayramm18 | **CC BY** | 440 bin | 76,3 MB | 18 doku, 1K | Açıklamaya göre **yayımlanmış plan ve kesitlerden 1:1 ölçekte**; 40 pencereli kasnak, 40 kurşun kaburga, yarım kubbeler, eksedralar, nartheksler, 4 minare, Sinan payandaları, türbeler, şadırvan. İç mekân yok | **En iyi aday (Osmanlı hâli).** Web için ~%90 seyreltme + KTX2 gerekir. Aynı yazarın Galata modelinin açıklaması CC BY ile **çelişen** “ticari kullanım izne bağlı” şartı yazıyor → kullanmadan önce yazara yazılı teyit |
| Hagia Sophia without minarets `2acd8f29…` | tijmen_h | CC BY | 246 bin | 17,4 MB | 2, 1K | Minaresiz (Bizans) hâl; yazar “özensiz sürüm” diyor, kubbeler mavi, oranlar zayıf | Yalnız uzak plan / yer tutucu |
| Constantinople XI century `7ace12b1…` | pawelsmok | CC BY | 16 bin | 1,0 MB | 1, 256 px | Oyuncak görünümlü sur + Ayasofya | Yaramaz |
| Walls of Constantinople `46cbb6f1…` | tijmen_h | CC BY | 4 bin | 1,5 MB | 2, 1K | Kaba blok | Yaramaz; kod daha iyi |
| **Maiden's Tower** `37f24564…` (2015, 292 beğeni) | erbaycelik | **CC BY** | 63 bin | 8,6 MB | 2, 1K | Stilize diorama (deniz, gemiler) | **Maket estetiğine (A) yakın**; bugünkü hâl |
| Maidens Tower Lowpoly `62bff0a6…` | kangal9990 | CC BY | 84 bin | 3,9 MB | 0 | Düşük çokgen | Yedek |
| **Rumeli Hisarı** `3f19f7cb…` (2022) | sanatsanatistanbul | **CC BY** | 1,33 milyon | 158 MB | 2, 4K | Fotogrametri (ön izleme açılmadı) | **Tarama yolu adayı**: seyreltip arazi üstüne oturtmak; bugünkü (1955–58 onarımı sonrası) hâl |
| Rumelihisarı, Bosporus `1d661356…` | thx-1 | CC BY-**NC** | 19 bin | 10,4 MB | 1, 4K | Fotogrametri | NC: ticari olmayan sitemiz için hukuken mümkün, ama belge 17'deki NC riskine bak |
| Galata Tower `0efdcfea…` | byrokestudios | CC BY | **11,8 milyon** | 488 MB | 17, 2K | Ağır | Web'e uygun değil; seyreltme şart |
| İstanbul Galata Tower model `4778557d…` | ramias199682 | CC BY | 47 bin | 8,3 MB | 3, 4K | Orta | Bugünkü konik külah |
| Galata Kulesi `80590fdc…` | bar0nline | CC BY | 10 bin | 0,5 MB | 0 | Basit | Kod eşdeğeri daha esnek |
| Color Splash Galata Tower (diorama) `2a8bc32d…` | greattug | CC BY-SA | 5,5 bin | 55 MB (doku) | 2, 8K | Stilize | SA: türev de SA olmalı |
| Serpent Column `f05d7341…` | OzlemCandir | CC BY | 1,2 bin | 9,3 MB | 3, 2K | **Yanlış**: sütuna dolanan tek yılan; gerçek eser üç yılanın gövdesinin örgüsü | Yaramaz (uyarı örneği) |
| Medusa Pillar (Yerebatan) `8aa71899…` | murtiyoso.arnadi | CC BY | 364 bin | 18,9 MB | 1, 4K | Akademik fotogrametri | “Yer kartı” için (B) |
| Fragment 2/3, Arch of Theodosius `fb0649d7…`, `9461152b…` | drumlab | CC BY | 276–325 bin | 28–44 MB | 8K | Tarama | Kart; forum kemerinin malzeme kaynağı |
| Roman Bas-reliefs, Obelisk of Theodosius `dc1fb4b5…` | adrianocanotto | CC BY | 94 bin | 102 MB | 8K | Kaide kabartmaları | Kart |
| Edirne Selimiye fotogrametri `d5c9ca16…` | koruma_as | CC BY | 823 bin | 29 MB | — | Sinan şaheseri (İstanbul dışı) | Kit için **oran referansı** |
| Eyüp Sultan Camii `2f3e7a31…` | koruma_as | CC BY-NC | 800 bin | 32 MB | 2K | Fotogrametri | NC |
| Hagia Sophia / Blue Mosque (night lit) `c3ee6981…`, `8373fe43…` (2026-10) | Dimitera | CC BY | 35–45 bin | 5,8 MB | 3, 1K | **Meshy ile üretilmiş** (yazarın beyanı), bir tarayıcı şehir oyunu için | YZ kalitesinin örneği: siluet var, ayrıntı uydurma |
| Hagia Sophia Cathedral at Constantinople `25335d3e…` | Joseph.mi.Altfeld | CC BY | 1,2 milyon | 35 MB | — | **Meshy** çıktısı | Aynı |
| **Ottoman Mosque Kit – Semi-Dome Mosque** `9af1a809…` (2026-11-18) | turk-ccc | (görüntüleme; indirilemez) | 111 bin | — | 512 px | **29 modüler parça, 1,5 m ızgara, gerçek ölçek**; küresel pandantifli 12 m kubbe, iki yarım kubbe (Süleymaniye şeması), ağırlık kuleleri, ablak kemerli revak, mukarnaslı şerefeli 57 m minareler; tam kit (FBX/glTF/Blender, 3 LOD, 4K PBR) CGTrader'da | **Yeni keşif.** Bizim kit fikrinin ticari, sanatçı elinden çıkmış hâli. Fiyat ve lisans **doğrulanmadı** (CGTrader sayfası bu ortamdan açılmadı, arama motoru listelemiyor) |
| Hagia Sophia 537 AD `6f5fbbe0…` | science2see | — (indirilemez) | 3,1 milyon | — | — | World History Encyclopedia'daki canlandırma; yapımcı “bir miktar sanatsal serbestlik” diyor | Referans; belge 03'teki uyarı |
| Arc de Triomphe / Temple, Constantine's Forum `052aaa68…`, `b3f9675a…` | g.verdiani_DIDA | lisans yok | 265 bin / 4,2 milyon | — | — | Akademik canlandırma, yüksek kalite | **İzin istenebilir** (Floransa Ü.) |
| petaaerial: Ayasofya, Süleymaniye, Fatih, Çamlıca (drone fotogrametri) | petaaerial | Standard (eski mağaza) | 0,85–2,6 milyon | 50–257 MB | 4–8K | Sketchfab mağazası kapandığı için API'deki fiyat (ör. Ayasofya 10.000 = 100 $) artık satın alınamıyor | Fab'a taşındıysa oradan; **doğrulanmadı** |

Kalite özeti (ön izleme görüntülerine baktım): Ayasofya (mikaillbayramm18) ve Ottoman Mosque Kit ciddi
işler; Kız Kulesi (erbaycelik) güzel bir stilize maket; geri kalanların çoğu oyuncak ya da hatalı.

#### 3b. Pazar yerleri (satın alma)

| Yer | Örnek | Fiyat (arama sonucu, 20 Ara 2026) | Lisans | Bize |
|---|---|---|---|---|
| TurboSquid | Hagia Sophia #1795306 (LOD'lu, “sadeleştirilmiş ama oranlı”) | 45 $ | **Editorial Uses Only** | Editoryal: haber/eğitim bağlamı; reklam yok; **modeli tasvir ettiği şeyi içermez hâle getirecek değişiklik yok**, ticari lisansa yükseltilemez |
| TurboSquid | Hagia Sophia Low Poly #840318 | 159 $ | Editorial | aynı |
| CGTrader | Hagia Sophia (Hrfoongraphic), ~266 bin çokgen | 299 $ | Royalty Free | Pahalı; ölçü doğruluğu bilinmiyor |
| CGTrader | düşük çokgen Ayasofya (15 bin çokgen) | 10,99 $ | — | hangi ilan olduğu kesin değil, **doğrulanmadı** |
| CGTrader / Free3D | Galata Tower ilanları | 16–499 $ (editorial ve RF karışık) | karışık | Kodla 1 saatte kurulabilen bir yapıya para vermeye gerek yok |
| CGTrader | Molla Zeyrek / Pantokrator ilanı | **doğrulanmadı** | — | Nadir Bizans kilisesi modeli; bakılmalı |
| Fab | Islamic Architecture Mega Pack (45 parça, kitbash) | **doğrulanmadı** | Fab Standard | Selçuklu/Osmanlı/Mağrip karışık; İstanbul'a özgü değil |
| Superhive (Blender Market) | **Mosque & Minaret Generator** (Blender): 7 kubbe profili, merkezi/üçlü/ızgara düzen, **Osmanlı yarım kubbeleri, eksedralar, ağırlık kuleleri**; 8 minare gövdesi, 9 minare başlığı | **doğrulanmadı** (site bu ortamı engelledi) | çıktı lisansı **doğrulanmadı** | Blender'da üretip glTF'e dökmek için en olgun hazır araç |
| GitHub | **IRCSS/Procedural-Islamic-Dome-Generator** (Geometry Nodes, MIT) | ücretsiz | MIT | Yezd Cuma Camii kubbesi (İran tipi) — Osmanlı değil; kubbe dokusu/kaburga tekniği için örnek |

**Lisans tuzağı (önemli):** Sketchfab mağazası kapandı; ücretli ve CC BY modeller Fab'a taşınabildi, Editorial
lisanslılar taşınamadı. Fab Standard lisansı, içeriğin “tek başına üçüncü kişilere dağıtılmasını” yalnız
iş birliği yapanlara özel/üçüncü taraf depo ile izin veriyor; kaynak kodunu kamuya açan GitHub projelerinde
varlığın kaynak hâlde bulunmasını forumdaki geliştiriciler de yasak okuyor (Epic'in resmî yorumu değil).
Bizim repo herkese açık → **satın alınan hiçbir model repoya girmez.** Sketchfab'ın “Free Standard”
lisansı (`free-st`) da aynı Standard kısıtlarını taşıyor.

#### 3c. Açık depolar ve müzeler

| Depo | Sonuç (20 Ara 2026) |
|---|---|
| CyArk / OpenHeritage3D (534 veri seti) | Türkiye'den yalnız **Çatalhöyük** (2012–17); İstanbul yok |
| Europeana (3D türü, API) | “istanbul” 2, “constantinople” 1, “hagia sophia” 0 sonuç; hiçbiri İstanbul anıtı değil |
| Smithsonian Open Access (3D, API) | “istanbul”, “constantinople”, “ottoman” → 0 |
| Google Arts & Culture | Galata Kulesi hikâyesi (KTB) var; 3B model bulunmadı (**ayrıntılı bakılmadı**) |
| Columbia “Istanbul Documentation Project” (MCID) | Fotoğraf kayıtları; site bu ortamdan açılmadı |

### 4. Kodla parametrik kurmak: parça kitaplığı ve zorluk

#### 4a. Tekrar kullanılabilir parçalar

| Parça | Parametreler | Kullanıldığı yapılar | three.js karşılığı |
|---|---|---|---|
| Kubbe | çap, yükselti/çap oranı (Ayasofya basık, Osmanlı yarım küre), kasnak yüksekliği, pencere sayısı, kaburga | tüm cami ve kiliseler | `LatheGeometry` (profil eğrisi) |
| Yarım kubbe | çap, yön, yükselti | Ayasofya, Fatih (1, 4), Süleymaniye (2), Sultanahmet/Yeni Cami (4) | `LatheGeometry` (phiLength = π) |
| Eksedra | yarım kubbenin iki yanında küçük yarım kubbe | Ayasofya, Süleymaniye, Sultanahmet | aynı |
| Kasnak payandası / pencere | sayı (Ayasofya 40) | Ayasofya | örneklenmiş kutu (`InstancedMesh`) |
| Ağırlık kulesi | köşe sayısı, kubbecik | Sinan camileri | prizma + kubbe |
| **Minare** | boy, çap, gövde kenar sayısı, şerefe sayısı (Süleymaniye 3-3-2-2 = 10), kaide, kurşun külah | tüm camiler, Ayasofya (4) | silindir + halka + koni |
| Son cemaat yeri | kubbe sayısı (5) | camiler | kutu + kubbe |
| Revaklı avlu | kenar başına kubbe sayısı, şadırvan | büyük camiler | örneklenmiş kubbe |
| Sur perdesi | uzunluk, yükseklik, kalınlık; mazgal dişi | kara ve deniz surları, Hisarlar, Yedikule | kutu + örneklenmiş diş |
| Sur kulesi | tip: kare / altıgen / sekizgen / beşgen / yuvarlak; boy | kara surları (96 kule: çoğu kare, birkaç sekizgen, 3 altıgen, 1 beşgen), Rumeli Hisarı (3 büyük + 13 küçük) | prizma |
| Hendek + skarp duvarı | genişlik, derinlik | kara surları | kutu / arazi oyma |
| Haç-kubbe kilise | kubbe çapı, kasnak, kollar (beşik tonoz), apsis | Pantokrator, Kariye, Havariyun (5 kubbe) | kutu + yarım silindir + kubbe |
| Bazilika | uzunluk, galeri | Aya İrini, Byzantion tapınağı (değişik) | kutu + çatı |
| Anıt sütun | tambur sayısı, çap, kaide, tepe (heykel/haç) | Çemberlitaş, Arkadius, Theodosius, Gotlar | silindir dizisi |
| Dikilitaş | boy, piramidyon, kaide | Hipodrom | kesik piramit |
| Kemer dizisi | açıklık, kat sayısı | Bozdoğan (2 katlı), Tersane gözleri | kutu − kemer (ya da doku) |
| Köprü | duba sayısı/uzunluk/genişlik; asma köprü kablosu (zincir eğrisi) | Galata 1845–1994, Boğaz köprüleri | örneklenmiş duba; `TubeGeometry` |
| Çatı/kubbe denizi | ızgara boyutu | Kapalıçarşı, hanlar, Tersane | `InstancedMesh` |

#### 4b. Yapı yapı zorluk (1 kolay – 5 çok zor) ve tahmini emek (bizim tahminimiz)

| Yapı | Zorluk | Neden | Kitten sonra ek emek |
|---|---|---|---|
| Galata Kulesi (tüm hâller) | 1 | silindir + külah; yalnız oranlar | 1–2 saat |
| Kız Kulesi (hâller) | 2 | küçük kütleler, ada, fener | 3–4 saat |
| Dikilitaş, Örme Sütun, Çemberlitaş, Milion | 1 | ilkel biçimler | 2 saat (hepsi) |
| Yılanlı Sütun | 2 | üç gövdeli burgu: `TubeGeometry` sarmalı | 1–2 saat |
| Bozdoğan Kemeri | 2 | kemer dizisi, arazi kotuna oturtma | 3 saat |
| **Kara surları (5,7 km)** | 2–3 | kit kolay; **arazi üstüne oturtma ve kule kule veri** (belge 03 numaraları) emek ister | 1–2 gün |
| Deniz surları | 2 | aynı kit, kıyı çizgisini izler | 4–6 saat |
| Rumeli / Anadolu Hisarı, Yedikule | 3 | eğimli arazide çok kule; Rumeli'de taramadan yararlanılabilir | her biri 3–6 saat |
| Süleymaniye, Sultanahmet, Yeni Cami, Şehzade, Mihrimah, Bayezid | 2–3 | kit hazırsa oran ayarı; Yeni Cami'nin “piramit” kütle sırası, Sultanahmet'in 4 yarım kubbesi | her biri 2–4 saat |
| Fatih Camii ilk hâli / 1771 hâli | 3 | ilk hâl varsayım (tek yarım kubbe, 26 m kubbe, 2 minare); temsilî etiket | 3–4 saat |
| **Ayasofya** (8 hâl) | 4 | basık kubbe + 40 pencere; payanda kütleleri; hâl farkları (kubbe yüksekliği, minareler, payandalar, türbeler) | 1–2 gün |
| Pantokrator, Kariye, Aya İrini | 2–3 | haç-kubbe kiti; Pantokrator 3 kilise yan yana | 2–3 saat |
| Havariyun | 3 | ölçü yok; San Marco benzeri 5 kubbe (benzer, kopya değil) | 2 saat + etiket |
| Hipodrom | 3 | U biçimli tribün (profil çekme), spina, kathisma (varsayım) | 4–6 saat |
| **Büyük Saray** | 4–5 | 16 ha, 6 teras; pavyonların çoğu bilinmiyor → **kütle + belirsizlik görselleştirmesi** (belge 16) | 1 gün (temsilî) |
| Blakherna | 3 | Tekfur Sarayı ayakta; saray kayıp | 3–4 saat |
| **Topkapı** | 4 | avlular, onlarca çatı, Adalet Kulesi, mutfak bacaları; plan Eldem–Akozan/Necipoğlu'dan | 1–2 gün (kütle) |
| Tersane-i Amire | 2 | tekrar eden gözler (160 → 123) | 3–4 saat |
| Kapalıçarşı | 2 | kubbe denizi örnekleme; sokak ızgarası plandan | 4 saat |
| **Dolmabahçe** | 4–5 | cephe süslemesi kodla verimsiz → kütle + cephe dokusu/impostor | 1 gün (kütle) |
| Galata Köprüsü (5 hâl) | 1–2 | duba + tabliye | 3–4 saat (hepsi) |
| Boğaz köprüleri (3) | 2 | asma köprü kiti | 3 saat |
| Cumhuriyet Anıtı | 3 | heykel kodla yapılmaz → kütle + yer kartında fotoğraf | 2 saat |
| AKM (3 hâl) | 2 | modern kütle | 2–3 saat |

**Kit tabanı** (yukarıdaki parçalar, dönem malzemeleri, LOD, hâl anahtarı veri yapısı): **3–5 iş günü**.
Toplam (kit + ~45 yapı, dört dönem): **~15–20 iş günü** (tahmin; deneyimli bir kişi, tek ses).

#### 4c. Deneyden çıkan dersler (bkz. Denemeler)

- **Geometri ucuz, kimlik pahalı.** Genel cami kitimle Süleymaniye ve Sultanahmet ilk denemede “cami” gibi
  okundu; ama Ayasofya'nın kendine özgü basık kubbe + yüksek yarım kubbe + dev payanda kütlesi, genel kitle
  doğru çıkmadı. Ayasofya, Topkapı ve Yeni Cami gibi **kütle sırası özgün** yapılar plan/kesitten ayrı
  ayarlanmalı.
- **İki teknik tuzak:** (1) `LatheGeometry`'ye verilen profil noktalarının sırası normal yönünü belirliyor;
  ters sırada kubbe içten görünüyor (deneyde başıma geldi). (2) Yarım kubbenin `phiStart` açısı ters olunca
  yarım kubbe ana kubbenin içine dönüyor. Kitte birim testle (ör. ışık yönünden normal kontrolü) korunmalı.
- **Mazgal dişleri üçgen bütçesini yer:** 500 m surda dişler 428 → 5.444 üçgen (13 kat). Telefonda dişler
  `InstancedMesh` ya da normal haritası/doku olmalı; uzaktan kesik düz çizgi yeter.
- **Tarayıcıda üretmek hızlı:** 20 cami 93 ms, 5,7 km sur 98 ms (Node, bu makinede). Yani parçaları sunucuda
  önceden glb'ye dökmek şart değil; **kod (birkaç KB) + parametre tablosu (JSON)** gönderip tarayıcıda
  üretmek mümkün. Ama ana iş parçacığını kilitlememek için Web Worker'da (belge 14).

### 5. Dönemle değişen hâller (zaman çizelgeleri)

Kanıtlı hâlleri “hâl anahtarı” olarak tutmayı öneriyorum: her yapı için `[{ yil: 537, parametreler: {...},
kanit: '●●●', kaynak: '...' }, …]`. Dönem kaydırıcısı (belge 15) bu tablodan okur.

| Yapı | Hâller (yıl → değişiklik) | Kaynak |
|---|---|---|
| **Ayasofya** | 537 ilk kubbe (daha basık) → **558** kubbe çöker → **562** daha yüksek kubbe, yeniden adanış → **989** depremi batı kemerini yıkar, Trdat onarır → 1204–61 Latin dönemi (yağma) → **1346** kısmi çöküş, onarım → 1453 cami; **1481'den önce** güneybatıda küçük minare (Fatih), Bayezid II kuzeydoğuda ikinci minare → 1509 depremi → 16. yy ortası doğu/batı köşede iki minare → **Selim II döneminde (1566–74) Sinan** güçlendirir, batıya iki büyük minare; 1576–77 Selim II türbesi → 1847–49 Fossati onarımı (minareler eşitlenir) → 1935 müze → 2020 cami. Toplam 24 payanda farklı dönemlerden | Wikipedia *Hagia Sophia*; Mainstone 1988; Fossati 1852 |
| **Galata Kulesi** | **1348** Ceneviz “Christea Turris” → 1509 depremi, 1510 onarım → **1794** yangını: kısaltılır, tepe kahvehane → **1831** yangını, 1832 yeni tasarım (konik külah) → **1875** fırtınada çatı yıkılır, yerine iki katlı ahşap yangın gözetleme odası → **1965–67** restorasyon, 1832–76 biçimini andıran külah (betonarme), 28 Eylül 1967 açılış → 2023 çatı onarımı | Wikipedia *Galata Tower*; Habertürk 2023; Google Arts & Culture (KTB) hikâyesi 1832–1876 tarihini farklı veriyor |
| **Kız Kulesi** | 12. yy (Wikipedia: 1110, Aleksios Komnenos; resmî site: Manuel I Komnenos) ahşap kule + taş duvar → 1509 depremi, yıkım ve yeniden yapım → **1721** yanar; Damat İbrahim Paşa fener olarak yeniden yaptırır → **1763** taştan yeniden → 1829 karantina → **1832** Mahmud II onarımı (kitabe) → 1857 fener (yeni fener **doğrulanmadı**) → 1998 restorasyon → 2021 yeni restorasyon (açılış tarihi **doğrulanmadı**) | Wikipedia *Maiden's Tower*; kizkulesi.gov.tr |
| **Galata Köprüsü** | **1845** ilk köprü (Cisr-i Cedid, ahşap dubalı) → **1863** ikinci ahşap köprü (Ethem Pertev Paşa) → **1875** demir dubalı, 480 m × 14 m, 24 duba (G. Wells) → **1912** Hüttenwerk Oberhausen AG, 466 m × 25 m, iki katlı yüzer köprü → **1992** yangın, Balat–Hasköy'e çekilir → **1994** STFA, 490 m × 42 m, baskül | Wikipedia *Galata Bridge* |
| **Fatih Camii / Havariyun** | 4. yy Havariyun (haç planlı) → 6. yy Justinianus: 5 kubbeli haç plan → 1204 yağma → **1461–62** yıkım → **1463–70** Fatih Camii: merkezî kubbe + kıble yönünde aynı çapta **tek yarım kubbe** → **1766** depremi: kubbe çöker → **1767–71** Mehmed Tahir Ağa: 26 m kubbe + **dört yarım kubbe**, aynı temeller üstünde | Wikipedia *Church of the Holy Apostles*, *Fatih Mosque* |
| **Yeni Cami** | **1597** temel (Safiye Sultan) → 1603 terk, giderek yıkıntı → **1660** büyük yangında ağır hasar → **1660–65** Turhan Sultan tamamlatır (36 m kubbe, 17,5 m çap, 4 yarım kubbe, 66 kubbe ve yarım kubbe) | Wikipedia *New Mosque* |
| **Süleymaniye** | 1550–57 → **1660** yangını, IV. Mehmed onarımı → **1766** depreminde kubbenin bir kısmı çöker → I. Dünya Savaşı'nda avluda cephane yangını → 1956 tam onarım, 1961–67 iç onarım | Wikipedia *Süleymaniye Mosque* |
| **Topkapı** | 1459 başlangıç → 1509 depremi sonrası büyük onarım → **1574** mutfak yangını, Sinan yeniden yapar → **1665** Harem yangını → 1856 saray Dolmabahçe'ye taşınır | Wikipedia *Topkapı Palace* |
| **Tersane-i Amire** | 1454 → **1515**: 160 göz (Gelibolu'yu geçer) → 1526 Piri Reis haritası: Azapkapı–Hasköy arası kesintisiz göz dizisi → 1546–49 Sokollu: her gözün arkasına kurşun düz çatılı taş depo → **1557: 123 göz** → 1571 İnebahtı sonrası yenileme, 8 yeni göz | Wikipedia *Imperial Arsenal* (Bostan 2015'e dayanır) |
| **Kapalıçarşı** | 1460/61 Cevahir (İç) Bedesteni → Sandal Bedesteni (Fatih) → yangınlar (çok sayıda; tarih listesi bu oturumda tek tek doğrulanmadı) → 1894 depremi (Sahaflar taşınır) | Wikipedia *Grand Bazaar* |
| **Konstantin sütunu** | 330 dikilir, ~50 m (sütun 37–40 m + heykel) → tepe heykeli kaybolur (1106 fırtınası yaygın anlatı, **doğrulanmadı**) → 1515 demir çemberler (“Çemberlitaş”) | Wikipedia *Column of Constantine* |
| **Kara surları** | 324–337 Konstantin suru → 413 Theodosius II → 447 depremi, 57 kule yıkılır, hızla onarım + dış sur ve hendek → Bizans ve Osmanlı onarımları (bugün ayakta kulelerin çoğu sonradan yeniden yapılmış) → 1453 | Wikipedia *Walls of Constantinople* |
| **Rumeli Hisarı** | 15 Nisan 1452 başlangıç (Halil, Zağanos, Saruca paşa kuleleri) → 1953'te içindeki sakinler taşınır → 16 Mayıs 1955 – 29 Mayıs 1958 kapsamlı restorasyon | Wikipedia *Rumelihisarı*; belge 04 |
| **Anadolu Hisarı** | 1393–94 Bayezid I: 25 m kare ana kule → Mehmed II: 2 m kalın duvar + 3 gözetleme kulesi | Wikipedia *Anadoluhisarı* |
| **Hipodrom / Atmeydanı** | 203 Severus → 330 Konstantin (~450×130 m) → Theodosius dikilitaşı 390 → 1204 heykeller yağmalanır → Osmanlı'da tribünler sökülür → 1609–17 Sultanahmet kenarına | Wikipedia *Hippodrome*; belge 03 |
| **AKM** | 1956'da H. Tabanlıoğlu ile inşaat sürer → 12 Nisan 1969 açılış → 1970 yangın → 2008 kapanış → 2018 yıkım → 29 Ekim 2021 yeni bina (M. Tabanlıoğlu) | Wikipedia *Atatürk Cultural Center* |

## Yapı kitaplığı önerisi

Yol kodları: **K** kodla parametrik · **M** mevcut CC BY/CC0 modelden uyarlama · **T** tarama (mevcut ya da
iş birliği) · **Y** yapay zekâ (belge 09) · **S** sanatçı/satın alma. Kanıt etiketi belge 16'ya göre:
**belgeli / tahmin / temsilî**.

| Yapı | A (yaşayan maket) | B (gerçekçi, yakın plan) | Etiket | Not |
|---|---|---|---|---|
| Ayasofya (8 hâl) | **K** (özel parametre) | **M** mikaillbayramm18 (Osmanlı hâli) seyreltilip; Bizans hâlleri için minare/payanda/türbe çıkarılır; ya da **S** | belgeli (537 kubbesi tahmin) | Yazara lisans teyidi |
| Aya İrini | K | K + doku | belgeli | |
| Havariyun | K (5 kubbe) | S (danışmanlı) | **temsilî** | |
| Büyük Saray | K (kütle) | S + Calahorra 2026'ya danışma | **temsilî** | belirsizlik görselleştirmesi |
| Hipodrom + anıtlar | K | K + **M** tarama kartları (dikilitaş kabartması, CC BY) | tahmin (tribün), belgeli (anıtlar) | Yılanlı Sütun modeli kodla (mevcut CC BY hatalı) |
| Konstantin forumu/sütunu | K | DIDA modeli için izin; yoksa S | tahmin | |
| Theodosius forumu | K | M kemer parçaları (CC BY) kartta | tahmin | |
| Milion | K | K | tahmin | |
| Kara surları | **K** (en iyi getiri) | K + taş dokusu (Poly Haven CC0) | belgeli | kule kule veri belge 03 |
| Deniz surları | K | K | belgeli/tahmin | |
| Blakherna | K | K | tahmin | |
| Pantokrator, Kariye | K | K + doku | belgeli | |
| Bozdoğan, Yerebatan | K | M (Medusa taraması kartta) | belgeli | |
| Byzantion öğeleri | K | — | **temsilî** | |
| Rumeli Hisarı | K | **M/T** sanatsanatistanbul CC BY taraması (bugünkü hâl); İBB/BİMTAŞ modeli için iş birliği | belgeli | |
| Anadolu Hisarı, Yedikule | K | K | belgeli | |
| Topkapı | K (kütle) | S | belgeli (kütle) | |
| Fatih Camii ilk hâli | K | K | **tahmin** | |
| Süleymaniye, Sultanahmet, Yeni Cami, Şehzade, Mihrimah | **K** (cami kiti) | “Ottoman Mosque Kit” (turk-ccc) satın alma adayı — **ama** public repo yasağı; ya da S | belgeli | |
| Galata Kulesi (6 hâl) | K | K | belgeli | |
| Kız Kulesi (6 hâl) | K (ya da **M** erbaycelik bugünkü hâl) | K + doku | belgeli/tahmin (erken hâller) | |
| Tersane, Kapalıçarşı | K | K | belgeli (göz sayısı) | |
| Dolmabahçe | K (kütle) | S ya da cephe impostor'u | belgeli | |
| Galata Köprüsü (5 hâl), Boğaz köprüleri | K | K | belgeli | |
| Cumhuriyet Anıtı, AKM, Haydarpaşa | K | K + fotoğraf kartı | belgeli | |
| Uzak plan dolgu (adı anılmayan camiler, kiliseler) | K (kit rastgele değil, **listeden**) | — | temsilî | Y yalnız deneme (belge 09) |

### Kaba maliyet / emek tablosu

| Kalem | Emek (tahmin) | Para | Kaynak / not |
|---|---|---|---|
| Kit tabanı (parçalar, malzeme, LOD, hâl verisi, Worker'da üretim) | 3–5 iş günü | 0 | Deney: kit iskeleti < 1 gün |
| Bizans simge yapıları (15 + Byzantion 6) | 5–7 iş günü | 0 | Ayasofya, Büyük Saray, Hipodrom en uzunları |
| Osmanlı simge yapıları (15) | 5–6 iş günü | 0 | Topkapı, Dolmabahçe kütle düzeyinde |
| Cumhuriyet (8–10) | 1–2 iş günü | 0 | |
| Mevcut CC BY modellerin uyarlanması (3–4 model: seyreltme, KTX2, arazi oturtma) | her biri 2–4 saat | 0 | lisans teyidi şart |
| Doku (taş, kurşun, kiremit, tuğla) | 0,5 gün | 0 | Poly Haven / ambientCG CC0 |
| Ayasofya pazar modeli (B) | — | 45–299 $ | TurboSquid editoryal / CGTrader RF; **public repo yasağı** |
| “Ottoman Mosque Kit” (B) | — | **teklif / sayfa doğrulanmadı** | CGTrader |
| Blender “Mosque & Minaret Generator” (B, önceden üretim) | 1–2 gün öğrenme | **doğrulanmadı** | Superhive |
| Sanatçıya yakın plan model (B; ör. Ayasofya 537, Büyük Saray) | — | **teklif gerekir** | uzman danışmanlığıyla |
| Akademik iş birliği (DIDA Floransa, İTÜ, BİMTAŞ, Calahorra) | e-posta + bekleme | 0 (belki) | izin ve atıf |

## Bize uygunluk

**A — Yaşayan maket.** En büyük yarar burada. Simge yapıların hepsi ortak bir kitten, birkaç KB kod ve bir JSON
parametre tablosuyla üretilir; dönem kaydırıcısı hâl anahtarını değiştirir (Galata'nın külahı düşer, Fatih
Camii yıkılıp dört yarım kubbeyle yeniden doğar). Telefonda rahat sığar (1559 sahnesinin bütün simge yapıları
kabaca 100–200 bin üçgen). Yaramayan: kodla heykel, kabartma, mukarnas ve Dolmabahçe cephesi verimsiz; onlar
için “yer kartında” fotoğraf ya da tarama yeterli. Neden: tek elden çıkan kit, ayrı ayrı toplanmış modellerden
çok daha **tutarlı bir stil** verir (belge 13'teki “kostüm olmasın” ilkesi).

**B — Gerçekçi canlandırma.** Yarar: yakın plan için birkaç “kahraman” model (Ayasofya, Süleymaniye, Topkapı,
Büyük Saray). Yaramaz: satın alma yolu lisansla zor (public repo, editoryal değişiklik yasağı) ve dönem
hâllerini veremez; satın alınan model bugünkü hâli gösterir. Neden: B için en sağlam yol **kendi kitimizin
yüksek LOD'u + CC0 dokular + ön-render** (belge 11), yakın plan için ise **sanatçıyla sözleşme** (lisansı biz
belirleriz) ya da akademik iş birliği.

**C — Yapay zekâ sahneleri.** Simge yapılarda en zayıf yol. Bulduğum Meshy çıktıları siluette Ayasofya'ya
benziyor ama kubbe sayısı, pencere düzeni, payandalar uydurma; tarihî iddia taşıyan bir yapıda bu kabul
edilemez. Yarar: sokak düzeyi sahnede arka plan, “yorum” etiketiyle (belge 10, 09).

## Denemeler

### Deney 1 — Sketchfab programlı tarama
- **Ne:** Sketchfab Data API v3 ile 32 yapı kümesi, ~130 terim, iki geçiş (indirilebilir + beğeni sırası),
  ikinci turda sayfalama.
- **Sonuç:** 728 tekil model, 354 indirilebilir; lisans dağılımı yukarıda. İşe yarar aday tablosu §3a.
  Ön izleme kolajı: `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a08/thumbs/montage.jpg`.
- **Ders:** API, model indirmeden **üçgen, glb boyutu, doku çözünürlüğü ve lisansı** veriyor; ileride
  “aday model” taramasını otomatik yapmak için yeterli. İndirme hesap ve OAuth istiyor (bu gece yapılmadı).
- **Dosyalar:** `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a08/scripts/sf.py`, `…/scripts/sf2.py`,
  `…/data/sketchfab_all.json`, `…/data/sf2.txt`.

### Deney 2 — Parametrik simge yapı kiti (three.js r187, Node + başsız Chrome)
- **Ne:** `kit.mjs` (~150 satır): `dome`, `minaret`, `mosque` (0/1/2/4 yarım kubbe, eksedra, ağırlık kulesi,
  son cemaat yeri, revaklı avlu, 1/2/4/6 minare), `hagiaSophia` (Osmanlı/537), `landWall` (iç sur, dış sur,
  skarp, kare/altıgen/sekizgen kule, mazgal), `crossInSquare`, `galataTower` (konik / 1875 sonrası). Her yapı
  malzemeye göre birleştirildi, `@gltf-transform` ile `dedup + weld + quantize + meshopt` uygulanıp glb'ye
  yazıldı; Brotli boyutu ölçüldü.
- **Sonuç:**

| Yapı | Üçgen | glb (ham) | glb (meshopt) | Brotli |
|---|---|---|---|---|
| Süleymaniye (2 yarım kubbe, 4 minare, avlu) | 6.468 | 457 KB | 111 KB | **30 KB** |
| Sultanahmet (4 yarım kubbe, 6 minare) | 8.116 | 572 KB | 139 KB | 36 KB |
| Küçük cami (kubbe + 1 minare) | 2.260 | 161 KB | 44 KB | 16 KB |
| Ayasofya, Osmanlı hâli | 3.360 | 238 KB | 61 KB | 22 KB |
| Ayasofya, 537 (minaresiz) | 2.080 | 148 KB | 47 KB | 17 KB |
| Kara suru, 500 m, mazgallı | 5.444 | 384 KB | 68 KB | **3,3 KB** |
| Kara suru, 500 m, mazgalsız | 428 | 31 KB | 7 KB | 2,1 KB |
| Bizans haç-kubbe kilisesi | 404 | 31 KB | 11 KB | 4,2 KB |
| Galata Kulesi (konik / 1875) | 240 / 228 | 18 KB | 5,5 KB | 2 KB |

  Üretim süresi (Node): 20 cami 93 ms; 5,7 km kara suru (61.212 üçgen, mazgallı) 98 ms.
  Görüntüler: `deneyler/08-simge-kit/camiler.png` (camiler + Ayasofya),
  `deneyler/08-simge-kit/sur-kilise-galata.png` (sur, kilise, Galata). Kod: `deneyler/08-simge-kit/kit.mjs.txt`, ölçüm: `measure.mjs.txt`,
  çıktı glb'ler: `…/exp/out/`.
- **Değerlendirme:** Camiler ilk denemede tanınır; Ayasofya'nın kütle sırası genel kitle tutmadı (yarım kubbe
  fazla alçak ve iri) → özel ayar gerekir. İki hata (profil sırası → içten görünen kubbe; yarım kubbe açısı →
  içe dönük yarım kubbe) kitin birim testlerle korunması gerektiğini gösterdi. Mazgallar sur üçgeninin %92'si:
  telefonda örnekleme ya da doku.

## Açık kalanlar / doğrulanamayanlar

- “Ottoman Mosque Kit” (turk-ccc) CGTrader fiyatı ve lisansı; Superhive “Mosque & Minaret Generator” fiyatı ve
  çıktı lisansı; Fab “Islamic Architecture Mega Pack” fiyatı — siteler bu ortamı engelledi.
- mikaillbayramm18 modellerinde Sketchfab'daki CC BY etiketi ile açıklamadaki “ticari kullanım izne bağlı”
  şartı çelişiyor (Galata modelinde açık, Ayasofya'da yok). Yazara sorulmalı.
- Heidelberg UB'nin Salzenberg dijitalleştirmesinin lisansı (bot duvarı); Archnet Süleymaniye CAD planının
  hakları; MIT Dome'da her levhanın ayrı hak durumu.
- Kuran 1987, Ayverdi ve Eldem–Akozan kitaplarının hangi ölçülü çizimleri içerdiği (katalog kayıtları içerik
  vermiyor).
- Kız Kulesi'nin kurucusu (Aleksios mı Manuel mi), 1857 feneri ve 2021 restorasyonunun açılış tarihi.
- Galata Kulesi'nin 1348 Ceneviz hâlinin külahı: konik mi, düz mü? Kaynaklar 1832 öncesi biçimi açık vermiyor;
  1559 kipinde **tahmin** etiketi.
- Ayasofya minarelerinin tek tek boyları (bu oturumda doğrulanmadı); 537 kubbesinin tam yüksekliği
  (Mainstone'da, erişilemedi).
- Fatih Camii ilk hâlinin minare sayısı (Wikipedia bilgi kutusu bugünkü 2'yi veriyor; ilk hâl **doğrulanmadı**).
- Columbia MCID (Istanbul Documentation Project) ve TDV İslâm Ansiklopedisi bu ortamdan açılmadı.
- Sketchfab'dan model indirme ve gerçek seyreltme/sıkıştırma ölçümü (hesap gerektiği için yapılmadı): 76 MB'lık
  Ayasofya modelinin web'e kaç MB'a ineceği **ölçülmedi**.

## Kaynaklar

Erişim tarihi hepsi için **2026-12-20**.

**Kendi belgelerimiz**
1. `docs/tarih-3b/arastirma/03-kaynaklar-bizans.md` — Bizans atlasları, ölçülü çizimler, kanıt tabloları.
2. `docs/tarih-3b/arastirma/04-kaynaklar-osmanli.md` — Osmanlı haritaları, Süleymaniye lazer taraması notu, kanıt ölçeği.

**3B model depoları ve lisanslar**
3. Sketchfab Data API v3, arama — https://api.sketchfab.com/v3/search — üçgen/lisans/glb boyutu verisi (Deney 1).
4. Sketchfab Data API v3, lisanslar — https://api.sketchfab.com/v3/licenses — lisans kimlikleri, “Free Standard” tanımı.
5. Sketchfab blog, “Sketchfab Update: What You Need To Know Now That Fab's Live” — https://sketchfab.com/blogs/community/sketchfab-update-what-you-need-to-know-now-that-fabs-live/ — mağaza kapandı; CC ve Standard taşınır, Editorial taşınmaz.
6. Epic, Fab lisans ve fiyatlandırma belgesi — https://dev.epicgames.com/documentation/en-us/fab/licenses-and-pricing-in-fab — Standard lisans özeti.
7. Unreal forumu, “GitHub project distribution and (free) Fab Assets” — https://forums.unrealengine.com/t/github-project-distribution-and-free-fab-assets/2665655 — kamuya açık depoda varlık dağıtımı (kullanıcı yorumu).
8. TurboSquid lisansı — https://www.turbosquid.com/licensing — editoryal kullanım tanımı, değiştirme yasağı (arama özetinden; sayfa bu ortamdan açılmadı).
9. TurboSquid yardım, lisans sınırları — https://www.turbosquid.com/help/en/articles/14829413-what-are-the-limitations-and-upgrade-policies-for-3d-model-licenses-on-turbosquid — editoryal yükseltilemez.
10. TurboSquid, Hagia Sophia #1795306 — https://www.turbosquid.com/3d-models/hagia-sophia-3d-model-1795306 — 45 $, Editorial.
11. TurboSquid, Hagia Sophia Low Poly #840318 — https://www.turbosquid.com/3d-models/840318 — 159 $, Editorial.
12. CGTrader, Hagia Sophia — https://www.cgtrader.com/3d-models/exterior/historic-exterior/hagia-sophia — 299 $, Royalty Free (arama özeti).
13. CGTrader, Galata Tower ilanları — https://cgtrader.com/3d-models/exterior/historic/galata-tower-554f7b33-b677-4840-82a0-66b68c466fe1 — 16–499 $ aralığı (arama özeti, ilan ilan doğrulanmadı).
14. CGTrader, Molla Zeyrek / Pantokrator — https://cgtrader.com/3d-models/architectural/other/molla-zeyrek-mosque-monastery-of-the-pantocrator — Bizans kilisesi ilanı (içerik doğrulanmadı).
15. Fab, Islamic Architecture Mega Pack — https://www.fab.com/listings/18b656a8-e534-4063-8831-4c8af513f77c — modüler İslam mimarisi kiti.
16. Superhive, Mosque & Minaret Generator — https://superhivemarket.com/products/mosque-minaret-generator — Blender'da Osmanlı yarım kubbe/minare üreteci (özellikler arama özetinden).
17. IRCSS, Procedural-Islamic-Dome-Generator (MIT) — https://github.com/IRCSS/Procedural-Islamic-Dome-Generator — Geometry Nodes kubbe üreteci.
18. Poly Haven lisansı (CC0) — https://polyhaven.com/license — dokular için.

**Sketchfab modelleri (seçilmiş)**
19. Hagia Sophia (Ayasofya-i Kebir Camii), mikaillbayramm18 — https://sketchfab.com/3d-models/04b270ff57b34b10a787eadb7081366e — CC BY, 1:1, Osmanlı hâli.
20. Galata Kulesi, mikaillbayramm18 — https://sketchfab.com/3d-models/f8cf2b1df2764cabb1ae0f4a744515fc — CC BY etiketi + çelişen kullanım şartları.
21. Hagia Sophia without minarets, tijmen_h — https://sketchfab.com/3d-models/2acd8f29fa8e47209bdd1e7bf59d802f — CC BY.
22. Ottoman Mosque Kit – Semi-Dome Mosque, turk-ccc — https://sketchfab.com/3d-models/9af1a809b4884f8cb8e9d20f3fa8c169 — 29 parçalı modüler Sinan kiti.
23. Maiden's Tower, erbaycelik — https://sketchfab.com/3d-models/37f24564b1c446e7b2e99d5ae635ceda — CC BY, stilize.
24. Rumeli Hisarı, sanatsanatistanbul — https://sketchfab.com/3d-models/3f19f7cb3a88475d8bb7722461ae3f5b — CC BY fotogrametri.
25. Serpent Column, OzlemCandir — https://sketchfab.com/3d-models/f05d7341b147474fb5caf7316e1a47ef — hatalı canlandırma örneği.
26. Medusa Pillar (Yerebatan), murtiyoso.arnadi — https://sketchfab.com/3d-models/8aa718b0f8524cee99f2e56326b14988 — CC BY.
27. Arch of Theodosius fragmanları, drumlab — https://sketchfab.com/3d-models/9461152b5e0a42e9a5fb452273c1d2c3 — CC BY.
28. Hagia Sophia, Istanbul (night lit), Dimitera — https://sketchfab.com/3d-models/c3ee6981681940b197205bbd039a9132 — Meshy ile üretilmiş, CC BY.
29. Arc de Triomphe, Costantine's Forum, g.verdiani_DIDA — https://sketchfab.com/3d-models/052aaa685f2946e1914a10880ada87db — Floransa Ü. canlandırması.
30. Hagia Sophia 537 AD, science2see — https://sketchfab.com/3d-models/6f5fbbe093914f1a812fd0870c0989ec — “sanatsal serbestlik” notlu canlandırma.
31. Edirne Selimiye fotogrametri, koruma_as — https://sketchfab.com/3d-models/d5c9ca1635a14d0d9514312bffe2cfec — CC BY, oran referansı.

**Açık depolar**
32. OpenHeritage3D veri listesi — https://openheritage3d.org/data — Türkiye'den yalnız Çatalhöyük.
33. Europeana Search API (TYPE:3D) — https://api.europeana.eu/record/v2/search.json — İstanbul anıtı yok.
34. Smithsonian Open Access API — https://api.si.edu/openaccess/api/v1.0/search — İstanbul/Konstantinopolis 3B: 0.

**Ölçülü çizim ve kamu malı yayınlar**
35. Salzenberg 1854, Heidelberg UB — https://digi.ub.uni-heidelberg.de/diglit/salzenberg1854 — Ayasofya ölçülü levhaları (lisans doğrulanmadı).
36. Gurlitt, *Die Baukunst Konstantinopels* (Getty kopyası) — https://archive.org/details/gri_33125014992479 — Bizans + Osmanlı levhaları.
37. Lethaby & Swainson 1894 — https://archive.org/details/churchsanctasop00swaigoog — Ayasofya yapı çözümlemesi.
38. Fossati 1852 — https://archive.org/details/fossati-aya-sofia-constantinople — Public Domain Mark.
39. van Millingen 1899, surlar — https://archive.org/details/bub_gb_OtRhtAWWC0IC — Public Domain Mark.
40. van Millingen 1912, kiliseler — https://archive.org/details/byzantinechurche014623mbp — kilise planları.
41. Texier & Pullan 1864 — https://archive.org/details/ByzantineArchitectureIllustrated — Public Domain Mark.
42. Ebersolt 1910 — https://archive.org/details/legrandpalaisdeconstantinopleetlelivredesceremonies1910 — Büyük Saray planı, Public Domain Mark.
43. Grelot 1680 — https://archive.org/details/gri_relationnouv00grel — 17. yy Ayasofya planları ve görünüşleri.
44. MIT Dome (Aga Khan Visual Archive), Süleymaniye planı, *Architecture ottomane* 1873 — https://dome.mit.edu/handle/1721.3/65926 — “No known copyright restrictions”.
45. Archnet, Süleymaniye CAD planı (Necipoğlu) — https://www.archnet.org/publications/1446 — DWG plan (haklar doğrulanmadı).
46. SALT Araştırma, Eldem–Akozan Topkapı araştırma raporları — https://archives.saltresearch.org/handle/123456789/69788 — Topkapı rölöve arşivi izi.
47. Calahorra Bartolomé, *The Great Palace* (Cambridge Elements, 2026) — https://www.cambridge.org/core/elements/great-palace/C0312B828AF9296A7BDC99D2ACBCD7C9 — 3B canlandırmalı en yeni çalışma.
48. Byzantium 1200, Hipodrom (Bardill ile 2008–10) — https://byzantium1200.com/hipodrom.html — en ayrıntılı Roma sirki canlandırması iddiası.
49. Mainstone 1988, katalog kaydı — https://search.worldcat.org/oclc/15378795 — Ayasofya ölçülü çizimleri.
50. Kuran 1987, *Sinan*, katalog kaydı — https://zenon.dainst.org/Record/001394827 — Sinan yapıları (çizim içeriği doğrulanmadı).

**Tarama ve parametrik modelleme çalışmaları**
51. Diker & Esmer 2021, Ayasofya yeraltı yapıları TLS — https://www.degruyterbrill.com/document/doi/10.1515/pdtc-2021-0014/html — İTÜ + Calabria verisi.
52. Kuçak vd. 2025, Süleymaniye TLS — https://isprs-archives.copernicus.org/articles/XLVIII-M-6-2025/183/2025/ — Leica P40.
53. BİMTAŞ Rumeli Hisarı sanal 3B modeli (Unity), ISPRS 2019 — https://isprs-archives.copernicus.org/articles/XLII-2-W9/723/2019/ — iş birliği adayı.
54. Bayram vd. 2015, kara surları TLS ↔ fotogrametri — https://isprs-annals.copernicus.org/articles/II-5-W3/17/2015/ — T61.
55. Princeton 1996, Theodosius surlarının parametrik CAD modeli — https://www.princeton.edu/~asce/const_95/walls.html — şablon perde + iki temsilî kule: bizim kit yaklaşımının 30 yıllık öncülü.

**Tarih ve ölçü (dönem hâlleri)**
56. Wikipedia (İngilizce), yapı maddeleri — *Hagia Sophia*, *Walls of Constantinople*, *Column of Constantine*, *Hippodrome of Constantinople*, *Church of the Holy Apostles*, *Fatih Mosque, Istanbul*, *Galata Tower*, *Maiden's Tower*, *Galata Bridge*, *Imperial Arsenal*, *Grand Bazaar, Istanbul*, *Süleymaniye Mosque*, *Blue Mosque, Istanbul*, *New Mosque, Istanbul*, *Topkapı Palace*, *Rumelihisarı*, *Anadoluhisarı*, *Yedikule Fortress*, *Dolmabahçe Palace*, *Republic Monument*, *Bosphorus Bridge*, *Fatih Sultan Mehmet Bridge*, *Yavuz Sultan Selim Bridge*, *Atatürk Cultural Center*, *Aqueduct of Valens*, *Basilica Cistern*, *Zeyrek Mosque*, *The Chora*, *Byzantium* — https://en.wikipedia.org/wiki/ (madde adıyla) — tarih ve ölçüler; kaynakçalarına dayanır, tek başına kesin kaynak değil.
57. Kız Kulesi resmî sitesi, tarihçe — https://kizkulesi.gov.tr/en/tarihce.html — kurucu olarak Manuel I Komnenos (arama özeti).
58. Habertürk, Galata Kulesi 1967 açılışı — https://www.haberturk.com/galata-kulesi-buyuk-askiyla-sonsuza-kadar-2771297 — 90 yıl sonra külah.
59. Google Arts & Culture (KTB), Galata Kulesi — https://artsandculture.google.com/story/iQVBpoYAf5pRQw — çatı tarihlerinde çelişen anlatı.
60. Antoine Helbert'in Konstantinopolis çizimleri — https://www.roger-pearse.com/weblog/tag/antoine-helbert/ — görsel canlandırma referansı (telifli).
