"""Ayasofya içinin dokuları: altın mozaik, bezeme, mermer kaplama, ajur oyma, yeşil breş, gümüş. (kit/ist3d/dokular.py'ye 'ai-*' adlarıyla eklenir)
Mozaik desenleri taş taneciklerine (tessera) yuvarlanmış koordinatla çizilir: yakından tane, uzaktan desen görünür."""
import numpy as np
from ist3d import dokular as D
from ist3d.dokular import rgb, noise, ss, N, tanim

def _xy(w, h): yy, xx = np.indices((N, N)); return (xx + .5) / N * w, (1 - (yy + .5) / N) * h
def _tane(w, h, t, seed):
    """Tessera ızgarası: tane merkezi (m), tane içi konum, tane başına rastgele (3 kanal)."""
    nx, ny = max(4, round(w / t)), max(4, round(h / t)); x, y = _xy(w, h); u, v = x / w * nx, y / h * ny; j = np.floor(v).astype(int) % ny; i = np.floor(u).astype(int) % nx
    r = np.random.default_rng(seed).random((ny, nx, 3)); return (i + .5) / nx * w, (j + .5) / ny * h, u - np.floor(u) - .5, v - np.floor(v) - .5, r[j, i]
def _bitir(c, fu, fv, r, seed, oynak=.13, egim=.0011):
    c = c * (1 + (r[..., 0] - .5) * 2 * oynak)[..., None]; d = np.maximum(np.abs(fu), np.abs(fv)); g = ss(d, .40, .49); c = c * (1 - .30 * g)[..., None]
    H = (fu * (r[..., 1] - .5) + fv * (r[..., 2] - .5)) * egim * 2 - g * .0007; return c * (1 + noise(seed + 9, 2.2, 1, 14) * .035)[..., None], H
def _kar(c, m, renk): m = np.clip(m, 0, 1)[..., None]; return c * (1 - m) + rgb(renk) * m
ALT, LAC, KIR, YES, AK = '#C99A3E', '#1F3A5A', '#8E3A2C', '#3F6B4A', '#E6DDC8'

def altin(w, h, renk=ALT, seed=3, tane=.016):
    X, Y, fu, fv, r = _tane(w, h, tane, seed); c = np.ones((N, N, 3)) * rgb(renk); c = _kar(c, (r[..., 1] > .88) * .5, '#8C6428'); c = _kar(c, (r[..., 2] > .9) * .5, '#E9CC86'); return _bitir(c, fu, fv, r, seed)
def desen(w, h, hucre=.8, seed=5, tane=.016, zemin=ALT):
    """Altın zeminde baklava ağı, içinde sırayla haç ve dört yapraklı gül."""
    X, Y, fu, fv, r = _tane(w, h, tane, seed); c = np.ones((N, N, 3)) * rgb(zemin); q = lambda a: a - np.floor(a)
    a, b = (X + Y) / hucre, (X - Y) / hucre; fa, fb = q(a) - .5, q(b) - .5; k = (np.floor(a) + np.floor(b)).astype(int) % 2 == 0; e = np.maximum(np.abs(fa), np.abs(fb))
    c = _kar(c, e > .435, LAC); c = _kar(c, (e > .455) & (e < .485), AK)
    px, py = (fa + fb) * .7071, (fa - fb) * .7071; ro, th = np.hypot(px, py), np.arctan2(py, px)
    hac = ((np.abs(px) < .045 + .22 * np.abs(py)) & (np.abs(py) < .25)) | ((np.abs(py) < .045 + .22 * np.abs(px)) & (np.abs(px) < .25)); c = _kar(c, k & hac, KIR)
    gul = ro < .15 + .10 * np.abs(np.cos(2 * th)); c = _kar(c, ~k & gul, YES); c = _kar(c, ~k & (ro < .10), AK); c = _kar(c, ~k & (ro < .065), KIR); return _bitir(c, fu, fv, r, seed)
def kusak(w, h, seed=7, tane=.014, zemin=LAC):
    """Bezeme kuşağı: u boyunca akar, v 0..h bir kuşak. Kenarda inci ve kırmızı şerit, ortada asma dalı ile mücevher sırası."""
    X, Y, fu, fv, r = _tane(w, h, tane, seed); v = Y / h; c = np.ones((N, N, 3)) * rgb(zemin); e = np.minimum(v, 1 - v); L = w / max(1, round(w / (h * .8)))
    y = (v - .5) * h; s = np.sin(2 * np.pi * X / L) * h * .16; c = _kar(c, np.abs(y - s) < h * .03, ALT)
    for of, sg in ((0., 1), (.5, -1)):
        xc = (X / L + of - .25) % 1 - .5; d = np.hypot(xc * L, y + sg * h * .10); c = _kar(c, d < h * .115, ALT); c = _kar(c, d < h * .085, KIR if sg > 0 else YES); c = _kar(c, d < h * .04, AK)
    c = _kar(c, e < .19, ALT); c = _kar(c, (e > .14) & (e < .185), KIR); p = np.abs(((X / (h * .11)) % 1) - .5) < .30; c = _kar(c, (e > .055) & (e < .115), LAC); c = _kar(c, (e > .062) & (e < .108) & p, AK); return _bitir(c, fu, fv, r, seed, .10)
