"""Theodosius Limanı sahnesi (9. yüzyıl). Yenikapı 12 gibi küçük kabotaj teknesi: ~9,7 × 2,65 m, yuvarlak karinalı, açık ambarlı, tek direkli, latin yelkenli, iki dümen kürekli.
Ölçü: I. Özsait-Kocabaş, IJNA 47/2 (2018): YK 12 ~9,64 × 2,60 m. Direk, yelken, güverte düzeni ve bodoslamalar temsilîdir (batıkta yalnız alt gövde korunmuş). Amforalar: Ganos tipi (Günsenin I) armut biçimli, ~45 cm.
Orijin: teknede su hattı ortası, baş -Y. Rıhtım yüzü yerel y = +6,2; üst kot 1,72. Kit: rum-atesi klasöründeki tekne kitinin kopyası."""
import sys; sys.dont_write_bytecode = True
from pathlib import Path; sys.path[:0] = [str(Path(__file__).resolve().parent)]
from _kit_tekne import *; from _kit_tekne import _q, _ic
from _kit import kutuk, kiris, LIMAN_MALZ
from coklu import uret
UP = Vector((0, 0, 1))
AMF['ganos'] = ([(.030, 0), (.055, .025), (.100, .10), (.138, .19), (.160, .285), (.142, .35), (.060, .405), (.046, .455), (.054, .48), (.054, .50)], (.475, .345), '#86695A')
EK = {'a-ganos': ('comlek10', dict(renk='#86695A')), 'taze': ('borda-t', dict(renk='#B08A58', eski='#C9A878', asinma=.4, sira=.2, iki_yuz=True)), 'yasli': ('borda-t', dict(renk='#3A2C20', eski='#7A5E42', asinma=.5, sira=.2, iki_yuz=True)),
      'ust': ('borda-t', dict(renk='#5C4028', eski='#8A6A46', asinma=.45, sira=.2)), 'guverte': ('borda-t', dict(renk='#8A6C48', eski='#A98E68', asinma=.4, sira=.19)), 'yelken': ('yelken-t', dict(renk='#CDBE9C', iki_yuz=True)), 'kazik': ('agac', dict(renk='#5E4C3A')), 'yosun': ('agac', dict(renk='#33362A'))}
def malz(m, **k): tm(m, **{**EK, **k})
INDIR = {'bodos': 'zift', 'kusak': 'zift', 'ic-ahsap': 'guverte', 'kupeste': 'ust', 'kurek': 'guverte', 'direk': 'guverte', 'ip2': 'ip', 'mantar': 'a-ganos', 'karanlik': 'zift'}
def indir(m, h):
    for F in m.parts.values(): F[:] = [(Q, h.get(a, a), uv, t) for Q, a, uv, t in F]
