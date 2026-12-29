"""Gemilerin karadan yürütülmesi (22 Nisan 1453): yol boyu demir sepet meşale, omuz davulu, kös çifti, yağ kazanı, tuğ, çekme halatı kangalı, sancak direği.
Ön −Y (glTF +Z), ölçü metre. Ölçüler temsilîdir."""
from math import cos, sin, pi
from coklu import uret
MAT = {'agac': ('ahsap', dict(renk='#4A3A28')), 'demir': ('demir', {}), 'odun': ('ahsap', dict(renk='#2A1C14')), 'kor': ('ahsap', dict(renk='#7A2A0C')), 'kasnak': ('ahsap', dict(renk='#8A2A1E')), 'deri': ('stuko', dict(renk='#D8C6A0', leke=.12)), 'ip': ('ahsap', dict(renk='#B79C68')), 'bakir': ('demir', dict(renk='#8A5232')), 'yag': ('stuko', dict(renk='#CDBB8C', leke=.06)), 'kil': ('ahsap', dict(renk='#5A1A16')), 'yaldiz': ('yaldiz', {}), 'bez': ('stuko', dict(renk='#D9D1BC', leke=.08)), 'kece': ('stuko', dict(renk='#7E2620', leke=.05)), 'kece-ak': ('stuko', dict(renk='#CFC7B0', leke=.07)), 'sirma': ('stuko', dict(renk='#A9803A', leke=.1))}
def tas(m, a): return (12, 7, 5)[m.lod] if a else (8, 5, 4)[m.lod]
def mesale(m):                                    # 2,9 m direk, tepesinde çapraz demir sepet; alev (0, 0, 3.05)
    m.over = MAT; L = m.lod; m.boru([(0, 0, -.35), (.02, .01, 1.3), (0, 0, 2.62)], .045, 'agac', n=(6, 4, 3)[L])
    if L < 2:
        for k in range(3):
            with m.at(0, 0, 0, 120 * k + 20): m.boru([(.42, 0, -.1), (.03, 0, .95)], .028, 'agac', n=4)
        m.torna([(.052, 2.5), (.07, 2.52), (.07, 2.62), (.05, 2.64)], 8, 'demir')
    n = (8, 5, 0)[L]
    for k in range(n):
        with m.at(0, 0, 0, 360 * k / n): m.boru([(.05, 0, 2.6), (.13, 0, 2.7), (.19, 0, 2.86), (.21, 0, 3.02)], .009 if L == 0 else .012, 'demir', n=3)
    for z, r in ((2.74, .15), (2.88, .195), (3.0, .212)) if L == 0 else ((2.95, .2),): m.torna([(r, z - .012), (r + .012, z), (r, z + .012)], (12, 6, 5)[L], 'demir')
    if L < 2:
        for k in range(5):                         # yanan çıralar
            with m.at(0, 0, 0, 72 * k + 11): m.boru([(.12, .02, 2.68), (.02, 0, 3.0 + .05 * (k % 3))], .032, 'kor' if k % 2 else 'odun', n=4)
        m.torna([(.02, 2.66), (.13, 2.72), (.15, 2.82), (0, 2.92)], 7, 'kor')
    else: m.torna([(.05, 2.6), (.2, 2.86), (.2, 3.02), (0, 3.02)], 5, 'odun')
def davul(m):                                     # omuzdan asılı büyük davul: ekseni X, merkez (0, 0, 0)
    m.over = MAT; n = tas(m, 1) + 4; R, W = .29, .19
    def cem(r, x): return [(x, r * cos(2 * pi * i / n), r * sin(2 * pi * i / n)) for i in range(n)]
    H = [cem(R, -W), cem(R * 1.03, 0), cem(R, W)]
    for a, b in zip(H, H[1:]):
        for i in range(n): j = (i + 1) % n; m.poly([a[j], b[j], b[i], a[i]], 'kasnak')
    m.poly(H[-1], 'deri'); m.poly(H[0][::-1], 'deri')
    if m.lod < 2:
        for x in (-W, W):
            C = [cem(R + .014, x - .018), cem(R + .014, x + .018)]
            for i in range(n): j = (i + 1) % n; m.poly([C[0][j], C[1][j], C[1][i], C[0][i]], 'agac')
        k = n // 2
        for i in range(k):                         # kasnak ipleri zikzak
            a, b = 2 * pi * i / k, 2 * pi * (i + .5) / k; q = R * 1.05
            m.boru([(-W, q * cos(a), q * sin(a)), (W, q * cos(b), q * sin(b))], .007, 'ip', n=3); m.boru([(W, q * cos(b), q * sin(b)), (-W, q * cos(2 * pi * (i + 1) / k), q * sin(2 * pi * (i + 1) / k))], .007, 'ip', n=3)
