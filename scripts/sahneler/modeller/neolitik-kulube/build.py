"""Yenikapı Neolitik köyü (MÖ 6. binyıl): dal örgü ve çamur sıvalı, saz damlı kulübeler ve köyün eşyası.
Ölçü: dörtgen yapılar 5 × 5, 3 × 3 m ya da küçük, biri yuvarlağa yakın; ahşap direklerin dibi taşla desteklenmiş, bazı duvarların dibine
içten ve dıştan taş dizilmiş (istanbultarihi.ist, “Istanbul Excavations”; İstanbul Arkeoloji Müzeleri kazısı). Dam biçimi ve duvar boyu tahmindir."""
import random
from math import cos, sin, pi, hypot, atan2, sqrt
import numpy as np
from PIL import Image, ImageDraw
from coklu import uret
from ist3d import dokular as D
N = D.N; ss, noise, mikro, rgb = D.ss, D.noise, D.mikro, D.rgb

# ---------------------------------------------------------------- dokular
def cizgiler(seed, n, boy, kal, aci=pi, w=N):
    """Döşenebilir kısa çöp çizgileri: 0..1 maske."""
    r = random.Random(seed); im = Image.new('L', (w * 2, w * 2)); d = ImageDraw.Draw(im)
    for _ in range(n):
        x, y, a, L, v = r.uniform(0, w * 2), r.uniform(0, w * 2), r.gauss(0, aci), r.uniform(.4, 1) * boy, r.randint(110, 255)
        for ox in (0, w * 2, -w * 2):
            for oy in (0, w * 2, -w * 2): d.line([(x + ox, y + oy), (x + ox + cos(a) * L, y + oy + sin(a) * L)], fill=v, width=kal)
    return np.asarray(im.resize((w, w), Image.LANCZOS), float) / 255
def camur_siva(w=3., h=3., renk='#84745F', koyu='#5F5141', catlak=.8, seed=31, saman=1.):
    n, o, f = noise(seed, 2.7, 1, 9), noise(seed + 1, 2.1, 4, 50), noise(seed + 2, 1.4, 14, 260); el = noise(seed + 3, 2.0, 3, 60, aniso=(.45, 1.9)); m = mikro('clay_plaster')
    c = rgb(renk) * (1 + n * .055 + o * .045 + f * .03 + el * .05 + m * .05)[..., None]
    k = (ss(n * .7 + o * .6, .3, 2.0) * .55)[..., None]; c = c * (1 - k) + rgb(koyu) * (1 + f * .04 + m * .05)[..., None] * k
    H = n * .006 + el * .0045 + o * .0025 + m * .0012 + f * .0006
    d = np.abs(noise(seed + 7, 2.1, 3, 70)); q = (1 - ss(d, 0, .035)) * ss(noise(seed + 8, 2, 1, 6), -.3, .9) * catlak; c = c * (1 - .42 * q)[..., None]; H = H - q * .004
    s = cizgiler(seed, 1500, 46, 3)[..., None] * .62 * saman; c = c * (1 - s) + rgb('#C2A873') * s; H = H + s[..., 0] * .0016
    z = cizgiler(seed + 5, 700, 34, 3)[..., None] * .5; c = c * (1 - z * .55); H = H - z[..., 0] * .0014
    return c, H
def saz_dam(w=2., h=2., renk='#84745A', acik='#AD9D7C', koyu='#43382A', gri='#8B857B', seed=41):
    a, b = noise(seed, .9, 20, 480, aniso=(.10, 7)), noise(seed + 1, 1.3, 8, 260, aniso=(.16, 5)); t = noise(seed + 2, 2.6, 1, 8); g = noise(seed + 3, 2.4, 1, 14, aniso=(.6, 1.4))
    k = ss(a * .65 + b * .55, -.4, 1.5)[..., None]; c = rgb(renk) * (1 - k) + rgb(acik) * k; q = ss(-(a * .7 + b * .5), .5, 1.7)[..., None] * .8; c = c * (1 - q) + rgb(koyu) * q
    z = (ss(g, -.5, 1.4) * .75)[..., None]; c = c * (1 - z) + rgb(gri) * (.72 + .4 * k) * z; c = c * (1 + t * .06)[..., None]
    s = cizgiler(seed, 1100, 110, 3, .16)
    s = np.rot90(s)[..., None] * .55; c = c * (1 - s) + rgb('#BDAD8A') * s
    return c, a * .0026 + b * .0045 + s[..., 0] * .003
def kabuk(w=1., h=1., renk='#6E5B47', seed=51):
    a, b = noise(seed, 1.6, 4, 220, aniso=(.25, 2.6)), noise(seed + 1, 2.2, 2, 40); m = mikro('pine_bark')
    return rgb(renk) * (1 + a * .13 + b * .08 + m * .05)[..., None], a * .0022 + m * .0008
def deri(w=2., h=2., renk='#75604D', koyu='#423328', seed=61):
    n, o, f = noise(seed, 2.6, 1, 10), noise(seed + 1, 2.0, 3, 60), noise(seed + 2, 1.2, 30, 400); k = ss(n * .8 + o * .5, .0, 1.8)[..., None] * .7
    return (rgb(renk) * (1 + o * .06 + f * .04)[..., None]) * (1 - k) + rgb(koyu) * k, n * .006 + o * .003 + f * .0004
def orgu_dal(w=1.2, h=1.2, renk='#7A6347', seed=71):
    """Dal örgünün düz dokusu (uzak düzey ve sıvası dökülmüş yer)."""
    yy, xx = np.indices((N, N)); x, y = (xx + .5) / N * w, (N - .5 - yy) / N * h; nk, nd = 4, 26; r = np.random.default_rng(seed)
    j = np.floor(y / h * nd).astype(int) % nd; fv = (y / h * nd) % 1; ph = np.where(j % 2, 0, pi); s = np.sin(x / w * nk * pi * 2 / 1 * .5 * 2 + ph); z = np.sqrt(np.clip(1 - (2 * fv - 1) ** 2, 0, 1)); val = 1 + r.normal(0, .14, nd)[j]
    a = noise(seed, 1.3, 6, 260, aniso=(3, .3)); c = rgb(renk) * (val * (.42 + .5 * z + .22 * s * z) * (1 + a * .10))[..., None]
    return np.clip(c, .02, 1), z * .012 + s * z * .008
def pismis(w=.8, h=.8, renk='#54453A', koyu='#2A2320', seed=81):
    """Elde yapılmış, açkılanmış, isli pişmiş toprak."""
    n, o, f = noise(seed, 2.6, 1, 7), noise(seed + 1, 2.0, 5, 60), noise(seed + 2, 1.2, 60, 500); k = ss(n * .9 + o * .25, -.5, 1.4)[..., None]; z = cizgiler(seed, 500, 60, 2, .35)[..., None] * .14
    c = (rgb(renk) * (1 - k) + rgb(koyu) * k) * (1 + o * .05 + f * .03)[..., None]; return c * (1 + z), n * .0012 + o * .0006 + f * .00012
