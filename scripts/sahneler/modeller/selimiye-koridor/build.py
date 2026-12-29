"""Selimiye Kışlası hastane koridoru (Kasım 1854): 4 m'lik göz (pencere, kapı, açık kapı), uç duvarı, yan koğuş, saman döşek + yatan hasta örtüsü, soba, kâğıt fanus, küçük eşya.
Ölçü dayanağı: Simpson'ın 1856 koğuş taş baskısı (Wellcome V0015791) ve Benwell'in gece koridoru gravürü (V0015405): enine taş kemerli tonoz, kare taş döşeme, derin yuvarlak kemerli niş içinde dikdörtgen kanat.
Yerel eksen: X enine (pencere −X), Y boyuna, Z yukarı.   ./model.sh selimiye-koridor [--hizli] [ad]
"""
import json, math, os, struct, sys
from math import cos, sin, pi, radians
from pathlib import Path
import numpy as np
from coklu import uret
from ist3d import dokular
from ist3d.model import M, Op, _offset
K = Path(__file__).resolve().parent
HW, A, S, V, KAL = 2.9, 4.0, 3.2, 1.8, .85          # yarı en, göz boyu, tonoz üzengisi, tonoz yüksekliği, duvar kalınlığı
rgb = lambda h: tuple(float(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92) for i in (1, 3, 5))
kat = lambda c, k: tuple(v * k for v in c)
# ---------------------------------------------------------------- yerel malzemeler
def dokuma(w=.6, h=.6, renk='#FFFFFF', v=2):
    """Kaba yün/keten dokuma: çapraz iplik, hafif lif."""
    n = dokular.N; yy, xx = np.indices((n, n)); k = 64; a = (xx / n * k + yy / n * k) % 1; b = (xx / n * k - yy / n * k) % 1
    ip = .5 + .5 * np.cos(2 * pi * a) * .7 + .25 * np.cos(2 * pi * b); f = dokular.noise(31, 1.4, 6, 300); g = dokular.noise(32, 2.4, 1, 12)
    c = dokular.rgb(renk) * (.86 + .07 * ip + .022 * f + .03 * g)[..., None]; return c, ip * .0012 + f * .0003
def tasdoseme(w=2., h=2., renk='#9A917F', harc='#4B443A', n=4, v=2):
    """Kare taş döşeme (0,5 m): aşınmış, araları kirli."""
    N = dokular.N; yy, xx = np.indices((N, N)); u, t = xx / N * n, yy / N * n; e = dokular.noise(41, 2., 4, 80) * .006; fu, ft = (u + e) % 1, (t + e) % 1; d = np.minimum(np.minimum(fu, 1 - fu), np.minimum(ft, 1 - ft)) / n * w
    r = np.random.default_rng(7).normal(size=(n, n)); ton = r[(t.astype(int) % n), (u.astype(int) % n)]; g = dokular.noise(42, 2.3, 1, 40); m = dokular.mikro('rustic_stone_wall'); q = dokular.ss(d, .004, .016)
    c = dokular.rgb(renk) * (1 + ton * .07 + g * .05 + m * .035)[..., None]; c = c * q[..., None] + dokular.rgb(harc) * (1 + m * .05)[..., None] * (1 - q[..., None]); return c, q * .006 + ton * .0012 + m * .0008 + dokular.ss(d, .0, .05) * .002
def badana(w=4., h=4., renk='#CFC4AC', v=4):
    """Kirli badana: iri nem lekeleri, dökük yerler, sürtünme izi."""
    m = dokular.mikro('painted_plaster_wall'); g = dokular.noise(51, 2.8, 1, 10); o = dokular.noise(52, 2.2, 3, 50); f = dokular.noise(53, 1.6, 12, 250); s = dokular.noise(54, 2.3, 2, 60)
    c = dokular.rgb(renk) * (1 + g * .05 + o * .035 + f * .012 + m * .03)[..., None]; le = (dokular.ss(g * .7 + o * .6, .5, 1.9) * .34)[..., None]; c = c * (1 - le) + dokular.rgb('#8E8068') * le
    dk = (dokular.ss(s * .8 + o * .7, 2.35, 2.6))[..., None] * .5; c = c * (1 - dk) + dokular.rgb('#9A8B72') * (1 + m * .06)[..., None] * dk; return c, m * .0012 + o * .0009 - dk[..., 0] * .003
dokular.tanim('sel-dokuma', dokuma, (.6, .6), rough=.95); dokular.tanim('sel-doseme', tasdoseme, (2., 2.), rough=.8); dokular.tanim('sel-badana', badana, (4., 4.), rough=.95)
MLZ = {'badana': ('sel-badana', dict(renk='#CDC2AA')), 'tonoz': ('sel-badana', dict(renk='#D4CAB4')), 'kusak': ('sel-badana', dict(renk='#8C8674')), 'tas': ('kesme-tas-osmanli', dict(tas='#A89D88', px=1024)), 'doseme': ('sel-doseme', {}),
       'dogr': ('ahsap', dict(renk='#5C4837', px=1024)), 'kapi': ('k-tabla', dict(renk='#6A5B45', px=1024)), 'kumas': ('sel-dokuma', dict(px=512)), 'kumas2': ('sel-dokuma', dict(px=512, iki_yuz=True)), 'dokum': ('demir', dict(renk='#33302D', px=512)),
       'boru': ('demir', dict(renk='#3A3733', px=512)), 'tahta': ('ahsap', dict(renk='#7A6248', px=512)), 'cam': ('mermer-beyaz', dict(renk='#FFFFFF', rough=.18, px=256)), 'teneke': ('demir', dict(renk='#A8A49A', leke='#8A8478', rough=.4, px=256)),
       'pirinc': ('tunc', dict(renk='#B08A48', leke='#7E6232', px=256)), 'kagit': ('sel-dokuma', dict(renk='#F6E7C6', px=256, iki_yuz=True, rough=.8)), 'mum': ('mermer-beyaz', dict(renk='#F4EAD2', px=256)), 'kor': ('demir', dict(renk='#FF8A3A', px=256)), 'su': ('mermer', dict(renk='#8C98A0', rough=.12, px=256))}
