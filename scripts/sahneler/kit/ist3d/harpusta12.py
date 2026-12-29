"""ist3d.harpusta12: bahçe ve avlu duvarının kiremit başlığı (V12).

Duvarın üstü başlığın altına kadar çıkar (arada gök görünmez); saçakta düz üçgen diş yerine kalınlığı görünen yarım yuvarlak kapak kiremitleri vardır.
Yakında tek tek kiremit, orta ve uzak düzeyde aynı eğimde düz levha."""
import math
from math import cos, sin
from mathutils import Vector

def kapak_sirasi(m, a, b, c, d_, yon, mat, r, adim=.19, w=.150, ch=.062, n=6):
    """Harpuştanın kapak kiremitleri (V12): saçaktan sırta tek boy, yarım yuvarlak (6 dilim), ağzında kalınlığı görünür. a-b saçak, c-d_ sırt; yon: -1 ön, +1 arka yüz."""
    A, B, C, E = map(Vector, (a, b, c, d_)); L = (B - A).length; N = max(1, round(L / adim)); Y = lambda q, e: A.lerp(B, q).lerp(E.lerp(C, q), e); t = (B - A).normalized(); up = (E - A).normalized(); no = t.cross(up); no = no if no.z > 0 else -no
    for i in range(N):
        q = (i + .5) / N; j = r.uniform(-.010, .010); k0 = r.uniform(.030, .058); tn = max(.66, min(1.18, r.gauss(.96, .09))); T0, T1 = (tn * 1.05, tn, tn * .97), (tn * .80, tn * .76, tn * .73); o = Y(q, 0) + t * j - up * k0 + no * .010; p = Y(q, 1) + t * (j * .4) + no * .004; g = (p - o).length; u = r.uniform(0, 3)
        S = [(-cos(math.pi * v / n), sin(math.pi * v / n)) for v in range(n + 1)]; M0 = [o + t * (x * w / 2) + no * (y * ch - .012) for x, y in S]; M1 = [p + t * (x * w * .43) + no * (y * ch * .8 - .012) for x, y in S]; I = [o + up * .004 + t * (x * w * .38) + no * (y * ch * .74 - .012) for x, y in S]; N_ = [(t * x + no * max(.12, y)).normalized() for x, y in S]; X = [.05 + .15 * v / n for v in range(n + 1)]
        for v in range(n):
            Q, U, W, F = [M0[v], M0[v + 1], M1[v + 1], M1[v]], [(u + X[v], 0), (u + X[v + 1], 0), (u + X[v + 1], g), (u + X[v], g)], [N_[v], N_[v + 1], N_[v + 1], N_[v]], [T0, T0, T1, T1]; R = [I[v], I[v + 1], M0[v + 1], M0[v]]
            if yon > 0: Q, U, W, F, R = Q[::-1], U[::-1], W[::-1], F[::-1], R[::-1]
            m.kart(Q, mat, U, W, F); m.poly(R, mat, [(u, .02), (u + .02, .02), (u + .02, .04), (u, .04)], ton=tn * .74)
        m.poly(I if yon > 0 else I[::-1], mat, [(u, .1)] * (n + 1), ton=.16)
def harpusta(m, x0, x1, y0, y1, z, mat='kiremit', harc='duvar', s=.11, y=.16, n=6, adim=.19, arka=True, r=None, uc=True, sboy=.40):
    """X boyunca duvar başlığı: y0-y1 duvarın iki yüzü, z duvar üstü. Harç yatağı duvarın içinden başlar."""
    import random; r = r or random.Random(m.rng.randrange(1 << 30)); c = (y0 + y1) / 2; a, b = y0 - s, y1 + s; l = m.lod; e = .02
    for d, w in ((-1, a), (1, b)):
        P = [(x0, w, z), (x1, w, z), (x1, c, z + y), (x0, c, z + y)]; g = math.hypot(w - c, y); uv = [(x0, 0), (x1, 0), (x1, g), (x0, g)]; m.poly(P if d < 0 else P[::-1], mat, uv if d < 0 else uv[::-1], ton=.9 if l == 0 else 1.)
        if l < 2: A = [(x0, w, z - .045), (x1, w, z - .045), (x1, w, z), (x0, w, z)]; m.poly(A if d < 0 else A[::-1], harc, ton=.62)
        if l == 0 and (d < 0 or arka): kapak_sirasi(m, *P, d, mat, r, adim, n=n if d < 0 else 4)
    if l == 2: return
    m.poly([(x0, b, z - .045), (x1, b, z - .045), (x1, a, z - .045), (x0, a, z - .045)], harc, ton=.55)
    if uc:
        for x, k in ((x0, -1), (x1, 1)): P = [(x, a, z - .045), (x, b, z - .045), (x, b, z), (x, c, z + y), (x, a, z)]; m.poly(P if k > 0 else P[::-1], harc, ton=.8)
    if l == 0:                                                                   # sırt: üst üste binen kapaklar
        N = max(1, round((x1 - x0) / sboy)); g = (x1 - x0) / N; K = [(-.105, -.02), (-.065, .055), (.065, .055), (.105, -.02)]
        for i in range(N):
            u0, u1 = x0 + i * g - (.035 if i else 0), x0 + (i + 1) * g; tn = max(.7, min(1.15, r.gauss(.95, .08))); j = r.uniform(-.008, .008); o = r.uniform(0, 2)
            for (p, h), (q, k) in zip(K, K[1:]): m.poly([(u0, c + q + j, z + y + k + .014), (u0, c + p + j, z + y + h + .014), (u1, c + p * .9, z + y + h), (u1, c + q * .9, z + y + k)], mat, [(.13, o), (.07, o), (.07, o + g), (.13, o + g)], ton=tn)
            m.poly([(u0, c + p + j, z + y + h + .014) for p, h in K][::-1], mat, [(.1, o)] * 4, ton=.4)
