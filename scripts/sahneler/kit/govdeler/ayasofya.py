"""Ayasofya ortak gövdesi (1453 ve 1890).

kur(m, hal='1453')  : 1453 = gövde + çan kulesi + atriyum + vaftizhane + skeuophylakion (minaresiz, haçlı)
kur(m, hal='1890')  : yalnız ortak gövde + vaftizhane kütlesi + skeuophylakion kalıntısı; çan kulesi, atriyum, haç yok;
                      dış narteksin ortasında kapı. Minare, türbe, Osmanlı payandası, Fossati rengi 1890 dosyasında eklenir.
Eksen (Blender): batı girişi -Y, güney +X. Kubbe merkezi O modelde (0, OY=3.6). Belgedeki (x, z) → modelde (x, 3.6 - z).
Malzeme takma adları (m.over ile değiştirilir): ana (sıva), ek (almaşık eklentiler), kemer (tuğla), silme (taş), kursun, pencere, timpan.
Düğümler: govde, timpan, payanda, kare, yarim-kubbe, eksedra, kubbe, narteks, ucan-payanda, merdiven-kulesi, yan-ek, dogu-payanda, apsis.
"""
from _bizans import *

OY = 3.6
OVER = {'ana': ('siva-tugla-iri', dict(renk='#BDAA90')), 'timpan': ('siva-tugla-iri', dict(renk='#B39A80', seed=57, dokuk=.34)),
        'ek': ('almasik-bizans', dict(tas='#B5AA96', harc='#C9BBA4')), 'kemer': ('tugla-bizans', dict(tugla='#A15A42')),
        'silme': ('kesme-tas-kucuk', dict(tas='#C9BFAE')), 'kursun': ('kursun', dict(renk='#8C939B')), 'kursun-koyu': ('kursun', dict(renk='#747B83', en=.6)),
        'pencere': ('p-bizans', dict(cerceve='#A79C8A', nx=6, ny=10, kalin=.08)), 'mermer': ('mermer-blok', dict(renk='#DDD6C8'))}
HB = 21.3
KEM = ('kemer', .42, .05)

def pen(u, v, w, h, kemer=KEM, **k): return Op(u, v, w, h, 'kemer', derin=.55, dolgu='pencere', kemer=kemer, **k)

def pd(u, v, w, h, **k): return pen(u, v, w, h, None, ic='kemer', **k)          # sade: yalnız tuğla girinti

