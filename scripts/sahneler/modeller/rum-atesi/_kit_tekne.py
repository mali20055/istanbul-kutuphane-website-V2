"""Tekne kiti, ~MÖ 340: istasyon eğrilerinden örülen gövde (kayık, yük gemisi, savaş gemisi), kürek, yelken, göz.
Eksen: baş -Y (glTF'de +Z), kıç +Y, +X iskele, z = 0 yüklü su hattı, orijin su hattının ortası."""
from _kit_doku import *

def _n(*a): return np.clip(.5 + .17 * D.noise(*a), 0, 1)
# ── dokular ──────────────────────────────────────────────────────────────────
def _borda(w=2.4, h=.96, renk='#2A241E', eski='#5A4430', asinma=.35, sira=.16, derz=.5, **k):
    """Boyuna kaplama tahtası: u boyunca damar, v boyunca sıra; ziftin altından eski ahşap görünür."""
    n = D.N; yy, xx = np.indices((n, n)) / n; r = np.random.default_rng(11); s = max(1, round(h / sira)); i = np.floor(yy * s).astype(int) % s; f = yy * s % 1; ton = r.uniform(-1, 1, s)[i]
    kay = r.random(s)[i]; ek = np.abs((xx + kay) % .5 - .25) * w; d = np.maximum(np.clip(1 - np.minimum(f, 1 - f) * sira / .007, 0, 1), np.clip(1 - ek / .005, 0, 1) * .8)
    dam = _n(5, 4, 2, 64); le = _n(7, 4, 3, 5); a = np.clip((le - .5) * 1.6 + (dam - .5) * 1.1 + .22, 0, 1) * asinma * 1.6
    c = D.rgb(renk) * (1 + .13 * ton + .22 * (dam - .5))[..., None]; c = c + (D.rgb(eski) - c) * np.clip(a, 0, 1)[..., None]
    return np.clip(c * (1 - .45 * derz * 2 * d)[..., None], 0, 1), .004 * (1 - d) + .0012 * dam
D.tanim('borda-t', _borda, (2.4, .96))
def _yelken(w=2., h=2., renk='#D8CDB4', dikis=1., **k):
    n = D.N; yy, xx = np.indices((n, n)) / n; le = _n(3, 4, 2, 3); ip = _n(5, 1, 40, 90); f = (xx * w / dikis) % 1; d = np.clip(1 - np.minimum(f, 1 - f) * dikis / .02, 0, 1); f2 = (yy * h / dikis) % 1; d2 = np.clip(1 - np.minimum(f2, 1 - f2) * dikis / .014, 0, 1)
    return np.clip(D.rgb(renk) * (.86 + .2 * le + .06 * ip)[..., None] * (1 - .20 * np.maximum(d, d2 * .8))[..., None], 0, 1), .003 * np.maximum(d, d2) + .0006 * ip
D.tanim('yelken-t', _yelken, (2., 2.))
TEKNE_MALZ = {'zift': ('borda-t', {}), 'zift-ince': ('borda-t', dict(sira=.12)), 'ic-ahsap': ('borda-t', dict(renk='#6B4E31', eski='#8A7050', asinma=.3)), 'guverte': ('borda-t', dict(renk='#7A5C3C', eski='#9A8160', asinma=.35, sira=.19)),
              'kupeste': ('borda-t', dict(renk='#5E4329', eski='#7A5C3C', sira=.24)), 'kurek': ('ahsap', dict(renk='#7A5A38')), 'direk': ('ahsap', dict(renk='#6B4E31')), 'bodos': ('duz-renk', dict(renk='#2E2620', leke=.2)), 'miltos': ('borda-t', dict(renk='#8E3A28', eski='#6A3024', asinma=.25)),
              'mavi': ('duz-renk', dict(renk='#2A3550')), 'goz-ak': ('duz-renk', dict(renk='#E8DCC0')), 'goz-kara': ('duz-renk', dict(renk='#1E1B18')), 'tunc': ('duz-renk', dict(renk='#8A5A2B', rough=.38, metal=.8)), 'yelken': ('yelken-t', dict(iki_yuz=True)), 'ip': ('duz-renk', dict(renk='#A08C66')), 'ip2': ('duz-renk', dict(renk='#6E5E44', iki_yuz=True)),
              'deri': ('siva', dict(renk='#7B5A3A', leke=.12)), 'kursun': ('duz-renk', dict(renk='#8C8C88', leke=.2)), 'cuval': ('bez-kaba', {}), 'mantar': ('siva', dict(renk='#8A6A48')), 'ag': ('ag-doku', {})}
def tm(m, **ek): dm(m, **AMF_MALZ, **{**TEKNE_MALZ, **ek})

