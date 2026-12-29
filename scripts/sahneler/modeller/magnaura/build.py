"""Magnaura kabul salonu, 949. Blender ekseni: Y+ apsis (doğu), sahnede −Z. Sıfır: orta nefin ortasında döşeme.
Plan TEMSİLÎ: iki sütun sırası, yan nefler, doğuda üç apsis (Mango, ODB 'Magnaura': iki yan nefli bazilika, doğuda apsisler; De Cer. II.15 dört sütundan söz eder, Berger 10. yy'da kapalı haç plan önerir). Ölçüler tahmin.
Parçalar: yan (r 0 ve 180) · dogu · bati · tavan · doseme · bema · perde · taht (hareketli) · perde-taht · agac · kus / kanat · avize · avize-yan · koltuk · sancaklik"""
import sys, json, importlib.util
from pathlib import Path
sys.dont_write_bytecode = True; KOK = Path(__file__).resolve().parent; sys.path.insert(0, str(KOK)); sys.path.insert(0, str(KOK.parent / 'ayasofya-ic'))
_s = importlib.util.spec_from_file_location('ayasofya_ic', KOK.parent / 'ayasofya-ic/build.py'); ai = importlib.util.module_from_spec(_s); _s.loader.exec_module(ai)
from coklu import uret
from ist3d.model import *
from math import degrees, asin
import dokular_mg
icdilim, ictorna, bolme, pbol, dbol, oy, kus_ = ai.icdilim, ai.ictorna, ai.bolme, ai.pbol, ai.dbol, ai.oy, ai.kus
X, L, XD, HT, HY = 6.2, 14., 11., 12.9, 7.6           # orta nef yarı eni, yarı boy, dış duvar, tavan, yan nef tavanı
KT, KM = ai.KT, ai.KM; BZ, BY = 1.05, 9.9; RA, CA = 4.5, 14.9     # bema kotu, ön kenarı; apsis yarıçapı, merkezi
MAT = {**ai.MAT, 'kap2': ('ai-kaplama', dict(renkler=(('#D9D0BE', '#94897A'), ('#CDB9A0', '#8A6C50')), cerceve='#5B2A30', cw=.07, guc=.7, iri=True, seed=33)), 'ipek': ('mg-ipek', dict(iki_yuz=True)), 'ipek-k': ('mg-ipek', dict(renk='#7C2426', koyu='#360E10', seed=82, iki_yuz=True)), 'ipek-y': ('mg-ipek', dict(renk='#24483C', koyu='#0E221C', seed=83, iki_yuz=True)),
       'kaset': ('mg-kaset', {}), 'mucevher': ('mg-mucevher', {}), 'parlak': ('yaldiz', dict(renk='#D9AC50', leke='#B5853A', rough=.3)), 'yaprak': ('yaldiz', dict(renk='#B9842E', leke='#8A5A1C', rough=.5, iki_yuz=True)), 'kanat': ('yaldiz', dict(renk='#C48F38', leke='#8E5E20', rough=.42, iki_yuz=True)), 'dal': ('yaldiz', dict(renk='#A8732A', leke='#7A4E1C', rough=.42)), 'tuy': ('yaldiz', dict(renk='#E9C46A', leke='#C08A34', rough=.26)), 'kiris': ('ai-altin', dict(renk='#B88434', seed=9)), 'yesil-ust': ('ai-bres', dict(seed=52, rough=.22)), 'karanlik': ('karanlik', {}), 'yastik': ('bez', dict(renk='#6E1F33')), 'ahsap': ('ahsap', dict(renk='#5A3A22'))}
def b(kur):
    def k(m): m.over = MAT; kur(m)
    return k
SIL = [(0, 0), (.06, .04), (.09, .14), (.28, .28), (.34, .31), (.34, .44), (.28, .5), (0, .5)]
def serit(m, xy, z, h=.62, cik=.03):                  # bezeme kuşağı: duvar boyunca, 0-1 dik doku
    for p, q in zip(xy, xy[1:]):
        l = hypot(q[0] - p[0], q[1] - p[1]); nx, ny = (q[1] - p[1]) / l * cik, -(q[0] - p[0]) / l * cik; k = l / .8
        m.poly([(p[0] + nx, p[1] + ny, z), (q[0] + nx, q[1] + ny, z), (q[0] + nx, q[1] + ny, z + h), (p[0] + nx, p[1] + ny, z + h)], 'kusak', [(0, 0), (k, 0), (k, 1), (0, 1)])
