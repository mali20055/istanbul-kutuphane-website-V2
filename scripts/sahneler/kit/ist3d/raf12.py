"""ist3d.raf12: 340 ve 330 dükkân gözünün içi (V12). Tek doku, dört göz: 0 küpçü (amfora, testi), 1 kumaşçı (top ve katlı kumaş), 2 ekmekçi (sepet, somun), 3 düz koyu sıva.
Arka duvar dokulu raf düzlemidir; önüne iki üç gerçek kitle konur (göz başına 60–90 üçgen). Orta ve uzak düzeyde gözün kendisi aynı dokuyu taşır: kara dikdörtgen kalmaz.
Bütün mal pişmiş toprak, keten, yün, ekmek, ağaç ve taştır; belirli bir dükkânın kaydı değildir (D düzeyi)."""
import numpy as np
from . import dokular as D
from .dokular import rgb, noise, ss, N as PX
TUR = dict(kap=0, kumas=1, ekmek=2, sade=3)
def _ciz(tur, seed):
    n = PX // 2; r = np.random.default_rng(seed); yy, xx = np.indices((n, n)); x, y = (xx + .5) / n, (n - .5 - yy) / n
    g = noise(seed, 2.4, 1, 14)[:n, :n]; o = noise(seed + 1, 1.7, 6, 160)[:n, :n]; c = rgb('#82735E') * (1 + g * .035 + o * .025)[..., None]
    c = c * (.60 + .42 * ss(1.05 - y, 0, .85) * (1 - .30 * np.abs(x - .5) ** 1.5 * 2))[..., None]                                     # ışık ağızdan gelir: alt yarı açık, tavana doğru koyu; leke yok
    H = np.zeros((n, n)); zem = y < .035; c = np.where(zem[..., None], rgb('#776852') * (1 + o * .05)[..., None], c)
    def boya(m_, d, h=0.):
        nonlocal c, H
        c = np.where(m_[..., None], d, c); H = np.where(m_, h, H)
    def tahta(ys, a=.05, b=.95, k=.028):
        nonlocal c
        c = c * (1 - .42 * np.exp(-(ys - k - y).clip(0) / .05) * (y < ys - k) * (x > a) * (x < b))[..., None]; m_ = (y > ys - k) & (y < ys) & (x > a) & (x < b); boya(m_, rgb('#75604A') * (1 + noise(seed + 5, 1.8, 3, 90)[:n, :n] * .07 + .22 * (y > ys - .008))[..., None], .03)
    def kap(cx, y0, w, h, t_, q):
        v = (y - y0) / h; u = (x - cx) / (w / 2); pr = np.interp(v, *(([0, .10, .30, .58, .74, .82, .95, 1], [.16, .34, .72, 1., .66, .30, .27, .40]) if t_ == 0 else ([0, .3, .62, .85, .93, 1], [.50, .92, 1., .62, .56, .74]) if t_ == 1 else ([0, .85, 1], [.74, 1., 1.05]))); m_ = (np.abs(u) < pr) & (v > 0) & (v < 1)
        if t_ == 0: k = np.abs(np.hypot((np.abs(u) - .52) / .42, (v - .80) / .13) - 1) < .20; m_ |= k & (v > .68) & (v < .93)
        t = np.clip(u / np.maximum(pr, .05), -1, 1); d = rgb(q) * (.56 + .56 * np.sqrt(1 - t ** 2) - .16 * t)[..., None] * (1 + o * .05)[..., None]
        if t_ == 2: d = d * (1 + .13 * np.sign(np.sin(u * 26) * np.sin(v * 24)))[..., None]
        boya(m_, d, .02 * np.sqrt(1 - t ** 2))
    K = ['#A5674A', '#B57A56', '#97593F', '#B8875E', '#8E6A4C']; B = ['#B9A988', '#8E4B3E', '#5F6E5A', '#C6BBA0', '#4F5C6B', '#A9814A', '#8A7560']
    if tur == 0:
        for ys in (.40, .70):
            tahta(ys); X = .08
            while X < .86: w = r.uniform(.085, .13); kap(X + w / 2, ys, w, w * r.uniform(1.6, 2.0), int(r.choice((0, 0, 1))), K[r.integers(5)]); X += w * r.uniform(1.10, 1.35)
        X = .04
        while X < .84: w = r.uniform(.15, .21); kap(X + w / 2, .02, w, w * r.uniform(1.45, 1.75), int(r.choice((0, 0, 1))), K[r.integers(5)]); X += w * r.uniform(1.02, 1.25)
    elif tur == 1:
        for ys in (.24, .47, .70):
            tahta(ys); X = .08
            while X < .85:
                w = r.uniform(.13, .20); q = B[r.integers(7)]
                if r.random() < .5:                                                        # üst üste katlı kumaş
                    k = int(r.integers(3, 6))
                    for i in range(k): m_ = (np.abs(x - X - w / 2 - r.uniform(-.004, .004)) < w / 2) & (y > ys + i * .030) & (y < ys + i * .030 + .028); boya(m_, rgb(B[r.integers(7)] if r.random() < .4 else q) * (.72 + .42 * ((y - ys - i * .030) / .028) + o * .05)[..., None], .01)
                else:                                                                      # rulo uçları
                    for a, b in ((.25, .035), (.75, .035), (.5, .095)): R = w * .25; d_ = np.hypot(x - X - w * a, y - ys - b); boya(d_ < R, rgb(B[r.integers(7)]) * (.70 + .35 * np.cos(d_ / R * 14) * .4 + .3 * (1 - d_ / R))[..., None], .015)
                X += w * r.uniform(1.06, 1.25)
        for a in (.18, .58): m_ = (np.abs(x - a - .13) < .13) & (y < .165) & (y > .0); boya(m_, rgb(B[int(a * 10) % 7]) * (.62 + .22 * np.sin((x - a) * 95) + .25 * y / .165)[..., None], .02)
    elif tur == 2:
        for ys in (.36, .62):
            tahta(ys); X = .08
            while X < .86:
                w = r.uniform(.11, .15)
                if r.random() < .35: kap(X + w / 2, ys, w, w * .8, 2, '#A08555')
                for i in range(1 if r.random() < .4 else 2):
                    d_ = np.hypot((x - X - w / 2) / (w / 2), (y - ys - .030 - i * .048) / .030); boya(d_ < 1, rgb('#C08A4E') * (.55 + .55 * np.sqrt(np.clip(1 - d_ ** 2, 0, 1)) - .12 * (np.abs(x - X - w / 2) < .004))[..., None], .02)
                X += w * r.uniform(1.05, 1.25)
        X = .05
        while X < .80: w = r.uniform(.20, .26); kap(X + w / 2, .02, w, w * .72, 2, '#9C8152'); d_ = np.hypot((x - X - w / 2) / (w * .46), (y - .02 - w * .72) / .05); boya((d_ < 1) & (y > .02 + w * .66), rgb('#C9B083') * (.7 + .35 * (1 - d_))[..., None]); X += w * r.uniform(1.08, 1.3)
    return np.clip(c, .03, .85), H
