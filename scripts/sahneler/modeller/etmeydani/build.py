"""Etmeydanı ve Yeni Odalar (yeniçeri kışlaları), 1826. Meydanın kâgir kapısı, kapı kanatlarının parçaları, avlu duvarı, ahşap kışlalar,
sekiz köşeli Orta Cami, kasap sundurması, kazan, sahra topu ve havan.
Dayanak: kapı 1721'de kâgir yenilendi; odalar taş temel üstünde ahşap, iki-dört katlı, mermer söveli kapılı (M. M. Sunar, Büyük İstanbul Tarihi, “Eski ve Yeni Odalar”);
Orta Cami'nin gövdesi sekiz köşeli, çatısı sekiz eğimli ve kurşunlu (TDV İA “Orta Cami”). Ölçüler ve cephe ayrıntıları temsilîdir: yapıların hiçbiri ayakta değildir.
python build.py [--hizli] [ad ...]"""
import random
from math import cos, sin, pi, radians, hypot
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'kit'))
from coklu import uret
from ist3d.model import Op, cokgen, daire, dikd

# Az doku, çok ton: aynı cins malzeme tek dokuyu paylaşır, rengi çarpanla ayrılır (paket ve çizim çağrısı küçük kalsın)
def _lin(h): return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))]
def _c(taban, hedef): return '#' + ''.join('%02X' % round(255 * (12.92 * v if v <= .0031308 else 1.055 * v ** (1 / 2.4) - .055)) for v in (min(1, b / a) for a, b in zip(_lin(taban), _lin(hedef))))
def _takim(ad, taban, hedefler, **kw): return {k: (ad, dict(kw, renk=taban, **({'carpan': _c(taban, h)} if h else {}))) for k, h in hedefler.items()}
MAT = {
    **{k: ('kesme-tas-osmanli', dict(tas='#C8BCA2', **({'carpan': _c('#C8BCA2', h)} if h else {}))) for k, h in {'kesme': '#BDB096', 'kesme2': '#A2957D', 'siva2': '#B3A588'}.items()},
    **_takim('mermer', '#DCD6C8', {'mermer2': '#C8C0B0', 'kemerk': '#9A6757', 'kitabe': '#526A5C'}), 'kursun2': ('kursun', {}), 'kiremit': ('kiremit-alaturka', dict(renk='#96604C')), 'hatil': ('tugla-osmanli', {}), 'almasik': ('almasik-osmanli', {}),
    **_takim('moloz-tas', '#AFA289', {'moloz': '#A09279', 'isli': '#5A5147', 'yara': None}), **_takim('ahsap-boyali', '#A98B74', {'asi': '#7A4A3C', 'asi2': '#8F7658'}), **_takim('ahsap-dis', '#A08A6C', {'ciplak': '#71604C', 'boz': '#857661'}),
    **_takim('ahsap', '#B39A78', {'dik': '#5A4532', 'pervaz': '#A08A6C', 'kapi-t': '#4E3A28', 'kirik': '#B08A5C', 'yanik': '#1E1915', 'yanik2': '#3A2D22', 'kundak': '#6A5F47'}), **_takim('demir', '#6A635B', {'demir2': '#34302D', 'kurum': '#1D1A18', 'gulle': '#2C2A29'}),
    **_takim('tunc', '#A98E5C', {'yazi': None, 'bakir': '#6B4836', 'tunc2': '#7E6844'}, leke='#6A5836', rough=.45), **_takim('bez', '#D8CBB0', {'et': '#A5574A', 'bez2': '#CDBE9E'}), 'pen': ('p-osmanli', {}), 'kaf': ('kafes', {}),
}
def kir(m): m.over = MAT; m.izgara = 0 if m.lod else 3.5

