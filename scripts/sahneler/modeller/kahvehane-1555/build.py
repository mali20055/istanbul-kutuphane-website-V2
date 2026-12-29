"""Tahtakale'de 1555 dolaylarında bir kahvehane: ahşap direkli, tahta tavanlı büyük dükkân; duvar boyunca sedir, ocak, fıskiyeli havuz, kepenkli cephe.
Biçim dayanağı: Peçevî'nin anlatısı (büyük dükkân, yirmi otuz kişi), Chester Beatty Library T 439, y. 9r kahvehane minyatürü (duvar boyu sedir, ocak başında kahveci, raflarda kaplar, tavla).
Yapının kendisi günümüze kalmadı; ölçüler ve süsler temsilîdir. Eksen: X doğu, Y kuzey, Z yukarı; sokak cephesi −Y.   ./model.sh kahvehane-1555 [--hizli] [ad]"""
import math, random
from math import cos, sin, pi, radians, hypot
import numpy as np
from coklu import uret
from ist3d import dokular
from ist3d.model import Op
HX, HY, HT = 6.0, 4.5, 3.75                       # iç yarı en, yarı boy, tavan kotu
N = dokular.N
# ---------------------------------------------------------------- yerel dokular
def _iz(w, h): yy, xx = np.indices((N, N)); return xx / N * w, yy / N * h
def _iplik(k=170): yy, xx = np.indices((N, N)); return .5 + .5 * np.sin(yy / N * k * 2 * pi) * np.cos(xx / N * k * pi)
def hali(w=1.5, h=2.4, zemin='#6E241E', v=2):
    """16. yüzyıl Batı Anadolu halısı: sekizgen madalyon sıraları, düğümlü bordür."""
    x, y = _iz(w, h); q = .015; x, y = (np.floor(x / q) + .5) * q, (np.floor(y / q) + .5) * q; c = np.ones((N, N, 3)) * dokular.rgb(zemin); R = dokular.rgb
    kenar = np.minimum(np.minimum(x, w - x), np.minimum(y, h - y)); a = .30; ix, iy = (x - .27) % a - a / 2, (y - .27) % a - a / 2; ax, ay = np.abs(ix), np.abs(iy); s8 = np.maximum(np.maximum(ax, ay), (ax + ay) * .72); tek = ((np.floor((x - .27) / a) + np.floor((y - .27) / a)) % 2) > 0
    def koy(m, r): c[m] = R(r)
    koy((s8 < .118) & (s8 > .098), '#C9A24E'); koy(s8 <= .098, '#22364A'); koy((s8 <= .098) & tek, '#3C5A3E'); koy((s8 < .07) & (s8 > .052), '#C8B88E'); koy(s8 < .036, '#A8442E'); koy((np.abs(ax - ay) < .009) & (s8 < .098) & (s8 > .03), '#C8B88E')
    koy((np.abs(ax + ay - .205) < .012), '#C9A24E'); koy(ax + ay > .262, '#22364A')
    b = kenar < .235; koy(b, '#1E2F40'); t = np.where(np.minimum(x, w - x) < np.minimum(y, h - y), y, x); u = (t % .14) - .07; kb = kenar - .125
    koy(b & (np.abs(np.abs(u) + np.abs(kb) - .05) < .009), '#C8B88E'); koy(b & (np.abs(u) + np.abs(kb) < .026), '#A8442E'); koy(b & (np.abs(np.abs(u) - .062) + np.abs(kb) < .018), '#C9A24E')
    koy((kenar > .205) & (kenar < .235), '#C9A24E'); koy((kenar > .2125) & (kenar < .2275), '#6E241E'); koy((kenar > .02) & (kenar < .05), '#C9A24E'); koy((kenar > .028) & (kenar < .042), '#6E241E'); koy(kenar < .02, '#8A7A5C')
    g = dokular.noise(71, 2.4, 1, 14); f = dokular.noise(72, 1.4, 8, 300); ip = _iplik(150); c = c * (.86 + .1 * ip + .07 * g + .05 * f)[..., None]; return c, ip * .002 + f * .0004
def catma(w=1.0, h=1.0, renk='#6B2320', desen='#C2A468', v=2):
    """Çatma kadife: şaşırtmalı şemse dizisi, içinde lale."""
    x, y = _iz(w, h); c = np.ones((N, N, 3)) * dokular.rgb(renk); D = dokular.rgb(desen)
    for ox, oy in ((0, 0), (.125, .25)):
        u, t = (x + ox) % .25 - .125, (y + oy) % .5 - .25; e = .098 * np.sqrt(np.maximum(0, 1 - (np.abs(t) / .235) ** 1.6)); d = np.abs(u) - e
        c[(np.abs(d) < .008) & (np.abs(t) < .235)] = D; ic = d < -.016; r = np.hypot(u, t * .8 - .02); c[ic & (r < .05) & (r > .036)] = D; c[ic & (r < .018)] = D * .9
        yap = (np.abs(np.abs(u) - .03 - .22 * (t + .16) ** 2 * 4) < .006) & (t > -.2) & (t < -.03); c[ic & yap] = D
    g = dokular.noise(73, 2.2, 1, 12); f = dokular.noise(74, 1.3, 20, 400); ip = _iplik(190); return c * (.84 + .1 * ip + .08 * g + .06 * f)[..., None], ip * .0014 + f * .0004
def serit(w=.8, h=.8, renk=('#7A3026', '#B79A62', '#2E4152', '#B79A62', '#54613F', '#C8BB98'), v=2):
    """Çubuklu dokuma."""
    x, y = _iz(w, h); en = [.09, .02, .07, .015, .06, .025] ; tp = sum(en); u = x % (w / round(w / tp)) * tp / (w / round(w / tp)); c = np.zeros((N, N, 3)); a = 0
    for e, r in zip(en, renk): c[(u >= a) & (u < a + e + 1e-6)] = dokular.rgb(r); a += e
    g = dokular.noise(75, 2.3, 1, 10); f = dokular.noise(76, 1.3, 12, 300); ip = _iplik(140); return c * (.84 + .11 * ip + .07 * g + .05 * f)[..., None], ip * .0016
