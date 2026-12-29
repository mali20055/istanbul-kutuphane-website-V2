"""Wagons-Lits'nin 1880'ler sonu cilalı tik vagonları: yataklı, yemekli (içi yürünür), furgon.
Biçim: açık uç sahanlıklı, bojili, kemer damlı erken CIWL vagonu; ölçüler (gövde 2,8 m, toplam ~17,5 m) dönem vagonlarının yaklaşık ölçüsü, tek bir çizime dayanmaz.
z=0 ray üstü. Boy X'te. Yemekli: giriş -X ucunda, mutfak +X'te; geçit y=-0,25'te."""
import sys, random
sys.dont_write_bytecode = True
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from coklu import uret
from _ray import *
from _ray import _uv

HW, Z0, ZF, ZB, ZU, ZE, ZT = 1.4, 1.0, 1.15, 1.93, 2.84, 3.17, 3.74; SAH = 1.2     # yarı en, gövde altı, döşeme, bel, pencere bandı üstü, saçak, dam tepesi, sahanlık

def ciwl_cam(perde='#C9B283', w=.62, h=.86, **k):
    """Kapalı pencere: pirinç çerçeve, koyu cam, iki yana toplanmış perde, üstte yarım stor."""
    x, y = _uv(); g = ss(y, 0, 1); c = rgb('#23282C') * (1 - g[..., None]) + rgb('#717B80') * g[..., None]; c = c * (1 + noise(3, 2.4, 1, 20) * .10)[..., None]
    bx = .20 + .20 * np.abs(y - .38) ** .8; kn = np.minimum(x, 1 - x); per = 1 - ss(kn, bx - .006, bx + .006); kat = .72 + .28 * np.cos(kn / np.maximum(bx, .05) * 24) ; p = rgb(perde) * (kat * (.75 + .25 * y))[..., None]
    c = c * (1 - per[..., None]) + p * per[..., None]; s = ss(y, .80, .805)[..., None]; c = c * (1 - s) + rgb('#8C7446') * (.9 + .1 * np.cos(y * 260))[..., None] * s
    e = np.minimum(np.minimum(x, 1 - x) * w, np.minimum(y, 1 - y) * h); q = 1 - ss(e, .032, .036); c = c * (1 - q[..., None]) + rgb('#5A3218') * q[..., None]; z = ss(e, .030, .034) * (1 - ss(e, .040, .044)); c = c * (1 - z[..., None]) + rgb('#D2A650') * z[..., None]
    return c, -(1 - q) * .02
tanim('ciwl-cam', ciwl_cam, None, rough=.22)
def ciwl_hali(a='#6E2424', b='#C9A25A', c0='#22323E', **k):
    x, y = _uv(); u, v = np.abs((x * 2) % 1 - .5) * 2, np.abs((y * 2) % 1 - .5) * 2; d = u + v; r = np.hypot(u, v)
    g1 = ss(d, .92, .96) * (1 - ss(d, 1.04, 1.08)); g2 = 1 - ss(r, .22, .26); g3 = ss(np.abs(r - .42), .0, .03); C = rgb(a)[None, None] * np.ones((PX, PX, 1)); k2 = ss(d, 1.0, 1.01)[..., None]; C = C * (1 - k2) + rgb(c0) * k2
    for q in (g1, g2, 1 - g3): C = C * (1 - q[..., None] * .85) + rgb(b) * q[..., None] * .85
    return C * (1 + noise(8, 1.2, 20, 400) * .07)[..., None], noise(9, 1., 60, 400) * .0006
tanim('ciwl-hali', ciwl_hali, (.74, .74), rough=.97)
def ciwl_deri(renk='#7A4A26', kab='#B98A48', **k):
    """Baskılı deri duvar kaplaması."""
    x, y = _uv(); u, v = (x * 4) % 1 - .5, (y * 3) % 1 - .5; r = np.hypot(u * 1.0, v * 1.0); t = np.arctan2(v, u); f = r - .26 * (1 + .35 * np.cos(4 * t)); g = 1 - ss(np.abs(f), .012, .035); g = np.maximum(g, 1 - ss(np.abs(np.abs(u) + np.abs(v) - .48), .01, .03)); g = np.maximum(g, 1 - ss(r, .05, .08))
    c = rgb(renk) * (1 + noise(4, 1.8, 2, 200) * .06)[..., None]; return c * (1 - g[..., None] * .6) + rgb(kab) * g[..., None] * .6, g * .004
tanim('ciwl-deri', ciwl_deri, (1.2, 1.2), rough=.6)

