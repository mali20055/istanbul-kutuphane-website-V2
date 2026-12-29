"""Khora (Kariye) kilisesinin içi, ~1320: iç narteks (dört göz, iki dilimli kubbe), dış narteksin güney yarısı ve parekklesion. Bütün kabuk parçaları aynı sıfırı paylaşır
(0, 0, 0) = iç narteksin naos kapısı önü; x doğu, Y kuzey (sahnede −z). KULLANIM: hepsi x 0, y 0, z 0, r 0, modul false, lod 'yakin':
  'ic-alt' (mermer kaplama, kapılar, korniş, döşeme) · 'guney' (İsa'nın soyağacı kubbesi, Deesis) · 'orta-1' (naos kapısının üstünde Metokhites mozaiği, tonoz) · 'orta-2' · 'kuzey' (Meryem kubbesi) · 'dis' (dış narteks) · 'parek' (parekklesion)
  'iskele-1' (naos kapısı önü, tabla 2,92) · 'iskele-2' (kuzey göz, tabla 5,0) · 'iskele-3' (güney göz batı yarısı, tabla 5,55) · 'iskele-4' (parekklesion apsisi, tabla 2,6) · 'iskele-5' (dış narteks, tabla 2,3)
Eşya (sıfırı tabanda, önü +Z): 'tezgah' (tesera tepsileri) 'harc' 'boya' 'levhalar' 'sepet-altin' 'sepet-mavi' 'maket' 'kandil' 'sehpa'; 'skiadion' aksesuar (baş).
Ölçü: iç narteks ~4,3 × 19 m, kubbeler 3,74 ve 3,40 m; kit/govdeler/kariye.py (van Millingen planı), Underwood 1966, Ousterhout 1987. Dokular: resimler.py (kaynak ve lisanslar orada)."""
import sys
from pathlib import Path
sys.dont_write_bytecode = True; K = Path(__file__).resolve().parent; sys.path[:0] = [str(K), str(K.parent / 'ayasofya-ic')]
from coklu import uret
from ist3d.model import *
from ist3d import dokular as D
import dokular_ic as AI
import numpy as np
from math import acos, degrees
def foto(w=1, h=1, dosya='', surum=0, seed=3):
    from PIL import Image
    c = np.asarray(Image.open(K / 'doku' / f'{dosya}.png').convert('RGB').resize((D.N, D.N), Image.LANCZOS), float) / 255; n = D.noise(seed, 1.1, 60, 420); g = c.mean(-1); return c * (1 + n * .03)[..., None], n * .0006 + g * .0012
def tesera(w=.5, h=.5, renk=('#C9973A', '#E9CC86', '#8C6428'), n=46, seed=3):
    """Tepside karışık duran küçük küp taşlar."""
    yy, xx = np.indices((D.N, D.N)) / D.N; r = np.random.default_rng(seed); j = r.random((n, n, 6)); u, v = xx * n, yy * n; i, k = u.astype(int) % n, v.astype(int) % n; q = j[k, i]; a = (q[..., 0] - .5) * 1.5; fu, fv = u % 1 - .5 + (q[..., 1] - .5) * .2, v % 1 - .5 + (q[..., 2] - .5) * .2; X, Y = fu * np.cos(a) + fv * np.sin(a), -fu * np.sin(a) + fv * np.cos(a); d = np.maximum(abs(X), abs(Y))
    P = np.array([D.rgb(x) for x in renk]); c = P[(q[..., 3] * len(renk)).astype(int) % len(renk)] * (.8 + .4 * q[..., 4])[..., None]; m = D.ss(d, .44, .36); c = c * m[..., None] + D.rgb(renk[-1]) * .22 * (1 - m)[..., None]; return c, m * .004 + (X * (q[..., 5] - .5)) * .004
def zemin(w, h, seed=61):
    """Mermer döşeme; üstünde kireç sıçraması ve toz."""
    c, H = AI.doseme(w, h, (1.5, .9), '#ABA69A', '#66707A', seed); n = D.noise(seed + 2, 2.4, 1, 14); s = D.noise(seed + 3, 1.3, 14, 160); t = (D.ss(n, .2, 1.8) * .5 + D.ss(s, 1.9, 2.3) * .7)[..., None].clip(0, .8); return c * (1 - t) + D.rgb('#CFC4AC') * t, H
