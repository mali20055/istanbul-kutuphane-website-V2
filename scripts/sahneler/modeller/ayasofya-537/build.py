"""Ayasofya, 27 Aralık 537: ilk, basık kubbesiyle. 1453/1890 gövdesinin (kit/govdeler/ayasofya.py) ölçüsünden türetilir.
Yok: minare, çan kulesi, batı uçan payandaları (orta-geç Bizans), 1317 doğu payandaları, yan ek odalar.
Var: Prokonnesos mermeri kaplı batı yüzü ve alt kat, taze tuğla üst kat, 6 m daha alçak kubbe, üç revaklı atrium, Iasos mermeri çeşme.
Eksen (Blender): kubbe merkezi (0, 0); batı -Y, güney +X. Tarifte r: -90 → batı -X, güney +Z.
python build.py [--hizli] [kilise|atrium|araba]"""
import math, random, sys
from math import cos, sin, pi, radians, hypot
from pathlib import Path
KOK = Path(__file__).resolve().parent
for p in ('kit/govdeler', 'kit'): sys.path.insert(0, str(KOK.parents[1] / p))
import bpy
from coklu import uret
from ist3d import uretim
import ayasofya as A
from _bizans import *
from mathutils import Vector

D.tanim('tugla-537', D.orgu, (7.2, 7.2), siralar=[(.09, 'tugla')] * 80, tugla='#B4745A', harc='#DCC9B0', derz=.045, tugla_boy=.37, kabar=.005, egri=.002, jitter=.09)
D.tanim('mermer-kaplama', D.mermer, (8, 8), blok=(1.0, 2.0), renk='#DDD8CC', guc=.32, rough=.55)
D.tanim('iasos', D.mermer, (3, 3), renk='#A4685C', guc=.9, rough=.35)
D.tanim('su-537', D.duz, (2, 2), renk='#3B5A5C', rough=.06)
T5 = dict(tugla='#8E4E39', harc='#BCA78C')
OVER = {'ana': ('tugla-537', T5), 'ek': ('tugla-537', T5), 'kap': ('mermer-kaplama', {}), 'timpan': ('tugla-537', T5), 'kemer': ('tugla-537', T5),
        'silme': ('mermer-blok', dict(renk='#E2DDD1')), 'kursun': ('kursun', dict(renk='#A2A9B1')), 'kursun-koyu': ('kursun', dict(renk='#8B929B', en=.6)),
        'pencere': ('p-bizans', dict(cerceve='#D6CFC0', nx=6, ny=10, kalin=.08)), 'mermer': ('mermer-blok', dict(renk='#E2DDD1')), 'kiremit': ('kiremit-bizans', dict(renk='#B06A50')),
        'doseme': ('mermer-doseme', dict(renk='#D3CEC2')), 'mozaik': ('yaldiz', {}), 'tahta': ('ahsap', dict(renk='#7A5436'))}
KEM = ('mermer', .42, .05)

def kapla(m, bolum, z, renkler=('ana', 'ek'), yeni='kap'):
    """Bölümün z kotundan aşağısındaki tuğla yüzleri mermer levhaya çevirir (yüzler kotta kesilir)."""
    F = m.parts.get(bolum)
    if not F: return
    o = []
    for Q, mat, uv, ton in F:
        if mat not in renkler: o.append((Q, mat, uv, ton)); continue
        zs = [q.z for q in Q]
        if max(zs) <= z + 1e-4: o.append((Q, yeni, uv, ton)); continue
        if min(zs) >= z - 1e-4: o.append((Q, mat, uv, ton)); continue
        uv = [tuple(u) for u in uv]; tl = list(ton) if isinstance(ton, (list, tuple)) else None
        for alt in (True, False):
            P, U, T = [], [], []
            for i in range(len(Q)):
                j = (i + 1) % len(Q); a, b = Q[i], Q[j]; ia, ib = (a.z <= z) == alt, (b.z <= z) == alt
                if ia: P.append(a.copy()); U.append(uv[i]); T.append(tl[i] if tl else 0)
                if ia != ib:
                    t = (z - a.z) / (b.z - a.z); P.append(a.lerp(b, t)); U.append(tuple(uv[i][k] + (uv[j][k] - uv[i][k]) * t for k in (0, 1))); T.append(tl[i] + (tl[j] - tl[i]) * t if tl else 0)
            if len(P) > 2: o.append((P, yeni if alt else mat, U, T if tl else ton))
    m.parts[bolum] = o

