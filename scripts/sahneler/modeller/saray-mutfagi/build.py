"""Topkapı Sarayı mutfakları (Matbah-ı Âmire), 1574 yangınından sonra Mimar Sinan'ın yenilediği hâl: önde kubbeli hazırlık gözleri, arkada baca külahlı ocak gözleri.
Dayanak: on birimlik düzen, her birimde önde tüteklikli hazırlık bölümü, arkasında ona açılan ocaklı pişirme gözü, iki sıra yirmi baca (F. Sedes 2025; Necipoğlu 1991). Üç birim kuruldu; ocak, tezgâh ve kapların dizilişi temsilîdir.
Eksen: X doğu, Y kuzey (ocak duvarı), kapı −Y.   ./model.sh saray-mutfagi [--hizli] [ad]"""
import math, random, sys
from math import cos, sin, pi, radians, hypot, sqrt, acos
from pathlib import Path
import numpy as np
from coklu import uret
from ist3d import dokular
from ist3d.model import Op
_s = (Path(__file__).resolve().parent.parent / 'kahvehane-1555/build.py').read_text(); KV = {'__file__': __file__, '__name__': 'kv'}; exec(compile(_s[:_s.index('\nuret(')], 'kahvehane-1555', 'exec'), KV)
gugum, ibrik, tepsi_ = (KV[k] for k in ('gugum', 'ibrik', 'tepsi_'))
P, t_, ZB = 7.4, 1.0, 3.2; A = (P - t_) / 2; TAU = 2 * pi; N = dokular.N; R_ = dokular.rgb; XB = (-P, 0, P); YO, YA = -P / 2, P / 2
def kurum(w=6.4, h=6.4, v=3):
    """Ocak arkası: aşağıda kara, yukarı doğru açılan is; altta sıva."""
    yy, xx = np.indices((N, N)); x, y = xx / N * w, yy / N * h; g = dokular.noise(81, 2.2, 2, 40); f = dokular.noise(82, 1.6, 8, 200); g = (g + np.roll(g, 40, 0) + np.roll(g, 80, 0) + np.roll(g, 120, 0) + np.roll(g, 160, 0)) / 5; q = np.clip(dokular.ss(y + g * .42 + .5 * np.cos(x / 2.05 * TAU / 1), 1.2, 6.4), 0, 1); a, b = R_('#33291F'), R_('#A89878'); c = a * (1 - q)[..., None] + b * q[..., None]; al = np.clip(dokular.ss(-(y + g * .12), -.95, -.6), 0, 1)[..., None]; c = c * (1 - al * .6) + R_('#6F6250') * al * .6
    return c * (1 + g * .05 + f * .05)[..., None], f * .0012
for ad, fn, t, r in (('sm-kurum', kurum, (6.4, 6.4), .95),): dokular.tanim(ad, fn, t, rough=r, v=3)
MLZ = {**KV['MLZ'], 'tas': ('kesme-tas-osmanli', dict(tas='#BFB397')), 'siva': ('stuko', dict(renk='#C2B391', leke=.08, px=1024)), 'kurum': ('sm-kurum', dict(px=1024)), 'tugla': ('tugla-osmanli', dict(tugla='#7E4634', harc='#8E7C66')), 'tugla-is': ('tugla-osmanli', dict(tugla='#4E3228', harc='#54483A')), 'doseme': ('kaldirim-iri', dict(tas='#A2977F', harc='#5E5442')), 'mermer': ('mermer-beyaz', dict(renk='#CFC8B8', px=1024)), 'cephe': ('almasik-osmanli', {}), 'kursun': ('kursun', {}), 'kapi': ('k-tabla', dict(renk='#5B3B26')), 'karanlik': ('karanlik', {}),
       'corba': ('stuko', dict(renk='#C79A4C', rough=.35, px=256)), 'pilav': ('stuko', dict(renk='#E6DDC0', leke=.08, px=256)), 'yahni': ('stuko', dict(renk='#7E3E1E', rough=.35, px=256)), 'odun': ('ahsap', dict(renk='#6E5238', px=512)), 'sogan': ('stuko', dict(renk='#B97B45', px=256)), 'et': ('stuko', dict(renk='#93423A', rough=.5, px=256)), 'ekmek': ('stuko', dict(renk='#C08A4A', leke=.16, px=256)), 'ot': ('bez', dict(renk='#5E7A3A', px=256)), 'havuc': ('stuko', dict(renk='#7C3A5C', px=256)), 'yufka': ('stuko', dict(renk='#EADFC4', px=256)), 'avlu': ('kaldirim', {}), 'kalayli': ('kv-kalay', dict(px=512))}
