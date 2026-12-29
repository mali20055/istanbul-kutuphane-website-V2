"""Hipodrom sahnelerinin parçaları (~390 ve ~500): spina parçaları, carceres bütünü, Porphyrios kaidesi, yarış arabası, uzak seyirci dilimleri.
Ölçü ve biçim istanbul-3d/production/claude/2-nova-roma-330/_hipodrom.py ile aynı (yalnız okunur). Kit ekseni: ön -Y, Z yukarı → sahnede ön +Z.
Yerleşim: sahneler/ortak-hipodrom.mjs. Uzak seyirci: her kişinin uv.y'si kendi evresidir (ozel betik bununla kıpırdatır), kolları doku eninin son yarısında durur."""
import sys, math, random
sys.dont_write_bytecode = True
from coklu import uret
import govdeler; sys.path.insert(0, govdeler.__path__[0]); import _kabartma          # önce bizim kit
sys.path.append('/home/user/istanbul-3d/production/claude/2-nova-roma-330')
from _hipodrom import *
from ist3d import dokular as DK
import numpy as np

W = 3.0; T0 = .55; HS = 1.6
def duz_parca(m, L, su):
    """Spina parçası, orta (0,0), boyu Y'de L. Yan yüz levha mermer, dip ve korniş silmeli; su: havuz, değilse mermer döşeli platform."""
    malzeme(m); y0, y1 = -L / 2, L / 2
    for s in (1, -1):
        p, q = ((W, y0), (W, y1)) if s > 0 else ((-W, y1), (-W, y0)); m.duvar(p, q, 0, HS, 'mermer-levha')
        if m.lod < 2:
            m.silme([p, q], 0, [(.14, 0), (.14, .22), (.03, .32), (0, .32)], 'mermer', kapali=False); m.silme([p, q], 1.35, [(0, 0), (.05, .03), (.14, .14), (.14, .24), (0, .25)], 'mermer', kapali=False)
    if su:
        a = W - T0
        for s in (1, -1): x0, x1 = sorted((s * a, s * W)); m.poly([(x0, y0, HS), (x1, y0, HS), (x1, y1, HS), (x0, y1, HS)], 'mermer')
        m.poly([(a, y0, 1.22), (a, y1, 1.22), (a, y1, HS), (a, y0, HS)][::-1], 'mermer'); m.poly([(-a, y1, 1.22), (-a, y0, 1.22), (-a, y0, HS), (-a, y1, HS)][::-1], 'mermer')
        m.poly([(-a, y0, 1.22), (a, y0, 1.22), (a, y1, 1.22), (-a, y1, 1.22)], 'su')
    else: m.poly([(-W, y0, HS), (W, y0, HS), (W, y1, HS), (-W, y1, HS)], 'mermer-doseme')
def havuz(m): duz_parca(m, 10., True)
def dolu(m):                                                          # iki yanında havuz duran platform: havuza bakan yüzleri de var
    duz_parca(m, 5.2, False)
    for s in (-1, 1): y = s * 2.6; P = [(-W + T0, y, 1.2), (W - T0, y, 1.2), (W - T0, y, HS), (-W + T0, y, HS)]; m.poly(P if s < 0 else P[::-1], 'mermer')
def uc(m):                                                            # havuzun bittiği yer: dış yüzü -Y'ye bakar
    malzeme(m); L = 1.2
    for (p, q) in (((W, -L / 2), (W, L / 2)), ((-W, L / 2), (-W, -L / 2)), ((-W, -L / 2), (W, -L / 2))):
        m.duvar(p, q, 0, HS, 'mermer-levha')
    U = [(-W, L / 2), (-W, -L / 2), (W, -L / 2), (W, L / 2)]
    if m.lod < 2: m.silme(U, 0, [(.14, 0), (.14, .22), (.03, .32), (0, .32)], 'mermer', kapali=False); m.silme(U, 1.35, [(0, 0), (.05, .03), (.14, .14), (.14, .24), (0, .25)], 'mermer', kapali=False)
    m.poly([(-W, -L / 2, HS), (W, -L / 2, HS), (W, L / 2, HS), (-W, L / 2, HS)], 'mermer'); a = W - T0; m.poly([(-a, L / 2, 1.2), (a, L / 2, 1.2), (a, L / 2, HS), (-a, L / 2, HS)][::-1], 'mermer')