def bas(f):
    def g(m): m.over = MLZ; return f(m)
    return g
el = lambda n, k=0.: [(-(HW - k) * cos(pi * i / n), S + (V - k) * sin(pi * i / n)) for i in range(n + 1)]
# ---------------------------------------------------------------- koridor gözü
def pencere_kanat(m, x, w, z0, h):
    """Derin nişin dış ucundaki ahşap çerçeve: iki kanat (3 göz) + yarım daire üst ışıklık. x düzleminde, Y boyunca."""
    r = w / 2; zk = z0 + h - r; t = .035; b = lambda y0, y1, a, c, k=t: m.box(x - k, y0, a, x + k, y1, c, 'dogr', alt=True)
    b(-r, -r + .07, z0, zk); b(r - .07, r, z0, zk); b(-r, r, z0, z0 + .08); b(-r, r, zk - .05, zk + .05, .05); b(-.045, .045, z0, zk, .045)
    for q in (1, 2):
        z = z0 + (zk - z0) * q / 3; b(-r, r, z - .014, z + .014, .02)
    for y in (-r / 2 - .01, r / 2 + .01): b(y - .013, y + .013, z0, zk, .02)
    n = m.seg(14, 6); P = [(r * cos(pi * i / n), r * sin(pi * i / n)) for i in range(n + 1)]
    for (a, c), (d, e) in zip(P, P[1:]):
        k = 1 - .07 / r
        for s in (1, -1): q = [(x + t * s, a, zk + c), (x + t * s, d, zk + e), (x + t * s, d * k, zk + e * k), (x + t * s, a * k, zk + c * k)]; m.poly(q if s > 0 else q[::-1], 'dogr')
        m.poly([(x - t, a * k, zk + c * k), (x - t, d * k, zk + e * k), (x + t, d * k, zk + e * k), (x + t, a * k, zk + c * k)], 'dogr')
    if m.lod == 0:
        for a in (45, 90, 135): c, s = cos(radians(a)), sin(radians(a)); m.boru([(x, c * .05, zk + s * .05), (x, c * (r - .04), zk + s * (r - .04))], .014, 'dogr', 4)
def koridor(dogu='duvar', bati='pencere'):
    def f(m):
        a = A / 2; n = 20 if m.lod == 0 else 12 if m.lod == 1 else 8
        m.poly([(-HW, -a, 0), (HW, -a, 0), (HW, a, 0), (-HW, a, 0)], 'doseme')
        P = el(n)
        for (x0, z0), (x1, z1) in zip(P, P[1:]): m.poly([(x0, -a, z0), (x0, a, z0), (x1, a, z1), (x1, -a, z1)], 'tonoz')  # yüzü içeri (aşağı) bakar
        w, h, zs = 1.5, 2.2, .92
        m.duvar((-HW, -a), (-HW, a), 0, S, 'badana', [Op(a, zs, w, h, 'kemer', derin=KAL, dolgu=None, ic='badana', denizlik=('tas', .06, .07))] if bati == 'pencere' else [], kalin=KAL)
        if bati == 'pencere': pencere_kanat(m, -HW - KAL + .12, w, zs, h)
        if dogu == 'acik': o = [Op(a, 0, 1.5, 2.6, 'kemer', derin=KAL, dolgu=None, ic='badana')]
        elif dogu == 'kapi': o = [Op(a, 0, 1.42, 2.35, 'dik', derin=.32, dolgu='kapi', ic='badana', cerceve=('dogr', .11, .035))]
        elif dogu == 'nis': o = [Op(a, .95, 1.5, 1.7, 'kemer', derin=.3, dolgu='badana', ic='badana')]
        else: o = []
        m.duvar((HW, a), (HW, -a), 0, S, 'badana', o, kalin=KAL)
        # boyalı etek: 0,9 m'ye kadar koyu kuşak (yalnız açıklık dışında)
        kap = {'acik': .75, 'kapi': .85}.get(dogu)
        for sg, ayir in ((-1, None), (1, kap)):
            for y0, y1 in (((-a, a),) if not ayir else ((-a, -ayir), (ayir, a))):
                x = sg * (HW - .012); q = [(x, y0, 0), (x, y1, 0), (x, y1, .9), (x, y0, .9)]; m.poly(q if sg < 0 else q[::-1], 'kusak'); t = [(sg * HW, y0, .9), (x, y0, .9), (x, y1, .9), (sg * HW, y1, .9)]; m.poly(t if sg < 0 else t[::-1], 'kusak')
        # enine kemer: −Y ucunda, taş ayak + kemer
        b, c = .25, .18; k = el(n, c)
        for sg in (-1, 1):
            m.box(min(sg * HW, sg * (HW - c)), -a - b, 0, max(sg * HW, sg * (HW - c)), -a + b, S - .16, 'tas', ust=False)
            m.box(min(sg * HW, sg * (HW - c - .05)), -a - b - .05, S - .16, max(sg * HW, sg * (HW - c - .05)), -a + b + .05, S - .02, 'tas', alt=True); m.box(min(sg * HW, sg * (HW - c)), -a - b, S - .02, max(sg * HW, sg * (HW - c)), -a + b, S, 'tas', ust=False)
            m.box(min(sg * HW, sg * (HW - c - .04)), -a - b - .04, 0, max(sg * HW, sg * (HW - c - .04)), -a + b + .04, .22, 'tas')
        s = 0.
        for i in range(n):
            (x0, z0), (x1, z1) = k[i], k[i + 1]; (X0, Z0), (X1, Z1) = P[i], P[i + 1]; l = math.hypot(x1 - x0, z1 - z0)
            m.poly([(x0, -a - b, z0), (x0, -a + b, z0), (x1, -a + b, z1), (x1, -a - b, z1)][::-1], 'tas', [(0, s), (2 * b, s), (2 * b, s + l), (0, s + l)][::-1])
            for y, t in ((-a - b, 1), (-a + b, -1)): q = [(x0, y, z0), (x1, y, z1), (X1, y, Z1), (X0, y, Z0)]; uv = [(0, s), (0, s + l), (c, s + l), (c, s)]; m.poly(q if t > 0 else q[::-1], 'tas', uv if t > 0 else uv[::-1])
            s += l
    return bas(f)