def bas(f):
    def g(m): m.over = MLZ; return f(m)
    return g
def ic_torna(m, prof, mat, n=40, vk=1.):
    n = m.seg(n); s = [0.]
    for p, q in zip(prof, prof[1:]): s.append(s[-1] + hypot(q[0] - p[0], q[1] - p[1]))
    P_ = lambda k, a: (prof[k][0] * cos(a), prof[k][0] * sin(a), prof[k][1]); U = max(r for r, _ in prof)
    for k in range(len(prof) - 1):
        for i in range(n): a, b = TAU * i / n, TAU * (i + 1) / n; m.poly([P_(k, b), P_(k, a), P_(k + 1, a), P_(k + 1, b)], mat, [(-b * U, s[k] * vk), (-a * U, s[k] * vk), (-a * U, s[k + 1] * vk), (-b * U, s[k + 1] * vk)])
def pandantif(m, mat):
    Rs = A * sqrt(2); nt, na = (7, 6) if m.lod == 0 else (4, 3)
    def Q(i, j): t = A * i / nt; r = sqrt(max(0, Rs * Rs - t * t)); f0 = acos(min(1, A / r)); f = f0 + (pi / 2 - 2 * f0) * j / na; return (r * cos(f), r * sin(f), ZB + t), (-r * f, t * 1.15)
    for k in range(4):
        with m.at(0, 0, 0, 90 * k):
            for i in range(nt):
                for j in range(na):
                    L = [Q(i, j + 1), Q(i, j), Q(i + 1, j), Q(i + 1, j + 1)]; L = [L[0], L[2], L[3]] if i == 0 else L; m.poly([p for p, _ in L], mat, [u for _, u in L])
def yuz(m, yon, ox, oy): x, y, r = {'N': (0, A, 0), 'E': (A, 0, -90), 'S': (0, -A, 180), 'W': (-A, 0, 90)}[yon]; return m.at(x + ox, y + oy, 0, r)
def goz(m, ox, oy, ops, baca):
    n = 18 if m.lod == 0 else 8; arc = [(A + A * cos(pi * i / n), ZB + A * sin(pi * i / n)) for i in range(1, n)]
    for yon, L in ops.items():
        with yuz(m, yon, ox, oy):
            m.duvar((-A, 0), (A, 0), 0, ZB, 'kurum' if baca and yon == 'N' else 'tas', L, tepe=arc)
            k = 22 if m.lod == 0 else 8; r1, r2 = A - .5, A - .02
            for i in range(k):                    # tuğla kemer kuşağı
                a, b = pi * i / k, pi * (i + 1) / k; T = lambda r, a, y: (r * cos(a), y, ZB + r * sin(a)); m.poly([T(r2, a, -.10), T(r2, b, -.10), T(r1, b, -.10), T(r1, a, -.10)], 'tugla', [(.5, a * A), (.5, b * A), (0, b * A), (0, a * A)]); m.poly([T(r1, a, -.10), T(r1, b, -.10), T(r1, b, 0), T(r1, a, 0)], 'tugla', [(0, a * A), (0, b * A), (.1, b * A), (.1, a * A)])
            for s in (-1, 1): m.box(min(s * A, s * (A - .52)), -.12, 0, max(s * A, s * (A - .52)), 0, ZB - .14, 'tas', ust=False); m.box(min(s * A, s * (A - .56)), -.16, ZB - .14, max(s * A, s * (A - .56)), 0, ZB, 'mermer', alt=True)
    with m.at(ox, oy):
        m.poly([(-A, -A, 0), (A, -A, 0), (A, A, 0), (-A, A, 0)], 'doseme', [(ox - A, oy - A), (ox + A, oy - A), (ox + A, oy + A), (ox - A, oy + A)]); pandantif(m, 'tugla-is' if baca else 'siva'); z = ZB + A
        ic_torna(m, [(A, z), (A - .12, z + .03), (A - .12, z + .16), (A, z + .2)], 'mermer')
        if baca: ic_torna(m, [(A, z + .2), (A * .93, z + 1.0), (A * .72, z + 2.4), (A * .5, z + 3.8), (1.12, z + 5.0), (1.0, z + 5.6)], 'tugla-is')
        else:
            tm = acos(.8 / A); kk = 7 if m.lod == 0 else 4; pr = [(A * cos(tm * i / kk), z + .2 + 2.3 * sin(tm * i / kk)) for i in range(kk + 1)]; ic_torna(m, pr, 'siva'); r, zt = pr[-1]; ic_torna(m, [(r, zt), (r - .06, zt + .02), (r - .06, zt + .6)], 'mermer', 24)
