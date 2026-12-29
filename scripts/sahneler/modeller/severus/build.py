"""Severus'un kuşatması, 193–196: korkuluğu yıkılmış sur perdesi, Roma kalkanı, tek kollu taş atar (onager), koçbaşı sundurması,
deri çadır, tiyatro oturma taşı, sancaklar. Ön yüz -Y (sahnede +Z). Koçbaşı ve kol ayrı modeldir, olay betiği oynatır.
Kaynak: kalkan Dura-Europos scutum'u (3. yy ortası, Yale); taş atar ve sundurma Apollodoros'un Poliorketika tarifleri (~100) ve Trajan Sütunu; sur kiti istanbul-3d 1-byzantion-340/_kit.py."""
import sys; sys.dont_write_bytecode = True
from pathlib import Path
sys.path.append('/home/user/istanbul-3d/production/claude/1-byzantion-340')
from _kit import *
from _kit import _yaprak, _c
from mathutils import Matrix
from math import *
from coklu import uret
up = Vector((0, 0, 1)); TAU = 2 * pi
def _post(w=8., h=6., surum=9, **k):
    """Çiğ deri örtü: yaklaşık 2 m'lik düzensiz sığır derileri üst üste. Çoğu tek renk: sırtı koyu, karın kenarı açık, kıl yönünde yumuşak çizgili; birkaçında soluk leke. Kenarda yalnız bindirme gölgesi ve yer yer sırım."""
    n = D.N; yy, xx = np.indices((n, n)) / n; X, Y = xx * w, yy * h; r = np.random.default_rng(29); w1, w2 = D.noise(41, 2.4, 2, 40), D.noise(42, 2.4, 2, 40); le = D.noise(43, 2.6, 2, 14); kil = D.noise(44, 1.3, 14, 260, aniso=(.6, 2.4)); kil2 = D.noise(47, 1.3, 14, 260, aniso=(2.4, .6)); leke = D.noise(45, 2.8, 2, 14)
    R_ = ['#7E644B', '#87694C', '#75604B', '#8B7257', '#7C5F45', '#84694E', '#97805E', '#6F5843', '#8C7354']
    c = np.ones((n, n, 3)) * D.rgb('#705A45'); H = np.zeros((n, n)); L = [(r.uniform(0, w), r.uniform(0, h)) for _ in range(26)]
    for a in range(4):
        for b in range(5): L.append(((b + .5 * (a % 2) + r.uniform(-.25, .25)) * w / 5, h - (a + .5 + r.uniform(-.22, .22)) * h / 4))
    ak = {29, 38, 44}                                                    # soluk lekeli deriler
    for j, (cx, cy) in enumerate(L):
        x = (X - cx + w / 2) % w - w / 2 + .035 * w1; gy = (Y - cy + h / 2) % h - h / 2; y = gy + .035 * w2; yat = r.random() < .10; t = r.uniform(-.3, .3) + (pi / 2 if yat else 0); u, v = x * np.cos(t) + y * np.sin(t), -x * np.sin(t) + y * np.cos(t)
        A, B = r.uniform(.92, 1.16), r.uniform(1.15, 1.65); th = np.arctan2(v / B, u / A); p1, p2 = r.uniform(0, TAU, 2); rad = (np.abs(np.cos(th)) ** 3.2 + np.abs(np.sin(th)) ** 3.2) ** (-1 / 3.2) * (.93 + .07 * np.cos(4 * th + pi) + .035 * np.sin(3 * th + p1) + .018 * np.sin(7 * th + p2)); m_ = (A + B) / 2 * rad; e = (1 - np.hypot(u / A, v / B) / rad) * m_
        c = c * (1 - .34 * np.exp(-np.clip(-e, 0, 9) / np.where(gy > 0, .075, .018)) * np.where(gy > 0, 1, .45) * (e < 0))[..., None]                  # alta düşen yumuşak gölge
        ana = D.rgb(R_[r.integers(len(R_))]) * r.uniform(.86, .97); kr = np.minimum(1, ana * np.array([1.30, 1.34, 1.38])); kl = kil2 if yat else kil; yan = np.clip(np.abs(u) / A + .05 * w2, 0, 1.2)
        d = ana * (1 - .15 * np.exp(-(yan / .13) ** 2) + .022 * le + .046 * kl)[..., None]; d = d + (kr - d) * (.30 * np.clip((yan - .6) / .5, 0, 1) ** 1.4)[..., None]                    # koyu sırt, açık karın
        if j in ak: s = np.clip((np.roll(leke, (r.integers(n), r.integers(n)), (0, 1)) - .55) / .9 + .16 * kl, 0, 1)[..., None]; d = d + (D.rgb('#B7A284') - d) * .42 * s
        if j % 4 == 1:                                                   # yer yer sırım dikişi
            cev = (th * (A + B) / 2) % .22; iz = (np.abs(cev - .11 - .3 * (e - .05)) < .009) & (e > 0) & (e < .11) & (np.sin(th * 2 + p1) > -.2); d = np.where(iz[..., None], D.rgb('#B9A683'), d)
        ic = np.clip(e / .012 + .5, 0, 1); d = d * (1 - .05 * np.exp(-(np.clip(e, 0, 9) / .015) ** 2))[..., None]; c = c + (d - c) * ic[..., None]
        H = np.where(e > 0, .003 * (1 - np.exp(-np.clip(e, 0, 9) / .02)) + .003 * le * np.clip(e / .4, 0, 1) + .0006 * kl, H)
    return np.clip(c, 0, 1), H