def uc(acik=False):
    """Koridorun ucu: XZ kesitinde duvar; −Y'ye bakar (y = 0 düzlemi). acik: ortası geçit, arkada koyu dönüş."""
    def f(m):
        n = 20 if m.lod == 0 else 10; P = [(-HW, 0)] + [(HW, 0)] + [(x, z) for x, z in el(n)[::-1]]
        o = Op(0, 0, 2.3, 3.3, 'kemer', derin=.8, dolgu=None if acik else 'kapi', ic='badana', kemer=('tas', .28, .05)); m.panel(lambda u, v, d: (u, d, v), P, [o], 'badana', kalin=.8)
        for x0, x1 in ((-HW, -1.45), (1.45, HW)): m.poly([(x0, -.012, 0), (x1, -.012, 0), (x1, -.012, .9), (x0, -.012, .9)], 'kusak')
        if acik:                                           # koridorun dönüşü: enine koridor parçası
            y0, y1 = .8, 5.6; m.poly([(-7, y0, 0), (7, y0, 0), (7, y1, 0), (-7, y1, 0)], 'doseme'); m.duvar((-7, y1), (7, y1), 0, 4.4, 'badana', [Op(4.6, .92, 1.5, 2.2, 'kemer', derin=.5, dolgu='badana', ic='badana'), Op(9.4, 0, 1.42, 2.35, 'dik', derin=.3, dolgu='kapi', ic='badana', cerceve=('dogr', .11, .035))], kalin=.5)
            m.poly([(-7, y0, 4.4), (-7, y1, 4.4), (7, y1, 4.4), (7, y0, 4.4)][::1], 'tonoz'); m.panel(lambda u, v, d: (-u, y0 + d * 0, v), [(-7, 0), (7, 0), (7, 4.4), (-7, 4.4)], [Op(0, 0, 2.3, 3.3, 'kemer', derin=.01, dolgu=None)], 'badana')
            m.duvar((-7, y0), (-7, y1), 0, 4.4, 'badana'); m.duvar((7, y1), (7, y0), 0, 4.4, 'badana')
    return bas(f)
KX, KY, KH = 6.4, 8.0, 4.0                                  # koğuş: iç ölçü
def kogus(m):
    """Açık kapının ardındaki koğuş: x = 0 koridor duvarının arka yüzü, Y −4…4, X 0…6,4; düz ahşap kirişli tavan, doğuda iki pencere."""
    a = KY / 2; m.poly([(0, -a, 0), (KX, -a, 0), (KX, a, 0), (0, a, 0)], 'tahta'); m.poly([(0, -a, KH), (0, a, KH), (KX, a, KH), (KX, -a, KH)], 'tonoz')
    m.duvar((0, -a), (0, a), 0, KH, 'badana', [Op(a, 0, 1.5, 2.6, 'kemer', derin=.01, dolgu=None)]); m.duvar((0, a), (KX, a), 0, KH, 'badana'); m.duvar((KX, -a), (0, -a), 0, KH, 'badana')
    m.duvar((KX, a), (KX, -a), 0, KH, 'badana', [Op(u, .92, 1.4, 2.1, 'kemer', derin=.6, dolgu=None, ic='badana', denizlik=('tas', .06, .07)) for u in (2., 6.)], kalin=.6)
    for y in (-2., 2.):
        with m.at(KX + .48, y, 0, 180): pencere_kanat(m, 0, 1.4, .92, 2.1)
    if m.lod < 2:
        for i in range(8): y = -a + .5 + i * 1.; m.box(0, y - .07, KH - .2, KX, y + .07, KH, 'dogr', alt=True, ust=False)