def anit(tip):
    def kur(m):
        malzeme(m)
        if tip == 'tripod': kaide(m, 0, 0, 0, 1.9, .9); tripod(m, 0, 0, .9, 3.6)
        elif tip in ('yumurta', 'yunus'):                              # tur sayacı: yedi yumurta, yedi yunus
            for sx in (-1.5, 1.5):
                for sy in (-1.1, 1.1): dsutun(m, sx, sy, 0, 3.6, .42, n=8) if m.lod == 0 else m.kutu(sx, sy, 0, .4, .4, 3.6, 'mermer')
            m.box(-1.9, -1.5, 3.6, 1.9, 1.5, 4.05, 'mermer', alt=True)
            for i in range(7 if m.lod < 2 else 0):
                with m.at(0, -1.2 + .4 * i, 4.05):
                    if tip == 'yumurta': m.torna([(.05, 0), (.16, .12), (.17, .26), (0, .5)], 8, 'yaldiz-y')
                    else: m.boru([Vector((-.55, 0, .12)), Vector((-.3, 0, .30)), Vector((0, 0, .34)), Vector((.3, 0, .22)), Vector((.5, 0, .42))], [.06, .11, .13, .08, .03], 'yaldiz-y', 5)
        elif tip == 'sutun': kaide(m, 0, 0, 0, 1.5, 1.6); usutun(m, 0, 0, 1.6, 7., .85, 'porfir-s', 'mermer', n=12 if m.lod == 0 else 8); heykel(m, 2.6, 'yaldiz-y', 'kadin', 'selam', x=0, y=0, z=8.6)
        elif tip == 'kaide': kaide(m, 0, 0, 0, 1.5, 1.7, d=2.4)          # üstüne sahnede yontu konur
        elif tip == 'kaide-kucuk': kaide(m, 0, 0, 0, 1.05, 1.35)
    return kur
def porphyrios(m):
    """Porphyrios anıtı (~500): kabartmalı mermer kaide (İstanbul Arkeoloji Müzeleri'ndeki ikisi ~2,3 m) ve kayıp tunç heykel (temsilî)."""
    malzeme(m); m.over.setdefault('friz', ('figur-friz', dict(sira=2, seed=21))); m.over.setdefault('friz-1', ('figur-friz', dict(sira=1, seed=22)))
    m.kutu(0, 0, 0, 1.5, 1.4, .25, 'mermer'); m.kutu(0, 0, .25, 1.22, 1.12, .2, 'mermer'); a, b = .5, .45; m.kutu(0, 0, .45, 2 * a, 2 * b, 2.1, 'mermer')
    if m.lod == 0:
        for r, w, d in ((0, a, b), (90, b, a), (180, a, b), (270, b, a)):
            with m.at(rot=r):
                m.poly([(-w + .06, -d - .012, 1.15), (w - .06, -d - .012, 1.15), (w - .06, -d - .012, 2.35), (-w + .06, -d - .012, 2.35)], 'friz', [(r / 90 * 1.1, 0), (r / 90 * 1.1 + 1., 0), (r / 90 * 1.1 + 1., 1.35), (r / 90 * 1.1, 1.35)])
                m.poly([(-w + .06, -d - .012, .62), (w - .06, -d - .012, .62), (w - .06, -d - .012, 1.05), (-w + .06, -d - .012, 1.05)], 'friz-1', [(r / 90 * 1.7, 0), (r / 90 * 1.7 + 1.5, 0), (r / 90 * 1.7 + 1.5, 1.1), (r / 90 * 1.7, 1.1)])
                m.box(-w, -d - .035, 1.07, w, -d, 1.12, 'mermer', alt=True)
    m.silme([(x * a, y * b) for x, y in SQ], 2.4, [(0, 0), (.06, .05), (.14, .12), (.14, .2), (0, .22)], 'mermer'); m.kutu(0, 0, 2.55, 1.0, .9, .16, 'mermer')
    heykel(m, 2.15, 'tunc-k', 'zirh', 'mizrak', x=0, y=0, z=2.71)
def carceres_butun(m):                                                 # on iki kapı, orta kapı ve iki kule tek parça; orijin (0, YM ekseni) → sahnede z = +207..+215
    malzeme(m); m.detay = 1 if m.lod == 0 else 0
    if m.lod == 2: m.butun = 1
    carceres(m, range(6), True)