for a, s in (('foto', None),): D.tanim('ky-foto', foto, None, rough=.5, metal_=.12, nguc=1.); D.tanim('ky-fresk', foto, None, rough=.9)
D.tanim('ky-alt', AI.kaplama, (3.6, 1.53), rough=.4); D.tanim('ky-ust', AI.kaplama, (3.6, .99), rough=.4)
D.tanim('ky-pencereli', foto, (4., 2.7), rough=.55, metal_=.08); D.tanim('ky-aziz', foto, None, rough=.9); D.tanim('ky-tesera', tesera, (.5, .5), rough=.35); D.tanim('ky-zemin', zemin, (6, 6), rough=.55)
S = lambda ad: int((K / 'doku' / f'{ad}.png').stat().st_mtime) if (K / 'doku' / f'{ad}.png').exists() else 0
F = lambda ad, tur='ky-foto': (tur, dict(dosya=ad, surum=S(ad)))
GRI = (('#D8D3C6', '#87898A'), ('#CDBE9E', '#8E744E')); MAT = {k: F(k) for k in ('g-kubbe', 'g-pand', 'k-kubbe', 'o1-tonoz', 'o2-tonoz', 'o1-dogu', 'o2-dogu', 'o2-bati', 'g-dogu', 'd-dogu', 'd-isa', 'serit')}
MAT.update({'d-bati': F('d-bati', 'ky-pencereli'), 'p-kubbe': F('p-kubbe', 'ky-fresk'), 'p-apsis': F('p-apsis', 'ky-fresk'), 'p-yakup': F('p-yakup', 'ky-fresk'), 'aziz': F('aziz', 'ky-aziz'), 'aziz-2': F('aziz-2', 'ky-aziz'),
    'altin': ('ai-altin', dict(renk='#B98A34')), 'kap-alt': ('ky-alt', dict(en=.9, boy=1.53, renkler=GRI, cerceve='#5B6A58', cw=.05, guc=.8, iri=True, seed=71)), 'kap-ust': ('ky-ust', dict(en=.9, boy=.99, renkler=(('#B79A8C', '#6E4448'), ('#D8D3C6', '#7F868C')), cerceve='#4F5F50', cw=.05, guc=.75, iri=True, seed=91)),
    'gri': ('mermer', dict(renk='#CFC9BB')), 'yesil': ('ai-bres', {}), 'porfir': ('porfir', dict(renk='#5A2E34')), 'silme': ('mermer-beyaz', dict(renk='#D8D0BE', rough=.5)), 'oyma': ('ai-ajur', dict(hucre=.22, zemin='#8A7A62')), 'zemin': ('ky-zemin', {}),
    'tugla': ('tugla-bizans', dict(tugla='#96624C', harc='#BBA98C')), 'siva': ('siva', dict(renk='#CDBF9F', leke=.09)), 'siva-ak': ('siva', dict(renk='#CFC2A6', leke=.07, seed=8)), 'tunc': ('tunc', dict(renk='#A07E4C')), 'ahsap': ('ahsap-gri', dict(renk='#A98E66')), 'kapi': ('ahsap', dict(renk='#7E6044')), 'kalas': ('ahsap-gri', dict(renk='#B59C74')), 'orgu': ('hasir', dict(renk='#A98A54')), 'ip': ('bez', dict(renk='#A58C5C')), 'demir': ('demir', {}), 'kirec': ('siva', dict(renk='#E2DACA', leke=.04, seed=5)),
    'tes-altin': ('ky-tesera', {}), 'tes-mavi': ('ky-tesera', dict(renk=('#22406E', '#3E6A9A', '#16284A', '#7F9DB8'), seed=5)), 'tes-kir': ('ky-tesera', dict(renk=('#8E2E2A', '#B8685A', '#5E1B1C', '#D9A08A'), seed=7)), 'tes-ak': ('ky-tesera', dict(renk=('#E6DEC8', '#CFC4A8', '#F2ECDC', '#A8A08C'), seed=9)), 'tes-yesil': ('ky-tesera', dict(renk=('#3F6B4A', '#6E8E58', '#26402C', '#A3B07A'), seed=11)),
    'sk-ak': ('bez', dict(renk='#DACCAA')), 'sk-kir': ('bez', dict(renk='#7A2024')), 'sk-altin': ('yaldiz', {}), 'kursuni': ('kursun', {}), 'seramik': ('siva', dict(renk='#A8663F', leke=.05))})
A = 2.15; ZB, ZK, ZL = 4.5, 3.58, 3.80
def b(kur):
    def k(m): m.over = MAT; m.izgara = 0; kur(m)
    return k
# ---------------------------------------------------------------- üst örtü
def cevre_n(a, b, n):
    P = []
    for (x0, y0), (x1, y1) in (((a, -b), (a, b)), ((a, b), (-a, b)), ((-a, b), (-a, -b)), ((-a, -b), (a, -b))): P += [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n)]
    return P
def ortu(m, y0, y1, a, mat, k, zc=1.9, R=0., n=14, nt=9, duzuv=None):
    """Yelken tonoz (R=0) ya da kubbe altındaki pandantifler: köşelerden geçen küre. Doku, yerden çekilmiş tavan fotoğrafı olarak izdüşürülür."""
    cy, bb = (y0 + y1) / 2, (y1 - y0) / 2; Rs = a * a + bb * bb; B = cevre_n(a, bb, m.seg(n, 6)); nt = m.seg(nt, 4); kx, ky = k if isinstance(k, tuple) else (k, k)
    def P(i, j):
        x, y = B[i % len(B)]; r = hypot(x, y); q = (r + (R - r) * j / nt) / r; x, y = x * q, y * q; z = ZB + sqrt(max(0, Rs - x * x - y * y)); return (x, cy + y, z), (duzuv(x, y, z) if duzuv else (.5 - kx * y / (z - zc), .5 - ky * x / (z - zc)))
    for i in range(len(B)):
        for j in range(nt):
            q = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)]; q = q[:2] + q[3:] if R == 0 and j == nt - 1 else q; m.poly([p for p, _ in q], mat, [u for _, u in q])
    return ZB + sqrt(Rs - R * R) if R else ZB + sqrt(Rs)
def kubbe(m, cy, R, zr, n, pen, mat, k, zc=1.9, faz=.5, hd=1.55, ht=1.85, nc=96):
    """Dilimli kubbe. pen: pencere açıları (fotoğraf açısı: 0 güney, 90 batı, 270 doğu = naos, kapalı)."""
    nc = {0: nc, 1: 48, 2: 24}[m.lod]; kx, ky = k if isinstance(k, tuple) else (k, k); zs = [zr + .02, zr + .16, zr + 1.28, zr + hd]; nr = m.seg(9, 4); prof = [(1., z) for z in zs] + [(cos(pi / 2 * i / nr), zr + hd + ht * sin(pi / 2 * i / nr)) for i in range(1, nr + 1)]
    def P(i, j):
        o, z = prof[j]; al = TAU * i / nc; r = R * o * (1 - (.055 if m.lod == 0 else 0) * abs(cos(n / 2 * al + pi * faz)) ** 5); return (-r * sin(al), cy - r * cos(al), z)
    uv = lambda p: (.5 - kx * (p[1] - cy) / (p[2] - zc), .5 - ky * p[0] / (p[2] - zc)); hw = max(1, round(nc / 48)); ac = {(round(a / 360 * nc) + d) % nc for a in pen for d in range(-hw, hw)} if m.lod == 0 else set()
    for j in range(len(prof) - 1):
        for i in range(nc):
            if j == 1 and i in ac: continue
            q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; q = q[:3] if j == len(prof) - 2 else q; m.poly(q, mat, [uv(p) for p in q])
    if m.lod: return
    D_ = lambda i, z, o: ((-(R + o) * sin(TAU * i / nc)), cy - (R + o) * cos(TAU * i / nc), z)
    for a in pen:
        c = round(a / 360 * nc); i0, i1, z0, z1 = c - hw, c + hw, zs[1], zs[2]
        for i in range(i0, i1): m.poly([D_(i, z0, -.12), D_(i + 1, z0, -.12), D_(i + 1, z0, .3), D_(i, z0, .3)][::-1], 'siva-ak'); m.poly([D_(i, z1, -.12), D_(i + 1, z1, -.12), D_(i + 1, z1, .3), D_(i, z1, .3)], 'siva-ak')
        m.poly([D_(i0, z0, -.1), D_(i0, z1, -.1), D_(i0, z1, .3), D_(i0, z0, .3)], 'siva-ak'); m.poly([D_(i1, z0, -.1), D_(i1, z0, .3), D_(i1, z1, .3), D_(i1, z1, -.1)], 'siva-ak')
        with m.at(-(R + .2) * sin(TAU * c / nc), cy - (R + .2) * cos(TAU * c / nc), z0, -degrees(TAU * c / nc)):
            for z in (.28, .56, .84): m.box(-.3, -.02, z - .012, .3, .02, z + .012, 'demir', alt=True)
            m.box(-.014, -.02, 0, .014, .02, 1.12, 'demir')