def kos(m):                                       # yan yana iki bakır kös, tahta ayaklıkta
    m.over = MAT; n = (18, 10, 6)[m.lod]
    for x in (-.55, .55):
        with m.at(x, 0, 0): m.torna([(.12, .22), (.30, .32), (.43, .55), (.47, .86), (.485, .9)], n, 'bakir'); m.torna([(.49, .87), (.505, .89), (.49, .93)], n, 'demir'); m.torna([(.485, .92), (.2, .935), (0, .94)], n, 'deri')
    for y in (-.4, .4): m.box(-1.15, y - .05, .1, 1.15, y + .05, .22, 'agac', alt=True)
    for x in (-1.05, 0, 1.05):
        for y in (-.4, .4): m.box(x - .05, y - .05, 0, x + .05, y + .05, .36, 'agac', ust=True)
def kazan(m):                                     # yağ eriten kazan: üç taş üstünde, içinde donyağı
    m.over = MAT; n = (18, 10, 6)[m.lod]
    m.torna([(.05, .30), (.34, .36), (.50, .56), (.54, .84), (.60, .90)], n, 'bakir'); m.torna([(.57, .90), (.51, .86), (.49, .78)], n, 'bakir'); m.torna([(.50, .78), (0, .80)], n, 'yag')
    for k in range(3):
        with m.at(0, 0, 0, 120 * k): m.box(.30, -.13, -.05, .58, .13, .38, 'agac')
    if m.lod < 2:
        for q in (1, -1): m.boru([(q * .55, -.14, .86), (q * .70, -.10, .98), (q * .70, .10, .98), (q * .55, .14, .86)], .018, 'demir', n=4)
        m.boru([(.1, .05, .7), (.35, .3, 1.55)], .022, 'agac', n=4)
def tug(m):                                       # at kılı tuğ: kırmızı gönder, yaldız top, üç kat kıl
    m.over = MAT; L = m.lod; m.boru([(0, 0, -.3), (0, 0, 3.4)], .028, 'kil', n=(8, 5, 3)[L]); m.torna([(.03, 3.38), (.07, 3.44), (.085, 3.52), (.07, 3.60), (.02, 3.66), (0, 3.78)], (12, 7, 4)[L], 'yaldiz')
    import random; r = random.Random(3); n = (26, 12, 5)[L]
    for z in (3.36, 3.02):
        m.torna([(.035, z + .05), (.06, z + .02), (.05, z - .03)], (10, 6, 4)[L], 'yaldiz')
        for i in range(n):
            a = 2 * pi * i / n + r.uniform(-.1, .1); q = .10 + r.uniform(0, .05); b = r.uniform(.62, .85); c, s = cos(a), sin(a); m.boru([(.04 * c, .04 * s, z), (q * c, q * s, z - .12), (q * 1.05 * c, q * 1.05 * s, z - .45), (q * .8 * c, q * .8 * s, z - b)], .016 if L == 0 else .03, 'odun' if i % 3 else 'kil', n=3)
def sancak(m):                                    # 5 m sancak direği (bezi havada çizilir)
    m.over = MAT; m.boru([(0, 0, -.4), (0, 0, 5.0)], .032, 'agac', n=(6, 4, 3)[m.lod]); m.torna([(.03, 4.98), (.07, 5.05), (.05, 5.13), (0, 5.25)], (10, 6, 4)[m.lod], 'yaldiz')
def kangal(m):                                    # yerde kalın halat kangalı
    m.over = MAT; n = (26, 14, 8)[m.lod]
    if m.lod == 2: m.torna([(.56, 0), (.56, .2), (.4, .28), (.36, .2), (.36, 0)], 8, 'ip'); return
    for k, (R, z) in enumerate(((.52, .05), (.42, .05), (.50, .14), (.40, .14), (.46, .23))): m.boru([(R * cos(2 * pi * i / n), R * .92 * sin(2 * pi * i / n), z) for i in range(n + 1)], .05, 'ip', n=(5, 3, 3)[m.lod])
def irgat(m):                                     # ırgatın yerinde duran çerçevesi: iki taban kirişi, üst boyunduruk, dört kazık
    m.over = MAT
    for x in (-.7, .7): m.box(x - .12, -1.05, -.1, x + .12, 1.05, .22, 'agac', alt=True)
    for y in (-.45, .45): m.box(-.95, y - .1, .2, .95, y + .1, .36, 'agac', alt=True)
    if m.lod == 2: return
    for x in (-.7, .7):
        m.box(x - .1, -.1, .2, x + .1, .1, .84, 'agac')
        for q in (1, -1): m.boru([(x, q * .85, .2), (x, q * .1, .78)], .055, 'agac', n=4)
    for y in (-.36, .36): m.box(-.88, y - .06, .8, .88, y + .06, .94, 'agac', alt=True)
    for x in (1, -1):
        for y in (1, -1): m.boru([(x * 1.0, y * 1.2, -.3), (x * 1.12, y * 1.32, .6)], .07, 'agac', n=6)
