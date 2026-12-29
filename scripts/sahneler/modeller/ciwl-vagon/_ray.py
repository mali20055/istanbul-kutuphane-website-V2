"""Ray araçlarının ortak parçaları (vagon ve lokomotif): yatık eksen, teker, tampon, boji, yazı dokusu. Ölçü metre; z=0 ray üstü."""
import math
from contextlib import contextmanager
from math import cos, sin, pi, radians
import numpy as np
from mathutils import Matrix
from PIL import Image, ImageDraw, ImageFont
from ist3d.model import *
from ist3d import dokular as DK
from ist3d.dokular import tanim, rgb, noise, ss, _uv, N as PX

# Ortak palet: nötr küçük dokular, renk çarpanla gelir (sahnede tek doku iner)
def boya(c, rough=.5): return ('demir-boyali', dict(renk='#ECEAE6', leke='#D9D0C6', px=512, rough=rough, carpan=c))
def demir(c, rough=.5): return ('demir', dict(renk='#E4E0DA', leke='#CDBFB2', px=512, rough=rough, carpan=c))
def kumas(c, rough=.9, **k): return ('bez', dict(renk='#EFE9DC', px=512, rough=rough, carpan=c, **k))
def odun(c, rough=.9): return ('ahsap', dict(renk='#CDB79E', px=512, rough=rough, carpan=c))
PIRINC = ('yaldiz', dict(renk='#CDA04C', px=512, rough=.33)); LAMBA = ('mermer-beyaz', dict(renk='#FFF1CE', px=256, rough=.3))

@contextmanager
def yatir(m, x, y, z, ek='y'):
    """Yerel Z eksenini +Y'ye (teker) ya da +X'e (kazan) yatırır; torna böyle kullanılır."""
    o = m._mat; m._mat = o @ Matrix.Translation((x, y, z)) @ (Matrix.Rotation(-pi / 2, 4, 'X') if ek == 'y' else Matrix.Rotation(pi / 2, 4, 'Y'))
    try: yield m
    finally: m._mat = o

