"""Cevahir Bedesteni'nin sığ (0,40 m) dolap dükkânları: silah, sahaf, mücevher, antika, halı; ayrıca ayağa asılan silah takımı ve korkuluğa asılan halı.
Ahşap dolap kalıbı ve küçük eşya, Kapalıçarşı dükkân kitinden (4-dersaadet-1890/carsi-dukkan, salt okunur) alınır: y = 0 göz kemerinin alnı, ön yüz -Y, z = 0 döşeme.
Dayanak: E. A. Grosvenor, Constantinople II (1895), s. 750-764 (duvar boyunca dolaplar, oturulan sekiler, mücevher için sağlam ahşap kutular, satılık eski silahlar);
E. De Amicis, Constantinopoli (1883) 'Silah Çarşısı' gravürü (duvarda kalkan, kılıç, yatağan; önünde bağdaş kurmuş satıcı). Tek tek malların dizilişi temsilîdir."""
import sys, types
from pathlib import Path
sys.dont_write_bytecode = True
from coklu import uret
import ist3d, ist3d.v7                                        # kit/ist3d önce yüklensin: kaynak deponun önbelleğine yazılmaz
import math                                                   # _kit_carsi7 yerine yalnız gereken üç ad (asıl dosya sokak ağını hesaplar, shapely ister)
def goz_kemer(n, a=1.40, r=1.22, z=2.42): return [(a * math.cos(math.pi * i / n), z + r * (.90 * math.sin(math.pi * i / n) + .10 * (1 - abs(math.cos(math.pi * i / n))))) for i in range(n + 1)]
sys.modules['_kit_carsi7'] = types.SimpleNamespace(goz_kemer=goz_kemer, RI=1.22, TIPLER=('kumasci', 'kumasci-2', 'halici', 'halici-2', 'bakirci', 'bakirci-2', 'terlikci', 'terlikci-2', 'fesci', 'attar', 'yorganci', 'sahaf', 'camci-kandil', 'kuyumcu', 'dolap-bez', 'dolap-terlik', 'kapali-a', 'kapali-b'))
KAYNAK = Path('/home/user/istanbul-3d/production/claude/4-dersaadet-1890/carsi-dukkan')
import importlib.util as iu
_arg, sys.argv = sys.argv, sys.argv[:1]
_s = iu.spec_from_file_location('carsi_dukkan', KAYNAK / 'build.py'); D = iu.module_from_spec(_s); _s.loader.exec_module(D); sys.argv = _arg
globals().update({k: v for k, v in vars(D).items() if not k.startswith('__')})
BORDO, HARDAL, ASI, KIZIL = '#8A4C40', '#94733C', '#8F6048', '#7E4739'      # loş mekânda koyulaşmış, eskimiş boya
KEMIK = 15                                                    # kumaş atlasında kâğıt/fildişi şeridi
def ortak(boya=None, **k):
    return pal(boya, kafes=('kafes', dict(renk='#5E4E3E', n=10)), maden=('c7-maden', {}), celik=('demir', dict(renk='#A8A7A2', leke='#6A5C4C', guc=.25, rough=.34)), ceviz=('v7-kereste-d', dict(renk='#4E3222', koyu='#2A1A12')), altin=('yaldiz', dict(renk='#B8924A', leke='#7E6434', rough=.36)), **k)
def genis(m, hali_=None):
    """Satıcının bağdaş kurup oturduğu geniş tahta seki: kalıptaki 0,5 m'lik basamağa 0,3 m ek; isteğe bağlı ince örtü."""
    n = 2 if m.lod == 0 else 1; w = .29 / n
    for i in range(n): kut(m, -1.3 + m.rng.uniform(-.015, .015), -.77 + w * i + .003, .31, 1.3, -.77 + w * (i + 1) - .003, .345 + m.rng.uniform(-.004, .004), 'ah', 'oUxX', m.rng.uniform(.88, 1.04))
    kut(m, -1.26, -.72, 0, 1.26, -.70, .31, 'ah', 'o', .62)
    if m.lod == 0:
        for x in (-1.24, -.42, .42, 1.24): kut(m, x - .04, -.755, 0, x + .04, -.72, .31, 'ah', 'oxX', .9)
    if hali_ and m.lod < 2:
        x0, x1, r = hali_; m.poly([(x0, -.74, .352), (x1, -.74, .352), (x1, -.02, .352), (x0, -.02, .352)], 'kumas', [(0, SV(r, .02)), (x1 - x0, SV(r, .02)), (x1 - x0, SV(r, .98)), (0, SV(r, .98))]); m.poly([(x0, -.785, .16), (x1, -.785, .16), (x1, -.782, .352), (x0, -.782, .352)], 'kumas', [(0, SV(r, .3)), (x1 - x0, SV(r, .3)), (x1 - x0, SV(r, .02)), (0, SV(r, .02))], .86); m.poly([(x0, -.782, .352), (x1, -.782, .352), (x1, -.74, .352), (x0, -.74, .352)], 'kumas', [(0, SV(r, .02))] * 4)
