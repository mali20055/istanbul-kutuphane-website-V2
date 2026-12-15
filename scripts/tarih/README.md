# `/tarih` sayfasının varlıkları

Belgesel sayfasının (`app/(app)/tarih`) bütün görsel varlıkları bu klasördeki betiklerle **gerçek veriden**
üretildi. Yapay zekâyla üretilmiş tarihî görüntü yok (CLAUDE.md §4 “Gerçek veri, uydurma yok”, K-37).

| Çıktı | Betik | Kaynak |
|---|---|---|
| `lib/tarih/film.ts` | elle yazıldı | `docs/arastirma/istanbul-tarihi.md` (araştırma, kaynaklar K1–K134) |
| `docs/arastirma/tarih-senaryo.md` | `senaryo.mjs` | `lib/tarih/film.ts` |
| `public/tarih/geo.json` | `geo.py` | Sémhur’un Konstantinopolis haritası (Commons, CC BY-SA), Mapzen Terrarium yükselti karoları, araştırma §23 |
| `public/tarih/harita/*.avif, *.webp` | `harita/mosaic.py` → `harita/colorize.py` → `rasters.py` → sharp | Mapzen Terrarium (AWS Open Data; SRTM, GMTED, ETOPO… kamu malı / açık) |
| `public/tarih/img/*` + `lib/tarih/images.ts` | `images.mjs` | `images.src.json`: Wikimedia Commons dosyaları, künye ve lisanslarıyla |
| `lib/tarih/siluet.ts` | `siluet.py` | Terrarium yükseltisinden Galata’dan bakış profili; yapı ölçüleri araştırma §24 |
| `public/tarih/video/*` | `video/render.cjs` (+ `scene.html`), `video/lorichs.py` → `encode.mjs` | aynı yükselti verisi; Lorichs 1559 panoraması (Commons, kamu malı) |

## Komutlar

```bash
# Senaryo dosyası (film.ts değişince)
node --experimental-strip-types scripts/tarih/senaryo.mjs

# Görseller: Commons'tan indirilen dosyaların klasörü verilir (indirme elle / ayrı betikle)
node scripts/tarih/images.mjs <indirilenler>

# Harita çizgileri
python3 -I scripts/tarih/geo.py --semhur semhur_ll.json --ships ships_route_lcp.json \
  --bridges bridges.json --elev z13_elev.npy --out public/tarih/geo.json

# Silüet
python3 -I scripts/tarih/siluet.py pano.json lib/tarih/siluet.ts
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
