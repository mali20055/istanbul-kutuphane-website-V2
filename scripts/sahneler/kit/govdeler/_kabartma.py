"""Anıt dokuları (kabartma normal haritayla): figürlü friz, hiyeroglif, tunç levhalı tuğla, tavus gözü, örme dikilitaş taşı. Figürler temsilîdir."""
from ist3d import dokular as D
import numpy as np, random
from PIL import Image, ImageDraw, ImageFilter
N = D.N

class _Tuval:
    """Yatayda ve düşeyde döşenen yükseklik tuvali; ölçü metre, y yukarı."""
    def __init__(s, w, h): s.w, s.h = w, h; s.im = Image.new('L', (N, N), 0); s.d = ImageDraw.Draw(s.im)
    def _p(s, P, ox, oy): return [((x / s.w + ox) * N, (1 - y / s.h + oy) * N) for x, y in P]
    def cok(s, P, v):
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1): s.d.polygon(s._p(P, ox, oy), fill=int(v))
    def el(s, x, y, rx, ry, v, a=0.): s.cok([(x + rx * np.cos(t) * np.cos(a) - ry * np.sin(t) * np.sin(a), y + rx * np.cos(t) * np.sin(a) + ry * np.sin(t) * np.cos(a)) for t in np.linspace(0, 2 * np.pi, 22)], v)
    def ciz(s, a, b, k, v):
        a, b = np.array(a, float), np.array(b, float); t = b - a; t /= np.hypot(*t) + 1e-9; n = np.array([-t[1], t[0]]) * k / 2; s.cok([a + n, b + n, b - n, a - n], v)
    def al(s, yum): return np.asarray(s.im.filter(ImageFilter.GaussianBlur(yum * N / s.w)), float) / 255

def _figur(t, r, x, y, h):
    """Ayakta figür: etek/pelerin, gövde, kol, baş; kalkan, mızrak ya da at eklenebilir."""
    e = h * .13; yon = r.choice((-1, 1)); tip = r.random()
    if tip < .16:                                                        # atlı
        b = h * .30; t.el(x, y + b, h * .27, h * .12, 170); [t.ciz((x + k * h * .2, y + b), (x + k * h * .2 + yon * h * .04, y), h * .05, 150) for k in (-1, -.7, .7, 1)]
        t.ciz((x + yon * h * .22, y + b), (x + yon * h * .34, y + h * .5), h * .11, 180); t.el(x + yon * h * .38, y + h * .50, h * .09, h * .05, 190, -yon * .6)
        t.el(x, y + h * .52, h * .08, h * .17, 210); t.el(x + yon * h * .01, y + h * .75, h * .055, h * .07, 235); t.ciz((x, y + h * .56), (x + yon * h * .16, y + h * .68), h * .04, 220); return
    t.cok([(x - e, y), (x + e, y), (x + e * .75, y + h * .55), (x - e * .75, y + h * .55)], 165); t.ciz((x - e * .4, y), (x - e * .2, y + h * .5), h * .02, 215); t.ciz((x + e * .4, y), (x + e * .1, y + h * .5), h * .02, 215)
    t.el(x, y + h * .62, e * .95, h * .17, 205); t.el(x + yon * h * .01, y + h * .88, h * .062, h * .08, 240)
    if tip < .45: t.ciz((x + yon * e * .7, y + h * .70), (x + yon * e * 1.7, y + h * .98), h * .045, 215)
    elif tip < .7: t.el(x + yon * e * .8, y + h * .45, h * .10, h * .17, 225)
    else: t.ciz((x + yon * e * .6, y + h * .68), (x + yon * e * 1.4, y + h * .42), h * .05, 210)
    if r.random() < .3: t.ciz((x - yon * e * 1.3, y), (x - yon * e * 1.35, y + h * 1.02), h * .022, 170)

