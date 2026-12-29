"""Hagia Theodosia (Gül Camii). Cephe -Y = batı, +X güney. Plan van Millingen Fig. 56 (14.35 px/m), kesitler Fig. 58-59; doğu yüzü fotoğraf 15, 16, 20.
Kilise yüksek bodrum sekisinin (ZA) üstünde. hal='1453': yüksek pencereli orta kasnak, yay alınlıklar; hal='1890': basamaklı alınlıklar, alçak penceresiz Osmanlı kubbesi, minare."""
from _kilise import *
@uzakla
def kur(m, hal='1453'):
    kapsa(m, duvar=('almasik-43', dict(sira=((5, 'tugla', .08), (2, 'tas', .2)), tas='#CBBFA8', tugla='#A8583C', seed=151, yama=.07)), alt=('kesme-yasli', dict(tas='#B5A993', seed=153)), sus='sus-zikzak', yer='kesme-yasli'); seyrelt(m, 45., 5, 11); esk = hal == '1453'; ks = ('kemer', .28, .012); K2 = ('kemer', .38, .04)
    if m.lod == 2: k = m.over.get('kursun', ('kursun', {})); m.over['kursun'] = (k[0], dict(k[1], iki_yuz=True))      # köşe damlarının altı
    W = lambda u, v, w=1.15, h=2.1, d=.3, **k: P(u, v, w, h, d, kemer=k.pop('kemer', ks), **k); N = lambda u, v, w, h, d=.3, **k: nis(u, v, w, h, d, 0, 'duvar', kemer=k.pop('kemer', ks), **k); SL = [(0, 0), (.12, .05), (.12, .18), (0, .22)]
    X, y0, y1, YK = 11.1, -14.6, 11.0, -.4; ZK, ZU, f, w = 14.8, 14.5, 3.4, 10.6; ZA = 2.8
    def alin(p, q, uc, ops, z0=0):
        if esk: hacli_cephe(m, p, q, z0, ZK, [(uc, w, ZU, f)], 'duvar', ops, sil=False, kemer=False, n=12); dalga_sacak(m, p, q, [(uc, w, ZU, f)], ZK, n=12, h=.45, c=.24)
        else:
            T = [(uc + w / 2, ZK)]; 
            for i, z in enumerate((15.6, 16.5, 17.3)): r = w / 2 - 1.1 * i; T += [(uc + r - .01, z), (uc + r - 1.1, z)]
            T += [(uc + 1.95, 18.0), (uc - 1.95, 18.0)]
            for i, z in enumerate((17.3, 16.5, 15.6)): r = w / 2 - 1.1 * (2 - i); T += [(uc - r + 1.1, z), (uc - r + .01, z)]
            m.duvar(p, q, z0, ZK, 'duvar', ops, tepe=T + [(uc - w / 2, ZK)])
    with m.at(0, 0, ZA):
        with m.part('govde'):
            for s in (1, -1):
                p, q = ((X, y0), (X, y1)) if s > 0 else ((-X, y1), (-X, y0)); U = lambda y: y - y0 if s > 0 else y1 - y; c = U(YK); a, b = U(-10.6), U(7.9)
                o = []
                for x in (-3.3, 0, 3.3): h = 16.3 if x == 0 else 15.0; o += gozlu(m, p, q, 0, c + x, .5, 2.4, h - .5, [W(c + x, v, 1.2, hh) for v, hh in ((1.2, 2.5), (5.0, 2.3), (8.6, 2.3), (12.0, 2.2))], .3, kemer=K2)
                o += gozlu(m, p, q, 0, b, 6.6, 4.0, 7.2, [W(b, 8.0, 1.5, 3.2)], .35, 1, kemer=K2, ke=.25) + gozlu(m, p, q, 0, b, .5, 3.6, 5.2, [W(b, 1.4, 1.3, 2.6)], .3, kemer=K2)
                o += gozlu(m, p, q, 0, a, 6.6, 4.2, 7.0, [W(a + x, 8.0, 1.1, 2.6) for x in (-.9, .9)], .35, kemer=K2) + gozlu(m, p, q, 0, a, .5, 4.0, 5.2, [W(a + x, 1.4, 1.1, 2.4) for x in (-.9, .9)], .3, kemer=K2)
                alin(p, q, c, o)
                if m.lod == 0:
                    for u in (c - 1.65, c + 1.65, c - 5.1, c + 5.1): y = y0 + (u if s > 0 else 25.6 - u); m.box(*((X, y - .28, 0, X + .3, y + .28, 14.0) if s > 0 else (-X - .3, y - .28, 0, -X, y + .28, 14.0)), 'duvar')
            p, q = (-X, y0), (X, y0); o = [kapi_m(X, .2, 2.2, 3.8, .4)]
            o += gozlu(m, p, q, 0, X, 7.0, 6.6, 8.9, [W(X + x, 8.0, 1.5, h) for x, h in ((-2.0, 3.6), (0, 5.0), (2.0, 3.6))], .4, 1, kemer=('kemer', .55, .05), ke=.3) + [kapi_m(X + x, .2, 1.5, 2.8, .35) for x in (-5.2, 5.2)] + [W(X + x, v, 1.2, 2.3) for x in (-7.9, 7.9) for v in (1.4, 8.4)] + [N(X + x, 5.2, 1.5, 2.2) for x in (-5.4, 5.4)]
            alin(p, q, X, o); alin((X, y1), (-X, y1), X, [])
            hac_dami(m, -X, y0, X, y1, 0, YK, w, w, ZK, ZU, f, f, .5, n=12, tas=.25); m.box(-5.3, YK - 5.3, 14.5, 5.3, YK + 5.3, 18.2, 'duvar', mat_ust='kursun')
            for x in (-8.5, 8.5):
                for y in (7.9, -10.7):
                    with m.at(x, y): m.box(-2.3, -2.3, 14.6, 2.3, 2.3, 15.9, 'duvar', mat_ust='kursun'); kasnak(m, 2.1, 8, 15.8, 1.5 if esk else .7, 19.0 if esk else 18.0, 'duvar', pen=(.75, 1.05, .2) if esk else None, dalga=.2 if esk else 0, kad=0, hac_h=.8 if esk else 0, halka_=4)
        with m.part('kubbe'), m.at(0, YK):
            if esk: kasnak(m, 4.95, 16, 18.1, 2.7, 24.6, 'duvar', pen=(1.05, 1.95, .35), dalga=.36, sut=.16, kad=1, nk=(.14, .12), hac_h=0, halka_=7); tepe_isareti(m, 0, 0, 24.55, 1.5, hal)
            else: kasnak(m, 5.0, 16, 18.1, .8, 22.4, 'duvar', hac_h=0, halka_=6); tepe_isareti(m, 0, 0, 22.35, 1.5, hal)
        with m.part('apsisler'):
            with m.at(0, 10.4): apsis(m, 4.35, 7, 0, 13.7, 'duvar', lambda i, L: [W(L / 2, 1.4, 1.2, 2.3) if i in (2, 3, 4) else None, W(L / 2, 5.4, 1.25, 2.8) if i in (1, 2, 3, 4, 5) else N(L / 2, 5.4, 1.2, 2.8)], 15.4)
            for x in (-8.82, 8.82):                                          # dört katlı niş süslemesi: kilisenin imzası
                with m.at(x, y1):
                    R = 2.15 if m.lod < 2 else 1.62; n = 5;      # uzakta apsis iki yüzlü kamadır: beden köşesinden taşmasın
                    apsis(m, R, n, 0, 14.9, 'duvar', lambda i, L: [N(L / 2, .6, .95, 1.9, .22), N(L / 2, 3.2, .95, 2.2, .25) if i != 2 else W(L / 2, 3.2, .85, 2.0), N(L / 2, 6.2, .95, 4.4, .28) if i not in (1, 2, 3) else W(L / 2, 6.2, .85, 4.2), N(L / 2, 11.5, .95, 1.7, .25)], 16.2)
                    if m.lod == 0:
                        r = R / cos(pi / 2 / n); xy = [(r * cos(pi * i / n), max(0, r * sin(pi * i / n))) for i in range(n + 1)]; [m.silme(xy, z, SL, 'kemer', kapali=False, lodmax=0) for z in (2.8, 5.7, 11.0)]
                        for i in range(n): L = 2 * R * math.tan(pi / 2 / n); bant(m, xy[i], xy[i + 1], .03, L - .03, 13.6, 14.2, 'sus')
    with m.part('bodrum-seki'):                                              # yüksek bodrum katı / istinat sekisi
        x, a, b = 12.3, -18.0, 15.9; r = lambda L, n: [W(L * (i + .5) / n, 1.0, .8, 1.2, .4) for i in range(n)]
        xy = [(-x, a), (x, a), (x, b), (-x, b)]
        for i in range(4): p, q = xy[i], xy[(i + 1) % 4]; L = hypot(q[0] - p[0], q[1] - p[1]); m.duvar(p, q, 0, ZA, 'alt', r(L, 6) if i in (1, 3) else [kapi_m(L * .75, 0, 1.5, 2.2, .4)] if i == 2 else [])
        m.silme(xy, ZA - .22, [(0, 0), (.1, .05), (.1, .22), (0, .225)], 'kemer', lodmax=0); m.poly([(*p, ZA - .01) for p in xy], 'yer')
        n = 14 if m.lod == 0 else 5 if m.lod == 1 else 1; t = 4.6
        for i in range(n): m.box(-2.4, a - t + t * i / n, 0, 2.4, a - t + t * (i + 1) / n, ZA * (i + 1) / (n + 1) if n > 1 else ZA * .5, 'yer')
    if not esk: minare_ekle(m, 9.8, -16.4, ZA, 30, 1.35)
