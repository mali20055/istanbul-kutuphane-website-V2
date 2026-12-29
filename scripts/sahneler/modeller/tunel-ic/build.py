"""Tünel, Karaköy (Galata) istasyonunun içi, 17 Ocak 1875: hol kabuğu, tünel boğazı ve vagonlar.
Ölçü: tünel 6,7 m en × 4,9 m yükseklik, iki hat, araç eni 2,40 m (Gavand 1876 kesiti); hol yan duvarı ~4,7 m, camlı beşik dam. Peron düzeni ve süs temsilî.
Eksen: X doğu, +Y kuzey (tünel yönü, three'de −Z), Z yukarı; peron üstü 0, ray üstü −1,0. Vagonların kendi sıfırı ray üstüdür."""
from math import sin, cos, pi, sqrt, asin, hypot
from ist3d import uretim
from ist3d.model import Op
from coklu import uret
W, YG, YK = 8.4, -14.0, 13.0                      # yarı en, güney ve kuzey duvarı
PK, PG = 2.62, -11.5                              # peron kenarı (x), güney geçidinin kenarı (y)
YT, RY, HX = -1.15, -1.0, 1.31                    # yatak kotu, ray üstü, hat ekseni
SK, MH, XC = 4.7, 7.35, 2.15                      # saçak, mahya, aydınlık bandının yarı eni
R, KM, YO = 3.35, 3.9, 13.0 + 1.1                 # tünel yarıçapı, kemer tepesi, tuğla tünelin başladığı yer
ISIK = {'cam-gun': (.86, .93, 1., 1.5), 'cam-sicak': (1., .72, .42, 1.1), 'opal': (1., .74, .42, 7.), 'tavan-isik': (1., .68, .4, .16)}
MAT = {
 'siva': ('siva-kirec', dict(renk='#D6C8AC', leke=.05)), 'siva-alt': ('siva-kirec', dict(renk='#7C7A66', leke=.05)), 'sus': ('mermer-beyaz', dict(renk='#CFC4AE', guc=.3)), 'tas': ('kesme-tas-iri', dict(tas='#B9AC94')), 'tas2': ('kesme-tas', dict(tas='#B4A88F')),
 'peron': ('mermer-doseme', dict(renk='#A59C8B', guc=.35, rough=.75)), 'kenar': ('mermer-beyaz', dict(renk='#BDB19B', guc=.4)), 'yatak': ('cakil', dict(renk='#6B6154')), 'tugla': ('tugla-1890', dict(tugla='#80523F', harc='#9A8A78')),
 'demir': ('demir', dict(renk='#2F3133')), 'demir-y': ('demir-boyali', dict(renk='#3C4C44')), 'ray': ('demir', dict(renk='#77706A', rough=.35)), 'traves': ('ahsap', dict(renk='#4A3A2C')), 'kablo': ('demir', dict(renk='#5A554E')), 'dam': ('ahsap-boyali', dict(renk='#BFB192')), 'kiris': ('ahsap', dict(renk='#6A5138')),
 'gv': ('ahsap', dict(renk='#5E3521', rough=.45)), 'gvk': ('ahsap', dict(renk='#4A2A1B', rough=.45)), 'krem': ('ahsap-boyali', dict(renk='#CDB684', rough=.5)), 'dos': ('ahsap', dict(renk='#7A6248')), 'kafes': ('ahsap', dict(renk='#7B5232', rough=.55)), 'tavan': ('ahsap-boyali', dict(renk='#D8CCB2')), 'catir': ('siva', dict(renk='#6A6E6C', leke=.05)),
 'kadife': ('bez', dict(renk='#7A2420')), 'kirmizi': ('bez', dict(renk='#8E1F1B', leke=.04)), 'pirinc': ('yaldiz', dict(renk='#C99B45')), 'kapi': ('ahsap', dict(renk='#5B4028')), 'cam-gun': ('siva', dict(renk='#DDE4E6', leke=.02)), 'cam-sicak': ('siva', dict(renk='#E8D6B4', leke=.02)), 'opal': ('siva', dict(renk='#F2E2C4', leke=.0)), 'tavan-isik': ('ahsap-boyali', dict(renk='#D8CCB2')),
 'yesil': ('siva', dict(renk='#3F5229', leke=.35, iki_yuz=True)), 'albayrak': ('bez', dict(renk='#A3201C', leke=.04, iki_yuz=True)), 'ay': ('siva', dict(renk='#EFE9DD', leke=.02, iki_yuz=True)), 'kadran': ('siva', dict(renk='#EFE8D8', leke=.02)), 'siyah': ('siva', dict(renk='#1C1A18', leke=.02, iki_yuz=True)), 'deri': ('bez', dict(renk='#D9CDB4', leke=.03)), 'mavi': ('siva', dict(renk='#23395B', leke=.03))}
_yay = Op.yay; Op.yay = lambda s, w, h, n: _yay(s, w, h, max(n, 10) if n > 3 else n)      # göz hizasında kemerler yuvarlak dursun
_eski = uretim._malzeme
def _malzeme(anahtar, lod, over):                 # ışık veren yüzeyler (gün camı, opal küre): kitte emisyon yok
    mt, tile, iki = _eski(anahtar, lod, over)
    if anahtar in ISIK: r, g, b, k = ISIK[anahtar]; n = mt.node_tree.nodes['Principled BSDF']; n.inputs['Emission Color'].default_value = (r, g, b, 1); n.inputs['Emission Strength'].default_value = k
    return mt, tile, iki
uretim._malzeme = _malzeme
import contextlib
@contextlib.contextmanager
def duvarda(m, p0, p1, z=0):
    """Duvar çerçevesi: yerel x duvar boyunca (içeriden bakınca soldan sağa), −y odaya, +y duvarın içine."""
    from math import atan2, degrees
    with m.at(*p0, z, degrees(atan2(p1[1] - p0[1], p1[0] - p0[0]))): yield hypot(p1[0] - p0[0], p1[1] - p0[1])
def basla(m, kucuk=False):
    m.over = MAT; m.izgara = 0
    if kucuk: m.lod = 0                            # küçük eşya her düzeyde aynı ağ

# ------------------------------------------------------------------ hol
def yuk_dam(x): return SK + (MH - SK) * (1 - abs(x) / W)
PENC = dict(w=1.75, h=2.45, v=1.55)
def pencere(m, u, w=1.75, v=1.55, h=2.45, cam='cam-gun', nx=3, ny=4):
    """Basık kemerli pencerenin demir kayıtları (cam ve söve duvarın açıklığında)."""
    o = Op(u, v, w, h, 'basik', basik=.16); d = .2; f = .16 * w; Rk = (w * w / 4 + f * f) / (2 * f); tepe = lambda x: v + h - f + sqrt(max(0, Rk * Rk - x * x)) - (Rk - f)
    for i in range(nx + 1): x = -w / 2 + w * i / nx; m.box(u + x - .022, d - .03, v, u + x + .022, d, tepe(min(abs(x), w / 2 - .02)), 'demir-y', ust=False)
    for i in range(ny + 1): z = v + (h - f) * i / ny; m.box(u - w / 2, d - .025, z - .018, u + w / 2, d, z + .018, 'demir-y')
