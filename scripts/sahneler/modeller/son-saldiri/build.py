"""Mesoteikhion, 29 Mayıs 1453: Lykos vadisinde top ateşiyle yıkılmış dış sur, yerine kurulan kazıklı toprak siper (stavroma), hasarlı iç sur, yarı dolu hendek.
Eksen kara_surlari.py ile aynı: x = sur boyunca (sahnede Z, + güney), y = 0 iç surun dış yüzü (− batı), z = 0 şehir zemini. Sahnede x: 0, y: 0, z: 0, r: -90 ile konur."""
import sys, random
from pathlib import Path
from math import cos, sin, pi, radians, hypot, degrees, atan2
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'kit/govdeler'))
from coklu import uret
import kara_surlari as S
from _bizans import *
OV = {'cali': ('saz', dict(renk='#5E4C33')), 'kazik': ('ahsap', dict(renk='#6B5136')), 'kalas': ('ahsap', dict(renk='#8A6D4A')), 'fici': ('ahsap', dict(renk='#7A5A3A')), 'cali': ('saz', dict(renk='#A08A5E')), 'deri': ('stuko', dict(renk='#6A4A32', leke=.30)),
      'deri': ('stuko', dict(renk='#8C6B4A', leke=.26)), 'hasir': ('hasir', dict(renk='#8F7A52')), 'yun': ('bez', dict(renk='#94866A')), 'siper': ('toprak', dict(renk='#7C6549')), 'moloz': ('moloz-kaba', dict(renk='#8F8168')),
      'kece-ak': ('stuko', dict(renk='#D6CCB6', leke=.07)), 'bez': ('bez', dict(renk='#A89B80')), 'kece': ('stuko', dict(renk='#8E2A20', leke=.08)), 'kalkan': ('stuko', dict(renk='#7E2A20', leke=.12)), 'kalkan2': ('saz', dict(renk='#A9884C')), 'demir': ('demir', {}), 'yaldiz': ('yaldiz', {})}
def hazir(m): S.over(m); m.over = {**m.over, **OV}; tasarruf(m, 14., 7)
ZP, ZD, YD0, YD1, K = S.ZP, S.ZD, S.YD0, S.YD1, S.K
A0, A1, G0, G1 = -14., 8., -1.4, 3.8                    # siperin uçları; son atışla açılan yarık
YS = -20.4                                              # kazıkların durduğu çizgi
def yum(x, a, b): t = max(0., min(1., (x - a) / (b - a))); return t * t * (3 - 2 * t)
rampa = lambda y: ZD + 5.2 * yum(y, -35., -20.6)

