"""Rumelihisarı'nın şantiyesi, yaz 1452: yarım üç büyük kule, örülmekte olan perdeler, sırık iskeleler, kireç ocağı, tahta rıhtım.
Bütün parçalar sahne ekseninde: model x = sahne X, model y = −sahne Z, z = kot. Sahnede hepsi x: 0, y: 0, z: 0, r: 0 ile konur.
Plan ve ölçüler: donemler/3-konstantinopolis-1453/rumeli-hisari (kroki, kule çapları ve duvar kalınlıkları); yükseklikler yarım hâl için temsilîdir. Zemin: zemin.mjs → zemin.json."""
import sys, json, random
from pathlib import Path
from math import cos, sin, pi, radians, hypot, atan2, degrees, floor
KOK = Path(__file__).resolve().parent; sys.path.insert(0, str(KOK.parents[1] / 'kit/govdeler'))
from coklu import uret
from _bizans import *
Z = json.loads((KOK / 'zemin.json').read_text())
OV = {'tas': ('moloz-kesme', dict(renk='#B9AC95')), 'tas2': ('kesme-tas-kucuk', dict(tas='#B4A78F')), 'horasan': ('moloz-kaba', dict(renk='#A89B84')), 'harc': ('stuko', dict(renk='#CFC5B2', leke=.10)), 'kireç': ('stuko', dict(renk='#E6E0D2', leke=.05, seed=10)),
      'kereste': ('ahsap', dict(renk='#8A6A47')), 'tahta': ('ahsap', dict(renk='#A98A62')), 'halat': ('saz', dict(renk='#A08A5E')), 'mermer': ('mermer', dict(renk='#BDB4A2')), 'blok': ('stuko', dict(renk='#A89C86', leke=.30, seed=9)), 'blok2': ('stuko', dict(renk='#958A76', leke=.34, seed=12)), 'kor': ('ahsap', dict(renk='#2A1610')), 'is': ('stuko', dict(renk='#4A423A', leke=.2, seed=4))}
def hazir(m): m.over = {**m.over, **OV}; tasarruf(m, 14., 7)
def zem(x, z):
    u = min(Z['en'] - 1.001, max(0, (x - Z['x0']) / Z['a'])); v = min(Z['boy'] - 1.001, max(0, (z - Z['z0']) / Z['a'])); i, k = int(u), int(v); p, q = u - i, v - k; g = lambda a, b: Z['Y'][b * Z['en'] + a]
    return (g(i, k) * (1 - p) + g(i + 1, k) * p) * (1 - q) + (g(i, k + 1) * (1 - p) + g(i + 1, k + 1) * p) * q
