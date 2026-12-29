"""Şark Demiryolları (Chemins de fer Orientaux) yolcu lokomotifi: 2'B dıştan silindirli, üç dingilli tenderli.
Örnek: CO 101-116 (StEG ve Krauss, 1888-1894; kkStB 4 ve 5 benzeri). Genel tip belgeli, ayrıntı ve boya temsilî. Ön -X'e bakar, z=0 ray üstü, boy X'te."""
import sys
sys.dont_write_bytecode = True
from pathlib import Path
sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parents[1] / 'ciwl-vagon')]
from coklu import uret
from _ray import *

MAT = {'kazan': boya('#23292B', .33), 'govde': boya('#2B3B32', .36), 'alt': boya('#2B2724', .6), 'is': demir('#1F1D1B', .8), 'celik': demir('#8B857B', .38), 'pirinc': PIRINC, 'bakir': ('tunc', dict(renk='#9A5A38', leke='#7A4A30', px=256, rough=.35)),
       'kirmizi': boya('#6C231E', .45), 'jant': boya('#6A211D', .5), 'komur': ('moloz-kaba', dict(renk='#23211F', px=512, rough=.7)), 'ahsap': odun('#7C6E62'), 'fener-cam': LAMBA, 'karanlik': ('karanlik', {})}
R1, R2 = .90, .50; XB = (-3.75, -1.95); XT = (-.30, 2.30); ZK = 2.12; RK = .66     # teker, dingil yerleri, kazan ekseni ve yarıçapı

def bant(m, x, r, en=.05, mat='pirinc'):
    if m.lod < 2:
        with yatir(m, x - en / 2, 0, ZK, 'x'): m.torna([(r, 0), (r + .012, .004), (r + .012, en - .004), (r, en)], 32, mat, sade=.001)
def camurluk(m, x, r, y0, y1, a0=0, a1=180):
    n = 18 if m.lod == 0 else 8; A = [radians(a0 + (a1 - a0) * i / n) for i in range(n + 1)]; P = [(x + r * cos(a), R1 + r * sin(a)) for a in A]; P = [(a, max(b, 1.33)) for a, b in P]
    for (a, b), (c, d) in zip(P, P[1:]): m.poly([(c, y0, d), (a, y0, b), (a, y1, b), (c, y1, d)], 'govde')
    for y, s in ((y0, -1), (y1, 1)):
        q = [(a, y, b) for a, b in P]; m.fill(q if s < 0 else q[::-1], 'govde')
    if m.lod == 0:
        for y in (y0, y1): m.boru([(a, y, b + .004) for a, b in P], .014, 'pirinc', n=4)

def fener(m, x, y, z, s=1.):
    """Öne bakan yağ feneri."""
    with m.at(x, y, z, 0, s):
        m.box(-.13, -.11, 0, .10, .11, .26, 'kirmizi'); m.box(-.09, -.07, .26, .06, .07, .30, 'pirinc')
        with yatir(m, -.02, 0, .30, 'y'): pass
        m.torna([(.05, .30), (.05, .35), (.02, .38), (0, .38)], 8, 'pirinc', sade=.002)
        with yatir(m, -.13, 0, .13, 'x'): m.torna([(0, -.012), (.082, -.012)][::1], 14, 'fener-cam', sade=.001); m.torna([(.080, -.02), (.10, -.02), (.10, 0), (.08, 0)], 14, 'pirinc', sade=.001)
        if m.lod == 0: m.boru([(-.02, -.08, .34), (-.02, -.05, .44), (-.02, .05, .44), (-.02, .08, .34)], .008, 'pirinc', n=4)

def kule(m, x, taban, h, r):
    """Kubbeli buhar/kum hazneleri: pirinç şapkalı."""
    with m.at(x, 0, taban): m.torna([(r + .15, -.17), (r + .12, -.03), (r + .06, .03), (r + .015, .10), (r, .16), (r, h - .10)], 28, 'kazan', sade=.004); m.torna([(r + .02, h - .12), (r + .02, h - .06), (r - .02, h), (r * .72, h + r * .42), (r * .36, h + r * .58), (0, h + r * .62)], 28, 'pirinc', sade=.004)

