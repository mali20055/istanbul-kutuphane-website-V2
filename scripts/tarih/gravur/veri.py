# /tarih'in altın gravür haritasının verisi (K-88) → public/tarih/gravur/*.webp
# usage: python3 -I scripts/tarih/gravur/veri.py <GEM15_DTM.tif> <GLO-30 karo klasörü> public/tarih/gravur
#   GEM-15 v1.1.0 (Google, CC BY 4.0): iç alanın yükseltisi. GLO-30 (Copernicus DEM; N40/N41 × E028/E029, AWS açık veri):
#   dış alanın yükseltisi. ESA WorldCover 2021 (CC BY 4.0; ağdan okunur): dış alanın kıyısı. İç alanın dönem kıyıları:
#   public/tarih3d/katman/kiyilar.json (CC BY-SA 4.0; Sémhur'dan türev).
# Dosyalar 16 bitlik sayıdır (R yüksek, G düşük bayt): değer = (R·256 + G) / olcek − kayma. Birim metre.
#   yuk: yükselti (20, 0) · k400 / k1470 / k2026: kıyıya işaretli uzaklık, kara artı (4, 3000)
#   dyuk, dk: dış alan (20, 0) ve (1, 6000)
# Koordinatlar lib/tarih3d/geo.ts ile aynı düzlem; kutular components/tarih/gravur/alan.ts'te de yazılı.
import glob, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import rasterio
from rasterio.enums import Resampling
from rasterio.windows import from_bounds

Image.MAX_IMAGE_PIXELS = None
DTM, GLO, OUT = sys.argv[1:4]  # 4. değer "yalniz-dis": iç alanı atlar
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/tarih3d/')
W, D = 15534.38, 13325.4                       # iç alan (28.895–29.08 D, 40.975–41.095 K)
TW, TH = 1536, 1318
DIS = (28.45, 40.80, 29.65, 41.45)             # dış alan (B, G, D, K)
DW, DH = 1536, 1106
WC = '/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N39E027_Map.tif'
os.environ['GDAL_DISABLE_READDIR_ON_OPEN'] = 'EMPTY_DIR'
k = json.load(open(KOK + 'katman/kiyilar.json'))