MAT = {'teak-dik': ('ahsap', dict(renk='#7F4B26', en=.075, jitter=.05, derz=.0035, rough=.36)), 'teak': ('ahsap', dict(renk='#845029', en=1.2, jitter=.03, derz=.002, rough=.34)), 'teak-koyu': ('ahsap', dict(renk='#845029', en=1.2, jitter=.03, derz=.002, rough=.38, carpan='#A7A4B6')),
       'pirinc': PIRINC, 'dam': kumas('#96928A', .8), 'alt': boya('#2B2724', .6), 'celik': demir('#8B857B', .38), 'basamak': odun('#7C6E62'),
       'yazi': ('ciwl-yazi', dict(renk='#7A4523')), 'cam': ('ciwl-cam', dict(px=512)), 'kapi': ('k-tabla', dict(renk='#7A4523', kanat=1, px=512)), 'karanlik': ('karanlik', {}),
       'tavan': ('stuko', dict(renk='#E6D6AE', px=512)), 'deri': ('ciwl-deri', dict(px=512)), 'hali': ('ciwl-hali', {}), 'perde': kumas('#712A2C', iki_yuz=True), 'ortu': kumas('#FFFBF2'), 'porselen': LAMBA, 'koltuk': kumas('#624129', .5), 'sise': boya('#2B4632', .2), 'cam-kure': LAMBA, 'raf': odun('#9E8C78')}

def yan(m, Lb, y, bas=None):
    """Yan duvarın yerel yüzü: (f, p0, p1); f(u, z, d dışarı)."""
    s = 1 if y < 0 else -1; x0 = -Lb / 2 * s
    return (lambda u, z, d=0: (x0 + s * u, y + (-d if y < 0 else d), z)), (x0, y), (-x0, y)

def dam(m, Lb, sah=True, ic=False):
    n = {0: 16, 1: 8, 2: 4}[m.lod]; Lx = Lb / 2 + (SAH + .10 if sah else .06); R = HW + .06; P = [(R * cos(pi * i / n), ZE + .02 + (ZT - ZE) * sin(pi * i / n) ** .85) for i in range(n + 1)]
    for a, b in zip(P, P[1:]): m.poly([(-Lx, *a), (-Lx, *b), (Lx, *b), (Lx, *a)], 'dam')
    for s in (1, -1):
        q = [(s * Lx, a, b) for a, b in P]; m.fill(q if s > 0 else q[::-1], 'teak')
        if m.lod == 0:         # alın pervazı
            Q = [(a * .97, ZE - .05 + (b - ZE) * .92) for a, b in P]
            for (a, b), (c, d), (e, f), (g, h) in zip(P, P[1:], Q, Q[1:]): r = [(s * (Lx + .02), a, b), (s * (Lx + .02), c, d), (s * (Lx + .02), g, h), (s * (Lx + .02), e, f)]; m.poly(r if s < 0 else r[::-1], 'teak-koyu')
    for y in (R, -R):          # saçak
        m.box(-Lx, min(y, y * .97), ZE - .045, Lx, max(y, y * .97), ZE + .025, 'teak-koyu', alt=True)
        if m.lod == 0: m.boru([(-Lx, y * 1.012, ZE + .03), (Lx, y * 1.012, ZE + .03)], .014, 'pirinc', n=5)
    if sah:
        for s in (1, -1): a, b = sorted((s * Lb / 2, s * Lx)); m.poly([(a, -HW, ZE - .03), (a, HW, ZE - .03), (b, HW, ZE - .03), (b, -HW, ZE - .03)], 'raf')
def dam_ust(m, xs, xl=()):
    """Havalandırma başlıkları ve gaz lambası bacaları."""
    if m.lod == 2: return
    for x in xs:
        with m.at(x, .55, ZT - .10): m.torna([(.07, 0), (.07, .12), (.13, .13), (.15, .20), (.12, .27), (0, .30)], 10, 'alt', sade=.01)
    for x in xl:
        with m.at(x, 0, ZT - .02): m.torna([(.16, 0), (.16, .10), (.10, .13), (.10, .24), (.15, .25), (.10, .31), (0, .33)], 12, 'alt', sade=.01)
    if m.lod == 0 and len(xs) > 1: m.boru([(min(xs) - .5, -.32, ZT - .01), (max(xs) + .5, -.32, ZT - .01)], .02, 'alt', n=4)

