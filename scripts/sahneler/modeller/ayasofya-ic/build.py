"""Ayasofya'nın içi (537 ve sonrası). Bütün parçalar aynı sıfırı paylaşır: (0, 0, 0) = kubbe merkezinin altındaki döşeme.
KULLANIM (tarifte, hepsi modul: false, lod: 'yakin', x: 0, y: 0, z: 0; apsis −Z'de, batı kapısı +Z'de, sahnenin +X'i yapının güney yanı):
  '#ayasofya-ic/yan'            r 0, 180            orta mekânın yan duvarı: iki katlı yeşil sütun dizisi, paye yüzleri
  '#ayasofya-ic/yan-nef-d|-b'   d: r 0 (güneydoğu), b: r 0 (güneybatı); kuzey için 'yan-nef-b' r 180 (kuzeydoğu), 'yan-nef-d' r 180 (kuzeybatı)
  '#ayasofya-ic/timpan'         r 0, 180            pencereli timpan ve kemeri
  '#ayasofya-ic/pandantif'      r 0, 90, 180, 270
  '#ayasofya-ic/kubbe-537' ya da '#ayasofya-ic/kubbe-562'   r 0, 90, 180, 270 (çeyrek; saçak + 10 pencere) ve '…/tepe-537|562' r 0 (tepedeki haç)
  '#ayasofya-ic/yarim'          r 0 (doğu), 180 (batı)   yarım kubbe, eksedra kubbecikleri, büyük kemer, paye yüzleri
  '#ayasofya-ic/eksedra'        x: ±12.298, z: ±24.158; r (x, z işaretine göre): (+,−) −60.5, (−,−) 60.5, (−,+) 119.5, (+,+) −119.5; iki porfir sütun, üstte altı yeşil sütun
  '#ayasofya-ic/bema'           r 0                 bema, apsis; '#ayasofya-ic/apsis-hac' (537) ya da '#ayasofya-ic/apsis-meryem' (867 sonrası) r 0
  '#ayasofya-ic/bati'           r 0                 batı kemeri altı: üç kapı, imparatoriçe locası, büyük pencere
  '#ayasofya-ic/doseme' (12,4 × 10,4) ve '#ayasofya-ic/bant' (12,4 × 1, yeşil şerit): döşeme karoları, yerleşimi sahneler/ortak-ayasofya.mjs'de
  Eşya (ortak-ayasofya.mjs koyar): 'ambon' (z −5.4; platform 2,6 m), 'solea', 'templon' (ön yüz z −22), 'sunak' (z −30.2; üstü 1,385 m), 'synthronon' (z −38.3)
  Tarifin esya listesine: 'polikandil' (537 kubbesi, zincir 41 m), 'polikandil-562' (46 m), 'polikandil-kisa' (2,6 m); alev kotu 0. 'kursu', 'samdan'
Hazır dizilim: `import { ayasofya } from './ortak-ayasofya.mjs'` → ayasofya({ kubbe: 537 | 562, apsis: 'hac' | 'meryem' }).
Ölçüler: kubbe 31,2 m; ilk saçak 12,3 m, ikinci saçak 23,2 m, kubbe eteği 40,5 m, tepe 55,4 m (562) / ~49 m (537, tahmin); bema açıklığı 14 m; dış boy 71 × 77 m
(Lethaby & Swainson 1894; Mainstone 1988; kit/govdeler/ayasofya.py). Yan neflerin tonozu ve dış duvar pencereleri sadeleştirildi; ambon, templon, sunak Paulos Silentiarios'un 562-563 betimine göre temsilî.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode = True; sys.path.insert(0, str(Path(__file__).resolve().parent))
from coklu import uret
from ist3d.model import *
from ist3d.model import _offset
import dokular_ic
from math import asin, acos, degrees
RN = 15.6; YA = 17.2; ZK = 23.2; Z1, ZG = 11.6, 12.3; RB = 7.0; RE = 6.6; FE = 60.5        # orta yarıçap, yarım kubbe merkezi, üzengi, ilk saçak, galeri, bema, eksedra, eksedra açısı (eksenden)
AB, AE = degrees(asin(RB / RN)), degrees(asin(RE / RN)); DB, DE = RN * cos(radians(AB)), RN * cos(radians(AE)); YB = YA + DB; EX, EY = DE * sin(radians(FE)), YA + DE * cos(radians(FE)); YD = 38.3; XD = 30.; RA = 6.2
GRI = (('#D2D3D3', '#7B8793'), ('#C4C8CB', '#6E7A87')); RENK = (('#C2AC84', '#86684A'), ('#4F6B58', '#A9B8A2'), ('#6E343A', '#B98F8C'), ('#D9D3C6', '#8E9296'))
MAT = {'altin': ('ai-altin', dict(renk='#CC9A3C')), 'desen': ('ai-desen', {}), 'kusak': ('ai-kusak', {}), 'kap': ('ai-kaplama', dict(renkler=GRI, cerceve='#56625C', cw=.06, guc=.7, iri=True)), 'kap-renk': ('ai-kaplama', dict(en=.87, renkler=RENK, boy=2.6, seed=77, cw=.08)),
       'ajur': ('ai-ajur', {}), 'yesil': ('ai-bres', {}), 'porfir': ('porfir', dict(renk='#6B2A34')), 'mermer': ('mermer-beyaz', dict(renk='#DDD6C7', rough=.45)), 'silme': ('mermer-beyaz', dict(renk='#CFC7B6', seed=4)),
       'gumus': ('ai-gumus', {}), 'gumus-oyma': ('ai-gumus-oyma', {}), 'yaldiz': ('yaldiz', dict(renk='#D2A448')), 'tunc': ('tunc', {}), 'kapi': ('k-tunc', {}),
       'doseme': ('ai-doseme', {}), 'bant': ('ai-bres', dict(seed=48, rough=.25)), 'ortu': ('bez', dict(renk='#7A2A33')), 'ortu-ak': ('bez', dict(renk='#DDD3BE')), 'mum': ('bez', dict(renk='#EADFC2'))}
SIL1 = [(0, 0), (.10, .05), (.14, .2), (.42, .40), (.50, .44), (.50, .62), (.42, .70), (0, .70)]; SIL2 = [(0, 0), (.14, .08), (.20, .3), (.56, .55), (.66, .6), (.66, .82), (.56, .9), (0, .9)]
def b(kur):
    def k(m): m.over = MAT; kur(m)
    return k
# ---------------------------------------------------------------- içe bakan yüzeyler (bakan kişi içeride; u sağa, v yukarı)
def icdilim(m, cx, cy, R, a1, a0, z0, z1, mat, ops=(), kalin=None, arka=False, n=48, uvk=0):
    """İçbükey silindir duvar: a1 (solda) → a0 (sağda) derece, a1 > a0."""
    L = R * radians(a1 - a0); f = lambda u, v, d: (cx + (R + d) * cos(radians(a1) - u / R), cy + (R + d) * sin(radians(a1) - u / R), z0 + v); k = max(2, m.seg(int(n * (a1 - a0) / 180) + 1, 3))
    m.panel(f, [(0, 0), (L, 0), (L, z1 - z0), (0, z1 - z0)], ops, mat, us=[L * i / k for i in range(1, k)], kalin=kalin, arka=arka, uvk=(uvk, z0)); return L
def ictorna(m, cx, cy, prof, a1, a0, n, mat, olc=None, vk=1.):
    """İçe bakan dönel yüzey: prof [(r, z)...] alttan üste; a1 → a0."""
    n = max(2, m.seg(n, 6)); R = olc or prof[0][0]; s = [0.]
    for p, q in zip(prof, prof[1:]): s.append(s[-1] + hypot(q[0] - p[0], q[1] - p[1]))
    P = lambda r, z, t: (cx + r * cos(radians(a1 + (a0 - a1) * t)), cy + r * sin(radians(a1 + (a0 - a1) * t)), z); U = R * radians(a1 - a0)
    for (p, q, s0, s1) in zip(prof, prof[1:], s, s[1:]):
        for i in range(n):
            a, c = i / n, (i + 1) / n; Q = [P(*p, a), P(*p, c), P(*q, c), P(*q, a)]; uv = [(a * U, s0 * vk), (c * U, s0 * vk), (c * U, s1 * vk), (a * U, s1 * vk)]
            if q[0] < 1e-6: Q, uv = Q[:3], uv[:2] + [((a + c) / 2 * U, s1 * vk)]
            m.poly(Q, mat, uv)
def besikic(m, x0, x1, y0, y1, z, r, mat, n=20, a0=0, a1=180, ek=0., uvs=1., rz=None):
    """İçe (aşağı) bakan beşik tonoz, eksen Y, merkez x."""
    xm = (x0 + x1) / 2; n = m.seg(n, 6); rz = rz or r; A = [radians(a0 + (a1 - a0) * i / n) for i in range(n + 1)]; P = [(xm + r * cos(a), z + rz * sin(a)) for a in A]; s = 0; ny = max(1, int((y1 - y0) / 3.5))
    for p, q in zip(P, P[1:]):
        l = hypot(q[0] - p[0], q[1] - p[1])
        for j in range(ny): c, d = y0 + (y1 - y0) * j / ny, y0 + (y1 - y0) * (j + 1) / ny; m.poly([(p[0], c, p[1]), (q[0], c, q[1]), (q[0], d, q[1]), (p[0], d, p[1])], mat, [(c, s), (c, s + l), (d, s + l), (d, s)] if uvs == 1. else [(s, 0), (s + l, 0), (s + l, 1), (s, 1)])
        s += l
def kus(m, f, pts, en, mat='kusak', cik=.03, ters=False):
    """f(u,v,d) yüzeyi üstünde eğri kuşak: pts [(iç, dış)...] (u, v) çiftleri; v doku 0..1 kuşağın eni."""
    s = 0
    for (a, A), (c, C) in zip(pts, pts[1:]):
        l = Vector(f(*a, 0)) - Vector(f(*c, 0)); l = l.length; q = [f(*a, -cik), f(*c, -cik), f(*C, -cik), f(*A, -cik)]; uv = [(s, 0), (s + l, 0), (s + l, 1), (s, 1)]
        if ters: q, uv = q[::-1], uv[::-1]
        m.poly(q, mat, uv); s += l
def bolme(m, w, h, y=0., k=.09, nx=2, nz=3, mat='mermer'):
    """Mermer pencere şebekesi: alt orta (0, y, 0), yarım daire tepeli."""
    if m.lod: return
    r = w / 2; zt = h - r
    for i in range(1, nx + 1): x = -r + w * i / (nx + 1); t = zt + sqrt(max(0, r * r - x * x)); m.box(x - k / 2, y - .05, 0, x + k / 2, y + .05, t, mat, ust=False)
    for j in range(1, nz + 1): z = zt * j / nz; m.box(-r, y - .05, z - k / 2, r, y + .05, z + k / 2, mat, alt=True)
def pbol(m, p0, p1, u, z, w, h, kalin, **k):
    """Düz duvardaki açıklığın ortasına şebeke."""
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L
    with m.at(p0[0] + tx * u - ty * kalin * .6, p0[1] + ty * u + tx * kalin * .6, z, degrees(atan2(ty, tx))): bolme(m, w, h, **k)
def dbol(m, cx, cy, R, a, z, w, h, kalin, **k):
    with m.at(cx + (R + kalin * .6) * cos(radians(a)), cy + (R + kalin * .6) * sin(radians(a)), z, a - 90): bolme(m, w, h, **k)
KM = ('kusak', .42, .03); KT = ('silme', .26, .05)
def oy(u, v, w, h, kemer=None, ic='altin', **k): return Op(u, v, w, h, 'kemer', dolgu=None, kemer=kemer, ic=ic, **k)
def kapla(m, p0, p1, bolge, **k):
    """Üst üste kuşaklar: [(z0, z1, malzeme)]; aralarına ince beyaz silme."""
    for z0, z1, mt in bolge:
        m.duvar(p0, p1, z0, z1, mt, uvk=(0, -z0), **k)
        if m.lod < 2: m.silme([p0, p1], z1 - .07, [(0, 0), (.05, .02), (.05, .12), (0, .14)], 'mermer', kapali=False)
ALTB = [(0, .5, 'mermer'), (.5, 5.7, 'kap'), (5.7, 6.3, 'yesil'), (6.3, 8.9, 'kap-renk'), (8.9, Z1, 'kap')]; USTB = [(ZG, ZG + .4, 'mermer'), (ZG + .4, 17.6, 'kap'), (17.6, 18.1, 'porfir'), (18.1, 20.7, 'kap-renk'), (20.7, 22.3, 'ajur')]
def korkuluk(m, L, h=1.08):
    """Galeri levhası: x −L/2..L/2, ön yüz −Y; çerçeve içinde haç."""
    m.box(-L / 2, -.09, 0, L / 2, .09, h, 'mermer')
    if m.lod: return
    m.box(-L / 2, -.14, h, L / 2, .14, h + .12, 'silme', alt=True)
    for s in (-1, 1):
        with m.at(0, 0, 0, 0 if s < 0 else 180):
            for a, c, d, e in ((-L / 2 + .12, .12, L / 2 - .12, .18), (-L / 2 + .12, h - .16, L / 2 - .12, h - .1), (-L / 2 + .12, .18, -L / 2 + .18, h - .16), (L / 2 - .18, .18, L / 2 - .12, h - .16), (-.05, .26, .05, h - .22), (-.27, h * .56, .27, h * .56 + .1)): m.box(a, -.125, c, d, -.09, e, 'mermer', alt=True)
# ---------------------------------------------------------------- yan duvar
def yan(m):
    X = RN; kolon = lambda y0, y1: ((X, y1), (X, y0))
    for s in (-1, 1):                                                     # paye yüzleri
        p0, p1 = kolon(*((11., YA) if s > 0 else (-YA, -11.))); kapla(m, p0, p1, ALTB); kapla(m, p0, p1, USTB)
        for z0, z1 in ((0, 8.6), (ZG, 17.4)): m.poly([(X, s * 11, z0), (X + 1.1, s * 11, z0), (X + 1.1, s * 11, z1), (X, s * 11, z1)][::(1 if s > 0 else -1)], 'kap')
    e = 22 / 5; m.duvar((X, 11), (X, -11), 8.6, Z1, 'ajur', [oy(e * (i + .5), 0, 3.25, 1.63, KT, ic='kusak') for i in range(5)], kalin=1.1, arka=True)
    for i in range(6):
        y = -11 + e * i; w = 1.15 / 2; a, c = max(-11, y - w), min(11, y + w); m.box(X, a, 8.2, X + 1.1, c, 8.62, 'silme', alt=True, ust=False)
        if 0 < i < 5: m.sutun(X + .55, y, 0, 8.22, .98, 'bizans', 'yesil', mat_baslik='ajur', mat_kaide='mermer', n=20 if m.lod == 0 else None, abak=1.24)
    g = 22 / 7; m.duvar((X, 11), (X, -11), 17.4, 20.9, 'ajur', [oy(g * (i + .5), 0, 2.35, 1.18, KT, ic='kusak') for i in range(7)], kalin=1.0, arka=True)
    m.duvar((X, 11), (X, -11), 20.9, 22.3, 'kap-renk', kalin=1., arka=True)
    for i in range(8):
        y = -11 + g * i; w = .79 / 2; a, c = max(-11, y - w), min(11, y + w); m.box(X, a, 17.05, X + 1., c, 17.42, 'silme', alt=True, ust=False)
        if 0 < i < 7: m.sutun(X + .5, y, ZG, 17.06 - ZG, .66, 'bizans', 'yesil', mat_baslik='ajur', mat_kaide='mermer', n=16 if m.lod == 0 else None, abak=.86)
        if i < 7:
            with m.at(X + .5, y + g / 2, ZG, 90): korkuluk(m, g - .62)
    m.silme([(X, YA), (X, -YA)], Z1, SIL1, 'ajur', kapali=False); m.silme([(X, YA), (X, -YA)], 22.3, SIL2, 'ajur', kapali=False)
    m.poly([(X, -YA, ZK), (X + 1.4, -YA, ZK), (X + 1.4, YA, ZK), (X, YA, ZK)], 'mermer'); m.poly([(X, -11, Z1), (X, 11, Z1), (X + 1.3, 11, Z1), (X + 1.3, -11, Z1)][::-1], 'desen')
# ---------------------------------------------------------------- yan nef ve galerisi (y 0..YD ya da ayna)
def _nef(m):
    arc = [(EX + 7.2 * cos(radians(a)), EY + 7.2 * sin(radians(a))) for a in [90 - FE + 90 - 180 * i / 14 for i in range(15)]]; XF = 19.7
    ic = [(7.2, YD), (7.2, 31.6)] + arc + [(16.3, YA), (16.3, 0)]; q = lambda X: [(X, 0), (X, YD)] + ic                     # saat yönünün tersine
    yuz = lambda P, z, mat, alt: m.fill([(x, y, z) for x, y in (P[::-1] if alt else P)], mat)
    yuz(q(XF), Z1, 'desen', True); yuz(q(XD), ZG, 'doseme', False); yuz(q(XF), 21.7, 'desen', True)
    for zs, r in ((7.7, Z1 - 7.7), (17.7, 4.0)):                          # dış duvara inen çeyrek elips tonoz
        n = m.seg(10, 4); P = [(XF + (XD - XF) * sin(pi / 2 * i / n), zs + r * cos(pi / 2 * i / n)) for i in range(n + 1)]; s = 0
        for (x0, z0), (x1, z1) in zip(P, P[1:]):
            l = hypot(x1 - x0, z1 - z0)
            for j in range(10): a, c = YD * j / 10, YD * (j + 1) / 10; m.poly([(x0, a, z0), (x0, c, z0), (x1, c, z1), (x1, a, z1)], 'desen', [(a, s), (c, s), (c, s + l), (a, s + l)])
            s += l
        tepe = lambda ters: [(XD - x if ters else x, z) for x, z in P]
    yb = [2.6, 6.8, 11.0, 17.0, 21.6, 26.4, 31.2, 35.4]
    for z0, z1, w, h, v in ((0, 7.7, 2.0, 4.3, 2.4), (ZG, 17.7, 2.2, 3.7, 1.15)):
        ops = [oy(YD - y, v, w, h, KT, 'mermer') for y in yb]; m.duvar((XD, YD), (XD, 0), z0, z1, 'kap', ops, kalin=1.0, uvk=(0, -z0))
        for y in yb: pbol(m, (XD, YD), (XD, 0), YD - y, z0 + v, w, h, 1.)
        P = [(XF + (XD - XF) * sin(pi / 2 * i / 8), z1 + (Z1 - 7.7 if z0 == 0 else 4.) * cos(pi / 2 * i / 8)) for i in range(9)]
        us = [XD - 7.2 - 18.6, XD - 7.2 - 13.8] if False else [4.5, 9.5, 14.5, 19.5]                                      # doğu/batı uç duvarı: x 7,2 → 30
        m.duvar((7.2, YD), (XD, YD), z0, z1, 'kap', [oy(u, v, w, h, KT, 'mermer') for u in us], kalin=1., uvk=(0, -z0), tepe=[(x - 7.2, z) for x, z in P[::-1][1:]] + [(0, P[0][1])])
        for u in us: pbol(m, (7.2, YD), (XD, YD), u, z0 + v, w, h, 1.)
        # büyük payelerin arkasındaki enine duvar: ortada kemerli geçit
        zt = Z1 if z0 == 0 else 21.7; T = [(x, z) for x, z in P]
        for y, s in ((11.2, -1), (16.8, 1)):
            A, B = ((16.6, y), (XD, y)) if s > 0 else ((XD, y), (16.6, y))
            tp = [(x - 16.6, z) for x, z in P[::-1][1:]] + [(0, zt)] if s > 0 else [(XD - x, z) for x, z in P[1:-1]] + [(XD - 16.6, zt)]
            tp = tp if s > 0 else [(XD - 16.6, zt)] + [(XD - x, z) for x, z in P[:-1]]
            A, B = ((XD, y), (16.6, y)) if s > 0 else ((16.6, y), (XD, y)); W = XD - 16.6
            k = [(W, zt)] + [(XD - x, z) for x, z in P[:-1]] if s > 0 else [(x - 16.6, z) for x, z in P[::-1][1:]] + [(0, zt)]
            m.duvar(A, B, z0, z1, 'kap', [oy(6.2 if s > 0 else W - 6.2, 0, 5.0, 6.9 if z0 == 0 else 6.2 - .9, KT, 'kap')], kalin=2.8, uvk=(0, -z0), tepe=k)
        m.poly([(16.6, 11.2, z0), (16.6, 16.8, z0), (16.6, 16.8, zt), (16.6, 11.2, zt)][::-1], 'kap')
    m.duvar((7.2, 31.4), (7.2, YD), 0, Z1, 'kap'); m.duvar((7.2, 31.4), (7.2, YD), ZG, 21.7, 'kap')
    for y in (1.5, 8.6, 20.2, 28.2):                                      # dış duvar önünde sütunlar ve enine kemer kuşakları
        for z0, h, d in ((0, 7.0, .6), (ZG, 4.9, .5)): m.sutun(27.6, y, z0, h, d, 'bizans', 'mermer', mat_baslik='ajur', n=12); m.box(27.2, y - .4, z0 + h, XD, y + .4, z0 + h + .5, 'silme', alt=True)
def yannef_d(m): _nef(m)
def yannef_b(m):
    with m.at(0, 0, 0, 0, (1, -1, 1)): _nef(m)
# ---------------------------------------------------------------- timpan, pandantif, kubbe
def timpan(m):
    X = RN + .9; P = [(15.6 - 15.6 * cos(pi * i / 40), ZK + 15.6 * sin(pi * i / 40)) for i in range(41)][::-1]
    alt = [oy(15.6 + d * 3.45, 1.7, 1.7, 3.6 if abs(d) < 3 else 3.0, KT) for d in range(-3, 4)]; ust = [oy(15.6 + d * 3.3, 7.7, 1.7, 3.6 - .45 * abs(d), KT) for d in range(-2, 3)]
    m.duvar((X, 15.6), (X, -15.6), ZK, ZK + .02, 'altin', alt + ust, kalin=.9, tepe=P[1:-1], uvk=(0, -ZK))
    for o in alt + ust: pbol(m, (X, 15.6), (X, -15.6), o.u, ZK + o.v, o.w, o.h, .9, nx=1, nz=2)
    n = m.seg(40, 10); L = .9
    for i in range(n):                                                    # kemer karnı: bezeme kuşağı
        a, c = pi * i / n, pi * (i + 1) / n; p = lambda t, x: (x, 15.6 * cos(t), ZK + 15.6 * sin(t)); s = 15.6
        m.poly([p(a, X), p(c, X), p(c, RN), p(a, RN)], 'kusak', [(a * s, 1), (c * s, 1), (c * s, 0), (a * s, 0)])
    f = lambda u, v, d: (X + d, 15.6 - u, v); kus(m, f, [((15.6 - 14.5 * cos(t), ZK + 14.5 * sin(t)), (15.6 - 15.5 * cos(t), ZK + 15.5 * sin(t))) for t in [pi * i / n for i in range(n + 1)]], 1.)
    kus(m, f, [((u, 29.55), (u, 30.35)) for u in (1.9, 8, 15.6, 23.2, 29.3)], .8)
    for s in (-1, 1):                                                     # üst sırada iki yandaki haç
        with m.at(X - .03, s * 9.9, 30.9, -90): hac(m, 1.7)
def hac(m, h, mat='kusak-koyu', ic='gumus', kal=0.):
    """Genişleyen kollu haç, ön yüz −Y, alt orta (0, 0, 0)."""
    def kol(k, mt, y): 
        a, w = h * .5, h * .07; c = h * .56
        for r, L in ((0, h * .44), (90, h * .34), (180, h * .56), (270, h * .34)):
            t = radians(r); R = lambda u, v: (u * cos(t) + v * sin(t), y, c - u * sin(t) + v * cos(t)); m.poly([R(-w - k, w * .0), R(w + k, w * .0), R(w * 2.1 + k, L + k), R(-w * 2.1 - k, L + k)], mt)
    kol(h * .045, 'lacivert', 0); kol(0, 'hac-altin', -.02)
MAT.update({'lacivert': ('ai-altin', dict(renk='#22395A')), 'hac-altin': ('ai-altin', dict(renk='#E3D3A2', seed=9))})
def pandantif(m):
    RS = RN * sqrt(2); nh, na = (16, 12) if m.lod == 0 else (6, 5)
    def P(i, j): h = RN * (i / nh) ** .8; r = sqrt(max(RN * RN, RS * RS - h * h)); a0 = acos(min(1, RN / r)); a = pi / 2 - a0 - (pi / 2 - 2 * a0) * j / na; return (r * cos(a), r * sin(a), ZK + h), (-(a) * RN * 1.2, h)
    for i in range(nh):
        for j in range(na):
            q = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)]; q = q[2:] + q[:1] if i == 0 else q
            if i == 0 and j: q = [P(0, 0), P(1, j + 1), P(1, j)]
            m.poly([a for a, _ in q], 'altin', [c for _, c in q])
    # büyük yuvarlak madalyon içinde haç (537: figür yok)
    z = ZK + 9.4; r = sqrt(RS * RS - 9.4 ** 2) - .12; n = 28; e = asin(9.4 / RS)
    with m.at(r * cos(pi / 4), r * sin(pi / 4), z, -45): pass
    M2 = lambda q, t: tuple(c * k + o * (1 - k) for c, o, k in zip(M_(q, t), (0, 0, ZK), (.996,) * 3))
    M_ = lambda q, t: (lambda a, el: (( RS - .10) * cos(el) * cos(a), (RS - .10) * cos(el) * sin(a), ZK + (RS - .10) * sin(el)))(pi / 4 - q * cos(t) / RS / cos(e), e + q * sin(t) / RS)
    for r0, r1, mt in ((0, 1.7, 'lacivert'), (1.7, 2.3, 'kusak')):
        for i in range(n):
            a, c = TAU * i / n, TAU * (i + 1) / n
            if r0 == 0: m.poly([M_(0, 0), M_(r1, a), M_(r1, c)], mt)
            else: m.poly([M_(r0, a), M_(r1, a), M_(r1, c), M_(r0, c)], mt, [(a * r1, 0), (a * r1, 1), (c * r1, 1), (c * r1, 0)])
    for t in range(4):
        q = pi / 2 * t; m.poly([M2(w, q + s) for w, s in ((.16, -pi / 2), (1.42, -.24), (1.42, .24), (.16, pi / 2))], 'hac-altin')
def _kubbe(H):
    ZE = 40.5; el = lambda s: (RN * cos(s), H * sin(s))
    # elips yayı: yay boyu → açı tablosu
    T = [0.]; K = 400
    for i in range(K): a, c = el(pi / 2 * i / K), el(pi / 2 * (i + 1) / K); T.append(T[-1] + hypot(a[0] - c[0], a[1] - c[1]))
    LM = T[-1]
    def aci(v):
        import bisect
        v = max(0, min(LM, v)); i = min(K - 1, max(0, bisect.bisect(T, v) - 1)); return pi / 2 * (i + (v - T[i]) / max(1e-9, T[i + 1] - T[i])) / K
    def f(u, v, d):
        s = aci(v); r, z = el(s); nx, nz = cos(s) / RN, sin(s) / H; k = hypot(nx, nz); a = pi / 2 - u / RN; r += d * nx / k; z += d * nz / k; return (r * cos(a), r * sin(a), ZE + z)
    def kur(m):
        ictorna(m, 0, 0, [(15.62, ZK + RN), (15.4, 38.95), (15.1, 39.1), (14.95, 39.5), (14.5, 40.0), (14.35, 40.05), (14.35, 40.35), (14.5, 40.5), (15.7, 40.5)], 90, 0, 40, 'ajur')
        L = RN * pi / 2; hp = 2.9 if H > 10 else 2.5; ops = [oy(L * (i + .5) / 10, .15, 1.45, hp, ('kusak', .22, .02), 'altin') for i in range(10)]; iz = m.izgara; m.izgara = 1.7 if m.lod == 0 else 0
        m.panel(f, [(0, 0), (L, 0), (L, LM - .02), (0, LM - .02)], ops, 'altin', us=[L * i / 30 for i in range(1, 30)], kalin=1.5); m.izgara = iz
        for i in range(10):                                               # pencere aralarından tepeye incelen bezemeli kaburgalar
            u0 = L * (i + 1) / 10; n = 12 if m.lod == 0 else 4; vs = [3.6 + (LM - 3.6 - 3.0) * j / n for j in range(n + 1)]; w = lambda v: .52 * cos(aci(v)) + .05
            for a, c in zip(vs, vs[1:]):
                q = [f(u0 - w(a) * RN / max(.4, el(aci(a))[0]), a, -.06), f(u0 + w(a) * RN / max(.4, el(aci(a))[0]), a, -.06), f(u0 + w(c) * RN / max(.4, el(aci(c))[0]), c, -.06), f(u0 - w(c) * RN / max(.4, el(aci(c))[0]), c, -.06)]
                m.poly(q, 'kusak', [(a, 0), (a, 1), (c, 1), (c, 0)])
        kus(m, f, [((L * i / 30, 3.3), (L * i / 30, 3.95)) for i in range(31)], .65, cik=.07)
    def tepe(m):
        zt = ZE + H; n = 40; g = lambda r: ZE + H * sqrt(1 - (r / RN) ** 2) - .12
        for r0, r1, mt in ((0, 1.6, 'lacivert'), (1.6, 2.9, 'lacivert'), (2.9, 3.9, 'kusak')):
            for i in range(n):
                a, c = TAU * i / n, TAU * (i + 1) / n; p = lambda r, t: (r * cos(t), r * sin(t), g(r))
                if r0 == 0: m.poly([p(0, 0), p(r1, a), p(r1, c)][::-1], mt, [(0, 0), (r1 * cos(a), r1 * sin(a)), (r1 * cos(c), r1 * sin(c))][::-1])
                else: m.poly([p(r0, a), p(r1, a), p(r1, c), p(r0, c)][::-1], mt, [(a * r1, 0), (a * r1, 1), (c * r1, 1), (c * r1, 0)][::-1])
        for t in range(4):
            q = pi / 2 * t; p = lambda r, a: (r * cos(a), r * sin(a), g(r) - .03); m.poly([p(.24, q - pi / 2 + .6), p(2.5, q - .2), p(2.5, q + .2), p(.24, q + pi / 2 - .6)][::-1], 'hac-altin')
        for i in range(24 if m.lod == 0 else 0):                           # yıldızlar
            a = TAU * (i + .5) / 24; r = 1.2 + 1.3 * ((i * 7) % 5) / 5
            if min(abs((a / (pi / 2)) % 1), 1 - abs((a / (pi / 2)) % 1)) < .14: continue
            x, y = r * cos(a), r * sin(a); m.poly([(x + .09 * cos(TAU * k / 4), y + .09 * sin(TAU * k / 4), g(r) - .03) for k in range(4)][::-1], 'hac-altin')
    return kur, tepe
# ---------------------------------------------------------------- yarım kubbe (doğu; batı için r 180)
def yarim(m):
    f = lambda u, v, d: ((RN + d) * cos(v / RN) * cos(pi - u / RN), YA + (RN + d) * cos(v / RN) * sin(pi - u / RN), ZK + (RN + d) * sin(v / RN))
    def cap(az, al, n=18):
        c, s = cos(radians(al)), sin(radians(al)); A = radians(az); ax = (cos(A), sin(A)); sg = (sin(A), -cos(A)); o = []
        for i in range(n + 1):
            t = pi - pi * i / n; x, y, z = c * ax[0] + s * cos(t) * sg[0], c * ax[1] + s * cos(t) * sg[1], s * sin(t); o.append(((pi - atan2(y, x)) * RN, asin(max(0, min(1, z))) * RN))
        return o
    caps = [(90 + FE, AE), (90, AB), (90 - FE, AE)]; L = pi * RN; k = [(0, 0)]
    for az, al in caps: k += cap(az, al)
    k += [(L, 0), (L, pi / 2 * RN - .02), (0, pi / 2 * RN - .02)]; ops = [oy(L / 2 + RN * radians(d), RN * radians(30.5), 1.7, 3.2, KT) for d in (-52, -26, 0, 26, 52)]
    iz = m.izgara; m.izgara = 1.6 if m.lod == 0 else 0; m.panel(f, k, ops, 'altin', us=[L * i / (30 if m.lod == 0 else 12) for i in range(1, 30 if m.lod == 0 else 12)], kalin=1.); m.izgara = iz
    for az, al in caps: kus(m, f, [(a, c) for a, c in zip(cap(az, al + .15), cap(az, al + 3.0))], .8)
    n = 36; kus(m, f, [((L * i / n, RN * radians(44.5)), (L * i / n, RN * radians(47.5))) for i in range(n + 1)], .8)
    # büyük kemer karnı (y 15,6 → 17,2)
    for i in range(n):
        a, c = pi * i / n, pi * (i + 1) / n; p = lambda t, y: (RN * cos(t), y, ZK + RN * sin(t)); m.poly([p(a, RN), p(c, RN), p(c, YA), p(a, YA)], 'kusak', [(a * RN * .7, 0), (c * RN * .7, 0), (c * RN * .7, 1), (a * RN * .7, 1)])
    # tepe madalyonu
    # eksedra kubbecikleri
    for az in (90 + FE, 90 - FE):
        A = radians(az); cx, cy = DE * cos(A), YA + DE * sin(A); g = lambda u, v, d, cx=cx, cy=cy, az=az: (cx + (RE + d) * cos(v / RE) * cos(radians(az + 90) - u / RE), cy + (RE + d) * cos(v / RE) * sin(radians(az + 90) - u / RE), ZK + (RE + d) * sin(v / RE)); LE = pi * RE
        m.izgara = 1.2 if m.lod == 0 else 0; m.panel(g, [(0, 0), (LE, 0), (LE, LE / 2 - .02), (0, LE / 2 - .02)], [oy(LE * t, .9, 1.3, 2.4, KT) for t in (.14, .32, .5, .68, .86)], 'altin', us=[LE * i / 20 for i in range(1, 20)], kalin=.9); m.izgara = iz
        kus(m, g, [((LE * i / 20, 3.9), (LE * i / 20, 4.6)) for i in range(21)], .7)
    # paye yüzleri (yarım daire üstünde) ve saçaklar
    for a1, a0 in ((180, 90 + FE + AE), (90 + FE - AE, 90 + AB), (90 - AB, 90 - FE + AE), (90 - FE - AE, 0)):
        for B in (ALTB, USTB):
            for z0, z1, mt in B:
                icdilim(m, 0, YA, RN, a1, a0, z0, z1, mt, n=20, uvk=0); ictorna(m, 0, YA, [(RN, z1 - .07), (RN - .05, z1 - .05), (RN - .05, z1 + .05), (RN, z1 + .07)], a1, a0, 4, 'mermer')
        for z, S in ((Z1, SIL1), (22.3, SIL2)): ictorna(m, 0, YA, [(RN - o, z + d) for o, d in S], a1, a0, 4, 'ajur')
# ---------------------------------------------------------------- eksedra: yerel sıfır eksedranın merkezi, açıklığı −Y'ye, karnı +Y'ye
def eksedra(m):
    L = pi * RE; kal = .95; b3 = L / 3; op = [oy(b3 * (i + .5), 0, 5.5, 2.75, KT, ic='kusak') for i in range(3)]
    icdilim(m, 0, 0, RE, 180, 0, 7.7, Z1, 'ajur', op, kalin=kal, arka=True, n=30)
    def ayak(z, a, w, h, mt='silme'):                                     # üzengi taşı
        r = RE + kal / 2
        with m.at(r * cos(radians(a)), r * sin(radians(a)), z, a - 90): m.box(-w / 2, -kal / 2 - .02, 0, w / 2, kal / 2 + .02, h, mt, alt=True)
    for i in range(4):
        a = 180 - 60 * i
        if i in (1, 2): ayak(7.3, a, 1.5, .42); r = RE + kal / 2; m.sutun(r * cos(radians(a)), r * sin(radians(a)), 0, 7.32, 1.02, 'bizans', 'porfir', mat_baslik='ajur', mat_kaide='mermer', n=20 if m.lod == 0 else None, abak=1.3)
        else:
            with m.at(rot=0): x = RE * cos(radians(a)); s = 1 if x > 0 else -1; m.box(min(x, x + s * kal), 0, 0, max(x, x + s * kal), .72, 7.72, 'kap', ust=False)
    g = L / 7; icdilim(m, 0, 0, RE, 180, 0, 17.0, 20.6, 'ajur', [oy(g * (i + .5), 0, 2.2, 1.1, KT, ic='kusak') for i in range(7)], kalin=.8, arka=True, n=30); icdilim(m, 0, 0, RE, 180, 0, 20.6, 22.3, 'kap-renk', kalin=.8, arka=True, n=30)
    for i in range(8):
        a = 180 - 180 / 7 * i; r = RE + .4
        if 0 < i < 7:
            with m.at(r * cos(radians(a)), r * sin(radians(a)), 16.65, a - 90): m.box(-.39, -.42, 0, .39, .42, .37, 'silme', alt=True)
            m.sutun(r * cos(radians(a)), r * sin(radians(a)), ZG, 16.66 - ZG, .6, 'bizans', 'yesil', mat_baslik='ajur', mat_kaide='mermer', n=14 if m.lod == 0 else None, abak=.78)
        else: x = RE * cos(radians(a)); s = 1 if x > 0 else -1; m.box(min(x, x + s * .8), 0, ZG, max(x, x + s * .8), .42, 17.02, 'kap', ust=False)
        if i < 7:
            c = a - 90 / 7
            with m.at((RE + .35) * cos(radians(c)), (RE + .35) * sin(radians(c)), ZG, c - 90): korkuluk(m, 2.35)
    for z, S in ((Z1, SIL1), (22.3, SIL2)): ictorna(m, 0, 0, [(RE - o, z + d) for o, d in S], 180, 0, 30, 'ajur')
    ictorna(m, 0, 0, [(RE, Z1 + .69), (RE + .9, Z1 + .7)], 180, 0, 24, 'mermer'); ictorna(m, 0, 0, [(RE, ZK), (RE + .2, ZK)], 180, 0, 24, 'mermer')
# ---------------------------------------------------------------- bema ve apsis
def _yanlar(m, y0, y1, s):                                                # bema/batı kemerinin iki yan duvarı ve beşiği (y0 < y1)
    for x in (-RB, RB):
        p0, p1 = ((x, y1), (x, y0)) if x > 0 else ((x, y0), (x, y1))
        kapla(m, p0, p1, ALTB); kapla(m, p0, p1, USTB); m.silme([p0, p1], Z1, SIL1, 'ajur', kapali=False); m.silme([p0, p1], 22.3, SIL2, 'ajur', kapali=False)
    besikic(m, -RB, RB, y0, y1, ZK, RB, 'desen', 24)
def bema(m):
    _yanlar(m, YB, YD, 1); C = YD
    # apsis kemeri alnı ve yarım silindir
    for s in (-1, 1):
        p0, p1 = ((RA, C), (RB, C)) if s > 0 else ((-RB, C), (-RA, C)); m.duvar(p0, p1, 0, ZK, 'kap')
    P = [(RB - RB * cos(pi * i / 24), ZK + RB * sin(pi * i / 24)) for i in range(25)]; Q = [(RB - RA * cos(pi * i / 24), ZK + RA * sin(pi * i / 24)) for i in range(25)]; f = lambda u, v, d: (-RB + u, C + d, v); kus(m, f, list(zip(Q, P)), .8, cik=0)
    L = pi * RA; alt = [oy(L / 2 + d * 4.15, 5.3 - .5, 2.2, 5.0, KT, 'mermer') for d in (-1, 0, 1)]; ust = [oy(L / 2 + d * 4.15, 1.3, 2.3, 7.2, KT, 'mermer') for d in (-1, 0, 1)]
    icdilim(m, 0, C, RA, 180, 0, 0, .5, 'mermer', n=24); icdilim(m, 0, C, RA, 180, 0, .5, Z1, 'kap', alt, kalin=1.3, n=24, uvk=0); icdilim(m, 0, C, RA, 180, 0, ZG, 22.3, 'kap', ust, kalin=1.3, n=24)
    for d in (-1, 0, 1): a = 90 - degrees(d * 4.15 / RA); dbol(m, 0, C, RA, a, 5.3, 2.2, 5., 1.3, nx=2, nz=4); dbol(m, 0, C, RA, a, ZG + 1.3, 2.3, 7.2, 1.3, nx=2, nz=5)
    for z, S in ((Z1, SIL1), (22.3, SIL2)): ictorna(m, 0, C, [(RA - o, z + e) for o, e in S], 180, 0, 24, 'ajur')
    g = lambda u, v, d: ((RA + d) * cos(v / RA) * cos(pi - u / RA), C + (RA + d) * cos(v / RA) * sin(pi - u / RA), ZK + (RA + d) * sin(v / RA)); iz = m.izgara; m.izgara = 1.2 if m.lod == 0 else 0
    m.panel(g, [(0, 0), (L, 0), (L, L / 2 - .02), (0, L / 2 - .02)], [oy(L * t, .5, 1.0, 1.9, ('kusak', .2, .02)) for t in (.14, .32, .5, .68, .86)], 'altin', us=[L * i / 20 for i in range(1, 20)], kalin=.9); m.izgara = iz
def _konc(m, mat, en, boy, v0):                                           # apsis yarım kubbesine oturan mozaik levha: 0-1 UV
    n, k = 10, 10; g = lambda u, v: ((RA - .05) * cos(v / RA) * cos(pi / 2 - u / RA / max(.35, cos(v / RA))), YD + (RA - .05) * cos(v / RA) * sin(pi / 2 - u / RA / max(.35, cos(v / RA))), ZK + (RA - .05) * sin(v / RA))
    for i in range(n):
        for j in range(k):
            U = lambda a: en * (a / n - .5); V = lambda c: v0 + boy * c / k; m.poly([g(U(i), V(j)), g(U(i + 1), V(j)), g(U(i + 1), V(j + 1)), g(U(i), V(j + 1))], mat, [(i / n, j / k), ((i + 1) / n, j / k), ((i + 1) / n, (j + 1) / k), (i / n, (j + 1) / k)])
def apsis_hac(m): m.over = {**MAT, 'resim': ('ai-resim', dict(dosya=str(Path(__file__).parent / 'hac.png'), w=5.2, h=5.2))}; _konc(m, 'resim', 5.2, 5.2, 2.75)
def apsis_meryem(m): m.over = {**MAT, 'resim': ('ai-resim', dict(dosya=str(Path(__file__).parent / 'meryem.png'), w=5.6, h=5.6))}; _konc(m, 'resim', 5.6, 5.6, 2.55)
# ---------------------------------------------------------------- batı ucu
def bati(m):
    Y = -YD; _yanlar(m, Y, -YB, -1); K = ('silme', .5, .10); p0, p1 = (RB, Y), (-RB, Y); W = 2 * RB
    kap = [(RB, 3.3, 7.6), (RB - 4.4, 2.3, 5.8), (RB + 4.4, 2.3, 5.8)]
    m.duvar(p0, p1, 0, Z1, 'kap', [Op(u, 0, w, h, 'dik', dolgu=None if w > 3 else 'kapi', derin=.55, cerceve=('silme', .42, .12), ic='mermer') for u, w, h in kap], kalin=1.1); m.silme([p0, p1], Z1, SIL1, 'ajur', kapali=False); m.silme([p0, p1], 22.3, SIL2, 'ajur', kapali=False)
    m.duvar(p0, p1, ZG, 22.3, 'kap', [oy(RB + d * 4.3, 0, 3.5, 7.4, KT, ic='kusak') for d in (-1, 0, 1)], kalin=1.2, uvk=(0, -ZG))
    # iç narteks (açık orta kapının ardı) ve içeri açılmış tunç kanatlar
    N0, N1 = Y - 9.6, Y - 1.1; m.poly([(-13, N0, 0), (13, N0, 0), (13, N1 + 1.1, 0), (-13, N1 + 1.1, 0)], 'doseme'); m.poly([(-13, N0, 9.), (13, N0, 9.), (13, N1, 9.), (-13, N1, 9.)][::-1], 'desen'); m.duvar((13, N0), (-13, N0), 0, 9., 'kap', [oy(13 + d * 5.2, 4.4, 2.2, 3.4, KT, 'mermer') for d in (-2, -1, 0, 1, 2)], kalin=1.)
    m.duvar((-13, N0), (-13, N1), 0, 9., 'kap'); m.duvar((13, N1), (13, N0), 0, 9., 'kap'); m.duvar((-13, N1), (-1.65, N1), 0, 9., 'kap'); m.duvar((1.65, N1), (13, N1), 0, 9., 'kap'); m.duvar((-1.65, N1), (1.65, N1), 7.6, 9., 'kap')
    for s in (-1, 1):
        x = s * 1.6
        for y0, y1, ters in ((Y - 1.0, Y - 2.65, s > 0), ): m.box(x - .05, y1, .02, x + .05, y0, 7.5, 'tunc'); q = [(x - s * .06, y0, .05), (x - s * .06, y1, .05), (x - s * .06, y1, 7.45), (x - s * .06, y0, 7.45)]; uv = [(0, 0), (1, 0), (1, 1), (0, 1)]; m.poly(q if s > 0 else q[::-1], 'kapi', uv if s > 0 else uv[::-1])
    for d in (-1, 0, 1):                                                  # imparatoriçe locası: korkuluk ve sütun çiftleri, arkada batı galerisi
        with m.at(d * 4.3, Y - .5, ZG, 180): korkuluk(m, 3.4)
    for x in (-2.15, 2.15):
        for y in (.3, .9): pass
    m.poly([(RB, Y - 1.2, ZG), (-RB, Y - 1.2, ZG), (-RB, Y, ZG), (RB, Y, ZG)][::-1], 'doseme')
    G = Y - 8.6; m.duvar((RB + 5, G), (-RB - 5, G), ZG, 21.8, 'kap', [oy(12 + d * 4.6, 1.2, 2.6, 6.2, KT, 'mermer') for d in (-2, -1, 0, 1, 2)], kalin=1.); m.poly([(-12, G, ZG), (12, G, ZG), (12, Y - 1.2, ZG), (-12, Y - 1.2, ZG)], 'doseme'); m.poly([(-12, G, 21.8), (12, G, 21.8), (12, Y - 1.2, 21.8), (-12, Y - 1.2, 21.8)][::-1], 'desen')
    for s in (-1, 1): a, c = ((-12, G), (-12, Y - 1.2)) if s < 0 else ((12, Y - 1.2), (12, G)); m.duvar(a, c, ZG, 21.8, 'kap')
    m.duvar((-RB, Y - 1.2), (-12, Y - 1.2), ZG, 21.8, 'kap'); m.duvar((12, Y - 1.2), (RB, Y - 1.2), ZG, 21.8, 'kap')
    P = [(RB - RB * cos(pi * i / 24), ZK + RB * sin(pi * i / 24)) for i in range(25)][::-1]; o = Op(RB, .5, 11.4, 5.7, 'kemer', dolgu=None, kemer=('kusak', .7, .03), ic='mermer'); m.duvar(p0, p1, ZK, ZK + .02, 'altin', [o], kalin=1.2, tepe=P[1:-1])
    for x in (-2.0, 2.0): m.box(x - .28, Y - .9, ZK + .5, x + .28, Y - .3, ZK + .5 + sqrt(5.7 ** 2 - x * x), 'mermer', ust=False)
    m.box(-5.4, Y - .75, ZK + 2.5, 5.4, Y - .45, ZK + 2.8, 'mermer', alt=True)
    for x in (-4.4, -3.2, -1.0, 0, 1.0, 3.2, 4.4): m.box(x - .05, Y - .65, ZK + .5, x + .05, Y - .55, ZK + .5 + sqrt(5.7 ** 2 - x * x), 'mermer', ust=False)
def doseme(m): 
    for i in range(4):
        for j in range(3): a, c = -6.2 + 3.1 * i, -5.2 + 10.4 * j / 3; m.poly([(a, c, 0), (a + 3.1, c, 0), (a + 3.1, c + 10.4 / 3, 0), (a, c + 10.4 / 3, 0)], 'doseme', [(x, y) for x, y in ((a, c), (a + 3.1, c), (a + 3.1, c + 10.4 / 3), (a, c + 10.4 / 3))])
def bant(m): m.poly([(-6.2, -.5, 0), (6.2, -.5, 0), (6.2, .5, 0), (-6.2, .5, 0)], 'bant')
# ---------------------------------------------------------------- ayin eşyası
def ambon(m):
    """Oval kürsü: 8 küçük sütun üstünde 2,6 m yüksek sahanlık, doğu ve batıda merdiven, çevresinde 8 sütunlu halka saçak."""
    r = 2.0; H = 2.6; n = 28 if m.lod == 0 else 12
    m.torna([(r, 0), (r, .25), (r - .1, .3)], n, 'mermer', ust=True); m.torna([(r - .15, H - .42), (r, H - .3), (r + .08, H - .12), (r + .08, H)], n, 'gumus-oyma', alt=True, ust=True, mat_ust='yesil')
    for i in range(8):
        a = TAU * (i + .5) / 8; m.sutun((r - .35) * cos(a), (r - .35) * sin(a), .28, H - .68, .26, 'bizans', 'porfir', mat_baslik='yaldiz', n=10)
    P = [(.75, r), (1.35, 1.55), (1.8, .95), (2.05, 0), (1.8, -.95), (1.35, -1.55), (.75, -r)]
    for s in (-1, 1):                                                     # korkuluk levhaları
        for p, q in zip(P, P[1:]):
            a, c = (s * p[0], p[1]), (s * q[0], q[1]); L = hypot(c[0] - a[0], c[1] - a[1])
            with m.at((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, H, degrees(atan2(c[1] - a[1], c[0] - a[0]))): m.box(-L / 2, -.06, 0, L / 2, .06, 1.0, 'gumus-oyma', alt=True); m.box(-L / 2 - .02, -.09, 1.0, L / 2 + .02, .09, 1.1, 'yaldiz', alt=True)
    for s in (-1, 1):                                                     # merdivenler
        k = 11
        for i in range(k):
            y0 = 1.85 + (k - i) * .30; m.box(-.72, min(s * y0, s * (y0 - .32)), 0, .72, max(s * y0, s * (y0 - .32)), H * (i + 1) / (k + 0.), 'mermer')
        for x in (-.86, .86):
            Q = [(1.9, 0), (1.9 + k * .30, 0), (1.9 + k * .30, .95), (1.9, H + 1.)]
            for d, t in ((-.07, 1), (.07, -1)): q = [(x + d, s * y, z) for y, z in Q]; m.poly(q if t * s < 0 else q[::-1], 'gumus-oyma')
            m.poly([(x - .1, s * Q[2][0], .95), (x + .1, s * Q[2][0], .95), (x + .1, s * Q[3][0], Q[3][1]), (x - .1, s * Q[3][0], Q[3][1])][::(1 if s < 0 else -1)], 'yaldiz'); e = s * Q[1][0]; m.box(x - .12, min(e, e + s * .16), 0, x + .12, max(e, e + s * .16), 1.3, 'mermer')
    R = 3.35; z = 4.3                                                     # dış halka: 8 sütun, saçak, haçlar
    for i in range(8):
        a = TAU * (i + .5) / 8; x, y = R * cos(a) * 1.0, R * sin(a) * 1.18; m.sutun(x, y, 0, z, .42, 'bizans', 'yesil', mat_baslik='yaldiz', n=14, mat_kaide='mermer')
    E = lambda q: [((R + q) * cos(TAU * i / 32), (R + q) * 1.18 * sin(TAU * i / 32)) for i in range(32)]
    A, B = E(.28), E(-.28)
    for i in range(32):
        j = (i + 1) % 32; (lambda q: m.poly([(*A[i], z), (*A[j], z), (*A[j], z + .5), (*A[i], z + .5)], 'kusak', [(q * i, 0), (q * i + q, 0), (q * i + q, 1), (q * i, 1)]))(.78); m.poly([(*B[j], z), (*B[i], z), (*B[i], z + .5), (*B[j], z + .5)], 'gumus'); m.poly([(*A[i], z + .5), (*A[j], z + .5), (*B[j], z + .5), (*B[i], z + .5)], 'yaldiz'); m.poly([(*A[j], z), (*A[i], z), (*B[i], z), (*B[j], z)], 'gumus')
    for i in range(8):
        a = TAU * (i + .5) / 8
        with m.at(R * cos(a), R * 1.18 * sin(a), z + .5, degrees(a) + 90): hac3(m, .7, 'yaldiz')
def hac3(m, h, mat):
    w = h * .06; m.box(-w, -w * .7, 0, w, w * .7, h, mat); m.box(-h * .3, -w * .7, h * .55, h * .3, w * .7, h * .55 + 2 * w, mat, alt=True)
def _levha(m, L, h=1.0, mat='gumus-oyma'):
    m.box(-L / 2, -.06, 0, L / 2, .06, h, mat); m.box(-L / 2, -.09, h, L / 2, .09, h + .08, 'yaldiz', alt=True)
    if m.lod == 0:
        for s in (0, 180):
            with m.at(rot=s): m.box(-.035, -.085, .2, .035, -.06, h - .14, 'yaldiz'); m.box(-.2, -.085, h * .55, .2, -.06, h * .55 + .07, 'yaldiz', alt=True)
def solea(m):                                                             # ambondan templona: y 12,6 → 21; iki yanda korkuluk
    m.box(-1.5, 12.6, 0, 1.5, 21.4, .16, 'mermer', mat_ust='yesil')
    for x in (-1.6, 1.6):
        for i in range(4):
            y = 13.5 + 2.2 * i
            with m.at(x, y, 0, 90): _levha(m, 1.96, 1.05, 'mermer')
            m.box(x - .12, y - 1.22, 0, x + .12, y - .98, 1.35, 'yesil')
        m.box(x - .12, 21.18, 0, x + .12, 21.42, 1.35, 'yesil')
def templon(m):
    """Gümüş templon: bemanın önünde ⊓ planlı (x ±6,4; ön yüz y 22), 12 gümüş sütun, saçak, ortada kapı ve haç."""
    X, Y0, Y1 = 6.4, 22., 31.; H = 4.6; on = [-6.4, -3.9, -1.5, 1.5, 3.9, 6.4]; yy = [Y0 + 3.0, Y0 + 6.0, Y1 - .4]
    m.prizma([(-X - .5, Y0 - .5), (X + .5, Y0 - .5), (X + .5, 38.3), (-X - .5, 38.3)], 0, .16, 'mermer', mat_ust='doseme')
    S = [(x, Y0) for x in on] + [(s * X, y) for s in (-1, 1) for y in yy]
    for x, y in S: m.sutun(x, y, .16, H, .40, 'bizans', 'gumus', mat_baslik='yaldiz', n=14)
    for a, c in zip(on, on[1:]):
        if a == -1.5: continue
        with m.at((a + c) / 2, Y0, .16): _levha(m, c - a - .36, 1.1)
    for s in (-1, 1):
        Q = [Y0] + yy
        for a, c in zip(Q, Q[1:]):
            with m.at(s * X, (a + c) / 2, .16, 90): _levha(m, c - a - .36, 1.1)
    z = .16 + H
    m.box(-X - .32, Y0 - .32, z, X + .32, Y0 + .32, z + .55, 'gumus', alt=True, mat_ust='yaldiz')
    for s in (-1, 1): a, c = sorted((s * X - .32, s * X + .32)); m.box(a, Y0 + .32, z, c, Y1, z + .55, 'gumus', alt=True, mat_ust='yaldiz')
    for a in (-5.2, -2.7, 2.7, 5.2): m.torna([(.02, z + .30 - .24), (.24, z + .30), (.02, z + .30 + .24)], 12, 'yaldiz') if False else None
    m.poly([(x, Y0 - .335, zz) for x, zz in ((-X - .3, z + .1), (X + .3, z + .1), (X + .3, z + .45), (-X - .3, z + .45))], 'kusak', [(0, 0), (13, 0), (13, 1), (0, 1)])
    with m.at(0, Y0, z + .55): hac3(m, 1.5, 'yaldiz')
    for x in on:
        with m.at(x, Y0, z + .55): 
            if abs(x) > 2: m.torna([(.05, 0), (.03, .1), (.14, .22), (.16, .3)], 10, 'yaldiz')
    # kapı kanatları (alçak)
    for s in (-1, 1):
        with m.at(s * 1.18, Y0 + .3, .16, s * 62): m.box(-.03 - .35, -.03, .05, .35, .03, 1.15, 'yaldiz', alt=True)
def sunak(m):
    """Altın sunak ve gümüş siboryum: dört sütun, sekizgen piramit, küre, haç. Yerel sıfır sunağın ortası; zemin .16."""
    z = .16; m.box(-2.0, -1.9, z, 2.0, 1.9, z + .16, 'mermer', mat_ust='yesil'); z += .16
    m.box(-1.15, -.6, z, 1.15, .6, z + .98, 'ortu'); m.box(-1.25, -.7, z + .98, 1.25, .7, z + 1.06, 'yaldiz', alt=True, mat_ust='ortu-ak')
    for s in (-1, 1): m.poly([(s * .55 - .35, -.612, z + .15), (s * .55 + .35, -.612, z + .15), (s * .55 + .35, -.612, z + .9), (s * .55 - .35, -.612, z + .9)], 'desen')
    for x in (-1.75, 1.75):
        for y in (-1.6, 1.6): m.sutun(x, y, z, 3.5, .34, 'bizans', 'gumus', mat_baslik='yaldiz', n=14)
    zt = z + 3.5
    for r in range(4):
        with m.at(0, 0, 0, 90 * r): w, d = ((1.95, 1.8) if r % 2 == 0 else (1.8, 1.95)); m.duvar((-w, -d), (w, -d), zt, zt + 1.25, 'gumus', [oy(w, 0, 2 * w - .55 * 1.5, .95, ('yaldiz', .1, .03), ic='gumus', basik=.3) if False else Op(w, 0, 2 * w - .8, .85, 'basik', dolgu=None, kemer=('yaldiz', .1, .03), ic='yaldiz')], kalin=.3, arka=True)
    k = 8; T = lambda r, zz: [(r * cos(TAU * (i + .5) / k), r * .95 * sin(TAU * (i + .5) / k), zz) for i in range(k)]
    m.poly([(-1.95, -1.8, zt + 1.25), (1.95, -1.8, zt + 1.25), (1.95, 1.8, zt + 1.25), (-1.95, 1.8, zt + 1.25)], 'yaldiz'); m.poly([(-1.95, -1.8, zt + 1.24), (1.95, -1.8, zt + 1.24), (1.95, 1.8, zt + 1.24), (-1.95, 1.8, zt + 1.24)][::-1], 'altin')
    m.loft([T(1.75, zt + 1.25), T(.12, zt + 3.3)], 'gumus'); m.torna([(.02, zt + 3.25), (.2, zt + 3.4), (.24, zt + 3.55), (.2, zt + 3.7), (.02, zt + 3.82)], 14, 'yaldiz')
    with m.at(0, 0, zt + 3.8): hac3(m, .8, 'yaldiz')
    # sunağın üstü: kadeh ve diskos (batı kenarının güneyinde), mücevherli İncil; ön kenarın ortası boş kalır
    zu = .16 + .16 + 1.065
    with m.at(.72, .05, zu): m.torna([(.075, 0), (.07, .015), (.018, .05), (.028, .085), (.018, .11), (.07, .15), (.085, .2), (.08, .25), (.07, .25), (.07, .19), (.0, .15)], 16, 'yaldiz')
    with m.at(.45, .16, zu): m.torna([(.05, 0), (.05, .02), (.13, .035), (.16, .055), (.15, .056), (.0, .036)], 18, 'yaldiz')
    with m.at(-.62, .12, zu, -8):
        m.box(-.15, -.2, 0, .15, .2, .07, 'yaldiz', alt=True); m.box(-.142, -.21, .01, .155, .21, .06, 'mum', alt=True)
        with m.at(0, 0, .078, 0): m.box(-.02, -.13, 0, .02, .13, .008, 'gumus'); m.box(-.08, .02, 0, .08, .06, .008, 'gumus')
    for x in (-.98, .98):
        with m.at(x, -.3, zu): m.torna([(.07, 0), (.06, .02), (.02, .05), (.03, .12), (.015, .2), (.05, .3), (.05, .32), (.014, .32)], 12, 'yaldiz'); m.torna([(.013, .32), (.012, .52), (.002, .55)], 8, 'mum')
def synthronon(m):
    """Apsisi dolanan basamaklı oturma sırası ve ortada patrik tahtı; yerel sıfır apsis merkezi (y 38,3)."""
    r0 = RA - .02; k = 5
    for i in range(k):
        a, c = r0 - .62 * i, r0 - .62 * (i + 1); z = .16 + .42 * (k - i); ictorna(m, 0, 0, [(c, .16), (c, z)], 180, 0, 28, 'mermer')
        for j in range(28): p = lambda r, t: (r * cos(pi * t / 28), r * sin(pi * t / 28), z); m.poly([p(c, j), p(a, j), p(a, j + 1), p(c, j + 1)], 'mermer')
        for s in (-1, 1): x0, x1 = sorted((s * a, s * c)); m.poly([(x0, 0, .16), (x1, 0, .16), (x1, 0, z), (x0, 0, z)], 'mermer')
    y = r0 - 1.0; m.box(-.95, y - 1.9, .16, .95, y + .9, 2.4, 'mermer'); m.box(-.5, y - .1, 2.4, .5, y + .5, 2.9, 'ortu'); m.box(-.55, y + .5, 2.4, .55, y + .68, 4.2, 'gumus')
    for s in (-1, 1): m.box(s * .56 - .08, y - .15, 2.4, s * .56 + .08, y + .6, 3.25, 'yaldiz')
    for i in range(6): m.box(-.8, y - 1.9 - .3 * (i + 1), .16, .8, y - 1.9 - .3 * i, 2.4 - .36 * (i + 1), 'mermer')
def _disk(m, R=.62, n=12):
    """Polykandelon: delikli gümüş disk, kenarında n cam kandil; alevler z 0'da."""
    N_ = 36 if m.lod == 0 else 12
    m.torna([(R - .16, -.10), (R, -.10), (R, -.07), (R - .16, -.07)], N_, 'gumus'); m.torna([(R - .16, -.07), (R - .16, -.10)][::1], N_, 'gumus'); m.torna([(.02, -.095), (.17, -.095), (.17, -.075), (.02, -.075)], 14, 'gumus')
    for i in range(6):
        with m.at(rot=60 * i): m.box(.15, -.022, -.097, R - .14, .022, -.077, 'gumus', alt=True); m.box(.29, -.075, -.097, .335, .075, -.077, 'gumus', alt=True)
    if m.lod < 2:
        for i in range(n):
            a = TAU * i / n; 
            with m.at((R - .08) * cos(a), (R - .08) * sin(a)): m.torna([(.012, -.24), (.035, -.18), (.048, -.06), (.055, .0), (.046, .0)], 7, 'cam')
    for i in range(3): a = TAU * i / 3; m.boru([((R - .1) * cos(a), (R - .1) * sin(a), -.07), (.03 * cos(a), .03 * sin(a), 1.15)], .009, 'tunc', n=4)
    m.torna([(.02, 1.1), (.07, 1.17), (.02, 1.25)], 8, 'tunc')