def raf12(seed=12, **k):
    Q = [_ciz(t, seed + 17 * t) for t in range(4)]; return tuple(np.concatenate([np.concatenate([Q[2][i], Q[3][i]], 1), np.concatenate([Q[0][i], Q[1][i]], 1)], 0) for i in (0, 1))      # görüntüde üst satır v = .5–1
D.tanim('e12-raf', raf12, None, rough=.94)
MAL = ('e12-raf', dict(px=1024))
def pen12(seed=31, **k):
    """Orta düzeyin açık penceresi, tek dörtgen (2×2 göz): 0 çubuklu, 1 baklava kafesli, 2 boş kasa, 3 iki yanında açık kanat (orta yarısı ağız)."""
    n = PX // 2; yy, xx = np.indices((n, n)); x, y = (xx + .5) / n, (n - .5 - yy) / n; o = noise(seed, 1.8, 4, 120)[:n, :n]; ah = rgb('#625A4D') * (1 + o * .10)[..., None]; G = []
    for t in range(4):
        X = (x - .25) * 2 if t == 3 else x; c = np.tile(rgb('#2B241C'), (n, n, 1)) * (.55 + .75 * (1 - y))[..., None]
        if t in (0, 3): m_ = np.abs((X * 4) % 1 - .5) > .41
        elif t == 1: a, b = np.abs((X * 3 + y * 4) % 1 - .5), np.abs((X * 3 - y * 4) % 1 - .5); m_ = np.minimum(a, b) < .07
        else: m_ = np.abs(X - .5) < .03
        c = np.where(m_[..., None], ah * .55, c); kas = (X < .09) | (X > .91) | (y > .94) | (y < .04); c = np.where(kas[..., None], ah * .85, c)
        if t == 3: kn = (x < .25) | (x > .75); u = np.where(x < .25, x * 4, (x - .75) * 4); d = ah * (1.12 - .30 * (np.abs((u * 3) % 1 - .5) > .45) - .30 * ((np.abs(y - .18) < .012) | (np.abs(y - .82) < .012)) - .35 * ((u < .04) | (u > .96)))[..., None]; c = np.where(kn[..., None], d, c)
        G.append(c)
    return np.concatenate([np.concatenate([G[2], G[3]], 1), np.concatenate([G[0], G[1]], 1)], 0), np.zeros((PX, PX))
