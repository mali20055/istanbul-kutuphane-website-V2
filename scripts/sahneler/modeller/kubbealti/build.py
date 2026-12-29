"""Kubbealtı, 16. yüzyıl ortası: kubbeli divan odası, kemerle açılan kâtipler odası, revak ve ikinci avlunun kıyısı.
Dayanak: yapı 1527-29'da yenilendi, yan yana üç kubbeli oda (divan, kâtipler, defterhane); ilk odada Adalet Kulesi'nden bakan kafesli pencere (Necipoğlu 1991; istanbultarihi.ist).
Bugünkü süsleme 1792 ve 1819'dandır; çini, kalem işi ve revzenler dönemin yapılarına göre temsilîdir. Eksen: X doğu, Y kuzey (kule), revak −Y.   ./model.sh kubbealti [--hizli] [ad]"""
import math, random, sys
from math import cos, sin, pi, radians, hypot, sqrt, acos
from pathlib import Path
import numpy as np
from coklu import uret
from ist3d import dokular
from ist3d.model import Op
_s = (Path(__file__).resolve().parent.parent / 'kahvehane-1555/build.py').read_text(); KV = {'__file__': __file__, '__name__': 'kv'}; exec(compile(_s[:_s.index('\nuret(')], 'kahvehane-1555', 'exec'), KV)
sedir, minder, yastik, ibrik = (KV[k] for k in ('sedir', 'minder', 'yastik', 'ibrik'))
A, T, ZB = 4.6, .9, 3.3; X2 = 2 * A + T; TAU = 2 * pi; N = dokular.N; R_ = dokular.rgb
# ---------------------------------------------------------------- dokular
def _iz(w, h): yy, xx = np.indices((N, N)); return xx / N * w, yy / N * h
def _yip(c, g=.05, f=.03): return c * (1 + dokular.noise(61, 2.6, 1, 10) * g + dokular.noise(62, 1.6, 8, 200) * f)[..., None]
def cini(w=1., h=1., v=5):
    """16. yy ortası İznik panosu: ak zemin, kobalt ve firuze; şaşırtmalı şemse örgüsü, içinde hatayi çiçeği, arada saz yaprakları."""
    x, y = _iz(w, h); c = np.ones((N, N, 3)) * R_('#DDE2DE'); K, F, KA = R_('#23478C'), R_('#2F93A0'), R_('#5E82B8')
    def koy(m, r): c[m] = r
    for ox, oy in ((0, 0), (.125, .25)):
        u, t = (x + ox) % .25 - .125, (y + oy) % .5 - .25; e = .118 * np.sqrt(np.maximum(0, 1 - (np.abs(t) / .245) ** 1.5)); d = np.abs(u) - e
        koy((np.abs(d) < .0085) & (np.abs(t) < .245), K); koy((np.abs(d + .0165) < .0022) & (np.abs(t) < .235), F)
        r, a = np.hypot(u, t), np.arctan2(t, u); g = .062 * (1 + .20 * np.cos(8 * a)); koy(r < g, K); koy(r < g - .008, KA); koy(r < .040 * (1 + .16 * np.cos(8 * a + pi)), R_('#DDE2DE')); koy(r < .030, F); koy(r < .013, K)
        for s in (-1, 1):
            for q in (-1, 1):                     # kıvrık yapraklar
                p, z = u * s - .035 - (t * q - .10) ** 2 * 3.2, t * q - .115; koy((np.abs(p) < .013 * np.sqrt(np.maximum(0, 1 - (z / .062) ** 2))) & (d < -.02), F if q > 0 else K)
        koy((np.hypot(u, np.abs(t) - .165) < .016) & (d < -.02), K); koy((np.hypot(u, np.abs(t) - .165) < .007), R_('#DDE2DE'))
    k = np.minimum(np.minimum(x % .25, .25 - x % .25), np.minimum(y % .25, .25 - y % .25)); q = dokular.ss(k, .0006, .0024); ton = np.random.default_rng(3).normal(size=(4, 4))[(y / .25).astype(int) % 4, (x / .25).astype(int) % 4]
    return _yip(c * (.62 + .38 * q)[..., None] * (1 + ton * .025)[..., None], .03, .015), q * .0010
def bordur(w=1., h=.22, zemin='#1F3F80', v=3):
    x, y = _iz(w, h); y = y - h / 2; c = np.ones((N, N, 3)) * R_(zemin); b = .042 * np.sin(x * TAU * 2); c[np.abs(y - b) < .007] = R_('#DDE2DE'); c[np.abs(y + b) < .0045] = R_('#2F93A0')
    u = (x + .125) % .25 - .125; r = np.hypot(u, y); a = np.arctan2(y, u); c[r < .040 * (1 + .2 * np.cos(6 * a))] = R_('#DDE2DE'); c[r < .026] = R_('#A8443A'); c[r < .010] = R_('#D8B25A'); k = h / 2 - np.abs(y); c[k < .024] = R_('#C9A04A'); c[k < .015] = R_('#DDE2DE'); c[k < .008] = R_('#2F93A0'); return _yip(c, .03, .02), np.zeros((N, N))
def bezek(w=1., h=1., zemin='#D9CDB0', ana='#9C3A2C', iki='#2E4F86', v=4):
    """Kalem işi: şemse dizisi ve rumi dalları."""
    x, y = _iz(w, h); c = np.ones((N, N, 3)) * R_(zemin); al, ma, sa = R_(ana), R_(iki), R_('#C79A40')
    for ox, oy, m1, m2 in ((0, 0, al, ma), (.25, .5, ma, al)):
        u, t = (x + ox) % .5 - .25, (y + oy) % 1. - .5; e = .15 * np.sqrt(np.maximum(0, 1 - (np.abs(t) / .27) ** 1.7)) * (1 + .07 * np.cos(t * 58)); d = np.abs(u) - e; ic = (d < 0) & (np.abs(t) < .27)
        c[ic] = m1; c[(np.abs(d) < .007) & (np.abs(t) < .275)] = sa; r, a = np.hypot(u, t), np.arctan2(t, u); c[ic & (np.abs(r - .072 * (1 + .25 * np.cos(6 * a))) < .008)] = sa; c[r < .034] = R_('#E8DDC2'); c[r < .018] = m2
        for s in (-1, 1): c[ic & (np.abs(np.abs(u) - .028 - .9 * (np.abs(t) - .12) ** 2 * 6) < .007) & (np.abs(t) > .10) & (np.abs(t) < .22)] = R_('#E8DDC2')
        yol = np.abs(u - .20 * np.sin(t * TAU) * np.sign(.5)) ; c[(yol < .006) & ~ic & (d > .02)] = m2
        for q in (-.36, .36, -.42, .42): c[np.hypot(np.abs(u) - .05, t - q) < .020] = m1; c[np.hypot(np.abs(u) - .05, t - q) < .009] = sa
    return _yip(c, .06, .035), dokular.mikro('painted_plaster_wall') * .0008