SOV = ('mermer', .17, .05)
def penc(x): return Op(A + x, 1.15, 1.3, 1.75, 'basik', .9, None, cerceve=SOV, basik=.14, denizlik=('mermer', .05, .06), ic='mermer')
def kabuk(m):
    for i, ox in enumerate(XB):
        kem = lambda w, h, d, x=0.: Op(A + x, 0, w, h, 'sivri', d, None, kemer=('tugla', .34, .04), ic='tas')
        yan = lambda son, d: [kem(4.4, 4.35, d)] if not son else []
        G = [Op(A, 0, 2.0, 3.0, 'basik', .9, None, cerceve=('mermer', .24, .07), basik=.16, ic='mermer')] if i == 1 else [penc(-1.55), penc(1.55)]
        goz(m, ox, YO, {'N': [kem(5.0, 4.9, t_)], 'S': G, 'E': yan(i == 2, t_) or [Op(A - .4, 0, 1.4, 2.4, 'basik', .15, 'kapi', cerceve=SOV)], 'W': yan(i == 0, .02) or [Op(A + .4, 0, 1.4, 2.4, 'basik', .15, 'kapi', cerceve=SOV)]}, False)
        ya = lambda son, d, s: [Op(A + s * .75, 0, 3.6, 4.0, 'sivri', d, None, kemer=('tugla', .34, .04), ic='tas')] if not son else []
        goz(m, ox, YA, {'N': [Op(A + x, 3.75, .8, 1.2, 'basik', .5, None, cerceve=SOV, basik=.2, ic='mermer') for x in (-1.45, 1.45)], 'S': [kem(5.0, 4.9, .02)], 'E': ya(i == 2, t_, 1), 'W': ya(i == 0, .02, -1)}, True)
        for x in (-1.55, 1.55) if i != 1 else ():
            with yuz(m, 'S', ox, YO):
                for k in range(1, 8): m.box(x - .65 + 1.3 * k / 8 - .012, .45, 1.15, x - .65 + 1.3 * k / 8 + .012, .474, 2.9, 'demir')
                for k in range(1, 7): m.box(x - .65, .447, 1.15 + 1.75 * k / 7 - .012, x + .65, .477, 1.15 + 1.75 * k / 7 + .012, 'demir', alt=True)
        for x in (-1.45, 1.45):
            with yuz(m, 'N', ox, YA): [m.box(x - .012 + q, .25, 3.75, x + .012 + q, .274, 4.95, 'demir') for q in (-.2, 0, .2)]
    for x in XB:                                  # birim sınırlarında kemer altı döşemesi
        m.poly([(x - 2.5, -.5, 0), (x + 2.5, -.5, 0), (x + 2.5, .5, 0), (x - 2.5, .5, 0)], 'doseme')
    for x in (-P / 2, P / 2): m.poly([(x - .5, YO - 2.2, 0), (x + .5, YO - 2.2, 0), (x + .5, YO + 2.2, 0), (x - .5, YO + 2.2, 0)], 'doseme'); m.poly([(x - .5, YA - 2.55, 0), (x + .5, YA - 2.55, 0), (x + .5, YA + 1.05, 0), (x - .5, YA + 1.05, 0)], 'doseme')
    m.poly([(-1.0, -7.8, 0), (1.0, -7.8, 0), (1.0, -6.9, 0), (-1.0, -6.9, 0)], 'doseme')
    for s in (-1, 1): m.box(min(s * .96, s * 1.0) - (.03 if s < 0 else 0), -7.72, 0, max(s * .96, s * 1.0) + (.0 if s < 0 else .03), -6.92, 2.7, 'kapi')
