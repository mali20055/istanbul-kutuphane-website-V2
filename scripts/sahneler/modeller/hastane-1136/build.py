"""Pantokrator hastanesi (1136): sütunlu, tonozlu koğuş. Yapı ayakta değil; biçim temsilîdir.
Dayanak: vakfiyenin ocak, yatak, kandil ve yıkanma maddeleri (Gautier 1974, st. 904-1154); ortasında kubbeli ocak bulunan dört sütunlu koğuş A. Orlandos'un 1941 canlandırmasından.
Göz: 4,2 m boy, 9,8 m en (orta 4,2 m, yanlar 2,8 m). Yerel eksen: X enine, Y boyuna, Z yukarı.   ./model.sh hastane-1136 [--hizli] [ad]
"""
import json, math, os, struct, sys
from math import cos, sin, pi, radians, sqrt, asin
from pathlib import Path
import numpy as np
from coklu import uret
from ist3d import dokular
from ist3d.model import M, Op
K = Path(__file__).resolve().parent
A, R, HX, SY = 4.2, 2.1, 4.9, 3.3                         # göz boyu, orta tonoz yarıçapı, iç yarı en, üzengi kotu
YC, YH = (R + HX) / 2, (HX - R) / 2                      # yan tonozun ekseni ve yarı eni
DK = .75                                                 # dış duvar kalınlığı
rgb = lambda h: tuple(float(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92) for i in (1, 3, 5))
kat = lambda c, k: tuple(v * k for v in c)
# ---------------------------------------------------------------- dokular
def dokuma(w=.6, h=.6, renk='#FFFFFF', v=2):
    n = dokular.N; yy, xx = np.indices((n, n)); k = 64; a = (xx / n * k + yy / n * k) % 1; b = (xx / n * k - yy / n * k) % 1
    ip = .5 + .5 * np.cos(2 * pi * a) * .7 + .25 * np.cos(2 * pi * b); f = dokular.noise(31, 1.4, 6, 300); g = dokular.noise(32, 2.4, 1, 12)
    return dokular.rgb(renk) * (.86 + .07 * ip + .022 * f + .03 * g)[..., None], ip * .0012 + f * .0003
def serit(w=.75, h=.70, renk='#C4BFB6', acik='#FFFFFF', koyu='#5A544C', v=2):
    """Dokuma örtü: enine açık/koyu kuşaklar ve aralarında küçük haçvari motif (renk, örtünün tonuyla çarpılır)."""
    n = dokular.N; yy, xx = np.indices((n, n)); u, t = xx / n * w, yy / n * h; k = 72; ip = .5 + .35 * np.cos(2 * pi * (xx / n * k)) + .25 * np.cos(2 * pi * (yy / n * k)); f = dokular.noise(33, 1.5, 6, 300); g = dokular.noise(34, 2.4, 1, 14)
    c = np.ones((n, n, 1)) * dokular.rgb(renk)
    def bant(a, b): return ((t > a) & (t < b))[..., None]
    for a, b, q in ((.10, .115, acik), (.125, .150, koyu), (.160, .175, acik), (.40, .412, koyu), (.418, .43, acik)): c = np.where(bant(a, b), dokular.rgb(q), c)
    mu, mt = (u % .125) - .0625, t - .285; ha = ((np.abs(mu) < .008) & (np.abs(mt) < .030)) | ((np.abs(mt) < .008) & (np.abs(mu) < .030)); c = np.where(ha[..., None], dokular.rgb(acik) * .85, c)
    return c * (.88 + .07 * ip + .022 * f + .03 * g)[..., None], ip * .0013 + f * .0003
def doseme(w=2.4, h=2.4, renk='#B2A48D', harc='#5E5344', n=3, v=2):
    """Aşınmış mermer levha döşeme (0,8 m)."""
    N = dokular.N; yy, xx = np.indices((N, N)); u, t = xx / N * n, yy / N * n; e = dokular.noise(41, 2., 4, 80) * .006; fu, ft = (u + e) % 1, (t + e) % 1; d = np.minimum(np.minimum(fu, 1 - fu), np.minimum(ft, 1 - ft)) / n * w
    r = np.random.default_rng(9).normal(size=(n, n)); ton = r[(t.astype(int) % n), (u.astype(int) % n)]; g = dokular.noise(42, 2.3, 1, 40); m = dokular.mikro('rustic_stone_wall'); q = dokular.ss(d, .003, .012); da = np.abs(dokular.noise(43, 2.4, 2, 30)); da = dokular.ss(.12 - da, 0., .12)
    c = dokular.rgb(renk) * (1 + ton * .085 + g * .05 + m * .03 - da * .10)[..., None]; c = c * q[..., None] + dokular.rgb(harc) * (1 + m * .05)[..., None] * (1 - q[..., None]); return c, q * .005 + ton * .001 + m * .0006
def badana(w=4., h=4., renk='#EDE5D3', leke='#BFAE8E', v=4):
    m = dokular.mikro('painted_plaster_wall'); g = dokular.noise(51, 2.8, 1, 10); o = dokular.noise(52, 2.2, 3, 50); f = dokular.noise(53, 1.6, 12, 250)
    c = dokular.rgb(renk) * (1 + g * .045 + o * .03 + f * .012 + m * .03)[..., None]; le = (dokular.ss(g * .7 + o * .6, .6, 2.0) * .26)[..., None]; return c * (1 - le) + dokular.rgb(leke) * le, m * .0012 + o * .0009
dokular.tanim('han-dokuma', dokuma, (.6, .6), rough=.95); dokular.tanim('han-serit', serit, (.75, .70), rough=.95); dokular.tanim('han-doseme', doseme, (2.4, 2.4), rough=.75); dokular.tanim('han-siva', badana, (4., 4.), rough=.95)
MLZ = {'siva': ('han-siva', {}), 'tonoz': ('han-siva', dict(renk='#F0E8D8')), 'tugla': ('tugla-bizans', dict(tugla='#A9654A', harc='#D2C2A8')), 'doseme': ('han-doseme', {}), 'etek': ('mermer-levha', dict(renk='#B9AE9E', px=1024)), 'kirmizi': ('han-siva', dict(renk='#8E3B2A', leke='#6E2C20', px=512)),
       'sutun': ('mermer', dict(renk='#C9C2B4')), 'sutun-koyu': ('yesil-bres', {}), 'baslik': ('mermer', dict(renk='#DCD5C5')), 'blok': ('mermer-beyaz', dict(renk='#C9C1B2')), 'dogr': ('ahsap', dict(renk='#5A4433', px=1024)), 'tahta': ('ahsap', dict(renk='#7C5E42', px=1024)), 'karyola': ('ahsap', dict(renk='#6A4A32', px=512)),
       'kumas': ('han-dokuma', dict(px=512)), 'kumas2': ('han-dokuma', dict(px=512, iki_yuz=True)), 'serit': ('han-serit', dict(px=1024, iki_yuz=True)), 'hasir': ('hasir', dict(px=512)), 'demir': ('demir', dict(renk='#3A3632', px=512)), 'tunc': ('tunc', dict(renk='#9A7440', leke='#6E5630', px=512)),
       'comlek': ('mermer-beyaz', dict(renk='#FFFFFF', rough=.55, px=256)), 'cam': ('mermer-beyaz', dict(renk='#FFFFFF', rough=.15, px=256)), 'kor': ('demir', dict(renk='#FF8A3A', px=256)), 'komur': ('demir', dict(renk='#2A2624', px=256)), 'su': ('mermer', dict(renk='#7E8C90', rough=.1, px=256)), 'altin': ('yaldiz', dict(px=256)), 'boya': ('han-dokuma', dict(px=256, rough=.8))}
def bas(f):
    def g(m): m.over = MLZ; return f(m)
    return g
class tonla:
    """box ve boru gibi ton almayan parçaları boyar: with tonla(m, renk): m.box(...)"""
    def __init__(s, m, t): s.m, s.t = m, t
    def __enter__(s): e = s.m.poly; s.m.poly = lambda P, mat, uv=None, ton=1.: e(P, mat, uv, ton=s.t)
    def __exit__(s, *a): del s.m.__dict__['poly']
def q(m, P, mat, yon, uv=None, ton=None):
    """Yüzü `yon` tarafına bakan çokgen (sıra kendiliğinden düzelir)."""
    a, b, c = (np.array(P[i], float) for i in (0, 1, 2)); n = np.cross(b - a, c - a)
    if np.linalg.norm(n) < 1e-9 and len(P) > 3: n = np.cross(c - a, np.array(P[3], float) - a)
    if n @ np.array(yon, float) < 0: P = P[::-1]; uv = uv[::-1] if uv else uv
    m.poly(P, mat, uv, **({'ton': ton} if ton else {}))
