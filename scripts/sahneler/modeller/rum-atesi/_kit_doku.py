"""Byzantion ~MÖ 340 şehir dokusu kiti: üçgeni sıkı evler, damlar, avlu duvarı ve avlu eşyası (ev bütçesi ≤1.500 / ≤300 / ≤40).

Biçimler Olynthos, Priene (Wiegand-Schrader 1904), Eski İzmir ve Megara Hyblaea'dan (güven D). Ön cephe (sokak) -Y.
Kullanım: _kit gibi; from _kit_doku import *   (_kit'in her şeyini de verir)
"""
from _kit import *
from _kit import _agac

# ------------------------------------------------------------------ dokular
def _yaprak_dok(w=1.6, h=1.6, renk='#4F5F37', koyu='#262E1A', n=520, seed=3, boy=.055, **k):
    """Sık yaprak örtüsü (asma, sebze, çalı): üst üste binen küçük yapraklar, döşenir."""
    r = np.random.default_rng(seed); S = D.N; im = Image.new('RGB', (S, S), _c2(koyu)); H = Image.new('L', (S, S), 0); d, dh = ImageDraw.Draw(im), ImageDraw.Draw(H); c0 = D.rgb(renk)
    for i in range(n):
        x, y, a, q = r.uniform(0, S), r.uniform(0, S), r.uniform(0, 2 * np.pi), boy * S / w * r.uniform(.7, 1.3); t = i / n; c = tuple(int(255 * min(1, max(0, v * (.55 + .6 * t) * r.uniform(.86, 1.14)))) for v in c0)
        P = [(q * f * cos(a + b), q * f * sin(a + b)) for b, f in ((0, 1.25), (.6, .8), (1.1, 1.), (1.9, .62), (2.7, .75), (3.6, .75), (4.4, .62), (5.2, 1.), (5.7, .8))]
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                if -q * 2 < x + ox < S + q * 2 and -q * 2 < y + oy < S + q * 2: L = [(x + ox + u, y + oy + v) for u, v in P]; d.polygon(L, fill=c); dh.polygon(L, fill=int(40 + 200 * t)); d.line([(x + ox - .5 * q * cos(a), y + oy - .5 * q * sin(a)), L[0]], fill=tuple(int(v * .8) for v in c), width=2)
    return np.asarray(im, float) / 255, np.asarray(H, float) / 255 * .03
