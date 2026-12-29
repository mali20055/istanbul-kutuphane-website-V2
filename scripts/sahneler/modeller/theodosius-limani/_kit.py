"""Byzantion ~MÖ 340 ortak kiti: boyalı desen dokuları, Dor düzeni, Korinth kiremitli çatı, ahşap ve taş küçük parçalar.

Bütün biçimler benzer yapılardan (Assos, Aphaia, Olynthos, Eretria); Byzantion'dan kalıntı yok (güven D).
Kullanım (build.py başında):
    import sys; from pathlib import Path
    sys.path[:0] = [str(Path(__file__).resolve().parents[1]), str(Path(__file__).resolve().parents[2] / 'ortak')]
    from _kit import *
"""
import sys
from pathlib import Path
_o = str(Path(__file__).resolve().parents[1] / 'ortak')
if _o not in sys.path: sys.path.insert(0, _o)
from ist3d import *
from ist3d import dokular as D
import numpy as np
from PIL import Image, ImageDraw
from mathutils import Vector

# ------------------------------------------------------------------ renkler (MIMARI-AYRINTI §7, YAKIN-PLAN §2.4)
SIVA, TAS, KIRMIZI, KOYU, KREM, KIREMIT, KUMTASI = '#E8E2D4', '#D9C7A8', '#9E3B26', '#3C465C', '#D8C6A0', '#B8643F', '#A08B70'
MAVI, SARI, BRONZ = '#34476A', '#C8963E', '#8A6A3A'

