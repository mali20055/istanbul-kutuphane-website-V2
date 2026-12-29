"""Hipodrom'un atları indiriliyor, 1204: carceres üstündeki seki, çatal vinç, askı, kızak, yağma yığınları, sayım masası.
Yer: Bassett 2004 ve Parastaseis atları carceres üstüne koyar; sekinin biçimi, vinç ve kızak temsilîdir. Yığınlardaki eşya Niketas Khoniates (De signis) ve Clari §81–82 listelerinden.
Kit ekseni: ön -Y → sahnede +Z; sekide r:180 ile ön piste (-Z) döner."""
import sys, random
sys.dont_write_bytecode = True
from coklu import uret
from ist3d import *
V = lambda *a: Vector(a)
AGAC = {'agac': ('ahsap', dict(renk='#8A7558')), 'agac-k': ('ahsap', dict(renk='#64503C')), 'tahta': ('ahsap', dict(renk='#9A8767', en=.24)), 'halat': ('ahsap', dict(renk='#B39E78')), 'saman': ('saz', dict(renk='#C2A65E')), 'kayis': ('ahsap', dict(renk='#5A3B26')), 'demir': ('demir', {}),
        'altin': ('yaldiz', {}), 'gumus': ('yaldiz', dict(renk='#B9B7B0', leke='#7E7A72')), 'tunc': ('tunc', {}), 'ipek-k': ('bez', dict(renk='#6B2A32')), 'ipek-m': ('bez', dict(renk='#4E3A5C')), 'ipek-y': ('bez', dict(renk='#3F5E46')), 'ipek-s': ('bez', dict(renk='#C09A48')), 'bez': ('bez', dict(renk='#CDBFA0')), 'mermer': ('mermer', {}), 'levha': ('mermer-blok', {})}