def bilezik(m, cy, R, z):                              # kubbe eteğinde mermer silme
    n = m.seg(48, 16); pr = [(R + .10, z - .10), (R - .02, z - .07), (R - .07, z + .02), (R - .02, z + .06), (R + .06, z + .06)]
    for i in range(n):
        for (r0, z0), (r1, z1) in zip(pr, pr[1:]): p = lambda r, zz, t: (r * cos(TAU * t / n), cy + r * sin(TAU * t / n), zz); m.poly([p(r0, z0, i), p(r1, z1, i), p(r1, z1, i + 1), p(r0, z0, i + 1)], 'silme')
def kemer(m, y0, y1, a, mat='serit', yuz='altin', cik=.10, alt=ZL, uc=(1, 1)):
    """Enine kemer: karnında bezeme şeridi; duvarda ayağı korniş kotuna iner."""
    r = a - cik; n = m.seg(24, 8); P = [(r, alt)] + [(r * cos(pi * i / n), ZB + r * sin(pi * i / n)) for i in range(n + 1)] + [(-r, alt)]; Q = [(a, alt)] + [(a * cos(pi * i / n), ZB + a * sin(pi * i / n)) for i in range(n + 1)] + [(-a, alt)]; s = 0
    for i in range(len(P) - 1):
        p, q, pp, qq = P[i], P[i + 1], Q[i], Q[i + 1]; l = hypot(q[0] - p[0], q[1] - p[1]); sc = 3.3; ta = 0 if mat == 'serit' else 1; f = lambda u, v: (u, v / sc) if not ta else (u * (y1 - y0), v)
        m.poly([(p[0], y0, p[1]), (q[0], y0, q[1]), (q[0], y1, q[1]), (p[0], y1, p[1])], mat, [f(0, s), f(0, s + l), f(1, s + l), f(1, s)]); s += l
        if uc[0]: m.poly([(p[0], y0, p[1]), (pp[0], y0, pp[1]), (qq[0], y0, qq[1]), (q[0], y0, q[1])], yuz)
        if uc[1]: m.poly([(p[0], y1, p[1]), (q[0], y1, q[1]), (qq[0], y1, qq[1]), (pp[0], y1, pp[1])], yuz)
def _hat(yon, a, y0, y1): return ((a, y1), (a, y0)) if yon == 'd' else ((-a, y0), (-a, y1)) if yon == 'b' else None
def alinlik(m, yon, y0, y1, a, mat, ham=False, z0=ZL, pencere=(), kalin=.7, rr=None):
    """Kemer altındaki duvar: mat 0-1 fotoğraf (ham: metre ölçülü doku, pencereli olabilir)."""
    p0, p1 = _hat(yon, a, y0, y1); w = y1 - y0; r = w / 2; n = m.seg(20, 8); H = ZB + r - z0
    if ham: T = [(r - r * cos(pi * i / n), ZB + r * sin(pi * i / n)) for i in range(n + 1)][::-1]; m.duvar(p0, p1, z0, ZB, mat, pencere, kalin=kalin, tepe=T[1:-1], uvk=(0, -z0)); return
    s = 1 if p1[1] > p0[1] else -1
    for i in range(n):
        u0, u1 = w * i / n, w * (i + 1) / n; h = lambda u: ZB - z0 + sqrt(max(0, r * r - (u - r) ** 2)); q = [(u0, 0), (u1, 0), (u1, h(u1)), (u0, h(u0))]; m.poly([(p0[0], p0[1] + s * u, z0 + v) for u, v in q], mat, [(u / w, v / H) for u, v in q])
def uclu(m, yon, y0, y1, a, v=.5, w=.62, h=1.75):       # üçlü pencere açıklıkları (alınlık içinde)
    u = (y1 - y0) / 2; return [Op(u + d * (w + .2), v, w, h + (.32 if d == 0 else 0), 'kemer', dolgu=None, ic='siva-ak') for d in (-1, 0, 1)]
def sebeke(m, yon, y0, y1, a, v=.5, w=.62, h=1.75, z0=ZL):
    if m.lod: return
    c = (y0 + y1) / 2; X = (a + .42) * (1 if yon == 'd' else -1)
    for d in (-1, 0, 1):
        y = c + d * (w + .2); H = h + (.32 if d == 0 else 0)
        with m.at(X, y, z0 + v, 90):
            for z in range(1, int(H / .3) + 1): m.box(-w / 2, -.012, z * .3 - .012, w / 2, .012, z * .3 + .012, 'demir', alt=True)
            for x in (-w / 6, w / 6): m.box(x - .01, -.012, 0, x + .01, .012, H, 'demir')
