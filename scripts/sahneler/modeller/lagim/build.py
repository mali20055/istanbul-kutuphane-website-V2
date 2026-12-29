"""Lağım savaşı, Mayıs 1453 (Kaligaria / Eğrikapı). Yer altı tek bir hacim olarak tanımlanır (uzaklık alanı + gürültü), yüzeyi ızgaradan çıkarılır
ve x boyunca parçalara bölünür: kuyu dibi, dirsekli galeri, sur temelinin altındaki oda, çökmüş yan kol, karşı lağım, dinleme hücresi, şehir ucu.
Dayaklar (iki dikme + başlık + kama tahtası) parçaların içindedir. Ölçü: Agricola'nın dehlizlerinden (~1–1,5 m en, ~1,5–1,8 m boy); yürünsün diye 1,9 m.
Plan ölçüsü sahnenin (x doğu, z güney); Blender'a (x, -z, y) olarak yazılır."""
import random, sys, json
from math import cos, sin, pi, atan2, degrees, hypot
from pathlib import Path
import numpy as np
from coklu import uret

# ---- plan
OSM = [(-27, 5), (-17.6, 5), (-15.2, 3.4), (-13.4, 1.2), (-11.6, .5), (-3.4, .5)]        # Osmanlı galerisi
KAR = [(3.2, -.9), (6.2, -1.25), (9.4, -1.35), (13, -1.1), (17, .1), (21.2, 1.2)]          # karşı lağım
YAN = [(-2.7, -2.4), (-2.9, -7.9)]                                                        # çökmüş yan kol
DIN = [(12.4, -1.2), (12.4, 2.6)]                                                         # dinleme hücresine geçit
SEK = [(-10.6, .5)]
ODA = (-4.4, -3.1, 4.05, 3.1)                                                              # temelin altındaki oda
TEMEL = -1.15                                                                             # sur temelinin dış yüzü (x)
WO, WK = .86, .80
PARCA = [-30.2, -23.6, -17, -10.6, -4.55, 4.35, 10.4, 16.6, 24.4]
MER = [round((a + b) / 2, 2) for a, b in zip(PARCA, PARCA[1:])]
MAT = {'duvar': ('kaya', dict(renk='#9E8466', kontrast=.9, doygun=.12, derin=.09)), 'yer': ('toprak', dict(renk='#87725A', kontrast=1., derin=.03)), 'kutuk': ('ahsap', dict(renk='#8C7357')), 'tahta': ('ahsap-gri', dict(renk='#958064')),
       'temel': ('kaya', dict(renk='#B3AB9A', kontrast=.5, doygun=.05, derin=.05)), 'harc': ('moloz-kaba', dict(renk='#A3947C', doygun=.25, kontrast=.4)), 'demir': ('demir', {}), 'komur': ('ahsap', dict(renk='#2A211B')), 'tunc': ('tunc', {}), 'deri': ('siva', dict(renk='#D8C4A0')), 'su': ('duz', dict(renk='#31403C')), 'ip': ('hasir', dict(renk='#A98F63')), 'kesek': ('toprak', dict(renk='#8F7050', kontrast=1.2))}
MAT['su'] = ('karanlik', dict(renk='#262B28', rough=.12))

ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def gurultu(X, Y, Z, f, tohum):                    # değer gürültüsü (üç doğrusal, yumuşatılmış)
    r = np.random.RandomState(tohum); P = r.rand(4096).astype(np.float32)
    x, y, z = X * f + 31.7, Y * f + 17.3, Z * f + 9.1; i, j, k = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64), np.floor(z).astype(np.int64); u, v, w = x - i, y - j, z - k
    u, v, w = [t * t * (3 - 2 * t) for t in (u, v, w)]; h = lambda a, b, c: P[(a * 73 + b * 151 + c * 283 + a * b * 7) & 4095]
    c = 0
    for a in (0, 1):
        for b in (0, 1):
            for d in (0, 1): c = c + h(i + a, j + b, k + d) * (u if a else 1 - u) * (v if b else 1 - v) * (w if d else 1 - w)
    return c * 2 - 1
def hat(X, Z, L):                                  # kırık çizgiye plan uzaklığı
    d = np.full(X.shape, 1e3, np.float32)
    for (ax, az), (bx, bz) in zip(L, L[1:]):
        ux, uz = bx - ax, bz - az; t = np.clip(((X - ax) * ux + (Z - az) * uz) / (ux * ux + uz * uz), 0, 1); d = np.minimum(d, np.hypot(X - ax - t * ux, Z - az - t * uz))
    return d
def kesit(d, H, T, ra=.42, rt=.10):                # plan uzaklığı d (içeride eksi) + yükseklik: üstü yuvarlak, altı köşeli kesit
    r = np.where(T > H * .5, ra, rt); q1, q2 = d + r, np.abs(T - H / 2) - H / 2 + r; return np.minimum(np.maximum(q1, q2), 0) + np.hypot(np.maximum(q1, 0), np.maximum(q2, 0)) - r
