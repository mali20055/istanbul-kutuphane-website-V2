"""ist3d.v7: V7 ortak malzeme ve parça kiti (dört dönem). `from ist3d.v7 import *` malzemeleri kataloğa ekler; eski adlar değişmez.

MALZEMELER (m.over içinde takma adla kullan; aynı parametreyi paylaşan modeller aynı dokuyu paylaşır, rengi gereksiz çeşitleme):
  v7-siva        kireç sıva: renk, leke, dokuk (0–.3 dökülen pay), alt='tugla'|'moloz'|'kerpic' (altından çıkan örgü)       4 × 4 m
  v7-tugla  v7-moloz  v7-moloz-ince  v7-kesme     tarama örgüler (kendi normal haritasıyla)                            2 / 2,4 / 2 / 4 m
  v7-yalibaski   yatay bindirme tahta (1890): renk, boya (0 çıplak, 1 boyalı), dokuk                                        2,4 m
  v7-dik         dik tahta (kapı, kepenk, ambar kanadı)                                                                      1,8 m
  v7-kereste-y / v7-kereste-d   tek parça kiriş/dikme: lif yatay / düşey                                                     1,2 m
  v7-arnavut  v7-plaka  v7-toprak-yol   zemin                                                                                 1,8 / 5 / 4 m
  v7-kiremit     elde dökülmüş oluklu kiremit (u saçak boyunca, v saçaktan mahyaya)                                          4,4 m
  v7-tente       kaba dokuma bez;  v7-cuval  çuval bezi;  v7-hasir-orgu  sepet örgüsü
PARÇALAR: yamult, dokukler, kiris, mertekler, kepenk_cift, tente, sepet, cuval, kasa, kasnak_top, testi, kupa, odun, ot
Hepsi m.lod'a göre sadeleşir ya da susar. Ön cephe -Y.
"""
import math, random
from math import cos, sin, pi, radians, hypot, atan2, sqrt
import numpy as np
from PIL import Image
from mathutils import Vector, noise as mn
from . import dokular as D
from .dokular import rgb, foto, mikro, noise, ss, tanim, orgu, FOTO, N as PX
TAU = 2 * pi