# ---------------------------------------------------------------- silahlar (duvara asılı: -Y'ye bakar; a: yazı düzleminde derece, 0 yukarı)
def levha(m, P, x, y, z, a, mat, t=.012, row=None, ton=1.):
    """Yassı parça: P saat yönünün tersine (sağ, yukarı)."""
    c, s = cos(radians(a)), sin(radians(a)); Q = [(x + u * c - v * s, z + u * s + v * c) for u, v in P]
    uv = [(v, SV(row, .5 + u * 6)) for u, v in P] if mat == 'kumas' else [(u * 3 + .3, v / 5 + .06) for u, v in P] if mat == 'maden' else [(u, v) for u, v in P]
    m.poly([(p, y - t, q) for p, q in Q], mat, uv, ton)
    if m.lod == 0 and t > .004:
        for i in range(len(Q)):
            j = (i + 1) % len(Q); A, B = Q[i], Q[j]
            if hypot(B[0] - A[0], B[1] - A[1]) > .02: m.poly([(A[0], y, A[1]), (B[0], y, B[1]), (B[0], y - t, B[1]), (A[0], y - t, A[1])], mat, [(uv[i][0], uv[i][1]), (uv[j][0], uv[j][1]), (uv[j][0], uv[j][1] + .002), (uv[i][0], uv[i][1] + .002)], ton * .7)
def maden_uv(m, k0, row):
    F = m.parts.get(m._part, [])
    for i in range(k0, len(F)):
        Q, mt, uv, t = F[i]
        if mt == 'maden': F[i] = (Q, mt, [(u, SV(row, .5 + .4 * sin(v * 40), 3, .6)) for u, v in uv], t)
def kilic(m, x, y, z, a, L=.82, egri=.11, kin=False, row=13):
    n = 5 if m.lod == 0 else 2; w = .024 if kin else .017; c = lambda t: egri * t * t; k0 = len(m.parts.get(m._part, []))
    sag = [(c(i / n) + w * (1 - .25 * i / n), L * i / n) for i in range(n + 1)]; sol = [(c(i / n) - w * (1 - .25 * i / n), L * i / n) for i in range(n + 1)]
    uc = [(c(1.04) - (0 if kin else .006), L * 1.045)]
    levha(m, sag + uc + sol[::-1], x, y, z, a, 'kumas' if kin else 'celik', .016 if kin else .007, row)
    levha(m, [(-.066, -.010), (.066, -.010), (.066, .010), (-.066, .010)], x, y - .004, z, a, 'maden', .020)
    levha(m, [(-.014, -.125), (.004, -.135), (.030, -.120), (.016, -.098), (.013, -.010), (-.013, -.010)], x, y - .002, z, a, 'ceviz' if kin else 'kumas', .022, KEMIK)
    if kin and m.lod == 0:
        for f in (.10, .34, .93): levha(m, [(c(f) - .026, L * f - .016), (c(f) + .026, L * f - .016), (c(f) + .026, L * f + .016), (c(f) - .026, L * f + .016)], x, y - .002, z, a, 'maden', .018)
    maden_uv(m, k0, 1)
def yatagan(m, x, y, z, a, L=.62, kin=False, row=14):
    """Yatağan: öne kırık namlu, iki kulaklı kemik kabza."""
    n = 5 if m.lod == 0 else 2; w = .021 if kin else .016; c = lambda t: -.045 * sin(pi * t * 1.15) + .035 * t; k0 = len(m.parts.get(m._part, []))
    S = [(c(i / n), L * i / n) for i in range(n + 1)]
    levha(m, [(u + w, v) for u, v in S] + [(c(1.03), L * 1.04)] + [(u - w, v) for u, v in S[::-1]], x, y, z, a, 'kumas' if kin else 'celik', .016 if kin else .007, row)
    if kin and m.lod == 0: levha(m, [(c(.9) - .024, L * .86), (c(.9) + .024, L * .86), (c(1.04), L * 1.05)], x, y - .002, z, a, 'maden', .018)
    levha(m, [(-.012, -.10), (-.036, -.135), (-.020, -.150), (0, -.122), (.022, -.150), (.038, -.132), (.013, -.10), (.014, 0), (-.014, 0)], x, y - .003, z, a, 'kumas', .020, KEMIK)
    levha(m, [(-.020, -.008), (.020, -.008), (.020, .030), (-.020, .030)], x, y - .004, z, a, 'maden', .020); maden_uv(m, k0, 1)