def yan(m):
    A, B = (X, L), (X, -L)
    m.duvar(A, B, 5.3, 8.0, 'ajur', [oy(4 * (i + .5), 0, 3.35, 1.675, KT, ic='kusak') for i in range(7)], kalin=.8, arka=True); serit(m, [A, B], 7.2, .72)
    m.silme([A, B], 8.0, SIL, 'ajur', kapali=False)
    m.duvar(A, B, 8.5, HT, 'altin', [oy(4 * (i + .5), .85, 1.75, 2.75, KM, 'mermer') for i in range(7)], kalin=.8, arka=True, uvk=(0, 0))
    for i in range(7): pbol(m, A, B, 4 * (i + .5), 9.35, 1.75, 2.75, .8, nx=2, nz=3)
    serit(m, [A, B], 8.5, .6); serit(m, [A, B], 12.32 - .56, .56)
    m.silme([A, B], HT - .55, SIL, 'kiris', kapali=False)
    for i in range(8):
        y = -L + 4 * i; w = .36; a, c = max(-L, y - w), min(L, y + w); m.box(X - .02, a, 4.92, X + .82, c, 5.32, 'silme', alt=True, ust=False)
        if 0 < i < 7: m.sutun(X + .4, y, 0, 4.94, .62, 'bizans', 'porfir' if i % 2 else 'yesil', mat_baslik='ajur', mat_kaide='mermer', n=22 if m.lod == 0 else None, abak=.8)
        else: m.box(X, a, 0, X + .8, c, 4.92, 'kap2')
    # yan nef: tavan, dış duvar
    Y0, Y1 = -L, L; x0 = X + .8
    m.poly([(x0, Y0, HY), (x0, Y1, HY), (XD, Y1, HY), (XD, Y0, HY)], 'desen')
    for i in range(8): y = -L + 4 * i; m.box(x0, max(-L, y - .14), HY - .3, XD, min(L, y + .14), HY, 'kiris', alt=True, ust=False)
    m.duvar((XD, L), (XD, -L), 0, .5, 'mermer'); m.duvar((XD, L), (XD, -L), .5, 3.7, 'kap', uvk=(0, -.5)); serit(m, [(XD, L), (XD, -L)], 3.7, .5); m.duvar((XD, L), (XD, -L), 4.2, HY, 'kap2', [oy(4 * (i + .5), .35, 1.5, 2.3, KT, 'mermer') for i in range(7)], kalin=.7, uvk=(0, -4.2))
    for i in range(7): pbol(m, (XD, L), (XD, -L), 4 * (i + .5), 4.55, 1.5, 2.3, .7, nx=2, nz=3)
def _nis(m, cx, cy, R, z1, mat_alt='kap', n=16, tepe='altin'):
    icdilim(m, cx, cy, R, 180, 0, 0, z1, mat_alt, n=n * 2); k = 10 if m.lod == 0 else 5; ictorna(m, cx, cy, [(R * cos(pi / 2 * i / k), z1 + R * sin(pi / 2 * i / k)) for i in range(k + 1)], 180, 0, n, tepe)
    ictorna(m, cx, cy, [(R - .001, z1 - .16), (R - .08, z1 - .1), (R - .1, z1 - .02), (R - .001, z1 + .02)], 180, 0, n, 'mermer')
