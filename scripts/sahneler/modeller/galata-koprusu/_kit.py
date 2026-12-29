"""Dersaadet 1890 ortak parçaları: Osmanlı kubbesi, revak, taç kapı, pencere düzeni, şadırvan, minare, türbe.

    from _kit import *      (build.py başındaki yol satırı dönem klasörünü de ekler)
    def kur(m): m.over = osmanli(tas='#B8AE98'); ...

Bütün parçalar lod'a göre sadeleşir; ölçüler metre. Yüzler bütçe için elden geldiğince tek parça örülür.
"""
import math
from math import cos, sin, pi, radians, hypot, atan2, sqrt
from ist3d import *
from mathutils import Vector

# ---------------------------------------------------------------- malzeme
def boz12(renk, k=.54, d=.95):
    """V12: açık gri küfeki. Verilen bej taşı doğrusal ışıkta k ile koyar, doygunluğunun d kadarını bırakır; öğle güneşinde alçı beyazına patlamaz."""
    c = [((v / 12.92) if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in (int(renk[i:i + 2], 16) / 255 for i in (1, 3, 5))]; l = .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; q = [k * (l + (v - l) * d) for v in c]
    return '#%02X%02X%02X' % tuple(round(255 * (v * 12.92 if v <= .0031308 else 1.055 * v ** (1 / 2.4) - .055)) for v in q)
def osmanli(tas='#B8AE98', kemer=('#C6BCA8', '#A4705E'), revzen='#A79E8C', kursun='#8E9497', boz=True, **ek):
    """Klasik cami paleti (takma adlar). ek: üstüne yazılan/eklenen takma adlar."""
    if boz: tas, kemer, revzen, kursun = boz12(tas), (boz12(kemer[0], .64), kemer[1]), '#6F6B63', '#7B7B7D' if kursun == '#8E9497' else kursun
    d = {'k-tabla': ('k-tabla', dict(renk='#5A4231')), 'tas': ('kesme-tas-osmanli', dict(tas=tas)), 'soven': ('mermer-beyaz', dict(renk=boz12('#CFC8B8', .66, 1.) if boz else '#CFC8B8')), 'kursun': ('kursun', dict(renk=kursun)),
         'kemer2': ('kesme-tas-osmanli', dict(siralar=[(.4, 'tas'), (.4, 'tugla')] * 5, tas=kemer[0], tugla=kemer[1], tugla_boy=3., uzun=(2., 3.), derz=.008, jitter=.04)),
         'revzen': ('p-osmanli', dict(cerceve=revzen, cam='#25282A', nx=7, ny=13)), 'lokma': ('p-cam-4', dict(cerceve='#57524A', cam='#1B1D1E', nx=5, ny=8, kalin=.09)),
         'korkuluk': ('p-cam', dict(cerceve=tas, cam='#3A3A36', nx=8, ny=1, kalin=.55)), 'sutun': ('mermer-beyaz', dict(renk='#CBC5B6', guc=.45)), 'granit-s': ('granit', dict(renk='#8F8880')),
         'zemin-m': ('mermer-doseme', dict(renk='#CFC8B9')), 'tavan': ('siva-kirec', dict(renk='#D8CEB8'))}
    d.update(ek); return d

# ---------------------------------------------------------------- açıklıklar
SEV = [0]
AZ = [0]     # tutumlu düzey: 1 → aynı biçim, daha az dilim (büyük camiler 40.000/1.000 sınırına bununla iner)
def basla(m, over=None, izgara=12):
    """kur(m) başında çağrılır: palet + sadeleştirme düzeyi."""
    m.over = over or osmanli(); m.over.setdefault('kitabe', ('siva', dict(renk='#48544A', leke=.03))); m.over.setdefault('sebeke', ('kafes', dict(renk='#C9C2B1', cam='#57544C', n=5)))
    m.over.setdefault('ahsap-boya', ('ahsap-boyali', dict(renk='#6A5644'))); m.izgara = izgara if m.lod == 0 else 0; SEV[0] = m.lod; AZ[0] = 0
class O(Op):
    """Bütçeli açıklık: kemer en çok nmax dilim; çerçeve/kemer çıkıntısı DUZ verilirse yalnız yüzey (yanaksız)."""
    def __init__(s, *a, nmax=6, **k): super().__init__(*a, **k); s.nmax = nmax
    def yay(s, w, h, n): return super().yay(w, h, min(n, (min(4, s.nmax) if AZ[0] and w < 1.9 else s.nmax) if SEV[0] == 0 else 2))
DUZ = .012
def pen_alt(u, v, w=1.25, h=2.1, alin=True, sov='soven', dolgu='lokma', duvar='tas', derin=.32, cik=True):
    """Alt sıra pencere: mermer söve, lokma demir; üstünde sivri kör alınlık."""
    o = [O(u, v, w, h, 'dik', derin=derin, dolgu=dolgu, cerceve=(sov, .19, .04 if cik and not AZ[0] else DUZ), uzakta=False)]
    if alin and SEV[0] == 0: o.append(O(u, v + h + .34, w * 1.22, w * .80, 'sivri', derin=.09, dolgu=duvar, kemer=(sov, .17, DUZ), nmax=4))
    return o
def pen_ust(u, v, w=1.2, h=2.4, kemer='soven', en=.16, derin=.28, uzakta=False, nmax=6):
    """Üst sıra pencere: sivri kemerli alçı revzen."""
    return O(u, v, w, h, 'sivri', derin=derin, dolgu='revzen', kemer=(kemer, en, DUZ) if kemer else None, uzakta=uzakta, nmax=nmax)
class Muk(Op):
    """Mukarnaslı niş ağzı: dik ayak + kademeli üçgen tepe. h toplam, ust: üçgen boyu, kat: kademe."""
    def __init__(s, u, v, w, h, ust, kat=6, derin=.02): super().__init__(u, v, w, h, 'dik', derin=derin, dolgu=None); s.ust = ust; s.kat = kat
    def yay(s, w, h, n):
        a = w / 2; k = s.kat; z0 = h - s.ust; r = []
        for j in range(k): x = a * (1 - j / k) if j else a; r += [(x, z0 + s.ust * j / k), (x, z0 + s.ust * (j + 1) / k)]
        r = [(a, 0)] + r[1:]
        return [(-a, 0)] + r + [(-x, z) for x, z in r[:0:-1]]

# ---------------------------------------------------------------- küçük parçalar
def alem(m, x, y, z, h, mat='yaldiz'):
    """Hafif alem (~70 üçgen). Büyük kubbede m.alem kullan."""
    if m.lod == 2: return
    with m.at(x, y, z):
        p = [(.05, -.1), (.13, .18), (.035, .32), (.09, .42), (0, .72)] if m.lod == 0 else [(.08, -.1), (0, .7)]
        o = m.lod; m.lod = 0; m.torna([(r * h, a * h) for r, a in p], 5 if o == 0 else 4, mat); m.lod = o
        if o or AZ[0] and h < 2.2: return
        n = 5; R = .15 * h; A = [radians(-230 + 280 * i / n) for i in range(n + 1)]; O = [(R * cos(a), .84 * h + R * sin(a)) for a in A]; I = [((R - .05 * h * sin(pi * i / n)) * cos(a), .84 * h + (R - .05 * h * sin(pi * i / n)) * sin(a)) for i, a in enumerate(A)]
        for i in range(n):
            q = [O[i], O[i + 1], I[i + 1], I[i]]; m.poly([(a, -.015 * h, b) for a, b in q], mat); m.poly([(a, .015 * h, b) for a, b in q[::-1]], mat)
def kubbecik(m, x, y, z, r, hk=.5, yuk=None, mat='kursun', kas='tas', alem_h=0., n=12, sekiz=True, rk=1.06, halka=3):
    """Küçük kubbe: sekizgen kasnak + kurşun kubbe. z: kasnak altı."""
    yuk = yuk or r * .72
    with m.at(x, y, z):
        if m.lod == 2:
            if r < 1.8 or AZ[0] and r < 2.3: return
            m.torna([(r * 1.02, 0), (r * .8, hk + yuk * .6), (0, hk + yuk)] if r > 3.4 else [(r * 1.05, 0), (0, (hk + yuk) * 1.1)], (5 if AZ[0] else 6) if r > 3.4 else 4 - AZ[0], mat, en_az=(5 if AZ[0] else 6) if r > 3.4 else 4 - AZ[0]); return
        if hk > 0:
            if m.lod == 1:
                if hk > .5: m.prizma(cokgen(r * rk, 6), 0, hk, kas, ust=False)
            elif sekiz: m.prizma(cokgen(r * rk, 8), 0, hk, kas, ust=True, mat_ust=mat)
            else: m.torna([(r * rk, 0), (r * rk, hk), (r * .97, hk + .02)], n, kas)
        if m.lod == 0 and hk > .5: m.silme(cokgen(r * rk, 8) if sekiz else daire(r * rk, n), hk - .16, [(0, 0), (.10, .10), (.10, .17), (-.05, .2)], kas)
        n = min(n, 10) if AZ[0] and r < 3.2 else n; k = (halka if m.lod == 0 else 2); nn = n if m.lod == 0 else 8 if r > 2 else 6; o = m.lod; m.lod = 0
        Rs = (r * r + yuk * yuk) / (2 * yuk); t0 = math.asin(min(1, r / Rs)); t0 = pi - t0 if yuk > r else t0
        pr = [(Rs * sin(t0 * (1 - i / k)), hk + yuk - Rs + Rs * cos(t0 * (1 - i / k))) for i in range(k + 1)]; pr[-1] = (0, hk + yuk)
        if o == 1 and hk <= .5: pr[0] = (r, 0)
        m.torna(pr, nn, mat); m.lod = o
        if alem_h: alem(m, 0, 0, hk + yuk - .02, alem_h)
def sutun(m, x, y, z, h, d, mat='sutun', bas='soven', tip='mukarnas', n=9, kaide=True):
    """Bütçeli Osmanlı sütunu (~130 üçgen): tunç bilezikli kaide, gövde, mukarnas/baklava başlık, tabla."""
    r = d / 2; n = min(n, 8) if AZ[0] else n
    with m.at(x, y, z):
        if m.lod == 2: return
        if m.lod == 1:
            m.box(-r * .8, -r * .8, 0, r * .8, r * .8, h, mat, ust=False); return
        hk = d * .45 if kaide else 0.; hb = d * (.95 if tip == 'mukarnas' else .7)
        if kaide:
            m.kutu(0, 0, 0, d * 1.4, d * 1.4, d * .16, bas); m.torna([(r * 1.34, d * .16), (r * 1.30, d * .28), (r * 1.02, d * .45)] if not AZ[0] else [(r * 1.36, d * .16), (r * 1.02, d * .45)], n, bas)
        m.torna([(r, hk), (r * .88, h - hb)], n, mat); zc = h - hb; rt = r * .88; a = r * 1.42; k = 8
        A = lambda R, o, zz: [(max(-a, min(a, R * cos(TAU * (i + o) / k))), max(-a, min(a, R * sin(TAU * (i + o) / k))), zz) for i in range(k)]
        prev = A(rt * 1.05, 0, zc); kat = [(rt * 1.28, .5, .34), (a * 1.25, 0, .72)] if tip == 'mukarnas' else [(a * 1.22, .5, .68)]
        for R, o, t in kat:
            cur = A(R, o, zc + hb * t)
            for i in range(k):
                j = (i + 1) % k
                if o: m.poly([prev[i], prev[j], cur[i]], bas); m.poly([prev[j], cur[j], cur[i]], bas)
                else: m.poly([prev[i], cur[j], cur[i]], bas); m.poly([prev[i], prev[j], cur[j]], bas)
            prev = cur
        m.kutu(0, 0, zc + hb * kat[-1][2], a * 2, a * 2, hb * (1 - kat[-1][2]), bas, ust=False, alt=True)
TAU = 2 * pi
def yay_nokta(tip, w, n, yuk=None):
    """Kemer eğrisi sağdan sola [(x, z)] (z: üzengiden). yuk verilirse o yüksekliğe ölçeklenir."""
    o = Op(0, 0, w, 0, tip); a = w / 2
    P = [p for p in o.yay(w, 0, n)]
    if yuk: t = max(z for _, z in P); P = [(x, z * yuk / t) for x, z in P]
    return P
def kemerli(m, p0, p1, zu, z1, mat, n, w=None, tip='sivri', yuk=None, kalin=.8, kemer='kemer2', en=.4, seg=12, arka=True, ic=None, acikliklar=None, uc=(0, 0)):
    """Sütunların üstündeki kemerli yüz: zu üzengi, z1 üst kot. p0→p1 dışarıdan bakınca soldan sağa. n göz (ya da acikliklar=[(merkez_u, en)...]).
    Kemer halkası yüzeyle aynı düzlemde örülür (çakışma yok). Göz arası ayak altı da kapanır."""
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L; nx, ny = ty, -tx
    f = lambda u, z, d=0.: (p0[0] + tx * u - nx * d, p0[1] + ty * u - ny * d, z)
    A = acikliklar or [(L * (i + .5) / n, w or L / n * .84) for i in range(n)]
    if m.lod == 2:
        m.poly([f(0, zu), f(L, zu), f(L, z1), f(0, z1)], mat); return
    s = {0: min(seg, 8) if AZ[0] else seg, 1: 4 if A[0][1] > 3 else 2}[m.lod]; ic = ic or kemer; ub = uc[0]; arka = arka and m.lod == 0
    for k, (c, ww) in enumerate(A):
        P = yay_nokta(tip, ww, s, yuk); P = [(c + x, zu + z) for x, z in P[::-1]]      # soldan sağa
        ue = (c + ww / 2 + (A[k + 1][0] - A[k + 1][1] / 2 if k + 1 < len(A) else L - uc[1])) / 2 if k + 1 < len(A) else L - uc[1]
        if en and m.lod == 0:
            t = max(z for _, z in P) - zu; q = (ww / 2 + en) / (ww / 2); Q = [(c + (x - c) * q, zu + (z - zu) * (t + en) / t) for x, z in P]
        else: Q = P
        sl = 0.
        for i in range(len(P) - 1):
            a, b, B, C = P[i], P[i + 1], Q[i + 1], Q[i]; l = hypot(C[0] - B[0], C[1] - B[1])
            if Q is not P: m.poly([f(*a), f(*b), f(*B), f(*C)], kemer, [(0, sl), (0, sl + l), (en, sl + l), (en, sl)])
            m.poly([f(*C), f(*B), f(B[0], z1), f(C[0], z1)], mat, [C, B, (B[0], z1), (C[0], z1)])
            m.poly([f(*b), f(*a), f(*a, kalin), f(*b, kalin)], ic, [(0, sl + l), (0, sl), (kalin, sl), (kalin, sl + l)])
            if arka: m.poly([f(*b, kalin), f(*a, kalin), f(a[0], z1, kalin), f(b[0], z1, kalin)], mat, [(-b[0], b[1]), (-a[0], a[1]), (-a[0], z1), (-b[0], z1)])
            sl += l
        for x0, x1, xi in ((ub, Q[0][0], P[0][0]), (Q[-1][0], ue, None)):
            if x1 - x0 > .005:
                m.poly([f(x0, zu), f(x1, zu), f(x1, z1), f(x0, z1)], mat, [(x0, zu), (x1, zu), (x1, z1), (x0, z1)])
        for x0, x1 in ((ub, P[0][0]), (P[-1][0], ue)):
            if x1 - x0 > .005:
                if arka: m.poly([f(x1, zu, kalin), f(x0, zu, kalin), f(x0, z1, kalin), f(x1, z1, kalin)], mat, [(-x1, zu), (-x0, zu), (-x0, z1), (-x1, z1)])
                m.poly([f(x0, zu, kalin), f(x1, zu, kalin), f(x1, zu), f(x0, zu)], ic)
        ub = ue
def korkuluk(m, p0, p1, z, h=1., t=.28, mat='korkuluk', kap='tas', adim=4., arka=True):
    """Taş şebekeli korkuluk: dokulu yüz + harpuşta."""
    if m.lod == 2: return
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); rot = math.degrees(atan2(p1[1] - p0[1], p1[0] - p0[0])); k = L / adim; hh = h - .16 if m.lod == 0 else h
    with m.at(p0[0], p0[1], z, rot):
        U = [(0, 0), (k, 0), (k, 1), (0, 1)]; m.poly([(0, 0, 0), (L, 0, 0), (L, 0, hh), (0, 0, hh)], mat, U)
        if arka: m.poly([(L, t, 0), (0, t, 0), (0, t, hh), (L, t, hh)], mat, U)
        if m.lod == 0: m.box(0, -.05, hh, L, t + .05, h, kap)
        else: m.poly([(0, 0, h), (L, 0, h), (L, t, h), (0, t, h)], kap)