# ---------------------------------------------------------------- tonoz ve kemer
def tonoz(m, cx, hx):
    """Çapraz tonoz gözü: x yarı eni hx, y yarı eni R; tepe SY + R."""
    n = {0: 9, 1: 5, 2: 3}[m.lod]; T = [(i / n) ** .8 for i in range(n + 1)]; T = [1 - (1 - i / n) ** 1.5 for i in range(n + 1)]; h = lambda s: R * sqrt(max(0, 1 - s * s)); ay = lambda s: R * asin(min(1, s))
    for sx in (-1, 1):
        for sy in (-1, 1):
            for i in range(n):
                for j in range(n):
                    I = ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)); p = lambda a, b: (cx + sx * T[a] * hx, sy * T[b] * R, SY + max(h(T[a]), h(T[b])))
                    for t in ([I[0], I[1], I[2]], [I[0], I[2], I[3]]) if i == j else [list(I)]:
                        s1, s2 = sum(T[a] for a, _ in t), sum(T[b] for _, b in t); P = [p(a, b) for a, b in t]
                        uv = [(P[k][1], ay(T[a]) * sx) if s1 < s2 else (P[k][0], ay(T[b]) * sy) for k, (a, b) in enumerate(t)]; q(m, P, 'tonoz', (-sx * .4 * T[i], -sy * .4 * T[j], -1), uv)
def halka(m, f, hx, w0, w1, d, mat='tugla', yan=(1, 1), cik=.05):
    """Kemer halkası: f(s, z, w) → xyz; s ∈ [−hx, hx], halka w0…w1 arasında, tonozdan d kadar sarkar."""
    n = {0: 16, 1: 10, 2: 6}[m.lod]; th = [pi * i / n for i in range(n + 1)]; ic = [((hx - d) * cos(a), SY + (R - d) * sin(a)) for a in th]; di = [((hx + cik) * cos(a), SY + (R + cik) * sin(a)) for a in th]; o = np.array(f(0, SY, (w0 + w1) / 2)); s = 0.
    for i in range(n):
        (a, b), (c, e) = ic[i], ic[i + 1]; (A0, B0), (C0, E0) = di[i], di[i + 1]; l = math.hypot(c - a, e - b); P = [f(a, b, w0), f(c, e, w0), f(c, e, w1), f(a, b, w1)]; q(m, P, mat, o - np.mean(P, 0), [(w0, s), (w0, s + l), (w1, s + l), (w1, s)])
        for w, ek, v in ((w0, -1, yan[0]), (w1, 1, yan[1])):
            if v: y = np.array(f(0, 0, w + ek)) - np.array(f(0, 0, w)); q(m, [f(a, b, w), f(c, e, w), f(C0, E0, w), f(A0, B0, w)], mat, y, [(0, s), (0, s + l), (d + cik, s + l), (d + cik, s)])
        s += l
def kemerler(m, orta=True):
    """Göz sınırındaki enine kemerlerin yarısı (komşu göz öbür yarısını kurar) ve boyuna sütun kemerleri."""
    w, d = .27, .16
    for s in (-1, 1):
        halka(m, lambda a, z, t, s=s: (a, s * (R - t), z), R, 0, w, d, yan=(0, 1))                                       # orta göz, enine
        for x in (-1, 1): halka(m, lambda a, z, t, s=s, x=x: (x * YC + a, s * (R - t), z), YH, 0, w, d, yan=(0, 1))     # yan göz, enine
        halka(m, lambda a, z, t, s=s: (s * R + t, a, z), R, -w, w, d)                                                    # boyuna sütun kemeri
        halka(m, lambda a, z, t, s=s: (s * (HX - t), a, z), R, 0, .14, d, yan=(0, 1))                                    # duvar kemeri
def lunet(hx, n, u0=0.): return [(u0 + hx * cos(pi * i / n), SY + R * sin(pi * i / n)) for i in range(n + 1)]
# ---------------------------------------------------------------- duvar, pencere
PW, PZ, PH = 1.36, 2.05, 2.75                            # pencere eni, denizlik kotu, boyu
def kafes_pencere(m, f, w=PW, z0=PZ, h=PH, d=.42):
    """Alçı kafes: çerçeve, bir orta dikme, sık çubuk. f(u, v, d) → xyz."""
    r = w / 2; zk = z0 + h - r
    def cubuk(u0, u1, v0, v1, t=.03):
        P = lambda a, b, c: f(a, b, c); D0, D1 = d - t, d + t
        for D, y in ((D0, -1), (D1, 1)): q(m, [P(u0, v0, D), P(u1, v0, D), P(u1, v1, D), P(u0, v1, D)], 'blok', np.array(P(0, 0, y)) - np.array(P(0, 0, 0)))
        if m.lod == 0:
            for (a, b, c, e, yu, yv) in ((u0, v0, u0, v1, -1, 0), (u1, v0, u1, v1, 1, 0), (u0, v0, u1, v0, 0, -1), (u0, v1, u1, v1, 0, 1)): q(m, [P(a, b, D0), P(c, e, D0), P(c, e, D1), P(a, b, D1)], 'blok', np.array(P(yu, yv, 0)) - np.array(P(0, 0, 0)))
    yari = lambda u: sqrt(max(0, r * r - u * u))
    for u in (-r + .04, 0, r - .04): cubuk(u - .04, u + .04, z0, zk + yari(abs(u) - .0) - .01, .045)
    if m.lod < 2:
        k = 6; du = r / 3
        for u in (-2 * du, -du, du, 2 * du): cubuk(u - .016, u + .016, z0, zk + yari(u) - .01, .02)
        v = z0 + .25
        while v < z0 + h - .1:
            b = r if v < zk else yari(v - zk)
            if b > .12: cubuk(-b, b, v - .016, v + .016, .02)
            v += .25
def yan_duvar(m, s, pencere=True):
    """s = −1 batı (yüzü +X), +1 doğu (yüzü −X). Üstü tonoz yayı ile biter; altta mermer etek ve kırmızı kuşak."""
    f = (lambda u, v, d: (-HX - d, u, v)) if s < 0 else (lambda u, v, d: (HX + d, -u, v)); n = 20 if m.lod == 0 else 10
    P = [(-R, 0), (R, 0)] + lunet(R, n); P = [P[0], P[1]] + P[2:]
    ops = [Op(0, PZ, PW, PH, 'kemer', derin=DK, dolgu=None, ic='siva', denizlik=('blok', .05, .07))] if pencere else []
    m.panel(f, P, ops, 'siva', kalin=DK)
    if pencere: kafes_pencere(m, f)
    yon = (-s, 0, 0); e = lambda a, b, z0, z1, d, mat: q(m, [f(a, z0, -d), f(b, z0, -d), f(b, z1, -d), f(a, z1, -d)], mat, yon, [(a + 2.1 * s, z0), (b + 2.1 * s, z0), (b + 2.1 * s, z1), (a + 2.1 * s, z1)])
    e(-R, R, 0, 1.18, .025, 'etek'); q(m, [f(-R, 1.18, 0), f(R, 1.18, 0), f(R, 1.18, -.025), f(-R, 1.18, -.025)], 'etek', (0, 0, 1)); e(-R, R, 1.24, 1.34, .006, 'kirmizi'); e(-R, R, 1.38, 1.40, .006, 'kirmizi')
    if pencere and m.lod < 2:                            # pencereyi çeviren boyalı kuşak
        r0, r1 = PW / 2 + .07, PW / 2 + .15; zk = PZ + PH - PW / 2; k = 14 if m.lod == 0 else 8; L = [(-1, PZ - .0)] + [(-cos(pi * i / k), zk + 0 * i) for i in range(1)]
        ic = [(-r0, PZ)] + [(-r0 * cos(pi * i / k), zk + r0 * sin(pi * i / k)) for i in range(k + 1)] + [(r0, PZ)]; di = [(-r1, PZ)] + [(-r1 * cos(pi * i / k), zk + r1 * sin(pi * i / k)) for i in range(k + 1)] + [(r1, PZ)]
        for a, b, c, d in zip(ic, ic[1:], di[1:], di): q(m, [f(*a, -.006), f(*b, -.006), f(*c, -.006), f(*d, -.006)], 'kirmizi', yon, [a, b, c, d])
    for y in (-1, 1):                                    # göz sınırında yarım ayak
        y0, y1 = sorted((y * R, y * (R - .27))); a, b = sorted((s * HX, s * (HX - .16))); m.box(a, y0, 0, b, y1, SY - .14, 'etek' if False else 'siva', ust=False); a, b = sorted((s * HX, s * (HX - .21))); m.box(a, y0 - (.05 if y > 0 else 0), SY - .14, b, y1 + (.05 if y < 0 else 0), SY, 'blok', alt=True)
        a, b = sorted((s * HX, s * (HX - .20))); m.box(a, y0 - (.04 if y > 0 else 0), 0, b, y1 + (.04 if y < 0 else 0), .24, 'blok')