D.tanim('e12-pen', pen12, None, rough=.94)
def kafes12(tur='korkuluk', **k):
    """Alfa kesmeli ahşap: 'korkuluk' balkonun X kafesi (u yönünde yinelenir), 'iskele' dikme, sırık ve çapraz."""
    yy, xx = np.indices((PX, PX)); x, y = (xx + .5) / PX, (PX - .5 - yy) / PX; d = np.abs(x - y) / 1.41, np.abs(x + y - 1) / 1.41
    if tur == 'korkuluk': m_ = (y < .20) | (y > .91) | (np.abs(y - .30) < .025) | (np.minimum(x, 1 - x) < .035) | (y > .3) & (np.minimum(np.abs(x - (y - .3) / .62), np.abs(1 - x - (y - .3) / .62)) < .045)
    else: m_ = (np.minimum(x, 1 - x) < .035) | (np.abs(x - .5) < .028) | (np.abs(y - .33) < .02) | (np.abs(y - .47) < .014) | (np.abs(y - .70) < .02) | (np.abs(y - .84) < .014) | (np.abs(x * .5 - y / .33 * .5) < .022) & (y < .33)
    return rgb('#5F574B') * (1 + noise(9, 1.8, 6, 160) * .14)[..., None], m_.astype(float)
D.tanim('e12-kafes', kafes12, None, rough=.95, alfa=(512, 256, 128))
def uv(t, a=0., b=1., c=0., d=1.):
    """t gözünün (a..b, c..d) parçası."""
    p = .006; X, Y = (t % 2) / 2 + p, (t // 2) / 2 + p; s = .5 - 2 * p; return [(X + s * a, Y + s * c), (X + s * b, Y + s * c), (X + s * b, Y + s * d), (X + s * a, Y + s * d)]
def oda(m, x0, x1, y0, y1, z0, z1, t, zem='zemin', tavan='tahta', ton=1.):
    """Dükkân gözünün içi (yuz çerçevesi: u, derinlik, kot): arkada raf dokusu, yanlarda düz sıva; ağızdan arkaya ton biraz düşer."""
    m.poly([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], 'raf12', uv(t), ton=ton)
    m.poly([(x0, y0, z0), (x0, y1, z0), (x0, y1, z1), (x0, y0, z1)], 'raf12', uv(3, 1, 0), ton=ton * .78); m.poly([(x1, y1, z0), (x1, y0, z0), (x1, y0, z1), (x1, y1, z1)], 'raf12', uv(3), ton=ton * .78)
    m.poly([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)], zem, ton=ton * .85); m.poly([(x0, y1, z1), (x1, y1, z1), (x1, y0, z1), (x0, y0, z1)], tavan, ton=ton * .45)
def rulo(m, x, y, z, L, r, mat, ton, n=5):
    """Derinliğe yatık kumaş topu: önde alın, üstte yarım silindir."""
    from math import cos, sin, pi
    P = [(x - r * cos(pi * (i * 1.3 / n - .15)), z + r + r * sin(pi * (i * 1.3 / n - .15))) for i in range(n + 1)]; u = m.r.uniform(0, 2)
    m.poly([(a, y, b) for a, b in P[::-1]], mat, ton=tuple(k * .72 for k in ton))
    for (a, b), (c, d) in zip(P, P[1:]): m.poly([(a, y, b), (c, y, d), (c, y + L, d), (a, y + L, b)][::-1], mat, [(u, 0), (u + .1, 0), (u + .1, L), (u, L)][::-1], ton=ton)