# ---------------------------------------------------------------- alt duvar
KUSAK = [(0, .32, 'gri'), (.32, 1.85, 'kap-alt'), (1.85, 2.03, 'yesil'), (2.03, 3.02, 'kap-ust'), (3.02, 3.16, 'porfir'), (3.16, ZK, 'gri')]
def alt(m, p0, p1, kapi=(), kusak=KUSAK, ham=None):
    """Kuşaklı kaplama; kapi: (u, en, boy); ham: (u0, u1) arası henüz kaplanmamış tuğla."""
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L; f = lambda u, z: (p0[0] + tx * u, p0[1] + ty * u, z)
    def parca(u0, u1, z0, z1, mt, zz):
        if u1 - u0 > .005 and z1 - z0 > .005: m.poly([f(u0, z0), f(u1, z0), f(u1, z1), f(u0, z1)], mt, [(u - L / 2, z - zz) for u, z in ((u0, z0), (u1, z0), (u1, z1), (u0, z1))])
    for z0, z1, mt in kusak:
        K_ = sorted({0, L, *[max(0, min(L, x)) for u, w, h in kapi for x in (u - w / 2, u + w / 2)], *(ham[:2] if ham else ())})
        for u0, u1 in zip(K_, K_[1:]):
            c = (u0 + u1) / 2; hh = max([h for u, w, h in kapi if abs(c - u) < w / 2] or [0]); mm = ('tugla' if z0 < 2 else 'siva') if ham and ham[0] <= c <= ham[1] and z1 > ham[2] else mt; parca(u0, u1, max(z0, hh), z1, mm, z0 if mm == mt else 0)
def yerel(m, p0, p1, u): L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L; return m.at(p0[0] + tx * u, p0[1] + ty * u, 0, degrees(atan2(ty, tx)))
def cerceve(m, p0, p1, u, w, h, kanat='tunc', kal=0., mat='silme'):
    """Kapı: mermer söve, lento silmesi; kanat: kapalı tablalı kapı; kal: içinden geçilen duvar kalınlığı."""
    with yerel(m, p0, p1, u):
        for s in (-1, 1):
            for d, e, c in ((0, .13, .07), (.13, .27, .12)): x0, x1 = sorted((s * (w / 2 + d), s * (w / 2 + e))); m.box(x0, -c, 0, x1, .0, h + d, mat)
        for d, e, c in ((0, .13, .07), (.13, .27, .12)): m.box(-w / 2 - e, -c, h + d, w / 2 + e, 0, h + e, mat, alt=True)
        m.box(-w / 2 - .36, -.24, h + .27, w / 2 + .36, 0, h + .36, mat, alt=True); m.box(-w / 2 - .30, -.17, h + .36, w / 2 + .30, 0, h + .44, 'oyma', alt=True)
        if kal:
            for s in (-1, 1): q = [(s * w / 2, 0, 0), (s * w / 2, kal, 0), (s * w / 2, kal, h), (s * w / 2, 0, h)]; m.poly(q if s < 0 else q[::-1], 'gri')
            m.poly([(-w / 2, 0, h), (-w / 2, kal, h), (w / 2, kal, h), (w / 2, 0, h)], 'gri'); m.poly([(-w / 2, 0, .0), (w / 2, 0, .0), (w / 2, kal, .0), (-w / 2, kal, .0)], 'zemin'); return
        for s in (-1, 1): m.poly([(s * w / 2, 0, 0), (s * w / 2, .16, 0), (s * w / 2, .16, h), (s * w / 2, 0, h)][::-s], mat)
        m.poly([(-w / 2, 0, h), (-w / 2, .16, h), (w / 2, .16, h), (w / 2, 0, h)], mat)
        for s in (-1, 1):
            x0, x1 = sorted((s * .008, s * w / 2)); m.box(x0, .06, .01, x1, .16, h, kanat)
            if m.lod == 0:
                for j in range(4): z = .12 + (h - .2) * j / 4; m.box(x0 + .09, .035, z, x1 - .09, .06, z + (h - .2) / 4 - .1, kanat, alt=True)
                m.torna([(.02, 0), (.05, .02)], 4, kanat)
def ayak(m, y0, y1, a, mat='gri', cik=.10, yan=(1, 1)):   # kemer altındaki mermer plaster
    for s in (-1, 1):
        x0, x1 = sorted((s * (a - cik), s * a)); m.box(x0, y0, .30, x1, y1, ZK, mat, ust=False); m.box(min(x0, s * (a - cik - .04)), y0 - .03, 0, max(x1, s * (a - cik - .04)), y1 + .03, .30, 'silme')
def kornis(m, yon, a, y0, y1, ayaklar, cik=.10, mat='oyma'):
    """Duvar boyunca korniş; plasterlerde dirsek yapar."""
    e = []; ys = sorted(ayaklar)
    for p, q in ys: e += [(a, p), (a - cik, p), (a - cik, q), (a, q)]
    P = [(a, y0)] + [t for t in e if y0 + .001 < t[1] < y1 - .001 or t[0] < a] + [(a, y1)]; o = [P[0]]
    for t in P[1:]:
        if hypot(t[0] - o[-1][0], t[1] - o[-1][1]) > 1e-4: o.append(t)
    o = o[::-1] if yon == 'd' else [(-x, y) for x, y in o]; m.silme(o, ZK, [(0, 0), (.05, .02), (.07, .10), (.15, .17), (.15, .22), (0, .22)], mat, kapali=False, lodmax=2)
# ---------------------------------------------------------------- iç narteks
KEM = [(-7.6, -7.3), (-3.0, -2.1), (2.1, 2.7), (6.3, 6.9), (11.2, 11.5)]; GS, G1, G2, GN = (-7.3, -3.0), (-2.1, 2.1), (2.7, 6.3), (6.9, 11.2)
def ic_alt(m):
    D0, D1 = _hat('d', A, -7.6, 11.5); B0, B1 = _hat('b', A, -7.6, 11.5); d = [(11.5, 1.75, 2.62)]; w = [(7.6, 1.6, 2.62)]                   # naos kapısı ve dış nartekse açılan kapı
    alt(m, D0, D1, d); alt(m, B0, B1, w, ham=(10.3, 13.9, .32)); alt(m, (-A, 11.5), (A, 11.5), [(A, 1.2, 2.2)]); alt(m, (A, -7.6), (-A, -7.6))
    cerceve(m, D0, D1, 11.5, 1.75, 2.62, 'kapi'); cerceve(m, B0, B1, 7.6, 1.6, 2.62, kal=1.05); cerceve(m, (-A, 11.5), (A, 11.5), A, 1.2, 2.2, 'kapi')
    for y0, y1 in KEM: ayak(m, y0, y1, A)
    for s in 'db': kornis(m, s, A, -7.6, 11.5, KEM)
    for p, q in (((-A, 11.5), (A, 11.5)), ((A, -7.6), (-A, -7.6))): m.silme([p, q], ZK, [(0, 0), (.05, .02), (.07, .10), (.15, .17), (.15, .22), (0, .22)], 'oyma', kapali=False, lodmax=2)
    m.poly([(-A, -7.6, 0), (A, -7.6, 0), (A, 11.5, 0), (-A, 11.5, 0)], 'zemin'); 
    for y in (4.05, 4.95):                                                # M2 batı: tuğlaya takılmış iki levha, kenetleri
        with yerel(m, B0, B1, y + 7.6): m.box(-.42, -.045, .34, .42, .0, 1.83, 'kap-alt')