def badana(w=4., h=4., renk='#D8CBB0', v=5):
    m = dokular.mikro('painted_plaster_wall'); g = dokular.noise(51, 2.8, 1, 10); o = dokular.noise(52, 2.2, 3, 50); f = dokular.noise(53, 1.6, 12, 250)
    c = dokular.rgb(renk) * (1 + g * .03 + o * .025 + f * .012 + m * .035)[..., None]; le = (dokular.ss(g * .7 + o * .6, .7, 2.2) * .16)[..., None]; c = c * (1 - le) + dokular.rgb('#9A835E') * le; return c, m * .0012 + o * .0009
def dosemetas(w=2., h=2., renk='#9C8A70', harc='#54483A', n=5, v=2):
    """Aşınmış kare döşeme (0,4 m)."""
    yy, xx = np.indices((N, N)); u, t = xx / N * n, yy / N * n; e = dokular.noise(41, 2., 4, 80) * .008; fu, ft = (u + e) % 1, (t + e) % 1; d = np.minimum(np.minimum(fu, 1 - fu), np.minimum(ft, 1 - ft)) / n * w
    r = np.random.default_rng(7).normal(size=(n, n)); ton = r[(t.astype(int) % n), (u.astype(int) % n)]; g = dokular.noise(42, 2.3, 1, 40); m = dokular.mikro('rustic_stone_wall'); q = dokular.ss(d, .003, .014)
    c = dokular.rgb(renk) * (1 + ton * .085 + g * .06 + m * .04)[..., None]; c = c * q[..., None] + dokular.rgb(harc) * (1 + m * .05)[..., None] * (1 - q[..., None]); return c, q * .005 + ton * .0012 + m * .0008
def sulu(w=.5, h=.5, renk='#E6E2D6', v=3):
    """Beyaz çini hamuru üstünde ince kobalt dal ve benekler: fincan, tabak."""
    x, y = _iz(w, h); c = np.ones((N, N, 3)) * dokular.rgb(renk); M_ = dokular.rgb('#4A6496'); p = .025; r = np.floor(y / .0125); u = (x + (r % 2) * p / 2) % p - p / 2; t = y % .0125 - .00625
    cicek = np.minimum.reduce([np.hypot(u - .0032 * cos(a), t - .0032 * sin(a)) for a in np.arange(5) * 2 * pi / 5]); k = (cicek < .0017) | ((np.abs(y % .0125) < .0006) & (r % 4 == 0)); g = dokular.noise(77, 2., 2, 40)
    c = c * (1 + .03 * g)[..., None]; c[k] = c[k] * .35 + M_ * .65; return c, np.zeros((N, N))
for ad, fn, t, r in (('kv-hali', hali, (1.5, 2.4), .95), ('kv-catma', catma, (1., 1.), .9), ('kv-serit', serit, (.8, .8), .95), ('kv-badana', badana, (4., 4.), .95), ('kv-doseme', dosemetas, (2., 2.), .75), ('kv-sulu', sulu, (.5, .5), .25)): dokular.tanim(ad, fn, t, rough=r, v={'kv-sulu': 3, 'kv-badana': 6}.get(ad, 2))
dokular.tanim('kv-bakir', dokular.metal, (1.5, 1.5), renk='#B4693C', leke='#6A3A24', guc=.5, rough=.36, metal_=.55); dokular.tanim('kv-kalay', dokular.metal, (1.5, 1.5), renk='#C6BEAC', leke='#8A7F6C', guc=.3, rough=.36, metal_=.5)
MLZ = {'badana': ('kv-badana', {}), 'doseme': ('kv-doseme', {}), 'direk': ('ahsap', dict(renk='#5E4028', px=1024)), 'kiris': ('ahsap', dict(renk='#5A3E28', px=1024)), 'tavan': ('ahsap', dict(renk='#7C5A3A', px=1024)), 'pano': ('ahsap', dict(renk='#6A4A2E', px=1024)),
       'cephe': ('ahsap-dis', dict(renk='#7A5C40')), 'tahta': ('ahsap', dict(renk='#866444', px=512)), 'minder': ('kv-catma', dict(px=1024)), 'minder2': ('kv-catma', dict(renk='#24384A', desen='#B9A26E', px=1024)), 'yastik': ('kv-catma', dict(renk='#4C5A36', desen='#C8B074', px=512)), 'serit': ('kv-serit', dict(px=1024)), 'hali': ('kv-hali', dict(px=1024)),
       'tas': ('kesme-tas-osmanli', dict(tas='#B5A88E', px=1024)), 'is': ('stuko', dict(renk='#3A322B', px=512)), 'siva': ('stuko', dict(renk='#CDBE9E', px=512)), 'mermer': ('mermer-beyaz', dict(renk='#D6D0C2', px=1024)), 'su': ('mermer', dict(renk='#5E7C80', rough=.06, px=256)), 'bakir': ('kv-bakir', dict(px=512)), 'kalay': ('kv-kalay', dict(px=256)),
       'cini': ('kv-sulu', dict(px=512)), 'kor': ('demir', dict(renk='#FF7A2C', leke='#5A1E0C', guc=.8, px=256)), 'demir': ('demir', dict(px=256)), 'hasir': ('hasir', dict(renk='#A98C58', px=512)), 'siyah': ('ahsap-duz', dict(renk='#2A1C14', px=256)), 'kemik': ('ahsap-duz', dict(renk='#D9CBA6', px=256)), 'toprak': ('kaldirim', dict(px=1024)), 'cilt': ('stuko', dict(renk='#6A2E22', px=256)), 'kagit': ('stuko', dict(renk='#DCCFAE', px=256)), 'murekkep': ('stuko', dict(renk='#6A5438', px=256)), 'cam': ('stuko', dict(renk='#B9B79C', rough=.22, px=256)), 'keten': ('stuko', dict(renk='#E4DAC0', px=256))}
def bas(f):
    def g(m): m.over = MLZ; return f(m)
    return g
# ---------------------------------------------------------------- yumuşak eşya
def yuvar(x0, y0, x1, y1, r, n=3):
    o = []
    for cx, cy, a in ((x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)): o += [(cx + r * cos(radians(a + 90 * i / n)), cy + r * sin(radians(a + 90 * i / n))) for i in range(n + 1)]
    return o
