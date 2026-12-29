"""Süleymaniye'nin içi (1557). Bütün parçalar aynı sıfırı paylaşır: (0, 0, 0) = kubbe merkezinin altındaki döşeme; kıble +Y (sahnede −Z), giriş −Y.
Tarifte hepsi modul: false, lod: 'yakin', x: 0, y: 0, z: 0. Hazır dizilim: sahneler/ortak-suleymaniye.mjs → suleymaniyeIc().
Ölçüler: kubbe Ø 26,5 m, tepesi 53 m; harim ~58 × 57 m; dört granit sütun gövdesi 9,02 × 1,14 m (S. Yerasimos, D. Kuban aktarımı); kemer ve pencere kotları dış modelle (4/suleymaniye-camii) uyumlu.
python build.py [--hizli] [ad ...]"""
import sys
from pathlib import Path
sys.dont_write_bytecode = True; sys.path.insert(0, str(Path(__file__).resolve().parent))
from coklu import uret
from ist3d.model import *
import dokular_su
from math import asin, acos, degrees
R = 13.25; YA = 15.0; ZK = 22.5; W = 28.3; XD = 29.0; ZC = 11.0; ZE = 36.95; HD = 3.1; X2 = 14.85                 # kubbe yarıçapı, yarım kubbe merkezi, büyük kemer üzengisi, kıble duvarı, yan duvar, sütun üstü, kubbe eteği, kasnak, yan perdenin arkası
AZ_, RE = 43., 5.6; AE = degrees(asin(RE / R)); DE = sqrt(R * R - RE * RE); AB = 90 - AZ_ - AE; RB = R * sin(radians(AB)); YB = YA + R * cos(radians(AB)); CX, CY = DE * cos(radians(AZ_)), YA + DE * sin(radians(AZ_))
TAS = '#D5CAB3'
MAT = {'tas': ('kesme-tas-osmanli', dict(tas=TAS)), 'silme': ('mermer-beyaz', dict(renk='#D8CFBC')), 'mermer': ('mermer-beyaz', dict(renk='#E0DACC', rough=.4)), 'granit': ('granit-pembe', dict(rough=.35)), 'porfir': ('porfir', dict(renk='#6B2A34')), 'kalem': ('su-kalem', {}), 'kusak': ('su-kusak', {}), 'serit': ('su-serit', {}), 'mukarnas': ('su-mukarnas', {}),
       'cini': ('su-cini', {}), 'bordur': ('su-bordur', {}), 'hali': ('su-hali', {}), 'yaldiz': ('yaldiz', dict(renk='#CFA24A')), 'demir': ('demir', {}), 'ahsap': ('ahsap', dict(renk='#5E3F2A')), 'kapi': ('k-tabla', dict(renk='#5B3B26')), 'kafes': ('kafes', dict(renk='#7A5634', n=16)), 'cam': ('kalem', dict()) , 'yesil': ('yesil-bres', {}), 'yumurta': ('stuko', dict(renk='#E9E1CC', leke=.03))}
MAT['cam'] = ('stuko', dict(renk='#B9C4B4', leke=.02))
CAM = {'cam-mavi': '#2B57B8', 'cam-kir': '#B02A22', 'cam-sari': '#E2A437', 'cam-yes': '#2E8A58', 'cam-ak': '#E8E4D2'}
for k_, v_ in CAM.items(): MAT[k_] = ('stuko', dict(renk=v_, leke=.02))
MAT['alci'] = ('stuko', dict(renk='#CFC7B4', leke=.05, seed=7))
def b(kur, ek=None):
    def k(m): m.over = {**MAT, **(ek or {})}; kur(m)
    return k
SIL = [(0, 0), (.10, .06), (.14, .22), (.40, .46), (.52, .52), (.52, .74), (.42, .82), (0, .84)]; KS = [(0, 0), (.06, .03), (.06, .13), (0, .15)]
# ---------------------------------------------------------------- yardımcılar (içe bakan yüzler)
def ictorna(m, cx, cy, prof, a1, a0, n, mat, vk=1., R_=None):
    n = max(2, m.seg(n, 6)); Rr = R_ or prof[0][0]; s = [0.]
    for p, q in zip(prof, prof[1:]): s.append(s[-1] + hypot(q[0] - p[0], q[1] - p[1]))
    P = lambda r, z, t: (cx + r * cos(radians(a1 + (a0 - a1) * t)), cy + r * sin(radians(a1 + (a0 - a1) * t)), z); U = Rr * radians(a1 - a0)
    for (p, q, s0, s1) in zip(prof, prof[1:], s, s[1:]):
        for i in range(n):
            a, c = i / n, (i + 1) / n; Q = [P(*p, a), P(*p, c), P(*q, c), P(*q, a)]; uv = [(a * U, s0 * vk), (c * U, s0 * vk), (c * U, s1 * vk), (a * U, s1 * vk)]
            if q[0] < 1e-6: Q, uv = Q[:3], uv[:2] + [((a + c) / 2 * U, s1 * vk)]
            m.poly(Q, mat, uv)
def kus(m, f, pts, mat='kusak', cik=.03, k=1.):
    """f(u, v, d) üstünde eğri kuşak: [(iç, dış)...]"""
    s = 0
    for (a, A), (c, C) in zip(pts, pts[1:]):
        l = (Vector(f(*a, 0)) - Vector(f(*c, 0))).length * k; m.poly([f(*a, -cik), f(*c, -cik), f(*C, -cik), f(*A, -cik)], mat, [(s, 0), (s + l, 0), (s + l, 1), (s, 1)]); s += l
def sebeke(m, w, h, y, nx=3, nz=5, k=.055, yay=True, mat='alci'):
    if m.lod: return
    r = w / 2; zt = h - r if yay else h
    for i in range(1, nx + 1): x = -r + w * i / (nx + 1); t = zt + (sqrt(max(0, r * r - x * x)) if yay else 0); m.box(x - k / 2, y - .03, 0, x + k / 2, y + .03, t, mat, ust=False)
    for j in range(1, nz + 1): z = zt * j / nz; m.box(-r, y - .03, z - k / 2, r, y + .03, z + k / 2, mat, alt=True)
KM = ('silme', .20, .04); KS2 = ('serit', .55, .05)
def pen(u, v, w, h, **k): return Op(u, v, w, h, 'kemer', dolgu=None, kemer=k.pop('kemer', KM), ic='silme', **k)
def dpen(m, p0, p1, z0, z1, mat, P, kalin=1.1, tepe=None, arka=False, ek=(), nx=3, nz=5, dik=False):
    """Pencereli düz duvar; P: [(u, v, w, h)...]"""
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L
    m.duvar(p0, p1, z0, z1, mat, [Op(u, v, w, h, 'dik', dolgu=None, cerceve=('silme', .22, .05), ic='silme') if dik else pen(u, v, w, h) for u, v, w, h in P] + list(ek), kalin=kalin, tepe=tepe, arka=arka)
    for u, v, w, h in P:
        with m.at(p0[0] + tx * u, p0[1] + ty * u, z0 + v, degrees(atan2(ty, tx))): sebeke(m, w, h, kalin * .72, nx, nz, yay=not dik, mat='demir' if dik else 'alci', k=.045 if dik else .055)