for ad, fn, tile, ro in (('n-comlek', pismis, (.8, .8), .6), ('n-siva', camur_siva, (3, 3), .97), ('n-saz', saz_dam, (2, 2), .95), ('n-kabuk', kabuk, (1, 1), .92), ('n-deri', deri, (2, 2), .8), ('n-orgu', orgu_dal, (1.2, 1.2), .95)): D.tanim(ad, fn, tile, rough=ro)
MAT = {'siva': ('n-siva', {}), 'siva-ic': ('n-siva', dict(renk='#6F5E4B', seed=33, saman=.6)), 'saz': ('n-saz', {}), 'saz-alt': ('n-saz', dict(renk='#6E5B3C', acik='#8F7A50', seed=44)), 'direk': ('n-kabuk', {}), 'dal': ('n-kabuk', dict(renk='#86704F', seed=53)), 'orgu': ('n-orgu', {}),
       'deri': ('n-deri', dict(iki_yuz=True)), 'deri-acik': ('n-deri', dict(renk='#B79A78', koyu='#8A6A50', seed=63, iki_yuz=True)), 'tas': ('kaya', dict(renk='#8D8371')), 'karanlik': ('karanlik', {}), 'comlek': ('n-comlek', {}), 'comlek-kizil': ('n-comlek', dict(renk='#7A5A46', koyu='#46352B', seed=83, rough=.75)),
       'kul': ('n-siva', dict(renk='#77716A', koyu='#2B2825', catlak=.2, saman=.2, seed=37)), 'komur': ('n-kabuk', dict(renk='#2A2522', seed=55)), 'bugday': ('n-siva', dict(renk='#B79556', koyu='#8C6E3C', catlak=0, seed=38)), 'toprak-yigin': ('n-siva', dict(renk='#5F4A36', koyu='#473628', catlak=.3, seed=39)), 'oyma': ('n-kabuk', dict(renk='#5C4835', seed=57))}

# ---------------------------------------------------------------- yardımcılar
def gur(seed):
    """Kapalı çevre ve yükseklik üstünde yumuşak sapma."""
    r = random.Random(seed); K = [(r.randint(1, 5), r.uniform(.5, 3.2), r.uniform(0, 6.28), r.uniform(.4, 1)) for _ in range(9)]; t = sum(k[3] for k in K)
    return lambda a, z: sum(g * sin(n * a + f * z + p) for n, f, p, g in K) / t * 1.7
def dik_cev(a, b, r, n):
    """Köşesi yuvarlak dikdörtgenin n noktası (CCW, ön ortadan başlar); ofs kadar dışa."""
    def f(ofs=0.):
        A, B, R = a + ofs, b + ofs, r + max(0, ofs); duz = [(2 * (A - R)), (pi / 2 * R), (2 * (B - R)), (pi / 2 * R)] * 2; top = sum(duz); P = []
        for i in range(n):
            s = (top * i / n + (A - R)) % top; k = 0
            while s > duz[k]: s -= duz[k]; k += 1
            if k == 0: P.append((-(A - R) + s, -B))
            elif k == 1: q = -pi / 2 + s / R; P.append((A - R + R * cos(q), -(B - R) + R * sin(q)))
            elif k == 2: P.append((A, -(B - R) + s))
            elif k == 3: q = s / R; P.append((A - R + R * cos(q), B - R + R * sin(q)))
            elif k == 4: P.append((A - R - s, B))
            elif k == 5: q = pi / 2 + s / R; P.append((-(A - R) + R * cos(q), B - R + R * sin(q)))
            elif k == 6: P.append((-A, B - R - s))
            else: q = pi + s / R; P.append((-(A - R) + R * cos(q), -(B - R) + R * sin(q)))
        return P
    return f
def ov_cev(a, b, n): return lambda ofs=0.: [((a + ofs) * cos(-pi / 2 + 2 * pi * i / n), (b + ofs) * sin(-pi / 2 + 2 * pi * i / n)) for i in range(n)]
def uzun(P): 
    s = [0.]
    for i in range(len(P)): a, b = P[i], P[(i + 1) % len(P)]; s.append(s[-1] + hypot(b[0] - a[0], b[1] - a[1]))
    return s
def tas(m, x, y, z, r, rnd, mat='tas'):
    """Kaba taş: bozulmuş küçük küre (alt yarısı toprakta)."""
    n = 6 if m.lod == 0 else 4; e = rnd.uniform(.65, 1.); d = rnd.uniform(0, 6.28); q = rnd.uniform(.55, .8); H = []
    for h, k in ((-.25, .8), (.25, 1.), (.62, .72)): H.append([(x + r * k * rnd.uniform(.85, 1.12) * cos(d + 2 * pi * i / n), y + r * e * k * rnd.uniform(.85, 1.12) * sin(d + 2 * pi * i / n), z + r * q * h * rnd.uniform(.9, 1.1)) for i in range(n)])
    m.loft(H if m.lod == 0 else [H[0], H[2]], mat, ust=True)
def cubuk(m, a, b, r, mat='direk', n=6, eg=.03, rnd=None, uc=True):
    """İki uç arası eğrice dal."""
    rnd = rnd or m.rng; k = 3 if m.lod == 0 else 1; P = []
    for i in range(k + 1): t = i / k; e = eg * sin(pi * t); P.append(tuple(a[j] + (b[j] - a[j]) * t + (rnd.uniform(-1, 1) * e if 0 < i < k else 0) for j in range(3)))
    m.boru(P, r, mat, n=n if m.lod == 0 else 4, uc=uc)
