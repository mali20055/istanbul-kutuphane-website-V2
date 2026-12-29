"""Hagios Andreas en Krisei (Koca Mustafa Paşa). Cephe -Y = batı, +X güney. Onarılmış plan van Millingen Fig. 37-40 (26.6 px/m), kesitler (13.4 px/m).
hal='1453': ambulatoryumlu, Bizans kasnaklı, üç kubbecikli dış narteks; hal='1890': yanlarda Osmanlı yarım kubbeleri, büyük pencereli kasnak, güney revağı, minare."""
from _kilise import *
@uzakla
def kur(m, hal='1453'):
    kapsa(m, duvar=('almasik-43', dict(sira=((3, 'tugla', .085), (3, 'tas', .19)), tas='#BDB2A0', seed=161, yama=.07)), kas=('almasik-31', dict(seed=163, tas='#C2B7A3')), uclu='p-uclu', uclues='p-uclu-es', sus='sus-dama'); seyrelt(m, 40., 6, 11); esk = hal == '1453'; ks = ('kemer', .28, .02)
    W = lambda u, v, w=1.0, h=2.2, d=.28, **k: P(u, v, w, h, d, kemer=k.pop('kemer', ks), **k) if esk else Op(u, v + .1, w, h * .75, 'dik', derin=.2, dolgu='p-osmanli', cerceve=('mermer', .12, .04)); N = lambda u, v, w, h, d=.28, **k: nis(u, v, w, h, d, 0, k.pop('mat', 'duvar'), kemer=k.pop('kemer', ks), **k)
    X, y0, y1, YK = 8.3, -6.1, 9.7, 2.7; Z = 5.9; c = 4.6; ZC = 9.5
    with m.part('ambulatoryum'):
        for s in (1, -1):
            p, q = ((X, y0), (X, y1)) if s > 0 else ((-X, y1), (-X, y0)); L = y1 - y0; o = []
            for i in range(5): u = L * (i + .5) / 5; o += gozlu(m, p, q, 0, u, 0, 2.35, 4.7, [W(u, 1.5, 1.0, 2.2)] if i != (1 if s > 0 else 3) else [kapi_m(u, 0, 1.4, 2.6, .25)], .32, 1, ke=.14)
            m.duvar(p, q, 0, Z, 'duvar', o); kirpi(m, [p, q], Z - .42, 'kemer', False)
        m.duvar((X, y1), (-X, y1), 0, Z, 'duvar', [N(.9, 1.2, .8, 2.4), N(15.7, 1.2, .8, 2.4)]); kirma_etek(m, (-X, y0, X, y1), (-c, YK - c, c, YK + c), Z, 7.3, tas=.3)
    with m.part('merkez'):
        for k, r in enumerate((0, 90, 180, 270)):
            with m.at(0, YK, 0, r):
                p, q = (-c, -c), (c, -c); o = [*gozlu(m, p, q, 6.6, c, .35, 5.2, 3.1, [Op(c, .75, 2.6, 2.3, 'kemer', derin=.25, dolgu='uclues', kemer=None)] if esk and k != 2 else [], .3, 1, ke=.22, kemer=('kemer', .45, .05))] if k != 2 else []
                hacli_cephe(m, p, q, 6.6, ZC, [(c, 6.4, 9.1, 1.4)], 'duvar', o, n=10, sil=False, kemer=False); dalga_sacak(m, p, q, [(c, 6.4, 9.1, 1.4)], ZC, n=10)
        hac_dami(m, -c, YK - c, c, YK + c, 0, YK, 6.4, 6.4, ZC, 9.1, 1.4, 1.4, .5, n=10, tas=.25); m.box(-3.75, YK - 3.75, 9.2, 3.75, YK + 3.75, 10.6, 'duvar', mat_ust='kursun')
        m.duvar((3.4, YK + c - .1), (3.4, y1), 5.5, 8.4, 'duvar', [W(1.1, .9, .8, 1.5)] if m.lod == 0 else []); m.duvar((-3.4, y1), (-3.4, YK + c - .1), 5.5, 8.4, 'duvar', [W(1.3, .9, .8, 1.5)] if m.lod == 0 else []); m.duvar((3.4, y1), (-3.4, y1), 5.5, 8.4, 'duvar', tepe=yay(3.4, 6.8, 8.4, 1.0, {0: 8, 1: 4, 2: 2}[m.lod])); tonoz_dam(m, 0, 6.8, 8.4, 1.0, YK + c - .2, y1 + .25, 'kursun', 8, uclar=(False, True))
    with m.part('kubbe'), m.at(0, YK):
        if esk: kasnak(m, 3.55, 12, 10.5, 2.4, 15.2, 'kas', pen=(.85, 1.7, .3), dalga=.3, sut=.15, kad=1, nk=(.12, .12), hac_h=0, halka_=7); tepe_isareti(m, 0, 0, 15.15, 1.1, hal)
        else: m.box(-3.75, -3.75, 10.4, 3.75, 3.75, 10.9, 'duvar', mat_ust='kursun'); kasnak(m, 3.6, 8, 10.8, 1.9, 15.2, 'siva-duz' if 'siva-duz' in D.K else 'duvar', pen=(1.0, 1.4, .2), dalga=0, kad=0, hac_h=0, halka_=6); tepe_isareti(m, 0, 0, 15.15, 1.1, hal)
    if not esk:
        with m.part('osmanli-yarim-kubbe'):
            for s in (0, 180):
                with m.at(0, YK, 0, -90 + s), m.at(0, c): apsis(m, 3.4, 5, 5.6, 7.6, 'duvar', lambda i, L: [W(L / 2, .4, .8, 1.3)] if i in (1, 2, 3) else [], 9.2)
    with m.part('apsisler'):
        with m.at(0, y1 - .1): apsis(m, 2.85, 5, 0, 7.4, 'duvar', lambda i, L: [N(L / 2, .35, 1.2, 1.5, .22), Op(L / 2, 2.4, 1.35, 2.7, 'kemer', derin=.28, dolgu='uclues', kemer=K1) if i in (1, 2, 3) and esk else N(L / 2, 2.4, 1.2, 2.7), N(L / 2, 5.6, 1.2, 1.35, .22, mat='sus')], 8.7)
        for x in (-6.15, 6.15):
            with m.at(x, y1): apsis(m, 1.3, 3, 0, 5.6, 'duvar', lambda i, L: [W(L / 2, 1.5, .8, 2.1) if i == 1 else N(L / 2, 1.5, .85, 2.1, .22), N(L / 2, 4.1, .9, 1.1, .2, mat='sus')], 6.6)
    with m.part('dis-narteks'):
        a = -12.4; ZN = 5.5; p, q = (-X, a), (X, a); o = gozlu(m, p, q, 0, X, 0, 3.0, 4.75, [kapi_m(X, 0, 1.7, 2.9, .3), P(X, 3.25, 1.9, 1.1, .2, kemer=None)], .35, 1, ke=.16)
        for s in (-1, 1): o += gozlu(m, p, q, 0, X + s * 5.9, 0, 2.7, 4.5, [kapi_m(X + s * 5.9, 0, 1.4, 2.5, .25), P(X + s * 5.9, 2.9, 1.5, .95, .2, kemer=None)], .32, 1, ke=.14) + gozlu(m, p, q, 0, X + s * 3.0, .5, 1.5, 3.7, [W(X + s * 3.0, 1.2, .85, 2.0)], .25)
        m.duvar(p, q, 0, ZN, 'duvar', o); kirpi(m, [p, q], ZN - .42, 'kemer', False)
        for (p, q), t in ((((X, a), (X, y0)), [(6.3, 6.2), (0, ZN)]), (((-X, y0), (-X, a)), [(6.3, ZN), (0, 6.2)])): m.duvar(p, q, 0, ZN, 'duvar', gozlu(m, p, q, 0, 3.15, 0, 2.6, 4.4, [W(3.15, 1.4, 1.1, 2.3)], .3), tepe=t)
        dik_dam(m, -X, a, X, y0, ZN, 6.3); m.duvar((-X, y0), (X, y0), 5.0, 6.4, 'duvar')
        for x in (-2.0, 2.0, -4.35, 4.35) if m.lod == 0 else (): m.sutun(x, a - .28, 0, 3.4, .42, 'bizans', 'mermer', n=10); m.box(x - .3, a - .5, 3.4, x + .3, a, 3.75, 'mermer', alt=True)
        for x in (-5.9, 0, 5.9):
            with m.at(x, (a + y0) / 2 - .1): r = 1.65 if x else 1.8; m.box(-r - .1, -r - .1, 5.4, r + .1, r + .1, 6.5, 'kas', mat_ust='kursun'); kasnak(m, r, 8, 6.45, 1.0 if esk else .4, 8.6 if x else 9.0, 'kas', pen=(.6, .75, .12) if esk else None, dalga=.16 if esk else 0, kad=0, hac_h=.6 if esk else 0, halka_=4)
    if not esk:
        minare_ekle(m, -3.0, -14.0, 0, 26, 1.2)
        with m.part('guney-revak'):
            n = 6; e = 24.5 / n; x = X + 4.4
            for i in range(n + 1): m.sutun(x, -12.6 + e * i, 0, 4.2, .42, 'mukarnas', 'mermer', n=8) if m.lod < 2 else None
            m.kemer_dizisi((x, -12.8), (x, 12.1), 4.2, 6.35, 'duvar', n, 2 * 1.6, 1.62, .45); m.duvar((X, -12.8), (x, -12.8), 4.2, 6.35, 'duvar', [Op(2.2, 0, 3.2, 1.62, 'kemer', dolgu=None)], kalin=.45, arka=True); m.duvar((x, 12.1), (X, 12.1), 4.2, 6.35, 'duvar', [Op(2.2, 0, 3.2, 1.62, 'kemer', dolgu=None)], kalin=.45, arka=True)
            m.poly([(X - .3, -13., 6.75), (x + .3, -13., 6.35), (x + .3, 12.3, 6.35), (X - .3, 12.3, 6.75)], 'kursun')
            for i in range(n):
                with m.at((X + x) / 2, -12.8 + e * (i + .5)): m.kubbe(1.6, 6.45, 'kursun', 1.2, {0: 12, 1: 8, 2: 5}[m.lod], {0: 3, 1: 2, 2: 1}[m.lod])