def alt_govde(m, Lt, bx, kutu=()):
    m.box(-Lt / 2, -1.25, .84, Lt / 2, 1.25, Z0 + .01, 'alt', alt=True, ust=False)
    for s in (1, -1): a, b = sorted((s * Lt / 2, s * (Lt / 2 - .12))); m.box(a, -1.32, .84, b, 1.32, 1.14, 'alt', alt=True); tampon(m, s * Lt / 2, ayna=s > 0); boji(m, s * bx)
    if m.lod == 2: return
    for y in (.95, -.95):       # gergi çubukları
        a = bx - 1.7; m.boru([(-a - .2, y, .84), (-a * .45, y, .46), (a * .45, y, .46), (a + .2, y, .84)], .025, 'alt', n=5)
        for s in (1, -1): m.kutu(s * a * .45, y, .46, .08, .08, .40, 'alt')
    for i, (x, tur) in enumerate(kutu):
        if tur == 'gaz':
            for y in (.45, -.45):
                with yatir(m, x - .9, y, .62, 'x'): m.torna([(0, 0), (.20, .06), (.20, 1.74), (0, 1.8)], 12, 'alt', sade=.01)
        else: m.kutu(x, 0, .42, 1.1, 2.3, .44, 'alt', alt=True); [m.kutu(x + k * .27, sy * 1.16, .47, .46, .02, .34, 'teak-koyu') for k in (-1, 1) for sy in (-1, 1)]

def sahanlik(m, Lb, s, kapi=True):
    """Açık uç sahanlığı: döşeme, iki yana üçer basamak, demir korkuluk, pirinç tutamaklar. s: +1/-1 uç."""
    x0 = Lb / 2
    with m.at(0, 0, 0, 0 if s > 0 else 180):
        m.box(x0, -1.02, ZF - .13, x0 + SAH, 1.02, ZF, 'basamak', alt=True); m.box(x0 + SAH - .08, -HW, ZF - .13, x0 + SAH, HW, ZF, 'alt', alt=True)
        if m.lod == 2: return
        for y in (1, -1):
            for a, b, z in ((1.02, 1.33, .765), (1.31, 1.62, .38)):
                p, q = sorted((y * a, y * b)); m.box(x0 + .02, p, z - .045, x0 + SAH - .02, q, z, 'basamak', alt=True)
                if m.lod == 0: e = y * b; m.box(x0 + .02, min(e, e + y * .012), z - .05, x0 + SAH - .02, max(e, e + y * .012), z + .006, 'pirinc')
            for x in (x0 + .01, x0 + SAH - .01):        # yan levhalar
                P = [(1.02, ZF - .1), (1.02, .60), (1.31, .26), (1.63, .26), (1.63, .40), (1.34, .78), (1.34, ZF - .1)]; xa, xb = x - .012, x + .012
                L = [(y * a, b) for a, b in P]; L = L if y > 0 else L[::-1]; m.fill([(xb, a, b) for a, b in L], 'alt'); m.fill([(xa, a, b) for a, b in L[::-1]], 'alt')
            m.boru([(x0 + SAH - .05, y * 1.33, ZF), (x0 + SAH - .05, y * 1.33, ZE - .03)], .03, 'alt', n=8)
            m.boru([(x0 + .06, y * 1.44, 1.25), (x0 + .06, y * 1.50, 1.32), (x0 + .06, y * 1.50, 2.35), (x0 + .06, y * 1.44, 2.42)], .016, 'pirinc', n=6)
            m.boru([(x0 + SAH - .05, y * 1.36, 1.55), (x0 + SAH - .05, y * 1.43, 1.60), (x0 + SAH - .05, y * 1.43, 2.35), (x0 + SAH - .05, y * 1.36, 2.42)], .014, 'pirinc', n=6)
            # alın korkuluğu: tırabzan, çubuk, ortada demir halkalar
            X = x0 + SAH - .05; a, b = .42, 1.33; m.boru([(X, y * a, ZF), (X, y * a, 2.08), (X, y * b, 2.08)], .02, 'alt', n=6); m.boru([(X, y * a, 1.98), (X, y * b, 1.98)], .010, 'alt', n=4); m.boru([(X, y * a, 1.30), (X, y * b, 1.30)], .012, 'alt', n=4)
            if m.lod == 0:
                for k in range(1, 7): v = a + (b - a) * k / 7; m.boru([(X, y * v, ZF), (X, y * v, 1.98)], .008, 'alt', n=4)
                for k in range(3):
                    v = a + (b - a) * (k + .5) / 3; m.boru([(X + .012, y * v + .11 * cos(t), 1.64 + .11 * sin(t)) for t in [2 * pi * i / 12 for i in range(13)]], .008, 'pirinc', n=4)
        m.boru([(x0 + SAH - .05, -.42, 1.95), (x0 + SAH - .05, 0, 1.80), (x0 + SAH - .05, .42, 1.95)], .010, 'celik', n=4)
        m.box(x0 + SAH, -.36, ZF - .03, x0 + SAH + .5, .36, ZF, 'celik', alt=True)      # köprü sacı