def orgu(m, p0, p1, z0, z1, ara=.36, sira=.046, rnd=None, mat='dal', ust_kir=0., kazik=.02, tasma=.12):
    """Gerçek dal örgü: kazıklar ve aralarından geçen dallar. ust_kir: üst kenar düzensizliği (yarım örülmüş duvar)."""
    rnd = rnd or m.rng; L = hypot(p1[0] - p0[0], p1[1] - p0[1]); n = max(2, round(L / ara)); u = ((p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L); v = (-u[1], u[0]); at = lambda s, d: (p0[0] + u[0] * s + v[0] * d, p0[1] + u[1] * s + v[1] * d)
    for i in range(n + 1): s = L * i / n; cubuk(m, (*at(s, 0), z0 - .1), (*at(s + rnd.uniform(-.02, .02), rnd.uniform(-.015, .015)), z1 + rnd.uniform(.3, 1.) * tasma), kazik, 'direk', 5, .01, rnd)
    if m.lod: m.poly([(*at(0, 0), z0), (*at(L, 0), z0), (*at(L, 0), z1), (*at(0, 0), z1)], 'orgu'); m.poly([(*at(L, -.02), z0), (*at(0, -.02), z0), (*at(0, -.02), z1), (*at(L, -.02), z1)], 'orgu'); return
    k = int((z1 - z0) / sira)
    for j in range(k):
        z = z0 + (j + .5) * sira; y = z1 - ust_kir * (.5 + .5 * sin(j * 1.7 + p0[0])) if ust_kir else 9; 
        if z > y: continue
        a, b = (0, n) if not ust_kir or rnd.random() < .7 else sorted(rnd.sample(range(n + 1), 2)); P = []; r = rnd.uniform(.012, .018)
        P.append((*at(L * a / n - rnd.uniform(.02, .10), 0), z))
        for i in range(a, b + 1): P.append((*at(L * i / n, (kazik + r) * (1 if (i + j) % 2 else -1)), z + rnd.uniform(-.008, .008)))
        P.append((*at(L * b / n + rnd.uniform(.02, .10), 0), z)); m.boru(P, r, mat, n=3)

# ---------------------------------------------------------------- kulübe
def duvar(m, cev, H, g, kapi, kal=.16, dokuk=(), sap=.045, batar=.05):
    """Çamur sıvalı duvar: dış ve iç yüz, kapı boşluğu, sıvası dökülmüş yerlerde dal örgü. kapi: (i0, i1, yükseklik) ya da None."""
    Z = {0: [-.15, .12, .32, .55, .8, 1.05, 1.3, 1.55, 1.78, H], 1: [-.15, .6, 1.2, 1.78, H], 2: [-.15, 1.78, H]}[m.lod]; Z = sorted({z for z in Z if z <= H} | ({kapi[2]} if kapi else set())); P0 = cev(0); n = len(P0); S = uzun(P0); C = lambda i: 2 * pi * i / n
    def dis(i, z): i %= n; e = g(C(i), z) * sap - batar * (z / H) + (.07 * max(0, .3 - z) / .3); P = cev(e); return (*P[i], z)
    ond = {}; 
    def D_(i, j): 
        k = (i % n, j)
        if k not in ond: ond[k] = dis(i, Z[j])
        return ond[k]
    Pi = cev(-kal); DK = []
    for a, b, r in dokuk if m.lod == 0 else ():
        i0 = max(q for q in range(n) if S[q] <= a - r); i1 = min(q for q in range(n + 1) if S[q] >= a + r); j0 = max(q for q in range(len(Z)) if Z[q] <= max(Z[0], b - r)); j1 = min(q for q in range(len(Z)) if Z[q] >= min(H, b + r)); DK.append((i0, i1, j0, j1)); K = [(i, j0) for i in range(i0, i1)] + [(i1, j) for j in range(j0, j1)] + [(i, j1) for i in range(i1, i0, -1)] + [(i0, j) for j in range(j1, j0, -1)]; rr = random.Random(int(a * 10))
        def W(s, z, e):  # duvar yüzeyinde (yay, yükseklik) → nokta
            q = max(q for q in range(n) if S[q] <= s); t = (s - S[q]) / (S[q + 1] - S[q]); A, B = dis(q, z), dis(q + 1, z); P = [A[c] + (B[c] - A[c]) * t for c in range(2)]; l = hypot(B[0] - A[0], B[1] - A[1]); return (P[0] - (B[1] - A[1]) / l * e, P[1] + (B[0] - A[0]) / l * e, z)
        ic_ = []
        for i, j in K: x, y = S[i] - a, Z[j] - b; l = hypot(x, y) or 1; q = min(l * .92, r * (1 + .16 * sin(len(ic_) * 1.9 + a) + rr.uniform(-.07, .07)) * .85); ic_.append((a + x / l * q, b + y / l * q))
        for c in range(len(K)):
            e = (c + 1) % len(K); (i, j), (k_, l_) = K[c], K[e]; (s0, z0), (s1, z1) = ic_[c], ic_[e]; m.poly([D_(i, j), D_(k_, l_), W(s1, z1, 0), W(s0, z0, 0)], 'siva', [(S[i], Z[j]), (S[k_], Z[l_]), (s1, z1), (s0, z0)]); m.poly([W(s0, z0, 0), W(s1, z1, 0), W(s1, z1, .05), W(s0, z0, .05)], 'siva-ic')
            m.poly([W(s0, z0, .05), W(s1, z1, .05), W(a, b, .05)], 'orgu', [(s0, z0), (s1, z1), (a, b)])
    for i in range(n):
        for j in range(len(Z) - 1):
            if kapi and kapi[0] <= i < kapi[1] and Z[j + 1] <= kapi[2] + 1e-6: continue
            uv = [(S[i], Z[j]), (S[i + 1], Z[j]), (S[i + 1], Z[j + 1]), (S[i], Z[j + 1])]; q = [D_(i, j), D_(i + 1, j), D_(i + 1, j + 1), D_(i, j + 1)]
            if not (m.lod == 0 and any(r[0] <= i < r[1] and r[2] <= j < r[3] for r in DK)): m.poly(q, 'siva', uv)
            if m.lod < 2: a, b = Pi[i], Pi[(i + 1) % n]; m.poly([(*b, Z[j]), (*a, Z[j]), (*a, Z[j + 1]), (*b, Z[j + 1])], 'siva-ic', [uv[1], uv[0], uv[3], uv[2]])
    if m.lod < 2:
        for i in range(n): a, b = D_(i, len(Z) - 1), D_(i + 1, len(Z) - 1); m.poly([a, b, (*Pi[(i + 1) % n], H), (*Pi[i], H)], 'siva')
        if kapi:
            for i, yon in ((kapi[0], 1), (kapi[1], -1)):
                for j in range(len(Z) - 1):
                    if Z[j + 1] > kapi[2] + 1e-6: continue
                    q = [D_(i, j), (*Pi[i % n], Z[j]), (*Pi[i % n], Z[j + 1]), D_(i, j + 1)]; m.poly(q if yon < 0 else q[::-1], 'siva')
            j = Z.index(kapi[2])
            for i in range(kapi[0], kapi[1]): m.poly([D_(i + 1, j), D_(i, j), (*Pi[i], kapi[2]), (*Pi[(i + 1) % n], kapi[2])], 'siva')
            a, b = D_(kapi[0], j), D_(kapi[1], j); z = kapi[2] + .02; cubuk(m, (a[0] - .22, a[1] - .02, z), (b[0] + .22, b[1] - .02, z), .06)
            for q, s, i in ((a, -1, kapi[0]), (b, 1, kapi[1])): u = D_(i, 0); cubuk(m, (u[0] - s * .01, u[1] - .01, -.1), (q[0] + s * .02, q[1] - .02, z), .055)
    return S
def dam(m, cev, H, tepe, rx, g, sacak=.55, kal=.26, kat=6, sap=.05, delik=0., rnd=None, alt=True, dis=None):
    """Kalın saz dam: saçaktan mahyaya basamaklı saz sıraları, saçılan uçlar. rx: mahyanın yarı boyu (0 = koni). delik: duman boşluğu yarıçapı."""
    rnd = rnd or m.rng; P0 = cev(sacak); n = len(P0); S = uzun(P0); z0 = H - .30; C = lambda i: 2 * pi * i / n
    def nok(t, i, ek=0.):
        i %= n; x, y = P0[i]; R = hypot(x, y); mx = max(-rx, min(rx, x * rx / max(abs(P0[0][0]), max(p[0] for p in P0)) * 1.25)); ux, uy = x - mx, y; L = hypot(ux, uy) or 1; q = max(0., 1 - t) + ek / L; dl = delik / L; q = max(q, dl)
        zz = z0 + (tepe - z0) * (t ** 1.04) + g(C(i), t * 4) * sap * (1 - t * .6); return (mx + ux * q, uy * q, zz)
    sr = {0: kat, 1: 3, 2: 1}[m.lod]; tir = [rnd.uniform(-1, 1) for _ in range(n * (sr + 2))]
    if m.lod == 0:        # saçak kesiği ve alt yüz
        A, B = [nok(0, i, -.02) for i in range(n)], [(*nok(0, i, .02)[:2], nok(0, i)[2] - kal * .72 + tir[i] * .035) for i in range(n)]
        for i in range(n): j = (i + 1) % n; m.poly([B[i], B[j], A[j], A[i]], 'saz', [(S[i], 0), (S[i + 1], 0), (S[i + 1], kal), (S[i], kal)])
    else: B = [(*nok(0, i)[:2], nok(0, i)[2] - (0 if m.lod == 2 else kal * .6)) for i in range(n)]; [m.poly([B[i], B[(i + 1) % n], nok(0, i + 1), nok(0, i)], 'saz', [(S[i], 0), (S[i + 1], 0), (S[i + 1], kal), (S[i], kal)]) for i in range(n) if m.lod == 1]
    egim = hypot(tepe - z0, sum(hypot(*p) for p in P0) / n - rx * .6)
    for k in range(sr):
        t0, t1 = k / sr, (k + 1) / sr; ba = (.05 if m.lod == 0 else .03) if k else 0; a = [nok(t0, i, ba + (tir[(k + 1) * n + i] * .012 if k and m.lod == 0 else 0)) for i in range(n)]; a = [(p[0], p[1], p[2] - (tir[(k + 1) * n + i] * .016 + .03 if k and m.lod == 0 else 0)) for i, p in enumerate(a)]; b = [nok(t1, i, .0) for i in range(n)]
        if m.lod == 0 and k: c = [nok(t0, i, -.01) for i in range(n)]; [m.poly([c[(i + 1) % n], c[i], a[i], a[(i + 1) % n]][::-1], 'saz-alt', [(S[i + 1], 0), (S[i], 0), (S[i], .1), (S[i + 1], .1)][::-1]) for i in range(n)]
        for i in range(n):
            j = (i + 1) % n; d = 1 - (t1 if k < sr - 1 else .92); s0, s1 = S[i], S[i + 1]; q = [a[i], a[j], b[j], b[i]]; ka = k * .37; o = (s0 + s1) / 2 + ka; ga, gb = [hypot(p[0] - r_[0], p[1] - r_[1]) / 2 for p, r_ in ((a[i], a[j]), (b[i], b[j]))]; uv = [(o - ga, t0 * egim), (o + ga, t0 * egim), (o + gb, t1 * egim), (o - gb, t1 * egim)]
            if hypot(b[i][0] - b[j][0], b[i][1] - b[j][1]) < 1e-3: q, uv = q[:3], uv[:3]
            m.poly(q, 'saz', uv)
            if m.lod == 0 and k and i % 1 == 0:   # sıra ucundan taşan sazlar
                for _ in range(1): t = rnd.random(); x, y, z = [a[i][q_] + (a[j][q_] - a[i][q_]) * t for q_ in range(3)]; w = rnd.uniform(.007, .016); L = rnd.uniform(.06, .16); ex, ey = a[j][0] - a[i][0], a[j][1] - a[i][1]; l = hypot(ex, ey) or 1; ex, ey = ex / l * w, ey / l * w; ox, oy, oz = a[i][0] - b[i][0], a[i][1] - b[i][1], a[i][2] - b[i][2]; l = sqrt(ox * ox + oy * oy + oz * oz) or 1; m.poly([(x + ex - ox / l * .04, y + ey - oy / l * .04, z - oz / l * .04 + .006), (x - ex - ox / l * .04, y - ey - oy / l * .04, z - oz / l * .04 + .006), (x + ox / l * L, y + oy / l * L, z + oz / l * L)][::-1], 'saz', [(s0, .3), (s0 + .03, .3), (s0 + .01, 0)])
    if m.lod == 0:        # içeriden görünen alt yüz
        ic = [(*p, H - .02) for p in cev(-.02)]; 
        for i in range(n): j = (i + 1) % n; m.poly([ic[i], ic[j], B[j], B[i]], 'saz-alt', [(S[i], .6), (S[i + 1], .6), (S[i + 1], 0), (S[i], 0)])
        ust = [nok(1, i, .0) for i in range(n)]
        for k in range(3):
            f = lambda i, t: tuple(ic[i % n][q] + ((ust[i % n][q] - (.12 if q == 2 else 0)) - ic[i % n][q]) * t for q in range(3))
            for i in range(n):
                q = [f(i + 1, k / 3), f(i, k / 3), f(i, (k + 1) / 3), f(i + 1, (k + 1) / 3)]
                if hypot(q[2][0] - q[3][0], q[2][1] - q[3][1]) < 1e-3: q = q[:3]
                m.poly(q, 'saz-alt', [(S[i + 1], k), (S[i], k), (S[i], k + 1), (S[i + 1], k + 1)][:len(q)])
        for i in range(n):  # saçağın sarkan sazları
            for _ in range(3): t = rnd.random(); a, b = B[i], B[(i + 1) % n]; x, y, z = [a[q] + (b[q] - a[q]) * t for q in range(3)]; L = rnd.uniform(.08, .24); w = rnd.uniform(.008, .018); ux, uy = (b[0] - a[0]), (b[1] - a[1]); l = hypot(ux, uy) or 1; ux, uy = ux / l * w, uy / l * w; o = hypot(x, y); d = rnd.uniform(.0, .08); m.poly([(x + ux, y + uy, z + .05), (x - ux, y - uy, z + .05), (x + x / o * d, y + y / o * d, z - L)][::-1], 'saz', [(S[i], .3), (S[i] + .03, .3), (S[i] + .01, 0)])
    if m.lod < 2 and rx > .4:       # mahya: saz yastık, üstünde çapraz sopalar
        r, sx = .15, rx + .22; K = 7 if m.lod == 0 else 5; h = []
        for x in [-sx, -sx * .97, -sx * .5, 0, sx * .5, sx * .97, sx]: rr = r * (.45 if abs(x) == sx else 1) * (1 + .1 * g(x, 1)); h.append([(x, rr * 1.25 * cos(-pi * .10 + 1.2 * pi * i / K), tepe - .07 + rr * sin(-pi * .10 + 1.2 * pi * i / K)) for i in range(K + 1)])
        for A, Bb in zip(h, h[1:]):
            for i in range(K): m.poly([A[i], Bb[i], Bb[i + 1], A[i + 1]], 'saz', [(i * .1, A[i][0]), (i * .1, Bb[i][0]), (i * .1 + .1, Bb[i][0]), (i * .1 + .1, A[i][0])])
        for e in (h[0][::-1], h[-1]): m.fill(e[::-1], 'saz')
        if m.lod == 0:
            for x in [-rx + .1 + i * (2 * rx - .2) / 5 for i in range(6)]:
                for s in (-1, 1): e = rnd.uniform(-.1, .1); cubuk(m, (x + e, s * -.62, tepe - .62), (x - e, s * .24, tepe + .32), .026, 'dal', 5, .02, rnd)
    elif m.lod < 2:                  # koni tepesi: bağlanmış saz tutamı
        if not delik: m.torna([(.24, tepe - .30), (.17, tepe - .08), (.13, tepe - .02), (.20, tepe + .26), (.10, tepe + .30)], 9, 'saz', ust=True)
        else:
            for i in range(7): q = 2 * pi * i / 7; cubuk(m, (cos(q) * (delik + .16), sin(q) * (delik + .16), tepe - .30), (cos(q + .5) * -.12, sin(q + .5) * -.12, tepe + .40 + .1 * rnd.random()), .022, 'dal', 5, .01, rnd)
def dip_tas(m, cev, kapi, rnd, ara=.30, atla=.25, ofs=.10):
    if m.lod == 2: return
    P = cev(ofs); S = uzun(P); n = len(P); s = 0
    while s < S[-1]:
        i = max(k for k in range(n) if S[k] <= s); a, b = P[i], P[(i + 1) % n]; t = (s - S[i]) / max(1e-6, S[i + 1] - S[i])
        if not (kapi and kapi[0] - .4 <= i <= kapi[1]) and rnd.random() > atla: tas(m, a[0] + (b[0] - a[0]) * t + rnd.uniform(-.05, .05), a[1] + (b[1] - a[1]) * t + rnd.uniform(-.05, .05), .0, rnd.uniform(.10, .19), rnd)
        s += rnd.uniform(.7, 1.3) * (ara if m.lod == 0 else ara * 2)
def direkler(m, cev, H, rnd, her, kapi, ofs=-.01):
    P = cev(ofs); n = len(P)
    if m.lod == 2: return
    for i in range(0, n, her if m.lod == 0 else her * 2):
        if kapi and kapi[0] - 1 < i < kapi[1] + 1: continue
        x, y = P[i]; cubuk(m, (x, y, -.2), (x + rnd.uniform(-.03, .03), y + rnd.uniform(-.03, .03), H + .06), rnd.uniform(.055, .075), 'direk', 7, .02, rnd)
def perde(m, x, y, z, w, h, rnd, toplu=.45):
    """Kapıda bir yana çekilmiş deri."""
    if m.lod == 2: return
    k = 8; K = []
    for zz, d in ((z, 0), (z - h * .45, .03), (z - h * .93, .06)): K.append([(x + w * toplu * i / k, y - .05 - d - .045 * sin(i * 2.2 + d * 9), zz + (rnd.uniform(-.04, .05) if d == .06 else 0)) for i in range(k + 1)])
    for A, B in zip(K, K[1:]):
        for i in range(k): m.poly([B[i], B[i + 1], A[i + 1], A[i]], 'deri', [(i * .1, B[i][2]), (i * .1 + .1, B[i][2]), (i * .1 + .1, A[i][2]), (i * .1, A[i][2])])
def dikdortgen(m, a=2.6, b=2.05, H=1.92, tepe=4.05, rx=1.15, seed=3, dokuk=((13.6, .5, .42), (6.6, 1.2, .3)), kapi_w=1.15):
    m.over = MAT; rnd = random.Random(seed); g = gur(seed); n = {0: 88, 1: 36, 2: 20}[m.lod]; cev = dik_cev(a, b, .32, n); k = max(1, round(kapi_w / (2 * (a + b) * 1.86) * n / 2)) if m.lod < 2 else 0
    # kapı: ön ortanın iki yanı; çevre ön ortadan başladığı için pencereyi kaydırırız
    s = 0; kp = (s, s + 2 * k, min(1.78, H - .10)) if m.lod < 2 else None
    S = duvar(m, cev, H, g, kp, dokuk=dokuk); direkler(m, cev, H, rnd, 6, kp); dip_tas(m, cev, kp, rnd); dam(m, cev, H, tepe, rx, gur(seed + 5), rnd=rnd)
    if m.lod == 0:
        P = cev(0); perde(m, P[kp[0]][0] - .02, P[kp[0]][1] + .1, kp[2] - .04, 1.1, kp[2] - .18, rnd, .32)
        for x in (-rx, rx): cubuk(m, (x, 0, -.1), (x, 0, tepe - .25), .085, 'direk', 7, .03, rnd)            # iç dikmeler
        cubuk(m, (-rx - .3, 0, tepe - .22), (rx + .3, 0, tepe - .22), .07, 'direk', 6, .02, rnd)
        for i in range(-3, 4):
            for s_ in (-1, 1): cubuk(m, (i * a * .277, s_ * (b - .08), H - .02), (i * rx * .287, 0, tepe - .3), .038, 'dal', 5, .03, rnd)
def oval(m, seed=8, a=2.35, b=2.0, H=1.62, tepe=3.75):
    m.over = MAT; rnd = random.Random(seed); g = gur(seed); n = {0: 72, 1: 30, 2: 16}[m.lod]; cev = ov_cev(a, b, n); s = round(n * -.04) % n; k = max(1, round(n * .036)); kp = (round(n * .02), round(n * .02) + 2 * k, 1.42) if m.lod < 2 else None
    duvar(m, cev, H, g, kp, dokuk=((9.2, .6, .4),)); direkler(m, cev, H, rnd, 6, kp); dip_tas(m, cev, kp, rnd, .34, .4); dam(m, cev, H, tepe, .12, gur(seed + 5), sacak=.5, kat=6, delik=.17, rnd=rnd)
    if m.lod < 2:
        P = cev(0); perde(m, P[kp[0]][0] - .02, P[kp[0]][1] + .06, 1.40, 1.0, 1.3, rnd, .92 if m.lod == 0 else .92)
def kucuk(m): dikdortgen(m, a=1.62, b=1.5, H=1.55, tepe=3.15, rx=.55, seed=17, dokuk=((3.2, .4, .4),), kapi_w=.8)
def yapim(m, a=2.5, b=2.0, H=1.92, tepe=3.95, rx=1.1, seed=23):
    """Yapım hâlindeki kulübe: direkler dikilmiş, iki duvar örülmüş, biri sıvanıyor, damın bir yanı sazlanıyor."""
    m.over = MAT; rnd = random.Random(seed)
    K = [(-a, -b), (-a * .35, -b), (a * .1, -b), (a * .55, -b), (a, -b), (a, -b * .33), (a, b * .33), (a, b), (a * .33, b), (-a * .33, b), (-a, b), (-a, b * .33), (-a, -b * .33)]
    for x, y in K:
        cubuk(m, (x, y, -.25), (x + rnd.uniform(-.03, .03), y + rnd.uniform(-.03, .03), H + .02), rnd.uniform(.065, .085), 'direk', 7, .03, rnd)
        if m.lod < 2:
            for i in range(5 if m.lod == 0 else 2): q = rnd.uniform(0, 6.28); tas(m, x + cos(q) * .16, y + sin(q) * .16, 0, rnd.uniform(.07, .13), rnd)
    for p, q in (((-a - .25, -b), (a + .25, -b)), ((-a - .25, b), (a + .25, b)), ((-a, -b - .2), (-a, b + .2)), ((a, -b - .2), (a, b + .2))): cubuk(m, (*p, H + .06), (*q, H + .06), .065, 'direk', 6, .04, rnd)
    for x in (-rx, rx): cubuk(m, (x, 0, -.2), (x, 0, tepe - .05), .09, 'direk', 7, .04, rnd)
    cubuk(m, (-rx - .7, 0, tepe), (rx + .7, 0, tepe), .07, 'direk', 6, .04, rnd); U = 7 if m.lod == 0 else 4
    for i in range(U):
        t = i / (U - 1) * 2 - 1
        for s in (-1, 1): x1 = t * (rx + .5); x0 = t * (a + .1); cubuk(m, (x0 * 1.02, s * (b + .5), H - .38), (x1, -s * .16, tepe + .22), .042, 'dal', 5, .05, rnd)
    # yatay çıtalar
    if m.lod == 0:
        for k in range(7):
            t = k / 7
            for s in (-1, 1):
                if s < 0 and k > 4: continue
                y = s * (b + .42 - t * (b + .3)); z = H - .30 + t * (tepe - H + .28); x = (a + .15) * (1 - t) + (rx + .55) * t; cubuk(m, (-x, y, z + .05), (x, y, z + .05), .02, 'dal', 4, .04, rnd)
    # arka yamacın alt yarısı sazlandı
    if m.lod < 2:
        nk = 22 if m.lod == 0 else 8; KT = 3
        for k in range(KT):
            t0, t1 = k * .17, (k + 1) * .17 + .05; L = a + .35 - k * .28
            f = lambda t, d: ((b + .60 - t * (b + .55)), H - .46 + t * (tepe - H + .52) + d)
            for i in range(nk if k < 2 else int(nk * .55)):
                x0, x1 = -L + 2 * L * i / nk, -L + 2 * L * (i + 1) / nk; e0, e1 = rnd.uniform(-.05, .04), rnd.uniform(-.05, .04); y0, z0 = f(t0, .17); y1, z1 = f(t1, .10); d = rnd.uniform(.0, .03)
                m.poly([(x1, y0 - e0, z0 + e0 + d), (x0, y0 - e1, z0 + e1 + d), (x0, y1, z1), (x1, y1, z1)], 'saz', [(x1, 0), (x0, 0), (x0, .7), (x1, .7)]); m.poly([(x0, y0 - e1, z0 + e1 + d), (x1, y0 - e0, z0 + e0 + d), (x1, y0 - .10, z0 - .15), (x0, y0 - .10, z0 - .15)], 'saz', [(x0, 0), (x1, 0), (x1, .16), (x0, .16)]); m.poly([(x0, y0 - .10, z0 - .15), (x1, y0 - .10, z0 - .15), (x1, y1 - .10, z1 - .12), (x0, y1 - .10, z1 - .12)], 'saz-alt')
    # duvarlar: arka ve sağ tam örülü, sol yarım, ön başlamış
    orgu(m, (a, b), (-a, b), .02, H - .08, rnd=rnd); orgu(m, (a, -b), (a, b), .02, H - .1, rnd=rnd); orgu(m, (-a, b), (-a, -b), .02, 1.15, rnd=rnd, ust_kir=.35, tasma=.6); orgu(m, (-a, -b), (-a * .35, -b), .02, .62, rnd=rnd, ust_kir=.25, tasma=1.0); orgu(m, (a * .55, -b), (a, -b), .02, 1.2, rnd=rnd, ust_kir=.2, tasma=.5)
    # sağ duvarın dış yüzü sıvanıyor: alt kısmı bitmiş, üst kenarı düzensiz
    n = {0: 26, 1: 8, 2: 3}[m.lod]; g = gur(4); ust = [1.42 + .13 * sin(i * .45 * 26 / n + 1) + rnd.uniform(-.06, .06) - .95 * max(0, i / n - .62) / .38 for i in range(n + 1)]; ZN = 7 if m.lod == 0 else 2
    P = lambda i, j: (a + .085 + g(i / n * 3, j) * .02, -b - .05 + (2 * b + .1) * i / n, ust[i] * j / ZN)
    for i in range(n):
        for j in range(ZN): m.poly([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], 'siva', [(P(k, l)[1], P(k, l)[2]) for k, l in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))])
        p, q = P(i, ZN), P(i + 1, ZN); m.poly([p, q, (a + .02, q[1], q[2] - .01), (a + .02, p[1], p[2] - .01)], 'siva')

