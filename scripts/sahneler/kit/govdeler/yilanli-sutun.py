"""Yılanlı Sütun (Plataia tripodunun tunç ayağı, MÖ 478): ortak gövde.
Orijin: sütun ekseni, kaidenin alt yüzü. Oran fotoğraftan: gövde Ø ~0,70 m altta, ~0,52 üstte (boy/çap ≈ 10-11; Delfi kopyası, Freshfield çizimi, bugünkü gövde).
kur(m, hal): '330' ve '1453' üç başlı tam hâl; '1890' başsız (1700 sonrası), kırık üst uç, yeşil pas. kaide=False: yalnız tunç (z=0'dan).
"""
from ist3d import *
TUR, H_SARMAL, H_KAIDE = 29 / 3, 6.75, .95
# Sarmal aralığı / gövde çapı, dipten yukarı (bugünkü gövdenin iki fotoğrafından ölçüldü): dipte sık ve yatık, üstte açık ve dik. Toplam 29 sarmal korunur.
ARALIK = ((0, .09), (.095, .16), (.24, .30), (.385, .42), (.80, .60), (1, .62))
def _aralik(t):
    for (a, p), (b, q) in zip(ARALIK, ARALIK[1:]):
        if t <= b: return p + (q - p) * (t - a) / (b - a)
    return ARALIK[-1][1]
_X = [i / 400 for i in range(401)]; _F = [0.]
for _t in _X[1:]: _F.append(_F[-1] + 1 / (_aralik(_t - .00125) * (.706 - .162 * _t)))
def _boy(f):
    """Sarılan turun f payı hangi yükseklik payında (0..1)."""
    f *= _F[-1]; i = min(range(1, 401), key=lambda k: (_F[k] < f, k)); return _X[i - 1] + (f - _F[i - 1]) / (_F[i] - _F[i - 1]) / 400

def _boru_ark(m, C, R, mat, n, tam, ref):
    """C: nokta listesi, R: yarıçap listesi, ref: her noktada dışa bakan yön; tam=False: yalnız dıştaki ~220 derece."""
    H = []; s = 0; S = []
    for i, p in enumerate(C):
        t = (C[min(i + 1, len(C) - 1)] - C[max(i - 1, 0)]).normalized(); e = ref[i]; e = (e - t * e.dot(t)).normalized(); b = t.cross(e)
        A = [TAU * k / n for k in range(n + 1)] if tam else [radians(-112 + 224 * k / n) for k in range(n + 1)]
        H.append([p + (e * cos(a) + b * sin(a)) * R[i] for a in A]); S.append(s); s += (C[min(i + 1, len(C) - 1)] - p).length
    w = TAU * max(R) / n
    for i in range(len(C) - 1):
        for k in range(n): m.poly([H[i][k], H[i][k + 1], H[i + 1][k + 1], H[i + 1][k]], mat, [(k * w, S[i]), (k * w + w, S[i]), (k * w + w, S[i + 1]), (k * w, S[i + 1])])
    return H

