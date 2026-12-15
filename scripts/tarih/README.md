# `/tarih` sayfasının varlıkları

Belgesel sayfasının (`app/(app)/tarih`) bütün görsel varlıkları bu klasördeki betiklerle **gerçek veriden**
üretildi. Yapay zekâyla üretilmiş tarihî görüntü yok (CLAUDE.md §4 “Gerçek veri, uydurma yok”, K-37).

| Çıktı | Betik | Kaynak |
|---|---|---|
| `lib/tarih/film.ts` | elle yazıldı | `docs/arastirma/istanbul-tarihi.md` (araştırma, kaynaklar K1–K135) |
| `docs/arastirma/tarih-senaryo.md` | `senaryo.mjs` | `lib/tarih/film.ts` |
| `public/tarih/geo.json` | `geo.py` | Sémhur’un Konstantinopolis haritası (Commons, CC BY-SA), Copernicus GLO-30 yükseltisi (K-40), araştırma §23 |
| `public/tarih/harita/*.avif, *.webp`, `public/tarih/harita/t/` | `harita/glo30.py` → `harita/colorize.py` → `harita/tiles.py` → `harita/tiles.mjs` | Copernicus DEM GLO-30 (AWS Open Data, ücretsiz lisans, atıf gerekir; K-40). K-40'tan önce Mapzen Terrarium (`harita/mosaic.py`) |
| `public/tarih/img/*` + `lib/tarih/images.ts` | `images.mjs` | `images.src.json`: Wikimedia Commons dosyaları, künye ve lisanslarıyla |
| `public/tarih/ses/*` | elle (ffmpeg, aşağıda) | *Hüseynî Saz Semâîsi*, Hafız Kemal Bey ve Hayriye Hanım, 20. yy başı taş plak (Gallica → Commons, kamu malı) |
| `lib/tarih/siluet.ts` | `siluet.py` | Terrarium yükseltisinden Salacak’tan bakış profili; yapı ölçüleri araştırma §24 (K-40'ta değişmedi) |
| `public/tarih/video/*` | `video/prep.py` → `video/render.cjs` (+ `scene.html`), `video/lorichs.py` → `encode.mjs` | aynı yükselti verisi ve harita dokusu; Lorichs 1559 panoraması (Commons, kamu malı) |

## Komutlar

```bash
# Senaryo dosyası (film.ts değişince)
node --experimental-strip-types scripts/tarih/senaryo.mjs

# Görseller: Commons'tan indirilen dosyaların klasörleri verilir (indirme elle / ayrı betikle; bir dosya ilk
# bulunduğu klasörden alınır, büyük indirmeleri öne yazın). images.src.json'da her görselin Commons'taki özgün
# boyu (ow, oh) ve isteğe bağlı kırpması (crop: [x, y, genişlik, yükseklik] oran) durur; betik özgünü aşan boy
# üretmez (Commons özgünden büyük istenen küçük resmi büyüterek verir). ONLY=id1,id2 yalnız onları yeniler.
# İndirirken: upload.wikimedia.org'dan standart küçük resim boyu isteyin (1280, 1920). 3840 px ve özgün dosyalar
# otomatik isteklere sık sık 429 veriyor (özgünde Retry-After 600 sn); istekler arasında en az bir dakika bırakın.
node scripts/tarih/images.mjs <büyük indirilenler> <ötekiler>

# Harita çizgileri
python3 -I scripts/tarih/geo.py --semhur semhur_ll.json --ships ships_route_lcp.json \
  --bridges bridges.json --elev z13_elev.npy --out public/tarih/geo.json

# Silüet
python3 -I scripts/tarih/siluet.py pano.json lib/tarih/siluet.ts
```

Sémhur’un haritası (PNG) z14 yükseltisinin kara maskesine benzerlik dönüşümüyle (ölçek, dönme, kaydırma) oturtulur:
iki elle seçilmiş noktadan başlayıp kara–deniz uyuşmasını en çoğa çıkaran arama. K-40'ta GLO-30'un z14 ızgarasına
yeniden oturtuldu (uyuşma 0,9589 → 0,9598; s = 0,689263, θ = −0,0111567 rad, t = (195,641; 269,742) z14 px);
`semhur_ll.json` ve gemi yolu eski dönüşümün tersi + yenisiyle taşındı (2–35 m). Köprü uçları (`bridges.json`)
yeni yükseltinin deniz maskesinden en kısa su geçişi olarak yeniden hesaplandı.

## Harita altlıkları ve karoları

Dört yükselti katmanı (dünya birimi = z14 pikseli ≈ 7,2 m; `lib/tarih/timeline.ts`):

| Katman | Izgara (web Mercator karoları) | Dünya kutusu [x, y, en, boy] | Kaynak çözünürlüğü |
|---|---|---|---|
| `z11` | z11, x 1186–1191, y 764–769 | [-4864, -6912, 12288, 12288] | 0,5 px/birim (`colorize` ölçek 4) |
| `z13` | z13, bütün Boğaz | [-768, -3840, 4096, 6144] | 1 px/birim (ölçek 2) |
| `z14` | z14, tarihî yarımada | [0, 0, 1536, 1280] | 4 px/birim (ölçek 4) |
| `dar` | z14, Boğaz'ın en dar yeri | [1280, -1024, 1280, 1280] | 4 px/birim (ölçek 4) |

**Yükselti verisi (K-40):** Copernicus DEM GLO-30 (30 m, 1″ ızgara), AWS'deki dört karo
(N40/N41 × E028/E029). `glo30.py` dört katmanı tek bir z13 tabanından (14,4 m) üretir; `z14` ve `dar` bu tabandan
kübik eğriyle örneklenir. GLO-30 bir yüzey modelidir: şehirde binalar ~30 m'lik pürüz olarak görünür, bu yüzden
düz ve pürüzlü yerler (şehir dokusu) daha çok yumuşatılır, sırt ve vadiler az. Deniz GLO-30'da 0'dır.
K-40'tan önceki Mapzen Terrarium karoları Boğaz boyunca daha kaba bir kaynaktan büyütülmüştü (bulanık sırtlar,
~100 m'lik kıyı basamakları); tarihî yarımadada ayrıca ~20–35 m kaymıştı.

Sayfada yayımlarken zorunlu not (veri uyarlandığı için): *produced using Copernicus WorldDEM-30 © DLR e.V.
2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA;
all rights reserved* (künyede, `components/tarih/Sections.tsx`).

Sayfa iki kat çizer:

- **Kaba altlıklar** (`RASTERS`, `<katman>-<px>.avif/.webp`, AVIF toplam ~170 KB): hemen yüklenir, kenarları saydam,
  en ayrıntılısı üstte. Kamera uçarken ve karolar gelene kadar görünen budur.
- **Ayrıntı karoları** (`TILE_LEVELS`, `t/<düzey>/<sütun>-<satır>.avif`, 1024 px, toplam ~1,8 MB): dört katman her
  düzeyde tek görüntüde birleşik. Yoğunluklar 0,25 · 0,5 · 1 · 2 · 4 px/birim. Sayfa, kameranın hedefi için
  `ölçek × ekran piksel oranı`na yetecek en seyrek düzeyi seçer (`tileLevel`, en çok ~1,35 kat büyütme; zayıf
  cihazda piksel oranı 1,5 ile sınırlı), yalnız ekranda görünen karoları yükler (`mapTiles`), uçuş bitince
  eskileri bırakır. Bir görünümde çözülmüş karo belleği masaüstünde ~120 MB, 2× ekranda ~200 MB'ı geçmez (birim test).

`colorize.py` kıyıyı ve kıyıya yakın gölgelemeyi metre cinsinden yumuşatır: GLO-30 için `COAST_M=20`
(verilmezse Terrarium için eski ~32 m ayarı). `WATERLINES=0 COAST=0` çizgisiz doku üretir (videolar için).

`z11`, geniş görünümlerde (Boğaz, Herodotos) ve geniş ekranlarda ekranın kenarına kadar haritayı doldurur;
kamera (`fitCam`) ekranı bu katmanın içinde tutar.

```bash
# GLO-30 karoları glo/ klasörüne (dört dosya, toplam ~85 MB; N40/N41 × E028/E029):
#   https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N41_00_E028_00_DEM/Copernicus_DSM_COG_10_N41_00_E028_00_DEM.tif
# Python paketleri: numpy, scipy, pillow, tifffile, imagecodecs (videolar için ayrıca scikit-image)
GLO_DIR=glo/ python3 -I scripts/tarih/harita/glo30.py g30          # → g30/{z11,z13,z14,dar}_elev.npy (~30 sn)
export COAST_M=20
python3 -I scripts/tarih/harita/colorize.py g30/z11 57.68 4 hi/z11x4.png
python3 -I scripts/tarih/harita/colorize.py g30/z13 14.42 2 hi/z13x2.png
python3 -I scripts/tarih/harita/colorize.py g30/z14 7.21 4 hi/z14x4.png
python3 -I scripts/tarih/harita/colorize.py g30/dar 7.20 4 hi/darx4.png
# (her biri ~5 GB bellek ister; aynı anda değil, sırayla çalıştırın)
python3 -I scripts/tarih/harita/tiles.py hi/tiles hi/z11x4.png hi/z13x2.png hi/z14x4.png hi/darx4.png
node scripts/tarih/harita/tiles.mjs hi/tiles      # → public/tarih/harita/ (altlıklar) ve public/tarih/harita/t/
```

## Videolar

Üç video three.js ile **gerçek yükselti verisinden** çizildi (başsız Chromium, yazılım WebGL), sonra ffmpeg ile
kodlandı. Kamera yolları `video/scene.html` içindeki `SC` nesnesinde (K-40'ta değişmedi; `VIDEO_END` geçerli):

| Video | Sahne | Veri |
|---|---|---|
| `ucus` | Karadeniz ağzından Sarayburnu’na uçuş, sonunda yukarıdan tarihî yarımada | z13 yükseltisi (1024×1536 ızgara, 14,4 m'lik tabanın 2×2 ortalaması) |
| `bogaz` | Marmara’dan Boğaz’ın en dar yerine; son kare haritanın “dar” görünümüyle aynı | z13 |
| `gemiler` | 1453: Boğaz kıyısından Kasımpaşa’ya gemi yolu (en az eğimli güzergâh, şematik) ve Haliç zinciri | z14 yükseltisi (768×640) |
| `lorichs` | Melchior Lorichs’in 1559 panoramasından dört levhada yavaş kaydırma | Commons taramaları (kamu malı) |

Çizim yöntemi (K-40, titremeyi gidermek için):

- Yükseklikler **1,5 kat** abartılı (önce 3 ve 2 kat: sırtlar balon gibi şişiyordu).
- Eğik bakışta arazi **çizgisiz dokuyla** çizilir (`*_tex0.jpg`); haritadaki ince altın kıyı ve su çizgileri eğik
  bakışta pikselden ince kalıp karede bir görünüp kayboluyordu. Kıyı onun yerine **vektör çizgiyle** (three.js
  `Line2`, ekranda sabit 1,3 px kalınlık) çizilir. Kamera yukarıdan bakışa döndükçe (`top`) doku, sayfadaki haritanın
  dokusuna (`*_tex.jpg`, kıyı ve su çizgileriyle) geçer; son kare sayfadaki haritayla aynı görünür.
- Her kare 3840×2160 çizilir (4× MSAA, yarım kayan noktalı hedef), 1920×1080'e kutu süzgeciyle küçültülür.
  Hareket bulanıklığı (alt kare) kapalı: hızlı kamerada ince kıyı çizgisi alt kare sayısı kadar çoğalıyordu.
- Süre: 4 çekirdekli, GPU'suz makinede uçuş ~5 sn/kare; üç sahne paralel ~30 dk.

```bash
# Veri dosyaları (depoda yok): glo30.py çıktısı + colorize.py ölçek 2 çıktıları (yukarıda) + gemi yolu
export COAST_M=20
python3 -I scripts/tarih/harita/colorize.py g30/z14 7.21 2 hi/z14x2.png
WATERLINES=0 COAST=0 python3 -I scripts/tarih/harita/colorize.py g30/z13 14.42 2 hi/z13x2_nolines.png
WATERLINES=0 COAST=0 python3 -I scripts/tarih/harita/colorize.py g30/z14 7.21 2 hi/z14x2_nolines.png
python3 -I scripts/tarih/video/prep.py g30 hi ships_route_lcp.json vdata    # scikit-image gerekir

# Çizim (three.js depodaki node_modules'tan; deneme için sona "0,120,359" gibi kare listesi)
DATA_DIR=vdata SCENE=ucus    node scripts/tarih/video/render.cjs kareler/ucus 360
DATA_DIR=vdata SCENE=bogaz   node scripts/tarih/video/render.cjs kareler/bogaz 240
DATA_DIR=vdata SCENE=gemiler node scripts/tarih/video/render.cjs kareler/gemiler 300
python3 -I scripts/tarih/video/lorichs.py <lorichs-1920-klasörü> kareler/lorichs

node scripts/tarih/encode.mjs kareler/ucus ucus
node scripts/tarih/encode.mjs kareler/bogaz bogaz
node scripts/tarih/encode.mjs kareler/gemiler gemiler
node scripts/tarih/encode.mjs kareler/lorichs lorichs gravur
```

Kodlama: arazi videoları 1080p, iki geçişli VP9 WebM (CRF 31) ve H.264 MP4 (CRF 23, Safari için); gravür 720p,
VP9 CRF 47 + hafif gürültü süzgeci. Sessiz; ilk ve son kare AVIF afiş (`<ad>-0.avif`, `<ad>-1.avif`, 1920 px).
Sayfa videoları `preload="none"` ile yalnız sahneye yaklaşınca yükler; “Hareketi azalt” açıkken video oynamaz,
son kare gösterilir.

## Fon müziği

Kaynak: Commons `File:Husseyni_Saz_Semayissi_.ogg` (Gallica bpt6k1310275k, Public Domain Mark 1.0). Commons'un
MP3 dönüşümünden hazırlandı:

```bash
# E = 188.86 (sondaki boşluk atılır), FO = E - 0.1 - 2.4
ffmpeg -i husseyni.mp3 -af "pan=mono|c0=0.5*c0+0.5*c1,highpass=f=120:poles=2,highpass=f=120:poles=2,\
  adeclick=t=3,afftdn=nr=8:nf=-72,lowpass=f=5500:poles=2,atrim=start=0.1:end=$E,asetpts=PTS-STARTPTS,\
  afade=t=in:d=0.5,afade=t=out:st=$FO:d=2.4,apad=pad_dur=2.2,loudnorm=I=-20:TP=-2:…:linear=true" \
  -ar 48000 final.wav      # loudnorm iki geçişli: önce ölçüm, sonra measured_* değerleriyle
ffmpeg -i final.wav -c:a libopus -b:a 48k -vbr on -application audio -ac 1 public/tarih/ses/huseyni-saz-semaisi.webm
ffmpeg -i final.wav -c:a aac -b:a 64k -ac 1 -movflags +faststart public/tarih/ses/huseyni-saz-semaisi.m4a
```

Sayfada düz `<audio loop>` (`components/tarih/music.ts`): İzle ile yükselerek girer, duraklatınca söner; M tuşu.