def uc(m, yon, a, y, mat, ham=False, pencere=(), kalin=.7):
    """Koridorun uç duvarındaki alınlık (yon 'g' güney, 'k' kuzey)."""
    with m.at(0, y, 0, 90 if yon == 'k' else -90): alinlik(m, 'd', -a, a, 0, mat, ham, pencere=pencere, kalin=kalin)
def guney(m):
    zr = ortu(m, *GS, A, 'g-pand', .6816, R=1.87); cy = sum(GS) / 2; bilezik(m, cy, 1.87, zr); kubbe(m, cy, 1.87, zr, 24, [359, 31.8, 62.6, 94, 125.5, 154.7, 183.6, 213, 329], 'g-kubbe', 1.199)
    alinlik(m, 'd', *GS, A, 'g-dogu'); alinlik(m, 'b', *GS, A, 'altin', True); uc(m, 'g', A, -7.6, 'altin', True); kemer(m, *KEM[0], A, uc=(0, 1)); kemer(m, *KEM[1], A)
def orta1(m): ortu(m, *G1, A, 'o1-tonoz', .606, 1.7); alinlik(m, 'd', *G1, A, 'o1-dogu'); alinlik(m, 'b', *G1, A, 'siva', True); kemer(m, *KEM[2], A)
def orta2(m): ortu(m, *G2, A, 'o2-tonoz', .6237, 1.7); alinlik(m, 'd', *G2, A, 'o2-dogu'); alinlik(m, 'b', *G2, A, 'o2-bati'); kemer(m, *KEM[3], A)
def kuzey(m):
    zr = ortu(m, *GN, A, 'siva', 0, R=1.70, duzuv=lambda x, y, z: (atan2(y, x) * 2.4, z)); cy = sum(GN) / 2; bilezik(m, cy, 1.70, zr); kubbe(m, cy, 1.70, zr, 16, [0, 45, 90, 135, 180, 225, 315], 'k-kubbe', (1.369, 1.266), faz=0)
    alinlik(m, 'd', *GN, A, 'siva', True); alinlik(m, 'b', *GN, A, 'siva', True); o = [Op(A, 1.0, .8, 1.5, 'kemer', dolgu=None, ic='siva-ak')]; uc(m, 'k', A, 11.5, 'siva', True, o); kemer(m, *KEM[4], A, 'siva', 'siva', uc=(1, 0))
# ---------------------------------------------------------------- dış narteks (x −7,2 … −3,2)
HAM = [(0, ZK, 'tugla')]; AD = 2.0; XD = -5.2; KD = [(-7.9, -6.9), (-2.9, -2.0)]; O1, O2 = (-2.0, 2.0), (-6.9, -2.9)
def dis(m):
    with m.at(XD):
        D0, D1 = _hat('d', AD, -7.9, 2.0); B0, B1 = _hat('b', AD, -7.9, 2.0); alt(m, D0, D1, [(2.0, 1.6, 2.62)]); cerceve(m, D0, D1, 2.0, 1.6, 2.62, kal=.02); alt(m, B0, B1, [(7.9, 1.9, 2.7)], HAM); cerceve(m, B0, B1, 7.9, 1.9, 2.7, 'kapi'); alt(m, (-AD, 2.0), (AD, 2.0), (), [(0, ZK, 'siva')])
        for k in KD: ayak(m, *k, AD)
        for s in 'db': kornis(m, s, AD, -7.9, 2.0, KD, mat='silme')
        m.silme([(-AD, 2.0), (AD, 2.0)], ZK, [(0, 0), (.05, .02), (.15, .17), (.15, .22), (0, .22)], 'silme', kapali=False, lodmax=2)
        q = lambda x, y, z: (atan2(y, x) * 2.4, z); ortu(m, *O1, AD, 'altin', 0, duzuv=q); ortu(m, *O2, AD, 'siva', 0, duzuv=q); alinlik(m, 'd', *O1, AD, 'd-isa'); alinlik(m, 'd', *O2, AD, 'd-dogu'); uc(m, 'k', AD, 2.0, 'siva', True)
        for g, mt in ((O1, 'siva-ak'), (O2, 'd-bati')): alinlik(m, 'b', *g, AD, mt, True, pencere=uclu(m, 'b', *g, AD)); sebeke(m, 'b', *g, AD)
        kemer(m, *KD[0], AD, 'siva', 'siva'); kemer(m, *KD[1], AD, 'altin', 'altin'); m.poly([(-AD, -7.9, 0), (AD, -7.9, 0), (AD, 2.0, 0), (-AD, 2.0, 0)], 'zemin')