def dogu(m):
    P, Q = (-X, L), (X, L); op = [oy(X, 0, 8.4, 10.4, None, ic='kusak')]
    m.duvar(P, Q, 0, HT, 'altin', op, kalin=.9)
    for s in (-1, 1):                                   # kemerin iki yanında mermer kaplama ve porfir ince sütun
        a, c = (-X, -4.2) if s < 0 else (4.2, X); q = L - .03; m.duvar((a, q), (c, q), 0, 5.6, 'kap2'); serit(m, [(a, q), (c, q)], 5.6, .7)
        m.sutun(s * 4.42, L - .3, BZ, 5.0, .34, 'bizans', 'porfir', mat_baslik='parlak', mat_kaide='mermer', n=16)
        m.box(s * 4.42 - .26, L - .55, BZ + 5.0, s * 4.42 + .26, L - .02, BZ + 5.3, 'silme', alt=True)
    n = 30; f = lambda u, v, d: (u, L + d, v); K = [((-4.2 * cos(pi * i / n), 6.2 + 4.2 * sin(pi * i / n)), (-4.95 * cos(pi * i / n), 6.2 + 4.95 * sin(pi * i / n))) for i in range(n + 1)]; kus_(m, f, K, .75)
    serit(m, [P, Q], 12.32 - .56, .56); m.silme([P, Q], HT - .55, SIL, 'kiris', kapali=False); n = 26; W = pi * RA; pen = [oy(W / 2 + d * 3.35, 2.6, 1.5, 2.7, KT, 'mermer') for d in (-1, 0, 1)]
    icdilim(m, 0, CA, RA, 180, 0, 0, 1.4, 'mermer', n=n * 2); icdilim(m, 0, CA, RA, 180, 0, 1.4, 6.0, 'kap', pen, kalin=.8, n=n * 2, uvk=0)
    for d in (-1, 0, 1): dbol(m, 0, CA, RA, 90 - degrees(d * 3.35 / RA), 4.0, 1.5, 2.7, .8, nx=2, nz=3)
    ictorna(m, 0, CA, [(RA - .001, 5.95), (RA - .1, 6.02), (RA - .24, 6.14), (RA - .26, 6.28), (RA - .001, 6.3)], 180, 0, n, 'ajur')
    k = 14 if m.lod == 0 else 6; ictorna(m, 0, CA, [(RA * cos(pi / 2 * i / k), 6.3 + RA * sin(pi / 2 * i / k)) for i in range(k + 1)], 180, 0, n, 'altin')
    g = lambda u, v, d: ((RA + d) * cos(v / RA) * cos(pi - u / RA), CA + (RA + d) * cos(v / RA) * sin(pi - u / RA), 6.3 + (RA + d) * sin(v / RA)); kus_(m, g, [((W * i / n, .25), (W * i / n, .95)) for i in range(n + 1)], .7, cik=.03)
    if m.lod == 0:                                      # yarım kubbede altın haçlı madalyon (temsilî)
        for r0, r1, mt, c_ in ((0, 1.15, 'mavi', .02), (1.15, 1.42, 'kusak', .03)):
            for i in range(28):
                a0, a1 = TAU * i / 28, TAU * (i + 1) / 28; q = [g(W / 2 + r * cos(a), RA * radians(50) + r * sin(a), -c_) for r, a in (((r0, a0), (r1, a0), (r1, a1), (r0, a1)) if r0 else ((0, 0), (r1, a0), (r1, a1)))]; m.poly(q, mt, [(i * .25, 0), (i * .25, 1), (i * .25 + .25, 1), (i * .25 + .25, 0)] if r0 else None)
        for hw, hh, dv in ((.09, .85, 0), (.62, .09, .2)): m.poly([g(W / 2 + u, RA * radians(50) + v + dv, -.06) for u, v in ((-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh))], 'parlak')
    for s in (-1, 1):                                   # yan apsisler
        cx = s * 8.9; a, c = (-XD, -X - .8) if s < 0 else (X + .8, XD); m.duvar((a, L), (c, L), 0, HY, 'kap2', [oy((c - a) / 2 + (cx - (a + c) / 2), 0, 2.9, 5.65, KT, ic='mermer')], kalin=.4)
        _nis(m, cx, L + .4, 1.45 + .0, 4.2)
        m.prizma([(cx - 1.45, L - .5), (cx + 1.45, L - .5), (cx + 1.45, L + .4)] + [(cx + 1.45 * cos(pi * i / 14), L + .4 + 1.45 * sin(pi * i / 14)) for i in range(1, 14)] + [(cx - 1.45, L + .4)], 0, .34, 'mermer', mat_ust='yesil-ust')
