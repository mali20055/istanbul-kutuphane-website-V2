"""Theodosius Dikilitaşı: ortak gövde (1453 / 1890). Orijin eksen, z = 0 anıtın basamak altı. Toplam ~25,6 m (Bardill/Wikipedia), dikilitaş 18,54 m.
kur(m, hal): '1890' anıtın çukurunu ve demir parmaklığı KOYMAZ (sahne eki). gomulu=x: alt x metre toprağa iner."""
from _kabartma import *
from ist3d import *
OVER = {'dik-tas': ('hiyeroglif', {}), 'granit-pembe': ('granit-pembe', dict(renk='#9B8276', b1='#BBA79C')), 'friz': ('figur-friz', dict(sira=1, seed=11)), 'friz-2': ('figur-friz', dict(sira=2, seed=12)), 'tm': ('mermer-yasli-duz', dict(renk='#D5CCBB'))}
def govde_yuz(m, a0, a1, z0, z1, mat, uw, kay=0., bol=1):
    """Kesik piramidin dört yüzü; uv yatayda kenara sığdırılır (uw: doku eni), düşeyde metre."""
    for i in range(4):
        with m.at(rot=90 * i):
            for k in range(bol):
                t0, t1 = k / bol, (k + 1) / bol; p, q = a0 + (a1 - a0) * t0, a0 + (a1 - a0) * t1; y0, y1 = z0 + (z1 - z0) * t0, z0 + (z1 - z0) * t1; v = kay * i
                m.poly([(-p, -p, y0), (p, -p, y0), (q, -q, y1), (-q, -q, y1)], mat, [(0, y0 + v), (uw, y0 + v), (uw, y1 + v), (0, y1 + v)])
SQ = ((-1, -1), (1, -1), (1, 1), (-1, 1))
def kur(m, hal='1453', gomulu=0.):
    import _bizans                                                     # mermer-yasli-duz tanımı
    for k, v in OVER.items(): m.over.setdefault(k, v)
    with m.at(0, 0, -gomulu):
        with m.part('basamaklar'):
            for i, (w, z0, z1) in enumerate(((6.2, 0, .35), (5.3, .35, .7), (4.5, .7, 1.05))):
                if m.lod < 2 or i == 0: (m.pahli if m.lod == 0 else m.kutu)(0, 0, z0, w, w, z1 - z0 if m.lod < 2 else 1.05, 'tm')
        with m.part('kaide-alt'):
            a = 1.82; m.kutu(0, 0, 1.05, 2 * a, 2 * a, 2.15, 'tm', ust=m.lod == 2)
            if m.lod < 2:
                K = [(x * a, y * a) for x, y in SQ]; m.silme(K, 1.05, [(.16, 0), (.16, .22), (.04, .34), (0, .36)], 'tm'); m.silme(K, 3.0, [(0, 0), (.05, .06), (.12, .16), (.14, .20), (.14, .32), (.0, .34)], 'tm'); m.poly([(x * a, y * a, 3.34) for x, y in SQ], 'tm')
                for i in range(4):
                    with m.at(rot=90 * i): m.poly([(-1.5, -a - .012, 1.55), (1.5, -a - .012, 1.55), (1.5, -a - .012, 2.85), (-1.5, -a - .012, 2.85)], 'friz', [(i * 2.1, 0), (i * 2.1 + 2.6, 0), (i * 2.1 + 2.6, 2), (i * 2.1, 2)])
        with m.part('kaide-ust'):
            b = 1.52; zb, zt = 3.34, 5.95; m.kutu(0, 0, zb, 2 * b, 2 * b, zt - zb, 'tm')
            if m.lod < 2:
                for i in range(4):
                    with m.at(rot=90 * i):
                        m.poly([(-b, -b - .01, zb), (b, -b - .01, zb), (b, -b - .01, zt - .25), (-b, -b - .01, zt - .25)], 'friz-2', [(i * 3.04, 0), (i * 3.04 + 3.04, 0), (i * 3.04 + 3.04, 2.), (i * 3.04, 2.)])
                        if m.lod == 0:                                  # imparator locası (kathisma) çerçevesi
                            m.box(-.62, -b - .10, 4.55, .62, -b, 4.63, 'tm', alt=True); m.box(-.62, -b - .10, 5.52, .62, -b, 5.60, 'tm', alt=True)
                            for s in (-1, 1): m.box(s * .56 - .06, -b - .09, 4.63, s * .56 + .06, -b, 5.52, 'tm')
                m.silme([(x * b, y * b) for x, y in SQ], zt - .22, [(0, 0), (.08, .06), (.08, .2), (0, .22)], 'tm')
        with m.part('tunc-kupler'):
            if m.lod < 2:
                for x, y in SQ: m.kutu(x * .92, y * .92, zt, .46, .46, .52, 'tunc', ust=False)
            else: m.kutu(0, 0, zt, 1.9, 1.9, .52, 'tunc', ust=False)
        with m.part('dikilitas'):
            z0 = zt + .52; z1 = z0 + 16.55; a0, a1 = 1.225, .90; govde_yuz(m, a0, a1, z0, z1, 'dik-tas', 2.2, 1.3, 1); m.poly([(x * a0, y * a0, z0) for x, y in SQ][::-1], 'granit-pembe')
            zu = z1 + 1.99
            for i in range(4): (x, y), (u, v) = SQ[i], SQ[(i + 1) % 4]; m.poly([(x * a1, y * a1, z1), (u * a1, v * a1, z1), (0, 0, zu)], 'granit-pembe')
    return zu - gomulu
