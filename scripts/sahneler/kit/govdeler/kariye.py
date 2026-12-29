"""Kariye (Khora). Cephe -Y = batı (dış narteks kapısı), +X güney (parekklesion). Plan van Millingen Fig. 105, kesit Fig. 108-109.
hal='1453': dalgalı saçaklı yarım küre naos kubbesi, haç; hal='1890': basık Osmanlı başlığı, alem, beyaz sıvalı kemer ve sütunçeler (minare 4-dersaadet-1890/kariye/build.py'de)."""
from _kilise import *
@uzakla
def kur(m, hal='1453'):
    kapsa(m, duvar=('almasik-31', dict(seed=61, tas='#C2B6A0', yama=.05)), gom=('tugla-gomme', dict(seed=63, yama=.03)), tas='kesme-yasli', uclu='p-uclu', ikili='p-uclu-es'); tasarruf(m, 40., 5); esk = hal == '1453'
    W = (lambda u, v, w=.9, h=1.8, d=.25, **k: P(u, v, w, h, d, **k)) if esk else (lambda u, v, w=.9, h=1.8, d=.2, **k: P(u, v + .15, w * .9, h * .82, .2, **k)); ys = yarim_sutun if esk else (lambda m, *a, **k: yarim_sutun(m, *a, **{'mat': 'kemer', 'baslik': 'kemer', **k}))      # 1890: sütunçe ve kemerler beyaz sıvalı
    N = lambda u, v, w, h, d=.25, mat='duvar', **k: Op(u, v, w, h, 'kemer', derin=d, dolgu=mat, **k)
    U3 = lambda u, v, w, h, k=1, q='uclu', **z: Op(u, v, w, h, 'kemer', derin=.25, dolgu=q, kemer=K1, kademe=k, kademe_en=.2, kademe_derin=.16, uzakta=False, **z)
    with m.at(-2.0, 1.4):
        with m.part('naos'):
            x0, x1, y0, y1 = -6.9, 6.6, -5.2, 5.8; wx, wy, zs, zu, f = 7.6, 7.6, 9.6, 8.9, 3.1
            hacli_cephe(m, (x0, y0), (x1, y0), 6.4, zs, [(-x0, wx, zu, f)], 'gom', [U3(-x0, 1.7, 4.8, 3.3)], n=12); hacli_cephe(m, (x1, y1), (x0, y1), 0, zs, [(x1, wx, zu, f)], 'gom', kemer=False)
            hacli_cephe(m, (x1, y0), (x1, y1), 0, zs, [(-y0, wy, zu, f)], 'gom', [U3(-y0, 7.6, 4.2, 3.0)], n=12); hacli_cephe(m, (x0, y1), (x0, y0), 0, zs, [(y1, wy, zu, f)], 'gom', [U3(y1, 8.9, 3.6, 2.4)], n=12)
            hac_dami(m, x0, y0, x1, y1, 0, 0, wx, wy, zs, zu, f, f, 1.2); m.box(-4.75, -4.75, 10.8, 4.75, 4.75, 12.0, 'gom', mat_ust='kursun')
        with m.part('kubbe'): kasnak(m, 4.6, 16, 11.95, 3.1, 19.0 if esk else 17.9, 'gom', pen=(1.05, 2.45, .35), dalga=.32 if esk else 0, sut=.15, kad=0, dolu=range(1, 16, 2) if esk else range(1, 16, 2), hac_h=0, halka_=6); tepe_isareti(m, 0, 0, 18.95 if esk else 17.85, 1.3, hal)
        with m.part('apsisler'):
            m.box(-3.9, 5.8, 0, 3.7, 7.0, 9.0, 'gom', mat_ust='kursun', ust=False); m.poly([(-4.0, 5.6, 10.6), (3.8, 5.6, 10.6), (3.8, 7.2, 9.9), (-4.0, 7.2, 9.9)], 'kursun')
            m.poly([(-3.9, 7.0, 9.0), (-3.9, 5.8, 9.0), (-3.9, 5.8, 10.55), (-3.9, 7.0, 9.95)][::-1], 'gom'); m.poly([(3.7, 5.8, 9.0), (3.7, 7.0, 9.0), (3.7, 7.0, 9.95), (3.7, 5.8, 10.55)], 'gom')
            with m.at(-.1, 7.0, 0, 0, (1, .85, 1)):                                         # çok basık beş yüzlü ana apsis, üçlü pencere
                apsis(m, 3.9, 5, 0, 9.0, 'gom', lambda i, L: [W(L / 2, 2.7, 1.5, 3.7)] if i in (1, 2, 3) else [N(L / 2, 2.7, 1.3, 3.7, .35, 'gom', kemer=K1)] + [N(L / 2, 7.1, 1.1, 1.3, .22, 'gom')], 10.3, don=.5)
            for x, R, zt, nk in ((-6.4, 2.2, 6.6, 8), (5.7, 2.1, 6.2, 8)):
                xa, xb = (x - 2.5, x + 2.4) if x < 0 else (x - 2.1, x + 2.7); m.box(xa, 5.8, 0, xb, 9.0, zt, 'gom', ust=False); m.poly([(xa - .2, 5.8, zt + .7), (xa - .2, 9.2, zt), (xb + .2, 9.2, zt), (xb + .2, 5.8, zt + .7)][::-1], 'kursun')
                with m.at(x, 9.0): apsis(m, R * .8, 3, 0, zt - .5, 'gom', lambda i, L: [P(L / 2, 2.0, .9, 2.2, .25, 1, .1, kemer=None)] if i == 1 else [N(L / 2, 2.0, .9, 2.2, .25, 'gom')], zt + .3)
                with m.at(x, 7.3): kasnak(m, 1.45, nk, zt - .2, 1.5, zt + 2.6, 'gom', pen=(.5, 1.0, .35), dalga=.14, kad=0, hac_h=0, halka_=4, dolu=range(0, 8, 2) if x > 0 else (), kub='kursun')
        with m.part('payanda'):                                          # çift kemerli uçan payanda
            a, b = -.9, .8; ya, yb = 10.6, 13.3; levha(m, [(yb, 0), (17.0, 0), (16.4, 6.4), (15.9, 8.3), (yb, 8.9)], a, b, 'duvar', 'kursun', (3,))
            for z, kal in ((3.6, .9), (6.9, .9)):
                n = {0: 6, 1: 3, 2: 1}[m.lod]; r = (yb - ya) / 2; ark = [((ya + yb) / 2 + r * cos(pi * (1 - i / n)), z + r * .55 * sin(pi * i / n)) for i in range(n + 1)]
                if m.lod < 2: levha(m, ark + [(yb, z + r * .55 + kal), (ya, z + r * .55 + kal)], a, b, 'duvar', 'kursun', (n + 1,))
        with m.part('kuzey-galeri'):
            x0, x1, y0, y1 = -11.5, -6.9, -6.0, 5.4; L = y1 - y0; e = L / 4; p, q = (x0, y1), (x0, y0); o = []
            for i in range(4): u = e * (i + .5); o += [*gozlu(m, p, q, 0, u, .3, 2.0, 4.6, [Op(u, 2.0, .28, 1.0, 'dik', derin=.2, dolgu='karanlik')] if i in (1, 3) else [], .3), *gozlu(m, p, q, 0, u, 5.75, 1.9, 2.35, [W(u, 6.2, .8, 1.3)] if i in (0, 1, 3) else [], .25)]
            m.duvar(p, q, 0, 8.9, 'duvar', o); m.duvar((x1, y1), (x0, y1), 0, 8.9, 'duvar', [W(2.3, 6.0, .9, 1.7), *gozlu(m, (x1, y1), (x0, y1), 0, 2.4, .8, 2.2, 4.0)], tepe=[(4.6, 8.9), (0, 10.0)]); m.duvar((x0, y0), (x1, y0), 6, 8.9, 'duvar', tepe=[(4.6, 10.0), (0, 8.9)])
            m.silme([p, q], 5.25, [(0, 0), (.1, .06), (.1, .2), (0, .24)], 'kemer', kapali=False, lodmax=0); kirpi(m, [(x1, y1), p, q], 8.5, 'kemer', False); dik_dam(m, x0, y0, x1, y1, 8.9, 10.05, 'kursun', 'x')
        with m.part('ic-narteks'):
            a, b, c, d = -10.9, 9.1, -10.7, -5.2; m.duvar((a, d), (a, c), 0, 6.9, 'duvar', gozlu(m, (a, d), (a, c), 0, 2.75, 1.0, 2.8, 4.8, [W(2.75, 2.0, 1.0, 2.3)]))
            if m.lod < 2: m.duvar((-6.9, d), (a, d), 0, 6.9, 'duvar')
            for x, R in ((-8.0, 2.05), (4.5, 2.4)):
                with m.at(x, -7.9): m.box(-R - .2, -R - .2, 6.3, R + .2, R + .2, 7.35, 'duvar', mat_ust='kursun'); kasnak(m, R, 8 if R < 2.2 else 12, 7.3, 1.75, 10.2 if R < 2.2 else 10.8, 'gom', pen=(.62, 1.3, .28), dalga=.2, sut=.1, kad=0, hac_h=0, halka_=5); esk and tepe_isareti(m, 0, 0, 10.15 if R < 2.2 else 10.75, .8, hal)
        with m.part('dis-narteks'):
            a, b, c, d = -10.9, 9.1, -15.9, -10.7; Z = 6.0; p, q = (a, c), (b, c); o = []
            for u, w, t in ((2.4, 2.7, 0), (6.5, 2.7, 0), (10.8, 3.1, 1), (14.9, 2.3, 0), (18.1, 2.3, 0)): o += gozlu(m, p, q, 0, u, 0, w, 4.9 if t else 4.6, [kapi_m(u, 0, 1.6, 2.9, .2), P(u, 3.25, 1.6, 1.0, .2, kemer=None)] if t else [W(u, 1.7, .9, 1.9)], .3, 1)
            m.duvar(p, q, 0, Z, 'duvar', o)
            for u in (.35, 4.45, 8.6, 13.1, 16.5, 19.7): ys(m, a + u, c, 0, 3.6, .22, -90); 
            kirpi(m, [p, q], Z - .42, 'kemer', False); m.duvar((a, d), (a, c), 0, Z, 'duvar', gozlu(m, (a, d), (a, c), 0, 2.6, 0, 3.0, 4.6, [W(2.6, 1.7, 1.0, 1.9)], .3, 1), tepe=[(5.2, Z), (0, 6.9)])
            m.poly([(a - .3, c - .3, Z - .02), (b, c - .3, Z - .02), (b, -5.2, 7.75), (a - .3, -5.2, 7.75)], 'kursun')
            if m.lod < 2: m.poly([(a - .3, c - .3, Z - .16), (b, c - .3, Z - .16), (b, c - .3, Z - .02), (a - .3, c - .3, Z - .02)], 'kursun'); m.poly([(a - .3, -5.2, 7.6), (a - .3, c - .3, Z - .16), (a - .3, c - .3, Z - .02), (a - .3, -5.2, 7.75)], 'kursun')
        with m.part('parekklesion'):
            a, b, c, d = 9.1, 15.6, -15.9, 9.7; Z = 6.9; G = [(2.7, 3.5), (7.7, 3.7), (12.6, 3.3), (16.0, 2.7), (20.3, 3.7), (24.0, 2.0)]; p, q = (b, c), (b, d); o = []
            for i, (u, w) in enumerate(G):                                   # güney: üst kat üçlü pencereli alınlık, alt kat kör nişler
                o += gozlu(m, p, q, 0, u, 3.75, w - .5, 2.95, [U3(u, 4.05, w - 1.3, 2.2, 0, 'ikili')] if w > 2.5 else [], .28)
                o += [N(u + s * w * .26, .9, w * .36, 2.35, .25) for s in (-1, 1)] if w > 2.5 else [N(u, .9, 1.1, 2.35, .25)]
            hacli_cephe(m, p, q, 0, Z, [(u, w + .3, Z - .05, .75) for u, w in (G if esk else G[1:])], 'duvar', o, sil=False, kemer=False, n=6)
            for (u, w), (u2, w2) in zip(G, G[1:]): ys(m, b, c + (u + w / 2 + u2 - w2 / 2) / 2, 0, 6.3, .24, 0)
            m.silme([p, q], 3.4, [(0, 0), (.1, .06), (.1, .18), (0, .22)], 'kemer', kapali=False, lodmax=0)
            with m.at(b, 0, 0, 90):
                for u, w in (G if esk else G[1:]): tonoz_dam(m, c + u, w + .3, Z - .05, .75, -.3, 7.2, 'kursun', 6) if m.lod < 2 else None
            m.poly([(a - .7, c, Z + .02), (b + .25, c, Z + .02), (b + .25, d, Z + .02), (a - .7, d, Z + .02)], 'kursun')
            hacli_cephe(m, (a, c), (b, c), 0, Z, [(3.0, 4.2, Z - .05, .75)] if esk else [], 'duvar', gozlu(m, (a, c), (b, c), 0, 2.9, 0, 3.4, 5.2, [W(2.9, 1.8, 1.0, 2.0)], .3, 1), sil=False, kemer=False); esk and tonoz_dam(m, a + 3.0, 4.2, Z - .05, .75, c - .3, c + 3, 'kursun', 6)
            m.duvar((a, -5.3), (a, c), 5.5, Z, 'duvar'); m.duvar((8.4, d), (8.4, -5.2), 0, Z, 'gom'); m.duvar((b, d), (8.4, d), 0, Z, 'duvar')
            for x in (a + .35, a + 5.0): ys(m, x, c, 0, 5.0, .24, -90)
            with m.at(11.9, d):                                               # beş yüzlü, üç kat nişli apsis
                apsis(m, 3.3, 5, 0, 6.0, 'duvar', lambda i, L: [N(L / 2, .8, 1.3, 1.9, .3), *([P(L / 2, 3.0, 1.35, 1.6, .25, 0, kemer=K1)] if i in (1, 2, 3) else [N(L / 2, 3.0, 1.2, 1.6, .3, kemer=K1)]), N(L / 2, 4.85, .9, .75, .25)], 7.4)
                if m.lod == 0:
                    for i in range(1, 5): t = radians(180 - 36 * i); r = 3.3 / cos(radians(18)); ys(m, r * cos(t), r * sin(t), 0, 5.7, .14, 180 - 36 * i, n=4)
            with m.part('kubbe-parekklesion'), m.at(11.8, 0): m.box(-2.75, -2.75, 6.6, 2.75, 2.75, 7.6, 'duvar', mat_ust='kursun'); kasnak(m, 2.6, 12, 7.5, 2.4, 11.6, 'gom', pen=(.72, 1.75, .35), dalga=.24, sut=.12, kad=0, hac_h=0, halka_=5); esk and tepe_isareti(m, 0, 0, 11.55, .9, hal)