def minder(m, x0, y0, x1, y1, z, h, mat, dolgun=.025):
    if m.lod: return m.box(x0, y0, z, x1, y1, z + h, mat)
    H = [(-.012, 0), (dolgun * .4, h * .25), (dolgun * .5, h * .55), (-.005, h * .86), (-.05, h), (-.2, h + .018)]; P = [[(x, y, z + dz) for x, y in yuvar(x0 - e, y0 - e, x1 + e, y1 + e, max(.05 + e, .02))] for e, dz in H]
    m.loft(P[:-1], mat); m.loft(P[-2:], mat, ust=True)
def yastik(m, w, h, t, mat, yat=.22):
    """Duvara yaslı yastık: ön yüz −Y; alt kenarı y = 0."""
    n, k = (6, 5) if m.lod == 0 else (2, 2); g = lambda i, j: (abs(2 * i / n - 1), abs(2 * j / k - 1)); f = lambda i, j: t * ((1 - g(i, j)[0] ** 3.2) * (1 - g(i, j)[1] ** 3.2)) ** .55
    P = lambda i, j, s: (w * (i / n - .5) * (1 - .05 * g(i, j)[1] ** 2 * 0), yat * h * j / k + s * f(i, j) * .5 - .03, h * j / k)
    for i in range(n):
        for j in range(k):
            q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; uv = [(w * a / n, h * b / k) for a, b in q]; m.poly([P(a, b, -1) for a, b in q], mat, uv)
            if m.lod == 0 and j == k - 1: m.poly([P(a, b, 1) for a, b in q][::-1], mat, uv[::-1])
def sedir(m, L, D=1.1, h=.36, sira=0, pay=(0, 0), R=random.Random(1), arka=True):
    """Duvar sediri: duvar +Y tarafında (y = D), ön yüz y = 0; tahta gövde, minder, sırt yastıkları. x: 0…L"""
    m.box(0, .03, 0, L, D, h, 'pano', ust=True); m.box(0, 0, h - .06, L, .05, h, 'direk', alt=True)
    if m.lod == 0:
        n = max(1, round(L / .82))
        for i in range(n + 1): x = min(max(i * L / n, .035), L - .035); m.box(x - .035, .005, 0, x + .035, .04, h - .06, 'direk')
        for i in range(n): a = i * L / n + .10; b = (i + 1) * L / n - .10; m.box(a, .012, .07, b, .032, h - .11, 'tahta')
    n = max(1, round((L - pay[0] - pay[1]) / 1.55)); w = (L - pay[0] - pay[1]) / n; M = ('minder', 'serit', 'minder2', 'minder', 'serit')
    for i in range(n): minder(m, pay[0] + i * w + .015, .035, pay[0] + (i + 1) * w - .015, D - .05, h, .10, M[(i + sira) % 5])
    if arka:
        n = max(1, round((L - pay[0] - pay[1]) / .8)); w = (L - pay[0] - pay[1]) / n
        for i in range(n):
            with m.at(pay[0] + (i + .5) * w + R.uniform(-.03, .03), D - .20, h + .10, R.uniform(-3, 3)): yastik(m, w - .07, .44, .17, ('yastik', 'minder2', 'minder', 'yastik', 'serit')[(i * 2 + sira) % 5])
# ---------------------------------------------------------------- kap kacak
def fincan(m, x, y, z, s=1.): 
    with m.at(x, y, z, 0, s): m.torna([(.014, 0), (.016, .006), (.030, .022), (.036, .046), (.034, .046), (.014, .014)], 9, 'cini', uvr=.05, sade=.004)
def ibrik(m, x, y, z, rot=0, s=1.):
    """Uzun gagalı bakır kahve ibriği."""
    with m.at(x, y, z, rot, s):
        m.torna([(.075, 0), (.082, .012), (.098, .06), (.092, .12), (.055, .17), (.036, .20), (.040, .235), (.046, .24), (.03, .262), (.008, .285), (.012, .30), (0, .312)], 12, 'bakir', sade=.01)
        if m.lod < 2: m.boru([(.085, 0, .06), (.13, 0, .10), (.145, 0, .17), (.175, 0, .215)], [.02, .015, .011, .008], 'bakir', 6); m.boru([(-.038, 0, .215), (-.095, 0, .215), (-.125, 0, .16), (-.095, 0, .08)], .008, 'bakir', 5)
def cezve(m, x, y, z, rot=0, s=1.):
    with m.at(x, y, z, rot, s): m.torna([(.05, 0), (.062, .02), (.058, .06), (.040, .085), (.050, .105), (.046, .105), (.034, .085)], 10, 'bakir', sade=.008); m.boru([(.045, 0, .09), (.12, 0, .12), (.24, 0, .13)], .007, 'demir', 4)
def gugum(m, x, y, z, rot=0, s=1.):
    with m.at(x, y, z, rot, s): m.torna([(.13, 0), (.15, .02), (.185, .14), (.17, .26), (.09, .36), (.07, .42), (.085, .47), (.09, .475), (.05, .51), (.012, .53), (.016, .55), (0, .565)], 14, 'bakir', sade=.02); m.boru([(-.07, 0, .43), (-.17, 0, .41), (-.21, 0, .30), (-.165, 0, .18)], .012, 'bakir', 5)
def tepsi_(m, x, y, z, r=.27, mat='bakir'):
    with m.at(x, y, z): m.torna([(r * .9, 0), (r, .022), (r * .985, .022), (r * .88, .006), (0, .006)], 18, mat, sade=.01)
