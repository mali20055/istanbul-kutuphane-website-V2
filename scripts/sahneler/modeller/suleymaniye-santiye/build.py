"""Süleymaniye şantiyesi, 1550'lerin ortası. Gövde, salt okunur 4/suleymaniye-camii üreticisinden türer: kurşun ve alem yok, büyük kubbe kapanmamış, minareler ve avlu yarım.
Sıfır: harimin ortası (kubbe ekseni), zemin kotu 0; kıble +Y (sahnede −Z), avlu −Y (sahnede +Z). Parçalar aynı sıfırı paylaşır; kızak ve çardak kendi sıfırındadır.
Yapım sırası (hangi yıl neyin bittiği) belgeli değil: temsilî. python build.py [--hizli] [ad ...]"""
import sys, importlib.util, random
from pathlib import Path
sys.dont_write_bytecode = True
from coklu import uret
from ist3d.model import *
from math import degrees
DEPO = Path('/home/user/istanbul-3d/production/claude'); BU = Path(__file__).resolve().parent
def yukle(ad, yol): s = importlib.util.spec_from_file_location(ad, yol); q = importlib.util.module_from_spec(s); s.loader.exec_module(q); return q
sys.path += [str(DEPO / '4-dersaadet-1890'), str(DEPO / 'ortak')]
S = yukle('sul_cami', DEPO / '4-dersaadet-1890/suleymaniye-camii/build.py')
import _kit_cami as KC
def yardimci(yol, adlar):
    """Başka modelin betiğinden yalnız adı verilen işlevleri alır; dosyayı çalıştırmaz (çalışsa kendi modellerini üretir)."""
    import ast, types
    a = ast.parse(yol.read_text()); a.body = [f for f in a.body if isinstance(f, ast.FunctionDef) and f.name in adlar]; q = types.SimpleNamespace(BAS=[0.]); ns = {**globals(), 'random': random, 'zem': lambda x, z: q.BAS[0]}; exec(compile(a, str(yol), 'exec'), ns); [setattr(q, k, ns[k]) for k in adlar]; return q
RS = yardimci(BU.parent / 'rumeli-santiye/build.py', ('egik', 'sirik', 'merd', 'yerel', 'iskele'))
KC.alem = lambda *a, **k: None
TAS = '#CFC3A9'
EK = {'tugla': ('tugla-osmanli', {}), 'harcli': ('stuko', dict(renk='#B9A48A', leke=.12)), 'kereste': ('ahsap', dict(renk='#8A6A47')), 'tahta': ('ahsap', dict(renk='#A98A62')), 'kalip': ('ahsap', dict(renk='#B79A6E')), 'halat': ('saz', dict(renk='#A08A5E')), 'saz': ('saz', {}), 'bez': ('bez', dict(renk='#C9B791')), 'granit': ('granit-pembe', dict(rough=.6)), 'blok': ('mermer-beyaz', dict(renk='#CFC6B4', rough=.8)), 'harc': ('stuko', dict(renk='#CFC5B2'))}
def basla(m):
    S.basla7(m, S.cami7(TAS, sebeke=('kafes', dict(renk='#C9C2B1', cam='#57544C', n=5)), **{'ahsap': ('ahsap', dict(renk='#6A5644'))}), izgara=0); S.AZ[0] = 1
    m.over.update({'tas': ('c7-kufeki', dict(renk=TAS, ton=.05, akma=.12)), 'tas-ak': ('c7-kufeki', dict(renk=TAS, ton=.05, akma=.12)), 'kursun': EK['harcli'], 'revzen': ('stuko', dict(renk='#35302A', leke=.03)), 'camekan': EK['harcli'], **{k: v for k, v in EK.items() if k not in ('halat',)}, 'halat': EK['halat']})