# ------------------------------------------------------------------ meydanın kapısı (ön -Y = dışarı)
KE, KH = 3.9, 5.0       # kemer eni, boyu
def kapi(m):
    kir(m); W, D, H = 5.0, 3.6, 8.1
    m.duvar((-W, 0), (W, 0), -.3, H, 'kesme', [Op(W, .3, KE, KH, 'sivri', dolgu=None, kemer=('mermer2', .55, .07), ic='mermer2')] + ([Op(u, 2.6, .8, 1.15, 'dik', .45, 'karanlik', cerceve=('mermer2', .16, .05)) for u in (1.35, 2 * W - 1.35)] if m.lod < 2 else []), kalin=.95, arka=True)
    m.duvar((W, D), (-W, D), -.3, H, 'kesme', [Op(W, .3, 4.3, 5.35, 'basik', dolgu=None, kemer=('mermer2', .4, .05))], kalin=.7, arka=True)
    m.duvar((W, 0), (W, D), -.3, H, 'kesme'); m.duvar((-W, D), (-W, 0), -.3, H, 'kesme')
    for s in (-1, 1):       # geçidin iç yanakları
        P = [(s * 2.5, .9, -.3), (s * 2.5, D - .65, -.3), (s * 2.5, D - .65, 5.85), (s * 2.5, .9, 5.85)]; m.poly(P if s < 0 else P[::-1], 'kesme2')
    m.poly([(-2.5, .9, 5.85), (-2.5, D - .65, 5.85), (2.5, D - .65, 5.85), (2.5, .9, 5.85)][::-1], 'dik')
    if m.lod == 0:
        for y in (1.25, 1.9, 2.55): m.box(-2.5, y - .09, 5.65, 2.5, y + .09, 5.86, 'dik', alt=True)
        for s in (-1, 1):   # iki renkli kemer taşları, köşe ayakları
            for i in range(1, 8, 2):
                a0, a1 = [radians(14 + 76 * k / 8.5) for k in (i, i + .9)]; c = KE / 2 * .28; R = KE / 2 + c; zu = KH - (R * R - c * c) ** .5
                q = [((r * cos(a) - c), zu + r * sin(a)) for r, a in ((R + .02, a0), (R + .53, a0), (R + .53, a1), (R + .02, a1))]
                if q[1][0] > 0 and q[2][0] > -.05: P = [(s * x, -.085, z) for x, z in q]; m.poly(P if s > 0 else P[::-1], 'kemerk')
    for s in (-1, 1):
        a, b = sorted((s * W, s * (W - .55))); m.box(a - .06, -.16, -.3, b + .06, .02, H - .55, 'mermer2')
    # dikdörtgen çerçeve, kitabe
    m.box(-2.75, -.11, 5.55, 2.75, .02, 5.72, 'mermer2'); m.box(-2.35, -.10, 5.95, 2.35, .02, 7.15, 'mermer2')
    m.box(-2.2, -.12, 6.05, 2.2, -.08, 7.05, 'kitabe')
    if m.lod == 0:
        r = random.Random(3)
        for row in range(2):                       # okunmayan yazı kabartması: satırları dolduran yaldızlı istif
            for col in range(2):
                x0 = -2.1 + col * 2.12; z0 = 6.12 + row * .46; m.box(x0, -.135, z0 - .03, x0 + 2.05, -.118, z0 - .015, 'yazi')
                x = x0 + .05
                while x < x0 + 1.95:
                    w = r.uniform(.05, .16); z = z0 + r.uniform(.03, .2); h = r.uniform(.03, .05)
                    m.box(x, -.137, z, min(x + w, x0 + 2.0), -.118, z + h, 'yazi')
                    if r.random() < .55: m.box(x, -.137, z, x + .025, -.118, min(z0 + .37, z + r.uniform(.1, .28)), 'yazi')
                    x += w * r.uniform(.6, 1.1)
    xy = dikd(-W, 0, W, D); m.silme(xy, H - .55, [(0, 0), (.10, .06), (.10, .16), (.22, .28), (.30, .40), (.42, .46), (.42, .60), (0, .62)], 'mermer2')
    m.kirma(-W - .1, -.1, W + .1, D + .1, H + .02, .42, 'kursun2', tasma=.35, kal=.10, alt_mat='mermer2')
    if m.lod == 0:                                 # gülle yaraları: kırılmış, açık renkli taş yüzeyi
        r = random.Random(8)
        for cx, cz, R in ((2.75, 3.3, .42), (3.6, 1.7, .3), (-2.9, 4.6, .34), (1.5, 5.35, .25), (-3.9, 2.0, .26), (3.2, 5.1, .22)):
            n = 9; D1 = [(cx + R * r.uniform(.75, 1.2) * cos(2 * pi * i / n), cz + R * r.uniform(.75, 1.15) * sin(2 * pi * i / n)) for i in range(n)]
            for i in range(n):
                a, b = D1[i], D1[(i + 1) % n]; m.poly([(cx, -.075, cz), (a[0], -.09 if abs(a[0]) < 2.6 else -.02, a[1]), (b[0], -.09 if abs(b[0]) < 2.6 else -.02, b[1])], 'yara')

# ------------------------------------------------------------------ kapı kanatları: her kanat dört kırık parçadan (kapalıyken bir bütün)
KW, KZ, PN = 2.24, 5.45, 5
def _kesik(tohum):          # düşey tahtaların kırılma kotları (tahta başına sol ve sağ kenar)
    r = random.Random(tohum); return [(r.uniform(-.28, .28), r.uniform(-.28, .28)) for _ in range(PN)]
