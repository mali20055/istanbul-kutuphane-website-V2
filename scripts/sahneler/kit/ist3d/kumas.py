"""Örtü ve yastık: seyrek kumaş benzetimini yumuşatan Loop bölmesi, yuvarlak kenarlı yassı kumaş."""
import math
from math import cos, sin, pi
import numpy as np
TAU = 2 * pi

def bol(d, kiris=.0):
    """Loop bölmesi: kumaş benzetiminin seyrek üçgenleri dörde bölünür, tepeler yumuşar; kenar çizgisi korunur. kiris: ince kırışık genliği (m)."""
    V = np.array(d['v'], float); A = np.array(d['ao'], float); F = d['f']; E = {}; K = {}
    for f in F:
        for i in range(3): a, b, c = f[i], f[(i + 1) % 3], f[(i + 2) % 3]; E.setdefault((min(a, b), max(a, b)), []).append(c)
    n = len(V); kom = [[] for _ in range(n)]; uc = [[] for _ in range(n)]
    for (a, b), k in E.items():
        kom[a].append(b); kom[b].append(a)
        if len(k) == 1: uc[a].append(b); uc[b].append(a)
    Y = np.empty_like(V)
    for i in range(n):
        if len(uc[i]) == 2: Y[i] = .75 * V[i] + .125 * (V[uc[i][0]] + V[uc[i][1]])
        elif uc[i] or not kom[i]: Y[i] = V[i]
        else: k = len(kom[i]); b = 3 / 16 if k == 3 else 3 / (8 * k); Y[i] = (1 - k * b) * V[i] + b * V[kom[i]].sum(0)
    O, AO = [], []
    for (a, b), k in E.items():
        K[a, b] = n + len(O); O.append((V[a] + V[b]) / 2 if len(k) != 2 else .375 * (V[a] + V[b]) + .125 * (V[k[0]] + V[k[1]])); AO.append((A[a] + A[b]) / 2)
    W = np.vstack([Y, O]); AA = np.concatenate([A, AO]); g = lambda a, b: K[min(a, b), max(a, b)]; FF, UU = [], []
    for f, u in zip(F, d['u']):
        a, b, c = f; x, y, z = g(a, b), g(b, c), g(c, a); u = [np.array(q, float) for q in u]; ux, uy, uz = (u[0] + u[1]) / 2, (u[1] + u[2]) / 2, (u[2] + u[0]) / 2
        FF += [(a, x, z), (x, b, y), (z, y, c), (x, y, z)]; UU += [(u[0], ux, uz), (ux, u[1], uy), (uz, uy, u[2]), (ux, uy, uz)]
    if kiris: W[:, 2] += kiris * np.sin(W[:, 1] * 34 + 3 * np.sin(W[:, 0] * 9)) * np.sin(W[:, 0] * 21 + 2 * np.sin(W[:, 1] * 7)) * np.clip((W[:, 2] - .12) * 8, 0, 1)
    return dict(v=W.tolist(), f=FF, u=UU, ao=AA.tolist())

def yassi(m, cx, cy, z, w, d, h, c, r=.03, don=0, eg=0., mat='kumas', kat=lambda c, k: c):
    """Katlanmış kumaş, yastık: yuvarlak kenarlı, ortası basık, kenarı kırışık."""
    n, R = ((28, ((.90, 0), (.985, .16), (1., .42), (.985, .70), (.93, .90), (.78, 1.), (.5, .97), (.22, .93))), (14, ((.92, 0), (1., .4), (.94, .88), (.6, .98))), (8, ((.95, 0), (1., .6), (.75, .98))))[m.lod]
    fz = cx * 7 + cy * 5 + w * 31
    with m.at(cx, cy, z, don):
        L = []
        for k, zz in R:
            H = []
            for i in range(n):
                t = TAU * (i + .5) / n; C, S = cos(t), sin(t); e = .34; x = math.copysign(abs(C) ** e, C) * w / 2; y = math.copysign(abs(S) ** e, S) * d / 2
                q = 1 - (1 - k) * (.55 if k > .8 else .8); b = .006 * sin(3 * t + fz) * sin(zz * 9 + fz); x, y = x * (1 - (1 - q) * .8) * (k if k < .8 else 1), y * q * (k if k < .8 else 1); x += b; y += b
                H.append((x, y, h * zz + eg * y + .05 * h * sin(2 * t + fz) * min(1, zz * 2)))
            L.append(H)
        for a, (p, q) in enumerate(zip(L, L[1:])):
            for i in range(n): j = (i + 1) % n; m.poly([p[i], p[j], q[j], q[i]], mat, ton=kat(c, .5 if a == 0 else .85 if a == 1 else 1))
        M_ = tuple(sum(v[a] for v in L[-1]) / n for a in range(3)); [m.poly([L[-1][i], L[-1][(i + 1) % n], M_], mat, ton=c) for i in range(n)]