# ---------------------------------------------------------------- döşek ve örtü
KUM = dict(cuval=rgb('#A08F6C'), yun=rgb('#6E665B'), yun2=rgb('#5B6470'), carsaf=rgb('#C9C0AC'), kirmizi=rgb('#8E2A22'), gri=rgb('#4C4B4C'), saman=rgb('#B79B58'), lacivert=rgb('#232B3E'))
def dosek(m, t=1, en=.80, boy=1.96, y=.21):
    """Saman dolu çuval döşek: kabarık, köşeleri sıkışık; dikişinden saman çıkar."""
    r = np.random.default_rng(t); nx, ny = (8, 16) if m.lod == 0 else (4, 7) if m.lod == 1 else (2, 3); c = KUM['cuval']; B = r.random((5, 9))
    def h(u, v): k = (1 - abs(2 * u - 1) ** 5) * (1 - abs(2 * v - 1) ** 9); i, j = min(3, int(u * 4)), min(7, int(v * 8)); return y - .085 + .085 * k ** .5 + .022 * (B[i, j] - .5) * k + .010 * sin(u * 19 + t) * sin(v * 31) * k
    G = [[((i / nx - .5) * en * (1 + .02 * sin(j * 1.7 + t)), (j / ny - .5) * boy, h(i / nx, j / ny)) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx): m.poly([G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]], 'kumas', ton=c)
    cv = [G[0][i] for i in range(nx + 1)] + [G[j][nx] for j in range(1, ny + 1)] + [G[ny][i] for i in range(nx - 1, -1, -1)] + [G[j][0] for j in range(ny - 1, 0, -1)]
    def ic(p, k, z): return (p[0] * k, p[1] * (1 - (1 - k) * .4), z)
    for a, b in zip(cv, cv[1:] + cv[:1]):
        o0, o1 = ic(a, 1.04, .075), ic(b, 1.04, .075); t0, t1 = ic(a, .98, 0), ic(b, .98, 0); m.poly([o0, o1, b, a], 'kumas', ton=kat(c, .8)); m.poly([t0, t1, o1, o0], 'kumas', ton=kat(c, .42))
    if m.lod == 0:                                          # taşan saman
        for _ in range(46):
            k = r.integers(0, len(cv)); p = np.array(cv[k]); x, yy = p[0] * 1.03, p[1] * 1.012; d = r.normal(size=2) * .07 + np.array([x, yy * .5]) * .07; z = .02 + r.random() * .1; w = .004
            q = (x + d[0], yy + d[1], max(.006, z - .03 + r.random() * .05)); m.poly([(x - w, yy, z), (x + w, yy, z), (q[0] + w, q[1], q[2]), (q[0] - w, q[1], q[2])], 'kumas2', ton=kat(KUM['saman'], .6 + r.random() * .5))
def parca(m, d, c, t=1.):
    for f, u in zip(d['f'], d['u']): m.kart([d['v'][i] for i in f], 'kumas2', [(a, b) for a, b in u], tonlar=[kat(c, max(.12, d['ao'][i] * t)) for i in f])
def yassi(m, cx, cy, z, w, d, h, c, r=.03, don=0, eg=0.):
    """Katlanmış kumaş/yastık: kenarı yuvarlak yassı kutu."""
    def halka(k, zz): n = 5 if m.lod == 0 else 3; q = r * 2 * k; P = [];
    with m.at(cx, cy, z, don):
        L = []
        for k, zz in ((.93, 0), (1., h * .3), (1., h * .7), (.9, h * .94), (.7, h)):
            a, b = w / 2 * k, d / 2 * (1 - (1 - k) * .8); e = min(a, b) * .3; L.append([(x, y, zz + eg * y) for x, y in ((-a + e, -b), (a - e, -b), (a, -b + e), (a, b - e), (a - e, b), (-a + e, b), (-a, b - e), (-a, -b + e))])
        for i, (p, q) in enumerate(zip(L, L[1:])):
            for j in range(8): m.poly([p[j], p[(j + 1) % 8], q[(j + 1) % 8], q[j]], 'kumas', ton=kat(c, (.5, .85, 1, 1)[i]))
        m.fill([*L[-1]], 'kumas') if False else [m.poly([L[-1][0], L[-1][i], L[-1][i + 1]], 'kumas', ton=c) for i in range(1, 7)]
def yatak(ad, ren='yun', yas='gri', t=1):
    def f(m):
        dosek(m, t); p = K / f'ortu-{ad}.json'
        if p.exists():
            J = json.loads(p.read_text()); d = J[str(m.lod)]; parca(m, d['ortu'], KUM[ren]); parca(m, d['kiv'], KUM['carsaf']); d.get('takke') and parca(m, d['takke'], KUM['kirmizi']); q = J['sirt']; b = J['bas'] or [0, .8, .4]
        else: q, b = 10, [0, .8, .4]
        if q > 30:                                          # yarı oturur: arkasında dürülmüş döşek + çanta
            for i, (y, z, w, h) in enumerate(((.62, .19, .74, .22), (.80, .19, .72, .42), (.95, .18, .7, .60))): yassi(m, 0, y, z, w, .30, h, KUM['cuval'] if i != 1 else KUM[yas], eg=.12)
        else: yassi(m, 0, .80, .18, .62, .36, max(.10, b[2] - .11 - .18), KUM[yas], eg=-.05); yassi(m, .02, .79, max(.27, b[2] - .115), .5, .3, .035, KUM['carsaf'], don=4)
    return bas(f)