def revzen(m, w, h, tohum=0, y=.0, nx=5):
    """Renkli revzen: alçı şebeke içinde renkli camlar. Alt orta (0, y, 0), ön yüz −Y."""
    r = w / 2; zt = h - r; n = m.seg(14, 6); arc = [(r * cos(pi * i / n), zt + r * sin(pi * i / n)) for i in range(n + 1)]; m.fill([(-r, y, 0), (r, y, 0)] + [(x, y, z) for x, z in arc], 'alci')
    if m.lod: return
    e = w / nx; nz = int(h / e); K = list(CAM)[:4]
    for j in range(nz):
        for i in range(nx):
            x, z = -r + e * (i + .5), e * (j + .5) + .02; ust = z + e * .42
            if ust > zt and hypot(abs(x) + e * .36, ust - zt) > r - .03: continue
            t = (min(i, nx - 1 - i) * 2 + j * (1 if tohum % 2 else 3) + tohum) % 7; kn = i in (0, nx - 1) or j == 0
            c = K[0] if kn and (i + j) % 2 else 'cam-ak' if kn else [K[2], K[1], K[0], K[3], 'cam-ak', K[0], K[1]][t]; q = e * .41
            if (i + j) % 2: m.poly([(x + q * cos(TAU * k / 8 + .39), y - .012, z + q * sin(TAU * k / 8 + .39)) for k in range(8)], c)
            else: m.poly([(x, y - .012, z - q * 1.1), (x + q, y - .012, z), (x, y - .012, z + q * 1.1), (x - q, y - .012, z)], c)
def karin(m, y0, y1, r=R, z=ZK, mat='kalem', n=40, uvk=.5):
    """Kemer karnı (aşağı bakan), eksen Y."""
    n = m.seg(n, 8)
    for i in range(n):
        a, c = pi * i / n, pi * (i + 1) / n; p = lambda t, y: (r * cos(t), y, z + r * sin(t)); m.poly([p(a, y0), p(c, y0), p(c, y1), p(a, y1)], mat, [(a * r, 0), (c * r, 0), (c * r, y1 - y0), (a * r, y1 - y0)])
def sail(m, x0, x1, y0, y1, zk, Rv, mat='kalem', nx=10, ny=8):
    """Yelken tonoz: köşe kotu zk, küre yarıçapı Rv; aşağı bakar."""
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; hd = hypot(x1 - x0, y1 - y0) / 2; zb = zk - sqrt(Rv * Rv - hd * hd); nx, ny = m.seg(nx, 4), m.seg(ny, 4); f = lambda i, j: (lambda x, y: (x, y, zb + sqrt(Rv * Rv - (x - cx) ** 2 - (y - cy) ** 2)))(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny)
    for i in range(nx):
        for j in range(ny): q = [f(i, j), f(i, j + 1), f(i + 1, j + 1), f(i + 1, j)]; m.poly(q, mat, [(p[0], p[1]) for p in q])
    return lambda x, y: zb + sqrt(max(0, Rv * Rv - (x - cx) ** 2 - (y - cy) ** 2))
def korkuluk(m, p, q, z, h=.95, mat='mermer'):
    L = hypot(q[0] - p[0], q[1] - p[1])
    with m.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z, degrees(atan2(q[1] - p[1], q[0] - p[0]))):
        m.box(-L / 2, -.05, h, L / 2, .05, h + .09, mat, alt=True); m.box(-L / 2, -.05, 0, L / 2, .05, .10, mat)
        if m.lod: return m.box(-L / 2, -.03, .1, L / 2, .03, h, mat, ust=False)
        n = max(2, round(L / 1.1))
        for i in range(n + 1): x = -L / 2 + L * i / n; m.box(x - .07, -.06, .1, x + .07, .06, h, mat, ust=False)
        k = max(2, round(L / .2))
        for i in range(k):
            x = -L / 2 + L * (i + .5) / k
            for s in (-1, 1): m.poly([(x - s * .1 - .017, -.012, .1), (x - s * .1 + .017, -.012, .1), (x + s * .1 + .017, -.012, h), (x + s * .1 - .017, -.012, h)], mat); m.poly([(x - s * .1 - .017, .012, .1), (x - s * .1 + .017, .012, .1), (x + s * .1 + .017, .012, h), (x + s * .1 - .017, .012, h)][::-1], mat)
def arkad(m, p, q, n, zs, zt, d=.3, kal=.4, mat='mermer', sut='mermer', z0=0., kem=('serit', .26, .03)):
    """Küçük sütunlar üstünde sivri kemer dizisi, iki yüzlü."""
    L = hypot(q[0] - p[0], q[1] - p[1]); e = L / n; w = e - d * 1.25; m.duvar(p, q, zs, zt, mat, [Op(e * (i + .5), 0, w, w * .60, 'sivri', dolgu=None, kemer=kem, ic=mat) for i in range(n)], kalin=kal, arka=True); tx, ty = (q[0] - p[0]) / L, (q[1] - p[1]) / L; nx, ny = -ty, tx
    for i in range(n + 1): u = e * i; m.sutun(p[0] + tx * u + nx * kal / 2, p[1] + ty * u + ny * kal / 2, z0, zs - z0, d, 'mukarnas', sut if i % 2 else 'mermer', mat_baslik='mermer', mat_kaide='mermer', n=10 if m.lod == 0 else None, abak=d * 1.35)
# ---------------------------------------------------------------- yan perde: dört granit sütunun ikisi, üç kemer, pencereli büyük duvar
def yan(m):
    k0, k1 = (R, 11.3), (R, -11.3); A = [(11.3 + 8.3, 5.9), (11.3, 7.7), (11.3 - 8.3, 5.9)]
    m.duvar(k0, k1, ZC, 17.0, 'tas', [Op(u, 0, w, w * .60, 'sivri', dolgu=None, kemer=('serit', .75, .05), ic='serit') for u, w in A], kalin=X2 - R, arka=True)
    for s in (-1, 1):
        y = s * 4.6; xm = (R + X2) / 2; m.sutun(xm, y, 0, ZC, 1.14, 'mukarnas', 'granit', mat_baslik='mermer', mat_kaide='mermer', n=28 if m.lod == 0 else None, abak=1.7)
        ys = sorted((s * 11.3, s * 10.9)); m.box(R + .02, ys[0], ZC - .7, X2 - .02, ys[1], ZC, 'silme', alt=True)
        with m.at(xm, y): m.torna([(.62, ZC - 1.32), (.66, ZC - 1.28), (.66, ZC - 1.18), (.62, ZC - 1.14)], 20, 'yaldiz')
    m.silme([k0, k1], 16.6, SIL, 'mukarnas', kapali=False); m.poly([(R - .5, -R, 17.44), (X2, -R, 17.44), (X2, R, 17.44), (R - .5, R, 17.44)], 'silme')
    n = 24; P = [(R - R * cos(pi * i / n), ZK + R * sin(pi * i / n)) for i in range(n + 1)][::-1]; L = 2 * R
    p = [(R + y, 21.0 - 17., 1.4, 3.1) for y in (-9.0, -6.0, -3.0, 0, 3.0, 6.0, 9.0)] + [(R + y, 25.6 - 17., 1.4, 3.4) for y in (-7.4, -3.7, 0, 3.7, 7.4)] + [(R + y, 30.3 - 17., 1.3, 2.7) for y in (-2.9, 0, 2.9)]
    dpen(m, (X2, R), (X2, -R), 17., ZK, 'kalem', p, 1.2, tepe=P[1:-1])
    with m.at(rot=-90): karin(m, R, X2, mat='serit')
    f = lambda u, v, d: (X2 + d, R - u, v); kus(m, f, [((R - 12.1 * cos(t), ZK + 12.1 * sin(t)), (R - 12.9 * cos(t), ZK + 12.9 * sin(t))) for t in [pi * i / n for i in range(n + 1)]]); kus(m, f, [((u, 24.5), (u, 25.2)) for u in (1.4, 8, R, 18.5, 25.1)]); kus(m, f, [((u, 18.2), (u, 19.0)) for u in (.2, 8, R, 18.5, 26.3)])