def tepsi(m): tepsi_(m, 0, 0, 0, .29); ibrik(m, -.09, .06, .006, 200, .8); [fincan(m, .16 * cos(a), .16 * sin(a) - .02, .006, 1.05) for a in (-1.9, -1.1, -.3, .5)]
def tepsi_el(m): tepsi_(m, 0, 0, 0, .23, 'kalay'); [fincan(m, .125 * cos(a), .125 * sin(a), .006, 1.1) for a in (0, 1.25, 2.5, 3.75, 5.0)]; ibrik(m, 0, 0, .006, 90, .62)
def fincan_el(m): fincan(m, 0, 0, -.02, 1.25)
def sini(m):                                      # alçak kasnak üstünde bakır sini
    m.torna([(.19, 0), (.20, .02), (.185, .17), (.19, .185)], 12, 'tahta', sade=.02); tepsi_(m, 0, 0, .185, .36); ibrik(m, .05, .12, .191, 30, .9)
    for a in (-2.4, -1.4, -.5, .3, 2.6): fincan(m, .22 * cos(a), .22 * sin(a), .191, 1.1)
def tavla(m):
    """Açık tavla: iki kanat, kakma üçgenler, pullar. Uzun kenar X; alt kot 0."""
    W, D, t = .56, .46, .05
    for a, b, c, d in ((-W / 2, -D / 2, W / 2, -D / 2 + .018), (-W / 2, D / 2 - .018, W / 2, D / 2), (-W / 2, -D / 2, -W / 2 + .018, D / 2), (W / 2 - .018, -D / 2, W / 2, D / 2), (-.016, -D / 2, .016, D / 2)): m.box(a, b, 0, c, d, t, 'pano')
    m.poly([(-W / 2, -D / 2, .014), (W / 2, -D / 2, .014), (W / 2, D / 2, .014), (-W / 2, D / 2, .014)], 'tahta'); R = random.Random(3)
    X = [s * (.016 + .0245 + .0408 * i) for s in (-1, 1) for i in range(6)]
    if m.lod < 2:
        for i, x in enumerate(X):
            for s in (-1, 1): y0 = s * (D / 2 - .02); P = [(x - .018, y0, .016), (x + .018, y0, .016), (x, y0 - s * .15, .016)]; m.poly(P if s < 0 else P[::-1], ('siyah', 'kemik')[(i + (s > 0)) % 2])
    if m.lod == 0:
        def pul(x, y, z, mat): 
            with m.at(x, y, z): m.torna([(.0165, 0), (.0175, .004), (.0165, .009), (0, .009)], 8, mat)
        for i, n, s, mt in ((0, 5, -1, 'siyah'), (4, 3, -1, 'kemik'), (6, 5, -1, 'kemik'), (11, 2, -1, 'siyah'), (0, 4, 1, 'kemik'), (4, 3, 1, 'siyah'), (7, 5, 1, 'siyah'), (11, 2, 1, 'kemik')):
            for k in range(n): pul(X[i], s * (D / 2 - .038 - .034 * k), .016, mt)
        for x, y in ((.09, .02), (.125, -.015)): m.kutu(x, y, .015, .011, .011, .011, 'kemik')
def satranc(m):
    """Satranç: düz ahşap tahta, soyut biçimli taşlar (İslam satrancı)."""
    s = .046; H = 4 * s; m.box(-H - .025, -H - .025, 0, H + .025, H + .025, .03, 'pano', alt=False)
    for i in range(8):
        for j in range(8):
            if m.lod < 2: a, b = -H + i * s, -H + j * s; m.poly([(a + .001, b + .001, .032), (a + s - .001, b + .001, .032), (a + s - .001, b + s - .001, .032), (a + .001, b + s - .001, .032)], 'kemik' if (i + j) % 2 else 'tahta')
    if m.lod: return
    R = random.Random(5); K = lambda i, j, h, r, mt: (lambda x, y: m.at(x, y, .032))(-H + (i + .5) * s, -H + (j + .5) * s)
    for i, j, h, mt in [(0, 0, .035, 'siyah'), (2, 0, .04, 'siyah'), (3, 0, .055, 'siyah'), (4, 1, .06, 'siyah'), (7, 0, .035, 'siyah'), (5, 2, .042, 'siyah')] + [(i, 1 + (i % 3 == 1), .024, 'siyah') for i in (0, 1, 3, 5, 6)] + [(0, 7, .035, 'kemik'), (1, 5, .042, 'kemik'), (3, 7, .055, 'kemik'), (4, 7, .06, 'kemik'), (6, 6, .04, 'kemik')] + [(i, 6 - (i % 3 == 0), .024, 'kemik') for i in (0, 2, 3, 4, 7)]:
        with K(i, j, h, 0, mt): m.torna([(.015, 0), (.016, .004), (.011, h * .5), (.013, h * .8), (.007, h * .95), (0, h)], 7, mt)
def gazel(m):
    """Okunan kâğıt: dar uzun, ortasından hafif bükük yaprak (tutulan alt kenar 0)."""
    P = [(-.055, .0), (-.02, .008), (.02, .008), (.055, .0)]
    for (a, e), (b, f) in zip(P, P[1:]):
        q = [(a, e, -.02), (b, f, -.02), (b, f + .012, .17), (a, e + .012, .17)]; m.poly(q, 'keten'); m.poly([(x, y + .002, z) for x, y, z in q][::-1], 'keten')
    if m.lod == 0:                                # iki sütun beyit
        y = lambda x, t: (.008 if abs(x) < .021 else .008 * (.055 - abs(x)) / .035) + .012 * (t + .02) / .19 - .0012
        for k in range(8):
            for x0, x1 in ((-.044, -.006), (.006, .044)): z = .012 + .018 * k; q = [(x0, z), (x1, z), (x1, z + .0022), (x0, z + .0022)]; m.poly([(x, y(x, t), t) for x, t in q], 'murekkep')
def kitaplar(m):
    """Rahle yanında yatık yazma ciltler."""
    R = random.Random(8); z = 0
    for k in range(4):
        w, d, h = R.uniform(.17, .22), R.uniform(.24, .30), R.uniform(.035, .055)
        with m.at(R.uniform(-.015, .015), R.uniform(-.015, .015), z, R.uniform(-14, 14)): m.box(-w / 2, -d / 2, 0, w / 2, d / 2, .006, 'cilt'); m.box(-w / 2 + .006, -d / 2 + .006, .006, w / 2, d / 2 - .006, h - .006, 'kagit', ust=False); m.box(-w / 2, -d / 2, h - .006, w / 2, d / 2, h, 'cilt', alt=True); m.box(-w / 2, -d / 2, 0, -w / 2 + .008, d / 2, h, 'cilt')
        z += h