def yatak_bos(m):
    dosek(m, 9); yassi(m, 0, .78, .19, .56, .34, .12, KUM['carsaf']); yassi(m, .02, -.55, .19, .62, .5, .10, KUM['yun'], don=6); yassi(m, .03, -.56, .29, .56, .46, .05, KUM['yun2'], don=2)
# ---------------------------------------------------------------- eşya
def soba(m):
    """Dökme demir kutu soba (Simpson'ın baskısındaki gibi) ve uzun borusu: 2,75 m'de dirsek, −X yönünde pencereye."""
    m.pahli(0, 0, .24, .44, .78, .46, 'dokum', .03, alt=True); m.box(-.27, -.44, .70, .27, .44, .735, 'dokum', alt=True); m.box(-.25, -.42, .2, .25, .42, .24, 'dokum', alt=True)
    for x in (-.17, .17):
        for y in (-.32, .32): m.boru([(x * 1.25, y * 1.1, 0), (x * 1.1, y * 1.05, .1), (x, y, .22)], [.03, .018, .026], 'dokum', 6)
    m.box(-.13, -.41, .32, .13, -.385, .60, 'dokum'); m.box(-.09, -.416, .36, .09, -.408, .42, 'kor'); m.boru([(.1, -.43, .48), (.1, -.47, .48), (.1, -.47, .55)], .008, 'dokum', 5)
    m.torna([(.085, .73), (.085, .78), (.062, .80), (.062, 2.62)], 12, 'boru', sade=.004)
    with m.at(0, .0, 0): m.boru([(0, 0, 2.60), (0, 0, 2.70), (-.04, 0, 2.76), (-.12, 0, 2.80), (-2.6, 0, 2.86), (-5.2, 0, 2.92)], .062, 'boru', 12)
    for z in (1.35, 1.98, 2.58): m.torna([(.062, z - .02), (.07, z - .02), (.07, z + .02), (.062, z + .02)], 12, 'boru', sade=.004)
    for x in (-1.2, -2.6, -4.0): z = 2.80 + .06 * (-x / 2.6) + .03; m.boru([(x, 0, z + .03), (x, 0, S + V * math.sqrt(max(0, 1 - ((x + 2.05) / HW) ** 2)))], .004, 'boru', 3); m.torna([(.062, 0), (.07, 0), (.07, .001)], 6, 'boru') if False else None
    m.box(-.45, -.95, .0, .45, .5, .012, 'teneke')
def fanus(m):
    """Katlanır Türk feneri: pirinç taban ve kapak, mumlu kâğıt körük. Köken: elde tutulan halka (0,0,0); gövde aşağı sarkar."""
    r, h, zt = .078, .25, -.40; n = 13 if m.lod == 0 else 5; P = []
    for i in range(n * 2 + 1): z = zt + h * i / (n * 2); P.append((r * (1 if i % 2 else .87) * (1 + .06 * sin(pi * i / (n * 2))), z))
    m.torna(P, 18, 'kagit', sade=.002); m.torna([(0, zt - .035), (.082, zt - .035), (.088, zt - .02), (.088, zt + .006), (.07, zt + .012)], 18, 'pirinc', sade=.002); m.torna([(.07, zt + h - .01), (.088, zt + h), (.088, zt + h + .015), (.06, zt + h + .04), (.034, zt + h + .05), (.034, zt + h + .065), (0, zt + h + .065)], 18, 'pirinc', sade=.002)
    for s in (-1, 1): m.boru([(s * .07, 0, zt + h + .01), (s * .066, 0, zt + h + .07), (s * .035, 0, -.03), (0, 0, 0)], .0035, 'pirinc', 5)
def fener_asma(m):
    """Kemerden zincirle asılı dört köşe camlı fener (Benwell). Köken: asma noktası; gövde 1,2 m aşağıda."""
    m.boru([(0, 0, 0), (0, 0, -1.02)], .007, 'boru', 4); z = -1.52; m.torna([(0, z + .5), (.02, z + .5), (.035, z + .44), (.17, z + .36), (.18, z + .34)], 4, 'dokum', a0=45, a1=405, sade=.002)
    for x in (-1, 1):
        for y in (-1, 1): m.boru([(x * .12, y * .12, z + .35), (x * .095, y * .095, z)], .008, 'dokum', 4)
    m.box(-.105, -.105, z - .02, .105, .105, z, 'dokum', alt=True)
    for i in range(4):
        with m.at(0, 0, 0, 90 * i): m.poly([(-.092, -.094, z + .003), (.092, -.094, z + .003), (.116, -.118, z + .345), (-.116, -.118, z + .345)], 'kagit')
def mum_sise(m):
    """Bira şişesine dikilmiş mum: şamdan yoktu."""
    c = rgb('#2E3A1E'); m.torna([(0, 0), (.036, .0), (.038, .01), (.038, .15), (.03, .18), (.014, .215), (.013, .27), (.016, .272), (.016, .285), (.011, .287)], 12, 'cam', ton=c, sade=.002); m.torna([(.011, .28), (.012, .30), (.0105, .372), (.006, .378), (0, .376)], 8, 'mum', sade=.002); m.boru([(0, 0, .376), (.002, 0, .392)], .0018, 'dokum', 3)
