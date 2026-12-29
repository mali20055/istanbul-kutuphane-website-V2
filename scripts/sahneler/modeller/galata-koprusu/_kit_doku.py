"""Dersaadet 1890 sıradan doku kiti: ahşap/kâgir ev, cumba, kapı, pencere, kepenk, baca, çatı, sokak eşyası.

    from _kit_doku import *
    def kur(m): palet(m, 'yipranmis'); govde(m, ...); cati(m, ...)
    calis(kur, BILGI, GORUS, __file__)     # --hizli | (boş: üret+denetle+README) | --bitir (üret+README+önizleme sırası+commit)

Ev ekseni: ön cephe -Y, taban x ∈ [-W/2, W/2], y ∈ [-D/2, D/2]; çıkmalar ön yüzden -Y'ye taşar. Bitişik evde yan saçak 0'dır.
"""
import json, math, os, subprocess, sys
from pathlib import Path
from math import cos, sin, pi, radians, hypot, atan2, sqrt, tan
import numpy as np
from ist3d import *
from ist3d import dokular as dk
from ist3d.dokular import rgb, noise, ss, tanim, N as PX
from mathutils import Vector
TAU = 2 * pi
class Op(Op):
    """Kütüphane Op'u; kemer dilimi `KN` ile sınırlı (ev bütçesi). Büyük kemerde Op.KN = 10 yapılabilir."""
    KN = 6
    def yay(s, w, h, n): return super().yay(w, h, min(n, s.KN))

# ================================================================ dokular (kite özgü)
def _xy(): yy, xx = np.indices((PX, PX)); return (xx + .5) / PX, (PX - .5 - yy) / PX
def d_yalibaski(w=3.2, h=3.2, renk='#8E8376', koyu='#5A4C3E', eski=.6, boya=0., seed=3):
    """Yatay bindirme tahta (yalı baskısı): eşit olmayan tahta enleri, ek yerleri, yıpranma. boya>0: boyalı, yer yer dökülmüş."""
    r = np.random.default_rng(seed); k = round(h / .2); e = r.uniform(.8, 1.25, k); s = np.concatenate([[0], np.cumsum(e / e.sum())]); x, y = _xy()
    i = np.clip(np.searchsorted(s, y[:, 0], 'right') - 1, 0, k - 1); f = (y[:, 0] - s[i]) / (s[i + 1] - s[i]); i = np.repeat(i[:, None], PX, 1); f = np.repeat(f[:, None], PX, 1)
    ek = r.uniform(0, 1, (k, 2)); ek[:, 1] = (ek[:, 0] + r.uniform(.4, .6, k)) % 1; tek = r.uniform(size=k) < .6; a, b = np.sort(ek, 1).T; b = np.where(tek, a, b); j = ((x > a[i]) & (x < b[i])).astype(int)
    g = noise(seed + 1, 1.6, 3, 400, aniso=(7, .1)); g = g[np.indices((PX, PX))[0], (np.indices((PX, PX))[1] + r.integers(0, PX, k)[i]) % PX]; g2 = noise(seed + 2, 2.1, 1, 30)
    v = r.normal(0, .085, (k, 2))[i, j]; t = np.clip(.42 + v * 2.4 + g2 * .20 + (1 - f) * .10, 0, 1) * eski
    c = rgb(renk) * (1 - t[..., None]) + rgb(koyu) * t[..., None]; c *= (1 + v * .7 + g * .075 * (1 - boya * .6))[..., None]
    if boya:
        p = ss(noise(seed + 5, 1.9, 2, 120, aniso=(2.5, .5)) + (f < .12) * .5, 1.15, 1.9) * .75; q = rgb(renk) * (1 + v * .25 + g * .02 + g2 * .02)[..., None]; c = q * (1 - p[..., None]) + c * p[..., None] * .85 + p[..., None] * rgb('#8E8376') * .10
    d = np.minimum(np.abs(x - a[i]), np.abs(x - b[i])) * w; e_ = 1 - ss(d, .003, .008); c *= (1 - .38 * e_)[..., None]
    c *= (1 - .55 * ss(f, .90, 1.) ** 2 - .10 * ss(1 - f, .93, 1.))[..., None]
    return c, (1 - f) * .016 + g * .0007 - e_ * .004
def d_tahta_dik(w=2.4, h=2.4, renk='#6E5A48', eski=.5, seed=8, en=.2): c, H = d_yalibaski(w, h, renk, '#40352B', eski, 0., seed); return np.rot90(c).copy(), np.rot90(H).copy()
def _cerceve(x, y, x0, x1, y0, y1, a): return (x > x0) & (x < x1) & (y > y0) & (y < y1)
def d_pencere(cerceve='#D9C7A6', cam='#23282B', nx=2, ny=2, perde=0., bez='#D8D0BE', kafes=0., krenk='#5A4634', parmak=0, oran=2., kat=2, ust=0., kose=.075, **k):
    """Giyotin (kat=2: iki kanat üst üste) ya da kanatlı pencere. perde: camın alttan perdeli payı; kafes: alttan kafesli pay; parmak: demir parmaklık."""
    x, y = _xy(); n = noise(3, 2, 1, 20); X = x; Y = y * oran                      # Y: en birimiyle
    kx = kose; ic = (np.minimum(X, 1 - X) > kx) & (np.minimum(Y, oran - Y) > kx)
    fx = ((X - kx) / (1 - 2 * kx) * nx) % 1; t = .026 * nx; g = ic & (np.minimum(fx, 1 - fx) > t)
    H = (oran - 2 * kx) / kat; fy = ((Y - kx) / H * ny) % 1; g &= np.minimum(fy, 1 - fy) > .026 * ny / H
    q = ((Y - kx) / H) % 1; g &= (np.minimum(q, 1 - q) * H > .032) | (Y < kx) | (kat == 1)
    c = np.ones((PX, PX, 3)) * rgb(cam) * (.85 + .35 * y + n * .06)[..., None]; c += (ss(noise(8, 2.6, 1, 6), .3, 1.6) * .07)[..., None] * np.array([.8, .92, 1.])
    if perde:
        p = y < perde; f = .86 + .10 * np.sin(x * 64 + noise(5, 2, 1, 6) * .6); c = np.where(p[..., None], rgb(bez) * f[..., None] * .82, c)
    fr = rgb(cerceve) * (1 + n * .03)[..., None]; c = np.where(g[..., None], c, fr); sh = (~g) * .02
    c *= np.where(g & ~(np.roll(g, 9, 0) & np.roll(g, 6, 1)), .62, 1.)[..., None]                        # doğrama gölgesi
    if parmak:
        a = (x * parmak) % 1; b = (y * round(parmak * oran * .55)) % 1; m_ = (np.abs(a - .5) < .035 * parmak / 5) | (np.abs(b - .5) < .03 * parmak / 5); c = np.where(m_[..., None], rgb('#33302C'), c); sh = sh + m_ * .012
    if kafes:
        kk = 13; a = ((x + y * oran) * kk) % 1; b = ((x - y * oran) * kk) % 1; l = (np.minimum(a, 1 - a) < .17) | (np.minimum(b, 1 - b) < .17); ker = (np.minimum(x, 1 - x) < .07) | (np.abs(y - kafes) < .018) | (y < .03) | (np.abs(y - kafes * .5) < .012)
        p = y < kafes + .018; c = np.where((p & (l | ker))[..., None], rgb(krenk) * (1 + n * .06)[..., None], np.where(p[..., None], rgb('#191512'), c)); sh = np.where(p, (l | ker) * .02, sh)
    return c, sh
def d_pencere_p(perv='#D9C7A6', pay=.11, oran=2., **k):
    """Pervazıyla birlikte pencere (yan/arka cepheler için tek yüz): pervaz, denizlik ve iç gölge dokuda."""
    c, H = d_pencere(oran=oran, **k); a, b = pay, pay / oran; x, y = _xy(); n = noise(3, 2, 1, 20)
    sx = np.clip(((x - a) / (1 - 2 * a) * PX), 0, PX - 1).astype(int); sy = np.clip((1 - (y - b) / (1 - 2 * b)) * PX, 0, PX - 1).astype(int); ic = (x > a) & (x < 1 - a) & (y > b) & (y < 1 - b)
    c, H = c[sy, sx], H[sy, sx]; c = c * (1 - .55 * (1 - ss(np.minimum((1 - b - y) * oran, x - a), 0, .05)))[..., None]
    e = np.minimum(np.minimum(x, 1 - x), np.minimum(y, 1 - y) * oran); p = rgb(perv) * (1 + n * .04 - .16 * (e < .012))[..., None]; return np.where(ic[..., None], c, p), np.where(ic, H - .03, .02)
def d_camekan(cerceve='#6E5A48', cam='#262421', nx=4, alt=.28, ust=.16, bez=0., kapi=0, **k):
    """Dükkân/kahvehane camekânı: altta tablalı ahşap, ortada büyük camlar, üstte vasistas. kapi: bu numaralı göz kapıdır (tablalı alt kısa)."""
    x, y = _xy(); n = noise(3, 2, 1, 20); i = np.floor(x * nx); fx = (x * nx) % 1; k_ = np.minimum(fx, 1 - fx); a = np.where((i == kapi - 1), alt * .8, alt) if kapi else alt
    g = (k_ > .07) & (((y > a + .02) & (y < 1 - ust - .02)) | ((y > 1 - ust + .015) & (y < .975)))
    c = np.ones((PX, PX, 3)) * rgb(cam) * (.8 + .5 * y + n * .07)[..., None]; c += (ss(noise(8, 2.6, 1, 6), .3, 1.6) * .06)[..., None]
    if bez: c = np.where(((y > a) & (y < a + bez))[..., None], rgb('#CFC4AC') * (.8 + .1 * np.sin(x * 160))[..., None], c)
    fr = rgb(cerceve) * (1 + n * .05 + noise(6, 1.6, 4, 200, aniso=(.2, 5)) * .05)[..., None]; pan = (y < a) & (k_ > .16) & (y > .05) & (y < a - .05); fr = fr * np.where(pan, .84, 1.)[..., None]
    c = np.where(g[..., None], c, fr); c *= np.where(g & ~(np.roll(g, 9, 0) & np.roll(g, 6, 1)), .6, 1.)[..., None]; return c, (~g) * .02 - pan * .01
def d_kapi(renk='#5B4632', kanat=2, tabla=(.34, .30, .24), demir='#2E2A26', seed=4, eski=.35, tepe=0., cam='#23282B', **k):
    """Tablalı çift kanat ahşap kapı; tepe>0: üst pay camlı tepe penceresi."""
    x, y = _xy(); g = noise(seed, 1.6, 3, 300, aniso=(.12, 6)); n = noise(seed + 1, 2, 1, 14); yy = y / (1 - tepe) if tepe else y; fx = (x * kanat) % 1; ex = np.minimum(fx, 1 - fx) / kanat
    d = np.full((PX, PX), -1.); y0 = .05
    for t in tabla: d = np.maximum(d, np.minimum(np.minimum(ex - .075, (yy - y0) * 2.0), (y0 + t - yy) * 2.0)); y0 += t + .035
    pan = ss(d, 0, .006); ic = ss(d, .035, .05); c = rgb(renk) * (1 + g * .07 + n * .10 * eski)[..., None]; c *= (1 - .30 * (pan - ic) - .05 * ic)[..., None]
    c *= (1 - .7 * (ex < .005))[..., None]; H = -pan * .015 + ic * .012
    for cx in (.5 - .055, .5 + .055): r = np.hypot(x - cx, (yy - .46) * 2.); c = np.where((r < .018)[..., None], rgb('#8A7340'), c)
    if tepe:
        t_ = y > 1 - tepe; g2 = (y > 1 - tepe + .03) & (y < .975) & (np.minimum((x * 3) % 1, 1 - (x * 3) % 1) > .06); c = np.where(t_[..., None], np.where(g2[..., None], rgb(cam), rgb(renk) * 1.1), c)
    return c, H
def d_kepenk(renk='#6E5A48', n=3, seed=6, demir='#34302B', yatay=False, eski=.5, **k):
    """Dükkân kepengi: n kanat, dik tahtalar, demir kuşak ve kol demiri."""
    c, H = d_yalibaski(3., 3., renk, '#40352B', eski, 0., seed); c = np.rot90(c).copy() if not yatay else c; H = np.rot90(H).copy() if not yatay else H; x, y = _xy(); fx = (x * n) % 1 if not yatay else x; e = np.minimum(fx, 1 - fx)
    c *= (1 - .6 * (e < .012))[..., None]
    for b in (.17, .82): on = np.abs(y - b) < .016; c = np.where(on[..., None], rgb(demir) * 1.1, c); H = H + on * .008
    on = np.abs(y - .5) < .013; c = np.where(on[..., None], rgb(demir), c); return c, H + on * .015
def d_cizgi(w=1.6, h=1.6, a='#E2DBC8', b='#96543F', n=5, leke=.05, **k):
    """Tente bezi: dik çizgili."""
    x, y = _xy(); f = (x * n) % 1; t = ss(np.minimum(f, 1 - f), .24, .26); c = rgb(a) * (1 - t[..., None]) + rgb(b) * t[..., None]; c *= (1 + noise(5, 2, 1, 30) * leke + noise(6, 1.2, 80, 400) * .02)[..., None]; return c, noise(7, 2.2, 1, 8) * .004
for a, f, t, kw in (('d-yalibaski', d_yalibaski, (3.2, 3.2), {}), ('d-dik', d_tahta_dik, (2.4, 2.4), {}), ('d-pencere', d_pencere, None, dict(rough=.55)), ('d-pencere-p', d_pencere_p, None, dict(rough=.6)), ('d-camekan', d_camekan, None, dict(rough=.6)), ('d-kapi', d_kapi, None, dict(rough=.8)), ('d-kepenk', d_kepenk, None, {}), ('d-cizgi', d_cizgi, (1.6, 1.6), {})): tanim(a, f, t, **kw)

# ================================================================ palet
AHSAP = dict(yipranmis=('#91867A', '#5C4F43', .8, 0, '#AB9E89'), kararmis=('#5E5348', '#39302A', .7, 0, '#6F6254'), yeni=('#A08A6A', '#74604A', .7, 0, '#B7A384'), asi=('#7A4A3E', '#4F372F', .9, 1, '#CDBD9F'), krem=('#D6C6A6', '#8E8376', .5, 1, '#EAE2CF'),
             sari=('#C6A25C', '#8A7350', .5, 1, '#E6DCC4'), okr=('#AE8A5A', '#6E5A44', .6, 1, '#DCCDAE'), gri=('#9BA09C', '#6E7175', .5, 1, '#E2DDCE'), pembe=('#C4917F', '#8A6A5C', .5, 1, '#E9DFCB'), beyaz=('#E0DACB', '#9A9080', .45, 1, '#EFEADD'))
def palet(m, ad='yipranmis', kiremit='eski', kapi=None, perde=.45, tas='moloz', kafes='#5A4634', **ek):
    """Ortak takma adlar: kap (kaplama), perv (çerçeve/silme), sac (saçak altı), kir (kiremit), tas (zemin/kaide), baca, cam/cam2/kafes/parmak (pencere), kapi, demir."""
    r, k, e, b, p = AHSAP[ad]; d = {'kap': ('d-yalibaski', dict(renk=r, koyu=k, eski=e, boya=b, seed=3 + sum(map(ord, ad)) % 7)), 'perv': ('ahsap-duz', dict(renk=p)), 'sac': ('d-dik', dict(renk='#7D6C5A' if not b else p, eski=.35)),
        'kir': ('kiremit-marsilya', dict(renk='#A8624A')) if kiremit == 'marsilya' else ('kiremit-alaturka', dict(renk={'eski': '#95614C', 'orta': '#A4634A'}[kiremit], yosun=.45 if kiremit == 'eski' else .2, jitter=.13)),
        'tas': {'moloz': ('moloz-tas', dict(renk='#A2937B')), 'siva': ('siva-eski', dict(renk='#C9BBA0', leke=.12)), 'kesme': ('kesme-tas-osmanli', dict(tas='#B8AD98'))}[tas], 'baca': ('tugla-osmanli', dict(tugla='#8F5A44', harc='#B5A68E')),
        'cam': ('d-pencere', dict(cerceve=p, perde=perde)), 'cam2': ('d-pencere', dict(cerceve=p, perde=0.)), 'kafes': ('d-pencere', dict(cerceve=p, kafes=.66, krenk=kafes)), 'parmak': ('d-pencere', dict(cerceve=p, parmak=5, kat=1, ny=3)),
        'kapi': ('d-kapi', dict(renk=kapi or ('#59483A' if not b else '#4A3E33'))), 'demir': ('demir', dict(renk='#33302C')), 'esik': ('mermer-beyaz', dict(renk='#A8A08F'))}
    d.update(ek); _duz(d); m.over = d; m.izgara = 0; return d
def _duz(d):
    """Her pencere dokusunun pervazlı düz eşi: cam → camp, kafes → kafesp…"""
    pv = d['perv'][1].get('renk', '#D9C7A6')
    for k in [k for k, v in d.items() if isinstance(v, tuple) and v[0] == 'd-pencere']: d[k + 'p'] = ('d-pencere-p', dict(d[k][1], perv=pv))

# ================================================================ açıklıklar
class Duz:
    """Pervazı dokuda, duvardan 3 cm taşan düz pencere (10 üçgen; yan ve arka cephe). u ekseni, v altı; w,h pervazsız ölçü."""
    def __init__(s, u, v, w=.72, h=1.42, d='cam', c=.03, pay=.1): s.u, s.v, s.w, s.h, s.d, s.c = u, v - pay, w + 2 * pay, h + 2 * pay, d + 'p', c
def dizi_duz(n, L, v, d=('cam',), kenar=0., **k): return [Duz(kenar + (L - 2 * kenar) * (i + .5) / n, v, d=d[i % len(d)], **k) for i in range(n)]
def uzak_koy(m, p, q, z0, ops, c=.08):
    """Uzak düzeyde açıklıkları duvarın önünde tek dörtgenle gösterir (2 üçgen/açıklık)."""
    with m.at(p[0], p[1], z0, math.degrees(atan2(q[1] - p[1], q[0] - p[0]))):
        G = []                                            # (u0, u1, v0, v1, malzeme, adet)
        for o in sorted([o for o in ops if o and (getattr(o, 'dolgu', None) or getattr(o, 'd', None)) not in getattr(m, 'uzatla', ())], key=lambda o: (round(o.v, 1), o.u)):
            d = getattr(o, 'd', None) or o.dolgu or 'karanlik'; e = .1 if not isinstance(o, Duz) and d + 'p' in m.over else 0; k = (o.u - o.w / 2 - e, o.u + o.w / 2 + e, o.v - e, o.v + o.h + e, d + 'p' if e else d, 1); q = G[-1] if G else None
            pn = lambda s: s.startswith(('cam', 'kafes'))
            if getattr(m, 'uzpen', 0) and q and abs(q[2] - k[2]) < .12 and abs(q[3] - k[3]) < .12 and k[0] - q[1] < .5 and pn(q[4]) and pn(k[4]): G[-1] = (q[0], k[1], *q[2:4], q[4] if q[4].startswith('cam') else k[4], q[5] + 1)
            else: G.append(k)
        for a, b, v, t, d, n in G: m.poly([(a, -c, v), (b, -c, v), (b, -c, t), (a, -c, t)], d, [(0, 0), (n, 0), (n, 1), (0, 1)])
def capraz(m, a, b, w, mat, cift=True):
    """Uzak düzey direği: dikey a-b çubuğu için bir ya da iki çapraz dörtgen (malzeme iki_yuz olmalı)."""
    h = w / 2; m.poly([(a[0] - h, a[1], a[2]), (a[0] + h, a[1], a[2]), (b[0] + h, b[1], b[2]), (b[0] - h, b[1], b[2])], mat)
    if cift: m.poly([(a[0], a[1] - h, a[2]), (a[0], a[1] + h, a[2]), (b[0], b[1] + h, b[2]), (b[0], b[1] - h, b[2])], mat)
def kubbe_uzak(m, x, y, z, r, hk, yuk, mat='kursun', n=8):
    """Orta ve uzak düzey kubbesi: alçak kasnak + yakındakiyle aynı küre eğrisi."""
    Rs = (r * r + yuk * yuk) / (2 * yuk); k = 4 if m.lod == 1 else 2; t0 = math.acos(max(-1., 1 - yuk / Rs)); P = [(Rs * sin(t0 * (1 - i / k)), hk + yuk - Rs + Rs * cos(t0 * (1 - i / k))) for i in range(k + 1)]
    with m.at(x, y, z): m.torna([(r * 1.05, 0), (r * 1.05, hk)], 8, 'tas'); m.torna([(r * 1.05, hk)] + P[1:-1] + [(0, hk + yuk)], n, mat)
def duz_koy(m, p, q, z0, ops, perv='perv'):
    if not ops or m.lod == 2: return
    with m.at(p[0], p[1], z0, math.degrees(atan2(q[1] - p[1], q[0] - p[0]))):
        for o in ops:
            a, b, c, e = o.u - o.w / 2, o.u + o.w / 2, o.v, o.v + o.h; y = -o.c if m.lod == 0 else -.02; m.poly([(a, y, c), (b, y, c), (b, y, e), (a, y, e)], o.d, [(0, 0), (1, 0), (1, 1), (0, 1)])
            if m.lod == 0: m.poly([(b, y, c), (b, 0, c), (b, 0, e), (b, y, e)], perv); m.poly([(a, 0, c), (a, y, c), (a, y, e), (a, 0, e)], perv); m.poly([(a, y, e), (b, y, e), (b, 0, e), (a, 0, e)], perv); m.poly([(a, 0, c), (b, 0, c), (b, y, c), (a, y, c)], perv)
def pen(u, v, w=.72, h=1.42, d='cam', perv='perv', en=.09, cik=.035, den=True, derin=.07, tip='dik', **k):
    """Çerçeveli pencere (~48 üçgen; cik=.012 ile ~26)."""
    return Op(u, v, w, h, tip, derin=derin, dolgu=d, cerceve=(perv, en, cik) if en else None, denizlik=(perv, .06, .05) if den else None, uzakta=False, **k)
def pdizi(n, L, v, bas=0., d=('cam',), kenar=0., **k):
    """n pencere, L boyunca eşit; d sırayla döner."""
    return [pen(bas + kenar + (L - 2 * kenar) * (i + .5) / n, v, d=d[i % len(d)], **k) for i in range(n)]
def kapi_ac(u, w=1.2, h=2.3, d='kapi', perv='perv', v=.02, en=.13, cik=.05, derin=.14): return Op(u, v, w, h, 'dik', derin=derin, dolgu=d, cerceve=(perv, en, cik), uzakta=False)

# ================================================================ gövde
def kutle(m, x0, y0, x1, y1, z0, z1, mat, on=(), sag=(), arka=(), sol=(), yok='', kose=None, kose_en=.15, ust=None, uzak=False):
    """Dört duvar. on/sag/arka/sol: Op listesi, u DIŞARIDAN soldan sağa. yok: atlanan yüzler ('s','g','a','o' = sol, sağ, arka, ön). kose: köşe tahtası malzemesi."""
    F = {'o': ((x0, y0), (x1, y0), on), 'g': ((x1, y0), (x1, y1), sag), 'a': ((x1, y1), (x0, y1), arka), 's': ((x0, y1), (x0, y0), sol)}
    for k, (p, q, o) in F.items():
        if m.lod == 2 and (uzak or k == 'o' and getattr(m, 'uzpen', 0)) and k not in yok: uzak_koy(m, p, q, z0, o)
        if k not in yok: m.duvar(p, q, z0, z1, mat, [i for i in o if not isinstance(i, Duz)]); duz_koy(m, p, q, z0, [i for i in o if isinstance(i, Duz) and (k != 'a' or m.lod == 0)])
    if kose and m.lod < 2:
        t = .025; e = kose_en
        for x, s in ((x0, 1), (x1, -1)):
            m.box(min(x, x + s * e), y0 - t, z0, max(x, x + s * e), y0, z1, kose, ust=False)
    if ust: m.poly([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], ust)
def nis_orta(m, x, y, z0, z1, o, mat, ic, dolgu):
    """Orta düzeyde gerçekten girintili çeşme nişi: ön duvar (−x…x, dışı y) kemer gözüyle birlikte tek çokgen; göz duvar dibine kadar iner (alt kenarı yalağın arkasında)."""
    P = [(o.u - x + a, z0 + (o.v + b if b > 1e-6 else 0)) for a, b in o.yay(o.w, o.h, 4)]; Y = y + o.derin
    m.fill([(a, y, b) for a, b in [(-x, z0), P[0], *P[:1:-1], P[1], (x, z0), (x, z1), (-x, z1)]], mat)
    for (a, b), (c, d) in zip(P[1:], P[2:] + P[:1]): m.poly([(a, y, b), (a, Y, b), (c, Y, d), (c, y, d)][::-1], ic)
    m.fill([(a, Y, b) for a, b in P], dolgu)
def alt_yuz(m, x0, y0, x1, y1, z, mat='sac', ton=.8): m.poly([(x0, y1, z), (x1, y1, z), (x1, y0, z), (x0, y0, z)], mat, ton=ton)
def kusak(m, x0, x1, y, z, h=.16, c=.05, mat='perv', lodmax=1, yan=0.):
    """Ön yüzde yatay silme tahtası; yan>0: yanlara o kadar döner."""
    if m.lod > lodmax: return
    m.box(x0 - (c if yan else 0), y - c, z, x1 + (c if yan else 0), y + yan, z + h, mat, alt=True)