def ek(m): m.over = {**EK, 'tas': ('c7-kufeki', dict(renk=TAS, ton=.05, akma=.12)), 'soven': ('c7-mermer', dict(renk='#D5CCBA'))}
def govde(m):
    basla(m); kb, ks, kd = S.kubbecik, S.kasnak, S.kubbe_k; say = [0, 0]
    def kubbe(m_, R, z, yuk, *a, **k):
        if abs(R - 14.5) < .01: return
        if abs(R - 5.2 * .99) < .01:
            say[0] += 1
            if say[0] == 4: return
        a = list(a)
        if len(a) >= 3: a[2] = 0
        k['mat'] = 'tugla'; return kd(m_, R, z, yuk, *a, **k)
    def kas(m_, R, *a, **k):
        if abs(R - 5.2) < .01:
            say[1] += 1
            if say[1] == 4: return a[0] + a[1]
        return ks(m_, R, *a, **k)
    S.kubbe_k, S.kasnak = kubbe, kas
    try:
        S.harim(m); S.yan(m, False)
        with m.at(ayna=True): S.yan(m, False)
    finally: S.kubbe_k, S.kasnak = kd, ks
# ---------------------------------------------------------------- büyük kubbe: örülen tuğla halkalar, ahşap kalıp, kasnak iskelesi
Z0 = 41.75
def kubbe(m):
    ek(m); r = random.Random(1555); N = 48 if m.lod == 0 else 24 if m.lod == 1 else 12; H = 53. - Z0; D = lambda a, t, k=0.: ((14.5 - k) * cos(t) * cos(a), (14.5 - k) * cos(t) * sin(a), Z0 + (H - k) * sin(t))
    U = [radians(11 + 8 * (.5 + .5 * sin(TAU * (i / N) * 2 + 1.1)) + r.choice([0, 0, 1.4, 2.8])) for i in range(N)]; k = .85
    for i in range(N):
        a, c = TAU * i / N, TAU * (i + 1) / N; n = 4 if m.lod == 0 else 2; T = [U[i] * j / n for j in range(n + 1)]
        for t, q in zip(T, T[1:]): w = 14.5 * TAU / N; m.poly([D(a, t), D(c, t), D(c, q), D(a, q)], 'tugla', [(i * w, 14 * t), (i * w + w, 14 * t), (i * w + w, 14 * q), (i * w, 14 * q)]); m.poly([D(c, t, k), D(a, t, k), D(a, q, k), D(c, q, k)], 'tugla')
        q = U[i]; m.poly([D(a, q), D(c, q), D(c, q, k), D(a, q, k)], 'tugla'); p = U[i - 1]
        if abs(p - q) > .003: lo, hi = min(p, q), max(p, q); Q = [D(a, lo), D(a, hi), D(a, hi, k), D(a, lo, k)]; m.poly(Q if q < p else Q[::-1], 'tugla')
    # kalıp: kaburgalar, aşıklar, kaplama tahtaları
    R1 = 13.55; F = lambda a, t, k=0.: ((R1 - k) * cos(t) * cos(a), (R1 - k) * cos(t) * sin(a), Z0 + .1 + (H - .85 - k) * sin(t)); G = 24 if m.lod < 2 else 10; tt = [radians(x) for x in (0, 16, 30, 43, 55, 66, 76, 85)] if m.lod < 2 else [0, .5, 1., 1.45]
    for g in range(G):
        a = TAU * g / G; e = .10
        for t, q in zip(tt, tt[1:]):
            for s in (-1, 1): w = lambda t_, k, s=s: (F(a, t_, k)[0] - s * e * sin(a), F(a, t_, k)[1] + s * e * cos(a), F(a, t_, k)[2]); Q = [w(t, 0), w(t, .42), w(q, .42), w(q, 0)]; m.poly(Q if s > 0 else Q[::-1], 'kereste')
            w = lambda t_, k, s: (F(a, t_, k)[0] - s * e * sin(a), F(a, t_, k)[1] + s * e * cos(a), F(a, t_, k)[2]); m.poly([w(t, 0, -1), w(t, 0, 1), w(q, 0, 1), w(q, 0, -1)], 'kereste'); m.poly([w(t, .42, 1), w(t, .42, -1), w(q, .42, -1), w(q, .42, 1)], 'kereste')
    for t in [radians(x) for x in (22, 29, 36, 43, 50, 58, 67, 77)][::1 if m.lod == 0 else 2]:
        for g in range(G): m.boru([F(TAU * g / G, t, -.04), F(TAU * (g + 1) / G, t, -.04)], .055, 'kalip', 4)
    if m.lod == 0:
        for g in range(G):                                               # tuğlanın hemen üstünde kaplanmış tahtalar
            a, c = TAU * (g + .06) / G, TAU * (g + .94) / G; t0 = U[int(g * N / G) % N] - .04; kk = r.choice([3, 4, 5, 2, 6])
            for j in range(kk): t = t0 + .028 * j * 1.15; m.poly([F(a, t, -.10), F(c, t, -.10), F(c, t + .029, -.10), F(a, t + .029, -.10)], 'kalip', [(0, j * .4), (3.3, j * .4), (3.3, j * .4 + .38), (0, j * .4 + .38)])
    m.torna([(1.3, Z0 + H - 1.35), (1.3, Z0 + H - .55), (.2, Z0 + H - .45)], 12, 'kereste'); m.boru([(0, 0, 36), (0, 0, 55.2)], .16, 'kereste', 6, uc=True)
    for z, rr in ((44.2, 12.4), (47.6, 10.6), (50.2, 7.2)):               # iç katlar ve dikmeler
        m.poly([(rr * cos(TAU * i / 16), rr * sin(TAU * i / 16), z) for i in range(16)], 'tahta'); m.poly([(rr * cos(TAU * i / 16), rr * sin(TAU * i / 16), z - .1) for i in range(16)][::-1], 'tahta')
        if m.lod == 0: [m.boru([(rr * .7 * cos(TAU * i / 8), rr * .7 * sin(TAU * i / 8), 37), (rr * .7 * cos(TAU * i / 8), rr * .7 * sin(TAU * i / 8), z + 1.9)], .08, 'kereste', 5) for i in range(8)]
    # tepedeki makara ve bayrak direği yerine gergi halatları
    if m.lod < 2: [m.boru([(0, 0, 55), F(TAU * i / 6 + .2, radians(40), -.1)], .02, 'halat', 3) for i in range(6)]
    # kasnağın çevresinde çıkma iskele: iki kat
    n = 32 if m.lod < 2 else 12; P = lambda a, q, z: (q * cos(a), q * sin(a), z)
    for z, ri, rd in ((38.4, 15.55, 17.3), (41.0, 15.55, 17.3)):
        for i in range(n):
            a, c = TAU * i / n, TAU * (i + 1) / n; m.poly([P(a, ri, z), P(a, rd, z), P(c, rd, z), P(c, ri, z)], 'tahta', [(0, 0), (0, 1.7), (3.4, 1.7), (3.4, 0)]); m.poly([P(c, ri, z - .06), P(c, rd, z - .06), P(a, rd, z - .06), P(a, ri, z - .06)], 'tahta'); m.poly([P(a, rd, z - .06), P(c, rd, z - .06), P(c, rd, z), P(a, rd, z)], 'tahta')
            if m.lod < 2 and r.random() < .86: m.boru([P(a, rd - .05, z + 1.0), P(c, rd - .05, z + 1.0)], .035, 'kereste', 4)
    if m.lod < 2:
        for i in range(n): a = TAU * i / n; h = r.uniform(.2, 1.1); m.boru([P(a, rd - .05, 35.4), P(a, rd - .05, 42.4 + h)], .07, 'kereste', 5, uc=True); m.boru([P(a, 15.3, 35.6), P(a, rd - .08, 38.3)], .055, 'kereste', 4); m.boru([P(a, 15.4, 40.85), P(a, rd + .25, 40.85)], .045, 'kereste', 4)
        for i in range(0, n, 2): a, c = TAU * i / n, TAU * (i + 1) / n; m.boru([P(a, rd, 38.5), P(c, rd, 41)], .035, 'kereste', 4)