def bati(m):
    P, Q = (X, -L), (-X, -L); m.duvar(P, Q, 0, 7.4, 'kap2', [Op(X, 0, 3.4, 5.3, 'dik', dolgu=None, cerceve=('silme', .4, .1), ic='mermer')], kalin=.9); serit(m, [P, Q], 7.4, .72); m.silme([P, Q], 8.12, SIL, 'ajur', kapali=False)
    m.duvar(P, Q, 8.5, HT, 'altin', [oy(X + d * 3.4, .85, 1.75, 2.75, KM, 'mermer') for d in (-1, 0, 1)], kalin=.8)
    for d in (-1, 0, 1): pbol(m, P, Q, X + d * 3.4, 9.35, 1.75, 2.75, .8, nx=2, nz=3)
    serit(m, [P, Q], 8.5, .6); serit(m, [P, Q], 12.32 - .56, .56)
    m.silme([P, Q], HT - .55, SIL, 'kiris', kapali=False); y = -L - .9; m.poly([(2.4, y - 1.2, 0), (-2.4, y - 1.2, 0), (-2.4, y - 1.2, 6), (2.4, y - 1.2, 6)], 'kap2'); m.poly([(-2.4, y - 1.2, 0), (2.4, y - 1.2, 0), (2.4, y + .9, 0), (-2.4, y + .9, 0)], 'mermer')
    for s in (-1, 1): m.poly([(s * 2.4, y - 1.2, 0), (s * 2.4, y, 0), (s * 2.4, y, 6), (s * 2.4, y - 1.2, 6)][::s], 'kap2')
    m.poly([(-2.4, y - 1.2, 6), (-2.4, y, 6), (2.4, y, 6), (2.4, y - 1.2, 6)], 'ahsap')
    for s in (-1, 1): a, c = (XD, X + .8) if s > 0 else (-X - .8, -XD); m.duvar((a, -L), (c, -L), 0, HY, 'kap2', [Op(abs(a - c) / 2, 0, 1.7, 3.2, 'dik', dolgu='kapi', derin=.25, cerceve=('silme', .3, .08))]); serit(m, [(a, -L), (c, -L)], 3.7, .5)
def tavan(m):                                          # kasetli altın tavan (laquear)
    nx, ny = 8, 18; dx, dy = 2 * X / nx, 2 * L / ny; z = HT + .34
    for i in range(nx):
        for j in range(ny): a, c = -X + dx * i, -L + dy * j; m.poly([(a, c, z), (a, c + dy, z), (a + dx, c + dy, z), (a + dx, c, z)], 'kaset', [(0, 0), (0, 1), (1, 1), (1, 0)])
    for i in range(nx + 1): x = -X + dx * i; m.box(max(-X, x - .13), -L, HT - .1, min(X, x + .13), L, z, 'kiris', alt=True, ust=False)
    for j in range(ny + 1): y = -L + dy * j; m.box(-X, max(-L, y - .12), HT - .06, X, min(L, y + .12), z, 'kiris', alt=True, ust=False)
def doseme(m):
    for i in range(6):
        for j in range(8): a, c = -11 + 22 * i / 6, -14 + 3.5 * j; e, g_ = a + 22 / 6, c + 3.5; m.poly([(a, c, 0), (e, c, 0), (e, g_, 0), (a, g_, 0)], 'doseme')
    for s in (-1, 1): m.box(s * 2.05 - .16, -13.6, -.02, s * 2.05 + .16, 7.6, .012, 'yesil-ust')
    for k, y in enumerate((-11.6, -8.2, -4.8, -1.4, 2.0, 5.4)):        # eksende porfir ve yeşil diskler
        for r0, r1, mt in ((0, .82, 'porfir' if k % 2 else 'yesil-ust'), (.82, 1.02, 'mermer'), (1.02, 1.5, 'yesil-ust' if k % 2 else 'porfir'), (1.5, 1.62, 'mermer')):
            n = 40
            for i in range(n):
                a0, a1 = TAU * i / n, TAU * (i + 1) / n; q = [(r * cos(a), y + r * sin(a), .012) for r, a in (((r0, a0), (r1, a0), (r1, a1), (r0, a1)) if r0 else ((0, 0), (r1, a0), (r1, a1)))]; m.poly(q, mt)