# ---------------------------------------------------------------- eşya
def cit(m):
    m.over = MAT; orgu(m, (-1.5, 0), (1.5, 0), .02, .92, ara=.33, sira=.05, rnd=random.Random(5), ust_kir=.12, kazik=.024, tasma=.3)
def deri_cerceve(m):
    """İki direğe gerilmiş sığır derisi."""
    m.over = MAT; r = random.Random(9)
    for s in (-1, 1): cubuk(m, (s * .86, -.02, -.1), (s * .84, .28, 1.95), .038, 'direk', 6, .03, r); cubuk(m, (s * .62, .95, -.05), (s * .80, .24, 1.62), .03, 'dal', 5, .02, r)
    cubuk(m, (-1.02, .26, 1.80), (1.02, .26, 1.80), .035, 'direk', 6, .02, r); cubuk(m, (-1.0, .05, .28), (1.0, .05, .28), .032, 'direk', 6, .02, r)
    f = lambda x, z: (x, .02 + .137 * (z - .1) / 1.0 + .055 * sin(z * 2.4) * (1 - (x / .8) ** 2), z)
    K = [(0, 1.70), (-.17, 1.62), (-.34, 1.60), (-.60, 1.70), (-.70, 1.58), (-.50, 1.36), (-.47, 1.05), (-.50, .78), (-.68, .52), (-.58, .40), (-.30, .52), (0, .44), (.30, .52), (.58, .42), (.69, .55), (.50, .80), (.47, 1.06), (.51, 1.37), (.71, 1.60), (.60, 1.70), (.34, 1.61), (.17, 1.63)]
    n = len(K); H = [[f(x * k, 1.05 + (z - 1.05) * k) for x, z in K] for k in (1, .66, .33)]
    for A, B in zip(H, H[1:]):
        for i in range(n): j = (i + 1) % n; m.poly([A[i], A[j], B[j], B[i]][::-1], 'deri-acik', [(p[0], p[2]) for p in (A[i], A[j], B[j], B[i])][::-1])
    for i in range(n): j = (i + 1) % n; c = f(0, 1.05); m.poly([H[2][i], H[2][j], c][::-1], 'deri-acik', [(H[2][i][0], H[2][i][2]), (H[2][j][0], H[2][j][2]), (0, 1.05)][::-1])
    if m.lod == 0:
        for x, z in K:
            if abs(x) > .45: q = (.85 if x > 0 else -.85, .02 + .15 * (z - .0), z + (.06 if z > 1 else -.05))
            else: q = (x, .26 if z > 1 else .05, 1.78 if z > 1 else .30)
            m.boru([f(x, z), q], .006, 'dal', n=3)