# ── gövde ────────────────────────────────────────────────────────────────────
class Govde:
    """Tablo satırı: (ys, yk, b, zs, zk, V, q) = küpeşte y'si, omurga y'si, yarı en, küpeşte kotu, omurga kotu, V'lik (0 yuvarlak, 1 V), bodoslama bombesi. Baştan kıça sıralı.
    t: 0 baş … 1 kıç; u: 0 küpeşte … 1 omurga."""
    def __init__(s, T, dolgun=.6, kadeh=0., wk=.04):
        s.a, s.g, s.wk = dolgun, kadeh, wk; T = np.array(T, float); y = T[:, 0]; tt = (y - y[0]) / (y[-1] - y[0]); s.t = np.linspace(0, 1, 201); s.C = np.stack([s._pchip(tt, T[:, i], s.t) for i in range(T.shape[1])], 1)
    @staticmethod
    def _pchip(x, y, X):
        h = np.diff(x); d = np.diff(y) / h; m = np.zeros(len(x)); m[0], m[-1] = d[0], d[-1]
        for i in range(1, len(x) - 1):
            if d[i - 1] * d[i] > 0: w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
        i = np.clip(np.searchsorted(x, X, 'right') - 1, 0, len(x) - 2); q = (X - x[i]) / h[i]
        return (1 + 2 * q) * (1 - q) ** 2 * y[i] + q * (1 - q) ** 2 * h[i] * m[i] + q * q * (3 - 2 * q) * y[i + 1] + q * q * (q - 1) * h[i] * m[i + 1]
    def c(s, t): return [float(np.interp(t, s.t, s.C[:, i])) for i in range(s.C.shape[1])]
    def p(s, t, u, yan=1, off=0.):
        ys, yk, b, zs, zk, V, q = s.c(t); th = u * pi / 2; co = max(0., cos(th)); X = (1 - V) * co ** s.a + V * (1 - u); Z = (1 - V) * (1 - sin(th)) + V * (1 - u)
        if s.g: X -= s.g * sin(pi * min(1., max(0., (u - .5) / .5))) * (1 - V)
        P = Vector((max(0, s.wk + (b - s.wk) * X) * yan, ys + (yk - ys) * (1 - Z) + q * sin(pi * u), zk + (zs - zk) * Z))
        return P + s.n(t, u, yan) * off if off else P
    def n(s, t, u, yan=1):
        e = 2e-3; t = min(1 - e, max(e, t)); u = min(1 - e, max(e, u)); a = s.p(t + e, u, 1) - s.p(t - e, u, 1); b = s.p(t, u + e, 1) - s.p(t, u - e, 1); n = b.cross(a).normalized()
        if n.x < 0: n = -n
        return Vector((n.x * yan, n.y, n.z))
    def u_z(s, t, z):
        a, b = 0., 1.
        for _ in range(24):
            c = (a + b) / 2
            if s.p(t, c).z > z: a = c
            else: b = c
        return (a + b) / 2
    def t_y(s, y, u=0.):
        a, b = 0., 1.
        for _ in range(24):
            c = (a + b) / 2
            if s.p(c, u).y < y: a = c
            else: b = c
        return (a + b) / 2
    def yer(s, y, z):
        """Verilen y, z'de dış yüz parametreleri (t, u)."""
        u = .5
        for _ in range(12): t = s.t_y(y, u); u = s.u_z(t, z)
        return t, u
def _q(m, P, mat, uv, yon):
    """Dörtgen; normali yon'a bakacak biçimde."""
    n = (P[2] - P[0]).cross(P[3] - P[1])
    if n.length < 1e-9: return
    if n.dot(yon) < 0: P, uv = P[::-1], uv[::-1]
    Q, U = [], []
    for p, w in zip(P, uv):
        if not Q or (p - Q[-1]).length > 1e-4: Q.append(p); U.append(w)
    if len(Q) > 1 and (Q[0] - Q[-1]).length < 1e-4: Q.pop(); U.pop()
    if len(Q) == 4 and abs((Q[1] - Q[0]).cross(Q[2] - Q[0]).normalized().dot((Q[2] - Q[0]).cross(Q[3] - Q[0]).normalized())) < .9995: m.poly(Q[:3], mat, U[:3]); m.poly([Q[0], Q[2], Q[3]], mat, [U[0], U[2], U[3]])
    elif len(Q) > 2: m.poly(Q, mat, U)