def alin(m, Lb, s, geçit=False):
    x = s * Lb / 2; p, q = ((x, -HW), (x, HW)) if s > 0 else ((x, HW), (x, -HW)); o = Op(HW + (0 if not geçit else 0), ZF - Z0, .8, 1.98, tip='dik', derin=.08, dolgu=None if geçit else 'kapi')
    m.duvar(p, q, Z0, ZE, 'teak', [o] if m.lod < 2 or geçit else (), kalin=.08 if geçit else None)
    if m.lod == 0:
        for u in (HW - .4 - .75, HW + .4 + .35): d = .012 * s; y0 = u - HW; y0 = y0 if s > 0 else -y0 - .4; m.box(min(x, x + d), y0, 1.95, max(x, x + d), y0 + .4, 2.72, 'pirinc', ust=True, alt=True); m.box(min(x, x + d * 1.4), y0 + .03, 1.98, max(x, x + d * 1.4), y0 + .37, 2.69, 'karanlik')

def pervaz(m, f, L, plasterler):
    """Yan yüz süsleri: etek, bel, pencere üstü silmesi, dikey pervazlar. f(u, z, d)."""
    if m.lod == 2: return
    def b(u0, z0, u1, z1, d, mat):
        A = [f(u0, z0, d), f(u1, z0, d), f(u1, z1, d), f(u0, z1, d)]; m.poly(A, mat); B = [f(u0, z0), f(u1, z0), f(u1, z1), f(u0, z1)]
        for i in ((0, 1), (2, 3)): i, j = i; m.poly([B[i], B[j], A[j], A[i]], mat)
        if u1 - u0 < 2:
            for i, j in ((1, 2), (3, 0)): m.poly([B[i], B[j], A[j], A[i]], mat)
    b(0, Z0 - .02, L, Z0 + .07, .022, 'teak-koyu'); b(0, ZB - .075, L, ZB, .026, 'teak-koyu'); b(0, ZB - .046, L, ZB - .030, .036, 'pirinc'); b(0, ZU + .0, L, ZU + .035, .022, 'teak-koyu')
    if m.lod == 0:
        for u, w in plasterler: b(u - w / 2, ZB, u + w / 2, ZU, .018, 'teak-koyu'); b(u - w / 2 + .02, Z0 + .07, u + w / 2 - .02, ZB - .075, .014, 'teak-koyu')

def govde(m, Lb, pencere, yazilar, yafta, kapilar=()):
    """Yan duvarlar. pencere: [(u, en)] (kuzey ve güney aynı); acik: camsız (içi görünür)."""
    for y in (-HW, HW):
        f, p0, p1 = yan(m, Lb, y); P = pencere(y); kap = list(kapilar) if y < 0 else []
        ops = [Op(u, ZB + .03 - Z0, w, ZU - ZB - .07, tip='basik', basik=.07, derin=.075 if ac else .03, dolgu=None if ac else 'cam', cerceve=('pirinc', .022, .012)) for u, w, ac in P]
        ops += [Op(u, ZF - Z0, w, 1.66, tip='dik', derin=.08, dolgu=None) for u, w in kap]; m.izgara = 0
        parca = [(0, Lb)]
        for u, w in kap: a, b = parca.pop(); parca += [(a, u - w / 2 - .06), (u + w / 2 + .06, b)]
        if m.lod == 2: m.duvar(p0, p1, Z0, ZE, 'teak-dik', [Op(u, .96, w, .85, tip='dik', dolgu='cam', uzakta=True) for u, w, _ in P] + ops[len(P):])
        else:
            m.duvar(p0, p1, Z0, ZE, 'teak-dik', ops, kalin=.08)
            for a, b in parca: 
                ps = sorted([a + .06, b - .06] + [(P[i][0] + P[i + 1][0]) / 2 for i in range(len(P) - 1) if a + .2 < (P[i][0] + P[i + 1][0]) / 2 < b - .2 and P[i + 1][0] - P[i][0] > .85]); pervaz(m, lambda u, z, d=0: f(u + a, z, d), b - a, [(u - a, .12) for u in ps])
            z = ZU + .045
            for u, i in yazilar: serit(m, lambda uu, v: f(uu, v, .014), u, i, z - .005)
            for u, i in yafta: serit(m, lambda uu, v: f(uu, v, .016), u - (SB / 4 if i == 3 else 0), i, 1.42, yari=i != 3)
            if m.lod == 0 and yafta:        # madalyon
                for u, i in yafta:
                    for q in ((-1.75, 4.1) if i == 3 else (-.95, 3.3)):
                        c = f(u + q, 1.50); s = -1 if y < 0 else 1
                        with yatir(m, c[0], c[1], c[2]): R = [(.17, .012), (.15, .03), (.13, .03), (.12, .016), (0, .016)]; R = R if s > 0 else [(r, -a) for r, a in R][::-1]; m.torna(R, 20, 'pirinc')

