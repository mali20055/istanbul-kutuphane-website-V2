"""Stoudios (İmrahor). Cephe -Y = batı, +X güney. Nef merkezi yerel (0, 10.35). Plan van Millingen Fig. 12, kesitler Fig. 13-15, narteks Fig. 18.
hal='1453': clerestory'li yüksek nef, iki katlı narteks, revaklı atriyum; hal='1890': alçak Osmanlı kırma çatısı, tek katlı narteks sundurması, minare, revaksız avlu."""
from _kilise import *
@uzakla
def kur(m, hal='1453'):
    kapsa(m, duvar=('almasik-55', dict(sira=((5, 'tugla', .085), (4, 'tas', .23)), tas='#C6BBA6', seed=101, yama=.08)), alt=('kesme-yasli', dict(tas='#C4B9A4', seed=103)), mermer=('mermer-yasli-duz', {})); seyrelt(m, 40., 6, 12); esk = hal == '1453'; YD = 10.35; dam = 'kiremit'
    W = lambda u, v, w=1.9, h=2.9, d=.4, **k: P(u, v, w, h, d, kemer=('kemer', .5, .012), **k); X, a, b = 11.7, YD - 12.1, YD + 12.1; Z = 11.0 if esk else 10.6; z = lambda y: y - a
    with m.part('govde'):
        for p, q in (((X, a), (X, b)), ((-X, b), (-X, a))):
            m.duvar(p, q, 0, Z, 'duvar', [W(24.2 * (i + .5) / 8, v, 1.9, h) for v, h in ((2.0, 3.0), (6.9, 2.9)) for i in range(8)]); m.silme([p, q], 5.9, [(0, 0), (.10, .05), (.10, .17), (0, .22)], 'mermer', kapali=False, lodmax=0)
            m.box(*( (X, a - .02, 0, X + .35, a + 1.1, Z - .5) if p[0] > 0 else (-X - .35, a - .02, 0, -X, a + 1.1, Z - .5)), 'duvar'); m.box(*((X, b - 1.1, 0, X + .35, b, Z - .5) if p[0] > 0 else (-X - .35, b - 1.1, 0, -X, b, Z - .5)), 'duvar')
            kirpi(m, [p, q], Z - .42, 'kemer', False)
        m.duvar((X, b), (-X, b), 0, Z, 'duvar', [kapi_m(2.4, 0, 1.7, 3.2, .35), kapi_m(21., 0, 1.7, 3.2, .35), W(2.4, 6.9, 1.7, 2.8), W(21., 6.9, 1.7, 2.8)], tepe=[(18.4, 13.5), (18.4, 15.6), (11.7, 18.7), (5., 15.6), (5., 13.5)] if esk else None)
        if esk:                                                             # yüksek nef ve clerestory
            N = 6.7
            for s, p, q in ((1, (N, a), (N, b)), (-1, (-N, b), (-N, a))):
                m.duvar(p, q, 13.2, 15.6, 'duvar', [P(24.2 * (i + .5) / 8, .55, 1.05, 1.45, .25, uzakta=False) for i in range(8)])
                r = [(s * (X + .45), a, Z - .02), (s * (X + .45), b + .3, Z - .02), (s * N, b + .3, 13.45), (s * N, a, 13.45)]; m.poly(r if s > 0 else r[::-1], dam)
                if m.lod < 2: k = [(s * (X + .45), a, Z - .16), (s * (X + .45), b + .3, Z - .16), (s * (X + .45), b + .3, Z - .02), (s * (X + .45), a, Z - .02)]; m.poly(k if s > 0 else k[::-1], dam); k = [(s * (X + .45), b + .3, Z - .16), (s * N, b + .3, 13.3), (s * N, b + .3, 13.45), (s * (X + .45), b + .3, Z - .02)]; m.poly(k if s > 0 else k[::-1], dam)
            m.duvar((-N, a), (N, a), 11., 15.6, 'duvar', [P(N + x, 2.4, 1.4, h, .3) for x, h in ((-3.4, 2.3), (0, 3.4), (3.4, 2.3))], tepe=[(N, 18.7)])
    if esk:
        with m.part('nef-cati'): m.besik(-N, a, N, b, 15.6, .46, dam, tasma=.4, eksen='y', yan=.35, kal=.16)
    else:
        with m.part('osmanli-cati'):
            m.kirma(-X, a, X, b, 10.6, .45, dam, tasma=.45); m.duvar((-X, a), (X, a), 0, 10.6, 'duvar', [Op(X + 2.6 * i, 7.8, 1.1, 1.7, 'dik', derin=.2, dolgu='p-osmanli') for i in (-2, -1, 0, 1, 2)])
        minare_ekle(m, 9.6, -5.2, 0, 24, 1.25)
    with m.part('apsis'), m.at(0, b): h = 12.2 if esk else 9.4; apsis(m, 5.8, 3, 0, h, 'duvar', lambda i, L: [W(L / 2, 2.2, 2.1, 3.6)] + ([W(L / 2, 7.2, 2.1, 3.3)] if esk else []), h + 2.0, dam)
    c = -8.25; n = 6.5; ZN = Z if esk else 6.4
    with m.part('narteks'):
        for s in (1, -1):
            p, q = ((X, c), (X, a)) if s > 0 else ((-X, a), (-X, c)); m.duvar(p, q, 0, ZN, 'duvar', [kapi_m(3.25, 0, 1.8, 3.4, .4)] + ([W(3.25, 6.9)] if esk else []), tepe=[(n, 12.8 if esk else 9.4), (0, ZN)] if s > 0 else [(n, ZN), (0, 12.8 if esk else 9.4)])
            u0, u1 = (-X, -6.6) if s < 0 else (6.6, X); m.duvar((u0, c), (u1, c), 0, 6.0, 'duvar', [kapi_m(2.5, 0, 1.6, 3.2, .4) if False else P(2.5, 1.5, 1.7, 3.0, .4, kemer=('kemer', .45, .035))]); xx = 6.6 * s; m.duvar(*(((xx, c), (xx, c + .9)) if s < 0 else ((xx, c + .9), (xx, c))), 0, 5.0, 'mermer') if m.lod < 2 else None; m.kutu(6.75 * s, c + .3, 0, .75, .9, 5.0, 'mermer') if m.lod == 0 else None
        if m.lod < 2:
            for i in range(4): m.sutun(-3.96 + 2.64 * i, c + .45, 0, 5.0, .72, 'korint' if m.lod == 0 else 'duz', 'mermer', yiv=0, n=14)
            y1 = a - .6; m.duvar((-6.7, y1), (6.7, y1), 0, 6., 'duvar', [kapi_m(6.7 + x, .1, w, h, .3) for x, w, h in ((-4.3, 1.8, 3.4), (0, 2.6, 4.2), (4.3, 1.8, 3.4))]); m.duvar((-6.6, c + .9), (-6.6, y1), 0, 6., 'duvar'); m.duvar((6.6, y1), (6.6, c + .9), 0, 6., 'duvar'); m.poly([(-6.6, y1, 5.95), (6.6, y1, 5.95), (6.6, c, 5.95), (-6.6, c, 5.95)], 'k-ahsap' if False else 'ahsap'); m.poly([(-6.6, c, .12), (6.6, c, .12), (6.6, y1, .12), (-6.6, y1, .12)], 'mermer'); m.box(-6.6, c - .35, 0, 6.6, c, .12, 'mermer')
        else: m.poly([(-6.6, c + .5, 0), (6.6, c + .5, 0), (6.6, c + .5, 6), (-6.6, c + .5, 6)], 'karanlik'); [m.box(-3.96 + 2.64 * i - .3, c + .15, 0, -3.96 + 2.64 * i + .3, c + .5, 5., 'mermer', ust=False) for i in range(4)]
        m.box(-7.1, c - .06, 5.0, 7.1, c + .85, 5.45, 'mermer', alt=True); m.box(-7.1, c - .02, 5.45, 7.1, c + .8, 5.95, 'mermer'); q3 = [(-7.1, c - .02), (7.1, c - .02)]; m.silme(q3, 5.8, [(0, 0), (.12, .06), (.12, .14), (.42, .26), (.42, .36), (.48, .42)], 'mermer', kapali=False, lodmax=0); disli(m, *q3, 5.92, 'mermer', .22, .5, .14) if m.lod == 0 else None
        m.duvar((-X, c), (X, c), 6., ZN, 'duvar', [W(X + x, .9, 1.7, 2.8) for x in (-9.2, -5.2, -1.75, 1.75, 5.2, 9.2)] if esk else ()); dik_dam(m, -X, c, X, a, ZN, 12.8 if esk else 9.4, dam, tas=.4); kirpi(m, [(-X, c), (X, c)], ZN - .42, 'kemer', False)
    with m.part('atriyum'):
        e, d = -28.25, 4.2; H = 6.2; h = 4.7; tz = .55
        m.duvar((-X, e), (X, e), 0, H, 'duvar', [Op(X, 0, 2.6, 4.2, 'kemer', derin=.4, dolgu='k-ahsap', cerceve=('mermer', .4, .08))]); m.duvar((X, e), (X, c), 0, H, 'duvar', [kapi_m(10, 0, 1.6, 3, .35)]); m.duvar((-X, c), (-X, e), 0, H, 'duvar')
        if m.lod == 0:                                                      # kuzey duvarında tuğla haçlar (van Millingen)
            for y in (-24.5, -18.2, -11.9): m.box(-X - .05, y - .16, 2.2, -X, y + .16, 4.6, 'kemer', alt=True); m.box(-X - .05, y - .75, 3.45, -X, y + .75, 3.77, 'kemer', alt=True)
        o, i_ = dikd(-X, e, X, c), dikd(-X + tz, e + tz, X - tz, c)
        for k in range(4 if not esk else 0): pass
        m.duvar((X - tz, e + tz), (-X + tz, e + tz), 0, H, 'duvar'); m.duvar((X - tz, c), (X - tz, e + tz), 0, H, 'duvar'); m.duvar((-X + tz, e + tz), (-X + tz, c), 0, H, 'duvar')
        for x0, y0, x1, y1 in ((-X - .1, e - .1, X + .1, e + tz + .1), (X - tz - .1, e + tz + .1, X + .1, c), (-X - .1, e + tz + .1, -X + tz + .1, c)): m.box(x0, y0, H, x1, y1, H + .16, dam, alt=m.lod < 2)
        if esk:                                                            # üç yanda revak
            A = [(-X + tz, c), (-X + tz, e + tz), (X - tz, e + tz), (X - tz, c)]; r = -X + d; B = [(r, c), (r, e + d), (-r, e + d), (-r, c)]; r2 = r + .35; C_ = [(r2, c), (r2, e + d + .35), (-r2, e + d + .35), (-r2, c)]
            for i in range(3):
                pA, qA, pB, qB, pC, qC = A[i], A[i + 1], B[i], B[i + 1], C_[i], C_[i + 1]
                m.poly([(*pA, H - .25), (*qA, H - .25), (*qC, h - .08), (*pC, h - .08)], dam)
                if m.lod < 2: m.poly([(*pC, h - .22), (*pC, h - .08), (*qC, h - .08), (*qC, h - .22)][::-1] if False else [(*qC, h - .22), (*pC, h - .22), (*pC, h - .08), (*qC, h - .08)], dam); m.poly([(*pA, H - .5), (*pC, h - .22), (*qC, h - .22), (*qA, H - .5)], 'ahsap')
                if m.lod < 2: m.duvar(qB, pB, h - .75, h - .1, 'mermer'); L = hypot(qB[0] - pB[0], qB[1] - pB[1]); n_ = round(L / 2.9)
                for t in range(n_ + (1 if i else 0)) if m.lod < 2 else (): 
                    if i == 0 and t == 0: continue
                    if i == 2 and t in (0, n_): continue
                    f = t / n_; x, y = pB[0] + (qB[0] - pB[0]) * f, pB[1] + (qB[1] - pB[1]) * f; ofs = .2; x += -ofs if x < 0 and i != 1 else ofs if i != 1 else 0; y -= ofs if i == 1 else 0; m.sutun(x, y, 0, h - .72, .42, 'bizans' if m.lod == 0 else 'duz', 'mermer', n=8, kaide=m.lod == 0)
            m.poly([(-X + tz, e + tz, .06), (X - tz, e + tz, .06), (X - tz, c - .36, .06), (-X + tz, c - .36, .06)], 'mermer')
            with m.at(0, (e + d + c) / 2): m.torna([(1.9, 0), (1.9, .25), (1.55, .25), (1.55, .95), (1.7, 1.0), (1.7, 1.12), (1.4, 1.12), (1.4, .8), (0, .8)], 8, 'mermer'); m.torna([(.16, .8), (.13, 1.7), (.6, 1.85), (.62, 1.95), (0, 1.9)], 8, 'mermer') if m.lod < 2 else None