def cati(m, x0, y0, x1, y1, z, egim=.27, on=.75, sag=0., arka=.4, sol=0., tip='besik', mat='kir', alin=.15, duv=None, cikma=(), mahya=True, sac='sac', perv='perv', dis=True, alt2=False):
    """Saçaklı kiremit çatı; z saçak altı (düz tahta). x0..y1 duvar izi. tip: 'besik' (mahya sokağa koşut) | 'kirma'. duv: beşikte yan üçgen malzemesi.
    cikma: [(cx, w, y_on)] cumbaların üstüne taşan kırma burunlar (y_on: burnun saçak ucu). Mahya kotunu verir."""
    X0, X1, Y0, Y1 = x0 - sol, x1 + sag, y0 - on, y1 + arka; ze = z + alin; ym = (Y0 + Y1) / 2; l = m.lod
    if l < 2 or alt2: alt_yuz(m, X0, Y0, X1, Y1, z, sac)
    if l == 2: alin = 0.; ze = z
    def yuz(P, d):                                            # d: saçak yönü; uv saçak boyunca / eğim boyunca
        e = sqrt(1 + egim * egim); T = Vector((-d[1], d[0])); m.poly(P, mat, [(p[0] * T.x + p[1] * T.y, -(p[0] * d[0] + p[1] * d[1]) * e) for p in P])
    def alinlik(a, b):
        if l < 2: m.poly([(*a, z), (*b, z), (*b, ze), (*a, ze)], perv)
    if tip == 'kirma':
        w, d = X1 - X0, Y1 - Y0; r = min(w, d) / 2; zt = ze + egim * r; A, B, C, E = (X0 + r, Y0 + r, zt), (X1 - r, Y0 + r, zt), (X1 - r, Y1 - r, zt), (X0 + r, Y1 - r, zt); a, b, c, e = (X0, Y0, ze), (X1, Y0, ze), (X1, Y1, ze), (X0, Y1, ze); T = w > d
        u = lambda *P: [p for i, p in enumerate(P) if i == 0 or (Vector(p) - Vector(P[i - 1])).length > 1e-4]
        yuz(u(a, b, B, A), (0, -1)); yuz(u(b, c, C, B), (1, 0)); yuz(u(c, e, E, C), (0, 1)); yuz(u(e, a, A, E), (-1, 0))
        for p, q in ((a, b), (b, c), (c, e), (e, a)): alinlik(p[:2], q[:2])
        if dis and l == 0: kiremit_ucu(m, X0, X1, Y0, ze, egim, mat, [(cx - w / 2, cx + w / 2) for cx, w, _ in cikma], kirma=True)
        if l == 0:
            for p, q in ((a, A), (b, B), (c, C), (e, E)): sirt(m, p, q, mat)
            if (Vector(A) - Vector(C)).length > .3: sirt(m, A, C if not T else B, mat)
    else:
        zt = ze + egim * (ym - Y0); yuz([(X0, Y0, ze), (X1, Y0, ze), (X1, ym, zt), (X0, ym, zt)], (0, -1)); yuz([(X1, Y1, ze), (X0, Y1, ze), (X0, ym, zt), (X1, ym, zt)], (0, 1))
        alinlik((X0, Y0), (X1, Y0)); alinlik((X1, Y1), (X0, Y1)); g = duv or 'kap'
        if dis and l == 0: kiremit_ucu(m, X0, X1, Y0, ze, egim, mat, [(cx - w / 2, cx + w / 2) for cx, w, _ in cikma])
        for x, s in ((X1, 1), (X0, -1)):
            P = [(x, Y0, z), (x, Y1, z), (x, Y1, ze), (x, ym, zt), (x, Y0, ze)] if l < 2 else [(x, Y0, z), (x, Y1, z), (x, ym, zt)]; m.fill(P if s > 0 else P[::-1], g)
        if l == 0 and mahya: sirt(m, (X0, ym, zt), (X1, ym, zt), mat)
    for cx, w, yf in cikma:
        h = w / 2; zr = ze + egim * h; e = .0
        if l < 2: alt_yuz(m, cx - h, yf, cx + h, Y0, z, sac)
        yuz([(cx - h, yf, ze), (cx + h, yf, ze), (cx, yf + h, zr)], (0, -1)); yuz([(cx + h, yf, ze), (cx + h, Y0, ze), (cx, Y0 + h, zr), (cx, yf + h, zr)], (1, 0)); yuz([(cx - h, Y0, ze), (cx - h, yf, ze), (cx, yf + h, zr), (cx, Y0 + h, zr)], (-1, 0))
        if dis and l == 0: kiremit_ucu(m, cx - h, cx + h, yf, ze, egim, mat, kirma=True)
        alinlik((cx - h, yf), (cx + h, yf)); alinlik((cx + h, yf), (cx + h, Y0)); alinlik((cx - h, Y0), (cx - h, yf))
        if l == 0: sirt(m, (cx - h, yf, ze), (cx, yf + h, zr), mat); sirt(m, (cx + h, yf, ze), (cx, yf + h, zr), mat); sirt(m, (cx, yf + h, zr), (cx, Y0 + h - .12, zr), mat)
    return zt
def tek_egim(m, x0, x1, yo, ya, z, egim=.3, on=1.3, arka=.3, mat='kir', alin=.12, sac='sac', perv='perv', dis=True, duv='kap'):
    """Tek eğimli (arkaya yükselen) saçaklı çatı; z ön duvar üstü kotu = saçak altı (saçak yatay düz)."""
    Y0, Y1 = yo - on, ya + arka; ze = z + (alin if m.lod < 2 else 0); zt = ze + egim * (Y1 - Y0); e = sqrt(1 + egim * egim)
    m.poly([(x0, Y0, ze), (x1, Y0, ze), (x1, Y1, zt), (x0, Y1, zt)], mat, [(x0, Y0 * e), (x1, Y0 * e), (x1, Y1 * e), (x0, Y1 * e)])
    if m.lod < 2: m.poly([(x0, Y0, z), (x0, yo, z), (x1, yo, z), (x1, Y0, z)], sac, ton=.8); m.poly([(x0, Y0, z), (x1, Y0, z), (x1, Y0, ze), (x0, Y0, ze)], perv)
    m.poly([(x1, Y1, z), (x0, Y1, z), (x0, Y1, zt), (x1, Y1, zt)], duv)
    if m.lod < 2: m.poly([(x0, ya, z), (x0, Y1, z), (x1, Y1, z), (x1, ya, z)], sac)
    for X, s in ((x1, 1), (x0, -1)): P = [(X, Y0, z), (X, Y1, z), (X, Y1, zt), (X, Y0, ze)]; m.poly(P if s > 0 else P[::-1], duv)
    if dis and m.lod == 0: kiremit_ucu(m, x0, x1, Y0, ze, egim, mat)
    return zt
def kiremit_ucu(m, x0, x1, y, z, egim, mat, atla=(), kirma=False, adim=.2):
    """Ön saçakta kapak kiremitlerinin yuvarlak uçları (tane 5 üçgen); dokudaki kapaklarla aynı hizada."""
    from math import ceil, floor
    for i in range(ceil(x0 / adim - .2), floor(x1 / adim - .8) + 1):
        x = (i + .5) * adim
        if any(a - .02 < x < b + .02 for a, b in atla) or (kirma and min(x - x0, x1 - x) < .22): continue
        a, h, t = .068, .046, .30; yo = y - .035; A, B, C, E = (x - a, yo, z - .012), (x + a, yo, z - .012), (x + a * .5, yo, z + h), (x - a * .5, yo, z + h); F = (x, y + t, z + egim * t + .004)
        m.poly([A, B, C, E], mat, [(x - a, 0), (x + a, 0), (x + a, .06), (x - a, .06)]); m.poly([E, C, F], mat, [(x - .03, 0), (x + .03, 0), (x, .3)]); m.poly([B, F, C], mat, [(x + a, 0), (x, .3), (x + .03, .06)]); m.poly([A, E, F], mat, [(x - a, 0), (x - .03, .06), (x, .3)])
def sirt(m, a, b, mat='kir', r=.10):
    """Mahya kapak sırası (üçgen kesit, 6 üçgen)."""
    if getattr(m, 'v12', None) and mat == 'kir': return E12.mahya(m, a, b, mat, w=r * 2.5, h=r * 1.05)
    A, B = Vector(a), Vector(b); t = (B - A).normalized(); s = Vector((0, 0, 1)).cross(t).normalized(); u = Vector((0, 0, r * .75)); L = (B - A).length; d = Vector((0, 0, -.03))
    for q in ([A - s * r + d, A + u, B + u, B - s * r + d], [A + u, A + s * r + d, B + s * r + d, B + u]):
        n = (q[1] - q[0]).cross(q[2] - q[0]); uv = [(0, 0), (.1, 0), (.1, L), (0, L)]; m.poly(q if n.z > 0 else q[::-1], mat, uv if n.z > 0 else uv[::-1])
    for P, s_ in (((A - s * r + d, A + u, A + s * r + d), -1), ((B - s * r + d, B + u, B + s * r + d), 1)):
        n = (P[1] - P[0]).cross(P[2] - P[0]); m.poly(P if n.dot(t) * s_ > 0 else P[::-1], mat)
def baca(m, x, y, z0, h=1.2, w=.45, d=None, mat='baca', sapka=True):
    """Tuğla baca, taşkın başlık, kiremit şapka (~30 üçgen)."""
    if m.lod == 2: return
    d = d or w; m.kutu(x, y, z0, w, d, h, mat, ust=m.lod == 1)
    if m.lod: return
    m.kutu(x, y, z0 + h, w + .12, d + .12, .1, 'tas', alt=True)
    if sapka:
        a, b, z = w / 2 + .02, d / 2 + .02, z0 + h + .1; m.kutu(x, y, z, w * .7, d * .7, .12, 'baca', ust=False); z += .12
        P = [(x - a, y - b, z), (x + a, y - b, z), (x + a, y + b, z), (x - a, y + b, z)]; t = (x, y, z + .2)
        for i in range(4): m.poly([P[i], P[(i + 1) % 4], t], 'kir')
        m.poly(P[::-1], 'kir')
# ================================================================ çıkma ve cumba
def payanda(m, x, y, z, c, h, en=.11, mat='perv', n=3, kal=.12, tam=False):
    """Eli böğründe: duvardan (y, z-h) çıkmanın ucuna (y-c, z) içbükey eğri destek (~6n üçgen)."""
    if m.lod == 2: return
    if m.lod: n = 1
    P = []; b0 = kal * .7
    for i in range(n + 1):
        t = pi / 2 * i / n; a, b = b0 + (c - b0) * (1 - cos(t)), -h + (h - .05) * sin(t); P.append((a, b, max(0., a - kal * cos(t)), min(0., b + kal * sin(t))))
    X0, X1 = x - en / 2, x + en / 2
    for (a0, b0, e0, f0), (a1, b1, e1, f1) in zip(P, P[1:]):
        m.poly([(X0, y - a0, z + b0), (X1, y - a0, z + b0), (X1, y - a1, z + b1), (X0, y - a1, z + b1)], mat, ton=.92)
        if tam and e1 > .02: m.poly([(X1, y - e0, z + f0), (X0, y - e0, z + f0), (X0, y - e1, z + f1), (X1, y - e1, z + f1)], mat, ton=.9)
        for X, s in ((X0, 1), (X1, -1)):
            q = [(X, y - a0, z + b0), (X, y - a1, z + b1), (X, y - e1, z + f1), (X, y - e0, z + f0)]; m.poly(q if s > 0 else q[::-1], mat, ton=.96)
def kavis(m, x0, x1, y, z, c, h, mat='kap', n=4, yan='perv'):
    """Cumba altını saran kesintisiz tahta kavis (Menba-i Füyuzat tipi). (y, z-h) → (y-c, z)."""
    if m.lod == 2: return
    n = n if m.lod == 0 else 1; P = [(c * (1 - cos(pi / 2 * i / n)), -h + h * sin(pi / 2 * i / n)) for i in range(n + 1)]; s = 0
    for (a0, b0), (a1, b1) in zip(P, P[1:]):
        l = hypot(a1 - a0, b1 - b0); m.poly([(x0, y - a0, z + b0), (x1, y - a0, z + b0), (x1, y - a1, z + b1), (x0, y - a1, z + b1)], mat, [(x0, s), (x1, s), (x1, s + l), (x0, s + l)], ton=.85); s += l
    K = [(0, 0)] + P
    for x, sg in ((x0, -1), (x1, 1)):
        Q = [(x, y - a, z + b) for a, b in K]; m.fill(Q[::-1] if sg > 0 else Q, yan)
def cumba(m, cx, y, z0, z1, w=2.4, c=.9, n=3, mat='kap', alt='payanda', ph=1.42, pv=.85, pw=None, d=('cam',), yan=('cam',), katlar=1, hk=None, pay=2, pah=0., perv='perv', dh=1.0, kapak=False, cik=.03, duz='', uzak=False):
    """Kapalı cumba: önde n, yanda 1'er pencere. (z0..z1), katlar>1 ise kat başına hk. alt: payanda | kavis | duz | konsol. pah: ön köşe pahı (m)."""
    X0, X1, Y = cx - w / 2, cx + w / 2, y - c; hk = hk or (z1 - z0) / katlar; pw = pw or min(.8, (w - .16) / n - .16 if not pah else (w - 2 * pah - .1) / n - .14)
    yk = [(X0, y), (X0 + (pah and 0), Y + pah), (X0 + pah, Y), (X1 - pah, Y), (X1, Y + pah), (X1, y)] if pah else [(X0, y), (X0, Y), (X1, Y), (X1, y)]
    for i, (p, q) in enumerate(zip(yk, yk[1:])):
        L = hypot(q[0] - p[0], q[1] - p[1]); on = abs(p[1] - q[1]) < 1e-6; o = []
        for k in range(katlar):
            v = pv + k * hk
            if (duz == 'hep' and on): o += dizi_duz(n, L, v, d, .06, w=pw, h=ph, pay=.07)
            elif duz and not on and yan and L > .55: o.append(Duz(L / 2, v, min(pw, L - .3), ph, yan[k % len(yan)], pay=.07))
            elif on: o += pdizi(n, L, v, w=pw, h=ph, kenar=.06, d=d, perv=perv, en=.07, cik=cik)
            elif yan and L > .55: o.append(pen(L / 2, v, w=min(pw, L - .3), h=ph, d=yan[k % len(yan)], perv=perv, en=.07, cik=cik))
        m.duvar(p, q, z0, z1, mat, [i for i in o if not isinstance(i, Duz)]); duz_koy(m, p, q, z0, [i for i in o if isinstance(i, Duz)], perv)
        if m.lod == 2 and (uzak or on and getattr(m, 'uzpen', 0)): uzak_koy(m, p, q, z0, o)
    P = yk
    if m.lod < 2 and alt != 'kavis': m.fill([(a, b, z0) for a, b in P[::-1]], 'sac')
    if kapak: m.fill([(a, b, z1) for a, b in P], kapak)
    if m.lod == 1 and not pah:
        for k in range(katlar): m.box(X0 - .05, Y - .05, z0 + k * hk, X1 + .05, y, z0 + k * hk + .16, perv, alt=True)
    if m.lod == 0:
        t = .025; e = .12
        if not pah:
            for x, s in ((X0, 1), (X1, -1)):
                m.box(min(x - s * t, x + s * e), Y - t, z0, max(x - s * t, x + s * e), Y + .02, z1, perv, ust=False)
        for k in range(katlar):
            z = z0 + k * hk
            if pah: m.silme(P, z, [(0, 0), (.05, 0), (.05, .16), (0, .16)], perv, kapali=False)
            else: m.box(X0 - .05, Y - .05, z, X1 + .05, y, z + .16, perv, alt=True)
    if alt == 'payanda':
        for i in range(pay): payanda(m, X0 + .12 + (w - .24) * i / max(1, pay - 1), y, z0, c * .94, dh, mat=perv)
    elif alt == 'kavis': kavis(m, X0, X1, y, z0, c, dh, mat, yan=mat)
    return X0, X1, Y
def bindirme(m, x0, x1, y, z, c, mat='sac', kiris=0, perv='perv'):
    """Üst katın çıktığı yerde alt yüz + kiriş uçları."""
    if m.lod == 2: return
    alt_yuz(m, x0, y - c, x1, y, z, mat)
    if kiris and m.lod == 0:
        for i in range(kiris): u = x0 + .12 + (x1 - x0 - .24) * i / (kiris - 1); m.box(u - .06, y - c + .03, z - .14, u + .06, y, z - .002, perv, ust=False, alt=True)
# ================================================================ kapı, basamak, sundurma
def basamaklar(m, cx, y, w, h, n=2, g=.3, mat='esik'):
    if m.lod == 2: return
    n = n if m.lod == 0 else 1; dh = h / n
    for i in range(n): m.box(cx - w / 2, y - g * (n - i), dh * i, cx + w / 2, y, dh * (i + 1), mat)
def sundurma(m, cx, y, z, w=1.9, c=.7, mat='kir', perv='perv', dest=True):
    """Kapı üstü küçük saçak, iki payandalı."""
    if m.lod == 2: return
    e = .32; a, b = cx - w / 2, cx + w / 2; t = .07; q = sqrt(1 + e * e)
    m.poly([(a, y - c, z), (b, y - c, z), (b, y, z + e * c), (a, y, z + e * c)], mat, [(a, 0), (b, 0), (b, c * q), (a, c * q)])
    if m.lod: return
    m.poly([(a, y - c, z - t), (b, y - c, z - t), (b, y - c, z), (a, y - c, z)], perv); m.poly([(a, y, z - t + e * c), (b, y, z - t + e * c), (b, y - c, z - t), (a, y - c, z - t)], 'sac')
    m.poly([(b, y - c, z - t), (b, y, z - t + e * c), (b, y, z + e * c), (b, y - c, z)], perv); m.poly([(a, y, z - t + e * c), (a, y - c, z - t), (a, y - c, z), (a, y, z + e * c)], perv)
    if dest:
        for x in (a + .12, b - .12): payanda(m, x, y, z - t + .02, c * .8, .5, en=.07, mat=perv, n=2, kal=.07)
def duvar_payi(W, n, pay=.0): return [W * (i + .5) / n for i in range(n)]
def oluk(m, x, y, z, mat='demir', r=.045):
    if m.lod == 0: m.boru([(x, y - .06, .15), (x, y - .06, z)], r, mat, n=4)
def tente(m, x0, x1, y, z, c=1.8, dus=.55, mat='tente', direk=True, sark=.22, yer=0.):
    """Bez tente: eğimli yüzey + dalgalı önlük; iki yüzlü malzeme (over: iki_yuz=True)."""
    if m.lod == 2: return
    L = hypot(c, dus); m.poly([(x0, y - c, z - dus), (x1, y - c, z - dus), (x1, y, z), (x0, y, z)], mat, [(x0, 0), (x1, 0), (x1, L), (x0, L)])
    if m.lod: return
    n = max(2, round((x1 - x0) / .5))
    for i in range(n): a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n; q = (a + b) / 2; m.poly([(a, y - c, z - dus), (a, y - c, z - dus - sark * .75), (q, y - c, z - dus - sark), (b, y - c, z - dus - sark * .75), (b, y - c, z - dus)], mat, [(a, 0), (a, -.2), (q, -.25), (b, -.2), (b, 0)])
    if direk:
        for x in (x0 + .06, x1 - .06): m.boru([(x, y - c + .03, yer), (x, y - c + .03, z - dus)], .03, 'sac', n=4)

def korkuluk(m, yol, z, h=.95, mat='perv', ara=.22, en=.045, dik=True, baba=True):
    """Ahşap (ya da demir) çubuklu korkuluk; yol açık çizgi, dış yüz sağda. Yakında gerçek boşluklu."""
    if m.lod == 1 and mat in m.over and mat + 'k' in m.over: return alfa_serit(m, [(*p, z) for p in yol], h, mat + 'k', 2.)   # orta: alfa kart (malzeme tanımlandıysa)
    if m.lod: return                                      # dikmesiz küpeşte havada asılı kalır; orta düzeyde bütünüyle atılır
    for i, (p, q) in enumerate(zip(yol, yol[1:])):
        L = hypot(q[0] - p[0], q[1] - p[1])
        with m.at(p[0], p[1], z, math.degrees(atan2(q[1] - p[1], q[0] - p[0]))):
            m.box(-.03, -.035, h - .07, L + .03, .035, h, mat, alt=True)
            if mat != 'demir': m.box(0, -.025, .1, L, .025, .15, mat, alt=True)
            if dik:
                n = max(1, round(L / ara))
                for j in range(1, n): u = L * j / n; e = en / 2; t0 = 0. if mat == 'demir' else .15; m.poly([(u - e, -e, t0), (u + e, -e, t0), (u + e, -e, h - .07), (u - e, -e, h - .07)], mat); m.poly([(u + e, -e, t0), (u, e, t0), (u, e, h - .07), (u + e, -e, h - .07)], mat); m.poly([(u, e, t0), (u - e, -e, t0), (u - e, -e, h - .07), (u, e, h - .07)], mat)
            if baba and i: m.box(-.05, -.05, 0, .05, .05, h + .06, mat)
def kpen_a(u, v, w=.85, h=1.75, d='cam'): return pen(u, v, w, h, d, cik=.012, den=False)
def cihannuma(m, cx, cy, z0, z1, w=3.2, mat='kap', n=3, egim=.34):
    """Çatı köşkü: dört yanı pencereli küçük oda, kırma çatı, ahşap alem topuzu."""
    h = w / 2; p = (w - .3) / n - .16; o = lambda k: [Duz(.15 + (w - .3) * (i + .5) / n, z1 - z0 - 1.5, p, 1.25, 'cam2' if i % 2 else 'cam', pay=.07) for i in range(k)]
    kutle(m, cx - h, cy - h, cx + h, cy + h, z0, z1, mat, on=o(n), sag=o(n), sol=o(n), arka=o(n), kose='perv')
    zt = cati(m, cx - h, cy - h, cx + h, cy + h, z1, egim, on=.6, sag=.6, arka=.6, sol=.6, tip='kirma', dis=False)
    if m.lod == 0:
        with m.at(cx, cy, zt - .05): m.torna([(.06, 0), (.13, .22), (.05, .4), (0, .8)], 5, 'perv')
    return zt
# ================================================================ dükkân
def d_raf(renk='#54463A', zemin='#1E1A17', n=4, **k):
    """Dükkân içi: loş arka duvar, boş raflar."""
    x, y = _xy(); c = np.ones((PX, PX, 3)) * rgb(zemin) * (.7 + .5 * (1 - np.abs(x - .5)) + noise(3, 2, 1, 20) * .08)[..., None]; f = (y * n) % 1; b = (f < .07) | (np.abs((x * 3) % 1 - .5) > .485)
    c = np.where(b[..., None], rgb(renk) * (.75 + .3 * y)[..., None], c); c = np.where(((f > .90) & ~b)[..., None], c * .55, c); return c, b * .02
tanim('d-raf', d_raf, None, rough=1.)
def dukkan_op(u, w, h, durum, m, v=.0, kepenk='kepenk', perv='perv'):
    """Dükkân ağzı açıklığı: açıkta (yakın) gerçek boşluk, kapalıda kepenk dokusu."""
    if durum == 'kapali': return Op(u, v, w, h, 'dik', derin=.08, dolgu=kepenk, cerceve=(perv, .09, .03), uzakta=False)
    return Op(u, v, w, h, 'dik', derin=.12, dolgu=None if m.lod == 0 else 'raf', cerceve=(perv, .09, .03) if m.lod == 0 else None, uzakta=False)
def dukkan_ici(m, cx, y, z, w, h, derin=1.6, durum='acik', kepenk='kepenk', sayvan=True, tezgah=.72, ilk=.12):
    """Açık dükkânın loş nişi + kalkık üst kanat (sayvan) + inik alt kanat (tezgâh). y: duvar yüzü, z: eşik kotu."""
    if m.lod == 2 or durum == 'kapali': return
    a, b = cx - w / 2, cx + w / 2; Y = y + ilk
    if m.lod == 0:
        q = y + derin; m.poly([(a, q, z), (b, q, z), (b, q, z + h), (a, q, z + h)], 'raf', [(0, 0), (1, 0), (1, 1), (0, 1)])
        m.poly([(a, Y, z), (a, q, z), (a, q, z + h), (a, Y, z + h)], 'sac', ton=.45); m.poly([(b, q, z), (b, Y, z), (b, Y, z + h), (b, q, z + h)], 'sac', ton=.45)
        m.poly([(a, Y, z), (b, Y, z), (b, q, z), (a, q, z)], 'sac', ton=.6); m.poly([(a, q, z + h), (b, q, z + h), (b, Y, z + h), (a, Y, z + h)], 'sac', ton=.35)
    if tezgah:                                            # alt kanat: sokağa inen tezgâh, iki ayak
        t = .06; d = .75; zt = z + tezgah; m.box(a + .04, y - d, zt - t, b - .04, y + ilk, zt, 'sac', alt=True)
        if m.lod == 0:
            for x in (a + .16, b - .16): m.box(x - .04, y - d + .08, min(0, z), x + .04, y - d + .16, zt - t, 'sac', ust=False)
            m.poly([(a + .04, y - .02, z), (b - .04, y - .02, z), (b - .04, y - .02, zt - t), (a + .04, y - .02, zt - t)], kepenk, [(0, 0), (1, 0), (1, .3), (0, .3)])
    if sayvan:                                            # üst kanat: menteşeden kalkmış
        c, up = 1.0, .22; zt = z + h - .02; P = [(a + .03, y - c, zt + up), (b - .03, y - c, zt + up), (b - .03, y - .03, zt), (a + .03, y - .03, zt)]; U = [(0, 0), (1, 0), (1, .45), (0, .45)]
        m.poly([(p[0], p[1], p[2] + .05) for p in P], kepenk, U); m.poly(P[::-1], kepenk, U[::-1], ton=.75)
        if m.lod == 0:
            m.poly([P[0], P[1], (P[1][0], P[1][1], P[1][2] + .05), (P[0][0], P[0][1], P[0][2] + .05)], 'sac')
            for x in (a + .12, b - .12): m.boru([(x, y - .02, zt - .55), (x, y - c * .8, zt + up * .8)], .022, 'demir', n=3)

# ================================================================ eşya
def d_meyve(a='#B8562E', b='#7E8A3C', c='#D09A3A', n=9, **k):
    """Sepet/tabla üstü meyve–sebze: yuvarlak öbekler."""
    x, y = _xy(); r = np.random.default_rng(4); C = np.stack([rgb(a), rgb(b), rgb(c)]); i, j = np.floor(x * n + .5 * (np.floor(y * n) % 2)).astype(int) % n, np.floor(y * n).astype(int); u = (x * n + .5 * (j % 2)) % 1 - .5; v = (y * n) % 1 - .5; d = np.hypot(u, v); k_ = r.integers(0, 3, (3, 1))
    t = C[((x * 3).astype(int) + 0) % 3]; h = np.sqrt(np.clip(.27 - d * d, 0, 1)); q = r.uniform(.8, 1.15, (n, n))[i, j % n]; return t * (q * (.35 + 1.3 * h))[..., None], h * .05
tanim('d-meyve', d_meyve, None, rough=.75)
ESYA = {'hasir': ('hasir', dict(renk='#A88E5E')), 'saz': ('saz', dict(renk='#94794A')), 'cuval': ('bez', dict(renk='#B7A27A', leke=.12)), 'tahta': ('ahsap-duz', dict(renk='#7A634B', boya=.0)), 'tahta2': ('ahsap-duz', dict(renk='#5C4A39', boya=.0)), 'demirk': ('demir', dict(renk='#37332F')), 'bakir': ('tunc', dict(renk='#A5663F', leke='#7A5A3C')), 'meyve': ('d-meyve', {}), 'toprakk': ('ahsap-duz', dict(renk='#A9694A', boya=1.)), 'tasa': ('mermer-beyaz', dict(renk='#A39A88', guc=.4))}
def esya(m, **k): d = dict(getattr(m, 'over', None) or {}); d.update({a: b for a, b in ESYA.items() if a not in d}); d.update(k); m.over = d; m.izgara = 0
def tabure(m, x, y, rot=0, h=.38, w=.34, s=1.):
    """Hasır örgülü alçak kahve taburesi (~40 üçgen)."""
    if m.lod: return
    with m.at(x, y, 0, rot, s):
        a = w / 2
        for p in (-1, 1):
            for q in (-1, 1): m.box(p * (a - .02) - .018, q * (a - .02) - .018, 0, p * (a - .02) + .018, q * (a - .02) + .018, h - .03, 'tahta2', ust=False)
        m.box(-a, -a, h - .05, a, a, h, 'hasir', alt=False); 
def iskemle(m, x, y, rot=0):
    """Hasır oturaklı, arkalıklı ahşap iskemle (~70 üçgen). Ön -Y."""
    if m.lod: return
    tabure(m, x, y, rot, .43, .4)
    with m.at(x, y, 0, rot):
        for p in (-1, 1): m.box(p * .18 - .016, .165, .38, p * .18 + .016, .195, .86, 'tahta2')
        for z in (.56, .76): m.box(-.165, .172, z, .165, .19, z + .07, 'tahta2', alt=True)
def sepet(m, x, y, r=.24, h=.3, dolu='meyve', z=0, n=9):
    if m.lod == 2: return
    with m.at(x, y, z):
        n = n if m.lod == 0 else 5; m.torna([(r * .78, 0), (r, h)], n, 'saz')
        if m.lod: k = m.over.get('saz', ('saz', {})); m.over['saz'] = (k[0], dict(k[1], iki_yuz=True))      # ağzın iç yüzü
        if m.lod == 0: m.torna([(r, h), (r * 1.06, h + .01), (r * 1.0, h + .035), (r * .9, h - .01)], n, 'saz')
        if dolu is None: m.fill([(r * .9 * cos(TAU * i / n), r * .9 * sin(TAU * i / n), h * .93) for i in range(n)], 'karanlik') if m.lod == 0 else None; return
        P = [(r * .95 * cos(TAU * i / n), r * .95 * sin(TAU * i / n), h * .9) for i in range(n)]; t = (0, 0, h + r * .35)
        for i in range(n): a, b = P[i], P[(i + 1) % n]; m.poly([a, b, t], dolu, [(.5 + p[0] / r / 2, .5 + p[1] / r / 2) for p in (a, b, t)])
