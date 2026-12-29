"""Theodosius kara surları (1453; 1890 ve 2026 aynı modülleri yıkık varyantlarla kullanabilir).

Yerel eksen: dış arazi (düşman) -Y, şehir +Y. y = 0 iç surun DIŞ yüzü. Kot: z = 0 şehir zemini; peribolos ZP = 2.9;
dış arazi/parateikhion ZD = -2.4 (belge kesitindeki z'den 2.4 çıkarılır). Kesit: wall_profile.json.
Parçalar: ic_perde, ic_rampa, ic_kule(tip), dis_perde, dis_kule(tip), hendek, zemin, kapi, stavroma.
"""
from _bizans import *
from math import degrees
OVER = {'sur': ('sur-yamali', {}), 'sur-tas': ('kesme-tas-kucuk', dict(tas='#B9AD98')), 'kemer': ('tugla-bizans', dict(tugla='#A5593F')),
        'moloz': ('moloz-kaba', dict(renk='#9A8361')), 'ot': ('kuru-ot', {}), 'yol': ('moloz-tas', dict(renk='#A79B85')), 'mermer': ('mermer-blok', dict(renk='#E0D8C8')), 'toprak': ('kuru-ot', dict(renk='#978364', saman='#A7936F', toprak='#857A5A', seed=323)),
        'yun': ('bez', dict(renk='#CBBFA6')), 'cali': ('saz', dict(renk='#84704C'))}
ZP, ZD, ZW = 2.9, -2.4, 10.78                       # peribolos, dış arazi, iç yürüyüş yolu
K, K1 = 4.7, 4.1                                    # iç sur kalınlığı taban/tepe
YD0, YD1 = -21.6, -17.0                             # dış sur dış yüzü / arka yüzü (peribolos 17 m)
ZDW = ZD + 8.5                                      # dış sur yürüyüş yolu
KEM = ('kemer', .36, .04)

def over(m): m.over = {**OVER, **m.over}; m.ao_ic = getattr(m, 'ao_ic', .45)      # büyük taş yüzlerde köşe karartısı yayılıp leke yapmasın
sik = lambda m: getattr(m, 'sik', False)            # hat boyunca tekrarlanan kesit: orta ve uzakta seyrek diş, görünmeyen yüzler yok (yakın değişmez)

def mazgal(m, p0, p1, z, h=1.6, t=.6, dis=2.7, bos=1.3, kor=.55, mat='sur-tas'):
    """Mazgal: 2.7 diş / 1.3 boşluk; diş altı alçak korkuluk; dişler harpuştalı."""
    m.mazgal(p0, p1, z, mat, dis, bos, h - kor, t, 'harpusta' if m.lod == 0 else 'duz', korkuluk=kor)

def ic_perde(m, x0, x1, kapi_x=None, z0=-TEMEL, mazgalli=True, T=None):
    """İç sur perdesi. T: kırık tepe (yıkık varyant). kapi_x: şehir yüzünde kule alt odasının kemerli kapısı."""
    e = K - K1
    if T: return yikik_duvar(m, (x0, 0), (x1, 0), z0, T, K, 'sur')
    m.panel(lambda u, v, d: (x0 + u, e * v / (ZW - z0) + d, z0 + v), [(0, 0), (x1 - x0, 0), (x1 - x0, ZW - z0), (0, ZW - z0)], [], 'sur', uvk=(0, z0))
    m.duvar((x1, K), (x0, K), z0, ZW, 'sur', [Op(x1 - kapi_x, -z0, 2.6, 4.4, 'kemer', derin=2.2, dolgu='k-ahsap', kemer=('kemer', .55, .05), kademe=1, kademe_en=.3)] if kapi_x is not None else [])
    m.poly([(x0, e, ZW), (x1, e, ZW), (x1, K, ZW), (x0, K, ZW)], 'yol')
    for x, s in ((x0, -1), (x1, 1)):
        P = [(x, 0, z0), (x, K, z0), (x, K, ZW), (x, e, ZW)]; m.poly(P if s > 0 else P[::-1], 'sur')
    if mazgalli: mazgal(m, (x0, e), (x1, e), ZW, 1.42, dis=2.7, bos=1.3, kor=.5)

