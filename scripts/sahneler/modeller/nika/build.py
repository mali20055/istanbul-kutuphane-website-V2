"""Nika Ayaklanması, 532: podyumdan piste inen basamak, Nekra kapısı, yanan eski Ayasofya (415 bazilikası), sıralardan yığılmış barikat, locadaki kürsü.
Kaynak: Prokopios, Savaşlar 1.24; Khronikon Paskhale; 415 kilisesi için Schneider kazısı (giriş revağı) ve R. Mainstone, Hagia Sophia (1988): biçim beş nefli bazilika, ölçü ~52 × 75 m, yükseklik tahmin.
Kit ekseni: ön -Y, Z yukarı → sahnede ön +Z."""
import sys, random; sys.dont_write_bytecode = True
import bpy
from math import *
from mathutils import Euler, Vector, Matrix
from coklu import uret
from ist3d.model import Op
MZ = {'tas': ('mermer-blok', dict(renk='#CFC6B4')), 'levha': ('mermer-levha', {}), 'dosem': ('mermer-doseme', {}), 'siva': ('siva-eski', dict(renk='#A08C74')), 'is': ('siva', dict(renk='#3A3029', leke=.3)),
      'duvar': ('siva-eski', dict(renk='#8A7560')), 'kiremit': ('kiremit-roma', dict(renk='#8A5540')), 'komur': ('ahsap', dict(renk='#1E1814')), 'tahta': ('ahsap', dict(renk='#8A6A48')), 'tahta2': ('ahsap', dict(renk='#6B4E31')),
      'mor': ('siva', dict(renk='#5A2A4A', leke=.08)), 'yaldiz': ('yaldiz', {}), 'karanlik': ('karanlik', {})}
def temel(m): m.over = dict(MZ)

def merdiven(m):
    """6 m eninde taş basamak: arka yüzü (y=0) podyuma dayanır, öne 4,6 m iner; iki yanında alçak korkuluk duvarı."""
    temel(m); n = 14 if m.lod == 0 else 7; h, g = 2.5 / n, 4.2 / n
    m.box(-3, -.5, 0, 3, .2, 2.5, 'tas', mat_ust='dosem')
    for i in range(n): m.box(-3, -.5 - g * (i + 1), 0, 3, -.5 - g * i, 2.5 - h * (i + 1) + .001, 'tas') if i < n - 1 else None
    for s in (-1, 1):
        a, b = sorted((s * 3, s * 3.42)); P = [(.2, 0), (.2, 3.0), (-.5, 3.0), (-4.9, .55), (-4.9, 0)]
        for x, d in ((a, 1), (b, -1)): Q = [(x, y, z) for y, z in P]; m.poly(Q[::-1] if d > 0 else Q, 'tas')
        for (y0, z0), (y1, z1) in zip(P[1:], P[2:]): m.poly([(a, y0, z0), (a, y1, z1), (b, y1, z1), (b, y0, z0)], 'tas')

def nekra(m):
    """Podyumun önüne taşan kemerli geçit: 5,2 m enli taş alın, 3 m'lik kemer, içi karanlık. Dip, podyum yüzünün (y = 0) önünde biter."""
    temel(m); W = 2.6; Y = -2.4; D = 2.6; DIP = -.35
    m.duvar((-W, Y), (W, Y), 0, 4.5, 'levha', [Op(W, 0, 3.0, 3.5, 'kemer', derin=1.0, dolgu=None, cerceve=('tas', .3, .06))], kalin=1.0)
    for p, q in (((W, Y), (W, D)), ((W, D), (-W, D)), ((-W, D), (-W, Y))): m.duvar(p, q, 0, 4.5, 'levha')
    m.poly([(-W, Y, 4.5), (W, Y, 4.5), (W, D, 4.5), (-W, D, 4.5)], 'dosem')
    if m.lod < 2: m.silme([(-W, D), (-W, Y), (W, Y), (W, D)], 4.1, [(0, 0), (.05, .04), (.18, .22), (.18, .4), (0, .41)], 'tas', kapali=False)
    # tonoz içi: iki yan, tavan, karanlık dip
    y0, y1 = Y + 1., DIP; R = 1.5; k = 8; K = [(-R, 0)] + [(-R * cos(pi * i / k), 2.0 + R * sin(pi * i / k)) for i in range(k + 1)] + [(R, 0)]
    for (x0, z0), (x1, z1) in zip(K, K[1:]): m.poly([(x0, y0, z0), (x1, y0, z1), (x1, y1, z1), (x0, y1, z0)][::-1], 'karanlik' if z1 > 2.6 or z0 > 2.6 else 'siva')
    m.poly([(x, y1, z) for x, z in K], 'karanlik'); m.poly([(x, y1, z) for x, z in K][::-1], 'karanlik')
    # içeri doğru açılmış iki ahşap kanat
    for s in (-1, 1): m.box(s * 1.42 - .05, y0 + .02, 0, s * 1.42 + .05, y1 - .02, 2.6, 'tahta2')

