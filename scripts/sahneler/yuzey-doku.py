# Yakın plan yüzey kabartması (yuzey.ts): iki katman yükseklik, üst üste 512×1024 gri webp. 0: taş (yonulmuş kireç taşının gözenekleri), 1: sıva.
# Kaynak: Poly Haven yükseklik taramaları (CC0). Geniş biçimler süzülür; kalan ince doku duvarın kendi kabartmasını bozmadan döşenir.
#   python scripts/sahneler/yuzey-doku.py      (bpy ortamı: numpy, scipy, PIL)
import os, subprocess
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
K = os.path.dirname(os.path.abspath(__file__)); ARA = f'{K}/.ara/ph'; N = 512
def yuk(ad, g):
    """Taramanın σ=g'den ince kısmı, birim sapmaya getirilmiş."""
    f = f'{ARA}/{ad}_disp_1k.jpg'
    if not os.path.exists(f): subprocess.run(['curl', '-sf', '-A', 'curl/8', '-o', f, f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{ad}/{ad}_disp_1k.jpg'], check=True)
    h = np.asarray(Image.open(f).convert('F').resize((N, N), Image.LANCZOS)) / 255; h = h - gaussian_filter(h, g, mode='wrap'); return h / h.std()
tas = yuk('worn_rock_natural_01', 26) + .45 * yuk('rock_boulder_dry', 16)
siva = .75 * yuk('white_plaster_02', 9) + .8 * np.minimum(yuk('sandstone_cracks', 14), .4)
k = []
for h in (tas, siva): h = (h - h.mean()) / h.std(); k.append(np.clip(.58 + .17 * h, 0, 1))
Image.fromarray((np.concatenate(k) * 255).astype(np.uint8)).save(f'{K}/../../public/tarih/sahne/doku/detay.webp', quality=88, method=6)