# ---------------------------------------------------------------- büyük parçalar
DIREK = [(-2.9, 2.1), (2.9, 2.1), (-2.9, -2.1), (2.9, -2.1)]
OP = [(-3.25, .52, 3.9, 1.98), (.3, .02, 1.6, 2.48), (3.6, .52, 3.4, 1.98)]; UST = (-4.55, -3.25, -1.95, .3, 2.55, 3.6, 4.65)
def kabuk(m):
    R = random.Random(2); T = .28
    m.poly([(-HX, -HY, 0), (HX, -HY, 0), (HX, HY, 0), (-HX, HY, 0)], 'doseme'); m.poly([(-.5, -HY - T, 0), (1.1, -HY - T, 0), (1.1, -HY, 0), (-.5, -HY, 0)], 'doseme')
    ust = [Op(.0, 2.86, .62, .56, 'dik', T, None) for _ in UST]
    # iç duvarlar (oda yüzü); kuzey ve batıda kemerli nişler
    nis = lambda us: [Op(u, 1.45, .72, .92, 'sivri', .20, 'badana', cerceve=('pano', .07, .02)) for u in us]
    m.duvar((-HX, HY), (HX, HY), 0, HT, 'badana', nis((1.7, 3.9, 6.1, 8.3)), T); m.duvar((HX, HY), (HX, -HY), 0, HT, 'badana', nis((1.35,)), T); m.duvar((-HX, -HY), (-HX, HY), 0, HT, 'badana', nis((1.9, 4.5, 7.1)), T)
    def acik(sag): return [Op((HX - c) if sag else (c + HX), v, w, h, 'dik', T, None) for c, v, w, h in OP] + [Op((HX - c) if sag else (c + HX), 2.86, .62, .5, 'dik', T, None) for c in UST]
    m.duvar((HX, -HY), (-HX, -HY), 0, HT, 'badana', acik(True), T); m.duvar((-HX - T, -HY - T), (HX + T, -HY - T), 0, HT + .6, 'cephe', [Op(o.u + T, o.v, o.w, o.h, 'dik', .02, None) for o in acik(False)], .02)
    for s in (-1, 1): x = s * (HX + T); P = [(x, HY, 0), (x, -HY - T, 0), (x, -HY - T, HT + .6), (x, HY, HT + .6)]; m.poly(P if s < 0 else P[::-1], 'cephe')
    # tavan: tahta kaplama, tali kirişler, direklere binen ana kirişler
    m.poly([(-HX, HY, HT), (HX, HY, HT), (HX, -HY, HT), (-HX, -HY, HT)], 'tavan', [(HY, -HX), (HY, HX), (-HY, HX), (-HY, -HX)])
    n = 17
    for i in range(n): x = -HX + .36 + i * (2 * HX - .72) / (n - 1); m.box(x - .065, -HY, HT - .17, x + .065, HY, HT, 'kiris', alt=True, ust=False)
    for y in (2.1, -2.1): m.box(-HX, y - .14, HT - .45, HX, y + .14, HT - .17, 'direk', alt=True, ust=True)
    for y, s in ((HY - .05, 1), (-HY + .05, -1)): m.box(-HX, y - .05, HT - .30, HX, y + .05, HT - .17, 'direk', alt=True)
    for x in (-HX + .05, HX - .05): m.box(x - .05, -HY, HT - .30, x + .05, HY, HT - .17, 'direk', alt=True)
    for x, y in DIREK:                            # sekizgen direk, taş pabuç, oymalı yastık
        with m.at(x, y):
            m.torna([(.24, 0), (.24, .10), (.19, .16), (.17, .18)], 8, 'tas'); m.torna([(.125, .18), (.135, .24), (.12, .30), (.115, 2.62), (.135, 2.66), (.15, 2.72), (.125, 2.77), (.17, 2.86)], 8, 'direk')
            m.box(-.18, -.17, 2.86, .18, .17, 2.98, 'direk', alt=True); K = [(-.72, 3.16), (-.70, 3.10), (-.52, 3.08), (-.42, 3.02), (-.22, 2.98), (.22, 2.98), (.42, 3.02), (.52, 3.08), (.70, 3.10), (.72, 3.16), (.72, 3.30), (-.72, 3.30)]
            for s in (-1, 1): m.fill([(a, s * .11, z) for a, z in (K if s < 0 else K[::-1])], 'kiris')
            for (a, z), (b, q) in zip(K[:9], K[1:10]): m.poly([(a, .11, z), (b, .11, q), (b, -.11, q), (a, -.11, z)], 'kiris')
    # lambri ve sergen (raf)
    def lambri(L, z=1.18):                        # duvar y = 0, oda −Y
        m.box(0, -.035, 0, L, 0, z, 'pano'); m.box(0, -.07, z, L, 0, z + .05, 'direk', alt=True)
        k = max(1, round(L / .6)); [m.box(i * L / k - .03, -.055, .5, i * L / k + .03, -.035, z, 'direk') for i in range(k + 1) if m.lod == 0]
    def sergen(L, z=2.52, d=.30, dol=1):
        m.box(0, -d, z, L, 0, z + .035, 'pano', alt=True); m.box(0, -d - .015, z - .05, L, -d + .012, z + .04, 'direk', alt=True); k = max(2, round(L / 1.3))
        for i in range(k + 1): x = min(max(i * L / k, .04), L - .04); m.fill([(x - .02, 0, z), (x - .02, 0, z - .24), (x - .02, -.06, z - .20), (x - .02, -d + .04, z)][::-1], 'direk'); m.fill([(x + .02, 0, z), (x + .02, 0, z - .24), (x + .02, -.06, z - .20), (x + .02, -d + .04, z)], 'direk'); m.poly([(x - .02, 0, z - .24), (x + .02, 0, z - .24), (x + .02, -d + .04, z), (x - .02, -d + .04, z)], 'direk')
        if m.lod or not dol: return
        x = .22
        while x < L - .25:
            t = R.random(); q = z + .035
            if t < .32: ibrik(m, x, -.15, q, R.uniform(150, 390), R.uniform(.85, 1.1)); x += .30
            elif t < .5: gugum(m, x + .06, -.155, q, R.uniform(0, 360), .62); x += .36
            elif t < .82: [fincan(m, x + .085 * i, -.11 - .07 * (i % 2), q, 1.15) for i in range(3)]; x += .34
            else:                                 # duvara dayalı tabak
                with m.at(x + .06, -.05, q + .13): P = [(.13 * cos(2 * pi * i / 14), -.03 - .02 * sin(2 * pi * i / 14), .13 * sin(2 * pi * i / 14)) for i in range(14)]; m.poly(P, 'cini', [(p[0], p[2]) for p in P])
                x += .34
    with m.at(-HX, HY): lambri(2 * HX); sergen(2 * HX)
    with m.at(-HX, -HY, 0, 90): lambri(2 * HY); sergen(2 * HY)
    with m.at(HX, HY, 0, -90): lambri(4.2); sergen(4.2)
    with m.at(HX, -2.05, 0, -90): lambri(2.45); sergen(2.45)
    # nişlerin denizliği ve içindekiler
    for i, (x, y, r) in enumerate([(-HX + u, HY, 0) for u in (1.7, 3.9, 6.1, 8.3)] + [(HX, HY - 1.35, -90)] + [(-HX, -HY + u, 90) for u in (1.9, 4.5, 7.1)]):
        with m.at(x, y, 0, r):
            m.box(-.44, -.06, 1.40, .44, .19, 1.455, 'pano', alt=True)
            if m.lod: continue
            if i % 4 == 0:
                with m.at(-.12, .085, 1.455, 86, .62): kitaplar(m)
                ibrik(m, .19, .08, 1.455, 200, .8)
            elif i % 4 == 1: gugum(m, .02, .075, 1.455, 30, .58); [fincan(m, .19 + .075 * k, .03 + .05 * (k % 2), 1.455, 1.15) for k in range(2)]
            elif i % 4 == 2:
                with m.at(.10, .09, 1.455, 80, .66): kitaplar(m)
                with m.at(-.18, .09, 1.455): m.torna([(.035, 0), (.05, .02), (.062, .09), (.045, .15), (.028, .19), (.034, .215), (.03, .215), (.02, .19)], 10, 'cini', uvr=.05, sade=.01)
            else: ibrik(m, -.13, .08, 1.455, 330, 1.05); cezve(m, .16, .06, 1.455, 120, 1.)
    # cephe doğraması: açıklık söveleri, ara dikmeler, kepenkler
    for c, v, w, h in OP:
        a, b, z0, z1, y0, y1 = c - w / 2, c + w / 2, v, v + h, -HY - T - .05, -HY + .05
        for x in (a, b): m.box(x - .07, y0, z0 if v > .1 else 0, x + .07, y1, z1 + .08, 'direk')
        m.box(a - .16, y0 - .02, z1, b + .16, y1 + .02, z1 + .16, 'direk', alt=True)
        if v > .1:
            m.box(a - .1, y0 - .04, v - .07, b + .1, y1 + .06, v, 'direk', alt=True); k = 3 if w > 3.6 else 2
            for i in range(1, k): x = a + w * i / k; m.box(x - .05, -HY - .19, v, x + .05, -HY - .09, z1, 'direk')
            for i in range(k):                    # üst kanat kalkık (saçak), alt kanat inik (peyke)
                p, q = a + w * i / k + .06, a + w * (i + 1) / k - .06; D = .95; U = [(p, y0, z1 - .02), (q, y0, z1 - .02), (q, y0 - D, z1 + .20), (p, y0 - D, z1 + .20)]; m.poly(U[::-1], 'tahta'); m.poly([(x, y, z + .035) for x, y, z in U][::1], 'tahta'); m.poly([U[3], U[2], (*U[2][:2], U[2][2] + .035), (*U[3][:2], U[3][2] + .035)], 'tahta')
                m.box(p, y0 - .58, v - .06, q, y0 - .04, v - .02, 'tahta', alt=True); [m.box(x - .03, y0 - .52, 0, x + .03, y0 - .46, v - .06, 'direk') for x in (p + .1, q - .1)]
                if m.lod == 0: [m.boru([(x, y0, z1 + .55), (x, y0 - D + .06, z1 + .22)], .008, 'demir', 4) for x in (p + .08, q - .08)]
        else:
            for s, x in ((-1, a - .1), (1, b + .1)): m.box(min(x, x + s * .72), y0 - .05, .04, max(x, x + s * .72), y0 - .005, z1, 'tahta')
    for c in UST:                                 # tepe pencereleri: ahşap parmaklık
        a, b = c - .31, c + .31
        for x in (a, b): m.box(x - .035, -HY - T - .03, 2.83, x + .035, -HY + .03, 3.39, 'direk')
        for z in (2.86, 3.36): m.box(a - .06, -HY - T - .03, z - .035, b + .06, -HY + .03, z + .035, 'direk', alt=True)
        for i in range(1, 4): m.box(a + .62 * i / 4 - .012, -HY - .16, 2.86, a + .62 * i / 4 + .012, -HY - .136, 3.36, 'tahta')
        for z in (3.03, 3.20): m.box(a, -HY - .158, z - .012, b, -HY - .138, z + .012, 'tahta', alt=True)
    m.box(-HX - .5, -HY - T - 1.1, HT + .55, HX + .5, -HY - T + .3, HT + .66, 'direk', alt=True); m.poly([(-20, -13, -.03), (20, -13, -.03), (20, -HY - T, -.03), (-20, -HY - T, -.03)], 'toprak')
    m.box(-.62, -HY - T - .38, -.03, 1.22, -HY - T, .0, 'tas')