def _yan(m, hal):
    """Güney yarı (x > 0); kuzey ayna ile kurulur."""
    X = 35.5; L = 76.6; u = lambda y: y + 38.3
    with m.part('govde'):
        ops = []
        for c in (-28.6, 28.6):                                        # köşe gözleri: alt pencereler, galeri üçlüsü, tonoz alınlığı
            for d in (-5., 0, 5.):
                if c < 0 and d < -4: continue                          # merdiven kulesinin arkası
                ops.append(pen(u(c + d), 3.0, 2.1, 5.2)); ops.append(pen(u(c + d), 12.0, 2.9, 6.6))
            ops += [pen(u(c), 20.6, 2.6, 4.0), pen(u(c - 3.5), 20.6, 1.7, 2.7), pen(u(c + 3.5), 20.6, 1.7, 2.7)]
        for c in (-6.6, 6.6):
            for d in (-2.3, 2.3): ops += [pen(u(c + d * (1.15 if (c > 0) == (d > 0) else .85)), 12.6, 2.3, 5.6)]
            if hal: ops.append(pen(u(c * 1.18), 3.2, 1.9, 4.6))
            ops.append(pen(u(c), 20.2, 2.2, 2.9))
        tepe = []
        for c, w, f in ((28.6, 15.4, 5.2), (6.6, 9.8, 3.4), (-6.6, 9.8, 3.4), (-28.6, 15.4, 5.2)) if m.lod < 2 else ((28.6, 15.4, 5.2), (-28.6, 15.4, 5.2)): tepe += [(uu, z) for uu, z in yay(u(c), w, HB, f, 12 if m.lod == 0 else 5 if m.lod == 1 else 3)]
        m.duvar((X, -38.3), (X, 38.3), 0, HB, 'ana', ops, tepe=tepe)
        for c, w, f, x1 in ((28.6, 15.4, 5.2, 14.), (-28.6, 15.4, 5.2, 14.), (6.6, 9.8, 3.4, 16.), (-6.6, 9.8, 3.4, 16.))[:4 if m.lod < 2 else 2]:
            with m.at(X, c, 0, 90): tonoz_dam(m, 0, w, HB, f, -.35, X - x1)
        # taş kuşak ve saçak
        pr = [(0, 0), (.10, .03), (.10, .55), (0, .6)]
        for a, b in ((-31, -19.4), (-11.6, -4.1), (4.1, 11.6), (19.4, 38.3)): m.silme([(X, a), (X, b)], 1.25, pr, 'silme', kapali=False, lodmax=0)
        for a, b in ((-20.6, -19.4), (-1.4, 1.4), (-11.7, -11.6), (19.4, 20.6), (36.6, 38.3)):
            if b - a > .5: m.silme([(X, a), (X, b)], HB - .35, [(0, 0), (.18, .10), (.30, .28), (.42, .30), (.42, .42), (0, .5)], 'silme', kapali=False, lodmax=0)
        # galeri kat silmesi
        for a, b in ((-31, -19.4), (-11.6, 11.6), (19.4, 38.3)): m.silme([(X, a), (X, b)], 10.4, [(0, 0), (.16, .12), (.16, .30), (0, .36)], 'silme', kapali=False, lodmax=0)
    with m.part('payanda'):
        for s in (-1, 1):
            if m.lod == 2:
                y = s * 15.5; m.poly([(38.4, y - 3.75, 0), (38.4, y + 3.75, 0), (38.4, y + 3.75, 23.6), (38.4, y - 3.75, 23.6)], 'ek'); m.poly([(38.4, y - 3.75, 23.6), (38.4, y + 3.75, 23.6), (32, y + 3.75, 27.4), (32, y - 3.75, 27.4)], 'kursun')
                for q in (-1, 1):
                    P = [(35.4, y + q * 3.75, 0), (38.4, y + q * 3.75, 0), (38.4, y + q * 3.75, 23.6), (35.4, y + q * 3.75, 25.4)]; m.poly(P[::-q], 'ek')
                    P = [(16, y + q * 3.75, 21), (32, y + q * 3.75, 21), (32, y + q * 3.75, 34.6), (16, y + q * 3.75, 34.6)]; m.poly(P[::-q], 'ana')
                    P = [(16, y + q * 3.75, 34.6), (32, y + q * 3.75, 34.6), (32, y, 36.2), (16, y, 36.2)]; m.poly(P[::-q], 'kursun')
                m.poly([(32, y - 3.75, 26), (32, y + 3.75, 26), (32, y + 3.75, 34.6), (32, y, 36.2), (32, y - 3.75, 34.6)], 'ana'); continue
            y0, y1 = s * 15.5 - 3.75, s * 15.5 + 3.75
            with m.at(0, s * 15.5, 0):
                # dış alt kütle: duvardan taşar, iki kademeli kurşun sırtlı
                lv = [(-3.75, 0), (3.75, 0), (3.75, 1)]
                m.duvar((38.4, -3.75), (38.4, 3.75), 0, 23.6, 'ek', [Op(3.75, 0, 2.2, 4.4, 'kemer', derin=1.0, dolgu='k-ahsap', kademe=1, kademe_en=.35, uzakta=False), pd(3.75, 9.2, 1.3, 2.8), pd(3.75, 16.4, 1.1, 2.4)])
                m.duvar((31.6, 3.75), (31.6, -3.75), 0, 1, 'ek') if False else None
                for q in (-1, 1):
                    a, b = ((35.4, -3.75), (38.4, -3.75)) if q < 0 else ((38.4, 3.75), (35.4, 3.75))
                    m.duvar(a, b, 0, 23.6, 'ek', tepe=[(3.0, 25.6), (0, 23.6)] if q < 0 and False else None)
                m.poly([(38.7, -4.0, 23.4), (38.7, 4.0, 23.4), (31.7, 4.0, 27.6), (31.7, -4.0, 27.6)], 'kursun', [(0, 0), (8, 0), (8, 8), (0, 8)])
                for q in (-1, 1):
                    P = [(35.5, 21.0), (38.4, 21.0), (38.4, 23.5), (31.8, 27.4), (31.8, 21.0)]
                    m.fill([(x, q * 3.76, z) for x, z in (P if q < 0 else P[::-1])], 'ek')
                    m.poly([(38.7, q * 4.0, 23.15), (31.7, q * 4.0, 27.35), (31.7, q * 4.0, 27.6), (38.7, q * 4.0, 23.4)][::(1 if q > 0 else -1)], 'kursun')
                m.poly([(38.7, -4., 23.15), (38.7, 4., 23.15), (38.7, 4., 23.4), (38.7, -4., 23.4)], 'kursun')
                # üst kule (taretli)
                xo, xi = 32.0, 25.6; ZT = 33.4
                T = yay(3.75, 7.5, ZT, 3.1, m.seg(12, 4))
                m.duvar((xo, -3.75), (xo, 3.75), 22, ZT, 'ana', [pd(3.75, 5.6, 1.0, 2.2, kademe=1), Op(3.75, 10.9, 1.9, 1.9, 'yuvarlak', derin=.18, dolgu='kemer', uzakta=False)], tepe=T)
                m.duvar((xi, 3.75), (xi, -3.75), 30, ZT, 'ana', tepe=T)
                for q in (-1, 1):
                    a, b = ((xi, -3.75), (xo, -3.75)) if q < 0 else ((xo, 3.75), (xi, 3.75))
                    m.duvar(a, b, 20.5, ZT, 'ana', [Op(3.2, 7.6, .7, 1.7, 'kemer', derin=.4, dolgu='karanlik')])
                    a, b = ((14.6, -3.4), (xi, -3.4)) if q < 0 else ((xi, 3.4), (14.6, 3.4))
                    m.duvar(a, b, 20.5, 33.2, 'ana', [Op(6., 2.2, 3.4, 6.2, 'kemer', derin=.8, dolgu='karanlik', uzakta=False), Op(6., 10.2, .7, 1.5, 'kemer', derin=.4, dolgu='karanlik')])
                with m.at(xo, 0, 0, 90): tonoz_dam(m, 0, 7.5, ZT, 3.1, -.3, xo - xi + .3, uclar=(True, True))
                m.besik(14.6, -3.4, xi, 3.4, 33.2, .30, 'kursun', .3, 'x', 0, .2, 'kursun', None, False)
                m.silme([(xi, -3.75), (xo, -3.75), (xo, 3.75), (xi, 3.75)], 32.7, [(0, 0), (.14, .08), (.24, .26), (.24, .36), (0, .42)], 'silme', kapali=False)
    with m.part('timpan'):
        XT = 14.9
        ops = [pd(11 + d * 2.75, 1.6, 1.5, 3.1 - .28 * abs(d) * (abs(d) == 3), kademe=0) for d in range(-3, 4)]
        ops += [pd(11 + d * 2.6, 6.6 - (.25 * abs(d) if abs(d) == 2 else 0), 1.55 if abs(d) < 2 else 1.2, 3.7 - .75 * abs(d)) for d in range(-2, 3)]
        m.duvar((XT, -11), (XT, 11), 22.4, 24.6, 'timpan', ops, tepe=yay(11, 22, 24.6, 10.9, m.seg(24, 6)))
        m.silme([(XT, -11), (XT, 11)], 28.15, [(0, 0), (.16, .1), (.16, .28), (0, .34)], 'silme', kapali=False, lodmax=0)
    with m.part('merdiven-kulesi'):
        xy = dikd(31, -41.5, 40.4, -31.6); Z = 23.4
        m.cevre(xy, 0, Z, 'ek', {0: [pd(4.7, 3.5, 1.1, 2.4), pd(4.7, 10., 1.1, 2.4), pd(4.7, 17., 1.6, 2.8)], 1: [pd(4.9, 6.5, 1.1, 2.4), pd(4.9, 13., 1.1, 2.4), pd(3.4, 19., 1.2, 2.4), pd(6.5, 19., 1.2, 2.4)], 2: [pd(3, 9.5, 1.1, 2.4), pd(3, 16.5, 1.1, 2.4)]})
        m.silme(xy, Z - .4, [(0, 0), (.2, .12), (.34, .34), (.34, .5), (0, .5)], 'silme'); m.kirma(31, -41.5, 40.4, -31.6, Z + .1, .30, 'kursun', .4, .16, 'kursun')
        m.silme(xy, 9.2, [(0, 0), (.12, .1), (.12, .3), (0, .36)], 'silme', lodmax=0)
    with m.part('yan-ek'):
        m.duvar((35.4, -4.2), (42.2, -4.2), 0, 10.2, 'ek', [Op(3.6, 0, 3.0, 5.6, 'kemer', derin=2, dolgu='karanlik', kemer=KEM, kademe=1, kademe_en=.3, uzakta=False)], tepe=[(0, 13.0)] if False else None)
        m.duvar((42.2, 4.2), (35.4, 4.2), 0, 10.2, 'ek', [Op(3.2, 0, 3.0, 5.6, 'kemer', derin=2, dolgu='karanlik', kemer=KEM, kademe=1, kademe_en=.3, uzakta=False)])
        m.duvar((42.2, -4.2), (42.2, 4.2), 0, 10.2, 'ek', [pen(2.4, 5.2, 1.2, 2.8), pen(6.0, 5.2, 1.2, 2.8), Op(4.2, 0, 2.0, 3.8, 'kemer', derin=.6, dolgu='k-ahsap', cerceve=('mermer', .3, .06), uzakta=False)])
        with m.at(0, 0, 0, 90):                                        # tek yönlü kurşun sundurma: +X'e iner
            m.tekyon(-4.2, -42.2, 4.2, -35.45, 10.2, 12.6, 'kursun', .4, .3, .18, 'kursun')
        for q in (-1, 1):
            P = [(35.45, 10.2), (42.2, 10.2), (35.45, 12.55)]; m.poly([(x, q * 4.2, z) for x, z in (P if q < 0 else P[::-1])], 'ek')