def zemin(m): m.poly([(-HX, -R, 0), (HX, -R, 0), (HX, R, 0), (-HX, R, 0)], 'doseme')
def goz(m): zemin(m); tonoz(m, 0, R); tonoz(m, -YC, YH); tonoz(m, YC, YH); kemerler(m); yan_duvar(m, -1); yan_duvar(m, 1)
def goz_kubbe(m):
    """Ocak gözü: orta kısım dört sütun üstünde pandantif, pencereli kasnak ve kubbe (duman ve ışık için açık)."""
    zemin(m); tonoz(m, -YC, YH); tonoz(m, YC, YH); kemerler(m); yan_duvar(m, -1); yan_duvar(m, 1); n = {0: 8, 1: 5, 2: 3}[m.lod]; k = {0: 8, 1: 4, 2: 3}[m.lod]
    for cx in (0, 90, 180, 270):
        with m.at(0, 0, 0, cx):
            G = []
            for i in range(n + 1):
                h = R * sin(pi / 2 * i / n); ro = sqrt(max(R * R, 2 * R * R - h * h)); a0 = math.acos(min(1, R / ro)); a1 = pi / 2 - a0; G.append([(ro * cos(a0 + (a1 - a0) * j / k), ro * sin(a0 + (a1 - a0) * j / k), SY + h) for j in range(k + 1)])
            for g0, g1 in zip(G, G[1:]):
                for j in range(k): P = [g0[j], g0[j + 1], g1[j + 1], g1[j]]; q(m, P, 'tonoz', (-1, -1, -.6), [(math.atan2(p[1], p[0]) * R, p[2]) for p in P])
    zt = SY + R; r = R - .02; hk, hp = 1.25, .85; N8 = 8; ke = 4 if m.lod == 0 else 2; dw = radians(11)
    m.torna([(R + .02, zt - .02), (R - .13, zt - .02), (R - .13, zt + .07), (r, zt + .10)][::1], 48 if m.lod == 0 else 24, 'blok', sade=.001)
    duv = lambda a0, a1, z0, z1, rr, mat, yon=-1: [q(m, [(rr * cos(a), rr * sin(a), z0), (rr * cos(b), rr * sin(b), z0), (rr * cos(b), rr * sin(b), z1), (rr * cos(a), rr * sin(a), z1)], mat, (yon * cos((a + b) / 2), yon * sin((a + b) / 2), 0), [(a * rr, z0), (b * rr, z0), (b * rr, z1), (a * rr, z1)]) for a, b in [(a0 + (a1 - a0) * i / ke, a0 + (a1 - a0) * (i + 1) / ke) for i in range(ke)]]
    for i in range(N8):
        c = 2 * pi * (i + .5) / N8; g = pi / N8; duv(c - g, c - dw, zt, zt + hk, r, 'siva'); duv(c + dw, c + g, zt, zt + hk, r, 'siva'); duv(c - dw, c + dw, zt, zt + .2, r, 'siva'); duv(c - dw, c + dw, zt + .2 + hp, zt + hk, r, 'siva'); r2 = r + .45
        for a, s in ((c - dw, 1), (c + dw, -1)): q(m, [(r * cos(a), r * sin(a), zt + .2), (r2 * cos(a), r2 * sin(a), zt + .2), (r2 * cos(a), r2 * sin(a), zt + .2 + hp), (r * cos(a), r * sin(a), zt + .2 + hp)], 'siva', (-s * sin(c), s * cos(c), 0))
        for z, s in ((zt + .2, 1), (zt + .2 + hp, -1)): q(m, [(r * cos(c - dw), r * sin(c - dw), z), (r * cos(c + dw), r * sin(c + dw), z), (r2 * cos(c + dw), r2 * sin(c + dw), z), (r2 * cos(c - dw), r2 * sin(c - dw), z)], 'siva', (0, 0, s))
    z1 = zt + hk; a = 7 if m.lod == 0 else 4; b = 32 if m.lod == 0 else 16
    for i in range(a):
        t0, t1 = pi / 2 * i / a, pi / 2 * (i + 1) / a
        for j in range(b): p0, p1 = 2 * pi * j / b, 2 * pi * (j + 1) / b; S = lambda t, p: (r * cos(t) * cos(p), r * cos(t) * sin(p), z1 + 1.75 * sin(t)); P = [S(t0, p0), S(t0, p1), S(t1, p1), S(t1, p0)]; q(m, P if i < a - 1 else P[:3], 'tugla', (-cos(p0) * .5, -sin(p0) * .5, -1), [(p0 * r * .8, t0 * r), (p1 * r * .8, t0 * r), (p1 * r * .8, t1 * r), (p0 * r * .8, t1 * r)][:4 if i < a - 1 else 3])
    m.torna([(r, z1 - .04), (r - .07, z1 - .03), (r - .07, z1 + .03), (r, z1 + .05)], b, 'kirmizi', sade=.001)
def sutun(tip):
    def f(m):
        m.box(-.30, -.30, SY - .30, .30, .30, SY + .02, 'blok', alt=True, ust=True); m.sutun(0, 0, 0, SY - .30, .40, 'bizans', 'sutun-koyu' if tip else 'sutun', yiv=0, mat_baslik='baslik', n=22 if m.lod == 0 else None)
    return bas(f)
# ---------------------------------------------------------------- uçlar ve bölmeler
def uc_panel(m, f, orta, yan, kal, arka=False):
    n = 18 if m.lod == 0 else 10
    m.panel(f, [(-R, 0), (R, 0)] + lunet(R, n), orta, 'siva', kalin=kal, arka=arka)
    for s in (-1, 1): m.panel(f, [(s * YC - YH, 0), (s * YC + YH, 0)] + lunet(YH, n, s * YC), yan(s), 'siva', kalin=kal, arka=arka)
def ayaklar(m, y, s):
    """Uç duvarına bitişik yarım sütunların yerine ayak (x = ±2,1); s: kabartının yönü."""
    for x in (-R, R): a, b = sorted((y, y + s * .30)); m.box(x - .24, a, 0, x + .24, b, SY - .14, 'siva', ust=False); a, b = sorted((y, y + s * .35)); m.box(x - .30, a, SY - .14, x + .30, b, SY + .02, 'blok', alt=True); m.box(x - .28, a, 0, x + .28, b - (.02 if s > 0 else 0), .24, 'blok')
def etek(m, y, s, ara):
    """Uç duvarının mermer eteği; ara: [(x0, x1)...]"""
    for x0, x1 in ara:
        for z0, z1, d, mat in ((0, 1.18, .025, 'etek'), (1.24, 1.34, .006, 'kirmizi'), (1.38, 1.40, .006, 'kirmizi')): q(m, [(x0, y + s * d, z0), (x1, y + s * d, z0), (x1, y + s * d, z1), (x0, y + s * d, z1)], mat, (0, s, 0), [(x0, z0), (x1, z0), (x1, z1), (x0, z1)])
def uc(kapi):
    """Uç duvarı: iç yüz −Y'ye bakar (y = 0). kapi: avluya açılan geniş kemer; yoksa sunak nişi."""
    def f(m):
        g = lambda u, v, d: (u, d, v)
        if kapi:
            uc_panel(m, g, [Op(0, 0, 2.5, 4.35, 'kemer', derin=DK, dolgu=None, ic='siva', kemer=('tugla', .24, .03))], lambda s: [Op(s * YC, PZ, 1.1, 2.4, 'kemer', derin=DK, dolgu=None, ic='siva', denizlik=('blok', .05, .07))], DK)
            for s in (-1, 1): kafes_pencere(m, lambda u, v, d, s=s: (s * YC + u, d, v), 1.1, PZ, 2.4)
            etek(m, 0, -1, ((-HX, -1.5), (1.5, HX))); m.box(-1.25, -.02, 0, 1.25, DK + .1, .035, 'blok')
            for s in (-1, 1):                            # dışa açık ahşap kanatlar
                with m.at(s * 1.22, DK + .02, 0, 90 - s * 14):
                    m.box(0, -.03, .05, 1.2, .03, 3.05, 'dogr', alt=True)
                    for z in (.35, 1.5, 2.65): m.box(0, -.045, z - .05, 1.15, .045, z + .05, 'demir', alt=True)
        else:
            uc_panel(m, g, [Op(0, 0, 1.9, 3.6, 'kemer', derin=.55, dolgu='siva', ic='siva', kemer=('tugla', .2, .03))], lambda s: [Op(s * YC, PZ, 1.1, 2.4, 'kemer', derin=DK, dolgu=None, ic='siva', denizlik=('blok', .05, .07))], DK)
            for s in (-1, 1): kafes_pencere(m, lambda u, v, d, s=s: (s * YC + u, d, v), 1.1, PZ, 2.4)
            etek(m, 0, -1, ((-HX, -1.1), (1.1, HX)))
        ayaklar(m, 0, -1)
    return bas(f)
