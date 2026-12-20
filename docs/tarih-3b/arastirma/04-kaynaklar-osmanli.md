# 04 — Kostantiniyye (1453–1923): görsel ve mekânsal kaynaklar

2026-12-19 · araştırma süresi yaklaşık 1,5 saat (ağ kısıtlı; aşağıdaki nota bakın) · 72 kaynak (25+ asgari)

> **Ağ notu (dürüstlük için):** Bu oturumda WebFetch yalnız Wikipedia/Wikimedia Commons sayfalarını açabildi;
> SALT, BnF Gallica, Leiden, LoC, Harvard/MIT GeoData, Archnet, istanbultarihi.ist, DergiPark gibi sitelerin
> sayfaları **doğrudan okunamadı**. Bu sitelerden gelen bilgiler arama motoru özetlerinden alındı ve
> kaynak listesinde “(özet)” diye işaretlendi. Görüntü boyutları ve lisanslar ise Commons API'siyle
> **bizzat ölçüldü** (bkz. Denemeler). Arama kotası gece yarısı doldu; bazı ayrıntılar bu yüzden açık kaldı.

---

## Kısaca

1. **Bina bina doku ancak 1900 civarı için gerçekten kurulabilir.** Goad sigorta planları (1904–06, 1:600),
   Alman Mavileri (1913–14, 1:1000/1:500) ve Pervititch paftaları (1922–45) parsel ve bina izini, malzemeyi
   (ahşap/kâgir), kat sayısını, çatıyı, çıkmaları (cumba) gösteriyor. Goad'un Stamboul paftaları ve
   Pervititch'in ~175 paftası **kamu malı** olarak Commons'ta, yüksek çözünürlükte (6.000–8.000 px) duruyor.
2. **18. yüzyıl için iskelet var, ev yok.** Kauffer–Lechevalier planı (1776, düzeltilmiş 1786) şehrin ilk
   ölçümlü planı; ana yollar, mahalle adaları, simge yapılar güvenilir. Tek tek evler yok. BnF taraması
   8.475 px, İsrail Millî Kitaplığı taraması **15.925 × 11.193 px TIFF**, ikisi de kamu malı.
3. **16. yüzyıl siluet ve simge yapı düzeyinde kurulabilir, sokak ve ev düzeyinde ancak “temsilî”.**
   Lorichs panoraması (1559, 11,4 m, 21 levha) Galata'dan bakan gerçek bir gözlem; Matrakçı'nın 1537 minyatürü
   “topolojik olarak doğru, ölçek olarak bozuk” (akademik ölçüm). Ölçülü plan yok.
4. **Hazır georeferanslı (haritaya oturtulmuş) katmanlar var ama azdır:** Harvard Harita Koleksiyonu 1821, 1853,
   1882 (Stolpe) ve 1922 planlarını GeoTIFF olarak yayımlıyor; Istanbul Urban Database Pervititch ve hava
   fotoğraflarını üst üste koyuyor (lisansı belirsiz). Goad ve Pervititch'i biz kendimiz oturtmalıyız
   (Allmaps/QGIS; birkaç gün iş).
5. **Fotoğraflar 1850'lerden itibaren 3B için altın değerinde:** LoC'deki II. Abdülhamid albümleri
   (1.819 fotoğraf, “bilinen kısıtlama yok”), Sébah & Joaillier'in Galata Kulesi panoraması (LoC, 7.581 px),
   NGA'daki Robertson–Beato 1857 panoraması (CC0), Getty'deki Berggren panoraması (Open Content).
6. **Şehir yangınlarla birkaç kez yeniden yazıldı** (1633, 1660, 1782, 1856, 1865, 1870…). Bu, “1900'ün dokusunu
   1600'e taşımanın” neden yanlış olacağını ve aynı zamanda dönemler arası **dönüşüm animasyonunun** neden
   anlatıya değer katacağını gösteriyor (1865 Hocapaşa yangınından sonra ızgara sokaklar).
7. **Yeni ve işimize yarayan keşifler:** Marmara Ü. **Istanbul Time Machine** (2025–2028, Eminönü 1880–1920 3B);
   Pervititch'in bir adasını LOD3 glTF/IFC'ye çeviren açık kaynaklı **HUMS** deposu (MIT lisansı);
   tarihî haritadan SAM ile bina izi çıkaran **TimeWalk Map_Reader** iş akışı; etiketlerden georeferans yapan
   **MapAnchor** (2026).
8. **Önerim:** Kostantiniyye dönemi için iki kip: **“1900 — kanıtlı doku”** (Goad + Pervititch + fotoğraf, bina bina)
   ve **“1559 — Sinan silueti”** (Lorichs + Matrakçı + ayakta duran yapılar, evler temsilî). 18. yüzyıl ise
   Kauffer iskeletiyle ara geçiş.

---

## Bulgular

### 1. Haritalar ve planlar (kronolojik)

Sütunlar: **Ölçek** (kâğıt ölçeği), **Doğruluk** (bina/sokak konumu ne kadar güvenilir), **Erişim**
(çevrimiçi yer + çözünürlük, ölçtüğüm yerlerde “✔ölçüldü”), **Lisans**, **Georef.** (haritaya oturtulmuş
sürüm var mı).