def yan(m):
    """Bir yan duvar: yerelde güneyden kuzeye 27 m (batı duvarı); doğu duvarı aynanın aynısıdır."""
    basla(m); L = YK - YG; n = 7; g = L / n
    with duvarda(m, (0, 0), (L, 0)):
        ops = [Op(g * (i + .5), 1.55, 1.75, 2.45, 'basik', basik=.16, derin=.26, dolgu='cam-gun', cerceve=('sus', .17, .05), denizlik=('sus', .1, .09)) for i in range(n)]
        m.duvar((0, 0), (L, 0), 0, SK + .12, 'siva', ops)
        for i in range(n): pencere(m, g * (i + .5))
        m.box(0, -.05, 0, L, 0, 1.12, 'siva-alt'); m.box(0, -.075, 0, L, 0, .24, 'tas2'); m.box(0, -.09, 1.12, L, 0, 1.2, 'sus', alt=True)
        for i in range(n + 1):
            u = max(.3, min(L - .3, g * i)); m.box(u - .27, -.16, 0, u + .27, 0, SK - .25, 'siva'); m.box(u - .32, -.21, 0, u + .32, 0, .5, 'tas2'); m.box(u - .32, -.21, SK - .5, u + .32, 0, SK - .3, 'sus', alt=True)
            m.box(u - .2, -.42, SK - .3, u + .2, 0, SK - .02, 'sus', alt=True); m.box(u - .2, -.28, SK - .42, u + .2, 0, SK - .3, 'sus', alt=True)
        m.silme([(0, 0), (L, 0)], SK - .22, [(0, 0), (.07, .02), (.08, .1), (.16, .18), (.2, .24), (0, .24)], 'sus', kapali=False)
def bati(m):
    with m.at(-W, YG, 0, 90): yan(m)
def dogu(m):
    with m.at(W, YG, 0, 90, ayna=False), m.at(0, 0, 0, 0, s=(1, -1, 1)): yan(m)
def tavan(m):
    """İki eğim: saçaktan aydınlığa ahşap kaplama, ortada demir kayıtlı camlı bant (camı hava kadar saydam: yalnız kayıtları var)."""
    basla(m); a, b = YG - .1, YK + .1; zc = yuk_dam(XC); k = hypot(W - XC, zc - SK)
    for s in (-1, 1):
        P = [(s * (W + .05), a, SK), (s * (W + .05), b, SK), (s * XC, b, zc), (s * XC, a, zc)]; uv = [(a, 0), (b, 0), (b, k), (a, k)]
        for i in range(9):
            y0, y1 = a + (b - a) * i / 9, a + (b - a) * (i + 1) / 9; q = [(s * (W + .05), y0, SK), (s * (W + .05), y1, SK), (s * XC, y1, zc), (s * XC, y0, zc)]; u = [(y0, 0), (y1, 0), (y1, k), (y0, k)]
            m.poly(q if s < 0 else q[::-1], 'dam', u if s < 0 else u[::-1])
        m.box(min(s * XC, s * (XC + .16)), a, zc - .22, max(s * XC, s * (XC + .16)), b, zc + .1, 'demir-y', alt=True)
        for j in (.33, .66): x = s * (XC + (W - XC) * j); z = yuk_dam(x); m.box(x - .06, a, z - .17, x + .06, b, z - .02, 'kiris', alt=True)
        n = 40
        for i in range(n + 1): y = YG + (YK - YG) * i / n; m.boru([(s * XC, y, zc + .06), (0, y, MH + .06)], .022, 'demir-y', n=4)
        m.boru([(s * XC * .5, a, yuk_dam(XC * .5) + .05), (s * XC * .5, b, yuk_dam(XC * .5) + .05)], .03, 'demir-y', n=4)
    m.box(-.09, a, MH - .1, .09, b, MH + .1, 'demir-y', alt=True)
def makas(m):
    """Demir makas: açıklık 16,8 m, y = 0 düzleminde."""
    basla(m); D = 'demir-y'; z0 = SK - .02
    for s in (-1, 1):
        P = [(s * (W - .2), 0, SK - .06), (s * .1, 0, MH - .24)]; dx, dz = P[1][0] - P[0][0], P[1][2] - P[0][2]
        for yy in (-.07, .07):
            q = [(P[0][0], yy, P[0][2]), (P[1][0], yy, P[1][2]), (P[1][0], yy, P[1][2] + .2), (P[0][0], yy, P[0][2] + .2)]; k = (yy < 0) == (s < 0); m.poly(q if k else q[::-1], D)
        q = [(P[0][0], -.07, P[0][2]), (P[0][0], .07, P[0][2]), (P[1][0], .07, P[1][2]), (P[1][0], -.07, P[1][2])]; m.poly(q[::-1] if s > 0 else q, D)
        m.poly([(a, b, c + .2) for a, b, c in (q if s > 0 else q[::-1])], D)
        H = [(s * W * f, 0, SK + .1 + .55 * (1 - f) ** .8) for f in (.95, .62, .3)]
        m.boru([(s * (W - .3), 0, z0 + .06), (s * W * .36, 0, SK + .62)], .03, D, n=6); m.boru([(s * W * .36, 0, SK + .62), (s * .0, 0, SK + .62)], .026, D, n=6)
        for f in (.68, .36):
            x = s * W * f; zt = yuk_dam(x) - .12; zb = SK + .08 + (.54) * (.976 - f) / .616; m.box(x - .045, -.045, zb, x + .045, .045, zt, D, ust=False); m.torna([(.0, 0), (.07, .02), (.09, .07), (.05, .12), (0, .13)], 8, D) if False else None
        m.boru([(s * W * .36, 0, SK + .62), (s * W * .68, 0, yuk_dam(W * .68) - .1)], .022, D, n=5); m.boru([(s * W * .36, 0, SK + .62), (0, 0, MH - .15)], .022, D, n=5)
        # konsol kıvrımı
        m.boru([(s * (W - .1), 0, SK - .75), (s * (W - .28), 0, SK - .42), (s * (W - .62), 0, SK - .16), (s * (W - 1.05), 0, SK + .1)], .035, D, n=6)
    m.boru([(0, 0, SK + .62), (0, 0, MH - .1)], .024, D, n=5); m.torna([(0, SK + .5), (.05, SK + .53), (.075, SK + .6), (.05, SK + .68), (0, SK + .7)], 10, D)
def halka_tas(m, cx, cz, r, en, y, d, n, a0=0, a1=180, mat='tas2'):
    """Kemer taşları: teker teker, biri öbüründen biraz taşkın."""
    for i in range(n):
        a, b = a0 + (a1 - a0) * (i + .06) / n, a0 + (a1 - a0) * (i + .94) / n; orta = i == n // 2; e = en * (1.32 if orta else 1.0 if i % 2 else .86); dd = d * (1.7 if orta else 1. if i % 2 else .8); k = 3
        T = [a + (b - a) * j / k for j in range(k + 1)]; P = lambda q, t, yy: (cx + q * cos(t * pi / 180), yy, cz + q * sin(t * pi / 180))
        for t0, t1 in zip(T, T[1:]):
            m.poly([P(r, t0, y - dd), P(r + e, t0, y - dd), P(r + e, t1, y - dd), P(r, t1, y - dd)], mat); m.poly([P(r + e, t0, y - dd), P(r + e, t0, y), P(r + e, t1, y), P(r + e, t1, y - dd)], mat); m.poly([P(r, t0, y), P(r, t0, y - dd), P(r, t1, y - dd), P(r, t1, y)], mat)
        m.poly([P(r, a, y - dd), P(r, a, y), P(r + e, a, y), P(r + e, a, y - dd)], mat); m.poly([P(r, b, y), P(r, b, y - dd), P(r + e, b, y - dd), P(r + e, b, y)], mat)