def tufek(m, x, y, z, a, L=1.3):
    """Uzun namlulu çakmaklı tüfek (dipçiği altta): demir namlu, ceviz kundak, pirinç bilezikler, kemik kakma."""
    k0 = len(m.parts.get(m._part, [])); levha(m, [(-.011, L * .30), (.011, L * .30), (.009, L), (-.009, L)], x, y - .012, z, a, 'celik', .022)
    levha(m, [(-.055, 0), (.030, .012), (.030, L * .10), (.016, L * .24), (.018, L * .34), (.013, L * .86), (-.013, L * .86), (-.018, L * .34), (-.022, L * .24), (-.050, L * .10)], x, y, z, a, 'ceviz', .026)
    if m.lod == 0:
        for f in (.44, .58, .72, .85): levha(m, [(-.017, L * f - .012), (.017, L * f - .012), (.017, L * f + .012), (-.017, L * f + .012)], x, y - .024, z, a, 'maden', .014)
        levha(m, [(-.030, L * .285), (.010, L * .27), (.012, L * .345), (-.026, L * .33)], x, y - .024, z, a, 'celik', .012); levha(m, [(.012, L * .335), (.040, L * .35), (.034, L * .37), (.010, L * .36)], x, y - .014, z, a, 'celik', .010)
        for u, v in ((-.020, .05), (-.012, .09), (.002, .06)): levha(m, [(u - .011, v * L / 1.3), (u, (v - .02) * L / 1.3), (u + .011, v * L / 1.3), (u, (v + .02) * L / 1.3)], x, y - .0265, z, a, 'kumas', .002, KEMIK)
    maden_uv(m, k0, 1)
def tabanca(m, x, y, z, a, s=1.):
    k0 = len(m.parts.get(m._part, [])); q = lambda P: [(u * s, v * s) for u, v in P]
    levha(m, q([(-.010, .10), (.010, .10), (.009, .40), (-.009, .40)]), x, y - .008, z, a, 'celik', .018); levha(m, q([(-.075, -.035), (-.045, -.055), (-.022, -.030), (.012, .07), (.013, .33), (-.013, .33), (-.016, .09), (-.050, -.005)]), x, y, z, a, 'ceviz', .022)
    if m.lod == 0: levha(m, q([(-.080, -.040), (-.045, -.062), (-.036, -.040), (-.064, -.020)]), x, y - .003, z, a, 'maden', .022); levha(m, q([(-.016, .19), (.016, .19), (.016, .21), (-.016, .21)]), x, y - .014, z, a, 'maden', .014)
    maden_uv(m, k0, 1)
def kalkan(m, x, y, z, r=.28, r1=1, r2=10, row=1):
    """Değirmi Osmanlı kalkanı: ipek sarılı söğüt çubuğu halkaları, demir göbek, kabaralar."""
    if m.lod == 2: return
    n = 18 if m.lod == 0 else 9; H = [(1., .0), (.97, .018), (.74, .045), (.72, .045), (.46, .066), (.40, .070), (.26, .085), (.12, .125), (0, .14)]; M = ['maden', 'kumas', 'altin', 'kumas', 'altin', 'maden', 'maden', 'maden']; RW = [row, r1, 0, r2, 0, 2, 2, 2]
    P = lambda k, i: (x + H[k][0] * r * cos(TAU * i / n), y - H[k][1] * r / .28, z + H[k][0] * r * sin(TAU * i / n))
    for k in range(8):
        for i in range(n):
            g = lambda kk, ii: (TAU * H[kk][0] * r * ii / n, SV(RW[k], (kk - k) * .9 + .05, 3 if M[k] == 'maden' else 16, .6 if M[k] == 'maden' else 1.)); Q = [(k, i), (k, i + 1), (k + 1, i + 1), (k + 1, i)]; Q = Q[:3] if k == 7 else Q
            m.poly([P(a, b) for a, b in Q], M[k], [g(a, b) for a, b in Q], 1. if i % 2 or M[k] != 'kumas' else .86)
    if m.lod == 0:
        for i in range(8): a = TAU * (i + .5) / 8; q = (x + .60 * r * cos(a), y - .058 * r / .28, z + .60 * r * sin(a)); m.poly([(q[0] + .013 * cos(TAU * j / 6), q[1] - .004, q[2] + .013 * sin(TAU * j / 6)) for j in range(6)], 'altin')
