"""Rum ateşi sahnesi, 717–718 kuşatması dolayları. Bizans dromonu (~32 × 5,4 m, iki kürek katı, küpeştede kalkan dizisi), burun sifonu ve Arap yük/savaş gemisi.
Ölçü ve düzen: Pryor & Jeffreys, The Age of the ΔΡΟΜΩΝ (2006): ~31 m boy, katastroma güvertesi, kastelloma kalkanları, iki dümen küreği, kıç tentesi, su üstü mahmuz.
Sifonun biçimi bilinmez: Haldon'un denemesi (2002) ve Wolfenbüttel yazmasındaki ocak + kapalı kap + bronz boru düzeni. Gemi biçimleri temsilîdir. Kit: Byzantion ~MÖ 340 tekne kiti (bu klasörde kopyası)."""
import sys; sys.dont_write_bytecode = True
from pathlib import Path; sys.path[:0] = [str(Path(__file__).resolve().parent)]
from _kit_tekne import *; from _kit_tekne import _q
from coklu import uret
from ist3d import v7 as _v7  # v7 dokuları (dokuma tente)
UP = Vector((0, 0, 1))

# ── dokular ──────────────────────────────────────────────────────────────────
def _kalkan(w=2., h=2., **k):
    """Dört boyalı kalkan yüzü (2 × 2 göz): düz halka, ışın, dilimli, kuşaklı. Yazı ve simge yok."""
    n = D.N; yy, xx = np.indices((n, n)) / n; gx, gy = np.floor(xx * 2).astype(int) % 2, np.floor(yy * 2).astype(int) % 2; x, y = (xx * 2 % 1) * 2 - 1, (yy * 2 % 1) * 2 - 1; r = np.hypot(x, y); a = np.arctan2(y, x); k = gx + 2 * gy
    T = [('#7E241C', '#D9C9A0', '#C29440'), ('#2C4058', '#D2C39C', '#8E2A20'), ('#C2A25A', '#7A221B', '#2E2A26'), ('#3E5236', '#D6C7A2', '#7E241C')]; c = np.zeros((n, n, 3)); H = np.zeros((n, n))
    for i, (z, d, o) in enumerate(T):
        q = {0: (np.abs(r - .62) < .07) | (np.abs(r - .34) < .04), 1: (np.abs((a / (2 * np.pi) * 8) % 1 - .5) < .22 * (1 - r) + .03) & (r > .24) & (r < .8), 2: ((a / (2 * np.pi) * 6) % 1 < .5) & (r > .26) & (r < .80), 3: (np.abs(y) < .13) | (np.abs(x) < .13)}[i]
        g = np.where(q[..., None], D.rgb(d), D.rgb(z)); g = np.where(((r > .84) & (r < .97))[..., None], D.rgb(o), g); c = np.where((k == i)[..., None], g, c)
    e = _n1(7, 5, 3, 9); s = _n1(9, 3, 2, 70); c = c * (1 + .16 * (e - .5) + .10 * (s - .5))[..., None]; asin = np.clip((e * .7 + s * .6 - .86) * 9, 0, 1)[..., None]; c = c + (D.rgb('#6E5438') - c) * asin * .75
    m = (r > .97) | (r < .21); c = np.where(m[..., None], D.rgb('#6B5B45') * (1 + .3 * (s - .5))[..., None], c); return np.clip(c, 0, 1), .004 * (r < .21) + .003 * (r > .97)
def _n1(*a): return np.clip(.5 + .17 * D.noise(*a), 0, 1)
D.tanim('kalkan-bz', _kalkan, (2., 2.), rough=.7)
def _boya(w=2.4, h=.9, zemin='#7A2A20', desen='#CDB98C', **k):
    """Baş ve kıç panosu: boyalı tahta, basit eşkenar dörtgen kuşağı."""
    a, H = D.K['borda-t']['fn'](w=2.4, h=.9, renk=zemin, eski='#5A4430', asinma=.3, sira=.3); n = D.N; yy, xx = np.indices((n, n)) / n; f = np.abs((xx * 6) % 1 - .5) * 2; v = np.abs(yy - .5) * 2; q = ((np.abs(f * .55 + v - .52) < .07) | (np.abs(v - .86) < .045)); e = _n1(12, 4, 2, 40); q = q & (e > .36)
    return np.where(q[..., None], D.rgb(desen) * (1 + .3 * (e - .5))[..., None], a), H
D.tanim('boya-pano', _boya, (2.4, .9), rough=.85)
def _izgara(w=1., h=1., **k):
    n = D.N; yy, xx = np.indices((n, n)) / n; a, b = np.abs((xx * 8) % 1 - .5) * 2, np.abs((yy * 8) % 1 - .5) * 2; q = np.maximum(a, b) > .52; s = _n1(5, 3, 2, 50); c = np.where(q[..., None], D.rgb('#6E543A') * (.85 + .3 * s)[..., None], D.rgb('#15110D')); return c, .012 * q
D.tanim('izgara-t', _izgara, (1., 1.))
def _yanik(w=2.4, h=.96, **k):
    """Yanmış borda: kömür karası tahta, timsah derisi çatlağı, yer yer sıcak kahverengi."""
    a, H = D.K['borda-t']['fn'](w=w, h=h, renk='#15110E', eski='#3A2719', asinma=.30, sira=.16); s = _n1(31, 3, 2, 34); q = np.clip((np.abs(s - .5) < .035) * 1., 0, 1); return np.clip(a * (.8 + .5 * s)[..., None] * (1 - .5 * q)[..., None], 0, 1), H + .004 * (1 - q)
D.tanim('yanik-t', _yanik, (2.4, .96), rough=.95)

DR = {'zift': ('borda-t', dict(renk='#2A211A', eski='#5A422C', asinma=.40)), 'ust': ('borda-t', dict(renk='#5E3A26', eski='#8A6442', asinma=.42, sira=.2)), 'kirmizi': ('borda-t', dict(renk='#7C2B20', eski='#5E3A28', asinma=.30, sira=.2)), 'kusak': ('borda-t', dict(renk='#3A2B1E', eski='#6A5038', sira=.24)), 'guverte': ('borda-t', dict(renk='#7E6446', eski='#A08A68', asinma=.42, sira=.19)), 'oturak': ('borda-t', dict(renk='#6E5236', eski='#94785A', sira=.3)),
      'miltos2': ('duz-renk', dict(renk='#9E3B26')), 'pano': ('boya-pano', {}), 'kalkan': ('kalkan-bz', {}), 'kalkan-ic': ('ahsap', dict(renk='#5E4730')), 'izgara': ('izgara-t', {}), 'kurek': ('ahsap', dict(renk='#8A6C48')), 'kurek2': ('duz-renk', dict(renk='#83674A', leke=.2, iki_yuz=True)), 'direk': ('ahsap', dict(renk='#74563A')), 'ip': ('halat10', {}), 'ip2': ('duz-renk', dict(renk='#7E6C4E', iki_yuz=True)),
      'tunc': ('tunc', dict(renk='#80552F', leke='#4E4A36', guc=.28)), 'tunc-koyu': ('tunc', dict(renk='#4A3726', leke='#38423A')), 'demir': ('demir', {}), 'tente': ('v7-tente', {}), 'yelken': ('yelken-t', dict(renk='#CFC2A4', iki_yuz=True)), 'deri': ('siva', dict(renk='#5E4029', leke=.16)), 'kor': ('duz-renk', dict(renk='#E0601C')), 'kil': ('stuko', dict(renk='#8E6A4C', leke=.12)), 'bodos': ('duz-renk', dict(renk='#2C221A', leke=.25))}