def bolme(m):
    """Ara duvar (0,5 m, iki yüzlü): ortada kemerli geçit, yanlar sağır."""
    for rot in (0, 180):
        with m.at(0, 0, 0, rot):
            uc_panel(m, lambda u, v, d: (u, -.25 + d, v), [Op(0, 0, 2.3, 3.7, 'kemer', derin=.25, dolgu=None, ic='siva', kemer=('tugla', .22, .03))], lambda s: [], .25); etek(m, -.25, -1, ((-HX, -1.4), (1.4, HX))); ayaklar(m, -.25, -1)
# ---------------------------------------------------------------- ocak
def kutle(m, g, x, y, z, s, mat):
    """Kırık kömür parçası: düzensiz beşgen gövde."""
    b = g.random() * 6.3; A = [b + 2 * pi * i / 5 + g.normal() * .22 for i in range(5)]; K = [s * (.62 + .28 * g.random()) for _ in range(5)]; h = s * (.55 + .5 * g.random()); ey, ex = g.normal() * .18, g.normal() * .18
    m.loft([[(x + cos(a) * k * o + ex * zz, y + sin(a) * k * o + ey * zz, z + zz) for a, k in zip(A, K)] for o, zz in ((.8, 0), (1., h * .45), (.55, h))], mat, ust=True)
def ocak(r=1.0, h=.42, kazan=True):
    """Orta ocak: yuvarlak taş sekide kömür; üstünde demir sacayak ve tunç kazan."""
    def f(m):
        n = 28 if m.lod == 0 else 14; m.torna([(r + .16, 0), (r + .16, .10), (r + .04, .12), (r, h - .10), (r + .05, h - .08), (r + .05, h), (r - .20, h), (r - .24, h - .10), (0, h - .12)], n, 'blok', sade=.001)
        g = np.random.default_rng(3); k = 60 if m.lod == 0 else 24
        for i in range(k):
            a, ro = g.random() * 2 * pi, (r - .27) * sqrt(g.random()); s = .05 + .045 * g.random(); z = h - .13 + .10 * (1 - ro / r) * g.random() + .02; kutle(m, g, ro * cos(a), ro * sin(a), z - .02, s, 'kor' if g.random() < .5 and ro < r * .62 else 'komur')
        if m.lod == 0:
            for i in range(5): a = i * 1.27 + .3; m.boru([(cos(a) * .10, sin(a) * .10, h + .06), (cos(a) * (r - .30), sin(a) * (r - .30), h - .03)], [.028, .04], 'komur', 6, uc=True)
        if kazan:
            for i in range(3): a = radians(120 * i + 30); m.boru([(cos(a) * .62, sin(a) * .62, h - .10), (cos(a) * .33, sin(a) * .33, h + .46)], .018, 'demir', 6)
            m.torna([(.33, h + .45), (.35, h + .45), (.35, h + .475), (.33, h + .475)], 20, 'demir', sade=.001); z = h + .30; m.torna([(0, z), (.16, z + .01), (.29, z + .10), (.335, z + .22), (.32, z + .36), (.29, z + .42), (.33, z + .46), (.33, z + .475), (.27, z + .45), (.29, z + .34), (0, z + .33)], 24 if m.lod == 0 else 12, 'tunc', sade=.002)
            for s in (-1, 1): m.boru([(s * .32, -.07, z + .38), (s * .40, -.06, z + .42), (s * .40, .06, z + .42), (s * .32, .07, z + .38)], .012, 'tunc', 6)
    return bas(f)
# ---------------------------------------------------------------- karyola, döşek, örtü
RENK = dict(kok=rgb('#C0523C'), civit=rgb('#6F86A8'), sari=rgb('#D0A050'), yesil=rgb('#8FA07A'), keci=rgb('#A98E70'), mor=rgb('#9C6A78'), keten=rgb('#D8CDB6'), gri=rgb('#8C857A'))
def parca(m, d, c, mat='kumas2', t=1.):
    for f, u in zip(d['f'], d['u']): m.kart([d['v'][i] for i in f], mat, [(a, b) for a, b in u], tonlar=[kat(c, max(.12, d['ao'][i] * t)) for i in f])
def yassi(m, cx, cy, z, w, d, h, c, don=0, eg=0., mat='kumas'):
    """Katlanmış kumaş/yastık: kenarı yuvarlak yassı kutu."""
    with m.at(cx, cy, z, don):
        L = []
        for k, zz in ((.93, 0), (1., h * .3), (1., h * .7), (.9, h * .94), (.7, h)):
            a, b = w / 2 * k, d / 2 * (1 - (1 - k) * .8); e = min(a, b) * .14; L.append([(x, y, zz + eg * y) for x, y in ((-a + e, -b), (a - e, -b), (a, -b + e), (a, b - e), (a - e, b), (-a + e, b), (-a, b - e), (-a, -b + e))])
        for i, (p, r) in enumerate(zip(L, L[1:])):
            for j in range(8): m.poly([p[j], p[(j + 1) % 8], r[(j + 1) % 8], r[j]], mat, ton=kat(c, (.5, .85, 1, 1)[i]))
        for i in range(1, 7): m.poly([L[-1][0], L[-1][i], L[-1][i + 1]], mat, ton=c)
def yastik(m, cx, cy, z, w, d, h, c, eg=0., cuk=.22):
    """Yün dolgulu yastık: köşeleri kulaklı, ortası baş izli. eg: arkaya yaslanma (y ile yükselme)."""
    nu, nv = ((12, 9), (7, 5), (4, 3))[m.lod]; g = lambda u, v: max(0., (1 - abs(u) ** 3.2) * (1 - abs(v) ** 3.2)) ** .5
    def N(i, j, s):
        u, v = -1 + 2 * i / nu, -1 + 2 * j / nv; k = 1 - .10 * (1 - abs(v) ** 2) * abs(u) ** 4; l = 1 - .10 * (1 - abs(u) ** 2) * abs(v) ** 4; y = v * d / 2 * l
        return (u * w / 2 * k, y, h / 2 + eg * y + s * h / 2 * g(u, v) * (1 - (cuk * math.exp(-(u * u * 4 + v * v * 3)) if s > 0 else .25)))
    with m.at(cx, cy, z):
        for s, t in ((1, 1.), (-1, .62)):
            for i in range(nu):
                for j in range(nv): P = [N(i, j, s), N(i + 1, j, s), N(i + 1, j + 1, s), N(i, j + 1, s)]; U = [((p[0] + w) * 1.0, (p[1] + d) * 1.0) for p in P]; m.poly(P[::s], 'kumas', U[::s], ton=kat(c, t))
def karyola(m, bos=False):
    """Torna ayaklı ahşap karyola 0,9 × 2,06 m; hasır, yün döşek (üstü 0,54 m). Baş +Y."""
    x, y = .45, 1.03; n = 10 if m.lod == 0 else 6
    for sx in (-1, 1):
        for sy, h in ((-1, .62), (1, 1.02)):
            with m.at(sx * x, sy * y): m.torna([(.028, 0), (.04, .03), (.03, .08), (.044, .13), (.044, .38), (.032, .42), (.044, .47), (.036, h - .10), (.046, h - .06), (.03, h - .02), (.012, h)], n, 'karyola', sade=.002)
        m.box(sx * x - .025, -y, .27, sx * x + .025, y, .37, 'karyola', alt=True)
    for sy, zz in ((-1, ((.27, .37), (.45, .50))), (1, ((.27, .37), (.55, .61), (.84, .90)))):
        for z0, z1 in zz: m.box(-x, sy * y - .02, z0, x, sy * y + .02, z1, 'karyola', alt=True)
    if m.lod == 0:
        for i in range(5): u = -.3 + i * .15; m.box(u - .016, y - .012, .61, u + .016, y + .012, .84, 'karyola')
    m.box(-.44, -1.0, .345, .44, 1.0, .375, 'hasir', alt=True)
    nx, ny = (8, 14) if m.lod == 0 else (4, 6) if m.lod == 1 else (2, 3); c = RENK['keten']; g = np.random.default_rng(4); B = g.random((5, 9))
    def h(u, v): k = (1 - abs(2 * u - 1) ** 5) * (1 - abs(2 * v - 1) ** 9); i, j = min(3, int(u * 4)), min(7, int(v * 8)); return .46 + .078 * k ** .5 + .014 * (B[i, j] - .5) * k
    G = [[((i / nx - .5) * .86, (j / ny - .5) * 1.98, h(i / nx, j / ny)) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx): m.poly([G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]], 'kumas', ton=c)
    cv = [G[0][i] for i in range(nx + 1)] + [G[j][nx] for j in range(1, ny + 1)] + [G[ny][i] for i in range(nx - 1, -1, -1)] + [G[j][0] for j in range(ny - 1, 0, -1)]
    for a, b in zip(cv, cv[1:] + cv[:1]): m.poly([(a[0], a[1], .37), (b[0], b[1], .37), b, a], 'kumas', ton=kat(c, .62))
