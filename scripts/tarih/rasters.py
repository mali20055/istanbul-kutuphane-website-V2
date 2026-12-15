# Harita altlıklarının kenarını saydamlaştırır (sayfada iki ölçek dikişsiz üst üste biner).
# usage: python3 -I scripts/tarih/rasters.py z13_dark.png z14_dark.png dar_dark.png outdir [z11_dark.png]
# z11: en alttaki geniş katman (z11 karoları 1186–1191 × 764–769), geniş görünümlerde ekranın kenarını doldurur.
import sys, numpy as np
from PIL import Image
src13, src14, srcdar, out = sys.argv[1:5]
src11 = sys.argv[5] if len(sys.argv) > 5 else None

def feather(path, px, name):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    h, w = im.shape[:2]
    y = np.minimum(np.arange(h), np.arange(h)[::-1])[:, None]
    x = np.minimum(np.arange(w), np.arange(w)[::-1])[None, :]
    t = np.clip(np.minimum(x, y) / px, 0, 1)
    a = (t * t * (3 - 2 * t) * 255).astype(np.uint8)
    rgba = np.dstack([im.astype(np.uint8), a])
    Image.fromarray(rgba, 'RGBA').save(f'{out}/{name}.png')
    print(name, w, h)

feather(src13, 140, 'z13')
feather(src14, 120, 'z14')
feather(srcdar, 160, 'dar')
if src11:
    feather(src11, 220, 'z11')