MAT.update({'cam': ('ai-altin', dict(renk='#EBCB86', seed=12, rough=.2))})
def polikandil(L):
    def k(m): _disk(m); m.boru([(0, 0, 1.2), (0, 0, L)], .014 if L > 5 else .01, 'tunc', n=4)
    return k
def kursu(m): m.box(-.3, -.25, 0, .3, .25, .1, 'yaldiz'); m.torna([(.06, .1), (.05, 1.1)], 8, 'yaldiz'); m.poly([(-.34, -.26, 1.05), (.34, -.26, 1.05), (.34, .2, 1.35), (-.34, .2, 1.35)], 'ortu'); m.poly([(-.34, -.26, 1.03), (.34, -.26, 1.03), (.34, .2, 1.33), (-.34, .2, 1.33)][::-1], 'yaldiz')
def samdan(m): m.torna([(.24, 0), (.22, .05), (.07, .12), (.04, .3), (.07, .55), (.035, .8), (.035, 1.3), (.13, 1.42), (.13, 1.46)], 12, 'yaldiz', ust=True); m.torna([(.05, 1.46), (.045, 1.95)], 10, 'mum', ust=True)
B9 = (60000, 30000, 20000); K1, T1 = _kubbe(8.8); K2, T2 = _kubbe(14.9)
L = [('yan', yan), ('yan-nef-d', yannef_d), ('yan-nef-b', yannef_b), ('timpan', timpan), ('pandantif', pandantif), ('kubbe-537', K1), ('tepe-537', T1), ('kubbe-562', K2), ('tepe-562', T2), ('yarim', yarim), ('eksedra', eksedra), ('bema', bema), ('apsis-hac', apsis_hac), ('apsis-meryem', apsis_meryem), ('bati', bati), ('doseme', doseme), ('bant', bant),
     ('ambon', ambon), ('solea', solea), ('templon', templon), ('sunak', sunak), ('synthronon', synthronon), ('polikandil', polikandil(41.)), ('polikandil-562', polikandil(46.)), ('polikandil-kisa', polikandil(2.6)), ('kursu', kursu), ('samdan', samdan)]
if __name__ == '__main__': uret(__file__, [dict(id=i, ad=f'Ayasofya içi, {i}', kur=b(k), butce=B9) for i, k in L])
