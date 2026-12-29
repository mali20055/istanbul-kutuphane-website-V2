"""1509 ve 1766 depremleri. Fatih'in ilk camisi (1470) kubbesi çökmüş hâliyle: harim cephesi, son cemaat revakı, kırık kasnak, minare kütükleri; avlu revakı gözü,
şadırvan, moloz yığınları, düşmüş kubbe parçası, yatan minare, ahşap payanda. 1509 için minaresi kırık küçük cami ve halkın kurduğu barınaklar.
Dayanak: ilk cami 26 m ana kubbeli, kıble yönünde tek yarım kubbeli, iki yanda üçer küçük kubbeliydi (TDV İA “Fâtih Camii ve Külliyesi”); 1766'da ana kubbe, yan kubbelerin bir bölümü ve minareler yıkıldı.
Cephe düzeni, yükseklikler ve kırıkların yeri temsilîdir. Ön yüz -Y. python build.py [--hizli] [ad ...]"""
import random, sys
from pathlib import Path
from math import sin, cos, pi, radians, hypot, asin, atan2, degrees
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'kit/govdeler')); sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'kit'))
from coklu import uret
from _bizans import yikik_duvar, kirik
from ist3d.model import Op, cokgen, dikd
from mathutils import Vector, Matrix, Euler
TAU = 2 * pi
MAT = {'kesme': ('kesme-tas-osmanli', dict(tas='#C2B69B')), 'mermer': ('mermer', dict(renk='#D6CFBF')), 'granit': ('mermer', dict(renk='#D6CFBF', carpan='#A79C90')), 'porfir': ('mermer', dict(renk='#D6CFBF', carpan='#8C6A5E')), 'kemerk': ('mermer', dict(renk='#D6CFBF', carpan='#B98672')),
       'kursun': ('kursun', {}), 'siva': ('stuko', dict(renk='#CDBFA4', leke=.14)), 'kalem': ('stuko', dict(renk='#CDBFA4', leke=.14, carpan='#A9705C')), 'catlak': ('stuko', dict(renk='#CDBFA4', leke=.14, carpan='#2E2823')), 'moloz': ('moloz-kaba', dict(renk='#A3967F')), 'toz': ('toprak', dict(renk='#A09078')),
       'tugla': ('tugla-osmanli', {}), 'almasik': ('almasik-osmanli', {}), 'pen': ('p-osmanli', {}), 'ahsap': ('ahsap', dict(renk='#8C6F4E')), 'ahsap2': ('ahsap', dict(renk='#8C6F4E', carpan='#B5A58E')), 'demir': ('demir', dict(renk='#4A443E')), 'yaldiz': ('yaldiz', {}),
       'bez': ('bez', dict(renk='#CFC2A6')), 'bezk': ('bez', dict(renk='#CFC2A6', carpan='#A8594A')), 'bezm': ('bez', dict(renk='#CFC2A6', carpan='#6F7F86')), 'bezs': ('bez', dict(renk='#CFC2A6', carpan='#B4975C')), 'hasir': ('hasir', dict(renk='#A08A5E')), 'kiremit': ('kiremit-alaturka', dict(renk='#9A6048'))}
def kir(m): m.over = MAT; m.izgara = 0
yum = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(max(0., min(1., (x - a) / (b - a))))
def capraz(m, M_):      # yerel çerçeveye serbest dönüş
    class _C:
        def __enter__(s): s.o = m._mat; m._mat = m._mat @ M_
        def __exit__(s, *a): m._mat = s.o
    return _C()
def don(x=0, y=0, z=0, rx=0, ry=0, rz=0): return Matrix.Translation((x, y, z)) @ Euler((radians(rx), radians(ry), radians(rz)), 'XYZ').to_matrix().to_4x4()