# ---------------------------------------------------------------- cephe iskeleleri, vinç güvertesi
def isk(m, A, B, tepe, bas=0., seed=1, **k): RS.BAS[0] = bas; RS.iskele(m, A, B, tepe, seed, **k); RS.BAS[0] = 0.
def iskele(m):
    ek(m); m.over.update({k: v for k, v in EK.items()})
    isk(m, (33.2, -11.2), (33.2, -16.2), 24.4, 0, 5, aralik=2.5); isk(m, (33.0, -16.6), (33.0, -29.6), 18.6, 0, 7); isk(m, (33.2, 16.2), (33.2, 11.2), 24.4, 0, 6, aralik=2.5)
    isk(m, (28.7, 9.6), (28.7, -9.6), 19.4, 12.8, 9, merdiven=False); isk(m, (15.4, 11), (15.4, -11), 34.2, 20.1, 11, d=1.4)
    # vinç güvertesi: köşe kubbesinin yerinde
    x0, x1, z0, z1, h = 23.6, 34.6, 15.6, 27.6, 20.3; m.box(x0, -z1, h - .12, x1, -z0, h, 'tahta', alt=True)
    for i in range(6): y = -z1 + (z1 - z0) * i / 5; m.box(x0, y - .1, h - .4, x1 + .5, y + .1, h - .12, 'kereste', alt=True); m.boru([(32.2, y, 15.5), (x1 + .2, y, h - .4)], .09, 'kereste', 5)
    m.boru([(x0, -z0, h + 1), (x1 - .1, -z0, h + 1)], .035, 'kereste', 4); [m.boru([(x, -z0, h), (x, -z0, h + 1.05)], .04, 'kereste', 4) for x in (x0 + .2, 27.5, 31, x1 - .1)]