# ---------------------------------------------------------------- çeyrek: fil ayağı, köşe kemeri, yan sahın, mahfil
def exarc(rw, n=12): return [(rw * cos(pi * i / n), rw * sin(pi * i / n)) for i in range(n + 1)]
def ceyrek(m):
    X = R; Y0, Y1, XP = 11.3, 16.9, 19.2
    YUZ = [((X, Y1), (X, Y0), ZK), ((X, Y0), (XP, Y0), ZK), ((XP, Y0), (XP, Y1), 19.), ((XP, Y1), (X, Y1), 19.)]
    for i, (p, q, zt) in enumerate(YUZ):
        m.duvar(p, q, 0, 2.3, 'mermer'); m.duvar(p, q, 2.3, zt, 'tas'); m.silme([p, q], 2.25, KS, 'silme', kapali=False); m.silme([p, q], 7.6, KS, 'silme', kapali=False)
        if i == 0: m.silme([p, q], 16.6, SIL, 'mukarnas', kapali=False)
        L = hypot(q[0] - p[0], q[1] - p[1])
        if m.lod == 0:                                                     # yüzeyde sağır nişler
            with m.at(p[0], p[1], 0, degrees(atan2(q[1] - p[1], q[0] - p[0]))):
                for z, h in ((8.6, 6.6),): kus(m, lambda u, v, d: (u, d, v), [((L / 2 - 1.5, z), (L / 2 - 1.5 - .16, z)), ((L / 2 - 1.5, z + h - 1.5), (L / 2 - 1.66, z + h - 1.5)), ((L / 2, z + h), (L / 2, z + h + .24)), ((L / 2 + 1.5, z + h - 1.5), (L / 2 + 1.66, z + h - 1.5)), ((L / 2 + 1.5, z), (L / 2 + 1.66, z))][::-1], 'silme', .04)
    for x, y in ((X, Y0), (X, Y1), (XP, Y0), (XP, Y1)): m.torna([(.17, 0), (.17, .3), (.13, .36), (.12, 6.9), (.17, 7.1), (.17, 7.5)], 10, 'yesil', ) if False else None
    with m.at(X - .035, (Y0 + Y1) / 2, 12.6, -90): _disk(m, 1.05)
    m.poly([(X, Y0, ZK), (X2 + .1, Y0, ZK), (X2 + .1, R + .1, ZK), (X, R + .1, ZK)], 'silme')
    # yan duvarın köşe bölmesine açılan büyük kemeri
    dx = X - CX; rw = sqrt(RE * RE - dx * dx); yc = (Y1 + W) / 2; L = W - Y1; tp = [(W - y - 0, ZK + z) for y, z in [(CY + a, c) for a, c in exarc(rw)][::-1]][::-1]
    tp = [(u, z) for u, z in tp][::1]; tp = sorted(tp, key=lambda t: -t[0])
    m.duvar((X, W), (X, Y1), 0, ZK, 'tas', [Op(L / 2, 0, 9.2, 14.9, 'sivri', dolgu=None, kemer=('serit', .85, .05), ic='serit')], kalin=X2 - X, arka=True, tepe=tp)
    with m.at(X, 0): pass
    m.silme([(X, W), (X, Y1)], 16.6, SIL, 'mukarnas', kapali=False)
    f = lambda u, v, d: (X + d, W - u, v); kus(m, f, [((W - CY - rw * cos(t), ZK + rw * sin(t) - .02), (W - CY - (rw - .55) * cos(t), ZK + (rw - .55) * sin(t))) for t in [pi * i / 12 for i in range(13)]][::-1], 'serit', .05)
    for y in (Y1 + .02, W - .02): pass
    # yan sahının tonozları
    v1 = sail(m, X2, XD, -5.65, 5.65, 11.5, 9.6) if False else None
    g = {}
    for y0, y1, x0 in ((0, 5.65, X2), (5.65, Y0, X2), (Y0, Y1, XP), (Y1, W, X2)):
        a0 = -5.65 if y0 == 0 else y0; cx, cy = (x0 + XD) / 2, (a0 + y1) / 2; hd = hypot(XD - x0, y1 - a0) / 2; Rv = max(hd * 1.06, 9.6 if hd > 9 else 0) if hd > 7.9 else hd * 1.10; zk = 13.0 if hd > 9 else 13.7
        zb = zk - sqrt(Rv * Rv - hd * hd); nx, ny = m.seg(12, 5), m.seg(8, 4); F = lambda i, j: (lambda x, y: (x, y, zb + sqrt(Rv * Rv - (x - cx) ** 2 - (y - cy) ** 2)))(x0 + (XD - x0) * i / nx, y0 + (y1 - y0) * j / ny)
        for i in range(nx):
            for j in range(ny): q = [F(i, j), F(i, j + 1), F(i + 1, j + 1), F(i + 1, j)]; m.poly(q, 'kalem', [(p[0], p[1]) for p in q])
        g[y0] = lambda x, y, zb=zb, Rv=Rv, cx=cx, cy=cy: zb + sqrt(max(0, Rv * Rv - (x - cx) ** 2 - (y - cy) ** 2))
    for y, x0 in ((5.65, X2), (Y0, XP), (Y1, XP)):                        # enine kemerler
        L = XD - x0; w = L - .9; h = 4.3 if w > 10 else 3.4; r0 = 11.5; zt = 19.6
        for (p, q, d) in (((x0, y - .45), (XD, y - .45), 1), ((XD, y + .45), (x0, y + .45), -1)): m.duvar(p, q, 0, zt, 'tas', [Op(L / 2, 0, w, r0 + h, 'basik', dolgu=None, basik=h / w if h / w < .5 else .49, kemer=('serit', .6, .04), ic='serit')], kalin=.45)
        m.duvar((x0, y + .45), (x0, y - .45), 0, zt, 'tas')                # ayağa değen uç: arkası boş görünmesin
    # dış duvarlar
    k = [.0]; A = lambda y0, y1, n=8: [y1 + (y0 - y1) * i / n for i in range(n + 1)]
    for y0, y1, yy in ((0, 5.65, (0.0, 3.0)), (5.65, Y0, (8.5,)), (Y0, Y1, (14.1,)), (Y1, W, (19.6, 22.6, 25.6))):
        yk = [y for y in yy]; L = y1 - y0; T = [(y1 - y, g[y0](XD, y)) for y in [y0 + L * i / 8 for i in range(9)]]; P0 = [y for y in yk if y0 + .8 < y < y1 - .8]
        dpen(m, (XD, y1), (XD, y0), 0, 5.4, 'tas', [(y1 - y, 1.22, 1.35, 2.5) for y in P0], 1.1, dik=True, nx=4, nz=6)
        dpen(m, (XD, y1), (XD, y0), 5.4, min(t[1] for t in T) - .02, 'tas', [(y1 - y, 1.9, 1.3, 3.3) for y in P0], 1.1, tepe=[(u, z) for u, z in T])
    xs = [17.4, 20.4, 23.4, 26.4]; T = [(x - X2, g[Y1](x, W)) for x in [X2 + (XD - X2) * i / 10 for i in range(11)]]
    dpen(m, (X2, W), (XD, W), 0, 5.4, 'tas', [(x - X2, 1.2, 1.35, 2.5) for x in xs], 1.1, dik=True, nx=4, nz=6); dpen(m, (X2, W), (XD, W), 5.4, min(t[1] for t in T) - .02, 'tas', [(x - X2, 1.9, 1.3, 3.4) for x in xs], 1.1, tepe=T[::-1])
    for x in xs:                                                          # alt pencerelerin üstünde çini aynalık
        with m.at(x, W - .03, 4.05): m.poly([(.8 * cos(pi * i / 10) * 1., 0, .95 * sin(pi * i / 10)) for i in range(11)], 'cini', [(x + .8 * cos(pi * i / 10), .95 * sin(pi * i / 10)) for i in range(11)])
    # yan mahfil: iki kat
    XM = 24.4
    for a, c, n in ((0, 5.2, 2), (6.1, Y0 - .45, 2), (Y0 + .45, Y1 - .45, 2), (Y1 + .45, W - .1, 4)):
        arkad(m, (XM, c), (XM, a), n, 3.6, 5.5, .30, .4); m.poly([(XM + .02, a, 5.7), (XD, a, 5.7), (XD, c, 5.7), (XM + .02, c, 5.7)], 'ahsap'); m.poly([(XM, a, 5.35), (XD, a, 5.35), (XD, c, 5.35), (XM, c, 5.35)][::-1], 'ahsap')
        m.silme([(XM, c), (XM, a)], 5.4, [(0, 0), (.1, .06), (.16, .2), (.16, .32), (0, .34)], 'silme', kapali=False); korkuluk(m, (XM + .12, c), (XM + .12, a), 5.7)
