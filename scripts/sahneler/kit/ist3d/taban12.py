"""V12 avlu tabanı ve kapı önü seti: jilet gibi dikdörtgen levha yerine köşesi eğik, kenarı oynak zemin; çevresinde yere eriyen otlu taşlı toprak
kenarı (alfa kesmeli) ve yamaçta görünen moloz istinat duvarı.
    taban12.taban(m, x0, y0, x1, y1, z=.03, mat='zemin', etek='moloz', acik='gdbk')     acik: hangi kenar açıkta (g güney/-Y, d doğu, k kuzey, b batı)"""
import random
from . import dokular as D
GEN, BOY, IC = .40, 2.4, .18      # IC: açık kenarda levha bu kadar içeri çekilir; toprak saçağı verilen dikdörtgeni en çok GEN - IC = 22 cm aşar (çeşit izinin payı 25 cm)
def kenar12(renk='#8A7C60', ot='#62693F', tas='#A19A88', seed=31, **k):
    """u kenar boyunca (2,4 m döşenir), v 0 tabanda, 1 dışarıda: içeride sıkışmış toprak, dışarıda parçalanan toprak dili, gömülü taş ve ot öbeği."""
    import numpy as np
    n = D.noise; N = n(seed, 1.5, 1, 200).shape[0]; yy, xx = np.indices((N, N)); v = (N - .5 - yy) / N; u = (xx + .5) / N
    a = n(seed, 1.7, 2, 90, aniso=(1, 3)); b = n(seed + 1, 1.1, 8, 220, aniso=(1, 3)); toprak = v < .50 + a * .13 + b * .07
    c = D.rgb(renk) * (1 + n(seed + 2, 1.7, 2, 200) * .10 + b * .05)[..., None]; r = np.random.default_rng(seed); al = toprak.copy()
    for _ in range(26):                                                        # gömülü taşlar: içeride sık, dışarıda tek tük
        cu, cv, ru = r.uniform(), r.uniform(.05, .82) ** 1.2, r.uniform(.012, .034); rv = ru * BOY / GEN * r.uniform(.6, .95); du = (u - cu + .5) % 1 - .5; an = r.uniform(-.5, .5)
        q = ((du + an * (v - cv) * GEN / BOY) / ru) ** 2 + ((v - cv) / rv) ** 2 + a * .10; ic = q < 1; g = np.clip(1.12 - q * .30 + (v - cv) / rv * .12, .6, 1.2)
        c[ic] = (D.rgb(tas) * r.uniform(.8, 1.1) * g[..., None] * (1 + b * .05)[..., None])[ic]; al |= ic; e = (q >= 1) & (q < 1.35) & toprak; c[e] *= .66
    for _ in range(34):                                                        # ot: kökten dışarı yelpaze saplar
        cu, cv = r.uniform(), r.uniform(.25, .80); to = D.rgb(ot) * r.uniform(.75, 1.25)
        for _ in range(9):
            L, w, eg = r.uniform(.10, .24), r.uniform(.0016, .0030), r.uniform(-.07, .07); t = (v - cv) / L; du = (u - cu - eg * np.clip(t, 0, 1) ** 1.5 + .5) % 1 - .5; s = (t > 0) & (t < 1) & (np.abs(du) < w * (1.15 - t)); c[s] = to * r.uniform(.8, 1.25); al |= s
    al[v > .985] = False; return np.clip(c, 0, 1), al.astype(float)
D.tanim('e12-kenar', kenar12, None, rough=.97, alfa=(512, 256, 128))
def taban(m, x0, y0, x1, y1, z=.03, mat='zemin', etek='moloz', acik='gdbk', dip=1.1, kes=(.3, .5), oynak=.10, renk=None):
    """Zemin levhası. Uzak düzeyde düz dikdörtgen. acik olmayan kenar düz kalır (duvara dayanır)."""
    if m.lod == 2: m.poly([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], mat); return
    ic = min(IC, (x1 - x0) * .12, (y1 - y0) * .12); gn = ic + GEN - IC; x0, x1, y0, y1 = x0 + ic * ('b' in acik), x1 - ic * ('d' in acik), y0 + ic * ('g' in acik), y1 - ic * ('k' in acik)
    r = random.Random(int(abs(x0 * 131 + y0 * 57 + x1 * 23 + y1 * 7) * 100)); m.over.setdefault('kenar12', ('e12-kenar', dict(renk=renk) if renk else {})); K = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; A = [k in acik for k in 'gdkb']; ad = 1.3 if m.lod == 0 else 3.4
    kk = min(1., min(x1 - x0, y1 - y0) / 1.6); C = [(r.uniform(*kes) * kk, r.uniform(*kes) * kk) if A[i - 1] and A[i] else (0, 0) for i in range(4)]; P = []      # P: (nokta, bu noktadan sonraki kenar açık mı)
    for i in range(4):
        a, b = K[i], K[(i + 1) % 4]; L = abs(b[0] - a[0]) + abs(b[1] - a[1]); t = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (t[1], -t[0]); s, e = C[i][1], L - C[(i + 1) % 4][0]; k = max(1, round((e - s) / ad)) if A[i] else 1; o = min(oynak, (y1 - y0) * .10, (x1 - x0) * .10)
        for j in range(k + 1):
            u = s + (e - s) * j / k; h = r.uniform(-o, o * .3) if A[i] and 0 < j < k else 0.; q = (a[0] + t[0] * u + n[0] * h, a[1] + t[1] * u + n[1] * h)
            if P and abs(P[-1][0][0] - q[0]) + abs(P[-1][0][1] - q[1]) < 1e-3: P[-1] = (P[-1][0], A[i]); continue
            P.append((q, A[i] if j < k else A[i] and A[(i + 1) % 4]))
    if abs(P[-1][0][0] - P[0][0][0]) + abs(P[-1][0][1] - P[0][0][1]) < 1e-3: P.pop()
    N = len(P); o_ = ((x0 + x1) / 2, (y0 + y1) / 2)
    if m.lod: m.poly([(*p, z) for p, _ in P], mat)
    else: [m.poly([(*o_, z + .012), (*P[i][0], z), (*P[(i + 1) % N][0], z)], mat) for i in range(N)] if N > 6 else m.poly([(*p, z) for p, _ in P], mat)
    def nor(i):                                                                # köşede iki komşu kenarın dışa bakan ortası
        S = [0., 0.]
        for a, b, g in ((P[i - 1][0], P[i][0], P[i - 1][1]), (P[i][0], P[(i + 1) % N][0], P[i][1])):
            if not g: continue
            L = ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** .5 or 1; S[0] += (b[1] - a[1]) / L; S[1] -= (b[0] - a[0]) / L
        L = (S[0] ** 2 + S[1] ** 2) ** .5 or 1; return S[0] / L, S[1] / L
    G = [nor(i) for i in range(N)]; u = r.uniform(0, 1)
    for i in range(N):
        (a, g), b = P[i], P[(i + 1) % N][0]; L = ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** .5
        if not g or L < .02: continue
        A_, B_ = [(p[0] + q[0] * gn, p[1] + q[1] * gn) for p, q in ((a, G[i]), (b, G[(i + 1) % N]))]; du = L / BOY
        m.poly([(*a, -dip), (*b, -dip), (*b, z), (*a, z)], etek); m.poly([(*A_, .006), (*B_, .006), (*b, z + .004), (*a, z + .004)], 'kenar12', [(u, 1), (u + du, 1), (u + du, 0), (u, 0)]); u += du