def bema(m):
    arc = [(RA * cos(pi * i / 24), CA + RA * sin(pi * i / 24)) for i in range(25)]; m.prizma([(-X, BY), (X, BY), (X, L), (4.2, L), (4.2, CA)] + [(RA, CA)] + arc[1:] + [(-4.2, CA), (-4.2, L), (-X, L)], 0, BZ, 'kap2', mat_ust='doseme')
    m.silme([(-X, BY), (X, BY)], BZ - .16, [(0, 0), (.05, .03), (.07, .13), (.02, .16), (0, .16)], 'mermer', kapali=False)
    for i in range(6): y0 = BY - .32 * (6 - i); m.box(-2.55, y0, 0, 2.55, BY + .02 if i == 5 else y0 + .34, .175 * (i + 1) - (.012 if i == 5 else 0), 'yesil', mat_ust='yesil-ust')
    for s in (-1, 1):                                   # aslan kaideleri
        x = s * 3.5; m.kutu(x, 8.45, 0, 1.75, 2.34, .14, 'mermer'); m.kutu(x, 8.45, .14, 1.5, 2.1, .52, 'porfir'); m.kutu(x, 8.45, .66, 1.75, 2.34, .14, 'mermer', alt=True)
        for a, c in ((4.45, 6.15),):                    # bemanın önünde oyma mermer korkuluk
            x0, x1 = (a, c) if s > 0 else (-c, -a); m.box(x0, BY + .06, BZ, x1, BY + .16, BZ + .85, 'ajur', ust=False); m.box(x0 - .02, BY + .02, BZ + .85, x1 + .02, BY + .2, BZ + .97, 'parlak', alt=True)
            for x_ in (x0, x1): m.kutu(x_, BY + .11, BZ, .2, .2, 1.12, 'mermer')
    # tahtın altındaki tunç çerçeveli boşluk (mil buradan çıkar)
    y = 11.7
    for a, c, d, e in ((-.62, -.62, .62, -.42), (-.62, .42, .62, .62), (-.62, -.42, -.42, .42), (.42, -.42, .62, .42)): m.box(a, y + c, BZ, d, y + e, BZ + .035, 'tunc')
    m.poly([(-.42, y - .42, BZ + .012), (.42, y - .42, BZ + .012), (.42, y + .42, BZ + .012), (-.42, y + .42, BZ + .012)], 'karanlik')
# ---------------------------------------------------------------- perdeler
def _kumas(m, f, nu, nv, mat, uv):
    if m.lod: nu, nv = nu // 2, nv // 2
    for i in range(nu):
        for j in range(nv): q = [(i / nu, j / nv), ((i + 1) / nu, j / nv), ((i + 1) / nu, (j + 1) / nv), (i / nu, (j + 1) / nv)]; m.poly([f(*p) for p in q], mat, [uv(*p) for p in q])
def perde(m, mat='ipek', W=3.28, H=4.75, bag=1.55):    # sütun arası ipek: iki kanat, ortası açık, sütuna bağlı. Yüzü −Y
    m.boru([(-W / 2 - .05, 0, H + .02), (W / 2 + .05, 0, H + .02)], .028, 'parlak', n=6)
    for s in (-1, 1):
        def gen(v):                                     # v 0 alt … 1 üst
            z = v * H; return .30 + .34 * max(0, 1 - z / bag) ** 1.3 if z < bag else .30 + (W / 2 * .97 - .30) * ((z - bag) / (H - bag)) ** 1.7
        def f(u, v): z = v * H; g = gen(v); k = g / (W / 2); return (s * (W / 2 - g * u), -.05 - (.075 - .03 * k) * sin(u * TAU * 6.5 + .6 * v) - .03 * sin(u * TAU * 2.3 + 1), max(.03, z - (.10 * u * (z > bag) * (1 - v) * 4)))
        _kumas(m, f, 36, 16, mat, lambda u, v: (u * W * .62 * s, v * H))
        zb = bag
        with m.at(s * (W / 2 - .15), -.05, zb - .06): m.torna([(.17, 0), (.185, .05), (.17, .1)], 12, 'parlak')