def _iri(X, Y, seed, renk, koyu, guc):
    """Prokonnesos levhası: geniş, eğik ve dalgalı kül rengi damarlar (aynalanınca baklava/kelebek deseni verir)."""
    n = noise(seed, 3.2, 1, 8); k = noise(seed + 1, 2.0, 2, 60); q = 1.15 * Y + .55 * X + n * .17 + k * .012; b = np.sin(2 * np.pi * q) * .5 + .5; b2 = np.sin(2 * np.pi * (2.7 * q + k * .12)) * .5 + .5
    m = np.clip((ss(b, .35, .95) * .55 + b2 ** 6 * .55 + ss(k, .8, 2.4) * .2) * guc, 0, 1)[..., None]; return rgb(renk) * (1 - m) + rgb(koyu) * m
def _damar(X, Y, sik, seed, renk, koyu, guc, egri=.09, yon=.35):
    n = noise(seed, 2.4, 1, 26); b = np.sin(2 * np.pi * (sik * Y + yon * sik * X + n * egri * sik * 6)) * .5 + .5; i = ss(noise(seed + 1, 1.7, 3, 90, aniso=(.5, 1.6)), .3, 2.2); m = np.clip((b ** 2 * .6 + i * .6) * guc, 0, 1)[..., None]; return rgb(renk) * (1 - m) + rgb(koyu) * m