# ------------------------------------------------------------------ boyalı desenler
def _c(h): return tuple(int(h.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
def _yaprak(d, cx, cy, a, r0, r1, w, renk):
    """Tabanı (cx,cy)'de, a yönünde (derece, yukarı 90) damla yaprak."""
    from math import cos, sin, radians, pi
    ca, sa = cos(radians(a)), sin(radians(a)); P = []
    for i in range(25):
        t = i / 24; q = r0 + (r1 - r0) * t; e = w * (sin(pi * t ** 1.6) ** .8 if 0 < t < 1 else 0); P.append((q, e))
    P += [(q, -e) for q, e in P[::-1]]; d.polygon([(cx + q * ca - e * sa, cy - (q * sa + e * ca)) for q, e in P], fill=renk)
def _sarmal(d, cx, cy, r, yon, renk, kal, tur=1.6, bas=90):
    from math import cos, sin, radians
    P = []
    for i in range(60):
        t = i / 59; a = radians(bas + yon * 360 * tur * t); q = r * (1 - .86 * t); P.append((cx + q * cos(a), cy - q * sin(a)))
    d.line(P, fill=renk, width=max(2, int(kal)), joint='curve')
def desen(w=1., h=.25, tip='anthemion', zemin=KREM, a=KIRMIZI, b=KOYU, n=2, surum=3, **k):
    """Boyalı bezeme: anthemion | meander | dil | kaset | antefiks | orgu | dalga | serit | govde-bant. v aşağıdan yukarı."""
    S = 1024; im = Image.new('RGB', (S, S), _c(zemin)); d = ImageDraw.Draw(im); za, zb, zz = _c(a), _c(b), _c(zemin)
    if tip == 'anthemion':          # sırayla palmet ve lotus, altta sarmal, üst-alt bant
        d.rectangle([0, 0, S, S * .07], fill=za); d.rectangle([0, S * .93, S, S], fill=zb); e = S / n; sx = 1
        for i in range(-1, n + 1):
            cx = (i + .5) * e; by = S * .80
            L = Image.new('RGBA', (S, S), (0, 0, 0, 0)); q = ImageDraw.Draw(L)
            # x ve y ölçeği: çizim karede, döşeme w×h
            f = (h / w)                                                     # yatay sıkıştırma
            K = lambda x, y: (cx + (x) * f, by - y)
            R = S * .66
            for j in range(9 if i % 2 == 0 else 5):
                m_ = 9 if i % 2 == 0 else 5; an = (-78 + 156 * j / (m_ - 1)) if m_ == 9 else (-44 + 22 * j); r = R * (1 - .30 * abs(an) / 90)
                P = []
                for s_ in range(33):
                    t = s_ / 32; tt = t * 2 if t <= .5 else 2 - 2 * t; o = (1 if t <= .5 else -1) * S * (.050 if m_ == 9 else .062) * (sin(pi * min(1, tt) ** 1.7) if tt < 1 else 0)
                    q_ = S * .10 + (r - S * .10) * tt; A = radians(90 - an); P.append(K(q_ * cos(A) - o * sin(A), q_ * sin(A) + o * cos(A)))
                d.polygon(P, fill=za if (m_ == 9 and j % 2 == 0) or m_ == 5 else zb)
            for sg in (-1, 1):
                P = []
                for s_ in range(50):
                    t = s_ / 49; A = radians(90 + sg * (-40 + 480 * t)); q_ = S * .12 * (1 - .8 * t); P.append(K(sg * S * .20 + q_ * cos(A), S * .0 + q_ * sin(A)))
                d.line(P, fill=zb, width=16, joint='curve')
            d.ellipse([cx - S * .055 * f, by - S * .055, cx + S * .055 * f, by + S * .055], fill=za)
    elif tip == 'meander':
        e = S / n; t = S * .10; fx = 1
        d.rectangle([0, 0, S, S * .08], fill=zb); d.rectangle([0, S * .92, S, S], fill=zb)
        for i in range(n):
            x = i * e; Y = lambda v: S * (1 - v); X = lambda u: x + u * e
            P = [(0, .2), (.8, .2), (.8, .8), (.22, .8), (.22, .42), (.52, .42), (.52, .6)]
            d.line([(X(u), Y(v)) for u, v in P], fill=za, width=int(S * .085)); d.line([(X(.8), Y(.2)), (X(1.), Y(.2))], fill=za, width=int(S * .085))
            for u, v in P: d.rectangle([X(u) - S * .042, Y(v) - S * .042, X(u) + S * .042, Y(v) + S * .042], fill=za)
    elif tip == 'dil':              # dil/yumurta dizisi
        e = S / n
        for i in range(n):
            x = i * e; r = za if i % 2 == 0 else zb
            d.rectangle([x + e * .14, S * .0, x + e * .86, S * .55], fill=r); d.pieslice([x + e * .14, S * .12, x + e * .86, S * .92], 0, 180, fill=r)
            d.rectangle([x + e * .30, S * .0, x + e * .70, S * .5], fill=zz); d.pieslice([x + e * .30, S * .20, x + e * .70, S * .78], 0, 180, fill=zz)
        d.rectangle([0, 0, S, S * .08], fill=zb)
    elif tip == 'orgu':
        for i in range(n):
            e = S / n; cx = (i + .5) * e
            for sg, r in ((1, za), (-1, zb)):
                P = [(i * e + e * t / 24, S * .5 - sg * S * .30 * sin(pi * t / 24) * (1 if i % 2 else -1)) for t in range(25)]; d.line(P, fill=r, width=int(S * .13), joint='curve')
            d.ellipse([cx - e * .12, S * .4, cx + e * .12, S * .6], fill=za)
        d.rectangle([0, 0, S, S * .07], fill=zb); d.rectangle([0, S * .93, S, S], fill=zb)
    elif tip == 'dalga':
        e = S / n; d.rectangle([0, S * .72, S, S], fill=zb)
        for i in range(-1, n + 1):
            P = [(i * e, S * .75)]
            for t in range(20): A = radians(180 - 250 * t / 19); q_ = e * .42 * (1 - .55 * t / 19); P.append((i * e + e * .5 + q_ * cos(A) * 1.1, S * .52 - q_ * sin(A) * 1.0))
            P += [(i * e + e * 1.05, S * .75)]; d.polygon(P, fill=zb)
    elif tip == 'kaset':            # tavan kaseti: krem çıta, kırmızı iç çerçeve, koyu mavi göbek, sarı yıldız
        d.rectangle([S * .10, S * .10, S * .90, S * .90], fill=za); d.rectangle([S * .16, S * .16, S * .84, S * .84], fill=zz); d.rectangle([S * .20, S * .20, S * .80, S * .80], fill=_c(MAVI))
        for j in range(8): _yaprak(d, S / 2, S / 2, 45 * j, 6, S * .20, S * .030, _c(SARI))
        d.ellipse([S * .47, S * .47, S * .53, S * .53], fill=_c(KREM))
    elif tip == 'friz':             # uzak düzey için triglif-metop bandı: 1 birim
        d.rectangle([0, 0, S, S * .10], fill=za); d.rectangle([0, S * .92, S, S], fill=za); d.rectangle([S * .30, 0, S * .70, S], fill=zb)
        for q in (.43, .57): d.rectangle([S * (q - .02), S * .14, S * (q + .02), S], fill=tuple(int(v * .6) for v in zb))
    elif tip == 'antefiks':         # tek palmet, 0-1 UV
        d.rectangle([0, S * .90, S, S], fill=za)
        for j in range(9): an = -84 + 21 * j; _yaprak(d, S / 2, S * .70, 90 - an, S * .10, S * (.62 - .16 * abs(an) / 90), S * .050, za if j % 2 == 0 else zb)
        for sg in (-1, 1): _sarmal(d, S * .5 + sg * S * .22, S * .74, S * .15, sg, zb, 22, 1.5, 90)
        d.ellipse([S * .44, S * .64, S * .56, S * .76], fill=za)
    elif tip == 'pano':             # duvar altı boyalı kuşak: b alt, a ince bant, üstü zemin
        d.rectangle([0, S * k.get('alt', .55), S, S], fill=zb); d.rectangle([0, S * (k.get('alt', .55) - .05), S, S * k.get('alt', .55)], fill=za)
    im = im.resize((D.N, D.N), Image.LANCZOS); c = np.asarray(im, float) / 255
    m_ = D.mikro('white_plaster_02'); g = D.noise(41, 2., 1, 60); s = D.ss(D.noise(43, 1.6, 6, 200), 1.5, 2.6)[..., None] * .35
    c = c * (1 + m_ * .02 + g * .03)[..., None]; c = c * (1 - s) + D.rgb(zemin) * s * .97     # hafif solma
    return c, m_ * .0006
D.tanim('anthemion', desen, (.9, .30), tip='anthemion', n=2)
D.tanim('meander', desen, (.8, .16), tip='meander', n=4)
D.tanim('dil', desen, (.8, .14), tip='dil', n=8)
D.tanim('orgu-bant', desen, (.8, .16), tip='orgu', n=4)
D.tanim('dalga', desen, (.8, .16), tip='dalga', n=4)
D.tanim('pano', desen, (1., 1.), tip='pano', zemin='#E4DAC6', a='#5A423D', b='#9E3B26', alt=.86)
D.tanim('kaset', desen, (.9, .9), tip='kaset')
D.tanim('friz-bant', desen, (1., 1.), tip='friz', zemin=SIVA)
D.tanim('antefiks', desen, None, tip='antefiks')

MALZEME = {   # ortak takma adlar
    'siva-ak': ('stuko', dict(renk=SIVA)), 'kirmizi': ('stuko', dict(renk=KIRMIZI, leke=.06)), 'koyu': ('stuko', dict(renk=KOYU, leke=.06)),
    'krepis': ('kesme-tas', dict(tas=TAS, siralar=[(1 / 3, 'tas')] * 12, uzun=(1.1, 1.5), derz=.006, kabar=.005, jitter=.045)),
    'doseme': ('mermer-doseme', dict(renk='#D6C8AC', damar='#C2B292')),
    'cella': ('isodomik', dict(tas='#E2DACA', harc='#CFC5B2', jitter=.022, ton=.006, derz=.005, kabar=.006)),
    'kiremit': ('kiremit-korinth', dict(renk=KIREMIT)),
    'kireme': ('siva', dict(renk='#B56A48', leke=.08)),               # tek renk pişmiş toprak
}
def malzeme(m, *ad, **ek):
    """Ortak takma adları (verilen adlar; boşsa hepsi) ve ek takma adları modele koyar."""
    m.over = {**{k: v for k, v in MALZEME.items() if not ad or k in ad}, **ek}

# ------------------------------------------------------------------ Dor düzeni
def dor_sutun(m, x, y, z, h, d, mat='siva-ak', bant='kirmizi', yiv=20, daral=.80, n=16, orta=True):
    """340 Doru: 20 keskin yiv, hafif entasis, dik ekhinus, boyunda halkalar. h başlık dahil."""
    r, rt = d / 2, d / 2 * daral; ab = d * 1.158; ha = d * .21; he = d * .23; hs = h - ha - he
    with m.at(x, y, z):
        if m.lod == 2: m.torna([(r, 0), (rt, hs + he)], 5, mat, en_az=5); m.kutu(0, 0, h - ha, ab, ab, ha, mat); return
        P = [(r + (rt - r) * (t * .55 + .45 * t * t), hs * t) for t in ((0, .5, 1) if m.lod == 0 else (0, 1))]
        if m.lod == 0:
            if not orta: P = [P[0], None, P[2]]
            zb = hs - d * .16; rb = rt + (r - rt) * .05
            m._yivli([q for q in (P[0], P[1], (rb, zb)) if q], yiv, mat, .08); m.torna([(rb * .955, zb), (rb * .955, zb + .022), (rb, zb + .03), (rt * 1.0, hs - .05)], yiv, mat)
            m.torna([(rt * 1.0, hs - .05), (rt * 1.05, hs - .045), (rt * 1.05, hs)], n, bant)
        else: m.torna(P, 10, mat, en_az=8)
        a = ab / 2 * .985; m.torna([(rt * 1.04, hs), (rt * 1.04 + (a - rt) * .62, hs + he * .55), (a * .97, hs + he * .86), (a * .97, hs + he)], n, mat)
        m.kutu(0, 0, hs + he, ab, ab, ha, mat, alt=True)

def triglif(m, u, z, w, h, mat='koyu', kal=.06):
    """Yüzü y=-kal'da, u merkez, z alt."""
    x0 = u - w / 2; e = w / 12; hb = h * .13; zt = z + h - hb
    # profil: yarım oluk, but, oluk, but, oluk, but, yarım oluk
    P = [(0, 0), (1, 1), (3, 1), (4, 0), (5, 1), (7, 1), (8, 0), (9, 1), (11, 1), (12, 0)]; P = [(x0 + a * e, -kal * (.25 + .75 * b)) for a, b in P]
    if m.lod: m.poly([(x0, -kal, z), (x0 + w, -kal, z), (x0 + w, -kal, z + h), (x0, -kal, z + h)], mat); return
    for (a, b), (c, d) in zip(P, P[1:]): m.poly([(a, b, z), (c, d, z), (c, d, zt), (a, b, zt)], mat)
    m.box(x0, -kal * 1.12, zt, x0 + w, 0, z + h, mat, alt=True, ust=False)

def sacaklik(m, xy, z, birim, mat='siva-ak', ha=.70, hf=.75, hg=.35, tas=.60, tw=.50, koyu='koyu', kir='kirmizi', damla=True, mutul=True, silme_mat=None):
    """Dor saçaklığı. xy: arşitrav dış yüzü (CCW, dik köşeli). birim: kenar başına triglif aralığı sayısı. Geison üst kotunu döndürür."""
    n = len(xy); z1, z2, z3 = z + ha, z + ha + hf, z + ha + hf + hg
    if m.lod == 2:
        for i in range(n):
            p, q = xy[i], xy[(i + 1) % n]; L = hypot(q[0] - p[0], q[1] - p[1]); k = birim[i]; P = lambda e, zz: (*e, zz)
            if not k: m.poly([P(p, z), P(q, z), P(q, z2), P(p, z2)], mat); continue
            m.poly([P(p, z), P(q, z), P(q, z1), P(p, z1)], mat); m.poly([P(p, z1), P(q, z1), P(q, z2), P(p, z2)], 'friz-bant', [(.2, 0), (k + .8, 0), (k + .8, 1), (.2, 1)])
        m.silme(xy, z2, [(0, 0), (tas, hg * .3), (tas, hg)], mat, lodmax=2); return z3
    for i in range(n):
        p, q = Vector(xy[i]), Vector(xy[(i + 1) % n]); L = (q - p).length; rot = degrees(atan2(q.y - p.y, q.x - p.x)); N = birim[i]; s = (L - tw) / max(N, 1)
        with m.at(p.x, p.y, 0, rot):
            m.duvar((0, 0), (L, 0), z, z1 - .08, mat); m.box(0, -.045, z1 - .08, L, 0, z1, kir, alt=True, ust=True)      # taenia
            m.duvar((0, 0), (L, 0), z1, z2 - .08, 'metop' if 'metop' in m.over else mat); m.box(0, -.05, z2 - .08, L, 0, z2, koyu if m.lod else kir, alt=True, ust=False)
            for j in range(N + 1 if N else 0):
                u = tw / 2 + s * j; triglif(m, u, z1, tw, hf - .08 * 0, koyu)
                if m.lod == 0:
                    m.box(u - tw / 2, -.045, z1 - .135, u + tw / 2, 0, z1 - .08, koyu, alt=True, ust=False)
                    if damla:
                        for g in range(6): c = u - tw / 2 + tw * (g + .5) / 6; m.box(c - .022, -.043, z1 - .19, c + .022, -.004, z1 - .135, mat, alt=True, ust=False)
            if mutul and m.lod == 0 and N:
                for j in range(2 * N + 1):
                    u = tw / 2 + s * j / 2; m.box(u - tw / 2, -tas + .10, z2 + .045, u + tw / 2, -.08, z2 + .10, koyu, alt=True, ust=False)
    m.silme(xy, z2, [(0, 0), (.06, .0), (.08, .10), (tas - .05, .10), (tas - .05, .06), (tas, .06), (tas, hg - .09)], silme_mat or mat)
    m.silme(xy, z3 - .09, [(tas, 0), (tas + .035, .02), (tas + .035, .09)], kir)
    return z3

def antefiks(m, x, y, z, w=.24, h=.30, ince=False):
    """Palmetli antefiks levhası, yüzü -Y."""
    K = [(-.5, 0), (.5, 0), (.54, .45), (.34, .82), (0, 1.), (-.34, .82), (-.54, .45)]; P = [(x + a * w, y, z + b * h) for a, b in K]
    if m.lod: m.poly([(x - w / 2, y, z), (x + w / 2, y, z), (x, y, z + h)], 'antefiks', [(0, 0), (1, 0), (.5, 1)]); return
    if ince: P, K = [P[i] for i in (0, 1, 2, 4, 6)], [K[i] for i in (0, 1, 2, 4, 6)]
    m.fill(P, 'antefiks', [(.5 + a * .92, b) for a, b in K]); m.fill([(px, y + .05, pz) for px, _, pz in P[::-1]], 'kireme')
    if ince: return
    for i in range(1, len(P)):
        a, b = P[i], P[(i + 1) % len(P)]; m.poly([a, (a[0], y + .05, a[2]), (b[0], y + .05, b[2]), b], 'kireme')

def korinth_dam(m, a, b, c, d, mat='kiremit', kap=.67, antefix=True, kal=.06, orta_kap=True, uc_kap=True):
    """Korinth kiremitli eğimli yüz: a-b saçak (dışarıdan soldan sağa), c b'nin, d a'nın üstünde. Üçgen de olur (c==d).
    Örtü kiremitleri yakında gerçek sırt, saçakta palmetli antefiks."""
    A, B, C, E = map(Vector, (a, b, c, d)); t = (B - A).normalized(); L = (B - A).length; n = (B - A).cross(E - A).normalized(); up = n.cross(t); N = max(1, round(L / kap)); s = L / N; k = kap / s
    uv = [((p - A).dot(t) * k, (p - A).dot(up)) for p in (A, B, C, E)]; q = [A, B, C, E]
    if (C - E).length < 1e-6: q, uv = q[:3], uv[:3]
    m.poly(q, mat, uv); kk = Vector((0, 0, -kal))
    if m.lod < 2: m.poly([A + kk, B + kk, B, A], 'kireme' if 'kireme' in m.over else mat)
    if m.lod == 2: return
    H = (E - A).dot(up); cw, ch = .105, .085
    for i in range(N):
        u = (i + .5) * s; P0 = A + t * u
        # yüzün içinde kalan boy (yamuk/üçgen damlar için)
        lo, hi = (E - A).dot(t), (C - A).dot(t); v = H
        if u < lo: v = H * u / lo
        elif u > hi and L - hi > 1e-6: v = H * (L - u) / (L - hi)
        if orta_kap:
            P1 = P0 + up * v; o = n * ch; e = t * cw
            m.poly([P0 - e, P0 + o, P1 + o, P1 - e], mat, [(u * k - cw, 0), (u * k, 0), (u * k, v), (u * k - cw, v)]); m.poly([P0 + o, P0 + e, P1 + e, P1 + o], mat, [(u * k, 0), (u * k + cw, 0), (u * k + cw, v), (u * k, v)])
        if antefix and (m.lod == 0 or i % 2 == 0):
            rot = degrees(atan2(t.y, t.x)); f = 1 if m.lod == 0 else 1.5
            with m.at(P0.x, P0.y, P0.z - kal, rot): antefiks(m, 0, -.02, 0, .25 * f, .32 * f, ince=antefix == 'ince')
        elif m.lod == 0 and orta_kap and uc_kap: m.poly([P0 - t * cw, P0 + t * cw, P0 + n * ch], mat)

def palmet_akroter(m, x, y, z, h, mat='siva-ak', koyu='kirmizi', derin=.10, n=9):
    """Yaprakları kabartma bitkisel akroter; yüzü -Y, arkası da işli. Heykelsi asıl parça ayrıca üretilebilir."""
    with m.at(x, y, z):
        w = h * .30; m.kutu(0, 0, 0, w * 1.5, derin * 2.6, h * .10, mat)
        if m.lod == 2: return
        if m.lod == 1: m.fill([(-w * .4, -.02, h * .1), (w * .4, -.02, h * .1), (w * 1.2, -.02, h * .7), (0, -.02, h), (-w * 1.2, -.02, h * .7)], mat); m.fill([(-w * 1.2, .02, h * .7), (0, .02, h), (w * 1.2, .02, h * .7), (w * .4, .02, h * .1), (-w * .4, .02, h * .1)], mat); return
        c = h * .40; m.loft([[(-w * .30, -derin / 2, h * .1), (w * .30, -derin / 2, h * .1), (w * .30, derin / 2, h * .1), (-w * .30, derin / 2, h * .1)], [(-w * .22, -derin / 2, c), (w * .22, -derin / 2, c), (w * .22, derin / 2, c), (-w * .22, derin / 2, c)]], mat, ust=True)
        for j in range(n):
            an = -86 + 172 * j / (n - 1); r = (h - c) * (1 - .34 * abs(an) / 90); A = radians(90 - an); ca, sa = cos(A), sin(A); q = h * .062; r0 = h * .03
            T = lambda s, e, dy: (s * ca - e * sa, dy, c + s * sa + e * ca)
            K = [T(r0, 0, 0), T(r * .62, -q, 0), T(r * .92, -q * .55, 0), T(r, 0, 0), T(r * .92, q * .55, 0), T(r * .62, q, 0)]
            for sg in (-1, 1):
                M_ = T(r * .66, 0, sg * derin * .55)
                for i in range(6):
                    a_, b_ = K[i], K[(i + 1) % 6]; m.poly([a_, b_, M_] if sg < 0 else [b_, a_, M_], mat if j % 2 else koyu)
        for sg in (-1, 1):                                       # alt sarmallar
            for rr, cx, cz in ((h * .115, w * .62, h * .25), (h * .075, w * .52, h * .43)):
                P = daire(rr, 10); F = [(sg * cx + a, -derin * .45, cz + b) for a, b in P]; m.fill(F, mat); m.fill([(a, derin * .45, b) for a, _, b in F[::-1]], mat)
                for i in range(10): a, b = F[i], F[(i + 1) % 10]; m.poly([a, (a[0], derin * .45, a[2]), (b[0], derin * .45, b[2]), b], koyu)
                G = [(sg * cx + a * .45, -derin * .55, cz + b * .45) for a, b in P]; m.fill(G, koyu)

def alinlik_dor(m, hx, yf, z, taban_tas, egim, hs=.27, mat='siva-ak', tymp='siva-ak', rak=.26, tas=.60, sima='anthemion'):
    """Alınlık, yüzü -Y'ye bakan yerel çerçevede. hx: geison dış yarı eni (saçak ucu), yf: arşitrav yüzü (y), z: geison üstü.
    Timpan yf+.12'de; eğik geison ve boyalı sima önde yf-tas'ta. Çatı yüzeyi (saçak ucunda z) ile hizalı."""
    zt = z + hx * egim; yo = yf - tas
    if m.lod == 2:
        m.poly([(-hx, yo, z), (hx, yo, z), (0, yo, zt)], tymp); return zt
    ic = hx - rak / egim * .80; xi = max(.5, hx - .55)
    m.poly([(-hx + .3, yf + .12, z), (hx - .3, yf + .12, z), (0, yf + .12, zt - .06)], tymp, [(-hx, z), (hx, z), (0, zt)])
    m.poly([(-hx, yo, z), (hx, yo, z), (hx, yf + .12, z), (-hx, yf + .12, z)], mat)       # yatay geison üstü
    for sg in (-1, 1):
        def Q(a, b, y0, y1, dz0, dz1, q, uvb=False):
            """eğik şerit: a,b (x) uçlar; dz çatı yüzeyine göre."""
            f = lambda x: z + (hx - abs(x)) * egim
            P = [(a, y0, f(a) + dz0), (b, y0, f(b) + dz0), (b, y1, f(b) + dz1), (a, y1, f(a) + dz1)]; l = abs(a - b) * sqrt(1 + egim ** 2)
            U = [(0, 0), (l, 0), (l, abs(dz1 - dz0) + abs(y1 - y0)), (0, abs(dz1 - dz0) + abs(y1 - y0))]
            if sg < 0: m.poly(P, q, U if uvb else None)
            else: m.poly(P[::-1], q, U[::-1] if uvb else None)
        a, b = sg * hx, 0.
        lo = sg * (hx - rak / egim)                               # eğik geisonun altı yatay geisona burada değer
        Q(a, b, yo, yo, 0, 0, mat) if False else None
        f = lambda x: z + (hx - abs(x)) * egim
        P = [(sg * hx, yo, z), (lo, yo, z), (0, yo, zt - rak), (0, yo, zt)]; m.fill(P if sg < 0 else P[::-1], mat)            # eğik geison alnı
        P = [(lo, yo, z), (lo, yf + .12, z), (0, yf + .12, zt - rak), (0, yo, zt - rak)]; m.poly(P if sg < 0 else P[::-1], mat)
        if m.lod == 0:                                            # kırmızı ince bant (geison tacı)
            Q(a, b, yo - .03, yo - .03, -.07, 0, 'kirmizi'); Q(b, a, yo - .03, yo, -.07, -.07, 'kirmizi') if False else None
        # sima: dışa taşan ovolo, boyalı
        x0 = sg * (hx + .10); g = lambda x: z + (hx - abs(x)) * egim; pr = [(-.03, 0), (-.10, hs * .35), (-.12, hs * .75), (-.09, hs)]; l = abs(x0) * sqrt(1 + egim ** 2); vv = 0
        if m.lod: pr = [pr[0], pr[-1]]
        for (y0, d0), (y1, d1) in zip(pr, pr[1:]):
            P = [(x0, yo + y0, g(x0) + d0), (0, yo + y0, g(0) + d0), (0, yo + y1, g(0) + d1), (x0, yo + y1, g(x0) + d1)]; v0 = d0 / hs * .30; v1 = d1 / hs * .30; U = [(0, v0), (l, v0), (l, v1), (0, v1)]
            if sg > 0: U = [(-a_, b_) for a_, b_ in U]
            m.poly(P if sg < 0 else P[::-1], sima, U if sg < 0 else U[::-1])
        P = [(x0, yo - .09, g(x0) + hs), (0, yo - .09, g(0) + hs), (0, yo + .10, g(0) + hs), (x0, yo + .10, g(x0) + hs)]; m.poly(P if sg < 0 else P[::-1], 'kireme')
        P = [(x0, yo + .10, g(x0) + hs), (0, yo + .10, g(0) + hs), (0, yo + .10, g(0) - .02), (x0, yo + .10, g(x0) - .02)]; m.poly(P if sg < 0 else P[::-1], 'kireme')
        P = [(x0, yo + .10, g(x0) - .05), (x0, yo - .03, g(x0) - .05), (x0, yo - .09, g(x0) + hs), (x0, yo + .10, g(x0) + hs)]; m.poly(P if sg < 0 else P[::-1], 'kireme')
    return zt
def degrees(a): return a * 180 / pi
from math import cos, sin, tan, pi, radians, atan2, sqrt, hypot

# ------------------------------------------------------------------ çok varyantlı klasör
def uret(kur, bilgi, gorus, dosya): varyantlar({'': (kur, bilgi, gorus)}, dosya)
def varyantlar(V, dosya):
    """V: {ad: (kur, BILGI, GORUS)}; çıktı kardeş klasöre: ../<kimlik>-<ad>/ (ad '' ise bu klasör).
    python build.py [ad ...] [--taslak|--onizle|--hepsi] [+görüş ...]"""
    k = Path(dosya).resolve().parent; arg = sys.argv[1:]
    from ist3d import uretim as U
    if '--gl' in arg or '--hepsi' in arg: arg = [a for a in arg if a not in ('--gl', '--hepsi')] + ['--gl']      # dışa aktarım + OpenGL önizleme (Cycles için --onizle)
    if not hasattr(U, '_onizle0'):                                # önizleme 1200 × 750, 20 örnek: ortak render sırası kısalsın
        U._onizle0 = U.onizle; U.onizle = lambda *a, **k: U._onizle0(*a, **({**dict(w=1200, h=750, spp=20), **k} if len(a) < 5 else k))
    if '--hizli' in arg:
        from ist3d import hizli as _hizli
        ad = [a for a in arg if a[0] not in '-+']; g = [a[1:] for a in arg if a.startswith('+')]; lod = next((int(a[-1]) for a in arg if a.startswith('--lod')), 0)
        for a, (kur, b, gor) in V.items():
            if ad and (a or 'ana') not in ad: continue
            n = _hizli.say(kur); print(a or 'ana', n, 'bütçe', b['butce'], '' if all(x <= y for x, y in zip(n, b['butce'])) else '*** AŞTI', flush=True)
            if '--say' not in arg: _hizli.ciz(kur, k.parent / (k.name + ('-' + a if a else '')) / 'taslak/hizli.jpg', gor, g, lod)
        return
    if '--toplu' in arg: return toplu({a: v for a, v in V.items() if not [x for x in arg if x[0] not in '-+'] or (a or 'ana') in arg}, dosya, [a[1:] for a in arg if a.startswith('+')])
    sec = [a for a in arg if a[0] not in '-+']; bay = [a for a in arg if a.startswith('--')]; g = [a[1:] for a in arg if a.startswith('+')]
    for ad, (kur, bilgi, gorus) in V.items():
        if sec and (ad or 'ana') not in sec: continue
        h = k.parent / (k.name + ('-' + ad if ad else '')); h.mkdir(exist_ok=True); sys.argv = [dosya] + [b for b in bay if b != '--gl'] + g; print('yakin varyant:', ad or 'ana', flush=True); calistir(kur, bilgi, gorus, str(h / 'build.py'))
        if '--gl' in bay: gl_onizle(kur, gorus, h / 'onizleme')
    sys.argv = [dosya] + arg
def gl_onizle(kur, gorus, h):
    from ist3d import hizli as H; from PIL import Image, ImageDraw
    from ist3d.uretim import gorusler, _font
    ad = [a for a in ('genel', 'arka', 'sokak') if a not in (gorus or {}) or gorus[a]] + [a for a, v in (gorus or {}).items() if v and a not in ('genel', 'arka', 'sokak')]; T = h.parent / 'taslak'; h.mkdir(exist_ok=True)
    for a in ad: H.ciz(kur, h / f'{a}.jpg', gorus, [a], w=1200, h=760, k=1)
    n = H.say(kur); im = Image.new('RGB', (1920, 556), (30, 30, 30)); d = ImageDraw.Draw(im)
    for i, l in enumerate(('yakin', 'orta', 'uzak')):
        H.ciz(kur, T / 'l.jpg', gorus, ['genel'], lod=i, w=640, h=520, k=1); im.paste(Image.open(T / 'l.jpg'), (i * 640, 0)); d.text((i * 640 + 14, 526), f'{l} · {n[i]} üçgen', font=_font(20), fill=(235, 230, 220))
    im.save(h / 'lod.jpg', quality=88); (T / 'l.jpg').unlink()
def toplu(V, dosya, sec=()):
    """Varyantları yan yana tek taslakta gösterir (--toplu [ad ...] [+görüş]): az render, çabuk bakış."""
    def kur(m):
        x = 0.; ov = {}
        for ad, (f, b, g) in V.items():
            t = M(m.lod); f(t); P = [p for F in t.parts.values() for Q, *_ in F for p in Q]; lo, hi = min(p.x for p in P), max(p.x for p in P)
            for pr, F in t.parts.items(): m.parts.setdefault(f'{ad}-{pr}', []).extend((([Vector((p.x - lo + x, p.y, p.z)) for p in Q]), mt, uv, tn) for Q, mt, uv, tn in F)
            ov.update(t.over); x += hi - lo + max(.6, .12 * (hi - lo))
        m.over = ov
        for F in m.parts.values(): F[:] = [([p - Vector((x / 2, 0, 0)) for p in Q], a, b, c) for Q, a, b, c in F]
    from ist3d import hizli as _hizli; _hizli.ciz(kur, Path(dosya).resolve().parent / 'taslak/toplu.jpg', None, list(sec or ('genel', 'arka', 'sokak')), k=1, w=1500, h=760)
def bol(m, x0, x1, en, uzun=(.9, 1.6)):
    """x0-x1 arasını rastgele blok boylarına böler."""
    P = [x0]
    while P[-1] < x1 - en: P.append(P[-1] + m.rng.uniform(*uzun))
    if x1 - P[-1] < uzun[0] * .6 and len(P) > 1: P.pop()
    return P + [x1] if P[-1] != x1 else P
def yastik(m, x0, x1, z0, z1, cik, mat, y=0., p=.05, d=.03, ustsuz=False):
    """Yüzü -Y'ye bakan bosajlı (yastık) blok: ortası kabarık."""
    if m.lod: return
    a = [(x0 + d, y, z0 + d * .6), (x1 - d, y, z0 + d * .6), (x1 - d, y, z1 - d * .6), (x0 + d, y, z1 - d * .6)]; c = [(x0 + d + p, y - cik, z0 + p), (x1 - d - p, y - cik, z0 + p), (x1 - d - p, y - cik, z1 - p), (x0 + d + p, y - cik, z1 - p)]; t = m.rng.uniform(.90, 1.06)
    for i in range(4):
        if ustsuz and i == 2: continue
        j = (i + 1) % 4; m.poly([a[i], a[j], c[j], c[i]], mat, ton=t)
    m.poly(c, mat, ton=t)

# ------------------------------------------------------------------ sur (Assos kesiti, Messene dişleri)
D.tanim('sur-bosaj', D.orgu, (5, 6), siralar=[(.5, 'tas')] * 12, tas='#C6B492', harc='#8D7E66', uzun=(.8, 1.7), derz=.012, kabar=.035, egri=.006, asinma=1., jitter=.075, ton=.028)
D.tanim('cokgen-orgu', D.foto_doku, (5.4, 5.4), ad='stone_pathway', renk='#B0A189', kontrast=.8, doygun=.15, derin=.05)
SUR_MALZ = {'sur': ('sur-bosaj', {}), 'sur-duz': ('kesme-tas', dict(tas='#CDBB99', harc='#A08F74', uzun=(.9, 1.4), derz=.007, kabar=.006, jitter=.055)), 'sur-dis': ('sur-bosaj', {}),
            'yol': ('kaldirim-iri', dict(tas='#B5A689')), 'ahsap-k': ('ahsap', dict(renk='#5A4A3A')), 'kiremit': MALZEME['kiremit'], 'kireme': MALZEME['kireme'], 'demir': ('demir', {})}
SW, SH, SD = 2.85, 9.0, 1.0          # kalınlık, yürüme yolu kotu, zemin altı gömme

def sur_govde(m, D0, I0, h=SH, kaide=True, uc=(True, True), ops=(), kalin=SW, korkuluk=True, iops=None, gom=SD, dis_p=.4):
    """Perde gövdesi. D0: dış yüz (p0,p1) dışarıdan soldan sağa; I0: iç yüz (aynı uçlar, p0 tarafı, p1 tarafı)."""
    (a, b), (c, d) = D0, I0; L = hypot(b[0] - a[0], b[1] - a[1]); rot = degrees(atan2(b[1] - a[1], b[0] - a[0])); z0 = -gom
    m.duvar(a, b, z0, h, 'sur', ops, kalin=kalin); m.duvar(d, c, z0, h, 'sur', iops or [])
    if uc[0]: m.duvar(c, a, z0, h, 'sur')
    if uc[1]: m.duvar(b, d, z0, h, 'sur')
    m.poly([(*a, h), (*b, h), (*d, h), (*c, h)], 'yol')
    if kaide and m.lod < 2:
        with m.at(a[0], a[1], 0, rot):
            G = [(o.u - o.w / 2, o.u + o.w / 2) for o in ops if o.v < 1.6 + gom]; s = [0.] + [q for g in G for q in g] + [L]
            for x0, x1 in zip(s[::2], s[1::2]):
                m.box(x0, -.10, z0, x1, 0, .5, 'sur')
                if m.lod == 0:
                    B = bol(m, x0, x1, .9)
                    for p, q in zip(B, B[1:]): yastik(m, p, q, 0, .5, .06, 'sur-duz', -.10)
    if korkuluk:
        with m.at(a[0], a[1], 0, rot):
            m.mazgal((dis_p, 0), (L - dis_p, 0), h, 'sur-duz', 1.2, .8, .85, .5, 'harpusta')   # dişler korkuluğun üstünde
            pass

def sur_perde(m, L=10., h=SH, **k):
    y = k.get('kalin', SW) / 2; sur_govde(m, ((-L / 2, -y), (L / 2, -y)), ((-L / 2, y), (L / 2, y)), h, korkuluk=False, **{a: b for a, b in k.items() if a != 'olukla'}); perde_ust(m, (-L / 2, -y), (L / 2, -y), h)
def perde_ust(m, a, b, h=SH, ph=1.0, dh=.85, t=.5, oluk=True):
    """Dış korkuluk, Messene tipi kapaklı dişler, taş oluk ağızları."""
    L = hypot(b[0] - a[0], b[1] - a[1]); rot = degrees(atan2(b[1] - a[1], b[0] - a[0]))
    with m.at(a[0], a[1], 0, rot):
        m.box(0, 0, h, L, t, h + ph, 'sur-duz')
        if m.lod == 2: return
        n = max(1, round(L / 2.)); e = L / n
        for i in range(n):
            u = e * (i + .5); w = 1.2 * e / 2; m.box(u - w / 2, 0, h + ph, u + w / 2, t, h + ph + dh * .72, 'sur-duz', ust=m.lod > 0); c = .07; z = h + ph + dh * .72
            if m.lod == 0:
                R = lambda q, zz: [(u - w / 2 - q, -q, zz), (u + w / 2 + q, -q, zz), (u + w / 2 + q, t + q, zz), (u - w / 2 - q, t + q, zz)]
                m.loft([R(c, z), R(c, z + dh * .13), R(-.12, z + dh * .28)], 'sur-duz', ust=True, alt=True)
        if oluk and m.lod == 0:
            for u in (L * .25, L * .75):
                m.box(u - .16, -.42, h - .30, u + .16, 0, h - .08, 'sur-duz', alt=True); m.box(u - .07, -.425, h - .20, u + .07, -.40, h - .081, 'karanlik')

def sur_kule(m, w=7., d=7.35, h=SH, H=13., pencere_on=2, yan_kapi=1.425, kapi_yan=(True, True), arka_kapi=True, cati=True, sade=False):
    """Kesme taş kule; orijin izdüşüm ortası, dış yüz -Y. yan_kapi: arka yüzden sur ekseninin uzaklığı. sade: köşe taşlarının üst pahı yok (duvar yüzü görünür), mertek uçları seyrek."""
    x, y = w / 2, d / 2; g = SD; b = [(-x, -y), (x, -y), (x, y), (-x, y)]
    pen = lambda u: Op(u, 1.2, .62, 1.25, 'dik', derin=.55, dolgu='karanlik', cerceve=('sur-duz', .16, .03))
    kap = lambda u: Op(u, .02, .95, 2.0, 'dik', derin=.45, dolgu='k-ahsap', cerceve=('sur-duz', .18, .03))
    m.cevre(b, -g, h, 'sur')
    ops = {0: [pen(w * (i + .5) / pencere_on) for i in range(pencere_on)], 2: [kap(w / 2)] if arka_kapi else [pen(w / 2)],
           1: [pen(d * .32)] + ([kap(d - yan_kapi)] if kapi_yan[1] else []), 3: [pen(d * .68)] + ([kap(yan_kapi)] if kapi_yan[0] else [])}
    if m.lod == 2: ops = {}
    m.cevre(b, h, H, 'sur', ops, kalin=.6)
    if m.lod < 2:
        m.silme(b, h - .12, [(0, 0), (.09, .02), (.09, .20), (0, .26)], 'sur-duz')
        for i in range(4):
            p, q = b[i], b[(i + 1) % 4]; L = w if i % 2 == 0 else d; rot = i * 90
            with m.at(p[0], p[1], 0, rot):
                m.box(-.10, -.10, -g, L + .10, 0, .5, 'sur')
                if m.lod == 0:
                    B = bol(m, -.1, L + .1, .9)
                    for a, c in zip(B, B[1:]): yastik(m, a, c, 0, .5, .06, 'sur-duz', -.10)
                    for k in range(1, 26):                       # köşe bağlama taşları: kenar şeritli, dönüşümlü uzun-kısa
                        z = k * .5; l = 1.05 if (k + i) % 2 else .55
                        if z + .5 <= H - .1 and not (h - .2 < z + .25 < h + .2):
                            yastik(m, 0, l, z, z + .5, .045, 'sur-duz', 0, ustsuz=sade); yastik(m, L - (.55 if (k + i) % 2 else 1.05), L, z, z + .5, .045, 'sur-duz', 0, ustsuz=sade)
                    # kepenkler: üstten menteşeli, yarı açık
                    for o in ops[i]:
                        if o.dolgu == 'karanlik':
                            u, z, W, HH = o.u, h + o.v, o.w * 1.12, o.h; a = radians(38); P = lambda e, s, k: (u + e * W / 2, -.05 - s * sin(a) - k * cos(a), z + HH + .06 - s * cos(a) + k * sin(a))
                            q = [P(-1, HH, .0), P(1, HH, .0), P(1, 0, .0), P(-1, 0, .0)]; q2 = [P(-1, HH, .05), P(1, HH, .05), P(1, 0, .05), P(-1, 0, .05)]
                            m.poly(q2, 'ahsap-k'); m.poly(q[::-1], 'ahsap-k')
                            for j in range(4): k = (j + 1) % 4; m.poly([q[j], q[k], q2[k], q2[j]], 'ahsap-k')
                            for e in (-.6, .6): m.boru([P(e, HH * .9, 0), (u + e * W / 2, 0, z + HH * .25)], .018, 'demir', 4)
        m.silme(b, H - .30, [(0, 0), (.05, .02), (.05, .10), (.14, .22), (.14, .30)], 'sur-duz')
    if not cati: return
    e = .22; ts = .62; ze = H - e * ts + .16; X, Y = x + ts, y + ts; r = min(X, Y); zt = ze + e * r; k = Y - r; c = [(-X, -Y, ze), (X, -Y, ze), (X, Y, ze), (-X, Y, ze)]; T = [(0, -k, zt), (0, k, zt)]
    F = [(c[0], c[1], T[0], T[0]), (c[1], c[2], T[1], T[0]), (c[2], c[3], T[1], T[1]), (c[3], c[0], T[0], T[1])]
    for f in F: korinth_dam(m, *f, antefix=False, kal=.10)
    if m.lod < 2:
        m.poly([(-X, Y, ze - .1), (X, Y, ze - .1), (X, -Y, ze - .1), (-X, -Y, ze - .1)], 'ahsap-k')
    if m.lod == 0:
        for p, t in ((c[0], T[0]), (c[1], T[0]), (c[2], T[1]), (c[3], T[1])): m.mahya_kiremit(p, t, 'kiremit', .13)
        if k > .05: m.mahya_kiremit(T[0], T[1], 'kiremit', .13)
        for i in range(4):                                       # mertek uçları
            L = 2 * (X if i % 2 == 0 else Y); q = (X, Y)[1 - i % 2]
            with m.at(rot=i * 90):
                for j in range(9 - 2 * sade): u = -L / 2 + .3 + (L - .6) * j / (8 - 2 * sade); m.box(u - .06, -q + .10, ze - .24, u + .06, -q + ts, ze - .10, 'ahsap-k', alt=True, ust=False)

# ------------------------------------------------------------------ küçük yapı parçaları
def _agac(w=2., h=2., renk='#6B4E36', jitter=.10, catlak=1., seed=31):
    """Derzsiz ağaç yüzeyi (kütük, kiriş, tek tahta): lif v boyunca, ton u boyunca yumuşak değişir, kuruma çatlakları."""
    ton = D.noise(seed, 1.2, 2, 14, aniso=(1, 40)); g = D.noise(seed + 1, 1.5, 4, 320, aniso=(.12, 5)); c = D.noise(seed + 2, 1.3, 8, 260, aniso=(.2, 7)); bd = D.noise(seed + 3, 2.2, 2, 30, aniso=(.7, 1.6)); q = D.ss(c, 1.75, 2.3) * catlak
    k = D.rgb(renk) * (1 + ton * jitter + g * .10)[..., None] * (1 - q * .55)[..., None]; b_ = D.ss(bd, 1.2, 2.2)[..., None] * .22; return k * (1 - b_) + D.rgb('#8C8272') * b_, g * .0008 - q * .004
D.tanim('agac', _agac, (2, 2)); D.tanim('agac-eski', _agac, (2, 2), renk='#94866F', jitter=.13)
def kiris(m, a, b, w, h, mat, uc=True, ton=1.):
    """a→b eksenli dikdörtgen kesitli kiriş (w yatay, h düşey); her yöne."""
    A, B = Vector(a), Vector(b); t = (B - A).normalized(); s = Vector((0, 0, 1)).cross(t); s = s.normalized() if s.length > 1e-4 else Vector((1, 0, 0)); u = t.cross(s); L = (B - A).length
    R = lambda C: [C - s * w / 2 - u * h / 2, C + s * w / 2 - u * h / 2, C + s * w / 2 + u * h / 2, C - s * w / 2 + u * h / 2]; P, Q = R(A), R(B); W = (w, h, w, h); v = m.rng.uniform(0, 2); L0 = m.rng.uniform(0, 2)
    for i in range(4):
        j = (i + 1) % 4; m.poly([P[i], P[j], Q[j], Q[i]], mat, [(v, L0), (v + W[i], L0), (v + W[i], L0 + L), (v, L0 + L)], ton); v += W[i]
    if uc: m.poly(P[::-1], mat, None, ton * .72); m.poly(Q, mat, None, ton * .72)       # baş kesiti koyudur
def kutuk(m, a, b, r, mat='ahsap-k', n=7, egri=.0, uc=True):
    """Kabaca yuvarlak kütük/direk; hafif incelme ve eğrilik."""
    A, B = Vector(a), Vector(b)
    if m.lod: return kiris(m, a, b, r * 1.8, r * 1.8, mat, uc)
    M_ = (A + B) / 2 + Vector((m.rng.uniform(-1, 1), m.rng.uniform(-1, 1), m.rng.uniform(-.5, .5))) * egri; m.boru([A, M_, B] if egri else [A, B], [r * 1.05, r, r * .92] if egri else [r * 1.04, r * .94], mat, n, uc=uc)
def tas(m, x, y, z, rx, ry, rz, mat='kaya', n=7):
    """Düzensiz kaya bloğu (yarısı gömülü olabilir)."""
    r = m.rng; n = n if m.lod == 0 else 5; o = r.uniform(0, 6)
    K = lambda f, zz, j: [(x + rx * f * cos(o + 2 * pi * i / n) * r.uniform(.82, 1.12), y + ry * f * sin(o + 2 * pi * i / n) * r.uniform(.82, 1.12), z + zz * rz * r.uniform(.9, 1.1)) for i in range(n)]
    m.loft([K(.92, 0, 0), K(1., .45, 1), K(.62, .92, 2)] if m.lod == 0 else [K(1., 0, 0), K(.6, 1., 1)], mat, ust=True)
def halat(m, x, y, z, R=.35, r=.028, tur=4, mat='halat'):
    """Yere serili halat kangalı."""
    if m.lod: return m.torna([(R, z - z), (R, .10), (R * .5, .10)], 10, mat) if False else None
    P = [(x + (R - .06 * (i / 14)) * cos(2 * pi * i / 14), y + (R - .06 * (i / 14)) * sin(2 * pi * i / 14), z + r + .035 * (i / 14) * .6) for i in range(14 * tur + 1)]; m.boru(P, r, mat, 4)
LIMAN_MALZ = {'ahsap-k': ('agac', dict(renk='#6A5038')), 'ahsap-eski': ('agac-eski', {}), 'tahta-eski': ('ahsap-gri', dict(renk='#8A7B67')), 'halat': ('halat10', dict(renk='#A58F63')), 'kaya': ('kaya', dict(derin=.022)), 'demir': ('demir', {})}

# ------------------------------------------------------------------ ev, sokak ve kutsal alan kiti
EV_MALZ = {'moloz': ('moloz-tas', dict(renk='#A09784')), 'kerpic': ('kerpic', dict(tas='#A98C66')), 'camur-siva': ('siva', dict(renk='#C9B28C', leke=.07)), 'badana': ('siva-kirec', dict(renk='#E6DDCB', leke=.05)),
           'badana-kir': ('siva', dict(renk='#A8553F', leke=.05)), 'toprak-dam': ('toprak', dict(renk='#9A8462')), 'avlu': ('toprak', dict(renk='#AC9573')), 'saz': ('saz', dict(renk='#97845A')), 'sokul': ('kesme-tas', dict(tas='#BCB098', harc='#8F846E', derz=.010, kabar=.012, jitter=.07)),
           'tahta-eski': ('ahsap-gri', dict(renk='#8A7B67')), 'tahta': ('ahsap', dict(renk='#70543A')), 'ahsap-k': ('agac', dict(renk='#6A5038')), 'ahsap-eski': ('agac-eski', {}), 'kapi': ('k-ahsap', dict(renk='#6B4A30')), 'kapi-tek': ('tahta-kapi', {}), 'kepenk': ('tahta-kapi', dict(kusak=2)),
           'demir': ('demir', {}), 'halat': ('halat10', dict(renk='#A58F63')), 'halat-': ('halat10', {}), 'tasr': ('kesme-tas', dict(tas='#C4B08C', harc='#8F7F62', derz=.010, kabar=.016, jitter=.07)), 'comlek': ('comlek10', dict(renk='#A9724F')), 'comlek-koyu': ('comlek10', dict(renk='#8E5A40')), 'comlek-siyah': ('siva', dict(renk='#2C2724', leke=.05)),
           'hasir-orgu': ('hasir', dict(renk='#B39A66')), 'kaya': ('kaya', dict(renk='#A39880', derin=.022)), 'kiremit': MALZEME['kiremit'], 'kireme': MALZEME['kireme'], 'karanlik': ('karanlik', {}), 'is-koyu': ('siva', dict(renk='#4E453D', leke=.10)), 'cim': ('cim', dict(renk='#7D8250')), 'bez': ('bez', {})}
def _tahta_kapi(renk='#6E4F35', n=5, kusak=3, w=1., h=2., **k):
    """Tek kanat tahta kapı/kepenk (0-1): dikey tahta, yatay kuşak, kabara."""
    c, H = D.tahta(1., 1., renk, 1 / n, seed=17); yy, xx = np.indices((D.N, D.N)); y = 1 - (yy + .5) / D.N; x = (xx + .5) / D.N
    for i in range(kusak):
        t = (i + .5) / kusak * .86 + .07; q = (np.abs(y - t) < .032).astype(float); c = c * (1 - q[..., None]) + (D.rgb(renk) * .80 * (1 + D.noise(40 + i, 1.4, 4, 200, aniso=(5, .2)) * .12)[..., None]) * q[..., None]; H = H * (1 - q) + q * .02; sh = D.ss(np.abs(y - t), .032, .036) * (1 - D.ss(np.abs(y - t), .036, .05)); c = c * (1 - sh * .35)[..., None]
        for j in range(n): d = np.hypot((x - (j + .5) / n) * .5, y - t); p = (d < .009)[..., None]; c = np.where(p, D.rgb('#3A332C'), c)
    e = np.minimum(np.minimum(x, 1 - x), np.minimum(y, 1 - y)); c = c * (.55 + .45 * D.ss(e, 0, .012))[..., None]; return c, H
D.tanim('tahta-kapi', _tahta_kapi, None)
def kuru_duvar(m, pts, h=1.2, kal=.6, kapali=False, mat='moloz', ust=True, gom=.5, adim=1.3, tasli=True, aralik=.62):
    """Kuru taş çevre duvarı: hafif eğri büğrü, üstünde kapak taşları. pts yol noktaları (iki yüz de çizilir)."""
    r = m.rng; P = [Vector((*p, 0)) for p in pts]; seg = list(zip(P, P[1:] + P[:1])) if kapali else list(zip(P, P[1:])); L = []; k = kal / 2
    for a, b in seg:
        n = max(1, round((b - a).length / adim)) if m.lod == 0 else 1
        L += [a.lerp(b, i / n) for i in range(n)]
    if not kapali: L.append(P[-1])
    N = len(L); R = []
    for i, p in enumerate(L):
        a = L[(i - 1) % N] if kapali or i else p; b = L[(i + 1) % N] if kapali or i < N - 1 else p; d0 = (p - a).normalized() if (p - a).length > 1e-6 else None; d1 = (b - p).normalized() if (b - p).length > 1e-6 else None
        d = ((d0 or d1) + (d1 or d0)).normalized(); q = Vector((-d.y, d.x, 0)); f = 1 / max(.5, d.dot(d1 or d0)); j = (lambda s: r.uniform(-s, s)) if m.lod == 0 else (lambda s: 0); q = q * f; o = q * j(.04); z = h + j(.07)
        R.append([p + o - q * k * 1.08 - Vector((0, 0, gom)), p + o - q * k * .92 + Vector((0, 0, z)), p + o + q * k * .92 + Vector((0, 0, z)), p + o + q * k * 1.08 - Vector((0, 0, gom))])
    S = 0.
    for i in range(N if kapali else N - 1):
        A, B = R[i], R[(i + 1) % N]; l = (B[0] - A[0]).length; H = h + gom
        m.poly([A[0], B[0], B[1], A[1]], mat, [(S, 0), (S + l, 0), (S + l, H), (S, H)]); m.poly([B[3], A[3], A[2], B[2]], mat, [(S, 0), (S + l, 0), (S + l, H), (S, H)]); m.poly([A[1], B[1], B[2], A[2]], mat, [(S, H), (S + l, H), (S + l, H + kal), (S, H + kal)]); S += l
        if m.lod == 0 and ust and tasli:
            n = max(1, round(l / aralik)); d = (B[1] - A[1]); ax = degrees(atan2(d.y, d.x))
            for t in range(n):
                if r.random() < .16: continue
                c = (A[1] + A[2]) / 2 + d * ((t + .5) / n)
                with m.at(c.x, c.y, c.z - .05, ax): tas(m, 0, 0, 0, r.uniform(.22, .36) * max(1, aralik / .8), kal * r.uniform(.40, .52), r.uniform(.12, .20), 'kaya' if 'kaya' in m.over else mat, 5)
    if not kapali: m.poly([R[0][3], R[0][0], R[0][1], R[0][2]], mat); m.poly([R[-1][0], R[-1][3], R[-1][2], R[-1][1]], mat)
def dam_kiremit(m, x0, y0, x1, y1, z, eg=.25, tasma=.45, yan=.28, eksen='x', antefix=False, kalkan=None, mertek=True, kap=.67):
    """Alçak kiremit beşik dam; z duvar üstü. Saçakta mertek uçları. Mahya kotunu döndürür."""
    if eksen == 'y':
        w, d = x1 - x0, y1 - y0
        with m.at((x0 + x1) / 2, (y0 + y1) / 2, 0, 90): return dam_kiremit(m, -d / 2, -w / 2, d / 2, w / 2, z, eg, tasma, yan, 'x', antefix, kalkan, mertek, kap)
    yc = (y0 + y1) / 2; h = (y1 - y0) / 2; t = .16; zt = z + h * eg + t; a, b = x0 - yan, x1 + yan; ze = z - tasma * eg + t
    if m.lod == 2: a, b, ze, zt = x0 - .05, x1 + .05, z, z + h * eg; tasma = .02
    for s in (1, -1):
        P = [(a, yc - s * (h + tasma), ze), (b, yc - s * (h + tasma), ze), (b, yc, zt), (a, yc, zt)]; P = P if s > 0 else [P[1], P[0], P[3], P[2]]
        korinth_dam(m, *P, antefix=antefix, kal=.05, kap=kap, orta_kap=False if m.lod else True)
        if m.lod < 2:
            Q = [Vector(p) - Vector((0, 0, .06)) for p in P]; m.poly(Q[::-1], 'tahta-eski')
            for x, ss in ((a, -1), (b, 1)):                                       # yan rüzgâr tahtası
                q = [(x, yc - s * (h + tasma), ze - .16), (x, yc, zt - .16), (x, yc, zt + .02), (x, yc - s * (h + tasma), ze + .02)]; m.poly(q if ss * s > 0 else q[::-1], 'ahsap-k')
        if m.lod == 0 and mertek:
            n = max(2, round((x1 - x0) / .75))
            for i in range(n + 1): x = x0 + .1 + (x1 - x0 - .2) * i / n; y = yc - s * (h + tasma - .06); kiris(m, (x, y, ze - .13), (x, yc - s * (h - .1), z + .10 * eg + t - .13), .09, .12, 'ahsap-k', uc=True)
    if m.lod == 0: m.mahya_kiremit((a, yc, zt), (b, yc, zt), 'kiremit', .12)
    if kalkan:
        for x, s in ((x1, 1), (x0, -1)): q = [(x, y0, z), (x, y1, z), (x, yc, z + h * eg + .08)]; m.poly(q if s > 0 else q[::-1], kalkan, [(0, z), (y1 - y0, z), (h, z + h * eg)])
    return zt
def dam_tek(m, x0, y0, x1, y1, z_on, z_arka, tasma=.45, yan=.25, antefix=False, kalkan=None, alt=True):
    """Tek eğimli kiremit dam: ön (y0) alçak."""
    eg = (z_arka - z_on) / (y1 - y0); t = .16; a, b = x0 - yan, x1 + yan
    if m.lod == 2: a, b, tasma, t = x0, x1, 0, .02
    A = (a, y0 - tasma, z_on - tasma * eg + t); B = (b, A[1], A[2]); C = (b, y1, z_arka + t); E = (a, y1, z_arka + t); korinth_dam(m, A, B, C, E, antefix=antefix, kal=.05, orta_kap=m.lod == 0)
    if m.lod < 2:
        m.poly([Vector(p) - Vector((0, 0, .06)) for p in (E, C, B, A)], 'tahta-eski')
        for x, s in ((a, -1), (b, 1)): q = [(x, A[1], A[2] - .16), (x, y1, C[2] - .16), (x, y1, C[2] + .02), (x, A[1], A[2] + .02)]; m.poly(q if s > 0 else q[::-1], 'ahsap-k')
        m.poly([(b, y1, z_arka - .02), (a, y1, z_arka - .02), (a, y1, z_arka + t), (b, y1, z_arka + t)], 'kireme')
    if m.lod == 0:
        n = max(2, round((x1 - x0) / .75))
        for i in range(n + 1): x = x0 + .1 + (x1 - x0 - .2) * i / n; kiris(m, (x, A[1] + .06, A[2] - .13), (x, y0 + .15, z_on + .15 * eg + t - .13), .09, .12, 'ahsap-k')
    if kalkan:
        for x, s in ((x1, 1), (x0, -1)): q = [(x, y0, z_on), (x, y1, z_on), (x, y1, z_arka + .06), (x, y0, z_on + .06)]; m.poly(q if s > 0 else q[::-1], kalkan)
        m.poly([(x1, y1, z_on), (x0, y1, z_on), (x0, y1, z_arka + .04), (x1, y1, z_arka + .04)], kalkan)
def dam_duz(m, x0, y0, x1, y1, z, mat='camur-siva', par=.30, oluk=(), kiris_yon='y', uclar=True):
    """Kirişli düz toprak dam: yuvarlatılmış çamur parapet, çıkan kiriş uçları, ahşap çörten. oluk: [(kenar 0-3, u)]."""
    p = dikd(x0, y0, x1, y1); e = .34
    if m.lod == 2: m.box(x0, y0, z, x1, y1, z + par * .6, mat, mat_ust='toprak-dam'); return
    j = lambda: m.rng.uniform(-.025, .025) if m.lod == 0 else 0
    di = lambda k, zz: [(x0 + k + j(), y0 + k + j(), zz + j()), (x1 - k + j(), y0 + k + j(), zz + j()), (x1 - k + j(), y1 - k + j(), zz + j()), (x0 + k + j(), y1 - k + j(), zz + j())]
    dp = [(*q, z) for q in p]; m.loft([dp, di(-.02, z + par * .8), di(.10, z + par), di(e - .06, z + par * .96), di(e, z + .10)], mat) if m.lod == 0 else m.loft([dp, di(0, z + par), di(e, z + par), di(e, z + .10)], mat)
    m.poly([(x0 + e - .03, y0 + e - .03, z + .10), (x1 - e + .03, y0 + e - .03, z + .10), (x1 - e + .03, y1 - e + .03, z + .10), (x0 + e - .03, y1 - e + .03, z + .10)], 'toprak-dam')
    if m.lod == 0 and uclar:
        if kiris_yon == 'y':
            n = max(2, round((x1 - x0) / .85))
            for i in range(n): x = x0 + (x1 - x0) * (i + .5) / n; o = m.rng.uniform(.14, .26); [m.boru([(x, yy, z - .14), (x, yy + s * o, z - .15)], .065, 'ahsap-k', 6, uc=True) for yy, s in ((y0, -1), (y1, 1))]
        else:
            n = max(2, round((y1 - y0) / .85))
            for i in range(n): y = y0 + (y1 - y0) * (i + .5) / n; o = m.rng.uniform(.14, .26); [m.boru([(xx, y, z - .14), (xx + s * o, y, z - .15)], .065, 'ahsap-k', 6, uc=True) for xx, s in ((x0, -1), (x1, 1))]
    for k, u in oluk:
        a, b = Vector((*p[k], 0)), Vector((*p[(k + 1) % 4], 0)); c = a.lerp(b, u); d = (b - a).normalized(); n = Vector((d.y, -d.x, 0)); m.lod == 0 and kiris(m, c - n * .3 + Vector((0, 0, z + .13)), c + n * .55 + Vector((0, 0, z + .08)), .16, .10, 'ahsap-eski')
def dam_saz(m, x0, y0, x1, y1, z, eg=.85, tasma=.4, yan=.3, eksen='x', kalkan='camur-siva'):
    """Sazdan dik beşik dam; kalın saçak, düğümlü mahya."""
    zt = m.besik(x0, y0, x1, y1, z, eg, 'saz', tasma if m.lod < 2 else .04, eksen, yan if m.lod < 2 else 0, .24 if m.lod < 2 else .1, 'saz', kalkan, False)
    if m.lod == 0:
        w, d = x1 - x0, y1 - y0; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; h = (d if eksen == 'x' else w) / 2; L = (w if eksen == 'x' else d) / 2 + yan; zr = z + h * eg + .24
        with m.at(cx, cy, 0, 0 if eksen == 'x' else 90):
            for s in (1, -1): m.poly([Vector(p) for p in ([(-L - .05, -.42 * s, zr - .42 * eg + .07), (L + .05, -.42 * s, zr - .42 * eg + .07), (L + .05, 0, zr + .13), (-L - .05, 0, zr + .13)] if s > 0 else [(L + .05, -.42 * s, zr - .42 * eg + .07), (-L - .05, -.42 * s, zr - .42 * eg + .07), (-L - .05, 0, zr + .13), (L + .05, 0, zr + .13)])], 'hasir-orgu')
            n = max(3, round(L * 2 / 1.1))
            for i in range(n):
                x = -L + 2 * L * (i + .5) / n
                for s in (1, -1): kutuk(m, (x + s * .06, .16 * s, zr + .24), (x - s * .06, -s * .62, zr - .62 * eg + .10), .03, 'ahsap-k', 5)
def ev_oda(m, x0, y0, x1, y1, z1, mat='badana', sok=.7, sokmat='moloz', ops=None, sok_cik=.05, z0=0., gom=.6, kenar=(0, 1, 2, 3)):
    """Taş kaide + sıvalı kerpiç duvarlı oda. ops {kenar: [Op]} ; Op.v kaide altından (z0) ölçülür; kapı kaideyi keser."""
    p = dikd(x0, y0, x1, y1); ops = ops or {}
    for i in kenar:
        a, b = p[i], p[(i + 1) % 4]; O = ops.get(i, [])
        if m.lod == 2: m.duvar(a, b, z0 - .3, z1, mat); continue
        L = hypot(b[0] - a[0], b[1] - a[1]); d = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (d[1], -d[0]); c = sok_cik
        Q = sorted([o for o in O if o.v < sok], key=lambda o: o.u); u = 0.; m.duvar(a, b, z0, z1, mat, O)
        A = lambda u_, e=0.: (a[0] + d[0] * u_ + n[0] * (c + e), a[1] + d[1] * u_ + n[1] * (c + e))
        for u0, u1 in zip([-c] + [o.u + o.w / 2 + .02 for o in Q], [o.u - o.w / 2 - .02 for o in Q] + [L + c]):
            m.duvar(A(u0), A(u1), z0 - gom, z0 + sok, sokmat); pa, pb = A(u0), A(u1); m.poly([(*pa, z0 + sok), (*pb, z0 + sok), (pb[0] - n[0] * (c + .01), pb[1] - n[1] * (c + .01), z0 + sok + .03), (pa[0] - n[0] * (c + .01), pa[1] - n[1] * (c + .01), z0 + sok + .03)], sokmat)
            for q, s in ((u0, -1), (u1, 1)): r_ = A(q); t = (r_[0] - n[0] * c, r_[1] - n[1] * c); m.poly([(*r_, z0 - gom), (*t, z0 - gom), (*t, z0 + sok), (*r_, z0 + sok)] if s > 0 else [(*t, z0 - gom), (*r_, z0 - gom), (*r_, z0 + sok), (*t, z0 + sok)], sokmat)
        for o in Q:                                                                      # kapı eşiği
            with m.at(a[0] + d[0] * o.u, a[1] + d[1] * o.u, 0, degrees(atan2(d[1], d[0]))): m.box(-o.w / 2 - .18, -c - .22, z0 - gom, o.w / 2 + .18, .12, z0 + o.v + .01, 'sokul')
KAP = {'amfora': [(.025, 0), (.04, .05), (.13, .28), (.17, .45), (.15, .56), (.06, .63), (.048, .72), (.062, .74), (.062, .77)], 'amfora-sis': [(.05, 0), (.06, .03), (.17, .22), (.21, .38), (.17, .50), (.065, .57), (.055, .66), (.07, .68), (.07, .71)],
       'pithos': [(.16, 0), (.40, .45), (.50, .88), (.44, 1.18), (.30, 1.36), (.28, 1.42), (.36, 1.46), (.36, 1.54)], 'pithos-kisa': [(.14, 0), (.34, .32), (.40, .60), (.32, .82), (.24, .90), (.30, .94), (.30, 1.0)], 'hydria': [(.08, 0), (.07, .03), (.16, .16), (.19, .28), (.11, .36), (.055, .39), (.05, .46), (.075, .48)],
       'lekane': [(.10, 0), (.16, .05), (.26, .13), (.29, .15)], 'comlek': [(.07, 0), (.14, .06), (.17, .15), (.13, .24), (.105, .26), (.13, .29)], 'oinokhoe': [(.05, 0), (.10, .07), (.11, .15), (.06, .22), (.04, .25), (.055, .29)], 'skyphos': [(.03, 0), (.055, .03), (.07, .08), (.068, .10)]}
def kap(m, x, y, z, tip='amfora', mat='comlek', s=1., yat=None, n=12, kulp=True, bant=None, alt=False, sade=None):
    """Çömlek: KAP kesitinden döner gövde, kulplar. yat: açı verilirse yan yatmış. sade: m.torna payı (karın orta ve uzakta silinmesin)."""
    P = [(r * s, h * s) for r, h in KAP[tip]]; H = P[-1][1]; R = max(r for r, _ in P)
    def ciz():
        if m.lod == 2: m.torna([P[0], (R, H * .55), (P[-1][0], H)], 5, mat, ust=True, alt=alt, en_az=4, sade=sade); return
        Q = P if m.lod == 0 else P[::2] + ([P[-1]] if len(P) % 2 == 0 else []); m.torna(Q, n if m.lod == 0 else 6, mat, en_az=5, alt=alt, sade=sade); r = P[-1][0]; k = max(4, m.seg(n, 5))
        dr = min(.06 * s + .02, H * .42); m.torna([(r, H), (r * .82, H - min(.004, dr * .2)), (r * .72, H - dr)], n if m.lod == 0 else 6, mat, en_az=5); m.torna([(r * .72, H - dr), (0, H - dr * 1.12)], n if m.lod == 0 else 6, 'karanlik', en_az=5)
        if bant and m.lod == 0: m.torna([(R + .003, P[len(P) // 2][1] - .035 * s), (R + .003, P[len(P) // 2][1] + .02 * s)], n, bant)
        if kulp and m.lod == 0 and tip in ('amfora', 'amfora-sis', 'hydria', 'oinokhoe', 'comlek'):
            r0 = P[-2][0] if tip != 'comlek' else P[-2][0]; zt = P[-2][1]; zb = P[4][1] if len(P) > 6 else P[2][1]; rb = P[4][0] * .8 if len(P) > 6 else P[2][0]
            for sg in ((1, -1) if tip not in ('oinokhoe',) else (1,)): m.boru([(sg * r0 * .9, 0, zt), (sg * (rb + .035 * s), 0, zt - .01 * s), (sg * rb, 0, zb)], .014 * s, mat, 4)
    if yat is None:
        with m.at(x, y, z): ciz()
        return
    # yan yatık: ayrı modelde dik çizip döndürerek ekle
    t = M(m.lod); t.over = m.over; kap(t, 0, 0, 0, tip, mat, s, None, n, kulp, bant, True, sade); A = radians(yat); ca, sa = cos(A), sin(A)
    for F in t.parts.values():
        for Q, mt, uv, tn in F: m.poly([Vector((x + (p.z * ca - p.y * sa), y + (p.z * sa + p.y * ca), z + R + (-p.x))) for p in Q], mt, uv_ham(t, mt, uv))
def uv_ham(m, mt, uv): return uv
ION = {'mermer-ion': ('mermer', dict(renk='#E6E0D2', damar='#C9C6BC', guc=.3))}
def ion_sutun(m, x, y, z, h, d, mat='mermer-ion', yiv=24, rot=0, koyu='koyu', altin='sari'):
    """Attika kaideli İon sütunu (volütler ±Y yüzünde). h kaide ve başlık dahil."""
    r = d / 2; rt = r * .84; hk = d * .50; hb = d * .56
    with m.at(x, y, z, rot):
        if m.lod == 2: m.torna([(r * 1.1, 0), (r, hk * .6), (rt, h - hb)], 5, mat, en_az=5); m.kutu(0, 0, h - hb * .7, d * 1.35, d, hb * .7, mat); return
        m.torna([(r * 1.38, 0), (r * 1.44, .06 * d), (r * 1.44, .12 * d), (r * 1.36, .18 * d), (r * 1.18, .20 * d), (r * 1.12, .28 * d), (r * 1.18, .34 * d), (r * 1.24, .37 * d), (r * 1.24, .44 * d), (r * 1.08, .48 * d), (r, hk)] if m.lod == 0 else [(r * 1.4, 0), (r * 1.4, .18 * d), (r * 1.1, .28 * d), (r * 1.2, .42 * d), (r, hk)], 16, mat, en_az=8)
        zt = h - hb
        if m.lod == 0: m._yivli([(r, hk), (r * .985, hk + (zt - hk) * .4), (rt, zt - .02)], yiv, mat, .085); m.torna([(rt * 1.04, zt - .02), (rt * 1.10, zt + .01), (rt * 1.04, zt + .04)], 16, mat)
        else: m.torna([(r, hk), (rt, zt)], 10, mat, en_az=8)
        m.torna([(rt, zt + .02), (rt * 1.22, zt + hb * .26), (rt * 1.30, zt + hb * .40)], 16, koyu if m.lod == 0 else mat, en_az=8)          # yumurta kuşağı yastığı
        ab = d * .56; m.box(-ab, -ab, h - hb * .14, ab, ab, h, mat, alt=True); w = d * .74; R = d * .245; zc = zt + hb * .28; yy = d * .50          # abaküs, volüt yastığı
        m.box(-w, -yy, zc + R * .45, w, yy, h - hb * .14, mat, alt=True); n = 14 if m.lod == 0 else 7
        for s in (-1, 1):
            cx = s * (w - R * .55); q = [(cx + R * cos(2 * pi * i / n), zc + R * sin(2 * pi * i / n)) for i in range(n)]
            m.fill([(a, -yy - .01, b) for a, b in q], mat); m.fill([(a, yy + .01, b) for a, b in q[::-1]], mat)
            for i in range(n): (a, b), (c, e) = q[i], q[(i + 1) % n]; m.poly([(a, yy + .01, b), (c, yy + .01, e), (c, -yy - .01, e), (a, -yy - .01, b)][::-1], mat)
            if m.lod == 0:                                                          # sarmal silmesi
                for f in (-1, 1):
                    S = []; T = 26
                    for i in range(T + 1): t = i / T; a = pi / 2 - s * f * f * 2 * pi * 1.75 * t * (1 if s > 0 else 1); rr = R * (1 - .80 * t); S.append((cx + rr * cos(a), f * (yy + .018), zc + rr * sin(a)))
                    for (a, b) in zip(S, S[1:]):
                        va, vb = Vector(a), Vector(b); c = Vector((cx, f * (yy + .018), zc)); ia, ib = va.lerp(c, .16), vb.lerp(c, .16); P = [va, vb, ib, ia]; nrm = (P[1] - P[0]).cross(P[2] - P[0]); m.poly(P if nrm.y * f > 0 else P[::-1], koyu)
                    e = [(cx + R * .20 * cos(2 * pi * i / 8), f * (yy + .03), zc + R * .20 * sin(2 * pi * i / 8)) for i in range(8)]; m.fill(e if f < 0 else e[::-1], altin)
from ist3d import antik10 as _A10; _A10.uygula()                       # V10: taş, tuğla, kerpiç, saz, ahşap ve mermer dokuları (antik10.py)
