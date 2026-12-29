"""Pantepoptes (Eski İmaret). Cephe -Y = batı, +X güney. Kesit ve plan van Millingen Fig. 73 (~20 px/m), dış görünüş Gurlitt 10a.
hal='1453': iki narteks, kiremit dalgalı çatı, 12 pencereli kasnak; hal='1890': güneybatı minaresi, Osmanlı pencereleri, alem."""
from _kilise import *
@uzakla(n=12)
def kur(m, hal='1453'):
    kapsa(m, duvar=('tugla-gomme', dict(seed=111, yama=.05, tugla='#A8583C', harc='#D0B79A')), alt=('almasik-31', dict(seed=113, tas='#BDB2A0')), uclu='p-uclu', uclues='p-uclu-es', sus='sus-zikzak'); seyrelt(m, 40., 6, 11); esk = hal == '1453'; K = 'kiremit'; YK = 2.15; X = 6.7
    Wk = lambda u, v, w=.95, h=1.9, d=.25, **k: P(u, v, w, h, d, **k); N = lambda u, v, w, h, d=.25, **k: nis(u, v, w, h, d, 0, 'duvar', **k)
    gunes = lambda p, q, u, z, r: halka(m, p, q, u, z, r, .32, 'kemer', .04, 0, 180, 6)
    y0, y1, yb = -7.9, 11.2, -2.4; ZK, ZU = 9.5, 9.0
    with m.part('naos'):
        for s in (1, -1):
            p, q = ((X, y0), (X, y1)) if s > 0 else ((-X, y1), (-X, y0)); U = lambda y: y - y0 if s > 0 else y1 - y; c = U(YK); g = U((y0 + yb) / 2); e = U(8.4); kk = [(c, 5.2, ZU, 2.3), (g, 4.6, ZU, 1.7), (e, 3.2, 8.7, 1.2)]
            o = gozlu(m, p, q, 0, c, .3, 4.3, 10.3, [Op(c, .3, 3.4, 3.7, 'kemer', derin=.3, dolgu='uclu', kemer=K1), *[Wk(c + x, 5.0, .95, 1.9) for x in (-1.35, 0, 1.35)], Wk(c, 7.5, 1.0, 2.4), Wk(c - 1.25, 7.5, .7, 1.4), Wk(c + 1.25, 7.5, .7, 1.4)], .4, 1, ke=.22)
            o += gozlu(m, p, q, 0, g, 5.6, 3.0, 4.6, [Op(g, 6.0, 2.0, 3.2, 'kemer', derin=.25, dolgu='uclues', kemer=None)], .3, 1) + [N(g, .4, 2.6, 4.4, .3)] + ([] if esk else [])
            o += gozlu(m, p, q, 0, e, 4.8, 2.0, 4.4, [Wk(e, 5.4, .95, 2.6)], .3) + [N(e, .4, 1.6, 3.6, .3), N(U(5.6), 5.4, .8, 2.6, .22), N(U(5.6), .4, .8, 3.4, .22), N(U(-1.45), 5.4, .8, 2.6, .22), N(U(-1.45), .4, .8, 3.4, .22)]
            hacli_cephe(m, p, q, 0, ZK, kk, 'duvar', o, sil=False, kemer=False, n=9); dalga_sacak(m, p, q, kk, ZK, n=9); m.silme([p, q], 4.55, [(0, 0), (.12, .06), (.12, .2), (0, .26)], 'mermer', kapali=False, lodmax=0); bant(m, p, q, .3, 18.8, 4.84, 5.06, 'sus')
        p, q = (X, y1), (-X, y1); ke = [(X, 4.8, ZU, 2.0)]; hacli_cephe(m, p, q, 0, ZK, ke, 'duvar', sil=False, kemer=False, n=9); dalga_sacak(m, p, q, ke, ZK, n=9)
        hacli_cephe(m, (-X, y0), (X, y0), 7.6, ZK, [(X, 4.6, ZU, 1.7)], 'duvar', [Wk(X + x, .5, .8, 1.25) for x in (-4.3, 4.3)] + [Wk(X, .6, 1.2, 2.0)], sil=False, kemer=False, n=9); dalga_sacak(m, (-X, y0), (X, y0), [(X, 4.6, ZU, 1.7)], ZK, n=9)
        hac_dami(m, -X, yb, X, y1, 0, YK, 4.8, 5.2, ZK, ZU, 2.0, 2.3, .55, dam=K, n=9)
        for s in (90, -90):
            with m.at(0, 8.4, 0, s): tonoz_dam(m, 0, 3.2, 8.7, 1.2, -X - .3, 0, K, 6)
        with m.at(0, (y0 + yb) / 2, 0, 90): tonoz_dam(m, 0, 4.6, ZU, 1.7, -X - .3, X + .3, K, 9, uclar=(True, True))
        tonoz_dam(m, 0, 4.6, ZU, 1.7, y0 - .3, yb, K, 8); m.poly([(-X - .3, y0 - .3, ZK), (X + .3, y0 - .3, ZK), (X + .3, yb + .1, ZK + .05), (-X - .3, yb + .1, ZK + .05)], K)
        m.box(-3.2, YK - 3.2, 9.4, 3.2, YK + 3.2, 11.4, 'duvar', mat_ust=K)
    with m.part('kubbe'), m.at(0, YK): kasnak(m, 3.05, 12, 11.3, 2.7, 16.0, 'duvar', pen=(.72, 1.95, .35), dalga=.26, sut=.14, kad=1, nk=(.1, .1), hac_h=0, kub=K, halka_=6); tepe_isareti(m, 0, 0, 15.95, 1.1, hal)
    with m.part('apsisler'):
        with m.at(0, y1): apsis(m, 2.25, 3, 0, 9.0, 'duvar', lambda i, L: [Op(L / 2, 2.6, 1.7, 3.4, 'kemer', derin=.3, dolgu='uclues', kemer=K1) if i == 1 and esk else Wk(L / 2, 2.6, 1.2, 3.2), N(L / 2, .4, 1.4, 1.6), *([N(L / 2, 6.6, 1.3, 1.7, .3)])], 10.4, K)
        for x in (-4.45, 4.45):
            with m.at(x, y1): apsis(m, 1.25, 3, 0, 7.4, 'duvar', lambda i, L: [Wk(L / 2, 2.6, .7, 2.2) if i == 1 else N(L / 2, 2.6, .8, 2.2, .2), N(L / 2, .5, .9, 1.5, .2), N(L / 2, 5.5, .85, 1.3, .2)], 8.5, K)
        if m.lod == 0:
            xy = [(2.6 * cos(radians(t)), y1 + 2.6 * sin(radians(t))) for t in (0, 60, 120, 180)]
            for (p, q) in zip(xy, xy[1:]): bant(m, p, q, .05, 2.55, 6.2, 6.42, 'sus', .035)
    with m.part('dis-narteks'):
        a = -13.1; Z = 6.9; p, q = (-X, a), (X, a); o = gozlu(m, p, q, 0, X, 0, 3.6, 6.15, [kapi_m(X, 0, 1.9, 3.3, .3), P(X, 3.9, 2.2, 1.5, .25, kemer=None)], .35, 1)
        for u in (2.5, 10.9): o += gozlu(m, p, q, 0, u, 0, 3.1, 5.8, [Op(u, 1.7, 1.9, 3.1, 'kemer', derin=.25, dolgu='uclues', kemer=K1)] if esk else [Op(u, 1.7, 1.2, 1.9, 'dik', derin=.2, dolgu='p-osmanli', cerceve=('mermer', .14, .05))], .35, 1)
        m.duvar(p, q, 0, Z, 'alt', o); kirpi(m, [p, q], Z - .42, 'kemer', False); dik_dam(m, -X, a, X, y0, Z, 7.95, K)
        for p, q in (((X, a), (X, y0)), ((-X, y0), (-X, a))): m.duvar(p, q, 0, Z, 'alt', gozlu(m, p, q, 0, 2.6, 0, 3.0, 5.8, [Wk(2.6, 1.9, 1.1, 2.4)], .3), tepe=[(5.2, 7.9), (0, Z)] if p[0] > 0 else [(5.2, Z), (0, 7.9)])
    if not esk: minare_ekle(m, X + 1.0, -14.0, 0, 22, 1.1)