def usak(w=4.4, h=6.2, v=3):
    """Uşak madalyonlu halısı: al zemin, lacivert göbek ve köşe madalyonları, sarı rumi, geniş kenar suyu."""
    x, y = _iz(w, h); q = .012; x, y = (np.floor(x / q) + .5) * q, (np.floor(y / q) + .5) * q; X, Y = x - w / 2, y - h / 2; c = np.ones((N, N, 3)) * R_('#8A2620'); sa, la, ye, kr = R_('#C49A48'), R_('#1E2F52'), R_('#3F6A5C'), R_('#D8C9A0')
    kv = lambda p, r, k: np.abs(np.sin(p[0] * k + 1.7 * np.sin(p[1] * k * .7)) * np.cos(p[1] * k - 1.3 * np.sin(p[0] * k * .8)))
    c[(kv((X, Y), 0, 13) < .055)] = sa; c[(kv((X, Y), 0, 13) > .93)] = la
    def med(cx, cy, s):
        u, t = (X - cx) / s, (Y - cy) / s; r, a = np.hypot(u, t * .74), np.arctan2(t * .74, u); g = 1 + .085 * np.cos(16 * a) + .10 * np.cos(4 * a); d = r / g; c[d < 1.05] = sa; c[d < 1.0] = la; kk = kv((u * s, t * s), 0, 17); c[(d < .96) & (kk < .07)] = sa; c[(d < .96) & (kk > .93)] = R_('#B2402E'); c[d < .52] = kr; c[d < .49] = R_('#A2322A'); c[(d < .49) & (kk < .10)] = sa; c[d < .2] = ye; c[(d < .2) & (d > .165)] = sa; c[d < .07] = kr
    med(0, 0, 1.12)
    for sx in (-1, 1):
        for sy in (-1, 1): med(sx * (w / 2 - .45), sy * (h / 2 - .5), .98)
    ke = np.minimum(w / 2 - np.abs(X), h / 2 - np.abs(Y)); b = ke < .46; c[b] = la; s_ = np.where(w / 2 - np.abs(X) < h / 2 - np.abs(Y), Y, X); u = s_ % .34 - .17; kb = ke - .25; r, a = np.hypot(u, kb), np.arctan2(kb, u); c[b & (r < .115 * (1 + .16 * np.cos(8 * a)))] = sa; c[b & (r < .092 * (1 + .16 * np.cos(8 * a)))] = R_('#A2322A'); c[b & (r < .04)] = kr; c[b & (np.abs(kb - .075 * np.sin(s_ * TAU / .34)) < .010) & (r > .12)] = kr
    for a0, a1, r in ((.44, .46, sa), (.385, .40, sa), (.10, .115, sa), (.02, .10, R_('#8A2620')), (.0, .02, R_('#B9A578'))): c[(ke >= a0) & (ke < a1)] = r
    c[(ke > .035) & (ke < .085) & ((s_ % .12) < .055)] = sa; ip = KV['_iplik'](260); g = dokular.noise(71, 2.4, 1, 14); f = dokular.noise(72, 1.4, 8, 300); return c * (.86 + .09 * ip + .08 * g + .05 * f)[..., None], ip * .0015
def tavan(w=1.2, h=1.2, v=3):
    """Boyalı ahşap tavan: yeşil zemin, altın çıtalı sekizgen ve yıldız geçme."""
    x, y = _iz(w, h); a = .3; u, t = x % a - a / 2, y % a - a / 2; s = np.maximum(np.maximum(abs(u), abs(t)), (abs(u) + abs(t)) * .7071); c = np.ones((N, N, 3)) * R_('#355C4A'); c[s < .118] = R_('#7E2C24'); r, q = np.hypot(u, t), np.arctan2(t, u); c[r < .06 * (1 + .3 * np.cos(8 * q))] = R_('#C99B40'); c[r < .025] = R_('#DCCFA8'); k = np.abs(s - .118) < .010; k2 = (np.abs(np.abs(u) - .15) < .008) | (np.abs(np.abs(t) - .15) < .008); c[k | k2] = R_('#C99B40'); return _yip(c, .07, .04), (k | k2) * .004
for ad, fn, t, r in (('kb-cini', cini, (1., 1.), .28), ('kb-bordur', bordur, (1., .22), .30), ('kb-bezek', bezek, (1., 1.), .9), ('kb-usak', usak, (4.4, 6.2), .95), ('kb-tavan', tavan, (1.2, 1.2), .8)): dokular.tanim(ad, fn, t, rough=r, v=dict(cini=5, bordur=3, bezek=4, usak=3, tavan=3)[fn.__name__])
CAM = {'cam-mavi': '#2B57B8', 'cam-kir': '#B02A22', 'cam-sari': '#E2A437', 'cam-yes': '#2E8A58', 'cam-ak': '#E8E4D2'}
MLZ = {**KV['MLZ'], 'badana': ('stuko', dict(renk='#DDD0B4', leke=.05)), 'cini': ('kb-cini', dict(px=1024)), 'bordur': ('kb-bordur', dict(px=1024)), 'bezek': ('kb-bezek', dict(px=1024)), 'bezek2': ('kb-bezek', dict(zemin='#2A4678', ana='#8E2F26', iki='#D2C39A', px=1024)), 'hali': ('kb-usak', dict(px=2048)), 'tavan': ('kb-tavan', dict(px=1024)), 'altin': ('yaldiz', dict(renk='#C9983E', px=512)), 'mermer': ('mermer-beyaz', dict(renk='#D8D2C4', px=1024)), 'doseme': ('mermer-doseme', dict(renk='#CFC6B2')), 'tas': ('kesme-tas-osmanli', dict(tas='#C2B69C')), 'porfir': ('porfir', dict(px=512)), 'bres': ('yesil-bres', dict(px=512)), 'cevher': ('stuko', dict(renk='#C9BFA6', rough=.32, px=256)), 'tulbent': ('bez', dict(renk='#E9E3D3', px=256)),
       'serit': ('kv-catma', dict(renk='#7C1C1C', desen='#D0A85A', px=1024)), 'minder': ('kv-catma', dict(renk='#8A2420', desen='#D8B66A', px=1024)), 'minder2': ('kv-catma', dict(renk='#22386A', desen='#C8AA62', px=1024)), 'yastik': ('kv-catma', dict(renk='#2C5444', desen='#D0B068', px=512)), 'pano': ('ahsap', dict(renk='#5C3A24', px=1024)), 'direk': ('ahsap', dict(renk='#4A2E1C', px=1024)), 'ahsap': ('ahsap', dict(renk='#6B4A33')), 'kapi': ('k-tabla', dict(renk='#5B3B26')), 'dolap': ('ahsap', dict(renk='#6A4228', px=512)), 'alci': ('stuko', dict(renk='#CFC7B4', leke=.05)), 'kursun': ('kursun', {}), 'cimen': ('cim', {}), 'yol': ('kaldirim', {}), 'cilt-al': ('stuko', dict(renk='#7A2A22', px=256)), 'cilt-ye': ('stuko', dict(renk='#2F5040', px=256)), 'cilt-la': ('stuko', dict(renk='#2B3654', px=256)), 'bez-k': ('bez', dict(renk='#A4382E', px=256)), 'bez-y': ('bez', dict(renk='#4F6A44', px=256)),
       **{k: ('stuko', dict(renk=r, leke=.02, px=256)) for k, r in CAM.items()}}