def yatakli(m):
    m.over = MAT; Lb = 15.0; alt_govde(m, Lb + 2 * SAH, 5.9, [(-1.6, 'gaz'), (1.6, 'aku')]); dam(m, Lb); dam_ust(m, [-6 + 2 * i for i in range(7)], [-5 + 2.5 * i for i in range(5)])
    U = [1.02 + k * 1.44 + q for k in range(10) for q in (-.36, .36)]
    govde(m, Lb, lambda y: [(u, .60, False) for u in U], [(.3, 0), (5.15, 1), (10.0, 2)], [(Lb / 2 - SB / 4, 4)])
    for s in (1, -1): alin(m, Lb, s); sahanlik(m, Lb, s)

def yemekli(m):
    m.over = MAT; Lb = 15.4; H = Lb / 2; alt_govde(m, Lb + 2 * SAH, 6.0, [(-1.8, 'gaz'), (1.2, 'aku'), (3.0, 'aku')]); dam(m, Lb); dam_ust(m, [-6 + 2.4 * i for i in range(6)], [-5.6, -2.8, 0, 5])
    B = [1.72 + 1.55 * k for k in range(6)]; mut = [11.9, 13.2, 14.4]; g = lambda y: [(u, 1.12, True) for u in B] + [(u, .62, False) for u in mut]
    pen = lambda y: g(y) if y < 0 else [(Lb - u, w, a) for u, w, a in g(y)][::-1]
    govde(m, Lb, pen, [(.4, 0), (5.25, 1), (10.1, 2)], [(Lb / 2 - SB / 4, 3)]); alin(m, Lb, 1); alin(m, Lb, -1, True); sahanlik(m, Lb, 1); sahanlik(m, Lb, -1)
    if m.lod: 
        m.box(-H + .1, -1.3, Z0, H - .1, 1.3, ZF, 'raf'); 
        if m.lod == 2: return
    ic_salon(m, H, B)

def koltuk(m, x, y0, y1, yon):
    """Deri kaplı sıra; sırtı x'te, yüzü yon yönüne."""
    a, b = sorted((x + yon * .04, x + yon * .46)); m.box(a, y0, ZF, b, y1, ZF + .30, 'teak-koyu'); m.pahli((a + b) / 2, (y0 + y1) / 2, ZF + .30, b - a, y1 - y0, .15, 'koltuk', p=.04)
    c, d = sorted((x + yon * .02, x + yon * .11)); m.pahli((c + d) / 2, (y0 + y1) / 2, ZF + .42, d - c, y1 - y0 - .04, .48, 'koltuk', p=.03); m.kutu((c + d) / 2 - yon * .015, (y0 + y1) / 2, ZF + .40, d - c - .02, y1 - y0, .54, 'teak-koyu')
