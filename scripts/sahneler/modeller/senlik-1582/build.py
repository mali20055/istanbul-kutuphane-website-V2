"""Atmeydanı şenliği, 1582: nahıllar, esnafın yürüyen dükkânları (camcı ocağı, hamam), taşınan cami maketinin sedyesi, üç katlı ahşap seyir locaları,
padişahın şahnişini, İbrahim Paşa Sarayı'nın meydan cephesi, cambaz ipi, kavuk ve alay eşyası. Ön −Y (glTF +Z), metre.
Kaynak: Sûrnâme-i Hümâyun ve Şehinşahnâme minyatürleri (Demirbaş, MSGSÜ Sosyal Bilimler Dergisi 24, 2021, s. 687–690 resimleri). Ölçüler temsilîdir."""
import math, random
import numpy as np
from math import cos, sin, pi, hypot
from coklu import uret
from ist3d import dokular as DK
from ist3d.model import Op
TAU = 2 * pi
# ---- tek palet dokusu: 'p:ad' → tek malzeme, tek çizim
PAL = dict(kirmizi='#A9231D', al='#C8402C', gul='#D98A8C', beyaz='#ECE6D6', sari='#DDAF3A', turuncu='#CE7426', yesil='#3F6B3A', yaprak='#5C7F3C', zumrut='#1F6A58', turkuaz='#3C97A0', mavi='#2F5796', lacivert='#22305E', mor='#6B3E74', ahsap='#7A5534', koyu='#3A281B', ip='#BCA16C',
           cam1='#5FA79C', cam2='#8FB66A', cam3='#C98A3C', cam4='#5F86B4', kor='#FF9A3A', kursun='#767D82', deri='#C9A67A', altin2='#C99A3C', siyah='#1D1A18', krem='#D8C8A2', fistik='#9DB070', visne='#6E1B2A', gokce='#8FB7CF', kiremit='#A5593F', kul='#8C8578', toz='#B49C74')
AD = list(PAL); NP = len(AD)
def _palet(w=None, h=None, **k):
    N = DK.N; c = np.zeros((N, N, 3)); v = (DK.noise(5, 1.8, 2, 60) * .035 + 1)[..., None]
    for i, a in enumerate(AD): c[:, int(i * N / NP):int((i + 1) * N / NP)] = DK.rgb(PAL[a])
    return np.clip(c * v, 0, 1), np.zeros((N, N))
def _cini(w=2., h=2., **k):                       # şahnişin kaplaması: ak zeminde lacivert yıldız, turkuaz haç dizisi (temsilî)
    N = DK.N; y, x = np.mgrid[0:N, 0:N] / N * 8; u, v = np.abs(x % 1 - .5), np.abs(y % 1 - .5); d = np.minimum(np.maximum(u, v), (u + v) * .7071); c = np.ones((N, N, 3)) * DK.rgb('#2B7F8C')
    c[d < .40] = DK.rgb('#E4DFD0'); c[d < .34] = DK.rgb('#24407F'); c[np.hypot(u, v) < .20] = DK.rgb('#E9E3D2'); c[np.hypot(u, v) < .10] = DK.rgb('#B03A28'); der = (np.maximum(u, v) > .485)
    c[der] = DK.rgb('#B9B09A'); return c * (1 + DK.noise(3, 1.8, 2, 60) * .04)[..., None], np.where(der, -.0015, 0.)
def _hali(w=1., h=1., **k):                       # yaygı: iç içe bordürler, ortada göbek (0–1 UV)
    N = DK.N; y, x = np.mgrid[0:N, 0:N] / N; e = np.minimum(np.minimum(x, 1 - x) * .62, np.minimum(y, 1 - y)); c = np.ones((N, N, 3)) * DK.rgb('#8E1F20')
    for a, r in ((.115, '#D7B25A'), (.108, '#22345F'), (.045, '#D7B25A'), (.038, '#8E1F20'), (.012, '#E2D6B8')): c[e < a] = DK.rgb(r)
    t = (np.sin(x * 60 * pi) * np.sin(y * 96 * pi) > .3) & (e < .1) & (e > .05); c[t] = DK.rgb('#C9A24E'); q = np.hypot((x - .5) / .27, (y - .5) / .30) + .06 * np.cos(np.arctan2(y - .5, x - .5) * 12)
    c[q < 1] = DK.rgb('#D7B25A'); c[q < .94] = DK.rgb('#22345F'); c[q < .55] = DK.rgb('#D7B25A'); c[q < .5] = DK.rgb('#8E1F20'); g = (np.sin(x * 22 * pi) * np.sin(y * 34 * pi) > .82) & (q > 1.05) & (e > .125); c[g] = DK.rgb('#D7B25A')
    return c * (1 + DK.noise(8, 1.5, 6, 160) * .05)[..., None], np.zeros((N, N))
DK.tanim('senlik-palet', _palet, None, rough=.82); DK.tanim('senlik-cini', _cini, (2, 2), rough=.35); DK.tanim('senlik-hali', _hali, None, rough=.95)
MAT = {'altin': ('yaldiz', dict(renk='#D9A640', rough=.36)), 'ahsap': ('ahsap', dict(renk='#7B5A3C')), 'kiris': ('ahsap', dict(renk='#7B5A3C')), 'doseme': ('ahsap-gri', dict(renk='#A08A6C')), 'yesil-b': ('ahsap-boyali', dict(renk='#3F7F78')), 'al-b': ('ahsap-boyali', dict(renk='#A8402C')), 'krem-b': ('ahsap-boyali', dict(renk='#CDB88F')),
       'tas': ('kesme-tas-osmanli', {}), 'almasik': ('almasik-osmanli', {}), 'kursun': ('kursun', dict(renk='#7F868B')), 'mermer': ('mermer-beyaz', dict(renk='#D5CFC0')), 'cini': ('senlik-cini', {}), 'hali': ('senlik-hali', {}), 'palet': ('senlik-palet', {}), 'tugla': ('tugla-osmanli', {}), 'siva': ('siva-kirec', dict(renk='#DCCFB4')), 'kiremit': ('kiremit-alaturka', {}), 'bezk': ('bez', dict(renk='#A3271F')), 'bezs': ('bez', dict(renk='#C89B3C')), 'bezm': ('bez', dict(renk='#2C4C82')), 'bezy': ('bez', dict(renk='#3D7A62'))}
def paletle(m):
    r = random.Random(3)
    for L in m.parts.values():
        for i, (Q, mat, uv, ton) in enumerate(L):
            if mat.startswith('p:'): v = .03 + .94 * r.random(); L[i] = (Q, 'palet', [((AD.index(mat[2:]) + .5) / NP, v)] * len(uv), ton)
def K(f, sade=()):                               # sade: tek malzemeye (palete) katılacaklar; kalabalıkta taşınan eşya tek çizim olsun
    def kur(m):
        m.over = MAT; f(m)
        for L in m.parts.values():
            for i, (Q, mat, uv, ton) in enumerate(L):
                if mat in sade: L[i] = (Q, {'altin': 'p:altin2', 'kiris': 'p:ahsap'}[mat], uv, ton)
        paletle(m)
    return kur
# ---------------------------------------------------------------- küçük biçimler
def top(m, x, y, z, r, mat, n=6):
    with m.at(x, y, z): m.torna([(0, -r), (r * .85, -r * .45), (r * .9, r * .35), (0, r)], n, mat, en_az=4)
def nar(m, x, y, z, r, mat):
    with m.at(x, y, z): m.torna([(0, -r), (r * .9, -r * .3), (r * .7, r * .6), (r * .2, r), (r * .32, r * 1.35), (0, r * 1.1)], 7, mat, en_az=4)