MIGFER = [(.112, 0), (.118, .025), (.113, .10), (.082, .185), (.034, .245), (.012, .29), (0, .32)]; SAMDAN = [(.075, 0), (.080, .015), (.030, .05), (.022, .10), (.036, .14), (.018, .19), (.018, .29), (.042, .31), (.040, .325), (.016, .33), (.016, .40), (0, .41)]; BUHUR = [(.05, 0), (.055, .01), (.018, .04), (.020, .07), (.062, .11), (.066, .15), (.050, .19), (.018, .225), (.012, .26), (0, .27)]
def silah(m, v=0):
    m.over = ortak(ASI if v == 0 else None); R = m.rng; far(m, ('kumas',), .45); genis(m, (-.55, .55, 11 if v == 0 else 1)); dogramasi(m, 'pencere', .72, (-1.3, 1.3), der=.385, aci=(116, 104))
    # arkada aşı rengi çuha
    y = .372; x0, x1 = -1.31, 1.31; r = 1 if v == 0 else 4; nx = 9 if m.lod == 0 else 1
    for i in range(nx): a, b = x0 + (x1 - x0) * i / nx, x0 + (x1 - x0) * (i + 1) / nx; e = (.012, -.006)[i % 2]; m.poly([(a, y - e, .74), (b, y + e, .74), (b, y + e, 2.30), (a, y - e, 2.30)], 'kumas', [(0, SV(r, .05)), (1.5, SV(r, .05)), (1.5, SV(r, .95)), (0, SV(r, .95))][::1], .92 + .1 * (i % 2))
    w = .352
    if v == 0:
        kilic(m, -.33, w, 1.36, -46, .92, .12); kilic(m, .33, w - .010, 1.36, 46, .92, -.12); kalkan(m, 0, w - .03, 1.74, .27)
        for i in range(6): (yatagan(m, -1.12, w, .92 + .21 * i, -90, .58, i % 3 == 1) if i % 2 else kilic(m, -1.12, w, .92 + .21 * i, -88, .60, .07, i == 4, 14))
        for i in range(5): tufek(m, .52 + .175 * i, w, .78 + .02 * (i % 2), R.uniform(-1.5, 1.5), 1.36)
        for s in (-1, 1): tabanca(m, s * .14, w, 1.12, s * 100 - 10, .95)
        tabanca(m, -.02, w, .93, -82, .95)
    else:
        for i in range(7): tufek(m, -1.10 + .165 * i, w, .78, R.uniform(-1.5, 1.5), 1.38)
        kalkan(m, .72, w - .02, 1.92, .23, 3, 11); kalkan(m, .38, w - .02, 1.50, .19, 1, 2); kalkan(m, 1.06, w - .02, 1.50, .19, 2, 1)
        for i in range(4): kilic(m, .30, w, .86 + .15 * i, -90, .72, .09 * (-1) ** i, i % 2 == 0, 13)
    # tezgâhta tulgalar, hançerler
    for x, s, k in (((-.62, 1., 2), (.02, 1.06, 1), (.36, .96, 2)) if v == 0 else ((-.9, 1., 2), (.05, 1.04, 1), (.95, 1., 2))): kap(m, x, .21, .725, MIGFER, k, 10, 'celik' if k == 2 else 'maden', s, False)
    # sırığa asılı kınlı kılıçlar
    sac_ray(m, 2.21, ON - .09)
    for x, q in ((-1.14, 0), (-1.0, 1), (-.86, 0), (.88, 1), (1.02, 0), (1.16, 1)) if v == 0 else ((-1.12, 1), (-.96, 0), (.98, 1), (1.13, 0)): z = 2.02; (yatagan(m, x, ON - .075, z, 180 + R.uniform(-3, 3), .60, True) if q else kilic(m, x, ON - .075, z, 180 + R.uniform(-3, 3), .84, .10 * (1 if x < 0 else -1), True, 13 if x < 0 else 14)); ip(m, x, ON - .08, z + .10, 2.22)
    if m.lod < 2:                                             # sekide denk, sandık üstünde kılıçlar
        x = .95 if v == 0 else -.95; kut(m, x - .30, -.42, .345, x + .30, -.10, .60, 'ah', 'oxXU')
        if m.lod == 0:
            for i in range(4):
                with m.at(x - .28, -.36 + .07 * i, .602, 0), m.at(0, 0, 0): F = m.parts.setdefault(m._part, []); n0 = len(F); yatagan(m, 0, 0, 0, -90, .52, i % 2 == 0); F[n0:] = [([type(p)((p.x, y_ + (p.z - z_), z_ - (p.y - y_) + .0)) for p in Q], mt, uv, t) for Q, mt, uv, t in F[n0:] for y_, z_ in ((-.36 + .07 * i, .602),)]