def sedirler(m):
    R = random.Random(4)
    with m.at(-HX, HY - 1.1): sedir(m, 10.6, pay=(1.1, 0), R=R)                                     # kuzey
    with m.at(-HX + 1.1, -HY, 0, 90): sedir(m, 2 * HY, sira=2, pay=(1.1, 0), R=R)                      # batı
    with m.at(-1.15, -HY + 1.1, 0, 180): sedir(m, 3.75, sira=1, R=R, arka=False)                        # güneybatı, kepenk altı
    with m.at(4.6, -HY + 1.1, 0, 180): sedir(m, 2.75, sira=3, R=R, arka=False)                          # güneydoğu
    with m.at(HX - 1.1, HY - 1.1, 0, -90): sedir(m, 2.5, sira=4, R=R)                                  # doğu
def ocak(m):
    """Yaşmaklı kahve ocağı: duvar +Y'de (y = 0), oda −Y. Kor, sacayak üstünde güğüm ve cezveler, yanlarda gözler."""
    W, D = 1.05, .95; m.box(-W, -D, 0, W, 0, .62, 'tas', ust=False); m.box(-W - .04, -D - .05, .62, W + .04, 0, .70, 'mermer', alt=True)
    for s in (-1, 1): m.box(min(s * W, s * (W - .22)), -.62, .70, max(s * W, s * (W - .22)), 0, 1.72, 'siva', ust=False)
    m.poly([(-W + .22, -.03, .70), (W - .22, -.03, .70), (W - .22, -.03, 2.0), (-W + .22, -.03, 2.0)], 'is')
    n = 8; al = lambda i: (-(W + .06) * cos(pi * i / n), 1.62 + .30 * sin(pi * i / n) ** .8)          # yaşmağın kemerli alt kenarı
    P = [al(i) for i in range(n + 1)]
    for k, (y0, z0, y1, z1, g0, g1) in enumerate(((-.90, None, -.86, 2.18, 1., .96), (-.86, 2.18, -.30, HT, .96, .42))):
        for (a, za), (b, zb) in zip(P, P[1:]): q = [(a * g0, y0, za if z0 is None else z0), (b * g0, y0, zb if z0 is None else z0), (b * g1, y1, z1), (a * g1, y1, z1)]; m.poly(q, 'siva'); m.poly([(x, y + .05, z) for x, y, z in q][::-1], 'is')
        for s in (-1, 1): x0, x1 = s * (W + .06) * g0, s * (W + .06) * g1; q = [(x0, y0, z0 or 1.62), (x0, 0, z0 or 1.62), (x1, 0, z1), (x1, y1, z1)]; m.poly(q if s > 0 else q[::-1], 'siva'); q = [(x - s * .05, y, z) for x, y, z in q]; m.poly(q[::-1] if s > 0 else q, 'is')
    for (a, za), (b, zb) in zip(P, P[1:]): m.poly([(a, -.85, za), (b, -.85, zb), (b, -.90, zb), (a, -.90, za)], 'siva')
    m.box(-W - .10, -.95, 2.16, W + .10, 0, 2.21, 'pano', alt=True)
    if m.lod == 0:
        R = random.Random(6); [fincan(m, x, -.90, 2.21, 1.2) for x in (-.95, -.86, -.77, .5, .6, .7, .8)]; ibrik(m, -.45, -.88, 2.21, 20, .9); ibrik(m, .1, -.88, 2.21, 160, 1.)
        for i in range(34): a, r = R.uniform(0, 6.28), R.uniform(0, .34); m.kutu(.05 + r * cos(a) * 1.5, -.42 + r * sin(a) * .7, .70, R.uniform(.04, .09), R.uniform(.04, .08), R.uniform(.03, .07) * (1.3 - r), 'kor' if r < .27 else 'siyah')
        for x, y, r in ((-.26, -.40, .17), (.36, -.42, .13)):
            with m.at(x, y, .92): m.torna([(r, 0), (r + .014, 0), (r + .014, .014), (r, .014)], 14, 'demir')
            for k in range(3): a = 2.1 * k + .5; m.boru([(x + r * cos(a), y + r * sin(a), .925), (x + (r + .05) * cos(a), y + (r + .05) * sin(a), .70)], .009, 'demir', 4)
    gugum(m, -.26, -.40, .935, 200, .86); cezve(m, .33, -.44, .935, -70, 1.35); cezve(m, .02, -.66, .745, -100, 1.2); cezve(m, .62, -.60, .72, -60, 1.1); ibrik(m, -.68, -.62, .70, -120, 1.05)
    for i in range(5): m.boru([(-.5 + .27 * i, -.28 + .05 * (i % 2), .70 + .02 * i), (-.28 + .25 * i, -.55 + .06 * (i % 3), .79)], .026, 'siyah', 6)