def yaz(a, ad, olcek, kayma):
    q = np.clip(np.round((a + kayma) * olcek), 0, 65535).astype(np.uint16)
    im = Image.fromarray(np.dstack([(q >> 8).astype('u1'), (q & 255).astype('u1'), np.zeros(q.shape, 'u1')]))
    yol = f'{OUT}/{ad}.webp'
    im.save(yol, lossless=True, quality=100, method=6)
    print(ad, a.shape, round(float(a.min()), 1), round(float(a.max()), 1), os.path.getsize(yol) // 1024, 'KB')


def temiz(a, px_ha, ada, delik):
    """Küçük sahte adacıkları ve su deliklerini kaldırır (hektar eşiği)."""
    for hedef, esik in ((True, ada), (False, delik)):
        l, _ = nd.label(a == hedef)
        al = np.bincount(l.ravel()) * px_ha
        a = a.copy()
        a[np.isin(l, [i for i in np.nonzero(al < esik)[0] if i])] = not hedef
    return a


def halka(n, m, r):
    t = Image.new('1', (n, m))
    ImageDraw.Draw(t).polygon([((x + W / 2) / W * n, (z + D / 2) / D * m) for x, z in r], fill=1)
    return np.array(t)


def maske(yil, n=6144):
    m = round(n * D / W)
    a = np.zeros((m, n), bool)
    for r in k['bugun']:
        if len(r) >= 3:
            a ^= halka(n, m, r)  # çift-tek: iç halkalar deliktir
    for p in k['parcalar']:
        if yil < (1900 if p['karaYili'] is None else p['karaYili']):
            for r in p['halkalar']:
                a &= ~halka(n, m, r)
    return temiz(a, (W / n) ** 2 / 1e4, 4.0, 2.5)


def uzaklik(a, px, sm):
    return nd.gaussian_filter((nd.distance_transform_edt(a) - nd.distance_transform_edt(~a)) * px, sm)


def yumusat(a, sm, es):
    """Basamaklı kıyıyı akıtır; dar sularda (Haliç'in ucu, dereler) özgün değer ağır basar ki kapanmasınlar."""
    w = np.clip(nd.maximum_filter(np.abs(a), size=int(sm * 4) | 1) / es, 0, 1)
    return a * (1 - w) + nd.gaussian_filter(a, sm) * w


def iskelesiz(a):
    """Eski kıyıda modern iskele ve kızaklar olmaz: 80 m'den ince çıkıntı ve girintiler gider."""
    y, x = np.ogrid[-4:5, -4:5]
    d = x * x + y * y <= 17
    m = nd.binary_closing(nd.binary_opening(np.pad(a > 0, 12, mode='edge'), d), d)[12:-12, 12:-12]
    return (nd.distance_transform_edt(m) - nd.distance_transform_edt(~m)) * (W / TW)


def kucult(d, h, w):
    return nd.zoom(nd.gaussian_filter(d, d.shape[1] / w * 0.3), (h / d.shape[0], w / d.shape[1]), order=1)[:h, :w]


def ic_alan():
    S = {}
    for yil in (400, 1470, 2026):
        S[yil] = np.clip(kucult(uzaklik(maske(yil), W / 6144, 5), TH, TW), -3000, 600)
        # kıyı dosyaları sonradan işlenir; yükselti (aşağıda) ham kıyıdan hesaplanır
        yaz(yumusat(S[yil] if yil == 2026 else iskelesiz(S[yil]), 2.4, 60), f'k{yil}', 4, 3000)

    # iç alanın yükseltisi: GEM-15 DTM (UTM 35N, 15 m)
    g = np.array(Image.open(DTM))
    g = np.where(np.isfinite(g), g, 0)
    lo, la = np.meshgrid(np.radians(28.895 + (np.arange(TW) + .5) / TW * .185), np.radians(41.095 - (np.arange(TH) + .5) / TH * .12))
    a, f = 6378137., 1 / 298.257223563
    n = f / (2 - f)
    A = a / (1 + n) * (1 + n * n / 4 + n ** 4 / 64)
    al = [n / 2 - 2 / 3 * n * n + 5 / 16 * n ** 3, 13 / 48 * n * n - 3 / 5 * n ** 3, 61 / 240 * n ** 3]
    e = 2 * math.sqrt(n) / (1 + n)
    t = np.sinh(np.arctanh(np.sin(la)) - e * np.arctanh(e * np.sin(la)))
    L = lo - math.radians(27)
    xi, et = np.arctan2(t, np.cos(L)), np.arctanh(np.sin(L) / np.sqrt(1 + t * t))
    E = 500000 + .9996 * A * (et + sum(al[j] * np.cos(2 * (j + 1) * xi) * np.sinh(2 * (j + 1) * et) for j in range(3)))
    N = .9996 * A * (xi + sum(al[j] * np.sin(2 * (j + 1) * xi) * np.cosh(2 * (j + 1) * et) for j in range(3)))
    h = nd.gaussian_filter(nd.map_coordinates(g, [(4574625 - N) / 15 - .5, (E - 642315) / 15 - .5], order=1, mode='nearest'), 2.2)
    K = np.maximum(S[1470], S[2026] * .999)
    h = nd.gaussian_filter(np.where(K > 0, np.maximum(h, 1) * np.clip(K / 60, 0, 1), 0), 1)
    yaz(h, 'yuk', 20, 0)


if 'yalniz-dis' not in sys.argv:
    ic_alan()

# dış alan
with rasterio.open(WC) as r:
    su = r.read(1, window=from_bounds(*DIS, r.transform), out_shape=(3900, 7200), resampling=Resampling.nearest) == 80
MX, MZ = 111320 * math.cos(math.radians(41.035)), 111045
# piksel metre olarak kare değil: önce kareye yakın ızgaraya (≈14 m × 18,5 m → 18,5 m)
gen = round((DIS[2] - DIS[0]) * MX / ((DIS[3] - DIS[1]) * MZ / 3900))
su = nd.zoom(su.astype(np.float32), (1, gen / 7200), order=1) > .5
px = (DIS[3] - DIS[1]) * MZ / 3900
su = nd.binary_closing(su, iterations=3)  # köprüler suyu bölmesin
# iç sular: yalnız denize bağlı su ile üç doğal göl kalır (20. yüzyılın barajları eski çağ haritasında yok)
l, _ = nd.label(su)
alan = np.bincount(l.ravel())
yer = lambda lon, lat: l[int((DIS[3] - lat) / (DIS[3] - DIS[1]) * 3900), int((lon - DIS[0]) / (DIS[2] - DIS[0]) * gen)]
kal = {yer(29.0, 40.9), yer(29.2, 41.3), yer(28.756, 41.01), yer(28.57, 41.04), yer(28.573, 41.34), yer(29.066, 41.14), yer(28.956, 41.033)} - {0}
print('su parçaları', [(int(i), round(alan[i] * px * px / 1e4)) for i in kal])
kara = temiz(~np.isin(l, list(kal)), px * px / 1e4, 15, 2)
dk = np.clip(kucult(uzaklik(kara, px, 3), DH, DW), -6000, 2000)
yaz(yumusat(dk, 1.3, 300), 'dk', 1, 6000)  # yükselti ham dk'den
top = np.zeros((DH, DW), np.float32)
for f_ in glob.glob(GLO + '/*.tif'):
    with rasterio.open(f_) as r:
        b = r.bounds
        x0, x1 = (np.array([b.left, b.right]) - DIS[0]) / (DIS[2] - DIS[0]) * DW
        y0, y1 = (DIS[3] - np.array([b.top, b.bottom])) / (DIS[3] - DIS[1]) * DH
        i0, i1, j0, j1 = max(0, round(x0)), min(DW, round(x1)), max(0, round(y0)), min(DH, round(y1))
        lon = lambda i: DIS[0] + i / DW * (DIS[2] - DIS[0])
        lat = lambda j: DIS[3] - j / DH * (DIS[3] - DIS[1])
        top[j0:j1, i0:i1] = r.read(1, window=from_bounds(lon(i0), lat(j1), lon(i1), lat(j0), r.transform), out_shape=(j1 - j0, i1 - i0), resampling=Resampling.average)
top = np.where(dk > 0, np.maximum(nd.gaussian_filter(top, 1.1), 1) * np.clip(dk / 90, 0, 1), 0)
yaz(nd.gaussian_filter(top, .7), 'dyuk', 20, 0)
