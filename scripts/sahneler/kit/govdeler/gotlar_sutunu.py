"""Gotlar Sütunu: ortak gövde (330 seçeneği / 1453 / 1890). Orijin eksen, z = 0 en alt basamağın altı; 18,5 m (Wikipedia). Alt ölçüler Gülhane fotoğraflarından oranla (±%5).
kur(m, hal='1453', heykel=None): hal '330' temiz mermer ve kapalı derzler; '1453' yaşlanmış; '1890' yaşlı ve köşeleri kırık. heykel(m): tepedeki heykel varsa (yalnız 330 seçeneği), yerel orijin abaküs üstü (z = H)."""
from ist3d import *
H, Z_KAIDE, Z_SUTUN, Z_GOVDE, Z_BASLIK = 18.5, .84, 4.30, 5.26, 16.55
RA, RU = .73, .60
SQ = ((-1, -1), (1, -1), (1, 1), (-1, 1))
OVER = {'gm-330': ('mermer', dict(renk='#E8E5DC', damar='#B9B7B0')), 'gm-1453': ('mermer', dict(renk='#DAD5C8', damar='#98958C')), 'gm-1890': ('mermer', dict(renk='#CFCABD', damar='#8B887F')),
        'gk-330': ('mermer', dict(renk='#E8E5DC', damar='#B9B7B0')), 'gk-1453': ('mermer', dict(renk='#BDB8AA', damar='#7F7C73')), 'gk-1890': ('mermer', dict(renk='#A19D91', damar='#6B6861'))}      # gk: yağmur kiriyle koyulaşan başlık

def _yaprak(m, mt, rt, z, L, w, out):
    """Akantus yaprağı: orta damarı kabarık, kenarı dilimli, ucu öne kıvrık. +X dışa bakar."""
    G = ((0, .80, 0), (.13, 1.02, .02), (.21, .80, .03), (.36, 1.10, .06), (.45, .84, .09), (.60, 1.02, .16), (.69, .76, .24), (.84, .84, .42), (.95, .60, .66), (.99, .46, .86), (.88, .22, 1.02))
    K = [[((1.03 + o * out + e) * rt, y * ww * w, z + t * L) for y, e in ((-1, -.02), (-.5, .055), (0, .10), (.5, .055), (1, -.02))] for t, ww, o in G]
    for A, B in zip(K, K[1:]):
        for j in range(4): m.poly([A[j], A[j + 1], B[j + 1], B[j]], mt)
    for A, q in ((K[9], .97), (K[7], .84)): m.poly([A[4], (rt * 1.03, A[4][1], z + L * q), (rt * 1.03, A[0][1], z + L * q), A[0]][::-1], mt)
    for j, sg in ((0, -1), (4, 1)):
        T = [(rt * .99, K[0][j][1], z)] + [K[k][j] for k in (0, 1, 3, 5, 7)] + [(rt * 1.0, K[7][j][1], z + L * .84)]; m.fill(T if sg < 0 else T[::-1], mt)