def perde_kapi(m): m.over['ipek-k'] = MAT['ipek-k']; m.boru([(-1.75, 0, 5.02), (1.75, 0, 5.02)], .035, 'parlak'); [_kumas(m, lambda u, v, s=s: (s * (1.7 - 1.62 * u), -.02 - .07 * sin(u * TAU * 8 + s) * (1 - .3 * v), .03 + v * 5.0), 48, 6, 'ipek-k', lambda u, v, s=s: (s * u * 2.6, v * 5.0)) for s in (-1, 1)]
def perde_taht(m): _kumas(m, lambda u, v: (u * 1.16, -.055 * sin(u * TAU * 6) * (1 - .25 * v), v * 2.9), 48, 5, 'ipek', lambda u, v: (u * 1.7, v * 2.9))   # x 0 (dikmeye bağlı) → 1,16
# ---------------------------------------------------------------- taht. Sıfır: bema döşemesi, tahtın ortası; önü −Y
def taht(m):
    m.box(-1.45, -1.3, .05, 1.45, 1.2, .26, 'mucevher', alt=True, mat_ust='yastik'); m.silme([(-1.45, -1.3), (1.45, -1.3), (1.45, 1.2), (-1.45, 1.2)], .20, [(0, 0), (.06, .02), (.06, .08), (0, .1)], 'parlak'); m.silme([(-1.45, -1.3), (1.45, -1.3), (1.45, 1.2), (-1.45, 1.2)], .05, [(0, 0), (.05, .0), (.05, .05), (0, .07)], 'parlak')
    m.pahli(0, -.62, .26, .95, .5, .2, 'mucevher'); m.pahli(0, -.62, .46, .86, .42, .05, 'yastik')                      # ayak taburesi
    m.box(-.98, -.28, .26, .98, .62, .82, 'mucevher'); m.pahli(0, .13, .82, 1.62, .78, .16, 'yastik', p=.06)              # sedir
    for s in (-1, 1):                                   # kolçaklar
        m.box(s * .9 - .1, -.3, .82, s * .9 + .1, .6, 1.22, 'mucevher'); m.boru([(s * .9, -.38, 1.27), (s * .9, .55, 1.27)], .085, 'parlak', n=10, uc=True)
        with m.at(s * .9, -.42, 1.27): m.torna([(.02, -.12), (.11, -.05), (.125, .0), (.11, .06), (.02, .12)], 12, 'parlak')
    n = 16; ark = [(.98, .26), (.98, 2.35)] + [(.98 * cos(pi * i / n), 2.35 + .98 * sin(pi * i / n) * .95) for i in range(1, n)] + [(-.98, 2.35), (-.98, .26)]                          # yuvarlak tepeli arkalık
    for y, mt, k in ((.6, 'mucevher', 1.), (.575, 'ipek', .8)):
        q = [(x * k, y, .26 + (z - .26) * (k if z > 1 else 1) + (.25 if k < 1 and z > 1 else 0)) for x, z in ark]; m.fill(q[::-1], mt)
    m.fill([(x, .7, z) for x, z in ark], 'parlak'); m.boru([(x, .64, z) for x, z in ark], .075, 'parlak', n=8)
    for x, z in ark[1:-1:2]: 
        with m.at(x, .64, z): m.torna([(.0, -.09), (.1, -.04), (.11, 0), (.1, .04), (.0, .09)], 8, 'mermer')
    # dört ince sütun ve kubbecikli örtü
    for s in (-1, 1):
        for y in (-1.12, 1.02): m.sutun(s * 1.27, y, .26, 2.95, .15, 'bizans', 'parlak', mat_baslik='parlak', mat_kaide='parlak', n=12, abak=.24)
        m.box(s * 1.27 - .03, -.98, .26, s * 1.27 + .03, .9, 1.05, 'mucevher'); m.box(s * 1.27 - .06, -1.0, 1.05, s * 1.27 + .06, .92, 1.13, 'parlak', alt=True)
        _kumas(m, lambda u, v, s=s: (s * (1.27 + .04 * sin(u * TAU * 5)), .95 - u * (.55 + .5 * v ** 2), 1.1 + v * 2.1), 24, 6, 'ipek', lambda u, v: (u * 1.3, v * 2.1))
    K = [(-1.42, -1.27), (1.42, -1.27), (1.42, 1.17), (-1.42, 1.17)]; m.prizma(K, 3.21, 3.46, 'mucevher', mat_ust='parlak', alt=True); m.silme(K, 3.42, [(0, 0), (.08, .05), (.1, .12), (0, .14)], 'parlak'); m.silme(K, 3.19, [(0, 0), (.04, .0), (.04, .06), (0, .08)], 'parlak')
    with m.at(0, -.05, 3.5, 22.5):
        m.torna([(1.18, 0), (1.18, .16)], 8, 'mucevher'); m.torna([(1.24, .16), (1.18, .4), (.98, .72), (.66, .98), (.28, 1.13), (.1, 1.18)], 16, 'altin')
        for i in range(8):
            with m.at(rot=45 * i): m.boru([(1.24, 0, .17), (1.19, 0, .42), (.99, 0, .74), (.67, 0, 1.0), (.28, 0, 1.15), (.1, 0, 1.2)], .03, 'parlak', n=5)
        m.torna([(.1, 1.17), (.05, 1.24), (.12, 1.34), (.05, 1.44), (.02, 1.5)], 10, 'parlak'); m.box(-.025, -.02, 1.48, .025, .02, 1.86, 'parlak'); m.box(-.13, -.02, 1.66, .13, .02, 1.71, 'parlak', alt=True)
    for x, y in K:
        with m.at(x * .95, y * .95, 3.56): m.torna([(.05, 0), (.03, .06), (.11, .17), (.1, .25), (.0, .36)], 10, 'parlak')
    # vidalı mil: Liutprand düzeni bilmiyordu, üzüm cenderesinin vidasını yakıştırdı
    m.torna([(.2, -6.7), (.2, .06)], 14, 'tunc'); T = 17; k = 12 if m.lod == 0 else 6; m.boru([(.225 * cos(TAU * i / k), .225 * sin(TAU * i / k), -6.7 + 6.7 * i / (T * k)) for i in range(T * k + 1)], .055, 'parlak', n=5)
    m.torna([(.34, -.12), (.5, -.03), (.52, .05)], 16, 'parlak', alt=True)
