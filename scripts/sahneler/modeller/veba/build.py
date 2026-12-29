"""542 vebası sahnesinin parçaları: kepenkleri inik revaklı cadde, örtülü sedye, ölü taşıyan mavna ve öküz arabası, buhurdan, Theodoros'un para masası.
Kaynak: Prokopios, Savaşlar 2.22-23 (sahilde kayıklara yığılan ölüler, boş cadde, para dağıtan Theodoros). Biçimler temsilîdir; ölüler gösterilmez, yalnız örtülü sedye vardır."""
import sys; sys.dont_write_bytecode = True
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'kit'))
from coklu import uret
sys.path.append('/home/user/istanbul-3d/production/claude/2-nova-roma-330')
import _revak_olcu; _revak_olcu.v12()
import _kit_forum7 as F7
from _kit_forum7 import *
from _kit_mese9 import hazir9, bitir9
from math import cos, sin, pi, exp, hypot

# ---------------------------------------------------------------- kepenkleri inik cadde
def cadde(sira, sut):
    def kur(m):
        hazir9(m); f7(m)
        with m.part('revak'):
            stylobat7(m, -12, 12)
            for i in range(8): sutun7(m, -10.5 + 3 * i, Y_S, mat='bal7', tip='korint' if i == sut else 'toskan')
            saclik7(m, [(-12, Y_S - .3), (12, Y_S - .3)]); cati7(m, -12, 12, makas=(-10.5, -4.5, 1.5, 7.5))
        with m.part('dukkanlar'): blok7(m, -12, 12, [(6, h) for h in sira], (-10, -6.4, -2.1, 2.1, 6.2, 9.8))
        bitir9(m)
    return kur
GOLGE = dict(golge12=dict(esik=.16, kisa=1.2, isin=18, k=.5, gam=1.1, uz=6.), golge12_orta=dict(bolme=False, isin=18), golge12_uzak=dict(bolme=False, isin=18))

# ---------------------------------------------------------------- örtü: altında bir beden sezilen, kenarı sarkan kumaş
KUMAS = {'krem': '#CFC4AA', 'kursuni': '#8E8A80', 'kahve': '#7C5F47', 'civit': '#474D5A', 'asi': '#7C5648', 'serit': '#523038'}
KAT = {**{'ko-' + k: ('bez', dict(renk=v, iki_yuz=True)) for k, v in KUMAS.items()}, 'odun': ('ahsap', dict(renk='#6A4C32')), 'odun-koyu': ('ahsap', dict(renk='#4A3524')), 'dmr': ('demir', {}), 'ip': ('bez', dict(renk='#9A8258')), 'tunc': ('yaldiz', dict(renk='#8A6A34', rough=.5)), 'altin': ('yaldiz', dict(renk='#D9A83E', rough=.32)), 'deri': ('deri', dict(renk='#4C3626')) if False else ('bez', dict(renk='#4C3626')), 'defne': ('bez', dict(renk='#5C6A38', iki_yuz=True))}
def govde(x, y):
    """Örtünün altındaki yükselti (m): baş, omuz, göğüs, bacak, ayak. Yumuşak; ayrıntı yok."""
    g = lambda dx, dy, sx, sy: exp(-(dx / sx) ** 2 - (dy / sy) ** 2)
    a = max(.23 * g(x, y + .74, .15, .15), .25 * g(x, y + .30, .27, .34), .19 * g(x, y - .12, .23, .40), .16 * g(abs(x) - .07, y - .48, .15, .42), .22 * g(x, y - .80, .15, .10))
    return a
