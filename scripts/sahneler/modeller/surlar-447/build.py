"""Theodosius surları, 447 baharı: ayakta kesim, kapı, onarımdaki kesim, vinç, kalıp, köprü.
Eksen kara_surlari.py ile aynı: x = sur boyunca (sahnede Z, + güney), y = 0 iç surun dış yüzü (− batı, + şehir), z = 0 şehir zemini.
Sahnede hepsi x: 0, y: 0, z: 0, r: -90 ile konur; böylece model x'i sahnenin Z'si, model y'si sahnenin X'i olur.
Ölçü: iç sur 4,7 m kalın, peribolostan ~8 m yüksek; dış sur 8,5 m; hendek 20 × 8 m (donemler/3-konstantinopolis-1453 kesiti, 447 biçimi buna dayanır)."""
import sys
from pathlib import Path
from math import cos, sin, pi, radians, hypot
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'kit/govdeler'))
from coklu import uret
import kara_surlari as S
from _bizans import *
B5 = [(.085, 'tugla')] * 5 + [(.25, 'tas')] * 7
D.tanim('sur-447', D.orgu, (8.7, 8.7), siralar=B5 * 4, tas='#AEA088', tugla='#98523A', harc='#BFB094', derz=.028, uzun=(.3, .65), kabar=.012, egri=.005, jitter=.13, ton=.045, seed=71)
D.tanim('sur-447-yeni', D.orgu, (8.7, 8.7), siralar=B5 * 4, tas='#C9BDA4', tugla='#A85A3E', harc='#D3C7AF', derz=.03, uzun=(.3, .65), kabar=.010, egri=.004, jitter=.08, ton=.03, seed=88)
OV = {'moloz': ('moloz-kaba', dict(renk='#A3947C')), 'sur': ('sur-447', {}), 'yeni': ('sur-447-yeni', {}), 'sur-tas': ('kesme-tas-kucuk', dict(tas='#B2A58B')), 'yeni-tas': ('kesme-tas-kucuk', dict(tas='#A6997F')), 'horasan': ('stuko', dict(renk='#B79A82', leke=.10)),
      'kereste': ('ahsap', dict(renk='#8A6A47')), 'tahta': ('ahsap', dict(renk='#A98A62')), 'halat': ('saz', dict(renk='#A08A5E')), 'mermer': ('mermer', dict(renk='#DAD2C2')), 'yol': ('moloz-tas', dict(renk='#ADA08A')), 'demir': ('demir', {})}
def hazir(m): S.over(m); m.over = {**m.over, **OV}; tasarruf(m, 14., 7)
K, ZP, ZD, ZW = S.K, S.ZP, S.ZD, S.ZW
KEM = ('kemer', .36, .04)

