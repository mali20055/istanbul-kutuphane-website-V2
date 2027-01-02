# Otun dibi: otların arasında görülen kuru sap döküntüsü, kısa sürgün ve toprak (kendi çizimimiz, CC0). Her sap ayrı çizilir; yükseklik sapların
# üst üste gelişinden, köşe gölgesi yükseklikten çıkar. Çıktı: .ara/ph/ist_ot_{kuru,yesil}_{diff,disp,nor_gl}_1k.jpg (zemin.mjs --yer okur). Karo 2,2 m.
#   python scripts/sahneler/ot-doku.py      (bpy ortamı: numpy, scipy, PIL)
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
K = os.path.dirname(os.path.abspath(__file__)); ARA = f'{K}/.ara/ph'; N = 2048; MM = N / 1500.0  # çizim ölçüsü; yerde 2,2 metreye serilir: ince sap gözün seçtiği kalınlığa gelir
lin = lambda c: (np.asarray(c, float) / 255) ** 2.2
def gurultu(r, kat):
    """Döşenebilir yumuşak gürültü 0..1"""
    t = np.zeros((N, N))
    for k, g in kat:
        a = gaussian_filter(r.standard_normal((k * 8, k * 8)), 4, mode='wrap'); a /= a.std(); i = (np.arange(N) * k * 8 / N).astype(int)
        t += g * gaussian_filter(a[np.ix_(i, i)], N / k / 16, mode='wrap')
    return np.clip(.5 + .22 * t / max(sum(g for _, g in kat), 1e-6), 0, 1)
def yap(ad, tohum, kuru, yesil, kucuk):
    r = np.random.default_rng(tohum)
    H = Image.new('F', (N, N), 0); C = [Image.new('F', (N, N), 0) for _ in range(3)]
    yama = np.clip(.5 + 2.1 * (gurultu(r, [(4, 1), (9, .9), (17, .5)]) - .5), 0, 1); tepe = gurultu(r, [(5, 1), (13, .7), (29, .4)])
    # ---- toprak: ufalanmış, küçük çakıllı
    taban = np.asarray(Image.open(f'{ARA}/forest_ground_06_diff_1k.jpg').convert('RGB').resize((N, N), Image.LANCZOS)); tb = lin(taban) * [1.55, 1.42, 1.3]
    tk = np.asarray(Image.open(f'{ARA}/forest_ground_06_disp_1k.jpg').convert('F').resize((N, N), Image.LANCZOS)) / 255
    zemin = 2.2 * tk + 9 * tepe
    hp, cp = ImageDraw.Draw(H), [ImageDraw.Draw(c) for c in C]
    def sap(x, y, a, boy, en, egri, renk, z, uc, ton):
        """Kıvrık, ucu sivrilen sap; ortası ışıklı, kenarı koyu"""
        n = 9; t = np.linspace(0, 1, n); f = a + egri * (t - .5) * 2; dx = np.cumsum(np.cos(f)) * boy / n; dy = np.cumsum(np.sin(f)) * boy / n; px, py = x + dx - dx[n // 2], y + dy - dy[n // 2]
        g = en * .5 * (1 - uc * t ** 2) * np.minimum(1, .55 + 3 * t); nx, ny = -np.sin(f), np.cos(f)
        for ox in (-N, 0, N):
            if px.max() + ox < -4 or px.min() + ox > N + 4: continue
            for oy in (-N, 0, N):
                if py.max() + oy < -4 or py.min() + oy > N + 4: continue
                for s, k, dz in ((1, .66, 0), (.55, 1, en * .32)):
                    p = [(px[i] + ox + nx[i] * g[i] * s, py[i] + oy + ny[i] * g[i] * s) for i in range(n)] + [(px[i] + ox - nx[i] * g[i] * s, py[i] + oy - ny[i] * g[i] * s) for i in range(n - 1, -1, -1)]
                    hp.polygon(p, fill=float(z + dz))
                    for c in range(3): cp[c].polygon(p, fill=float(renk[c] * k * ton))
    SAP = lin([(182, 160, 116), (166, 146, 108), (150, 138, 114), (192, 172, 130), (138, 116, 80), (160, 150, 128)]); CURUK = lin([(98, 76, 50), (112, 90, 60), (84, 66, 46), (120, 104, 78)])
    YES = lin([(92, 104, 46), (108, 118, 56), (78, 92, 42), (124, 126, 66), (136, 130, 72)])
    L = []
    for i in range(kuru):
        q = i / kuru; L.append((q * .8, 'c' if q < .42 else 's'))
    for i in range(yesil): L.append((.3 + .7 * (i + .5) / yesil, 'y'))
    for i in range(kucuk): L.append((r.random() * .95, 'k'))
    # Saplar öbek öbek yatar: yamanın ortasında kalın bir örtü, arasında çıplak ufalanmış toprak
    for q, tur in sorted(L):
        x, y = r.random(2) * N; u = yama[int(y), int(x)]
        if tur == 'y':
            if u < .7 - .4 * r.random(): continue
            boy, en, egri, renk, uc = r.uniform(18, 62), r.uniform(1.7, 3.2), r.normal(0, .5), YES[r.integers(5)], .95
        elif tur == 'k': boy, en, egri, renk, uc = r.uniform(6, 22), r.uniform(1.2, 2.6), r.normal(0, .3), (SAP if r.random() < .6 else CURUK)[r.integers(4)], .2
        else:
            if u > .3 + .5 * r.random() ** 2: continue
            boy, en, egri, renk, uc = r.uniform(35, 165) * (1 if tur == 's' else .8), r.uniform(1.3, 3.3), r.normal(0, .42), (SAP[r.integers(6)] if tur == 's' else CURUK[r.integers(4)]), .5
        sap(x, y, r.random() * 6.283, boy * MM, en * MM, egri, renk, 9 * tepe[int(y), int(x)] + 2.2 + (q * 7 + 9 * max(0, .5 - u) if tur != 'y' else 4 + q * 7), uc, r.uniform(.66, 1.2))
    h = np.asarray(H); m = h > 0; h = np.where(m, h, zemin); c = np.where(m[..., None], np.stack([np.asarray(q) for q in C], -1), tb)
    # ---- sapların arası gölgede kalır
    ao = np.ones((N, N))
    for s, g in ((3, .5), (9, .5), (30, .3)): ao *= np.exp(-g * .5 * np.clip(gaussian_filter(h, s, mode='wrap') - h, 0, 9))
    c = c * (.16 + .84 * ao)[..., None]; c *= (.82 + .36 * gurultu(r, [(6, 1), (19, .6)]))[..., None]
    B = 1024; kc = lambda a: np.asarray(a.reshape(B, 2, B, 2, *a.shape[2:]).mean((1, 3))); c, h = kc(c), kc(h)
    Image.fromarray((np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).save(f'{ARA}/ist_ot_{ad}_diff_1k.jpg', quality=95)
    k = np.clip((h - np.percentile(h, .5)) / (np.percentile(h, 99.5) - np.percentile(h, .5)), 0, 1); Image.fromarray((k * 255).astype(np.uint8)).save(f'{ARA}/ist_ot_{ad}_disp_1k.jpg', quality=95)
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5; z = np.ones_like(h) * 1.5; b = np.sqrt(gx * gx + gy * gy + z * z)
    Image.fromarray(((np.stack([-gx / b, gy / b, z / b], -1) * .5 + .5) * 255).astype(np.uint8)).save(f'{ARA}/ist_ot_{ad}_nor_gl_1k.jpg', quality=95)
yap('kuru', 11, 15000, 3600, 6500)
yap('yesil', 23, 7500, 17000, 3200)