def legen(m):
    """Çamaşır leğeni: çemberli tahta tekne, su, içinde ve kenarında sargı bezi."""
    m.torna([(.0, .02), (.30, .02), (.36, .34), (.335, .34), (.29, .10), (0, .10)], 22, 'tahta', sade=.005)
    for z, r in ((.08, .314), (.26, .348)): m.torna([(r, z - .015), (r + .008, z - .012), (r + .008, z + .012), (r, z + .015)], 22, 'dokum', sade=.002)
    m.torna([(.318, .235), (0, .236)], 18, 'su', sade=.002); r = np.random.default_rng(3)
    for i in range(5): a = i * 1.3; yassi(m, .15 * cos(a), .15 * sin(a), .21, .2, .14, .06, KUM['carsaf'], don=i * 50)
    n = 7
    for (a, w) in ((20, .16), (200, .2)):
        with m.at(0, 0, 0, a):
            L = [(.24, .23), (.325, .345), (.352, .352), (.375, .32), (.372, .18), (.38, .06)]
            for (x0, z0), (x1, z1) in zip(L, L[1:]): m.poly([(x0, -w / 2, z0), (x1, -w / 2 * 1.05, z1), (x1, w / 2 * 1.05, z1), (x0, w / 2, z0)][::-1], 'kumas2', ton=KUM['carsaf'])
def camasir_ip(m):
    """Ayaktan ayağa gerilmiş ipte kuruyan sargılar ve çarşaflar (Y boyunca, 3,4 m; köken ipin ortası, z = 0)."""
    L = 3.4; ip = lambda y: -.16 * (1 - (2 * y / L) ** 2); m.boru([(0, -L / 2 + L * i / 10, ip(-L / 2 + L * i / 10)) for i in range(11)], .005, 'kumas', 4); r = np.random.default_rng(5); y = -1.5
    for w, h in ((.16, .9), (.14, 1.15), (.62, .8), (.15, 1.0), (.5, .62), (.13, 1.2), (.17, .95)):
        nx, nz = (max(2, int(w / .07)), 6) if m.lod == 0 else (max(1, int(w / .2)), 2); f = r.random() * 6; k = .015 + .02 * min(1, w)
        for s, hh in ((1, h), (-1, h * .55)):
            G = [[(s * .008 + k * (j / nz) * sin(i * 1.9 + f) + s * .012 * (j / nz), y + w * i / nx * (1 - .06 * (j / nz)), ip(y + w * i / nx) - hh * j / nz - .012 * sin(i * 1.3 + f) * (j / nz)) for i in range(nx + 1)] for j in range(nz + 1)]
            for j in range(nz):
                for i in range(nx): m.poly([G[j][i], G[j + 1][i], G[j + 1][i + 1], G[j][i + 1]], 'kumas2', ton=kat(KUM['carsaf'], .95 - .12 * (j / nz)))
        y += w + .07 + .05 * r.random()
def raf(m):
    """Niş rafı: ilaç şişeleri, teneke maşrapa, sargı ruloları (X boyunca 1,3 m; duvar +Y'de)."""
    m.box(-.68, -.13, 0, .68, .13, .03, 'tahta', alt=True); r = np.random.default_rng(8); x = -.6
    while x < .58:
        t = r.integers(0, 5); y = r.normal() * .03
        with m.at(x, y, .03):
            if t < 3: q = .028 + .016 * r.random(); h = .13 + .1 * r.random(); c = [rgb('#3B4A2A'), rgb('#5A3A1E'), rgb('#8FA09A'), rgb('#A8A89C')][r.integers(0, 4)]; m.torna([(0, 0), (q, 0), (q, h * .62), (q * .4, h * .78), (q * .4, h * .96), (q * .55, h)], 10, 'cam', ton=c, sade=.002)
            elif t == 3: m.torna([(0, 0), (.04, 0), (.042, .09), (.038, .09), (.036, .01), (0, .01)], 12, 'teneke', sade=.002)
            else: q = .035; m.torna([(0, 0), (q, 0), (q, .09), (q * .3, .092), (0, .088)], 10, 'kumas', ton=KUM['carsaf'], sade=.002)
        x += .1 + .05 * r.random()
def asker_askisi(m):
    """Duvar askısı: kırmızı ceket, gri kaput, boyundan asılı matara (X boyunca 1,5 m; duvar +Y'de, köken askı tahtası)."""
    m.box(-.75, -.03, -.05, .75, 0, .05, 'tahta', alt=True)
    for i, (x, c, h, w) in enumerate(((-.42, KUM['kirmizi'], .82, .44), (.18, KUM['gri'], 1.22, .5), (.6, KUM['carsaf'], .5, .2))):
        m.boru([(x, -.03, 0), (x, -.09, .02)], .012, 'tahta', 5); n = 8 if m.lod == 0 else 4; L = []
        for k, (t, ge, de) in enumerate(((0, .10, .05), (.06, .22, .08), (.13, .46, .11), (.3, .94, .15), (.6, .98, .16), (.85, 1.02, .15), (1, 1.06, .13))): L.append([(x + w / 2 * ge * cos(pi * (1 + q / n)), -.012 - de * abs(sin(pi * q / n)) ** .7 - .018 * sin(q * 2.4 + i + k * .3) * min(1, t * 2), -h * t + .03) for q in range(n + 1)])
        for k, (p, q) in enumerate(zip(L, L[1:])):
            for j in range(n): m.poly([q[j], q[j + 1], p[j + 1], p[j]], 'kumas2', ton=kat(c, .75 + .25 * abs(sin(j * 1.2 + i))))
        if i == 0 and m.lod == 0:
            for s in (-1, 1): m.boru([(x + s * .15, -.10, -.10), (x + s * .23, -.10, -.35), (x + s * .21, -.11, -.62)], [.055, .06, .045], 'kumas', 7); m.torna([(.046, -.64), (.05, -.62), (.05, -.57)], 7, 'kumas') if False else None
            for z in (.14, .24, .34, .44, .54): m.torna([(0, 0)], 3, 'pirinc') if False else m.box(x - .008, -.186, -z - .008, x + .008, -.17, -z + .008, 'pirinc')