# ---------------------------------------------------------------- minareler: iki uzun (yarım gövde), iki kısa (yalnız kürsü)
def minareler(m):
    basla(m); r = random.Random(4)
    for x, y, q, kh, R, H in ((34.5, -33.2, 3.4, 13.2, 2.25, 33.5), (-34.5, -33.2, 3.4, 13.2, 2.25, 27.0), (34.5, -81.6, 2.9, 9.4, 1.9, 0), (-34.5, -81.6, 2.9, 7.0, 1.9, 0)):
        with m.at(x, y):
            m.cevre(dikd(-q, -q, q, q), 0, kh, 'tas'); m.silme(dikd(-q, -q, q, q), .9, [(0, 0), (.12, .05), (.12, .2), (0, .25)], 'tas')
            if not H:
                m.poly([(*p, kh) for p in dikd(-q, -q, q, q)], 'harcli')
                for _ in range(16 if m.lod == 0 else 0): RS.egik(m, r.uniform(-q + .4, q - .4), r.uniform(-q + .4, q - .4), kh - .03, r.uniform(.5, .9), r.uniform(.35, .5), .38, 'blok', r, .04)
                continue
            m.silme(dikd(-q, -q, q, q), kh - .5, [(0, 0), (.16, .16), (.2, .3), (.3, .4), (.3, .55), (0, .6)], 'tas'); n = 12; c = [(R * cos(TAU * (i + .5) / n), R * sin(TAU * (i + .5) / n)) for i in range(n)]
            K = [(max(-q, min(q, 2.4 * a)), max(-q, min(q, 2.4 * b_))) for a, b_ in c]; m.loft([[(*p, kh + .1) for p in K], [(*p, kh + 4.2) for p in c]], 'tas'); zt = [H + r.choice([0, 0, .42, .84, 1.26]) for _ in range(n)]
            for i in range(n):
                p, p2 = c[i], c[(i + 1) % n]; m.duvar(p, p2, kh + 4.2, zt[i], 'tas', kalin=.6, arka=True); ip = lambda t: (t[0] * .74, t[1] * .74); m.poly([(*p, zt[i]), (*p2, zt[i]), (*ip(p2), zt[i]), (*ip(p), zt[i])], 'harcli'); z2 = zt[i - 1]
                if abs(z2 - zt[i]) > .01: a, b_ = sorted((z2, zt[i])); Q = [(*p, a), (*p, b_), (*ip(p), b_), (*ip(p), a)]; m.poly(Q if zt[i] < z2 else Q[::-1], 'tas')
            m.silme(c, kh + 4.2, [(0, 0), (.16, .08), (.16, .3), (0, .38)], 'tas')
    ov = dict(m.over)
    for x, z, H in ((34.5, 33.2, 34.0), (-34.5, 33.2, 27.4)):            # dört yandan sırık iskele
        q = 3.65; P = [(x - q, z + q), (x + q, z + q), (x + q, z - q), (x - q, z - q)]
        for i in range(4): RS.iskele(m, P[i], P[(i + 1) % 4], H, 20 + i, d=1.3, aralik=2.6, merdiven=i == 1, atla=(12 if i % 2 else 11) if m.lod < 2 else 11)