def _c2(h): return tuple(int(h.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
def _kir_siva(w=4., h=4., renk='#C3AE8B', alt='#B0946C', oran=.05, seed=21, **k):
    """İnce kil sıva: kerpiç sıraları altından hafifçe okunur, birkaç küçük yerde sıva aşınmış."""
    a, Ha = D.siva(w, h, renk, .07); b, Hb = D.orgu(w, h, siralar=[(.11, 'tas')] * 36, tas=alt, harc='#A1855F', derz=.014, uzun=(.36, .46), kabar=.003, egri=.004, jitter=.05); n = D.noise(seed, 2.5, 3, 80); t = np.quantile(n, 1 - oran); q = D.ss(n, t - .15, t + .25)
    y = 1 - np.indices((D.N, D.N))[0] / D.N; q = .24 + .10 * np.clip(D.noise(seed + 1, 2.4, 1, 12), -1, 1) + q * .5; return a * (1 - q[..., None]) + b * q[..., None], Ha * (1 - q) + Hb * q * 1.3
def _altust(w=4., h=4., alt='#8F4A38', ust='#E6DDCB', sinir=1.05, serit='#5A3428', **k):
    """Boyalı kaide kuşaklı badana: v metre, sinir altı koyu (yalnız z<4 duvarlarda kullan)."""
    a, H = D.siva(w, h, ust, .05); b, _ = D.siva(w, h, alt, .06); yy = (D.N - .5 - np.indices((D.N, D.N))[0]) / D.N * h; q = (yy < sinir)[..., None]; s = (np.abs(yy - sinir) < .035)[..., None]
    return np.where(s, D.rgb(serit) * (1 + D.noise(4, 2, 2, 60)[..., None] * .04), np.where(q, b, a)), H
D.tanim('yaprak', _yaprak_dok, (1.6, 1.6)); D.tanim('kir-siva', _kir_siva, (4, 4)); D.tanim('kusakli', _altust, (4, 4))
DOKU_MALZ = {**EV_MALZ, 'duvar': ('siva-kirec', dict(renk='#E6DDCB', leke=.05)), 'kiremit': ('kiremit-korinth', dict(renk='#AB5E3E', jitter=.08, yosun=.22)), 'kireme': ('siva', dict(renk='#A4583A', leke=.08)),
             'asma': ('yaprak', dict(iki_yuz=True)), 'sebze': ('yaprak', dict(renk='#66783F', koyu='#4A3F28', boy=.075, n=330)), 'tas-yass': ('kaldirim', dict(renk='#B3A68E')), 'su': ('duz-renk', dict(renk='#3C4A48', rough=.25)), 'kul': ('siva', dict(renk='#6E655A', leke=.12)), 'kirec-tas': ('stuko', dict(renk='#CABFA3', leke=.06)), 'comlek': ('siva', dict(renk='#B07F5C', leke=.09))}
D.tanim('duz-renk', lambda renk='#3C4A48', **k: D.duz(renk, .05), (2, 2))
def dm(m, *ad, **ek):
    """Doku malzemeleri; ek ile değiştirilir (ör. duvar=('kir-siva', {}))."""
    m.over = {**{k: v for k, v in DOKU_MALZ.items() if not ad or k in ad}, **ek}; m.izgara = 0
    if m.lod == 2: m.over = {k: (a, {**d, 'iki_yuz': True}) for k, (a, d) in m.over.items()}

# ------------------------------------------------------------------ duvar
def cephe(m, a, b, z1, mat='duvar', kapi=(), pen=(), sok=.8, z0=0., tepe=None, gom=.3, sokmat='moloz', cik=.045, uc=(1, 1), esik=.10, lento=True, sade=False):
    """Dışarıdan bakınca a→b (soldan sağa) duvar. Taş kaide z0-gom..sok arası öne taşar; kotlar mutlak.
    kapi: (u, en, boy, dolgu, derin) ; dolgu None: açık, ('ic', derinlik, yarı_en): içi görünen dükkân. pen: (u, v, en, boy, dolgu).
    tepe: [(u, z)...] sağdan sola kalkan. uc: kaide köşede taşsın mı."""
    A, B = Vector((*a[:2], 0)), Vector((*b[:2], 0)); L = (B - A).length; t = (B - A) / L; n = Vector((t.y, -t.x, 0)); f = lambda u, v, d=0.: A + t * u - n * d + Vector((0, 0, v)); top = [(L, z1)] + list(tepe or []) + [(0, z1)]; Q = lambda P, mt, uv=None: m.poly([f(*p) for p in P], mt, uv or [(p[0], p[1]) for p in P])
    if m.lod == 2: m.fill([f(u, v) for u, v in [(0, z0 - (gom if gom < .5 else .1)), (L, z0 - (gom if gom < .5 else .1))] + top], mat, [(0, z0), (L, z0)] + top); return
    kp = sorted([(k + (None,) * 5)[:5] for k in kapi]); kp = [(u, w, h, dl, dr or .20) for u, w, h, dl, dr in kp]; s0, s1 = [-cik * max(e, 0) for e in uc]; s1 = L - s1
    aralik = list(zip([s0] + [u + w / 2 for u, w, *_ in kp], [u - w / 2 for u, w, *_ in kp] + [s1]))
    if sok:
        for u0, u1 in aralik:
            if u1 - u0 < .02: continue
            Q([(u0, z0 - gom, -cik), (u1, z0 - gom, -cik), (u1, z0 + sok, -cik), (u0, z0 + sok, -cik)], sokmat)
            if m.lod == 0 and cik > .035: Q([(u0, z0 + sok, -cik), (u1, z0 + sok, -cik), (u1, z0 + sok + .03, 0), (u0, z0 + sok + .03, 0)], sokmat)
        for s, e in ((s0, uc[0]), (s1, uc[1])):
            if e < 0 and m.lod == 0: P = [(s, z0 - gom, -cik), (s, z0 - gom, .0), (s, z0 + sok, .0), (s, z0 + sok, -cik)]; Q(P if s > 0 else P[::-1], sokmat, [(p[2], p[1]) for p in (P if s > 0 else P[::-1])])
    vb = z0 + sok if sok else z0 - gom; k = [(0, vb)]
    for u, w, h, dl, dr in kp:
        if m.lod == 0: k += [(u - w / 2, vb), (u - w / 2, z0 + h), (u + w / 2, z0 + h), (u + w / 2, vb)]
    k += [(L, vb)] + top
    if m.lod == 0:
        ops = [Op(u, v, w, h, 'dik', derin=.16, dolgu=dl or 'karanlik') for u, v, w, h, dl in pen]; m.panel(lambda u, v, d: f(u, v, d), k, ops, mat)
        for u, v, w, h, dl in pen:                                                  # ahşap lento
            if lento: kiris_on(m, f, u - w / 2 - .12, u + w / 2 + .12, v + h, v + h + .10, .025, 'ahsap-k')
        for u, w, h, dl, dr in kp:
            u0, u1, v0, v1 = u - w / 2, u + w / 2, z0 + esik, z0 + h; c = cik if sok else 0
            for x, P in ((u0, [(u0, z0 - gom, -c), (u0, z0 - gom, dr), (u0, v1, dr), (u0, v1, -c)]), (u1, [(u1, z0 - gom, dr), (u1, z0 - gom, -c), (u1, v1, -c), (u1, v1, dr)])):
                P = [(q[0], q[1], max(q[2], -c if q[1] < z0 + sok else 0)) for q in P]; Q([p if p[1] < z0 + sok or p[2] > 0 else (p[0], p[1], 0) for p in P], mat, [(p[2], p[1]) for p in P])
            Q([(u1, v1, 0), (u0, v1, 0), (u0, v1, dr), (u1, v1, dr)], mat, [(u1, 0), (u0, 0), (u0, dr), (u1, dr)])
            if lento: kiris_on(m, f, u0 - .22, u1 + .22, v1, v1 + .16, .03, 'ahsap-k')
            if not sade:
              with m.at(*f(u, 0, 0), degrees(atan2(t.y, t.x))): m.box(-w / 2 - .12, -c - .24, z0 - gom, w / 2 + .12, 0, v0, 'sokul'); m.poly([(-w / 2, 0, v0), (w / 2, 0, v0), (w / 2, dr, v0), (-w / 2, dr, v0)], 'sokul')
            if isinstance(dl, tuple):                                                # içi görünen oda
                dp, hw = dl[1], dl[2]; x0, x1 = u - hw, u + hw; zt = v1 + .35; g = 'is-koyu'; Q([(x0, v0, dp), (x1, v0, dp), (x1, zt, dp), (x0, zt, dp)], g); Q([(x0, v0, dr), (x0, v0, dp), (x0, zt, dp), (x0, zt, dr)], g, [(0, 0), (dp, 0), (dp, zt), (0, zt)]); Q([(x1, v0, dp), (x1, v0, dr), (x1, zt, dr), (x1, zt, dp)], g, [(0, 0), (dp, 0), (dp, zt), (0, zt)]); Q([(x0, v0 - .01, dr), (x1, v0 - .01, dr), (x1, v0 - .01, dp), (x0, v0 - .01, dp)], 'avlu', [(x0, 0), (x1, 0), (x1, dp), (x0, dp)]); Q([(x0, zt, dp), (x1, zt, dp), (x1, zt, dr), (x0, zt, dr)], 'karanlik', [(0, 0), (1, 0), (1, 1), (0, 1)])
            elif dl:
                Q([(u0, v0, dr), (u1, v0, dr), (u1, v1, dr), (u0, v1, dr)], dl, [(0, 0), (1, 0), (1, 1), (0, 1)])
                for x, s in () if sade else ((u0, 1), (u1, -1)):                                      # kasa dikmeleri
                    P = [(x, v0, dr - .07), (x + s * .10, v0, dr - .07), (x + s * .10, v1, dr - .07), (x, v1, dr - .07)]; Q(P if s > 0 else P[::-1], 'ahsap-k'); P = [(x + s * .10, v0, dr - .07), (x + s * .10, v0, dr), (x + s * .10, v1, dr), (x + s * .10, v1, dr - .07)]; Q(P if s > 0 else P[::-1], 'ahsap-k', [(p[2], p[1]) for p in (P if s > 0 else P[::-1])])
    else:
        m.fill([f(*p) for p in k], mat, k)
        for u, v, w, h, dl in pen: Q([(u - w / 2, v, -.03), (u + w / 2, v, -.03), (u + w / 2, v + h, -.03), (u - w / 2, v + h, -.03)], dl or 'karanlik', [(0, 0), (1, 0), (1, 1), (0, 1)])
        for u, w, h, dl, dr in kp: Q([(u - w / 2, z0, -.03), (u + w / 2, z0, -.03), (u + w / 2, z0 + h, -.03), (u - w / 2, z0 + h, -.03)], dl if isinstance(dl, str) else 'karanlik', [(0, 0), (1, 0), (1, 1), (0, 1)])
def kiris_on(m, f, u0, u1, v0, v1, c, mat):
    """Duvar yüzünden c kadar öne çıkan yatay lento: ön, alt, iki uç."""
    P = lambda u, v, d: f(u, v, d); m.poly([P(u0, v0, -c), P(u1, v0, -c), P(u1, v1, -c), P(u0, v1, -c)], mat, [(v0, u0), (v0, u1), (v1, u1), (v1, u0)]); m.poly([P(u0, v0, 0), P(u1, v0, 0), P(u1, v0, -c), P(u0, v0, -c)], mat); m.poly([P(u0, v1, -c), P(u1, v1, -c), P(u1, v1, 0), P(u0, v1, 0)], mat)
def govde(m, x0, y0, x1, y1, z1, kapi=None, pen=None, eg=0., mahya=None, haric=(), kotlar=None, **k):
    """Dikdörtgen oda dizisi; kenarlar 0 ön, 1 sağ, 2 arka, 3 sol. mahya 'x'|'y': o eksende beşik kalkanı (eg eğim)."""
    p = dikd(x0, y0, x1, y1); kapi = kapi or {}; pen = pen or {}
    for i in range(4):
        if i in haric: continue
        a, b = p[i], p[(i + 1) % 4]; L = hypot(b[0] - a[0], b[1] - a[1]); tp = [(L / 2, z1 + eg * L / 2)] if (mahya == 'x' and i in (1, 3)) or (mahya == 'y' and i in (0, 2)) else None
        kk = dict(k); kk.update((kotlar or {}).get(i, {})); cephe(m, a, b, z1, kapi=kapi.get(i, ()), pen=pen.get(i, ()), tepe=tp, **kk)

# ------------------------------------------------------------------ damlar
def dam_yuz(m, a, b, c, d, mat='kiremit', kap=.67, kal=.09, alt=True, sirt=True, yan=(1, 1), saplama=0):
    """Kiremit yüzü: a-b saçak (dışarıdan soldan sağa). Örtü kiremitleri üçgen sırt (4+1 üçgen). alt: saçak altı."""
    A, B, C, E = map(Vector, (a, b, c, d)); t = (B - A).normalized(); L = (B - A).length; n = (B - A).cross(E - A).normalized(); up = n.cross(t); N = max(1, round(L / kap)); s = L / N; k = kap / s; q = [A, B, C, E]; uv = [((p - A).dot(t) * k, (p - A).dot(up)) for p in q]
    if (C - E).length < 1e-6: q, uv = q[:3], uv[:3]
    m.poly(q, mat, uv)
    if m.lod == 2: return
    kk = Vector((0, 0, -kal)); m.poly([A + kk, B + kk, B, A], 'kireme')
    if alt: m.poly([p + kk for p in q[::-1]], 'tahta-eski')
    if len(q) == 4:
        if yan[0]: m.poly([E + kk, A + kk, A, E], 'ahsap-k')
        if yan[1]: m.poly([B + kk, C + kk, C, B], 'ahsap-k')
    if m.lod: return
    if sirt:
        H = (E - A).dot(up); cw, ch = .10, .075; lo, hi = (E - A).dot(t), (C - A).dot(t)
        for i in range(N):
            u = (i + .5) * s; P0 = A + t * u; v = H * u / lo if u < lo else H * (L - u) / (L - hi) if u > hi and L - hi > 1e-6 else H; P1 = P0 + up * v; o = n * ch; e = t * cw
            m.poly([P0 - e, P0 + o, P1 + o, P1 - e], mat, [(u * k - cw, 0), (u * k, 0), (u * k, v), (u * k - cw, v)]); m.poly([P0 + o, P0 + e, P1 + e, P1 + o], mat, [(u * k, 0), (u * k + cw, 0), (u * k + cw, v), (u * k, v)]); m.poly([P0 - e, P0 + e, P0 + o], mat)
    if saplama:                                                                          # mertek uçları
        for i in range(saplama):
            p = A + t * (L * (i + .5) / saplama) + up * .10 + kk; q_ = p + up * .42; z = Vector((0, 0, -.11)); w = t * .045
            m.poly([p - w + z, p + w + z, p + w, p - w], 'ahsap-k'); m.poly([q_ - w + z, q_ + w + z, p + w + z, p - w + z], 'ahsap-k'); m.poly([q_ - w + z, p - w + z, p - w, q_ - w], 'ahsap-k'); m.poly([p + w + z, q_ + w + z, q_ + w, p + w], 'ahsap-k')
def mahya(m, a, b, r=.12):
    if m.lod: return
    A, B = Vector(a), Vector(b); t = (B - A).normalized(); s = Vector((0, 0, 1)).cross(t).normalized(); P = [(-r, -r * .35), (0, r * .8), (r, -r * .35)]; K = [[C + s * x + Vector((0, 0, y)) for x, y in P] for C in (A, B)]; L = (B - A).length
    for i in (0, 1): m.poly([K[0][i], K[1][i], K[1][i + 1], K[0][i + 1]], 'kiremit', [(.24, 0), (.24, L), (.43, L), (.43, 0)])
    m.poly(K[0], 'kiremit'); m.poly(K[1][::-1], 'kiremit')
TK = .13                                                                                 # dam üst yüzü duvar üstünden bu kadar yukarıda
def dam_besik(m, x0, y0, x1, y1, z, eg=.25, tasma=.40, yan=.25, eksen='x', sirt=(True, True), saplama=0, alt=True):
    if eksen == 'y':
        w, d = x1 - x0, y1 - y0
        with m.at((x0 + x1) / 2, (y0 + y1) / 2, 0, 90): return dam_besik(m, -d / 2, -w / 2, d / 2, w / 2, z, eg, tasma, yan, 'x', sirt, saplama, alt)
    yan = yan if isinstance(yan, tuple) else (yan, yan); T = 0 if m.lod == 2 else TK
    if m.lod == 2: tasma *= .5
    yc = (y0 + y1) / 2; h = (y1 - y0) / 2; zt = z + h * eg + T; ze = z - tasma * eg + T; a, b = x0 - yan[0], x1 + yan[1]
    for j, s in enumerate((1, -1)):
        P = [(a, yc - s * (h + tasma), ze), (b, yc - s * (h + tasma), ze), (b, yc, zt), (a, yc, zt)]; P = P if s > 0 else [P[1], P[0], P[3], P[2]]; yy = (yan[0] > 0, yan[1] > 0); dam_yuz(m, *P, sirt=sirt[j], saplama=saplama if sirt[j] else 0, alt=alt, yan=yy if s > 0 else yy[::-1])
    mahya(m, (a, yc, zt), (b, yc, zt)); return zt
def dam_egik(m, x0, y0, x1, y1, z_on, z_arka, tasma=.40, yan=.0, sirt=True, saplama=0, arka=True):
    """Tek eğim: ön (y0) alçak."""
    yan = yan if isinstance(yan, tuple) else (yan, yan); T = 0 if m.lod == 2 else TK; e = (z_arka - z_on) / (y1 - y0); a, b = x0 - yan[0], x1 + yan[1]; tasma = tasma if m.lod < 2 else tasma / 2
    dam_yuz(m, (a, y0 - tasma, z_on - tasma * e + T), (b, y0 - tasma, z_on - tasma * e + T), (b, y1, z_arka + T), (a, y1, z_arka + T), sirt=sirt, saplama=saplama)
    if arka and m.lod < 2: m.poly([(b, y1, z_arka - .04), (a, y1, z_arka - .04), (a, y1, z_arka + T), (b, y1, z_arka + T)], 'kireme')
def dam_toprak(m, x0, y0, x1, y1, z, mat='duvar', par=.28, kiris_=(), corten=(), ic=.32):
    """Düz toprak dam: yumuşak çamur parapet, kiriş uçları (kenar no'ları), ahşap çörten [(kenar, u oran)]."""
    p = dikd(x0, y0, x1, y1)
    if m.lod == 2: m.poly([(*q, z + .1) for q in p], 'toprak-dam'); return
    K = lambda k, zz: [(x0 + k, y0 + k, zz), (x1 - k, y0 + k, zz), (x1 - k, y1 - k, zz), (x0 + k, y1 - k, zz)]
    m.loft([K(0, z), K(-.03, z + par * .55), K(.08, z + par), K(ic, z + par * .82), K(ic + .05, z + .06)] if m.lod == 0 else [K(0, z), K(.0, z + par), K(ic, z + .06)], mat); m.poly(K(ic + (.05 if m.lod == 0 else 0), z + .06), 'toprak-dam')
    if m.lod: return
    for e in kiris_:
        a, b = Vector((*p[e], 0)), Vector((*p[(e + 1) % 4], 0)); L = (b - a).length; d = (b - a) / L; n = Vector((d.y, -d.x, 0)); N = max(2, round(L / 1.05))
        for i in range(N): c = a + d * (L * (i + .5) / N) + Vector((0, 0, z - .13)); m.boru([c, c + n * m.rng.uniform(.17, .30)], .07, 'ahsap-k', 4); q = c + n * .2
    for e, u in corten:
        a, b = Vector((*p[e], 0)), Vector((*p[(e + 1) % 4], 0)); d = (b - a).normalized(); n = Vector((d.y, -d.x, 0)); c = a.lerp(b, u) + Vector((0, 0, z + .10)); kiris(m, c - n * .1, c + n * .62 - Vector((0, 0, .06)), .16, .10, 'ahsap-eski')
def dam_sazli(m, x0, y0, x1, y1, z, eg=.84, tasma=.45, yan=.30, eksen='x', kal=.28, igne=True):
    """Kalın saz beşik: saçakta küt kesim, mahyada bağlı demet ve çapraz iğneler."""
    if eksen == 'y':
        w, d = x1 - x0, y1 - y0
        with m.at((x0 + x1) / 2, (y0 + y1) / 2, 0, 90): return dam_sazli(m, -d / 2, -w / 2, d / 2, w / 2, z, eg, tasma, yan, 'x', kal, igne)
    yc = (y0 + y1) / 2; h = (y1 - y0) / 2; zt = z + h * eg + kal; a, b = x0 - yan, x1 + yan
    if m.lod == 2:
        for s in (1, -1): P = [(a, yc - s * (h + .2), z - .2 * eg), (b, yc - s * (h + .2), z - .2 * eg), (b, yc, zt), (a, yc, zt)]; m.poly(P if s > 0 else [P[1], P[0], P[3], P[2]], 'saz')
        return zt
    W = h + tasma; pr = [(-W + .10, z - tasma * eg - .02), (-W, z - tasma * eg + kal * .7), (-W * .52, z + (h - W * .52) * eg + kal + .05), (0, zt)]; pr = pr if m.lod == 0 else [pr[0], pr[1], pr[3]]; nx = 5 if m.lod == 0 else 1; r = m.rng; J = [[0 if m.lod else r.uniform(-.035, .035) for _ in pr] for _ in range(nx + 1)]
    for s in (1, -1):
        S = [0.]
        for p, q in zip(pr, pr[1:]): S.append(S[-1] + hypot(q[0] - p[0], q[1] - p[1]))
        for i in range(nx):
            xa, xb = a + (b - a) * i / nx, a + (b - a) * (i + 1) / nx; ii = (i, i + 1) if s > 0 else (nx - i, nx - i - 1)
            if s < 0: xa, xb = b - (b - a) * i / nx, b - (b - a) * (i + 1) / nx
            for k in range(len(pr) - 1): P = lambda x, k, j: (x, yc + s * pr[k][0], pr[k][1] + (J[j][k] if k < len(pr) - 1 else J[j][-1])); m.poly([P(xa, k, ii[0]), P(xb, k, ii[1]), P(xb, k + 1, ii[1]), P(xa, k + 1, ii[0])], 'saz' if k else 'hasir-orgu', [(xa * s, S[k]), (xb * s, S[k]), (xb * s, S[k + 1]), (xa * s, S[k + 1])])
        A, B = (a, yc - s * (W - .10), pr[0][1]), (b, yc - s * (W - .10), pr[0][1]); C, E = (b, yc, z + h * eg - .03), (a, yc, z + h * eg - .03); m.poly([E, C, B, A] if s > 0 else [A, B, C, E], 'saz')
    for x, s, j in ((b, 1, nx), (a, -1, 0)):                                               # kalkan ucu kesiti
        U = [(x, yc + q, zz + J[j][k]) for k, (q, zz) in enumerate(pr)] + [(x, yc - q, zz + J[j][k]) for k, (q, zz) in list(enumerate(pr))[-2::-1]]; I = (x, yc, z + h * eg - .03); n_ = len(pr); L_, R_ = U[:n_], U[n_ - 1:]
        for P in (L_ + [I], R_ + [I]): Q = P[::-1] if s > 0 else P; m.fill(Q, 'hasir-orgu')
    if m.lod == 0:
        g = .34; zz = zt - g * eg; P = [(-g, zz + .06), (0, zt + .16), (g, zz + .06)]
        m.poly([(a - .04, yc + P[0][0], P[0][1]), (b + .04, yc + P[0][0], P[0][1]), (b + .04, yc, P[1][1]), (a - .04, yc, P[1][1])], 'hasir-orgu', [(a, 0), (b, 0), (b, .5), (a, .5)]); m.poly([(b + .04, yc + g, P[2][1]), (a - .04, yc + g, P[2][1]), (a - .04, yc, P[1][1]), (b + .04, yc, P[1][1])], 'hasir-orgu', [(a, 0), (b, 0), (b, .5), (a, .5)])
        for x, s in ((a - .04, -1), (b + .04, 1)): T = [(x, yc - g, P[0][1]), (x, yc + g, P[0][1]), (x, yc, P[1][1])]; m.poly(T if s > 0 else T[::-1], 'hasir-orgu')
        if igne:
            n = max(3, round((b - a) / 1.6))
            for i in range(n):
                x = a + (b - a) * (i + .5) / n
                for s in (1, -1): m.boru([(x + .07 * s, yc - s * .20, zt + .42), (x - .07 * s, yc + s * .70, zt - .70 * eg + .12)], .035, 'ahsap-k', 3)
    return zt

# ------------------------------------------------------------------ avlu ve sokak parçaları
def avlu_duvari(m, a, b, h=2.2, kal=.45, mat='duvar', kapi=(), sok=.7, kapak='kiremit', uc=(1, 1), ic=True, z0=0., gom=.3, uclar=(0, 0)):
    """İki yüzlü çevre duvarı; a→b dış yüz (dışarıdan soldan sağa), kalınlık içeri. kapak: 'kiremit' | 'camur' | 'tas'. uclar: açıkta kalan uçları kapat."""
    A, B = Vector((*a, 0)), Vector((*b, 0)); L = (B - A).length; t = (B - A) / L; n = Vector((t.y, -t.x, 0)); i0, i1 = A - n * kal, B - n * kal
    kk = [(u, w, hh, dl, kal / 2 - .02 if dl else kal) for u, w, hh, dl in kapi]
    cephe(m, a, b, z0 + h, mat, kk, sok=sok, uc=uc, z0=z0, gom=gom)
    if ic and m.lod < 2: cephe(m, (i1.x, i1.y), (i0.x, i0.y), z0 + h, mat, [(L - u, w, hh, dl, d) for u, w, hh, dl, d in kk], sok=sok if m.lod == 0 else 0, uc=(0, 0), z0=z0, gom=.05, cik=.03, sade=True)
    R = lambda C, s, z: C + n * s + t * (s * (uc[1] if C is B else -uc[0])) + Vector((0, 0, z0 + z)); q = {'kiremit': (.14, .0, .22), 'camur': (.05, -.02, .14), 'tas': (.06, .0, .12)}[kapak]; mt = {'kiremit': 'kiremit', 'camur': mat, 'tas': 'sokul'}[kapak]
    if m.lod == 2: return
    if kapak == 'tas': P = [(q[0], h), (q[0], h + q[2]), (-kal - q[0], h + q[2]), (-kal - q[0], h)]
    else: P = [(q[0], h + q[1] + .03), (-kal / 2, h + q[2]), (-kal - q[0], h + q[1] + .03)]
    v = 0
    for (s0, z0_), (s1, z1_) in zip(P, P[1:]): l = hypot(s1 - s0, z1_ - z0_); m.poly([R(A, s0, z0_), R(B, s0, z0_), R(B, s1, z1_), R(A, s1, z1_)], 'kireme' if kapak == 'kiremit' and l < .06 else mt, [(0, v), (L, v), (L, v + l), (0, v + l)]); v += l
    if m.lod == 0:
        m.poly([R(A, -kal, h - .001), R(B, -kal, h - .001), R(B, -kal - q[0], P[-1][1]), R(A, -kal - q[0], P[-1][1])], mt); m.poly([R(A, q[0], P[0][1]), R(B, q[0], P[0][1]), R(B, 0, h - .001), R(A, 0, h - .001)], mt)
        for C, s, e in ((A, -1, uc[0]), (B, 1, uc[1])):
            if e: continue                                                          # gönye köşe: komşu harpuşta kapatır
            T = [R(C, a_, b_) for a_, b_ in P]; m.fill(T if s > 0 else T[::-1], mt if kapak != 'kiremit' else 'kireme')
    for C, s, e in ((A, -1, uclar[0]), (B, 1, uclar[1])):
        if e: T = [C - n * 0 + Vector((0, 0, z0 - gom)), C - n * kal + Vector((0, 0, z0 - gom)), C - n * kal + Vector((0, 0, z0 + h)), C + Vector((0, 0, z0 + h))]; m.poly(T if s > 0 else T[::-1], mat)
def kapi_saciagi(m, x, y, z, w=1.9, d=.75, eg=.35):
    """Sokak kapısı üstünde küçük iki yana eğimli kiremit saçak (mahya duvara dik); duvar +Y'de."""
    if m.lod == 2: return
    zt = z + w / 2 * eg
    for s in (-1, 1):
        P = [(x + s * w / 2, y - d, z), (x + s * w / 2, y, z), (x, y, zt), (x, y - d, zt)]; P = P if s > 0 else [P[1], P[0], P[3], P[2]]; m.poly(P, 'kiremit')
        if m.lod == 0: k = Vector((0, 0, -.07)); Q = [Vector(p) for p in P]; m.poly([Q[0] + k, Q[1] + k, Q[1], Q[0]], 'kireme'); m.poly([q + k for q in Q[::-1]], 'tahta-eski'); T = [Vector((x + s * w / 2, y - d, z)) + k, Vector((x, y - d, zt)) + k, Vector((x, y - d, zt)), Vector((x + s * w / 2, y - d, z))]; m.poly(T[::-1] if s > 0 else T, 'ahsap-k')
    if m.lod == 0:
        for s in (-1, 1): kiris(m, (x + s * w * .38, y, z - .55), (x + s * w * .38, y - d * .8, z - .02), .08, .08, 'ahsap-k', uc=False)
def zemin(m, x0, y0, x1, y1, z=.04, mat='avlu'):
    if m.lod < 2: m.poly([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], mat)
def direk(m, x, y, z0, z1, r=.12, mat='ahsap-k', n=6, tas_k=True):
    """Ahşap direk, altında taş kaide."""
    if m.lod == 2: return
    if m.lod: m.kutu(x, y, z0, r * 1.8, r * 1.8, z1 - z0, mat, ust=False); return
    if tas_k: m.kutu(x, y, z0 - .02, r * 3.6, r * 3.6, .16, 'sokul')
    m.torna([(r * 1.05, z0 + (.14 if tas_k else 0)), (r * .9, z1)], n, mat) if x == 0 and y == 0 else _torna_at(m, x, y, [(r * 1.05, z0 + (.14 if tas_k else 0)), (r * .9, z1)], n, mat)
def _torna_at(m, x, y, pr, n, mat, **k):
    with m.at(x, y): m.torna(pr, n, mat, **k)
def sutunce(m, x, y, z0, z1, d=.36, mat='kirec-tas', n=10):
    """Sade Dor sütuncuk (yivsiz ev ölçeği): gövde, yastık, abaküs."""
    if m.lod == 2: return
    r = d / 2; h = z1 - z0
    with m.at(x, y, z0):
        if m.lod: m.torna([(r, 0), (r * .82, h)], 4, mat, en_az=4); return
        m.torna([(r, 0), (r * .82, h - .24), (r * 1.25, h - .12)], n, mat); m.kutu(0, 0, h - .12, d * 1.4, d * 1.4, .12, mat, alt=True, ust=False)
K_PITHOS = [(.17, 0), (.50, .78), (.44, 1.14), (.28, 1.32), (.36, 1.44)]; K_AMFORA = [(.04, 0), (.17, .44), (.06, .62), (.065, .78)]; K_TESTI = [(.09, 0), (.17, .20), (.06, .36), (.09, .46)]; K_LEKANE = [(.14, 0), (.32, .16)]
def kup(m, x, y, z=.04, tip=K_PITHOS, s=1., mat='comlek', n=6, kulp=False, rot=0):
    """Ucuz dönel çömlek; ağzı koyu."""
    if m.lod == 2: return
    P = [(r * s, h * s) for r, h in tip]; R, H = P[-1]
    with m.at(x, y, z, rot):
        if m.lod: m.torna([P[0], P[1], P[-1]] if len(P) > 2 else P, 4, mat, en_az=4, ust=True); return
        m.torna(P, n, mat); cn = tip is K_LEKANE; m.fill([(R * .95 * cos(TAU * i / n), R * .95 * sin(TAU * i / n), H - (.012 if cn else .008)) for i in range(n)], 'comlek' if cn and mat != 'cig' else mat if cn else 'karanlik', [(.5 + .1 * cos(TAU * i / n), .5 + .1 * sin(TAU * i / n)) for i in range(n)])
        if kulp:
            for g in (1, -1):
                a, b, c = (g * P[-1][0] * .8, H * .95), (g * P[1][0] * .82, H * .9), (g * P[1][0] * .72, H * .68)
                for (x0, z0), (x1, z1) in ((a, b), (b, c)): w = .02 * s + .008; Q = [(x0, -w, z0), (x0, w, z0), (x1, w, z1), (x1, -w, z1)]; m.poly(Q, mat); m.poly(Q[::-1], mat)
TAU = 2 * pi
def yatik_kup(m, x, y, z, rot, tip=K_AMFORA, s=1., mat='comlek', n=6):
    """Yan yatmış amfora/küp; ağzı yerel +X."""
    if m.lod == 2: return
    P = [(r * s, h * s) for r, h in tip]; R = max(r for r, _ in P); n = n if m.lod == 0 else 4; P = P if m.lod == 0 else [P[0], P[1], P[-1]]
    with m.at(x, y, z + R, rot):
        G = [[(h, r * cos(TAU * i / n), r * sin(TAU * i / n)) for i in range(n)] for r, h in P]
        for A, B in zip(G, G[1:]):
            for i in range(n): j = (i + 1) % n; m.poly([A[i], A[j], B[j], B[i]], mat)
        m.fill(G[-1], 'karanlik', [(.5, .5)] * n); m.fill(G[0][::-1], mat)
def kuyu_agzi(m, x, y, z=.0, r=.52, h=.55, n=7, mat='kirec-tas', dik=True):
    """Yekpare taş bilezik; dik: iki direk, kiriş ve halatlı makara yerine çıkrıksız çekme kirişi."""
    if m.lod == 2: return
    with m.at(x, y, z):
        if m.lod: m.torna([(r, 0), (r, h)], 5, mat, ust=True, mat_ust='karanlik', en_az=5); return
        m.torna([(r * 1.0, 0), (r * 1.10, h - .02), (r * 1.06, h), (r * .74, h), (r * .72, h - .30)], n, mat); m.fill([(r * .73 * cos(TAU * i / n), r * .73 * sin(TAU * i / n), h - .28) for i in range(n)], 'karanlik', [(.5, .5)] * n)
        if dik:
            for s in (-1, 1): kiris(m, (s * (r + .22), 0, 0), (s * (r + .20), 0, h + 1.15), .11, .11, 'ahsap-k', uc=False)
            kiris(m, (-r - .36, 0, h + 1.18), (r + .36, 0, h + 1.18), .10, .10, 'ahsap-k'); m.boru([(.0, 0, h + 1.14), (0, 0, h - .2)], .014, 'halat', 3)
def firin_kil(m, x, y, rot=0, s=1., n=8):
    """Kil ekmek fırını: taş sekide kubbe, koyu ağız (yerel -Y)."""
    if m.lod == 2: return
    with m.at(x, y, 0, rot, s):
        if m.lod: m.torna([(.62, 0), (.55, .45), (0, .85)], 5, 'camur-siva', en_az=5); return
        m.torna([(.66, 0), (.64, .28), (.54, .30), (.50, .58), (.30, .82), (0, .90)], n, 'camur-siva', a0=-90 - 180 / n, a1=270 - 180 / n); d = .515 * cos(pi / n) + .012; m.fill([(-.17, -d - .02, .32), (.17, -d - .02, .32), (.17, -d, .50), (.09, -d + .015, .60), (-.09, -d + .015, .60), (-.17, -d, .50)], 'is-koyu')
def odun(m, x, y, rot=0, L=1.0, n=(4, 3), r=.09):
    """İstif odun: üstü yuvarlak sıralar, uçlar açık kesit."""
    if m.lod == 2: return
    with m.at(x, y, 0, rot):
        W = n[0] * r * 2
        if m.lod: m.box(-W / 2, 0, 0, W / 2, L, n[1] * r * 1.8, 'ahsap-k'); return
        for k in range(n[1]):
            for i in range(n[0] - (k % 2)):
                cx = -W / 2 + r + (i + (k % 2) * .5) * 2 * r; cz = r + k * r * 1.75; j = m.rng.uniform(-.06, .06); P = [(cx + r * cos(a), cz + r * sin(a)) for a in (pi, pi * 1.4, pi * 1.8, .25 * pi, .75 * pi)]
                m.fill([(a, j, b) for a, b in P], 'ahsap-eski', [(a * 3, b * 3) for a, b in P])
                if k == n[1] - 1 or i in (0, n[0] - 1 - (k % 2)): m.poly([(P[3][0], j, P[3][1]), (P[3][0], L + j, P[3][1]), (P[4][0], L + j, P[4][1]), (P[4][0], j, P[4][1])], 'ahsap-k'); m.poly([(P[4][0], j, P[4][1]), (P[4][0], L + j, P[4][1]), (P[0][0], L + j, P[0][1]), (P[0][0], j, P[0][1])], 'ahsap-k'); m.poly([(P[2][0], j, P[2][1]), (P[2][0], L + j, P[2][1]), (P[3][0], L + j, P[3][1]), (P[3][0], j, P[3][1])], 'ahsap-k')
def merdiven_el(m, a, b, w=.42, n=8, mat='ahsap-k'):
    """El merdiveni: a alt, b üst nokta."""
    if m.lod: return
    A, B = Vector(a), Vector(b); s = (B - A).cross(Vector((0, 0, 1))).normalized() * w / 2
    for g in (-1, 1): m.boru([A + s * g, B + s * g], .035, mat, 3)
    for i in range(n): c = A.lerp(B, (i + .6) / n); m.boru([c - s * 1.1, c + s * 1.1], .022, mat, 3)
def basamaklar(m, x0, y0, x1, y1, z1, n, mat='sokul', yon='x', z0=0.):
    """Duvara yaslanan dış merdiven; +x (ya da +y) yönünde çıkar, altı dolu."""
    if m.lod == 2: return
    N = n if m.lod == 0 else 3
    for i in range(N):
        z = z0 + (z1 - z0) * (i + 1) / N; zb = z0 + (z1 - z0) * i / N
        if yon == 'x': a, b = x0 + (x1 - x0) * i / N, x0 + (x1 - x0) * (i + 1) / N; P = [(a, y0), (b, y0), (b, y1), (a, y1)]; F = [(a, y1), (a, y0)]
        else: a, b = y0 + (y1 - y0) * i / N, y0 + (y1 - y0) * (i + 1) / N; P = [(x0, a), (x1, a), (x1, b), (x0, b)]; F = [(x0, a), (x1, a)]
        m.poly([(*p, z) for p in P], mat); m.poly([(*F[0], zb), (*F[1], zb), (*F[1], z), (*F[0], z)], mat)
    if yon == 'x': y = [(x0, z0), (x1, z0)] + [q for i in range(N - 1, -1, -1) for q in ((x0 + (x1 - x0) * (i + 1) / N, z0 + (z1 - z0) * (i + 1) / N), (x0 + (x1 - x0) * i / N, z0 + (z1 - z0) * (i + 1) / N))]; y = [p for i, p in enumerate(y) if i == 0 or hypot(p[0] - y[i - 1][0], p[1] - y[i - 1][1]) > 1e-4]; m.fill([(a, y0, b) for a, b in y], 'moloz', y); m.poly([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], 'moloz')
    else:
        y = [(y0, z0), (y1, z0)] + [q for i in range(N - 1, -1, -1) for q in ((y0 + (y1 - y0) * (i + 1) / N, z0 + (z1 - z0) * (i + 1) / N), (y0 + (y1 - y0) * i / N, z0 + (z1 - z0) * (i + 1) / N))]; m.fill([(x1, a, b) for a, b in y], 'moloz', y); m.fill([(x0, a, b) for a, b in y[::-1]], 'moloz', y[::-1])
def asma_cardak(m, x0, y0, x1, y1, z=2.35, n=(2, 2), yan='y1', doluluk=.8):
    """Asma çardağı: direkler, kirişler, dalgalı yaprak örtüsü. yan: duvara dayanan kenar (orada direk yok)."""
    if m.lod == 2: return
    if m.lod: m.poly([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], 'asma'); return
    for i in range(n[0]): x = x0 + .15 + (x1 - x0 - .3) * i / max(1, n[0] - 1); m.with_ = None; kiris(m, (x, y0 + .1, 0), (x, y0 + .1, z), .10, .10, 'ahsap-k', uc=False); kiris(m, (x, y0 - .15, z - .02), (x, y1, z + .02), .08, .09, 'ahsap-k')
    r = m.rng; nx, ny = max(3, round((x1 - x0) / .9)), max(2, round((y1 - y0) / .9)); G = [[Vector((x0 - .1 + (x1 - x0 + .2) * i / nx + r.uniform(-.14, .14), y0 - .25 + (y1 - y0 + .25) * j / ny + (r.uniform(-.16, .16) if j < ny else 0), z + .12 + r.uniform(-.10, .26) - (.16 if j == 0 else 0))) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx):
            if r.random() > doluluk and 0 < i < nx - 1: continue
            P = [G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]]; m.poly(P[:3], 'asma'); m.poly([P[0], P[2], P[3]], 'asma')
    for i in range(0, nx): a, b = G[0][i], G[0][i + 1]; m.poly([a + Vector((.1, 0, -r.uniform(.18, .45))), b + Vector((-.05, 0, -r.uniform(.10, .35))), b, a], 'asma')
    x = x0 + .15; m.boru([(x + .1, y0 + .02, 0), (x - .04, y0 + .06, 1.1), (x + .06, y0 + .08, z)], [.05, .035, .025], 'ahsap-k', 3)
def bahce_tarh(m, x0, y0, x1, y1, sira=3, mat='sebze'):
    """Avluda küçük sebze tarhı: taş kenar, sıra sıra yapraklı kabartı."""
    if m.lod == 2: return
    m.box(x0, y0, 0, x1, y1, .12, 'toprak-dam')
    for i in range(sira):
        y = y0 + (y1 - y0) * (i + .5) / sira; w = (y1 - y0) / sira * .34
        if m.lod: continue
        m.poly([(x0 + .1, y - w, .12), (x1 - .1, y - w, .12), (x1 - .15, y, .42), (x0 + .15, y, .42)], mat); m.poly([(x1 - .1, y + w, .12), (x0 + .1, y + w, .12), (x0 + .15, y, .42), (x1 - .15, y, .42)], mat); m.poly([(x1 - .1, y - w, .12), (x1 - .1, y + w, .12), (x1 - .15, y, .42)], mat); m.poly([(x0 + .1, y + w, .12), (x0 + .1, y - w, .12), (x0 + .15, y, .42)], mat)
def sedir(m, x0, y0, x1, y1, h=.42, mat='sokul'): 
    if m.lod < 2: m.box(x0, y0, 0, x1, y1, h, mat)
def ev_sunagi(m, x, y, s=1.):
    """Avlu sunağı (Zeus Herkeios): küçük yekpare taş, başlıklı."""
    if m.lod: return
    m.kutu(x, y, 0, .62 * s, .62 * s, .16 * s, 'kirec-tas'); m.kutu(x, y, .16 * s, .46 * s, .46 * s, .56 * s, 'kirec-tas', ust=False); m.kutu(x, y, .72 * s, .60 * s, .60 * s, .13 * s, 'kirec-tas', alt=True, mat_ust='kul')
def golgelik(m, x, w, y, z, d, dus, mat):
    """İki sırık üstünde gergin bez/saz gölgelik; duvar y'de."""
    if m.lod == 2: return
    a, b = x - w / 2, x + w / 2; P = [Vector(p) for p in ((a, y - d, z - dus), (b, y - d, z - dus), (b, y, z), (a, y, z))]
    if m.lod: m.poly(P, mat); m.poly([p - Vector((0, 0, .006)) for p in P[::-1]], mat); return
    n = 3; G = [[P[0].lerp(P[1], i / n).lerp(P[3].lerp(P[2], i / n), t) - Vector((0, 0, (.10 if mat == 'bez' else 0) * sin(pi * t))) for i in range(n + 1)] for t in (0, .5, 1)]
    for A, B in zip(G, G[1:]):
        for i in range(n): m.poly([A[i], A[i + 1], B[i + 1], B[i]], mat); m.poly([v - Vector((0, 0, .012)) for v in (B[i], B[i + 1], A[i + 1], A[i])], mat)
    if mat == 'bez':                                               # sarkan ön etek
        for i in range(n): a_, b_ = G[0][i], G[0][i + 1]; k = Vector((0, 0, -.22)); m.poly([a_ + k, b_ + k, b_, a_], mat); o_ = Vector((0, .012, 0)); m.poly([b_ + k + o_, a_ + k + o_, a_ + o_, b_ + o_], mat)
    for xx in (a + .06, b - .06): kiris(m, (xx, y - d + .04, 0), (xx, y - d + .04, z - dus + .04), .07, .07, 'ahsap-k', uc=False)
def tezgah(m, x, y, w=1.7, d=.6, h=.8):
    if m.lod == 2: return
    m.box(x - w / 2, y - d / 2, h - .06, x + w / 2, y + d / 2, h, 'ahsap-k', alt=True)
    if m.lod == 0:
        for s in (-1, 1): m.box(x + s * (w / 2 - .15) - .04, y - d / 2 + .05, 0, x + s * (w / 2 - .15) + .04, y + d / 2 - .05, h - .06, 'ahsap-k', ust=False)
def sepet(m, x, y, z=0, r=.22, ic='sebze'):
    if m.lod: return
    with m.at(x, y, z): m.torna([(r * .72, 0), (r, .24)], 7, 'sepet-orgu'); m.torna([(r * 1.0, .236), (r * .5, .29), (0, .31)], 7, 'yuzgec' if ic == 'palamut' else ic)
    if ic == 'palamut':
        for i, a in enumerate((20, 95, 160, 235)): kuru_balik(m, x + .05 * cos(a), y + .05 * sin(a), z + .315 + .008 * i, r * 1.75, a, mat='palamut')
def cuval(m, x, y, z, rot=0, s=1., mat='bez'):
    """Yatık tahıl çuvalı: 6 kenarlı şişkin yastık."""
    if m.lod == 2: return
    with m.at(x, y, z, rot, s):
        if m.lod: m.kutu(0, 0, 0, .8, .45, .28, mat); return
        G = [[(px, c * cos(a), .15 + h * sin(a)) for a in [TAU * (i + .5) / 6 for i in range(6)]] for px, c, h in ((-.45, .10, .06), (-.30, .25, .16), (.30, .25, .16), (.43, .10, .05))]; m.loft(G, mat, True, True)
def _palamut(w=1., h=1., sirt='#2E3A48', yan='#8E9AA0', karin='#D3D2C6', cizgi=True, **k):
    """Balık derisi: u boy (burun 0 → kuyruk 1), v çevre (0 karın ortası, .5 sırt, 1 karın). Palamutta sırtta eğik çizgiler."""
    n = D.N; yy, xx = np.indices((n, n)); u = (xx + .5) / n; v = 1 - (yy + .5) / n; q = 1 - np.abs(v - .5) * 2; a = D.noise(3, 2, 6, 120)
    t = D.ss(q, .22, .42)[..., None]; c = D.rgb(karin) * (1 - t) + D.rgb(yan) * t; t = D.ss(q + .02 * a, .58, .70)[..., None]; c = c * (1 - t) + D.rgb(sirt) * t
    if cizgi: g = (np.sin((u * 26 + q * 9) * 2 * np.pi / 2.2) > .45) & (q > .45) & (u > .22) & (u < .93); c = np.where(g[..., None], c * .55, c)
    c = c * (1 + .05 * a)[..., None]; solungac = np.abs(u - .24 - .05 * (1 - q)) < .006; c = np.where((solungac & (q > .15) & (q < .8))[..., None], c * .5, c); goz = ((u - .085) / .011) ** 2 + ((q - .52) / .03) ** 2 < 1; c = np.where(goz[..., None], D.rgb('#15181A'), c); return np.clip(c, 0, 1), a * .001
D.tanim('palamut', _palamut, (1, 1)); D.tanim('ag-doku', lambda w=.8, h=.8, renk='#4A4030', ip='#B9A878', **k: _ag_dok(renk, ip), (.8, .8))
def _ag_dok(renk, ip):
    n = D.N; yy, xx = np.indices((n, n)) / n; a = D.noise(5, 1.6, 3, 60); t = np.zeros((n, n))
    for s in (1, -1): d = np.abs(((xx + s * yy) * 9) % 1 - .5); t = np.maximum(t, 1 - D.ss(d, .06, .11))
    c = D.rgb(renk) * (1 + .22 * a)[..., None] * (1 - t[..., None]) + D.rgb(ip) * (1 + .10 * a)[..., None] * t[..., None]; return np.clip(c, 0, 1), t * .008
def balik(m, x, y, z, L=.55, rot=0., mat='palamut', egim=0., yan=False, ac=False):
    """Palamut/orkinos: burun yerel +X yönünde. yan: yan yatık (karada). z: alt yüz."""
    if m.lod == 2: return
    K = [(0, .012, 0), (.10, .115, 0), (.30, .20, 0), (.52, .185, 0), (.76, .085, 0), (.93, .022, 0)] if m.lod == 0 else [(0, .02, 0), (.35, .20, 0), (.93, .03, 0)]; n = 8 if m.lod == 0 and L > 1 else 6 if m.lod == 0 else 4; ce, se = cos(radians(egim)), sin(radians(egim))
    with m.at(x, y, z, rot):
        def Q(s, a, k): 
            d = k * L; h, w = d * .62, d * .40; p = (h * sin(a), w * cos(a)); q = (p[1], p[0]) if yan else p; u = (.5 - s) * L; zz = q[0] + (.20 * L * (.40 if yan else .62)); return (u * ce - (zz) * se * 0, q[1], zz * 1. + u * se)
        G = [[Q(s, -pi / 2 + TAU * i / n, k) for i in range(n + 1)] for s, k, _ in K]
        for i in range(len(K) - 1):
            for j in range(n): m.poly([G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]][::-1 if yan else 1], mat, [(K[i][0], j / n), (K[i + 1][0], j / n), (K[i + 1][0], (j + 1) / n), (K[i][0], (j + 1) / n)][::-1 if yan else 1])
        c = Q(.92, 0, 0); H = .17 * L
        def fin(P): m.poly([(p[0], c[1] + (p[1] if yan else 0), c[2] + (0 if yan else p[1])) for p in P], 'yuzgec')
        fin([(c[0] + .02 * L, 0), (c[0] - .10 * L, H), (c[0] - .035 * L, 0)]); fin([(c[0] + .02 * L, 0), (c[0] - .035 * L, 0), (c[0] - .10 * L, -H)])
        if m.lod == 0: b = .5 * L; fin([(b - .34 * L, .11 * L), (b - .56 * L, .10 * L), (b - .40 * L, .19 * L)])
BALIK_MALZ = dict(palamut=('palamut', dict(rough=.35, iki_yuz=True)), orkinos=('palamut', dict(sirt='#2C3440', yan='#77828A', cizgi=False, rough=.3)), yuzgec=('duz-renk', dict(renk='#39444E', iki_yuz=True)), kuru=('palamut', dict(sirt='#4B4944', yan='#96907F', karin='#B8A98C', iki_yuz=True)), et=('siva', dict(renk='#8E3B32', leke=.06)), ag=('ag-doku', dict(iki_yuz=True)), tuz=('siva-kirec', dict(renk='#E8E4DA')))
def kuru_balik(m, x, y, z, L=.42, rot=0., dik=False, mat='kuru'):
    """Yarılıp açılmış, kurutulan palamut: ince çift yüzlü yaprak (6 üçgen). dik: kuyruktan asılı."""
    if m.lod == 2: return
    P = [(.5, 0), (.28, .15), (-.18, .12), (-.40, .02), (-.52, .10), (-.47, 0), (-.52, -.10), (-.40, -.02), (-.18, -.12), (.28, -.15)]; P = P if m.lod == 0 else [P[0], P[1], P[3], P[7], P[9]]
    with m.at(x, y, z, rot):
        if dik: m.fill([(q * L, 0, -(.52 + p) * L) for p, q in P], mat, [(.5 - p, .27 + q * 1.5) for p, q in P])
        else: m.fill([(p * L, q * L, .03 * abs(q) * 0) for p, q in P], mat, [(.5 - p, .27 + q * 1.5) for p, q in P])
def catal(m, x, y, h, r=.05, yon=1):
    """Çatal başlı direk; çatal X yönünde açılır (yon=0: Y)."""
    if m.lod == 2: return
    kutuk(m, (x, y, -.25), (x, y, h), r, n=5)
    if m.lod == 0:
        for s in (-1, 1): d = (s * .12, 0) if yon else (0, s * .12); kiris(m, (x, y, h - .06), (x + d[0], y + d[1], h + .20), .05, .05, 'ahsap-k')
# ticaret amforaları: (yarıçap, kot) kesiti, dip ucu z=0; kulp üst/alt (kot), renk
AMF = {'sakiz': ([(.022, 0), (.030, .05), (.085, .22), (.138, .34), (.165, .44), (.175, .50), (.060, .575), (.050, .72), (.054, .76), (.054, .785)], (.715, .52), '#C9A27C'),
       'korinth': ([(.030, 0), (.045, .05), (.125, .20), (.170, .29), (.195, .37), (.180, .47), (.085, .535), (.072, .62), (.090, .65), (.090, .67)], (.605, .49), '#D9C29A'),
       'thasos': ([(.040, 0), (.030, .08), (.075, .25), (.128, .37), (.160, .47), (.150, .545), (.058, .62), (.050, .75), (.064, .775), (.064, .80)], (.735, .57), '#A8714F'),
       'herakleia': ([(.034, 0), (.036, .05), (.095, .24), (.140, .34), (.165, .43), (.155, .50), (.065, .575), (.055, .70), (.066, .725), (.066, .75)], (.685, .525), '#945645'),
       'sinope': ([(.028, 0), (.040, .05), (.115, .20), (.148, .28), (.162, .35), (.165, .48), (.075, .565), (.052, .69), (.064, .72), (.064, .745)], (.68, .515), '#B98662')}
AMF_MALZ = {'a-' + k: ('comlek10', dict(renk=v[2])) for k, v in AMF.items()}
def uzak_kap(m, P, mat):
    """Uzakta tek kap: dip, karın, ağız (4 yüz). torna uzakta karın noktasını atar, kap sopaya döner; burada atılmaz."""
    m.loft([[(r * cos(TAU * (i + .5) / 4), r * sin(TAU * (i + .5) / 4), z) for i in range(4)] for r, z in P], mat, True)
def donel_normal(P):
    """Dönel gövde kesitinin (r, z) köşe normalleri: komşu iki parçanın boyla ağırlıklı ortalaması."""
    S = [(d - b, a - c) for (a, b), (c, d) in zip(P, P[1:])]; S = [S[0], *S, S[-1]]; N = [(a + c, b + d) for (a, b), (c, d) in zip(S, S[1:])]; return [(a / max(1e-9, hypot(a, b)), b / max(1e-9, hypot(a, b))) for a, b in N]
def amf(m, x, y, z, tip='thasos', rot=0., yat=None, s=1., ince=True, tipa=False, egik=0., n_=None, kot=None, sade=None):
    """Taşıma amforası. yat: None dik; (yön) yatık, ağzı yerel +X'e bakar. egik: dik durana yana yatıklık (derece, yerel X). ince: yakın sıra (tam kulplar).
    sade: kümeler için {lod: (kenar sayısı, kesit noktaları, kulp noktası)}; ilk nokta 0 değilse dip gömülüdür (tabanı çizilmez), -1 ise dip tek noktada biter. Son nokta -2 ise ağız, kulp düzleminde bir kama kenarıdır (boyun ve kulp izi, kapaksız)."""
    if m.lod == 2: return
    P, (ku, ka), _ = AMF[tip]; P = [(r * s, h * s) for r, h in P]; mat = 'a-' + tip; H = P[-1][1]; tam = ince and m.lod == 0; n = (n_ or 13) if tam else 8 if m.lod == 0 else 6; Q = P if tam else [P[i] for i in ((0, 2, 4, 5, 6, 9) if m.lod == 0 else (0, 4, 5, 6, 9))]; R = max(r for r, _ in P); kn = 5 if tam else 3
    if sade: n, ix, kn = sade[m.lod]; Q = [P[i] if i >= 0 else (0., P[0][1]) if i == -1 else P[9] for i in ix]
    e = radians(egik)
    def T(px, py, pz):
        if yat is None: return (px * cos(e) + pz * sin(e), py, -px * sin(e) + pz * cos(e))
        return (pz, py, px + (R if kot is None else kot))
    with m.at(x, y, z, rot if yat is None else yat):
        G = [[T(r * cos(TAU * (i + .5) / n), r * sin(TAU * (i + .5) / n), h) for i in range(n)] for r, h in Q]; c = 1 if yat is None else -1; v = 0; kama = sade and ix[-1] == -2
        if kama: G[-1] = [T(P[9][0] * (1 if cos(TAU * (i + .5) / n) > 0 else -1), 0, H) for i in range(n)]
        NR = donel_normal(Q); t0 = Vector(T(0, 0, 0)); Nk = lambda k_, i: Vector(T(NR[k_][0] * cos(TAU * (i + .5) / n), NR[k_][0] * sin(TAU * (i + .5) / n), NR[k_][1])) - t0; puruz = m.lod == 0 or not sade      # V10: gölge yüz yüz kırılmasın
        for q0, ((A, B), (ra, ha), (rb, hb)) in enumerate(zip(zip(G, G[1:]), Q, Q[1:])):
            l = hypot(rb - ra, hb - ha)
            for i in range(n): j = (i + 1) % n; rr = max(ra, rb) * TAU / n; k = 1 if ra == 0 else 0; son = B[j] == B[i]; q_ = [A[i], A[j], B[j]] if son else [A[i], A[j], B[j], B[i]]; uv_ = [(i * rr, v), ((i + 1) * rr, v), ((i + 1) * rr, v + l), (i * rr, v + l)][k:len(q_)][::c]; nn = [Nk(q0, i), Nk(q0, i + 1), Nk(q0 + 1, i + 1), Nk(q0 + 1, i)][k:len(q_)][::c]; m.kart(q_[k:][::c], mat, uv_, nn) if puruz else m.poly(q_[k:][::c], mat, uv_)
            v += l
        d = .004 if not tipa else 0; kama or m.fill([T(Q[-1][0] * (.80 if tam and not tipa else 1) * cos(TAU * (i + .5) / n), Q[-1][0] * (.80 if tam and not tipa else 1) * sin(TAU * (i + .5) / n), H - .001 - (.03 if tam and not tipa else 0)) for i in range(n)][::c], 'mantar' if tipa else 'karanlik', [(.5, .5)] * n)
        if tam and not tipa: A = G[-1]; B = [T(Q[-1][0] * .80 * cos(TAU * (i + .5) / n), Q[-1][0] * .80 * sin(TAU * (i + .5) / n), H - .031) for i in range(n)]; [m.poly([A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]][::c], mat) for i in range(n)]
        if not sade or ix[0] == 0: m.fill([p for p in G[0][::-c]], mat)
        if m.lod: return
        ku, ka = ku * s, ka * s; ru = np.interp(ku, [h for _, h in P], [r for r, _ in P]); ra = np.interp(ka, [h for _, h in P], [r for r, _ in P]); dis = ru + .062 * s
        for g in (1, -1):
            K = [(ru * .7, ku), (dis * .92, ku + .022 * s), (dis * 1.06, ku - .02 * s), (max(ra * .80, dis), ka + .02 * s), (ra * .86, ka)] if kn == 5 else [(ru * .7, ku), (dis, ku + .015 * s), (max(ra * .80, dis), ka + .03 * s), (ra * .86, ka)] if kn == 4 else [(ru * .7, ku), (dis, ku + .01), (ra * .8, ka)]
            m.boru([Vector(T(g * a, 0, h)) for a, h in K], .0125 * s, mat, 4 if tam and not n_ and not sade else 3)