def kitapcik(m, x, y, z, w, d, h, r, rot=0, ust=True, sirt=False):
    """Yatık yazma cilt: önü kâğıt kesimi ya da sırtı, altı üstü deri kapak."""
    with m.at(x, y, z, rot):
        q = lambda P, r, tn=1.: m.poly(P, 'kumas', [(p[0] + p[1], SV(r, (p[2] / h) * .8 + .1 if abs(P[0][2] - P[2][2]) > .001 else .2 + (p[1] + d / 2) / d * .6)) for p in P], tn); a, b, t = w / 2, d / 2, .007
        q([(-a, -b, 0), (a, -b, 0), (a, -b, h - t), (-a, -b, h - t)], r if sirt else 15, .92); q([(-a, -b - .004, h - t * 1.4), (a, -b - .004, h - t * 1.4), (a, -b - .004, h), (-a, -b - .004, h)], r)
        if ust: q([(-a, -b - .004, h), (a, -b - .004, h), (a, b, h), (-a, b, h)], r)
        for s in (-1, 1): P = [(s * a, b, 0), (s * a, -b, 0), (s * a, -b, h), (s * a, b, h)]; q(P if s < 0 else P[::-1], r if s < 0 else 15, .85)
def kitap(m):
    m.over = ortak(None, hali=('c7-hali', {})); R = m.rng; far(m, ('kumas',), .6); genis(m); dogramasi(m, 'camli', .50, (-1.3, 1.3), der=.385, aci=(112, 106)); Z = (.52, .82, 1.10, 1.38, 1.66, 1.94); raflar(m, -1.33, 1.33, .20, .38, Z, (-.66, 0, .66))
    for z in Z:
        for i in range(10):
            x = -1.20 + i * .266; zz = z
            if m.lod:
                if m.lod == 1 and i % 2 == 0: yigin(m, x - .08, .24, z, .42, .13, [13, 14, 15, 13], .05)
                continue
            for kk in range(R.randint(2, 5)):
                h = R.uniform(.030, .058)
                if zz + h > z + .245: break
                kitapcik(m, x + R.uniform(-.01, .01), .295 + R.uniform(-.012, .012), zz, R.uniform(.19, .235), .165, h, R.choice((13, 13, 14, 14, 1, 12, 9, 4)), R.uniform(-3, 3), sirt=R.random() < .5); zz += h
    if m.lod == 2: return
    hali_yig(m, -1.10, -.44, .345, 1.35, .44, 1, ('hali',), .022); minder(m, -.72, -.36, .37, .66, .56, .08, 1)
    zz = .345
    for k in range(6): m.lod == 0 and kitapcik(m, .52, -.24, zz, .25, .33, .055, (13, 14, 9, 13, 14, 12)[k], 6 * k - 14); zz += .055
    for k in range(4): m.lod == 0 and kitapcik(m, .86, -.22, .345 + .05 * k, .22, .30, .05, (14, 13, 4, 14)[k], -8 * k + 9)
    kut(m, .98, -.42, .345, 1.26, -.10, .66, 'ah', 'oxXU'); [m.lod == 0 and kitapcik(m, 1.12, -.26, .66 + .05 * k, .21, .28, .05, (13, 10, 14)[k], R.uniform(-9, 9)) for k in range(3)]
def camsiz_kutu(m, x0, x1, y0, y1, z, h, r, kapali=False):
    """Mücevher kutusu: sağlam ahşap sandukça, kapağı açık, kadife üstünde takılar."""
    t = .024
    for a, b, c, d in ((x0, y0, x1, y0 + t), (x0, y1 - t, x1, y1), (x0, y0, x0 + t, y1), (x1 - t, y0, x1, y1)): kut(m, a, b, z, c, d, z + h, 'ceviz', 'oaxXU' if m.lod == 0 else 'oU')
    if m.lod == 0:
        with m.at(0, y1, z + h, 0): c, s = cos(radians(66)), sin(radians(66)); L = y1 - y0; P = [(x0, 0, 0), (x1, 0, 0), (x1, L * c, L * s), (x0, L * c, L * s)]; m.poly(P, 'kumas', [(0, SV(r, 0)), (1, SV(r, 0)), (1, SV(r, 1)), (0, SV(r, 1))], .8); m.poly([(a, b + .02, c_) for a, b, c_ in P][::-1], 'ceviz')
        for x in (x0 + .05, (x0 + x1) / 2, x1 - .05): kut(m, x - .012, y0 - .006, z + h * .45, x + .012, y0, z + h, 'altin', 'oU')
    zz = z + h * .72; m.poly([(x0 + t, y0 + t, zz), (x1 - t, y0 + t, zz), (x1 - t, y1 - t, zz + .012), (x0 + t, y1 - t, zz + .012)], 'kumas', [(0, SV(r, 0)), (1, SV(r, 0)), (1, SV(r, 1)), (0, SV(r, 1))])
    if m.lod: return
    nx, ny = max(2, int((x1 - x0) / .085)), max(2, int((y1 - y0) / .085))
    for i in range(nx):
        for j in range(ny):
            x, y = x0 + t + (x1 - x0 - 2 * t) * (i + .5) / nx, y0 + t + (y1 - y0 - 2 * t) * (j + .5) / ny; q = (i * 7 + j * 5 + int(x0 * 9)) % 4; rr = .025; e = zz + .014
            if q == 0: H = [[(x + a * cos(TAU * k / 7), y + a * sin(TAU * k / 7), e) for k in range(7)] for a in (rr, rr * .6)]; [m.poly([H[0][k], H[0][(k + 1) % 7], H[1][(k + 1) % 7], H[1][k]], 'altin') for k in range(7)]
            elif q == 1: m.poly([(x + rr * .7 * cos(TAU * k / 6), y + rr * .7 * sin(TAU * k / 6), e) for k in range(6)], 'altin'); m.poly([(x + rr * .35 * cos(TAU * k / 5), y + rr * .35 * sin(TAU * k / 5), e + .004) for k in range(5)], 'cam', [(.1, SV(i % 4, .5, 4, .4))] * 5)
            elif q == 2: [m.poly([(x + d - .008, y - .012, e), (x + d + .008, y - .012, e), (x + d, y + .02, e + .012)], 'altin') for d in (-.022, 0, .022)]
            else: m.poly([(x - .036, y - .006, e), (x + .036, y - .010, e), (x + .036, y + .002, e), (x - .036, y + .006, e)], 'altin')
