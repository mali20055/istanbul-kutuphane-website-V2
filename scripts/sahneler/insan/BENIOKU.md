# Yeni insanlar: motorun okuduğu biçimler ve podyum

Motor (`components/tarih/sahne/insan.ts`, `parcali.ts`) bir kişiyi **parçalardan** kurar: giysi + baş ve eller + başlık + eldeki eşya.
Hepsi ayrı çoğaltılan ağdır, hepsi aynı hareket satırını okur. Dosyaların kökü `public/tarih/sahne/insan/`.

## Genel kurallar

- Metre, +Y yukarı, +Z kişinin önü, kişinin solu +X. Ayak tabanı y = 0. Bir birim = gerçek metre (ölçek kişi boyundan gelir).
- GLB'de **resim yok**; doku adı malzemenin `extras`'ında: `{ renk:[1,1,1], puruz, metal, ikiyuz, ad, tur, doku, normal, maske, bolge, alfa }`.
  Adda `/` yoksa dosya `insan/doku/<ad>.ktx2` sayılır; `/` varsa `public/tarih/sahne/` köküne göre yoldur.
- `tur`: `giysi` | `ten` | `kil` (saç, sakal, kaş, kirpik; `alfa: 0.38`) | `baslik` | `esya`.
- Düğümler (ağ adı) `y`, `o`, `u`, `z`; birden çok malzeme varsa `y_ten`, `y_kil` gibi ya da tek düğümde iki parça. `z` yoksa uzakta `u` çizilir.
- Köşe öznitelikleri: `POSITION`, `NORMAL`, `TEXCOORD_0`, `_KEMIK` (u8×4, **normalize değil**), `_AGIRLIK` (u8×4, **normalize**). `_BOLGE` yalnız `z` düzeyinde gerekir.
- Meshopt sıkıştırması serbest (`glb.mjs yaz()`), konum nicemlemesi yapılmışsa düğüm dönüşümü kalabilir; motor uygular.

### Kemik numaraları (`_KEMIK`) — tek kaynak `insan.ts NO`, kopyası `scripts/sahneler/insan/kemik.json`

0 pelvis, 1 spine_01, 2 spine_02, 3 spine_03, 4 neck_01, 5 head, 6 clavicle_l, 7 upperarm_l, 8 lowerarm_l, 9 hand_l, 10 clavicle_r,
11 upperarm_r, 12 lowerarm_r, 13 hand_r, 14 thigh_l, 15 calf_l, 16 foot_l, 17 ball_l, 18 thigh_r, 19 calf_r, 20 foot_r, 21 ball_r,
22 etek_ol_1, 23 etek_ol_2, 24 etek_or_1, 25 etek_or_2, 26 etek_al_1, 27 etek_al_2, 28 etek_ar_1, 29 etek_ar_2 (ö/a = ön/arka, l/r),
30 pelerin_1, 31 pelerin_2, 32–46 sol parmaklar (thumb, index, middle, ring, pinky × 01 02 03), 47–61 sağ parmaklar, 62 jaw, 63 eye_l, 64 eye_r, 65 lid_ust, 66 lid_alt.

Başka bir sırayla yazıldıysa yanındaki json'a `"kemik": ["ad", ...]` koymak yeter: motor ada göre çevirir.

## `beden/<sinif>.json`

`{ sinif, H, kemik:[ad], ust:[no], J:[[x,y,z]], goz, tepe, alin, basEn, basBoy, etekKemik:[8 yer], pelerinKemik:[2 yer] }`
`alin`: kaşın 3 cm üstü (başlık kenarının önde oturduğu yer). `basEn`/`basBoy`: o yükseklikte kafatasının eni ve önden arkaya boyu (saçsız).

## `giysi/<id>.glb` + `<id>.json`

`{ id, sinif, kol, etek, etekAlt, pelerin, yaka, baslikYasak, bolge:{"1":"...","2":"..."}, renk0:{"1":"#..","2":"#..","3":"#.."}, doku:{renk,normal,maske,bolge} }`
- `maske` (doğrusal, 1024): **R pürüz, G metal, B örtülme (AO)**.
- `bolge` (doğrusal, 512 yeter): **R, G, B = 1., 2., 3. boyanabilir bölgenin ağırlığı (0..1, kenarı yumuşak)**; siyah = boyanmaz (deri, metal, toka).
  Bölge numarası tek kanalda 16'lık basamakla YAZILMAZ: sıkıştırma ve küçültme numarayı bozar. Bu doku sıkıştırılabilir ve küçültülebilir.