def kuzey(m):
    """Tünel ağzının duvarı: taş kemer, üstünde silme ve madalyon çelengi; arkasında 1,1 m taş boğaz."""
    basla(m); o = Op(W, 0, 2 * R, KM - YT, 'kemer', dolgu=None, ic='tas'); o.dilim = 28; m.izgara = 3
    m.duvar((-W, YK), (W, YK), YT, SK, 'siva', [o], kalin=1.1, tepe=[(W, MH + .15)]); m.izgara = 0
    halka_tas(m, 0, KM - R, R, .62, YK, .13, 23)
    for s in (-1, 1):
        for i in range(2): x0, x1 = sorted((s * R, s * (R + (.62 if i else .5)))); m.box(x0, YK - (.13 if i else .1), 0 + i * .3 if i else -.0, x1, YK, .28 + i * .27, 'tas2')
        x0, x1 = sorted((s * (R + .62), s * W)); m.box(x0, YK - .05, 0, x1, YK, 1.12, 'siva-alt'); m.box(x0, YK - .075, 0, x1, YK, .24, 'tas2'); m.box(x0, YK - .09, 1.12, x1, YK, 1.2, 'sus', alt=True)
        x0, x1 = sorted((s * (W - .75), s * W)); m.box(x0, YK - .16, 0, x1, YK, SK - .3, 'siva'); m.box(x0 - .05, YK - .21, SK - .5, x1 + .05, YK, SK - .28, 'sus', alt=True)
    m.silme([(-W, YK), (W, YK)], SK + .1, [(0, 0), (.08, .02), (.1, .12), (.2, .22), (.26, .3), (0, .3)], 'sus', kapali=False)
    with m.at(0, YK - .02, SK + 1.35, 0):         # saat: iki hattın üstünde
        r = .62; n = 32; C = [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n)) for i in range(n)]
        m.fill([(x, -.06, z) for x, z in C], 'kadran')
        for (a, b), (c, d) in zip(C, C[1:] + C[:1]):
            k = 1.18; m.poly([(a, -.12, b), (a * k, -.12, b * k), (c * k, -.12, d * k), (c, -.12, d)], 'pirinc'); m.poly([(a * k, -.12, b * k), (a * k, .02, b * k), (c * k, .02, d * k), (c * k, -.12, d * k)], 'pirinc'); m.poly([(a, -.06, b), (a, -.12, b), (c, -.12, d), (c, -.06, d)], 'pirinc')
        for i in range(12): t = pi * i / 6; u = (.05, .09)[i % 3 == 0]; m.poly([(sin(t) * .55 + cos(t) * .016, -.066, cos(t) * .55 - sin(t) * .016), (sin(t) * .55 - cos(t) * .016, -.066, cos(t) * .55 + sin(t) * .016), (sin(t) * (.55 - u) - cos(t) * .016, -.066, cos(t) * (.55 - u) + sin(t) * .016), (sin(t) * (.55 - u) + cos(t) * .016, -.066, cos(t) * (.55 - u) - sin(t) * .016)], 'siyah')
        for aci, l, w in ((325, .33, .026), (300, .47, .018)):
            t = aci * pi / 180; m.poly([(-cos(t) * w, -.072, sin(t) * w), (cos(t) * w, -.072, -sin(t) * w), (sin(t) * l, -.072, cos(t) * l)], 'siyah')
def guney(m):
    """Bilet holüne açılan duvar: iki kemerli kapı, ortada büyük camlı kemer."""
    basla(m); L = 2 * W; m.izgara = 3
    with duvarda(m, (W, YG), (-W, YG)):
        D = [(W - 5.5, 2.1, 3.5), (W + 5.5, 2.1, 3.5)]; ops = [Op(u, 0, w, h, 'kemer', derin=.4, dolgu='cam-sicak', cerceve=('sus', .22, .07)) for u, w, h in D] + [Op(W, 1.2, 3.6, 3.2, 'kemer', derin=.4, dolgu='cam-sicak', cerceve=('sus', .22, .07), denizlik=('sus', .1, .1))]
        m.duvar((0, 0), (L, 0), 0, SK, 'siva', ops, tepe=[(W, MH + .15)])
        for u, w, h in D:                         # iki kanat, üstü camlı
            for s in (-1, 1):
                a, b = sorted((u + s * .02, u + s * w / 2)); m.box(a, .22, 0, b, .28, 2.42, 'kapi')
                for z0, z1 in ((.15, 1.0), (1.12, 2.3)): m.box(a + .12, .2, z0, b - .12, .24, z1, 'kapi', alt=True); m.box(a + .18, .185, z0 + .06, b - .18, .24, z1 - .06, 'gvk', alt=True)
                m.boru([(u + s * .1, .19, 1.02), (u + s * .1, .13, 1.05), (u + s * .1, .13, 1.2), (u + s * .1, .19, 1.23)], .013, 'pirinc', n=5)
            m.box(u - w / 2, .18, 2.42, u + w / 2, .3, 2.54, 'kapi', alt=True)
            for i in range(1, 6): t = pi * i / 6; m.boru([(u, .24, 2.54), (u + 1.02 * cos(t), .24, 2.45 + 1.02 * sin(t))], .018, 'demir-y', n=4)
        for i in range(-3, 4): x = i * .52; m.box(W + x - .025, .25, 1.2, W + x + .025, .3, 1.2 + 1.4 + sqrt(max(0, 1.8 ** 2 - x * x)), 'demir-y', ust=False)
        for z in (1.2, 1.9, 2.6, 3.3): m.box(W - (1.78 if z < 2.7 else 1.62), .26, z - .02, W + (1.78 if z < 2.7 else 1.62), .3, z + .02, 'demir-y', alt=True)
        for a, b in ((0, D[0][0] - 1.27), (D[0][0] + 1.27, D[1][0] - 1.27), (D[1][0] + 1.27, L)): m.box(a, -.05, 0, b, 0, 1.0, 'siva-alt'); m.box(a, -.075, 0, b, 0, .24, 'tas2'); m.box(a, -.09, 1.0, b, 0, 1.08, 'sus', alt=True)
        m.silme([(0, 0), (L, 0)], SK + .1, [(0, 0), (.08, .02), (.1, .12), (.2, .22), (.26, .3), (0, .3)], 'sus', kapali=False)
def peron(m):
    """U biçimli peron, kenar taşı ve hat çukuru."""
    basla(m); K = .42; y1 = YK + 1.1
    for s in (-1, 1):
        for i in range(3):
            a, b = YG + (YK - YG) * i / 3, YG + (YK - YG) * (i + 1) / 3; m.poly([(s * W, a, 0), (s * W, b, 0), (s * (PK + K), b, 0), (s * (PK + K), a, 0)][::-1 if s > 0 else 1][::-1], 'peron') if False else m.box(min(s * W, s * (PK + K)), a, 0, max(s * W, s * (PK + K)), b, 0, 'peron', yan=False)
        x0, x1 = sorted((s * PK, s * (PK + K))); m.box(x0, PG - K, .0, x1, YK, .012, 'kenar'); m.box(*sorted((s * PK, s * (PK - .035)))[:1], PG, -.13, max(s * PK, s * (PK - .035)), YK, .012, 'kenar', alt=True)
        q = [(s * PK, PG, YT), (s * PK, y1, YT), (s * PK, y1, 0), (s * PK, PG, 0)]; m.poly(q if s < 0 else q[::-1], 'tas2')
        x0, x1 = sorted((s * PK, s * R)); m.box(x0, YK, YT, x1, y1, 0, 'tas2')
    m.box(-PK - K, YG, 0, PK + K, PG - K, 0, 'peron', yan=False); m.box(-PK - K, PG - K, 0, PK + K, PG, .012, 'kenar'); m.poly([(-PK, PG, YT), (PK, PG, YT), (PK, PG, 0), (-PK, PG, 0)][::-1], 'tas2')
    for i in range(4): a, b = PG + (y1 - PG) * i / 4, PG + (y1 - PG) * (i + 1) / 4; m.box(-PK, a, YT, PK, b, YT, 'yatak', yan=False)
    for s in (-1, 1):                              # hat sonu tamponları
        m.box(s * HX - 1.05, PG, -.62, s * HX + 1.05, PG + .22, -.28, 'traves', alt=True)
        for t in (-1, 1):
            with m.at(s * HX + t * .75, PG + .22, -.45, 0): m.boru([(0, 0, 0), (0, .16, 0)], .06, 'demir', n=8); m.boru([(0, .14, 0), (0, .19, 0)], .17, 'demir', n=12, uc=True)

