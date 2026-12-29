"""Rumeli Hisarı (Boğazkesen), 1452. Cephe -Y = Boğaz (doğu), +X kuzey. Plan rumeli-hisari-1453-01 (ölçekli kroki) üzerinden; z = 0 deniz kıyısı.
hal='1453': yeni taş, kurşun külahlar, ahşap garnizon, mescit; hal='1890': külahsız, yıpranmış, içi boş (evler ayrı modeldir)."""
from _bizans import *
OVER = {'tas': ('moloz-kesme', dict(renk='#B9AE9A')), 'tas2': ('kesme-tas-kucuk', dict(tas='#C0B5A0')), 'yol': ('moloz-tas', dict(renk='#A99E8A')), 'zemin': ('kuru-ot', {}), 'kem': ('tugla-osmanli', {}), 'kiy': ('kaya', {})}
W = lambda px, py: ((px - 172) * .735, (100 - py) * .735)            # kroki pikseli → metre
ZAG, SAR, HAL = W(32, 22), W(312, 38), W(172, 150)
def zemin(x, y):
    """Yamaç: kıyı 1,5 m; Zağanos ~50 m, Saruca ~42 m; ortada dere yatağı (tahmin D, sahnede gerçek arazi kullanılır)."""
    t = min(1., max(0., (y + 40) / 97)); s = t * t * (3 - 2 * t) * .55 + t * .45; o = 1 - .30 * math.exp(-((x + 8) / 46) ** 2) * sin(min(1, t * 1.05) * pi * .62)
    return 1.6 + (48 - 6.5 * (x + 103) / 206) * s * o
