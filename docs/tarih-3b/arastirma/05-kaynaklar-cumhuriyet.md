# 05 — İstanbul (1923 → bugün): mekânsal ve 3B kaynaklar

2026-12-20 · araştırma süresi yaklaşık 1,5 saat · 46 kaynak (15+ asgari) · 4 ölçümlü deney

> **Kapsam:** 1923 sonrasının haritaları, havadan ve uydudan fotoğrafları, kıyı değişiminin takvimi ve
> **bugünkü** şehrin 3B verisi (bina izi, yükseklik, arazi, deniz tabanı). 1913–14 Alman Mavileri,
> Pervititch (1922–45), Harvard'ın 1922 planı ve Istanbul Urban Database burada tekrar edilmedi; bkz.
> [04 §1 ve §5](04-kaynaklar-osmanli.md).
>
> **Ağ notu:** İBB'nin sitelerine (sehirharitasi.ibb.gov.tr, data.ibb.gov.tr, cbs.ibb.gov.tr) bu ortamdan
> bağlantı kurulamadı (bağlantı sıfırlandı). İBB'ye dair bilgiler İBB'nin kendi PDF'inden (uploads.ibb.istanbul,
> açıldı), OSM vikisinden ve arama özetlerinden geldi; özetten gelenler “(özet)” diye işaretli. SALT ve
> Archiwebture (Prost arşivi) bot duvarına takıldı.

---

## Kısaca

1. **Bugünün bina izleri için en iyi açık kaynak OpenStreetMap, ama yükseklik bilgisi neredeyse yok.**
   Overpass ile ölçtüm: Sultanahmet–Eminönü kutusunda (~2,1 × 2,2 km) **4.593 bina**, bunların yalnız
   **%3,6'sında** yükseklik ya da kat etiketi var. Fatih ilçesinin tamamında **30.890 bina**, kat etiketi
   **%0,65**, yükseklik **%0,18**. İstanbul ilinde 761 bin bina, kat etiketi %9,9.
2. **Yükseklik boşluğunu dolduracak yeni ve açık bir veri çıktı: Google'ın GEM-15'i** (2026, CC BY 4.0,
   15 m). Hem yüzey (DSM) hem çıplak zemin (DTM) veriyor; farkı bina yüksekliği. Tarihî yarımadada ölçtüm:
   Ayasofya'da yüzey–zemin farkı ~41 m, Sultanahmet Camii ~28 m, tipik doku ~9 m (3 kat). Aynı veri
   bugünkü Copernicus GLO-30 (30 m, yüzey modeli) altlığımızdan iki kat ince ve **binasız zemin** veriyor:
   “şehir pürüzü” sorununu (bkz. `scripts/tarih/README.md`) kökten çözer.
3. **Deniz tabanı için EMODnet yeterli ama Haliç boş.** 2024 sürümü ~116 × 87 m ızgara; Boğaz'ın kanalı
   görünüyor (en derin hücre −78 m), Haliç'te ise neredeyse hiç derinlik yok (yalnız 6 hücre 5 m'den derin).
   Haliç'i stilize ya da elle çizilmiş eş derinlik eğrileriyle vermek gerekecek.
4. **İBB'nin 3B kent modeli var ama açık değil, satılık.** İBB Harita Müdürlüğü 2025 tarifesi: dokulu LOD2
   bina modeli (CityGML+OBJ) bina başına 30 TL'den 8 TL'ye kademeli; LOD3+ bina başına 2.160 TL. Ticari
   kullanımda ek telif bedeli, her üründe “İBB Harita Müdürlüğü” atfı şart. Herkese açık bir depoda yayımlamak
   için sözleşme ve izin gerekir. İBB açık veri portalının lisansı ise CC BY 4.0 uyumlu (OSM vikisi).
5. **Google Photorealistic 3D Tiles bizim işimize pek yaramaz:** canlı gösterim serbest (ayda 1.000 oturum
   ücretsiz, sonra 1.000 oturum 6 $), ama önbelleğe alma, iz sürme, ondan model türetme, çevrimdışı kullanım
   **yasak**; video yalnız 30 sn'lik “tanıtım amaçlı” etiketli olabilir. Ön-render uçuşlarımızda kullanılamaz.
6. **1923 sonrası için havadan fotoğraf zinciri sağlam ama lisansı karışık:** İBB'nin 1946, 1966, 1970, 1982
   ortofotoları yalnız ekranda görülüyor (orijinali verilmiyor); HGM'de ABD Donanması'nın 1953–57 arasında
   çektiği ~60.000 fotoğraf var (1955'te tarihî yarımada dahil); **CORONA** uydu fotoğrafları (1960–72,
   İstanbul'un tamamı 1963–64'te çekilmiş) **ABD kamu malı** ve ücretsiz. Kamu malı olan tek seri CORONA.
7. **Kıyı ve şehir dokusunun değişim takvimi net:** Atatürk Köprüsü 1940, Menderes operasyonları 1956–60
   (Vatan Caddesi 1957'de 60 m, Millet Caddesi, Sirkeci–Florya sahil yolu = Kennedy Caddesi, Eminönü–Unkapanı
   sahil yolu), Boğaziçi Köprüsü 1973, Haliç temizliği 1980'ler–90'lar, FSM 1988, yeni Galata Köprüsü 1994,
   Marmaray 2013, Haliç Metro Köprüsü 2014, Yenikapı dolgusu 2010'lar (~58–67 ha), Avrasya Tüneli ve Yavuz
   Sultan Selim 2016. “Kıyı doluyor” dönüşüm animasyonu için yeterli.
8. **Önerim:** 1923– dönemini **“1923 kıyısı + Prost/Menderes yolları + bugünün bina izleri”** olarak kurmak:
   OSM izleri (ODbL) + GEM-15 yükseklikleri (CC BY 4.0) + EMODnet tabanı, hepsi ücretsiz ve yayımlanabilir.
   Fatih'in bütün binaları kompakt ikili biçimde ~0,6 MB (gzip) tutuyor. İBB modeli ve Google 3B ancak B
   yolunda, izin/ücretle.

---

## Bulgular

### 1. Tarihî katmanlar (1923 → 2000)