D.tanim('post-yama', _post, (8., 6.), surum=9)
def q4(m, P, mat, yon, uv=None):
    P = [Vector(p) for p in P]; n = (P[2] - P[0]).cross(P[3] - P[1])
    if uv is None: a = (P[1] - P[0]).length; b = (P[3] - P[0]).length; uv = [(P[0].x + P[0].y, P[0].z), (P[0].x + P[0].y + a, P[0].z), (P[0].x + P[0].y + a, P[0].z + b), (P[0].x + P[0].y, P[0].z + b)]
    if n.dot(Vector(yon)) < 0: P, uv = P[::-1], uv[::-1]
    m.poly(P, mat, uv)
def ip(m, a, b, r=.03, mat='halat'):
    if m.lod == 0: m.boru([Vector(a), Vector(b)], r, mat, 4, uc=False)
def teker(m, x, y, r, w, n=14):
    """Tahta diskten dolu tekerlek; iki yatay kuşak ve dingil göbeği."""
    n = n if m.lod == 0 else 8 if m.lod == 1 else 5; C = [(cos(TAU * (i + .5) / n), sin(TAU * (i + .5) / n)) for i in range(n)]
    for i in range(n): (a, b), (c, d) = C[i], C[(i + 1) % n]; q4(m, [(x - w / 2, y + a * r, r + b * r), (x + w / 2, y + a * r, r + b * r), (x + w / 2, y + c * r, r + d * r), (x - w / 2, y + c * r, r + d * r)], 'ahsap-k', (0, a + c, b + d))
    for s in (1, -1): F = [(x + s * w / 2, y + a * r, r + b * r) for a, b in C]; m.poly(F if s > 0 else F[::-1], 'tahta')
    if m.lod == 0:
        for s in (1, -1):
            m.box(min(x + s * w / 2, x + s * (w / 2 + .16)), y - .15, r - .15, max(x + s * w / 2, x + s * (w / 2 + .16)), y + .15, r + .15, 'ahsap-k', alt=True)
            for k in (1, -1): m.box(min(x + s * w / 2, x + s * (w / 2 + .05)), y - r * .78, r + k * r * .48 - .07, max(x + s * w / 2, x + s * (w / 2 + .05)), y + r * .78, r + k * r * .48 + .07, 'ahsap-k', alt=True)

def _kalkan(w=1., h=1., zemin='#8E2A1E', a='#D9A93E', surum=5, **k):
    """Kavisli dikdörtgen kalkanın yüzü (0-1 UV): kızıl zemin, sarı kenar bandı, kanatlar ve yıldırım demetleri; çizik ve kirli."""
    S = 1024; im = Image.new('RGB', (S, S), _c(zemin)); d = ImageDraw.Draw(im); za = _c(a); kr = _c('#E6D6B0'); ko = _c('#4A1812')
    d.rectangle([0, 0, S, S], outline=ko, width=22); d.rectangle([34, 26, S - 34, S - 26], outline=za, width=20); d.rectangle([66, 50, S - 66, S - 50], outline=ko, width=6)
    for sg in (-1, 1):
        for t in (-1, 1):                                     # dört kanat: göbekten köşelere açılan tüyler
            for j in range(6): _yaprak(d, S / 2 + sg * (70 + 6 * j), S / 2 + t * (30 + 16 * j), (90 - sg * (78 - 13 * j)) if t < 0 else -(90 - sg * (78 - 13 * j)), 20, 330 - 26 * abs(j - 1.5), 21, za if j % 2 == 0 else kr)
    for t in (-1, 1):                                         # yukarı ve aşağı yıldırım demeti
        for x in (-46, 0, 46): d.line([(S / 2 + x * .3, S / 2 + t * 110), (S / 2 + x, S / 2 + t * 220), (S / 2 + x * .55, S / 2 + t * 250), (S / 2 + x * 1.5, S / 2 + t * 400)], fill=za, width=13, joint='curve')
        d.polygon([(S / 2 - 26, S / 2 + t * 396), (S / 2 + 26, S / 2 + t * 396), (S / 2, S / 2 + t * 452)], fill=za)
    for q in (0, S - 40): d.rectangle([0, q, 40, q + 40], fill=_c('#7C786E'))                  # köşede demir rengi (pilum ucu buradan okunur)
    im = im.resize((D.N, D.N), Image.LANCZOS); c = np.asarray(im, float) / 255; g = D.noise(41, 2., 1, 60); ln = D.noise(47, 1.2, 3, 300, aniso=(.3, 3.))
    s = D.ss(D.noise(43, 1.4, 6, 260), 1.35, 2.3)[..., None] * .7; c = c * (1 + g * .06 + ln * .05)[..., None]; c = c * (1 - s) + D.rgb('#6E4F33') * s; yy = np.indices((D.N, D.N))[0] / D.N
    kir = np.clip((yy - .74) / .26, 0, 1)[..., None] * .45; c = c * (1 - kir) + D.rgb('#6B5A42') * kir                         # alt kenar çamurlu
    return np.clip(c, 0, 1), ln * .0006 - s[..., 0] * .0008