- `renk0`: bölgenin dokudaki ortalama rengi (sRGB). Motor `doku / ortalama × kişinin rengi` yapar; kir, kıvrım ve aşınma kalır. Kişinin rengi yoksa özgün renk.
- Ayakta/baldırda kalan özgün ten: `bolge` dokusunun yerine köşe bazında `_BOLGE.x = 1` yazılırsa kişinin ten rengini alır.

## `bas/<id>.glb` + `<id>.json`

`{ id, sinif, yas, sakal, sac, basliksiz, ten0:"#.." (atlastaki ortalama yüz rengi), tepe, alin, basEn, basBoy, kol:false }`. Ten `ten0`dan kişinin tenine çevrilir; göz köşeleri
`eye_l`/`eye_r` kemiğine bağlıdır (motor göze dokunmaz, ıslak parlama verir). `kil` dokusu gri (ortalama 0,5), kişinin saç rengiyle çarpılır.
İki çizim parçası: `ten` (opak) ve `kil` (alfa).
Tenin `maske` dokusu: **R pürüz, G kıl payı** (kaş, sakal gölgesi, saç dibi: kişinin saç rengini alır)**, B örtülme**. Yoksa pürüz 0,52, kıl payı 0.
Kıl levhasının normali başın dışına bakmalıdır (motor arka yüzde çevirmez).
- **Kollu ikiz** `bas/<id>+kol.glb`: kolları da olan aynı baş. Giysinin ya da oturan giysinin json'unda `kol: "kisa"` (ya da `"yok"`) ise motor bunu kendisi seçer; atamaya yalnız `b-e01` yazılır.
  İkiz dosya yoksa düz başla sürer (kolun üstü boş kalır) ve konsola `kollu baş yok:` yazar.
- Boynun göğüs levhası oturan giyside boyun eksenine doğru çekilir; öne eğilen kişide gömleği delmez.

## `baslik/<id>.glb` + `<id>.json`

