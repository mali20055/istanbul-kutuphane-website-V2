# Harita karoları: dört altlığı (z11, z13, z14, dar) her ayrıntı düzeyinde tek görüntüde birleştirip 1024 px
# karolara böler. Sayfa, kameranın yakınlığına ve ekranın piksel yoğunluğuna göre yalnız görünen karoları yükler
# (lib/tarih/timeline.ts → TILE_LEVELS). Kaynaklar colorize.py'nin ayrıntılı çıktıları:
#   z11: geo11/z11 57.68 4 (0,5 px/birim)   z13: geo/z13 14.42 2 (1 px/birim)
#   z14: geo/z14 7.21 4 (4 px/birim)        dar: geo/dar 7.20 4 (4 px/birim)
# usage: python3 -I scripts/tarih/harita/tiles.py out_dir z11.png z13.png z14.png dar.png
# Çıktı: out_dir/<düzey>/<sütun>-<satır>.png ve out_dir/base/<katman>-<px>.png (hemen yüklenen kaba altlıklar,
# kenarı saydam); sonra tiles.mjs ile AVIF/WebP.
import os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
TILE = 1024
out, p11, p13, p14, pdar = sys.argv[1:6]

# Dünya kutuları timeline.ts RASTERS ile aynı; `feather`: kenarın saydamlaşan şeridi (dünya birimi).
LAYERS = [
    dict(id='z11', px=1024, path=p11, r=(-4864, -6912, 12288, 12288), feather=880),
    dict(id='z13', px=1024, path=p13, r=(-768, -3840, 4096, 6144), feather=280),
    dict(id='z14', px=1536, path=p14, r=(0, 0, 1536, 1280), feather=60),
    dict(id='dar', px=1280, path=pdar, r=(1280, -1024, 1280, 1280), feather=80),
]
# Düzeyler: yoğunluk (px/birim), bölge, bölge kenarının yumuşatması (birim). timeline.ts TILE_LEVELS ile aynı.
LEVELS = [
    (0.25, (-4864, -6912, 12288, 12288), 0),
    (0.5, (-4864, -6912, 12288, 12288), 0),
    (1, (-768, -3840, 4096, 6144), 280),
    (2, (0, -1024, 2560, 2304), 64),
    (4, (0, -1024, 2560, 2304), 64),
]

IMGS = []


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def edge_alpha(r, feather, X, Y):
    """Kutunun kenarına uzaklığa göre 0..1 (yumuşak basamak)."""
    if feather <= 0:
        return np.ones((len(Y), len(X)), np.float32)
    x0, y0, w, h = r
    dx = np.minimum(X - x0, x0 + w - X)[None, :]
    dy = np.minimum(Y - y0, y0 + h - Y)[:, None]
    return smooth(np.minimum(dx, dy) / feather).astype(np.float32)


def tile(job):
    li, c, rr = job
    d, reg, rf = LEVELS[li]
    span = TILE / d
    tx0 = reg[0] + c * span
    ty0 = reg[1] + rr * span
    tx1 = min(tx0 + span, reg[0] + reg[2])
    ty1 = min(ty0 + span, reg[1] + reg[3])
    W, H = round((tx1 - tx0) * d), round((ty1 - ty0) * d)
    acc = np.zeros((H, W, 3), np.float32)  # önceden çarpılmış renk
    acca = np.zeros((H, W), np.float32)
    for L, im in zip(LAYERS, IMGS):
        x0, y0, w, h = L['r']
        ix0, iy0, ix1, iy1 = max(tx0, x0), max(ty0, y0), min(tx1, x0 + w), min(ty1, y0 + h)
        if ix0 >= ix1 or iy0 >= iy1:
            continue
        ds = im.width / w
        box = ((ix0 - x0) * ds, (iy0 - y0) * ds, (ix1 - x0) * ds, (iy1 - y0) * ds)
        pw, ph = round((ix1 - ix0) * d), round((iy1 - iy0) * d)
        res = Image.LANCZOS if ds > d else Image.BICUBIC
        rgb = np.asarray(im.resize((pw, ph), res, box=box), np.float32)
        X = ix0 + (np.arange(pw) + 0.5) / d
        Y = iy0 + (np.arange(ph) + 0.5) / d
        a = edge_alpha(L['r'], L['feather'], X, Y)
        ox, oy = round((ix0 - tx0) * d), round((iy0 - ty0) * d)
        sl = (slice(oy, oy + ph), slice(ox, ox + pw))
        acc[sl] = rgb * a[..., None] + acc[sl] * (1 - a[..., None])
        acca[sl] = a + acca[sl] * (1 - a)
    X = tx0 + (np.arange(W) + 0.5) / d
    Y = ty0 + (np.arange(H) + 0.5) / d
    k = edge_alpha(reg, rf, X, Y)
    acca *= k
    acc *= k[..., None]
    rgb = np.where(acca[..., None] > 1e-4, acc / np.maximum(acca, 1e-4)[..., None], 0)
    rgb = np.clip(rgb + 0.5, 0, 255).astype(np.uint8)
    os.makedirs(f'{out}/{li}', exist_ok=True)
    path = f'{out}/{li}/{c}-{rr}.png'
    if acca.min() >= 254.5 / 255:
        Image.fromarray(rgb, 'RGB').save(path)
    else:
        a8 = np.clip(acca * 255 + 0.5, 0, 255).astype(np.uint8)
        Image.fromarray(np.dstack([rgb, a8]), 'RGBA').save(path)
    return path


def base(L, im):
    """Kaba altlık: katmanın tamamı `px` genişlikte, kenarı saydam; karolar yüklenene kadar görünür."""
    x0, y0, w, h = L['r']
    W = L['px']
    H = round(W * h / w)
    rgb = np.asarray(im.resize((W, H), Image.LANCZOS), np.uint8)
    X = x0 + (np.arange(W) + 0.5) * w / W
    Y = y0 + (np.arange(H) + 0.5) * h / H
    a = np.clip(edge_alpha(L['r'], L['feather'], X, Y) * 255 + 0.5, 0, 255).astype(np.uint8)
    os.makedirs(f'{out}/base', exist_ok=True)
    Image.fromarray(np.dstack([rgb, a]), 'RGBA').save(f"{out}/base/{L['id']}-{W}.png")


def main():
    for L in LAYERS:
        im = Image.open(L['path']).convert('RGB')
        im.load()
        IMGS.append(im)
        base(L, im)
    jobs = []
    for li, (d, reg, _) in enumerate(LEVELS):
        cols = int(np.ceil(reg[2] * d / TILE))
        rows = int(np.ceil(reg[3] * d / TILE))
        print('düzey', li, d, cols, 'x', rows)
        jobs += [(li, c, r) for r in range(rows) for c in range(cols)]
    with Pool(os.cpu_count()) as pool:
        for i, p in enumerate(pool.imap_unordered(tile, jobs)):
            if i % 20 == 0:
                print(i, '/', len(jobs), p)
    print('ok', len(jobs))


if __name__ == '__main__':
    main()