# ---------------------------------------------------------------- avlu: yarım dış duvar, dikilen sütunlar, birkaç kemer
def avlu(m):
    basla(m); r = random.Random(12); X, Y0, Y1 = 32.2, -85., -37.4
    def parca(p, q, H, ac=()):
        """Kademeli biten duvar parçası; H: (0-1 oranı, kot) basamakları"""
        L = hypot(q[0] - p[0], q[1] - p[1]); tx, ty = (q[0] - p[0]) / L, (q[1] - p[1]) / L
        for (a, h), (b_, _) in zip(H, H[1:] + [(1, 0)]):
            A, B = (p[0] + tx * L * a, p[1] + ty * L * a), (p[0] + tx * L * b_, p[1] + ty * L * b_); l = L * (b_ - a); o = [Op(u - L * a, v, w, hh, 'dik', derin=.35, dolgu='karanlik', cerceve=('soven', .2, .05)) for u, v, w, hh in ac if L * a + w / 2 + .3 < u < L * b_ - w / 2 - .3 and v + hh + .5 < h]
            m.duvar(A, B, 0, h, 'tas', o, kalin=1.2); nx, ny = -ty * 1.2, tx * 1.2; I = lambda t: (t[0] + nx, t[1] + ny); m.duvar(I(B), I(A), 0, h, 'tas'); m.poly([(*A, h), (*B, h), (*I(B), h), (*I(A), h)], 'harcli'); m.duvar(I(A), A, 0, h, 'tas'); m.duvar(B, I(B), 0, h, 'tas')
            if m.lod == 0:
                for _ in range(int(l * .9)): t = r.uniform(.4, l - .4); s = r.uniform(.3, .8); RS.egik(m, A[0] + tx * t - ty * s, A[1] + ty * t + tx * s, h - .03, r.uniform(.4, .8), r.uniform(.3, .45), r.uniform(.25, .4), 'blok', r, .05)
    pen = [(3.2 + 6.2 * i, 1.5, 1.4, 2.4) for i in range(8)]
    parca((X, -79.0), (X, -62.2), [(0, 2.4), (.2, 3.3), (.45, 4.6), (.75, 5.4)], pen); parca((X, -56.4), (X, -38.2), [(0, 5.4), (.2, 6.6), (.5, 7.8), (.75, 8.8)], pen)
    parca((-X, -38.2), (-X, -79.0), [(0, 7.6), (.3, 6.2), (.6, 4.4), (.8, 3.0)], pen); parca((-X, Y0), (-9.4, Y0), [(0, 2.8), (.4, 4.0), (.7, 5.2)], pen); parca((9.4, Y0), (X, Y0), [(0, 4.6), (.3, 3.2), (.6, 2.0)], pen)
    m.cevre(dikd(-9.2, -88.3, 9.2, -83.), 0, 7.4, 'tas', {0: [Op(9.2, 0, 4.7, 6.2, 'dik', derin=1., dolgu='karanlik', cerceve=('soven', .5, .1))]}); m.poly([(*p, 7.4) for p in dikd(-9.2, -88.3, 9.2, -83.)], 'harcli')
    # son cemaat yeri: sütunlar ve kemerler dikilmiş, üstü açık
    e = 2 * (X - 1.1) / 9; xs = [-X + 1.1 + e * (i + 1) for i in range(8)]
    for i, x in enumerate(xs): m.sutun(x, Y1 + .3, 0, 7.4, .86, 'mukarnas', 'granit' if i in (3, 4) else 'soven', mat_baslik='soven', mat_kaide='soven', n=12)
    m.duvar((xs[1] - .5, Y1), (xs[6] + .5, Y1), 7.4, 11.4, 'tas', [Op(.5 + e * (i + .5), 0, e - .95, 3.1, 'sivri', dolgu=None, kemer=('kemer2', .5, .05), ic='tas') for i in range(5)], kalin=.7, arka=True); m.poly([(xs[1] - .5, Y1, 11.4), (xs[6] + .5, Y1, 11.4), (xs[6] + .5, Y1 + .7, 11.4), (xs[1] - .5, Y1 + .7, 11.4)], 'harcli')
    # yan revak: dikili sütunlar, ikisinde ahşap kemer kalıbı
    for s, k in ((1, 4), (-1, 6)):
        ys = [Y1 - 6.4 * (i + 1) for i in range(k)]
        for i, y in enumerate(ys): m.sutun(s * (X - 6.2), y, 0, 5.7, .72, 'mukarnas', 'granit' if i % 3 == 1 else 'soven', mat_baslik='soven', mat_kaide='soven', n=12) if (s, i) != (1, 2) else None
        if m.lod == 0:
            for a, c in ((ys[0], Y1),) if s > 0 else ((ys[1], ys[0]), (ys[0], Y1)):
                x = s * (X - 6.2); R_ = (c - a) / 2 - .4; cy = (a + c) / 2
                for d in (-.25, .25): m.boru([(x + d, cy + R_ * cos(pi * j / 10), 5.8 + R_ * 1.05 * sin(pi * j / 10)) for j in range(11)], .07, 'kalip', 4); m.boru([(x + d, cy - R_, 5.8), (x + d, cy + R_, 5.8)], .07, 'kereste', 4)
                for j in range(1, 10): m.box(x - .4, cy + R_ * cos(pi * j / 10) - .16, 5.8 + R_ * 1.05 * sin(pi * j / 10) + .03, x + .4, cy + R_ * cos(pi * j / 10) + .16, 5.8 + R_ * 1.05 * sin(pi * j / 10) + .10, 'kalip', alt=True)
    RS.iskele(m, (X + .0, 58.2 - 2.2), (X, 38.4), 8.4, 31)