def kor_(m, x0, x1, y0, y1, z, n, R):
    for _ in range(n): a = R.random(); m.kutu(R.uniform(x0, x1), R.uniform(y0, y1), z, R.uniform(.04, .10), R.uniform(.04, .09), R.uniform(.03, .07), 'kor' if a < .72 else 'siyah')
def kazan_(m, r, h, z0, ic, kes=False, kulp=4):
    p = [(.05, z0), (r * .55, z0 + .015), (r * .88, z0 + h * .18), (r, z0 + h * .45), (r * .97, z0 + h * .82), (r * .985, z0 + h * .94), (r * 1.06, z0 + h), (r * 1.06, z0 + h + .03), (r * .965, z0 + h + .03), (r * .93, z0 + h * .88), (r * .93, z0 + h * .74)]
    m.torna(p[3:] if kes else p, 26 if r > .5 else 18, 'bakir', sade=.02); n = m.seg(22); m.poly([(r * .935 * cos(TAU * i / n), r * .935 * sin(TAU * i / n), z0 + h * .77) for i in range(n)], ic)
    if m.lod: return
    m.torna([(r * 1.0, z0 + h * .62), (r * 1.015, z0 + h * .63), (r * 1.015, z0 + h * .67), (r * .99, z0 + h * .68)], 26, 'bakir', sade=.002)
    for k in range(kulp):                         # halka kulplar
        a = TAU * k / kulp + .5
        with m.at(r * 1.0 * cos(a), r * 1.0 * sin(a), z0 + h * .76, math.degrees(a)): m.kutu(.01, 0, -.03, .04, .10, .07, 'demir'); m.boru([(.03 + .02 * sin(TAU * q / 10), .085 * cos(TAU * q / 10), -.05 + .075 * sin(TAU * q / 10 - .0)) for q in range(11)], .011, 'demir', 5)
def ocak(m):
    """Bir birimin ocak sekisi: arka duvar +Y'de (y = 0), x: ±3,15. Üç ateş ağzı, üç gömme kazan."""
    D, H = 1.5, .82; ops = [Op(3.15 + x, .10, .74, .52, 'basik', .95, 'karanlik', basik=.28, kemer=('tugla', .16, .02), ic='tugla-is') for x in (-2.05, 0, 2.05)]
    m.duvar((-3.15, -D), (3.15, -D), 0, H, 'tas', ops); m.box(-3.17, -D - .05, H, 3.17, 0, H + .07, 'mermer', alt=True); R = random.Random(5)
    for i, x in enumerate((-2.05, 0, 2.05)):
        if m.lod < 2:
            kor_(m, x - .28, x + .28, -D + .05, -D + .55, .12, 16, R); [m.boru([(x + a, -D - R.uniform(.15, .35), .14), (x + a * .3, -D + .45, .19)], .035, 'odun', 6, uc=True) for a in (-.17, .02, .2)]
        with m.at(x, -.74): kazan_(m, .54, .62, .56, ('corba', 'pilav', 'yahni')[i], True, 2)
    for x in (-1.02, 1.02): m.torna([(0, 0)], 3, 'tas') if 0 else None
    if m.lod == 0:
        gugum(m, -1.02, -.55, H + .07, 40, .72); tepsi_(m, 1.03, -.9, H + .07, .2, 'kalayli')
        with m.at(1.0, -.35, H + .07): m.torna([(.13, 0), (.17, .05), (.18, .13), (.17, .13), (.12, .03), (0, .03)], 14, 'bakir', sade=.01)