def ocak(m, comlek=True):
    """Taş çevrili ocak: kül, yanmış dallar, üç taşa oturan çömlek."""
    m.over = MAT; r = random.Random(2); m.torna([(.52, -.02), (.46, .03), (.25, .055), (.02, .06)], 12, 'kul', ust=True)
    for i in range(11): q = 2 * pi * i / 11; tas(m, cos(q) * .55, sin(q) * .55, .02, r.uniform(.10, .17), r)
    for i in range(9): q = r.uniform(0, 6.28); L = r.uniform(.3, .62); cubuk(m, (cos(q) * L, sin(q) * L, .06), (cos(q) * -.05, sin(q) * -.05, r.uniform(.10, .2)), r.uniform(.022, .038), 'komur' if i % 3 else 'direk', 5, .02, r)
    if comlek:
        for i in range(3): q = 2 * pi * i / 3 + .4; tas(m, cos(q) * .17, sin(q) * .17, .12, .10, r)
        with m.at(0, 0, .22): canak(m, 1)
def canak(m, tip=0):
    """Fikirtepe türü el yapımı kaplar: koyu, açkılı, ip delikli tutamaklı. tip 0 çanak, 1 S gövdeli çömlek, 2 küp."""
    m.over = MAT; n = 20 if m.lod == 0 else 10
    if tip == 0: pr = [(.05, 0), (.11, .02), (.165, .075), (.185, .13), (.178, .13), (.155, .075), (.09, .03), (.01, .02)]; mt = 'comlek'; k = (.178, .10)
    elif tip == 1: pr = [(.07, 0), (.14, .03), (.19, .10), (.195, .16), (.155, .225), (.150, .255), (.165, .285), (.157, .285), (.140, .255), (.145, .225), (.178, .16), (.10, .05), (.01, .04)]; mt = 'comlek'; k = (.19, .17)
    else: pr = [(.12, 0), (.22, .06), (.30, .22), (.31, .34), (.25, .50), (.20, .57), (.215, .62), (.205, .62), (.185, .57), (.23, .48), (.28, .30), (.15, .08), (.01, .06)]; mt = 'comlek-kizil'; k = (.30, .40)
    m.torna(pr, n, mt, sade=.004)
    if m.lod < 2:
        for i in range(4 if tip == 2 else 2):
            with m.at(0, 0, 0, 360 / (4 if tip == 2 else 2) * i): m.boru([(k[0] - .012, 0, k[1] - .05), (k[0] + .028, 0, k[1] - .012), (k[0] + .026, 0, k[1] + .014), (k[0] - .016, 0, k[1] + .045)], .016, mt, n=5)
