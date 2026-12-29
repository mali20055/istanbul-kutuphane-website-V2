"""Galata Köprüsü sahnesi, 1880'ler. Üçüncü köprü (Wells, 1875; 480 × 14 m, 24 demir duba) 12 dilim hâlinde, köprüye bitişik yüzer vapur iskelesi,
kapısı açılmış Şirket-i Hayriye vapuru, tahsildarın beyaz önlüğü.
Eksen sahneninkidir: x = sahnenin X'i (+ Boğaz, − iç Haliç), y = −Z (+ Karaköy, − Eminönü). Köprü ve vapur biçimi istanbul-3d deposundaki
4-dersaadet-1890/galata-koprusu ve sirket-i-hayriye-vapuru üretiminden uyarlanmıştır (ölçü, duba, korkuluk, gişe, lamba aynı)."""
import sys; sys.dont_write_bytecode = True
from pathlib import Path; sys.path[:0] = [str(Path(__file__).resolve().parent)]
from _kit_doku import *
import _vapur
from coklu import uret

L, W, K, BO = 480., 7., 4.3, .18
# Korkuluğun kesildiği yerler: (yan, baş) → köprü başından boy;  baş −1 = Eminönü (y −240), +1 = Karaköy. Yan +1 = Boğaz tarafı
ACIK = {(1, -1): 7., (-1, -1): 17., (1, 1): 7., (-1, 1): 31.}
INIS = (-162., -157.9)      # vapur iskelesine inen sahanlığın köprüye açıldığı yer (yan +1)
def kot(y): return 3.1 + 2.5 * cos(pi * y / L) ** 1.5 if abs(y) < L / 2 else 3.1

MZ = dict(kir=('kiremit-alaturka', dict(renk='#96604A')), bez=('siva', dict(renk='#C9BFA6', leke=.06)), tahta2=('ahsap-boyali', dict(renk='#7E8576')), kalas=('ahsap-gri', dict(renk='#8A7C6B')), kaldirim=('ahsap-gri', dict(renk='#9A8C7A')), bordur=('ahsap-duz', dict(renk='#6E604E')), demir=('demir', dict(renk='#33342F')), duba=('demir-boyali', dict(renk='#3A3734')), korkuluk=('demir-boyali', dict(renk='#8F8D80')), fener=('p-cam', dict(cerceve='#2B2E2C', cam='#C9C2A4', nx=1, ny=1)), cam=('p-cam-4', dict(cerceve='#5A6855', cam='#1C2023', nx=2, ny=2)), tahta=('ahsap-boyali', dict(renk='#DAD4C4')), pervaz=('ahsap-duz', dict(renk='#5A6855')), kapi=('k-ahsap', dict(renk='#5A6855')), yesil=('ahsap-boyali', dict(renk='#50665A')), saat=('stuko', dict(renk='#E9E4D4')), halat=('bez', dict(renk='#7C6B4C')))
MZ['kafes-k'] = ('kafes', dict(renk='#8F8D80', cam='#5A5A52', n=6)); MZ['duba-ust'] = ('demir', dict(renk='#4A4640'))
class O(Op):
    def __init__(s, *a, nmax=6, **k): super().__init__(*a, **k)

def serit(m, a, b, w, t, mat, iki=True):
    d = Vector((0, b[1] - a[1], b[2] - a[2])).normalized(); n = Vector((0, -d.z, d.y)) * w / 2; q = [Vector(a) - n, Vector(b) - n, Vector(b) + n, Vector(a) + n]
    for s in ((1, -1) if iki else (1,)):
        p = [v + Vector((s * t / 2, 0, 0)) for v in q]; m.poly(p if s > 0 else p[::-1], mat, [(0, 0), (w * 6, 0), (w * 6, w), (0, w)])
def duba(m, y, uzun=20., en=6.2):
    l = m.lod; z = kot(y) - .75; h = 1.15; u = uzun / 2; b = en / 2
    with m.at(0, y):
        G = [(-u, 0), (-u + 2.6, -b * .8), (-u + 5, -b), (u - 5, -b), (u - 2.6, -b * .8), (u, 0), (u - 2.6, b * .8), (u - 5, b), (-u + 5, b), (-u + 2.6, b * .8)] if l == 0 else [(-u, 0), (-u + 3.5, -b), (u - 3.5, -b), (u, 0), (u - 3.5, b), (-u + 3.5, b)] if l == 1 else dikd(-u, -b, u, b)
        m.loft([[(x * .94, yy * .85, -1.6) for x, yy in G], [(x, yy, -.3) for x, yy in G], [(x, yy, h) for x, yy in G]] if l == 0 else [[(x, yy, -1.2) for x, yy in G], [(x, yy, h) for x, yy in G]], 'duba', alt=l == 2); m.fill([(*p, h) for p in G], 'duba-ust')
        if l == 0:
            m.loft([[(x, yy, .72) for x, yy in G], [(x * 1.012, yy * 1.05, .75) for x, yy in G], [(x * 1.012, yy * 1.05, .92) for x, yy in G], [(x, yy, .95) for x, yy in G]], 'duba')
            for s in (-1, 1):
                if not (s > 0 and -165 < y < -115): m.kutu(s * (u - 2.6), 0, h, .3, .9, .5, 'demir')
        if l < 2:
            for x in ((-5.6, 0, 5.6) if l == 0 else (-5.6, 5.6)):
                for yy in (-2.2, 2.2): m.box(x - .14, yy - .14, h, x + .14, yy + .14, z, 'demir', ust=False)
                if l == 0: serit(m, (x, -2.2, h + .1), (x, 2.2, z - .1), .14, .04, 'demir'); serit(m, (x, 2.2, h + .1), (x, -2.2, z - .1), .14, .04, 'demir')
        if l == 0:
            for yy in (-2.2, 2.2): m.box(-6.6, yy - .16, z - .12, 6.6, yy + .16, z + .22, 'demir', alt=True)