# ---------------------------------------------------------------- yarış arabası: hafif, alçak, önü kavisli
TAKIM = dict(mavi=('#24508C', '#C9A24A'), yesil=('#2F6B3A', '#C9A24A'), beyaz=('#D9D2C0', '#A9803A'), kirmizi=('#9A2B22', '#C9A24A'))
R_T = .36
def araba(renk):
    def kur(m):
        m.over = {'boya': ('ahsap-boyali', dict(renk=TAKIM[renk][0], en=.12)), 'kenar': ('yaldiz', dict(renk=TAKIM[renk][1])), 'dis': ('ahsap', dict(renk='#7A5633')), 'kayis': ('ahsap', dict(renk='#4A2C1B')), 'dizgin': ('ahsap', dict(renk='#6B3A22'))}
        w, z0 = .40, R_T + .06; n = 10 if m.lod == 0 else 6; K = [(-w, .34), (-w, -.06)] + [(-w * cos(pi * i / n), -.06 - .36 * sin(pi * i / n)) for i in range(1, n)] + [(w, -.06), (w, .34)]
        m.prizma(K, z0, z0 + .05, 'dis', alt=True)
        U = [max(.0, min(1, (.34 - y) / .5)) for x, y in K]; H = [.16 + .50 * u ** .8 for u in U]                # arkada alçak, önde yüksek korkuluk
        for d, ters in ((0, False), (.03, True)):
            for i in range(len(K) - 1):
                (x0, y0), (x1, y1) = [(x * (1 - d / w), y * (1 - d / w)) for x, y in (K[i], K[i + 1])]; P = [(x0, y0, z0), (x1, y1, z0), (x1, y1, z0 + .05 + H[i + 1]), (x0, y0, z0 + .05 + H[i])]; m.poly(P[::-1] if ters else P, 'boya')
        m.boru([Vector((x * .97, y * .97, z0 + .05 + h)) for (x, y), h in zip(K, H)], [.022] * len(K), 'kenar', 6, uc=True)
        m.boru([Vector((x * 1.01, y * 1.01, z0 + .03)) for x, y in K], [.02] * len(K), 'kenar', 5, uc=True)
        m.boru([Vector((-.74, .1, R_T)), Vector((.74, .1, R_T))], [.03, .03], 'dis', 6, uc=True)                                                        # dingil
        m.boru([Vector((0, .1, R_T + .02)), Vector((0, -.6, z0 + .02)), Vector((0, -1.4, .72)), Vector((0, -2.25, 1.18))], [.035, .035, .032, .026], 'dis', 6, uc=True)   # ok
        m.boru([Vector((-.78, -2.2, 1.14)), Vector((-.42, -2.2, 1.27)), Vector((0, -2.2, 1.2)), Vector((.42, -2.2, 1.27)), Vector((.78, -2.2, 1.14))], [.02, .028, .03, .028, .02], 'dis', 6, uc=True)   # boyunduruk
        if m.lod < 2:
            for x in (-1.32, -.45, .45, 1.32):                          # dizginler: sürücünün elinden dört ata; göğüs kayışı ve dış atların koşumu
                m.boru([Vector((x * .10, -.30, 1.16)), Vector((x * .62, -1.5, 1.24)), Vector((x, -3.05, 1.36))], [.009, .009, .009], 'dizgin', 3)
                m.boru([Vector((x + .27 * cos(a), -2.55 - .30 * abs(sin(a)) * (1 if sin(a) < 0 else -.2), 1.06 + .05 * cos(2 * a))) for a in [pi * i / 6 + pi for i in range(7)]], [.022] * 7, 'kayis', 4)
                if abs(x) > 1: m.boru([Vector((x * .82, -2.4, 1.0)), Vector((x * .55, -.5, .62)), Vector((x * .3, -.1, z0))], [.011] * 3, 'kayis', 3)
    return kur
def tekerlek(m):
    m.over = {'dis': ('ahsap', dict(renk='#8A6238')), 'cember': ('demir', {})}
    n = 18 if m.lod == 0 else 10
    with m.at(0, 0, 0):                                                 # dingil X boyunca, ortası orijin
        for r0, r1, w, mat in ((R_T - .055, R_T - .012, .045, 'dis'), (R_T - .012, R_T, .05, 'cember')):
            for i in range(n):
                a, b = TAU * i / n, TAU * (i + 1) / n; q = lambda r, t, x: (x, r * cos(t), r * sin(t)); h = w / 2
                m.poly([q(r1, a, -h), q(r1, b, -h), q(r1, b, h), q(r1, a, h)][::-1], mat); m.poly([q(r0, a, -h), q(r0, b, -h), q(r0, b, h), q(r0, a, h)], mat)
                m.poly([q(r0, a, h), q(r0, b, h), q(r1, b, h), q(r1, a, h)][::-1], mat); m.poly([q(r0, a, -h), q(r0, b, -h), q(r1, b, -h), q(r1, a, -h)], mat)
        m.boru([Vector((-.09, 0, 0)), Vector((.09, 0, 0))], [.055, .055], 'dis', 8, uc=True)
        for k in range(6): a = TAU * k / 6; m.boru([Vector((0, .04 * cos(a), .04 * sin(a))), Vector((0, (R_T - .04) * cos(a), (R_T - .04) * sin(a)))], [.02, .016], 'dis', 4)