KES = {'a': (2.75, _kesik(4)), 'b': (2.35, _kesik(9))}
def kanat(par):             # par: 1 menteşe altı, 2 menteşe üstü, 3 orta altı, 4 orta üstü. Köken parçanın ortası; ön yüz -Y
    def kur(m):
        kir(m); m.over = {k: (a, dict(d, px=512)) for k, (a, d) in MAT.items()}; tah = range(0, 2) if par in (1, 2) else range(2, PN); w = KW / PN; kot, kes = KES['a' if par in (1, 2) else 'b']; alt = par in (1, 3)
        cx, cz = MERKEZ[par]; t = .11
        with m.at(-cx, 0, -cz):
            for i in tah:
                x0, x1 = i * w + .006, (i + 1) * w - .006; k0, k1 = kot + kes[i][0], kot + kes[i][1]; xm = (x0 + x1) / 2; km = (k0 + k1) / 2 + (.16 if i % 2 else -.14)
                uc = [(x1, k1), (xm, km), (x0, k0)]; P = [(x0, .04), (x1, .04)] + uc if alt else [(x0, KZ)] + uc[::-1] + [(x1, KZ)]
                if not alt: P = [(x0, k0), (xm, km), (x1, k1), (x1, KZ), (x0, KZ)]
                m.fill([(x, -t / 2, z) for x, z in P], 'kapi-t'); m.fill([(x, t / 2, z) for x, z in P[::-1]], 'kapi-t')
                n = len(P)
                for j in range(n):
                    a, b = P[j], P[(j + 1) % n]; kir_ = (a in uc and b in uc) if alt else (a[1] < KZ - .01 and b[1] < KZ - .01)
                    m.poly([(a[0], t / 2, a[1]), (a[0], -t / 2, a[1]), (b[0], -t / 2, b[1]), (b[0], t / 2, b[1])][::-1], 'kirik' if kir_ else 'kapi-t')
            X0, X1 = tah[0] * w, (tah[-1] + 1) * w
            for z in ((.35, 1.35) if par == 1 else (3.55, 4.95) if par == 2 else (.35, 1.35) if par == 3 else (3.55, 4.95)):    # demir kuşak ve kabara
                m.box(X0, -t / 2 - .022, z - .075, X1, -t / 2, z + .075, 'demir2', alt=True)
                if m.lod == 0:
                    for k in range(int((X1 - X0) / .22)): m.kutu(X0 + .11 + k * .22, -t / 2 - .035, z - .022, .045, .03, .045, 'demir2', alt=True)
                m.box(X0, t / 2, z - .11, X1, t / 2 + .09, z + .11, 'kapi-t', alt=True)                                              # arka kuşak
            if m.lod == 0:
                r = random.Random(par)
                for z in [q for q in (.8, 1.85, 2.9, 4.25, 5.2) if (q < kot - .35 if alt else q > kot + .35)]:
                    for k in range(int((X1 - X0) / .22)): m.kutu(X0 + .11 + k * .22, -t / 2 - .012, z - .02, .04, .03, .04, 'demir2', alt=True)
            if par in (1, 2): m.box(X0 - .05, -.09, .1 if alt else kot + .5, X0 + .05, .09, kot - .4 if alt else KZ, 'demir2', alt=True)   # menteşe mili
            if par == 3: m.boru([(X1 - .18, -.1, 1.75), (X1 - .18, -.2, 1.68), (X1 - .18, -.2, 1.52), (X1 - .18, -.1, 1.45)], .022, 'demir2', n=6)
    return kur
MERKEZ = {1: (.45, 1.35), 2: (.45, 4.1), 3: (1.57, 1.2), 4: (1.57, 3.9)}

# ------------------------------------------------------------------ duvar, kışlalar
def avlu_duvari(m):         # 8 m modül, 5,0 m yüksek; iki yüzlü moloz, tuğla hatıllı, kiremit harpuştalı
    kir(m); L, H, t = 8., 4.7, .85; h = t / 2
    for s in (0, 180):
        with m.at(0, 0, 0, s):
            z = -.6
            for a, b, q in ((-.6, 1.55, 'moloz'), (1.55, 1.75, 'hatil'), (1.75, 3.2, 'moloz'), (3.2, 3.4, 'hatil'), (3.4, H, 'moloz')) if m.lod < 2 else ((-.6, H, 'moloz'),):
                e = .02 if q == 'hatil' else 0; m.poly([(-L / 2, -h - e, a), (L / 2, -h - e, a), (L / 2, -h - e, b), (-L / 2, -h - e, b)], q, [(0, a), (L, a), (L, b), (0, b)])
                if e and m.lod == 0: m.poly([(-L / 2, -h - e, b), (L / 2, -h - e, b), (L / 2, -h, b), (-L / 2, -h, b)], q)
    for s in (-1, 1): m.poly([(s * L / 2, s * -h, -.6), (s * L / 2, s * h, -.6), (s * L / 2, s * h, H), (s * L / 2, s * -h, H)], 'moloz')
    m.besik(-L / 2, -h, L / 2, h, H, .55, 'kiremit', tasma=.16, kal=.07, alt_mat='hatil', kalkan='moloz')