# ---------------------------------------------------------------- pandantif, kubbe
def _disk(m, r, mat='yuvarlak'):
    n = m.seg(28, 10); m.poly([(r * cos(TAU * i / n), 0, r * sin(TAU * i / n)) for i in range(n)], mat, [(.5 + .5 * cos(TAU * i / n), .5 + .5 * sin(TAU * i / n)) for i in range(n)])
def pandantif(m):
    RS = R * sqrt(2); nh, na = (16, 12) if m.lod == 0 else (6, 5)
    def P(i, j): h = R * (i / nh) ** .8; r = sqrt(max(R * R, RS * RS - h * h)); a0 = acos(min(1, R / r)); a = pi / 2 - a0 - (pi / 2 - 2 * a0) * j / na; return (r * cos(a), r * sin(a), ZK + h), (-a * R * 1.2, h)
    for i in range(nh):
        for j in range(na):
            q = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)]; q = q[2:] + q[:1] if i == 0 else q
            if i == 0 and j: q = [P(0, 0), P(1, j + 1), P(1, j)]
            m.poly([a for a, _ in q], 'kalem', [c for _, c in q])
    e = asin(9.6 / RS); M_ = lambda q_, t: (lambda a, el: ((RS - .14) * cos(el) * cos(a), (RS - .14) * cos(el) * sin(a), ZK + (RS - .14) * sin(el)))(pi / 4 - q_ * cos(t) / RS / cos(e), e + q_ * sin(t) / RS)
    n = m.seg(28, 10); r = 2.1
    for i in range(n):
        a, c = TAU * i / n, TAU * (i + 1) / n; m.poly([M_(0, 0), M_(r, a), M_(r, c)], 'yuvarlak', [(.5, .5), (.5 + .5 * cos(a), .5 + .5 * sin(a)), (.5 + .5 * cos(c), .5 + .5 * sin(c))])
def kubbe(m):
    LM = HD + R * pi / 2
    def f(u, v, d):
        a = pi / 2 - u / R; e = max(0., v - HD) / R; r = (R + d) * cos(e); return (r * cos(a), r * sin(a), ZE + min(v, HD) + (R + d) * sin(e))
    ictorna(m, 0, 0, [(R + .02, ZK + R - .1), (R - .12, 35.85), (R - .4, 36.2), (R - .55, 36.3), (R - .55, 36.7), (R - .4, 36.8), (R - .4, 36.9), (R + .1, 36.95)], 90, 0, 24, 'mukarnas')
    L = R * pi / 2; iz = m.izgara; m.izgara = 1.7 if m.lod == 0 else 0; m.panel(f, [(0, 0), (L, 0), (L, LM - .02), (0, LM - .02)], [pen(L * (i + .5) / 8, .3, 1.3, 2.9) for i in range(8)], 'kalem', us=[L * i / 24 for i in range(1, 24)], kalin=1.2); m.izgara = iz
    if m.lod == 0:
        for i in range(8):
            a = 90 - 90 * (i + .5) / 8
            with m.at((R + .8) * cos(radians(a)), (R + .8) * sin(radians(a)), ZE + .3, a - 90): sebeke(m, 1.3, 2.9, 0, 2, 4)
    kus(m, f, [((L * i / 24, 3.5), (L * i / 24, 4.3)) for i in range(25)], cik=.05)
    for i in range(8):                                                   # tepeye incelen kalem işi dilimler
        u0 = L * (i + 1) / 8; n = 10 if m.lod == 0 else 4; vs = [4.4 + (LM - 4.4 - 5.4) * j / n for j in range(n + 1)]; g = lambda v: max(.06, .5 * sin(pi * min(1, (v - 4.2) / (LM - 9.6)) ** .7))
        for a, c in zip(vs, vs[1:]): ka, kc = [1 / max(.35, cos(max(0, v - HD) / R)) for v in (a, c)]; m.poly([f(u0 - g(a) * ka, a, -.05), f(u0 + g(a) * ka, a, -.05), f(u0 + g(c) * kc, c, -.05), f(u0 - g(c) * kc, c, -.05)], 'dilim', [(a, 0), (a, 1), (c, 1), (c, 0)])
def tepe(m):
    n = 48; r1 = 5.2; g = lambda r: ZE + HD + sqrt(R * R - r * r) - .16; p = lambda r, t: (r * cos(t), r * sin(t), g(r)); uv = lambda r, t: (.5 + .5 * r / r1 * cos(t), .5 + .5 * r / r1 * sin(t)); K = [0, 1.7, 3.5, r1]
    for r0, r2 in zip(K, K[1:]):
        for i in range(n):
            a, c = TAU * i / n, TAU * (i + 1) / n; q = [(0, 0), (r2, a), (r2, c)] if r0 == 0 else [(r0, a), (r2, a), (r2, c), (r0, c)]; q = q[::-1]; m.poly([p(*t) for t in q], 'gobek', [uv(*t) for t in q])