def dev(m, ic='pilav'):
    """İnsan boyuna varan serbest kazan: demir sacayak, altında odun ateşi, yanında taş basamak (−X)."""
    r = .80; m.torna([(.60, .40), (.66, .40), (.66, .46), (.60, .46)], 20, 'demir', sade=.01)
    for k in range(4): a = TAU * k / 4 + .78; m.boru([(.63 * cos(a), .63 * sin(a), .42), (.74 * cos(a), .74 * sin(a), 0)], .032, 'demir', 6)
    kazan_(m, r, 1.12, .45, ic); R = random.Random(8); kor_(m, -.42, .42, -.42, .42, .02, 34 if m.lod == 0 else 10, R)
    for k in range(7): a = TAU * k / 7 + .2; m.boru([(.95 * cos(a), .95 * sin(a), .05), (.18 * cos(a + .2), .18 * sin(a + .2), .15)], .045, 'odun', 6, uc=True)
    m.box(-1.75, -.42, 0, -.95, .42, .30, 'tas'); m.box(-2.15, -.36, 0, -1.75, .36, .15, 'tas')
def raf(m):
    """Duvarda bakır rafı: iki kat, altında çengellerde tava ve kepçe. Duvar +Y'de (y = 0), x: ±1,3."""
    R = random.Random(3)
    for z in (1.95, 2.42): m.box(-1.3, -.34, z, 1.3, 0, z + .04, 'direk', alt=True); [m.fill([(x, 0, z), (x, 0, z - .22), (x, -.28, z)][::s], 'direk') for x in (-1.05, 1.05) for s in (1, -1)]
    if m.lod == 2: return
    for z, tur in ((1.99, 0), (2.46, 1)):
        x = -1.15
        while x < 1.1:
            q = R.random()
            if tur == 0 and q < .5:               # iç içe sahanlar
                with m.at(x + .13, -.17, z): [m.torna([(.08, .035 * k), (.145, .035 * k + .045), (.150, .035 * k + .05), (.07, .035 * k + .03)], 12, ('bakir', 'kalayli')[k % 2], sade=.01) for k in range(R.randint(2, 5))]
                x += .33
            elif q < .72: gugum(m, x + .13, -.17, z, R.uniform(0, 360), R.uniform(.58, .74)); x += .33
            else:                                 # kapaklı tencere
                with m.at(x + .15, -.17, z): m.torna([(.13, 0), (.15, .02), (.15, .17), (.16, .175), (.12, .22), (.03, .25), (.02, .27), (.03, .285), (0, .29)], 14, 'bakir', sade=.01)
                x += .36
    for i, x in enumerate((-.95, -.55, -.15, .25, .62, .98)):
        z = 1.66
        if i % 3 != 2:                            # asılı tava
            n = 14; r = .15; m.boru([(x, -.05, 1.94), (x, -.05, z)], .008, 'demir', 4); m.fill([(x + r * cos(TAU * k / n), -.07, z - r + r * sin(TAU * k / n)) for k in range(n)], 'bakir'); m.fill([(x + r * cos(TAU * k / n), -.03, z - r + r * sin(TAU * k / n)) for k in range(n)][::-1], 'bakir')
            for k in range(n): a, b = TAU * k / n, TAU * (k + 1) / n; m.poly([(x + r * cos(a), -.03, z - r + r * sin(a)), (x + r * cos(b), -.03, z - r + r * sin(b)), (x + r * cos(b), -.07, z - r + r * sin(b)), (x + r * cos(a), -.07, z - r + r * sin(a))], 'bakir')
        else:
            m.boru([(x, -.05, 1.94), (x, -.05, 1.48)], .008, 'demir', 4)
            with m.at(x, -.07, 1.40): m.torna([(.01, 0), (.05, .02), (.065, .06), (.05, .06), (.0, .02)], 10, 'kalayli', sade=.01)
def masa_(m, L, W, h):
    for x0, x1 in ((-L / 2, L / 2),):
        n = 4 if m.lod == 0 else 1
        for i in range(n): m.box(x0, -W / 2 + W * i / n + .004, h - .07, x1, -W / 2 + W * (i + 1) / n - .004, h, 'tahta', alt=True)
    for x in (-L / 2 + .18, L / 2 - .18):
        for y in (-W / 2 + .12, W / 2 - .12): m.box(x - .05, y - .05, 0, x + .05, y + .05, h - .07, 'direk')
        m.box(x - .035, -W / 2 + .12, .22, x + .035, W / 2 - .12, .30, 'direk', alt=True)
    m.box(-L / 2 + .18, -.03, .22, L / 2 - .18, .03, .30, 'direk', alt=True)