def _orta(m, hal):
    """Kubbe karesi, yarım kubbeler, eksedralar, ana dam, uç tonozları."""
    with m.part('govde'):
        ic = [(-17.5, -30, 24.), (17.5, -30, 24.), (17.5, 30, 24.), (-17.5, 30, 24.)]; dis = [(-35.7, -38.5, HB + .05), (35.7, -38.5, HB + .05), (35.7, 38.5, HB + .05), (-35.7, 38.5, HB + .05)]
        m.loft([dis, ic], 'kursun', ust=True)
        # batı yüzü (iç narteks damının üstü) ve batı/doğu tonoz alınlıkları
        for s in (-1, 1):
            with m.at(rot=0 if s < 0 else 180):
                ap = s < 0
                m.duvar((-9.6, -38.35), (9.6, -38.35), 21, 23.6, 'ana', [Op(9.6, 2.3, 13.6, 7.6, 'kemer', derin=1.1, dolgu='pencere', kemer=('kemer', .9, .10))] if ap else [], tepe=yay(9.6, 19.2, 23.6, 8.7, m.seg(18, 5)))
                if ap and m.lod < 2:                                   # yarım daire pencerenin iki mermer payesi
                    g = .72 if hasattr(m, 'aya7_tas') else 0.                # V7: payeler duvar yüzünün gerisinde
                    for x in (-2.35, 2.35): m.box(x - .28, -38.9 + g, 23.3, x + .28, -37.6 + g * .8, 29.6 if not g else 30.6, 'mermer')
                    m.box(-6.8, -38.75 + g, 26.4, 6.8, -37.7 + g * .8, 26.75, 'mermer', alt=True)
                tonoz_dam(m, 0, 19.2, 23.6, 8.7, -38.75, -24, n=16)
    with m.part('eksedra'):
        for sx in (-1, 1):
            for sy in (-1, 1):
                a0 = {(1, 1): -48, (-1, 1): 48, (-1, -1): 132, (1, -1): 228}[(sx, sy)]
                with m.at(sx * 10.6, sy * 25.6):
                    R = 7.7; m.dilim(R, 22.0, 27.6, 'ana', [pd(M.aciu(R, 186 * f), 1.4, 1.7, 3.2, uzakta=False) for f in (.14, .38, .62, .86)], a0, a0 + 186, 16)
                    m.halka_silme(R, 27.3, [(0, 0), (.16, .08), (.30, .28), (.30, .42), (0, .46)], 'silme', 16, a0=a0, a1=a0 + 186)
                    if m.lod == 2: m.torna([(R, 27.6), (0, 31.0)], 12, 'kursun', a0, a0 + 186, en_az=4)
                    else: m.kubbe(R + .28, 27.7, 'kursun', 3.6, 28, 5, a0, a0 + 186)
    with m.part('yarim-kubbe'):
        for sy in (-1, 1):
            a0 = 180 if sy < 0 else 0
            with m.at(0, sy * 15.5):
                R = 17.3; ops = [pd(M.aciu(R, 180 * (i + .5) / 9), 3.6, 1.9, 3.7, uzakta=False) for i in range(9) if i % 2 == 0]
                m.dilim(R, 23.2, 31.8, 'ana', ops, a0, a0 + 180, 27)
                m.halka_silme(R, 31.4, [(0, 0), (.2, .1), (.4, .34), (.4, .5), (0, .55)], 'silme', 27, a0=a0, a1=a0 + 180)
                m.kubbe(R + .35, 31.9, 'kursun', 6.9, 54, 7, a0, a0 + 180)
                if m.lod == 0:                                         # pencere aralarında alçak plastırlar
                    for i in (1, 3, 5, 7):
                        with m.at(rot=a0 + 180 * (i + .5) / 9): m.box(R - .1, -1.0, 24, R + .55, 1.0, 30.9, 'ana', ust=False); m.poly([(R + .55, -1., 30.9), (R + .55, 1., 30.9), (R - .1, 1., 31.35), (R - .1, -1., 31.35)], 'kursun')
    with m.part('kare'):
        K = 18.6; Z = 40.0
        for s in (0, 180):                                             # kuzey-güney yüzü: dışa açık büyük kemer
            with m.at(rot=s):
                m.duvar((K, -K), (K, K), 22, Z, 'ana', [Op(K, .4, 21.4, 13.1, 'kemer', derin=3.75, dolgu=None, kemer=('kemer', 1.25, .10), ic='ana')], kalin=3.75)
        for s in (90, 270):
            with m.at(rot=s): m.duvar((K, -K), (K, K), 31, Z, 'ana')
        m.silme(dikd(-K, -K, K, K), Z - .55, [(0, 0), (.25, .10), (.45, .40), (.85, .50), (.85, .80), (.3, .95)], 'silme')
        m.poly([(-K - .3, -K - .3, Z + .4), (K + .3, -K - .3, Z + .4), (K + .3, K + .3, Z + .4), (-K - .3, K + .3, Z + .4)], 'kursun')