def bas(f):
    def g(m): m.over = MLZ; return f(m)
    return g
# ---------------------------------------------------------------- iç yüzey yardımcıları
def ic_torna(m, prof, mat, n=48, a0=0., a1=360., rep=None, vk=1., sabit=None):
    """İçeri bakan dönel yüzey; prof [(r, z)] alttan üste. rep: çevrede desen sayısı."""
    n = m.seg(n); s = [0.]
    for p, q in zip(prof, prof[1:]): s.append(s[-1] + hypot(q[0] - p[0], q[1] - p[1]))
    P = lambda k, a: (prof[k][0] * cos(a), prof[k][0] * sin(a), prof[k][1]); U = (rep / 360.) if rep else radians(1) * max(r for r, _ in prof)
    for k in range(len(prof) - 1):
        for i in range(n):
            da, db = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n; a, b = radians(da), radians(db); q = [P(k, b), P(k, a), P(k + 1, a), P(k + 1, b)]; uv = [(-db * U, s[k] * vk), (-da * U, s[k] * vk), (-da * U, s[k + 1] * vk), (-db * U, s[k + 1] * vk)]
            if prof[k + 1][0] < 1e-6: q, uv = q[:3], uv[:3]
            m.poly(q, mat, uv)
def pandantif(m):
    Rs = A * sqrt(2); nt, na = (9, 8) if m.lod == 0 else (4, 3)
    def P(i, j): t = A * i / nt; r = sqrt(max(0, Rs * Rs - t * t)); f0 = acos(min(1, A / r)); f = f0 + (pi / 2 - 2 * f0) * j / na; return (r * cos(f), r * sin(f), ZB + t), (-r * f, t * 1.15)
    for k in range(4):
        with m.at(0, 0, 0, 90 * k):
            for i in range(nt):
                for j in range(na):
                    L = [P(i, j + 1), P(i, j), P(i + 1, j), P(i + 1, j + 1)]
                    if i == 0: L = [L[0], L[2], L[3]]
                    m.poly([p for p, _ in L], 'bezek', [u for _, u in L])
def revzen(m, w, h, tohum=0, y=-.03, nx=5):
    """Renkli revzen (Süleymaniye içindeki yöntemle): alçı şebekede renkli camlar; alt orta (0, y, 0), ön yüz −Y."""
    r = w / 2; zt = h - r; n = m.seg(14, 6); arc = [(r * cos(pi * i / n), zt + r * sin(pi * i / n)) for i in range(n + 1)]; m.fill([(-r, y, 0), (r, y, 0)] + [(x, y, z) for x, z in arc], 'alci')
    D = [(-r, 0), (-r, zt)] + [(-x, z) for x, z in arc[1:-1]][::1] + [(r, zt), (r, 0)]; D = [(r, 0)] + arc + [(-r, 0)]; O = [((r + .11) / r * x, z if z <= zt else zt + (z - zt) * (r + .11) / r) for x, z in D]
    for (a, za), (b, zb), (c, zc), (d, zd) in zip(D, D[1:], O[1:], O): m.poly([(a, y - .05, za), (d, y - .05, zd), (c, y - .05, zc), (b, y - .05, zb)], 'altin'); m.poly([(a, y, za), (a, y - .05, za), (b, y - .05, zb), (b, y, zb)], 'alci')
    if m.lod: return
    e = w / nx; nz = int(h / e); K = list(CAM)[:4]
    for j in range(nz):
        for i in range(nx):
            x, z = -r + e * (i + .5), e * (j + .5) + .02; ust = z + e * .42
            if ust > zt and hypot(abs(x) + e * .36, ust - zt) > r - .03: continue
            t = (min(i, nx - 1 - i) * 2 + j * (1 if tohum % 2 else 3) + tohum) % 7; kn = i in (0, nx - 1) or j == 0; c = K[0] if kn and (i + j) % 2 else 'cam-ak' if kn else [K[2], K[1], K[0], K[3], 'cam-ak', K[0], K[1]][t]; q = e * .41
            m.poly([(x + q * cos(TAU * k / 8 + .39), y - .012, z + q * sin(TAU * k / 8 + .39)) for k in range(8)] if (i + j) % 2 else [(x, y - .012, z - q * 1.1), (x + q, y - .012, z), (x, y - .012, z + q * 1.1), (x - q, y - .012, z)], c)
def cerceve(m, yon, ox=0):
    x, y, r = {'N': (0, A, 0), 'E': (A, 0, -90), 'S': (0, -A, 180), 'W': (-A, 0, 90)}[yon]; return m.at(x + ox, y, 0, r)
def lambri(m, x0, x1, z0=0., z1=2.5):
    """Çini pano: altta mermer süpürgelik, üstte bordür ve yaldız silme."""
    y = -.02; m.poly([(x0, y, z0), (x1, y, z0), (x1, y, z1 - .22), (x0, y, z1 - .22)], 'cini', [(x0, z0), (x1, z0), (x1, z1 - .22), (x0, z1 - .22)]); m.poly([(x0, y, z1 - .22), (x1, y, z1 - .22), (x1, y, z1), (x0, y, z1)], 'bordur', [(x0, 0), (x1, 0), (x1, .22), (x0, .22)])
    m.box(x0, -.06, z1, x1, 0, z1 + .06, 'altin' if m.lod == 0 else 'mermer', alt=True)
    if z0 < .1: m.box(x0, -.045, 0, x1, 0, .14, 'mermer')