def celenk(m):                                                         # zafer çelengi: orijin tutulan alt kenar, düzlemi XZ
    m.over = {'yaprak': ('cim', dict(renk='#5E7034')), 'kurdele': ('ahsap-duz', dict(renk='#B08A3A'))}; n = 22; R = .155
    m.boru([Vector((R * sin(TAU * i / 14), 0, R - R * cos(TAU * i / 14))) for i in range(15)], [.018] * 15, 'yaprak', 5)
    for i in range(n):
        a = TAU * i / n
        for s in (-1, 1):
            c = Vector((R * sin(a), 0, R - R * cos(a))); t = Vector((cos(a), 0, sin(a))); d = Vector((sin(a), 0, -cos(a))); u = c + t * .075 + d * (.035 * s) + Vector((0, .02 * s, 0)); q = t * .032 + d * (.045 * s)
            P = [c, c + q + Vector((0, -.012, 0)), u, c + q * .5 + Vector((0, .014, 0))]; m.poly([tuple(p) for p in P], 'yaprak'); m.poly([tuple(p) for p in P[::-1]], 'yaprak')
    for s in (-1, 1): P = [(-.012 + .03 * s, 0, .01), (.012 + .03 * s, 0, .01), (.02 + .07 * s, .01, -.2), (-.02 + .07 * s, .01, -.2)]; m.poly(P, 'kurdele'); m.poly(P[::-1], 'kurdele')
def palmiye(m):                                                        # hurma dalı, ~1,15 m
    m.over = {'dal': ('cim', dict(renk='#7C8A44'))}; K = [Vector((0, .10 * (z / 1.0) ** 2, z)) for z in (-.15, .1, .35, .6, .85, 1.0)]; m.boru(K, [.011, .011, .01, .008, .005, .003], 'dal', 5)
    for i in range(20):
        z = .12 + .043 * i; c = Vector((0, .10 * z * z, z)); L = .26 * (1 - abs(z - .5) * .9)
        for s in (-1, 1): P = [tuple(c), tuple(c + Vector((s * L * .5, .0, L * .62 - .02))), tuple(c + Vector((s * L * .72, .03, L * .95))), tuple(c + Vector((s * L * .4, .0, L * .62 + .02)))]; m.poly(P, 'dal'); m.poly(P[::-1], 'dal')

# ---------------------------------------------------------------- uzak seyirci: tek dokulu, az üçgenli oturan insanlar
PAL = {'mavi': ['#3A5C8C', '#4A6D9C', '#2F4A74', '#6685AC', '#3F6396', '#D3CCBA', '#7F93AC', '#BFB08F'], 'yesil': ['#45703F', '#557F4A', '#365A36', '#73905C', '#4A7842', '#D3CCBA', '#87966A', '#BFB08F'],
       'karma': ['#D9D2C0', '#C4B393', '#A98A66', '#8C4B38', '#B9A37E', '#6F7F6A', '#7E7488', '#E3DDCF'], 'ten': ['#B98566', '#A87455', '#C6957A', '#8F5F45'], 'sac': ['#2C211A', '#3B2A1E', '#54402E', '#8A8276', '#D6CDB8', '#4A2F22']}
NU = 16
def _palet(w=None, h=None, takim='karma', **k):
    N = DK.N; R = PAL[takim] + PAL['ten'][:3] + PAL['sac'][:5]; c = np.zeros((N, N, 3)); assert len(R) == NU
    for i, r in enumerate(R): c[:, int(i * N / NU):int((i + 1) * N / NU)] = DK.rgb(r)
    return c, np.zeros((N, N))
