"""Lips Manastırı (Fenari İsa). Cephe -Y = batı, +X güney. Plan van Millingen Fig. 44 (17.8 px/m), kesit Fig. 45-46 ve Gurlitt 9.
Kuzey kilisesi (907, dört çatı şapeli) x<-3.8; güney kilisesi (~1290) x -3.8..9.6; güney galerisi x 9.6..14.5; ortak dış narteks y<-7.6.
hal='1453': Bizans kasnakları, haç; hal='1890': çatı şapelleri çatı altında, 8 pencereli Osmanlı kubbeleri, minare."""
from _kilise import *
@uzakla
def kur(m, hal='1453'):
    kapsa(m, duvar=('almasik-43', dict(sira=((4, 'tugla', .085), (3, 'tas', .17)), tas='#C3B7A1', seed=131, yama=.05)), ku=('almasik-55', dict(sira=((3, 'tugla', .09), (5, 'tas', .21)), tas='#BDB19B', seed=133, yama=.07)), sus='sus-zikzak', petek='sus-petek', dama='sus-dama', uclu='p-uclu', uclues='p-uclu-es'); seyrelt(m, 45., 5, 8); esk = hal == '1453'; ks = K1[:2] + (.012,)
    W = lambda u, v, w=1.0, h=2.2, d=.28, **k: P(u, v, w, h, d, kemer=k.pop('kemer', ks), **k); N = lambda u, v, w, h, d=.25, mat='duvar', **k: nis(u, v, w, h, d, 0, mat, kemer=k.pop('kemer', ks), **k); U3 = lambda u, v, w, h, q='uclues', **k: Op(u, v, w, h, 'kemer', derin=.25, dolgu=q, kemer=K1, **k)
    SL = [(0, 0), (.13, .06), (.13, .2), (0, .24)]; E = 11.4
    with m.part('dis-narteks-galeri'):                                       # batı narteksi + güney galerisi: iki kat düzenli kemer dizisi
        a, b, Z = -13.0, -7.6, 8.0; X = 14.5
        def dizi(p, q, n, kapi):
            L = hypot(q[0] - p[0], q[1] - p[1]); e = L / n; o = []
            for i in range(n): u = e * (i + .5); o += gozlu(m, p, q, 0, u, 4.6, e - 1.15, 2.75, [Op(u, 4.75, e - 2.1, 2.2, 'kemer', derin=.25, dolgu='pen', kemer=ks)], .22, kemer=ks) + gozlu(m, p, q, 0, u, 0, e - 1.15, 3.95, [kapi_m(u, 0, 1.6, 3.0, .25)] if i in kapi else [W(u, 1.2, 1.0, 1.9)] if i % 2 else [], .3, kemer=ks, n=8)
            m.duvar(p, q, 0, Z, 'duvar', o); m.silme([p, q], 4.2, SL, 'mermer', kapali=False, lodmax=0); kirpi(m, [p, q], Z - .42, 'kemer', False)
        dizi((-X, a), (X, a), 7, (1, 4)); dizi((X, a), (X, E), 6, (3,)); m.duvar((-X, b), (-X, a), 0, Z, 'duvar', [W(2.7, 1.6), W(2.7, 5.0, 1.2, 2.2)]); m.duvar((X, E), (9.6, E), 0, Z, 'duvar', [W(2.4, 1.5, 1.2, 2.6), W(2.4, 5.0, 1.2, 2.0)]); kirpi(m, [(X, E), (9.6, E)], Z - .42, 'kemer', False)
        q = lambda *P_: m.poly(P_, 'kursun'); t = .35; ZI = 9.3; q((-X - t, a - t, Z), (X + t, a - t, Z), (9.6, b, ZI), (-X - t, b, ZI)); q((X + t, a - t, Z), (X + t, E + t, Z), (9.6, E + t, ZI), (9.6, b, ZI))
        if m.lod < 2: q((-X - t, a - t, Z - .15), (X + t, a - t, Z - .15), (X + t, a - t, Z), (-X - t, a - t, Z)); q((X + t, a - t, Z - .15), (X + t, E + t, Z - .15), (X + t, E + t, Z), (X + t, a - t, Z)); q((X + t, E + t, Z - .15), (9.6, E + t, ZI - .15), (9.6, E + t, ZI), (X + t, E + t, Z)); m.fill([(-X, b, Z - .1), (-X, a, Z - .1), (-X, a, Z), (-X, b, ZI)], 'duvar')
        m.duvar((9.6, b), (-X, b), Z, ZI, 'duvar'); m.fill([(X, E, Z - .1), (9.6, E, Z - .1), (9.6, E, ZI), (X, E, Z)][::1], 'duvar')
    with m.part('guney-kilise'):
        x0, x1, y0, xc, yc = -3.8, 9.6, b, 2.87, 4.2; ZB = 9.6
        m.duvar((x1, y0), (x1, E), 8, ZB, 'duvar'); m.duvar((x1, E), (x0, E), 0, ZB, 'duvar'); m.duvar((x0, E), (x0, y0), 8.5, ZB, 'duvar'); m.duvar((x0, y0), (x1, y0), 8.5, ZB, 'duvar'); c = 4.1
        kirma_etek(m, (x0, y0, x1, E), (xc - c, yc - c, xc + c, yc + c), ZB, 10.7, tas=.15)
        for p, r in (((xc - c, yc - c), (xc + c, yc - c)), ((xc + c, yc - c), (xc + c, yc + c)), ((xc + c, yc + c), (xc - c, yc + c)), ((xc - c, yc + c), (xc - c, yc - c))): hacli_cephe(m, p, r, 10.4, 11.4, [(c, 5.6, 11.1, 1.2)], 'duvar', [Op(c, .75, 1.7, .95, 'basik', derin=.2, dolgu='pen', kemer=ks)] if esk else [], n=8, sil=False, kemer=False)
        hac_dami(m, xc - c, yc - c, xc + c, yc + c, xc, yc, 5.6, 5.6, 11.4, 11.1, 1.2, 1.2, .5, n=8, tas=.25); m.box(xc - 3.45, yc - 3.45, 11.2, xc + 3.45, yc + 3.45, 12.4, 'duvar', mat_ust='kursun')
        with m.at(4.9, -4.5): m.box(-2.3, -2.2, 9.5, 2.3, 2.2, 10.5, 'duvar', mat_ust='kursun'); dalgali_kubbe(m, 1.9, 8, 10.5, 11.8, halka=4, tas=.1)
        with m.part('kubbe-guney'), m.at(xc, yc): kasnak(m, 3.3, 12 if esk else 16, 12.3, 2.15, 17.0, 'duvar', pen=(.85, 1.45, .3) if esk else (.9, 1.3, .4), dalga=.26 if esk else 0, sut=.14 if esk else 0, kad=1 if esk else 0, nk=(.12, .12), hac_h=0, halka_=6, atla=1 if esk else 2); tepe_isareti(m, 0, 0, 16.95, 1.2, hal)
        with m.at(xc - .25, 10.5):                                           # yedi yüzlü ana apsis: üçlü pencere, niş kuşağı, süs tuğlası
            R = 3.15; apsis(m, R, 7, 0, 10.4, 'duvar', lambda i, L: [N(L / 2, .25, 1.0, 1.2, .2), *([Op(L / 2, 2.0, 1.15, 3.6, 'kemer', derin=.3, dolgu='pen', kemer=K1)] if i in (2, 3, 4) else [N(L / 2, 2.0, 1.0, 3.6, .25)]), N(L / 2, 6.5, 1.05, 2.5, .28, 'petek' if i in (1, 3, 5) else 'dama', kemer=K1)], 11.7)
            r = R / cos(pi / 14); xy = [(r * cos(pi * i / 7), max(0, r * sin(pi * i / 7))) for i in range(8)]; m.silme(xy, 1.62, SL, 'mermer', kapali=False, lodmax=0); m.silme(xy, 6.1, SL, 'kemer', kapali=False, lodmax=0)
            if m.lod == 0:
                for i in range(7): L = 2 * R * math.tan(pi / 14); bant(m, xy[i], xy[i + 1], .03, L - .03, 9.25, 9.62, 'sus')
                for i in range(1, 7): t_ = 180 * i / 7; yarim_sutun(m, r * cos(radians(t_)), r * sin(radians(t_)), 1.86, 6.0, .1, t_, 'mermer', n=4)
        for xx, r_ in ((7.15, 1.6), (-2.2, 1.45)):
            with m.at(xx, E): apsis(m, r_, 5 if xx > 0 else 3, 0, 6.9, 'duvar', lambda i, L: [N(L / 2, .25, L * .7, 1.1, .2), (Op(L / 2, 2.0, min(1.1, L * .75), 2.4, 'kemer', derin=.25, dolgu='uclues', kemer=ks) if i == (2 if xx > 0 else 1) else N(L / 2, 2.0, L * .7, 2.4, .22)), N(L / 2, 5.0, L * .7, 1.4, .22, 'dama', )], 7.9)
    with m.part('kuzey-kilise'):
        x0, x1, y0, xc, yc = -14.5, -3.8, b, -8.95, 2.13; ZB, ZU = 9.0, 8.8
        U = lambda y: E - y; p, q = (x0, E), (x0, y0); c = U(yc); o = [*gozlu(m, p, q, 0, c, .2, 3.9, 9.6, [Op(c, .4, 3.1, 3.9, 'kemer', derin=.3, dolgu='uclu', kemer=K1), Op(c, 5.6, 2.8, 3.1, 'kemer', derin=.25, dolgu='uclu', kemer=K1)], .35, 1, 'ku')]
        for y in (8.6, 5.6, -1.6, -5.2): o += [W(U(y), 1.3, .85, 2.4) if y in (8.6, -5.2) else N(U(y), 1.3, 1.1, 2.6, .25, 'ku'), W(U(y), 5.6, .85, 2.2) if y in (8.6, -5.2) else N(U(y), 5.6, 1.1, 2.2, .25, 'ku')]
        kk = [(c, 4.8, ZU, 1.9)]; hacli_cephe(m, p, q, 0, ZB, kk, 'ku', o, sil=False, kemer=False, n=10); dalga_sacak(m, p, q, kk, ZB, n=10); m.silme([p, q], 4.75, SL, 'mermer', kapali=False, lodmax=0)
        W_ = -xc + x1; ke = [(x1 - xc, 4.6, ZU, 1.9)]; hacli_cephe(m, (x1, E), (x0, E), 0, ZB, ke, 'ku', sil=False, kemer=False); dalga_sacak(m, (x1, E), (x0, E), ke, ZB, n=8)
        hacli_cephe(m, (x1, y0), (x1, E), 8.5, ZB, [(yc - y0, 4.8, ZU, 1.9)], 'ku', sil=False, kemer=False); hacli_cephe(m, (x0, y0), (x1, y0), 8.0, ZB, [(xc - x0, 4.6, ZU, 1.9)], 'ku', sil=False, kemer=False)
        hac_dami(m, x0, y0, x1, E, xc, yc, 4.6, 4.8, ZB, ZU, 1.9, 1.9, .5, n=9, tas=.25); m.box(xc - 2.75, yc - 2.75, 9, xc + 2.75, yc + 2.75, 11.3, 'ku', mat_ust='kursun')
        with m.part('kubbe-kuzey'), m.at(xc, yc): kasnak(m, 2.55, 8, 11.2, 2.3, 15.9, 'ku' if esk else 'duvar', pen=(1.0, 1.6, .3), dalga=.3 if esk else 0, sut=.16 if esk else 0, kad=1, nk=(.13, .12), hac_h=0, halka_=6); tepe_isareti(m, 0, 0, 15.85, 1.0, hal)
        with m.part('cati-sapelleri'):                                       # dört köşe çatı şapeli (Orta Bizans'ta eşsiz)
            for x in (x0 + 1.9, x1 - 1.9):
                for y in (E - 2.1, -5.0):
                    with m.at(x, y):
                        if esk: m.box(-1.55, -1.55, 8.6, 1.55, 1.55, 10.3, 'ku', mat_ust='kursun'); kasnak(m, 1.2, 8, 10.2, 1.15, 12.6, 'ku', pen=(.5, .85, .15), dalga=.14, kad=0, atla=2, hac_h=.6, halka_=4)
                        else: m.box(-1.55, -1.55, 8.6, 1.55, 1.55, 10.1, 'ku', mat_ust='kursun')
        for xx, r_, n_, z1, zt in ((xc, 2.3, 3, 8.9, 10.2), (-12.75, 1.25, 3, 7.0, 7.9), (-5.45, 1.2, 3, 7.0, 7.9)):
            with m.at(xx, E): apsis(m, r_, n_, 0, z1, 'ku', lambda i, L: [(U3(L / 2, 1.8, 1.8, 3.4) if n_ and r_ > 2 else W(L / 2, 1.8, .65, 2.4)) if i == 1 else N(L / 2, 1.8, min(1.3, L * .6), 3.0 if r_ > 2 else 2.4, .25, 'ku'), *([W(L / 2, 6.1, .9, 1.9) if r_ > 2 else N(L / 2, 5.0, .65, 1.4, .2, 'ku')])], zt)
    if not esk: minare_ekle(m, 15.6, -13.2, 0, 27, 1.25)