# ---------------------------------------------------------------- parekklesion (yerel y = doğu, yerel +x = güney)
AP = 2.2; KP = [(-3.2, -2.4), (2.0, 2.8), (6.8, 7.4)]; P1, P2, P3 = (-7.2, -3.2), (-2.4, 2.0), (2.8, 6.8); PK = [(0, 1.0, 'gri'), (1.0, 1.14, 'porfir'), (1.14, ZK, 'siva-ak')]
def parek(m):
    with m.at(0, -10.1, 0, -90):
        D0, D1 = _hat('d', AP, -7.2, 7.4); B0, B1 = _hat('b', AP, -3.2, 7.4); alt(m, D0, D1, (), PK); alt(m, B0, B1, (), PK); alt(m, (AP, -7.2), (-AP, -7.2), (), PK)
        for k in KP: ayak(m, *k, AP)
        kornis(m, 'd', AP, -7.2, 7.4, KP, mat='silme'); kornis(m, 'b', AP, -3.2, 7.4, KP, mat='silme'); m.silme([(AP, -7.2), (-AP, -7.2)], ZK, [(0, 0), (.05, .02), (.15, .17), (.15, .22), (0, .22)], 'silme', kapali=False, lodmax=2)
        q = lambda x, y, z: (atan2(y, x) * 2.4, z); ortu(m, *P1, AP, 'siva-ak', 0, duzuv=q); ortu(m, *P3, AP, 'siva-ak', 0, duzuv=q); zr = ortu(m, *P2, AP, 'siva-ak', 0, R=1.95, duzuv=q); cy = sum(P2) / 2; bilezik(m, cy, 1.95, zr); kubbe(m, cy, 1.95, zr, 12, [15 + 30 * i for i in range(12)], 'p-kubbe', 1.0825, faz=0)
        for g in (P1, P2, P3): alinlik(m, 'd', *g, AP, 'siva-ak', True, pencere=uclu(m, 'd', *g, AP)); sebeke(m, 'd', *g, AP)
        alinlik(m, 'b', *P2, AP, 'p-yakup'); alinlik(m, 'b', *P3, AP, 'siva-ak', True)
        uc(m, 'g', AP, -7.2, 'siva-ak', True, uclu(m, 'd', -AP, AP, 0)); 
        for k in KP: kemer(m, *k, AP, 'siva-ak', 'siva-ak')
        for s, ys in ((1, ((-6.27, 0), (-5.2, 0), (-4.13, 1), (-1.27, 0), (-.2, 0), (.87, 1))), (-1, ((-1.27, 0), (-.2, 1), (3.73, 1)))):    # ayakta azizler: biten ve yarıda kalan freskler
            for y, t in ys: x = s * (AP - .008); q = [(x, y + s * .535, 1.16), (x, y - s * .535, 1.16), (x, y - s * .535, 3.40), (x, y + s * .535, 3.40)]; f = round(y * 10) % 2; m.poly(q, 'aziz-2' if t else 'aziz', [(f, 0), (1 - f, 0), (1 - f, 1), (f, 1)])
        R = 1.78; n = m.seg(20, 8); c = 7.4; zt = ZB                          # apsis: yarım silindir ve yarım kubbe
        for s in (-1, 1): x0, x1 = sorted((s * R, s * AP)); m.poly([(x0, c, 0), (x1, c, 0), (x1, c, zt), (x0, c, zt)], 'siva-ak')
        T = [(AP * cos(pi * i / 20), ZB + AP * sin(pi * i / 20)) for i in range(21)]; I = [(R * cos(pi * i / 20), ZB + R * sin(pi * i / 20)) for i in range(21)]
        for i in range(20): m.poly([(I[i][0], c, I[i][1]), (T[i][0], c, T[i][1]), (T[i + 1][0], c, T[i + 1][1]), (I[i + 1][0], c, I[i + 1][1])], 'siva-ak')
        L = pi * R; fa = lambda u, v, d: ((R + d) * cos(pi - u / R), c + (R + d) * sin(pi - u / R), v); us = [L * i / n for i in range(1, n)]; w = [Op(L / 2 + d * 1.05, 1.75, .6, 1.9, 'kemer', dolgu=None, ic='siva-ak') for d in (-1, 0, 1)]
        m.panel(fa, [(0, 0), (L, 0), (L, zt), (0, zt)], w, 'siva-ak', us=us, kalin=.6)
        for i in range(n):
            for j in range(8):
                p = lambda a, e: (R * cos(e) * cos(a), c + R * cos(e) * sin(a), zt + R * sin(e)); a0, a1, e0, e1 = pi - pi * i / n, pi - pi * (i + 1) / n, pi / 2 * j / 8, pi / 2 * (j + 1) / 8; q = [p(a0, e0), p(a1, e0), p(a1, e1), p(a0, e1)]; q = q[:3] if j == 7 else q
                m.poly(q, 'p-apsis', [(.5 + .5 * (x / R), min(1, max(0, (z - zt) / R * .86 + .04 + .08 * (1 - (yy - c) / R)))) for x, yy, z in q])
        m.poly([(-AP, -7.2, 0), (AP, -7.2, 0), (AP, 7.4, 0), (-AP, 7.4, 0)], 'zemin'); m.fill([(R * cos(pi * i / n), c + R * sin(pi * i / n), 0) for i in range(n + 1)], 'zemin')
# ---------------------------------------------------------------- iskele
def dir(m, x, y, z0, z1, r=.055, mat='ahsap'): m.torna([(r * 1.1, z0), (r, (z0 + z1) / 2), (r * .85, z1)], 8 if m.lod == 0 else 5, mat, ust=True) if False else m.boru([(x, y, z0), (x + .01, y - .008, (z0 + z1) / 2), (x, y, z1)], r, mat, n=8 if m.lod == 0 else 4, uc=True)
def kir(m, p, q, r=.045, mat='ahsap'): m.boru([p, q], r, mat, n=7 if m.lod == 0 else 4, uc=True)
def bag(m, x, y, z):
    if m.lod == 0:
        with m.at(x, y, z): m.torna([(.055, -.075), (.075, -.062), (.068, -.045), (.078, -.03), (.070, -.012), (.080, .004), (.070, .02), (.078, .036), (.068, .05), (.055, .064)], 9, 'ip')
def tabla(m, x0, y0, x1, y1, z, yon='y'):
    """Kalas döşeme; kalaslar yon boyunca uzanır."""
    r = random.Random(int(x0 * 100 + y0 * 37)); a, b_ = (x0, x1) if yon == 'y' else (y0, y1); n = max(2, round((b_ - a) / .24)); w = (b_ - a) / n
    for i in range(n):
        t = r.uniform(-.09, .09); s = r.uniform(-.09, .09); u0, u1 = a + w * i + .006, a + w * (i + 1) - .006; h = r.uniform(0, .008)
        if yon == 'y': m.box(u0, y0 + t, z - .045, u1, y1 + s, z + h, 'kalas', alt=True)
        else: m.box(x0 + t, u0, z - .045, x1 + s, u1, z + h, 'kalas', alt=True)
def merdiven(m, x0, y0, x1, y1, h, en=.42):
    dx, dy = x1 - x0, y1 - y0; L = hypot(dx, dy) or 1; nx, ny = -dy / L * en / 2, dx / L * en / 2; e = 1.12
    for s in (-1, 1): kir(m, (x0 + s * nx, y0 + s * ny, 0), (x0 + dx * e + s * nx, y0 + dy * e + s * ny, h * e), .032)
    for i in range(1, int(h / .3)): t = i * .3 / h; kir(m, (x0 + dx * t - nx, y0 + dy * t - ny, h * t), (x0 + dx * t + nx, y0 + dy * t + ny, h * t), .018)