def korkuluk_yol(m, xy, z, h=1., kapali=True, **k):
    n = len(xy)
    for i in range(n if kapali else n - 1): korkuluk(m, xy[i], xy[(i + 1) % n], z, h, **k)
def kutle(m, xy, z0, z1, mat='tas', cati='kursun', ops=None, silme=.35, silme_mat=None, **k):
    """Duvarlı kütle: açıklıklı çevre, üstte silme ve kurşun dam."""
    m.cevre(xy, z0, z1, mat, ops, **k)
    if silme:
        m.silme(xy, z1 - silme * .9, [(0, 0), (silme * .5, silme * .45), (silme * .55, silme * .7), (silme, silme * .85), (silme, silme * 1.1), (0, silme * 1.3)], silme_mat or mat)
        z1 = z1 + (silme * .4 if m.lod < 2 else 0)
    m.fill([(*p, z1) for p in xy], cati); return z1
def payanda_kademe(m, x0, x1, y0, y1, Z, mat='tas', ust='kursun', eksen='x'):
    """Kademeli payanda kütlesi: Z = [(baş, son, kot)...] eksen boyunca kademeler; her biri z0'dan başlar."""
    for a, b, zt, z0 in (Z if m.lod < 2 else Z[:1]):
        if eksen == 'x': m.box(a, y0, z0, b, y1, zt, mat, mat_ust=ust)
        else: m.box(x0, a, z0, x1, b, zt, mat, mat_ust=ust)
        if m.lod == 0:
            q = dikd(a, y0, b, y1) if eksen == 'x' else dikd(x0, a, x1, b); m.silme(q, zt - .18, [(0, 0), (.14, .1), (.14, .22), (-.02, .24)], mat)