def ic_rampa(m, x0, yon=1):
    """Şehir yüzüne yaslanan taş rampa merdiven (yürüyüş yoluna çıkar)."""
    b, h, n = 2.4, ZW, {0: 26, 1: 6, 2: 0}[m.lod]
    with m.at(x0, K, 0, 0, 1, yon < 0):
        if m.lod == 2: m.poly([(0, 0, 0), (11.5, 0, h), (11.5, b, h), (0, b, 0)], 'yol'); top = [(0, 0), (11.5, h)]
        else:
            g = 11.5 / n; top = [(0, 0)]
            for i in range(n):
                z0, z1, a, c = h * i / n, h * (i + 1) / n, i * g, (i + 1) * g
                m.poly([(a, b, z0), (a, 0, z0), (a, 0, z1), (a, b, z1)], 'sur-tas'); m.poly([(a, 0, z1), (c, 0, z1), (c, b, z1), (a, b, z1)], 'sur-tas'); top += [(a, z1), (c, z1)]
        m.poly([(11.5, 0, h), (13.5, 0, h), (13.5, b, h), (11.5, b, h)], 'yol'); m.poly([(13.5, 0, 0), (13.5, b, 0), (13.5, b, h), (13.5, 0, h)], 'sur')
        # dış yan yüz (+Y): kemerli iki göz; u = 13.5 - x
        k = [(0, 0), (13.5, 0)] + [(13.5 - x, z) for x, z in top[1:]] + [(0, h)]
        k = [p for i, p in enumerate(k) if i == 0 or p != k[i - 1]]
        m.panel(lambda u, v, d: (13.5 - u, b - d, v), k, [Op(2.6, 0, 2.8, 4.0, 'kemer', derin=1.5, dolgu='karanlik', kemer=KEM), Op(6.6, 0, 2.2, 2.7, 'kemer', derin=1.5, dolgu='karanlik', kemer=KEM)], 'sur')

def uzak_disler(m, xy, z0, z1, mat='sur-tas'):
    """Uzak düzeyde kule tepesine seyrek diş: dörtgende köşeler + üç yüz ortası, çokgende her yüzün ortası."""
    N = len(xy); c = [sum(p[k] for p in xy) / N for k in (0, 1)]; ic = lambda p, d: tuple(p[k] + (c[k] - p[k]) * d / hypot(c[0] - p[0], c[1] - p[1]) for k in (0, 1))
    for i in range(N):
        if sik(m) and N != 4 and i % 2: continue
        p, q = xy[i], xy[(i + 1) % N]; w = hypot(q[0] - p[0], q[1] - p[1]); r = degrees(atan2(q[1] - p[1], q[0] - p[0]))
        if N == 4: x, y = ic(p, .75); m.box(x - .53, y - .53, z0, x + .53, y + .53, z1, mat)
        if N != 4 or i != 2 and not sik(m):
            with m.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0, r): m.box(-.65, 0, z0, .65, .55, z1, mat)

KT, KTT = 16.45, 18.0                                # kule terası ve mazgal tepesi
def _kule_ops(w, alt=True):
    F = (.28, .72) if w > 7 else (.5,)
    return [Op(w * f, 11.0, 1.35, 2.5, 'kemer', derin=1.3, dolgu='karanlik', kemer=KEM) for f in F] + ([Op(w * f, 5.6, .34, 1.5, 'dik', derin=.8, dolgu='karanlik') for f in F] if alt else [])