def cekmeceler(m, x0, x1, y0, y1, z0, z1, nx, nz):
    kut(m, x0, y0 + .012, z0, x1, y1, z1, 'ah', 'oxXU', .7); w, h = (x1 - x0) / nx, (z1 - z0) / nz
    if m.lod: return
    for i in range(nx):
        for j in range(nz): a, b = x0 + i * w + .012, z0 + j * h + .010; kut(m, a, y0, b, a + w - .024, y0 + .012, b + h - .020, 'ceviz', 'oxXU', m.rng.uniform(.95, 1.2)); kut(m, a + w / 2 - .022, y0 - .014, b + h / 2 - .016, a + w / 2 - .002, y0, b + h / 2 + .004, 'altin', 'oU')
def mucevher(m):
    m.over = ortak(KIZIL, cam=('c7-cam', {})); R = m.rng; far(m, ('kumas',), .5); genis(m, (-1.1, -.25, 10)); dogramasi(m, 'camli', .72, (-1.3, 1.3), der=.385, aci=(108, 114), taban_tip=4)
    cekmeceler(m, -1.28, 1.28, .20, .385, .72, 1.36, 11, 4); raflar(m, -1.30, 1.30, .20, .38, (1.40, 1.74, 2.04), (-.43, .43))
    for z, L in ((1.40, ((-1.12, IBRIK, 1, .78), (-.84, BUHUR, 0, 1.), (-.60, SURAHI, 2, 1.05), (-.22, SAMDAN, 1, .74), (.12, KAPAKLI, 1, .52), (.62, IBRIK, 2, .78), (.90, BUHUR, 1, 1.05), (1.14, SURAHI, 1, 1.))), (1.74, ((-1.05, SURAHI, 1, .95), (-.80, KAVANOZ, 2, .9), (-.15, BUHUR, 1, .95), (.18, IBRIK, 0, .66), (.72, SAMDAN, 1, .62), (1.08, KAVANOZ, 1, .95)))):
        for x, P, k, s in L: kap(m, x, .30, z, P, k, 9, s=s, sade=m.lod > 0)
    for x, r, k in ((-.52, .10, 2), (.45, .11, 1), (.95, .09, 1), (-1.0, .10, 0)): sini(m, x, .33, 2.05 + r * .96, r, k, 8, n=12)
    # tespih, gerdanlık dizileri: sırıkta
    sac_ray(m, 2.21, ON - .09)
    if m.lod == 0:
        for i, x in enumerate((-1.16, -1.06, -.97, -.86, -.76, .74, .84, .95, 1.05, 1.15)):
            L = .32 + .09 * (i * 5 % 4); mt = ('altin', 'cam', 'altin', 'maden')[i % 4]
            for s in (-1, 1): m.poly([(x + s * .004 - .006, ON - .095, 2.21), (x + s * .004 + .006, ON - .095, 2.21), (x + s * .030 + .006, ON - .10, 2.21 - L * .6), (x + s * .030 - .006, ON - .10, 2.21 - L * .6)][::-1], mt, [(.1, SV(i % 3, .5, 4, .4))] * 4)
            m.poly([(x - .036, ON - .10, 2.21 - L * .6), (x, ON - .10, 2.21 - L), (x + .036, ON - .10, 2.21 - L * .6), (x + .022, ON - .10, 2.21 - L * .6), (x, ON - .10, 2.21 - L * .86), (x - .022, ON - .10, 2.21 - L * .6)], mt, [(.1, SV(i % 3, .5, 4, .4))] * 6)
    if m.lod < 2:
        camsiz_kutu(m, .10, .70, -.44, -.08, .345, .16, 1); camsiz_kutu(m, .78, 1.22, -.42, -.10, .345, .20, 3); minder(m, -.68, -.36, .352, .66, .56, .08, 9)
        kap(m, -.06, -.18, .345, [(.07, 0), (.07, .012), (.012, .03), (.009, .34), (0, .36)], 1, 8)
        if m.lod == 0: kut(m, -.23, -.187, .345 + .325, .11, -.173, .345 + .34, 'maden', 'oauU'); [(sini(m, x, -.18, .345 + .10, .06, 1, 90, n=8), [ip(m, x + d, -.18, .445, .68, .002, 2) for d in (-.052, .052)]) for x in (-.21, .09)]