def oda(m, ops, ox, kapali=''):
    """Kubbeli kare oda: dört kemer duvarı, pandantif, kubbe. ops: {yön: [(x, Op...)]} x yerel."""
    n = 20 if m.lod == 0 else 10; arc = [(A + A * cos(pi * i / n), ZB + A * sin(pi * i / n)) for i in range(1, n)]
    for yon, L in ops.items():
        with cerceve(m, yon, ox):
            m.duvar((-A, 0), (A, 0), 0, ZB, 'badana', L, tepe=arc)
            k = 28 if m.lod == 0 else 10; r1, r2 = A - .46, A - .02
            for i in range(k):                    # kemer kuşağı
                a, b = pi * i / k, pi * (i + 1) / k; q = [(r2 * cos(a), -.07, ZB + r2 * sin(a)), (r2 * cos(b), -.07, ZB + r2 * sin(b)), (r1 * cos(b), -.07, ZB + r1 * sin(b)), (r1 * cos(a), -.07, ZB + r1 * sin(a))]; m.poly(q, 'bordur', [(a * A, .22), (b * A, .22), (b * A, 0), (a * A, 0)]); m.poly([(r1 * cos(a), -.07, ZB + r1 * sin(a)), (r1 * cos(b), -.07, ZB + r1 * sin(b)), (r1 * cos(b), 0, ZB + r1 * sin(b)), (r1 * cos(a), 0, ZB + r1 * sin(a))], 'altin')
            for s in (-1, 1): m.box(min(s * A, s * (A - .50)), -.12, ZB - .16, max(s * A, s * (A - .50)), 0, ZB, 'mermer', alt=True)
    with m.at(ox, 0):
        m.poly([(-A, -A, 0), (A, -A, 0), (A, A, 0), (-A, A, 0)], 'doseme'); pandantif(m); zt = ZB + A
        ic_torna(m, [(A, zt), (A - .10, zt + .03), (A - .10, zt + .13), (A, zt + .17)], 'altin', rep=60); H = 3.1; kk = 9 if m.lod == 0 else 5; pr = [(A * cos(pi / 2 * i / kk), zt + .17 + H * sin(pi / 2 * i / kk)) for i in range(kk)] ; ic_torna(m, pr, 'bezek', rep=24, vk=1.0)
        r, z = pr[-1]; ic_torna(m, [(r + .06, z - .02), (r * .55, z + (zt + .17 + H - z) * .72)], 'bezek2', rep=8, vk=.9); ic_torna(m, [(r * .55, z + (zt + .17 + H - z) * .72), (0, zt + .17 + H)], 'altin', rep=6); ic_torna(m, [(r + .08, z - .05), (r - .02, z - .01)], 'altin', rep=30)
def parmaklik(m, w, h, y, ara=.16):                # demir pencere parmaklığı
    n = round(w / ara); k = round(h / (ara * 1.25))
    for i in range(1, n): x = -w / 2 + w * i / n; m.box(x - .011, y - .011, 0, x + .011, y + .011, h, 'demir')
    for j in range(1, k): z = h * j / k; m.box(-w / 2, y - .012, z - .011, w / 2, y + .012, z + .011, 'demir', alt=True); [m.kutu(-w / 2 + w * i / n, y, z - .022, .044, .044, .044, 'demir', alt=True) for i in range(1, n) if m.lod == 0]
def altin_kafes(m, w, h, y, a=.105):
    """Yaldızlı çapraz kafes: iki yönde ince çıtalar."""
    t = .011
    for s in (-1, 1):
        c = -w / 2 - h
        while c < w / 2 + h:
            z0, z1 = 0., h; x0, x1 = (c, c + h) if s > 0 else (c + h, c)
            def kes(x0, z0, x1, z1):
                P = []
                for (xa, za, xb, zb) in ((x0, z0, x1, z1), (x1, z1, x0, z0)):
                    if abs(xa) > w / 2: q = (math.copysign(w / 2, xa) - xa) / (xb - xa); P.append((xa + (xb - xa) * q, za + (zb - za) * q, q))
                    else: P.append((xa, za, 0))
                return P
            p, q = kes(x0, z0, x1, z1)
            if p[2] + q[2] < .98:
                for yy, f in ((y - .008 * (s + 2), 1), (y + .008 * (s + 2), -1)): L = [(p[0] - t, yy, p[1]), (p[0] + t, yy, p[1]), (q[0] + t, yy, q[1]), (q[0] - t, yy, q[1])]; m.poly(L if f > 0 else L[::-1], 'altin')
                m.poly([(p[0] + t, y - .008 * (s + 2), p[1]), (p[0] + t, y + .008 * (s + 2), p[1]), (q[0] + t, y + .008 * (s + 2), q[1]), (q[0] + t, y - .008 * (s + 2), q[1])], 'altin')
            c += a
# ---------------------------------------------------------------- büyük parçalar
SOV = ('mermer', .17, .05); PW, PV, PH = 1.8, .62, 2.35
KE = dict(x=-1.3, v=1.05, w=4.6, h=3.7); GE = dict(x=3.05, w=1.2, h=2.35)     # doğu duvarında büyük kemer ve geçit (yerel x güneye)
KE_G = GE['x']
def defterler(m, x0, x1, y0, y1, z, R, ust):
    """Rafta yatık defterler."""
    x = x0
    while x < x1 - .16:
        w = R.uniform(.20, .30); w = min(w, x1 - x); q = z; k = R.randint(2, 6)
        for _ in range(k):
            h = R.uniform(.035, .07)
            if q + h > ust: break
            d = R.uniform(0, .05); M = R.choice(('cilt-al', 'cilt-al', 'cilt-ye', 'cilt-la', 'cilt')); m.box(x + .008, y0 + d, q, x + w - .008, y1, q + h, M); m.box(x + .016, y0 + d - .003, q + .007, x + w - .016, y0 + d + .02, q + h - .007, 'kagit'); q += h
        x += w + R.uniform(.0, .05)