def cuval_masa(m):
    """Hekim masası üstü: açık defter, hokka, tüy kalem, sargı ve pirinç kap (köken masa üstü ortası)."""
    for s in (-1, 1): m.poly([(0, -.14, .012), (s * .2, -.14, .02), (s * .2, .14, .02), (0, .14, .012)][::s], 'kumas', ton=rgb('#D8CDB0'))
    m.box(-.205, -.145, 0, .205, .145, .008, 'kumas'); m.torna([(0, 0), (.03, 0), (.03, .035), (.012, .04), (.012, .05), (0, .05)], 10, 'cam', ton=rgb('#22262E'), sade=.002) if False else None
    with m.at(.32, .05): m.torna([(0, 0), (.03, 0), (.03, .035), (.013, .04), (.013, .05), (0, .05)], 10, 'cam', ton=rgb('#22262E'), sade=.002); m.boru([(0, 0, .04), (.05, .02, .22)], [.002, .007], 'kumas', 4)
    with m.at(-.36, .04): m.torna([(0, 0), (.08, 0), (.12, .05), (.115, .05), (.075, .008), (0, .008)], 16, 'pirinc', sade=.002)
    for i in range(3):
        with m.at(-.3 + i * .075, -.2, 0): m.torna([(0, 0), (.032, 0), (.032, .08), (0, .08)], 10, 'kumas', ton=KUM['carsaf'], sade=.002)
def kasket(m):
    """Subay kasketi: lacivert çuha, sırma şerit, siyah siperlik. Köken: başın tepesi hizası; −Y ön."""
    c = kat(KUM['lacivert'], .8); m.torna([(.102, -.10), (.104, -.055)], 16, 'kumas', ton=rgb('#B8923E'), sade=.001); m.torna([(.104, -.055), (.112, .0), (.108, .035), (.07, .052), (0, .055)], 16, 'kumas', ton=c, sade=.001)
    n = 8; P = [(.102 * cos(pi * (1 + i / n)), .102 * sin(pi * (1 + i / n))) for i in range(n + 1)]
    for (a, b), (d, e) in zip(P, P[1:]): k = lambda x, y: (x * 1.08, y * 1.0 - .055 * abs(y) / .102, -.128); m.poly([k(a, b), k(d, e), (d, e, -.095), (a, b, -.095)], 'kumas2', ton=rgb('#14120F'))
def sedye(m):
    """El sedyesi: iki sırık, çuval bezi, üstünde battaniyeli yaralı ('hasta-e' gövdesi ayrı model). Köken: döşeğin yatak modelindeki sıfırı (bez üstü z = 0,23)."""
    for s in (-1, 1): m.boru([(s * .34, -1.28, .19), (s * .335, 0, .185), (s * .34, 1.28, .19)], .022, 'tahta', 7, uc=True)
    n, k = (6, 12) if m.lod == 0 else (3, 4); c = KUM['cuval']; f = lambda i, j: ((i / n - .5) * .68, (j / k - .5) * 1.95, .20 - .035 * (1 - (2 * i / n - 1) ** 2) + .004 * sin(j * 2.1 + i))
    for i in range(n):
        for j in range(k): m.poly([f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)], 'kumas2', ton=kat(c, .8))
def sedye_ortu(m):
    """Sedyedeki yaralının battaniyesi, takkesi ve başının altındaki kaput (gövde: 'hasta-e')."""
    p = K / 'ortu-e.json'
    if p.exists():
        d = json.loads(p.read_text())[str(m.lod)]
        for q, b, z0 in (('ortu', .40, .10), ('kiv', .41, .11)): d[q]['v'] = [[max(-b, min(b, x)), y, max(z, z0)] for x, y, z in d[q]['v']]
        parca(m, d['ortu'], KUM['yun']); parca(m, d['kiv'], KUM['carsaf']); d.get('takke') and parca(m, d['takke'], KUM['kirmizi'])
    yassi(m, 0, .80, .17, .5, .3, .09, KUM['gri'])