def kaplama(w, h, en=1.3, renkler=(('#D9D3C6', '#8E9296'), ('#CFC9BD', '#7F868C')), cerceve='#4F5F50', boncuk='#E8E2D4', cw=.10, seed=21, boy=None, guc=.75, iri=False):
    """Kitap gibi açılmış mermer levhalar: komşu levhalar birbirinin aynası; arada koyu mermer çerçeve ve beyaz boncuk dizisi. boy: levha boyu (yoksa h)."""
    x, y = _xy(w, h); n = max(2, round(w / en)); en = w / n; boy = boy or h; i = np.floor(x / en).astype(int) % n; f = x / en - np.floor(x / en); fx = np.where(i % 2 == 0, f, 1 - f) * en; j = np.floor(y / boy).astype(int); fy = y / boy - np.floor(y / boy)
    c = np.zeros((N, N, 3))
    ix = np.clip((fx / w * N * 1.).astype(int), 0, N - 1); iy = np.clip(((1 - y / h) * N).astype(int), 0, N - 1)
    for k, (a, b) in enumerate(renkler):
        T = _iri(*_xy(w, h), seed + k * 5, a, b, guc) if iri else _damar(*_xy(w, h), 1.1, seed + k * 5, a, b, guc); s = ((i // 2 + j) % len(renkler)) == k; c[s] = T[iy, (ix + k * 97) % N][s]
    dx = np.minimum(f, 1 - f) * en; dy = np.minimum(fy, 1 - fy) * boy; d = np.minimum(dx, dy); V = _damar(x, y, 2.2, seed + 40, cerceve, '#C9CFC0', .28); m = (d < cw)[..., None]; c = np.where(m, V, c)
    b = (d > cw) & (d < cw + .03); t = np.where(dx < dy, y, x); c = np.where((b & (np.abs((t / .05) % 1 - .5) < .32))[..., None], rgb(boncuk), np.where(b[..., None], rgb('#6E6A60'), c)); g = ss(.006 - np.abs(d - cw), 0, .004)
    c = c * (1 + noise(seed + 3, 1.6, 10, 300) * .02)[..., None] * (1 - .35 * (d < .004))[..., None]; return c, (d < .005) * -.003 + b * .003 - g * .001
def ajur(w, h, hucre=.62, zemin='#5A4D40', tas='#DDD5C4', seed=31):
    """Derin oyulmuş akantus kıvrımı: koyu zemin üstünde beyaz mermer dantel."""
    x, y = _xy(w, h); n = max(1, round(w / hucre)); q = lambda a: a - np.floor(a) - .5; m = np.zeros((N, N), bool)
    for ox, oy, sg in ((0, 0, 1), (.5, .5, -1)):
        px, py = q(x / w * n + ox), q(y / h * max(1, round(h / hucre)) + oy); ro, th = np.hypot(px, py), np.arctan2(py, px)
        m |= (np.abs(ro - .335) < .030) | ((ro < .27) & (np.cos(7 * th + sg * 9 * ro) > .10) & (ro > .06)) | (ro < .045); m |= (np.abs(ro - .43) < .05) & (np.cos(16 * th) > .15)
    e = m.astype(float); e = (e + np.roll(e, 1, 0) + np.roll(e, -1, 0) + np.roll(e, 1, 1) + np.roll(e, -1, 1)) / 5; c = rgb(zemin) * (1 - e)[..., None] + rgb(tas) * e[..., None]; return c * (1 + noise(seed, 1.8, 4, 200) * .04)[..., None], e * .02
def bres(w, h, renk='#3F5A4A', acik='#8FA592', koyu='#22342D', oran=1., seed=41):
    """Yeşil Teselya breşi: koyu yeşil hamurda açık ve kara parçalar."""
    a = noise(seed, 1.2, 20, 150); b = noise(seed + 1, 1.2, 15, 120); l = noise(seed + 2, 2., 1, 16); c = np.ones((N, N, 3)) * rgb(renk); c = _kar(c, ss(b, .55, 1.5) * .6, koyu); c = _kar(c, ss(a, 1.0 / oran, 1.9 / oran) * .62, acik); return c * (1 + l * .09)[..., None], a * .0001
def resim(w, h, dosya, seed=51, tane=.022):
    """PNG'den mozaik (altın zemin): alfa kanalı desen."""
    from PIL import Image
    X, Y, fu, fv, r = _tane(w, h, tane, seed); im = np.asarray(Image.open(dosya).convert('RGBA').resize((N, N), Image.LANCZOS), float) / 255; iy, ix = np.clip(((1 - Y / h) * N).astype(int), 0, N - 1), np.clip((X / w * N).astype(int), 0, N - 1); t = im[iy, ix]
    c = np.ones((N, N, 3)) * rgb(ALT); c = c * (1 - t[..., 3:]) + t[..., :3] * t[..., 3:]; return _bitir(c, fu, fv, r, seed, .10)

tanim('ai-altin', altin, (3.2, 3.2), rough=.42, metal_=.12, nguc=1.); tanim('ai-desen', desen, (3.2, 3.2), rough=.45, metal_=.08); tanim('ai-kusak', kusak, (3.2, 1.), rough=.45, metal_=.08)
tanim('ai-kaplama', kaplama, (5.2, 5.2), rough=.38); tanim('ai-ajur', ajur, (2.48, 2.48), rough=.7); tanim('ai-bres', bres, (2.5, 2.5), rough=.32); tanim('ai-resim', resim, None, rough=.45, metal_=.08)
def doseme(w, h, blok=(2.0, 1.2), renk='#B4B3AE', koyu='#65717C', seed=61):
    """Döşeme: iri Prokonnesos levhaları; damar levhadan levhaya kayar, derzler koyu."""
    x, y = _xy(w, h); ny = round(h / blok[1]); nx = round(w / blok[0]); v = y / h * ny; j = np.floor(v).astype(int) % ny; u = x / w * nx + (j % 2) * .5; i = np.floor(u).astype(int) % nx; r = np.random.default_rng(seed).random((ny, nx, 3))[j, i]
    A = _iri(x, y, seed, renk, koyu, .5); sh = (r[..., 0] * N).astype(int), (r[..., 1] * N).astype(int); yy, xx = np.indices((N, N)); c = A[(yy + sh[0]) % N, (xx + sh[1]) % N] * (.84 + .28 * r[..., 2])[..., None]
    fu, fv = u - np.floor(u), v - np.floor(v); d = np.minimum(np.minimum(fu, 1 - fu) * w / nx, np.minimum(fv, 1 - fv) * h / ny); g = 1 - ss(d, .006, .018); return c * (1 - .5 * g)[..., None] * (1 + noise(seed + 5, 2., 1, 40) * .04)[..., None], -g * .003
tanim('ai-gumus-oyma', ajur, (1.24, 1.24), hucre=.25, zemin='#A19D92', tas='#DEDBD2', rough=.35)
tanim('ai-gumus', D.metal, (1.5, 1.5), renk='#D2D0C8', leke='#9C9A94', guc=.35, rough=.3, metal_=.45)
tanim('ai-doseme', doseme, (6, 6), rough=.3)
if __name__ == '__main__':
    import sys
    from PIL import Image
    L = [altin(3.2, 3.2), desen(3.2, 3.2), kusak(3.2, 1.), kaplama(5.2, 5.2), kaplama(5.2, 5.2, en=.87, renkler=(('#C9B48A', '#8E6E48'), ('#4F6B58', '#A9B8A2'), ('#6E343A', '#B98F8C'), ('#D9D3C6', '#8E9296')), seed=77, boy=2.6), ajur(2.48, 2.48), bres(2.5, 2.5), kaplama(5.2, 5.2, renkler=(('#CFCFCD', '#6F7A84'), ('#BFC1C2', '#626D78')), cerceve='#56625C', cw=.06, guc=.95, iri=True)]
    c = Image.new('RGB', (512 * 4, 1024))
    for k, (a, _) in enumerate(L): c.paste(Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).resize((512, 512), Image.LANCZOS), ((k % 4) * 512, (k // 4) * 512))
    c.save(sys.argv[1], quality=88)