def divan(m):
    pen = lambda x: Op(A + x, PV, PW, PH, 'basik', T, None, cerceve=SOV, basik=.14, denizlik=('mermer', .05, .06))
    oda(m, {'N': [Op(A, 2.86, 1.46, 1.62, 'dik', .34, None, cerceve=('altin', .11, .05), ic='mermer'), *[Op(A + s * 2.75, 1.05, .8, 1.25, 'sivri', .28, 'cini', cerceve=('mermer', .09, .035), ic='mermer') for s in (-1, 1)]],
            'E': [Op(A + KE['x'], KE['v'], KE['w'], KE['h'], 'sivri', T, None, cerceve=('mermer', .2, .06), ic='mermer'), Op(A + GE['x'], .0, GE['w'], GE['h'], 'sivri', T, None, cerceve=SOV, ic='mermer')],
            'S': [pen(-2.9), Op(A, 0, 1.75, 3.0, 'basik', T, None, cerceve=('mermer', .22, .07), basik=.16), pen(2.9)], 'W': [Op(A + s * 2.2, 1.05, 1.1, 1.3, 'sivri', .3, 'cini', cerceve=('mermer', .09, .035), ic='mermer') for s in (-1, 1)]}, 0)
    with cerceve(m, 'N'):
        for a, b in ((-A, -3.24), (-2.26, 2.26), (3.24, A)): lambri(m, a, b)
        for s in (-1, 1): lambri(m, s * 2.75 - .49, s * 2.75 + .49, 0, 1.02)
        for s in (-1, 1): lambri_ust(m, s * 2.75)
        with m.at(0, 0, 2.86): altin_kafes(m, 1.46, 1.62, .05) if m.lod < 2 else None
        m.box(-.95, -.16, 2.70, .95, 0, 2.80, 'mermer', alt=True); [m.box(s * .80 - .07, -.12, 2.56, s * .80 + .07, 0, 2.70, 'mermer', alt=True) for s in (-1, 1)]
        for x, h, k in ((-2.35, 1.7, 1), (2.35, 1.7, 2)):
            with m.at(x, 0, 5.0): revzen(m, 1.0, h, k)
        with m.at(0, 0, 5.35): revzen(m, 1.1, 1.75, 3)
    with cerceve(m, 'E'):
        lambri(m, -A, KE['x'] - KE['w'] / 2 - .22); lambri(m, KE['x'] + KE['w'] / 2 + .22, GE['x'] - .8); lambri(m, GE['x'] + .8, A); lambri(m, KE['x'] - KE['w'] / 2 - .2, KE['x'] + KE['w'] / 2 + .2, 0, .98); m.box(KE['x'] - KE['w'] / 2 - .02, -.09, 1.0, KE['x'] + KE['w'] / 2 + .02, T + .06, 1.08, 'mermer', alt=True)
        for x, h, k in ((0, 1.5, 4), (-2.0, 1.1, 5), (2.0, 1.1, 6)):
            with m.at(x, 0, 5.75 if x == 0 else 5.55): revzen(m, .95, h, k)
    with cerceve(m, 'W'):
        for a, b in ((-A, -2.85), (-1.55, 1.55), (2.85, A)): lambri(m, a, b)
        for s in (-1, 1): lambri(m, s * 2.2 - .65, s * 2.2 + .65, 0, 1.02); lambri_ust(m, s * 2.2, .65)
        for x, k in ((-2.2, 1), (0, 2), (2.2, 5)):
            with m.at(x, 0, 4.6 if x else 5.2): revzen(m, 1.1, 1.95, k)
    with cerceve(m, 'S'):
        for a, b in ((-A, -3.98), (-1.82, -1.12), (1.12, 1.82), (3.98, A)): lambri(m, a, b)
        for s in (-1, 1): lambri(m, s * 2.9 - 1.07, s * 2.9 + 1.07, 0, .54)
        for x, k in ((-2.2, 3), (0, 6), (2.2, 4)):
            with m.at(x, 0, 4.9 if x else 5.5): revzen(m, 1.1, 1.75, k)
        for s in (-1, 1):
            with m.at(s * 2.9, 0, PV): parmaklik(m, PW, PH, .55)
    m.poly([(-1.15, -A - T - .02, .003), (1.15, -A - T - .02, .003), (1.15, -A, .003), (-1.15, -A, .003)], 'mermer'); m.poly([(A, -KE_G - .8, .003), (A + T, -KE_G - .8, .003), (A + T, -KE_G + .8, .003), (A, -KE_G + .8, .003)], 'mermer')      # eşikler
    # kafesin arkasındaki köşk odası
    y0, y1, z0, z1 = A + .34, A + 2.0, 2.98, 5.0
    m.poly([(-1.5, y0, z0), (1.5, y0, z0), (1.5, y1, z0), (-1.5, y1, z0)], 'minder2'); m.duvar((-1.5, y1), (1.5, y1), z0, z1, 'bezek2'); m.duvar((-1.5, y0), (-1.5, y1), z0, z1, 'cini'); m.duvar((1.5, y1), (1.5, y0), z0, z1, 'cini'); m.poly([(-1.5, y1, z1), (1.5, y1, z1), (1.5, y0, z1), (-1.5, y0, z1)], 'direk'); m.duvar((1.5, y0), (-1.5, y0), z0, z1, 'badana', [Op(1.5, .02, 1.46, 1.5, 'dik', .02, None)])
    for s in (-1, 1): m.box(min(s * .82, s * .875), -A - T + .04, 0, max(s * .82, s * .875), -A - .02, 2.72, 'kapi', mat_ust='direk')     # kapı kanatları söveye yaslı
def lambri_ust(m, x, w=.49):                      # niş üstündeki çini kuşak
    m.poly([(x - w, -.02, 2.36), (x + w, -.02, 2.36), (x + w, -.02, 2.5), (x - w, -.02, 2.5)], 'bordur', [(x - w, 0), (x + w, 0), (x + w, .22), (x - w, .22)]); m.box(x - w, -.06, 2.5, x + w, 0, 2.56, 'altin' if m.lod == 0 else 'mermer', alt=True)
def katip_oda(m):
    pen = lambda x: Op(A + x, PV, PW, PH, 'basik', T, None, cerceve=SOV, basik=.14, denizlik=('mermer', .05, .06)); R = random.Random(7)
    oda(m, {'N': [Op(A + x, .75, 1.5, 1.75, 'basik', .42, 'dolap', cerceve=('ahsap', .10, .04), ic='dolap', basik=.12) for x in (-2.7, 0, 2.7)], 'E': [Op(A, 0, 1.3, 2.5, 'basik', .12, 'kapi', cerceve=SOV)], 'S': [pen(-2.3), pen(2.3)],
            'W': [Op(A - KE['x'], KE['v'], KE['w'], KE['h'], 'sivri', .02, None, cerceve=('mermer', .2, .06)), Op(A - GE['x'], .0, GE['w'], GE['h'], 'sivri', .02, None, cerceve=SOV)]}, X2)
    with cerceve(m, 'N', X2):
        for x in (-2.7, 0, 2.7):
            for k in range(4): z = .75 + .42 * k; m.box(x - .74, .03, z, x + .74, .40, z + .025, 'dolap', alt=True); defterler(m, x - .70, x + .70, .09, .38, z + .025, R, min(z + .40, 2.35)) if m.lod < 2 else None
        for x, h, k in ((-2.2, 1.6, 2), (0, 1.8, 4), (2.2, 1.6, 6)):
            with m.at(x, 0, 4.7 if x else 5.2): revzen(m, 1.05, h, k)
    with cerceve(m, 'S', X2):
        for s in (-1, 1):
            with m.at(s * 2.3, 0, PV): parmaklik(m, PW, PH, .55)
        for x, k in ((-1.5, 1), (1.5, 3)):
            with m.at(x, 0, 5.0): revzen(m, 1.1, 1.9, k)
    with cerceve(m, 'E', X2):
        for x, k in ((-2.0, 2), (0, 3), (2.0, 6)):
            with m.at(x, 0, 4.9 if x else 5.4): revzen(m, 1.05, 1.7, k)
    with cerceve(m, 'N', X2): m.box(-A, -.03, 0, A, 0, .62, 'pano', ust=False); m.box(-A, -.06, .62, A, 0, .69, 'direk', alt=True)
    with cerceve(m, 'E', X2): [m.box(a, -.03, 0, b, 0, 1.3, 'pano', ust=False) or m.box(a, -.06, 1.3, b, 0, 1.37, 'direk', alt=True) for a, b in ((-A, -.85), (.85, A))]
    with cerceve(m, 'W', X2): m.box(-A, -.03, 0, -3.85, 0, 1.0, 'pano'); m.box(-2.25, -.03, 0, A, 0, 1.0, 'pano'); m.box(1.3 - 2.3, -.09, 1.0, 1.3 + 2.3, .03, 1.08, 'mermer', alt=True)