def kilise(m):
    """Yanan bazilika, uzun yanı -Y'ye bakar: dış neflerin çatısı yer yer çökmüş, orta nefin çatısından yalnız kömürleşmiş makaslar kalmış."""
    temel(m); r = m.rng; L, A, N = 37.5, 26., 8.5; H1, H2, H3, H4 = 10.5, 16.5, 25., 32.
    # dış duvarlar ve pencereler
    pen = lambda n, w, h, v, L2: [Op(L2 * (i + .5) / n, v, w, h, 'kemer', dolgu='karanlik', derin=.5) for i in range(n)]
    for s in (-1, 1):
        p, q = ((-L, -A), (L, -A)) if s < 0 else ((L, A), (-L, A)); m.duvar(p, q, 0, H1, 'duvar', pen(13, 2.2, 5., 3.2, 2 * L))
        p, q = ((-L, s * N), (L, s * N)) if s < 0 else ((L, s * N), (-L, s * N)); m.duvar(p, q, H2 - 6, H3, 'siva', [Op(2 * L * (i + .5) / 13, 8., 2.6, 5.0, 'kemer', dolgu=None) for i in range(13)], kalin=1., arka=True)
        # yan nef çatısı: sekiz dilim, bazıları çökmüş
        for i in range(10):
            x0, x1 = -L + 7.5 * i, -L + 7.5 * (i + 1); a, b = (s * A, H1), (s * N, H2)
            if (i * 7 + (3 if s > 0 else 0)) % 10 in (1, 2, 6):
                for j in range(4): x = x0 + 1 + 1.9 * j; m.boru([Vector((x, a[0], a[1] + .1)), Vector((x + r.uniform(-.4, .4), b[0] * (1 if j % 2 else 1.7), b[1] - (0 if j % 2 else 2.8)))], .22, 'komur', 4)
            else: P = [(x0, a[0] * 1.02, a[1]), (x1, a[0] * 1.02, a[1]), (x1, b[0], b[1]), (x0, b[0], b[1])]; m.poly(P if s < 0 else P[::-1], 'kiremit'); m.poly((P if s > 0 else P[::-1]), 'komur')
    # batı alnı (kit -X) ve doğu alnı: üçgen kalkanlı
    for s in (-1, 1):
        p, q = ((-L, A), (-L, -A)) if s < 0 else ((L, -A), (L, A)); U = lambda y: (A - y) if s < 0 else (y + A)
        T = [(0, H1), (A - N, H2), (A - N, H3), (A, H4 - (2.5 if s < 0 else 0)), (A + N, H3), (A + N, H2), (2 * A, H1)]
        m.duvar(p, q, 0, H1, 'duvar', [Op(A, 0, 4.4, 8, 'kemer', dolgu='karanlik'), Op(A - 14, 0, 3, 6, 'kemer', dolgu='karanlik'), Op(A + 14, 0, 3, 6, 'kemer', dolgu='karanlik')] if s < 0 else (), kalin=1., arka=True, tepe=T[::-1])
    if m.lod < 2:                                                         # apsis
        with m.at(L, 0, 0, 0): m.dilim(8., 0, 18, 'duvar', (), -90, 90, 12); m.kubbe(8., 18, 'komur', 5.5, a0=-90, a1=90)
    # orta nef: kömürleşmiş makaslar, doğuda kalan çatı parçası
    for i in range(15):
        x = -L + 2.5 + 5 * i
        if i in (4, 5, 9): continue
        t = .28; eg = r.uniform(-.6, .6)
        for s in (-1, 1): m.boru([Vector((x, s * N, H3)), Vector((x + eg, 0, H4 - .4 - (3 if i in (3, 8) else 0)))], t, 'komur', 4)
        if i % 3: m.boru([Vector((x, -N, H3 + .1)), Vector((x, N, H3 + .1))], t, 'komur', 4)
    for x0, x1 in ((17.5, 32.5), (-32.5, -25)):
        for s in (-1, 1): P = [(x0, s * (N + .7), H3 - .4), (x1, s * (N + .7), H3 - .4), (x1 - r.uniform(0, 2.5), 0, H4), (x0 + r.uniform(0, 2.5), 0, H4)]; m.poly(P if s < 0 else P[::-1], 'kiremit'); m.poly(P if s > 0 else P[::-1], 'komur')
    m.box(-L, -A, .02, L, A, .3, 'is')