`{ oturma:"alin", sinif:"erkek", alin, basEn, basBoy, ic:"acik|kapali", kenar, yuzAcik }`. Geometri, `sinif` bedeninin başında oturmuş hâliyle durur; `alin/basEn/basBoy` hangi kafaya göre yapıldığını söyler.
Motor başka kafaya ölçekleyip kaydırır. Örtü ve ense örtülü başlıkta ağırlık `head`'den `spine_03`'e karışabilir; kayma yalnız `head` ağırlığı kadar uygulanır.
**Başlığın altındaki saç ve kafatası çizilmez.** Kenarın önde, yanda ve arkada yüksekliğini motor başlığın ağından kendisi ölçer (json'daki `kenar` okunmaz); saç kenarın 9 mm içine kadar sürer, sakal etkilenmez.
Bu yüzden başlığın tepesi delik olmamalıdır: delikten baş değil boşluk görünür.

## `oturan/<id>.glb` + `<id>.json`

Giysi gibi, ama köşeler özgün **oturma duruşunda** kalır. Ek alanlar:
`{ oturus:"bagdas|sandalye|diz", oturak:0.43, elSabit:["sol","sag"], esyali, poz:{ kemik:[ad], Q:[[x,y,z,w]], P:[[x,y,z]] } }`
- **`poz` zorunludur**: sınıf bedeninin bu oturuşa uydurulmuş duruşu. `Q`: her kemiğin dinlenme duruşuna göre **dünya dönüşü**, `P`: eklemin dünyadaki yeri (metre, figür uzayı,
  zemin y = 0, kişi boyu sınıfın H'si). Baş, el ve başlık bu duruşla yerine konur; bilek ve boyun tam oturmalıdır.

## `hareket.json` + `hareket.bin`

`insan/hareket/paket` biçimi: `{ kemik, ust, p0, ana, parmak, el, klip:{ ad:{ ofs, n, pn, sn, v, dongu, yuru, grup, din, cinsiyet, gerginlik, kolSerbest, gecis, nota } } }`.

## `atama/<sahne>.json`: o sahnenin yeni insanları

Dosya varsa sahne yeni insanları kurar, yoksa eskileri. Yazılmayan grup eski kalır.
```json
{ "gruplar": { "k2": { "kisi": [ { "o": "o-kahve", "b": "b-e07", "h": "h-sarik", "ten": "T3", "sac": "kir", "renk": ["#6b3a25", null, "#8c8f96"], "boy": 1.7, "tohum": 3, "klip": ["bagdas-konus"], "el": { "sag": "fincan-s" } } ] } } }
```
`g` ayakta giysi ya da `o` oturan giysi; `b` baş; `h` başlık (yoksa null); `ten` T1–T5 ya da 0..1; `sac` adı ya da `#renk`; `klip` verilirse grubun `yap`'ı yerine bu klipler;
`y` kişinin yüksekliğine ek (oturak farkı, m). Liste kişi sayısından kısaysa başa döner. Aynı sıra hep aynı yerde aynı kişiyi verir.
Öteki kişi alanları: `hrenk` başlığın üç bölge rengi; `din` (`islam`, `hristiyan`, ... dua klibini seçer); `dinle: true` konuşan öbekte susan kişi; `hararet: true` tartışan;
`bak: false` ziyaretçiye dönmez; `el: null` eşyasız, `el` yazılmazsa grubun eşyası kalır. Grupta `"ozel": true`: satırlarını kimseyle paylaşmaz (sahne betiği bu kişinin duruşunu kendisi yazacaksa).

`atama/dizin.json` yeni insanı olan sahnelerin listesidir; yayından önce `node scripts/sahneler/insan/dizin.mjs` yazar. `cek.mjs` ve podyum onu klasörden kendisi üretir.

Motorun okuduğu isteğe bağlı json alanları: `basOrta` (kafatasının orta noktasının z'si; baş, başlık ve beden), başta `yuzJ` `{ jaw, eye_l, eye_r, lid_ust, lid_alt: [x,y,z] }`
(o yüzün kendi eksenleri; yoksa bedenin genel eksenleri), başlıkta `pay` (kenarın saça bıraktığı boşluk, m), `renk0` (giysideki gibi).

## Eldeki eşya

Eşyanın adı (ve `sekil`i) kolun ve parmakların duruşunu seçer (`insan.ts tutusSinifi`): mızrak ve sancak yumrukta, direk yere değer; kova, sepet, fener sarkar; tepsi avuçta;
kitap göğüs hizasında okuyana bakar; baston yanda; fincan parmakların arasında; kalkan, kılıç yumrukta.
- **Dik duranlar** (direk, kova, sepet, fener, tepsi, kitap, fincan, baston) elin eğimini izlemez: figür uzayında dik modellenir (x sol, y yukarı, z ön), yalnız yeri eldendir. Saplama, düşme ve yerde yatma kliplerinde eli izler.
- Ötekiler (kılıç, kalem, ferman, kalkan) avucun çatısındadır: y başparmaktan yana (sapın yönü), z avucun baktığı yön.
- Yeni insanın eşyası `sekiller.ts`te `-el` ekiyle ayrıntılı ikizini kullanır (`kalkan-el`, `kitap-el`, `sepet-el`, `kova-el`, `ferman-el`); eski figür eskisini tutar.
- Geniş kaftanda sarkan el kumaşın içine girmez: motor giysinin kalça enini ölçer, kolu o kadar açar.

## Sahne betikleri (`ozel/*.ts`) için köprü

Kemiğe, hareket satırına ya da elin yerine dokunan betik doğrudan dokuya yazmaz, `kopru.ts`i kullanır: `satirlar`, `satirOku`, `satirYaz`, `satirEkle`, `elKoy`. Aynı betik eski ve yeni kişide çalışır. `elleriKaydir` bir hareketin bütün satırlarında iki eli kaydırır (kürek topacı gibi yüksekliği sahneye bağlı yerler).

## Podyum: sahne kurmadan kare

Motorun kendi koduyla (`kalabalik.ts` + `parcali.ts`) kişileri taş döşemeye dizer. Yazılım çizimiyle kare başına 5-25 sn; `cek.mjs` ile aynı üçlü tarayıcı kilidini kullanır.

```bash
P="node scripts/sahneler/insan/podyum/podyum.mjs"
$P --liste                                               # hazır parçalar ve klipler
$P --n 20 --giysi g-softa --bas b-e01,b-e02,b-y01 --baslik h-sarik,h-takke --cik /tmp/kare --ad kalabalik
$P --n 1 --giysi g-softa --bas b-e02 --ad yuz --kam "0.35,1.62,1.25>0,1.52,0@26" --kam "-1.2,1.6,0>0,1.52,0@26" --isik golge
$P --n 1 --giysi g-softa --klip yuru-a --izle 0 --t 1,1.15,1.3,1.45 --kam "2.6,1.1,0>0,0.9,0@36" --ad yuru
$P --oturan hepsi --n 4 --don --ad oturanlar
$P --atama kahvehane-1555:k2 --ad molla                  # atama dosyasındaki kişinin aynısı
$P --toplu kareler.txt                                   # her satır bir kare dizisi; tarayıcı bir kez açılır (en hızlı yol)
```

| Seçenek | Anlamı |
|---|---|
| `--n`, `--sutun`, `--ara 1.1`, `--yon 30`, `--don` | kaç kişi, sütun, aralık (m), herkesin yönü (derece), her biri başka yöne |
| `--giysi`, `--oturan`, `--bas`, `--baslik` | virgüllü kimlikler; yazılmazsa klasördeki hepsi sırayla (sınıfı tutan baş). `--baslik yok` |
| `--renk "#7a2f26,-,#8c8f96"`, `--renk ozgun`, `--ten 0.4`, `--sac kir` | boya (`-`: o bölge özgün), hepsi özgün, ten 0..1, saç |
| `--kisi '{...}'` | atama biçiminde tek kişi; yinelenebilir |
| `--klip a,b`, `--yap is`, `--yuru`, `--hiz 1.2`, `--el mizrak`, `--elsol kalkan`, `--sahne <id>` | hareket; eldeki eşya (`--sahne` o sahnenin eşyalarını da açar) |
| `--t 3` ya da `--t 1,1.2,1.4` | saat (sn); 1/30 sn adımla oraya kadar yürütülür |
| `--isik gunes` `golge` `arka` `los` `mum` | güneş, kapalı gök, ters ışık, loş iç mekân, mum |
| `--kam "x,y,z>x,y,z@açı"` | yinelenebilir; `--izle 0`: kamera o kişinin uzayında (önü +z) onunla gider |
| `--olcum 0.3`, `--seviye hafif`, `--dur` | düzey uzaklıklarını çarpar (küçük: kaba düzey yakında; virgüllü verilirse her `--t` için ayrı, `--t 3,3.1 --olcum 1,0.25` geçişin ortasını gösterir), hafif seviye, `--izle`de kamera yalnız son karede yetişir |
| `--boy 1280x800`, `--oran 2`, `--cik`, `--ad`, `--ek <klasör>` | boy, üst örnekleme, çıktı yeri ve adı; `--ek`: `public`in önüne konan deneme dosyaları |

Çıktı satırı: çizim çağrısı, üçgen, düzeydeki kişi sayısı (y, o, u, z), işlemci süresi.

Sahnede karşılaştırma: `node scripts/sahneler/cek.mjs <sahne> --insan eski` ve `--insan yeni`; `--tohum 7` iki kareyi piksel piksel karşılaştırılabilir yapar, `--ek` deneme dosyalarını öne koyar.

## Sahneyi doldurmak: kadro-yaz.mjs

`node scripts/sahneler/insan/kadro-yaz.mjs <sahne> [...]` atamayı yazar ve dizini yeniler; `--kuru` yalnız özet basar; `--rapor` 41 sahnede kaç kişinin giyinebildiğini ve eksik giysileri kişi sayısıyla listeler;
`--yaklasik` kesimi yakın ama bir parçası eksik karşılıkları da kullanır. Veri `kadro.json` (kim hangi dönem kişisi), giyim ve boya tablosu betiğin içindeki `GIYIM`, sahneye özel sözler `kadro-ozel.json`.
Giysisi olmayan arketibin grubu eski kalır. Yeni giysi yayımlanınca `GIYIM`e satır eklenir, komut yeniden çalışır. Aynı girdi hep aynı kadroyu verir.

`kadro-ozel.json` alanları: grup adı ya da `önek*` altında `ark`, `o`/`g`, `b`, `h`, `klip`, `hizip`…; `kisi: {"0": {…}}` yalnız o sıradaki kişi; sahne düzeyinde `_atla: [giysiler]` o giysileri dağıtmaz (indirme boyu, sahne başına ≤ 26 MB).
GIYIM satırında `basGiy: true`: özgün baş satırın kendi başlığını (fes, şapka, tiara) giyer, silah dağıtılmaz. Başsız arketip `KBAS`a yazılır; `b-*` başları yalnız yedektir, betik kullanırsa `!` ile uyarır.

## Ayakta giysiyi oturtmak ve lekesini silmek

- `python oturt.py <yeni> <ayakta giysi> bagdas` (bpy 5.3.1, 3-7 dk): gövde iskeletle oturur, belden aşağısı kumaş çözümüyle bağdaşın üstüne dökülür; ardından `melez.py yayinla <yeni>` ve `node lod.mjs <yeni>`. Çözüm saklanır: doku değişince `--yalniz-birlestir` yeter.
- `python oturt.py <yeni> <ayakta giysi> sandalye`: uzun etek dizden dökülür. Oturak ve zemin, bacak katlandıktan sonra alttan yükselir; yoksa kumaş kucaktan itilir. Oturak yüksekliği 0,42 m, kişinin y'si ayağının bastığı yerdir.
- `python oturt.py <yeni> <pantolonlu giysi> buk`: pantolon ve ceket; kumaş çözümü yok, kemik ağırlığıyla bükülür (saniyeler).
- `python temizle.py <giysi>`: bölge haritasının lekelerini siler (`melez.py bagla`dan sonra, `yayinla`dan ve `oturt.py`den önce). `bagla` yeniden koşarsa bu da yeniden koşmalıdır.
- Giysi dokusunun son adımları, `pisir.py`'den sonra ve `lod.mjs`'den önce, bu sırayla: `zirh.py` (yalnız zırhlı: mavi-mor bozuk metal gri çeliğe ve tunca döner),
  `duzle.py` (kumaşa pişmiş gölge lekesi, kucak yaması, dağınık bölge), `yaka.py` (boyun açıklığının tırtığı). Üçü de özgünü saklar (`*.zirhsiz.png`, `*.duzsuz.png`, `.p0`); yeniden çalıştırmak aynı sonucu verir.
- Uzun etek sandalyede dize yapışıp yırtılırsa işaret dosyasında `ayar: {"en": 0.6…1}` (kumaş bolluğu); ayağı örten etekte `"bacakUst": 0` ayakkabıyı bırakmaz.
- `turet.py`: yayındaki giysiden yenisi. `yen` kısa kola bileğe inen yen takar, `orgu` örgü zırh, `post` deri ve tüylü post pişirir (Neolitik köy; temsilîdir). Sırası betiğin başında.

## Çocuk

`beden/cocuk.json` 1,25 m. Çocuk giysisi yetişkin modelden `sinif: "cocuk"` işaretiyle uydurulur (`g-cocuk`, `g-cocuk-os`, `g-deri-cocuk`). Baş dosyası yoktur: `parcali.ts basUyarla` yetişkin başını
çocuğun baş oranına küçültür, çeneyi kısaltır, boyun, göğüs ve elleri beden oranıyla küçültür. Sakalsız, yumuşak yüz seçilmelidir (`KBAS`taki `COCUK`).

## Özgün modelin kendi başı: `bas/k-<kaynak>.glb` (kaynakbas.py)

Saç, sakal ve başlık yüzle **tek parçadır**; kaynak modelin yüzü azaltılmadan alınır. Json'da `baslikli: true`, `baslik` (`sarik`, `fes`, `takke`, `migfer`, `ortu`, yoksa saç), `el` (ortak el parçası: `el-erkek`, `el-kadin`;
kısa kolluda `+kol` ikizi) bulunur. Eller ve kollar MakeHuman'dan gelir, tenleri başın tenine eşlenir. Göz ve çene oynamaz.
```bash
python kaynakbas.py hizala 4-softa   # yüzü sınıfın yüzüne oturtur (ICP)
python kaynakbas.py kur 4-softa      # kes, boyna tak, pişir, yayımla (~30 sn); ayarları kaynakbas.json
python kaynakbas.py el               # ortak eller
python yuzduz.py 4-softa | hepsi      # kur'dan SONRA zorunlu: pişmiş ışık lekesini (maske gibi yüz) yatıştırır, renk ve bölge dokusunu, ten0'ı yeniler
```
Atamada: `h` yazılmazsa kendi başlığı durur; `h: "h-sarik-softa"` yazılırsa kendi başlığı çizilmez, o sarık takılır (fesli yüzü 16. yüzyıla böyle getiririz);
`hrenk: ["#.."]` kendi başlığını boyar; `ten` ve `sac` yalnız dar aralıkta etkiler (kimlik bozulmasın). `tasa: "sag"` bağdaşta o eli önündeki oyun tahtasına uzatır.
`kadro-yaz.mjs`'deki `KBAS` tablosu hangi dönem kişisine hangi başların uyduğunu söyler: 1555'e fes girmez. 

### Yüzü biçimlendirmek: yuzbicim.py

`python yuzbicim.py <ad>`: burun, çene, göz aralığı, kaş kemiği, yanak, saç yüksekliği ve sakal (`BICIM` tablosu). Gerçek bir kişiyi andıran ya da başka başa çok benzeyen yüz için.
`kur`'dan sonra koşar, `yuzduz.py`'yi kendi çağırır, özgünü `kbas/<ad>/oz/`'da saklar. **`kur` yeniden koşarsa önce `oz/` silinir, sonra yuzbicim yeniden koşar** (şimdilik `2-zanaatkar-dukkanci`, `2-candidatus`).

## Sahnenin kendi başlığı (`el.bas`) ve denetimi

- Sahnede olmayan başlık ve kalkan atama dosyasının `aksesuar` alanında gelir (`y-bork-ak`, `y-tugulga`, `y-kalkan-1..3`): yeniçeri ak börkü ve tuğulga `sekiller.ts`'de, yerleri `basYeri.json`'da.
- `kadro-yaz.mjs` dönem satırında `basOz: true`: eldeki eski başlık yerine satırın kendi `bas` seçimi. Giysi satırında `tek: true`: tek renkli giysi (ferace).


- Sahnenin `aksesuar` ile başa koyduğu mücevveze, skiadion, kasket, taç, kadro dosyasında `el.bas` olur; motor başın tepesine (`tepe`, `basOrta`) koyar, başın enine göre ölçekler. Kendi başlığı olan başa (`bas/*.json` `baslik`) konmaz.
- Eski figürlerde bu eşyalar kavuğun üstüne göre ayarlıydı. Yeni baştaki yeri `components/tarih/sahne/basYeri.json`'da **modelin adıyla** yazılıdır (`yer`, `olcek`). `kenar: [ön, yan, arka]` başlığın alt kenarının göz hizasından yüksekliğidir (m): saç o kenarın üstünde çizilmez, kasketten lüle fırlamaz.
- `node scripts/sahneler/insan/basesya.mjs [--hepsi]`: bütün sahnelerde kişi × başlık çiftlerini ölçer (havada, gömülü, kayık). Hiçbir şey yazmaz. Başlıkta değişiklikten sonra koşun.

## Giysi işaretindeki ek alanlar

- `yenCizgi [[x,y],[x,y]]`: sarkan geniş yen; çizginin dışı kola bağlanır. `kolSabit`, `elYok`: kol kumaşın altında kalan giysi.
- Takım renkleri: `kadro-yaz.mjs HIZIP` (mavi, yeşil), payı `kadro-ozel.json`'da `hizipPay`.

## Tribünün yakın dilimleri (`ozel/tribunKisi.ts`)

- Tribün eşyası (`taraftar-*`) uzak ve ortada pişmiş yığın hâlinde kalır; kameraya 23 m'den (yüksek) ya da 19 m'den (dengeli) yakın dilimlerin yerine gerçek kişiler oturur, hafifte hiç. Yerler dilimin ağından okunur.
- Kadro sahnenin atama dosyasındaki `konuk-mavi`, `konuk-yesil`, `konuk-karma` gruplarıdır (20'şer kişi); bu kişiler yalnız u ve z düzeyiyle çizilir.
- `geri` (m): oturan kişiyi sıranın önünden arkaya alır (`kadro-ozel.json`).
