# Gök görüntüsünden açık göğü ayırır: bulut pikselleri çıkarılır, kalan gök güneşe göre yumuşak bir yüzeyle doldurulur. Canlı bulutlar
# (components/tarih/sahne/bulut.ts) bu göğün önüne çizilir; göğün rengi ve ufku böylece pişmiş ışıkla aynı kalır.
#   python acik.py [ad ...]   → public/tarih/sahne/gok/<ad>-acik.bin (float32 en parlak değer, sonra RGBA8: renk √, 96×48, üst yarıküre)
import json, os, sys
import numpy as np
from PIL import Image
K = os.path.dirname(os.path.abspath(__file__)); G = K + '/../../../public/tarih/sahne/gok/'; EN, BOY = 96, 48
B = json.load(open(G + 'gok.json')); AD = sys.argv[1:] or [a for a in B if a not in ('gece', 'sisli')]
def bulanik(a, s, sar):   # ayrık Gauss; sar: yatayda sarar
    r = max(1, int(s * 3)); x = np.arange(-r, r + 1); k = np.exp(-x * x / (2 * s * s)); k /= k.sum()
    a = np.pad(a, [(0, 0), (r, r), (0, 0)], 'wrap' if sar else 'edge'); a = np.stack([np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 1, a[..., c]) for c in range(a.shape[2])], -1); return a
def iki(a, sx, sy): return bulanik(bulanik(a, sx, True).transpose(1, 0, 2), sy, False).transpose(1, 0, 2)
for ad in AD:
    im = Image.open(G + ad + '.webp').convert('RGB'); w, h = im.size
    im = im.crop((0, 0, w, h // 2)).resize((384, 96), Image.BOX); a = (np.asarray(im, np.float32) / 255) ** 2.2 * B[ad]['ust']
    el = (1 - (np.arange(96) + .5) / 96) * 90; az = ((np.arange(384) + .5) / 384 * 360 - B[ad]['gunesAz'] + 180) % 360 - 180
    L = a @ [.2126, .7152, .0722]; doy = a[..., 2] / np.maximum(a[..., 0], 1e-4)          # mavilik
    # Aynı yükseklikte ve güneşe aynı uzaklıkta en mavi kalan dilim açık göktür
    kos = np.cos(np.radians(el))[:, None] * np.cos(np.radians(az))[None] * np.cos(np.radians(B[ad]['gunesYuk'])) + np.sin(np.radians(el))[:, None] * np.sin(np.radians(B[ad]['gunesYuk']))
    acı = np.degrees(np.arccos(np.clip(kos, -1, 1))); ag = np.zeros((96, 384), np.float32)
    for y in range(96):
        y0, y1 = max(0, y - 4), min(96, y + 5)
        for k in range(0, 180, 12):
            m = (acı[y] >= k) & (acı[y] < k + 12)
            if not m.any(): continue
            M = (acı[y0:y1] >= k - 6) & (acı[y0:y1] < k + 18); d = doy[y0:y1][M]
            if d.size < 8: ag[y, m] = .05; continue
            p = np.percentile(d, 82); s = max(p * .09, .03); ag[y, m] = np.exp(-np.maximum(p - doy[y, m], 0) / s)
    ag = np.maximum(ag ** 2, 1e-4)[..., None]
    t = iki(a * ag, 14, 3) / iki(ag, 14, 3); t2 = iki(a * ag, 45, 6) / iki(ag, 45, 6); gu = iki(ag, 14, 3); gu = np.clip(gu / .25, 0, 1); t = t * gu + t2 * (1 - gu)
    bul = np.clip((L - t @ [.2126, .7152, .0722]) / np.maximum(t @ [.2126, .7152, .0722], .05), -1, 4); kap = float((np.abs(bul) > .22)[:80].mean())
    s = np.asarray(t, np.float32); s = s.reshape(BOY, 2, EN, 4, 3).mean((1, 3)); ust = float(s.max()); q = np.sqrt(np.clip(s / ust, 0, 1)) * 255 + .5
    open(G + ad + '-acik.bin', 'wb').write(np.float32(ust).tobytes() + np.dstack([q, np.full((BOY, EN), 255)]).astype(np.uint8).tobytes()); dw = np.cos(np.radians(el)); gr = np.sin(np.radians(el))
    ort = lambda x: [round(float(v), 4) for v in ((x * (dw * gr)[:, None, None]).mean((0, 1)) / (dw * gr).mean())]
    print(ad, dict(ust=round(ust, 3), bulutlu=round(kap, 3), ortalama=ort(a), acik=ort(t)), flush=True)
    if os.environ.get('ONIZLE'): d = np.vstack([a, t]); Image.fromarray((np.clip(d / 2.2, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).resize((960, 480)).save(os.environ['ONIZLE'] + f'/{ad}.png')