# ---------------------------------------------------------------- kızak üstünde sütun; taşçı çardağı
def kizak(m):
    """Boyu Y ekseninde; çekiş yönü −Y (sahnede +Z). Halat halkası (0, −5.6, .45)."""
    ek(m)
    for s in (-1, 1): m.box(s * .62 - .14, -5.0, .22, s * .62 + .14, 4.8, .50, 'kereste', alt=True); m.boru([(s * .62, -5.0, .36), (s * .5, -5.5, .55)], .12, 'kereste', 6, uc=True)
    for y in (-4.4, -2.2, 0, 2.2, 4.3): m.box(-.9, y - .13, .50, .9, y + .13, .72, 'kereste', alt=True); [m.box(s * .78 - .1, y - .2, .72, s * .78 + .1, y + .2, 1.0, 'kereste') for s in (-1, 1)]
    for y in (-4.7, -3.1, -1.5, .1, 1.7, 3.3, 4.9, 6.3): m.boru([(-1.25, y, .11), (1.25, y, .11)], .11, 'tahta', 8, uc=True)
    n = 24 if m.lod == 0 else 10; P = [(.60, -4.4), (.60, -4.1), (.57, -4.0), (.545, 0), (.50, 4.3), (.54, 4.4), (.54, 4.6)]; zc = 1.24
    for (r0, a), (r1, c) in zip(P, P[1:]):
        for i in range(n): t, q = TAU * i / n, TAU * (i + 1) / n; m.poly([(r0 * cos(t), a, zc + r0 * sin(t)), (r1 * cos(t), c, zc + r1 * sin(t)), (r1 * cos(q), c, zc + r1 * sin(q)), (r0 * cos(q), a, zc + r0 * sin(q))], 'granit', [(t * .6, a), (t * .6, c), (q * .6, c), (q * .6, a)])
    m.poly([(.60 * cos(TAU * i / n), -4.4, zc + .60 * sin(TAU * i / n)) for i in range(n)], 'granit'); m.poly([(.54 * cos(TAU * i / n), 4.6, zc + .54 * sin(TAU * i / n)) for i in range(n)][::-1], 'granit')
    for y in (-3.2, -.6, 2.6): m.boru([(.80 * cos(t), y, .66 + max(0, .58 + .62 * sin(t))) for t in [pi * (-.12 + 1.24 * i / 14) for i in range(15)]], .035, 'halat', 5)
    m.boru([(-.62, -4.9, .5), (0, -5.6, .5), (.62, -4.9, .5)], .035, 'halat', 5)