def cicek(m, x, y, z, r, mat, a, eg=.9):          # dışarı (a yönüne) açılan mum çiçek
    c, s = cos(a), sin(a); u = (-s, c, 0); q = (c * cos(eg), s * cos(eg), sin(eg)); w = (-c * sin(eg), -s * sin(eg), cos(eg)); n = 6; P = []
    for i in range(n * 2 if m.lod == 0 else n):
        t = TAU * i / (n * 2 if m.lod == 0 else n); k = r * (1 if i % 2 == 0 or m.lod else .55); P.append(tuple(p + k * (cos(t) * u[j] + sin(t) * w[j]) + q[j] * r * (.45 if i % 2 == 0 or m.lod else .25) for j, p in enumerate((x, y, z))))
    o = (x, y, z)
    for i in range(len(P)): m.poly([o, P[i], P[(i + 1) % len(P)]], mat)
    for i in range(len(P)): m.poly([o, P[(i + 1) % len(P)], P[i]], mat)
    top(m, x + q[0] * r * .35, y + q[1] * r * .35, z + q[2] * r * .35, r * .26, 'altin', 5)
def tekerlek(m, x, y, r=.52, e=.06, mat='p:al', n=20):
    n = m.seg(n); ic = r - .09
    for i in range(n):
        a, b = TAU * i / n, TAU * (i + 1) / n; f = lambda R, t, o: (x + o, y + R * cos(t), r + R * sin(t))
        m.poly([f(r, a, -e), f(r, a, e), f(r, b, e), f(r, b, -e)], 'p:koyu'); m.poly([f(ic, a, e), f(ic, a, -e), f(ic, b, -e), f(ic, b, e)], mat)
        m.poly([f(ic, a, e), f(ic, b, e), f(r, b, e), f(r, a, e)][::-1], mat); m.poly([f(ic, a, -e), f(r, a, -e), f(r, b, -e), f(ic, b, -e)][::-1], mat)
    for k in range(8): t = TAU * k / 8; m.boru([(x, y + .06 * cos(t), r + .06 * sin(t)), (x, y + ic * cos(t), r + ic * sin(t))], .026, mat, n=4)
    m.boru([(x - .1, y, r), (x + .1, y, r)], .085, 'altin', n=8, uc=True)
def sacak(m, xy, z, d, mat, uc='altin', n=.32):   # kenardan sarkan dilimli örtü (dış yüz; iki yüzü çizilir)
    for i in range(4):
        (x0, y0), (x1, y1) = xy[i], xy[(i + 1) % 4]; L = hypot(x1 - x0, y1 - y0); k = max(1, round(L / n)); nx, ny = (y1 - y0) / L * .02, -(x1 - x0) / L * .02
        for j in range(k):
            P = lambda t: (x0 + (x1 - x0) * t + nx, y0 + (y1 - y0) * t + ny); a, b, c = P(j / k), P((j + 1) / k), P((j + .5) / k); q = [(*a, z), (*a, z - d * .7), (*c, z - d), (*b, z - d * .7), (*b, z)]; mt = mat[j % len(mat)] if isinstance(mat, (list, tuple)) else mat; m.poly(q, mt); m.poly(q[::-1], mt)
            if m.lod == 0: top(m, *c, z - d - .03, .035, uc, 5)
def sedye(m, L=8.4, x=.75, z=1.40, w=1.0):        # omuzda taşınan iki kol, orta tabla
    for s in (-1, 1):
        m.boru([(s * x, -L / 2, z), (s * x, L / 2, z)], .06, 'kiris', n=7, uc=True)
        for t in (-L / 2, L / 2): top(m, s * x, t, z, .1, 'altin')
    for t in (-w * .8, 0, w * .8): m.box(-x - .1, t - .05, z - .05, x + .1, t + .05, z + .05, 'kiris', alt=True)
    m.box(-w, -w, z + .05, w, w, z + .15, 'ahsap', alt=True)
# ---------------------------------------------------------------- nahıllar
RENK = ['p:kirmizi', 'p:beyaz', 'p:sari', 'p:gul', 'p:mavi', 'p:al', 'p:turuncu', 'p:beyaz']
def nahil_a(m):                                   # Şehinşahnâme'deki gibi: kat kat davullar, yaldız tablalar, aralarından çıkan çiçek dalları
    sedye(m); r = random.Random(12); z = 1.55; L = m.lod
    m.kutu(0, 0, z, 1.9, 1.9, .62, 'p:kirmizi'); m.kutu(0, 0, z - .03, 2.0, 2.0, .09, 'altin'); m.kutu(0, 0, z + .58, 2.04, 2.04, .1, 'altin')
    for k in range(4):
        with m.at(0, 0, 0, 90 * k):
            for x in (-.48, .48): m.box(x - .34, -.985, z + .13, x + .34, -.94, z + .5, 'altin'); m.box(x - .28, -1.0, z + .18, x + .28, -.95, z + .45, 'p:turkuaz'); top(m, x, -1.0, z + .315, .09, 'altin', 8)
    sacak(m, [(-1, -1), (1, -1), (1, 1), (-1, 1)], z, .34, ['p:kirmizi', 'p:sari']); z += .68; H = 7.0; n = 7
    m.boru([(0, 0, z), (0, 0, z + H + .3)], .07, 'altin', n=6)
    for k in range(n):
        R = 1.0 * (1 - k / n) ** .8 + .22; h = .98 * (1 - .045 * k); mt = ['p:kirmizi', 'p:zumrut', 'p:mavi'][k % 3]
        m.torna([(R * .5, z), (R * .62, z + .06), (R * .62, z + h * .42), (R * .5, z + h * .48)], 16, mt); m.torna([(R * .5, z), (R * .66, z + .02), (R * .66, z + .07)], 16, 'altin'); m.torna([(R * .66, z + h * .38), (R * .66, z + h * .44), (R * .5, z + h * .46)], 16, 'altin')
        m.torna([(.08, z + h * .5), (R, z + h * .56), (R + .05, z + h * .6), (R, z + h * .64), (.08, z + h * .70)], 20, 'altin')           # yaldız tabla
        if L < 2:
            q = max(6, int(11 * R + 3))
            for i in range(q):
                a = TAU * (i + .5 * (k % 2)) / q; c, s = cos(a), sin(a); u = R + r.uniform(.20, .36); zz = z + h * .62 + r.uniform(.18, .34); c0 = RENK[r.randrange(8)]
                if L == 0: m.boru([(c * R * .6, s * R * .6, z + h * .40), (c * u * .92, s * u * .92, z + h * .48), (c * u, s * u, zz)], .012, 'p:yaprak', n=3)
                cicek(m, c * u, s * u, zz, .15 * (1 - .05 * k), c0, a, .5); nar(m, c * (R + .02), s * (R + .02), z + h * .48, .075, ['p:kirmizi', 'p:turuncu', 'p:sari'][i % 3])
                if L == 0 and k < 6: top(m, c * R * .64, s * R * .64, z + h * .24, .055, 'altin', 5)
        z += h
    m.torna([(.07, z), (.26, z + .1), (.30, z + .3), (.16, z + .5), (.05, z + .6)], 12, 'altin')
    for i in range(9 if L < 2 else 4): a = TAU * i / 9; m.boru([(0, 0, z + .5), (.10 * cos(a), .10 * sin(a), z + .95), (.34 * cos(a), .34 * sin(a), z + 1.28)], .03, ['p:beyaz', 'p:kirmizi', 'p:beyaz'][i % 3], n=4)
    ipler(m, z + .1)
def ipler(m, z):                                  # nahılı doğrultan dört ip
    if m.lod == 2: return
    for x in (-1, 1):
        for y in (-1, 1): P = [(x * .06, y * .06, z)] + [(x * 3.3 * t, y * 2.5 * t, z + (1.12 - z) * t - .5 * sin(pi * t)) for t in (.2, .4, .6, .8, 1)]; m.boru(P, .016, 'p:ip', n=3)
