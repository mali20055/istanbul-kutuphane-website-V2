# 17 — Lisans ve hukuk: 3B tarihî şehrin hukuki riskleri

2026-12-20 · araştırma ~85 dk (lisans ve yasa metinlerini birinci elden okuma + depo denetimi) · 50 dış kaynak + 8 iç belge

> **Hukuki tavsiye değildir.** Bu belge riskleri sıralar ve her birinin dayandığı metni gösterir. Bağlayıcı bir karar
> (ör. ücretli modelin sitede kullanımı, bir kurumun taramasını yayımlamak) gerekirse yazılı izin ya da avukat görüşü
> alınmalı. Lisans ve kullanım şartları sık değişir: her satırın yanında okunduğu tarih var (hepsi 2026-12-20).
>
> Terimler: **Kamu malı (public domain)** = telif süresi bitmiş, herkesin serbestçe kullanabildiği eser.
> **Uyarlama / işlenme (adaptation)** = bir eserin değiştirilmiş, dönüştürülmüş hâli (FSEK'te “işlenme eser”).
> **Derleme (collection)** = ayrı eserlerin değiştirilmeden yan yana konması (antoloji, sergi). **ShareAlike (SA)** =
> “uyarlamanı aynı lisansla paylaş” şartı. **NC** = yalnız ticari olmayan kullanım. **ND** = değiştirilemez.
> **ETM / DRM** = şifreleme gibi, kırılması yasayla yasaklanmış kopya koruma önlemi. **Depo** = GitHub'daki herkese
> açık kod deposu. **CDN** = sitenin dosyaları sunduğu dağıtım ağı (Vercel ya da ayrı bir depolama).

## Kısaca

1. **Herkese açık depo, “yeniden dağıtım” demektir; üstelik başkalarına hak verir.** GitHub şartlarına göre depoyu
   herkese açmakla öbür kullanıcılara içeriği görüntüleme ve **çatallama (kopyalama) lisansı veriyoruz** [K11, D.5].
   Satın alınmış bir modeli depoya koymak, bizim sahip olmadığımız bir hakkı başkasına vermek olur. Ücretli/kısıtlı
   lisanslı varlıklar **depoya hiç girmemeli**; `public/` altındaki her dosya da ayrıca herkesin indirebildiği bir dosyadır.
2. **CC BY-SA bir sahneye “bulaşmaz”, bir modele bulaşır.** CC BY-SA bir modeli değiştirmeden sahneye koymak
   derlemedir; o modeli seyreltmek, yeniden dokulamak, başka parçalarla tek dosyada birleştirmek uyarlamadır ve o
   dosya BY-SA kalmak zorundadır [K1, K3, K4]. Kodumuza (three.js uygulaması) geçmez; ama **BY-SA bir sesi videoya
   eşzamanlı koymak her zaman uyarlama** sayılır (lisans metni açıkça söylüyor) [K1 §1a].
3. **Ücretli pazar yerlerinin hiçbiri “ham dosyayı açık web'e koy” demiyor.** Sketchfab/Fab, CGTrader ve TurboSquid
   şartları dosyanın tek başına çıkarılabilir olmasını yasaklıyor; TurboSquid three.js gibi motorlar için **önceden
   e-postayla onay** istiyor; Fab “özel depoda” paylaşmaya izin veriyor, herkese açığa değil [K5, K7, K9, K10].
   En temiz çözüm: satın alınan modeli **yalnız ön-render videoda** kullanmak (video bütün lisanslarda izinli “ürün”).
4. **Eski haritaların telifi büyük ölçüde bitmiş; asıl risk kurumların sözleşmeleri ve iki ince nokta.** Pervititch
   13 Kasım 1945'te öldü → Türkiye'de **1 Ocak 2016'dan beri kamu malı** [K12 md. 26–27, K14]. Ama (a) SALT kendi
   taramalarını **CC BY-NC-ND, “yalnız bireysel araştırma için”** veriyor: ND, taramadan bina izi çıkarmayı bile
   kapsayabilir [K18]; (b) Türkiye'de AB'nin “kamu malı eserin aslına sadık kopyası yeni telif doğurmaz” kuralı (DSM
   md. 14) **yok**; onun yerine FSEK md. 84'ün “eser niteliği taşımayan fotoğraf” koruması (haksız rekabet) var [K12,
   K17]. Aynı haritanın BnF/Commons/LoC kopyası varsa onu kullanmak riski sıfıra yaklaştırır.
5. **Kültür varlığı hukuku teliften ayrı bir katman.** 2863 sayılı Kanun md. 34: Bakanlığa bağlı müze ve ören
   yerlerindeki varlıkların fotoğraf/film çekimi ve kopyası **eğitim ve tanıtım amaçlı olsa bile Bakanlık iznine** bağlı
   [K24]. Bizim kodla, eski gravür ve yayımlanmış ölçülerden kurduğumuz model bu maddeye takılmaz (kendi gözlemimiz);
   **müze ya da ören yeri içinde fotogrametri çekmek** takılır. Panorama özgürlüğü (FSEK md. 40) yalnız dış cephe için
   ve tarihî yapılarda zaten telif yok; yalnız 1923 sonrası modern yapılarda işe yarar [K12, K13].
6. **Yapay zekâ çıktısı çoğu yerde kimsenin “eseri” değil; asıl bağlayıcı olan araç sözleşmesi.** ABD Telif Ofisi
   (Ocak 2025) yalnız istemle üretilmiş çıktıyı korumuyor; Yüksek Mahkeme Mart 2026'da Thaler başvurusunu reddetti
   [K27, K28]. Türkiye'de özel hüküm ve emsal karar yok [K29]. Bu yüzden belirleyici olan şartlar: **Hunyuan3D** çıktıyı
   AB/BK/G. Kore'de “göstermeyi” yasaklıyor (09'daki bulgu **doğrulandı**, ek olarak “Tencent ile ilişkimiz yok” beyanı
   ve 1 milyon aylık kullanıcı eşiği var) [K31]; **World Labs** ücretsiz ve “Standard” katman çıktısının sahibi kendisi,
   bize yalnız kişisel kullanım lisansı veriyor ve bu lisansta **“dağıtma/kamuya gösterme” hakkı yok** [K35];
   **Kling** çıktıya kendi markasını yazmamızı şart koşuyor [K36]; **Meshy** ücretsiz = CC BY 4.0, ücretli = özel [K32].
7. **Ses, yazı tipi, harita verisi:** Freesound'da CC0 ve CC BY güvenli, NC “hiç para kazanma” [K40]; BBC arşivi
   yalnız kişisel/eğitim/araştırma (sitede riskli) [K41]. OFL yazı tipleri (Amiri, GFS, Cardo, EB Garamond, Literata)
   web'de alt kümeyle kullanılabilir, yazıyla yapılan görsel OFL olmaz [K42, K43]. OSM bina izi alırsak **izlerle
   karışan bütün bina verimiz ODbL** olur [K44–K46]. Google Photorealistic 3D Tiles: **önbellek, 3B model türetme, 30
   saniyeden uzun video yasak** [K48].
8. **Bugünkü sayfada küçük açıklar var (depo denetimi):** depoda `LICENSE` dosyası yok; `public/tarih/geo.json`
   (Sémhur'dan uyarlama, BY-SA) yanında lisans notu yok; silüetin dayandığı Terrarium karoları için gereken veri
   kaynağı atfı (Avrupa için EU-DEM/Copernicus, SRTM için USGS) künyede eksik [K50]; fon müziğindeki dört kaydın izni
   **herkese açık depoda yeniden dağıtımı** kapsıyor mu, belgelenmemiş. Hepsi bir öğleden sonralık düzeltme.

---

## Bulgular

### 1. Zemin: üç ayrı hukuk katmanı

Bir 3B tarihî şehirde her varlık (model, doku, harita, ses, video) aynı anda üç ayrı kurala tabidir. Biri “serbest”
dese bile öbürü kısıtlayabilir.

| Katman | Ne sorar | Örnek | Kaynak |
|---|---|---|---|
| **Telif (FSEK, CC lisansları)** | Eser kimin, süresi bitti mi, lisans ne izin veriyor? | Pervititch 1945'te öldü → telif bitti; Cplakidas haritası CC BY-SA | [K12][K1] |
| **Sözleşme (kullanım şartları)** | Siteden indirirken / araca üye olurken neyi kabul ettik? | SALT'ın “yalnız bireysel araştırma” şartı; Hunyuan'ın bölge yasağı; Fab'ın “özel depo” şartı | [K18][K31][K7] |
| **Kamu düzeni (kültür varlığı, yapay zekâ, kişilik)** | Telif olmasa da izin gerekir mi? | 2863 md. 34 müze/ören yeri çekim izni; AB Yapay Zekâ Yasası md. 50 etiket | [K24][K30] |

İki genel gerçek:

- **Türkiye'de “adil kullanım (fair use)” yok.** FSEK md. 38'in kişisel kullanım istisnası yalnız “kâr amacı
  güdülmeksizin şahsen kullanmaya mahsus çoğaltma” içindir; herkese açık bir siteyi kapsamaz [K12 md. 38]. Sitenin
  ticari olmaması telif açısından tek başına bir kalkan değildir; yalnız NC lisanslar ve bazı kurum şartları için önemlidir.
- **Depo ve CDN iki ayrı dağıtım kanalıdır.** Depo herkese açık olduğu için ona giren her dosya “çatallanabilir”
  [K11]. Siteye `public/` ya da CDN'den konan her dosya da tarayıcının ağ sekmesinden indirilebilir. Bu yüzden
  “depoya girebilir mi” ve “siteye konabilir mi” ayrı sorulardır (§9).

### 2. Creative Commons lisansları 3B projede

#### 2.1 Lisans türleri ve bizim kullanımlarımız

| Lisans | Depoya koymak | Sitede göstermek | Değiştirip kullanmak | Ön-render videoya koymak | Dikkat |
|---|---|---|---|---|---|
| **CC0** | ✅ | ✅ | ✅ | ✅ | Atıf gerekmez ama künyede anmak iyi uygulama |
| **CC BY 4.0** | ✅ (künye + lisans bağlantısıyla) | ✅ | ✅, “değiştirildi” notuyla | ✅ | Atıf dört öğe: başlık, yapan, kaynak, lisans (+ değişiklik) [K1 §3a] |
| **CC BY-SA 4.0 / 3.0** | ✅ (değişmiş dosya BY-SA kalır) | ✅ | ✅, uyarlama BY-SA olmak zorunda | ⚠️ görsel olarak serbest; **SA bir *ses* videoya eşlenirse video uyarlama sayılır** | §2.2 |
| **CC BY-NC (‑SA)** | ⚠️ hukuken mümkün, ayrı klasör ve açık işaretle | ✅ (site ticari değil) | ✅ / SA ile | ✅ (video da ticari değilse) | §2.3: bağış/reklam açılırsa çıkmalı |
| **CC BY-ND / BY-NC-ND** | ⚠️ yalnız değiştirilmemiş hâli | ✅ yalnız değiştirilmemiş | ❌ uyarlama paylaşılamaz (kırpma, seyreltme, bina izi çıkarma bile tartışmalı) | ❌ (videoya “eşlemek” uyarlama olabilir) | SALT taramaları bu türde [K18] |

CC lisanslarının bütün sürümlerinde iki genel kural bizi doğrudan ilgilendiriyor:

- **ETM/DRM yasağı:** CC lisanslı bir varlığa, alanın lisansla tanınan haklarını kısıtlayan teknik önlem konamaz
  [K1 §2(a)(5) ve §3(b)(3)]. CC SSS'si ayrımı yapıyor: yalnız **biçim değiştirmek** (ör. glTF'yi meshopt ile sıkıştırmak,
  zor açılan bir biçime çevirmek) ihlal değildir; **erişimi kısıtlayan şifreleme** ihlaldir [K4 “Can I use effective
  technological measures”]. Sonuç: ücretli modelleri koruma altına alırken (§3.3) CC lisanslı varlıkları **aynı şifreli
  pakete koymamalıyız**.
