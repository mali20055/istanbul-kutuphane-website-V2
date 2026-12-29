"""Dikilitaş'ın dikilişi, 390: kaide, taş, kaldırma kulesi, toprak rampa, bocurgat, kürsü.
Taş ve kaide ölçüsü kit/govdeler/theodosius_dikilitasi.py ile aynı (taş 18,54 m; kaide üstü 5,95 m + tunç küpler 0,52 m).
Kule, rampa ve bocurgat temsilîdir: kaidenin kabartması yatan taşı, halatları ve bocurgat çeviren işçileri gösterir, düzeneğin ölçüsünü vermez.
Eksen: kit ön -Y → sahnede +Z (carceres). Taş kit -Y yanına yatık durur (sahnede r:180 ile -Z), kule kaidenin iki yanındadır."""
import sys
sys.dont_write_bytecode = True
from coklu import uret
from ist3d import *
import govdeler; sys.path.insert(0, govdeler.__path__[0])
from govdeler import yukle
import random
TASY = 5.95 + .52
def _sade(m, kal):
    for k in list(m.parts):
        if (k == 'dikilitas') != kal: del m.parts[k]
def kaide(m): yukle('theodosius_dikilitasi').kur(m); _sade(m, False)
def tas(m):                                                            # orijin: alt yüzün ortası; +Z taşın boyu
    with m.at(0, 0, -TASY): yukle('theodosius_dikilitasi').kur(m)
    _sade(m, True)
    m.over['agac'] = ('ahsap', dict(renk='#7C6850')); m.over['halat'] = ('ahsap', dict(renk='#A89470'))
    with m.part('sargi'):                                              # halatların bağlandığı ağaç kuşaklar
        for z in (1.2, 6.2, 11.2, 14.2):
            w = 1.225 - .325 * z / 16.55 + .02; b = .24
            for s in (-1, 1): m.box(-w - b - .12, s * (w + b / 2) - b / 2, z, w + b + .12, s * (w + b / 2) + b / 2, z + .26, 'agac', alt=True)
            for s in (-1, 1): m.box(s * (w + b / 2) - b / 2, -w - .02, z + .02, s * (w + b / 2) + b / 2, w + .02, z + .24, 'agac', alt=True)
            if m.lod == 0:
                for k in range(3):
                    e = w + b + .03; q = z - .16 - .07 * k; e2 = w + .03
                    m.boru([Vector((x * e2, y * e2, q)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1))], [.035] * 5, 'halat', 5)