def cuval(m, x, y, rot=0, h=.62, r=.24, acik=True, z=0):
    if m.lod == 2: return
    with m.at(x, y, z, rot, (1.15, .85, 1)):
        n = 8 if m.lod == 0 else 5; P = [(r * .86, 0), (r * 1.05, h * .3), (r, h * .72), (r * .82, h * .93)]
        if acik: m.torna(P + [(r * .92, h), (r * .74, h * .97), (0, h * .99)] if m.lod == 0 else [P[0], P[2], (0, h)], n, 'cuval')
        else: m.torna(P + [(r * .22, h * 1.04), (r * .3, h * 1.18), (0, h * 1.18)] if m.lod == 0 else [P[0], P[2], (0, h * 1.1)], n, 'cuval')
def fici(m, x, y, h=.8, r=.25, yatik=False, rot=0, z=0):
    if m.lod == 2: return
    n = 12 if m.lod == 0 else 6
    with m.at(x, y, z + (r * 1.12 if yatik else 0), rot):
        def ciz():
            P = [(r * .84, 0), (r * 1.04, h * .25), (r * 1.1, h * .5), (r * 1.04, h * .75), (r * .84, h)] if m.lod == 0 else [(r * .84, 0), (r * 1.1, h * .5), (r * .84, h)]
            m.torna(P, n, 'tahta'); m.fill([(r * .84 * cos(TAU * i / n), r * .84 * sin(TAU * i / n), h * .97) for i in range(n)], 'tahta2')
            if yatik: m.fill([(r * .84 * cos(TAU * i / n), r * .84 * sin(TAU * i / n), h * .03) for i in range(n)][::-1], 'tahta2')
            if m.lod == 0:
                for k in (.13, .33, .67, .87): R = r * (1.115 - .275 * ((k - .5) / .5) ** 2); m.torna([(R, h * (k - .025)), (R, h * (k + .025))], n, 'demirk')
        if yatik:
            from mathutils import Matrix
            o = m._mat; m._mat = o @ Matrix.Translation((-h / 2, 0, 0)) @ Matrix.Rotation(pi / 2, 4, 'Y'); ciz(); m._mat = o
        else: ciz()
def sandik(m, x, y, w=.7, d=.45, h=.4, rot=0, z=0, mat='tahta', kapali=True):
    if m.lod == 2: return
    with m.at(x, y, z, rot):
        m.box(-w / 2, -d / 2, 0, w / 2, d / 2, h, mat)
        if m.lod == 0:
            for u in (-w / 2 + .05, w / 2 - .05): m.box(u - .04, -d / 2 - .015, 0, u + .04, -d / 2, h, 'tahta2')
def testi(m, x, y, s=1., z=0, mat='toprakk'):
    if m.lod: return
    with m.at(x, y, z, 0, s): m.torna([(.07, 0), (.15, .14), (.14, .26), (.05, .36), (.045, .42), (.065, .45), (0, .43)], 8, mat); m.boru([(.045, 0, .41), (.13, 0, .38), (.135, 0, .24)], .014, mat, n=3)
def gugum(m, x, y, s=1., z=0): testi(m, x, y, s, z, 'bakir')

# ================================================================ dükkân dizisi
def dukkan_birim(m, x0, x1, yo, ya, h, durum='acik', tente_=False, dolap=True, esik_=.18, bol=True):
    """Bir dükkân gözü: yan ayaklar, ağız, kepenk; h: duvar üstü kotu. Dükkân ağzı birimin tamamına yakın."""
    W = x1 - x0; a = W - .62; bh = min(2.35, h - .85); cx = (x0 + x1) / 2
    m.duvar((x0, yo), (x1, yo), -.3, h, 'tas', [] if m.lod == 2 else [dukkan_op(W / 2, a, bh, durum, m, v=.3 + esik_)]); dukkan_ici(m, cx, yo, esik_, a, bh, durum=durum, sayvan=not tente_)
    if m.lod == 2: uzak_koy(m, (x0, yo), (x1, yo), -.3, [dukkan_op(W / 2, a, bh, durum, m, v=.3 + esik_)]); return
    if tente_: tente(m, x0 + .12, x1 - .12, yo - .01, h - .28, c=1.7, dus=.45, sark=.2)
    if m.lod == 0:
        if not tente_: m.box(x0 + .1, yo - .035, h - .5, x1 - .1, yo, h - .22, 'levha', alt=True)

# ================================================================ kâgir ayrıntı
def kagir(m, siva='#D9CDB5', silme='#CFC6B4', tas='#B8AD98', cerceve='#8A7D6A', kapi='#4B3F34', panjur='#51604F', kiremit='#A8624A', perde=.5, **ek):
    """Sıvalı kâgir cephe takma adları: siva, perv/silme (taş söve, korniş), tas, kir, cam, cam2, parmak, kapi, panjur, demir, sac, camekan, kepenk."""
    d = {'siva': ('stuko', dict(renk=siva, leke=.07)), 'yan': ('siva-eski', dict(renk=siva, leke=.13)), 'perv': ('mermer-beyaz', dict(renk=silme, guc=.35)), 'tas': ('kesme-tas-osmanli', dict(tas=tas)), 'kir': ('kiremit-marsilya', dict(renk=kiremit)), 'cam': ('d-pencere', dict(cerceve=cerceve, perde=perde, nx=2, ny=3, kat=1)),
         'cam2': ('d-pencere', dict(cerceve=cerceve, nx=2, ny=3, kat=1)), 'parmak': ('d-pencere', dict(cerceve=cerceve, parmak=6, kat=1, ny=3)), 'kapi': ('d-kapi', dict(renk=kapi, tepe=.22)), 'panjur': ('panjur', dict(renk=panjur)), 'demir': ('demir', dict(renk='#33302C')), 'sac': ('d-dik', dict(renk='#7D6C5A', eski=.35)), 'baca': ('tugla-1890', {}), 'esik': ('mermer-beyaz', dict(renk='#A8A08F')), 'cinko': ('demir-boyali', dict(renk='#8B9092', leke='#777C7E', guc=.1))}
    d.update(ek); _duz(d); m.over = d; m.izgara = 0; return d
def korn(m, x0, x1, y, z, prof=((0, 0), (.08, .06), (.12, .16), (.30, .28), (.36, .30), (.36, .44), (0, .48)), mat='perv', lodmax=1): m.silme([(x0, y), (x1, y)], z, list(prof), mat, kapali=False, lodmax=lodmax)
SERIT = ((0, 0), (.07, .02), (.07, .16), (0, .19))
def kpen(u, v, w=1., h=2.1, d='cam', tip='dik', en=.16, cik=.012, den=False, derin=.18, perv='perv', **k): return Op(u, v, w, h, tip, derin=derin, dolgu=d, cerceve=(perv, en, cik) if en else None, denizlik=(perv, .1, .08) if den else None, uzakta=False, **k)
def alinlik_tas(m, x, y, z, w, tip='ucgen', h=.26, c=.16, mat='perv', sirt=False):
    """Pencere üstü taş alınlık: düz korniş ya da üçgen/kavisli tepelik."""
    if m.lod: return
    a, b = x - w / 2, x + w / 2; m.box(a, y - c, z, b, y, z + .09, mat, alt=True); z += .09
    if tip == 'duz': return
    P = [(a, z), (b, z), (x, z + h)] if tip == 'ucgen' else [(a, z), (b, z), (x + w * .3, z + h * .72), (x, z + h), (x - w * .3, z + h * .72)]
    m.fill([(p, y - c, q) for p, q in P], mat)
    if sirt: m.fill([(p, y, q) for p, q in P[::-1]], mat)
    for (p, q), (r, t) in zip(P[1:], P[2:] + P[:1]): m.poly([(p, y - c, q), (p, y, q), (r, y, t), (r, y - c, t)], mat)
def panjurlar(m, x, y, z, w, h, acik=True, mat='panjur'):
    """Pencerenin iki yanına yatırılmış açık panjur kanatları."""
    if m.lod: return
    for s, u in ((-1, 0), (1, .5)):
        c = x + s * (w * .5 + w * .27 + .16); q = w * .25; m.poly([(c - q, y - .06, z), (c + q, y - .06, z), (c + q, y - .06, z + h), (c - q, y - .06, z + h)], mat, [(u, 0), (u + .5, 0), (u + .5, 1), (u, 1)])
        if m.lod == 0:
            for X, f in ((c - q, 1), (c + q, -1)): P = [(X, y, z), (X, y - .06, z), (X, y - .06, z + h), (X, y, z + h)]; m.poly(P if f > 0 else P[::-1], mat, [(.02, 0), (.04, 0), (.04, 1), (.02, 1)])
def demir_balkon(m, x, y, z, w=2.4, c=.75, ara=.2, kons=2, tam=False):
    """Taş tabla, iki konsol, ince demir korkuluk."""
    if m.lod == 2: return
    m.box(x - w / 2, y - c, z - .14, x + w / 2, y, z, 'perv', alt=True)
    for i in range(kons if m.lod == 0 else 0): payanda(m, x - w / 2 + .3 + (w - .6) * i / (kons - 1), y, z - .14, c * .85, .5, en=.16, mat='perv', n=2, kal=.2, tam=tam)
    korkuluk(m, [(x - w / 2 + .05, y), (x - w / 2 + .05, y - c + .05), (x + w / 2 - .05, y - c + .05), (x + w / 2 - .05, y)], z, .95, 'demir', ara, .022, baba=False)
def kose_tasi(m, x0, x1, y, z0, z1, en=.42, mat='tas', c=.035, ic=True):
    if m.lod: return
    for a, b in ((x0, x0 + en), (x1 - en, x1)):
        m.poly([(a, y - c, z0), (b, y - c, z0), (b, y - c, z1), (a, y - c, z1)], mat); X, s = (b, 1) if a == x0 else (a, -1); P = [(X, y - c, z0), (X, y, z0), (X, y, z1), (X, y - c, z1)]; m.poly(P if s > 0 else P[::-1], mat); X = a if a == x0 else b; P = [(X, y, z0), (X, y - c, z0), (X, y - c, z1), (X, y, z1)]; m.poly(P if s > 0 else P[::-1], mat)

def demir_konsol(m, x, y, z, c=.85, h=.9, mat='demir', n=3):
    """Dökme demir S konsol: ince eğri kuşak + kıvrım halkası (yakında ~48 üçgen)."""
    if m.lod: return
    P = [(y - c * (1 - cos(a)) ** .9, z - h + h * sin(a)) for a in [pi / 2 * i / n for i in range(n + 1)]]
    m.boru([(x, p, q) for p, q in P], .045, mat, n=3); r = c * .22; q, w = y - c * .34, z - h * .30
    m.boru([(x, q + r * cos(a), w + r * sin(a)) for a in [TAU * i / 5 for i in range(6)]], .028, mat, n=3)
    m.box(x - .05, y - c, z - .07, x + .05, y, z, mat, alt=True, ust=False)
def pilaster(m, x, y, z0, z1, w=.45, c=.1, mat='perv', bas=True):
    if m.lod == 2: return
    m.box(x - w / 2, y - c, z0, x + w / 2, y, z1, mat, ust=False)
    if m.lod == 0 and bas: m.box(x - w / 2 - .06, y - c - .06, z1 - .32, x + w / 2 + .06, y, z1 - .06, mat, alt=True); m.box(x - w / 2 - .05, y - c - .05, z0, x + w / 2 + .05, y, z0 + .3, mat)

# ================================================================ fener, mezar taşı
def fener_bas(m, z=0, s=1., cam='fcam', dem='demir'):
    """Dört yüzlü gaz feneri başlığı: aşağı daralan cam gövde, demir kaburga, külah, topuz. Alt kot z."""
    if m.lod == 2: return
    with m.at(0, 0, z, 0, s):
        a, b, h = .11, .19, .42; A = [(-a, -a), (a, -a), (a, a), (-a, a)]; B = [(-b, -b), (b, -b), (b, b), (-b, b)]
        for i in range(4): j = (i + 1) % 4; m.poly([(*A[i], 0), (*A[j], 0), (*B[j], h), (*B[i], h)], cam, [(.2, 0), (.8, 0), (1, 1), (0, 1)])
        if m.lod: m.piramit([(p[0] * 1.15, p[1] * 1.15) for p in B], h, .2, dem); return
        m.loft([[(x * 1.18, y * 1.18, h) for x, y in B], [(x * 1.18, y * 1.18, h + .04) for x, y in B], [(x * .45, y * .45, h + .19) for x, y in B], [(x * .45, y * .45, h + .27) for x, y in B]], dem, ust=True, alt=True); m.torna([(.025, h + .27), (.05, h + .32), (0, h + .4)], 5, dem)
        for (x, y), (p, q) in zip(A, B): m.boru([(x, y, 0), (p, q, h)], .013, dem, n=3)
        m.box(-a - .02, -a - .02, -.05, a + .02, a + .02, 0, dem, alt=True)
def d_fcam(cam='#CFC8A8', dem='#34312D', **k):
    x, y = _xy(); n = noise(4, 2, 1, 10); c = rgb(cam) * (.80 + .22 * np.exp(-((x - .5) ** 2 * 14 + (y - .35) ** 2 * 7)) + n * .05)[..., None]; e = (np.minimum(x, 1 - x) < .05) | (np.minimum(y, 1 - y) < .04) | (np.abs(y - .72) < .015); a = (np.abs(x - .5) < .03) & (y < .3); return np.where((e | a)[..., None], rgb(dem), c), e * .01
tanim('d-fcam', d_fcam, None, rough=.35); ESYA['fcam'] = ('d-fcam', {})
def duvar_feneri(m, x, y, z, kol=.75, s=1.):
    """Duvara konsollu fener kolu; (x, y) duvar yüzü, -Y'ye uzanır."""
    if m.lod: return
    m.box(x - .05, y - .03, z - .35, x + .05, y, z + .12, 'demir'); m.boru([(x, y - .02, z), (x, y - kol, z)], .02, 'demir', n=4); m.boru([(x, y - .02, z - .3), (x, y - kol * .45, z - .22), (x, y - kol * .8, z)], .014, 'demir', n=3)
    with m.at(x, y - kol, z + .05): fener_bas(m, 0, s)
# ---- sokak zemini ve gaz lambası direği
def d_sokaktoprak(renk='#8C7C64', iz='#74654F', ot='#77734F', tas='#9A9080', **k):
    """Toprak sokak enkesiti (u: en, v: 5 m boy, sarmal): yumuşak araba izleri, kenarda seyrek ot, serpme çakıl."""
    x, y = _xy(); n = noise(3, 1.8, 1, 200); n2 = noise(4, 1.5, 6, 220); n3 = noise(5, 2.2, 1, 8); wx = x + n3 * .012; H = n * .01
    d = np.minimum(np.abs(wx - .33), np.abs(wx - .67)); izz = ss(.085 - d, 0, .05); c = rgb(renk) * (1 + n * .07 + n3 * .05)[..., None]; c = c * (1 - izz[..., None] * .75) + rgb(iz) * (1 + n * .05)[..., None] * izz[..., None] * .75; H -= izz * .02
    e = np.minimum(x, 1 - x); o = ss(.15 - e + n * .045 + n3 * .02, 0, .09); f = noise(9, .9, 30, 260); c = c * (1 - o[..., None] * .85) + rgb(ot) * (1 + f * .16)[..., None] * o[..., None] * .85; H += o * f * .02
    p = ss(n2, 1.75, 2.05) * (1 - o); c = c * (1 - p[..., None]) + rgb(tas) * (1 + n * .1)[..., None] * p[..., None]; H += p * .02; return c, H * .16
tanim('d-sokaktoprak', d_sokaktoprak, None, surum=2, rough=1.)
SOKAK = {'tas': ('arnavut', dict(renk='#827C72')), 'iri': ('kaldirim-iri', dict(tas='#857E70', harc='#5E5748')), 'parke': ('parke', dict(renk='#7A746B', kontrast=.8)), 'top': ('toprak', dict(renk='#8F7F66')), 'bordur': ('kesme-tas-osmanli', dict(tas='#A8A296')), 'ray': ('demir', dict(renk='#4A4642'))}
def serit(m, xs, ys, zf, mat, boydan=False, uzak=False):
    """Sokak yüzeyi: xs x ys ızgarası, zf(x, y) kot; mat tek ad ya da şerit başına liste. Yan etekler 0,35 m aşağı iner."""
    if m.lod: ys = [ys[0], ys[-1]]
    ux0, uw = xs[0], xs[-1] - xs[0]; uvf = (lambda P: [((p[0] - ux0) / uw, (p[1] - ys[0]) / 5) for p in P]) if boydan else lambda P: None
    if m.lod == 2 and not uzak: mat = [mat[len(mat) // 2]] if isinstance(mat, (list, tuple)) else mat; xs = [xs[0], xs[-1]]
    for i, (a, b) in enumerate(zip(xs, xs[1:])):
        mt = mat[i] if isinstance(mat, (list, tuple)) else mat
        for c, d in zip(ys, ys[1:]):
            P = [(a, c, zf(a, c)), (b, c, zf(b, c)), (b, d, zf(b, d)), (a, d, zf(a, d))]
            if m.lod == 0: T = [P[0], P[1], P[2]]; m.poly(T, mt, uvf(T)); T = [P[0], P[2], P[3]]; m.poly(T, mt, uvf(T))
            else: m.poly(P, mt, uvf(P))
    et = -.35 if m.lod < 2 else min(zf(xs[0], ys[0]), zf(0, ys[0]) if boydan else 9) - .01; mt = mat[0] if isinstance(mat, (list, tuple)) else mat; x0, x1, y0, y1 = xs[0], xs[-1], ys[0], ys[-1]
    if m.lod == 2 and uzak: et = min(zf(x, y0) for x in xs) - .06
    if boydan and m.lod < 2: mt = 'top'
    m.poly([(x0, y1, et), (x1, y1, et), (x1, y0, et), (x0, y0, et)], mt)
    if m.lod == 2 and not uzak: return
    m.poly([(x0, y1, et), (x0, y0, et), (x0, y0, zf(x0, y0)), (x0, y1, zf(x0, y1))], mt); m.poly([(x1, y0, et), (x1, y1, et), (x1, y1, zf(x1, y1)), (x1, y0, zf(x1, y0))], mt)
    m.poly([(x0, y0, et), (x1, y0, et)] + [(x, y0, zf(x, y0)) for x in reversed(xs)], mt); m.poly([(x1, y1, et), (x0, y1, et)] + [(x, y1, zf(x, y1)) for x in xs], mt)
def tas_koy(m, x, y, z, w, d, h, rot=0, mat='iri'):
    """Üstü daralan yassı taş (10 üçgen)."""
    with m.at(x, y, 0, rot): m.loft([[(p * w / 2, q * d / 2, z) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(p * w * .36, q * d * .34, z + h) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))]], mat, ust=True)
def dalga(x, y, L=10., g=.03):
    """Uçlarda sıfır olan, uçuca eklenebilir çökük/kabarık."""
    return g * sin(pi * (y / L + .5)) ** 2 * (sin(x * 2.3 + y * 1.1) + .6 * sin(x * 1.1 - y * 1.9 + 1.))
def lamba_direk(m, x=0, y=0, h=3.2, z=0, rot=0):
    """Dökme demir gaz lambası: kaide, incelen gövde, bilezik, merdiven kolu, dört yüzlü fener (h: fener tepesi)."""
    if m.lod == 2: return
    with m.at(x, y, z, rot):
        g = h - .82
        if m.lod: m.torna([(.13, -.05), (.05, .6), (.04, g)], 3, 'demir'); m.kutu(0, 0, g, .32, .32, .45, 'fcam', mat_ust='demir', alt=True); return
        m.torna([(.19, -.15), (.19, .1), (.15, .16), (.13, .46), (.15, .5), (.08, .6), (.062, 1.25), (.085, 1.3), (.055, 1.38), (.042, g - .12), (.075, g - .06), (.05, g)], 8, 'demir'); m.boru([(-.34, 0, g - .22), (.34, 0, g - .22)], .016, 'demir', n=4)
        fener_bas(m, g + .05)
def d_mezar(renk='#CFC8B8', satir=9, x0=.14, y0=.12, y1=.78, seed=5, yosun=.35, **k):
    """Mezar taşı yüzü: çerçeve ve satır panelleri (yazı YOK, yalnız kabartma şerit), üstte dal kabartması, dipte yosun."""
    x, y = _xy(); n = noise(seed, 1.7, 2, 120); n2 = noise(seed + 1, 2.2, 1, 12); ic = (x > x0) & (x < 1 - x0) & (y > y0) & (y < y1); f = ((y - y0) / (y1 - y0) * satir) % 1; H = np.zeros((PX, PX)); H -= ic * .010; H += (ic & (np.minimum(f, 1 - f) < .09)) * .010
    r = noise(seed + 2, 1.1, 14, 40); H += ic * (np.minimum(f, 1 - f) > .22) * ss(r, .2, .9) * .006
    u = y > y1 + .03; dal = np.abs(np.sin(x * 19 + np.sin(y * 31) * 1.7) * np.cos(y * 26 + x * 7)); H += u * ss(dal, .55, .8) * .012 * ((x > .1) & (x < .9))
    c = rgb(renk) * (1 + n * .05 + n2 * .05)[..., None]; lo = (H < -.004) * .13; c = c * (1 - lo)[..., None]; q = ss(noise(seed + 4, 1.9, 1, 14) + (.45 - y) * 2.2, .5, 1.9) * yosun + ss(noise(seed + 7, 1.8, 3, 30), 1.1, 2.) * .4; return c * (1 - q[..., None]) + rgb('#7D7C5E') * q[..., None], H
tanim('d-mezar', d_mezar, None, rough=.9)
MEZAR = {'mz': ('d-mezar', {}), 'mzk': ('d-mezar', dict(satir=6, y1=.62, seed=11)), 'mzd': ('mermer-beyaz', dict(renk='#BFB8A6', guc=.6))}
def mezar_tasi(m, x, y, tip='kavuk', h=1.4, w=.32, rot=0, egik=0, yan=0, gomme=.25, n=10):
    """Şahide. tip: kavuk | sikke | fes | kadin (sivri) | kadin2 (yuvarlak, hotoz) | ayak. Yazısız kabartma. Yüz -Y."""
    from mathutils import Matrix
    if m.lod == 2: return
    d = {'ayak': .09}.get(tip, .13); a, t = w / 2, d / 2; bas = tip in ('kavuk', 'sikke', 'fes'); hb = {'kavuk': .34, 'sikke': .34, 'fes': .24}.get(tip, 0) if bas else 0; hg = h - hb - (.08 if bas else 0); al = a * (.72 if tip != 'ayak' else .85)
    o = m._mat; m._mat = o @ Matrix.Translation((x, y, 0)) @ Matrix.Rotation(radians(rot), 4, 'Z') @ Matrix.Rotation(radians(egik), 4, 'X') @ Matrix.Rotation(radians(yan), 4, 'Y')
    if m.lod:
        m.box(-a * .9, -t, 0, a * .9, t, hg, 'mzd')
        if bas: m.torna([(r_ * a, hg + z_) for r_, z_ in {'kavuk': ((.4, 0), (1., .22), (0, .43)), 'sikke': ((.8, 0), (.55, .38), (0, .43)), 'fes': ((.85, 0), (.66, .3), (0, .32))}[tip]], 5, 'mzd')
        m._mat = o; return
    if tip == 'kadin': U = [(a, hg - .30), (a * .9, hg - .20), (a * .55, hg - .13), (a * .18, hg - .03), (0, hg)]
    elif tip == 'kadin2': U = [(a, hg - .26), (a * .92, hg - .13), (a * .6, hg - .03), (0, hg)]
    elif tip == 'ayak': U = [(a, hg - .14), (a * .6, hg - .03), (0, hg)]
    else: U = [(a, hg - .05), (a * .8, hg)]
    sag = [(al, -gomme), (al, h * .12), (a, h * .30)] + U; sol = [(-p, q) for p, q in sag[::-1] if not (abs(p) < 1e-6)]; P = sag + sol; uv = lambda p, q: (.5 + p / w, max(0, q / hg))
    m.fill([(p, -t, q) for p, q in P], 'mz' if tip not in ('kadin', 'kadin2') else 'mzk', [uv(p, q) for p, q in P]) if tip != 'ayak' else m.fill([(p, -t, q) for p, q in P], 'mzd')
    m.fill([(p, t, q) for p, q in P[::-1]], 'mzd')
    for (p, q), (r, s_) in zip(P, P[1:] + P[:1]):
        if q <= -gomme + 1e-6 and s_ <= -gomme + 1e-6: continue
        m.poly([(p, -t, q), (p, t, q), (r, t, s_), (r, -t, s_)], 'mzd')
    if bas:
        n = n if m.lod == 0 else 4; z = hg; r = min(a * .5, .07)
        B = {'kavuk': [(r, z), (r, z + .08), (a * .62, z + .11), (a * .98, z + .19), (a * 1.02, z + .27), (a * .72, z + .37), (a * .3, z + .42), (0, z + .43)], 'sikke': [(r, z), (r, z + .07), (a * .78, z + .09), (a * .82, z + .16), (a * .62, z + .18), (a * .55, z + .40), (a * .3, z + .43), (0, z + .43)], 'fes': [(r, z), (r, z + .07), (a * .85, z + .08), (a * .88, z + .10), (a * .66, z + .31), (0, z + .32)]}[tip]
        m.torna(B, n, 'mzd')
        if tip == 'kavuk' and m.lod == 0 and n >= 10:                 # sarık dolamı: iki eğik kabartma çember
            for e in (.35, -.35): m.boru([(a * .97 * cos(TAU * i / 10), a * .97 * sin(TAU * i / 10), z + .23 + e * a * cos(TAU * i / 10)) for i in range(11)], .02, 'mzd', n=3)
    m._mat = o
def sanduka(m, x, y, L=1.9, w=.75, h=.42, rot=0):
    if m.lod == 2: return
    with m.at(x, y, 0, rot):
        m.box(-w / 2 - .08, -L / 2 - .08, -.1, w / 2 + .08, L / 2 + .08, .12, 'mzd'); m.box(-w / 2, -L / 2, .12, w / 2, L / 2, h, 'mzd')
        if m.lod == 0: m.silme(dikd(-w / 2, -L / 2, w / 2, L / 2), h - .08, [(0, 0), (.05, .03), (.05, .08), (0, .08)], 'mzd')

# ---- deniz araçları
def d_korkuluk(renk='#E4DECF', dik=6, yatay=(.02, .36, .68, .965), en=.020, ust=.05, **k):
    """Alfa: gemi korkuluğu, 2 m boyda sarmal; (renk, alfa)."""
    x, y = _xy(); a = np.zeros_like(x)
    for q in yatay: a = np.maximum(a, np.abs(y - q) < (ust if q > .9 else .022))
    f = (x * dik) % 1; a = np.maximum(a, np.abs(f - .5) < en * dik); return np.broadcast_to(rgb(renk), x.shape + (3,)) * (.94 + .06 * (y > .9))[..., None], a.astype(float)
tanim('d-korkuluk', d_korkuluk, None, rough=.7, alfa=(512, 256, 64))
def d_carmih(renk='#3A342C', **k):
    """Alfa: çarmıh (halat merdiven), üçgen dilime oturur."""
    x, y = _xy(); a = np.zeros_like(x)
    for i in range(5): a = np.maximum(a, np.abs(x - (.06 + .22 * i)) < .016)
    a = np.maximum(a, np.abs((y * 14) % 1 - .5) < .11); return np.broadcast_to(rgb(renk), x.shape + (3,)).copy(), a.astype(float)