D.tanim('kalkan-kizil', _kalkan, None, rough=.62)
D.tanim('kalkan-lacivert', _kalkan, None, rough=.62, zemin='#33475A', a='#D8C48A')
MZ = {**SUR_MALZ, 'ahsap-k': ('ahsap', dict(renk='#6B4E31')), 'tahta': ('ahsap', dict(renk='#7A5A3A')), 'dosem': ('ahsap', dict(renk='#8A6A48')), 'post': ('post-yama', {}), 'post2': ('post-yama', dict(iki_yuz=True)), 'halat': ('hasir', dict(renk='#A58F63', iki_yuz=True)), 'demir': ('demir', {}),
      'karanlik': ('karanlik', {}), 'tunc': ('tunc', dict(renk='#8A6A3C')), 'pirinc': ('siva', dict(renk='#B08A45', leke=.12)), 'cadir': ('siva', dict(renk='#A98C66', leke=.16, iki_yuz=True)), 'kalkan': ('kalkan-kizil', {}), 'kalkan2': ('kalkan-lacivert', {}), 'mermer': ('mermer', dict(renk='#8E836E')), 'bez': ('bez', dict(renk='#8E2A20', iki_yuz=True)), 'sacak': ('siva', dict(renk='#B08A45', leke=.12)), 'kirik': ('siva', dict(renk='#B9A680', leke=.2)), 'kirik-k': ('siva', dict(renk='#83735A', leke=.24)), 'tuy': ('siva', dict(renk='#7E1F18', leke=.22, iki_yuz=True))}
def temel(m): m.over = dict(MZ)

# ── korkuluğu yıkılmış perde ─────────────────────────────────────────────────
def perde_yikik(m):
    temel(m); y = -SW / 2; r = m.rng; sur_govde(m, ((-5, y), (5, y)), ((-5, -y), (5, -y)), korkuluk=False); g0, g1 = -2.45, 2.55                    # açılan boşluk
    perde_ust(m, (-5, y), (g0 - .35, y), oluk=False); perde_ust(m, (g1 + .3, y), (5, y), oluk=False)
    # kademeli kırık kenarlar ve yerinde kalmış birkaç taş
    for x0, x1, z, t in ((g0 - .35, g0 + .12, .52, .5), (g0 + .12, g0 + .75, .24, .44), (g1 - .1, g1 + .3, .6, .5), (g1 - .72, g1 - .1, .3, .46)): m.box(x0, y, SH, x1, y + t, SH + z, 'sur-duz')
    if m.lod: return
    # ağız: iki kalas kızak, üstünde enine kütükler (heykeli yuvarlamak için); 45 cm dışarı taşar
    for x in (-.85, .85): m.box(x - .13, y - .45, SH + .02, x + .13, 3.4, SH + .24, 'ahsap-k', alt=True)
    for q in (-.9, -.1, .75, 1.6, 2.5):
        with m.at(0, q, SH + .33, 0): m.boru([(-1.35, 0, 0), (1.35, 0, 0)], .1, 'tahta', 8, uc=True)
    for x, z, q in ((-1.2, 8.35, .46), (.7, 7.7, .38), (1.7, 8.5, .5), (-.1, 6.4, .3), (2.4, 5.2, .34), (-2.7, 4.3, .28), (.4, 3.1, .4), (-1.5, 2.2, .34)): oyuk(m, x, y - .02, z, q)
def oyuk(m, x, y, z, a):
    a *= .8
    """Taş ya da ağır nesne çarpmış yüz: ortası çukur, kenarı ufalanmış kırık. y yüzün önü; ışık üstten geldiği için üst dilimler koyu, alttakiler açık."""
    r = m.rng; n = 9 if m.lod == 0 else 6; f0 = r.uniform(0, 6); dis = [(x + a * r.uniform(.72, 1.12) * cos(TAU * i / n + f0), y, z + a * r.uniform(.55, .9) * sin(TAU * i / n + f0)) for i in range(n)]; ic = [(x + (p[0] - x) * r.uniform(.42, .6), y - .004, z + (p[2] - z) * r.uniform(.42, .6) + a * .05) for p in dis]
    for i in range(n):
        j = (i + 1) % n; o = (dis[i][2] + dis[j][2]) / 2 - z; q4(m, [dis[i], dis[j], ic[j], ic[i]], 'kirik-k' if o > a * .12 else 'kirik', (0, -1, 0))
    m.poly(ic[::1] if (Vector(ic[1]) - Vector(ic[0])).cross(Vector(ic[2]) - Vector(ic[1])).y < 0 else ic[::-1], 'kirik-k')
def yara(tohum, L):
    def kur(m):                                   # sur yüzüne konan vuruk izleri; yüz -Y, taban z = 0
        temel(m); m.rng.seed(tohum)
        for x, z, a in L: oyuk(m, x, 0, z, a)
    return kur
def iskele_ic(m):                                 # surun iç yüzünde heykellerin beklediği tahta sahanlık, üst kotu 0
    temel(m); m.box(-3.4, -2.4, -.14, 3.4, 2.4, 0, 'dosem', alt=True)
    for x in (-3.1, 0, 3.1):
        for q in (-2.2, 2.2): m.box(x - .12, q - .12, -9.2, x + .12, q + .12, -.14, 'ahsap-k')

def basamak(m):                                   # savunucuların üstüne çıktığı tahta seki; 9 m, üst kotu .45
    temel(m); m.box(-4.5, -.3, .36, 4.5, .3, .45, 'dosem', alt=True)
    for x in (-4.2, -2.1, 0, 2.1, 4.2): m.box(x - .07, -.26, 0, x + .07, .26, .36, 'ahsap-k')

