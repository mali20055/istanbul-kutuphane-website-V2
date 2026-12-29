"""ist3d.yuzey10: V10 yüzey üreticileri. Var olan malzeme adlarını (v7-yalibaski, v7-siva, v7-moloz ...) aynı parametrelerle yeni dokuya bağlar.

    from ist3d import yuzey10 as Y10; Y10.kur1890()     # dönem kitinde, v7 içe alındıktan sonra bir kez

Yalnız çağıran dönem etkilenir; öteki dönemlerin dokusu aynı kalır. İşlev adına kaynağın özeti eklenir: ayar değişince önbellek kendiliğinden yenilenir.
Kurallar: renge gölge pişmez (yalnız gerçek kir çizgisi), kabartma metre ölçüsündedir, her karo dört yandan döşenir.
"""
import hashlib, inspect
from functools import lru_cache
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from . import dokular as D, v7 as V
from .dokular import rgb, foto, mikro, noise, ss, FOTO, N as PX

TAU_ = 2 * np.pi
def _xy(): yy, xx = np.indices((PX, PX)); return (xx + .5) / PX, (PX - .5 - yy) / PX
def _mix(a, b, k): return a * (1 - k[..., None]) + b * k[..., None]
def _z(a): return (a - a.mean()) / (a.std() + 1e-9)
def _yum(a, s): return nd.gaussian_filter(a, s, mode='wrap')

# ================================================================ ağaç
@lru_cache(None)
def _lif(size=PX):
    """Tahta içi lif: üç fotoğrafın tahtaları (kenar derzi atılmış), yatay lif, z-skor. [tahta][satır, sütun]"""
    out = []
    for ad, rot, n, pay in (('wood_planks', False, 9, .13), ('weathered_planks', True, 9, .16)):
        a = np.asarray(Image.open(next((FOTO / ad / 'textures').glob('*_diff*'))).convert('L').resize((1024, 1024), Image.LANCZOS), float)
        if rot: a = np.rot90(a).copy()
        s = _yum(a, (3, 0)).mean(1); h = 1024 / n
        for i in range(n):
            c = int((i + .5) * h); w = int(h * (.5 - pay)); q = a[max(0, c - w):c + w]
            if q.shape[0] < 40: continue
            g = nd.gaussian_filter1d(q, 40, axis=1, mode='wrap'); q = q - g * .75; q = q - nd.gaussian_filter1d(q, 25, axis=0, mode='nearest') * .6; out.append(np.clip(_z(q), -3., 3.))
    return out