def kur(m, hal='1453'):
    m.over = {**OVER, **m.over}; tasarruf(m, 14., 6); yeni = hal == '1453'; sade = not yeni      # 1890 hâli öncelik 2 bütçesinde: dişleri seyrek ve aşınmış, küçük kuleler sade
    mz = dict(tas='tas2', yol='yol', dis=1.25, bos=.85, mh=1.7, mt=.55, tip='sivri' if m.lod == 0 else 'duz', kor=.6, **(dict(seyrek=1.9) if sade else {}))
    if sade and m.lod < 2: mz.update(dis=1.5, bos=1.25)
    adim = 8.5 if yeni else (14., 17., 14.)[m.lod]
    with m.part('zemin'): arazi(m, -128, 126, -62, 80, lambda x, y: .6 if y < -52 else zemin(x, y) if y > -45 else 1.4, 'zemin', (24 if m.lod < 2 else 20) if yeni else (18, 14, 12)[m.lod], 15 if yeni else 10 if m.lod < 2 else 12)
    P = [W(*p) for p in ((32, 22), (97, 47), (155, 49), (193, 48), (225, 48), (265, 48), (312, 38), (303, 103), (222, 106), (203, 130), (172, 150), (130, 152), (85, 152), (41, 155), (44, 98), (48, 62))]; P = P[::-1]
    kn = lambda a, b: next(i for i in range(len(P)) if P[i] == W(*a) and P[(i + 1) % len(P)] == W(*b)); orta = lambda i: hypot(P[(i + 1) % len(P)][0] - P[i][0], P[(i + 1) % len(P)][1] - P[i][1])
    kapi = lambda w, h: Op(0, 0, w, h, 'kemer', derin=1.4, dolgu='k-demir', cerceve=('mermer', .35, .08), kademe=1)
    KP = {kn((130, 152), (172, 150)): .62, kn((312, 38), (265, 48)): .32, kn((97, 47), (32, 22)): .5, kn((44, 98), (41, 155)): .4}
    with m.part('surlar'): sur_hatti(m, P, zemin, 9.2, 4.2, 'tas', adim, ops={k: [(orta(k) * v, kapi(3.2, 4.8))] for k, v in KP.items()}, kapali=True, gom=5., zmin=-4., **mz)
    r = random.Random(7)
    def buyuk(ad, c, R, h, n, kat, ic, kul):
        z = zemin(*c); a = [(i * 47 + 20, z + 5 + (h - 9) * i / (kat * 2), .42, 1.3) for i in range(kat * 2)] if m.lod == 0 else [(i * 110, z + h * .3 + i * 2.2, .5, 1.4) for i in range(4)]
        with m.part(ad), m.at(*c):
            kule(m, R, z - 11, z + h, 'tas', n, R * (.972 if n > 12 else 1), a, 'tas2', (26 if n > 12 else 24) if yeni else (19, 20, 20)[m.lod], 2.0, .9, 'sivri', (ic, 4.2), (ic + .9, kul) if yeni else None, yol='yol', silme='tas2')
            ici = atan2(-c[1] + 5, -c[0]); q = degrees_(ici)
            if m.lod < 2:                                              # avluya bakan kapı
                with m.at(0, 0, zemin(c[0] + R * cos(ici), c[1] + R * sin(ici)) - .2, q + 90): m.box(-2.0, -R - .25, -1.5, 2.0, -R + 1.2, 4.6, 'tas2'); m.duvar((-1.9, -R - .3), (1.9, -R - .3), 0, 4.5, 'tas2', [Op(1.9, .2, 1.9, 3.1, 'sivri', derin=.9, dolgu='k-ahsap', kademe=1)])
    buyuk('zaganos-kulesi', ZAG, 13.35, 21, 32 if yeni or m.lod < 2 else 24, 8, 7.4, 11.5); buyuk('saruca-kulesi', SAR, 11.65, 28, 30 if yeni or m.lod < 2 else 24, 9, 6.6, 10.5); buyuk('halil-pasa-kulesi', HAL, 11.65, 22, 12, 9, 6.6, 10.5)
    B = [((97, 47), 6.2, 15, 16), ((155, 49), 3.6, 13, 4), ((193, 48), 4.4, 12.5, 14), ((225, 48), 4.2, 12.5, 6), ((265, 48), 4.2, 12.5, 14), ((303, 103), 5.0, 14, 8), ((222, 106), 3.9, 12.5, 6), ((203, 130), 5.2, 14, 14), ((130, 152), 3.9, 12.5, 6), ((85, 152), 4.4, 13, 14), ((41, 155), 6.0, 15.5, 5), ((44, 98), 4.4, 13, 8), ((48, 62), 4.0, 12.5, 14)]
    lod_ = m.lod
    nb = lambda n: n if yeni or n <= 8 else (12, 24, 12)[m.lod]
    with m.part('burclar'):
        for i, (p, R, h, n) in enumerate(B):
            x, y = W(*p); z = zemin(x, y); m.lod = 2 if sade and lod_ == 1 else lod_      # 1890 orta düzeyi: küçük kuleler dişsiz
            with m.at(x, y, 0, 0 if n > 12 else (i * 31) % 90): kule(m, R, z - 7, z + h, 'tas', nb(n), R * .98, [(k * 60, z + h * .5, .3, 1.1) for k in range(6 if yeni else 3)] if m.lod == 0 else [], 'tas2', (14 if n > 5 else 12) if yeni else (12, 10, 10)[m.lod], 1.7, .55, 'sivri', yol='yol')
    m.lod = lod_
    with m.part('hisarpece'):                                          # kıyıda alçak top duvarı
        H = [W(*p) for p in ((150, 163), (182, 176), (212, 172), (243, 146), (240, 128), (207, 126))]; f = lambda x, y: 1.4
        L = [hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(H, H[1:])]
        sur_hatti(m, H, f, 4.4, 2.6, 'tas', 30, ops={} if sade and m.lod else {i: [(l * (j + .5) / max(1, int(l / 6.5)), Op(0, .5, 1.5, 1.3, 'basik', derin=1.4, dolgu='karanlik', cerceve=('tas2', .3, .04))) for j in range(max(1, int(l / 6.5)))] for i, l in enumerate(L[:4])}, gom=4.4, zmin=-4., **{**mz, 'mh': 1.4, 'kor': .5})
    if not yeni: return
    with m.part('garnizon'):
        with m.at(*W(190, 78), 0, 24):                                 # küçük mescit (vakıf): tek kubbe, minaresiz
            z = zemin(*W(190, 78)); m.cevre(dikd(-4.6, -4.6, 4.6, 4.6), z - 3, z + 5.6, 'tas2', {0: [Op(4.6, 3.2, 1.6, 2.7, 'sivri', derin=.5, dolgu='k-ahsap', kademe=1), Op(1.7, 4, 1., 1.7, 'dik', dolgu='p-osmanli'), Op(7.5, 4, 1., 1.7, 'dik', dolgu='p-osmanli')], 1: m.dizi(2, 9.2, lambda u, i: Op(u, 4, 1., 1.7, 'dik', dolgu='p-osmanli')), 3: m.dizi(2, 9.2, lambda u, i: Op(u, 4, 1., 1.7, 'dik', dolgu='p-osmanli'))})
            m.fill([(x, y, z + 5.6) for x, y in dikd(-4.6, -4.6, 4.6, 4.6)], 'kursun'); m.silme(dikd(-4.6, -4.6, 4.6, 4.6), z + 5.2, [(0, 0), (.2, .25), (.2, .4), (0, .42)], 'tas2'); m.prizma(cokgen(4.2, 8), z + 5.6, z + 7., 'tas2', ust=False)
            with m.at(0, 0, z + 7.): m.kubbe(4.3, 0, 'kursun', 3.4, 20, 6)
        for px, py, a, w in ((96, 78, 12, 15), (128, 72, -4, 18), (92, 120, 6, 16), (238, 74, -8, 17), (268, 78, 5, 14)):
            x, y = W(px, py); z = zemin(x, y)
            with m.at(x, y, 0, a):
                zz = max(zemin(x + s * w / 2, y + t * 3.2) for s in (-1, 1) for t in (-1, 1)); m.cevre(dikd(-w / 2, -3.2, w / 2, 3.2), min(z, zz) - 4, zz + .3, 'tas'); m.cevre(dikd(-w / 2, -3.2, w / 2, 3.2), zz + .3, zz + 3.3, 'ahsap-dis', {0: [Op(w / 2, .1, 1.3, 2.2, 'dik', derin=.12, dolgu='k-ahsap')] + [Op(w * k, 1.1, .8, .9, 'dik', derin=.1, dolgu='karanlik') for k in (.14, .32, .68, .86)]})
                m.besik(-w / 2, -3.2, w / 2, 3.2, zz + 3.3, .5, 'kiremit-alaturka', .5, 'x', .4, kalkan='ahsap-dis')
def degrees_(a): return a * 180 / pi