tanim('d-carmih', d_carmih, None, rough=1., alfa=(256, 128, 64))
def d_salon(renk='#E2DBCB', cam='#2C3234', w0=.27, **k):
    """Vapur salonu yüzü: 1,5 m modül, dikine beyaz tahta, bir pencere."""
    x, y = _xy(); n = noise(6, 1.8, 2, 200); c = rgb(renk) * (1 + n * .03)[..., None]; H = (np.abs((x * 10) % 1 - .5) > .46) * -.004; c = c * (1 + H * 40)[..., None]; dx, dy = np.abs(x - .5), y - .66
    p = (dx < w0) & (np.abs(dy) < .17); q = (dx < w0 - .035) & (np.abs(dy) < .145); c = np.where(p[..., None], rgb(renk) * .86, c); H = np.where(p, .01, H); k = q & ~((dx < .012) | (np.abs(dy - .04) < .009)); c = np.where(k[..., None], rgb(cam) * (1 + (y - x * .4) * .35)[..., None], c); H = np.where(k, -.01, H); b = (y < .05) | (y > .95); return np.where(b[..., None], rgb(renk) * .8, c), H
tanim('d-salon', d_salon, None, rough=.75)
def d_cark(renk='#E2DBCB', koyu='#2A2622', dilim=11, **k):
    """Çark kutusu yüzü (yarım daire, UV 2:1): yelpaze yarıklar ve kuşak."""
    x, y = _xy(); u = (x - .5) * 2; r = np.hypot(u, y); t = np.arctan2(y, u) / pi * dilim; n = noise(8, 1.8, 2, 120); c = rgb(renk) * (1 + n * .03)[..., None]; H = np.zeros_like(x); f = np.abs(t % 1 - .5)
    s = (r > .36) & (r < .80) & (f < .34 * np.minimum(1, r / .6)); c = np.where(s[..., None], rgb(koyu), c); H -= s * .02
    for q in (.31, .86, .96): b = np.abs(r - q) < .014; c = np.where(b[..., None], rgb(renk) * .72, c); H += b * .01
    b = r < .2; c = np.where(b[..., None], rgb('#8E7748') * (1 + n * .06)[..., None], c); return c, H
tanim('d-cark', d_cark, None, surum=2, rough=.7)
def d_bayrak(**k):
    """Osmanlı sancağı: kırmızı, beyaz hilal ve sekiz kollu yıldız."""
    x, y = _xy(); u = x * 1.5; c = np.broadcast_to(rgb('#A8231F'), x.shape + (3,)) * (.93 + .09 * np.sin(x * 14 + y * 2))[..., None]; h = (np.hypot(u - .60, y - .5) < .25) & (np.hypot(u - .67, y - .5) > .20); a = np.arctan2(y - .5, u - .92); r = np.hypot(u - .92, y - .5); s = r < .055 + .05 * np.abs(np.cos(a * 4)) ** 3; return np.where((h | s)[..., None], rgb('#E6DFD0'), c), np.zeros_like(x)
tanim('d-bayrak', d_bayrak, None, rough=.9)
GEMI = {'gov': ('ahsap-boyali', dict(renk='#1D1B1A')), 'sulyen': ('ahsap-boyali', dict(renk='#6E2C20')), 'kus': ('ahsap-boyali', dict(renk='#CFC7B6')), 'bey': ('ahsap-boyali', dict(renk='#DDD6C6')), 'gvr': ('d-yalibaski', dict(renk='#A08A6C', koyu='#6A563F', eski=.3, seed=13)), 'krk': ('d-korkuluk', dict(iki_yuz=True)), 'crm': ('d-carmih', dict(iki_yuz=True)), 'sln': ('d-salon', {}), 'crk': ('d-cark', {}), 'bayrak': ('d-bayrak', dict(iki_yuz=True)), 'baca': ('demir-boyali', dict(renk='#1B1918')), 'direk': ('ahsap-duz', dict(renk='#8A6E4A')), 'tnt': ('bez', dict(renk='#CFC6B2', iki_yuz=True)), 'halat': ('bez', dict(renk='#5C5040')), 'dem': ('demir', dict(renk='#33302C')), 'ahs': ('ahsap-duz', dict(renk='#6B4F36'))}
KESIT = ((0, 0), (.62, .10), (.93, .42), (1, 1))
def tekne(m, st, dis, ic=None, kup='ahs', t=.05, kesit=KESIT, taban=0., su=None, ic_dilim=None):
    """Tekne kabuğu. st: [(y, yarı en, omurga z, küpeşte z)] baştan (-Y) kıça. ic: iç kaplama malzemesi (açık tekne); taban: iç döşeme yüksekliği oranı.
    su: (z, malzeme) altındaki kesit bandı ayrı renkte. ic_dilim: yoksa bütün boy."""
    def nok(s, k): y, b, z0, z1 = s; f, g = kesit[k]; return (b * f, y, z0 + (z1 - z0) * g)
    K = len(kesit)
    for i, (a, b) in enumerate(zip(st, st[1:])):
        for k in range(K - 1):
            for s in (1, -1):
                P = [nok(a, k), nok(b, k), nok(b, k + 1), nok(a, k + 1)]; Q = []
                for p in P:
                    if not Q or (Vector(Q[-1]) - Vector(p)).length > 1e-5: Q.append(p)
                if len(Q) > 1 and (Vector(Q[-1]) - Vector(Q[0])).length < 1e-5: Q.pop()
                if len(Q) < 3: continue
                mt = dis if not isinstance(dis, (list, tuple)) else dis[k]; Q = [(s * x, y, z) for x, y, z in Q]; m.poly(Q if s > 0 else Q[::-1], mt)
        if ic:
            for s in (1, -1):
                def icn(q, g): y, h, z0, z1 = q; kk = h - t if h > t else 0; return (s * kk * (1 if g else .72), y, z1 if g else max(.03, z0 + (z1 - z0) * taban + .03))
                P = [icn(b, 0), icn(a, 0), icn(a, 1), icn(b, 1)]; P = P if s > 0 else P[::-1]
                if a[1] > t or b[1] > t: m.poly(P, ic)
                A, B, C, D = (s * a[1], a[0], a[3]), (s * b[1], b[0], b[3]), icn(b, 1), icn(a, 1); m.poly([A, B, C, D] if s > 0 else [D, C, B, A], kup)
            A, B = [icn2 for icn2 in ((max(0, a[1] - t) * .72, a[0], max(.03, a[2] + (a[3] - a[2]) * taban + .03)), (max(0, b[1] - t) * .72, b[0], max(.03, b[2] + (b[3] - b[2]) * taban + .03)))]
            if A[0] + B[0] > 0: m.poly([(-A[0], *A[1:]), A, B, (-B[0], *B[1:])] if A[0] > 0 and B[0] > 0 else [(-A[0], *A[1:]), A, B] if A[0] > 0 else [A, B, (-B[0], *B[1:])], ic)
def kapak(m, st, mat, dz=0.):
    """Güverte: istasyonların küpeşte kotunda kapalı yüzey."""
    for a, b in zip(st, st[1:]):
        P = [(-a[1], a[0], a[3] + dz), (a[1], a[0], a[3] + dz), (b[1], b[0], b[3] + dz), (-b[1], b[0], b[3] + dz)]; Q = []
        for p in P:
            if not any((Vector(p) - Vector(q)).length < 1e-5 for q in Q): Q.append(p)
        if len(Q) > 2: m.poly(Q, mat)
def bukey(st, n):
    """İstasyon listesini n ara noktayla yumuşatır (Catmull-Rom)."""
    P = [Vector(s) for s in st]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; out = []
    for i in range(1, len(P) - 2):
        for j in range(n): t = j / n; a, b, c, d = P[i - 1:i + 3]; q = .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); out.append((q[0], max(0, q[1]), q[2], q[3]))
    return out + [tuple(P[-2])]
def alfa_serit(m, yol, h, mat='krk', boy=2.):
    """Yol boyunca dik alfa kart (korkuluk); iki yüzü ayrı çokgen değil, malzeme iki yüzlüdür."""
    u = 0
    for a, b in zip(yol, yol[1:]):
        d = (Vector(b) - Vector(a)).length; v = u + d / boy; m.poly([a, b, (b[0], b[1], b[2] + h), (a[0], a[1], a[2] + h)], mat, [(u, 0), (v, 0), (v, 1), (u, 1)]); u = v
KORK_DEMIR = ('d-korkuluk', dict(iki_yuz=True, renk='#3A3632', dik=10, yatay=(.965,), en=.011, ust=.06))    # m.over['demirk'] = KORK_DEMIR
KORK_AHSAP = ('d-korkuluk', dict(iki_yuz=True, renk='#E4DECF', dik=9, yatay=(.13, .965), en=.022, ust=.07))
def kapi_uzak(m, x, y, v, w, h, mat='kapi'):
    """Uzak düzey: duvar önünde tek dörtgen kapı."""
    m.poly([(x - w / 2, y - .03, v), (x + w / 2, y - .03, v), (x + w / 2, y - .03, v + h), (x - w / 2, y - .03, v + h)], mat, [(0, 0), (1, 0), (1, 1), (0, 1)])
def bayrak(m, y, z, w=1.5, h=1., boy=2.2, yat=.25, x=0):
    if m.lod == 2: return
    m.boru([(x, y, z), (x, y + yat, z + boy)], .03, 'direk', n=4 if m.lod == 0 else 3); t = z + boy; a = y + yat
    if m.lod: m.poly([(x, a, t - h), (x + .1, a + w, t - h - .1), (x + .1, a + w, t - .1), (x, a, t)], 'bayrak', [(0, 0), (1, 0), (1, 1), (0, 1)]); return
    n = 4; P = [(x + .14 * sin(i * 1.9), a + w * i / n, -.10 * i / n) for i in range(n + 1)]
    for i in range(n): p, q = P[i], P[i + 1]; m.poly([(p[0], p[1], t - h + p[2]), (q[0], q[1], t - h + q[2]), (q[0], q[1], t + q[2]), (p[0], p[1], t + p[2])], 'bayrak', [(i / n, 0), ((i + 1) / n, 0), ((i + 1) / n, 1), (i / n, 1)])
def kurek(m, x, y, z, boy=3.6, ac=70, dal=-9, s=1):
    """Kürek: (x, y, z) ıskarmoz noktası; s dış yön (+1/-1); ac: boya göre açı."""
    c, d = sin(radians(ac)), cos(radians(ac)); f = lambda t: (x + s * c * t, y - d * t, z + t * math.tan(radians(dal)))
    m.boru([f(-boy * .27), f(-boy * .05), f(boy * .62)], .03 if m.lod == 0 else .035, 'direk', n=4 if m.lod == 0 else 3)
    if m.lod == 0: a, b = f(boy * .60), f(boy * .76); e = Vector((d * s, c, 0)) * .07; P = [Vector(a) - e * .5, Vector(b) - e, Vector(b) + e, Vector(a) + e * .5]; m.poly([tuple(p) for p in P], 'palet'); 

# ---- kara taşıtları
def d_teker(renk='#5A3A28', cember='#3A3632', kol=12, jant=.09, **k):
    """Alfa: parmaklı araba tekerleği (yüz); demir çember, ahşap jant, göbek."""
    x, y = _xy(); u, v = (x - .5) * 2, (y - .5) * 2; r = np.hypot(u, v); t = (np.arctan2(v, u) / TAU * kol) % 1 - .5; dik = np.abs(np.sin(t * TAU / kol)) * r
    n = noise(4, 1.8, 2, 120); c = rgb(renk) * (1 + n * .1)[..., None]; c = np.where((r > .955)[..., None], rgb(cember), c); c = np.where((r < .09)[..., None], rgb(cember) * 1.2, c); c = c * np.where((r < .2) & (r > .17), .7, 1)[..., None]
    a = ((r > 1 - jant - .045) & (r < 1.)) | ((r < 1) & (dik < .036 + .012 * (1 - r))) | (r < .2); return c, a.astype(float)
tanim('d-teker', d_teker, None, rough=.8, alfa=(512, 128, 64))
TASIT = {'teker': ('d-teker', dict(iki_yuz=True)), 'cember': ('demir', dict(renk='#3A3632')), 'dem': ('demir', dict(renk='#2C2A28')), 'ok': ('ahsap-duz', dict(renk='#6E5238')), 'deri': ('bez', dict(renk='#2B2624', iki_yuz=True)), 'dos': ('bez', dict(renk='#5A2E2A')), 'lake': ('d-boya', dict(renk='#1F1E1D')), 'sac2': ('d-boya', dict(renk='#1F1E1D', iki_yuz=True)), 'karanlik': ('karanlik', {})}
def teker(m, x, y, r, en=.055, mat='teker', dolu=False):
    """X eksenli tekerlek; (x, y) göbek, yere değer. dolu: demir döküm (ray tekeri)."""
    n = {0: 16, 1: 8, 2: 6}[m.lod]; P = [(y + r * cos(TAU * i / n), r + r * sin(TAU * i / n)) for i in range(n)]; UV = [(.5 + .5 * cos(TAU * i / n) * .995, .5 + .5 * sin(TAU * i / n) * .995) for i in range(n)]
    if m.lod == 2 and not dolu: m.poly([(x, y - r, 0), (x, y + r, 0), (x, y + r, 2 * r), (x, y - r, 2 * r)], mat, [(0, 0), (1, 0), (1, 1), (0, 1)]); return
    if m.lod == 1: k = m.over.get('cember', ('cember', {})); m.over['cember'] = (k[0], dict(k[1], iki_yuz=True))      # çemberin iç yüzü parmak aralarından görünür
    for i in range(n): j = (i + 1) % n; a, b = P[i], P[j]; m.poly([(x - en / 2, *a), (x + en / 2, *a), (x + en / 2, *b), (x - en / 2, *b)][::-1], 'cember')
    for s in (1, -1): Q = [(x + s * en / 2, p, q) for p, q in P]; m.fill(Q if s > 0 else Q[::-1], 'dem' if dolu else mat, UV if s > 0 else UV[::-1])
def siluet(m, pts, x0, x1, mat, yan=None, atla=()):
    """(y, z) kapalı siluetini X boyunca x0-x1 arası dolu kütleye çevirir (saat yönü: +X'ten bakınca sola dönen sıra). atla: çevre şeridinde atlanacak kenarlar."""
    m.fill([(x1, y, z) for y, z in pts], yan or mat); m.fill([(x0, y, z) for y, z in pts[::-1]], yan or mat)
    for i, (a, b) in enumerate(zip(pts, pts[1:] + pts[:1])):
        if i not in atla: m.poly([(x1, *a), (x0, *a), (x0, *b), (x1, *b)], mat)