def tezgah(m):
    """Kahvecinin tezgâhı: üstünde siniler, fincanlar, küpler; yanında su küpü. Duvar +Y'de, x: 0…1.9"""
    m.box(0, -.62, 0, 1.9, 0, .86, 'pano', ust=False); m.box(-.04, -.67, .86, 1.94, 0, .91, 'direk', alt=True); [m.box(x - .03, -.64, 0, x + .03, -.62, .86, 'direk') for x in (.03, .65, 1.27, 1.87)]
    if m.lod == 2: return
    with m.at(.42, -.34, .91): tepsi_(m, 0, 0, 0, .27); [fincan(m, .17 * cos(a), .17 * sin(a), .006, 1.1) for a in (0, .9, 1.8, 2.7, 3.6, 4.5, 5.4)]
    ibrik(m, .86, -.40, .91, 200, 1.1); ibrik(m, 1.06, -.24, .91, 120, 1.0); gugum(m, 1.50, -.30, .91, 20, .8)
    with m.at(1.18, -.52, .91): m.torna([(.05, 0), (.075, .02), (.085, .10), (.07, .16), (.06, .17)], 10, 'cini', sade=.01)
def kup(m): m.torna([(.13, 0), (.17, .04), (.30, .32), (.33, .52), (.27, .74), (.17, .86), (.19, .92), (.20, .93), (.16, .92), (.13, .84)], 18, 'cilt', sade=.03); m.torna([(.20, .935), (.205, .955), (0, .965)], 14, 'tahta', sade=.01)
def sadirvan(m):
    """Fıskiyeli küçük mermer havuz: sekizgen tekne, ortada ayaklı çanak."""
    n = 8; p = lambda r, z, o=22.5: [(r * cos(radians(o + 45 * i)), r * sin(radians(o + 45 * i)), z) for i in range(n)]
    m.loft([p(.94, 0), p(.94, .07), p(.88, .10), p(.86, .13), p(.86, .40), p(.90, .44), p(.92, .47), p(.92, .52), p(.80, .52), p(.77, .48)], 'mermer'); m.loft([p(.77, .48), p(.76, .12)], 'mermer'); m.poly(p(.775, .43), 'su')
    if m.lod == 0:
        for i in range(8):
            with m.at(0, 0, 0, 45 * i): x = .86 * cos(radians(22.5)); m.box(x - .012, -.24, .17, x + .008, .24, .36, 'mermer')
    m.torna([(.13, .12), (.13, .43), (.10, .47), (.055, .52), (.05, .66), (.075, .70), (.06, .73), (.10, .76), (.24, .80), (.33, .87), (.345, .90), (.33, .90), (.23, .845), (0, .83)], 20, 'mermer', sade=.02); m.torna([(.318, .885), (0, .885)], 20, 'su', sade=.01); m.torna([(.045, .83), (.05, .90), (.028, .94), (.034, .97), (.014, .985), (0, .985)], 10, 'mermer', sade=.01)
