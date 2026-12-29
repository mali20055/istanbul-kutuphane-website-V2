"""Bizans yapıları için ortak dokular ve parçalar (1453 ve 1890 gövdeleri kullanır).
İçe almak kataloğa şu dokuları ekler: siva-tugla (yer yer dökülmüş sıva, altından tuğla), siva-almasik."""
from ist3d import *
from ist3d import dokular as D
from mathutils import Vector
import numpy as np

def siva_tugla(w=6., h=6., renk='#BBA88F', tugla='#A5644A', harc='#CDBBA0', dokuk=.30, alt='tugla', seed=31, leke=.06, tas='#B8AA92'):
    """Kireç sıva; `dokuk` oranında dökülmüş, altından örgü görünür."""
    sir = [(.095, 'tugla')] * int(round(h / .095)) if alt == 'tugla' else ([(.09, 'tugla')] * 4 + [(.24, 'tas')] * 4) * max(1, int(round(h / 1.32)))
    c1, H1 = D.orgu(w, h, siralar=sir, tugla=tugla, tas=tas, harc=harc, derz=.036, tugla_boy=.36, uzun=(.3, .6), kabar=.006, egri=.003, jitter=.09, seed=seed)
    c2, H2 = D.siva(w, h, renk=renk, leke=leke, catlak=.5, seed=seed + 5)
    n = D.noise(seed + 11, 2.5, 1, 40) * .82 + D.noise(seed + 12, 1.6, 8, 160) * .22; n = n / n.std()
    esik = np.quantile(n, 1 - dokuk); k = D.ss(n, esik - .03, esik + .05)[..., None]; kenar = np.exp(-((n - esik) / .10) ** 2)
    solgun = D.ss(n, esik - .9, esik)[..., None] * .10          # döküğe yaklaşırken sıva kirlenir
    c = c2 * (1 - solgun) * (1 - k) + (c1 * .94) * k; c = c * (1 - .10 * kenar)[..., None]
    return c, H2 + .012 * (1 - k[..., 0]) + H1 * k[..., 0]

D.tanim('siva-tugla', siva_tugla, (6, 6))
D.tanim('siva-tugla-iri', siva_tugla, (13, 13), dokuk=.24)      # büyük cepheler: yama tekrarı 13 m
D.tanim('siva-almasik', siva_tugla, (6, 5.28), alt='almasik', dokuk=.45)

TUGLA, HARC, TAS, KURSUN = '#A8583C', '#D8CBB4', '#BDB2A0', '#8C939B'

def yay(uc, w, z, f, n):
    """Yay parçası tepe noktaları: merkez uc, en w, üzengi z, yükselme f; sağdan sola [(u, z)...] (duvar(tepe=) için)."""
    a = w / 2; R = (a * a + f * f) / (2 * f); q = math.asin(min(1, a / R)); q = pi - q if f > a else q
    return [(uc + R * sin(q - 2 * q * i / n), z + f - R + R * cos(q - 2 * q * i / n)) for i in range(n + 1)]

