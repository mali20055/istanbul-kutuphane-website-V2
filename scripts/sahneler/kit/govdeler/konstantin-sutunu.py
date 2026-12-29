"""Konstantin Sütunu (Çemberlitaş): ortak gövde. Ölçüler Mamboury & Vett 1929-30 (Yoncacı Arslan 2016 üzerinden).
Orijin: sütun ekseni, ÖZGÜN forum döşemesi (bugünkü zemin +2,35 m). Ön (-Y) = doğu.

kur(m, hal='330')  -> basamak, kaide, 8 tambur, yaldızlı çelenk, Korint başlık, heykel kaidesi. Heykeli dönemin build.py'si koyar (z = HEYKEL_Z).
kur(m, hal='1453') -> 7 tambur, çelenkler çıplak porfir, I. Manuel'in taş örgü tepesi ve toskan başlığı (1106 sonrası), haç. Heykel yok.
kur(m, hal='1890') -> 1453 gövdesi + demir çemberler + 1779 kılıfı (zemin +2,35 m'de, krepis toprak altında: zemin=2.35 verilirse her şey o kadar aşağı iner).
Parçalar tek tek de çağrılabilir: krepis, kaide, tamburlar, celenk, manuel_tepesi, cemberler, kilif.
"""
from ist3d import *

R0, R1 = 1.45, 1.30                       # gövde alt/üst yarıçap
Z_KREPIS, Z_KAIDE, Z_GOVDE, H_TAMBUR = 2.0, 8.5, 9.7, 3.2
def ust(n=8): return Z_GOVDE + n * H_TAMBUR
BASLIK_H, HEYKEL_KAIDE = 2.6, 1.5
HEYKEL_Z = ust(8) + BASLIK_H + HEYKEL_KAIDE        # 39,40
MALZEME = {'porfir-s': ('porfir', dict(renk='#5B2B30')), 'basamak-m': ('mermer-blok', dict(blok=(2., .4))), 'celenk-y': ('yaldiz', dict(renk='#C9A24A', leke='#A9822F'))}

def yaricap(z, n=8): return R0 + (R1 - R0) * max(0, min(1, (z - Z_GOVDE) / (n * H_TAMBUR)))

def celenk(m, R, z, mat, rb=.275, cik=.19, n=24):
    """Defne çelengi: gövdeyi saran şişkin halka ve üst üste binen yapraklar. z: halkanın ortası."""
    k = 4 if m.lod == 0 else 2; prof = [(R + cik * cos(-pi / 2 + pi * i / k), z + rb * sin(-pi / 2 + pi * i / k)) for i in range(k + 1)]; prof = [(R - .02, z - rb)] + prof[1:-1] + [(R - .02, z + rb)]
    if m.lod == 2: m.torna([(R - .1, z - rb), (R + cik, z), (R - .1, z + rb)], 8, mat, en_az=8); return      # uzakta sekiz kenarlı altın kuşak
    m.torna(prof, 40, mat, uvr=R, en_az=16)
    if m.lod: return
    S = lambda a, q, o: ((R + (cik + o) * cos(q)) * cos(a), (R + (cik + o) * cos(q)) * sin(a), z + (rb + o) * sin(q)); L = TAU / n * 1.45
    for s, q in enumerate((-.80, 0, .80)):
        for i in range(n):
            a = TAU * (i + .5 * (s % 2)) / n; e = .42
            A, B, C, D, E = S(a, q, .0), S(a + L * .45, q - e, .010), S(a + L, q, .085), S(a + L * .45, q + e, .010), S(a + L * .45, q, .07)
            m.poly([A, B, E], mat); m.poly([B, C, E], mat); m.poly([C, D, E], mat); m.poly([D, A, E], mat)