def antika(m, v=0):
    m.over = ortak(HARDAL if v == 0 else BORDO, cam=('c7-cam', {}), hali=('c7-hali', dict(tip=1))); R = m.rng; far(m, ('maden',), .7); genis(m, (-.12, .74, 9)); dogramasi(m, 'kafes' if v else 'pencere', .60, (-1.3, 1.3), der=.385, aci=(110, 118)); Z = (.62, .98, 1.34, 1.70, 2.02); raflar(m, -1.33, 1.33, .20, .38, Z, (-.45, .45))
    K = [(IBRIK, 'maden', .74), (SURAHI, 'cam', 1.05), (SAMDAN, 'maden', .74), (KANDIL, 'cam', .92), (BUHUR, 'maden', 1.1), (KAVANOZ, 'cam', 1.2), (KAPAKLI, 'maden', .62), (MIGFER, 'maden', .92), (GUGUM, 'maden', .70)]
    for j, z in enumerate(Z):
        x = -1.24
        while x < 1.24:
            P, mt, s = K[R.randrange(9)]; s *= R.uniform(.88, 1.02); s = min(s, (.33 if j < 4 else .25) / P[-1][1]); r = max(a for a, _ in P) * s
            if x + 2 * r > 1.31: break
            kap(m, x + r, .295, z, P, R.randrange(4) if mt == 'cam' else R.choice((0, 1, 1, 2)), 9, mt, s, True, 4 if mt == 'cam' else 3, .4 if mt == 'cam' else .6, sade=True); x += 2 * r + R.uniform(.05, .13) + (.45 if m.lod else 0)
    sac_ray(m, 2.21, ON - .10)
    for x, z, s, r in ((-1.08, 2.14, 1.15, 1), (-.74, 2.20, .85, 0), (.70, 2.18, .95, 2), (1.06, 2.12, 1.2, 1)): fener7(m, x, ON - .12, z, s, r); ip(m, x, ON - .12, z - .03, 2.22)
    if v == 0: sini(m, -.93, -.08, .345 + .29, .30, 0, 13); sini(m, -.40, -.10, .345 + .21, .22, 1, 15); kap(m, 1.02, -.34, .345, MANGAL, 1, 12, s=.78); kap(m, -.62, -.52, .345, GUGUM, 0, 10, s=1.05); kulp(m, -.62, -.52, .345 + .41, 1.05, 200); kap(m, -1.05, -.54, .345, SAMDAN, 1, 9, s=1.25)
    else: hali_as(m, .62, ON - .15, 2.20, .60, 1.25, 'hali'); sini(m, .98, -.10, .345 + .24, .25, 2, 14); kap(m, -1.0, -.26, .345, GUGUM, 0, 10, s=1.15); kulp(m, -1.0, -.26, .345 + .45, 1.15, 20); kap(m, -.62, -.22, .345, SAMDAN, 1, 10, s=1.7); kalkan(m, -1.05, ON - .13, 1.62, .22, 2, 1)
def hali(m, v=0):
    m.over = ortak(BORDO if v == 0 else None, hali=('c7-hali', {}), hali2=('c7-hali', dict(tip=1))); H = ('hali', 'hali2'); far(m, H); genis(m); dogramasi(m, 'kafes', .42, (-1.3, 1.3), der=.385, aci=(100, 116))
    hali_as(m, -1.30, .34, 2.28, 1.28, 1.80, H[v]); hali_as(m, .00, .33, 2.26, 1.30, 1.76, H[1 - v]); sac_ray(m, 2.22, ON - .12)
    y = ON - .13
    if v == 0: hali_as(m, -1.28, y, 2.22, .66, 1.45, 'hali2'); hali_as(m, .74, y - .02, 2.22, .52, 1.20, 'hali'); hali_yig(m, -.10, -.44, .345, .90, .42, 5, H, .075); [rulo(m, (1.0 + .11 * k, -.30 + .06 * k, .35), (1.03 + .11 * k, -.12, 1.55 - .12 * k), .085, 0, 10, H[k % 2]) for k in range(2)]
    else: hali_as(m, .46, y, 2.22, .80, 1.55, 'hali'); hali_yig(m, -1.24, -.44, .345, .85, .42, 7, H[::-1], .07); [rulo(m, (-.26 + .20 * k, -.70, .44), (-.25 + .20 * k, .20, .44), .09, 0, 10, H[k % 2]) for k in range(3)]
    if m.lod < 2: minder(m, -.62 if v == 0 else .85, -.36, .345, .62, .54, .08, 5)