def sarmal(m, z0, mat, t1=1., n_tur=16, TUR=TUR, inc=1., esit=False):
    """Üç yılanın burulan gövdesi. t1: kaçta kaçına kadar (kırık hâl)."""
    k = {0: n_tur, 1: 6 if esit else 9, 2: 0}[m.lod]
    if not k:
        m.torna([(.33 * inc, z0), (.25 * inc, z0 + H_SARMAL * t1)], 5, mat, en_az=5, ust=True); return []
    N = int(TUR * k * t1); uclar = []
    if not esit and m.lod == 1: m.torna([(.265 * inc, z0), (.22 * inc, z0 + H_SARMAL * .4), (.165 * inc, z0 + H_SARMAL)], 8, mat)      # üç yüzlü borular arasından gök görünmesin
    for j in range(3):
        C, R, E = [], [], []
        for i in range(N + 1):
            t = i / N * t1; a = TAU * (TUR * t + j / 3)
            if esit: rb = (.158 - .036 * t) * inc; rh = (.195 - .045 * t) * inc
            else:                                                              # boru kalınlığı aralığı izler: komşu sarmallar birbirine değer, dış çap değişmez
                t = _boy(i / N); D_ = (.706 - .162 * t) * inc; s_ = H_SARMAL * _F[-1] / 400 / (TUR * 3) * _aralik(t) * (.706 - .162 * t); rb = min(.232 * D_, (.60 if m.lod == 0 else .74) * s_ * cos(atan2(3 * s_, TAU * .28 * D_))); rh = D_ / 2 - rb
            e = Vector((cos(a), sin(a), 0)); C.append(e * rh + Vector((0, 0, z0 + .02 + H_SARMAL * t))); R.append(rb); E.append(e)
        n = 8 if m.lod == 0 else 3
        if t1 == 1.: _boru_ark(m, C, R, mat, n, False, E)
        else:      # kırık uç: son yarım tur tam boru, kesiği kapalı; boylar biraz farklı kırılmış
            q = N - k // 2 - 1; v = N + 1 - (j * k // 6 if m.lod == 0 else 0); _boru_ark(m, C[:q + 1], R[:q + 1], mat, n, False, E[:q + 1]); b = max(0, q - 2); H = _boru_ark(m, C[b:v], R[b:v], mat, n if m.lod == 0 else 4, True, E[b:v]); m.fill(H[-1][:-1], mat)
        uclar.append((C, R, E))
    if t1 == 1.: m.torna([(.26, z0 + H_SARMAL - .10), (.22, z0 + H_SARMAL + .06), (.12, z0 + H_SARMAL + .14), (0, z0 + H_SARMAL + .17)], 10, mat)
    else: m.torna([(.22, z0 + H_SARMAL * t1 - .32), (.16, z0 + H_SARMAL * t1 - .20), (0, z0 + H_SARMAL * t1 - .18)], 10, mat)
    m.torna([(.36, z0 - .02), (.36, z0 + .10), (.30, z0 + .14)], 16, mat)
    return uclar

def bas(m, p, yon, mat, L=.62):
    """Yılan başı: açık ağız, kaş çıkıntısı, göz çukuru. p: boyun ucu, yon: derece."""
    with m.at(p[0], p[1], p[2], yon, L):
        n = 10
        def yarim(x, y, zu, z0, ust):   # üst ya da alt çene kesiti; dışarı +X bakar
            A = [radians(180 * i / (n - 2)) for i in range(n - 1)]; q = [(x, -y * cos(a) * (1 if ust else 1), z0 + (zu if ust else -zu) * sin(a) ** .8) for a in A]
            return q
        U = [yarim(*r, True) for r in ((-.02, .205, .20, .0), (.12, .245, .235, .0), (.28, .250, .235, .005), (.42, .225, .215, .012), (.58, .165, .150, .02), (.80, .130, .120, .03), (.94, .095, .095, .035), (1.0, .045, .05, .045))]
        D = [yarim(*r, False) for r in ((-.02, .205, .17, .0), (.12, .235, .16, -.005), (.30, .220, .13, -.04), (.55, .150, .095, -.13), (.78, .105, .065, -.205), (.90, .045, .03, -.235))]
        for K, sg in ((U, 1), (D, -1)):
            for A, B in zip(K, K[1:]):
                for i in range(len(A) - 1):
                    q = [A[i], B[i], B[i + 1], A[i + 1]]; m.poly(q if sg > 0 else q[::-1], mat)
                q = [A[0], A[-1], B[-1], B[0]]; m.poly(q if sg > 0 else q[::-1], 'karanlik' if A[0][0] > .2 else mat)
            u = K[-1]; m.fill([u[0], *u[1:]][::1] if sg < 0 else u[::-1], mat)
        for s in (-1, 1):
            with m.at(.44, s * .185, .135, 0, (1, .6, 1)): m.torna([(.052 * sin(pi * i / 4), -.052 * cos(pi * i / 4)) for i in range(5)], 8, 'karanlik')
            m.boru([Vector((.22, s * .215, .16)), Vector((.36, s * .215, .215)), Vector((.50, s * .180, .20)), Vector((.60, s * .135, .155))], [.012, .034, .032, .012], mat, 5)
            for x, y, h in ((.90, .080, .10), (.76, .115, .05), (.62, .135, .045)):   # dişler
                z = .03; m.poly([(x - .022, s * y, z), (x + .022, s * y, z), (x, s * (y - .01), z - h)][::s], 'mermer-beyaz'); m.poly([(x + .022, s * y, z), (x - .022, s * y, z), (x, s * (y - .01), z - h)][::s], 'mermer-beyaz')