| Eser | Tarih | Kapsam | Ölçek | Doğruluk / ne verir | Erişim, çözünürlük | Lisans | Georef. |
|---|---|---|---|---|---|---|---|
| Buondelmonti tipi görünüm → **Vavassore** ağaç baskısı | özgün ~1478–81, baskı ~1520–35 (tarih tartışmalı) | Suriçi + Galata, kuşbakışı | yok | Fetih sonrası ilk tasvirlerin kopyası; şematik, simgesel. Braun–Hogenberg'in kaynağı. Yapılar “tip”, konumlar kaba. | Commons'ta birçok tarama; Heidelberg'de Effenberger incelemesi | kamu malı | yok |
| **Matrakçı Nasuh**, *Beyân-ı Menâzil* İstanbul ve Galata minyatürü | 1537 | Suriçi, Galata, Haliç | yok | Akademik ölçüm: **planimetrik doğruluk zayıf, topolojik doğruluk iyi** (yapıların birbirine göre yeri doğru). Ayasofya, Hipodrom, sütunlar, Eski Saray, Galata Kulesi tanınır. | İ.Ü. Nadir Eserler TY 5964 (kurumda dijital erişim bulunamadı); Commons 1.454 × 2.098 px ✔ölçüldü, ayrıntı kırpmaları; 2015 MASA tıpkıbasımı | eser kamu malı; Commons taraması PD etiketli, kaynağı zayıf (imageshack) | yok |
| **Piri Reis**, *Kitâb-ı Bahriye* İstanbul haritası | özgün 1521/1525; Walters nüshası 17. yy | Suriçi, Haliç, Galata (denizci gözü) | yok | Kıyı, limanlar, surlar; şematik. | Walters W.658 fol. 370b; Commons 1.235 × 1.800 px ✔ölçüldü | Walters sitesi CC BY-NC-SA 3.0 diyor, Commons PD diyor → **dikkat** | yok |
| **Braun–Hogenberg**, *Byzantium nunc Constantinopolis* | 1572 (Civitates I) | kuşbakışı tüm şehir | yok | Vavassore türevi; 16. yy Avrupa imgesi, gözlem değil. Anlatıda “Avrupa'nın gözü” olarak değerli. | Princeton/Stanford taraması Commons'ta **8.000 × 5.875 px TIFF** ✔ölçüldü | kamu malı | yok |
| **Kauffer** (– Lechevalier) *Plan de la ville de Constantinople et de ses faubourgs* | ölçüm 1776, düzeltme 1786; 1812/1819 Barbié du Bocage baskıları | Suriçi, Galata–Pera, Üsküdar, Haliç kıyıları | büyük ölçek (kesin değer bulunamadı) | **Şehrin ilk “bilimsel” (ölçümlü) planı** (Pedley 2012). Ana yollar, mahalle adaları (bloklar), cami ve simge yapılar. Tek ev yok. Pedley 1776 ölçümünün aceleye geldiğini, 1786 düzeltmesinin asıl güvenilir olduğunu yazıyor. | BnF (Gallica) → Commons **8.475 × 6.004 px** ✔ölçüldü; NLI Eran Laor → Commons **15.925 × 11.193 px TIFF (415 MB)** ✔ölçüldü; ayrıca 16.782 × 13.849 px “Plan de Constantinople” ✔ölçüldü; SALT'ta 1786/1815/1819 kayıtları | kamu malı | Harvard'ın 1821 “Plan de Constantinople”ı (Kauffer türevi olabilir, doğrulanmadı) georeferanslı |
| **Melling**, *Plan de la ville de Constantinople…* (Voyage pittoresque içinde) | 1809–1819 | şehir + Boğaz topografik planı | — | Kauffer tabanlı; asıl değeri görünümlerinde (aşağıda) ve **“resimleri çizdiği noktalar” haritasında** (kamera konumu!). | Commons 2.000 × 1.248 px ✔ölçüldü (travelogues.gr); Teylers Müzesi | kamu malı | yok |
| **Moltke** *Karte von Constantinopel, den Vorstädten und der Umgegend* | ölçüm 1836–37, Berlin 1842 | Suriçi, Haliç, Boğaz'ın bir kısmı | 1:25.000 (Kew kaydı; başka kaynak 1:100.000 diyor, çelişki) | II. Mahmud'un isteğiyle Prusya kurmayı Moltke. 2024 Springer çalışması 1914 Alman Mavisi'yle 29 ortak noktada karşılaştırmış. | National Archives (Kew); Harvard'da Moltke'den indirgenmiş 1849 Boğaz paftası georeferanslı | kamu malı | **kısmen (Harvard 1849)** |
| “Constantinople = Stambol” (Davies/Hellert) | 1853 | şehir | — | Kırım Savaşı dönemi turist/askerî plan. | Harvard GeoTIFF | erişim “Public” (özet) | **✔ Harvard, ED50 UTM 35N** |
| **Stolpe**, *Plan von Constantinopel mit den Vorstädten…* | 1863 (1:10.000?), 1866, 1880, **1882 (1:15.000)** | Suriçi, Galata–Pera, Üsküdar, Haliç | 1:15.000 (1882) | Osmanlı makamlarının katkısıyla hazırlanmış ayrıntılı sokak planı; **etnik yerleşim alanlarını** gösteriyor (Harvard metaverisi). Sokak ağı güvenilir, bina yok. | UWM taraması Commons **8.654 × 7.008 px** ✔ölçüldü; BnF 1880 baskısı **8.901 × 7.429 px** ✔ölçüldü; SALT; Columbia MCID | kamu malı | **✔ Harvard GeoTIFF (1882)** |
| **Goad**, *Plan d'assurance de Constantinople* | Vol. I Stamboul Eylül 1904; Vol. II Pera & Galata Aralık 1905; Vol. III Kadıköy Nisan 1906 | Suriçi'nin ticari çekirdeği (Eminönü–Mahmutpaşa–Beyazıt–Sultanahmet; paftalar 1–20), Pera–Galata (24–30, 35–45), Kadıköy (51–64) | **1:600** paftalar, 1:3.600 anahtar planlar (Kadıköy için 1:1.200 diyen kaynak da var) | **Bina bina:** sigorta planı; malzeme renkle, kat sayısı rakamla, parsel/kapı numarası, yangın duvarları (Goad standardı; İstanbul paftalarında bu oturumda görsel kontrol yapılamadı, Commons 429 hatası). Yalnız sigortalanan ticari/yoğun alanlar; Suriçi'nin batısı ve mahalle içleri **yok**. | Commons'ta BnF taramaları, ör. pafta 11 **6.366 × 7.664 px** ✔ölçüldü, Stamboul anahtar planı 6.380 × 7.689 ✔ölçüldü; Archnet'te tam takım; MIT Dome; IFEA envanteri | eser kamu malı (Goad ö. 1910); **MIT Dome taramaları “All rights reserved”**, BnF/Commons taramaları PD | yok (bulunamadı) |
| **Alman Mavileri** (Deutsches Syndikat für städtebauliche Arbeiten) | 1913–14 | Suriçi'nin tamamı + Eyüp, Beyoğlu, Beşiktaş, Kadıköy, Üsküdar | **1:1000 ve 1:500**, renkli, 66 × 100 cm paftalar | Üçgenleme ağına oturan, **o güne dek en doğru** büyük ölçekli harita; 1925'te kadastronun temeli oldu (istanbultarihi.ist, özet). Bina izi düzeyinde olduğu yaygın biliniyor; bu oturumda pafta görülemedi. | Atatürk Kitaplığı (14.808 harita, 6.000+ dijital; Mavilerin çevrimiçi olup olmadığı **doğrulanamadı**); Dağdelen 2006 İBB kitabı; Bilgi Ü. Silahtarağa Arşivi | Osmanlı devlet eseri, 100 yılı aşkın → kamu malı olması beklenir; **kurumun tarama kullanım koşulu bilinmiyor** | Springer 2024 çalışması georeferans yapmış, veri paylaşımı belirsiz |
| **Necip Bey** haritaları (*İstanbul Rehberi*, Şehremaneti Harita Şubesi) | çizim 1914–18, Viyana Hölzel baskısı 1918 | şehir + Boğaz köyleri (paftalar) | 1:5000 (bir pafta); 1:2000 iddiası **doğrulanmadı** | Osmanlıca adlı, mahalle adlarıyla; sokak/mahalle düzeyi. | SALT'ta pafta pafta (ör. Anadolu sayfiye 1:5000), IRCICA Açık Erişim | kamu malı (beklenir) | yok |
| **Pervititch**, *Plan cadastral d'assurances* | 1922–45 (243 pafta); Nirven ile 1946–50 devamı | Stamboul (Suriçi'nin büyük kısmı), Beyoğlu, Beşiktaş, Şişli, Kadıköy, Üsküdar | 1:600 büyük plan, 1:2.400 indirgenmiş (dosya adından) | **En zengin bina verisi:** lejandı (aşağıda) yapım türü, kat yüksekliği, duvar/açıklık, çatı ve çıkma (cumba) gösteriyor. 1918 sonrası dokuyu verir (Osmanlı'nın son yılları ve erken Cumhuriyet). | Commons'ta ~175 dosya (Fatih 81, Beyoğlu 26, Beşiktaş 21, Kadıköy 19, Şişli 16, Üsküdar 7) ✔sayıldı; lejand 3.000 × 3.672 px ✔ölçüldü; SALT Pervititch arşivi; Atatürk Kitaplığı kataloğu; 2000 Tarih Vakfı–Axa Oyak kitabı | Pervititch ö. 1945 → kamu malı; **SALT bazı kayıtlarda CC BY-NC-ND 4.0 yazıyor** (taramanın lisansı) | Istanbul Urban Database'de katman olarak var (indirme/lisans belirsiz); Şen 2020 Eminönü'nün dört mahallesini elle CBS'ye aktardı |
| **Ayverdi**, *19. Asırda İstanbul Haritası* | 1958 (İstanbul Enstitüsü) | Suriçi, mahalle mahalle | paftalar 1:20.000 (bir katalog) | **Bir yeniden kurma** (tarihçinin derlemesi): 19. yy mahalle, cami, mescit, tekke konumları. Birincil kaynak değil ama mahalle adlarını yerine koymak için eşsiz. | IRCICA Açık Erişim (1978 baskısı), SALT pafta çizimleri | **telifli olabilir** (Ayverdi ö. 1984 → 2054'e dek); yalnız başvuru kaynağı | yok |
| Plan d'ensemble (Guédik-Pacha) | 1922 | şehir | — | Cumhuriyet eşiği; demiryolu, tramvay, elçilikler. | Harvard GeoTIFF | erişim “Public” | **✔ Harvard** |

**Hüseyin Ekrem?** İstekte geçen bu adla bir harita bulunamadı; Ekrem Hakkı Ayverdi kastedilmiş olabilir. Doğrulanmadı.

#### Pervititch lejandı ne kodluyor (Commons'taki 1923 Stamboul lejandını bizzat okudum)

Lejand sayfasının başlıkları: **Genres de constructions** (yapım türleri: kâgir sınıfları pembe/kırmızı tonlarda,
ahşap ve karma türler ayrı simgeyle), **Classes**, **Murs et fenêtres** (duvar ve açıklıklar: yangın duvarı,
kepenkli pencere vb.), **Saillies, toitures & superstructures** (çıkmalar = cumba, çatı türleri, üst yapılar),
**Hauteurs & étages** (yükseklik ve kat), **Rues et numéros**, **Abréviations** (fırın, han, cami, çeşme, kilise…)
ve alfabetik sokak/cami/kilise dizini. Yani her parsel için **taban izi + malzeme + kat sayısı + çatı + cumba**
okunabilir: bu, kodla 3B ev üretmek için gereken parametrelerin neredeyse tamamı. Açık kaynaklı HUMS projesi
Kadıköy'deki 147. adayı tam bu kodlarla (ör. `MB` tuğla duvar, `2½` kat, `Tt.` kiremit teras çatı,
`V.T.` Türk tonozu) LOD3 modele çevirmiş (bkz. Denemeler).

### 2. Panoramalar, gravürler, resimler (görsel tanıklar)

| Eser | Tarih | Ne gösterir | Güvenilirlik | Erişim, çözünürlük | Lisans |
|---|---|---|---|---|---|
| **Melchior Lorichs (Lorck)**, *Prospect of Constantinople* | 1559 (Fischer 1561 diyor) | Galata/Pera'dan Haliç'e bakan 11,4 m panorama: Süleymaniye inşaat sonu, Fatih Camii + Bozdoğan Kemeri, Ayasofya, Topkapı, Sarayburnu, **Kasımpaşa tersanesi**, Haliç kıyı dokusu, gemiler | Westbrook–Dark–van Meeuwen (JSAH 2010): **görme ızgarasıyla** çizilmiş olabilir; birçok yapı bugünkü topoğrafyayla eşleştirilmiş; alegorik ekler var. 16. yy için en iyi gözlem kaynağı. | Leiden BPL 1758, 21 çizim, 42,5 × 1143 cm, ayrı ayrı dijital kayıtlar + IIIF; Commons'ta 1902 tıpkıbasımından levhalar (sitemiz bunları zaten kullanıyor) | eser kamu malı; Leiden taramasının hak beyanı **doğrulanmadı** (Leiden'in birçok kaydı “Public Domain Mark”) |
| **Cornelius Loos**, üç İstanbul panoraması | 1710–11 | 18. yy başı silueti, Boğaz, donanma | İsveç kralı için askerî ressam; gözlem. Çoğu 1713'te kaybolmuş. | Nationalmuseum Stockholm (NMG B 5-12/2000, 8 birleşik levha); Ådahl kitabı | eser kamu malı; müze görüntü koşulu doğrulanmadı |
| **Melling**, *Voyage pittoresque de Constantinople et des rives du Bosphore* | levhalar 1809–1819 (çizimler 18. yy sonu) | 48 görünüm + 3 harita: Hipodrom, Tersane, Eyüp'ten liman, Kız Kulesi'nden şehir, Boğaz yalıları | Çok ayrıntılı, “gerçeği yansıtma çabasıyla aşırı ayrıntı” (çağdaş eleştiri); Pamuk: “İstanbullu gibi gördü”. Bina bina okumaya elverişli. | Commons'ta levhalar + IA PDF; Teylers Müzesi | kamu malı |
| **Allom & Walsh**, *Constantinople and the Scenery of the Seven Churches of Asia Minor* | 1838 | 92 levha: çarşılar, hanlar, çeşmeler, kahvehaneler, Boğaz | Romantik, sahneler süslenmiş; mekân ve kalabalık için iyi, ölçü için değil | NYPL Digital Collections (2018 dijitalleştirme), HathiTrust, Gutenberg #49691 | kamu malı |
| **Amedeo Preziosi** suluboyaları | 1840'lar–1882 | sokak hayatı, kıyafet, kahvehane, renkli | Renk ve insan için değerli; mimari ikincil | V&A, British Museum, UK Government Art Collection | kamu malı (ö. 1882) |
| (İstekte geçen “Pertev”) | — | — | Kimliği bulunamadı; doğrulanmadı | — | — |