def ic_kule(m, tip='kare', y0=-8., x=0., merdiven=True):
    """İç kule. tip: kare | sekizgen | altigen | yedigen | yikik. Dışa 8 m taşar, 3 m sura girer; alt kot şehir zemini."""
    with m.at(x, 0):
        if tip in ('kare', 'yikik'): xy = dikd(-5.5, y0, 5.5, y0 + 11)
        else: xy = [(a, b + y0 + 5.9) for a, b in cokgen(5.9, {'altigen': 6, 'yedigen': 7, 'sekizgen': 8}[tip])]
        N = len(xy); en = lambda i: hypot(xy[(i + 1) % N][0] - xy[i][0], xy[(i + 1) % N][1] - xy[i][1])
        if tip == 'yikik':                                             # ön yüz üstten yarılmış, arka köşe ayakta
            Tz = [lambda u: 10.2 - 3.6 * sin(u / 11 * pi), lambda u: 9.0 + .7 * u, lambda u: 16.8 - .2 * u, lambda u: 14.6 - .4 * u]
            for i in range(4):
                ops = [o for o in _kule_ops(11) if o.v < 7 and i != 2] + ([Op(5.5, 11.0, 1.4, 2.5, 'kemer', derin=1.9, dolgu=None, kemer=KEM)] if i == 2 and m.lod < 2 else [])
                p, q = xy[i], xy[(i + 1) % 4]; yikik_duvar(m, p, q, -TEMEL, kirik(11, Tz[i], 1.5, 1.0 if m.lod == 0 else .85, 5 + i), 1.9, 'sur', ops=indir(ops), uclar=(False, False))
            m.poly([(-3.6, y0 + 1.9, 5.2), (3.6, y0 + 1.9, 5.2), (3.6, y0 + 9.1, 7.4), (-3.6, y0 + 9.1, 7.4)], 'moloz')
            moloz_yigini(m, -1.0, y0 - 2.2, 0, 6.6, 4.4, ZP + 2.0, tas='sur-tas', blok=14, seed=4); moloz_yigini(m, 6.0, y0 + 2.5, 0, 2.9, 4.2, ZP + 1.2, tas='sur-tas', blok=7, seed=9)
            return
        ops = {}
        for i in range(N):
            w = en(i); ark = (xy[i][1] + xy[(i + 1) % N][1]) / 2 > y0 + 9.5
            ops[i] = [] if ark and sik(m) and m.lod == 2 else [Op(w * (.2 if tip == 'kare' else .5), ZW, 1.1, 2.1, 'kemer', derin=.8, dolgu='karanlik', kemer=KEM)] if ark else _kule_ops(w)
        dis2 = m.lod == 2 and getattr(m, 'uzak_dis', False); KT_ = KT if m.lod < 2 else KT + .5 if dis2 else KTT - .5; m.cevre(xy, -TEMEL, KT_, 'sur', indir(ops)); m.silme(xy, 0, [(.22, 0), (.22, ZP + .5), (0, ZP + .75)], 'sur-tas', lodmax=0)
        m.silme(xy, KT - .3, [(0, 0), (.10, .06), (.10, .24), (0, .3)], 'kemer', lodmax=0); m.fill([(*p, KT_) for p in xy], 'yol')
        if dis2: uzak_disler(m, xy, KT_, KTT)
        if m.lod == 2: return
        for i in range(N):
            w = en(i); p, q = xy[i], xy[(i + 1) % N]; q = (q[0] - (q[0] - p[0]) / w * .56, q[1] - (q[1] - p[1]) / w * .56)      # köşede dişler çakışmasın
            q_ = (2.3 if sik(m) else 1.7) if m.lod == 1 else 1; mazgal(m, p, q, KT, KTT - KT, .55, (1.35 if N == 4 else 1.1) * q_, 1.0 * q_, .5)
        if merdiven and tip == 'kare':                                 # yürüyüş yolundan terasa taş merdiven (arka yüzde)
            n = 14 if m.lod == 0 else 4; h = KT - ZW; ya, yb = y0 + 11, y0 + 11.85
            for i in range(n):
                a, c = 4.6 - 7.6 * i / n, 4.6 - 7.6 * (i + 1) / n; z0, z1 = ZW + h * i / n, ZW + h * (i + 1) / n; za = max(ZW, z1 - 1.3)
                m.poly([(c, ya, z1), (a, ya, z1), (a, yb, z1), (c, yb, z1)], 'sur-tas'); m.poly([(a, ya, z0), (a, yb, z0), (a, yb, z1), (a, ya, z1)], 'sur-tas'); m.poly([(a, yb, za), (c, yb, za), (c, yb, z1), (a, yb, z1)], 'sur-tas')