def egik(m, x, y, z, w, d, h, mat, r, k=.35, ton=None, j=.26):
    from mathutils import Euler
    ton = ton or r.uniform(.42, .72); E = Euler((r.uniform(-k, k), r.uniform(-k, k), r.uniform(0, TAU))).to_matrix(); c = Vector((x, y, z + h / 2)); p = [c + E @ Vector((sx * w / 2 * r.uniform(1 - j, 1 + j * .5), sy * d / 2 * r.uniform(1 - j, 1 + j * .5), sz * h / 2 * r.uniform(1 - j, 1 + j * .5))) for sz in (-1, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    o = r.uniform(0, 3); U = lambda a, b: [(u + o, v + o) for u, v in ((0, 0), (a, 0), (a, b), (0, b))]
    for q, a, b in (((4, 5, 6, 7), w, d), ((3, 2, 1, 0), w, d), ((0, 1, 5, 4), w, h), ((1, 2, 6, 5), d, h), ((2, 3, 7, 6), w, h), ((3, 0, 4, 7), d, h)): m.poly([tuple(p[i]) for i in q], mat, U(a, b), ton=ton)

yar = lambda x: yum(x, -17.5, -13) * (1 - yum(x, 6.5, 10.5))
zemin = lambda x, y: ZD + (max(ZD, rampa(y)) - ZD) * yar(x)                                               # sahne zemininin düz hâli
def yumru(m, x0, x1, y0, y1, g, mat, nx, ny):
    """Düzgün geçişli yüzey: köşe normalleri yükseltiden hesaplanır, üçgen kırıkları görünmez."""
    if m.lod: nx, ny = max(3, nx // (2 if m.lod == 1 else 5)), max(2, ny // (2 if m.lod == 1 else 5))
    P = [[(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny) for i in range(nx + 1)] for j in range(ny + 1)]; e = .16
    K_ = [[((a, b, g(a, b)), (-(g(a + e, b) - g(a - e, b)) / (2 * e), -(g(a, b + e) - g(a, b - e)) / (2 * e), 1.), (a + .3 * g(a, b), b + .8 * g(a, b))) for a, b in s_] for s_ in P]
    for j in range(ny):
        for i in range(nx):
            for T in ((K_[j][i], K_[j][i + 1], K_[j + 1][i + 1]), (K_[j][i], K_[j + 1][i + 1], K_[j + 1][i])): m.kart([t[0] for t in T], mat, [t[2] for t in T], [t[1] for t in T])
def yigin(m, x, y, z, rx, ry, h, seed=1, blok=22, mat='moloz', tas='sur-tas', duz=False):
    """Yıkıntı döküntüsü: zemine oturan pürüzlü moloz tepesi, eteğinde ve üstünde kırık taşlar."""
    r = random.Random(seed); f = [r.uniform(0, 6.28) for _ in range(6)]; Z0 = (lambda a, b: z) if duz else zemin
    def kot(a, b):
        u, v = (a - x) / rx, (b - y) / ry; t = atan2(v, u); q = hypot(u, v) / (1 + .16 * sin(2 * t + f[3]) + .11 * sin(5 * t + f[0]))
        n = (.30 * sin(a * 1.5 + f[1]) * sin(b * 1.7 + f[2]) + .16 * sin(a * 2.7 + b * 1.9 + f[4]) + .09 * sin(b * 4.1 - a * 3.4 + f[5])) / h
        return h * (max(0., 1 - q) ** 1.15 + n * yum(q, 1.15, .7)) - max(0., q - .95) * 1.6
    g = lambda a, b: Z0(a, b) + kot(a, b); n = (int(rx * 6), int(ry * 6))
    yumru(m, x - rx * 1.25, x + rx * 1.25, y - ry * 1.25, y + ry * 1.25, g, mat, *n)
    if m.lod == 2: return
    for i in range(blok * 5 if m.lod == 0 else blok // 2):
        a = r.uniform(0, TAU); q = r.uniform(.05, 1.3); s = r.uniform(.10, .30) if i % 5 else r.uniform(.36, .66); X, Y = x + rx * q * cos(a), y + ry * q * sin(a); egik(m, X, Y, max(g(X, Y), Z0(X, Y)) - .22 * s, s * r.uniform(1, 1.8), s, s * r.uniform(.6, .95), 'sur' if i % 10 == 0 else tas, r)

def kule_yikik(m, x, y0, y1, Tz, zt, seed, kal=1.5, ops_z=None):
    """Üstü uçmuş kule: dört kırık duvar, içi moloz dolu. Tz: köşe kotları (öngüney.. CCW)."""
    xy = dikd(x - 3.6, y0, x + 3.6, y1)
    for i in range(4):
        p, q = xy[i], xy[(i + 1) % 4]; L = hypot(q[0] - p[0], q[1] - p[1]); a, b = Tz[i], Tz[(i + 1) % 4]; r = random.Random(seed + i)
        T = [(L, b)] + [(L * (1 - k / 6), a + (b - a) * (1 - k / 6) + r.uniform(-1.1, .5)) for k in range(1, 6)] + [(0, a)]
        ops = [Op(L / 2, 5.4 + TEMEL, .8, 1.6, 'kemer', derin=.9, dolgu='karanlik', kemer=S.KEM)] if min(a, b) > 5.6 else []
        yikik_duvar(m, p, q, ZD - TEMEL, T, kal, 'sur', ops=ops, uclar=(False, False))
    m.poly([(x - 2.2, y0 + 1.4, zt), (x + 2.2, y0 + 1.4, zt), (x + 2.2, y1 - 1.4, zt + 1.), (x - 2.2, y1 - 1.4, zt + 1.)], 'moloz')

def parca(m, x, y, z, R, d, rot, eg, r):
    """Yekpare düşmüş örgü parçası: iki yüzü örgülü, kırık kenarları moloz."""
    from mathutils import Euler
    E = Euler((radians(eg), radians(r.uniform(-18, 18)), radians(rot)), 'XYZ').to_matrix(); n = 9 if m.lod == 0 else 5; c = Vector((x, y, z)); k = [(R * r.uniform(.62, 1.1) * cos(TAU * i / n), R * .72 * r.uniform(.62, 1.1) * sin(TAU * i / n)) for i in range(n)]
    A = [tuple(c + E @ Vector((u, -d / 2, v))) for u, v in k]; B = [tuple(c + E @ Vector((u * r.uniform(.72, .95), d / 2, v * r.uniform(.72, .95)))) for u, v in k]; M_ = [tuple(c + E @ Vector((u * r.uniform(.98, 1.16), r.uniform(-.12, .12) * d, v * r.uniform(.98, 1.16)))) for u, v in k]
    m.fill(A, 'sur', [(u + 3, v + 2.2) for u, v in k]); m.fill(B[::-1], 'sur', [(u, v + 1) for u, v in k][::-1])
    for i in range(n):
        j = (i + 1) % n
        for P, Q in ((A, M_), (M_, B)): m.poly([P[j], P[i], Q[i]], 'moloz', ton=r.uniform(.8, 1)); m.poly([P[j], Q[i], Q[j]], 'moloz', ton=r.uniform(.8, 1))

# ---------------------------------------------------------------- dış sur (x −62…62), ortası yıkık
def dis_sur(m):
    hazir(m); m.sik = False; T = lambda a, b, f, oy, ad, sd: kirik(b - a, lambda u: f(a + u), oy, ad if m.lod == 0 else ad * 2, sd)
    with m.part('guney'):
        S.dis_perde(m, 30, 62)
        yikik_duvar(m, (8.6, YD0), (22.6, YD0), ZD - TEMEL, T(8.6, 22.6, lambda x: 1.6 + 4.9 * yum(x, 8, 17.5) , .7, 1.0, 4), 4.6, 'sur', ops=[Op(9.6, S.ZP + 1.4 - ZD + TEMEL, .3, 1.0, 'dik', derin=.7, dolgu='karanlik')])
        kule_yikik(m, 26.2, YD0 - 4.9, YD0 + 2.4, (5.6, 8.4, 9.8, 7.0), 4.2, 5)
    with m.part('kuzey'):
        S.dis_perde(m, -62, -36.4)
        yikik_duvar(m, (-29.0, YD0), (-14.4, YD0), ZD - TEMEL, T(-29.0, -14.4, lambda x: 6.3 - 5.2 * yum(x, -23, -14.6), .8, 1.0, 9), 4.6, 'sur', ops=[Op(2.8, S.ZP + 1.4 - ZD + TEMEL, .3, 1.0, 'dik', derin=.7, dolgu='karanlik')])
        kule_yikik(m, -32.6, YD0 - 4.9, YD0 + 2.4, (8.8, 3.6, 6.2, 9.4), 2.6, 15)
    with m.part('dokuntu'):
        for q in ((11.8, -24.6, 0, 4.6, 3.6, 4.6, 4, 24), (18.4, -24.2, 0, 4.0, 2.8, 2.6, 5, 16), (25.6, -28.6, ZD, 4.6, 2.8, 2.2, 6, 18), (-18.4, -24.4, 0, 4.4, 3.4, 4.2, 7, 24), (-24.6, -24.4, 0, 3.8, 2.6, 2.4, 8, 14), (-31.6, -29.4, ZD, 5.0, 3.4, 3.0, 9, 24)): yigin(m, *q[:7], q[7])
        r = random.Random(12)                                        # yekpare düşmüş örgü parçaları: tuğla kuşakları yan yatmış
        for x, y, z, R, d, rot, eg in ((8.4, -27.2, -.75, 1.6, 1.1, 24, -24), (-14.8, -28.0, -1.7, 1.35, 1.0, -30, -30), (-20.6, -29.4, ZD - .05, 1.5, 1.2, 12, -22), (14.6, -29.0, ZD + .1, 1.3, 1.0, -18, -28), (21.0, -30.4, ZD + .1, 1.0, .8, 60, -30), (-26.4, -32.4, ZD, 1.2, .9, 40, -25)): parca(m, x, y, z, R, d, rot, eg, r)
        for k in range(420 if m.lod == 0 else 60):                       # yamaca ve sur dibine saçılmış ufak döküntü
            x, y = r.uniform(-34, 30) if k % 3 else r.uniform(-14, 10), -21.8 - 16 * r.random() ** 1.5; s_ = .09 + .36 * r.random() ** 2.4
            if m.lod < 2: egik(m, x, y, zemin(x, y) - .3 * s_, s_ * r.uniform(1, 1.7), s_, s_ * r.uniform(.6, .95), 'sur-tas', r)

# ---------------------------------------------------------------- iç sur (x −62…62): yarık kule −28'de, ayakta kule 28'de
def ic_sur(m):
    hazir(m); T = lambda a, b, f, oy, ad, sd: kirik(b - a, lambda u: f(a + u), oy, ad if m.lod == 0 else ad * 2, sd)
    with m.part('perde'):
        S.ic_perde(m, -62, -46); S.ic_perde(m, -46, -33.5, T=T(-46, -33.5, lambda x: 11.4 - 2.6 * yum(x, -42, -34), .6, 1.1, 3)); S.ic_perde(m, -22.5, -14, T=T(-22.5, -14, lambda x: 8.2 + 3.4 * yum(x, -21, -14.5), .6, 1.0, 6))
        S.ic_perde(m, -14, 9.5); S.ic_perde(m, 9.5, 15.5, T=T(9.5, 15.5, lambda x: 11.3 - 1.7 * sin((x - 9.5) / 6 * pi), .35, .8, 8)); S.ic_perde(m, 15.5, 22.5); S.ic_perde(m, 33.5, 62)
    with m.part('kule'): S.ic_kule(m, 'yikik', x=-28); S.ic_kule(m, 'sekizgen', x=28)

def hendek(m):
    hazir(m); m.sik = True; S.hendek(m, -62, -25); S.hendek(m, 23, 62)
    r = random.Random(8)                                             # dolgunun içinde kalan göğüs duvarı artıkları
    for a, b in ((-25, -21.4), (-15.2, -12.6), (17.6, 23)): yikik_duvar(m, (a, S.YH1), (b, S.YH1), ZD - 3., kirik(b - a, lambda u: ZD + .55, .5, .8, int(a) + 40), .8, 'sur-tas')

# ---------------------------------------------------------------- kazıklı toprak siper
def yatik(m, x, y, z, a, r=.42, h=1.15):
    """Devrik fıçı."""
    c, s = cos(radians(a)) * h / 2, sin(radians(a)) * h / 2; P = [(x - c, y - s, z), (x, y, z), (x + c, y + s, z)]; n = 14 if m.lod == 0 else 7; m.boru(P, [r * .82, r, r * .82], 'fici', n, uc=True)
    if m.lod == 0:
        for t in (-.42, -.2, .2, .42): q = r * (1 - .18 * abs(t) * 2) + .015; m.boru([(x + 2 * c * (t - .02), y + 2 * s * (t - .02), z), (x + 2 * c * (t + .02), y + 2 * s * (t + .02), z)], q, 'cali', n, uc=True)
def fici(m, x, y, z, r, h=1.08, R=.42):
    n = 10 if m.lod == 0 else 5
    with m.at(x, y, z, r.uniform(0, 90)):
        m.torna([(R * .82, 0), (R * .97, h * .28), (R, h * .5), (R * .97, h * .72), (R * .82, h)], n, 'fici', en_az=5)
        if m.lod == 0:
            for q in (.10, .30, .70, .90): e = R * (.82 + .18 * sin(pi * q)); m.torna([(e, h * q - .035), (e + .022, h * q - .03), (e + .022, h * q + .03), (e, h * q + .035)], n, 'cali')
        m.torna([(R * .80, h - .03), (R * .5, h + .10), (0, h + .17)], n, 'siper', en_az=5)
def demet(m, x, y, z, a, L, r, R=.27):
    """Çalı demeti: gövde, iki bağ, uçlarından taşan dallar."""
    c, s = cos(radians(a)), sin(radians(a)); P = lambda t, dz=0: (x + c * L * t, y + s * L * t, z + dz)
    m.boru([P(-.5), P(-.2), P(.2), P(.5)], [R * .8, R, R * .96, R * .74], 'cali', 7, uc=True)
    if m.lod: return
    for t in (-.25, .25): m.boru([P(t - .012), P(t + .012)], R * 1.06, 'cali', 7, uc=True)
    for k in range(9): e = 1 if k % 2 else -1; q = r.uniform(0, TAU); w = R * r.uniform(.2, .8); b = P(e * .44, w * sin(q)); u = P(e * r.uniform(.60, .80), w * sin(q) * 1.6 + r.uniform(-.05, .12)); o = w * cos(q); m.boru([(b[0] - s * o, b[1] + c * o, b[2]), (u[0] - s * o * 1.7, u[1] + c * o * 1.7, u[2])], .013, 'cali', 3)
def kazik(m, x, y, z0, z1, r, dx=0., dy=0., R=.12, kirik_=False):
    """Ucu sivri kazık (kirik_: kopuk, lifli uç)."""
    d = Vector((dx, dy, 1.)); P = lambda z: (x + dx * (z - z0), y + dy * (z - z0), z)
    if kirik_:
        m.boru([P(z0), P(z1)], [R, R * .95], 'kazik', 7, uc=True)
        for k in range(4 if m.lod == 0 else 0): a = r.uniform(0, TAU); m.boru([(P(z1)[0] + R * .5 * cos(a), P(z1)[1] + R * .5 * sin(a), z1 - .1), (P(z1)[0] + R * .7 * cos(a), P(z1)[1] + R * .7 * sin(a), z1 + r.uniform(.15, .45))], [.04, .008], 'kazik', 3)
    else: m.boru([P(z0), P((z0 + z1) / 2 - .1), P(z1 - .38), P(z1)], [R, R * r.uniform(.92, 1.05), R * .92, .018], 'kazik', 7 if m.lod == 0 else 4)

def siper(m):
    hazir(m); r = random.Random(29)
    ust = lambda x: 3.9 + .28 * sin(x * .8) + .16 * sin(x * 2.1 + 1)                                      # toprak dolgunun üstü
    ac = lambda x: yum(x, G0 - .9, G0 + .5) * (1 - yum(x, G1 - .5, G1 + .9))                               # yarıkta dolgu dağılmış
    def g(x, y):
        a = ac(x); uc = yum(x, A0 - .3, A0 + 1.6) * (1 - yum(x, A1 - 1.6, A1 + .3)); on = rampa(y) - .25; h = ust(x) - .12
        z = on + (2.95 + .22 * sin(x * 1.3) - on) * yum(y, -23.2, -20.8) if y < -20.35 else h + .42 * yum(y, -19.6, -18.9) - 1.75 * yum(y, -17.0, -14.7)
        d = max(on, ZP - .2) + .28 * sin(x * 2.3 + y) + .5 * max(0, 1 - abs(y + 20.6) / 2.4)
        return (z * (1 - a) + min(z, d) * a) * uc + (rampa(y) - .5 if y < -20 else ZP - .4) * (1 - uc)
    with m.part('toprak'):
        nx, ny = (56, 15); X = [A0 + (A1 - A0) * i / nx for i in range(nx + 1)]
        for a, b, ny in ((-23.4, -20.36, 5), (-20.34, -14.4, 8)): engebe(m, A0, A1, a, b, g, 'siper', 46 if m.lod == 0 else 30, ny)
        X = [A0 + (A1 - A0) * i / 46 for i in range(47)] if m.lod == 0 else [A0 + (A1 - A0) * i / 12 for i in range(13)]     # kazıkların ardındaki toprak yüzü
        for p, q in zip(X, X[1:]): m.poly([(p, -20.35, g(p, -20.4) - .1), (q, -20.35, g(q, -20.4) - .1), (q, -20.35, max(g(q, -20.3), g(q, -20.4) - .1)), (p, -20.35, max(g(p, -20.3), g(p, -20.4) - .1))], 'siper')
    if m.lod == 2:
        for a, b in ((A0 + .4, G0), (G1, A1 - .4)): m.box(a, YS - .1, 1.6, b, YS + .1, 4.9, 'kazik')
        return
    bos = lambda x: G0 < x < G1
    with m.part('kazik'):
        x = A0 + .3
        while x < A1 - .2:
            if bos(x):
                if r.random() < .62: kazik(m, x, YS + r.uniform(-.3, .3), 1.7, r.uniform(2.9, 3.8), r, r.uniform(-.35, .35), r.uniform(-.25, .75), r.uniform(.09, .13), True)
            else:
                u = r.random(); z1 = r.uniform(4.55, 5.05) if u < .66 else r.uniform(5.1, 5.75); kazik(m, x, YS + r.uniform(-.09, .09), 1.4, z1, r, r.uniform(-.05, .05), r.uniform(-.10, .02), r.uniform(.085, .145))
            x += r.uniform(.27, .44) * (1 if m.lod == 0 else 2)
        for k in range(8):                                             # öne eğik dayanak kazıkları (saldırana dönük)
            x = A0 + 1.2 + k * 2.7 + r.uniform(-.5, .5)
            if not bos(x) and x < A1 - .4: kazik(m, x, YS - .3, 1.6, 3.6 + r.uniform(0, .5), r, r.uniform(-.1, .1), -.72, .085)
        for z in (2.75, 3.65, 4.4):                                     # yatay kuşaklar
            for a, b in ((A0 + .2, G0 + .1), (G1 - .1, A1 - .2)):
                u = a
                while u < b - .4: v = min(b, u + r.uniform(2.6, 4.4)); m.boru([(u - .15, YS - .17, z + r.uniform(-.12, .12)), (v + .15, YS - .17, z + r.uniform(-.12, .12))], r.uniform(.055, .08), 'kazik', 5, uc=True); u = v
        for a, b in ((A0 + .3, G0 - .2), (G1 + .2, A1 - .4)):           # sırtına çakılı kalaslar
            for k in range(3):
                u = a
                while u < b - .5: v = min(b, u + r.uniform(1.8, 3.2)); z = 3.05 + .42 * k + r.uniform(-.05, .05); m.box(u + .02, YS + .14, z, v - .02, YS + .20, z + .34, 'kazik', alt=True); u = v
    with m.part('ortu'):                                               # deriler, dal örgüsü çitler
        for x, z, w, h, mt in ((-12.4, 2.7, 1.5, 1.6, 'deri'), (-9.4, 2.9, 1.7, 1.35, 'deri'), (-7.5, 2.55, 1.3, 1.7, 'deri'), (-3.1, 2.8, 1.5, 1.45, 'deri'), (5.0, 2.7, 1.45, 1.6, 'deri'), (6.9, 2.9, 1.2, 1.4, 'deri')):
            P = [(x - w / 2, YS - .29, z), (x + w / 2, YS - .30, z + .12), (x + w / 2 - .08, YS - .27, z + h), (x + .1, YS - .34, z + h - .07), (x - w / 2 + .06, YS - .27, z + h + .05)]; m.fill(P, mt); m.fill([(a, b + .03, c) for a, b, c in P[::-1]], mt)
        for x, z, w, h in ((-10.9, 2.5, 1.7, 1.5), (-5.4, 2.6, 2.0, 1.6), (4.2, 2.35, 1.1, 1.3)): m.box(x - w / 2, YS - .34, z, x + w / 2, YS - .26, z + h, 'hasir', alt=True)
    with m.part('fici'):
        x = A0 + .9
        while x < A1 - .6:
            if not (G0 - .5 < x < G1 + .5): fici(m, x, -19.62 + r.uniform(-.10, .10), ust(x) - .18, r, r.uniform(.92, 1.12), r.uniform(.38, .45))
            x += r.choice((.98, 1.02, 1.05, 1.75))
        for x, y, z, a in ((G0 + .9, -23.2, 2.35, 24), (G1 - .5, -24.6, 1.72, -48), (1.6, -26.4, .95, 14), (-.6, -18.4, 3.3, 10), (4.9, -27.6, .22, -9)): yatik(m, x, y, z, a)
    with m.part('demet'):
        for k in range(15):
            x = A0 + 1.1 + k * 1.45
            if not bos(x) and x < A1 - .8: demet(m, x + r.uniform(-.3, .3), YS - .75 + r.uniform(-.25, .2), rampa(-21.2) + .28 + r.uniform(0, .75), r.uniform(-14, 14), r.uniform(1.6, 2.3), r)
        for x, y, z in ((-8.6, YS - 1.1, 2.75), (-1.9, YS - .9, 2.8), (6.4, YS - 1.0, 2.8), (-4.2, -19.0, ust(-4.2) + .1)): m.boru([(x - .62, y, z + .32), (x - .5, y, z + .33), (x, y + .03, z + .36), (x + .5, y, z + .33), (x + .62, y, z + .32)], [.16, .34, .40, .35, .15], 'hasir', 11, uc=True)
    with m.part('ok'):                                                  # yamaca saplanmış oklar
        for k in range(110 if m.lod == 0 else 0):
            x, y = r.uniform(-15, 17), r.uniform(-39.5, -23.6); z = zemin(x, y); a, e = r.uniform(-.22, .22), r.uniform(.22, .5); m.boru([(x, y, z - .08), (x + a * .7, y + e * .7, z + .42), (x + a, y + e, z + .60)], [.009, .009, .024], 'kazik', 3)
    with m.part('yikinti'):                                            # yarıktan aşağı dökülen kalas ve kazıklar
        for x, y, a, L, dz in ((.4, -23.8, 70, 3.4, .0), (2.6, -22.6, 115, 3.0, .15), (3.4, -25.6, 20, 2.6, .05), (-.8, -25.2, 150, 2.8, .1), (1.4, -21.3, 95, 2.4, .35), (4.6, -23.6, 60, 2.6, .1)):
            c, s = cos(radians(a)) * L / 2, sin(radians(a)) * L / 2; m.boru([(x - c, y - s, rampa(y - s) + .10 + dz), (x + c, y + s, rampa(y + s) + .14 + dz + r.uniform(0, .25))], r.uniform(.075, .12), 'kazik', 6, uc=True)

# ---------------------------------------------------------------- tekrar eden kesit (56 m, uzak hat) ve kırık dişli hâli
def kesit(ic, dis, sd):
    def kur(m):
        hazir(m); m.sik = True; X = 28.; r = random.Random(sd)
        with m.part('ic-sur'):
            S.ic_perde(m, -X, -6); S.ic_perde(m, -6, 1, T=kirik(7, lambda u: 11.2 - 1.6 * sin(u / 7 * pi), .4, .9, sd)); S.ic_perde(m, 1, 8.5); S.ic_perde(m, 8.5, 19.5, mazgalli=False); S.ic_perde(m, 19.5, X)
        with m.part('ic-kule'): S.ic_kule(m, ic, x=14, merdiven=True)
        with m.part('dis-sur'): S.dis_perde(m, -X, 4); yikik_duvar(m, (4, YD0), (14, YD0), ZD - TEMEL, kirik(10, lambda u: 6.0 - 2.6 * sin(u / 10 * pi), .5, 1., sd + 3), 4.6, 'sur'); S.dis_perde(m, 14, X)
        with m.part('dis-kule'): S.dis_kule(m, dis, x=-14)
        with m.part('hendek'): S.hendek(m, -X, X)
        with m.part('yigin'): yigin(m, 9, YD0 - 2.2, ZD, 4.4, 2.6, 1.9, sd, 9, duz=True)
    return kur

# ---------------------------------------------------------------- başlıklar: börk ya da sarık, sırtta yuvarlak kalkan (başın tepesi 0, 0, 0)
def _kalkan(m, z=-.60, y=.235, R=.31):
    n = (16, 9, 6)[m.lod]; c = [(R * cos(TAU * i / n), 0, R * sin(TAU * i / n)) for i in range(n)]; H = [[(x * k, y + d, z + q * k) for x, _, q in c] for k, d in ((1, -.012), (1, .012), (.82, .045), (.45, .075), (.20, .085))]
    for A, B, mt in zip(H, H[1:], ('kalkan',) * 4):
        for i in range(n): j = (i + 1) % n; m.poly([A[i], A[j], B[j], B[i]][::-1], mt)
    m.poly(H[0][::1], 'kalkan'); B = [[(x * k, y + d, z + q * k) for x, _, q in c] for k, d in ((.20, .085), (.17, .125), (.06, .15))]
    for A, C in zip(B, B[1:]):
        for i in range(n): j = (i + 1) % n; m.poly([A[i], A[j], C[j], C[i]][::-1], 'kalkan')
    m.poly(B[-1][::-1], 'kalkan')
def bork_kalkan(m):
    m.over = OV; n = (14, 8, 6)[m.lod]
    Y = [(0, -.095, .112, .118, 0), (.0, .0, .116, .121, 0), (.012, .10, .108, .108, 12), (.045, .185, .100, .078, 38), (.105, .222, .096, .050, 88), (.160, .175, .094, .034, 150), (.178, .06, .090, .026, 176), (.182, -.06, .082, .020, 180), (.180, -.12, .055, .012, 180)]
    if m.lod == 2: Y = [Y[0], Y[2], Y[4], Y[8]]
    m.loft([[(a * cos(TAU * i / n), y + b * sin(TAU * i / n) * cos(e * pi / 180), z - b * sin(TAU * i / n) * sin(e * pi / 180)) for i in range(n)] for y, z, a, b, e in Y], 'kece-ak', ust=True); _kalkan(m)
def sarik_kalkan(m):
    m.over = {**OV, 'bez': ('bez', dict(renk='#D8CDB4')), 'kalkan': ('stuko', dict(renk='#7A6038', leke=.14))}; n = (16, 9, 6)[m.lod]; r = random.Random(5)
    P = [(.098, -.105), (.128, -.095), (.140, -.070), (.126, -.052), (.146, -.040), (.150, -.012), (.130, .006), (.138, .018), (.128, .044), (.104, .056), (.075, .060)]
    m.loft([[(R * (1 + .035 * sin(3 * a + 9 * z) + .02 * r.uniform(-1, 1)) * cos(a), R * 1.08 * (1 + .03 * cos(2 * a + 20 * z)) * sin(a), z + .012 * sin(a * 2 + 1)) for a in [TAU * i / n for i in range(n)]] for R, z in (P if m.lod < 2 else P[1::4])], 'bez'); m.torna([(.078, .045), (.072, .078), (.045, .102), (0, .11)], n, 'kalkan'); _kalkan(m, R=.29)
def tahta(m): hazir(m); r = random.Random(2); egik(m, 0, 0, -.1, 1.1, .2, .07, 'fici', r, .1)
def tas(m): hazir(m); m.over = {**m.over, 'sur-tas': ('kesme-tas-kucuk', dict(tas='#7A6E5C'))}; r = random.Random(7); egik(m, 0, 0, -.22, .62, .48, .42, 'sur-tas', r, .2, .55, .34)

g1 = {'bati': ((14, -48, 4.), (-2, -18, 3), 46), 'ust': ((-34, -52, 18), (0, -14, 2), 46), 'yakin': ((9, -33, 1.6), (-1, -20, 3.4), 50)}; y = {'yakin': ((1.0, 1.7, .5), (0, .1, -.2), 40)}
b = (70000, 14000, 3000)
uret(__file__, [
    dict(id='siper', ad='Kazıklı toprak siper (stavroma), 29 Mayıs 1453', kur=siper, butce=(60000, 16000, 1500), gorus=g1), dict(id='dis-sur', ad='Dış sur, Lykos vadisi, yıkık', kur=dis_sur, butce=b, gorus=g1), dict(id='ic-sur', ad='İç sur, Lykos vadisi', kur=ic_sur, butce=b, gorus=g1), dict(id='hendek', ad='Hendek, ortası dolu', kur=hendek, butce=b, gorus=g1),
    dict(id='kesit-a', ad='Kara surları, 56 m, kuşatmada', kur=kesit('kare', 'hilal', 3), butce=b, gorus=g1), dict(id='kesit-b', ad='Kara surları, 56 m, kuşatmada (sekizgen)', kur=kesit('sekizgen', 'kare', 11), butce=b, gorus=g1),
    dict(id='bork-kalkan', ad='Börk ve sırtta kalkan', kur=bork_kalkan, butce=(900, 300, 140), gorus=y), dict(id='sarik-kalkan', ad='Sarık ve sırtta kalkan', kur=sarik_kalkan, butce=(1100, 400, 120), gorus=y), dict(id='tahta', ad='Fıçı tahtası', kur=tahta, butce=(60, 30, 20)), dict(id='tas', ad='Kopan taş', kur=tas, butce=(60, 30, 20)),
])
