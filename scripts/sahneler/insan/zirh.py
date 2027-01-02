"""Zırhın dokusunu sakinleştirir: pisir.py'den SONRA, lod.mjs'den ÖNCE.  python zirh.py g-muhafiz
Kaynakta zırha pişmiş mavi-beyaz parlama çok kontrastlıdır; sıkıştırma her 4×4 blokta tek ton tuttuğundan yüzeyde kareler görünür.
Metal bölgede renk nötr çeliğe çekilir (sıcak tonlu tunç kalır), açıklığın ince gürültüsü törpülenir, metal ve pürüz maskesi düzleşir.
Özgün görüntü <ad>-*.zirhsiz.png olarak saklanır; yeniden çalıştırmak aynı sonucu verir."""
import os
import shutil
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

from ag import ARA, lab


def labdan(L):
    fy = (L[..., 0] + 16) / 116
    f = np.stack([fy + L[..., 1] / 500, fy, fy - L[..., 2] / 200], -1)
    x = np.where(f > 6 / 29, f**3, (f - 4 / 29) * 3 * (6 / 29) ** 2) * [0.95047, 1, 1.08883]
    v = np.clip(x @ np.array([[3.2404542, -1.5371385, -0.4985314], [-0.969266, 1.8760108, 0.041556], [0.0556434, -0.2040259, 1.0572252]]).T, 0, 1)
    return np.where(v <= 0.0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - 0.055) * 255


def oku(ad, t):
    y = f'{ARA}/doku/{ad}-{t}'
    if not os.path.exists(y + '.zirhsiz.png'):
        shutil.copy(y + '.png', y + '.zirhsiz.png')
    return np.asarray(Image.open(y + '.zirhsiz.png').convert('RGB')).astype(float)


for ad in sys.argv[1:]:
    renk, maske, normal = (oku(ad, t) for t in ('renk', 'maske', 'normal'))
    k = renk.shape[0] // maske.shape[0]
    L = lab(renk)
    # metal: maskenin dediği ya da doygunsuz soğuk gri (maske zırhın yarısını kaçırıyor)
    me = nd.zoom(maske[..., 1], k, order=1) / 255
    soguk = np.clip((6 - np.abs(nd.gaussian_filter(L[..., 1], 3))) / 4, 0, 1) * np.clip((3 - nd.gaussian_filter(L[..., 2], 3)) / 4, 0, 1) * np.clip((nd.gaussian_filter(L[..., 0], 4) - 14) / 8, 0, 1)
    m = nd.gaussian_filter(nd.median_filter((np.maximum(np.clip(me * 2.2, 0, 1), soguk) > 0.5).astype(np.uint8)[::2, ::2], 9).repeat(2, 0).repeat(2, 1).astype(float), 2.5)
    bul = lambda v, s: nd.gaussian_filter(v * m, s) / np.maximum(nd.gaussian_filter(m, s), 1e-3)
    l0, l1 = bul(L[..., 0], 14), bul(L[..., 0], 3)
    tunc = np.clip((bul(L[..., 2], 5) - 7) / 8, 0, 1)  # sıcak ton: tunç
    Y = L.copy()
    Y[..., 0] = np.clip(40 + (l0 - 40) * 0.45, 30, 58) + np.clip(l1 - l0, -16, 16) * 0.55 + np.clip(L[..., 0] - l1, -10, 10) * 0.25
    Y[..., 1] = 0.4 * (1 - tunc) + bul(L[..., 1], 5) * tunc
    Y[..., 2] = 2.2 * (1 - tunc) + bul(L[..., 2], 5) * tunc
    yeni = renk * (1 - m[..., None]) + labdan(Y) * m[..., None]
    mk = m.reshape(maske.shape[0], k, -1, k).mean((1, 3))
    M = maske.copy()
    pr = nd.gaussian_filter(maske[..., 0] * mk, 3) / np.maximum(nd.gaussian_filter(mk, 3), 1e-3)
    M[..., 0] = maske[..., 0] * (1 - mk) + np.clip(pr, 105, 150) * mk
    M[..., 1] = 205 * np.clip(mk * 1.3 - 0.15, 0, 1)
    n = normal / 127.5 - 1
    nb = np.stack([nd.gaussian_filter(n[..., i], 1.2) for i in range(3)], -1)
    nb[..., :2] *= 0.7
    n = n * (1 - mk[..., None]) + nb * mk[..., None]
    n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-6)
    for t, v in (('renk', yeni), ('maske', M), ('normal', (n + 1) * 127.5)):
        Image.fromarray(np.clip(np.round(v), 0, 255).astype(np.uint8)).save(f'{ARA}/doku/{ad}-{t}.png')
    print(ad, 'metal payı', round(float(m.mean()), 3), 'tunç', round(float((tunc * m).sum() / m.sum()), 2))
