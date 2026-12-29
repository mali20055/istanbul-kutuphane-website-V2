"""Süleymaniye içinin dokuları: saf düzenli halı, İznik çinisi, kalem işi, iki renkli kemer taşı, yazı yuvarlakları (kit/ist3d/dokular.py'ye 'su-*' adlarıyla eklenir)."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from ist3d import dokular as D
from ist3d.dokular import rgb, noise, ss, N, tanim
AK, LAC, FIR, KIR, YES, ALT = '#E9E4D6', '#234A86', '#3E9AA6', '#A8382C', '#3F7350', '#C49A48'
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def _xy(w, h): yy, xx = np.indices((N, N)); return (xx + .5) / N * w, (1 - (yy + .5) / N) * h
def _kar(c, m, renk): m = np.clip(np.asarray(m, float), 0, 1)[..., None]; return c * (1 - m) + (rgb(renk) if isinstance(renk, str) else renk) * m
def _duz(renk): return np.ones((N, N, 3)) * rgb(renk)
q = lambda a: a - np.floor(a) - .5
def _cicek(px, py, r, n=8, iç=.35):
    ro, th = np.hypot(px, py), np.arctan2(py, px); return ro < r * (.72 + .28 * np.cos(n * th)), ro < r * iç, ro
def hali(w, h, en=.75, boy=1.5):
    """Saf seccade düzeni: yan yana mihrap gözleri, kırmızı zemin; üst sıra koyu, köşelikler lacivert, aralarda sarı şerit."""
    x, y = _xy(w, h); nx, ny = round(w / en), round(h / boy); i, j = np.floor(x / en).astype(int) % nx, np.floor(y / boy).astype(int) % ny; u, v = (x / en - np.floor(x / en)) * en, (y / boy - np.floor(y / boy)) * boy
    k = (i + j) % 2; c = np.where((k == 0)[..., None], rgb('#7E1E1C'), rgb('#8C2A22')); a = np.abs(u - en / 2); r = en / 2 - .075
    kem = 1.08 + np.maximum(0, .24 * (1 - (a / r) ** 1.5)); c = _kar(c, (v > kem) & (v < boy - .09), '#1F2E4E'); c = _kar(c, (np.abs(v - kem) < .016) & (a < r), '#C9A24E')
    # köşelikte küçük rumi, ortada kandil ve şemse
    p, o, _ = _cicek(q(x / .15) * .15, q(y / .15) * .15, .052, 6); c = _kar(c, p & (v > kem + .03) & (v < boy - .11), '#A67B3A')
    ro = np.hypot((u - en / 2) * 1.35, v - .62); c = _kar(c, (ro < .20) & (np.cos(10 * np.arctan2(v - .62, u - en / 2)) * .03 + ro < .185), '#2A3C5E'); c = _kar(c, ro < .115, '#B98B43'); c = _kar(c, ro < .075, '#7E1E1C')
    c = _kar(c, (a < .012) & (v > .84) & (v < 1.26), '#C9A24E'); c = _kar(c, np.hypot(a * 1.5, v - .92) < .05, '#C9A24E')
    p, _, _ = _cicek(q(x / .125) * .125, q(y / .125 + .5) * .125, .03, 5); c = _kar(c, p & (ro > .24) & (v < kem - .05) & (a < r - .04) & (v > .1), '#5A1414')
    e = np.minimum(np.minimum(u, en - u), np.minimum(v, boy - v)); c = _kar(c, e < .075, '#22314F'); b = np.where(np.minimum(u, en - u) < np.minimum(v, boy - v), y, x); c = _kar(c, (e > .018) & (e < .058) & (np.abs(q(b / .075)) < .28), '#B98B43'); c = _kar(c, (e > .062) & (e < .075), '#CDB98C')
    lif = noise(4, 1.2, 60, 500); c = c * (1 + noise(5, 2., 1, 22) * .055 + lif * .05)[..., None] * (.93 + .07 * np.sin(y / .012 * 2 * np.pi))[..., None]; return c, lif * .0012
def cini(w, h, zemin=AK, seed=3):
    """Beyaz zeminde lacivert, firuze, mercan kırmızısı çiçekler; dal kıvrımları; karo derzleri."""
    x, y = _xy(w, h); c = _duz(zemin); g = .96; X, Y = q(x / g), q(y / g)
    for of, f in ((0, 1), (.5, -1)):
        a, b = q(x / g + of) * g, q(y / g + of) * g; ro, th = np.hypot(a, b), np.arctan2(b, a)
        s = np.abs(ro - .30 - .05 * np.cos(4 * th)) < .011; c = _kar(c, s, YES)
        for k in range(4):
            t = np.pi / 4 + k * np.pi / 2 + (.0 if f > 0 else np.pi / 4); p, i, _ = _cicek(a - .30 * np.cos(t), b - .30 * np.sin(t), .085, 5); c = _kar(c, p, LAC if f > 0 else FIR); c = _kar(c, i, KIR)
        p, i, _ = _cicek(a, b, .17, 8, .55); c = _kar(c, p, LAC if f > 0 else KIR); p2, i2, _ = _cicek(a, b, .115, 8, .45); c = _kar(c, p2, AK if f > 0 else FIR); c = _kar(c, i2, KIR if f > 0 else AK)
        yp = (np.abs(np.sin(2 * th + f * ro * 9)) < .13) & (ro > .19) & (ro < .27); c = _kar(c, yp, YES)
    d = np.minimum(.12 - np.abs(q(x / .24)) * .24, .12 - np.abs(q(y / .24)) * .24); c = c * (1 - .35 * (d < .0022))[..., None] * (1 + noise(seed, 2, 2, 30) * .035)[..., None]; return c, (d < .003) * -.0012
def bordur(w, h, zemin=LAC):
    """Çini bordürü: u boyunca akar."""
    x, y = _xy(w, h); v = y / h; c = _duz(zemin); L = w / 4; e = np.minimum(v, 1 - v); s = np.sin(2 * np.pi * x / L) * h * .17; z = (v - .5) * h; c = _kar(c, np.abs(z - s) < h * .028, AK)
    for of, sg, r in ((.25, 1, KIR), (.75, -1, FIR)):
        a = q(x / L - of + .5 + .5) * L if False else (((x / L - of + .5) % 1) - .5) * L; p, i, _ = _cicek(a, z - sg * h * .17 * .55, h * .19, 8, .5); c = _kar(c, p, AK); c = _kar(c, i, r)
    c = _kar(c, e < .13, FIR); c = _kar(c, (e > .10) & (e < .13), AK); d = .12 - np.abs(q(x / .24)) * .24; return c * (1 - .3 * (d < .002))[..., None], (d < .003) * -.001
def kalem(w, h, zemin='#DED4BF', hucre=2.0, guc=.8, seed=9):
    """Kireç sıva üstünde seyrek kalem işi: kızıl ve lacivert şemseler, ince rumi ağ."""
    x, y = _xy(w, h); c = _duz(zemin) * (1 + noise(seed, 2.2, 1, 40) * .045)[..., None]
    for of, r1, r2 in ((0, '#97402F', '#33527E'), (.5, '#33527E', '#97402F')):
        a, b = q(x / hucre + of) * hucre, q(y / hucre + of) * hucre; p, i, ro = _cicek(a, b * .86, .30, 8, .5); c = _kar(c, p * guc, r1); p2, i2, _ = _cicek(a, b * .86, .21, 8, .45); c = _kar(c, p2 * guc, zemin); c = _kar(c, i2 * guc, r2)
        c = _kar(c, (np.abs(ro - .37) < .014) * guc * .8, '#B08A48'); th = np.arctan2(b, a); c = _kar(c, ((np.abs(np.sin(4 * th) * .06 + ro - .62) < .012) * guc * .55), '#6E7F66')
    return c, noise(seed + 1, 1.8, 3, 120) * .0006
def kusak(w, h, zemin='#27426B'):
    x, y = _xy(w, h); v = y / h; c = _duz(zemin); L = w / 4; e = np.minimum(v, 1 - v); z = (v - .5) * h; a = q(x / L) * L; b = q(x / L + .5) * L
    p, i, _ = _cicek(a, z, h * .27, 8, .5); c = _kar(c, p, ALT); c = _kar(c, i, '#8E3527'); p, i, _ = _cicek(b, z, h * .17, 6, .5); c = _kar(c, p, '#D9CFB8'); c = _kar(c, i, '#3F7350'); c = _kar(c, np.abs(z - np.sin(2 * np.pi * x / L) * h * .1) < h * .018, '#D9CFB8')
    c = _kar(c, e < .15, '#8E3527'); c = _kar(c, (e > .115) & (e < .15), ALT); return c * (1 + noise(3, 2, 2, 60) * .04)[..., None], np.zeros((N, N))
def serit(w, h, a='#D3C7AE', b='#8A5444'):
    """İki renkli kemer taşları: v boyunca sırayla."""
    x, y = _xy(w, h); v = y / h * 4; j = np.floor(v).astype(int) % 2; c = np.where((j == 0)[..., None], rgb(a), rgb(b)); d = np.minimum(v - np.floor(v), 1 - v + np.floor(v)); g = d < .012; return c * (1 + noise(6, 1.8, 2, 200) * .06)[..., None] * (1 - .4 * g)[..., None], g * -.004
def mukarnas(w, h, tas='#D6CBB4'):
    """Petek sıraları: aşağı doğru sivrilen gözler, gölgeli."""
    x, y = _xy(w, h); n, m = 5, 4; j = np.floor(y / h * m).astype(int); u = q(x / w * n + (j % 2) * .5); v = y / h * m - np.floor(y / h * m); ic = np.sqrt(np.clip(1 - (u / .46) ** 2, 0, 1)) * .8; g = ss(ic - v, 0, .5); c = _duz(tas) * (1 - .48 * g)[..., None]; c = _kar(c, (np.abs(v - ic) < .05) * .5, '#B08A48'); return c, -g * .03
def _yazi(metin, yol_r=None, ek=None):
    im = Image.new('L', (N, N), 0); return im
def yuvarlak(w=1, h=1, metin='الله', zemin='#1F3B66', yazi='#D9B765', kenar=ALT, satir=None):
    """Yazı yuvarlağı (0-1 UV)."""
    x, y = _xy(2, 2); x -= 1; y -= 1; ro = np.hypot(x, y); c = _duz('#D8CDB6'); c = _kar(c, ro < .98, kenar); c = _kar(c, ro < .93, zemin); c = _kar(c, (ro > .82) & (ro < .84), kenar)
    im = Image.new('L', (N, N), 0); d = ImageDraw.Draw(im); L = metin.split('|')
    for k, s in enumerate(L):
        b = N; f = ImageFont.truetype(F, b); bb = d.textbbox((0, 0), s, font=f, direction='rtl', language='ar'); o = min(N * (1.24 if len(L) == 1 else 1.12) / 2 / (bb[2] - bb[0]) * 1.0, N * (.62 / len(L) + .08) / (bb[3] - bb[1])); f = ImageFont.truetype(F, max(8, int(b * o))); bb = d.textbbox((0, 0), s, font=f, direction='rtl', language='ar'); yy = N / 2 + (k - (len(L) - 1) / 2) * N * .27
        d.text((N / 2 - (bb[0] + bb[2]) / 2, yy - (bb[1] + bb[3]) / 2), s, 255, font=f, direction='rtl', language='ar')
    return _kar(c, np.asarray(im, float) / 255, yazi), np.zeros((N, N))
def kubbe(w=1, h=1, sur=2, metin='إن الله يمسك السماوات والأرض أن تزولا'):
    """Kubbe göbeği (0-1 UV): halka biçiminde ayet, ortada şemse, dışa ışınlar."""
    x, y = _xy(2, 2); x -= 1; y -= 1; ro, th = np.hypot(x, y), np.arctan2(y, x); c = _duz('#DED4BF')
    c = _kar(c, ro < .97 + .02 * np.cos(48 * th), ALT); c = _kar(c, ro < .93, '#1F3B66'); c = _kar(c, (ro > .885) & (ro < .9), ALT); c = _kar(c, ro < .56, ALT); c = _kar(c, ro < .54, '#8E3527'); c = _kar(c, ro < .30 + .20 * np.abs(np.cos(8 * th)) ** .6, '#D9C48E'); c = _kar(c, ro < .24 + .18 * np.abs(np.cos(8 * th)) ** .6, '#1F3B66'); c = _kar(c, ro < .16 + .05 * np.cos(16 * th), ALT)
    s = metin + '    •    '; f = ImageFont.truetype(F, 200); t = Image.new('L', (10, 10)); bb = ImageDraw.Draw(t).textbbox((0, 0), s, font=f, direction='rtl', language='ar'); W, H = int(bb[2] - bb[0]), int(bb[3] - bb[1]); im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).text((-bb[0], -bb[1]), s, 255, font=f, direction='rtl', language='ar'); A = np.asarray(im, float) / 255
    a = ((np.pi / 2 - th) / (2 * np.pi)) % 1; vv = (ro - .60) / (.86 - .60); ix = np.clip((a * 2 % 1 * W).astype(int), 0, W - 1); iy = np.clip(((1 - vv) * H).astype(int), 0, H - 1); return _kar(c, A[iy, ix] * ((vv > 0) & (vv < 1)), '#E2C67E'), np.zeros((N, N))
tanim('su-hali', hali, (6, 6), rough=.95); tanim('su-cini', cini, (1.92, 1.92), rough=.22); tanim('su-bordur', bordur, (1.92, 1.), rough=.22); tanim('su-kalem', kalem, (4, 4), rough=.85); tanim('su-kusak', kusak, (4, 1.), rough=.8)
tanim('su-serit', serit, (2.4, 2.4), rough=.7); tanim('su-mukarnas', mukarnas, (2., 1.6), rough=.7); tanim('su-yuvarlak', yuvarlak, None, rough=.5); tanim('su-kubbe', kubbe, None, rough=.75)
if __name__ == '__main__':
    import sys
    L = [hali(6, 6), cini(1.92, 1.92), bordur(1.92, 1), kalem(4, 4), kusak(4, 1), serit(2.4, 2.4), mukarnas(2, 1.6), yuvarlak(1, 1), yuvarlak(1, 1, 'بسم الله|الرحمن الرحيم', AK, LAC), kubbe(1, 1)]; c = Image.new('RGB', (1500, 600))
    for k, (a, _) in enumerate(L): c.paste(Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).resize((300, 300), Image.LANCZOS), ((k % 5) * 300, (k // 5) * 300))
    c.save(sys.argv[1], quality=88)