def dis_perde(m, x0, x1, T=None, kapi_x=None):
    """Dış sur: dışta düz yüz + mazgal deliği (4 m'de bir), içte peribolos seviyesinde kemerli odalar, üstte mazgallı yol."""
    L = x1 - x0; n = max(1, int(round(L / 4.))); e = L / n
    if T: return yikik_duvar(m, (x0, YD0), (x1, YD0), ZD - TEMEL, T, 2.2, 'sur')
    ops = [Op(e * (i + .5), ZP + 1.4 - ZD, .3, 1.0, 'dik', derin=.7, dolgu='karanlik') for i in range(n)] if m.lod == 0 or not sik(m) else []
    if kapi_x is not None: ops = [o for o in ops if abs(o.u - (kapi_x - x0)) > 3.4] + [Op(kapi_x - x0, .0, 3.0, 4.6, 'kemer', derin=1.2, dolgu='k-ahsap', cerceve=('mermer', .5, .1), kademe=1, kademe_en=.35)]
    m.duvar((x0, YD0), (x1, YD0), ZD - TEMEL, ZDW, 'sur', indir(ops))
    m.duvar((x1, YD1), (x0, YD1), (ZP if m.lod < 2 else ZD) - TEMEL, ZDW, 'sur', [Op(e * (i + .5), TEMEL, 2.7, 2.65, 'kemer', derin=2.0, dolgu='sur-tas', kemer=KEM) for i in range(n)] if m.lod < 2 else [])
    m.poly([(x0, YD0, ZDW), (x1, YD0, ZDW), (x1, YD1, ZDW), (x0, YD1, ZDW)], 'yol')
    for x, s in ((x0, -1), (x1, 1)):
        P = [(x, YD0, ZD - TEMEL), (x, YD1, ZD - TEMEL), (x, YD1, ZDW), (x, YD0, ZDW)]; m.poly(P if s > 0 else P[::-1], 'sur')
    mazgal(m, (x0, YD0), (x1, YD0), ZDW, 1.6, .55)

def dis_kule(m, tip='kare', x=0.):
    """Dış kule 12.5 m, 4.9 m çıkıntı; kare (7 × 7.3) ya da hilal (at nalı, Ø 7.4)."""
    Z = ZD + 10.9; Zt = ZD + 12.5; yb = YD0 + 2.4
    with m.at(x, 0):
        if tip == 'kare': xy = dikd(-3.5, YD0 - 4.9, 3.5, yb)
        else: k = {0: 9, 1: 5, 2: 3}[m.lod]; r = 3.7; xy = [(r * cos(pi + pi * i / k), YD0 - 1.2 + r * sin(pi + pi * i / k)) for i in range(k + 1)] + [(r, yb), (-r, yb)]
        N = len(xy); ops = {}
        for i in range(N):
            w = hypot(xy[(i + 1) % N][0] - xy[i][0], xy[(i + 1) % N][1] - xy[i][1]); my = (xy[i][1] + xy[(i + 1) % N][1]) / 2
            if my > yb - .1: ops[i] = [Op(w / 2, ZDW - ZD, 1.0, 1.9, 'kemer', derin=.6, dolgu='karanlik', kemer=KEM)]
            elif tip == 'kare': ops[i] = [Op(w / 2 if i == 0 else w * (.32 if i == 1 else .68), ZP + 1.6 - ZD, .9 if i == 0 else .7, 1.6, 'kemer', derin=.9, dolgu='karanlik', kemer=KEM)]
            elif i in (1, 4, 7) and m.lod == 0: ops[i] = [Op(w / 2, ZP + 1.6 - ZD, .6, 1.5, 'kemer', derin=.8, dolgu='karanlik')]
        m.cevre(xy, ZD - TEMEL, Z, 'sur', indir(ops)); m.fill([(*p, Z) for p in xy], 'yol')
        if tip == 'kare': m.silme(xy, ZD, [(.18, 0), (.18, 1.4), (0, 1.6)], 'sur-tas', lodmax=0)
        if m.lod == 2:
            if getattr(m, 'uzak_dis', False) and tip == 'kare': uzak_disler(m, xy, Z, Zt)
            return
        mz = lambda p, q: mazgal(m, p, q, Z, Zt - Z, .5, 1.2, .95, .45)
        if tip == 'kare':
            for i in range(4): p, q = xy[i], xy[(i + 1) % 4]; w = hypot(q[0] - p[0], q[1] - p[1]); mz(p, (q[0] - (q[0] - p[0]) / w * .51, q[1] - (q[1] - p[1]) / w * .51))
        else:
            ic = lambda s: (s[0] * .86, YD0 - 1.2 + (s[1] - YD0 + 1.2) * .86)
            for i in range(k): p, q = xy[i], xy[i + 1]; m.prizma([p, q, ic(q), ic(p)], Z, Z + (Zt - Z if i % 2 == 0 else .45), 'sur-tas')
            mz((r, YD0 - 1.2), (r, yb)); mz((-r, yb), (-r, YD0 - 1.2)); mz((r - .52, yb), (-r + .52, yb))

