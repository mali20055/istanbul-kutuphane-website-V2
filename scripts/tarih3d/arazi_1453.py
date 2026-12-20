# 1453 sahnesinin arazisi (Faz 1, K-59/K-60): yükselti ızgarası + renk dokusu + 1453 kıyısı.
#
# usage: python3 -I scripts/tarih3d/arazi_1453.py <glo30 çıktı klasörü> public/tarih/geo.json <çıktı klasörü> [önizleme.png]
#   <glo30 çıktı klasörü>: scripts/tarih/harita/glo30.py'nin ürettiği z13_elev.npy (Copernicus GLO-30, K-40)
#
# Çıktılar (<çıktı klasörü>):
#   arazi.png   yükselti, 16 bit R (üst bayt) + G (alt bayt): h = değer / 20 − 100 metre; ızgara MW × MH,
#               köşeden köşeye (ilk ve son örnek kutunun kenarında)
#   renk.webp   arazi rengi (deri rampa + hafif gölgeleme + bostan dokusu), TW × TH, piksel ortaları
#   arazi.json  boyutlar ve kutu (lib/tarih3d/geo.ts ile aynı olmalı; birim test denetler)
#
# 1453 kıyısı: bugünkü kara maskesinden, Sémhur'un Bizans kıyı çizgisinin (geo.json `eskikiyi`, CC BY-SA 4.0)
# deniz yanında kalan dolgular çıkarılır (Yenikapı, Kennedy Caddesi, Eminönü, Karaköy, Kadırga limanı).
# Yöntem: bugünkü kara, eski kıyı çizgisi boyunca kesilir; ana kara kütlesine bağlı olmayan, çizgiye değen
# küçük parçalar dolgudur. Haydarpaşa gibi eski kıyı çizgisinin olmadığı dolgular kalır (bilinen sınır).
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ortak as O

elev_dir, geo_path, out_dir = sys.argv[1], sys.argv[2], sys.argv[3]
preview = sys.argv[4] if len(sys.argv) > 4 else None
os.makedirs(out_dir, exist_ok=True)

Z = np.load(os.path.join(elev_dir, 'z13_elev.npy')).astype(np.float32)  # z13 x 4752–4759, y 3062–3073
N13 = 8192 * 256


def z13_rc(lon, lat):
    X = (lon + 180) / 360 * N13 - 4752 * 256 - 0.5
    Y = (1 - np.arcsinh(np.tan(np.radians(lat))) / np.pi) / 2 * N13 - 3062 * 256 - 0.5
    return Y, X


def sample(lon, lat, order=1):
    r, c = z13_rc(lon, lat)
    return ndi.map_coordinates(Z, [r, c], order=order, mode='nearest').astype(np.float32)


# ---- ızgaralar ----
TW = 2048
TH = round(TW * O.H / O.W)
MW = 519
MH = round(O.H / (O.W / (MW - 1))) + 1
tx = -O.W / 2 + (np.arange(TW) + 0.5) * O.W / TW
tz = -O.H / 2 + (np.arange(TH) + 0.5) * O.H / TH
TX, TZ = np.meshgrid(tx, tz)
TLON, TLAT = O.to_ll(TX, TZ)
E = sample(TLON, TLAT, order=3)  # doku ızgarasında yükselti (~7,6 m)
mpp = O.W / TW
print('doku', TW, TH, f'{mpp:.2f} m/px', 'ızgara', MW, MH, f'{O.W / (MW - 1):.2f} m', 'yükselti', float(E.min()), float(E.max()))

# ---- 1453 kara maskesi ----
modern = ndi.gaussian_filter(E, 0.8) > 0.4
geo = json.load(open(geo_path))
meta = geo['meta']['world']
lines = []
for sub in O.geo_paths(geo['layers']['eskikiyi']['d']):
    pts = []
    for x, y in sub:
        lon, lat = O.geo_world_ll(meta, x, y)
        X, Zm = O.to_xz(lon, lat)
        pts.append(((X + O.W / 2) / O.W * TW, (Zm + O.H / 2) / O.H * TH))
    lines.append(pts)
bar = Image.new('L', (TW, TH), 0)
dr = ImageDraw.Draw(bar)
for pts in lines:
    dr.line(pts, fill=255, width=3)
barrier = np.array(bar) > 0
lab, n = ndi.label(modern & ~barrier)
sizes = ndi.sum(np.ones_like(lab), lab, index=np.arange(1, n + 1))
touch = ndi.binary_dilation(barrier, iterations=2)
fill = np.zeros_like(modern)
A_MAX = 3.0e6 / (mpp * mpp)  # 3 km²'den küçük parça
for i in range(1, n + 1):
    if sizes[i - 1] < A_MAX:
        comp = lab == i
        if (comp & touch).any():
            fill |= comp
land = modern & ~fill
# çizginin kendisi: kara tarafına komşuysa kara
land |= barrier & ndi.binary_dilation(land, iterations=2) & modern
land = ndi.binary_opening(land, iterations=1) | (land & ~ndi.binary_erosion(modern, iterations=3))
print('dolgu çıkarıldı:', f'{fill.sum() * mpp * mpp / 1e6:.2f} km²', 'kara:', f'{land.sum() * mpp * mpp / 1e6:.1f} km²')