def lamba(m, x, y, s):
    z = kot(y) + BO
    with m.at(x, y, z):
        if m.lod == 2: return
        if m.lod == 1: m.box(-.06, -.06, 0, .06, .06, 4.1, 'demir'); m.kutu(0, 0, 3.6, .36, .36, .6, 'fener'); return
        m.torna([(.17, 1.1), (.14, 1.3), (.06, 1.6), (.05, 3.35), (.13, 3.5), (.09, 3.6)], 7, 'demir', en_az=6); m.loft([[(a * .13, b * .13, 3.6) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(a * .22, b * .22, 4.1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]], 'fener'); m.piramit(dikd(-.25, -.25, .25, .25), 4.1, .3, 'demir'); m.box(-.4, -.02, 3.42, .4, .02, 3.47, 'demir', alt=True)
def gise(m, x, y, s):
    """Mürüriye kulübesi: beyaz boyalı tahta, kırma çatı, camlı ön."""
    with m.at(x, y, kot(y) + BO, 90 * s):
        m.box(-1.25, -.95, 0, 1.25, .95, .12, 'kalas'); P = dikd(-1.1, -.8, 1.1, .8)
        m.cevre(P, .12, 2.65, 'tahta', {0: [O(1.1, .85, 1.1, 1.05, 'dik', derin=.08, dolgu='cam', cerceve=('pervaz', .1, .03))], 1: [O(.8, 0, .8, 2., 'dik', derin=.06, dolgu='kapi', cerceve=('pervaz', .1, .03))], 3: [O(.8, .85, .8, 1.05, 'dik', derin=.08, dolgu='cam', cerceve=('pervaz', .1, .03))]})
        m.kirma(-1.1, -.8, 1.1, .8, 2.65, .5, 'yesil', .5, alt_mat='pervaz')
        if m.lod == 0:
            m.box(-.65, -1.02, .95, .65, -.8, 1.0, 'pervaz', alt=True); m.torna([(.05, 3.1), (.08, 3.25), (.03, 3.4), (0, 3.7)], 6, 'pervaz')
            for i in range(9): a = -1.6 + 3.2 * i / 9; b = a + 3.2 / 9; m.poly([(a, -1.31, 2.67), ((a + b) / 2, -1.31, 2.5), (b, -1.31, 2.67)], 'pervaz')   # dilimli saçak
def baraka(m, w, d, h, tente=2.2, kapi=True, dam='kir', ren='tahta'):
    P = dikd(-w / 2, 0, w / 2, d); l = m.lod; n = max(1, round(w / 2.6)); e = w / n
    m.cevre(P, 0, h, ren, {0: [O(e * (i + .5), .0 if (kapi and i == n - 1) else .85, .95 if (kapi and i == n - 1) else e * .72, 2.1 if (kapi and i == n - 1) else 1.4, 'dik', derin=.35, dolgu='kapi' if (kapi and i == n - 1) else 'karanlik', cerceve=('pervaz', .1, .03)) for i in range(n)], 1: [O(d / 2, 1., .9, 1.1, 'dik', derin=.08, dolgu='cam', cerceve=('pervaz', .1, .03), uzakta=False)], 3: [O(d / 2, 1., .9, 1.1, 'dik', derin=.08, dolgu='cam', cerceve=('pervaz', .1, .03), uzakta=False)], 2: [O(w / 2, 1., .9, 1.1, 'dik', derin=.08, dolgu='cam', cerceve=('pervaz', .1, .03), uzakta=False)]})
    m.kirma(-w / 2, 0, w / 2, d, h, .5, dam, .45, .1, 'pervaz')
    if tente and l < 2:
        x0, x1, z0, z1 = -w / 2 + .1, w / 2 - .1, h - .15, h - .75; k = 4 if l == 0 else 1; F = [(-tente * t, z0 + (z1 - z0) * t - .14 * 4 * t * (1 - t)) for t in [i / k for i in range(k + 1)]]
        for (a, za), (b, zb) in zip(F, F[1:]): m.poly([(x0, b, zb), (x1, b, zb), (x1, a, za), (x0, a, za)], 'bez'); m.poly([(x0, a, za - .02), (x1, a, za - .02), (x1, b, zb - .02), (x0, b, zb - .02)], 'bez')
        m.poly([(x0, -tente, z1 - .25), (x1, -tente, z1 - .25), (x1, -tente, z1), (x0, -tente, z1)], 'bez'); m.poly([(x1, -tente + .01, z1 - .25), (x0, -tente + .01, z1 - .25), (x0, -tente + .01, z1), (x1, -tente + .01, z1)], 'bez')
        if l == 0:
            for x in (x0 + .1, (x0 + x1) / 2, x1 - .1): m.boru([(x, -tente + .05, 0), (x, -tente + .05, z1)], .04, 'bordur', n=4)
            for i in range(n):
                if kapi and i == n - 1: continue
                x = -w / 2 + e * (i + .5); m.box(x - e * .4, -.55, .62, x + e * .4, 0, .72, 'pervaz', alt=True)
                for j in range(3): xx = x - e * .28 + j * e * .28; m.kutu(xx, -.95 - .1 * (j % 2), 0, .5, .4, .32 + .12 * (j == 1), 'bordur')
    if l == 0: m.torna([(.09, h + .2), (.09, h + d * .25 + .7), (.13, h + d * .25 + .75), (0, h + d * .25 + .9)], 5, 'demir', en_az=5)
def yan_platform(m, x0, x1, y0, y1, z):
    m.box(x0, y0, z - .4, x1, y1, z, 'bordur', alt=True, mat_ust='kalas')
    if m.lod == 0:
        ny = max(2, round((y1 - y0) / 4.5))
        for i in range(ny + 1):
            for x in (x0 + .3, x1 - .3): m.boru([(x, y0 + .3 + (y1 - y0 - .6) * i / ny, -2.), (x, y0 + .3 + (y1 - y0 - .6) * i / ny, z - .4)], .16, 'bordur', n=5)
def korkuluklar(m, y0, y1, l):
    adim = 480 / 144 if l == 0 else 10; h = 1.12; i0, i1 = round((y0 + 240) / adim), round((y1 + 240) / adim)
    for s in (-1, 1):
        x = s * (W - .12)
        for y in INIS:
            if s > 0 and l == 0 and y0 <= y < y1: m.box(x - .1, y - .1, kot(y) + BO, x + .1, y + .1, kot(y) + BO + 1.35, 'korkuluk'); m.piramit(dikd(x - .13, y - .13, x + .13, y + .13), kot(y) + BO + 1.35, .14, 'korkuluk')
        for i in range(i0, i1):
            a, b = -240 + i * adim, -240 + (i + 1) * adim
            if s > 0:                                      # iskele sahanlığının ağzı
                if a >= INIS[0] - .1 and b <= INIS[1] + .1 or (a < INIS[0] < b and b < INIS[1]) or (a > INIS[0] and a < INIS[1] < b):
                    if a < INIS[0] - .2: b = INIS[0]
                    elif b > INIS[1] + .2: a = INIS[1]
                    else: continue
                elif a <= INIS[0] and b >= INIS[1]: continue
            za, zb = kot(a) + BO, kot(b) + BO
            if b < -240 + ACIK[(s, -1)] + .1 or a > 240 - ACIK[(s, 1)] - .1: continue
            if l == 2: q = [(x, a, za - BO), (x, b, zb - BO), (x, b, zb + h), (x, a, za + h)]; m.poly(q, 'korkuluk'); m.poly([(x - .08, yy, z) for _, yy, z in q][::-1], 'korkuluk'); continue
            if l == 0: m.box(x - .09, a - .09, za, x + .09, a + .09, za + h + .1, 'korkuluk'); m.piramit(dikd(x - .11, a - .11, x + .11, a + .11), za + h + .1, .1, 'korkuluk')
            for z, t in ((h - .04, .1), (.1, .07)): serit(m, (x, a, za + z), (x, b, zb + z), t, .03, 'korkuluk')
            m.poly([(x - .07, a, za + h + .01), (x + .07, a, za + h + .01), (x + .07, b, zb + h + .01), (x - .07, b, zb + h + .01)], 'korkuluk')
            if l == 0:
                N = 4
                for j in range(N):
                    c, d = a + (b - a) * j / N, a + (b - a) * (j + 1) / N; zc, zd = kot(c) + BO, kot(d) + BO
                    serit(m, (x, c, zc + .13), (x, d, zd + h - .1), .05, .016, 'korkuluk'); serit(m, (x, c, zc + h - .1), (x, d, zd + .13), .05, .016, 'korkuluk')
            else: q = [(x, a, za + .15), (x, b, zb + .15), (x, b, zb + h - .1), (x, a, za + h - .1)]; m.poly(q, 'kafes-k', [(0, 0), (5, 0), (5, .5), (0, .5)]); m.poly([(c_ - .05, e_, g_) for c_, e_, g_ in q][::-1], 'kafes-k', [(0, .5), (5, .5), (5, 0), (0, 0)])

def dilim(y0, y1):
    def kur(m):
        m.over = dict(MZ); m.izgara = 0; l = m.lod; adim = 4 if l == 0 else 10 if l == 1 else 20; n = round((y1 - y0) / adim); Y = [y0 + (y1 - y0) * i / n for i in range(n + 1)]
        with m.part('tabliye'):
            for a, b in zip(Y, Y[1:]):
                za, zb = kot(a), kot(b); f = lambda x0, x1, d, mat, s=1: m.poly([(x0, a, za + d), (x1, a, za + d), (x1, b, zb + d), (x0, b, zb + d)][::s], mat, [(a, x0), (a, x1), (b, x1), (b, x0)][::s])
                f(-K, K, 0, 'kalas'); f(-W, -K, BO, 'kaldirim'); f(K, W, BO, 'kaldirim'); f(-W, W, -.55, 'kalas', -1)
                m.poly([(-K, a, za), (-K, b, zb), (-K, b, zb + BO), (-K, a, za + BO)], 'bordur'); m.poly([(K, a, za), (K, b, zb), (K, b, zb + BO), (K, a, za + BO)][::-1], 'bordur')
                for s in (-1, 1): q = [(s * W, a, za - .55), (s * W, b, zb - .55), (s * W, b, zb + BO), (s * W, a, za + BO)]; m.poly(q if s > 0 else q[::-1], 'demir')
            for s in (-1, 1):
                if (y0 if s < 0 else y1) == s * 240: z = kot(240); q = [(-W, s * 240, z - 1.6), (W, s * 240, z - 1.6), (W, s * 240, z), (-W, s * 240, z)]; m.poly(q if s < 0 else q[::-1], 'bordur')
        with m.part('makas'):
            if l < 2:
                for i in range(24):
                    c = -230 + 20 * i; a, b = c + 3., c + 17.
                    if i == 23 or not (y0 - .1 <= c < y1 - .1): continue
                    for x in (-6.2, 6.2):
                        za, zb = kot(a) - .62, kot(b) - .62; h = 1.05; serit(m, (x, a, za - h), (x, b, zb - h), .16, .03, 'demir')
                        if l == 0:
                            for j in range(6): t0, t1 = j / 6, (j + 1) / 6; serit(m, (x, a + (b - a) * t0, za + (zb - za) * t0 - (h if j % 2 == 0 else 0)), (x, a + (b - a) * t1, za + (zb - za) * t1 - (0 if j % 2 == 0 else h)), .11, .02, 'demir')
        with m.part('dubalar'):
            for i in range(24):
                if y0 <= -230 + 20 * i < y1: duba(m, -230 + 20 * i, 23. if i in (11, 12) else 20., 7.2 if i in (11, 12) else 6.2)
        with m.part('korkuluk'): korkuluklar(m, y0, y1, l)
        with m.part('lambalar'):
            for i in range(17):
                y = -230 + 28.75 * i
                if y0 <= y < y1 or y == y1 == 240:
                    for s in (-1, 1): lamba(m, s * (W - .12), y, s)
        with m.part('gise'):
            for y in (-235, 235):
                if y0 <= y < y1:
                    for s in (-1, 1): gise(m, s * (W - 1.35), y, s)
        with m.part('bas-dukkanlari'):
            zk = kot(240)
            for s, B in ((1, ((-1, 8., 5.2, 3.0, 'tahta'), (-1, 6.4, 4.6, 2.8, 'tahta2'), (-1, 9.2, 5.2, 3.1, 'tahta2'), (1, 5.2, 4.8, 3.1, 'tahta'))), (-1, ((1, 5.6, 5., 3.2, 'tahta'), (-1, 8.6, 5.2, 3., 'tahta2'), (-1, 6.6, 4.6, 2.9, 'tahta')))):
                if (y1 if s > 0 else y0) != s * 240: continue
                for yan in (-1, 1):
                    D_ = [b for b in B if b[0] == yan]; T_ = sum(b[1] for b in D_) + .5 * len(D_); a = s * 240; b = a - s * (T_ + .6 + (6. if yan < 0 and s > 0 else 1.)); xa, xb = sorted((yan * W, yan * (W + 8.4)))
                    if l < 2: yan_platform(m, xa + (.05 if yan > 0 else 0), xb - (.05 if yan < 0 else 0), min(a, b), max(a, b), zk)
                    y = a - s * (6.3 if yan < 0 and s > 0 else 1.2)
                    for _, w, d, h, ren in D_:
                        c = y - s * w / 2; y -= s * (w + .5)
                        with m.at(yan * (W + 3.), c, zk if l < 2 else 2.9, 90 if yan > 0 else -90): baraka(m, w, d, h, 2.4, w > 6, 'kir', ren)
        if y1 == 240 and l < 2:
            with m.part('saat'), m.at(-W - .5, 237, kot(240)):
                m.torna([(.3, -3.), (.3, .1), (.12, .3), (.09, 3.1), (.2, 3.3)], 8, 'demir', en_az=5); m.box(-.42, -.24, 3.3, .42, .24, 4.25, 'demir', alt=True); m.piramit(dikd(-.5, -.32, .5, .32), 4.25, .35, 'demir')
                for r in (0, 180):
                    with m.at(rot=r): m.fill([(.36 * cos(TAU * i / 14), -.255, 3.78 + .36 * sin(TAU * i / 14)) for i in range(14)], 'saat')
        if l < 2:
            with m.part('acilir'):
                for y in (-20., 20.):
                    if y0 <= y < y1:
                        z = kot(y); m.box(-K, y - .45, z, K, y + .45, z + .035, 'duba-ust')
                        if l == 0:
                            for sx in (-1, 1):
                                with m.at(sx * 5.7, y * .8, kot(y) + BO): m.torna([(.38, 0), (.38, .1), (.2, .2), (.17, .7), (.3, .85), (.3, 1.), (0, 1.05)], 8, 'demir')
    return kur

# ─── yüzer vapur iskelesi: merkez (0, 0) → sahnede x 12,8, z 140; köprü −x yanında, vapur +x yanında ───
def iskele(m):
    m.over = {**MZ, 'guv': ('d-yalibaski', dict(renk='#9C8A70', koyu='#5E4F40', eski=.6, seed=9)), 'gov': ('ahsap-boyali', dict(renk='#2A2623')), 'perv': ('ahsap-duz', dict(renk='#4F6153')), 'krem': ('d-yalibaski', dict(renk='#D9CFB6', koyu='#7A6C56', eski=.18, boya=.9, seed=5)), 'p2': ('d-pencere', dict(cerceve='#4F6153', cam='#252B2C', nx=2, ny=2)), 'kapi2': ('d-kapi', dict(renk='#4F6153')), 'sac2': ('ahsap-duz', dict(renk='#C9BFA8')), 'tabla': ('ahsap-duz', dict(renk='#7E6A50'))}; m.izgara = 0
    H, w, z = 23., 5.5, 1.5; D = m.lod == 0; zi = kot(160) + BO
    with m.part('govde'):                                    # sac ve tahta duba
        G = [(-2.2, -H + 1.2), (w - .5, -H + 1.2), (w - .5, H - 1.2), (-2.2, H - 1.2)]
        m.loft([[(x, y, -.9) for x, y in G], [(x, y, z - .42) for x, y in G]], 'gov')
    with m.part('guverte'):
        n = 23 if D else 4
        for i in range(n): a, b = -H + 2 * H * i / n, -H + 2 * H * (i + 1) / n; m.poly([(-w, a, z), (w, a, z), (w, b, z), (-w, b, z)], 'guv', [(-w, a), (w, a), (w, b), (-w, b)])
        m.poly([(-w, H, z - .3), (w, H, z - .3), (w, -H, z - .3), (-w, -H, z - .3)], 'gov'); 
        for p, q in (((-w, -H), (w, -H)), ((w, -H), (w, H)), ((w, H), (-w, H)), ((-w, H), (-w, -H))): m.poly([(*p, z - .3), (*q, z - .3), (*q, z), (*p, z)], 'tabla')
        if D:
            for y in np.arange(-H + 1, H, 2.2): m.box(-2.6, y - .1, z - .5, w - .1, y + .1, z - .3, 'gov', alt=True)
            for y in np.arange(-H + 1.4, H, 3.0): m.box(w, y - .11, -.35, w + .16, y + .11, z + .02, 'tabla', alt=True)      # borda usturmaçaları
            m.box(w - .22, -H, z, w, 3.2, z + .13, 'tabla'); m.box(w - .22, 5.6, z, w, H, z + .13, 'tabla')      # kenar tahtası; vapurun yolcu kapısının önü açık
    kx0, kx1, ky0, ky1 = -4.9, -1.1, -9.5, 8.5; zs = z + 3.
    with m.part('salon'):
        L_ = ky1 - ky0; N = 7; e = L_ / N
        on = [Op(e * (i + .5), .0 if i in (1, 5) else .95, 1.25 if i in (1, 5) else 1.5, 2.25 if i in (1, 5) else 1.3, 'dik', derin=.1, dolgu='kapi2' if i in (1, 5) else 'p2', cerceve=('perv', .1, .03)) for i in range(N)]
        kisa = [Op(1.9, .95, 1.5, 1.3, 'dik', derin=.1, dolgu='p2', cerceve=('perv', .1, .03))]
        m.cevre(dikd(kx0, ky0, kx1, ky1), z, zs, 'krem', {1: on, 0: kisa, 2: kisa, 3: [Op(e * (i + .5), .95, 1.2, 1.3, 'dik', derin=.1, dolgu='p2', cerceve=('perv', .1, .03), uzakta=False) for i in range(N)]})
        x0, x1, y0, y1 = kx0 - .5, kx1 + 2.1, ky0 - .9, ky1 + .9; xm = (x0 + x1) / 2 - .3; zr = zs + 1.35; r = 2.6       # kırma çatı, vapur yanında geniş saçak
        A, B = (xm, y0 + r, zr), (xm, y1 - r, zr); a, b, c, d = (x0, y0, zs), (x1, y0, zs), (x1, y1, zs), (x0, y1, zs)
        m.poly([b, c, B, A], 'yesil', [(y0, 0), (y1, 0), (y1 - r, 3.2), (y0 + r, 3.2)]); m.poly([d, a, A, B], 'yesil', [(y0, 0), (y1, 0), (y1 - r, 3.2), (y0 + r, 3.2)]); m.poly([a, b, A], 'yesil', [(x0, 0), (x1, 0), (xm, 3)]); m.poly([c, d, B], 'yesil', [(x0, 0), (x1, 0), (xm, 3)])
        m.poly([(x0, y1, zs - .02), (x1, y1, zs - .02), (x1, y0, zs - .02), (x0, y0, zs - .02)], 'sac2')
        for p, q in ((a, b), (b, c), (c, d), (d, a)): m.poly([(p[0], p[1], zs - .2), (q[0], q[1], zs - .2), (q[0], q[1], zs + .02), (p[0], p[1], zs + .02)], 'perv'); m.poly([(q[0], q[1], zs - .2), (p[0], p[1], zs - .2), (p[0], p[1], zs + .02), (q[0], q[1], zs + .02)], 'perv')
        if D:
            for y in np.linspace(y0 + .3, y1 - .3, 7):       # saçak direkleri ve payandaları
                x = x1 - .25; m.box(x - .07, y - .07, z, x + .07, y + .07, zs, 'perv', ust=False)
                for s in (-1, 1): m.boru([(x, y, zs - .7), (x, y + s * .55, zs - .05)], .035, 'perv', n=4)
                m.boru([(x, y, zs - .7), (x - .6, y, zs - .05)], .035, 'perv', n=4)
            n = 44
            for i in range(n):                               # oymalı saçak tahtası
                p, q = y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n; m.poly([(x1 + .012, p, zs - .2), (x1 + .012, (p + q) / 2, zs - .36), (x1 + .012, q, zs - .2)], 'perv')
            for y in (-6.0, -.5, 3.2): m.box(kx1 + .06, y - .85, z + .42, kx1 + .5, y + .85, z + .48, 'tabla', alt=True); [m.box(kx1 + .1, y + t - .04, z, kx1 + .46, y + t + .04, z + .42, 'tabla') for t in (-.7, .7)]
            m.torna([(.05, zr - .05), (.12, zr + .2), (.04, zr + .4), (0, zr + .9)], 6, 'perv') if False else None
            for y in (A[1], B[1]):
                with m.at(xm, y, zr - .06): m.torna([(.06, 0), (.13, .2), (.05, .4), (0, .95)], 6, 'perv')
    with m.part('bilet'):                                    # bilet kulübesi, iskelenin Karaköy ucunda
        with m.at(-1.6, 15.5, z, 90):
            P = dikd(-1.3, -1.0, 1.3, 1.0); m.cevre(P, 0, 2.5, 'krem', {0: [Op(1.3, .9, 1.2, 1.0, 'dik', derin=.1, dolgu='karanlik', cerceve=('perv', .1, .03))], 1: [Op(1., 0, .8, 2., 'dik', derin=.06, dolgu='kapi2', cerceve=('perv', .1, .03))], 3: [Op(1., .9, .9, 1.1, 'dik', derin=.08, dolgu='p2', cerceve=('perv', .1, .03))]}); m.kirma(-1.3, -1., 1.3, 1., 2.5, .55, 'yesil', .5, .1, 'perv')
            if D: m.box(-.75, -1.25, .82, .75, -1.0, .88, 'perv', alt=True)
    with m.part('merdiven'):                                 # köprüden inen sahanlık ve basamaklar
        lx0, lx1, ly0, ly1 = -5.8, -3.2, -22., -17.9; m.box(lx0, ly0, zi - .22, lx1, ly1, zi, 'tabla', alt=True, mat_ust='kaldirim'); nb = 15; rh = (zi - z) / nb; dy = .30
        for i in range(1, nb):
            zz = zi - rh * i; y = ly1 + dy * (i - 1)
            m.poly([(-5.4, y, zz), (lx1, y, zz), (lx1, y + dy, zz), (-5.4, y + dy, zz)], 'kaldirim'); m.poly([(lx1, y, zz), (-5.4, y, zz), (-5.4, y, zz + rh), (lx1, y, zz + rh)], 'tabla')
        ye = ly1 + dy * (nb - 1); m.poly([(lx1, ye, z), (-5.4, ye, z), (-5.4, ye, z + rh), (lx1, ye, z + rh)], 'tabla')
        for x, s in ((-5.4, -1), (lx1, 1)):                  # limon kirişi
            for u in (0, .08):
                xx = x + s * u; q = [(xx, ly1, zi - .5), (xx, ye + .2, z - .02), (xx, ye + .2, z + .22), (xx, ly1, zi + .02)]; m.poly(q if (s > 0) == (u > 0) else q[::-1], 'tabla')
        if D:
            for x in (lx0 + .5, lx1 - .15):
                for y in (ly0 + .15, ly1 - .15): m.box(x - .09, y - .09, z, x + .09, y + .09, zi - .22, 'tabla', ust=False)
            def krk(p, q):                                   # eğimli demir korkuluk
                n = max(2, round(hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 1.1)); g = lambda t, h: (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t + h)
                m.boru([g(0, 1.0), g(1, 1.0)], .035, 'perv', n=5); m.boru([g(0, .5), g(1, .5)], .02, 'perv', n=4)
                for i in range(n + 1): m.boru([g(i / n, 0), g(i / n, 1.02)], .03, 'perv', n=4)
            krk((lx0 + .1, ly0 + .06, zi), (lx1 - .06, ly0 + .06, zi)); krk((lx1 - .06, ly0 + .06, zi), (lx1 - .06, ly1, zi)); krk((lx1 - .06, ly1, zi), (lx1 - .06, ye, z)); krk((-5.34, ly1, zi), (-5.34, ye, z)); krk((lx0 + .12, ly1 - .05, zi), (-5.34, ly1 - .05, zi))
    if D:
        with m.part('donanim'):
            for y in (-20.5, -11.5, 1.6, 11., 20.5):
                with m.at(w - .45, y, z): m.torna([(.2, 0), (.2, .05), (.12, .1), (.12, .4), (.2, .47), (.2, .54), (0, .6)], 10, 'demir')
            for y in (-13.4, 0.9, 13.4, 22.):
                with m.at(w - .75, y, z): m.torna([(.13, 0), (.13, .3), (.055, .45), (.045, 2.9), (.1, 3.0), (.07, 3.08)], 7, 'demir'); m.loft([[(a * .11, b * .11, 3.08) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(a * .19, b * .19, 3.5) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]], 'fener'); m.piramit(dikd(-.21, -.21, .21, .21), 3.5, .26, 'demir')
            for s in (-1, 1):                                # iki uçta korkuluk
                y = s * (H - .12); xs = np.linspace(-w + .1 if s > 0 else -3.0, w - .15, 9 if s > 0 else 7)
                for x in xs: m.box(x - .045, y - .045, z, x + .045, y + .045, z + 1.02, 'perv')
                for h in (.5, .95): m.box(xs[0], y - .03, z + h, xs[-1], y + .03, z + h + .07, 'perv', alt=True)
            for y in np.arange(9.8, 22.6, 1.6): m.box(-w + .08, y - .045, z, -w + .17, y + .045, z + 1.02, 'perv')
            for h in (.5, .95): m.box(-w + .09, 9.8, z + h, -w + .15, 22.8, z + h + .07, 'perv', alt=True)
            for x, y in ((4.3, -18.9), (4.3, 12.6)):
                for i in range(3):
                    with m.at(x, y, z + .06 * i): m.boru([((.30 - .03 * i) * cos(TAU * k / 12), (.30 - .03 * i) * sin(TAU * k / 12), .035) for k in range(13)], .035, 'halat', n=5)

def onluk(m):
    """Mürüriye tahsildarının beyaz önlüğü: omuzdan dize inen gömlek, kollar, düğme sırası, omuzdan çapraz kayışlı para çantası. Orijin gövde kemiği (yerden ~1,2 m)."""
    m.over = dict(onl=('bez', dict(renk='#EDE9DE', leke=.05)), deri=('ahsap-duz', dict(renk='#4A3222')), dugme=('demir', dict(renk='#5A5248'))); m.izgara = 0
    cy = .115; n = 22 if m.lod == 0 else 12                       # gövde ekseni kemiğin arkasında (Blender +Y)
    def halka(rx, ry, z, dal=0., f=7): return [((rx + dal * sin(f * a)) * cos(a), cy + (ry + dal * sin(f * a + .6)) * sin(a), z) for a in [TAU * i / n for i in range(n)]]
    with m.part('govde'):
        m.loft([halka(.288, .24, -.80, .018), halka(.274, .226, -.62, .014), halka(.254, .21, -.36, .008), halka(.243, .19, -.12, .003), halka(.25, .182, .05), halka(.259, .18, .17), halka(.222, .155, .265), halka(.10, .10, .325), halka(.085, .09, .33)], 'onl')
    with m.part('kollar'):
        for s in (-1, 1):
            Y = [(s * .235, cy + .0, .235, .085), (s * .285, cy + .005, .10, .082), (s * .305, cy + .01, -.05, .074), (s * .31, cy - .02, -.2, .068), (s * .31, cy - .06, -.33, .062)]; q = 9 if m.lod == 0 else 6
            R = [[(x + r * cos(TAU * i / q), y + r * sin(TAU * i / q), z) for i in range(q)] for x, y, z, r in Y][::-1]; m.loft(R, 'onl', alt=True, ust=True)
    with m.part('canta'):
        m.box(-.36, cy - .10, -.34, -.26, cy + .12, -.16, 'deri', alt=True)
        a, b = Vector((.13, cy - .16, .27)), Vector((-.27, cy - .13, -.18)); m.boru([tuple(a), (.0, cy - .222, .1), (-.14, cy - .225, -.05), tuple(b)], .016, 'deri', n=4); m.boru([(.13, cy + .10, .28), (0, cy + .205, .1), (-.14, cy + .215, -.05), (-.29, cy + .14, -.18)], .016, 'deri', n=4); m.boru([(.13, cy - .16, .27), (.135, cy - .02, .315), (.13, cy + .10, .28)], .016, 'deri', n=4)
        for i in range(6): m.kutu(0.004, cy - .197 - .008 * i * (i > 2), .2 - .1 * i, .022, .012, .022, 'dugme')

def tahta(m):
    """İskeleden vapura uzatılan geçiş tahtası: x boyunca 2,6 m, orijin üst yüzün ortası."""
    m.over = dict(thta=('ahsap-duz', dict(renk='#8A7456')), krs=('ahsap-duz', dict(renk='#5E4C36'))); m.izgara = 0
    for i in range(6): m.box(-1.3, -.93 + i * .31, -.06, 1.3, -.64 + i * .31, 0, 'thta', alt=True)
    for x in (-1.15, -.6, 0, .6, 1.15): m.box(x - .035, -.9, 0, x + .035, .9, .03, 'krs')
    for y in (-.95, .93): m.box(-1.3, y - .03, -.1, 1.3, y + .03, .05, 'krs', alt=True)

def direk(m):
    """Bayrak direği, 9 m, beyaz boyalı, tepesinde topuz."""
    m.over = dict(brd=('ahsap-boyali', dict(renk='#D8D2C2')), dem=('demir', dict(renk='#33342F'))); m.izgara = 0
    m.kutu(0, 0, 0, .34, .34, .5, 'dem'); m.torna([(.075, 0), (.07, 3), (.055, 6.5), (.04, 8.9), (.10, 8.95), (.10, 9.1), (0, 9.2)], 8, 'brd')

G_ = {'ust': ((40, -60, 34), (0, 0, 2), 40), 'yan': ((24, -26, 6.5), (0, -4, 3.6), 44)}
uret(__file__, [
    *[dict(id=f'd{i:02d}', ad=f'Galata Köprüsü dilimi {i + 1}/12 (Eminönü’nden Karaköy’e)', kur=dilim(-240 + 40 * i, -200 + 40 * i), butce=(9000, 1600, 400), gorus={'ust': ((30, -240 + 40 * i - 32, 22), (0, -220 + 40 * i, 3), 46), 'goz': ((2.4, -240 + 40 * i - 6, 5.4), (-1, -220 + 40 * i, 4.6), 52)}) for i in range(12)],
    dict(id='iskele', ad='Köprüye bitişik yüzer vapur iskelesi', kur=iskele, butce=(6000, 900, 300), gorus={'ust': ((26, -30, 17), (0, -2, 2), 44), 'goz': ((3.4, -20, 3.3), (-1.4, 4, 2.6), 56)}),
    dict(id='vapur', ad='Şirket-i Hayriye yandan çarklı vapuru, yolcu kapısı açık', kur=_vapur.kur, butce=(6000, 900, 300), su=0, ao=True, gorus=_vapur.GORUS),
    dict(id='tahta', ad='Vapura uzatılan geçiş tahtası', kur=tahta, butce=(400, 300, 300), gorus={'ust': ((2.4, -3, 2), (0, 0, 0), 40)}),
    dict(id='direk', ad='Bayrak direği', kur=direk, butce=(400, 300, 300), gorus={'ust': ((7, -9, 4), (0, 0, 4.6), 60)}),
    dict(id='onluk', ad='Tahsildar önlüğü', kur=onluk, butce=(1500, 500, 300), gorus={'on': ((.9, -2.2, .3), (0, .1, -.2), 34), 'arka': ((-1.2, 2.3, .3), (0, .1, -.2), 34)}),
])