### 3. Eski fotoğraflar (1850–1920)

| Koleksiyon | Tarih | Ne işe yarar | Erişim | Lisans |
|---|---|---|---|---|
| **James Robertson** (– Felice Beato) | 1853–1857 | En eski fotoğraf panoramaları; Seraskerlik Kulesi'nden 1857 panorama | NGA (Robertson–Beato 1857, **CC0**); Getty (1853 tekil görüntüler, **Open Content**); CCA | CC0 / Open Content |
| **Guillaume Berggren** | 1860'lar–1900'ler | Galata Kulesi'nden panoramalar, köprü | Getty (~1870 panorama, Open Content); Moderna Museet; DAI İstanbul cam negatifleri | Getty: Open Content |
| **Abdullah Frères** | 1858–1899 | ~1880 6 ve 8 parçalı panoramalar; II. Abdülhamid albümleri | Commons'ta 8 parçalı panorama **6.013 × 581 px** ✔ölçüldü (müzayede kopyası, düşük); LoC | kamu malı (son kardeş ö. 1918) |
| **Sébah & Joaillier** | 1880'ler–1900'ler | **Galata Kulesi'nden panorama** (LoC, Commons **7.581 × 732 px TIFF** ✔ölçüldü); ahşap ev fotoğrafları (“18. yy İstanbul ahşap evi”); 48 fotoğraflık albüm (BnF) | LoC, BnF→Commons, Google Arts & Culture | LoC: kamu malı |
| **LoC II. Abdülhamid Koleksiyonu** | 1880–1893 | 51 albüm, **1.819 fotoğraf**: okullar, kışlalar, camiler, çarşı, liman | loc.gov, hepsi dijital | kayıtların çoğunda “No known restrictions on publication”; her kayıt ayrı kontrol |
| **Getty Research Institute, Pierre de Gigord** | 1850–1930 | 6.000+ Osmanlı dönemi fotoğrafı | Getty dijital koleksiyon | Open Content (çoğu; tek tek kontrol) |
| **SALT Araştırma** | 19.–20. yy | fotoğraf, kartpostal, harita; Flickr Commons'ta da | archives.saltresearch.org | kayıt kayıt değişir (CC BY-NC-ND 4.0 görülen kayıtlar var) |

**3B için fotoğrafın önemi:** fotoğraflar bina oranlarını, cumba sıklığını, çatı eğimini, sokak genişliğini
ve kalabalığı **ölçülebilir** biçimde gösterir. Panoramalar (Galata Kulesi, Seraskerlik/Beyazıt Kulesi) aynı
noktadan farklı yıllarda çekildiği için **dönem karşılaştırması** için eşsizdir.

### 4. Şehir dokusu ve tipoloji (3B üretimin “kural kitabı”)