def _kubbe(m, hal):
    with m.part('kubbe'):
        z = 40.45; R = 18.1; H = 4.0; n = 40
        if m.lod < 2: m.torna([(R + .15, z), (R + .5, z + .1), (R + .5, z + .4), (R, z + .5)], 80, 'silme')
        with m.at(rot=0):
            if m.lod == 0:
                m.dilim(R, z + .4, z + H + .4, 'kursun-koyu', [Op(M.aciu(R, 360 * (i + .5) / n), .25, 1.62, 3.2, 'kemer', derin=1.6, dolgu='pencere') for i in range(n)], 0, 360, 80)
            elif m.lod == 1:
                m.dilim(R, z + .4, z + H + .4, 'kursun-koyu', [Op(M.aciu(R, 360 * (i + .5) / n), .25, 1.62, 3.2, 'dik', dolgu='karanlik') for i in range(n)], 0, 360, 80)
            else: m.torna([(R, z), (R, z + H + .4)], 48, 'kursun-koyu')
        zt = z + H + .4
        # diş sırtları: dıştan kubbeye eğik kurşun
        m.torna([(R, zt - .02), (R + .16, zt), (R + .16, zt + .14), (14.75, zt + 1.95)], 80 if m.lod < 2 else 48, 'kursun-koyu')
        if m.lod == 0:                                                 # her dişin üstünde yuvarlak sırt
            for i in range(n):
                with m.at(rot=360 * i / n):
                    w = .78; a, b = (R + .3, zt - .35), (14.75, zt + 1.98); t = .42
                    m.poly([(a[0], -w, a[1] + .1), (a[0], w, a[1] + .1), (a[0], .45, a[1] + t + .35), (a[0], -.45, a[1] + t + .35)], 'kursun-koyu')
                    A = [(a[0], w, a[1] + .1), (a[0], .45, a[1] + t + .35), (a[0], -.45, a[1] + t + .35), (a[0], -w, a[1] + .1)]; B = [(b[0], w * .72, b[1] - .12), (b[0], .3, b[1] + .22), (b[0], -.3, b[1] + .22), (b[0], -w * .72, b[1] - .12)]
                    for j in range(3): m.poly([A[j], B[j], B[j + 1], A[j + 1]], 'kursun-koyu')
        # kubbe: görünen üst bölüm, küre kesiti (dış R 16.35, tepe 56.3)
        Rs = 16.35; zc = 56.3 - Rs; r0 = 14.95; a0 = math.asin(r0 / Rs); k = {0: 8, 1: 5, 2: 3}[m.lod]
        pr = [(Rs * sin(a0 * (1 - i / k)), zc + Rs * cos(a0 * (1 - i / k))) for i in range(k)] + [(0, zc + Rs)]
        old = m.lod; m.lod = 0; m.torna(pr, {0: 64, 1: 32, 2: 12}[old], 'kursun', uvr=15.28); m.lod = old
        if m.lod == 0:                                                 # 40 kaburga izi: ince yassı sırt
            for i in range(n):
                with m.at(rot=360 * i / n):
                    for (p, q) in zip(pr[:5], pr[1:6]):
                        w0, w1 = .30 * p[0] / 14.95 + .05, .30 * q[0] / 14.95 + .05; c = .09
                        P = lambda e, w, sg: (e[0] + c * e[0] / Rs, sg * w, e[1] + c * (e[1] - zc) / Rs)
                        m.poly([P(p, w0, -1), P(p, w0, 1), P(q, w1, 1), P(q, w1, -1)], 'kursun')
        if m.lod < 2: m.torna([(1.0, 56.15), (1.0, 56.45), (.55, 56.75), (.3, 57.0)], 16, 'kursun', ust=True)
    if hal == '1453':
        with m.part('hac'): m.alem(0, 0, 56.9, 3.6, 'yaldiz', 'hac')