def _uf(G, t, z, alt=.86): return min(alt, G.u_z(t, z)) if z is not None else alt
def kabuk(m, G, nt=14, nu=6, mat='zift', ic='ic-ahsap', et=.045, t0=0., t1=1., u1=1., ic_u=.86, us=None, mats=None, kapak='kupeste', ts=None, z_ic=None):
    """Dış kaplama (+ iç yüz ve küpeşte kapağı). ts: istasyonlar; us: kuşak sınırları; mats(k): kuşak malzemesi; ic None ise iç yüz yok."""
    ts = ts if ts is not None else [t0 + (t1 - t0) * (.5 - .5 * cos(pi * i / nt)) * .55 + (t1 - t0) * i / nt * .45 for i in range(nt + 1)]; us = us or [u1 * i / nu for i in range(nu + 1)]; UT = us if callable(us) else (lambda t: us); us = UT(.5)
    for yan in (1, -1):
        R = [[G.p(t, u, yan) for u in UT(t)] for t in ts]; Y = [r[0].y for r in R]
        V = [0.]
        mid = R[len(R) // 2]
        for k in range(len(us) - 1): V.append(V[-1] + (mid[k + 1] - mid[k]).length)
        for i in range(len(ts) - 1):
            for k in range(len(us) - 1): _q(m, [R[i][k], R[i + 1][k], R[i + 1][k + 1], R[i][k + 1]], mats(k) if mats else mat, [(Y[i], -V[k]), (Y[i + 1], -V[k]), (Y[i + 1], -V[k + 1]), (Y[i], -V[k + 1])], G.n((ts[i] + ts[i + 1]) / 2, (us[k] + us[k + 1]) / 2, yan))
        if ic:
            ni = max(2, nu - 2) if z_ic is None else (3 if m.lod == 0 else 1); vs = [ic_u * k / ni for k in range(ni + 1)]; I = [[_ic(G, t, v / ic_u * _uf(G, t, z_ic, ic_u), yan, et) for v in vs] for t in ts]
            for i in range(len(ts) - 1):
                for k in range(len(vs) - 1): _q(m, [I[i][k], I[i + 1][k], I[i + 1][k + 1], I[i][k + 1]], ic, [(Y[i], -k * .3), (Y[i + 1], -k * .3), (Y[i + 1], -k * .3 - .3), (Y[i], -k * .3 - .3)], -G.n((ts[i] + ts[i + 1]) / 2, (vs[k] + vs[k + 1]) / 2, yan))
                if kapak: _q(m, [R[i][0], R[i + 1][0], I[i + 1][0], I[i][0]], kapak, [(Y[i], 0), (Y[i + 1], 0), (Y[i + 1], et), (Y[i], et)], Vector((0, 0, 1)))
    if ic and z_ic is None:                                                                         # iç taban
        for i in range(len(ts) - 1):
            a, b = _ic(G, ts[i], ic_u, 1, et), _ic(G, ts[i + 1], ic_u, 1, et); y = lambda p: Vector((-p.x, p.y, p.z)); _q(m, [a, b, y(b), y(a)], ic, [(p.y, p.x) for p in (a, b, y(b), y(a))], Vector((0, 0, 1)))
    return ts
def _ic(G, t, v, yan, et):
    p = G.p(t, v, 1); n = G.n(t, v, 1); q = p - n * et; q.x = max(.004, q.x); q.y = p.y
    if v == 0: q = Vector((max(.004, p.x - et), p.y, p.z))
    return Vector((q.x * yan, q.y, q.z))
def serit(m, G, t0, t1, ua, ub, mat, n=10, off=.02, kalin=True, yanlar=(1, -1), ts=None):
    """Kaplama üstüne oturan boyuna şerit (kuşak, boya bandı). ua/ub: sayı ya da f(t)."""
    f = lambda q, t: q(t) if callable(q) else q; ts = ts or [t0 + (t1 - t0) * i / n for i in range(n + 1)]
    for yan in yanlar:
        A = [G.p(t, f(ua, t), yan, off) for t in ts]; B = [G.p(t, f(ub, t), yan, off) for t in ts]; N = [G.n(t, (f(ua, t) + f(ub, t)) / 2, yan) for t in ts]
        for i in range(len(ts) - 1):
            h = (A[i] - B[i]).length; u = [(A[i].y, 0), (A[i + 1].y, 0), (A[i + 1].y, -h), (A[i].y, -h)]; _q(m, [A[i], A[i + 1], B[i + 1], B[i]], mat, u, N[i])
            if kalin:
                for K, w, y in ((A, ua, Vector((0, 0, 1))), (B, ub, Vector((0, 0, -1)))): a, b = G.p(ts[i], f(w, ts[i]), yan, -.01), G.p(ts[i + 1], f(w, ts[i + 1]), yan, -.01); _q(m, [K[i], K[i + 1], b, a], mat, u, y)
def sirt(m, P, w, d, mat, uc=True):
    """yz düzleminde eğri boyunca dikdörtgen kesitli parça (omurga, bodoslama, kıç kuyruğu). P: (y, z); w: yarı en; d: kalınlık (sayı ya da liste). Eğrinin solu dış yüzdür; d ona ters yöne iner."""
    P = [Vector((0, *p)) for p in P]; n = len(P); d = d if isinstance(d, (list, tuple)) else [d] * n; w = w if isinstance(w, (list, tuple)) else [w] * n; I = []
    for i in range(n): t = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized(); I.append(P[i] + Vector((0, -t.z, t.y)) * d[i])
    L = 0.; X = lambda p, x: Vector((x, p.y, p.z)); C = [(P[i] + I[i]) / 2 for i in range(n)]
    for i in range(n - 1):
        l = (P[i + 1] - P[i]).length; u = [(L, 0), (L + l, 0), (L + l, .1), (L, .1)]; c = (C[i] + C[i + 1]) / 2
        for A, s in ((P, 1), (I, -1)): _q(m, [X(A[i], -w[i]), X(A[i + 1], -w[i + 1]), X(A[i + 1], w[i + 1]), X(A[i], w[i])], mat, u, (A[i] + A[i + 1]) / 2 - c)
        for s in (1, -1): _q(m, [X(P[i], s * w[i]), X(P[i + 1], s * w[i + 1]), X(I[i + 1], s * w[i + 1]), X(I[i], s * w[i])], mat, u, Vector((s, 0, 0)))
        L += l
    if uc:
        for i, j in ((0, 1), (n - 1, n - 2)): _q(m, [X(P[i], -w[i]), X(P[i], w[i]), X(I[i], w[i]), X(I[i], -w[i])], mat, [(0, 0), (.1, 0), (.1, .1), (0, .1)], C[i] - C[j])
def goz(m, G, y, z, r=.12, yanlar=(1, -1), ust=0.):
    """Baş yanağında badem göz: ak, kırmızı çevre, bebek; gövde yüzeyine izdüşer."""
    if m.lod == 2: return
    for yan in yanlar:
        for mat, R, o, n, sq in ((('miltos2', 1.28, .010, 10, .62), ('goz-ak', 1., .016, 10, .60), ('goz-kara', .46, .022, 8, 1.)) if m.lod == 0 else (('goz-ak', 1., .02, 5, .7),)):
            o += ust; P = []
            for i in range(n): a = TAU * i / n; e = 1.45 if sq < 1 and i % (n // 2) == 0 else 1.; t, u = G.yer(y + r * R * e * cos(a), z + r * R * sq * sin(a)); P.append(G.p(t, u, yan, o))
            t, u = G.yer(y, z); N = G.n(t, u, yan); c = G.p(t, u, yan, o)
            for i in range(n): _q(m, [c, P[i], P[(i + 1) % n], P[(i + 1) % n]], mat, [(.05, .05)] * 4, N)

# ── donanım ──────────────────────────────────────────────────────────────────
def kurek(m, p, uc, ic=.0, r=.024, pala=(.12, .62), mat='kurek', n=4):
    """Kürek: p ıskarmoz noktası, uc pala ucu; ic: içeride kalan sap boyu. Pala dik durur."""
    p, uc = Vector(p), Vector(uc); d = (uc - p).normalized(); a = p - d * ic; L = (uc - a).length; k = uc - d * pala[1]; yan = d.cross(Vector((0, 0, 1))).normalized(); dik = yan.cross(d).normalized() * (pala[0] / 2)
    if m.lod: m.boru([a, uc], r * 1.4, mat, 3, False); return
    m.boru([a, k + d * .05], r, mat, n)
    g, t = pala[0] / 2, .011
    A = [k + dik * .35, k + d * pala[1] * .45 + dik, uc + dik * .9, uc - dik * .9, k + d * pala[1] * .45 - dik, k - dik * .35]
    for s in (1, -1): o = yan * s * t; Q = [q + o for q in A]; m.fill(Q if s < 0 else Q[::-1], mat, [((q - k).dot(dik) / (pala[0] / 2), (q - k).dot(d)) for q in (Q if s < 0 else Q[::-1])])
    for i in range(6): x, y_ = A[i], A[(i + 1) % 6]; _q(m, [x - yan * t, y_ - yan * t, y_ + yan * t, x + yan * t], mat, [(0, 0), (.3, 0), (.3, .02), (0, .02)], (x + y_) / 2 - (A[0] + A[3]) / 2)
def dumen(m, p, L, yan=0, egim=40, pala=(.2, .7), r=.03, disa=8):
    """Kıç dümen küreği: p bağlandığı nokta; geriye ve aşağı eğik; kısa sapı içeride."""
    e = radians(egim); s = radians(disa) * (1 if yan >= 0 else -1) * (1 if yan else 0); d = Vector((sin(s), cos(e), -sin(e))).normalized(); p = Vector(p); kurek(m, p, p + d * L * .72, L * .28, r, pala)
    if m.lod == 0: a = p - d * L * .24; m.boru([a, a + Vector((-.28 if yan > 0 else .28, 0, .02))], .016, 'kurek', 4)
def oturak(m, G, y, z, w=.2, et=.045, mat='ic-ahsap', dal=.0):
    t, u = G.yer(y, z); x = G.p(t, u).x - et * .6 - dal; m.box(-x, y - w / 2, z - .035, x, y + w / 2, z, mat)
def doseme(m, G, y0, y1, z=.06, n=8, et=.045, mat='ic-ahsap'):
    """Farş tahtası: su hattının hemen üstünde iç taban (deniz yüzeyi teknenin içinde görünmesin)."""
    if m.lod: n, et = 6, 0.
    Y = [y0 + (y1 - y0) * i / n for i in range(n + 1)]; X = [max(.01, G.p(*G.yer(y, z)).x - et * .5) for y in Y]
    for i in range(n): m.poly([(-X[i], Y[i], z), (X[i], Y[i], z), (X[i + 1], Y[i + 1], z), (-X[i + 1], Y[i + 1], z)], mat, [(Y[i], -X[i]), (Y[i], X[i]), (Y[i + 1], X[i + 1]), (Y[i + 1], -X[i + 1])])
def iskarmoz(m, G, y, yan):
    if m.lod: return
    t = G.t_y(y); p = G.p(t, 0); m.box(yan * (p.x - .03) - .014, y - .014, p.z - .02, yan * (p.x - .03) + .014, y + .014, p.z + .13, 'kurek')
def yelken(m, y, zs, w, h, sis=.22, n=(8, 6), dir_r=.05, mat='yelken', brail=8, ac=0.):
    """Kare yelken: seren zs kotunda, y direğin önü; rüzgâr kıçtan, başa (-Y) doğru şişer. ac: serenin yatay dönüşü (derece)."""
    if m.lod == 2:
        with m.at(0, y, 0, ac): P = [(-w / 2, 0, zs), (w / 2, 0, zs), (w / 2, -.1 * h, zs - h), (-w / 2, -.1 * h, zs - h)]; m.poly(P, mat)
        return
    nx, ny = n if m.lod == 0 else (3, 3)
    with m.at(0, y, 0, ac):
        f = lambda i, k: (lambda a, b: Vector(((a - .5) * w * (1 - .06 * sin(pi * b)), -.06 - sis * h * sin(pi * a) ** .8 * sin(pi * min(1, b * .86 + .04)) ** .8, zs - .06 - h * b + .10 * h * b * b * (1 - (2 * a - 1) ** 2))))(i / nx, k / ny)
        for i in range(nx):
            for k in range(ny): P = [f(i, k), f(i, k + 1), f(i + 1, k + 1), f(i + 1, k)]; _q(m, P, mat, [((p.x), p.z) for p in P], Vector((0, -1, 0)))
        m.boru([(-w / 2 - .3, 0, zs), (0, 0, zs + .03), (w / 2 + .3, 0, zs)], dir_r, 'direk', 6 if m.lod == 0 else 3)
        if m.lod == 0:
            for j in range(brail):                                                                   # yelken önünde toplama halatları
                a = round((j + .5) / brail * nx * 2) / nx / 2; q = [f(a * nx, k) + Vector((0, -.045 - .012 * h * .3, 0)) for k in range(0, ny + 1)]
                for A, B in zip(q, q[1:]): m.poly([A + Vector((-.011, 0, 0)), B + Vector((-.011, 0, 0)), B + Vector((.011, 0, 0)), A + Vector((.011, 0, 0))], 'ip2')
def yelken_sarili(m, y, zs, w, r=.13, dir_r=.05, ac=0.):
    """Serene toplanmış yelken: boğumlu bez rulo."""
    if m.lod == 2: return
    with m.at(0, y, 0, ac):
        m.boru([(-w / 2 - .3, 0, zs), (0, 0, zs + .03), (w / 2 + .3, 0, zs)], dir_r, 'direk', 6 if m.lod == 0 else 3); n = max(4, round(w / .55)) if m.lod == 0 else 2; K = 2 * n
        G = []
        for i in range(K + 1): x = -w / 2 + w * i / K; q = r * (.74 if i % 2 == 0 else 1.) * (.5 if i in (0, K) else 1); s = 6 if m.lod == 0 else 3; G.append([(x, -.04 + q * .9 * cos(TAU * (j + .5) / s), zs - dir_r - q * .9 + q * 1.15 * sin(TAU * (j + .5) / s)) for j in range(s)])
        m.loft(G, 'yelken', True, True)
def direk_dik(m, y, z0, z1, r=.07, egim=0.):
    """Direk; egim: tepesi başa doğru (derece). Tepe noktasını döndürür."""
    t = Vector((0, y - (z1 - z0) * tan(radians(egim)), z1)); n = (7, 3, 3)[m.lod]; a = Vector((0, y, z0))
    if m.lod < 2: m.loft([[c + Vector((q * cos(TAU * i / n), q * sin(TAU * i / n), 0)) for i in range(n)] for c, q in ((a, r), ((a + t) / 2, r * .92), (t, r * .6))], 'direk', True)
    else: m.loft([[c + Vector((r * 1.2 * cos(TAU * i / 3), r * 1.2 * sin(TAU * i / 3), 0)) for i in range(3)] for c in (a, t)], 'direk')
    return t
def ip(m, a, b, r=.012):
    if m.lod == 0: m.boru([Vector(a), Vector(b)], r, 'ip', 3, False)
    elif m.lod == 1 and r >= .015: m.boru([Vector(a), Vector(b)], r * 1.3, 'ip', 3, False)
def cuv(m, x, y, z, rot=0, s=1.):
    """Dolu tahıl çuvalı, yatık; ağzı bağlı (yerel +X)."""
    if m.lod == 2: return
    with m.at(x, y, z, rot, s):
        if m.lod: m.kutu(0, 0, 0, .82, .46, .26, 'cuval'); return
        n = 7; m.loft([[(px, c * cos(a) * (1.06 if sin(a) < 0 else 1), max(.0, .15 + h * sin(a))) for a in [TAU * (i + .5) / n for i in range(n)]] for px, c, h in ((-.45, .12, .07), (-.34, .245, .155), (.02, .26, .17), (.30, .22, .15), (.42, .06, .04), (.50, .09, .06))], 'cuval', True, True)
def tas_capa(m, x, y, z, s=1., rot=0):
    if m.lod: return
    with m.at(x, y, z, rot, s): m.kutu(0, 0, 0, .34, .26, .12, 'kaya'); m.torna([(.05, .121), (0, .1212)], 5, 'karanlik'); m.boru([(0, 0, .12), (.02, .05, .19), (.18, .12, .05), (.42, .05, .02)], .012, 'ip', 3)

def ag_yigini(m, x, y, z, w=1., d=.75, h=.3, mat='ag', n=8):
    """Toplanmış balık ağı: boğumlu yumuşak küme, mantar şamandıralar."""
    if m.lod == 2: return
    if m.lod: m.kutu(x, y, z, w * .8, d * .8, h * .8, mat); return
    r = m.rng
    with m.at(x, y, z):
        R = [[(q * w / 2 * cos(TAU * i / n) * r.uniform(.88, 1.1), q * d / 2 * sin(TAU * i / n) * r.uniform(.88, 1.1), h * k * (r.uniform(.85, 1.15) if k else 1)) for i in range(n)] for q, k in ((1., 0), (.98, .42), (.62, .86))]; m.loft(R, mat); c = (0.02, 0, h)
        for i in range(n): m.poly([R[-1][i], R[-1][(i + 1) % n], c], mat)
        for i in range(5): a = TAU * i / 5 + .3; m.kutu(w * .36 * cos(a), d * .34 * sin(a), h * .62, .09, .06, .05, 'mantar')
# ── kayik-govde: ortak küçük tekne (A sandal, B balıkçı/aktarma, C geçiş) ─────
def kayik_govde(L, B, der, cek, bas=.42, kic=.52, V=.45):
    """bas/kic: uç küpeştenin orta küpeşteden yükseltisi."""
    f = der - cek; h = B / 2; z = lambda k: f + k
    return Govde([(-L * .5, -L * .37, .035, z(bas), -cek * .72, 1, -.035 * L), (-L * .44, -L * .35, h * .36, z(bas * .62), -cek * .86, .8, -.02 * L), (-L * .33, -L * .29, h * .74, z(bas * .26), -cek * .96, V, -.004 * L), (-L * .16, -L * .15, h * .97, z(.03), -cek, V * .35, 0), (.03 * L, .03 * L, h, z(0), -cek, V * .25, 0),
                  (L * .20, L * .19, h * .95, z(.05), -cek, V * .4, 0), (L * .35, L * .30, h * .70, z(kic * .32), -cek * .95, V, .004 * L), (L * .45, L * .36, h * .34, z(kic * .70), -cek * .84, .8, .02 * L), (L * .5, L * .38, .035, z(kic), -cek * .68, 1, .035 * L)], dolgun=.55, wk=.035)
def kayik_kabuk(m, G, L, bas_uc=((-.02, .16), (.03, .28)), kic_uc=((.02, .2), (-.05, .36)), kusak=None, w=.04, zf=.05):
    """Kaplama, omurga ve kıvrık uçlar. bas_uc/kic_uc: bodoslama tepesinin üstüne eklenen (dy, dz) noktaları."""
    if m.lod == 2:
        ts = [0, .16, .5, .84, 1]; kabuk(m, G, ts=ts, us=[0, .55], ic=None); P = [G.p(t, .0, y) for y, T in ((1, ts), (-1, ts[-2:0:-1])) for t in T]
        for i in range(len(ts) - 1): a, b = G.p(ts[i], .12), G.p(ts[i + 1], .12); x = lambda p: Vector((-p.x, p.y, p.z)); _q(m, [a, b, x(b), x(a)], 'ic-ahsap', [(p.y, p.x) for p in (a, b, x(b), x(a))], Vector((0, 0, 1)))
        return
    kabuk(m, G, *((12, 6) if m.lod == 0 else (6, 2)), z_ic=zf - .03, et=(.045, .075)[m.lod > 0]); doseme(m, G, G.p(0, G.u_z(0, zf)).y + .05, G.p(1, G.u_z(1, zf)).y - .05, zf, 10)
    nu = 6 if m.lod == 0 else 2; bu = [(G.p(0, u).y, G.p(0, u).z) for u in [i / nu for i in range(nu + 1)]]; ku = [(G.p(1, u).y, G.p(1, u).z) for u in [i / nu for i in range(nu + 1)]]
    B = [(bu[0][0] + a, bu[0][1] + b) for a, b in bas_uc[::-1]] + bu; K = ku[::-1] + [(ku[0][0] + a, ku[0][1] + b) for a, b in kic_uc]; om = B + ([(-.0, G.c(.5)[4])] if m.lod == 0 else []) + K; n = len(om)
    om = [Vector((0, *p)) for p in om]; dd = [.05 if i in (0, n - 1) else .09 for i in range(n)]; ww = [w * .6 if i in (0, n - 1) else w for i in range(n)]
    D_ = []                                                                                          # dışa 3 cm taşır
    for i in range(n): t = (om[min(n - 1, i + 1)] - om[max(0, i - 1)]).normalized(); D_.append((om[i].y + t.z * .035, om[i].z - t.y * .035))
    sirt(m, D_, ww, dd, 'bodos')
    if m.lod == 0:
        serit(m, G, .015, .985, .02, .115, kusak or 'kupeste', 11, .022)

# ── büyük gemiler ────────────────────────────────────────────────────────────
def omurga(m, G, bas_uc, kic_uc, w=.09, d=.22, nu=8, disa=.07, mat='bodos', uw=.6, orta=(-.5, .5)):
    """Omurga ve bodoslamalar tek parça; bas_uc/kic_uc: küpeşte üstündeki (y, z) noktaları (mutlak, aşağıdan yukarı)."""
    if m.lod == 2: nu = 1
    elif m.lod == 1: nu = max(2, nu // 2)
    U = [i / nu for i in range(nu + 1)]; om = [Vector((0, *p)) for p in bas_uc[::-1]] + [G.p(0, u) for u in U] + [G.p(.5, 1)] + [G.p(1, u) for u in U[::-1]] + [Vector((0, *p)) for p in kic_uc]; n = len(om); P = []
    for i in range(n): om[i].x = 0
    for i in range(n): t = (om[min(n - 1, i + 1)] - om[max(0, i - 1)]).normalized(); P.append((om[i].y + t.z * disa, om[i].z - t.y * disa))
    a, b = len(bas_uc), len(kic_uc); f = lambda i: min(1., (1 - (a - i) / (a + .01) * (1 - uw)) if i < a else 1., (1 - (i - (n - 1 - b)) / (b + .01) * (1 - uw)) if i > n - 1 - b else 1.)
    sirt(m, P, [w * f(i) for i in range(n)], [d * f(i) for i in range(n)], mat)
def guverte(m, G, y0, y1, z, n=6, et=.06, mat='guverte', alin=0, ic=.03):
    """Bordadan bordaya güverte; z sayı ya da f(y). alin: açık ucun alın yüzü (-1 baş, 1 kıç yönü)."""
    if m.lod: n = max(1, n // 2)
    f = z if callable(z) else (lambda y: z); Y = [y0 + (y1 - y0) * i / n for i in range(n + 1)]; X = [max(.01, G.p(*G.yer(y, f(y))).x - ic) for y in Y]
    for i in range(n): m.poly([(-X[i], Y[i], f(Y[i])), (X[i], Y[i], f(Y[i])), (X[i + 1], Y[i + 1], f(Y[i + 1])), (-X[i + 1], Y[i + 1], f(Y[i + 1]))], mat, [(Y[i], -X[i]), (Y[i], X[i]), (Y[i + 1], X[i + 1]), (Y[i + 1], -X[i + 1])])
    if alin: k = 0 if alin < 0 else n; x, y, zz = X[k], Y[k], f(Y[k]); o = Vector((0, alin, 0)); _q(m, [Vector((-x, y, zz)), Vector((x, y, zz)), Vector((x, y, zz - et)), Vector((-x, y, zz - et))], mat, [(-x, 0), (x, 0), (x, et), (-x, et)], o); m.lod or _q(m, [Vector((-x, y, zz - et)), Vector((x, y, zz - et)), Vector((x * .97, y - alin * .5, zz - et)), Vector((-x * .97, y - alin * .5, zz - et))], mat, [(-x, 0), (x, 0), (x, .5), (-x, .5)], Vector((0, 0, -1)))
def korkuluk(m, P, h=.45, aral=.9, r=.03, mat='kupeste', orta=True):
    """P: küpeşte noktaları (Vector). Dikmeler, üst tırabzan, isteğe bağlı orta kuşak."""
    if m.lod == 2: return
    P = [Vector(p) for p in P]; L = [0.]
    for a, b in zip(P, P[1:]): L.append(L[-1] + (b - a).length)
    n = max(2, round(L[-1] / aral)); Q = [Vector([float(np.interp(L[-1] * i / n, L, [q[k] for q in P])) for k in range(3)]) for i in range(n + 1)]; u = Vector((0, 0, h))
    if m.lod: m.boru([q + u for q in Q[::2] + ([Q[-1]] if len(Q) % 2 == 0 else [])], r * 1.3, mat, 3, False); return
    for q in Q: m.box(q.x - r * .8, q.y - r, q.z - .02, q.x + r * .8, q.y + r, q.z + h - r * .5, mat)
    for a, b in zip(Q, Q[1:]):
        kiris(m, a + u, b + u, r * 2, r * 1.6, mat)
        if orta: kiris(m, a + u * .52, b + u * .52, r * 1.3, r * .9, mat)
def hayvan_deri_cadir(m, x, y0, y1, z0, h, mat='deri'):
    """Kıç barınağı: ahşap çerçeveye gerili eğri örtü (beşik)."""
    if m.lod == 2: return
    n = 6 if m.lod == 0 else 3; A = [(x * cos(pi * i / n), z0 + h * sin(pi * i / n) ** .8) for i in range(n + 1)]
    for i in range(n):
        a, b = A[i], A[i + 1]; P = [Vector((a[0], y0, a[1])), Vector((a[0], y1, a[1])), Vector((b[0], y1, b[1])), Vector((b[0], y0, b[1]))]; o = Vector(((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2 - z0 + .01)); u = [(0, i * .4), (y1 - y0, i * .4), (y1 - y0, i * .4 + .4), (0, i * .4 + .4)]; _q(m, P, mat, u, o); k = Vector((0, 0, -.02)); _q(m, [p + k for p in P], mat, u, -o)
    if m.lod == 0:
        for y in (y0, y1): m.boru([(a, y, z - .01) for a, z in A], .028, 'direk', 4)
def kurek_tarak(m, ad, K, uc, ic=.9, r=.028, pala=(.15, .62), atla=1):
    """Kürek tarağı: K ıskarmoz noktaları (iskele, +X), uc: ıskarmozdan pala ucuna vektör. İki yan ayrı düğüm; hepsi birlikte döndürülebilir."""
    if m.lod == 2: return
    uc = Vector(uc); L = uc.length; d = uc / L
    for s, yad in ((1, 'iskele'), (-1, 'sancak')):
        with m.part(f'{ad}-{yad}'):
            for i, p in enumerate(K):
                if m.lod and i % atla: continue
                y = lambda q: Vector((q.x * s, q.y, q.z)); p = Vector(p); e = d.cross(Vector((0, 1, 0))).normalized(); w = Vector((0, 1, 0)) * pala[0] / 2
                if m.lod: a, b = p, p + uc; m.poly([y(a - w * .5), y(a + w * .5), y(b + w * .9), y(b - w * .9)], 'kurek2', [(0, 0), (.06, 0), (.06, L), (0, L)]); continue
                a, k, b = p - d * ic, p + uc - d * pala[1], p + uc
                C = [[y(c + (Vector((0, 1, 0)) * cos(TAU * j / 3) + e * sin(TAU * j / 3)) * r) for j in range(3)] for c in (a, k + d * .1)]; mid = y((a + k) / 2)
                for j in range(3): P = [C[0][j], C[0][(j + 1) % 3], C[1][(j + 1) % 3], C[1][j]]; _q(m, P, 'kurek', [(.06 * j, 0), (.06 * j + .06, 0), (.06 * j + .06, L), (.06 * j, L)], (P[0] + P[1] + P[2] + P[3]) / 4 - mid)
                m.poly([y(k - w * .3), y(k + w * .3), y(b + w), y(b - w)], 'kurek2', [(0, 0), (.05, 0), (.15, pala[1]), (-.05, pala[1])])
def yukselti(m, G, ts, h, mat='zift', ic='ic-ahsap', et=.05, kap='kupeste'):
    """Küpeşte üstüne dikey yükselen borda (baş/kıç siperi). h(t): üst kot."""
    for s in (1, -1):
        A = [G.p(t, 0, s) for t in ts]; B = [Vector((a.x, a.y, h(t))) for a, t in zip(A, ts)]; i_ = lambda p: Vector(((abs(p.x) - min(et, abs(p.x) * .6)) * s, p.y, p.z)); o = Vector((s, 0, 0)); v = [(p.y, p.z) for p in A]; w = [(p.y, p.z) for p in B]
        for k in range(len(ts) - 1):
            _q(m, [A[k], A[k + 1], B[k + 1], B[k]], mat, [v[k], v[k + 1], w[k + 1], w[k]], o); _q(m, [i_(A[k]), i_(A[k + 1]), i_(B[k + 1]), i_(B[k])], ic, [v[k], v[k + 1], w[k + 1], w[k]], -o); _q(m, [B[k], B[k + 1], i_(B[k + 1]), i_(B[k])], kap, [v[k], v[k + 1], v[k + 1], v[k]], Vector((0, 0, 1)))
        for k, y in ((0, -1), (len(ts) - 1, 1)): _q(m, [A[k], B[k], i_(B[k]), i_(A[k])], kap, [(0, 0), (0, 1), (.05, 1), (.05, 0)], Vector((0, y, 0)))
def aphlaston(m, P, kol=5, w=.05, yay=.28, d=(.20, .07), mat='bodos'):
    """Kıç süsü: P eğrisi boyunca yükselip içe kıvrılan, uçta yelpaze gibi açılan kollar."""
    if m.lod == 2: return
    for k in range(kol if m.lod == 0 else 1):
        f = (k - (kol - 1) / 2) / max(1, kol - 1) if m.lod == 0 else 0; n = len(P); Q = []
        for i, (y, z) in enumerate(P): q = (i / (n - 1)) ** 1.6; Q.append((y - q * yay * f * 1.2, z + q * yay * 2.2 * f))
        with m.at(f * .10, 0, 0): sirt(m, Q, w * (.55 if m.lod == 0 else 1.6), [d[0] + (d[1] - d[0]) * i / (n - 1) for i in range(n)], mat)
def halka_goz(m, G, y, z, r=.2):
    """Kakma mermer göz: yuvarlak beyaz disk, boyalı bebek."""
    if m.lod == 2: return
    for s in (1, -1):
        t, u = G.yer(y, z); N = G.n(t, u, s); c = G.p(t, u, s); e = N.cross(Vector((0, 0, 1))).normalized(); f = N.cross(e).normalized()
        for mat, R, o, n in ((('miltos2', 1.18, .03, 12), ('goz-ak', 1., .05, 12), ('goz-kara', .44, .058, 8)) if m.lod == 0 else (('goz-ak', 1., .05, 5),)):
            K = [c + N * o + (e * cos(TAU * i / n) * (1.5 if n == 12 else 1) + f * sin(TAU * i / n)) * r * R for i in range(n)]
            if (K[1] - K[0]).cross(K[2] - K[0]).dot(N) < 0: K = K[::-1]
            m.fill(K, mat, [(.05, .05)] * n)
from ist3d import antik10 as _A10; _A10.uygula()                       # V10: taş, tuğla, kerpiç, saz, ahşap ve mermer dokuları (antik10.py)
