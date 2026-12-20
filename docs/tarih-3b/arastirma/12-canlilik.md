# 12 — Canlılık: kalabalık, deniz ve gemiler, gökyüzü, ateş, kuşlar, ağaçlar, ses

2026-12-20 · araştırma ~110 dk (tarama + dört küçük deney) · 48 kaynak

> Terimler: **Örnekleme (instancing)** = aynı modeli tek “çiz” komutuyla binlerce kez çizmek. **Köşe gölgelendirici
> (vertex shader)** = ekran kartında her köşe noktası için çalışan küçük program; hareketi işlemciye yük olmadan orada
> hesaplarız. **VAT (Vertex Animation Texture)** = bir animasyonu (yürüme, kürek çekme) önceden “pişirip” bir dokuya
> yazmak; ekran kartı o dokuyu okuyarak binlerce figürü işlemciye hiç sormadan oynatır. **İskeletli animasyon
> (skinning)** = figürün içindeki “kemikleri” her karede işlemcide hesaplamak; tek tek karakter için iyi, kalabalık için
> pahalı. **Impostor / kart** = uzaktaki 3B nesnenin yerine ona bakan düz bir resim. **Boids** = kuş sürüsü kuralı
> (ayrıl, hizalan, toplan). **Compute** = ekran kartında genel hesap (yalnız WebGPU'da). **Navmesh** = figürlerin
> yürüyebileceği alanın haritası. **Mekânsal ses** = sesin, kameranın konumuna göre soldan/sağdan, yakından/uzaktan gelmesi.

## Kısaca

1. **Canlılığın asıl maliyeti işlemci değil, üçgen ve piksel.** Deneyimde 5.000 yayayı köşe gölgelendiricide yürütmek
   işlemciye **~0 ms**, 200 kuşluk boids sürüsü **0,1 ms**, 40 gemi **~0 ms** tuttu; masrafı figür başına üçgen sayısı
   ve yarı saydam dumanın piksel yükü belirledi. Kural: **uzakta nokta/kart, yakında basit figür, çok yakında az sayıda
   ayrıntılı figür** (üç kademeli LOD). Haritanın bugünkü ölçeğinde 1,8 m'lik insan zaten 1–2 piksel; kalabalığı ancak
   “sokağa inen” sahnelerde göstermek anlamlı.
2. **Kalabalık için doğru araç VAT, yeni ve hazır: `three-vat` (MIT, Kas 2026, v5).** glTF animasyonunu yüklenirken
   pişiriyor, **WebGL ve WebGPU'da aynı dosyayla** çalışıyor, her figür kendi klibini/hızını/fazını oynatıyor.
   Deneyde 500 iskeletli figür 9.500 çizim çağrısı + 4,3 ms işlemci ederken, aynı 500 figür VAT ile **3 çağrı + 0 ms**.
   Pişirme 0,1 s; “kemik dokusu” yalnız 116×214 piksel. Benzer yolu 2026'da tarayıcı oyunu Cinderwake kullanıyor (1.000+
   düşman, tek çağrı).