def cardak(m):
    """Taşçı çardağı 7 × 4,5 m, bez ve saz örtülü."""
    ek(m); r = random.Random(2)
    for x in (-3.4, 0, 3.4): m.boru([(x, -2.1, 0), (x + .05, -2.1, 2.5)], .08, 'kereste', 6, uc=True); m.boru([(x, 2.1, 0), (x, 2.1, 3.2)], .08, 'kereste', 6, uc=True); m.boru([(x, -2.5, 2.42), (x, 2.4, 3.3)], .06, 'kereste', 5, uc=True)
    for y, z in ((-2.1, 2.55), (0, 2.95), (2.1, 3.3)): m.boru([(-3.8, y, z), (3.8, y, z)], .05, 'kereste', 5, uc=True)
    n = 8; g = lambda x, y: 2.62 + (y + 2.6) * .175 - .10 * abs(sin((x + 3.8) / 7.6 * pi * 4)) * (.4 + .6 * abs(sin((y + 2.6) / 5 * pi * 2)))
    for i in range(n * 2):
        for j in range(6): x0, x1 = -3.8 + 7.6 * i / n / 2, -3.8 + 7.6 * (i + 1) / n / 2; y0, y1 = -2.6 + 5 * j / 6, -2.6 + 5 * (j + 1) / 6; q = [(x0, y0, g(x0, y0)), (x1, y0, g(x1, y0)), (x1, y1, g(x1, y1)), (x0, y1, g(x0, y1))]; m.poly(q, 'bez'); m.poly([(a, b_, c - .02) for a, b_, c in q][::-1], 'bez')
L = [('govde', govde, (90000, 60000, 18000)), ('kubbe', kubbe, (24000, 12000, 4000)), ('iskele', iskele, (30000, 16000, 6000)), ('minareler', minareler, (30000, 18000, 6000)), ('avlu', avlu, (24000, 14000, 6000)), ('kizak', kizak, (5000, 2000, 800)), ('cardak', cardak, (2500, 1200, 600))]
if __name__ == '__main__': uret(__file__, [dict(id=i, ad=f'Süleymaniye şantiyesi, {i}', kur=k, butce=b) for i, k, b in L])