def _narteks(m, hal):
    with m.part('narteks'):
        X = 30.6; Y0, Y1 = -48.3, -38.3; Z = 20.6; n = 9 if m.lod < 2 else 3
        # iç narteks + galeri: batı duvarı (dış narteks damının üstü)
        ops = [pen(2 * X * (i + .5) / n, 2.3, 3.7, 5.3, ('kemer', .5, .06)) for i in range(n)]
        m.duvar((-X, Y0), (X, Y0), 11.2, Z, 'ana', ops)
        if m.lod == 0:                                                 # galeri pencerelerinin mermer ikili bölmesi
            for i in range(n):
                x = -X + 2 * X * (i + .5) / n
                for d in (-.65, .65): m.kutu(x + d, Y0 + .25, 13.5, .20, .3, 4.4, 'mermer', ust=False)
                m.kutu(x, Y0 + .25, 16.3, 3.7, .26, .22, 'mermer', alt=True)
            for i in range(n - 1):
                x = -X + 2 * X * (i + 1) / n; m.box(x - .75, Y0 - .35, 11.2, x + .75, Y0, 19.9, 'ana', ust=True)
        for a, b in (((X, Y0), (X, Y1)), ((-X, Y1), (-X, Y0))): m.duvar(a, b, 0, Z, 'ana', [pen(3.6, 12.6, 2.4, 5.), Op(3.4, 0, 2.6, 4.8, 'dik', derin=.7, dolgu='k-tunc', cerceve=('mermer', .45, .08))])
        m.silme([(-X, Y1), (-X, Y0), (X, Y0), (X, Y1)], Z - .5, [(0, 0), (.2, .12), (.36, .36), (.36, .52), (0, .56)], 'silme', kapali=False)
        with m.at(0, 0, 0): m.tekyon(-X, Y0, X, Y1, Z, 22.9, 'kursun', .4, .35, .18, 'kursun')
        for q in (-1, 1):
            P = [(Y0, Z), (Y1, Z), (Y1, 22.8)]; m.poly([(q * X, y, z) for y, z in (P if q > 0 else P[::-1])], 'ana')
        # dış narteks
        Ya = -54.0; Zs = 9.6; ops = []
        for i in range(n):
            u = 2 * X * (i + .5) / n
            if i in (1, 7) or (i == 4 and hal != '1453'): ops.append(Op(u, 0, 2.7, 5.2, 'dik', derin=.6, dolgu='k-tunc', cerceve=('mermer', .5, .09))); ops.append(pen(u, 6.4, 1.6, 2.1))
            elif i == 4: ops.append(pen(u, 2.2, 3.0, 5.6))
            else: ops += [pen(u, 2.4, 3.3, 5.6, ('kemer', .5, .06))]
        m.duvar((-X, Ya), (X, Ya), 0, Zs, 'ana', ops)
        if m.lod == 0:
            for i in range(n):
                if i in (1, 7) or (i == 4 and hal != '1453'): continue
                x = -X + 2 * X * (i + .5) / n
                for d in (-.6, .6): m.kutu(x + d, Ya + .28, 2.4, .2, .3, 4.6, 'mermer', ust=False)
                m.kutu(x, Ya + .28, 5.3, 3.3, .26, .24, 'mermer', alt=True)
        for a, b in (((X, Ya), (X, Y0)), ((-X, Y0), (-X, Ya))): m.duvar(a, b, 0, Zs, 'ana', [Op(2.85, 0, 2.4, 4.6, 'dik', derin=.6, dolgu='k-tunc', cerceve=('mermer', .4, .08))])
        m.silme([(-X, Y0), (-X, Ya), (X, Ya), (X, Y0)], Zs - .45, [(0, 0), (.16, .1), (.32, .32), (.32, .48), (0, .5)], 'silme', kapali=False)
        m.silme([(-X, Y0), (-X, Ya), (X, Ya), (X, Y0)], 1.25, [(0, 0), (.10, .03), (.10, .55), (0, .6)], 'silme', kapali=False, lodmax=-1)
        m.tekyon(-X, Ya, X, Y0, Zs, 11.5, 'kursun', .4, .3, .18, 'kursun')
        for q in (-1, 1):
            P = [(Ya, Zs), (Y0, Zs), (Y0, 11.4)]; m.poly([(q * X, y, z) for y, z in (P if q > 0 else P[::-1])], 'ana')
    with m.part('ucan-payanda'):
        for x in ((-23.8, -17.0, -10.2, 10.2, 17.0, 23.8) if m.lod < 2 else (-20.4, 20.4)):
            w = 1.25 if m.lod < 2 else 3.6; pr = [(-58.4, 0), (-54.05, 0), (-54.05, 9.1)]
            if m.lod < 2:
                k = {0: 8, 1: 3}[m.lod]; R = 6.2                       # kemerin alt yüzü: dış narteks damının üstünden galeri duvarına
                for i in range(1, k + 1): t = i / k; pr.append((-54.05 + 5.7 * t, 9.1 + 6.2 * sin(t * pi / 2) + .9 * t))
            else: pr.append((-48.35, 14.))
            pr += [(-48.35, 18.9), (-54.6, 15.0), (-58.4, 12.2)]
            levha(m, pr, x - w, x + w, 'ek', 'kursun', ust=(len(pr) - 3, len(pr) - 2))
            if m.lod == 0: m.silme([(x - w, -54.05), (x - w, -58.4), (x + w, -58.4), (x + w, -54.05)], .0, [(.28, 0), (.28, .9), (0, 1.15)], 'silme', kapali=False)