# ---------------------------------------------------------------- parçalar
def yigin(m, x, y, z, rx, ry, h, seed=1, blok=22, mat='moloz', tas='sur-tas'):
    """Yıkıntı döküntüsü: düzensiz moloz konisi, eteğinde ve üstünde devrilmiş taşlar."""
    r = random.Random(seed); nt, nr = ((18, 6), (11, 3), (6, 1))[m.lod]; f = [r.uniform(0, 6.28) for _ in range(4)]
    kot = lambda a, q: h * max(0., (1 - q) ** 1.25 * (1 + .30 * sin(3 * a + f[0]) * q + .22 * sin(5 * a + f[1])) + .10 * q * (1 - q) * sin(9 * a + f[2]))
    R = lambda a: 1 + .20 * sin(2 * a + f[3]) + .13 * sin(5 * a + f[0]) + .07 * sin(7 * a + f[1])
    P = []
    for j in range(1, nr + 1):
        q = j / nr; P.append([(x + rx * q * R(a) * cos(a), y + ry * q * R(a) * sin(a), z - (.35 if j == nr else 0) + kot(a, q) + (r.uniform(-.10, .10) * h if 0 < j < nr else 0)) for i in range(nt) for a in (TAU * i / nt + (.2 * j if m.lod < 2 else 0),)])
    c = (x, y, z + h)
    for i in range(nt):
        k = (i + 1) % nt; m.poly([P[0][i], P[0][k], c], mat, ton=r.uniform(.80, 1.))
        for A, C in zip(P, P[1:]): t = r.uniform(.74, 1.); m.poly([C[i], C[k], A[k]], mat, ton=t); m.poly([C[i], A[k], A[i]], mat, ton=t * r.uniform(.9, 1.))
    if m.lod == 2: return
    for i in range(blok if m.lod == 0 else blok // 2):
        a = r.uniform(0, TAU); q = r.uniform(.15, 1.22); s = r.uniform(.28, .72)
        egik(m, x + rx * q * cos(a), y + ry * q * sin(a), z + kot(a, min(q, 1)) - .12 * s, s * r.uniform(1, 1.7), s, s * r.uniform(.6, .9), tas if r.random() < .75 else 'yeni-tas', r)

def egik(m, x, y, z, w, d, h, mat, r, k=.35):
    """Rastgele yatmış blok."""
    from mathutils import Euler
    E = Euler((r.uniform(-k, k), r.uniform(-k, k), r.uniform(0, TAU))).to_matrix(); c = Vector((x, y, z + h / 2)); p = [c + E @ Vector((sx * w / 2, sy * d / 2, sz * h / 2)) for sz in (-1, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    uv = lambda a, b: [(0, 0), (a, 0), (a, b), (0, b)]; o = r.uniform(0, 3); U = lambda a, b: [(u + o, v + o) for u, v in uv(a, b)]
    for q, a, b in (((4, 5, 6, 7), w, d), ((0, 1, 5, 4), w, h), ((1, 2, 6, 5), d, h), ((2, 3, 7, 6), w, h), ((3, 0, 4, 7), d, h)): m.poly([tuple(p[i]) for i in q], mat, U(a, b))

def yapim(m, S_, z0, y0, y1, on='yeni', cek='horasan', yuz=.62, girinti=.38, arka=True, uc=(True, True), ops=()):
    """Örülmekte olan duvar: S_ = [(xa, xb, z)...] basamaklı üst kot. İki yüz taş, arası harçlı moloz çekirdek; çekirdek yüzden aşağıda durur."""
    if m.lod: yuz2 = 0
    for i, (a, b, z) in enumerate(S_):
        za = S_[i - 1][2] if i else (z0 if uc[0] else z); zb = S_[i + 1][2] if i + 1 < len(S_) else (z0 if uc[1] else z)
        o = [Op(q.u - a, q.v, q.w, q.h, q.tip, derin=q.derin, dolgu=q.dolgu, kemer=q.kemer) for q in ops if a <= q.u - q.w / 2 and q.u + q.w / 2 <= b]
        m.duvar((a, y0), (b, y0), z0, z, on, o, uvk=(a % 8.7, 0))
        if arka: m.duvar((b, y1), (a, y1), z0, z, on, uvk=(-b % 8.7, 0))
        Y = ((y0, y0 + yuz, z), (y0 + yuz, y1 - yuz, z - girinti), (y1 - yuz, y1, z)) if m.lod == 0 else ((y0, y1, z),)
        for p, q, h in Y: m.poly([(a, p, h), (b, p, h), (b, q, h), (a, q, h)], cek if h < z else 'yeni-tas')
        if m.lod == 0:
            for yy, s in ((y0 + yuz, 1), (y1 - yuz, -1)): P = [(a, yy, z - girinti), (b, yy, z - girinti), (b, yy, z), (a, yy, z)]; m.poly(P[::-1] if s > 0 else P, 'yeni-tas')
        for zz, x, s in ((za, a, -1), (zb, b, 1)):
            if zz < z: P = [(x, y0, zz), (x, y1, zz), (x, y1, z), (x, y0, z)]; m.poly(P if s > 0 else P[::-1], on)

def sirik(m, a, b, r, mat='kereste', n=6): m.boru([a, b], r, mat, n, uc=True)
def bag(m, x, y, z, r=.11):
    if m.lod == 0: m.torna([(r, 0), (r + .012, .06), (r, .12)], 6, 'halat') if 0 else m.boru([(x, y, z - .07), (x, y, z + .07)], r, 'halat', 7)

def iskele(m, x0, x1, y, z0, h, d=1.6, seed=1, yon=-1, merdiven=True, tepe=None, kat_h=2.):
    """Duvar yüzüne yaslı sırık iskele. y: duvar yüzü; yon -1 dışarısı −Y. Katlar z0 + 2, 4, 6…; dikmeler kat üstüne taşar."""
    r = random.Random(seed); L = x1 - x0; n = max(2, round(L / 2.3)); X = [x0 + L * i / n + r.uniform(-.14, .14) for i in range(n + 1)]; ya, yb = y + yon * d, y + yon * .2; kat = [z0 + kat_h * k for k in range(1, int(h // kat_h) + 1)]
    if m.lod:
        for x in X[::2]: m.box(x - .07, ya - .07, z0 - .3, x + .07, ya + .07, z0 + h + .6, 'kereste')
        for z in kat: m.box(x0, min(ya, yb), z - .07, x1, max(ya, yb), z, 'tahta', alt=True)
        return
    for x in X:
        for yy in (ya, yb):
            e = .10; zt = z0 + h + r.uniform(.5, 1.5); sirik(m, (x + r.uniform(-e, e), yy, z0 - .4), (x + r.uniform(-e, e), yy, zt), r.uniform(.06, .082), n=6)
        for z in kat: sirik(m, (x + .09, ya + yon * .35, z - .13), (x + .09, y - yon * .25, z - .10), .05, n=5); bag(m, x, ya, z - .12)
    for j, z in enumerate(kat):
        for yy in (ya, yb): sirik(m, (x0 - r.uniform(.3, .8), yy + yon * .11, z - .22), (x1 + r.uniform(.3, .8), yy + yon * .11, z - .22 + r.uniform(-.06, .06)), .055, n=5)
        a, b = (0, n) if j < len(kat) - 1 or n < 4 else ((n // 3, n) if seed % 2 else (0, n - n // 3))
        g = (abs(ya - yb) - .1) / 4
        for q in range(4):
            u = X[a] - r.uniform(0, .5); son = X[b] + r.uniform(0, .5); yq = min(ya, yb) + .05 + g * q
            while u < son - .2:
                v = min(son, u + r.uniform(2.6, 4.2)); dz = r.uniform(-.012, .012); m.box(u + .015, yq + .012, z - .055 + dz, v - .015, yq + g - .012, z + dz, 'tahta', alt=True); u = v
        if j or 1: sirik(m, (X[a], ya + yon * .06, z + 1.0), (X[b], ya + yon * .06, z + 1.0 + r.uniform(-.06, .06)), .04, n=5)      # korkuluk
    for i in range(0, n - 1, 3): sirik(m, (X[i], ya + yon * .13, z0 + .1), (X[min(i + 2, n)], ya + yon * .13, z0 + min(h, 4.6)), .05, n=5)
    if merdiven:
        for k_, z in enumerate(kat):
            xm = X[min(n - 1, (k_ * 2 + 1) % n)] + .5; al = z - kat_h; yy = ya + yon * .16
            dis = k_ == 0; A = (xm, yy + (yon * .75 if dis else 0), al); T = (xm + (0 if dis else .0), yy, z + .85)
            if not dis: A = (xm, (ya + yb) / 2 + yon * .5, al); T = (xm, (ya + yb) / 2 - yon * .05, z + .85)
            merd(m, A, T)
def merd(m, A, T, en=.46):
    A, T = Vector(A), Vector(T); d = T - A; n = max(3, int(d.length / .34)); s = Vector((en / 2, 0, 0))
    for k in (-1, 1): sirik(m, tuple(A + s * k), tuple(T + s * k), .034, n=5)
    for i in range(1, n): p = A + d * (i / n); m.boru([tuple(p - s * 1.1), tuple(p + s * 1.1)], .02, 'tahta', 4)

# ---------------------------------------------------------------- ayakta kesim (56 m)
def kesit(ic='kare', dis='kare', mz=True):
    def kur(m):
        hazir(m); m.sik = True; X = 28.
        with m.part('ic-sur'):
            for a, b in ((-X, 14 - 5.5), (14 + 5.5, X)): S.ic_perde(m, a, b)
            S.ic_perde(m, 14 - 5.5, 14 + 5.5, mazgalli=False)
        with m.part('ic-kule'): S.ic_kule(m, ic, x=14, merdiven=True)
        with m.part('dis-sur'): S.dis_perde(m, -X, X)
        with m.part('dis-kule'): S.dis_kule(m, dis, x=-14)
        with m.part('hendek'): hendek(m, -X, X)
    return kur
def hendek(m, x0, x1):
    S.hendek(m, x0, x1); m.box(x0, S.YH1, ZD - .6, x1, S.YH1 + 1.25, ZD + .07, 'sur-tas'); m.box(x0, S.YH0 - 1.6, ZD - .6, x1, S.YH0, ZD + .09, 'sur-tas')
def hendek_m(m): hazir(m); m.sik = True; hendek(m, -22.5, 22.5)

# ---------------------------------------------------------------- kapı (x −20…20)
def kapi(m):
    hazir(m); X = 20.; w, h = 4.6, 7.0
    with m.part('ic-sur'):
        for s in (-1, 1): a, b = sorted((s * 5., s * X)); S.ic_perde(m, a, b, mazgalli=False); a, b = sorted((s * 16.1, s * X)); S.mazgal(m, (a, .6), (b, .6), ZW, 1.42, kor=.5)
    with m.part('kuleler'):
        for s in (-1, 1): S.ic_kule(m, 'kare', x=s * 10.6, merdiven=False)
    with m.part('ic-kapi'):
        yo = -1.6; Z = 13.4; b = 5.1
        m.duvar((-b, yo), (b, yo), -TEMEL, Z, 'sur', [Op(b, ZP - .5 + TEMEL, w, h + .5, 'kemer', derin=K + .6 - yo, dolgu=None, kemer=('kemer', .75, .08))], kalin=K + .6 - yo, arka=True)
        for s in (-1, 1): P = [(s * b, yo, -TEMEL), (s * b, K + .6, -TEMEL), (s * b, K + .6, Z), (s * b, yo, Z)]; m.poly(P if s > 0 else P[::-1], 'sur')
        m.poly([(-b, yo, Z), (b, yo, Z), (b, K + .6, Z), (-b, K + .6, Z)], 'yol')
        for s in (-1, 1): m.box(min(s * w / 2, s * (w / 2 - .5)), yo + .3, ZP - .6, max(s * w / 2, s * (w / 2 - .5)), yo + 1.4, ZP + 4.6, 'mermer', ust=False)
        m.box(-w / 2, yo + .25, ZP + 4.6, w / 2, yo + 1.45, ZP + 5.35, 'mermer', alt=True)
        for s in (-1, 1):                                              # içeri açık duran iki demir kaplı kanat
            q = [(s * (w / 2 - .5), yo + 1.45, ZP - .15), (s * (w / 2 - .34), yo + 3.2, ZP - .3), (s * (w / 2 - .34), yo + 3.2, ZP + 4.5), (s * (w / 2 - .5), yo + 1.45, ZP + 4.6)]; m.poly(q if s < 0 else q[::-1], 'k-demir', [(0, 0), (1, 0), (1, 1), (0, 1)]); m.poly(q[::-1] if s < 0 else q, 'k-demir', [(0, 0), (1, 0), (1, 1), (0, 1)])
        m.box(-1.7, yo - .07, ZP + h + 1.1, 1.7, yo + .05, ZP + h + 1.95, 'mermer', alt=True)
        for p, q in (((-b, yo), (b, yo)), ((b, K + .6), (-b, K + .6))): S.mazgal(m, p, q, Z, 1.5, .55, 1.6, 1.0, .5)
    with m.part('dis-sur'):
        for s in (-1, 1): a, b = sorted((s * 4.6, s * X)); S.dis_perde(m, a, b)
        for s in (-1, 1): S.dis_kule(m, 'kare', x=s * 13.)
        yo, yi, Z = S.YD0 - .9, S.YD1 + .5, 9.6; b = 4.7                 # dış kapı bloğu
        m.duvar((-b, yo), (b, yo), ZD - TEMEL, Z, 'sur', [Op(b, 1.6 - ZD + TEMEL, 3.9, 5.4, 'kemer', derin=yi - yo, dolgu=None, kemer=('kemer', .6, .07))], kalin=yi - yo, arka=True)
        for s in (-1, 1): P = [(s * b, yo, ZD - TEMEL), (s * b, yi, ZD - TEMEL), (s * b, yi, Z), (s * b, yo, Z)]; m.poly(P if s > 0 else P[::-1], 'sur')
        m.poly([(-b, yo, Z), (b, yo, Z), (b, yi, Z), (-b, yi, Z)], 'yol')
        for p, q in (((-b, yo), (b, yo)), ((b, yi), (-b, yi)), ((b, yo + .5), (b, yi - .5)), ((-b, yi - .5), (-b, yo + .5))): S.mazgal(m, p, q, Z, 1.5, .5, 1.35, .95, .5)
        for s in (-1, 1): m.box(min(s * 1.95, s * 1.6), yo + .25, 1.2, max(s * 1.95, s * 1.6), yo + 1.1, 5.0, 'mermer', ust=False)
    with m.part('rampa'):                                              # hendek köprüsünden dış kapıya tırmanan yolun yan duvarları
        N = 8 if m.lod == 0 else 3; Y = [S.YH1 + 1.2 + (S.YD0 - 1.2 - S.YH1 - 1.2) * i / N for i in range(N + 1)]; kot = lambda y: ZD + 5.15 * (.35 * yum(y, -40.2, -21.5) + .65 * max(0, min(1, (y + 40.2) / 18.7)))
        for s in (-1, 1):
            a, b = s * 2.95, s * 4.15; o, i_ = (a, b) if s < 0 else (b, a)
            m.panel(lambda u, v, d: (b - s * d, Y[0] + u if s > 0 else Y[-1] - u, ZD - 1 + v), [(0, 0), (Y[-1] - Y[0], 0)] + [((y - Y[0]) if s > 0 else (Y[-1] - y), kot(y) + 1.55 - ZD) for y in (Y[::-1] if s > 0 else Y)], [], 'sur', uvk=(0, ZD - 1))
            for p, q in zip(Y, Y[1:]):
                h, k = kot(p) + .55, kot(q) + .55; P = [(a, p, h - .9), (a, q, k - .9), (a, q, k), (a, p, h)]; m.poly(P if s < 0 else P[::-1], 'sur-tas'); P = [(a, p, h), (a, q, k), (b, q, k), (b, p, h)]; m.poly(P if s < 0 else P[::-1], 'sur-tas')
            P = [(a, Y[0], ZD - 1), (b, Y[0], ZD - 1), (b, Y[0], kot(Y[0]) + .55), (a, Y[0], kot(Y[0]) + .55)]; m.poly(P if s > 0 else P[::-1], 'sur-tas')
    with m.part('hendek'):
        for s in (-1, 1): a, b = sorted((s * 3.6, s * X)); hendek(m, a, b)
        for y0, y1, yn in ((S.YH1, S.YH1 + 1.25, 1), (S.YH0 - 1.2, S.YH0, -1)):
            m.duvar(*(((-3.6, S.YH1), (3.6, S.YH1)) if yn > 0 else ((3.6, S.YH0), (-3.6, S.YH0))), ZD - 10.4, ZD - .02, 'sur')
def kopru(m):
    """Hendek köprüsü: üç kâgir ayak, üstünde ahşap döşeme (kuşatmada sökülebilir). Döşeme kotu −2,3; en 6 m."""
    hazir(m); y0, y1 = S.YH0 - .5, S.YH1 + .5; zt = ZD + .12; n = 4; L = S.YH1 - S.YH0
    for i in range(1, n):
        y = S.YH0 + L * i / n; m.box(-3.0, y - .9, ZD - 11, 3.0, y + .9, ZD - .75, 'sur'); m.box(-3.15, y - 1.05, ZD - .95, 3.15, y + 1.05, ZD - .62, 'sur-tas', alt=True)
    for x in (-2.6, -1.3, 0, 1.3, 2.6): m.box(x - .15, y0, ZD - .62, x + .15, y1, ZD - .10, 'kereste', alt=True)
    r = random.Random(3); u = y0
    if m.lod: m.box(-3, y0, zt - .16, 3, y1, zt, 'tahta', alt=True)
    while m.lod == 0 and u < y1:
        v = min(y1, u + r.uniform(.26, .36)); d = r.uniform(-.015, .015); m.box(-3 - r.uniform(0, .12), u + .01, zt - .15 + d, 3 + r.uniform(0, .12), v - .01, zt + d, 'tahta', alt=True); u = v
    for s in (-1, 1):
        for i in range(n * 2 + 1): y = S.YH0 + L * i / (n * 2); m.box(s * 2.86 - .07, y - .07, zt - .5, s * 2.86 + .07, y + .07, zt + 1.05, 'kereste')
        m.box(s * 2.86 - .06, y0, zt + .95, s * 2.86 + .06, y1, zt + 1.07, 'kereste', alt=True); m.box(s * 2.86 - .04, y0, zt + .48, s * 2.86 + .04, y1, zt + .58, 'kereste', alt=True)

# ---------------------------------------------------------------- onarım kesimi: iç sur (x −86…24)
def ic_onarim(m):
    hazir(m); L0 = lambda a, b, f, oy=.7, ad=1.3, sd=1: kirik(b - a, lambda u: f(a + u), oy, ad if m.lod == 0 else ad * 2, sd)
    with m.part('saglam'):
        S.ic_perde(m, 9.5, 24); S.ic_perde(m, -1.5, 9.5, mazgalli=False); S.ic_kule(m, 'kare', x=4, merdiven=True)
    with m.part('kirik-guney'):                                        # sağlam uçtan inen kırık kenar
        S.ic_perde(m, -13.5, -1.5, T=L0(-13.5, -1.5, lambda x: 6.2 + 5.6 * yum(x, -13.5, -4) , .8, 1.1, 5))
    with m.part('orme'):                                               # yeni örülen perde
        B = [(-20, -13.5, 7.9), (-25.5, -20, 7.05), (-31, -25.5, 6.2), (-37, -31, 5.55), (-44.5, -37, 4.7)][::-1]; yapim(m, B, -TEMEL, 0, K, uc=(True, False))
    with m.part('kule-yikik'):
        for i, (T, ek) in enumerate(((lambda u: 8.6 - 3.2 * sin(u / 11 * pi) + .25 * u, 5), (lambda u: 11.4 + .35 * u, 6), (lambda u: 15.8 - .55 * u, 7), (lambda u: 9.6 - .10 * u, 8))):
            xy = dikd(-55.5, -8, -44.5, 3); p, q = xy[i], xy[(i + 1) % 4]
            ops = [Op(11 * f, 5.6 + TEMEL, .34, 1.5, 'dik', derin=.8, dolgu='karanlik') for f in ((.28, .72) if i in (1, 3) else ())] + ([Op(3.1, 11. + TEMEL, 1.35, 2.5, 'kemer', derin=1.9, dolgu=None, kemer=KEM)] if i == 2 and 0 else [])
            C = (8.6, 11.2, 15.0, 9.4, 8.6)                             # köşe kotları: komşu duvarlar aynı yükseklikte buluşur
            K_ = [(11, C[i + 1]), (9.1, C[i + 1] - .15), *[(1.9 + u * 7.2 / 11, z) for u, z in kirik(11, lambda u, T=T: T(1.9 + u * 7.2 / 11), 1.3, 1.7, 15 + i)[1:-1]], (1.9, C[i] - .1), (0, C[i])]
            yikik_duvar(m, p, q, -TEMEL, K_, 1.9, 'sur', ops=ops, uclar=(False, False))
        m.poly([(-53.6, -6.1, 5.0), (-46.4, -6.1, 5.0), (-46.4, 1.1, 7.2), (-53.6, 1.1, 7.2)], 'moloz')
    with m.part('yikinti'):
        yigin(m, -50.6, -9.6, ZP, 6.2, 3.4, 3.4, 4, 34); yigin(m, -58.5, -5.2, ZP, 4.2, 3.0, 2.0, 9, 22); yigin(m, -44.2, -6.4, ZP, 2.6, 2.6, 1.3, 13, 14)
    with m.part('gedik'):                                              # yere kadar yıkılmış perde ve kuzey kırığı
        S.ic_perde(m, -64, -55.5, T=L0(-64, -55.5, lambda x: 4.3 + .34 * (x + 64), 1.0, .8, 21)); S.ic_perde(m, -71.5, -68.4, T=L0(-71.5, -68.4, lambda x: 4.0, .5, .9, 22)) if 0 else None
        S.ic_perde(m, -86, -71.5, T=L0(-86, -71.5, lambda x: 11.9 - 8.2 * yum(x, -83, -71.5) - (1.3 if -79.4 < x < -77.2 else 0), 1.25, .85, 23))
        yigin(m, -61.5, 6.6, 0.2, 4.6, 2.6, 2.2, 31, 18); yigin(m, -73.6, -2.8, ZP, 3.6, 2.4, 1.9, 33, 26); yigin(m, -63.4, -1.6, ZP - .4, 2.2, 1.8, 1.2, 37, 16); yigin(m, -72.6, 1.8, 1.2, 1.8, 2.0, 1.3, 39, 12); yigin(m, -75, 6.8, .1, 4.0, 2.6, 2.4, 35, 14)
def yum(x, a, b): t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)

def ic_iskele(m):
    hazir(m)
    with m.part('a'): iskele(m, -30.2, -14.4, 0, ZP, 4.2, 1.9, 3)
    with m.part('b'): iskele(m, -43.2, -33.6, 0, ZP, 2.2, 1.9, 4, merdiven=True)
    with m.part('arka'): iskele(m, -36, -16, K, 0, 6.4, 1.8, 7, yon=1, merdiven=False)

# ---------------------------------------------------------------- onarım kesimi: dış sur (x −86…24)
def dis_onarim(m):
    hazir(m); y0, y1 = S.YD0, S.YD1; zi = ZP - TEMEL
    with m.part('bitmis'): S.dis_perde(m, 4, 24)
    with m.part('orme'):
        def ayak(x0, x1, zt, z_on):                                    # dış yüz duvarı + arkada kemer ayakları; kemer araları ahşap kalıplı
            n = max(1, round((x1 - x0) / 4)); e = (x1 - x0) / n; yo = y0 + 1.35
            yapim(m, [(x0, x1, z_on)], ZD - TEMEL, y0, yo, girinti=.2, yuz=.5)
            for i in range(n + 1):
                x = x0 + e * i; a, b = max(x0, x - .68), min(x1, x + .68); yapim(m, [(a, b, zt)], zi, yo - .02, y1, girinti=.18, yuz=.45)
            return n, e
        def kalip(x, zt, r=1.32):                                      # yarım daire ahşap kemer kalıbı: iki çerçeve, üstünde ince tahtalar
            if m.lod: return
            N = 9; A = [(x + r * cos(pi * i / N), zt + r * sin(pi * i / N)) for i in range(N + 1)]
            for yy in (y0 + 1.6, y1 - .5):
                for p, q in zip(A, A[1:]): sirik(m, (p[0], yy, p[1]), (q[0], yy, q[1]), .06, n=4)
                sirik(m, (x - r, yy, zt), (x + r, yy, zt), .06, n=4); sirik(m, (x, yy, zt), (x, yy, zt + r), .05, n=4)
                for s in (-1, 1): sirik(m, (x + s * (r - .08), yy, ZP - .2), (x + s * (r - .08), yy, zt), .065, n=5); sirik(m, (x, yy, zt), (x + s * r * .72, yy, zt + r * .70), .045, n=4)
            for p, q in zip(A, A[1:]): c = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); d = Vector((q[0] - p[0], 0, q[1] - p[1])) * .47; nn = Vector((c[0] - x, 0, c[1] - zt)).normalized() * .07; P = [Vector((c[0], yy, c[1])) + d * s + nn for yy, s in ((y0 + 1.45, 1), (y1 - .2, 1), (y1 - .2, -1), (y0 + 1.45, -1))]; m.poly([tuple(p) for p in P], 'tahta'); m.poly([tuple(p - nn * .7) for p in P[::-1]], 'tahta')
        for a, b, zt, zo, kal in ((-4, 4, 5.0, 5.6, (0, 1)), (-20, -4, 4.25, 4.55, (1, 2, 3)), (-30.5, -20, 3.55, 4.0, ())):
            n, e = ayak(a, b, zt, zo); [kalip(a + e * (i + .5), 4.25) for i in kal]
        S.dis_perde(m, -86, -60); 
        yapim(m, [(-60, -54, 5.4), (-54, -48, 4.9), (-48, -42, 4.35), (-42, -37.5, 3.75)][::-1], ZD - TEMEL, y0, y0 + 2.2, girinti=.3, uc=(True, False))
        for i in range(5): x = -58 + 4 * i; yapim(m, [(x - .68, x + .68, 5.2 - .35 * i)], zi, y0 + 2.18, y1, girinti=.18, yuz=.45); kalip(x - 2, 4.25) if i < 3 else None
    with m.part('kule'):                                               # yarım dış kule
        xy = dikd(-37.6, y0 - 4.9, -30.4, y0 + 2.4); Z = [5.2, 4.4, 5.7, 5.0]
        for i in range(4): m.duvar(xy[i], xy[(i + 1) % 4], ZD - TEMEL, Z[i], 'yeni', kalin=1.0, arka=True); p, q = Vector(xy[i]), Vector(xy[(i + 1) % 4]); t = (q - p).normalized(); nn = Vector((-t.y, t.x)); m.poly([(*p, Z[i]), (*q, Z[i]), (*(q + nn), Z[i]), (*(p + nn), Z[i])], 'horasan')
        m.poly([(-36.6, y0 - 3.9, 3.3), (-31.4, y0 - 3.9, 3.3), (-31.4, y0 + 1.4, 3.3), (-36.6, y0 + 1.4, 3.3)], 'horasan')
    with m.part('hendek'): hendek(m, -86, -31); hendek(m, -31, 24)
def dis_iskele(m):
    hazir(m)
    iskele(m, -29, -5, S.YD0, ZD, 6.2, 1.7, 11, merdiven=False); iskele(m, -59, -39, S.YD0, ZD, 6.2, 1.7, 12, merdiven=False)
    with m.at(0, 0): iskele(m, -38.6, -29.6, S.YD0 - 4.9, ZD, 8.2, 1.6, 14, merdiven=False)

# ---------------------------------------------------------------- vinç (ön −Y): çatal direk, içinde yürünen çark, gergi halatları
VH, VA = 10.4, 6.2
def vinc(m):
    hazir(m); r = random.Random(2); T = (0, -VA, VH); f = lambda t, s: Vector((s * (1.35 + (.16 - 1.35) * t), T[1] * t, .3 + (VH - .3) * t))
    for s in (-1, 1):
        m.boru([tuple(f(0, s)), tuple(f(.5, s)), tuple(f(1.03, s))], [.17, .145, .115], 'kereste', 8, uc=True); m.box(s * 1.35 - .16, -.9, 0, s * 1.35 + .16, 5.2, .3, 'kereste')
        for y in (.55, 4.45): sirik(m, (s * 1.35, y, .3), (s * 1.27, 2.4 + (y - 2.4) * .05, 2.95), .10)
        m.box(s * 1.27 - .11, 2.1, 2.85, s * 1.27 + .11, 2.7, 3.25, 'kereste', alt=True)
    for y in (-.7, 2.3, 4.9): m.box(-1.75, y - .11, .3, 1.75, y + .11, .46, 'kereste', alt=True)
    for t in (.14, .28, .42, .56, .70, .84): a, b = f(t, -1), f(t, 1); d = Vector((.24, 0, 0)); sirik(m, tuple(a - d), tuple(b + d), .055); [bag(m, *q, .20 - .06 * t) for q in (a, b)]
    m.boru([(.1, 2.4, 3.05 + .2), (.05, T[1] + .12, VH - .55)], .024, 'halat', 5)
    m.box(-.09, T[1] - .32, VH - .95, .09, T[1] + .02, VH - .45, 'kereste', alt=True)                 # tepe makarası
    for x, y in ((-5.2, 4.7), (5.2, 4.7), (-3.0, 5.0)):
        A = Vector(T); B = Vector((x, y, .28)); m.boru([tuple(A.lerp(B, t) - Vector((0, 0, .35 * sin(pi * t)))) for t in (0, .33, .67, 1)], .02, 'halat', 4); q = (B - A).normalized() * .12; m.boru([(x - q.x, y - q.y, -.2), (x + q.x, y + q.y, .52)], .07, 'kereste', 6, uc=True)
def cark(m):
    """Çark: mil merkezi (0, 0, 0), eksen X, yarıçap 2."""
    hazir(m); R, w = 2., .62; N = 20 if m.lod == 0 else 12; P = lambda i, rr, x: (x, rr * cos(TAU * i / N), rr * sin(TAU * i / N)); r = random.Random(4)
    for i in range(N):
        L = TAU * R / N; o = r.uniform(0, 1); t = r.uniform(.82, 1.05); uv = [(o, 0), (o + 2 * w, 0), (o + 2 * w, L), (o, L)]
        m.poly([P(i, R, -w), P(i, R, w), P(i + 1, R, w), P(i + 1, R, -w)][::-1], 'tahta', uv[::-1], t); m.poly([P(i, R - .06, -w), P(i, R - .06, w), P(i + 1, R - .06, w), P(i + 1, R - .06, -w)], 'tahta', uv, t)
        if m.lod == 0: a = P(i, R - .09, 0); sirik(m, (-w + .02, a[1], a[2]), (w - .02, a[1], a[2]), .028, n=4)
        for s in (-1, 1):
            q = [P(i, R - .24, s * (w + .06)), P(i, R + .03, s * (w + .06)), P(i + 1, R + .03, s * (w + .06)), P(i + 1, R - .24, s * (w + .06))]; uv2 = [(i * L, 0), (i * L, .27), (i * L + L, .27), (i * L + L, 0)]; k = s > 0; m.poly(q if k else q[::-1], 'kereste', uv2 if k else uv2[::-1]); q = [(x - s * .06, y, z) for x, y, z in q]; m.poly(q[::-1] if k else q, 'kereste', uv2[::-1] if k else uv2)
    sirik(m, (-1.5, 0, 0), (1.5, 0, 0), .13, n=8); sirik(m, (-.42, 0, 0), (.42, 0, 0), .2, 'halat', 9)
    for s in (-1, 1):
        for i in range(4): a = pi * i / 4 + .2; u, v = cos(a) * (R - .1), sin(a) * (R - .1); sirik(m, (s * (w + .03), -u, -v), (s * (w + .03), u, v), .06, n=5)
def kanca(m):
    """Alt makara ve kurt demiri. (0, 0, 0) halatın bağlandığı nokta; taşın üstü z = −1.04."""
    hazir(m); m.box(-.10, -.16, -.55, .10, .16, 0, 'kereste', alt=True); m.box(-.035, -.02, -1.0, .035, .02, -.5, 'demir', alt=True); m.box(-.14, -.03, -1.06, .14, .03, -.94, 'demir', alt=True)
def tas_iri(m): hazir(m); m.pahli(0, 0, -1.72, 1.25, .72, .68, 'yeni-tas', .04, alt=True)      # kancayla aynı başlangıç noktası
def ip(m):
    hazir(m)
    if m.lod == 2: m.box(-.02, -.02, 0, .02, .02, 1, 'halat')
    else: m.boru([(0, 0, 0), (0, 0, 1)], .028, 'halat', 5)
def tas(m): hazir(m); r = random.Random(5); m.pahli(0, 0, -.13, .44, .27, .25, 'yeni-tas', .025, alt=True)

# ---------------------------------------------------------------- şantiye eşyası
def tas_istif(n, sd):
    def kur(m):
        hazir(m); r = random.Random(sd)
        for k in range(3):
            y = 0
            for i in range(n - k):
                for j in range(2 if k < 2 else 1):
                    if r.random() < .12 and k: continue
                    w, d, h = r.uniform(.62, .95), r.uniform(.40, .52), .30; x = (i + k * .5 - (n - 1) / 2) * 1.02 + r.uniform(-.05, .05); yy = (j - .5) * .62 + r.uniform(-.05, .05) if k < 2 else r.uniform(-.1, .1)
                    with m.at(x, yy, k * .305, r.uniform(-7, 7)): m.pahli(0, 0, 0, w, d, h, r.choice(['yeni-tas', 'yeni-tas', 'sur-tas']), .02)
        for i in range(3): egik(m, r.uniform(-n * .6, n * .6), r.choice([-1, 1]) * r.uniform(.9, 1.3), -.06, r.uniform(.4, .7), .36, .3, 'yeni-tas', r, .12)
    return kur
def harc(m):
    """Harç karma yeri: tahta çerçeveli tekne, içinde ıslak horasan; yanında kireç ve kırık tuğla yığını."""
    hazir(m); r = random.Random(8); a, b = 1.5, 1.0
    for s in (-1, 1): m.box(-a, s * b - .035, 0, a, s * b + .035, .34, 'tahta'); m.box(s * a - .035, -b, 0, s * a + .035, b, .34, 'tahta')
    n = 8 if m.lod == 0 else 3; H = lambda x, y: .2 + .09 * sin(x * 3.1 + 1) * cos(y * 3.7) + .12 * max(0, 1 - hypot(x - .6, y + .3) / .8)
    for i in range(n):
        for j in range(n):
            P = [(-a + 2 * a * (i + p) / n, -b + 2 * b * (j + q) / n) for p, q in ((0, 0), (1, 0), (1, 1), (0, 1))]; m.poly([(x, y, H(x, y)) for x, y in P], 'harc')
    for x, y, mt, h, R in ((-2.6, .5, 'kirec', .55, .95), (2.7, -.3, 'moloz', .55, .95), (2.4, 1.6, 'kum', .45, .9)):
        N = 12 if m.lod == 0 else 6; P0 = [(x + R * (1 + r.uniform(-.12, .12)) * cos(TAU * i / N), y + R * (1 + r.uniform(-.12, .12)) * sin(TAU * i / N), -.05) for i in range(N)]; P1 = [(x + (p[0] - x) * .5, y + (p[1] - y) * .5, h * r.uniform(.55, .7)) for p in P0]; m.loft([P0, P1], mt); [m.poly([P1[i], P1[(i + 1) % N], (x, y, h)], mt) for i in range(N)]
OV.update({'harc': ('stuko', dict(renk='#B79A82', leke=.10)), 'kirec': ('stuko', dict(renk='#DDD6C6', leke=.05, seed=10)), 'kirik-tugla': ('moloz-kaba', dict(renk='#A3947C')), 'kum': ('stuko', dict(renk='#B79A82', leke=.10))})
def dokuntu(m):
    """Yere saçılmış kırık taş ve harç parçaları (~3 m)."""
    hazir(m); r = random.Random(41)
    for i in range(26 if m.lod == 0 else 9): a = r.uniform(0, TAU); q = 1.7 * r.random() ** .7; s = r.uniform(.10, .42) * (1.1 - .3 * q); egik(m, q * cos(a), q * sin(a), -.06, s * r.uniform(1, 1.6), s, s * r.uniform(.5, .9), r.choice(['sur-tas', 'sur-tas', 'moloz', 'yeni-tas']), r, .4)
def direk(m):
    """Sancak direği, 6 m; bez (0, 0, 5.4) civarında asılır."""
    hazir(m)
    if m.lod == 2: return m.box(-.04, -.04, -.4, .04, .04, 6, 'kereste')
    sirik(m, (0, 0, -.6), (0, 0, 6.0), .045, n=6); m.torna([(.0, 6.0), (.07, 6.08), (0, 6.2)], 6, 'demir') if m.lod == 0 else None
def boyunduruk(m):
    """İki öküzlük boyunduruk; araba başlangıç noktasıyla aynı (ok −x yönünde 3,2 m)."""
    hazir(m); x = -2.95
    if m.lod == 2: return m.box(x - .05, -.78, 1.22, x + .05, .78, 1.33, 'kereste', alt=True)
    m.boru([(x, -.78, 1.26), (x, -.52, 1.33), (x, -.3, 1.28), (x, 0, 1.24), (x, .3, 1.28), (x, .52, 1.33), (x, .78, 1.26)], .05, 'kereste', 6, uc=True)
    m.boru([(x, 0, .72), (x, 0, 1.26)], .035, 'kereste', 5, uc=True)
    for s in (-1, 1):
        for d in (-.2, .2): m.boru([(x, s * .52 + d, 1.3), (x + .02, s * .52 + d * 1.1, .86)], .018, 'kereste', 4, uc=True)
def tugla_istif(m):
    """Yassı Bizans tuğlaları (~36 × 36 × 4,5 cm), sıra sıra istif."""
    hazir(m); r = random.Random(17)
    for i in range(3):
        for j in range(2):
            n = r.randint(12, 21) if i < 2 else r.randint(5, 13); x, y = (i - 1) * .41, (j - .5) * .40
            if m.lod: m.box(x - .18, y - .18, 0, x + .18, y + .18, n * .05, 'tuglalar'); continue
            for k in range(n):
                with m.at(x + r.uniform(-.012, .012), y + r.uniform(-.012, .012), k * .05, r.uniform(-3, 3)): m.box(-.18, -.18, .004, .18, .18, .047, 'tuglalar', alt=not k)
    for k in range(5): egik(m, r.uniform(-.9, .9), r.choice([-1, 1]) * r.uniform(.5, .75), -.03, .36, .36, .045, 'tuglalar', r, .15)
OV['tuglalar'] = ('horasan-tugla', {})
D.tanim('horasan-tugla', D.siva, (2, 2), renk='#96573E', leke=.16, seed=19)
def kereste(m):
    hazir(m); r = random.Random(6)
    for k in range(3):
        for i in range(6 - k): x = r.uniform(-.25, .25); y = (i - (5 - k) / 2) * .29; sirik(m, (x - 2.6, y, .13 + k * .24), (x + 2.6 + r.uniform(-.4, .4), y, .13 + k * .24), r.uniform(.105, .135), n=7)
    for y in (-1.05, 1.05): m.box(-1.6, y - .06, 0, -1.48, y + .06, .8, 'kereste'); m.box(1.48, y - .06, 0, 1.6, y + .06, .8, 'kereste')
def rampa(m):
    """Yürüyüş rampası: iskele katına çıkan çıtalı kalas yol (6 m, 2 m yükselir)."""
    hazir(m); L = 6.2; h = 2.0
    for x in (-.45, 0, .45): m.poly([(x - .2, 0, 0), (x + .2, 0, 0), (x + .2, L, h), (x - .2, L, h)], 'tahta'); m.poly([(x + .2, 0, -.06), (x - .2, 0, -.06), (x - .2, L, h - .06), (x + .2, L, h - .06)], 'tahta'); [m.poly(q if s > 0 else q[::-1], 'tahta') for s in (-1, 1) for q in ([(x + s * .2, 0, -.06), (x + s * .2, L, h - .06), (x + s * .2, L, h), (x + s * .2, 0, 0)],)]
    for i in range(14 if m.lod == 0 else 0): t = (i + .5) / 14; m.box(-.62, L * t - .025, h * t, .62, L * t + .025, h * t + .035, 'kereste')
    for y in (2.6, 5.0): [sirik(m, (s * .55, y, -.2), (s * .55, y, h * y / L - .06), .06) for s in (-1, 1)]; sirik(m, (-.7, y, h * y / L - .12), (.7, y, h * y / L - .12), .05)

g1 = {'bati': ((-46, -58, 16), (4, -8, 3), 46), 'ic': ((26, -9, 6), (-20, -6, 4), 55)}; g2 = {'ic': ((2, -11, 6.0), (-60, -4, 5), 55), 'ust': ((-10, -50, 34), (-40, -8, 3), 46)}
b = (60000, 12000, 2500); e = (9000, 2500, 900)
uret(__file__, [
    dict(id='kesit-a', ad='447 suru, 56 m (kare kule)', kur=kesit(), butce=b, gorus=g1), dict(id='kesit-b', ad='447 suru, 56 m (sekizgen kule)', kur=kesit('sekizgen', 'hilal'), butce=b, gorus=g1),
    dict(id='hendek', ad='Hendek, 45 m', kur=hendek_m, butce=b), dict(id='kapi', ad='Rhegion Kapısı, 447', kur=kapi, butce=b, gorus={'bati': ((-24, -62, 12), (0, -10, 3), 46), 'on': ((3, -44, 0), (0, 0, 6), 40)}), dict(id='kopru', ad='Hendek köprüsü', kur=kopru, butce=e, gorus={'yan': ((-22, -66, 4), (0, -50, -5), 46)}),
    dict(id='ic-onarim', ad='İç sur, onarımda', kur=ic_onarim, butce=b, gorus=g2), dict(id='dis-onarim', ad='Dış sur, örülürken', kur=dis_onarim, butce=b, gorus=g2), dict(id='ic-iskele', ad='İç sur iskelesi', kur=ic_iskele, butce=(40000, 3000, 800), gorus=g2), dict(id='dis-iskele', ad='Dış sur iskelesi', kur=dis_iskele, butce=(40000, 3000, 800), gorus=g2),
    dict(id='vinc', ad='Çarklı vinç', kur=vinc, butce=e, gorus={'yan': ((-13, -10, 5), (0, 0, 4.5), 50)}), dict(id='cark', ad='Vinç çarkı', kur=cark, butce=e), dict(id='kanca', ad='Vinç kancası', kur=kanca, butce=e), dict(id='tas-iri', ad='Vinç taşı', kur=tas_iri, butce=e), dict(id='ip', ad='Halat', kur=ip, butce=e), dict(id='tas', ad='Elden ele taş', kur=tas, butce=e),
    dict(id='tas-istif-a', ad='Kesme taş istifi', kur=tas_istif(4, 3), butce=e), dict(id='tas-istif-b', ad='Kesme taş istifi', kur=tas_istif(6, 9), butce=e), dict(id='harc', ad='Harç karma yeri', kur=harc, butce=e), dict(id='boyunduruk', ad='Öküz boyunduruğu', kur=boyunduruk, butce=e), dict(id='tugla-istif', ad='Tuğla istifi', kur=tugla_istif, butce=e), dict(id='dokuntu', ad='Taş döküntüsü', kur=dokuntu, butce=e), dict(id='direk', ad='Sancak direği', kur=direk, butce=e), dict(id='kereste', ad='Kereste istifi', kur=kereste, butce=e), dict(id='rampa', ad='Kalas rampa', kur=rampa, butce=e)])