def krepis(m, mat='basamak-m', kotlar=5):
    with m.part('krepis'):
        for i in range(5):
            w = 11.25 - .75 * i; z = .4 * i
            if m.lod == 2 and i not in (0, 4): continue
            z1 = z + .4 if m.lod < 2 else (1. if i == 0 else 2.); z0 = z if m.lod < 2 else (0 if i == 0 else 1.)
            if m.lod == 2: w = 10.9 if i == 0 else 9.0
            if m.lod == 0:   # hafif pahlı basamak; üst yüz yalnız görünen şerit (altındaki basamağı örtme payı 5 cm)
                q, p = w / 2, .03; m.loft([[(a * q, b * q, z0) for a, b in SQ], [(a * q, b * q, z1 - p) for a, b in SQ], [(a * (q - p), b * (q - p), z1) for a, b in SQ]], mat, ust=True)
            else: m.kutu(0, 0, z0, w, w, z1 - z0, mat)
SQ = ((-1, -1), (1, -1), (1, 1), (-1, 1))

def kaide(m, mat='mermer', pano=None):
    """3,8 m kare kaide, 2,00 → 8,50; profilli ayak ve başlık, dört yüzde çerçeveli pano. pano(m, yuz): yerel çerçevede kabartma (x -1.4..1.4, y=0 zemin yüzü, z 3.35..7.0)."""
    q = 1.9; K = [(a * (q - .12), b * (q - .12)) for a, b in SQ]
    with m.part('kaide'):
        if m.lod == 2: m.kutu(0, 0, 2., 3.8, 3.8, 6.5, mat); m.kutu(0, 0, 8.5, 3.1, 3.1, 1.3, mat, ust=False); return      # ikinci kutu: gövdeyle kaide arası boş kalmasın
        m.kutu(0, 0, 2.0, 4.3, 4.3, .32, mat)
        m.silme(K, 2.32, [(.34, 0), (.36, .08), (.32, .16), (.20, .20), (.14, .30), (.18, .36), (.17, .42), (.02, .52), (0, .52)], mat)
        g = .06
        for i in range(4):
            with m.at(rot=90 * i):
                y = -(q - .12)
                if m.lod == 0:
                    m.duvar((-q + .12, y), (q - .12, y), 2.8, 7.75, mat, [Op(q - .12, .42, 2.86, 4.02, 'dik', derin=g + .02, dolgu=mat, cerceve=(mat, .10, .035))])
                    if pano:
                        with m.at(0, y + g + .02, 0): pano(m, i)
                else: m.duvar((-q + .12, y), (q - .12, y), 2.8, 7.75, mat)
        m.silme(K, 7.65, [(0, 0), (.04, .04), (.04, .12), (.10, .20), (.12, .30), (.30, .38), (.32, .40), (.32, .58), (.38, .66), (.38, .75), (0, .85)], mat)
        m.poly([(a * 1.78, b * 1.78, 8.5) for a, b in SQ], mat)
        m.kutu(0, 0, 8.5, 3.5, 3.5, .34, mat)
        m.torna([(1.70, 8.84), (1.75, 8.93), (1.74, 9.05), (1.66, 9.13), (1.57, 9.15), (1.53, 9.22), (1.54, 9.30), (1.60, 9.33), (1.66, 9.40), (1.64, 9.50), (1.55, 9.55), (1.47, 9.70)], 40, mat)

def tamburlar(m, n=8, mat='porfir-s', ilk=0):
    with m.part('govde'):
        for i in range(ilk, n):
            z0 = Z_GOVDE + i * H_TAMBUR; z1 = z0 + H_TAMBUR
            if m.lod == 2:
                if i == ilk: m.torna([(R0, z0), (yaricap(ust(n), n), ust(n))], 8, mat, en_az=8)
                continue
            ara = (0, .5, 1.1, 2.1, 2.7, 3.2) if m.lod == 0 else (0, 3.2)      # ara halkalar: çelengin gölgesi bütün tambura yayılmasın
            for a, b in zip(ara, ara[1:]): m.torna([(yaricap(z0 + a, n), z0 + a), (yaricap(z0 + b, n), z0 + b)], 32, mat, uvr=R0, en_az=16)

def celenkler(m, n=8, mat='celenk-y'):
    with m.part('celenkler'):
        for i in range(n): z = Z_GOVDE + i * H_TAMBUR + (.30 if i == 0 else 0); celenk(m, yaricap(z, n), z, mat)