# ---------------------------------------------------------------- yarım kubbe, iki eksedra, orta kemer (kıble; giriş için r 180)
def yarim(m):
    f = lambda u, v, d: ((R + d) * cos(v / R) * cos(pi - u / R), YA + (R + d) * cos(v / R) * sin(pi - u / R), ZK + (R + d) * sin(v / R))
    def cap(az, al, n=18):
        c, s = cos(radians(al)), sin(radians(al)); A = radians(az); ax = (cos(A), sin(A)); sg = (sin(A), -cos(A)); o = []
        for i in range(n + 1): t = pi - pi * i / n; x, y, z = c * ax[0] + s * cos(t) * sg[0], c * ax[1] + s * cos(t) * sg[1], s * sin(t); o.append(((pi - atan2(y, x)) * R, asin(max(0, min(1, z))) * R))
        return o
    caps = [(180 - AZ_, AE), (90, AB), (AZ_, AE)]; L = pi * R; k = [(0, 0)]
    for az, al in caps: k += [p for p in cap(az, al) if hypot(p[0] - k[-1][0], p[1] - k[-1][1]) > 1e-3]
    k += [(L, 0), (L, pi / 2 * R - .02), (0, pi / 2 * R - .02)]; ops = [pen(L / 2 + R * radians(d), R * radians(31), 1.35, 2.6) for d in (-64, -48, -32, -16, 0, 16, 32, 48, 64)]
    iz = m.izgara; m.izgara = 1.6 if m.lod == 0 else 0; nn = 30 if m.lod == 0 else 12; m.panel(f, k, ops, 'kalem', us=[L * i / nn for i in range(1, nn)], kalin=1.)
    if m.lod == 0:
        for d in (-64, -48, -32, -16, 0, 16, 32, 48, 64):
            a = 90 - d
            with m.at((R + .55) * cos(radians(31)) * cos(radians(a)), YA + (R + .55) * cos(radians(31)) * sin(radians(a)), ZK + (R + .55) * sin(radians(31)), a - 90): sebeke(m, 1.3, 2.3, 0, 2, 4)
    for az, al in caps: kus(m, f, [(a, c) for a, c in zip(cap(az, al + .1), cap(az, al + 2.6))], 'serit', .05)
    n = 36; kus(m, f, [((L * i / n, R * radians(46)), (L * i / n, R * radians(49.5))) for i in range(n + 1)], 'kusak')
    karin(m, R, YA, mat='serit'); karin(m, YB, W + .02, RB, ZK, 'kalem', 20)
    for az, s in ((AZ_, 1), (180 - AZ_, -1)):                            # eksedralar
        cx, cy = s * CX, CY; g = lambda u, v, d, cx=cx, cy=cy, az=az: (cx + (RE + d) * cos(v / RE) * cos(radians(az + 90) - u / RE), cy + (RE + d) * cos(v / RE) * sin(radians(az + 90) - u / RE), ZK + (RE + d) * sin(v / RE)); LE = pi * RE; q = 32
        def v0(u): a = radians(az + 90) - u / RE; rx, ry = abs(R - CX), W - CY; c, d = cos(a) * s, sin(a); ro = min(RE, rx / c if c > 1e-6 else 99, ry / d if d > 1e-6 else 99); return RE * acos(min(1, ro / RE))
        U = [LE * i / q for i in range(q + 1)]; alt = [(u, v0(u)) for u in U]; m.izgara = 1.2 if m.lod == 0 else 0
        m.panel(g, alt + [(LE, LE / 2 - .02), (0, LE / 2 - .02)], [pen(LE * t, 4.3, 1.05, 1.9) for t in (.26, .5, .74)], 'kalem', us=U[1:-1:1], kalin=.9); m.izgara = iz
        kus(m, g, [((LE * i / 20, 6.7), (LE * i / 20, 7.2)) for i in range(21)], 'kusak')
        # köşe geçişi: duvardan eksedra dairesine petekli geçiş
        P = []
        for i in range(41):
            a = radians(az + 90 - 180 * i / 40); c, d = cos(a) * s, sin(a); rx, ry = R - CX, W - CY; rd = min(rx / c if c > 1e-6 else 99, ry / d if d > 1e-6 else 99); P.append((a, rd))
        for (a, rd), (a2, rd2) in zip(P, P[1:]):
            if (rd <= RE and rd2 <= RE) or rd > 20 or rd2 > 20: continue
            w = lambda t, r, z: (cx + r * cos(t), cy + r * sin(t), z); ga, gc = max(0, rd - RE), max(0, rd2 - RE); z = lambda q_: ZK - 1.9 * q_ - .02; ra, rc = max(RE, rd), max(RE, rd2)
            m.poly([w(a, ra, z(ga)), w(a2, rc, z(gc)), w(a2, RE, ZK), w(a, RE, ZK)], 'mukarnas', [(-a * RE, 0), (-a2 * RE, 0), (-a2 * RE, 1.5), (-a * RE, 1.5)])
    for a0, a1 in ((0, AZ_ - AE), (180 - AZ_ + AE, 180), (90 - AB, 90 + AB)):   # yarım kubbe dairesiyle duvar arasındaki dar sahanlık
        for i in range(8):
            a, c = [radians(a0 + (a1 - a0) * t / 8) for t in (i, i + 1)]; p = lambda t: (R * cos(t), YA + R * sin(t), ZK); w = (lambda t: (R * (1 if cos(t) > 0 else -1), YA + R * sin(t), ZK - .7)) if a0 != 90 - AB else (lambda t: (R * cos(t), W, ZK - .7))
            if a0 != 90 - AB: m.poly([w(c), w(a), p(a), p(c)], 'mukarnas')
# ---------------------------------------------------------------- kıble duvarı ve giriş duvarı
def _ustu(m, p0, p1, alt_op, kat, mat='tas'):
    """Duvarın üzengi üstü (orta kemer + iki yan yay) dahil tek parça."""
    L = 2 * R; n = 14; dy = W - CY; rw = sqrt(RE * RE - dy * dy); T = []
    for cx, r in ((CX, rw), (0, RB), (-CX, rw)): T += [(R + cx + r * cos(pi * i / n), ZK + r * sin(pi * i / n)) for i in range(n + 1)]
    m.duvar(p0, p1, kat, ZK, mat, alt_op, kalin=1.1, tepe=T)