def takim(m):
    """Ayağa asılı silah takımı: kalkan, çapraz iki kılıç, iki mızrak ucu."""
    m.over = ortak(None); kilic(m, -.42, -.01, -.44, -43, 1.0, .13); kilic(m, .42, -.022, -.44, 43, 1.0, -.13); tufek(m, -.60, -.005, -.52, -28, 1.35); tufek(m, .60, -.005, -.52, 28, 1.35); kalkan(m, 0, -.05, .02, .36)
def halilar(m, v=0):
    """Korkuluktan sarkan halı (arkası da görünsün diye iki yüz)."""
    m.over = ortak(None, hali=('c7-hali', dict(tip=v))); hali_as(m, -.62, 0, 0, 1.24, 1.85, 'hali')
    with m.at(0, 0, 0, 180): hali_as(m, -.62, -.03, 0, 1.24, 1.85, 'hali')
def sergi(m):
    """Yere serilmiş müzayede halısı, üstünde kılıçlar ve sandık."""
    m.over = ortak(None, hali=('c7-hali', {}), cam=('c7-cam', {})); m.poly([(-1.05, -1.6, .012), (1.05, -1.6, .012), (1.05, 1.6, .012), (-1.05, 1.6, .012)], 'hali', [(0, 0), (1, 0), (1, 1), (0, 1)])
    [m.poly([a, b, (*b[:2], 0), (*a[:2], 0)][::-1], 'hali', [(0, 0), (1, 0), (1, .01), (0, .01)], .7) for a, b in (((-1.05, -1.6, .012), (1.05, -1.6, .012)), ((1.05, -1.6, .012), (1.05, 1.6, .012)), ((1.05, 1.6, .012), (-1.05, 1.6, .012)), ((-1.05, 1.6, .012), (-1.05, -1.6, .012)))]
    camsiz_kutu(m, -.80, -.05, .55, 1.15, .012, .30, 1); kap(m, .45, .95, .012, IBRIK, 1, 9, s=1.1); kap(m, .78, .70, .012, SAMDAN, 1, 9, s=1.2); kap(m, .15, .55, .012, MIGFER, 2, 10, 'celik', 1.05, False); kap(m, .72, 1.25, .012, GUGUM, 0, 10, s=1.)
TEK = lambda f: tekle(f) if True else f
G = {'on': ((0.5, -3.4, 1.65), (0, .3, 1.35), 30)}
MOD = [('silah', lambda m: silah(m, 0), 'silahçı dolabı: kalkan, kılıç, yatağan, tüfek'), ('silah-2', lambda m: silah(m, 1), 'silahçı dolabı: tüfek dizisi'), ('kitap', kitap, 'sahaf dolabı'), ('mucevher', mucevher, 'mücevherci dolabı: çekmeceler, açık kutular, terazi'), ('antika', lambda m: antika(m, 0), 'antika dolabı: bakır, pirinç, cam'), ('antika-2', lambda m: antika(m, 1), 'antika dolabı, bordo'), ('hali', lambda m: hali(m, 0), 'halıcı dolabı'), ('hali-2', lambda m: hali(m, 1), 'halıcı dolabı, istifli')]
L = [dict(id=i, ad='Cevahir Bedesteni, ' + a, kur=TEK(f), butce=(9000, 1200, 340), guven='C (düzen), D (tek tek mallar)', kaynak='Grosvenor 1895; De Amicis 1883', gorus=G) for i, f, a in MOD]
L += [dict(id='takim', ad='Ayağa asılı silah takımı', kur=takim, butce=(3000, 600, 100), guven='C', kaynak='De Amicis 1883', gorus={'on': ((.3, -3, .3), (0, 0, 0), 34)}), dict(id='hali-sarkan', ad='Korkuluğa asılı halı', kur=lambda m: halilar(m, 0), butce=(300, 60, 20), guven='C', kaynak='Grosvenor 1895', gorus={'on': ((.5, -4, -.5), (0, 0, -.9), 34)}), dict(id='hali-sarkan-2', ad='Korkuluğa asılı halı', kur=lambda m: halilar(m, 1), butce=(300, 60, 20), guven='C', kaynak='Grosvenor 1895', gorus={'on': ((.5, -4, -.5), (0, 0, -.9), 34)}), dict(id='sergi', ad='Müzayede sergisi', kur=sergi, butce=(2500, 500, 100), guven='D', kaynak='temsilî', gorus={'on': ((1.2, -4, 2.2), (0, .2, .2), 34)})]
uret(__file__, L)
