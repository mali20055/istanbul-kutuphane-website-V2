"""San Domenico (Arap Camii), Galata. Cephe -Y = batı, +X güney. Plan ve boyuna kesit Gurlitt 11b (15,9 px/m).
Kilise y -27,1…22,2; doğuda tonozlu geçit (4,9 m) ve güneydoğu köşesinde kare kule. hal='1453': gotik pencere, gül pencere, açık çan katı, piramit külah;
hal='1890': dikdörtgen/kemerli Osmanlı pencereleri, örülü çan katı, ahşap şerefe ve sivri kurşun külah."""
from _kilise import *
@uzakla
def kur(m, hal='1453'):
    esk = hal == '1453'; kapsa(m, duvar=('almasik-43', dict(sira=((4, 'tugla', .06), (1, 'tas', .17), (3, 'tugla', .06), (2, 'tas', .15)), tas='#BBA98C', tugla='#A05A41', harc='#BFAE96', seed=191, yama=.2, uzun=(.18, .5), akinti=.2)), kule=('tugla-yasli', dict(seed=193, tugla='#A4583F', yama=.12)), kiremit=('kiremit-bizans', dict(renk='#A2593F')), kv='kemer-almasik', tas=('kesme-tas-kucuk', dict(tas='#C9B79C')), pi=('p-ikili', dict(isik=((.29, .14, .70), (.71, .14, .70)), tugla='#C9B79C', harc='#BFAE96', korkuluk=0.)), geo='ahsap-dis'); seyrelt(m, 44., 5, 9)
    X, y0, y1, ZE, ZR = 11.6, -27.1, 22.2, 11.8, 17.4; e = (ZR - ZE) / X; kt = ('tas', .26, .03); q3 = {0: 3, 1: 3, 2: 3}
    L_ = lambda u, v, w=1.15, h=4.6, d=.42, **k: Op(u, v, w, h, 'gotik', derin=d, dolgu='pi', kemer=kt, **k)
    OW = lambda u, v, w=1.2, h=2.2: Op(u, v, w, h, 'kemer', derin=.35, dolgu='p-osmanli', cerceve=('tas', .2, .03))
    with m.part('govde'):
        for s in (1, -1):
            p, q = ((X, y0), (X, y1)) if s > 0 else ((-X, y1), (-X, y0)); L = y1 - y0; U = lambda t: t if s > 0 else L - t; o = []; b = L / 13
            for i in range(13):
                u = b * (i + .5)
                if s < 0 and i > 10: continue                                 # sakristi bloğu önü
                if i == 5: o += [Op(U(u), 0, 1.9, 3.6, 'gotik' if esk else 'kemer', derin=.45, dolgu='k-ahsap', kemer=kt, kademe=1 if esk else 0), (Op(U(u), 5.4, 1.15, 3.6, 'gotik', derin=.4, dolgu='pi', kemer=kt) if esk else OW(U(u), 5.9, 1.25, 2.5))]
                else: o += [L_(U(u), 4.0)] if esk else [OW(U(u), .9, 1.25, 2.5), OW(U(u), 5.9, 1.25, 2.5), Op(U(u), 9.5, .8, .8, 'dik', derin=.25, dolgu='p-osmanli', uzakta=False)]       # Gurlitt kesiti: üç sıra pencere
            m.duvar(p, q, 0, ZE, 'duvar', o)
            if m.lod < 2:
                for i in range(14):
                    y = y0 + b * i + (.45 if i == 0 else -.45 if i == 13 else 0); 
                    if s > 0 and i > 12: continue
                    m.box(*((X, y - .42, 0, X + .38, y + .42, ZE - .75) if s > 0 else (-X - .38, y - .42, 0, -X, y + .42, ZE - .75)), 'duvar')
            asma_kemer(m, p, q, ZE, ZE, 'kemer', .95, .62, .14, 4)
        p, q = (-X, y0), (X, y0); T = [(X, ZR)]                                # batı cephesi
        if esk:
            o = [Op(X, 0, 2.7, 5.0, 'gotik', derin=.75, dolgu='k-ahsap', kemer=('mermer', .34, .05), kademe=3), Op(X, 9.2, 3.5, 3.5, 'yuvarlak', derin=.4, dolgu='p-bizans', cerceve=('tas', .32, .06))]
            for x in (-3.9, 3.9): o.append(L_(X + x, 4.4, 1.3, 5.6))
            for x in (-8.7, 8.7): o += [L_(X + x, 5.2, 1.1, 4.2), Op(X + x, 0, 1.5, 3.2, 'gotik', derin=.45, dolgu='k-ahsap', kemer=kt, kademe=1)]
        else: o = [OW(X + x, v, 1.25, 2.5) for x in (-3.9, 0, 3.9) for v in (.9, 5.9)] + [Op(X + x, 9.6, .8, .8, 'dik', derin=.25, dolgu='p-osmanli', uzakta=False) for x in (-3.9, 0, 3.9)]          # Gurlitt planı: batıda kapı yok
        m.duvar(p, q, 0, ZE, 'duvar', o, tepe=T); asma_kemer(m, (-X, y0), (0, y0), ZE, ZR, 'kemer', .95, .62, .14, 4); asma_kemer(m, (0, y0), (X, y0), ZR, ZE, 'kemer', .95, .62, .14, 4)
        for x in (-6.2, 6.2, -X + .45, X - .45) if m.lod < 2 else (): m.box(x - .45, y0 - .38, 0, x + .45, y0, (ZE + (X - abs(x) - .45) * e) - .85, 'duvar')
        if esk and m.lod == 0:                                                # gül pencerenin ışınsal parmaklığı
            for i in range(8):
                a = pi / 4 * i; m.boru([(.34 * cos(a), y0 + .16, 10.95 + .34 * sin(a)), (1.72 * cos(a), y0 + .16, 10.95 + 1.72 * sin(a))], .065, 'tas', 4)
            with m.at(0, y0 + .1, 10.95): m.fill([(.4 * cos(pi / 4 * i), 0, .4 * sin(pi / 4 * i)) for i in range(8)], 'tas')
        m.duvar((X, y1), (-X, y1), 0, ZE, 'duvar', [], tepe=T)
        with m.at(0, 0): m.besik(-X, y0 + .05, X, y1 - .05, ZE, e, 'kiremit', .42, 'y', .28, .16)
    with m.part('koro'):                                                     # kare, çapraz tonozlu sunak bölümü: yüksek blok
        x0, x1, a, zk = -1.0, 7.0, 13.9, 17.2; o = [L_(4.0 + t, 8.6 if t else 8.2, 1.15, 6.2 if t else 7.4) for t in (-1.9, 0, 1.9)] if esk else [OW(4, 12.)]
        m.duvar((x1, y1 + .03), (x0, y1 + .03), 0, zk, 'duvar', o, tepe=[(4.0, zk + 2.0)]); m.duvar((x0, a), (x1, a), 11, zk, 'duvar', tepe=[(4.0, zk + 2.0)]); m.duvar((x1, a), (x1, y1 + .03), 11, zk, 'duvar'); m.duvar((x0, y1 + .03), (x0, a), 11, zk, 'duvar')
        for p, q in (((x1, a), (x1, y1)), ((x0, y1), (x0, a))): asma_kemer(m, p, q, zk, zk, 'kemer', .95, .55, .12, 4)
        m.besik(x0, a, x1, y1 + .03, zk, .5, 'kiremit', .35, 'y', .25, .15)
    with m.part('sakristi'):
        x, a = -16.9, 13.8; xb = -X; m.duvar((x, a), (xb, a), 0, 5.6, 'duvar', [Op(2.6, 0, 1.5, 3.0, 'gotik' if esk else 'kemer', derin=.4, dolgu='k-ahsap', kemer=kt)], tepe=[(xb - x - .01, 7.6)]); m.duvar((x, y1), (x, a), 0, 5.6, 'duvar', [L_(u, 1.8, .9, 2.4) for u in (2.2, 6.2)] if esk else [OW(u, 1.8) for u in (2.2, 6.2)]); m.duvar((xb, y1), (x, y1), 0, 5.6, 'duvar', tepe=[(.01, 7.6)])
        with m.at(0, 0, 0, -90): m.tekyon(-y1, x, -a, xb, 5.6, 7.6, 'kiremit', .35, .2)
    with m.part('gecit'):                                                    # doğudaki tonozlu geçit
        a, b, z = y1, 27.1, 5.4; m.duvar((6.0, b), (-X, b), 0, z, 'duvar', [Op(17.6 * (i + .5) / 4, 0, 2.4, 3.9, 'sivri', derin=.5, dolgu='duvar', kemer=('kemer', .3, .03)) for i in range(4)]); m.duvar((-X, b), (-X, a), 0, z, 'duvar', [Op(2.45, 0, 2.6, 4.0, 'sivri', derin=1.2, dolgu='karanlik', kemer=kt)], tepe=[(b - a - .01, 7.4)])
        with m.at(0, 0, 0, 180): m.tekyon(-6.0, -b, X, -a, z, 7.4, 'kiremit', .35, .15)
    with m.part('kule'):
        x0, x1, a, b = 5.95, 11.75, 21.4, 27.2; Q = dikd(x0, a, x1, b); z1, z2, z3 = 12.2, 20.3, 23.9; w = x1 - x0
        def yan(i):
            o = [Op(w / 2, 14.6, .42, 2.1, 'dik', derin=.4, dolgu='karanlik'), Op(w / 2, 8.6, .42, 1.8, 'dik', derin=.4, dolgu='karanlik')] if i else [Op(w / 2, 15.2, .42, 2.1, 'dik', derin=.4, dolgu='karanlik')]
            if i == 1: o.append(Op(w / 2, 0, 3.0, 4.9, 'sivri', derin=1.1, dolgu='karanlik', kemer=('kv', .5, .05)))
            return o
        for i in range(4): m.duvar(Q[i], Q[(i + 1) % 4], 0, z1, 'duvar', [q for q in yan(i) if q.v < z1]); m.duvar(Q[i], Q[(i + 1) % 4], z1, z2, 'kule', [Op(q.u, q.v - z1, q.w, q.h, 'dik', derin=.4, dolgu='karanlik') for q in yan(i) if q.v > z1])
        prof = [(0, 0), (.14, .06), (.14, .2), (0, .24)]; m.silme(Q, z1 - .1, prof, 'tas', lodmax=0); m.silme(Q, z2 - .1, prof, 'tas', lodmax=1); m.silme(Q, z3 - .3, [(0, 0), (.12, .08), (.12, .16), (.26, .22), (.26, .34), (0, .36)], 'tas', lodmax=1)
        for i in range(4):
            p, q = Q[i], Q[(i + 1) % 4]; m.duvar(p, q, z2, z3, 'kule', [Op(w / 2, .35, 2.7, 2.75, 'gotik', derin=.55, dolgu='canlik', kemer=('kv', .34, .05), kademe=1)] if esk else [Op(w / 2, .35, 2.7, 2.75, 'kemer', derin=.12, dolgu='kule', kemer=('kemer', .3, .03))]); asma_kemer(m, p, q, z3 - .25, z3 - .25, 'kemer', .72, .45, .12, 4) if esk else None
        if esk: m.piramit(Q, z3 + .05, 3.3, 'kiremit', .3, .12); m.box(x0, a, z3 - .02, x1, b, z3 + .05, 'tas', yan=False); hac(m, (x0 + x1) / 2, (a + b) / 2, z3 + 3.3, 1.4)
        else:
            S = dikd(x0 + .35, a + .35, x1 - .35, b - .35); g = w - .7; [m.duvar(S[i], S[(i + 1) % 4], z3, z3 + 2.4, 'geo', [Op(g * (k + .5) / 3, .95, g / 3 - .28, 1.2, 'dik', derin=.3, dolgu='karanlik', uzakta=False) for k in range(3)]) for i in range(4)]; m.silme(S, z3 + .8, [(0, 0), (.07, .02), (.07, .12), (0, .14)], 'geo', lodmax=0); m.piramit(Q, z3 + 2.4, .9, 'kursun', .35, .14); m.torna([(1.55, z3 + 2.7), (.05, z3 + 12.6)], 8, 'kursun') if False else None
            with m.at((x0 + x1) / 2, (a + b) / 2): m.torna([(1.6, z3 + 2.8), (.06, z3 + 12.8)], {0: 12, 1: 8, 2: 5}[m.lod], 'kursun'); m.alem(0, 0, z3 + 12.7, 1.6)