def ogutme(m):
    """Semer biçimli öğütme taşı, el taşı ve buğday."""
    m.over = MAT; r = random.Random(4); n = 14; H = []
    for z, k, d in ((0, .92, 0), (.09, 1.0, 0), (.145, .93, .02), (.125, .80, .04), (.105, .5, .06)): H.append([(.33 * k * cos(2 * pi * i / n), .20 * k * sin(2 * pi * i / n), z - (d if abs(cos(2 * pi * i / n)) < .8 else d * .4) * .5) for i in range(n)])
    m.loft(H, 'tas', ust=True); 
    with m.at(.05, 0, .11, 12): m.loft([[(.07 * k * cos(2 * pi * i / 9), .15 * k * sin(2 * pi * i / 9), z) for i in range(9)] for z, k in ((0, .8), (.03, 1), (.055, .75))], 'tas', ust=True)
    m.torna([(.26, -.01), (.20, .02), (.10, .055), (.01, .07)], 10, 'bugday', ust=True) if False else None
    with m.at(.46, -.22, 0): canak(m, 0); m.torna([(.15, .06), (.10, .10), (.02, .125)], 9, 'bugday', ust=True)
def saz_demeti(m, tek=False):
    m.over = MAT; r = random.Random(6)
    for q in range(1 if tek else 5):
        x, y, z = (0, 0, 0) if tek else ((q % 3 - 1) * .34 + (.17 if q > 2 else 0), 0, .16 + (.26 if q > 2 else 0))
        with m.at(0, x, z, r.uniform(-4, 4)):
            L = .82 if tek else 1.15 + r.uniform(-.1, .1); n = 9 if m.lod == 0 else 6; H = [[(xx, rr * cos(2 * pi * i / n) * r.uniform(.9, 1.1), rr * sin(2 * pi * i / n) * r.uniform(.9, 1.1)) for i in range(n)] for xx, rr in ((-L, .17), (-L * .55, .155), (-L * .3, .115), (0, .15), (L * .35, .115), (L * .7, .16), (L, .22))]
            for A, B in zip(H, H[1:]):
                for i in range(n): j = (i + 1) % n; m.poly([A[i], A[j], B[j], B[i]], 'saz', [(i * .11, A[i][0]), (i * .11 + .11, A[i][0]), (i * .11 + .11, B[i][0]), (i * .11, B[i][0])])
            m.fill([p for p in H[0]][::-1], 'saz-alt'); m.fill(H[-1], 'saz-alt')
            for xx in (-L * .3, L * .35): m.boru([(xx, .122 * cos(2 * pi * i / 8), .122 * sin(2 * pi * i / 8)) for i in range(9)], .012, 'dal', n=4)
