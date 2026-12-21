# Haydarpaşa dolgusu (Faz 15 ek, K-78): kiyilar.json'a bir kıyı parçası ekler. Gar 1906–08'de denize doldurulan
# zemine kuruldu; sahnenin GLO-30 arazisinde garın güney kanadı ve liman rıhtımının bir şeridi deniz görünüyor. Parça =
# (ESA WorldCover 2021'de kara (sınıf ≠ 80 kalıcı su) ∪ garın izi, payıyla) ∧ sahnenin arazisinde deniz (< 0,8 m),
# gar ve liman kutusunda, karaya bitişik; garın izinde bir hücre genişletilir (çift doğrusal örnekte gar suda kalmasın).
# Kara yılı 1908 (liman 1899–1903, gar 1906–08; arası belirsiz).
#
# usage: python3 -I scripts/tarih3d/haydarpasa.py public/tarih3d/katman/kiyilar.json [önizleme.png]
#   WorldCover penceresini ağdan okur (AWS açık veri, COG). Çalıştırınca: node scripts/tarih3d/surum.mjs.
#
# Lisans: ESA WorldCover 2021 v200, © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021)
# processed by ESA WorldCover consortium, CC BY 4.0. kiyilar.json Sémhur kıyısından türev olduğu için CC BY-SA 4.0
# kalır (BY içerik BY-SA'ya girebilir); meta.kaynak atfı taşır. OSM kullanılmadı (ODbL bu dosyaya karışmasın).
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ortak as O
import kiyi as K

ID = 'haydarpasa'
# Haydarpaşa garı ve limanı: güneyde Kadıköy koyundan, kuzeyde Harem'den önce (onların dolguları ayrılmadı)
LON = (29.008, 29.022)
LAT = (40.9950, 41.0045)
# Garın izi (lib/tarih3d/haller.ts HAYDARPASA ve yapikit.ts haydarpasa): merkez, yön; yerel +z cephe boyunca güneydoğu,
# +x raylara (kuzeydoğu). Kanatlar x −5…75, z −36…37 m; denize bakan cephenin önünde 14 m, öbür yanlarda 6 m pay.
GAR = {'lat': 40.99611, 'lon': 29.01851, 'bearing': 143.4, 'x': (-5 - 14, 75 + 6), 'z': (-36 - 6, 37 + 6)}
WC_URL = '/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N39E027_Map.tif'
WC_SU = 80       # WorldCover: kalıcı su
SAHNE_SU = 0.8   # sahnenin arazisinde bundan alçak deniz (lib/tarih3d: hf.at < 0.8)
EN_KUCUK_HA = 0.1
PARCA = {
    'id': ID, 'ad': 'Haydarpaşa limanı ve garı', 'tur': 'dolgu', 'karaYili': 1908, 'belirsiz': [1899, 1908],
    'kesinlik': 'güçlü tahmin',
    'not': 'Anadolu Demiryolu şirketinin limanı 1899–1903’te, garı 1906–08’de denize doldurulan alana yapıldı. Kıyı '
           'bugünkü hâliyle (ESA WorldCover 2021) çizilir; sonraki genişlemeler ayrılmadı, dalgakıran çizilmedi.',
}
ATIF = ('Haydarpaşa dolgusu: ESA WorldCover 2021 v200 (© ESA WorldCover project 2021 / Contains modified Copernicus '
        'Sentinel data (2021) processed by ESA WorldCover consortium; CC BY 4.0).')


def arazi(path):
    """public/tarih3d/1453/arazi.png → (ızgara, w, h); h = (R·256 + G) / 20 − 100 (lib/tarih3d/geo.ts Heightfield)."""
    a = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32)
    return a[..., 0] * 256 / 20 + a[..., 1] / 20 - 100


def at(hf, x, z):
    """Heightfield.at ile aynı çift doğrusal örnek (kutu dışında kenar)."""
    h_, w_ = hf.shape
    fx = np.clip((x + O.W / 2) / O.W * (w_ - 1), 0, w_ - 1)
    fz = np.clip((z + O.H / 2) / O.H * (h_ - 1), 0, h_ - 1)
    return ndi.map_coordinates(hf, [fz, fx], order=1, mode='nearest')


def worldcover(lon, lat):
    """Noktalardaki WorldCover sınıfı (en yakın piksel). Pencere kutunun biraz dışına taşar."""
    os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
    import rasterio
    from rasterio.windows import from_bounds
    with rasterio.open(WC_URL) as src:
        w = from_bounds(LON[0] - 0.002, LAT[0] - 0.002, LON[1] + 0.002, LAT[1] + 0.002, transform=src.transform)
        w = w.round_offsets().round_lengths()
        a = src.read(1, window=w)
        tf = src.window_transform(w)
    col = np.clip(np.floor((lon - tf.c) / tf.a).astype(int), 0, a.shape[1] - 1)
    row = np.clip(np.floor((lat - tf.f) / tf.e).astype(int), 0, a.shape[0] - 1)
    return a[row, col]


