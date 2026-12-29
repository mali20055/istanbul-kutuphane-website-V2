"""Pammakaristos (Fethiye). Cephe -Y = batı, +X güney (parekklesion). Plan van Millingen Fig. 50, kesit Fig. 51 ve 53, güney görünüşü Fig. 52.
hal='1453': doğuda üç Bizans apsisi, beş kubbe; hal='1890': beş yüzlü Osmanlı doğu odası + kubbesi, petek camlı kemerli pencereler, alem (minare 4-dersaadet-1890/pammakaristos/build.py'de)."""
from _kilise import *
@uzakla
def kur(m, hal='1453'):
    kapsa(m, duvar=('almasik-31', dict(seed=65, yama=.04, tas='#C6B9A1')), gom=('tugla-gomme', dict(seed=67, yama=.06)), tas='kesme-yasli', uclu='p-uclu', uclues='p-uclu-es', sus='sus-zikzak', petek='sus-petek', oda='kesme-yasli'); tasarruf(m, 40., 5); esk = hal == '1453'
    W = (lambda u, v, w=.9, h=1.8, d=.25, **k: P(u, v, w, h, d, **k)) if esk else (lambda u, v, w=.9, h=1.8, d=.25, **k: P(u, v, w, h, d, **k))
    N = lambda u, v, w, h, d=.25, mat='duvar', **k: Op(u, v, w, h, 'kemer', derin=d, dolgu=mat, **k)
    U3 = lambda u, v, w, h, k=0, q='uclu', **z: Op(u, v, w, h, 'kemer', derin=.25, dolgu=q, kemer=K1, kademe=k, kademe_en=.18, kademe_derin=.15, uzakta=False, **z)
    with m.at(-1.0, 4.8):
        with m.part('ambulatoryum'):                                       # alçak dış halka: kuzey geçit, iç narteks, yan koridorlar
            x0, x1, y0, y1 = -11.2, 6.8, -14.4, 8.5; Z = 5.7; L = y1 - y0; e = L / 6; p, q = (x0, y1), (x0, y0); o = []
            for i in range(6): o += gozlu(m, p, q, 0, e * (i + .5), .6, 2.7, 4.5, [W(e * (i + .5), 2.2, .95, 1.9)], .28)
            m.duvar(p, q, 0, Z, 'gom', o); m.duvar((x1, y1), (x0, y1), 0, Z, 'gom'); m.duvar((x1, 6.0), (x1, y1), 0, Z, 'gom')
            kirma_etek(m, (x0, y0, x1, y1), (-3.9, -3.9, 3.9, 8.45), Z, 7.2); kirpi(m, [p, q], Z - .42, 'kemer', False)
        with m.part('ana-blok'):
            b = 3.85; T = [(b, 5.6, 9.2, 1.4)]
            for p, q, t in (((-b, -b), (b, -b), 1), ((b, -b), (b, 8.45), 2), ((b, 8.45), (-b, 8.45), 0), ((-b, 8.45), (-b, -b), 3)):
                kk = [(b, 5.4, 8.7, 1.5)] if t in (0, 1) else [(b if t == 2 else 12.3 - b, 5.4, 8.7, 1.5), (10.0 if t == 2 else 2.3, 3.6, 8.7, 1.1)]; u = kk[0][0]
                hacli_cephe(m, p, q, 6.0, 9.2, kk, 'gom', [U3(u, 1.55, 3.2, 2.1)] if t != 0 or not esk else [], n=8, kemer=False, serit=.3)
            hac_dami(m, -b, -b, b, b, 0, 0, 5.4, 5.4, 9.2, 8.7, 1.5, 1.5, .5, kollar='SDKB', n=8); m.poly([(-b - .25, b, 9.25), (b + .25, b, 9.25), (b + .25, 8.75, 9.25), (-b - .25, 8.75, 9.25)], 'kursun')
            tonoz_dam(m, 0, 5.4, 8.7, 1.5, 3, 8.75, 'kursun', 8, uclar=(False, True))
            for s in (90, -90):
                with m.at(0, 6.15 if s == 90 else 6.15, 0, s): tonoz_dam(m, 0, 3.6, 8.7, 1.1, -b - .3, 0, 'kursun', 6)
            m.box(-3.75, -3.75, 9.0, 3.75, 3.75, 10.15, 'gom', mat_ust='kursun')
        with m.part('kubbe'): kasnak(m, 3.7, 12, 10.1, 2.35, 15.2, 'gom', pen=(.95, 1.85, .3), dalga=.3, sut=.16, kad=1, nk=(.13, .12), hac_h=0, halka_=6); tepe_isareti(m, 0, 0, 15.15, 1.2, hal)
        with m.part('kuzey-sapel'), m.at(-9.4, 6.4): m.box(-1.8, -1.8, 5.6, 1.8, 2.1, 6.6, 'gom', mat_ust='kursun'); kasnak(m, 1.45, 8, 6.5, 1.35, 9.0, 'gom', pen=(.5, 1.0, .22), dalga=.16, kad=0, hac_h=0, halka_=4, dolu=range(0, 8, 2)); tepe_isareti(m, 0, 0, 8.95, .7, hal)
        if esk:
            with m.part('apsisler'):                                       # 1591'de kaldırılan üç Bizans apsisi (biçim D)
                with m.at(0, 8.45): apsis(m, 2.8, 5, 0, 7.6, 'gom', lambda i, L: [P(L / 2, 2.4, 1.0, 2.7, .25, 1, .11, kemer=None) if i in (1, 2, 3) else N(L / 2, 2.4, 1.1, 2.7, .3, 'gom'), N(L / 2, 5.9, 1.0, 1.1, .22, 'gom')], 9.0)
                for x in (-5.4, 5.3):
                    with m.at(x, 8.5): apsis(m, 1.45, 3, 0, 4.9, 'gom', lambda i, L: [P(L / 2, 1.7, .8, 2.0, .25, 0, kemer=None) if i == 1 else N(L / 2, 1.7, .9, 2.0, .25, 'gom')], 5.7)
        else:
            with m.part('osmanli-dogu-odasi'):
                xy = [(6.8, 8.5), (6.8, 9.3), (.9, 14.9), (-5.2, 9.3), (-5.2, 8.5)]; Z = 9.0          # 1591: köşesi doğuya bakan oda; altta demirli dikdörtgen, üstte kemerli ve yuvarlak pencereler
                demirli = lambda u: Op(u, 1.0, 1.25, 2.1, 'dik', derin=.28, dolgu='p-demir', cerceve=('mermer', .2, .06))
                for i, (p, q) in enumerate(zip(xy, xy[1:])):
                    L = hypot(q[0] - p[0], q[1] - p[1]); buyuk = i in (1, 2)
                    m.duvar(p, q, 0, Z, 'oda', [demirli(L * .25), demirli(L * .74), P(L * .25, 5.3, .95, 1.75, .3, kemer=None, dolgu='p-osmanli'), P(L * .74, 5.3, .95, 1.75, .3, kemer=None, dolgu='p-osmanli'), Op(L * .5, 6.05, .95, .95, 'yuvarlak', derin=.25, dolgu='p-osmanli', uzakta=False)] if buyuk else [])
                m.silme(xy, Z - .3, [(0, 0), (.12, .1), (.12, .18), (.3, .28), (.3, .4)], 'oda', kapali=False, lodmax=0); g = lambda k: [(.8 + (x - .8) * k, 8.5 + (y - 8.5) * k) for x, y in xy]
                m.fill([(*c, Z + .1) for c in g(1.05 if m.lod < 2 else 1.)], 'kursun')
                with m.at(.8, 9.75): m.lod < 2 and m.torna([(3.5, Z), (3.5, Z + .55)], 20 if m.lod == 0 else 10, 'kursun'); m.kubbe(3.62, Z + .5, 'kursun', 2.5, 20 if m.lod == 0 else 24, 4) if m.lod < 2 else m.torna([(3.62, Z + .1), (2.5, Z + 1.9), (0, Z + 2.8)], 8, 'kursun', en_az=8)
        with m.part('dis-narteks'):
            a, b, c, d = -12.0, 11.5, -18.4, -14.4; Z = 5.6; p, q = (a, c), (b, c); o = []
            for x, w in ((-9.6, 3.2), (-5.6, 3.2), (4.0, 3.2), (8.3, 3.2)): u = x - a; o += gozlu(m, p, q, 0, u, 0, w, 4.6, [W(u, 1.7, 1.0, 2.1)], .3, 1)
            m.duvar(p, q, 0, Z, 'duvar', o); dik_dam(m, a, c, b, d + .1, Z, 5.95); kirpi(m, [p, q], Z - .42, 'kemer', False); m.duvar((a, d), p, 0, Z, 'duvar', gozlu(m, (a, d), p, 0, 2, 0, 2.7, 4.4, [W(2, 1.7, .9, 1.9)], .3, 1), tepe=[(4, Z), (0, 5.93)]); m.duvar((x0, d), (a, d), 0, 6, 'duvar') if m.lod < 2 else None
            xa, xb, ya = -2.9, 1.9, -19.2; m.duvar((xa, ya), (xb, ya), 0, 6.1, 'duvar', gozlu(m, (xa, ya), (xb, ya), 0, 2.4, 0, 3.4, 5.0, [kapi_m(2.4, 0, 1.7, 3.0, .2), P(2.4, 3.4, 1.7, 1.05, .2, kemer=None)], .35, 1)); m.duvar((xb, ya), (xb, -16.5), 0, 6.1, 'duvar', tepe=[(2.7, 6.45)]); m.duvar((xa, -16.5), (xa, ya), 0, 6.45, 'duvar', tepe=[(0, 6.45)][:0]); m.duvar((xb, -16.5), (xa, -16.5), 5, 6.45, 'duvar'); dik_dam(m, xa, ya, xb, -16.5, 6.12, 6.5); m.silme([(xa, ya), (xb, ya)], 5.75, [(0, 0), (.1, .08), (.1, .16), (.2, .22), (.2, .32)], 'kemer', kapali=False, lodmax=0)
            for x in (-11.7, -7.6, -3.5, 2.4, 6.15, 10.4): yarim_sutun(m, x, c, 0, 3.5, .2, -90)
            c0, c1 = -18.4, -5.8; p, q = (b, c0), (b, c1); L = c1 - c0; o = []; e = L / 3    # güneye dönen iki bölme (üç göz)
            for i in range(3): u = e * (i + .5); o += gozlu(m, p, q, 0, u, 0, 3.3, 4.7, [W(u, 1.7, 1.0, 2.1)] if i else [kapi_m(u, 0, 1.4, 2.6, .2)], .3, 1)
            m.duvar(p, q, 0, Z, 'duvar', o); m.poly([(6.4, -14.3, 5.95), (b + .3, -14.3, Z), (b + .3, c1, Z), (6.4, c1, 5.95)], 'kursun'); m.poly([(b + .3, -14.3, Z - .14), (b + .3, c1, Z - .14), (b + .3, c1, Z), (b + .3, -14.3, Z)], 'kursun') if m.lod < 2 else None; kirpi(m, [p, q], Z - .42, 'kemer', False)
            for i in range(4): yarim_sutun(m, b, c0 + .3 + (L - .6) * i / 3, 0, 3.5, .2, 0)
        with m.part('parekklesion'):
            a, b, c, d = 6.8, 14.1, -5.8, 6.0; Z = 8.0; dk = 'duvar' if esk else 'gom'; p, q = (b, c), (b, d); K = [(2.9, 3.4, 7.9, .85), (8.4, 3.4, 7.9, .85)]
            o = [N(.75, .7, .9, 2.4), *gozlu(m, p, q, 0, 2.9, 0, 2.2, 3.2, [W(2.9, .9, .9, 1.7)], .28), N(4.75, .7, .85, 2.4), N(6.1, .7, .9, 2.4), *gozlu(m, p, q, 0, 8.4, 0, 2.2, 3.2, [W(8.4, .9, .9, 1.7)], .28), N(10.05, .7, .85, 2.4), N(11.2, .7, .75, 2.4)]
            o += [N(.85, 3.85, .9, 1.7), *gozlu(m, p, q, 0, 2.9, 3.75, 2.7, 2.15, [U3(2.9, 3.95, 1.7, 1.6, 0, 'uclu')], .28), P(5.0, 3.85, .8, 1.7, .25), P(6.2, 3.85, .8, 1.7, .25), *gozlu(m, p, q, 0, 8.4, 3.75, 2.7, 2.15, [U3(8.4, 3.95, 1.7, 1.6, 0, 'uclu')], .28), P(11.0, 3.85, .8, 1.7, .25)]
            o += [N(.8, 6.25, .7, 1.15, .22), *gozlu(m, p, q, 0, 2.9, 6.2, 2.2, 2.05, [W(2.9, 6.4, .95, 1.4)], .28), N(4.9, 6.25, .7, 1.15, .22), Op(6.2, 6.5, .75, .75, 'yuvarlak', derin=.2, dolgu='petek', uzakta=False), *gozlu(m, p, q, 0, 8.4, 6.2, 2.4, 2.05, [U3(8.4, 6.35, 1.6, 1.5, 0, 'uclues')], .28), Op(10.5, 6.5, .75, .75, 'yuvarlak', derin=.2, dolgu='petek', uzakta=False)]
            hacli_cephe(m, p, q, 0, Z, K, 'duvar', o, sil=False, kemer=False, n=8); dalga_sacak(m, p, q, K, Z, n=8)
            for z in (3.35, 5.95): m.silme([p, q], z, [(0, 0), (.13, .06), (.13, .2), (0, .24)], 'mermer', kapali=False, lodmax=0)
            bant(m, p, q, 0, 12 - .2, 3.62, 3.80, 'sus')
            for u in (1.45, 4.3, 5.4, 6.85, 9.75, 10.6): yarim_sutun(m, b, c + u, 0, 3.3, .13, 0, n=4); yarim_sutun(m, b, c + u, 3.85, 5.0, .12, 0, n=4)
            hacli_cephe(m, (a, c), (b, c), 5.2, Z, [(3.65, 4.0, 7.9, .85)], 'duvar', [U3(2.3, .75, 1.3, 1.5), U3(5.0, .75, 1.3, 1.5)], sil=False, kemer=False, n=8); dalga_sacak(m, (a, c), (b, c), [(3.65, 4.0, 7.9, .85)], Z, n=8)
            nd = [N(.75, .9, .75, 2.2), N(.75, 3.9, .75, 1.6), N(6.4, .9, .75, 2.2), N(6.4, 3.9, .75, 1.6)]
            if esk: hacli_cephe(m, (b, d), (a, d), 0, Z, [(3.4, 3.4, 7.9, .85)], 'duvar', [U3(3.4, 6.3, 1.9, 1.55, 0, 'uclues'), *nd], sil=False, kemer=False, n=8)
            else: m.duvar((b, d), (a, d), 0, 5.9, 'duvar', nd); hacli_cephe(m, (b, d), (a, d), 5.9, Z, [(3.4, 3.4, 7.9, .85)], 'gom', [Op(3.4, .55, 1.9, 1.35, 'kemer', derin=.2, dolgu='p-osmanli', kemer=K1)], sil=False, kemer=False, n=8)      # Sébah: apsis damının üstü badanalı
            dalga_sacak(m, (b, d), (a, d), [(3.4, 3.4, 7.9, .85)], Z, n=8)
            hacli_cephe(m, (a, d), (a, c), 5.0, Z, [(3.4, 3.4, 7.9, .85)], 'duvar', sil=False, kemer=False, n=8)
            m.duvar((11.4, c), (b, c), 0, 5.2, 'duvar', [N(1.35, .9, 1.4, 2.4)])
            hac_dami(m, a, c, b, d, 10.7, 2.6, 3.4, 3.4, Z + .02, 7.9, .85, .85, .45, n=8, tas=.25)
            for sg in (90, -90):
                with m.at(10.7, -2.9, 0, sg): tonoz_dam(m, 0, 3.4, 7.9, .85, -(3.7 if sg > 0 else 4.2), 0, 'kursun', 6)
            m.box(10.7 - 2.3, .3, 7.9, 10.7 + 2.3, 4.9, 8.75, 'duvar', mat_ust='kursun')
            with m.part('kubbe-parekklesion'), m.at(10.7, 2.6): kasnak(m, 2.25, 12, 8.7, 1.95, 13.0, dk, pen=(.6, 1.45, .25), dalga=.24, sut=.12, kad=0, hac_h=0, halka_=5); tepe_isareti(m, 0, 0, 12.95, .9, hal)
            with m.part('kubbe-galeri'):
                for x in (8.75, 12.35):
                    with m.at(x, -3.3): m.box(-1.6, -1.6, 7.8, 1.6, 1.6, 8.6, dk, mat_ust='kursun'); kasnak(m, 1.45, 8, 8.55, 1.35, 11.3, dk, pen=(.6, .98, .22), dalga=.22, sut=.1, kad=0, hac_h=0, halka_=4); tepe_isareti(m, 0, 0, 11.25, .7, hal)
            with m.at(10.7, d):                                             # yedi yüzlü nişli apsis, üç yüzde üçlü pencere
                apsis(m, 2.55, 7, 0, 5.6, 'duvar', lambda i, L: [N(L / 2, .5, .72, 1.7, .22), P(L / 2, 2.65, .74, 1.55, .25, 0, kemer=None) if i in (2, 3, 4) and esk else N(L / 2, 2.65, .72, 1.55, .22), N(L / 2, 4.45, .6, .7, .2)], 6.6 if esk else 6.5, egik=not esk)
                if m.lod == 0:
                    for i in range(1, 7): t = 180 - 180 * i / 7; r = 2.55 / cos(pi / 14); yarim_sutun(m, r * cos(radians(t)), r * sin(radians(t)), 0, 4.4, .09, t, n=4)