def pencere(u, v, w=.95, h=1.55, d='pen'): return Op(u, v, w, h, 'dik', .10, d, cerceve=('pervaz', .11, .045), denizlik=('pervaz', .05, .05))
def kisla(gen, der, kat, renk, renk2=None, tohum=1, cumba=True, kapi_u=.5):
    """Taş zemin kat üstünde ahşap kışla; üst katlar eli böğründelerle taşar. Ön (-Y) avluya bakar."""
    def kur(m):
        kir(m); r = random.Random(tohum); X, Y = gen / 2, der / 2; z1 = 3.3; dz = 3.05; cik = .85; r2 = renk2 or renk
        nk = max(3, int(gen / 2.6)); us = [gen * (i + .5) / nk for i in range(nk)]; ku = gen * kapi_u
        ze = [Op(u, 1.25, .8, 1.15, 'dik', .3, 'karanlik', cerceve=('mermer2', .13, .04)) for u in us if abs(u - ku) > 1.7]
        m.duvar((-X, -Y), (X, -Y), -.5, z1, 'moloz', [Op(o.u, o.v + .5, o.w, o.h, 'dik', o.derin, o.dolgu, cerceve=o.cerceve) for o in ze] + [Op(ku, .5, 1.7, 2.75, 'basik', .45, 'k-ahsap', cerceve=('mermer2', .28, .08), basik=.22)])
        yu = [der * (i + .5) / 3 for i in range(3)]
        for a, b in (((X, -Y), (X, Y)), ((-X, Y), (-X, -Y))): m.duvar(a, b, -.5, z1, 'moloz', [Op(u, 1.8, .7, 1.0, 'dik', .3, 'karanlik', cerceve=('mermer2', .12, .04)) for u in yu[:: 2]])
        m.duvar((X, Y), (-X, Y), -.5, z1, 'moloz')
        if m.lod < 2: m.box(ku - X - .62, -Y - .13, 3.02, ku - X + .62, -Y - .05, 3.28, 'kitabe')
        yan = der + cik
        for k in range(kat):
            a, b = z1 + k * dz, z1 + (k + 1) * dz; e = cik; q = renk if k % 2 == 0 else r2
            on = [pencere(u, .75, d=r.choice(['pen', 'pen', 'kaf'])) for u in [gen * (i + .5) / (nk * 2 if gen < 20 else int(nk * 1.6)) for i in range(nk * 2 if gen < 20 else int(nk * 1.6))]]
            m.duvar((-X, -Y - e), (X, -Y - e), a, b, q, on)
            m.duvar((X, -Y - e), (X, Y), a, b, q, [pencere(yan * (i + .5) / 4, .75, d=r.choice(['pen', 'kaf'])) for i in range(4)]); m.duvar((-X, Y), (-X, -Y - e), a, b, q, [pencere(yan * (i + .5) / 4, .75, d=r.choice(['pen', 'kaf'])) for i in range(4)])
            m.duvar((X, Y), (-X, Y), a, b, q, [pencere(gen * (i + .5) / nk, .75) for i in range(nk)] if m.lod < 2 else ())
            if m.lod < 2:
                for x in (-X, X): m.box(x - .1, -Y - e - .05, a, x + .1, -Y - e + .1, b, 'pervaz')
                m.box(-X - .05, -Y - e - .07, a - .09, X + .05, -Y - e, a + .12, 'pervaz', alt=True)
        m.poly([(-X, -Y - cik, z1), (-X, -Y, z1), (X, -Y, z1), (X, -Y - cik, z1)], 'dik')
        if m.lod < 2:
            for i in range(nk + 1):
                x = -X + .15 + (gen - .3) * i / nk; m.boru([(x, -Y - .02, z1 - 1.05), (x, -Y - cik * .55, z1 - .5), (x, -Y - cik + .06, z1 - .05)], .075, 'dik', n=5); 
                if m.lod == 0: m.box(x - .07, -Y - cik, z1 - .16, x + .07, -Y, z1, 'dik', alt=True)
        zs = z1 + kat * dz
        if cumba:           # ortadaki divanhane cumbası
            cw = min(6.4, gen * .3); c0 = -Y - cik; a = zs - dz
            xy = [(-cw / 2, c0), (-cw / 2, c0 - .75), (cw / 2, c0 - .75), (cw / 2, c0)]; m.duvar(xy[0], xy[1], a, zs, r2); m.duvar(xy[2], xy[3], a, zs, r2)
            m.duvar(xy[1], xy[2], a, zs, r2, [pencere(cw * (i + .5) / 5, .7, .92, 1.7) for i in range(5)]); m.poly([(xy[0][0], c0, a), (xy[3][0], c0, a), (xy[2][0], c0 - .75, a), (xy[1][0], c0 - .75, a)], 'dik')
            if m.lod < 2:
                m.box(-cw / 2 - .06, c0 - .82, a - .1, cw / 2 + .06, c0 - .7, a + .12, 'pervaz', alt=True)
                for x in (-cw / 2 + .15, 0, cw / 2 - .15): m.boru([(x, c0 - .01, a - .95), (x, c0 - .4, a - .45), (x, c0 - .7, a - .06)], .07, 'dik', n=5)
            m.kirma(-cw / 2, c0 - .75, cw / 2, c0 + 2.2, zs + .02, .42, 'kiremit', tasma=.75, kal=.13, alt_mat='pervaz')
        zt = m.kirma(-X, -Y - cik, X, Y, zs, .42, 'kiremit', tasma=.95, kal=.15, alt_mat='pervaz')
        for i, u in enumerate((-.32, .06, .36)[: 3 if m.lod < 2 else 2]):
            y = (.18 if i % 2 else -.12) * der; m.box(u * gen - .38, y - .3, zs + .6, u * gen + .38, y + .3, zt + .75, 'siva2'); m.box(u * gen - .46, y - .38, zt + .75, u * gen + .46, y + .38, zt + .9, 'hatil', alt=True)
    return kur
