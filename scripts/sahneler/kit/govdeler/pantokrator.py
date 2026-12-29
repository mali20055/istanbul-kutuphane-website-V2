"""Pantokrator (Zeyrek): güney kilise, orta şapel (heroon), kuzey kilise; beş kubbe. Cephe -Y = batı (dış narteks), +X güney.
Plan van Millingen Fig. 77'den okundu (x güneye, y doğuya); yükseklikler Fig. 80 ve Gurlitt 9c. hal='1890': petek camlı pencere, alem (minare 4-dersaadet-1890/pantokrator/build.py'de)."""
from _kilise import *
def topuz(m, z): m.torna([(.09, z - .1), (.24, z + .32), (.06, z + .62), (.17, z + .84), (0, z + 1.3)], 6, 'yaldiz')      # küçük kubbelerin sade alemi
@uzakla(n=6)
def kur(m, hal='1453'):
    kapsa(m, duvar='tugla-gomme', tugla=('tugla-gomme', dict(seed=57, yama=.03)), tas=('kesme-yasli', {}), uclu='p-uclu', ucludar='p-uclu-es'); esk = hal == '1453'; tasarruf(m, 30. if esk else 60., 5)
    W = (lambda u, v, w=1.1, h=2.3, d=.3, **k: P(u, v, w, h, d, **k)) if esk else (lambda u, v, w=1.1, h=2.3, d=.3, **k: P(u, v, w, h, d, **{'dolgu': 'p-osmanli', **k}))
    N = lambda u, v, w, h, d=.28, **k: Op(u, v, w, h, 'kemer', derin=d, dolgu='duvar', **k)
    U3 = lambda u, v, w, h, k=1, **q: Op(u, v, w, h, 'kemer', derin=.25, dolgu='uclu', kemer=K1, kademe=k, kademe_en=.28, kademe_derin=.18, uzakta=True, **q)
    def yuzlu(R, n, katlar, orta=(), orn=2.):                          # apsis yüzü: katlar [(v, h, 'n'|'p')]
        def f(i, L):
            w = min(L * .72, 1.6); o = []
            for v, h, t in katlar: o.append(P(L / 2, v, w * .82, h, .3, 1, .12, kemer=None) if t == 'p' and abs(i - n // 2) <= (n - 3) // 2 else N(L / 2, v, w, h, .36))
            return o
        return f
    # ------------------------------------------------ güney kilise
    with m.part('guney'):
        x0, x1, y0, y1 = .9, 20.1, -4.6, 15.2; cx, cy = 10.8, 3.6; zs, zu, wx, wy = 11.9, 11.6, 8.4, 8.4; f = 3.5
        hacli_cephe(m, (x1, y0), (x1, y1), 0, zs, [(cy - y0, wy, zu, f)], 'duvar', [U3(cy - y0, 9.0, 4.4, 5.2), *(W(cy - y0 + u, 5.2, 1.15, 2.6) for u in (-2.5, 0, 2.5)), *(N(u, v, 1.5, h) for u in (2.1, 15.4, 18.1) for v, h in ((1.4, 4.4), (7.0, 3.6)))])
        hacli_cephe(m, (x1, y1), (x0, y1), 0, zs, [(x1 - cx, wx, zu, f)], 'duvar', kemer=False); hacli_cephe(m, (x0, y0), (x1, y0), 11, zs, [(cx - x0, wx, zu, f)], 'duvar', kemer=False, sil=False); hacli_cephe(m, (x0, y1), (x0, y0), 9, zs, [], 'duvar', sil=False)
        hac_dami(m, x0, y0, x1, y1, cx, cy, wx, wy, zs, zu, f, f, 1.7, kollar='SDKB')
        m.box(cx - 5.0, cy - 5.0, 13.4, cx + 5.0, cy + 5.0, 15.0, 'duvar', mat_ust='kursun')
        with m.part('kubbe-guney'), m.at(cx, cy): kasnak(m, 4.85, 16, 14.9, 3.4, 21.4, pen=(1.0, 2.35, .55), sut=.14, kad=0, hac_h=0, halka_=6 if esk else 5); tepe_isareti(m, 0, 0, 21.35, 1.5, hal)
        with m.at(11.0, y1): apsis(m, 4.4, 7, 0, 12.6, 'duvar', yuzlu(4.4, 7, [(1.0, 3.0, 'n'), (4.6, 4.6, 'p'), (9.7, 2.1, 'n')]), 14.6)
        for x in (4.0, 17.9) if esk or m.lod < 2 else (17.9,):
            with m.at(x, y1): apsis(m, 1.95, 3, 0, 11.4, 'duvar', yuzlu(2, 3, [(1.0, 3.0, 'n'), (4.6, 3.8, 'p'), (9.0, 1.7, 'n')]), 12.6)
    # ------------------------------------------------ orta şapel
    with m.part('orta'):
        x0, x1, y0, y1 = -7.9, .9, -4.6, 13.0; cx = -3.3; zs = 11.9
        hacli_cephe(m, (x1, y1), (x0, y1), 0, zs, [((x1 - x0) / 2, 7.0, 11.7, 1.9)], 'duvar', kemer=False); L = x1 - x0
        hacli_cephe(m, (x0, y0), (x1, y0), 10, zs, [(cx - x0, 8.2, zs - .1, 2.1)], 'duvar', kemer=False, sil=False)
        tonoz_dam(m, cx, 8.2, zs, 2.1, y0 - .3, y1 + .3, 'kursun', 10, uclar=(True, True))
        for x, a, b in ((x0, zs, zs), (x1, zs, zs)): m.poly([(min(x, cx), y0, 11.9), (max(x, cx), y0, 11.9), (max(x, cx), y1, 11.9), (min(x, cx), y1, 11.9)], 'kursun')
        with m.part('kubbe-orta-bati'), m.at(cx, 1.2): kasnak(m, 4.15, 16 if esk or m.lod < 2 else 8, 13.0, 3.0, 18.7, pen=(.92, 2.1, .5), sut=.12, kad=0, hac_h=0, halka_=6 if esk else 5, dolu=(3, 11)); (tepe_isareti(m, 0, 0, 18.65, 1.2, hal) if esk else m.lod == 0 and topuz(m, 18.65))
        with m.part('kubbe-orta-dogu'), m.at(cx, 9.4, 0, 0, (1, .78, 1)): kasnak(m, 3.5, 12 if esk or m.lod < 2 else 8, 13.0, 2.6, 18.0, pen=(.92, 1.8, .45), sut=.12, kad=0, hac_h=0, halka_=5); (tepe_isareti(m, 0, 0, 17.95, 1.1, hal) if esk else m.lod == 0 and topuz(m, 17.95))
        with m.at(cx, y1): apsis(m, 3.75, 7, 0, 11.2, 'duvar', yuzlu(3.75, 7, [(1.0, 2.6, 'n'), (4.2, 3.9, 'p'), (8.7, 1.6, 'n')]), 12.9)
    # ------------------------------------------------ kuzey kilise
    with m.part('kuzey'):
        x0, x1, y0, y1 = -23.4, -7.9, -3.8, 15.0; cx, cy = -15.9, 4.1; zs, zu, w, f = 10.6, 10.4, 6.6, 2.7
        hacli_cephe(m, (x0, y1), (x0, y0), 0, zs, [(y1 - cy, w, zu, f)], 'duvar', [U3(y1 - cy, 7.6, 3.8, 4.7), kapi_m(y1 - cy, 0, 1.6, 2.9), *(W(y1 - cy + u, 4.0, 1.0, 2.2) for u in (-2.3, 0, 2.3)), *(N(u, v, 1.4, h) for u in (2.1, 5.3, 16.4) for v, h in ((1.2, 3.8), (6.2, 3.0)))])
        hacli_cephe(m, (x1, y1), (x0, y1), 0, zs, [(x1 - cx, w, zu, f)], 'duvar', kemer=False); hacli_cephe(m, (x0, y0), (x1, y0), 9.8, zs, [(cx - x0, w, zu, f)], 'duvar', kemer=False, sil=False); hac_dami(m, x0, y0, x1, y1, cx, cy, w, w, zs, zu, f, f, 1.4, kollar='SDKB')
        hacli_cephe(m, (x1, y0), (x1, y1), 9.5, zs, [(cy - y0, w, zu, f)], 'duvar', kemer=False, sil=False); m.box(cx - 3.7, cy - 3.7, 11.8, cx + 3.7, cy + 3.7, 13.1, 'duvar', mat_ust='kursun')
        with m.part('kubbe-kuzey'), m.at(cx, cy): kasnak(m, 3.55, 8, 13.0, 2.9, 18.6, pen=(1.15, 2.0, .45), sut=.14, kad=1, hac_h=0, halka_=6); (tepe_isareti(m, 0, 0, 18.55, 1.2, hal) if esk else m.lod == 0 and topuz(m, 18.55))
        with m.at(-15.5, y1): apsis(m, 3.3, 5, 0, 10.9, 'duvar', yuzlu(3.3, 5, [(2.4, 5.4, 'p'), (8.4, 1.7, 'n')]), 12.5)
        for x in (-20.8, -10.3) if esk or m.lod < 2 else ():
            with m.at(x, y1): apsis(m, 1.75, 3, 0, 9.6, 'duvar', yuzlu(2, 3, [(2.6, 4.2, 'p'), (7.4, 1.5, 'n')]), 10.7)
        a, b, c, d = -24.1, -3.4, -10.0, -3.8; e = (b - a) / 4             # narteks + galeri, dört göz
        hacli_cephe(m, (a, c), (b, c), 0, 9.6 + .6 * (m.lod == 2), [(e * (i + .5), e - .5, 9.5, 1.3) for i in range(4 if m.lod < 2 else 0)], 'duvar', [Op(e * (i + .5), 0, 3.4, 5.4, 'kemer', derin=.78, dolgu='duvar', kemer=K1, uzakta=False) for i in range(4)] + [W(e * (i + .5), 6.4, 1.2, 2.4) for i in range(4)], kemer=False)
        for i in range(4 if m.lod < 2 else 0):
            tonoz_dam(m, a + e * (i + .5), e - .5, 9.5, 1.3, c - .3, d + 1.2, 'kursun', 6)
            if m.lod < 2: m.duvar((a + e * (i + .5) - .8, c + .48), (a + e * (i + .5) + .8, c + .48), 0, 4.4, 'duvar', [kapi_m(.8, 0, 1.2, 2.5, .15) if i in (0, 2) else P(.8, 1.4, 1.0, 2.2, .15, kemer=None)])
        m.poly([(a - .3, c - .3, 9.62), (b, c - .3, 9.62), (b, d, 10.2), (a - .3, d, 10.2)] if m.lod < 2 else [(a, c, 10.2), (b, c, 10.2), (b, d, 10.5), (a, d, 10.5)], 'kursun'); m.duvar((a, d), (a, c), 0, 9.6, 'duvar', [W(3.1, 2.0, 1.1, 2.6), W(3.1, 6.2, 1.1, 2.3)], tepe=[(6.2, 9.6), (0, 10.15)]); m.duvar((x1, 12.9), (x1, y1), 0, 9.5, 'duvar'); m.duvar((.9, y1), (.9, 12.9), 0, 9, 'duvar'); m.duvar((a + 1, d), (a, d), 0, 10, 'duvar') if m.lod < 2 else None
    # ------------------------------------------------ güney kilisenin narteksleri
    with m.part('nartheks'):
        a, b, c, d = -3.4, 24.1, -11.6, -4.6; e = (b - a) / 5; Z = 10.9     # iç narteks + galeri: beş kemerli dalga alınlık
        hacli_cephe(m, (a, c), (b, c), 7, Z + (m.lod == 2), [(e * (i + .5), e - .35, Z - .1, 1.75) for i in range(5 if m.lod < 2 else 0)], 'duvar', [Op(e * (i + .5), 2.2, 3.2, 2.9, 'kemer', derin=.3, dolgu='ucludar', kemer=K1, uzakta=False) for i in range(5)], kemer=False)
        for i in range(5 if m.lod < 2 else 0): tonoz_dam(m, a + e * (i + .5), e - .35, Z - .1, 1.75, c - .3, d + 1.5, 'kursun', 8)
        m.poly([(a, c - .3, Z + .03), (b, c - .3, Z + .03), (b, d, 11.6), (a, d, 11.6)] if m.lod < 2 else [(a, c, Z + 1), (b, c, Z + 1), (b, d, 12.1), (a, d, 12.1)], 'kursun')
        m.duvar((b, c), (b, d), 0, Z, 'duvar', [W(3.5, 2.0, 1.2, 2.8), W(3.5, 7.0, 1.2, 2.6), N(1.2, 1.4, 1.2, 4.6), N(5.8, 1.4, 1.2, 4.6)], tepe=[(7.0, 11.5), (0, Z)]); m.duvar((b, d), (20.1, d), 0, 11.5, 'duvar', [N(2.0, 1.4, 1.6, 4.6)]); m.duvar((a, d), (a, c), 0, Z, 'duvar', [W(3.5, 6.6, 1.1, 2.3)] if m.lod < 2 else [], tepe=[(7, Z), (0, 11.5)])
        with m.part('kubbe-galeri'), m.at(10.8, -7.5): kasnak(m, 3.0, 12, 11.6, 3.0, 17.0, pen=(.85, 1.9, .55), sut=.12, kad=0, hac_h=0, halka_=5, dolu=(9, 10, 11)); (tepe_isareti(m, 0, 0, 16.95, 1.1, hal) if esk else m.lod == 0 and topuz(m, 16.95))
        a, b, c, d = -3.1, 23.4, -19.4, -11.6; e = (b - a) / 5; Z = 7.4      # dış narteks: beş büyük kemerli göz, aralarda ayak payandaları
        m.duvar((a, c), (b, c), 0, Z, 'duvar', [Op(e * (i + .5), 0, 3.9, 6.3, 'kemer', derin=1.02, dolgu='duvar', kemer=('kemer', .34, .05), uzakta=False) for i in range(5)])
        if m.lod < 3:
            y = c + (.66 if m.lod == 0 else -.06)
            for i in range(5):
                q = a + e * (i + .5); m.duvar((q - 1.75, y), (q + 1.75, y), 0, 3.9, 'duvar', [kapi_m(1.75, 0, 2.0, 3.3, .3)] if i == 2 else [P(1.75, 1.3, 1.5, 2.3, .25)]) if m.lod == 0 else m.poly([(q - (.9 if i == 2 else .7), y, 0 if i == 2 else 1.3), (q + (.9 if i == 2 else .7), y, 0 if i == 2 else 1.3), (q + (.9 if i == 2 else .7), y, 3.4), (q - (.9 if i == 2 else .7), y, 3.4)], 'k-ahsap' if i == 2 else 'pen', [(0, 0), (1, 0), (1, 1), (0, 1)])
                if m.lod == 0: m.poly([(q - 1.55, y - .03, 4.25), (q + 1.55, y - .03, 4.25), (q + 1.1, y - .03, 5.35), (q, y - .03, 5.85), (q - 1.1, y - .03, 5.35)], 'pen', [(0, 0), (1, 0), (.86, .5), (.5, 1), (.14, .5)])
            for i in range(6 if m.lod < 2 else 0):
                q = a + e * i; q = min(max(q, a + .45), b - .45); m.box(q - .45, c - .5, 0, q + .45, c, 6.7, 'duvar', ust=False); m.poly([(q - .5, c - .6, 6.6), (q + .5, c - .6, 6.6), (q + .5, c, 7.15), (q - .5, c, 7.15)], 'tas')
        kirpi(m, [(a, c), (b, c)], Z - .42, 'kemer', False) if esk else m.silme([(a, c), (b, c)], Z - .4, [(0, 0), (.1, .1), (.1, .2), (.22, .3), (.22, .4)], 'kemer', kapali=False, lodmax=0); dik_dam(m, a, c, b, d, Z, 8.7)
        m.duvar((-3.4, d), (a, d), 0, Z, 'duvar'); m.duvar((b, d), (24.1, d), 0, Z, 'duvar')   # iki narteks arasındaki dar aralıklar
        m.duvar((b, c), (b, d), 0, Z, 'duvar', [N(3.9, 0, 3.6, 6.0, .4)] if m.lod < 2 else [], tepe=[(7.8, 8.6), (0, Z)]); m.duvar((a, d), (a, c), 0, Z, 'duvar', [N(3.9, 0, 3.6, 6.0, .4)] if m.lod < 2 else [], tepe=[(7.8, Z), (0, 8.6)])