def kutu2(X, Z, x0, z0, x1, z1, r=.5): q1, q2 = np.abs(X - (x0 + x1) / 2) - (x1 - x0) / 2 + r, np.abs(Z - (z0 + z1) / 2) - (z1 - z0) / 2 + r; return np.minimum(np.maximum(q1, q2), 0) + np.hypot(np.maximum(q1, 0), np.maximum(q2, 0)) - r
def birles(a, b, k=.22): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
# Toprak yığınları: (x, z, yarıçap, yükseklik)
YIGIN = [(-2.95, -7.6, 1.9, 2.9), (3.75, -2.65, 1.0, 1.0), (3.8, .5, .72, .85), (5.3, -2.2, .7, .35), (-3.7, 2.6, .9, .6), (.6, 2.95, .8, .4), (-28.6, 6.3, 1.0, .75), (-28.5, 3.6, .9, .6), (-25.6, 6.6, .8, .5), (12.6, 4.6, .6, .3), (23.0, 2.5, .8, .5), (-20, 5.95, .7, .3), (-7.2, -.45, .55, .22), (15.8, .85, .6, .25), (1.7, -3.0, .9, .45)]
def alan(X, Z, T):
    a = kesit(hat(X, Z, OSM) - WO, 2.24, T); b = kesit(hat(X, Z, KAR) - WK - .12 * ss(X, 5.6, 4.2), 2.12, T); y = kesit(hat(X, Z, YAN) - .84, 2.2, T); d = kesit(hat(X, Z, DIN) - .72, 2.0, T, .35)
    oda = kesit(kutu2(X, Z, *ODA, .7), 2.86, T, .5)
    f = birles(birles(a, b), birles(y, d)); f = birles(f, oda)
    f = birles(f, kesit(kutu2(X, Z, -29.3, 2.9, -24.7, 7.1, .8), 2.5, T, .55)); f = birles(f, kesit(kutu2(X, Z, 19.9, -.7, 23.7, 3.1, .7), 2.45, T, .5)); f = birles(f, kesit(kutu2(X, Z, 10.7, 2.2, 14.1, 5.1, .6), 2.15, T, .4))
    f = np.maximum(f, np.where((X > TEMEL) & (X < 4.7), T - 2.42 - .6 * ss(X, 4.35, 4.7) * 0, -9))       # temelin altı düz
    for cx, cz in ((-27.2, 4.7), (22, 1.0)): f = np.minimum(f, np.maximum(kutu2(X, Z, cx - .8, cz - .8, cx + .8, cz + .8, .12), 1.2 - T))   # kuyular
    n = .10 * gurultu(X, Z, T, .85, 1) + .055 * gurultu(X, Z, T, 1.9, 2) + .024 * gurultu(X, Z, T, 4.2, 3)
    f = f + n * (.12 + .88 * ss(T, .08, .6)) + .012
    h = np.full(X.shape, -.02, np.float32) + .022 * gurultu(X, Z, T * 0, 1.3, 5) + .012 * gurultu(X, Z, T * 0, 3.4, 6)
    for x, z, r, H in YIGIN: q = np.hypot(X - x, Z - z) / r; h = np.maximum(h, h + H * np.exp(-1.6 * q * q) * (1 + .12 * gurultu(X, Z, T * 0, 2.2, 7)) - .03 * (q > 2))
    return np.maximum(f, h - T)
BEL = {}
def yuzey(lod):
    if lod in BEL: return BEL[lod]
    e = (.115, .23, .4)[lod]; xs = np.arange(-30.4, 24.8, e); zs = np.arange(-9.2, 8, e); ts = np.arange(-.35, 7.2, e); X, Z, T = np.meshgrid(xs, zs, ts, indexing='ij', sparse=False); X, Z, T = [q.astype(np.float32) for q in (X, Z, T)]
    F = alan(X, Z, T); G = np.stack(np.gradient(F, e), -1); S = F < 0
    nx, ny, nz = F.shape; top = np.zeros((nx - 1, ny - 1, nz - 1, 3), np.float32); say = np.zeros((nx - 1, ny - 1, nz - 1), np.float32)
    K = [(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)]; s = lambda o: (slice(o[0], nx - 1 + o[0]), slice(o[1], ny - 1 + o[1]), slice(o[2], nz - 1 + o[2]))
    for o in K:
        for ax in range(3):
            if o[ax]: continue
            p = list(o); p[ax] = 1; A, B = F[s(o)], F[s(p)]; m = (A < 0) != (B < 0); t = np.where(m, A / np.where(m, A - B, 1), 0)
            for q in range(3): top[..., q] += np.where(m, o[q] + (t if q == ax else 0), 0)
            say += m
    ok = say > 0; ij = np.argwhere(ok); no = np.full(ok.shape, -1, np.int64); no[ok] = np.arange(len(ij)); V = (ij + top[ok] / say[ok][:, None]) * e + [xs[0], zs[0], ts[0]]
    c = np.clip(np.round((V - [xs[0], zs[0], ts[0]]) / e).astype(int), 0, [nx - 1, ny - 1, nz - 1]); N = -G[c[:, 0], c[:, 1], c[:, 2]]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    Q = []
    for ax in range(3):
        a, b = [(1, 2), (2, 0), (0, 1)][ax]; sl = [slice(1, -1)] * 3; sl[ax] = slice(0, -1); s2 = list(sl); s2[ax] = slice(1, None)
        A, B = S[tuple(sl)], S[tuple(s2)]; I = np.argwhere(A != B); off = np.array([1, 1, 1]); off[ax] = 0; I = I + off; yon = S[tuple(I.T)]
        def h(da, db): J = I.copy(); J[:, a] += da; J[:, b] += db; return no[tuple(J.T)]
        q = np.stack([h(-1, -1), h(0, -1), h(0, 0), h(-1, 0)], 1); q[~yon] = q[~yon][:, ::-1]; Q.append(q)          # hava tarafına bakar
    Q = np.concatenate(Q); Q = Q[(Q >= 0).all(1)]; BEL[lod] = (V, N, Q); return BEL[lod]