def cubuk(m, a, b, r, mat, n=6):
    a, b = Vector(a), Vector(b); t = (b - a).normalized(); u = t.cross(Vector((0, 1, 0)) if abs(t.y) < .9 else Vector((1, 0, 0))).normalized(); v = t.cross(u); n = max(3, n if m.lod == 0 else n // 2); R = r if isinstance(r, (list, tuple)) else (r, r); L = (b - a).length
    H = [[c + (u * cos(TAU * i / n) + v * sin(TAU * i / n)) * q for i in range(n)] for c, q in ((a, R[0]), (b, R[1]))]
    for i in range(n): j = (i + 1) % n; P = [H[0][i], H[0][j], H[1][j], H[1][i]]; _q(m, P, mat, [(.1 * i, 0), (.1 * i + .1, 0), (.1 * i + .1, L), (.1 * i, L)], sum(P, Vector()) / 4 - (a + b) / 2)
    if m.lod == 0:
        for h, d in ((H[0], -t), (H[1], t)): N = (h[1] - h[0]).cross(h[2] - h[0]); m.fill(h if N.dot(d) > 0 else h[::-1], mat)
def sarkik(m, a, b, d, r=.018, n=7):
    a, b = Vector(a), Vector(b); m.boru([a.lerp(b, i / n) - UP * d * sin(pi * i / n) for i in range(n + 1)], r, 'ip', 4)

T = [(-4.85, -4.15, .07, 1.62, -.10, 1, -.32), (-4.3, -3.7, .56, 1.34, -.36, .82, -.12), (-3.3, -3.05, 1.00, 1.06, -.56, .46, 0), (-1.6, -1.6, 1.28, .86, -.66, .18, 0), (0, 0, 1.33, .82, -.68, .12, 0), (1.6, 1.6, 1.29, .86, -.66, .18, 0), (3.3, 3.0, 1.05, 1.02, -.56, .46, 0), (4.35, 3.7, .62, 1.24, -.36, .82, .14), (4.9, 4.15, .07, 1.52, -.10, 1, .36)]
G = Govde(T, dolgun=.52, wk=.05)
ZF, YB, YK = .14, -2.35, 2.05                    # ambar tabanı, baş ve kıç güvertesinin iç kenarları
zb = lambda y: .84 + max(0, -y - 2.35) * .10
zk = lambda y: .84 + max(0, y - 2.05) * .10
SADE = {0: (9, (0, 2, 4, 5, 7, 9), 3), 1: (5, (0, 4, 7), 0)}

def yuk_amfora(m, bos=0.):
    """Ambarda dik dizili iki sıra amfora; bos: kıçtan boşalan pay."""
    r = m.rng; s = 1.08
    for kat, z in ((0, ZF + .02), (1, ZF + .40)):
        y = YB + .25 + kat * .16; k = 0
        while y < YK - .2 - (YK - YB) * bos * (.45 + .85 * kat):
            if abs(y + .85) < .26: y += .34; k += 1; continue
            x1 = G.p(*G.yer(y, z + .22)).x - .24; n = int((2 * x1) / .335) + 1
            for i in range(n):
                x = -x1 + i * .335 + (k % 2) * .16
                if x > x1 + .02 or (kat and r.random() < .07): continue
                if kat == 0 and bos == 0 and m.lod == 0 and abs(x) < x1 * .72 and y > YB + .5 and y < YK - .5: continue      # görünmeyen alt sıra
                amf(m, x + r.uniform(-.02, .02), y + r.uniform(-.02, .02), z, 'ganos', rot=r.uniform(0, 360), s=s * r.uniform(.95, 1.04), sade=SADE, egik=r.uniform(-5, 5), tipa=r.random() < .8)
            y += .325; k += 1
def tekne(yuk='amfora', yelkenli=False, bagli=True, bos=0., renk=None, kusak='#7A3A26', dir_r=.075):
    def kur(m):
        ek = {'zift': ('borda-t', dict(renk=renk, eski='#6E543A', asinma=.4))} if renk else {}
        malz(m, kusak=('duz-renk', dict(renk=kusak, leke=.25)), **ek); y0 = m.lod == 0; TS = sorted([.5 - .5 * cos(pi * i / 20) for i in range(21)]) if y0 else [0, .08, .2, .35, .5, .65, .8, .92, 1]; su = lambda t: G.u_z(t, .30)
        with m.part('govde'):
            kabuk(m, G, ts=TS, us=(lambda t: [0, su(t) * .5, su(t), su(t) + (1 - su(t)) * .35, su(t) + (1 - su(t)) * .7, 1]) if y0 else (lambda t: [0, su(t), 1]), mats=(lambda k: 'ust' if k < 1 else 'zift'), ic='ic-ahsap', z_ic=ZF, et=.06, kapak='kupeste')
            omurga(m, G, [(-4.98, 1.86), (-5.0, 2.12)], [(5.02, 1.72), (5.08, 1.98)], .075, .2, 7, .06)
            for w, mt in ((.05, 'kusak'), (.52, 'bodos')): serit(m, G, .015, .985, lambda t, w=w: su(t) * w, lambda t, w=w: su(t) * w + .055, mt, 16, .05, ts=TS)
            doseme(m, G, YB - .1, YK + .1, ZF, 8, .06, 'ic-ahsap'); guverte(m, G, -4.45, YB, zb, 5, ic=.06, alin=1); guverte(m, G, YK, 4.5, zk, 5, ic=.06, alin=-1)
            if y0:
                for y in (YB, -.85, .62, YK):                         # bordadan çıkan kemereler
                    x = G.p(*G.yer(y, .70)).x; m.box(-x - .16, y - .075, .62, x + .16, y + .075, .76, 'ust', alt=True)
                for i in range(11):                                   # ambarda görünen postalar
                    y = -2.0 + i * .4; P = [_ic(G, G.t_y(y, u), u, 1, .10) for u in (.03, .22, .42, .60)]
                    for s_ in (1, -1): [kiris(m, (s_ * a.x, y, a.z), (s_ * b.x, y, b.z), .09, .07, 'guverte', False) for a, b in zip(P, P[1:]) if b.z > ZF - .12]
                for s_ in (1, -1):                                    # babalar ve küpeşte kapağı
                    for y in (-3.9, 3.75): q = G.p(G.t_y(y), 0); m.kutu(s_ * (q.x - .07), y, q.z - .1, .09, .09, .36, 'ust')
        with m.part('dumen'):
            for s_ in (1, -1): q = G.p(G.t_y(3.35), 0); dumen(m, (s_ * (q.x + .10), 3.3, q.z + .10), 3.0, s_, 50, (.36, 1.05), .042, 6)
        with m.part('direk'):
            top = Vector((0, -1.45, 6.1)); cubuk(m, (0, -.85, ZF), top, (.095, .06), 'direk', 8); a, b = Vector((.17, -5.0, 2.55)), Vector((.17, 3.0, 8.15)); Y = lambda t: a.lerp(b, t) + Vector((0, 0, .22 * sin(pi * t)))
            for i in range(6): cubuk(m, Y(i / 6), Y((i + 1) / 6), (.045 + .035 * sin(pi * i / 6), .045 + .035 * sin(pi * (i + 1) / 6)), 'direk', 6)
            if yelkenli:
                C = Vector((1.15, 3.3, 1.75)); nx, ny = (14, 9) if y0 else (6, 4) if m.lod == 1 else (3, 2)
                def f(u, v): p = Y(.02 + .96 * u); z = p.lerp(C if u > .5 else a.lerp(C, min(1, u * 2)) * 1., v); q = Y(.02).lerp(C, u); z = p.lerp(q, v); g = sin(pi * min(1, u + .02)) ** .8 * sin(pi * min(1, v * .86 + .02)) ** .8; return z + Vector((.95 * g * min(1, (q - p).length / 3), 0, -.05 * (1 - v)))
                for i in range(nx):
                    for j in range(ny): P = [f((i + e) / nx, (j + g) / ny) for e, g in ((0, 0), (1, 0), (1, 1), (0, 1))]; _q(m, P, 'yelken', [(p.y, p.z) for p in P], Vector((1, 0, 0)))
                sarkik(m, C, (.9, 4.0, 1.2), .05, .014)
            else:                                                       # serene sarılı yelken: boğum boğum
                K = 26 if y0 else 6; R = []
                for i in range(K + 1): t = .05 + .90 * i / K; c = Y(t); q = .135 * (.72 if i % 2 == 0 else 1.) * (.35 + .65 * sin(pi * min(1, max(.04, t * 1.02))) ** .5) * (.5 if i in (0, K) else 1); n = 7 if y0 else 4; R.append([(c.x + q * cos(TAU * j / n), c.y - q * .5 * sin(TAU * j / n), c.z - .13 + q * 1.15 * sin(TAU * j / n)) for j in range(n)])
                if m.lod < 2: m.loft(R, 'yelken', True, True)
            if y0:
                for s_ in (1, -1):
                    for y in (-.2, .75): q = G.p(G.t_y(y), 0); m.boru([top - UP * .25, (s_ * q.x, y, q.z)], .013, 'ip', 3)
                m.boru([top, (0, -4.7, 1.7)], .013, 'ip', 3); m.boru([Y(.93), (.5, 3.9, 1.35)], .010, 'ip', 3); m.boru([top - UP * .1, Y(.47)], .016, 'ip', 3)
        if yuk == 'amfora':
            with m.part('yuk'): yuk_amfora(m, bos)
        elif yuk == 'cuval' and m.lod < 2:
            with m.part('yuk'):
                for kat in range(3):
                    for i in range(7):
                        for sx in (-1, 0, 1):
                            y = YB + .35 + i * .58 + kat * .1
                            if y > YK - .3 - (YK - YB) * bos * (.4 + .5 * kat) or abs(y + .85) < .3 or (kat == 2 and m.rng.random() < .3) or (kat == 0 and sx == 0 and bos == 0): continue
                            cuv(m, sx * (.72 - kat * .06), y, ZF + .02 + kat * .25, m.rng.uniform(-10, 10) + 180 * (sx > 0), .98)
        if y0:
            with m.part('esya'):                                          # kıç güvertesinde kap kacak, kürekler
                for s_ in (1, -1): cubuk(m, (s_ * 1.02, -2.2, 1.02), (s_ * .96, 2.2, 1.06), .026, 'direk', 5); m.box(s_ * 1.0 - .07, -2.75, 1.0, s_ * 1.0 + .07, -2.2, 1.03, 'direk', alt=True)
                amf(m, -.62, 2.45, zk(2.45), 'ganos', s=1.05, sade=SADE, rot=40); m.kutu(-.55, -2.8, zb(-2.8), .5, .36, .3, 'ust')
                for k_ in range(3): m.boru([(-.28 + (.20 - .01 * k_) * cos(TAU * i / 12), -3.35 + (.20 - .01 * k_) * sin(TAU * i / 12), zb(-3.35) + .03 + .045 * k_) for i in range(13)], .024, 'ip', 4)
        if bagli:
            with m.part('bag'):                                           # iskele tahtası ve palamarlar
                a, b = Vector((.44, 3.35, 1.29)), Vector((.44, 6.95, 1.77)); e = (b - a) / 9; w = .27; n = UP * .05
                P = [a - Vector((w, 0, 0)), a + Vector((w, 0, 0)), b + Vector((w, 0, 0)), b - Vector((w, 0, 0))]; L = (b - a).length; uv = [(0, 0), (0, .54), (L, .54), (L, 0)]
                _q(m, [p + n for p in P], 'guverte', uv, UP)
                if m.lod < 2:
                    _q(m, P, 'guverte', uv, -UP)
                    for i, j in ((0, 3), (1, 2), (0, 1), (3, 2)): _q(m, [P[i], P[j], P[j] + n, P[i] + n], 'guverte', [(0, 0), (L, 0), (L, .05), (0, .05)], (P[i] + P[j]) / 2 - (a + b) / 2)
                if y0:
                    for i in range(1, 9): c = a + e * i + n; m.box(c.x - w + .02, c.y - .025, c.z - .01, c.x + w - .02, c.y + .025, c.z + .03, 'direk')
                for s_ in (1, -1): sarkik(m, (s_ * .52, 3.78, 1.42), (s_ * 2.95, 6.78, 2.02), .22); y0 and m.boru([(s_ * 2.95 + .13 * cos(TAU * i / 8), 6.78 + .13 * sin(TAU * i / 8), 2.0) for i in range(9)], .02, 'ip', 4)
        indir(m, INDIR if y0 else {**INDIR, 'kusak': 'ust', 'guverte': 'ust', 'ic-ahsap': 'ust', 'direk': 'ust', 'kurek': 'ust', 'ip': 'yelken', 'ip2': 'yelken'})
    return kur

def kizak(m):
    """Onarımdaki gövde: omurga takozlarda, bordanın üst sıraları sökük, postalar görünür; yeni tahtalar açık renk."""
    malz(m); y0 = m.lod == 0; TS = sorted([.5 - .5 * cos(pi * i / 20) for i in range(21)]) if y0 else [0, .1, .25, .5, .75, .9, 1]
    with m.at(0, 0, 1.42):
        with m.part('govde'):
            kabuk(m, G, ts=TS, us=lambda t: [.34, .46, .58, .70, .82, 1.], mats=lambda k: ('taze', 'yasli', 'yasli', 'taze', 'yasli')[k], ic=None, kapak=None)
            on = [t for t in TS if .52 < t < .93]
            for w, mt in ((.02, 'taze'), (.20, 'yasli')): serit(m, G, .03, .97, w, w + .07, mt, 16, .012, ts=TS)
            omurga(m, G, [(-4.98, 1.86), (-5.0, 2.12)], [(5.02, 1.72), (5.08, 1.98)], .075, .22, 7, .08, mat='yasli')
            for i in range(20 if y0 else 7):
                y = -4.0 + 8.0 * i / (19 if y0 else 6); U = (0.02, .2, .4, .6, .8, .98); P = [G.p(G.t_y(y, u), u, 1, -.05) for u in U]; mt = 'taze' if i % 5 == 2 else 'yasli'
                for s_ in (1, -1): [kiris(m, (s_ * a.x, y, a.z), (s_ * b.x, y, b.z), .10, .09, mt, k == 0) for k, (a, b) in enumerate(zip(P, P[1:]))]
            for y in (-2.35, -.85, .7, 2.05): x = G.p(*G.yer(y, .70)).x; m.box(-x - .1, y - .07, .60, x + .1, y + .07, .74, 'yasli', alt=True)
    with m.part('payanda'):
        for y in (-3.0, -1.5, 0, 1.5, 3.0):
            m.kutu(0, y, 0, .8, .34, .3, 'kazik'); m.kutu(m.rng.uniform(-.04, .04), y, .3, .5, .3, .30, 'kazik')
        for y in (-2.9, -.9, 1.1, 3.0):
            for s_ in (1, -1): q = G.p(G.t_y(y, .22), .22, 1); kutuk(m, (s_ * (q.x + 1.0), y + m.rng.uniform(-.2, .2), 0), (s_ * (q.x + .03), y, q.z + 1.42), .065, 'kazik', 6)
        for s_ in (1, -1):                                               # iskele tahtaları
            for y in (-1.9, 1.6): [kutuk(m, (s_ * (1.62 + d), y, 0), (s_ * (1.72 + d * .6), y, .86), .05, 'kazik', 5) for d in (0, .55)]; kiris(m, (s_ * 1.55, y, .88), (s_ * 2.3, y, .88), .08, .08, 'kazik')
            m.box(min(s_ * 1.62, s_ * 2.16), -2.5, .92, max(s_ * 1.62, s_ * 2.16), 2.2, .97, 'taze', alt=True)
    indir(m, {'bodos': 'yasli', 'kusak': 'yasli'})
def kaziklar(m):
    """Eski iskelelerden kalan meşe kazıklar: iki sıra, boyları düzensiz; su çizgisinde yosun."""
    malz(m); r = m.rng
    for i in range(11):
        for s_ in (1, -1):
            if r.random() < .14: continue
            x, y, h = s_ * .95 + r.uniform(-.14, .14), -5 + i * 1.0 + r.uniform(-.2, .2), r.uniform(.35, 1.5); eg = r.uniform(-.14, .14), r.uniform(-.14, .14); R = r.uniform(.10, .15)
            kutuk(m, (x - eg[0] * 2, y - eg[1] * 2, -2.6), (x, y, .22), R * 1.02, 'yosun', 7, uc=False); kutuk(m, (x, y, .22), (x + eg[0] * h * .6, y + eg[1] * h * .6, .22 + h), R, 'kazik', 7)
    for y, z in ((-3.2, .75), (.9, .62)): kutuk(m, (-1.35, y, z), (1.3, y + .3, z + .1), .09, 'kazik', 6)
def istif(n=(8, 5), kat=2, yat=False):
    def kur(m):
        """Rıhtımda dik dizilmiş amforalar; üst sıra alttakilerin omuz aralarına oturur."""
        malz(m); r = m.rng
        for k in range(kat):
            for i in range(n[0] - k):
                for j in range(n[1] - k):
                    if k and r.random() < .16 + .3 * (i > n[0] - 4): continue
                    amf(m, (i - (n[0] - k - 1) / 2) * .36 + r.uniform(-.02, .02), (j - (n[1] - k - 1) / 2) * .36 + r.uniform(-.02, .02), k * .40, 'ganos', rot=r.uniform(0, 360), s=1.08 * r.uniform(.95, 1.05), sade=SADE, egik=r.uniform(-4, 4), tipa=r.random() < .85)
        for i in range(yat or 0): x = n[0] * .2 + .5 + i * .42; amf(m, x, -.35 + r.uniform(-.2, .2), 0, 'ganos', yat=r.uniform(60, 120), s=1.08, sade=SADE)
        if m.lod == 2: m.kutu(0, 0, 0, n[0] * .34, n[1] * .34, .5 + .35 * (kat - 1), 'a-ganos')
        indir(m, {'mantar': 'a-ganos', 'karanlik': 'a-ganos'})
    return kur
def kereste(m):
    """Kızağın yanındaki kalas istifi; üç kat, araları çıtalı, birkaçı kaymış."""
    malz(m); r = m.rng
    for k in range(3):
        z = .14 + k * .15
        if m.lod < 2:
            for y in (-1.5, 1.4): m.box(-.75, y - .05, z - .13 + (k > 0) * .055, .75, y + .05, z - .005, 'yasli')
        n = 5 - k
        for i in range(n): x = (i - (n - 1) / 2) * .29 + r.uniform(-.03, .03); d = r.uniform(-.35, .35); m.box(x - .13, -2.3 + d, z, x + .13, 2.3 + d, z + .07, 'taze' if r.random() < .7 else 'yasli', alt=True)
    if m.lod < 2:
        kutuk(m, (1.25, -2.0, .17), (1.35, 1.9, .16), .17, 'yasli', 8); kutuk(m, (1.66, -1.7, .15), (1.58, 2.1, .14), .15, 'yasli', 8)
def cuval_omuz(m):
    """Omuza yatırılmış dolu tahıl çuvalı: uçları öne ve arkaya sarkar. Orijin çuvalın ortası, uzunluğu Y."""
    malz(m); n = 11 if m.lod == 0 else 6; H = ((-.44, .05, .04, -.13), (-.38, .09, .07, -.10), (-.31, .165, .125, -.06), (-.16, .19, .15, -.01), (.02, .185, .145, .015), (.18, .195, .15, -.01), (.31, .16, .12, -.065), (.36, .10, .07, -.10), (.39, .035, .03, -.115), (.46, .075, .055, -.15))
    if m.lod: H = H[::2] + H[-1:]
    m.loft([[(c * cos(a) * (1 + .05 * sin(3 * a + 9 * y)), y, z + h * sin(a) * (.82 if sin(a) < 0 else 1)) for a in [-TAU * (i + .5) / n for i in range(n)]] for y, c, h, z in H], 'cuval', True)
def amfora(m): malz(m); amf(m, 0, 0, -.25, 'ganos', s=1.12, tipa=True, sade={0: (10, (0, 2, 3, 4, 5, 6, 7, 9), 4), 1: (6, (0, 2, 4, 5, 7, 9), 3)}); m.lod == 2 and m.kutu(0, 0, -.25, .24, .24, .4, 'a-ganos'); indir(m, {'mantar': 'a-ganos', 'karanlik': 'a-ganos'})
gt = {'yan': ((-9, -7, 4.2), (0, .6, 1.8), 55), 'kic': ((5.5, 9.5, 4.6), (0, 0, 1.2), 55)}
if __name__ == '__main__':
    uret(__file__, [
        dict(id='tekne', ad='Kabotaj teknesi, amfora yüklü, yelkeni sarılı', kur=tekne(bos=.42), butce=(24000, 7000, 1200), gorus=gt),
        dict(id='tekne-dolu', ad='Kabotaj teknesi, amfora dolu', kur=tekne(renk='#4A3524', kusak='#3E5A62'), butce=(26000, 7000, 1200), gorus=gt),
        dict(id='tekne-tahil', ad='Kabotaj teknesi, tahıl çuvalı yüklü', kur=tekne('cuval', bos=.3, renk='#33281F', kusak='#A08040'), butce=(18000, 7000, 1200), gorus=gt),
        dict(id='tekne-bos', ad='Kabotaj teknesi, boş, bağsız', kur=tekne(None, bagli=False, renk='#5A4630', kusak='#6E3020'), butce=(12000, 5000, 1200), gorus=gt),
        dict(id='tekne-yelkenli', ad='Kabotaj teknesi, latin yelkeni açık', kur=tekne('amfora', True, False, kusak='#7A3A26'), butce=(26000, 7000, 1200), gorus=gt),
        dict(id='kizak', ad='Onarımda gövde, takozlarda', kur=kizak, butce=(14000, 5000, 1500), gorus={'yan': ((-8, -6, 3.4), (0, 0, 1.3), 55)}),
        dict(id='kaziklar', ad='Eski iskele kazıkları', kur=kaziklar, butce=(2500, 900, 500), gorus={'yan': ((-6, -6, 3), (0, 0, .4), 55)}),
        dict(id='istif', ad='Amfora istifi, Ganos tipi', kur=istif(), butce=(16000, 4500, 200), gorus={'yan': ((-2.4, -2.6, 1.9), (0, 0, .4), 55)}),
        dict(id='istif-b', ad='Amfora kümesi, Ganos tipi', kur=istif((5, 3), 1, 3), butce=(6000, 1800, 200), gorus={'yan': ((-2, -2, 1.5), (.3, 0, .3), 55)}),
        dict(id='kereste', ad='Kalas istifi ve tomruk', kur=kereste, butce=(1500, 800, 300), gorus={'yan': ((-3.5, -3.5, 2.4), (0, 0, .3), 55)}),
        dict(id='cuval', ad='Tahıl çuvalı (omuzda)', kur=cuval_omuz, butce=(500, 200, 200), gorus={'yan': ((-1.2, -.8, .6), (0, 0, 0), 45)}),
        dict(id='amfora', ad='Tek amfora (omuzda)', kur=amfora, butce=(900, 400, 60), gorus={'yan': ((-.8, -.8, .5), (0, 0, 0), 55)}),
    ])