def koltuk(m):                                         # yan nişte boş taht (önü −Y)
    m.box(-.62, -.4, 0, .62, .45, .48, 'mucevher'); m.pahli(0, 0, .48, 1.1, .7, .14, 'yastik', p=.05); n = 10; A = [(.62, 0), (.62, 1.5)] + [(.62 * cos(pi * i / n), 1.5 + .6 * sin(pi * i / n)) for i in range(1, n)] + [(-.62, 1.5), (-.62, 0)]
    m.fill([(x, .44, z) for x, z in A][::-1], 'ipek-k'); m.boru([(x, .46, z) for x, z in A], .06, 'parlak', n=6)
    for s in (-1, 1): m.boru([(s * .58, -.42, .95), (s * .58, .42, .95)], .055, 'parlak', n=6, uc=True); m.box(s * .58 - .04, -.4, .48, s * .58 + .04, -.32, .95, 'parlak')
# ---------------------------------------------------------------- altın ağaç ve kuşlar
KUS = []
def agac(m):
    r = random.Random(949); m.torna([(.62, 0), (.62, .08), (.5, .12), (.46, .42), (.56, .48), (.56, .56), (.3, .6)], 20, 'porfir', ust=True, mat_ust='parlak'); m.torna([(.57, .47), (.6, .5), (.6, .55), (.57, .57)], 20, 'parlak'); H0 = .58; KUS.clear()
    for k in range(3):                                  # burulmuş üç gövde
        P = [(.10 * cos(TAU * k / 3 + t * 5) * (1.25 - .5 * t), .10 * sin(TAU * k / 3 + t * 5) * (1.25 - .5 * t), H0 + 1.25 * t) for t in [i / 12 for i in range(13)]]; m.boru(P, [.11 - .035 * i / 12 for i in range(13)], 'dal', n=8)
    def yap(p, yon, boy):                               # gergin altın yaprak
        d = Vector(yon).normalized(); y = d.cross(Vector((0, 0, 1))); y = (y if y.length > .1 else Vector((1, 0, 0))).normalized(); u = y.cross(d); p = Vector(p); c = p + d * boy * .5 + u * boy * .1; q = p + d * boy - u * boy * .12; g = y * boy * .27
        for s in (1, -1): m.poly([p, c + g * s, q, c][::s], 'yaprak')
    def dal(p, yon, boy, kal, ker):
        P = [Vector(p)]; d = Vector(yon).normalized(); n = 7; K = [kal * (1 - .6 * i / n) for i in range(n + 1)]
        for i in range(n):
            d = (d + Vector((r.uniform(-.16, .16), r.uniform(-.16, .16), r.uniform(-.02, .16)))).normalized(); P.append(P[-1] + d * boy / n)
            if ker < 2 or i > 2:
                for _ in range(3 if ker == 2 else 1): yap(P[-1], d + Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.5, .8))), r.uniform(.14, .23))
        m.boru(P, K, 'dal', n=6 if ker < 2 else 4)
        if ker < 2:
            for _ in range(4 if ker == 0 else 3):
                j = r.randint(3, n); a = r.uniform(0, TAU); dal(P[j], P[j] - P[j - 1] + Vector((cos(a), sin(a), r.uniform(-.1, .7))) * .16, boy * r.uniform(.42, .62), K[j] * .75, ker + 1)
        elif r.random() < .85: 
            for _ in range(3): yap(P[-1], d + Vector((r.uniform(-.8, .8), r.uniform(-.8, .8), r.uniform(-.3, .6))), r.uniform(.16, .25))
        if ker == 1: KUS.append([round(v, 3) for v in P[5]] + [round(degrees(atan2(d.x, -d.y)) + r.uniform(-60, 60))])
    for i in range(6): a = TAU * i / 6 + .3; dal((.07 * cos(a), .07 * sin(a), H0 + 1.0 + .05 * i), (cos(a), sin(a), .62 + .12 * (i % 2)), 1.35 - .06 * (i % 3), .055, 0)
    dal((0, 0, H0 + 1.2), (.05, .05, 1), 1.5, .06, 0)
    if m.lod == 0: json.dump(KUS, open(KOK / 'kuslar.json', 'w'))
