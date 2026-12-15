# Uçuş videolarının (scene.html) veri dosyaları (K-40). Depoda değil; bu betikle bir çalışma klasörüne üretilir.
# usage: python3 -I scripts/tarih/video/prep.py <elev-klasörü> <harita-klasörü> <ships_route.json> <çıkış>
#   elev-klasörü:   glo30.py çıktısı (z13_elev.npy, z14_elev.npy)
#   harita-klasörü: colorize.py çıktıları (COAST_M=20):
#                   z13x2.png, z13x2_nolines.png (WATERLINES=0 COAST=0), z14x2.png, z14x2_nolines.png (ölçek 2)
# Çıktı (her veri kümesi için, z13 ve z14):
#   <ds>_h.f32      yükselti ızgarası (hücre 2: 2×2 ortalama), metre, float32, satır satır
#   <ds>_fade.f32   kenar maskesi (1 içeride, kenara doğru 0; arazi denize gömülür)
#   <ds>_tex.jpg    harita dokusu (sayfadaki haritayla aynı: kıyı ve su çizgileri)
#   <ds>_tex0.jpg   çizgisiz doku (eğik bakışta kullanılır; ince çizgiler titrer)
#   <ds>_coast.json kıyı çizgisi (vektör, sahne km'si), colorize'ın kıyısıyla aynı eşik ve yumuşatma
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage import measure

Image.MAX_IMAGE_PIXELS = None
src, maps, route, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
COAST_M = 20.0
# scene.html DS ile aynı: piksel boyu (km), ızgaranın ortası (z piksel)
DS = {'z13': dict(mpp=14.42, px=0.0144, cw=1024, ch=1536), 'z14': dict(mpp=7.21, px=0.00721, cw=768, ch=640)}
rng = np.random.default_rng(7)

for ds, d in DS.items():
    E = np.load(os.path.join(src, f'{ds}_elev.npy')).astype(np.float32)
    H, W = E.shape
    h = E.reshape(H // 2, 2, W // 2, 2).mean((1, 3))
    h.astype('<f4').tofile(os.path.join(out, f'{ds}_h.f32'))
    # kenar maskesi: kenara uzaklık (z pikseli) + düzgün gürültü, ~200 px'lik şerit
    gh, gw = h.shape
    yy, xx = np.mgrid[0:gh, 0:gw]
    dist = np.minimum(np.minimum(xx, gw - 1 - xx), np.minimum(yy, gh - 1 - yy)) * 2.0
    nz = ndi.gaussian_filter(rng.standard_normal((gh, gw)), 30)
    nz = nz / np.abs(nz).max()
    fade = np.clip((dist + nz * 70 - 40) / 200, 0, 1).astype(np.float32)
    fade.astype('<f4').tofile(os.path.join(out, f'{ds}_fade.f32'))
    # dokular
    for name, f in ((f'{ds}_tex.jpg', f'{ds}x2.png'), (f'{ds}_tex0.jpg', f'{ds}x2_nolines.png')):
        Image.open(os.path.join(maps, f)).convert('RGB').save(os.path.join(out, name), quality=90)
    # kıyı: colorize.py'deki gibi Em = gauss(clip(E, -2, 6), COAST_M) ve soft = 0,5 ⇔ Em = 0,7 m
    Em = ndi.gaussian_filter(np.clip(E, -2, 6), COAST_M / d['mpp'])
    F1 = ndi.zoom(fade, 2, order=1)
    lines = []
    for c in measure.find_contours(Em, 0.7):
        if len(c) < 12:
            continue
        c = measure.approximate_polygon(c, 0.25)
        fr = ndi.map_coordinates(F1, [c[:, 0], c[:, 1]], order=1)
        seg = []
        for (r, cc), f in zip(c, fr):
            if f > 0.985:
                seg.append([round((cc + 0.5 - d['cw']) * d['px'], 5), round((r + 0.5 - d['ch']) * d['px'], 5)])
            else:
                if len(seg) > 3:
                    lines.append(seg)
                seg = []
        if len(seg) > 3:
            lines.append(seg)
    json.dump(lines, open(os.path.join(out, f'{ds}_coast.json'), 'w'))
    print(ds, 'ızgara', h.shape, 'kıyı', len(lines), 'parça', sum(map(len, lines)), 'nokta')

json.dump(json.load(open(route)), open(os.path.join(out, 'route.json'), 'w'))
print('ok', out)
