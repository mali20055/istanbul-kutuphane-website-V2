"""Takiyüddin'in rasathanesi, Tophane sırtı, 1577: gözlem odası, bitişik teras ve aletler.
Dayanak: Şehinşahnâme (İÜ Nadir Eserler F.1404, 1581) minyatürleri: mavi yıldızlı duvar, altıgen döşeme, pembe çerçeveli raflar, uzun masa, el aletleri, yer küresi, masa saati;
ahşap iskelet içindeki halkalı küre (zâtü'l-halak). Alet listesi Alâeddin Mansur'un manzumesinden (Sayılı, Belleten 1956). Yapının planı bilinmiyor: oda, kemerler ve teras temsilî.
Eksen: X doğu, Y kuzey, Z yukarı; kemerler ve teras −Y. Sahnenin −Z'si pusulada 38°: gök meridyeni bu eksende +38° döner.   ./model.sh rasathane [--hizli] [ad]"""
import json, math, random
from pathlib import Path
from math import cos, sin, pi, radians, hypot
import numpy as np
from PIL import Image, ImageDraw
BURA = Path(__file__).resolve().parent
_k = (BURA.parent / 'kahvehane-1555/build.py').read_text().split('uret(__file__')[0]; exec(compile(_k, 'kahvehane-1555/build.py', 'exec'))     # kandil, minder, yastık, halı ve ibrik oradan
from coklu import uret
R_ = dokular.rgb; HX, D, HT = 6.6, 7.8, 5.9; MER = 38.0      # yarı en, derinlik, tavan; gerçek kuzeyin sahnedeki açısı
# ---------------------------------------------------------------- dokular
def _im(ciz, ss=2):
    n = N * ss; im = Image.new('RGB', (n, n)); ciz(ImageDraw.Draw(im), n, im); return np.asarray(im.resize((N, N), Image.LANCZOS), float) / 255
def _yipranma(c, g=.05, t=.04, s=81): a, b = dokular.noise(s, 2.3, 1, 12), dokular.noise(s + 1, 1.5, 10, 300); return c * (1 + g * a + t * b)[..., None]
def cini(w=1.2, h=1.2, v=3):
    """Mavi zemin üstünde sekiz kollu yıldız ve haç örgüsü (minyatürdeki duvar)."""
    x, y = _iz(w, h); a = .15; u, t = (x + a / 2) % a - a / 2, (y + a / 2) % a - a / 2; s8 = np.maximum(np.maximum(abs(u), abs(t)), (abs(u) + abs(t)) * .7071)
    kare, bak = np.maximum(abs(u), abs(t)), (abs(u) + abs(t)) * .7071; yil = np.minimum(kare, bak); c = np.ones((N, N, 3)) * R_('#2F5FA0'); r = np.random.default_rng(3).normal(size=(9, 9)); ton = r[(np.floor((y + a / 2) / a).astype(int)) % 8, (np.floor((x + a / 2) / a).astype(int)) % 8]
    c = np.where((yil < .047)[..., None], R_('#3E78B8'), c); c = np.where((abs(yil - .047) < .0022)[..., None], R_('#B9CBD6'), c); c = np.where(((np.hypot(u, t) < .016))[..., None], R_('#C9A24E'), c)
    uu, tt = x % a - a / 2, y % a - a / 2; c = np.where((np.abs(np.hypot(uu, tt) - .018) < .002)[..., None], R_('#A9C0D2'), c); c = c * (1 + ton * .05)[..., None]; k = np.minimum(np.minimum(x % .3, .3 - x % .3), np.minimum(y % .3, .3 - y % .3)); q = dokular.ss(k, .0008, .0028)
    return _yipranma(c * (.55 + .45 * q)[..., None], .04, .02), q * .0012
def altigen(w=1.2, h=1.0392, v=3):
    """Altıgen döşeme: soluk leylak taş, koyu derz."""
    x, y = _iz(w, h); b = .1; k = 3 ** .5; e = 1.; dx, dy = b * k, b * 3                                     # köşeden köşeye .2
    X, Y = y / h * (round(h / dx) * dx), x / w * (round(w / dy) * dy)
    def uz(ox, oy): u, t = (X - ox + dx / 2) % dx - dx / 2, (Y - oy + dy / 2) % dy - dy / 2; return np.maximum(abs(u), abs(u) * .5 + abs(t) * k / 2), np.floor((X - ox + dx / 2) / dx) * 7 + np.floor((Y - oy + dy / 2) / dy) * 13
    d0, i0 = uz(0, 0); d1, i1 = uz(dx / 2, dy / 2); d = np.minimum(d0, d1); i = np.where(d0 < d1, i0, i1 + 3).astype(int) % 97; ton = np.random.default_rng(5).normal(size=97)[i]; q = dokular.ss(b * k / 2 - d, .0015, .005); m = dokular.mikro('rustic_stone_wall')
    c = R_('#A9A3AE') * (1 + ton * .06 + m * .03)[..., None]; c = c * q[..., None] + R_('#4E4A52') * (1 - q[..., None]); return _yipranma(c, .05, .02), q * .002 + ton * .0004
def ucgen(w=.9, h=.7794, v=2):
    """Leylak üstünde üçgen örgü (minyatürün üst duvarı)."""
    x, y = _iz(w, h); p = .15; g = lambda a: np.abs(((x * cos(a) + y * sin(a)) / (p * 3 ** .5 / 2) + .5) % 1 - .5) * p * 3 ** .5 / 2; d = np.minimum.reduce([g(pi / 2), g(pi / 6), g(-pi / 6)]); c = np.where((d < .0022)[..., None], R_('#6E6590'), R_('#B3AAC0')); return _yipranma(c, .05, .025, 91), np.zeros((N, N))
def pembe(w=1., h=1., v=2):
    c = np.ones((N, N, 3)) * R_('#CB8E86'); a = dokular.noise(95, 1.7, 3, 60); b = dokular.noise(96, 1.7, 3, 60); dam = dokular.ss(.12 - abs(a), 0, .1) * .5 + dokular.ss(.08 - abs(b), 0, .08) * .4; c = c * (1 - dam[..., None]) + R_('#E9C6BA') * dam[..., None]; return _yipranma(c, .05, .03, 97), np.zeros((N, N))
