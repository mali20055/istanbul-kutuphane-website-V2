"""Anadolu Hisarı (Güzelcehisar), 1394/95 + 1452 dış suru. Cephe -Y = Boğaz (batı), +X güney = Göksu ağzı. Asıl kale D-B 65 m, K-G 80 m; ana kule 25 m.
hal='1453': kuleler külahlı, sağlam; hal='1890': külahsız, dış surun kıyı yüzü yıkık/evlerle dolu (evler ayrı)."""
from _bizans import *
OVER = {'tas': ('moloz-kesme', dict(renk='#B2A894')), 'tas2': ('moloz-tas', dict(renk='#B3A995')), 'tas3': ('kesme-tas-kucuk', dict(tas='#B9AE9A')), 'yol': ('moloz-tas', dict(renk='#A2977F')), 'zemin': ('kuru-ot', {}), 'kem': ('tugla-osmanli', {})}
def zemin(x, y):
    a = max(0., 1 - hypot(x - 2, (y - 6) * 1.1) / 30); return 1.2 + max(0, y + 30) * .055 + 4.2 * a * a * (3 - 2 * a)
def kur(m, hal='1453'):
    m.over = {**OVER, **m.over}; tasarruf(m, 12., 6); yeni = hal == '1453'
    mz = dict(tas='tas3', yol='yol', dis=1.2, bos=.85, mh=1.6, mt=.5, tip='sivri' if m.lod == 0 else 'duz', kor=.55)
    with m.part('zemin'): arazi(m, -52, 52, -46, 42, lambda x, y: .5 if y < -38 else zemin(x, y), 'zemin', 16 if m.lod == 0 else 14 if m.lod == 1 else 8, 14 if m.lod == 0 else 10)
    # dış sur (1452) + üç yuvarlak kule; kıyı yüzünde top mazgalları
    D1 = [(-40, -31), (38, -31), (40, -4), (34, 30), (4, 34), (-30, 28), (-41, 2)]; L = [hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(D1, D1[1:] + D1[:1])]
    kp = lambda w, h: Op(0, .1, w, h, 'sivri', derin=1.1, dolgu='k-demir', cerceve=('tas3', .35, .08), kademe=1)
    o = {0: [(L[0] * (j + .5) / 11, Op(0, .5, 1.5, 1.3, 'basik', derin=1.3, dolgu='karanlik', cerceve=('tas3', .3, .04))) for j in range(11) if j != 5], 4: [(L[4] * .5, kp(3., 4.4))]}
    with m.part('dis-sur'):
        if yeni: sur_hatti(m, D1, zemin, 6.2, 2.1, 'tas', 12, ops=o, kapali=True, gom=4., zmin=-4., **mz)
        else:                                                                   # 1890: kıyı yüzü yıkılmış, alçak rıhtım duvarı kalmış (Hallwyl, Abdullah Frères)
            sur_hatti(m, D1[1:] + D1[:1], zemin, 5.8, 2.1, 'tas', 12, ops={3: o[4]}, kapali=False, gom=4., zmin=-4., **{**mz, 'seyrek': 1.6})
            yikik_duvar(m, D1[0], D1[1], -2.8, kirik(78, lambda u: 2.9 + .9 * math.exp(-((u - 6) / 7) ** 2) + 1.3 * math.exp(-((u - 74) / 5) ** 2), .22, 4.2, 9), 2.1, 'tas', 'tas2', uclar=(False, False))
    def kl(x, y, R, h, n=20, kul=None, nd=6, zb=5., rot=0, mm=14, ic=None, a0=10):
        z = zemin(x, y)
        with m.at(x, y, 0, rot): kule(m, R, z - zb, z + h, 'tas', n if m.lod < 1 else n * 3 // 4, R * .97, [(a0 + i * 360 / nd, z + h * (.45 if i % 2 else .68), .32, 1.1) for i in range(nd)] if m.lod == 0 else [], 'tas3', mm if m.lod == 0 else 10, 1.6, .55, 'sivri', ic, kul if yeni else None, yol='yol', silme='tas3')
    with m.part('dis-kule-kuzey'): kl(-40, -29, 5.0, 14.5, kul=None)
    with m.part('dis-kule-guney'): kl(38, -29, 5.0, 13.0)
    with m.part('dis-kule-dogu'): kl(-30, 28, 4.6, 14)
    # iç kale: düzensiz beşgen, beş köşe burcu
    P = [(-15, -10), (13, -13), (20, 6), (6, 21), (-13, 15)]
    ok = {1: [(9.5, kp(2.2, 3.8))]}
    with m.part('ic-kale'):
        sur_hatti(m, P, zemin, 11.0, 3.0, 'tas2', 40, ops=ok, kapali=True, gom=4., zmin=-4., **mz)
        for i, (x, y) in enumerate(P): kl(x, y, 3.3 if i % 2 else 3.7, 13.2 + (i % 2), 14, nd=4, zb=5, mm=10, a0=i * 72 + 200)
    # dörtgen ana kule 25 m, piramit külah
    with m.part('ana-kule'), m.at(1.5, 3.5, 0, 6):
        z = zemin(1.5, 3.5); w, d = 12.6, 11.; xy = dikd(-w / 2, -d / 2, w / 2, d / 2); zt = z + 22.4
        sl = lambda L_: [Op(L_ * .3, 13.5 + 5, .4, 1.3, 'dik', derin=.8, dolgu='karanlik'), Op(L_ * .7, 13.5 + 5, .4, 1.3, 'dik', derin=.8, dolgu='karanlik'), Op(L_ * .5, 22.4, .95, 1.7, 'sivri', derin=.6, dolgu='karanlik', cerceve=('tas3', .22, .04))]
        m.cevre(xy, z - 5, zt, 'tas', {0: sl(w), 1: sl(d), 2: sl(w) + [Op(w / 2, 10.2, 1.4, 2.4, 'sivri', derin=.8, dolgu='k-ahsap', kademe=1)], 3: sl(d)})
        m.silme(xy, zt - .4, [(0, 0), (.18, .12), (.18, .34), (0, .4)], 'tas3', lodmax=0); m.fill([(*p, zt) for p in xy], 'yol')
        if not yeni:                                                            # 1890: kıyıya bakan iki yüzde dişler dökülmüş, kuzey köşede daha yüksek parça (Kargopoulo)
            for i, f, sd in ((0, lambda u: zt + (1.75 if u < 4.4 else .55), 3), (3, lambda u: zt + (1.8 if u > 7.2 else .8), 5)): p, q = xy[i], xy[(i + 1) % 4]; l = hypot(q[0] - p[0], q[1] - p[1]); yikik_duvar(m, p, q, zt, kirik(l, f, .28, 1.0, sd), .75, 'tas', 'tas2', uclar=(True, True))
        for i in range(4) if yeni else (1, 2): p, q = xy[i], xy[(i + 1) % 4]; l = hypot(q[0] - p[0], q[1] - p[1]); m.mazgal(p, (q[0] - (q[0] - p[0]) / l * .62, q[1] - (q[1] - p[1]) / l * .62), zt, 'tas3', 1.2, .85, 1.1, .6, 'sivri' if m.lod == 0 else 'duz', korkuluk=.55)
        if yeni:
            i = 1.6; m.cevre(dikd(-w / 2 + i, -d / 2 + i, w / 2 - i, d / 2 - i), zt, zt + 2.6, 'tas3', {k: [Op((w if k % 2 == 0 else d) / 2 - i, .5, .9, 1.4, 'dik', dolgu='karanlik')] for k in range(4)} if m.lod == 0 else None); m.piramit(dikd(-w / 2 + i, -d / 2 + i, w / 2 - i, d / 2 - i), zt + 2.55, 6.4, 'kursun', .5, .14)
    if yeni:
        with m.part('garnizon'):
            for x, y, a, w in ((-24, -18, 0, 13), (24, -19, 0, 12), (-26, 8, 80, 12)):
                z = zemin(x, y)
                with m.at(x, y, 0, a):
                    m.cevre(dikd(-w / 2, -2.8, w / 2, 2.8), z - 4, z + .7, 'tas'); m.cevre(dikd(-w / 2, -2.8, w / 2, 2.8), z + .7, z + 3.4, 'ahsap-dis', {0: [Op(w / 2, 0, 1.2, 2.1, 'dik', derin=.1, dolgu='k-ahsap'), Op(w * .2, .9, .8, .9, 'dik', derin=.1, dolgu='karanlik'), Op(w * .8, .9, .8, .9, 'dik', derin=.1, dolgu='karanlik')]}); m.besik(-w / 2, -2.8, w / 2, 2.8, z + 3.4, .5, 'kiremit-alaturka', .45, 'x', .4, kalkan='ahsap-dis')