# yumuşak kıyı (renk karışımı için) ve kıyıya mesafe
soft = ndi.gaussian_filter(land.astype(np.float32), 1.2)
dist_in = ndi.distance_transform_edt(land) * mpp

# ---- yükselti ızgarası (köşeden köşeye) ----
mx = -O.W / 2 + np.arange(MW) * O.W / (MW - 1)
mz = -O.H / 2 + np.arange(MH) * O.H / (MH - 1)
MX_, MZ_ = np.meshgrid(mx, mz)
# maskeyi ızgaraya taşı: doku pikselinin kesirli konumu
fr = (MZ_ + O.H / 2) / O.H * TH - 0.5
fc = (MX_ + O.W / 2) / O.W * TW - 0.5
softM = ndi.map_coordinates(ndi.gaussian_filter(land.astype(np.float32), 2.0), [fr, fc], order=1, mode='nearest')
distM = ndi.map_coordinates(dist_in, [fr, fc], order=1, mode='nearest')
Em = ndi.map_coordinates(ndi.gaussian_filter(E, 1.5), [fr, fc], order=1, mode='nearest')
# kıyıda yumuşak bir yamaç: deniz −6 m, kara en az 1 m; kıyıdan 60 m içeride gerçek yükselti
t = np.clip(distM / 60.0, 0, 1)
landH = np.maximum(Em, 0) * t + 1.0 * (1 - t) + np.maximum(Em, 0) * 0  # kıyı şeridinde 1 m'ye iner
landH = np.maximum(landH, 1.0)
H = np.where(softM > 0.5, landH, -6.0 + 7.0 * np.clip(softM / 0.5, 0, 1))
q = np.clip(np.round((H + 100) * 20), 0, 65535).astype(np.uint16)
rgb = np.zeros((MH, MW, 3), np.uint8)
rgb[..., 0] = q >> 8
rgb[..., 1] = q & 255
Image.fromarray(rgb, 'RGB').save(os.path.join(out_dir, 'arazi.png'), optimize=True)

# ---- renk dokusu ----
# rampa: bugünkü haritanın deri tonları (colorize.py), ışıklı sahnede görünsün diye bir kademe açık
def ramp(e):
    stops = [(0, (104, 79, 48)), (30, (112, 85, 52)), (70, (122, 94, 58)), (140, (134, 104, 66)), (260, (146, 116, 76)), (450, (156, 126, 84))]
    e = np.clip(e, 0, 450)
    r = np.zeros(e.shape + (3,), np.float32)
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        m = (e >= a) & (e <= b)
        tt = ((e - a) / (b - a))[m][:, None]
        r[m] = np.array(ca) * (1 - tt) + np.array(cb) * tt
    return r

Es = ndi.gaussian_filter(np.maximum(E, 0), 1.0)
col = ramp(Es)
# ince ölçek gölgeleme (ızgaranın göremediği ayrıntı; asıl ışığı sahne verir): yalnız eğrilik + hafif yön
gy, gx = np.gradient(ndi.gaussian_filter(np.maximum(E, 0), 1.3), mpp)
curv = ndi.gaussian_filter(np.maximum(E, 0), 1.0) - ndi.gaussian_filter(np.maximum(E, 0), 6.0)
detail = np.clip(1 + curv * 0.035 - (gx * 0.9 - gy * 0.4) * 0.9, 0.78, 1.2)
col *= detail[..., None]
# bostan ve bağ dokusu (temsilî, Clavijo 1403): kıyıdan biraz içeride, parsel parsel çok hafif zeytin tonu
rng = np.random.default_rng(1453)
cell = 9  # ~70 m'lik parseller
gh, gw = TH // cell + 2, TW // cell + 2
pv = rng.random((gh, gw)).astype(np.float32)
par = np.kron(pv, np.ones((cell, cell), np.float32))[:TH, :TW]
par = ndi.gaussian_filter(par, 0.6)
olive = np.array([96, 92, 56], np.float32)
amt = np.clip((par - 0.45) * 1.4, 0, 0.32) * np.clip((dist_in - 25) / 60, 0, 1)
col = col * (1 - amt[..., None]) + olive * amt[..., None]
sea = np.array([18, 26, 30], np.float32)
img = col * soft[..., None] + sea * (1 - soft[..., None])
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(os.path.join(out_dir, 'renk.webp'), quality=82, method=6)

json.dump({
    'box': {'lon': [O.LON0, O.LON1], 'lat': [O.LAT0, O.LAT1], 'w': round(O.W, 2), 'h': round(O.H, 2)},
    'grid': [MW, MH], 'tex': [TW, TH], 'enc': 'h = (R*256+G)/20 - 100',
    'src': 'Copernicus DEM GLO-30 (K-40); 1453 kıyısı Sémhur eskikiyi (CC BY-SA 4.0)',
}, open(os.path.join(out_dir, 'arazi.json'), 'w'), ensure_ascii=False, indent=1)

if preview:
    pv_img = img.copy()
    pv_img[fill] = pv_img[fill] * 0.4 + np.array([200, 40, 30]) * 0.6
    pv_img[barrier] = [217, 174, 72]
    Image.fromarray(np.clip(pv_img, 0, 255).astype(np.uint8)).resize((TW // 2, TH // 2)).save(preview)
for f in ('arazi.png', 'renk.webp', 'arazi.json'):
    print(f, os.path.getsize(os.path.join(out_dir, f)))