def kisla_yanan(m):         # çatısı çökmüş, kararmış iskelet: taş zemin kat, dikmeler, göğüslemeler, düşmüş mertekler
    kir(m); r = random.Random(5); gen, der = 20., 9.; X, Y = gen / 2, der / 2; z1, dz = 3.3, 3.05
    for a, b, n in (((-X, -Y), (X, -Y), 7), ((X, -Y), (X, Y), 3), ((X, Y), (-X, Y), 7), ((-X, Y), (-X, -Y), 3)):
        L = gen if n == 7 else der; m.duvar(a, b, -.5, z1, 'isli', [Op(L * (i + .5) / n, 1.7, .85, 1.2, 'dik', .35, None) for i in range(n)], kalin=.6, arka=True)
    m.poly([(-X + .6, -Y + .6, .3), (X - .6, -Y + .6, .3), (X - .6, Y - .6, .3), (-X + .6, Y - .6, .3)], 'yanik')
    N = 9 if m.lod < 2 else 5
    for (x0, y0, x1, y1, n) in ((-X, -Y - .7, X, -Y - .7, N), (X, Y, -X, Y, N), (X, -Y - .7, X, Y, 4), (-X, Y, -X, -Y - .7, 4)):
        Hs = [r.choice((1.6, 3.1, 4.4, 6.1, 6.1, 6.1)) for _ in range(n + 1)]
        for i in range(n + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n; h = Hs[i]
            m.box(x - .1, y - .1, z1 - .1, x + .1, y + .1, z1 + h, 'yanik')
            if i < n and r.random() < .8:
                nx, ny = x0 + (x1 - x0) * (i + 1) / n, y0 + (y1 - y0) * (i + 1) / n; m.boru([(x, y, z1 + .1), (nx, ny, z1 + 2.7)], .07, 'yanik', n=4)
        a, b = sorted((x0, x1)); c, d = sorted((y0, y1)); m.box(a - .1, c - .1, z1 - .12, b + .1, d + .1, z1 + .1, 'yanik', alt=True)
        for i in range(n):                                                                           # kat kirişleri: iki dikme de yetişiyorsa, kimi sarkmış
            for q in (dz, 2 * dz - .1):
                if min(Hs[i], Hs[i + 1]) > q - .15 and r.random() < .72:
                    A = (x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, z1 + q); B = (x0 + (x1 - x0) * (i + 1) / n, y0 + (y1 - y0) * (i + 1) / n, z1 + q - (r.uniform(.6, 1.6) if r.random() < .18 else 0)); m.boru([A, B], .09, 'yanik', n=4)
                elif Hs[i] > q - .15 and r.random() < .4:
                    A = (x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, z1 + q); m.boru([A, (A[0] + (x1 - x0) / n * .6, A[1] + (y1 - y0) / n * .6, z1 + q - r.uniform(.3, 1.9))], .08, 'yanik', n=4)
    for i in range(5):                                                                                # yarı yanmış kaplama öbekleri
        u = -X + 1.2 + i * 3.9 + r.uniform(-.5, .5); w = r.uniform(1.4, 2.6); h = r.uniform(.9, 2.2); m.box(u, -Y - .74, z1 + .1, u + w, -Y - .66, z1 + h, 'yanik2', alt=True)
    for i in range(14 if m.lod < 2 else 6):                                                            # çöken çatı mertekleri
        x = r.uniform(-X + 1, X - 1); y = r.uniform(-Y + .5, Y - .5); a = r.uniform(0, pi); L = r.uniform(2.5, 5); z = r.uniform(.5, 1.2); m.boru([(x - cos(a) * L / 2, y - sin(a) * L / 2, z), (x + cos(a) * L / 2, y + sin(a) * L / 2, z + r.uniform(1.5, 4.5))], .08, 'yanik', n=4)

def orta_cami(m):           # sekiz köşeli gövde, sekiz eğimli kurşun çatı, tek minare
    kir(m); R = 9.2; n = 8; P = cokgen(R, n); H = 7.6; L = hypot(P[1][0] - P[0][0], P[1][1] - P[0][1])
    ops = {i: [Op(L * f, 1.9, 1.15, 1.9, 'dik', .3, 'karanlik', cerceve=('mermer2', .18, .05)) for f in (.3, .7)] + [Op(L * f, 5.0, 1.0, 1.5, 'sivri', .25, 'pen', cerceve=('mermer2', .12, .03)) for f in (.3, .7)] for i in range(n)}
    m.cevre(P, -.6, H, 'almasik', ops); m.silme(P, H - .35, [(0, 0), (.12, .08), (.12, .2), (.3, .35), (.3, .5), (0, .52)], 'mermer2')
    m.piramit(P, H + .1, 5.6, 'kursun2', tasma=1.0, kal=.16, alt_mat='pervaz'); m.alem(0, 0, H + 5.5, 1.7)
    m.minare(9.6, 4.6, -.4, 25, 1.05, serefe=1, mat='kesme', korkuluk='mermer2', mat_kulah='kursun2', n=14)

def kasap(m):               # meydandaki et tezgâhları: ahşap direkli sundurma, çengeller, asılı gövdeler
    kir(m); L, D = 9., 3.4; r = random.Random(6)
    for x in (-L / 2 + .15, -1.5, 1.5, L / 2 - .15):
        m.box(x - .09, -D / 2, 0, x + .09, -D / 2 + .18, 2.75, 'dik'); m.box(x - .09, D / 2 - .18, 0, x + .09, D / 2, 3.35, 'dik')
        if m.lod < 2: m.boru([(x, -D / 2 + .1, 2.1), (x + .5, -D / 2 + .1, 2.65)], .05, 'dik', n=4)
    m.box(-L / 2, -D / 2, 2.6, L / 2, -D / 2 + .16, 2.78, 'dik', alt=True); m.poly([(-L / 2, D / 2 - .1, 0), (L / 2, D / 2 - .1, 0), (L / 2, D / 2 - .1, 3.3), (-L / 2, D / 2 - .1, 3.3)], 'boz'); m.poly([(-L / 2, D / 2, 0), (L / 2, D / 2, 0), (L / 2, D / 2, 3.3), (-L / 2, D / 2, 3.3)][::-1], 'boz')
    m.tekyon(-L / 2, -D / 2, L / 2, D / 2, 2.78, 3.4, 'kiremit', tasma=.7, yan=.25, kal=.08, alt_mat='dik')
    for x in (-3, 0, 3):    # kütük tezgâhlar
        m.box(x - 1.05, -.75, .72, x + 1.05, -.1, .84, 'pervaz', alt=True)
        for a in (-.95, .85): m.box(x + a, -.7, 0, x + a + .1, -.15, .72, 'dik')
    m.boru([(-L / 2 + .2, .35, 2.45), (L / 2 - .2, .35, 2.45)], .035, 'demir2', n=5)
    for x in [-3.9, -3.3, -1.9, -.7, .2, 2.4, 3.2] if m.lod < 2 else []:
        m.boru([(x, .35, 2.45), (x, .35, 2.28)], .012, 'demir2', n=3)
        if r.random() < .6:
            with m.at(x, .35, 1.1, r.uniform(0, 180), (1, .62, 1)): m.torna([(.02, 0), (.13, .08), (.19, .35), (.17, .7), (.11, .95), (.05, 1.15), (0, 1.18)], 9, 'et')

def kazan(m):               # meydana çıkarılan ocak kazanı: bakır, kulplu, üstü kapaksız; yanında kepçe
    kir(m); n = 22; m.torna([(0, .10), (.30, .11), (.55, .22), (.68, .45), (.70, .75), (.66, .92), (.74, .96), (.74, 1.0), (.66, 1.0)], n, 'kurum' if m.lod == 2 else 'bakir'); m.torna([(.66, 1.0), (.63, .8), (.60, .5), (.4, .3), (0, .26)], n, 'kurum')
    for s in (0, 180):
        with m.at(0, 0, 0, s): m.boru([(.68, -.16, .82), (.86, -.14, .86), (.90, 0, .87), (.86, .14, .86), (.68, .16, .82)], .024, 'demir2', n=6)
    for k in range(3): a = 2 * pi * k / 3 + .4; m.boru([(.5 * cos(a), .5 * sin(a), .22), (.62 * cos(a), .62 * sin(a), 0)], .035, 'demir2', n=5)

# ------------------------------------------------------------------ topçu
def teker(m, x, y, r, mat='kundak'):
    n = 26 if m.lod == 0 else 12; e = .05; ic = r - .09; P = [(cos(2 * pi * i / n), sin(2 * pi * i / n)) for i in range(n + 1)]
    for (a, b), (c, d) in zip(P, P[1:]):
        m.poly([(x + e, y + r * a, r + r * b), (x + e, y + r * c, r + r * d), (x - e, y + r * c, r + r * d), (x - e, y + r * a, r + r * b)][::-1], 'demir2'); m.poly([(x + e, y + ic * a, r + ic * b), (x + e, y + ic * c, r + ic * d), (x - e, y + ic * c, r + ic * d), (x - e, y + ic * a, r + ic * b)], mat)
        for q in (1, -1): f = [(x + q * e, y + ic * a, r + ic * b), (x + q * e, y + r * a, r + r * b), (x + q * e, y + r * c, r + r * d), (x + q * e, y + ic * c, r + ic * d)]; m.poly(f if q > 0 else f[::-1], mat)
    for k in range(12 if m.lod == 0 else 6): t = 2 * pi * k / (12 if m.lod == 0 else 6); m.boru([(x, y + .07 * cos(t), r + .07 * sin(t)), (x, y + (ic + .02) * cos(t), r + (ic + .02) * sin(t))], .026, mat, n=4)
    for q in (1, -1):
        g = [(q * .03, .11), (q * .12, .10), (q * .16, .06), (q * .16, 0)]
        for (x0, r0), (x1, r1) in zip(g, g[1:]):
            for i in range(9): a, b = 2 * pi * i / 9, 2 * pi * (i + 1) / 9; f = [(x + x0, y + r0 * cos(a), r + r0 * sin(a)), (x + x0, y + r0 * cos(b), r + r0 * sin(b)), (x + x1, y + r1 * cos(b), r + r1 * sin(b)), (x + x1, y + r1 * cos(a), r + r1 * sin(a))]; m.poly(f if q > 0 else f[::-1], 'demir2')
def namlu(m, L, R, mat='tunc2'):   # Y ekseninde yatan namlu: ağız -Y ucunda, kuyruk +Y; köken muylularda
    n = 18 if m.lod == 0 else 9; pr = [(0, .47), (.045, .465), (.05, .42), (.02, .40), (R * 1.22, .385), (R * 1.28, .34), (R * 1.12, .32), (R * 1.08, .05), (R * 1.16, .04), (R * 1.16, .0), (R * .96, -.01), (R * .9, -.3), (R * .98, -.31), (R * .98, -.34), (R * .82, -.35), (R * .74, -.56), (R * .95, -.6), (R * 1.0, -.625), (R * .86, -.64), (R * .52, -.64), (R * .5, -.45), (0, -.45)]
    P = [(r, y * L) for r, y in pr]
    for (r0, y0), (r1, y1) in zip(P, P[1:]):
        for i in range(n):
            a, b = 2 * pi * i / n, 2 * pi * (i + 1) / n; q = [(r0 * cos(a), y0, r0 * sin(a)), (r0 * cos(b), y0, r0 * sin(b)), (r1 * cos(b), y1, r1 * sin(b)), (r1 * cos(a), y1, r1 * sin(a))]
            q = [p for k, p in enumerate(q) if hypot(p[0] - q[k - 1][0], p[1] - q[k - 1][1], p[2] - q[k - 1][2]) > 1e-6]
            if len(q) > 2: m.poly(q, mat if y1 > -.63 * L or r1 > R * .6 else 'demir2')
def top(m):                 # tunç sahra topu, iki tekerlekli ahşap kundak; ağız -Y'ye (öne) bakar
    kir(m); r = .72
    for x in (-.78, .78): teker(m, x, 0, r)
    m.boru([(-.8, 0, r), (.8, 0, r)], .055, 'demir2', n=6)
    for s in (-1, 1):       # yanaklar: dingilden geriye, yere iner
        a, b = s * .2, s * .29; x0, x1 = min(a, b), max(a, b); pr = [(-.42, .80), (-.42, .98), (.25, 1.02), (.7, .86), (2.3, .16), (2.3, .0), (2.0, .0), (.5, .62)]
        for x, ters in ((x0, False), (x1, True)):
            f = [(x, y, z) for y, z in pr]; m.fill(f if not ters else f[::-1], 'kundak')
        for (y0, z0), (y1, z1) in zip(pr, pr[1:] + pr[:1]): m.poly([(x0, y0, z0), (x1, y0, z0), (x1, y1, z1), (x0, y1, z1)], 'kundak')
    for y, z in ((.62, .72), (1.3, .44), (2.1, .06)): m.box(-.2, y - .06, z - .05, .2, y + .06, z + .08, 'kundak', alt=True)
    m.box(-.31, 2.2, 0, .31, 2.36, .13, 'demir2'); m.boru([(0, 2.36, .08), (0, 2.55, .12), (0, 2.6, .05), (0, 2.45, .0)], .025, 'demir2', n=5)
    with m.at(0, -.05, 1.06): m.boru([(-.33, 0, 0), (.33, 0, 0)], .05, 'tunc2', n=8); namlu(m, 1.75, .165)
    m.box(-.1, .5, .82, .1, .72, .93, 'kundak')
def havan(m):               # humbara havanı: kısa, dik tunç namlu, ahşap kızak yatak
    kir(m); m.box(-.55, -.9, 0, -.2, .95, .34, 'dik'); m.box(.2, -.9, 0, .55, .95, .34, 'dik')
    for y in (-.7, 0, .72): m.box(-.2, y - .1, .04, .2, y + .1, .28, 'dik')
    for s in (-1, 1): m.box(s * .4 - .1, -.28, .34, s * .4 + .1, .3, .6, 'dik')
    m.boru([(-.5, 0, .62), (.5, 0, .62)], .07, 'demir2', n=8)
    from mathutils import Matrix
    o = m._mat; m._mat = o @ Matrix.Translation((0, 0, .66)) @ Matrix.Rotation(radians(-32), 4, 'X'); n = 18 if m.lod == 0 else 9    # ağız öne (−Y) ve yukarı
    m.torna([(0, -.34), (.13, -.33), (.21, -.22), (.23, -.02), (.21, .1), (.25, .12), (.25, .18), (.235, .2), (.235, .62), (.28, .64), (.28, .74), (.2, .75), (.19, .3), (0, .28)], n, 'tunc2'); m._mat = o
def gulle_yigini(m):
    kir(m); d = .15
    if m.lod == 2: m.piramit([(-.2, -.2), (.2, -.2), (.2, .2), (-.2, .2)], .02, .36, 'gulle'); return
    for k in range(3):
        n = 3 - k
        for i in range(n):
            for j in range(n):
                with m.at((i - (n - 1) / 2) * d, (j - (n - 1) / 2) * d, d / 2 + k * d * .72): m.torna([(0, -d / 2)] + [(d / 2 * cos(a), d / 2 * sin(a)) for a in [radians(q) for q in (-55, -20, 20, 55)]] + [(0, d / 2)], 8 if m.lod == 0 else 5, 'gulle')
def humbara(m):
    kir(m); d = .3
    if m.lod == 2: m.box(-.12, -.12, -.12, .12, .12, .12, 'gulle', alt=True); return
    m.torna([(0, -d / 2)] + [(d / 2 * cos(radians(q)), d / 2 * sin(radians(q))) for q in (-60, -30, 0, 30, 60)] + [(0, d / 2)], 12 if m.lod == 0 else 7, 'gulle')

def barikat(m):             # kapının arkasına yığılmış iri taşlar
    kir(m); r = random.Random(12)
    for i in range(11 if m.lod < 2 else 5):
        x, y, z = r.uniform(-.95, .95), r.uniform(-.7, .7), 0; s = r.uniform(.28, .46); z = 0 if i < 6 else r.uniform(.35, .6)
        with m.at(x if i < 6 else x * .6, y if i < 6 else y * .6, z, r.uniform(0, 90)):
            a, b, h = s * r.uniform(.9, 1.4), s, s * r.uniform(.8, 1.2); j = lambda q: q * r.uniform(.82, 1.08); A = [(-a / 1.2, -b / 1.2, -.06), (a / 1.2, -b / 1.2, -.06), (a / 1.2, b / 1.2, -.06), (-a / 1.2, b / 1.2, -.06)]
            B = [(j(x_), j(y_), h * .5) for x_, y_, _ in [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0)]]; C = [(j(x_) * .75, j(y_) * .75, h * r.uniform(.9, 1.1)) for x_, y_, _ in [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0)]]; m.loft([A, B, C], 'yara' if i % 3 else 'moloz', ust=True)