def top_(m, x, y, z, r, mt, k=.85, n=7):
    with m.at(x, y, z): m.torna([(r * .3, 0), (r * .92, r * .4 * k), (r, r * .9 * k), (r * .7, r * 1.55 * k), (0, r * 1.95 * k)], n, mt, sade=.001 if m.lod == 0 else .05)
def tahta_(m, x, y, z, w, d, r=0):
    with m.at(x, y, z, r): m.box(-w / 2, -d / 2, 0, w / 2, d / 2, .035, 'direk')
def bicak(m, x, y, z, r):
    with m.at(x, y, z, r): m.box(0, -.02, .0, .24, .02, .006, 'kalayli'); m.box(-.12, -.014, -.002, 0, .014, .018, 'siyah')
def tezgah(m):
    """Doğrama tezgâhı: soğan, et, havuç, yeşillik; bakır leğenler."""
    L, W, h = 3.6, 1.1, .84; masa_(m, L, W, h); R = random.Random(12)
    tahta_(m, -1.1, -.18, h, .5, .34, 6); tahta_(m, .25, .20, h, .56, .36, -8); tahta_(m, 1.25, -.2, h, .5, .34, 12)
    if m.lod == 2: return
    for i in range(9 if m.lod == 0 else 4): a, q = R.uniform(0, TAU), R.uniform(0, .13); m.kutu(-1.1 + q * cos(a), -.18 + q * sin(a) * .7, h + .035 + (.05 if i > 6 else 0), R.uniform(.05, .10), R.uniform(.05, .08), R.uniform(.04, .06), 'et')
    for i in range(26 if m.lod == 0 else 8): a, q = R.uniform(0, TAU), .30 * sqrt(R.random()); top_(m, -.42 + q * cos(a), .24 + q * sin(a) * .6, h + max(0, .10 - q * .35) * (i % 3) * .5, R.uniform(.035, .048), 'sogan')
    for i in range(15 if m.lod == 0 else 5): x, y = R.uniform(.82, 1.25), R.uniform(.12, .42); m.boru([(x, y, h + .02 + .02 * (i % 3)), (x + .19, y + R.uniform(-.05, .05), h + .015 + .02 * (i % 3))], .017, 'havuc', 5, uc=True)
    for i in range(14 if m.lod == 0 else 5): x, y = R.uniform(1.38, 1.7), R.uniform(-.1, .4); m.boru([(x, y, h + .02), (x + .05, y + .07, h + .09), (x + .02, y + .19, h + .06)], .022, 'ot', 4, uc=True)
    for i in range(14 if m.lod == 0 else 4): m.kutu(.25 + R.uniform(-.17, .17), .2 + R.uniform(-.1, .1), h + .035, .035, .03, .018, 'yufka')
    for x, y, r, ic in ((-1.52, .22, .21, 'et'), (.72, -.24, .19, 'yufka'), (-.35, -.30, .16, 'ot')):
        with m.at(x, y, h): m.torna([(r * .7, 0), (r * .95, .06), (r * 1.06, .13), (r * .98, .13), (r * .8, .06)], 16, 'bakir', sade=.01); n = 12; m.poly([(r * .9 * cos(TAU * i / n), r * .9 * sin(TAU * i / n), .10) for i in range(n)], ic)
    bicak(m, -.78, -.30, h + .004, 20); bicak(m, .55, .05, h + .004, 150); bicak(m, 1.0, -.38, h + .004, 10)
def sahan(m, x, y, z, r=.13, kapak=True):
    with m.at(x, y, z):
        m.torna([(r * .7, 0), (r, .035), (r * 1.1, .042), (r * .9, .042), (r * .6, .02), (0, .02)] if not kapak else [(r * .7, 0), (r, .035), (r * 1.1, .042), (r * 1.0, .055), (r * .85, .11), (r * .4, .15), (r * .12, .16), (r * .14, .185), (0, .195)], 14, 'kalayli', sade=.008)