YH1, YH0 = YD0 - 20.1, YD0 - 40.1                    # hendek iç (eskarp) ve dış (kontreskarp) kenarı
def hendek(m, x0, x1, su=False, dolu=0., bent_x=()):
    """20 m geniş, 8 m derin hendek; iç kenarda 1.8 m mazgallı göğüs duvarı; bent_x: enine bentler; dolu: 0-1 kuşatma dolgusu."""
    zd = ZD - 8.; L = x1 - x0; zb = zd - 2.4                             # V12: taban arazinindir (hendek araziye oyulu, dibi 1,4 m aşağıda); taş yüz onun altına iner
    if su: m.poly([(x0, YH0, zd - .5), (x1, YH0, zd - .5), (x1, YH1, zd - .5), (x0, YH1, zd - .5)], 'su')
    n = int(L / 6); xs = [x0] + [x0 + L * (i + .5) / n for i in range(0, n, 2)] + [x1] if m.lod < 2 else [x0, x1]
    for i, (a, b) in enumerate(zip(xs, xs[1:])): m.duvar((a, YH1), (b, YH1), zb, ZD, 'sur', uvk=((a - x0 + (0, 4.3, 1.7, 7.1, 3.1, 8.3, 5.6)[i % 7]) % 12 if len(xs) > 2 else 0, 0))      # doku her payandada kayar: leke aynı yere düşmesin
    m.duvar((x1, YH0), (x0, YH0), zb, ZD, 'sur-tas')
    m.poly([(x0, YH0 - 1.2, ZD), (x1, YH0 - 1.2, ZD), (x1, YH0, ZD), (x0, YH0, ZD)], 'sur-tas')
    if m.lod == 1 and sik(m):                                          # payandalar; duvara yaslanan arka yüzleri yok
        for i in range(n):
            x = x0 + L * (i + .5) / n
            for y0, y1, h, zt in ((YH0, YH0 + 1., .6, ZD - .5), (YH1, YH1 - .8, .5, ZD - 1.2))[:1 if i % 2 else 2]:
                P = [(x - h, y0), (x - h, y1), (x + h, y1), (x + h, y0)]; P = P if y1 < y0 else P[::-1]
                for a, b in zip(P, P[1:]): m.poly([(*a, zb), (*b, zb), (*b, zt), (*a, zt)], 'sur-tas')
                m.poly([(*p, zt) for p in P], 'sur-tas')
    elif m.lod < 2:                                                    # payandalar
        n = int(L / 6)
        for i in range(n):
            x = x0 + L * (i + .5) / n; m.box(x - .6, YH0, zb, x + .6, YH0 + 1.0, ZD - .5, 'sur-tas')
            if i % 2 == 0: m.box(x - .5, YH1 - .8, zb, x + .5, YH1, ZD - 1.2, 'sur-tas')
    m.box(x0, YH1, ZD, x1, YH1 + .8, ZD + .9, 'sur-tas')               # göğüs duvarı
    if m.lod < 2: m.mazgal((x0, YH1), (x1, YH1), ZD + .9, 'sur-tas', *((3.2, 1.6) if m.lod and sik(m) else (2.0, 1.0)), .9, .8, 'harpusta')
    for bx in bent_x:                                                  # tepeye doğru incelen bent
        for s in (-1, 1): q = [(bx + s * 1.6, YH0, zb), (bx + s * 1.6, YH1, zb), (bx + s * .35, YH1, ZD - .6), (bx + s * .35, YH0, ZD - .6)]; m.poly(q if s > 0 else q[::-1], 'sur')
        m.poly([(bx - .35, YH0, ZD - .6), (bx + .35, YH0, ZD - .6), (bx + .35, YH1, ZD - .6), (bx - .35, YH1, ZD - .6)], 'sur-tas')
    if dolu:                                                           # toprak, moloz ve çalıyla doldurulmuş kesim (engebeli yüzey)
        from mathutils import noise as mn
        g = lambda x, y: zd + 8. * dolu * (.80 + .22 * mn.noise(Vector((x * .13, y * .19, 1.7)))) * min(1, .55 + .45 * abs(y - YH0) / 6) - .9 * abs(sin((x - x0) / L * pi * 3)) ** 3
        engebe(m, x0, x1, YH0 + .02, YH1 - .02, g, 'toprak', 20, 7); k = {0: 7, 1: 3, 2: 1}[m.lod]; Y = [YH0 + .02 + (YH1 - YH0 - .04) * i / k for i in range(k + 1)]
        for a, b in zip(Y, Y[1:]): m.poly([(x1, a, zb), (x1, b, zb), (x1, b, g(x1, b)), (x1, a, g(x1, a))], 'toprak'); m.poly([(x0, b, zb), (x0, a, zb), (x0, a, g(x0, a)), (x0, b, g(x0, b))], 'toprak')
        if m.lod == 0:
            r = random.Random(5)
            for i in range(int(L / 2.6)):
                x, y = r.uniform(x0 + 1.5, x1 - 2.), r.uniform(YH0 + 1.5, YH1 - 2); a = r.uniform(0, pi)
                if i % 3: m.boru([(x, y, g(x, y) + .12), (x + 1.7 * cos(a), y + 1.7 * sin(a), g(x + 1.7 * cos(a), y + 1.7 * sin(a)) + .16)], [.32, .24], 'cali', 6, uc=True)
                else:
                    with m.at(x, y, g(x, y) - .12, degrees(a)): m.kutu(0, 0, 0, r.uniform(.5, 1.1), r.uniform(.4, .7), r.uniform(.35, .6), 'sur-tas')