def tahil_kabi(m):
    """Çamurdan tahıl ambarı (kazıda çapı 1–1,70 m), üstünde saz kapak."""
    m.over = MAT; n = 24 if m.lod == 0 else 12; g = gur(6); H = [[((r + g(2 * pi * i / n, z) * .02) * cos(2 * pi * i / n), (r + g(2 * pi * i / n, z) * .02) * sin(2 * pi * i / n), z) for i in range(n)] for r, z in ((.62, -.05), (.64, .15), (.62, .40), (.55, .66), (.50, .78), (.44, .79), (.46, .62))]
    m.loft(H, 'siva', ust=False); m.torna([(.47, .60), (.3, .66), (.02, .70)], n, 'bugday', ust=True)
def odun(m):
    m.over = MAT; r = random.Random(12)
    if m.lod == 2: m.loft([[(-.7, -.4, 0), (.7, -.4, 0), (.7, .4, 0), (-.7, .4, 0)], [(-.65, -.18, .32), (.65, -.18, .32), (.65, .18, .32), (-.65, .18, .32)]], 'direk', ust=True); return
    for i in range(26 if m.lod == 0 else 12): z = .05 + .30 * (i / 26) * r.uniform(.7, 1); y = r.uniform(-.42, .42) * (1 - z * 1.1); L = r.uniform(.5, .85); d = r.uniform(-.16, .16); cubuk(m, (-L, y - d, z + r.uniform(-.03, .05)), (L, y + d, z + r.uniform(-.03, .05)), r.uniform(.022, .05), r.choice(['direk', 'dal']), 5, .06, r)
def oturak(m):
    m.over = MAT; n = 16; r = random.Random(3); H = [[((.19 + .015 * sin(i * 2.1)) * cos(2 * pi * i / n) , x, .19 + (.19 + .015 * sin(i * 2.1)) * sin(2 * pi * i / n)) for i in range(n)] for x in (-.62, 0, .62)]; H = [[(p[1], -p[0], p[2]) for p in q] for q in H]
    for A, B in zip(H, H[1:]):
        for i in range(n): j = (i + 1) % n; m.poly([A[i], A[j], B[j], B[i]], 'direk', [(i * .11, A[i][0]), (i * .11 + .11, A[i][0]), (i * .11 + .11, B[i][0]), (i * .11, B[i][0])])
    m.fill(H[0][::-1], 'dal'); m.fill(H[-1], 'dal')
def devrik(m):
    """Taş baltayla kesilip dere boyunda bırakılmış ağaç gövdesi (kazıda yaklaşık 180 meşe ve akçaağaç gövdesi bulundu)."""
    m.over = MAT; r = random.Random(14); n = 13 if m.lod == 0 else 7; X = [-2.1, -1.98, -1.2, -.2, .9, 1.7, 2.05]; R = [.07, .19, .205, .19, .17, .15, .13]; e = [r.uniform(-.05, .05) for _ in X]
    H = [[(x, ey + q * (1 + .07 * sin(i * 2.7 + x)) * cos(2 * pi * i / n), .17 + q * (1 + .07 * sin(i * 1.9 + x * 2)) * sin(2 * pi * i / n)) for i in range(n)] for x, q, ey in zip(X, R, e)]
    for A, B in zip(H, H[1:]):
        for i in range(n): j = (i + 1) % n; m.poly([A[i], B[i], B[j], A[j]][::-1], 'direk' if A[0][0] > -2.05 else 'dal', [(i * .09, A[i][0]), (i * .09, B[i][0]), (i * .09 + .09, B[i][0]), (i * .09 + .09, A[i][0])][::-1])
    m.fill(H[0][::-1] if False else H[0], 'dal'); m.fill(H[-1][::-1], 'dal')
    if m.lod < 2:
        for x, a, L in ((-.7, .9, .35), (.4, 2.2, .5), (1.2, .5, .7), (1.8, 1.9, .8)): cubuk(m, (x, .1 * cos(a), .2 + .1 * sin(a)), (x + L * .7, L * cos(a), .2 + L * sin(a)), .045, 'direk', 5, .04, r)