def servis(m):
    """Dağıtım tezgâhı: kapaklı sahanlar, pide yığınları, boş siniler."""
    L, W, h = 3.2, 1.0, .84; masa_(m, L, W, h); R = random.Random(2)
    if m.lod == 2: return
    for i in range(5): [sahan(m, -1.38 + .33 * i, -.30 + .30 * j, h) for j in range(3) if (i, j) != (3, 1)]
    for x, y, k in ((.55, -.22, 7), (.55, .16, 5), (.95, -.06, 9)):
        for j in range(k):
            with m.at(x + R.uniform(-.015, .015), y + R.uniform(-.015, .015), h + .03 * j): m.torna([(.13, 0), (.165, .012), (.15, .03), (0, .032)], 12, 'ekmek', sade=.002)
    for j in range(4): tepsi_(m, 1.36, .02, h + .022 * j, .22, 'kalayli')
def tepsi_el(m):
    """İki elle taşınan büyük sini: kapaklı sahanlar ve pide. Ortası (0, 0)."""
    tepsi_(m, 0, 0, 0, .33, 'kalayli'); [sahan(m, .17 * cos(a), .17 * sin(a), .006, .098) for a in (.4, 2.0, 3.6)]
    for j in range(3):
        with m.at(.12 * cos(5.2), .16 * sin(5.2), .006 + .026 * j): m.torna([(.08, 0), (.105, .010), (.095, .026), (0, .028)], 10, 'ekmek', sade=.002)
def kepce(m):                                     # kazan karıştırılan uzun kürek; tutulan yer (0, 0, 0), kazan −Y'de
    m.boru([(0, .20, .30), (0, -.46, -.62)], .017, 'tahta', 6, uc=True); a = m.at(0, -.52, -.70); 
    with a: m.box(-.075, -.03, -.16, .075, .03, .10, 'tahta', alt=True)
def bicak_el(m): m.box(-.011, -.02, -.012, .011, .11, .012, 'siyah', alt=True); m.box(-.003, -.26, -.035, .003, -.02, .012, 'kalayli', alt=True)
def odun(m):
    R = random.Random(6)
    if m.lod == 2: return m.box(-.68, -.42, 0, .68, .42, .5, 'odun')
    for j in range(5):
        for i in range(8 - j): x = -.62 + .165 * (i + j * .5) + R.uniform(-.01, .01); m.boru([(x, -.42 + R.uniform(-.05, .05), .07 + .135 * j), (x + R.uniform(-.02, .02), .42 + R.uniform(-.05, .05), .07 + .135 * j)], R.uniform(.062, .078), 'odun', 7, uc=True)
def tekne(m):
    """Mermer su teknesi, tunç musluklar. Duvar +Y'de."""
    m.box(-1.0, -.62, 0, 1.0, 0, .16, 'mermer'); W = 1.0
    for a, b, c, d in ((-W, -.62, W, -.52), (-W, -.10, W, 0), (-W, -.52, -W + .10, -.10), (W - .10, -.52, W, -.10)): m.box(a, b, .16, c, d, .72, 'mermer')
    m.poly([(-W + .1, -.52, .58), (W - .1, -.52, .58), (W - .1, -.1, .58), (-W + .1, -.1, .58)], 'su'); m.box(-W, -.04, .72, W, 0, 1.55, 'mermer')
    for x in (-.5, .5): m.boru([(x, -.04, 1.12), (x, -.19, 1.12), (x, -.22, 1.05)], .022, 'bakir', 7, uc=True); m.boru([(x - .05, -.12, 1.17), (x + .05, -.12, 1.17)], .010, 'bakir', 5, uc=True)