def masa(m, x, y0, y1, kisi, rr):
    w = .60; z = ZF + .74; yk = y1 if abs(y1) > abs(y0) else y0; m.box(x - w / 2, y0, z, x + w / 2, y1, z + .02, 'ortu')
    # örtü eteği hafif dalgalı
    for (ax, ay), (bx, by) in (((x - w / 2, y0), (x + w / 2, y0)), ((x + w / 2, y0), (x + w / 2, y1)), ((x + w / 2, y1), (x - w / 2, y1)), ((x - w / 2, y1), (x - w / 2, y0))):
        n = 6 if m.lod == 0 else 2; ox, oy = (by - ay), -(bx - ax); l = math.hypot(ox, oy); ox, oy = ox / l, oy / l; P = [(ax + (bx - ax) * i / n + ox * (.014 if i % 2 else .004), ay + (by - ay) * i / n + oy * (.014 if i % 2 else .004)) for i in range(n + 1)]
        for i in range(n): a, b = P[i], P[i + 1]; p, q = (ax + (bx - ax) * i / n, ay + (by - ay) * i / n), (ax + (bx - ax) * (i + 1) / n, ay + (by - ay) * (i + 1) / n); m.poly([(*a, z - .26), (*b, z - .26), (*q, z + .02), (*p, z + .02)], 'ortu')
    m.boru([(x, (y0 + y1) / 2, ZF), (x, (y0 + y1) / 2, z)], .04, 'teak-koyu', n=6)
    if m.lod: return
    ys = [(y0 + y1) / 2] if kisi == 1 else [y0 + (y1 - y0) * .27, y0 + (y1 - y0) * .75]
    for y in ys:
        for s in (-1, 1):
            with m.at(x + s * .19, y, z + .022): m.torna([(.07, 0), (.085, .006), (.115, .018), (.112, .020), (.07, .008), (0, .008)], 14, 'porselen', sade=.001)
            with m.at(x + s * .06, y + .13, z + .022): m.torna([(.028, 0), (.006, .006), (.005, .06), (.026, .08), (.030, .13), (.026, .13), (.005, .07)], 8, 'cam-kure', sade=.001)
            for q in (-.14, .145): m.kutu(x + s * .19, y + q, z + .022, .17, .012, .004, 'celik')
    with m.at(x, (y0 + y1) / 2 + .02, z + .022): m.torna([(.036, 0), (.038, .16), (.014, .22), (.014, .28), (0, .28)], 9, 'sise', sade=.001)
    yl = yk - .10 * (1 if yk > 0 else -1)
    with m.at(x, yl, z + .022): m.torna([(.05, 0), (.05, .012), (.012, .03), (.012, .17), (.02, .18)], 10, 'pirinc', sade=.001); m.torna([(.085, .17), (.05, .27), (.045, .27), (.08, .17)], 12, 'cam-kure', sade=.001)