def kalas(m, p, L, w, h, yaw=0, pitch=0, roll=0, mat='tahta'):
    R = Euler((radians(roll), radians(pitch), radians(yaw))).to_matrix(); c = Vector(p); a, b, d = L / 2, w / 2, h / 2
    V = [c + R @ Vector((x, y, z)) for x, y, z in ((-a, -b, -d), (a, -b, -d), (a, b, -d), (-a, b, -d), (-a, -b, d), (a, -b, d), (a, b, d), (-a, b, d))]
    for q in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)): m.poly([V[i] for i in q], mat)
def barikat(m):
    """Tribünden sökülmüş ahşap sıralar ve kalaslar: 6 m'lik yığın, ~1,7 m."""
    temel(m); r = random.Random(11); n = (46, 26, 10)[m.lod]
    for i in range(n):
        t = i / n; x = r.uniform(-2.7, 2.7); y = r.uniform(-1.1, 1.1) * (1 - .6 * t); z = .12 + 1.35 * t * (1 - abs(x) / 5) * (1 - .4 * abs(y))
        k = r.random(); kalas(m, (x, y, z + .1), r.uniform(1.6, 2.8), .30 if k < .6 else .12, .05 if k < .6 else .1, r.uniform(-60, 60), r.uniform(-28, 28), r.uniform(-30, 30), 'tahta' if r.random() < .6 else 'tahta2')
    for i in range((6, 4, 2)[m.lod]): kalas(m, (-2.4 + .95 * i, r.uniform(-.5, .3), .9), r.uniform(1.9, 2.5), .11, .11, r.uniform(-30, 30), r.uniform(-78, -48) * (1 if i % 2 else -1), 0, 'tahta2')
def sira(m):
    """Devrik ahşap sıra ve birkaç kırık kalas."""
    temel(m); kalas(m, (0, 0, .26), 2.6, .34, .05, 0, 0, 68); kalas(m, (-.9, .16, .16), .4, .3, .05, 90, 0, 0, 'tahta2'); kalas(m, (.9, .16, .16), .4, .3, .05, 90, 0, 0, 'tahta2')
    kalas(m, (.4, -.9, .04), 1.7, .2, .05, 34, 0, 0, 'tahta2'); kalas(m, (-1.0, -.7, .07), 1.1, .16, .05, -48, 4, 0)
def kursu(m):
    """Loca kürsüsü: mor örtülü, iki basamaklı."""
    temel(m); m.box(-1.5, -.9, 0, 1.5, .9, .55, 'mor'); m.box(-1.1, -1.25, 0, 1.1, -.9, .28, 'mor'); m.box(-1.52, -.92, .47, 1.52, -.88, .55, 'yaldiz', alt=True)