def icinde(x, z, halkalar):
    """Çift-tek kuralı (lib/tarih3d inPolygon gibi), vektörel."""
    ic = np.zeros(x.shape, bool)
    for h in halkalar:
        p = np.asarray(h, dtype=np.float64)
        xi, zi = p[:, 0], p[:, 1]
        xj, zj = np.roll(xi, 1), np.roll(zi, 1)
        for k in range(len(p)):
            c = ((zi[k] > z) != (zj[k] > z)) & (x < (xj[k] - xi[k]) * (z - zi[k]) / (zj[k] - zi[k] + 1e-12) + xi[k])
            ic ^= c
    return ic


def main():
    path = sys.argv[1]
    preview = sys.argv[2] if len(sys.argv) > 2 else None
    data = json.load(open(path))
    # yeniden çalıştırılabilsin: önceki Haydarpaşa parçası ve bugünkü karaya eklenen halkaları çıkar
    eski = [h for p in data['parcalar'] if p['id'] == ID for h in p['halkalar']]
    data['parcalar'] = [p for p in data['parcalar'] if p['id'] != ID]
    data['bugun'] = [h for h in data['bugun'] if h not in eski]
    TW, TH, tx, tz, mpp = K.doku_izgarasi()
    x0, z1 = O.to_xz(LON[0], LAT[0])
    x1, z0 = O.to_xz(LON[1], LAT[1])
    ci = np.nonzero((tx >= x0) & (tx <= x1))[0]
    ri = np.nonzero((tz >= z0) & (tz <= z1))[0]
    X, Z = np.meshgrid(tx[ci], tz[ri])
    lon, lat = O.to_ll(X, Z)
    hf = arazi(os.path.join(os.path.dirname(path), '..', '1453', 'arazi.png'))
    sahne = at(hf, X, Z)
    sinif = worldcover(lon, lat)
    kara_wc = (sinif != WC_SU) & (sinif != 0)
    kara_sahne = sahne >= SAHNE_SU
    # garın izi: yerel eksenlere izdüşüm (dünya x doğu, z güney; yön b için (sin b, −cos b))
    gx, gz = O.to_xz(GAR['lon'], GAR['lat'])
    b = np.radians(GAR['bearing'])
    ez = (np.sin(b), -np.cos(b))
    ex = (np.sin(b - np.pi / 2), -np.cos(b - np.pi / 2))
    lx = (X - gx) * ex[0] + (Z - gz) * ex[1]
    lz = (X - gx) * ez[0] + (Z - gz) * ez[1]
    gar = (lx >= GAR['x'][0]) & (lx <= GAR['x'][1]) & (lz >= GAR['z'][0]) & (lz <= GAR['z'][1])
    m = (kara_wc | gar) & ~kara_sahne
    # başka parçayla çakışmasın (sahnede bir köşe tek parçaya bakar)
    for p in data['parcalar']:
        m &= ~icinde(X, Z, p['halkalar'])
    # karaya bitişik, yeterince büyük olanlar kalsın (dalgakıran karadan ayrı, çizilmez)
    lab, n = ndi.label(m)
    komsu = ndi.binary_dilation(kara_sahne, iterations=1)
    tut = np.zeros_like(m)
    for k in range(1, n + 1):
        b = lab == k
        if b.sum() * mpp * mpp / 1e4 >= EN_KUCUK_HA and (b & komsu).any():
            tut |= b
    tut = ndi.binary_closing(tut, iterations=1) & ~kara_sahne
    # garın izinde bir hücre karaya taşsın: ızgara arası örnekte bile gar suda kalmasın (gar zaten dolguda)
    tut |= ndi.binary_dilation(tut, iterations=1) & gar
    alan = float(tut.sum() * mpp * mpp)
    full = np.zeros((TH, TW), bool)
    full[np.ix_(ri, ci)] = tut
    hl = K.halkalar(full, tx, tz, mpp, eps=3.0)
    parca = {**PARCA, 'alanHa': round(alan / 1e4, 1), 'halkalar': hl}
    data['parcalar'].append(parca)
    data['parcalar'].sort(key=lambda p: (p['tur'] != 'dolgu', p['id']))
    # bugünkü kara: dolgudaki binalar (siloslar, ambarlar) de kurulsun
    data['bugun'].extend(hl)
    if ATIF not in data['meta']['kaynak']:
        data['meta']['kaynak'] += ' ' + ATIF
    data['meta']['sinir'] = data['meta']['sinir'].replace(
        'Haydarpaşa, Kadıköy, Beşiktaş dolguları ayrılmadı.',
        'Haydarpaşa dolgusu ESA WorldCover 2021’den (bugünkü kıyı); Kadıköy ve Beşiktaş dolguları ayrılmadı.')
    json.dump(data, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('haydarpaşa', round(alan / 1e4, 1), 'ha, halka', len(hl), 'nokta', sum(len(h) for h in hl), '→', path, os.path.getsize(path), 'bayt')
    if preview:
        im = np.zeros(tut.shape + (3,), np.uint8)
        im[kara_sahne] = (120, 100, 70)
        im[(kara_wc | gar) & ~kara_sahne] = (60, 60, 140)
        im[tut] = (230, 190, 90)
        Image.fromarray(im).resize((tut.shape[1] * 3, tut.shape[0] * 3), Image.NEAREST).save(preview)


if __name__ == '__main__':
    main()