def kubbe537(m):
    """İlk kubbe: pandantiflerin eğrisini sürdüren basık tas; tepe bugünkünden ~6 m alçak (dış tepe 49,9 m)."""
    with m.part('kubbe'):
        z = 40.45; R = 17.7; H = 2.5; n = 40; zt = z + .45 + H
        if m.lod < 2: m.torna([(R + .3, z), (R + .6, z + .1), (R + .6, z + .35), (R, z + .45)], 80, 'silme')
        if m.lod == 0: m.dilim(R, z + .45, zt, 'ana', [Op(M.aciu(R, 360 * (i + .5) / n), .2, 1.45, 2.1, 'kemer', derin=.7, dolgu='pencere') for i in range(n)], 0, 360, 80)
        elif m.lod == 1: m.dilim(R, z + .45, zt, 'ana', [Op(M.aciu(R, 360 * (i + .5) / n), .2, 1.45, 2.1, 'dik', dolgu='karanlik') for i in range(n)], 0, 360, 80)
        else: m.torna([(R, z), (R, zt)], 40, 'ana')
        if m.lod == 0:
            for i in range(n):
                with m.at(rot=360 * i / n): m.box(R - .1, -.36, z + .45, R + .42, .36, zt - .25, 'ana', ust=False); m.poly([(R + .46, -.4, zt - .27), (R + .46, .4, zt - .27), (R - .1, .4, zt + .12), (R - .1, -.4, zt + .12)], 'kursun')
        if m.lod < 2: m.halka_silme(R, zt - .1, [(0, 0), (.2, .06), (.38, .2), (.38, .32), (0, .36)], 'silme', 80)
        r0, h = R + .30, 6.7; Rs = (r0 * r0 + h * h) / (2 * h); z0 = zt + .2; zc = z0 + h - Rs; a0 = math.asin(r0 / Rs); k = {0: 10, 1: 6, 2: 3}[m.lod]
        pr = [(Rs * sin(a0 * (1 - i / k)), zc + Rs * cos(a0 * (1 - i / k))) for i in range(k)] + [(0, zc + Rs)]
        old = m.lod; m.lod = 0; m.torna(pr, {0: 80, 1: 40, 2: 16}[old], 'kursun', uvr=15.28); m.lod = old
        if m.lod == 0:
            for i in range(n):
                with m.at(rot=360 * i / n):
                    for p, q in zip(pr[:8], pr[1:9]):
                        w0, w1 = .27 * p[0] / r0 + .05, .27 * q[0] / r0 + .05; c = .08
                        P = lambda e, w, s: (e[0] + c * e[0] / Rs, s * w, e[1] + c * (e[1] - zc) / Rs); m.poly([P(p, w0, -1), P(p, w0, 1), P(q, w1, 1), P(q, w1, -1)], 'kursun')
        T = zc + Rs
        if m.lod < 2: m.torna([(1.0, T - .12), (1.0, T + .2), (.55, T + .5), (.3, T + .75)], 16, 'yaldiz', ust=True)
        m.alem(0, 0, T + .65, 3.4, 'yaldiz', 'hac')