for t in ('mavi', 'yesil', 'karma'): DK.tanim(f'seyirci-{t}', _palet, None, rough=.95, takim=t)
def kisi(m, r, x, y, z, mat, kol, sade=False):
    """Oturan bir seyirci (yüzü -Y). uv.x renk, uv.y kişinin evresi."""
    v = .02 + .96 * r.random(); U = lambda i: (i + .5) / NU; g = r.randrange(8); g2 = g if r.random() < .6 else r.randrange(8); ten = 8 + r.randrange(3); sac = 11 + r.randrange(5); b = r.uniform(.90, 1.08); d = r.uniform(-9, 9)
    def F(P, i): m.poly(P, mat, [(U(i), v)] * len(P))
    with m.at(x, y, z, d, b):
        w, h = .21, .56
        F([(-w, -.50, .0), (w, -.50, .0), (w, -.48, .42 - .06), (-w, -.48, .42 - .06)], g2 if not sade else g) if not sade else None      # etek / baldır; sıranın önüne sarkar
        F([(-w, -.48, .02 + .34), (w, -.48, .02 + .34), (w, -.08, .40), (-w, -.08, .40)], g2)
        z0, z1 = (.0 if sade else .02), .92; a, c = .20, .13; A = [(-a, -c, z0 + .3), (a, -c, z0 + .3), (a, c, z0), (-a, c, z0)]; B = [(-.225, -.10, .78), (.225, -.10, .78), (.225, .11, .78), (-.225, .11, .78)]; C = [(-.07, -.05, z1), (.07, -.05, z1), (.07, .06, z1), (-.07, .06, z1)]
        for i in range(4):
            j = (i + 1) % 4
            if sade and i == 2: continue
            F([A[i], A[j], B[j], B[i]], g); F([B[i], B[j], C[j], C[i]], g)
        k = 4 if sade else 5; H = [(.085 * math.cos(TAU * q / k + .6), -.01 + .10 * math.sin(TAU * q / k + .6)) for q in range(k)]; zb, zt = .93, 1.115
        for i in range(k):
            j = (i + 1) % k; on = H[i][1] + H[j][1] < 0
            F([(H[i][0] * .8, H[i][1] * .8, zb), (H[j][0] * .8, H[j][1] * .8, zb), (H[j][0], H[j][1], zt), (H[i][0], H[i][1], zt)], ten if on else sac); F([(H[i][0], H[i][1], zt), (H[j][0], H[j][1], zt), (0, .015, 1.185)], sac)
        if kol:                                                        # kalkık kollar: uv.y 1'e yakın değil, uv.x ten; gövdeyle birlikte daha çok oynar
            for s in ((-1, 1) if kol > 1 else (r.choice((-1, 1)),)):
                p, q = Vector((s * .22, 0, .76)), Vector((s * r.uniform(.24, .36), -.14, 1.22)); e = .035
                for ox, oy, ox2, oy2 in ((-e, -e, e, -e), (e, -e, 0, e), (0, e, -e, -e)): F([(p.x + ox, p.y + oy, p.z), (p.x + ox2, p.y + oy2, p.z), (q.x + ox2 * .7, q.y + oy2 * .7, q.z), (q.x + ox * .7, q.y + oy * .7, q.z)], ten)
def seyirci(takim, yay=False, tohum=1, dolu_=.80, kol=.30, ilk=0):
    """7 m'lik tribün dilimine oturan kalabalık (merdiven boş). Ayak i. sıranın altındaki basamakta: kot 2,5 + 0,4·i. ilk: ilk dolu sıra (önü gerçek figürle dolacak dilimler)."""
    def kur(m):
        r = random.Random(tohum); mat = f'seyirci-{takim}'; L = 7.
        for i in range(ilk, 20):
            d = 1.0 + .7 * i; z = Z_POD + .4 * i; gen = (2 * (RI + d) * math.tan(pi / 50)) if yay else L; n = int(gen / .50)
            if m.lod == 2 and i % 2: continue
            for k in range(n):
                x = -gen / 2 + (k + .5) * gen / n + r.uniform(-.06, .06)
                if abs(x) < .75 or r.random() > (dolu_ if m.lod < 2 else .9): continue
                q = r.random(); kisi(m, r, x, d + .30 + r.uniform(-.05, .05), z, mat, 0 if m.lod == 2 else 2 if q < kol * .6 else 1 if q < kol else 0, m.lod > 0) if m.lod < 2 else uzak_kisi(m, r, x, d + .30, z, mat)
    return kur
