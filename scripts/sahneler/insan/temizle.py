"""Giysinin dokusunda yanlış yere düşmüş iç kumaşı temizler: iç entari ve kuşak yalnız önde, kaftanın açıklığında durur; yan, sırt ve kolda
görünen parçaları (kol altında saklanan üretim lekeleri) dış kaftanın kumaşına çevrilir. melez.py bagla'dan SONRA, yayinla'dan ve oturt.py'den ÖNCE çalışır.
python temizle.py g-softa g-sehirli [--aci 60]
RENKTEN'deki giysilerde bölge haritası baştan, dokunun kendi renginden kurulur: koyu kıvrımlar "kemer" ya da "bordür" sayılıp açık tunikte leke olmasın."""
import json
import sys

import scipy.ndimage as nd
from PIL import Image

from ag import *
import boya

ACI = float(sys.argv[sys.argv.index('--aci') + 1]) if '--aci' in sys.argv else 60


def renkten(ad, renk, y, ten, eski):
    """Dokunun renginden bölge (S, S, 3): tunik ve hamal giysisi"""
    r, g, b = (nd.gaussian_filter(renk[..., i], 2.0) + 1 for i in range(3))
    kirmizi = ((r - g) / r > 0.42) & (np.abs(g - b) / r < 0.2)
    mavi = b > r * 1.04
    dis = np.ones(r.shape, bool)
    if ad == 'g-memur':
        kemer = (y > 0.98) & (y < 1.09) & ~mavi
        bacak = (y < 0.28) | ((y < 0.37) & ((r - b) / r > 0.42))
        metal = (y > 1.33) & (y < 1.43) & ((r + g) / 2 > 150) & ((r - b) / r > 0.45)
        return np.stack([dis & ~mavi & ~kirmizi & ~kemer & ~bacak & ~metal, mavi & ~bacak, kirmizi & (y > 0.35) & ~kemer], -1)
    if ad == 'g-esnaf':
        kusak = ((r - b) / r > 0.45) & (y > 0.9) & (y < 1.14)
        lacivert = (b > r * 1.08) & (y > 0.57)
        gomlek = ~lacivert & ~kusak & (r + g + b > 300) & (y > 1.0) & ((r - b) / r > 0.02)
        return np.stack([lacivert, gomlek, kusak], -1)
    if ad == 'g-yurttas':  # turuncu himation, krem tunik
        him = nd.gaussian_filter((r - b) / r, 1.5) > 0.5
        him &= nd.binary_dilation(eski[..., 1] > 0.5, iterations=14)  # kesimdeki bölgeden uzakta kalan kahve leke himation değildir
        return np.stack([~him & (y > 0.2), him & (y > 0.36), dis & False], -1)
    kemer = (y > 0.97) & (y < 1.07)
    sirim = ((r - b) / r > 0.3) & (y > 0.78) & (y < 1.4)
    return np.stack([dis & ~kemer & ~sirim & (y > 0.5), dis & False, dis & False], -1)


RENKTEN = ('g-memur', 'g-hamal', 'g-esnaf', 'g-yurttas')
for ad in [a for a in sys.argv[1:] if a.startswith(('g-', 'o-'))]:
    z = np.load(f'{ARA}/son/{ad}.npz')
    P, U, T, W = (z[k] for k in 'PUTW')
    yol = lambda t: f'{ARA}/doku/{ad}-{t}.ayr.png'
    renk, bolge = (np.asarray(Image.open(yol(t)).convert('RGB')).astype(float) for t in ('renk', 'bolge'))
    S = renk.shape[0]
    no, bar = tara(U, T, S)
    dolu = no >= 0
    if ad in RENKTEN:
        y = np.where(dolu, (bar * P[T][np.maximum(no, 0)][..., 1]).sum(-1), 0)
        ten = z['ten'].astype(bool)[np.maximum(no, 0)] & dolu
        M_ = np.stack([nd.median_filter((k & dolu & ~ten).astype(np.uint8), 7) for k in np.moveaxis(renkten(ad, renk, y, ten, np.stack([nd.zoom(bolge[..., k], S / bolge.shape[0], order=1) for k in range(3)], -1) / 255), -1, 0)], -1).astype(float)
        ic = nd.distance_transform_edt(~dolu, return_distances=False, return_indices=True)
        M_ = nd.gaussian_filter(M_[ic[0], ic[1]], (1.5, 1.5, 0))
        boya.kaydet(boya.kucult(M_, S // bolge.shape[0]) * 255, yol('bolge'))
        lin = boya.dogrusal(renk)
        d = json.load(open(f'{ARA}/son/{ad}.json'))
        d['renk0'] = {k: boya.onalti((lin * M_[..., int(k) - 1:int(k)]).sum((0, 1)) / M_[..., int(k) - 1].sum()) for k in d['renk0']}
        json.dump(d, open(f'{ARA}/son/{ad}.json', 'w'), ensure_ascii=False)
        print(ad, 'renkten', M_.mean((0, 1)).round(3), d['renk0'])
        continue
    bb = np.stack([nd.zoom(bolge[..., k], S / bolge.shape[0], order=1) for k in range(3)], -1) / 255
    govde = np.abs(P[T][..., 0]).mean(1)
    c = P[T].mean(1)
    kol = W[T][:, :, 6:14].sum(2).mean(1)
    bel = (c[:, 1] > 0.9) & (c[:, 1] < 1.15) & (kol < 0.1)
    z0 = (c[bel, 2].min() + c[bel, 2].max()) / 2
    yan = np.abs(np.degrees(np.arctan2(c[:, 0], c[:, 2] - z0))) > ACI
    yasak = (kol > 0.35) | (yan & (c[:, 1] > 0.25))
    yasak &= ~z['ten'].astype(bool)
    k = dolu & yasak[np.maximum(no, 0)] & (bb[..., 1] + bb[..., 2] > 0.2)
    k = nd.binary_dilation(k, iterations=3) & (bb[..., 0] < 0.9)
    dis = dolu & (bb[..., 0] > 0.9)
    lin = boya.dogrusal(renk)
    ort = lin[dis].mean(0)
    g = lin @ [0.2126, 0.7152, 0.0722]
    ince = np.clip(g / np.maximum(nd.gaussian_filter(g, 10), 1e-4), 0.75, 1.3)
    m = nd.gaussian_filter(k.astype(float), 1.2)[..., None]
    yeni = ort * ince[..., None]
    lin = lin * (1 - m) + yeni * m
    srgb = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * np.clip(lin, 0, 1) ** (1 / 2.4) - 0.055) * 255
    bb = bb * (1 - m) + np.array([1.0, 0, 0]) * m
    f = S // bolge.shape[0]
    boya.kaydet(srgb, yol('renk'))
    boya.kaydet(boya.kucult(bb, f) * 255 if f > 1 else bb * 255, yol('bolge'))
    print(ad, 'temizlenen', f'{k.sum() / dolu.sum():.3f}', 'yüz', int((yasak & np.isin(np.arange(len(T)), np.unique(no[k & dolu]))).sum()))