def ortu(m, z, mat, tohum=1, en=.40, boy=1.02, sark=.15, yan=.36, serit=True):
    """z: örtünün oturduğu düzlem. Yanlarda ve uçlarda kıvrımla sarkar."""
    r = random.Random(tohum); fa, fb = r.uniform(0, 6), r.uniform(0, 6); nx, ny = ((16, 30), (8, 10), (4, 4))[m.lod]
    def P(i, j):
        u, v = (i / nx - .5) * 2, (j / ny - .5) * 2; X, Y = u * (en + sark), v * (boy + sark * .7); dx, dy = max(0, abs(X) - yan), max(0, abs(Y) - boy)
        zz = z + govde(min(yan, max(-yan, X)), Y) + .006 * sin(Y * 9 + fa) * sin(X * 11 + fb)
        kiv = .035 * sin(Y * 13 + fa) * min(1, dx * 7) + .03 * sin(X * 15 + fb) * min(1, dy * 7); x = X; y = Y
        if dx: x = (1 if X > 0 else -1) * (yan + dx * .22 + kiv); zz -= dx * .93
        if dy: y = (1 if Y > 0 else -1) * (boy + dy * .25 + kiv); zz -= dy * .9
        return (x, y, zz)
    G = [[P(i, j) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        s = serit and m.lod < 2 and j in ((3, 5, ny - 6, ny - 4) if m.lod == 0 else (1, ny - 2))
        for i in range(nx): m.poly([G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]], 'ko-serit' if s else 'ko-' + mat, [(G[j][i][0], j * .08), (G[j][i + 1][0], j * .08), (G[j + 1][i + 1][0], j * .08 + .08), (G[j + 1][i][0], j * .08 + .08)], 1.0)
def dal(m, x, y, z, a):
    """Örtünün üstünde küçük bir defne dalı"""
    if m.lod: return
    with m.at(x, y, z, a):
        m.boru([(-.2, 0, 0), (0, .02, .012), (.2, 0, 0)], .006, 'odun', n=4)
        for k in range(9): t = -.18 + .045 * k; s = 1 if k % 2 else -1; m.poly([(t, 0, .01), (t + .035, s * .03, .02), (t + .075, s * .055, .008), (t + .03, s * .045, .012)], 'defne')
def sedye(mat, tohum, d=False):
    def kur(m):
        m.over = KAT; H = .22
        for s in (1, -1): m.boru([(s * .31, -1.42, H), (s * .31, 1.42, H)], .026, 'odun', n=7 if m.lod == 0 else 4)
        for i in range(9 if m.lod == 0 else 4): y = -.95 + 1.9 * i / (8 if m.lod == 0 else 3); m.box(-.33, y - .035, H + .015, .33, y + .035, H + .04, 'odun-koyu', alt=True)
        for s in (1, -1):
            for y in (-.98, .98): m.box(s * .31 - .03, y - .03, 0, s * .31 + .03, y + .03, H, 'odun-koyu')
        ortu(m, H + .05, mat, tohum)
        if d: dal(m, 0, -.32, H + .295, 20)
    return kur
# ---------------------------------------------------------------- döşeme: tek yüzey (alttaki karanlık yüzler ışık haritasına sızmasın)
def doseme(en, orta, kenar, boy, uc=None):
    """Tek parça (ek yeri ışık haritasında karanlık çizgi bırakıyordu). uc: iki uçta bu kota iner, komşu döşemenin 5 mm altına girer."""
    def kur(m):
        doku(m); Y = [-en / 2, -en / 4, 0, en / 4, en / 2]; Z = [kenar, (orta * 2 + kenar) / 3, orta, (orta * 2 + kenar) / 3, kenar]; n = (round(boy / 3), round(boy / 6), round(boy / 12))[m.lod]; h = boy / 2
        X = sorted({round(-h + boy * i / n, 3) for i in range(n + 1)} | ({-h + .5, h - .5, -h + 3.5, h - 3.5} if uc is not None else set()))
        k = lambda x, z: z if uc is None else uc + (z - uc) * max(0, min(1, (h - abs(x) - .5) / 3))
        for a, b in zip(X, X[1:]):
            for (y0, z0), (y1, z1) in zip(zip(Y, Z), zip(Y[1:], Z[1:])): m.poly([(a, y0, k(a, z0)), (b, y0, k(b, z0)), (b, y1, k(b, z1)), (a, y1, k(a, z1))], 'levha-330', [(a, y0), (b, y0), (b, y1), (a, y1)])
    return kur
# ---------------------------------------------------------------- mavna
def mavna(m):
    F7.mavna330(m); m.parts.pop('yuk', None); m.over.update(KAT)
    with m.part('ortulu'):
        k = 0
        for y, X in ((-2.35, (-1.05, 0, 1.05)), (.15, (-1.08, -.02, 1.06)), (2.5, (-.55, .52))):
            for x in X:
                with m.at(x + .04 * sin(k * 2.3), y + .06 * cos(k * 1.7), 0, (0, 2, -3, 1, -2, 3, -1, 2)[k]):
                    m.box(-.36, -1.0, .24, .36, 1.0, .29, 'odun'); ortu(m, .30, ('krem', 'kahve', 'kursuni', 'civit', 'krem', 'kursuni', 'krem', 'asi')[k], 20 + k, sark=.14)
                k += 1
# ---------------------------------------------------------------- öküz arabası (yükü tek bir keten örtünün altında)
def teker(m, x, y, r=.66):
    n = 28 if m.lod == 0 else 12; e = .045; P = [(cos(2 * pi * i / n), sin(2 * pi * i / n)) for i in range(n + 1)]; ic = r - .1
    for (a, b), (c, d) in zip(P, P[1:]):
        m.poly([(x + e, y + r * a, r + r * b), (x + e, y + r * c, r + r * d), (x - e, y + r * c, r + r * d), (x - e, y + r * a, r + r * b)][::-1], 'dmr')
        m.poly([(x + e, y + ic * a, r + ic * b), (x + e, y + ic * c, r + ic * d), (x - e, y + ic * c, r + ic * d), (x - e, y + ic * a, r + ic * b)], 'odun-koyu')
        for q in (1, -1): f = [(x + q * e, y + ic * a, r + ic * b), (x + q * e, y + r * a, r + r * b), (x + q * e, y + r * c, r + r * d), (x + q * e, y + ic * c, r + ic * d)]; m.poly(f if q > 0 else f[::-1], 'odun-koyu')
    for k in range(10 if m.lod == 0 else 5): t = 2 * pi * k / 10; m.boru([(x, y + .07 * cos(t), r + .07 * sin(t)), (x, y + (ic + .02) * cos(t), r + (ic + .02) * sin(t))], .026, 'odun', n=5)
    m.boru([(x - .13, y, r), (x + .13, y, r)], .09, 'odun-koyu', n=9)
def araba(m):
    m.over = KAT; W, L, Z = .72, 1.55, .92
    m.boru([(-1.0, .15, .66), (1.0, .15, .66)], .05, 'odun-koyu', n=6)
    for x in (-.9, .9): teker(m, x, .15)
    for x in (-.5, .5): m.box(x - .06, -L, .7, x + .06, L, .84, 'odun-koyu', alt=True)
    for i in range(9): m.box(-W, -L + i * .345, .84, W, -L + i * .345 + .33, .89, 'odun', alt=True)
    for s in (1, -1):
        for y in (-1.4, -.5, .5, 1.4): m.box(s * W - .03, y - .03, .8, s * W + .03, y + .03, 1.36, 'odun-koyu')
        for z in (1.08, 1.30): m.box(s * W - .02, -L, z, s * W + .02, L, z + .07, 'odun', alt=True)
    m.boru([(0, L - .2, .78), (0, -L, .80), (0, -4.35, 1.08)], .055, 'odun-koyu', n=6)      # ok
    m.boru([(-1.0, -4.2, 1.22), (-.5, -4.2, 1.33), (0, -4.2, 1.2), (.5, -4.2, 1.33), (1.0, -4.2, 1.22)], .05, 'odun-koyu', n=6)   # boyunduruk
    nx, ny = ((24, 28), (12, 12), (6, 6))[m.lod]                                              # tek örtü: kasanın içinde, altında üç yükselti, kenarları kasa tabanına iner
    def P(i, j):
        u, v = (i / nx - .5) * 2, (j / ny - .5) * 2; ku, kv = max(0, (abs(u) - .8) / .2), max(0, (abs(v) - .85) / .15)
        x = max(-1, min(1, u / .8)) * .61; y = max(-1, min(1, v / .85)) * 1.4; h = .30 + max(govde(x - q, y * .72) for q in (-.40, 0, .40)) * 1.1 + .012 * sin(x * 13 + y * 7) + .01 * sin(y * 17)
        kat = .02 * sin(y * 15 + x * 9) * ku + .02 * sin(x * 17) * kv
        return (x + (1 if u > 0 else -1) * .045 * ku + kat * .5, y + (1 if v > 0 else -1) * .07 * kv + kat, .895 + h * (1 - max(ku, kv)))
    G = [[P(i, j) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx): m.poly([G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]], 'ko-krem', [(i * .07, j * .12), (i * .07 + .07, j * .12), (i * .07 + .07, j * .12 + .12), (i * .07, j * .12 + .12)])
# ---------------------------------------------------------------- buhurdan: elden üç zincirle sarkar (orijin el)
def buhurdan(m):
    m.over = KAT; z = -.52
    if m.lod == 2: m.box(-.06, -.06, z, .06, .06, z + .11, 'tunc'); m.box(-.012, -.012, z + .11, .012, .012, 0, 'tunc'); return
    m.torna([(0, z), (.03, z + .004), (.028, z + .02), (.018, z + .03), (.05, z + .05), (.064, z + .085), (.066, z + .11), (.06, z + .112), (.05, z + .075), (0, z + .06)], 14, 'tunc')
    for k in range(3): t = 2 * pi * k / 3; m.boru([(.062 * cos(t), .062 * sin(t), z + .11), (.02 * cos(t), .02 * sin(t), -.09), (0, 0, 0)], .0035, 'tunc', n=4)
    m.torna([(0, -.1), (.022, -.09), (.024, -.08), (0, -.075)], 8, 'tunc'); m.torna([(0, -.012), (.012, 0), (0, .012)], 6, 'tunc')
# ---------------------------------------------------------------- para masası: keseler, sikkeler, açık tomar
def masa(m):
    m.over = KAT; r = random.Random(4)
    m.box(-.85, -.36, .74, .85, .36, .79, 'odun', alt=True)
    for s in (1, -1):
        for q in (1, -1): m.boru([(s * .7, q * .3, 0), (s * .55, -q * .28, .75)], .03, 'odun-koyu', n=5)
        m.boru([(s * .625, -.02, .37), (0, 0, .4)], .018, 'odun-koyu', n=4)
    def kese(x, y, k=1.): m.torna([(.0, 0), (.085 * k, .012), (.105 * k, .06), (.085 * k, .12), (.035 * k, .165), (.028 * k, .18), (.055 * k, .22), (0, .212)], 10, 'deri') if False else None
    for x, y, k in ((-.62, .12, 1.1), (-.42, .2, .95), (-.5, -.02, 1.0), (-.24, .18, .9), (.7, .2, 1.05)):
        with m.at(x, y, .79, r.uniform(0, 90), k): m.torna([(0, 0), (.085, .008), (.105, .06), (.085, .12), (.032, .165), (.026, .18), (.052, .22), (0, .212)], 10, 'deri'); m.halka_silme(.034, .165, [(0, 0), (.008, .006), (0, .014)], 'ip') if False else None
    for i in range(7):
        x, y = -.12 + (i % 4) * .1, -.14 + (i // 4) * .11; h = r.randint(3, 9) * .006
        with m.at(x, y, .79): m.torna([(.03, 0), (.03, h), (0, h)], 10, 'altin')
    for i in range(14):
        with m.at(r.uniform(-.7, .3), r.uniform(-.3, .1), .79): m.torna([(.028, 0), (.028, .005), (0, .005)], 8, 'altin')
    n = 8; Q = [(.42 + .2 * i / n, .795 + .012 * sin(pi * i / n)) for i in range(n + 1)]
    for (a, za), (b, zb) in zip(Q, Q[1:]): m.poly([(a, -.24, za), (b, -.24, zb), (b, .12, zb), (a, .12, za)], 'ko-krem')
    for x in (.42, .62): m.boru([(x, -.27, .812), (x, .15, .812)], .018, 'odun-koyu', n=6)
def kose_kapali():
    """Kitin köşe modülü; açık dükkânların yerine inik kepenk (kaynak dosya salt okunur, yalnız işlev sarılır)."""
    import importlib.util as U
    y = '/home/user/istanbul-3d/production/claude/2-nova-roma-330/revakli-cadde-kose/build.py'; b = U.spec_from_file_location('kose_kaynak', y); k = U.module_from_spec(b); b.loader.exec_module(k); asil = k.cephe7
    k.cephe7 = lambda m, x0, x1, bol, pen, **q: asil(m, x0, x1, [(w, 'kapali' if h in ('acik', 'yarim') else h) for w, h in bol], pen, **q)
    return k.kur
G1 = {'genel': ((3.2, -3.6, 1.9), (0, 0, .4), 34)}
IS = [
    dict(id='cadde-a', ad='Revaklı cadde, kepenkler inik', kur=cadde(('kapali', 'kapali', 'kapali', 'kapali'), 5), butce=(16000, 2600, 300), gorus={'cadde': ((-13, -9, 1.65), (3, 3, 4.2), 34)}, **GOLGE),
    dict(id='cadde-b', ad='Revaklı cadde, bir dükkân yarı açık kalmış', kur=cadde(('kapali', 'yarim', 'kapali', 'kapali'), 2), butce=(16000, 2600, 300), gorus={'cadde': ((-13, -9, 1.65), (3, 3, 4.2), 34)}, **GOLGE),
    dict(id='kose', ad='Revaklı köşe, kepenkler inik', kur=kose_kapali(), butce=(16000, 2600, 300), gorus={'kose': ((12, -12, 1.65), (-3, 3, 5), 34)}, **GOLGE),
    dict(id='yol', ad='Cadde döşemesi', kur=doseme(10.3, .12, .04, 96, .09)), dict(id='meydan', ad='Rıhtım meydanı döşemesi', kur=doseme(10.8, .095, .095, 168)),
    dict(id='sedye-a', ad='Örtülü sedye', kur=sedye('krem', 3, True), gorus=G1), dict(id='sedye-b', ad='Örtülü sedye', kur=sedye('kahve', 8), gorus=G1), dict(id='sedye-c', ad='Örtülü sedye', kur=sedye('civit', 5), gorus=G1),
    dict(id='mavna', ad='Ölüleri taşıyan mavna', kur=mavna, gorus={'genel': ((7, -10, 5), (0, 0, .4), 34)}),
    dict(id='araba', ad='Örtülü öküz arabası', kur=araba, gorus={'genel': ((5, -6, 2.6), (0, -.8, .8), 34)}),
    dict(id='buhurdan', ad='Buhurdan', kur=buhurdan, gorus={'genel': ((.6, -1.0, 0), (0, 0, -.25), 34)}), dict(id='masa', ad='Para masası', kur=masa, gorus={'genel': ((1.4, -2.0, 1.9), (0, 0, .7), 34)}),
]
for q in IS: q.setdefault('butce', (16000, 4000, 900)); q.setdefault('guven', 'E'); q.setdefault('kaynak', 'Prokopios 2.22-23; biçim temsilî')
uret(__file__, IS)