def ic_salon(m, H, B):
    """Yemek salonu: x -H .. X1; geçit y=-0,25 (0,74 m). Kuzeyde (y>0) dörder, güneyde ikişer kişilik masa."""
    i = .08; X0, X1 = -H + i, -H + 11.05; yi = HW - i; rr = random.Random(5)
    m.poly([(X0 - i, -yi, ZF), (X1, -yi, ZF), (X1, yi, ZF), (X0 - i, yi, ZF)], 'raf'); m.poly([(X0, -.60, ZF + .012), (X1, -.60, ZF + .012), (X1, .10, ZF + .012), (X0, .10, ZF + .012)], 'hali')
    for y in (-yi, yi):         # iç yüz: deri kaplama, tik lambri, pencere boşluğu
        s = 1 if y > 0 else -1; p, q = ((X0, y), (X1, y)) if y > 0 else ((X1, y), (X0, y)); L = X1 - X0; us = [u - i if y > 0 else L - (u - i) for u in B]; W = lambda tip: [Op(u, ZB + .03 - ZF - (.62 if tip else 0), 1.12, ZU - ZB - .07, tip='basik', basik=.07, derin=.004, dolgu=None, cerceve=('teak-koyu', .055, .018)) for u in us]
        m.duvar(p, q, ZF, ZF + .62, 'teak'); m.duvar(p, q, ZF + .62, 3.02, 'deri', W(1))
        yy = y - s * .02
        if m.lod == 0:
            m.box(X0, min(y, yy), ZF + .60, X1, max(y, yy), ZF + .66, 'teak-koyu', alt=True); m.box(X0, min(y, y - s * .05), 2.96, X1, max(y, y - s * .05), 3.06, 'teak-koyu', alt=True)
            for u in B:         # perdeler
                x = -H + u; m.boru([(x - .68, y - s * .06, ZU + .02), (x + .68, y - s * .06, ZU + .02)], .011, 'pirinc', n=5)
                for e in (-1, 1):
                    K = 9; ust = [(x + e * (.36 + .30 * k / (K - 1)), y - s * (.045 + (.035 if k % 2 else 0)), ZU + .01) for k in range(K)]; bag = [(x + e * (.56 + .10 * k / (K - 1)), y - s * (.04 + (.022 if k % 2 else 0)), ZB + .22) for k in range(K)]; et = [(x + e * (.50 + .17 * k / (K - 1)), y - s * (.045 + (.035 if k % 2 else 0)), ZB - .12) for k in range(K)]
                    for A, C in ((bag, ust), (et, bag)):
                        for k in range(K - 1): m.poly([A[k], A[k + 1], C[k + 1], C[k]], 'perde')
                    m.boru([bag[0], bag[-1]], .016, 'pirinc', n=4)
            for u in [B[0] - .775] + [(a + b) / 2 for a, b in zip(B, B[1:])] + [B[-1] + .775]: x = -H + u; m.box(x - .05, min(y, y - s * .03), ZF + .66, x + .05, max(y, y - s * .03), 2.96, 'teak-koyu', ust=False)
            for z, d in ((2.90, .07), (2.90, .22), (2.93, .28)): m.boru([(X0 + .9, y - s * d, z), (X1, y - s * d, z)], .010, 'pirinc', n=4)   # şapka ve çanta rafı
    n = 12 if m.lod == 0 else 6; P = [(yi * cos(pi * k / n), 3.02 + .56 * sin(pi * k / n) ** .8) for k in range(n + 1)]
    for a, b in zip(P, P[1:]): m.poly([(X1, a[0], a[1]), (X1, b[0], b[1]), (X0, b[0], b[1]), (X0, a[0], a[1])], 'tavan')
    if m.lod == 0:              # tavan kaburgaları
        for k in range(8):
            x = X0 + (X1 - X0) * k / 7; x = min(max(x, X0 + .04), X1 - .04)
            for a, b in zip(P, P[1:]): c = lambda p, z: (p[0] * .985, p[1] - .02); m.poly([(x - .035, *c(a, 0)), (x + .035, *c(a, 0)), (x + .035, *c(b, 0)), (x - .035, *c(b, 0))], 'teak-koyu')
    for x, yon in ((X0, 1), (X1, -1)):      # bölme duvarları
        y0, y1 = (-yi, yi) if yon > 0 else (yi, -yi)
        o = [Op(HW - i, 0, .8, 1.98, tip='dik', derin=.004, dolgu=None, cerceve=('teak-koyu', .07, .015))] if yon > 0 else [Op(HW - i + .25, .02, .74, 1.95, tip='dik', derin=.03, dolgu='kapi', cerceve=('teak-koyu', .07, .015))]
        tp = [(u, z) for u, z in ([((a + yi) if yon > 0 else (yi - a), b) for a, b in P][1:-1])]; tp.sort(key=lambda q: -q[0]); m.duvar((x, y0), (x, y1), ZF, 3.02, 'teak', o, tepe=tp)
    for u in B:
        x = -H + u
        for y0, y1, k in ((.12, 1.30, 2), (-1.30, -.63, 1)):
            for e in (-1, 1): koltuk(m, x + e * .775, y0 + (.03 if k == 2 else 0), y1 - (.03 if k == 1 else 0), -e)
            masa(m, x, y0 + (.05 if k == 2 else .01), y1 - (.01 if k == 2 else .05), k, rr)
    if m.lod == 0:
        for x in (-H + 2.5, -H + 5.6, -H + 8.7):       # gaz avizeleri
            m.boru([(x, -.25, 3.52), (x, -.25, 3.16)], .014, 'pirinc', n=6)
            with m.at(x, -.25, 3.10): m.torna([(0, 0), (.05, .02), (.03, .06), (0, .08)], 10, 'pirinc')
            for e in (-1, 1):
                m.boru([(x, -.25, 3.13), (x + e * .12, -.25, 3.08), (x + e * .20, -.25, 3.12)], .010, 'pirinc', n=5)
                with m.at(x + e * .20, -.25, 3.12): m.torna([(.03, 0), (.075, .05), (.085, .10), (.06, .16), (.035, .19)], 12, 'cam-kure'); m.torna([(.05, -.02), (.05, .005)], 10, 'pirinc')
        for x in (X0 + .3,):        # girişte şemsiyelik ve askı
            m.boru([(X0 + .02, 1.02, 1.75 + ZF), (X0 + .10, 1.02, 1.72 + ZF), (X0 + .13, 1.02, 1.78 + ZF)], .012, 'pirinc', n=5)