# ================================================================ doku
def _nor(ad, size=PX, rot=False, rep=1, guc=1.):
    f = next((FOTO / ad / 'textures').glob('*_nor_gl*')); im = Image.open(f).convert('RGB').resize((size // rep, size // rep), Image.LANCZOS); a = np.asarray(im, float) / 127.5 - 1
    if rot: a = np.rot90(a).copy(); a = np.stack([-a[..., 1], a[..., 0], a[..., 2]], 2)
    if rep > 1: a = np.tile(a, (rep, rep, 1))[:size, :size]
    a[..., :2] *= guc; a /= np.linalg.norm(a, axis=2, keepdims=True); return a * .5 + .5
def _hn(H, w, h): return D.normal_map(H, w, h)
def _kat(A, B):
    """İki normal haritasını birleştirir (whiteout)."""
    a, b = A * 2 - 1, B * 2 - 1; r = np.stack([a[..., 0] + b[..., 0], a[..., 1] + b[..., 1], a[..., 2] * b[..., 2]], 2); r /= np.linalg.norm(r, axis=2, keepdims=True); return r * .5 + .5
def _boya(a, renk, kontrast=1., doygun=.6):
    """Tarama rengini hedef ortalamaya taşır; açık-koyu ve ton dağılımı kalır."""
    l = a.mean(2); z = l / l.mean(); k = a / np.maximum(l[..., None], 1e-3); k /= k.mean((0, 1)); return rgb(renk) * np.clip(1 + (z - 1) * kontrast, .12, 1.9)[..., None] * (1 + (k - 1) * doygun)
def _duzle(a, k=4.):
    """Taramanın iri lekesini alır (döşemede tekrar göstermesin)."""
    l = a.mean(2); f = np.fft.fft2(l); y = np.fft.fftfreq(PX)[:, None] * PX; x = np.fft.fftfreq(PX)[None] * PX; g = np.fft.ifft2(f * np.exp(-(np.hypot(x, y) / k) ** 2)).real; return a * (l.mean() / np.maximum(g, .02))[..., None]
def tarama(w=2., h=2., ad='church_bricks_03', renk='#A0694F', kontrast=1., doygun=.7, guc=1., rot=False, rep=1, leke=.05, yosun=0., seed=1):
    a = _duzle(foto(ad, PX, rot, rep)); c = _boya(a, renk, kontrast, doygun); n = noise(seed, 2.4, 1, 14); c = c * (1 + n * leke)[..., None]
    if yosun: k = ss(n + noise(seed + 3, 1.6, 5, 90) * .5, .5, 1.9)[..., None] * yosun; c = c * (1 - k) + rgb('#6A6846') * k
    return c, _nor(ad, PX, rot, rep, guc)
def siva7(w=4., h=4., renk='#D9CDB4', leke=.07, dokuk=.0, alt='tugla', alt_renk=None, catlak=.7, seed=3, koyu='#8C7F6A'):
    """Eski kireç sıva: mala izi, yağmur akıntısı, onarım yaması, kılcal çatlak; dokuk>0: yer yer dökülmüş, altından örgü çıkar."""
    m = mikro('painted_plaster_wall'); s = mikro('yellow_plaster'); g = noise(seed, 2.5, 1, 16); o = noise(seed + 1, 2., 3, 70); ak = noise(seed + 2, 1.9, 2, 90, aniso=(.35, 5))
    c = rgb(renk) * (1 + g * leke * .55 + o * leke * .25 + m * .03)[..., None]; k = (ss(ak + g * .5, .4, 2.2) * leke * 4.2)[..., None]; c = c * (1 - k) + rgb(koyu) * k          # akıntı
    y = ss(noise(seed + 5, 2.8, 1, 9), .85, 1.02)[..., None] * .5; c = c * (1 - y) + rgb(renk) * np.array([1.07, 1.05, 1.02]) * (1 + m * .02)[..., None] * y                             # onarım yaması
    c *= (1 - .16 * ss(-s, 1.1, 2.6))[..., None]; H = g * .002 + o * .0016 + m * .0007
    d = np.abs(noise(seed + 7, 2.1, 3, 70)); q = (1 - ss(d, 0, .03)) * ss(noise(seed + 8, 2, 1, 5), .2, 1.1) * catlak; c *= (1 - .42 * q)[..., None]; H = H - q * .003
    if not dokuk: return c, _hn(H, w, h)
    ad, r0, rep = dict(tugla=('church_bricks_03', '#9C6A52', 2), moloz=('rustic_stone_wall', '#A3957C', 2), kerpic=('clay_plaster', '#A58259', 2))[alt]; b, bn = tarama(ad=ad, renk=alt_renk or r0, rep=rep, seed=seed + 11, kontrast=.95)
    f = noise(seed + 13, 2.7, 1, 40) + noise(seed + 14, 1.6, 12, 160) * .13; t = np.quantile(f, 1 - dokuk); u = ss(f, t, t + .035)[..., None]; ken = np.exp(-((f - t) / .055) ** 2)[..., None]
    b = b * (1 - .30 * np.exp(-((f - t - .03) / .07) ** 2))[..., None]; c = c * (1 - u) + b * u; c = c * (1 - .0 * ken) + np.where(f[..., None] < t, 1, 0) * ken * .035
    n1 = _hn(H - ss(f, t - .01, t + .045) * .014, w, h); return c, np.where(u > .5, _kat(_hn(-ss(f, t - .01, t + .045) * .014, w, h), bn), n1)
def yalibaski7(w=2.4, h=2.4, renk='#8B8074', boya=0., dokuk=.25, kontrast=1.15, ciplak='#8B8074', seed=5):
    """1890 yalı baskısı: gerçek tahta taraması; boya=1 ise üstünde yer yer kalkmış boya."""
    ad = 'weathered_plank_siding'; a = _duzle(foto(ad)); tah = _boya(a, ciplak if boya else renk, kontrast, .5); nn = _nor(ad, guc=1.1); g = noise(seed, 2.2, 1, 18); tah = tah * (1 + g * .06)[..., None]
    if not boya: k = ss(noise(seed + 1, 1.8, 2, 80, aniso=(.3, 3)) + g * .4, .6, 2.1)[..., None] * .35; return tah * (1 - k) + rgb('#5B5047') * k, nn
    l = a.mean(2) / a.mean(); p = _boya(np.repeat(np.clip(1 + (l - 1) * .62, .35, 1.4)[..., None], 3, 2), renk, 1., 0) * (1 + g * .035 + mikro('painted_plaster_wall') * .015)[..., None]
    f = noise(seed + 2, 1.7, 2, 120, aniso=(2.6, .5)) - ss(l, .7, 1.05) * .9 + g * .35; t = np.quantile(f, 1 - dokuk); u = (ss(f, t, t + .16))[..., None]; return p * (1 - u) + tah * u, nn
def kereste7(w=1.2, h=1.2, renk='#7C6A56', koyu='#4A3D31', yatay=False, eski=.6, seed=7):
    """Tek parça ağaç: lif, budak, boyuna çatlak (ek yeri yok)."""
    bk = noise(seed, 2., 1, 8, aniso=(3, .6)) * .5; x = np.indices((PX, PX))[1] / PX + bk * .02; g = noise(seed + 1, 1.3, 4, 420, aniso=(.1, 7)); g2 = noise(seed + 2, 1.9, 2, 60, aniso=(.15, 4)); r = noise(seed + 3, 2.2, 1, 10)
    t = np.clip(.38 + g * .13 + g2 * .16 + r * .10, 0, 1); c = rgb(renk) * (1 - t * eski)[..., None] + rgb(koyu) * (t * eski)[..., None]; d = np.abs(noise(seed + 4, 1.7, 3, 90, aniso=(.12, 8))); q = (1 - ss(d, .0, .05)) * ss(noise(seed + 5, 2, 1, 8), .1, 1.); c *= (1 - .55 * q)[..., None]; c *= (1 + mikro('wood_planks', PX, True) * .035)[..., None]
    H = g * .0006 + g2 * .0009 - q * .004
    if yatay: c, H = np.rot90(c).copy(), np.rot90(H).copy()
    return c, _hn(H, w, h)
def plaka7(w=5., h=5., renk='#A09684', derz='#6E6552', seed=9, ot=.25, uzun=(.5, 1.35), sira=(.62, .48, .75, .55, .7, .5, .66, .58)):
    """Aşınmış taş levha döşeme: eşit olmayan sıralar, yuvarlanmış kenar, toprak ve ot dolu derz."""
    c, H = orgu(w, h, siralar=[(s, 'tas') for s in sira], tas=renk, harc=derz, derz=.022, uzun=uzun, jitter=.10, kabar=.016, egri=.016, asinma=1.7, seed=seed, ton=.010, mikro_g=.07); n = noise(seed + 4, 2.3, 1, 26); m = mikro('large_sandstone_blocks') if False else noise(seed + 5, 1.7, 4, 260)
    top = H > np.quantile(H, .5); c *= (1 + n * .06 + m * .04)[..., None]; k = (ss(n + noise(seed + 6, 1.5, 8, 160) * .5, .3, 1.7) * (.32 + .5 * (1 - ss(H, .0, .014))))[..., None]; c = c * (1 - k * .75) + rgb('#8C7B5E') * k * .75      # toz
    d = (1 - ss(H, .001, .010)) * ss(n + noise(seed + 7, 1.4, 10, 220) * .7, .5, 1.6) * ot * 2; d = np.clip(d, 0, .9)[..., None]; c = c * (1 - d) + rgb('#6F7145') * d; cat = np.abs(noise(seed + 8, 2., 3, 60)); q = (1 - ss(cat, 0, .022)) * ss(noise(seed + 9, 2, 1, 7), .5, 1.3); return c * (1 - .4 * q)[..., None], _hn(H + m * .0008 - q * .004, w, h)
def yol7(w=4., h=4., renk='#A48C6B', tas='#9C917C', oran=.18, seed=12):
    """Basılmış toprak yol: tekerlek/ayak izi, gömülü taşlar, çakıl."""
    a = _duzle(foto('dirt')); c = _boya(a, renk, .7, .5); n = noise(seed, 2.4, 1, 20); r = np.random.default_rng(seed); yy, xx = np.indices((PX, PX)); H = n * .010 + noise(seed + 1, 1.7, 5, 200) * .0022; M_ = np.zeros((PX, PX)); V = np.ones((PX, PX)); e = noise(seed + 2, 2, 8, 90) * .10
    for _ in range(int(260 * oran / .18)):
        cx, cy, q, o, b = r.uniform(0, PX), r.uniform(0, PX), r.uniform(5, 30) ** 1.0, r.uniform(0, pi), r.uniform(.6, 1.); R = int(q * 1.6) + 2; ix = np.arange(int(cx) - R, int(cx) + R) % PX; iy = np.arange(int(cy) - R, int(cy) + R) % PX; X, Y = np.meshgrid(np.arange(-R, R), np.arange(-R, R)); d = np.hypot(X * cos(o) + Y * sin(o), (-X * sin(o) + Y * cos(o)) / b) / q + e[np.ix_(iy, ix)]; k = 1 - ss(d, .82, 1.02); s = np.ix_(iy, ix); M_[s] = np.maximum(M_[s], k); V[s] = np.where(k > .5, r.uniform(.8, 1.18), V[s]); H[s] += k * .010 * (1 - .3 * d)
    t = rgb(tas) * (V * (1 + mikro('clay_plaster') * .05))[..., None]; c = c * (1 + n * .05)[..., None]; M_ = (M_ * .82)[..., None]; return c * (1 - M_) + t * M_, _hn(H, w, h)
def dokuma7(w=1., h=1., renk='#CDBF9F', ip=90, kaba=.10, kir=.10, serit=None, seed=14):
    """Kaba dokuma: çözgü-atkı, kir, güneş solması. serit=(renk, adet): çizgili."""
    y, x = np.indices((PX, PX)) / PX; a = np.sin(x * TAU * ip); b = np.sin(y * TAU * ip); k = np.sin(x * pi * ip) * np.sin(y * pi * ip) > 0; H = np.where(k, np.abs(np.sin(x * pi * ip)), np.abs(np.sin(y * pi * ip))); v = noise(seed, 1.2, 20, 400, aniso=(.1, 6)) + noise(seed + 1, 1.2, 20, 400, aniso=(6, .1)); n = noise(seed + 2, 2.3, 1, 24); c = np.ones((PX, PX, 3)) * rgb(renk)
    if serit: f = (x * serit[1]) % 1; c = np.where((np.abs(f - .5) < .22)[..., None], rgb(serit[0]), c)
    c = c * (1 - kaba * 1.4 * (1 - H) + v * kaba * .28 + n * kir * .5)[..., None]; q = (ss(n, .6, 2.) * kir * 2.5)[..., None]; return c * (1 - q) + rgb('#8A7756') * q, _hn(H * .0016 + n * .002, w, h)
def orgu_sepet7(w=.5, h=.5, renk='#A98554', koyu='#5E452A', nx=14, ny=22, seed=16):
    y, x = np.indices((PX, PX)) / PX; i = np.floor(x * nx).astype(int); j = np.floor(y * ny).astype(int); f = x * nx - i; g = y * ny - j; ust = (i + j) % 2 == 0; H = np.where(ust, np.sin(pi * g) * (.55 + .45 * np.sin(pi * f)), .35 * np.sin(pi * f)); r = np.random.default_rng(seed); v = r.normal(0, .10, (ny, 1))[j, 0] + noise(seed, 1.3, 6, 300, aniso=(6, .3)) * .06; t = np.clip(H, 0, 1)[..., None]; return (rgb(koyu) * (1 - t) + rgb(renk) * t) * (1 + v)[..., None], _hn(H * .006, w, h)
tanim('v7-siva', siva7, (4, 4), rough=.93); tanim('v7-tugla', tarama, (2, 2), renk='#A0694F'); tanim('v7-moloz', tarama, (2.4, 2.4), ad='rustic_stone_wall', renk='#A89A80', guc=1.1, doygun=.55)
tanim('v7-moloz-ince', tarama, (2, 2), ad='stacked_stone_wall', renk='#9C8E77', doygun=.25, guc=1.1); tanim('v7-kesme', tarama, (4, 4), ad='medieval_blocks_05', renk='#B4A78E', doygun=.4)
tanim('v7-yalibaski', yalibaski7, (2.4, 2.4), rough=.86); tanim('v7-dik', tarama, (1.8, 1.8), ad='weathered_planks', renk='#7A6A58', doygun=.7, rough=.85)
tanim('v7-kereste-y', kereste7, (1.2, 1.2), yatay=True, rough=.85); tanim('v7-kereste-d', kereste7, (1.2, 1.2), rough=.85)
tanim('v7-arnavut', tarama, (1.8, 1.8), ad='cobblestone_floor_01', renk='#98907F', doygun=.5, yosun=.35, guc=1.1); tanim('v7-plaka', plaka7, (5, 5)); tanim('v7-toprak-yol', yol7, (4, 4))
tanim('v7-kiremit', tarama, (4.4, 4.4), ad='clay_roof_tiles_02', renk='#A2644A', doygun=.45, kontrast=.95, yosun=.28, guc=1.15)
tanim('v7-tente', dokuma7, (1., 1.), rough=.95); tanim('v7-cuval', dokuma7, (.6, .6), renk='#A08A62', ip=46, kaba=.2, rough=.97); tanim('v7-hasir-orgu', orgu_sepet7, (.5, .5), rough=.9)

# ================================================================ parçalar
def yamult(m, gen=.02, olcek=.22, z0=.05, yan=None, on=1., tohum=0.):
    """Bütün modeli çok hafif çarpıtır: elde yapılmış duvar, bel vermiş mahya. En sonda bir kez çağır.
    gen: en büyük yatay sapma (m); düşeyde yarısı. z0 altındaki köşeler oynamaz. yan: |x| bu değere yakınsa x oynamaz (bitişik nizam)."""
    if m.lod == 2: return
    o = Vector((tohum * 7.3, tohum * 3.1, tohum * 5.7))
    for F in m.parts.values():
        for q, (Q, mat, uv, ton) in enumerate(F):
            R = []
            for p in Q:
                k = min(1., max(0., (p.z - z0) / 1.2)); a = p * olcek + o; dx, dy, dz = [mn.noise(a + Vector((s, s * 1.7, -s))) * 1.6 for s in (0, 31.4, 77.7)]
                if yan and abs(abs(p.x) - yan) < .12: dx = 0
                R.append(Vector((p.x + dx * gen * k, p.y + dy * gen * k * on, p.z + dz * gen * .5 * k)))
            F[q] = (R, mat, uv, ton)
def dokukler(m, p, q, z0, z1, mat, n=3, boy=(.35, 1.), r=None, dip=.6, bosluk=(), cik=.012, kenar=None):
    """p→q duvarında (dışarıdan soldan sağa) sıva dökükleri: tırtıklı kenarlı örgü yüzleri. dip: duvar dibinde olma payı. bosluk: kaçınılacak (u0, u1, z0, z1) kutuları (kapı, pencere).
    Yalnız yakın düzey; yüz başına ~10 üçgen. kenar: çevresine 2 cm'lik kırık sıva kenarı malzemesi."""
    if m.lod: return
    r = r or m.rng; L = hypot(q[0] - p[0], q[1] - p[1])
    with m.at(p[0], p[1], 0, math.degrees(atan2(q[1] - p[1], q[0] - p[0]))):
        for _ in range(n):
            for _d in range(12):
                w = r.uniform(*boy); h = w * r.uniform(.45, .95); d = r.random() < dip; u = r.uniform(w * .55, max(w * .56, L - w * .55)); z = z0 + (h * .32 if d else r.uniform(h * .6, max(h * .61, z1 - z0 - h * .6)))
                if not any(u - w * .56 < b and u + w * .56 > a and z - h * .56 < d1 and z + h * .56 > c for a, b, c, d1 in bosluk): break
            else: continue
            k = 12; P = []
            for i in range(k): a = TAU * i / k; e = r.uniform(.62, 1.); P.append((max(.02, min(L - .02, u + w / 2 * e * cos(a))), max(z0 + .01, min(z1 - .02, z + h / 2 * e * sin(a)))))
            C = (u, z)
            if kenar:
                R = [(C[0] + (a - C[0]) * 1.07, max(z0 + .005, C[1] + (b - C[1]) * 1.09)) for a, b in P]; m.poly([(a, -cik * .5, b) for a, b in R], kenar)
            m.poly([(a, -cik, b) for a, b in P], mat)
def kiris(m, a, b, w, h=None, mat='kereste', uc=True, donuk=0., alt=True):
    """a→b eksenli ahşap; w en, h boy. Lif boyunadır: UV u = boy ekseni (v7-kereste-y ile; düşey dikmede v7-kereste-d gerekmez)."""
    h = h or w; A, B = Vector(a), Vector(b); t = (B - A); L = t.length
    if L < 1e-4: return
    t /= L; s = Vector((0, 0, 1)).cross(t)
    if s.length < 1e-3: s = Vector((1, 0, 0))
    s.normalize(); u = t.cross(s)
    if donuk: c, q = cos(radians(donuk)), sin(radians(donuk)); s, u = s * c + u * q, u * c - s * q
    K = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]; o = m.rng.uniform(0, 1); d = 0.
    for i in range(4):
        p, q = K[i], K[(i + 1) % 4]; e = hypot(q[0] - p[0], q[1] - p[1])
        if i or alt: m.poly([A + s * p[0] + u * p[1], A + s * q[0] + u * q[1], B + s * q[0] + u * q[1], B + s * p[0] + u * p[1]], mat, [(o, d), (o, d + e), (o + L, d + e), (o + L, d)])
        d += e
    if uc and m.lod == 0:
        for C, f in ((A, -1), (B, 1)): P = [C + s * x + u * y for x, y in K]; m.poly(P if f > 0 else P[::-1], mat, [(x + .3, y + .3) for x, y in (K if f > 0 else K[::-1])])
def mertekler(m, x0, x1, y, z, boy, egim, ara=.45, w=.09, h=.12, mat='kereste', ic=.25):
    """Saçak altı mertek uçları: ön yüz y'den -Y'ye `boy` kadar çıkar; egim = düşüş/yatay."""
    if m.lod: return
    n = max(2, round((x1 - x0) / ara)); 
    for i in range(n): x = x0 + (x1 - x0) * (i + .5) / n + m.rng.uniform(-.03, .03); kiris(m, (x, y + ic, z + egim * ic), (x, y - boy * m.rng.uniform(.93, 1.03), z - egim * boy), w, h, mat)
def kanat(m, x, y, z, w, h, aci, mat, kal=.04, demir=None, kusak=None):
    """Menteşesi (x, y) olan tek kanat; aci: 0 = kapalı (+X'e uzanır), 90+ = -Y'ye açık. Arka ve ön yüz, kalınlık, kuşak."""
    with m.at(x, y, z, -aci):
        uv = [(0, 0), (w, 0), (w, h), (0, h)]; m.poly([(0, -kal, 0), (w, -kal, 0), (w, -kal, h), (0, -kal, h)], mat, uv); m.poly([(w, 0, 0), (0, 0, 0), (0, 0, h), (w, 0, h)], mat, [(w, 0), (0, 0), (0, h), (w, h)])
        if m.lod == 0:
            m.poly([(w, -kal, 0), (w, 0, 0), (w, 0, h), (w, -kal, h)], mat); m.poly([(0, 0, 0), (0, -kal, 0), (0, -kal, h), (0, 0, h)], mat); m.poly([(0, -kal, h), (w, -kal, h), (w, 0, h), (0, 0, h)], mat); m.poly([(0, 0, 0), (w, 0, 0), (w, -kal, 0), (0, -kal, 0)], mat)
            if kusak:
                for q in (.16, .80): m.box(.02, 0, h * q, w - .02, .03, h * q + .1, kusak, alt=True)
            if demir:
                for q in (.14, .84): m.box(-.01, -kal - .008, h * q, w * .72, -kal, h * q + .035, demir, alt=True)
def kepenk_cift(m, u, y, z, w, h, mat, aci=(150, 165), **k):
    """Pencere kepengi çifti: u merkez; açık kanatlar duvara yaslanır (180 = tam açık, 0 = kapalı)."""
    a, b = aci; kanat(m, u - w / 2, y, z, w / 2, h, a, mat, **k)
    with m.at(u + w / 2, y, z, 0, ayna=True): kanat(m, 0, 0, 0, w / 2, h, b, mat, **k)
def tente(m, x0, x1, y, z, cik, dus, mat='tente', sarkma=.10, sacak=.16, direk=None, dalga=5, yirtik=0.):
    """Sarkan bez tente: duvarda (y, z), önde y-cik, z-dus; iki yüzlü. direk: ('kereste', zemin z) verilirse ön köşelerde sırık."""
    n = {0: 8, 1: 4, 2: 1}[m.lod]; k = {0: 4, 1: 2, 2: 1}[m.lod]; r = m.rng; f = r.uniform(0, 9)
    def P(i, j):
        s, t = i / n, j / k; q = sin(pi * t) * sarkma + sin(pi * s * dalga + f) * .025 * t + sin(pi * s) * sarkma * .55 * t; return (x0 + (x1 - x0) * s, y - cik * t, z - dus * t - q)
    w = x1 - x0; uv = lambda i, j: (w * i / n, hypot(cik, dus) * j / k)
    for i in range(n):
        for j in range(k):
            a, b, c, d = (i, j + 1), (i + 1, j + 1), (i + 1, j), (i, j); Q = [P(*q) for q in (a, b, c, d)]; U = [uv(*q) for q in (a, b, c, d)]; m.poly(Q, mat, U); m.poly(Q[::-1], mat, U[::-1], ton=.62)
        if m.lod < 2 and sacak:
            a, b = P(i, k), P(i + 1, k); h0, h1 = [sacak * (1 + .25 * sin(q * 2.1 + f)) for q in (i, i + 1)]; Q = [(a[0], a[1] - .01, a[2] - h0), (b[0], b[1] - .01, b[2] - h1), (b[0], b[1], b[2]), (a[0], a[1], a[2])]; U = [(w * i / n, 0), (w * (i + 1) / n, 0), (w * (i + 1) / n, sacak), (w * i / n, sacak)]; m.poly(Q, mat, U); m.poly(Q[::-1], mat, U[::-1], ton=.62)
    if direk and m.lod < 2:
        for i in (0, n): a = P(i, k); kiris(m, (a[0], a[1], a[2] + .02), (a[0] + r.uniform(-.05, .05), a[1] + r.uniform(-.04, .04), direk[1]), .055, .055, direk[0])
def _halka(m, x, y, z, prof, n, mat, ust=None, alt=False, ez=0., tohum=0): 
    """Hafif bozuk döner cisim (elde yapılmış). prof: [(r, z)...]. UV metre."""
    r = random.Random(tohum); n = {0: n, 1: max(5, n * 2 // 3), 2: 4}[m.lod]; E = [1 + r.uniform(-ez, ez) for _ in range(n)]; R0 = max(a for a, _ in prof); H = [[(x + a * E[i] * cos(TAU * i / n), y + a * E[i] * sin(TAU * i / n), z + b) for i in range(n)] for a, b in prof]; v = 0.
    for (a, b), (c, d), A, B in zip(prof, prof[1:], H, H[1:]):
        l = hypot(c - a, d - b)
        for i in range(n):
            j = (i + 1) % n; u0, u1 = TAU * R0 * i / n, TAU * R0 * (i + 1) / n
            if c < 1e-4: m.poly([A[i], A[j], B[i]], mat, [(u0, v), (u1, v), (u0, v + l)])
            elif a < 1e-4: m.poly([A[i], B[j], B[i]], mat, [(u0, v), (u1, v + l), (u0, v + l)])
            else: m.poly([A[i], A[j], B[j], B[i]], mat, [(u0, v), (u1, v), (u1, v + l), (u0, v + l)])
        v += l
    if ust: m.poly(H[-1], ust)
def sepet(m, x, y, z, r=.24, h=.3, mat='sepet', dolu=None, kulp=False):
    """Örme sepet; dolu: içindeki malın malzemesi (tepeleme) ya da ('mal', renkler) için kure_yigin kullan."""
    if m.lod == 2: return
    _halka(m, x, y, z, [(r * .74, 0), (r * .93, h * .55), (r, h * .93), (r * 1.05, h), (r * .95, h)] if m.lod == 0 else [(r * .74, 0), (r, h)], 12, mat, ez=.03, tohum=int(x * 97 + y * 31)); 
    if m.lod == 0: _halka(m, x, y, z + h, [(r * .95, 0), (r * .80, -h * .35)], 12, mat)
    if dolu: _halka(m, x, y, z + h * .68, [(r * .9, 0), (r * .62, h * .3), (.0, h * .46)], 9, dolu, ez=.06, tohum=5)
    else: m.poly([(x + r * .85 * cos(TAU * i / 8), y + r * .85 * sin(TAU * i / 8), z + h * .66) for i in range(8)], mat, ton=.35)
    if kulp and m.lod == 0:
        P = [(x + r * cos(pi * i / 6), y, z + h + r * .95 * sin(pi * i / 6)) for i in range(7)]; m.boru(P, .014, mat, 4)
def cuval(m, x, y, z, r=.26, h=.55, mat='cuval', dolu=None, tohum=1, yatik=False):
    """Dolu çuval. dolu: ağzı açık, içi görünen mal malzemesi; yoksa ağzı büzülü. yatik: yere devrik."""
    if m.lod == 2: return
    R = random.Random(tohum); s = R.uniform(.92, 1.08)
    if yatik:
        with m.at(x, y, z, R.uniform(0, 180)):
            n = 8 if m.lod == 0 else 6; P = [(-h / 2, .3), (-h * .42, .8), (-h * .1, 1.), (h * .25, .97), (h * .44, .72), (h / 2, .22)]; H = [[(a, r * k * cos(TAU * i / n), max(.0, r * .62 + r * .62 * k * sin(TAU * i / n))) for i in range(n)] for a, k in P]
            for A, B in zip(H, H[1:]):
                for i in range(n): j = (i + 1) % n; m.poly([A[j], A[i], B[i], B[j]], mat)
            m.poly(H[0][::-1] if False else H[0], mat); m.poly(H[-1][::-1], mat)
        return
    if dolu: _halka(m, x, y, z, [(r * .86, 0), (r * 1.04, h * .22), (r * s, h * .6), (r * .92, h * .86), (r * 1.02, h * .93), (r * .98, h)], 10, mat, ez=.05, tohum=tohum); _halka(m, x, y, z + h * .9, [(r * .94, 0), (r * .6, h * .12), (0, h * .2)], 8, dolu, ez=.04, tohum=tohum + 1)
    else: _halka(m, x, y, z, [(r * .86, 0), (r * 1.04, h * .25), (r * s, h * .62), (r * .72, h * .88), (r * .2, h * .97), (r * .3, h * 1.09), (0, h * 1.08)], 10, mat, ez=.06, tohum=tohum)
def kasa(m, x, y, z, w=.6, d=.4, h=.32, rot=0., mat='kereste', dolu=None, dilim=3):
    """Çıtalı sandık (aralıklı tahtalar, köşe dikmeleri). dolu: üst dolgu malzemesi."""
    if m.lod == 2: return
    with m.at(x, y, z, rot):
        if m.lod: m.kutu(0, 0, 0, w, d, h, mat, ust=not dolu)
        else:
            b = h / dilim; t = .018
            for q in range(dilim):
                a, c = b * q + b * .06, b * (q + 1) - b * .10
                for p, e in (((-w / 2, -d / 2), (w / 2, -d / 2)), ((w / 2, -d / 2), (w / 2, d / 2)), ((w / 2, d / 2), (-w / 2, d / 2)), ((-w / 2, d / 2), (-w / 2, -d / 2))):
                    L = hypot(e[0] - p[0], e[1] - p[1]); m.poly([(*p, a), (*e, a), (*e, c), (*p, c)], mat, [(0, a), (L, a), (L, c), (0, c)], ton=m.rng.uniform(.88, 1.06))
            for sx in (-1, 1):
                for sy in (-1, 1): m.kutu(sx * (w / 2 - .02), sy * (d / 2 - .02), 0, .045, .045, h + .01, mat)
            m.box(-w / 2 + .012, -d / 2 + .012, .0, w / 2 - .012, d / 2 - .012, h * .55, mat, yan=True, ust=not dolu)
        if dolu: m.poly([(-w / 2 + .02, -d / 2 + .02, h * .86), (w / 2 - .02, -d / 2 + .02, h * .86), (w / 2 - .02, d / 2 - .02, h * .9), (-w / 2 + .02, d / 2 - .02, h * .9)], dolu)
def kure_yigin(m, x0, y0, x1, y1, z, r, mats, kat=1, tohum=3):
    """Meyve/sebze/soğan yığını: iri çokyüzlü taneler (yakında ~10 üçgen/tane)."""
    if m.lod: return
    R = random.Random(tohum); nx, ny = max(1, int((x1 - x0) / (2 * r))), max(1, int((y1 - y0) / (2 * r)))
    for k in range(kat):
        for i in range(nx - k):
            for j in range(ny - k):
                x = x0 + r + (x1 - x0 - 2 * r) * ((i + k * .5) / max(1, nx - 1)) + R.uniform(-.2, .2) * r; y = y0 + r + (y1 - y0 - 2 * r) * ((j + k * .5) / max(1, ny - 1)) + R.uniform(-.2, .2) * r; c = z + r * (.7 + 1.35 * k); t = mats[R.randrange(len(mats))] if isinstance(mats, (list, tuple)) else mats; a0 = R.uniform(0, 1); H = [(x + r * cos(TAU * (q + a0) / 5), y + r * sin(TAU * (q + a0) / 5), c) for q in range(5)]; T = (x, y, c + r * .92)
                for q in range(5): m.poly([H[q], H[(q + 1) % 5], T], t, ton=R.uniform(.85, 1.1))
                for q in range(5): a, b = H[q], H[(q + 1) % 5]; m.poly([(a[0], a[1], c - r * .7), (b[0], b[1], c - r * .7), b, a], t, ton=.8)
def testi(m, x, y, z, h=.5, mat='comlek', tip='amfora', tohum=1, n=10):
    """Pişmiş toprak kap. tip: amfora (sivri dipli, dik durur), hydria, kup, comlek."""
    if m.lod == 2: return
    P = dict(amfora=[(.05, 0), (.10, .08), (.19, .38), (.22, .56), (.19, .70), (.09, .80), (.065, .92), (.085, .95), (.085, 1.)], hydria=[(.13, 0), (.24, .25), (.29, .5), (.24, .68), (.10, .80), (.09, .92), (.13, 1.)], kup=[(.20, 0), (.34, .25), (.40, .55), (.34, .82), (.24, .94), (.28, 1.)], comlek=[(.26, 0), (.42, .3), (.46, .55), (.36, .85), (.42, 1.)])[tip]
    if m.lod: P = [P[0], P[len(P) // 2], P[-1]]
    _halka(m, x, y, z, [(a * h, b * h) for a, b in P], n, mat, ez=.015, tohum=tohum); r = P[-1][0] * h; m.poly([(x + r * .9 * cos(TAU * i / n), y + r * .9 * sin(TAU * i / n), z + h * .985) for i in range(n)], mat, ton=.25)
    if m.lod == 0 and tip in ('amfora', 'hydria'):
        for s in (-1, 1): m.boru([(x + s * .07 * h, y, z + .9 * h), (x + s * .17 * h, y, z + .88 * h), (x + s * .18 * h, y, z + .69 * h)], .018 * h * 1.6, mat, 4)
def odun(m, x, y, z, w=1.1, h=.6, boy=.45, mat='kereste', kesit='odun-uc', tohum=2):
    """Duvar dibine istiflenmiş odun: yuvarlak kesitler öne (-Y) bakar."""
    if m.lod: 
        if m.lod == 1: m.box(x - w / 2, y - boy, z, x + w / 2, y, z + h * .8, mat)
        return
    R = random.Random(tohum); q = .065; k = int(h / (q * 1.75))
    for j in range(k):
        n = int(w / (2 * q)) - j
        for i in range(n):
            r = q * R.uniform(.75, 1.05); cx = x - w / 2 + q + (i + j * .5) * 2 * q; cz = z + q + j * q * 1.74; yo = y - boy * R.uniform(.88, 1.05); a0 = R.random(); F = [(cx + r * cos(TAU * (e + a0) / 6), yo, cz + r * sin(TAU * (e + a0) / 6)) for e in range(6)]; m.poly(F, kesit, ton=R.uniform(.85, 1.1))
            if i in (0, n - 1) or j == k - 1 or R.random() < .3:
                for e in range(6): a, b = F[e], F[(e + 1) % 6]; m.poly([b, a, (a[0], y, a[2]), (b[0], y, b[2])], mat, [(e * .07 + .07, 0), (e * .07, 0), (e * .07, boy), (e * .07 + .07, boy)])