def kiris(m, p, q, k, mat='agac', k2=None):
    p, q = Vector(p), Vector(q); d = (q - p).normalized(); s = d.cross(Vector((0, 0, 1))) if abs(d.z) < .95 else Vector((1, 0, 0)); s.normalize(); u = s.cross(d); a, b = k / 2, (k2 or k) / 2; L = (q - p).length
    P = [p + s * x * a + u * y * b for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; Q = [v + d * L for v in P]
    for i in range(4): j = (i + 1) % 4; w = k if i % 2 == 0 else (k2 or k); m.poly([tuple(P[i]), tuple(P[j]), tuple(Q[j]), tuple(Q[i])][::-1], mat, [(0, 0), (w, 0), (w, L), (0, L)][::-1])
    m.poly([tuple(v) for v in P], mat); m.poly([tuple(v) for v in Q[::-1]], mat)
ip = lambda m, a, b, r=.03: m.boru([Vector(a), Vector(b)], [r, r], 'halat', 6 if m.lod == 0 else 3)
ZS = 15.5; TEPE = (0, -7.4, 23.2)                                     # seki üstü ve vinç tepesi (yer = 0)
def seki(m):
    """Orta kapı kulesinin üstünü örten mermer attika ve dört at kaidesi; taban kotu 12,9."""
    m.over = dict(AGAC); x, y = 4.95, 5.15; K = dikd(-x, -y, x, y); m.prizma(K, 12.9, ZS, 'levha', ust=True, mat_ust='mermer')
    if m.lod < 2:
        m.silme(K, 12.9, [(0, -.05), (.18, 0), (.18, .16), (.06, .30), (0, .34)], 'mermer'); m.silme(K, ZS - .42, [(0, 0), (.08, .05), (.22, .22), (.26, .26), (.26, .42), (0, .43)], 'mermer')
        for i in (-3.3, -1.1, 1.1, 3.3): m.box(i - .56, -4.85, ZS, i + .56, -1.85, ZS + .26, 'mermer'); m.box(i - .46, -4.74, ZS + .26, i + .46, -1.96, ZS + 1.14, 'levha'); m.box(i - .54, -4.82, ZS + 1.14, i + .54, -1.88, ZS + 1.32, 'mermer')
        for i in range(3): m.box(-3.6 + i * 2.55, -y - .03, 13.55, -1.5 + i * 2.55, -y + .02, 14.75, 'mermer')
def vinc(m):
    """Çatal vinç: sekiden dışarı eğik iki direk, tepede makara, arkada iki gergi."""
    m.over = dict(AGAC); T_ = Vector(TEPE); n = 8 if m.lod == 0 else 5
    for q in (1, -1):
        A = V(q * 2.2, -3.9, ZS + .1); B = T_ + V(-q * .18, -.1, .55); m.boru([A, A.lerp(B, .5) + V(q * .05, 0, 0), B], [.19, .17, .12], 'agac', n, uc=True); m.box(q * 2.2 - .35, -4.35, ZS, q * 2.2 + .35, -3.45, ZS + .16, 'agac-k', alt=True)
    for t, z in ((.32, .12), (.66, .10)):
        P, Q = (V(q * 2.2, -3.9, ZS + .1).lerp(T_ + V(-q * .18, -.1, .55), t) for q in (1, -1)); kiris(m, P + (P - Q) * .08, Q + (Q - P) * .08, z)
    if m.lod < 2:
        for k in range(5): m.torna([(.23, 0), (.27, .03), (.23, .06)], 8, 'halat') if False else m.boru([T_ + V(.25 * cos(a), .2 * sin(a), .12 + .05 * k) for a in [TAU * i / 8 for i in range(9)]], [.03] * 9, 'halat', 4)
        ip(m, T_ + V(0, .1, .3), T_ + V(0, 0, -.15), .04); m.box(-.09, TEPE[1] - .2, TEPE[2] - .75, .09, TEPE[1] + .2, TEPE[2] - .15, 'agac-k', alt=True)
        with m.at(0, TEPE[1], TEPE[2] - .52): m.boru([V(-.13, 0, 0), V(.13, 0, 0)], [.21, .21], 'agac', 10, uc=True)
    for q in (1, -1): ip(m, T_ + V(0, .1, .3), (q * 3.4, 4.7, ZS + .1), .035); m.box(q * 3.4 - .12, 4.55, ZS, q * 3.4 + .12, 4.85, ZS + .3, 'agac-k')
    if m.lod < 2:                                                     # sekiye dayalı kiriş ve halat kangalı
        kiris(m, (-4.2, 1.2, ZS + .12), (-1.2, 3.6, ZS + .12), .2); [m.boru([V(3.2 + .38 * cos(TAU * i / 12), 2.2 + .38 * sin(TAU * i / 12), ZS + .06 + .075 * k) for i in range(13)], [.04] * 13, 'halat', 4) for k in range(4)]
def aski(m):
    """Atın gövdesini saran iki kuşak ve askı ipleri. Orijin atın ayak ucu; at sahnede +Z'ye bakar → kit -Y. Halka (0,0,3.35)."""
    m.over = dict(AGAC)
    for y, zc, rx, rz in ((-.42, 1.41, .385, .47), (.52, 1.42, .375, .40)):
        n = 18; P = [(rx * cos(TAU * i / n), y, zc + rz * sin(TAU * i / n)) for i in range(n)]
        for i in range(n):
            a, b = P[i], P[(i + 1) % n]; m.poly([(a[0], y - .08, a[2]), (b[0], y - .08, b[2]), (b[0], y + .08, b[2]), (a[0], y + .08, a[2])][::-1], 'bez', [(i * .15, 0), (i * .15 + .15, 0), (i * .15 + .15, .16), (i * .15, .16)][::-1])
        for q in (1, -1): ip(m, (q * rx * .96, y, zc + .12), (q * .52, y * .9, 2.5), .026); ip(m, (q * .52, y * .9, 2.5), (0, 0, 3.35), .026)
    for q in (1, -1): kiris(m, (q * .52, -.55, 2.5), (q * .52, .62, 2.5), .09, 'agac-k')
    m.boru([V(.07 * cos(a), 0, 3.38 + .07 * sin(a)) for a in [TAU * i / 8 for i in range(9)]], [.018] * 9, 'demir', 5)
def kizak(m):
    """Yük kızağı, 3,6 × 1,7 m; döşeme kotu .52, üstünde saman yatağı."""
    m.over = dict(AGAC); r = random.Random(4)
    for q in (1, -1):
        m.box(q * .7 - .11, -1.75, 0, q * .7 + .11, 1.9, .26, 'agac', alt=True); kiris(m, (q * .7, -1.7, .13), (q * .7, -2.25, .42), .2)
        for y in (-1.3, 0, 1.3): m.box(q * .7 - .08, y - .08, .26, q * .7 + .08, y + .08, .40, 'agac-k')
    for y in (-1.3, 0, 1.3): m.box(-.9, y - .09, .36, .9, y + .09, .46, 'agac-k', alt=True)
    n = 7 if m.lod == 0 else 1
    for i in range(n): a = -.84 + 1.68 * i / n; m.box(a, -1.6 + r.uniform(-.05, .05), .46, a + 1.68 / n - .02, 1.7 + r.uniform(-.05, .05), .52, 'tahta')
    for i in range(70 if m.lod == 0 else 0): a, b, c = r.uniform(-.8, .8), r.uniform(-1.5, 1.6), r.uniform(0, 180); l = r.uniform(.12, .3); d = V(cos(radians(c)) * l, sin(radians(c)) * l, r.uniform(-.02, .05)); m.boru([V(a, b, .54 + r.uniform(0, .05)) - d, V(a, b, .55 + r.uniform(0, .05)) + d], [.012, .008], 'saman', 3)
    kiris(m, (-.75, -2.18, .40), (.75, -2.18, .40), .12, 'agac-k')
def tabak(m, x, y, z, R, mat, egik=70, rot=0):
    n = 16 if m.lod == 0 else 8
    with m.at(x, y, z, rot):
        c, s = cos(radians(egik)), sin(radians(egik)); f = lambda u, v, w: (u, v * c - w * s, v * s + w * c + R * s)
        H = [[f(k * R * cos(TAU * i / n), k * R * sin(TAU * i / n), w) for i in range(n)] for k, w in ((1, .05), (.72, .0), (.3, .0))]
        for A, B in zip(H, H[1:]):
            for i in range(n): j = (i + 1) % n; m.poly([A[i], A[j], B[j], B[i]], mat); m.poly([A[j], A[i], B[i], B[j]], mat)
        m.poly(H[-1], mat)
def kadeh(m, x, y, z, s=1., mat='altin'):
    with m.at(x, y, z, 0, s): m.torna([(.075, 0), (.07, .015), (.02, .035), (.016, .07), (.032, .09), (.016, .11), (.02, .13), (.06, .16), (.075, .20), (.08, .26), (.07, .262), (.055, .19), (0, .16)], 14 if m.lod == 0 else 7, mat)
def samdan(m, x, y, z, h, mat='altin', yat=0, rot=0):
    P = [(.16, 0), (.15, .04), (.05, .10), (.03, .2), (.055, .26), (.028, .32), (.026, h * .55), (.05, h * .6), (.026, h * .65), (.024, h * .86), (.09, h * .93), (.10, h * .95), (0, h * .96)]; n = 10 if m.lod == 0 else 6
    if not yat:
        with m.at(x, y, z): m.torna(P, n, mat)
    else:
        a = radians(rot); d = V(cos(a), sin(a), 0); m.boru([V(x, y, z + .10) + d * p[1] for p in P[:-1]], [max(.012, p[0]) for p in P[:-1]], mat, n, uc=True)
def hac(m, x, y, z, h, mat='altin', rot=0, egik=0):
    with m.at(x, y, z, rot):
        f = lambda u, v, d: (u, d + v * sin(radians(egik)), v * cos(radians(egik))); Z = [(-.035, 0, .035, h), (-h * .24, h * .60, h * .24, h * .68), (-h * .14, h * .80, h * .14, h * .86)]
        for a, b, c, d in Z:
            Q = [f(a, b, -.02), f(c, b, -.02), f(c, d, -.02), f(a, d, -.02)]; R = [f(a, b, .02), f(c, b, .02), f(c, d, .02), f(a, d, .02)]; m.poly(Q, mat); m.poly(R[::-1], mat)
            for i in range(4): j = (i + 1) % 4; m.poly([Q[j], Q[i], R[i], R[j]], mat)
def rulo(m, x, y, z, L, R, mat, rot=0): d = V(cos(radians(rot)), sin(radians(rot)), 0) * L / 2; m.boru([V(x, y, z + R) - d, V(x, y, z + R) + d], [R, R], mat, 10 if m.lod == 0 else 5, uc=True)
def sandik(m, x, y, z, w, d, h, rot, dolu=None, mat='agac-k'):
    r = random.Random(int(x * 100) + 7)
    with m.at(x, y, z, rot):
        t = .04; [m.box(*b, mat) for b in ((-w, -d, 0, w, -d + t, h), (-w, d - t, 0, w, d, h), (-w, -d, 0, -w + t, d, h), (w - t, -d, 0, w, d, h))]; m.box(-w, -d, .01, w, d, h * .72 if dolu else .04, dolu or mat)
        for u in (-w * .6, w * .6): m.box(u - .03, -d - .012, 0, u + .03, -d, h, 'demir')
        kiris(m, (-w, d, h + .28), (w, d, h + .28), .04, mat, .58)
        if dolu and m.lod == 0:
            for i in range(26): u, v_ = r.uniform(-w + .08, w - .08), r.uniform(-d + .08, d - .08); m.torna([(.03, 0), (.03, .008), (0, .009)], 6, dolu) if False else m.box(u - .03, v_ - .03, h * .70, u + .03, v_ + .03, h * .72 + r.uniform(.01, .07), dolu)
def ganimet_a(m):
    """Kilise eşyası ve kumaş yığını, ~4,5 × 3 m."""
    m.over = dict(AGAC); r = random.Random(11); m.box(-2.3, -1.5, 0, 2.2, 1.5, .02, 'ipek-k')
    sandik(m, -1.5, .5, .02, .55, .34, .42, 8, 'altin'); sandik(m, 1.35, .7, .02, .5, .32, .4, -14, 'gumus'); sandik(m, .1, 1.0, .02, .62, .34, .5, 3, 'ipek-m'); sandik(m, -1.45, .55, .46 if False else .02, .0, .0, .0, 0) if False else None
    for i, (x, y, z, L, R, c, a) in enumerate(((-.3, .15, 0, 1.6, .15, 'ipek-m', 8), (-.25, .47, 0, 1.55, .14, 'ipek-s', 5), (-.3, .3, .26, 1.5, .14, 'ipek-y', 10), (1.7, -.35, 0, 1.3, .13, 'ipek-k', 65), (1.95, -.2, 0, 1.25, .12, 'ipek-s', 70), (-2.0, -.55, 0, 1.2, .14, 'ipek-y', 100))): rulo(m, x, y, z + .02, L, R, c, a)
    for x, y, h, k in ((-1.0, -.35, 1.25, 'altin'), (.75, .15, 1.5, 'gumus'), (1.0, -.05, 1.35, 'altin'), (-2.1, .3, 1.1, 'gumus')): samdan(m, x, y, .02, h, k)
    samdan(m, -.6, -1.15, .02, 1.2, 'altin', 1, 12); samdan(m, .4, -1.0, .02, 1.0, 'gumus', 1, 160)
    for x, y, s in ((-.55, -.55, 1.3), (-.3, -.75, 1.1), (.0, -.6, 1.4), (.25, -.45, 1.0), (-1.4, -.75, 1.2), (.62, -.7, 1.15), (1.15, -.75, 1.3), (-.75, -.85, 1.0)): kadeh(m, x, y, .02, s, r.choice(('altin', 'altin', 'gumus')))
    for x, y, R, a, c in ((-.9, .12, .30, -8, 'gumus'), (.35, .62, .36, 6, 'altin'), (1.5, .28, .28, 14, 'gumus'), (-1.75, .1, .24, -20, 'altin')): tabak(m, x, y, .02, R, c, 74, a)
    for x, y, R, c in ((.9, -1.05, .26, 'gumus'), (-1.7, -1.05, .30, 'altin')): tabak(m, x, y, .06, R, c, 0)
    hac(m, .1, .62, .5, 1.5, 'altin', 4, 12); hac(m, -1.9, .85, .02, 1.7, 'gumus', -10, 16)
    for x, y, w, h, a in ((.95, .98, .34, .85, -6), (-.75, 1.02, .30, .7, 10)):   # ikona: çerçeve ve altın zemin
        with m.at(x, y, .02, a): m.box(-w, -.02, .42, w, .03, .42 + h, 'agac-k', alt=True); m.box(-w + .05, -.035, .47, w - .05, -.02, .37 + h, 'altin', alt=True); m.torna([(.0, 0), (0, 0)], 3, 'altin') if False else m.box(-.11, -.045, .55, .11, -.035, .72 + h * .25, 'ipek-m', alt=True)
def ganimet_b(m):
    """Metal ve mermer yığını: bakır levhalar, kapı kanadı, kandiller, sütun başlığı, kırık tunç parçalar."""
    m.over = dict(AGAC); r = random.Random(21)
    for i in range(9 if m.lod == 0 else 3):
        with m.at(-1.1 + r.uniform(-.08, .08), .3 + r.uniform(-.06, .06), .02 + .05 * i, r.uniform(-9, 9)): m.box(-.75, -.5, 0, .75, .5, .035, 'tunc', alt=True)
    sandik(m, 1.1, .8, .02, .6, .34, .45, 6, 'tunc'); samdan(m, .55, 1.0, .02, 1.6, 'tunc'); samdan(m, 1.75, 1.05, .02, 1.35, 'tunc')
    for x, y, R in ((.2, -.4, .28), (.75, -.55, .24), (.45, -.05, .3)): m.box(x - R, y - .04, .02, x + R, y + .04, .10, 'tunc') if False else None; [kadeh(m, x, y, .02, 2.2, 'tunc')]
    for i, (x, y, h, a) in enumerate(((-.2, -1.0, 1.4, 20), (-.9, -.75, 1.2, -15), (.9, -1.05, 1.5, 170))): samdan(m, x, y, .02, h, 'tunc', 1, a)
    with m.at(-2.0, -.4, .02, 20): m.torna([(.26, 0), (.26, .06), (.22, .10), (.24, .3), (.36, .52), (.40, .56)], 12 if m.lod == 0 else 6, 'mermer'); m.box(-.40, -.40, .56, .40, .40, .66, 'mermer')
    m.boru([V(-2.4, 1.0, .2), V(.1, 1.35, .2)], [.2, .18], 'mermer', 12 if m.lod == 0 else 6, uc=True); rulo(m, 2.1, -.3, .02, 1.4, .13, 'ipek-k', 80); sandik(m, 2.0, .6, .02, .5, .32, .4, 20, 'tunc')
def masa(m):
    """Sayım masası: tahta masa, defter, terazi, para yığınları, mum."""
    m.over = dict(AGAC); m.box(-.95, -.42, .74, .95, .42, .80, 'tahta', alt=True)
    for x in (-.78, .78): kiris(m, (x, -.36, 0), (x, .36, .74), .07, 'agac-k'); kiris(m, (x, .36, 0), (x, -.36, .74), .07, 'agac-k')
    kiris(m, (-.78, 0, .36), (.78, 0, .36), .06, 'agac-k'); m.box(-.95, -.43, .55, .95, -.41, .80, 'ipek-k', alt=True)
    with m.at(-.2, .05, .80, 6): m.box(-.24, -.17, 0, .24, .17, .035, 'kayis'); m.box(-.23, -.16, .035, -.01, .16, .05, 'bez'); m.box(.01, -.16, .035, .23, .16, .05, 'bez')
    r = random.Random(2)
    for i in range(12 if m.lod == 0 else 4): x, y = .35 + .11 * (i % 4), -.22 + .11 * (i // 4); m.torna([(.035, .80), (.035, .80 + r.uniform(.03, .12))], 8, 'altin', ust=True) if False else m.box(x - .032, y - .032, .80, x + .032, y + .032, .80 + r.uniform(.03, .11), 'altin')
    kiris(m, (.62, .28, .80), (.62, .28, 1.30), .025, 'tunc'); kiris(m, (.38, .28, 1.27), (.86, .28, 1.27), .02, 'tunc')
    for q in (-1, 1): x = .62 + q * .23; [m.boru([V(x, .28, 1.27), V(x + .08 * cos(a), .28 + .08 * sin(a), 1.0)], [.004, .004], 'tunc', 3) for a in (0, 2.1, 4.2)]; tabak(m, x, .28, .98, .09, 'tunc', 0)
    kadeh(m, -.68, .15, .80, .9, 'gumus'); m.torna([(.028, .80), (.026, 1.0), (0, 1.0)], 7, 'bez') if False else m.box(-.52, .22, .80, -.47, .27, .98, 'bez')
def halat_birim(m):
    m.over = dict(AGAC); n = 7; P = [[(cos(TAU * i / n), sin(TAU * i / n), z) for i in range(n)] for z in (0., 1.)]
    for i in range(n): j = (i + 1) % n; m.poly([P[0][i], P[0][j], P[1][j], P[1][i]], 'halat', [(i / n * .3, 0), ((i + 1) / n * .3, 0), ((i + 1) / n * .3, 1), (i / n * .3, 1)])
B = (60000, 30000, 12000)
MODELLER = [dict(id='seki', ad='Carceres sekisi', kur=seki, gorus={'a': ((-12, -24, 6), (0, 0, 14), 50)}), dict(id='vinc', ad='Çatal vinç', kur=vinc, gorus={'a': ((-12, -22, 14), (0, -2, 19), 50)}), dict(id='aski', ad='At askısı', kur=aski, gorus={'a': ((3, -4, 2), (0, 0, 1.8), 45)}),
            dict(id='kizak', ad='Yük kızağı', kur=kizak, gorus={'a': ((3, -4, 2), (0, 0, .3), 45)}), dict(id='ganimet-a', ad='Kilise eşyası yığını', kur=ganimet_a, gorus={'a': ((1, -5, 2.2), (0, 0, .5), 45)}), dict(id='ganimet-b', ad='Tunç ve mermer yığını', kur=ganimet_b, gorus={'a': ((1, -5, 2.2), (0, 0, .5), 45)}),
            dict(id='masa', ad='Sayım masası', kur=masa, gorus={'a': ((1, -2.4, 1.8), (0, 0, .8), 45)}), dict(id='halat', ad='Halat, 1 m', kur=halat_birim)]
for q in MODELLER: q['butce'] = B; q['kaynak'] = 'Niketas Khoniates, De signis; Robert de Clari §81–82; düzenek temsilî'
if __name__ == '__main__': uret(__file__, MODELLER)