def makara(m):
    """İskelenin önünde kaldıraç: dikme, öne uzanan kol, ucunda makara (ip ozel/kariye-1320.ts'te)."""
    dir(m, .82, -1.88, 2.8, 5.0, .05); kir(m, (.98, -1.88, 4.86), (.34, -1.88, 4.86), .042); kir(m, (.82, -1.88, 4.35), (.48, -1.88, 4.82), .028); bag(m, .82, -1.88, 4.86)
    for d in (-.045, .045): m.box(.36, -1.88 + d - .012, 4.62, .50, -1.88 + d + .012, 4.86, 'ahsap')
    n = 14; P = [(.43 + .085 * cos(TAU * i / n), 4.68 + .085 * sin(TAU * i / n)) for i in range(n)]
    for i in range(n): (x, z), (X, Z) = P[i], P[(i + 1) % n]; m.poly([(x, -1.91, z), (X, -1.91, Z), (X, -1.85, Z), (x, -1.85, z)][::-1], 'kalas')
    m.poly([(x, -1.91, z) for x, z in P], 'kalas'); m.poly([(x, -1.85, z) for x, z in P[::-1]], 'kalas')
def iskele(x0, y0, x1, y1, katlar, ny=2, mer=None, korkuluk=(), ek=None):
    def k(m):
        zt = max(katlar); Y = [y0 + (y1 - y0) * i / ny for i in range(ny + 1)]
        for x in (x0, x1):
            for y in Y: dir(m, x, y, 0, zt + (1.05 if x in korkuluk else .16)); [bag(m, x, y, z - .10) for z in katlar]
            for z in katlar: kir(m, (x, y0 - .22, z - .10), (x, y1 + .22, z - .10), .042)
        for y in Y:
            for z in katlar: kir(m, (x0 - .2, y, z - .175), (x1 + (.2 if x1 < 1.8 else .08), y, z - .175), .038)
        for z in katlar: tabla(m, x0 - .10, y0 - .16, x1 + .10, y1 + .16, z)
        for x in korkuluk: kir(m, (x, y0 - .1, zt + .92), (x, y1 + .1, zt + .92), .032)
        kir(m, (x0 - .03, y0, .15), (x0 - .03, y1, min(katlar) - .3), .036)
        if mer: merdiven(m, *mer, min(katlar))
        if ek: ek(m)
    return k
# ---------------------------------------------------------------- eşya (ön yüz −Y)
def masa(m, w, d, h, mat='kalas'):
    m.box(-w / 2, -d / 2, h - .05, w / 2, d / 2, h, mat, alt=True)
    for s in (-1, 1):
        x = s * (w / 2 - .18)
        for t in (-1, 1): kir(m, (x, t * (d / 2 - .02), 0), (x, t * .06, h - .05), .03)
        kir(m, (x, -d / 2 + .1, .28), (x, d / 2 - .1, .28), .022)
def tepsi(m, x, y, z, w, d, mat, a=0):
    with m.at(x, y, z, a):
        for p in ((-w / 2, -d / 2, w / 2, -d / 2 + .012), (-w / 2, d / 2 - .012, w / 2, d / 2), (-w / 2, -d / 2, -w / 2 + .012, d / 2), (w / 2 - .012, -d / 2, w / 2, d / 2)): m.box(p[0], p[1], 0, p[2], p[3], .055, 'ahsap')
        n = 5
        for i in range(n):
            for j in range(n):
                g = lambda i, j: (-w / 2 + w * i / n, -d / 2 + d * j / n, .028 + .03 * sin(pi * i / n) * sin(pi * j / n)); q = [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)]; m.poly(q, mat, [(p[0], p[1]) for p in q])
