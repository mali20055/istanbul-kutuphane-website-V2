"""Hagios Theodoros (Vefa Kilise Camii). Cephe -Y = batı, +X güney. Plan, kesit, batı ve güney görünüşleri van Millingen Fig. 84-86 (19.7 px/m), Gurlitt 9.
hal='1453': sütunlu açık dış narteks cephesi, güney yan şapeli; hal='1890': örülmüş açıklıklar, minare, şapelsiz."""
from _kilise import *
@uzakla
def kur(m, hal='1453'):
    kapsa(m, duvar=('tugla-yasli', dict(seed=171, tugla='#A05A41', derz=.034, yama=.07)), cephe=('almasik-31', dict(sira=((3, 'tugla', .075), (1, 'tas', .22)), tas='#CDC2AC', harc='#D3C3AA', tugla='#A8583C', seed=173, yama=.03)), kv='kemer-almasik', alt=('kesme-yasli', dict(tas='#BFB49E')), uclu='p-uclu', uclues='p-uclu-es', sus='sus-zikzak', ag=('sus-sekizgen', dict(adim=.3, en=.022))); seyrelt(m, 40., 5, 9); esk = hal == '1453'; ks = ('kemer', .28, .02); KV = ('kv', .36, .045)
    W = lambda u, v, w=.9, h=1.9, d=.25, **k: P(u, v, w, h, d, kemer=k.pop('kemer', ks), **k); N = lambda u, v, w, h, d=.25, **k: nis(u, v, w, h, d, 0, k.pop('mat', 'duvar'), kemer=k.pop('kemer', ks), **k); SL = [(0, 0), (.14, .06), (.14, .2), (.2, .24), (.2, .32), (0, .34)]
    ZP = 1.2; X, a, b = 10.0, -12.1, -6.7
    with m.at(0, 0, ZP):
        with m.part('dis-narteks'):
            Z = 6.6; p, q = (-X, a), (X, a); o = []; K = []
            for i in range(5): u = X + 3.5 * (i - 2); o += gozlu(m, p, q, 0, u, 4.45, 2.45, 1.85, [P(u + x, 4.6, .62, 1.25, .2, kemer=('kemer', .14, .012)) for x in ((-.42, .42) if i != 2 else (-.42, .42))], .28, 1, 'cephe', KV, ke=.12)
            for s in (-1, 1):
                for j in range(3): u = X + s * (2.55 + 1.38 * j); o.append(Op(u, 0, 1.08, 3.65 if j == 0 else 3.55, 'kemer', derin=.75, dolgu='pen' if esk else 'cephe', kemer=('kemer', .16, .03), uzakta=True))
                u = X + s * 8.15; o += gozlu(m, p, q, 0, u, .25, 1.7, 3.6, [], .3, 1, 'cephe', ('kv', .3, .04), ke=.14)
            o += gozlu(m, p, q, 0, X, 0, 2.2, 4.0, [kapi_m(X, 0, 1.5, 2.9, .2), P(X, 3.0, 1.7, .85, .15, kemer=None)], .4, 1, 'cephe', KV, ke=.14)
            m.duvar(p, q, 0, Z, 'cephe', o); m.silme([p, q], 4.08, SL, 'mermer', kapali=False, lodmax=0); kirpi(m, [p, q], Z - .42, 'kemer', False)
            for i in range(4): kemer_arasi(m, p, q, X + 3.5 * (i - 2), X + 3.5 * (i - 1), 1.8, 4.96, 6.15, 'ag' if i % 2 else 'sus')
            if m.lod == 0:
                for s in (-1, 1):
                    for j in (0, 1): x = s * (3.24 + 1.38 * j); m.sutun(x, a - .02, 0, 2.95, .36, 'bizans', 'mermer', n=8, daral=.9)
                    for j in range(3): x = s * (2.55 + 1.38 * j); m.box(x - .54, a + .12, .0, x + .54, a + .3, 1.0, 'mermer'); m.box(x - .38, a + .09, .2, x + .38, a + .12, .82, 'mermer')
            for p, q, t in (((X, a), (X, b), [(b - a, 7.2), (0, Z)]), ((-X, b), (-X, a), [(b - a, Z), (0, 7.2)])): m.duvar(p, q, 0, Z, 'cephe', gozlu(m, p, q, 0, 2.7, .3, 3.2, 3.7, [W(2.7, 1.2, 1.2, 2.2)], .3, 1, 'cephe', KV) + gozlu(m, p, q, 0, 2.7, 4.4, 2.8, 1.9, [W(2.7, 4.6, .9, 1.4)], .25, 0, 'cephe', KV), tepe=t); m.silme([p, q], 4.08, SL, 'mermer', kapali=False, lodmax=0)
            m.duvar((X, b), (-X, b), 0, 6.6, 'duvar', [N(2.3, .4, 2.0, 3.6), N(17.7, .4, 2.0, 3.6)], tepe=[(20, 7.2)][:0]); m.box(-X, b - .3, 6.4, X, b, 7.2, 'duvar', mat_ust='kursun'); dik_dam(m, -X, a, X, b, Z, 7.3)
            for x in (-7.0, 0, 7.0):
                with m.at(x, -9.3): t = 9.55 if x else 9.75; m.box(-2.1, -2.1, 6.3, 2.1, 2.1, 7.25, 'cephe', mat_ust='kursun'); kasnak(m, 2.0, 8, 7.2, 1.8, 10.6 if x else 10.8, 'cephe', pen=(.72, 1.35, .15), dalga=.26, sut=.13, kad=1, nk=(.14, .12), hac_h=0, halka_=5); tepe_isareti(m, 0, 0, 10.55 if x else 10.75, .8, hal)
        with m.part('naos'):
            N0 = 5.25; y0, y1, YK = b, 9.9, 2.7; ZK = 7.6; ZU = 7.3; w = 4.3; f = 1.55
            for s in (1, -1):
                p, q = ((N0, y0), (N0, y1)) if s > 0 else ((-N0, y1), (-N0, y0)); U = lambda y: y - y0 if s > 0 else y1 - y; c = U(YK); g = U(-4.3); e = U(7.4); kk = [(c, w, ZU, f), (g, 3.2, 6.9, 1.1)]
                o = [*gozlu(m, p, q, 0, c, 5.1, 3.2, 3.0, [Op(c, 5.35, 2.3, 2.3, 'kemer', derin=.25, dolgu='uclues', kemer=None)], .25, 1, ke=.18), *gozlu(m, p, q, 0, c, .2, 3.4, 4.6, [Op(c, .4, 2.8, 3.8, 'kemer', derin=.3, dolgu='uclu', kemer=None)], .25), W(e, 5.0, .8, 1.7), N(e, .6, 1.3, 3.2), W(U(5.6), 5.0, .7, 1.5), W(U(-.4), 5.0, .7, 1.5), N(g, 1.0, 1.8, 3.4), W(g, 5.2, .9, 1.8)]
                hacli_cephe(m, p, q, 0, ZK, kk, 'duvar', o, sil=False, kemer=False, n=9); dalga_sacak(m, p, q, kk, ZK, n=9); m.silme([p, q], 4.75, SL[:3] + [(0, .24)], 'mermer', kapali=False, lodmax=0)
            hacli_cephe(m, (N0, y1), (-N0, y1), 0, ZK, [(N0, 4.4, ZU, f)], 'duvar', sil=False, kemer=False); dalga_sacak(m, (N0, y1), (-N0, y1), [(N0, 4.4, ZU, f)], ZK, n=8)
            m.duvar((-N0, y0), (N0, y0), 6.4, ZK, 'duvar', tepe=yay(N0, 4.2, ZK, 1.1, {0: 8, 1: 4, 2: 2}[m.lod]))
            hac_dami(m, -N0, y0, N0, y1, 0, YK, 4.2, w, ZK, ZU, f, f, .4, n=9, tas=.25); m.box(-2.7, YK - 2.7, 7.6, 2.7, YK + 2.7, 9.0, 'duvar', mat_ust='kursun')
            with m.at(0, -4.3, 0, 90): tonoz_dam(m, 0, 3.2, 6.9, 1.1 + .0, -N0 - .25, N0 + .25, 'kursun', 7, uclar=(True, True))
        with m.part('kubbe'), m.at(0, YK): kasnak(m, 2.55, 8, 8.9, 2.4, 13.2, 'duvar', pen=(1.05, 1.95, .2), dalga=.36, sut=.2, kad=1, nk=(.17, .14), hac_h=0, halka_=7); tepe_isareti(m, 0, 0, 13.15, 1.0, hal)
        with m.part('apsisler'):
            with m.at(0, 9.75): apsis(m, 2.4, 5, 0, 7.0, 'duvar', lambda i, L: [N(L / 2, .2, 1.0, 1.4, .2), Op(L / 2, 1.9, 1.15, 2.6, 'kemer', derin=.28, dolgu='uclues', kemer=K1) if i in (1, 2, 3) else N(L / 2, 1.9, 1.0, 2.6), N(L / 2, 5.0, 1.0, 1.4, .22)], 8.1); m.silme([(2.52 * cos(radians(t)), max(0, 2.52 * sin(radians(t)))) for t in range(0, 181, 36)], 4.65, SL[:3] + [(0, .24)], 'mermer', kapali=False, lodmax=0)
            for x in (-3.8, 3.8):
                with m.at(x, y1): apsis(m, 1.0, 3, 0, 5.7, 'duvar', lambda i, L: [W(L / 2, 1.7, .55, 1.7, .2) if i == 1 else N(L / 2, 1.7, .6, 1.7, .2)], 6.5)
        if esk:
            with m.part('guney-sapeli'):                                     # Salzenberg ve Texier'in çizdiği yan şapel (C)
                x0, x1, c0, c1 = N0, 8.9, b, 8.4; ZS = 4.7; p, q = (x1, c0), (x1, c1); o = [Op(4.4 + 1.55 * i + (.75), 0, 1.2, 3.2, 'kemer', derin=.55, dolgu='pen' if i else 'k-ahsap', kemer=ks, uzakta=True) for i in range(4)] + [W(2.2, 1.6, 1.0, 1.9), W(13.0, 1.6, 1.0, 1.9)]
                hacli_cephe(m, p, q, 0, ZS, [(7.5, 6.6, 4.4, .9)], 'cephe', o, sil=False, kemer=False); dalga_sacak(m, p, q, [(7.5, 6.6, 4.4, .9)], ZS, n=8)
                if m.lod == 0:
                    for i in range(1, 4): m.sutun(x1 + .02, c0 + 4.375 + 1.55 * i, 0, 2.62, .32, 'bizans', 'mermer', n=6)
                m.poly([(x1 + .25, c0, ZS - .05), (x1 + .25, c1 + .25, ZS - .05), (x0, c1 + .25, 5.6), (x0, c0, 5.6)], 'kursun'); m.poly([(x1 + .25, c0, ZS - .2), (x1 + .25, c1 + .25, ZS - .2), (x1 + .25, c1 + .25, ZS - .05), (x1 + .25, c0, ZS - .05)], 'kursun') if m.lod < 2 else None; m.duvar((x1, c1), (x0, c1), 0, ZS - .1, 'cephe', tepe=[(x1 - x0, 5.55)])
                with m.at((x0 + x1) / 2, c1): apsis(m, 1.3, 3, 0, 3.9, 'cephe', lambda i, L: [W(L / 2, 1.3, .7, 1.6, .2)] if i == 1 else [N(L / 2, 1.3, .7, 1.6, .2, mat='cephe')], 4.9)
                with m.at(0, c0 + 7.5, 0, 90): tonoz_dam(m, 0, 6.6, 4.4, .9, -x1 - .25, -x0, 'kursun', 8) if False else None
                with m.at(0, c0 + 7.5, 0, 90): tonoz_dam(m, 0, 6.6, 4.4, .9, -x1 - .25, -x1 + 1.6, 'kursun', 8) if False else None
                with m.at(x1, c0 + 7.5, 0, 90): tonoz_dam(m, 0, 6.6, 4.4, .9, -.25, 2.6, 'kursun', 8)
    with m.part('platform'):
        xy = [(-X - .25, a - 1.3), (X + .25, a - 1.3), (X + .25, b + .2), (N0 + 3.9, b + .2), (N0 + 3.9, 10.2), (1.2, 12.9), (-1.2, 12.9), (-N0 - .5, 10.6), (-N0 - .5, b + .2), (-X - .25, b + .2)] if False else dikd(-X - .25, a - 1.3, X + .25, b + .2); m.prizma(xy, 0, ZP, 'alt'); m.prizma([(-N0 - .4, b + .2), (N0 + 3.95, b + .2), (N0 + 3.95, 10.3), (2.0, 12.6), (-2.0, 12.6), (-N0 - .4, 11.2)], 0, ZP - .02, 'alt')
        for s in (-1, 1):                                                    # giriş sahanlığına iki yandan merdiven
            n = 6 if m.lod == 0 else 3 if m.lod == 1 else 1
            for i in range(n): x0, x1 = 1.4 + 2.0 * i / n, 1.4 + 2.0 * (i + 1) / n; z = ZP * (1 - i / n) if n > 1 else ZP * .5; m.box(min(s * x0, s * x1), a - 2.9, 0, max(s * x0, s * x1), a - 1.3, z, 'alt')
        m.box(-1.4, a - 2.9, 0, 1.4, a - 1.3, ZP, 'alt')
    if not esk: minare_ekle(m, 7.4, -5.6, 0, 24, 1.05)