# ---------------------------------------------------------------- parçalar
def egik(m, x, y, z, w, d, h, mat, r, k=.35, ton=None, j=.24):
    """Rastgele eğik kırık taş."""
    ton = ton or r.uniform(.72, 1.); E = Euler((r.uniform(-k, k), r.uniform(-k, k), r.uniform(0, TAU))).to_matrix(); c = Vector((x, y, z + h / 2)); p = [c + E @ Vector((sx * w / 2 * r.uniform(1 - j, 1 + j * .5), sy * d / 2 * r.uniform(1 - j, 1 + j * .5), sz * h / 2 * r.uniform(1 - j, 1 + j * .5))) for sz in (-1, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    o = r.uniform(0, 3); U = lambda a, b: [(u + o, v + o) for u, v in ((0, 0), (a, 0), (a, b), (0, b))]
    for q, a, b in (((4, 5, 6, 7), w, d), ((3, 2, 1, 0), w, d), ((0, 1, 5, 4), w, h), ((1, 2, 6, 5), d, h), ((2, 3, 7, 6), w, h), ((3, 0, 4, 7), d, h)): m.poly([tuple(p[i]) for i in q], mat, U(a, b), ton=ton)
def yigin(m, x, y, rx, ry, h, seed=1, blok=60, tas=('kesme', 'kesme', 'moloz', 'tugla', 'moloz'), ek=(), z=0., tepe=1.1):
    """Enkaz yığını: tozlu, pürüzlü tepe; içinde kırık taş, tuğla, kurşun levha, kalas."""
    r = random.Random(seed); f = [r.uniform(0, 6.28) for _ in range(6)]
    def kot(a, b):
        u, v = (a - x) / rx, (b - y) / ry; t = atan2(v, u); q = hypot(u, v) / (1 + .15 * sin(2 * t + f[3]) + .10 * sin(5 * t + f[0]))
        n = (.26 * sin(a * 1.1 + f[1]) * sin(b * 1.3 + f[2]) + .16 * sin(a * 2.3 + b * 1.7 + f[4]) + .07 * sin(b * 4.1 - a * 3.4 + f[5]))
        return h * (max(0., 1 - q) ** tepe) + n * min(1., h) * yum(q, 1.1, .6) - max(0., q - .92) * 1.4
    g = lambda a, b: z + kot(a, b); k = {0: 3.2, 1: 1.6, 2: .7}[m.lod]; nx, ny = max(4, int(rx * k)), max(4, int(ry * k)); e = .12; X = lambda i: x - rx * 1.2 + rx * 2.4 * i / nx; Y = lambda j: y - ry * 1.2 + ry * 2.4 * j / ny
    G = [[((X(i), Y(j), g(X(i), Y(j))), (-(g(X(i) + e, Y(j)) - g(X(i) - e, Y(j))) / (2 * e), -(g(X(i), Y(j) + e) - g(X(i), Y(j) - e)) / (2 * e), 1.), (X(i), Y(j))) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx):
            for T in ((G[j][i], G[j][i + 1], G[j + 1][i + 1]), (G[j][i], G[j + 1][i + 1], G[j + 1][i])):
                if max(t[0][2] for t in T) > z - .12: m.kart([t[0] for t in T], 'toz', [t[2] for t in T], [t[1] for t in T])
    if m.lod == 2: return
    for i in range(blok if m.lod == 0 else blok // 5):
        a = r.uniform(0, TAU); q = r.uniform(0, 1) ** .6 * 1.22; s = r.uniform(.14, .34) if i % 4 else r.uniform(.42, .8); X_, Y_ = x + rx * q * cos(a), y + ry * q * sin(a); t = tas[i % len(tas)]
        egik(m, X_, Y_, max(g(X_, Y_), z) - .25 * s, s * r.uniform(1.1, 1.9), s, s * r.uniform(.55, .9), t, r, .45)
    for i in range(int(len(ek) * (blok // 9)) if m.lod == 0 else 0):
        a = r.uniform(0, TAU); q = r.uniform(.1, .95); X_, Y_ = x + rx * q * cos(a), y + ry * q * sin(a); t = ek[i % len(ek)]
        if t == 'kursun':    # buruşmuş kurşun levha
            with capraz(m, don(X_, Y_, max(0, g(X_, Y_)) + .22, r.uniform(-24, 24), r.uniform(-24, 24), r.uniform(0, 360))):
                w, d = r.uniform(.5, .9), r.uniform(.4, .7); K = [[(w * (u - .5) * 2, d * (v - .5) * 2, r.uniform(-.1, .12)) for u in (0, .5, 1)] for v in (0, .5, 1)]
                for b in range(2):
                    for c in range(2): q_ = [K[b][c], K[b][c + 1], K[b + 1][c + 1], K[b + 1][c]]; m.poly(q_, 'kursun'); m.poly([(p[0], p[1], p[2] - .015) for p in q_[::-1]], 'kursun')
        else:                 # kırık kalas
            L = r.uniform(1.4, 3.4); al = r.uniform(4, 34); c_ = r.uniform(0, 360)
            with capraz(m, don(X_, Y_, max(0, g(X_, Y_)) + .1, 0, -al, c_)): m.box(-L * .3, -.08, -.07, L * .7, .08, .08, 'ahsap', alt=True)
def kabuk(m, cx, cy, R, z, yuk, a0, a1, tmax, na, nt, kal, dis='kursun', ic='siva', kes='tugla', seed=1, oyn=.05, kusak=None):
    """Kırık kubbe kabuğu. tmax(derece) → 0 etek, 1 tepe. Dışı kurşun, içi sıvalı, kırığı tuğla."""
    r = random.Random(seed); Rs = (R * R + yuk * yuk) / (2 * yuk); T0 = asin(min(1, R / Rs)); na = max(6, na // (1, 2, 4)[m.lod]); nt = max(3, nt // (1, 2, 3)[m.lod]); tam = a1 - a0 > 359
    def P(a, t, k): th = T0 * (1 - t); return (cx + (Rs - k) * sin(th) * cos(radians(a)), cy + (Rs - k) * sin(th) * sin(radians(a)), z + yuk - Rs + (Rs - k) * cos(th))
    A = [a0 + (a1 - a0) * i / na for i in range(na + 1)]; tt = [min(1., max(.02, tmax(a) + (r.uniform(-oyn, oyn) if tmax(a) < .97 else 0))) for a in A]
    if tam: tt[-1] = tt[0]
    def q_(pts, uv, mat):
        Q, U = [], []
        for p, u in zip(pts, uv):
            if not Q or ((Vector(p) - Vector(Q[-1])).length > 1e-4 and (Vector(p) - Vector(Q[0])).length > 1e-4): Q.append(p); U.append(u)
        if len(Q) > 2: m.poly(Q, mat, U)
    for i in range(na):
        a, b, ta, tb = A[i], A[i + 1], tt[i], tt[i + 1]
        for j in range(nt):
            u0, u1 = j / nt, (j + 1) / nt; s = Rs * T0; uv = [(radians(a) * R, u0 * ta * s), (radians(b) * R, u0 * tb * s), (radians(b) * R, u1 * tb * s), (radians(a) * R, u1 * ta * s)]
            q_([P(a, u0 * ta, 0), P(b, u0 * tb, 0), P(b, u1 * tb, 0), P(a, u1 * ta, 0)], uv, dis)
            q_([P(b, u0 * tb, kal), P(a, u0 * ta, kal), P(a, u1 * ta, kal), P(b, u1 * tb, kal)], [uv[1], uv[0], uv[3], uv[2]], kusak if kusak and .1 < u1 * ta < .32 else ic)
        if min(ta, tb) < .995: q_([P(a, ta, 0), P(b, tb, 0), P(b, tb, kal), P(a, ta, kal)], [(radians(a) * R, 0), (radians(b) * R, 0), (radians(b) * R, kal), (radians(a) * R, kal)], kes)
    if not tam:
        for a, t, sg in ((a0, tt[0], 1), (a1, tt[-1], -1)):
            for j in range(nt):
                q = [P(a, j / nt * t, kal), P(a, j / nt * t, 0), P(a, (j + 1) / nt * t, 0), P(a, (j + 1) / nt * t, kal)]; q_(q if sg > 0 else q[::-1], [(0, j * .5), (kal, j * .5), (kal, j * .5 + .5), (0, j * .5 + .5)], kes)
def silindir(m, cx, cy, R, z0, f, kal, mat='kesme', ic='moloz', kes='moloz', a0=0, a1=360, n=20, R0=None, seed=1, oyn=.35, dizi=1):
    """Kırık tepeli silindir duvar (minare gövdesi, kasnak, kule). f(derece) → üst kot."""
    r = random.Random(seed); n = max(6, n // (1, 2, 3)[m.lod]); tam = a1 - a0 > 359; A = [a0 + (a1 - a0) * i / n for i in range(n + 1)]; Z = [f(a) + r.uniform(-oyn, oyn) for a in A]; R0 = R0 or R
    if tam: Z[-1] = Z[0]
    P = lambda a, z, k: (lambda q: (cx + q * cos(radians(a)), cy + q * sin(radians(a)), z))((R0 + (R - R0) * min(1, max(0, (z - z0) / 10))) - k)
    for i in range(n):
        a, b = A[i], A[i + 1]; ua, ub = radians(a) * R, radians(b) * R
        for j in range(dizi):
            p0, p1, q0, q1 = [z0 + (zz - z0) * t for zz in (Z[i], Z[i + 1]) for t in (j / dizi, (j + 1) / dizi)]
            m.poly([P(a, p0, 0), P(b, q0, 0), P(b, q1, 0), P(a, p1, 0)], mat, [(ua, p0), (ub, q0), (ub, q1), (ua, p1)]); m.poly([P(b, q0, kal), P(a, p0, kal), P(a, p1, kal), P(b, q1, kal)], ic, [(ub, q0), (ua, p0), (ua, p1), (ub, q1)])
        m.poly([P(a, Z[i], 0), P(b, Z[i + 1], 0), P(b, Z[i + 1], kal), P(a, Z[i], kal)], kes)
    if not tam:
        for i, sg in ((0, 1), (n, -1)): q = [P(A[i], z0, kal), P(A[i], z0, 0), P(A[i], Z[i], 0), P(A[i], Z[i], kal)]; m.poly(q if sg > 0 else q[::-1], kes)
def catlak(m, x, y, z, dx, dz, w, seed, n=9, yon=(1, 0)):
    """Duvar yüzünde kırık çizgili çatlak (yüzeyden 1,5 cm önde koyu şerit). yon: duvarın yatay doğrultusu."""
    if m.lod == 2: return
    r = random.Random(seed); P = [(dx * i / n + (r.uniform(-.28, .28) if 0 < i < n else 0), dz * i / n) for i in range(n + 1)]; W = [w * (.3 + .7 * sin(pi * min(1, (i + .6) / n)) ) * r.uniform(.6, 1.2) for i in range(n + 1)]; N = (yon[1], -yon[0])
    K = lambda u, v: (x + yon[0] * u + N[0] * .02, y + yon[1] * u + N[1] * .02, z + v)
    for i in range(n): (a, b), (c, d) = P[i], P[i + 1]; m.poly([K(a - W[i] / 2, b), K(a + W[i] / 2, b), K(c + W[i + 1] / 2, d), K(c - W[i + 1] / 2, d)], 'catlak')
def sutun_o(m, x, y, h, r, mat='granit', z=0.):
    """Baklavalı başlıklı Osmanlı sütunu."""
    with m.at(x, y, z):
        m.pahli(0, 0, 0, r * 3.1, r * 3.1, r * .7, 'mermer', .05); n = 14
        m.torna([(r * 1.4, r * .7), (r * 1.5, r * .95), (r * 1.4, r * 1.2), (r * 1.12, r * 1.3), (r * 1.04, r * 1.5), (r, h * .4), (r * .93, h - r * 2.9), (r * 1.06, h - r * 2.85), (r * 1.06, h - r * 2.65), (r * .93, h - r * 2.6)], n, mat)
        k = r * 1.75; o = r * 1.0; zb, zt = h - r * 2.6, h - r * .5; O = [(o / cos(pi / 8) * cos(TAU * (i + .5) / 8), o / cos(pi / 8) * sin(TAU * (i + .5) / 8), zb) for i in range(8)]; S = [(k, k * .42), (k * .42, k), (-k * .42, k), (-k, k * .42), (-k, -k * .42), (-k * .42, -k), (k * .42, -k), (k, -k * .42)]
        m.loft([O, [(a * .84, b * .84, (zb + zt) / 2) for a, b in S], [(a, b, zt) for a, b in S]], 'mermer'); m.pahli(0, 0, zt, k * 2.12, k * 2.12, r * .5, 'mermer', .04, alt=True)
def goz_ustu(m, x0, y0, x1, y1, z, R, kub=True, cat=True):
    """Bir revak gözünün örtüsü: içten pandantifli kubbe, dıştan kurşunlu kubbecik."""
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; n = 16 if m.lod == 0 else 8; ri = R * .92
    if m.lod < 2:
        K = [(ri * cos(TAU * i / n), ri * sin(TAU * i / n)) for i in range(n + 1)]
        def kare(i): a = TAU * i / n; c, s = cos(a), sin(a); k = max(abs(c), abs(s)); return ((x1 - x0) / 2 * c / k, (y1 - y0) / 2 * s / k)
        for i in range(n): a, b = kare(i), kare(i + 1); m.poly([(cx + b[0], cy + b[1], z - 1.1), (cx + a[0], cy + a[1], z - 1.1), (cx + K[i][0], cy + K[i][1], z), (cx + K[i + 1][0], cy + K[i + 1][1], z)], 'siva')
        for j in range(4):
            t0, t1 = pi / 2 * j / 4, pi / 2 * (j + 1) / 4
            for i in range(n):
                q = [(cx + ri * cos(t) * cos(TAU * k / n), cy + ri * cos(t) * sin(TAU * k / n), z + ri * .8 * sin(t)) for t, k in ((t0, i + 1), (t0, i), (t1, i), (t1, i + 1))]; m.poly(q if j < 3 else q[:3], 'kalem' if j == 0 else 'siva')
    if cat: m.box(x0, y0, z + .1, x1, y1, z + .55, 'kursun')
    if kub:
        with m.at(cx, cy): m.torna([(R + .12, z + .5), (R + .12, z + 1.0), (R + .28, z + 1.08), (R + .28, z + 1.2), (R, z + 1.24)], 20, 'kesme'); m.kubbe(R + .05, z + 1.2, 'kursun', yuk=R * .82, n=24, halka=6); m.alem(0, 0, z + 1.2 + R * .82, 1.3)

# ---------------------------------------------------------------- Fatih Camii, 1766
W, YR = 25., 7.0                                       # harimin yarı eni, son cemaat revakının derinliği
KX = [-25., -18.05, -11.1, -4.15, 4.15, 11.1, 18.05, 25.]
SH = 7.6                                               # revak sütunu boyu
def pencereler(L, xs, v1=1.3, v2=6.4): return [Op(x, v1, 1.5, 2.7, 'dik', .4, 'karanlik', cerceve=('mermer', .3, .07)) for x in xs] + [Op(x, v2, 1.35, 2.4, 'sivri', .4, 'pen', cerceve=('mermer', .18, .04)) for x in xs]
def fatih(m):
    kir(m); r = random.Random(1766); CY = 15.3
    # harim cephesi: sol yarı sağlam, sağ yarı kırık
    m.duvar((-W, 0), (7.5, 0), -.4, 14.6, 'kesme', pencereler(0, [W - 21.6, W - 14.6, W - 7.6]) + [Op(W, .4, 3.7, 7.7, 'sivri', 1.3, 'karanlik', cerceve=('mermer', .9, .16))])
    sag = lambda u: 14.2 - 5.6 * yum(u, 3, 9) + 1.8 * yum(u, 12, 17.5)
    yikik_duvar(m, (7.5, 0), (W, 0), -.4, kirik(W - 7.5, sag, .7, 1.1, 5), 1.5, 'kesme', 'moloz', ops=[Op(3.5, 1.7, 1.5, 2.7, 'dik', .4, 'karanlik', cerceve=('mermer', .3, .07)), Op(10.6, 1.7, 1.5, 2.7, 'dik', .4, 'karanlik', cerceve=('mermer', .3, .07)), Op(14.6, 1.7, 1.5, 2.7, 'dik', .4, 'karanlik')], uclar=(False, True))
    m.silme([(-W, 0), (7.6, 0)], 14.1, [(0, 0), (.14, .08), (.14, .22), (.38, .42), (.38, .6), (0, .62)], 'mermer', kapali=False)
    m.duvar((-W, 31), (-W, 0), -.4, 14.6, 'kesme', [Op(u, v, 1.6, h, t, .4, d) for u in (4, 9.4, 14.8, 20.2, 25.6) for v, h, t, d in ((1.6, 2.6, 'dik', 'karanlik'), (7.2, 2.6, 'sivri', 'pen'))])
    yikik_duvar(m, (W, 0), (W, 31), -.4, kirik(31, lambda u: 10.2 + 4.2 * yum(u, 7, 13), .5, 1.6, 8), 1.4, 'kesme', 'moloz', uclar=(False, False))
    m.duvar((W, 31), (-W, 31), -.4, 14.6, 'kesme')
    # yan kanatların kurşun örtüsü ve üçer kubbesi (sağdaki ilk göz çöktü)
    m.poly([(-W, 0, 14.7), (-14.5, 0, 14.7), (-14.5, 31, 14.9), (-W, 31, 14.9)], 'kursun'); m.poly([(14.5, 11, 14.7), (W, 11, 14.7), (W, 31, 14.9), (14.5, 31, 14.9)], 'kursun')
    for sx in (-1, 1):
        for i in range(3):
            y = 5.3 + i * 10.2
            if sx > 0 and i == 0: continue
            with m.at(sx * 19.8, y): m.dilim(5.0, 14.6, 16.5, 'kesme', [Op(m.aciu(5.0, a), .3, .7, 1.3, 'kemer', .25, 'pen') for a in range(15, 360, 45)] if m.lod == 0 else (), n=24); m.halka_silme(5.0, 16.3, [(0, 0), (.16, .1), (.16, .25), (0, .28)], 'mermer', 24); m.kubbe(4.95, 16.5, 'kursun', yuk=3.9, n=28, halka=7); m.alem(0, 0, 20.4, 1.6)
    kabuk(m, 19.8, 5.3, 5.0, 14.4, 4., 60, 190, lambda a: .5 * sin(radians((a - 60) / 130 * 180)) + .06, 14, 4, .5, seed=4)
    # orta gövde: ön yüzde büyük kemer ve pencereli alın duvarı; sağ yarısı kubbeyle birlikte indi
    on = lambda u: 27.6 - 8.8 * yum(u, 15.4, 20.6) - 1.6 * yum(u, 20, 23) + 5.0 * yum(u, 24.6, 28)
    ops = [Op(14.5 + x, v + 6.6, 1.45, 2.7, 'kemer', dolgu=None if (x > 1 or v > 5) else 'pen', derin=.5, kemer=('mermer', .2, .05)) for v, xs in ((1.6, (-8.4, -5.6, -2.8, 0, 2.8, 5.6)), (5.6, (-6.6, -3.6, -.6)), (9.2, (-3.2, -.4))) for x in xs]
    yikik_duvar(m, (-14.5, 1.2), (14.5, 1.2), 8.0, kirik(29, on, .55, 1.1, 21), 1.7, 'kesme', 'moloz', ops=ops, uclar=(False, True))
    cz, R0, R1 = 14.4, 10.7, 11.9; n = 30
    for i in range(n):                                  # kemerin taş halkası, kırığa kadar
        a0, a1 = [radians(180 - 180 * k / n) for k in (i, i + 1)]; ust = R1 * sin(a1) + cz
        if ust > on(14.5 + R1 * cos(a1)) - .9: continue
        q = [(rr * cos(a), cz + rr * sin(a)) for rr, a in ((R0, a0), (R0, a1), (R1, a1), (R1, a0))]; F = [(x, 1.2 - .22, z) for x, z in q]; B = [(x, 1.2, z) for x, z in q]
        m.poly(F, 'kesme', ton=.98 if i % 2 else .8); m.poly([B[3], F[3], F[2], B[2]][::-1], 'kesme'); m.poly([F[0], B[0], B[1], F[1]][::-1], 'kesme')
    if on(0) > 20: m.silme([(-14.5, 1.2), (.4, 1.2)], 27.0, [(0, 0), (.16, .1), (.16, .26), (.42, .46), (.42, .66), (0, .68)], 'mermer', kapali=False)
    m.duvar((-14.5, 30), (-14.5, 1.2), 14.4, 27.6, 'kesme', [Op(u, v, 1.45, 2.7, 'kemer', .4, 'pen') for u in (7, 10.7, 14.4, 18.1, 21.8) for v in (2.5, 6.6)], kalin=1.7, arka=True)
    yikik_duvar(m, (14.5, 1.2), (14.5, 30), 6.0, kirik(28.8, lambda u: 19.8 + 7 * yum(u, 5, 17), .7, 1.4, 31), 1.7, 'kesme', 'moloz', uclar=(True, False)); m.duvar((14.5, 30), (-14.5, 30), 14.4, 27.4, 'kesme', kalin=1.7, arka=True)
    m.poly([(-14.5, 1.2, 27.65), (-3, 1.2, 27.65), (-12.4, 9, 27.65), (-14.5, 9, 27.65)], 'kursun'); m.poly([(-14.5, 9, 27.65), (-12.4, 9, 27.65), (-14.0, 20, 27.65), (-14.5, 20, 27.65)], 'kursun')
    # ağırlık kuleleri: soldaki ayakta, sağdaki kırık
    with m.at(-14.4, 2.4): P = cokgen(2.25, 8); m.prizma(P, 14.4, 29.6, 'kesme', ust=False); m.silme(P, 29.2, [(0, 0), (.14, .1), (.14, .24), (.32, .4), (.32, .54), (0, .56)], 'mermer'); m.kubbe(2.3, 29.7, 'kursun', yuk=2.2, n=16, halka=6); m.alem(0, 0, 31.8, 1.7)
    silindir(m, 14.4, 2.4, 2.35, 2.5, lambda a: 19.5 + 2.2 * sin(radians(a - 40)), .7, n=12, seed=6, oyn=.7)
    # kasnak ve kubbe: yalnız sol ön kesim ayakta; arkada alçak bir parça
    K0, K1, KR = 158, 281, 13.9
    with m.at(0, CY):
        L = KR * radians(K1 - K0); np_ = 9; m.dilim(KR, 27.5, 32.0, 'kesme', [Op(L * (i + .5) / np_, 1.0, 1.35, 2.6, 'kemer', dolgu=None if i in (7, 8) else 'pen', derin=.5, kemer=('mermer', .18, .05)) for i in range(np_)] if m.lod < 2 else (), a0=K0, a1=K1, n=36, kalin=1.2)
        for i in range(np_ + 1):                         # pencere arası payandalar
            a = K0 + (K1 - K0) * i / np_
            with m.at(rot=a): m.box(KR - .1, -.42, 27.5, KR + .75, .42, 31.0, 'kesme', ust=False); m.poly([(KR + .75, -.42, 31.0), (KR + .75, .42, 31.0), (KR - .1, .42, 31.9), (KR - .1, -.42, 31.9)], 'kursun'); m.poly([(KR - .1, -.42, 31.9), (KR - .1, -.42, 31.), (KR + .75, -.42, 31.0)], 'kesme'); m.poly([(KR + .75, .42, 31.0), (KR - .1, .42, 31.), (KR - .1, .42, 31.9)], 'kesme')
        m.halka_silme(KR, 31.7, [(0, 0), (.14, .1), (.14, .25), (.4, .4), (.4, .55), (0, .6)], 'mermer', 36, a0=K0, a1=K1)
        nn = 24                                          # kasnağın iç yüzü ve kırık ucu
        for i in range(nn // (1, 2, 4)[m.lod]):
            k = nn // (1, 2, 4)[m.lod]; a, b = [radians(K0 + (K1 - K0) * j / k) for j in (i, i + 1)]; c = KR - 1.2; m.poly([(c * cos(b), c * sin(b), 27.5), (c * cos(a), c * sin(a), 27.5), (c * cos(a), c * sin(a), 32), (c * cos(b), c * sin(b), 32)], 'siva')
        for a, sg in ((K0, 1), (K1, -1)): a = radians(a); q = [((KR - 1.2) * cos(a), (KR - 1.2) * sin(a), 27.4), (KR * cos(a), KR * sin(a), 27.4), (KR * cos(a), KR * sin(a), 32.2), ((KR - 1.2) * cos(a), (KR - 1.2) * sin(a), 32.2)]; m.poly(q if sg > 0 else q[::-1], 'moloz')
        silindir(m, 0, 0, KR, 27.0, lambda a: 28.4 + 2.6 * sin(radians((a - 40) / 118 * 180)), 1.2, a0=40, a1=158, n=24, seed=9, oyn=.6, ic='siva')
    kabuk(m, 0, CY, 13.5, 32.2, 11.8, K0, K1, lambda a: .07 + .72 * yum(a, 152, 186) * (1 - .80 * yum(a, 226, 246)) - .12 * yum(a, 256, 280), 40, 10, .8, seed=12, oyn=.05, kusak='kalem')
    # kıble yönündeki yarım kubbe
    with m.at(0, 30): m.kubbe(12.4, 17.5, 'kursun', yuk=9, n=32, halka=6, a0=0, a1=180); m.dilim(12.5, 13.5, 17.5, 'kesme', a0=0, a1=180, n=16)
    # son cemaat revakı: soldan dört göz ayakta, sağdaki üçü minareyle birlikte yıkıldı
    G = [(KX[i], KX[i + 1]) for i in range(4)]; L = KX[4] - KX[0] + .5; ops = [Op((a + b) / 2 - KX[0], 0, b - a - 1.15, 3.7, 'sivri', dolgu=None, kemer=('kemerk', .55, .05)) for a, b in G]
    yikik_duvar(m, (KX[0], -YR - .45), (KX[4] + .5, -YR - .45), SH, [(L, SH + 1.9), (L - .5, SH + 3.2), (L - 1.3, SH + 4.0), (L - 1.9, SH + 4.8), (0, SH + 4.8)], .9, 'kesme', 'moloz', ops=ops, uclar=(True, True))
    m.silme([(KX[0], -YR - .45), (KX[4] - 1.6, -YR - .45)], SH + 4.3, [(0, 0), (.12, .08), (.12, .2), (.34, .36), (.34, .54), (0, .56)], 'mermer', kapali=False)
    for i, x in enumerate(KX[:5]):
        if i < 4 or m.lod < 2: sutun_o(m, x, -YR, SH, .44, 'porfir' if i in (3, 4) else 'granit')
        m.duvar((x - .4, 0), (x - .4, -YR + .4), SH, SH + 4.2, 'kesme', [Op(YR / 2 - .2, 0, YR - 1.6, 3.6, 'sivri', dolgu=None)], kalin=.8, arka=True)
    for a, b in G: goz_ustu(m, a, -YR, b, 0, SH + 4.3, (min(b - a, YR) / 2) * .86)
    # yıkılan gözler: kırık sütunlar, tek başına kalan sütun, duvarda kopan kemer izleri
    sutun_o(m, KX[6], -YR, SH, .44); silindir(m, KX[5], -YR, .44, 0, lambda a: 2.6 + .5 * sin(radians(a)), .40, 'granit', 'mermer', 'mermer', n=14, seed=3, oyn=.18); m.poly([(KX[5] + .3 * cos(TAU * i / 8), -YR + .3 * sin(TAU * i / 8), 2.35) for i in range(8)], 'mermer')
    for x in (KX[5], KX[6]):
        for j in range((5 if x < 12 else 1) if m.lod == 0 else 0): egik(m, x + r.uniform(-.25, .25), -.2 + r.uniform(-.2, .1), SH + .3 + j * .62, 1.0, .9, .55, 'moloz' if j % 2 else 'kesme', r, .18)
    for a, b in ((KX[0] - .1, KX[3] - .3), (KX[4] + .3, KX[7])): m.pahli((a + b) / 2, -YR / 2 - .1, -.3, b - a, YR + 1.3, .78, 'mermer', .05)      # sofa
    m.pahli(0, -YR / 2 - .4, -.3, 7.6, YR + 1.6, .42, 'mermer', .05)
    # taçkapı: mermer yüz, mukarnas yaşmağı temsilen kademe
    m.box(-3.2, -.42, .1, -1.95, 0, 10.3, 'mermer'); m.box(1.95, -.42, .1, 3.2, 0, 10.3, 'mermer'); m.box(-3.2, -.42, 8.35, 3.2, 0, 10.6, 'mermer', alt=True)
    for j in range(4 if m.lod == 0 else 0):
        for s in (-1, 1): m.box(min(s * 1.95, s * (1.95 - .42 * (j + 1))), -.30 + j * .05, 6.5 + j * .46, max(s * 1.95, s * (1.95 - .42 * (j + 1))), .3, 6.96 + j * .46, 'mermer', alt=True)
    # minare kütükleri
    for sx, H, sd in ((-1, None, 2), (1, 17.5, 7)):
        x, y = sx * 27.6, -3.2; q = 2.35; m.box(x - q, y - q, -.4, x + q, y + q, 11.6, 'kesme', ust=False); m.silme(dikd(x - q, y - q, x + q, y + q), 11.2, [(0, 0), (.12, .08), (.12, .2), (.24, .34), (0, .4)], 'mermer')
        S = [(q, 0), (q, q), (0, q), (-q, q), (-q, 0), (-q, -q), (0, -q), (q, -q)]; m.loft([[(x + a, y + b, 11.6) for a, b in S], [(x + 1.72 / cos(pi / 8) * cos(TAU * i / 8), y + 1.72 / cos(pi / 8) * sin(TAU * i / 8), 14.6) for i in range(8)]], 'kesme')
        if H: silindir(m, x, y, 1.62, 14.5, lambda a: H + 1.5 * sin(radians(a + 60)), .55, n=18, seed=sd, oyn=.6)
        else:
            with m.at(x, y): m.torna([(1.62, 14.5), (1.6, 31.6), (1.9, 32.3), (2.25, 32.7), (2.55, 33.3), (2.62, 33.5), (2.62, 34.6), (2.5, 34.6), (2.5, 33.5), (1.35, 33.5)], 18, 'kesme')
            silindir(m, x, y, 1.35, 33.5, lambda a: 37.2 + 1.4 * sin(radians(a - 20)), .45, n=16, seed=sd, oyn=.5)
    # çatlaklar
    for a in ((-8.8, -.0, 9.2, 2.4, 5., .16, 3), (6.0, -.0, 2.0, -1.6, 9.5, .22, 5)): catlak(m, *a)
    catlak(m, -4.5, 1.2, 15., 2.6, 11.6, .24, 8, 14); catlak(m, -12.2, 1.2, 18.5, -1.8, 8.4, .16, 11)

# ---------------------------------------------------------------- avlu
B = 6.0; YD = 6.95                                      # revak gözü: en, derinlik
def revak(kapi=False, yikik=False):
    def kur(m):
        kir(m); h = 5.4; r = random.Random(5)
        ops = [Op(B / 2, .4, 2.6, 4.3, 'sivri', dolgu='karanlik', derin=.6, cerceve=('mermer', .5, .1))] if kapi else [Op(B / 2, 1.3, 1.3, 2.0, 'dik', .3, 'karanlik', cerceve=('mermer', .2, .05)), Op(B / 2, 4.3, 1.1, 1.6, 'sivri', .3, 'pen')]
        if yikik: yikik_duvar(m, (-B / 2, YD), (B / 2, YD), -.4, kirik(B, lambda u: 5.6 + 1.6 * yum(u, 1, 5), .5, .9, 4), .9, 'kesme', 'moloz', ops=ops, uclar=(False, False))
        else: m.duvar((-B / 2, YD), (B / 2, YD), -.4, h + 3.6, 'kesme', ops); m.poly([(B / 2, YD + .8, -.4), (-B / 2, YD + .8, -.4), (-B / 2, YD + .8, h + 3.6), (B / 2, YD + .8, h + 3.6)], 'kesme')
        m.pahli(0, YD / 2 - .05, -.3, B, YD + .9, .62, 'mermer', .04)
        if yikik:
            silindir(m, -B / 2, 0, .36, .3, lambda a: 1.9, .34, 'granit', 'mermer', 'mermer', n=12, oyn=.25); return
        sutun_o(m, -B / 2, 0, h - .3, .34, z=.3)
        m.duvar((-B / 2, -.4), (B / 2, -.4), h, h + 3.6, 'kesme', [Op(B / 2, 0, B - .95, 2.9, 'sivri', dolgu=None, kemer=('kemerk', .42, .04))], kalin=.8, arka=True); m.silme([(-B / 2, -.4), (B / 2, -.4)], h + 3.15, [(0, 0), (.1, .07), (.1, .17), (.28, .3), (.28, .45), (0, .47)], 'mermer', kapali=False)
        m.duvar((-B / 2 - .35, YD), (-B / 2 - .35, .4), h, h + 3.0, 'kesme', [Op(YD / 2 - .2, 0, YD - 1.4, 2.7, 'sivri', dolgu=None)], kalin=.7, arka=True); goz_ustu(m, -B / 2, 0, B / 2, YD, h + 3.2, 2.55)
    return kur
def sadirvan(m):
    kir(m); n = 8; R = 3.3
    m.prizma(cokgen(2.1, 8), 0, 1.25, 'mermer', mat_ust='mermer'); m.silme(cokgen(2.1, 8), 1.1, [(0, 0), (.1, .05), (.1, .18), (0, .2)], 'mermer'); m.prizma(cokgen(3.9, 8), -.2, .16, 'mermer')
    for i in m.around(8, 2.12, 0): m.box(0, -.05, .72, .16, .05, .82, 'demir', alt=True); m.kutu(.05, 0, .1, .1, 1.0, .5, 'mermer')
    for i in range(8): a = TAU * (i + .5) / 8; sutun_o(m, R * 1.03 * cos(a), R * 1.03 * sin(a), 3.3, .17, 'mermer', .1)
    P = cokgen(R + .05, 8); m.prizma(P, 3.4, 4.0, 'kesme', alt=True); m.piramit(P, 4.0, 2.5, 'kursun', tasma=.95, kal=.12, alt_mat='ahsap'); m.alem(0, 0, 6.4, 1.4)

# ---------------------------------------------------------------- enkaz ve onarım
def yigin_a(m): kir(m); yigin(m, 0, 0, 7.5, 5.2, 2.7, 3, 190, ek=('kursun', 'kalas', 'kalas'))
def yigin_b(m): kir(m); yigin(m, 0, 0, 3.8, 3.0, 1.35, 8, 90, ek=('kalas', 'kursun'))
def yigin_c(m): kir(m); yigin(m, 0, 0, 2.2, 1.8, .55, 14, 46)
def yigin_ev(m): kir(m); yigin(m, 0, 0, 3.6, 2.8, 1.25, 23, 80, tas=('moloz', 'tugla', 'moloz', 'moloz'), ek=('kalas', 'kalas', 'kalas', 'kalas'))
def otur(m, alt):      # çizileni yere indirir ve ortalar
    V = [v for L in m.parts.values() for q in L for v in q[0]]; k = Vector(((min(v.x for v in V) + max(v.x for v in V)) / 2, (min(v.y for v in V) + max(v.y for v in V)) / 2, min(v.z for v in V) - alt))
    for L in m.parts.values():
        for q in L:
            for v in q[0]: v -= k
def kubbe_parca(m):
    kir(m)
    with capraz(m, don(0, 0, 0, -22, 13, 0)): kabuk(m, 0, 0, 13.5, 0, 11.8, 250, 291, lambda a: .50 - .26 * abs((a - 270) / 21) ** 1.6, 14, 7, .8, seed=15, oyn=.06, kusak='kalem')
    otur(m, -.7)
def yatik(R, L, sd, kulah=True):
    """Yıkılıp yere uzanan minare: +X yönünde sıralanan kırık gövde halkaları, ucunda kurşun külah."""
    def kur(m):
        kir(m); r = random.Random(sd); x = 0.; k = 0
        while x < L:
            l = r.uniform(1.1, 2.6) * R ** .5; y = r.uniform(-.5, .5) * R; e = r.uniform(-9, 9); rt = r.uniform(-24, 24); rr = R * (1 - .12 * x / L)
            with capraz(m, don(x + l / 2, y, rr * .86, 0, 90 + e * .35, rt) @ Matrix.Rotation(r.uniform(0, 6), 4, 'Z')):
                r2 = random.Random(sd + k); alt = {}
                f = lambda a: l / 2 + .22 * R * sin(radians(a * 2 + k * 50)) * (1.4 if k % 2 else .8)
                silindir(m, 0, 0, rr, -l / 2, f, rr * .33, 'kesme', 'catlak', 'moloz', n=16, seed=sd + k, oyn=.12 * R)
                n_ = max(6, 16 // (1, 2, 3)[m.lod]); m.poly([(rr * cos(TAU * i / n_), rr * sin(TAU * i / n_), -l / 2) for i in range(n_)][::-1], 'moloz')
            for j in range(7 if m.lod == 0 else 1): egik(m, x + r.uniform(0, l), y + r.choice((-1, 1)) * R * r.uniform(.95, 1.7), -.06, r.uniform(.35, .8), r.uniform(.3, .5), r.uniform(.25, .42), 'kesme', r, .3)
            x += l + r.uniform(.2, .95); k += 1
        if kulah:
            with capraz(m, don(x + .3, .2, R * 1.0, 0, 98, 14)): m.torna([(R * .9, 0), (R * .98, .1), (R * .98, .3), (R * .5, R * 2.0), (0, R * 4.2)], 14, 'kursun'); m.poly([(R * .9 * cos(TAU * i / 14), R * .9 * sin(TAU * i / 14), 0) for i in range(14)][::-1], 'ahsap'); m.alem(0, 0, R * 4.15, 1.4)
    return kur
def payanda(m):
    """Cepheye dayanan eğik ahşap destekler: yerde yastık kalası, takoz; araları çapraz bağlı. Duvar y = 0, destekler -Y'ye açılır."""
    kir(m); cap = .15
    def kiris(p, q, w=.26):
        P, Q = Vector(p), Vector(q); d = Q - P; L = d.length; M_ = Matrix.Translation(P) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        with capraz(m, M_): m.box(-w / 2, -w / 2, 0, w / 2, w / 2, L, 'ahsap', alt=True)
    for x in (-.85, .85): kiris((x, -5.0, .12), (x, -.12, 9.4), .3); kiris((x, -3.3, .12), (x * .8, -.7, 5.6), .24); m.box(x - .24, -.2, 8.2, x + .24, .06, 10.6, 'ahsap2', alt=True)
    for y in (-5.0, -3.2): m.box(-1.5, y - .28, 0, 1.5, y + .28, .18, 'ahsap2')
    kiris((-1.0, -4.45, 1.3), (1.0, -3.1, 3.7), .14); kiris((1.0, -4.45, 1.3), (-1.0, -3.1, 3.7), .14); m.box(-1.3, -2.55, 4.95, 1.3, -2.4, 5.15, 'ahsap2', alt=True); m.box(-1.2, -.42, 8.9, 1.2, -.2, 9.15, 'ahsap2', alt=True)

# ---------------------------------------------------------------- 1509: minaresi kırık küçük cami, barınaklar
def mescit(m):
    kir(m); H, A = 7.6, 5.4; r = random.Random(1509)
    pc = lambda us: [Op(u, 1.3, 1.1, 1.8, 'dik', .35, 'karanlik', cerceve=('mermer', .2, .05)) for u in us] + [Op(u, 4.5, 1.0, 1.7, 'sivri', .3, 'pen', cerceve=('mermer', .14, .03)) for u in us]
    yikik_duvar(m, (-A, 0), (A, 0), -.4, kirik(2 * A, lambda u: H - .2 - 3.0 * yum(u, 8.2, 10.8), .1, .9, 3), 1.0, 'kesme', 'moloz', ops=pc((2.2, 8.6)) + [Op(A, .4, 1.7, 3.2, 'sivri', .7, 'karanlik', cerceve=('mermer', .4, .1))], uclar=(False, False))
    yikik_duvar(m, (A, 0), (A, 2 * A), -.4, kirik(2 * A, lambda u: H - .2 - 2.8 * (1 - yum(u, 0, 3.4)), .1, .9, 6), 1.0, 'kesme', 'moloz', ops=pc((3.2, 7.6)), uclar=(False, False))
    m.duvar((A, 2 * A), (-A, 2 * A), -.4, H, 'kesme', pc((3.2, 7.6))); m.duvar((-A, 2 * A), (-A, 0), -.4, H, 'kesme', pc((3.2, 7.6)))
    P = dikd(-A, 0, A, 2 * A); m.silme([P[2], P[3], P[0], (A - 3.0, 0)], H - .35, [(0, 0), (.1, .07), (.1, .18), (.3, .32), (.3, .46), (0, .48)], 'mermer', kapali=False)
    O = [(x, y + A) for x, y in cokgen(5.15, 8)]; m.prizma(O, H - .2, H + 1.9, 'kesme', ust=False); m.silme(O, H + 1.6, [(0, 0), (.1, .06), (.1, .16), (.26, .28), (.26, .4), (0, .42)], 'mermer')
    m.fill([(-A, 0, H), (A - 3.2, 0, H), (A - 1.2, 2.2, H), (A, 3.4, H), (A, 2 * A, H), (-A, 2 * A, H)], 'kursun')
    kabuk(m, 0, A, 5.1, H + 1.95, 4.5, 0, 360, lambda a: .28 + .1 * sin(radians(a * 7)) if 284 < a < 346 else (.6 if 276 < a < 354 else 1.), 48, 9, .5, seed=4, oyn=.05, kusak='kalem'); m.alem(0, A, H + 6.4, 1.6)
    m.poly([(4.6 * cos(TAU * i / 10), A + 4.6 * sin(TAU * i / 10), H + 1.0) for i in range(10)], 'catlak')
    # üç gözlü son cemaat yeri: sağdaki göz çökük
    h = 3.7; Y = 4.0; X = [-A, -1.9, 1.9, A]
    yikik_duvar(m, (-A - .3, -Y - .35), (1.9 + .3, -Y - .35), h, [(1.9 + A + .6, h + 1.6), (1.9 + A, h + 2.3), (1.9 + A - .8, h + 2.75), (0, h + 2.75)], .7, 'kesme', 'moloz', ops=[Op((a + b) / 2 + A + .3, 0, b - a - .8, 2.2, 'sivri', dolgu=None, kemer=('kemerk', .34, .04)) for a, b in zip(X[:2], X[1:3])], uclar=(True, True))
    for x in X[:3]: sutun_o(m, x, -Y, h, .27, 'granit'); m.duvar((x - .3, 0), (x - .3, -Y + .3), h, h + 2.5, 'kesme', [Op(Y / 2 - .15, 0, Y - 1.1, 2.0, 'sivri', dolgu=None)], kalin=.6, arka=True)
    for a, b in zip(X[:2], X[1:3]): goz_ustu(m, a, -Y, b, 0, h + 2.45, 1.6)
    silindir(m, A, -Y, .27, 0, lambda a: 1.5, .25, 'granit', 'mermer', 'mermer', n=12, oyn=.2); m.pahli(0, -Y / 2 - .2, -.3, 2 * A + .8, Y + 1.0, .5, 'mermer', .04)
    # minare: pabuçtan biraz yukarıda kırıldı
    x, y, q = A + 1.55, 1.6, 1.5; m.box(x - q, y - q, -.4, x + q, y + q, 5.6, 'kesme', ust=False); m.silme(dikd(x - q, y - q, x + q, y + q), 5.3, [(0, 0), (.1, .06), (.1, .16), (.18, .28), (0, .32)], 'mermer')
    S = [(q, 0), (q, q), (0, q), (-q, q), (-q, 0), (-q, -q), (0, -q), (q, -q)]; m.loft([[(x + a, y + b, 5.6) for a, b in S], [(x + 1.08 / cos(pi / 8) * cos(TAU * i / 8), y + 1.08 / cos(pi / 8) * sin(TAU * i / 8), 7.6) for i in range(8)]], 'kesme')
    silindir(m, x, y, 1.02, 7.5, lambda a: 11.4 + 1.2 * sin(radians(a + 100)), .36, n=16, seed=5, oyn=.45); m.box(x - .45, y - q - .03, .3, x + .45, y - q + .1, 2.2, 'catlak')
    catlak(m, -3.6, 0, .6, 1.2, 6.4, .13, 3, 12); catlak(m, 3.9, 0, 3.3, -1.0, 3.6, .15, 9); catlak(m, x - .5, y - q, .8, .9, 4.4, .12, 12)
def bezli(m, K, mat, nx=8, ny=5, sark=.18, sac=.0, s=1):
    """Dört köşeye gerilmiş, sarkan örtü (iki yüzlü)."""
    nx, ny = max(2, nx // (1, 2, 4)[m.lod]), max(2, ny // (1, 2, 3)[m.lod]); a, b, c, d = [Vector(k) for k in K]; r = random.Random(s); f = r.uniform(0, 6)
    def P(u, v): p = (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v; p.z -= sark * 4 * (u * (1 - u) + v * (1 - v)) * .5 - .03 * sin(u * 17 + f) * sin(v * 9 + f); return p
    G = [[P(i / nx, j / ny) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx): q = [tuple(G[j][i]), tuple(G[j][i + 1]), tuple(G[j + 1][i + 1]), tuple(G[j + 1][i])]; uv = [(p[0], p[1] * 1.1) for p in q]; m.poly(q, mat, uv); m.poly([(p[0], p[1], p[2] - .012) for p in q[::-1]], mat, uv[::-1])
def direk(m, x, y, h, r=.045, eg=(0, 0)): m.boru([(x, y, -.1), (x + eg[0], y + eg[1], h)], r, 'ahsap', 6)
def esyalar(m, r, x0, y0, x1, y1, n):
    for _ in range(n if m.lod < 2 else 0):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1); k = r.random(); a = r.uniform(0, 360)
        with m.at(x, y, 0, a):
            if k < .4: m.loft([[(.34 * c * t, .26 * s * t, z) for c, s in [(cos(TAU * i / 8), sin(TAU * i / 8)) for i in range(8)]] for t, z in ((.8, 0), (1.05, .16), (.9, .36), (.35, .5))], r.choice(('bezk', 'bezm', 'bez')), ust=True)       # bohça
            elif k < .7: m.box(-.42, -.24, 0, .42, .24, .42, 'ahsap'); m.box(-.44, -.26, .42, .44, .26, .5, 'ahsap2')                                                                                                                       # sandık
            else: m.box(-.8, -.35, 0, .8, .35, .14, r.choice(('bezk', 'bezs', 'bez'))); m.box(-.78, -.33, .14, -.4, .33, .28, 'bez')                                                                                                            # döşek
def barinak(a):
    def kur(m):
        kir(m); r = random.Random(a)
        if a == 1:            # beşik örtü: iki çatal direk, mahya sırığı, üstüne atılmış kilimler
            for y in (-1.7, 1.7): direk(m, 0, y, 2.2, .05)
            m.boru([(0, -2.0, 2.16), (0, 2.0, 2.2)], .045, 'ahsap', 6)
            bezli(m, [(-1.75, -1.9, .12), (0, -1.9, 2.24), (0, 1.9, 2.27), (-1.75, 1.9, .12)], 'bez', s=1, sark=.1); bezli(m, [(0, -1.9, 2.24), (1.75, -1.9, .12), (1.75, 1.9, .12), (0, 1.9, 2.27)], 'bezk', s=2, sark=.1); bezli(m, [(-.72, -1.2, 1.32), (.0, -1.2, 2.25), (.0, .5, 2.27), (-.72, .5, 1.32)], 'bezs', 4, 3, .03, s=4)
            m.box(-1.1, -1.5, 0, 1.1, 1.5, .03, 'hasir'); esyalar(m, r, -.8, -.6, .8, 1.3, 4)
        else:                 # duvarsız gölgelik: dört direk, sarkan yelken bezi, yanına asılmış kilim
            for x, y, h in ((-1.9, -1.5, 2.3), (1.9, -1.5, 2.2), (1.9, 1.5, 1.8), (-1.9, 1.5, 1.9)): direk(m, x, y, h, .05, (.05 * x, .04 * y)); m.boru([(x * 1.05, y * 1.04, h), (x * 1.75, y * 1.6, 0)], .012, 'bez', 4)
            bezli(m, [(-2.0, -1.56, 2.3), (2.0, -1.56, 2.2), (2.0, 1.56, 1.8), (-2.0, 1.56, 1.9)], 'bezs', 9, 6, .3, s=5); bezli(m, [(-2.0, 1.52, .25), (.4, 1.52, .3), (.4, 1.52, 1.86), (-2.0, 1.52, 1.86)], 'bezm', 5, 4, .02, s=7); m.box(-1.6, -1.2, 0, 1.6, 1.3, .03, 'hasir'); esyalar(m, r, -1.4, -.5, 1.4, 1.2, 5)
    return kur
def moloz_tas(m): kir(m); r = random.Random(7); egik(m, 0, 0, -.16, .46, .36, .32, 'kesme', r, .25, 1., .3)

g = {'on': ((14, -46, 2.2), (0, 2, 13), 60), 'yan': ((38, -34, 14), (4, 6, 14), 50)}; e = {'on': ((9, -14, 5), (0, 0, .8), 46)}; b = {'on': ((3.6, -5.2, 2.2), (0, 0, .9), 46)}
uret(__file__, [
    dict(id='fatih', ad='Fatih Camii (1470), 1766 depreminden sonra', kur=fatih, butce=(60000, 16000, 4000), gorus=g),
    dict(id='revak', ad='Fatih Camii avlu revakı, bir göz', kur=revak(), butce=(4000, 1200, 500), gorus={'on': ((8, -13, 3), (0, 0, 4.5), 50)}), dict(id='revak-kapi', ad='Avlu revakı, kapılı göz', kur=revak(kapi=True), butce=(4000, 1200, 500), gorus={'on': ((8, -13, 3), (0, 0, 4.5), 50)}), dict(id='revak-yikik', ad='Avlu revakı, yıkık göz', kur=revak(yikik=True), butce=(1500, 600, 200), gorus={'on': ((8, -13, 3), (0, 0, 3.5), 50)}),
    dict(id='sadirvan', ad='Şadırvan', kur=sadirvan, butce=(5000, 1500, 900), gorus={'on': ((9, -13, 3), (0, 0, 3), 40)}),
    dict(id='yigin-a', ad='Büyük enkaz yığını', kur=yigin_a, butce=(9000, 1800, 300), gorus={'on': ((12, -20, 8), (0, 0, 1), 46)}), dict(id='yigin-b', ad='Enkaz yığını', kur=yigin_b, butce=(4500, 900, 160), gorus=e), dict(id='yigin-c', ad='Enkaz döküntüsü', kur=yigin_c, butce=(2200, 500, 100), gorus=e), dict(id='yigin-ev', ad='Yıkılan evin enkazı', kur=yigin_ev, butce=(4500, 900, 160), gorus=e),
    dict(id='kubbe-parca', ad='Düşen kubbeden bir parça', kur=kubbe_parca, butce=(1500, 500, 200), gorus={'on': ((9, -14, 5), (0, 0, 1.5), 46)}), dict(id='yatik-minare', ad='Yere uzanan minare', kur=yatik(1.6, 13, 5), butce=(5000, 1500, 500), gorus={'on': ((9, -20, 7), (7, 0, 1), 46)}), dict(id='yatik-minare-k', ad='Yere uzanan minare, küçük', kur=yatik(1.0, 11, 9), butce=(5000, 1500, 500), gorus={'on': ((6, -17, 6), (6, 0, 1), 46)}),
    dict(id='payanda', ad='Ahşap payanda', kur=payanda, butce=(1500, 600, 200), gorus={'on': ((9, -14, 5), (0, -2, 4), 46)}),
    dict(id='mescit', ad='Minaresi kırılmış küçük cami, 1509', kur=mescit, butce=(26000, 7000, 1800), gorus={'on': ((14, -19, 3), (1, 2, 5), 50), 'yan': ((-15, -16, 9), (0, 2, 5), 50)}),
    dict(id='barinak-1', ad='Kilimden barınak', kur=barinak(1), butce=(1500, 500, 160), gorus=b), dict(id='barinak-2', ad='Örtü altı barınak', kur=barinak(2), butce=(1800, 600, 200), gorus=b),
    dict(id='tas', ad='Düşen taş', kur=moloz_tas, butce=(40, 20, 12), gorus={'on': ((1, -1.7, .5), (0, .1, 0), 40)}),
])