def kano(m):
    """Tek ağaçtan oyma kayık ve iki tahta kürek (kürekler kazıdan: 1,35 ve 1,13 m)."""
    m.over = MAT; n = 9; ST = [(-2.35, .10, .30, .30), (-2.15, .20, .18, .33), (-1.5, .30, .05, .34), (0, .33, 0, .34), (1.5, .30, .04, .35), (2.2, .19, .17, .37), (2.5, .07, .33, .36)]
    dis = [[(x, -w * cos(pi * i / n), t + (h + (t if t < h else 0) * 0 - t) * (1 - sin(pi * i / n)) + (0)) for i in range(n + 1)] for x, w, t, h in ST]; ic = [[(x * .955, -(w - .045) * cos(pi * i / n), min(h - .0, t + .07) + (h - min(h, t + .07)) * (1 - sin(pi * i / n))) for i in range(n + 1)] for x, w, t, h in ST]
    for A, B in zip(dis, dis[1:]):
        for i in range(n): m.poly([A[i], A[i + 1], B[i + 1], B[i]][::-1], 'oyma', [(A[i][0], i * .1), (A[i][0], i * .1 + .1), (B[i][0], i * .1 + .1), (B[i][0], i * .1)][::-1])
    for A, B in zip(ic, ic[1:]):
        for i in range(n): m.poly([A[i], A[i + 1], B[i + 1], B[i]], 'komur' if False else 'oyma', [(A[i][0], i * .1), (A[i][0], i * .1 + .1), (B[i][0], i * .1 + .1), (B[i][0], i * .1)])
    for k in range(len(ST) - 1):
        for i, s in ((0, 1), (n, -1)): q = [dis[k][i], dis[k + 1][i], ic[k + 1][i], ic[k][i]]; m.poly(q if s > 0 else q[::-1], 'dal')
    for A, B, s in ((dis[0], ic[0], 1), (dis[-1], ic[-1], -1)):
        for i in range(n): q = [A[i], A[i + 1], B[i + 1], B[i]]; m.poly(q if s > 0 else q[::-1], 'dal')
    for y, r, L in ((-.08, 8, 1.35), (.10, -5, 1.13)):
        with m.at(.2, y, .17, r): m.boru([(-L / 2, 0, .02), (L * .12, 0, 0)], .018, 'dal', n=5, uc=True); m.loft([[(L * .1, -.03, -.012), (L * .1, .03, -.012), (L * .1, .03, .012), (L * .1, -.03, .012)][::-1], [(L * .28, -.07, -.01), (L * .28, .07, -.01), (L * .28, .07, .01), (L * .28, -.07, .01)][::-1], [(L * .5, -.055, -.006), (L * .5, .055, -.006), (L * .5, .055, .006), (L * .5, -.055, .006)][::-1]], 'dal', ust=True)
def mezar(m):
    """Yeni kapatılmış gömü: alçak toprak yığını, çevresinde birkaç taş."""
    m.over = MAT; n = 18 if m.lod == 0 else 9; g = gur(9); m.loft([[((.80 * k + g(2 * pi * i / n, k) * .05) * cos(2 * pi * i / n), (.60 * k + g(2 * pi * i / n, k) * .05) * sin(2 * pi * i / n), z) for i in range(n)] for z, k in ((-.12, 1.12), (.02, 1.), (.10, .84), (.17, .58), (.20, .28))], 'toprak-yigin', ust=True); r = random.Random(8)
    for i in range(10): q = 2 * pi * i / 10 + r.uniform(-.2, .2); tas(m, cos(q) * .92, sin(q) * .70, 0, r.uniform(.08, .15), r)
def camur_cukuru(m):
    """Sıva çamuru karılan çukurun kenarı ve sepetten dökülmüş saman."""
    m.over = MAT; n = 20; g = gur(12); m.loft([[((R + g(2 * pi * i / n, R) * .06) * cos(2 * pi * i / n), (R * .8 + g(2 * pi * i / n, R) * .06) * sin(2 * pi * i / n), z) for i in range(n)] for R, z in ((1.15, -.1), (1.0, .06), (.85, .12), (.72, .07), (.6, .035))], 'toprak-yigin', ust=True)
g = {'on': ((-4.5, -8.5, 2.2), (0, 0, 1.6), 45), 'yakin': ((2.4, -4.4, 1.7), (.4, -1.5, 1.4), 45)}; e = {'on': ((-1.6, -3.4, 1.7), (0, 0, .7), 45)}
uret(__file__, [dict(id='dikdortgen', ad='Neolitik kulübe, dörtgen, 5 × 4 m', kur=dikdortgen, butce=(16000, 5000, 1200), gorus={**g, 'yan': ((-6, 1, 1.7), (-2.6, .2, 1), 45), 'yan2': ((6, 2.5, 1.7), (2.6, 1, 1), 45), 'ic': ((.6, -3.2, 1.6), (.4, 0, 1.2), 60)}), dict(id='oval', ad='Neolitik kulübe, oval', kur=oval, butce=(16000, 5000, 1200), gorus=g), dict(id='kucuk', ad='Neolitik kulübe, küçük', kur=kucuk, butce=(16000, 5000, 1200), gorus=g), dict(id='yapim', ad='Yapım hâlinde kulübe', kur=yapim, butce=(16000, 5000, 1500), gorus={'on': ((-4.5, -7.5, 2.2), (0, 0, 1.6), 45), 'yakin': ((7, -4, 2.2), (0, 0, 1.6), 45)}),
    dict(id='cit', ad='Dal örgü çit, 3 m', kur=cit, butce=(2600, 300, 300), gorus=e), dict(id='deri-cerceve', ad='Gerilmiş deri', kur=deri_cerceve, butce=(1200, 900, 900), gorus=e), dict(id='ocak', ad='Taşla çevrili ocak ve çömlek', kur=ocak, butce=(3000, 1500, 1500), gorus=e), dict(id='canak', ad='El yapımı çanak', kur=lambda m: canak(m, 0), butce=(900, 500, 500), gorus={'on': ((-.4, -.8, .5), (0, 0, .1), 45)}),
    dict(id='comlek', ad='El yapımı çömlek', kur=lambda m: canak(m, 1), butce=(900, 500, 500), gorus={'on': ((-.4, -.8, .5), (0, 0, .1), 45)}), dict(id='kup', ad='El yapımı küp', kur=lambda m: canak(m, 2), butce=(900, 600, 600), gorus={'on': ((-.8, -1.6, .8), (0, 0, .3), 45)}), dict(id='ogutme', ad='Öğütme taşı', kur=ogutme, butce=(1200, 900, 900), gorus={'on': ((-.6, -1.4, .9), (.1, 0, .1), 45)}),
    dict(id='saz-demeti', ad='Saz demetleri', kur=saz_demeti, butce=(1600, 900, 900), gorus=e), dict(id='saz-yuk', ad='Sırtta taşınan saz demeti', kur=lambda m: saz_demeti(m, True), butce=(500, 300, 300), gorus=e), dict(id='tahil-kabi', ad='Çamur tahıl ambarı', kur=tahil_kabi, butce=(1200, 500, 500), gorus=e), dict(id='odun', ad='Dal odun yığını', kur=odun, butce=(1500, 700, 700), gorus=e), dict(id='oturak', ad='Oturulan kütük', kur=oturak, butce=(200, 200, 200), gorus=e), dict(id='devrik', ad='Devrilmiş ağaç gövdesi', kur=devrik, butce=(400, 300, 300), gorus={'on': ((-2.6, -3.4, 1.9), (0, 0, .2), 45)}), dict(id='kano', ad='Oyma kayık ve kürekler', kur=kano, butce=(900, 700, 700), gorus={'on': ((-2.6, -3.4, 1.9), (0, 0, .2), 45)}),
    dict(id='mezar', ad='Kapatılmış gömü', kur=mezar, butce=(900, 500, 500), gorus=e), dict(id='camur-cukuru', ad='Çamur karma yeri', kur=camur_cukuru, butce=(600, 400, 400), gorus=e)])