# ── kalkan ───────────────────────────────────────────────────────────────────
def scutum(yuz):
    def kur(m):
        """1,05 m boyunda, yayı 0,86 m kavisli tahta kalkan; ağırlık merkezinde elcik (0,0,0). Yüzü -Y."""
        temel(m); n = 6 if m.lod == 0 else 4 if m.lod == 1 else 2; R = .46; A = radians(53); H = .525; k = 'kalkan' if yuz == 'a' else 'kalkan2'
        P = [(R * sin(-A + 2 * A * i / n), .30 - R * cos(-A + 2 * A * i / n)) for i in range(n + 1)]
        for i in range(n):
            (a, b), (c, d) = P[i], P[i + 1]; u, v = i / n, (i + 1) / n; m.poly([(a, b, -H), (c, d, -H), (c, d, H), (a, b, H)], k, [(u, 0), (v, 0), (v, 1), (u, 1)])
            e = .985; m.poly([(c * e, d + .018, -H), (a * e, b + .018, -H), (a * e, b + .018, H), (c * e, d + .018, H)], 'tahta')
        if m.lod == 2: return
        sari, koyu = [(.043, .5)] * 4, [(.008, .5)] * 4            # kenar bandı ve göbek aynı dokunun sarı bandından okunur
        for z in (-H, H):
            for (a, b), (c, d) in zip(P, P[1:]): s = 1 if z > 0 else -1; m.poly([(a, b - .008, z - .012), (c, d - .008, z - .012), (c, d - .008, z + .016), (a, b - .008, z + .016)], k, sari); m.poly([(a, b - .008, z + .016 * s), (c, d - .008, z + .016 * s), (c * .97, d + .025, z + .016 * s), (a * .97, b + .025, z + .016 * s)][::s], k, sari)
        yb = .30 - R; m.poly([(-.105, yb - .014, -.12), (.105, yb - .014, -.12), (.105, yb - .014, .12), (-.105, yb - .014, .12)], k, koyu)
        with m.at(0, yb - .012, 0):
            q = 8 if m.lod == 0 else 5; h = [(.078, 0), (.066, .036), (.036, .062), (0, .072)]
            for (r0, z0), (r1, z1) in zip(h, h[1:]):
                for i in range(q):
                    a, b = TAU * i / q, TAU * (i + 1) / q; F = [(r0 * cos(a), -z0, r0 * sin(a)), (r0 * cos(b), -z0, r0 * sin(b)), (r1 * cos(b), -z1, r1 * sin(b)), (r1 * cos(a), -z1, r1 * sin(a))]; n = 4 if r1 > 0 else 3; m.poly(F[:n], k, sari[:n])
    return kur

def kalkan_pilum(yuz):
    """Kalkan solda, pilum sağda; orijin göğüs hizası (govde kemiği, 0,68 boy)."""
    sc = scutum(yuz)
    def kur(m):
        temel(m)
        with m.at(.15, -.27, -.27): sc(m)
        x, y = -.36, -.10
        if m.lod == 2: return m.box(x - .015, y - .015, -1.1, x + .015, y + .015, .95, 'ahsap-k')
        m.boru([(x, y, -1.12), (x, y, .28)], .017, 'tahta', 6); m.box(x - .03, y - .03, .22, x + .03, y + .03, .36, 'tahta', alt=True)
        for r, z0, z1, r1 in ((.009, .34, .86, .009), (.018, .86, .97, .002)):      # demir ucu dokunun koyu bandından
            for i in range(4):
                a, b = TAU * i / 4, TAU * (i + 1) / 4; m.poly([(x + r * cos(a), y + r * sin(a), z0), (x + r * cos(b), y + r * sin(b), z0), (x + r1 * cos(b), y + r1 * sin(b), z1), (x + r1 * cos(a), y + r1 * sin(a), z1)], 'kalkan' if yuz == 'a' else 'kalkan2', [(.016, .984)] * 4)
    return kur
def kaplumba(on):
    """Kaplumbağa düzeninin kenarındaki asker: önde (ya da sağda) dik kalkan, başının üstünde yatık kalkan. Orijin göğüs hizası."""
    sc = scutum('a')
    def kur(m):
        temel(m)
        if on:
            with m.at(0, -.30, .0): sc(m)
        else:
            with m.at(-.40, 0, -.02, -90): sc(m)
        o = m._mat; m._mat = o @ Matrix.Translation((0, .03 if on else 0, .70)) @ Matrix.Rotation(radians(-87 if on else -84), 4, 'X'); sc(m); m._mat = o
    return kur
def tepelik(m):
    """Yüzbaşının enine sorgucu (crista transversa): kulaktan kulağa kızıl kıl. Orijin miğferin tepesi."""
    temel(m); n = 14 if m.lod == 0 else 8; r0, r1, c = .118, .235, -.105; A = [radians(-4 + 188 * i / n) for i in range(n + 1)]; g = lambda a: r1 * (.80 + .20 * sin(a)) * (1 + .035 * sin(23 * a)); P = lambda r, a, y: (r * cos(a), y, c + r * sin(a))
    for a, b in zip(A, A[1:]):
        for y, s in ((-.012, 1), (.012, -1)): q4(m, [P(r0, a, y), P(r0, b, y), P(g(b), b, y * 2.6), P(g(a), a, y * 2.6)], 'tuy', (0, -s, 0))
        q4(m, [P(g(a), a, -.031), P(g(b), b, -.031), P(g(b), b, .031), P(g(a), a, .031)], 'tuy', (cos(a), 0, sin(a)))
    if m.lod == 0:
        for a, b in zip(A, A[1:]): q4(m, [P(r0 + .008, a, -.019), P(r0 + .008, b, -.019), P(r0 + .008, b, .019), P(r0 + .008, a, .019)], 'pirinc', (cos(a), 0, sin(a)))
