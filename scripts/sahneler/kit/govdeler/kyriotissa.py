"""Theotokos Kyriotissa (Kalenderhane). Cephe -Y = batı, +X güney. Plan ve kesit van Millingen Fig. 61-62 (14.5 px/m); kuzey yüzü bugünkü fotoğraf 08.
hal='1453': iki narteksin üstünde galeri katı, doğuda çokgen apsis; hal='1890': alçak narteks damları, kesilmiş apsis (düz doğu duvarı), minare."""
from _kilise import *
@uzakla(n=12)
def kur(m, hal='1453'):
    kapsa(m, duvar=('almasik-43', dict(sira=((6, 'tugla', .08), (3, 'tas', .18)), tas='#BFB299', tugla='#9E5840', harc='#C9B196', seed=141, yama=.10)), uclu='p-uclu', uclues='p-uclu-es', alt=('kesme-yasli', dict(tas='#BDB099', seed=143))); seyrelt(m, 42., 6, 12); esk = hal == '1453'; ks = ('kemer', .3, .012); K2 = ('kemer', .4, .04)
    W = lambda u, v, w=1.3, h=2.4, d=.3, **k: P(u, v, w, h, d, kemer=k.pop('kemer', ks), **k); N = lambda u, v, w, h, d=.28, **k: nis(u, v, w, h, d, 0, 'duvar', kemer=k.pop('kemer', ks), **k); SL = [(0, 0), (.12, .05), (.12, .18), (0, .22)]
    X, y0, y1, YK = 9.35, -6.8, 10.3, 2.4; ZK, ZU, f = 10.6, 9.6, 4.6; w = 9.4
    with m.part('naos'):
        for s in (1, -1):
            p, q = ((X, y0), (X, y1)) if s > 0 else ((-X, y1), (-X, y0)); U = lambda y: y - y0 if s > 0 else y1 - y; c = U(YK); a, b = U(-4.55), U(8.75); kk = [(c, w, ZU, f), (a, 3.2, ZK, 1.25), (b, 2.3, ZK, .95)]
            o = gozlu(m, p, q, 0, c, 9.0, 7.3, 4.7, [W(c, 9.35, 1.5, 3.3), W(c - 1.95, 9.35, 1.3, 2.5), W(c + 1.95, 9.35, 1.3, 2.5)], .3, 1, ke=.35, kemer=('kemer', .55, .05))   # tympanon
            o += [W(c + x, 5.6, 1.45, 2.6) for x in (-1.95, 0, 1.95)] + [N(c + x, v, .75, h, .22) for x in (-3.75, 3.75) for v, h in ((5.7, 2.3), (1.4, 2.3))]
            o += [W(c + x, .7, 1.5, 3.9, .35) for x in (-1.95, 0, 1.95)] if esk else [Op(c + x, .9, 1.2, 2.2, 'dik', derin=.3, dolgu='p-osmanli') for x in (-1.95, 0, 1.95)]
            o += [N(a, 5.2, 2.0, 3.6, .4, kemer=K2), W(a, 9.2, .9, 1.6), Op(a, 2.6, 1.9, 1.5, 'kemer', derin=.3, dolgu='pen', kemer=ks), N(b, 5.2, 1.4, 3.4, .35), N(b, 1.0, 1.4, 3.2, .35), W(b, 9.2, .7, 1.4)]
            hacli_cephe(m, p, q, 0, ZK, kk, 'duvar', o, sil=False, kemer=False, n=12); dalga_sacak(m, p, q, kk, ZK, n=12, h=.4, c=.22); m.silme([p, q], 4.75, SL, 'mermer', kapali=False, lodmax=0); m.silme([p, q], 8.6, SL, 'kemer', kapali=False, lodmax=0)
            if m.lod == 0:
                for u in (c - 4.75, c + 4.75, c - .98, c + .98): e = u if s > 0 else 17.1 - u; m.box(*((X, y0 + e - .24, .0, X + .12, y0 + e + .24, 8.6) if s > 0 else (-X - .12, y0 + e - .24, 0, -X, y0 + e + .24, 8.6)), 'duvar')
        for (p, q), z, o in ((((X, y1), (-X, y1)), 0, []), (((-X, y0), (X, y0)), 7.5, [W(X, 11.2 - 7.5, 3.0, 2.1), ])): hacli_cephe(m, p, q, z, ZK, [(X, 9.0, ZU, 4.5)], 'duvar', o, sil=False, kemer=False, n=12); dalga_sacak(m, p, q, [(X, 9.0, ZU, 4.5)], ZK, n=12, h=.4)
        hac_dami(m, -X, y0, X, y1, 0, YK, 9.0, w, ZK, ZU, 4.5, f, .9, n=12); 
        for y, ww, ff in ((-4.55, 3.2, 1.25), (8.75, 2.3, .95)):
            for r in (90, -90):
                with m.at(0, y, 0, r): tonoz_dam(m, 0, ww, ZK, ff, -X - .3, -4.4, 'kursun', 6)
        m.box(-4.65, YK - 4.65, 11, 4.65, YK + 4.65, 14.5, 'duvar', mat_ust='kursun')
    with m.part('kubbe'), m.at(0, YK): kasnak(m, 4.3, 16, 14.4, 2.2, 19.2, 'duvar', pen=(.95, 1.6, .25), dalga=.36, sut=.16, kad=1, nk=(.14, .12), hac_h=0, halka_=7); tepe_isareti(m, 0, 0, 19.15, 1.3, hal)
    with m.part('dogu'):
        yb = 14.4; m.duvar((4.5, y1), (4.5, yb), 0, 11.4, 'duvar', [W(2.6, 7.4, 1.0, 2.4)]); m.duvar((-4.5, yb), (-4.5, y1), 0, 11.4, 'duvar', [W(1.5, 7.4, 1.0, 2.4)])
        if esk: hacli_cephe(m, (4.5, yb), (-4.5, yb), 0, 11.4, [(4.5, 8.2, 11.1, 2.1)], 'duvar', sil=False, kemer=False)
        else: hacli_cephe(m, (4.5, yb), (-4.5, yb), 0, 11.4, [(4.5, 8.2, 11.1, 2.1)], 'duvar', [Op(4.5 + x, v, 1.2, 2.2, 'dik', derin=.25, dolgu='p-osmanli') for x in (-2, 2) for v in (2.2, 7.0)], sil=False, kemer=False)
        tonoz_dam(m, 0, 8.6, 11.1, 2.1, y1 - .2, yb + .25, 'kursun', 10, uclar=(False, True)); m.poly([(-4.7, y1, 11.38), (4.7, y1, 11.38), (4.7, yb, 11.38), (-4.7, yb, 11.38)], 'kursun')
        if esk:
            with m.at(0, yb): apsis(m, 3.85, 5, 0, 10.2, 'duvar', lambda i, L: [N(L / 2, .4, 1.7, 2.0), Op(L / 2, 3.2, 1.9, 3.4, 'kemer', derin=.3, dolgu='uclues', kemer=K1) if i in (1, 2, 3) else N(L / 2, 3.2, 1.6, 3.2), N(L / 2, 7.4, 1.6, 1.9)], 12.0)
            with m.at(-6.2, 14.3): apsis(m, 1.2, 3, 0, 5.6, 'duvar', lambda i, L: [W(L / 2, 1.5, .65, 1.9)] if i == 1 else [N(L / 2, 1.5, .7, 1.9, .2)], 6.5)
        m.duvar((-4.5, 14.3), (-7.8, 14.3), 0, 6.6, 'duvar'); m.duvar((-7.8, 14.3), (-7.8, y1), 0, 6.6, 'duvar', [N(2, 1.2, 1.4, 3.0)], tepe=[(4., 8.0), (0, 6.6)][:0]); m.poly([(-8.1, y1, 6.6), (-4.5, y1, 7.8), (-4.5, 14.6, 7.8), (-8.1, 14.6, 6.6)], 'kursun'); m.poly([(-4.5, 14.3, 6.5), (-7.8, 14.3, 6.5), (-7.8, 14.3, 6.7), (-4.5, 14.3, 7.8)], 'duvar')
        m.prizma([(4.5, 7.2), (10.9, 7.2), (10.9, 13.2), (4.5, 14.2)], 0, 6.0, 'duvar', ust=False); m.poly([(11.2, 6.9, 5.95), (11.2, 13.5, 5.95), (4.5, 14.5, 7.6), (4.5, 6.9, 7.6)], 'kursun'); m.poly([(10.9, 13.2, 5.9), (4.5, 14.2, 5.9), (4.5, 14.2, 7.55), (10.9, 13.2, 6.0)], 'duvar'); m.poly([(9.3, 7.2, 5.9), (10.9, 7.2, 5.9), (10.9, 7.2, 6.0), (9.3, 7.2, 6.4)], 'duvar'); m.duvar((10.93, 7.2), (10.93, 13.2), 0, 5.8, 'duvar', [W(3, 2.0, 1.1, 2.4)])
    with m.part('narteksler'):
        a, yi = -17.5, y0; x0, x1 = -10.9, X; Z, ZT = (10.0, 11.3) if esk else (6.5, 8.6); p, q = (x0, a), (x1, a); L = x1 - x0; o = []
        for i in range(5): u = L * (i + .5) / 5; o += gozlu(m, p, q, 0, u, 0, 3.1, 5.6, [kapi_m(u, 0, 1.9, 3.3, .3), P(u, 3.7, 1.9, 1.2, .25, kemer=None)] if i == 2 else [W(u, 1.8, 1.3, 2.7)], .35, 1, kemer=K2) + ([W(u + x, 6.95, 1.05, 2.0) for x in (-.72, .72)] if esk else [])
        m.duvar(p, q, 0, Z, 'duvar', o); kirpi(m, [p, q], Z - .42, 'kemer', False); m.silme([p, q], 6.15, SL, 'mermer', kapali=False, lodmax=0) if esk else None
        for p, q in (((x1, a), (x1, yi)), ((x0, yi), (x0, a))): m.duvar(p, q, 0, Z, 'duvar', [W(u, 1.6, 1.4, 3.0, kemer=K2) for u in (2.7, 8.2)] + ([W(u, 6.95, 1.2, 2.0) for u in (2.7, 8.2)] if esk else []), tepe=[(L_, z) for L_, z in ((yi - a - .01, ZT - .1), (0, Z))] if p[0] > 0 else [(yi - a, Z), (.01, ZT - .1)])
        dik_dam(m, x0, a, x1, yi, Z, ZT)
        m.duvar((-X, yi), (x0, yi), 0, ZT - .15, 'duvar')
    if not esk: minare_ekle(m, 7.5, -7.8, 8.0, 21, 1.1)
