"""Yerebatan Sarnıcı, ~541. Göz modülü: 4,9 m aralıklı mermer sütun ve üstündeki tuğla çapraz tonozun dört çeyreği; duvar ve köşe modülleri.
Ölçü: sütun ~9 m, 12 × 28 sıra, iç ölçü ~138 × 65 m, 4 m kalın tuğla duvar (thebyzantinelegacy.com/basilica-cistern)."""
from math import sqrt
from coklu import uret
A = 4.9; R = A / 2; SY = 8.3                      # aralık, tonoz yarıçapı, üzengi kotu
MAT = {'sutun': ('mermer', dict(renk='#CFC8B8')), 'sutun-koyu': ('mermer', dict(renk='#B7AE9E')), 'baslik': ('mermer', dict(renk='#D8D0BE')), 'tonoz': ('tugla-bizans', dict(tugla='#9C5A42')), 'horasan': ('stuko', dict(renk='#A98672', leke=.1)), 'tugla-duvar': ('tugla-bizans', {}), 'blok': ('mermer-beyaz', dict(renk='#BDB5A5'))}

def yuk(x, y, ark=.42, dus=.16):                  # göz merkezine göre çapraz tonoz yüksekliği; sütunlar arası kemer kuşağı biraz sarkar
    u, v = R - abs(x), R - abs(y); a, b = sqrt(max(0, R * R - u * u)), sqrt(max(0, R * R - v * v)); return max(a, b)
def tonoz(m, yan=((-1, 1), (-1, 1)), kuyu=False):
    n = {0: 9, 1: 5, 2: 3}[m.lod]; T = [R * (1 - (1 - i / n) ** 1.6) for i in range(n + 1)]     # kenarda (üzengide) sık
    T = [R * (i / n) ** 1.35 for i in range(n + 1)]
    for sx in range(yan[0][0], yan[0][1] + 1, 2):
        for sy in range(yan[1][0], yan[1][1] + 1, 2):
            for i in range(n):
                for j in range(n):
                    if kuyu and sx > 0 and sy > 0 and T[i] > R - .75 and T[j] > R - .75: continue       # kuyu ağzı: göz tepesinde kare boşluk
                    P = [(sx * T[a], sy * T[b], SY + yuk(T[a], T[b])) for a, b in ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))]
                    kos = i == j; barX = i > j       # hangi beşiğin yüzü
                    def uv(p):
                        q = R - (abs(p[1]) if abs(p[1]) < abs(p[0]) else abs(p[0])); from math import asin; s = R * asin(min(1, (R - q) / R)); return (p[0] if abs(p[1]) < abs(p[0]) else p[1], s)
                    ucg = ([P[0], P[1], P[2]], [P[0], P[2], P[3]]) if kos else (P,)
                    for t in ucg:
                        cx, cy = sum(abs(p[0]) for p in t) / len(t), sum(abs(p[1]) for p in t) / len(t); e = cy < cx
                        from math import asin
                        q = [((p[0], R * asin(min(1, max(0, 1 - (R - abs(p[1])) / R)))) if not e else (p[1], R * asin(min(1, max(0, 1 - (R - abs(p[0])) / R))))) for p in t]
                        if sx * sy < 0: t, q = t[::-1], q[::-1]
                        m.poly(t, 'tonoz', q)
def kemer(m):                                     # sütundan sütuna tuğla kemer kuşağı (tonozdan 14 cm sarkar)
    if m.lod: return
    n, w, d = 7, .34, .14
    from math import cos, sin, pi
    for k in range(4):
        with m.at(0, 0, 0, 90 * k):
            pts = [((R - R * cos(a) ), SY + R * sin(a) - d) for a in [pi / 2 * i / n for i in range(n + 1)]]
            pts = [(x, z) for x, z in pts]
            for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
                s0, s1 = x0 * 1.3, x1 * 1.3 + .4
                m.poly([(x0, w, z0), (x1, w, z1), (x1, -w, z1), (x0, -w, z0)], 'tonoz', [(w, s0), (w, s1), (-w, s1), (-w, s0)])
                m.poly([(x0, -w, z0), (x1, -w, z1), (x1, -w, z1 + d + .06), (x0, -w, z0 + d + .06)], 'tonoz')
                m.poly([(x0, w, z0 + d + .06), (x1, w, z1 + d + .06), (x1, w, z1), (x0, w, z0)], 'tonoz')
def sutun(m, tip):
    m.box(-.62, -.62, SY - .42, .62, .62, SY + .3, 'blok', alt=True, ust=False)                # tonoz altı mermer blok
    if tip == 'medusa': h0 = 1.25
    else: h0 = 0
    if m.lod == 0:
        m.korint_hafif = True
    m.sutun(0, 0, h0, SY - .42 - h0, .72, {'a': 'korint', 'b': 'duz', 'c': 'bizans', 'medusa': 'duz', 'kuyu': 'korint'}[tip], 'sutun' if tip != 'c' else 'sutun-koyu', yiv=0, mat_baslik='baslik', kaide=tip != 'medusa', n=24 if m.lod == 0 else None)
