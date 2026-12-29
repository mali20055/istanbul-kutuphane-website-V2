"""Myrelaion (Bodrum Camii). Cephe -Y = batı, +X güney. Plan ve kesit van Millingen Fig. 64 (20 px/m). Kilise döşemesi alt yapının üstünde (ZA).
hal='1453': alt yapı ve batı sahanlığı, haç; hal='1890': güneybatıda taş minare, Osmanlı pencereleri, alem."""
from _kilise import *
@uzakla(n=12)
def kur(m, hal='1453'):
    kapsa(m, duvar=('tugla-kalin', dict(sira=((1, 'tugla', .10),), tugla='#9C5A41', harc='#C2A186', derz=.042, yama=.03, seed=121)), alt=('almasik-43', dict(seed=123, tas='#B7AB95')), kemer=('tugla-bizans', dict(tugla=soluk('#9C5A41', .62), harc='#C4B5A0')), uclu='p-uclu', yer='kesme-yasli'); seyrelt(m, 40., 7, 12); esk = hal == '1453'
    ZA = 3.6; X = 5.0; YK = .33; Z = 7.2; R0 = .40; pen = 'pen' if esk else 'p-osmanli'
    W = lambda u, v, w=1.0, h=2.9, d=.28, **k: P(u, v, w, h, d, **k); O = lambda u, v, w=.95: Op(u, v, w, w, 'yuvarlak', derin=.25, dolgu='pen', cerceve=('kemer', .22, .03))
    ST = [(0, 0), (.07, .04), (.07, .12), (.15, .16), (.15, .24), (0, .27)]
    with m.at(0, 0, ZA):
        with m.part('naos'):
            y0, y1 = -4.2, 6.75; BY = (-4.2, -1.78, 2.44, 4.85, 6.6)
            for s in (1, -1):
                p, q = ((X, y0), (X, y1)) if s > 0 else ((-X, y1), (-X, y0)); U = lambda y: y - y0 if s > 0 else y1 - y; c = U(YK); kk = [(c, 4.2, Z, 2.1)]
                o = [*gozlu(m, p, q, 0, c, 4.45, 3.3, 4.35, [W(c, 7.0, .8, 1.25, .2, kemer=None), W(c, 4.6, .72, 1.75, .2, kemer=None), W(c - 1.05, 4.6, .66, 1.4, .2, kemer=None), W(c + 1.05, 4.6, .66, 1.4, .2, kemer=None)], .2, 1, ke=.2), *gozlu(m, p, q, 0, c, .05, 2.9, 3.95, [Op(c, .4, 2.3, 3.2, 'kemer', derin=.25, dolgu='uclu', kemer=None)] if esk else [Op(c, .5, 1.2, 2.2, 'dik', derin=.2, dolgu='p-osmanli', cerceve=('mermer', .12, .04))], .25)]
                for a, b in ((BY[0], BY[1]), (BY[2], BY[3])): u = U((a + b) / 2); o += [W(u, .5, 1.05, 3.2), O(u, 4.95)]
                u = U((BY[3] + BY[4]) / 2); o += [W(u, 1.2, .6, 2.2, .2), nis(u, 4.7, .6, 1.5, .2, 0)]
                hacli_cephe(m, p, q, 0, Z, kk, 'duvar', o, sil=False, kemer=False, n=12); dalga_sacak(m, p, q, kk, Z, n=12, h=.3, c=.2)
                m.silme([p, q], 4.12, ST, 'kemer', kapali=False, lodmax=0)
                for i, y in enumerate(BY):                                  # yarım silindir payandalar: kilisenin izi
                    if i == 4: continue
                    if m.lod < 2:
                        with m.at(s * X, y):
                            a0 = -90 if s > 0 else 90; m.torna([(R0, 0), (R0, 4.1), *([(R0 + .1, 4.16), (R0 + .1, 4.36), (R0, 4.42)] if m.lod == 0 else []), (R0, 6.85), (R0 + .16, 7.0), (R0 + .16, Z + .02), (0, Z + .30)], 8 if m.lod == 0 else 4, 'duvar', a0, a0 + 180, en_az=3)
            hacli_cephe(m, (X, y1), (-X, y1), 0, Z, [(X, 4.0, Z, 1.9)], 'duvar', sil=False, kemer=False); dalga_sacak(m, (X, y1), (-X, y1), [(X, 4.0, Z, 1.9)], Z, n=9, h=.3); hacli_cephe(m, (-X, y0), (X, y0), 6.9, Z + .02, [(X, 4.0, Z, 1.9)], 'duvar', sil=False, kemer=False); hac_dami(m, -X, y0, X, y1, 0, YK, 4.0, 4.2, Z, Z, 1.9, 2.1, .85, n=10, tas=.22); m.box(-2.7, YK - 2.7, 7.4, 2.7, YK + 2.7, 9.35, 'duvar', mat_ust='kursun')
        with m.part('kubbe'), m.at(0, YK): kasnak(m, 2.45, 8, 9.3, 2.2, 12.9, 'duvar', pen=(.85, 1.55, .3), dalga=.42, sut=.26, kad=1, nk=(.16, .12), hac_h=0, halka_=6); tepe_isareti(m, 0, 0, 12.85, 1.0, hal)
        with m.part('apsisler'):
            with m.at(0, y1): apsis(m, 1.75, 3, 0, 7.6, 'duvar', lambda i, L: [Op(L / 2, 1.0, 1.5, 3.0, 'kemer', derin=.25, dolgu='uclu' if i == 1 else 'duvar', kemer=K1), W(L / 2, 4.7, .9, 1.9)], 8.7); m.silme([(1.95, .1), (1.0, 1.75), (-1.0, 1.75), (-1.95, .1)], 4.12, ST, 'kemer', kapali=False, lodmax=0)
            for x in (-3.55, 3.55):
                with m.at(x, y1): apsis(m, 1.05, 3, 0, 6.7, 'duvar', lambda i, L: [W(L / 2, 1.2, .6, 2.2, .2) if i == 1 else nis(L / 2, 1.2, .6, 2.2, .2, 0), nis(L / 2, 4.7, .6, 1.3, .2, 0)], 7.5)
        with m.part('narteks'):                                             # iki ucu dışbükey (eksedralı)
            a, b = -8.5, -4.2; H = 7.0; yc = (a + b) / 2 - .05; R = 3.0; h = 36.9; bx = X - 2.4
            for s in (1, -1):
                with m.at(s * bx, yc, 0, 0 if s > 0 else 180): AL = 2 * R * radians(h); m.dilim(R, 0, H, 'duvar', [W(AL / 2, .5, 1.5, 3.3), W(AL / 2, 4.6, 2.3, 1.6, .28)], -h, h, n=8); m.halka_silme(R, 4.12, ST, 'kemer', 8, 0, -h, h); m.halka_silme(R, H - .3, [(0, 0), (.1, .08), (.22, .2), (.22, .32)], 'kursun', 8, 1, -h, h)
                for y in (a + .32,):
                    if m.lod < 2:
                        with m.at(s * (X - .1), y): a0 = -90 if s > 0 else 90; m.torna([(R0 + .12, 0), (R0 + .12, H - .3), (R0 + .2, H - .1), (0, H - .02)], 8 if m.lod == 0 else 4, 'duvar', a0 - (60 if s > 0 else 0), a0 + (180 if s > 0 else 240), en_az=3)
            p, q = (-X, a), (X, a); o = gozlu(m, p, q, 0, X, 0, 2.7, 4.0, [kapi_m(X, 0, 1.6, 2.9, .25)], .3) + [W(X, 4.6, 2.2, 1.6)]
            for u in (1.75, 8.25): o += gozlu(m, p, q, 0, u, 0, 2.2, 3.9, [kapi_m(u, 0, 1.15, 2.4, .25)], .3) + [W(u, 4.6, 1.9, 1.5)]
            m.duvar(p, q, 0, H, 'duvar', o); m.silme([p, q], 4.12, ST, 'kemer', kapali=False, lodmax=0); kirpi(m, [p, q], H - .35, 'kemer', False, .35)
            for x in (-3.05, -1.85, 1.85, 3.05) if m.lod == 0 else ():
                if abs(x) < 2.4: 
                    with m.at(x, a): m.torna([(R0, 0), (R0, 6.7), (R0 + .1, H - .1), (0, H - .02)], 8, 'duvar', -180, 0, en_az=3)
            if m.lod == 2: m.duvar((X - .02, a), (X - .02, b), 0, H, 'duvar'); m.duvar((-X + .02, b), (-X + .02, a), 0, H, 'duvar')
            # tek parça kurşun dam: saçak çizgisi planı (dışbükey uçlar dahil) izler, sırtı naosun duvarına yaslanır
            e = .48 if m.lod < 2 else .1; zt = 7.8; za = max(R * math.sin(radians(h)), 0); dis = [(bx, a - e), (X + e, a - e)] + [(bx + (R + .3) * cos(radians(t)), yc + (R + .3) * sin(radians(t))) for t in ([-24, -12, 0, 12, 24, 37] if m.lod == 0 else [-20, 0, 20, 37] if m.lod == 1 else [0, 37])]
            dis.append((X - .1, b)) if dis[-1][1] < b - .05 else None
            for s in (1, -1):
                T_ = (s * bx, b, zt); Q = [(s * x_, min(y_, b), H) for x_, y_ in dis]
                for u_, v_ in zip(Q, Q[1:]):
                    f_ = [T_, u_, v_] if s > 0 else [T_, v_, u_]; m.poly(f_, 'kursun')
                    if m.lod < 2: g_ = [(*u_[:2], H - .14), (*v_[:2], H - .14), v_, u_]; m.poly(g_ if s > 0 else [g_[1], g_[0], g_[3], g_[2]], 'kursun')
                if m.lod < 2: m.fill([(q_[0], q_[1], H - .14) for q_ in (Q + [(s * bx, b, H)])][::-s], 'kemer')
            m.poly([(-bx, a - e, H), (bx, a - e, H), (bx, b, zt), (-bx, b, zt)], 'kursun')
            if m.lod < 2: m.poly([(-bx, a - e, H - .14), (bx, a - e, H - .14), (bx, a - e, H), (-bx, a - e, H)], 'kursun'); m.poly([(-bx, a - e, H - .14), (-bx, a, H - .14), (bx, a, H - .14), (bx, a - e, H - .14)], 'kemer')
    with m.part('alt-yapi'):                                                 # alt kilise / bodrum katı: ayaklar arasında derin kemerler
        x, a, b = 5.55, -8.7, 6.9; o = lambda L, n: [Op(L * (i + .5) / n, .0 if i % 2 else .9, L / n - 1.0, 2.75 if i % 2 else 1.9, 'kemer', derin=.7, dolgu='karanlik' if i % 2 else 'alt', kemer=('kemer', .34, .04)) for i in range(n)]
        m.duvar((x, a), (x, b), 0, ZA, 'alt', o(b - a, 5)); m.duvar((-x, b), (-x, a), 0, ZA, 'alt', o(b - a, 5)); m.duvar((x, b), (-x, b), 0, ZA, 'alt'); m.poly([(-x, a, ZA - .01), (x, a, ZA - .01), (x, b, ZA - .01), (-x, b, ZA - .01)], 'yer')
        with m.at(0, b - .1):
            for xx, r in ((0, 2.1), (-3.6, 1.35), (3.6, 1.35)):
                with m.at(xx, 0): apsis(m, r, 3, 0, ZA, 'alt', lambda i, L: [W(L / 2, 1.2, .6, 1.4, .3)] if i == 1 else [], ZA + .02, 'yer', sil=False)
        m.silme([(x, a), (x, b)], ZA - .25, [(0, 0), (.12, .08), (.12, .26), (0, .27)], 'mermer', kapali=False, lodmax=0); m.silme([(-x, b), (-x, a)], ZA - .25, [(0, 0), (.12, .08), (.12, .26), (0, .27)], 'mermer', kapali=False, lodmax=0)
        t = -12.2; m.duvar((-x, t), (x, t), 0, ZA, 'alt', o(2 * x, 3)); m.duvar((x, t), (x, a), 0, ZA, 'alt'); m.duvar((-x, a), (-x, t), 0, ZA, 'alt'); m.poly([(-x, t, ZA - .01), (x, t, ZA - .01), (x, a, ZA - .01), (-x, a, ZA - .01)], 'yer')
        m.box(-x, t, ZA, x, t + .35, ZA + .95, 'alt', mat_ust='mermer'); m.box(-x, t + .35, ZA, -x + .35, a + .3, ZA + .95, 'alt', mat_ust='mermer')
        n = 18 if m.lod == 0 else 6 if m.lod == 1 else 1                     # sahanlığa güneyden çıkan merdiven
        for i in range(n): m.box(x + 5.4 * i / n, t + .4, 0, x + 5.4 * (i + 1) / n, t + 2.6, ZA * (1 - i / n) if n > 1 else ZA * .55, 'yer')
    if not esk: minare_ekle(m, X + 1.1, -9.2, 0, 27, 1.25)