def yatak(ad, renk, mat='serit'):
    def f(m):
        karyola(m); J = json.loads((K / f'ortu-{ad}.json').read_text()); d = J[str(m.lod)]; parca(m, d['ortu'], RENK[renk], mat); parca(m, d['kiv'], RENK['keten']); b = J['bas'] or [0, .8, .7]
        if J['sirt'] > 30:                               # yarı oturur: sırtında üç yastık
            for y, z, w, h, c in ((.60, .50, .74, .20, 'keten'), (.78, .50, .72, .40, renk), (.93, .50, .70, .54, 'keten')): yastik(m, 0, y, z, w, .34, h, RENK[c], eg=.12, cuk=.08)
        else: yastik(m, 0, .80, .51, .68, .42, max(.13, b[2] - .115 - .50 + .05), RENK['keten'], cuk=.45)
    return bas(f)
def yatak_bos(m):
    karyola(m); yastik(m, 0, .78, .52, .66, .40, .16, RENK['keten']); yassi(m, .0, -.52, .52, .74, .52, .09, RENK['keci'], don=4, mat='serit'); yassi(m, .02, -.53, .61, .68, .46, .07, RENK['kok'], don=2, mat='serit')
# ---------------------------------------------------------------- eşya
def kap(m, tur, c, s=1.):
    """İlaç kapları: 0 geniş ağızlı sırlı küp, 1 dar boyunlu şişe, 2 kapaklı kutu, 3 kulplu testi, 4 silindir kavanoz (bez kapaklı)."""
    n = 14 if m.lod == 0 else 8; k = lambda L: [(r * s, z * s) for r, z in L]
    if tur == 0: m.torna(k([(0, 0), (.05, 0), (.085, .06), (.09, .12), (.06, .18), (.062, .205), (.05, .205), (.045, .18), (0, .175)]), n, 'comlek', ton=c, sade=.002)
    elif tur == 1: m.torna(k([(0, 0), (.045, 0), (.062, .05), (.055, .10), (.016, .15), (.015, .21), (.024, .225), (0, .222)]), n, 'cam', ton=c, sade=.002)
    elif tur == 2: m.torna(k([(0, 0), (.06, 0), (.06, .08), (.066, .082), (.066, .10), (.02, .115), (.012, .13), (0, .132)]), n, 'tahta', ton=c, sade=.002)
    elif tur == 3: m.torna(k([(0, 0), (.05, 0), (.088, .08), (.08, .15), (.034, .20), (.036, .25), (.046, .262), (.03, .26), (0, .22)]), n, 'comlek', ton=c, sade=.002)
    else: m.torna(k([(0, 0), (.052, 0), (.054, .02), (.046, .05), (.046, .12), (.054, .15)]), n, 'comlek', ton=c, sade=.002); m.torna(k([(.060, .135), (.056, .155), (.03, .172), (0, .176)]), n, 'kumas', ton=RENK['keten'], sade=.002)
    if tur == 3 and m.lod == 0:
        with tonla(m, c): m.boru([tuple(v * s for v in p) for p in ((.036, 0, .24), (.09, 0, .235), (.10, 0, .18), (.078, 0, .14))], .008 * s, 'comlek', 5)
KAPR = [rgb(h) for h in ('#B5764A', '#8E5A38', '#A8A06A', '#6E7A4A', '#C9B48A', '#5E4630', '#D8CFB8')]; CAMR = [rgb(h) for h in ('#7FA08E', '#5A7A4A', '#8A9AA8', '#A8884A')]
def ilac_rafi(m):
    """Eczanenin ahşap dolabı: 2,3 m en, 2,35 m boy, beş raf (X boyunca; duvar +Y)."""
    W, H, D = 1.15, 2.35, .19; g = np.random.default_rng(12); m.box(-W, D - .03, 0, W, D, H, 'tahta')
    for x in (-W, 0, W): m.box(x - .03, -D, 0, x + .03, D - .03, H, 'tahta')
    m.box(-W - .07, -D - .04, H, W + .07, D, H + .06, 'tahta', alt=True); m.box(-W, -D, 0, W, D - .03, .12, 'tahta')
    for i in range(5):
        z = .42 + i * .40; m.box(-W, -D + .01, z - .035, W, D - .03, z, 'tahta', alt=True)
        if i == 4 and False: break
        x = -W + .13
        while x < W - .1:
            if abs(x) < .10: x = .13
            t = int(g.choice([0, 0, 1, 2, 3, 4, 4])); s = (.8 + .45 * g.random()) * (1 if i else 1.25); c = CAMR[g.integers(0, 4)] if t == 1 else KAPR[g.integers(0, 7)]
            for yy in ((.02,) if m.lod or g.random() < .5 else (-.07, .08)):
                with m.at(x + g.normal() * .008, yy, z): kap(m, t, c, min(s, 1.3))
            x += .145 * s + .05
    for i, x in enumerate((-.85, -.35, .3, .8)):         # altta sepet ve küp
        with m.at(x, -.02, .12): m.torna([(0, 0), (.13, 0), (.17, .16), (.16, .20), (.14, .18), (0, .14)], 14 if m.lod == 0 else 8, 'hasir' if i % 2 else 'comlek', ton=KAPR[0], sade=.003)
def ot_askisi(m):
    """Tavandan iple asılı kuruyan ot demetleri (X boyunca 2 m sırık; köken sırık, demetler aşağı)."""
    m.boru([(-1.05, 0, 0), (1.05, 0, 0)], .018, 'tahta', 6); g = np.random.default_rng(5)
    for i in range(8):
        x = -.92 + i * .26; c = [rgb('#7A7A42'), rgb('#8A7446'), rgb('#6A7050'), rgb('#9A6A5A')][i % 4]; h = .32 + .14 * g.random(); m.boru([(x, 0, .0), (x, 0, -.08)], .006, 'kumas', 4); k = 9 if m.lod == 0 else 4
        for j in range(k): a = 2 * pi * j / k; r = .07 + .04 * g.random(); m.kart([(x - .012, 0, -.07), (x + .012, 0, -.07), (x + r * cos(a) + .03, r * sin(a), -h * (.8 + .3 * g.random())), (x + r * cos(a) - .03, r * sin(a), -h)], 'kumas2', [(0, 0), (.03, 0), (.05, .3), (0, .3)], tonlar=[kat(c, .55), kat(c, .55), c, c])