def figur_friz(w=4., h=2., sira=1, renk='#DDD5C5', koyu='#A79B88', derin=.05, asinma=.35, seed=1, **k):
    """`sira` friz bandı; her bandın altında ince silme."""
    r = random.Random(seed); t = _Tuval(w, h); b = h / sira
    for i in range(sira):
        t.cok([(0, i * b), (w, i * b), (w, i * b + b * .07), (0, i * b + b * .07)], 215); x = 0
        while x < w - b * .2: _figur(t, r, x + b * .15, i * b + b * .09, b * r.uniform(.70, .84)); x += b * r.uniform(.24, .40)
    H = t.al(.012 * w / 4); a = np.clip(D.noise(seed + 5, 2., 1, 14) * .5 + .3, 0, 1) * asinma; H = H * (1 - a) + a * .35 * H.mean()
    c = D.rgb(renk) * (.74 + .30 * np.clip(H, 0, 1))[..., None]; cu = np.clip(H.mean() - H, 0, 1)[..., None]; c = c * (1 - cu * .5) + D.rgb(koyu) * cu * .5; n = np.clip(D.noise(seed + 6, 1.7, 1, 90, aniso=(.4, 3.)), 0, 2.5)
    return c * (1 - n * .055)[..., None], H * derin + D.noise(seed + 7, 1.4, 20, 300) * .0012

def hiyeroglif(w=2.2, h=4.4, renk='#9B8276', derin=.022, seed=3, **k):
    """Tek sütun hiyeroglif: iki kenar çizgisi arasında kuş, göz, disk, su, tüy benzeri işaretler (okunur metin değildir)."""
    c, g = D.benek(w, h, renk=renk, b1='#BBA79C', b2='#574842', oran=.13, seed=seed); r = random.Random(seed); t = _Tuval(w, h); q = w * .30; m = w / 2
    for s in (-1, 1): t.ciz((m + s * q, 0), (m + s * q, h), .035, 255)
    y = .06
    while y < h - .5:
        a = r.choice(('kus', 'su', 'disk', 'tuy', 'goz', 'kare', 'yilan')); b = r.uniform(.42, .60); u = m + r.uniform(-.06, .06); v = 255
        if a == 'kus': t.el(u, y + b * .5, .22, .10, v, .35); t.el(u + .20, y + b * .82, .075, .065, v); t.ciz((u, y + b * .4), (u, y + .02), .035, v); t.ciz((u - .02, y + .02), (u + .12, y + .02), .03, v); t.ciz((u - .15, y + b * .4), (u - .32, y + b * .2), .07, v)
        elif a == 'su': [t.ciz((m - q * .8 + i * q * .2, y + b * j + (i % 2) * .05), (m - q * .8 + (i + 1) * q * .2, y + b * j + ((i + 1) % 2) * .05), .03, v) for i in range(8) for j in (.25, .55)]
        elif a == 'disk': t.el(u, y + b * .5, .17, .17, v); t.el(u, y + b * .5, .08, .08, 60)
        elif a == 'tuy': [(t.ciz((u + s * .2, y), (u + s * .2, y + b * .8), .03, v), t.el(u + s * .2 + .05, y + b * .6, .055, b * .28, v)) for s in (-1, 0, 1)]
        elif a == 'goz': t.el(u, y + b * .5, .26, .07, v); t.el(u, y + b * .5, .06, .06, 40); t.ciz((u - .1, y + b * .4), (u - .16, y + .05), .03, v)
        elif a == 'kare': [t.ciz(p, s, .035, v) for p, s in (((u - .2, y + .05), (u + .2, y + .05)), ((u + .2, y + .05), (u + .2, y + b * .8)), ((u + .2, y + b * .8), (u - .2, y + b * .8)), ((u - .2, y + b * .8), (u - .2, y + .05)))]; t.el(u, y + b * .42, .07, .07, v)
        else: P = [(u - .28 + i * .07, y + b * .4 + .06 * np.sin(i * 1.3)) for i in range(9)]; [t.ciz(p, s, .05, v) for p, s in zip(P, P[1:])]; t.el(u + .30, y + b * .55, .06, .05, v)
        y += b + r.uniform(.03, .10)
    H = t.al(.004); return c * (1 - .34 * H)[..., None], g - H * derin