def toprak(m, k):
    V, N, Q = yuzey(m.lod); C = V[Q].mean(1); s = (C[:, 0] >= PARCA[k]) & (C[:, 0] < PARCA[k + 1]); Q, C = Q[s], C[s]; mx = MER[k]
    kat = V[:, 2] * 2.6 + .5 * gurultu(V[:, 0], V[:, 1], V[:, 2], .5, 11) * 2.2; t = .5 + .5 * np.sin(kat * 2.1) ; t2 = gurultu(V[:, 0], V[:, 1], V[:, 2], 1.3, 12) * .5 + .5; dip = ss(V[:, 2], .02, .7)
    R = np.stack([.80 + .20 * t * t2, .72 + .24 * t * t2, .62 + .28 * t * t2], 1) * (.74 + .26 * dip)[:, None]
    # yüzün baktığı ana eksen: gürültüsüz alandan (doku dikişi dağılmasın)
    d = .05; f0 = lambda x, z, y: alan_duz(x, z, y); c = C.astype(np.float32); g = np.stack([f0(c[:, 0] + d, c[:, 1], c[:, 2]) - f0(c[:, 0] - d, c[:, 1], c[:, 2]), f0(c[:, 0], c[:, 1] + d, c[:, 2]) - f0(c[:, 0], c[:, 1] - d, c[:, 2]), f0(c[:, 0], c[:, 1], c[:, 2] + d) - f0(c[:, 0], c[:, 1], c[:, 2] - d)], 1)
    ax = np.argmax(np.abs(g) * [1, 1, 1.05], 1)
    for q, a, cc in zip(Q, ax, C):
        P = [V[i] for i in q]; pn = N[q].mean(0); yer = pn[2] > .72 and cc[2] < 1.2
        uv = [(p[0], -p[1]) for p in P] if a == 2 else [(p[1], p[2]) for p in P] if a == 0 else [(p[0], p[2]) for p in P]
        m.kart([(p[0] - mx, -p[1], p[2]) for p in P], 'yer' if yer else 'duvar', uv, [(n[0], -n[1], n[2]) for n in N[q]], [tuple(R[i]) for i in q])
def alan_duz(X, Z, T):
    a = kesit(np.minimum(hat(X, Z, OSM) - WO, hat(X, Z, KAR) - WK), 2.2, T); o = kesit(kutu2(X, Z, *ODA, .5), 2.6, T); b = kesit(np.minimum(hat(X, Z, YAN) - .84, hat(X, Z, DIN) - .72), 2.1, T); k = np.minimum(kutu2(X, Z, -29.3, 2.9, -24.7, 7.1), np.minimum(kutu2(X, Z, 19.9, -.7, 23.7, 3.1), kutu2(X, Z, 10.7, 2.2, 14.1, 5.1))); s = np.minimum(kutu2(X, Z, -28, 3.9, -26.4, 5.5), kutu2(X, Z, 21.2, .2, 22.8, 1.8))
    return np.minimum(np.minimum(np.minimum(a, b), np.minimum(o, kesit(k, 2.4, T))), np.maximum(s, 1.2 - T))

# ---- ahşap ve taş (sahne ölçüsü: x, z, y → Blender)
def kutuk(m, a, b, r, mat='kutuk', n=9, tohum=0):  # yontulmamış kütük: hafif eğri, ucu kesik
    R = random.Random(tohum); n = n if m.lod == 0 else 5; k = 4 if m.lod == 0 else 1; P = []; t0 = R.uniform(.74, 1.0)
    for i in range(k + 1): t = i / k; e = r * .28 * sin(pi * t); P.append((a[0] + (b[0] - a[0]) * t + e * R.uniform(-1, 1), -(a[1] + (b[1] - a[1]) * t + e * R.uniform(-1, 1)), a[2] + (b[2] - a[2]) * t))
    from mathutils import Vector
    H = []; dd = (Vector(P[-1]) - Vector(P[0])).normalized(); u = dd.orthogonal().normalized(); v = dd.cross(u); rs = [r * R.uniform(.94, 1.08) for _ in range(k + 1)]; dal = [1 + R.uniform(-.09, .09) for _ in range(n)]
    for p, q in zip(P, rs): H.append([tuple(Vector(p) + (u * cos(2 * pi * j / n) + v * sin(2 * pi * j / n)) * q * dal[j]) for j in range(n)])
    boy = (Vector(P[-1]) - Vector(P[0])).length; o = R.uniform(0, 2)
    for i in range(k):
        for j in range(n):
            l = (j + 1) % n; c = 2 * pi * r / n; m.poly([H[i][j], H[i][l], H[i + 1][l], H[i + 1][j]], mat, [(j * c + o, boy * i / k + o), ((j + 1) * c + o, boy * i / k + o), ((j + 1) * c + o, boy * (i + 1) / k + o), (j * c + o, boy * (i + 1) / k + o)], t0)
    m.fill(H[-1], mat); m.fill(H[0][::-1], mat)