| Kaynak | Tarih | Ne verir | Çözünürlük / ölçek | Erişim | Lisans | 3B sahneye nasıl girer |
|---|---|---|---|---|---|---|
| **Henri Prost planı** ve proje çizimleri | 1936–51 (Avrupa yakası nazım planı 1937, onay Haziran 1939; Anadolu yakası 1939; Boğaz kıyıları 1936–48) | Avrupa yakası iki pafta: “Eski İstanbul” ve “Galata–Pera”; Atatürk Bulvarı, Vatan/Millet caddeleri önerisi (adları Prost'un 1937 notunda), Eminönü Meydanı, İnönü Gezisi, 2 No'lu Park; 1:2000 maket fotoğrafı (~1943) | Planlar 1:5000, projeler 1:2000 ve 1:500 | Asıl arşiv: Paris, Académie d'architecture / Cité de l'architecture, *Archives d'architecture du XXe siècle*, **Fonds Prost** (Bilsel 2011'deki künyeler “IFA/AA, Fonds Prost, HP.ARC…”); Atatürk Kitaplığı'nda 30.10.1940 tarihli 1:2000 plan; IRCICA'da “Plan of İstanbul, drawn by H. Prost in 1937” kaydı (özet). Archiwebture bot duvarı yüzünden tarama durumu **doğrulanmadı**. | Prost 1959'da öldü → 70 yıl kuralıyla **2029 sonuna dek telifli** olması beklenir (çizimlerin belediye adına “iş için yapılmış eser” sayılıp sayılmadığı belirsiz). | Çizimin kendisi değil, **olgu** kullanılır: hangi cadde hangi yıl açıldı, hangi meydan genişledi. Yol hatlarını bugünkü OSM'den alıp tarihleriyle canlandırırız. |
| **Menderes imar operasyonları** | 1956–60 | Vatan Caddesi (1957, 60 m, 8 şerit), Millet Caddesi, Sirkeci–Florya sahil yolu (Kennedy Cd.), Eminönü–Unkapanı sahil yolu (Ragıp Gümüşpala Cd.), Karaköy Meydanı (1956), Sultanahmet–Beyazıt–Aksaray aksı; Hasan Paşa Hanı ve Simkeşhane yıkımı (1957 kurul kararı) | Metin + gazete arşivi | Murat Gül, istanbultarihi.ist PDF ✔okundu; Marmara Ü. 1956–60 Karaköy–Beşiktaş tezi (özet) | Makale telifli, olgular serbest | “Yollar açılıyor, kıyı doluyor” dönüşüm adımı (bkz. 15). Yıkılan yapılar (Simkeşhane vb.) 1950 öncesi katmanda “vardı”, sonrasında “yok”. |
| **İBB eski hava fotoğrafları / ortofotoları** | 1946, 1966, 1970, 1982 (+2006–2020 arası yıllar) | Siyah-beyaz, şehrin tamamı (1946 kısmi); bina dokusu, kıyı, yeşil alan | Kesin çözünürlük **yayımlanmamış**; Erbay 2014: “yakın tarihli olanlar daha yüksek çözünürlüklü” | sehirharitasi.ibb.gov.tr katmanı (yıllar listesi İBB Şehir Planlama sayfasında, özet). Erbay 2014: “orijinal fotoğraflara ulaşmak mümkün olmamıştır” → yalnız ekranda. Bu ortamdan siteye erişilemedi; **WMS/WMTS servisi olup olmadığı doğrulanamadı.** | Lisans belirtilmemiş; İBB tarifesindeki genel kural: ürünlerde “İBB Harita Müdürlüğü” atfı, ticari kullanım ayrı sözleşme. **Yayın için izin gerekir.** | Yalnız **başvuru katmanı**: 1946 kıyısını ve doku yoğunluğunu elle sayısallaştırmak için bakılır. Görüntünün kendisi sayfaya konmaz (izin gelirse “1946 / bugün” kaydırıcısı olur). |
| **HGM arşivi: ABD Donanması hava fotoğrafları** (VJ-62 / VAP-62 filoları) | Temmuz 1953 – 1957 | Batı Türkiye'nin tamamı; **1955 Haziran sonunda tarihî yarımadanın üstünden çekilmiş kare** makalede örnek olarak var | 1:60.000 (10.870 kare) ve 1:30.000 (33.054 kare), 30.000 ft'tan; 1957'de Ege kıyısı 1:16.000; HGM 20 mikronla taramış; toplam ~60.000 kare | HGM'ye “Hava Fotoğrafı Talep Formu” ile başvuru (hukuk sitesi, özet); ücret ve süre resmî sayfadan **doğrulanmadı** | Türkiye devlet arşivi; askerî yasak bölge talepleri Genelkurmay izni ister (TKGM belgesi, özet). **Yayın izni ayrıca sorulmalı.** | 1950'lerin ilk ölçülü fotoğrafı: Menderes yıkımlarından **hemen önceki** şehri gösterir. Stereo örtüşme var → ileride fotogrametriyle 1955 yüzey modeli bile çıkarılabilir (deney değil, olasılık). |
| **TKGM arşiv hava fotoğrafları** | farklı yıllar (analog) | Kadastro amaçlı uçuşlar | Analog kare | TKGM 2025 BHİKPK fiyat listesi: analog hava fotoğrafı kalemi **70,05 ₺** (özet); CD ile gönderim | Kurum koşulları; yayın izni belirsiz | HGM'ye seçenek; hangi yılların İstanbul'u kapsadığı **doğrulanmadı**. |
| **CORONA (KH-4, KH-4A, KH-4B)** | 1960–72; İstanbul'un tamamı **1963–64**'te çekilmiş (Erbay 2014); Erbay 5 Temmuz 1964 karesini kullanmış | Uydu panoramik film, stereo | KH-4B ~1,8 m; Erbay'a göre İstanbul karelerinde **3–6 m**, kenarlara doğru bozulur | USGS EarthExplorer → “Declassified Data → Declass 1”; taranmış olanlar **ücretsiz** indirilir, taranmamış film kare başına **30 $** tarama (özet); EarthExplorer **hesap ister** | **ABD kamu malı** (USGS katalog kaydı: `usa.gov/publicdomain/label/1.0`) ✔okundu | **En temiz karşılaştırma katmanı:** 1964'ün şehri, kıyısı (Kennedy dolgusu yeni bitmiş), Boğaz köprüsüz. Georeferanslanıp araziye serilir. |
| **CORONA Atlas** (Arkansas Ü. CAST) | KH-4B ağırlıklı | **Ortorektifiye edilmiş** CORONA, indirme (NITF + RPC) | — | corona.cast.uark.edu; odak Orta Doğu ve çevresi; **İstanbul kapsamı doğrulanmadı** | Atlas: **CC BY-SA 4.0** ✔okundu | Varsa georeferans işini bizden alır. |
| KH-7 GAMBIT / KH-9 HEXAGON (Declass-2/3) | 1963–1980'ler | Daha ince uydu filmi | KH-9 haritalama kamerası, KH-7 metre altı (genel bilgi) | EarthExplorer | ABD kamu malı (beklenir) | 1970'ler (köprü sonrası) karşılaştırması; **İstanbul kapsamı aranmadı**. |
| **SALT Araştırma** fotoğraf ve harita koleksiyonları | 20. yy (ör. “Uçaktan görünüm 1950, Yeşilköy Havalimanı”) | Havadan ve yerden fotoğraf, planlar | Kayda göre | archives.saltresearch.org (bu oturumda Cloudflare engeli) | **CC BY-NC-ND 4.0** (SALT hak beyanı ✔okundu): **türev yasak** → kırpma, renklendirme, georeferanslayıp esnetme bile riskli; ticari istek e-postayla | Yalnız bağlantıyla anılır, sahneye görüntü olarak konmaz. |
| **Ara Güler** arşivi (AGAVAM, Ara Güler Müzesi) | 1950–2000'ler | İstanbul sokak ve kıyı hayatının en bilinen fotoğrafları | — | Müze/arşiv; çevrimiçi katalog planı haberlerde (özet) | Güler 2018'de öldü → **2088 sonuna dek telifli**; açık lisans yok | Yalnız ilham ve anlatı; izin alınmadan sayfaya konmaz. |