def narteks537(m):
    with m.part('narteks'):
        X = 30.6; Y0, Y1 = -48.3, -38.3; Z = 20.6; n = 9
        ops = [A.pen(2 * X * (i + .5) / n, 2.3, 3.7, 5.3, ('mermer', .5, .06)) for i in range(n)]
        m.duvar((-X, Y0), (X, Y0), 11.2, Z, 'kap', ops)
        if m.lod == 0:
            for i in range(n):
                x = -X + 2 * X * (i + .5) / n
                for d in (-.65, .65): m.kutu(x + d, Y0 + .25, 13.5, .20, .3, 4.4, 'mermer', ust=False)
                m.kutu(x, Y0 + .25, 16.3, 3.7, .26, .22, 'mermer', alt=True)
        if m.lod < 2:
            for i in range(n - 1): x = -X + 2 * X * (i + 1) / n; m.box(x - .6, Y0 - .3, 11.2, x + .6, Y0, 19.9, 'mermer', ust=True)
        for a, b in (((X, Y0), (X, Y1)), ((-X, Y1), (-X, Y0))): m.duvar(a, b, 0, Z, 'kap', [A.pen(3.6, 12.6, 2.4, 5.), Op(3.4, 0, 2.6, 4.8, 'dik', derin=.7, dolgu='k-tunc', cerceve=('mermer', .45, .08))])
        m.silme([(-X, Y1), (-X, Y0), (X, Y0), (X, Y1)], Z - .5, [(0, 0), (.2, .12), (.36, .36), (.36, .52), (0, .56)], 'mermer', kapali=False)
        m.tekyon(-X, Y0, X, Y1, Z, 22.9, 'kursun', .4, .35, .18, 'kursun')
        for q in (-1, 1): P = [(Y0, Z), (Y1, Z), (Y1, 22.8)]; m.poly([(q * X, y, z) for y, z in (P if q > 0 else P[::-1])], 'ana')
        # dış narteks: üç kapı açık (arkasında aydınlık giriş), iki kapı kapalı, arada pencere
        Ya = -54.0; Zs = 9.6; ops = []; cer = lambda e: ('mermer', e, .12)
        for i in range(n):
            u = 2 * X * (i + .5) / n
            if i == 4: ops.append(Op(u, 0, 3.6, 6.3, 'dik', derin=.8, dolgu=None if m.lod < 2 else 'karanlik', cerceve=cer(.6)))
            elif i in (3, 5): ops += [Op(u, 0, 2.7, 5.0, 'dik', derin=.8, dolgu=None if m.lod < 2 else 'karanlik', cerceve=cer(.5)), A.pen(u, 6.3, 1.7, 2.2, KEM)]
            elif i in (1, 7): ops += [Op(u, 0, 2.7, 5.0, 'dik', derin=.6, dolgu='k-tunc', cerceve=cer(.5)), A.pen(u, 6.3, 1.7, 2.2, KEM)]
            else: ops.append(A.pen(u, 2.4, 3.3, 5.6, ('mermer', .5, .06)))
        m.duvar((-X, Ya), (X, Ya), 0, Zs, 'kap', ops, kalin=.8)
        if m.lod == 0:
            for i in range(n):
                if i in (1, 3, 4, 5, 7): continue
                x = -X + 2 * X * (i + .5) / n
                for d in (-.6, .6): m.kutu(x + d, Ya + .28, 2.4, .2, .3, 4.6, 'mermer', ust=False)
                m.kutu(x, Ya + .28, 5.3, 3.3, .26, .24, 'mermer', alt=True)
        if m.lod < 2:
            for i in range(1, n): x = -X + 2 * X * i / n; m.box(x - .7, Ya - .38, 0, x + .7, Ya, Zs - .5, 'mermer', ust=True); m.box(x - .85, Ya - .52, 0, x + .85, Ya - .38, .9, 'mermer')
        for a, b in (((X, Ya), (X, Y0)), ((-X, Y0), (-X, Ya))): m.duvar(a, b, 0, Zs, 'kap', [Op(2.85, 0, 2.4, 4.6, 'dik', derin=.6, dolgu='k-tunc', cerceve=('mermer', .4, .08))])
        m.silme([(-X, Y0), (-X, Ya), (X, Ya), (X, Y0)], Zs - .45, [(0, 0), (.16, .1), (.42, .32), (.42, .48), (0, .5)], 'mermer', kapali=False)
        m.tekyon(-X, Ya, X, Y0, Zs, 11.5, 'kursun', .4, .3, .18, 'kursun')
        for q in (-1, 1): P = [(Ya, Zs), (Y0, Zs), (Y0, 11.4)]; m.poly([(q * X, y, z) for y, z in (P if q > 0 else P[::-1])], 'ana')
    if m.lod < 2:
        with m.part('giris'):                                          # açık kapılardan görünen dış narteks içi
            x, a, b, h = 10.2, -53.2, -48.5, 8.9
            m.duvar((-x, b), (x, b), 0, h, 'mermer', [Op(x, 0, 3.2, 5.8, 'dik', derin=.5, dolgu='karanlik', cerceve=('iasos', .5, .08))] + [Op(x + d, 0, 2.2, 4.6, 'dik', derin=.4, dolgu='k-tunc', cerceve=('iasos', .4, .06)) for d in (-6.8, 6.8)])
            m.poly([(-x, a, 0), (-x, b, 0), (-x, b, h), (-x, a, h)], 'mermer'); m.poly([(x, b, 0), (x, a, 0), (x, a, h), (x, b, h)], 'mermer')
            m.poly([(-x, b, h), (x, b, h), (x, a, h), (-x, a, h)], 'mozaik'); m.poly([(-x, -54.4, .03), (x, -54.4, .03), (x, b, .03), (-x, b, .03)], 'doseme')
            m.poly([(x, a, 0), (-x, a, 0), (-x, a, h), (x, a, h)][::-1], 'mermer') if False else None