def kizak(m):                                     # heykelin üstünde kaydığı tahta kızak
    temel(m); m.box(-.62, -1.75, 0, .62, 1.75, .09, 'dosem', alt=True)
    for q in (-1.2, 0, 1.2): m.box(-.72, q - .08, .09, .72, q + .08, .17, 'ahsap-k')
    for x in (-.5, .5): m.boru([(x, 1.7, .1), (x * 1.2, 2.3, .02), (x * 1.7, 3.0, .02)], .022, 'halat', 5)
def tas(m):                                       # atılan yuvarlak taş, 40 cm
    temel(m); n = 10; r = .2; P = [(r * cos(radians(a)) if abs(a) < 90 else .0001, r * sin(radians(a))) for a in (-90, -50, -18, 18, 50, 90)]; m.torna(P, n, 'kirik', sade=.01)

# ── tek kollu taş atar ───────────────────────────────────────────────────────
OZ = .62                                          # kol ekseninin kotu (y = .55)
def onager(m):
    temel(m); L0 = m.lod == 0
    for x in (-.78, .78):
        m.box(x - .16, -2.0, .34, x + .16, 1.9, .82, 'ahsap-k', alt=True)                                                     # yan kirişler
        if m.lod < 2:
            for q, dz in ((-1.45, 0), (1.35, 0)): teker(m, x + (.36 if x > 0 else -.36), q, .40, .16)
        q4(m, [(x - .12, -1.35, .82), (x + .12, -1.35, .82), (x + .12, -.62, 2.35), (x - .12, -.62, 2.35)], 'ahsap-k', (0, -1, .5)); q4(m, [(x - .12, -1.08, .82), (x + .12, -1.08, .82), (x + .12, -.42, 2.2), (x - .12, -.42, 2.2)], 'ahsap-k', (0, 1, -.5))
        for s in (-.12, .12): q4(m, [(x + s, -1.35, .82), (x + s, -1.08, .82), (x + s, -.42, 2.2), (x + s, -.62, 2.35)], 'ahsap-k', (s, 0, 0))
        q4(m, [(x - .1, .95, .82), (x + .1, .95, .82), (x + .1, -.42, 2.12), (x - .1, -.42, 2.12)], 'ahsap-k', (0, 1, .7)); q4(m, [(x - .1, .75, .82), (x + .1, .75, .82), (x + .1, -.42, 1.95), (x - .1, -.42, 1.95)], 'ahsap-k', (0, -1, -.7))
        for s in (-.1, .1): q4(m, [(x + s, .75, .82), (x + s, .95, .82), (x + s, -.42, 2.12), (x + s, -.42, 1.95)], 'ahsap-k', (s, 0, 0))
        if L0: 
            with m.at(x + (.17 if x > 0 else -.17), .3, OZ, 90 if x > 0 else -90): m.box(-.17, -.05, -.17, .17, .05, .17, 'demir', alt=True)       # sinir demetinin gergi başlığı
    for q in (-1.8, 1.65): m.box(-.95, q - .13, .42, .95, q + .13, .70, 'tahta', alt=True)
    m.box(-.98, -.72, 2.05, .98, -.40, 2.42, 'ahsap-k', alt=True)                                                             # dayanak kirişi
    if L0:
        for i in range(5): m.box(-.42 + .17 * i, -.42 - .02, 1.88, -.28 + .17 * i, -.16, 2.46, 'post', alt=True)              # saman dolu deri yastık
        m.boru([(-.62, .3, OZ), (.62, .3, OZ)], [.13, .13], 'halat', 9); m.boru([(-.5, 1.62, .78), (.5, 1.62, .78)], .07, 'ahsap-k', 7, uc=True)      # sinir demeti, bocurgat
        for a in (0, 60, 120): c, s = cos(radians(a)), sin(radians(a)); m.boru([(.98, 1.62 - .38 * c, .78 - .38 * s), (.98, 1.62 + .38 * c, .78 + .38 * s)], .025, 'tahta', 5)
        m.boru([(-.62, 1.62, .78), (1.0, 1.62, .78)], .045, 'demir', 6)
def onager_kol(m):                                # dönme ekseni (0,0,0), kol +Z yönünde dik; ucu sapanlı
    temel(m)
    if m.lod == 2: return m.box(-.07, -.07, -.15, .07, .07, 2.45, 'ahsap-k')
    m.boru([(0, 0, -.15), (0, 0, 1.2), (0, 0, 2.45)], [.085, .08, .055], 'ahsap-k', 8, uc=True)
    if m.lod == 0:
        for z in (.5, .95, 1.5, 2.0): m.boru([(0, 0, z), (0, 0, z + .1)], .092 - z * .012, 'halat', 8)
        m.boru([(0, 0, 2.45), (0, .06, 2.62)], [.02, .012], 'ahsap-k', 5)
        for x in (-.07, .07): m.boru([(0, .02, 2.42), (x, .26, 2.12), (x * 1.6, .36, 1.75)], .012, 'halat', 4)
        m.boru([(-.17, .38, 1.72), (0, .44, 1.62), (.17, .38, 1.72)], [.05, .11, .05], 'halat', 6)