def loko(m):
    m.over = MAT; k = m.lod
    # şasi
    for y in (.62, -.62): m.box(-4.55, y - .025, .62, 4.15, y + .025, 1.24, 'alt', alt=True)
    m.box(-4.62, -1.32, .74, -4.50, 1.32, 1.22, 'kirmizi', alt=True); tampon(m, -4.62, 1.02); m.box(4.05, -1.25, .78, 4.2, 1.25, 1.24, 'alt', alt=True)
    if k == 0:
        for y in (-.80, .80): m.boru([(-4.62, y, .74), (-4.70, y, .40), (-4.72, y, .16)], .035, 'alt', n=6)     # ray süpürgesi
    m.box(-4.60, -1.36, 1.24, 4.18, 1.36, 1.30, 'govde', alt=True)      # yürüme sahanlığı
    m.box(-4.60, -1.38, 1.19, 2.6, -1.35, 1.305, 'kirmizi', alt=True); m.box(-4.60, 1.35, 1.19, 2.6, 1.38, 1.305, 'kirmizi', alt=True)
    for x in XB: dingil(m, x, R2, parmak=10, govde='jant', n=26)
    for i, x in enumerate(XT): dingil(m, x, R1, parmak=18, govde='jant', n=40, denge=pi * .5)
    if k < 2:      # ön boji çatısı
        for y in (.98, -.98):
            a, b = sorted((y, y * .955)); m.box(-4.10, a, .42, -1.60, b, .60, 'alt', alt=True)
            for x in XB: m.kutu(x, y * 1.01, .37, .22, .12, .28, 'alt'); 
            m.boru([(-3.5, y, .74), (-2.85, y, .62), (-2.2, y, .74)], .03, 'alt', n=4)
    # silindirler, ileri geri çubuklar (krank aşağıda)
    kr = .30; a = radians(-62)
    for y in (1.13, -1.13):
        s = 1 if y > 0 else -1; f = 1 if s > 0 else -1; aa = a if s > 0 else a + pi / 2; ka = [(x + kr * cos(aa), R1 + kr * sin(aa)) for x in XT]
        with yatir(m, -3.32, y, .80, 'x'): m.torna([(0, 0), (.20, .0), (.27, .02), (.27, .10), (.245, .11), (.245, .76), (.27, .77), (.27, .85), (.20, .87), (0, .87)], 26, 'kazan', sade=.004); 
        if k < 2:
            with yatir(m, -3.34, y, .80, 'x'): m.torna([(0, -.02), (.10, -.018), (.16, .0), (.20, .02)], 20, 'pirinc', sade=.001)
            for q in (.10, .77):
                with yatir(m, -3.32 + q - .01, y, .80, 'x'): m.torna([(.271, 0), (.281, .004), (.281, .03), (.271, .034)], 26, 'pirinc', sade=.001)
        m.box(-3.22, y - .20, 1.02, -2.56, y + .20, 1.22, 'kazan')           # sürgü sandığı
        if k == 2: continue
        m.kutu(-1.98, y, .62, .05, .26, .40, 'alt'); zc = .80; cx = ka[0][0] - math.sqrt(1.55 ** 2 - (ka[0][1] - zc) ** 2)
        for z in (.70, .90): m.box(-2.45, y - .035, z - .02, -1.35, y + .035, z + .02, 'celik', alt=True)
        m.boru([(-2.5, y, zc), (cx, y, zc)], .028, 'celik', n=8); m.kutu(cx, y, zc - .08, .18, .13, .16, 'celik', alt=True)
        # ana kol ve biyel
        def kol(p, q, yy, h, mat='celik'):
            dx, dz = q[0] - p[0], q[1] - p[1]; l = math.hypot(dx, dz); nx, nz = -dz / l * h, dx / l * h; P = [(p[0] - nx, p[1] - nz), (q[0] - nx, q[1] - nz), (q[0] + nx, q[1] + nz), (p[0] + nx, p[1] + nz)]; y0, y1 = sorted((yy - .022, yy + .022))
            m.poly([(u, y0, v) for u, v in P], mat); m.poly([(u, y1, v) for u, v in P[::-1]], mat); m.poly([(P[3][0], y0, P[3][1]), (P[2][0], y0, P[2][1]), (P[2][0], y1, P[2][1]), (P[3][0], y1, P[3][1])][::-1][::-1], mat); m.poly([(P[0][0], y1, P[0][1]), (P[1][0], y1, P[1][1]), (P[1][0], y0, P[1][1]), (P[0][0], y0, P[0][1])], mat)
            for u, v in (p, q):
                with yatir(m, u, yy, v): m.torna([(0, -.045), (h * 1.75, -.045), (h * 1.75, .045), (0, .045)], 14, mat, sade=.002); m.torna([(0, .05 * f - .002), (.03, .05 * f - .002), (.03, .05 * f + .002), (0, .05 * f + .002)], 8, 'pirinc', sade=.001)
        kol((cx, zc), ka[0], y + .02 * f, .048); kol(ka[0], ka[1], y - .09 * f, .052)
        for (u, v), x in zip(ka, XT): kol((x, R1), (u, v), y - .19 * f, .075, 'jant')
        m.boru([(-2.56, y * .86, 1.12), (-1.2, y * .86, 1.10), (XT[0], y * .86, R1 + .22)], .022, 'celik', n=6)
        for x in (-4.35, 2.95): [m.box(x - .18, min(y * 1.02, y * 1.24), z, x + .18, max(y * 1.02, y * 1.24), z + .03, 'alt', alt=True) for z in (.42, .82)]; [m.box(x + q - .015, min(y * 1.02, y * 1.24), .42, x + q + .015, max(y * 1.02, y * 1.24), 1.24, 'alt') for q in (-.18, .18)]
    # kazan
    with yatir(m, -3.72, 0, ZK, 'x'): m.torna([(0, 0), (RK - .06, .0), (RK + .03, .03), (RK + .03, 1.10), (RK, 1.10)], 40, 'is', sade=.004)      # duman sandığı
    with yatir(m, -2.62, 0, ZK, 'x'): m.torna([(RK, 0), (RK, 3.95)], 40, 'kazan', sade=.004)
    with yatir(m, 1.33, 0, ZK, 'x'): m.torna([(RK, 0), (RK + .09, .03), (RK + .09, 1.38)], 40, 'kazan', sade=.004)                                      # ateş kutusu üstü
    for y in (RK + .085, -RK - .085): a_, b_ = sorted((y, y * .9)); m.box(1.36, a_, 1.30, 2.74, b_, ZK, 'kazan')
    for x in (-2.60, -1.62, -.55, .55, 1.28): bant(m, x, RK + .002)
    bant(m, 2.66, RK + .092, .07)
    # ön kapı
    with yatir(m, -3.72, 0, ZK - .02, 'x'): m.torna([(0, -.13), (.16, -.122), (.34, -.09), (.47, -.03), (.50, 0)], 32, 'is', sade=.002)
    if k < 2:
        with yatir(m, -3.72, 0, ZK - .02, 'x'): m.torna([(.50, -.002), (.51, -.03), (.545, -.03), (.555, 0)], 32, 'celik', sade=.001)
        with yatir(m, -3.88, 0, ZK - .02, 'x'): m.torna([(0, -.05), (.03, -.05), (.03, .06)], 8, 'celik', sade=.001)
        m.boru([(-3.93, .15 * cos(t), ZK - .02 + .15 * sin(t)) for t in [2 * pi * i / 14 for i in range(15)]], .014, 'celik', n=5); [m.boru([(-3.93, 0, ZK - .02), (-3.93, .15 * cos(t), ZK - .02 + .15 * sin(t))], .009, 'celik', n=4) for t in (.4, 2.5, 4.6)]
        for z in (-.22, .22): m.box(-3.845, .10, ZK - .05 + z, -3.77, .47, ZK + .01 + z, 'celik', alt=True)
    # baca: Avusturya usulü yukarı genişleyen, pirinç ağızlı
    with m.at(-3.18, 0, ZK + RK - .04): m.torna([(.34, -.03), (.26, .06), (.205, .16), (.19, .30), (.215, 1.12), (.22, 1.20)], 30, 'is', sade=.004); m.torna([(.22, 1.17), (.27, 1.20), (.285, 1.25), (.26, 1.30), (.20, 1.30), (.18, 1.10)], 30, 'bakir', sade=.004); m.torna([(.19, 1.12), (0, 1.12)][::1], 20, 'karanlik', sade=.001)
    kule(m, -1.62, ZK + RK - .02, .52, .27); kule(m, .30, ZK + RK - .02, .60, .33)
    if k < 2:
        with yatir(m, -1.40, 0, ZK + RK + .30, 'x'): m.torna([(.075, 0), (.075, 1.42)], 14, 'bakir', sade=.001)           # iki kubbeyi bağlayan boru
        for y in (.13, -.13):       # yaylı emniyet ventili ve düdük
            with m.at(1.72, y, ZK + RK + .07): m.torna([(.07, 0), (.06, .06), (.045, .08), (.045, .28), (.07, .30), (.07, .34), (0, .36)], 14, 'pirinc', sade=.001)
        with m.at(2.42, .0, ZK + RK + .07): m.torna([(.05, 0), (.02, .03), (.02, .16), (.055, .18), (.055, .20), (.045, .22), (.045, .36), (.02, .39), (0, .42)], 12, 'pirinc', sade=.001)
        for y in (RK + .20, -RK - .20):         # tırabzan ve besleme borusu
            m.boru([(-3.55, y * .96, ZK + .34), (-2.5, y, ZK + .34), (2.6, y, ZK + .34)], .018, 'pirinc', n=6)
            for x in (-3.4, -2.1, -.9, .4, 1.5): m.boru([(x, y * .80, ZK + .32), (x, y, ZK + .34)], .014, 'pirinc', n=5)
            m.boru([(-.2, y * .86, ZK - .30), (-.2, y * .88, ZK - .55), (1.0, y * .88, ZK - .62), (2.6, y * .88, ZK - .62)], .03, 'bakir', n=7)
    # tekerlek muhafazaları
    for y0, y1 in ((.62, .98), (-.98, -.62)):
        for x in XT: camurluk(m, x, R1 + .09, y0, y1)
    if k == 0:      # numara ve yapımcı levhası (yazısız pirinç)
        for y in (.985, -.985): m.kutu(XT[0], y, 1.50, .34, .02, .16, 'pirinc'); m.kutu(XT[1], y, 1.50, .28, .02, .20, 'pirinc')
    # makinist köşkü
    xa, xb = 2.72, 4.16; W = 1.36; T = 3.36
    for y in (W, -W):
        p, q = ((xa, y), (xb, y)) if y < 0 else ((xb, y), (xa, y)); L = xb - xa; u = lambda x: x - xa if y < 0 else xb - x
        m.duvar(p, q, 1.30, T, 'govde', [Op(u(3.16), 1.0, .52, .72, tip='basik', basik=.12, derin=.05, dolgu=None, cerceve=('pirinc', .03, .012)), Op(u(3.86), .92, .40, 1.0, tip='dik', derin=.05, dolgu=None)] if k < 2 else (), kalin=.05, arka=k == 0)
    on = [Op(W + q, 1.16, .44, .56, tip='yuvarlak', derin=.05, dolgu=None, cerceve=('pirinc', .035, .012)) for q in (-.98, .98)] if k < 2 else ()
    m.duvar((xa, W), (xa, -W), 1.30, T - .04, 'govde', on, kalin=.05, arka=k == 0, tepe=[(W - W * cos(pi * i / 8), T - .04 + .33 * sin(pi * i / 8)) for i in range(7, 0, -1)])
    n = 12 if k == 0 else 6; P = [((W + .10) * cos(pi * i / n), T - .02 + .34 * sin(pi * i / n)) for i in range(n + 1)]
    for a_, b_ in zip(P, P[1:]): m.poly([(xa - .22, *a_), (xa - .22, *b_), (xb + .42, *b_), (xb + .42, *a_)], 'is'); m.poly([(xa - .22, a_[0], a_[1] - .03), (xb + .42, a_[0], a_[1] - .03), (xb + .42, b_[0], b_[1] - .03), (xa - .22, b_[0], b_[1] - .03)], 'ahsap')
    for x, s in ((xb + .42, 1), (xa - .22, -1)):
        for a_, b_ in zip(P, P[1:]): q = [(x, a_[0], a_[1] - .035), (x, a_[0], a_[1] + .015), (x, b_[0], b_[1] + .015), (x, b_[0], b_[1] - .035)]; m.poly(q if s > 0 else q[::-1], 'alt')
    m.box(xa, -W + .03, 1.24, xb + .25, W - .03, 1.31, 'ahsap', alt=True)
    if k < 2:       # ocak arkası, kollar, göstergeler
        m.box(2.72, -.62, 1.31, 2.86, .62, 2.85, 'is'); [m.kutu(2.90, y, z, .02, .13, .13, 'pirinc') for y, z in ((-.3, 2.5), (.0, 2.62), (.3, 2.5))]; m.kutu(2.88, 0, 1.62, .04, .44, .34, 'alt'); m.boru([(2.88, 0, 2.38), (3.08, 0, 2.38), (3.10, -.28, 2.34)], .018, 'celik', n=5)
        m.boru([(2.88, .5, 1.5), (3.2, .62, 1.6), (3.3, .62, 2.25)], .02, 'celik', n=5); [m.boru([(2.9, y, 2.1), (2.96, y, 2.05), (2.96, y, 1.8)], .014, 'bakir', n=5) for y in (-.42, .42)]
        for y in (W + .03, -W - .03):
            for x in (3.62, 4.14): m.boru([(x, y * .99, 1.45), (x, y * 1.02, 1.5), (x, y * 1.02, 2.6), (x, y * .99, 2.65)], .015, 'pirinc', n=6)
            for q in (3.58, 4.15): m.box(q - .015, min(y * .86, y * .99), .45, q + .015, max(y * .86, y * .99), 1.26, 'alt')
            for z in (.45, .84): m.box(3.60, min(y, y * .85), z, 4.15, max(y, y * .85), z + .035, 'alt', alt=True)
    fener(m, -4.42, .86, 1.30); fener(m, -4.42, -.86, 1.30); fener(m, -3.45, 0, ZK + RK + .02, .9) if False else None
    tender(m)