def _baslik(m, mt, z0, z1, rt, kirik):
    """Geniş yapraklı Korint başlığı; dört köşesi ileri fırlayan, kenarları derin içbükey abaküs."""
    h = z1 - z0; za = z1 - h * .13; A = 1.42
    if m.lod: 
        if m.lod == 1: m.torna([(rt, z0), (rt * 1.05, z0 + h * .5), (rt * 1.5, za)], 10, mt)
        else: m.loft([[(x * rt * .8, y * rt * .8, z0) for x, y in SQ], [(x * A * .66, y * A * .66, za) for x, y in SQ]], mt)
        m.kutu(0, 0, za, A * 1.5, A * 1.5, z1 - za, mt, alt=True); return
    m.torna([(rt * 1.0, z0), (rt * 1.12, z0 + .05), (rt * 1.12, z0 + .11), (rt * .98, z0 + .15), (rt * 1.02, z0 + h * .5), (rt * 1.34, za)], 20, mt)
    for of, a, b, w, out in ((0, .09, .47, .41, .30), (22.5, .28, .74, .37, .42)):
        for i in range(8):
            with m.at(rot=of + 45 * i): _yaprak(m, mt, rt, z0 + h * a, h * (b - a), w * rt, out)
    for i in range(4):                                     # köşe sarmalları: abaküs ucuna uzanan kalın dil + göz
        k = 1. if i not in kirik else .62
        with m.at(rot=45 + 90 * i):
            q = rt * 1.05 + (A * 1.16 - rt * 1.05) * k; w = rt * .15; K = lambda r, zz, e: [(r, -w, zz), (r, w, zz), (r - e * .25, w, zz + e), (r - e * .25, -w, zz + e)]
            m.loft([K(rt * 1.0, z0 + h * .55, h * .13), K(rt + (q - rt) * .55, z0 + h * .69, h * .11), K(q, za - h * .13, h * .13)], mt, ust=True)
            if k == 1:
                R = h * .095; c = [(q - .02 + R * cos(TAU * j / 8), za - h * .11 + R * sin(TAU * j / 8)) for j in range(8)]; e = w * 1.35; m.fill([(x, -e, z) for x, z in c], mt); m.fill([(x, e, z) for x, z in c[::-1]], mt)
                for j in range(8): (x0, a0), (x1, a1) = c[j], c[(j + 1) % 8]; m.poly([(x0, -e, a0), (x0, e, a0), (x1, e, a1), (x1, -e, a1)], mt)
    U = []                                                # abaküs çevresi
    for i in range(4):
        a = pi / 4 + pi / 2 * i; f = 1. if i not in kirik else .80; R = A * 1.22 * f; t = .13 / R
        U += [(R * cos(a - t), R * sin(a - t)), (R * cos(a + t), R * sin(a + t))]
        for d, rr in ((.13, .98), (.36, .77), (.60, .69), (pi / 4, .67), (pi / 2 - .60, .69), (pi / 2 - .36, .77), (pi / 2 - .13, .98)): U.append((A * 1.02 * rr * cos(a + d), A * 1.02 * rr * sin(a + d)))
    al = [(x * .93, y * .93, za) for x, y in U]; m.fill(al[::-1], mt); m.loft([al, [(x * .97, y * .97, za + (z1 - za) * .45) for x, y in U], [(x, y, za + (z1 - za) * .55) for x, y in U], [(x, y, z1) for x, y in U]], mt); m.fill([(x, y, z1) for x, y in U], mt)
    for i in range(4):                                     # abaküs ortasındaki rozet
        with m.at(rot=90 * i): x = A * 1.02 * .67; m.loft([[(x - .16, -.12, za - .1), (x - .16, .12, za - .1), (x - .16, .16, z1 - .02), (x - .16, -.16, z1 - .02)][::1], [(x + .1, -.08, za), (x + .1, .08, za), (x + .1, .10, z1 - .08), (x + .1, -.10, z1 - .08)]], mt, ust=True)

def kur(m, hal='1453', heykel=None, gomulu=0.):
    mt = 'gm-' + hal; mk = 'gk-' + hal; [m.over.setdefault(k, OVER[k]) for k in (mt, mk)]; kirik = {'330': (), '1453': (2,), '1890': (2,)}[hal]
    with m.at(0, 0, -gomulu):
        with m.part('basamaklar'):
            for i, w in enumerate((4.6, 3.8, 3.15)):
                if m.lod < 2 or i == 0: (m.pahli if m.lod == 0 else m.kutu)(0, 0, .28 * i, w, w, .28 if m.lod < 2 else Z_KAIDE, mt)
            if m.lod < 2: m.poly([(a * 2.3, b * 2.3, 0) for a, b in SQ[::-1]], mt)
        with m.part('kaide'):
            a = 1.14; K = [(x * a, y * a) for x, y in SQ]
            if m.lod == 2: m.kutu(0, 0, Z_KAIDE, 2.5, 2.5, Z_SUTUN - Z_KAIDE, mt)
            else:
                m.box(-a, -a, Z_KAIDE, a, a, Z_SUTUN - .02, mt, ust=False); m.silme(K, Z_KAIDE, [(.26, 0), (.26, .24), (.20, .28), (.03, .50), (0, .52)], mt)
                m.silme(K, Z_SUTUN - .52, [(0, 0), (.03, .04), (.08, .10), (.20, .22), (.24, .24), (.24, .44), (.18, .50), (-.2, .52)], mt)
        with m.part('sutun'):
            if m.lod == 2: m.torna([(1.0, Z_SUTUN), (RA, Z_GOVDE), (RU, Z_BASLIK)], 6, mt, en_az=6)
            else:
                m.kutu(0, 0, Z_SUTUN, 2.06, 2.06, .26, mt)
                with m.at(0, 0, Z_SUTUN): m.torna([(.98, .26), (1.02, .33), (1.02, .42), (.97, .48), (.84, .52), (.81, .62), (.86, .68), (.89, .74), (.86, .80), (.79, .83), (.79, .88), (RA, .96)], 28, mt, en_az=10)
                g = Z_BASLIK - Z_GOVDE; m.torna([(RA, Z_GOVDE), (RA * .985, Z_GOVDE + g * .33), (RA * .93, Z_GOVDE + g * .67), (RU, Z_BASLIK - .10), (RU * 1.05, Z_BASLIK - .06), (RU * 1.05, Z_BASLIK)], 28, mt, en_az=10)
        with m.part('baslik'): _baslik(m, mk, Z_BASLIK, H, RU, kirik)
        if heykel:
            with m.part('heykel'), m.at(0, 0, H): heykel(m)
    return H - gomulu
