"""Kariye mozaiklerinin dokuları (doku/*.png). Kaynak: kaynak/ (hepsi serbest)
  chora1.jpg       güney kubbe ve pandantifleri: "Saint Savior in Chora @ Istanbul", Guilhem Vellut, CC BY 2.0 (Wikimedia Commons)
  pantokrator.jpg  güney kubbenin göbeği: "Pantocrator de l'ésonarthex", CC BY 3.0 (Wikimedia Commons)
  36xx/37xx.jpg    Sébah & Joaillier, 1892, "Mosquée Kârié" dizisi, Library of Congress ppmsca-03679…03732 (kamu malı); siyah beyaz, burada renklendirildi (renk temsilî)
  parek-kubbe.jpg  Abdullah Frères, 1880-93, Library of Congress (kamu malı)
Yarım kalan yerler: mozaik → harca çizilmiş, boyanmış alt resim (Bizans ustaları taşı boyalı yaş harca dizerdi) → düz kaba sıva."""
from PIL import Image
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter as gf, map_coordinates
K = Path(__file__).parent; KY, CK = K / 'kaynak', K / 'doku'; N = 1024
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def oku(ad): return np.asarray(Image.open(KY / ad).convert('RGB'), float) / 255
def bulanik(c, s): return np.stack([gf(c[..., i], s) for i in range(3)], -1)
def ramp(L, renk):
    x = np.linspace(0, 1, len(renk)); C = np.array([rgb(r) for r in renk]); return np.stack([np.interp(L, x, C[:, i]) for i in range(3)], -1)
def gur(h, w, s, seed): n = gf(np.random.default_rng(seed).standard_normal((h, w)), s, mode='wrap'); return n / n.std()
def duz(c, s=70, k=.75):
    """Aydınlatmayı düzler, kontrastı açar (0..1 gri)."""
    g = c.mean(-1); b = gf(g, s, mode='nearest'); g = g / (b ** k) ; lo, hi = np.percentile(g, (2, 98.5)); return np.clip((g - lo) / (hi - lo), 0, 1)
ALTIN = ['#1E1206', '#6E4715', '#B07F27', '#D8AC4C', '#F6E6B4']; MAVI = ['#0B1226', '#22355F', '#4A6690', '#9FB2C6', '#E6E8E4']; FIL = ['#3A2E22', '#8A7A64', '#C2B396', '#E4D9BE', '#F6F0DF']
KIR = ['#1E0A0A', '#5E1B1C', '#94383040'[:7], '#C98A70', '#F0DCC4']; YES = ['#0C1810', '#26402C', '#4E6E48', '#9FA878', '#E6DFB4']; TEN = ['#2A150C', '#7E4E34', '#C08E68', '#E2BC94', '#F6E4CC']
TK = ['#2A0F10', '#7A2022', '#B8685A', '#EADFC6', '#FBF6E8']; TOP = ['#2A120C', '#7C4630', '#B27C5A', '#DDB794', '#F4E4CC']
def boya(L, bolge=(), seed=1, es=(.50, .60, .74, .86), kayip=(.64, .74)):
    """Ortokromatik filmde altın ve kırmızı koyu, mavi ve beyaz açık çıkar: renk buna göre geri verilir; bölgelerde elle seçilmiş rampa."""
    h, w = L.shape; b = gf(L, 3.2); a, c, d, e = es; wm = ss(b, a, c) * (1 - ss(b, d, e)); wf = ss(b, d, e); n = ss(gur(h, w, 34, seed), .6, 1.2)[..., None]; n2 = ss(gur(h, w, 34, seed + 1), 1., 1.5)[..., None]
    G = ramp(np.clip(L * .95 + .06, 0, 1), ALTIN); B = ramp(L, MAVI) * (1 - n) + ramp(L, KIR if seed % 2 else TOP) * n; B = B * (1 - n2) + ramp(L, YES) * n2; c = G * (1 - wm - wf)[..., None] + B * wm[..., None] + ramp(L, FIL) * wf[..., None]
    yy, xx = np.indices((h, w)); c = c * .8 + c.mean(-1)[..., None] * rgb('#F2E2C4') * .2; k = ss(gf(L, 9), *kayip)[..., None]; c = c * (1 - k) + (siva(h, w, seed + 20) * .8 + L[..., None] * .2) * k                       # bugün sıvası görünen yerler
    for P, r, g in bolge:
        from PIL import ImageDraw
        im = Image.new('L', (w, h)); d = ImageDraw.Draw(im); (d.ellipse(P, fill=255) if len(P) == 4 and not isinstance(P[0], tuple) else d.polygon(P, fill=255)); m = gf(np.asarray(im, float) / 255, 3)[..., None] * g; c = c * (1 - m) + ramp(np.clip(L * 1.05 + .04, 0, 1), r) * m
    return np.clip(c, 0, 1)