def goz(tip):
    def kur(m): m.over = MAT; tonoz(m, kuyu=tip == 'kuyu'); kemer(m); sutun(m, tip)
    return kur
def duvar(m):                                     # bir göz boyu duvar: altı horasan sıvalı, üstü tuğla; tonozun tepe kotuna çıkar
    m.over = MAT; n = 8 if m.lod == 0 else 4; W = SY - 1.0
    m.poly([(-R, 0, -.4), (R, 0, -.4), (R, 0, W), (-R, 0, W)], 'horasan')
    m.poly([(-R, 0, W), (R, 0, W), (R, 0, SY + R + .02), (-R, 0, SY + R + .02)], 'tugla-duvar')
def merdiven(m):                                  # güneybatı köşesinden inen taş merdiven (basamak sayısı kaynakta 52; burada eğim için 46)
    m.over = MAT; k = 46 if m.lod == 0 else 12; H, G = 9.0, .30
    for i in range(k):
        z = H * (1 - (i + 1) / k); m.box(-1.3, i * G * 46 / k, -.4, 1.3, (i + 1) * G * 46 / k, z, 'blok', mat_ust='baslik')
def kuyu_agzi(m):                                 # tonozdan yüzeye çıkan kısa baca (iç yüzleri görünür)
    m.over = MAT; a = .98; b = SY + 1.9; t = SY + R + 1.4
    for k in range(4):
        with m.at(0, 0, 0, 90 * k): m.poly([(a, -a, b), (-a, -a, b), (-a, -a, t), (a, -a, t)][::-1], 'tugla-duvar')
def iskele(m):                                    # çalışma iskelesi: 4,9 m boy, 1,7 m en, üst kotu 0
    m.over = MAT; import random; r = random.Random(4)
    if m.lod: m.box(-R, -.85, -.12, R, .85, 0, 'tahta', alt=True)
    else:
        n = 7; w = 1.7 / n
        for i in range(n): d = r.uniform(-.012, .012); m.box(-R + r.uniform(0, .05), -.85 + i * w + .01, -.05 + d, R - r.uniform(0, .05), -.85 + (i + 1) * w - .01, d, 'tahta', alt=True)
        m.box(-R, -.83, -.1, R, .83, -.055, 'tahta', alt=True)   # ek yerleri boş kalmasın
        for x in (-1.9, 0, 1.9): m.box(x - .07, -.9, -.19, x + .07, .9, -.05, 'kiris', alt=True)
    for x in (-1.9, 1.9):
        for y in (-.72, .72): m.box(x - .07, y - .07, -2.0, x + .07, y + .07, -.19, 'kiris', ust=False)
def kandil(m):                                    # sütuna bağlı demir kol ve cam kandil; alev (0, 0, 0)'da, sütun -Y yönünde .9 m
    m.over = MAT; m.boru([(0, .92, .32), (0, .1, .42), (0, 0, .38)], .014, 'demir', n=5)
    for k in range(3):
        with m.at(0, 0, 0, 120 * k): m.boru([(.075, 0, -.02), (0, 0, .38)], .004, 'demir', n=3)
    m.torna([(.012, -.17), (.05, -.13), (.072, -.06), (.08, .0), (.074, .0), (.03, -.05)], 10, 'cam'); m.torna([(.084, -.012), (.084, .006)], 10, 'demir')
def doseme(m): m.over = MAT; m.poly([(-R, -R, 0), (R, -R, 0), (R, R, 0), (-R, R, 0)], 'doseme')
MAT.update({'demir': ('demir', {}), 'cam': ('mermer-beyaz', dict(renk='#C9A05A')), 'tahta': ('ahsap', dict(renk='#6E6252')), 'kiris': ('ahsap', dict(renk='#544A3C')), 'doseme': ('tugla-bizans', dict(tugla='#8C6A58'))})
g = {'ic': ((-9, -11, 1.7), (3, 6, 6), 62), 'yakin': ((2.2, -3.2, 5.2), (0, 0, 8.4), 60)}
uret(__file__, [dict(id=f'goz-{t}', ad=f'Yerebatan, göz modülü {t}', kur=goz(t), butce=(4200, 1200, 420), gorus=g) for t in ('a', 'b', 'c', 'medusa', 'kuyu')] + [
    dict(id='duvar', ad='Yerebatan, duvar modülü', kur=duvar, butce=(400, 200, 100), gorus={'ic': ((0, -9, 3), (0, 0, 5), 60)}),
    dict(id='kandil', ad='Kollu kandil', kur=kandil, butce=(400, 400, 400)), dict(id='kuyu-agzi', ad='Yerebatan, kuyu bacası', kur=kuyu_agzi, butce=(60, 60, 60)), dict(id='iskele', ad='Yerebatan, tahta iskele', kur=iskele, butce=(400, 100, 100)), dict(id='doseme', ad='Yerebatan, tuğla döşeme', kur=doseme, butce=(10, 10, 10)),
    dict(id='merdiven', ad='Yerebatan, merdiven', kur=merdiven, butce=(1200, 400, 400), gorus={'ic': ((-8, 18, 5), (0, 6, 4), 55)})])