def teker(m, x, y, r, parmak=0, lastik='celik', govde='alt', n=28, krank=None, denge=None):
    """Demiryolu tekeri, flanş rayın iç yanında. y işareti dış yönü verir."""
    q = 1 if y > 0 else -1; w = .062
    with yatir(m, x, y, r):
        k = m.lod; f = -1 if q > 0 else 1
        fl = [(r, -w), (r, w)]
        if k == 0: fl = [(r + .028, -w - .02), (r + .028, -w), (r, -w + .012), (r, w)] if f < 0 else [(r, -w), (r, w - .012), (r + .028, w), (r + .028, w + .02)]
        a, b = fl[0][1], fl[-1][1]; ri = r - .075
        if parmak and k < 2:
            m.torna([(ri, a)] + fl + [(ri, b), (ri, a)], n, lastik, sade=.004)
            rj = ri - .05; m.torna([(rj, -.035), (ri, -.035), (ri, .035), (rj, .035), (rj, -.035)], n, govde, sade=.004); m.torna([(0, -.10), (.13, -.10), (.13, .10), (0, .10)], 12, govde, sade=.004)
            for i in range(parmak if k == 0 else parmak // 2):
                t = 2 * pi * i / (parmak if k == 0 else parmak // 2); c, s = cos(t), sin(t); u = (-s * .024, c * .024)
                p = [(.11 * c + u[0], .11 * s + u[1]), (.11 * c - u[0], .11 * s - u[1]), ((rj + .01) * c - u[0], (rj + .01) * s - u[1]), ((rj + .01) * c + u[0], (rj + .01) * s + u[1])]
                m.poly([(*v, .026) for v in p][::-1], govde); m.poly([(*v, -.026) for v in p], govde)
                if k == 0:
                    for i0, i1 in ((0, 3), (2, 1)): m.poly([(*p[i0], -.026), (*p[i1], -.026), (*p[i1], .026), (*p[i0], .026)], govde)
            if denge is not None:      # denge ağırlığı: hilal yerine jant boyunca dolgu
                for i in range(6):
                    t0, t1 = denge + (i - 3) * .17, denge + (i - 2) * .17; rk = rj * .74; P = [(rk * cos(t0), rk * sin(t0)), (rj * 1.02 * cos(t0), rj * 1.02 * sin(t0)), (rj * 1.02 * cos(t1), rj * 1.02 * sin(t1)), (rk * cos(t1), rk * sin(t1))]
                    m.poly([(*v, .03) for v in P], govde); m.poly([(*v, -.03) for v in P[::-1]], govde)
        else:
            m.torna([(0, a), (ri, a)] + fl + [(ri, b), (0, b)] if k else [(0, -.09), (.12, -.09), (.12, -.035), (ri * .9, -.02), (ri, a)] + fl + [(ri, b), (ri * .9, .02), (.12, .035), (.12, .09), (0, .09)], n, lastik if k > 1 else govde, sade=.004)
            if k < 2: m.torna([(r + .001, -w + .012), (r + .001, w)] if f < 0 else [(r + .001, -w), (r + .001, w - .012)], n, lastik, sade=.004); [m.torna(p, n, lastik, sade=.004) for p in ([(ri, a - .001), (r, a - .001)], [(r, b + .001), (ri, b + .001)])]

def dingil(m, x, r, **k):
    for y in (.78, -.78): teker(m, x, y, r, **k)
    if m.lod < 2:
        with yatir(m, x, -.75, r): m.torna([(.07, 0), (.07, 1.5)], 8, 'alt', sade=.004)

def tampon(m, x, z=1.02, kan='alt', bas='celik', ayna=False):
    """Tampon çifti ve cer kancası; x: tampon tahtası yüzü, -X'e bakar (ayna: +X)."""
    with m.at(x, 0, 0, 180 if ayna else 0):
        for y in (.875, -.875):
            with yatir(m, 0, y, z, 'x'): m.torna([(0, -.52), (.13, -.515), (.185, -.49), (.185, -.47), (.045, -.455), (.045, -.30), (.085, -.30), (.095, -.04), (.15, -.035), (.15, 0)], 14 if m.lod == 0 else 8, kan, sade=.01)
            if m.lod == 0:
                with yatir(m, 0, y, z, 'x'): m.torna([(0, -.522), (.12, -.518)], 14, bas)
        if m.lod == 0:
            m.boru([(0, 0, z), (-.16, 0, z), (-.22, 0, z + .05), (-.19, 0, z + .10)], .028, bas, n=5)
            for s in (-1, 1): m.boru([(-.17, .05 * s, z), (-.24, .055 * s, z - .20), (-.25, .05 * s, z - .42)], .016, bas, n=4)
            m.boru([(-.25, -.09, z - .40), (-.25, .09, z - .40)], .022, bas, n=5); m.boru([(-.02, .45, z - .08), (-.12, .45, z - .20), (-.10, .45, z - .50), (-.03, .45, z - .58)], .022, kan, n=5)

def boji(m, x, aks=2.5, r=.48, mat='alt'):
    for s in (-1, 1): dingil(m, x + s * aks / 2, r)
    if m.lod == 2: return m.box(x - aks / 2 - .3, -1.0, .35, x + aks / 2 + .3, 1.0, .75, mat)
    for y in (-1.0, 1.0):
        Y0, Y1 = sorted((y, y - .05 * (1 if y > 0 else -1)))
        m.prizma_y = None
        P = [(x - aks / 2 - .36, .62), (x - aks / 2 - .30, .52), (x - .7, .42), (x - .45, .26), (x + .45, .26), (x + .7, .42), (x + aks / 2 + .30, .52), (x + aks / 2 + .36, .62), (x + aks / 2 + .30, .74), (x - aks / 2 - .30, .74)]
        m.fill([(a, Y0, b) for a, b in P], mat); m.fill([(a, Y1, b) for a, b in P[::-1]], mat)
        for a, b in zip(P, P[1:] + P[:1]): m.poly([(a[0], Y0, a[1]), (a[0], Y1, a[1]), (b[0], Y1, b[1]), (b[0], Y0, b[1])], mat)
        d = 1 if y > 0 else -1; ye = y + .07 * d
        for s in (-1, 1):
            ax = x + s * aks / 2; m.kutu(ax, ye, r - .13, .24, .16, .26, mat); m.kutu(ax, ye + .085 * d, r - .07, .13, .03, .13, 'celik')
        if m.lod == 0:         # yaprak yaylar
            for k in range(4):
                L = .50 - k * .10; z = .40 - k * .025; m.boru([(x - L, ye, z + .06 * (L / .5) ** 2), (x - L / 2, ye, z + .015 * (L / .5) ** 2), (x, ye, z), (x + L / 2, ye, z + .015 * (L / .5) ** 2), (x + L, ye, z + .06 * (L / .5) ** 2)], .016, mat, n=4)
            m.kutu(x, ye, .27, .10, .10, .18, mat)
    m.box(x - .18, -.95, .45, x + .18, .95, .80, mat, alt=True)

# ---------------------------------------------------------------- yazı şeritleri: 8 satır, satır 4,7 m x 0,27 m (kısa yazı ortada)
SATIR = ['COMPAGNIE INTERNATIONALE DES', 'WAGONS-LITS ET DES GRANDS', 'EXPRESS EUROPÉENS', 'WAGON-RESTAURANT', 'WAGON-LITS', 'FOURGON', 'COMPAGNIE INTERNATIONALE', 'DES WAGONS-LITS']
SB, SH = 4.7, .27
def ciwl_yazi(renk='#6E3E20', altin='#E0BC62', **k):
    f = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf', 210); H = 256; W = int(H * SB / SH); A = []
    for s in SATIR:
        im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); g = [d.textlength(c, font=f) for c in s]; bos = min(70, (W * .93 - sum(g)) / max(1, len(s) - 1)); tw = sum(g) + bos * (len(s) - 1); kk = 1.
        x = (W - tw) / 2
        for c, w in zip(s, g): d.text((x, H * .5), c, font=f, fill=255, anchor='lm'); x += w + bos
        A.append(np.asarray(im.resize((PX, PX // 8), Image.LANCZOS), float) / 255)
    a = np.concatenate(A); x, y = _uv(); c = rgb(renk) * (1 + noise(31, 1.7, 3, 300, aniso=(5, .12)) * .05)[..., None]
    e = np.abs((y * 8) % 1 - .5) * 2; cz = ss(e, .84, .87) * (1 - ss(e, .90, .93)); g = np.maximum(a, cz)[..., None]; go = np.roll(a, (3, 2), (0, 1))[..., None]
    c = c * (1 - go * .55); return c * (1 - g) + rgb(altin) * g, a * .003
tanim('ciwl-yazi', ciwl_yazi, None, rough=.34)
def serit(m, f, u0, satir, z0=0., yari=False, mat='yazi'):
    """f(u, v) duvar yüzü; satır şeridi. yari: ortadaki 2,35 m."""
    w = SB / 2 if yari else SB; a, b = (.25, .75) if yari else (0, 1); v0, v1 = 1 - (satir + 1) / 8, 1 - satir / 8; e = .004
    m.poly([f(u0, z0), f(u0 + w, z0), f(u0 + w, z0 + SH), f(u0, z0 + SH)], mat, [(a, v0 + e), (b, v0 + e), (b, v1 - e), (a, v1 - e)])