**Not (1923 başlangıç kıyısı):** 1923'ün kıyısı ve dokusu için en iyi açık katman Harvard'ın georeferanslı 1922
“Plan d'ensemble” planı ve Alman Mavileri/Pervititch (bkz. [04](04-kaynaklar-osmanli.md)). Cumhuriyet döneminin
ilk ölçülü fotoğrafı 1946 (İBB), ilk kamu malı görüntüsü 1963–64 CORONA.

### 2. Kıyının ve şehir dokusunun değişim takvimi (dönüşüm animasyonu için)

| Yıl | Olay | Haritada ne değişir | Kaynak |
|---|---|---|---|
| 1936–40 | Atatürk (Unkapanı) Köprüsü, 1936'da başlar, 1940'ta biter | Haliç'te ikinci köprü | Wikipedia ✔ |
| 1937–1950'ler | Prost: Atatürk Bulvarı, Eminönü Meydanı'nın genişletilmesi, İnönü Gezisi (Taksim), 2 No'lu Park | Yarımadada kuzey–güney bulvar; Taksim'de kışla gider, park gelir | Bilsel 2011 ✔ |
| 1956–60 | Menderes operasyonları: Vatan Cd. (1957), Millet Cd., Kennedy Cd. (Sirkeci–Florya), Ragıp Gümüşpala Cd., Karaköy Meydanı | İki geniş doğu–batı yarığı; yarımadanın Marmara ve Haliç kıyısını saran sahil yolları; çok sayıda yıkım | Gül (istanbultarihi.ist) ✔; Bilsel 2011 ✔ |
| 1970–73 | Boğaziçi Köprüsü (açılış 30 Ekim 1973) | Boğaz'da ilk köprü | Wikipedia ✔ |
| 1980'ler–90'lar | Haliç temizliği iki evrede (Dalan 1980'ler, Erdoğan 1990'lar) | Haliç kıyısındaki sanayi yapıları kalkar, kıyı parkları gelir | Wikipedia “Golden Horn” ✔ (ayrıntılı kıyı ölçüsü bulunamadı) |
| 1985–88 | Fatih Sultan Mehmet Köprüsü (açılış 3 Temmuz 1988) | Boğaz'da ikinci köprü | Wikipedia ✔ |
| 1987–2007 | İstanbul kıyısında **1.223 ha dolgu** (Marmara ~700 ha, Karadeniz ~502 ha); Haliç'te yer yer kıyı geri çekilmiş, Boğaz'da değişim önemsiz | Kıyı çizgisi dışa doğru kayar (Landsat) | YÖK Açık Bilim tez kaydı (özet) |
| 1992–94 | Bugünkü Galata Köprüsü | Köprü yenilenir | Wikipedia ✔ |
| 2000–2017 | Uydu karşılaştırması: İstanbul'a **2,55 km²** dolgu eklenmiş | Yenikapı, Maltepe vb. | Hürriyet (özet) |
| 2013 | Marmaray ilk evre (29 Ekim 2013) | Yeraltı; Yenikapı ve Sirkeci kazıları (Theodosius Limanı gemileri) | Wikipedia ✔ |
| ~2012–2016 | **Yenikapı dolgusu / Miting Alanı**: plan ~578.000 m² (bianet), açılış öncesi 673.000 m² (Vatan) | Tarihî yarımadanın Marmara kıyısı ~0,5 km denize taşar; şekil bozulur | Haberler (özet); kesin bitiş tarihi **doğrulanmadı** |
| 2009–14 | Haliç Metro Köprüsü (15 Şubat 2014) | Haliç'te yeni köprü | Wikipedia ✔ |
| 2016 | Avrasya Tüneli (22 Aralık), Yavuz Sultan Selim Köprüsü (26 Ağustos) | Boğaz'ın kuzeyinde üçüncü köprü | Wikipedia ✔ |

**Kennedy Caddesi'nin dolgusu:** Caddenin Marmara surlarının önündeki dolgu şeridinde yürüdüğü yaygın bilgi;
dolgunun genişliğini ve yıl yıl ilerleyişini veren **ölçülü bir kaynak bulunamadı**. CORONA 1963–64 ile 1946
İBB fotoğrafını üst üste koymak bunu kendiliğinden ölçer (iş, deney değil).

### 3. Bugünün 3B verisi