def eczaci_masasi(m):
    """Eczacının tezgâhı: 1,7 × 0,7 m; havan, terazi, kâseler, açık kitap, ot demetleri. Ön −Y."""
    m.box(-.85, -.35, .78, .85, .35, .84, 'tahta', alt=True)
    for x in (-.76, .76):
        for y in (-.27, .27): m.box(x - .04, y - .04, 0, x + .04, y + .04, .78, 'dogr')
        m.box(x - .03, -.27, .18, x + .03, .27, .25, 'dogr', alt=True)
    m.box(-.76, -.03, .19, .76, .03, .24, 'dogr', alt=True); z = .84
    with m.at(-.18, -.08, z): m.torna([(0, 0), (.09, 0), (.075, .03), (.10, .10), (.125, .19), (.13, .20), (.11, .20), (.08, .06), (0, .045)], 18 if m.lod == 0 else 10, 'tunc', sade=.002); m.boru([(.0, .0, .08), (.07, .05, .36)], [.03, .018], 'tunc', 8, uc=True)
    with m.at(.30, .06, z):                              # terazi
        m.torna([(0, 0), (.07, 0), (.06, .015), (.012, .03), (.010, .40), (0, .42)], 10, 'tunc', sade=.002); m.boru([(-.17, 0, .385), (0, 0, .395), (.17, 0, .375)], .006, 'tunc', 5)
        for s, h in ((-1, .385), (1, .375)):
            m.torna([(0, 0)], 3, 'tunc') if False else None
            for a in (0, 120, 240): m.boru([(s * .17, 0, h), (s * .17 + .055 * cos(radians(a)), .055 * sin(radians(a)), h - .22)], .002, 'tunc', 3)
            with m.at(s * .17, 0, h - .235): m.torna([(0, 0), (.04, .004), (.062, .02), (.058, .02), (0, .008)], 12, 'tunc', sade=.001)
    for s in (-1, 1): m.poly([(.62, -.20, z + .02), (.62 + s * .17, -.20, z + .03), (.62 + s * .17, .06, z + .03), (.62, .06, z + .02)][::s], 'boya', ton=rgb('#E2D6B8'))
    m.box(.44, -.21, z, .80, .07, z + .018, 'boya')
    if m.lod == 0:
        for s in (-1, 1):
            for i in range(9): u = .62 + s * .09; w = .055 if i % 4 else .04; m.poly([(u - w, .03 - i * .024, z + .0275), (u + w, .03 - i * .024, z + .0275), (u + w, .039 - i * .024, z + .0275), (u - w, .039 - i * .024, z + .0275)][::1], 'boya', ton=rgb('#4A2E20') if i else rgb('#9A2A1E')) if False else None
    for x, y, t, c in ((-.68, .12, 0, 0), (-.52, .18, 4, 4), (-.60, -.16, 1, 1), (-.40, .20, 3, 1), (.05, .22, 4, 2), (.12, -.20, 2, 5)):
        with m.at(x, y, z): kap(m, t, CAMR[c % 4] if t == 1 else KAPR[c], .95)
    for x, y in ((-.02, .06), (.10, .05)):
        with m.at(x, y, z): m.torna([(0, 0), (.03, 0), (.06, .035), (.056, .037), (.026, .008), (0, .008)], 12, 'comlek', ton=KAPR[4], sade=.002)
def tekne(m):
    """Yıkanma teknesi: tek parça taş, 1,75 × 0,8 m, içinde su; basamak ve sarkıtılmış bez."""
    n = 24 if m.lod == 0 else 12; e = lambda a, b, z, k=2.6: [(a * math.copysign(abs(cos(t)) ** (2 / k), cos(t)), b * math.copysign(abs(sin(t)) ** (2 / k), sin(t)), z) for t in [2 * pi * i / n for i in range(n)]]
    L = [e(.70, .28, 0), e(.76, .33, .10), e(.84, .38, .46), e(.90, .43, .54), e(.90, .43, .60), e(.80, .34, .60), e(.76, .31, .42)]
    for a, b in zip(L, L[1:]):
        for i in range(n): j = (i + 1) % n; c = np.mean([a[i], a[j], b[j], b[i]], 0); y = np.array([c[0], c[1], 0]) * (1 if a is not L[-2] else -1); y = y if a is not L[4] else np.array([0, 0, 1.]); q(m, [a[i], a[j], b[j], b[i]], 'blok', y)
    m.poly([(x, y, .43) for x, y, _ in L[-1]], 'su'); m.box(-.45, -.85, 0, .45, -.50, .20, 'tahta')
    for x, w in ((.42, .5),):
        P = [(-.33, .47), (-.36, .605), (-.42, .612), (-.455, .57), (-.45, .36), (-.44, .16)]
        for (y0, z0), (y1, z1) in zip(P, P[1:]): q(m, [(x - w / 2, y0, z0), (x + w / 2, y0, z0), (x + w / 2, y1, z1), (x - w / 2, y1, z1)], 'kumas2', (0, -.5, 1), ton=RENK['keten'])
def havlu(m):
    """Havlu ve gömlek askısı: 1,6 m sırık, iki ayak (X boyunca)."""
    for x in (-.8, .8): m.boru([(x, 0, 0), (x, 0, 1.55)], .022, 'dogr', 6); m.box(x - .03, -.22, 0, x + .03, .22, .05, 'dogr')
    m.boru([(-.86, 0, 1.52), (.86, 0, 1.52)], .018, 'dogr', 6, uc=True)
    for i, (x, w, h0, h1, c) in enumerate(((-.45, .46, .85, .6, 'keten'), (.08, .42, .62, .8, 'keten'), (.52, .36, .95, .5, 'gri'))):
        nx = 6 if m.lod == 0 else 3
        for s, h in ((-1, h0), (1, h1)):
            G = [[(x - w / 2 + w * k / nx, s * (.02 + .02 * j / 4 + .012 * sin(k * 2.1 + i)), 1.54 - h * j / 4) for k in range(nx + 1)] for j in range(5)]
            for j in range(4):
                for k in range(nx): q(m, [G[j][k], G[j + 1][k], G[j + 1][k + 1], G[j][k + 1]], 'kumas2', (0, s, 0), ton=kat(RENK[c], .95 - .1 * j / 4 + .08 * sin(k * 2.1 + i)))
def perde(renk, w=1.15, h=3.0):
    """Geçidin yanına toplanmış perde: halkalarla sırıkta (köken sırık ucu, X boyunca w, aşağı h)."""
    def f(m):
        nx, nz = (26, 8) if m.lod == 0 else (12, 4) if m.lod == 1 else (6, 2)
        def p(i, j): u, t = i / nx, j / nz; dar = 1 - .62 * math.exp(-((t - .52) / .17) ** 2) - .15 * t * (1 - t); a = u * 9 * pi; return (w * u * dar, (.055 + .02 * t) * sin(a) * (1 - .3 * math.exp(-((t - .52) / .12) ** 2)), -h * t)
        for j in range(nz):
            for i in range(nx):
                k = lambda i, j: kat(RENK[renk], .55 + .45 * (.5 + .5 * sin(i / nx * 9 * pi))); m.kart([p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)], 'serit', [(i / nx * w * 1.6, -j / nz * h), (i / nx * w * 1.6, -(j + 1) / nz * h), ((i + 1) / nx * w * 1.6, -(j + 1) / nz * h), ((i + 1) / nx * w * 1.6, -j / nz * h)], tonlar=[k(i, j), k(i, j + 1), k(i + 1, j + 1), k(i + 1, j)])
        m.torna([(.17, -h * .54), (.185, -h * .52), (.17, -h * .50)], 10, 'kumas', ton=RENK['sari'], sade=.001) if False else None
    return bas(f)
def sirik(m): m.box(-1.4, -.018, -.018, 1.4, .018, .018, 'dogr', alt=True)
def komodin(k):
    """Yatak arası alçak sehpa: testi, kâse, ekmek ve soğan."""
    def f(m):
        m.box(-.24, -.19, .46, .24, .19, .50, 'tahta', alt=True); z = .50
        for x in (-.2, .2):
            for y in (-.15, .15): m.boru([(x * 1.1, y * 1.1, 0), (x, y, .46)], .02, 'dogr', 6)
        with m.at(-.12, .06, z): kap(m, 3, KAPR[(k * 3) % 5], .95)
        with m.at(.08, -.05, z): m.torna([(0, 0), (.035, 0), (.08, .045), (.075, .047), (.03, .01), (0, .01)] if k != 1 else [(0, 0), (.035, 0), (.08, .045), (.075, .046), (0, .038)], 14, 'comlek', ton=KAPR[(k * 2 + 1) % 7], sade=.002)
        if k == 0:
            with m.at(.14, .10, z): m.torna([(0, 0), (.06, .0), (.075, .025), (.05, .055), (0, .062)], 12, 'kumas', ton=rgb('#B98A50'), sade=.002)
            for a, b in ((-.05, -.13), (.0, -.14)):
                with m.at(a, b, z): m.torna([(0, 0), (.026, .015), (.026, .03), (.006, .05), (.003, .08)], 8, 'comlek', ton=rgb('#B8895A'), sade=.001)
        elif k == 1:
            with m.at(.15, .10, z): kap(m, 1, CAMR[1], .8)
            yassi(m, -.12, -.10, z, .16, .10, .03, RENK['keten'])
        else:
            with m.at(.14, .09, z): kap(m, 4, KAPR[2], .8)
    return bas(f)
def kandil(m):
    """Sönmeyen kandil: üç zincirli tunç halka içinde cam kap. Köken alev; zincir 1 m yukarıda birleşir."""
    m.torna([(.012, -.17), (.05, -.13), (.072, -.06), (.08, .0), (.074, .0), (.03, -.05)], 12, 'cam', ton=rgb('#E0B060'), sade=.001); m.torna([(.085, -.014), (.092, 0), (.085, .008), (.08, -.004)], 14, 'tunc', sade=.001)
    for k in range(3): a = radians(120 * k); m.boru([(.088 * cos(a), .088 * sin(a), 0), (0, 0, .62)], .004, 'tunc', 3)
    m.boru([(0, 0, .62), (0, 0, 1.0)], .005, 'tunc', 4)