# ------------------------------------------------------------------ tünel ve hat
def zy(y): d = max(0., y - YO); return .015 * d + .0001117 * d * d
def raylar(m, y0, y1, adim=3., traves=True, makara=True):
    n = max(1, round((y1 - y0) / adim))
    for i in range(n):
        a, b = y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n; za, zb = zy(a), zy(b)
        def cubuk(x0, x1, z0, z1, mat): 
            P = [[(x0, y, z0 + z), (x1, y, z0 + z), (x1, y, z1 + z), (x0, y, z1 + z)] for y, z in ((a, za), (b, zb))]
            for j, k in ((1, 2), (2, 3), (3, 0)): m.poly([P[0][j], P[1][j], P[1][k], P[0][k]], mat)
        for s in (-1, 1):
            for t in (-1, 1): x = s * HX + t * .735; cubuk(x - .035, x + .035, RY - .05, RY, 'ray'); cubuk(x - .012, x + .012, RY - .12, RY - .05, 'ray') if m.lod == 0 and y0 < 40 else None
            cubuk(s * HX - .05, s * HX + .05, RY - .055, RY - .03, 'kablo')
    if traves:
        y = y0 + .4
        while y < y1 - .1:
            for s in (-1, 1): z = zy(y); m.box(s * HX - 1.12, y - .11, YT - .02 + z, s * HX + 1.12, y + .11, RY - .115 + z, 'traves')
            y += .78
    if makara:
        y = y0 + 2.2
        while y < y1:
            for s in (-1, 1): z = zy(y); m.boru([(s * HX - .13, y, RY - .13 + z), (s * HX + .13, y, RY - .13 + z)], .07, 'demir', n=8, uc=True); m.box(s * HX - .19, y - .1, YT + z, s * HX - .14, y + .1, RY - .05 + z, 'demir'); m.box(s * HX + .14, y - .1, YT + z, s * HX + .19, y + .1, RY - .05 + z, 'demir')
            y += 4.7
def hol_hat(m): basla(m); raylar(m, PG + .3, YO, 26)
def tup(a0, a1, boru=True, orta=False):
    def kur(m):
        if orta:                                  # sıfırı parçanın ortası: ışık haritasında uzaklığına göre yer kaplasın
            with m.at(0, -(YO + (a0 + a1) / 2), 0): return tup(a0, a1, boru)(m)
        basla(m); y0, y1 = YO + a0, YO + a1; n = max(2, round((a1 - a0) / (3 if a1 < 70 else 6 if a1 < 130 else 11))); k = 28 if a1 < 40 else 20 if a1 < 130 else 12; zu = KM - R
        S = [(R, YT), (R, YT + .85), (R, zu)] + [(R * cos(pi * i / k), zu + R * sin(pi * i / k)) for i in range(1, k)] + [(-R, zu), (-R, YT + .85), (-R, YT)]; U = [0.]
        for (p, q), (u, v) in zip(S, S[1:]): U.append(U[-1] + hypot(u - p, v - q))
        for i in range(n):
            a, b = y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n; za, zb = zy(a), zy(b)
            for j in range(len(S) - 1):
                (p, q), (u, v) = S[j], S[j + 1]; m.poly([(p, a, q + za), (u, a, v + za), (u, b, v + zb), (p, b, q + zb)], 'tugla', [(a, U[j]), (a, U[j + 1]), (b, U[j + 1]), (b, U[j])])
            m.poly([(-R, a, YT + za), (R, a, YT + za), (R, b, YT + zb), (-R, b, YT + zb)], 'yatak')
            if a1 < 70:                           # kenarda dar kaldırım
                for s in (-1, 1):
                    x0, x1 = sorted((s * R, s * (R - .6))); P = [[(x0, y, YT + z), (x1, y, YT + z), (x1, y, YT + .3 + z), (x0, y, YT + .3 + z)] for y, z in ((a, za), (b, zb))]
                    for c, d in ((1, 2), (2, 3), (3, 0)): m.poly([P[0][c], P[1][c], P[1][d], P[0][d]], 'tas2')
        if boru and a1 < 130:                     # gaz borusu ve kelepçeleri
            m.boru([(-R * .985 + .08, y0 + (y1 - y0) * i / n, 1.35 + zy(y0 + (y1 - y0) * i / n)) for i in range(n + 1)], .035, 'demir', n=5)
        raylar(m, y0, y1, 3 if a1 < 70 else 6 if a1 < 130 else 11, traves=a1 < 70, makara=a1 < 40)
        if a1 > 300: z = zy(y1); m.poly([(-R, y1, YT + z), (R, y1, YT + z), (R, y1, KM + z), (-R, y1, KM + z)], 'siyah')
    return kur

# ------------------------------------------------------------------ vagonlar (sıfır: ray üstü, orta)
B, ZT, ZD, ZS = 1.2, .95, 1.05, 3.3               # yarı en, döşeme altı ve üstü, saçak
def sasi(m, y0, y1, A):
    m.box(-B + .12, y0, .72, B - .12, y1, ZT, 'demir', alt=True)
    for a in A:
        for s in (-1, 1):
            x = s * .735; r = .42; n = 20; P = [(r * cos(2 * pi * i / n), r + r * sin(2 * pi * i / n)) for i in range(n)]
            for yon in (-1, 1): m.fill([(x + yon * .055, a + (p if yon > 0 else -p), z) for p, z in P], 'demir')
            for (p, q), (u, v) in zip(P, P[1:] + P[:1]): m.poly([(x - .055, a + p, q), (x + .055, a + p, q), (x + .055, a + u, v), (x - .055, a + u, v)][::-1], 'ray')
            xx = s * .98; m.box(xx - .09, a - .17, .3, xx + .09, a + .17, .54, 'demir', alt=True)
            for t in (-1, 1): m.boru([(xx, a + t * .66, .76), (xx, a + t * .4, .58), (xx, a, .55)], .032, 'demir', n=5)
        m.boru([(-.8, a, .42), (.8, a, .42)], .05, 'demir', n=6)
    for s in (-1, 1):
        for y, t in ((y0, -1), (y1, 1)): m.boru([(s * .75, y, .84), (s * .75, y + t * .3, .84)], .05, 'demir', n=8); m.boru([(s * .75, y + t * .28, .84), (s * .75, y + t * .33, .84)], .16, 'demir', n=12, uc=True)