def irgat_kol(m):                                 # dönen tambur ve altı kol
    m.over = MAT; L = m.lod; n = (12, 7, 4)[L]
    m.torna([(.26, .24), (.25, .40), (.25, .76), (.26, .95), (.33, 1.0), (.34, 1.30), (.28, 1.38), (0, 1.40)], n, 'agac')
    if L < 2:
        for i in range(4): z = .42 + .085 * i; m.torna([(.255, z), (.315, z + .043), (.255, z + .085)], n, 'ip')
        for z in (1.02, 1.24): m.torna([(.34, z), (.352, z), (.352, z + .05), (.34, z + .05)], n, 'demir')
    for k in range(6):
        with m.at(0, 0, 0, 60 * k + 12): m.boru([(.3, 0, 1.15), (2.85, 0, 1.12)], .05, 'agac', n=(6, 4, 3)[L])
def sarik(m):                                     # küçük sarık: külah üstüne sarılmış bez; başın tepesi (0, 0, 0)
    m.over = MAT; n = (16, 9, 6)[m.lod]; import random; r = random.Random(5)
    P = [(.098, -.105), (.128, -.095), (.140, -.070), (.126, -.052), (.146, -.040), (.150, -.012), (.130, .006), (.138, .018), (.128, .044), (.104, .056), (.075, .060)]
    H = [[(R * (1 + .035 * sin(3 * a + 9 * z) + .02 * r.uniform(-1, 1)) * cos(a), R * 1.08 * (1 + .03 * cos(2 * a + 20 * z)) * sin(a), z + .012 * sin(a * 2 + 1)) for a in [2 * pi * i / n for i in range(n)]] for R, z in (P if m.lod < 2 else P[1::4])]
    m.loft(H, 'bez'); m.torna([(.078, .045), (.072, .078), (.045, .102), (0, .11)], n, 'kece')
def bork(m):                                      # keçe börk: alında bant, tepeden enseye katlanır
    m.over = MAT; n = (14, 8, 6)[m.lod]
    Y = [(0, -.095, .112, .118, 0), (.0, .0, .116, .121, 0), (.012, .10, .108, .108, 12), (.045, .185, .100, .078, 38), (.105, .222, .096, .050, 88), (.160, .175, .094, .034, 150), (.178, .06, .090, .026, 176), (.182, -.06, .082, .020, 180), (.180, -.12, .055, .012, 180)]
    if m.lod == 2: Y = [Y[0], Y[2], Y[4], Y[8]]
    H = []
    for y, z, a, b, e in Y:
        e = e * pi / 180; H.append([(a * cos(2 * pi * i / n), y + b * sin(2 * pi * i / n) * cos(e), z - b * sin(2 * pi * i / n) * sin(e)) for i in range(n)])
    m.loft(H, 'kece-ak', ust=True)
g = {'genel': ((3.4, -4.6, 2.4), (0, 0, 1.5), 44)}; y = {'yakin': ((1.4, -1.9, 1.5), (0, 0, .4), 44)}
uret(__file__, [dict(id='mesale', ad='Yol boyu meşale, demir sepetli (1453)', kur=mesale, butce=(900, 220, 60), gorus=g), dict(id='davul', ad='Omuz davulu (1453)', kur=davul, butce=(700, 260, 80), gorus={'yakin': ((1, -1.1, .5), (0, 0, 0), 44)}), dict(id='kos', ad='Kös çifti (1453)', kur=kos, butce=(900, 400, 160), gorus=y), dict(id='kazan', ad='Yağ kazanı (1453)', kur=kazan, butce=(700, 300, 120), gorus=y), dict(id='irgat', ad='Irgat çerçevesi (1453)', kur=irgat, butce=(500, 300, 80), gorus=y), dict(id='irgat-kol', ad='Irgat kolları (1453)', kur=irgat_kol, butce=(500, 250, 80), gorus={'yakin': ((4, -5, 3), (0, 0, .8), 44)}), dict(id='sarik', ad='Sarık (1453)', kur=sarik, butce=(500, 250, 80), gorus={'yakin': ((.5, -.7, .25), (0, 0, 0), 30), 'arka': ((-.5, .7, .25), (0, 0, 0), 30)}), dict(id='bork', ad='Keçe börk (1453)', kur=bork, butce=(500, 250, 80), gorus={'yakin': ((.5, -.7, .25), (0, 0, .03), 34), 'arka': ((-.6, .7, .25), (0, 0, .03), 34)}), dict(id='tug', ad='Tuğ (1453)', kur=tug, butce=(1500, 500, 120), gorus={'genel': ((2, -3, 2.6), (0, 0, 2.6), 44)}), dict(id='sancak', ad='Sancak direği (1453)', kur=sancak, butce=(120, 60, 30), gorus=g), dict(id='kangal', ad='Halat kangalı (1453)', kur=kangal, butce=(1500, 500, 200), gorus=y)])