def kible(m):
    p0, p1 = (-R, W), (R, W); f = lambda u, v, d: (-R + u, W + d, v)
    AL = [s * x for s in (-1, 1) for x in (4.35, 8.6, 11.6)]
    dpen(m, p0, p1, 0, 7.4, 'tas', [(R + x, 1.2, 1.4, 2.6) for x in AL], 1.1, dik=True, nx=4, nz=6, ek=[Op(R, 0, 2.1, 5.9, 'sivri', dolgu=None, ic='mermer')])
    PEN = [(s * 4.35, 8.6, 1.6, 4.6) for s in (-1, 1)] + [(s * 10.0, 8.6, 1.6, 4.4) for s in (-1, 1)] + [(0, 14.4, 2.3, 5.9), (-4.0, 14.4, 1.7, 5.0), (4.0, 14.4, 1.7, 5.0)] + [(s * 10.0, 17.9, 1.9, 2.9) for s in (-1, 1)]
    UST = [(0, 23.1, 1.3, 2.7), (-2.4, 23.0, 1.1, 2.0), (2.4, 23.0, 1.1, 2.0)]
    _ustu(m, p0, p1, [Op(R + x, z - 7.4, w, h, 'kemer', dolgu=None, kemer=('silme', .22, .05), ic='silme') for x, z, w, h in PEN + UST], 7.4)
    for i, (x, z, w, h) in enumerate(PEN + UST):
        with m.at(x, W + .32, z): revzen(m, w, h, i, nx=5 if w < 2 else 7)
        if m.lod == 0 and i < 7: kus(m, lambda u, v, d: (x + u, W + d, z + v), [((-w / 2 - .22, .0), (-w / 2 - .50, 0)), ((-w / 2 - .22, h - w / 2), (-w / 2 - .5, h - w / 2))] + [((-(w / 2 + .22) * cos(t), h - w / 2 + (w / 2 + .22) * sin(t)), (-(w / 2 + .5) * cos(t), h - w / 2 + (w / 2 + .5) * sin(t))) for t in [pi * j / 10 for j in range(1, 10)]] + [((w / 2 + .22, h - w / 2), (w / 2 + .5, h - w / 2)), ((w / 2 + .22, 0), (w / 2 + .5, 0))][::1], 'bordur', .03)
    for s in (-1, 1):                                                    # iki dikey ayak ve yan bölümlerin kemer bezemesi
        x = s * 6.35; m.box(x - .55, W - .7, 0, x + .55, W, 21.2, 'tas', ust=False); m.silme([(x - .55, W), (x - .55, W - .7), (x + .55, W - .7), (x + .55, W)], 16.6, SIL, 'mukarnas', kapali=False); m.loft([[(x - .55, W - .7, 21.2), (x + .55, W - .7, 21.2), (x + .55, W, 21.2), (x - .55, W, 21.2)], [(x - .3, W - .1, 22.3), (x + .3, W - .1, 22.3), (x + .3, W, 22.3), (x - .3, W, 22.3)]], 'silme')
        c = s * 10.0; kus(m, lambda u, v, d: (c + u, W + d, 16.4 + v), [((2.1 * cos(t), 1.2 + 3.4 * sin(t)), (2.75 * cos(t), 1.2 + 4.1 * sin(t))) for t in [pi * j / 14 for j in range(15)]][::-1], 'serit', .06)
    for a, c in ((-R, -6.9), (-5.8, 5.8), (6.9, R)): m.silme([(a, W), (c, W)], 13.35, KS, 'silme', kapali=False); m.silme([(a, W), (c, W)], 16.6 if abs(a + c) > 1 else 21.9, SIL if abs(a + c) > 1 else KS, 'mukarnas' if abs(a + c) > 1 else 'silme', kapali=False) if abs(a + c) > 1 else None
    # çini: mihrabın iki yanı, pencere aynalıkları, yazı yuvarlakları
    y = W - .04
    def pano(x0, x1, z0, z1, e=.24):
        m.poly([(x0 + e, y, z0 + e), (x1 - e, y, z0 + e), (x1 - e, y, z1 - e), (x0 + e, y, z1 - e)], 'cini'); g = lambda u, v, d: (u, y + d, v); kus(m, g, [((x0 + e, z0 + e), (x0, z0)), ((x0 + e, z1 - e), (x0, z1)), ((x1 - e, z1 - e), (x1, z1)), ((x1 - e, z0 + e), (x1, z0)), ((x0 + e, z0 + e), (x0, z0))][::-1], 'bordur', .012)
    for s in (-1, 1):
        x0, x1 = sorted((s * 2.72, s * 3.4)); pano(x0, x1, .3, 8.1, .12); x0, x1 = sorted((s * 3.5, s * 5.72)); pano(x0, x1, 4.35, 8.1)
        with m.at(s * 4.62, y - .03, 6.22): _disk(m, .86, 'cini-yazi')
        x0, x1 = sorted((s * 7.1, s * 13.1)); pano(x0, x1, 4.35, 6.6)
        for x in (8.6, 11.6):
            with m.at(s * x, y - .03, 5.45): _disk(m, .72, 'cini-yazi')
    # mihrap: mermer çerçeve, mukarnaslı niş
    H = 8.9; w = 2.55; yf = W - .38
    for s in (-1, 1):
        x0, x1 = sorted((s * 1.42, s * w)); m.box(x0, yf, 0, x1, W, 8.0, 'mermer', ust=False); m.torna([(.02, 0)], 6, 'mermer') if False else None
        with m.at(s * 1.24, yf + .10): m.torna([(.16, 0), (.16, .25), (.11, .32), (.105, 4.1), (.16, 4.3), (.17, 4.5)], 12, 'yesil'); m.torna([(.175, .26), (.175, .32)], 12, 'yaldiz'); m.torna([(.14, 4.02), (.18, 4.14), (.18, 4.5)], 12, 'yaldiz')
        with m.at(s * (w + .02), yf - .06): m.torna([(.2, 0), (.2, .4), (.13, .5), (.12, 7.2), (.2, 7.5), (.2, 8.0), (.1, 8.4), (.14, 8.7), (.02, 9.3)], 12, 'mermer'); m.torna([(.205, 7.5), (.21, 7.7), (.205, 7.9)], 12, 'yaldiz')
    m.duvar((-1.42, yf), (1.42, yf), 0, 8.0, 'mermer', [Op(1.42, 0, 2.1, 5.9, 'sivri', dolgu=None, ic='mermer')], kalin=.4); m.box(-w, yf, 8.0, w, W, 8.35, 'silme', alt=True)
    m.fill([(-w, yf + .05, 8.35), (w, yf + .05, 8.35), (1.5, yf + .05, 9.0), (.55, yf + .05, 9.35), (0, yf + .05, 10.1), (-.55, yf + .05, 9.35), (-1.5, yf + .05, 9.0)], 'mermer'); kus(m, lambda u, v, d: (u, yf + d, v), [((u, 8.05), (u, 8.3)) for u in (-w, w)], 'yaldiz', .012)
    kus(m, lambda u, v, d: (u, yf + d, v), [((-1.3, 6.35), (-1.3, 7.55)), ((1.3, 6.35), (1.3, 7.55))], 'yazit', .02)
    k = 6; ns = [(1.05 * cos(pi - pi * i / 6), .9 * sin(pi * i / 6)) for i in range(7)]; z0 = 4.4; dz = .27; rr = lambda j: max(.03, (1 - (j / k) ** 1.9) ** .62)
    for (x, u), (x2, u2) in zip(ns, ns[1:]): m.poly([(x, W + u, 0), (x2, W + u2, 0), (x2, W + u2, z0), (x, W + u, z0)], 'mermer')
    for j in range(k):                                                   # petek katları
        r0, r1 = rr(j), rr(j + 1); z = z0 + dz * j
        for i, ((x, u), (x2, u2)) in enumerate(zip(ns, ns[1:])):
            A = [(x * r0, W + .02 + u * r0 * .98), (x2 * r0, W + .02 + u2 * r0 * .98)]; B = [(x * r1, W + .02 + u * r1 * .98), (x2 * r1, W + .02 + u2 * r1 * .98)]; M2 = ((A[0][0] + A[1][0]) / 2, (A[0][1] + A[1][1]) / 2)
            m.poly([(*A[0], z), (*A[1], z), (*B[1], z + dz), (*B[0], z + dz)], 'yaldiz' if j % 3 == 2 else 'silme'); m.poly([(*A[0], z), (*B[0], z + dz), (M2[0] * .97, M2[1] - .05, z + .02)], 'mermer') if m.lod == 0 else None
    e = 1.35; y1, y2 = W - .1, W + 1.05; Q = lambda *p: m.poly(list(p), 'silme'); Q((-e, y2, 3), (e, y2, 3), (e, y2, 6.6), (-e, y2, 6.6)); Q((-e, y1, 3), (-e, y2, 3), (-e, y2, 6.6), (-e, y1, 6.6)); Q((e, y2, 3), (e, y1, 3), (e, y1, 6.6), (e, y2, 6.6)); Q((-e, y1, 6.6), (-e, y2, 6.6), (e, y2, 6.6), (e, y1, 6.6)[::1])
    m.box(-7.0, W - 2.6, 0, 7.0, W, .16, 'mermer', mat_ust='hali')
def giris(m):
    p0, p1 = (R, -W), (-R, -W); AL = [s * x for s in (-1, 1) for x in (8.6, 11.6)]
    m.duvar(p0, p1, 0, 7.4, 'tas', [Op(R, 0, 3.6, 7.0, 'sivri', derin=1.3, dolgu='mermer', kemer=('serit', .5, .05), ic='mermer')] + [Op(R + x, 1.2, 1.4, 2.6, 'dik', dolgu=None, cerceve=('silme', .22, .05), ic='silme') for x in AL], kalin=1.1)
    for x in AL:
        with m.at(-x, -W, 1.2, 180): sebeke(m, 1.4, 2.6, .8, 4, 6, yay=False, mat='demir', k=.045)
    with m.at(0, -W - 1.24, 0, 180): m.poly([(-1.15, 0, 0), (1.15, 0, 0), (1.15, 0, 4.0), (-1.15, 0, 4.0)], 'kapi', [(0, 0), (1, 0), (1, 1), (0, 1)]); m.box(-1.45, -.12, 0, -1.15, 0, 4.3, 'silme'); m.box(1.15, -.12, 0, 1.45, 0, 4.3, 'silme'); m.box(-1.45, -.12, 4.0, 1.45, 0, 4.35, 'silme', alt=True); m.poly([(-1.2, -.05, 4.5), (1.2, -.05, 4.5), (1.2, -.05, 5.4), (-1.2, -.05, 5.4)], 'yazit', [(0, 0), (2.4, 0), (2.4, 1), (0, 1)])
    PEN = [(0, 9.6, 2.6, 5.2), (-3.9, 9.6, 1.9, 4.4), (3.9, 9.6, 1.9, 4.4), (-10, 9.0, 1.5, 4.2), (10, 9., 1.5, 4.2), (0, 17.0, 1.6, 3.6), (-3.4, 17., 1.4, 3.2), (3.4, 17., 1.4, 3.2), (0, 23.1, 1.3, 2.7), (-2.4, 23., 1.1, 2.), (2.4, 23., 1.1, 2.)]
    _ustu(m, p0, p1, [pen(R - x, z - 7.4, w, h) for x, z, w, h in PEN], 7.4)
    for x, z, w, h in PEN:
        with m.at(x, -W, z, 180): sebeke(m, w, h, .8, 3, 5)
    for s in (-1, 1): x = s * 6.35; m.box(x - .55, -W, 0, x + .55, -W + .7, 21.2, 'tas'); m.silme([(x + .55, -W), (x + .55, -W + .7), (x - .55, -W + .7), (x - .55, -W)], 16.6, SIL, 'mukarnas', kapali=False)
    for a, c in ((-R, -6.9), (6.9, R)): m.silme([(c, -W), (a, -W)], 16.6, SIL, 'mukarnas', kapali=False)
    # giriş mahfili: iki yanda, sütunlar üstünde
    for s in (-1, 1):
        a, c = sorted((s * 6.9, s * R)); y = -W + 3.6; arkad(m, (c, y), (a, y), 2, 3.6, 5.5, .30, .4); m.poly([(a, -W, 5.7), (c, -W, 5.7), (c, y - .02, 5.7), (a, y - .02, 5.7)], 'ahsap'); m.poly([(a, -W, 5.35), (c, -W, 5.35), (c, y, 5.35), (a, y, 5.35)][::-1], 'ahsap'); korkuluk(m, (c, y - .12), (a, y - .12), 5.7); e = s * 6.9; m.box(min(e, e - s * .02), -W, 5.35, max(e, e - s * .02), y, 5.72, 'silme')