# ── koçbaşı sundurması (testudo arietaria) ───────────────────────────────────
KL, KG, KS, KM = 9.0, 2.2, 2.7, 4.3               # boy, yarı en, saçak, mahya
def saca(m):
    temel(m); L0 = m.lod == 0; y0, y1 = -KL / 2, KL / 2
    for s in (-1, 1):
        a, b = (s * (KG + .25), KS - .28), (0, KM); F = lambda ya, yb: [(a[0], ya, a[1]), (a[0], yb, a[1]), (b[0], yb, b[1]), (b[0], ya, b[1])]
        n = 4 if L0 else 1
        for i in range(n):
            ya, yb = y0 - .35 + (KL + .7) * i / n, y0 - .35 + (KL + .7) * (i + 1) / n; k = .035 * (i % 2); P = [(p[0], p[1], p[2] + k) for p in F(ya, yb + (.12 if i < n - 1 else 0))]
            q4(m, P, 'post', (s, 0, 1), [(P[0][1], 0), (P[1][1], 0), (P[1][1], 2.9), (P[0][1], 2.9)]); q4(m, [(p[0], p[1], p[2] - .05) for p in P], 'tahta', (-s, 0, -1), [(0, P[0][1]), (0, P[1][1]), (2.9, P[1][1]), (2.9, P[0][1])])
        q4(m, [(s * KG, y0, .75), (s * KG, y1, .75), (s * KG, y1, KS), (s * KG, y0, KS)], 'post', (s, 0, 0), [(y0, 0), (y1, 0), (y1, 1.95), (y0, 1.95)]); q4(m, [(s * (KG - .06), y0, .75), (s * (KG - .06), y1, .75), (s * (KG - .06), y1, KS), (s * (KG - .06), y0, KS)], 'tahta', (-s, 0, 0))
        m.box(s * KG - .11, y0, .55, s * KG + .11, y1, .80, 'ahsap-k', alt=True)
        if m.lod < 2:
            for q in (-3.3, -1.1, 1.1, 3.3): teker(m, s * (KG + .26), q, .52, .2)
        for q in ((-4.35, -2.2, 0, 2.2, 4.35) if L0 else (-4.35, 4.35)): m.box(s * (KG - .16) - .09, q - .09, .55, s * (KG - .16) + .09, q + .09, KS + .06, 'ahsap-k')
    for q in ((-4.35, -2.2, 0, 2.2, 4.35) if L0 else (-4.35, 4.35)):
        m.box(-KG, q - .09, KS - .08, KG, q + .09, KS + .14, 'ahsap-k', alt=True)
        if L0:
            for s in (-1, 1): m.boru([(s * KG, q, KS), (0, q, KM - .12)], .07, 'ahsap-k', 5)
    # alınlık: üstü deri, altı koçbaşına açık
    for y, s in ((y0 - .02, -1), (y1 + .02, 1)): F = [(-KG, y, KS), (KG, y, KS), (0, y, KM - .1)]; m.poly(F if s < 0 else F[::-1], 'post')
def koc(m):                                       # 10,4 m kiriş, tunç koç başı -Y ucunda; askı halatları +Z'ye çıkar; orijin kirişin ortası
    temel(m)
    if m.lod == 2: return m.box(-.22, -5.5, -.22, .22, 5.2, .22, 'ahsap-k')
    m.boru([(0, -4.7, 0), (0, 0, 0), (0, 5.2, 0)], [.24, .25, .22], 'ahsap-k', 10, uc=True)
    m.boru([(0, -5.55, .02), (0, -5.35, .02), (0, -5.0, 0), (0, -4.6, 0)], [.12, .21, .29, .29], 'tunc', 10, uc=True)
    if m.lod == 0:
        for s in (-1, 1):                          # kıvrık boynuz
            P = [(s * (.20 + .10 * sin(t * 1.1)), -5.05 + .20 * cos(2.4 + t), .10 + .20 * sin(2.4 + t)) for t in [i * .62 for i in range(9)]]; m.boru(P, [.075 - .006 * i for i in range(9)], 'tunc', 6, uc=True)
        for q in (-3.6, -1.6, .4, 2.4, 4.3): m.boru([(0, q - .12, 0), (0, q + .12, 0)], .275, 'halat', 10)
    for q in (-2.2, 2.2):
        for s in (-1, 1): m.boru([(s * .22, q, .05), (s * .32, q, 2.55)], .03, 'halat', 4)