def sirik(m):               # büyük sancak sırığı (5,2 m); bezi hava katmanı çizer
    kir(m); m.torna([(.028, 0), (.024, 5.0), (0, 5.02)], 7, 'dik'); m.torna([(.03, 4.95), (.07, 5.02), (.085, 5.1), (.05, 5.2), (.02, 5.26), (0, 5.45)], 9, 'yazi')
def tomar(m):               # top harbisi: uzun sap, ucunda post sarılı baş (tutuş 0,0,0; sap Z boyunca)
    kir(m); m.torna([(.02, -.9), (.02, 1.25), (0, 1.26)], 6, 'pervaz'); m.torna([(.02, 1.2), (.065, 1.22), (.07, 1.5), (.05, 1.54), (0, 1.55)], 9, 'bez2'); m.torna([(0, -1.02), (.05, -1.0), (.05, -.88), (.0, -.87)], 8, 'dik')

g = {'on': ((-7, -15, 2.4), (0, 0, 4), 34), 'arka': ((8, 16, 5), (0, 0, 4), 34)}
gk = {'on': ((-14, -24, 3), (0, 0, 6), 30), 'ust': ((20, -22, 17), (0, 0, 5), 34)}
ge = {'on': ((-2.6, -3.6, 1.9), (0, 0, .8), 40)}
gp = {'on': ((-2.2, -4.2, .8), (0, 0, 0), 40), 'arka': ((2.2, 4.2, .8), (0, 0, 0), 40)}
uret(__file__, [
    dict(id='kapi', ad='Etmeydanı Kapısı (1721 yenilemesi), 1826', kur=kapi, butce=(9000, 1800, 500), gorus=g),
    *[dict(id=f'kanat-{p}', ad=f'Etmeydanı kapı kanadı, parça {p}', kur=kanat(p), butce=(2600, 700, 300), gorus=gp) for p in (1, 2, 3, 4)],
    dict(id='duvar', ad='Etmeydanı avlu duvarı, 8 m', kur=avlu_duvari, butce=(400, 200, 60), gorus={'on': ((-6, -10, 2), (0, 0, 2.5), 34)}),
    dict(id='kisla-a', ad='Yeniçeri kışlası, üç katlı, aşı boyalı', kur=kisla(24, 10, 2, 'asi', 'asi', 3), butce=(12000, 2500, 500), gorus=gk),
    dict(id='kisla-b', ad='Yeniçeri kışlası, dört katlı, boyasız', kur=kisla(17, 9, 3, 'ciplak', 'boz', 8, kapi_u=.32), butce=(12000, 2500, 500), gorus=gk),
    dict(id='kisla-c', ad='Yeniçeri kışlası, iki katlı, sarı boyalı', kur=kisla(18, 9, 1, 'asi2', 'asi2', 5, cumba=False), butce=(8000, 1800, 500), gorus=gk),
    dict(id='kisla-yanan', ad='Yeniçeri kışlası, yanmış', kur=kisla_yanan, butce=(4000, 2000, 900), gorus=gk),
    dict(id='orta-cami', ad='Orta Cami, 1826', kur=orta_cami, butce=(9000, 2500, 700), gorus={'on': ((-24, -34, 4), (2, 0, 9), 30)}),
    dict(id='kasap', ad='Etmeydanı kasap sundurması', kur=kasap, butce=(2500, 900, 300), gorus={'on': ((-6, -8, 1.8), (0, 0, 1.6), 34)}),
    dict(id='kazan', ad='Ocak kazanı', kur=kazan, butce=(1500, 700, 300), gorus=ge), dict(id='top', ad='Tunç sahra topu', kur=top, butce=(4500, 1500, 900), gorus={'on': ((-3, -4, 1.7), (0, .6, .8), 36), 'yan': ((5, 1, 1.4), (0, .6, .8), 36)}),
    dict(id='havan', ad='Humbara havanı', kur=havan, butce=(1500, 700, 300), gorus=ge), dict(id='gulle-yigini', ad='Demir gülle yığını', kur=gulle_yigini, butce=(1400, 500, 300), gorus={'on': ((-.8, -1.2, .6), (0, 0, .2), 40)}),
    dict(id='humbara', ad='Havan humbarası', kur=humbara, butce=(400, 200, 200)), dict(id='barikat', ad='Barikat taşları', kur=barikat, butce=(400, 300, 200), gorus=ge), dict(id='sirik', ad='Sancak sırığı', kur=sirik, butce=(300, 200, 100)), dict(id='tomar', ad='Top harbisi', kur=tomar, butce=(300, 200, 100)),
])