def dis(m):
    """Cephe, revak, dış kütle, kule gövdesi ve avlu zemini."""
    x0, x1, ys = -A - T, X2 + A + T, -A - T; op = []
    for c, w, v, h, b in ((-2.9, PW, PV, PH, .14), (0, 1.75, 0, 3.0, .16), (2.9, PW, PV, PH, .14), (X2 - 2.3, PW, PV, PH, .14), (X2 + 2.3, PW, PV, PH, .14)): op.append(Op(c - x0, v, w, h, 'basik', .02, None, cerceve=('mermer', .24, .08), basik=b))
    m.duvar((x0 - .8, ys), (x1 + .8, ys), 0, 5.5, 'tas', [Op(o.u + .8, o.v, o.w, o.h, 'basik', .02, None, cerceve=o.cerceve, basik=o.basik) for o in op])
    for c in (0,): m.box(-1.2, ys - .06, 3.28, 1.2, ys, 3.95, 'cini'); m.box(-1.3, ys - .10, 3.95, 1.3, ys, 4.05, 'altin'); m.box(-1.3, ys - .10, 3.2, 1.3, ys, 3.28, 'altin', alt=True)
    XS = [-6.3 + 4.2 * i for i in range(6)]; yk = -9.3
    for i, x in enumerate(XS): m.sutun(x, yk, 0, 3.3, .44, 'baklava', ('mermer', 'bres', 'porfir')[i % 3], mat_baslik='mermer', mat_kaide='mermer')
    m.kemer_dizisi((XS[0], yk - .25), (XS[-1], yk - .25), 3.3, 5.5, 'mermer', 5, 3.6, 1.72, .5, 'sivri', kemer=('bordur', .22, .03)); m.box(XS[0] - .3, yk - .32, 5.42, XS[-1] + .3, yk + .32, 5.5, 'altin', alt=True)
    m.poly([(x0 - .8, ys, 5.48), (x1 + .8, ys, 5.48), (x1 + .8, yk - 1.7, 5.48), (x0 - .8, yk - 1.7, 5.48)], 'tavan'); [m.box(x - .09, yk + .25, 5.30, x + .09, ys, 5.48, 'altin' if 0 else 'direk', alt=True) for x in XS]
    m.box(x0 - .8, yk - 1.72, 5.5, x1 + .8, yk - 1.66, 5.72, 'altin'); m.poly([(x0 - .8, yk - 1.72, 5.72), (x1 + .8, yk - 1.72, 5.72), (x1 + .8, ys, 6.7), (x0 - .8, ys, 6.7)], 'kursun')
    m.box(x0 - .8, -10.1, -.32, x1 + .8, ys, 0, 'mermer', mat_ust='doseme'); m.box(-1.9, -10.75, -.32, 1.9, -10.1, -.16, 'mermer')
    # revakın iki ucu
    m.duvar((-6.6, ys), (-6.6, -10.0), 0, 5.5, 'tas', [Op(2.0, .0, 1.3, 2.5, 'basik', .15, 'kapi', cerceve=SOV)]) if 0 else m.duvar((-6.6, -10.0), (-6.6, ys), 0, 5.5, 'tas', [Op(2.2, .0, 1.3, 2.5, 'basik', .15, 'kapi', cerceve=SOV)]); m.duvar((15.9, ys), (15.9, -10.0), 0, 5.5, 'tas', [Op(2.2, .0, 1.3, 2.5, 'basik', .15, 'kapi', cerceve=SOV)])
    [m.box(a, -10.02, -.32, b, -9.98, 5.5, 'tas') for a, b in ((-6.9, -6.58), (15.88, 16.2))]
def avlu(m):
    """Uzaktan görülen dış kütle, kule ve avlu. Başlangıcı 130 m güneydedir: ışık haritasında içeriden yer çalmasın."""
    with m.at(0, 130): _avlu(m)
def _avlu(m):
    x0, x1, ys = -A - T, X2 + A + T, -A - T
    m.box(-30, -10.0, -.32, -6.85, 6, 7.6, 'tas', mat_ust='kursun'); m.box(16.15, -10.0, -.32, 44, 6, 8.4, 'tas', mat_ust='kursun')      # Harem yüzü ve Dış Hazine kütlesi
    for i in range(5): 
        with m.at(-9 - 4.2 * i, -10.0, 0): m.poly([(-.6, -.02, 2.2), (.6, -.02, 2.2), (.6, -.02, 4.0), (-.6, -.02, 4.0)], 'demir')
        with m.at(19 + 5.4 * i, -10.0, 0): m.poly([(-.7, -.02, 2.6), (.7, -.02, 2.6), (.7, -.02, 5.0), (-.7, -.02, 5.0)], 'demir')
    m.prizma([(x0, ys), (x1, ys), (x1, -ys), (x0, -ys)], 6.6, 8.3, 'tas', mat_ust='kursun')
    for ox in (0, X2): 
        with m.at(ox, 0): m.kubbe(A + .35, 8.3, 'kursun', 3.5, n=32, halka=7); m.alem(0, 0, 11.8, 1.3)
    m.box(-3.2, 5.6, 0, 3.2, 12.0, 21.0, 'tas'); m.piramit([(-3.6, 5.2), (3.6, 5.2), (3.6, 12.4), (-3.6, 12.4)], 21.0, 9.5, 'kursun')
    m.poly([(-90, -130, -.34), (100, -130, -.34), (100, -10.0, -.34), (-90, -10.0, -.34)], 'cimen')
    for a, b, c, d in ((-90, -14.4, 100, -10.0), (-2.0, -120, 2.0, -14.4), (-34, -16.6, -30, -120)): m.poly([(min(a, c), min(b, d), -.315), (max(a, c), min(b, d), -.315), (max(a, c), max(b, d), -.315), (min(a, c), max(b, d), -.315)], 'yol')
