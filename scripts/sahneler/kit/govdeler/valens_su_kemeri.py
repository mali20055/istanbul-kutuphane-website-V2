"""Valens Su Kemeri (Bozdoğan), bütün hat 971 m. Cephe -Y (Haliç yönü), eksen X; orijin hattın ortası, z = 0 vadinin en alçak yeri.
88 göz: 1-17 tek, 18-73 çift, 74-88 tek kat; iki uç dolu duvar. hal='1890': aynı gövde (Osmanlı onarımı ayrı dokulu gözler)."""
from _bizans import *
OVER = {'su': ('sur-yamali', dict(tas='#B9AD98', yama=.16, akinti=.13)), 'kem': ('tugla-bizans', dict(tugla='#A5593F')), 'tas': ('kesme-tas-iri', dict(tas='#B5A994')), 'onarim': ('kesme-tas-osmanli', dict(tas='#C2B59C')), 'zemin': ('kuru-ot', {})}
L, N, A, AY = 971., 88, 4.2, 7.75                                   # boy, göz sayısı, açıklık, göz adımı
G, ZT, ZB = 7.9, 29., 15.2                                          # genişlik, tepe, iki kat arası silme
def zemin(x):
    """Vadi kesiti: ortada düz, 217 m'den sonra yükselir (yapi.md: iki uç tepeye gömülür)."""
    a = abs(x + 8); return 0. if a < 120 else min(24.2, (a - 120) ** 1.35 * .0136 + .02 * (a - 120))