- **Atıf “makul biçimde” yapılabilir:** CC 4.0 atfın ortama uygun biçimde, ör. bilgilerin bulunduğu bir sayfaya
  bağlantıyla verilebileceğini söylüyor [K1 §3(a)(2)]. Yani her nesnenin yanında uzun yazı gerekmez; sahnedeki bilgi
  kartından künye sayfasına bağlantı yeter (§10).

#### 2.2 ShareAlike: sahne “uyarlama” mı “derleme” mi?

CC BY-SA **3.0** bunu açıkça tanımlıyordu: eserin **değiştirilmeden, bütünüyle**, başka bağımsız eserlerle bir araya
konduğu “Collection” uyarlama sayılmaz [K3 §1]. CC **4.0** “Collection” kelimesini kaldırdı ve uyarlamayı “lisans
verenin izni gerektirecek biçimde çevrilmiş, değiştirilmiş, dönüştürülmüş” malzeme diye tanımladı; neyin uyarlama
olduğu **ülke hukukuna** bırakıldı [K1 §1a, K4 “What is an adaptation”]. CC SSS'si derlemeye girmenin orijinal
eserin lisansını değiştirmediğini, derlemenin kendisi için başka lisans seçilebileceğini yazıyor [K4]. FSEK de aynı
ayrımı yapıyor: “derleme eser” (md. 1/B-d) ile “işlenme eser” (md. 1/B-c, md. 6) ayrı [K12].

Senaryolara uygulanması (hukuki görüş değil; metinlerin olağan okunuşu):

| Ne yapıyoruz | Büyük olasılıkla | SA şartı nereye uzanır | Not |
|---|---|---|---|
| BY-SA bir modeli **olduğu gibi** (ayrı dosya) sahneye koymak, yanında kendi modellerimiz | **Derleme** | Yalnız o dosyaya (zaten BY-SA) | En güvenli kullanım |
| Aynı modeli seyreltmek, yeniden dokulamak, ölçeklemek, KTX2'ye çevirmek | **Uyarlama** (biçim değişikliği tek başına değil, geometri/doku değişikliği evet) | Değişmiş dosya BY-SA; künyede “değiştirildi” | Değişikliği künyeye yaz |
| Onu kendi binalarımızla **tek glTF'de birleştirmek**, ışığı tek dokuya pişirmek | **Uyarlama olma riski yüksek** | Birleşik dosyanın tamamı BY-SA sayılabilir | Ayrı dosyalarda tut (birleştirmeyi tarayıcıda yap) |
| BY-SA bir haritadan (Cplakidas, Sémhur) çizgileri ya da yerleri **izleyip** kendi verimize çevirmek | Uyarlama (bugünkü `geo.json` böyle yapıldı ve künyede “aynı lisansla paylaşılır” yazıyor) | O veri dosyası BY-SA | Yalnız *konum bilgisi* (bir kilisenin koordinatı) bilgi/olgudur, telifle korunmaz; çizimin kendisi korunur |
| BY-SA bir modeli ön-render **videoda** göstermek | Video bir uyarlama ya da derleme; ölçüte göre değişir | Temkinli okuma: video BY-SA | Video zaten bizim, BY-SA olması sorun değil; künyede yazılmalı |
| BY-SA **ses** kaydını videoya eşzamanlı koymak | **Her zaman uyarlama** (lisans açıkça yazıyor) | Video BY-SA olmak zorunda | Ses için CC0/CC BY seç [K1 §1a; K3 §1] |
| Kodumuz (three.js uygulaması) | Ayrı eser | Geçmez | CC yazılıma CC lisansı **önermiyor**; BY-SA 4.0 → GPLv3 tek yönlü uyum yalnız içerik koda “ayırt edilemez biçimde” gömülürse devreye girer [K4] |

Bizim için kural: **BY-SA varlıklar ayrı dosyada kalsın, değişiklikler künyede yazılsın, BY-SA ses hiç kullanılmasın.**
08'de bulunan tek BY-SA aday (Color Splash Galata diorama) ve 03'teki Cplakidas/Sémhur haritaları bu kurala uyar.

#### 2.3 NC (ticari olmayan): sitemiz için uygun mu?

CC'nin tanımı: “öncelikle ticari kazanç ya da parasal karşılık amaçlamayan” kullanım; ölçüt kullanıcının türü değil
kullanımın amacı; CC bunun ayrıntısında hukuki görüş vermiyor [K2 §1, K4]. Freesound'un yorumu daha kesin: “yaptığın
işten hiç para kazanamazsın” [K40].

| Durum | NC ile uyum |
|---|---|
| Bugünkü site: kişisel kitaplık, reklamsız, ücretsiz | Uygun görünüyor |
| İleride bağış düğmesi, reklam, ücretli üyelik, sponsorlu içerik | **Risk**: NC varlıklar o gün çıkarılmalı |
| Açık depo: biri çatallayıp ticari bir sitede kullanırsa | İhlal o kişinin; ama biz NC dosyayı işaretlemezsek ihlali kolaylaştırırız. NC dosyalar ayrı klasörde, yanında lisans notuyla durmalı |
| NC lisanslı bir modeli satın alınmış bir modelle birleştirmek | İki lisans çatışabilir (NC + “Standard”); birleştirme yapılmamalı |

**Öneri:** NC'yi “son çare” say. 08'deki NC adaylar (Rumeli Hisarı thx-1, Eyüp Sultan) yerine CC BY eşdeğeri ya da
kod tercih edilsin. SALT'ın NC-ND'si ayrıca ND içerdiği için §4.3'e bakın.

#### 2.4 CC0

CC0 en güvenlisi (Quaternius, Kenney, Poly Haven, Freesound CC0 sesler; ayrıntı 12'de). Tek dikkat: CC0'ı
**yükleyenin gerçekten hak sahibi olup olmadığı**. 12'deki dromon örneği (aynı model iki farklı kullanıcıda) bunun
somut hâli: kaynağı şüpheli dosya, lisansı ne yazarsa yazsın riskli. Sketchfab'ın kendi sözleşmesi de lisans verenin
yetkisini garanti etmiyor [K5 §5].

### 3. Satın alınan modeller: pazar yerlerinin şartları

#### 3.1 Okunan şartlar

| Pazar yeri / lisans | Web'de gerçek zamanlı (three.js) | Herkese açık depoda ham dosya | Ön-render video | Önemli maddeler |
|---|---|---|---|---|
| **Sketchfab indirilebilir (CC)** | CC lisansına göre (§2) | CC'ye göre | ✅ | Sözleşme yetki garantisi vermez [K5] |
| **Sketchfab Standard (eski mağaza)** | ⚠️ yalnız dosya **tek başına çıkarılamazsa** | ❌ §2.2(b),(h): “üçüncü kişinin tek başına dosya olarak indirmesine, çıkarmasına izin verecek biçimde” sunmak yasak | ✅ | §2.7: sitede “tek başına dosya olarak yeniden yayım yasak” diye **kullanım şartı yayımlamak zorunlu**; §12: “sağlam bir güvenlik duvarı”; §10: izinsiz kullanımda ödenen bedelin **25 katına kadar** ücret [K5]. Mağaza Ekim 2024'te kapandı, ücretli modeller Fab'a taşındı; Editoryal lisans Fab'a geçmedi [K6] |
| **Sketchfab Editorial** | ⚠️ yalnız konu hakkında yorum/haber/belgesel bağlamında | ❌ | ✅ (belgesel bağlamında) | Ticari/tanıtım yasak; **teknik kalite dışında değiştirilemez** (§2.3–2.4) → seyreltme bile tartışmalı [K5] |
| **Fab Standard (Personal/Professional)** | ✅ “Projelerinizde” | ❌ özet: asset'i “**özel bir depo** üzerinden” iş arkadaşlarıyla paylaşabilirsin; tek başına yeniden dağıtmak ya da başkasına izin vermek yasak | ✅ | Personal katman: son 12 ayda 100.000 $ altı gelir [K7, K8]. Bağlayıcı EULA tam metni bu ortamda okunamadı (JS); özet sayfası “bağlayıcı değildir” diyor |
| **CGTrader Royalty Free** | ⚠️ yalnız “Incorporated Product”: tersine mühendislik olmadan çıkarılamayacak biçimde | ❌ §21A.6 yeniden dağıtım yasak | ✅ (“render edilmiş durağan ya da hareketli görüntü” açıkça izinli) | §21A.3: yazılımda “son kullanıcının erişmesini önleyecek ticari olarak makul önlemler”: özel biçim, parola korumalı kaynak dosyası, **şifreleme** [K9] |
| **CGTrader Editorial** | ⚠️ haber/kültürel değer taşıyan editoryal amaç | ❌ | ⚠️ | Hak sahiplerinden “salıverilmemiş” malzeme içerebilir [K9 §22] |
| **TurboSquid Standard** | ⚠️ Unity/Unreal/Lumberyard WebGL izinli; **başka motorlar (three.js) için önceden e-postayla onay** ve “bilinen tersine mühendislik yolu olmayan” biçim ya da doku/topolojinin esaslı değişikliği | ❌ “açık biçimde” dağıtım yasak; “3B dosyanın kendisini vermek yasak” | ✅ | Editoryal etiketli model “tasvir ettiği fikrî mülkü içermeyecek biçimde” değiştirilemez [K10]. 08'e göre TurboSquid Ayasofya modellerinin çoğu Editoryal |
| **Synty, Mixamo** | Synty: ürün = video oyunu, başka ürün yazılı izinle; Mixamo: ham dosya dağıtımı yasak | ❌ | Synty ❌ / Mixamo ✅ | Ayrıntı 12'de |

Ortak sonuç: **ücretli model, glTF olarak herkese açık depoya hiçbir koşulda girmez.** Sitede gerçek zamanlı
kullanımı ise ya satıcının yazılı onayına ya da “çıkarılamaz” bir teslim biçimine bağlı.

#### 3.2 Neden “derlenmiş/şifreli varlık” tek başına yetmez

Tarayıcıda çalışan her şifre, çözme anahtarını da tarayıcıya göndermek zorundadır; kararlı biri dosyayı yine çıkarır.
Şartlar mutlak koruma değil “ticari olarak makul önlem” (CGTrader) ya da satıcı onayı (TurboSquid) istiyor [K9, K10].
Ayrıca CC lisanslı varlıklara bu önlem konamaz (§2.1). Yani şifre bir **uyum adımı**, güvence değil.

#### 3.3 Seçenekler (en temizden en risklisine)

| Yol | Nasıl | Lisansa uyum | Bedeli |
|---|---|---|---|
| **1. Yalnız ön-render video** | Satın alınan modeli Blender/three ile **bizim bilgisayarımızda** çiz, sitede yalnız video/görsel olsun (B yolu, 11) | Bütün pazar yerlerinde açıkça izinli (render = ürün) | Etkileşim yok; video boyutu |
| **2. Ismarlama model, hak devriyle** | Bir 3B sanatçıyla sözleşme: çıktının telifi (ya da CC BY/CC0 lisansı) bize | Tam serbest; depoya bile girebilir | Pahalı (teklif gerekir); sözleşme Türkçe/İngilizce yazılı olmalı |
| **3. Satıcıdan yazılı izin / özel lisans** | “Kişisel, ticari olmayan bir three.js sitesinde gösterim; dosya repoda değil” diye e-posta | CGTrader “Custom License” mekanizması var [K9 §23]; TurboSquid zaten onay istiyor [K10] | Yazışma; cevap gelmeyebilir |
| **4. Depo dışı özel depolama + makul koruma** | Model ayrı, **özel** bir kovada (ör. Vercel Blob / R2, gizli anahtarla derleme sırasında çekilir); sitede özel ikili biçim + basit şifre, bir işçide çözülür; sitede “yeniden yayım yasak” şartı (Sketchfab §2.7) | CGTrader için büyük olasılıkla yeterli; Fab için “özel depo” şartını karşılar; TurboSquid için yine onay gerekir | Karmaşıklık, ölçülmemiş performans maliyeti; hukuken gri |
| **5. Ayrı özel GitHub deposu (alt modül)** | Ham dosyalar özel depoda, ana depo yalnız bağlantı tutar | Dosya herkese açık depoya girmez | Vercel'in özel alt modülü derlemede çekip çekemeyeceği **doğrulanmadı**; sitede yine indirilebilir olur, (4)'teki koruma gerekir |
| ✗ **Ham glTF `public/` altında** | — | Yukarıdaki üç pazar yerinin şartlarıyla çelişiyor | Yapılmamalı |

**Öneri:** A'da hiç satın alınmış model yok (kod + CC0/CC BY). B'de satın alınan modeller **önce (1) ön-render
videoda**; gerçek zamanlı kullanım gerekirse (3) yazılı izin, olmazsa (4). (2) bütçe çıkarsa en temiz uzun vadeli yol.

### 4. Eski harita, gravür ve fotoğraf

#### 4.1 Süreler (Türkiye ve ABD)

| Kural | Metin | Kaynak |
|---|---|---|
| Genel: yazarın ömrü + 70 yıl; süre ölümü izleyen yılın 1 Ocak'ından başlar | FSEK md. 26–27 | [K12] |
| Anonim eser (yazar belli değil): yayımdan (aleniyet) itibaren 70 yıl | md. 27/3 + md. 12 | [K12][K13] |
| İlk eser sahibi tüzel kişiyse: yayımdan itibaren 70 yıl | md. 27/4 | [K12] |
| Fotoğraflar 2001'den beri ömür + 70 (önce yayım + 20/70) | Commons Türkiye özeti | [K13] |
| İcracı ve fonogram yapımcısı hakları: tespitten itibaren 70 yıl | md. 82 | [K12] |
| **Eser niteliği taşımayan fotoğraf ve resimler:** tespit eden kişi, aynı araçla çoğaltılmasını haksız rekabet hükümleriyle engelleyebilir | md. 84 | [K12] |
| Veri tabanı yapımcısının hakkı: yayımdan itibaren 15 yıl | Ek md. 8 | [K12] |
| **ABD:** 1931'den önce yayımlanmış her eser kamu malı; 1931–1977 arası yurt dışında yayımlanmış ve 1 Ocak 1996'da kaynak ülkede hâlâ korunan eserler yayımdan itibaren **95 yıl** korunur | Cornell (Hirtle) tablosu | [K16] |

ABD satırının bizim için anlamı: Vercel ve GitHub sunucuları ABD'de. Pervititch'in **1931–1945** arası paftaları
1996'da Türkiye'de hâlâ korunuyordu (süre 2015 sonunda doldu), bu yüzden ABD'de yayım + 95 yıl, yani **2026–2040
arası** korunuyor olabilir. 1922–1930 paftaları ABD'de de serbest. Risk düşük (hak sahibi mirasçısı bilinmiyor,
taramaları Commons zaten barındırıyor) ama **tarama görüntüsünü** sayfada göstereceksek 1931 öncesi paftalar seçilmeli.
Paftalardan çıkardığımız **bina izi, kat sayısı, malzeme** bilgi ve olgudur; bu risk onlara uzanmaz.