D.tanim('cit-orgu', lambda w=1.2, h=1.2, renk='#7A6446', **k: _cit_orgu(w, h, renk), (1.2, 1.2))
def _cit_orgu(w, h, renk='#7A6446'):
    """Örme dal çit: yatay dallar dikmelerin önünden arkasından geçer."""
    yy, xx = np.indices((D.N, D.N)); x, y = xx / D.N, yy / D.N; n = 16; k = np.floor(y * n); f = y * n - k; p = np.sin(2 * np.pi * (x * 3) + np.pi * k); H = (1 - (2 * f - 1) ** 2) * .5 * (.6 + .4 * p) * .05; t = np.random.default_rng(3).normal(0, .1, n)[k.astype(int)]; g = D.noise(4, 1.5, 3, 200, aniso=(5, .3)) * .08
    c = D.rgb(renk) * ((1 + t + g) * (.62 + .38 * np.clip(H / .035, 0, 1)))[..., None]; return c, H
D.tanim('sepet-orgu', lambda w=.42, h=.42, renk='#B0935C', **k: (lambda cH: (cH[0], cH[1] * .2))(_cit_orgu(w, h, renk)), (.42, .42))
DOKU_MALZ['sepet-orgu'] = ('sepet-orgu', {})
def _cuval_dok(w=.8, h=.8, renk='#B59E74', **k):
    n = D.N; yy, xx = np.indices((n, n)) / n; a = D.noise(3, 2, 2, 40); f = 40; o = .5 + .25 * np.sin(2 * np.pi * f * xx) * np.sign(np.sin(2 * np.pi * f * yy * .5) + .01) + .25 * np.sin(2 * np.pi * f * yy); return np.clip(D.rgb(renk) * (.86 + .22 * o + .10 * a)[..., None], 0, 1), o * .003 + a * .002
