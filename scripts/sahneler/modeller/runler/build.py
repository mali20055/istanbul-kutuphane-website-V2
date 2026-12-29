"""Ayasofya güney galerisindeki run yazısı: '#runler/*'. Parçalar '#ayasofya-ic' ile aynı sıfırı paylaşır (x: 0, y: 0, z: 0, r: 0; kit Y = −sahne z).
  'yazi'    orta açıklığın korkuluk başlığı (üst yüzü 13,52 m; gerçekte korkuluk 1,20 m yüksek, 29 cm geniş): yazılı mermer, eski çizikler, taş tozu. Tarifin esya listesine konur: ışık haritasında bu küçük levhaların payı birkaç nokta kalıyor, ortam ışığı düzgün
  'balta', 'kalkan'  korkuluğa dayalı savaş baltası ve kalkan (esya; yeri gömülü)
  'bicak'   kısa bıçak: uç (0, 0, 0), sap yukarı (ozel/runler.ts elle birlikte oynatır)
Yazı: E. Svärdström, Runorna i Hagia Sofia, Fornvännen 65 (1970) 247-249: iç kenar boyunca, kısa dallı runlarla ᛆᛚᚠᛐᛆᚿ (alftan = Halfdan). Son harf (ᚿ) dokuda yoktur, sahnede kazınır.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode = True; B = Path(__file__).resolve().parent; sys.path.insert(0, str(B)); sys.path.insert(0, str(B.parent / 'ayasofya-ic'))
from coklu import uret
from ist3d.model import *
import numpy as np
from ist3d import dokular as D
from ist3d.dokular import rgb, N, tanim
import dokular_ic
XO, XI, UST, YU = 15.952, 16.248, 13.52, 1.262          # nef kenarı, galeri kenarı, üst yüz, yarı boy
PX = .00036; W, H = int(2 * YU / PX), int((XI - XO) / PX)
# ---- yazı: u = kit Y (okuyana göre sağa), v = galeri kenarından nefe (yukarı); metre. ozel/runler.ts aynı sayıları kullanır.
U0, V0, HB, AR = -.415, .040, .058, .0405               # ilk gövdenin yeri, alt çizgi, harf boyu, harf aralığı
def harf(k, ad):
    x = U0 + AR * k; e = ((k * 37) % 7 - 3) * .0007; g = [((x + e, V0 - .002 * (k % 2)), (x - e * .6, V0 + HB + .002 * ((k * 3) % 3 - 1)))]; h = HB
    s = {'a': [((x - .0125, V0 + h * .30), (x, V0 + h * .56))], 'l': [((x, V0 + h * .99), (x + .015, V0 + h * .66))], 't': [((x, V0 + h * .99), (x - .0145, V0 + h * .68))],
         'f': [((x, V0 + h * .34), (x + .0155, V0 + h * .78)), ((x, V0 + h * .60), (x + .0135, V0 + h * 1.0))], 'n': [((x, V0 + h * .58), (x + .0135, V0 + h * .32))]}[ad]; return g + s
RUN = [c for k, a in enumerate('alfta') for c in harf(k, a)]
def eski():
    """Daha önce kazınmış, aşınmış çizikler: haçlar, Yunanca yakarış kısaltmaları (ΚΕ ΒΘ), gelişigüzel izler."""
    r = np.random.default_rng(5); L = []; ek = lambda x, y, s, P, a=0.: [L.append(tuple((x + s * (p[0] * cos(a) - p[1] * sin(a)), y + s * (p[0] * sin(a) + p[1] * cos(a))) for p in c)) for c in P]
    K = [((0, 0), (0, 1)), ((0, .5), (.5, 1)), ((0, .5), (.55, 0))]; E_ = [((0, 0), (0, 1)), ((0, 1), (.45, 1)), ((0, .5), (.35, .5)), ((0, 0), (.45, 0))]; O = [((.5 + .4 * cos(TAU * i / 9), .5 + .5 * sin(TAU * i / 9)), (.5 + .4 * cos(TAU * (i + 1) / 9), .5 + .5 * sin(TAU * (i + 1) / 9))) for i in range(9)]
    TH = O + [((.1, .5), (.9, .5))]; BT = [((0, 0), (0, 1)), ((0, 1), (.4, .8)), ((.4, .8), (0, .55)), ((0, .55), (.48, .3)), ((.48, .3), (0, 0))]; HC = [((0, -.7), (0, .7)), ((-.45, .2), (.45, .2)), ((-.1, .7), (.1, .7)), ((-.1, -.7), (.1, -.7)), ((-.45, .1), (-.45, .3)), ((.45, .1), (.45, .3))]
    for x, y, s, a in ((-.95, .07, .05, .05), (.42, .09, .045, -.08), (.86, .17, .036, .1)): ek(x, y, s, K, a); ek(x + s * .85, y, s, E_, a); ek(x + s * 1.75, y, s, BT, a); ek(x + s * 2.6, y, s, TH, a)
    for x, y, s, a in ((-.58, .17, .045, .1), (.16, .20, .05, -.1), (-1.1, .2, .035, 0), (1.05, .1, .05, .06), (-.10, .235, .022, .2)): ek(x, y, s, HC, a)
    for _ in range(46): x, y, a, s = r.uniform(-YU, YU), r.uniform(.02, .28), r.uniform(-1.2, 1.2) + (1.57 if r.random() < .4 else 0), r.uniform(.015, .09); L.append(((x, y), (x + s * cos(a), min(.292, max(.004, y + s * sin(a))))))
    return L
def _gurultu(sx, sy, seed):
    from scipy.ndimage import zoom
    a = np.random.default_rng(seed).normal(size=(max(3, int(H * PX / sy)) + 3, int(W * PX / sx) + 3)); z = zoom(a, ((H + 8) / a.shape[0], (W + 8) / a.shape[1]), order=3)[:H, :W]; return z / z.std()
_R = {}
def resim():
    if _R: return _R['c'], _R['h']
    v = (np.arange(H) + .5) * PX; u = (np.arange(W) + .5) * PX - YU; h = np.zeros((H, W)); toz = np.zeros((H, W)); kir = np.zeros((H, W))
    def oyuk(P, en, der, taze):
        (x0, y0), (x1, y1) = P; pay = en * 5; i0, i1 = int((min(x0, x1) - pay + YU) / PX), int((max(x0, x1) + pay + YU) / PX) + 1; j0, j1 = int((min(y0, y1) - pay) / PX), int((max(y0, y1) + pay) / PX) + 1; i0, j0 = max(0, i0), max(0, j0); i1, j1 = min(W, i1), min(H, j1)
        if i1 <= i0 or j1 <= j0: return
        U, V = np.meshgrid(u[i0:i1], v[j0:j1]); dx, dy = x1 - x0, y1 - y0; q = np.clip(((U - x0) * dx + (V - y0) * dy) / (dx * dx + dy * dy), 0, 1); d = np.hypot(U - x0 - q * dx, V - y0 - q * dy) * (1 + .09 * _k[j0:j1, i0:i1])
        w = en * (.62 + .38 * np.sin(np.pi * np.clip(q * .86 + .12, 0, 1))); h[j0:j1, i0:i1] = np.minimum(h[j0:j1, i0:i1], -der * np.clip(1 - d / w, 0, 1))
        if taze: toz[j0:j1, i0:i1] = np.maximum(toz[j0:j1, i0:i1], np.clip(1 - (d - w) / (en * 3.2), 0, 1) ** 2)
        else: kir[j0:j1, i0:i1] = np.maximum(kir[j0:j1, i0:i1], np.clip(1.15 - d / w, 0, 1))
    _k = _gurultu(.007, .007, 8)
    for c in eski(): oyuk(c, .0011, .00028, False)
    for c in RUN: oyuk(c, .0030, .0032, True)
    # mermer: ılık fildişi, uzun kül rengi damarlar, el değmekten parlamış ve sararmış kenar
    g1, g2, g3, g4 = _gurultu(.5, .07, 1), _gurultu(.12, .03, 2), _gurultu(.012, .012, 3), _gurultu(.0016, .0016, 4); V = (v[:, None] / (XI - XO)); d = np.abs(np.sin(1.5 * g1 + .30 * g2 + .05 * g3 + 5 * V)); dam = np.clip(1 - d * 1.9, 0, 1) ** 1.6
    c = np.ones((H, W, 3)) * rgb('#E4E0D6'); c = c * (1 - .55 * dam[..., None]) + rgb('#737C80') * .55 * dam[..., None]; c = c * (1 + .045 * g2 + .03 * g3 + .028 * g4)[..., None]
    s = np.clip(.5 + .5 * g1 - .3 * g2, 0, 1)[..., None] * .10; c = c * (1 - s) + rgb('#B8A27C') * s; h = h - .00006 * np.clip(g3, 0, 3) - .0005 * np.clip((_gurultu(.016, .012, 6) - 2.5) * .8, 0, 1) ** 2
    k = (kir * .5)[..., None]; c = c * (1 - k) + rgb('#5E5442') * k; t = np.clip(toz * (.55 + .45 * np.clip(g4 * .6 + g3 * .5 + .4, 0, 1)), 0, 1)[..., None] * .62; c = c * (1 - t) + rgb('#F1ECE0') * t
    pul = (np.clip(toz, 0, 1) > .02) & (_gurultu(.0014, .0014, 9) > 2.0); c[pul] = rgb('#FBF8F0')
    # gün ışığı yalayarak gelir (ışık haritası oyuğu göremez): oyuğun iki yüzü dokuda gölgelenir. Işık okuyana göre sol alttan.
    gy, gx = np.gradient(h, PX); n = np.sqrt(1 + gx * gx + gy * gy); L = np.array([-.84, -.46, .30]); sh = (-gx * L[0] - gy * L[1] + L[2]) / n / L[2]; sh = np.clip(sh, .16, 1.75); c = np.clip(c * np.minimum(sh, 1.3)[..., None], 0, .96)
    c = np.clip(c * np.array([.97, 1.0, 1.07]), 0, .97); _R['c'], _R['h'] = c, h; return c, h
def parca(w, h, u0=0., boy=1.):
    """Uzun mermerin [u0, u0 + boy] dilimi; doku karesine sığdırılır (satır 0 üstte = nef kenarı)."""
    from scipy.ndimage import map_coordinates
    c, y = resim(); X, Y = np.meshgrid((u0 + YU + (np.arange(N) + .5) / N * boy) / PX - .5, (1 - (np.arange(N) + .5) / N) * H - .5); k = [Y, X]
    return np.stack([map_coordinates(c[..., i], k, order=1, mode='nearest') for i in range(3)], -1), map_coordinates(y, k, order=1, mode='nearest')
DL = [('rn-a', -YU, -.52), ('rn-b', -.52, -.06), ('rn-c', -.06, .52), ('rn-d', .52, YU)]
for a, x0, x1 in DL: tanim(a, parca, (x1 - x0, XI - XO), rough=.42, nguc=1.3, u0=x0, boy=x1 - x0)
MAT = {**{a: (a, {}) for a, _, _ in DL}, 'mermer': ('mermer-beyaz', dict(renk='#CFC6B4', rough=.45)), 'doseme': ('ai-doseme', {}), 'sap': ('ahsap-dis', dict(renk='#8A6A42')), 'demir': ('demir', dict(renk='#7C8084', leke='#4E4A44', guc=.35)), 'deri': ('bez', dict(renk='#5B3A22')), 'kirmizi': ('ahsap-boyali', dict(renk='#8E2F24')), 'ak': ('ahsap-boyali', dict(renk='#D8CBAE')), 'arka': ('ahsap-duz', {})}
def b(kur):
    def k(m): m.over = MAT; kur(m)
    return k
def yazi(m):
    E = XI - XO
    for a, y0, y1 in DL: m.poly([(XI, y0, UST), (XI, y1, UST), (XO, y1, UST), (XO, y0, UST)], a, [(0, 0), (y1 - y0, 0), (y1 - y0, E), (0, E)])
    p = .006; z0 = UST - .055
    for x, s in ((XI, 1), (XO, -1)):                                        # yan yüzler: hafif pahlı
        a, c = (-YU, YU) if s > 0 else (YU, -YU); m.poly([(x, a, z0), (x, c, z0), (x, c, UST), (x, a, UST)], 'mermer'); m.poly([(x, a, z0), (x - s * .05, a, z0 - .02), (x - s * .05, c, z0 - .02), (x, c, z0)], 'mermer')
    for y, s in ((YU, 1), (-YU, -1)): a, c = (XI, XO) if s > 0 else (XO, XI); m.poly([(a, y, z0), (c, y, z0), (c, y, UST), (a, y, UST)], 'mermer')
    # korkuluğun galeriye bakan yüzünde alt silme ve döşeme payı (yan duvar ile galeri döşemesi arasındaki boşluk)
    for i in range(7):
        c = -11 + 22 / 7 * (i + .5); m.box(16.19, c - 1.09, 12.29, 16.265, c + 1.09, 12.43, 'mermer')
    m.poly([(15.56, -11.0, 12.3015), (16.34, -11.0, 12.3015), (16.34, 11.0, 12.3015), (15.56, 11.0, 12.3015)], 'mermer')
    r = np.random.default_rng(3)
    for _ in range(26):                                                    # taş kırıntısı
        u, v, s = r.uniform(U0 - .02, U0 + AR * 6.4), r.uniform(.006, V0 + HB * 1.3), r.uniform(.0010, .0026); x = XI - v; m.poly([(x - s, u, UST + .0004), (x, u - s, UST + .0004), (x + s, u, UST + .0004), (x, u, UST + s * 1.3)][:3] , 'ak'); m.poly([(x, u - s, UST), (x + s, u + s * .4, UST), (x, u, UST + s * 1.4)], 'ak'); m.poly([(x + s, u + s * .4, UST), (x - s, u + s * .3, UST), (x, u, UST + s * 1.4)], 'ak')
def _cerceve(P0, P1, yon=(0, 1, 0)):
    a = (Vector(P1) - Vector(P0)); L = a.length; a.normalize(); b_ = Vector(yon); b_ = (b_ - a * b_.dot(a)).normalized(); n = b_.cross(a); O = Vector(P0); return (lambda s, u, d=0.: tuple(O + a * s + b_ * u + n * d)), L
def levha(m, f, ic, dis, t0, t1, mat):
    """Ağza doğru incelen demir: ic/dis aynı sayıda (s, u) noktası; t0 iç, t1 dış yarı kalınlık."""
    for (a, c), (A, C) in zip(zip(ic, ic[1:]), zip(dis, dis[1:])):
        for s in (1, -1): q = [f(*a, s * t0), f(*A, s * t1), f(*C, s * t1), f(*c, s * t0)]; m.poly(q if s < 0 else q[::-1], mat)
    for (a, A), s in (((ic[0], dis[0]), 1), ((ic[-1], dis[-1]), -1)): q = [f(*a, t0), f(*A, t1), f(*A, -t1), f(*a, -t0)]; m.poly(q if s > 0 else q[::-1], mat)
def balta(m):
    f, L = _cerceve((16.665, -1.03, 12.3), (16.232, -1.06, 13.66)); m.boru([f(0, 0), f(L * .5, .004), f(L - .012, 0)], .0165, 'sap', n=8, uc=True); k = L - .105
    m.boru([f(k - .045, 0), f(k + .045, 0)], .025, 'demir', n=8, uc=True); n = 9; ic = [(k + .040 - .080 * i / n, .018) for i in range(n + 1)]; dis = [(k + .125 - .255 * i / n, .165 + .030 * sin(pi * i / n) - .012 * i / n) for i in range(n + 1)]; ort = [((a[0] * .55 + c[0] * .45) + (a[0] - k) * -.25, a[1] * .5 + c[1] * .5) for a, c in zip(ic, dis)]
    levha(m, f, ic, ort, .011, .0055, 'demir'); levha(m, f, ort, dis, .0055, .0008, 'demir')
    for q in (.42, .455, .49): m.boru([f(L * q, 0), f(L * q + .018, 0)], .0185, 'deri', n=8)
def kalkan(m):
    R = .36; f, L = _cerceve((16.56, -.79, 12.305), (16.335, -.79, 13.0)); K = R; n = 32; g = lambda r, a, d: f(K + r * cos(a), r * sin(a), d); d0 = lambda r: -(.010 + .035 * (1 - (r / R) ** 2))
    for i in range(n):
        a, c = TAU * i / n, TAU * (i + 1) / n; mt = 'kirmizi' if (i // 4) % 2 else 'ak'
        for r0, r1 in ((.085, .22), (.22, R)): q = [g(r0, a, d0(r0)), g(r1, a, d0(r1)), g(r1, c, d0(r1)), g(r0, c, d0(r0))]; m.poly(q[::-1], mt)
        q = [g(R, a, d0(R)), g(R, a, .004), g(R, c, .004), g(R, c, d0(R))]; m.poly(q[::-1], 'deri'); m.poly([g(0, 0, .004), g(R, a, .004), g(R, c, .004)], 'arka')
        for (r0, z0), (r1, z1) in zip([(.095, -.046), (.075, -.050), (.062, -.085), (.035, -.108)], [(.075, -.050), (.062, -.085), (.035, -.108), (.0001, -.115)]): q = [g(r0, a, z0), g(r1, a, z1), g(r1, c, z1), g(r0, c, z0)]; m.poly((q if r1 > .001 else q[:2] + q[3:])[::-1], 'demir')
def bicak(m):
    f = lambda s, u, d=0.: (u, d, s); ic = [(.098, .010), (.05, .0095), (.018, .006), (0, 0)]; dis = [(.098, -.010), (.05, -.0105), (.02, -.0075), (0, 0)]; levha(m, f, ic, dis, .0016, .0004, 'demir')
    m.torna([(.011, .096), (.013, .101), (.013, .108), (.011, .112)], 8, 'demir'); m.torna([(.0105, .110), (.0125, .14), (.0115, .175), (.0135, .20), (.009, .207)], 8, 'sap', ust=True)
L_ = [('yazi', yazi), ('balta', balta), ('kalkan', kalkan), ('bicak', bicak)]
if __name__ == '__main__':
    if '--resim' in sys.argv:
        from PIL import Image
        c, _ = resim(); i0 = int((U0 - .09 + YU) / PX); a = Image.fromarray((np.clip(c, 0, 1) ** (1 / 2.2 if False else 1) * 255).astype('uint8')[::-1]); a.crop((i0, 0, i0 + 1200, H)).save(B / 'taslak/yazi-doku.jpg', quality=90); a.resize((1500, int(1500 * H / W))).save(B / 'taslak/hep-doku.jpg'); sys.exit()
    uret(__file__, [dict(id=i, ad=f'Run yazısı, {i}', kur=b(k), butce=(9000, 5000, 3000)) for i, k in L_])