# ---------------------------------------------------------------- döşeme ve eşya
def doseme(m):
    n = 5; a, c = XD / n, W / n
    for i in range(n):
        for j in range(n): q = [(a * i, c * j), (a * i + a, c * j), (a * i + a, c * j + c), (a * i, c * j + c)]; m.poly([(*p, 0) for p in q], 'hali', q)
def minber(m):
    """Mermer minber; kapısı −Y'de, köşkü +Y'de. Yerel sıfır kapının önü."""
    L = 6.6; H = 4.9; w = .62; n = 18
    for i in range(n): y = .5 + (L - 1.6 - .5) * i / n; z = H * (i + 1) / n; m.box(-w + .1, y, 0, w - .1, y + (L - 2.1) / n + .01, z, 'mermer', mat_ust='kirmizi')
    for s in (-1, 1):
        x = s * w; P = [(.3, 0), (L, 0), (L, H + .1), (L - 1.5, H + .1), (.3, .35)]; q = [(x, y, z) for y, z in P]; m.fill(q if s > 0 else q[::-1], 'mermer'); q = [(x - s * .1, y, z) for y, z in P]; m.fill(q[::-1] if s > 0 else q, 'mermer')
        K = [(.35, .45), (L - 1.5, H + .2), (L - 1.5, H + 1.15), (.35, 1.4)]; q = [(x + s * .02, y, z) for y, z in K]; m.poly(q if s > 0 else q[::-1], 'kafes-m', [(y, z) for y, z in K][::(1 if s > 0 else -1)]); q = [(x - s * .1, y, z) for y, z in K]; m.poly(q[::-1] if s > 0 else q, 'kafes-m')
        g = lambda u, v, d, s=s, x=x: (x + s * -d, u, v); r = [(1.7, .5), (L - .45, .5), (L - .45, 2.0), (L - 1.6, 4.1)]; m.boru([(x, .3, .45), (x, L - 1.5, H + .18)], .07, 'silme', 6); m.boru([(x, .3, 1.42), (x, L - 1.5, H + 1.2)], .06, 'yaldiz', 6)
        kus(m, g, [((2.3, .3), (2.1, .15)), ((L - 1.7, .3), (L - 1.55, .15)), ((L - 1.7, 3.55), (L - 1.55, 3.95)), ((2.3, .3), (2.1, .15))][::(1 if s < 0 else -1)], 'silme', .04)
        with m.at(x + s * .03, 3.9, 1.25, 90 if s > 0 else -90): _disk(m, .62, 'cini-yazi')
        for k in range(3):                                               # köşk altı kemer
            pass
    # kapı
    for s in (-1, 1): m.box(s * w - .1, 0, 0, s * w + .1, .3, 2.9, 'mermer')
    m.box(-w - .1, 0, 2.55, w + .1, .3, 3.1, 'mermer', alt=True); m.fill([(-w - .14, 0, 3.1), (w + .14, 0, 3.1), (.35, 0, 3.55), (0, 0, 4.0), (-.35, 0, 3.55)], 'yaldiz'); m.fill([(-w - .14, .3, 3.1), (w + .14, .3, 3.1), (.35, .3, 3.55), (0, .3, 4.0), (-.35, .3, 3.55)][::-1], 'yaldiz')
    m.poly([(-.5, .02, 2.62), (.5, .02, 2.62), (.5, .02, 3.02), (-.5, .02, 3.02)][::1], 'yazit', [(0, 0), (1.2, 0), (1.2, 1), (0, 1)]) if False else None
    # köşk
    y0 = L - 1.4
    for x in (-w, w):
        for y in (y0, L - .1): m.torna([(.09, H), (.07, H + .15), (.065, H + 2.2), (.1, H + 2.4)], 8, 'yesil') if False else m.box(x - .07, y - .07, H, x + .07, y + .07, H + 2.4, 'mermer')
    m.box(-w - .15, y0 - .15, H + 2.4, w + .15, L + .05, H + 2.75, 'yaldiz', alt=True); c = [(0, (y0 + L) / 2 - .05)][0]; o = lambda r, z: [(r * cos(TAU * i / 8 + .39), c[1] + r * sin(TAU * i / 8 + .39), z) for i in range(8)]
    m.loft([o(.62, H + 2.75), o(.60, H + 3.4)], 'mermer'); m.loft([o(.78, H + 3.4), o(.06, H + 6.4)], 'kulah')
    with m.at(0, c[1], H + 6.35): m.torna([(.05, 0), (.13, .12), (.05, .25), (.09, .34), (.03, .45), (.01, .9)], 8, 'yaldiz')
def mahfil(m, X=3.6, Y=5.0, Z=2.7, kaf=False):
    """Sütunlar üstünde mermer sahanlık; köşesi (0, 0). kaf: kafesli (hünkâr mahfili)."""
    nx, ny = 2, 3
    P = [(X * i / nx, y) for i in range(nx + 1) for y in (0, Y)] + [(x, Y * j / ny) for j in range(1, ny) for x in (0, X)]
    for i, (x, y) in enumerate(P): m.sutun(min(max(x, .16), X - .16), min(max(y, .16), Y - .16), 0, Z - .5, .26, 'mukarnas', 'porfir' if kaf else 'mermer', mat_baslik='mermer', mat_kaide='mermer', n=10 if m.lod == 0 else None, abak=.36)
    K = [((0, 0), (X, 0), nx), ((X, 0), (X, Y), ny), ((X, Y), (0, Y), nx), ((0, Y), (0, 0), ny)]
    for p, q, n in K: L = hypot(q[0] - p[0], q[1] - p[1]); e = L / n; m.duvar(p, q, Z - .52, Z, 'mermer', [Op(e * (i + .5), 0, e - .42, .42, 'basik', dolgu=None, basik=.22, kemer=('serit', .1, .02), ic='mermer') for i in range(n)], kalin=.3, arka=True)
    m.box(-.08, -.08, Z, X + .08, Y + .08, Z + .16, 'silme', alt=True, mat_ust='hali'); m.poly([(.3, .3, Z - .01), (.3, Y - .3, Z - .01), (X - .3, Y - .3, Z - .01), (X - .3, .3, Z - .01)], 'ahsap')
    for p, q, n in K:
        korkuluk(m, p, q, Z + .16, .75)
        if kaf: L = hypot(q[0] - p[0], q[1] - p[1]); m.duvar(p, q, Z + 1.0, Z + 2.9, 'yaldiz', [Op(L / n * (i + .5), .12, L / n - .2, 1.6, 'dik', derin=.03, dolgu='kafes') for i in range(n)], kalin=.08, arka=True)
    if not kaf: m.box(X - .7, Y - .02, 0, X, Y + .02, .02, 'ahsap'); [m.box(X - .75, Y + .1 + .28 * i, 0, X, Y + .1 + .28 * (i + 1), (Z + .16) * (1 - (i + 1) / 9), 'ahsap') for i in range(8)]
def kursu(m):
    m.box(-.6, -.6, 0, .6, .6, .1, 'ahsap'); m.cevre(dikd(-.55, -.55, .55, .55), .1, 1.5, 'kafes'); m.box(-.62, -.62, 1.5, .62, .62, 1.58, 'ahsap', alt=True, mat_ust='kirmizi')
    for s in (-1, 1): m.box(s * .6 - .03, -.6, 1.58, s * .6 + .03, .6, 2.05, 'ahsap')
    m.box(-.6, .55, 1.58, .6, .61, 2.35, 'ahsap'); [m.box(-.35, -.62 - .26 * (i + 1), 0, .35, -.62 - .26 * i, 1.5 * (1 - (i + 1) / 6), 'ahsap') for i in range(5)]
