"""Tekfur Sarayı. Cephe -Y = kuzey (avlu), +X = batı, -X = doğu (kent yüzü, balkon), +Y = güney (konsollu şapel). Düzen Gurlitt 3b, 3e; güney yüz 3a, 3d.
hal='1453': çatılı, doğramalı; hal='1890': çatısız, içi boş kabuk, kırık üst kenar.
Ölçü: taban 24,5 × 12 m (OSM izi); kotlar Gurlitt 3e'den, sayfadaki 3 m'lik mira ölçek alınarak (96 piksel = 1 m), 1905 zemini 1,2 m dolgu sayılarak. Güney yüz pencereleri bugünkü fotoğraftan."""
from _kilise import *
@uzakla
def kur(m, hal='1453'):
    kapsa(m, duvar=('almasik-31', dict(sira=((3, 'tas', .2), (2, 'tugla', .075)), tas='#CFC4AF', tugla='#A5563B', derz=.02, yama=.05, uzun=(.28, .55), seed=91)), alt=('kesme-yasli', dict(sira=((1, 'tas', .2), (1, 'tas', .24), (1, 'tas', .17)), uzun=(.25, .6), derz=.028, tas='#BDB19B')), kv='kemer-almasik', baklava='sus-baklava', cekirdek='moloz-tas', sekizgen=('sus-sekizgen', dict(adim=.3, en=.022)), dama=('sus-dama', dict(adim=.2)), ince='sus-dama-ince', tas=('kesme-yasli', dict(tas='#CBC0AB')), yesil=('duz-boya', dict(renk='#3F6B4A')) if 'duz-boya' in D.K else 'bronz'); tasarruf(m, 40., 9); esk = hal == '1453'
    X, Y, Z2, Z = 12.25, 6., 13.7, 20.2; KA = dict(kalin=1.1, arka=True) if not esk and m.lod < 2 else {}; dg = 'pen' if esk else None if m.lod < 2 else 'karanlik'
    pn = lambda u, v, w, h, ke=.2, en=.5, d=.4: P(u, v, w, h, d, 1, ke, kemer=('kv', en, .05), dolgu=dg)
    def ust(u, z0, dik=False, w=1.46): # üst kat penceresi; dik: dikdörtgen mermer çerçeveli, alınlığında rozet
        if not dik or not esk: return [pn(u, 14.1 - z0, w, 3.4, .13, .55)]
        return [*GZ(u, 14.1 - z0, 1.6, 3.4), ]
    G = {}
    def GZ(u, v, w, h): p, q, z0 = G['d']; return gozlu(m, p, q, z0, u, v, w, h, [Op(u, v + .16, 1.1, 2.2, 'dik', derin=.25, dolgu='pen', cerceve=('mermer', .16, .05)), Op(u, v + 2.66, .5, .5, 'yuvarlak', derin=.05, dolgu='mermer', cerceve=('kemer', .08, .02), uzakta=False)], .12, 0, 'duvar', ('kv', .55, .05))
    f = ((-X, -Y), (X, -Y)); s = ((X, Y), (-X, Y)); d = ((-X, Y), (-X, -Y)); b = ((X, -Y), (X, Y)); U5 = (6.06, 10.07, 14.09, 18.03, 21.9); U7 = (1.97, 5.39, 8.8, 12.22, 15.65, 19.07, 22.5); A4 = (6.03, 9.7, 14.8, 18.47); ZS, RU, CU = 4.7, 1.41, 16.77      # ZS: revak üzengisi
    GP, SU = ((1.75, 0), (4.35, 1), (8.3, 1), (11.8, 1), (20.1, 1), (22.95, 1)), 15.75                                                                   # güney pencereleri (batıdan) ve şapel ekseni
    with m.part('govde'):
        G['d'] = (*f, ZS); o = [Op(u, 0, 3.1, 1.56, 'kemer', dolgu=None, kemer=('kv', .42, .05), derin=1.) for u in A4] + [pn(u, 7.9 - ZS, 1.54, 3.35, .26, .62, .5) for u in U5]
        for i, u in enumerate(U7): o += ust(u, ZS, i in (3, 4))
        m.duvar(*f, ZS, Z, 'duvar', o, **(KA or dict(kalin=1.)))
        for u0, u1 in ((0, 4.48), (11.25, 13.25), (20.02, 24.5)): m.box(u0 - X, -Y, 0, u1 - X, -Y + 1., ZS, 'tas', ust=False)
        for u in (7.865, 16.635): m.sutun(u - X, -Y + .5, 0, ZS, .66, 'bizans', 'mermer', kaide=True, daral=.92)
        if esk:                                                             # revak içi (1890: tavanı ve bölmeleri çökmüş): arka duvar, yanlar, tavan, döşeme
            y1 = -Y + 5.2; w = 7.77; m.duvar((-w, y1), (w, y1), 0, 7.3, 'tas', [nis(u, 0, 2.7, 5., .4, 0, 'alt') for u in (1.55, 5.22, 10.32, 13.99)] if m.lod == 0 else ()); m.duvar((-w, -Y + .9), (-w, y1), 0, 7.3, 'tas'); m.duvar((w, y1), (w, -Y + .9), 0, 7.3, 'tas'); m.poly([(-w, y1, 7.3), (w, y1, 7.3), (w, -Y + .9, 7.3), (-w, -Y + .9, 7.3)], 'duvar'); m.poly([(-w, -Y - .02, .04), (w, -Y - .02, .04), (w, y1, .04), (-w, y1, .04)], 'tas')
        for a, c, mt in zip(U5, U5[1:], ('sekizgen', 'ince', 'sekizgen', 'dama')): kemer_arasi(m, *f, a, c, 1.67, 10.48, 12.2, mt)
        for a, c, mt in zip(U7, U7[1:], ('dama', 'sekizgen', 'dama', 'sekizgen', 'ince', 'dama')): kemer_arasi(m, *f, a, c, RU, CU, 18.35, mt)
        bant(m, *f, 1.2, 23.3, 12.5, 13.23, 'baklava', .035); sil = lambda z, uc=f, c=.09: m.silme(list(uc), z, [(0, 0), (c, .03), (c, .1), (0, .13)], 'kemer', kapali=False, lodmax=0)
        for z in (6.75, 7.6, 12.34, 13.27): sil(z, f, .05)
        # güney (kent) yüzü: alt moloz, üstte yedi kemer
        m.duvar(*s, 0, Z2 - .3, 'alt', (), **KA); G['d'] = (*s, Z2 - .3); o = []
        for u, dk in GP: o += ust(u, Z2 - .3, True) if dk else [pn(u, .45, 1.8, 3.0, .1, .5)]
        m.duvar(*s, Z2 - .3, Z, 'duvar', o, **KA); sil(Z2 - .34, s)
        for a, c, mt in ((4.35, 8.3, 'ince'), (8.3, 11.8, 'sekizgen')): kemer_arasi(m, *s, a, c, RU, CU, 18.35, mt)
        # doğu yüzü (balkon) ve batı yüzü
        alt = lambda *U: [P(u, 8.6, 1.1, 2.4, .4, 0, dolgu=dg) for u in U]
        G['d'] = (*d, Z2 - .3); m.duvar(*d, 0, Z2 - .3, 'tas', alt(4.2, 8.5), **KA); m.duvar(*d, Z2 - .3, Z, 'duvar', [pn(2.6, .32, 1.6, 3.5, .13, .55), *ust(6.1, Z2 - .3, True), *ust(9.6, Z2 - .3)], **KA); sil(Z2 - .34, d)
        G['d'] = (*b, Z2 - .3); m.duvar(*b, 0, Z2 - .3, 'tas', alt(3.9, 8.), **KA); m.duvar(*b, Z2 - .3, Z, 'duvar', [q for u in (2.4, 6., 9.6) for q in ust(u, Z2 - .3)], **KA); sil(Z2 - .34, b)
        for uc in (d, b): kemer_arasi(m, *uc, 6.1 if uc is d else 6., 9.6, RU, CU, 18.2, 'sekizgen')
        for u in (3.9, 12.25, 20.6): m.box(u - X - .35, -Y - .12, 0, u - X + .35, -Y, 6.75, 'tas') if m.lod == 0 else None
        if esk: kirpi(m, [(-X, -Y), (X, -Y), (X, Y), (-X, Y)], Z - .1, 'kemer', True, .36)
    if esk:
        with m.part('cati'): m.kirma(-X, -Y, X, Y, Z + (.2 if m.lod < 2 else 0), .34, 'kiremit', tasma=.42, kal=.16)
    else:
        with m.part('kirik-duvar-ustu'):
            # uzun yüzler: aşınmış düz kenar, köşelerde sivri uçlar (Berggren); kısa yüzler: basamaklı alınlık (Ali Rıza Paşa)
            uzun = lambda L, sd: kirik(L, lambda u: Z + .4 + 1.4 * max(0, 1 - min(u, L - u) / 1.1), .26, 1.6, sd)
            def basamakli(L, sd):
                r = random.Random(sd); c = L / 2; T = [(L, 1.75), (L - 1.7, 1.55), (L - 1.75, 2.0), (c + 2.5, 2.1), (c + 2.45, 2.65), (c + .9, 2.75), (c + .85, 3.15), (c - 1.0, 3.1), (c - 1.05, 2.6), (c - 2.6, 2.7), (c - 2.65, 2.05), (1.6, 1.95), (1.55, 1.45), (0, 1.7)]
                return [(u, Z + h - .1 + r.uniform(-.1, .1)) for u, h in T]
            if m.lod == 2:                                                  # uzakta iç yüzler tek düzlem
                J = dikd(-X + 1.1, -Y + 1.1, X - 1.1, Y - 1.1); [m.poly([(*J[(i + 1) % 4], 0), (*J[i], 0), (*J[i], Z), (*J[(i + 1) % 4], Z)], 'duvar') for i in range(4)]
            for (p, q), T in ((f, uzun(24.5, 4)), (b, basamakli(12, 5)), (s, uzun(24.5, 6)), (d, basamakli(12, 7))): yikik_duvar(m, p, q, Z, T, 1.1, 'duvar', 'cekirdek', uclar=(False, False))
    with m.part('sapel'), m.at(X - SU, Y):                                  # konsollu küçük apsis
        apsis(m, 1.7, 3, Z2 - .3, 17.3, 'duvar', lambda i, L: [P(L / 2, 1.3, .8, 2.1, .25, 0, kemer=('kv', .32, .03), **({} if esk else dict(dolgu='karanlik')))], 18.3 if esk else 17.8, 'kiremit' if esk else 'cekirdek')
        R = lambda s, z: [(1.95 * s, 0, z), (.98 * s, 1.7 * s, z), (-.98 * s, 1.7 * s, z), (-1.95 * s, 0, z)]
        a, c = R(.45, Z2 - 1.6), R(1., Z2 - .3)
        for i in range(3): m.poly([a[i], a[i + 1], c[i + 1], c[i]], 'tas')
        m.fill(a[::-1], 'tas')
        if m.lod == 0:
            for x in (-.72, 0, .72): m.box(x - .17, 0, Z2 - 2.8, x + .17, .95, Z2 - 2.05, 'mermer', alt=True); m.box(x - .17, 0, Z2 - 2.05, x + .17, 1.35, Z2 - 1.55, 'mermer', alt=True)
    if esk:
        with m.part('balkon'), m.at(-X, Y - 2.6, 0, -90):                   # GD köşe; ön = -X
            z = Z2 - .1; m.box(-2.0, -1.45, z - .22, 2.0, 0, z, 'mermer', alt=True)
            if m.lod < 2:
                for x in (-1.75, -.6, .6, 1.75): m.box(x - .16, -.8, z - .9, x + .16, 0, z - .55, 'mermer', alt=True); m.box(x - .16, -1.25, z - .55, x + .16, 0, z - .22, 'mermer', alt=True)
            for a, c in (((-2, -1.45), (2, -1.45)), ((2, -1.45), (2, 0)), ((-2, 0), (-2, -1.45))):
                x0, x1 = sorted((a[0], c[0])); y0, y1 = sorted((a[1], c[1])); m.box(x0 - (.0 if x1 > x0 else (.12 if x0 > 0 else 0)), y0, z, x1 + (0 if x1 > x0 or x0 > 0 else .12), y1 + (.12 if y1 == y0 else 0), z + .82, 'mermer')
            if m.lod == 0:
                m.silme([(-2, 0), (-2, -1.45), (2, -1.45), (2, 0)], z + .82, [(0, 0), (.09, .04), (.09, .14), (0, .16)], 'mermer', kapali=False); m.poly([(-2, -1.45, z + .98), (2, -1.45, z + .98), (2, -1.3, z + .98), (-2, -1.3, z + .98)], 'mermer')
                for x in (-1.93, -.68, .68, 1.93): m.box(x - .12, -1.54, z - .05, x + .12, -1.40, z + .84, 'mermer')
