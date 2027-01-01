# `/tarih` sayfasının varlıkları

Belgesel sayfasının (`app/(app)/tarih`) bütün görsel varlıkları bu klasördeki betiklerle **gerçek veriden**
üretildi. Yapay zekâyla üretilmiş tarihî görüntü yok (CLAUDE.md §4 “Gerçek veri, uydurma yok”, K-37).

| Çıktı | Betik | Kaynak |
|---|---|---|
| `lib/tarih/film.ts` | elle yazıldı | `docs/arastirma/istanbul-tarihi.md` (araştırma, kaynaklar K1–K135) |
| `docs/arastirma/tarih-senaryo.md` | `senaryo.mjs` | `lib/tarih/film.ts` |
| `public/tarih/geo.json` | `geo.py` | Sémhur’un Konstantinopolis haritası (Commons, CC BY-SA), Copernicus GLO-30 yükseltisi (K-40), araştırma §23 |
| `public/tarih/gravur/*.webp` | `gravur/veri.py` | GEM-15, Copernicus GLO-30, ESA WorldCover, Sémhur’dan türeyen dönem kıyıları (K-88) |
| `public/tarih/gravur/kare/*` | `gravur/kareler.mjs` | haritanın kendisinden alınmış hazır kareler |
| `public/tarih/img/*` + `lib/tarih/images.ts` | `images.mjs` | `images.src.json`: Wikimedia Commons dosyaları, künye ve lisanslarıyla |
| `public/tarih/ses/*` | elle (ffmpeg, aşağıda) | Beş parça (K-41): dördü kullanıcının verdiği kayıtlar (kayıt sahibinin izniyle), *Anadolu Kavağı* Turku, CC BY 4.0. K-41'den önce *Hüseynî Saz Semâîsi* (kamu malı taş plak) |
| `public/tarih/ses/anlatim/*`, `lib/tarih/anlatim.json` | `npm run scripts:anlatim -- --uret` (`scripts/tarih/anlatim/`) | Sesli anlatım (K-86): ElevenLabs, Mustafa Silici sesi. Ayrıntı `docs/raporlar/tarih-anlatim-sesi.md` |
| `lib/tarih/siluet.ts` | `siluet.py` | Terrarium yükseltisinden Salacak’tan bakış profili; yapı ölçüleri araştırma §24 (K-40'ta değişmedi) |
| `public/tarih/video/lorichs*` | `video/lorichs.py` → `encode.mjs` | Lorichs 1559 panoraması (Commons, kamu malı) |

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

## Gravür harita (K-88)

Belgeselin ve kapanışın haritası tarayıcıda canlı çizilir (`components/tarih/gravur/`, sahneleme `lib/tarih/gravur.ts`).
Sayfaya görüntü değil, sayı iner: yükselti ve kıyıya uzaklık; altı küçük dosya (`public/tarih/gravur/`, toplam ~3 MB;
kaynak ve lisanslar `LISANS.txt`).

```bash
# Python: numpy, scipy, pillow, rasterio. GLO-30 karoları (N40/N41 × E028/E029):
#   https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N41_00_E028_00_DEM/Copernicus_DSM_COG_10_N41_00_E028_00_DEM.tif
python3 -I scripts/tarih/gravur/veri.py <GEM15_DTM.tif> <GLO-30 klasörü> public/tarih/gravur

# WebGL açılmayan cihazın hazır kareleri (harita ya da kurgu değişince; yerel sunucu açıkken)
node scripts/tarih/gravur/kareler.mjs http://127.0.0.1:3000 yatay
node scripts/tarih/gravur/kareler.mjs http://127.0.0.1:3000 dik
node scripts/tarih/gravur/kareler.mjs http://127.0.0.1:3000 kart      # ana sayfadaki belgesel kartı
```

`harita/glo30.py` 3B maket verisinin (`scripts/tarih3d/`) yükselti girdisini üretir; GLO-30 karolarını `GLO_DIR`'den okur.

## Canlandırma videoları (K-89)

Yapay zekâ ile üretilmiş temsilî videolar. Üretim ücretlidir ve her seferinde kullanıcının bütçe onayı gerekir; istemler
`canlandirma/<kimlik>.txt`. Model Muse Video 2 (fal): Hipodrom ve gemiler `reference-to-video` (referans: sahnelerin hazır
kareleri), Fatih'in şehri `image-to-video` (ilk kare: gravür haritanın 1280 × 720 yazısız görüntüsü, `CANLI.fatih.kadraj`).

Kaynak 720p'dir; yayındakiler fal'da Topaz Starlight Precise 2.5 ile 2 kat büyütülür (saniyesi 0,08 $, bütçe onayı ister), sonra karelere
ayrılır. Ücretsiz ama daha düz sonuç veren yol `netlestir.py` (betiklerin başında gerekenler yazar):

```bash
python3 scripts/tarih/canlandirma/netlestir.py <model> <kaynak.mp4> <kareler>
python3 scripts/tarih/canlandirma/birlestir.py <kaynak.mp4> <harita.png> <kareler> <çıkış>   # yalnız fatih
bash scripts/tarih/canlandirma/hazirla.sh <kareler> <kaynak.mp4> <kimlik> [ses başlangıcı]
```

## Lorichs panoraması (video)

Melchior Lorichs'in 1559 panoramasından dört levhada yavaş kaydırma (Commons taramaları, kamu malı):

```bash
python3 -I scripts/tarih/video/lorichs.py <lorichs-1920-klasörü> kareler/lorichs
node scripts/tarih/encode.mjs kareler/lorichs lorichs gravur
```

720p, VP9 CRF 47 + hafif gürültü süzgeci ve H.264 (Safari). Sessiz; ilk ve son kare AVIF afiş. Yalnız sahneye yaklaşınca
yüklenir; “Hareketi azalt” açıkken son kare durur.

## Fon müziği

K-41: beş parça tek dosyada, ~17 dk 50 sn, döngüde. Sıra: *Kâtibim* (Üsküdar'a Gider İken) → *Anadolu Kavağı* →
*Nihavent Longa* → *Beyoğlu'nda Gezersin* → *Şehnaz Longa*. *Anadolu Kavağı*: Turku, Nomads of the Silk Road,
*Alleys of Istanbul* (2016, Free Music Archive), CC BY 4.0: künyede atıf zorunlu. Diğer dördü kullanıcının verdiği
kayıtlar (kayıt sahibi izin verdi; kullanıcı künyede anılmasını istemedi). Kaynak dosyalar depoda değil.

Her parçanın sonundaki sessizlik kırpıldı, ses düzeyi parça başına sabit kazançla eşitlendi (dördü −8,6/−10,3
LUFS ile aşırı yüksek geliyordu), 4 sn üçgen geçiş, başta 1,5 sn açılış, sonda 3 sn kapanış:

```bash
ffmpeg -i katibim.mp3 -i anadolu_kavagi.ogg -i nihavent_long.mp3 -i beyoglunda_gezersin.mp3 -i sehnaz_longa.mp3 \
  -filter_complex "[0]atrim=0.6:204,asetpts=N/SR/TB,volume=-9.7dB[a0];[1]atrim=0:296,asetpts=N/SR/TB,volume=-6.4dB[a1];\
  [2]atrim=0:129.5,asetpts=N/SR/TB,volume=-11.3dB[a2];[3]atrim=0:214.6,asetpts=N/SR/TB,volume=-11.4dB[a3];\
  [4]atrim=0:242,asetpts=N/SR/TB,volume=-11.4dB[a4];[a0][a1]acrossfade=d=4:c1=tri:c2=tri[x1];\
  [x1][a2]acrossfade=d=4:c1=tri:c2=tri[x2];[x2][a3]acrossfade=d=4:c1=tri:c2=tri[x3];\
  [x3][a4]acrossfade=d=4:c1=tri:c2=tri,afade=t=in:d=1.5,areverse,afade=t=in:d=3,areverse,alimiter=limit=0.89:level=false" \
  -c:a pcm_s16le mix.wav        # sonuç: −20,0 LUFS, tepe −6 dBFS
ffmpeg -i mix.wav -c:a libopus -b:a 48k public/tarih/ses/fon-muzigi.webm                  # 7,3 MB
ffmpeg -i mix.wav -c:a aac -b:a 64k -movflags +faststart public/tarih/ses/fon-muzigi.m4a  # 8,8 MB (Safari)
ffmpeg -i mix.wav -af volume=-14dB -c:a aac -b:a 64k -movflags +faststart public/tarih/ses/fon-muzigi-kisik.m4a  # iPhone, anlatım açıkken (K-86)
```

Sayfada düz `<audio loop>` (`components/tarih/music.ts`): İzle ile yükselerek girer, duraklatınca söner; M tuşu.