def cicek(w=1., h=1., v=2):
    """Badem dalı panosu (0..1)."""
    def ciz(d, n, im):
        r = random.Random(12); d.rectangle([0, 0, n, n], fill='#E4DAC0')
        for x0, s in ((.10, 1), (.90, -1)):                                   # iki servi
            P = [(x0 + s * .13 * sin(pi * t) ** .6 * (1 if e else -1), 1.02 - 1.0 * t) for e in (0, 1) for t in ([i / 30 for i in range(31)] if e else [i / 30 for i in range(30, -1, -1)])]; d.polygon([(a * n, b * n) for a, b in P], fill='#1F4A44')
            for i in range(40): t = r.random(); a = x0 + r.uniform(-.07, .07) * sin(pi * t); d.line([(a * n, (1 - t) * n), (a * n, (1 - t - .05) * n)], fill='#2F6A5C', width=n // 300)
        K = [(.52, 1.0), (.47, .84), (.56, .70), (.49, .55), (.58, .40), (.52, .25), (.57, .08)]; dal = [(K, 26)]
        for (a, b), (e, f), g in (((.56, .70), (.80, .54), 12), ((.49, .55), (.26, .42), 12), ((.58, .40), (.80, .24), 10), ((.52, .25), (.32, .12), 9), ((.47, .84), (.28, .72), 11), ((.57, .08), (.70, .03), 7)): dal.append(([(a, b), ((a + e) / 2 + .02, (b + f) / 2 + .03), (e, f)], g))
        for P, g in dal: d.line([(a * n, b * n) for a, b in P], fill='#6A4428', width=int(g * n / 1400), joint='curve')
        for P, g in dal:
            for (a, b), (e, f) in zip(P, P[1:]):
                for i in range(5):
                    t = r.random(); x, y = (a + (e - a) * t + r.uniform(-.05, .05)) * n, (b + (f - b) * t + r.uniform(-.04, .04)) * n; R = n * r.uniform(.020, .030)
                    for j in range(5): q = j * 2 * pi / 5 + r.random(); d.ellipse([x + R * .8 * cos(q) - R * .62, y + R * .8 * sin(q) - R * .62, x + R * .8 * cos(q) + R * .62, y + R * .8 * sin(q) + R * .62], fill=r.choice(['#E39AA0', '#D97C88', '#EFB8B6']), outline='#A8495A')
                    d.ellipse([x - R * .3, y - R * .3, x + R * .3, y + R * .3], fill='#C9A24E')
    return _yipranma(_im(ciz), .04, .03, 99), np.zeros((N, N))
def dunya2(w=1., h=1., v=3):
    """Yer küresi: kıyılar Natural Earth (kamu malı); renkler 16. yüzyıl küresi gibi. u boylam, v enlem."""
    G = json.loads((BURA / 'kara.json').read_text())
    def ciz(d, n, im):
        d.rectangle([0, 0, n, n], fill='#8FA9A6'); P = lambda q: [((a + 180) / 360 * n, (90 - b) / 180 * n) for a, b in q]
        for L in G: d.polygon(P(L), fill='#C9A766')
        for L in G: p = P(L); d.line(p + [p[0]], fill='#5E4426', width=n // 380)
        for i in range(24): x = i * n / 24; d.line([(x, 0), (x, n)], fill='#6F7F78' if i % 6 else '#7A3A24', width=n // 900)
        for i in range(1, 12): y = i * n / 12; d.line([(0, y), (n, y)], fill='#6F7F78' if i != 6 else '#7A3A24', width=n // (900 if i != 6 else 300))
    return _yipranma(_im(ciz), .06, .04, 101), np.zeros((N, N))
def derece(w=1., h=.1, zemin='#C39A48', v=3):
    """Pirinç halka: derece çizgileri. u: yay boyu, v: en."""
    x, y = _iz(w, h); a = x % .02; b = x % .1; c = np.ones((N, N, 3)) * R_(zemin); z = (y / h); k = ((np.minimum(a, .02 - a) < .0011) & (z > .62)) | ((np.minimum(b, .1 - b) < .0018) & (z > .35)) | (abs(z - .32) < .02) | (abs(z - .95) < .02) | (abs(z - .06) < .02); c[k] = R_('#4E3416'); g, f = dokular.noise(103, 2., 1, 20), dokular.noise(104, 1.4, 10, 200); return c * (1 + .08 * g + .05 * f)[..., None], np.zeros((N, N))
def kadranlar(w=1., h=1., v=3):
    """Dörtlü görüntü: saat kadranı, dakika kadranı / saniye kadranı, usturlap yüzü. (sol üst, sağ üst, sol alt, sağ alt)"""
    def ciz(d, n, im):
        d.rectangle([0, 0, n, n], fill='#B98F3E'); m = n // 2
        def daire(cx, cy, r, **k): d.ellipse([cx - r, cy - r, cx + r, cy + r], **k)
        for (i, j), kac, uz in (((0, 0), 12, 12), ((1, 0), 60, 12), ((0, 1), 60, 12)):
            cx, cy, r = m * (i + .5), m * (j + .5), m * .47; daire(cx, cy, r, fill='#E2D3A4', outline='#3A2612', width=n // 150); daire(cx, cy, r * .74, outline='#3A2612', width=n // 400); daire(cx, cy, r * .42, fill='#2C4F86', outline='#3A2612', width=n // 300)
            for q in range(kac): a = 2 * pi * q / kac; k = q % (kac // uz) == 0; d.line([(cx + r * (.76 if k else .88) * sin(a), cy - r * (.76 if k else .88) * cos(a)), (cx + r * .97 * sin(a), cy - r * .97 * cos(a))], fill='#3A2612', width=n // (190 if k else 420))
            for q in range(8): a = 2 * pi * q / 8; d.polygon([(cx + r * .38 * sin(a), cy - r * .38 * cos(a)), (cx + r * .12 * sin(a + .4), cy - r * .12 * cos(a + .4)), (cx + r * .12 * sin(a - .4), cy - r * .12 * cos(a - .4))], fill='#D8B45A')
        cx, cy, r = m * 1.5, m * 1.5, m * .48; daire(cx, cy, r, fill='#C9A04A', outline='#3A2612', width=n // 160); daire(cx, cy, r * .84, outline='#3A2612', width=n // 260); [daire(cx, cy + r * o, r * q, outline='#5E4218', width=n // 420) for o, q in ((0, .56), (.0, .36), (-.2, .30), (-.12, .48), (.1, .2), (-.3, .16))]
        for q in range(72): a = 2 * pi * q / 72; k = .84 if q % 6 == 0 else .92; d.line([(cx + r * k * sin(a), cy - r * k * cos(a)), (cx + r * sin(a), cy - r * cos(a))], fill='#3A2612', width=n // 420)
        for a in (.3, 1.2, 2.4, 3.3, 4.2, 5.3): d.polygon([(cx + r * .78 * sin(a), cy - r * .78 * cos(a)), (cx + r * .5 * sin(a + .1), cy - r * .5 * cos(a + .1)), (cx + r * .5 * sin(a - .1), cy - r * .5 * cos(a - .1))], fill='#6E4C1C')
        d.line([(cx - r * .8, cy), (cx + r * .8, cy)], fill='#3A2612', width=n // 200); d.line([(cx, cy - r * .8), (cx, cy + r * .8)], fill='#3A2612', width=n // 400)
    return _yipranma(_im(ciz), .05, .03, 105), np.zeros((N, N))
def kagit(w=1., h=1., v=2):
    """Dörtlü görüntü: zîc cetveli, daireli çizim / kuyruklu yıldız eskizi, yazılı yaprak."""
    def ciz(d, n, im):
        r = random.Random(4); d.rectangle([0, 0, n, n], fill='#E3D5AE'); m = n // 2; K, S = '#A2321E', '#3A2A18'
        def yaz(x0, y0, x1, w=3):
            x = x0
            while x < x1 - n * .006: b = r.uniform(.006, .02) * n; d.line([(x, y0 + r.uniform(-1, 1) * n * .0015), (min(x + b, x1), y0 + r.uniform(-1, 1) * n * .0015)], fill=S, width=int(n / 1024 * w)); x += b + n * .004
        a, b, c, e = m * .1, m * .08, m * .9, m * .92; d.rectangle([a, b, c, e], outline=K, width=n // 300)
        for i in range(1, 7): x = a + (c - a) * i / 7; d.line([(x, b), (x, e)], fill=K, width=n // 700)
        for i in range(1, 19): y = b + (e - b) * i / 19; d.line([(a, y), (c, y)], fill=K, width=n // 900); [yaz(a + (c - a) * (j + .2) / 7, y - (e - b) / 38, a + (c - a) * (j + .8) / 7, 4) for j in range(7)]
        cx, cy = m * 1.5, m * .5
        for q in (.40, .32, .31, .22, .12): d.ellipse([cx - m * q, cy - m * q, cx + m * q, cy + m * q], outline=S if q != .32 else K, width=n // 420)
        for q in range(12): t = q * pi / 6 + .2; d.line([(cx + m * .22 * cos(t), cy + m * .22 * sin(t)), (cx + m * .40 * cos(t), cy + m * .40 * sin(t))], fill=S, width=n // 700)
        for t, q in ((.6, .22), (2.2, .31), (3.9, .12), (5.1, .31)): x, y = cx + m * q * cos(t), cy + m * q * sin(t); d.ellipse([x - m * .05, y - m * .05, x + m * .05, y + m * .05], outline=K, width=n // 420); d.line([(cx, cy), (x, y)], fill=K, width=n // 800)
        x, y = m * .34, m * 1.68; [d.line([(x, y), (x + m * (.42 + .05 * abs(i)) * cos(.62 + i * .035), y - m * (.42 + .05 * abs(i)) * sin(.62 + i * .035))], fill=S, width=n // 700) for i in range(-6, 7)]; d.ellipse([x - m * .035, y - m * .035, x + m * .035, y + m * .035], fill=K)
        for i in range(26): p, q = m * r.uniform(.08, .92), m * r.uniform(1.08, 1.92); d.line([(p - 6, q), (p + 6, q)], fill=S, width=4); d.line([(p, q - 6), (p, q + 6)], fill=S, width=4)
        for i in range(17): yaz(m * 1.12, m * (1.12 + i * .047), m * 1.88, 5)
        d.rectangle([m * 1.08, m * 1.06, m * 1.92, m * 1.94], outline=K, width=n // 500)
    return _yipranma(_im(ciz), .06, .03, 107), np.zeros((N, N))
CILT = ['#9E2A20', '#2E4F86', '#2F5E3E', '#B9863E', '#D9CDB0', '#5A2F22', '#6F6A94', '#7E1F2A']
def ciltler(w=1., h=1., v=2):
    """Sekiz renk cilt şeridi (v: 1/8'lik kuşaklar), altın çizgili."""
    x, y = _iz(1, 1); i = np.floor(y * 8).astype(int) % 8; c = np.stack([R_(k) for k in CILT])[i]; t = (y * 8) % 1; k = (abs(t - .12) < .03) | (abs(t - .88) < .03); c = np.where(k[..., None], c * .55 + R_('#C9A24E') * .45, c); return _yipranma(c, .06, .05, 109), np.zeros((N, N))
def tavan(w=2., h=2., v=3):
    """Çıtakâri tavan: kırmızı zemin, lacivert göz, altın çıta; sekizgen yıldız örgüsü."""
    x, y = _iz(w, h); a = .5; u, t = x % a - a / 2, y % a - a / 2; kare, bak = np.maximum(abs(u), abs(t)), (abs(u) + abs(t)) * .7071; yil = np.minimum(kare, bak); ok = np.maximum(kare, bak * 1.0); c = np.ones((N, N, 3)) * R_('#7A2A20')
    c = np.where((yil < .135)[..., None], R_('#1F3A5E'), c); r = np.hypot(u, t); th = np.arctan2(t, u); c = np.where(((r < .075 + .025 * np.cos(8 * th)) & (r > .02))[..., None], R_('#B98A3E'), c); c = np.where((r < .022)[..., None], R_('#7A2A20'), c)
    uu, tt = (x + a / 2) % a - a / 2, (y + a / 2) % a - a / 2; r2 = np.hypot(uu, tt); c = np.where((r2 < .05 + .016 * np.cos(4 * np.arctan2(tt, uu)))[..., None], R_('#4F7050'), c)
    cita = (abs(yil - .145) < .012) | (np.minimum(abs(abs(u) - a / 2), abs(abs(t) - a / 2)) < .012); c = np.where(cita[..., None], R_('#C79A48'), c); return _yipranma(c, .07, .05, 111), cita * .012
for ad, fn, t, r, mt in (('rs-cini', cini, (1.2, 1.2), .32, 0), ('rs-altigen', altigen, (1.2, 1.0392), .55, 0), ('rs-ucgen', ucgen, (.9, .7794), .7, 0), ('rs-pembe', pembe, (1., 1.), .55, 0), ('rs-cicek', cicek, (1., 1.), .8, 0), ('rs-dunya', dunya2, (1., 1.), .5, 0), ('rs-derece', derece, (1., .1), .38, .15), ('rs-kadran', kadranlar, (1., 1.), .45, .3), ('rs-kagit', kagit, (1., 1.), .95, 0), ('rs-cilt', ciltler, (1., 1.), .75, 0), ('rs-tavan', tavan, (2., 2.), .8, 0)): dokular.tanim(ad, fn, t, rough=r, metal_=mt)
dokular.tanim('rs-altin', dokular.metal, (1.5, 1.5), renk='#CC9A3E', leke='#9A6C24', guc=.3, rough=.36, metal_=.2)
dokular.tanim('rs-pirinc', dokular.metal, (1.5, 1.5), renk='#C09540', leke='#7E5C22', guc=.35, rough=.38, metal_=.2)
MLZ.update({'cini-d': ('rs-cini', dict(px=1024)), 'altigen': ('rs-altigen', dict(px=1024)), 'ucgen': ('rs-ucgen', dict(px=1024)), 'pembe': ('rs-pembe', dict(px=512)), 'cicek': ('rs-cicek', dict(px=1024)), 'dunya': ('rs-dunya', dict(px=1024)), 'derece': ('rs-derece', dict(px=512)), 'kadran': ('rs-kadran', dict(px=1024)), 'kagit4': ('rs-kagit', dict(px=1024)),
    'cilt8': ('rs-cilt', dict(px=512)), 'boyali': ('rs-tavan', dict(px=1024)), 'pirinc': ('rs-pirinc', dict(px=512)), 'turuncu': ('stuko', dict(renk='#B8461C', px=256)), 'mese': ('ahsap', dict(renk='#7A5532', px=1024)), 'ceviz': ('ahsap', dict(renk='#5A3622', px=1024)), 'altin': ('rs-altin', dict(px=256)), 'dis': ('kesme-tas-osmanli', dict(tas='#C2B69C', px=1024)), 'sutun': ('mermer-beyaz', dict(renk='#D9D3C6', px=1024)), 'kemer-k': ('stuko', dict(renk='#A04A3A', px=256)), 'kursun': ('kursun', dict(px=512)), 'doseme-t': ('mermer-doseme', dict(renk='#B9B0A0', px=1024)), 'mum': ('stuko', dict(renk='#EFE3C2', px=256)), 'cam2': ('stuko', dict(renk='#C9D2C6', rough=.12, px=256)), 'kum': ('stuko', dict(renk='#B7863E', px=256)), 'mavi-sir': ('stuko', dict(renk='#27508E', rough=.2, px=256)), 'sivali': ('kv-badana', dict(renk='#D9CDB6'))})
Q4 = {0: (0, 0), 1: (.5, 0), 2: (0, .5), 3: (.5, .5)}                 # dörtlü görüntü: 0 sol üst, 1 sağ üst, 2 sol alt, 3 sağ alt
def q4(k, a, b): x, y = Q4[k]; return (x + .5 * a, 1 - (y + .5 * (1 - b)))   # a sağa, b yukarı (0..1)
# ---------------------------------------------------------------- parçalar
def halka(m, R, en, kal, mat='derece', n=72, ic=None):
    """Dairesel bant (eksen +Z): en eksen boyunca, kal çapsal kalınlık."""
    n = m.seg(n, 20); r0, r1, h = R - kal, R, en / 2; t = lambda i: 2 * pi * i / n; P = lambda r, i, z: (r * cos(t(i)), r * sin(t(i)), z)
    for i in range(n):
        s0, s1 = R * t(i), R * t(i + 1); yon = [(s0, 0), (s1, 0), (s1, .1), (s0, .1)]
        m.poly([P(r1, i, -h), P(r1, i + 1, -h), P(r1, i + 1, h), P(r1, i, h)], mat, yon); m.poly([P(r0, i + 1, -h), P(r0, i, -h), P(r0, i, h), P(r0, i + 1, h)], mat, [(s1, 0), (s0, 0), (s0, .1), (s1, .1)])
        m.poly([P(r0, i, h), P(r1, i, h), P(r1, i + 1, h), P(r0, i + 1, h)], ic or mat, [(s0, 0), (s0, .1), (s1, .1), (s1, 0)]); m.poly([P(r1, i, -h), P(r0, i, -h), P(r0, i + 1, -h), P(r1, i + 1, -h)], ic or mat, [(s0, .1), (s0, 0), (s1, 0), (s1, .1)])
class egik:
    """Yerel eksen çevresinde eğim: X ekseni çevresinde a derece."""
    def __init__(s, m, a, eksen='X'): s.m, s.a, s.e = m, a, eksen
    def __enter__(s): from mathutils import Matrix; s.o = s.m._mat; s.m._mat = s.o @ Matrix.Rotation(radians(s.a), 4, s.e); return s.m
    def __exit__(s, *a): s.m._mat = s.o
def cubuk(m, a, b, w, d, mat):                 # iki nokta arası dikdörtgen kesitli ahşap/pirinç
    from mathutils import Vector; a, b = Vector(a), Vector(b); t = (b - a).normalized(); u = t.cross(Vector((0, 0, 1))); u = Vector((1, 0, 0)) if u.length < 1e-3 else u.normalized(); v = u.cross(t).normalized(); L = (b - a).length
    K = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]; A = [a + u * p + v * q for p, q in K]; B = [b + u * p + v * q for p, q in K]
    for i in range(4): j = (i + 1) % 4; g = (w, d)[i % 2]; m.poly([A[j], A[i], B[i], B[j]], mat, [(g, 0), (0, 0), (0, L), (g, L)])
    m.poly(A, mat); m.poly(B[::-1], mat)
def kitap(m, x, y, z, w, d, h, c, rot=0):       # sırtı −Y'ye bakan yatık yazma; c: cilt rengi
    with m.at(x, y, z, rot):
        v = 1 - (c + .5) / 8; e = .055; uv = lambda a: [(0, v - e), (a, v - e), (a, v + e), (0, v + e)]
        m.poly([(-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (w / 2, -d / 2, h), (-w / 2, -d / 2, h)], 'cilt8', uv(w)); m.poly([(-w / 2, -d / 2, h), (w / 2, -d / 2, h), (w / 2, d / 2, h), (-w / 2, d / 2, h)], 'cilt8', uv(w))
        for s in (-1, 1): q = [(s * w / 2, -s * d / 2 * -1, 0), (s * w / 2, s * d / 2 * 1, 0)]; P = [(s * w / 2, -d / 2, 0), (s * w / 2, d / 2, 0), (s * w / 2, d / 2, h), (s * w / 2, -d / 2, h)]; m.poly(P if s > 0 else P[::-1], 'kagit')
        if m.lod == 0: m.poly([(w / 2, d / 2, 0), (-w / 2, d / 2, 0), (-w / 2, d / 2, h), (w / 2, d / 2, h)], 'kagit')
def raf(m, W, H, nx, nz, R, dol=1.):
    """Pembe çerçeveli raf: duvar +Y (y = 0), ön yüz −Y; alt kot 0. Yatık istiflenmiş ciltler."""
    d, c = .40, .11; m.box(-W / 2, -d, 0, W / 2, 0, H, 'pembe', alt=True); gw, gh = (W - c) / nx, (H - c) / nz
    m.box(-W / 2 - .05, -d - .05, H, W / 2 + .05, 0, H + .07, 'altin', alt=True); m.box(-W / 2 - .03, -d - .03, -.06, W / 2 + .03, 0, 0, 'altin', alt=True)
    for i in range(nx):
        for k in range(nz):
            a, b, z0, z1 = -W / 2 + c + i * gw, -W / 2 + (i + 1) * gw, c + k * gh, (k + 1) * gh; y = -d - .004; Y = -d + .33                  # göz: çerçevenin önünde açılan kutu
            m.poly([(a, y, z0), (b, y, z0), (b, y, z1), (a, y, z1)], 'siyah')
def raf_acik(m, W, H, nx, nz, R, dol=1.):
    """Rafın gerçek gözlü hâli: çıtalar arasında derinlik, arkada turuncu zemin."""
    d, c = .40, .10; gw, gh = (W - c) / nx, (H - c) / nz
    m.poly([(-W / 2, -.03, 0), (W / 2, -.03, 0), (W / 2, -.03, H), (-W / 2, -.03, H)], 'turuncu')
    for i in range(nx + 1): x = -W / 2 + i * gw; m.box(x, -d, 0, x + c, 0, H, 'pembe')
    for k in range(nz + 1): z = k * gh; [m.box(-W / 2 + c + i * gw, -d + .004, z, -W / 2 + (i + 1) * gw, 0, z + c, 'pembe', alt=True) for i in range(nx)]
    m.box(-W / 2 - .06, -d - .06, H, W / 2 + .06, 0, H + .08, 'altin', alt=True); m.box(-W / 2 - .04, -d - .04, -.07, W / 2 + .04, 0, 0, 'altin', alt=True)
    if m.lod: return
    for i in range(nx):
        for k in range(nz):
            a, b, z0, z1 = -W / 2 + c + i * gw + .02, -W / 2 + (i + 1) * gw - .02, c + k * gh, (k + 1) * gh - .02; x = a
            while x < b - .16:
                w = min(R.uniform(.26, .36), b - x); w = b - x if b - x - w < .16 else w; z = z0; ust = z0 + (z1 - z0) * R.uniform(.55, .97) * dol
                while z < ust - .05: h = R.uniform(.05, .085); h = min(h, z1 - z - .01); kitap(m, x + w / 2, -d + .16 + R.uniform(0, .02), z, w - R.uniform(.006, .05), .27, h, R.randrange(8), R.uniform(-1.5, 1.5)); z += h + .001
                x += w + .004
# ---------------------------------------------------------------- oda
KEM = [(-4.3, 3.7), (0., 3.7), (4.3, 3.7)]; ACIK, YAY = 3.62, 5.15                                                      # kemer orta noktası, göz eni; kemer tepesi
def oda(m):
    Rn = random.Random(7); T = .25
    m.poly([(-HX, -.3, 0), (HX, -.3, 0), (HX, D, 0), (-HX, D, 0)], 'altigen')
    def ic(a, b, ops=lambda z0, z1: []):
        m.duvar(a, b, 0, 3.0, 'cini-d', ops(0, 3.0), T); m.duvar(a, b, 3.0, HT, 'ucgen', ops(3.0, HT), T)
    kapi_ = lambda z0, z1: [Op(2.0, .02, 1.5, 2.5, 'basik', .22, 'k-ahsap', cerceve=('pembe', .16, .06))] if z0 == 0 else []
    ic((-HX, D), (HX, D)); ic((HX, D), (HX, 0), kapi_); ic((-HX, 0), (-HX, D))
    for a, b, r, L in (((-HX, D), None, 0, 2 * HX), ((HX, D), None, -90, D), ((-HX, 0), None, 90, D)):                   # süpürgelik, altın kuşak, saçak silmesi
        with m.at(*a, 0, r): m.box(0, -.05, 0, L, 0, .16, 'ceviz'); m.box(0, -.045, 2.95, L, 0, 3.07, 'altin', alt=True); m.box(0, -.10, HT - .42, L, 0, HT - .30, 'altin', alt=True); m.box(0, -.16, HT - .30, L, 0, HT, 'ceviz', alt=True)
    # tavan: boyalı çıtakâri, iki ana kiriş, orta göbek
    m.poly([(-HX, D, HT), (HX, D, HT), (HX, -.3, HT), (-HX, -.3, HT)], 'boyali')
    for x in (-2.15, 2.15): m.box(x - .14, 0, HT - .30, x + .14, D, HT, 'ceviz', alt=True, ust=False); m.box(x - .17, 0, HT - .325, x + .17, D, HT - .30, 'altin', alt=True)
    for r0, r1, z, mt in ((.0, .95, .10, 'boyali'), (.95, 1.08, .16, 'altin')): 
        P = daire_(r1, 16); q = daire_(r0, 16) if r0 else None
        if not q: m.poly([(x, y + 3.9, HT - z) for x, y in P[::-1]], mt)
        else: [m.poly([(*(q[i][0], q[i][1] + 3.9), HT - z), (q[(i + 1) % 16][0], q[(i + 1) % 16][1] + 3.9, HT - z), (P[(i + 1) % 16][0], P[(i + 1) % 16][1] + 3.9, HT - z), (P[i][0], P[i][1] + 3.9, HT - z)][::-1], mt) for i in range(16)]; m.loft([[(x, y + 3.9, HT) for x, y in P][::-1], [(x, y + 3.9, HT - z) for x, y in P][::-1]], mt)
    kemerler(m)
    # badem dalı panosu (kuzey duvarının batı ucu) ve doğu duvarında eşi
    for a, r, w, h, z in (((-4.55, D), 0, 1.5, 2.1, 2.0), ((HX, 1.35), -90, 1.3, 1.8, 2.0)):
        with m.at(*a, z, r):
            m.poly([(-w / 2, -.05, 0), (w / 2, -.05, 0), (w / 2, -.05, h), (-w / 2, -.05, h)], 'cicek', [(0, 0), (1, 0), (1, 1), (0, 1)])
            for x0, x1, z0, z1 in ((-w / 2 - .16, -w / 2, -.16, h + .16), (w / 2, w / 2 + .16, -.16, h + .16), (-w / 2, w / 2, -.16, 0), (-w / 2, w / 2, h, h + .16)): m.box(x0, -.09, z0, x1, 0, z1, 'pembe', alt=True)
            for x0, x1, z0, z1 in ((-w / 2 - .02, -w / 2 + .02, 0, h), (w / 2 - .02, w / 2 + .02, 0, h), (-w / 2, w / 2, -.02, .02), (-w / 2, w / 2, h - .02, h + .02)): m.box(x0, -.105, z0, x1, -.04, z1, 'altin', alt=True)
def daire_(r, n): return [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n)) for i in range(n)]
def yay(w, h, n=10):
    """Osmanlı sivri kemerinin sağdan sola iç eğrisi (orta 0, üzengi 0)."""
    a = w / 2; c = a * .28; R = a + c; q = math.acos(c / R); r = [(-c + R * cos(q * i / n), R * sin(q * i / n)) for i in range(n + 1)]; s = h / r[-1][1]; r = [(x, z * s) for x, z in r]; return r + [(-x, z) for x, z in r[-2::-1]]
def kemerler(m):
    """Güney yüzü: mermer sütunlara oturan üç sivri kemer. İç yüz +Y, dış yüz −Y."""
    T, UZ, H1 = .28, 3.25, HT; n = 10 if m.lod == 0 else 5; a0 = yay(ACIK, YAY - UZ, n)
    for cx, _ in KEM:
        P = [(cx + x, UZ + z) for x, z in a0]; L = [cx + 2.15, cx - 2.15]
        for y, s, mt, H in ((T, 1, 'ucgen', H1), (-T, -1, 'dis', 7.0)):                                                      # iç ve dış yüz: kemer eğrisinin üstünü dikey şeritlerle kapat
            for (x0, z0), (x1, z1) in zip(P, P[1:]):
                q = [(x1, y, z1), (x0, y, z0), (x0, y, H), (x1, y, H)]; m.poly(q if s < 0 else q[::-1], mt)
            for xa, xb in ((P[0][0], L[0]), (L[1], P[-1][0])): q = [(xa, y, UZ), (xb, y, UZ), (xb, y, H), (xa, y, H)]; m.poly(q if s < 0 else q[::-1], mt)
        w = .30                                                                                                              # kemer kuşağı: almaşık kırmızı-beyaz taş
        for s in (1, -1):
            y = s * (T + .03); dis = [(cx + x * (1 + 2 * w / ACIK), UZ + z * (1 + w / (YAY - UZ))) for x, z in a0]
            for i, ((x0, z0), (x1, z1)) in enumerate(zip(P, P[1:])):
                q = [(x0, y, z0), dis[i] and (dis[i][0], y, dis[i][1]), (dis[i + 1][0], y, dis[i + 1][1]), (x1, y, z1)]; m.poly(q if s < 0 else q[::-1], 'kemer-k' if i % 2 else 'sutun')
                (u0, v0), (u1, v1) = dis[i], dis[i + 1]; q = [(u0, y, v0), (u0, s * T, v0), (u1, s * T, v1), (u1, y, v1)]; m.poly(q if s < 0 else q[::-1], 'sutun')
        for i, ((x0, z0), (x1, z1)) in enumerate(zip(P, P[1:])): m.poly([(x0, T + .03, z0), (x1, T + .03, z1), (x1, -T - .03, z1), (x0, -T - .03, z0)][::-1], 'kemer-k' if i % 2 else 'sutun')
    for x in (-6.45, -2.15, 2.15, 6.45):                                                                                    # sütunlar
        m.box(x - .34, -T - .06, UZ - .16, x + .34, T + .06, UZ, 'sutun', alt=True)
        if abs(x) < 6: m.sutun(x, 0, 0, UZ - .16, .40, 'baklava', 'sutun', mat_baslik='sutun', n=18 if m.lod == 0 else None)
        else: s = 1 if x > 0 else -1; a, b = sorted((x - s * .25, s * 6.6)); m.box(a, -T, 0, b, T, UZ, 'sutun')
    m.box(-6.6, -T - .12, -.12, 6.6, T + .05, .022, 'sutun')
    for a, b in ((-6.9, -6.6), (6.6, 6.9)): pass
def dis(m):
    """Yapının dışı: cephe duvarları, yan kanatlar, kurşun çatı."""
    for a, b in ((-9.4, -6.45), (6.45, 9.4)): m.duvar((a, -.28), (b, -.28), 0, 7.0, 'dis', [Op((b - a) / 2, 1.1, 1.1, 1.7, 'dik', .22, 'p-osmanli', cerceve=('sutun', .16, .05)), Op((b - a) / 2, 3.5, 1.0, 1.5, 'sivri', .2, 'p-osmanli')], .3)
    m.box(-9.5, -.42, 6.02, 9.5, -.28, 6.18, 'sutun', alt=True)
    m.kirma(-9.4, -.28, 9.4, 9, 7.0, .42, 'kursun', tasma=1.25, kal=.16, alt_mat='mese')
    for x in np.arange(-10.2, 10.3, .75): cubuk(m, (x, -.26, 6.88), (x, -1.44, 6.39), .055, .055, 'mese') if m.lod == 0 else None
def teras(m):
    """Açık gözlem terası: taş döşeme, korkuluk, istinat duvarı, halkalı kürenin taş kaidesi."""
    X, Y = 9.4, -15.0; m.poly([(-X, Y, 0), (X, Y, 0), (X, -.3, 0), (-X, -.3, 0)], 'doseme-t')
    for a, b in (((-X, Y), (X, Y)), ((X, Y), (X, -.28)), ((-X, -.28), (-X, Y))):                                               # istinat
        m.poly([(*a, -1.3), (*b, -1.3), (*b, 1.0), (*a, 1.0)], 'dis')                       # altı görünmez: arazi ve korkuluk kapatır
    t = .38
    for x0, y0, x1, y1 in ((-X, Y, X, Y + t), (-X, Y + t, -X + t, -.28), (X - t, Y + t, X, -.28)): m.box(x0, y0, 0, x1, y1, .92, 'dis', ust=False); m.box(x0 - .05, y0 - .05, .92, x1 + .05, y1 + (.05 if y1 < -1 else 0), 1.02, 'sutun', alt=True)
    for x, y in ((-X + .2, Y + .2), (X - .2, Y + .2), (0, Y + .2), (-4.7, Y + .2), (4.7, Y + .2)): m.kutu(x, y, 0, .56, .56, 1.14, 'sutun')
# ---------------------------------------------------------------- büyük aletler
def kaide(m): m.prizma(daire_(2.75, 24), 0, .22, 'sutun'); m.prizma(daire_(2.95, 24), 0, .09, 'dis')
HK = 3.02                                       # halkalı kürenin merkez kotu
def iskele(m):
    """Zâtü'l-halakın ahşap iskeleti, ufuk ve meridyen halkaları. Çap 4,7 m (minyatürdeki kişi boyuna göre)."""
    kaide(m); B = .22; R = 2.62
    for k in range(4):
        with m.at(0, 0, B, MER + 45 + 90 * k):
            cubuk(m, (R, 0, 0), (R, 0, HK - B + .1), .17, .17, 'mese'); cubuk(m, (R - .06, 0, .55), (.75, 0, .10), .11, .11, 'mese'); m.kutu(R, 0, HK - B + .1, .24, .24, .07, 'pirinc'); m.kutu(R, 0, 0, .32, .32, .16, 'mese')
        with m.at(0, 0, B, MER + 90 * k):                                                                                     # kare çerçeve: posta kirişleri
            a = R * cos(pi / 4); 
            for z, w in ((HK - B - .10, .15), (.42, .12)): cubuk(m, (a, -a + .1, z), (a, a - .1, z), w, w, 'mese')
            for s in (-1, 1): cubuk(m, (a, s * (a - .06), HK - B - .85), (a, s * (a - .85), HK - B - .16), .085, .085, 'mese'); cubuk(m, (a, s * (a - .06), 1.15), (a, s * .15, .45), .075, .075, 'mese')
    with m.at(0, 0, B): 
        for r in (MER, MER + 90):
            with m.at(0, 0, 0, r): cubuk(m, (-1.86, 0, .1), (1.86, 0, .1), .18, .18, 'mese')
        m.torna([(.26, 0), (.26, .28), (.16, .36), (.12, .55), (.15, .60), (.12, .64)], 12, 'mese')
    with m.at(0, 0, HK): halka(m, 2.42, .055, .20, 'derece')                                                                     # ufuk halkası (yatık bant)
    with m.at(0, 0, HK, MER):
        with egik(m, 90, 'Y'): halka(m, 2.21, .12, .05, 'derece')                                                                # meridyen halkası (yerel YZ düzlemi)
    # küçük ahşap merdiven: gözlemcinin çıktığı basamaklar
    with m.at(0, 0, .0, MER - 52):
        with m.at(2.98, 0): 
            for i in range(4): m.box(0 + .28 * i * 0 + (3 - i) * .26, -.42, 0, (4 - i) * .26, .42, .24 * (i + 1), 'mese')
def halka_ic(m):
    """Kürenin dönen iç takımı: kutup ekseni +Z. Kolür, ekvator, ekliptik ve enlem halkası, dioptralar."""
    with egik(m, 90, 'X'): halka(m, 2.10, .11, .045, 'derece')
    halka(m, 2.045, .10, .045, 'derece')
    with egik(m, 23.5, 'X'):
        halka(m, 1.985, .13, .05, 'derece')
        with egik(m, 90, 'Y'): halka(m, 1.90, .09, .04, 'derece'); 
        with m.at(0, 0, 0, 0):
            with egik(m, 58, 'Y'):
                cubuk(m, (0, 0, -1.84), (0, 0, 1.84), .07, .03, 'pirinc')
                for s in (-1, 1): m.kutu(0, 0, s * 1.45 - .06, .16, .16, .12, 'pirinc', alt=True)
    m.boru([(0, 0, -2.2), (0, 0, -1.9)], .03, 'pirinc', 8); m.boru([(0, 0, 1.9), (0, 0, 2.2)], .03, 'pirinc', 8)
    m.torna([(.0, -.14), (.10, -.10), (.14, 0), (.10, .10), (0, .14)], 14, 'pirinc')
def libne(m):
    """Duvar kadranı (libne): meridyen düzleminde taş duvar, doğu yüzünde pirinç dereceli çeyrek yay. Yerel ön yüz −Y."""
    W, H, T, Rk = 5.0, 5.1, .7, 3.75; m.box(-W / 2, 0, 0, W / 2, T, H, 'sivali', ust=False); m.box(-W / 2 - .12, -.12, 0, W / 2 + .12, T + .12, .35, 'dis'); m.box(-W / 2 - .10, -.10, H, W / 2 + .10, T + .10, H + .16, 'sutun', alt=True); m.box(-W / 2 - .04, -.04, H + .16, W / 2 + .04, T + .04, H + .26, 'kursun')
    cx, cz = W / 2 - .45, H - .45; n = 32 if m.lod == 0 else 12; P = lambda r, i, y: (cx - r * cos(pi / 2 * i / n), y, cz - r * sin(pi / 2 * i / n))
    for r0, r1, mt, y in ((Rk - .24, Rk, 'derece', -.05), (Rk - .52, Rk - .40, 'ceviz', -.03), (Rk, Rk + .07, 'ceviz', -.07)):
        for i in range(n):
            s0, s1 = r1 * pi / 2 * i / n, r1 * pi / 2 * (i + 1) / n; m.poly([P(r0, i, y), P(r1, i, y), P(r1, i + 1, y), P(r0, i + 1, y)], mt, [(s0, 0), (s0, .1 if mt == 'derece' else r1 - r0), (s1, .1 if mt == 'derece' else r1 - r0), (s1, 0)])
            m.poly([P(r1, i, y), P(r1, i, 0), P(r1, i + 1, 0), P(r1, i + 1, y)], mt); m.poly([P(r0, i, 0), P(r0, i, y), P(r0, i + 1, y), P(r0, i + 1, 0)], mt)
    for a in (0, 90): t = radians(a); cubuk(m, (cx, -.05, cz), (cx - (Rk - .05) * cos(t), -.05, cz - (Rk - .05) * sin(t)), .11, .06, 'ceviz')
    t = radians(37); cubuk(m, (cx + .3 * cos(t), -.13, cz + .3 * sin(t)), (cx - (Rk + .12) * cos(t), -.13, cz - (Rk + .12) * sin(t)), .09, .05, 'pirinc')                                                             # idare (alidat)
    for q in (.5, Rk - .3): m.kutu(cx - q * cos(t), -.20, cz - q * sin(t) - .07, .12, .10, .16, 'pirinc', alt=True)
    with m.at(cx, -.17, cz):
        with egik(m, 90, 'X'): m.torna([(.13, -.06), (.13, .06), (.06, .08), (0, .08)], 14, 'pirinc')
    m.boru([(cx - .02, -.10, cz - .1), (cx - .02, -.10, .75)], .006, 'demir', 4); 
    with m.at(cx - .02, -.10, .60): m.torna([(0, 0), (.05, .06), (.04, .14), (0, .16)], 8, 'pirinc')
def subeteyn(m):
    """Zâtü'ş-şu'beteyn (paralaks cetveli): 4 m'lik dikme, tepeden menteşeli bakış cetveli ve altta kiriş cetveli."""
    m.kutu(0, 0, 0, 1.3, .9, .28, 'dis'); H = 4.15; cubuk(m, (0, 0, .28), (0, 0, H), .17, .15, 'mese'); 
    for s in (-1, 1): cubuk(m, (s * .55, 0, .30), (s * .05, 0, 1.5), .09, .08, 'mese'); cubuk(m, (0, s * .38, .30), (0, s * .05, 1.3), .08, .08, 'mese')
    A = (0, -.14, H - .1); L = 3.35; t = radians(34); B_ = (L * sin(t), -.14, H - .1 - L * cos(t)); C = (0, -.14, .72)
    cubuk(m, A, B_, .11, .05, 'mese'); cubuk(m, (C[0] - .1, -.19, C[2] - .02), (B_[0] + .25, -.19, B_[2] + (B_[2] - C[2]) * .1 + .0), .09, .04, 'mese')
    for q in (.35, L - .5): x, z = q * sin(t), H - .1 - q * cos(t); m.kutu(x, -.20, z - .06, .13, .10, .15, 'pirinc', alt=True)
    for p in (A, B_, C):
        with m.at(p[0], p[1] - .08, p[2]):
            with egik(m, 90, 'X'): m.torna([(.065, -.05), (.065, .05), (0, .06)], 10, 'pirinc')
    if m.lod == 0: [m.kutu(0, -.08, .8 + .1 * i, .13 if i % 5 == 0 else .08, .012, .012, 'pirinc') for i in range(32)]
def semt(m):
    """Zâtü's-semt ve'l-irtifâ: yatık semt halkası ve üstünde dönen iki çeyrek."""
    for i in range(6):
        with m.at(0, 0, 0, 60 * i): cubuk(m, (1.02, 0, 0), (.98, 0, .98), .10, .10, 'mese')
    with m.at(0, 0, .30): halka(m, 1.06, .09, .10, 'mese', 24)
    with m.at(0, 0, 1.02): halka(m, 1.20, .07, .20, 'derece', 48)
    cubuk(m, (0, 0, 0), (0, 0, 2.45), .10, .10, 'mese'); m.kutu(0, 0, 0, .5, .5, .14, 'dis'); n = 18 if m.lod == 0 else 8
    for r in (-28, 152):
        with m.at(0, 0, 1.12, r):
            P = lambda q, i, y: (q * cos(pi / 2 * i / n), y, q * sin(pi / 2 * i / n))
            for i in range(n):
                for y, s in ((-.025, 1), (.025, -1)): q = [P(1.02, i, y), P(1.16, i, y), P(1.16, i + 1, y), P(1.02, i + 1, y)]; s0, s1 = 1.16 * pi / 2 * i / n, 1.16 * pi / 2 * (i + 1) / n; uv = [(s0, 0), (s0, .1), (s1, .1), (s1, 0)]; m.poly(q if s > 0 else q[::-1], 'derece', uv if s > 0 else uv[::-1])
                m.poly([P(1.16, i, -.025), P(1.16, i, .025), P(1.16, i + 1, .025), P(1.16, i + 1, -.025)], 'pirinc'); m.poly([P(1.02, i, .025), P(1.02, i, -.025), P(1.02, i + 1, -.025), P(1.02, i + 1, .025)], 'pirinc')
            cubuk(m, (0, 0, .0), (1.14, 0, .0), .06, .05, 'pirinc'); t = radians(24 if r < 0 else 58); cubuk(m, (0, -.05, .02), (1.22 * cos(t), -.05, 1.22 * sin(t)), .06, .03, 'pirinc')
# ---------------------------------------------------------------- oda aletleri
MS = .48                                         # masa kotu
def masa(m):
    W, G = 5.8, 1.2; m.box(-W / 2, -G / 2, MS - .07, W / 2, G / 2, MS, 'ceviz', alt=True); m.box(-W / 2 - .02, -G / 2 - .02, MS - .055, W / 2 + .02, G / 2 + .02, MS - .035, 'altin')
    m.box(-W / 2 + .12, -G / 2 + .12, MS - .19, W / 2 - .12, G / 2 - .12, MS - .07, 'ceviz', ust=False)
    for x in (-W / 2 + .2, -W / 6, W / 6, W / 2 - .2):
        for y in (-G / 2 + .2, G / 2 - .2): 
            with m.at(x, y): m.torna([(.05, 0), (.075, .03), (.06, .08), (.045, .16), (.07, .24), (.075, .30)], 8, 'ceviz')
def kum_saati(m, x, y, z, s=1.):
    with m.at(x, y, z, 20, s):
        for q in (0, .30): m.torna([(.085, q), (.085, q + .02), (0, q + .02)], 8, 'ceviz'); 
        for k in range(4): a = pi / 4 + k * pi / 2; m.boru([(.07 * cos(a), .07 * sin(a), .02), (.07 * cos(a), .07 * sin(a), .30)], .007, 'ceviz', 5)
        m.torna([(.03, .02), (.055, .05), (.05, .10), (.008, .16), (.05, .22), (.055, .27), (.03, .30)], 12, 'cam2'); m.torna([(.05, .024), (.042, .05), (0, .075)], 10, 'kum')
def samdan(m, x, y, z, h=.30, s=1.):
    with m.at(x, y, z, 0, s): m.torna([(.09, 0), (.095, .012), (.04, .035), (.022, .06), (.03, h * .4), (.018, h * .5), (.03, h * .85), (.055, h * .92), (.055, h * .96), (.02, h), (0, h)], 12, 'pirinc', sade=.01); m.torna([(.016, h), (.015, h + .16), (0, h + .165)], 8, 'mum')
def hokka(m, x, y, z, mt='mavi-sir'):
    with m.at(x, y, z): m.torna([(.02, 0), (.045, .02), (.05, .05), (.025, .08), (.022, .10), (.034, .115), (.026, .11), (.02, .09)], 10, mt, sade=.004)
def yaprak(m, x, y, z, w, h, k, rot=0):
    with m.at(x, y, z, rot): m.poly([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], 'kagit4', [q4(k, 0, 0), q4(k, 1, 0), q4(k, 1, 1), q4(k, 0, 1)])
def rubu_(m, r=.30, kal=.012):                   # rub'u tahtası: yatık (z yukarı), dik köşe (0, 0)
    n = 10; P = [(0, 0)] + [(r * cos(pi / 2 * i / n), r * sin(pi / 2 * i / n)) for i in range(n + 1)]; m.prizma(P, 0, kal, 'mese'); K = lambda q, i: (q * cos(pi / 2 * i / n), q * sin(pi / 2 * i / n), kal + .002)
    for a, b in ((.97, .86), (.70, .67), (.50, .47), (.30, .27)): [m.poly([K(r * b, i), K(r * a, i), K(r * a, i + 1), K(r * b, i + 1)], 'derece', [(r * i * .157, 0), (r * i * .157, .1), (r * (i + 1) * .157, .1), (r * (i + 1) * .157, 0)]) for i in range(n)]
def kucuk_kure(m, x, y, z, R=.15):
    with m.at(x, y, z):
        m.torna([(.075, 0), (.08, .012), (.03, .03), (.015, .06), (.022, .09), (.012, .13)], 10, 'pirinc')
        with m.at(0, 0, .14 + R): 
            halka(m, R * 1.12, .008, .022, 'pirinc', 28)
            for a, e in ((90, 'X'), (90, 'Y'), (24, 'X'), (0, 'X')):
                with egik(m, a, e): halka(m, R, .016, .006, 'pirinc', 28)
            m.torna([(0, -.03), (.028, 0), (0, .03)], 8, 'mavi-sir')
def pergel_(m, L=.26, a=16):
    for s in (-1, 1): t = radians(a * s); cubuk(m, (0, 0, 0), (L * sin(t), 0, -L * cos(t)), .012, .008, 'pirinc')
    m.torna([(.014, -.012), (.018, 0), (.012, .02), (0, .03)], 8, 'pirinc')
def usturlap_(m, r=.125):                        # yüzü −Y; askı halkası tepede (0, 0, 0)
    c = -r - .05; n = 20
    for y, s, k in ((-.006, 1, 3), (.006, -1, 3)): P = [(r * cos(2 * pi * i / n), y, c + r * sin(2 * pi * i / n)) for i in range(n)]; uv = [q4(k, .5 + .5 * p[0] / r, .5 + .5 * (p[2] - c) / r) for p in P]; m.poly(P if s > 0 else P[::-1], 'kadran', uv if s > 0 else uv[::-1])
    with m.at(0, 0, c): 
        with egik(m, 90, 'X'): halka(m, r + .004, .016, .008, 'pirinc', n)
    m.poly([(-.03, -.006, c + r), (.03, -.006, c + r), (0, -.006, c + r + .05)], 'pirinc'); m.poly([(.03, .006, c + r), (-.03, .006, c + r), (0, .006, c + r + .05)], 'pirinc')
def saat_kutusu(m, s=1.):
    """Mekanik saat: demir/pirinç gövde, önde üç kadran (saat, dakika, saniye), yanda çarklar, tepede çan. Ön −Y."""
    W, G, H = .62, .46, 1.02
    for x in (-W / 2, W / 2):
        for y in (-G / 2, G / 2): m.kutu(x, y, 0, .055, .055, H, 'pirinc'); m.torna([(.0, 0)], 3, 'pirinc') if False else None; m.kutu(x, y, H + .06, .075, .075, .05, 'pirinc')
    for z in (.02, H): m.box(-W / 2 - .05, -G / 2 - .05, z, W / 2 + .05, G / 2 + .05, z + .06, 'ceviz', alt=True)
    m.box(-W / 2 + .03, -G / 2 + .02, .08, W / 2 - .03, G / 2 - .02, H, 'siyah', ust=False)
    def kadran_(x, z, r, k):
        n = 24; y = -G / 2 - .012; P = [(x + r * cos(2 * pi * i / n), y, z + r * sin(2 * pi * i / n)) for i in range(n)]; m.poly(P, 'kadran', [q4(k, .5 + .47 * cos(2 * pi * i / n), .5 + .47 * sin(2 * pi * i / n)) for i in range(n)])
        with m.at(x, y - .004, z):
            with egik(m, 90, 'X'): halka(m, r + .014, .024, .02, 'pirinc', n)
    m.poly([(-W / 2 + .02, -G / 2, .08), (W / 2 - .02, -G / 2, .08), (W / 2 - .02, -G / 2, H), (-W / 2 + .02, -G / 2, H)], 'mavi-sir')
    kadran_(0, .66, .23, 0); kadran_(-.15, .25, .12, 1); kadran_(.15, .25, .12, 2); cubuk(m, (0, -G / 2 - .025, .66), (.10, -G / 2 - .025, .80), .014, .006, 'siyah'); cubuk(m, (-.15, -G / 2 - .025, .25), (-.21, -G / 2 - .025, .31), .010, .006, 'siyah')
    for s_ in (-1, 1):                              # yan çarklar
        for y, z, r in ((-.06, .62, .15), (.08, .40, .11), (-.05, .24, .09)):
            with m.at(s_ * (W / 2 + .002), y, z):
                with egik(m, 90, 'Y'): halka(m, r, .014, .03, 'pirinc', 24); [cubuk(m, (r * cos(q) * .95, r * sin(q) * .95, 0), (-r * cos(q) * .95, -r * sin(q) * .95, 0), .012, .01, 'pirinc') for q in (0, pi / 3, 2 * pi / 3)]
    with m.at(0, 0, H + .06): 
        for q in (45, 135): 
            with m.at(0, 0, 0, q): m.boru([(-.36, 0, 0), (-.24, 0, .22), (0, 0, .34), (.24, 0, .22), (.36, 0, 0)], .014, 'pirinc', 5)
        m.torna([(.15, .08), (.145, .12), (.11, .20), (.05, .25), (0, .26)], 16, 'pirinc'); m.torna([(.02, .33), (.03, .37), (0, .45)], 8, 'altin')
def saat(m):
    m.box(-.46, -.36, 0, .46, .36, .72, 'pembe', ust=False); m.box(-.50, -.40, .72, .50, .40, .80, 'sutun', alt=True); m.box(-.50, -.40, 0, .50, .40, .10, 'sutun')
    with m.at(0, 0, .80): saat_kutusu(m)
    m.boru([(.2, .26, .8), (.2, .38, .7), (.2, .385, .25)], .008, 'keten', 4)
def ibre(m): cubuk(m, (0, 0, -.03), (0, 0, .10), .010, .005, 'siyah'); m.kutu(0, 0, -.012, .024, .012, .024, 'altin')       # saniye ibresi: merkez (0, 0, 0), yüzü −Y
def kure(m):
    """Yer küresi: ahşap kaide, dikme, pirinç meridyen halkası; küre çapı 1 m."""
    m.box(-.46, -.40, 0, .46, .40, .40, 'mese'); m.box(-.49, -.43, .36, .49, .43, .41, 'ceviz', alt=True); m.torna([(.09, .41), (.10, .45), (.05, .50), (.045, .66), (.07, .70)], 10, 'pirinc'); c = 1.26; R = .50
    with m.at(0, 0, c):
        with egik(m, 90, 'X'): halka(m, .565, .06, .035, 'derece', 48)
        with m.at(0, 0, 0, 55), egik(m, -20, 'Y'):
            nu, nv = (32, 16) if m.lod == 0 else (14, 8); P = lambda i, j: (R * cos(-pi / 2 + pi * j / nv) * cos(2 * pi * i / nu), R * cos(-pi / 2 + pi * j / nv) * sin(2 * pi * i / nu), R * sin(-pi / 2 + pi * j / nv))
            for i in range(nu):
                for j in range(nv):
                    q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; q = q[1:] if j == 0 and False else q; q = [q[0], q[2], q[3]] if j == 0 else [q[0], q[1], q[2]] if j == nv - 1 else q; m.poly([P(a, b) for a, b in q], 'dunya', [(a / nu, b / nv) for a, b in q])
            m.boru([(0, 0, -.56), (0, 0, -.49)], .014, 'pirinc', 6); m.boru([(0, 0, .49), (0, 0, .56)], .014, 'pirinc', 6)
def masa_ustu(m):
    """Uzun masanın üstündekiler (z = 0 masa yüzü): minyatürdeki sırayla kitap, pergel, küre, kum saati, gönyeler, cetveller, hokkalar, kâğıtlar."""
    R = random.Random(3); yaprak(m, -1.75, .10, .003, .56, .42, 1, 4); yaprak(m, -.2, -.32, .003, .34, .46, 0, 12); yaprak(m, -.52, -.28, .005, .32, .44, 2, -9); yaprak(m, 1.15, .22, .003, .50, .38, 0, -6); yaprak(m, 2.05, -.25, .003, .36, .48, 3, 15); yaprak(m, -2.35, -.3, .003, .34, .46, 3, 80)
    for x, y, w, d, h, c, r in ((-2.55, .22, .24, .32, .05, 0, 25), (-2.53, .23, .22, .30, .045, 2, 32), (2.55, .30, .24, .32, .055, 5, -12), (2.54, .29, .23, .30, .04, 1, -4), (2.55, .30, .20, .27, .05, 4, 6), (.72, -.38, .22, .30, .05, 0, 70)): kitap(m, x, y, {(-2.53, .23): .051, (2.54, .29): .056, (2.55, .30): .0 if c == 5 else .097}.get((x, y), 0), w, d, h, c, r)
    kucuk_kure(m, -.95, .08, 0, .17); kum_saati(m, -.42, .22, 0, 1.); samdan(m, .30, .10, 0); samdan(m, -2.05, .38, 0); samdan(m, 2.15, .10, 0); hokka(m, -1.35, -.18, 0); hokka(m, .02, -.02, 0, 'cam2'); hokka(m, 1.62, -.05, 0)
    with m.at(.85, .05, 0, 30): rubu_(m, .27)
    with m.at(1.50, -.42, 0, 150): rubu_(m, .20)
    with m.at(-1.75, -.32, .02, 40):
        with egik(m, 88, 'X'): pergel_(m, .34, 14)
    for x, y, r, L in ((-1.05, -.40, 8, .62), (1.55, .45, -4, .70), (-.1, .45, 2, .55)):
        with m.at(x, y, 0, r): m.box(-L / 2, -.018, 0, L / 2, .018, .010, 'mese'); m.box(-L / 2, .010, .0101, L / 2, .018, .0115, 'pirinc')
    for x, y, r, s in ((.50, .42, 20, .2), (2.35, -.02, 200, .17)):                         # gönye
        with m.at(x, y, 0, r): m.prizma([(0, 0), (s, 0), (0, s)], 0, .01, 'pirinc')
    with m.at(-2.2, .02, .012, 30): 
        with egik(m, 90, 'X'): usturlap_(m, .13)
def cekmece(m):
    """Kâtibin alçak çalışma sandığı."""
    m.box(-.52, -.26, 0, .52, .26, .32, 'mese'); m.box(-.55, -.29, .32, .55, .29, .35, 'ceviz', alt=True); m.box(-.30, -.275, .09, .30, -.262, .24, 'ceviz', alt=True); m.kutu(0, -.29, .15, .05, .03, .03, 'pirinc', alt=True); yaprak(m, -.12, -.02, .353, .30, .40, 3, 88); yaprak(m, .26, .04, .353, .24, .34, 0, 80); hokka(m, -.42, .12, .35); kitap(m, .40, -.10, .35, .18, .24, .05, 0, 85)
def yer_kagit(m): yaprak(m, 0, 0, .004, .44, .60, 1, 0); yaprak(m, .42, .12, .005, .34, .46, 2, 22); kitap(m, -.42, .10, 0, .24, .32, .06, 1, 15); kitap(m, -.42, .11, .061, .22, .30, .05, 3, 4)
def minderli(m): minder(m, -.44, -.42, .44, .42, 0, .10, 'minder')
def minderli2(m): minder(m, -.44, -.42, .44, .42, 0, .10, 'minder2')
def buyuk_pergel(m):
    """Minyatürde iki kişinin tuttuğu, tepeden birleşen üç çubuklu büyük ölçü aleti (boy 2 m)."""
    H = 1.95
    for x, y in ((-.78, 0), (.82, 0)): cubuk(m, (0, 0, H), (x, y, 0), .055, .035, 'mese')
    cubuk(m, (0, .0, H - .05), (.02, .0, .25), .05, .03, 'mese'); m.torna([(.05, H - .05), (.055, H), (.03, H + .05), (0, H + .06)], 10, 'pirinc')
    if m.lod == 0: [m.kutu(-.78 * (1 - q), -.022, H * q - .01, .05, .008, .012, 'pirinc') for q in [i / 20 for i in range(2, 19)]]; [m.kutu(.82 * (1 - q), -.022, H * q - .01, .05, .008, .012, 'pirinc') for q in [i / 20 for i in range(2, 19)]]
def ayakli_samdan(m): m.torna([(.24, 0), (.25, .03), (.10, .07), (.045, .14), (.035, .45), (.06, .50), (.035, .55), (.03, .95), (.05, 1.0), (.13, 1.04), (.13, 1.07), (.04, 1.09), (0, 1.09)], 16, 'pirinc', sade=.02); m.torna([(.036, 1.09), (.034, 1.42), (0, 1.43)], 10, 'mum')
def fener_dikme(m):
    """Terasta demir ayaklı fener; ışık z = 1,72."""
    for k in range(3): 
        with m.at(0, 0, 0, 120 * k): m.boru([(.26, 0, 0), (.04, 0, .30)], .012, 'demir', 5)
    m.boru([(0, 0, .2), (0, 0, 1.52)], .016, 'demir', 6); m.torna([(.13, 1.52), (.14, 1.54), (0, 1.54)], 8, 'demir'); m.torna([(.15, 1.90), (.07, 2.02), (.02, 2.08), (0, 2.12)], 8, 'pirinc'); m.torna([(0, 1.90), (.15, 1.90)], 8, 'pirinc')
    for k in range(6): a = k * pi / 3; m.boru([(.12 * cos(a), .12 * sin(a), 1.54), (.12 * cos(a), .12 * sin(a), 1.90)], .006, 'demir', 4)
    m.torna([(.03, 1.54), (.028, 1.68), (0, 1.69)], 8, 'mum')
def kandil_u(m):
    """Uzun zincirli cam kandil: askı noktası z = 0 (tavan), alev z ≈ -3,14."""
    m.boru([(0, 0, 0), (0, 0, -1.75)], .007, 'demir', 4)
    with m.at(0, 0, -1.75, 0, 1.15): kandil(m)
def usturlap_el(m): usturlap_(m, .15)
def rubu_el(m):                                  # elde tutulan rub'u tahtası: düzlemi XZ, dik köşe yukarıda
    with m.at(0, 0, 0):
        with egik(m, 90, 'X'):
            with m.at(-.10, .06, 0, -90): rubu_(m, .32)
def pergel_el(m): 
    with m.at(0, 0, .02): pergel_(m, .26, 15)
def kalem_el(m): cubuk(m, (0, 0, -.09), (.015, 0, .11), .008, .008, 'ceviz')
G = lambda p, h, a=55: {'ic': (p, h, a)}
uret(__file__, [dict(id=i, ad=f'Rasathane, {a}', kur=bas(f), butce=b, gorus=g) for i, a, f, b, g in (
    ('oda', 'gözlem odası', oda, (9000, 4000, 2000), G((5.2, 7.0, 2.0), (-2.6, -1.5, 2.1), 66)), ('dis', 'dış yapı', dis, (6000, 2000, 900), G((3, -15, 2.2), (0, 0, 3.4), 60)), ('teras', 'teras', teras, (900, 700, 500), G((14, -26, 8), (0, -7, 0), 50)),
    ('raf-2', 'kitap rafı', lambda m: raf_acik(m, 2.5, 2.4, 2, 2, random.Random(5)), (9000, 800, 300), G((.8, -2.6, 1.4), (0, 0, 1.2), 55)), ('raf-3', 'uzun kitap rafı', lambda m: raf_acik(m, 3.4, 3.0, 3, 3, random.Random(11), .92), (14000, 1200, 500), G((.8, -3.6, 1.6), (0, 0, 1.5), 55)),
    ('iskele', 'halkalı küre, iskelet', iskele, (4200, 2200, 900), G((4.6, -7.2, 1.7), (0, 0, 2.6), 52)), ('halka-ic', 'halkalı küre, dönen takım', halka_ic, (3400, 1600, 700), G((3, -6, .6), (0, 0, 0), 45)), ('libne', 'duvar kadranı', libne, (2400, 1100, 400), G((2, -7.5, 1.7), (0, 0, 2.6), 52)),
    ('subeteyn', 'paralaks cetveli', subeteyn, (1600, 600, 300), G((1.6, -5.2, 1.7), (.6, 0, 2.1), 52)), ('semt', 'semt ve irtifa aleti', semt, (3200, 1400, 600), G((1.4, -3.2, 1.7), (0, 0, 1.2), 52)), ('masa', 'uzun masa', masa, (900, 500, 200), G((2.2, -2.8, 1.7), (0, 0, .3), 60)),
    ('masa-ustu', 'masadaki aletler', masa_ustu, (14000, 6000, 2000), G((.2, -2.1, 1.25), (-.1, 0, 0), 66)), ('saat', 'mekanik saat', saat, (3200, 1600, 600), G((.9, -1.9, 1.6), (0, 0, 1.2), 52)), ('ibre', 'saniye ibresi', ibre, (40, 40, 40), None), ('kure', 'yer küresi', kure, (2600, 1000, 400), G((.7, -2.3, 1.4), (0, 0, .95), 50)),
    ('cekmece', 'kâtip sandığı', cekmece, (400, 300, 200), G((.5, -1.2, 1.2), (0, 0, .2), 50)), ('yer-kagit', 'yerdeki kâğıtlar', yer_kagit, (100, 100, 100), None), ('minder-a', 'minder', minderli, (400, 100, 60), None), ('minder-b', 'minder', minderli2, (400, 100, 60), None), ('buyuk-pergel', 'üç çubuklu alet', buyuk_pergel, (900, 200, 100), G((.6, -3, 1.4), (0, 0, 1), 50)),
    ('ayakli-samdan', 'ayaklı şamdan', ayakli_samdan, (900, 400, 200), None), ('fener-dikme', 'teras feneri', fener_dikme, (900, 400, 200), None), ('kandil', 'asma kandil', kandil_u, (900, 400, 200), None), ('hali', 'yer halısı', yayma, (20, 20, 20), None),
    ('usturlap-el', 'elde usturlap', usturlap_el, (400, 300, 200), G((.2, -.7, .0), (0, 0, -.18), 45)), ('rubu-el', 'elde rub’u tahtası', rubu_el, (300, 250, 200), G((.2, -.9, .1), (0, 0, 0), 45)), ('pergel-el', 'elde pergel', pergel_el, (120, 100, 80), None), ('kalem-el', 'elde kalem', kalem_el, (30, 30, 30), None))])