def siva(h, w, seed=5, renk='#CFC2A6'): return np.clip(rgb(renk) * (1 + .055 * gur(h, w, 26, seed) + .035 * gur(h, w, 2.2, seed + 1))[..., None], 0, 1)
def centik(h, w, seed=9, ara=17, renk='#C0B294'):
    """İlk kat sıva: son kat tutunsun diye mala ucuyla balık sırtı çentiklenmiş."""
    c = siva(h, w, seed, renk); yy, xx = np.indices((h, w)); k = (xx // ara) % 2 == 0; u = xx % ara; v = (yy + np.where(k, u, ara - u) * .8 + 3 * gur(h, w, 9, seed + 3)) % (ara * .62); m = (1 - ss(np.abs(v - ara * .3), 1., 2.2)) * ss(u, 2, 4) * (1 - ss(u, ara - 4, ara - 2)); return c * (1 - .30 * m)[..., None]
def altresim(c, seed=5):
    """Yaş harçta boyalı ön resim: soluk renk alanları, aşı kırmızısı çizgi."""
    h, w = c.shape[:2]; g = c.mean(-1); s = siva(h, w, seed); r = bulanik(c, 5); alt = (r[..., 0] - r[..., 2] > .22)[..., None] * 1.; alt = np.repeat(gf(alt[..., 0], 4)[..., None], 3, 2)
    f = r * .55 + .45 * s; f = f * (1 - alt) + (s * .5 + rgb('#C8A05C') * .5) * alt; cz = np.clip((gf(g, 5) - gf(g, 1.5)) * 9 - .16, 0, 1)[..., None]; k = (.62 + .1 * gur(h, w, 14, seed + 4))[..., None]; o = s * (1 - k) + f * k; return np.clip(o * (1 - cz * .8) + rgb('#7E3A24') * cz * .8, 0, 1)
def tane(c, m, seed=3, hucre=6):
    """Maskenin kenarını taş taneleriyle tırtıklar: m 0..1 (1 = mozaik)."""
    h, w = m.shape; r = np.random.default_rng(seed).random((h // hucre + 2, w // hucre + 2)); yy, xx = np.indices((h, w)); return (m + (r[yy // hucre, xx // hucre] - .5) * .5 > .5) * 1.
def yarim(c, m1, m2=None, seed=3, ara=17):
    """m1: mozaik bitmiş; m2: boyalı harç var (yoksa kaba sıva)."""
    h, w = c.shape[:2]; a = tane(c, m1, seed)[..., None]; A = altresim(c, seed); golge = gf(a[..., 0], 5)[..., None]; A = A * (1 - .25 * golge * (1 - a))
    if m2 is not None: b = ss(m2 + .05 * gur(h, w, 7, seed + 2), .44, .56)[..., None]; C = centik(h, w, seed + 7, ara); kn = (np.abs(m2 + .05 * gur(h, w, 7, seed + 2) - .48) < .02)[..., None]; A = np.where(kn, A * .7, A * b + C * (1 - b))
    return c * a + A * (1 - a)
def tuval(c, cx, cy, S, kenar=130):
    """Merkez (cx, cy), yarı en S pikselle kare tuval; resmin dışı aynalanıp altına karışır."""
    q = np.linspace(-S, S, N); X, Y = np.meshgrid(cx + q, cy + q); h, w = c.shape[:2]; o = np.stack([map_coordinates(gf(c[..., i], max(0, S / N - .5) * .6), [Y, X], order=1, mode='mirror') for i in range(3)], -1)
    d = np.maximum(np.maximum(-X, X - w + 1), np.maximum(-Y, Y - h + 1)); k = ss(d, 0, kenar)[..., None]; g = ramp(np.clip(.52 + .13 * gur(N, N, 1.1, 3) + .05 * gur(N, N, 40, 4), 0, 1), ALTIN); return o * (1 - k) + g * k, X, Y
def yaz(ad, c, gen=N, yuk=N): Image.fromarray((np.clip(c, 0, 1) * 255).astype('uint8')).resize((gen, yuk), Image.LANCZOS).save(CK / f'{ad}.png')
def kirp(c, x0, y0, x1, y1):                         # oranla (0..1) kırpar, 1024 kareye çeker
    h, w = c.shape[:2]; X, Y = np.meshgrid(np.linspace(x0 * w, x1 * w, N), np.linspace(y0 * h, y1 * h, N)); return np.stack([map_coordinates(c[..., i], [Y, X], order=1, mode='nearest') for i in range(3)], -1)

if __name__ == '__main__':
    CK.mkdir(exist_ok=True); yy, xx = np.indices((N, N)) / (N - 1.)
    # --- güney kubbe: renkli fotoğraf; kuzeybatıda altı dilim yarım
    c = oku('chora1.jpg'); c = np.clip((c - .02) * 1.28, 0, 1) ** .84; cx, cy = 643, 477
    P = oku('pantokrator.jpg'); h, w = c.shape[:2]                                # göbek: yakın çekilmiş ikinci fotoğraf
    k, X, Y = tuval(c, cx, cy, 432, 60); r = np.hypot(X - 643, Y - 468); an = np.degrees(np.arctan2(468 - Y, X - 643)) % 360
    q = 640 / 78.; px, py = 638 + (X - 643) * q * .985, 622 + (Y - 466) * q * .985; g = np.stack([map_coordinates(gf(np.clip(P[..., i] * 1.12, 0, 1), 3), [py, px], order=1, mode='nearest') for i in range(3)], -1); t = (1 - ss(r, 70, 77))[..., None]; k = k * (1 - t) + g * t
    kayip = ss(an, 300, 306) * (1 - ss(an, 342, 348)) * ss(r, 84, 92) * (1 - ss(r, 385, 392)); da = 60.; a2 = np.radians(an + da); X2, Y2 = 643 + r * np.cos(a2), 468 - r * np.sin(a2); e = np.stack([map_coordinates(c[..., i], [Y2, X2], order=1, mode='mirror') for i in range(3)], -1); k = k * (1 - kayip[..., None]) + e * kayip[..., None]     # bugünkü kayıp yerine komşu dilimler
    dil = ss(np.abs(((an - 146 + 180) % 360) - 180), 52, 44); m1 = 1 - dil * ss(r, 118, 150) + .0; m2 = 1 - dil * ss(r, 262, 300) * ss(np.abs(((an - 160 + 180) % 360) - 180), 40, 32); yaz('g-kubbe', yarim(k, np.clip(m1, 0, 1), m2, 3, 26))
    p, X, Y = tuval(c, cx, cy, 760, 120); yaz('g-pand', p)
    # --- orta tonozlar
    L = duz(oku('3702.jpg')[14:-14, 14:-14]); v = boya(L, [((455, 290, 640, 470), KIR, .55)], 4); t, X, Y = tuval(v, 550, 386, 760); u = (Y - 386) / 400 + .25 * (X - 550) / 400; yaz('o1-tonoz', yarim(t, 1 - ss(u, .30, .42), 1 - ss(u + .1 * np.sin(X / 90), .92, 1.04), 5))
    L = duz(oku('3700.jpg')[14:-14, 14:-14]); v = boya(L, (), 7); t, X, Y = tuval(v, 575, 386, 760); u = -(X - 575) / 400 - .2 * (Y - 386) / 400; yaz('o2-tonoz', yarim(t, 1 - ss(u, -.18, -.06), 1 - ss(u, .52, .64), 7))
    # --- kuzey kubbe
    L = duz(oku('3705.jpg')[14:-14, 14:-14], 90, .6); v = boya(L, (), 11, (.62, .72, .84, .95)); t, X, Y = tuval(v, 517, 402, 440, 60); r = np.hypot((X - 517) / 1.0, (Y - 402) / .92); an = np.degrees(np.arctan2(402 - Y, X - 517)) % 360; di = ss(np.abs(((an - 200 + 180) % 360) - 180), 84, 74); yaz('k-kubbe', yarim(t, np.clip(1 - di * ss(r, 105, 130), 0, 1), 1 - di * ss(r, 210, 240) * ss(np.abs(((an - 180 + 180) % 360) - 180), 52, 42), 9, 26))
    # --- alınlıklar (kutu: en 2b, boy: korniş üstünden kemer tepesine)
    s = 1024 / 516.; Q = lambda *p: [(a * s, b * s) for a, b in p]; E = lambda a, b, c, d: (a * s, b * s, c * s, d * s)
    L = duz(oku('3695.jpg'), 60, .9); B = [(Q((205, 185), (345, 185), (350, 330), (200, 330)), TOP, .75), (Q((232, 118), (262, 100), (300, 115), (320, 185), (314, 215), (300, 296), (248, 304), (212, 290), (222, 230), (240, 200), (222, 160)), MAVI, .92), (Q((226, 140), (252, 128), (262, 190), (228, 205)), TOP, .6), (E(252, 56, 286, 104), TEN, .9), (E(236, 44, 304, 114), ALTIN, .35), (E(244, 118, 268, 150), TEN, .8),
         (Q((76, 204), (140, 186), (170, 230), (190, 326), (96, 332), (66, 296)), YES, .9), (Q((102, 128), (152, 116), (168, 160), (154, 186), (120, 190), (100, 160)), TK, .95), (E(126, 166, 156, 208), TEN, .85), (Q((143, 214), (170, 204), (196, 214), (196, 272), (146, 272)), KIR, .75), (Q((190, 318), (345, 318), (345, 332), (190, 332)), KIR, .6), (Q((20, 332), (500, 332), (500, 366), (20, 366)), MAVI, .8), (Q((0, 0), (30, 0), (60, 60), (30, 200), (34, 330), (0, 330)), MAVI, .7), (Q((516, 0), (470, 60), (492, 200), (490, 330), (516, 330)), MAVI, .7)]
    v = kirp(boya(L, B, 2, (.72, .80, .93, .99)), .075, .075, .945, .905); yaz('o1-dogu', yarim(v, np.clip(1 - ss(xx + .16 * yy + .03 * np.sin(yy * 19), .80, .84), 0, 1), 1 - ss(xx + .10 * yy, 1.02, 1.05), 4))
    for ad, no, kt, st, ks in (('o2-dogu', '3696', (.04, .06, .96, .815), 6, None), ('o2-bati', '3697', (.0, .03, .985, .92), 9, (1, .60)), ('d-dogu', '3683', (.02, .16, .99, .985), 10, None), ('d-bati', '3681', (.08, .14, .92, .965), 12, (0, .5)), ('d-isa', '3679', (.03, .13, .97, .93), 13, None)):
        v = kirp(boya(duz(oku(no + '.jpg'), 60, .85), (), st, (.56, .66, .80, .92)), *kt); m1 = np.ones((N, N))
        if ks: m1 = ss(xx + .05 * np.sin(yy * 17), ks[1] - .04, ks[1] + .04); m1 = 1 - m1 if ks[0] == 0 else m1
        yaz(ad, yarim(v, m1, ss(xx, ks[1] - .42, ks[1] - .36) if ks and ks[0] == 1 else None, st))
    # Deesis: Meryem ve “Khalkites” İsa; kayıp yerler boyalı harç gibi
    L = duz(oku('3699.jpg'), 80, .8); s2 = 795 / 331.; D = lambda *p: [(a * s2, b * s2) for a, b in p]; v = boya(L, [(D((222, 222), (246, 214), (266, 216), (298, 236), (310, 300), (314, 424), (182, 424), (176, 335), (198, 252)), MAVI, .85), (D((40, 196), (66, 180), (88, 196), (86, 262), (98, 330), (92, 424), (10, 424), (10, 300), (26, 232)), MAVI, .85), ((56 * s2, 200 * s2, 88 * s2, 246 * s2), TEN, .7), ((222 * s2, 128 * s2, 268 * s2, 205 * s2), TEN, .9), ((225 * s2, 285 * s2, 262 * s2, 318 * s2), TEN, .8)], 14, (.60, .72, .88, .97)); yaz('g-dogu', kirp(v, .02, .20, .965, .93))
    # kemer içi şeridi (asma yaprağı) ve ayakta aziz
    L = duz(oku('3702.jpg'), 40, .9); q = boya(L, (), 5, (.40, .5, .97, .99)); q = ramp(L, ['#0C1428', '#22355C', '#8C6A30', '#E8D6A2', '#F8F0D8']); st = kirp(q, .055, .05, .125, .90)
    # parekklesion kubbesi: fresk, mavi zemin
    L = duz(oku('parek-kubbe.jpg')[170:930, 350:1190], 90, .7); v = ramp(L, ['#0E1830', '#2C4468', '#7C8496', '#D2BE98', '#F2E6CC']); yaz('p-kubbe', tuval(v, 434, 374, 400, 50)[0])
    # azizler (fresk eskizi) – ayakta duran figür fotoğrafından
    im = Image.open(KY / '3685.jpg').convert('RGB').rotate(22, resample=Image.BICUBIC, center=(335, 550)); c = np.asarray(im, float) / 255; L = duz(c, 60, .9); v = ramp(L, ['#1A1420', '#4A3E54', '#A07C5A', '#DEC69A', '#F4EAD2'])
    G = [('g-kubbe', 0), ('g-pand', 0), ('k-kubbe', 0), ('o1-tonoz', 0), ('o2-tonoz', 0), ('o1-dogu', 0), ('o2-dogu', 0), ('o2-bati', 0), ('g-dogu', 0), ('d-dogu', 0), ('d-bati', 0), ('d-isa', 0), ('serit', 0), ('p-kubbe', 0), ('aziz', 0)]; S = Image.new('RGB', (300 * 5, 300 * 3))
    for i, (a, _) in enumerate(G): S.paste(Image.open(CK / f'{a}.png').resize((298, 298)), ((i % 5) * 300, (i // 5) * 300))
    S.save('/tmp/claude-0/s/969133187272/scratchpad/kariye-foto/doku.jpg', quality=88)
def apsis_eskizi():
    """Parekklesion apsisi: Anastasis'in harca çizilmiş taslağı (sinopia). Duruş bugünkü freskten, çizgi temsilî."""
    from PIL import ImageDraw
    im = Image.new('L', (N, N)); d = ImageDraw.Draw(im); w = 6; Lc = lambda P, k=w: d.line(P, fill=255, width=k, joint='curve'); E = lambda x, y, a, b, k=w: d.ellipse((x - a, y - b, x + a, y + b), outline=255, width=k)
    for a, b in ((190, 330), (165, 300), (140, 272)): E(512, 500, a, b, 4)
    E(512, 300, 38, 48); E(512, 300, 74, 74, 4); Lc([(476, 350), (430, 420), (330, 520), (300, 560)]); Lc([(548, 350), (600, 420), (690, 510), (724, 556)]); Lc([(470, 360), (452, 500), (430, 640), (410, 800), (470, 812), (500, 700), (520, 560)]); Lc([(552, 360), (570, 480), (590, 640), (630, 780), (560, 806), (528, 700)]); Lc([(500, 380), (480, 520), (470, 650)], 4); Lc([(530, 380), (548, 520), (560, 640)], 4)
    for s in (-1, 1):                                  # Âdem ve Havva, arkalarında krallar ve havariler
        X = lambda x: 512 + s * x; E(X(262), 470, 30, 38); Lc([(X(250), 508), (X(196), 556), (X(208), 566)]); Lc([(X(280), 508), (X(330), 600), (X(320), 740), (X(250), 800), (X(180), 806), (X(236), 700), (X(240), 600), (X(250), 520)]); Lc([(X(290), 540), (X(280), 660), (X(250), 760)], 4); d.rectangle(sorted((X(150), X(380)))[:1] + [806] + sorted((X(150), X(380)))[1:] + [880], outline=255, width=5)
        for k in range(5): x, y = 330 + k * 44, 350 - (k % 2) * 34; E(X(x), y, 20, 26, 5); E(X(x), y, 34, 38, 3); Lc([(X(x - 18), y + 30), (X(x - 30), y + 180)], 4); Lc([(X(x + 18), y + 30), (X(x + 26), y + 200)], 4)
        Lc([(X(400), 806), (X(330), 260), (X(230), 90)], 4)
    m = gf(np.asarray(im, float) / 255, 1.1) * (.75 + .25 * np.clip(gur(N, N, 5, 8), -1, 1)); c = siva(N, N, 31, '#D6CAB0'); yy, xx = np.indices((N, N)); kr = ((np.abs(xx % 128) < 1.5) | (np.abs(yy % 128) < 1.5)) * .16
    mv = np.zeros((N, N)); q = Image.new('L', (N, N)); ImageDraw.Draw(q).ellipse((512 - 190, 170, 512 + 190, 830), fill=255); mv = gf(np.asarray(q, float) / 255, 8) * (.4 + .12 * gur(N, N, 24, 9)); c = c * (1 - mv[..., None] * .6) + rgb('#8FA3B4') * mv[..., None] * .6
    ust = ss(xx + .3 * yy, 760, 700)[..., None]*0; c = c * (1 - kr[..., None]) + rgb('#7E3A24') * kr[..., None]; yaz('p-apsis', c * (1 - .6 * m[..., None]) + rgb('#7E3420') * .6 * m[..., None])
def serit():
    """Kemer karnı: altın zeminde yuvarlaklar içinde haç çiçekler, arada kıvrım dal, iki yanda renkli bordür (Kariye'nin kemer karınlarındaki düzen; temsilî)."""
    H, W = 1024, 256; yy, xx = np.indices((H, W)).astype(float); d = 128; v = (yy % d) - d / 2; u = xx - W / 2; r = np.hypot(u, v); a = np.arctan2(v, u); tek = ((yy // d).astype(int) % 2)[..., None]
    n = gur(H, W, 5, 3); c = rgb('#B98C38') * (1 + .10 * n + .06 * gur(H, W, 40, 4))[..., None]; koy = lambda c, m, h: c * (1 - np.clip(m, 0, 1)[..., None]) + (h if isinstance(h, np.ndarray) and h.ndim > 1 else rgb(h)) * np.clip(m, 0, 1)[..., None]
    k1, k2 = rgb('#24406E'), rgb('#7A2A28'); ic = k1 * (1 - tek) + k2 * tek
    c = koy(c, 1 - ss(r, 50, 52), '#EDE3C8'); c = koy(c, 1 - ss(r, 46, 48), ic); c = koy(c, (1 - ss(r, 12 + 26 * np.abs(np.cos(2 * a)) ** 1.5, 15 + 26 * np.abs(np.cos(2 * a)) ** 1.5)), '#E6D2A0'); c = koy(c, (1 - ss(r, 6 + 20 * np.abs(np.sin(2 * a)) ** 2, 9 + 20 * np.abs(np.sin(2 * a)) ** 2)) * ss(r, 8, 10), '#5E8060'); c = koy(c, 1 - ss(r, 7, 9), '#B8483A')
    w2 = ((yy + d / 2) % d) - d / 2; q = np.hypot(np.abs(u) - 62, w2)                       # yuvarlakların arasında yaprak
    c = koy(c, (1 - ss(np.abs(q - 20), 2.2, 4.2)) * (r > 52), '#3F6B4A'); c = koy(c, (1 - ss(np.hypot(np.abs(u) - 62, w2), 7, 9)) * (r > 52), '#8E2E2A')
    b = np.abs(u); bas = ((yy // 14).astype(int) % 2)[..., None]; c = koy(c, ss(b, 92, 94), '#EDE3C8'); c = koy(c, ss(b, 98, 100), rgb('#24406E') * (1 - bas) + rgb('#8FA9C4') * bas); c = koy(c, ss(b, 116, 118), '#8E2E2A'); c = koy(c, ss(b, 122, 124), '#D8B660')
    h = 5; ry, rx = np.random.default_rng(4).random((H // h + 2, W // h + 2)), 0; t = ry[(yy // h).astype(int), (xx // h).astype(int)]; derz = ((yy % h < 1) | (xx % h < 1)) * .22; yaz('serit', c * (.80 + .34 * t - derz)[..., None], W, H)
def plaka(c, seed, kn=.07):
    """Fresk parçasını düzgün kesilmemiş günlük sıva kenarıyla çevredeki sıvaya karıştırır."""
    h, w = c.shape[:2]; yy, xx = np.indices((h, w)); e = np.minimum(np.minimum(xx, w - 1 - xx) / w * (w / h) * 2, np.minimum(yy, h - 1 - yy) / h) + .022 * gur(h, w, 26, seed) + .008 * gur(h, w, 5, seed + 1); m = ss(e, kn, kn + .012)[..., None]; g = (np.abs(e - kn) < .006)[..., None]; s = np.clip(rgb('#DDD3BC') * (1 + .03 * gur(h, w, 22, seed + 2))[..., None], 0, 1); return np.where(g, s * .74, s * (1 - m) + c * m)
def aziz():
    """Asker aziz: fotoğraf ton verir; zemin koyu mavi, hale altın, kumaş renkleri temsilî."""
    im = Image.open(KY / '3685.jpg').convert('RGB').rotate(22, resample=Image.BICUBIC, center=(335, 550)); c = kirp(np.asarray(im, float) / 255, .24, .20, .575, .845); c = np.asarray(Image.fromarray((np.clip(c, 0, 1) * 255).astype('uint8')).resize((512, 1024), Image.LANCZOS), float) / 255; L = duz(c, 60, .9); L = L if L.ndim == 2 else L.mean(-1); h, w = L.shape
    from PIL import ImageDraw
    q = Image.new('L', (w, h)); d = ImageDraw.Draw(q); P = lambda *a: [(x / 280 * w, y / 560 * h) for x, y in a]; d.polygon(P((92, 92), (170, 92), (222, 128), (262, 250), (262, 470), (200, 520), (40, 520), (4, 470), (30, 250), (52, 128)), fill=255); d.ellipse(P((84, 14), (176, 104)), fill=255); m = gf(np.asarray(q, float) / 255, 5)[..., None]
    q = Image.new('L', (w, h)); ImageDraw.Draw(q).ellipse(P((66, -22), (196, 104)), fill=255); hl = gf(np.asarray(q, float) / 255, 2)[..., None]; fig = ramp(L, ['#2A1712', '#7A3524', '#B87F4C', '#E2C998', '#F4EAD2']); zem = ramp(L, ['#0F1A30', '#27426A', '#4E6E92', '#8AA0B0', '#C9CDC4']); al = ramp(L, ['#4A3214', '#8E6628', '#C39A4C', '#E2C684', '#F2E4BC']); c = (zem * (1 - hl) + al * hl) * (1 - m) + fig * m; yy, xx = np.indices((h, w)); e = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy)) + 1.2 * gur(h, w, 14, 5)
    for sinir, renk in ((26, '#E9DEC4'), (21, '#8A3626')): k = (1 - ss(e, sinir - 1.5, sinir + 1.5))[..., None]; c = c * (1 - k) + rgb(renk) * k
    c = c * (1 + .05 * gur(h, w, 30, 7))[..., None]; yaz('aziz', c, 512, 1024); C = altresim(c, 9); r = yy / h + .035 * gur(h, w, 34, 11); m1 = ss(r, .47, .46)[..., None]; g = (np.abs(r - .468) < .006)[..., None]; s2 = siva(h, w, 12, '#D3C6A8'); q = (1 - ss(r, .84, .86))[..., None]; C = C * q + s2 * (1 - q); yaz('aziz-2', np.where(g, C * .7, c * m1 + C * (1 - m1)), 512, 1024)
def yakup():
    """Kuzey alınlığı için aşı boyasıyla çizilmiş taslak: Yakub'un merdiveni (parekklesion programından; çizgi temsilî)."""
    from PIL import ImageDraw
    im = Image.new('L', (N, N)); d = ImageDraw.Draw(im); Lc = lambda P, k=6: d.line(P, fill=255, width=k, joint='curve'); E = lambda x, y, a, b, k=6: d.ellipse((x - a, y - b, x + a, y + b), outline=255, width=k); f = lambda t, o: (250 + 520 * t + o * .9, 860 - 700 * t ** .8 + o * .35)
    for o in (0, 74): Lc([f(i / 20, o) for i in range(21)], 7)
    for i in range(1, 15): Lc([f(i / 15, 0), f(i / 15, 74)], 5)
    for t, y in ((.28, 1), (.55, -1), (.80, 1)):
        x, z = f(t, 37); z -= 62; E(x, z - 62, 20, 25, 5); E(x, z - 62, 36, 38, 3); Lc([(x - 16, z - 36), (x - 40, z + 20), (x - 30, z + 104), (x + 34, z + 100), (x + 38, z + 14), (x + 16, z - 36)]); Lc([(x - 8, z - 20), (x - 6, z + 96)], 4); Lc([(x + 14, z - 20), (x + 14, z + 92)], 4); Lc([(x + y * 26, z - 30), (x + y * 96, z - 86), (x + y * 118, z + 10), (x + y * 70, z + 70), (x + y * 34, z + 4)], 5)
    E(196, 872, 32, 28); E(196, 872, 50, 46, 4); Lc([(230, 880), (330, 850), (470, 862), (600, 900), (640, 936), (420, 946), (250, 930), (214, 902)]); Lc([(300, 872), (420, 900), (560, 916)], 4); Lc([(330, 856), (372, 940)], 4); Lc([(60, 960), (260, 950), (640, 958), (960, 940)], 5)
    for x in (820, 900): Lc([(x, 930), (x + 10, 780), (x - 20, 700)], 5); E(x - 8, 690, 52, 40, 4)
    m = gf(np.asarray(im, float) / 255, 1.1) * (.6 + .4 * np.clip(gur(N, N, 5, 18), -1, 1)); c = siva(N, N, 41, '#D8CDB4'); yy, xx = np.indices((N, N)); b = ss(yy + 24 * gur(N, N, 40, 12), 330, 344)[..., None]; r = gf(np.asarray(im, float) / 255, 30)[..., None]; mv = rgb('#41597C') * (1 + .10 * gur(N, N, 9, 6))[..., None]; c = c * b + (c * .25 + mv * .75) * (1 - b); c = np.where((np.abs(b - .5) < .4), c * .8, c); yaz('p-yakup', c * (1 - .6 * m[..., None]) + rgb('#7E3420') * .6 * m[..., None])
if __name__ == '__main__': apsis_eskizi(); serit(); aziz(); yakup()