def _dogu(m, hal):
    with m.part('govde'):
        L = 71.; u = lambda x: 35.5 - x; ops = []
        for s in (-1, 1):
            for x in (20.8, 25.6): ops += [pen(u(s * x), 12.2, 2.2, 5.6), pen(u(s * x), 21.0 if False else 7.2, 1.5, 3.2)]
        tepe = []
        for c in (-26.6, 26.6): tepe += yay(u(c), 15.4, HB, 4.6, m.seg(12, 4)) if False else []
        m.duvar((35.5, 38.3), (-35.5, 38.3), 0, HB, 'ana', ops)
        m.duvar((-35.5, -38.3), (-30.6, -38.3), 0, HB, 'ana'); m.duvar((30.6, -38.3), (35.5, -38.3), 0, HB, 'ana')
        m.silme([(35.5, 38.3), (8.4, 38.3)], HB - .35, [(0, 0), (.18, .10), (.30, .28), (.42, .30), (.42, .42), (0, .5)], 'silme', kapali=False); m.silme([(-8.4, 38.3), (-35.5, 38.3)], HB - .35, [(0, 0), (.18, .10), (.30, .28), (.42, .30), (.42, .42), (0, .5)], 'silme', kapali=False)
    with m.part('apsis'):
        A = [(8.3, 38.2), (8.3, 41.6), (4.1, 46.7), (-4.1, 46.7), (-8.3, 41.6), (-8.3, 38.2)]; Z = 23.4; o = {}
        for i in range(5):
            l = hypot(A[i + 1][0] - A[i][0], A[i + 1][1] - A[i][1])
            if i in (1, 3): o[i] = [pen(l / 2, 5.0, 2.5, 5.6, kademe=1, kademe_en=.3), pen(l / 2, 14.2, 2.5, 5.6, kademe=1, kademe_en=.3)]
            elif i == 2: o[i] = [pen(l / 2 + d, z, 1.9, 5.8, kademe=1, kademe_en=.18) for d in (-2.35, 2.35) for z in (5.0, 14.2)] if False else [pen(l / 2, z, 3.2, 6.2, kademe=1, kademe_en=.3) for z in (5.0, 14.2)]
        for i in range(5): m.duvar(A[i], A[i + 1], 0, Z, 'ana', o.get(i, ()))
        m.silme(A, 12.0, [(0, 0), (.16, .12), (.16, .34), (0, .4)], 'silme', kapali=False, lodmax=0); m.silme(A, 1.25, [(0, 0), (.10, .03), (.10, .55), (0, .6)], 'silme', kapali=False, lodmax=0)
        m.silme(A, Z - .45, [(0, 0), (.2, .12), (.42, .36), (.42, .54), (0, .58)], 'silme', kapali=False)
        T = (0, 38.0, 29.6); B = [(x * 1.055, 38.2 + (y - 38.2) * 1.06, Z + .1) for x, y in A]; C = [(x * .62, 38.1 + (y - 38.2) * .66, Z + 4.3) for x, y in A]
        for i in range(5):
            l = hypot(B[i + 1][0] - B[i][0], B[i + 1][1] - B[i][1])
            m.poly([B[i], B[i + 1], C[i + 1], C[i]], 'kursun', [(0, 0), (l, 0), (l * .81, 5), (l * .19, 5)]); m.poly([C[i], C[i + 1], T], 'kursun', [(0, 5), (l * .62, 5), (l * .31, 10)])
    with m.part('dogu-payanda'):                                       # 1317, II. Andronikos: dört eğik "piramit"
        for x, w, y1, zt in ((-31.6, 3.4, 48.2, 20.2), (-13.6, 2.9, 47.2, 19.4), (13.6, 2.9, 47.2, 19.4), (31.6, 3.4, 48.2, 20.2)):
            pr = [(38.25, 0), (y1, 0), (y1 - .35, 4.6), (y1 - 1.5, 5.4), (40.2, zt - 1.6), (38.25, zt)]
            if m.lod == 2: pr = [(38.25, 0), (y1, 0), (y1 - .8, 5.), (38.25, zt)]
            levha(m, pr, x - w, x + w, 'ek', 'silme', ust=(2, 4) if m.lod < 2 else (2,))
            if m.lod == 0:
                with m.at(x, y1, 0, 180): m.silme([(-w, 0), (w, 0)], 0, [(0, 0), (.25, 0), (.25, .7), (0, .95)][1:], 'silme', kapali=False)
        for s in (-1, 1):                                              # alçak ek odalar, kurşun semerli
            a, b = (16.6, 28.1)
            x0, x1 = (a, b) if s > 0 else (-b, -a)
            m.duvar((x1, 43.6), (x0, 43.6), 0, 5.4, 'ek', [Op(3.2, 1.7, 1.4, 2.6, 'kemer', derin=.4, dolgu='pencere', kemer=KEM), Op(8.0, 1.7, 1.4, 2.6, 'kemer', derin=.4, dolgu='pencere', kemer=KEM)])
            with m.at((x0 + x1) / 2, 0, 0, 180): m.tekyon(-(b - a) / 2, -43.6, (b - a) / 2, -38.35, 5.4, 6.9, 'kursun', .35, .0, .16, 'kursun')

def cankulesi(m):
    with m.part('cankulesi'):
        a, y0, y1 = 3.9, -60.6, -52.6; xy = dikd(-a, y0, a, y1); Z = 23.0
        o = lambda alt: [Op(3.9 + d, 17.6, 1.55, 3.7, 'kemer', derin=1.2, dolgu='karanlik', kemer=KEM, uzakta=False) for d in (-1.4, 1.4)] + ([Op(3.9, 0, 2.4, 4.2, 'kemer', derin=.7, dolgu='k-ahsap', kademe=1, kademe_en=.35, kemer=KEM), pen(3.9, 8.2, 1.0, 2.2)] if alt else [pen(3.9, 12.6, .9, 2.)])
        m.cevre(xy, 0, Z, 'ek', {i: o(i == 0) for i in range(4)})
        for z in (6.6, 15.9): m.silme(xy, z, [(0, 0), (.14, .1), (.14, .3), (0, .36)], 'silme', lodmax=0)
        m.silme(xy, Z - .4, [(0, 0), (.2, .12), (.36, .34), (.36, .5), (0, .52)], 'silme'); m.piramit(xy, Z + .05, 5.4, 'kursun', .45, .16, 'kursun')
        if m.lod == 0:                                                 # açıklık ortası sütunceler
            for s in (0, 90, 180, 270):
                with m.at(0, (y0 + y1) / 2, 0, s): m.kutu(0, -a - .02 if s % 180 else -a - .12, 17.5, .5, .24, .14, 'silme', alt=True)
        # yanındaki alçak, eğik çatılı sarnıç merdiveni (Grelot)
        m.duvar((4.0, -58.2), (8.9, -58.2), 0, 3.4, 'ek', [Op(2.4, 0, 1.5, 2.5, 'kemer', derin=.8, dolgu='karanlik', kemer=KEM)]); m.duvar((8.9, -58.2), (8.9, -54.1), 0, 3.4, 'ek')
        m.tekyon(4.0, -58.2, 8.9, -54.05, 3.4, 5.0, 'kiremit', .3, .1, .14); m.poly([(8.9, -58.2, 3.4), (8.9, -54.05, 3.4), (8.9, -54.05, 4.95)], 'ek')