# ── deri çadır (papilio) ─────────────────────────────────────────────────────
def cadir(m):
    temel(m); a, b, d, h, g = 1.55, 1.75, .55, 2.05, 5 if m.lod == 0 else 2; r = m.rng; T = lambda i: -b + 2 * b * i / g
    sark = lambda i: h - (.10 * sin(pi * i / g))
    for s in (-1, 1):
        for i in range(g):
            P = [(s * a, T(i), d), (s * a, T(i + 1), d), (0, T(i + 1), sark(i + 1)), (0, T(i), sark(i))]; Q = [((p[0] * .5) - .0, p[1], (p[2] + d + (0 if k < 2 else 0)) / 2 if k > 1 else p[2]) for k, p in enumerate(P)]
            o = [(s * a * .5, T(i), (d + sark(i)) / 2 - .09), (s * a * .5, T(i + 1), (d + sark(i + 1)) / 2 - .09)]
            q4(m, [P[0], P[1], o[1], o[0]], 'cadir', (s, 0, 1), [(T(i), 0), (T(i + 1), 0), (T(i + 1), 1), (T(i), 1)]); q4(m, [o[0], o[1], P[2], P[3]], 'cadir', (s, 0, 1), [(T(i), 1), (T(i + 1), 1), (T(i + 1), 2), (T(i), 2)])
            q4(m, [(s * (a + .08), T(i), 0), (s * (a + .08), T(i + 1), 0), (s * a, T(i + 1), d), (s * a, T(i), d)], 'cadir', (s, 0, 0))
    for y, s in ((-b, -1), (b, 1)):                # ön kapağı aralık
        for t in (-1, 1): F = [(t * a, y, 0), (t * (.34 if s < 0 else 0), y + s * (.16 if s < 0 else 0), 0), (0, y, h - .02), (t * a, y, d)]; q4(m, F, 'cadir', (0, s, 0))
    if m.lod == 0:
        m.boru([(0, -b - .12, 0), (0, -b - .06, h + .12)], .04, 'ahsap-k', 6); m.boru([(0, b + .1, 0), (0, b + .05, h + .12)], .04, 'ahsap-k', 6)
        for y in (-b, 0, b):
            for s in (-1, 1): m.boru([(s * a, y, d), (s * (a + .95), y + .1, .02)], .012, 'halat', 3); m.boru([(s * (a + .93), y + .1, -.05), (s * (a + 1.0), y + .1, .22)], .022, 'ahsap-k', 4)
        for s in (-1, 1): m.boru([(0, s * b, h), (0, s * (b + 1.5), .02)], .012, 'halat', 3)

# ── tiyatro oturma taşı ──────────────────────────────────────────────────────
def oturma(kirik):
    def kur(m):
        temel(m); r = m.rng; L = 1.15 if not kirik else .74; P = [(-.31, 0), (.33, 0), (.33, .43), (-.30, .43), (-.36, .40), (-.37, .31), (-.32, .26), (-.27, .15), (-.29, .05)]     # (y, z) kesit: önü oyuk, üst dudağı çıkık
        a = [(-L / 2, y, z) for y, z in P]; b = [((L / 2 if not kirik else L / 2 - .22 * z - .16 * (y + .3)), y, z) for y, z in P]
        for i in range(len(P)): j = (i + 1) % len(P); m.poly([a[j], b[j], b[i], a[i]], 'mermer')
        m.fill(a[::-1], 'mermer'); m.fill(b, 'mermer')
    return kur
def tas_yigini(m):                                # tiyatro taşı ve kesme taş yığını (sur dibi)
    temel(m); r = m.rng; n = 16 if m.lod == 0 else 8 if m.lod == 1 else 4
    for i in range(n):
        a = r.uniform(0, 360); q = r.uniform(0, 1.9) if i else 0; x, y = q * cos(radians(a)) * 1.25, q * sin(radians(a)) * .8; w, d, h = r.uniform(.45, 1.05), r.uniform(.4, .65), r.uniform(.26, .45); z = max(0, .62 - q * .38) * (i % 3) * .5 - .08
        with m.at(x, y, z, r.uniform(0, 360)):
            o = m._mat; m._mat = o @ Matrix.Rotation(radians(r.uniform(-16, 16)), 4, 'X') @ Matrix.Rotation(radians(r.uniform(-16, 16)), 4, 'Y')
            m.pahli(0, 0, 0, w, d, h, 'mermer' if i % 3 == 0 else 'sur-duz', .05, alt=True); m._mat = o

# ── sancaklar (elde; orijin tutulan yer) ─────────────────────────────────────
def vexillum(m):
    temel(m); m.boru([(0, 0, -.95), (0, 0, 2.25)], .017, 'ahsap-k', 6); m.torna([(0.001, 2.62), (.045, 2.36), (.018, 2.24)][::-1], 6, 'pirinc'); m.boru([(-.36, 0, 2.05), (.36, 0, 2.05)], .013, 'pirinc', 5)
    n = 6 if m.lod == 0 else 3
    for i in range(n):
        u, v = -.33 + .66 * i / n, -.33 + .66 * (i + 1) / n; f = lambda x, z: -.03 - .035 * sin(x * 13) * (2.05 - z)
        m.poly([(u, f(u, 1.38), 1.38), (v, f(v, 1.38), 1.38), (v, f(v, 2.04), 2.04), (u, f(u, 2.04), 2.04)], 'bez'); m.poly([(u, f(u, 1.38) - .002, 1.30), (v, f(v, 1.38) - .002, 1.30), (v, f(v, 1.38) - .002, 1.39), (u, f(u, 1.38) - .002, 1.39)], 'sacak')
def signum(m):
    temel(m); m.boru([(0, 0, -.95), (0, 0, 2.2)], .018, 'ahsap-k', 6); m.torna([(.018, 2.18), (.05, 2.26), (.02, 2.36), (.045, 2.42), (.03, 2.62), (0.001, 2.7)], 6, 'pirinc')
    m.boru([(-.24, 0, 2.12), (.24, 0, 2.12)], .014, 'pirinc', 5)
    for z in (1.9, 1.64, 1.38, 1.12):
        with m.at(0, 0, z):
            q = 10
            for i in range(q):
                a, b = TAU * i / q, TAU * (i + 1) / q; c = [(.105 * cos(a), 0, .105 * sin(a)), (.105 * cos(b), 0, .105 * sin(b))]; m.poly([(c[0][0], -.02, c[0][2]), (c[1][0], -.02, c[1][2]), (0, -.05, 0)], 'pirinc'); m.poly([(c[1][0], .02, c[1][2]), (c[0][0], .02, c[0][2]), (0, .035, 0)], 'pirinc')
