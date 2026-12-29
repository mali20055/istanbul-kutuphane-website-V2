"""ist3d.v9: V9 bitirme katmanı (dört dönem). Kurulmuş M ağına en sonda uygulanır, eski modelleri etkilemez.

    asindir(m, ('siva', 'tas', 'kap'))   duvar dibi: yerden 0,2 ve 0,7 m'de böler, dipteki köşeleri kir ve nem rengine boyar (doku ve malzeme eklemez)
    yasla(m, ('mermer',), f)                yüzü ızgaraya böler, köşe tonunu f(x, y, z, n) ile çarpar: akıntı, yosun, kireç (doku ve malzeme eklemez)
    tek(m)                               renk çarpanlı takma adları tek malzemede toplar (çarpan köşe rengine geçer), düğümleri birleştirir: çizim çağrısı = malzeme sayısı
"""
import math
from mathutils import Vector, noise as mn
from .dokular import rgb
_lin = lambda c: tuple(float(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c)
def _uc(t): return t if isinstance(t, tuple) else (t, t, t)
def _carp(a, b): a, b = _uc(a), _uc(b); return tuple(x * y for x, y in zip(a, b))
def _nor(Q):
    n = Vector((0, 0, 0))
    for i in range(1, len(Q) - 1): n += (Q[i] - Q[0]).cross(Q[i + 1] - Q[0])
    return n.normalized() if n.length > 1e-9 else n
def _kes(Q, U, h, e=2):
    """Dışbükey yüzü e ekseninde h düzleminde böler: (alt, üst); her biri (noktalar, uv)."""
    A, B = ([], []), ([], [])
    for i in range(len(Q)):
        p, q, u, v = Q[i], Q[(i + 1) % len(Q)], U[i], U[(i + 1) % len(Q)]
        if p[e] <= h: A[0].append(p); A[1].append(u)
        if p[e] >= h: B[0].append(p); B[1].append(u)
        if (p[e] - h) * (q[e] - h) < -1e-10: t = (h - p[e]) / (q[e] - p[e]); r = p.lerp(q, t); w = (u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t); [X[0].append(r) or X[1].append(w) for X in (A, B)]
    return [X for X in (A, B) if len(X[0]) > 2]
def yasla(m, mats, f, adim=.3, parca=None):
    """Yakında yüzleri x, y, z'de `adim` ızgarasına böler ve her köşeyi f(x, y, z, normal) çarpanıyla (sayı ya da RGB) boyar; ortada bölmeden boyar, uzakta dokunmaz."""
    if m.lod == 2: return
    for part, F in m.parts.items():
        if parca and part not in parca: continue
        Y, oz = [], {}
        for fi, (Q, mat, uv, t0) in enumerate(F):
            o = m.ozel.pop((part, fi), None)
            if mat not in mats or (o and o[0]) or len(Q) > 6:
                if o: oz[len(Y)] = o
                Y.append((Q, mat, uv, t0)); continue
            n = _nor(Q); eski = o[1] if o and o[1] else None; P = [(Q, list(uv))]
            if m.lod == 0 and not eski:
                for e in range(3):
                    a, b = min(p[e] for p in Q), max(p[e] for p in Q); k = int((b - a) / adim)
                    for i in range(1, k + 1): P = [r for q, u in P for r in _kes(q, u, a + (b - a) * i / (k + 1), e)]
            for q, u in P: oz[len(Y)] = (None, [_carp(eski[i] if eski else t0, f(p.x, p.y, p.z, n)) for i, p in enumerate(q)]); Y.append((q, mat, u, t0))
        m.parts[part] = Y
        for i, o in oz.items(): m.ozel[(part, i)] = o
def asindir(m, mats, z0=0., kat=((.18, .74), (.70, 1.)), dip=.46, renk=(1., .97, .86), oyna=.16, tohum=0.):
    """Dik duvar yüzlerinin dibini koyultur. kat: ((kot, ton), ...) yukarı doğru; dip: z0'daki ton. Yalnız yakın ve orta düzey; ortada bölmeden boyar."""
    if m.lod == 2: return
    K = [(z0 + a, t) for a, t in kat]
    def ton(p, t0):
        g = mn.noise(Vector((p.x * .9 + tohum, p.y * .9, tohum * 3.1))) * oyna; z = p.z - g * 1.2; a, ta = z0, dip
        if z <= z0: t = dip
        else:
            t = 1.
            for b, tb in K:
                if z <= b: t = ta + (tb - ta) * (z - a) / (b - a); break
                a, ta = b, tb
        return _carp(t0, tuple(t * (r + (1 - r) * t) for r in renk))
    for part, F in m.parts.items():
        Y = []; oz = {}
        for fi, (Q, mat, uv, t0) in enumerate(F):
            o = m.ozel.pop((part, fi), None)
            if mat not in mats or o or len(Q) > 6 or min(p.z for p in Q) > K[-1][0] + .2 or abs(_nor(Q).z) > .5:
                if o: oz[len(Y)] = o
                Y.append((Q, mat, uv, t0)); continue
            P = [(Q, list(uv))]
            if m.lod == 0:
                for h, _ in K: P = [r for q, u in P for r in _kes(q, u, h)]
            for q, u in P: oz[len(Y)] = (None, [ton(p, t0) for p in q]); Y.append((q, mat, u, t0))
        m.parts[part] = Y
        for i, o in oz.items(): m.ozel[(part, i)] = o
def tek(m, ad='govde', ayri=()):
    """Aynı dokuyu paylaşan takma adları birleştirir. ayri: düğümü ayrı kalacak parçalar."""
    grup = {}; ae = {}
    def bul(mat):
        if mat in ae: return ae[mat]
        d, kw = m.over.get(mat, (mat, {})); kw = dict(kw); c = kw.pop('carpan', None); k = (d, tuple(sorted((a, str(b)) for a, b in kw.items()))); y = grup.get(k)
        if y is None: y = grup[k] = f'k9-{d}' if c else mat; m.over[y] = (d, kw)
        ae[mat] = (y, _lin(rgb(c)) if c else None); return ae[mat]
    E, oz = m.parts, m.ozel; m.parts, m.ozel = {}, {}
    for part, F in E.items():
        y = part if part in ayri else ad; H = m.parts.setdefault(y, [])
        for fi, (Q, mat, uv, t) in enumerate(F):
            n, c = bul(mat); o = oz.get((part, fi))
            if o: m.ozel[(y, len(H))] = (o[0], [_carp(q, c) for q in o[1]] if o[1] and c else o[1])
            H.append((Q, n, uv, _carp(t, c) if c else t))