def vaftizhane(m, hal='1453'):
    """OSM izi: merkez (51.3, z +32.2), 17.8 × 16.5 (apsis ve revak dahil)."""
    with m.part('vaftizhane'), m.at(51.3, -32.2):
        if m.lod == 2: m.box(-6.7, -6.7, 0, 6.7, 6.7, 10.2, 'ana', mat_ust='kursun'); m.torna([(6.1, 10.2), (6.1, 12.8), (3.9, 15.2), (0, 16.1)], 24, 'kursun'); return
        a = 6.7; Z = 10.2; xy = dikd(-a, -a, a, a)
        alt = lambda kapi: [Op(6.7 + d, 1.8, 1.7, 4.2, 'kemer', derin=.5, dolgu='pencere', kademe=1, kademe_en=.3, ic='kemer') for d in (-3.6, 3.6)] + ([Op(6.7, 0, 2.0, 3.6, 'dik', derin=.5, dolgu='k-ahsap', cerceve=('mermer', .4, .07))] if kapi else [Op(6.7, 1.8, 1.7, 4.2, 'kemer', derin=.5, dolgu='pencere', kademe=1, kademe_en=.3, ic='kemer')])
        m.cevre(xy, 0, Z, 'ana', {0: alt(True), 1: alt(False), 3: alt(False)})
        m.silme(xy, Z - .4, [(0, 0), (.18, .1), (.34, .34), (.34, .5), (0, .54)], 'silme'); m.silme(xy, 1.1, [(0, 0), (.1, .03), (.1, .4), (0, .46)], 'silme', lodmax=0)
        m.kirma(-a, -a, a, a, Z + .05, .16, 'kursun', .34, .1, 'kursun', duz=5.3)
        C = cokgen(5.9, 8); m.cevre(C, Z + .3, Z + 2.6, 'ana', {i: [Op(2.45, .5, 1.1, 1.5, 'kemer', derin=.35, dolgu='pencere', ic='kemer')] for i in range(8)})
        m.silme(C, Z + 2.35, [(0, 0), (.16, .1), (.28, .28), (.28, .4), (0, .44)], 'silme'); m.kubbe(6.15, Z + 2.75, 'kursun', 3.4, 24, 5)
        # doğu apsisi, batı revağı
        A = [(2.9, a), (2.9, a + 1.4), (1.5, a + 2.6), (-1.5, a + 2.6), (-2.9, a + 1.4), (-2.9, a)]
        for i in range(5): m.duvar(A[i], A[i + 1], 0, 7.0, 'ana', [pen(1.5, 2.6, 1.3, 2.8)] if i == 2 else ())
        m.silme(A, 6.7, [(0, 0), (.14, .08), (.26, .26), (.26, .38), (0, .4)], 'silme', kapali=False)
        for i in range(5): p, q = A[i], A[i + 1]; m.poly([(p[0] * 1.08, p[1] + .1 * (i > 0), 7.05), (q[0] * 1.08, q[1] + .1 * (i < 4), 7.05), (0, a, 9.0)], 'kursun')
        for x in (-3.9, -1.3, 1.3, 3.9): m.sutun(x, -a - 2.3, 0, 3.7, .42, 'bizans', 'mermer', n=8) if m.lod < 2 else None
        m.box(-4.3, -a - 2.6, 3.7, 4.3, -a - 2.0, 4.2, 'silme', alt=True); m.tekyon(-4.4, -a - 2.6, 4.4, -a, 4.2, 5.3, 'kursun', .3, .1, .12, 'ahsap')
        for q in (-1, 1): P = [(-a - 2.6, 4.2), (-a, 4.2), (-a, 5.25)]; m.poly([(q * 4.3, y, z) for y, z in (P if q > 0 else P[::-1])], 'ana')

def skeuophylakion(m, hal='1453'):
    with m.part('skeuophylakion'), m.at(-46.6, 31.0):
        R = 6.85; Z = 11.0; n = 12
        ops = [Op(M.aciu(R, 360 * (i + .5) / n), 1.4, 2.1, 7.4, 'kemer', derin=.35, dolgu='ek', uzakta=False) for i in range(n) if i != 9]
        ops.append(Op(M.aciu(R, 360 * 9.5 / n), 0, 1.7, 3.1, 'dik', derin=.6, dolgu='k-ahsap', cerceve=('mermer', .35, .07)))
        m.dilim(R, 0, Z, 'ek', ops, 0, 360, 24); m.halka_silme(R, Z - .4, [(0, 0), (.16, .1), (.32, .32), (.32, .48), (0, .5)], 'silme', 24)
        if hal == '1453' and m.lod == 2: m.torna([(R + .3, Z), (0, Z + 2.6)], 24, 'kiremit')
        elif hal == '1453': m.kubbe(R + .3, Z + .1, 'kiremit', 2.6, 24, 4)
        else: m.torna([(R, Z), (R - .8, Z), (0, Z - .8)], 24, 'toprak')

