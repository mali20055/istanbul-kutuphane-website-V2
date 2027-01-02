# Pişen ışığı temizler (Open Image Denoise), kenarları doldurur, sRGB eğrili WebP olarak yazar.
#   python isik.py <id> <çıktı klasörü>
import json, os, sys
import numpy as np
from PIL import Image
K = os.path.dirname(os.path.abspath(__file__)); D = f'{K}/.ara/{sys.argv[1]}/'; C = sys.argv[2] + '/'
def doldur(a, m, tur=12):
    """Boş dokuları komşularının ortalamasıyla doldur (mip kaymasında koyu dikiş olmasın)."""
    a = a * m[..., None]; m = m.astype(np.float32)
    for _ in range(tur):
        s = np.zeros_like(a); w = np.zeros_like(m)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)): s += np.roll(np.roll(a, dy, 0), dx, 1); w += np.roll(np.roll(m, dy, 0), dx, 1)
        y = (m == 0) & (w > 0); a[y] = s[y] / w[y][:, None]; m[y] = 1
    if (m == 0).any(): a[m == 0] = np.median(a[m > 0], 0)
    return a
def temizle(a):
    import oidn
    from oidn import capi as _  # noqa
    d = oidn.NewDevice(); oidn.CommitDevice(d); f = oidn.NewFilter(d, 'RTLightmap'); a = np.ascontiguousarray(a, np.float32); o = np.zeros_like(a)
    oidn.SetSharedFilterImage(f, 'color', a, oidn.FORMAT_FLOAT3, a.shape[1], a.shape[0]); oidn.SetSharedFilterImage(f, 'output', o, oidn.FORMAT_FLOAT3, a.shape[1], a.shape[0]); oidn.CommitFilter(f); oidn.ExecuteFilter(f)
    e = oidn.GetDeviceError(d); oidn.ReleaseFilter(f); oidn.ReleaseDevice(d)
    if not o.any(): raise RuntimeError(f'OIDN sonuç vermedi {e}')
    return o
egri = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - .055)
def yaz(ad, a, yuz=99.9, kal=90):
    ust = max(float(np.percentile(a, yuz)), 1e-4) * 1.15
    # Tavanı aşan yer rengini koruyarak iner: kanallar ayrı kesilince mumun çevresinde kırmızı doyup yeşil leke kalıyordu
    a = a * np.minimum(1, ust / np.maximum(a.max(-1, keepdims=True), 1e-9)); s = (egri(np.clip(a / ust, 0, 1)) * 255 + .5).astype(np.uint8); Image.fromarray(s).save(C + ad, quality=kal, method=6); return round(ust, 5)
A = np.load(D + 'isik.npy'); m = A[..., 3] > .5; a = doldur(A[..., :3].copy(), m, 16)
try: a = temizle(a)
except Exception as e: sys.exit(f'HATA: ışık temizlenemedi ({e}); yap.sh ile çalıştır (LD_LIBRARY_PATH gerekir)')
r = dict(olcek=yaz('isik.webp', a[::-1]))
B = np.load(D + 'ortam.npy')[..., :3]; n = B.shape[1]; ust, alt = B[:n], B[n:]
def yumusat(x):
    # Duvar içinde kalan noktalar kararır: aydınlık komşudan doldur, sonra 3×3 yumuşat
    L = x.mean(-1); iyi = L > max(np.percentile(L, 60) * .02, 1e-5); x = doldur(x.copy(), iyi, 6); p = np.pad(x, ((1, 1), (1, 1), (0, 0)), 'edge'); return sum(p[1 + i:n + 1 + i, 1 + j:n + 1 + j] * w for i, j, w in [(0, 0, .25), (0, 1, .125), (0, -1, .125), (1, 0, .125), (-1, 0, .125), (1, 1, .0625), (1, -1, .0625), (-1, 1, .0625), (-1, -1, .0625)])
r['ortam'] = yaz('ortam.webp', np.concatenate([yumusat(ust), yumusat(alt)], 0), 99.9, 92)
json.dump(r, open(D + 'isik.json', 'w')); print('ışık', r, {f: os.path.getsize(C + f) // 1024 for f in ('isik.webp', 'ortam.webp')}, 'KB')