def camurluk(m, x, y, r, a0, a1, en=.24, mat='sac2'):
    n = 5 if m.lod == 0 else 2; P = [(y + r * cos(radians(a0 + (a1 - a0) * i / n)), r * .93 + r * sin(radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    for a, b in zip(P, P[1:]):
        Q = [(x - en / 2, *a), (x + en / 2, *a), (x + en / 2, *b), (x - en / 2, *b)]; m.poly(Q[::-1], mat)
def koruk(m, y, z, w, r, acilar, mat='deri', cubuk='dem'):
    """Katlanır körük: (y, z) menteşe ekseni, açılar +Y'den -Y'ye derece; yarıçap r, genişlik w."""
    P = [(y + r * cos(radians(a)), z + r * sin(radians(a))) for a in acilar]
    for i, (a, b) in enumerate(zip(P, P[1:])):
        k = .05 if m.lod == 0 else 0; c = ((a[0] + b[0]) / 2 * 1. - (a[0] + b[0] - 2 * y) / 2 * k, (a[1] + b[1]) / 2 - (a[1] + b[1] - 2 * z) / 2 * k)
        for p, q in (((a, c), (c, b)) if m.lod == 0 else ((a, b),)):
            m.poly([(-w, *p), (w, *p), (w, *q), (-w, *q)][::-1], mat, ton=1. if p is a else .86)
            for s in (1, -1): T = [(s * w, y, z), (s * w, *p), (s * w, *q)]; m.poly(T if s > 0 else T[::-1], mat, ton=1. if p is a else .86)
def fener_araba(m, x, y, z):
    if m.lod: return
    m.box(x - .07, y - .07, z, x + .07, y + .07, z + .2, 'fcam', alt=True); m.box(x - .085, y - .085, z + .2, x + .085, y + .085, z + .23, 'dem', alt=True); m.kutu(x, y, z + .23, .07, .07, .07, 'dem')
def d_boya(w=2., h=2., renk='#2F4A38', kir=.05, **k):
    """Düz yağlıboya: hafif kir ve solma, tahta izi yok."""
    x, y = _xy(); n = noise(7, 2., 1, 60); q = noise(8, 1.2, 30, 260); return rgb(renk) * (1 + n * kir + q * kir * .35)[..., None], n * .0006
tanim('d-boya', d_boya, (2, 2), rough=.55)
def d_tramvay(yesil='#2F4A38', krem='#D2C6A8', cizgi='#B79A56', **k):
    """Tramvay alt gövde paneli: yeşil, ince varaklı çift çerçeve."""
    x, y = _xy(); n = noise(5, 1.8, 2, 200); e = np.minimum(np.minimum(x, 1 - x), np.minimum(y, 1 - y)); c = rgb(yesil) * (1 + n * .05)[..., None]; H = -((e > .07) * .005); c = np.where((np.abs(e - .075) < .008)[..., None], rgb(cizgi), c); c = np.where((e < .012)[..., None], rgb(yesil) * .6, c); return c, H
tanim('d-tramvay', d_tramvay, None, rough=.6)

# ---- ev kiti parçaları (KIT-DIZINI adlarıyla ayrı klasörler)
def kit_parca(kur, dosya, idd, ad, butce, metin, olcu, g=None, **ek):
    """Duvara takılan tek kit parçası: orijin duvar yüzü (y = 0) ve parçanın alt ortası."""
    B = dict(id='4-' + idd, ad=ad, butce=butce, guven='B (biçim, dönem fotoğrafları), D (ölçü)', kaynak='production KIT-DIZINI; donemler/4-dersaadet-1890/EVLER-SOKAKLAR.md', metin=metin, dizim=olcu + ' Orijin: duvar yüzünde (y = 0), alt orta nokta; −Y sokağa.', gorus_sec=['genel', 'sokak', 'lod'], **ek)
    calis(kur, B, g or {'sokak': ((-4.4, -6.8, .9), (0, -.3, 1.2), 44)}, dosya)
def sirt_kapa(m, x0, x1, z0, z1, mat='sac', y=0.):
    """Parçanın duvara gelen açık arkasını kapatır (2 üçgen)."""
    m.poly([(x1, y, z0), (x0, y, z0), (x0, y, z1), (x1, y, z1)], mat, ton=.6)
def cikma_uzak(m, w, c, h, n, pv=.85, ph=1.42, d='cam', dh=0, egim=0, **k):
    """Kit çıkmasının uzak hâli: gövde, tek dörtgende n pencere, altı kavis (dh) ya da düz, üstü eğimli kiremit (egim) ya da düz."""
    a = w / 2; m.box(-a, -c, 0, a, 0, h, 'kap', alt=not dh); q = d + 'p' if d + 'p' in m.over else d; e = .1
    m.poly([(-a + e, -c - .06, pv - .08), (a - e, -c - .06, pv - .08), (a - e, -c - .06, pv + ph + .08), (-a + e, -c - .06, pv + ph + .08)], q, [(0, 0), (n, 0), (n, 1), (0, 1)])
    if dh:
        m.poly([(-a, 0, -dh), (a, 0, -dh), (a, -c, 0), (-a, -c, 0)], 'kap'); m.poly([(a, 0, -dh), (a, 0, 0), (a, -c, 0)], 'kap'); m.poly([(-a, 0, 0), (-a, 0, -dh), (-a, -c, 0)], 'kap'); m.poly([(a, 0, -dh), (-a, 0, -dh), (-a, 0, 0), (a, 0, 0)], 'kap')
    if egim:
        o = .45; f = a + .25; z = h - egim * o + .06; t = h + egim * c + .06; P = [(-f, -c - o, z), (f, -c - o, z), (f, 0, t), (-f, 0, t)]
        m.poly(P, 'kir', [(-f, 0), (f, 0), (f, c + o), (-f, c + o)]); m.poly([(x, y, u - .02) for x, y, u in P[::-1]], 'sac')
        for x, s in ((a, 1), (-a, -1)): m.poly([(x, -c, h), (x, 0, h), (x, 0, t)][::s], 'kap')
        m.poly([(a, 0, h), (-a, 0, h), (-a, 0, t), (a, 0, t)], 'kap')

def cumba_parca(m, w, c, h, n, cati_=.7, **k):
    if m.lod == 2: return cikma_uzak(m, w, c, h, n, k.get('pv', .85), k.get('ph', 1.42), k.get('d', ('cam',))[0], k.get('dh', 1.) if k.get('alt') == 'kavis' else 0, .32 if cati_ else 0)
    cumba(m, 0, 0, 0, h, w, c, n, kapak=None if cati_ else 'sac', **k); sirt_kapa(m, -w / 2, w / 2, -k.get('dh', 1.) if k.get('alt') == 'kavis' else 0, h)
    if cati_: tek_egim(m, -w / 2 - .25, w / 2 + .25, -c, -.02, h, .32, on=.45, arka=.0, dis=True)

# ================================================================ üretim sarmalı
def readme(kok, B):
    r = json.loads((kok / 'rapor.json').read_text()); y = r['lod']['yakin']; b = y['boyut_m']; nf = lambda x: f'{x:,}'.replace(',', '.')
    s = f"# {B['ad']}\n\n{B['metin']}\n\n**Kestirme:** {B.get('kestirme', 'ölçüler fotoğraf ve belgedeki aralıktan seçildi.')}\n\n"
    if B.get('codex'): s += f"**Codex/Tripo'ya bırakılan:** {B['codex']}\n\n"
    if B.get('dizim'): s += f"**Dizim:** {B['dizim']}\n\n"
    s += "## Teslim\n\n| Düzey | Üçgen | Bütçe | Boyut |\n|---|---|---|---|\n" + ''.join(f"| {l} | {nf(x['ucgen'])} | {nf(x['butce'])} | {x['mb']} MB |\n" for l, x in r['lod'].items())
    s += f"\nÖlçü (en × derinlik × yükseklik): {b['en']} × {b['derinlik']} × {b['yukseklik']} m. Güven: {B['guven']}.  \nKaynak: `{B['kaynak']}` (araştırma deposu).  \nDüğümler: {', '.join(y['dugum'])}.  \nYeniden üretim: `python build.py` (GLB + denetim + README), `--hizli` (taslak), `--onizle` (görseller). Ortak parçalar: `../_kit_doku.py`.\n"
    (kok / 'README.md').write_text(s)
def calis(kur, B, G, dosya, **k):
    """calistir + README; --bitir: üret, denetle, önizleme sırasına koy, commit et."""
    if B.get("kot") is not None: k.setdefault("sahne", dict(zemin_kot=B["kot"]))      # çukur zemin modülü: önizleme düzlemi aşağı iner
    if B.get("su") is not None: k.setdefault("sahne", dict(zemin_kot=B["su"], zemin_renk=(.12, .19, .21)))      # deniz kenarı: zemin düzlemi su kotunda
    kok = Path(dosya).resolve().parent; bit = '--bitir' in sys.argv; av = [a for a in sys.argv if a != '--bitir']; on = B.get('gorus_sec', []); sys.argv = av; calistir(kur, B, G, dosya, **k)
    if any(a in av for a in ('--hizli', '--taslak', '--onizle')): return
    readme(kok, B)
    if bit and json.loads((kok / 'rapor.json').read_text())['gecti']:
        sys.argv = [av[0], '--onizle', *on]; calistir(kur, B, G, dosya, **k)
        ks = Path(__file__).resolve().parents[1]; print(subprocess.run(['bash', str(ks / 'kaydet.sh'), f"1890 dokusu: {B['ad']}", str(kok), str(Path(__file__).resolve())], capture_output=True, text=True).stdout.strip())

# ================================================================ V7: tarama dokulu yaşanmış ev ve dükkân ailesi
"""V7 parçaları (adları 7 ile biter; yukarıdaki eski çağrılar aynen çalışır).
    palet7(m, 'ciplak', siva='kirec')        takma adlar: kap, kap2 (cumba), perv, perv2, sac, kir, tas, siva, cam, cam2, kafes, kapi, tahta7, kepenk, demir, kereste, esik, sepet, cuval, tente…
    govde7(m, x0, y0, x1, y1, z0, z1, 'kap', on=[kapi7(...), pen7(...)], arka=[duz7(...)])
    cumba7 / bindirme7 / destek7 / cati7(…, sacak='acik'|'kutu') / tasduvar7 / parmaklik / sarmasik7
    bitir7(m, W, zs)                         en sonda bir kez: bel vermiş mahya + elde yapılmış çarpıklık
Boyalı ve çıplak ağaçta tek doku kullanılır, renk çarpanla verilir (agac7, dik7): paket yeni doku taşımaz."""
from ist3d import v7 as V, yuzey10 as Y10, ev12 as E12; Y10.kur1890()      # V10: yalı baskısı, sıva ve moloz yeni üreticiye bağlanır (adlar aynı)
_lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def _hex(v): v = np.clip(v, 0, 1); s = np.where(v <= .0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - .055); return '#%02X%02X%02X' % tuple(int(round(float(q) * 255)) for q in s)
def _carp(ad, kw, hedef): return (ad, dict(kw, carpan=_hex(_lin(rgb(hedef)) / _lin(np.array(dk.uret(ad, **kw)['ort'])))))
_NA = dict(renk='#D9D1C4', koyu='#8B8072'); _ND = dict(renk='#BDB1A0', doygun=.3)
def agac7(r, dik=False): return _carp('v7-kereste-d' if dik else 'v7-kereste-y', _NA, r)
def dik7(r): return _carp('v7-dik', _ND, r)

def _damar(seed=1, dik=True, lo=3): return noise(seed, 1.4, lo, 420, aniso=(.10, 7) if dik else (7, .10))
def pencere7(cerceve='#5F5244', nx=2, ny=2, kat=2, perde=.0, yan=.0, kafes=0., oran=1.95, bez='#CFC6B2', seed=3, pencam='#1B2023', **k):
    """Ahşap giyotin pencere: kalın kayıtlar, eski dalgalı cam (gök yansısı), tül ya da yan perde, köşelerde toz. kafes: alttan kafesli pay."""
    x, y = _xy(); Y = y * oran; n = noise(seed, 2.2, 1, 22); g = _damar(seed + 1); g2 = _damar(seed + 2, False); kx = .075; W_ = 1 - 2 * kx; H_ = oran - kx - .10; X = (x - kx) / W_; Z = (Y - .10) / H_
    dis = np.maximum(np.maximum(-X, X - 1) * W_, np.maximum(-Z, Z - 1) * H_)                                              # >0: dış kasa
    kz = (Z * kat) % 1; ki = np.clip(np.floor(Z * kat), 0, kat - 1); c1 = np.minimum(kz, 1 - kz) * H_ / kat; c1 = np.where((ki == 0) & (kz < .5) | (ki == kat - 1) & (kz > .5), 9, c1); st = np.minimum(X, 1 - X) * W_
    kan = np.minimum(np.minimum(c1 - .020, st - .042), np.minimum(Z, 1 - Z) * H_ - .046)                                    # kanat kayıtları
    fx = (X * nx) % 1; kay = np.minimum(fx, 1 - fx) * W_ / nx; kay = np.where((X < .5 / nx) | (X > 1 - .5 / nx), 9, kay); fz = (kz * ny) % 1; kaz = np.minimum(fz, 1 - fz) * H_ / kat / ny; kaz = np.where((kz < .5 / ny) | (kz > 1 - .5 / ny), 9, kaz); cit = np.minimum(kay, kaz) - .012
    ic = np.minimum(kan, cit); cam = (dis < 0) & (ic > 0); gv = y + (n * .05) + ki * .10
    c = rgb(pencam) * (.75 + .55 * y)[..., None]; dal = noise(seed + 4, 2.6, 1, 9); yan_ = ss(dal * .12 + y * 1.1 + x * .30, .60, 1.55)[..., None]; c = c * (1 - .40 * yan_) + np.array([.50, .53, .54]) * .40 * yan_
    f = noise(seed + 5, 1.8, 4, 60, aniso=(.12, 5)); sar = np.sin(x * 58 + f * 1.1 + dal) * .5 + np.sin(x * 23 + dal * 2) * .5
    if perde:                                                                                                              # alttan yarım tül
        p = (Z < perde + sar * .006)[..., None]; c = np.where(p, rgb(bez) * (.50 + .13 * sar + .05 * y)[..., None] + (1 - np.abs(Z - perde) / .02).clip(0, 1)[..., None] * -.10, c)
    if yan:
        u = np.minimum(X, 1 - X); e = yan * (1 + .5 * ss(Z, .35, 1.)) * .5; p = (u < e)[..., None]; c = np.where(p, rgb(bez) * (.46 + .15 * sar)[..., None], c)
    toz = np.exp(-np.maximum(ic, 0) / .022) * .32 + ss(noise(seed + 6, 1.6, 3, 120), .8, 2.6) * .16; c = c * (1 - toz[..., None]) + rgb('#8D8472') * .75 * toz[..., None]
    golge = np.exp(-np.maximum(np.minimum(np.minimum((1 - Z) * H_ - .046, np.where(kan > 0, (1 - kz) * H_ / kat, 9)), 9), 0) / .05); c = c * (1 - .55 * golge)[..., None]
    r = rgb(cerceve); dkn = ss(noise(seed + 7, 1.6, 2, 160, aniso=(.4, 3)), 1.1, 2.0); fr = r * (1 + g * .09 + n * .06)[..., None]; fr = fr * (1 - dkn[..., None] * .5) + rgb('#8A7E6E') * dkn[..., None] * .5; fr = fr * (1 - .30 * np.exp(-np.abs(dis) / .006) - .22 * np.exp(-np.abs(kan) / .005) * (kan < 0))[..., None]
    c = np.where(cam[..., None], c, fr); H = np.where(cam, 0., np.where(dis >= 0, .030, np.where(kan <= 0, .020, .013))) + g * .0004
    if kafes:                                                                                                              # çapraz çıta kafes, çerçeveli iki pano
        kk = 15; a = np.abs(((x + Y) * kk) % 1 - .5); b = np.abs(((x - Y) * kk) % 1 - .5); l1, l2 = a > .335, b > .335; ker = (np.minimum(x, 1 - x) < .062) | (np.abs(Y - kafes * oran) < .030) | (Y < .062) | (np.abs(Y - kafes * oran * .5) < .024); p = y < kafes + .015
        kr = r * (1.02 + g * .10 + n * .06)[..., None]; bos = rgb('#15120F') * (1 + .5 * y)[..., None]; q = np.where(ker[..., None], kr * 1.04, np.where(l1[..., None], kr * .95, np.where(l2[..., None], kr * .74, bos))); q = q * (1 - .35 * ((~ker) & (np.roll(ker, 9, 0) | np.roll(ker, 7, 1))))[..., None]; c = np.where(p[..., None], q, c); H = np.where(p, np.where(ker, .034, np.where(l1, .026, np.where(l2, .018, 0))), H)
    return c, H
def kapidoku7(renk='#5B4A3A', kanat=2, tepe=.0, oran=2.1, eski=.6, seed=4, tabla=(.24, .40, .16), cam='#1B2023', dolu=True, **k):
    """Tablalı çift kanat ahşap kapı: aynalar kabarık, altı çamur ve yağmurdan solmuş, el izi, halka tokmak, kilit aynası. tepe: üstte camlı pay."""
    x, y = _xy(); g = _damar(seed); g2 = noise(seed + 1, 1.8, 2, 60, aniso=(.2, 5)); n = noise(seed + 2, 2.2, 1, 16); yt = 1 - tepe; yy = y / yt; fx = (x * kanat) % 1; ex = np.minimum(fx, 1 - fx) / kanat; O = oran * yt
    d = np.full((PX, PX), -9.); top = sum(tabla) + .05 * (len(tabla) + 1); y0 = .05 / top
    for t in tabla: t = t / top; d = np.maximum(d, np.minimum(ex - .072, np.minimum(yy - y0, y0 + t - yy) * O)); y0 += t + .05 / top
    pan = ss(d, 0, .010); gob = ss(d, .040, .075); c = rgb(renk) * (1 + g * .10 + g2 * .08 + n * .05)[..., None]; c = c * (1 - .42 * np.exp(-np.abs(d - .004) / .007) - .10 * pan * (1 - gob))[..., None]
    sol = np.clip(ss(.30 - yy + n * .05 + g2 * .05, 0, .28) * eski + ss(g2 + n * .5, 1.1, 2.3) * eski * .7, 0, 1)[..., None]; c = c * (1 - sol * .6) + rgb('#8C7F6D') * sol * .6 * (1 + g * .10)[..., None]; cam_ = ss(.055 - yy + n * .012, 0, .05)[..., None]; c = c * (1 - .5 * cam_) + rgb('#6E5F4A') * .5 * cam_
    H = -pan * .014 + gob * .012 + g * .0006; ar = np.abs(x - .5) if kanat == 2 else np.full_like(x, 9.); c = np.where((ar < .0045)[..., None], c * .12, c); bn = (ar > .006) & (ar < .022) & (x > .5); H = H + bn * .010; c = np.where(bn[..., None], c * 1.08, c)
    for cx in ((.455, .545) if kanat == 2 else (.87,)):
        r = np.hypot(x - cx, (yy - .50) * O); hal = np.abs(np.hypot(x - cx, (yy - .478) * O) - .030) < .0055; ay = r < .017; c = np.where((hal | ay)[..., None], rgb('#4A4238'), c); H = H + (hal | ay) * .012; c = np.where(((r > .017) & (r < .06))[..., None], c * .90, c)
    kl = (np.abs(x - (.56 if kanat == 2 else .88)) < .013) & (np.abs((yy - .425) * O) < .035); c = np.where(kl[..., None], rgb('#3A342D'), c)
    if tepe:
        t = y > yt; X, Z = x, (y - yt) / tepe; a = np.minimum(np.minimum(X, 1 - X) - .05, np.minimum(Z, 1 - Z) * tepe * oran - .045); f = (X * 3) % 1; b = np.where((X < .16) | (X > .84), 9, np.minimum(f, 1 - f) / 3) - .013; q = np.minimum(a, b) > 0; cc = rgb(cam) * (.9 + .6 * Z)[..., None] + (ss(noise(9, 2.4, 1, 9) + Z, .3, 1.8) * .12)[..., None]
        fr = rgb(renk) * (1.05 + _damar(seed, False) * .08)[..., None] * (1 - .35 * np.exp(-np.abs(a) / .006))[..., None]; c = np.where(t[..., None], np.where(q[..., None], cc, fr), c); H = np.where(t, np.where(q, 0, .02), H)
    return c, H
def bagdadi7(renk='#8A7455', harc='#8F7D62', n=26, seed=6, **k):
    """Sıvası dökülmüş bağdadi: yatay çıtalar, aralarından taşmış kireç-saman harcı, altı karanlık. 1 × 1 m."""
    x, y = _xy(); g = _damar(seed, False); w = noise(seed + 1, 2.2, 1, 12); f = (y * n) % 1; i = np.floor(y * n).astype(int) % n; r = np.random.default_rng(seed).uniform(.72, 1.15, n)[i]; d = np.minimum(f, 1 - f) - .17 - w * .01
    c = rgb(renk) * (r * (1 + g * .12))[..., None] * (.62 + .38 * ss(d, 0, .12))[..., None]; har = ss(noise(seed + 2, 1.9, 3, 70) + w * .4, -.1, .7); b = rgb('#1C1814') * (1 - har[..., None]) + rgb(harc) * (.75 + noise(seed + 3, 1.6, 8, 200) * .1)[..., None] * har[..., None]
    c = np.where((d > 0)[..., None], c, b); kal = ss(noise(seed + 4, 1.9, 2, 40), .8, 1.3)[..., None]; c = c * (1 - kal * .8) + rgb(harc) * 1.05 * kal * .8; return c, np.where(d > 0, .010 + g * .0005, har * .007) + kal[..., 0] * .006
tanim('ev7-bagdadi', bagdadi7, (1., 1.), rough=.95)
tanim('ev7-pencere', pencere7, None, rough=.5); tanim('ev7-kapi', kapidoku7, None, rough=.8)

# gövde rengi → (yalı baskısı, pervaz rengi, pencere kaydı, saçak altı)
GOVDE7 = dict(ciplak=(dict(renk='#8B8074'), '#7A7063', '#5F5244', '#6B5F51'), koyu=(dict(renk='#776C60'), '#645A4E', '#5F5244', '#5A4F43'), bordo=(dict(renk='#7C4238', boya=1., dokuk=.13), '#713D35', '#4E302E', '#6B5F51'), hardal=(dict(renk='#A38858', boya=1., dokuk=.09), '#90784F', '#5F5244', '#6B5F51'),
              asi=(dict(renk='#784A3D', boya=1., dokuk=.07), '#6D463B', '#5F5244', '#6B5F51'), gri=(dict(renk='#7F8480', boya=1., dokuk=.08), '#727673', '#5F5244', '#6B5F51'), krem=(dict(renk='#BFB08F', boya=1., dokuk=.07), '#AFA184', '#A3967D', '#A3967D'))
SIVA7 = dict(kirec=dict(renk='#CDC2AC', dokuk=.10, alt='moloz'), hardal=dict(renk='#A38858', dokuk=.12, alt='moloz'), asi=dict(renk='#A97A62', dokuk=.10, alt='tugla'), toprak=dict(renk='#AB9A80', dokuk=.10, alt='tugla'), gri=dict(renk='#A8A194', dokuk=.09, alt='moloz'))
def yali7(ad): return ('v7-yalibaski', GOVDE7[ad][0])
def palet7(m, govde='ciplak', cumba=None, siva='kirec', tas='ince', kiremit='eski', kapi='#5B4A3A', tepe=.2, kepenk='#6B5D4D', **ek):
    """Tek palet: aynı ad her modelde aynı dokuya gider. cumba: kap2/perv2 rengi (yoksa gövdeyle aynı)."""
    g = GOVDE7[govde]; q = GOVDE7[cumba or govde]
    d = {'kap': yali7(govde), 'kap2': yali7(cumba or govde), 'perv': agac7(g[1]), 'perv2': agac7(q[1]), 'sac': dik7(g[3]), 'kir': ('v7-kiremit', dict(renk='#8F6350' if kiremit == 'eski' else '#A2644A')), 'tas': {'ince': ('v7-moloz-ince', dict(renk='#8B8171')), 'moloz': ('v7-moloz', {}), 'kesme': ('v7-kesme', dict(renk='#A3987F'))}[tas], 'siva': ('v7-siva', SIVA7[siva]), 'sivad': ('v7-siva', dict(renk=SIVA7[siva]['renk'])),
         'moloz': ('v7-moloz-ince', dict(renk='#8B8171')), 'tugla': ('v7-tugla', {}), 'baca': ('v7-tugla', {}), 'cam': ('ev7-pencere', dict(cerceve=g[2], perde=.52)), 'cam2': ('ev7-pencere', dict(cerceve=g[2], yan=.42, seed=8)), 'camb': ('ev7-pencere', dict(cerceve=q[2], perde=.52)), 'camb2': ('ev7-pencere', dict(cerceve=q[2], yan=.42, seed=8)), 'kafes': ('ev7-pencere', dict(cerceve='#5F5244', kafes=.66)),
         'kapi': ('ev7-kapi', dict(renk=kapi, tepe=tepe)), 'kapid': ('ev7-kapi', dict(renk=kapi, kanat=1, tabla=(.3, .5))), 'tahta7': dik7('#6E6152'), 'kepenk': dik7(kepenk), 'demir': ('demir', dict(renk='#38332E')), 'kereste': agac7('#74685A'), 'esik': ('y10-kufeki', {}), 'karanlik': ('karanlik', {}), 'cinko': ('demir-boyali', dict(renk='#77756E', leke='#5E5A52', guc=.2)),
         'sepet': ('v7-hasir-orgu', dict(renk='#9A8159', koyu='#56432C')), 'cuval': ('v7-cuval', {}), 'tente': ('v7-tente', dict(renk='#B5A37E', kaba=.16)), 'bagdadi': ('ev7-bagdadi', {}), 'comlek': ('ahsap-boyali', dict(renk='#9A6246')), 'odun-uc': ('ahsap-duz', dict(renk='#A58B66'))}
    d.update(ek); m.over = d; m.izgara = 0; m.uzpen = True; m.ao_ic = .14 if m.lod == 0 else 0; m.ao_alan = .35; return d       # ao_ic: söve ya da basamağa değen köşe bütün duvar yüzünü karartmasın

# ---------------------------------------------------------------- açıklıklar
def pen7(u, v, w=.76, h=1.45, d='cam', en=.085, derin=.12, den=True, bas=0., parmak=0, kep=None, perv='perv', ic=None, cik=.028, kepm='kepenk', ince=False):
    """Derin ahşap pencere (~40 üçgen). bas: başlık tahtası taşması; parmak: demir çubuk sayısı; kep: (sol, sağ) kepenk açıları."""
    o = Op(u, v, w, h, 'dik', derin=derin, dolgu=d, ic=ic or perv, uzakta=False); o.x7 = dict(en=en, den=den, bas=bas, parmak=parmak, kep=kep, perv=perv, cik=cik, kepm=kepm, ince=ince); return o
def kapi7(u, w=1.15, h=2.5, d='kapi', v=.0, en=.13, derin=.18, perv='perv', bas=.06, cik=.04): o = pen7(u, v, w, h, d, en, derin, False, bas, 0, None, perv, None, cik); o.x7['kapi'] = 1; return o
def tas7(u, v, w=.62, h=.95, d='karanlik', parmak=4, derin=.24, sove=None, ic='siva', **k): o = pen7(u, v, w, h, d, .13 if sove else 0, derin, bool(sove), 0, parmak, None, sove or 'esik', ic, .02); o.x7.update(k); return o
def duz7(u, v, w=.74, h=1.4, d='cam', perv='perv'): o = Op(u, v, w, h, 'dik', derin=.02, dolgu=d, uzakta=False); o.x7 = dict(duz=1, perv=perv, en=.08); return o
def sira7(n, L, v, d=('cam',), kenar=.1, oyna=0., m=None, **k): return [pen7(kenar + (L - 2 * kenar) * (i + .5) / n, v, d=d[i % len(d)], **k) for i in range(n)]
def _td(m, x0, z0, x1, z1, y, mat, dik=False, ton=1.):
    """Ön yüzde ince tahta yüzü; lif boyuna."""
    m.poly([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], mat, [(z0, x0), (z0, x1), (z1, x1), (z1, x0)] if dik else [(x0, z0), (x1, z0), (x1, z1), (x0, z1)], ton=ton)
td7 = _td
def parmaklik(m, u, v, w, h, n, y=-.02, mat='demir', t=.017):
    """Demir parmaklık: V kesitli dik çubuklar, iki yatay kuşak."""
    for i in range(n): x = u - w / 2 + w * (i + .5) / n; m.poly([(x - t, y + t, v), (x, y - t * .4, v), (x, y - t * .4, v + h), (x - t, y + t, v + h)], mat); m.poly([(x, y - t * .4, v), (x + t, y + t, v), (x + t, y + t, v + h), (x, y - t * .4, v + h)], mat)
    for k in (.16, .84): _td(m, u - w / 2, v + h * k - .017, u + w / 2, v + h * k + .017, y - t * .4 - .008, mat)
def cerceve7(m, o, z0=0.):
    X = o.x7; e, pv, c = X['en'], X['perv'], X.get('cik', .02); a, b, s, t = o.u - o.w / 2, o.u + o.w / 2, z0 + o.v, z0 + o.v + o.h
    if X.get('duz'):
        y = -.018; m.poly([(a, y + .008, s), (b, y + .008, s), (b, y + .008, t), (a, y + .008, t)], o.dolgu, [(0, 0), (1, 0), (1, 1), (0, 1)])
        for x0, z_0, x1, z_1, dk_ in ((a - e, s, a, t, 1), (b, s, b + e, t, 1), (a - e - .02, t, b + e + .02, t + e, 0), (a - e - .03, s - e * .8, b + e + .03, s, 0)): _td(m, x0, z_0, x1, z_1, y - .012, pv, dk_)
        return
    if X.get('ince'):
        c = .02; td7(m, a - e, s, a, t, -c, pv, True); td7(m, b, s, b + e, t, -c, pv, True); td7(m, a - e, t, b + e, t + e, -c - .006, pv); td7(m, a - e - .03, s - .05, b + e + .03, s, -c - .035, pv)
        m.poly([(a - e - .03, -c - .035, s), (b + e + .03, -c - .035, s), (b, 0, s), (a, 0, s)], pv); m.poly([(a - e, -c - .006, t + e), (b + e, -c - .006, t + e), (b + e, 0, t + e), (a - e, 0, t + e)], pv)
    elif e:
        for x0, x1, s0 in ((a - e, a, 0), (b, b + e, 1)):
            _td(m, x0, s - (0 if X['den'] else 0), x1, t, -c, pv, True)
            for x, yon in ((x0, 0), (x1, 1)): q = [(x, -c, s), (x, 0, s), (x, 0, t), (x, -c, t)]; m.poly(q if yon else q[::-1], pv, ton=.95)
        k = X['bas']; m.box(a - e - k, -c - (.03 if k else .006), t, b + e + k, 0, t + e * (1.15 if k else 1), pv, alt=True)
    if X['den'] and not X.get('ince'): m.box(a - e - .04, -c - .055, s - .055, b + e + .04, 0, s, pv, alt=True)
    if X.get('parmak'): parmaklik(m, o.u, s, o.w, o.h, X['parmak'], y=X.get('py', -.012))
    if X.get('kep'):
        A, B = X['kep']; V.kepenk_cift(m, o.u, -c - .012, s + .01, o.w, o.h - .02, X['kepm'], (A, B), kal=.032)
def duvar7(m, p, q, z0, z1, mat, ops=(), tepe=None, taban=None):
    """Duvar + açıklıkların V7 çerçeveleri; uzakta pencere şeritleri. p→q dışarıdan soldan sağa."""
    ops = [o for o in ops if o]; ac = [o for o in ops if not (getattr(o, 'x7', None) or {}).get('duz')]; dz = [o for o in ops if o not in ac]
    n0 = len(m.parts.get(m._part, ())); m.duvar(p, q, z0 if taban is None else taban, z1, mat, [] if m.lod == 2 else ac, tepe=tepe)
    if getattr(m, 'v12', None) and mat == 'siva' and z0 > 2.2 and m.lod < 2:      # V12: üst kat sıvasında nem kuşağı ve dip döküğü olmaz (karonun orta bölümü)
        F = m.parts[m._part]
        for k in range(n0, len(F)): Q, mt, uv, tn = F[k]; F[k] = (Q, mt, [(a + z0 * 1.73, b - z0 + 1.15) for a, b in uv], tn) if mt == 'siva' else F[k]
    if m.lod == 2: uzak_koy(m, p, q, z0, ops, .06); return
    with m.at(p[0], p[1], 0, math.degrees(atan2(q[1] - p[1], q[0] - p[0]))):
        if m.lod == 0 and getattr(m, 'v12', None) and str(mat).startswith('kap') and not dz:
            L_ = math.hypot(q[0] - p[0], q[1] - p[1]); yb = m.v12.get('yanboy', 99.); kb = max(0., L_ - yb) if abs(q[0] - p[0]) < .01 else 0.      # yan duvarda kabartma yalnız sokağa yakın yanboy metrede; arka yüz düz
            if yb > 90 or q[0] > p[0] - .01 and (yb > 0 or abs(q[0] - p[0]) > .01): m.v12.get('bind', E12.bindirme)(m, L_, z0, z1, ops, mat, alt=abs(q[0] - p[0]) > abs(q[1] - p[1]), kenar=(0., kb) if q[1] > p[1] else (kb, 0.))
        for o in (dz if m.lod else ops):
            if m.lod: m.poly([(o.u - o.w / 2 - .05, -.03, z0 + o.v - .05), (o.u + o.w / 2 + .05, -.03, z0 + o.v - .05), (o.u + o.w / 2 + .05, -.03, z0 + o.v + o.h + .05), (o.u - o.w / 2 - .05, -.03, z0 + o.v + o.h + .05)], o.dolgu, [(0, 0), (1, 0), (1, 1), (0, 1)])
            elif hasattr(o, 'x7'): cerceve7(m, o, z0)
        if m.lod == 1 and getattr(m, 'v12', None) and p[1] == q[1] and q[0] > p[0]:      # 62 m: taş söve kaybolmasın (sokak yüzünde lento, denizlik, iki dik şerit)
            S = [o for o in ac if o.tip == 'dik' and o.dolgu and getattr(o, 'x7', {}).get('perv') == 'soz']
            for o in S:
                a, b, c, d, e = o.u - o.w / 2, o.u + o.w / 2, z0 + o.v, z0 + o.v + o.h, .13
                for K in ((a - e, d, b + e, d + e), (a - e, c - e * .8, b + e, c)) + (((a - e, c, a, d), (b, c, b + e, d)) if len(S) < 17 else ()): _td(m, *K, -.02, 'soz')
def govde7(m, x0, y0, x1, y1, z0, z1, mat='kap', on=(), sag=(), arka=(), sol=(), yok='', kose='perv', kose_en=.13, yan=None, yanlar='sg'):
    """Dört duvar. yan: yan ve arka yüz malzemesi (yoksa mat). kose: ön köşe tahtası; yanlara taşmaz."""
    F = {'o': ((x0, y0), (x1, y0), on), 'g': ((x1, y0), (x1, y1), sag), 'a': ((x1, y1), (x0, y1), arka), 's': ((x0, y1), (x0, y0), sol)}
    if m.lod == 2 and z1 <= .62: return
    if (Y := (getattr(m, 'v12', None) or {}).get('yanla')) and x0 < 0 < x1: Y(m, F, x0, y0, x1, y1, z0, z1, yok)      # _kit_ev12: açıklığı olmayan yan duvara pencere
    for k, (p, q, o) in F.items():
        if k not in yok: duvar7(m, p, q, z0, z1, mat if k == 'o' or not yan else yan, () if m.lod == 2 and k == 'a' else o, taban=-.3 if m.lod == 2 and 0 < z0 <= .62 else None)
    if kose and m.lod == 0:
        for x, s in ((x0, 1), (x1, -1)):
            a, b = min(x, x + s * kose_en), max(x, x + s * kose_en); y = y0 - .024; _td(m, a, z0, b, z1, y, kose, True); X = b if s > 0 else a; q = [(X, y, z0), (X, y0, z0), (X, y0, z1), (X, y, z1)]; m.poly(q if s > 0 else q[::-1], kose); X = a if s > 0 else b; m.poly(([(X, y, z0), (X, y0, z0), (X, y0, z1), (X, y, z1)])[::s and (-1 if s > 0 else 1)], kose)
def yanduvar10(m, x, y0, y1, z0, kat, zs, tohum=1, mat='tugla', g=.065, s=1, eski=(3.0, 4.9)):
    """Komşu/yangın duvarı (penceresiz yan yüz): köşe ve orta payandalar, kat kuşakları, aralarında g kadar içeri çekilmiş tuğla pano. Panoda yıkılan komşu evin çatı izi ve kalan
    sıvası (alfalı `yan-iz` karosu, pano yüzünün 14 mm önünde), ocak isi, kiriş yuvaları, örülmüş onarım yamaları. Hiçbir parça |x|'i aşmaz. s: +1 sağ (x), -1 sol yüz. eski: komşu çatısının (saçak, mahya) kotu."""
    r = random.Random(tohum); L = y1 - y0
    with m.at(s * x, y0 if s > 0 else y1, 0, 90 * s):
        if m.lod == 2: m.poly([(0, 0, z0), (L, 0, z0), (L, 0, zs), (0, 0, zs)], mat); return
        from _kit_yan10 import iz_hat, iz_is, IZ_U, IZ_Z
        es, mh = eski; cz, _, us = iz_hat(L, s, eski); u0, u1 = L * .06, L * .84; py = [(0, .52), (L / 2 - .24, L / 2 + .24), (L - .52, L)]; ust_ = float(cz(us)) + 2.9
        def is_(u, z): k = float(iz_is(u, z, us, ust_)); return (1 - k, 1 - k * 1.03, 1 - k * 1.06)
        if m.lod: m.poly([(0, g, z0), (L, g, z0), (L, g, zs), (0, g, zs)], mat)
        else:                                                                                      # pano: is şeridinde ızgara, iki yanda aynı kenar köşelerini kullanan yelpaze
            G = [us + k for k in (-.85, 0., .85)]; Z_ = [z0, .5, 1.4, ust_ - 2.4, ust_, zs]
            m.fill([(0, g, z0)] + [(G[0], g, z) for z in Z_] + [(0, g, zs)], mat); m.fill([(L, g, z0), (L, g, zs)] + [(G[-1], g, z) for z in Z_[::-1]], mat)
            for a, b in zip(G, G[1:]):
                for c, e in zip(Z_, Z_[1:]): q = [(a, g, c), (b, g, c), (b, g, e), (a, g, e)]; m.kart(q, mat, m._boxuv([Vector(p) for p in q]), None, [is_(u, z) for u, _, z in q])
        Y = lambda d: g - d
        if m.lod == 0: m.ao_ic = .14                                                             # köşe payandaya değiyor: pano bütün kararmasın
        def cik(a, b, c, e, yan=False, ust=True, alt=True):                                        # payanda ve kuşak: yalnız görünen yüzler (arka ve payandaya değen uçlar yok)
            m.poly([(a, 0, c), (b, 0, c), (b, 0, e), (a, 0, e)], mat)
            if yan: m.poly([(a, g, c), (a, 0, c), (a, 0, e), (a, g, e)], mat); m.poly([(b, 0, c), (b, g, c), (b, g, e), (b, 0, e)], mat)
            if ust: m.poly([(a, 0, e), (b, 0, e), (b, g, e), (a, g, e)], mat)
            if alt: m.poly([(a, g, c), (b, g, c), (b, 0, c), (a, 0, c)], mat)
        if m.lod == 0:
            for a, b in py: cik(a, b, z0, zs, yan=True, ust=False, alt=False)
            for (_, a), (b, _) in zip(py, py[1:]):
                for z in kat: cik(a, b, z - .20, z + .06)
                cik(a, b, zs - .34, zs, ust=False)
        d = .014; r = random.Random(tohum * 31 + 7); f = lambda u, z: ((u - IZ_U[0]) / (IZ_U[1] - IZ_U[0]), ((z - IZ_Z[0]) / (IZ_Z[1] - IZ_Z[0]) + (s > 0)) / 2); e = .02
        for (_, a), (b, _) in (zip(py, py[1:]) if m.lod == 0 else [((0, IZ_U[0]), (IZ_U[1], 0))]):      # iz karosu: panoda tek düzlem (yakında köşe kararması yayılmasın diye iki dilim)
            U = [a + e, (a + b) / 2, b - e] if m.lod == 0 else [a, b]; q0, q1 = IZ_Z[0] + e, IZ_Z[1] - e
            for u, v in zip(U, U[1:]): m.poly([(u, Y(d), q0), (v, Y(d), q0), (v, Y(d), q1), (u, Y(d), q1)], 'yan-iz', [f(u, q0), f(v, q0), f(v, q1), f(u, q1)])
        if m.lod == 0:
            u = u0 + .35; nk = 0
            while u < u1 - .3:                                                                       # döşeme kirişi yuvaları: aralığı düzensiz, kimi örülmüş, kiminde kesilmiş kiriş ucu
                if r.random() > .25 and any(x0 + .12 < u < x1 - .12 for (_, x0), (x1, _) in zip(py, py[1:])):
                    a, b, z = r.uniform(.055, .08), r.uniform(.07, .10), 2.68 + r.uniform(-.04, .04); m.poly([(u - a, Y(d * 1.9), z - b), (u + a, Y(d * 1.9), z - b), (u + a, Y(d * 1.9), z + b), (u - a, Y(d * 1.9), z + b)], 'karanlik')
                    if r.random() < .38 and nk < 2: nk += 1; m.box(u - a + .015, Y(.060), z - b + .01, u + a - .015, Y(d * 1.9), z + b - .035, 'kereste', alt=True)
                u += r.uniform(.50, .78)
        if m.lod == 0:
            for _ in range(2):                                                                     # örülmüş yama: dişli kenarlı, ayrı parti tuğla
                a = py[r.randrange(2)][1]; b = a + L / 2 - .80; w, h = r.uniform(.7, 1.3), r.uniform(.6, 1.2); u, v = r.uniform(a + .15, b - w), r.uniform(mh + .3, max(mh + .31, zs - 1.8)); t = r.choice([(.80, .75, .72), (1.04, 1.02, 1.), (.90, .84, .80)]); o = r.uniform(.3, 1.4); k = 2
                for i in range(k): e0, e1 = r.uniform(0, .13), r.uniform(0, .13); m.poly([(u + e0, Y(.007), v + h * i / k), (u + w - e1, Y(.007), v + h * i / k), (u + w - e1, Y(.007), v + h * (i + 1) / k), (u + e0, Y(.007), v + h * (i + 1) / k)], mat, [(o + e0, v + h * i / k), (o + w - e1, v + h * i / k), (o + w - e1, v + h * (i + 1) / k), (o + e0, v + h * (i + 1) / k)], ton=t)
def harpusta10(m, x, W, mat='kir', alt='sivad', en=.30, h=.13):
    """Beşik çatının yan ucunda yangın duvarı başlığı: çatı eğimini izleyen alçak parapet, üstü iki yana kiremit. Çatı ağından okur; |x| = W/2'yi aşmaz."""
    if m.lod: return
    s = 1 if x > 0 else -1; P = [p for F in m.parts.values() for (Q, mt, _, _) in F if mt == mat for p in Q if abs(p.x - x) < .06]
    if not P: return
    zt = max(P, key=lambda p: p.z); a = min(P, key=lambda p: p.y); b = max(P, key=lambda p: p.y); X0, X1 = sorted((x, x - s * en)); xm = (X0 + X1) / 2
    for p, q in ((a, zt), (zt, b)):
        A, B = (p.y, p.z - .03), (q.y, q.z - .03); L = hypot(B[0] - A[0], B[1] - A[1])
        for X, k in ((X0, -1), (X1, 1)): f = [(X, A[0], A[1] - .03), (X, B[0], B[1] - .03), (X, B[0], B[1] + h), (X, A[0], A[1] + h)]; m.poly(f if k > 0 else f[::-1], alt)
        for X, k in ((X0, -1), (X1, 1)): f = [(X, A[0], A[1] + h), (X, B[0], B[1] + h), (xm, B[0], B[1] + h + .07), (xm, A[0], A[1] + h + .07)]; u = [(0, 0), (L, 0), (L, .2), (0, .2)]; m.poly(f if k > 0 else f[::-1], mat, u if k > 0 else u[::-1])
    for p, k in ((a, 1), (b, -1)): f = [(X0, p.y, p.z - .06), (X1, p.y, p.z - .06), (X1, p.y, p.z - .03 + h), (xm, p.y, p.z + .04 + h), (X0, p.y, p.z - .03 + h)]; m.fill(f if k > 0 else f[::-1], alt)
def silme7(m, x0, x1, y, z, h=.16, c=.05, mat='perv', yan=0., kat=2):
    """Kat silmesi: iki kademeli tahta (yağmurluklu üst). yan>0: yan yüzlere o kadar döner (yalnız serbest köşede)."""
    if m.lod == 2: return
    s = c if yan else 0
    if m.lod: m.box(x0 - s, y - c, z, x1 + s, y + yan, z + h, mat, alt=True); return
    P = [(c * .55, 0), (c * .55, h * .55), (c, h * .68), (c, h * .86), (0, h)]
    if kat == 1: P = [(c, 0), (c, h * .82), (0, h)]
    XY = [(x0, y + yan), (x0, y), (x1, y), (x1, y + yan)] if yan else [(x0, y), (x1, y)]
    m.silme(XY, z, [(0, 0)] + P, mat, kapali=False)
def destek7(m, x, y, z, c, h, en=.11, mat='kereste', tip='duz', duv=.0):
    """Eli böğründe. duz: tek parça eğik dikme + üst kiriş ucu; egri: içbükey."""
    if m.lod == 2: return
    if tip == 'egri': return payanda(m, x, y, z, c, h, en, mat, n=3, kal=.13, tam=m.lod == 0)
    if m.lod: m.poly([(x - en / 2, y, z - h), (x + en / 2, y, z - h), (x + en / 2, y - c, z), (x - en / 2, y - c, z)], mat); m.poly([(x + en / 2, y, z - h + .12), (x - en / 2, y, z - h + .12), (x - en / 2, y - c + .1, z), (x + en / 2, y - c + .1, z)], mat); return
    V.kiris(m, (x, y + .03, z - h), (x, y - c + .08, z - .05), en, en * 1.15, mat, uc=False); V.kiris(m, (x, y - .004, z - h - .16), (x, y - .004, z - .02), en * .9, .07, mat, uc=False)
def tabla7(m, x0, x1, y, z, c, mat='sac', kir='kereste', n=0, h=.13, kenar='perv'):
    """Çıkma altı: tahta tavan ve (n) kiriş ucu."""
    if m.lod == 2: return
    alt_yuz(m, x0, y - c, x1, y, z, mat, .78)
    if m.lod == 0:
        for i in range(n): u = x0 + .14 + (x1 - x0 - .28) * i / max(1, n - 1); V.kiris(m, (u, y + .02, z - h / 2), (u, y - c + .03, z - h / 2), .10, h, kir)
def cumba7(m, cx, y, z0, z1, w=2.4, c=.85, on=None, yan=None, mat='kap2', perv='perv2', alt='duz', dh=1.0, ds=2, katlar=None, taban=.17, ust=True, kat=2):
    """Kapalı çıkma: ön ve yan pencereler, köşe dikmeleri, silmeli taban, üstte friz. on/yan: Op listesi (u 0…w / 0…c). alt: duz | egri | kiris | kavis. katlar: ara silme kotları."""
    X0, X1, Y = cx - w / 2, cx + w / 2, y - c; on = on or []; yan = yan or []
    ay = lambda L: [Op.__new__(Op) for _ in L]
    def kopya(o): k = Op.__new__(Op); k.__dict__.update(o.__dict__); return k
    duvar7(m, (X0, Y), (X1, Y), z0, z1, mat, on); duvar7(m, (X0, y), (X0, Y), z0, z1, mat, [kopya(o) for o in yan]); duvar7(m, (X1, Y), (X1, y), z0, z1, mat, [kopya(o) for o in yan])
    if m.lod == 2: return X0, X1, Y
    if alt == 'kavis': kavis(m, X0, X1, y, z0, c, dh, mat, yan=mat, n=4)
    else: alt_yuz(m, X0 - .035, Y - .035, X1 + .035, y, z0 - (.02 if m.lod == 0 else 0), 'sac', .72)
    if m.lod: m.box(X0 - .05, Y - .05, z0, X1 + .05, y, z0 + taban, perv, alt=True)
    else:
        t, e = .024, .11
        for x, s in ((X0, 1), (X1, -1)):                 # köşe dikmesi: iki yüzü döner
            a, b = (x - t, x + e) if s > 0 else (x - e, x + t); _td(m, a, z0, b, z1, Y - t, perv, True)
            q = [(x - s * t, Y - t, z0), (x - s * t, Y + e, z0), (x - s * t, Y + e, z1), (x - s * t, Y - t, z1)]; m.poly(q[::-1] if s > 0 else q, perv, [(p[2], p[1]) for p in (q[::-1] if s > 0 else q)]); q = [(x + s * e, Y - t, z0), (x + s * e, Y, z0), (x + s * e, Y, z1), (x + s * e, Y - t, z1)]; m.poly(q if s > 0 else q[::-1], perv)
            q = [(x - s * t, Y + e, z0), (x, Y + e, z0), (x, Y + e, z1), (x - s * t, Y + e, z1)]; m.poly(q[::-1] if s > 0 else q, perv)
        silme7(m, X0, X1, Y, z0 - .02, taban + .02, .06, perv, yan=c, kat=kat)
        for z in katlar or (): silme7(m, X0, X1, Y, z, .14, .045, perv, yan=c)
        if ust: silme7(m, X0, X1, Y, z1 - .13, .13, .04, perv, yan=c, kat=1)
    if alt in ('duz', 'egri'):
        for i in range(ds): destek7(m, X0 + .13 + (w - .26) * i / max(1, ds - 1), y, z0, c * .96, dh, mat='kereste', tip=alt)
    elif alt == 'kiris' and m.lod == 0:
        for i in range(ds): u = X0 + .12 + (w - .24) * i / max(1, ds - 1); V.kiris(m, (u, y + .02, z0 - .07), (u, Y - .10, z0 - .07), .11, .14, 'kereste')
    return X0, X1, Y

# ---------------------------------------------------------------- çatı
def uc7(m, x0, x1, y, z, egim, mat='kir', adim=.21, atla=(), pay=.03):
    """Saçak kenarında kapak kiremidi uçları; boyları ve kotları eşit değil."""
    if m.lod: return
    n = int((x1 - x0 - 2 * pay) / adim); s0 = x0 + (x1 - x0 - n * adim) / 2; r = m.rng
    for i in range(n):
        x = s0 + (i + .5) * adim + r.uniform(-.012, .012)
        if any(a - .02 < x < b + .02 for a, b in atla): continue
        a, h, t = .076, .058 + r.uniform(-.008, .008), .32; yo = y - r.uniform(.03, .085); zd = z - .014 - egim * (y - yo); A, B, C, E = (x - a, yo, zd), (x + a, yo, zd), (x + a * .48, yo, zd + h), (x - a * .48, yo, zd + h); F = (x, y + t, z + egim * t + .006); u = r.uniform(0, 4)
        m.poly([A, B, C, E], mat, [(u, 0), (u + .15, 0), (u + .12, .05), (u + .03, .05)], ton=.55); m.poly([E, C, F], mat, [(u + .03, 0), (u + .12, 0), (u + .08, .34)]); m.poly([B, F, C], mat, [(u + .15, 0), (u + .08, .34), (u + .12, 0)], ton=.86); m.poly([A, E, F], mat, [(u, 0), (u + .03, 0), (u + .08, .34)], ton=.86)
def _cati12(m, x0, y0, x1, y1, z, egim, on, arka, sag, sol, sacak, duv, n, alin, ara, mertek, mat, perv, arkamertek):
    """V12 beşik çatı: ist3d/ev12.py'nin kabartmalı kiremidi; kalkan yüzü duvarda kalır, saçak yanlara sag/sol kadar taşar."""
    L = m.lod; X0, X1, Y0, Y1 = x0 - (sol if L < 2 else 0), x1 + (sag if L < 2 else 0), y0 - on, y1 + arka; ym = (Y0 + Y1) / 2; kal = .07; tip = m.v12['tip']; dil = [(x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n) for i in range(n)] if L == 0 else [(x0, x1)]
    if sacak == 'acik':
        zy = lambda y: z + .11 + kal + egim * (y - y0) if y <= ym else z + .11 + kal + egim * (2 * ym - y - y0); zt, zo, za = zy(ym), zy(Y0), zy(Y1); k = dict(tahta='sac', ahsap=perv, kal=kal, yan=(sol > 0, sag > 0), ust=m.v12.get('ust'))
    else:
        ze = z + (alin if L < 2 else 0); zy = lambda y: ze + egim * (min(y - Y0, Y1 - y)); zt, zo, za = zy(ym), ze, ze; k = dict(tahta='sac', ahsap=perv, kal=.05, yan=(sol > 0, sag > 0), ust=m.v12.get('ust'))
    E12.dam(m, (X0, Y0, zo), (X1, Y0, zo), (X1, ym, zt), (X0, ym, zt), tip, mat, sark=0, mertek=ara if mertek and sacak == 'acik' else 0, ic=on + .02, mw=.08, mh=.10, sik=m.v12.get('onsik', 1), **k)
    E12.dam(m, (X1, Y1, za), (X0, Y1, za), (X0, ym, zt), (X1, ym, zt), tip, mat, sark=0, mertek=ara * 1.3 if arkamertek and sacak == 'acik' else 0, ic=arka, sik=m.v12.get('arka', 3), **{**k, 'yan': k['yan'][::-1], 'ust': None}, agiz='az' if 'ust' in m.v12 else True)
    if L == 0: E12.mahya(m, (X0 - .01, ym, zt), (X1 + .01, ym, zt), mat)
    ka = kal if sacak == 'acik' else .05; u = lambda y: zy(y) - ka
    for a, b in dil:                                      # duvar üstü kuşak: bel verince gövdeyle arası açılmasın diye 9 cm bindirir
        if L < 2: m.poly([(a, y0 - .005, z - .09), (b, y0 - .005, z - .09), (b, y0 - .005, u(y0)), (a, y0 - .005, u(y0))], duv); m.poly([(b, y1 + .005, z - .09), (a, y1 + .005, z - .09), (a, y1 + .005, u(y1)), (b, y1 + .005, u(y1))], duv)
    for x, s in ((x1, 1), (x0, -1)): P = [(x, y0, z), (x, y1, z), (x, y1, u(y1)), (x, ym, zt - ka), (x, y0, u(y0))]; m.fill(P if s > 0 else P[::-1], duv)
    if sacak != 'acik' and L < 2:                         # kutu saçak: düz tahta alt, silmeli alın, yan uçları kapalı
        D_ = [(X0 + (X1 - X0) * i / len(dil), X0 + (X1 - X0) * (i + 1) / len(dil)) for i in range(len(dil))]
        for a, b in D_:
            m.poly([(a, Y0, z), (b, Y0, z), (b, Y0, ze - .01), (a, Y0, ze - .01)], perv); m.poly([(b, Y1, z), (a, Y1, z), (a, Y1, ze - .01), (b, Y1, ze - .01)], perv); alt_yuz(m, a, Y0, b, y0, z, 'sac', .74); alt_yuz(m, a, y1, b, Y1, z, 'sac', .74)
            if L == 0: m.poly([(a, Y0 - .025, z - .03), (b, Y0 - .025, z - .03), (b, Y0 - .025, z + .035), (a, Y0 - .025, z + .035)], perv); m.poly([(a, Y0 - .025, z + .035), (b, Y0 - .025, z + .035), (b, Y0, z + .06), (a, Y0, z + .06)], perv); m.poly([(a, Y0 + .03, z - .03), (b, Y0 + .03, z - .03), (b, Y0 - .025, z - .03), (a, Y0 - .025, z - .03)], perv, ton=.8)
        for x, s in ((X1, 1), (X0, -1)):
            for P in ([(x, Y0, z), (x, y0, z), (x, y0, zy(y0) - .03), (x, Y0, ze)], [(x, y1, z), (x, Y1, z), (x, Y1, ze), (x, y1, zy(y1) - .03)]): m.poly(P if s > 0 else P[::-1], perv)
            xi = x1 if s > 0 else x0                      # kalkan taşmasının altından kutunun içine bakılmasın: duvar hizasında kapak
            if abs(x - xi) > .02:
                for y, k_ in ((y0, 1), (y1, -1)): a, b = min(x, xi), max(x, xi); P = [(b, y, z), (a, y, z), (a, y, zy(y) - .04), (b, y, zy(y) - .04)]; m.poly(P if k_ > 0 else P[::-1], perv, ton=.8)
    if L == 0:                                            # kiremit ağızlarının arkası dolu: aşağıdan bakınca gök görünmez
        for y, k_, z_ in ((Y0 + .03, 1, zo), (Y1 - .03, -1, za)):
            for a, b in dil:
                a = X0 if a <= x0 else a; b = X1 if b >= x1 else b; P = [(a, y, z_ - .05), (b, y, z_ - .05), (b, y, z_ + .055), (a, y, z_ + .055)]; m.poly(P if k_ > 0 else P[::-1], 'sac', ton=.4)
    return zt
def _burun(m, cikma, Y0, z, ze, egim, yuz, mat, perv):
    """Cumba üstündeki kırma burunlar."""
    L = m.lod
    for cx, w, yf in cikma:
        h = w / 2; zr = ze + egim * h
        if L < 2: alt_yuz(m, cx - h, yf, cx + h, Y0, z, 'sac', .74)
        yuz([(cx - h, yf, ze), (cx + h, yf, ze), (cx, yf + h, zr)], (0, -1)); yuz([(cx + h, yf, ze), (cx + h, Y0, ze), (cx, Y0 + h, zr), (cx, yf + h, zr)], (1, 0)); yuz([(cx - h, Y0, ze), (cx - h, yf, ze), (cx, yf + h, zr), (cx, Y0 + h, zr)], (-1, 0))
        if L < 2:
            for p, q in (((cx - h, yf), (cx + h, yf)), ((cx + h, yf), (cx + h, Y0)), ((cx - h, Y0), (cx - h, yf))): m.poly([(*p, z), (*q, z), (*q, ze), (*p, ze)], perv)
        if L == 0:
            m.silme([(cx - h, Y0), (cx - h, yf), (cx + h, yf), (cx + h, Y0)], z - .03, [(-.03, 0), (.025, 0), (.025, .065), (0, .09)], perv, kapali=False); getattr(m, 'v12', None) or uc7(m, cx - h + .12, cx + h - .12, yf, ze, egim, mat); sirt(m, (cx - h, yf, ze), (cx, yf + h, zr), mat); sirt(m, (cx + h, yf, ze), (cx, yf + h, zr), mat); sirt(m, (cx, yf + h, zr), (cx, Y0 + h - .1, zr), mat)
def cati7(m, x0, y0, x1, y1, z, egim=.30, on=.7, arka=.45, sag=0., sol=0., tip='besik', sacak='acik', duv='kap', cikma=(), n=5, alin=.15, ara=.55, uclar=True, mertek=True, mat='kir', perv='perv', arkamertek=False):
    """Kiremit çatı. besik: mahya sokağa koşut, x boyunca n dilim (bitir7 bel verir). sacak 'acik': mertek uçları görünür, tahta kaplama altta; 'kutu': düz tahta saçak altı ve silmeli alın.
    cikma: [(cx, w, y_uç)] cumba üstü kırma burun (yalnız 'kutu'). Kot z: duvar üstü. Mahya kotunu verir."""
    v12 = getattr(m, 'v12', None) if mat == 'kir' else None
    X0, X1, Y0, Y1 = x0 - sol, x1 + sag, y0 - on, y1 + arka; e = sqrt(1 + egim * egim); L = m.lod; n = n if L == 0 else 1; kal = .055
    if v12 and L == 0: n = 1; uclar = False
    def yuz(P, d, ton=1.):
        if v12 and L == 0 and not (d != (0, -1) and v12.get('buyuk')): E12.kiremit(m, P[0], P[1], P[2], P[-1], v12['tip'], mat, sik=v12.get('onsik', 1) if d == (0, -1) else v12.get('yansik', 2) if d[0] else v12.get('arka', 2), agiz='az' if (d != (0, -1) or v12.get('az')) and 'ust' in v12 else True, ust=None if d == (0, 1) or 'ust' not in v12 else v12['ust'] if d[1] else v12.get('buyuk') or (4, .5)); return
        T = (-d[1], d[0]); m.poly(P, mat, [(p[0] * T[0] + p[1] * T[1], -(p[0] * d[0] + p[1] * d[1]) * e) for p in P], ton=ton)
    dil = [(X0 + (X1 - X0) * i / n, X0 + (X1 - X0) * (i + 1) / n) for i in range(n)]
    if v12 and tip == 'besik':
        zt = _cati12(m, x0, y0, x1, y1, z, egim, on, arka, sag, sol, sacak, duv, max(n, 2), alin, ara, mertek, mat, perv, arkamertek)
        if cikma: _burun(m, cikma, Y0, z, z + (alin if L < 2 else 0), egim, yuz, mat, perv)
        return zt
    if tip == 'kirma':
        ze = z + alin if L < 2 else z; w, d = X1 - X0, Y1 - Y0; r = min(w, d) / 2; zt = ze + egim * r; A, B, C, E = (X0 + r, Y0 + r, zt), (X1 - r, Y0 + r, zt), (X1 - r, Y1 - r, zt), (X0 + r, Y1 - r, zt); a, b, c, f = (X0, Y0, ze), (X1, Y0, ze), (X1, Y1, ze), (X0, Y1, ze)
        u = lambda *P: [p for i, p in enumerate(P) if i == 0 or (Vector(p) - Vector(P[i - 1])).length > 1e-4]
        yuz(u(a, b, B, A), (0, -1)); yuz(u(b, c, C, B), (1, 0)); yuz(u(c, f, E, C), (0, 1)); yuz(u(f, a, A, E), (-1, 0))
        if L < 2: alt_yuz(m, X0, Y0, X1, Y1, z, 'sac', .74)
        for p, q in ((a, b), (b, c), (c, f), (f, a)):
            if L < 2: m.poly([(p[0], p[1], z), (q[0], q[1], z), (q[0], q[1], ze), (p[0], p[1], ze)], perv)
        if L == 0:
            silme_y = [(X0, Y0), (X1, Y0), (X1, Y1), (X0, Y1)]; m.silme(silme_y, z - .03, [(-.03, 0), (.025, .0), (.025, .05), (0, .08)], perv)
            for p, q in ((a, A), (b, B), (c, C), (f, E)): sirt(m, p, q, mat)
            if v12:                                       # saçakta kiremit ağızlarının arkası dolu
                k_ = .03; K_ = [(X0 + k_, Y0 + k_), (X1 - k_, Y0 + k_), (X1 - k_, Y1 - k_), (X0 + k_, Y1 - k_)]
                for i in range(4): p, q = K_[i], K_[(i + 1) % 4]; m.poly([(*p, ze - .03), (*q, ze - .03), (*q, ze + .055), (*p, ze + .055)], 'sac', ton=.4)
            if (Vector(A) - Vector(C)).length > .3: sirt(m, A, C if d > w else B, mat)
            if uclar:
                uc7(m, X0 + .2, X1 - .2, Y0, ze, egim, mat)
                if uclar != 'on':
                    with m.at(X1, (Y0 + Y1) / 2, 0, 90): uc7(m, -d / 2 + .2, d / 2 - .2, 0, ze, egim, mat)
        return zt
    ym = (Y0 + Y1) / 2
    if sacak == 'acik' and L < 2:
        zy = lambda y: z + .11 + kal + egim * (y - y0) if y <= ym else z + .11 + kal + egim * (2 * ym - y - y0)
        zt = zy(ym); zo, za = zy(Y0), zy(Y1)
        for a, b in dil:
            yuz([(a, Y0, zo), (b, Y0, zo), (b, ym, zt), (a, ym, zt)], (0, -1)); yuz([(b, Y1, za), (a, Y1, za), (a, ym, zt), (b, ym, zt)], (0, 1))
            m.poly([(a, Y0, zo - kal), (b, Y0, zo - kal), (b, Y0, zo), (a, Y0, zo)], perv); m.poly([(b, Y1, za - kal), (a, Y1, za - kal), (a, Y1, za), (b, Y1, za)], perv)
            m.poly([(a, y0, zy(y0) - kal), (b, y0, zy(y0) - kal), (b, Y0, zo - kal), (a, Y0, zo - kal)], 'sac', ton=.72); m.poly([(b, y1, zy(y1) - kal), (a, y1, zy(y1) - kal), (a, Y1, za - kal), (b, Y1, za - kal)], 'sac', ton=.72)
        zb = max(z, zy(y1) - kal)
        for a, b in dil:                                  # duvar üstü kuşak: bel verince gövdeyle arası açılmasın diye 9 cm bindirir
            a, b = max(a, x0), min(b, x1); m.poly([(a, y0 - .005, z - .09), (b, y0 - .005, z - .09), (b, y0 - .005, zy(y0) - kal), (a, y0 - .005, zy(y0) - kal)], duv)
            if zb > z + .01: m.poly([(b, y1 + .005, z - .09), (a, y1 + .005, z - .09), (a, y1 + .005, zb), (b, y1 + .005, zb)], duv)
        for x, s in ((X1, 1), (X0, -1)):
            P = [(x, y0, z), (x, y1, z), (x, y1, zy(y1) - kal), (x, Y1, za - kal), (x, Y1, za), (x, ym, zt), (x, Y0, zo), (x, Y0, zo - kal), (x, y0, zy(y0) - kal)]; m.fill(P if s > 0 else P[::-1], duv)
        if L == 0:
            if mertek: V.mertekler(m, x0 + .06, x1 - .06, y0, zy(y0) - kal - .052, on - .06, egim, ara, .08, .10, 'kereste', ic=.0)
            if arkamertek: 
                with m.at(0, 0, 0, 180): V.mertekler(m, -x1 + .06, -x0 - .06, -y1, zy(y1) - kal - .052, arka - .05, egim, ara * 1.3, .08, .10, 'kereste', ic=.0)
    else:
        a_ = alin if L < 2 else 0; ze = z + a_; zt = ze + egim * (ym - Y0); zo = ze
        for a, b in dil:
            yuz([(a, Y0, ze), (b, Y0, ze), (b, ym, zt), (a, ym, zt)], (0, -1)); yuz([(b, Y1, ze), (a, Y1, ze), (a, ym, zt), (b, ym, zt)], (0, 1))
            if L < 2: m.poly([(a, Y0, z), (b, Y0, z), (b, Y0, ze), (a, Y0, ze)], perv); m.poly([(b, Y1, z), (a, Y1, z), (a, Y1, ze), (b, Y1, ze)], perv); alt_yuz(m, a, Y0, b, y0, z, 'sac', .74); alt_yuz(m, a, y1, b, Y1, z, 'sac', .74)
            if L == 0: m.poly([(a, Y0 - .025, z - .03), (b, Y0 - .025, z - .03), (b, Y0 - .025, z + .035), (a, Y0 - .025, z + .035)], perv); m.poly([(a, Y0 - .025, z + .035), (b, Y0 - .025, z + .035), (b, Y0, z + .06), (a, Y0, z + .06)], perv); m.poly([(a, Y0 + .03, z - .03), (b, Y0 + .03, z - .03), (b, Y0 - .025, z - .03), (a, Y0 - .025, z - .03)], perv, ton=.8)
        for x, s in ((X1, 1), (X0, -1)): P = [(x, Y0, z), (x, Y1, z), (x, Y1, ze), (x, ym, zt), (x, Y0, ze)] if L < 2 else [(x, Y0, z), (x, Y1, z), (x, ym, zt)]; m.fill(P if s > 0 else P[::-1], duv)
        _burun(m, cikma, Y0, z, ze, egim, yuz, mat, perv)
    if L == 0:
        if uclar: uc7(m, X0, X1, Y0, zo, egim, mat, atla=[(cx - w / 2, cx + w / 2) for cx, w, _ in cikma])
        for a, b in dil: sirt(m, (a, ym, zt), (b, ym, zt), mat)
    return zt
def baca7(m, x, y, z0, h=1.2, w=.5, d=None, mat='baca', sivali=False):
    """Tuğla baca: sıvası dökük gövde, taşkın iki sıra başlık, kiremit kapak."""
    if m.lod == 2: return
    d = d or w; g = 'sivad' if sivali else mat; m.kutu(x, y, z0, w, d, h, g, ust=m.lod == 1)
    if m.lod: return
    m.kutu(x, y, z0 + h, w + .10, d + .10, .09, mat, alt=True); m.kutu(x, y, z0 + h + .09, w * .8, d * .8, .13, 'karanlik', ust=False); z = z0 + h + .22; a, b = w / 2 + .03, d / 2 + .03
    P = [(x - a, y - b, z), (x + a, y - b, z), (x + a, y + b, z), (x - a, y + b, z)]; t = (x, y, z + .17)
    for i in range(4): m.poly([P[i], P[(i + 1) % 4], t], 'kir')
    m.poly(P[::-1], 'kir', ton=.5)
# ---------------------------------------------------------------- zemin ayrıntıları
def kaide7(m, x0, x1, y, z1, c=.05, mat='tas', yok=(), z0=-.3):
    """Ön yüzden c kadar taşan taş kaide, üstü eğik. yok: [(a, b)] kapı boşluğu."""
    if m.lod: return
    S = []; a = x0
    for p, q in sorted(yok): S.append((a, p)); a = q
    S.append((a, x1))
    for a, b in S:
        if b - a < .05: continue
        m.poly([(a, y - c, z0), (b, y - c, z0), (b, y - c, z1 - .04), (a, y - c, z1 - .04)], mat); m.poly([(a, y - c, z1 - .04), (b, y - c, z1 - .04), (b, y, z1 + .02), (a, y, z1 + .02)], mat)
        for x, s in ((a, 0), (b, 1)): q = [(x, y - c, z0), (x, y, z0), (x, y, z1 + .02), (x, y - c, z1 - .04)]; m.poly(q if s else q[::-1], mat)
def _bas(m, x0, y0, z0, x1, y1, z1, mat, ust=None, yanlar='sg'):
    m.poly([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], mat); m.poly([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], ust or mat)
    if 'g' in yanlar: m.poly([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], mat)
    if 's' in yanlar: m.poly([(x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1)], mat)
b7 = _bas
def dokuk7(m, p, q, z0, L, mat='moloz', tohum=1, tavan=None, cik=.012, kenar='sivad'):
    """Dipten (ya da tavan verilirse yukarıdan) tırmanan sıva döküğü. L: [(u0, u1, boy)]. V10: kenar kısa, köşeli kırıklarla yürür (sivri diş yok), sıva kesiti 6–22 mm arasında değişen ince kuşak. ~34 üçgen/dökük."""
    if m.lod: return
    r = random.Random(tohum); boy_ = hypot(q[0] - p[0], q[1] - p[1])
    with m.at(p[0], p[1], 0, math.degrees(atan2(q[1] - p[1], q[0] - p[0]))):
        for a, b, h in L:
            n = max(9, min(15, round((b - a) / .16))); T = []; s1, s2 = r.uniform(0, 9), r.uniform(.72, 1.)
            for i in range(n + 1):
                t = i / n; zarf = sin(pi * (.45 + .55 * t if a < .03 else .55 * t if b > boy_ - .03 else t)) ** .55; dal = .80 + .13 * sin(t * 5.1 + s1) + .10 * sin(t * 11.7 + s1 * 2.3) + r.uniform(-.07, .07); T.append((a + (b - a) * min(1, max(0, t + (r.uniform(-.32, .32) / n if 0 < i < n else 0))), h * max(.02, zarf * dal * (s2 if t > .5 else 1.))))
            K_ = [r.uniform(.006, .022) for _ in T]
            for k, (g, mt) in enumerate(((cik * .5, kenar), (cik, mat))):
                if not mt: continue
                U = [(u + (K_[i] if i == n and b < boy_ - .03 else -K_[i] if i == 0 and a > .03 else 0), v + K_[i]) if k == 0 else (u, v) for i, (u, v) in enumerate(T)]; P = [(U[0][0], 0), (U[-1][0], 0)] + U[::-1]
                m.fill([(u, -g, z0 + v) for u, v in P] if tavan is None else [(u, -g, tavan - v) for u, v in P[::-1]], mt)
def basamak7(m, cx, y, w, h, n=2, g=.30, mat='esik'):
    """Aşınmış, eşit olmayan taş basamaklar (z = 0'dan h'ye)."""
    if m.lod == 2: return
    n = n if m.lod == 0 else 1; r = m.rng
    for i in range(n): d = w / 2 + (0 if m.lod else r.uniform(-.03, .05)); _bas(m, cx - d, y - g * (n - i) - (0 if m.lod else r.uniform(0, .03)), h * i / n if i else -.1, cx + d, y, h * (i + 1) / n, mat)
def oluk7(m, x, y, z, z0=.12, mat='cinko', r=.05, dirsek=.35):
    """Çinko yağmur borusu: saçaktan duvara dirsekli."""
    if m.lod: return
    m.boru([(x, y - dirsek, z + dirsek * .7), (x, y - .075, z), (x, y - .075, z0), (x, y - .20, z0 - .08)], r, mat, n=5)
    for q in (.3, .68): m.kutu(x, y - .05, z0 + (z - z0) * q, r * 2.7, .11, .035, 'demir')
def sundurma7(m, cx, y, z, w=1.8, c=.65, mat='kir', perv='perv'):
    """Kapı üstü sundurma: iki eli böğründe, kiremitli."""
    if m.lod == 2: return
    e = .34; a, b = cx - w / 2, cx + w / 2; q = sqrt(1 + e * e); m.poly([(a, y - c, z), (b, y - c, z), (b, y, z + e * c), (a, y, z + e * c)], mat, [(a, 0), (b, 0), (b, c * q), (a, c * q)])
    t = .05
    if m.lod: return
    m.poly([(a, y - c, z - t), (b, y - c, z - t), (b, y - c, z), (a, y - c, z)], perv); m.poly([(a, y, z - t + e * c), (b, y, z - t + e * c), (b, y - c, z - t), (a, y - c, z - t)], 'sac', ton=.75)
    for x, s in ((b, 1), (a, -1)): P = [(x, y - c, z - t), (x, y, z - t + e * c), (x, y, z + e * c), (x, y - c, z)]; m.poly(P if s > 0 else P[::-1], perv)
    uc7(m, a, b, y - c, z, e, mat)
    for x in (a + .1, b - .1): V.kiris(m, (x, y, z - t - .38 + e * c), (x, y - c * .88, z - t + e * c * .12 - .02), .06, .07, 'kereste', uc=False)
def sarmasik7(m, x0, x1, z0, z1, y, n=40, prof=None, kart=.5, renk='#5E6D41', dal=2, uzak=True, derin=.10):
    """Duvarı saran sarmaşık: kart kümesi (2 üçgen/kart) ve odunsu dal. prof(t) 0–1 yükseklik payı."""
    if m.lod == 2: return
    y_ = str(Path(__file__).resolve().parents[1] / 'ortak-varliklar'); y_ in sys.path or sys.path.append(y_)
    import _kit_doga as KD
    m.over['yaprak'] = ('y-sarmasik-obek', dict(carpan=renk, iki_yuz=True)); r = np.random.default_rng(int(abs(x0) * 91 + z1 * 7)); prof = prof or (lambda t: 1.); W = x1 - x0
    if m.lod: n = max(3, n // 7); kart *= 2.1
    for i in range(n):
        for _ in range(30):
            t, q = r.random(), r.random() ** .85
            if q <= prof(t): break
        s = kart * r.uniform(.75, 1.2); a = r.normal(0, .5); no = KD.birim(KD.V3(r.normal(0, .35), -1, r.normal(.15, .3))); KD.kart_koy(m, KD.V3(x0 + W * t, y - derin * r.uniform(.4, 1.6), z0 + (z1 - z0) * q), no, KD.V3(math.sin(a), 0, math.cos(a)), s * 1.15, s * 1.1, nor=KD.birim(KD.V3((t - .5) * .6, -1, .45)), ton=r.uniform(.62, 1.05), ayna=r.random() < .5, dip=.8, kiv=.08)
    if m.lod == 0:
        for i in range(dal): u = x0 + W * (i + .6) / dal; m.boru([(u, y - .03, 0), (u + r.normal(0, .08), y - .04, z0 + (z1 - z0) * .25), (u + r.normal(0, .15), y - .04, z0 + (z1 - z0) * .6)], .025, 'kereste', n=3)
def ot7(m, x0, x1, y, n=5, tohum=3, boy=.28):
    """Duvar dibinde ot öbekleri."""
    if m.lod: return
    y_ = str(Path(__file__).resolve().parents[1] / 'ortak-varliklar'); y_ in sys.path or sys.path.append(y_)
    import _kit_doga as KD
    m.over['ot'] = ('y-ot', dict(carpan='#8A8A55', iki_yuz=True)); r = np.random.default_rng(tohum)
    for i in range(n): s = boy * r.uniform(.6, 1.2); u = r.uniform(x0 + s * .5, x1 - s * .5); a = r.uniform(-.5, .5); KD.kart_koy(m, KD.V3(u, y - .04 - r.uniform(0, .06), s * .46), KD.V3(a, -1, .1), KD.V3(0, 0, 1), s * 1.1, s, mat='ot', nor=KD.V3(0, -.5, .8), ton=r.uniform(.7, 1.), ayna=r.random() < .5, dip=.6, kiv=.1)
def saksi7(m, x, y, z, s=.11, renk='yaprak', tohum=1):
    if m.lod: return
    V._halka(m, x, y, z, [(s * .7, 0), (s, s * 1.5), (s * 1.12, s * 1.55), (s * 1.12, s * 1.8)], 7, 'comlek', ez=.02); sarmasik7(m, x - s * .7, x + s * .7, z + s * 1.7, z + s * 3.4, y + s * .6, 4, kart=s * 2.6, dal=0)
def bitir7(m, W, zs, bel=.07, gen=.022, tohum=0., serbest=False):
    """En sonda: mahya ve saçak ortada bel verir (duvar üstünde azalır), sonra hafif çarpıklık. Yan sınırlar oynamaz."""
    Y10.yuksek(m)
    if m.lod == 2: return
    (m.v12['kaydir'] if getattr(m, 'v12', None) and 'kaydir' in m.v12 else Y10.kaydir)(m, tohum + W * 3.7)
    if bel:
        for F in m.parts.values():
            for q, (Q, mat, uv, ton) in enumerate(F):
                F[q] = ([Vector((p.x, p.y, p.z - bel * max(0., cos(pi * p.x / W)) * min(1., max(0., (p.z - zs + .7) / 1.4)) if abs(p.x) < W / 2 else p.z)) for p in Q], mat, uv, ton)
    if m.lod == 0: V.yamult(m, gen=gen, on=.4, yan=None if serbest else W / 2, tohum=tohum)
    if serbest:                                           # köşe parseli: yalnız sol sınır (x = -W/2) korunur
        for F in m.parts.values():
            for q, (Q, mat, uv, ton) in enumerate(F):
                h = W / 2 + (.30 if getattr(m, 'v12', None) and min(p.z for p in Q) > zs - .45 and mat in ('kir', 'perv', 'sac', 'kereste') else .04 if getattr(m, 'v12', None) else 0)
                if any(p.x < -h for p in Q): F[q] = ([Vector((max(-h, p.x), p.y, p.z)) for p in Q], mat, uv, ton)
    if not serbest:                                       # bitişik nizam: hiçbir köşe parsel sınırını aşmaz
        t12 = .30 if getattr(m, 'v12', None) else 0.      # V12: saçak üstündeki dam örtüsü komşunun damına en çok bu kadar biner
        for ad_, F in m.parts.items():
            for q, (Q, mat, uv, ton) in enumerate(F):
                h = W / 2 + (.20 if t12 and ad_.startswith('yan') else t12 if t12 and min(p.z for p in Q) > zs - .45 and mat in ('kir', 'perv', 'sac', 'kereste') else .04 if t12 else 0)      # duvarda pervaz ve bindirme payı 4 cm
                if any(abs(p.x) > h for p in Q): F[q] = ([Vector((max(-h, min(h, p.x)), p.y, p.z)) for p in Q], mat, uv, ton)

# ================================================================ V7: dükkân içi ve mallar
MAL7 = {'nar': 0, 'portakal': 1, 'limon': 2, 'biber': 3, 'patlican': 4, 'sogan': 5, 'sarimsak': 6, 'patates': 7, 'ekmek': 8, 'kahve': 9, 'mercimek': 10, 'pirinc': 11, 'marul': 12, 'havuc': 13, 'acibiber': 14, 'elma': 15}
def d_mal7(sur=3, **k):
    """4 × 4 mal atlası: her göz 0,5 m'lik yığın (iri ya da ince taneli), tane tane gölgeli. Tek malzeme bütün sergiyi taşır."""
    R = ['#6E3230', '#A56E3C', '#A6924E', '#4C5C38', '#3A2E37', '#9A7850', '#CFC6B2', '#87704F', '#9C7143', '#4A3829', '#97613F', '#CDC3AA', '#68774A', '#9E6238', '#6E3127', '#84453A']; T = [15, 12, 14, 16, 8, 13, 14, 12, 5, 40, 46, 50, 11, 14, 16, 12]; C = np.zeros((PX, PX, 3)); H = np.zeros((PX, PX)); q = PX // 4; r = np.random.default_rng(5)
    for i in range(16):
        n = T[i]; yy, xx = np.indices((q, q)) / q; best = np.full((q, q), 9.); val = np.ones((q, q)); hx = np.zeros((q, q)); hy = np.zeros((q, q))
        g = np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1).reshape(-1, 2)
        P = (g + .5 + r.uniform(-.33, .33, g.shape) + np.c_[(g[:, 1] % 2) * .5, np.zeros(len(g))]) / n % 1; V_ = r.uniform(.72, 1.2, len(P)); Z = r.uniform(0, .25, len(P)); uz = 1.9 if i in (3, 13, 14, 8, 4) else 1.
        for (px, py), v, z in zip(P, V_, Z):
            dx = (xx - px + .5) % 1 - .5; dy = (yy - py + .5) % 1 - .5; a = v * 9; X, Y = dx * cos(a) + dy * sin(a), (-dx * sin(a) + dy * cos(a)) * uz; d = np.hypot(X, Y) * n / (.86 if uz == 1 else 1.15) + z; u = d < best; best = np.where(u, d, best); val = np.where(u, v, val); hx = np.where(u, dx, hx); hy = np.where(u, dy, hy)
        k = np.sqrt(np.clip(1 - best ** 2 * .82, 0, 1)); isik = .10 + 1.02 * k ** 1.25 - .12 * hy * n; c = rgb(R[i]) * (val * isik)[..., None]
        if i in (0, 1, 2, 4, 15): c = c + (np.exp(-((hx * n + .22) ** 2 + (hy * n + .25) ** 2) / .02) * .14)[..., None]      # parlak kabuk
        e = q * 16 // 100; b_ = np.s_[q - e:, :e]; c[b_] = rgb(R[i]) * (1.02 + noise(40 + i, 1.8, 6, 200)[:e, :e] * .09 + (noise(60 + i, 2., 3, 40)[:e, :e] > 1.1) * -.10)[..., None]; k[b_] = .5      # alt sol köşe: tek tane kabuğu
        s = (slice(PX - q * (i // 4 + 1), PX - q * (i // 4)), slice(q * (i % 4), q * (i % 4 + 1))); C[s] = c; H[s] = k * .5 / n * .5
    return C, H
def d_raf10(tur='bakkal', n=4, renk='#5A4A3B', **k):
    """V10: gün ışığı alan dükkân içinin arka rafı: tahta raflar üstünde kavanoz, teneke, sepet, kitap, bakır, ekmek, şişe…"""
    r = np.random.default_rng(sum(map(ord, tur))); x, y = _xy(); g = _damar(3, True); c = rgb(renk) * .66 * (1 + g * .10 + noise(4, 2, 1, 12) * .08)[..., None]; H = np.zeros((PX, PX)); K = dict(bakkal=['#8A6A44', '#5E6B4E', '#A88B5A', '#7E3B30', '#B5A78A', '#4E5A60', '#6A4A34'], kitap=['#5A2E26', '#3E4A3C', '#6E5434', '#2F3A48', '#7A6240', '#4A3028', '#8A7A5C'], bakir=['#A5663F', '#B4774A', '#8A5434', '#6E6A60', '#9A6A44'], firin=['#A8753F', '#B58448', '#946030'], berber=['#6E7A78', '#A89A7C', '#8E5A44', '#C2B69C', '#4E5E58'], manav=['#94744A', '#7E6240', '#A5895C', '#6A5238'], kahve=['#A5663F', '#B5A78A', '#8A7A5C', '#5E4A38'])[tur]
    for j in range(n):
        y0, y1 = .06 + .92 * j / n, .06 + .92 * (j + 1) / n; X = .035
        while X < .955:
            w = r.uniform(*dict(kitap=(.012, .030), firin=(.07, .11), manav=(.10, .17), bakir=(.07, .13)).get(tur, (.045, .10))); h = (y1 - y0) * r.uniform(*dict(kitap=(.55, .84), firin=(.34, .5), manav=(.45, .7)).get(tur, (.38, .82))); q = rgb(K[r.integers(len(K))]) * r.uniform(.62, 1.0)
            if X + w > .965: break
            if r.random() < (.06 if tur == 'kitap' else .14): X += w * 1.1; continue
            u, v = (x - X) / w, (y - y0 - .016) / h; m_ = (u > .03) & (u < .97) & (v > 0) & (v < 1); sek = r.integers(4)
            if tur == 'bakir' or (tur == 'kahve' and sek < 2): m_ = np.hypot((u - .5) * 2, (v - .5) * 2) < .97; isik = .75 + .5 * np.exp(-((u - .32) ** 2 + (v - .68) ** 2) / .03) - .35 * (np.abs(np.hypot((u - .5) * 2, (v - .5) * 2) - .72) < .05)
            elif tur == 'firin': m_ = np.hypot((u - .5) * 2, (v - .35) * 1.55) < .97; isik = .62 + .55 * v - .2 * (np.abs(u - .5) < .05)
            elif tur == 'manav': m_ &= np.abs(u - .5) < .36 + .12 * v; isik = (.70 + .30 * np.sin(np.clip(u, 0, 1) * pi)) * (.72 + .28 * (np.sin(u * w * 420) * np.sin(v * h * 380) > 0)) * np.where(v > .9, 1.15, 1)
            elif tur == 'kitap': isik = .80 + .35 * np.sin(np.clip(u, 0, 1) * pi) - .3 * ((np.abs(v - .8) < .02) | (np.abs(v - .2) < .02)); q = q * 1.05
            else:
                bo = .30 + .70 * ss(np.where(sek == 1, .82, 1.2) - v, 0, .12); m_ &= np.abs(u - .5) < .48 * bo; isik = .50 + .62 * np.sin(np.clip(u, 0, 1) * pi) ** .8 + .22 * np.exp(-((u - .3) / .06) ** 2); isik = isik * np.where(v > .9, .7, 1)
                if sek == 2: q2 = rgb('#B5A78A') * .8; q = np.where(((v > .3) & (v < .6))[..., None], q2, q)
            c = np.where(m_[..., None], np.clip(q * 1.34 + .035, 0, .80) * (isik * (.84 + .16 * y))[..., None], c); H = np.where(m_, .012, H); X += w * r.uniform(1.0, 1.25)
        b = (y > y0 - .012) & (y < y0 + .014); c = np.where(b[..., None], rgb(renk) * (.95 + _damar(8, False) * .1)[..., None], c); H = np.where(b, .025, H); gl = np.exp(-(y1 - .012 - y).clip(0) / .045) * (y < y1 - .012) * (y > y0 + .014); c = c * (1 - .46 * gl)[..., None]
    for p in (0, .5, 1): b = np.abs(x - p) < .016; c = np.where(b[..., None], rgb(renk) * (.72 + g * .08)[..., None], c); H = np.where(b, .028, H)
    return np.clip(c * (.86 + .18 * ss(y, 0, .7))[..., None], 0, .9), H
tanim('ev7-mal', d_mal7, None, rough=.75, sur=3); tanim('ev7-raf', d_raf10, None, rough=.9)
def dukpalet7(m, raf='bakkal', **k): m.over.update({'mal': ('ev7-mal', dict(iki_yuz=True)), 'raf': ('ev7-raf', dict(tur=raf)), 'bakir': ('tunc', dict(renk='#8F5D42', leke='#5E4A38')), 'ip': agac7('#8C7A5C'), 'bez7': ('v7-tente', dict(renk='#C9BDA3', kaba=.12)), 'minder': ('v7-tente', dict(renk='#7A4A3E', kaba=.16)), 'havlu': ('v7-tente', dict(renk='#7A4A3E', kaba=.16)), 'ayna': ('demir-boyali', dict(renk='#7E8684', leke='#5E5A52', guc=.2)), 'sise': ('demir-boyali', dict(renk='#77756E', leke='#5E5A52', guc=.2)), 'kor': ('ahsap-duz', dict(renk='#B5562A')), 'kcam': ('ev7-pencere', dict(cerceve='#5F5244', nx=3, ny=3, kat=2)), 'kitap': agac7('#6E5440'), 'kitap0': agac7('#6B4236'), 'kitap1': agac7('#5D5A48'), 'kitap2': agac7('#7C6A4C'), 'kagit': agac7('#A89A7C'), **k})
def _mk(h):
    i = MAL7[h] if isinstance(h, str) else h; return (i % 4) / 4, (i // 4) / 4
from contextlib import contextmanager
@contextmanager
def yatir7(m, x, y, z, ax=0., rz=0.):
    """Yerel çerçeve: z çevresinde rz, sonra X ekseni çevresinde ax (öne eğik kasa: ax < 0 arkayı kaldırır… ön kenar aşağıda)."""
    from mathutils import Matrix
    o = m._mat; m._mat = o @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(radians(rz), 4, 'Z') @ Matrix.Rotation(radians(ax), 4, 'X')
    try: yield m
    finally: m._mat = o
def tane7(m, x, y, z, r, mal, n=5, uz=1., alt=False):
    """Tek meyve/yumru: küre normalli kapak (~13 üçgen; alt=True asılı tane, 23). z: yığın yüzeyi (tane yarı gömülü)."""
    if m.lod: return
    R = m.rng; u0, v0 = _mk(mal); a0 = R.random(); cu, cv = u0 + R.uniform(.015, .022), v0 + R.uniform(.015, .022); t = R.uniform(.80, 1.12); A = [(cos(TAU * (i + a0) / n), sin(TAU * (i + a0) / n)) for i in range(n)]
    H = [(k, h, [(x + r * k * a * uz, y + r * k * b, z + r * h) for a, b in A], [(a * k, b * k, h) for a, b in A], [(cu + .013 * k * a, cv + .013 * k * b) for a, b in A]) for k, h in (((.62, -.72),) if alt else ()) + ((1., -.05), (.64, .76))]
    k, h, P, N_, U = H[-1]; m.kart(P, 'mal', U, N_, t)
    if alt: k, h, P, N_, U = H[0]; m.kart(P[::-1], 'mal', U[::-1], N_[::-1], t * .7)
    for a, b in zip(H, H[1:]):
        for i in range(n): j = (i + 1) % n; m.kart([a[2][i], a[2][j], b[2][j], b[2][i]], 'mal', [a[4][i], a[4][j], b[4][j], b[4][i]], [a[3][i], a[3][j], b[3][j], b[3][i]], [t * (.55 if a[1] < -.1 else .80)] * 2 + [t] * 2)
def yigin7(m, x0, y0, x1, y1, z, mal, h=.07, r=.036, adet=10, uz=1.):
    """Kasadaki ya da tezgâhtaki yığın: engebeli kubbe (doku tane tane) + üstte gerçek taneler."""
    u0, v0 = _mk(mal); R = m.rng; nx, ny = (3, 2) if m.lod == 0 else (1, 1); w, d = x1 - x0, y1 - y0; k = min(.205, .36 * max(w, d)); hh = lambda i, j: z + h * (0 if i in (0, nx) or j in (0, ny) else 1) * R.uniform(.8, 1.2) + (h * .5 if m.lod else 0); G = [[(x0 + w * i / nx, y0 + d * j / ny, hh(i, j)) for i in range(nx + 1)] for j in range(ny + 1)]; mx = max(w, d); uv = lambda p: (u0 + .043 + (p[0] - x0) / mx * k * .98, v0 + .043 + (p[1] - y0) / mx * k * .98)
    for j in range(ny):
        for i in range(nx): Q = [G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]]; m.poly(Q, 'mal', [uv(p) for p in Q])
    if m.lod == 0:
        for _ in range(adet): a, b = R.uniform(.08, .92), R.uniform(.10, .90); tane7(m, x0 + w * a, y0 + d * b, z + h * min(1., 4.4 * min(a, 1 - a, b, 1 - b)) * .72 + r * .1, r * R.uniform(.85, 1.15), mal, uz=uz)
def kasa7(m, x, y, z, w=.55, d=.38, h=.22, rot=0., ax=0., mal=None, adet=8, dilim=2, r=.036, uz=1., mat='tahta7'):
    """Çıtalı sergi kasası (~40 üçgen); ax: öne eğim (derece)."""
    if m.lod == 2: return
    with yatir7(m, x, y, z, ax, rot):
        a, b = w / 2, d / 2; K = [(-a, -b), (a, -b), (a, b), (-a, b)]; R = m.rng
        if m.lod: m.kutu(0, 0, 0, w, d, h, mat, ust=not mal)
        else:
            q = h / dilim
            for i in range(4):
                p, e = K[i], K[(i + 1) % 4]; L = w if i % 2 == 0 else d; o = R.uniform(0, 1.5)
                for j in (range(dilim) if i < 2 or i == 3 else (0,)): z0, z1 = (q * j + .012, q * (j + 1) - .014) if i != 2 else (0, h - .01); m.poly([(*p, z0), (*e, z0), (*e, z1), (*p, z1)], mat, [(z0 + o + j * .23, 0), (z0 + o + j * .23, L), (z1 + o + j * .23, L), (z1 + o + j * .23, 0)], ton=R.uniform(.82, 1.08))
            c, f = a - .014, b - .014; I = [(-c, -f), (c, -f), (c, f), (-c, f)]
            for i in range(4): p, e = I[i], I[(i + 1) % 4]; m.poly([(*e, 0), (*p, 0), (*p, h - .016), (*e, h - .016)], mat, ton=.5); m.poly([(*p, 0), (*e, 0), (*e, h - .016), (*p, h - .016)], mat, ton=.35)
            for s in (-1, 1): m.box(s * a - .022, -b - .014, 0, s * a + .022, -b + .012, h + .012, mat, ust=True)
            if not mal: m.poly([(-c, -f, h * (.98 if dilim > 2 else .1)), (c, -f, h * (.98 if dilim > 2 else .1)), (c, f, h * (.98 if dilim > 2 else .1)), (-c, f, h * (.98 if dilim > 2 else .1))], mat, [(p[1], p[0]) for p in I], ton=.8)
        if mal: yigin7(m, -a + .016, -b + .016, a - .016, b - .016, h * .80, mal, .065, r, adet, uz)
def yaprakli7(m, x, y, z, r=.10, mal='marul', n=6):
    """Marul, pırasa demeti gibi yeşillik: dışa kıvrılan yapraklar."""
    if m.lod: return
    R = m.rng; u0, v0 = _mk(mal)
    for i in range(n):
        a = TAU * (i + R.uniform(-.3, .3)) / n; c, s = cos(a), sin(a); q = r * R.uniform(.8, 1.15); e = .5 * q; P = [(x, y, z), (x + c * q * .7 + s * e, y + s * q * .7 - c * e, z + q * .8), (x + c * q * 1.15, y + s * q * 1.15, z + q * .62), (x + c * q * .7 - s * e, y + s * q * .7 + c * e, z + q * .8)]; m.poly(P, 'mal', [(u0 + .06 + dx, v0 + .06 + dy) for dx, dy in ((.03, 0), (.12, .06), (.06, .15), (0, .06))], ton=R.uniform(.8, 1.15))
def dizi7(m, x, y, z, boy=.5, mal='sarimsak', n=7, r=.032):
    """Asılı sarımsak/soğan/biber dizisi."""
    if m.lod: return
    _td(m, x - .006, z - boy, x + .006, z, y, 'ip', True)
    for i in range(n):
        t = (i + .5) / n; a = i * 2.4; tane7(m, x + cos(a) * r * .75, y + sin(a) * r * .75, z - boy * (.22 + .78 * t) - r * .3, r * (1.12 - .3 * abs(t - .5)), mal, 4, alt=True)
def terazi7(m, x, y, z, w=.52, boy=.55, rot=0.):
    """Asma terazi: bakır kefeler, üçer ip, demir kol."""
    if m.lod: return
    with m.at(x, y, z, rot):
        m.box(-w / 2, -.012, -.02, w / 2, .012, .012, 'demir', alt=True); _td(m, -.008, 0, .008, .22, 0, 'demir', True); m.kutu(0, 0, -.05, .05, .03, .09, 'demir')
        for s, e in ((-1, .02), (1, -.02)):
            cx = s * w / 2; zc = -boy + e; n = 9; R = .115; H = [(cx + R * cos(TAU * i / n), R * sin(TAU * i / n), zc) for i in range(n)]; B = [(cx + R * .55 * cos(TAU * i / n), R * .55 * sin(TAU * i / n), zc - .045) for i in range(n)]
            for i in range(n): j = (i + 1) % n; m.poly([B[i], B[j], H[j], H[i]], 'bakir'); m.poly([H[i], H[j], B[j], B[i]], 'bakir', ton=.7)
            m.poly(B, 'bakir', ton=.8); m.poly(B[::-1], 'bakir')
            for k in range(3): p = H[k * 3]; q = (cx, 0, -.01); m.poly([(p[0] - .004, p[1], p[2]), (p[0] + .004, p[1], p[2]), (q[0] + .003, 0, q[2]), (q[0] - .003, 0, q[2])], 'ip'); m.poly([(p[0] + .004, p[1], p[2]), (p[0] - .004, p[1], p[2]), (q[0] - .003, 0, q[2]), (q[0] + .003, 0, q[2])], 'ip')
def sepet7(m, x, y, z=0, r=.22, h=.26, mal=None, kulp=0, adet=8, tr=.038, n=10, uz=1.):
    """Örme sepet; kulp: 0 yok, 1 tek kemer, 2 iki yan kulp."""
    if m.lod == 2: return
    V._halka(m, x, y, z, [(r * .72, 0), (r * .95, h * .55), (r * 1.05, h)] if m.lod == 0 else [(r * .74, 0), (r, h)], n, 'sepet', ez=.03, tohum=int(abs(x) * 97 + abs(y) * 31)); k = n if m.lod == 0 else 7
    if m.lod == 0: V._halka(m, x, y, z, [(r * 1.05, h), (r * .84, h * .75)], n, 'sepet', ez=.0)
    zi = z + h * (.80 if mal else .5); Q = [(x + r * .88 * cos(TAU * i / k), y + r * .88 * sin(TAU * i / k)) for i in range(k)]
    if mal:
        u0, v0 = _mk(mal); t = (x, y, zi + r * .42)
        for i in range(k): a, b = Q[i], Q[(i + 1) % k]; m.poly([(*a, zi), (*b, zi), t], 'mal', [(u0 + .14 + (p[0] - x) * .38, v0 + .14 + (p[1] - y) * .38) for p in (a, b, t)])
        if m.lod == 0:
            for i in range(adet): a = i * 2.4; q = r * .72 * sqrt((i + .5) / adet); tane7(m, x + q * cos(a), y + q * sin(a), zi + r * .42 * (1 - q / r) - tr * .1, tr * m.rng.uniform(.9, 1.15), mal, uz=uz)
    else: m.poly([(*p, zi) for p in Q], 'sepet', ton=.3)
    if m.lod == 0 and kulp:
        if kulp == 1: m.boru([(x + r * cos(pi * i / 5), y, z + h + r * .9 * sin(pi * i / 5)) for i in range(6)], .014, 'sepet', 3)
        else:
            for s in (-1, 1): m.boru([(x + s * r * .98 + 0, y - r * .32, z + h), (x + s * r * 1.05, y - r * .25, z + h + r * .32), (x + s * r * 1.05, y + r * .25, z + h + r * .32), (x + s * r * .98, y + r * .32, z + h)], .014, 'sepet', 3)
def agizcuval7(m, x, y, z, r, h, tohum=1):
    """Ağzı kıvrılmış açık çuval (54–72 üçgen)."""
    n = 9 if m.lod == 0 else 6; V._halka(m, x, y, z, [(r * .92, 0), (r * 1.12, h * .38), (r * .96, h * .88), (r * 1.10, h * .97), (r * .88, h * .90)] if m.lod == 0 else [(r, 0), (r, h * .95)], n, 'cuval', ez=r * .10, tohum=tohum)
def cuval7(m, x, y, z=0, r=.25, h=.56, mal=None, tohum=1):
    if m.lod == 2: return
    V.cuval(m, x, y, z, r, h, 'cuval', None if not mal else 'mal', tohum) if not mal else agizcuval7(m, x, y, z, r, h, tohum)
    if mal:
        u0, v0 = _mk(mal); k = 9 if m.lod == 0 else 6; zi = z + h * .90; t = (x, y, zi + h * .20); Q = [(x + r * .90 * cos(TAU * i / k), y + r * .90 * sin(TAU * i / k), zi) for i in range(k)]
        for i in range(k): a, b = Q[i], Q[(i + 1) % k]; m.poly([a, b, t], 'mal', [(u0 + .14 + (p[0] - x) * .36, v0 + .14 + (p[1] - y) * .36) for p in (a, b, t)])
def balya7(m, x, y, z, w=.55, d=.34, h=.26, rot=0.):
    """İple bağlı çuval balyası."""
    if m.lod == 2: return
    with m.at(x, y, z, rot):
        if m.lod: return m.kutu(0, 0, 0, w, d, h, 'cuval')
        n = 5; X = [-.5, -.44, -.18, .2, .44, .5]; K = [.55, .92, 1.04, 1., .9, .5]; H = [[(w * a, d / 2 * k * cos(TAU * i / 8 + .39) * 1.05, h / 2 + h / 2 * k * sin(TAU * i / 8 + .39) * 1.05) for i in range(8)] for a, k in zip(X, K)]
        for A, B in zip(H, H[1:]):
            for i in range(8): j = (i + 1) % 8; m.poly([A[j], A[i], B[i], B[j]], 'cuval')
        m.poly(H[0], 'cuval'); m.poly(H[-1][::-1], 'cuval')
        for a in (-.2, .18):
            P = [(d / 2 * cos(TAU * i / 8 + .39) * 1.12, h / 2 + h / 2 * sin(TAU * i / 8 + .39) * 1.12) for i in range(8)]
            for i in range(8): p, q = P[i], P[(i + 1) % 8]; m.poly([(w * a + .011, *p), (w * a - .011, *p), (w * a - .011, *q), (w * a + .011, *q)][::-1], 'ip')
def tezgah7(m, x0, x1, y, z, c, dus=.03, ic=.12, mat='tahta7', ds=2, kal=.045, kol='kereste'):
    """Öne açılan tahta tezgâh (menteşeli alt kepenk) ve eğik kolları. dus: ön kenarın düşmesi."""
    if m.lod == 2: return
    P = [(x0, y - c, z - dus), (x1, y - c, z - dus), (x1, y + ic, z), (x0, y + ic, z)]; m.poly(P, mat, [(p[1], p[0]) for p in P]); b = [(p[0], p[1], p[2] - kal) for p in P]; m.poly(b[::-1], mat, [(p[1], p[0]) for p in b[::-1]], ton=.7)
    for i in ((0, 1, 3) if m.lod == 0 else (0,)): p, q = P[i], P[(i + 1) % 4]; m.poly([(p[0], p[1], p[2] - kal), (q[0], q[1], q[2] - kal), q, p], kol)
    if m.lod == 0:
        for i in range(ds): u = x0 + .18 + (x1 - x0 - .36) * i / max(1, ds - 1); V.kiris(m, (u, y, z - c * .85), (u, y - c * .82, z - dus - kal - .01), .055, .06, kol, uc=False)
def oda7(m, x0, y0, x1, y1, z0, z1, arka='raf', sol='sac', sag='sac', yok='', ton=.62, kir=3, raf_bol=1.):
    """Dükkân içi: içe bakan kutu (yüzler loş). yok: atlanan yüz ('s','g'). Yalnız yakında."""
    if m.lod: return
    v_ = 'raf' in m.over; sag, sol = [('raf' if k == 'sac' and v_ and y1 - y0 > 1.2 else 'tahta7' if k == 'sac' and v_ else k) for k in (sag, sol)]      # V12: sokaktan hep yan duvar görünür; boş sıva yerine raf
    ton *= 1.75; rt = 1.45; sag = 'siva' if sag == 'sac' and 'siva' in m.over else sag; sol = 'siva' if sol == 'sac' and 'siva' in m.over else sol        # V10: kapalı kutunun köşe örtmesi (AO) dengelenir; yan duvar badanalı
    n = max(1, round((x1 - x0) / 2.2)); m.poly([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], arka, [(0, 0), (n, 0), (n, 1), (0, 1)] if arka == 'raf' else None, ton=rt if arka == 'raf' else ton)
    if 's' not in yok: m.poly([(x0, y0, z0), (x0, y1, z0), (x0, y1, z1), (x0, y0, z1)], sol, [(0, 0), (1, 0), (1, 1), (0, 1)] if sol == 'raf' else None, ton=rt * .95 if sol == 'raf' else ton)
    if 'g' not in yok: m.poly([(x1, y1, z0), (x1, y0, z0), (x1, y0, z1), (x1, y1, z1)], sag, [(0, 0), (1, 0), (1, 1), (0, 1)] if sag == 'raf' else None, ton=rt * .95 if sag == 'raf' else ton)
    m.poly([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)], 'tahta7', ton=ton); m.poly([(x0, y1, z1), (x1, y1, z1), (x1, y0, z1), (x0, y0, z1)], 'sac', ton=ton * .8)
    for i in range(kir): u = x0 + (x1 - x0) * (i + .5) / kir; m.box(u - .05, y0, z1 - .13, u + .05, y1, z1 - .001, 'kereste', alt=True, ust=False)
def dikme7(m, x0, y0, z0, x1, y1, z1, mat='kereste', ust=False, yok=''):
    """Lifi düşey dikme (8 üçgen). yok: 'a' arka yüz."""
    if m.lod == 2: return
    K = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; o = m.rng.uniform(0, 1)
    for i, k in enumerate('ogas'):
        if k in yok: continue
        p, q = K[i], K[(i + 1) % 4]; L = hypot(q[0] - p[0], q[1] - p[1]); m.poly([(*p, z0), (*q, z0), (*q, z1), (*p, z1)], mat, [(z0, o), (z0, o + L), (z1, o + L), (z1, o)]); o += L
    if ust: m.poly([(*p, z1) for p in K], mat)
def agiz7(m, u, w, h, v=0., derin=.14): return Op(u, v, w, h, 'dik', derin=derin, dolgu=None if m.lod == 0 else 'raf', ic='kereste', uzakta=False)
def kasa_agzi7(m, x0, x1, y, z0, z1, en=.11, mat='perv', alt=True, cik=.035):
    """Dükkân ağzının dikme, lento ve alt başlık çerçevesi."""
    if m.lod: return
    for a, b in ((x0 - en, x0), (x1, x1 + en)): dikme7(m, a, y - cik, z0, b, y + .02, z1, mat)
    m.box(x0 - en - .03, y - cik - .02, z1, x1 + en + .03, y, z1 + en * 1.2, mat, alt=True)
    if alt: m.box(x0 - en, y - cik - .012, z0 - .07, x1 + en, y, z0, mat, alt=True)
def tente7(m, x0, x1, y, z, cik=1.5, dus=.5, sark=.12, kol=True, zk=None, mat='tente', sacak=.17, direk=None, hafif=True):
    """Bez tente: V.tente + duvardan uzanan iki sırık kol ve ön sırık."""
    if hafif and m.lod < 2:                                # tek yüzlü bez (iki_yuz malzeme): ~50 üçgen
        ad, kw = m.over[mat]; m.over['tente2'] = (ad, dict(kw, iki_yuz=True)); n, k = (6, 3) if m.lod == 0 else (3, 1); f = m.rng.uniform(0, 9); w = x1 - x0
        def P(i, j): s, t = i / n, j / k; return (x0 + w * s + .03 * sin(j * 2 + f) * (i in (0, n)), y - cik * t, z - dus * t - sin(pi * t) * sark - (sin(pi * s * 4 + f) * .03 + sin(pi * s) * sark * .6) * t)
        for i in range(n):
            for j in range(k): m.poly([P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)], 'tente2', [(w * (i + a) / n, hypot(cik, dus) * (j + b) / k) for a, b in ((0, 1), (1, 1), (1, 0), (0, 0))])
            if sacak and m.lod == 0: a, b = P(i, k), P(i + 1, k); h0, h1 = [sacak * (1 + .3 * sin(q * 2.1 + f)) for q in (i, i + 1)]; m.poly([(a[0], a[1] - .012, a[2] - h0), (b[0], b[1] - .012, b[2] - h1), b, a], 'tente2', [(w * i / n, 0), (w * (i + 1) / n, 0), (w * (i + 1) / n, sacak), (w * i / n, sacak)])
    else: V.tente(m, x0, x1, y, z, cik, dus, mat, sark, sacak, direk)
    if m.lod or not kol: return
    zk = zk if zk is not None else z - dus - .75; m.boru([(x0 - .08, y - cik + .02, z - dus - .012), ((x0 + x1) / 2, y - cik + .02, z - dus - sark * .55 - .03), (x1 + .08, y - cik + .02, z - dus - .012)], .027, 'kereste', n=5)
    for x in (x0 + .05, x1 - .05): m.boru([(x, y - .02, zk), (x, y - cik + .05, z - dus - .03)], .024, 'kereste', n=4)

def dukkan7(m, W, yo, ya, zt, h, a, b, tz=.75, te=2.55, mat='tas', perv='perv', on=(), derin=3.0, sol='sac', kir=3, arka=(), kaide=True, kepenk=None, ci=True, yan=None, z1=None, arka_mat='raf', ton=.62, alt=None):
    """Dükkân zemin katı: ağız [a, b] × [tz, te] (tz = zt ise yere kadar açık), içi oda7, dikme-lento çerçeve. kepenk: (sol açı, sağ açı) yana açılmış uzun kanatlar. on: öteki açıklıklar (u soldan)."""
    x = W / 2; z1 = z1 or h; govde7(m, -x, yo, x, ya, -.3 if not kaide else zt, h, mat, on=[agiz7(m, (a + b) / 2 + x, b - a, te - tz, tz - zt if kaide else tz + .3), *on], arka=arka, kose=None, yan=yan)
    if kaide: govde7(m, -x, yo, x, ya, -.3, zt, alt or 'tas', kose=None)
    if ci: kasa_agzi7(m, a, b, yo, tz, te, mat=perv, alt=tz > zt + .1)
    oda7(m, max(-x + .15, a - .35), yo + .14, min(x - .15, b + .35), min(ya - .15, yo + derin), zt + .02, min(h - .02, te + .3), arka=arka_mat, sol=sol, kir=kir, ton=ton)
    if kepenk and m.lod < 2:
        w = min(.62, (b - a) / 3); sa, sb = kepenk
        if sa: V.kanat(m, a - .01, yo - .055, tz + .02, w, te - tz - .04, sa, 'kepenk', .04, None, 'kereste')
        if sb:
            with m.at(b + .01, yo - .055, tz + .02, 0, ayna=True): V.kanat(m, 0, 0, 0, w, te - tz - .04, sb, 'kepenk', .04, None, 'kereste')
def levha7(m, x0, x1, y, z, h=.34, mat='perv'):
    """Yazısız dükkân tahtası, öne eğik."""
    if m.lod: return
    m.poly([(x0, y - .03, z), (x1, y - .03, z), (x1, y - .10, z + h), (x0, y - .10, z + h)], mat); m.poly([(x0, y - .10, z + h), (x1, y - .10, z + h), (x1, y, z + h), (x0, y, z + h)], mat)
    for x, s in ((x0, 0), (x1, 1)): q = [(x, y - .03, z), (x, y, z), (x, y, z + h), (x, y - .10, z + h)]; m.poly(q if s else q[::-1], mat)
def somun7(m, x, y, z, r=.10, uz=1.35, rot=0., h=.62, mal='ekmek'):
    """Tek somun: basık yarım elipsoit, yumuşak normal (24 üçgen; ortada 6)."""
    if m.lod == 2: return
    u0, v0 = _mk(mal); n = 7 if m.lod == 0 else 5; t = m.rng.uniform(.72, 1.05); ca, sa = cos(rot), sin(rot)
    def p(a, k, q): X, Y = r * uz * k * cos(a), r * k * sin(a); return (x + X * ca - Y * sa, y + X * sa + Y * ca, z + r * h * q), (u0 + .019 + k * .014 * cos(a), v0 + .019 + k * .014 * sin(a)), Vector((cos(a + rot) * k * .8, sin(a + rot) * k * .8, .35 + q))
    H = [(1, .10), (.80, .76), (0, 1)] if m.lod == 0 else [(1, 0), (0, 1)]
    for i in range(n):
        a, b = TAU * i / n, TAU * (i + 1) / n
        for (k0, q0), (k1, q1) in zip(H, H[1:]):
            F = [p(a, k0, q0), p(b, k0, q0)] + ([p(b, k1, q1), p(a, k1, q1)] if k1 else [p(a, 0, q1)]); m.poly([f[0] for f in F], 'mal', [f[1] for f in F], ton=t * (.72 if q0 == 0 and m.lod == 0 else 1.))
def fici7(m, x, y, z=0, r=.27, h=.72, mal=None):
    if m.lod == 2: return
    n = 10; V._halka(m, x, y, z, [(r * .84, 0), (r * 1.02, h * .3), (r * 1.02, h * .7), (r * .84, h)] if m.lod == 0 else [(r * .86, 0), (r, h * .5), (r * .86, h)], n, 'tahta7', ez=.01); k = n if m.lod == 0 else 6; P = [(x + r * .80 * cos(TAU * i / k), y + r * .80 * sin(TAU * i / k), z + h * .95) for i in range(k)]
    if m.lod == 0:
        for q in (.12, .36, .66, .88): R = r * (1.035 - .19 * ((q - .5) / .5) ** 2) + .004; V._halka(m, x, y, z + h * q, [(R, 0), (R, .035)], n, 'demir')
    if mal: u0, v0 = _mk(mal); m.poly(P, 'mal', [(u0 + .14 + (p[0] - x) * .34, v0 + .14 + (p[1] - y) * .34) for p in P])
    else: m.poly(P, 'tahta7', ton=.8)
def tabure7(m, x, y, rot=0, h=.36, w=.34):
    """Hasır oturaklı alçak kahve taburesi (~56 üçgen)."""
    if m.lod == 2: return
    with m.at(x, y, 0, rot):
        a = w / 2
        if m.lod: return m.kutu(0, 0, h - .08, w, w, .08, 'sepet')
        for p in (-1, 1):
            for q in (-1, 1): dikme7(m, p * (a - .02) - .017, q * (a - .02) - .017, 0, p * (a - .02) + .017, q * (a - .02) + .017, h, 'kereste')
        for z in (h * .35,):
            for q in (-1, 1): m.box(-a + .03, q * (a - .02) - .01, z, a - .03, q * (a - .02) + .01, z + .025, 'kereste', ust=True)
        m.box(-a + .005, -a + .005, h - .05, a - .005, a - .005, h + .012, 'sepet')
def peyke7(m, x0, x1, y, c=.50, h=.46, z=0, mat='tahta7', arkalik=0, minder=None, ay=3):
    """Duvara bitişik ahşap oturma sırası."""
    if m.lod == 2: return
    m.box(x0, y - c, z + h - .05, x1, y, z + h, mat, alt=True)
    if m.lod: return
    for i in range(ay): u = x0 + .08 + (x1 - x0 - .16) * i / max(1, ay - 1); dikme7(m, u - .035, y - c + .04, z, u + .035, y - c + .11, z + h - .05)
    m.box(x0 + .08, y - c + .055, z + h - .17, x1 - .08, y - c + .085, z + h - .05, 'kereste', ust=False, alt=True)
    if arkalik: m.box(x0, y - .05, z + h + .16, x1, y - .015, z + h + .16 + arkalik, mat, alt=True)
    if minder: V.kiris(m, (x0 + .05, y - c * .5, z + h + .04), (x1 - .05, y - c * .5, z + h + .04), c * .86, .08, minder)
def bakirkap7(m, x, y, z, r=.2, tip='kazan', ax=0., rot=0., n=10, mat='bakir'):
    """Bakır kap: kazan | gugum | sini | tencere | legen."""
    if m.lod == 2: return
    P = dict(kazan=[(.55, 0), (.97, .40), (.92, 1.02), (1.04, 1.14), (.84, .9)], tencere=[(.84, 0), (1., .10), (1., .80), (1.10, .86), (.93, .6)], gugum=[(.70, 0), (1., .5), (.92, 1.05), (.42, 1.75), (.54, 2.3), (0, 2.36)], sini=[(.9, .0), (1.0, .07), (.89, .025), (0, .03)], legen=[(.55, 0), (.95, .32), (1.25, .40), (.90, .34), (0, .05)])[tip]
    if m.lod: P = [P[0], P[len(P) // 2]]; n = 6
    with yatir7(m, x, y, z, ax, rot):
        V._halka(m, 0, 0, 0, [(a * r, b * r) for a, b in P], n, mat, ez=.008)
        if tip in ('kazan', 'tencere') and m.lod == 0: m.poly([(r * .8 * cos(TAU * i / n), r * .8 * sin(TAU * i / n), r * .5) for i in range(n)], mat, ton=.35)
        if tip == 'gugum' and m.lod == 0: m.boru([(r * .42, 0, r * 2.05), (r * 1.05, 0, r * 1.8), (r * .95, 0, r * .95)], r * .07, mat, 3)
def sinidik7(m, x, y, z, r, ax=78., rot=0.): bakirkap7(m, x, y, z, r, 'sini', ax, rot, n=14)
def kitaplar7(m, x0, x1, y, z, d=.2, tohum=1, yatay=True):
    """Kitap yığını (yatık) ya da sırası (dik); renkler tek dokunun tonları."""
    if m.lod: return m.box(x0, y - d, z, x1, y, z + .2, 'kitap', yan=True) if m.lod == 1 else None
    R = random.Random(tohum)
    if yatay:
        X = x0
        while X < x1 - .12:
            w = R.uniform(.16, .24); Z = z
            for _ in range(R.randrange(2, 6)): h = R.uniform(.025, .055); q = R.uniform(-.02, .02); g = R.uniform(-.03, .02); kp = 'kitap%d' % R.randrange(3); m.box(X + q, y - d + g, Z, X + q + w, y, Z + h, kp if R.random() < .45 else 'kagit', mat_ust=kp); Z += h
            X += w + .035
    else:
        X = x0
        while X < x1 - .03: w = R.uniform(.025, .055); h = R.uniform(.17, .27); m.box(X, y - d, z, X + w - .003, y, z + h, 'kitap%d' % R.randrange(3)); X += w
def havlu7(m, x, y, z, w=.34, h=.6, mat='bez7', kat=.02):
    if m.lod == 2: return
    r = m.rng; h2 = h * r.uniform(.7, 1.); b = r.uniform(-.02, .02); f = [(x - w / 2, y - kat, z), (x - w / 2 + b, y - kat - .03, z - h), (x + w / 2 + b, y - kat - .02, z - h * .97), (x + w / 2, y - kat, z)]; m.poly(f, mat, [(0, 1), (0, .3), (w * 2, .3), (w * 2, 1)]); m.poly(f[::-1], mat, [(w * 2, 1), (w * 2, .3), (0, .3), (0, 1)], ton=.8)

# ---------------------------------------------------------------- V7: sıra ev ve dükkân sırası ekleri
def almasik7(w=2.4, h=2.4, tugla='#94624C', tas='#ADA088', n=4, oran=.44, seed=8, **k):
    """Taş–tuğla almaşık duvar: iki taramanın yatay kuşakları (0,60 m’de bir), sınırda çamurlu harç."""
    t, tn = V.tarama(ad='church_bricks_03', renk=tugla); s, sn = V.tarama(ad='medieval_blocks_05', renk=tas, doygun=.4, rep=2); x, y = _xy(); g = noise(seed, 2., 2, 40) * .006; f = ((y + g) * n) % 1; a = ss(f, .0, .02) * (1 - ss(f, oran, oran + .02)); d = np.minimum(np.abs(f - oran), np.minimum(f, 1 - f)); hr = np.exp(-(d / .022) ** 2)[..., None]
    c = t * (1 - a[..., None]) + s * a[..., None]; c = c * (1 - hr * .7) + rgb('#A89A80') * (.85 + noise(seed + 1, 1.7, 6, 160) * .1)[..., None] * hr * .7; return c, tn * (1 - a[..., None]) + sn * a[..., None]
tanim('ev7-almasik', almasik7, (2.4, 2.4), rough=.93)
GOVDE7['yeni'] = (dict(renk='#8F7E69'), '#7A6955', '#6B5A45', '#77664F')
def sayvan7(m, x0, x1, y, z, c=.95, kalk=.30, kal=.045, mat='kepenk', kol='kereste', ds=2):
    """Yukarı kaldırılmış üst kepenk: iki sırıkla tutulan kuşaklı tahta kanat."""
    if m.lod == 2: return
    P = [(x0, y - c, z + kalk), (x1, y - c, z + kalk), (x1, y, z), (x0, y, z)]; U = lambda Q: [(p[0], (p[1] - y) * 1.05) for p in Q]; b = [(p[0], p[1], p[2] - kal) for p in P]; m.poly(P, mat, U(P)); m.poly(b[::-1], mat, U(b[::-1]), ton=.75)
    for i in ((0, 1, 3) if m.lod == 0 else (0,)): p, q = P[i], P[(i + 1) % 4]; m.poly([(p[0], p[1], p[2] - kal), (q[0], q[1], q[2] - kal), q, p], mat)
    if m.lod: return
    for t in (.18, .82): m.box(x0 + .05, y - c * t - .04, z + kalk * t - kal - .035, x1 - .05, y - c * t + .04, z + kalk * t - kal + .002, kol, alt=True, ust=False)
    for i in range(ds): u = x0 + .10 + (x1 - x0 - .20) * i / max(1, ds - 1); V.kiris(m, (u, y, z - .72), (u, y - c * .80, z + kalk * .8 - kal - .02), .035, .035, kol, uc=False)
def kapak7(m, x0, x1, y, z0, z1, n=4, mat='kepenk'):
    """Kapalı kepenk: n kanat, demir kuşak ve sürgü."""
    if m.lod == 2: return m.poly([(x0, y - .02, z0), (x1, y - .02, z0), (x1, y - .02, z1), (x0, y - .02, z1)], mat)
    w = (x1 - x0) / n; r = m.rng
    for i in range(n): a = x0 + w * i + .012; o = r.uniform(0, 1.2); g = r.uniform(-.008, .012); m.box(a, y - .05 + g, z0, a + w - .024, y + .02, z1 - r.uniform(0, .02), mat, ust=False)
    if m.lod == 0:
        for z in (z0 + (z1 - z0) * .2, z0 + (z1 - z0) * .8): m.box(x0 + .04, y - .068, z, x1 - .04, y - .045, z + .055, 'demir', alt=True)
        V.kiris(m, (x0 + .1, y - .085, (z0 + z1) / 2), (x1 - .1, y - .085, (z0 + z1) / 2 + .02), .05, .07, 'kereste')