def kilise(m):
    m.over = {**OVER, **m.over}; tasarruf(m, 9., 7)
    A._yan(m, '537')
    with m.at(ayna=True): A._yan(m, '537')
    A._orta(m, '537'); A._dogu(m, '537'); kubbe537(m); narteks537(m); A.vaftizhane(m, '1453'); A.skeuophylakion(m, '1453')
    for p in ('ucan-payanda', 'dogu-payanda', 'yan-ek'): m.parts.pop(p, None)
    for p, z in (('govde', 10.55), ('payanda', 10.55), ('merdiven-kulesi', 9.3), ('apsis', 12.1), ('vaftizhane', 1.2)): kapla(m, p, z)

XA, YA0, YA1, DER, DUV, UST = 31.4, -100., -54.0, 6.6, .9, 6.66     # atrium: yarı en, batı, doğu, revak derinliği, duvar, duvar tepesi
def atrium(m):
    m.over = {**OVER, **m.over}; r = random.Random(4); L = YA1 - YA0; t = DUV; XI = XA - DER
    kap = lambda u, w, h: Op(u, 0, w, h, 'kemer', derin=t, dolgu=None, cerceve=None, kemer=('mermer', .5, .08))
    with m.part('duvar'):
        for a, b, ops in (((-XA, YA1), (-XA, YA0), [kap(L - 16, 3.4, 4.6)]), ((XA, YA0), (XA, YA1), [kap(16, 3.4, 4.6)]), ((-XA, YA0), (XA, YA0), [kap(XA, 5.0, 6.0), kap(XA - 11, 2.6, 4.2), kap(XA + 11, 2.6, 4.2)])):
            LL = hypot(b[0] - a[0], b[1] - a[1]); q = [Op(LL * (i + .5) / 9, 3.3, 1.2, 1.9, 'kemer', derin=.4, dolgu='pencere', kemer=KEM) for i in range(9) if all(abs(LL * (i + .5) / 9 - o.u) > o.w / 2 + 1.6 for o in ops)] if m.lod < 2 else []
            bati = len(ops) > 1; tepe = [(LL, UST), (XA + 3.6, UST), (XA + 3.6, 7.3), (XA, 9.0), (XA - 3.6, 7.3), (XA - 3.6, UST), (0, UST)] if bati else None
            m.duvar(a, b, 0, UST, 'kap' if bati else 'ana', ops + q, kalin=t, tepe=tepe)
            tx, ty = (b[0] - a[0]) / LL, (b[1] - a[1]) / LL; nx, ny = ty, -tx; ia, ib = (a[0] - nx * t, a[1] - ny * t), (b[0] - nx * t, b[1] - ny * t)
            m.duvar(ib, ia, 0, UST, 'kap', [Op(LL - o.u, 0, o.w, o.h, 'kemer', derin=.05, dolgu=None) for o in ops], tepe=[(LL - u, z) for u, z in tepe[::-1]] if bati else None)
            m.silme([a, b], 1.0, [(0, 0), (.12, .04), (.12, .5), (0, .56)], 'mermer', kapali=False, lodmax=0) if not bati else None
            if bati:                                                   # orta kapının alınlığı
                for s in (-1, 1): m.silme([(-3.6 if s < 0 else 0, YA0), (0 if s < 0 else 3.6, YA0)], 0, [], 'mermer') if False else None
                pr = [(-4.0, 7.15), (0, 9.05), (4.0, 7.15), (4.0, 7.45), (0, 9.4), (-4.0, 7.45)]; m.fill([(x, YA0 - .35, z) for x, z in [pr[0], pr[1], pr[4], pr[5]]][::1], 'mermer'); m.fill([(x, YA0 - .35, z) for x, z in [pr[1], pr[2], pr[3], pr[4]]], 'mermer')
                for s in (-1, 1): P = [(0, YA0 - .4, 9.42), (s * 4.1, YA0 - .4, 7.45), (s * 4.1, YA0 + t + .3, 7.45), (0, YA0 + t + .3, 9.42)]; m.poly(P if s < 0 else P[::-1], 'kiremit'); P = [(x, y, z - .3) for x, y, z in P]; m.poly(P[::-1] if s < 0 else P, 'mermer')
                for x in (-3.5, 3.5): m.box(x - .45, YA0 - .4, 0, x + .45, YA0, 7.2, 'mermer', ust=True); m.box(x - .55, YA0 - .5, 0, x + .55, YA0, .7, 'mermer')
    H = 3.3                                                            # sütun boyu; kemer sırtı 5,1
    def sira(p0, p1, orta=0.):
        """p0→p1 avluya bakan yüzü sağında: ayak, iki sütun, ayak… (orta: ortadaki geniş geçit)"""
        LL = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / LL, (p1[1] - p0[1]) / LL; rot = math.degrees(math.atan2(ty, tx))
        if orta: k = 6; e = (LL - orta) / 2 / k; us = [e * i for i in range(k + 1)] + [LL - e * (k - i) for i in range(k + 1)]; ayak = {0, 3, 6, 7, 10, 13}
        else: k = 15; e = LL / k; us = [e * i for i in range(k + 1)]; ayak = {i for i in range(16) if i % 3 == 0}
        with m.at(p0[0], p0[1], 0, rot):
            for i, u in enumerate(us):
                if m.lod == 2 and i not in ayak: continue
                if i in ayak: m.kutu(u, 0, 0, .86, .86, H - .3, 'mermer', ust=False); m.pahli(u, 0, H - .32, 1.06, 1.06, .32, 'mermer') if m.lod == 0 else m.kutu(u, 0, H - .32, 1., 1., .32, 'mermer', alt=True); m.kutu(u, 0, 0, 1.04, 1.04, .3, 'mermer') if m.lod == 0 else None
                else: m.sutun(u, 0, 0, H, .46, 'bizans', r.choice(['mermer', 'mermer', 'mermer']), n=10 if m.lod == 0 else 6)
            ops = []
            for a, b in zip(us, us[1:]): w = b - a - .72; ops.append(Op((a + b) / 2, 0, w, min(w / 2, 1.62) if w > 3.2 else w / 2, 'basik' if w > 3.2 else 'kemer', derin=.6, dolgu=None, basik=.36, kemer=('mermer', .26, .04) if m.lod == 0 else None))
            m.duvar((0, -.3), (LL, -.3), H, 5.15, 'ana', ops, kalin=.6); m.duvar((LL, .3), (0, .3), H, 5.15, 'ana', [Op(LL - o.u, 0, o.w, o.h, o.tip, derin=.05, dolgu=None, basik=.36) for o in ops])
            m.silme([(0, -.3), (LL, -.3)], 4.85, [(0, 0), (.1, .06), (.24, .22), (.24, .34), (0, .36)], 'mermer', kapali=False, lodmax=0)
    with m.part('revak'):
        sira((XI, YA0 + DER), (XI, YA1)) if False else None
        # avlu yüzleri: kuzey revakı güneye (+X), güney revakı kuzeye (-X), batı revakı doğuya (+Y) bakar
        sira((-XI, YA0 + DER), (-XI, YA1)); sira((XI, YA1), (XI, YA0 + DER)); sira((XI, YA0 + DER), (-XI, YA0 + DER), 5.6)
    with m.part('dam'):
        for q in (-1, 1):
            with m.at(ayna=q < 0):                                     # güney ve kuzey sundurma: avluya iner
                P = [(XI - .55, YA0 + .3, 5.12), (XI - .55, YA1 - .02, 5.12), (XA + .25, YA1 - .02, 6.75), (XA + .25, YA0 - .25, 6.75), (XI - .55, YA0 - .25, 5.12)]
                P = [(XA + .25, YA0 - .25, 6.75), (XA + .25, YA1 - .02, 6.75), (XI - .55, YA1 - .02, 5.12), (XI - .55, YA0 + DER - .5, 5.12)]; w = hypot(DER + .8, 1.63)
                m.poly(P, 'kiremit', [(P[0][1], w), (P[1][1], w), (P[2][1], 0), (P[3][1], 0)]); m.poly([(XI - .55, YA0 + DER - .5, 5.0), (XI - .55, YA0 + DER - .5, 5.13), (XI - .55, YA1, 5.13), (XI - .55, YA1, 5.0)][::-1], 'tahta')
                m.poly([(XI - .55, YA0, 4.98), (XA, YA0, 4.98), (XA, YA1, 4.98), (XI - .55, YA1, 4.98)][::-1], 'tahta')
                m.poly([(XA + .25, YA0 - .25, 6.6), (XA + .25, YA1, 6.6), (XA + .25, YA1, 6.76), (XA + .25, YA0 - .25, 6.76)], 'kiremit'); m.poly([(XA + .25, YA0 - .25, 6.6), (XA - .05, YA0 - .25, 6.6), (XA - .05, YA1, 6.6), (XA + .25, YA1, 6.6)], 'tahta')
        P = [(XA + .25, YA0 - .25, 6.75), (XI - .55, YA0 + DER - .5, 5.12), (-XI + .55, YA0 + DER - .5, 5.12), (-XA - .25, YA0 - .25, 6.75)]; m.poly(P, 'kiremit', [(P[0][0], w), (P[1][0], 0), (P[2][0], 0), (P[3][0], w)])
        m.poly([(-XI + .5, YA0 + DER - .5, 5.0), (XI - .5, YA0 + DER - .5, 5.0), (XI - .5, YA0 + DER - .5, 5.13), (-XI + .5, YA0 + DER - .5, 5.13)][::-1], 'tahta')
        m.poly([(-XA, YA0, 4.97), (XA, YA0, 4.97), (XA, YA0 + DER - .5, 4.97), (-XA, YA0 + DER - .5, 4.97)][::-1], 'tahta')
        for x0, x1 in ((-XA - .25, -3.9), (3.9, XA + .25)): m.poly([(x0, YA0 - .25, 6.6), (x1, YA0 - .25, 6.6), (x1, YA0 - .25, 6.76), (x0, YA0 - .25, 6.76)], 'kiremit'); m.poly([(x0, YA0 - .25, 6.6), (x0, YA0 + .05, 6.6), (x1, YA0 + .05, 6.6), (x1, YA0 - .25, 6.6)], 'tahta')
    with m.part('doseme'):
        m.poly([(-XA, YA0, .04), (XA, YA0, .04), (XA, YA1 - .4, .04), (-XA, YA1 - .4, .04)], 'doseme')
        if m.lod == 0:                                                 # avluda porfir ve yeşil taş şeritleri
            for w, mt in ((.5, 'iasos'),):
                X, a, b = XI - 1.6, YA0 + DER + 1.6, YA1 - 2.2
                for q in ([(-X, a), (X, a), (X, a + w), (-X, a + w)], [(-X, b - w), (X, b - w), (X, b), (-X, b)], [(-X, a + w), (-X + w, a + w), (-X + w, b - w), (-X, b - w)], [(X - w, a + w), (X, a + w), (X, b - w), (X - w, b - w)]): m.poly([(x, y, .055) for x, y in q], mt)
    with m.part('phiale'), m.at(0, -74.5):                             # Paulos Silentiarios: geniş çeşme, Iasos mermerinden, ortasından su fışkırır
        n = {0: 32, 1: 16, 2: 8}[m.lod]
        m.torna([(4.3, 0), (4.3, .18), (3.9, .18), (3.9, .34), (3.45, .34), (3.45, .5), (3.55, .56), (3.4, .66), (3.4, 1.0), (3.6, 1.1), (3.6, 1.22), (3.15, 1.22), (3.15, .7)], n, 'iasos')
        m.torna([(3.15, .98), (0, .98)], n, 'su-537')
        m.torna([(.62, .9), (.62, 1.1), (.42, 1.2), (.32, 1.5), (.36, 1.9), (.5, 2.0), (1.25, 2.2), (1.55, 2.42), (1.55, 2.5), (1.4, 2.5), (1.3, 2.38)], max(12, n // 2), 'mermer'); m.torna([(1.36, 2.44), (0, 2.44)], max(12, n // 2), 'su-537')
        if m.lod < 2: m.torna([(.16, 2.4), (.16, 2.7), (.24, 2.78), (.1, 2.9), (.05, 2.92), (0, 2.92)], 10, 'yaldiz')

MA = {'altin': ('yaldiz', {}), 'erguvan': ('d-erguvan', {}), 'ahsap': ('d-ahsap', {}), 'demir': ('duz-demir', {}), 'boya': ('d-boya', {}), 'yastik': ('d-yastik', {})}
for _a, _r in (('erguvan', '#5E1B38'), ('ahsap', '#5B3A22'), ('boya', '#7E2626'), ('yastik', '#8E3426')): D.tanim('d-' + _a, D.duz, (1, 1), renk=_r, leke=.06, rough=.85)
D.tanim('duz-demir', D.duz, (1, 1), renk='#3A3632', rough=.6)
def teker(m, x, y, r):
    n = 28 if m.lod == 0 else 12; e = .05; ic = r - .1; P = [(cos(2 * pi * i / n), sin(2 * pi * i / n)) for i in range(n + 1)]
    for (a, b), (c, d) in zip(P, P[1:]):
        for R, mt, s in ((r, 'demir', 1), (ic, 'altin', -1)): m.poly([(x + e, y + R * a, r + R * b), (x + e, y + R * c, r + R * d), (x - e, y + R * c, r + R * d), (x - e, y + R * a, r + R * b)][::-s], mt)
        for q in (1, -1): f = [(x + q * e, y + ic * a, r + ic * b), (x + q * e, y + r * a, r + r * b), (x + q * e, y + r * c, r + r * d), (x + q * e, y + ic * c, r + ic * d)]; m.poly(f[::q], 'altin')
    for k in range(8 if m.lod == 0 else 4): t = 2 * pi * k / 8; m.boru([(x, y + .06 * cos(t), r + .06 * sin(t)), (x, y + (ic + .02) * cos(t), r + (ic + .02) * sin(t))], .03, 'boya', n=5)
    m.boru([(x - .16, y, r), (x + .16, y, r)], .1, 'altin', n=8, uc=True)
def araba(m):
    """İmparatorun arabası (carruca), üstü açık; ön -Y. Biçimi temsilî: geç Roma kabartmalarındaki dört tekerlekli makam arabası."""
    m.over = MA; W = .78; n = 14 if m.lod == 0 else 6
    for y, r in ((-1.25, .52), (1.2, .66)):
        m.boru([(-1.0, y, r), (1.0, y, r)], .05, 'demir', n=6)
        for x in (-.98, .98): teker(m, x, y, r)
    m.boru([(0, -1.7, .62), (0, 1.5, .72)], .07, 'ahsap', n=6); m.boru([(0, -1.6, .66), (0, -4.6, 1.02)], .05, 'ahsap', n=6); m.boru([(-.75, -4.35, 1.1), (0, -4.4, 1.16), (.75, -4.35, 1.1)], .045, 'altin', n=6)
    # tekne: yandan kavisli kasa
    K = [(-1.55, .86, 1.0), (-1.2, .80, 1.02), (-.6, .78, 1.10), (.2, .78, 1.36), (.9, .80, 1.62), (1.3, .86, 1.74), (1.5, .92, 1.76)]
    for s in (-1, 1):
        for (y0, a0, b0), (y1, a1, b1) in zip(K, K[1:]):
            for mt, o, lo, hi in (('erguvan', 0, 0, 1),):
                P = [(s * (W + o), y0, a0), (s * (W + o), y1, a1), (s * (W + .1), y1, b1), (s * (W + .1), y0, b0)]; m.poly(P if s > 0 else P[::-1], mt); m.poly(P[::-1] if s > 0 else P, 'yastik')
        m.boru([(s * (W + .1), y, b) for y, a, b in K], .045, 'altin', n=6); m.boru([(s * (W + .01), y, a) for y, a, b in K], .04, 'altin', n=6)
        if m.lod == 0:
            for y, z, q in ((-.62, .95, .07), (-.1, 1.05, .12), (.45, 1.14, .17), (1.0, 1.28, .22)):
                with m.at(s * (W + .085), y, z, 90 if s > 0 else -90): m.boru([(q * cos(2 * pi * i / 12), 0, q * sin(2 * pi * i / 12)) for i in range(13)], .022, 'altin', n=5)
    m.poly([(-W, -1.55, .87), (W, -1.55, .87), (W, 1.5, .87), (-W, 1.5, .87)], 'ahsap'); m.poly([(-W, 1.5, .87), (W, 1.5, .87), (W, -1.55, .87), (-W, -1.55, .87)], 'ahsap') if False else None
    m.box(-W, -1.58, .82, W, -1.5, 1.06, 'altin', alt=True)
    m.poly([(W + .01, 1.5, .87), (-W - .01, 1.5, .87), (-W - .1, 1.5, 1.77), (W + .1, 1.5, 1.77)], 'erguvan'); m.poly([(-W, 1.48, .87), (W, 1.48, .87), (W + .1, 1.48, 1.77), (-W - .1, 1.48, 1.77)], 'yastik')
    m.boru([(-W - .1, 1.5, 1.77), (-.4, 1.5, 1.86), (0, 1.5, 1.9), (.4, 1.5, 1.86), (W + .1, 1.5, 1.77)], .05, 'altin', n=6)
    m.box(-.62, -.2, .87, .62, 1.36, 1.02, 'yastik')                                                              # halılı yükselti; patrik iskemlesiyle üstünde
    m.box(-.5, -.62, .87, .5, -.2, .95, 'altin')                                                                 # ayaklık
    if '--hizli' not in sys.argv: patrik(m.lod)
OTURAN = Path('/home/user/istanbul-3d/production/codex/02-nova-roma-330/2-katip')      # ak dalmatikli, iskemlede oturan yaşlı adam
def patrik(lod):
    n = set(bpy.data.objects); uretim.ice(OTURAN / f"2-katip-{('yakin', 'orta', 'uzak')[lod]}.glb"); y = [o for o in bpy.data.objects if o not in n]
    from mathutils import Matrix
    for o in y:
        if o.type != 'MESH': continue
        W = o.matrix_world.copy(); o.parent = None; o.matrix_world = Matrix.Identity(4); o.data.transform(W); o.data.transform(Matrix.Translation((0, .62, 1.02)) @ Matrix.Scale(1.04, 4)); o.name = 'patrik'
    for o in y:
        if o.type != 'MESH': bpy.data.objects.remove(o)

g = {'bati': ((-60, -190, 30), (0, -30, 16), 50), 'on': ((14, -98, 3), (-4, -50, 15), 62), 'ust': ((90, -120, 90), (0, -20, 10), 48)}
if __name__ == '__main__':
    uret(__file__, [
        dict(id='kilise', ad='Ayasofya, 537', kur=kilise, butce=(60000, 16000, 3500), gorus=g),
        dict(id='atrium', ad='Ayasofya atriumu, 537', kur=atrium, butce=(45000, 12000, 2500), gorus={'ust': ((50, -150, 40), (0, -76, 0), 46), 'ic': ((14, -90, 2.2), (-6, -54, 5), 65), 'dis': ((-14, -128, 4), (4, -96, 4), 60)}),
        dict(id='araba', ad='İmparatorun arabası', kur=araba, butce=(14000, 6000, 2600), gorus={'yan': ((4.6, -4.4, 2.2), (0, -.6, 1.2), 46), 'arka': ((-3.4, 4.6, 2.6), (0, 0, 1.2), 46)}),
    ])