def malz(m, **ek): tm(m, **{**DR, **ek})

YAKIN = {'bodos': 'kusak', 'kurek': 'direk', 'kurek2': 'direk', 'ip2': 'ip', 'oturak': 'guverte', 'kalkan-ic': 'guverte', 'ic-ahsap': 'ust', 'demir': 'kusak', 'karanlik': 'zift'}      # az malzeme = az çizim çağrısı
UZAK = {**YAKIN, 'kusak': 'zift', 'bodos': 'zift', 'demir': 'zift', 'kirmizi': 'pano', 'guverte': 'ust', 'oturak': 'ust', 'kalkan-ic': 'ust', 'izgara': 'zift', 'tente': 'yelken', 'tunc': 'ust', 'tunc-koyu': 'ust', 'ip': 'direk', 'ip2': 'direk', 'deri': 'zift', 'kil': 'zift', 'kor': 'pano'}
def indir(m, h):
    for F in m.parts.values(): F[:] = [(Q, h.get(a, a), uv, t) for Q, a, uv, t in F]
def cubuk(m, a, b, r, mat, n=6, uc=True):
    """Düz, uçları kapalı çubuk (her düzeyde)."""
    a, b = Vector(a), Vector(b); t = (b - a).normalized(); u = t.cross(Vector((0, 1, 0)) if abs(t.y) < .9 else Vector((1, 0, 0))).normalized(); v = t.cross(u); n = max(3, n if m.lod == 0 else n // 2); R = r if isinstance(r, (list, tuple)) else (r, r); L = (b - a).length
    H = [[c + (u * cos(TAU * i / n) + v * sin(TAU * i / n)) * q for i in range(n)] for c, q in ((a, R[0]), (b, R[1]))]
    for i in range(n): j = (i + 1) % n; P = [H[0][i], H[0][j], H[1][j], H[1][i]]; _q(m, P, mat, [(.1 * i, 0), (.1 * i + .1, 0), (.1 * i + .1, L), (.1 * i, L)], sum(P, Vector()) / 4 - (a + b) / 2)
    if uc and m.lod == 0:
        for h, d in ((H[0], -t), (H[1], t)): N = (h[1] - h[0]).cross(h[2] - h[0]); m.fill(h if N.dot(d) > 0 else h[::-1], mat)
def eksen(m, a, d, prof, mat, n=12, uc=(1, 1)):
    """a noktasından d yönünde dönel parça; prof: [(boy, yarıçap)...]."""
    a, d = Vector(a), Vector(d).normalized(); u = d.cross(UP); u = (u if u.length > .1 else Vector((1, 0, 0))).normalized(); v = d.cross(u); n = n if m.lod == 0 else 6 if m.lod == 1 else 4; H = [[a + d * s + (u * cos(TAU * i / n) + v * sin(TAU * i / n)) * r for i in range(n)] for s, r in prof]
    for k in range(len(H) - 1):
        ka, kb = prof[k], prof[k + 1]; e = Vector(d) * (ka[1] - kb[1])
        for i in range(n):
            j = (i + 1) % n; P = [H[k][i], H[k][j], H[k + 1][j], H[k + 1][i]]; w = max(ka[1], .05) * TAU / n; c = a + d * (ka[0] + kb[0]) / 2; o = sum(P, Vector()) / 4 - c; o -= d * o.dot(d); o = o.normalized() * max(1e-3, (kb[0] - ka[0])) + d * (ka[1] - kb[1]); _q(m, P, mat, [(w * i, ka[0]), (w * i + w, ka[0]), (w * i + w, kb[0]), (w * i, kb[0])], o)
    for h, s, f in ((H[0], -1, uc[0]), (H[-1], 1, uc[1])):
        if f: N = (h[1] - h[0]).cross(h[2] - h[0]); m.fill(h if N.dot(d) * s > 0 else h[::-1], mat if f == 1 else f)
def kalkan(m, p, r, desen, yan, egim=.10, boy=1.):
    """Küpeşteye asılı yuvarlak/oval kalkan: dışbükey yüz, tunç göbek, ahşap arka."""
    p = Vector(p); n = 14 if m.lod == 0 else 6; o = Vector((yan, 0, egim)).normalized(); e = Vector((0, 1, 0)); f = o.cross(e).normalized(); f = f if f.z > 0 else -f; gx, gy = desen % 2, desen // 2; uv = lambda x, y: ((gx + .5 + x * .5), 2 - (gy + .5 + y * .5)); pt = lambda q, a: p + (e * cos(a) + f * sin(a) * boy) * r * q
    R = ((0, .12), (.55, .085), (1., 0)) if m.lod == 0 else ((0, .1), (1., 0))
    for (q0, h0), (q1, h1) in zip(R, R[1:]):
        for i in range(n): a, b = TAU * i / n, TAU * (i + 1) / n; _q(m, [pt(q0, a) + o * h0, pt(q0, b) + o * h0, pt(q1, b) + o * h1, pt(q1, a) + o * h1], 'kalkan', [uv(q0 * cos(a), q0 * sin(a)), uv(q0 * cos(b), q0 * sin(b)), uv(q1 * cos(b), q1 * sin(b)), uv(q1 * cos(a), q1 * sin(a))], o)
    if m.lod == 0:
        eksen(m, p + o * .10, o, [(0, .11), (.05, .085), (.085, .03)], 'tunc-koyu', 8, (0, 1)); A = [pt(1, TAU * i / n) for i in range(n)]; N = (A[1] - A[0]).cross(A[2] - A[0]); m.fill(A if N.dot(o) < 0 else A[::-1], 'kalkan-ic', [(q.y, q.z) for q in (A if N.dot(o) < 0 else A[::-1])])

# ── dromon ───────────────────────────────────────────────────────────────────
G = Govde([(-15.7, -14.9, .10, 3.00, -.30, 1, -.32), (-14.3, -13.7, .80, 2.72, -.70, .9, -.14), (-11.6, -11.2, 1.78, 2.35, -.95, .60, 0), (-7.6, -7.4, 2.50, 2.0, -1.05, .32, 0), (-2, -2, 2.72, 1.95, -1.1, .2, 0), (4, 4, 2.72, 1.95, -1.1, .2, 0), (9, 8.8, 2.45, 2.02, -1.05, .34, 0), (12.4, 11.5, 1.85, 2.45, -.88, .60, .08), (14.6, 13.0, 1.08, 3.05, -.58, .88, .28), (15.9, 13.7, .13, 3.65, -.25, 1, .55)], dolgun=.46, wk=.09)
ZG, ZB, ZK = 1.45, 2.05, 2.05                       # orta güverte, baş ve kıç güvertesi
YB, YK = -10.2, 10.4                               # baş ve kıç güvertesinin iç kenarları
SIRA = [-8.6 + 1.05 * i for i in range(18)]; SIRA = [y for y in SIRA if abs(y + 1.25) > .6]        # oturaklar; direk dibinde boşluk
def gx(y, z): return G.p(*G.yer(y, z)).x
def dromon(kurekli=False):
    def k(m):
        malz(m); yakin = m.lod == 0
        with m.part('govde'):
            TS = sorted([.5 - .5 * cos(pi * i / 20) for i in range(21)]) if yakin else [0, .07, .25, .5, .75, .93, 1] if m.lod == 1 else [0, .15, .5, .85, 1]
            su = lambda t: G.u_z(t, .28)
            if yakin: kabuk(m, G, ts=TS, us=lambda t: [0, su(t) * .30, su(t) * .62, su(t), su(t) + (1 - su(t)) * .4, 1], mats=lambda k: ('kirmizi', 'ust', 'ust', 'zift', 'zift')[k], ic='ic-ahsap', z_ic=1.2, et=.07, kapak='kusak')
            else: kabuk(m, G, ts=TS, us=lambda t: [0, su(t) * .3, su(t), 1], mats=lambda k: ('kirmizi', 'ust', 'zift')[k], ic=None)
            omurga(m, G, [(-15.88, 3.12), (-15.95, 3.26)] if m.lod < 2 else [], [(16.1, 4.3), (15.9, 5.0), (15.2, 5.5), (14.6, 5.45)] if m.lod < 2 else [], .10, .28, 7, .07)
            if m.lod < 2:
                serit(m, G, .02, .98, lambda t: su(t) * .30 - .015, lambda t: su(t) * .30 + .035, 'kusak', 16, .06, ts=TS); serit(m, G, .015, .985, lambda t: su(t) * .74, lambda t: su(t) * .74 + .07, 'kusak', 16, .07, ts=TS)
            # mahmuz: su üstünde, demir uçlu kiriş (peronion)
            A, B = Vector((0, -15.0, 1.05)), Vector((0, -19.3, 1.55)); w = lambda c, a, b: [c + Vector((x * a, 0, z * b)) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            H = [w(A, .22, .22), w(A.lerp(B, .55), .16, .17), w(A.lerp(B, .86), .10, .11)]
            for a, b in zip(H, H[1:]):
                for i in range(4): j = (i + 1) % 4; P = [a[i], a[j], b[j], b[i]]; _q(m, P, 'kusak', [(0, 0), (.3, 0), (.3, 2), (0, 2)], sum(P, Vector()) / 4 - (sum(a, Vector()) + sum(b, Vector())) / 8)
            eksen(m, A.lerp(B, .84), B - A, [(0, .15), (.35, .13), (.75, .02)], 'demir', 8)
            if m.lod < 2:
                for s in (1, -1): cubuk(m, (s * .9, -13.4, 1.35), (s * .12, -16.9, 1.22), .07, 'kusak', 5)
        with m.part('guverte'):
            n = 12 if yakin else 4
            guverte(m, G, YB, YK, ZG, n, ic=.08); guverte(m, G, -15.2, YB, ZB, 6, ic=.06); guverte(m, G, YK, 14.9, lambda y: ZK + max(0, y - 13) * .12, 6, ic=.06)
            for y, z, s in ((YB, ZB, 1), (YK, ZK, -1)):        # güverte basamağının alnı, bir ara basamak
                x = gx(y, z) - .08; P = [Vector((-x, y, ZG)), Vector((x, y, ZG)), Vector((x, y, z)), Vector((-x, y, z))]; _q(m, P, 'pano', [(-x, 0), (x, 0), (x, .9), (-x, .9)], Vector((0, s, 0))); m.box(-.75, min(y, y + s * .42), ZG, .75, max(y, y + s * .42), ZG + .30, 'oturak'); m.box(-x, y - .05, z - .05, x, y + .05, z + .035, 'kusak')
            if yakin:
                for y in (-6.2, 2.6, 7.0): m.box(-.55, y - .75, ZG - .02, .55, y + .75, ZG + .035, 'kusak', mat_ust='izgara')           # ambar ızgaraları (alttaki kürekçilere hava)
                for x in (-1.02, 1.02): m.box(x - .07, YB + .1, ZG, x + .07, YK - .1, ZG + .07, 'kusak')                          # yürüme yolunun kenar kirişi
        with m.part('oturaklar'):
            for y in SIRA if m.lod < 2 else ():
                x = gx(y, ZG + .4) - .12
                for s in (1, -1):
                    a, b = sorted((s * 1.12, s * x)); m.box(a, y - .15, ZG + .51, b, y + .15, ZG + .57, 'oturak', alt=yakin)
                    if yakin: m.box(s * 1.22 - .05, y - .11, ZG, s * 1.22 + .05, y + .11, ZG + .51, 'kusak', ust=False); m.box(a + .08, y + .22, ZG, b - .02, y + .50, ZG + .14, 'guverte')
        with m.part('kastelloma'):                                    # kürek boşluğu, dikmeler, üst korkuluk, kalkanlar
            Y0, Y1 = -9.6, 9.8; z1 = 2.72; N = 18 if yakin else 6
            f = lambda y: Vector((G.p(G.t_y(y), 0).x - .03, y, G.p(G.t_y(y), 0).z))
            for s in (1, -1):
                Q = [f(Y0 + (Y1 - Y0) * i / N) for i in range(N + 1)]; Q = [Vector((s * q.x, q.y, q.z)) for q in Q]
                for a, b in zip(Q, Q[1:]): kiris(m, (a.x, a.y, z1), (b.x, b.y, z1), .11, .10, 'kusak', False)
                if yakin:
                    for y in SIRA + [-9.6, 9.8]: q = f(y - .55 if y > -9.5 and y < 9.7 else y); m.box(s * q.x - .05, q.y - .05, q.z - .03, s * q.x + .05, q.y + .05, z1 - .04, 'kusak', ust=False)
                    for a, b in zip(Q, Q[1:]): kiris(m, (a.x, a.y, 2.24), (b.x, b.y, 2.24), .05, .07, 'kusak', False)
                if m.lod < 2:
                    nk = 26 if yakin else 13
                    for i in range(nk): y = Y0 + .4 + (Y1 - Y0 - .8) * i / (nk - 1); q = f(y); kalkan(m, (s * (q.x + .10), y, 2.50 + m.rng.uniform(-.015, .015)), .355, (i * 7 + (s > 0) * 3 + i // 3) % 4, s)
        with m.part('bas-siperi'):
            ts = [G.t_y(y) for y in ((-10.3, -11.5, -12.7, -13.8, -14.7, -15.3) if yakin else (-10.3, -12.7, -15.3))]; h = lambda t: 2.98 + max(0, (.18 - t)) * .9; yukselti(m, G, ts, h, 'pano', 'ic-ahsap', .07, 'kusak')
        with m.part('kic'):
            ts = [G.t_y(y) for y in ((10.4, 11.4, 12.4, 13.4, 14.3, 15.0) if yakin else (10.4, 12.4, 15.0))]; h = lambda t: 2.95 + max(0, (t - .82)) * 5.2; yukselti(m, G, ts, h, 'pano', 'ic-ahsap', .07, 'kusak')
            if m.lod < 2:                                             # tente (skene): çember çıtalar üstüne gerili bez
                n = 8 if yakin else 4; X, H0, HT = 1.55, 2.9, 1.55; A = [(X * cos(pi * i / n), H0 + HT * sin(pi * i / n) ** .85) for i in range(n + 1)]
                YY = (11.7, 12.7, 13.7, 14.6)
                for (y0, y1) in zip(YY, YY[1:]):
                    q0, q1 = (1 - max(0, y - 12.2) * .13 for y in (y0, y1))
                    for i in range(n):
                        a, b = A[i], A[i + 1]; P = [Vector((a[0] * q0, y0, a[1])), Vector((a[0] * q1, y1, a[1])), Vector((b[0] * q1, y1, b[1])), Vector((b[0] * q0, y0, b[1]))]; o = Vector(((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2 - H0 + .01)); u = [(y0, i * .45), (y1, i * .45), (y1, i * .45 + .45), (y0, i * .45 + .45)]
                        _q(m, P, 'tente', u, o); _q(m, [p - o.normalized() * .02 for p in P], 'tente', u, -o)
                if yakin:
                    for y in YY: q = 1 - max(0, y - 12.2) * .13; m.boru([(a * q, y, z - .02) for a, z in A], .032, 'direk', 5); [cubuk(m, (s * X * q, y, ZK), (s * X * q, y, H0 + .02), .035, 'direk', 5) for s in (1, -1)]
                    m.box(-.45, 13.55, ZK, .45, 14.1, ZK + .46, 'oturak'); m.box(-.45, 14.1, ZK, .45, 14.2, ZK + 1.1, 'pano')          # kentarkhos'un iskemlesi
        with m.part('dumen'):
            for s in (1, -1):
                y = 11.3; x = gx(y, 2.4) + .24; a, b = Vector((s * (x - .15), y - .75, 4.05)), Vector((s * (x + .42), y + 2.3, -1.0))
                if m.lod == 2: continue
                cubuk(m, a, a.lerp(b, .62), .065, 'kurek', 7); d = (b - a).normalized(); g = d.cross(Vector((s, 0, 0))).normalized(); c0, c1 = a.lerp(b, .56), b; P = [c0 + g * .05, c0.lerp(c1, .35) + g * .30, c1 + g * .34, c1 - g * .20, c0.lerp(c1, .35) - g * .18, c0 - g * .05]; o = Vector((s, 0, 0)) * .03
                for q in (1, -1): Q = [p + o * q for p in P]; N = (Q[1] - Q[0]).cross(Q[2] - Q[0]); m.fill(Q if N.dot(o) * q > 0 else Q[::-1], 'kurek')
                for i in range(6): p, r = P[i], P[(i + 1) % 6]; _q(m, [p - o, r - o, r + o, p + o], 'kurek', [(0, 0), (.4, 0), (.4, .06), (0, .06)], (p + r) / 2 - (P[0] + P[3]) / 2)
                if yakin: cubuk(m, a + d * .12, a + d * .12 + Vector((-s * .75, .05, .02)), .026, 'kurek', 5); m.box(s * (x - .35) - .28, y - .12, 2.86, s * (x - .35) + .32, y + .02, 3.0, 'kusak', alt=True); m.boru([(s * (x - .1), y - .15, 2.8), (s * (x + .12), y - .02, 3.0), (s * (x + .02), y + .16, 3.05), (s * (x - .15), y + .02, 2.85)], .03, 'ip', 5)
        with m.part('direk'):
            y = -1.25; top = Vector((0, y - .35, 12.2)); cubuk(m, (0, y, ZG - .1), top, (.19, .10), 'direk', 9)
            if m.lod < 2:
                m.box(-.34, y - .34, ZG, .34, y + .34, ZG + .28, 'kusak'); eksen(m, top - Vector((0, 0, .25)), (0, 0, 1), [(0, .11), (.05, .17), (.22, .17), (.30, .05)], 'kusak', 8)
                a, b = Vector((.26, y - 5.2, 4.9)), Vector((.26, y + 8.6, 14.6)); c = lambda t: a.lerp(b, t) + Vector((0, 0, .28 * sin(pi * t))); T = [i / 10 for i in range(11)] if yakin else [0, .5, 1]      # indirilmeden sarılmış Latin yelken
                for p, q in zip(T, T[1:]): cubuk(m, c(p), c(q), (.055 + .06 * sin(pi * p), .055 + .06 * sin(pi * q)), 'direk', 6, False)
                n = 22 if yakin else 5; R = []; d = (b - a).normalized(); v = Vector((0, d.z, -d.y))
                for i in range(n + 1): t = .04 + .92 * i / n; r = (.17 if i % 2 else .115) * (.35 + .65 * sin(pi * min(1, max(.06, t))) ** .5); r *= .5 if i in (0, n) else 1; z = c(t) + v * (.09 + r * .8); R.append([z + (Vector((1, 0, 0)) * cos(TAU * (j + .5) / 7) * .92 + v * sin(TAU * (j + .5) / 7) * 1.12) * r for j in range(7)])
                for h0, h1 in zip(R, R[1:]):
                    for j in range(7): k_ = (j + 1) % 7; P = [h0[j], h0[k_], h1[k_], h1[j]]; _q(m, P, 'yelken', [(j * .15, h0[0].y), (j * .15 + .15, h0[0].y), (j * .15 + .15, h1[0].y), (j * .15, h1[0].y)], sum(P, Vector()) / 4 - (sum(h0, Vector()) + sum(h1, Vector())) / 14)
                for s in (1, -1):
                    for dy in (1.0, 2.3, 3.6) if yakin else (2.3,): q = f(y + dy); m.boru([top - Vector((0, 0, .5)), (s * (q.x + .02), y + dy, 2.75)], .020, 'ip', 4)
                m.boru([top, (0, -14.7, 3.25)], .026, 'ip', 4); m.boru([top, (.0, 10.6, 3.0)], .022, 'ip', 4); m.boru([top, c(.72)], .018, 'ip', 4); m.boru([top, c(.2)], .018, 'ip', 4); m.boru([a, (1.2, -9.4, 2.75)], .016, 'ip', 4); m.boru([c(.93), (1.6, 10.2, 2.9)], .016, 'ip', 4)
        if kurekli and m.lod < 2:
            with m.part('kurekler'): kurekler(m)
        indir(m, UZAK if kurekli or m.lod else YAKIN)
    return k
def kurekler(m, ust=True, alt=True):
    """İki kat kürek: üst kat küpeşte boşluğundan, alt kat bordadaki lombarlardan. İç uç oturanın eline gelir."""
    malz(m)
    for s in (1, -1):
        for kat in (([1] if ust else []) + ([0] if alt else [])):
            for y in SIRA if m.lod == 0 else SIRA[::2]:
                yy = y - .42 if kat else y - .95; q = G.p(G.t_y(yy), 0); p = Vector((q.x, yy, 2.06)) if kat else Vector((gx(yy, 1.0), yy, 1.0)); d = Vector((5.9, .55, -2.22)) if kat else Vector((4.1, .45, -1.16)); L = d.length; e = d / L; ic = 1.1 if kat else .15; X = lambda v: Vector((v.x * s, v.y, v.z)); a, b = p - e * ic, p + d
                cubuk(m, X(a), X(b - e * .85), (.030, .036), 'kurek', 5); g = Vector((0, 1, 0)); k0 = b - e * .95
                A = [k0 + g * .035, k0 + e * .35 + g * .085, b + g * .095, b - g * .095, k0 + e * .35 - g * .085, k0 - g * .035]; o = e.cross(g).normalized() * .012
                if m.lod == 0:
                    for w in (1, -1): Q = [X(z + o * w) for z in A]; N = (Q[1] - Q[0]).cross(Q[2] - Q[0]); m.fill(Q if N.dot(X(o * w)) > 0 else Q[::-1], 'kurek')
                else: m.fill([X(z) for z in A], 'kurek2')
                if m.lod == 0 and not kat: eksen(m, X(p - e * .05), X(e), [(0, .13), (.10, .11), (.26, .055)], 'deri', 7, (0, 0))
def kurek_modeli(m): kurekler(m); indir(m, {**YAKIN, 'deri': 'direk'})

# ── sifon ────────────────────────────────────────────────────────────────────
def sifon(m):
    """Orijin: baş güvertesinde döner ayağın dibi; boru -Y'ye (başa) bakar. Ağız (0, -2.75, 1.52)."""
    malz(m); y0 = m.lod == 0; d = Vector((0, -1, .085)).normalized(); P0 = Vector((0, .85, 1.215)); at = lambda s: P0 + d * s
    with m.part('ayak'):
        m.prizma([(.42 * cos(TAU * i / 8), .42 * sin(TAU * i / 8)) for i in range(8)], 0, .09, 'kusak'); m.torna([(.30, .09), (.30, .13), (.16, .20), (.115, .42), (.10, .74), (.145, .80), (.145, .87), (.09, .90), (.09, .98)], 12, 'tunc-koyu', ust=True)
        for s in (1, -1): m.box(s * .165 - .03, -.09, .95, s * .165 + .03, .09, 1.40, 'demir', alt=True)
        m.box(-.195, -.09, .93, .195, .09, .99, 'demir', alt=True); cubuk(m, (-.24, 0, 1.29), (.24, 0, 1.29), .035, 'demir', 6)
    with m.part('boru'):
        eksen(m, at(0), d, [(0, .10), (.06, .135), (.20, .135), (.22, .105), (.80, .105), (.82, .13), (.94, .13), (.96, .10), (1.62, .092), (1.64, .118), (1.72, .118), (1.74, .088), (2.55, .080), (2.57, .105), (2.64, .105)], 'tunc', 14)
        L = 2.64                                                     # canavar başlı ağız: yele, kafa, açık çene (Anna Komnene'nin anlattığı, geç 11. yy)
        eksen(m, at(L), d, [(0, .11), (.05, .19), (.13, .205), (.20, .155)], 'tunc', 12, (1, 0)); u = Vector((1, 0, 0)); v = u.cross(d).normalized(); v = v if v.z > 0 else -v
        def halka(s, a, b, o, n=12): c = at(L + s) + v * o; return [c + u * cos(TAU * i / n) * a + v * sin(TAU * i / n) * b for i in range(n)]
        H = [halka(.18, .15, .15, 0), halka(.30, .15, .155, .015), halka(.40, .125, .13, .02), halka(.52, .105, .105, .012), halka(.64, .105, .10, .0), halka(.67, .088, .082, .0)]
        for a, b in zip(H, H[1:]):
            for i in range(12): j = (i + 1) % 12; P = [a[i], a[j], b[j], b[i]]; _q(m, P, 'tunc', [(.06 * i, 0), (.06 * i + .06, 0), (.06 * i + .06, .1), (.06 * i, .1)], sum(P, Vector()) / 4 - (sum(a, Vector()) + sum(b, Vector())) / 24)
        ic = halka(.50, .06, .055, 0)
        for i in range(12): j = (i + 1) % 12; P = [H[-1][i], H[-1][j], ic[j], ic[i]]; _q(m, P, 'karanlik', [(0, 0)] * 4, at(L + .6) - sum(P, Vector()) / 4)
        N = (ic[1] - ic[0]).cross(ic[2] - ic[0]); m.fill(ic if N.dot(d) > 0 else ic[::-1], 'karanlik')
        if y0:
            for s in (1, -1):
                eksen(m, at(L + .27) + u * s * .10 + v * .12, u * s * .5 + v - d * .5, [(0, .045), (.05, .04), (.11, .006)], 'tunc', 6); eksen(m, at(L + .40) + u * s * .085 + v * .11, u * s * .6 + v * .5 + d * .6, [(0, .030), (.02, .024), (.032, .0)], 'tunc-koyu', 6, (0, 0))
                for a in (.35, .75, 1.2, 1.6, -.1): c = at(L + .08) + (u * s * cos(a) + v * sin(a)) * .18; eksen(m, c, (u * s * cos(a) + v * sin(a)) * .5 - d, [(0, .045), (.08, .035), (.18, .004)], 'tunc', 5, (0, 0))
        # arka kol: iki yana sap, sağ ve sol tutamak
        cubuk(m, at(.05) - u * .42, at(.05) + u * .42, .024, 'demir', 7)
        for s in (1, -1): cubuk(m, at(.05) + u * s * .24, at(.05) + u * s * .52, .036, 'direk', 7); cubuk(m, at(.05) + u * s * .40, at(.55) + u * s * .11, .016, 'demir', 5)
    with m.part('kap'):                                               # ocak üstünde kapalı bakır kap, tulumba, bağlantı borusu
        cx, cy = 1.02, 1.42; m.kutu(cx, cy, 0, .92, .92, .07, 'kil')
        for sx in (1, -1):
            for sy in (1, -1): m.box(cx + sx * .33 - .025, cy + sy * .33 - .025, .07, cx + sx * .33 + .025, cy + sy * .33 + .025, .44, 'demir', ust=False)
        with m.at(cx, cy, 0): m.torna([(.30, .10), (.36, .14), (.38, .27), (.34, .27), (.30, .20)], 12, 'demir'); m.torna([(.30, .215), (.0, .245)], 10, 'kor'); m.torna([(.33, .40), (.33, .44), (.36, .44), (.40, .52), (.42, .66), (.40, .82), (.34, .92), (.22, .99), (.13, 1.02), (.13, 1.10), (.17, 1.10), (.17, 1.13), (.05, 1.16)], 16, 'tunc', ust=True); m.torna([(.425, .60), (.44, .62), (.44, .68), (.425, .70)], 16, 'tunc-koyu')
        if y0:
            for i in range(14): a = TAU * i / 14; eksen(m, (cx + .432 * cos(a), cy + .432 * sin(a), .64), (cos(a), sin(a), 0), [(0, .016), (.018, .010)], 'tunc', 5, (0, 1))
        m.boru([(cx - .1, cy - .05, 1.12), (cx - .16, cy - .12, 1.26), (cx - .42, cy - .30, 1.34), (.32, 1.02, 1.26), (.06, .93, 1.215), (0, .86, 1.215)], .038, 'tunc', 8)
        eksen(m, (.42, 1.09, 1.30), (-.75, -.5, -.3), [(0, .05), (.03, .062), (.07, .062), (.10, .05)], 'tunc-koyu', 8)
        with m.at(-.98, 1.45, 0):                                        # çift silindirli tulumba (Ktesibios türü); kolu kıça doğru uzanır
            m.kutu(0, 0, 0, .56, .86, .10, 'kusak')
            for s in (1, -1):
                with m.at(0, s * .22, 0): m.torna([(.14, .10), (.14, .14), (.115, .16), (.115, .66), (.14, .68), (.14, .74), (.03, .75)], 12, 'tunc', ust=True)
                cubuk(m, (0, s * .22, .7), (0, s * .22, 1.06 + s * .03), .018, 'demir', 6)
            for s in (1, -1): m.box(s * .075 - .025, -.05, .10, s * .075 + .025, .05, 1.12, 'kusak')
            cubuk(m, (0, -.42, .98), (0, 1.18, 1.22), .034, 'direk', 7); cubuk(m, (-.62, 1.16, 1.22), (.62, 1.16, 1.22), .028, 'direk', 6)
        m.boru([(-.86, 1.23, .22), (-.6, 1.02, .13), (.0, 1.02, .11), (.45, 1.15, .20), (.66, 1.30, .50)], .034, 'tunc', 7)
    with m.part('koruk'):                                             # demirci körüğü: armut tahtalar arasında deri
        with m.at(1.30, 2.62, 0, -14):
            n = 10; pr = lambda q, z: [(q * .27 * cos(TAU * i / n) * (1 if sin(TAU * i / n) > 0 else 1 - .45 * abs(sin(TAU * i / n)) ** 2), .36 * q * sin(TAU * i / n), z) for i in range(n)]
            m.box(-.22, -.3, 0, .22, .3, .16, 'kusak', ust=False); m.loft([pr(1, .16), pr(1, .20)], 'oturak', True, True); m.loft([pr(.92, .20), pr(1.02, .27), pr(.90, .32), pr(1.02, .39), pr(.92, .45)], 'deri'); m.loft([pr(1, .45), pr(1, .49)], 'oturak', True, True); eksen(m, (0, -.34, .24), (0, -1, -.03), [(0, .06), (.2, .05), (.5, .028), (.66, .026)], 'demir', 7); cubuk(m, (0, .30, .47), (0, .72, .60), .022, 'direk', 6)
    indir(m, {'kusak': 'zift', 'bodos': 'zift', 'kil': 'zift', 'karanlik': 'zift', 'oturak': 'guverte', 'demir': 'tunc-koyu'} if m.lod == 0 else UZAK)

def halat(m):
    """Güverteye sarılmış halat kangalı; ucu yana salınmış."""
    malz(m); r = m.rng
    if m.lod == 2: m.torna([(.33, 0), (.33, .16), (.20, .17)], 8, 'ip'); return
    for k, (R, z) in enumerate([(.30, .03), (.24, .03), (.30, .085), (.23, .088), (.285, .14), (.21, .145)]): n = 14; m.boru([(R * cos(TAU * i / n) * 1.05 + .012 * k, R * sin(TAU * i / n), z + r.uniform(-.006, .006)) for i in range(n + 1)], .027, 'ip', 5)
    m.boru([(.30, 0, .03), (.42, .16, .026), (.40, .34, .026), (.56, .46, .026), (.74, .40, .026)], .027, 'ip', 5)

# ── Arap gemisi ──────────────────────────────────────────────────────────────
A_ = Govde([(-12.4, -10.6, .12, 4.4, -.35, 1, -.75), (-11.0, -9.8, 1.15, 4.0, -1.0, .8, -.35), (-8.6, -8.0, 2.35, 3.3, -1.5, .45, 0), (-4, -4, 3.1, 2.75, -1.7, .2, 0), (1, 1, 3.2, 2.65, -1.7, .15, 0), (6, 5.8, 3.0, 2.9, -1.6, .25, 0), (9.6, 8.7, 2.35, 3.6, -1.35, .5, .1), (11.6, 10.1, 1.35, 4.3, -.95, .8, .35), (12.8, 10.8, .13, 4.9, -.4, 1, .8)], dolgun=.5, wk=.09)
def arap(yanik=False, yelkenli=True):
    def k(m):
        malz(m, zift=('yanik-t', {}) if yanik else ('borda-t', dict(renk='#33271D', eski='#6A4C32', asinma=.45)), ust=('yanik-t', {}) if yanik else ('borda-t', dict(renk='#6A4A30', eski='#94724C', asinma=.45, sira=.22)), kusak=('duz-renk', dict(renk='#1C1612', leke=.3)) if yanik else DR['kusak'], guverte=('yanik-t', {}) if yanik else DR['guverte'], ip=('duz-renk', dict(renk='#1C1712')) if yanik else DR['ip'], direk=('duz-renk', dict(renk='#1E1814', leke=.35)) if yanik else DR['direk'], yelken=('yelken-t', dict(renk='#5E4A36' if yanik else '#C9BA98', iki_yuz=True)), bodos=('duz-renk', dict(renk='#1A1410' if yanik else '#2C221A', leke=.25)))
        G2 = A_; y0 = m.lod == 0; TS = sorted([.5 - .5 * cos(pi * i / 16) for i in range(17)]) if y0 else [0, .08, .28, .5, .72, .92, 1]; su = lambda t: G2.u_z(t, .3)
        with m.part('govde'):
            kabuk(m, G2, ts=TS, us=(lambda t: [0, su(t) * .5, su(t), su(t) + (1 - su(t)) * .5, 1]) if y0 else (lambda t: [0, su(t), 1]), mats=(lambda k: 'ust' if k < 2 else 'zift') if y0 else (lambda k: 'ust' if k < 1 else 'zift'), ic='ic-ahsap' if not yanik else 'zift', z_ic=1.4, et=.09, kapak='kusak')
            omurga(m, G2, [(-12.9, 5.0), (-13.1, 5.5)], [(13.2, 5.6), (13.3, 6.2)], .11, .3, 6, .08); guverte(m, G2, -10.6, 11.0, lambda y: 1.75 + max(0, y - 6) * .22 + max(0, -y - 6.5) * .2, 10, ic=.09)
            for w in (.24, .62): serit(m, G2, .02, .98, lambda t, w=w: su(t) * w, lambda t, w=w: su(t) * w + .06, 'kusak', 14, .09, ts=TS)
            if y0:
                for i in range(9):                                     # güverte kirişlerinin bordadan çıkan uçları
                    y = -7 + i * 1.75; x = G2.p(*G2.yer(y, 1.65)).x; [m.box(s * x - .22, y - .11, 1.55, s * x + .22, y + .11, 1.77, 'kusak', alt=True) for s in (1, -1)]
        with m.part('kosk'):
            z = 3.05; X0, X1 = (G2.p(*G2.yer(y, z)).x - .12 for y in (7.4, 10.6)); P = [Vector((-X0, 7.4, z)), Vector((X0, 7.4, z)), Vector((X1, 10.6, z + .25)), Vector((-X1, 10.6, z + .25))]; _q(m, P, 'guverte', [(p.x, p.y) for p in P], UP); m.box(-X0, 7.32, 1.9, X0, 7.42, z + .06, 'ust')
            if y0:
                for x in (-X0 * .5, X0 * .5): m.box(x - .45, 7.26, 1.95, x + .45, 7.33, 2.85, 'kusak')
                for i in range(5): x, y = m.rng.uniform(-1.6, 1.6), m.rng.uniform(-6.5, 3.); m.kutu(x, y, 1.75, .8, .6, .5, 'ust') if abs(y + 3.6) > .8 else None
                for s in (1, -1): m.boru([(s * G2.p(G2.t_y(y), 0).x, y, G2.p(G2.t_y(y), 0).z + .5) for y in (-7.5, -4, 0, 4, 7.5)], .035, 'direk', 4); [m.box(s * q.x - .04, q.y - .04, q.z - .1, s * q.x + .04, q.y + .04, q.z + .5, 'direk') for q in (G2.p(G2.t_y(y), 0) for y in (-7.5, -5.7, -4, -2, 0, 2, 4, 5.8, 7.5))]
        D_ = [(-3.6, 13.0, 15.5), (4.6, 10.5, 12.)]
        for i, (y, h, S) in enumerate(D_):
            with m.part(f'direk{i}'):
                if yanik and i == 0:                                     # kırılmış ana direk: güdük ve küpeşteye devrilmiş üst parça
                    cubuk(m, (0, y, 1.4), (.05, y - .1, 5.6), (.21, .17), 'direk', 8); a, b = Vector((.2, y - .1, 5.2)), Vector((5.6, y - 5.4, .3)); cubuk(m, a, b, (.17, .10), 'direk', 7)
                else:
                    top = Vector((0, y - .5, 1.75 + h)); cubuk(m, (0, y, 1.4), top, (.2, .11), 'direk', 8); a, b = Vector((.28, y - S * .40, 1.75 + h * .34)), Vector((.28, y + S * .46, 1.75 + h * 1.16)); c = lambda t: a.lerp(b, t) + Vector((0, 0, .3 * sin(pi * t)))
                    for p, q in zip((0, .25, .5, .75), (.25, .5, .75, 1)): cubuk(m, c(p), c(q), (.06 + .05 * sin(pi * p), .06 + .05 * sin(pi * q)), 'direk', 5, False)
                    C = Vector((1.6, y + S * .40, 3.6)); nx, ny = (12, 8) if y0 else (5, 3); r = np.random.default_rng(5 + i)
                    def f(u, v): p = c(u); q = a.lerp(C, u); z = p.lerp(q, v); g = sin(pi * min(1, u * .95 + .02)) ** .8 * sin(pi * min(1, v * .84 + .02)) ** .8; return z + Vector((S * .13 * g * min(1, (q - p).length / (S * .3)), 0, 0))
                    if yanik or yelkenli:
                        if yanik: nx *= 2
                        for i_ in range(nx):
                            kes = 1. if not yanik else min(.9, (.12 + .62 * r.random() ** 1.4) * (1.25 - .8 * abs(i_ / nx - .35)))
                            for j_ in range(ny):
                                if yanik and j_ / ny > kes: break
                                P = [f((i_ + e) / nx, (j_ + g) / ny) for e, g in ((0, 0), (1, 0), (1, 1), (0, 1))]
                                if yanik and (j_ + 1) / ny > kes: q = f((i_ + r.uniform(.1, .9)) / nx, kes); P = [P[0], P[1], q, q]
                                _q(m, P, 'yelken', [(p.y, p.z) for p in P], Vector((1, 0, 0)))
                    if y0:
                        for s in (1, -1):
                            for dy in (.9, 2.4): q = G2.p(G2.t_y(y + dy), 0); m.boru([top - Vector((0, 0, .5)), (s * q.x, y + dy, q.z)], .024, 'ip', 3)
                        m.boru([top, (0, y - S * .5, 4.4) if i == 0 else (0, -2.8, 2.2)], .024, 'ip', 3)
        with m.part('dumen'):
            for s in (1, -1): a, b = Vector((s * 1.9, 9.6, 5.3)), Vector((s * 2.5, 12.4, -1.0)); cubuk(m, a, a.lerp(b, .6), .075, 'direk', 6); c = a.lerp(b, .55); m.poly([c, b + Vector((0, -.35, 0)), b + Vector((0, .35, 0))], 'kusak'); m.poly([c, b + Vector((0, .35, 0)), b + Vector((0, -.35, 0))], 'kusak')
        indir(m, {k: 'zift' for k in ('bodos', 'kusak', 'ic-ahsap', 'guverte', 'ust', 'ip', 'direk', 'kurek')} if yanik else {'bodos': 'zift', 'kusak': 'zift', 'ic-ahsap': 'ust', 'guverte': 'ust', 'ip': 'direk', 'kurek': 'direk'})
    return k
# ── şehir silüeti (sahnede ~1 km uzakta) ─────────────────────────────────────
def kent(m):
    """Orijin Ayasofya'nın ortası, kot 45 m; +X sahnenin +X'i, -Y sahnenin +Z'si (şehrin güneyi). 8. yüzyıl: minare, payanda kulesi yok."""
    import random; r = random.Random(9); malz(m, siva=('siva-kirec', dict(renk='#BFA68C', leke=.12)), kursun=('kursun', {}), kiremit=('kiremit-bizans', {}), mermer=('mermer', dict(renk='#CFC6B4')))
    Y = lambda X, Z: (X + 944, -(Z + 170)); n = 28 if m.lod == 0 else 16
    def kubbe(x, y, z, R, h, kas=0, a0=0, a1=360):
        with m.at(x, y, z):
            P = [(R * cos(t), h * sin(t)) for t in (pi / 2 * i / 6 for i in range(7))]; m.torna([(max(.05, a), b) for a, b in P], n, 'kursun', a0, a1)
    def cati(x, y, z, w, d, h, u, mat='kiremit', rot=0):
        with m.at(x, y, z, rot): m.box(-w / 2, -d / 2, -6, w / 2, d / 2, h, 'siva', ust=False); k = [(-w / 2 - .4, -d / 2 - .4, h), (w / 2 + .4, -d / 2 - .4, h), (w / 2 + .4, d / 2 + .4, h), (-w / 2 - .4, d / 2 + .4, h)]; a, b = (0, -d / 2 - .4, h + u), (0, d / 2 + .4, h + u); m.poly([k[1], k[2], b, a], mat); m.poly([k[3], k[0], a, b], mat); m.poly([k[0], k[1], a], 'siva'); m.poly([k[2], k[3], b], 'siva')
    with m.part('ayasofya'), m.at(0, 0, 2, 46):                    # yerel -Y batı girişi
        m.box(-35, -38, -6, 35, 38, 21, 'siva', mat_ust='kursun'); m.box(-35, -50, -6, 35, -38, 15, 'siva', mat_ust='kursun'); m.box(-18.5, -18.5, 21, 18.5, 18.5, 39.5, 'siva', mat_ust='kursun')
        for sx in (1, -1):
            for y in (-16, 16): m.box(sx * 27 - 8.5, y - 3.6, 21, sx * 27 + 8.5, y + 3.6, 33, 'siva', mat_ust='kursun')
            m.box(sx * 18.4 - .4, -12, 23, sx * 18.4 + .4, 12, 36, 'mermer')
            m.box(sx * 20 - 2, -38, 21, sx * 20 + 2, 38, 24, 'siva', mat_ust='kursun')
        for sy, a in ((1, 0), (-1, 180)):
            with m.at(0, sy * 18.5, 21): m.torna([(16.5, 0), (16.5, 6.5)], n, 'siva', a, a + 180)
            kubbe(0, sy * 18.5, 27.5, 16.5, 11, a0=a, a1=a + 180); [kubbe(x, sy * 29, 21, 7.5, 7) for x in (-13, 13)]
        m.torna([(17.4, 39.5), (17.4, 43)], n, 'siva'); kubbe(0, 0, 43, 16.9, 13.2)
        if m.lod == 0:
            for i in range(20): a = TAU * i / 20; [m.kutu(17.3, 0, 39.6, 1.5, 1.5, 4.2, 'kursun') for _ in (0,) if not m.__setattr__('_g', None)] if 0 else None
            for i in range(20):
                with m.at(0, 0, 0, 18 * i): m.box(16.6, -.75, 39.5, 18.4, .75, 43.6, 'siva', mat_ust='kursun')
        for x in range(-28, 29, 7): m.box(x - 1.3, -50.3, 4, x + 1.3, -49.9, 9, 'mermer')
    x, y = Y(-876, -323)
    with m.part('irini'), m.at(x, y, 5, 46): m.box(-15, -30, -6, 15, 30, 14, 'siva', mat_ust='kursun'); m.box(-9, -28, 14, 9, 28, 20, 'siva', mat_ust='kursun'); m.torna([(8.6, 20), (8.6, 25.5)], n, 'siva'); kubbe(0, 6, 25.5, 8.4, 6.6) if 0 else kubbe(0, 0, 25.5, 8.4, 6.6)
    x, y = Y(-1033, -70)
    with m.part('sutunlar'):
        with m.at(x, y, -9): m.kutu(0, 0, -4, 12, 12, 8, 'mermer'); m.torna([(3.1, 4), (2.7, 33), (3.6, 35), (3.6, 36.5)], 12, 'mermer', ust=True); m.kutu(0, 0, 36.5, 2.2, 5.6, 4.6, 'kursun'); m.kutu(0, .4, 41, 1.3, 1.5, 4.6, 'kursun')      # İustinianos'un atlı sütunu
        x, y = Y(-1500, 10)
        with m.at(x, y, 13): m.kutu(0, 0, -6, 9, 9, 9, 'mermer'); m.torna([(2.2, 3), (2., 34), (2.8, 36)], 12, 'kiremit', ust=True)
    x, y = Y(-1300, 270)
    with m.part('hipodrom'), m.at(x, y, -6, -54):                   # yerel +Y sphendone
        for s_ in (1, -1): m.box(s_ * 58 - 9, -190, -8, s_ * 58 + 9, 120, 13, 'siva', mat_ust='mermer'); [m.box(s_ * 67 - .5, y - .8, 13, s_ * 67 + .5, y + .8, 18, 'mermer') for y in range(-186, 120, 9)] if m.lod == 0 else None; m.box(s_ * 66 - 1, -190, 18, s_ * 66 + 1, 120, 19, 'mermer')
        with m.at(0, 120, 0): m.torna([(67, -22), (67, 13), (49, 9)], 30, 'siva', 0, 180); m.torna([(67.5, 18), (67.5, 19), (65.5, 19)], 30, 'mermer', 0, 180); [m.kutu(66.6 * cos(a), 66.6 * sin(a), 13, 1.4, 1.4, 5, 'mermer') for a in (pi * (i + .5) / 26 for i in range(26))]
    with m.part('saray'):                                          # Büyük Saray: denize inen teraslarda salonlar, revaklar, kubbeli Khrysotriklinos
        for i in range(5):
            X = -1010 + i * 74; z = -10 - i * 7.5; x, y = Y(X, 210); m.box(x - 4, y - 150, z - 14, x + 74, y + 120, z, 'siva', mat_ust='mermer')
            for k in range(6): cati(x + 34 + r.uniform(-14, 14), y - 128 + k * 46 + r.uniform(-9, 9), z, r.uniform(13, 21), r.uniform(26, 40), r.uniform(8, 14), r.uniform(2.6, 4), rot=r.choice((0, 0, 90)))
        x, y = Y(-840, 170)
        with m.at(x, y, -20): m.torna([(13, 0), (13, 15)], 8, 'siva'); m.torna([(9.5, 15), (9.5, 20)], 16, 'siva')
        kubbe(x, y, 0, 9.6, 7.5); [kubbe(x + a, y + b, -5, 4.5, 4) for a, b in ((10, 10), (-10, 10), (10, -10), (-10, -10))]
        x, y = Y(-905, 60); cati(x, y, -14, 22, 46, 15, 5); x, y = Y(-1000, 40); cati(x, y, -10, 26, 60, 17, 6, rot=90)
gd = {'yan': ((-16, -20, 7), (0, -2, 2), 50), 'bas': ((-3.0, -6.5, 4.6), (0.4, -13, 3.0), 62), 'guverte': ((.1, 9.4, 3.6), (0, -8, 2.6), 62), 'kic': ((14, 22, 9), (0, 4, 2), 45)}
uret(__file__, [
    dict(id='dromon', ad='Bizans dromonu (yürünür güverte)', kur=dromon(), butce=(16000, 5000, 1200), gorus=gd),
    dict(id='dromon-kurekli', ad='Bizans dromonu, kürekleriyle', kur=dromon(True), butce=(20000, 7000, 1200), gorus=gd),
    dict(id='kurekler', ad='Dromon kürekleri', kur=kurek_modeli, butce=(4500, 1200, 1200), gorus={'yan': ((-16, -20, 7), (0, -2, 1), 50)}),
    dict(id='sifon', ad='Rum ateşi sifonu', kur=sifon, butce=(5000, 1800, 1000), gorus={'yan': ((-3.4, 2.9, 2.2), (.1, .3, .8), 55), 'on': ((2.2, -4.2, 2.0), (0, -.5, .9), 50)}),
    dict(id='kent', ad='Uzak şehir silüeti, 8. yüzyıl', kur=kent, butce=(8000, 3000, 2200), gorus={'deniz': ((944, 170, -43), (0, 0, 0), 24), 'yakin': ((160, -120, 60), (0, 0, 20), 50), 'saray': ((500, -300, 60), (0, -300, -10), 60)}),
    dict(id='halat', ad='Halat kangalı', kur=halat, butce=(1600, 800, 400), gorus={'yan': ((-1, -1, .8), (0, 0, .05), 50)}),
    dict(id='arap', ad='Arap gemisi, yelkenli', kur=arap(), butce=(7000, 2500, 900), gorus={'yan': ((-22, -18, 9), (0, 0, 6), 50)}),
    dict(id='arap-yanik', ad='Arap gemisi, yanan', kur=arap(True), butce=(7000, 2500, 900), gorus={'yan': ((-22, -18, 9), (0, 0, 5), 50)}),
])