def baslik_korint(m, z, mat='mermer'):
    with m.part('baslik'):
        if m.lod == 2: m.torna([(1.3, z), (2.1, z + 2.6)], 8, mat, en_az=6, ust=True); m.kutu(0, 0, z + 2.6, 2.1, 2.1, HEYKEL_KAIDE, mat); return
        m._korint(R1, z, BASLIK_H, 2.9, mat, 3.75)
        m.kutu(0, 0, z + BASLIK_H, 2.4, 2.4, .18, mat); m.kutu(0, 0, z + BASLIK_H + .18, 2.1, 2.1, HEYKEL_KAIDE - .4, mat, ust=False)
        m.silme([(a * 1.05, b * 1.05) for a, b in SQ], z + BASLIK_H + HEYKEL_KAIDE - .22, [(0, 0), (.06, .04), (.15, .10), (.15, .20), (.12, .22), (0, .22)], mat); m.poly([(a * 1.05, b * 1.05, z + BASLIK_H + HEYKEL_KAIDE) for a, b in SQ], mat)

def manuel_tepesi(m, n=7, mat='mermer-blok', hac=True, h=3.1):
    """1106 sonrası: 10 sıra mermer örgü ve kaba toskan başlık."""
    z = ust(n); r = R1
    with m.part('manuel-tepesi'):
        m.torna([(r - .05, z + .2), (r - .05, z + h - .9), (r + .05, z + h - .85), (r + .06, z + h - .7), (r, z + h - .62)], 40, mat, uvr=r, en_az=12)
        A = [(r * cos(TAU * (i + .5) / 16), r * sin(TAU * (i + .5) / 16), z + h - .62) for i in range(16)]; w = 1.75
        B = [(max(-w, min(w, 2.6 * cos(TAU * (i + .5) / 16))), max(-w, min(w, 2.6 * sin(TAU * (i + .5) / 16))), z + h - .05) for i in range(16)]
        if m.lod < 2: m.loft([A, B], 'mermer')
        m.kutu(0, 0, z + h - .05, 3.6, 3.6, .3, 'mermer', alt=True)
        if hac: m.alem(0, 0, z + h + .2, 3.2, 'demir', 'hac')
    return z + h + .25

def cemberler(m, n=7, mat='demir'):
    """Osmanlı demir çemberleri (~1515'ten): tambur başına iki."""
    if m.lod == 2: return
    with m.part('cemberler'):
        for i in range(n):
            for d in (.95, 2.15): z = Z_GOVDE + i * H_TAMBUR + d; r = yaricap(z, n); m.torna([(r + .005, z - .07), (r + .045, z - .07), (r + .045, z + .07), (r + .005, z + .07)], 40, mat, uvr=r, en_az=16)

def kilif(m, mat='kesme-tas-kucuk', zemin=2.35):
    """1779 kaide kılıfı (fotoğraf ve Gurlitt): yukarı daralan iki kademeli kare örgü, gövdenin ilk tamburunu sarar."""
    with m.part('kilif'):
        P = lambda w, z: [(a * w, b * w, z) for a, b in SQ]
        m.loft([P(4.2, zemin - 1.4), P(4.15, zemin), P(4.05, zemin + .9)], mat, ust=True); m.loft([P(3.55, zemin + .9), P(3.0, zemin + 5.6)], mat, ust=True)
        m.loft([P(2.75, zemin + 5.6), P(2.45, zemin + 8.4)], mat, ust=True); m.torna([(2.42, zemin + 8.4), (2.5, zemin + 8.7), (2.3, zemin + 8.95), (1.5, zemin + 9.6)], 24, mat)

def kur(m, hal='330', pano=None, zemin=0.):
    for k, v in MALZEME.items(): m.over.setdefault(k, v)
    if hal == '330':
        krepis(m); kaide(m, pano=pano); tamburlar(m, 8); celenkler(m, 8); baslik_korint(m, ust(8)); return HEYKEL_Z
    with m.at(0, 0, -zemin):
        if zemin < 2: krepis(m)
        if hal == '1453': kaide(m, pano=pano)
        else: kilif(m); cemberler(m)
        tamburlar(m, 7); celenkler(m, 7, 'porfir-s'); return manuel_tepesi(m, 7) - zemin
