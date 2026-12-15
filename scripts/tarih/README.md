# `/tarih` sayfasının varlıkları

Belgesel sayfasının (`app/(app)/tarih`) bütün görsel varlıkları bu klasördeki betiklerle **gerçek veriden**
üretildi. Yapay zekâyla üretilmiş tarihî görüntü yok (CLAUDE.md §4 “Gerçek veri, uydurma yok”, K-37).

| Çıktı | Betik | Kaynak |
|---|---|---|
| `lib/tarih/film.ts` | elle yazıldı | `docs/arastirma/istanbul-tarihi.md` (araştırma, kaynaklar K1–K134) |
| `docs/arastirma/tarih-senaryo.md` | `senaryo.mjs` | `lib/tarih/film.ts` |
| `public/tarih/geo.json` | `geo.py` | Sémhur’un Konstantinopolis haritası (Commons, CC BY-SA), Mapzen Terrarium yükselti karoları, araştırma §23 |
| `public/tarih/harita/*.avif, *.webp`, `public/tarih/harita/t/` | `harita/mosaic.py` → `harita/colorize.py` → `harita/tiles.py` → `harita/tiles.mjs` | Mapzen Terrarium (AWS Open Data; SRTM, GMTED, ETOPO… kamu malı / açık) |
| `public/tarih/img/*` + `lib/tarih/images.ts` | `images.mjs` | `images.src.json`: Wikimedia Commons dosyaları, künye ve lisanslarıyla |
| `public/tarih/ses/*` | elle (ffmpeg, aşağıda) | *Hüseynî Saz Semâîsi*, Hafız Kemal Bey ve Hayriye Hanım, 20. yy başı taş plak (Gallica → Commons, kamu malı) |
| `lib/tarih/siluet.ts` | `siluet.py` | Terrarium yükseltisinden Galata’dan bakış profili; yapı ölçüleri araştırma §24 |
| `public/tarih/video/*` | `video/render.cjs` (+ `scene.html`), `video/lorichs.py` → `encode.mjs` | aynı yükselti verisi; Lorichs 1559 panoraması (Commons, kamu malı) |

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

## Harita altlıkları ve karoları

Dört yükselti katmanı (dünya birimi = z14 pikseli ≈ 7,2 m; `lib/tarih/timeline.ts`):

| Katman | Karolar (Terrarium) | Dünya kutusu [x, y, en, boy] | Kaynak çözünürlüğü |
|---|---|---|---|
| `z11` | z11, x 1186–1191, y 764–769 | [-4864, -6912, 12288, 12288] | 0,5 px/birim (`colorize` ölçek 4) |
| `z13` | z13, bütün Boğaz | [-768, -3840, 4096, 6144] | 1 px/birim (ölçek 2) |
| `z14` | z14, tarihî yarımada | [0, 0, 1536, 1280] | 4 px/birim (ölçek 4) |
| `dar` | z14, Boğaz'ın en dar yeri | [1280, -1024, 1280, 1280] | 4 px/birim (ölçek 4) |

Sayfa iki kat çizer:

- **Kaba altlıklar** (`RASTERS`, `<katman>-<px>.avif/.webp`, toplam ~150 KB): hemen yüklenir, kenarları saydam,
  en ayrıntılısı üstte. Kamera uçarken ve karolar gelene kadar görünen budur.
- **Ayrıntı karoları** (`TILE_LEVELS`, `t/<düzey>/<sütun>-<satır>.avif`, 1024 px, toplam ~1,5 MB): dört katman her
  düzeyde tek görüntüde birleşik. Yoğunluklar 0,25 · 0,5 · 1 · 2 · 4 px/birim. Sayfa, kameranın hedefi için
  `ölçek × ekran piksel oranı`na yetecek en seyrek düzeyi seçer (`tileLevel`, en çok ~1,35 kat büyütme; zayıf
  cihazda piksel oranı 1,5 ile sınırlı), yalnız ekranda görünen karoları yükler (`mapTiles`), uçuş bitince
  eskileri bırakır. Bir görünümde çözülmüş karo belleği masaüstünde ~120 MB, 2× ekranda ~200 MB'ı geçmez (birim test).