def kalkan(zemin):
    def k(m):
        """Geç Roma oval kalkanı (1,15 × 0,85 m, hafif bombeli): boyalı zemin, açık halka, tunç göbek ve kenar. Orijin tutamak."""
        temel(m); m.over.update({'zemin': ('ahsap-boyali', dict(renk=zemin)), 'halka': ('ahsap-boyali', dict(renk='#C7A765')), 'gobek': ('tunc', dict(renk='#9A7A44'))})
        n = (20, 12, 8)[m.lod]; H = [(0., 'gobek'), (.17, 'zemin'), (.52, 'halka'), (.66, 'zemin'), (.93, 'gobek'), (1., None)]; dz = lambda q: -.10 * (1 - q * q) - (.05 if q < .1 else 0)
        P = lambda q, i: (.425 * q * cos(2 * pi * i / n), dz(q) - .05, .575 * q * sin(2 * pi * i / n))
        for (a, mat), (b, _) in zip(H, H[1:]):
            for i in range(n):
                q = [P(a, i), P(a, i + 1), P(b, i + 1), P(b, i)] if a else [P(0, 0), P(b, i + 1), P(b, i)]; m.poly(q[::-1], mat)
        for i in range(n):
            if i % (n // 4) == 0 and m.lod < 2:                              # göbekten açılan dört ışın
                a = 2 * pi * (i + n / 8) / n; e = .10; U = lambda q, t: (.425 * q * cos(a + t), dz(q) - .058, .575 * q * sin(a + t)); m.poly([U(.18, -e * 1.6), U(.51, -.02), U(.51, .02), U(.18, e * 1.6)], 'halka')
        m.poly([P(1, i) for i in range(n)][::-1], 'tahta2') if False else m.poly([(x, -.045, z) for x, _, z in (P(1, i) for i in range(n))][::-1], 'tahta2')
    return k
def ortu(m):
    """Loca korkuluğundan sarkan mor örtü, altın şeritli."""
    temel(m); m.box(-2.3, -.03, 0, 2.3, .03, 1.15, 'mor', alt=True)
    for z0, z1 in ((.06, .16), (.95, 1.05)): m.box(-2.3, -.045, z0, 2.3, -.031, z1, 'yaldiz', alt=True)
    for x in (-1.5, 0, 1.5): m.poly([(x, -.046, .32), (x + .24, -.046, .55), (x, -.046, .78), (x - .24, -.046, .55)], 'yaldiz')

K = 'Prokopios, Savaşlar 1.24'
MODELLER = [
    dict(id='merdiven', ad='Podyumdan piste inen basamak', kur=merdiven, gorus={'a': ((-6, -10, 4), (0, -2, 1), 40)}), dict(id='nekra', ad='Nekra kapısı (temsilî)', kur=nekra, gorus={'a': ((-5, -10, 2), (0, 0, 2), 40)}),
    dict(id='kilise', ad='Yanan eski Ayasofya, 532', kur=kilise, gorus={'a': ((-30, -130, 20), (0, 0, 14), 40)}), dict(id='barikat', ad='Sıralardan barikat', kur=barikat, gorus={'a': ((-5, -7, 2.4), (0, 0, .7), 40)}),
    dict(id='sira', ad='Devrik sıra', kur=sira, gorus={'a': ((-3, -4, 2), (0, 0, .2), 40)}), dict(id='kalkan-a', ad='Oval kalkan, kızıl', kur=kalkan('#7A2A20'), gorus={'a': ((-.8, -2, .4), (0, 0, 0), 36)}), dict(id='kalkan-b', ad='Oval kalkan, yeşil', kur=kalkan('#2F5148'), gorus={'a': ((-.8, -2, .4), (0, 0, 0), 36)}), dict(id='ortu', ad='Loca örtüsü', kur=ortu, gorus={'a': ((-1.5, -5, 1), (0, 0, .5), 40)}),
    dict(id='kursu', ad='Loca kürsüsü', kur=kursu, gorus={'a': ((-3, -5, 2), (0, 0, .2), 40)}),
]
for q in MODELLER: q.setdefault('butce', (30000, 12000, 6000)); q.setdefault('kaynak', K)
if __name__ == '__main__': uret(__file__, MODELLER)
