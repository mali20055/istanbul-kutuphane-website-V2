"""Örme Dikilitaş: ortak gövde (1453 / 1890). Orijin eksen, z = 0 basamak altı; ~32 m. Tunç levhalar 1204'te sökülmüş, yüzeyde çivi delikleri."""
from theodosius_dikilitasi import *
def kur(m, hal='1453', gomulu=0.):
    import _bizans; m.over.setdefault('orme', ('orme-tas', {})); m.over.setdefault('tm', OVER['tm']); m.over.setdefault('tm-b', ('mermer-yasli', dict(renk='#D5CCBB')))
    with m.at(0, 0, -gomulu):
        with m.part('basamaklar'):
            for i, w in enumerate((8.4, 7.4, 6.5)):
                if m.lod < 2 or i == 0: (m.pahli if m.lod == 0 else m.kutu)(0, 0, .38 * i, w, w, .38 if m.lod < 2 else 1.14, 'tm')
        with m.part('kaide'):
            a = 2.05; K = [(x * a, y * a) for x, y in SQ]; m.kutu(0, 0, 1.14, 2 * a, 2 * a, 4.7, 'tm-b')
            if m.lod < 2: m.silme(K, 1.14, [(.38, 0), (.38, .4), (.22, .58), (.06, .7), (0, .74)], 'tm'); m.silme(K, 5.3, [(0, 0), (.06, .08), (.2, .26), (.22, .52), (0, .56)], 'tm')
            for i in range(4 if m.lod == 0 else 0):                    # çökertmeli kitabe yüzleri (yazı okunur biçimde konmaz)
                with m.at(rot=90 * i):
                    for x0, z0, x1, z1 in ((-1.7, 2.05, 1.7, 2.17), (-1.7, 4.95, 1.7, 5.07), (-1.7, 2.17, -1.58, 4.95), (1.58, 2.17, 1.7, 4.95)): m.box(x0, -a - .05, z0, x1, -a, z1, 'tm', alt=True)
        with m.part('govde'):
            zz = [5.84, 11, 17, 23, 28.6, 30.6]; r = random.Random(4); n = 8 if m.lod == 0 else 4; H = []
            f = lambda z: 1.72 - (z - 5.84) / 24.8 * .80
            for k, z in enumerate(zz if m.lod == 0 else zz[::2] + [zz[-1]] if m.lod == 1 else [zz[0], zz[-1]]):
                w = f(z) - (.12 if z > 30 else 0); q = .07 + r.uniform(0, .10) if m.lod == 0 else 0
                H.append([(x, y, z) for x, y in ([(-w + q, -w), (w - q, -w), (w, -w + q), (w, w - q), (w - q, w), (-w + q, w), (-w, w - q), (-w, -w + q)] if m.lod == 0 else [(-w, -w), (w, -w), (w, w), (-w, w)])])   # kırılmış köşeler
            if hal == '1890' and m.lod < 2:                              # Abdullah 09 ve 11: kaplamasız gövde baştan başa kemirilmiş, kenarlar girintili çıkıntılı
                H = []; Z_ = [5.84 + (30.4 - 5.84) * k / (22 if m.lod == 0 else 9) for k in range(23 if m.lod == 0 else 10)]; g = 1. if m.lod == 0 else .6
                for k, z in enumerate(Z_):
                    w = f(z); t = (z - 5.84) / 25; j = lambda: g * r.uniform(0, .05 + .13 * t + (.10 if k % 3 == 1 else 0)); q = lambda: .06 + g * r.uniform(.02, .20 + .12 * t); a, b, c_, d, e, h, i_, l = (q() for _ in range(8)); u, v, x_, y_ = j(), j(), j(), j()
                    H.append([(-w + a + y_, -w + u, z), (w - b - v, -w + u, z), (w - v, -w + c_ + u, z), (w - v, w - d - x_, z), (w - e - v, w - x_, z), (-w + h + y_, w - x_, z), (-w + y_, w - i_ - x_, z), (-w + y_, -w + l + u, z)])
            m.loft(H, 'orme'); c = (.12, -.08, 31.9 if hal != '1890' else 31.6)
            for i in range(len(H[-1])): m.poly([H[-1][i], H[-1][(i + 1) % len(H[-1])], c], 'orme')
    return 32. - gomulu
