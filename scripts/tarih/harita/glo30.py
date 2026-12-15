# Copernicus GLO-30 yükseltisinden dört harita katmanının mozaikleri (Terrarium'un yerine; K-40).
# Kaynak karolar (AWS Open Data, ücretsiz; atıf gerekir):
#   https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N{40,41}_00_E0{28,29}_00_DEM/<aynı ad>.tif
# usage: GLO_DIR=glo/ python3 -I scripts/tarih/harita/glo30.py out_dir
# Çıktı: out_dir/{z11,z13,z14,dar}_elev.npy (metre, float32), colorize.py'nin beklediği ızgaralarda:
#   z11: z11 x 1186–1191, y 764–769 (1536²)     z13: z13 x 4752–4759, y 3062–3073 (2048×3072)
#   z14: z14 x 9507–9512, y 6139–6143 (1536×1280) dar: z14 x 9512–9516, y 6135–6139 (1280²)
# Yöntem: bütün katmanlar tek bir z13 tabanından (z11 kapsamı, 14,4 m) türetilir; böylece üst üste çizilen
# katmanların gölgelemesi tutarlıdır. GLO-30 bir yüzey modeli (DSM): şehirde binalar ~30 m'lik pürüz olarak
# görünür. Düz ve pürüzlü yerler (şehir dokusu) daha çok, sırt ve vadiler az yumuşatılır.
import glob, os, sys
import numpy as np
import tifffile
from scipy import ndimage as ndi

src = os.environ.get('GLO_DIR', 'glo/')
out = sys.argv[1]
os.makedirs(out, exist_ok=True)

# 1) Karoları tek dizide birleştir: A[r, c] merkezi enlem 42 − r/3600, boylam 28 + c/3600 (dikiş yok)
A = np.zeros((7200, 7200), np.float32)
seen = 0
for f in glob.glob(os.path.join(src, '*.tif')):
    with tifffile.TiffFile(f) as t:
        p = t.pages[0]
        a = p.asarray().astype(np.float32)
        lon0, lat0 = p.tags['ModelTiepointTag'].value[3:5]  # sol üst pikselin MERKEZİ (PixelIsPoint)
    r0 = round((42 - lat0) * 3600)
    c0 = round((lon0 - 28) * 3600)
    if a.shape != (3600, 3600) or not (0 <= r0 <= 3600 and 0 <= c0 <= 3600):
        sys.exit(f'beklenmeyen karo: {f} {a.shape} {lon0} {lat0}')
    A[r0:r0 + 3600, c0:c0 + 3600] = a
    seen += 1
if seen != 4:
    sys.exit(f'4 karo gerekli (N40/N41 × E028/E029), bulunan: {seen}')

# 2) z13 Web Mercator tabanı (z11 kapsamı: z13 x 4744–4767, y 3056–3079 → 6144²), piksel merkezlerinde çift doğrusal
n13 = 2 ** 13 * 256
BX, BY = 4744 * 256, 3056 * 256
xs = BX + np.arange(6144) + 0.5
ys = BY + np.arange(6144) + 0.5
lon = xs / n13 * 360 - 180
lat = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * ys / n13))))
cc = (lon - 28) * 3600
rr = (42 - lat) * 3600
R, C = np.meshgrid(rr, cc, indexing='ij')
G = ndi.map_coordinates(A, [R, C], order=1, mode='nearest').astype(np.float32)
del A, R, C
print('taban', G.shape, 'aralık', float(G.min()), float(G.max()))

# 3) Şehir pürüzünü yumuşat (14,4 m'lik pikselde; ayarlar örnek karşılaştırmalarla seçildi)
d = G - ndi.gaussian_filter(G, 2.0)
rough = np.sqrt(ndi.gaussian_filter(d * d, 4.0))
slope = np.hypot(*np.gradient(ndi.gaussian_filter(G, 3.0), 14.4))
w = np.clip((rough - 1.2) / 3.0, 0, 1) * np.clip(1 - (slope - 0.06) / 0.12, 0, 1)
Sa = ndi.gaussian_filter(ndi.median_filter(G, 5), 0.8)
Sb = ndi.gaussian_filter(ndi.median_filter(G, 7), 2.2)
B = Sa * (1 - w) + Sb * w
B = np.where(G <= 0.05, np.minimum(B, 0), B).astype(np.float32)  # deniz (GLO-30'da 0) kara olmasın
del d, rough, slope, w, Sa, Sb


def save(name, a):
    np.save(os.path.join(out, f'{name}_elev.npy'), a.astype(np.float32))
    print(name, a.shape, round(float(a.min()), 1), round(float(a.max()), 1))


# z13: doğrudan kesit
save('z13', B[(3062 - 3056) * 256:(3074 - 3056) * 256, (4752 - 4744) * 256:(4760 - 4744) * 256])
# z11: 4×4 ortalama (z11 pikseli = 4 z13 pikseli)
save('z11', B.reshape(1536, 4, 1536, 4).mean((1, 3)))
# z14 ve dar: z13 tabanından kübik örnekleme (z14 piksel merkezleri)
Bs = ndi.spline_filter(B, order=3).astype(np.float32)


def z14(x0, x1, y0, y1):
    X = x0 * 256 + np.arange((x1 - x0 + 1) * 256) + 0.5
    Y = y0 * 256 + np.arange((y1 - y0 + 1) * 256) + 0.5
    cx = X / 2 - BX - 0.5
    cy = Y / 2 - BY - 0.5
    RR, CC = np.meshgrid(cy, cx, indexing='ij')
    return ndi.map_coordinates(Bs, [RR, CC], order=3, prefilter=False)


save('z14', z14(9507, 9512, 6139, 6143))
save('dar', z14(9512, 9516, 6135, 6139))