def nahil_b(m):                                   # ağaç biçimli: mum meyve ve çiçekle kaplı koni, yaldız sarmal
    sedye(m); r = random.Random(5); L = m.lod; z0 = 1.55
    m.torna([(.95, z0), (1.05, z0 + .05), (1.05, z0 + .12), (.85, z0 + .2), (.78, z0 + .75), (.95, z0 + .85), (.95, z0 + .93)], 20, 'p:lacivert'); m.torna([(1.06, z0 + .03), (1.10, z0 + .08), (1.06, z0 + .13)], 20, 'altin'); m.torna([(.95, z0 + .84), (1.02, z0 + .9), (.95, z0 + .96)], 20, 'altin')
    for k in range(10): a = TAU * k / 10; top(m, .84 * cos(a), .84 * sin(a), z0 + .5, .10, 'altin', 7)
    z1 = z0 + .95; H = 7.1; R0 = 1.42; f = lambda t: R0 * (1 - t) ** .82 * (1 + .10 * sin(t * 26)) + .06
    for k in range(9): i0, i1 = [round(q * 24 / 9) for q in (k, k + 1)]; m.torna(([(.3, z1)] if k == 0 else []) + [(f(i / 24), z1 + .12 + H * i / 24) for i in range(i0, i1 + 1)] + ([(0, z1 + H + .3)] if k == 8 else []), 20, ['altin', 'p:kirmizi', 'altin'][k % 3])      # yaldız ve al kuşaklar
    if L < 2:
        for i in range(120 if L == 0 else 40): t = i / (120 if L == 0 else 40); a = t * TAU * 6.5; q = f(t) + .05; top(m, q * cos(a), q * sin(a), z1 + .12 + H * t, .055, 'altin', 4)
        N = 230 if L == 0 else 90
        for i in range(N):                        # günebakan dizilişi
            t = 1 - math.sqrt(1 - .97 * (i + .5) / N); a = i * 2.39996; q = f(t) + .04; x, y, z = q * cos(a), q * sin(a), z1 + .14 + H * t; b = .13 * (1 - .4 * t); c0 = ['p:beyaz', 'p:kirmizi', 'p:gul', 'p:yaprak', 'p:beyaz', 'p:al', 'p:turkuaz'][(i * 5 + i // 7) % 7]
            if i % 3 == 0: nar(m, x, y, z, b * .85, ['p:kirmizi', 'p:turuncu', 'p:sari', 'p:mor'][(i // 3) % 4])
            else: cicek(m, x, y, z, b * 1.25, c0, a, .35)
    z = z1 + H + .2; m.torna([(.04, z), (.16, z + .12), (.2, z + .3), (.08, z + .46), (.12, z + .56), (.03, z + .72), (0, z + 1.1)], 10, 'altin'); ipler(m, z)
def nahil_el(m):                                  # tek kişinin göğsünde taşıdığı küçük nahıl; el (0, 0, 0)
    m.boru([(0, 0, -.45), (0, 0, .5)], .022, 'p:ahsap', n=5); m.torna([(.05, .42), (.17, .5), (.17, .56), (.05, .6)], 9, 'altin')
    [m.torna(q, 9, c0) for q, c0 in (([(.05, .58), (.20, .66), (.165, .94)], 'p:kirmizi'), ([(.165, .94), (.12, 1.24)], 'altin'), ([(.12, 1.24), (.07, 1.48)], 'p:kirmizi'), ([(.07, 1.48), (.03, 1.62), (0, 1.75)], 'altin'))]
    for i in range(30 if m.lod == 0 else 12): t = i / 30 if m.lod == 0 else i / 12; a = i * 2.4; q = .21 * (1 - t) + .035; nar(m, q * cos(a), q * sin(a), .68 + t * .95, .042, RENK[i % 8])
    top(m, 0, 0, 1.8, .05, 'altin')
# ---------------------------------------------------------------- yürüyen dükkânlar
def maket_sedye(m):                               # mimarların taşıdığı cami maketinin tablası: üst kotu 1,62
    for x in (-2.35, -1.2, 1.2, 2.35): m.boru([(x, -4.9, 1.40), (x, 4.9, 1.40)], .06, 'kiris', n=7, uc=True)
    for y in (-2.4, -.8, .8, 2.4): m.box(-2.5, y - .06, 1.34, 2.5, y + .06, 1.46, 'kiris', alt=True)
    m.box(-2.0, -2.9, 1.46, 2.0, 2.9, 1.60, 'ahsap', alt=True); m.box(-1.92, -2.82, 1.60, 1.92, 2.82, 1.625, 'p:krem'); q = [(-2.03, -2.93), (2.03, -2.93), (2.03, 2.93), (-2.03, 2.93)]
    for i in range(4): (x0, y0), (x1, y1) = q[i], q[(i + 1) % 4]; m.boru([(x0, y0, 1.60), (x1, y1, 1.60)], .045, 'altin', n=6)
    sacak(m, q, 1.56, .42, ['p:kirmizi', 'p:krem', 'p:mavi', 'p:krem'])
def araba_taban(m, W, L, z=.86, mat='p:al', ok=2.6):
    for y in (-L + .75, L - .75):
        m.boru([(-W - .1, y, .52), (W + .1, y, .52)], .06, 'kiris', n=6)
        for x in (-W - .12, W + .12): tekerlek(m, x, y, mat=mat)
        for x in (-W * .6, W * .6): m.box(x - .08, y - .12, .52, x + .08, y + .12, z - .14, 'kiris')
    m.box(-W, -L, z - .14, W, L, z, 'ahsap', alt=True, mat_ust='doseme'); q = [(-W, -L), (W, -L), (W, L), (-W, L)]; sacak(m, q, z - .02, .26, ['p:mavi', 'p:sari', 'p:kirmizi', 'p:sari'])
    m.boru([(0, -L, z - .25), (0, -L - ok, z - .12)], .055, 'kiris', n=6, uc=True)
    if ok > 2: m.boru([(-.85, -L - ok + .15, z + .35), (0, -L - ok + .1, z + .22), (.85, -L - ok + .15, z + .35)], .05, 'kiris', n=6, uc=True); m.boru([(0, -L - ok + .1, z - .12), (0, -L - ok + .1, z + .24)], .04, 'kiris', n=5)
def hamam(m):                                     # tekerlekli hamam (Sûrnâme): üç kemerli açık ön, kurşun kubbe, fil gözleri
    W, L, z = 1.95, 2.35, .92; araba_taban(m, W + .05, L + .05, z, 'p:kirmizi', 3.3); h = 2.35; w = W - .1; l = L - .1; k = .16
    ac = lambda u, g=.95, hh=1.85: Op(u, .02, g, hh, 'sivri', dolgu=None, derin=k, kemer=('mermer', .09, .02))
    m.duvar((-w, -l), (w, -l), z, z + h, 'cini', [ac(.62), ac(w, 1.15, 2.05), ac(2 * w - .62)], kalin=k, arka=True); m.duvar((w, -l), (w, l), z, z + h, 'cini', [ac(.9, 1.0), ac(2 * l - .9, 1.0)], kalin=k, arka=True)
    m.duvar((-w, l), (-w, -l), z, z + h, 'cini', [ac(.9, 1.0), ac(2 * l - .9, 1.0)], kalin=k, arka=True); m.duvar((w, l), (-w, l), z, z + h, 'siva', kalin=k, arka=True)
    m.box(-w, -l, z + h, w, l, z + h + .10, 'mermer', alt=True); m.box(-w - .1, -l - .1, z + h + .08, w + .1, l + .1, z + h + .17, 'altin', alt=True)
    with m.at(0, .25, z + h + .17): m.dilim(1.2, 0, .3, 'siva', n=20); m.kubbe(1.24, .3, 'p:kursun', 1.0, n=20, halka=6); alem(m, 1.28); fil(m, 1.24, .3, 1.0, 3)
    for x in (-1, 1):
        for y in (-l + .5, l - .5):
            with m.at(x * (w - .48), y, z + h + .17): m.kubbe(.44, 0, 'p:kursun', .42, n=12, halka=4); alem(m, .40, .6)
    m.box(-.6, .1, z, .6, 1.3, z + .34, 'mermer'); m.box(-w + .2, l - .75, z, w - .2, l - .16, z + .42, 'mermer')               # göbek taşı, seki
    for x in (-1.1, 1.1): kurna(m, x, l - .95, z)
    for i in range(5): x = -w + .3 + i * (2 * w - .6) / 4; m.box(x - .02, l - .22, z + 1.25, x + .02, l - .17, z + 1.9, 'p:beyaz') if i % 2 else m.box(x - .2, l - .24, z + 1.1, x + .2, l - .17, z + 1.8, 'p:kirmizi')
def kurna(m, x, y, z):
    with m.at(x, y, z): m.torna([(.16, 0), (.12, .2), (.27, .42), (.30, .5), (.24, .5), (.12, .4)], 12, 'mermer')
def alem(m, z, s=1.):
    m.torna([(.02 * s, z - .05), (.07 * s, z + .05 * s), (.09 * s, z + .14 * s), (.03 * s, z + .22 * s), (.05 * s, z + .3 * s), (.015 * s, z + .36 * s), (.0, z + .62 * s)], 8, 'altin')
def fil(m, R, z, yuk, n):
    if m.lod: return
    Rs = (R * R + yuk * yuk) / (2 * yuk)
    for k in range(n):
        for i in range(8): a = TAU * (i + .5 * (k % 2)) / 8; t = .28 + .24 * k; x = Rs * sin(t); top(m, x * cos(a), x * sin(a), z + yuk - Rs + Rs * cos(t) + .01, .075, 'p:gokce', 6)
def camci(m):                                     # camcıların arabası: yanan ocak, raflarda renkli camlar
    W, L, z = 1.45, 2.7, .86; araba_taban(m, W, L, z, 'p:al', 3.2); r = random.Random(4); m.box(-1.0, .55, z, 1.0, 2.5, z + .12, 'tas')
    with m.at(0, 1.5, z + .12):
        m.torna([(.92, 0), (.96, .5), (.90, .95), (.70, 1.38), (.42, 1.66), (.26, 1.74), (.24, 2.25), (.30, 2.27), (.30, 2.36), (.17, 2.36), (.15, 1.8)], 20, 'tugla')
        for a, zz, b in ((-90, .42, .27), (-155, .62, .17), (-25, .62, .17)):
            with m.at(0, 0, 0, a + 90):
                n = 10; P = [(b * cos(pi * i / n), -.965, zz + b * sin(pi * i / n)) for i in range(n + 1)]; P = [(-b, -.965, zz - b * .7), (b, -.965, zz - b * .7)] + P; m.fill(P, 'p:kor')
                for i in range(n): A, B = pi * i / n, pi * (i + 1) / n; q = b + .10; m.poly([(b * cos(A), -1.0, zz + b * sin(A)), (q * cos(A), -1.0, zz + q * sin(A)), (q * cos(B), -1.0, zz + q * sin(B)), (b * cos(B), -1.0, zz + b * sin(B))], 'mermer'); m.poly([(b * cos(A), -1.0, zz + b * sin(A)), (b * cos(B), -1.0, zz + b * sin(B)), (b * cos(B), -.9, zz + b * sin(B)), (b * cos(A), -.9, zz + b * sin(A))], 'p:koyu')
                m.box(-b - .1, -1.12, zz - b * .7 - .06, b + .1, -.9, zz - b * .7, 'mermer', alt=True)
    for x in (-W + .06, W - .06):                  # dört direkli raf ve gölgelik
        for y in (-L + .08, -.1, L - .08): m.box(x - .05, y - .05, z, x + .05, y + .05, z + 2.35, 'p:turkuaz')
        s = 1 if x > 0 else -1
        for zz in (z + .55, z + 1.05, z + 1.55):
            m.box(min(x, x - s * .34), -L + .05, zz - .03, max(x, x - s * .34), -.1, zz, 'ahsap', alt=True)
            for i in range(8):
                y = -L + .22 + i * .30; h = r.uniform(.2, .36); w = r.uniform(.055, .1); c0 = 'p:cam' + str(1 + r.randrange(4))
                with m.at(x - s * .17, y, zz): m.torna(r.choice([[(w * .7, 0), (w, h * .3), (w * .9, h * .5), (w * .25, h * .7), (w * .22, h * .95), (w * .4, h)], [(w * .5, 0), (w * .2, .03), (w * .2, h * .4), (w * .9, h * .6), (w, h)], [(w * .8, 0), (w * 1.1, h * .35), (w * .6, h * .6), (w * .9, h * .8)]]), 9, c0, sade=.01)
    for x0, x1 in ((-W - .15, 0), (0, W + .15)):   # açık çadır bezi: ön yarıyı örter
        a, b = (z + 2.3, z + 2.85) if x0 < 0 else (z + 2.85, z + 2.3)
        for i in range(6): y0, y1 = -L - .15 + i * .46, -L - .15 + (i + 1) * .46; q = [(x0, y0, a), (x1, y0, b), (x1, y1, b), (x0, y1, a)]; c0 = ['p:kirmizi', 'p:krem'][i % 2]; m.poly(q, c0); m.poly(q[::-1], c0)
    m.boru([(0, -L - .15, z + 2.85), (0, .1, z + 2.85)], .04, 'kiris', n=5)
    for y in (-L + .5, -L + 1.2, -L + 1.9): m.boru([(0, y, z + 2.83), (0, y, z + 2.35)], .008, 'p:koyu', n=3); kandilc(m, 0, y, z + 2.05)
def kandilc(m, x, y, z):
    with m.at(x, y, z): m.torna([(.03, 0), (.10, .10), (.06, .2), (.11, .32), (.10, .32)], 9, 'p:cam3', sade=.01)
# ---------------------------------------------------------------- seyir locası: 4 m'lik modül, üç kat
KAT = (1.15, 4.05, 6.95); TAV = 9.85
def loca(tur):
    def f(m):
        r = random.Random(tur); W = 2.0; D = 4.6; bez = [['p:kirmizi', 'p:sari', 'p:kirmizi'], ['p:mavi', 'p:kirmizi', 'p:zumrut'], ['p:kirmizi', 'p:zumrut', 'p:mavi']][tur]
        for x in (-W, W):                          # dikmeler (komşu modülle ortak: yarım)
            s = -1 if x > 0 else 1; m.box(min(x, x + s * .11), -.11, 0, max(x, x + s * .11), .11, TAV + .1, 'yesil-b')
            for y in (2.3, D): m.box(min(x, x + s * .1), y - .1, 0, max(x, x + s * .1), y + .1, TAV + (.55 if y == D else .3), 'ahsap')
            for zz in (KAT[0], KAT[1], KAT[2], TAV):  # payanda
                if m.lod == 0: m.boru([(x + s * .05, 0, zz - 1.0), (x + s * .75, 0, zz - .2)], .05, 'yesil-b', n=4)
        for i, z in enumerate(KAT):
            m.box(-W, -.14, z - .24, W, .10, z, 'yesil-b', alt=True); m.box(-W, .1, z - .08, W, D, z, 'doseme', alt=True); m.box(-W, D * .5 - .08, z - .24, W, D * .5 + .08, z - .08, 'ahsap', alt=True)
            m.box(-W, 1.9, z, W, D, z + .42, 'ahsap', mat_ust='doseme'); m.box(-W, 3.2, z + .42, W, D, z + .84, 'ahsap', mat_ust='doseme')            # basamaklı oturma
            m.box(-W, D, z - .1, W, D + .06, z + 2.7, 'al-b', alt=True)
            # korkuluk: parmaklık ve üstünden sarkan yaygı
            m.box(-W, -.06, z + .82, W, .06, z + .92, 'p:krem', alt=True); n = 14 if m.lod == 0 else 0
            for k in range(n): x = -W + (k + .5) * 2 * W / n; m.box(x - .03, -.03, z, x + .03, .03, z + .82, 'p:krem', ust=False)
            if m.lod: m.poly([(-W, 0, z), (W, 0, z), (W, 0, z + .82), (-W, 0, z + .82)], 'p:krem')
            hali = (i + tur) % 3 == 0; g = 1.15 if hali else 1.72; y0 = -.09
            if hali: P = [(-g, y0, z - .32), (g, y0, z - .32), (g, y0, z + .95), (-g, y0, z + .95)]; m.poly(P, 'hali', [(0, 0), (0, 1), (1, 1), (1, 0)]); m.poly([(-g, y0, z + .95), (g, y0, z + .95), (g, .09, z + .95), (-g, .09, z + .95)], bez[i])
            else: dalgali(m, -g, g, y0, z + .95, z - .16, bez[i])
            # kaş kemerli üst perde
            zt = (KAT[i + 1] - .24) if i < 2 else TAV; kemerli(m, W - .11, zt, .62, 'yesil-b' if i % 2 == 0 else 'al-b')
        m.box(-W, -.1, TAV - .02, W, .1, TAV + .2, 'yesil-b', alt=True); a, b = TAV + .05, TAV + .75      # saçak: öne eğik kurşun kaplı örtü
        m.poly([(-W, -1.0, a), (W, -1.0, a), (W, D + .3, b), (-W, D + .3, b)], 'kursun'); m.poly([(-W, -1.0, a - .08), (-W, D + .3, b - .08), (W, D + .3, b - .08), (W, -1.0, a - .08)], 'al-b'); m.poly([(-W, -1.0, a - .08), (W, -1.0, a - .08), (W, -1.0, a), (-W, -1.0, a)], 'p:altin2')
        if m.lod < 2: k = 10; dl = 2 * W / k; [m.poly([(-W + j * dl, -1.0, a - .06), (-W + (j + .5) * dl, -1.0, a - .42), (-W + (j + 1) * dl, -1.0, a - .06)], bez[0] if j % 2 else 'p:sari') for j in range(k)]; [m.poly([(-W + j * dl, -.99, a - .06), (-W + (j + 1) * dl, -.99, a - .06), (-W + (j + .5) * dl, -.99, a - .42)], bez[0] if j % 2 else 'p:sari') for j in range(k)]
        # alt kat: kapalı taban, kumaş kaplı
        dalgali(m, -W, W, -.02, KAT[0] - .24, 0, 'p:kirmizi' if tur != 1 else 'p:mavi')
    return f
def dalgali(m, x0, x1, y, z1, z0, mat, kat=.045, dal=.42):
    n = max(2, int((x1 - x0) / (.105 if m.lod == 0 else .6))); X = [x0 + (x1 - x0) * i / n for i in range(n + 1)]; e = lambda x, t: y - (kat * t * (.5 + .5 * sin(x * TAU / dal)) if m.lod == 0 else 0)
    for a, b in zip(X, X[1:]):
        for (za, ta), (zb, tb) in zip([(z0, 1.), (z1 - (z1 - z0) * .35, .75)], [(z1 - (z1 - z0) * .35, .75), (z1, 0.)]): m.poly([(a, e(a, ta), za), (b, e(b, ta), za), (b, e(b, tb), zb), (a, e(a, tb), zb)], mat)
def kemerli(m, W, z, h, mat, y=0.):               # iki dikme arasında kaş kemer levhası (ön ve arka)
    n = 9 if m.lod == 0 else 4; P = []
    for i in range(n + 1): t = i / n; x = -W + W * t; P.append((x, z - h * (1 - math.sqrt(max(0, 1 - (1 - t) ** 2.0))) * .92 - (.10 if t < 1 else 0)))
    for s in (1, -1):
        for (a, za), (b, zb) in zip(P, P[1:]):
            q = [(s * a, y - .04, za), (s * b, y - .04, zb), (s * b, y - .04, z), (s * a, y - .04, z)]; m.poly(q if s > 0 else q[::-1], mat); q = [(p[0], y + .04, p[2]) for p in q]; m.poly(q[::-1] if s > 0 else q, mat)
            q = [(s * a, y - .04, za), (s * a, y + .04, za), (s * b, y + .04, zb), (s * b, y - .04, zb)]; m.poly(q if s > 0 else q[::-1], 'p:altin2')
def loca_uc(y):                                   # yan perde (arkadan boşluk görünmesin); y=+1: +X ucu, merdivenli · y=−1: −X ucu
    def f(m):
        D = 4.6; bx = lambda x0, y0, z0, x1, y1, z1, mt, **k: m.box(min(y * x0, y * x1), y0, z0, max(y * x0, y * x1), y1, z1, mt, **k)
        for z in KAT: bx(-.05, 1.6, z, .05, D, z + 2.66, 'al-b', alt=True); bx(-.05, 0, z, .05, 1.6, z + .92, 'p:krem')
        bx(-.05, 0, 0, .05, D, KAT[0], 'al-b'); k = 16
        if y < 0: return
        for i in range(k): bx(.1, D - .3 - i * .26, i * KAT[1] / k + .10, 1.0, D - i * .26, i * KAT[1] / k + .16, 'ahsap', alt=True)
        for x in (.12, .98): m.boru([(x, D, 0), (x, D - .3 - k * .26, KAT[1] + .1)], .05, 'ahsap', n=4)
    return f
# ---------------------------------------------------------------- şahnişin ve saray cephesi
SK = 5.6
def sahnisin(m):                                  # saraydan meydana çıkan köşk; döşeme kotu 5,6; arka kenarı y = 0
    W, D = 3.0, 5.0; L = m.lod
    m.duvar((-W, -D), (W, -D), 0, 4.7, 'cini', [Op(W, 0, 1.7, 3.1, 'sivri', derin=.35, dolgu='k-ahsap', kemer=('mermer', .2, .03), cerceve=('mermer', .16, .03))]); m.duvar((W, -D), (W, 0), 0, 4.7, 'cini', [Op(2.5, 1.2, 1.2, 2.0, 'dik', dolgu='kafes', cerceve=('mermer', .14, .03))]); m.duvar((-W, 0), (-W, -D), 0, 4.7, 'cini', [Op(2.5, 1.2, 1.2, 2.0, 'dik', dolgu='kafes', cerceve=('mermer', .14, .03))])
    m.box(-W - .08, -D - .08, 0, W + .08, 0, .5, 'mermer'); q = lambda o: [(-W - o, -D - o), (W + o, -D - o), (W + o, 0), (-W - o, 0)]
    for a, b, za, zb, mt in ((0, .5, 4.7, 5.3, 'al-b'), (.5, .56, 5.3, 5.6, 'altin')):
        A, B = q(a), q(b)
        for i in range(3): m.poly([(*A[i], za), (*A[i + 1], za), (*B[i + 1], zb), (*B[i], zb)], mt)
    w, d = W + .5, D + .5; m.poly([(-w, -d, SK), (w, -d, SK), (w, 0, SK), (-w, 0, SK)], 'doseme'); m.poly([(-w + .4, -d + .5, SK + .01), (w - .4, -d + .5, SK + .01), (w - .4, -.6, SK + .01), (-w + .4, -.6, SK + .01)], 'hali', [(0, 0), (1, 0), (1, 1), (0, 1)])
    h = 3.3                                        # sütunlar, korkuluk, kemerler
    X = [-w + .15, -w * .36, w * .36, w - .15]; S = [(x, -d + .15) for x in X] + [(s * (w - .15), y) for s in (-1, 1) for y in (-d * .5, -.2)]
    for x, y in S: sut(m, x, y, SK, h)
    for x0, x1 in zip(X, X[1:]):
        with m.at((x0 + x1) / 2, -d + .15, 0): kemerli(m, (x1 - x0) / 2, SK + h, .75, 'al-b')
        kork(m, (x0, -d + .15), (x1, -d + .15), SK)
    for s in (-1, 1):
        for y0, y1 in ((-d + .15, -d * .5), (-d * .5, -.2)):
            with m.at(s * (w - .15), (y0 + y1) / 2, 0, 90): kemerli(m, (y1 - y0) / 2, SK + h, .75, 'al-b')
            kork(m, (s * (w - .15), y0), (s * (w - .15), y1), SK)
    m.box(-w, -d, SK + h - .02, w, 0, SK + h + .22, 'altin', alt=True); m.box(-w + .1, -d + .1, SK + h - .04, w - .1, -.1, SK + h - .03, 'p:lacivert', alt=True)
    m.poly([(-w, -.02, SK), (w, -.02, SK), (w, -.02, SK + h), (-w, -.02, SK + h)], 'p:kirmizi')                                   # arkadaki al perde
    e = 1.1; zb = SK + h + .1; cx, cy = 0, -d / 2; pr = [(1.0, 0.), (.62, .75), (.36, 1.75), (.16, 3.1), (.04, 4.4)]      # içbükey sivri külah
    R = [[(cx + sx * (w + e) * k, cy + sy * (d / 2 + e) * k, zb + z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for k, z in pr]; m.loft(R, 'kursun'); m.poly([(*p[:2], zb - .02) for p in R[0][::-1]], 'al-b')
    for i in range(4): m.boru([(*R[0][i][:2], zb + .02), (*R[0][(i + 1) % 4][:2], zb + .02)], .07, 'altin', n=5)
    with m.at(cx, cy, zb + 4.3): alem(m, 0, 2.0)
    m.box(-1.5, -d + 1.0, SK + .02, 1.5, -d + 2.7, SK + .42, 'p:kirmizi'); m.box(-1.5, -d + 1.0, SK + .30, 1.5, -d + 1.05, SK + .44, 'altin')                           # sedir
    for x in (-1.15, 1.15): m.pahli(x, -d + 2.4, SK + .42, .6, .35, .42, 'p:sari', .1)
    m.pahli(0, -d + 2.55, SK + .42, 1.3, .25, .62, 'p:lacivert', .1)
def sut(m, x, y, z, h):
    with m.at(x, y, z): m.torna([(.16, 0), (.16, .12), (.10, .2), (.085, h - .55), (.10, h - .5), (.19, h - .2), (.19, h)], 10, 'mermer')
def kork(m, a, b, z, h=.62):
    L = hypot(b[0] - a[0], b[1] - a[1]); n = max(2, int(L / .22)) if m.lod == 0 else 0; ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
    m.boru([(*a, z + h), (*b, z + h)], .05, 'altin', n=5); m.boru([(*a, z + .06), (*b, z + .06)], .04, 'yesil-b', n=4)
    for i in range(1, n): t = L * i / n; m.boru([(a[0] + ux * t, a[1] + uy * t, z), (a[0] + ux * t, a[1] + uy * t, z + h)], .022, 'yesil-b', n=4)
def saray(m):                                     # 66 m cephe: tonozlu taş set, üstünde teras, geride almaşık divanhane ve kubbeler
    H = 33.; T = 6.0; Y = 5.2; Z = 14.2; Lm = m.lod
    alt = [Op(2.2 + 4.4 * i, 0, 2.3, 3.5, 'sivri', derin=.7, dolgu='karanlik' if i % 3 else 'k-tabla', kemer=('mermer', .22, .03), uzakta=True) for i in range(15) if abs(-H + 2.2 + 4.4 * i) > 3.4] + [Op(4.4 * i, 4.15, .8, 1.15, 'dik', derin=.3, dolgu='kafes', cerceve=('mermer', .14, .03)) for i in range(1, 15) if abs(-H + 4.4 * i) > 3.4]
    m.duvar((-H, 0), (H, 0), -.5, T, 'tas', [Op(o.u, o.v + .5, o.w, o.h, o.tip, derin=o.derin, dolgu=o.dolgu, kemer=o.kemer, cerceve=o.cerceve, uzakta=o.uzakta) for o in alt]); m.duvar((H, 0), (H, 18), -.5, T, 'tas'); m.duvar((-H, 18), (-H, 0), -.5, T, 'tas')
    m.box(-H - .12, -.18, T - .12, H + .12, .3, T + .1, 'mermer', alt=True); m.poly([(-H, 0, T), (H, 0, T), (H, Y, T), (-H, Y, T)], 'doseme')
    m.box(-H, 0, T + .1, H, .22, T + .95, 'tas', mat_ust='mermer')
    n = 20; up = []
    for i in range(n): u = 1.65 + 3.3 * i; up += [Op(u, .7, 1.35, 2.3, 'dik', derin=.35, dolgu='p-osmanli', cerceve=('mermer', .16, .04)), Op(u, 3.9, 1.1, 1.9, 'sivri', derin=.25, dolgu='p-osmanli', kemer=('mermer', .13, .03))]
    m.duvar((-H, Y), (H, Y), T, Z, 'almasik', up); m.duvar((H, Y), (H, 18), T, Z, 'almasik', [Op(3, .7, 1.35, 2.3, 'dik', dolgu='p-osmanli'), Op(8, .7, 1.35, 2.3, 'dik', dolgu='p-osmanli')]); m.duvar((-H, 18), (-H, Y), T, Z, 'almasik', [Op(3, .7, 1.35, 2.3, 'dik', dolgu='p-osmanli')])
    m.silme([(-H, Y), (H, Y), (H, 18), (-H, 18)], Z, [(0, 0), (.25, .12), (.45, .3), (.45, .42)], 'mermer', lodmax=2) if False else m.box(-H - .45, Y - .45, Z - .02, H + .45, 18.4, Z + .28, 'mermer', alt=True)
    m.poly([(-H - .3, Y - .3, Z + .28), (H + .3, Y - .3, Z + .28), (H + .3, 18.2, Z + .28), (-H - .3, 18.2, Z + .28)], 'kursun')
    for i in range(9):                             # kubbeler ve aralarında bacalar (Sûrnâme'deki saray çatısı)
        x = -28.8 + 7.2 * i
        with m.at(x, 10.6, Z + .28): m.dilim(2.75, 0, .7, 'almasik', n=16); m.kubbe(2.85, .7, 'kursun', 2.1, n=20, halka=6); alem(m, 2.8, 1.1)
        if i < 8:
            with m.at(x + 3.6, 7.4, Z + .28): m.dilim(.42, 0, 2.6, 'almasik', n=8); m.torna([(.5, 2.6), (.5, 2.75), (.32, 2.8), (.32, 3.1), (.55, 3.15), (0, 3.9)], 8, 'kursun')
# ---------------------------------------------------------------- mimarların taşıdığı cami maketi, gölgelik
def cami_maket(m):                                # Süleymaniye'yi andıran ahşap/kâğıt maket: 3,3 × 5,2 m taban, 3,4 m yükseklik; ön −Y (avlu)
    k, c, a = 'p:krem', 'p:kursun', 'p:altin2'; n = m.seg(20)
    def kub(x, y, z, r, yk=.8, al=True):
        with m.at(x, y, z): m.torna([(r * 1.04, 0), (r * 1.04, r * .16), (r, r * .18)], n, k); m.kubbe(r, r * .18, c, r * yk, n=n, halka=5 if m.lod == 0 else 3); al and m.torna([(.012, r * (.16 + yk)), (.05, r * (.2 + yk) + .04), (.012, r * (.2 + yk) + .10), (0, r * (.2 + yk) + .2)], 6, a, sade=.01)
    def pen(x0, y0, x1, y1, z, h, adet, w=.10):    # koyu pencere sırası (yüzeyin 1 cm önünde)
        L = hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L; nx, ny = uy * .012, -ux * .012
        for i in range(adet if m.lod == 0 else 0): t = L * (i + .5) / adet; P = [(x0 + ux * (t + d) + nx, y0 + uy * (t + d) + ny, z + v) for d, v in ((-w / 2, 0), (w / 2, 0), (w / 2, h * .7), (0, h), (-w / 2, h * .7))]; m.poly(P, 'p:lacivert')
    m.box(-1.6, -.4, 0, 1.6, 2.5, .95, k); m.box(-1.25, -.1, .95, 1.25, 2.2, 1.35, k); m.box(-.95, .2, 1.35, .95, 1.9, 1.62, k); kub(0, 1.05, 1.62, .86)
    for s in (-1, 1): kub(0, 1.05 + s * .92, 1.18, .62, .7, False); [kub(s * 1.32, .05 + i * .5, .95, .22, .7, False) for i in range(5)]
    for x in (-.95, .95):
        for y in (.2, 1.9): m.box(x - .12, y - .12, 1.35, x + .12, y + .12, 1.78, k); kub(x, y, 1.78, .12, 1.0, False)
    for q in ((-1.6, -.4, 1.6, -.4), (1.6, -.4, 1.6, 2.5), (-1.6, 2.5, -1.6, -.4)): pen(*q, .16, .26, 9); pen(*q, .56, .24, 9)
    for q in ((-.95, .2, .95, .2), (-1.25, -.1, 1.25, -.1)): pen(*q, 1.40 if q[1] > 0 else 1.02, .18, 7, .08)
    pen(.95, .2, .95, 1.9, 1.40, .18, 6, .08); pen(-.95, 1.9, -.95, .2, 1.40, .18, 6, .08)
    m.box(-1.45, -2.5, 0, 1.45, -2.2, .55, k); m.box(-1.45, -2.2, 0, -1.15, -.4, .55, k); m.box(1.15, -2.2, 0, 1.45, -.4, .55, k); pen(-1.45, -2.5, 1.45, -2.5, .12, .28, 9, .16); pen(1.45, -2.5, 1.45, -.4, .12, .28, 6, .16); pen(-1.45, -.4, -1.45, -2.5, .12, .28, 6, .16)
    for i in range(7): kub(-1.3 + i * .433, -2.35, .55, .16, .8, False)
    for i in range(4): [kub(s * 1.3, -1.92 + i * .43, .55, .16, .8, False) for s in (-1, 1)]
    for x, y, h in ((-1.62, -.45, 3.15), (1.62, -.45, 3.15), (-1.5, -2.55, 2.55), (1.5, -2.55, 2.55)):
        with m.at(x, y, 0): m.torna([(.13, 0), (.12, .7), (.075, .85), (.07, h * .52), (.12, h * .55), (.12, h * .60), (.065, h * .60), (.062, h * .72), (.11, h * .75), (.11, h * .79), (.058, h * .79), (.055, h * .86)], 10, k); m.torna([(.075, h * .86), (0, h)], 10, c); m.torna([(.03, h - .02), (.03, h + .05), (0, h + .12)], 5, a, sade=.01)
def golgelik(m):                                  # dört direkli çizgili gölgelik, 5 × 4 m
    W, D, z = 2.5, 2.0, 2.6
    for x in (-W, W):
        for y in (-D, D): m.boru([(x, y, 0), (x, y, z + .1)], .045, 'p:ahsap', n=5); top(m, x, y, z + .18, .08, 'p:altin2'); m.boru([(x, y, z), (x * 1.5, y * 1.5, 0)], .012, 'p:ip', n=3)
    n = 10
    for i in range(n):
        x0, x1 = -W + 2 * W * i / n, -W + 2 * W * (i + 1) / n; f = lambda x, t: (x, -D + 2 * D * t, z + .55 * sin(pi * t) ** .8 - .10 * sin(pi * (x + W) / (2 * W)) * (1 - sin(pi * t)) * 0); c0 = ['p:kirmizi', 'p:krem'][i % 2]
        for j in range(6): q = [f(x0, j / 6), f(x1, j / 6), f(x1, (j + 1) / 6), f(x0, (j + 1) / 6)]; m.poly(q, c0); m.poly(q[::-1], c0)
    sacak(m, [(-W, -D), (W, -D), (W, D), (-W, D)], z, .4, ['p:kirmizi', 'p:sari'], 'p:altin2')
# ---------------------------------------------------------------- cambaz ipi, yaygı
def ip(m):                                        # X boyunca 20 m; ip kotu iki uçta 7,0, ortada 6,72
    for s in (-1, 1):
        x = s * 10.4
        for y in (-1, 1): m.boru([(x + s * .5, y * 1.9, -.2), (x, y * .10, 7.05), (x - s * .06, -y * .22, 7.75)], .085, 'kiris', n=7, uc=True)
        for zz, w in ((1.6, 1.52), (3.2, 1.10), (4.8, .68)): m.boru([(x + s * .4 * (1 - zz / 7), -w, zz), (x + s * .4 * (1 - zz / 7), w, zz)], .045, 'kiris', n=5)
        for k in range(11): zz = 1.0 + k * .55; w = 1.9 * (1 - zz / 7.4) + .04; m.boru([(x + s * .5 * (1 - zz / 7), -min(w, .34) - .0, zz), (x + s * .5 * (1 - zz / 7), min(w, .34), zz)], .02, 'kiris', n=3)
        m.boru([(x, 0, 7.05), (x + s * 7.2, 0, .1)], .03, 'p:ip', n=4); m.boru([(x + s * 7.2, 0, -.2), (x + s * 7.35, 0, .55)], .06, 'kiris', n=5); m.box(x - .25, -.4, 6.72, x + .25, .4, 6.80, 'ahsap', alt=True)
        for y in (-1, 1): m.boru([(x, 0, 6.9), (x + s * 2.4, y * 3.6, .1)], .018, 'p:ip', n=3); m.boru([(x + s * 2.4, y * 3.6, -.2), (x + s * 2.5, y * 3.75, .4)], .05, 'kiris', n=5)
        m.boru([(x, 0, 7.0), (x, 0, 9.3)], .035, 'p:kirmizi', n=5); top(m, x, 0, 9.35, .1, 'altin')
        for q in (((0, 9.2), (0, 8.55), (s * -1.25, 8.875)),): P = [(x + q[0][0], .0, q[0][1]), (x + q[1][0], .0, q[1][1]), (x + q[2][0], .1, q[2][1])]; m.poly(P, 'p:al'); m.poly(P[::-1], 'p:al')
    m.boru([(-10.4 + 20.8 * i / 16, 0, 7.0 - .28 * (1 - (2 * i / 16 - 1) ** 2)) for i in range(17)], .032, 'p:ip', n=5)
def yaygi(m): P = [(-1.1, -1.7, .025), (1.1, -1.7, .025), (1.1, 1.7, .025), (-1.1, 1.7, .025)]; m.poly(P, 'hali', [(0, 0), (1, 0), (1, 1), (0, 1)]); m.boru([(-1.1, -1.7, .015), (1.1, -1.7, .015), (1.1, 1.7, .015), (-1.1, 1.7, .015), (-1.1, -1.7, .015)], .02, 'p:kirmizi', n=3)
# ---------------------------------------------------------------- başlıklar ve elde taşınanlar
def _sarik(m, R, h, bez, kul, kh=.12):           # kalabalıkta bin kez çizilir: ~170 üçgen
    n = (12, 10, 7)[m.lod]; prof = [(.66, -.58), (.97, -.36), (.94, -.18), (1.03, .02), (.96, .28), (.70, .52), (.42, .52)]
    H = [[(R * k * (1 + .045 * sin(3 * a + 9 * z)) * cos(a), R * 1.05 * k * (1 + .045 * cos(2 * a + 11 * z)) * sin(a), h * (z + .10 * sin(a + 1.2))) for a in [TAU * i / n for i in range(n)]] for k, z in prof]; m.loft(H, bez); m.torna([(R * .46, h * .45), (R * .40, h * .5 + kh * .7), (0, h * .5 + kh * 1.1)], 8, kul, sade=.01)
def sarik(m): _sarik(m, .165, .19, 'p:beyaz', 'p:kirmizi', .05)
def sarik_y(m): _sarik(m, .16, .175, 'p:beyaz', 'p:zumrut', .07)
def sarik_s(m): _sarik(m, .15, .15, 'p:krem', 'p:mor', .05)
def mucevveze(m):                                 # divan başlığı: ak tülbent sarılı uzun silindir, tepesi al
    n = (16, 9, 6)[m.lod]; m.torna([(.115, -.12), (.15, -.09), (.155, .02), (.145, .16), (.16, .29), (.15, .335)], n, 'p:beyaz', sade=.01); m.torna([(.15, .335), (.10, .37), (0, .38)], n, 'p:kirmizi', sade=.01); m.torna([(.152, -.03), (.166, -.015), (.152, .0)], n, 'altin', sade=.01)
def zurna(m):                                     # sarık + ağızda zurna (baş kemiğine bağlı; önü −Y)
    _sarik(m, .165, .19, 'p:beyaz', 'p:kirmizi', .05); m.boru([(0, -.10, -.135), (0, -.30, -.185)], .011, 'p:koyu', n=5); m.boru([(0, -.28, -.18), (0, -.50, -.24), (0, -.60, -.265)], [.017, .024, .055], 'p:ahsap', n=8)
def boru(m):                                      # sarık + yukarı kalkık uzun boru (nefir)
    _sarik(m, .165, .19, 'p:beyaz', 'p:zumrut', .05); m.boru([(0, -.09, -.135), (0, -.75, .10), (0, -1.15, .27), (0, -1.25, .32)], [.012, .017, .03, .085], 'altin', n=9)
def nakkare(m):                                   # bele bağlı çift küçük davul (gövde kemiği)
    for x in (-.15, .15):
        with m.at(x, -.30, -.10): m.torna([(.02, -.13), (.09, -.10), (.135, .0), (.135, .03)], 12, 'altin'); m.torna([(.135, .03), (0, .035)], 12, 'p:krem'); m.torna([(.137, .0), (.143, .015), (.137, .03)], 12, 'p:kirmizi')
def ayna(m):                                      # aynacıların sırıkta taşıdığı yaldızlı altıgen ayna
    m.boru([(0, 0, -.9), (0, 0, 1.15)], .018, 'p:kirmizi', n=5); z = 1.52
    for s in (-1, 1):
        for R, y, mt in ((.42, .03, 'altin'), (.34, .036, 'p:koyu'), (.27, .042, 'altin'), (.17, .048, 'p:gokce')): P = [(R * cos(TAU * i / 6 + pi / 6), s * y, z + R * sin(TAU * i / 6 + pi / 6)) for i in range(6)]; m.poly(P if s < 0 else P[::-1], mt)
    P = [(.42 * cos(TAU * i / 6 + pi / 6), z + .42 * sin(TAU * i / 6 + pi / 6)) for i in range(6)]
    for i in range(6): a, b = P[i], P[(i + 1) % 6]; m.poly([(a[0], -.03, a[1]), (a[0], .03, a[1]), (b[0], .03, b[1]), (b[0], -.03, b[1])], 'p:kirmizi'); top(m, *(a[0], 0), a[1], .045, 'altin', 5)
def kus(m):                                       # sırıkta boyalı kuş
    m.boru([(0, 0, -.9), (0, 0, 1.2)], .018, 'p:sari', n=5); z = 1.42; c = ['p:turkuaz', 'p:mavi']
    m.boru([(0, .42, z + .12), (0, .22, z), (0, 0, z - .05), (0, -.18, z + .06), (0, -.24, z + .22), (0, -.30, z + .30)], [.02, .10, .15, .11, .065, .07], 'p:turkuaz', n=8, uc=True); m.boru([(0, -.34, z + .30), (0, -.46, z + .27)], [.03, .004], 'p:turuncu', n=5)
    for s in (-1, 1): P = [(s * .10, -.10, z + .05), (s * .55, .10, z + .50), (s * .42, .28, z + .30), (s * .10, .18, z)]; m.poly(P, 'p:mavi'); m.poly(P[::-1], 'p:mavi')
    for x in (-.12, 0, .12): P = [(x * .3, .36, z + .10), (x - .05, .92, z - .02), (x + .05, .92, z - .02)]; m.poly(P, 'p:al'); m.poly(P[::-1], 'p:al')
def denge(m):
    if m.lod == 2: m.box(-2.6, -.29, -.12, 2.6, -.25, -.08, 'p:al', alt=True); return
    m.boru([(-2.6, -.26, -.24), (-1.3, -.27, -.08), (0, -.28, -.02), (1.3, -.27, -.08), (2.6, -.26, -.24)], .021, 'p:al', n=5, uc=True); [top(m, x, -.26, -.25, .07, 'altin', 6) for x in (-2.6, 2.6)]   # cambazın denge sırığı (göğüs hizası)
def tabla(m):                                     # başta taşınan yaldızlı tepsi: şeker ve meyve
    m.torna([(.05, .02), (.36, .03), (.42, .09), (.40, .09), (.34, .05), (0, .05)], 14, 'altin', sade=.01); r = random.Random(3)
    for i in range(26 if m.lod == 0 else 9): a = i * 2.4; q = .30 * math.sqrt(i / 26 if m.lod == 0 else i / 9); nar(m, q * cos(a), q * sin(a), .10 + .22 * (1 - q / .30), .058, RENK[r.randrange(8)])
G = {'a': ((-9, -14, 5), (0, 0, 4.6), 40)}; B = {'a': ((-.8, -1.5, .6), (0, 0, 0), 34)}; E = {'a': ((-1.6, -3.4, 1.4), (0, 0, .7), 40)}
MODELLER = [
    dict(id='nahil-a', ad='Büyük nahıl, kat kat (1582)', kur=K(nahil_a), gorus=G), dict(id='nahil-b', ad='Büyük nahıl, ağaç biçimli (1582)', kur=K(nahil_b), gorus=G), dict(id='nahil-el', ad='Elde taşınan nahıl', kur=K(nahil_el, ('altin',)), gorus=E),
    dict(id='maket-sedye', ad='Cami maketi sedyesi', kur=K(maket_sedye, ('altin',)), gorus={'a': ((-6, -8, 4), (0, 0, 1.3), 40)}), dict(id='hamam', ad='Tekerlekli hamam (1582)', kur=K(hamam, ('altin', 'kiris')), gorus={'a': ((-5, -8, 3.4), (0, 0, 2), 42)}), dict(id='camci', ad='Camcı arabası (1582)', kur=K(camci, ('altin', 'kiris')), gorus={'a': ((-6, -7, 3.4), (0, 0, 1.8), 42), 'b': ((5, -6, 2.4), (0, 0.6, 1.8), 42)}),
    *[dict(id=f'loca-{"abc"[t]}', ad=f'Seyir locası modülü {"abc"[t]} (1582)', kur=K(loca(t)), gorus={'a': ((-5, -13, 5), (0, 1, 5), 46)}) for t in range(3)], dict(id='loca-uc', ad='Seyir locası yan perdesi', kur=K(loca_uc(1)), gorus={'a': ((9, -8, 5), (0, 2, 5), 46)}), dict(id='loca-uc2', ad='Seyir locası yan perdesi, öbür uç', kur=K(loca_uc(-1)), gorus={'a': ((-9, -8, 5), (0, 2, 5), 46)}),
    dict(id='sahnisin', ad='Şahnişin (1582)', kur=K(sahnisin), gorus={'a': ((-9, -17, 5), (0, -2, 6), 44)}), dict(id='saray', ad='İbrahim Paşa Sarayı, meydan cephesi (1582)', kur=K(saray), gorus={'a': ((-26, -34, 6), (0, 4, 7), 50)}),
    dict(id='cami-maket', ad='Cami maketi (1582)', kur=K(cami_maket), gorus={'a': ((-4.5, -6, 3.4), (0, 0, 1.1), 38)}), dict(id='golgelik', ad='Çizgili gölgelik', kur=K(golgelik), gorus={'a': ((-5, -8, 3), (0, 0, 1.6), 44)}),
    dict(id='ip', ad='Cambaz ipi', kur=K(ip, ('altin',)), gorus={'a': ((-6, -22, 4), (0, 0, 4), 48)}), dict(id='yaygi', ad='Yaygı', kur=K(yaygi), gorus=E),
    *[dict(id=i, ad=a, kur=K(f, ('altin',)), gorus=B) for i, a, f in (('sarik', 'Büyük sarık (16. yy)', sarik), ('sarik-y', 'Sarık, yeşil kavuklu', sarik_y), ('sarik-s', 'Sarık, küçük', sarik_s), ('mucevveze', 'Mücevveze', mucevveze), ('zurna', 'Sarık ve zurna', zurna), ('boru', 'Sarık ve boru', boru), ('nakkare', 'Nakkare', nakkare), ('tabla', 'Şeker tablası', tabla))],
    dict(id='ayna', ad='Sırıkta ayna', kur=K(ayna, ('altin',)), gorus=E), dict(id='kus', ad='Sırıkta kuş', kur=K(kus, ('altin',)), gorus=E), dict(id='denge', ad='Denge sırığı', kur=K(denge, ('altin',)), gorus={'a': ((-2, -5, 1.4), (0, 0, 0), 44)})]
BUT = {'nahil-a': (26000, 9000, 1800), 'nahil-b': (26000, 9000, 1800), 'saray': (30000, 16000, 6000), 'hamam': (16000, 9000, 4000), 'camci': (18000, 9000, 3500)}
for q in MODELLER: q['butce'] = BUT.get(q['id'], (12000, 7000, 3000)); q['kaynak'] = 'Sûrnâme-i Hümâyun ve Şehinşahnâme minyatürleri; Demirbaş 2021'
if __name__ == '__main__': uret(__file__, MODELLER)