| Konu | Bilinen (kaynaklı) | Bizim için kural önerisi |
|---|---|---|
| **Ahşap konut** | Taş/tuğla zemin + 1–2 ahşap karkas üst kat + eğimli çatı; üst kat sokağa taşar, pencere çoktur; iç plan sofalı (Kuban 2010, Goodwin 1971 → Wikipedia). İstanbul'un silueti 20. yy'a dek ahşaptı; 1920'lerden itibaren betona döndü (Google Arts & Culture “Ahşap İstanbul”). 18. yy sonunda D'Ohsson: evler çoğunlukla 1–2 kat, nadiren 3; dış cephe sade (arama özeti; birincil kaynakla doğrulanmalı). | 16–18. yy: 1–2 kat, sade cephe, kiremit kırma çatı. 19. yy sonu: 2–3 kat, cumbalı, daha dik çatılar (19. yy sonu İsviçre/Avusturya etkili dik çatılar: arama özeti). Kat sayısı 1900 için Goad/Pervititch'ten okunur. |
| **Cumba** | Üst katlarda alttan desteksiz, payandalı çıkma; ahşap mimarinin karakteri (Vikipedi, kaynaksız taslak; TDV İA maddesi var). Pervititch lejandında “Saillies” ayrı kategori. | 1900 kipi: Pervititch'teki çıkma işaretinden; önceki dönemler: olasılıkla (temsilî). |
| **Mahalle** | Mahalleler cami/kilise/sinagog çevresinde örgütlendi; Türk mahalleleri Anadolu'daki çıkış yerlerinin adını aldı (Aksaray, Karaman, Çarşamba). 18. yy Suriçi mahalleleri haritalandı (Bekman 2023). 1546 Vakıf Tahrir Defteri (Barkan–Ayverdi neşri) mahalle ve vakıf yapılarını sayıyor; ama geometri yok. | Mahalle = cami/mescit merkezli çıkmaz sokaklı küme. Konumlar Ayverdi + Kauffer'den. |
| **Külliye** | Cami + medrese + imaret + hamam + sebil + kervansaray; Fatih ve Süleymaniye külliyeleri mahallenin çapası. | Simge yapı modülü olarak elle/parametrik (bkz. 08). |
| **Çarşı, bedesten, han** | Kapalı çarşılar ve bedestenler Kapalıçarşı'ya dönüştü; 1660 yangını sonrası Mısır Çarşısı ve Yeni Cami. Goad'un Stamboul paftaları tam bu ticaret bölgesini (Mahmutpaşa, Tahtakale, Çakmakçılar) kapsıyor. | Hanlar (avlulu kâgir bloklar) Goad'dan birebir. |
| **Yangınlar** | 1633–1698 arası mahalleler 21 kez yandı; **1633 Cibali** (şehrin ~1/5'i, Kâtip Çelebi); **1660** (şehrin ~2/3'ü, 49 saat; sonrası taş saray yapıları, Yeni Cami); 1682–83 (2 ayda 6 büyük yangın, 3.000+ ev); **1756** ve **1782** Cibali (Tarihî Yarımada'nın ~2/3'ü); **1856 Aksaray**; **1865 Hocapaşa** (İBB tablosu: 1.007 bina; yanık alanda ahşap yasaklandı, kâgir teşvik, düz geniş sokaklar); **1870 Pera**; **1912 Sultanahmet**. 1626 ve sonraki fermanlar kâgir istedi ama uygulanmadı. 1918 Fatih–Cibali yangını büyük boşluklar bıraktı (bu oturumda kaynakla **doğrulanmadı**). | Dönüşüm animasyonu: yangın → boşluk → ızgara sokak + kâgir. 1900 kipi ile 1925 Pervititch arasındaki farkın bir kısmı 1918 yangınıdır: Pervititch'i 1900'e taşırken dikkat. |
| **Nüfus** | 1453: ~45.000; 1477/78 sayımı İstanbul + Galata ~80.000 (16.324 hane); 16. yy ortası ~500.000 (100.000+ hane, ~%60 Müslüman); 18. yy gezgin tahminleri 300.000–700.000; 1885 ~850.000 (Çelik 1986); 1900 ~943.000 (Chandler); 1927 sayımı 794.444. 1477'den sonra tam sayım yok; rakamlar tahmin. | Ev sayısı ≈ hane sayısı / (1–2 hane/ev): 16. yy ortası için **~50–100 bin konut** mertebesi (kaba tahmin, bizim). Telefon bütçesi için bu sayı belirleyici (bkz. 14). |
| **Renkler** | Kurşun kaplı kubbeler (gri), kiremit çatılar (kızıl), ahşap cephe (boyasız/koyu ya da boya) yaygın anlatı. Gayrimüslim evlerinin koyu renge boyanması kuralı **doğrulanamadı** (yalnız kıyafet renk kuralları belgeli); 18. yy yapı kuralları vaka vaka çıkarıldı (İTÜ JFA 2016). | Renkleri tek kaynağa dayandırmayalım: Preziosi/Allom renkli baskıları + erken renkli fotoğraf (fotokrom) ile kalibre; “temsilî” etiketi. |
| **Galata, Tersane, Üsküdar, Eyüp** | Galata surları Fetih sonrası yıkıldı, Frenk topluluğu; Kasımpaşa Tersanesi (Lorichs'te görünür), yılda 40–50 kadırga; Üsküdar'da Sinan'ın Mihrimah (1548) ve Şemsi Paşa (1581) camileri; Eyüp Sultan (1458) ilk cami. Galata Köprüsü: 1845 ahşap dubalı, 1875 demir dubalı (480 m), 1912 iki katlı çelik. | Her dönemin “imza nesnesi”: 1559 tersane + kadırgalar; 1900 köprü + vapurlar + tramvay (atlı 1871, elektrikli 1914). |

### 5. Sayısallaştırma, CBS ve 3B çalışmaları

| Proje | Kim, ne zaman | Ne yapıyor | Bize ne yarar | Erişim |
|---|---|---|---|---|
| **Istanbul Time Machine** | Marmara Ü. Nüfus ve Sosyal Araştırmalar Enst., Humanities DataLab; 2025–2028; Time Machine ağına katıldı | Tarihî Yarımada mahalleleri 1880–1920, gazeteler (1880–1940) yapay zekâyla işlenip kişiler/yerler/binalar 3B modele bağlanıyor; **ilk alan Eminönü, 1900'ler başı**; VR ve oyunlaştırma planı | Aynı dönem ve aynı alan! İş birliği ya da veri paylaşımı adayı. 3B model henüz yayımlanmadı. | proje sayfası; model kamuya açık değil |
| **Istanbul Urban Database** | Nil Tuzcu (MIT) vd.; Harvard Mellon Urban Initiative | Pervititch, Osmanlı haritaları (Harvard), hava fotoğrafları; saydamlıkla üst üste bindirme; API olarak dışa aktarım “geliştiriliyor” (özet) | Georeferanslı Pervititch'i görmek; bizim georeferansımızı doğrulamak | istanbulurbandatabase.com; lisans belirsiz |
| **Harvard Map Collection georasterleri** | Harvard (MIT GeoData üzerinden) | 1821, 1853, 1882 Stolpe, 1922, ~1900 Boğaz: GeoTIFF | **Hemen kullanılabilir** sokak altlığı (1853/1882) | GeoTIFF indirme (özet) |
| Şen 2020, *e-Perimetron* 15(3) | — | Eminönü'nün dört mahallesi Pervititch'ten elle CBS'ye; geçmiş–bugün karşılaştırması | Yöntem örneği, malzeme bölütleme | açık erişim |
| Pervititch + CycleGAN / bölütleme (Estoa dergisi) | — | Pervititch paftalarını “uydu görüntüsü benzeri”ne çeviren karşılıklı dönüşüm, anlamsal bölütleme | Otomatik bina izi çıkarma fikri | açık erişim |
| Moltke 1836 ↔ Alman Mavisi 1914 doğruluk çalışması (Springer, *Arab. J. Sci. Eng.* 2024) | — | 29 ortak noktayla Helmert/afin, MapAnalyst; Galata Kulesi merkezli üçgenleme (Fransız, 1911) | İki haritanın konum hatası hakkında fikir; hata değerleri bu oturumda okunamadı | yayıncı sitesi |
| **HUMS — Pervititch 1923 Block 147** (GitHub `1lker/hums-project`) | İlker Yörü, 2025–26 ders projesi | Pervititch kodlarından (malzeme, kat, çatı, tonoz) **LOD3 BIM + glTF + IFC** | Pervititch → 3B **kural tablosu** hazır; Python, MIT lisansı | açık kaynak |
| **TimeWalk Map_Reader** (GitHub) | TimeWalk (Manhattan/Philadelphia 1776'yı Unreal'da kuruyor), 2026 | Georeferanslı tarihî haritadan **SAM ile bina izi** çıkarma + QGIS/PostGIS; kural: *ayakta kalan binalarda bugünkü OSM izi, yıkılmışlarda harita mürekkebi* | Tam bizim Goad/Pervititch işimiz için hazır iş akışı | açık depo (lisans dosyası görülmedi) |
| **Allmaps** (GitHub `allmaps/allmaps`, ★157) | Hollanda | IIIF haritaları tarayıcıda georeferanslama ve gösterme | Leiden/BnF IIIF görüntülerini indirmeden oturtmak | açık kaynak |
| **MapAnchor** (Moravian Library, 2026) | Çek Kültür Bakanlığı fonu | Haritadaki yer adı etiketlerinden (OCR ya da elle) otomatik georeferans; GeoNames | Kauffer/Stolpe gibi bol etiketli planlarda hızlı kaba oturtma | Apache-2.0 |
| Süleymaniye lazer taraması (ISPRS 2019, BİMTAŞ; ISPRS 2025) | İBB şirketi, İTÜ | Süleymaniye külliyesinin nokta bulutu, VR | Simge yapı doğruluğu için başvuru (bkz. 08); veri açık değil | makale |
| 18. yy Suriçi mahallelerinin tespiti ve haritalanması (Bekman 2023, *Kadim*) | — | 1730–1787 mahalle konumları | 18. yy kipinde mahalle adları | açık erişim |
| Stanford MapOE / ORBIS benzeri | Stanford | İmparatorluk ölçeğinde ağ modeli; kent içi değil | Yaramaz (ölçek farklı) | — |

**Not:** Osmanlı İstanbulu için kent ölçeğinde, kamuya açık, bina bina bir 3B model **bulunamadı**. Bu hem bir
boşluk hem bir fırsat: 1900 Eminönü'yü Goad'dan kurarsak Türkçe web'de ilk olabilir (iddia değil, gözlem).

### 6. Hangi yüzyıl için ne kadar güvenle kurabiliriz?

Ölçek: ●●●●● çok güvenli (ölçülü, bina bina kaynak) · ●●●○○ makul (ölçülü iskelet + tipoloji) ·
●○○○○ temsilî (yalnız görsel tanık ve genel bilgi).

| Katman | 16. yy (≈1559, Sinan dönemi) | 18. yy (≈1780) | 19. yy sonu (≈1900) |
|---|---|---|---|
| Kıyı çizgisi | ●●●○○ (bugünkü + Bizans bilgisi; Haliç dolguları sonradan) | ●●●●○ (Kauffer) | ●●●●● (Stolpe, Goad, Mavilere yakın) |
| Surlar, saraylar, büyük camiler, hanlar | ●●●●○ (çoğu ayakta + Lorichs + Matrakçı) | ●●●●○ | ●●●●● (fotoğraf) |
| Ana yollar (Divanyolu, Uzunçarşı vb.) | ●●●○○ (Bizans aksları sürdü; Kauffer'den geri izdüşüm) | ●●●●○ (Kauffer) | ●●●●● (Stolpe 1882 georef.) |
| Mahalle sokak ağı | ●○○○○ → ●●○○○ (Kauffer'in ada şekillerinden “benzeri”) | ●●●○○ (Kauffer adaları; içerisi tahmin) | ●●●●● Goad alanında, ●●●●○ geri kalanında (Stolpe/Mavi/Necip) |
| Tek tek evler (iz, kat, malzeme) | ●○○○○ (temsilî; nüfus + tipoloji) | ●○○○○ → ●●○○○ (Melling/Loos'un gösterdiği yerlerde) | ●●●●● Goad paftalarında (Eminönü, Pera, Kadıköy); ●●●●○ Pervititch ile (1920'ler, 1918 yangını farkı) |
| Siluet (uzaktan görünüş) | ●●●●○ Haliç'ten (Lorichs), diğer yönlerden ●●○○○ | ●●●○○ (Loos, Melling) | ●●●●● (panorama fotoğrafları) |
| Renk ve malzeme | ●●○○○ | ●●○○○ | ●●●●○ (Goad/Pervititch malzemesi + fotoğraf + Preziosi/renkli baskı) |
| Gemiler, insanlar, kıyafet | ●●●○○ (Lorichs, minyatürler, kadırga bilgisi) | ●●●○○ (Melling, Loos) | ●●●●● (fotoğraf) |

**Sonuç:** “Bina bina, kanıtlı” iddiası yalnız 1900 civarı ve yalnız Goad/Pervititch'in kapsadığı bölgeler için
dürüstçe kurulabilir. 1559 ve 1780 görünümlerinde simge yapılar ve ana yollar “belgeli”, ev dokusu
“temsilî” etiketiyle sunulmalı (bkz. 16).

### 7. En iyi 5 temel kaynak (öneri)

| Sıra | Kaynak | Neden | Hemen kullanılır mı |
|---|---|---|---|
| 1 | **Goad, Plan d'assurance de Constantinople (1904–06)** | 1:600, bina bina, malzeme + kat; kamu malı BnF taramaları Commons'ta 6.000+ px. Eminönü–Mahmutpaşa (Istanbul Time Machine'in de ilk alanı) için birebir. | Evet (georeferansı biz yaparız) |
| 2 | **Pervititch paftaları (1922–45)** | En zengin öznitelik (kat, çatı, cumba, malzeme), en geniş kapsam (Suriçi'nin büyük kısmı + Beyoğlu, Kadıköy, Üsküdar), kamu malı; HUMS kural tablosu hazır. Goad'un boş kaldığı mahalle içleri için ve 1900 tipolojisini kalibre etmek için. | Evet (1918 yangını sonrası olduğunu unutmadan) |
| 3 | **Kauffer–Lechevalier planı (1776/1786)** | 18. yy iskeleti ve 16. yy'a geri izdüşümün tek ölçülü dayanağı; 16k px TIFF, kamu malı. | Evet |
| 4 | **Lorichs panoraması (1559)** | 16. yy siluetinin, Haliç kıyı dokusunun, tersanenin tek gözlemsel kaynağı; sitede zaten kullanılıyor; Leiden IIIF. | Evet (görsel referans; harita değil) |
| 5 | **Stolpe 1882 (Harvard georeferanslı)** + **LoC Abdülhamid albümleri** | Stolpe: hazır GeoTIFF sokak altlığı, Goad/Pervititch'i oturtmak için kontrol haritası. Fotoğraflar: 1900 kipinde cephe, oran, renk, kalabalık. | Evet |

**Yedekler / erişim sağlanırsa yükselecekler:** Alman Mavileri 1913–14 (en doğru harita; Atatürk Kitaplığı'ndan
dijital kopya istenebilir: “Dijital Nadir Eser İstek Formu”), Melling (18. yy sonu için görünümler + çizim
noktaları), Matrakçı 1537 (Osmanlı'nın kendi gözü; anlatı için).

---

## Bize uygunluk

**A — Yaşayan maket (kodla üretilmiş, stilize)**
- *Yarar:* Goad + Pervititch'ten çıkarılacak bina izleri ve kat sayıları, doğrudan “ekstrüzyon” (izi yukarı
  çekme) ile maket evlere dönüşür; malzeme kodu renk/doku seçer. Kauffer adaları 18. yy için, Lorichs + nüfus
  16. yy için **kural tabanlı** (prosedürel) ev doldurmanın sınırlarını verir. HUMS ve Map_Reader iş akışları
  bu yolu hızlandırır.
- *Yaramaz:* 16. yy için “şurada şu ev vardı” diyemeyiz; maket bunu ima etmemeli (renk/saydamlıkla
  “temsilî” katmanı).
- *Neden:* A'nın gücü kuralla doldurmak; kaynaklar kuralı veriyor, tek tek evi değil.

**B — Gerçekçi canlandırma (satın alınan/yaptırılan modeller, ön-render)**
- *Yarar:* 1900 kipinde fotoğraflar (LoC, Sébah, Berggren) cephe dokusu ve oranlar için birebir başvuru;
  Allom/Melling gravürleri hanlar, çarşılar, çeşmeler için ayrıntı. Ön-render kamera yollarını Melling'in
  “çizim noktaları” haritası ve panorama fotoğraflarının çekim noktalarından seçmek, “aynı kareyi bugün ve
  1900'de” göstermeyi sağlar.
- *Yaramaz:* 16. yy için gerçekçi doku kaynağı yok; gerçekçilik orada kanıtın önüne geçer.
- *Neden:* Gerçekçilik, kanıt yoğunluğunun yüksek olduğu dönemde dürüsttür.

**C — Yapay zekâ sokak sahneleri (gravürden gezilebilir sahne, “yorum” etiketiyle)**
- *Yarar:* Allom, Melling, Preziosi, Loos ve fotoğraflar kamu malı; tek görüntüden sahne üretmenin hukuki
  önü açık. Fotoğraflar gravürlerden daha az “uydurma” üretir.
- *Yaramaz:* Tek bakış açısından üretilen sahnede görünmeyen her şey uydurmadır; Matrakçı ve Lorichs gibi
  özgün eserleri “düzeltmek” ya da renklendirmek yanlış okunabilir.
- *Neden:* C ancak açık “yorum” etiketiyle ve kaynak görüntünün yanında gösterilirse tarihçi anlatısıyla
  (K-39) çelişmez.

---

## Denemeler

Dosyalar: `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a04/` (depoya konmadı).

1. **Commons API ile çözünürlük ve lisans ölçümü** (`bin/cs.py`, `bin/cs2.py`): yukarıdaki tablolarda
   “✔ölçüldü” yazan bütün boyutlar ve “Public domain” etiketleri API'den okundu (Kauffer TIFF 15.925 × 11.193,
   Goad pafta 11: 6.366 × 7.664, Stolpe 1880: 8.901 × 7.429, Braun–Hogenberg TIFF 8.000 × 5.875, Sébah
   panoraması 7.581 × 732 vb.). Pervititch kategorisinde 6 semt alt kategorisinde ~175 dosya sayıldı.
   Wikimedia hız sınırına (HTTP 429) takıldığı için Goad paftası görüntüsü indirilemedi.
2. **Pervititch lejandının okunması:** Commons'taki 1923 Stamboul lejandı (1.280 px küçük resim) indirilip
   incelendi; yapım türü, sınıf, duvar/açıklık, çıkma/çatı, yükseklik/kat bölümleri olduğu doğrulandı
   (yukarıda §1).
3. **HUMS deposunun ölçümü** (Pervititch → LOD3 glTF): 147. ada = 30 bina ağı, **10.926 üçgen**,
   19.464 köşe, 76 malzeme, **0,68 MB sıkıştırılmamış GLB**; ada başına ~365 üçgen/bina. Ders: pencereli,
   tonozlu LOD3 ev bile hafif, ama 50–100 bin ev için bu düzey **~20–35 M üçgen** eder; telefonda
   örnekleme (instancing) ve basit LOD şart (bkz. 14). Yalnız bir “kahraman ada” LOD3 olabilir.

---

## Açık kalanlar / doğrulanamayanlar

- **Alman Mavileri'nin çevrimiçi erişimi** ve tarama kullanım koşulları (Atatürk Kitaplığı'na sorulmalı).
- **Goad İstanbul paftalarının lejandı** (kat sayısı ve renk kodu) bu oturumda görsel olarak kontrol edilemedi
  (Commons 429). Goad'un genel standardından çıkarım.
- **Kauffer planının kâğıt ölçeği** ve Pedley makalesinin doğruluk ayrıntısı okunamadı.
- **Moltke haritasının ölçeği:** 1:25.000 (Kew) ile 1:100.000 (başka kaynak) çelişiyor.
- **Necip Bey 1:2000** iddiası; **“Hüseyin Ekrem”** ve **“Pertev”** adları: doğrulanmadı.
- **Leiden Lorck taramalarının hak beyanı** (Public Domain Mark olduğu tahmini) doğrulanmadı.
- **Walters Piri Reis**: Walters sitesi CC BY-NC-SA 3.0, Commons PD diyor → kullanmadan önce Walters'ın güncel
  açık erişim politikasına bakılmalı.
- **Istanbul Urban Database** verilerinin indirilebilirliği ve lisansı.
- **Istanbul Time Machine**'in 3B modelinin biçimi, lisansı, yayın tarihi; iletişim kurmaya değer.
- **Renkler:** gayrimüslim evlerinin koyu boyanması kuralı (yaygın anlatı) doğrulanamadı → kullanılmamalı.
- **1918 Fatih–Cibali yangınının** kapsamı bu oturumda kaynakla doğrulanmadı (Cezar 1963 standart kaynak).
- Arama kotası doldu; SALT'taki Kauffer 1786 kaydının gerçek çözünürlüğü, Harvard GeoTIFF'lerinin indirme
  koşulları ve Archnet Goad takımının lisansı açık kaldı.

---

## Kaynaklar

Erişim tarihi hepsi için 2026-12-19. “(özet)” = sayfa bu oturumda açılamadı, bilgi arama motoru özetinden.
“(API)” = Wikimedia Commons API'siyle bizzat okundu.

**Haritalar**
1. SALT Araştırma, Kauffer *Plan de la ville de Constantinople* 1776/1786 kaydı — https://archives.saltresearch.org/handle/123456789/116051 — (özet) 1776 ölçüm, 1786 düzeltme; SALT görselleri CC lisansıyla.
2. Commons, Kauffer 1786, BnF btv1b53027654c — https://commons.wikimedia.org/wiki/File:Plan_de_la_ville_de_Constantinople_et_de_ses_faubourgs,_tant_en_Europe_qu%27en_Asie_-_lev%C3%A9_g%C3%A9om%C3%A9triquement_en_1776_par_Fr._Kauffer_;_v%C3%A9rifi%C3%A9_et_augment%C3%A9_en_1786_par_le_m%C3%AAme_Fr._Kauffer_et_par_M._Le_Chevalier_-_btv1b53027654c.jpg — (API) 8.475 × 6.004 px, PD.
3. Commons, Kauffer–Lechevalier *Carte de Constantinople*, NLI Eran Laor — https://commons.wikimedia.org/wiki/File:Franz_Kauffer,_Carte_de_Constantinople_(FL33127510_2370302).tif — (API) 15.925 × 11.193 px TIFF, PD.
4. Pedley, M. (2012) “Enlightenment Cartography at the Sublime Porte: François Kauffer and the Survey of Constantinople”, *Osmanlı Araştırmaları* 39 — https://osmanliarastirmalari.isam.org.tr/dergi/article/view/433 — (özet) ilk “bilimsel” plan, 1776 ölçümünün aceleliği.
5. Columbia MCID, Kauffer & Lechevalier planı — https://mcid.mcah.columbia.edu/historical-images-and-maps/1617_istanbul2016_mapkaufferandlechevalier_hist_001 — (özet) ders görsel koleksiyonu.
6. TDV İslâm Ansiklopedisi, “Beyân-ı Menâzil-i Sefer-i Irâkeyn” — https://islamansiklopedisi.org.tr/beyan-i-menazil-i-sefer-i-irakeyn — (özet) tek nüsha İ.Ü. TY 5964.
7. Commons, *Matrakçı Nasuh – İstanbul.jpg* — https://commons.wikimedia.org/wiki/File:Matrak%C3%A7%C4%B1_Nasuh_-_%C4%B0stanbul.jpg — (API) 1.454 × 2.098 px, PD, kaynak zayıf.
8. Facsimile Finder, Menazilname tıpkıbasımı (İ.Ü. T5964) — https://www.facsimilefinder.com/facsimiles/menazilname-facsimile — (özet) MASA 2015 baskısı.
9. “A Cartographic Analysis of Matrakci Nasuh's Miniatures” (Erbakan Ü. açık arşiv) — https://acikerisim.erbakan.edu.tr/items/a3385ad8-8c17-46ca-ba19-15c44825ed56 — (özet) topolojik doğruluk iyi, planimetrik zayıf; Google Earth karşılaştırması.
10. Digital Walters, W.658 *Kitâb-ı Bahriye* açıklaması — https://thedigitalwalters.org/Data/WaltersManuscripts/html/W658/description.html — (özet) 17. yy nüsha, CC BY-NC-SA 3.0.
11. Commons, Piri Reis İstanbul haritası (Walters W658370B) — https://commons.wikimedia.org/wiki/File:Piri_Reis_-_Map_of_the_City_of_Constantinople_-_Walters_W658370B_-_Full_Page.jpg — (API) 1.235 × 1.800 px.
12. Effenberger, Vavassore/Buondelmonti incelemesi (Heidelberg Propylaeum) — https://books.ub.uni-heidelberg.de/propylaeum/catalog/view/910/1530/97518 — (özet) ~1530 tarihleme, 1478–81 özgün.
13. Commons, Braun–Hogenberg *Byzantium nunc Constantinopolis* TIFF (Princeton) — https://commons.wikimedia.org/wiki/File:Byzantium,_nunc_Constantinopolis.tif — (API) 8.000 × 5.875 px, PD.
14. The National Archives (Kew), Moltke haritası kaydı C3819563 — https://beta.nationalarchives.gov.uk/catalogue/id/C3819563 — (özet) 1836–37, 1:25.000, Berlin 1842.
15. “Landmark Base Point Approach… 1836 Moltke and 1914 German Blue”, *Arabian J. Sci. Eng.* 2024 — https://link.springer.com/article/10.1007/s13369-024-09074-7 — (özet) 29 ortak nokta, Helmert/afin.
16. Harvard georaster, Stolpe 1882 (MIT GeoData) — https://geodata.libraries.mit.edu/record/gisogm:edu.harvard:d1358c61c706 — (özet) 1:15.000, etnik yerleşim alanları.
17. Harvard georaster, İstanbul 1853 — https://geodata.libraries.mit.edu/record/gisogm:edu.harvard:b2c0d3a55507 — (özet) ED50 UTM 35N.
18. Harvard georaster, İstanbul 1922 — https://geodata.libraries.mit.edu/record/gisogm:edu.harvard:b7ff6362abc4 — (özet) Plan d'ensemble.
19. Harvard georaster, İstanbul ve Boğaz 1821 — https://geodata.libraries.mit.edu/record/gisogm:edu.harvard:1f3420922813 — (özet) ~1:50.000.
20. Commons, Stolpe 1880 (BnF) — https://commons.wikimedia.org/wiki/File:Plan_de_Constantinople,_avec_ses_faubourgs,_le_port_et_une_partie_du_Bosphore_-_lev%C3%A9_et_dessin%C3%A9_par_C._Stolpe,_v%C3%A9rifi%C3%A9..._jusqu%27en_1880_-_btv1b530208572.jpg — (API) 8.901 × 7.429 px, PD.
21. Commons, Stolpe *Plan von Constantinopel* (UWM AGS) — https://commons.wikimedia.org/wiki/File:Plan_von_Constantinopel_mit_den_Vorst%C3%A4dten,_dem_Hafen,_und_einem_Theile_des_Bosporus.jpg — (API) 8.654 × 7.008 px, PD.
22. Old Maps Online, Stolpe 1863 — https://oldmapsonline.org/en/webs/9141f61d-0de5-4f10-82fa-baf1e8af3e1b — (özet) 1:10.000.
23. Archnet, Goad *Plan d'Assurance de Constantinople* (tam takım) — https://www.archnet.org/publications/10288 — (özet) 1:600 / 1:3.600; cilt tarihleri ve pafta numaraları.
24. BnF Patrimoines partagés, “The fire insurance maps of Istanbul by Ch. E. Goad and J. Pervititch” — https://heritage.bnf.fr/bibliothequesorient/en/node/2079 — (özet) Pera–Galata 18 levha.
25. IFEA, Goad envanteri (PDF) — https://ifea-istanbul.net/wp-content/uploads/2025/04/inventaireGoad.pdf — (özet) Vol. I Eylül 1904, 1/600; Kadıköy 51–64.
26. MIT Dome, Goad paftaları — https://dome.mit.edu/handle/1721.3/174248 — (özet) “All rights reserved”.
27. Commons, Goad Vol. I pafta 11 (Mahmud Paşa) — https://commons.wikimedia.org/wiki/File:11_-_Constantinople_vol._I_Stamboul_-_Quartiers_Mahmoud_Pacha_-_Chas._E._Goad_-_btv1b10100619n.jpg — (API) 6.366 × 7.664 px, PD.
28. istanbultarihi.ist, “Istanbul in Ottoman Maps” — https://istanbultarihi.ist/398-istanbul-in-ottoman-maps — (özet) Alman Mavileri 1:1000/1:500, 66 × 100 cm, 1925 kadastro temeli.
29. Atatürk Kitaplığı, Harita koleksiyonu — https://ataturkkitapligi.ibb.gov.tr/en/Kitaplik/Koleksiyonlar/Maps/7 — (özet) 14.808 harita, 6.000+ dijital; 1913 Alman şirketi üçgenlemesi.
30. Dağdelen, İ. (haz.) *Alman Mavileri 1913–1914*, İBB 2006 (DAI Zenon kaydı) — https://zenon.dainst.org/Record/000715831 — kitap kaydı.
31. Bilgi Ü. Silahtarağa Arşivi, Haritalar — https://silahtaragaarsiv.bilgi.edu.tr/en/maps — (özet) Mavilerin tanımı, BnF iş birliği.
32. IRCICA Açık Erişim, Necip Bey İstanbul haritası 1914–1918 — https://openaccess.ircica.org/items/b112abc0-b141-435e-8226-e091bb57f810/full — (özet) Şehremaneti, Hölzel 1918.
33. SALT, *İstanbul Rehberi* Yedinci Pafta [1:5000] — https://archives.saltresearch.org/handle/123456789/105065 — (özet).
34. Wikipedia, “Jacques Pervititch” — https://en.wikipedia.org/wiki/Jacques_Pervititch — 1922–45, 243 harita, Goad'un devamı, katalog bağlantıları.
35. Commons, “Jacques Pervititch's maps of Istanbul” kategorisi — https://commons.wikimedia.org/wiki/Category:Jacques_Pervititch%27s_maps_of_Istanbul — 6 semt, ~175 dosya.
36. Commons, Pervititch lejandı (1923 Stamboul) — https://commons.wikimedia.org/wiki/File:Pervititch-Maps_of_Istanbul-Legend.jpg — (API) 3.000 × 3.672 px, PD; SALT kaynaklı; bizzat okundu.
37. SALT, Jacques Pervititch arşivi — https://archives.saltresearch.org/handle/123456789/1824 — (özet).
38. Şen (2020) “Comparison of Past and Present Maps of Istanbul Historic Peninsula in GIS, Based on the Insurance Maps of Jacques Pervititch”, *e-Perimetron* 15(3) — http://www.e-perimetron.org/Vol_15_4/Sen.pdf — (özet) elle CBS, Eminönü.
39. Estoa dergisi, Pervititch ↔ uydu görünümü dönüşümü (bölütleme + CycleGAN) — https://publicaciones.ucuenca.edu.ec/ojs/index.php/estoa/article/view/3942 — (özet).
40. Ayverdi, *19. Asırda İstanbul Haritası* (IRCICA kaydı) — https://openaccess.ircica.org/items/125cb525-168c-41f9-99c5-704466a613aa/full — (özet) 1958/1978.

**Panoramalar, gravürler, fotoğraflar**
41. Leiden Digital Collections, Lorck *Prospect of Constantinople*, BPL 1758 — https://digitalcollections.universiteitleiden.nl/view/item/2026523 — (özet) 21 çizim, 42,5 × 1143 cm.
42. Westbrook, Dark, van Meeuwen (2010) “Constructing Melchior Lorichs's Panorama of Constantinople”, *JSAH* 69(1) — https://centaur.reading.ac.uk/17732/ — (özet) görme ızgarası, yapı eşleştirme.
43. Wikipedia, “Melchior Lorck” — https://en.wikipedia.org/wiki/Melchior_Lorck — 1145 × 45 cm, 21 levha.
44. Commons, “Prospect of Constantinople (1559)” kategorisi — https://commons.wikimedia.org/wiki/Category:Prospect_of_Constantinople_(1559) — (API) levhalar, Kasımpaşa tersanesi levhası.
45. Nationalmuseum Stockholm, Cornelius Loos *Panorama över Konstantinopel* — https://collection.nationalmuseum.se/en/collection/item/38838 — (özet) NMG B 5-12/2000.
46. Cornucopia, “Saved by the royal bed” (Loos) — https://cornucopia.net/magazine/articles/saved-by-the-royal-bed — (özet) 250 çizimden 1/5'i kaldı.
47. Wikipedia, “Antoine Ignace Melling” — https://en.wikipedia.org/wiki/Antoine_Ignace_Melling — levhalar 1809–1819, 48 görünüm + 3 harita.
48. NYPL Digital Collections, Allom *Constantinople and the scenery…* — https://digitalcollections.nypl.org/collections/constantinople-and-the-scenery-of-the-seven-churches-of-asia-minor-illustrated — (özet) 92 levha, 2018 dijital.
49. Project Gutenberg #49691 (Walsh & Allom) — https://www.gutenberg.org/ebooks/49691 — metin + levhalar.
50. V&A, Preziosi suluboyası (SD.824) — https://collections.vam.ac.uk/item/O148085/a-turkish-coffee-house-constantinople-watercolour-preziosi-aloysius-rosarius/ — (özet).
51. Library of Congress, Abdul-Hamid II Collection hakkında — https://www.loc.gov/pictures/collection/ahii/about.html — (özet) 51 albüm, 1.819 fotoğraf; kayıtlarda “No known restrictions”.
52. Commons, Sébah & Joaillier Galata Kulesi panoraması (LoC) — https://commons.wikimedia.org/wiki/File:Panorama_de_Constantinople,_pris_de_La_Tour_de_Galata_-_par_Sebah_%26_Joaillier._LCCN2007660407.tif — (API) 7.581 × 732 px, PD.
53. Wikipedia, “Abdullah Frères” ve “Sébah & Joaillier” — https://en.wikipedia.org/wiki/Abdullah_Fr%C3%A8res , https://en.wikipedia.org/wiki/S%C3%A9bah_%26_Joaillier — tarihler, ölüm yılları.
54. Google Arts & Culture, Robertson–Beato *Panorama of Constantinople* (NGA) — https://artsandculture.google.com/asset/panorama-of-constantinople-james-robertson-and-felice-beato/UwEHl9qaVWzjbA — (özet) NGA kaydında CC0; Getty Berggren ~1870 Open Content.
55. Hyperallergic, Getty Research Institute 6.000+ Osmanlı dönemi fotoğrafı — https://hyperallergic.com/getty-research-institute-ottoman-photography — (özet).

**Şehir dokusu, yangın, nüfus, sayısallaştırma**
56. Wikipedia, “Istanbul during the Ottoman Empire” — https://en.wikipedia.org/wiki/Istanbul_during_the_Ottoman_Empire — nüfus, mahalle, Tersane, yangınlar (1633–1698, 1660, 1782, 1856, 1865, 1870, 1912), Galata Köprüsü, tramvay; Çelik 1986'ya dayanır.
57. Wikipedia, “Great Fire of 1660” ve “Demographics of Istanbul” — https://en.wikipedia.org/wiki/Great_Fire_of_1660 , https://en.wikipedia.org/wiki/Demographics_of_Istanbul — 1660 yangını; Chandler nüfus tahminleri.
58. İBB İtfaiyesi, “Fires in Istanbul” — https://itfaiye.ibb.gov.tr/en/fires-in-istanbul.html — (özet) 1865 Hocapaşa 1.007 bina.
59. istanbultarihi.ist, “The Population of Istanbul from the Conquest to the End of the 18th Century” — https://istanbultarihi.ist/461-the-population-of-istanbul-from-the-conquest-to-the-end-of-the-18th-century — (özet) 1477 sayımı, sonrası tahmin.
60. 1865 Hocapaşa yangını ve etkileri (İstanbul 29 Mayıs Ü. tezi) — https://openaccess.29mayis.edu.tr/xmlui/handle/20.500.12723/4547 — (özet) ahşap yasağı, kâgir teşviki; ayrıca Güçlü (CEU 2018) https://www.etd.ceu.edu/2018/guclu_eda.pdf
61. Wikipedia, “Ottoman architecture” (Houses bölümü) — https://en.wikipedia.org/wiki/Ottoman_architecture — konut tipolojisi (Kuban 2010, Goodwin 1971).
62. Google Arts & Culture, “Ahşap İstanbul / Wooden İstanbul” — https://artsandculture.google.com/story/4AXh5XGLtMnTKw — (özet) ahşap siluet 20. yy'a dek.
63. İTÜ A|Z, 18. yy İstanbul yapı düzenlemeleri (Vol. 13 No. 1, 2016) — https://www.az.itu.edu.tr/jfa/article/view/25 — (özet) Müslim/gayrimüslim ayrı kurallar, vaka bazlı.
64. Bekman (2023) “18. Yüzyıl Suriçi Mahallelerinin Tespiti ve Haritalanması (1730–1787)”, *Kadim* — https://dergipark.org.tr/en/pub/kadim/article/1170445 — (özet).
65. Time Machine Organisation, Istanbul Time Machine projesi — https://www.timemachine.eu/ltm-projects/istanbul-time-machine-socio-spatial-and-3d-reconstruction-of-historic-peninsula-neighborhoods-1880-1920/ — (özet) Marmara Ü., 1880–1920; Hürriyet Daily News haberi: https://www.hurriyetdailynews.com/ai-reconstructs-ottoman-istanbul-through-newspaper-archives-229314
66. Istanbul Urban Database — http://www.istanbulurbandatabase.com/ — (özet) Pervititch + Harvard haritaları + hava fotoğrafı katmanları; ayrıca https://www.menalib.de/en/2017/01/istanbul-urban-layers
67. ISPRS 2019, Süleymaniye külliyesi lazer tarama + VR — https://isprs-archives.copernicus.org/articles/XLII-2-W11/645/2019/ — (özet).
68. GitHub `1lker/hums-project` — https://github.com/1lker/hums-project — klonlandı ve ölçüldü; MIT lisansı; Pervititch Block 147 → LOD3 glTF/IFC.
69. GitHub `TimeWalkOrg/Map_Reader` — https://github.com/TimeWalkOrg/Map_Reader — klonlandı; georeferans + SAM ile bina izi; OSM/harita geometri kuralı.
70. GitHub `allmaps/allmaps` — https://github.com/allmaps/allmaps — IIIF harita georeferans aracı.
71. GitHub `moravianlibrary/MapAnchor` — https://github.com/moravianlibrary/MapAnchor — klonlandı; etiketten georeferans, Apache-2.0.
72. SALT hak bilgisi sayfası — https://saltresearch.org/discovery/custom/90GARANTI_INST-90SALT_VU1/html/salt/info_rights_en.html — (özet) her kullanımda kayıttaki künye.