G = lambda *k: {f'g{i}': q for i, q in enumerate(k)}
kg = {'ic': ((.3, -1.9, 1.65), (-1.2, 6, 1.9), 60), 'bati': ((2.2, -1.2, 1.7), (-2.8, .3, 1.8), 62), 'dogu': ((-2.3, -1.2, 1.7), (2.8, .4, 1.5), 62)}; yg = {'a': ((1.6, -1.6, 1.5), (0, 0, .25), 42)}
MODEL = [
    *[dict(id=f'goz-{d}', ad=f'Hastane koridoru gözü ({d})', kur=koridor(d), butce=(3000, 1500, 900), gorus=kg) for d in ('duvar', 'kapi', 'nis', 'acik')],
    dict(id='uc', ad='Koridor ucu, kapalı', kur=uc(), butce=(900, 600, 500), gorus={'a': ((0, -6, 1.7), (0, 0, 2.3), 60)}), dict(id='uc-acik', ad='Koridor ucu, geçitli', kur=uc(True), butce=(1200, 800, 600), gorus={'a': ((0, -6, 1.7), (0, 0, 2.3), 60)}),
    dict(id='kogus', ad='Yan koğuş', kur=bas(kogus), butce=(2500, 1500, 900), gorus={'a': ((.4, -3.4, 1.7), (6, 2, 1.6), 66)}),
    *[dict(id=f'yatak-{k}{s}', ad='Saman döşek, battaniye', kur=yatak(k, r, y, ord(k) + len(s)), butce=(3600, 1400, 700), gorus=yg, yumusak_aci=65) for k, y in zip('abcdef', ('gri', 'kirmizi', 'gri', 'kirmizi', 'cuval', 'gri')) for s, r in (('', 'yun'), ('2', 'yun2'))],
    dict(id='yatak-bos', ad='Boş saman döşek', kur=bas(yatak_bos), butce=(1200, 700, 500), gorus=yg, yumusak_aci=65),
    dict(id='soba', ad='Kutu soba ve borusu', kur=bas(soba), butce=(1600, 1200, 900), gorus={'a': ((2.2, -3.2, 1.8), (-1.2, 0, 1.6), 58)}), dict(id='fanus', ad='Kâğıt fanus (katlanır Türk feneri)', kur=bas(fanus), butce=(2400, 1200, 900), gorus={'a': ((.5, -.7, 0), (0, 0, -.2), 40)}, yumusak_aci=30),
    dict(id='fener-asma', ad='Asma fener', kur=bas(fener_asma), butce=(500, 400, 300), gorus={'a': ((.9, -1.2, -.9), (0, 0, -1.1), 45)}), dict(id='mum-sise', ad='Şişede mum', kur=bas(mum_sise), butce=(500, 300, 250), gorus={'a': ((.3, -.45, .35), (0, 0, .18), 45)}),
    dict(id='sedye', ad='El sedyesi', kur=bas(sedye), butce=(3200, 1200, 600), gorus=yg, yumusak_aci=65),
    dict(id='sedye-ortu', ad='Sedyedeki yaralının örtüsü', kur=bas(sedye_ortu), butce=(3200, 1200, 600), gorus=yg, yumusak_aci=65),
    dict(id='legen', ad='Çamaşır leğeni', kur=bas(legen), butce=(1200, 700, 500), gorus={'a': ((.8, -1, .95), (0, 0, .15), 45)}), dict(id='camasir-ip', ad='İpte sargı ve çarşaf', kur=bas(camasir_ip), butce=(1600, 700, 500), gorus={'a': ((2.8, -1.6, .2), (0, 0, -.5), 50)}, yumusak_aci=65),
    dict(id='raf', ad='İlaç rafı', kur=bas(raf), butce=(1800, 900, 700), gorus={'a': ((.3, -1.2, .5), (0, 0, .1), 50)}), dict(id='asker-askisi', ad='Asker askısı', kur=bas(asker_askisi), butce=(900, 500, 400), gorus={'a': ((.6, -1.9, .1), (0, 0, -.5), 50)}, yumusak_aci=65),
    dict(id='masa-ustu', ad='Hekim masası eşyası', kur=bas(cuval_masa), butce=(700, 500, 400), gorus={'a': ((.3, -.8, .6), (0, 0, 0), 50)}), dict(id='kasket', ad='Subay kasketi', kur=bas(kasket), butce=(300, 250, 200), gorus={'a': ((.35, -.45, .15), (0, 0, -.03), 40)}),
]
def isikli(f, tablo):
    """Kitin malzemesinde ışıma yok: GLB'nin JSON'una emissiveFactor yazılır (glb.mjs `isik` olarak okur)."""
    b = f.read_bytes(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); de = 0
    for m in j['materials']:
        for ad, (renk, guc) in tablo.items():
            if m['name'].split('.')[0] == ad: m['emissiveFactor'] = renk; m['extensions'] = {'KHR_materials_emissive_strength': {'emissiveStrength': guc}}; de = 1
    if not de: return
    j['extensionsUsed'] = sorted({*j.get('extensionsUsed', []), 'KHR_materials_emissive_strength'}); y = json.dumps(j, separators=(',', ':')).encode(); y += b' ' * (-len(y) % 4); g = b[20 + n:]; f.write_bytes(struct.pack('<III', 0x46546C67, 2, 20 + len(y) + len(g)) + struct.pack('<II', len(y), 0x4E4F534A) + y + g)
if __name__ == '__main__':
    uret(__file__, MODEL)
    if '--hizli' not in sys.argv:
        for ad in ('fanus', 'fener-asma', 'soba'):
            for l in ('yakin', 'orta', 'uzak'):
                f = K / f'{ad}-{l}.glb'
                if f.exists(): isikli(f, {'kagit': ([1., .56, .20], 2.6 if ad == 'fanus' else 1.6), 'kor': ([1., .30, .06], 5.)})