Z90 = 3.5                                                             # 1890: vadi dibinde yüzyılların dolgusu (alt gözler toprağa gömülü; Berggren, Abdullah Frères)
def zemin90(x): return max(Z90, zemin(x))
def yer_y(y): return .05 * abs(y)
def kur(m, hal='1453'):
    zemin = globals()['zemin'] if hal == '1453' else zemin90
    m.over = {**OVER, **m.over}; tasarruf(m, (16. if hal == '1453' else 40.) if m.lod == 0 else 60., (6 if hal == '1453' else 5) if m.lod == 0 else 3); x0 = -L / 2; bas = x0 + (L - N * AY) / 2; g = G / 2
    kirik_y = lambda x: 3.2 * cos(x / L * 2.2)                       # hafif kırık hat (güney yüzü içe kıvrık)
    with m.part('zemin'):
        if True:
            fz = lambda x, y: max(0., zemin(x) - .15 - .02 * abs(y)); arazi(m, x0 - 6, -x0 + 6, -17, 21, fz, 'zemin', 44 if hal == '1453' else (44, 14, 20)[m.lod], 2, taban=True)
    if m.lod == 2:                                                   # ayak + kuşak + tepe: gözler gerçekten boş
        def blok(a, b, z0, z1): m.box(a, kirik_y((a + b) / 2) - g, z0, b, kirik_y((a + b) / 2) + g, z1, 'su', ust=False)
        with m.part('ayaklar'):
            for i in range(N + 1):
                e = 2.6 if hal == '1453' else 3.7
                if i % (2 if hal == '1453' else 3) and 0 < i < N: continue
                a = bas if i == 0 else bas + AY * i - e; b = bas + AY * N if i == N else bas + AY * i + e
                if i == 0: a = x0
                if i == N: b = -x0
                blok(a, b, zemin((a + b) / 2 if 0 < i < N else (bas if i == 0 else -bas)) - 3.5, 25.6)
        with m.part('kusak'):
            for a, b in zip([-485, -330, -217, -108, 0, 108, 217, 330], [-330, -217, -108, 0, 108, 217, 330, 485]):
                y = kirik_y((a + b) / 2); m.box(a, y - g, 25.6, b, y + g, ZT, 'su', alt=True)
                if abs(a + b) < 440: m.box(a, y - g, 13.2, b, y + g, ZB + .8, 'su', alt=True)
        return
    if m.lod == 1 and hal != '1453':                                  # 1890 orta düzeyi (öncelik 2: 3.000 üçgen): ayak kutuları + kuşaklar + kemer köşebentleri
        def blok(a, b, z0, z1, g_=g, **k): y = kirik_y((a + b) / 2); m.box(a, y - g_, z0, b, y + g_, z1, 'su', **k)
        zg = lambda i: zemin(bas + AY * i) - 3.
        for ad, i0, i1 in (('kemer-bati', 0, 17), ('kemer-orta-1', 17, 45), ('kemer-orta-2', 45, 73), ('kemer-dogu', 73, 88)):
            with m.part(ad):
                for i in range(i0, i1 + (i1 == 88)):
                    x = bas + AY * i; e = AY / 2 - A / 2; a, b = x - (e if i else 0), x + (e if i < N else 0); cift = 17 <= i <= 73
                    if cift: blok(a, b, zg(i), ZB, g + .3, ust=False)
                    blok(a, b, ZB if cift else min(ZB, zg(i)), ZT - 3.1, ust=False)
                for i in range(i0, i1, 4):
                    a, b = bas + AY * i, bas + AY * min(i1, i + 4); blok(a, b, ZT - 3.1, ZT, alt=True)
                    if i0 in (17, 45): blok(a, b, 13.2, ZB + .3, g + .3, alt=True)
                for i in range(i0, i1):
                    xc = bas + AY * (i + .5); y = kirik_y(xc)
                    for zt_, g_ in ([(ZT - 3.1, g)] + ([(13.2, g + .3)] if 17 <= i < 73 else [])):
                        if zemin(xc) > zt_ - 3: continue
                        for s in (-1, 1):
                            for q in (-1, 1): P = [(xc + s * A / 2, y + q * g_, zt_ - 2.1), (xc + s * A * .33, y + q * g_, zt_ - .75), (xc, y + q * g_, zt_), (xc + s * A / 2, y + q * g_, zt_)]; m.poly(P if s * q > 0 else P[::-1], 'su')
        with m.part('uclar'): blok(x0, bas, zemin(bas) - 3, ZT); blok(-bas, -x0, zemin(-bas) - 3, ZT)
        return
    ek_ = 0 if hal == '1453' else .04                                # iki yarım derinlik ortada bindirilir: kemer içinde ışık çizgisi kalmasın
    n0 = 4                                                          # dört gözlük kesimler (kırık hat + parça büyüklüğü)
    KM = ('kem', .5, .06) if m.lod == 0 else None; esk = hal == '1453'; rk = random.Random(18); KIR = {} if esk else {i: (rk.uniform(.3, .9), rk.uniform(-.5, .5)) for i in rk.sample(range(18, 72), 16)}; KIR.update({} if esk else {43: (.7, .3), 50: (.6, -.3)})      # 1890: halkası dökülmüş, kenarı genişlemiş gözler
    def yuz(xa, xb, gz, ad):
        ya, yb = kirik_y(xa), kirik_y(xb); zb = min(zemin(xa), zemin(xb)) - 3.
        alt, ust = [], []
        for i in gz:
            u = bas + AY * (i + .5) - xa; ze = zemin(u + xa); genis = A + (.9 if i in (41, 42, 47) else -.5 * (i % 7 == 3))
            if i in KIR: du, dy = KIR[i]; u += dy * .4; alt.append(Op(u, max(0, ze - .1 - zb), genis + .3 + du, 13.2 - max(zb, ze - .1), 'kemer', dolgu=None)); ust.append(Op(u - dy * .5, 16.3 - ZB, genis - .1 + du * .7, 9.6 + du * .6, 'kemer', dolgu=None)); continue
            if 17 <= i < 73: alt.append(Op(u, max(0, ze - .1 - zb), genis + .3, 13.2 - max(zb, ze - .1), 'kemer', dolgu=None, kemer=KM)); ust.append(Op(u, 16.3 - ZB, genis - .35, 9.6 + (.5 if genis > A else 0), 'kemer', dolgu=None, kemer=KM))
            else: ust.append(Op(u, max(16.3, ze - .1) - ZB, genis - .3, 9.5 - max(0, ze - .1 - 16.3), 'kemer', dolgu=None, kemer=KM))
        mt = 'onarim' if hal == '1890' and any(40 <= i <= 44 or 51 <= i <= 55 for i in gz) else 'su'
        for s in (0, 1):                                              # iki yüz; delik iç yüzü yarı kalınlık
            D_ = lambda o, W: [Op(W - p.u if s else p.u, p.v, p.w, p.h, p.tip, dolgu=None, kemer=p.kemer) for p in o]
            pa, pb = ((xb, yb), (xa, ya)) if s else ((xa, ya), (xb, yb)); W = hypot(xb - xa, yb - ya); sg = 1 if s else -1
            pa, pb = [(p[0], p[1] + sg * g) for p in (pa, pb)]
            if zb < ZB - .5: m.duvar((pa[0], pa[1] + sg * .35), (pb[0], pb[1] + sg * .35), zb, ZB, 'su', D_(alt, W), kalin=g + .35 + ek_)
            zu = max(ZB, zb); m.duvar(pa, pb, zu, ZT, 'su', [Op(o.u, o.v - (zu - ZB), o.w, o.h, o.tip, dolgu=None, kemer=o.kemer) for o in D_(ust, W)], kalin=g + ek_)
            if zb < ZB - .5: m.poly([(pa[0], pa[1] + sg * .35, ZB), (pb[0], pb[1] + sg * .35, ZB), (*pb, ZB + .3), (*pa, ZB + .3)], 'tas')
            if m.lod == 0 and hal == '1453':                        # 1890'da saçak silmesi aşınmış, yerinde bitki var
                c = lambda p, d, z: (p[0], p[1] + sg * d, z)
                for d0, z0_, d1, z1_ in ((0, ZT - .75, .3, ZT - .5), (.3, ZT - .5, .3, ZT - .12), (.3, ZT - .12, 0, ZT)): m.poly([c(pa, d0, z0_), c(pb, d0, z0_), c(pb, d1, z1_), c(pa, d1, z1_)], 'tas')
        m.poly([(xa, ya - g, ZT), (xb, yb - g, ZT), (xb, yb + g, ZT), (xa, ya + g, ZT)], 'tas')
        if m.lod == 0:                                                # tepede üstü kapalı su kanalı (galeri): alçak taş kapak
            Q = [(-1.5, 0), (1.5, 0), (1.5, .75), (.7, 1.25), (-.7, 1.25), (-1.5, .75)]
            for k in range(1, 6): p, q = Q[k], Q[(k + 1) % 6]; m.poly([(xa, ya + q[0] * -1, ZT + q[1]), (xa, ya - p[0], ZT + p[1]), (xb, yb - p[0], ZT + p[1]), (xb, yb - q[0], ZT + q[1])], 'tas')
    with m.part('kemer-bati'): pass
    m_ad = lambda i: 'kemer-bati' if i < 17 else 'kemer-orta-1' if i < 45 else 'kemer-orta-2' if i < 73 else 'kemer-dogu'
    kes = list(range(0, 17, 4)) + [17] + list(range(21, 73, 4)) + [73] + list(range(77, 88, 4)) + [88]; kes = sorted(set(kes))
    for a, b in zip(kes, kes[1:]):
        with m.part(m_ad(a)): yuz(bas + AY * a, bas + AY * b, range(a, b), '')
    with m.part('uclar'):
        for s in (-1, 1):
            K = [(485.5, 'u'), (430., 0), (AY * N / 2, 0)]
            for (p, _), (q, _) in zip(K, K[1:]): yuz(*((-p, -q) if s < 0 else (q, p)), [], '')
            x = s * 485.5; y = kirik_y(x); P = [(x, y - g, 21), (x, y + g, 21), (x, y + g, ZT), (x, y - g, ZT)]; m.poly(P if s > 0 else P[::-1], 'su')