def mobilya(m):
    R = random.Random(9); D = 1.15
    with m.at(-A, A - D): sedir(m, 2 * A, D, R=R)
    with m.at(-A + D, -A + 1.3, 0, 90): sedir(m, 2 * A - 1.3 - D, D, sira=1, R=R)
    with m.at(A - D, A - D, 0, -90): sedir(m, 4.95, D, sira=2, R=R)
    # sadrazamın yeri: kabarık minder, altın saçaklı sırt yastığı
    minder(m, -.62, A - 1.08, .62, A - .12, .46, .09, 'minder2'); m.box(-.66, A - D - .004, .36, .66, A - D + .012, .46, 'altin')
    with m.at(0, A - .34, .55): yastik(m, 1.15, .62, .22, 'minder')
    with m.at(X2, 0):                             # kâtip odası: korkuluk hizasında ahşap seki, üstünde minderler
        x0, x1, y0, y1 = -A + .03, A - .07, -1.0, A - .08; m.box(x0, y0, 0, x1, y1, .40, 'pano', mat_ust='direk'); m.box(x0, y0 - .03, .34, x1, y0 + .05, .42, 'direk'); [m.box(x - .03, y0 - .02, 0, x + .03, y0, .34, 'direk') for x in (-4, -3, -2, -1, 0, 1, 2, 3, 4) if m.lod == 0]
        for i, (x, y) in enumerate(KAT): minder(m, x - X2 - .38, y - .36, x - X2 + .38, y + .36, .40, .06, ('minder', 'minder2', 'serit')[i % 3])
KAT = [(9.0, 3.35), (9.0, 2.05), (9.0, .75), (9.0, -.5), (11.5, 2.7), (11.5, 1.4), (11.5, .1)]
def halilar(m):
    def ser(x, y, w, h, r=0, z=.014):
        with m.at(x, y, 0, r): m.poly([(-w / 2, -h / 2, z), (w / 2, -h / 2, z), (w / 2, h / 2, z), (-w / 2, h / 2, z)], 'hali', [(0, 0), (4.4, 0), (4.4, 6.2), (0, 6.2)])
    ser(0, -.55, 5.2, 7.0); ser(X2, -2.8, 3.1, 6.4, 90)
def yazi(m):
    """Kâtibin önündeki alçak yazı çekmecesi: kâğıt, divit, kalemler, rıh hokkası. Yazan −Y'de oturur, +Y'ye bakar."""
    m.box(-.36, -.21, .05, .36, .21, .30, 'dolap', alt=True); m.box(-.39, -.24, .30, .39, .24, .33, 'direk', alt=True); [m.kutu(x, y, 0, .05, .05, .05, 'direk') for x in (-.32, .32) for y in (-.17, .17)]
    for s in (-1, 1): m.box(s * .17 - .13, .211, .10, s * .17 + .13, .222, .25, 'altin')
    q = lambda x0, y0, x1, y1, z, mt, r=0: _kag(m, x0, y0, x1, y1, z, mt, r)
    q(-.17, -.19, .13, .17, .334, 'keten', 6); q(-.10, -.20, .16, .10, .338, 'kagit', -8)
    if m.lod == 0:
        for i in range(8): z = .3405; t = .05 - .03 * i; q(-.06, t, .11, t + .006, z, 'murekkep', -8)
        for i in range(5): z = .3365; t = .15 - .012 * i; q(-.13, t, .07, t + .003, z, 'murekkep', 6)
    m.boru([(.24, -.14, .352), (.24, .10, .352)], .017, 'altin', 6, uc=True); m.torna([(0, 0)], 4, 'altin') if 0 else None
    with m.at(.24, .14, .333): m.torna([(.028, 0), (.032, .02), (.026, .045), (.016, .05)], 9, 'altin', sade=.004)
    with m.at(-.28, .12, .333): m.torna([(.03, 0), (.038, .025), (.030, .055), (.034, .06), (.0, .05)], 9, 'cini', sade=.004)
def _kag(m, x0, y0, x1, y1, z, mt, r):
    a = radians(r); m.poly([(x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))], mt)
def yigin(m):
    """Yerde defter yığını, atlas keseler ve rulolar."""
    R = random.Random(4); defterler(m, -.42, .18, -.16, .16, .0, R, .5)
    for x, y, r, mt in ((.34, -.02, .10, 'bez-k'), (.30, .20, .085, 'bez-y'), (.50, .12, .09, 'bez-k')):
        with m.at(x, y): m.torna([(r * .6, 0), (r, r * .5), (r * .95, r * 1.1), (r * .4, r * 1.75), (r * .28, r * 1.95), (r * .5, r * 2.35), (0, r * 2.2)], 10, mt, sade=.01)
    for i in range(4): m.boru([(-.36, -.30 - .055 * i, .025 + .0 * i), (-.02, -.27 - .055 * i, .025)], .022, 'keten', 7, uc=True)
def avize(m):
    """Pirinç halka, cam kandiller; askı noktası z = 0."""
    m.boru([(0, 0, 0), (0, 0, -3.4)], .012, 'demir', 5); r = .78; zz = -4.3
    for k in range(6): a = k * pi / 3; m.boru([(0, 0, -3.4), (r * cos(a), r * sin(a), zz)], .006, 'demir', 4)
    n = m.seg(36); m.boru([(r * cos(TAU * i / n), r * sin(TAU * i / n), zz) for i in range(n + 1)], .020, 'altin', 6); m.torna([(0, zz - .16), (.06, zz - .12), (.09, zz - .03), (.06, zz + .06), (.02, zz + .12), (0, zz + .13)], 12, 'altin', sade=.01); m.boru([(0, 0, -3.4), (0, 0, zz + .1)], .006, 'demir', 4)
    for k in range(12):
        a = k * pi / 6
        with m.at(r * cos(a), r * sin(a), zz - .10): m.torna([(.012, -.07), (.030, -.03), (.040, .02), (.032, .06), (.046, .10), (.042, .10)], 8, 'cam', sade=.004)