def zemin(m, x0, x1, kir=9., sehir=8.):
    """Dilim için teraslar: peribolos, parateikhion, şehir ve kır şeridi."""
    y = lambda a, b, z, mat: m.poly([(x0, a, z), (x1, a, z), (x1, b, z), (x0, b, z)], mat)
    y(YD1, 0, ZP, 'ot'); y(YH1 + .8, YD0, ZD, 'toprak'); y(K, K + sehir, 0, 'toprak'); y(YH0 - 1.2 - kir, YH0 - 1.2, ZD, 'ot')

def kesit_yan(m, x0, x1, prof, zalt, mat='toprak'):
    """Arazi diliminin toprak kesiti: prof [(y, z)...] önden arkaya; iki uç, ön ve arka yüz."""
    P = [(prof[-1][0], zalt), (prof[0][0], zalt)] + list(prof); P = [p for i, p in enumerate(P) if p != P[i - 1]]
    m.fill([(x1, y, z) for y, z in P[::-1]], mat); m.fill([(x0, y, z) for y, z in P], mat)
    (a, b), (c, d) = prof[0], prof[-1]
    m.poly([(x0, a, zalt), (x1, a, zalt), (x1, a, b), (x0, a, b)], mat); m.poly([(x1, c, zalt), (x0, c, zalt), (x0, c, d), (x1, c, d)], mat)

def kapi(m, x=0., w=5.0, h=7.6, orulu=False, blok=10., yaz=True):
    """İç surda sivil kapı: kuleler arasında öne taşan kapı bloğu; mermer söve + düz lento, üstte tuğla boşaltma kemeri."""
    with m.at(x, 0):
        b = blok / 2; yo = -1.6; Z = 13.4; hl = 4.7
        m.duvar((-b, yo), (b, yo), -TEMEL, Z, 'sur', [Op(b, ZP + TEMEL, w, h, 'kemer', derin=1.55, dolgu='sur-tas', kemer=('kemer', .75, .08), uzakta=True)])
        for s in (-1, 1): P = [(s * b, yo, -TEMEL), (s * b, .7, -TEMEL), (s * b, .7, Z), (s * b, yo, Z)]; m.poly(P if s > 0 else P[::-1], 'sur')
        m.poly([(-b, yo, Z), (b, yo, Z), (b, 1.2, Z), (-b, 1.2, Z)], 'yol'); m.duvar((b, 1.2), (-b, 1.2), ZW, Z, 'sur')
        d = .35 if m.lod == 0 else -.06                                # orta düzeyde açıklık düz: söve öne alınır
        if not orulu and m.lod < 2:
            for s in (-1, 1): m.box(min(s * w / 2, s * (w / 2 - .62)), yo + d, ZP, max(s * w / 2, s * (w / 2 - .62)), yo + 1.5, ZP + hl, 'mermer', ust=False)
            m.box(-w / 2, yo + d - .05, ZP + hl, w / 2, yo + 1.5, ZP + hl + .85, 'mermer', alt=True); ka = yo + (1.0 if m.lod == 0 else -.05)
            m.poly([(-w / 2 + .62, ka, ZP), (w / 2 - .62, ka, ZP), (w / 2 - .62, ka, ZP + hl), (-w / 2 + .62, ka, ZP + hl)], 'k-demir', [(0, 0), (1, 0), (1, 1), (0, 1)])
        if not orulu and m.lod == 2:                                   # uzakta söve ve kapı kanadı iki düz levha
            for e, c, t, mt in ((w / 2, .13, hl + .8, 'mermer'), (w / 2 - .62, .16, hl, 'k-demir')): m.poly([(-e, yo - c, ZP), (e, yo - c, ZP), (e, yo - c, ZP + t), (-e, yo - c, ZP + t)], mt, [(0, 0), (1, 0), (1, 1), (0, 1)] if mt == 'k-demir' else None)
        if yaz and m.lod == 0: m.box(-1.6, yo - .06, ZP + h + 1.15, 1.6, yo + .05, ZP + h + 1.85, 'mermer', alt=True)
        if m.lod < 2: mazgal(m, (-b, yo), (b, yo), Z, 1.5, .55, 1.6, 1.0, .5)