`colorize.py` kıyıyı ve kıyıya yakın gölgelemeyi metre cinsinden yumuşatır (~32 m): Boğaz boyunca Terrarium verisi
daha kaba bir kaynaktan büyütülmüş, yakın görünümde ~100 m'lik basamaklar gösteriyor.

`z11`, geniş görünümlerde (Boğaz, Herodotos) ve geniş ekranlarda ekranın kenarına kadar haritayı doldurur;
kamera (`fitCam`) ekranı bu katmanın içinde tutar.

```bash
# Karolar DEM_DIR'e (ör. dem11/) {z}_{x}_{y}.png adıyla indirilir:
#   https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png
DEM_DIR=dem11/ python3 -I scripts/tarih/harita/mosaic.py 11 1186 1191 764 769 geo11/z11
python3 -I scripts/tarih/harita/colorize.py geo11/z11 57.68 4 hi/z11x4.png
python3 -I scripts/tarih/harita/colorize.py geo/z13 14.42 2 hi/z13x2.png
python3 -I scripts/tarih/harita/colorize.py geo/z14 7.21 4 hi/z14x4.png
python3 -I scripts/tarih/harita/colorize.py geo/dar 7.20 4 hi/darx4.png
# (her biri ~5 GB bellek ister; aynı anda değil, sırayla çalıştırın)
python3 -I scripts/tarih/harita/tiles.py hi/tiles hi/z11x4.png hi/z13x2.png hi/z14x4.png hi/darx4.png
node scripts/tarih/harita/tiles.mjs hi/tiles      # → public/tarih/harita/ (altlıklar) ve public/tarih/harita/t/
```

## Videolar

Üç video three.js ile **gerçek yükselti verisinden** çizildi (başsız Chromium, yazılım WebGL), sonra ffmpeg ile
kodlandı. Kamera yolları `video/scene.html` içindeki `SC` nesnesinde:

| Video | Sahne | Veri |
|---|---|---|
| `ucus` | Karadeniz ağzından Sarayburnu’na uçuş, sonunda yukarıdan tarihî yarımada | z13 yükseltisi (512×768 ızgara, 4 kat seyrek), dikey 3 kat abartı |
| `bogaz` | Marmara’dan Boğaz’ın en dar yerine; son kare haritanın “dar” görünümüyle aynı | z13 |
| `gemiler` | 1453: Boğaz kıyısından Kasımpaşa’ya gemi yolu (en az eğimli güzergâh, şematik) ve Haliç zinciri | z14 yükseltisi (768×640), dikey 2 kat abartı |
| `lorichs` | Melchior Lorichs’in 1559 panoramasından dört levhada yavaş kaydırma | Commons taramaları (kamu malı) |

```bash
cd scripts/tarih/video   # yükselti dosyaları (z13_h512.f32, fade512.f32, z13_tex.jpg, z14_h.f32, fade14.f32,
                         # z14_tex.jpg, three.module.js, three.core.js, route.json) bu klasöre konur; repoda yok
SCENE=ucus node render.cjs kareler/ucus 360 1280 720
SCENE=bogaz node render.cjs kareler/bogaz 240 1280 720
SCENE=gemiler node render.cjs kareler/gemiler 300 1280 720
python3 -I lorichs.py <lorichs-1920-klasörü> kareler/lorichs
cd ../../..
node scripts/tarih/encode.mjs scripts/tarih/video/kareler/ucus ucus
node scripts/tarih/encode.mjs scripts/tarih/video/kareler/lorichs lorichs gravur
```

`*.f32` dosyaları: yükselti mozaiğinin (metre, float32, satır satır) seyreltilmiş ızgarası; `fade*.f32` kıyı ve kenar
yumuşatma maskesi; `*_tex.jpg` `harita/colorize.py` çıktısının küçültülmüşü. Büyük oldukları için repoya konmadı;
yukarıdaki betiklerle yeniden üretilir.

Kodlama: VP9 WebM (CRF 41, gravürde 47 + hafif gürültü süzgeci) ve H.264 MP4 (Safari için), sessiz;
ilk ve son kare AVIF afiş (`<ad>-0.avif`, `<ad>-1.avif`). Sayfa videoları `preload="none"` ile yalnız sahneye
yaklaşınca yükler; “Hareketi azalt” açıkken video oynamaz, son kare gösterilir.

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