def asa_g(m):                                     # çavuşbaşı ve kapıcılar kethüdasının gümüş asası; tutulan yer z = 0
    m.boru([(0, 0, -.92), (0, 0, .62)], .014, 'cevher', 7, uc=True); m.torna([(.014, .60), (.046, .635), (.058, .69), (.046, .745), (.014, .78), (0, .785)], 10, 'cevher', sade=.001); [m.torna([(.014, z), (.022, z + .012), (.014, z + .024)], 8, 'altin', sade=.004) for z in (-.5, -.1, .3)]
def arzuhal(m):                                   # elde sunulan dilekçe: bükülü uzun kâğıt
    P = [(-.055, .012), (-.02, .0), (.02, .0), (.055, .012)]
    for (a, e), (b, f) in zip(P, P[1:]): q = [(a, e, -.10), (b, f, -.10), (b, f - .02, .15), (a, e - .02, .15)]; m.poly(q, 'keten'); m.poly([(x, y + .002, z) for x, y, z in q][::-1], 'keten')
    if m.lod == 0:
        for k in range(7): z = .12 - .026 * k; m.poly([(-.04, -.0035 - (z + .1) * .08, z), (.04, -.0035 - (z + .1) * .08, z), (.04, -.0035 - (z + .1) * .08, z + .005), (-.04, -.0035 - (z + .1) * .08, z + .005)], 'murekkep')
def defter_el(m): m.box(-.13, -.10, -.02, .13, .10, .0, 'cilt-al', alt=True); m.box(-.12, -.09, .0, .12, .09, .035, 'kagit'); m.box(-.13, -.10, .035, .13, .10, .045, 'cilt-al', alt=True); m.box(-.11, -.08, .045, .11, .08, .085, 'cilt-ye')
def lale(m):                                      # niş vazosu
    m.torna([(.05, 0), (.06, .02), (.10, .10), (.085, .18), (.04, .25), (.05, .30), (.043, .30)], 12, 'cini', uvr=.05, sade=.01)
    if m.lod == 0:
        for i in range(5): a = i * 1.26; x, y = .07 * cos(a), .05 * sin(a); m.boru([(0, 0, .28), (x * .5, y * .5, .42), (x, y, .52 + .03 * (i % 2))], .004, 'bez-y', 3); m.torna([(0, 0)], 3, 'bez-k') if 0 else None; _l(m, x, y, .52 + .03 * (i % 2))
def _l(m, x, y, z):
    with m.at(x, y, z): m.torna([(.004, 0), (.022, .02), (.02, .05), (.004, .08)], 6, 'bez-k', sade=.002)
def kavuk(m):                                     # mücevveze: ak tülbent sarılı uzun başlık, al tepelik, sırma şerit
    n = m.seg(28, 12); P = [(.088, 0), (.100, .012), (.104, .05), (.101, .10), (.097, .16), (.096, .215), (.090, .232)]
    for k, (p, q) in enumerate(zip(P, P[1:])):
        for i in range(n): f = lambda i, r, z: (lambda a: ((r * (1 + .012 * cos(9 * a + z * 26))) * cos(a), (r * (1 + .012 * cos(9 * a + z * 26))) * 1.06 * sin(a), z + .008 * sin(a + 1)))(TAU * i / n); m.poly([f(i, *p), f(i + 1, *p), f(i + 1, *q), f(i, *q)], 'tulbent', [(i / n * .6, p[1]), ((i + 1) / n * .6, p[1]), ((i + 1) / n * .6, q[1]), (i / n * .6, q[1])])
    m.torna([(.090, .232), (.080, .250), (.045, .262), (0, .265)], n, 'cilt-al', sade=.002); m.box(-.012, -.112, .03, .012, -.100, .235, 'altin', alt=True) if m.lod == 0 else None
G = lambda p, h, a=60: {'ic': (p, h, a)}
ISIK = {'cam-mavi': ([.06, .20, .95], 1.5), 'cam-kir': ([.85, .05, .035], 1.4), 'cam-sari': ([1., .50, .08], 1.5), 'cam-yes': ([.04, .55, .20], 1.2), 'cam-ak': ([.9, .92, .85], 1.3)}
def isikli(f, tablo):                             # GLB'nin JSON'una ışıma yazar (yöntem: suleymaniye-ic)
    import json, struct
    b_ = f.read_bytes(); n = struct.unpack('<I', b_[12:16])[0]; j = json.loads(b_[20:20 + n]); de = 0
    for m in j['materials']:
        ad = m['name'].split('.')[0]
        if ad in tablo: m['emissiveFactor'] = tablo[ad][0]; m['extensions'] = {'KHR_materials_emissive_strength': {'emissiveStrength': tablo[ad][1]}}; de = 1
    if not de: return
    j['extensionsUsed'] = sorted({*j.get('extensionsUsed', []), 'KHR_materials_emissive_strength'}); y = json.dumps(j, separators=(',', ':')).encode(); y += b' ' * (-len(y) % 4); g = b_[20 + n:]; f.write_bytes(struct.pack('<III', 0x46546C67, 2, 20 + len(y) + len(g)) + struct.pack('<II', len(y), 0x4E4F534A) + y + g)
B = (40000, 20000, 12000); K = (6000, 4000, 3000)
uret(__file__, [dict(id=i, ad=f'Kubbealtı, {a}', kur=bas(f), butce=b, gorus=g) for i, a, f, b, g in (
    ('divan', 'divan odası', divan, B, G((-3.0, -3.0, 1.75), (1.4, 3.2, 2.3), 70)), ('katip', 'kâtipler odası', katip_oda, B, G((X2 - 2.5, -3.0, 1.75), (X2 + .6, 3, 1.8), 70)), ('dis', 'revak ve avlu', dis, B, G((2.6, -9.0, 1.7), (-2.2, -6.4, 2.2), 70)),
    ('avlu', 'avlu ve kule', avlu, B, None), ('mobilya', 'sedirler', mobilya, B, G((-2.2, -3.4, 1.9), (1, 3, .6), 70)), ('hali', 'halılar', halilar, K, None), ('yazi', 'yazı çekmecesi', yazi, K, G((.5, -.9, 1.0), (0, 0, .2), 45)), ('yigin', 'defterler', yigin, K, G((.3, -1.2, .9), (0, 0, .2), 50)), ('avize', 'avize', avize, K, None),
    ('asa', 'gümüş asa', asa_g, K, None), ('arzuhal', 'arzuhal', arzuhal, K, None), ('defter-el', 'elde defterler', defter_el, K, None), ('lale', 'çini vazo', lale, K, None), ('kavuk', 'mücevveze', kavuk, K, G((.25, -.7, .3), (0, 0, .12), 40)))])
if '--hizli' not in sys.argv:
    for f in Path(__file__).resolve().parent.glob('*.glb'): isikli(f, ISIK)