def bindirme10(w=2.4, h=2.4, renk='#8B8074', boya=0., dokuk=.25, kontrast=1.15, ciplak='#877F75', seed=5):
    """Yalı baskısı, gerçek bindirme: düz yüzlü tahtalar, altı üsttekinden 14 mm önde ve keskin; 13,5–16,5 cm açık en, ek yerleri, iki çivili dikme hattı, lif tahta boyunca.
    boya=0: gümüş gri-kahve çıplak tahta; boya=1: güneşte ve alt kenarda pul pul kalkmış boya."""
    r = np.random.default_rng(seed); n = round(h / .15); e = r.uniform(.91, 1.09, n); s = np.r_[0, np.cumsum(e / e.sum())]; x, y = _xy(); L = _lif()
    bel = noise(seed + 1, 2.6, 1, 6)[PX // 2] * .0009 / h                                                                   # tahta çok hafif bel verir
    yb = (y + bel[None]) % 1; i = np.clip(np.searchsorted(s, yb.ravel(), 'right') - 1, 0, n - 1).reshape(PX, PX); en = (s[i + 1] - s[i]) * h; f = (yb - s[i]) / (s[i + 1] - s[i]); u = f * en            # u: alt kenardan metre
    # tahta boyu: her sırada bir ya da iki ek
    ek = r.uniform(0, 1, n); iki = r.random(n) < .12; yek = r.random(n) < .42; ek2 = (ek + r.uniform(.38, .62, n)) % 1; a, b = np.minimum(ek, ek2), np.maximum(ek, ek2); a = np.where(iki, a, ek); b = np.where(iki, b, ek); seg = ((x > a[i]) & (x <= b[i]) & iki[i] & ~yek[i]).astype(int)
    de = np.minimum(np.abs(x - a[i]), np.where(iki[i], np.abs(x - b[i]), 9)); de = np.where(yek[i], 9., np.minimum(de, 1 - de) * w)
    # lif: her tahta parçası kendi fotoğraf şeridinden
    G = np.zeros((PX, PX)); K = 2; xi = np.arange(PX)
    for j in range(n):
        rows = np.where((np.arange(PX)[::-1] + .5) / PX >= s[j] - .004)[0]; m = i == j
        for k in (0, 1):
            q = L[int(r.integers(len(L)))]; off = int(r.integers(1024)); fl = r.random() < .5; fv = r.random() < .5; mm = m & (seg == k)
            if not mm.any(): continue
            yy = np.clip((f[mm] * (q.shape[0] - 1)), 0, q.shape[0] - 1); yy = q.shape[0] - 1 - yy if fv else yy; xx = np.where(mm)[1] * K; xx = (-xx if fl else xx) + off; G[mm] = nd.map_coordinates(q, [yy, xx % 1024], order=1, mode='wrap')
    ince = noise(seed + 2, 1.2, 12, 480, aniso=(7, .10)); iri = noise(seed + 3, 1.9, 2, 40, aniso=(1.8, .5)); g = noise(seed + 4, 2.4, 1, 9); lif = G * .72 + ince * .45
    ton = r.normal(0, 1, (n, 2))[i, seg]; hue = r.normal(0, 1, (n, 2))[i, seg]; ton = np.clip(ton, -1.7, 1.7)
    # çiviler: 60 cm'de bir dikme, alt kenardan 28 mm yukarıda
    dk = .6; xm = x * w; ci = np.abs(((xm + .17 + (r.uniform(-.012, .012, n))[i]) % dk) - dk / 2); civ = np.hypot(ci, u - .030); ek_civ = np.hypot(np.abs(de - .028), np.minimum(np.abs(u - .030), np.abs(u - en + .035))); cv = np.minimum(civ, ek_civ); kafa = 1 - ss(cv, .0030, .0046)
    pas = np.exp(-(ci / .0045) ** 2) * ss(.032 - u, 0, .004) * .55 + np.exp(-(cv / .010) ** 2) * .45
    # çıplak ağaç
    t0 = rgb(ciplak if boya else renk); gri = t0.mean() * np.array([1.03, 1.0, .945]); sol = np.clip(.45 + .22 * ton + .20 * iri + .10 * g, 0, 1); c = _mix(np.ones((PX, PX, 3)) * t0 * .90, np.ones((PX, PX, 3)) * gri * 1.13, sol)
    c = c * (1 + np.stack([hue * .012, hue * .002, -hue * .012], 2)) * np.clip(1 + ton * .042 + lif * .085 * kontrast + iri * .025, .45, 1.5)[..., None]
    yar = (1 - ss(np.abs(noise(seed + 5, 1.6, 3, 90, aniso=(7, .10))), 0, .035)) * ss(noise(seed + 6, 2., 1, 9, aniso=(1.6, .6)), .55, 1.3); c *= (1 - .42 * yar)[..., None]                   # boyuna çatlak
    nem = np.exp(-u / .013) * (.55 + .30 * np.clip(iri + g * .5, -1, 1.5)); c = _mix(c, rgb('#51473D'), np.clip(nem, 0, 1) * .42)                                            # su tutan alt kenar
    H = np.zeros((PX, PX)); kal = 0.
    if boya:
        p0 = rgb(renk); solm = np.clip(.5 + .28 * g + .18 * iri + .10 * ton, 0, 1); p = _mix(np.ones((PX, PX, 3)) * p0 * .965, np.ones((PX, PX, 3)) * (p0 * .90 + .10 * p0.mean() + .035), solm) * np.clip(1 + ton * .016 + lif * .022 + mikro('painted_plaster_wall') * .010, .6, 1.4)[..., None]
        z = noise(seed + 7, 1.7, 3, 170, aniso=(2.0, .5)) + noise(seed + 8, 1.3, 30, 420, aniso=(1.6, .6)) * .22 + g * .55 + ton * .40 + 1.15 * np.exp(-u / .016) + .8 * np.exp(-de / .02) + .55 * np.exp(-(cv / .012) ** 2) + lif * .16; t = np.quantile(z, 1 - dokuk * .85); k = _yum(ss(z, t - .02, t + .07), .8)
        ken = np.exp(-((z - t + .035) / .045) ** 2) * (z < t + .02); p = p * (1 + .10 * ken)[..., None]; c = _mix(p, c * 1.02, k); kal = (1 - k) * .0005
    c = _mix(c, rgb('#6B4A35'), np.clip(pas, 0, 1) * (.55 if not boya else .34)); c = _mix(c, rgb('#4A423B'), kafa * .8)
    c *= (1 - .72 * np.exp(-(de / .0024) ** 2))[..., None]                                                                                                      # ek derzi
    kir = ss(u - en, -.016, -.002); c = _mix(c, rgb('#3B342D'), kir * .66); c = c * (1 + .06 * ss(.006 - u, 0, .004) * (1 - nem * .5))[..., None]                                    # bindirme altında biriken kir, düz alt kenarda aşınma
    ucu = r.uniform(-.0012, .0012, (n, 2))[i, seg]; H = np.clip(1 - f, 0, 1) * .015 + ucu + lif * .00022 * (1 - .5 * boya) + kal - yar * .0018 - .004 * np.exp(-(de / .0026) ** 2) + kafa * .0012 - (np.abs(f - .5) * 2) ** 2 * .0012
    return np.clip(c, .02, .96), H

# ================================================================ sıva
def _kopuk(seed, lo=1, hi=26, dis=.13):
    """Sıva dökülme alanı: iri, bütün parça; kenarı kısa kırıklarla düzensiz (benek değil)."""
    a = _yum(np.random.default_rng(seed).normal(size=(PX, PX)), 1); return noise(seed, 3.1, lo, hi) + noise(seed + 1, 1.9, 9, 60) * dis + noise(seed + 2, 1.2, 50, 260) * dis * .32
def _alt(alt, alt_renk, seed, w):
    """Sıva altı örgüsü: gerçek ölçüde. (renk, normal)"""
    if alt == 'tugla': return tugla10(renk=alt_renk or '#8F6350', rep=max(1, round(w / 2.)), seed=seed)
    if alt == 'moloz': return moloz10(renk=alt_renk or '#9C907B', rep=max(1, round(w / 2.4)), seed=seed)
    if alt == 'bagdadi': return _bagdadi(w, seed)
    return V.tarama(ad='clay_plaster', renk=alt_renk or '#A58259', rep=2, seed=seed)
def _bagdadi(w, seed):
    x, y = _xy(); k = round(w / .038); f = (y * k) % 1; i = (y * k).astype(int) % k; r = np.random.default_rng(seed); t = r.uniform(.82, 1.12, k)[i]; g = noise(seed, 1.3, 6, 420, aniso=(.08, 6)); cit = ss(np.minimum(f, 1 - f), .10, .15); har = ss(noise(seed + 1, 1.9, 4, 90), -.4, .4); a = rgb('#85745D') * (t * (1 + g * .11))[..., None]; b = _mix(np.ones((PX, PX, 3)) * rgb('#2A241E'), np.ones((PX, PX, 3)) * rgb('#978A74'), har); return _mix(b, a, cit), D.normal_map(cit * .007 + har * .004, w, w)
def siva10(w=4., h=4., renk='#D9CDB4', leke=.07, dokuk=.0, alt='tugla', alt_renk=None, catlak=.7, seed=3, koyu='#8C7F6A', dip=0.):
    """Sakin kireç badana: mala dalgası, üst üste badana tonları, birkaç düzgün onarım yaması, seyrek kıl çatlak, dipten yükselen nem ve tuz.
    dokuk: dökülen pay; kenarı keskin, 14 mm kalın iki kat sıva (badana, kaba astar), altından gerçek ölçülü örgü. dip>0: dökülme ve nem karonun altında toplanır (v = 0 yer)."""
    x, y = _xy(); Y = y * h; g = noise(seed, 2.8, 1, 7); o = noise(seed + 1, 2.1, 3, 40); ince = noise(seed + 2, 1.3, 40, 460); mp = mikro('painted_plaster_wall'); mw = mikro('white_plaster_02'); fr = noise(seed + 3, 1.7, 4, 160, aniso=(1.6, .5))
    c0 = rgb(renk); c = np.ones((PX, PX, 3)) * c0; bad = ss(noise(seed + 4, 2.7, 1, 12) + fr * .10, -.25, .25); c = _mix(c * .985, c * np.array([1.03, 1.022, 1.00]), bad)                          # iki badana katı
    c = c * (1 + g * leke * .28 + o * leke * .16 + mp * .013 + mw * .010 + ince * .008 + fr * .008)[..., None]
    H = g * .0022 + o * .0011 + fr * .00028 + mw * .00016 + mp * .0002
    r = np.random.default_rng(seed + 50); T = noise(seed + 5, 2., 2, 60) * .012                                                                                            # onarım: malayla çekilmiş, köşesi yuvarlak yama
    for _ in range(3):
        cx, cy, a, b, q = r.uniform(0, 1), r.uniform(.05, .95), r.uniform(.05, .13), r.uniform(.04, .10), r.uniform(-.25, .25); X = (x - cx + .5) % 1 - .5; Z = (y - cy + .5) % 1 - .5; X, Z = X + Z * q, Z - X * q; d = np.maximum(np.abs(X) - a, np.abs(Z) - b) + T + .02 * ((np.abs(X) / a) ** 2 * (np.abs(Z) / b) ** 2); k = ss(-d, -.002, .006); tn = r.choice([1.035, .955, 1.02]); c = _mix(c, c0 * np.array([tn, tn * .995, tn * .985]) * (1 + mp * .012 + fr * .012)[..., None], k * .72); H = H + k * .0016
    st = noise(seed + 6, 1.7, 3, 150, aniso=(.22, 5.5)); c = _mix(c, rgb(koyu), ss(st + g * .35, 1.25, 2.9) * leke * 3.2)                                                     # seyrek ince akıntı
    nem = (np.exp(-Y / (.42 + .13 * np.clip(o, -1.5, 1.5))) + np.exp(-(h - Y) / .16)) * (.5 if dip else .0); tuz = np.exp(-((Y - .62 - o * .16 - g * .08) / .13) ** 2) * ss(noise(seed + 7, 1.6, 6, 180), -.3, 1.1) * (1 if dip else 0); c = _mix(c, c * np.array([.70, .67, .60]), np.clip(nem, 0, 1)); c = _mix(c, np.ones((PX, PX, 3)) * rgb('#D8D2C4'), tuz * .38)
    d = np.abs(noise(seed + 8, 2.3, 2, 34) + noise(seed + 9, 1.6, 20, 160) * .05); cat = (1 - ss(d, 0, .014)) * ss(noise(seed + 10, 2.2, 1, 5), .55, 1.2) * catlak; c *= (1 - .45 * cat)[..., None]; H = H - cat * .0022
    if not dokuk: return np.clip(c, .02, .97), D.normal_map(H, w, h)
    b, bn = _alt(alt, alt_renk, seed + 11, w); f = _kopuk(seed + 13); f = f + (dip * (1.5 * (np.exp(-Y / .55) + np.exp(-(h - Y) / .12)) - .35 * ss(Y, 1.2, 2.6) * (1 - ss(Y, h - .9, h - .1))) if dip else 0); t1 = np.quantile(f, 1 - dokuk); gen = np.clip(noise(seed + 16, 2.3, 2, 30), -1.4, 1.6); t2 = t1 - .085 * (1.25 + gen)                       # t1: örgü açık; t2–t1: yalnız badana ve ince kat dökük, kaba astar görünür
    A = ss(f, t1, t1 + .012); B = ss(f, t2, t2 + .010); ast = c0 * np.array([.86, .835, .79]) * .55 + rgb('#A89B85') * .45; ast = ast * (1 + ince * .05 + mikro('clay_plaster') * .055 + o * .03)[..., None]
    b = _mix(b, np.ones((PX, PX, 3)) * rgb('#B5A992') * (1 + ince * .05)[..., None], ss(noise(seed + 17, 1.9, 5, 90) - (f - t1) * 3.2, .2, 1.5) * .5)                                       # örgüde kalan sıva
    kes = np.exp(-((f - t1 + .010) / .012) ** 2)[..., None]; kes2 = np.exp(-((f - t2 + .008) / .009) ** 2)[..., None]; c = _mix(c, ast, B); c = c + kes2 * .045 * (1 - B[..., None]); c = c * (1 + kes * .10); c = _mix(c, b, A)
    c = c * (1 - .16 * np.exp(-(((f - t1) - .03) / .03) ** 2) * A)[..., None]; H = H - B * .005 - A * .011; n1 = D.normal_map(H + ince * .0005 * B, w, h); return np.clip(c, .02, .97), np.where((A > .5)[..., None], V._kat(n1, bn), n1)

# ================================================================ taş ve tuğla
def moloz10(w=2.4, h=2.4, renk='#A0947E', ad='medieval_blocks_05', harc='#A3967F', doygun=.28, kontrast=.86, guc=.95, rep=1, leke=.035, seed=1, nem=0., **k):
    """Moloz örgü: gerçek boyda (12–45 cm), yüzü yontulup sıraya oturtulmuş küfeki ve arada kama taşı; harç kireç renginde ve geri çekilmiş. Taş taş ton farkı fotoğraftan."""
    a = V._duzle(foto(ad, PX, False, rep), 5.); l = _z(_yum(a.mean(2), 1.6 / rep)); kr = _z(_yum((a.max(2) - a.min(2)) / np.maximum(a.max(2), .01), 2.5 / rep)); c = V._boya(a, renk, kontrast, doygun); n = noise(seed, 2.4, 1, 12); o = noise(seed + 1, 1.8, 5, 120)
    if ad == 'medieval_blocks_05': c = _mix(c, rgb(harc) * np.clip(1 + _z(a.mean(2) - _yum(a.mean(2), 6)) * .07, .6, 1.3)[..., None], ss(kr * .6 - l * .7, .25, 1.1) * .55)                                              # derz: kireç harcı (fotoğraftaki toprak harç yerine)
    c = c * (1 + n * leke + o * .02)[..., None]; c = _mix(c, rgb('#67654C'), ss(n + o * .5, 1.0, 2.4) * .12); return np.clip(c, .02, .96), V._nor(ad, PX, False, rep, guc)
def tugla10(w=2., h=2., renk='#96654F', seed=1, kontrast=1.05, doygun=.42, tuz=.30, guc=1.15, rep=1, harc='#B4A790', ad='church_bricks_03', **k):
    """1890 harman tuğlası (6 cm sıra): tuğla tuğla ton farkı, soluk kireç harcı, tuz kusması ve ince is; bağıran kırmızı yok."""
    a = V._duzle(foto(ad, PX, False, rep), 5.); c = V._boya(a, renk, kontrast, doygun); n = noise(seed, 2.4, 1, 10); o = noise(seed + 1, 1.8, 4, 110); lum = _z(a.mean(2)); doy = _yum((a.max(2) - a.min(2)) / np.maximum(a.max(2), .02), 1. / rep)
    hm = ss(lum * .35 - _z(doy), .35, 1.15); c = _mix(c, rgb(harc) * np.clip(1 + lum * .11, .5, 1.3)[..., None], hm * .88); c = c * (1 + n * .045 + o * .02)[..., None]
    c = _mix(c, rgb('#B9AD99') * (1 + o * .05)[..., None], ss(noise(seed + 2, 1.9, 3, 70) + lum * .25, .7, 2.2) * tuz); c = _mix(c, rgb('#5C4A40'), ss(noise(seed + 3, 1.9, 2, 60, aniso=(.5, 2.4)) - n * .3, .9, 2.4) * .30); return np.clip(c, .02, .96), V._nor(ad, PX, False, rep, guc)
def eskitas10(w=2.6, h=2.6, **k): return moloz10(w, h, **{**dict(ad='old_stone_wall', kontrast=1.05, doygun=.30, guc=1.35), **k})

def kufeki10(w=2., h=2., renk='#AFA48D', koyu='#7A6F5C', seed=41, asin=1.):
    """Küfeki / kesme taş yüzü, derzsiz (söve, eşik, basamak): tarak izi, kavkı boşluğu, yer yer cilalanmış aşınma, su karası. Parça kenarını geometri verir."""
    g = noise(seed, 2.6, 1, 9); o = noise(seed + 1, 1.9, 3, 80); ince = noise(seed + 2, 1.2, 40, 480); tk = noise(seed + 3, 1.2, 30, 260, aniso=(.35, 2.2)); mk = mikro('large_sandstone_blocks'); q = noise(seed + 4, 1.1, 45, 210); cu = ss(q + g * .3, 2.45, 3.2) * asin
    c = rgb(renk) * (1 + g * .040 + o * .030 + ince * .020 + tk * .016 + mk * .022)[..., None]; c = _mix(c, rgb('#A48E6C') * (1 + ince * .03)[..., None], ss(noise(seed + 5, 2.2, 1, 24), .7, 2.2) * .30); c = _mix(c, rgb('#8F8E84'), ss(-g + o * .4, .6, 2.2) * .28)
    c = _mix(c, rgb(koyu), ss(noise(seed + 6, 1.8, 2, 110, aniso=(.45, 2.4)) + o * .3, 1.0, 2.7) * .34); c = _mix(c, rgb('#6E6A50'), ss(noise(seed + 7, 1.7, 6, 120) + g * .4, 1.5, 2.6) * .30); c *= (1 - .38 * cu)[..., None]
    return np.clip(c, .02, .96), D.normal_map(g * .0014 + o * .0006 + tk * .00035 + mk * .00022 - cu * .0035, w, h)
def levha10(w=3., h=2.9, renk='#A09784', derz='#6C6250', siralar=(.52, .40, .53, .48, .43, .54), uzun=(.38, .92), aralik=.014, seed=23, ton=.075, cila=.5, ot=.12, kabar=.010, **k):
    """Kaldırım ve sahanlık taşı: elle yontulmuş, birbirini tutmayan levhalar; taş taş ton ve damar farkı, aşınıp parlamış orta, kırık köşe, toprak dolu derz. siralar: v yönünde sıra eni (m)."""
    x, y = _xy(); r = np.random.default_rng(seed); S = np.r_[0, np.cumsum(np.array(siralar) / sum(siralar))]; dal = noise(seed + 1, 2.1, 2, 40) * .0045; dal2 = noise(seed + 2, 2.1, 2, 40) * .0045; yy = (y + dal / h) % 1; j = np.clip(np.searchsorted(S, yy.ravel(), 'right') - 1, 0, len(siralar) - 1).reshape(PX, PX)
    ID = np.zeros((PX, PX), int); D_ = np.full((PX, PX), 9.); no = 0; FX = np.zeros((PX, PX)); FY = np.zeros((PX, PX))
    for q in range(len(siralar)):
        c = [0.]
        while c[-1] < w - uzun[0] * .6: c.append(c[-1] + r.uniform(*uzun))
        c = np.array(c); c = c / c[-1] if len(c) > 2 else np.array([0, .5, 1.]); of = r.uniform(0, 1); m = j == q; eg = r.uniform(-.05, .05, len(c)); eg[-1] = eg[0]; vv = (yy[m] - S[q]) * h; en = (S[q + 1] - S[q]) * h; xx = (x[m] + of + dal2[m] / w) % 1; k_ = np.clip(np.searchsorted(c, xx, 'right') - 1, 0, len(c) - 2); sol = c[k_] * w + eg[k_] * (vv - en / 2); sag = c[k_ + 1] * w + eg[k_ + 1] * (vv - en / 2); X = xx * w
        D_[m] = np.minimum(np.minimum(X - sol, sag - X), np.minimum(vv, en - vv)); ID[m] = no + k_; FX[m] = (X - sol) / np.maximum(sag - sol, .05) - .5; FY[m] = vv / en - .5; no += len(c) - 1
    kr = noise(seed + 3, 1.8, 5, 130); d = D_ - np.maximum(0, kr - .7) * .006 - .012 * ss((np.abs(FX) * 2) ** 5 * (np.abs(FY) * 2) ** 5 + kr * .06, .42, .9); T = np.clip(r.normal(0, ton, no), -1.9 * ton, 2.1 * ton)[ID]; U = r.normal(0, .020, no)[ID]; P = r.uniform(-.0035, .0035, no)[ID]; E1, E2 = r.uniform(-.004, .004, no)[ID], r.uniform(-.004, .004, no)[ID]
    g = noise(seed + 4, 2.4, 1, 14); o = noise(seed + 5, 1.8, 4, 140); ince = noise(seed + 6, 1.2, 40, 480); mk = mikro('large_sandstone_blocks'); mr = mikro('rock_face_03'); of = r.integers(0, PX, (no, 2)); I = np.indices((PX, PX)); mm = mr[(I[0] + of[ID, 0]) % PX, (I[1] + of[ID, 1]) % PX]; tas = ss(d, aralik * .5, aralik * .5 + .006); ken = ss(d, aralik * .5, aralik * .5 + .045); orta = ss(d, .03, .14)
    c = rgb(renk) * (1 + T + g * .025 + o * .030 + ince * .022 + mm * .040 + mk * .018)[..., None] * (1 + np.stack([U, U * .15, -U], 2)); c = _mix(c, c * 1.07, orta * cila * ss(g + o * .3, -.8, 1.4)); c = _mix(c, rgb('#7E735E') * (1 + o * .05)[..., None], (1 - ken) * .42)
    c = _mix(c, rgb('#6A5F4F'), ss(noise(seed + 7, 2., 2, 60) + o * .3, 1.0, 2.5) * .30); q = np.abs(noise(seed + 8, 2.1, 3, 60)); cat = (1 - ss(q, 0, .020)) * ss(noise(seed + 9, 2., 1, 8), .7, 1.4); c *= (1 - .40 * cat)[..., None]
    t = rgb(derz) * (1 + ince * .08 + o * .06)[..., None]; t = _mix(t, np.ones((PX, PX, 3)) * rgb('#6B6D42'), ss(noise(seed + 10, 1.6, 8, 180) + g * .5, 1.5 - 4 * ot, 2.2) * .8 * (ot > 0)); c = _mix(t, c, tas)
    H = tas * (.004 + P + E1 * FX * 2 + E2 * FY * 2) + ken * kabar + (o * .0008 + mm * .0005 + g * .0012 + ince * .0002) * tas - cat * .003; return np.clip(c, .02, .96), D.normal_map(H, w, h)
def bordur10(w=3., h=1.5, renk='#ABA391', **k): return levha10(w, h, renk, siralar=(.3, .3, .3, .3, .3), uzun=(.62, 1.18), aralik=.007, seed=33, ton=.055, cila=.7, ot=0., kabar=.007)
def mermer10(w=3., h=3., renk='#BDB6A9', seed=61):
    """Açık havada yaşlanmış Marmara mermeri, derzsiz levha: silik gri bant, erimiş pürüzlü yüz, ince yağmur izi, kireç."""
    x, y = _xy(); g = noise(seed, 2.6, 1, 8); o = noise(seed + 1, 1.8, 4, 110); ince = noise(seed + 2, 1.2, 60, 480); yol = noise(seed + 3, 2.4, 1, 30) * .055; bant = np.sin(TAU_ * (6 * y + x + yol * 9)) * .5 + np.sin(TAU_ * (13 * y + 2 * x + yol * 17)) * .3; da = ss(bant + o * .12, .25, 1.) * .30
    c = rgb(renk) * (1 + g * .032 + o * .022 + ince * .012)[..., None]; c = _mix(c, rgb('#8E9090'), da); c = _mix(c, rgb('#B3A283'), ss(noise(seed + 4, 2.2, 1, 26) + o * .2, .6, 2.3) * .26); c = _mix(c, rgb('#6F6A60'), ss(noise(seed + 5, 1.7, 3, 170, aniso=(.35, 4.)) + g * .4, 1.2, 2.9) * .26); c = _mix(c, rgb('#D3CDC0'), ss(noise(seed + 6, 1.8, 2, 120, aniso=(.4, 3.)), 1.5, 2.8) * .35)
    cu = ss(noise(seed + 7, 1.3, 40, 260), 2.2, 3.1); return np.clip(c * (1 - .25 * cu)[..., None], .02, .96), D.normal_map(g * .0008 + o * .0004 + ince * .00012 - cu * .0016, w, h)

# ================================================================ yerleştirme
def yuksek(m, sinir=4.2):
    """Karosu 4 m olan sıvada dip nemi yalnız yere yakındır: sıva bu kottan yukarı çıkıyorsa (kâgir ev, yan duvar) dip kapatılır, yoksa her 4 m'de yatay kara çizgi olur; dökük pay da azalır."""
    for a, v in list(m.over.items()):
        d, k = v if isinstance(v, tuple) else (v, {})
        if d == 'v7-siva' and k.get('dip') is None and any(mat == a and max(q[1] for q in uv) > sinir for F in m.parts.values() for _, mat, uv, _ in F if uv): m.over[a] = (d, dict(k, dip=0., dokuk=k.get('dokuk', 0) * .7))
def kaydir(m, tohum, adlar=('v7-siva', 'v7-yalibaski', 'v7-moloz', 'v7-moloz-ince', 'v7-tugla', 'v7-kesme')):
    """Döşenen dokuyu her modelde ve her cephede u yönünde kaydırır (v = kot, dokunulmaz): aynı leke iki evde aynı yere düşmez. Ağ değişmez."""
    S = {a for a, (d, _) in m.over.items() if d in adlar}
    for F in m.parts.values():
        for q, (Q, mat, uv, ton) in enumerate(F):
            if mat not in S or len(Q) < 3: continue
            n = (Q[1] - Q[0]).cross(Q[2] - Q[0])
            if n.length < 1e-9 or abs(n.normalized().z) > .5: continue
            k = 0 if abs(n.y) > abs(n.x) and n.y < 0 else 1 if abs(n.y) > abs(n.x) else 2 if n.x > 0 else 3; d = (tohum * 1.6180 + k * 1.37) % 9.; F[q] = (Q, mat, [(a + d, b) for a, b in uv], ton)

# ================================================================ bağlama
def _ozet(*F):
    for f in F:
        if not hasattr(f, '_oz'): f.__name__ += '_' + hashlib.sha1((inspect.getsource(f) + ''.join(inspect.getsource(q) for q in {'bindirme10': (_lif,), 'siva10': (_kopuk, _alt, _bagdadi, moloz10_ham, tugla10_ham), 'eskitas10': (moloz10_ham,), 'bordur10': (levha10_ham,)}.get(f.__name__, ()))).encode()).hexdigest()[:8]; f._oz = 1
moloz10_ham, levha10_ham, tugla10_ham = moloz10, levha10, tugla10
_ozet(bindirme10, siva10, moloz10, eskitas10, tugla10, kufeki10, mermer10, levha10, bordur10)
D.tanim('y10-kaldirim', levha10, (3, 2.9), rough=.86); D.tanim('y10-bordur', bordur10, (3, 1.5), rough=.80); D.tanim('y10-kufeki', kufeki10, (2, 2), rough=.88); D.tanim('y10-mermer', mermer10, (3, 3), rough=.62)
D.tanim('y10-moloz-ince', eskitas10, (2.6, 2.6), rough=.94, renk='#9C8E77'); D.tanim('y10-siva', siva10, (4, 4), rough=.93)
D.tanim('y10-moloz', moloz10, (2.4, 2.4), rough=.94)
def dukkan_ici10(seed=31, **k):
    """Derin dükkân ağzının arka yüzü (0–1): gün ışığı alan sıvalı iç duvar, iki tahta raf, küp, testi, sepet; yerde küp dizisi. Ortaçağ dükkânı için sade."""
    r = np.random.default_rng(seed); x, y = _xy(); g = noise(seed, 2.4, 1, 14); o = noise(seed + 1, 1.7, 6, 160); c = rgb('#7D6E59') * (1 + g * .07 + o * .035)[..., None]; H = np.zeros((PX, PX)); c = c * (.52 + .60 * ss(.95 - y, 0, .75) * (1 - .45 * np.abs(x - .5) ** 1.5 * 2))[..., None]
    zem = y < .05; c = np.where(zem[..., None], rgb('#6E614F') * (1 + o * .06)[..., None], c); K = ['#8C5C42', '#9A6B4C', '#7A5038', '#A5794F', '#8A7A5C', '#6E5B45']
    def kap(cx, y0, w, h, tur, q):
        nonlocal c, H
        v = (y - y0) / h; u = (x - cx) / (w / 2); pr = np.interp(v, *(([0, .12, .55, .80, .88, .95, 1], [.45, .62, 1., .62, .36, .36, .50]) if tur == 0 else ([0, .3, .62, .85, 1], [.62, .92, 1., .74, .80]) if tur == 1 else ([0, .85, 1], [.74, 1., 1.04]))); m_ = (np.abs(u) < pr) & (v > 0) & (v < 1); t = np.clip(u / np.maximum(pr, .05), -1, 1); isik = .52 + .56 * np.sqrt(1 - t ** 2) - .14 * t; d = rgb(q) * isik[..., None]
        if tur == 2: d = d * (1 + .13 * np.sign(np.sin(u * 26) * np.sin(v * 24)))[..., None]
        c = np.where(m_[..., None], d * (1 + o * .05)[..., None], c); H = np.where(m_, .02 * np.sqrt(1 - t ** 2), H)
    for j, ys in enumerate((.42, .66)):
        c = c * (1 - .38 * np.exp(-(ys - .02 - y).clip(0) / .05) * (y < ys - .02))[..., None]; b = (y > ys - .022) & (y < ys + .004) & (x > .07) & (x < .93); c = np.where(b[..., None], rgb('#6A563F') * (1 + _z(noise(seed + 5, 1.8, 3, 90, aniso=(7, .10))) * .08)[..., None], c); H = np.where(b, .03, H); X = .10
        while X < .86: w = r.uniform(.06, .12); kap(X + w / 2, ys + .004, w, w * r.uniform(1.15, 1.6), int(r.choice((0, 0, 1, 2))), K[r.integers(len(K))]); X += w * r.uniform(1.12, 1.6)
    X = .06
    while X < .84: w = r.uniform(.13, .20); kap(X + w / 2, .035, w, w * r.uniform(1.05, 1.5), int(r.choice((0, 1, 2))), K[r.integers(len(K))]); X += w * r.uniform(1.08, 1.5)
    return np.clip(c, .02, .9), H
D.tanim('y10-dukkan-ici', dukkan_ici10, None, rough=.92)
def kur1890():
    D.tanim('v7-yalibaski', bindirme10, (2.4, 2.4), rough=.84); D.tanim('v7-siva', siva10, (4, 4), rough=.93, dip=.55)
    D.tanim('v7-tugla', tugla10, (2, 2), rough=.92)
    D.tanim('v7-moloz', moloz10, (2.4, 2.4), rough=.94); D.tanim('v7-moloz-ince', eskitas10, (2.6, 2.6), rough=.94, renk='#9C8E77')