| Kaynak | Ne verir | Çözünürlük / güncellik | Erişim | Lisans | 3B sahneye nasıl girer | Not |
|---|---|---|---|---|---|---|
| **OpenStreetMap** (Overpass, Geofabrik Türkiye özeti) | Bina izi, ad, tür (cami, kilise, otel…), az sayıda kat/yükseklik, yollar, kıyı çizgisi | Canlı (sorgu anı 2026-12-20 06:51 UTC) | Overpass API (User-Agent başlığı **şart**; yoksa 406), ya da Geofabrik `.osm.pbf` | **ODbL** (atıf; veritabanı türevi aynı lisansla) | Bina izleri “bugün” katmanı; kıyı çizgisi | Ölçüm §Denemeler. Yükseklik %1–10 → tek başına 3B için yetmez. |
| **Overture Maps buildings** (2026-12-16.0) | OSM + makine öğrenmesi izleri, GERS kimliği, `height`, `num_floors` | Aylık | `overturemaps` CLI / GeoParquet (S3) | **ODbL** (Overture belgesi ✔) | OSM'nin eksik izlerini tamamlar | Test kutusunda OSM 4.587 + Microsoft 368 iz; **Microsoft izlerinde yükseklik yok**. |
| **Microsoft Global ML Building Footprints** | Yapay zekâyla çıkarılmış izler, bazı ülkelerde yükseklik | Türkiye'ye 2025-02-28'de 5,8 M iz eklendi | GitHub `dataset-links.csv` | **CDLA Permissive 2.0** ✔ | Overture üzerinden zaten geliyor | İstanbul'da yükseklik **yok** (ölçtüm). |
| **Google Open Buildings** (2.5D temporal) | İz + yükseklik | Afrika, Güney/Güneydoğu Asya, Latin Amerika | — | CC BY 4.0 / ODbL | — | **Türkiye kapsamda değil** (özet). |
| **GEM-15 v1.1** (Google Research) | 15 m **DSM** (+%5, %50, %95 yüzdelikleri, std) ve **çıplak zemin DTM** | 2022–2024 stereo uydu (çoğu 30 cm Pléiades Neo); su maskeli; EGM2008 dikey | GCS'de bulut-uyumlu GeoTIFF (COG), 1°×1° karolar; İstanbul `p40_p20/w28s41` (DTM 81 MB, DSM 5 bant ~0,9 GB); Earth Engine; HTTP aralık okumasıyla parça indirilebilir ✔ | **CC BY 4.0**, atıf “This dataset is produced by Google” ✔ | (1) Arazi altlığı: GLO-30'un yerine 15 m binasız zemin; (2) OSM izlerine yükseklik: izin içindeki (DSM%95 − DTM) medyanı; (3) su maskesi = bugünkü kıyı | **Yeni keşif.** Belge: >50 m'lik yapıları iyi yakalamıyor; büyük yapıların altında DTM şişebiliyor (Ayasofya altında 48,8 m çıktı, çevresi ~40 m). “Deneysel / inceleme altında”. |
| **Copernicus DEM GLO-30** | 30 m yüzey modeli | 2011–15 TanDEM-X | AWS Open Data | Ücretsiz, atıf | Bugünkü altlık (K-40) | Şehirde bina pürüzü var; deniz 0. Bkz. [01](01-mevcut-durum.md). |
| **EMODnet Bathymetry DTM 2024** | Deniz tabanı derinliği (+kara yükseltisi aynı katmanda) | 1/16′ ≈ **116 m (K–G) × 87 m (D–B)** İstanbul enleminde ✔ölçüldü | WCS `ows.emodnet-bathymetry.eu/wcs`, kapsam `emodnet__mean`; GeoTIFF doğrudan ✔ | WCS: “Fees NONE, AccessConstraints NONE”; kayıt: “navigasyon için kullanmayın” | Marmara ve Boğaz tabanı, kıyıda eş derinlik eğrileri | **Haliç'te veri yok** (deney). Kaynak anketler dağıtılmıyor. |
| **GEBCO 2026 Grid** | Küresel deniz+kara modeli | 15″ ≈ 460 m | gebco.net indirme | Atıflı serbest kullanım ✔ | Yalnız uzak görünüm | Boğaz ~700 m genişlikte → GEBCO'da 1–2 hücre; işe yaramaz. |
| **İBB 3B kent modeli** (“3B İstanbul”) | LOD2 dokulu bina modeli (CityGML+OBJ), LOD3/LOD3+ yapılar, hava LiDAR, nokta bulutu, 10 cm ortofoto, DSM/DTM | LOD2/LOD3 2012–13, LOD3+ ve nokta bulutu 2021; 2015 sunumunda LiDAR 16 nokta/m² (özet) | **Satış:** İBB Harita Müdürlüğü 2025 tarifesi ✔okundu. LOD2: 1–100 bina 30 TL/adet → 10.001–50.000 bina 16 TL/adet → 1 M+ 8 TL/adet; LOD3 yapı 1.200 TL; LOD3+ (2021) 2.160 TL; hava LiDAR pafta 360 TL; ilçe DTM 2 m 2.640 TL | Ticari kullanımda satış ücretinin **1–2 katı telif bedeli**; sözleşmesiz ticari kullanıma 50 kat ceza; her üründe “İstanbul Büyükşehir Belediyesi Harita Müdürlüğü” atfı + üretim yılı; öğrenci %50 indirim. **Açık lisans değil.** | B yolu: tarihî yarımadanın bugünkü hâli, gerçek çatı biçimleriyle | Kaba hesap: Fatih'in ~30.900 binası (OSM sayısı) × 16 TL ≈ **0,5 M TL** (2025, KDV dahil; kademe uygulaması ve 2026 tarifesi **teklif gerekir**). Herkese açık depoya konması ayrıca izin ister. |
| “Isometric Istanbul” (Y. B. Pak, Ekim 2026) | İBB 3B modelinden sabit açıyla alınmış görüntülerin yapay zekâyla izometrik çizimi | — | Web | Haberlerde “İBB'nin açık 3B verisi” deniyor (özet); modelin hangi koşulla kullanıldığı **doğrulanmadı** | — | İBB'nin 3B görüntüleyicisinden türetim yapılabildiğine işaret; ama yukarıdaki tarifeyle çelişiyor → **A-sorusu** (aşağıda). Bkz. [02 #7](02-dunyadaki-ornekler.md). |
| **Google Photorealistic 3D Tiles** | Fotogerçekçi 3B ağ (bina, ağaç, arazi) | Google'ın güncel taraması | Map Tiles API, API anahtarı + faturalama hesabı | Google Maps Platform şartları ✔: önbellek yalnız HTTP başlıklarının izin verdiği kadar; **dışa aktarma, iz sürme, 3B/arazi modeli türetme, çevrimdışı kullanım yasak**; kendi 3B nesnelerini üstüne koymak serbest (ondan türetilmemişse); hangi kısmın Google'dan geldiği arayüzde açıkça yazılmalı; video yalnız ≤30 sn, “for promotional purposes only” | Yalnız canlı “bugün” karşılaştırması | Fiyat ✔: Enterprise SKU, **ayda 1.000 kök istek ücretsiz**, sonra 1.000'i 6 $ (100 bine kadar); yalnız kök tileset isteği ücretli, bir kök istek ≥3 saatlik oturum; günde en çok 10.000 kök istek. İstanbul kapsamı resmî listeden **doğrulanmadı** (kapsam haritası etkileşimli). |
| **Cesium OSM Buildings** | OSM'den 350 M+ bina, 3D Tiles | Üç ayda bir | Cesium ion (hesap + belirteç) | ODbL veri; ion Community planı “kişisel ve ticari olmayan”, ücretsiz ✔ | — | İstanbul'da OSM'nin kendi eksikliğini taşır (yükseklik %1–10) → ham OSM'den farkı yok, üstüne hesap bağımlılığı. **Önermem.** |
| **Sentinel-2** (Copernicus) | 10 m renkli uydu görüntüsü, mevsimlik | 5 günde bir | Copernicus Data Space / AWS | Copernicus veri politikası (serbest, atıflı; bu oturumda kaynak sayfası okunmadı) | “Bugün” renk paleti, yeşil alan maskesi | Ayrıntı için kaba; üstünlüğü lisansın temizliği. |

### 4. Türkiye'nin resmî yükselti ve konum verileri (TUSAGA, HGM, TKGM)

- **TUSAGA-Aktif** bir **GNSS sabit istasyon ağıdır** (konum düzeltmesi), yükselti verisi değildir; bizim için
  işlevi yok. (İstemde “TUSAGA yükseklik verisi” geçiyordu; karışıklık olabilir.)
- **HGM** sayısal yükseklik modelleri (HGM Küre'den üretilen SYM, bir 2021 makalesinde İHA SYM'sine en yakın
  bulunmuş, özet) satış/izin koşuluyla; açık lisansla yayımlandığına dair kayıt **bulunamadı**.
- **İBB** kendi LiDAR'ından DTM satıyor (0,5–5 m ızgara, pafta başına 190–310 TL; ilçe 2 m DTM 2.640 TL).
  Kalite en yüksek ama lisans açık değil.
- Sonuç: açık lisanslı en iyi seçenek **GEM-15 DTM** (15 m, CC BY 4.0), ardından GLO-30.

### 5. Eski kıyı çizgisi rekonstrüksiyonları (1923 sonrası)

| Kaynak | Dönem | Durum |
|---|---|---|
| Harvard 1922 planı (GeoTIFF), Alman Mavileri, Pervititch | 1913–1945 | Bkz. [04](04-kaynaklar-osmanli.md); 1923 kıyısını çizmek için en iyi açık taban. |
| İBB 1946 / 1966 / 1982 ortofotoları | 1946–82 | Görülebilir, indirilemez; elle sayısallaştırma için izin sorulmalı. |
| CORONA 1963–64 | 1960'lar | Kamu malı; georeferans bizde. |
| “Coastline changes … İstanbul 1987–2007” (tez) | 1987–2007 | Landsat; 1.223 ha dolgu; vektör paylaşımı **bulunamadı**. |
| 1982–2015 kıyı projeleri CBS çalışması (arama özeti) | 1982–2015 | Künye doğrulanmadı. |
| İTÜ, “This is Not a Line: Critical Delineation of the Coastline in Istanbul” | — | Kıyı çizgisinin hukuki/eleştirel tanımı; veri değil (özet). |
| OSM `natural=coastline` + GEM-15 su maskesi | bugün | Açık; birbirini doğrular. |

**Sonuç:** 1923 → bugün kıyısı için hazır, açık lisanslı bir vektör dizisi **yok**. Dört anahtar kare yeterli:
**1922** (Harvard), **1964** (CORONA), **1987** (Landsat, kamu malı), **bugün** (OSM). Ara anlar (Kennedy
dolgusu 1956–60, Yenikapı ~2014) bu kareler arasında elle çizilir ve “yaklaşık” diye işaretlenir.

---

## Bize uygunluk

**A — Yaşayan maket**
- *Yarar:* OSM izleri (ODbL) + GEM-15'ten çıkarılmış yükseklikler (CC BY 4.0) ile bugünkü tarihî yarımada
  **ücretsiz ve yayımlanabilir** biçimde maketlenir; Fatih'in 30.890 binası ~0,6 MB. EMODnet tabanı denize
  derinlik verir. Prost ve Menderes takvimi, 1923 → bugün arasında “yollar açılıyor, kıyı doluyor, köprüler
  geliyor” dönüşümünü anlatır. “Bugün” izleri öbür dönemlerde silik bir **hayalet katman** olarak da
  kullanılabilir (“1453'teki Mese, bugünkü Divanyolu'nun altında”).
- *Yaramaz:* OSM'de yükseklik çok az; GEM-15'in 15 m hücresi dar sokaklı dokuda bina bina değil, ada ada
  yükseklik verir. Minareler, kubbeler kodla (bkz. 08) kurulmalı.
- *Neden:* Bu dönem için kanıt bol, açık veri yeterli; A'yı en dürüst kurabileceğimiz dönem bu.

**B — Gerçekçi canlandırma**
- *Yarar:* İBB'nin dokulu LOD2/LOD3+ modeli gerçek çatı biçimleri ve cephe dokusu verir; ön-render uçuşlarda
  “bugün” son karesi için çok güçlü. HGM 1955 ve CORONA 1964 fotoğrafları, Menderes öncesi ve sonrası için
  ölçülü başvuru. Google 3D Tiles canlı “bugün” görünümü için en gerçekçisi.
- *Yaramaz:* İBB modeli ücretli ve izin gerektiriyor (~0,5 M TL ölçeğinde, teklif gerekir); Google 3D Tiles ön-render
  videoda, önbellekte, türetmede **kullanılamaz** ve API anahtarı/faturalama gerektirir.
- *Neden:* Gerçekçi “bugün” ancak lisanslı veriyle olur; ücret ve izin kullanıcı kararı.

**C — Yapay zekâ sokak sahneleri**
- *Yarar:* 1950'ler–60'lar sokak sahneleri için CORONA (kamu malı) yalnız üstten bakış verir; sokak düzeyinde
  açık lisanslı fotoğraf azdır.
- *Yaramaz:* Ara Güler (telifli, 2088'e dek) ve SALT (CC BY-NC-ND, türev yasak) fotoğraflarından sahne
  üretmek **lisans ihlali** olur. Bu dönem için C yolu kanıt değil, hukuken de zayıf.
- *Neden:* 1923 sonrası, “yorum” sahnesine en az ihtiyaç duyulan dönem: gerçek fotoğraflar var ama telifli.
  C'yi Bizans ve erken Osmanlı'ya saklamak daha doğru.

---

## Denemeler

Dosyalar: `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a05/` (`bin/` betikler, `data/` indirilenler;
depoya konmadı). Hepsi 20 Ara 2026, 06:50–07:30 UTC.

### D1. Overpass: tarihî yarımadada OSM bina kapsamı

Kutu: **41,000–41,020 K, 28,965–28,990 D** (Sultanahmet–Eminönü–Sirkeci–Kapalıçarşı doğusu, ~2,1 × 2,2 km,
~4,6 km²). Sorgu: bütün `building` yolları ve ilişkileri + düğümleri (`bin/stats.py`).

| Ölçü | Değer |
|---|---|
| Bina (way + relation) | **4.593** (4.551 + 42) |
| `height` etiketi | 47 (**%1,0**) |
| `building:levels` etiketi | 123 (**%2,7**) |
| Yükseklik **ya da** kat | 164 (**%3,6**) |
| `roof:shape` | 9 (%0,2) |
| `name` / `historic` / `start_date` | 333 (%7,3) / 88 (%1,9) / 26 (%0,6) |
| Bina türü | `yes` 4.326, `mosque` 70, `hotel` 42, `retail` 34, `apartments` 26 |
| Kat dağılımı (etiketliler) | 4 kat 31, 5 kat 30, 3 kat 19, 2 kat 16, 6 kat 12 |
| Toplam düğüm (yanıtta) | 21.560 (bina yollarında 30.577 düğüm başvurusu) |
| Yanıt boyutu | JSON **2,94 MB**, sunucu gzip'i **468 KB**; sorgu ~25 sn |

İlçe ve il sayımları (`out count`, alan sorgusu):

| Alan | Bina | `building:levels` | `height` | `building:part` |
|---|---|---|---|---|
| **Fatih ilçesi** (tarihî yarımada) | **30.890** | 201 (%0,65) | 56 (%0,18) | 175 |
| **İstanbul ili** | **761.307** | 75.284 (%9,9) | 33.052 (%4,3) | — |

Teslim boyutu (`bin/pack.py`): 4.551 iz, 26.026 köşe; desimetre tamsayı kompakt JSON 346 KB → **121 KB gzip**;
ilk nokta + int16 farklarla ikili **131 KB → 87 KB gzip**. Doğrusal kestirim: Fatih ≈ **0,6 MB**, il ≈ 15 MB.
Ders: tarihî yarımadanın bütün bugünkü bina izleri telefona rahatça sığar.

### D2. Overture 2026-12-16.0, aynı kutu

`overturemaps download --bbox=28.965,41.0,28.99,41.02 --type=building -f geoparquet` → 773 KB GeoParquet.
**4.955 bina** (OSM 4.587, Microsoft ML 368); `height` 48, `num_floors` 123; **Microsoft izlerinin hiçbirinde
yükseklik yok.** Overture OSM'ye ~%8 iz ekliyor ama yükseklik eklemiyor. (Not: DuckDB'nin `httpfs` eklentisi bu
ortamın vekil sunucusundan geçemedi; CLI pyarrow ile çalıştı.)

### D3. EMODnet DTM, İstanbul kutusu

WCS `GetCoverage`, `emodnet__mean`, 40,80–41,30 K × 28,55–29,45 D → **864 × 480 float32 GeoTIFF, 1,97 MB**
(sıkıştırmasız). Hücre 1/960° = **~116 m (K–G) × ~87 m (D–B)**. Katmanda kara yükseltisi de var
(en yüksek +531 m), en derin −1.244 m (Marmara çukuru).

| Yer | Bulgu |
|---|---|
| Boğaz (41,00–41,20 K) | Kanal açıkça görünüyor; en derin hücre **−78,5 m**; Rumelihisarı kesitinde ~8 su hücresi (~700 m) |
| Kız Kulesi önü | −5,7 m (kıyıya yakın hücre) |
| **Haliç** (41,02–41,07 K, 28,92–28,975 D) | 246 hücre 0 civarı, yalnız **6 hücre −5 m'den derin** → Haliç için derinlik verisi **yok sayılır** |
| Marmara (40,90 K, 28,90 D) | −96,7 m |

Ders: Marmara ve Boğaz için kullanılabilir; Haliç stilize. EMODnet'in daha ince “HR-DTM” karoları İstanbul için
aranmadı.

### D4. GEM-15 v1.1, HTTP aralık okumasıyla pencere

`rasterio` + `/vsicurl/` ile `w28s41` karosundan yalnız aynı kutu okundu (dosya indirilmeden): **EPSG:32635
(UTM 35K), 15 m, 8192 × 8192, deflate, 4 genel bakış düzeyi**. Pencere 137 × 151 px. Su maskesi pencerenin **%32**'si
(deniz NaN → bugünkü kıyı 15 m'de hazır).

| Nokta | DTM (zemin) | DSM | DSM %95 | Fark (≈ yapı yüksekliği) |
|---|---|---|---|---|
| Ayasofya | 48,8 | 83,9 | 89,6 | 40,8 |
| Sultanahmet Camii | 39,6 | 61,1 | 67,9 | 28,3 |
| Hipodrom (meydan) | 37,5 | 39,6 | 51,2 | 13,7 (dikilitaş/ağaç/çevre) |
| Kapalıçarşı | 48,9 | 48,9 | 50,1 | 1,3 (çarşı çatısı zeminle karışmış) |
| Sirkeci Garı | 6,8 | 11,0 | 12,1 | 5,3 |
| Topkapı avlusu | 49,1 | 49,1 | 49,7 | 0,6 |

Bütün pencerede (DSM%95 − DTM) dağılımı: medyan **9,4 m**, %75 14,5 m, %90 18,8 m, %99 28,5 m.
Ders: ada/doku ölçeğinde gerçekçi yükseklik veriyor (3–5 kat), büyük kubbeli yapılarda DTM şişiyor ve DSM
tepeyi yumuşatıyor; simge yapılar zaten elle/parametrik kurulacak (08). Mevcut GLO-30 altlığının yerine
**DTM** geçerse kıyı ve vadiler 2× incelir, “şehir pürüzü” kalkar.

---

## Önerilen veri kümesi listesi: “1923 sonrası ve bugün”

| Öncelik | Veri | Ne için | Lisans riski | İşlem hattı |
|---|---|---|---|---|
| **1** | **GEM-15 DTM (+DSM)** | Bütün dönemlerin arazi altlığı (GLO-30'un yerine), bugünün su maskesi, bina yükseklik kestirimi | Düşük (CC BY 4.0, atıf) | `rasterio` `/vsicurl/` pencere → mevcut `scripts/tarih/harita/glo30.py` düzeninde z13/z14 ızgaraya yeniden örnekleme → `colorize.py`. DSM%95−DTM → OSM izlerine bölgesel istatistik |
| **1** | **OSM bina izleri + kıyı** (Fatih, Beyoğlu, Üsküdar, Kadıköy, Boğaz kıyısı) | “Bugün” maketi; öbür dönemlerde hayalet katman | Düşük (ODbL; atıf, veritabanı paylaşırsak aynı lisans) | Geofabrik Türkiye `.pbf` → `osmium extract` → Python: iz + `building:levels`/`height` + GEM-15 kestirimi → int16 farklı ikili (~0,6 MB/Fatih) |
| **2** | **EMODnet DTM 2024** | Marmara ve Boğaz tabanı, kıyı eş derinlik eğrileri | Düşük (ücretsiz, kısıtsız; “navigasyon için değil”) | WCS `GetCoverage` → yeniden örnekleme; Haliç'i elle/stilize |
| **2** | **Kıyı anahtar kareleri:** 1922 (Harvard GeoTIFF), 1964 (CORONA), 1987 (Landsat), bugün (OSM + GEM-15) | “Kıyı doluyor” dönüşümü | Düşük (kamu malı / açık) | CORONA: EarthExplorer (hesap → **kullanıcı**) → Allmaps/QGIS ile georeferans → kıyıyı elle sayısallaştır; ara yıllar “yaklaşık” |
| **2** | **Değişim takvimi** (§2 tablosu) | Dönüşüm animasyonunun senaryosu | Yok (olgu) | `lib/tarih` içinde yıl → katman tablosu; yol hatları OSM'den |
| **3** | **Prost / Menderes planları** | Hangi caddenin ne zaman açıldığı | Çizimler telifli (Prost 2029 sonuna dek) | Yalnız olgu ve kendi çizgimiz; çizim görüntüsü yok |
| **3** | **İBB 1946/66/70/82 ortofotoları** | 1946 kıyı ve doku başvurusu | **Yüksek** (yayın izni yok) | Yalnız bakarak; İBB Harita Müdürlüğü'nden yazılı izin istenirse kaydırıcı olabilir |
| **3** | **HGM ABD Donanması 1953–57** | Menderes öncesi ölçülü fotoğraf | Orta–yüksek (kurum izni, askerî bölge) | Kullanıcı başvurursa: talep formu → georeferans → başvuru katmanı |
| **4** | **İBB LOD2/LOD3+ 3B kent modeli** | B yolunda gerçekçi “bugün” | Yüksek (satış + sözleşme, açık depoya koyma izni) | Teklif → CityGML/OBJ → glTF + Meshopt/KTX2 (bkz. 14) → yalnız ön-render ya da CDN'de korumalı |
| **4** | **Google Photorealistic 3D Tiles** | Canlı “bugün” görünümü (isteğe bağlı) | Orta (şartlar sıkı; ön-render/önbellek yasak) | `3d-tiles-renderer` (three.js) + API anahtarı (yönlendirici kısıtlı); “Google'dan gelen kısım” etiketi |
| — | Cesium OSM Buildings, Google Open Buildings, GEBCO | — | — | **Kullanma:** OSM'den fazlası yok / Türkiye yok / çok kaba |
| — | Ara Güler, SALT fotoğrafları | Anlatı ilhamı | Telif / türev yasağı | Yalnız bağlantı |

---

## Açık kalanlar / doğrulanamayanlar

- **İBB Şehir Haritası'nın tarihî ortofoto katmanları için WMS/WMTS servisi** var mı, kullanım koşulu ne:
  site bu ortamdan açılmadı. Yıllar (1946, 1966, 1970, 1982, 2006…2020) yalnız arama özetinden.
- **İBB açık veri lisansı** (data.ibb.gov.tr/en/license): CC BY 4.0 uyumluluğu OSM vikisinden; lisans metni
  okunamadı. Portalda bina izi / kıyı çizgisi katmanı olup olmadığı **doğrulanamadı** (tarifede bina verisi
  ücretli satılıyor).
- **“Isometric Istanbul”un İBB 3B verisini hangi koşulla kullandığı** (haberler “açık 3B veri” diyor, tarife
  satış diyor). Kullanıcıya soru: İBB'ye ticari olmayan kullanım için izin yazısı istenmeli mi?
- **2026 İBB tarifesi:** okunan tarife 31.12.2025'e kadar geçerli.
- **Google 3D Tiles İstanbul kapsamı:** resmî kapsam haritası etkileşimli, metin listesi yok.
- **CORONA Atlas'ta İstanbul karesi** var mı; EarthExplorer'da İstanbul için hangi karelerin zaten taranmış
  (ücretsiz) olduğu: hesap gerektirdiği için bakılmadı.
- **HGM'nin 1953–57 fotoğrafları için ücret ve yayın izni:** makale arşivi anlatıyor, satış koşulunu değil.
- **Prost çizimlerinin çevrimiçi taraması** (Archiwebture bot duvarı) ve telif sahibinin kim olduğu (Prost'un
  mirasçıları mı, belediye mi).
- **Kennedy Caddesi dolgusunun genişliği ve yılları**, Yenikapı dolgusunun kesin bitiş tarihi.
- EMODnet'in İstanbul için daha ince HR-DTM karosu olup olmadığı; Boğaz'ın gerçek en derin noktasıyla
  karşılaştırma yapılmadı.
- Overpass'taki Fatih alanı `name=Fatih, admin_level=6` ile seçildi; sınırın doğru ilçe olduğu sayının
  büyüklüğünden çıkarıldı, ayrıca haritada bakılmadı.

---

## Kaynaklar

Erişim tarihi aksi yazılmadıkça **2026-12-20**. “(özet)” = sayfa açılamadı, bilgi arama motoru özetinden.

**Deney uç noktaları ve açık veri**
1. Overpass API — https://overpass-api.de/api/interpreter — D1; yanıt başlığı: “data … from www.openstreetmap.org … available under ODbL”; User-Agent olmadan 406.
2. Overture Maps, Buildings rehberi — https://docs.overturemaps.org/guides/buildings/ — kaynaklar, birleştirme kuralları, ODbL.
3. Overture Maps, atıf ve lisans — https://docs.overturemaps.org/attribution/ — “Buildings — License for theme: ODbL”.
4. Overture STAC kataloğu — https://stac.overturemaps.org/catalog.json — son sürüm 2026-12-16.0.
5. Microsoft Global ML Building Footprints README — https://github.com/microsoft/GlobalMLBuildingFootprints — CDLA Permissive 2.0; 2025-02-28 Türkiye 5,8 M.
6. Google Open Buildings — https://sites.research.google/open-buildings/ — kapsam bölgeleri (özet).
7. GEM-15 v1.1, Earth Engine kataloğu — https://developers.google.com/earth-engine/datasets/catalog/projects_climate-and-sustainability_assets_gem-15_v1_1 — açıklama, kıyas tablosu, CC BY 4.0, kapsam dışı ülkeler.
8. GEM-15 GCS deposu — https://storage.googleapis.com/storage/v1/b/climate-and-sustainability/o?prefix=gem-15_v1.1.0/p40_p20/ — karo adları ve boyutları; D4.
9. Batchu vd. (2026), *GEM-15: Global surface and terrain elevation models (15 meters)…*, EarthArXiv, doi:10.31223/X55N75 — katalogdaki künye (ön baskı açılmadı).
10. EMODnet Bathymetry WCS — https://ows.emodnet-bathymetry.eu/wcs?service=WCS&request=GetCapabilities&version=2.0.1 — kapsamlar, “Fees NONE / AccessConstraints NONE”; D3.
11. EMODnet DTM 2024 sürüm duyurusu — https://emodnet.ec.europa.eu/en/emodnet-bathymetry-dtm-2024-release — 1/16′, 22.032 anket (özet).
12. EMODnet DTM 2024 metaveri kaydı — https://emodnet.ec.europa.eu/geonetwork/srv/api/records/cf51df64-56f9-4a99-b1aa-36b8d7b743a1 — “DO NOT USE FOR NAVIGATION”.
13. GEBCO gridded bathymetry — https://www.gebco.net/data-products/gridded-bathymetry-data — GEBCO_2026, 15″, atıf biçimi.
14. Copernicus DEM (AWS Open Data) — https://registry.opendata.aws/copernicus-dem/ — mevcut altlık (bkz. 01).
15. Cesium OSM Buildings — https://cesium.com/platform/cesium-ion/content/cesium-osm-buildings/ — 350 M+ bina, üç ayda bir.
16. Cesium ion fiyatları — https://cesium.com/platform/cesium-ion/pricing/ — Community: ücretsiz, kişisel ve ticari olmayan.

**Google Photorealistic 3D Tiles**
17. Map Tiles API politikaları — https://developers.google.com/maps/documentation/tile/policies — önbellek, türetme, bindirme, video kuralları.
18. Google Maps Platform fiyat listesi — https://developers.google.com/maps/billing-and-pricing/pricing — Photorealistic 3D Tiles: 1.000 ücretsiz, 6,00 $ / 1.000.
19. Map Tiles API kullanım ve faturalama — https://developers.google.com/maps/documentation/tile/usage-and-billing — yalnız kök istek ücretli, 3 saatlik oturum, günde 10.000.
20. Photorealistic 3D Tiles — https://developers.google.com/maps/documentation/tile/3d-tiles — kök tileset, renderer şartı.

**İBB ve Türkiye kurumları**
21. İBB Harita Şube Müdürlüğü 2025 ücret tarifesi — https://uploads.ibb.istanbul/uploads/Harita_Sube_Mudurlugu_d22c561767.pdf — 3B kent modeli, LiDAR, DTM, ortofoto fiyatları; telif ve atıf koşulları (✔ okundu).
22. OSM vikisi, Istanbul — https://wiki.openstreetmap.org/wiki/Istanbul — İBB Açık Veri Lisansı “CC BY 4.0 ve ODC atıf lisanslarıyla uyumlu”.
23. İBB Açık Veri Portalı lisansı — https://data.ibb.gov.tr/en/license — (açılamadı).
24. İBB Şehir Planlama, Beyoğlu arşivi — https://sehirplanlama.ibb.istanbul/beyoglu-arsivi-haritalar/ — Şehir Haritası'ndaki ortofoto yılları (özet).
25. Erbay, A. Y. (2014), “Çok yüksek çözünürlüklü uydu görüntüleri kullanarak Taksim ve civarı değişiminin izlenmesi”, UZAL-CBS — https://uzalcbs.org/wp-content/uploads/2016/11/2014_057.pdf — İBB 1946/66/82, CORONA 1963–64 kapsamı ve 3–6 m (✔ okundu).
26. İBB/Bimtaş 3B kent modeli sunumu (ÇŞB CBS Günü, 2015) — https://webdosya.csb.gov.tr/db/cbsgunu/webmenu/webmenu15763.pdf — LiDAR 16 nokta/m², CityGML LOD3 (özet).
27. “Isometric Istanbul” haberi — https://www.24saatgazetesi.com/istanbulun-yapay-zeka-destekli-dijital-maket-haritasi-yayinlandi — İBB 3B İstanbul tabanı (özet).
28. TKGM 2025 BHİKPK fiyat listesi — https://www.tkgm.gov.tr/sites/default/files/2024-12/2025_BH%C4%B0KPK_Fiyat_Listesi.pdf — analog hava fotoğrafı 70,05 ₺ (özet).
29. “Eski tarihli hava fotoğrafları ve uydu görüntülerinin temini” — https://www.hukukihaber.net/eski-tarihli-hava-fotograflari-ve-uydu-goruntulerinin-temini-ve-yargilamada-kullanilmasi — HGM talep formu süreci (özet).
30. Roosevelt, C. H. (2024), “US Navy Aerial Photography Squadrons in Türkiye: American Interests in Cold War Cartography”, *Cartographic Perspectives* 103, doi:10.14714/CP103.1835 — https://cartographicperspectives.org/index.php/journal/article/download/1835/2297?inline=1 — HGM'deki 1953–57 arşivi, ölçekler, 1955 tarihî yarımada karesi (✔ okundu; makale CC BY-NC-ND 4.0).

**ABD kamu malı uydu fotoğrafları**
31. USGS veri kataloğu, Declass 1 (CORONA, ARGON, LANYARD 1960–72) — https://data.usgs.gov/datacatalog/data/USGS:EROS5e839febdccb64b3 — lisans: ABD kamu malı etiketi (✔ okundu).
32. USGS EROS, Declassified Satellite Imagery 1 — https://www.usgs.gov/centers/eros/science/usgs-eros-archive-declassified-data-declassified-satellite-imagery-1 — ücretsiz indirme, kare başına 30 $ tarama, bulut uyarısı (özet; site 403).
33. CORONA (uydu) — https://en.wikipedia.org/wiki/CORONA_(satellite) — KH-4B 1,8 m.
34. CORONA Atlas & Referencing System (Arkansas Ü. CAST) — https://corona.cast.uark.edu/ — ortorektifiye CORONA, CC BY-SA 4.0.

**Prost, Menderes, kıyı**
35. Bilsel, C. (2011), “‘Les Transformations d'Istanbul’: Henri Prost's planning of Istanbul (1936–1951)”, *A|Z ITU Journal* 8(1): 100–116 — https://www.az.itu.edu.tr/jfa/article/download/639/612/1778 — plan ölçekleri, arşiv künyeleri (✔ okundu).
36. Henri Prost — https://en.wikipedia.org/wiki/Henri_Prost — 1874–1959.
37. Gül, M., “Menderes Dönemi İstanbul'unda İmar Hareketleri ve Arka Planı”, *İstanbul Tarihi* — https://istanbultarihi.ist/assets/uploads/pdf/menderes-donemi-istanbulunda-imar-hareketleri-ve-arka-plani-325.pdf — Vatan Cd. 1957/60 m, Kennedy ve Ragıp Gümüşpala sahil yolları (✔ okundu).
38. Marmara Ü., “1956–1960 yılları arası Karaköy–Beşiktaş sahil şeridinde imar faaliyetleri” — https://openaccess.marmara.edu.tr/entities/publication/d8c1fbb1-ecc1-4097-9b18-cd255867ac35 — (özet).
39. Kennedy Avenue — https://en.wikipedia.org/wiki/Kennedy_Avenue — 13 km, Sirkeci–Bakırköy, surlar boyunca.
40. Köprü ve tünel tarihleri (Wikipedia): Bosphorus Bridge, Fatih Sultan Mehmet Bridge, Galata Bridge, Atatürk Bridge, Golden Horn Metro Bridge, Yavuz Sultan Selim Bridge, Marmaray, Eurasia Tunnel — https://en.wikipedia.org/wiki/Bosphorus_Bridge vb. (✔ bilgi kutuları okundu).
41. Golden Horn — https://en.wikipedia.org/wiki/Golden_Horn — temizlik iki evrede (1980'ler, 1990'lar).
42. “Coastline changes and their implications for land use in coastal region of İstanbul between 1987 and 2007” — https://acikbilim.yok.gov.tr/handle/20.500.12812/616874 — 1.223 ha dolgu (özet).
43. Hürriyet, “İstanbul'da dolgu alanlar 2.55 km²'ye ulaştı” — https://www.hurriyet.com.tr/ekonomi/istanbulda-dolgu-alanlar-2-55-kmye-ulasti-40inci-ilce-oldu-40574703 — 2000–2017 (özet).
44. Yenikapı dolgu alanları: bianet — https://bianet.org/haber/denizde-tarih-e-karsi-miting-141593 (~578.000 m² plan); Gazete Vatan — https://www.gazetevatan.com/gundem/yenikapi-ilk-mitingine-hazirlaniyor-618333 (673.000 m²) — (özet).

**Fotoğraf arşivleri**
45. SALT Araştırma hak beyanı — https://saltresearch.org/discovery/custom/90GARANTI_INST-90SALT_VU1/html/salt/info_rights_en.html — CC BY-NC-ND 4.0, ticari istek e-postayla (✔ okundu).
46. Ara Güler — https://en.wikipedia.org/wiki/Ara_G%C3%BCler; arşiv haberi https://www.haberturk.com/yuz-binlerce-foto-bir-hayat-ara-guler-2296069 — arşivin durumu, lisans yok (özet).