def fici(m, x, y, z, h=1.1, r=.42, mat='ahsap'):
    n = 8 if m.lod == 0 else 5
    with m.at(x, y, z): m.torna([(r * .82, 0), (r, h * .5), (r * .82, h)], n, mat, ust=False, en_az=5); m.torna([(r * .80, h - .03), (r * .5, h + .05), (0, h + .09)] if m.lod == 0 else [(r * .82, h), (0, h + .04)], n, 'toprak', en_az=5)     # toprak dolu ağız

def stavroma(m, x0, x1, z=ZD + 1.6, y=YD0 + .6, seed=3):
    """Gedikte geçici siper: kazık çatkı, kalas perde, toprak dolu fıçılar, çalı demetleri, yün balyaları (temsilî)."""
    r = random.Random(seed); L = x1 - x0; S = [(y - 2.6, z - .6), (y - .6, z + 3.0), (y + 1.8, z + 2.6), (y + 3.4, z + .4)]
    if m.lod == 2: S = [S[0], S[2]]
    for (a, b), (c, d) in zip(S, S[1:]): m.poly([(x0, a, b), (x1, a, b), (x1, c, d), (x0, c, d)], 'toprak')
    yk = YD1 + .02; m.poly([(x0, yk, ZD), (x1, yk, ZD), (x1, yk, ZP), (x0, yk, ZP)], 'toprak'); m.poly([(x0, *S[-1]), (x1, *S[-1]), (x1, yk, ZP), (x0, yk, ZP)], 'toprak')   # peribolos toprağının kesik yüzü
    E = [(S[0][0], ZD), (yk, ZD), (yk, ZP)] + S[::-1]; m.fill([(x1, a, b) for a, b in E], 'toprak'); m.fill([(x0, a, b) for a, b in E[::-1]], 'toprak'); m.poly([(x0, S[0][0], ZD), (x1, S[0][0], ZD), (x1, *S[0]), (x0, *S[0])], 'toprak')
    if m.lod == 2: return
    n = int(L / (1.05 if m.lod == 0 else 2.6))
    for i in range(n): fici(m, x0 + L * (i + .5) / n + r.uniform(-.1, .1), y + .2 + r.uniform(-.12, .12), z + 2.75, r.uniform(1.0, 1.25), r.uniform(.38, .46))
    if m.lod: return
    for i in range(int(L / 1.9)): x = x0 + 1.9 * (i + .5); m.boru([(x, y - 1.7, z + .4), (x + r.uniform(-.15, .15), y - .95, z + 4.4 + r.uniform(-.3, .3))], .11, 'ahsap', 5, uc=True)
    for k in range(3):
        for i in range(int(L / 3.6)):
            with m.at(x0 + 3.6 * i + r.uniform(0, .5), y - 1.42 + .14 * k, z + 1.5 + .85 * k + r.uniform(-.1, .1)): m.box(0, 0, 0, 3.3, .08, .28, 'ahsap', alt=True)
    for i in range(int(L / 2.4)):
        x = x0 + 2.4 * i + r.uniform(.2, 1.2)
        if i % 3 == 1: m.pahli(x + .6, y - 2.5 + r.uniform(-.2, .2), z - .1, 1.3, .9, .8, 'yun', .14)
        else: m.boru([(x, y - 2.6, z + .1), (x + 1.5, y - 2.5 + r.uniform(-.2, .2), z + .25)], [.30, .26], 'cali', 7, uc=True)