KAPI, PEN = (1.75, 5.0, 8.25), (.6, 2.84, 3.92, 6.09, 7.17, 9.4)
def bank(m, x0, x1, y0, y1, sirt, dos):
    """Yan duvar boyunca sıra; sirt: arkalığın olduğu x tarafı (−1/+1); dos: minder malzemesi."""
    n = max(1, round((y1 - y0) / 1.3)); a, b = x0, x1; sx = a if sirt < 0 else b
    m.box(a, y0, ZD + .36, b, y1, ZD + .42, 'gv', alt=True); m.box(a + .03, y0 + .02, ZD + .42, b - .02, y1 - .02, ZD + .49, dos)
    q = sorted((sx, sx - sirt * .06)); m.box(q[0], y0, ZD + .5, q[1], y1, ZD + .92, dos if dos == 'kadife' else 'kafes', alt=True)
    for i in range(n + 1): y = y0 + .03 + (y1 - y0 - .06) * i / n; m.box(a + .04, y - .03, ZD, b - .05, y + .03, ZD + .36, 'gvk')
def vagon(m, acik):
    """Yolcu arabası 10 m: iki yanı camsız kemerli pencere, kapılar yalnız +x yanında. acik: kanatlar açık (içine girilir)."""
    basla(m); L = 10.; h = ZS - ZT; tv = 'tavan' if acik else 'tavan-isik'
    sasi(m, -5, 5, (-2.5, 2.5)); m.box(-B, -5, ZT, B, 5, ZD, 'dos', alt=True)
    for s in (1, -1):
        p0, p1 = ((B, -5), (B, 5)) if s > 0 else ((-B, 5), (-B, -5)); U = (lambda u: u) if s > 0 else (lambda u: L - u)
        ops = [Op(U(u), 1.02, .78, 1.08, 'kemer', dolgu=None, cerceve=('krem', .05, .016)) for u in PEN] + [Op(U(u), .1 if s > 0 and acik else 1.02, 1.08 if s > 0 else .98, 2.02 if s > 0 and acik else 1.1, 'basik', basik=.2, dolgu=None, cerceve=('krem', .05, .016)) for u in KAPI]
        with duvarda(m, p0, p1, ZT):
            m.duvar((0, 0), (L, 0), 0, h, 'gv', sorted(ops, key=lambda o: o.u), kalin=.055, arka=True)
            m.box(0, -.03, -.02, L, 0, .1, 'gvk', alt=True); m.box(0, -.035, h - .2, L, 0, h, 'krem', alt=True); m.box(0, -.02, h - .24, L, 0, h - .2, 'gvk', alt=True)
            xs = sorted(U(u) for u in KAPI); par = [0] + [v for u in xs for v in (u - .6, u + .6)] + [L]
            for a, b in zip(par[::2], par[1::2]):  # pencere altı tablaları
                k = max(1, round((b - a) / 1.05))
                for i in range(k):
                    c, d = a + (b - a) * i / k + .07, a + (b - a) * (i + 1) / k - .07; m.box(c, -.014, .18, d, 0, .86, 'krem', alt=True); m.box(c + .035, -.022, .215, d - .035, 0, .825, 'gvk', alt=True)
                m.box(a, -.028, .92, b, 0, .985, 'krem', alt=True)
            if not (s > 0 and acik):
                for u in xs:                       # kapı kanadı kapalı
                    m.box(u - .56, -.02, .1, u - .53, 0, 2.05, 'krem'); m.box(u + .53, -.02, .1, u + .56, 0, 2.05, 'krem'); m.box(u - .5, -.03, .92, u + .5, 0, .985, 'krem', alt=True); m.box(u - .42, -.014, .2, u + .42, 0, .84, 'krem', alt=True); m.box(u - .38, -.022, .24, u + .38, 0, .8, 'gvk', alt=True); m.box(u + .3, -.07, .96, u + .44, -.03, .99, 'pirinc', alt=True)
            else:
                for u in xs:                       # dışa açık kanat: kapının güney yanına yaslı
                    a = u - 1.08 + .02; m.box(a, -.075, .12, a + .52, -.035, 1.0, 'gv', alt=True); m.box(a + .06, -.085, .2, a + .46, -.075, .9, 'krem', alt=True); m.box(u - .54, -.09, .09, u + .54, .05, .112, 'pirinc', alt=True)
    for s in (-1, 1):                              # alın duvarları
        p0, p1 = ((-B, -5), (B, -5)) if s < 0 else ((B, 5), (-B, 5))
        with duvarda(m, p0, p1, ZT):
            m.duvar((0, 0), (2 * B, 0), 0, h, 'gv', [Op(2 * B * k, 1.05, .52, .95, 'kemer', dolgu=None, cerceve=('krem', .045, .014)) for k in (.2, .5, .8)], kalin=.055, arka=True, tepe=[(B * 1.6, h + .22), (B, h + .3), (B * .4, h + .22)])
            m.box(0, -.03, h - .2, 2 * B, 0, h, 'krem', alt=True); m.box(0, -.03, -.02, 2 * B, 0, .1, 'gvk', alt=True)
            for k in range(3): m.box(.08 + k * .77, -.014, .18, .78 + k * .77, 0, .86, 'krem', alt=True); m.box(.115 + k * .77, -.022, .215, .745 + k * .77, 0, .825, 'gvk', alt=True)
    n = 12; H = [(B + .12, ZS - .02)] + [((B + .12) * cos(pi * i / n), ZS + .02 + .36 * sin(pi * i / n)) for i in range(1, n)] + [(-B - .12, ZS - .02)]; a, b = -5.18, 5.18; e = 0.
    for (p, q), (u, v) in zip(H, H[1:]): k = hypot(u - p, v - q); m.poly([(p, a, q), (p, b, q), (u, b, v), (u, a, v)], 'catir', [(a, e), (b, e), (b, e + k), (a, e + k)]); e += k
    for y, t in ((a, 1), (b, -1)):
        G = [(p, y, q) for p, q in H] + [(-B - .12, y, ZS - .08), (B + .12, y, ZS - .08)]; m.fill(G if t > 0 else G[::-1], 'krem')
    for s in (-1, 1): x0, x1 = sorted((s * (B + .12), s * B)); m.box(x0, a, ZS - .08, x1, b, ZS, 'krem', alt=True)
    m.box(-.42, -4.3, ZS + .3, .42, 4.3, ZS + .52, 'krem'); m.box(-.5, -4.4, ZS + .52, .5, 4.4, ZS + .56, 'catir', alt=True)       # fenerlik
    I = [((B - .05) * cos(pi * i / 10), ZS - .04 + .3 * sin(pi * i / 10)) for i in range(11)]; e = 0.
    for (p, q), (u, v) in zip(I, I[1:]): k = hypot(u - p, v - q); m.poly([(p, b - .2, q), (p, a + .2, q), (u, a + .2, v), (u, b - .2, v)], tv, [(b, e), (a, e), (a, e + k), (b, e + k)]); e += k
    for i in range(9):
        y = -4.6 + 9.2 * i / 8; J = [(p * .985, y, q - .02) for p, q in I]; m.boru(J, .028, 'gv', n=4)
    for s in (-1, 1): x0, x1 = sorted((s * (B - .056), s * (B - .1))); m.box(x0, -4.94, ZS - .16, x1, 4.94, ZS - .02, 'gv', alt=True)
    for y in (-3.3, 0, 3.3):                       # tavan lambası ve bacası
        with m.at(0, y, 0): m.torna([(.0, ZS - .3), (.07, ZS - .28), (.105, ZS - .2), (.1, ZS - .1), (.06, ZS - .04)], 12, 'opal'); m.torna([(.11, ZS - .12), (.12, ZS - .09), (.1, ZS + .1), (.02, ZS + .26)], 12, 'pirinc'); m.torna([(.13, ZS + .5), (.11, ZS + .62), (.05, ZS + .74), (.1, ZS + .78), (.02, ZS + .92), (0, ZS + .93)], 10, 'demir')
    ym = -1.62; xi = B - .055                      # bölme: birinci mevki güneyde
    zu = ZS - .05; m.box(-xi, ym - .025, ZD, -.12, ym + .025, zu, 'gv', alt=True); m.box(-xi, ym - .04, ZD + .95, -.12, ym + .04, ZD + 1.0, 'krem', alt=True); m.box(-.17, ym - .045, ZD, -.11, ym + .045, zu, 'gvk'); m.box(-.17, ym - .03, ZD + 2.02, xi, ym + .03, zu, 'gv', alt=True); m.box(xi - .06, ym - .045, ZD, xi, ym + .045, zu, 'gvk')
    for t in (-1, 1): Q = [(p, ym + t * .03, q) for p, q in I]; m.fill(Q if t < 0 else Q[::-1], 'gv')
    bank(m, -xi, -xi + .46, -4.9, ym - .06, -1, 'kadife'); bank(m, -xi, -xi + .46, ym + .06, 4.9, -1, 'kafes'); bank(m, xi - .42, xi, .66, 2.6, 1, 'kafes')
    for y in (-2.2, 1.4, 3.6): m.boru([(-.3, y, ZD), (-.3, y, ZS + .2)], .02, 'pirinc', n=6) if False else None