def boyunlar(m, uclar, z0, mat):
    if m.lod == 2:
        for i in range(3):
            with m.at(0, 0, z0 + H_SARMAL, 120 * i): m.loft([[(.0, -.1, -.1), (.2, -.1, -.1), (.2, .1, -.1), (.0, .1, -.1)], [(.55, -.1, .7), (.75, -.1, .7), (.75, .1, .7), (.55, .1, .7)], [(.60, -.12, 1.05), (1.2, -.06, 1.0), (1.2, .06, 1.0), (.60, .12, 1.05)]], mat, ust=True)
        return
    for C, R, E in uclar:
        p, e = C[-1], E[-1]; t = Vector((-e.y, e.x, 0)); r = R[-1]; a0 = atan2(e.y, e.x); d = Vector((cos(a0 + .75), sin(a0 + .75), 0)); Z = Vector((0, 0, 1))
        K = [C[-2], p, p + t * .10 + e * .05 + Z * .05, p + d * .30 + Z * .11, p + d * .50 + Z * .30, p + d * .56 + Z * .58, p + d * .60 + Z * .86, p + d * .74 + Z * 1.06, p + d * .95 + Z * 1.12]
        P = []
        for i in range(1, len(K) - 1):
            a, b, c, f = K[i - 1], K[i], K[i + 1], K[min(i + 2, len(K) - 1)]; q = 3 if m.lod == 0 else 1
            for j in range(q): s = j / q; P.append(.5 * (2 * b + (c - a) * s + (2 * a - 5 * b + 4 * c - f) * s * s + (-a + 3 * b - 3 * c + f) * s ** 3))
        P.append(K[-1]); n = len(P); RR = [r * (1 - .15 * sin(pi * i / (n - 1))) + .01 * i / (n - 1) for i in range(n)]
        if m.lod == 0: P = C[-4:-1] + P; RR = [r * .93, r * .96, r * .985] + RR; n += 3                # boyun, sarmalın içinden tam boru olarak çıkar: birleşimde yarık kalmasın
        ref = Vector((-d.y, d.x, 0)); _boru_ark(m, P, RR, mat, 9 if m.lod == 0 else 5, True, [ref] * n)
        if m.lod == 0: bas(m, P[-1] - d * .02, math.degrees(a0 + .75), mat)
        else:
            with m.at(*P[-1], math.degrees(a0 + .75)): m.loft([[(-.02, -.12, -.10), (-.02, .12, -.10), (-.02, .10, .13), (-.02, -.10, .13)], [(.28, -.13, -.09), (.28, .13, -.09), (.28, .10, .13), (.28, -.10, .13)], [(.60, -.05, -.03), (.60, .05, -.03), (.60, .04, .05), (.60, -.04, .05)]], mat, ust=True)

def kaide_tas(m, mat='mermer'):
    with m.part('kaide'):
        if m.lod == 2: m.kutu(0, 0, 0, 1.6, 1.6, H_KAIDE, mat); return
        m.pahli(0, 0, 0, 1.9, 1.9, .30, mat, .03); m.pahli(0, 0, .30, 1.5, 1.5, .32, mat, .02)
        m.torna([(.68, .62), (.70, .67), (.66, .73), (.55, .77), (.50, .84), (.52, .90), (.50, .95)], 28, mat, ust=True)

def kur(m, hal='330', kaide=True, mat='tunc-y'):
    m.over.setdefault('tunc-y', ('tunc', dict(renk='#5B4A36', leke='#7A6247', guc=.4) if hal != '1890' else dict(renk='#4C5148', leke='#68796A', guc=.5)))
    z = H_KAIDE if kaide else 0.
    if kaide: kaide_tas(m)
    with m.part('govde'): u = sarmal(m, z, mat) if hal != '1890' else sarmal(m, z, mat, .80, 18, 22 / 3, .86, True)      # 1890: adım/çap oranı ~0,65 (Berggren 02, Clément 05 fotoğraflarından)
    if hal != '1890':
        with m.part('baslar'): boyunlar(m, u, z, mat)
    return z + H_SARMAL