def peyke(m):
    """Oyuncuların oturduğu geniş alçak seki: 2,5 × 1,2 m, h 0,34; üstünde minderler."""
    m.box(-1.25, -.6, .06, 1.25, .6, .30, 'pano', alt=True); m.box(-1.28, -.63, .27, 1.28, .63, .34, 'direk', alt=True); [m.box(x - .06, y - .06, 0, x + .06, y + .06, .27, 'direk') for x in (-1.2, 1.2) for y in (-.55, .55)]
    m.poly([(-1.2, -.60, .347), (1.2, -.60, .347), (1.2, .60, .347), (-1.2, .60, .347)], 'hali', [(0, 0), (0, 2.4), (1.5, 2.4), (1.5, 0)])
    for s in (-1, 1): m.poly([(-1.2, s * .637, .10), (1.2, s * .637, .10), (1.2, s * .637, .348), (-1.2, s * .637, .348)][:: -s], 'hali', [(1.2, 0), (1.2, 2.4), (1.5, 2.4), (1.5, 0)][:: -s])
def kursu(m): m.box(-.42, -.36, .04, .42, .36, .26, 'pano', alt=True); m.box(-.45, -.39, .24, .45, .39, .29, 'direk', alt=True); minder(m, -.42, -.36, .42, .36, .29, .09, 'minder')
def yayma(m): m.poly([(-.75, -1.2, .012), (.75, -1.2, .012), (.75, 1.2, .012), (-.75, 1.2, .012)], 'hali', [(0, 0), (1.5, 0), (1.5, 2.4), (0, 2.4)])
def hasir(m): m.poly([(-1.1, -1.7, .006), (1.1, -1.7, .006), (1.1, 1.7, .006), (-1.1, 1.7, .006)], 'hasir')
def kandil(m):
    """Tavandan sarkan sönük cam kandil (askı noktası z = 0)."""
    m.torna([(.02, -1.16), (.07, -1.13), (.10, -1.06), (.085, -.98), (.06, -.94), (.095, -.86), (.10, -.855), (.055, -.94)], 12, 'cam', sade=.01); m.torna([(.03, -.62), (.05, -.60), (.03, -.56)], 8, 'bakir', sade=.01); m.boru([(0, 0, 0), (0, 0, -.58)], .006, 'demir', 4)
    for k in range(3): a = 2.09 * k; m.boru([(.09 * cos(a), .09 * sin(a), -.88), (.03 * cos(a), .03 * sin(a), -.60)], .004, 'demir', 3)
G = lambda p, h, a=55: {'ic': (p, h, a)}
uret(__file__, [dict(id=i, ad=f'Kahvehane 1555, {a}', kur=bas(f), butce=b, gorus=g) for i, a, f, b, g in (
    ('kabuk', 'yapı', kabuk, (36000, 9000, 4000), G((-4.4, 2.6, 1.7), (2.6, -1.4, 1.5), 62)), ('sedirler', 'sedirler', sedirler, (26000, 4000, 1500), G((-1, -1, 3.2), (-4, 3, .4), 62)), ('ocak', 'kahve ocağı', ocak, (9000, 3000, 900), G((-1.6, -3.4, 1.7), (0, -.3, 1.2), 50)),
    ('tezgah', 'tezgâh', tezgah, (5000, 2000, 500), G((.2, -2.4, 1.8), (.95, 0, .9), 50)), ('sadirvan', 'fıskiyeli havuz', sadirvan, (3000, 1200, 400), G((1.6, -2.2, 1.6), (0, 0, .5), 45)), ('peyke', 'seki', peyke, (400, 300, 300), G((1.8, -2.4, 1.6), (0, 0, .2), 50)), ('kursu', 'minderli kürsü', kursu, (900, 300, 200), None), ('yayma', 'yer halısı', yayma, (20, 20, 20), G((0, -2.0, 2.6), (0, 0, 0), 50)), ('hasir', 'hasır', hasir, (20, 20, 20), None),
    ('sini', 'bakır sini', sini, (3000, 1500, 500), G((.7, -.9, .8), (0, 0, .2), 45)), ('tepsi', 'tepsi', tepsi, (2500, 1200, 400), None), ('tepsi-el', 'elde tepsi', tepsi_el, (2500, 1200, 400), None), ('fincan-el', 'elde fincan', fincan_el, (300, 200, 100), None), ('tavla', 'tavla', tavla, (3500, 300, 100), G((.45, -.6, .55), (0, 0, 0), 45)), ('satranc', 'satranç', satranc, (4000, 400, 60), G((.35, -.5, .45), (0, 0, 0), 45)), ('gazel', 'gazel yaprağı', gazel, (200, 60, 60), G((0, -.35, .2), (0, 0, .08), 45)), ('kitaplar', 'yazmalar', kitaplar, (300, 300, 300), None), ('kup', 'su küpü', kup, (1200, 500, 200), None), ('kandil', 'kandil', kandil, (900, 400, 200), None))])