def platform(m, acik):
    """Önde (yokuş yukarı) giden açık araba: ayakta yolcu, araba ve hayvan için; yanları kafes, ucu kavisli."""
    basla(m); L, H = 9.5, 3.05; y0, y1 = -L / 2, L / 2; RR = 1.75; zt = lambda y: H if y < y1 - RR else ZD + .75 + (H - ZD - .75) * sqrt(max(0, 1 - ((y - y1 + RR) / RR) ** 2))
    sasi(m, y0, y1, (-2.4, 2.4)); m.box(-B, y0, ZT, B, y1, ZD, 'dos', alt=True); Y = [y0 + .05 + (L - .1) * i / 8 for i in range(9)]
    for s in (-1, 1):
        x = s * (B - .05); kapi = acik and s > 0
        for i, y in enumerate(Y): m.box(x - .05, y - .05, ZT, x + .05, y + .05, zt(y), 'gv')
        for z in [ZD + .06 + .155 * i for i in range(7)]:
            for a, b in (((y0, Y[1] - .05), (Y[2] + .05, y1)) if kapi else ((y0, y1),)): xx = s * (B - .01); m.box(min(xx, xx - s * .035), a, z, max(xx, xx - s * .035), b, z + .105, 'kafes', alt=True)
        for a, b in (((y0, Y[1] + .05), (Y[2] - .05, y1)) if kapi else ((y0, y1),)): m.box(x - .065, a, ZD + 1.12, x + .065, b, ZD + 1.19, 'krem', alt=True)
        m.box(s * B - .03, y0, ZT - .02, s * B + .02, y1, ZD + .02, 'gvk', alt=True)
        E = [(x, y0, H)] + [(x, y1 - RR + RR * sin(pi / 2 * i / 8), ZD + .75 + (H - ZD - .75) * cos(pi / 2 * i / 8)) for i in range(9)]; m.boru(E, .06, 'gv', n=6); m.boru([(x, y0, H - .45)] + [(x, q[1] - (.0 if i else 0), q[2] - .45) for i, q in enumerate(E[1:6])], .022, 'demir', n=5)
        for i in range(8):                         # dikmeler arasında kemercik
            a, b = Y[i], Y[i + 1]
            if b > y1 - RR: continue
            m.boru([(x, a + .04, H - .42), (x, a + .2, H - .16), (x, (a + b) / 2, H - .07), (x, b - .2, H - .16), (x, b - .04, H - .42)], .028, 'krem', n=4)
    for y, k in ((y1, 1), (y0, -1)):
        for z in [ZD + .06 + .155 * i for i in range(5 if k > 0 else 7)]: m.box(-B + .04, min(y - k * .05, y - k * .015), z, B - .04, max(y - k * .05, y - k * .015), z + .105, 'kafes', alt=True)
        m.box(-B, y - .06, ZD + (.75 if k > 0 else 1.12), B, y + .06, ZD + (.82 if k > 0 else 1.19), 'krem', alt=True)
    for y in (Y[2], Y[4], Y[0]): m.boru([(-B + .05, y, H), (-B * .5, y, H + .2), (0, y, H + .27), (B * .5, y, H + .2), (B - .05, y, H)], .04, 'gv', n=5)
    m.boru([(.62, y1 - .4, ZD), (.62, y1 - .4, ZD + 1.05)], .025, 'demir', n=6); m.boru([(.62 + .2 * cos(2 * pi * i / 12), y1 - .4 + .2 * sin(2 * pi * i / 12), ZD + 1.05) for i in range(13)], .018, 'pirinc', n=5); m.boru([(.42, y1 - .4, ZD + 1.05), (.82, y1 - .4, ZD + 1.05)], .012, 'pirinc', n=4)
    for s in (-1, 1):                              # uçta iki fener
        with m.at(s * .85, y1 + .12, ZD + .95): m.torna([(0, -.13), (.09, -.12), (.1, -.09)], 10, 'pirinc'); m.torna([(.075, -.09), (.095, 0), (.075, .09)], 10, 'opal'); m.torna([(.1, .09), (.09, .13), (.035, .2), (.05, .24), (0, .26)], 10, 'pirinc'); m.box(-.02, -.14, -.03, .02, -.06, .03, 'demir', alt=True)

# ------------------------------------------------------------------ küçük parçalar
def aplik(m):
    """Duvar kolunda gaz lambası; alev ve küre merkezi (0,0,0), duvar +y yönünde .62 m."""
    basla(m, True); m.torna([(.05, -.1), (.115, -.04), (.13, .03), (.1, .1), (.06, .14)], 14, 'opal'); m.torna([(.012, -.2), (.045, -.16), (.05, -.12), (.065, -.09)], 10, 'pirinc'); m.torna([(.06, .14), (.085, .145), (.03, .22), (.045, .25), (0, .28)], 10, 'pirinc')
    m.boru([(0, .62, -.42), (0, .4, -.46), (0, .16, -.4), (0, .03, -.26), (0, 0, -.16)], .017, 'pirinc', n=6); m.boru([(0, .6, -.12), (0, .44, -.16), (0, .36, -.3), (0, .42, -.42), (0, .5, -.36), (0, .46, -.28)], .011, 'pirinc', n=5)
    with m.at(0, .62, -.3): m.boru([(0, 0, 0), (0, -.04, 0)], .11, 'pirinc', n=12, uc=True)
def avize(m):
    """Makastan sarkan dört kollu gaz avizesi; küre merkezleri (±.55, 0, 0) ve (0, ±.55, 0), askısı 1,75 m."""
    basla(m, True); m.boru([(0, 0, -.25), (0, 0, 1.75)], .022, 'pirinc', n=6); m.torna([(0, -.42), (.03, -.38), (.09, -.3), (.1, -.24), (.04, -.16), (.03, -.02), (.055, .04), (.03, .1)], 12, 'pirinc')
    for k in range(4):
        with m.at(0, 0, 0, 90 * k):
            m.boru([(.04, 0, -.24), (.22, 0, -.36), (.44, 0, -.36), (.55, 0, -.2)], .015, 'pirinc', n=5); m.boru([(.03, 0, .3), (.3, 0, .06), (.36, 0, -.2), (.28, 0, -.3)], .009, 'pirinc', n=4)
            with m.at(.55, 0, 0): m.torna([(.045, -.1), (.105, -.04), (.12, .03), (.095, .1), (.055, .13)], 12, 'opal'); m.torna([(.012, -.2), (.045, -.15), (.055, -.1)], 8, 'pirinc'); m.torna([(.055, .13), (.075, .135), (.02, .2), (0, .22)], 8, 'pirinc')