def kasnak(m, R, z, h, npen, pw, ph, mat='tas', a0=0, a1=360, vp=None, payanda=0., pay_en=.6, silme=.4, dolgu='revzen', kemer=None, pay_ek=0., duz=False, nmax=4):
    """Pencereli kasnak: her yüzde bir pencere; payanda>0 ise yüz aralarında radyal payandalar. Silme üst kotunu döndürür."""
    L = R * radians(a1 - a0); vp = (h - ph) * .4 if vp is None else vp
    if m.lod == 2: m.torna([(R, z), (R, z + h)], 6, mat, a0, a1, en_az=max(3, int(8 * (a1 - a0) / 360)))
    else:
        ops = [O(L * (i + .5) / npen, vp, pw, ph, 'sivri', derin=.35, dolgu=dolgu, kemer=(kemer, .16, DUZ) if kemer else None, nmax=nmax) for i in range(npen)]
        o = m.izgara; m.izgara = 0
        if m.lod == 1 or duz or AZ[0] and a1 - a0 < 200:                # orta: düz silindir + çıkartma pencereler
            n = npen if m.lod == 0 else max(6, npen // 2); o2 = m.lod; m.lod = 0; m.torna([(R, z), (R, z + h)], n, mat, a0, a1); m.lod = o2
            for i in range(0, npen, 1 if m.lod == 0 else 2):
                a = radians(a0 + (a1 - a0) * (i + .5) / npen)
                rr = R * cos(pi / n * (a1 - a0) / 360) if m.lod == 0 else R; rr += .03
                with m.at(cos(a) * rr, sin(a) * rr, z + vp, math.degrees(a)): m.poly([(0, -pw / 2, 0), (0, pw / 2, 0), (0, pw / 2, ph * .8), (0, 0, ph), (0, -pw / 2, ph * .8)], dolgu, [(0, 0), (1, 0), (1, .8), (.5, 1), (0, .8)])
        else: m.dilim(R, z, z + h, mat, ops, a0, a1, n=npen)
        m.izgara = o
    if silme and m.lod < 2:
        m.torna([(R, z + h - silme * .5), (R + silme * .9, z + h), (R + silme, z + h + silme * .3), (R - .1, z + h + silme * .75)] if m.lod == 0 and silme >= .3 and not AZ[0] else [(R + silme, z + h), (R - .1, z + h + silme * .7)], npen if npen > 11 else 16, mat, a0, a1, en_az=8)
    if payanda and m.lod == 0:
        tam = a1 - a0 > 359; n = npen if tam else npen + 1
        for i in range(n):
            a = a0 + (a1 - a0) * i / npen
            if not tam and i in (0, npen): continue
            with m.at(rot=a):
                r0 = R * cos(pi / npen * (a1 - a0) / 360) - .05; r1 = R + payanda; w = pay_en / 2; zt = z + h + silme * .3; zi = zt + payanda * .7 + pay_ek
                m.poly([(r1, -w, z), (r1, w, z), (r1, w, zt), (r1, -w, zt)], mat); m.poly([(r1, w, z), (r0, w, z), (r0, w, zi), (r1, w, zt)], mat); m.poly([(r0, -w, z), (r1, -w, z), (r1, -w, zt), (r0, -w, zi)], mat); m.poly([(r1, -w, zt), (r1, w, zt), (r0, w, zi), (r0, -w, zi)], 'kursun')
    return z + h + (silme * .5 if m.lod < 2 else 0)
def kubbe_k(m, R, z, yuk, n=40, halka=8, alem_h=0, a0=0, a1=360, dilimli=0, mat='kursun'):
    if m.lod:
        fr = (a1 - a0) / 360; k = 3 if m.lod == 1 else 1 if AZ[0] and (fr < .9 and R < 5.6 or R < 3) else 2; nn = max(4 if fr < .9 else 6, int(n * fr / (2.2 if m.lod == 1 else 5))); o = m.lod
        Rs = (R * R + yuk * yuk) / (2 * yuk); t0 = math.asin(min(1, R / Rs)); t0 = pi - t0 if yuk > R else t0; pr = [(Rs * sin(t0 * (1 - i / k)), z + yuk - Rs + Rs * cos(t0 * (1 - i / k))) for i in range(k)] + [(0, z + yuk)]
        m.lod = 0; m.torna(pr, nn, mat, a0, a1, uvr=R); m.lod = o
    else: m.kubbe(R, z, mat, yuk, n=int(n * (.8 if AZ[0] else 1) + .5), halka=halka - (1 if AZ[0] and halka > 4 else 0), a0=a0, a1=a1, dilimli=dilimli)
    if alem_h: m.alem(0, 0, z + yuk - .1, alem_h) if alem_h > 2.5 else alem(m, 0, 0, z + yuk - .05, alem_h)
def agirlik_kulesi(m, x, y, z0, z1, R, yuk=None, dilimli=12, alem_h=1.6, pencere=True, n=8, mat='tas'):
    """Sekizgen ağırlık kulesi, dilimli kubbecik."""
    n = n if m.lod < 2 else 4
    yuk = yuk or R * .85
    with m.at(x, y):
        P = cokgen(R, n)
        m.prizma(P, z0, z1, mat, ust=m.lod > 0)
        if m.lod == 0 and pencere:
            for i in range(0, n, 2):
                with m.at(rot=-90 + 360 / n * i): m.poly([(R + .03, -.35, z1 - 2.3), (R + .03, .35, z1 - 2.3), (R + .03, .35, z1 - 1.3), (R + .03, 0, z1 - 1.), (R + .03, -.35, z1 - 1.3)], 'karanlik', [(0, 0), (1, 0), (1, .8), (.5, 1), (0, .8)])
        m.silme(P, z1 - .3, [(0, 0), (.22, .2), (.28, .38), (0, .5)], mat); zz = z1 + (.18 if m.lod < 2 else 0)
        kubbe_k(m, R * .98, zz, yuk, 20 if m.lod < 2 else 4, 4, dilimli=dilimli if m.lod == 0 else 0)
        if alem_h: alem(m, 0, 0, zz + yuk - .05, alem_h)
def minare(m, x, y, z, H, r, serefe, kulah, kursu=None, kursu_h=None, n=14, yon=0, yivli=False, alem_h=2.4, mat='tas', kapi=True, pabuc=None):
    """Klasik minare. H: alem hariç külah ucu. serefe: kot listesi. Uzakta ~60 üçgen."""
    kw = kursu or r * 3.0; kh = kursu_h or H * .16; pb = pabuc or r * 2; ztop = H - kulah
    with m.at(x, y, z, yon):
        if m.lod == 2:
            m.lod = 0; q = kw / 2; m.torna([(q * 1.2, 0), (q * 1.2, kh), (r, kh + pb)], 4, mat); m.torna([(r, kh + pb), (r * .85, ztop)], 4, mat); m.torna([(r * .98, ztop), (0, H)], 4, 'kursun')
            for s in serefe[-2:] if len(serefe) < 3 else (serefe[0], serefe[2]): m.torna([(r * .85, s - r), (r * (1.9 if AZ[0] else 1.6), s + .3), (r * .8, s + 1.2)], 3 if AZ[0] else 4, mat, en_az=3)
            m.lod = 2; return
        if m.lod == 1:
            q = kw / 2; m.box(-q, -q, 0, q, q, kh, mat, ust=False); o = m.lod; m.lod = 0; m.torna([(q * 1.3, kh - .3), (r * 1.06, kh + pb), (r, kh + pb + .1)], 8, mat); zs = [kh + pb] + list(serefe) + [ztop]; m.torna([(r, kh + pb), (r * .86, ztop)], 7, mat)
            for i, s in enumerate(serefe): m.torna([(r * .9, s - r * 1.1), (r * 1.62, s), (r * 1.62, s + 1.2), (r * .8, s + 1.2)], 7, mat)
            m.torna([(r * .98, ztop), (0, H)], 7, 'kursun'); m.lod = 1; return
        q = kw / 2; zp = kh + pb; k = 8; m.box(-q, -q, 0, q, q, kh, mat, ust=False)
        m.silme(dikd(-q, -q, q, q), kh - .4, [(0, 0), (.14, .14), (.14, .3), (0, .4)], mat); c8 = r * 1.04 / cos(pi / 8)
        m.loft([[(q, 0, kh), (q, q, kh), (0, q, kh), (-q, q, kh), (-q, 0, kh), (-q, -q, kh), (0, -q, kh), (q, -q, kh)], [(c8 * cos(TAU * i / 8), c8 * sin(TAU * i / 8), zp) for i in range(8)]], mat)
        rr = r; zs = [zp] + list(serefe); N = n
        def halka(R, zz, o=0.): return [(R * cos(TAU * (i + o) / N), R * sin(TAU * (i + o) / N), zz) for i in range(N)]
        m.torna([(rr, zp - .02), (rr * 1.13, zp + .15), (rr * 1.13, zp + .38), (rr, zp + .5)], N, mat)
        for i, z0 in enumerate(zs):
            son = i == len(zs) - 1; z1 = ztop if son else zs[i + 1]; rg = rr * (.82 if son else 1.); R = rr * 1.6; hm = rr * 1.15
            if yivli: m._yivli([(rg, z0), (rg * .985, z1 if son else z1 - hm)], n, mat, .06)
            else: m.torna([(rg, z0), (rg * .985, z1 if son else z1 - hm)], N, mat)
            if son: break
            prev = halka(rr * .985, z1 - hm); K = 2 if AZ[0] else 3
            for j in range(K):                    # mukarnas: kademeli, her kademe yarım diş kayar
                R1 = rr + (R - rr) * ((j + 1) / K) ** .9; cur = halka(R1 * 1.02, z1 - hm + hm * (j + 1) / K, .5 if j % 2 == 0 else 0)
                for a in range(N):
                    b = (a + 1) % N
                    if j % 2 == 0: m.poly([prev[a], prev[b], cur[a]], mat, ton=.90); m.poly([prev[b], cur[b], cur[a]], mat, ton=1.)
                    else: m.poly([prev[a], cur[b], cur[a]], mat, ton=1.); m.poly([prev[a], prev[b], cur[b]], mat, ton=.90)
                prev = cur
            m.torna([(R, z1), (R * 1.06, z1 + .06), (R * 1.06, z1 + .2)] if not AZ[0] else [(R * 1.02, z1), (R * 1.05, z1 + .2)], N, mat); L = TAU * R / 6
            for a in range(N):                    # şebekeli korkuluk
                p, q2 = (R * cos(TAU * a / N), R * sin(TAU * a / N)), (R * cos(TAU * (a + 1) / N), R * sin(TAU * (a + 1) / N)); t = .9; U = [(a / 2, 0), (a / 2 + .5, 0), (a / 2 + .5, 1), (a / 2, 1)]
                m.poly([(*p, z1 + .2), (*q2, z1 + .2), (*q2, z1 + 1.1), (*p, z1 + 1.1)], 'sebeke', U); m.poly([(q2[0] * t, q2[1] * t, z1 + .2), (p[0] * t, p[1] * t, z1 + .2), (p[0] * t, p[1] * t, z1 + 1.1), (q2[0] * t, q2[1] * t, z1 + 1.1)], 'sebeke', U)
            m.torna([(R * 1.03, z1 + 1.1), (R * 1.03, z1 + 1.24), (R * .87, z1 + 1.24)] if not AZ[0] else [(R * 1.03, z1 + 1.1), (R * .87, z1 + 1.24)], N, mat); m.torna([(R * .9, z1 + .2), (rr * .6, z1 + .2)], N, mat)
            rr = rr if i + 1 == len(serefe) else rr * .95
        rk = rr * .82 * 1.16; m.torna([(rk * .86, ztop - .3), (rk * 1.06, ztop - .02)], N, mat); m.torna([(rk * 1.06, ztop - .02), (rk * .98, ztop + .15), (0, H)], N, 'kursun')
        alem(m, 0, 0, H - .2, alem_h)
        for i, s in enumerate(serefe):            # şerefe kapıları
            rg = r * .95 ** min(i + 1, len(serefe) - 1) * (.82 if i == len(serefe) - 1 else 1)
            with m.at(rot=180 / N): m.poly([(rg * cos(pi / N) + .02, -.35, s + .2), (rg * cos(pi / N) + .02, .35, s + .2), (rg * cos(pi / N) + .02, .35, s + 1.8), (rg * cos(pi / N) + .02, 0, s + 2.2), (rg * cos(pi / N) + .02, -.35, s + 1.8)], 'karanlik', [(0, 0), (1, 0), (1, .8), (.5, 1), (0, .8)])
def tac_kapi(m, w, h, d, nw, nh, ust, kw, kh, nd=1.7, mat='tas', kapi='k-tabla', kat=6, cer=.45, tepe='silme', yan=True, kitabe=True, sov='soven', dam='kursun', basik=True):
    """Mukarnaslı taç kapı. Yerel: merkez x=0, ön yüz y=0 (-Y'ye bakar), gövde y=d'ye uzanır. nw/nh niş, ust mukarnas boyu, kw/kh kapı."""
    a = w / 2
    if m.lod:
        m.duvar((-a, 0), (a, 0), 0, h, mat, [Op(a, 0, nw, nh, 'sivri', dolgu='karanlik', uzakta=True)])
    else:
        m.duvar((-a, 0), (a, 0), 0, h, mat, [Muk(a, 0, nw, nh, ust, kat)])
        q = nw / 2; zs = nh - ust; e = .02
        m.duvar((-q, e), (-q, nd), 0, zs, mat); m.duvar((q, nd), (q, e), 0, zs, mat)
        o = [Op(q, 0, kw, kh, 'basik' if basik else 'kemer', derin=.30, dolgu=kapi, cerceve=(sov, .32, .05), basik=.18)]
        m.duvar((-q, nd), (q, nd), 0, zs, mat, o)
        for sx in (-1, 1):                       # mihrabiye (yan niş)
            pass
        N = 12
        def U(j):                                # kademe kesiti: soldan arkaya sağa
            t = 1 - j / kat; A, D = q * t, (nd - e) * (t ** .8); P = []
            for i in range(N + 1):
                g = pi * (1 - i / N); c, s = cos(g), sin(g); k = max(abs(c), abs(s)) if j < 1 else 1 - .25 * j / kat * 0 + (max(abs(c), abs(s)) - 1) * max(0, 1 - j / 3)
                z = (.90 if i % 2 else 1.) if 0 < i < N else 1.; P.append((A * c / k * z, e + D * s / k * z))
            return P
        th = ust / kat; prev = [(-q, e)] ; onceki = None
        for j in range(kat):
            P = U(j) if j else None
            if j == 0:
                P = U(0); P = [(x, y) for x, y in P]
            z0, z1 = zs + th * j, zs + th * (j + 1)
            for (ax, ay), (bx, by) in zip(P, P[1:]): m.poly([(ax, ay, z0), (bx, by, z0), (bx, by, z1), (ax, ay, z1)], sov, ton=.97 - .02 * (j % 2))
            Q = U(j + 1) if j < kat - 1 else [(0, e)] * (N + 1)
            for i in range(N):
                q4 = [(*P[i], z1), (*P[i + 1], z1), (*Q[i + 1], z1), (*Q[i], z1)]; q4 = [p for k, p in enumerate(q4) if (Vector(p) - Vector(q4[k - 1])).length > 1e-5]
                if len(q4) > 2: m.poly(q4, sov, ton=.86)
        if nd > .1:                              # nişin tavanı ile ilk kademe arası (köşe dolgusu)
            R = [(-q, e), (-q, nd), (q, nd), (q, e)]; P = U(0); m.fill([(x, y, zs) for x, y in R + P[::-1]], sov)
        for b, c, k in ((cer * .6, .12, 0.), (cer * .35, .05, cer * 1.0)):       # iç içe dikdörtgen çerçeve
            x1 = nw / 2 + cer * 1.6 - k; zt = nh + (h - nh) * .62 - k
            if x1 + b < a:
                for sx in (-1, 1): m.box(min(sx * x1, sx * (x1 + b)), -c, 0, max(sx * x1, sx * (x1 + b)), 0, zt, sov)
                m.box(-x1 - b, -c, zt, x1 + b, 0, zt + b, sov, alt=True)
        if kitabe:
            zk = nh + .35; m.box(-nw * .42, -.05, zk, nw * .42, 0, zk + min(1.1, (h - nh) * .32), 'kitabe', alt=True)
            m.box(-kw * .62, nd - .06, kh + .55, kw * .62, nd, kh + 1.25, 'kitabe', alt=True) if zs > kh + 1.4 else None
        with m.at(0, 0):                         # iki yanda ince sütunce
            for sx in (-1, 1): m.torna([(.12, 0), (.12, .25), (.09, .3), (.09, zs - .35), (.14, zs - .1), (.14, zs)], 8, sov) if False else None
    if yan:
        m.duvar((a, 0), (a, d), 0, h, mat); m.duvar((-a, d), (-a, 0), 0, h, mat)
    if tepe: m.silme(dikd(-a, 0, a, d), h - .45, [(0, 0), (.2, .2), (.24, .36), (.42, .5), (.42, .68), (0, .74)], mat)
    m.poly([(-a, 0, h + .2), (a, 0, h + .2), (a, d, h + .2), (-a, d, h + .2)], dam) if tepe else None
KITABE = {'kitabe': ('siva', dict(renk='#3F4B43', leke=.03)), 'yaldiz': ('yaldiz', {})}
def mukarnas_nis(m, u=0, w=1.5, h=3.2, z=0, derin=.45, mat='tas'):
    """Yüzeyde küçük mukarnaslı niş süsü (Op listesi)."""
    return []
def merdiven3(m, x0, x1, y0, z, n, mat='soven', gen=.34, d=1.6):
    """Üç yandan inen basamak: üst sahanlık x0..x1, y0'dan öne d kadar; duvar y0'da."""
    if m.lod == 2: return
    k = n if m.lod == 0 else 2; g = gen * n / k; h = z / k
    for i in range(k):
        o = g * (k - 1 - i); m.box(x0 - o, y0 - d - o, h * i, x1 + o, y0, h * (i + 1), mat)
def sadirvan(m, n, R, h, sac=1.2, kubbe=None, mat='soven', dam='kursun', sut=True, hv=1.15, dik=None, cati_h=None, alem_h=1.2, sebeke=True):
    """Şadırvan: çokgen (n, R kenar uzaklığı) ya da dik=(en, boy) dikdörtgen. Mermer hazne, sütunlar, geniş saçak."""
    if m.lod == 2 and AZ[0]: m.torna([(R, 0), (R, h), (0, h + (cati_h or 1.4) + (kubbe or 0) * .6)] if not dik else [(dik[0] / 2, 0), (dik[0] / 2, h), (0, h + (cati_h or 1.4))], 4, dam); return
    P = dikd(-dik[0] / 2, -dik[1] / 2, dik[0] / 2, dik[1] / 2) if dik else cokgen(R, n); C = (0, 0); o = lambda k: [(x * k, y * k) for x, y in P] if not dik else dikd(P[0][0] * k, P[0][1] * k, -P[0][0] * k, -P[0][1] * k)
    m.prizma(o(1.12), 0, .16, 'zemin-m')
    if m.lod == 1: m.prizma(o(.95), .16, h, 'sebeke', ust=False)
    elif m.lod == 0:
        m.prizma(o(.86), .16, hv, mat, ust=True)
        if m.lod == 0:
            m.silme(o(.86), hv - .02, [(0, 0), (.08, .05), (.08, .14), (-.1, .15)], mat)
            Q = o(.86); K = 3 if dik else 2
            for i in range(len(Q)):
                (ax, ay), (bx, by) = Q[i], Q[(i + 1) % len(Q)]
                for t in range(K):
                    q = (t + .5) / K; x, y = ax + (bx - ax) * q, ay + (by - ay) * q; L = hypot(bx - ax, by - ay); nx, ny = (by - ay) / L, -(bx - ax) / L
                    m.kutu(x + nx * .08, y + ny * .08, hv - .42, .12, .12, .07, 'tunc', alt=True)
        if sebeke: m.cevre(o(.80), hv + .1, h - .75, 'sebeke'); 
        pts = []
        for i in range(len(P)):
            (ax, ay), (bx, by) = P[i], P[(i + 1) % len(P)]; k = max(1, int(round(hypot(bx - ax, by - ay) / 2.5))) if dik else 1
            pts += [(ax + (bx - ax) * j / k, ay + (by - ay) * j / k) for j in range(k)]
        for x, y in pts: sutun(m, x, y, .16, h - .16 - .7, .26, tip='baklava', n=6)
        for i in range(len(P)): 
            L = hypot(P[(i + 1) % len(P)][0] - P[i][0], P[(i + 1) % len(P)][1] - P[i][1]); k = max(1, int(round(L / 2.5))) if dik else 1
            kemerli(m, P[i], P[(i + 1) % len(P)], h - .72, h, mat, k, tip='basik', kalin=.22, en=0, seg=5)
    else: m.prizma(P, .16, h, mat, ust=False)
    s = 1 + sac / (R if not dik else min(dik) / 2); E = [(x + (sac if x > 0 else -sac if x < 0 else 0), y + (sac if y > 0 else -sac if y < 0 else 0)) for x, y in P] if dik else o(s)
    hc = cati_h or (R if not dik else min(dik) / 2) * .55; ze = h + .02
    if m.lod == 0: m.fill([(*p, ze) for p in E[::-1]], 'ahsap-boya')
    m.prizma(E, ze, ze + .14, dam, ust=False)
    if dik:
        r = dik[0] / 2 - dik[1] / 2 if dik[0] > dik[1] else 0; r2 = dik[1] / 2 - dik[0] / 2 if dik[1] > dik[0] else 0
        A = [(-r, -r2), (r, -r2), (r, r2), (-r, r2)]
        for i in range(4):
            j = (i + 1) % 4; q = [(*E[i], ze + .14), (*E[j], ze + .14), (*A[j], ze + .14 + hc), (*A[i], ze + .14 + hc)]; q = [p for k, p in enumerate(q) if (Vector(p) - Vector(q[k - 1])).length > 1e-5]; m.poly(q, dam)
        alem(m, 0, 0, ze + .12 + hc, alem_h)
    elif kubbe:
        rk = R * .82; T = [(x * rk / R, y * rk / R) for x, y in P]; m.loft([[(*p, ze + .14) for p in E], [(*p, ze + .14 + sac * .28) for p in T]], dam); kubbecik(m, 0, 0, ze + .14 + sac * .28, rk * .97, .35, kubbe, kas=mat, alem_h=alem_h, sekiz=False, n=16)
    else:
        for i in range(len(E)): m.poly([(*E[i], ze + .14), (*E[(i + 1) % len(E)], ze + .14), (0, 0, ze + .14 + hc)], dam)
        alem(m, 0, 0, ze + .1 + hc, alem_h)
def revakli_avlu(m, X, Y0, Y1, nx, ny, zu, z1, dsut=.75, kub=2.7, rk=.45, kapilar=(), dis=1.1, son_h=0., mat='tas', zem=.35, ops=None, korku=1.0, son=True, kub_y=None, on_orta=0., alem_h=0., sut_mat=('sutun', 'granit-s')):
    """Revaklı şadırvan avlusu. X yarı en (dış), Y0 ön (küçük y), Y1 harim duvarı. nx, ny: göz sayısı (köşeler dahil).
    zu üzengi, z1 revak saçağı (dış duvar üst kotu). son_h: harim yanındaki sırayı yükseltir. ops: {'on','sag','sol','ic_*'} dış duvar açıklıkları."""
    ops = ops or {}; xi = X - dis; y0, y1 = Y0 + dis, Y1; ax, ay = 2 * xi / nx, (y1 - y0) / ny; kd = zem
    P = dikd(-X, Y0, X, Y1); D = [((-X, Y0), (X, Y0), 'on'), ((X, Y0), (X, Y1), 'sag'), ((-X, Y1), (-X, Y0), 'sol')]
    with m.part('avlu-duvar'):
        for p, q, a in D: m.duvar(p, q, 0, z1, mat, ops.get(a, ()))
        m.silme([(-X, Y1), (-X, Y0), (X, Y0), (X, Y1)], z1 - .55, [(0, 0), (.16, .18), (.2, .36), (.42, .5), (.42, .72), (0, .8)], mat, kapali=False)
        zk = z1 + .25
        if korku: korkuluk_yol(m, [(-X + .1, Y1), (-X + .1, Y0 + .1), (X - .1, Y0 + .1), (X - .1, Y1)], zk, korku, kapali=False)
        if m.lod == 0:
            for p, q, a in (((-xi, y0), (-xi, y1), 'ic_sol'), ((xi, y1), (xi, y0), 'ic_sag'), ((xi, y0), (-xi, y0), 'ic_on')): m.duvar(p, q, kd, z1, mat, ops.get(a, ()))
        else:
            for p, q in (((-xi, y0), (-xi, y1)), ((xi, y1), (xi, y0)), ((xi, y0), (-xi, y0))): m.poly([(*p, kd), (*q, kd), (*q, z1), (*p, z1)], mat)
        # dam (kubbelerin oturduğu kurşun yüzey): U biçimi
        d = 0.2 if m.lod < 2 else 0
        for a, b, c, e in ((-X, Y0, X, y0 + ay), (-X, y0 + ay, -xi + ax, y1), (xi - ax, y0 + ay, X, y1)): m.poly([(a, b, z1 + d), (c, b, z1 + d), (c, e, z1 + d), (a, e, z1 + d)], 'kursun')
        if son: m.poly([(-xi + ax, y1 - ay, z1 + d), (xi - ax, y1 - ay, z1 + d), (xi - ax, y1, z1 + d), (-xi + ax, y1, z1 + d)], 'kursun')
    with m.part('avlu-zemin'):
        m.poly([(-xi, y0, kd), (xi, y0, kd), (xi, y1, kd), (-xi, y1, kd)], 'zemin-m')
        ic = dikd(-xi + ax - .55, y0 + ay - .55, xi - ax + .55, y1 - ay + .55)
    IX0, IX1, IY0, IY1 = -xi + ax, xi - ax, y0 + ay, y1 - ay if son else y1; gx, gy = nx - 2, ny - (2 if son else 1)
    with m.part('revak'):
        # yüzler avluya bakar: arka kenarı ön revak (avlu içinden bakınca)
        for p, q, n in (((IX1, IY0), (IX0, IY0), gx), ((IX0, IY0), (IX0, IY1), gy), ((IX1, IY1), (IX1, IY0), gy)) + ((((IX0, IY1), (IX1, IY1), gx),) if son else ()):
            kemerli(m, p, q, zu, z1 + .02, mat, n, tip='sivri', kalin=.55, seg=10, w=hypot(q[0] - p[0], q[1] - p[1]) / n - dsut * 1.15, uc=(0, 0))
        m.silme(dikd(IX0, IY0, IX1, IY1)[::-1], z1 - .3, [(0, 0), (.22, .2), (.22, .42), (-.05, .5)], mat) if m.lod == 0 else None
        S = [(IX0 + (IX1 - IX0) * i / gx, IY0) for i in range(gx + 1)] + [(IX0 + (IX1 - IX0) * i / gx, IY1) for i in range(gx + 1)] * bool(son) + [(x, IY0 + (IY1 - IY0) * i / gy) for x in (IX0, IX1) for i in range(1, gy)]
        for i, (x, y) in enumerate(S):
            sx = .27 if x == IX0 else -.27 if x == IX1 else 0; sy = .27 if y == IY0 else -.27 if y == IY1 else 0
            sutun(m, x - sx, y - sy, kd, zu - kd, dsut, sut_mat[(i * 7 // 3) % len(sut_mat)])
        if m.lod == 0:                            # göz araları: duvara dönen kemerler yerine tavan
            for a, b, c, e in ((-xi, y0, xi, IY0 - .28), (-xi, IY0 - .28, IX0 - .28, y1), (IX1 + .28, IY0 - .28, xi, y1)) + (((IX0 - .28, IY1 + .28, IX1 + .28, y1),) if son else ()):
                z = z1 - .35; m.poly([(a, e, z), (c, e, z), (c, b, z), (a, b, z)], 'tavan')
    with m.part('avlu-kubbe'):
        d = .2 if m.lod < 2 else 0
        for i in range(nx):
            for j in range(ny):
                if 0 < i < nx - 1 and 0 < j and (j < ny - 1 or not son): continue
                ust = on_orta if j == ny - 1 and i == nx // 2 else 0
                kubbecik(m, -xi + ax * (i + .5), y0 + ay * (j + .5), z1 + d, kub, rk + ust, kub * .80, n=12, alem_h=alem_h)
def kademeli_duvar(m, p0, p1, z0, K, t, mat='tas', ops=(), ust='kursun', arka=True):
    """Kademeli (basamaklı) kemer duvarı: K = [(yarı_en, kot)...] dıştan içe yükselen; ortası p0-p1 ortası. t kalınlık (içeri)."""
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); c = L / 2; K = sorted(K, reverse=True); T = []           # sağdan sola üst kenar
    for i, (s, z) in enumerate(K): T += [(c + s, z)] + [(c + (K[i + 1][0] if i + 1 < len(K) else 0), z)] * (i + 1 < len(K))
    sol = [(2 * c - u, z) for u, z in T[::-1]]; U = T + sol; zt = U[0][1]
    if abs(U[0][0] - L) < 1e-6: U = U[1:]
    if abs(U[-1][0]) < 1e-6: U = U[:-1]
    m.duvar(p0, p1, z0, zt, mat, ops, tepe=U)
    if arka and m.lod < 2:
        nx, ny = (p1[1] - p0[1]) / L, -(p1[0] - p0[0]) / L; m.duvar((p1[0] - nx * t, p1[1] - ny * t), (p0[0] - nx * t, p0[1] - ny * t), z0, zt, mat, (), tepe=U)
    rot = math.degrees(atan2(p1[1] - p0[1], p1[0] - p0[0])); F = [(L, zt)] + U + [(0, zt)]
    with m.at(p0[0], p0[1], 0, rot):
        for (a, za), (b, zb) in zip(F, F[1:]):
            if abs(a - b) + abs(za - zb) < 1e-5: continue
            m.poly([(a, 0, za), (a, t, za), (b, t, zb), (b, 0, zb)][::(1 if True else -1)], ust if abs(za - zb) < 1e-6 else mat)
        m.poly([(L, 0, z0), (L, t, z0), (L, t, zt), (L, 0, zt)], mat); m.poly([(0, t, z0), (0, 0, z0), (0, 0, zt), (0, t, zt)], mat)
def temel(m, xy, d=3.):
    """Yamaç payı: taban çevresi aşağı uzar (gömülür)."""
    if m.lod == 2: return
    with m.part('temel'):
        for i in range(len(xy)): p, q = xy[i], xy[(i + 1) % len(xy)]; m.poly([(*p, -d), (*q, -d), (*q, 0), (*p, 0)], 'tas')

# ---------------------------------------------------------------- büyük cami kuruluşu
SACAK = [(0, 0), (.18, .18), (.22, .36), (.45, .5), (.45, .72), (0, .8)]
def sacak(m, xy, z, kapali=True, mat='tas', k=1.):
    """Taş saçak silmesi; z üst kot."""
    m.silme(xy, z - .6 * k, [(a * k, b * k) for a, b in SACAK], mat, kapali=kapali)
def galeri(m, X, D, a, b, n, zp=2.2, zu=4.9, zk=7.0, N=None, z2=9.8, z3=10.8, cati=12.6, tas=1.9, musluk=True, ust=True, mat='soven', don=True, kemer='kemer2'):
    """+X yanında iki katlı mermer galeri: duvar X'te, sütun yüzü D'de; y a..b, n alt göz, N üst göz. ust=False: tek kat."""
    L = b - a; e = L / n; N = N or 2 * n; o = m.izgara; m.izgara = 0
    if m.lod == 0 and musluk:
        k = max(2, int(L / (1.45 if AZ[0] else 1.3))); m.duvar((D, a), (D, b), 0, zp, mat, [O(L * (i + .5) / k, .5, .72, 1.25, 'dik', derin=.10, dolgu='tas') for i in range(k)])
        for i in range(k): m.kutu(D + .1, a + L * (i + .5) / k, .82, .22, .09, .07, 'tunc', alt=True)
        m.box(D, a, 0, D + .7, b, .22, mat)
    else: m.poly([(D, a, 0), (D, b, 0), (D, b, zp), (D, a, zp)], mat)
    m.izgara = o
    m.silme([(D, a), (D, b)], zp - .16, [(0, 0), (.10, .05), (.10, .15), (-.1, .16)], mat, kapali=False)
    if m.lod == 2: m.poly([(D, a, zp), (D, b, zp), (D, b, z3 if ust else zk), (D, a, z3 if ust else zk)], 'karanlik')
    kemerli(m, (D, a), (D, b), zu, zk, mat, n, w=e - .42, kalin=.45, en=.26, seg=8, kemer=kemer, arka=not AZ[0])
    for i in range(1, n): sutun(m, D - .22, a + e * i, zp, zu - zp, .34, 'sutun' if i % 2 else 'granit-s', n=6)
    if m.lod < 2:
        m.poly([(X, a, zp), (D, a, zp), (D, b, zp), (X, b, zp)], 'zemin-m'); m.poly([(X, b, zk - .15), (D - .45, b, zk - .15), (D - .45, a, zk - .15), (X, a, zk - .15)], 'tavan')
    zt = zk
    if ust:
        zt = z3
        if m.lod < 2: m.poly([(X, a, zk + .02), (D, a, zk + .02), (D, b, zk + .02), (X, b, zk + .02)], 'zemin-m')
        korkuluk(m, (D, a), (D, b), zk, .85, .18, 'sebeke', mat, 2.6); e2 = L / N
        if m.lod == 1: m.poly([(D - .06, a, zk + .8), (D - .06, b, zk + .8), (D - .06, b, z3), (D - .06, a, z3)], 'korkuluk', [(0, 0), (3, 0), (3, 1), (0, 1)])
        if m.lod == 0:
            kemerli(m, (D - .06, a), (D - .06, b), z2, z3, mat, N, w=e2 - .24, kalin=.3, en=0, seg=4, kemer=kemer, arka=not AZ[0])
            for i in range(1, N):
                with m.at(D - .21, a + e2 * i): m.torna([(.12, zk + .85), (.105, z2 - .24), (.21, z2)], 6 - AZ[0], 'sutun', en_az=5)
    xs, z0 = D + tas, zt + .35
    m.poly([(xs, a - .2, z0), (xs, b + .2, z0), (X, b + .2, cati), (X, a - .2, cati)], 'kursun', [(a, 0), (b, 0), (b, 6), (a, 6)])
    if m.lod < 2:
        m.poly([(xs, a - .2, z0 - .16), (xs, b + .2, z0 - .16), (xs, b + .2, z0), (xs, a - .2, z0)], 'ahsap'); m.poly([(X, a - .2, zt + .05), (X, b + .2, zt + .05), (xs, b + .2, z0 - .16), (xs, a - .2, z0 - .16)], 'ahsap')
        for y, s in ((a - .2, -1), (b + .2, 1)): q = [(X, y, zt + .05), (xs, y, z0 - .16), (xs, y, z0), (X, y, cati)]; m.fill(q if s < 0 else q[::-1], 'ahsap')
def dort_yarim(m, R, ZD, zk, hk, tepe, np=28, zs=None, ys=None, ofs=None, Rs=None, eks=(-52, 0, 52), Re=None, hes=1.7, ye=None, kose=None, kule=None, kuleR=2.6, kuleH=None, ns=14, alem_h=4.2, yonler=(0, 90, 180, 270), pay=.6, dil=10, pw=1., kemer_ust=None, minik=None, kat2=None):
    """Dört (yonler) yarım kubbeli kubbe dağı, merkez orijin. R ana kubbe dış yarıçapı; ZD dam kotu; zk kasnak altı, hk kasnak boyu; tepe kubbe üst kotu.
    zs: yarım kubbe kasnak üst kotu, ys yüksekliği; eks: eksedra açıları; kose: (uzaklık, R, kasnak, yük); kule: ağırlık kulesi uzaklığı."""
    Rs = Rs or R * .97; ofs = R * 1.02 if ofs is None else ofs; zs = zs or ZD + (zk - ZD) * .5; ys = ys or (zk - .6 - zs); Re = Re or Rs * .43; kule = kule or R * 1.12; kuleH = kuleH or zk + hk * .35; ye = ye or Re * .62
    for r in yonler:
        with m.at(rot=r - 90):                    # 0: ön (-Y)
            zd = ZD
            if kat2:                               # eksedraların oturduğu ikinci kademe (yarı en, uzaklık, boy)
                w, d, hh = kat2; zd = ZD + hh; m.box(R * .8, -w, ZD, d, w, zd, 'tas', mat_ust='kursun')
                if m.lod == 0: m.silme([(R * .8, -w), (d, -w), (d, w), (R * .8, w)], zd - .25, [(0, 0), (.2, .16), (.2, .3), (-.02, .33)], 'tas', kapali=False)
            with m.at(ofs, 0):
                kasnak(m, Rs, ZD, zs - ZD, ns, pw, min(2.1, (zs - ZD) * .42), vp=(zs - ZD) - min(2.1, (zs - ZD) * .42) - .5, a0=-90, a1=90, silme=.34)
                kubbe_k(m, Rs - .05, zs + .17, ys, 36, 7, 0, -90, 90)
                for a in eks:
                    with m.at(Rs * .80 * cos(radians(a)), Rs * .80 * sin(radians(a))):
                        if m.lod == 2: kubbe_k(m, Re, zd, hes + ye, 16, 4, 0, a - 105, a + 105); continue
                        kasnak(m, Re, zd, hes, 7, .7, .95, vp=.42, a0=a - 105, a1=a + 105, silme=.22, duz=True); kubbe_k(m, Re * .99, zd + hes + .1, ye, 22, 4, 0, a - 105, a + 105)
            # ana kemerin kademeli sırtı
            q = kule - kuleR * .5; x = R * 1.02
            if m.lod < 2: kademeli_duvar(m, (x, -q), (x, q), zs - 1., [(q, zk - 3.6), (q * .8, zk - 2.2), (q * .6, zk - .9)], x - R * .75, arka=False)
    zt = zk + .02
    m.torna([(R * 1.05, zs), (R * 1.05, zk - .3), (R * 1.01, zk)] if m.lod < 2 or not AZ[0] else [(R * 1.05, zs), (R * 1.01, zk)], 28 if m.lod < 2 else 8, 'tas', en_az=8)
    K = [(sx * kule, sy * kule) for sx in (-1, 1) for sy in (-1, 1)]
    for x, y in K:
        agirlik_kulesi(m, x, y, ZD, kuleH, kuleR, None, dil, 1.8)
        if m.lod == 0:                             # kasnağa bağlayan payanda
            with m.at(rot=math.degrees(atan2(y, x))): d = hypot(x, y); m.box(R * .97, -.8, zs, d - kuleR * .8, .8, zk + hk * .35, 'tas', mat_ust='kursun')
    if kose:
        c, rc, hc, yc = kose
        for sx in (-1, 1):
            for sy in (-1, 1):
                with m.at(sx * c, sy * c):
                    if m.lod == 2: kubbecik(m, 0, 0, ZD, rc, hc, yc); continue
                    kasnak(m, rc, ZD, hc, 12, .62, 1.05, vp=hc * .3, silme=.24, duz=True); kubbe_k(m, rc * .99, ZD + hc + .12, yc, 20, 5, 2.)
    if minik and m.lod == 0:                        # yarım kubbe omuzlarındaki silindir kuleler
        d, w, rr, zz = minik
        for r in yonler:
            with m.at(rot=r - 90):
                for s in (-1, 1):
                    with m.at(d, s * w): m.torna([(rr, ZD), (rr, zz), (rr * 1.15, zz + .15), (rr * 1.15, zz + .3), (rr, zz + .35)], 10, 'tas'); kubbe_k(m, rr, zz + .35, rr * .75, 10, 3, 1.)
    z = kasnak(m, R, zk, hk, np, pw, hk * .66, payanda=pay, pay_en=.7, silme=.42, vp=hk * .16); kubbe_k(m, R - .05, z, tepe - z, 48, 8, alem_h)
    return z
def pay_kule(m, x0, x1, y0, y1, z, kub=0., mat='tas', kademe=()):
    """Cephe payandası: gövde + saçak + kurşun; kub>0 ise kubbecikli."""
    if m.lod == 2 and AZ[0] and not kub: return
    q = dikd(x0, y0, x1, y1); m.cevre(q, 0, z, mat); sacak(m, q, z, k=.8); m.poly([(*p, z + (.16 if m.lod < 2 else 0)) for p in q], 'kursun')
    if kub: kubbecik(m, (x0 + x1) / 2, (y0 + y1) / 2, z + .1, kub, .5, kub * .85, alem_h=1.4)
def ic_duvar(L, n, z=1.4, kapi=None, w=1.4, h=2.4):
    """Avlu iç duvarı: n pencere, kapi verilen aralıkta kemerli kapı."""
    return [a for i in range(n) for a in (pen_alt(L * (i + .5) / n, z, w, h, alin=False, cik=False) if i != kapi else [Op(L * (i + .5) / n, 0, 2.8, 5., 'basik', derin=.35, dolgu='k-tabla', cerceve=('soven', .35, .06), basik=.18)])]
def parmaklik(m, pts, z, h=1., ara=.35, mat='demir', kapali=False, t=.025, orta=True):
    """Gerçek (delikli) demir korkuluk: ince dikmeler + iki kuşak. Uzak düzeyde yok; ortada kuşak + seyrek dikme (boşta kalmasın)."""
    if m.lod == 2: return
    P = list(pts) + ([pts[0]] if kapali else [])
    if m.lod == 1:
        son = -9.; d = 0.; D = []                          # köşelerde ve ~2,4 m'de bir dikme
        for i, (a, b) in enumerate(zip(P, P[1:])):
            L = hypot(b[0] - a[0], b[1] - a[1])
            if L > 1.2:
                n = max(1, round(L / 2.4))
                for j in range(n + (i == len(P) - 2 and not kapali)):
                    if d + L * j / n - son > .5: D.append((a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n)); son = d + L * j / n
            elif d - son > 2.2: D.append(a); son = d
            d += L
        for x, y in D: m.box(x - .035, y - .035, z, x + .035, y + .035, z + h, mat, ust=False)
    for a, b in zip(P, P[1:]):
        L = hypot(b[0] - a[0], b[1] - a[1])
        if L < 1e-6: continue
        nx, ny = (b[1] - a[1]) / L * t, -(b[0] - a[0]) / L * t
        for zz, k in ((h - .05, .05),) + (((.10, .04), (h * .72, .03)) if orta and m.lod == 0 else ()):
            A = [(a[0] + nx, a[1] + ny, z + zz), (b[0] + nx, b[1] + ny, z + zz), (b[0] - nx, b[1] - ny, z + zz), (a[0] - nx, a[1] - ny, z + zz)]; B = [(x, y, q + k) for x, y, q in A]
            m.poly([A[0], A[1], B[1], B[0]], mat); m.poly([A[2], A[3], B[3], B[2]], mat); m.poly(B, mat)
        if m.lod == 0:
            n = max(1, round(L / ara)); ux, uy = (b[0] - a[0]) / L * t * .6, (b[1] - a[1]) / L * t * .6; nx, ny = nx * .6, ny * .6
            for i in range(n):
                x, y = a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n; q = [(x + nx * 1.4, y + ny * 1.4), (x - nx + ux * 1.4, y - ny + uy * 1.4), (x - nx - ux * 1.4, y - ny - uy * 1.4)]; q = q if (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) > 0 else q[::-1]; m.prizma(q, z, z + h - .03, mat, ust=False)
def halat(m, a, b, r=.02, mat='demir'):
    if m.lod == 0: m.boru([a, b], r, mat, n=3)
def kor_kemer(m, w, yuk, en=.45, cik=.1, mat='tas', n=10, tip='sivri'):
    """Duvar yüzünde hafifletme kemeri kaburgası; yerel düzlem -Y'ye bakar, merkez x=0, üzengi z=0 (m.at ile yerleştir)."""
    if m.lod: return
    P = yay_nokta(tip, w, n, yuk); Q = yay_nokta(tip, w + 2 * en, n, yuk + en * 1.2)
    for i in range(len(P) - 1):
        a, b, c, d = P[i], P[i + 1], Q[i + 1], Q[i]; m.poly([(p[0], -cik, p[1]) for p in (d, c, b, a)][::-1], mat, [d, c, b, a][::-1]); m.poly([(a[0], -cik, a[1]), (b[0], -cik, b[1]), (b[0], 0, b[1]), (a[0], 0, a[1])][::-1], mat)
def kulecik(m, x, y, z0, z1, r, kub=None, n=8, alem_h=.9, mat='tas', pencere=False):
    """Kubbecikli küçük kule (payanda başı)."""
    with m.at(x, y):
        if m.lod == 2: return
        nn = n if m.lod == 0 else 4; P = cokgen(r, nn) if nn > 4 else dikd(-r * .85, -r * .85, r * .85, r * .85)
        m.prizma(P, z0, z1, mat, ust=False); m.torna([(r * .97, z1 - .02), (r * 1.18, z1 + .16), (r * 1.18, z1 + .3), (r * .9, z1 + .36)] if m.lod == 0 else [(r * 1.15, z1), (r * .9, z1 + .3)], nn, mat, en_az=4)
        kubbe_k(m, r * 1.02, z1 + .32, kub or r * .75, 12 if m.lod == 0 else 6, 3, 0)
        if m.lod == 0 and alem_h: alem(m, 0, 0, z1 + .3 + (kub or r * .75), alem_h)
