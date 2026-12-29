"""Aya İrini. Cephe -Y = batı (atriyum), +X güney. Kütle van Millingen Fig. 34-35 ve boyuna kesitten (George ölçümü): kubbe merkezi D = (0, YD).
hal='1453': narteks + yarı yıkık Bizans atriyumu, haç, kemerli pencereler. hal='1890': alem, dikdörtgen küçülmüş pencereler, atriyum çevresi kapalı."""
from _kilise import *
YD = 24.9; X = 15.8                                                  # D'nin modeldeki y'si; yan duvar dış yüzü
@uzakla
def kur(m, hal='1453'):
    kapsa(m, duvar='almasik-55', tugla=('tugla-yasli', dict(yama=.16)), alt='kesme-yasli', tonoz=('tugla-kalin', {}), nart=('tugla-yasli', dict(sira=((13, 'tugla', .09), (2, 'tas', .27)), uzun=(.4, .9), seed=37)))
    tasarruf(m, 40., 5); esk = hal == '1453'
    W = (lambda u, v, w=1.6, h=2.7, **k: P(u, v, w, h, **k)) if esk else (lambda u, v, w=1.6, h=2.7, **k: Op(u, v + .1, w * .72, h * .78, 'dik', derin=.2, dolgu='p-osmanli', cerceve=('mermer', .14, .05)))
    with m.at(0, YD):
        # yan duvarlar: iki enine tonozun kavisli alınlığı; prof: (y, z) damın kesiti
        A = [(-25.4, 19.8), (-22.6, 20.9), (-18.2, 21.8), (-14, 20.9), (-10.8, 19.5), (-7.2, 20.8), (-3.4, 22.2), (0, 22.8), (3.4, 22.2), (7.2, 20.6), (10.2, 18.0)]
        s1 = [-22.2, -16.4, -13.9, -6.2, -3.2, -.2, 2.8, 5.7]; s2 = [-21.8, -16.7, -13.6, -6.6, -3.5, -.4, 2.8, 5.7]; s3 = [-22, -19.2, -16.2, -13.5, -6.1, -3.2, -.2, 2.9, 5.7]; s4 = [-19.2, -16.4, -3.2, -.1, 2.9]
        with m.part('yan-duvarlar'):
            for s in (1, -1):
                y0, y1 = A[0][0], A[-1][0]; p, q = ((X, y0), (X, y1)) if s > 0 else ((-X, y1), (-X, y0)); L = y1 - y0; U = (lambda y: y - y0) if s > 0 else (lambda y: y1 - y)
                m.duvar(p, q, 0, 8.0, 'alt', [W(U(y), 5.0, 1.0, 2.5) for y in s1] + ([nis(U(y), 0, 2.0, 3.6, .3, 0, 'alt') for y in (-19.2, -10, 8.0)] if s > 0 else []))
                T = [(U(y), z) for y, z in (A[::-1] if s > 0 else A)]; T = T if T[0][0] > T[-1][0] else T[::-1]
                m.duvar(p, q, 8.0, T[0][1], 'duvar', [W(U(y), 1.3) for y in s2] + [W(U(y), 6.3) for y in s3] + [W(U(y), 10.4, 1.6, 2.6) for y in s4], tepe=T[1:])
                m.silme([p, q], 7.86, [(0, 0), (.12, .06), (.12, .24), (0, .3)], 'tas', kapali=False, lodmax=0)
                halka(m, p, q, U(0), 14.2, 7.3, .75, 'kemer', .07, 0, 180, 16); halka(m, p, q, U(-17.6), 14.4, 6.2, .7, 'kemer', .07, 0, 180, 14)
                if m.lod < 2: m.box(*((X, -10.9, 0, X + .9, -9.5, 17.2) if s > 0 else (-X - .9, -10.9, 0, -X, -9.5, 17.2)), 'duvar', mat_ust='kursun')
        with m.part('dam'):
            for (ya, za), (yb, zb) in zip(A, A[1:]):
                e = .35; m.poly([(X + e, ya, za + .1), (X + e, yb, zb + .1), (-X - e, yb, zb + .1), (-X - e, ya, za + .1)], 'kursun')
                if m.lod < 2:
                    for s in (1, -1): x = s * (X + e); m.poly([(x, ya, za - .12), (x, yb, zb - .12), (x, yb, zb + .1), (x, ya, za + .1)][::s], 'kursun'); m.poly([(s * X, ya, za - .12), (s * X, yb, zb - .12), (x, yb, zb - .12), (x, ya, za - .12)][::s], 'kursun') if m.lod == 0 else None
        # batı alınlığı: narteks damının üstünde yükselen nef duvarı, iki payanda, orta pencere
        with m.part('bati-alinlik'):
            m.duvar((-X, -25.4), (X, -25.4), 12, 19.7, 'tugla', [], tepe=[(X + 8, 20.6), (X, 23.0), (X - 8, 20.6)])
            m.poly([(-X, -25.4, 19.7), (X, -25.4, 19.7), (X, -23, 20.4), (-X, -23, 20.4)], 'kursun') if m.lod < 2 else None
            if m.lod < 2:
                halka(m, (-X, -25.4), (X, -25.4), X, 14.6, 6.3, .7, 'kemer', .06)
                for x in (-2.4, 2.4): m.box(x - .75, -26.3, 16, x + .75, -23.4, 22.4, 'tas', mat_ust='kursun')
                m.duvar((-1.65, -25.75), (1.65, -25.75), 16, 22.6, 'tugla', [W(1.65, 3.6, 1.5, 2.5)], tepe=[(1.65, 23.3)]); m.poly([(-1.65, -25.75, 22.6), (0, -25.75, 23.3), (0, -23, 23.3), (-1.65, -23, 22.6)], 'kursun'); m.poly([(0, -25.75, 23.3), (1.65, -25.75, 22.6), (1.65, -23, 22.6), (0, -23, 23.3)], 'kursun')
        with m.part('bati-kasnak'), m.at(0, -17.2):                        # eliptik kasnak + basık koni
            n = {0: 24, 1: 12, 2: 8}[m.lod]; el = lambda a, k=1.: (9.4 * k * cos(a), 7.4 * k * sin(a)); xy = [el(-pi / 2 - pi / n + TAU * i / n) for i in range(n)]
            for i in range(n):
                p, q = xy[i], xy[(i + 1) % n]; L = hypot(q[0] - p[0], q[1] - p[1]); g = abs((p[0] + q[0]) / 2); on = (p[1] + q[1]) < 0
                m.duvar(p, q, 19, 25.1, 'tugla', [P(L / 2, 3.6, .95, 1.5, .4, dolgu='karanlik')] if m.lod == 0 and on and g < 6.8 and i % 1 == 0 and abs(g) > .1 else [])
            m.silme(xy, 24.8, [(0, 0), (.14, .08), (.14, .16), (.26, .22), (.26, .3)], 'kemer', lodmax=0)
            K = [[(x * k, y * k, z) for x, y in xy] for k, z in ((1.045, 25.1), (.72, 26.2), (.36, 27.1))]
            m.loft(K, 'kursun'); [m.poly([K[-1][i], K[-1][(i + 1) % n], (0, 0, 27.45)], 'kursun') for i in range(n)]
        with m.part('ana-kasnak'):                                        # köşeleri yuvarlatılmış kare taban + 20 pencereli kasnak
            k = {0: 4, 1: 2, 2: 1}[m.lod]; B = [(sx * 6.0 + 3.5 * cos(radians(a0 + 90 * i / k)), sy * 6.0 + 3.5 * sin(radians(a0 + 90 * i / k))) for sx, sy, a0 in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)) for i in range(k + 1)]
            m.prizma(B, 18, 23.6, 'tugla', mat_ust='kursun'); R = 9.35; n = 20; g = m.aciu(R, 18)
            m.dilim(R, 23.6, 30.4, 'tugla', [Op(g * (i + .5), 1.1, 1.35, 3.5, 'kemer', derin=.3, dolgu='pen' if esk or i % 2 else 'tonoz', kademe=1, kademe_en=.42, kademe_derin=.62, uzakta=False) for i in range(n)], a0=-99, a1=261, n=40)
            m.halka_silme(R, 30.1, [(0, 0), (.12, .1), (.12, .2), (.3, .32), (.3, .5)], 'kemer', 40, lodmax=0)
            if m.lod == 0:
                for i in range(n):                                          # pencere arası ayakların kurşun başlıkları
                    with m.at(0, 0, 0, -81 + 18 * i): m.poly([(R + .16, -.62, 27.2), (R + .16, .62, 27.2), (R - .02, .62, 27.75), (R - .02, -.62, 27.75)], 'kursun'); m.box(R - .1, -.62, 23.6, R + .16, .62, 27.2, 'tugla', ust=False)
            m.kubbe(R + .3, 30.6, 'kursun', 4.6, 40, 6, kaburga=20, kab_en=.22, kab_cik=.07); hac(m, 0, 0, 35.1, 1.8) if esk else m.alem(0, 0, 35.1, 4.2, 'yaldiz')
        with m.part('bema'):                                               # doğu: bema tonozu, iki yan oda, üç yüzlü apsis
            for s in (1, -1):
                x0, x1 = sorted((s * 7.9, s * X)); m.box(x0, 10.2, 0, x1, 16.3, 7.8, 'alt', ust=False); m.box(x0, 10.2, 7.8, x1, 16.3, 15.6, 'duvar', ust=False); xy = dikd(x0, 10.2, x1, 16.3)
                m.poly([(x1 + .3, 10.0, 17.6), (x1 + .3, 16.7, 15.7), (x0 - .3, 16.7, 15.7), (x0 - .3, 10.0, 17.6)], 'kursun'); m.poly([(x0, 10.2, 15.6), (x1, 10.2, 15.6), (x1, 10.2, 17.6), (x0, 10.2, 17.6)], 'duvar') if False else None
                for x, sg in ((x1, 1), (x0, -1)): m.poly([(x, 10.2, 15.5), (x, 16.3, 15.5), (x, 10.2, 17.5)][::sg], 'duvar')
                if m.lod < 2:
                    p, q = ((X + .02, 10.2), (X + .02, 16.3)) if s > 0 else ((-X - .02, 16.3), (-X - .02, 10.2)); halka(m, p, q, 3.05, 12.2, 2.3, .55, 'kemer', .07)
                    with m.at(0, 16.32, 0, 180): m.duvar((-s * 11.85 - 1.3, 0), (-s * 11.85 + 1.3, 0), 2.5, 7.5, 'alt', [W(1.3, 1.5, 1.5, 2.8)]); m.duvar((-s * 11.85 - 1.3, 0), (-s * 11.85 + 1.3, 0), 8.2, 13.2, 'duvar', [W(1.3, 1.2, 1.5, 2.8)])
            m.box(-7.9, 9.5, 0, 7.9, 16.3, 18.2, 'duvar', ust=False)
            if not esk and m.lod < 2: m.poly([(X, 10.2, 17.3), (-X, 10.2, 17.3), (-X, 10.2, 18.1), (X, 10.2, 18.1)], 'duvar')          # yan dam ile bema damı arasındaki basamak
            with m.at(0, 16.3, 0, 180): m.duvar((-7.9, 0), (7.9, 0), 16, 18.2, 'duvar', tepe=yay(7.9, 15.8, 18.2, 2.6, 8 if m.lod == 0 else 2)); tonoz_dam(m, 0, 15.8, 18.2, 2.6, -.3, 8.5, 'kursun', 8)
            with m.at(0, 16.3): 
                f = lambda i, L: [P(L / 2, 1.6, 2.2, 5.2, .4)] 
                apsis(m, 6.9, 3, 0, 8.6, 'alt', lambda i, L: [W(L / 2, 2.6, 2.0, 5.0)], 8.7, sil=False, don=.5); apsis(m, 6.9, 3, 8.6, 16.6, 'duvar', lambda i, L: [W(L / 2, 1.0, 1.9, 3.8)] if m.lod == 0 else [], 19.4, don=.5)
        with m.part('narteks'):                                            # iki katlı, kiremit/kurşun sundurma damlı
            y0, y1 = -35.2, -25.4; xn = 16.7; Z = 15.9
            on = [kapi_m(xn, 0, 2.7, 4.0, .5, kademe=0)] + [kapi_m(xn + x, 0, 1.9, 3.3, .5) for x in (-13.6, -6.0, 6.0, 13.6)] + [W(xn + x, 8.4, 1.9, 3.1) for x in (-13.6, -5.4, 0, 5.6, 13.4)] + [Op(xn, 4.6, 3.0, 1.5, 'kemer', derin=.5, dolgu='pen', kemer=('kemer', .5, .05)) if esk else None]
            m.duvar((-xn, y0), (xn, y0), 0, Z, 'nart', [o for o in on if o])
            p, q = (-xn, y0), (xn, y0); m.silme([p, q], 6.9, [(0, 0), (.13, .06), (.13, .2), (0, .28)], 'kemer', kapali=False, lodmax=0)
            for x in (-6.0, 0, 6.0): halka(m, p, q, xn + x, 3.7, 2.35, .42, 'kemer', .06, 0, 180, 10)          # avluya bakan kör kemerler (Fig. 35)
            for x in (-13.6, 0, 13.4): halka(m, p, q, xn + x, 10.3, 1.9 if x else 2.6, .45, 'kemer', .06, 0, 180, 10)
            for x in (-9.3, 9.3): m.box(x - .55, y0 - .32, 0, x + .55, y0, Z - 1.2, 'nart', mat_ust='kursun') if m.lod < 2 else None
            for s in (1, -1):
                p, q = ((xn, y0), (xn, y1)) if s > 0 else ((-xn, y1), (-xn, y0)); U = lambda y: y - y0 if s > 0 else y1 - y
                m.duvar(p, q, 0, Z, 'duvar', [W(U(-32.6), 8.8, 1.7, 2.9), W(U(-28.4), 8.8, 1.7, 2.9), kapi_m(U(-31.4), 0, 1.6, 3.0)] if m.lod < 2 else [], tepe=[(9.8, 19.4), (0, Z)] if s > 0 else [(9.8, Z), (0, 19.4)])
                x0, x1 = sorted((s * X, s * xn)); m.poly([(x1, y1, 0), (x0, y1, 0), (x0, y1, 19.4), (x1, y1, 19.4)], 'duvar')
            m.poly([(-xn - .35, y0 - .35, Z - .1), (xn + .35, y0 - .35, Z - .1), (xn + .35, y1, 19.5), (-xn - .35, y1, 19.5)], 'kiremit'); kirpi(m, [(-xn, y0), (xn, y0)], Z - .45, 'kemer', False)
            if m.lod < 2:
                for s in (1, -1): x = s * (xn + .35); m.poly([(x, y0 - .35, Z - .3), (x, y1, 19.3), (x, y1, 19.5), (x, y0 - .35, Z - .1)][::s], 'kiremit')
        with m.part('atriyum'):
            y0, y1 = -73, -35.2; xa = 16.9; Z = 7.0; dp = 5.2; r = random.Random(3)
            m.duvar((-xa, y0), (xa, y0), 0, 6.4, 'alt', [nis(3.2 + 3.45 * i, .8, 2.3, 4.4, .3, 0, 'tugla') for i in range(9)]); m.duvar((xa, y0 + .9), (-xa, y0 + .9), 0, 6.4, 'alt'); m.poly([(-xa, y0, 6.4), (xa, y0, 6.4), (xa, y0 + .9, 6.4), (-xa, y0 + .9, 6.4)], 'tas')
            m.duvar((-xa, y1), (-xa, y0), 0, Z, 'alt', [kapi_m(30, 0, 1.6, 2.8)])
            T = kirik(37.8, lambda u: 7.45 if u > 20.6 else 6.8 - (2.6 * max(0, 1 - abs(u - 9) / 9)), .5, 2.2, 5) if esk else [(37.8, 7), (0, 7)]
            m.duvar((xa, y0), (xa, y1), 0, T[0][1], 'alt', [kapi_m(33.5, 0, 1.6, 3.0)], tepe=T[1:]); Ti = [(37.8 - u_, z_) for u_, z_ in T[::-1]]; m.duvar((xa - .9, y1), (xa - .9, y0), 0, Ti[0][1], 'alt', tepe=Ti[1:]) if m.lod < 2 else m.duvar((xa - .9, y1), (xa - .9, y0), 0, 5.2, 'alt')
            [m.poly([(xa, y0 + a, za), (xa, y0 + b, zb), (xa - .9, y0 + b, zb), (xa - .9, y0 + a, za)], 'tas') for (a, za), (b, zb) in zip(T[::-1], T[::-1][1:])] if m.lod < 2 else None
            n = 9; e = (y1 - y0 - .9) / n                                   # kuzey revak: ayakta; güney: doğudaki dört göz ayakta
            for s, ng in ((-1, n), (1, 4 if esk else n)):
                xi = s * (xa - dp); ya = y1 - e * ng; W_ = e * ng; ops = [Op(e * (i + .5), 0, e - 1.15, 4.7, 'kemer', dolgu=None, kemer=('kemer', .4, .04)) for i in range(ng)] if m.lod < 2 else [Op(W_ / 2, 0, W_ - 1.5, 4.7, 'dik', dolgu=None)]
                p, q = ((xi, ya), (xi, y1)) if s < 0 else ((xi, y1), (xi, ya)); m.duvar(p, q, 0, 6.0, 'tugla', ops, kalin=.8, arka=True); 
                a, b = sorted((s * (xa + .3), s * (xa - dp - .35))); hi, lo = 7.3, 6.05; za, zb = (hi, lo) if s < 0 else (lo, hi)
                m.poly([(a, ya, za), (b, ya, zb), (b, y1, zb), (a, y1, za)], 'kiremit'); m.poly([(a, y1, za - .16), (b, y1, zb - .16), (b, ya, zb - .16), (a, ya, za - .16)], 'ahsap')
                m.poly([(b, ya, zb - .16), (b, y1, zb - .16), (b, y1, zb), (b, ya, zb)], 'ahsap'); m.poly([(a, y1, za - .16), (a, ya, za - .16), (a, ya, za), (a, y1, za)], 'ahsap')
                if ng < n and m.lod < 2:                                     # yıkık gözler: ayak artıkları, moloz
                    for i in range(ng, n):
                        h = r.uniform(.8, 3.6); yy = y1 - e * (i + 1); m.duvar((xi - .55 + .55, yy + 1.0), (xi + .0, yy), 0, h, 'tugla') if False else m.box(xi - .8 if s > 0 else xi, yy, 0, xi if s > 0 else xi + .8, yy + 1.1, h, 'tugla', mat_ust='alt')
                    moloz_yigini(m, xi + 2.0, y1 - e * 6.4, 0, 2.4, 6.5, .9, 'yer', 'tas', blok=12, seed=5)
            with m.part('dogeme'): m.poly([(-xa + .9, y0 + .9, .04), (xa - .9, y0 + .9, .04), (xa - .9, y1, .04), (-xa + .9, y1, .04)], 'yer')