def egik(m, x, y, z, w, d, h, mat, r, k=.35):
    from mathutils import Euler
    E = Euler((r.uniform(-k, k), r.uniform(-k, k), r.uniform(0, TAU))).to_matrix(); c = Vector((x, y, z + h / 2)); p = [c + E @ Vector((sx * w / 2, sy * d / 2, sz * h / 2)) for sz in (-1, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    o = r.uniform(0, 3); U = lambda a, b: [(u + o, v + o) for u, v in ((0, 0), (a, 0), (a, b), (0, b))]
    for q, a, b in (((4, 5, 6, 7), w, d), ((0, 1, 5, 4), w, h), ((1, 2, 6, 5), d, h), ((2, 3, 7, 6), w, h), ((3, 0, 4, 7), d, h)): m.poly([tuple(p[i]) for i in q], mat, U(a, b))
def sirik(m, a, b, r, mat='kereste', n=6): m.boru([a, b], r, mat, n, uc=True)
def merd(m, A, T, en=.46):
    A, T = Vector(A), Vector(T); d = T - A; n = max(3, int(d.length / .34)); s = Vector((en / 2, 0, 0))
    for k in (-1, 1): sirik(m, tuple(A + s * k), tuple(T + s * k), .034, n=5)
    for i in range(1, n): p = A + d * (i / n); m.boru([tuple(p - s * 1.1), tuple(p + s * 1.1)], .02, 'tahta', 4)
def yerel(m, A, B):
    """A→B duvarının yerel çerçevesi (sahne noktaları): x boyunca, −y dışarı. Döner: çerçeve, boy, zemin(u, v)"""
    (ax, az), (bx, bz) = A, B; L = hypot(bx - ax, bz - az); tx, ty = (bx - ax) / L, -(bz - az) / L
    return m.at(ax, -az, 0, degrees(atan2(ty, tx))), L, lambda u, v=0: zem(ax + tx * u - ty * v, az - (ty * u + tx * v))
def iskele(m, A, B, tepe, seed=1, d=1.5, bas=None, kat_h=2., aralik=2.4, merdiven=True, bosluk=.22, atla=0):
    """Duvarın dış yüzüne yaslı sırık iskele. tepe: en üst katın kotu; katlar zeminden 2 m arayla. atla: alttan bu kadar katın tahtası sökülmüş."""
    r = random.Random(seed); cer, L, g = yerel(m, A, B); n = max(1, round(L / aralik)); X = [L * i / n + (r.uniform(-.12, .12) if 0 < i < n else 0) for i in range(n + 1)]; ya, yb = -d - bosluk, -bosluk
    zb = min(g(u, -d) for u in X) if bas is None else bas; kat = [k for k in (tepe - kat_h * j for j in range(12)) if k > zb + 1.2][::-1]
    with cer:
        if m.lod == 2: [m.box(0, ya, z - .1, L, yb, z, 'tahta', alt=True) for z in kat[atla:]]; return
        for i, x in enumerate(X):
            if m.lod and i % 2: continue
            for yy in (ya, yb): e = .07; sirik(m, (x + r.uniform(-e, e), yy, g(x, yy) - .4), (x + r.uniform(-e, e), yy, tepe + (r.uniform(.9, 1.7) if yy == ya else r.uniform(-.1, .1))), r.uniform(.058, .08), n=6 if m.lod == 0 else 3)
            if m.lod == 0:
                for z in kat: sirik(m, (x + .09, ya - .32, z - .13), (x + .09, .3, z - .10), .05, n=5); m.boru([(x, ya, z - .19), (x, ya, z - .05)], .1, 'halat', 6)
        for j, z in enumerate(kat):
            if g(L / 2, ya) > z - .6: continue
            for yy in (ya, yb): sirik(m, (-r.uniform(.2, .5), yy - .11, z - .22), (L + r.uniform(.2, .5), yy - .11, z - .22 + r.uniform(-.05, .05)), .055, n=5 if m.lod == 0 else 3)
            if j < atla: continue
            if m.lod: m.box(0, ya, z - .07, L, yb, z, 'tahta', alt=True); continue
            w = (abs(ya - yb) - .1) / 4
            for q in range(4):
                u = -r.uniform(.1, .4); son = L + r.uniform(.1, .4); yq = ya + .05 + w * q
                while u < son - .2: v = min(son, u + r.uniform(2.6, 4.2)); dz = r.uniform(-.012, .012); m.box(u + .015, yq + .012, z - .055 + dz, v - .015, yq + w - .012, z + dz, 'tahta', alt=True); u = v
            sirik(m, (0, ya - .06, z + 1.0), (L, ya - .06, z + 1.0 + r.uniform(-.06, .06)), .04, n=5)
        if m.lod == 0:
            u0 = r.randrange(0, max(1, n - 1)); sirik(m, (X[u0], ya - .13, g(X[u0], ya) + .1), (X[min(u0 + 2, n)], ya - .13, min(tepe, g(X[u0], ya) + 4.6)), .05, n=5)
            if merdiven:
                for k_, z in enumerate(kat):
                    xm = X[(k_ * 2 + 1) % n if n > 1 else 0] + .6; al = max(g(xm, ya), z - kat_h)
                    if z - al > .8: merd(m, (xm, (ya + yb) / 2 - .5, al), (xm, (ya + yb) / 2 + .1, z + .85))
def ustalar(m, P, z, r, n):                       # duvar üstünde bekleyen gevşek taşlar
    if m.lod: return
    for _ in range(n): t = r.random(); q = r.choice(P); egik(m, q[0] + r.uniform(-.5, .5), q[1] + r.uniform(-.5, .5), z - .05, r.uniform(.3, .6), r.uniform(.25, .4), r.uniform(.18, .3), r.choice(['blok', 'blok2']), r, .15)
def yarim_kule(m, c, R, ri, n, H, kot, delik=(), kapi=None, seed=1, kat=None, alt=5., ek=None):
    """Örülmekte olan kule: yüz yüz farklı kotta biter; iki yüz taş, arası harçlı moloz. kapi: (yüz, en, boy, eşik kotu)."""
    r = random.Random(seed); K = 360 / n; pt = lambda fi, q: (c[0] + q * sin(radians(fi)), -(c[1] + q * cos(radians(fi)))); L = 2 * R * sin(pi / n); li = 2 * ri * sin(pi / n); zb = kot - alt
    for i in range(n):
        a, b = K * (i - .5), K * (i + .5); z = kot + H[i]; o = []
        for v, step in delik:
            if i % step == 0 and v + 1.6 < H[i]: o.append(Op(L / 2, v + alt, .42, 1.3, 'dik', derin=.9, dolgu='karanlik', cerceve=('tas2', .22, .03)))
        if kapi and kapi[0] == i: o = [Op(L / 2, kapi[3] - zb, kapi[1], kapi[2], 'kemer', derin=1.3, dolgu='karanlik', cerceve=('tas2', .4, .05), kademe=1)]
        A, B = pt(a, R), pt(b, R); m.duvar(A, B, zb, z, 'tas', o, uvk=(L * i, zb))
        E, F = pt(a, ri), pt(b, ri); m.duvar(F, E, kot - .5, z, 'tas', uvk=(li * i, 0))
        if m.lod == 0:
            S1, S2, T1, T2 = pt(a, R - .8), pt(b, R - .8), pt(a, ri + .7), pt(b, ri + .7); q = z - .35
            m.poly([(*A, z), (*B, z), (*S2, z), (*S1, z)], 'tas2'); m.poly([(*T1, z), (*T2, z), (*F, z), (*E, z)], 'tas2'); m.poly([(*S1, q), (*S2, q), (*T2, q), (*T1, q)], 'horasan')
            m.poly([(*S2, q), (*S1, q), (*S1, z), (*S2, z)], 'tas2'); m.poly([(*T1, q), (*T2, q), (*T2, z), (*T1, z)], 'tas2')
            mid = [pt(K * i + r.uniform(-.4, .4) * K, r.uniform(ri + 1.1, R - 1.2)) for _ in range(6)]; ustalar(m, mid, q + .02, r, 3 if n > 8 else 1)
            if R > 8 and not (kapi and kapi[0] == i):              # iskele kirişi yuvaları
                for k in range(1, int(H[i] / 2)):
                    for u in (.2, .5, .8): x, y = A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u; nx, ny = sin(radians(K * i)) * .012, -cos(radians(K * i)) * .012; tx, ty = (B[0] - A[0]) / L * .09, (B[1] - A[1]) / L * .09; v = kot + 2 * k + .35; m.poly([(x - tx + nx, y - ty + ny, v), (x + tx + nx, y + ty + ny, v), (x + tx + nx, y + ty + ny, v + .19), (x - tx + nx, y - ty + ny, v + .19)], 'karanlik')
        else: m.poly([(*A, z), (*B, z), (*F, z), (*E, z)], 'horasan')
        z2 = kot + H[(i + 1) % n]                              # komşu yüzle basamak
        if abs(z2 - z) > .01:
            lo, hi = min(z, z2) - .36, max(z, z2); P = [(*B, lo), (*F, lo), (*F, hi), (*B, hi)]; m.poly(P if z2 < z else P[::-1], 'tas')
    zf = kot + (min(H) - 2.6 if kat is None else kat)                # içteki tahta kat
    if m.lod < 2:
        m.fill([(*pt(K * i, ri + .02), zf) for i in range(n)], 'tahta')
        if m.lod == 0:
            for q in (-.6, -.2, .2, .6):
                w = sqrt_(max(0, 1 - q * q)) * (ri + .5); sirik(m, (c[0] + q * ri, -c[1] - w, zf + 2.0), (c[0] + q * ri, -c[1] + w, zf + 2.0), .12, n=6)
            sirik(m, (c[0], -c[1], zf - 3), (c[0], -c[1], zf + 2.3), .17, n=8)
            with m.at(c[0] + ri * .3, -c[1] + ri * .45, 0): merd(m, (0, .4, zf), (0, 1.5, zf + 3.6))
    else: m.fill([(*pt(K * i, ri + .02), zf) for i in range(n)], 'tahta')
def sqrt_(v): return v ** .5
def buyuk(ad, delik, kapi=None, seed=1, kat=None):
    k = Z['KULE'][ad]
    def kur(m): hazir(m); yarim_kule(m, k['c'], k['R'], k['ri'], k['n'], k['H'], k['kot'], delik, kapi, seed, kat, alt=9. if ad != 'halil' else 6.)
    return kur
def kule_iskele(ad, yuzler, seed=3, atla=0):
    k = Z['KULE'][ad]; n, R, c = k['n'], k['R'], k['c']; K = 360 / n; pt = lambda fi: (c[0] + R * sin(radians(fi)), c[1] + R * cos(radians(fi)))
    def kur(m):
        hazir(m)
        for i in yuzler: iskele(m, pt(K * (i - .5)), pt(K * (i + .5)), k['kot'] + k['H'][i] - .55, seed + i, atla=atla if i % 5 else 0, aralik=2.4 if n < 20 else 3.4, merdiven=i % 3 == 1)
    return kur
def ara(H, t):
    for (a, x), (b, y) in zip(H, H[1:]):
        if t <= b: return x + (y - x) * (t - a) / max(1e-6, b - a)
    return H[-1][1]
def perde(m, A, B, H, seed, kal=4.2, mod=3.2, kapi=None, tam=8.55):
    """Örülmekte olan perde: araziye basamaklanır, üst kotu H'ye göre iner çıkar; H ≥ tam ise mazgallı biter."""
    r = random.Random(seed); cer, L, g = yerel(m, A, B); n = max(1, round(L / (mod * (1 if m.lod == 0 else 2 if m.lod == 1 else 4)))); E = []
    for i in range(n):
        a, b = L * i / n, L * (i + 1) / n; t = (i + .5) / n; hh = ara(H, t); zz = [g(u, v) for u in (a, b) for v in (0, kal)]; top = floor((g((a + b) / 2, kal / 2) + hh + (r.uniform(-.35, .35) if hh < tam else 0)) / .45) * .45
        if m.lod == 2: top += .4 if hh >= tam else 0
        E.append([a, b, min(zz) - 2.2, max(top, max(zz) + .35), hh >= tam])
    if kapi:                                                       # (orta, en): açıklığın iki yanı ayak
        o, en = kapi; k0, k1 = o - en / 2, o + en / 2; Y = []
        for a, b, zb, zt, tm in E:
            if b <= k0 or a >= k1: Y.append([a, b, zb, zt, tm]); continue
            if a < k0: Y.append([a, k0, zb, zt, tm])
            if b > k1: Y.append([k1, b, zb, zt, tm])
        E = Y
    with cer:
        for i, (a, b, zb, zt, tm) in enumerate(E):
            m.duvar((a, 0), (b, 0), zb, zt, 'tas', uvk=(a, zb)); m.duvar((b, kal), (a, kal), zb, zt, 'tas', uvk=(-b, zb))
            if m.lod == 0 and not tm:
                q = zt - .32
                for y0, y1, z, mt in ((0, .75, zt, 'tas2'), (.75, kal - .75, q, 'horasan'), (kal - .75, kal, zt, 'tas2')): m.poly([(a, y0, z), (b, y0, z), (b, y1, z), (a, y1, z)], mt)
                P = [(a, .75, q), (b, .75, q), (b, .75, zt), (a, .75, zt)]; m.poly(P[::-1], 'tas2'); P = [(a, kal - .75, q), (b, kal - .75, q), (b, kal - .75, zt), (a, kal - .75, zt)]; m.poly(P, 'tas2')
                ustalar(m, [(r.uniform(a, b), r.uniform(1, kal - 1)) for _ in range(4)], q + .02, r, 1)
            else: m.poly([(a, 0, zt), (b, 0, zt), (b, kal, zt), (a, kal, zt)], 'tas2' if tm else 'horasan')
            for s, x, kom in ((-1, a, E[i - 1] if i else None), (1, b, E[i + 1] if i + 1 < len(E) else None)):
                zk = kom[3] if kom and abs((kom[1] if s < 0 else kom[0]) - x) < .01 else zb
                if zk < zt - .01: P = [(x, 0, zk), (x, kal, zk), (x, kal, zt), (x, 0, zt)]; m.poly(P if s > 0 else P[::-1], 'tas')
            if tm and m.lod < 2: m.mazgal((a, 0), (b, 0), zt, 'tas2', 1.25 * (1 if m.lod == 0 else 2.4), .85 * (1 if m.lod == 0 else 2.2), 1.1, .55, 'sivri' if m.lod == 0 else 'duz', korkuluk=.6)
    return E
def burclar(m, taraf):
    for i, (c, R, n, hh, t) in enumerate(Z['BURC']):
        if t != taraf: continue
        kot = zem(*c); r = random.Random(i + 40); tm = hh > 9; H = [hh + (0 if tm else r.choice([0, 0, .45, -.45])) for _ in range(n)]; al = min(zem(c[0] + R * cos(a), c[1] + R * sin(a)) for a in (0, 1.6, 3.1, 4.7))
        yarim_kule(m, c, R, R - 1.9 if R > 3.8 else 1.5, n, H, kot, [(3.2, 3 if n > 8 else 2)] if hh > 6 and m.lod == 0 else [], None, i, min(H) - (1.2 if tm else 2.2 if hh > 4 else .9), alt=kot - al + 2.5)
        if tm and m.lod < 2:
            K = 360 / n; pt = lambda fi: (c[0] + R * sin(radians(fi)), -(c[1] + R * cos(radians(fi))))
            for k in range(n): m.mazgal(pt(K * (k - .5)), pt(K * (k + .5)), kot + hh, 'tas2', 1.1, .7, 1.1, .5, 'duz', korkuluk=.6)
def hat(taraf, isk=()):
    def kur(m):
        hazir(m)
        ust = []
        for i, (A, B, H) in enumerate(Z['PERDE'][taraf]):
            kp = kx = None
            if taraf == 'bati' and i == 3: kx = (B[1] - A[1], None); kx = (Z['YOL_Z'] - A[1], 5.2)      # araba yolunun geçtiği boşluk
            if taraf == 'dogu' and i == 2: L = hypot(B[0] - A[0], B[1] - A[1]); kp = ((A[1] - Z['KAPI']['z']) / (A[1] - B[1]) * L, Z['KAPI']['en'])
            with m.part(f'perde{i}'):
                E = perde(m, A, B, H, 11 * i + len(taraf), kapi=kp or kx); ust.append(dict(A=A, B=B, E=[[round(v, 2) for v in q[:4]] for q in E]))
                for a0, a1, tepe, sd in [q[1:] for q in isk if q[0] == i]:
                    p = lambda t: (A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t); L = hypot(B[0] - A[0], B[1] - A[1]); alt = min(e[3] for e in E if e[0] / L < a1 and e[1] / L > a0); iskele(m, p(a0), p(a1), alt - tepe, sd)
                if kp: kapi_kemer(m, A, B, kp)
        if m.lod == 0: (KOK / f'ust-{taraf}.json').write_text(json.dumps(ust))      # tarif, duvar üstündeki ustaları buna göre koyar
        with m.part('burc'): burclar(m, taraf)
    return kur
def kapi_kemer(m, A, B, kp):
    """Ana kapı: iki ayak arasında ahşap kalıp, üstünde yarıya kadar örülmüş taş kemer."""
    cer, L, g = yerel(m, A, B); o, en = kp; R = en / 2; z0 = g(o, 2); zs = z0 + 2.9
    with cer:
        for x in (o - R, o + R):                                   # söveler
            for z in range(7): m.box(x - (.34 if x < o else .02), -.09, z0 - .3 + z * .5, x + (.02 if x < o else .34), .9, z0 + .18 + z * .5, 'blok')
        N = 11 if m.lod == 0 else 6; pt = lambda t, q: (o - q * cos(pi * t), zs + q * sin(pi * t) * 1.12)
        for i in range(N):                                         # kemer taşları: ortada iki taş eksik
            if m.lod == 0 and i in (5, 6): continue
            a, b = pt((i + .04) / N, R), pt((i + .96) / N, R); c, d = pt((i + .96) / N, R + .5), pt((i + .04) / N, R + .5); P = [d, c, b, a]
            for y0, y1 in ((-.05, .95), (kalin_ - .95, kalin_ + .05)):
                F = [(x, y0, z) for x, z in P]; K_ = [(x, y1, z) for x, z in P]; m.poly(F[::-1], 'blok'); m.poly(K_, 'blok')
                for j in range(4): k = (j + 1) % 4; m.poly([F[j], F[k], K_[k], K_[j]], 'blok')
        for i in range(4):                                         # kemerin omuzları: basamak basamak örülmüş dolgu
            zz = zs + .42 * i; w = R + .5 - ((R + .5) ** 2 - min(R + .5, .42 * (i + 1) / 1.12) ** 2) ** .5
            for sg in (-1, 1): a, b = sorted((o + sg * (R + .02), o + sg * (R + .5 - w - .28 * (i > 1)))); m.box(a, .1, zz, b, kalin_ - .1, zz + .42, 'tas', alt=True) if b - a > .1 else None
        if m.lod: return
        for yy in (.12, 1.0, 3.2, 4.05):
            A_ = [pt(i / 9, R - .1) for i in range(10)]
            for p, q in zip(A_, A_[1:]): sirik(m, (p[0], yy, p[1]), (q[0], yy, q[1]), .065, n=4)
            sirik(m, (o - R + .05, yy, zs), (o + R - .05, yy, zs), .07, n=5); sirik(m, (o, yy, zs), (o, yy, zs + R * 1.02), .055, n=4)
            for s in (-1, 1): sirik(m, (o + s * (R - .12), yy, z0 - .3), (o + s * (R - .12), yy, zs), .075, n=6); sirik(m, (o, yy, zs), (o + s * R * .68, yy, zs + R * .74), .045, n=4)
        A_ = [pt(i / 9, R - .02) for i in range(10)]
        for p, q in zip(A_, A_[1:]): m.poly([(p[0], .05, p[1]), (p[0], 4.15, p[1]), (q[0], 4.15, q[1]), (q[0], .05, q[1])], 'tahta'); m.poly([(q[0], .05, q[1] - .03), (q[0], 4.15, q[1] - .03), (p[0], 4.15, p[1] - .03), (p[0], .05, p[1] - .03)], 'tahta')
kalin_ = 4.2
def ocak(m):
    """Kireç ocağı: yamaca yaslı taş kuyu; önünde kemerli ateş ağzı, tepesi açık. Ön −Y."""
    hazir(m); n = 16 if m.lod == 0 else 9; r = random.Random(6); P = [(2.75, -.6), (2.6, 1.2), (2.4, 2.7), (2.25, 3.7)]
    m.torna(P, n, 'tas'); m.torna([(2.25, 3.7), (1.45, 3.7)], n, 'tas2'); m.torna([(1.45, 3.7), (1.35, 2.7)], n, 'is'); m.torna([(1.35, 2.72), (0, 3.15)], n, 'kireç')
    m.box(-1.35, -3.1, -.4, -.62, -2.2, 1.9, 'tas2'); m.box(.62, -3.1, -.4, 1.35, -2.2, 1.9, 'tas2'); m.box(-1.45, -3.15, 1.9, 1.45, -2.1, 2.35, 'tas2', alt=True)
    m.poly([(-.62, -2.72, -.1), (.62, -2.72, -.1), (.62, -2.72, 1.9), (-.62, -2.72, 1.9)], 'karanlik'); m.poly([(-.55, -2.78, .02), (.55, -2.78, .02), (.4, -2.76, .55), (-.4, -2.76, .55)], 'kor')
    if m.lod: return
    for i in range(16): a = r.uniform(0, TAU); q = r.uniform(0, 1.25); egik(m, q * cos(a), q * sin(a), 2.85 + .3 * (1 - q), r.uniform(.3, .55), r.uniform(.25, .4), r.uniform(.2, .32), r.choice(['kireç', 'blok', 'kireç']), r, .5)
    for i in range(22): a = r.uniform(.15, pi - .15); q = 2.75 + r.uniform(0, 1.6); egik(m, q * cos(a) * r.choice([1, 1]), q * sin(a), -.1, r.uniform(.3, .6), r.uniform(.25, .4), r.uniform(.2, .4), r.choice(['blok', 'blok2']), r, .4)
def rihtim(m):
    """Geçici tahta rıhtım: 3,4 m en, 18 m boy; kazıklı. Başlangıç (0, 0) kıyıda, −Y'ye (denize) uzanır; döşeme z = 0."""
    hazir(m); r = random.Random(12); L = 18
    for y in [-1.2 - 2.9 * i for i in range(6)]:
        for x in (-1.6, 1.6): sirik(m, (x, y, -4.2), (x + r.uniform(-.05, .05), y, .75 if abs(y) > 9 and x > 0 else .1), .13, n=7 if m.lod == 0 else 4)
        sirik(m, (-1.95, y, -.22), (1.95, y, -.22), .1, n=6 if m.lod == 0 else 3)
    if m.lod: m.box(-1.75, -L, -.12, 1.75, 1.2, 0, 'tahta', alt=True); return
    for x in (-1.2, 0, 1.2): m.box(x - .07, -L, -.14, x + .07, 1, -.06, 'kereste', alt=True)
    y = 1.2
    while y > -L: w = r.uniform(.24, .34); m.box(-1.75 + r.uniform(-.08, .08), y - w, -.06, 1.75 + r.uniform(-.08, .08), y - .015, r.uniform(-.012, .012), 'tahta', alt=True); y -= w
def tas_yigin(m, sd=3, n=150, R=2.6, hh=1.25):
    """Moloz taş öbeği (4–5 m): iri ufaklı kırık taşlar; altta koyu dolgu görünmez kalır."""
    hazir(m); r = random.Random(sd); N = 14 if m.lod == 0 else 7; P0 = [(R * .86 * cos(TAU * i / N), R * .68 * sin(TAU * i / N), -.12) for i in range(N)]; P1 = [(x * .5, y * .5, hh * .5) for x, y, z in P0]
    m.loft([P0, P1], 'blok2'); [m.poly([P1[i], P1[(i + 1) % N], (0, 0, hh * .7)], 'blok2') for i in range(N)]
    for i in range(n if m.lod == 0 else n // 4 if m.lod == 1 else n // 12):
        a = r.uniform(0, TAU); q = r.random() ** .55 * 1.06; s = r.uniform(.17, .40) * (1 if m.lod == 0 else 1.7); z = hh * .78 * max(0, 1 - q ** 1.25) - .05; egik(m, q * R * cos(a), q * R * .8 * sin(a), z, s * r.uniform(1.0, 1.6), s, s * r.uniform(.55, .85), r.choice(['blok', 'blok', 'blok2']), r, .55)
def istif(m):
    """Yontulmuş taş istifi (4 m): üç sıra, aralarında boşluk."""
    hazir(m); r = random.Random(9)
    for k in range(3):
        for i in range(5 - k):
            for j in range(2 if k < 2 else 1):
                if k and r.random() < .15: continue
                w, d = r.uniform(.55, .78), r.uniform(.38, .5)
                with m.at((i + k * .5 - 2) * .84 + r.uniform(-.05, .05), (j - .5) * .6 + r.uniform(-.05, .05) if k < 2 else 0, k * .335, r.uniform(-7, 7)): m.pahli(0, 0, 0, w, d, .33, r.choice(['blok', 'blok', 'blok2']), .03)
    for i in range(4): egik(m, r.uniform(-2.3, 2.3), r.choice([-1, 1]) * r.uniform(.9, 1.3), -.06, r.uniform(.4, .7), .36, .3, 'blok', r, .12)
def sutunlar(m):
    """Yıkılan kiliseden sökülmüş mermer sütun gövdeleri, takoz üstünde; yanında başlık."""
    hazir(m); n = 14 if m.lod == 0 else 8
    for i, (y, a, b, R) in enumerate(((0, -2.2, 2.1, .29), (.72, -1.9, 2.0, .28), (1.45, -2.3, .4, .29), (.36, -1.7, 1.8, .27))):
        z = R + .16 if i < 3 else .16 + .29 + .46
        for x0, x1, q in ((a, a + .14, R * 1.13), (a + .14, b - .14, R), (b - .14, b, R * 1.1)): m.boru([(x0, y, z), (x1, y + (.04 if i % 2 else -.03) * (x1 - a) / 4, z)], q, 'mermer', n, uc=True)
    for x in (-1.5, 1.4): m.box(x - .1, -.5, 0, x + .1, 2.0, .16, 'kereste', alt=True)
g = {'bati': ((HX := Z['KULE']['halil']['c'][0], -62, 30), (HX, 0, 8), 42), 'ust': ((0, -34, 34), (56, -4, 8), 44)}
G = lambda c, y, d=60: {'a': ((c[0] + d * .8, -c[1] - d * .7, y + 26), (c[0], -c[1], y + 5), 42), 'b': ((c[0] - d * .7, -c[1] - d * .6, y + 20), (c[0], -c[1], y + 5), 42)}
b = (60000, 12000, 3000); s = (90000, 9000, 2500); e = (9000, 2500, 900); H = Z['KULE']
uret(__file__, [
    dict(id='halil', ad='Halil Paşa kulesi, örülürken', kur=buyuk('halil', [(3.4, 2), (7.2, 3)], (8, 2.2, 3.4, 6.2), 5), butce=b, gorus=g),
    dict(id='halil-iskele', ad='Halil Paşa kulesinin iskelesi', kur=kule_iskele('halil', [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11]), butce=s, gorus=g),
    dict(id='zaganos', ad='Zağanos Paşa kulesi, örülürken', kur=buyuk('zaganos', [(4, 5), (8, 7)], None, 6), butce=b, gorus=G(H['zaganos']['c'], 57)),
    dict(id='zaganos-iskele', ad='Zağanos Paşa kulesinin iskelesi', kur=kule_iskele('zaganos', range(0, 12), 20), butce=s, gorus=G(H['zaganos']['c'], 57)),
    dict(id='saruca', ad='Saruca Paşa kulesi, örülürken', kur=buyuk('saruca', [(4, 5), (9, 7)], None, 7), butce=b, gorus=G(H['saruca']['c'], 28)),
    dict(id='saruca-iskele', ad='Saruca Paşa kulesinin iskelesi', kur=kule_iskele('saruca', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 22, 23], 50), butce=s, gorus=G(H['saruca']['c'], 28)),
    dict(id='perde-dogu', ad='Kıyı perdesi', kur=hat('dogu', [(0, .12, .8, .5, 3), (1, .66, .96, .5, 5), (2, .1, .34, .5, 7)]), butce=s, gorus={'a': ((120, -110, 30), (60, -50, 4), 44), 'kapi': ((44, -20, 9), (60, -17, 4), 50)}),
    dict(id='perde-kuzey', ad='Kuzey perdesi', kur=hat('kuzey', [(0, .52, .8, .5, 4), (2, .1, .85, .5, 9), (3, .2, .8, .5, 8)]), butce=s, gorus={'a': ((95, 60, 34), (25, 60, 6), 46)}),
    dict(id='perde-bati', ad='Batı perdesi', kur=hat('bati', [(1, .5, .95, .5, 6), (4, .3, .85, .5, 7)]), butce=s, gorus={'a': ((50, 0, 60), (-16, 0, 30), 60)}),
    dict(id='perde-guney', ad='Güney perdesi', kur=hat('guney', [(0, .35, .85, .5, 6), (2, .5, .92, .5, 7)]), butce=s, gorus={'a': ((50, -30, 60), (10, -96, 30), 50)}),
    dict(id='ocak', ad='Kireç ocağı', kur=ocak, butce=e), dict(id='rihtim', ad='Tahta rıhtım', kur=rihtim, butce=e), dict(id='tas-yigin', ad='Taş yığını', kur=tas_yigin, butce=e), dict(id='tas-yigin-b', ad='Taş yığını', kur=lambda m: tas_yigin(m, 8, 90, 1.8, .85), butce=e), dict(id='istif', ad='Yontma taş istifi', kur=istif, butce=e), dict(id='sutunlar', ad='Devşirme sütunlar', kur=sutunlar, butce=e)])