def tunc_levha(w=5.6, h=6., dokuk=.13, seed=5, renk='#6E5738', pas='#66705A', **k):
    """Perçinli tunç levha kaplama; dökük yerlerde tuğla gövde görünür."""
    c1, H1 = D.orgu(w, h, siralar=[(.075, 'tugla')] * 80, tugla='#9A553D', harc='#BBA88E', derz=.03, tugla_boy=.36, kabar=.006, seed=seed)
    yy, xx = np.indices((N, N)); y = (N - .5 - yy) / N * h; x = (xx + .5) / N * w; lw, lh = w / 4, h / 5; j = np.floor(y / lh).astype(int) % 5; xs = (x + (j % 2) * lw / 2) % w; i = np.floor(xs / lw).astype(int) % 4
    dx = np.minimum(xs % lw, lw - xs % lw); dy = np.minimum(y % lh, lh - y % lh); d = np.minimum(dx, dy); r = np.random.default_rng(seed); ton = 1 + r.normal(0, .09, (5, 4))[j, i]; T = r.random((5, 4))
    p = np.minimum(np.hypot(dx - .06, (y % .2) - .1), np.hypot((xs % .2) - .1, dy - .06)); per = 1 - D.ss(p, .012, .024)
    n = D.noise(seed + 1, 2.1, 1, 60, aniso=(.6, 2.)); g = D.noise(seed + 2, 2.4, 2, 26); kk = (D.ss(n, .1, 1.7) * .5)[..., None]; m = (D.rgb(renk) * (1 - kk) + D.rgb(pas) * kk) * (ton * (1 - .45 * (1 - D.ss(d, .004, .022))) * (1 + per * .16))[..., None]
    yok = ((T < dokuk)[j, i] & (g > -.8)) | (g > 2.15); yok = np.asarray(Image.fromarray((yok * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)), float) / 255; q = yok[..., None]
    return m * (1 - q) + c1 * .8 * q, (.03 + per * .008 - .006 * (1 - D.ss(d, .004, .02)) + D.noise(seed + 3, 2., 3, 30) * .0025) * (1 - yok) + H1 * yok

def tavus_gozu(w=1.5, h=1.6, renk='#D6CDBC', seed=7, **k):
    """Theodosius takı sütunlarının budaklı 'gözyaşı' deseni."""
    t = _Tuval(w, h); a, b = w / 3, h / 4
    for j in range(8):
        for i in range(4): x, y = (i + (j % 2) / 2) * a, j * b / 2 * 1.; t.el(x, y, a * .24, b * .36, 235); t.el(x, y + b * .30, a * .10, b * .22, 235); t.el(x, y - b * .02, a * .12, b * .18, 120)
    H = t.al(.006); c = D.rgb(renk) * (.72 + .3 * H)[..., None]; return c * (1 + D.noise(seed, 1.8, 1, 90) * .05)[..., None], H * .035

def orme_tas(w=4., h=4., seed=9, **k):
    """Örme Dikilitaş: kaba kesme taş sıraları, sökülmüş tunç levhaların çivi delikleri, köşe kırıkları."""
    c, H = D.orgu(w, h, siralar=[(.36, 'tas'), (.42, 'tas'), (.33, 'tas'), (.40, 'tas'), (.38, 'tas')] * 2, tas='#B3A791', harc='#7F7462', derz=.035, uzun=(.45, 1.05), kabar=.03, egri=.012, jitter=.11, ton=.02, asinma=1., seed=seed)
    r = random.Random(seed); t = _Tuval(w, h); [t.el(r.uniform(0, w), r.uniform(0, h), .028, .028, 255) for _ in range(90)]; q = t.al(.003); n = np.clip(D.noise(seed + 3, 1.8, 1, 60, aniso=(.5, 2.6)), 0, 2.5); return c * (1 - q * .7)[..., None] * (1 - n * .08)[..., None], H - q * .03

D.tanim('figur-friz', figur_friz, (4, 2), rough=.75); D.tanim('hiyeroglif', hiyeroglif, (2.2, 4.4), rough=.55)
D.tanim('tunc-levha', tunc_levha, (5.6, 6), rough=.55, metal_=.35); D.tanim('tavus-gozu', tavus_gozu, (1.5, 1.6), rough=.7); D.tanim('orme-tas', orme_tas, (4, 4))