def tahta(m, a, b, en, kal=.035, mat='tahta', ton=1., dik=False, yan=(0, 0)):   # a'dan b'ye tahta (merkez çizgisi); dik: yüzü yana bakar
    from mathutils import Vector
    A, B = Vector((a[0], -a[1], a[2])), Vector((b[0], -b[1], b[2])); d = (B - A).normalized(); u = Vector((0, 0, 1)); s = d.cross(u).normalized(); w = s.cross(d); W, T = (w, s) if dik else (s, w)
    K = [(p + W * en / 2 * i + T * kal / 2 * j) for p in (A, B) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; L = (B - A).length; o = (a[0] * 1.7 + a[1] * 2.3) % 2
    f = lambda i, q: m.poly([K[z] for z in i], mat, q, ton) if dik else m.poly([K[z] for z in i][::-1], mat, q[::-1], ton)
    e = kal
    f((0, 1, 5, 4), [(o, o), (o + en, o), (o + en, o + L), (o, o + L)]); f((2, 3, 7, 6), [(o, o), (o + en, o), (o + en, o + L), (o, o + L)]); f((1, 2, 6, 5), [(o, o), (o + e, o), (o + e, o + L), (o, o + L)]); f((3, 0, 4, 7), [(o, o), (o + e, o), (o + e, o + L), (o, o + L)]); f((0, 3, 2, 1), [(o, o), (o, o + e), (o + en, o + e), (o + en, o)]); f((4, 5, 6, 7), [(o, o), (o, o + e), (o + en, o + e), (o + en, o)])
def yolda(L, s):
    for (ax, az), (bx, bz) in zip(L, L[1:]):
        d = hypot(bx - ax, bz - az)
        if s <= d: t = s / d; return ax + (bx - ax) * t, az + (bz - az) * t, (bx - ax) / d, (bz - az) / d
        s -= d
    return bx, bz, (bx - ax) / d, (bz - az) / d
def dayaklar(L, w, H, s0, s1, ara, tohum):         # bir galeri boyunca dayak takımları: [(x, z, yön), ...]
    n = round((s1 - s0) / ara); return [(*yolda(L, s0 + (s1 - s0) * i / n), w, H, tohum * 100 + i) for i in range(n + 1)]
boyu = lambda L: sum(hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(L, L[1:]))
DAYAK = [dayaklar(OSM, WO, 1.95, 2.6, boyu(OSM) - 1.1, 1.42, 1), dayaklar(KAR, WK, 1.88, 2.7, boyu(KAR) - 1.5, 1.5, 2), dayaklar(YAN, .84, 1.95, 1.0, 3.4, 1.2, 3), dayaklar(DIN, .72, 1.84, 1.35, 2.5, 1.2, 4)]
def takim(m, D, k):
    for i, (x, z, ux, uz, w, H, t) in enumerate(D):
        nx, nz = -uz, ux; R = random.Random(t); ic = PARCA[k] <= x < PARCA[k + 1]; mx = MER[k]
        P = lambda a, b, y, X=x, Z=z, U=(ux, uz), N=(nx, nz): (X - mx + U[0] * a + N[0] * b, Z + U[1] * a + N[1] * b, y)
        if ic:
            for s in (-1, 1): kutuk(m, P(R.uniform(-.05, .05), s * (w - .04), -.08), P(R.uniform(-.04, .04), s * (w - .07 - R.uniform(0, .05)), H - .02), R.uniform(.075, .095), tohum=t * 7 + s)
            kutuk(m, P(R.uniform(-.03, .03), -w - .16, H + .075 + R.uniform(-.02, .02)), P(R.uniform(-.03, .03), w + .16, H + .075 + R.uniform(-.02, .02)), R.uniform(.09, .108), tohum=t * 7 + 3)
        if ic and i + 1 < len(D):
            q = D[i + 1]; N2 = (-q[3], q[2]); n = 6; W2 = 2 * w + .1; e = W2 / n
            Pq = lambda a, b, y: (q[0] - mx + q[2] * a + N2[0] * b, q[1] + q[3] * a + N2[1] * b, y)
            for j in range(n):
                if R.random() < .10: continue
                b = -W2 / 2 + (j + .5) * e; tahta(m, P(-.16, b, H + .195 + R.uniform(-.008, .012) + .012 * (j % 2)), Pq(.10, b + R.uniform(-.03, .03), H + .20 + R.uniform(-.008, .012) + .012 * (j % 2)), e * R.uniform(.86, .99), .032, ton=R.uniform(.62, 1))
            for s in (-1, 1):                      # yan kama tahtaları
                for y in sorted(R.sample([.35, .66, .97, 1.28, 1.6], R.choice([1, 2, 2, 3]))):
                    if m.lod < 2: tahta(m, P(-.1, s * (w - .06), y + R.uniform(-.03, .03)), Pq(.1, s * (w - .06), y + R.uniform(-.05, .05)), R.uniform(.17, .25), .032, ton=R.uniform(.55, .95), dik=True)
def kesek(m, x, z, y, r, t, mat='kesek'):          # toprak keseği / taş
    R = random.Random(t); g = (1 + 5 ** .5) / 2; V = [(-1, g, 0), (1, g, 0), (-1, -g, 0), (1, -g, 0), (0, -1, g), (0, 1, g), (0, -1, -g), (0, 1, -g), (g, 0, -1), (g, 0, 1), (-g, 0, -1), (-g, 0, 1)]
    F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    s = [R.uniform(.75, 1.25) for _ in range(3)]; V = [tuple(c * r / 1.9 * R.uniform(.75, 1.2) * s[i] for i, c in enumerate(v)) for v in V]; tn = R.uniform(.6, 1)
    with m.at(x, -z, y, R.uniform(0, 360)):
        for f in F: m.poly([V[i] for i in f], mat, None, tn)
def yer_y(x, z):
    X, Z = np.full((1, 60), x, np.float32), np.full((1, 60), z, np.float32); T = np.linspace(0, 2.6, 60, dtype=np.float32)[None]; f = alan(X, Z, T)[0]; i = np.argmax(f < 0); return float(T[0, i]) if f[i] < 0 else None
def keseklar(m, k):
    if m.lod: return
    R = random.Random(50 + k); n = 0
    for x, z, r, H in YIGIN:
        if not PARCA[k] <= x < PARCA[k + 1]: continue
        for _ in range(int((60 if 3 < x < 4.2 else 26) * r)):
            a, q = R.uniform(0, 2 * pi), r * R.uniform(.25, 1.25); px, pz = x + cos(a) * q, z + sin(a) * q; y = yer_y(px, pz)
            if y is not None and y < 2: e = R.choice([.05, .06, .07, .09, .12, .16] + ([.2, .27] if 3 < x < 4.2 else [])); kesek(m, px - MER[k], pz, y + e * .2, e, R.random(), 'harc' if TEMEL < x < 6 and R.random() < .35 else 'kesek')
    for L, w in ((OSM, WO), (KAR, WK)):
        B = boyu(L)
        for i in range(int(B * 3)):
            x, z, ux, uz = yolda(L, R.uniform(0, B)); s = R.choice((-1, 1)) * (w - R.uniform(.02, .2)); px, pz = x - uz * s, z + ux * s
            if PARCA[k] <= px < PARCA[k + 1]:
                y = yer_y(px, pz)
                if y is not None and y < .4: e = R.uniform(.025, .08); kesek(m, px - MER[k], pz, y + e * .2, e, R.random())
def oda(m, mx):
    R = random.Random(9); z0, z1 = -3.45, 3.45; X = TEMEL
    # sur temelinin alt yüzü: iri devşirme bloklar, araları harç
    z = z0
    m.poly([(TEMEL - mx, -z1, 2.40), (4.6 - mx, -z1, 2.40), (4.6 - mx, -z0, 2.40), (TEMEL - mx, -z0, 2.40)][::-1], 'harc', None, .7)
    while X < 4.5:
        w = R.uniform(.42, .78); z = z0 - R.uniform(0, .5)
        while z < z1:
            L = R.uniform(.45, 1.05); dz = R.uniform(-.02, .085); t = R.uniform(.5, 1)
            if R.random() > .07: a, b = max(z, z0), min(z + L, z1); (b - a > .1) and tas_blok(m, X - mx + .012, a + .012, min(X + w, 4.62) - mx - .012, b - .012, 2.30 + dz, 2.80, t)
            z += L
        X += w
    m.box(TEMEL - .04 - mx, -z1, 2.72, TEMEL + .3 - mx, -z0, 2.95, 'harc')
    # dikme sıraları: başlık kütüğü z boyunca
    S = 2.0
    for x, ust in ((-2.85, 2.52), (-.55, 2.28), (1.25, 2.28), (3.0, 2.28)):
        by = ust - .125
        kutuk(m, (x - mx, -2.98, by), (x - mx, 2.98, by + .01), .125, n=10, tohum=int(x * 100) + 900)
        for zz in ((-2.55, -1.62, 2.08 if x == -.55 else 1.72, 2.68) if x != -2.85 else (-1.75, 1.72, 2.6)):
            if (x, zz) in YANAN: continue
            kutuk(m, (x - mx + R.uniform(-.05, .05), zz + R.uniform(-.05, .05), -.08), (x - mx + R.uniform(-.03, .03), zz, by - .10), R.uniform(.09, .115), n=10, tohum=int(x * 77 + zz * 13) + 700)
            tahta(m, (x - mx - .22, zz, by - .115), (x - mx + .22, zz, by - .115), .24, .05, 'kutuk')                 # başlık takozu
    for zz in (-2.4, -1.3, -.25, .9, 1.9, 2.75): tahta(m, (TEMEL + .05 - mx, zz, 2.58), (-4.7 - mx, zz + .05, 2.60), .26, .04, ton=R.uniform(.6, 1))
    for zz, e in ((-1.8, .2), (-.75, .24), (.3, .22), (1.4, .26), (2.35, .2)): tahta(m, (TEMEL + .05 - mx, zz, 2.625), (-4.6 - mx, zz, 2.63), e, .035, ton=R.uniform(.55, .9))
def tas_blok(m, x0, z0, x1, z1, y0, y1, t):
    R = random.Random(t); A = [(x0, -z1), (x1, -z1), (x1, -z0), (x0, -z0)]; J = [(1, 1), (-1, 1), (-1, -1), (1, -1)]
    A = [(q[0] + J[i][0] * R.uniform(0, .05), q[1] + J[i][1] * R.uniform(0, .05)) for i, q in enumerate(A)]; B = [(q[0] + J[i][0] * R.uniform(.03, .08), q[1] + J[i][1] * R.uniform(.03, .08)) for i, q in enumerate(A)]; H = [y0 + R.uniform(-.018, .018) for _ in A]; o = t * 9
    c = (sum(q[0] for q in B) / 4, sum(q[1] for q in B) / 4, y0 - R.uniform(0, .03))
    for i in range(4):
        j = (i + 1) % 4; K = [(*B[j], H[j]), (*B[i], H[i]), c]; m.poly(K, 'temel', [(q[0] + o, q[1]) for q in K], t)
        K = [(*A[j], H[j] + .05), (*A[i], H[i] + .05), (*B[i], H[i]), (*B[j], H[j])]; m.poly(K, 'temel', [(q[0] + o, q[1] + q[2]) for q in K], t * .9); m.poly([(*A[i], H[i] + .05), (*A[j], H[j] + .05), (*A[j], y1), (*A[i], y1)], 'temel', None, t * .85)
YANAN = [(1.25, 1.72), (3.0, 1.72), (3.0, -1.62)]           # yanan dikmeler ayrı model (alevli, olay betiği devirir)
def enkaz(m, mx):                                   # çökmüş yan kol: kırık kütükler
    R = random.Random(31)
    for a, b, r in (((-3.6, -5.6, .1), (-2.2, -6.6, 1.25), .09), ((-2.1, -5.5, .05), (-3.0, -6.9, 1.7), .085), ((-3.7, -6.2, 1.1), (-2.1, -6.3, .75), .1), ((-2.4, -5.1, .06), (-3.3, -5.9, .16), .08), ((-2.0, -6.5, .9), (-2.3, -6.0, 2.1), .08)): kutuk(m, (a[0] - mx, a[1], a[2]), (b[0] - mx, b[1], b[2]), r, 'komur', tohum=int(a[0] * 99))
    for a, b in (((-3.4, -5.2, .35), (-2.4, -6.4, .95)), ((-2.6, -5.0, .1), (-2.1, -6.1, .5)), ((-3.6, -5.9, 1.5), (-2.6, -6.5, 1.3))): tahta(m, (a[0] - mx, a[1], a[2]), (b[0] - mx, b[1], b[2]), .2, .035, 'komur')
def merdiven(m, x, z, uz, mx):                      # kuyudan inen merdiven
    for s in (-.21, .21): kutuk(m, (x - mx + s, z + .45, 0), (x - mx + s, z - .1, 7.0), .035, 'tahta', 6, int(x * 9 + s * 50))
    for i in range(20): y = .32 + i * .33; t = y / 7; kutuk(m, (x - mx - .24, z + .45 - .55 * t, y), (x - mx + .24, z + .45 - .55 * t, y), .02, 'tahta', 5, i)
def kuyu_kasasi(m, cx, cz, mx, r=.84):              # kuyu ağzının ahşap kasası
    for y in (2.5, 3.6, 4.7, 5.8, 6.8):
        for a, b in (((-r, -r), (r, -r)), ((r, -r), (r, r)), ((r, r), (-r, r)), ((-r, r), (-r, -r))): kutuk(m, (cx + a[0] - mx, cz + a[1], y), (cx + b[0] - mx, cz + b[1], y), .06, 'kutuk', 7, int(y * 10))
def oda_dayak(m, mx, x0, z0, x1, z1, xs, H):        # kuyu diplerindeki oda: iki dikme sırası
    for i, x in enumerate(xs):
        kutuk(m, (x - mx, z0 + .1, H - .1), (x - mx, z1 - .1, H - .1), .1, tohum=i + 300)
        for z in (z0 + .3, z1 - .3): kutuk(m, (x - mx, z, -.08), (x - mx, z, H - .18), .09, tohum=i * 3 + int(z * 7) + 300)
def parca(k):
    def kur(m):
        m.over = MAT; mx = MER[k]; toprak(m, k)
        for D in DAYAK: takim(m, D, k)
        keseklar(m, k)
        if k == 0: merdiven(m, -27.75, 4.65, 0, mx); kuyu_kasasi(m, -27.2, 4.7, mx); oda_dayak(m, mx, -29.3, 2.9, -24.7, 7.1, (-28.6, -25.6), 2.36)
        if k == 4: oda(m, mx); enkaz(m, mx)
        if k == 6: oda_dayak(m, mx, 10.7, 2.2, 14.1, 5.1, (11.1, 13.7), 2.02)
        if k == 7: merdiven(m, 22.3, 1.0, 0, mx); kuyu_kasasi(m, 22, 1.0, mx); oda_dayak(m, mx, 19.9, -.7, 23.7, 3.1, (20.7, 23.1), 2.3)
    return kur

# ---- küçük eşya
def kandil(m):                                      # madenci kandili: dikmeye çakılı demir kanca, açık çanak; alev (0,0,0), dikme -Y yönünde .2 m
    m.over = MAT; m.lod = 0; m.boru([(0, .20, .30), (0, .16, .34), (0, .02, .30), (0, 0, .22)], .007, 'demir', n=5)
    for s in (-1, 1): m.boru([(s * .055, 0, -.035), (0, 0, .23)], .004, 'demir', n=4)
    m.torna([(.0, -.075), (.035, -.07), (.06, -.045), (.066, -.02), (.06, -.022), (.03, -.05), (0, -.055)], 12, 'demir'); m.boru([(.0, -.05, -.04), (0, -.052, -.012)], .006, 'komur', n=4)
def lehen(m):                                       # geniş bakır leğen, içi su: titreşim suyun yüzünde görülür
    m.over = MAT; m.lod = 0; m.torna([(.0, .0), (.17, .0), (.29, .09), (.34, .19), (.365, .20), (.365, .212), (.335, .205), (.31, .16)], 28, 'tunc'); m.torna([(.312, .165), (0, .165)], 28, 'su')
def davul(m):                                       # yere yatırılmış davul, derisinin üstünde bezelye taneleri
    m.over = MAT; m.lod = 0; m.torna([(.0, .0), (.27, .0), (.285, .02), (.285, .30), (.27, .32)], 24, 'kutuk'); m.torna([(.27, .32), (.24, .328), (0, .322)], 24, 'deri'); m.halka_silme(.285, .255, [(0, 0), (.015, 0), (.015, .035), (0, .035)], 'tahta', 24); m.halka_silme(.285, .03, [(0, 0), (.015, 0), (.015, .035), (0, .035)], 'tahta', 24)
    for i in range(12): a = i * 30; m.boru([(.292 * cos(a * pi / 180), .292 * sin(a * pi / 180), .28), (.292 * cos((a + 15) * pi / 180), .292 * sin((a + 15) * pi / 180), .05), (.292 * cos((a + 30) * pi / 180), .292 * sin((a + 30) * pi / 180), .28)], .004, 'ip', n=3)
    R = random.Random(2)
    for i in range(16): a, r = R.uniform(0, 6.28), .19 * R.random() ** .5; m.torna([(0, .322), (.007, .327), (.009, .334), (.005, .341), (0, .343)], 6, 'tahta') if i == 0 else None; kesek(m, r * cos(a), r * sin(a), .334, .014, i, 'kesek')
def yanan(m):                                       # odadaki yanan dikme: altı kömürleşmiş, dibinde çalı demeti
    m.over = MAT; m.lod = 0; kutuk(m, (0, 0, -.06), (.02, 0, .95), .112, 'komur', 10, 5); kutuk(m, (.02, 0, .93), (0, 0, 2.06), .098, 'kutuk', 10, 6); tahta(m, (-.22, 0, 2.04), (.22, 0, 2.04), .24, .05, 'komur')
def cali(m):                                        # tutuşturulan çalı ve odun yığını
    m.over = MAT; m.lod = 0; R = random.Random(8)
    for i in range(34 if m.lod == 0 else 8): a = R.uniform(0, 6.28); r = R.uniform(.12, .42); h = R.uniform(.18, .62); kutuk(m, (r * cos(a), r * sin(a), .01), (r * .25 * cos(a + R.uniform(-1, 1)), r * .25 * sin(a), h), R.uniform(.012, .03), 'komur' if i % 3 else 'tahta', 5, i)
    for i in range(7): a = R.uniform(0, 6.28); kutuk(m, (.45 * cos(a), .45 * sin(a), .04), (-.35 * cos(a), -.35 * sin(a), .10 + i * .03), .035, 'komur', 6, i + 60)
def ip_sepet(m):                                    # kuyuya sarkan ip ve toprak sepeti
    m.over = MAT; m.lod = 0; m.boru([(0, 0, .62), (0, 0, 7.4)], .014, 'ip', n=5); [m.boru([(.21 * cos(a), .21 * sin(a), .30), (0, 0, .66)], .009, 'ip', n=4) for a in (0, 1.57, 3.14, 4.71)]
    m.torna([(0, 0), (.16, 0), (.2, .1), (.225, .30), (.24, .31), (.215, .315), (.205, .27)], 16, 'ip'); m.torna([(.21, .28), (.12, .36), (0, .40)], 10, 'kesek')
def alet(m):                                        # yere bırakılmış kazma ve kürek
    m.over = MAT; m.lod = 0; kutuk(m, (-.45, 0, .03), (.42, .10, .035), .017, 'kutuk', 6, 1); m.boru([(.30, -.24, .02), (.40, -.08, .045), (.43, .10, .05), (.41, .28, .045), (.33, .42, .02)], [.006, .017, .022, .017, .006], 'demir', n=6)
    kutuk(m, (-.35, .5, .025), (.62, .34, .05), .016, 'kutuk', 6, 2); m.poly([(-.35, -.62, .02), (-.62, -.70, .012), (-.68, -.55, .015), (-.60, -.40, .012), (-.35, -.40, .02)], 'demir'); m.poly([(-.35, -.62, .02), (-.62, -.70, .012), (-.68, -.55, .015), (-.60, -.40, .012), (-.35, -.40, .02)][::-1], 'demir')
def sepet(m):                                       # elde taşınan toprak sepeti (iki kulplu)
    m.over = MAT; m.lod = 0; m.torna([(0, 0), (.13, 0), (.165, .08), (.19, .20), (.205, .205), (.20, .22), (.182, .215), (.17, .17)], 16, 'ip'); m.torna([(.178, .19), (.13, .245), (.06, .275), (0, .28)], 9, 'kesek')
    for s in (-1, 1): m.boru([(s * .19, -.05, .20), (s * .20, -.035, .285), (s * .20, .035, .285), (s * .19, .05, .20)], .010, 'ip', n=5)
    for y in (.05, .11, .17): m.halka_silme(.147 + y * .22, y, [(0, 0), (.007, .006), (0, .014)], 'ip', 16)
def torba(m):                                       # neft kabı: ağzı bezli çömlek (savunucuların attığı)
    m.over = MAT; m.lod = 0; m.torna([(0, 0), (.06, 0), (.11, .07), (.115, .13), (.07, .2), (.045, .215), (.05, .24), (.0, .245)], 14, 'yer')
def kabuk(m):                                      # toprağın kendisi: göğün ışığı galerilere dışarıdan sızmasın (yalnız kuyu ağızları açık); içeriden görünmez
    m.over = MAT; X = [-32, -28.1, -26.3, 21.1, 22.9, 27]; Z = [-12, .1, 1.9, 3.8, 5.6, 10]; m.box(-32, -10, -1.4, 27, 12, 6.95, 'karanlik', alt=True, ust=False)
    for i in range(5):
        for j in range(5):
            K = [(X[i], -Z[j + 1], 6.95), (X[i + 1], -Z[j + 1], 6.95), (X[i + 1], -Z[j], 6.95), (X[i], -Z[j], 6.95)]
            if (i, j) not in ((1, 3), (3, 1)): m.poly(K, 'karanlik'); m.poly([(*q[:2], 6.92) for q in K[::-1]], 'karanlik')      # iç yüz biraz içeride: üst üste gelen yüz atılıyor
    k = [(-31.9, -9.9), (26.9, -9.9), (26.9, 11.9), (-31.9, 11.9)]; m.poly([(*q, -1.36) for q in k], 'karanlik')      # iç yüz: parça eklerindeki kıl aralığından gök değil karanlık görünsün
    for i in range(4): j = (i + 1) % 4; m.poly([(*k[j], -1.36), (*k[i], -1.36), (*k[i], 6.92), (*k[j], 6.92)], 'karanlik')
if __name__ == '__main__':
    (Path(__file__).parent / 'yerlesim.json').write_text(json.dumps(dict(merkez=MER, dayak=[[list(map(float, q[:6])) for q in D] for D in DAYAK], yanan=YANAN, osm=OSM, kar=KAR, yan=YAN)))
    G = {0: ((3, 3.5, 1.5), (-1, -5.2, 1.8), 75), 3: ((-2.9, -.55, 1.6), (3.5, -.4, 1.3), 70), 4: ((-3.9, -.9, 1.6), (3.8, .7, 1.3), 75)}
    uret(__file__, [dict(id=f'p{k}', ad=f'Lağım, parça {k}', kur=parca(k), butce=(60000, 20000, 8000), yumusak_aci=50, **({'gorus': {'ic': G[k]}} if k in G else {'gorus': {'ic': ((-2.6, 1 if k > 3 else -4.6, 1.6), (3, 0, 1.2), 75)}})) for k in range(8)] + [
        dict(id='kandil', ad='Madenci kandili', kur=kandil, butce=(900, 900, 900)), dict(id='lehen', ad='Su leğeni', kur=lehen, butce=(900, 900, 900)), dict(id='davul', ad='Dinleme davulu', kur=davul, butce=(3000, 3000, 3000)),
        dict(id='yanan', ad='Yanan dikme', kur=yanan, butce=(900, 900, 900)), dict(id='cali', ad='Tutuşan çalı', kur=cali, butce=(4000, 2000, 2000)), dict(id='ip-sepet', ad='İp ve sepet', kur=ip_sepet, butce=(1200, 1200, 1200)), dict(id='kabuk', ad='Toprak kabuğu', kur=kabuk, butce=(200, 200, 200)), dict(id='sepet', ad='Toprak sepeti', kur=sepet, butce=(900, 900, 900)), dict(id='alet', ad='Kazma ve kürek', kur=alet, butce=(600, 600, 600)), dict(id='comlek', ad='Neft çömleği', kur=torba, butce=(400, 400, 400))])