def avize(m):
    """Polykandelon: 0,9 m tunç çember, altı cam kandil. Köken çember düzlemi; üç zincir 1,3 m yukarıda birleşir."""
    n = 28 if m.lod == 0 else 14; m.torna([(.40, -.012), (.45, -.012), (.45, .012), (.40, .012), (.40, -.012)], n, 'tunc', sade=.001)
    for k in range(3): a = radians(60 * k); m.box(-.40, -.012, -.008, .40, .012, .008, 'tunc', alt=True) if k == 0 else None; m.boru([(-.41 * cos(a), -.41 * sin(a), 0), (.41 * cos(a), .41 * sin(a), 0)], .010, 'tunc', 4)
    for k in range(6):
        a = radians(60 * k + 30)
        with m.at(.425 * cos(a), .425 * sin(a), 0): m.torna([(.008, -.13), (.032, -.09), (.045, .0), (.052, .035), (.046, .035), (.02, -.02)], 10, 'cam', ton=rgb('#D8C08A'), sade=.001)
    for k in range(3): a = radians(120 * k); m.boru([(.43 * cos(a), .43 * sin(a), .01), (0, 0, 1.3)], .006, 'tunc', 3)
    m.boru([(0, 0, 1.3), (0, 0, 2.2)], .007, 'tunc', 4)
def ikona(m):
    """Boyalı ahşap ikona (Theotokos ve çocuk, sade): 0,5 × 0,66 m; duvar +Y, köken alt orta."""
    m.box(-.27, -.03, 0, .27, 0, .70, 'dogr', alt=True); z = lambda P, c, y=-.032, mt='boya': q(m, [(a, y, b) for a, b in P], mt, (0, -1, 0), ton=c); z([(-.23, .04), (.23, .04), (.23, .66), (-.23, .66)], (1, 1, 1), -.031, 'altin'); d = lambda x, y, r, k=14, e=1.: [(x + r * cos(2 * pi * i / k), y + r * e * sin(2 * pi * i / k)) for i in range(k)]
    z(d(-.02, .49, .105), rgb('#C89A3A'), -.0325); z([(-.19, .04), (.19, .04), (.17, .24), (.09, .40), (.05, .46), (-.09, .46), (-.13, .38), (-.18, .22)], rgb('#3A2230'), -.033); z(d(-.02, .49, .072, e=1.15), rgb('#3A2230'), -.0335); z(d(-.02, .48, .042, e=1.3), rgb('#C08A60'), -.034)
    z(d(.075, .34, .055), rgb('#C89A3A'), -.0342); z([(.02, .14), (.13, .15), (.12, .29), (.04, .30)], rgb('#B5642A'), -.0345); z(d(.075, .335, .030, e=1.2), rgb('#C08A60'), -.0348)
def sunak(m):
    """Koğuşun küçük sunağı: mermer levha dört ayakta, örtülü; üstünde iki mumluk ve haç."""
    m.box(-.6, -.3, .92, .6, .3, 1.0, 'blok', alt=True); m.box(-.5, -.22, 0, .5, .22, .92, 'blok')
    q(m, [(-.62, -.315, 1.004), (.62, -.315, 1.004), (.62, .31, 1.004), (-.62, .31, 1.004)], 'serit', (0, 0, 1), [(-.62, 0), (.62, 0), (.62, .62), (-.62, .62)], RENK['kok']); q(m, [(-.62, -.316, .45), (.62, -.316, .45), (.62, -.316, 1.004), (-.62, -.316, 1.004)], 'serit', (0, -1, 0), [(-.62, 0), (.62, 0), (.62, .55), (-.62, .55)], RENK['kok'])
    m.box(-.02, .10, 1.0, .02, .13, 1.62, 'altin'); m.box(-.17, .10, 1.36, .17, .13, 1.40, 'altin', alt=True); m.torna([(0, 0)], 3, 'altin') if False else m.box(-.08, .07, 1.0, .08, .16, 1.05, 'altin')
    for x in (-.42, .42):
        with m.at(x, .06, 1.0): m.torna([(0, 0), (.06, 0), (.05, .02), (.012, .05), (.014, .20), (.035, .22), (.035, .23), (0, .235)], 10, 'tunc', sade=.001); m.torna([(.015, .23), (.014, .42), (0, .425)], 8, 'comlek', ton=rgb('#EADFC0'), sade=.001)
def tas_tepsi(m):
    """Elde taşınan ahşap tepsi: iki çorba kâsesi, ekmek (köken tepsi ortası, +Z yukarı)."""
    m.box(-.23, -.16, -.012, .23, .16, .008, 'tahta', alt=True)
    for x0, y0, x1, y1 in ((-.23, -.16, .23, -.14), (-.23, .14, .23, .16), (-.23, -.14, -.21, .14), (.21, -.14, .23, .14)): m.box(x0, y0, .008, x1, y1, .035, 'tahta')
    for x, y, c in ((-.10, .02, 1), (.09, -.04, 4)):
        with m.at(x, y, .008): m.torna([(0, 0), (.035, 0), (.078, .05), (.072, .052), (.068, .042), (0, .040)], 14 if m.lod == 0 else 8, 'comlek', ton=KAPR[c], sade=.001)
    with m.at(.10, .09, .008): m.torna([(0, 0), (.05, .0), (.06, .02), (.04, .045), (0, .05)], 10, 'kumas', ton=rgb('#B98A50'), sade=.002)
def somun(m, x, y, z, r, t, don=0):
    """Üstü haç damgalı yuvarlak köy ekmeği."""
    n = (16, 9, 6)[m.lod]
    with m.at(x, y, z, don):
        m.torna([(0, 0), (r * .86, 0), (r, r * .24), (r * .90, r * .44), (r * .55, r * .58), (0, r * .62)], n, 'kumas', ton=t, sade=.002)
        if m.lod == 0:
            with tonla(m, kat(t, .5)):
                for a, b in ((r * .5, r * .035), (r * .035, r * .5)): m.box(-a, -b, r * .575, a, b, r * .625, 'kumas')