def uzak_kisi(m, r, x, y, z, mat):                                    # 150 m ötesi: iki kişilik yer tutan sade gövde + baş, 14 üçgen
    v = r.random(); U = lambda i: ((i + .5) / NU, v); g = r.randrange(8); s = 11 + r.randrange(5)
    with m.at(x, y, z, 0, (1.25, 1.2, 1.12)):
        A = [(-.21, -.42, .30), (.21, -.42, .30), (.21, .1, .0), (-.21, .1, .0)]; B = [(-.19, -.10, .80), (.19, -.10, .80), (.19, .10, .80), (-.19, .10, .80)]
        for i in (0, 1, 3): j = (i + 1) % 4; m.poly([A[i], A[j], B[j], B[i]], mat, [U(g)] * 4)
        m.poly(B, mat, [U(g)] * 4); m.poly([(-.09, -.11, .8), (.09, -.11, .8), (.08, -.10, 1.14), (-.08, -.10, 1.14)], mat, [U(9)] * 4)
        for q in ((-.10, .08, -.08, -.10), (.08, -.10, .10, .08)): m.poly([(q[0], q[1], .8), (q[2], q[3], .8), (q[2], q[3], 1.14), (q[0], q[1], 1.14)], mat, [U(s)] * 4)
        m.poly([(-.09, -.10, 1.14), (.09, -.10, 1.14), (.09, .09, 1.14), (-.09, .09, 1.14)], mat, [U(s)] * 4)

G1 = {'a': ((-6, -11, 5), (0, 0, 1.2), 40)}; GK = {'a': ((-5, -16, 9), (0, 7, 6), 34), 'b': ((-2.5, -3.2, 5.2), (0, 3, 4), 40)}
MODELLER = [
    dict(id='spina-havuz', ad='Spina havuzu, 10 m', kur=havuz, budce=0, gorus=G1), dict(id='spina-dolu', ad='Spina platformu, 5,2 m', kur=dolu, gorus=G1), dict(id='spina-uc', ad='Spina ucu', kur=uc, gorus=G1),
    *[dict(id=f'anit-{t}', ad=f'Spina anıtı: {t}', kur=anit(t), gorus={'a': ((-6, -11, 5), (0, 0, 3), 44)}) for t in ('tripod', 'yumurta', 'yunus', 'sutun', 'kaide', 'kaide-kucuk')],
    dict(id='porphyrios', ad='Porphyrios anıtı', kur=porphyrios, gorus={'a': ((-3.4, -6, 2.4), (0, 0, 2.3), 40)}),
    dict(id='carceres', ad='Carceres, bütün', kur=carceres_butun, gorus={'a': ((-30, -150, 14), (0, -207, 6), 60)}),
    *[dict(id=f'araba-{r}', ad=f'Yarış arabası ({r})', kur=araba(r), gorus={'a': ((-3.4, -4.4, 2.2), (0, -1., .7), 40)}) for r in TAKIM], dict(id='celenk', ad='Zafer çelengi', kur=celenk, gorus={'a': ((-.3, -.8, .3), (0, 0, .13), 30)}), dict(id='palmiye', ad='Hurma dalı', kur=palmiye, gorus={'a': ((-.6, -2.4, .8), (0, 0, .5), 30)}), dict(id='tekerlek', ad='Araba tekerleği', kur=tekerlek, gorus={'a': ((-1.6, -1.2, .5), (0, 0, 0), 30)}),
    *[dict(id=f'seyirci-{t}', ad=f'Uzak seyirci dilimi ({t})', kur=seyirci(t, tohum=i + 3, kol=.34 if t != 'karma' else .16, dolu_=.86 if t != 'karma' else .74), gorus=GK) for i, t in enumerate(('mavi', 'yesil', 'karma'))],
    *[dict(id=f'seyirci-{t}-ust', ad=f'Uzak seyirci dilimi ({t}), 8. sıradan yukarısı', kur=seyirci(t, tohum=i + 13, kol=.30, dolu_=.84, ilk=7), gorus=GK) for i, t in enumerate(('mavi', 'yesil'))],
    dict(id='seyirci-yay', ad='Uzak seyirci, sphendone dilimi', kur=seyirci('karma', True, 9, .72, .14), gorus=GK),
]
for q in MODELLER: q.pop('budce', 0); q.setdefault('butce', (30000, 12000, 5000)); q.setdefault('kaynak', 'donemler/2-nova-roma-330/yapilar/hipodrom/YAKIN-PLAN.md')
if __name__ == '__main__': uret(__file__, MODELLER)