def tunel_lamba(m):
    """Tünel duvarında boru üstünde küçük fener; duvar −x yönünde .22 m, (0,0,0) alev."""
    basla(m, True); m.torna([(.03, -.11), (.07, -.06), (.08, .02), (.05, .1)], 10, 'opal'); m.torna([(.05, .1), (.075, .11), (.02, .18), (0, .19)], 8, 'demir'); m.boru([(0, 0, -.11), (0, 0, -.18), (-.12, 0, -.26), (-.24, 0, -.28)], .014, 'demir', n=5)
def celenk(m):
    """Defne çelengi ve kırmızı kurdele (duvara asılı, −y'ye bakar); yarıçap .55."""
    basla(m, True); import random; r = random.Random(3); n = 84
    for i in range(n):
        t = 2 * pi * i / n; k = .5 + r.uniform(-.07, .07); a = t + (1 if sin(t) else -1) * .9 + r.uniform(-.5, .5); l, w = r.uniform(.15, .21), .035; y = -r.uniform(.02, .11); cx, cz = k * cos(t), k * sin(t); dx, dz = cos(a) * l / 2, sin(a) * l / 2; ox, oz = -sin(a) * w, cos(a) * w
        m.poly([(cx - dx, y, cz - dz), (cx + ox, y - .03, cz + oz), (cx + dx, y, cz + dz), (cx - ox, y + .01, cz - oz)], 'yesil')
    for s in (-1, 1): m.poly([(0, -.13, -.5), (s * .1, -.12, -.52), (s * .24, -.1, -1.0), (s * .1, -.1, -.96)][::s], 'kirmizi'); m.poly([(0, -.14, -.52), (s * .2, -.16, -.42), (s * .22, -.16, -.6)][::s], 'kirmizi')
def girland(m):
    """Yapraklı askı: 3,3 m açıklık, 0,55 m sarkık; duvar önünde (−y)."""
    basla(m, True); import random; r = random.Random(9); L, s = 3.3, .55; f = lambda u: (L * (u - .5), -4 * s * u * (1 - u))
    for i in range(110):
        u = (i + r.random()) / 110; x, z = f(u); a = r.uniform(0, 2 * pi); l, w = r.uniform(.13, .19), .032; y = -r.uniform(.03, .12); x += r.uniform(-.05, .05); z += r.uniform(-.06, .06); dx, dz, ox, oz = cos(a) * l / 2, sin(a) * l / 2, -sin(a) * w, cos(a) * w
        m.poly([(x - dx, y, z - dz), (x + ox, y - .03, z + oz), (x + dx, y, z + dz), (x - ox, y + .01, z - oz)], 'yesil')
    for x in (-L / 2, L / 2):
        with m.at(x, -.1, 0):
            for k in range(3): t = (k - 1) * .5; m.poly([(0, 0, .02), (sin(t) * .5 - .05, 0, -cos(t) * .5), (sin(t) * .5 + .05, 0, -cos(t) * .5)], 'kirmizi')
            m.torna([(0, -.05), (.07, -.02), (.08, .03), (0, .06)], 8, 'pirinc')
def bayrak(m):
    """Ay yıldızlı bayrak: ayaktan sarkan 0,95 × 1,45 m bez; üst çubuğu (0,0,0)'da, duvar +y yönünde .2 m."""
    basla(m, True); nx, nz = 10, 8; w, h = .95, 1.45; f = lambda u, v: (w * (u - .5) * (1 - .05 * v), -.035 * sin(u * 9.4) * min(1, abs(u - .5) * 3.2 + v * v * .5) * (.3 + v), -h * v - .05)
    for i in range(nx):
        for j in range(nz): u0, u1, v0, v1 = i / nx, (i + 1) / nx, j / nz, (j + 1) / nz; m.poly([f(u0, v1), f(u1, v1), f(u1, v0), f(u0, v0)], 'albayrak', [(u0, 1 - v1), (u1, 1 - v1), (u1, 1 - v0), (u0, 1 - v0)])
    c = (-.06, -h * .46); y = -.028; n = 20; A = [pi * .22 + (2 * pi - .44 * pi) * i / n for i in range(n + 1)]; D = [(c[0] + .23 * cos(a), c[1] + .23 * sin(a)) for a in A]; kx = c[0] + .062; B2 = []
    for (x, z) in D:
        dx, dz = x - kx, z - c[1]; q = hypot(dx, dz); B2.append((kx + dx * .185 / q, c[1] + dz * .185 / q))
    for i in range(n): m.poly([(B2[i][0], y, B2[i][1]), (B2[i + 1][0], y, B2[i + 1][1]), (D[i + 1][0], y, D[i + 1][1]), (D[i][0], y, D[i][1])][::-1], 'ay')
    S = [(c[0] + .235 + (.105 if i % 2 == 0 else .042) * cos(pi + pi * i / 5), c[1] + (.105 if i % 2 == 0 else .042) * sin(pi + pi * i / 5)) for i in range(10)]; m.fill([(a, y, b) for a, b in S], 'ay')
    m.boru([(-.56, 0, -.02), (.56, 0, -.02)], .018, 'pirinc', n=6)
    for s in (-1, 1): m.boru([(s * .5, 0, -.02), (s * .5, .2, .06)], .012, 'pirinc', n=5); m.torna([(0, 0)], 6, 'pirinc') if False else None
def hali(m): basla(m, True); m.box(-.75, -4.2, 0, .75, 4.2, .016, 'kirmizi'); [m.box(s * .68 - .03, -4.2, .0165, s * .68 + .03, 4.2, .0175, 'krem', yan=False) for s in (-1, 1)]
def davul(m):
    """Bando davulu, göğüste: ekseni X, yarıçap .36."""
    basla(m, True); n = 20; C = [(.36 * cos(2 * pi * i / n), .36 * sin(2 * pi * i / n)) for i in range(n)]
    for (a, b), (c, d) in zip(C, C[1:] + C[:1]):
        m.poly([(-.16, a, b), (.16, a, b), (.16, c, d), (-.16, c, d)][::-1], 'mavi')
        for s in (-1, 1): k = 1.05; q = [(s * .19 - .03, a * k, b * k), (s * .19 + .03, a * k, b * k), (s * .19 + .03, c * k, d * k), (s * .19 - .03, c * k, d * k)]; m.poly(q[::-1], 'kirmizi')
    for s in (-1, 1): P = [(s * .2, a, b) for a, b in C]; m.fill(P if s > 0 else P[::-1], 'deri')
def trampet(m):
    """Bel hizasında trampet ve iki çubuk; sıfırı üst derinin ortası, önü −y. Çubukların tutulan ucu bandocunun elindedir."""
    basla(m, True); n = 16; r = .19; C = [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n)) for i in range(n)]
    m.boru([(0, 0, -.3), (0, 0, 0)], r, 'pirinc', n=n); m.fill([(a * .97, b * .97, .004) for a, b in C], 'deri')
    for z in (-.3, -.035): m.boru([(0, 0, z), (0, 0, z + .04)], r * 1.07, 'kirmizi', n=n)
    for i in range(8): a, b = 2 * pi * i / 8, 2 * pi * (i + .5) / 8; m.boru([(r * 1.04 * cos(a), r * 1.04 * sin(a), -.03), (r * 1.04 * cos(b), r * 1.04 * sin(b), -.27), (r * 1.04 * cos(2 * pi * (i + 1) / 8), r * 1.04 * sin(2 * pi * (i + 1) / 8), -.03)], .006, 'krem', n=3)
    for t in (-1, 1): m.boru([(t * .25, .085, .2), (t * .04, -.02, .02)], .008, 'krem', n=5, uc=True)