#### 4.2 Bizim kaynaklarımızın durumu

| Kaynak (belge) | Yapan, ölüm | Türkiye'de | ABD'de | Not |
|---|---|---|---|---|
| **Pervititch paftaları** 1922–45 (04) | Jacques Pervititch, 17 Şub 1877 – **13 Kas 1945** [K14] | Kamu malı (1 Ocak 2016'dan beri) | 1931 öncesi serbest; 1931–45 olasılıkla 2026–2040'a dek korunuyor (§4.1) | Commons dosyası yalnız “PD-Turkey” etiketli, kaynağı **SALT** [K15] → §4.3 |
| Pervititch'in **Nirven ile 1946–50** devamı (04) | Nirven'in kimliği ve ölüm yılı **bulunamadı** | **Belirsiz** | Belirsiz | Kullanmadan önce araştırılmalı |
| **Goad** 1904–06 (04) | Charles E. Goad, ö. 1910 (04) | Kamu malı (tüzel kişi sayılsa da 1976'da biterdi) | Serbest | MIT Dome taramaları “All rights reserved” → BnF/Commons kopyasını kullan (04) |
| **Alman Mavileri** 1913–14 (04) | Deutsches Syndikat (şirket) | Kamu malı (tüzel kişi: yayım + 70) | Serbest | Atatürk Kitaplığı tarama şartları **bilinmiyor** (§4.3) |
| Kauffer, Melling, Allom, Lorichs, Matrakçı, Buondelmonti, Vavassore, Braun–Hogenberg (03, 04) | 16.–19. yy | Kamu malı | Serbest | Sorun yalnız taramayı yapan kurumun şartı |
| Abdullah Frères, Sébah & Joaillier, Robertson (04) | 19. yy sonu – 20. yy başı firmaları | Büyük olasılıkla kamu malı | 1931 öncesi yayım serbest | Firma fotoğrafçılarının tek tek ölüm yılları **doğrulanmadı**; LoC kayıtları “No known restrictions” (04) |
| **Ayverdi**, *19. Asırda İstanbul Haritası* 1958 (04) | Ekrem Hakkı Ayverdi, ö. 1984 | **2054 sonuna dek korunuyor** | Korunuyor | Yalnız bilgi kaynağı (mahalle adı, konum); çizim kopyalanmaz |
| Müller-Wiener 1977, Mango, Berger, Bayülgen & Saner 2024, Van Nice, Byzantium 1200 (03, 08) | Yaşayan ya da yakın tarihte ölmüş yazarlar | **Korunuyor** | Korunuyor | **Ölçü, tarih, konum** (olgu) serbest; **çizimi taramak, izlemek, yayımlamak** değil (03'ün tespiti doğru) |
| Forchheimer & Strzygowski 1893, Labarte 1861, Ebersolt 1910, van Millingen 1899 (03) | 1950'den önce ölmüş | Kamu malı | Serbest | Ölçülü çizimler doğrudan kullanılabilir |
| Mamboury (ö. 1953) & Wiegand (ö. 1936) 1934 (03) | Son yazar 1953 | 1 Ocak 2024'ten beri kamu malı | 1931–77 yurt dışı yayın → **2029'a dek korunuyor olabilir** | 03'te “doğrulanmadı” idi; FSEK hesabı tutarlı |

#### 4.3 Kurumların dijital kopyalar üzerine koyduğu şartlar

| Kurum | Koşul (okunan) | Bizim için | Kaynak |
|---|---|---|---|
| **SALT Araştırma** | Flickr Commons ve saltresearch.org'daki görsel malzeme “**yalnız bireysel araştırma amacıyla**”, **CC BY-NC-ND 4.0**: kredi zorunlu, ticari kullanım yok, “yeniden karıştırılamaz, dönüştürülemez, üzerine inşa edilemez”; ticari talepler e-postayla | **En kısıtlayıcı kaynak.** ND, taramayı kırpıp sayfada göstermeyi ve paftadan bina izi çıkarıp yayımlamayı tartışmalı kılar. Altta yatan eser kamu malı olduğu için şartın gücü tartışmalı (§4.4), ama siteden indirirken kabul edilen şart sözleşme gibi işler. **Aynı paftanın başka kopyası** (BnF, Atatürk Kitaplığı, Commons'ta SALT dışı kaynak) aranmalı; yoksa SALT'a yazılı izin için yazılmalı | [K18] |
| **BnF / Gallica** | Ticari olmayan kullanım ve akademik yayın **serbest ve ücretsiz**, “Source: BnF / gallica.bnf.fr” atfıyla; ticari kullanım (satılan yayın, ücretli hizmet) ruhsat + bedel (en az 3 € + KDV) | Bize uygun. Kauffer, Stolpe, Goad'ın BnF taramaları Commons'ta (04) | [K19] |
| **Library of Congress** | Kurum hak sahibi olmadığını, durumu kullanıcının belirlemesini söylüyor; Abdülhamid albümleri “No known restrictions” (04) | Uygun; künyede kayıt numarası | [K20] |
| **Rijksmuseum** | Koleksiyon verisinin çoğu Kamu Malı işareti ya da **CC0**; telifli olanlar CC BY 4.0; kredi “rica” | Uygun | [K21] |
| **British Library** | 2013'ten beri 1 milyonu aşkın görseli Flickr Commons'a “bilinen telif kısıtı yok” diye koydu, kataloğa bağlantı rica ediyor | Uygun; kurumun güncel şart sayfası bu ortamdan **okunamadı** | [K22] (özet) |
| **İBB Atatürk Kitaplığı** | Nadir eserlerin dijital kopyası form ve ücret tarifesiyle isteniyor; yayım/atıf şartı **bulunamadı**, site bu ortamdan açılamadı | Alman Mavileri için gerekli olabilir → kullanım koşulu **yazılı sorulmalı** | [K23] (özet) |
| NGA (CC0), Getty (Open Content), Met (CC0), Walters (CC BY-NC-SA; Commons PD diyor), MIT Dome (All rights reserved), Leiden (doğrulanmadı) | 04 ve 09'da okundu | NGA/Getty/Met serbest; Walters ve MIT kopyası yerine başka kopya | 04, 09 |

#### 4.4 “Aslına sadık kopya yeni telif doğurmaz” kuralı: AB'de var, Türkiye'de yok

- **AB, DSM Direktifi md. 14:** süresi bitmiş bir görsel sanat eserinin çoğaltılmasından doğan malzeme, kendisi
  özgün bir yaratım değilse **telif ya da bağlantılı hak doğurmaz**; gerekçe (53) kurumların kartpostal gibi kopya
  satmasını engellemediğini de söylüyor [K17]. Yani AB'de bir müzenin kamu malı bir tabloyu taramasına “telif” iddiası
  geçersiz; ama bu kural **sözleşme şartlarını** ve kültür mirası yasalarını ortadan kaldırmaz.
- **İtalya örneği:** Venedik mahkemesi 2022'de, telifi yüzyıllar önce bitmiş Vitruvius Adamı'nın görüntüsünün bir
  yapboz şirketince izinsiz kullanımını İtalyan Kültür Mirası Kanunu'na dayanarak durdurdu; Alman mahkemeleri bu
  kararın Almanya'da uygulanmasını reddetti. Kanun yaratıcı, ticari olmayan, araştırma ve tanıtım kullanımlarını
  bedelden muaf tutuyor [K26] (özet). Ders: **telif bitti diye kültür mirası katmanı bitmez.**
- **Türkiye AB üyesi değil, md. 14 benzeri hüküm yok.** Ama üç dayanak sadık kopyanın yeni bir “eser” olmadığını
  destekliyor: (1) eser tanımı “sahibinin hususiyetini taşıyan” ürün [K12 md. 1/B-a]; (2) md. 6/8, ilmî çalışma ürünü
  olmayan “alelade transkripsiyonlar ve faksimileler”i işlenme saymıyor [K12]; (3) Commons'un Türkiye sayfası
  taramaları bu çerçevede kabul ediyor [K13]. **Karşı risk:** md. 2/3 “bedii vasfı bulunmayan teknik ve ilmî
  fotoğrafları” ilim eseri sayıyor ve md. 84, eser olmayan fotoğrafları haksız rekabetle koruyor [K12]. Md. 84'ün
  uygulanması için kopyayı yapanın onu “ticari maksatla” çoğaltması ve bizim “aynı vasıtadan faydalanarak” (mekanik
  kopya) çoğaltmamız gerekiyor. **Sonuç (görüş değil, okuma):** Türk kurumlarının (SALT, Atatürk Kitaplığı, İ.Ü.)
  taramalarını **olduğu gibi** yayımlamak küçük ama gerçek bir risk; taramadan **bilgi çıkarmak** (bina izi, kat
  sayısı) ya da kendi çizimimizi yapmak çok daha düşük risk.

### 5. Kültür varlığının görüntüsü ve 3B modeli

| Konu | Kural | Bizim durumumuz | Kaynak |
|---|---|---|---|
| **2863 sayılı Kanun md. 34** | Bakanlığa bağlı ören yerleri ve müzelerdeki taşınır/taşınmaz kültür varlıklarının “öğretim, eğitim, bilimsel araştırma ve tanıtma amacı ile” fotoğraf ve film çekimi, mulaj ve kopyası **Bakanlık iznine** bağlı; esaslar yönetmelikte | Kodla, eski gravürden, yayımlanmış ölçüden kurulan model **yerinde çekim ya da kopya değil** → bu maddenin dışında görünüyor. **Müzede/ören yerinde fotogrametri ya da drone çekimi** yapılacaksa izin gerekir | [K24] |
| “Müzelerle Müzelere Bağlı Birimlerde ve Örenyerlerindeki Kültür Varlıklarının Film ve Fotoğraflarının Çekilmesi, Mülaj ve Kopyalarının Çıkarılması Hakkında Yönetmelik” | Adı Bakanlık yönergesinde geçiyor; tam metni **bulunamadı** | — | [K25] |
| **Süreli Kullanım Yönergesi** | Bakanlığa bağlı müze/ören yerlerindeki kültür varlıklarının “**ticari amaçlı** görsellerinin kullanılması, yayımı, tıpkıbasımı” ücrete bağlı | Ticari değiliz; ama bir müzenin **kendi fotoğrafını** (ör. Arkeoloji Müzeleri'nin bir eser fotoğrafı) dokuya koymak izin ister | [K25] |
| Bakanlığın başvuru/hizmet bedeli yönetmeliği | 2863 kapsamındaki başvuruların ücret tarifesi | Bilgi | mevzuat 7.5.46353 (okundu) |
| **Panorama özgürlüğü, FSEK md. 40** | Umumi yol, cadde ve meydanlara kalıcı konmuş güzel sanat eserleri “resim, grafik, fotoğraf ve saire ile” çoğaltılıp yayılabilir; **mimarlık eserlerinde yalnız dış şekil**. Commons: iç mekân ve parklar/müzeler kapsam dışı | Tarihî yapıların teliften zaten çıktı (Sinan ö. 1588); md. 40 yalnız **1923 sonrası** yapılarda önemli (ör. bugünkü Galata Köprüsü 1994, Boğaziçi Köprüsü 1973, yeni AKM). “Saire” 3B modeli kapsıyor mu, **belirsiz** → modern yapılarda yalnız dış cephe, temsilî ayrıntıda | [K12][K13] |
| **Camiler (Diyanet, Vakıflar)** | Cami içinde çekim için müftülük/VGM iznine dair bir düzenleme **bulunamadı**; Milli Saraylar görüntülerinin ticari amaçla kullanılamayacağı haberlerde geçiyor | Yerinde çekim yoksa konu dışı; Ayasofya'nın 2022 bakanlık taraması zaten kamuya açık değil (10) | Arama özeti; **doğrulanmadı** |
| Kutsal mekânın temsili | Hukuki değil, toplumsal hassasiyet: ezanın döngü olarak çalınması, camide insan figürü, haç/hilal yerleşimi | 12 ve 16'daki ilkeler (kaynağa dayalı, “temsilî” etiket) yeterli | 12, 16 |

### 6. Yapay zekâ çıktıları

#### 6.1 Çıktı kimin? (telif koruması)

| Yer | Durum (Aralık 2026) | Kaynak |
|---|---|---|
| **ABD** | Telif Ofisi Bölüm 2 raporu (29 Ocak 2025): çıktı yalnız insan yeterli ifade öğesini belirlediğinde korunur; **yalnız istem yetmez**; insanın seçip düzenlediği, değiştirdiği ya da insan eserinin seçilebildiği çıktı korunabilir. Thaler davasında Yüksek Mahkeme 2 Mart 2026'da başvuruyu kabul etmedi; D.C. Circuit'in “insan yazar şart” kararı yürürlükte | [K27][K28] |
| **AB** | Özel hüküm yok; eser kavramı “yazarın kendi entelektüel yaratımı” içtihadına dayanıyor; İtalya 10 Ekim 2025'te yürürlüğe giren 132 sayılı Yapay Zekâ Kanunu'yla yalnız insan yaratıcılığını koruyacağını yazdı; BK'nin CDPA md. 9(3) “bilgisayarla üretilmiş eser” hükmü ayrı bir yol | [K29] (ikincil) |
| **Türkiye** | Özel düzenleme yok; FSEK eser tanımı “hususiyet” istiyor; kamuya açık kaynaklarda yapay zekâ çıktısının eser sahipliğine dair Türk mahkeme kararı ya da Telif Hakları Genel Müdürlüğü emsali **yok**; doktrinde baskın görüş yapay zekâyı eser sahibi saymıyor, insan katkısı tartışmalı | [K12][K29] |

Bize anlamı: Yapay zekâyla üretilmiş bir gravür sahnesinin ya da modelin **telifi büyük olasılıkla kimseye ait değil**;
yani (a) biz de onu başkasına karşı koruyamayız, (b) bağlayıcı olan tek şey aracın sözleşmesi ve (c) çıktı, girdi
olarak verdiğimiz eserin (gravür) telifini taşır: girdiyi **kamu malı** seçmek bu yüzden önemli (09'un iş akışı doğru).

#### 6.2 Araç sözleşmeleri

| Araç | Çıktının sahibi / lisansı | Herkese açık sitede gösterim | Özel yükümlülük | Kaynak |
|---|---|---|---|---|
| **Hunyuan3D 2.1** (ve aynı ailedeki HY-World, HunyuanVideo; 10, 11) | “Tencent çıktıda hak iddia etmez” (§6d) | ❌ **Lisans AB, BK ve G. Kore'de geçerli değil** (başlık); §5c: çalışmaları **ya da çıktıyı** bölge dışında “kullanma, çoğaltma, değiştirme, dağıtma veya **gösterme**” yasak; kabul edilebilir kullanım politikası da “bölge dışında” kullanımı yasaklıyor | Dağıtımda lisans kopyası ve “Notice” dosyası; hizmet sağlarken son kullanıcıya gerçek sağlayıcıyı ve **“Tencent ile ilişkimiz yok”** beyanını göstermek (§3e); 1 milyon aylık kullanıcı üstünde ayrı izin. **09'daki bulgu doğrulandı** | [K31] |
| **Meshy** | Ücretsiz plan: **CC BY 4.0**, “çıktı sizin”, atıfla ticari; ücretli planlar: özel, tam ticari | ✅ | Ücretsizde atıf (künyede “Meshy ile üretildi, CC BY 4.0”) | [K32] |
| **Tripo** | Kaynaklar çelişiyor: yardım sayfası ücretsiz kullanıcının girdi ve çıktısında **bütün hakların Tripo'da** olduğunu söylüyor, blog yazıları “CC BY 4.0” diyor; ücretli plan özel + ticari | ⚠️ ücretsiz: kullanma; ücretli: ✅ | Resmî şart sayfası bu ortamdan okunamadı (403) | [K33] (özet) |
| **Hyper3D Rodin** | “Çıktının kullanımını kısıtlamayız”; özel olarak işaretlenebilir; telif garantisi yok | ✅ | — | [K34] |
| **World Labs (Marble / Atlas)** | **“Low-Tier” = ücretsiz ve Standard katman:** çıktının bütün hakları World Labs'te; bize geri alınabilir, **yalnız kişisel, ticari olmayan** kullanım lisansı (kullan, çoğalt, değiştir, uyarla) — **dağıtma ve kamuya gösterme hakkı sayılmamış**. **Pro ve üstü:** çıktı bizim, kamuya gösterme dahil | ⚠️ yalnız Pro ve üstüyle | Çıktının kaynağını yanlış gösteremeyiz; istenirse World Labs'i sağlayıcı olarak anarız; filigran/kaynak verisi silinemez. Marble 8 Ocak 2027'de kapanıyor (10) | [K35] |
| **Kling** | “Çıktının sahibi sizsiniz, biz iddia etmeyiz” (4.4); Kling'e girdi ve çıktıyı kendi işi için kullanma, kamuya gösterme lisansı veriyoruz (4.7.1) | ✅ | **Yazılı izin yoksa çıktıyı dağıtırken Kling markası/logosuyla etiketlemek** ya da “Kling AI ile üretildi” diye belirgin yazmak zorunlu (4.5) | [K36] |
| **OpenAI (Sora, görüntü)** | “Çıktının sahibi sizsiniz”, OpenAI haklarını devreder | ✅ | Sora 2 API 24 Eylül 2026'da kapandı (11) | [K37] |
| **Google Gemini API (Veo/Omni Flash, görüntü)** | “Google üretilen içerikte sahiplik iddia etmez”; aynı içeriği başkalarına da üretebilir | ✅ | Hizmet “profesyonel/iş amaçlı geliştiriciler” için; **AEA, İsviçre, BK'daki kullanıcılara açılan uygulamada yalnız ücretli hizmet** kullanılabilir; çıktılar SynthID filigranlı (11) | [K38] |
| **Stability AI Community License** (SPAR3D/SF3D, 09) | “Çıktıların sahibi sizsiniz” | ✅ | Yıllık gelir 1 milyon $ altı ücretsiz; ticari kullanımda kayıt | [K39] |
| **Açık MIT/Apache modeller** (TRELLIS.2, TripoSG, Hi3DGen, Wan 2.1, Matrix-3D; 09, 10, 11) | Lisans çıktıya şart koymuyor | ✅ | En temiz yol; bağımlılık lisansları ayrı (ör. nvdiffrast ticari değil, 09) | 09, 10, 11 |

**Hunyuan ve herkese açık site:** Türkiye “bölge” içinde, yani üretim yapmak lisansa uygun; ama sitemiz AB'den de
açılıyor ve AB'deki bir ziyaretçinin ekranında göstermek lisansın sözüyle açıkça çelişiyor. Tek “uyumlu” çare AB, BK
ve G. Kore'yi coğrafi engellemek; bu kişisel bir kitaplık sitesi için kabul edilemez. Tencent'in dava açma olasılığı
düşük, ama metin açık. **Karar: Tencent bölge lisanslı hiçbir model (Hunyuan3D, HY-World, HunyuanVideo, WorldMirror)
çıktısı sitede kullanılmaz.**

#### 6.3 Etiketleme ve AB Yapay Zekâ Yasası

- **Md. 50(4):** “Derin sahte” (gerçek yer, nesne ya da olaylara benzeyen ve gerçekmiş gibi görünen yapay zekâ
  görüntüsü, sesi, videosu) üreten sistemi kullananlar bunu açıklamak zorunda; **açıkça sanatsal/yaratıcı** bir eserde
  yükümlülük, eserin keyfini bozmayacak uygun bir açıklamayla sınırlı. 2 Ağustos 2026'dan beri uygulanıyor [K30 md. 50,
  md. 113].
- **Kapsam:** AB dışındaki kullanıcılara da uygulanır, **eğer çıktı AB'de kullanılıyorsa** (md. 2(1)(c)); ama
  “tamamen kişisel, mesleki olmayan bir etkinlikte yapay zekâ kullanan gerçek kişiler”in kullanıcı yükümlülüklerine
  uygulanmaz (md. 2(10)) [K30]. Kişisel kitaplık sitesi büyük olasılıkla bu istisnaya girer; girmese bile 16'daki
  “yorum” etiketi md. 50(4)'ü zaten karşılar.
- **Sağlayıcı tarafı (md. 50(2)):** araç üreticileri çıktıyı makinece okunur biçimde işaretlemekle yükümlü (SynthID
  gibi); World Labs şartları bu işaretleri silmeyi yasaklıyor [K30][K35]. Bizim için: üretilen dosyaların meta verisini
  ve filigranını **silmemek**, 16'daki `digitalSourceType: trainedAlgorithmicMedia` kaydını tutmak.

### 7. Ses

| Kaynak | Kural | Bizim için | Kaynak |
|---|---|---|---|
| **Freesound** | CC0 (her şey serbest, yalnız “yazarım” deme), CC BY 4.0 (her kullanımda yazarı an), CC BY-NC 4.0 (“yaptığın işten para kazanamazsın”); eski Sampling+ (NC gibi + reklam yasağı). Atıf örneği: `"ses1" by kullanıcı1 (https://freesound.org/s/ID/) licensed under CC BY 4.0` | CC0 ve CC BY güvenli; NC ve Sampling+ kaçınılsın; **BY-SA sesleri videoya eşleme** (uyarlama, §2.2) | [K40] |
| **BBC Sound Effects (RemArc)** | Sesler BBC telifli; kişisel, eğitim, araştırma amaçlı kullanım; ticari değil; atıf; “araştırma” yapay zekâ eğitimini kapsamıyor; lisans sayfası JS ile yüklendiği için **tam metin okunamadı** | Herkese açık bir sitenin “kişisel” sayılıp sayılmayacağı belirsiz → **kullanmayalım** ya da BBC'ye soralım | [K41] (özet) |
| **Ezan kayıtları** | Ezanın sözü ve makamı kamu malı; ama **her kayıtta müezzinin icracı hakkı ve yapımcının hakkı** tespitten itibaren 70 yıl sürer | Freesound'daki ezanlar CC BY ve hoparlörlü/modern (12). Seçenekler: CC BY kayıt + atıf; **1955 öncesi** tespit edilmiş taş plak (Türkiye'de hak süresi dolmuş olabilir, plak bazında doğrulanmalı); ya da kendi/ısmarlama kayıt, yazılı izinle | [K12 md. 82], 12 |
| **Kilise müziği (Bizans ilahisi)** | Besteler Orta Çağ'dan, kamu malı; modern koro kayıtları icracı ve yapımcı haklarıyla korunur | Yalnız CC0/CC BY kayıt ya da izinli kayıt. Bizans'ta çan yerine semantron (12) | [K12 md. 82], 12 |
| **Yankı dosyaları (IR)** | OpenAIR çoğunlukla CC BY (12) | Uygun, atıfla | 12 |
| **Bugünkü fon müziği** (K-41) | Bir kayıt CC BY 4.0 (künyede var); dördü kullanıcının arkadaşının kayıtları, “kayıt sahibinin izniyle” | **Açık soru:** izin (a) herkese açık **depoda** dosyanın kopyalanmasını, (b) bestelerin telifini kapsıyor mu? Dört parçanın bestecileri ve ölüm yılları bu belgede **doğrulanmadı**; besteci 1956'dan sonra ölmüşse besteye ait hak (MESAM alanı) sürüyor olabilir | `scripts/tarih/README.md`, `docs/DECISIONS.md` K-41 |

### 8. Yazı tipleri, harita verisi, yükselti, Google 3B karoları

#### 8.1 Dönem yazıları için yazı tipleri

| Yazı tipi | Lisans | Kapsam (Google Fonts meta verisi) | Not |
|---|---|---|---|
| **Amiri** (sitede var), Noto Naskh Arabic, Aref Ruqaa, Reem Kufi | OFL | Arap harfleri | Osmanlıca kitabe, rik'a, kûfî için |
| **GFS Didot**, GFS Neohellenic, **Cardo**, EB Garamond, Literata (sitede var) | OFL | Yunanca (+ genişletilmiş) | Bizans yazıtları için Cardo/GFS |

Kaynak: Google Fonts deposundaki `METADATA.pb` dosyaları [K43]. OFL kuralları [K42]: web sayfasında `@font-face`
ile sunmak açıkça serbest (2.1); **alt kümeleme (subset) değişiklik sayılır**, serbesttir ama “Ayrılmış Yazı Tipi
Adı” varsa değişmiş dosya o adla anılamaz (2.6); belgeye gömmek serbest (1.12); yazı tipiyle yapılmış görsel (ör.
3B kitabeye işlenmiş yazı dokusu) **OFL'ye tabi olmaz** (1.13). Bugünkü `scripts/fonts/subset-amiri.py` (K-52) için:
Amiri'nin Ayrılmış Adı var mı kontrol edilmeli (**doğrulanmadı**).

#### 8.2 OpenStreetMap (ODbL)

- **Üretilmiş eser (produced work):** OSM verisinden yapılmış görüntü, video, ses; PNG/JPG/SVG gibi raster görseller
  genellikle böyle sayılır. **Türetilmiş veri tabanı:** yayımlanan sonucun amacı ham verinin geri çıkarılmasına
  elverişliyse (GeoJSON, veri dökümü) veri tabanıdır [K45].
- **ODbL 4.6:** türetilmiş bir veri tabanını ya da **türetilmiş veri tabanından yapılmış üretilmiş eseri** kamuya
  kullanan, o veri tabanını makinece okunur biçimde sunmak zorunda [K44]. Yani glTF'yi “üretilmiş eser” saysak bile,
  onu yapmak için oluşturduğumuz bina izi veri tabanını ODbL ile paylaşmamız gerekir.
- **Katmanlar kuralı (OSMF, 2014):** bir “özellik türü”nün (ör. binalar) verisinin tamamı OSM dışından geliyorsa SA o
  türe uygulanmaz; **aynı türde OSM ile OSM dışı veriyi karıştırırsak** (ör. bugünkü binalar OSM'den, yıkılmışlar
  Pervititch'ten, “OSM'de olmayanları ekle” mantığıyla) OSM dışı katman da paylaşılmalı [K46].
- **Atıf:** “© OpenStreetMap contributors” ve `openstreetmap.org/copyright` bağlantısı; etkileşimli haritada köşede ya da
  bağlantılı bir “Veri lisansları” sayfasında; videoda kapanış yazısında [K47].

Bize anlamı: 04'teki TimeWalk kuralı (“ayakta kalan binalarda bugünkü OSM izi, yıkılmışlarda harita mürekkebi”)
**bütün bina veri setimizi ODbL yapar.** Bu kötü değil (zaten açık paylaşmak istiyoruz; OpenHistoricalMap'e katkı
fikriyle de uyumlu, 03), ama bilinçli karar olmalı ve veri dosyası depoda ODbL notuyla durmalı. Türkiye'de ayrıca
veri tabanı yapımcısı hakkı (15 yıl) var [K12 Ek md. 8]; ODbL bu hakkı da düzenliyor.

#### 8.3 Yükselti verisi

- **Copernicus DEM GLO-30/90:** “genel kamuya ücretsiz”, lisans koşullarıyla [K49]; künyedeki zorunlu not bugün
  doğru biçimde var (`Sections.tsx`, README) ve 3B şehir de aynı veriyi kullanacağı için yeterli.
- **Mapzen Terrarium:** Tilezen'in atıf belgesi veri kaynaklarının atfını **zorunlu** tutuyor; İstanbul için ilgili
  satırlar “Europe terrain data produced using Copernicus data and information funded by the European Union – EU-DEM
  layers” ve/veya “SRTM … courtesy of the U.S. Geological Survey” [K50]. Bugünkü künye yalnız “Mapzen Terrarium
  karolarından (AWS Açık Veri)” diyor → **eksik**; silüet (`lib/tarih/siluet.ts`) hâlâ bu veriye dayanıyor.

#### 8.4 Google Photorealistic 3D Tiles (Map Tiles API)

| Madde | Kural | Kaynak |
|---|---|---|
| Önbellek | Yalnız şartların izin verdiği kadar; önceden çekme, dizinleme, saklama yasak; **çevrimdışı kullanım yasak** | [K48] |
| Türetme | “Google Haritalar içeriğinden içerik üretme”: uydu görüntüsünden çizim, **3B ya da arazi modeli kurma** yasak | [K48] |
| Kullanım amacı | Yalnız harita görselleştirme; görüntü analizi, nesne tanıma, coğrafi veri çıkarma yasak | [K48] |
| Video | Yalnız **en çok 30 saniyelik**, uygulamanın yeteneklerini anlatan, “yalnız tanıtım amaçlı” yazılı tanıtım videosu; Street View içermez | [K48] |
| Atıf | Google Haritalar logosu ve veri sağlayıcı atfı görünür, değiştirilmemiş | [K48] |

Bize anlamı: Google 3B karoları ancak **bugünkü İstanbul (1923–)** perdesinde, **canlı** ve logolu bir pencere olarak
kullanılabilir (ücretli API; faturalı hesap gerekir). Ön-render uçuşlarımıza, PWA önbelleğine (sitemizin service
worker'ı!) ve tarihî maketin altlığına **giremez**. Service worker'ın bu karoları önbelleğe almaması ayrıca
ayarlanmalı. Cumhuriyet dönemi için açık alternatifler (OSM, İBB açık verisi) 05'te ele alınacak.

### 9. Sınıflandırma: depoya girebilir / yalnız CDN'e / hiç kullanılmaz

| Sınıf | Neler | Koşul |
|---|---|---|
| **🟢 Depoya girebilir** (açık depo + site) | Kendi kodumuzla üretilen her şey; CC0 (Quaternius, Kenney, Poly Haven, Freesound CC0); kamu malı taramalar (BnF, LoC, NGA, Met, Rijksmuseum, Getty, BL Flickr; Commons'ta SALT dışı kaynaklı olanlar); CC BY ve CC BY-SA modeller/görseller (ayrı dosya, yanında lisans notu); kamu malı haritalardan çıkardığımız bina izi verisi; ODbL veri (OSM ile karışmışsa); Copernicus türevleri (notla); OFL yazı tipleri; **açık MIT/Apache modellerin çıktıları**; Meshy ücretsiz (CC BY) ve Meshy/Rodin/Tripo **ücretli** çıktıları; World Labs **Pro** çıktıları; OpenAI/Gemini/Kling (etiketle) çıktıları | Her dosya `LISANSLAR` kaydında; değişiklik notu; NC'ler ayrı klasörde işaretli |
| **🟡 Yalnız CDN'e (depo dışı, özel depolama)** | Satın alınmış modeller (Fab Standard, CGTrader RF, eski Sketchfab Standard; TurboSquid yalnız onayla), Mixamo ham dosyaları; büyük ham taramalar (boyut için); izni yalnız sitede yayımı kapsayan kayıtlar (ör. fon müziği, izin depoyu kapsamıyorsa) | §3.3 yol 4: makul koruma + sitede “yeniden yayım yasak” şartı; tercihen yol 1 (yalnız ön-render video) |
| **🔴 Hiç kullanılmaz** | Tencent bölge lisanslı model çıktıları (Hunyuan3D, HY-World, HunyuanVideo, WorldMirror); Tripo ücretsiz katmanı; World Labs ücretsiz/Standard çıktısı; Google 3B karolarından önbellek, türetme, uzun video; Synty; BBC RemArc sesleri; SALT taramalarından türev (izin alınmadıkça); telifli modern ölçülü çizimlerin taraması/izlemesi (Müller-Wiener, Bayülgen & Saner, Van Nice, Ayverdi 1958); Byzantium 1200 görselleri; Editoryal lisanslı modellerin değiştirilmiş hâli; kaynağı şüpheli “CC” modeller (yeniden yükleme); izinsiz müze/ören yeri fotogrametrisi; araştırma lisanslı modeller (NVIDIA Lyra, Roblox Cube; 09, 10) | — |

### 10. Sayfada künye (credits) gösterimi: önerilen biçim

Bugünkü künye (`components/tarih/Sections.tsx`, `Credits`) elle yazılmış paragraflar + Commons görsel listesi. 3B
dünyada nesne sayısı yüzlere çıkacağı için **tek veri kaynağından üretilen** bir künye gerekiyor.

**1) Tek kayıt dosyası** (ör. `lib/tarih/lisanslar.json` ya da her varlık klasöründe `kunye.json`; ad sonra seçilir):

```jsonc
{
  "id": "galata-kulesi-1453",
  "ad": "Galata Kulesi (Khristos Kulesi), 1453",
  "tur": "model",                       // model | doku | harita | gorsel | ses | video | veri | yazi-tipi
  "yapan": "Kod: bu proje (lib/tarih/yapilar/kule.ts)",
  "kaynaklar": [                        // dayandığı belgeler (16'daki kanıt kartıyla aynı)
    { "ad": "Lorichs 1559, levha 9", "url": "https://...", "lisans": "Kamu malı" }
  ],
  "lisans": { "kod": "CC-BY-SA-4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0/deed.tr" },
  "degisiklik": "Seyreltildi (440k → 40k üçgen), KTX2'ye çevrildi",   // CC: değişikliği belirt
  "kanit": "tahmin",                    // bilinen | tahmin | temsili (16)
  "yz": null,                           // ya da { "arac": "Meshy 7.5", "tarih": "2027-01-12", "girdi": "Lorichs levha 9 (kamu malı)" }
  "dagitim": "depo"                     // depo | cdn | video-ici
}
```

**2) Üç görünüm, aynı veriden:**

| Yer | Ne gösterir | Biçim |
|---|---|---|
| **Sahnedeki bilgi kartı** (nesneye dokununca) | Kısa satır + kanıt düzeyi + “Künye” bağlantısı | “Galata Kulesi, 1453 · temsilî · Lorichs 1559'a dayanır — *Künye*” |
| **Künye bölümü** (sayfa sonunda, bugünkü yer) | Gruplar: *Harita ve veri* · *3B modeller* · *Görseller* · *Ses ve müzik* · *Yazı tipleri* · *Yapay zekâ kullanılan öğeler* | CC'nin dört öğesi: **Başlık — Yapan, Kaynak (bağlantı), Lisans (bağlantı); değişiklik.** Örnek: “*Siege of Constantinople 1453* — Sémhur, Wikimedia Commons, CC BY-SA 4.0; kıyı ve surlar uyarlandı, aynı lisansla paylaşılır.” |
| **Depoda lisans dosyası** (`public/tarih/LISANSLAR.md`, betikle üretilir) | Aynı liste + dosya yolları + lisans tam adları | Depoyu çatallayan herkes hangi dosyanın hangi lisansta olduğunu görür |

**3) Zorunlu özel satırlar** (kaynaklarına göre birebir yazılmalı):

- Copernicus: bugünkü not (README'deki İngilizce metin) [K49].
- Terrarium: “Europe terrain data produced using Copernicus data and information funded by the European Union –
  EU-DEM layers; SRTM … courtesy of the U.S. Geological Survey” (hangisinin İstanbul'u kapsadığı ayrıca bakılmalı) [K50].
- OSM kullanılırsa: “© OpenStreetMap katkıcıları” → `openstreetmap.org/copyright` [K47].
- Google 3B karoları kullanılırsa: görünümün içinde Google Haritalar logosu + veri sağlayıcıları [K48].
- Kling kullanılırsa: “Kling AI ile üretildi” [K36]; World Labs istenirse sağlayıcı olarak [K35]; Meshy ücretsiz
  çıktısı: “Meshy ile üretildi, CC BY 4.0” [K32].
- BnF taraması: “Kaynak: gallica.bnf.fr / BnF” [K19]; SALT izni alınırsa: “Salt Araştırma, [arşiv adı]” [K18].

**4) Yapay zekâ öğeleri** için ayrıca görüntünün üstünde (16'daki “yorum” etiketi) ve künyede: araç + sürüm + tarih +
girdinin adı ve lisansı. Bu, hem AB md. 50(4)'ü hem 16'daki APA künye ilkesini karşılar.

### 11. Risk tablosu

Seviye = olasılık × etki. Olasılık: gerçekleşme ya da şikâyet gelme ihtimali. Etki: kaldırma talebi, sitenin bir
bölümünün yeniden yapılması, para cezası/tazminat.

| # | Risk | Seviye | Olasılık | Etki | Önlem |
|---|---|---|---|---|---|
| R1 | Satın alınmış modelin ham dosyası açık depoya ya da `public/`'e girer | **Yüksek** | Orta (kolay hata) | Yüksek: lisans iptali, Sketchfab'da bedelin 25 katına kadar ücret, kaldırma | Yalnız ön-render video; `.gitignore` + CI'da “lisans kaydı olmayan varlık” denetimi; §3.3 |
| R2 | Hunyuan/Tencent bölge lisanslı çıktının sitede AB'ye gösterilmesi | **Yüksek** (metin açık) | Düşük (yaptırım) | Orta: lisans ihlali, kaldırma | Tencent ailesini hiç kullanma (§6.2) |
| R3 | World Labs ücretsiz/Standard ya da Tripo ücretsiz çıktısının yayımı | **Orta** | Orta | Orta: hak sahibi platform, geri alınabilir lisans | Yalnız Pro/ücretli katman ya da MIT modeller |
| R4 | SALT taramasının (CC BY-NC-ND) uyarlanarak yayımı | **Orta** | Düşük–orta (Türk kurumu, Türkçe site, görünür) | Orta: kaldırma talebi, itibar | Aynı paftanın BnF/Commons/Atatürk kopyası; yoksa SALT'a yazılı izin |
| R5 | BY-SA'nın birleşik dosyaya/videoya “bulaşması” | Orta | Orta | Düşük: sonuç yalnız “o dosya da BY-SA olmalı” | Ayrı dosyalar, değişiklik notu, BY-SA ses yok |
| R6 | NC varlık + ileride bağış/reklam | Orta | Düşük | Orta | NC'den kaçın; varsa ayrı klasör ve “bağış açılırsa çıkar” notu |
| R7 | Kaynağı şüpheli “CC” model (başkasının modelini yeniden yükleyen) | Orta | Orta (08 ve 12 örnek buldu) | Orta: asıl sahibin kaldırma talebi | Yükleyen = yapan mı kontrol; tersine görsel arama; şüphede kullanma |
| R8 | Pervititch 1931–45 paftası görüntüsünün ABD'de hâlâ telifli olması | Düşük | Çok düşük | Düşük | Görüntü olarak 1931 öncesi paftalar; sonrası yalnız veri kaynağı |
| R9 | Türk kurumunun taramasında FSEK md. 84 (eser olmayan fotoğraf) iddiası | Düşük | Düşük | Düşük–orta | Mümkünse yabancı kurum kopyası; Türk kurumuna atıf + izin |
| R10 | Müze/ören yerinde izinsiz fotogrametri ya da drone (2863 md. 34) | **Orta** (yapılırsa) | Düşük (planlanmıyor) | Orta–yüksek: idari işlem | Yerinde çekim yapma; gerekirse İl Kültür ve Turizm Müdürlüğü izni |
| R11 | Telifli modern ölçülü çizimin (Müller-Wiener vb.) izlenip yayımlanması | Orta | Düşük–orta (cazip) | Orta | Yalnız ölçü/konum al; çizimi kendin yap; künyede “ölçüler X'ten” |
| R12 | Google 3B karolarının önbelleğe alınması (service worker) ya da videoya pişirilmesi | Orta | Orta (PWA otomatik önbellekler) | Orta: API erişiminin kapanması | Karoları service worker dışında tut; video yok |
| R13 | OSM izi + tarihî iz karışımının ODbL paylaşım yükümlülüğünün atlanması | Düşük | Orta | Düşük | Bina verisini ODbL ile depoda yayımla |
| R14 | Fon müziği izninin depo dağıtımını ve beste haklarını kapsamaması | **Orta** | Düşük | Orta: kaldırma, yeni müzik | Kullanıcı yazılı izin kapsamını teyit etsin; besteci ölüm yılları kontrol; gerekirse dosyaları depodan çıkarıp yalnız CDN |
| R15 | Atıf eksikleri (Terrarium, değişiklik notları, depoda lisans dosyası yok) | Düşük | Yüksek (şu an var) | Düşük | §10 künye sistemi; `public/tarih/LISANSLAR.md` |
| R16 | Kling markalama şartına uyulmaması | Düşük | Orta | Düşük | Kling kullanılırsa etiket; tercihen Kling yerine açık model |
| R17 | AB Yapay Zekâ Yasası md. 50 etiket eksikliği | Düşük | Çok düşük (kişisel istisna) | Düşük | 16'daki “yorum” etiketi her yapay zekâ öğesinde |
| R18 | Araç şartlarının değişmesi (Marble kapanıyor, Sora API kapandı) | Orta | Yüksek | Düşük–orta: yeniden üretim | Çıktıyı ve o günkü şartın kopyasını (PDF, tarih) arşivle; açık modelleri tercih et |

### 12. Projeye lisans kontrol listesi

Her yeni varlık (model, doku, harita, görsel, ses, video, veri, yazı tipi) **depoya ya da CDN'e girmeden önce**:

1. ☐ **Kaynak adresi ve yükleyen** kaydedildi; yükleyen gerçekten yapan mı? (Şüphede kullanma.)
2. ☐ **Lisans adı, sürümü, bağlantısı** kaydedildi; lisans sayfasının o günkü kopyası (PDF/ekran) `docs/` dışında
   saklandı (şartlar değişiyor).
3. ☐ **Altta yatan eserin** süresi hesaplandı (yazar + ölüm yılı; anonim/tüzel kişiyse yayım yılı; ABD için 1931 kuralı).
4. ☐ **Taramayı yapan kurumun** şartı okundu (SALT ND? BnF ticari? Atatürk Kitaplığı?). Daha serbest bir kopya var mı?
5. ☐ Lisans **NC / ND / SA / Editoryal / bölge kısıtı** içeriyor mu? İçeriyorsa §2 ve §6.2'ye göre karar yazıldı.
6. ☐ **Değiştirdik mi?** (seyreltme, yeniden dokulama, kırpma, birleştirme, izleme) → değişiklik notu yazıldı; SA ise
   çıktının lisansı belirlendi.
7. ☐ **Dağıtım sınıfı** seçildi: depo / yalnız CDN / yalnız video içi (§9). Ücretli model **asla** depoya girmez.
8. ☐ **Yapay zekâ** kullanıldıysa: araç + sürüm + katman (ücretsiz mi ücretli mi) + tarih + girdi ve girdinin lisansı
   kaydedildi; aracın şartı “kamuya gösterim” izni veriyor mu? Marka/etiket şartı var mı? Filigran/meta veri silinmedi.
9. ☐ **Yerinde çekim** (müze, ören yeri, cami, drone) yapıldıysa izin belgesi var.
10. ☐ **Atıf satırı** künye kaydına eklendi; zorunlu metinler (Copernicus, Terrarium, OSM, Google, Kling, BnF) birebir.
11. ☐ **Ses videoya eşlendiyse** sesin lisansı BY-SA/NC/ND değil.
12. ☐ PWA/service worker bu dosyayı önbelleğe alıyorsa lisans buna izin veriyor (Google 3B karoları **hayır**).
13. ☐ Faz sonunda: `LISANSLAR.md` yeniden üretildi; künye sayfası ile depo listesi aynı; kaydı olmayan varlık yok (CI
    denetimi önerilir).

---

## Bize uygunluk

**A — Yaşayan maket (kodla üretilmiş, stilize):** Hukuken en temiz yol. Geometri bizim kodumuz; girdiler kamu malı
gravür ve haritalar, Commons'taki BY-SA haritalar (ayrı dosya, BY-SA veri), CC0 animasyon ve sesler, OFL yazı
tipleri. Tek dikkat: Pervititch/Goad'dan bina izi çıkarırken **SALT kopyası yerine** BnF/Commons/başka kopya; OSM ile
karıştırırsak veri ODbL. Telifli modern planlardan (Müller-Wiener vb.) yalnız ölçü. *Yarar:* her şey açık depoya
girebilir; künye otomatik üretilir. *Yaramaz:* yok.

**B — Gerçekçi canlandırma (satın alınmış/ısmarlama modeller, ön-render):** Lisans açısından **ön-render video
B'nin doğal teslim biçimi**: satın alınan model bizim bilgisayarımızda kalır, sitede yalnız video olur, bütün pazar
yerlerinin şartlarına uyar. Gerçek zamanlı kullanım istenirse önce satıcıdan yazılı izin, sonra depo dışı + makul
koruma. Ismarlama modelde sözleşmeye **telif devri ya da CC BY/CC0 lisansı** yazılmalı. Editoryal lisanslı modeller
(TurboSquid Ayasofya'larının çoğu) değiştirilemediği için maketle birleştirilemez. *Yaramaz:* Synty, Mixamo ham dosyası
depoda, Google 3B karolarından video.

**C — Yapay zekâ sokak sahneleri:** Hukuki risk **araç seçimindedir**, çıktının telifinde değil. Temiz: açık
MIT/Apache modeller (Matrix-3D, TRELLIS.2, Wan 2.1) ve ücretli katmanında özel çıktı veren araçlar (Meshy, Rodin, World
Labs Pro/Atlas — Atlas şartı ayrıca okunmalı). **Kesinlikle dışarıda:** Tencent ailesi (bölge ve gösterim yasağı).
Girdi gravür kamu malı olmalı; çıktı “yorum” etiketli ve künyede araç/sürüm/girdi kayıtlı olmalı. Çıktının telifi
büyük olasılıkla kimseye ait olmadığı için bizim de onu koruma iddiamız olmaz; bu bir sorun değil.

## Denemeler

Bu belgede yazılım deneyi yapılmadı; “deney” yerine **birinci elden metin okuma ve depo denetimi** yapıldı
(scratchpad: `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a17/raw/`, betik `…/a17/bin/get.sh`):

1. **Lisans ve yasa metinleri ham hâliyle indirilip okundu:** CC BY-SA 4.0/3.0, CC BY-NC 4.0, CC SSS; FSEK (mevzuat.gov.tr
   PDF'i, 49 sayfa: md. 1/B, 2, 4, 6, 12, 26, 27, 38, 40, 82, 84, Ek 8); 2863 sayılı Kanun (43 sayfa, md. 19, 34);
   DSM Direktifi (md. 14, gerekçe 53); AB Yapay Zekâ Yasası (md. 2, 50, 113); Hunyuan3D 2.1 lisansı (ham metin);
   World Labs, Kling, Rodin, OpenAI, Gemini API, Stability şartları; Sketchfab, CGTrader, TurboSquid, Fab; ODbL ve üç
   OSMF kılavuzu; Google Map Tiles politikaları; GitHub Hizmet Şartları D.5; SALT hak beyanı; BnF ticari kullanım
   sayfası; OFL SSS'si.
2. **Depo denetimi** (salt okunur): depoda `LICENSE`/`COPYING` dosyası yok; `package.json`'da lisans alanı yok;
   `public/tarih/geo.json` (BY-SA uyarlama) yanında lisans notu yok (künyede var); `scripts/tarih/images.src.json`'da 27
   görselin lisans dağılımı: 17 kamu malı, 3 CC BY-SA 4.0, 1 CC BY-SA 3.0, 1 CC BY-SA 2.0, 1 CC BY 3.0, 1 CC BY 2.0,
   2 “kamu malı · fotoğraf CC0”, 1 “kamu malı · fotoğraf CC BY-SA 4.0”; 3'ü kırpılmış → künyede “kırpıldı” notu yok
   (CC değişiklik bildirimi). `public/tarih/ses/` iki dosya (7,3 + 8,8 MB) depoda.
3. **Google Fonts meta verisi** (9 yazı tipi) GitHub'dan okundu: hepsi OFL.
4. Commons API paylaşılan IP yüzünden hız sınırına takıldı (429); Pervititch kategorisi HTML'den okundu.

## Açık kalanlar / doğrulanamayanlar

- **Fab EULA tam metni** (JS ile yükleniyor) okunamadı; yalnız “bağlayıcı değildir” notlu özet okundu.
- **Tripo** şart sayfası (403) ve **Meshy** kullanım şartları sayfası (403) okunamadı; Meshy için belge sitesindeki
  lisans tablosu, Tripo için yardım/blog özetleri kullanıldı (çelişkili).
- **World Labs Atlas**'ın özel şartları (10'da da açık), Gemini Omni Flash çıktılarının ayrıca şartı.
- **BBC RemArc** lisansının tam metni (JS) ve “herkese açık reklamsız kişisel site”yi kapsayıp kapsamadığı.
- **Kültür varlıkları film/fotoğraf yönetmeliğinin** tam metni (adı biliniyor, metne ulaşılamadı); camilerde (Diyanet,
  VGM) çekim izni düzenlemesi bulunamadı; KTB siteleri bu ortamdan açılmadı.
- **Atatürk Kitaplığı** tarama yayım şartları (site açılmadı); Alman Mavileri için doğrudan sorulmalı.
- **Leiden** Lorichs taramalarının hak beyanı (04'ten beri açık).
- Pervititch–**Nirven** devamının yazarı ve telif durumu; Sébah & Joaillier ve Abdullah Frères fotoğrafçılarının tek tek
  ölüm yılları.
- **Fon müziğindeki dört parçanın besteci bilgileri** ve verilen iznin kapsamı (depo, değiştirme, süre).
- FSEK md. 40'taki “saire”nin 3B modeli kapsayıp kapsamadığı; md. 84'ün dijital taramalara uygulanıp uygulanmadığı:
  Türk içtihadı aranmadı.
- **Vercel'in özel Git alt modülünü** derlemede çekip çekemediği (§3.3 yol 5).
- Amiri'nin “Ayrılmış Yazı Tipi Adı” durumu (alt küme dosyasının adı).
- **Kapsam dışı ama fark edildi:** Gemini API şartları AEA, İsviçre ve BK'daki kullanıcılara açılan uygulamalarda
  **yalnız ücretli** hizmeti izinli sayıyor ve hizmeti “profesyonel/iş amaçlı” tanımlıyor [K38]. Sitenin herkese açık
  Kâtibi (Faz 9) AB'den de kullanılabildiği için bu madde ayrıca değerlendirilmeli (bu belgenin konusu değil).

## Kaynaklar

Hepsine 2026-12-20'de erişildi. “(özet)” = sayfa doğrudan okunamadı, arama sonucu özetinden.

**Creative Commons**
- [K1] CC BY-SA 4.0 Legal Code — https://creativecommons.org/licenses/by-sa/4.0/legalcode.en — §1a uyarlama tanımı (müzik + hareketli görüntü eşlemesi her zaman uyarlama), §2(a)(5) teknik önlem, §3(a)(2) makul atıf, §3(b) ShareAlike.
- [K2] CC BY-NC 4.0 Legal Code — https://creativecommons.org/licenses/by-nc/4.0/legalcode.en — NonCommercial tanımı.
- [K3] CC BY-SA 3.0 Legal Code — https://creativecommons.org/licenses/by-sa/3.0/legalcode — §1 “Collection” ve “Adaptation” tanımları.
- [K4] Creative Commons SSS — https://creativecommons.org/faq/ — derleme, uyarlama, NC, ETM/DRM, parola korumalı siteler, yazılım (GPLv3 tek yönlü uyum).

**Pazar yerleri ve platformlar**
- [K5] Sketchfab License Agreement — https://sketchfab.com/licenses — Standard/Editorial; §2.2–2.4, 2.7, 10, 12.
- [K6] Sketchfab blog, “Sketchfab Update: What You Need To Know Now That Fab's Live” — https://sketchfab.com/blogs/community/sketchfab-update-what-you-need-to-know-now-that-fabs-live/ — mağaza kapandı, Editoryal Fab'a geçmedi (özet).
- [K7] Fab Standard License özeti — https://www.fab.com/eula — “özel depo” ile paylaşım, tek başına dağıtım yasağı.
- [K8] Epic, *Licenses and pricing in Fab* — https://dev.epicgames.com/documentation/en-us/fab/licenses-and-pricing-in-fab — Personal/Professional, 100.000 $ eşiği, CC-BY ve Standard.
- [K9] CGTrader Terms and Conditions — https://www.cgtrader.com/pages/terms-and-conditions — §21A Royalty Free (Incorporated Product, 21A.3 koruma önlemleri), §21B No AI, §22 Editorial, §23 Custom.
- [K10] TurboSquid 3D Model License — https://blog.turbosquid.com/turbosquid-3d-model-license/ — WebGL onayı, açık biçim yasağı, Editoryal.
- [K11] GitHub Terms of Service, D.5 “License Grant to Other Users” — https://docs.github.com/en/site-policy/github-terms/github-terms-of-service

**Türk hukuku**
- [K12] 5846 sayılı Fikir ve Sanat Eserleri Kanunu (güncel metin) — https://www.mevzuat.gov.tr/mevzuatmetin/1.3.5846.pdf — md. 1/B, 2, 4, 6, 12, 26, 27, 38, 40, 82, 84, Ek md. 8.
- [K13] Wikimedia Commons, *Copyright rules by territory/Turkey* — https://commons.wikimedia.org/wiki/Commons:Copyright_rules_by_territory/Turkey — anonim, fotoğraf süreleri, panorama özgürlüğü.
- [K24] 2863 sayılı Kültür ve Tabiat Varlıklarını Koruma Kanunu — https://www.mevzuat.gov.tr/MevzuatMetin/1.5.2863.pdf — md. 34 “Kopya çıkarma”.
- [K25] KTB Süreli Kullanım Yönergesi (Lexpera) — https://www.lexpera.com.tr/mevzuat/yonergeler/sureli-kullanim-yonergesi-2020-10 — ticari amaçlı görsel kullanımı; çekim yönetmeliğinin adı.
- (Ek) KTB başvuru ve hizmet bedelleri yönetmeliği — https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.46353.pdf — 2863 ek md. 9 dayanaklı.

**Kamu malı ve kurumlar**
- [K14] Wikipedia, “Jacques Pervititch” — https://en.wikipedia.org/wiki/Jacques_Pervititch — 17 Şub 1877 – 13 Kas 1945.
- [K15] Commons, *Pervititch-Maps of Istanbul-Legend.jpg* — https://commons.wikimedia.org/wiki/File:Pervititch-Maps_of_Istanbul-Legend.jpg — yalnız PD-Turkey etiketi, kaynak SALT.
- [K16] Cornell University Library, *Copyright Term and the Public Domain in the United States* — https://guides.library.cornell.edu/copyright/publicdomain — 1931 sınırı, yurt dışı yayınlar için 95 yıl.
- [K17] Directive (EU) 2019/790 (DSM) — https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32019L0790 — md. 14, gerekçe 53.
- [K18] Salt Research, *Rights Statement* — https://saltresearch.org/discovery/custom/90GARANTI_INST-90SALT_VU1/html/salt/info_rights_en.html — CC BY-NC-ND 4.0, “yalnız bireysel araştırma”.
- [K19] BnF, *Faire une utilisation commerciale d'une reproduction* — https://www.bnf.fr/fr/faire-une-utilisation-commerciale-dune-reproduction — ticari olmayan kullanım serbest, kaynak “BnF”.
- [K20] Library of Congress, *Legal* — https://www.loc.gov/legal/ — telif durumunu kullanıcı belirler.
- [K21] Rijksmuseum, *Information and Data Policy* — https://www.rijksmuseum.nl/en/research/conduct-research/data/policy — PD/CC0, telifliler CC BY.
- [K22] British Library Flickr Commons (Open Culture haberi) — https://www.openculture.com/2013/12/british-library-puts-1000000-images-into-public-domain.html — “bilinen telif kısıtı yok” (özet).
- [K23] İBB Atatürk Kitaplığı, *Dijital Nadir Eser İstek Talebi* — https://ataturkkitapligi.ibb.gov.tr/en/Kitaplik/Kullanici-Hizmetleri/Dijital-Nadir-Eser-Istek-Talebi/18 — form ve ücret (özet; site açılmadı).
- [K26] Kluwer Copyright Blog, “The puzzled tie of copyright, cultural heritage and public domain in Italian law: is the Vitruvian Man taking on unbalanced proportions?” — https://legalblogs.wolterskluwer.com/copyright-blog/the-puzzled-tie-of-copyright-cultural-heritage-and-public-domain-in-italian-law-is-the-vitruvian-man-taking-on-unbalanced-proportions/ ; Harvard ILJ 2025 — https://journals.law.harvard.edu/ilj/2025/04/two-pieces-of-one-puzzle-italy-and-germany-clash-over-the-transnational-reach-of-cultural-heritage-law-encroaching-upon-the-public-domain (özet).

**Yapay zekâ: hukuk**
- [K27] U.S. Copyright Office, *Copyright and Artificial Intelligence* — https://www.copyright.gov/ai/ ; NewsNet 1060 (Bölüm 2) — https://www.copyright.gov/newsnet/2025/1060.html
- [K28] Supreme Court Docket 25-449 *Thaler v. Perlmutter* — https://www.supremecourt.gov/docket/docketfiles/html/public/25-449.html ; Morgan Lewis, Mart 2026 — https://morganlewis.com/pubs/2026/03/us-supreme-court-declines-to-consider-whether-ai-alone-can-create-copyrighted-works (özet: 2 Mart 2026 ret).
- [K29] Erdem & Erdem, “Yapay Zekâ Sistemlerinin Eser Sahipliği: ABD, Avrupa ve Türkiye'deki Güncel Yaklaşımlar” — https://www.erdem-erdem.av.tr/bilgi-bankasi/yapay-zeka-sistemlerinin-eser-sahipligi-abd-avrupa-ve-turkiyedeki-guncel-yaklasimlar — Türk içtihadı yok, İtalya 132/2025, BK md. 9(3). Ayrıca TAAD 67-22 — https://taad.taa.gov.tr/dergiler/makale/taad-67-22
- [K30] Regulation (EU) 2024/1689 (Yapay Zekâ Yasası) — https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=OJ:L_202401689 — md. 2(1)(c), 2(10), 3 (deep fake), 50, 113.

**Yapay zekâ: araç şartları**
- [K31] Tencent Hunyuan 3D 2.1 Community License — https://huggingface.co/tencent/Hunyuan3D-2.1/raw/main/LICENSE — bölge, §3, §3e, §5c, §6d, AUP.
- [K32] Meshy, *Pricing* (Licensing tablosu) — https://docs.meshy.ai/en/webapp/pricing — Free: CC BY 4.0; ücretli: Private.
- [K33] Tripo, *How to Use Tripo Models Commercially* — https://www.tripo3d.ai/help/privacy-policy/how-to-use-tripo-models-commercially ; blog — https://www.tripo3d.ai/blog/commercial-use-ai-3d-models (özet, çelişkili).
- [K34] Hyper3D (Deemos), *Terms* — https://hyper3d.ai/legal/terms — §5 Rodin çıktısı.
- [K35] World Labs, *Terms of Service* (son güncelleme 11.10.26) — https://www.worldlabs.ai/terms-of-service — §2.3 (Low-Tier / Eligible Paid), atıf ve kaynak, tanımlar 9.23, 9.30, 9.31.
- [K36] Kling AI, *Terms of Service* (2026/04/21) — https://kling.ai/docs/user-policy — 4.4, 4.5 markalama, 4.7.1.
- [K37] OpenAI, *Terms of Use* — https://openai.com/policies/row-terms-of-use/ — çıktının sahipliği.
- [K38] Google, *Gemini API Additional Terms of Service* — https://ai.google.dev/gemini-api/terms — üretilen içerik, AEA/İsviçre/BK yalnız ücretli.
- [K39] Stability AI, *Community License Agreement* — https://stability.ai/community-license-agreement — 1 milyon $ eşiği, çıktı sahipliği.

**Ses, yazı tipi, veri**
- [K40] Freesound, *Help / FAQ* — https://freesound.org/help/faq/ — lisanslar ve atıf biçimi.
- [K41] BBC Sound Effects, *Licensing* — https://sound-effects.bbcrewind.co.uk/licensing (sayfa JS; içerik özet ve haberlerden: https://www.musicradar.com/news/the-bbc-is-letting-you-download-more-than-16000-free-sound-effect-samples-from-its-archive).
- [K42] SIL, *OFL FAQ* — https://openfontlicense.org/ofl-faq/ — 1.12–1.13, 2.1–2.6.
- [K43] google/fonts deposu, `ofl/*/METADATA.pb` — https://github.com/google/fonts — Amiri, GFS Didot, GFS Neohellenic, Cardo, Aref Ruqaa, Noto Naskh Arabic, Literata, EB Garamond, Reem Kufi: OFL.
- [K44] Open Database License 1.0 — https://opendatacommons.org/licenses/odbl/1-0/ — “Produced Work” tanımı, §4.6.
- [K45] OSMF, *Produced Work – Guideline* — https://osmfoundation.org/wiki/Licence/Community_Guidelines/Produced_Work_-_Guideline
- [K46] OSMF, *Horizontal Map Layers – Guideline* (2014) — https://osmfoundation.org/wiki/Licence/Community_Guidelines/Horizontal_Map_Layers_-_Guideline
- [K47] OSMF, *Attribution Guidelines* — https://osmfoundation.org/wiki/Licence/Attribution_Guidelines
- [K48] Google Maps Platform, *Map Tiles API Policies* — https://developers.google.com/maps/documentation/tile/policies — önbellek, türetme, video, atıf.
- [K49] AWS Open Data, *Copernicus Digital Elevation Model* — https://registry.opendata.aws/copernicus-dem/ ve README — https://copernicus-dem-30m.s3.amazonaws.com/readme.html
- [K50] Tilezen joerd, *Attribution* — https://github.com/tilezen/joerd/blob/master/docs/attribution.md — Terrarium için zorunlu atıflar.

**İç belgeler (bu projede)**
- `docs/tarih-3b/arastirma/03-kaynaklar-bizans.md`, `04-kaynaklar-osmanli.md` (kaynak lisansları), `08-simge-yapilar.md`
  (Sketchfab taraması, TurboSquid Editoryal), `09-yapay-zeka-3b-uretim.md` (araç lisansları, Hunyuan), `10-noral-gorsellestirme.md`
  (Marble kapanışı, Tencent dünya modelleri), `11-video-uretimi.md` (video araçları), `12-canlilik.md` (karakter, ses
  lisansları), `16-tarihsel-dogruluk.md` (etiket, APA künyesi).
- `scripts/tarih/README.md`, `components/tarih/Sections.tsx` (`Credits`), `scripts/tarih/images.src.json`, `docs/DECISIONS.md` K-41, K-52.