RENK = ((1.0, .95, .84), (.78, .42, .34), (.55, .62, .50), (.92, .74, .48), (.48, .54, .62), (.95, .90, .80))
def dolgu(m, E, a, b, tur, z=.03, derin=2.3, sik=2, tohum=1):
    """Gözün önündeki gerçek mal. a-b: ağzın iki ucu; sik: 2 tam, 1 az, 0 yok."""
    import random; r = random.Random(tohum); w = b - a
    if m.lod or not sik: return
    if tur == 'kap':
        X = a + .25
        for i in range(max(2, min(4, round(w / .62)))) if sik > 1 else range(2): E.kap(m, X, .95 + r.uniform(-.1, .12) + .25 * (i % 2), z, r.uniform(.72, .95), ('amfora', 'genis', 'amfora')[i % 3], 5, kulp=False); X += r.uniform(.46, .60)
        if sik > 1: E.kap(m, b - .3, 1.5, z, .8, 'pithos', 5, kulp=False)
    elif tur in ('kumas', 'ekmek'):
        t0, t1 = a + .15, a + .15 + min(1.5, w * .6); E.kutu(m, t0, .75, z + .62, t1, 1.35, z + .70, 'tahta', yok='a')
        for x in (t0 + .08, t1 - .08): E.kutu(m, x - .04, .80, z, x + .04, .88, z + .62, 'ahsap', yok='aub')
        if tur == 'kumas':
            X = t0 + .14
            while X < t1 - .12: q = r.uniform(.075, .10); rulo(m, X, .78, z + .70, .5, q, 'bez' if r.random() < .5 else 'yun', r.choice(RENK), 4); X += 2.1 * q + .01
            if sik > 1: rulo(m, (t0 + t1) / 2 - .06, .80, z + .86, .46, .085, 'yun', r.choice(RENK), 4); E.kutu(m, b - .75, 1.2, z, b - .2, 1.6, z + .42, 'bez', yok='ba', ton=r.choice(RENK))
        else:
            for i in range(3 if sik > 1 else 2): E.sepet(m, t0 + .28 + .46 * i, 1.05, z + .70, .19, .13, 'ekmek' if 'ekmek' in m.over else 'zemin', n=6)
            if sik > 1: E.cuval(m, b - .42, 1.25, z, .24, .55, n=6)
    elif tur == 'yapi':
        for i in range(3): h = r.uniform(.20, .34); E.kutu(m, a + .2 + .42 * i, 1.0 + .1 * (i % 2), z, a + .55 + .42 * i, 1.5, z + h, ('mermer', 'tugla', 'mermer')[i], yok='ba', ton=r.uniform(.85, 1.05))
        for i in range(4 if sik > 1 else 2): u = b - .3 - .16 * i; E.kiris(m, (u, .85, z), (u + r.uniform(-.08, .08), derin - .05, z + 2.1 + r.uniform(-.2, .2)), .13, .05, 'ahsap', uc=False, ton=r.uniform(.85, 1.15))
        if sik > 1: E.kutu(m, a + .22, 1.02, z + .30, a + .5, 1.45, z + .52, 'tugla', yok='ba')
def kapak(m, E, a, b, z0, z1, sol=True, oran=.5):
    """Yarı kapalı tahta kapak: ağzın bir yanını örten üç dört dikey tahta ve iki kuşak."""
    if m.lod: return
    w = (b - a) * oran; x0 = a if sol else b - w; n = max(2, round(w / .34))
    for i in range(n): u, v = x0 + w * i / n, x0 + w * (i + 1) / n - .012; h = z1 - m.r.uniform(.02, .07); m.poly([(u, .10, z0), (v, .10, z0), (v, .10, h), (u, .10, h)], 'tahta', ton=m.r.uniform(.8, 1.1))
    for z in (z0 + .45, z1 - .55): E.kutu(m, x0, .065, z, x0 + w - .01, .10, z + .11, 'ahsap', yok='alr')
    e = x0 + w - .012 if sol else x0; P = [(e, .10, z0), (e, .16, z0), (e, .16, z1 - .05), (e, .10, z1 - .05)]; m.poly(P if sol else P[::-1], 'ahsap', ton=.6)