def halka(Rr, n, zk, yum=0):
    """Kandil halkası: alev kotu 0; demir çember, zincirler zk'de toplanır."""
    def k(m):
        N_ = 72 if m.lod == 0 else 24; m.torna([(Rr - .022, .10), (Rr + .022, .10), (Rr + .022, .145), (Rr - .022, .145), (Rr - .022, .10)], N_, 'demir', en_az=20, sade=0); c = 8 if Rr > 3 else 6
        for i in range(c): a = TAU * i / c; m.boru([(Rr * cos(a), Rr * sin(a), .13), (.05 * cos(a), .05 * sin(a), zk)], .012, 'demir', n=4)
        if m.lod == 2: return
        for i in range(n):
            a = TAU * (i + .5) / n
            with m.at(Rr * cos(a), Rr * sin(a)): m.torna([(.014, -.19), (.035, -.13), (.045, -.05), (.036, -.01), (.052, .045), (.045, .045)], 7, 'cam', sade=.004); [m.boru([(.045 * cos(t), .045 * sin(t), .04), (0, 0, .13)], .003, 'demir', 3) for t in (0, 2.1, 4.2)] if Rr < 0 else None
        for i in range(yum):
            a = TAU * (i + .25) / yum
            with m.at(Rr * cos(a), Rr * sin(a), .46): m.torna([(.01, -.105), (.05, -.08), (.075, -.02), (.07, .04), (.035, .09), (.01, .1)], 10, 'yumurta', sade=.004); m.boru([(0, 0, -.12), (0, 0, -.32)], .004, 'demir', 3)
    return k
def zincir(L):
    def k(m): m.boru([(0, 0, 0), (0, 0, L)], .022, 'demir', 4); m.torna([(.03, -.1), (.16, 0), (.03, .12)], 10, 'yaldiz', sade=.004)
    return k
def rahle(m):
    """Açık rahle ve üstünde açık mushaf."""
    for s in (-1, 1):
        A = [(-.24 * s, 0), (.24 * s, .42)]; d = .018
        for y0, y1 in ((-.19, .19),):
            q = [(A[0][0], y0, A[0][1]), (A[1][0], y0, A[1][1]), (A[1][0], y1, A[1][1]), (A[0][0], y1, A[0][1])]; m.poly(q if s < 0 else q[::-1], 'ahsap'); q = [(x + s * 0, y, z - .025) for x, y, z in q]; m.poly(q[::-1] if s < 0 else q, 'ahsap')
        q = [(0.005 * s, -.15, .245), (.2 * s, -.15, .40), (.2 * s, .15, .40), (0.005 * s, .15, .245)]; m.poly(q if s > 0 else q[::-1], 'sayfa', [(0, 0), (1, 0), (1, 1), (0, 1)][::(1 if s > 0 else -1)])
def merdiven(m, H=2.0):
    """İki ayaklı ahşap merdiven; tepesinde basılacak tahta (z = H)."""
    for t in (-1, 1):
        for x in (-.3, .3): m.boru([(x * 1.15, t * .72, 0), (x, t * .1, H)], .035, 'ahsap', 6)
        for i in range(1, 7): q = i / 7; m.boru([(-.33, t * (.72 - .62 * q), H * q), (.33, t * (.72 - .62 * q), H * q)], .024, 'ahsap', 6)
    m.box(-.36, -.22, H - .02, .36, .22, H + .03, 'ahsap', alt=True); m.boru([(.33, -.45, .85), (.33, .45, .85)], .012, 'demir', 4)
def samdan(m): m.torna([(.34, 0), (.36, .06), (.26, .16), (.09, .24), (.06, .5), (.1, .7), (.05, .9), (.05, 1.2), (.16, 1.34), (.16, 1.42)], 16, 'yaldiz', ust=True); m.torna([(.11, 1.42), (.10, 2.5)], 12, 'yumurta', ust=True)
MAT.update({'kirmizi': ('bez', dict(renk='#7C1F1D')), 'kafes-m': ('kafes', dict(renk='#DDD6C6', n=9, cam='#6E675A')), 'yazit': ('su-kusak', dict(zemin='#1F3B66')), 'kulah': ('kursun', dict(renk='#5C7A6C')), 'sayfa': ('stuko', dict(renk='#EFE6CF', leke=.04, seed=3)), 'gobek': ('su-kubbe', dict(sur=2)), 'dilim': ('su-kusak', dict(zemin='#8A4434')), 'yuvarlak': ('su-yuvarlak', {}), 'cini-yazi': ('su-yuvarlak', dict(metin='بسم الله|الرحمن الرحيم', zemin='#24478A', yazi='#EDE7D8', kenar='#3E9AA6'))})
B9 = (60000, 30000, 20000); ayna = lambda f: (lambda m: _ay(m, f))
def _ay(m, f):
    with m.at(ayna=True): f(m)
AD = ['الله', 'محمد', 'أبو بكر', 'عمر']
L = [('yan', yan), ('ceyrek-a', ceyrek), ('ceyrek-b', ayna(ceyrek)), ('kubbe', kubbe), ('tepe', tepe), ('yarim', yarim), ('kible', kible), ('giris', giris), ('doseme', doseme), ('minber', minber), ('mahfil', mahfil), ('hunkar', lambda m: mahfil(m, 6.0, 5.6, 2.9, True)), ('kursu', kursu), ('halka-buyuk', halka(9.4, 72, 7.5, 12)), ('halka-orta', halka(6.2, 48, 5.6, 8)), ('halka-kucuk', halka(3.0, 24, 3.4, 6)), ('zincir', zincir(38.)), ('zincir-kisa', zincir(13.)), ('rahle', rahle), ('samdan', samdan), ('merdiven', merdiven)]
ISIK = {'cam-mavi': ([.06, .20, .95], 1.7), 'cam-kir': ([.85, .05, .035], 1.6), 'cam-sari': ([1., .50, .08], 1.7), 'cam-yes': ([.04, .55, .20], 1.4), 'cam-ak': ([.9, .92, .85], 1.5), 'cam': ([1., .66, .34], .32)}
def isikli(f, tablo):
    """GLB'nin JSON'una ışıma yazar (glb.mjs `isik` olarak okur)."""
    import json, struct
    b_ = f.read_bytes(); n = struct.unpack('<I', b_[12:16])[0]; j = json.loads(b_[20:20 + n]); de = 0
    for m in j['materials']:
        ad = m['name'].split('.')[0]
        if ad in tablo: m['emissiveFactor'] = tablo[ad][0]; m['extensions'] = {'KHR_materials_emissive_strength': {'emissiveStrength': tablo[ad][1]}}; de = 1
    if not de: return
    j['extensionsUsed'] = sorted({*j.get('extensionsUsed', []), 'KHR_materials_emissive_strength'}); y = json.dumps(j, separators=(',', ':')).encode(); y += b' ' * (-len(y) % 4); g = b_[20 + n:]; f.write_bytes(struct.pack('<III', 0x46546C67, 2, 20 + len(y) + len(g)) + struct.pack('<II', len(y), 0x4E4F534A) + y + g)
if __name__ == '__main__':
    MD = [dict(id=i, ad=f'Süleymaniye içi, {i}', kur=b(k), butce=B9) for i, k in L] + [dict(id=f'pandantif-{i + 1}', ad=f'Süleymaniye içi, pandantif {i + 1}', kur=b(pandantif, {'yuvarlak': ('su-yuvarlak', dict(metin=a))}), butce=B9) for i, a in enumerate(AD)]
    uret(__file__, MD)
    if '--hizli' not in sys.argv:
        for f in Path(__file__).resolve().parent.glob('*.glb'): isikli(f, ISIK)