def atriyum(m):
    """Atriyum, yıpranmış: kuzey (x<0) revakı ayakta, batı yarı yıkık, güney yalnız dış duvar ve kaideler."""
    with m.part('atriyum'):
        X, Y0, Y1 = 31.4, -100., -54.2; r = random.Random(3); t = 1.1
        def yikik(L, z, s, n=9):                                       # sağdan sola kırık tepe
            r = random.Random(s); return [(L * (1 - i / n), z + r.uniform(-1.6, .5) * (1 if 0 < i < n else .4)) for i in range(n + 1)]
        if m.lod == 2:
            for a, b, z in (((-X, Y1), (-X, Y0), 7.), ((-X, Y0), (X, Y0), 5.), ((X, Y0), (X, Y1), 4.6)): m.duvar(a, b, 0, z, 'ek', kalin=t, arka=True)
            m.poly([(-X, Y0, 7.), (-X + 7, Y0, 5.2), (-X + 7, Y1, 5.2), (-X, Y1, 7.)], 'kiremit'); return
        ka = lambda u, h=4.6: Op(u, 0, 2.6, h, 'kemer', derin=t, dolgu=None, kemer=KEM)
        def ust(a, b, T):                                              # kırık duvarın üst yüzü
            L = hypot(b[0] - a[0], b[1] - a[1]); tx, ty = (b[0] - a[0]) / L, (b[1] - a[1]) / L; nx, ny = ty, -tx
            for (u0, z0), (u1, z1) in zip(T, T[1:]):
                P = lambda u, z, d: (a[0] + tx * u - nx * d, a[1] + ty * u - ny * d, z); m.poly([P(u1, z1, 0), P(u0, z0, 0), P(u0, z0, t), P(u1, z1, t)], 'ek')
        L = Y1 - Y0
        for a, b, z, s, ops in (((-X, Y1), (-X, Y0), 7.6, 1, [ka(8), Op(20, 3, 1.4, 2.6, 'kemer', derin=.4, dolgu='karanlik', kemer=KEM), Op(32, 3, 1.4, 2.6, 'kemer', derin=.4, dolgu='karanlik', kemer=KEM)]),
                                ((-X, Y0), (X, Y0), 6.0, 2, [ka(31.4, 4.4)]), ((X, Y0), (X, Y1), 5.0, 5, [ka(37)])):
            LL = hypot(b[0] - a[0], b[1] - a[1]); T = yikik(LL, z, s, 12 if s == 2 else 9) if s != 1 else [(LL, z), (0, z)]
            m.duvar(a, b, 0, min(3., z), 'ek', ops, kalin=t, arka=True, tepe=T) if False else m.duvar(a, b, 0, T[0][1], 'ek', ops, kalin=t, arka=True, tepe=T[1:-1] + [(0, T[-1][1])])
            ust(a, b, T)
        # kuzey revak: ayak, iki sütun, ayak dizisi; tuğla kemer duvarı, kiremit sundurma
        xi = -X + 7.0; n = 15; e = L / n
        def dizi(k0, k1, dam):
            for i in range(k0, k1 + 1):
                y = Y0 + i * e
                if i % 3 == 0: m.kutu(xi, y, 0, .95, .95, 3.4, 'mermer', ust=True)
                else: m.sutun(xi, y, 0, 3.4, .52, 'bizans', 'mermer', n=8)
            a, b = (xi, Y0 + k0 * e), (xi, Y0 + k1 * e); q = [Op(e * (j + .5), 0, e - .85, (e - .85) / 2, 'kemer', derin=.6, dolgu=None, kemer=('kemer', .28, .04)) for j in range(k1 - k0)]
            with m.at(-.3 + .0, 0): m.duvar((a[0] + .6, a[1]), (b[0] + .6, b[1]), 3.4, 5.6, 'ek', q, kalin=.6, arka=True)
            for yy, s in ((a[1], -1), (b[1], 1)):
                P = [(xi - .3, yy, 3.4), (xi + .3, yy, 3.4), (xi + .3, yy, 5.6), (xi - .3, yy, 5.6)]; m.poly(P if s < 0 else P[::-1], 'ek')
            if dam: m.poly([(xi + .3, a[1], 5.6), (xi + .3, b[1], 5.6), (xi - .3, b[1], 5.6), (xi - .3, a[1], 5.6)], 'ek') if False else None
        dizi(6, 15, True)
        with m.at(0, 0, 0, 90): m.tekyon(Y0 + 6 * e, -xi - .3, Y1, X - t, 5.6, 7.3, 'kiremit', .35, .0, .14)
        # yıkık bölüm: kaideler ve tek tük sütun
        for i in range(0, 6):
            y = Y0 + i * e; m.kutu(xi, y, 0, .9, .9, .5 if i % 3 else 1.6 + .4 * (i % 2), 'mermer')
            if i in (4, 5): m.sutun(xi, y, .5, [2.1, 3.0][i - 4], .52, 'duz', 'mermer', n=8)
        for i in range(1, 14):
            x = -X + 7 + (2 * X - 14) * i / 13
            if r.random() < .8: m.kutu(x, Y0 + 7, 0, .9, .9, .5, 'mermer')
            if i in (2, 3, 7): m.sutun(x, Y0 + 7, .5, [2.8, 2.9, 1.5][(2, 3, 7).index(i)], .52, 'bizans' if i < 5 else 'duz', 'mermer', n=8)
        for i in range(1, 15):
            y = Y0 + 7 + (L - 8) * i / 15
            if r.random() < .7: m.kutu(X - 7, y, 0, .9, .9, r.choice([.4, .5, 1.1]), 'mermer')
        if m.lod == 0:                                                 # devrik gövdeler ve çeşme (phiale) kaidesi
            for x, y, a, l in ((-9, -88, 24, 2.8), (12, -80, 100, 2.2), (17, -90, 160, 3.0), (4, -91, 60, 1.6)):
                q = radians(a); m.boru([(x, y, .25), (x + l * cos(q), y + l * sin(q), .25)], .26, 'mermer', 10, uc=True)
            with m.at(0, -76): m.torna([(3.2, 0), (3.2, .35), (2.7, .35), (2.7, .8), (2.85, .95), (2.45, .95), (2.45, .45)], 24, 'mermer'); m.torna([(2.45, .45), (0, .42)], 24, 'mermer')
        # avlu döşemesi: yer yer mermer
        for x0, y0, x1, y1 in ((-23, -66, -8, -55.5), (-7, -70, 9, -61.5), (10, -64, 23, -55.5), (-20, -84, -10, -72)): m.yer(x0, y0, x1, y1, 'doseme', .04)

def kur(m, hal='1453', avlu=True):
    """avlu=False: 1453 atriyumu çizilmez (3-ayasofya-atrium ayrı modeldir). M önce _kit_ayasofya7.giy ile hazırlanırsa V7 malzemesi ve derinliği gelir."""
    m.over = {**OVER, **m.over}; tasarruf(m, *getattr(m, "aya7_tas", (9., 7)))
    if hal == '1453': m.over.setdefault('kiremit', ('kiremit-bizans', dict(renk='#9A5A46'))); m.over.setdefault('doseme', ('mermer-doseme', dict(renk='#C9C2B2')))
    if m.lod == 2 and hal == '1453':                                    # avlu duvarının ve dam kenarlarının iç yüzü
        for k in ('ek', 'ana', 'kursun'): o = m.over.get(k, (k, {})); m.over[k] = (o[0], dict(o[1], iki_yuz=True))
    with m.at(0, OY):
        _yan(m, hal)
        with m.at(ayna=True): _yan(m, hal)
        _orta(m, hal); _kubbe(m, hal); _narteks(m, hal); _dogu(m, hal); vaftizhane(m, hal); skeuophylakion(m, hal)
        if hal == '1453': cankulesi(m); avlu and atriyum(m)
