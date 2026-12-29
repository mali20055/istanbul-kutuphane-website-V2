"""Theotokos Mouchliotissa (Kanlı Kilise). Cephe -Y = batı, +X güney. Plan van Millingen Fig. 96 (16,5 px/m), kütle Fig. 93 ve 19. yy çizimi (görsel 01).
Dört konkhlu tek kilise. hal='1453': güney konkhu ve narteks bölmesi yerinde; hal='1890': yerlerinde üç nefli kiremit çatılı salon, badanalı duvar."""
from _kilise import *
@uzakla(n=12)
def kur(m, hal='1453'):
    esk = hal == '1453'; kapsa(m, duvar=('almasik-43', dict(sira=((4, 'tugla', .08), (2, 'tas', .17)), tas='#C2B49C', seed=181, yama=.12, sivali=.18)) if esk else ('siva-eski', dict(renk='#B9705F')), kas=('tugla-yasli', dict(seed=183)) if esk else ('siva-eski', dict(renk='#B9705F')), alt=('kesme-yasli', dict(tas='#B9AD98')), sus='sus-dama-ince'); seyrelt(m, 36., 6, 10); ks = ('kemer', .24, .02)
    W = lambda u, v, w=.8, h=1.7, d=.28, **k: P(u, v, w, h, d, kemer=k.pop('kemer', ks), **k); N = lambda u, v, w, h, d=.22, **k: nis(u, v, w, h, d, 0, 'duvar', kemer=k.pop('kemer', ks), **k); ZT = .9
    with m.at(0, 2.9, ZT):
        with m.part('konkhlar'):
            def yuz(i, L): return [W(L / 2, 1.9, .85, 2.0), N(L / 2, .3, 1.0, 1.1)] if i in (1, 2, 3) else [N(L / 2, 1.9, .9, 2.0)]
            for ad, x, y, r in (('D', 0, 2.1, 0), ('G', 3.9, 0, -90), ('K', -3.9, 0, 90)):
                if ad == 'G' and not esk: continue
                with m.part('guney-konkh') if ad == 'G' else m.part('konkhlar'), m.at(x, y, 0, r): apsis(m, 2.9, 5, 0, 5.5, 'duvar', yuz, 7.0)
            Q = [(-4.3, -3.6), (4.3, -3.6), (4.3, 3.0), (3.0, 4.3), (-3.0, 4.3), (-4.3, 3.0)]; m.cevre(Q, 0, 5.3, 'duvar', None); q = [(x * .62, y * .62) for x, y in Q]; m.loft([[(x * 1.05, y * 1.05, 5.28) for x, y in Q], [(*p, 6.95) for p in q]], 'kursun'); m.fill([(*p, 6.95) for p in q], 'kursun')
        with m.part('kasnak'): kasnak(m, 2.75, 16, 6.3, 3.2, 10.45, 'kas', pen=(.55, 1.45, .95), dalga=0, kad=1, dolu=tuple(range(1, 16, 2)), nk=(.1, .1), hac_h=0, halka_=5); tepe_isareti(m, 0, 0, 10.4, .95, '1453')
        with m.part('narteks'):
            a, b, X, Z = -10.8, -2.4, 6.3, 5.0; xg = X if esk else 2.6; p, q = (-X, a), (xg, a)
            o = gozlu(m, p, q, 0, X, 0, 2.5, 4.4, [kapi_m(X, 0, 1.45, 2.5, .25), P(X, 2.75, 1.6, .85, .2, kemer=None)], .32, 1, ke=.14)
            for s in (-1, 1):
                if s < 0 or esk: o += gozlu(m, p, q, 0, X + s * 4.0, .4, 2.6, 3.8, [W(X + s * 4.0, 1.3, 1.0, 1.9)], .28, 1, ke=.14)
            m.duvar(p, q, 0, Z, 'duvar', o); kirpi(m, [p, q], Z - .42, 'kemer', False)
            for s in (1, -1):
                if s > 0 and not esk: continue
                p, q = ((X, a), (X, b)) if s > 0 else ((-X, b), (-X, a)); L = b - a; U = lambda t: t if s > 0 else L - t
                m.duvar(p, q, 0, Z, 'duvar', gozlu(m, p, q, 0, U(2.4), .4, 2.6, 3.8, [W(U(2.4), 1.3, 1.0, 1.9)], .28, 1, ke=.14) + [W(U(6.0), 1.6, .8, 1.8)]); kirpi(m, [p, q], Z - .42, 'kemer', False)
                m.duvar((X, b), (3.4, b), 0, Z, 'duvar') if s > 0 else m.duvar((-3.4, b), (-X, b), 0, Z, 'duvar')
            x1 = xg + (.3 if esk else 0); m.poly([(-X - .3, a - .3, Z), (x1, a - .3, Z), (x1, b + .25, 5.55), (-X - .3, b + .25, 5.55)], 'kursun')
            if m.lod < 2:
                P_ = [(-X - .3, a - .3, Z), (x1, a - .3, Z), (x1, b + .25, 5.55), (-X - .3, b + .25, 5.55)]
                for A, B in zip(P_, P_[1:] + P_[:1]): m.poly([(A[0], A[1], A[2] - .13), (B[0], B[1], B[2] - .13), B, A], 'kursun')
            with m.at(0, 0, 0): tonoz_dam(m, 0, 3.0, 5.0, 1.0, a - .28, -3.0, 'kursun', 8); m.duvar((-1.5, a), (1.5, a), Z - .3, Z, 'duvar', tepe=yay(1.5, 2.96, Z, .98, {0: 8, 1: 4, 2: 3}[m.lod]))
            for x in ((-4.0, 4.0) if esk else (-4.0,)):
                with m.at(x, -8.1): m.kubbe(1.65, 5.0, 'kursun', 1.45, {0: 14, 1: 8, 2: 5}[m.lod], {0: 4, 1: 2, 2: 1}[m.lod]); hac(m, 0, 0, 6.42, .55) if m.lod == 0 else None
    with m.part('temel'):
        x1 = 6.75 if esk else 14.; m.prizma([(-6.9, -8.1), (x1, -8.1), (x1, 1.2), (6.75, 4.3), (3.2, 7.8), (1.6, 8.1), (-1.6, 8.1), (-3.2, 7.8), (-6.9, 4.3)], 0, ZT, 'alt') if esk else m.prizma([(-6.9, -8.1), (x1, -8.1), (x1, 6.6), (3.2, 7.8), (1.6, 8.1), (-1.6, 8.1), (-3.2, 7.8), (-6.9, 4.3)], 0, ZT, 'alt')
        n = 4 if m.lod == 0 else 1
        for i in range(n): m.box(-1.6, -8.1 - .35 * (n - i), 0, 1.6, -8.1 - .35 * (n - i - 1), ZT * (i + 1) / (n + (1 if n > 1 else 0)), 'alt')
    if not esk:
        with m.part('guney-salon'), m.at(0, 0, ZT):
            p = [(2.6, -7.9), (13.8, -7.9), (13.8, 6.4), (3.2, 6.4)]; m.cevre(p, 0, 5.6, 'duvar', {i: [Op(u, 1.6, 1.1, 1.9, 'sivri', derin=.25, dolgu='p-osmanli') for u in ((2.5, 5.6, 8.7) if i in (0, 2) else (2.4, 7.1, 11.8))] for i in range(4)}); m.kirma(2.6, -7.9, 13.8, 6.4, 5.6, .32, 'kiremit', .45)