D.tanim('bez-kaba', _cuval_dok, (.8, .8))
EV_BUTCE = (1500, 300, 40)

def parca_say(kur, l=0):
    """Düğüm düğüm üçgen sayısı (bütçe ayarı için)."""
    m = M(l); kur(m); return {k: sum(len(Q) - 2 for Q, *_ in F) for k, F in m.parts.items()}
SADE = {'ahsap-eski': ('ahsap-k', 1.12), 'comlek-koyu': ('comlek', .74), 'kireme': ('kiremit', .95), 'halat': ('hasir-orgu', 1.), 'sokul': ('kirec-tas', .93), 'toprak-dam': ('avlu', .92), 'kul': ('kirec-tas', .42), 'camur-siva': ('duvar', .92), 'kepenk': ('kapi-tek', 1.)}
def sadele(kur, harita=SADE):
    """Yakın malzemeleri birleştirir (model başına ≤ 12 malzeme); ton çarpanı köşe rengine gider."""
    def k2(m):
        kur(m)
        for F in m.parts.values(): F[:] = [(Q, harita[a][0], uv, t * harita[a][1]) if a in harita else (Q, a, uv, t) for Q, a, uv, t in F]
    return k2
_varyantlar = varyantlar
def varyantlar(V, dosya, harita=SADE): _varyantlar({a: (sadele(k, harita), b, g) for a, (k, b, g) in V.items()}, dosya)
if '--parca' in sys.argv:                          # python build.py --parca : bütçe dökümü, çizmeden
    def varyantlar(V, dosya, harita=None):
        for a, (k, b, g) in V.items(): print(a or 'ana', [sum(parca_say(k, l).values()) for l in range(3)], parca_say(k), 'orta', parca_say(k, 1), 'uzak', parca_say(k, 2))
from ist3d import antik10 as _A10; _A10.uygula()                       # V10: taş, tuğla, kerpiç, saz, ahşap ve mermer dokuları (antik10.py)