def tezgah(m):
    masa(m, 1.75, .74, .84); r = random.Random(3)
    for i, t in enumerate(('tes-altin', 'tes-mavi', 'tes-kir', 'tes-ak', 'tes-yesil', 'tes-altin', 'tes-ak', 'tes-mavi')): tepsi(m, -.64 + .42 * (i % 4), -.17 + .34 * (i // 4), .84, .37, .28, t, r.uniform(-4, 4))
def sehpa(m): masa(m, 1.1, .6, .84)
def sepet(mt):
    def k(m): n = 18 if m.lod == 0 else 8; m.torna([(.15, 0), (.20, .10), (.23, .24), (.235, .26), (.215, .26), (.205, .22)], n, 'orgu'); m.torna([(.21, .215), (.11, .262), (0, .275)], n, mt)
    return k
def harc(m):
    for p in ((-.75, -.42, .75, -.36), (-.75, .36, .75, .42), (-.75, -.42, -.69, .42), (.69, -.42, .75, .42)): m.box(p[0], p[1], 0, p[2], p[3], .26, 'kalas')
    n = 10; r = random.Random(4); G = [[(-.69 + 1.38 * i / n, -.36 + .72 * j / n, .15 + .10 * sin(i * .9 + 1) * cos(j * 1.1) * .5 + r.uniform(0, .02)) for j in range(n + 1)] for i in range(n + 1)]
    for i in range(n):
        for j in range(n): m.poly([G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]], 'kirec')
    kir(m, (.3, -.1, .2), (.95, -.7, 1.35), .02); m.torna([(.62, 0)], 3, 'kirec') if False else None
    with m.at(-1.35, .1): m.torna([(.52, 0), (.36, .17), (.18, .33), (0, .40)], 14, 'kirec')
def kase(m, x, y, z, r, mat, dis='seramik'):
    with m.at(x, y, z): n = 14 if m.lod == 0 else 7; m.torna([(r * .5, 0), (r * .92, r * .55), (r, r * .8), (r * .9, r * .8), (r * .84, r * .62)], n, dis); m.torna([(r * .86, r * .62), (0, r * .66)], n, mat)
def boya(m):
    masa(m, 1.35, .7, .62); m.box(-.62, -.24, .62, -.06, .24, .69, 'porfir'); m.torna([(.01, 0)], 3, 'porfir') if False else None
    with m.at(-.34, .02, .69): m.torna([(.075, 0), (.07, .05), (.035, .10), (.04, .15), (0, .165)], 12, 'gri')
    for i, t in enumerate(('p-mavi', 'p-asi', 'p-hardal', 'p-yesil', 'p-ak', 'p-kara')): kase(m, .10 + .18 * (i % 3), -.16 + .26 * (i // 3), .62, .075, t)
    kase(m, -.16, .28, 0, .16, 'p-asi'); kase(m, .3, .34, 0, .14, 'p-mavi')
for a, r in (('mavi', '#2E4E86'), ('asi', '#9A4A2C'), ('hardal', '#C29338'), ('yesil', '#5E7A50'), ('ak', '#E8E2D2'), ('kara', '#26221E')): MAT['p-' + a] = ('bez', dict(renk=r, leke=.03))
def levhalar(m):
    r = random.Random(2)
    for i, (w, h, t) in enumerate(((1.0, 1.9, 'gri'), (.95, 1.75, 'kap-alt'), (1.05, 1.6, 'gri'), (.8, 1.5, 'kap-ust'), (.9, 1.2, 'porfir'))):
        x = r.uniform(-.12, .12); yb, yt = -.36 - .075 * i, .30 - .075 * i; d = .045; q = lambda x, y, z: (x, y, z); a = [(x - w / 2, yb, .02), (x + w / 2, yb, .02), (x + w / 2, yt, h), (x - w / 2, yt, h)]; c = [(X, Y + d, Z) for X, Y, Z in a]; m.poly(a, t, [(0, 0), (w, 0), (w, h), (0, h)]); m.poly(c[::-1], 'gri')
        for k in range(4): m.poly([a[(k + 1) % 4], a[k], c[k], c[(k + 1) % 4]], 'gri')
    for s in (-.4, .4): m.box(s - .05, -.8, 0, s + .05, .3, .02, 'kalas')
def kandil(m): m.torna([(.03, 0), (.05, .02), (.045, .035), (.02, .03)], 10, 'seramik'); m.box(-.012, -.075, .018, .012, -.03, .034, 'seramik')
def maket(m):
    """Kilisenin tahta modeli (mozaikte Metokhites'in elinde)."""
    m.box(-.30, -.24, 0, .30, .24, .02, 'ahsap'); m.box(-.17, -.13, .02, .17, .15, .20, 'siva-ak'); m.box(-.17, -.21, .02, .26, -.13, .14, 'siva-ak'); m.box(.17, -.13, .02, .26, .2, .15, 'siva-ak')
    for x, y, z, r in ((0, .01, .20, .085), (-.11, -.17, .14, .035), (.10, -.17, .14, .035), (.215, .06, .15, .04)):
        with m.at(x, y, z): m.torna([(r, 0), (r, r * .9), (r * 1.08, r * .9), (r * .85, r * 1.5), (r * .5, r * 1.85), (0, r * 2)], 12, 'kursuni')
def skiadion(m):
    """Metokhites'in mozaikteki iri, kızıl çizgili beyaz başlığı: altta sırmalı şerit, üstte kavun gibi dilimli kabarık gövde."""
    n = 48; pr = [(.112, -.07), (.114, .0), (.135, .05), (.172, .10), (.192, .16), (.192, .22), (.168, .275), (.11, .312), (.04, .318), (0, .30)]
    f = lambda r, z, k: (r * (.965 + .055 * abs(sin(6 * TAU * k / n))) * cos(TAU * k / n), r * (.965 + .055 * abs(sin(6 * TAU * k / n))) * sin(TAU * k / n) * .94, z)
    for i in range(n):
        for (r0, z0), (r1, z1) in zip(pr, pr[1:]): q = [f(r0, z0, i), f(r0, z0, i + 1), f(r1, z1, i + 1), f(r1, z1, i)]; m.poly(q[:3] if r1 == 0 else q, 'sk-kir' if i % 4 == 0 else 'sk-altin' if i % 16 == 2 else 'sk-ak')
    m.torna([(.116, -.08), (.126, -.06), (.126, .0), (.116, .012)], 24, 'sk-altin')
def ip(m): m.torna([(.011, 0), (.011, 1)], 5, 'ip')
def yukkova(m):
    """Kaldırılan harç kovası; asma noktası (0, 0, 0), kova altta."""
    m.torna([(.12, -.62), (.15, -.45), (.165, -.34), (.15, -.34), (.14, -.40)], 14, 'kalas'); m.torna([(.145, -.39), (.07, -.35), (0, -.34)], 14, 'kirec'); m.torna([(.157, -.44), (.162, -.42), (.158, -.40)], 14, 'demir')
    for s in (-1, 1): m.boru([(s * .155, 0, -.36), (s * .08, 0, -.14), (0, 0, 0)], .011, 'ip', n=5)
B9 = (60000, 32000, 20000)
L = [('ic-alt', ic_alt), ('guney', guney), ('orta-1', orta1), ('orta-2', orta2), ('kuzey', kuzey), ('dis', dis), ('parek', parek),
     ('iskele-1', iskele(.82, -1.95, 1.93, 1.95, (2.92,), 2, (.2, 2.9, .86, 2.05), ek=makara)), ('iskele-2', iskele(-1.95, 9.5, 1.95, 11.2, (2.6, 5.0), 1, (-1.0, 8.2, -1.0, 9.45))), ('iskele-3', iskele(-1.93, -7.1, -.98, -3.1, (2.7, 5.55), 2, (-.55, -4.6, -.96, -5.6), (-.98,))),
     ('iskele-4', iskele(-1.9, -.8, 1.9, .9, (2.6,), 1, (-1.0, -2.1, -1.0, -.85))), ('iskele-5', iskele(-.55, -1.7, .55, 1.7, (2.3,), 1, (-.1, 2.7, .1, 1.75))),
     ('tezgah', tezgah), ('harc', harc), ('boya', boya), ('levhalar', levhalar), ('sepet-altin', sepet('tes-altin')), ('sepet-mavi', sepet('tes-mavi')), ('maket', maket), ('kandil', kandil), ('sehpa', sehpa), ('skiadion', skiadion), ('ip', ip), ('yukkova', yukkova)]
if __name__ == '__main__': uret(__file__, [dict(id=i, ad=f'Kariye içi, {i}', kur=b(k), butce=B9) for i, k in L])