def kiris(m, p, q, k, mat='agac', k2=None):
    """İki nokta arasında dört köşe kiriş."""
    p, q = Vector(p), Vector(q); d = (q - p).normalized(); s = d.cross(Vector((0, 0, 1))) if abs(d.z) < .95 else Vector((1, 0, 0)); s.normalize(); u = s.cross(d); a, b = k / 2, (k2 or k) / 2; L = (q - p).length
    P = [p + s * x * a + u * y * b for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; Q = [v + d * L for v in P]
    for i in range(4): j = (i + 1) % 4; w = k if i % 2 == 0 else (k2 or k); m.poly([tuple(P[i]), tuple(P[j]), tuple(Q[j]), tuple(Q[i])][::-1], mat, [(0, 0), (w, 0), (w, L), (0, L)][::-1])
    m.poly([tuple(v) for v in P], mat); m.poly([tuple(v) for v in Q[::-1]], mat)
AGAC = {'agac': ('ahsap', dict(renk='#8C7860')), 'agac-koyu': ('ahsap', dict(renk='#6B5844')), 'tahta': ('ahsap', dict(renk='#9C8A70', en=.28)), 'halat': ('ahsap', dict(renk='#A89470')), 'demir-k': ('demir', {}), 'toprak-r': ('toprak', dict(renk='#A58A62'))}
H = 27.; XK = 3.75; YK = 4.3                                           # kule yarı eni (X) ve yarı derinliği (Y); taş +Z (kit -Y) yanından girer
def kule(m):
    m.over = dict(AGAC); r = random.Random(4); K = [0, 6.8, 13.4, 20., H - .6]; ince = m.lod == 0
    e = lambda z: 1 + .16 * (1 - z / H)                                # aşağıya doğru açılır
    N = lambda sx, sy, z: (sx * XK * e(z) * (1 if sx else 0), sy * YK * e(z), z)
    for sx in (-1, 1):
        for sy in (-1, 0, 1): kiris(m, N(sx, sy, 0), N(sx, sy, H), .44 if sy else .36)
        for a, b in zip(K, K[1:]):
            kiris(m, N(sx, -1.08, b), N(sx, 1.08, b), .32)
            for y0, y1 in ((-1, 0), (0, 1)):
                s = 1 if (y0 + (K.index(a) % 2)) % 2 else -1; p, q = (y0, y1) if s > 0 else (y1, y0); kiris(m, N(sx * 1.03, p, a + .2), N(sx * 1.03, q, b - .1), .22)
                if m.lod < 2: kiris(m, N(sx * .97, q, a + .2), N(sx * .97, p, b - .1), .2)
        for z in K[1:-1]:                                              # yan iş platformları ve korkuluk
            x0, x1 = sorted((sx * XK * e(z) + sx * .1, sx * XK * e(z) + sx * 1.75)); yl = YK * e(z)
            if ince:
                y = -yl
                while y < yl - .05: w = min(.28, yl - y); m.box(x0 + r.uniform(-.05, .02), y, z + .17, x1 + r.uniform(-.06, .06), y + w - .02, z + .235, 'tahta', alt=True); y += .28
            else: m.box(x0, -yl, z + .17, x1, yl, z + .235, 'tahta', alt=True)
            xd = sx * (XK * e(z) + 1.62)
            for y in (-1, -.33, .33, 1): kiris(m, (sx * XK * e(z), y * yl * .97, z - 1.3), (xd, y * yl * .97, z + .1), .13); kiris(m, (xd, y * yl * .97, z + .2), (xd, y * yl * .97, z + 1.25), .09)
            for q in (.7, 1.2): kiris(m, (xd, -yl, z + q), (xd, yl, z + q), .07)
        if m.lod < 2:                                                  # seyyar merdivenler
            for i, (a, b) in enumerate(zip(K[:-2], K[1:-1])):
                y0 = (-2.6, -.6)[i % 2]; xm = sx * (XK * e(b) + 1.0); xa = sx * (XK * e(b) + (2.4 if a == 0 else 1.35)); za = a + (.24 if a else 0)
                for d in (-.24, .24): kiris(m, (xa, y0 + d, za), (xm, y0 + 1.6 + d, b + 1.1), .07)
                n = 18 if ince else 6
                for k in range(1, n): t = k / n; c = Vector((xa, y0, za)).lerp(Vector((xm, y0 + 1.6, b + 1.1)), t); kiris(m, tuple(c + Vector((0, -.26, 0))), tuple(c + Vector((0, .26, 0))), .045)
    # arka yüz (kit +Y): çapraz bağ; ön yüz taş için açık
    for a, b in zip(K, K[1:]):
        kiris(m, N(-1.05, 1.03, b), N(1.05, 1.03, b), .3); kiris(m, N(-1, 1.04, a + .3), N(1, 1.04, b - .2), .2); kiris(m, N(1, 1.0, a + .3), N(-1, 1.0, b - .2), .2) if m.lod < 2 else None
    for y in (-1, -.36, .36, 1): kiris(m, (-XK * 1.18, y * YK, H + .22), (XK * 1.18, y * YK, H + .22), .46, k2=.5)       # taç kirişleri
    kiris(m, (-XK, -YK * 1.1, H + .7), (-XK, YK * 1.1, H + .7), .36); kiris(m, (XK, -YK * 1.1, H + .7), (XK, YK * 1.1, H + .7), .36)
    # makaralar: taç kirişinin altında dört çift
    for x in (-2.4, -.8, .8, 2.4):
        for y in (-.36 * YK, .36 * YK):
            m.box(x - .16, y - .13, H - .85, x + .16, y + .13, H, 'agac-koyu', alt=True)
            with m.at(x, y, H - .75): m.boru([Vector((0, -.05, 0)), Vector((0, .05, 0))], [.27, .27], 'agac-koyu', 12 if ince else 6, uc=True)
    for sx in (-1, 1):                                                 # payandalar ve temel tomrukları
        kiris(m, (sx * XK * 1.16, YK * 1.16, 15.), (sx * (XK * 1.16 + 5.6), YK * 1.16, 0), .3); kiris(m, (sx * XK * 1.16, -YK * 1.16, 15.), (sx * (XK * 1.16 + 5.6), -YK * 1.16, 0), .3)
        kiris(m, (sx * XK * 1.17, -YK * 1.5, .22), (sx * XK * 1.17, YK * 1.5, .22), .46)
        for y in (-3.6, -1.2, 1.2, 3.6):                               # alt makaralar: halat burada yön değiştirir
            m.box(sx * 5.55 - .3, y - .22, 0, sx * 5.55 + .3, y + .22, .32, 'agac-koyu')
            with m.at(sx * 5.55, y, .55): m.boru([Vector((0, -.06, 0)), Vector((0, .06, 0))], [.25, .25], 'agac', 10 if ince else 6, uc=True)
            for s in (-1, 1): m.box(sx * 5.55 - .07, y + s * .13 - .04, .3, sx * 5.55 + .07, y + s * .13 + .04, .78, 'agac-koyu')
RL, RH, RW = 28., 6.2, 3.55
def rampa(m):
    """Kaidenin önünden (y=-3.3) uzaklaşarak yere inen, yanları tomruk örülü toprak rampa; spinanın üstüne kurulur."""
    m.over = dict(AGAC); r = random.Random(9); n = 14 if m.lod == 0 else 7 if m.lod == 1 else 2; Y = [-3.3 - RL * i / n for i in range(n + 1)]; h = lambda y: RH * (1 - (-3.3 - y) / RL) + .02
    for a, b in zip(Y, Y[1:]):
        g = lambda x, y: h(y) + (r.uniform(-.05, .03) if m.lod == 0 else 0)
        m.poly([(-RW, a, h(a)), (-RW, b, h(b)), (RW, b, h(b)), (RW, a, h(a))], 'toprak-r')
    for s in (-1, 1):
        P = [(s * RW, Y[0], 0), (s * RW, Y[-1], 0), (s * RW, Y[-1], h(Y[-1])), (s * RW, Y[0], h(Y[0]))]; m.poly(P if s > 0 else P[::-1], 'toprak-r', [(p[2], p[1]) for p in (P if s > 0 else P[::-1])])
        if m.lod < 2:
            k = 0; z = .17
            while z < RH + .1:                                         # yatay tomruklar
                ye = -3.3 - RL * (1 - (z - .2) / RH); L = -3.3 - ye
                if L > .8: m.boru([Vector((s * (RW + .10), -3.2 + r.uniform(0, .25), z)), Vector((s * (RW + .10), ye + r.uniform(-.2, .3), z))], [.16, .15], 'agac', 6, uc=True)
                z += .33
            y = -3.7
            while h(y) > .5: m.boru([Vector((s * (RW + .36), y, 0)), Vector((s * (RW + .30), y, h(y) + .5 + r.uniform(-.1, .2)))], [.15, .13], 'agac', 7, uc=True); y -= 2.4
    m.poly([(RW, Y[0], 0), (RW, Y[0], h(Y[0])), (-RW, Y[0], h(Y[0])), (-RW, Y[0], 0)][::-1], 'agac-koyu')
    if m.lod < 2:                                                      # taşın kaydığı kızak yolu: iki uzun tomruk ve enine felekler
        for x in (-1.0, 1.0): kiris(m, (x, Y[0] + .4, h(Y[0]) + .14), (x, Y[-1] + 1, h(Y[-1]) + .16), .3)
        for i in range(12): y = -5.2 - 2.05 * i; m.boru([Vector((-1.75 + r.uniform(-.2, .2), y, h(y) + .40)), Vector((1.75 + r.uniform(-.2, .2), y + r.uniform(-.1, .1), h(y) + .40))], [.12, .12], 'agac', 7, uc=True)
RB = 2.35
def mil(m):                                                            # dönen gövde: orijin yer, düşey eksen
    m.over = dict(AGAC); n = 12 if m.lod == 0 else 8
    m.torna([(.17, .06), (.17, .34), (.34, .36), (.27, .55), (.25, .80), (.30, 1.02), (.30, 1.36), (.24, 1.42), (0, 1.44)], n, 'agac-koyu', ust=True)
    for k in range(5 if m.lod == 0 else 2): m.torna([(.27, .50 + .065 * k), (.315, .53 + .065 * k), (.27, .565 + .065 * k)], n, 'halat')
    for i in range(4):
        with m.at(rot=90 * i): m.boru([Vector((.1, 0, 1.18)), Vector((RB + .35, 0, 1.16))], [.062, .045], 'agac', 7, uc=True)
def ayak(m):                                                           # sabit çatkı: iki kızak, iki enine kiriş, kazıklar
    m.over = dict(AGAC)
    for y in (-.62, .62): kiris(m, (-1.0, y, .16), (1.0, y, .16), .3); m.box(-.95, y - .09, .3, -.75, y + .09, .42, 'agac-koyu')
    for x in (-.55, .55): kiris(m, (x, -.95, .40), (x, .95, .40), .2)
    for x in (-.92, .92):
        for y in (-.86, .86): m.boru([Vector((x, y, 0)), Vector((x + (.10 if x > 0 else -.10), y, .75))], [.07, .075], 'agac', 6, uc=True)
def kursu(m):
    """Gözcü memurların tahta kürsüsü, 4,4 × 3,2 m, 0,9 m yüksek; basamak önde (-Y)."""
    m.over = dict(AGAC)
    for x in (-2.05, 0, 2.05):
        for y in (-1.4, 1.4): kiris(m, (x, y, 0), (x, y, .82), .16)
    k = 12 if m.lod == 0 else 1
    for i in range(k): m.box(-2.2, -1.6 + 3.2 * i / k, .82, 2.2, -1.6 + 3.2 * (i + 1) / k - (.015 if k > 1 else 0), .9, 'tahta', alt=True)
    for i in range(3): m.box(-.8, -1.6 - .34 * (3 - i), 0, .8, -1.6 - .34 * (2 - i), .24 * (i + 1), 'tahta')
    for x0, y0, x1, y1 in ((-2.1, -1.5, -2.1, 1.5), (2.1, -1.5, 2.1, 1.5), (-2.1, 1.5, 2.1, 1.5)):
        kiris(m, (x0, y0, 1.85), (x1, y1, 1.85), .08); kiris(m, (x0, y0, 1.35), (x1, y1, 1.35), .06)
        for t in (0, .5, 1): kiris(m, (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, .9), (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 1.88), .08)
def istif(m):                                                          # tomruk istifi, 6 m
    m.over = dict(AGAC); r = random.Random(3)
    for kat, n in enumerate((6, 5, 4, 2)):
        for i in range(n): x = (i - (n - 1) / 2) * .37 + r.uniform(-.02, .02); L = 3 + r.uniform(-.35, .3); m.boru([Vector((x, -L, .18 + .32 * kat)), Vector((x + r.uniform(-.04, .04), L, .18 + .32 * kat))], [.185, .165], 'agac', 8 if m.lod == 0 else 5, uc=True)
    for y in (-2., 2.):
        for s in (-1, 1): kiris(m, (s * 1.28, y, 0), (s * 1.28, y, 1.0), .12)
def halat_kangal(m):
    m.over = dict(AGAC)
    if m.lod == 2: m.kutu(0, 0, 0, .9, .9, .4, 'halat'); return
    for k in range(5): R = .46 - .02 * k; m.boru([Vector((R * cos(TAU * i / 16), R * sin(TAU * i / 16), .05 + .085 * k)) for i in range(17)], [.045] * 17, 'halat', 5)
    m.boru([Vector((.46, 0, .05)), Vector((.8, .25, .045)), Vector((1.3, .1, .045)), Vector((1.7, .5, .045))], [.045] * 4, 'halat', 5, uc=True)
def halat_birim(m):                                                    # 1 m, +Z boyunca, yarıçap 1: betik ölçekler
    m.over = dict(AGAC); n = 8 if m.lod == 0 else 5
    P = [[(cos(TAU * i / n), sin(TAU * i / n), z) for i in range(n)] for z in (0., 1.)]
    for i in range(n): j = (i + 1) % n; m.poly([P[0][i], P[0][j], P[1][j], P[1][i]], 'halat', [(i / n * .3, 0), ((i + 1) / n * .3, 0), ((i + 1) / n * .3, 1), (i / n * .3, 1)])
def taht(m):
    """İmparator tahtı (kabartmadaki loca), kırmızı örtülü alçak seki üstünde; oturma kotu .35 + .45."""
    m.over = {'fildisi': ('mermer', {}), 'altin': ('yaldiz', {}), 'erguvan': ('bez', dict(renk='#7E3452')), 'kirmizi': ('bez', dict(renk='#843634'))}
    m.box(-1.5, -1.3, 0, 1.5, .9, .35, 'kirmizi'); m.box(-1.56, -1.36, .28, 1.56, .96, .33, 'altin')
    for x in (-.42, .42):
        for y in (-.32, .34): m.box(x - .05, y - .05, .35, x + .05, y + .05, .80 if y < 0 else 1.34, 'fildisi')
        m.box(x - .06, -.36, 1.05, x + .06, .34, 1.12, 'fildisi'); m.box(x - .045, -.33, .80, x + .045, -.25, 1.05, 'fildisi')
        with m.at(x, .34, 1.34): m.torna([(.05, 0), (.075, .06), (.05, .13), (0, .16)], 8, 'altin', ust=True)
    m.box(-.45, -.36, .66, .45, .38, .74, 'fildisi'); m.box(-.40, -.34, .74, .40, .30, .82, 'erguvan'); m.box(-.40, .30, .80, .40, .37, 1.24, 'erguvan'); m.box(-.45, .29, 1.22, .45, .39, 1.31, 'altin'); m.box(-.32, -.85, .35, .32, -.55, .47, 'altin')
B = (60000, 30000, 12000)
MODELLER = [dict(id='kaide', ad='Theodosius Dikilitaşı kaidesi', kur=kaide, gorus={'a': ((-7, -9, 3), (0, 0, 3), 44)}), dict(id='tas', ad='Theodosius Dikilitaşı, gövde (390)', kur=tas, gorus={'a': ((-9, -20, 10), (0, 0, 9), 50)}),
            dict(id='kule', ad='Kaldırma kulesi', kur=kule, gorus={'a': ((-26, -30, 12), (0, 0, 13), 50), 'b': ((-11, -9, 9), (-3, 0, 8), 50)}), dict(id='rampa', ad='Toprak rampa', kur=rampa, gorus={'a': ((-20, -34, 8), (0, -18, 2), 50)}),
            dict(id='mil', ad='Bocurgat mili', kur=mil, gorus={'a': ((-4, -4, 3), (0, 0, .7), 40)}), dict(id='ayak', ad='Bocurgat ayağı', kur=ayak, gorus={'a': ((-3, -3, 2), (0, 0, .3), 40)}),
            dict(id='kursu', ad='Gözcü kürsüsü', kur=kursu, gorus={'a': ((-5, -6, 3), (0, 0, .9), 40)}), dict(id='istif', ad='Tomruk istifi', kur=istif, gorus={'a': ((-5, -7, 3), (0, 0, .5), 40)}), dict(id='halat', ad='Halat, birim boy', kur=halat_birim, gorus={'a': ((-3, -4, 3), (0, 0, .5), 40)}), dict(id='taht', ad='İmparator tahtı', kur=taht, gorus={'a': ((-2.4, -4, 2), (0, 0, .8), 40)}), dict(id='kangal', ad='Halat kangalı', kur=halat_kangal, gorus={'a': ((-1.6, -2.2, 1.4), (.4, 0, .1), 40)})]
for q in MODELLER: q['butce'] = B; q['kaynak'] = 'Theodosius Dikilitaşı kaide kabartması (390); düzenek temsilî'
if __name__ == '__main__': uret(__file__, MODELLER)
