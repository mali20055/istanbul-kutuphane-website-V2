"""ist3d.dokular: metre ölçülü, döşenebilir PBR dokular.

Desen (taş sırası, tuğla, kiremit, kurşun levha) kodla ve gerçek ölçüyle kurulur; yüzeyin mikro dokusu
araştırma deposundaki CC0 Poly Haven fotoğraflarından alınır. Çıktı: renk (JPEG) + normal (JPEG, OpenGL yönü).
Önbellek: ortak/doku-cache (git'e girmez, her makinede yeniden üretilir).
"""
import hashlib, json, os
from functools import lru_cache
from pathlib import Path
import numpy as np
from PIL import Image

KOK = Path(__file__).resolve().parents[5]
FOTO = Path(os.environ.get('IST3D_FOTO', KOK / 'istanbul-donemler-referans/asset-research/ucretsiz/ortak/doku/PolyHaven'))
CACHE = Path(__file__).resolve().parents[1] / 'doku-cache'
N = 1024
SURUM = 4

def rgb(h):
    h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], float) / 255

@lru_cache(None)
def foto(name, size=N, rot=False, rep=1):
    f = next((FOTO / name / 'textures').glob('*_diff*'))
    im = Image.open(f).convert('RGB')
    if rep > 1: im = im.resize((size // rep, size // rep), Image.LANCZOS)
    else: im = im.resize((size, size), Image.LANCZOS)
    a = np.asarray(im, float) / 255
    if rot: a = np.rot90(a).copy()
    if rep > 1: a = np.tile(a, (rep, rep, 1))[:size, :size]
    return a

def mikro(name, size=N, rot=False, rep=1):
    """Fotoğrafın parlaklığı, büyük lekelerden arındırılmış, z-skor."""
    a = foto(name, size, rot, rep).mean(2)
    f = np.fft.fft2(a); fy = np.fft.fftfreq(size)[:, None] * size; fx = np.fft.fftfreq(size)[None] * size
    r = np.hypot(fx, fy); f *= 1 - np.exp(-(r / 6.) ** 2); a = np.fft.ifft2(f).real
    return np.clip(a / (a.std() + 1e-9), -3, 3)

def noise(seed, beta=2., lo=1, hi=200, size=N, aniso=(1, 1)):
    """Döşenebilir 1/f gürültü, z-skor. aniso>1 o eksende uzatır (x, y)."""
    r = np.random.default_rng(seed); f = np.fft.fft2(r.normal(size=(size, size)))
    fy = np.fft.fftfreq(size)[:, None] * size * aniso[1]; fx = np.fft.fftfreq(size)[None] * size * aniso[0]
    k = np.hypot(fx, fy); amp = np.where((k >= lo) & (k <= hi), 1 / np.maximum(k, 1) ** (beta / 2), 0)
    a = np.fft.ifft2(f * amp).real
    return a / (a.std() + 1e-9)

def ss(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def normal_map(h, w_m, h_m):
    """h: metre cinsinden yükseklik. Satır 0 görselin üstü."""
    H, W = h.shape
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * w_m / W)
    dy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) / (2 * h_m / H)
    n = np.stack([-dx, -dy, np.ones_like(h)], 2); n /= np.linalg.norm(n, axis=2, keepdims=True)
    return n * .5 + .5

# ---------------------------------------------------------------- üreticiler
# Her üretici (renk HxWx3 0-1, yükseklik HxW metre) döndürür. y aşağıdan yukarı değil: satır 0 = v üstü.

def orgu(w=4., h=4., siralar=None, tas='#B8AA92', tugla='#A8583C', harc='#C9BCA4', derz=.012, uzun=(.6, 1.2),
         tugla_boy=.35, jitter=.07, kabar=.012, egri=.004, foto_tas='rustic_stone_wall', seed=1, mikro_g=.05, ton=.02, asinma=.5):
    """Örgü. siralar: alttan üste (yükseklik_m, 'tas'|'tugla') listesi; toplam h'ye ölçeklenir."""
    siralar = siralar or [(.5, 'tas')] * int(round(h / .5))
    tot = sum(s[0] for s in siralar); rng = np.random.default_rng(seed)
    yy, xx = np.indices((N, N)); y = (N - .5 - yy) / N * h; x = (xx + .5) / N * w
    e1 = noise(seed + 1, 2, 4, 90) * egri; e2 = noise(seed + 2, 2, 4, 90) * egri
    mk = mikro('white_plaster_02') * .5 + noise(seed + 3, 1.2, 20, 400) * .5
    mk2 = mikro('clay_plaster')
    dist = np.zeros((N, N)); val = np.ones((N, N)); hue = np.zeros((N, N)); isb = np.zeros((N, N), bool); hh = np.zeros((N, N))
    y0 = 0.
    for i, (sh, kind) in enumerate(siralar):
        sh = sh * h / tot; y1 = y0 + sh
        rows = (y >= y0) & (y < y1)
        lo, hi = uzun if kind == 'tas' else (tugla_boy * .85, tugla_boy * 1.1)
        cuts = [0.]
        while cuts[-1] < w: cuts.append(cuts[-1] + rng.uniform(lo, hi))
        cuts = np.array(cuts) * w / cuts[-1]; off = rng.uniform(0, w)
        xs = (x + off) % w
        k = np.clip(np.searchsorted(cuts, xs[rows], side='right') - 1, 0, len(cuts) - 2)
        dx = np.minimum(xs[rows] - cuts[k], cuts[k + 1] - xs[rows]) + e1[rows]
        dy = np.minimum(y[rows] - y0, y1 - y[rows]) + e2[rows]
        dist[rows] = np.minimum(dx, dy)
        val[rows] = 1 + np.clip(rng.normal(0, jitter, len(cuts)), -2.2 * jitter, 2.2 * jitter)[k]
        hue[rows] = rng.normal(0, ton, len(cuts))[k]
        hh[rows] = rng.uniform(0, kabar * .6, len(cuts))[k]
        isb[rows] = kind == 'tugla'
        y0 = y1
    bev = np.where(isb, .006, .014 + .012 * asinma)
    m = ss(dist, derz * .5, derz * .5 + .006)              # 0 derz, 1 blok
    edge = ss(dist, derz * .5, derz * .5 + bev * 2)
    body = np.where(isb[..., None], rgb(tugla), rgb(tas)) * (val * (1 + mk * mikro_g) * (.9 + .1 * edge))[..., None]
    body = body * (1 + np.stack([hue, hue * .1, -hue], 2))
    mortar = rgb(harc) * (1 + mk2 * .04)[..., None] * .93
    c = body * m[..., None] + mortar * (1 - m[..., None])
    leke = noise(seed + 9, 2.4, 1, 14)
    c = c * (1 + leke * .035)[..., None]
    H = (hh + kabar) * edge + mk * .0012
    return c, H

def foto_doku(w=3., h=3., ad='old_stone_wall', renk='#B8AA92', kontrast=1., doygun=.5, derin=.02, rot=False, seed=1):
    a = foto(ad, N, rot); l = a.mean(2)
    z = (l - l.mean()) / l.std(); chroma = (a - l[..., None]); chroma -= chroma.mean((0, 1))
    c = rgb(renk) * (1 + np.clip(z, -2.5, 2.5) * .16 * kontrast)[..., None] + chroma * doygun
    return c, np.clip(z, -2, 2) * derin * .3

def siva(w=4., h=4., renk='#E0CFAE', leke=.05, foto_ad='clay_plaster', seed=2, dalga=.004, catlak=0.):
    n = noise(seed, 2.6, 1, 18); m = mikro(foto_ad); ak = noise(seed + 4, 2.2, 2, 60, aniso=(4, .6))
    c = rgb(renk) * (1 + n * leke * .6 + m * .025 + ak * leke * .35)[..., None]
    c[..., 2] *= 1 - np.clip(n, 0, 2) * leke * .35
    H = n * dalga * .3 + m * .0009
    if catlak:
        d = np.abs(noise(seed + 7, 2.2, 3, 60)); k = 1 - ss(d, 0, .035)
        k *= ss(noise(seed + 8, 2, 1, 5), .3, 1.2) * catlak
        c *= (1 - .35 * k)[..., None]; H -= k * .003
    return c, H

def kiremit(w=3.2, h=3.2, renk='#A9573A', tip='alaturka', adim=.2, sira=.4, jitter=.10, seed=5, yosun=.30):
    """u: saçak boyunca, v: saçaktan mahyaya. adim: bir kapak+oluk genişliği, sira: açık boy."""
    nx, ny = max(1, round(w / adim)), max(1, round(h / sira)); rng = np.random.default_rng(seed)
    yy, xx = np.indices((N, N)); v = (N - .5 - yy) / N * ny; u = (xx + .5) / N * nx
    j = np.floor(v).astype(int) % ny; fv = v - np.floor(v)
    u = u + rng.normal(0, .025, (ny,))[j]; i = np.floor(u).astype(int) % nx; fu = u - np.floor(u)
    A = w / nx
    if tip == 'korinth':      # düz levha + beşik (üçgen) kapak
        cw = .26; d = np.abs(fu - .5); kap = d < cw / 2
        prof = np.where(kap, .045 + .03 * (1 - d / (cw / 2)), .0 + .012 * ss(d, .40, .5))
    elif tip == 'roma':       # tegula + yarım yuvarlak imbrex
        cw = .34; d = np.abs(fu - .5); kap = d < cw / 2
        prof = np.where(kap, .03 + .055 * np.sqrt(np.clip(1 - (d / (cw / 2)) ** 2, 0, 1)), .012 * ss(d, .40, .5))
    elif tip == 'marsilya':
        kap = fu > .5; prof = .012 * np.cos(fu * 4 * np.pi) + .01 * ss(np.abs(fu - .5), .44, .5)
    else:                     # alaturka / Bizans oluklu
        d = np.abs(fu - .5); cw = .56; kap = d < cw / 2
        prof = np.where(kap, .02 + .05 * np.sqrt(np.clip(1 - (d / (cw / 2)) ** 2, 0, 1)),
                        -.02 * np.sqrt(np.clip(1 - ((.5 - d) / (.5 - cw / 2)) ** 2, 0, 1)))
    tj = rng.normal(0, jitter, (ny, nx, 2)); val = 1 + np.where(kap, tj[j, i, 0], tj[j, i, 1])
    hj = rng.normal(0, .035, (ny, nx, 2)); hue = np.where(kap, hj[j, i, 0], hj[j, i, 1])
    step = (1 - fv) * .018                                   # her sıra alt ucunda kalkık
    lip = 1 - ss(fv, .0, .045)                                # saçak ucu gölgesi (altındaki sıraya düşer)
    H = prof + step
    side = np.where(kap, 1, .90 - .10 * (1 - ss(np.abs(fu - .5) - cw / 2, 0, .06)) if tip != 'marsilya' else 1)
    under = 1 - .30 * ss(fv, .93, 1.0)
    m = mikro('clay_plaster') * .035 + noise(seed + 1, 1.6, 3, 200) * .03
    c = rgb(renk) * (val * side * under * (1 + m) * (1 + .05 * lip))[..., None]
    c *= 1 + np.stack([hue * .5, -hue * .3, -hue * 1.2], 2)
    n = noise(seed + 2, 2.2, 1, 30)
    c *= (1 + n * .05)[..., None]; g = c.mean(2, keepdims=True); c = g + (c - g) * .82   # güneşte solmuş
    if yosun:
        k = ss(n + noise(seed + 3, 1.5, 5, 90) * .5, .7, 2.) * yosun; c = c * (1 - k[..., None]) + rgb('#6E6A4C') * k[..., None]
    return c, H * 1.

def kursun(w=3., h=4.8, renk='#8F9294', en=.75, boy=1.6, seed=7):
    """Kurşun levha: v yönünde kenet (u'da en m), yatay bindirme şaşırtmalı."""
    nx, ny = max(1, round(w / en)), max(1, round(h / boy)); rng = np.random.default_rng(seed)
    yy, xx = np.indices((N, N)); v = (N - .5 - yy) / N * ny; u = (xx + .5) / N * nx
    i = np.floor(u).astype(int) % nx; fu = u - np.floor(u); v = v + (i % 2) * .5
    j = np.floor(v).astype(int) % ny; fv = v - np.floor(v)
    d = np.minimum(fu, 1 - fu) * w / nx; seam = np.exp(-(d / .022) ** 2)
    dv = fv * h / ny; lap = np.exp(-(dv / .02) ** 2)
    val = 1 + rng.normal(0, .045, (ny, nx))[j, i]
    st = noise(seed + 1, 2., 2, 120, aniso=(3, .5)); n = noise(seed + 2, 2.4, 1, 20)
    c = rgb(renk) * (val * (1 + st * .035 + n * .035 + seam * .10 - .16 * np.exp(-((d - .035) / .015) ** 2) - lap * .16))[..., None]
    c *= 1 + np.stack([n * .008, n * .002, -n * .01], 2)
    return c, seam * .028 + (1 - fv) * .006 + noise(seed + 4, 2.4, 2, 40) * .0015

def tahta(w=2.4, h=2.4, renk='#6B4A33', en=.2, yatay=False, bindirme=0., boya=0., jitter=.08, derz=.006, seed=9, foto_ad='wood_planks'):
    """Tahta kaplama. yatay+bindirme: 1890 yalı baskısı (üstteki tahta alttakine biner)."""
    k = max(1, round((h if yatay else w) / en)); rng = np.random.default_rng(seed)
    yy, xx = np.indices((N, N)); a = (N - .5 - yy) / N if yatay else (xx + .5) / N
    t = a * k; i = np.floor(t).astype(int) % k; f = t - np.floor(t); step = (h if yatay else w) / k
    g = noise(seed + 1, 1.7, 3, 300, aniso=((5, .12) if yatay else (.12, 5))); g2 = noise(seed + 2, 1.5, 2, 200, aniso=((3, .2) if yatay else (.2, 3)))    # lif tahta boyunca
    off = rng.integers(0, N, k)
    ii = np.indices((N, N)); sh = off[i]
    g = g[(ii[0] + (0 if yatay else sh)) % N, (ii[1] + (sh if yatay else 0)) % N]
    val = 1 + rng.normal(0, jitter, k)[i]; d = np.minimum(f, 1 - f) * step
    gap = 1 - ss(d, derz * .3, derz)
    c = rgb(renk) * (val * (1 + g * .10 * (1 - boya * .75) + g2 * .03))[..., None]
    if boya:
        w_ = ss(noise(seed + 5, 1.8, 3, 140, aniso=((2, .4) if yatay else (.4, 2))), 1.35, 2.1) * boya * .55
        c = c * (1 - w_[..., None]) + rgb('#8E7A64') * w_[..., None]
    H = (1 - f) * bindirme + g * .0008 - gap * .006
    c *= (1 - gap * .5)[..., None]
    if bindirme: c *= (1 - .35 * ss(f, .90, 1.))[..., None]
    return c, H

def mermer(w=4., h=4., renk='#DCD8CE', damar='#A9ABAC', guc=.5, yon=.25, blok=None, derz=.004, seed=11):
    """Prokonnesos türü bantlı mermer; blok=(en,boy) verilirse levha derzli."""
    yy, xx = np.indices((N, N)); x, y = xx / N, 1 - yy / N
    warp = noise(seed, 2.6, 1, 24) * .06; k = 5
    b = np.sin(2 * np.pi * (k * y + round(yon * 4) * x + warp * k)) * .5 + .5
    b = b * .55 + ss(noise(seed + 1, 2.0, 2, 80, aniso=(.35, 2.2)), .2, 2.2) * .75
    f = noise(seed + 2, 1.4, 20, 400) * .012
    m = np.clip(b * guc, 0, 1)[..., None]
    c = (rgb(renk) * (1 - m) + rgb(damar) * m) * (1 + f)[..., None]; H = noise(seed + 3, 1.5, 10, 300) * .0002
    if blok:
        nx, ny = max(1, round(w / blok[0])), max(1, round(h / blok[1])); rng = np.random.default_rng(seed)
        v = y * ny; j = np.floor(v).astype(int) % ny; u = x * nx + (j % 2) * .5; i = np.floor(u).astype(int) % nx
        fu, fv = u - np.floor(u), v - np.floor(v)
        d = np.minimum(np.minimum(fu, 1 - fu) * w / nx, np.minimum(fv, 1 - fv) * h / ny)
        g = 1 - ss(d, derz * .5, derz * 1.6); c = c * (1 + rng.normal(0, .035, (ny, nx))[j, i])[..., None]
        c *= (1 - .35 * g)[..., None]; H -= g * .003
    return c, H

def benek(w=2., h=2., renk='#6E2B33', b1='#C79A97', b2='#3A1A1E', oran=.12, seed=13):
    """Porfir ve granit."""
    a = noise(seed, .6, 60, 420); b = noise(seed + 1, .6, 50, 380); l = noise(seed + 2, 2.2, 1, 20)
    m1 = ss(a, 2.2 - oran * 8, 2.6 - oran * 8)[..., None]; m2 = ss(b, 2.2 - oran * 7, 2.7 - oran * 7)[..., None]
    c = rgb(renk) * (1 - m1 * .7) + rgb(b1) * m1 * .7; c = c * (1 - m2 * .5) + rgb(b2) * m2 * .5
    return c * (1 + l * .04)[..., None], a * .0002

def metal(w=1., h=1., renk='#5A4A3A', leke='#6F8A74', guc=.25, seed=15):
    n = noise(seed, 2., 1, 60, aniso=(2, .6)); k = (ss(n, .2, 2.) * guc)[..., None]
    c = (rgb(renk) * (1 - k) + rgb(leke) * k) * (1 + noise(seed + 1, 1.5, 4, 200) * .05)[..., None]
    return c, n * .0006

def doseme(w=3., h=3., ad='square_cobblestone', renk='#A39A8A', kontrast=1.1, doygun=.3):
    return foto_doku(w, h, ad, renk, kontrast, doygun, .035)

# ---- açıklık dolguları: 0-1 UV, tek pencere/kapı
def _uv():
    yy, xx = np.indices((N, N)); return (xx + .5) / N, (N - .5 - yy) / N

def pencere(tip='osmanli', cerceve='#D8D0BE', cam='#26292B', nx=6, ny=10, kalin=.10, **k):
    x, y = _uv(); n = noise(3, 2, 1, 20)
    if tip == 'osmanli':      # alçı dışlık: altıgen dizili yuvarlak camlar
        gx = x * nx; row = np.floor(y * ny); gx2 = gx + (row % 2) * .5; fx = gx2 - np.floor(gx2) - .5; fy = y * ny - row - .5
        a = np.hypot(fx, fy); g = 1 - ss(a, .36, .43)
    elif tip == 'bizans':     # mermer çerçeve, kare/yuvarlak gözlü şebeke
        fx = (x * nx) % 1 - .5; fy = (y * ny) % 1 - .5; g = 1 - ss(np.maximum(abs(fx), abs(fy)), .5 - kalin * 1.6, .5 - kalin * 1.2)
    else:                     # 'cam': doğramalı cam nx x ny
        fx = (x * nx) % 1; fy = (y * ny) % 1; t = kalin
        g = ss(np.minimum(fx, 1 - fx), t * .5, t * .62) * ss(np.minimum(fy, 1 - fy), t * .5, t * .62)
        e = np.minimum(np.minimum(x, 1 - x), np.minimum(y, 1 - y) * 1.6); g *= ss(e, .06, .07)
    gc = rgb(cam) * (1 + n * .10 + (y - .5) * .5)[..., None]
    if tip == 'cam': gc += (ss(noise(8, 2.6, 1, 6), .4, 1.8) * .05)[..., None] * np.array([.8, .9, 1.])
    c = rgb(cerceve) * (1 + n * .025)[..., None] * (1 - g[..., None]) + gc * g[..., None]
    return c, -g * .05

def kapi(tip='ahsap', renk='#5B3D29', kanat=2, tabla=3, demir='#2E2A26', kemer=0., **k):
    x, y = _uv()
    if tip == 'demir':
        c, H = metal(renk=renk, leke='#7A4A2E', guc=.35); px, py = kanat, 4
    else:
        c, H = tahta(1.6, 2.6, renk, .16 if tip == 'ahsap' else .4, seed=21); px, py = kanat, tabla
    fx = (x * kanat) % 1; gap = 1 - ss(np.minimum(fx, 1 - fx), .006, .016); shade = np.ones((N, N))
    if tip == 'ahsap':        # çakma tahta, demir kuşaklar ve kabaralar
        for b in (.14, .5, .84):
            on = (np.abs(y - b) < .022); c[on] = rgb(demir) * 1.15; H = H + on * .012
            r = np.hypot(((x * 12) % 1 - .5) / 12 * 1.0, y - b); on2 = r < .009; c[on2] = rgb('#57504A'); H = H + on2 * .01
    else:                     # tablalı
        fy = (y * py) % 1; e = np.minimum(np.minimum(fx, 1 - fx) * 1.0, np.minimum(fy, 1 - fy))
        rim = ss(e, .10, .12); in2 = ss(e, .17, .21); H = H - rim * .02 + in2 * .015
        shade = 1 - .22 * (rim - in2)
    c = c * (shade * (1 - .75 * gap))[..., None]
    return c, H - gap * .01

def kafes(renk='#5B3D29', n=14, cam='#1C1814', **k):
    x, y = _uv(); a = ((x + y) * n) % 1; b = ((x - y) * n) % 1
    g = ss(np.minimum(np.minimum(a, 1 - a), np.minimum(b, 1 - b)), .13, .19)[..., None]
    c = rgb(renk) * (1 + noise(5, 1.6, 2, 100) * .06)[..., None]
    return c * (1 - g) + rgb(cam) * g, -g[..., 0] * .02

def panjur(renk='#5F6E58', kanat=2, **k):
    x, y = _uv(); f = (y * 34) % 1; fx = (x * kanat) % 1; e = np.minimum(np.minimum(fx, 1 - fx), np.minimum((y * 2) % 1, 1 - (y * 2) % 1) * 1.3)
    r = ss(e, .07, .085); c = rgb(renk) * (1 + noise(6, 1.6, 2, 100) * .05)[..., None]
    c = c * (1 - r * .42 * ss(f, .45, 1.))[..., None]; c *= (1 - .6 * (1 - ss(np.minimum(fx, 1 - fx), .004, .012)))[..., None]
    return c, r * (1 - f) * .012

def duz(renk='#1B1917', leke=.03, **k):
    return rgb(renk) * (1 + noise(17, 2.2, 1, 60) * leke)[..., None], np.zeros((N, N))

# ---------------------------------------------------------------- malzeme kataloğu
# ad: (üretici, tile (m) ya da None=0-1 UV, varsayılanlar, pürüz, metal)
K = {}
def tanim(ad, fn, tile, /, rough=.9, metal_=0., nguc=1., alfa=None, **kw):
    """alfa=(yakın, orta, uzak piksel): fn (renk, alfa) döndürür; doku alfa kanallı PNG olur (glTF alphaMode MASK), normal haritası yoktur."""
    K[ad] = dict(fn=fn, tile=tile, rough=rough, metal=metal_, nguc=nguc, kw=kw)
    if alfa: K[ad]['alfa'] = alfa

tas, tug = 'tas', 'tugla'
tanim('kesme-tas', orgu, (4, 4), siralar=[(.5, tas)] * 8, uzun=(.7, 1.3), derz=.008, kabar=.008)
tanim('kesme-tas-kucuk', orgu, (3, 3), siralar=[(.3, tas)] * 10, uzun=(.35, .8), derz=.008, kabar=.007)
tanim('kesme-tas-osmanli', orgu, (4, 4), tas='#C9BEA6', siralar=[(.36, tas), (.42, tas), (.34, tas), (.4, tas), (.38, tas)] * 2, uzun=(.5, 1.1), derz=.006, kabar=.005, jitter=.05)
tanim('kesme-tas-iri', orgu, (6, 6), siralar=[(.62, tas), (.55, tas), (.7, tas), (.6, tas), (.53, tas)] * 2, uzun=(.9, 1.7), derz=.012, kabar=.02, egri=.006, asinma=1)
tanim('isodomik', orgu, (4.8, 4.8), tas='#C6B594', siralar=[(.48, tas)] * 10, uzun=(1.15, 1.25), derz=.006, kabar=.012, egri=.002)
tanim('moloz-tas', foto_doku, (3.6, 3.6), ad='old_stone_wall', renk='#A89C86', derin=.03)
tanim('moloz-kesme', foto_doku, (4.2, 4.2), ad='medieval_blocks_05', renk='#B8AA92', kontrast=.8, doygun=.25, derin=.03)
tanim('moloz-kaba', foto_doku, (3, 3), ad='medieval_blocks_02', renk='#A89A84', kontrast=.8, doygun=.2, derin=.04)
tanim('tugla-bizans', orgu, (2.4, 2.4), siralar=[(.09, tug)] * 27, tugla='#A5593F', harc='#C9B49A', derz=.042, tugla_boy=.36, kabar=.006, egri=.003, jitter=.10)
tanim('tugla-osmanli', orgu, (2.4, 2.4), siralar=[(.06, tug)] * 40, tugla='#A8583C', harc='#CDBFA8', derz=.022, tugla_boy=.28, kabar=.004, egri=.002, jitter=.10)
tanim('tugla-1890', orgu, (2, 2), siralar=[(.075, tug)] * 27, tugla='#A65A42', harc='#C4B8A6', derz=.012, tugla_boy=.225, kabar=.003, egri=.001, jitter=.08)
tanim('almasik-bizans', orgu, (4, 3.6), siralar=([(.09, tug)] * 5 + [(.225, tas)] * 6) * 2, tugla='#A5593F', harc='#CDBDA4', derz=.03, uzun=(.3, .6), kabar=.009, egri=.004, jitter=.09)
tanim('almasik-osmanli', orgu, (3.2, 3.2), siralar=([(.06, tug)] * 3 + [(.31, tas)] + [(.31, tas)]) * 4, tugla='#A8583C', harc='#CDBFA8', derz=.018, uzun=(.4, .8), kabar=.005, egri=.002)
tanim('sur-theodosius', orgu, (5, 5), siralar=([(.085, tug)] * 5 + [(.25, tas)] * 7) * 2 + [(.085, tug)] * 0, tas='#B9AD96', tugla='#A5593F', harc='#CBBCA2', derz=.028, uzun=(.3, .65), kabar=.012, egri=.005, jitter=.09)
tanim('kerpic', orgu, (3, 3), siralar=[(.11, tas)] * 27, tas='#B08E66', harc='#A3835E', derz=.014, uzun=(.36, .46), kabar=.003, egri=.004, jitter=.05)
tanim('siva', siva, (4, 4)); tanim('siva-kirec', siva, (4, 4), renk='#E6DDCB', leke=.045)
tanim('siva-eski', siva, (5, 5), renk='#D9C6A2', leke=.09, catlak=.6)
tanim('stuko', siva, (4, 4), renk='#E3D9C6', leke=.03, foto_ad='white_plaster_02')
tanim('kiremit-alaturka', kiremit, (3.2, 3.2), tip='alaturka', adim=.2, sira=.32, renk='#A4604A')
tanim('kiremit-bizans', kiremit, (3.6, 3.6), tip='alaturka', adim=.3, sira=.4, renk='#A05E48')
tanim('kiremit-roma', kiremit, (4.2, 4.0), tip='roma', adim=.52, sira=.5, renk='#A8664E')
tanim('kiremit-korinth', kiremit, (5.36, 4.416), tip='korinth', adim=.67, sira=.552, renk='#AE7258', jitter=.07)
tanim('kiremit-priene', kiremit, (4.24, 4.2), tip='korinth', adim=.53, sira=.6, renk='#AE7258', jitter=.09)
tanim('kiremit-marsilya', kiremit, (2.4, 3.2), tip='marsilya', adim=.24, sira=.35, renk='#A8624A', jitter=.06)
tanim('kursun', kursun, (3, 4.8), rough=.62)
tanim('ahsap', tahta, (2.4, 2.4), renk='#6B4A33'); tanim('ahsap-gri', tahta, (2.4, 2.4), renk='#857767', foto_ad='weathered_planks')
tanim('ahsap-dis', tahta, (3, 3), renk='#8A6A4C', en=.2, yatay=True, bindirme=.012)
tanim('ahsap-boyali', tahta, (3, 3), renk='#B98B6A', en=.2, yatay=True, bindirme=.012, boya=1., jitter=.03)
tanim('ahsap-duz', tahta, (2, 2), renk='#D8CDB8', en=1., boya=1., jitter=.01)
tanim('mermer', mermer, (4, 4), rough=.6); tanim('mermer-levha', mermer, (4, 4), blok=(1.0, 2.0), rough=.55)
tanim('mermer-blok', mermer, (4, 4), blok=(1.33, .5), guc=.35, rough=.65); tanim('mermer-beyaz', mermer, (4, 4), renk='#E6E1D6', guc=.25, rough=.6)
tanim('mermer-doseme', mermer, (6, 6), blok=(1.2, .75), guc=.4, rough=.6)
tanim('porfir', benek, (2, 2), rough=.5); tanim('granit', benek, (2, 2), renk='#9C9188', b1='#D2C9BE', b2='#4C4845', oran=.16, rough=.6)
tanim('granit-pembe', benek, (2, 2), renk='#A9847A', b1='#D6BDB2', b2='#54423E', oran=.16, rough=.55)
tanim('yesil-bres', benek, (2, 2), renk='#5F7060', b1='#A9B3A2', b2='#2E3A32', oran=.18, rough=.5)
tanim('tunc', metal, (1.5, 1.5), renk='#6A5238', leke='#6F8A74', guc=.45, rough=.5, metal_=.6)
tanim('yaldiz', metal, (1.5, 1.5), renk='#D2A448', leke='#A87A30', guc=.3, rough=.32, metal_=.9)
tanim('demir', metal, (1.5, 1.5), renk='#4B4743', leke='#6B4A36', guc=.35, rough=.65, metal_=.3)
tanim('demir-boyali', metal, (1.5, 1.5), renk='#6D746F', leke='#7A5A44', guc=.18, rough=.7)
tanim('toprak', foto_doku, (4, 4), ad='dirt', renk='#A08864', kontrast=.5, derin=.01)
tanim('cakil', foto_doku, (3, 3), ad='forest_ground_04', renk='#A3947A', kontrast=.6, doygun=.2)
tanim('cim', foto_doku, (4, 4), ad='sparse_grass', renk='#7C7C4E', kontrast=.6, doygun=.3)
tanim('kaldirim', foto_doku, (3, 3), ad='stone_pathway', renk='#A89B86', kontrast=.8, doygun=.15, derin=.03)
tanim('kaldirim-iri', orgu, (5, 5), siralar=[(.6, tas), (.7, tas), (.55, tas), (.65, tas)] * 2, uzun=(.7, 1.3), tas='#A9A294', harc='#857B6A', derz=.02, kabar=.02, asinma=1.)
tanim('parke', doseme, (2.6, 2.6)); tanim('arnavut', doseme, (2.2, 2.2), ad='cobblestone_floor_08', renk='#96908A')
tanim('kaya', foto_doku, (5, 5), ad='rock_face_03', renk='#9A8C76', kontrast=.9, doygun=.15, derin=.08)
tanim('hasir', tahta, (1.6, 1.6), renk='#B79A62', en=.06, jitter=.12, derz=.01)
tanim('saz', tahta, (1.6, 2.4), renk='#A98F5E', en=.035, jitter=.16, derz=.008)
tanim('bez', siva, (2, 2), renk='#D9CBAE', leke=.05, foto_ad='white_stucco')
# açıklık dolguları (0-1 UV)
tanim('p-osmanli', pencere, None, rough=.7, tip='osmanli'); tanim('p-bizans', pencere, None, rough=.6, tip='bizans', cerceve='#CFC8B8', nx=4, ny=7)
tanim('p-cam', pencere, None, rough=.45, tip='cam', nx=2, ny=3, kalin=.14, cerceve='#D9D2C2')
tanim('p-cam-4', pencere, None, rough=.45, tip='cam', nx=4, ny=6, kalin=.16, cerceve='#D9D2C2')
tanim('k-ahsap', kapi, None, tip='ahsap'); tanim('k-tabla', kapi, None, tip='tabla'); tanim('k-demir', kapi, None, tip='demir', renk='#4E4A46', rough=.6)
tanim('k-tunc', kapi, None, tip='tabla', renk='#6E5637', tabla=5, rough=.45)
tanim('kafes', kafes, None); tanim('panjur', panjur, None)
tanim('karanlik', duz, None, renk='#1E1A17', rough=1.)

def _alfali(ad, s, kw, size):
    key = hashlib.sha1(json.dumps([SURUM, ad, kw, s['fn'].__name__], sort_keys=True, default=str).encode()).hexdigest()[:10]; CACHE.mkdir(exist_ok=True); px = s['alfa'][{1024: 0, 512: 1}.get(size, 2)]
    ham, f = CACHE / f'{ad}-{key}-ham.png', CACHE / f'{ad}-{key}-a{px}.png'
    def yaz(im, f): t = f'{f}.{os.getpid()}.tmp'; im.save(t, 'PNG', optimize=True); os.replace(t, f)
    if not ham.exists(): c, a = s['fn'](**kw); yaz(Image.fromarray((np.clip(np.dstack([c, a]), 0, 1) * 255 + .5).astype('uint8'), 'RGBA'), ham)
    if not f.exists():
        im = Image.open(ham); k = px / max(im.size); q = im if k >= 1 else Image.merge('RGBA', [b.resize((max(4, round(im.width * k)), max(4, round(im.height * k))), Image.LANCZOS) for b in im.split()]); yaz(q, f)
    a = np.asarray(Image.open(f), float) / 255; g = a[..., 3] > .5
    return dict(renk=str(f), normal=None, tile=s['tile'], rough=s['rough'], metal=s['metal'], nguc=0., ort=[float(v) for v in a[g][:, :3].mean(0)] if g.any() else [.5] * 3, ad=f'{ad}-{key[:4]}', alfa=True)

def uret(ad, /, size=1024, **over):
    """Malzemeyi üretir, önbellekten verir: dict(renk=yol, normal=yol, tile, rough, metal, ort)."""
    s = K[ad]; kw = {**s['kw'], **over}
    if s['tile']: kw = dict(w=s['tile'][0], h=s['tile'][1], **kw)
    if s.get('alfa'): return _alfali(ad, s, kw, size)
    key = hashlib.sha1(json.dumps([[SURUM, 'lif'] if s['fn'].__name__ in ('tahta', 'kapi') else SURUM, ad, kw, s['fn'].__name__], sort_keys=True, default=str).encode()).hexdigest()[:10]
    CACHE.mkdir(exist_ok=True); base = CACHE / f'{ad}-{key}'; meta = Path(str(base) + '.json')
    if not meta.exists():
        c, H = s['fn'](**kw); c = np.clip(c, .01, .98); tl = s['tile'] or (1.2, 2.)
        def yaz(a, f, q):
            t = f'{f}.{os.getpid()}.tmp'; Image.fromarray((a * 255 + .5).astype('uint8')).save(t, 'JPEG', quality=q, subsampling=0); os.replace(t, f)
        yaz(c, f'{base}-r1024.jpg', 86); yaz(H if H.ndim == 3 else normal_map(H, *tl), f'{base}-n1024.jpg', 82)      # H üç kanallıysa taramanın kendi normal haritasıdır (v7)
        t = f'{meta}.{os.getpid()}.tmp'; Path(t).write_text(json.dumps(dict(ort=[float(v) for v in c.mean((0, 1))]))); os.replace(t, meta)
    out = {}
    for k in 'rn':
        px = min(size, 512) if k == 'n' else size       # normal haritası en çok 512: gözle fark yok, dosya ve GPU belleği yarıya iner
        f = Path(f'{base}-{k}{px}.jpg')
        if not f.exists():
            t = f'{f}.{os.getpid()}.tmp'; Image.open(f'{base}-{k}1024.jpg').resize((px, px), Image.LANCZOS).save(t, 'JPEG', quality=84); os.replace(t, f)
        out[k] = str(f)
    return dict(renk=out['r'], normal=out['n'], tile=s['tile'], rough=s['rough'], metal=s['metal'], nguc=s['nguc'], ort=json.loads(meta.read_text())['ort'], ad=f'{ad}-{key[:4]}')

# ---------------------------------------------------------------- V12: sakin sıva ve kabartmaya uyan kiremit (ist3d/ev12.py kullanır)
KIREMIT12 = {   # adim: kapak sırası aralığı, sira: açık boy, w0/w1: kapağın alt/üst eni, ch: kapak yüksekliği, nx × ny: dokudaki kiremit sayısı
    'alaturka': dict(adim=.245, sira=.41, w0=.186, w1=.150, ch=.074, nx=16, ny=9), 'lakonya': dict(adim=.300, sira=.45, w0=.222, w1=.180, ch=.084, nx=13, ny=9),
    'roma': dict(adim=.390, sira=.43, w0=.206, w1=.170, ch=.086, nx=10, ny=10), 'korint': dict(adim=.500, sira=.52, w0=.180, w1=.180, ch=.085, nx=8, ny=8)}
def siva12(w=4.8, h=4.8, renk='#D9CCB2', sicak='#CDB68F', leke=.075, kir='#8F7D64', dip=0., dokuk=.010, astar='#A8977B', kusak=None, seed=3, el=.65):
    """Elde sıvanmış sakin duvar: iri ve yumuşak ton farkı, mala dalgası, seyrek kılcal çizik, dipte toz ve sıçrama. Harita çatlağı ve boyuna akıntı yok; doku düşeyde yinelendiği için dip kiri de yoktur (onu ev12.kirle köşe tonuyla verir). dip: tek dalgalı kısa duvarda dokuya işlenen toz. dokuk: ince sıvası kalkmış pay (altı kaba astar)."""
    yy = np.indices((N, N))[0]; y = (N - .5 - yy) / N * h; g = noise(seed, 2.9, 1, 7); o = noise(seed + 1, 2.3, 3, 34); f = noise(seed + 2, 1.5, 14, 220); m = mikro('painted_plaster_wall'); s = mikro('yellow_plaster')
    c = rgb(renk) * (1 + g * leke * .55 + o * leke * .42 + f * .011 + m * .014)[..., None]; k = (ss(g * .6 + o * .7, -.3, 1.8) * .55)[..., None]; c = c * (1 - k) + rgb(sicak) * (1 + o * .02 + m * .012)[..., None] * k      # eski badana altından gelen sıcak ton
    a = (ss(noise(seed + 3, 2.6, 1, 10) + o * .25, 1.15, 1.35) * .30)[..., None]; c = c * (1 - a) + np.clip(rgb(renk) * 1.07, 0, 1) * (1 + m * .012)[..., None] * a                                                       # sonradan sürülmüş badana
    n = noise(seed + 12, 2.5, 1, 14) + noise(seed + 13, 1.8, 5, 80) * .28; q = (ss(n, .75, 2.1) * leke * 3.6)[..., None].clip(0, .5); c = c * (1 - q) + rgb(kir) * 1.12 * q                                    # nemli, solgun lekeler: iri ve kenarı yumuşak
    if kusak: q = (ss(y + o * .008, kusak[1] + .02, kusak[1] - .02) * .88)[..., None]; c = c * (1 - q) + rgb(kusak[0]) * (c / rgb(renk)).clip(.6, 1.3) * q
    H = g * .0040 * el + o * .0030 * el + f * .00035 + m * .00045
    if dokuk:
        z = noise(seed + 5, 3.0, 1, 12) + noise(seed + 6, 1.7, 8, 190) * .16; t = np.quantile(z, 1 - dokuk); u = ss(z, t, t + .05); ken = np.exp(-((z - t + .03) / .045) ** 2) * (z < t); ic = rgb(astar) * (1 + mikro('clay_plaster') * .06 + f * .03)[..., None]
        c = c * (1 - .16 * ken)[..., None] * (1 - u[..., None]) + ic * u[..., None] * (1 - .22 * np.exp(-((z - t - .05) / .06) ** 2))[..., None]; H = H - u * .006 + mikro('clay_plaster') * u * .0012
    d = np.abs(noise(seed + 7, 2.2, 2, 26)); q = (1 - ss(d, 0, .010)) * ss(noise(seed + 8, 2.2, 1, 6), .9, 1.7); c = c * (1 - .22 * q)[..., None]                                                                             # tek tük kılcal
    p = (ss(-s, 1.7, 2.9) * .16)[..., None]; c = c * (1 - p) + rgb(kir) * p; n = noise(seed + 9, 1.7, 3, 90); q = ((np.exp(-y / .16) * .50 + np.exp(-y / .55) * .30) * (1 + n * .35) * dip)[..., None].clip(0, .8); c = c * (1 - q) + rgb(kir) * (1 + f * .03)[..., None] * q
    return c, H
def kusakli12(w=4.8, h=3.9, renk='#D3C6B4', tugla='#A05E48', harc='#B9A68A', bant=(.95, 2.25, 3.55), dizi=3, seed=71, **k):
    """Sıvalı duvarda açıkta bırakılmış üçer sıra tuğla kuşak (330 sokağı): sıva kuşağın kenarında düzensiz biter. bant: kuşak ortalarının kotu."""
    k.setdefault('sicak', '#C4B29B'); c, H = siva12(w, h, renk=renk, seed=seed, dokuk=0, **k); yy, xx = np.indices((N, N)); y = (N - .5 - yy) / N * h; x = (xx + .5) / N * w; r = np.random.default_rng(seed); e = noise(seed + 21, 1.9, 3, 80); f = noise(seed + 22, 1.4, 10, 220); a = .074; en = dizi * a; n = round(w / .37); L = w / n; m = mikro('clay_plaster')
    for q, b in enumerate(bant):
        v = y - (b - en / 2) + e * .004; ic = ss(np.minimum(v + .010, en - .004 - v) + e * .006, -.003, .006); j = np.clip(np.floor(v / a), 0, dizi - 1).astype(int); g = v / a - j; u = x / L + (j % 2) * .5 + q * .27 + f * .006; i = np.floor(u).astype(int) % n; t = u - np.floor(u); d = np.minimum(np.minimum(g, .62 - g) * a, np.minimum(t, 1 - t) * L - .005); br = ss(d + f * .0012, 0, .006)
        V = (1 + r.normal(0, .11, (dizi, n)))[j, i]; T = (r.random((dizi, n)))[j, i]; col = np.where((T > .82)[..., None], rgb(tugla) * .72, np.where((T < .18)[..., None], rgb(tugla) * .6 + rgb('#C08F72') * .4, rgb(tugla))) * (V * (1 + m * .05 + f * .05))[..., None]; kap = (ss(noise(seed + 30 + q, 1.6, 6, 160), 1.0, 1.9) * .55)[..., None]; col = col * (1 - kap) + rgb(renk) * .92 * kap
        z = rgb(harc) * (1 + f * .05 + m * .05)[..., None] * (1 - br[..., None]) + col * br[..., None]; c = c * (1 - ic[..., None]) + z * ic[..., None]; H = H * (1 - ic) + (br * .006 - .009 + f * .0006) * ic
    return c, H
def kiremit12(w=None, h=None, tip='alaturka', renk='#A9694C', kir=.24, liken=.16, oynak=.075, seed=5, oluk=0., eksik=0., cesit=0., **k):
    """ev12.kiremit'in kabartmasıyla bire bir aynı düzende çizilmiş dam: u saçak boyunca (kapak ekseni (i+.5)·adim), v saçaktan mahyaya. Gölge renge işlidir (orta ve uzak düzey), normal haritası yalnız yüzey dokusudur (yakında biçimi ağ verir).
    oluk > 0: güneş gören dam (340, 330). Oluk yatağının kapağa göre açıklığıdır; işli gölge azalır, kir kapakla eşittir, dört cins kiremit yalnız açıklıkça ayrılır (türü ayrılınca motorun kiremit boyası damı damalı gösterir). 0: eski, koyu oluk."""
    T = KIREMIT12[tip]; nx, ny = T['nx'], T['ny']; w, h = nx * T['adim'], ny * T['sira']; r = np.random.default_rng(seed); yy, xx = np.indices((N, N)); u = (xx + .5) / N * nx; v = (N - .5 - yy) / N * ny
    du = np.abs(u - np.floor(u) - .5) * T['adim']; kap = du < T['w0'] / 2; i = np.where(kap, np.floor(u), nx + np.floor(u + .5) % nx).astype(int); e = noise(seed + 3, 1.7, 6, 150)
    v1 = v + e * .008; j = np.floor(v1).astype(int) % ny; fv = v1 - np.floor(v1); val = 1 + r.normal(0, oynak, (2 * nx, ny)); cins = r.random((2 * nx, ny)); hue = r.normal(0, .045, (2 * nx, ny)); kop = np.random.default_rng(seed + 77).random((nx, ny)) if eksik else None; V_ = val[i, j].clip(.70, 1.30); H_ = hue[i, j]; C_ = cins[i, j]
    b = np.where((C_ < .16)[..., None], rgb(renk) * .72 + rgb('#C99A78') * .28, np.where((C_ > .87)[..., None], rgb(renk) * .74 + rgb('#6A4A3A') * .26, rgb(renk)))                   # pembe, sıradan, isli kiremit
    if oluk: b = np.where(((C_ > .30) & (C_ < .46))[..., None], rgb(renk) * np.array([.98, .90, .87]), np.where(((C_ > .56) & (C_ < .72))[..., None], rgb(renk) * np.array([1.05, 1.06, 1.06]), b)); b = np.where((C_ > .87)[..., None], rgb(renk) * np.array([.86, .85, .86]), b); H_ = H_ * .35      # al ve soluk turuncu pişmiş kiremit
    if cesit:                                                                 # ayrı ocaktan kiremit: kül rengi, toprak sarısı, gül, yanık
        q_ = np.random.default_rng(seed + 55).random((2 * nx, ny))[i, j]; x0 = 0.
        for pay, ton in ((.07, '#8F857A'), (.13, '#A98260'), (.06, '#97614F'), (.05, '#74574B')): b = np.where(((q_ >= x0) & (q_ < x0 + pay * cesit))[..., None], rgb(ton) * .62 + rgb(renk) * .38, b); x0 += pay * cesit
    m = mikro('clay_plaster') * .035 + noise(seed + 5, 1.6, 5, 260) * .055; c = b * (V_ * (1 + m))[..., None] * (1 + np.stack([H_ * .7, -H_ * .1, -H_ * .9], 2)); yan = (du / (T['w0'] / 2)).clip(0, 1)
    gol = np.where(kap, (1.05 - .20 * yan ** 3) * (1 - .30 * ss(fv, .86, 1.)), (.40 + .16 * ss(du, T['w0'] / 2, T['adim'] / 2)) * (1 - .20 * ss(fv, .84, 1.))); gol *= 1 + .06 * np.exp(-(fv / .06) ** 2)
    if oluk: gol = np.where(kap, (1.04 - .14 * yan ** 3) * (1 - .20 * ss(fv, .88, 1.)), (oluk - .16 * (1 - ss(du, T['w0'] / 2, T['w0'] / 2 + .035))) * (1 - .20 * ss(fv, .88, 1.)))
    if eksik: k_ = kop[np.floor(u).astype(int) % nx, j]; gol = np.where(kap & (k_ < eksik), .50 - .12 * ss(fv, .8, 1.), gol); gol = np.where(kap & (k_ > 1 - 2.2 * eksik) & (fv > .55 + .3 * (k_ > 1 - eksik)), gol * .56, gol)      # düşmüş kapak: altındaki oluk; kırık kapak: üst ucu açık kalır
    c = c * gol[..., None]
    n = noise(seed + 6, 2.2, 1, 22); q = (ss(n + noise(seed + 7, 1.4, 6, 120) * .7, .1, 2.0) * kir * np.where(kap, .75, .85 if oluk else 1.2))[..., None].clip(0, .8); c = c * (1 - q) + rgb('#5B4B3D') * q
    L = noise(seed + 8, 1.25, 16, 150) + noise(seed + 9, 2., 2, 12) * .8; q = ss(L, 1.7, 2.2)[..., None] * liken; c = c * (1 - q) + rgb('#B3A88A') * q; q = ss(-L, 1.8, 2.4)[..., None] * liken * .8; c = c * (1 - q) + rgb('#6E6A48') * q
    return np.clip(c, 0, 1), m * .010 + noise(seed + 10, 1.5, 12, 300) * .0010
tanim('e12-siva', siva12, (4.8, 4.8), rough=.95); tanim('e12-kusakli', kusakli12, (4.8, 3.9), rough=.95)
for _t, _d in KIREMIT12.items(): tanim(f'e12-kiremit-{_t}', kiremit12, (round(_d['nx'] * _d['adim'], 4), round(_d['ny'] * _d['sira'], 4)), rough=.90, tip=_t)

if __name__ == '__main__':
    import sys
    from concurrent.futures import ProcessPoolExecutor
    ads = sys.argv[1:] or list(K)
    with ProcessPoolExecutor(4) as p: rs = list(p.map(uret, ads))
    from PIL import ImageDraw
    W = 10; S = 190; im = Image.new('RGB', (W * S, ((len(ads) + W - 1) // W) * (S + 12))); d = ImageDraw.Draw(im)
    L = np.array([-.5, .55, .67])
    for i, (a, r) in enumerate(zip(ads, rs)):
        c = np.asarray(Image.open(r['renk']), float) / 255; n = np.asarray(Image.open(r['normal']), float) / 127.5 - 1
        sh = np.clip((n @ L) / .67, 0, 1.6)[..., None]; q = Image.fromarray((np.clip(c * (.35 + .65 * sh), 0, 1) * 255).astype('uint8')).resize((S - 4, S - 4))
        im.paste(q, (i % W * S, i // W * (S + 12))); d.text((i % W * S + 2, i // W * (S + 12) + S - 3), a)
    im.save(CACHE / 'katalog.png')