def tuba(m):
    """Bas saksofon boyunda pirinç çalgı (tuba): çan yukarıda, gövde kucakta; önü −y."""
    basla(m, True); m.boru([(0, 0, -.18), (0, 0, .05), (0, .01, .3), (0, .02, .5), (0, .03, .6), (0, .04, .66)], [.045, .06, .075, .1, .15, .22], 'pirinc', n=14); m.boru([(0, .04, .66), (0, .035, .6), (0, .02, .45)], [.215, .14, .08], 'siyah', n=14)
    m.boru([(0, 0, -.18), (.03, 0, -.27), (.12, 0, -.31), (.2, 0, -.25), (.21, 0, -.1), (.21, 0, .22), (.17, 0, .33), (.1, .04, .37), (.03, .16, .4)], [.045, .043, .04, .036, .032, .026, .02, .014, .012], 'pirinc', n=10)
    for i in range(3): m.boru([(.07 + i * .045, -.05, -.12), (.07 + i * .045, -.05, .12)], .018, 'pirinc', n=7, uc=True)
def klarnet(m): basla(m, True); m.boru([(0, 0, 0), (0, -.02, -.04), (0, -.27, -.5), (0, -.3, -.56)], [.008, .012, .014, .032], 'siyah', n=8, uc=True); [m.boru([(0, -.03 - .24 * k, -.06 - .44 * k), (0, -.042 - .24 * k, -.075 - .44 * k)], .017, 'pirinc', n=6) for k in (.1, .3, .5, .7, .9)]
def trompet(m): basla(m, True); m.boru([(0, 0, 0), (0, -.02, 0), (0, -.3, .01), (0, -.4, .01), (0, -.46, .01), (0, -.5, .01)], [.012, .007, .008, .016, .032, .062], 'pirinc', n=10); m.boru([(0, -.1, 0), (0, -.09, -.05), (0, -.14, -.09), (0, -.28, -.09), (0, -.33, -.05), (0, -.32, .0)], .009, 'pirinc', n=6); [m.boru([(0, -.16 - .035 * i, -.09), (0, -.16 - .035 * i, .03)], .011, 'pirinc', n=6) for i in range(3)]
def zilk(m): basla(m, True); [m.torna([(.0, s * .03), (.04, s * .028), (.06, s * .012), (.17, 0)] if s < 0 else [(.17, 0.004), (.06, .016), (.04, .032), (0, .034)], 18, 'pirinc') for s in (-1, 1)]

g_ic = {'ic': ((-5.2, -10, 1.7), (.6, 12, 2.2), 26), 'ters': ((5.5, 10.5, 1.7), (-2, -13, 2.4), 24)}
def hol(m):                                       # yalnız taslakta bakmak için hepsi bir arada
    for f in (peron, bati, dogu, kuzey, guney, tavan, hol_hat): f(m)
    for i in range(8):
        with m.at(0, YG + (YK - YG) * i / 7, 0): makas(m)
    for a, b in ((0, 12), (12, 30), (30, 60), (60, 120), (120, 340)): tup(a, b)(m)
    with m.at(HX, -5.6, RY): vagon(m, True)
    with m.at(HX, 4.6, RY): platform(m, True)
    with m.at(-HX, -5.6, RY, 0, ayna=True): vagon(m, False)
    with m.at(-HX, 4.6, RY, 0, ayna=True): platform(m, False)
def aynali(f):
    def kur(m):
        with m.at(ayna=True): f(m, False)
    return kur
P = [dict(id='hol', ad='Tünel holü (taslak)', kur=hol, butce=(90000,) * 3, gorus=g_ic)] if any(a == 'hol' for a in __import__('sys').argv) else []
uret(__file__, P + [
    dict(id='peron', ad='Tünel, peron', kur=peron, butce=(900, 900, 900)), dict(id='bati', ad='Tünel, batı duvarı', kur=bati, butce=(6000, 3000, 900)), dict(id='dogu', ad='Tünel, doğu duvarı', kur=dogu, butce=(6000, 3000, 900)),
    dict(id='kuzey', ad='Tünel, ağız duvarı', kur=kuzey, butce=(5000, 2500, 900)), dict(id='guney', ad='Tünel, güney duvarı', kur=guney, butce=(5000, 2500, 900)), dict(id='tavan', ad='Tünel, dam', kur=tavan, butce=(3000, 2000, 900)), dict(id='makas', ad='Tünel, demir makas', kur=makas, butce=(1500, 900, 400)), dict(id='hat', ad='Tünel, hat', kur=hol_hat, butce=(5000, 3000, 900)),
    *[dict(id=f'tup-{i}', ad=f'Tünel boğazı {a}–{b} m', kur=tup(a, b, orta=True), butce=(9000, 6000, 3000)) for i, (a, b) in enumerate(((0, 12), (12, 30), (30, 60), (60, 120), (120, 340)))],
    dict(id='vagon', ad='Yolcu arabası, kapıları açık', kur=lambda m: vagon(m, True), butce=(16000, 8000, 3000), gorus={'yan': ((11, -9, 3.4), (0, 0, 1.9), 34), 'ic': ((.45, -4.6, 2.7), (-.2, 4, 2.1), 20), 'bati': ((-9, 7, 2.6), (0, 0, 1.9), 34)}), dict(id='vagon-giden', ad='Yolcu arabası, kapıları kapalı', kur=aynali(vagon), butce=(16000, 8000, 3000), gorus={'yan': ((-11, -9, 3.4), (0, 0, 1.9), 34)}),
    dict(id='platform', ad='Açık araba, yan kapısı açık', kur=lambda m: platform(m, True), butce=(9000, 5000, 3000), gorus={'yan': ((10, 9, 3.6), (0, 0, 1.7), 34), 'on': ((3, 13, 2.6), (0, 0, 1.7), 40)}), dict(id='platform-giden', ad='Açık araba', kur=aynali(platform), butce=(9000, 5000, 3000)),
    dict(id='aplik', ad='Gaz lambası, duvar kolu', kur=aplik, butce=(900, 700, 700)), dict(id='avize', ad='Gaz avizesi', kur=avize, butce=(2600, 1500, 900)), dict(id='tunel-lamba', ad='Tünel feneri', kur=tunel_lamba, butce=(400, 300, 300)),
    dict(id='celenk', ad='Defne çelengi', kur=celenk, butce=(400,) * 3), dict(id='girland', ad='Yapraklı askı', kur=girland, butce=(500,) * 3), dict(id='bayrak', ad='Ay yıldızlı bayrak', kur=bayrak, butce=(500,) * 3, gorus={'on': ((0, -4, -.6), (0, 0, -.7), 34)}), dict(id='hali', ad='Yol halısı', kur=hali, butce=(60,) * 3),
    dict(id='davul', ad='Bando davulu', kur=davul, butce=(400,) * 3), dict(id='trampet', ad='Trampet', kur=trampet, butce=(900,) * 3), dict(id='tuba', ad='Tuba', kur=tuba, butce=(900,) * 3), dict(id='klarnet', ad='Klarnet', kur=klarnet, butce=(300,) * 3), dict(id='trompet', ad='Trompet', kur=trompet, butce=(500,) * 3), dict(id='zil', ad='Zil', kur=zilk, butce=(200,) * 3)])