def kus(m):                                            # altın kuş: boy ~.3 m, önü −Y, ayakları 0'da
    H = [(-.155, .150, .018, .02), (-.12, .165, .045, .042), (-.085, .150, .048, .05), (-.03, .115, .062, .066), (.04, .095, .055, .056), (.1, .095, .03, .028), (.14, .095, .018, .012)]; n = 9
    R = [[(a * cos(TAU * i / n), y, z + c * sin(TAU * i / n)) for i in range(n)] for y, z, a, c in H]; m.loft([q[::-1] for q in R], 'tuy', ust=True, alt=True)
    m.loft([[(.016 * cos(TAU * i / 5), -.156, .152 + .014 * sin(TAU * i / 5)) for i in range(5)], [(.002 * cos(TAU * i / 5), -.215, .142 + .002 * sin(TAU * i / 5)) for i in range(5)]], 'kiris')
    for k in range(-2, 3): a = k * .16; m.poly([(-.012 + .01 * k, .12, .1), (.012 + .01 * k, .12, .1), (sin(a) * .2 + .022, .12 + cos(a) * .2, .115 - .01 * abs(k)), (sin(a) * .2 - .022, .12 + cos(a) * .2, .115 - .01 * abs(k))], 'yaprak')
    for s in (-1, 1): m.boru([(s * .022, .0, .07), (s * .024, -.012, 0)], .006, 'kiris', n=4); m.poly([(s * .036, -.125, .176), (s * .043, -.112, .176), (s * .042, -.118, .188)][::s], 'karanlik')
def kanat(m):                                          # sağ kanat: menteşe x 0'da, dışa +X. Kapalıyken gövdeye iner
    P = [(0, -.05, 0), (.04, -.07, .004), (.09, -.045, .0), (.125, .04, -.006), (.11, .085, -.004), (.07, .1, -.002), (.035, .095, 0), (0, .07, 0)]; m.fill(P, 'kanat'); [m.boru([(.02, -.04 + .025 * k, .005), (.115 - .012 * k, .02 + .022 * k, .002)], .004, 'kiris', n=3) for k in range(4)]
def avize(H):
    def k(m): ai._disk(m, .8, 16); m.boru([(0, 0, 1.2), (0, 0, H)], .014, 'gumus', n=5)
    return k
MAT['mavi'] = ('ai-altin', dict(renk='#27456B', seed=14))
B9 = (60000, 30000, 20000); g = {'ic': ((-3.2, -10, 2.2), (.6, 12, 4.2), 60), 'yan': ((0, 6, 2), (9, -6, 5), 70)}
def hepsi(m):                                          # yalnız taslak denetimi
    yan(m)
    with m.at(rot=180): yan(m)
    dogu(m); bati(m); tavan(m); doseme(m); bema(m)
    with m.at(0, 11.7, BZ): taht(m)
    with m.at(4.2, 6.2, 0): agac(m)
Q = [('yan', yan), ('dogu', dogu), ('bati', bati), ('tavan', tavan), ('doseme', doseme), ('bema', bema), ('perde', perde), ('perde-yesil', lambda m: perde(m, 'ipek-y')), ('perde-kapi', perde_kapi), ('perde-taht', perde_taht), ('taht', taht), ('koltuk', koltuk), ('agac', agac), ('kus', kus), ('kanat', kanat), ('avize', avize(7.4)), ('avize-yan', avize(3.2))]
if __name__ == '__main__': uret(__file__, ([dict(id='hepsi', ad='deneme', kur=b(hepsi), butce=(400000, 200000, 90000), gorus=g)] if 'hepsi' in sys.argv else []) + [dict(id=i, ad=f'Magnaura, {i}', kur=b(k), butce=B9) for i, k in Q])