3. **Hazır karakterlerin lisansı ve dönem kıyafeti ayrı sorun.** Quaternius ve Kenney **CC0** (depoya konabilir).
   Mixamo ücretsiz ama “ham dosyayı dağıtma” yasağı var, açık repoda riskli. **Synty uymaz**: lisans yalnız “video
   oyunu”nu kapsıyor, başka ürün yazılı izin istiyor, kaynak dosya ekip dışına paylaşılamıyor. Bizans tunikası, kaftan,
   sarık giyen hazır, açık lisanslı kalabalık **bulamadım**. Bu yüzden öneri: kıyafeti **kendi kodumuzla** (three.js
   r187'deki `PersonGenerator` deseninde) dönem siluetleriyle üretmek, hareketi CC0 animasyon kitaplığından almak.
4. **Deniz için üç kademe var, hepsi elimizde.** (a) Ucuz: düz su + iki katman dalga + kıyı köpüğü (stilize, telefonda
   rahat; deneyde 30k üçgenlik dalgalı su + 40 gemi ~3 ms yazılım GPU); (b) three.js `WaterMesh`/`Water2` (yansımalı);
   (c) FFT okyanusu (WebGPU, açık kaynak hazır paket yok; Greenheck'in Water Pro'su ücretli). Boğaz/Haliç için (a)
   yeterli ve maket diline uygun. Gemi izi: üstten görünen bir “köpük dokusu”na her karede iz damgalamak (ping-pong).
5. **Gemiler kodla.** Sketchfab'da indirilebilir CC BY bir dromon var (12,7k üçgen) ama aynı model iki farklı
   kullanıcıda: kaynağı şüpheli. Kalyon/kadırga için ya ağır ya NC lisanslı. Maket dilinde kayık, kadırga, kalyon ve
   yandan çarklı vapur **parametrik** (gövde + kürek dizisi + yelken) kurulabilir; kürekler köşe gölgelendiricide döner.
6. **Gökyüzü ve ışık tarihî tarihe bağlanabilir — bu belgenin “bilmediğimiz” bulgusu.** `astronomy-engine` (MIT) ile
   denedim: **22 Mayıs 1453** (Jülyen) kısmi Ay tutulması İstanbul'da en büyük anında (%77 örtülme) Ay **ufkun 2,2°
   altındaydı**: Ay tutulmuş hâlde doğdu. Kronik ve sonraki anlatılarda “kehanet” diye geçen olay bu; 26 Mayıs'taki
   yoğun sis (Kritovoulos) de kayıtlı. Takram'ın `three-atmosphere`'ı tarih (`Date`) alıp gerçek güneş konumuyla gökyüzü
   çiziyor. Yani **belgelenmiş gök ve hava olaylarını** (tutulma, sis, 29 Mayıs şafağı, 1660 yangınının yaz günü)
   kanıtla sahneleyebiliriz.
7. **Ses en ucuz canlılık, ama dönem tuzağı en çok onda.** Hoparlörlü ezan, motor, korna 20. yüzyıl. 1453 öncesi
   Konstantinopolis'te kilise **çanı değil**, çoğunlukla tahta **semantron**; 1453'te semantron çandan ~5 kat fazlaymış
   (ikincil kaynak). Osmanlı döneminde kilise çanı yasaktı. Freesound'da CC0 çarşı, martı, kürek, ateş kayıtları var;
   ezan kayıtları çoğunlukla CC BY ve modern. BBC arşivi yalnız kişisel/eğitim/araştırma: herkese açık sitede riskli.
8. **Telefonda canlılık bir “seçenek” değil, kademeli bir bütçe.** Önerilen kural: “Hafif” seviyede canlılığa ≤ 2 ms
   işlemci, ≤ 8 çizim çağrısı, ≤ 60k üçgen; WebGPU'ya özel şeyler (compute kalabalık, hacimsel bulut, hacimsel ateş)
   yalnız “Yüksek”te. `prefers-reduced-motion`'da hareket durur, sahne “donmuş fotoğraf” olur; ses varsayılan kapalı.

## Bulgular

### 1. Kalabalık

#### 1.1 Yöntemler

| Yöntem | Ne yapar | Çizim çağrısı | İşlemci / kare | WebGL2 | Bize ne yarar | Kaynak |
|---|---|---|---|---|---|---|
| **Kart/nokta (impostor)** | Her yaya bir düz kart ya da nokta; yürüme gölgelendiricide | 1 | ~0 | Evet | Uzak plan: “sokakta kıpırtı”. Minyatür figürlerini (Surname-i Hümayun tarzı) karta basmak maket diline çok uygun | Deney 1 |
| **Basit figür + gölgelendirici salınımı** | Kapsül/alçak poligon figür; ileri yürüme, yalpa, zıplama köşe gölgelendiricide | 1–2 | ~0 | Evet | Orta plan; tam bizim maket dili | Deney 1, [K2] |
| **three.js `PersonGenerator`** (r187) | Alçak poligon yaya: kafa, ceket, uzuvlar; iki sabit poz (yürü/dur), tohumla renk/saç/kıyafet; **2 çizim** | 2 | ~0 (taşımak sizde) | `three/webgpu` ister, WebGL2'ye düşer | Bizim kendi “Bizanslı/Osmanlı yaya” üretecimizin şablonu. Modern kıyafetli; animasyon yok, poz sabit | [K2] |
| **VAT** (`three-vat`, OpenVAT, Flement) | Animasyonu dokuya pişir, gölgelendirici oynatsın; her örnek ayrı klip/faz/hız | malzeme başına 1 | **0** | Evet | Yakın plan kalabalık: kürekçiler, çarşı, alay. **Öneri bu** | [K4][K5][K6][K7], Deney 2 |
| **Örneklenmiş iskelet (`InstancedMesh2.setBonesAt`)** | Kemik matrisleri örnek başına; işlemci kemikleri hesaplar | 1 | Kemik × figür kadar | Evet | Az sayıda (≤ 100) ama farklı hareket eden figür | [K8] |
| **Compute ile iskelet** (`webgpu_skinning_instancing_individual`) | Kemik hesabı ekran kartında, her figür ayrı zaman | 1 | ~0 | **Hayır** (WebGPU yoksa çalışmaz) | Yalnız “Yüksek” seviyede | [K3] |
| **Ayrı `SkinnedMesh` + `AnimationMixer`** | Klasik yol | figür × malzeme | Yüksek | Evet | Tek tük kahraman figür (anlatıcı, padişah alayı başı) | Deney 2 |

Hareket yolu (nerede yürüsünler):

| Yol | Ne | Not | Kaynak |
|---|---|---|---|
| Sokak çizgisi boyunca gidip gelme | Her yayaya bir sokak parçası + hız + faz; gölgelendiricide `mod` ile sarar | Sıfır işlemci, deneyde kullandım. Bizim prosedürel sokak ağıyla (07) doğrudan uyumlu | Deney 1 |
| Akış alanı / yol eğrisi | Sokak ağı eğrilerinden önceden “akış dokusu” | Meydanda dağılma, kapıdan çıkma | — |
| **recast-navigation-js** | Navmesh + kalabalık benzetimi (çarpışmadan kaçınma) WASM ile | MIT, v0.44 (30 Eki 2026), three yardımcıları var. Ajan sayısı oluştururken sabit; benzetim işlemcide. Bize ancak “şehirde gez” kipinde birkaç yüz ajanla | [K9] |
| GPU boids/kalabalık | WebGPU compute ile on binlerce ajan | Tarayıcıda 10k+ boids 60 fps örnekleri var (WGSL); three.js dışı | [K44][K48] |

#### 1.2 Hazır karakter ve animasyon kaynakları (lisans)

| Kaynak | Lisans (resmî sayfa) | Açık repoya konur mu | Dönem kıyafeti | Not |
|---|---|---|---|---|
| **Quaternius** (Universal Animation Library 1–2, 120+ animasyon; karakter kitleri) | Kit başına **CC0** ya da “QAL” (QAL yalnız doğrudan yeniden satışı yasaklar); atıf gerekmez; yapay zekâ kullanılmamış | CC0 olanlar evet | Yok (fantastik/modern); ortaçağ köy kiti binalar için | [K11] |
| **Kenney** | Varlık sayfalarındakiler **CC0** | Evet | Yok, çok stilize | [K12] |
| **Mixamo** (Adobe) | Telifsiz; kişisel/ticari kullanım; atıf gerekmez. **Ham karakter/animasyon dosyasını dağıtmak yasak** (Adobe personeli forum yanıtları; resmî SSS sayfası bu ortamdan açılamadı) | **Riskli**: herkese açık repoda `.glb` dosyası “ham dosya dağıtımı” sayılabilir | Yok | [K13] |
| **Synty** | “One Time Purchase Licence” (9 Tem 2026): Ürün = video oyunu; başka ürün **yazılı izinle**. Kaynak dosya ekip dışına paylaşılamaz; yapay zekâ ile 3B üretimde kullanılamaz | **Hayır** | Bazı “Polygon” ortaçağ/Arap çarşısı paketleri var (incelemedim) | [K14] |
| three.js örnek modelleri (`RobotExpressive`, Quaternius yapımı) | Deney için | — | — | Deney 2 |

**Dönem kıyafeti sorunu.** Bizans (tunika, khlamys, peçeli kadın, keşiş), 15–16. yy Osmanlı (kaftan, sarık, yeniçeri
börkü), 19. yy (fes, setre, çarşaf) ve 1923 sonrası (şapka, takım) dört ayrı siluet ister. Hazır açık lisanslı set
yok. Önerim: figürü `PersonGenerator` gibi **parametrik** kur (gövde konisi = kaftan boyu, baş = sarık/fes/başörtüsü
hacmi, renk paleti dönemden), hareketi tek bir CC0 iskelete pişir (VAT). Kıyafet ve renk referansları 03/04
belgelerindeki kıyafet albümleri ve minyatürlerden. Uzak plan için ikinci bir yol: kamu malı minyatür figürlerini
(ör. 1582 *Surname-i Hümayun* esnaf alayı [K45]) kesip **kart** yapmak; maket–minyatür diliyle uyumlu ve “yapay zekâ
kokmaz”. Görüntünün dijital kopyasının kullanım koşulu (Topkapı Sarayı Müzesi) 17. belgede netleşmeli.

### 2. Deniz ve gemiler

#### 2.1 Su

| Seçenek | Ne | WebGL2 | Telefon | Bize | Kaynak |
|---|---|---|---|---|---|
| **Stilize su** (renk geçişi + 2–3 normal katmanı + derinliğe göre kıyı köpüğü) | Kendi gölgelendiricimiz; `three-custom-shader-material` (MIT) ile standart malzemeyi genişletmek kolay | Evet | En ucuz | **A için öneri** (maket suyu: koyu lacivert–yeşil, varak parıltısı) | [K17][K20] |
| `Water` / `WaterMesh` | Yansıma için sahneyi ikinci kez çizer + normal dokusu | Evet / WebGPU | Yansıma = sahneyi 2 kez çizmek; telefonda “Dengeli”de kapalı | Gün batımı sahneleri | [K16] |
| `Water2` / `Water2Mesh` | Yansıma + kırılma, akış haritası | Evet | Daha pahalı | Haliç'te akıntı yönü | [K16] | **Not (20 Ara, derinlik turu): `Water2` r188 geliştirme dalında kaldırıldı; kullanılmamalı (06).**
| `webgpu_compute_water` | Etkileşimli dalga yüzeyi (compute) | Hayır | Yalnız Yüksek | Gemi yanından halka dalga | [K1] |
| **FFT okyanusu** | Tessendorf yöntemi; gerçekçi açık deniz | Eski WebGL sürümü (jbouny) var | Pahalı | Boğaz için fazla; B'nin ön-render videosunda Blender'la yapılır | [K18][K19] |
| Dan Greenheck “Three.js Water Pro” | FFT + köpük + kostik; **ücretli** (fiyat doğrulanmadı) | WebGPU | — | B'de gerekirse | [K19] haber |

**Gemi izi ve köpük:** önerilen kalıp, sahnenin üstten görünen düşük çözünürlüklü bir “köpük dokusu” (ör. 512×512):
her karede gemilerin pruva ve kıçı oraya beyaz leke basar, doku yavaşça söner (iki doku arasında gidip gelen
“ping-pong”), su gölgelendiricisi bu dokuyu okur [K47][K20]. Kürekli kadırganın iki yanında kürek darbesi halkaları
aynı dokuya basılır. Maliyet: tek küçük ek çizim; “Hafif”te kapanır.

#### 2.2 Dönem gemileri: model mi, kod mu?

| Tür (dönem) | Hazır açık model (Sketchfab API araması, 20 Ara) | Durum | Öneri |
|---|---|---|---|
| Dromon (Bizans) | “Dromon medieval ship”, CC BY, 12.686 üçgen (Mitro123); aynı üçgen sayısıyla bir kopya HiQ3D adına; 216k üçgenlik bir CC BY dromon daha | Köken şüpheli (yeniden yükleme), biri çok ağır | Kod: uzun dar gövde, iki sıra kürek, iki latin yelken. Kaynak 03 belgesi (Yenikapı batıkları) |
| Kadırga/çektiri (Osmanlı) | Uygun yok (“galley” sonuçları Rus Baltık kadırgası, 730k üçgen, CC BY, Fin Ulusal Müzesi taraması) | Ağır, başka coğrafya | Kod: dromonla aynı üreteç, farklı oran/renk/sancak |
| Kalyon | Birkaç CC BY (21k–400k üçgen); biri CC BY-NC | Jenerik “korsan gemisi” kokusu | Kod ya da B'de ısmarlama |
| Kayık/pazar kayığı | Uygun yok | — | Kod (en basit: 200 üçgen) |
| Vapur (Şirket-i Hayriye, 1851 kuruluş, 1854'ten sefer; yandan çarklı) | Uygun yok | — | Kod: gövde + baca + çark; bacadan duman (parçacık) [K42] |

Sonuç: **A için gemiler parametrik** (tek üreteç, gemi “tarifi” JSON'da), tek tip başına 2–3 örneklenmiş çizim.
Kürek dizisi tek geometri, `sin(zaman + kürek_no × faz)` ile döner. Yelken şişmesi köşe gölgelendiricide.

#### 2.3 Belgelenmiş deniz sahneleri (1453 pilotu için)

| Olay | Kaynakta ne var | Canlılıkla nasıl | Kaynak |
|---|---|---|---|
| **Haliç zinciri** | Kütüklerle yüzdürülen zincir, Haliç ağzını kapatıyor; bugün İstanbul Arkeoloji Müzeleri'nde. 1204'te koçla kırıldı; 10. yy'da Ruslar, 1453'te Osmanlılar gemileri karadan dolaştırdı | Su yüzünde yüzen kütük + zincir örneklenmiş halka; zincire çarpıp dönen gemi | [K22][K23] |
| **22 Nisan 1453: gemilerin karadan yürütülmesi** | Galata'nın kuzeyinden yağlanmış kütük yolu, gemiler tepeden Haliç'e | Kızak üstünde eğik gemiler, yol boyunca kalabalık (VAT “çekme” animasyonu), kütükler. Gemi **sayısı kaynaklara göre değişiyor**: sayfada aralık olarak verilmeli | [K22] |
| 20 Nisan: dört Hristiyan gemisinin zinciri aşması | Deniz çatışması | Kısa sahne, duman | [K22] |
| 28 Nisan: ateş gemileri baskını | Başarısız ateş gemisi saldırısı | Gece + ateş + duman | [K22] |

### 3. Atmosfer: gökyüzü, ışık, sis, bulut, yağış

| Konu | Seçenek | WebGL2 | Telefon | Bize | Kaynak |
|---|---|---|---|---|---|
| Gökyüzü | three `Sky`/`SkyMesh` (Preetham modeli): ucuz, tek yarım küre | Evet | Ucuz | “Hafif”/“Dengeli” | [K1] |
| **Fiziksel atmosfer** | takram `@takram/three-atmosphere` 0.19.1 (MIT, beta): Bruneton atmosferi, **`Date` alıp güneş/ay konumu**, sahne üstünde hava perspektifi; WebGL sürümü `postprocessing` ister; **WebGPU/TSL sürümü ayrı ve çalışır** (three ≥ 0.182); React'sız kullanım örneği var | Evet | Ön-hesap dokuları tarayıcıda üretiliyor; telefonda ölçülmedi | “Yüksek”te gün–gece geçişi, tarihî şafak | [K24] |
| Gök olayının tarihi | `astronomy-engine` 2.1.19 (MIT): güneş/ay konumu, tutulmalar, doğuş-batış, ΔT dahil | — | Bir kez hesaplanıp JSON'a yazılır | Tutulma, şafak, dolunay gecesi | [K25], Deney 3 |
| Bulut (hacimsel) | takram `@takram/three-clouds` 0.7.6: güzel ama ağır; yazarın ölçümü iPhone 13'te **Low** ayarda 36–53 fps; **yalnız GLSL**, WebGPU desteği planlı | Evet | Pahalı | Ancak “Yüksek”te ve durağan kamerada. Yazar bile “Low yetmezse gökyüzü resmi kullanın” diyor | [K24] |
| Bulut (ucuz) | `@pmndrs/vanilla` `Cloud` (örneklenmiş kart bulutlar, MIT) ya da elle boyanmış gökyüzü panoraması | Evet | Ucuz | **A için öneri**: minyatür/gravür bulutları karta basılı | [K29] |
| Sis | `Fog`/`FogExp2`; WebGPU örneklerinde yükseklik sisi ve saçılmalı sis | Evet / WebGPU | Ucuz | 26 Mayıs 1453 sisi; Boğaz sabah pusu | [K1][K22] |
| Yağmur/kar | `webgpu_compute_particles_rain/snow`; WebGL'de gölgelendiricide düşen çizgi/nokta | Kısmen | Orta (yarı saydam) | Mevsim değişimi; “Hafif”te kapalı | [K1] |
| Pencere ışıkları / kandil | Gerçek ışık yerine **kendinden ışıklı (emissive) pencere** + parlama; örnek başına tohumla hangi pencerenin yanacağı. three.js'te ileri çizimde yüzlerce gerçek ışık mümkün değil (forum); WebGPU'da kümelenmiş ışık örneği var | Evet | Ucuz (parlama hariç) | Gece sahneleri, kandil alayı, Ramazan mahyası | [K46][K10][K1] |

**Bilmediğimiz bulgu (Deney 3):** tarih + konum verip gökyüzünü kanıtla kurmak mümkün. 1453 için hesap:
22 Mayıs (Jülyen) kısmi Ay tutulması, 29 Mayıs şafağı, son saldırı gecesi Ay'ın evresi. Bu, “süs” değil **kaynaklı
sahne**: sayfa “Ay tutulmuş hâlde doğdu” derken gökyüzü bunu gösterir. Dikkat: `astronomy-engine` Gregoryen tarih
kullanır; 1453 tarihleri Jülyen (fark 9 gün). Yerel saat de bugünkü saat dilimi değil, yerel güneş saati.

### 4. Duman, ateş, parçacık, yangın

| Seçenek | Ne | WebGL2 / WebGPU | Bize | Kaynak |
|---|---|---|---|---|
| **three.quarks** 0.18.0 (MIT, 17 Kas 2026) | Parçacık + iz + VFX editörü (quarks.art, JSON); **WebGPU toplu çizicisi TSL ile**, WebGPU yoksa WebGL2 yedeğinde de çalışıyor | İkisi | Baca dumanı, top atışı, yangın kıvılcımı; editörle tasarlanır | [K26] |
| three-nebula 13.3.0 (MIT, Eyl 2026) | Daha eski, olgun parçacık motoru | WebGL | quarks yeterli | [K27] |
| Kendi `Points` duman gölgelendiricimiz | Deneyde: 4.000 parçacık, 20 baca, tek çizim | WebGL2 | Yazılım GPU'da +10–14 ms → **yarı saydam üst üste binme pahalı**; telefonda parçacık sayısı değil kapladığı alan önemli | Deney 1 |
| Kare dizisi (flipbook) ateş | Blender'da ateş benzetimi → gri tonlu kareler → gölgelendiricide renk rampası | İkisi | Cinderwake böyle yapıyor; tek benzetim hem ateş hem duman olur | [K10] |
| `webgpu_volume_fire` | Hacimsel ateş, compute akışkan | Yalnız WebGPU | Yalnız “Yüksek”, yakın plan | [K1] |
| `@pmndrs/vanilla` `SpriteAnimator` | Kare dizisi oynatıcı | WebGL | flipbook için hazır | [K29] |

**Yangın sahneleri (kanıtla):**

| Olay | Kaynakta | Sahne fikri | Dürüstlük notu | Kaynak |
|---|---|---|---|---|
| Nika ayaklanması, Ocak 532 | Hipodromdan başlayan isyan; şehrin yarıya yakını yandı, ilk Ayasofya dahil | Hipodrom kalabalığı (VAT) + yangın yayılması | Yanan alanın sınırı belirsiz → “temsilî” | [K41] |
| **1660 büyük yangını** (24 Tem 1660) | Odunkapısı–Ayazmakapısı arasında bir sandıkçı dükkânında başladı; şehrin üçte ikisi; ~49 saat. Ölü sayısı kaynaklara göre **2.700–4.000** (Yıldız) ile **40.000** (ikincil) arasında | Ahşap mahalle dokusunda zamana bağlı “yanma cephesi” (ev örneklerinde yanma zamanı özniteliği) + duman sütunu | Rakamlar çelişiyor → aralık ver; yayılma haritası Kenan Yıldız'ın çalışmasında | [K40] |

Yangın teknik olarak ucuz yapılabilir: her ev örneğine bir “yanma zamanı” yazılır, gölgelendirici o andan sonra evi
kızıl-kara boyar ve yavaşça çöktürür; dumanı yalnız aktif cephedeki birkaç düzine ev üretir.

### 5. Hayvan ve doğa

| Konu | Seçenek | Bize | Kaynak |
|---|---|---|---|
| Martı/kuş sürüsü | CPU boids (deneyde 200 kuş 0,1 ms, 1.000 kuş 2,2 ms); `webgl_gpgpu_birds` (WebGL2, GPU hesap dokusu); `webgpu_compute_birds` (8.192 kuş, compute) | 100–300 martı CPU'da yeter; kanat çırpma gölgelendiricide. Göç eden leylek/kırlangıç sürüsü “Yüksek”te GPU | [K15], Deney 1 |
| Ağaç (genel) | **ez-tree** 1.1.0 (MIT): tohumla ağaç, LOD üretir, GLB dışa aktarır; ağaç türü `deciduous/evergreen`, kabuk/yaprak `oak/pine` | Çınar ve fıstık çamı için iyi başlangıç; önceden üretip GLB olarak koymak | [K30] |
| three.js `TreeGenerator`/`ForestGenerator` (r187) | Dallı ağaç iskeleti (yalnız dallar), orman tek çizimde | Uzak orman/koru | [K31] |
| **Servi (selvi)** | Hazır CC BY modeller var (360–29k üçgen) ama servi kodla çok kolay: dar, uzun, sivri bir “alev” hacmi + gürültü; mezarlık ve cami avlusu imzası | Kodla, iki LOD (yakında hacim, uzakta kart) | [K21] |
| Bahçe, bostan | Örneklenmiş çalı/yaprak kartları, sıra dikim | Saray bahçeleri, bostanlar (04'teki haritalardan) | — |
| Rüzgârda sallanma | Köşe gölgelendiricide yüksekliğe bağlı salınım | Sıfır işlemci | Deney 1 deseni |

### 6. Ses

| Konu | Seçenek | Not | Kaynak |
|---|---|---|---|
| Mekânsal ses | Web Audio `PannerNode` (HRTF ya da eşit güçte kaydırma; uzaklıkla azalma, yön konisi) | Tarayıcıda yerleşik, ek paket yok | [K32] |
| three.js entegrasyonu | `AudioListener` (kameraya bağlı) + `PositionalAudio` (nesneye bağlı) | Ses kaynağı gemiye, çarşıya, camiye bağlanır, kamera yaklaşınca yükselir | [K33] |
| Oda/yapı yankısı | `ConvolverNode` + yankı tepkisi (IR) dosyası | **Ayasofya'nın 10 s'yi aşan yankısı** Stanford “Icons of Sound” ekibince ölçüldü; IR'lar açık yayımlanmamış. Açık lisanslı IR'lar: OpenAIR (York), öğe başına çoğunlukla CC BY | [K37][K38] |
| Google Resonance Audio (web) | Ambisonik sahne sesi | Apache-2.0 ama **depo 2022'den beri arşivli** | [K34] |
| iOS kısıtı | `HTMLMediaElement.volume` iOS'ta etkisiz (hep 1) | Bugünkü `music.ts` yorumunda da var. Ortam sesi + müzik karışımı **Web Audio `GainNode`** ile yapılmalı (cihazda doğrulanmalı) | [K43] |

**Ses kaynakları ve lisans (20 Ara'da tek tek açıp lisansına baktıklarım):**

| Ses | Lisans | Uygun mu |
|---|---|---|
| “Turkish Bazaar market ambient sounds” (tomhannen, 698089) | CC0 | Evet, ama modern kayıt: içinde motor/anons var mı dinlenmeli |
| “turkish_bazaar.wav” (spidervis, 406128) | CC0 | Aynı uyarı |
| “MS_Seagulls_City” (yiorgis, 835075) | CC0 | Martı her dönemde geçerli |
| “Almost busy day in Galata” (esenktutuncu, 410373) | CC0 | Modern trafik → 1923 sonrası perdesi |
| “uskudarezan.aif” (gopalkoduri, 195388), “patara-ezan.wav” (sazman, 28775) | CC BY | Atıf şartıyla; **hoparlörlü** modern kayıt |
| BBC Sound Effects (33.000+) | RemArc: kişisel, eğitim, araştırma; ticari değil; atıf | Herkese açık site “kişisel/araştırma” mı, belirsiz → kullanma ya da BBC'ye sor | [K36] |

**Dönem uygunluğu (anlatımla uyum):**

| Dönem | Olur | Olmaz (anakronizm) | Kaynak |
|---|---|---|---|
| Konstantinopolis | Martı, dalga, kürek, liman bağrışı, **semantron** (tahta), az sayıda çan (Latin kiliseleri; Bizans'ta çan 1204 sonrası yaygınlaşır) | Büyük çan korosu | [K39] |
| Kostantiniyye | İnsan sesiyle ezan (hoparlörsüz, uzaktan, yankısız), çarşı, nalbant, kayıkçı, top sesi (kuşatma) | Kilise çanı (Osmanlı'da yasak), hoparlör yankısı | [K39] |
| 19. yy | Vapur düdüğü ve çark sesi (1851 sonrası), tramvay (atlı, sonra elektrikli) | Motorlu araç (dönem sonuna dek) | [K42] |
| Cumhuriyet | Modern kayıtlar uyar | — | — |

**Bağlam:** sayfada zaten 18 dk'lık fon müziği var (`components/tarih/music.ts`). Ortam sesi müziğin altında, **sahneye
bağlı ve kısık** olmalı; anlatı metni okunurken (kaydırma durunca) ses yükselir, kaydırırken alçalır. Ses varsayılan
kapalı, tek düğmeyle açılır; ezan gibi kutsal sesler “ambiyans döngüsü” olarak durmadan çalmamalı, doğru saatte bir kez
çalınmalı (saygı + dürüstlük). Opus 48 kbps mono 60 s'lik döngü ≈ 360 KB.

### 7. Telefon bütçesi: her canlılık öğesinin maliyeti

Ölçü notu: aşağıdaki “yazılım GPU” sayıları Deney 1–2'den, yalnız **göreli** fikir verir (gerçek telefonda GPU çok
daha hızlı, işlemci 3–5 kat yavaş). “Telefon işlemci” sütunu **tahmin**dir (masaüstü ölçümünü 4 ile çarptım), ölçüm değil.

| Öğe | Çizim | Üçgen | İşlemci (masaüstü ölçüm → telefon tahmini) | Yazılım GPU ek maliyeti (1280×720) | Hafif | Dengeli | Yüksek |
|---|---|---|---|---|---|---|---|
| 5.000 yaya, kart (2 üçgen) | 1 | 10k | 0 | +7,5 ms | ✅ (uzak plan) | ✅ | ✅ |
| 5.000 yaya, alçak kapsül (24 üçgen) | 1 | 120k | 0 | +17 ms | ❌ | ✅ (≤ 2k) | ✅ |
| 5.000 yaya, kapsül (60 üçgen) | 1 | 300k | 0 | +26 ms | ❌ | ❌ | ✅ |
| 500 VAT figür (~3,2k üçgenlik robot) | 3 | 1,6M | 0 | +250 ms (yazılımda) | ❌ | ❌ | yakın planda ≤ 50 |
| 500 ayrı iskeletli figür | 9.500 | 1,6M | 4,3 ms → ~17 ms | +280 ms | ❌ | ❌ | ❌ |
| 200 kuş (CPU boids) | 1 | 400 | 0,1 → ~0,4 ms | +1 ms | ✅ (50) | ✅ | ✅ |
| 1.000 kuş (CPU boids) | 1 | 2k | 2,2 → ~9 ms | +3 ms | ❌ | ❌ | GPU ile |
| Dalgalı su (30k üçgen) + 40 gemi | 3 | 30k | ~0 | +3 ms | ✅ (dalgasız) | ✅ | ✅ |
| 4.000 duman parçacığı | 1 | — | 0 | +10–14 ms (üst üste binme) | 300 | 1.500 | 4.000 |
| Yansımalı su (`Water`) | ×2 sahne | — | sahne kadar | sahne kadar | ❌ | ❌ | ✅ |
| Hacimsel bulut (takram) | geçiş | — | — | iPhone 13 Low: 36–53 fps (yazar) | ❌ | ❌ | durağan kamerada |
| Ortam sesi (3–6 kaynak) | — | — | ihmal edilir | — | kapalı (açılabilir) | ✅ | ✅ |

Önerilen bütçe kuralı (ölçüm değil, başlangıç değeri; 14. belgede gerçek telefonda kalibre edilmeli):
“Hafif”: canlılık ≤ 2 ms işlemci, ≤ 8 çizim, ≤ 60k üçgen, 30 fps üst sınır; “Dengeli”: ≤ 4 ms, ≤ 16 çizim, ≤ 200k;
“Yüksek”: WebGPU özellikleri açık. Sayfa sekmede görünmüyorsa ya da sahne ekran dışındaysa çizim durur. Mevcut
`components/plan/three/quality.ts` (Yüksek/Dengeli/Hafif + kare süresi koruması) aynen genişletilebilir.

## Bize uygunluk

### A — Yaşayan maket (öneri: “canlılık paketi”)

Öncelik sırası (her madde bir öncekine eklenir; maliyet “Hafif” telefonu için):

| Sıra | Öğe | Nasıl | Maliyet | Süre (kaba) | Kaynak/araç |
|---|---|---|---|---|---|
| 1 | **Su + gemiler** | Stilize su gölgelendiricisi + parametrik gemi üreteci (kayık, kadırga/dromon, kalyon, vapur), rota eğrileri, kürek ve yelken gölgelendiricide | 3–5 çizim, ~0 ms işlemci | 3–4 gün | three (var), `three-custom-shader-material` (isteğe bağlı) |
| 2 | **Gün ışığı ve tarihî gökyüzü** | `Sky` + tarihten güneş/ay (önceden hesaplanmış JSON, `astronomy-engine` yalnız betikte) ; sis; gece = kendinden ışıklı pencereler | ~0 | 2 gün | `astronomy-engine` (geliştirme bağımlılığı) |
| 3 | **Duman** | Baca/ocak dumanı, kuşatmada top dumanı; three.quarks ya da kendi `Points` | 1–2 çizim; parçacık sayısı seviyeye göre | 1–2 gün | three.quarks (yeni bağımlılık, gerekçe: WebGL+WebGPU ortak) |
| 4 | **Kuşlar** | 50–200 martı, CPU boids + kanat gölgelendiricisi | 1 çizim, < 0,5 ms | 1 gün | yok |
| 5 | **Kalabalık (uzak)** | Sokak ağı üstünde kart/nokta yayalar, gölgelendiricide yürüme | 1 çizim, 0 ms | 1–2 gün | yok |
| 6 | **Ağaçlar** | Servi (kod), çınar/çam (ez-tree'den önceden GLB), rüzgâr salınımı | 2–4 çizim | 2 gün | ez-tree (yalnız üretimde) |
| 7 | **Ses** | 3–6 mekânsal kaynak (`PositionalAudio`), dönem süzgecinden geçmiş CC0 kayıtlar, müzikle `GainNode` karışımı | ihmal | 2 gün + ses seçimi | Freesound CC0 |
| 8 | **Kalabalık (yakın)** | Dönem siluetli parametrik figür + CC0 animasyon → `three-vat` | 1–3 çizim, 0 ms | 4–6 gün | `three-vat`, Quaternius UAL (CC0) |
| 9 | **Olay sahneleri** | 1453: zincir, karadan gemiler, tutulma, sis; 1660 yangın cephesi | sahneye göre | her biri 2–4 gün | yukarıdakilerin birleşimi |

Yaramaz/ertele: recast navmesh (maket ölçeğinde gereksiz; “şehirde gez” kipine), FFT okyanus, hacimsel bulut,
compute iskelet (WebGPU'suz telefonda yok), Synty/Mixamo dosyaları (lisans).

### B — Gerçekçi canlandırma

Ön-render videolarda (11. belge) maliyet sınırı yok: Blender'da FFT okyanus, hacimsel duman ve bulut, gerçek ateş
benzetimi, iskeletli kalabalık. Aynı ateş benzetimi **flipbook** olarak canlı sahneye de taşınır (Cinderwake yolu).
Ayasofya içi için Stanford ölçümlerine yakın uzun yankı (OpenAIR'den CC BY bir katedral IR'ı) videonun sesinde
kullanılabilir; “Ayasofya'nın kendi yankısı” denmemeli. Ismarlama gemi/figür modelleri burada anlamlı.

### C — Yapay zekâ sokak sahneleri

Gaussian splat sahneler durağan; canlılık splat'ın **üstüne** eklenir: kart yayalar, kuşlar, duman, ses. Splat
içinde kalabalık “dondurulmuş” görünür; üstüne hareketli öğe koymak sahneyi yaşatır ama “yorum” etiketi canlılık
öğelerini de kapsamalı. Ses burada en etkili ve en ucuz katman.

## Denemeler

Dosyalar: `/tmp/claude-0/s/154294549642/scratchpad/arastirma/a12/exp/` (sayfa `page/index.html`, `page/vat.html`;
koşucular `run.mjs`, `runvat.mjs`; sonuçlar `sonuc.txt`, `sonuclar.json`, `sonuclar-lod.json`; görüntü
`hepsi-1280.jpg`, `vat-2000.png`; astronomi `astro1453.cjs`). Repoya görüntü koymadım.

**Ortam:** Chromium 1243 (Playwright, başsız), `--use-angle=swiftshader` → **yazılım WebGL** (SwiftShader,
Vulkan), 4 çekirdekli Xeon 2,3 GHz, three r187 `WebGLRenderer`. “Kare” = güncelleme + çizim + 1 piksel geri okuma
(ekran kartını beklemeye zorlar); 20 ısınma, 40–60 ölçüm karesi, ortanca. **Yalnız göreli**: yazılım GPU'da maliyet
neredeyse tamamen üçgen ve piksel sayısıyla orantılı; gerçek GPU'da çizim çağrısı ve işlemci daha belirleyici.

### Deney 1 — 5.000 yaya + 200 boids kuşu (+ su, gemi, duman)

Yaya = kapsül (60 üçgen), sokak boyunca yürüme, yalpa, zıplama ve yön **köşe gölgelendiricide**; karşılaştırma için
aynı hareket işlemcide `InstancedMesh` matrisiyle. Kuşlar = CPU boids (O(n²)) + gölgelendiricide kanat çırpma.

| Senaryo | 1280×720 ortanca / p95 (ms) | 390×844 @2x ortanca (ms) | İşlemci güncelleme (ms) | Çizim | Üçgen |
|---|---|---|---|---|---|
| Boş sahne | 10,5 / 16,0 | 13,7 | 0 | 1 | 2 |
| 5.000 yaya (gölgelendirici) | 36,8 / 41,0 | 45,9 | 0 | 2 | 300k |
| **5.000 yaya + 200 kuş** | **36,8 / 49,2** | **45,8** | **0,1** | 3 | 300k |
| 5.000 yaya, işlemcide taşınan | 32,2 / 62,7 | 38,6 | 0,6 | 2 | 300k |
| 20.000 yaya | 119,2 / 167,8 | 122,0 | 0 | 2 | 1,2M |
| 200 kuş yalnız | 11,3 | 9,8 | 0,1 | 2 | 402 |
| 1.000 kuş | 13,6 | 13,2 | 2,2 | 2 | 2k |
| Dalgalı su + 40 gemi | 13,4 | 14,4 | ~0 | 4 | 30k |
| 4.000 duman parçacığı | 24,0 | 13,5 | 0 | 2 | — |
| Hepsi birden | 54,9 / 99,7 | 44,3 | 0,1–0,2 | 7 | 331k |
| 5.000 yaya, alçak kapsül (24 üçgen) | 27,6 | 26,1 | 0 | 2 | 120k |
| 5.000 yaya, düz kart (2 üçgen) | 18,0 | 15,1 | 0 | 2 | 10k |
| 20.000 yaya, düz kart | 31,1 | 29,0 | 0 | 2 | 40k |
| 50.000 yaya, düz kart | 503,8 (aykırı, tekrarlanmadı) | 59,1 | 0 | 2 | 100k |

Okuma: (1) Kuşlar ve gemiler neredeyse bedava. (2) Yaya maliyeti **üçgen sayısıyla** artıyor: 60 → 24 → 2 üçgende
26 → 17 → 7,5 ms ek. (3) İşlemcide 5.000 matris güncellemek 0,6 ms (telefonda tahminen 2–3 ms); gölgelendirici yolu 0.
Bu sahnede işlemci yolu yazılım GPU'da biraz hızlı çıktı çünkü gölgelendiricisi daha basit; gerçek GPU'da tersine
dönmesi beklenir (doğrulanmadı). (4) Duman: 1280 genişlikte büyük kaplayan parçacıklar pahalı (+13,5 ms),
telefon boyutunda daha az. (5) Görüntü: harita ölçeğinde (kamera ~350 m) yayalar nokta kadar; ayrıntılı figür boşa.

### Deney 2 — VAT (`three-vat` 5.0.2) ile iskeletli kalabalık karşılaştırması

Model: three.js örneklerindeki `RobotExpressive.glb` (Quaternius yapımı; 3.237 üçgen; 4 klip: Idle, Running,
Walking, Wave).

| Yol | Figür | Kurulum (ms) | Pişirme (ms) | İşlemci/kare (ms) | Çizim çağrısı | Yazılım GPU kare (ms) |
|---|---|---|---|---|---|---|
| Ayrı `SkinnedMesh` + `AnimationMixer` | 100 | 95 | — | 0,7 | 1.900 | 54 |
| Ayrı `SkinnedMesh` + `AnimationMixer` | 500 | 333 | — | **4,3** | **9.500** | 291 |
| VAT (`createVATMesh`, `mergeFlatMaterials`) | 500 | 135 | 128 | **0** | **3** | 261 |
| VAT | 2.000 | 171 | 151 | 0 | 3 | 1.051 |
| VAT | 5.000 | 132 | 114 | 0 | 3 | 2.625 |

Okuma: VAT işlemci ve çizim çağrısı yükünü **tamamen** kaldırıyor (kitaplık iskeletli modelde “kemik kodlaması”nı
kendisi seçti: doku yalnız 116×214). Yazılım GPU'da kare süresi üçgen sayısını izliyor (1,6M–16M üçgen); yani
kalabalık figürü **≤ 300–500 üçgen** olmalı. Gerçek telefonda 9.500 çizim çağrısı tek başına kareyi öldürür
(06. belge: three WebGL M1'de ~9 bin ayrı nesnede 60 fps; telefon çok daha az); VAT'ta bu sorun yok.

### Deney 3 — 1453 gök olayları (`astronomy-engine` 2.1.19)

Gözlemci: 41,008° K, 28,978° D (Ayasofya civarı). Program Gregoryen takvim kullanır; Jülyen tarih + 9 gün çevirdim.

| Olay | Sonuç |
|---|---|
| 22 Mayıs 1453 (Jül.) Ay tutulması | **Kısmi**, en büyük anı 17:14 UT, örtülme %77, kısmi evre yarı süresi ~89 dk; en büyük anda Ay İstanbul'da **ufkun 2,2° altında** → Ay tutulmuş hâlde doğdu |
| 29 Mayıs 1453 (Jül.) güneş doğuşu | 02:31 UT (yerel güneş saatiyle ~04:27) |
| 29 Mayıs sabahı Ay evresi | 255° (son dördün civarı, azalan) |
| Aynı yılın 25 Kasım tutulması | Tam tutulma ama İstanbul'da Ay ufkun altında (görünmez) |

ΔT (Dünya'nın dönüş yavaşlaması) 1453 için birkaç dakika belirsizlik taşır; saniye kesinliği iddia edilmemeli.

### Deney 4 — Ses lisansı yoklaması

Freesound'da “bazaar”, “seagulls”, “oars rowing”, “crackling fire” CC0 süzgeciyle arandı, 7 sesin sayfası açılıp
lisansı okundu (tablo §6). Ezan kayıtlarının ikisi CC BY; CC0 ezan bulunmadı (tarama sınırlı).

## Açık kalanlar / doğrulanamayanlar

- Gerçek telefonda (orta sınıf Android, iPhone) hiçbir ölçüm yapılmadı; tablo 7'deki “telefon” sütunu tahmin.
- Mixamo resmî SSS sayfası bu ortamdan açılamadı (erişim reddi); “ham dosya dağıtma yasağı” Adobe personelinin forum
  yanıtlarından ve arama özetinden.
- Quaternius'un tek tek karakter kitlerinin lisansı (CC0 mı QAL mı) kit sayfasında; yalnız UAL'ın CC0 olduğunu gördüm.
- Synty'nin web sitesi/belgesel kullanımı için yazılı izin verip vermediği: teklif/izin gerekir.
- BBC RemArc lisansının herkese açık, reklamsız kişisel bir sitede geçerli olup olmadığı: belirsiz.
- 22 Nisan 1453'te karadan yürütülen gemi sayısı ve yolun güzergâhı (Tophane–Kasımpaşa mı, başka mı): 03/04 belgeleri
  ve tarihçi kaynaklarıyla netleşmeli.
- Hoparlörlü ezanın İstanbul'da yaygınlaştığı tarih: bulamadım (20. yüzyıl ortası olduğu tahmin, doğrulanmadı).
- Takram atmosferinin telefonda ön-hesap süresi ve WebGPU sürümünün kararlılığı: ölçülmedi.
- `three-vat`'ın WebGPU (`three-vat/tsl`) yolu bu deneyde denenmedi (yalnız WebGL).
- Deney 1'deki 50.000 kart / 1280 aykırı ölçümü (504 ms) tekrar edilmedi; büyük olasılıkla ortam kaynaklı.
- Sketchfab dromon modelinin özgün yapımcısı (iki yüklemede aynı üçgen sayısı).

## Kaynaklar

Erişim tarihi hepsinde 2026-12-20 (aksi yazmıyorsa).

- [K1] three.js örnek listesi — https://threejs.org/examples/files.json ve örnekler: `webgpu_ocean`, `webgpu_water`, `webgpu_compute_water`, `webgpu_volume_fire`, `webgpu_compute_particles_rain`, `webgpu_compute_particles_snow`, `webgpu_fog_height`, `webgpu_lights_clustered_city`, `webgl_shaders_sky` — https://threejs.org/examples/ — su, gök, sis, ateş, yağış, kümelenmiş ışık örnekleri (kodları okundu).
- [K2] three.js r187 `PersonGenerator` — https://unpkg.com/three@0.187.0/examples/jsm/generators/city/PersonGenerator.js — alçak poligon yaya, iki poz, tohumla kıyafet, 2 çizim (kaynak kod okundu).
- [K3] three.js `webgpu_skinning_instancing_individual` — https://threejs.org/examples/webgpu_skinning_instancing_individual.html — compute ile örnek başına iskelet; WebGPU yoksa çalışmıyor.
- [K4] MikeFernandez-Pro/three-vat — https://github.com/MikeFernandez-Pro/three-vat ve https://www.npmjs.com/package/three-vat — v5.0.2 (6 Kas 2026), MIT, three ≥ 0.186, WebGL+TSL; Deney 2'de kullanıldı.
- [K5] manthrax/three-vat — https://github.com/manthrax/three-vat — Houdini tarzı VAT oynatıcı + Blender dışa aktarıcı; örnek başına zaman kaydırma; lisans sayfada yazmıyor.
- [K6] sharpen3d/OpenVAT — https://github.com/sharpen3d/openvat — Blender eklentisi v1.1.2, GPL-3.0 (motor örnekleri MIT); Unity/UE5/Godot, web notu yok.
- [K7] flement/VAT-blender-addon — https://github.com/flement/VAT-blender-addon — Blender → three.js VAT (doku) ve WebGPU depolama tamponu yolu; lisans GitHub'da görünmedi.
- [K8] agargaro/instanced-mesh (`@three.ez/instanced-mesh`) — https://github.com/agargaro/instanced-mesh — `InstancedMesh2`: örnek başına ayıklama, LOD, BVH, `setBonesAt` ile iskelet; MIT; npm 0.3.16 / 1.0.0-beta.1 (4 Kas 2026).
- [K9] isaac-mason/recast-navigation-js — https://github.com/isaac-mason/recast-navigation-js — navmesh, yol bulma, kalabalık; MIT; npm 0.44.0 (30 Eki 2026).
- [K10] three.js forumu, “Cinderwake …” (30 Eki 2026) — https://discourse.threejs.org/t/cinderwake-a-survivors-style-arpg-in-the-browser-three-js-webgpu-tsl/96133 — r186 WebGPU, dokuya pişirilmiş animasyon (tür başına 1 çizim), nokta ışık yok, flipbook ateş.
- [K11] Quaternius SSS ve Universal Animation Library — https://quaternius.com/faq.html , https://quaternius.com/packs/universalanimationlibrary.html — CC0 ya da QAL; atıf gerekmez; UAL 120+ animasyon, CC0, FBX/GLB/Blend.
- [K12] Kenney destek sayfası — https://kenney.nl/support — varlıklar CC0, atıf gerekmez.
- [K13] Mixamo SSS — https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html (bu ortamdan erişim reddedildi; arama özeti) ve Adobe topluluk başlığı — https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775 — telifsiz kullanım, ham dosya dağıtımı yasak.
- [K14] Synty Store EULA (One Time Purchase Licence, 9 Tem 2026) — https://syntystore.com/pages/end-user-licence-agreement — Ürün = video oyunu, diğerleri yazılı izinle; kaynak dosya paylaşılamaz.
- [K15] three.js `webgl_gpgpu_birds`, `webgpu_compute_birds` — https://threejs.org/examples/webgl_gpgpu_birds.html , https://threejs.org/examples/webgpu_compute_birds.html — GPU kuş sürüsü (WebGPU örneğinde 8.192 kuş).
- [K16] three.js `Water`, `Water2`, `WaterMesh`, `Water2Mesh`, `Sky`, `SkyMesh` — r187 paketi `examples/jsm/objects/` (https://unpkg.com/three@0.187.0/examples/jsm/objects/WaterMesh.js) — yerleşik su/gök nesneleri.
- [K17] Codrops, “Creating Stylized Water Effects with React Three Fiber” (4 Mar 2025) — https://tympanus.net/codrops/2025/03/04/creating-stylized-water-effects-with-react-three-fiber/ — stilize su, Custom Shader Material.
- [K18] B. Paleologue, “Ocean Simulation with FFT and WebGPU” — https://barthpaleologue.github.io/Blog/posts/ocean-simulation-webgpu — WebGPU'da Tessendorf okyanusu (three.js değil).
- [K19] jbouny/fft-ocean — https://github.com/jbouny/fft-ocean — three.js WebGL FFT okyanus; ve 80.lv haberi (Water Pro, ücretli) — https://80.lv/articles/have-a-look-at-this-ocean-shader-with-dynamic-foam-realistic-reflections
- [K20] three.js forumu, “Unlit water shader with foam” — https://discourse.threejs.org/t/unlit-water-shader-with-foam/11641 — engel çevresinde köpük, WebGPU node sürümü.
- [K21] Sketchfab Data API araması (dromon, galley, galleon, cypress tree…) — https://api.sketchfab.com/v3/search?type=models&downloadable=true&q=dromon ; ör. https://sketchfab.com/3d-models/740f6d7c5e92476f98d5507ab8422b4c — lisans ve üçgen sayıları API yanıtından.
- [K22] Wikipedia, “Fall of Constantinople” — https://en.wikipedia.org/wiki/Fall_of_Constantinople — zincir, 20/22/28 Nisan, 22 Mayıs tutulması, 26 Mayıs sisi (Kritovoulos'a atıfla).
- [K23] Wikipedia, “Golden Horn” — https://en.wikipedia.org/wiki/Golden_Horn — zincirin geçmişi (Ruslar, 1204, 1453).
- [K24] takram-design-engineering/three-geospatial — https://github.com/takram-design-engineering/three-geospatial ; atmosfer README, `WEBGPU.md`, bulut README (performans tablosu) — `@takram/three-atmosphere` 0.19.1, `@takram/three-clouds` 0.7.6 (6 May 2026), MIT.
- [K25] cosinekitty/astronomy (`astronomy-engine`) — https://github.com/cosinekitty/astronomy , https://www.npmjs.com/package/astronomy-engine — 2.1.19, MIT; Deney 3.
- [K26] Alchemist0823/three.quarks — https://github.com/Alchemist0823/three.quarks — 0.18.0 (17 Kas 2026), MIT, WebGPU toplu çizici + WebGL2 yedeği, quarks.art editörü.
- [K27] three-nebula — https://www.npmjs.com/package/three-nebula (https://github.com/creativelifeform/three-nebula) — 13.3.0 (19 Eyl 2026), MIT.
- [K28] three.js `webgpu_volume_fire` — https://threejs.org/examples/webgpu_volume_fire.html — compute akışkanla hacimsel ateş.
- [K29] pmndrs/drei-vanilla (`@pmndrs/vanilla` 1.25.0) — https://github.com/pmndrs/drei-vanilla — `Cloud`, `SpriteAnimator`, `Stars`, `Trail`; MIT (paket içeriği incelendi).
- [K30] dgreenheck/ez-tree — https://github.com/dgreenheck/ez-tree — 1.1.0 (15 Oca 2026), MIT, LOD, GLB dışa aktarım, `deciduous/evergreen`, `oak/pine`.
- [K31] three.js r187 `TreeGenerator`, `ForestGenerator` — https://unpkg.com/three@0.187.0/examples/jsm/generators/TreeGenerator.js — tohumla dal iskeleti.
- [K32] MDN, PannerNode — https://developer.mozilla.org/en-US/docs/Web/API/PannerNode — konum, yön konisi, HRTF.
- [K33] three.js belgeleri, PositionalAudio — https://threejs.org/docs/#api/en/audio/PositionalAudio — `AudioListener` + `PositionalAudio`.
- [K34] resonance-audio/resonance-audio-web-sdk — https://github.com/resonance-audio/resonance-audio-web-sdk — Apache-2.0, arşivlenmiş (son itme 2022).
- [K35] Freesound SSS (lisanslar) — https://freesound.org/help/faq/ ve ses sayfaları: https://freesound.org/people/tomhannen/sounds/698089/ , https://freesound.org/people/spidervis/sounds/406128/ , https://freesound.org/people/yiorgis/sounds/835075/ , https://freesound.org/people/esenktutuncu/sounds/410373/ , https://freesound.org/people/gopalkoduri/sounds/195388/ , https://freesound.org/people/sazman/sounds/28775/ — lisanslar sayfalardan okundu.
- [K36] BBC Sound Effects lisansı — https://sound-effects.bbcrewind.co.uk/licensing (JavaScript isteyen sayfa; metin okunamadı) ve haber özeti — https://www.techradar.com/news/the-bbc-is-letting-you-download-more-than-16000-free-sound-effect-samples — RemArc: kişisel/eğitim/araştırma, ticari değil.
- [K37] Stanford CCRMA, Icons of Sound, “Auralization” — https://ccrma.stanford.edu/groups/iconsofsound/auralizations/ — Ayasofya yankı ölçümü, 10 s'yi aşan çınlama.
- [K38] OpenAIR (York Üniversitesi) — https://www.openair.hosted.york.ac.uk/ — yankı tepkisi kitaplığı, öğe başına çoğunlukla CC lisans (arama özeti; site bu ortamdan açılmadı).
- [K39] Wikipedia, “Semantron” — https://en.wikipedia.org/wiki/Semantron — Bizans'ta çanın 1204 sonrası yaygınlaşması, 1453'te semantron:çan ≈ 5:1 (Burnett'e atıfla, ikincil), Osmanlı'da çan yasağı.
- [K40] Wikipedia, “Great Fire of 1660” — https://en.wikipedia.org/wiki/Great_Fire_of_1660 ; istanbultarihi.ist, “The Great Istanbul Fire of 1660” (Kenan Yıldız) — https://istanbultarihi.ist/394-the-great-istanbul-fire-of-1660 — başlangıç yeri, süre, çelişen kayıp sayıları.
- [K41] Wikipedia, “Nika riots” — https://en.wikipedia.org/wiki/Nika_riots — 532, şehrin yarıya yakını yandı.
- [K42] Vikipedi, “Şirket-i Hayriye” — https://tr.wikipedia.org/wiki/%C5%9Eirket-i_Hayriye — 1851 kuruluş, 1854 ilk sefer, yandan çarklı vapurlar (TDV İslâm Ansiklopedisi'ne atıfla).
- [K43] MDN, HTMLMediaElement.volume — https://developer.mozilla.org/docs/Web/API/HTMLMediaElement/volume — iOS'ta değer hep 1, ayarlamak etkisiz.
- [K44] LowWeiLin/Boids — https://github.com/LowWeiLin/Boids — WebGPU compute ile 10k+ boids, WebGL2/Canvas yedeği.
- [K45] Wikimedia Commons, “Surname 338b-339a.jpg” — https://commons.wikimedia.org/wiki/File:Surname_338b-339a.jpg — 1582 Hipodrom alayı minyatürü (lisans şablonu ayrıca kontrol edilmeli).
- [K46] three.js forumu, “Performance when handling large number of lights in a city game” — https://discourse.threejs.org/t/performance-when-handling-large-number-of-lights-in-a-city-game/11802 — çok ışık yerine kendinden ışıklı pencere.
- [K47] realtimevfx, “How to create a water trail for a ship on moving water?” — https://realtimevfx.com/t/how-to-create-a-water-trail-for-a-ship-on-moving-water/14916 — izi dokuya çizip suyla karıştırma.
- [K48] Wayne Wu, WebGPU crowd simulation — https://wayne-wu.github.io/work/crowdsim — WebGPU'da kalabalık benzetimi (CUDA/Unreal makalesinden aktarım).
- İç bağlantılar: [06 — Web'de 3B motorlar](06-web-3b-motorlari.md) (WebGPU desteği, çizim çağrısı kıyası), [07 — Prosedürel şehir](07-prosedurel-sehir.md) (sokak ağı, `InstancedMeshGenerator`), [03](03-kaynaklar-bizans.md) / [04](04-kaynaklar-osmanli.md) (kıyafet ve gemi kaynakları).