def furgon(m):
    m.over = MAT; Lb = 10.4; Lt = Lb + .3; alt_govde(m, Lt, 3.4, [(0, 'aku')]); dam(m, Lb, sah=False); dam_ust(m, [-3.6, 3.6], [-1.2, 1.2])
    kap = [(5.2, 1.7)]; govde(m, Lb, lambda y: [(u, .55, False) for u in (1.0, 2.1, 8.3, 9.4)], [(.5, 6), (5.2, 7)], [], kapilar=kap)
    for y in (-HW, HW):
        f, _, _ = yan(m, Lb, y)
        if m.lod < 2: serit(m, lambda uu, v: f(uu, v, .016), .75, 5, 1.42, yari=True); serit(m, lambda uu, v: f(uu, v, .016), 7.3, 5, 1.42, yari=True)
        if m.lod < 2 and y < 0:           # açık duran sürgü kapı kanadı ve rayı
            s = -1 if y < 0 else 1; a, b = f(3.35, 0, .035)[0], f(4.30, 0, .075)[0]; a, b = sorted((a, b)); yA, yB = sorted((y + s * .035, y + s * .075)); m.box(a - .0, yA, ZF - .02, b, yB, 2.84, 'teak-dik', alt=True)
            a, b = sorted((f(3.2, 0)[0], f(6.2, 0)[0])); yA, yB = sorted((y + s * .02, y + s * .09)); m.box(a, yA, 2.82, b, yB, 2.865, 'alt', alt=True)
            for u in (4.24, 6.16): c = f(u, 0, .06); m.boru([(c[0], c[1], 1.35), (c[0], c[1], 2.3)], .016, 'pirinc', n=6)
            m.box(-.85, min(y + s * .03, y + s * .34), .52, .85, max(y + s * .03, y + s * .34), .565, 'basamak', alt=True)
    for s in (1, -1):
        x = s * Lb / 2; p, q = ((x, -HW), (x, HW)) if s > 0 else ((x, HW), (x, -HW)); m.duvar(p, q, Z0, ZE, 'teak-dik', [Op(u, ZB - Z0, .5, .8, tip='basik', basik=.07, derin=.03, dolgu='cam', cerceve=('pirinc', .02, .01)) for u in (.6, 2.2)] if m.lod < 2 else ())
    # gözcü kulübesi
    m.box(3.9, -.62, ZT - .22, 5.0, .62, ZT + .36, 'teak'); [m.kutu(4.45, y, ZT + .05, .7, .02, .24, 'karanlik') for y in (.625, -.625)]
    n = 8; Q = [(.70 * cos(pi * i / n), ZT + .36 + .18 * sin(pi * i / n)) for i in range(n + 1)]
    for a, b in zip(Q, Q[1:]): m.poly([(3.82, *a), (3.82, *b), (5.08, *b), (5.08, *a)], 'dam')
    for x, s in ((5.08, 1), (3.82, -1)): q = [(x, a, b) for a, b in Q]; m.fill(q if s > 0 else q[::-1], 'teak-koyu')
    if m.lod < 2:               # içi: döşeme, tavan, arka duvar, sandıklar
        yi = HW - .08; m.poly([(-5, -yi, ZF), (5, -yi, ZF), (5, yi, ZF), (-5, yi, ZF)], 'raf'); m.poly([(-5, -yi, 3.1), (-5, yi, 3.1), (5, yi, 3.1), (5, -yi, 3.1)], 'raf')
        for x, s in ((-3.0, 1), (3.0, -1)): q = [(x, -yi, ZF), (x, yi, ZF), (x, yi, 3.1), (x, -yi, 3.1)]; m.poly(q if s > 0 else q[::-1], 'raf')
        for y, s in ((yi, 1), (-yi, -1)):
            for a, b in (((-3, -.86), (.86, 3)) if y < 0 else ((-3, 3),)): q = [(a, y, ZF), (b, y, ZF), (b, y, 3.1), (a, y, 3.1)]; m.poly(q if s > 0 else q[::-1], 'raf')
        m.poly([(-.86, -yi, 2.81), (.86, -yi, 2.81), (.86, -yi, 3.1), (-.86, -yi, 3.1)][::-1], 'raf')

g17 = {'on': ((-13, -13, 2.0), (-2, 0, 2.0), 42), 'yakin': ((-10.5, -4.2, 2.0), (-6.5, 0, 2.0), 60)}
uret(__file__, [
    dict(id='yatakli', ad='Wagons-Lits yataklı vagonu, tik kaplama', kur=yatakli, butce=(26000, 9000, 1600), gorus=g17),
    dict(id='yemekli', ad='Wagons-Lits yemekli vagonu, tik kaplama, içi yürünür', kur=yemekli, butce=(40000, 14000, 1600), gorus={**g17, 'ic': ((-7.3, -.25, 2.85), (0, -.1, 2.35), 78), 'ic2': ((2.9, -.25, 2.9), (-6, .1, 2.4), 78)}),
    dict(id='furgon', ad='Wagons-Lits furgonu, tik kaplama', kur=furgon, butce=(20000, 7000, 1600), gorus={'on': ((-9, -11, 2.0), (-1, 0, 2.0), 42), 'yakin': ((-1.5, -5, 2.2), (0, 0, 2.1), 50)})])