def as_masasi(m):
    """Koğuşun aş masası: 1,9 × 0,72 m; somunlar, dilinen ekmek, çorba kâseleri, testi, soğan (vakfiyede günlük pay: ekmek, bakla, iki baş soğan, yağ)."""
    m.box(-.95, -.36, .76, .95, .36, .82, 'tahta', alt=True); z = .82; E = [rgb(h) for h in ('#B98A50', '#A9773F', '#C49A62')]
    for x in (-.82, .82):
        for y in (-.27, .27): m.box(x - .045, y - .045, 0, x + .045, y + .045, .76, 'dogr')
        m.box(x - .03, -.27, .16, x + .03, .27, .23, 'dogr', alt=True)
    m.box(-.82, -.03, .17, .82, .03, .22, 'dogr', alt=True)
    for i, (x, y, k) in enumerate(((-.76, .16, 0), (-.52, .20, 0), (-.68, -.06, 0), (-.64, .14, 1), (-.42, .02, 0), (-.80, -.20, 0))): somun(m, x, y, z + k * .075, .115 + .008 * (i % 3), E[i % 3], i * 37)
    m.box(-.30, -.26, z, .04, .0, z + .02, 'dogr'); somun(m, -.18, -.13, z + .02, .10, E[0]);
    with tonla(m, rgb('#D9BE8C')):
        for i in range(3): m.box(-.06 + i * .030, -.19, z + .02, -.042 + i * .030, -.06, z + .085 - i * .012, 'kumas')
    for i, (x, y) in enumerate(((.20, -.22), (.38, -.24), (.56, -.21), (.74, -.23), (.28, -.05), (.48, -.06), (.66, -.05))):   # çorba kâseleri
        with m.at(x, y, z): m.torna([(0, 0), (.035, 0), (.078, .05), (.072, .052), (.066, .036), (0, .034)], (14, 8, 6)[m.lod], 'comlek', ton=KAPR[(0, 4, 1)[i % 3]], sade=.001)
    for x, y, t, c, s in ((.16, .20, 3, 0, 1.35), (.42, .22, 0, 4, 1.3), (.80, .20, 3, 1, 1.2)):
        with m.at(x, y, z): kap(m, t, KAPR[c], s)
    for i in range(7):                                   # soğanlar
        with m.at(.58 + .055 * (i % 3) + .02 * (i // 3), .12 + .06 * (i // 3), z): m.torna([(0, 0), (.018, .003), (.031, .024), (.020, .044), (.005, .055), (0, .068)], (10, 6, 5)[m.lod], 'kumas', ton=rgb('#B4693E'), sade=.002)
    for s in (-1, 1): m.poly([(-.36, -.362, z + .002), (-.36, -.362, z - .24), (.06, -.362, z - .22), (.06, -.362, z + .002)][::s], 'kumas', ton=RENK['keten'])
def ortu_yigini(m):
    """Kucakta taşınan ya da sandık üstünde duran katlı örtüler."""
    for i, (c, h, w) in enumerate((('keci', .09, .62), ('keci', .08, .60), ('kok', .08, .58), ('keten', .06, .56), ('civit', .08, .55))): yassi(m, .01 * sin(i * 3), .01 * cos(i * 2), sum((.09, .08, .08, .06, .08)[:i]), w, .42, h + .01, RENK[c], don=3 * sin(i * 5), mat='serit' if c not in ('keten',) else 'kumas')
def sedir(m):
    """Ocak başı sırası: 1,5 m, üstünde örtü."""
    m.box(-.75, -.17, .40, .75, .17, .455, 'tahta', alt=True)
    for x in (-.6, .6): m.box(x - .035, -.15, 0, x + .035, .15, .40, 'dogr')
kg = {'ic': ((.4, -1.9, 1.65), (-1.0, 6, 2.6), 72), 'bati': ((3.6, -1.4, 1.7), (-4.9, .5, 2.4), 66), 'ust': ((.6, -1.0, 1.2), (0, .4, 6), 78)}; yg = {'a': ((2.0, -1.7, 1.7), (0, 0, .45), 42)}; e = lambda *a: {'a': a}
YAT = [('a', 'kok'), ('a', 'civit'), ('b', 'sari'), ('b', 'civit'), ('c', 'keci'), ('c', 'yesil'), ('d', 'kok'), ('d', 'yesil'), ('e', 'civit'), ('e', 'sari'), ('f', 'mor'), ('f', 'keci'), ('k', 'mor'), ('k', 'sari'), ('l', 'kok'), ('l', 'yesil'), ('m', 'civit'), ('m', 'keci')]
MODEL = [
    dict(id='goz', ad='Koğuş gözü', kur=bas(goz), butce=(9000, 4200, 1800), gorus=kg), dict(id='goz-kubbe', ad='Ocak gözü (kubbeli)', kur=bas(goz_kubbe), butce=(10500, 5200, 2200), gorus=kg),
    dict(id='sutun', ad='Koğuş sütunu', kur=sutun(0), butce=(2600, 900, 400), gorus=e((2, -3, 2.6), (0, 0, 2), 50)), dict(id='sutun-koyu', ad='Ocak sütunu', kur=sutun(1), butce=(2600, 900, 400), gorus=e((2, -3, 2.6), (0, 0, 2), 50)),
    dict(id='uc-kapi', ad='Koğuş ucu, avlu kapısı', kur=uc(True), butce=(3600, 1800, 900), gorus=e((1, -8, 1.7), (0, 0, 2.6), 62)), dict(id='uc', ad='Koğuş ucu, nişli', kur=uc(False), butce=(3600, 1800, 900), gorus=e((1, -8, 1.7), (0, 0, 2.6), 62)), dict(id='bolme', ad='Ara duvar', kur=bas(bolme), butce=(2400, 1400, 900), gorus=e((1, -8, 1.7), (0, 0, 2.6), 62)),
    dict(id='ocak', ad='Orta ocak ve kazan', kur=ocak(), butce=(3200, 1500, 900), gorus=e((1.8, -2.4, 1.7), (0, 0, .5), 48)), dict(id='ocak-kucuk', ad='Küçük ocak', kur=ocak(.68, .38), butce=(3200, 1500, 900), gorus=e((1.8, -2.4, 1.7), (0, 0, .5), 44)),
    *[dict(id=f'yatak-{a}-{r}', ad='Karyola, döşek, örtü', kur=yatak(a, r, 'serit' if r != 'keci' else 'kumas2'), butce=(5200, 2200, 1100), gorus=yg, yumusak_aci=55) for a, r in YAT if (K / f'ortu-{a}.json').exists()],
    dict(id='yatak-bos', ad='Boş karyola', kur=bas(yatak_bos), butce=(2600, 1300, 900), gorus=yg, yumusak_aci=55),
    dict(id='ilac-rafi', ad='İlaç rafı', kur=bas(ilac_rafi), butce=(17000, 6500, 4800), gorus=e((.8, -3, 1.6), (0, 0, 1.2), 50)), dict(id='ot-askisi', ad='Kuruyan otlar', kur=bas(ot_askisi), butce=(900, 500, 400), gorus=e((.6, -2, 0), (0, 0, -.2), 55)),
    dict(id='as-masasi', ad='Aş masası', kur=bas(as_masasi), butce=(4600, 2000, 1500), gorus=e((.8, -1.9, 1.8), (0, 0, .8), 50)),
    dict(id='eczaci-masasi', ad='Eczacı tezgâhı', kur=bas(eczaci_masasi), butce=(3600, 1800, 1200), gorus=e((.8, -1.9, 1.8), (0, 0, .8), 50)), dict(id='tekne', ad='Yıkanma teknesi', kur=bas(tekne), butce=(900, 500, 400), yumusak_aci=60, gorus=e((1.2, -2.2, 1.6), (0, 0, .3), 48)), dict(id='havlu', ad='Havlu askısı', kur=bas(havlu), butce=(700, 400, 300), gorus=e((.8, -2.6, 1.4), (0, 0, .9), 48), yumusak_aci=60),
    *[dict(id=f'perde-{r}', ad='Toplanmış perde', kur=perde(r), butce=(900, 300, 120), gorus=e((.6, -3.6, -1.4), (.4, 0, -1.5), 52), yumusak_aci=70) for r in ('kok', 'civit')], dict(id='sirik', ad='Perde sırığı', kur=bas(sirik), butce=(100, 100, 100), gorus=e((.6, -3.6, 0), (0, 0, 0), 52)),
    *[dict(id=f'komodin-{k}', ad='Yatak arası sehpa', kur=komodin(k), butce=(1200, 700, 500), gorus=e((.7, -1.1, 1.1), (0, 0, .4), 45)) for k in (0, 1, 2)],
    dict(id='kandil', ad='Sönmeyen kandil', kur=bas(kandil), butce=(500, 400, 300), gorus=e((.6, -.9, .2), (0, 0, .15), 50)), dict(id='avize', ad='Polykandelon', kur=bas(avize), butce=(1500, 900, 600), gorus=e((1.2, -1.8, -.4), (0, 0, .3), 55)), dict(id='ikona', ad='İkona', kur=bas(ikona), butce=(300, 300, 300), gorus=e((.3, -1.2, .5), (0, 0, .35), 45)), dict(id='sunak', ad='Koğuş sunağı', kur=bas(sunak), butce=(700, 500, 400), gorus=e((1, -2.6, 1.8), (0, 0, .9), 48)),
    dict(id='tas-tepsi', ad='Çorba tepsisi', kur=bas(tas_tepsi), butce=(500, 400, 300), gorus=e((.4, -.7, .5), (0, 0, 0), 42)), dict(id='ortu-yigini', ad='Katlı örtüler', kur=bas(ortu_yigini), butce=(700, 500, 400), gorus=e((.8, -1.2, .9), (0, 0, .2), 45), yumusak_aci=55), dict(id='sedir', ad='Sıra', kur=bas(sedir), butce=(100, 100, 100), gorus=e((1.4, -1.8, 1.2), (0, 0, .3), 45)),
]
def isikli(f, tablo):
    """GLB'nin JSON'una ışıma yazar (kitin malzemesinde yok; glb.mjs `isik` olarak okur)."""
    b = f.read_bytes(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); de = 0
    for m in j['materials']:
        for ad, (renk, guc) in tablo.items():
            if m['name'].split('.')[0] == ad: m['emissiveFactor'] = renk; m['extensions'] = {'KHR_materials_emissive_strength': {'emissiveStrength': guc}}; de = 1
    if not de: return
    j['extensionsUsed'] = sorted({*j.get('extensionsUsed', []), 'KHR_materials_emissive_strength'}); y = json.dumps(j, separators=(',', ':')).encode(); y += b' ' * (-len(y) % 4); g = b[20 + n:]; f.write_bytes(struct.pack('<III', 0x46546C67, 2, 20 + len(y) + len(g)) + struct.pack('<II', len(y), 0x4E4F534A) + y + g)
if __name__ == '__main__':
    uret(__file__, MODEL)
    if '--hizli' not in sys.argv:
        for ad in ('ocak', 'ocak-kucuk'):
            for l in ('yakin', 'orta', 'uzak'):
                f = K / f'{ad}-{l}.glb'
                if f.exists(): isikli(f, {'kor': ([1., .30, .06], 4.)})