def tonoz_dam(m, uc, w, z, f, y0, y1, mat='kursun', n=10, kal=.22, tas=.35, kapak=True, uclar=(True, False)):
    """+Y yönünde uzanan yay kesitli dam (dışbükey), y0 ucu cephe. Kenar kalınlığı ve alt yüz çizilir."""
    n = {0: n, 1: max(4, n // 2), 2: 3}[m.lod]; P = yay(uc, w + 2 * tas, z, f + tas * .9, n); s = 0
    for a, b in zip(P, P[1:]):                                        # sağdan sola
        l = hypot(a[0] - b[0], a[1] - b[1])
        m.poly([(a[0], y0, a[1]), (a[0], y1, a[1]), (b[0], y1, b[1]), (b[0], y0, b[1])], mat, [(s, y0), (s, y1), (s + l, y1), (s + l, y0)]); s += l
    if m.lod < 2:
        Q = yay(uc, w + 2 * tas - 2 * kal, z, f + tas * .9 - kal, n)
        for i in range(n):
            for on, yy in zip(uclar, (y0, y1)):
                if on:
                    q = [(P[i][0], yy, P[i][1]), (P[i + 1][0], yy, P[i + 1][1]), (Q[i + 1][0], yy, Q[i + 1][1]), (Q[i][0], yy, Q[i][1])]; m.poly(q if yy == y0 else q[::-1], mat)
            if m.lod == 0:
                q = [(Q[i][0], y0, Q[i][1]), (Q[i + 1][0], y0, Q[i + 1][1]), (Q[i + 1][0], y1, Q[i + 1][1]), (Q[i][0], y1, Q[i][1])]; m.poly(q, mat)
    return P

def levha(m, prof, x0, x1, mat, mat_ust=None, ust=()):
    """YZ düzlemindeki kesiti (y, z; +X'ten bakınca CCW) X boyunca uzatır. ust: mat_ust alan kenar numaraları."""
    m.fill([(x1, y, z) for y, z in prof], mat); m.fill([(x0, y, z) for y, z in prof[::-1]], mat); n = len(prof)
    for i in range(n):
        a, b = prof[i], prof[(i + 1) % n]; m.poly([(x0, *a), (x0, *b), (x1, *b), (x1, *a)][::-1] if False else [(x1, *a), (x0, *a), (x0, *b), (x1, *b)], mat_ust if i in ust else mat)

def disli(m, p0, p1, z, mat, d=.11, ara=.24, h=.12):
    """Kirpi (testere dişi) saçak sırası: 45° dönük tuğla uçları. Yalnız yakında."""
    if m.lod: return
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); n = max(2, int(L / ara)); rot = math.degrees(atan2(p1[1] - p0[1], p1[0] - p0[0]))
    with m.at(p0[0], p0[1], z, rot):
        for i in range(n):
            u = L * i / n; v = L * (i + 1) / n; c = (u + v) / 2
            m.poly([(u, 0, 0), (c, -d, 0), (c, -d, h), (u, 0, h)], mat); m.poly([(c, -d, 0), (v, 0, 0), (v, 0, h), (c, -d, h)], mat); m.poly([(u, 0, 0), (v, 0, 0), (c, -d, 0)], mat)

def tasarruf(m, izgara=8., kemer=8):
    """Büyük yapılarda üçgen tasarrufu: AO ızgarasını seyreltir, küçük açıklık kemerlerinin dilimini azaltır (yalnız bu M örneğinde)."""
    m.izgara = izgara if m.lod == 0 else 0; eski = type(m).seg
    def seg(n, en_az=None):
        if m.lod == 1 and en_az == 4 and n in (10, 16) and kemer < 5: return kemer
        if m.lod == 0 and en_az == 4 and n in (10, 16): return kemer if n == 10 else kemer + 2
        return eski(m, n, en_az)
    m.seg = seg

# ---------------------------------------------------------------- yıkık duvar, moloz
TEMEL = 3.                                           # sur ve kulelerin zemin altına inen payı (m)
def indir(ops, d=TEMEL):
    """Duvarın altı d kadar indirilince açıklıkları yerinde tutar: v += d. ops liste ya da {yüz: liste}."""
    import copy
    if isinstance(ops, dict): return {k: indir(v, d) for k, v in ops.items()}
    r = []
    for o in ops or (): o = copy.copy(o); o.v += d; r.append(o)
    return r

def kirik(L, z, oyn=.8, adim=1.6, seed=1):
    """Kırık üst kenar: [(u, z)...] sağdan sola (L → 0). z sayı ya da f(u)."""
    r = random.Random(seed); n = max(2, int(L / adim)); f = z if callable(z) else (lambda u: z); T = []
    for i in range(n + 1):
        u = L * (1 - i / n) + (r.uniform(-.3, .3) * L / n if 0 < i < n else 0); T.append((u, f(u) + r.uniform(-oyn, oyn * .5)))
    return T

def arka_kapat(m, P, ops, kalin, mat, z0=0.):
    """Kapalı (dolgulu) açıklıkların arka yüzdeki deliğini örer; yoksa arkadan bakınca nişin ters yüzü görünür. P(u, z, d) → 3B."""
    if m.lod: return
    for o in ops:
        if o is None or o.dolgu is None or o.derin + o.kademe * o.kademe_derin >= kalin: continue
        g = o.kademe * o.kademe_en; n = max(3, m.seg(10 if o.w < 2 else 16, 4)); n = min(n, 6) if o.w < .7 else n; Q = [(o.u + x, z0 + o.v + y) for x, y in o.yay(o.w + 2 * g, o.h + g, n)][::-1]
        m.fill([P(u, z, kalin) for u, z in Q], mat, Q)

def yikik_duvar(m, p0, p1, z0, T, kalin, mat, cekirdek='moloz', ops=(), uclar=(True, True), arka=True):
    """Kırık tepeli kalın duvar; T: kirik(...) mutlak z. Üst ve uçlarda moloz çekirdek görünür."""
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L; nx, ny = ty, -tx
    P = lambda u, z, d: (p0[0] + tx * u - nx * d, p0[1] + ty * u - ny * d, z)
    if m.lod == 2 and not getattr(m, 'uzak_tam', False): T = [T[0], T[len(T) // 2], T[-1]]
    elif m.lod == 1: T = T[::2] + ([T[-1]] if len(T) % 2 == 0 else [])
    m.duvar(p0, p1, z0, T[0][1], mat, ops, kalin=kalin, arka=arka, tepe=T[1:])
    if arka: arka_kapat(m, P, ops, kalin, mat, z0)
    kab = lambda u: .12 + .1 * (int(u * 7) % 3); c = kalin / 2                 # kabarma noktaya bağlı: komşu parçalar ve uç yüzleri aynı tepede buluşur, yarık kalmaz
    for (u0, a), (u1, b) in zip(T, T[1:]):
        if m.lod == 0:                                                 # çekirdek ortada biraz kabarık
            h, h1 = kab(u0), kab(u1)
            m.poly([P(u1, b, 0), P(u0, a, 0), P(u0, a + h, c), P(u1, b + h1, c)], cekirdek); m.poly([P(u1, b + h1, c), P(u0, a + h, c), P(u0, a, kalin), P(u1, b, kalin)], cekirdek)
        else: m.poly([P(u1, b, 0), P(u0, a, 0), P(u0, a, kalin), P(u1, b, kalin)], cekirdek)
    if uclar[0]: m.poly([P(0, z0, kalin), P(0, z0, 0), P(0, T[-1][1], 0), *([P(0, T[-1][1] + kab(T[-1][0]), c)] if m.lod == 0 else []), P(0, T[-1][1], kalin)], cekirdek)
    if uclar[1]: m.poly([P(L, z0, 0), P(L, z0, kalin), P(L, T[0][1], kalin), *([P(L, T[0][1] + kab(T[0][0]), c)] if m.lod == 0 else []), P(L, T[0][1], 0)], cekirdek)

def moloz_yigini(m, x, y, z, rx, ry, h, mat='moloz', tas='sur', n=9, blok=8, seed=1):
    """Alçak, düzensiz moloz yığını + üstünde dağınık bloklar."""
    r = random.Random(seed); n = n if m.lod == 0 else 6 if m.lod == 1 else 4; K = [(1, 0), (.62, .55), (.25, .92)] if m.lod == 0 else [(1, 0), (.5, .75)] if m.lod == 1 else [(1, 0)]
    R = [[(x + rx * k * (1 + r.uniform(-.18, .18)) * cos(TAU * i / n), y + ry * k * (1 + r.uniform(-.18, .18)) * sin(TAU * i / n), z - .05 if k == 1 else z + h * t * (1 + r.uniform(-.2, .2))) for i in range(n)] for k, t in K]
    m.loft(R, mat); c = (x, y, z + h)
    for i in range(n): m.poly([R[-1][i], R[-1][(i + 1) % n], c], mat)
    if m.lod == 0:
        for i in range(blok):
            a = r.uniform(0, TAU); q = r.uniform(.3, 1.15); s = r.uniform(.35, .8)
            with m.at(x + rx * q * cos(a), y + ry * q * sin(a), z + max(0, h * (1 - q)) * .9 - .08, r.uniform(0, 90)): m.kutu(0, 0, 0, s * r.uniform(1, 1.7), s, s * r.uniform(.6, 1), tas)

def durgun_su(w=6., h=6., renk='#46565A', seed=61, **k):
    n = D.noise(seed, 2.2, 2, 60); return D.rgb(renk) * (1 + n * .06)[..., None], D.noise(seed + 1, 2., 4, 80) * .006
D.tanim('duz-su', durgun_su, (6, 6), rough=.18)

def sur_yamali(w=10., h=10., tas='#BDB2A0', tugla='#A8583C', harc='#D3C4AB', yama=.13, akinti=.10, seed=41):
    """Bin yıllık sur örgüsü: tuğla bantlı kesme taş + devşirme/moloz onarım yamaları + düşey yağmur izi."""
    c, H = D.orgu(w, h, siralar=([(.085, 'tugla')] * 5 + [(.25, 'tas')] * 7) * 4, tas=tas, tugla=tugla, harc=harc, derz=.03, uzun=(.3, .65), kabar=.012, egri=.005, jitter=.10, ton=.026, seed=seed)
    c2, H2 = D.orgu(w, h, siralar=[(.19, 'tas'), (.26, 'tas'), (.15, 'tas'), (.22, 'tas'), (.09, 'tugla'), (.28, 'tas')] * 8, tas='#AFA38E', tugla=tugla, harc='#BFB198', derz=.045, uzun=(.18, .55), kabar=.02, egri=.014, jitter=.13, ton=.03, seed=seed + 7)
    n = D.noise(seed + 11, 2.6, 2, 30) + D.noise(seed + 12, 1.6, 8, 120) * .18; e = np.quantile(n, 1 - yama); k = D.ss(n, e - .02, e + .06)
    a = D.noise(seed + 13, 1.7, 1, 90, aniso=(.4, 3.2)); b = D.noise(seed + 14, 2.4, 1, 8)
    c = (c * (1 - k[..., None]) + c2 * k[..., None]) * (1 - np.clip(a, 0, 2.5) * akinti * .5 + b * .035)[..., None]
    return c, H * (1 - k) + (H2 - .006) * k
D.tanim('sur-yamali', sur_yamali, (10, 10))

def engebe(m, x0, x1, y0, y1, f, mat, nx=14, ny=6, duz=True):
    """Yükselti yüzeyi: z = f(x, y). Moloz ve toprak örtüsü için."""
    if m.lod: nx, ny = (max(3, nx // 2), max(2, ny // 2)) if m.lod == 1 else (max(2, nx // 4), max(1, ny // 4))
    P = [[(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny) for i in range(nx + 1)] for j in range(ny + 1)]; Q = [[(x, y, f(x, y)) for x, y in s] for s in P]
    for j in range(ny):
        for i in range(nx): m.poly([Q[j][i], Q[j][i + 1], Q[j + 1][i + 1]], mat); m.poly([Q[j][i], Q[j + 1][i + 1], Q[j + 1][i]], mat)

def arazi(m, x0, x1, y0, y1, f, mat='kuru-ot', nx=16, ny=10, zalt=0., yan=None, sev=.9, taban=False):
    """Temsilî yamaç: engebe yüzeyi + dışa açılan şevle zalt'a inen etek (dik kesit yok). Sahnede kendi arazisi varsa 'zemin' düğümü gizlenir."""
    engebe(m, x0, x1, y0, y1, f, mat, nx, ny); nx, ny = {0: (nx, ny), 1: (max(3, nx // 2), max(2, ny // 2)), 2: (max(2, nx // 4), max(1, ny // 4))}[m.lod]; yan = yan or mat
    X = [x0 + (x1 - x0) * i / nx for i in range(nx + 1)]; Y = [y0 + (y1 - y0) * i / ny for i in range(ny + 1)]
    U = [(x, y0) for x in X[:-1]] + [(x1, y) for y in Y[:-1]] + [(x, y1) for x in X[:0:-1]] + [(x0, y) for y in Y[:0:-1]]      # CCW çevre
    A = [(x, y, f(x, y)) for x, y in U]; B = [(x + ((x == x1) - (x == x0)) * sev * max(0, z - zalt), y + ((y == y1) - (y == y0)) * sev * max(0, z - zalt), zalt) for x, y, z in A]
    if taban: B = [(x, y, zalt - .05) for x, y, z in B]; m.fill(B[::-1], yan)        # uzun modelde alt yüz kapalı
    for k in range(len(A)):
        q = (k + 1) % len(A)
        if taban or max(A[k][2], A[q][2]) > zalt + .01: m.poly([B[k], B[q], A[q], A[k]], yan)

def sur_hatti(m, P, f, h, kal, mat, adim=8., tas=None, yol=None, dis=1.2, bos=.8, mh=1.5, mt=.5, tip='duz', kor=.5, ops=None, kapali=False, gom=1.2, son=(True, True), zmin=0., seyrek=1.):
    """Araziye basamaklanan mazgallı sur: P noktaları dışarısı SAĞDA (kapalıysa CCW). f(x,y) zemin; h zemin üstü yürüyüş yolu boyu.
    seyrek: orta düzeyde diş aralığını çarpar. ops: {parça_no: [(uzaklık, Op)]} — Op.v zeminden ölçülür. Basamak kotları zemine göre kendiliğinden."""
    tas = tas or mat; yol = yol or tas; Q = list(P) + ([P[0]] if kapali else []); H = []; dissiz = m.lod == 2 and seyrek > 1; h += mh * .4 if dissiz else 0
    for k, (p, q) in enumerate(zip(Q, Q[1:])):
        L = hypot(q[0] - p[0], q[1] - p[1]); n = max(1, int(round(L / (adim * (3 if m.lod == 2 else 1))))); tx, ty = (q[0] - p[0]) / L, (q[1] - p[1]) / L; nx, ny = ty, -tx
        for i in range(n):
            a, b = L * i / n, L * (i + 1) / n; A = (p[0] + tx * a, p[1] + ty * a); B = (p[0] + tx * b, p[1] + ty * b); C = (A[0] - nx * kal, A[1] - ny * kal); E = (B[0] - nx * kal, B[1] - ny * kal)
            zz = [f(*s) for s in (A, B, C, E)]; zb = max(zmin, min(zz) - gom); zt = f((A[0] + B[0]) / 2, (A[1] + B[1]) / 2) + h; H.append((A, B, C, E, zb, zt, k, a, b))
    for i, (A, B, C, E, zb, zt, k, a, b) in enumerate(H):
        o = [Op(u - a, f(A[0] + (B[0] - A[0]) * (u - a) / (b - a), A[1] + (B[1] - A[1]) * (u - a) / (b - a)) + s.v - zb, s.w, s.h, s.tip, s.derin, s.dolgu, s.cerceve, s.kemer, s.denizlik, s.ic, s.kademe) for u, s in (ops or {}).get(k, []) if a <= u < b]
        G = [q for q in o if q.dolgu and q.w > 1.8 and m.lod < 2]          # geçit: iki yüzde de kapı görünür
        m.duvar(A, B, zb, zt, mat, o); m.duvar(E, C, zb, zt, mat, [Op(b - a - q.u, q.v, q.w, q.h, q.tip, q.derin * .6, q.dolgu, q.cerceve) for q in G]); m.poly([(*A, zt), (*B, zt), (*E, zt), (*C, zt)], yol)
        on, ar = (H[i - 1] if i or kapali else None), (H[(i + 1) % len(H)] if i < len(H) - 1 or kapali else None)
        d = 0 if on is None and son[0] else on[5] if on is not None and on[5] < zt else None
        if d is not None: d = max(zb, d or zb); m.poly([(*C, d), (*A, d), (*A, zt), (*C, zt)], mat)
        d = 0 if ar is None and son[1] else ar[5] if ar is not None and ar[5] < zt else None
        if d is not None: d = max(zb, d or zb); m.poly([(*B, d), (*E, d), (*E, zt), (*B, zt)], mat)
        if m.lod < 2: m.mazgal(A, B, zt, tas, dis * (1 if m.lod == 0 else 2.9 * seyrek), bos * (1 if m.lod == 0 else 2.6 * seyrek), mh - kor, mt, tip, korkuluk=kor)
        elif not dissiz: m.mazgal(A, B, zt, tas, h=mh - kor, t=mt, korkuluk=mh * .7)
    return H

def kule(m, R, zb, zt, mat, n=24, R1=None, delik=(), tas=None, mz=20, mh=1.6, mt=.7, tip='duz', ic=None, kulah=None, mat_kulah='kursun', yol=None, silme=None, zmin=0.):
    """Yuvarlak/çokgen savunma kulesi (yerel merkezde). delik: [(açı, z, w, h)...] mazgal delikleri; ic=(r, boy) terastaki iç tambur;
    kulah=(r, boy) kurşun külah. n küçükse (≤12) çokgen prizma görünür."""
    zb = max(zmin, zb); zt = zt + mh * .55 if m.lod == 2 else zt; tas = tas or mat; R1 = R1 or R; nn = n if m.lod == 0 else max(8, n * 2 // 3) if m.lod == 1 else getattr(m, 'uzak_kule', lambda R, n: max(5, n // 3))(R, n); K = 360 / nn
    f0 = -90 - K / 2                                                    # bir yüz -Y'ye baksın
    o = [Op(radians((a - f0) % 360) * R, z - zb, w, h, 'dik', derin=min(.9, R * .2), dolgu='karanlik') for a, z, w, h in delik] if m.lod < 2 else []
    P = [(radians(f0 + 360 * i / nn)) for i in range(nn + 1)]; yz = lambda i: 2 * R * sin(pi / nn)
    for i in range(nn):                                                # düz yüzlü: köşeler keskin, delik yüz ortasına oturur
        a, b = (cos(P[i]), sin(P[i])), (cos(P[i + 1]), sin(P[i + 1])); L = yz(i); hh = zt - zb
        g = lambda u, v, d, a=a, b=b, L=L: tuple([(a[k] * (1 - u / L) + b[k] * u / L) * (R + (R1 - R) * v / hh - d) for k in (0, 1)] + [zb + v])
        oo = [Op(L / 2, s.v, s.w, s.h, s.tip, s.derin, s.dolgu) for s in o if int((s.u / R) / radians(K)) == i]
        m.panel(g, [(0, 0), (L, 0), (L, hh), (0, hh)], oo, mat, uvk=(L * i, zb))
    ust = [(R1 * cos(p), R1 * sin(p)) for p in P[:-1]]; m.fill([(*p, zt) for p in ust], yol or tas)
    if silme and m.lod == 0: m.silme(ust, zt - .35, [(0, 0), (.14, .08), (.14, .3), (0, .35)], silme, lodmax=0)
    if m.lod < 2:
        s = [(x * (R1 - mt) / R1, y * (R1 - mt) / R1) for x, y in ust]; kk = mh * .4
        for i in range(nn): j = (i + 1) % nn; m.poly([(*ust[i], zt), (*ust[j], zt), (*ust[j], zt + kk), (*ust[i], zt + kk)], tas); m.poly([(*s[j], zt), (*s[i], zt), (*s[i], zt + kk), (*s[j], zt + kk)], tas); m.poly([(*ust[i], zt + kk), (*ust[j], zt + kk), (*s[j], zt + kk), (*s[i], zt + kk)], tas)
        q = mz if m.lod == 0 else mz // 2
        for i in range(q):                                              # dişler çokgen kenarına oturur
            if getattr(m, 'dis_kirik', None) and m.dis_kirik(): continue      # 1890: dökülmüş diş
            def kon(t, r): t = (t % 1) * nn; j = int(t); w = t - j; a, b = r[j % nn], r[(j + 1) % nn]; return (a[0] * (1 - w) + b[0] * w, a[1] * (1 - w) + b[1] * w)
            a, b = (i + .2) / q, (i + .78) / q; D4 = [kon(a, ust), kon(b, ust), kon(b, s), kon(a, s)]
            if tip == 'sivri' and m.lod == 0:
                zm, zz = zt + mh * .75, zt + mh; m.prizma(D4, zt + kk, zm, tas, ust=False); c = [tuple((D4[0][k] + D4[1][k]) / 2 for k in (0, 1)), tuple((D4[2][k] + D4[3][k]) / 2 for k in (0, 1))]
                m.poly([(*D4[0], zm), (*D4[1], zm), (*c[0], zz)], tas); m.poly([(*D4[2], zm), (*D4[3], zm), (*c[1], zz)], tas); m.poly([(*D4[1], zm), (*D4[2], zm), (*c[1], zz), (*c[0], zz)], tas); m.poly([(*D4[3], zm), (*D4[0], zm), (*c[0], zz), (*c[1], zz)], tas)
            else: m.prizma(D4, zt + kk, zt + mh, tas)
    zk = zt
    if ic: zk = zt + ic[1]; m.torna([(ic[0], zt), (ic[0], zk)], nn, mat, ust=not kulah, en_az=5)
    if kulah: r, hk = kulah; m.torna([(r * .97, zk - .12), (r, zk), (r * .86, zk + hk * .13), (0, zk + hk)] if m.lod == 0 else [(r, zk), (0, zk + hk)], nn, mat_kulah, en_az=5)
    return zk

def mermer_yasli(w=6., h=6., kir=.20, sari=.5, seed=91, **k):
    """Yüzlerce yıllık dış cephe mermeri: yağmur izi, sıcak patina, derz çevresinde koyuluk."""
    c, H = D.mermer(w, h, seed=seed, **k); a = np.clip(D.noise(seed + 1, 1.7, 1, 90, aniso=(.4, 3.4)), 0, 2.6); b = D.noise(seed + 2, 2.3, 1, 10); e = np.clip(D.noise(seed + 3, 1.9, 3, 60), 0, 2.4)
    c = c * (1 - a * kir * .42 + b * .035)[..., None]; c = c * (1 - e[..., None] * sari * np.array([.02, .055, .13])); return np.clip(c, 0, 1), H - e * .0012
D.tanim('mermer-yasli', mermer_yasli, (6, 6), blok=(2., .6), guc=.42, rough=.7, renk='#E7DDCB')
D.tanim('mermer-yasli-duz', mermer_yasli, (4, 4), guc=.4, rough=.7, renk='#DDD2BF', kir=.14)

def kuru_ot(w=16., h=16., renk='#7F7E5B', saman='#9A8F69', toprak='#8F7E66', guc=1., seed=301):
    """Mayıs sonu bakımsız ot: zeytin-saman, düşük doygunluk; 16 m karo, yumuşak iri leke (tepeden tekrar okunmaz)."""
    g1 = D.mikro('sparse_grass', D.N, False, 4); g2 = D.mikro('forest_ground_04', D.N, True, 4)
    a = D.ss(D.noise(seed, 1.6, 3, 40), -.9, .9)[..., None]; b = D.ss(D.noise(seed + 1, 1.8, 4, 60), .7, 2.0)[..., None]; mk = g1 * (1 - a[..., 0]) + g2 * a[..., 0]; ton = D.noise(seed + 2, 1.2, 5, 120)
    c = D.rgb(renk) * (1 - a) + D.rgb(saman) * a; c = c * (1 - b * .7) + D.rgb(toprak) * b * .7
    return np.clip(c * (1 + guc * (mk * .055 + ton * .022))[..., None], 0, 1), mk * .006
D.tanim('kuru-ot', kuru_ot, (16, 16))

def mermer_blok(w=9., h=9., renk='#D9D0BF', derzk='#6F675A', ton=.075, kir=.10, uzun=(1.1, 2.5), siralar=None, derz=.015, seed=331):
    """Büyük, sıkı mermer kesme taş: boyu değişen sıralar, blok blok ton farkı, koyu ince derz, seyrek kırık köşe ve yağmur izi."""
    r = np.random.default_rng(seed); S = siralar or [(float(x), 'tas') for x in r.choice([.42, .5, .55, .62, .68], 16)]
    c, H = D.orgu(w, h, siralar=S, tas=renk, harc=derzk, derz=derz, uzun=uzun, jitter=ton, ton=.012, kabar=.006, egri=.004, asinma=.6, foto_tas='white_plaster_02', mikro_g=.03, seed=seed)
    a = np.clip(D.noise(seed + 1, 1.8, 2, 80, aniso=(.35, 3.6)), 0, 2.4); b = D.noise(seed + 2, 2.2, 2, 14)
    return np.clip(c * (1 - a * kir * .55 + b * .02)[..., None], 0, 1), H
D.tanim('mermer-blok-iri', mermer_blok, (9, 9), rough=.75)
D.tanim('mermer-kemer', mermer_blok, (8, 4.4), rough=.75, siralar=[(.55, 'tas')] * 8, uzun=(7.9, 8.), renk='#E0D8C8', ton=.06, derz=.016, kir=.03, seed=341)

def tonoz_ic(m, x0, y0, x1, y1, z, mat, yuk=None, n=10):
    """Beşik tonozun İÇ yüzü (alttan görünür), eksen Y; z üzengi kotu."""
    w = (x1 - x0) / 2; yuk = yuk or w; n = {0: n, 1: max(4, n // 2), 2: 2}[m.lod]; xm = (x0 + x1) / 2; P = [(xm + w * cos(pi * i / n), z + yuk * sin(pi * i / n)) for i in range(n + 1)]; s = 0
    for a, b in zip(P, P[1:]): l = hypot(b[0] - a[0], b[1] - a[1]); m.poly([(b[0], y0, b[1]), (b[0], y1, b[1]), (a[0], y1, a[1]), (a[0], y0, a[1])], mat, [(y0, s + l), (y1, s + l), (y1, s), (y0, s)]); s += l