def tender(m):
    k = m.lod; x0, x1 = 4.62, 9.55; W = 1.36
    for x in (5.45, 7.05, 8.65): dingil(m, x, .52, parmak=10, govde='jant', n=26)
    for y in (1.02, -1.02):
        a, b = sorted((y, y * .95)); m.box(x0, a, .62, x1, b, 1.16, 'alt', alt=True)
        if k < 2:
            for x in (5.45, 7.05, 8.65):
                m.kutu(x, y * 1.05, .40, .26, .14, .30, 'alt'); m.kutu(x, y * 1.12, .46, .14, .02, .14, 'celik')
                if k == 0:
                    for q in range(4): L = .52 - q * .1; m.boru([(x - L, y * 1.07, .92 - q * .03), (x, y * 1.07, .84 - q * .03), (x + L, y * 1.07, .92 - q * .03)], .016, 'alt', n=4)
    m.box(x0 - .02, -1.3, 1.14, x1, 1.3, 1.26, 'alt', alt=True); m.box(x1 - .02, -1.32, .76, x1 + .1, 1.32, 1.24, 'kirmizi', alt=True); tampon(m, x1 + .1, 1.02, ayna=True)
    m.box(x0 + .05, -W, 1.26, x1 - .02, W, 2.42, 'govde', ust=False)
    if k < 2:
        for y, s in ((-W, 1), (W, -1)):       # pirinç çerçeve çizgisi, üst silme
            for z0, z1, xa, xb in ((1.42, 1.44, x0 + .25, x1 - .25), (2.22, 2.24, x0 + .25, x1 - .25)): m.box(xa, min(y, y * 1.006), z0, xb, max(y, y * 1.006), z1, 'pirinc')
            for xa in (x0 + .25, x1 - .27): m.box(xa, min(y, y * 1.006), 1.42, xa + .02, max(y, y * 1.006), 2.24, 'pirinc')
            m.box(x0 + .05, min(y, y * 1.03), 2.38, x1 - .02, max(y, y * 1.03), 2.46, 'kirmizi', alt=True)
            m.boru([(x0 + .1, y * 1.02, 2.46), (x0 + .1, y * 1.02, 2.74), (x1 - .1, y * 1.02, 2.74), (x1 - .1, y * 1.02, 2.46)], .018, 'alt', n=5)
    # su deposu üstü ve kömür yığını
    m.poly([(x0 + .05, -W, 2.36), (x1 - .02, -W, 2.36), (x1 - .02, W, 2.36), (x0 + .05, W, 2.36)], 'alt'); nx, ny = (12, 7) if k == 0 else (6, 4) if k == 1 else (3, 2); rr = m.rng
    def H(i, j): u, v = i / nx, j / ny; e = min(1, 4 * v * (1 - v) * 1.5) * min(1, u * 5, (1 - u) * 4); return 2.34 + .52 * e + (rr.uniform(-.05, .05) if 0 < i < nx and 0 < j < ny else 0)
    G = [[(x0 + .35 + 3.1 * i / nx, -1.12 + 2.24 * j / ny, H(i, j)) for j in range(ny + 1)] for i in range(nx + 1)]
    for i in range(nx):
        for j in range(ny): m.poly([G[i][j], G[i + 1][j], G[i + 1][j + 1]], 'komur'); m.poly([G[i][j], G[i + 1][j + 1], G[i][j + 1]], 'komur')
    if k < 2:
        with m.at(8.75, 0, 2.36): m.torna([(.28, 0), (.28, .12), (.31, .14), (.31, .18), (0, .20)], 18, 'alt', sade=.002)       # su doldurma kapağı
        m.box(x1 - .8, -.95, 2.36, x1 - .2, -.35, 2.62, 'kirmizi'); m.box(x0 + .06, -1.3, 2.42, x0 + .32, -.8, 2.72, 'kirmizi')

uret(__file__, [dict(id='lokomotif', ad='Şark Demiryolları 2B yolcu lokomotifi ve tenderi, 1890', kur=loko, butce=(40000, 14000, 2600), gorus={'on': ((-10.5, -5.5, 2.1), (-1.5, 0, 1.9), 48), 'yan': ((1.5, -15, 2.2), (2.2, 0, 1.9), 46), 'kosk': ((6.6, -4.6, 2.6), (2.6, 0, 2.2), 55), 'peron': ((-6.5, 4.5, 1.7), (0, 0, 1.9), 58)})])