def _dis(m):
    """Mutfak avlusu: cephe, bacalar, karşıda kiler binası."""
    y0 = -7.8; op = [Op(11.6 + P * s + x, 1.15, 1.3, 1.75, 'basik', .02, None, cerceve=SOV, basik=.14) for s in (-1, 1) for x in (-1.55, 1.55)] + [Op(11.6, 0, 2.0, 3.0, 'basik', .02, None, cerceve=('mermer', .3, .08), basik=.16)]
    m.duvar((-11.6, y0), (11.6, y0), 0, 7.4, 'cephe', op); m.silme([(-11.6, y0), (11.6, y0)], 7.1, [(.0, 0), (.12, .1), (.2, .3)], 'mermer', kapali=False); m.duvar((-40, y0), (-11.6, y0), 0, 7.4, 'cephe', [Op(4 + 5 * i, 1.2, 1.3, 1.8, 'basik', .2, 'karanlik', cerceve=SOV) for i in range(5)]); m.duvar((11.6, y0), (40, y0), 0, 7.4, 'cephe', [Op(4 + 5 * i, 1.2, 1.3, 1.8, 'basik', .2, 'karanlik', cerceve=SOV) for i in range(5)])
    if m.lod < 2:
        for i in range(-5, 6):                    # bacalar: arkada külahlı sıra
            with m.at(i * P, YA): m.loft([[(r * cos(TAU * (k + .5) / 8), r * sin(TAU * (k + .5) / 8), z) for k in range(8)] for r, z in ((3.7, 7.2), (3.3, 8.2), (1.45, 12.0), (1.45, 12.6), (1.62, 12.7), (1.62, 12.95))], 'cephe'); m.loft([[(r * cos(TAU * (k + .5) / 8), r * sin(TAU * (k + .5) / 8), z) for k in range(8)] for r, z in ((1.75, 12.95), (.95, 14.1))], 'kursun') if abs(i) > 1 else None
            with m.at(i * P, YO): m.torna([(3.6, 7.3), (3.35, 8.1), (2.7, 9.0), (1.7, 9.55), (.98, 9.75), (.98, 10.4)], 20, 'kursun')
    m.poly([(-40, -21, -.02), (40, -21, -.02), (40, y0, -.02), (-40, y0, -.02)], 'avlu')
    m.duvar((40, -20.5), (-40, -20.5), 0, 5.2, 'cephe', [Op(5 + 6.4 * i, .0 if i % 3 == 1 else 1.3, 1.6 if i % 3 == 1 else 1.1, 2.7 if i % 3 == 1 else 1.6, 'basik', .25, 'kapi' if i % 3 == 1 else 'karanlik', cerceve=SOV) for i in range(12)]); m.box(-40, -21.2, 5.2, 40, -19.6, 5.32, 'direk', alt=True); m.poly([(40, -19.6, 5.32), (-40, -19.6, 5.32), (-40, -26, 8.2), (40, -26, 8.2)], 'kiremit')
    for s in (-1, 1): m.duvar(*(((-40, -21), (-40, y0)) if s < 0 else ((40, y0), (40, -21))), 0, 5.2, 'cephe')
def dis(m):
    with m.at(0, 60): _dis(m)                    # başlangıç 60 m güneyde: ışık haritasında içeriden yer çalmasın
MLZ['kiremit'] = ('kiremit-alaturka', {})
G = lambda p, h, a=60: {'ic': (p, h, a)}; B = (40000, 20000, 12000); K = (9000, 5000, 3000)
uret(__file__, [dict(id=i, ad=f'Saray mutfağı, {a}', kur=bas(f), butce=b, gorus=g) for i, a, f, b, g in (
    ('kabuk', 'üç birim', kabuk, B, G((-2.7, -5.9, 1.75), (.9, 2.5, 3.0), 75)), ('dis', 'mutfak avlusu', dis, B, G((6, -17, 1.7), (-3, -7, 5), 70)), ('ocak', 'ocak sekisi', ocak, K, G((1.8, -4.2, 1.7), (0, 0, .7), 60)), ('dev', 'serbest kazan', dev, K, G((-1.4, -3.4, 1.8), (0, 0, .8), 55)), ('dev-2', 'serbest kazan, çorba', lambda m: dev(m, 'corba'), K, None),
    ('raf', 'bakır rafı', raf, K, G((.8, -2.8, 1.7), (0, 0, 1.9), 55)), ('tezgah', 'doğrama tezgâhı', tezgah, K, G((.8, -2.6, 1.8), (0, 0, .8), 60)), ('servis', 'dağıtım tezgâhı', servis, K, G((.8, -2.4, 1.8), (0, 0, .8), 60)), ('tepsi-el', 'taşınan sini', tepsi_el, K, G((.3, -.8, .6), (0, 0, .05), 50)), ('kepce', 'uzun kürek', kepce, K, None), ('bicak-el', 'bıçak', bicak_el, K, None), ('odun', 'odun istifi', odun, K, None), ('tekne', 'su teknesi', tekne, K, G((.8, -2.4, 1.5), (0, 0, .6), 55)))])