V = [dict(id='perde-yikik', ad='Korkuluğu yıkılmış sur perdesi', kur=perde_yikik, butce=(2200, 500, 100), gorus={'on': ((4, -11, 5), (0, 0, 7.5), 50), 'arka': ((-4, 9, 13), (0, 0, 9), 50)}),
     dict(id='iskele-ic', ad='Sur içi sahanlık', kur=iskele_ic, butce=(200, 200, 200)),
     dict(id='yara-a', ad='Sur yüzünde vuruk izleri', kur=yara(3, [(-2.6, 6.8, .5), (-1.1, 5.2, .3), (.6, 7.6, .62), (1.9, 6.1, .34), (3.1, 7.9, .44), (-3.4, 3.4, .28), (.2, 2.4, .4)]), butce=(260, 180, 180), gorus={'on': ((2, -9, 5), (0, 0, 5), 50)}), dict(id='yara-b', ad='Sur yüzünde vuruk izleri', kur=yara(8, [(-3.0, 8.2, .4), (-.4, 6.6, .7), (.7, 5.6, .36), (2.8, 4.2, .3), (-1.8, 4.6, .26), (1.6, 8.3, .3)]), butce=(260, 180, 180)),
     dict(id='basamak', ad='Tahta seki', kur=basamak, butce=(120, 120, 120)),
     dict(id='scutum', ad='Roma kalkanı, kızıl', kur=scutum('a'), butce=(260, 140, 20), gorus={'on': ((.7, -2, .5), (0, 0, 0), 40), 'arka': ((-.9, 1.8, .4), (0, 0, 0), 40)}),
     dict(id='scutum-b', ad='Roma kalkanı, lacivert', kur=scutum('b'), butce=(260, 140, 20), gorus={'on': ((.7, -2, .5), (0, 0, 0), 40)}),
     dict(id='kalkan-pilum', ad='Kalkan ve pilum', kur=kalkan_pilum('a'), butce=(330, 180, 40), gorus={'on': ((1.4, -3, .5), (0, 0, -.1), 40)}), dict(id='kalkan-pilum-b', ad='Kalkan ve pilum, lacivert', kur=kalkan_pilum('b'), butce=(330, 180, 40)),
     dict(id='kap-on', ad='Kaplumbağa düzeni, ön', kur=kaplumba(1), butce=(330, 240, 60), gorus={'on': ((2.4, -3.4, 1.2), (0, 0, .3), 40)}), dict(id='kap-yan', ad='Kaplumbağa düzeni, yan', kur=kaplumba(0), butce=(330, 240, 60), gorus={'on': ((-2.6, -3.0, 1.2), (0, 0, .3), 40)}),
     dict(id='tepelik', ad='Yüzbaşı sorgucu', kur=tepelik, butce=(200, 100, 60), gorus={'on': ((.5, -1.1, .35), (0, 0, 0), 30)}),
     dict(id='kizak', ad='Tahta kızak', kur=kizak, butce=(200, 120, 90)), dict(id='tas', ad='Atılan taş', kur=tas, butce=(120, 90, 90)),
     dict(id='onager', ad='Tek kollu taş atar', kur=onager, butce=(1500, 500, 160), gorus={'on': ((4, -4.5, 2.4), (0, 0, 1), 45), 'arka': ((-3.6, 4.6, 2.6), (0, 0, 1), 45)}),
     dict(id='onager-kol', ad='Taş atarın kolu', kur=onager_kol, butce=(500, 200, 60), gorus={'on': ((2.4, -2.6, 1.8), (0, 0, 1.2), 50)}),
     dict(id='saca', ad='Koçbaşı sundurması', kur=saca, butce=(1700, 500, 120), gorus={'on': ((8, -10, 3.2), (0, 0, 1.8), 45), 'arka': ((-6, 11, 2.5), (0, 0, 1.8), 45)}),
     dict(id='koc', ad='Koçbaşı', kur=koc, butce=(700, 200, 60), gorus={'on': ((3, -8.5, 1.4), (0, -4, 0), 45)}),
     dict(id='cadir', ad='Roma deri çadırı', kur=cadir, butce=(420, 120, 60), gorus={'on': ((4.5, -5.5, 2.4), (0, 0, .9), 45)}),
     dict(id='oturma', ad='Tiyatro oturma taşı', kur=oturma(0), butce=(60, 60, 60), gorus={'on': ((1.6, -2, 1.1), (0, 0, .2), 45)}), dict(id='oturma-kirik', ad='Kırık tiyatro taşı', kur=oturma(1), butce=(60, 60, 60)),
     dict(id='yigin', ad='Atılmış taş yığını', kur=tas_yigini, butce=(700, 260, 100), gorus={'on': ((4, -4.5, 2.4), (0, 0, .2), 45)}),
     dict(id='vexillum', ad='Vexillum', kur=vexillum, butce=(260, 120, 60), gorus={'on': ((1.8, -4, 1.4), (0, 0, 1), 45)}), dict(id='signum', ad='Signum', kur=signum, butce=(400, 260, 160), gorus={'on': ((1.8, -4, 1.4), (0, 0, 1), 45)})]
uret(__file__, V)
