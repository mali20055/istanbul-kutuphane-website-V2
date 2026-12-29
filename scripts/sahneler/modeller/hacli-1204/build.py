"""Haçlı saldırısı, 12 Nisan 1204: Venedik nakliye gemisi, direğe asılı uçan köprü, kulenin üstündeki ahşap kat, örülmüş küçük kapı, kalkanlar.
Gövde 3-konstantinopolis-1453/karaka ile aynı kalıptan (yalnız okunur); 1204'te olmayan kıç dümeni ve kare yelken çıkarıldı, iki yana dümen küreği kondu.
Köprü: R. de Clari §44, §74 ve Villehardouin §233–242 (serenler direğe bağlanır, üstü döşenir, yanları deri ve bezle örtülür). Ölçüler temsilî.
Kit ekseni: ön -Y → sahnede +Z. Gemi başı -Y'ye bakar; direk (0, -.4)."""
import sys, random, importlib.util
sys.dont_write_bytecode = True
from coklu import uret
from ist3d import *
K3 = '/home/user/istanbul-3d/production/claude/3-konstantinopolis-1453'; sys.path.append(K3)
_s = importlib.util.spec_from_file_location('karaka1453', K3 + '/karaka/build.py'); KR = importlib.util.module_from_spec(_s); _s.loader.exec_module(KR)
AGAC = {'agac': ('ahsap', dict(renk='#8A7558')), 'agac-k': ('ahsap', dict(renk='#64503C')), 'tahta': ('ahsap', dict(renk='#9A8767', en=.24)), 'halat': ('ahsap', dict(renk='#B39E78')), 'post': ('bez', dict(renk='#7A5C40', iki_yuz=True)), 'post2': ('bez', dict(renk='#93775A', iki_yuz=True)),
        'beyaz': ('bez', dict(renk='#D6CCB4', iki_yuz=True)), 'kirmizi': ('bez', dict(renk='#8C2A22', iki_yuz=True)), 'mavi': ('bez', dict(renk='#32486C', iki_yuz=True)), 'sari': ('bez', dict(renk='#B98E3C', iki_yuz=True)), 'demir': ('demir', {})}
V = lambda *a: Vector(a)
def kiris(m, p, q, k, mat='agac', k2=None):
    p, q = Vector(p), Vector(q); d = (q - p).normalized(); s = d.cross(Vector((0, 0, 1))) if abs(d.z) < .95 else Vector((1, 0, 0)); s.normalize(); u = s.cross(d); a, b = k / 2, (k2 or k) / 2; L = (q - p).length
    P = [p + s * x * a + u * y * b for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; Q = [v + d * L for v in P]
    for i in range(4): j = (i + 1) % 4; w = k if i % 2 == 0 else (k2 or k); m.poly([tuple(P[i]), tuple(P[j]), tuple(Q[j]), tuple(Q[i])][::-1], mat, [(0, 0), (w, 0), (w, L), (0, L)][::-1])
    m.poly([tuple(v) for v in P], mat); m.poly([tuple(v) for v in Q[::-1]], mat)
def ip(m, a, b, r=.028, sark=0., n=1):
    a, b = Vector(a), Vector(b); P = [a.lerp(b, i / n) - Vector((0, 0, sark * 4 * (i / n) * (1 - i / n))) for i in range(n + 1)]; m.boru(P, [r] * len(P), 'halat', 5 if m.lod == 0 else 3)
def ortu(m, a, b, asagi, mat, r, dal=.10, o=None):
    """Küpeşteden sarkan deri / bez: a–b üst kenar, alt kenar düzensiz, kat kat."""
    a, b = Vector(a), Vector(b); L = (b - a).length; n = max(2, int(L / (.35 if m.lod == 0 else 1.2))); d = (b - a).normalized(); o = Vector(o) if o else Vector((d.y, -d.x, 0)); k = 3 if m.lod == 0 else 1
    ucu = [asagi * r.uniform(.78, 1.08) for _ in range(n + 1)]; ev = [r.uniform(0, 6) for _ in range(n + 1)]
    H = [[a.lerp(b, i / n) + o * (.05 + dal * (.5 + .5 * sin(ev[i])) * j / k) - Vector((0, 0, ucu[i] * j / k)) for i in range(n + 1)] for j in range(k + 1)]
    for j in range(k):
        for i in range(n): m.poly([tuple(H[j + 1][i]), tuple(H[j + 1][i + 1]), tuple(H[j][i + 1]), tuple(H[j][i])], mat, [(L * i / n, -j * .4), (L * (i + 1) / n, -j * .4), (L * (i + 1) / n, -j * .4 + .4), (L * i / n, -j * .4 + .4)])
KITE = [(0, -.72), (.17, -.36), (.27, .02), (.30, .30), (.25, .50), (.13, .60), (0, .63), (-.13, .60), (-.25, .50), (-.30, .30), (-.27, .02), (-.17, -.36)]
def kalkan_yuz(m, x, y, z, rot, zemin, arma, s=1., egik=0., arka=True):
    """Uzun (badem) kalkan: hafif bombeli gövde, üstünde boyalı haç ya da kuşak; ön -Y."""
    with m.at(x, y, z, rot, s):
        f = lambda u, v, d=0.: (u, -.10 * (1 - (u / .32) ** 2) - d + egik * v, v); n = len(KITE); c = f(0, .05)
        for i in range(n): a, b = KITE[i], KITE[(i + 1) % n]; m.poly([c, f(*a), f(*b)], zemin, [(0, .05), a, b])
        if arka:
            for i in range(n): a, b = KITE[i], KITE[(i + 1) % n]; m.poly([f(0, .05, -.02), f(*b, -.02), f(*a, -.02)], 'agac-k', [(0, .05), b, a])
        if arma and m.lod < 2:
            Z = [((-.045, -.52), (.045, -.52), (.045, .56), (-.045, .56)), ((-.24, .16), (.24, .16), (.24, .26), (-.24, .26))] if arma[0] == 'hac' else [((-.29, .02), (.29, .02), (.30, .16), (-.30, .16)), ((-.28, .34), (.28, .34), (.25, .46), (-.25, .46))]
            for q in Z:
                N = 4; (u0, v0), (u1, v1), (u2, v2), (u3, v3) = q
                if q[1][0] - q[0][0] > .2:
                    for i in range(N): t, w = i / N, (i + 1) / N; P = [(u0 + (u1 - u0) * t, v0), (u0 + (u1 - u0) * w, v0), (u3 + (u2 - u3) * w, v3), (u3 + (u2 - u3) * t, v3)]; m.poly([f(*p, .008) for p in P], arma[1], P)
                else: m.poly([f(*p, .010) for p in q], arma[1], list(q))
        if m.lod == 0: m.torna([(.05, 0), (.045, .03), (0, .05)], 7, 'demir') if False else None
def kalkan(zemin, arma):
    def kur(m): m.over = dict(AGAC); kalkan_yuz(m, 0, 0, 0, 0, zemin, arma)
    return kur
def dan_baltasi(m):                                                    # Vareglerin uzun saplı, tek ağızlı baltası; sap +Z
    m.over = {**AGAC, 'demir': ('demir', dict(renk='#8A8984'))}; m.boru([(0, 0, -.55), (0, 0, .95)], [.017, .016], 'agac-k', 6, uc=True)
    P = [(.0, .74), (.05, .75), (.20, .60), (.235, .78), (.20, .96), (.05, .86), (0, .87)]
    for s in (1, -1): F = [(x, s * (.016 if x < .1 else .004), z) for x, z in P]; m.poly(F if s < 0 else F[::-1], 'demir')
    m.box(-.03, -.022, .74, .03, .022, .87, 'demir')

ZP = 17.2                                                             # direk platformunun kotu (deniz = 0)
def gemi(m):
    r = random.Random(12); KR.gm(m, **{**KR.MZ, 'flama2': ('boya-bez', dict(renk='#7A2A24', iki_yuz=True))})
    KR.gemi(m, False); m.over.update({k: v for k, v in AGAC.items()})
    for k in list(m.parts):
        if k in ('dumen', 'yelken-acik', 'yelken-sarili', 'serenler', 'flamalar'): del m.parts[k]
    D = m.parts.get('donanim', []); m.parts['donanim'] = [F for F in D if max(abs(p[0]) for p in F[0]) < 4.5 or max(p[2] for p in F[0]) < 3]      # sökülen serenlerin prasya ve iskota ipleri
    for k in [k for k in m.parts if not m.parts[k]]: del m.parts[k]
    for k in [k for k in m.ozel if k[0] == 'donanim' or k[0] not in m.parts]: del m.ozel[k]
    if m.lod == 2: return
    with m.part('hucum'):
        # iki yanda dümen küreği (Akdeniz gemisi; kıç dümeni henüz yaygın değil)
        for q in (1, -1): kiris(m, (q * 3.6, 10.2, 4.4), (q * 4.1, 11.3, -1.7), .16); kiris(m, (q * 4.0, 11.0, -.2), (q * 4.18, 11.45, -2.2), .10, k2=.72); kiris(m, (q * 2.4, 9.9, 3.5), (q * 3.9, 10.4, 3.2), .2, 'agac-k')
        # direk platformu: iki kiriş çifti, döşeme, payandalar, korkuluk, deri siper
        e = 1.7
        for x in (-.55, .55): kiris(m, (x, -.4 - 2.1, ZP - .22), (x, -.4 + 2.1, ZP - .22), .22)
        for y in (-.95, .15): kiris(m, (-e, y, ZP - .42), (e, y, ZP - .42), .22)
        n = 14 if m.lod == 0 else 1
        for i in range(n): y0 = -2.5 + 4.2 * i / n; m.box(-e + r.uniform(-.05, .05) * (n > 1), y0, ZP - .11, e + r.uniform(-.05, .05) * (n > 1), y0 + 4.2 / n - .015, ZP, 'tahta', alt=True)
        for q in (1, -1):
            for y in (-2.1, 1.3): kiris(m, (0, -.4, ZP - 2.6), (q * 1.45, y, ZP - .3), .14)
            for y in (-2.4, -.4, 1.6): kiris(m, (q * e, y, ZP - .1), (q * e, y, ZP + 1.15), .09)
            for z in (.62, 1.12): kiris(m, (q * e, -2.45, ZP + z), (q * e, 1.65, ZP + z), .07)
            ortu(m, (q * (e + .05), -2.4 if q > 0 else 1.6, ZP + 1.12), (q * (e + .05), 1.6 if q > 0 else -2.4, ZP + 1.12), 1.05, 'post', r)
        kiris(m, (-e, 1.65, ZP + 1.12), (e, 1.65, ZP + 1.12), .07)
        # direğe çıkan eğik merdiven (güverteden platforma), iki kiriş ve basamaklar
        A, B = V(0, 6.0, 1.4), V(0, 1.15, ZP + .3)
        for x in (-.42, .42): kiris(m, A + V(x, 0, 0), B + V(x, 0, .9), .12, 'agac-k')
        L = (B - A).length; N = int(L / .36) if m.lod == 0 else 10
        for i in range(1, N): c = A.lerp(B, i / N); kiris(m, c - V(.44, 0, 0), c + V(.44, 0, 0), .055, 'agac')
        ip(m, B + V(0, 0, 1.4), (0, .2, 24.), .035)
        # ön kasaranın yanlarında ıslak deri ve asma çubuğu örtüsü (Grek ateşine karşı), küpeşte kalkanları
        H = [(3.25, -6.4, 4.15), (2.75, -9.4, 4.45), (1.35, -12.6, 4.95), (.55, -14.6, 5.3)]; KS = [('beyaz', ('hac', 'kirmizi')), ('kirmizi', ('bant', 'sari')), ('mavi', ('hac', 'beyaz')), ('sari', ('bant', 'kirmizi')), ('beyaz', ('bant', 'mavi')), ('kirmizi', ('hac', 'beyaz'))]; k = 0
        for q in (1, -1):
            for (w, y, z), (v, u, t) in zip(H, H[1:]):
                a, b = V(q * (w + .1), y, z + .10), V(q * (v + .1), u, t + .10); a, b = (b, a) if q > 0 else (a, b); ortu(m, a, b, 1.35, ('post', 'post2')[k % 2], r); k += 1
            for i in range(9 if m.lod == 0 else 5):                   # belde bordaya dizili kalkanlar
                y = -4.9 + i * (8.2 / (9 if m.lod == 0 else 5)); G = KR.G; p = G.p(*G.yer(y, 1.9), q, .12); g, ar = KS[(i + (q > 0)) % 6]; kalkan_yuz(m, p.x + q * .05, y, 2.25 + .02 * y * y * .3, 90 * q, g, ar, .95, arka=False)
            for a, b in (((q * 3.35, 5.1, 4.9), (q * 2.9, 9.4, 5.2)),): a, b = (V(*a), V(*b)); a, b = (a, b) if q > 0 else (b, a); ortu(m, a, b, 1.1, 'post2', r)
        # direk başından köprüye değil platforma inen gergiler
        for q in (1, -1): ip(m, (0, -.4, 24.2), (q * e, -2.4, ZP + 1.1), .035); ip(m, (0, -.4, 24.2), (q * e, 1.6, ZP + 1.1), .035)

KB = 17.4                                                             # uçan köprünün boyu
def kopru(m):
    """Menteşe orijinde, köprü -Y'ye uzanır. İki seren üstünde döşeme; ip korkuluk, yanlarında alçak deri siper; direk başına giden askılar."""
    m.over = dict(AGAC); r = random.Random(5); w = 1.02; ince = m.lod == 0
    for x in (-w + .12, w - .12): m.boru([V(x, 1.3, -.16), V(x, -KB / 2, -.17), V(x * .97, -KB - .5, -.16)], [.13, .15, .09], 'agac', 8 if ince else 4, uc=True)
    for i in range(7 if m.lod < 2 else 0): y = -.6 - i * 2.75; m.box(-w - .1, y - .07, -.10, w + .1, y + .07, -.03, 'agac-k', alt=True)
    n = 62 if ince else 1
    for i in range(n): y1 = -KB * i / n; m.box(-w + r.uniform(-.06, .06) * (n > 1), y1 - KB / n + .02, -.03 + r.uniform(-.008, .008) * (n > 1), w + r.uniform(-.06, .06) * (n > 1), y1, .025, 'tahta', alt=True)
    if m.lod == 2: return
    for q in (1, -1):
        Y = [-.2 - 2.4 * i for i in range(8)]
        for y in Y: kiris(m, (q * (w - .02), y, -.1), (q * (w + .04), y, 1.08), .075, 'agac-k')
        for a, b in zip(Y, Y[1:]):
            for z in (.55, 1.03): ip(m, (q * w, a, z), (q * w, b, z), .026, .07, 4 if ince else 1)
        for a, b in ((-.2, -4.9), (-5.1, -9.7), (-9.9, -14.4)):
            A, B = V(q * (w + .06), a, .60), V(q * (w + .06), b, .60); A, B = (B, A) if q > 0 else (A, B); ortu(m, A, B, .92, ('post', 'post2')[int(-a) % 2], r, .08)
        for y, z in ((-16.4, 7.6), (-9.5, 7.2)): ip(m, (q * (w - .1), y, -.05), (0, 2.0, z), .034)

ZK = 14.6; ZF = 16.35                                                 # kule döşemesi ve ahşap katın döşemesi (deniz = 0)
def ahsap_kat(m):
    """Kulenin mazgalları üstüne bindirilen ahşap kat (Murtzuphlos'un yükselttiği kuleler). Sur modülüyle aynı eksen: kule x ±3,4, y -4,6…3 (kit); ön -Y."""
    m.over = dict(AGAC); r = random.Random(8); x0, x1, y0, y1 = -3.95, 3.95, -5.2, 3.3; ince = m.lod == 0
    for x in (-3.0, 0, 3.0):
        for y in (-4.1, 2.4): kiris(m, (x, y, ZK), (x, y, ZF + (3.5 if y > 0 else 0)), .30)
    for y in (-4.9, -2.3, .3, 2.9): kiris(m, (x0, y, ZF - .26), (x1, y, ZF - .26), .26)
    n = 28 if ince else 1
    for i in range(n): a = x0 + (x1 - x0) * i / n; m.box(a, y0 + r.uniform(-.12, .08) * (n > 1), ZF - .12, a + (x1 - x0) / n - .015, y1 + r.uniform(-.05, .1) * (n > 1), ZF, 'tahta', alt=True)
    for q in (1, -1):
        for y in (-4.2, -1.4): kiris(m, (q * 3.35, y, ZK - .9), (q * 3.95, y, ZF - .3), .16)
    if m.lod == 2: m.box(x0, y1 - .1, ZF, x1, y1, ZF + 1.3, 'tahta', alt=True); return
    def siper(a, b, h, bos=()):                                       # dikey tahtalı siper; bos: [t0, t1] kırılıp açılan aralıklar
        a, b = Vector(a), Vector(b); L = (b - a).length; d = (b - a) / L; o = Vector((d.y, -d.x, 0)); s = .235 if ince else 1.0; k = int(L / s)
        for i in range(k):
            t = (i + .5) / k
            if any(p < t < q for p, q in bos): continue
            hh = h + (.38 if (i // 4) % 2 else 0) + r.uniform(-.05, .05); c = a + d * (L * t); w = L / k / 2 - .008; P = [c - d * w, c + d * w]; e = o * .045
            F = [P[0] + e, P[1] + e, P[1] - e, P[0] - e]; z0 = a.z - .30
            m.prizma([(p.x, p.y) for p in F][::1], z0, a.z + hh, 'tahta', ust=True)
        for z in (.18, .92):
            S = [0] + [x for p in bos for x in p] + [1]
            for p, q in zip(S[::2], S[1::2]): kiris(m, a + d * L * p - o * .10 + V(0, 0, z), a + d * L * q - o * .10 + V(0, 0, z), .10, 'agac-k')
    siper((x0, y0, ZF), (x1, y0, ZF), 1.15, bos=((.17, .50),))
    siper((x1, y0, ZF), (x1, y1, ZF), 1.15); siper((x0, y1, ZF), (x0, y0, ZF), .80, bos=((.62, .86),))
    # arka yarıda deri örtülü sundurma
    for x in (-3.0, 0, 3.0): kiris(m, (x, 2.4, ZF + 3.4), (x, .1, ZF + 2.75), .16); kiris(m, (x, .3, ZF), (x, .3, ZF + 2.8), .16)
    for y, z in ((2.5, 3.5), (.1, 2.85)): kiris(m, (x0, y, ZF + z), (x1, y, ZF + z), .16)
    for i in range(6 if ince else 2):
        k = 6 if ince else 2; a, b = x0 + (x1 - x0) * i / k, x0 + (x1 - x0) * (i + 1) / k; dz = r.uniform(0, .05); P = [(a, -.3, ZF + 2.78 + dz), (b + .06, -.3, ZF + 2.78 + dz), (b + .06, 3.0, ZF + 3.75 + dz), (a, 3.0, ZF + 3.75 + dz)]; m.poly(P, ('post', 'post2')[i % 2], [(0, 0), (1.4, 0), (1.4, 3.4), (0, 3.4)])
        ortu(m, (a, -.32, ZF + 2.80 + dz), (b, -.32, ZF + 2.80 + dz), .4, ('post', 'post2')[i % 2], r, .04)

def oruk_kapi(m):
    """Surda örülüp kapatılmış küçük kapı: mermer söveler, tuğla örgü; altta kazmayla açılan delik ve dökülen moloz (Clari §75–76). Ön -Y, duvar yüzü y=0."""
    m.over = {'sove': ('mermer', dict(renk='#C9C0AE')), 'orgu': ('tugla-bizans', {}), 'delik': ('karanlik', {}), 'tas': ('moloz-kesme', {}), 'tug': ('tugla-bizans', {})}; r = random.Random(3); w, h = 1.05, 2.5
    for q in (1, -1): m.box(q * (w + .17) - .17, -.16, 0, q * (w + .17) + .17, .1, h, 'sove')
    m.box(-w - .5, -.2, h, w + .5, .1, h + .36, 'sove', alt=True)
    n = 14; D = [(.62 * cos(TAU * i / n) * (1 + .22 * sin(3 * i)) - .1, .74 + .62 * sin(TAU * i / n) * (1 + .18 * cos(5 * i))) for i in range(n)]; D = [(max(-.95, min(.95, x)), max(.0, z)) for x, z in D]
    m.poly([(-w, -.05, 0), (w, -.05, 0), (w, -.05, h), (-w, -.05, h)], 'orgu'); m.poly([(x, -.062, z) for x, z in D], 'delik')
    for i in range(n):                                                # deliğin kırık tuğla kenarı
        x, z = D[i]; q, s = D[(i + 1) % n]
        if z < .05 and s < .05: continue
        with m.at((x + q) / 2, -.07, (z + s) / 2, 0): m.box(-.12, -.05 - r.uniform(0, .05), -.05, .12, .02, .05, 'tug', alt=True)
    for i in range(46 if m.lod == 0 else 14):
        a = r.uniform(-1.7, 1.7); y = -.25 - abs(r.gauss(0, .55)); b = r.uniform(.07, .2); z = max(0, .34 - abs(a) * .16 + (y + .3) * .22) * r.random()
        with m.at(a, y, z, r.uniform(0, 180)): m.box(-b, -b * .6, 0, b, b * .6, b * .75, r.choice(('tas', 'tug', 'tas')))
def merdiven(m):                                                      # hücum merdiveni, 13,2 m; üst ucunda demir kancalar
    m.over = dict(AGAC); L = 13.2
    if m.lod == 2: [kiris(m, (x, 0, 0), (x, 0, L), .12) for x in (-.36, .36)]; return
    for x in (-.36, .36): m.boru([V(x, 0, 0), V(x, 0, L / 2), V(x * .9, 0, L)], [.065, .06, .05], 'agac', 6 if m.lod == 0 else 4, uc=True)
    n = 38 if m.lod == 0 else 12
    for i in range(1, n): z = L * i / n; m.boru([V(-.40, 0, z), V(.40, 0, z)], [.03, .03], 'agac-k', 5 if m.lod == 0 else 3)
    for x in (-.33, .33): m.boru([V(x, 0, L - .1), V(x, .28, L + .12), V(x, .42, L - .1)], [.03, .03, .02], 'demir', 4)
def tas(m):                                                           # surdan yuvarlanan iri taş
    m.over = {'tas': ('moloz-kesme', {})}; r = random.Random(9); n, k = 8, 5; H = [[(lambda q: (q * cos(TAU * i / n) * .26, q * sin(TAU * i / n) * .21, .17 * sin(pi * (j / k - .5))))(cos(pi * (j / k - .5)) * r.uniform(.82, 1.12)) for i in range(n)] for j in range(k + 1)]
    for A, B in zip(H, H[1:]):
        for i in range(n): j = (i + 1) % n; m.poly([A[i], A[j], B[j], B[i]], 'tas')
def halat_birim(m):
    m.over = dict(AGAC); n = 7; P = [[(cos(TAU * i / n), sin(TAU * i / n), z) for i in range(n)] for z in (0., 1.)]
    for i in range(n): j = (i + 1) % n; m.poly([P[0][i], P[0][j], P[1][j], P[1][i]], 'halat', [(i / n * .3, 0), ((i + 1) / n * .3, 0), ((i + 1) / n * .3, 1), (i / n * .3, 1)])
# Çizim çağrısı için az malzeme: benzer ahşaplar, ipler ve deriler tek adda toplanır
AYNI = {'kasara-pano': 'kasara', 'kurek': 'kasara', 'bodos': 'kasara', 'alt': 'ust', 'ic-ahsap': 'ust', 'demir': 'ust', 'agac-k': 'agac', 'direk': 'agac', 'post2': 'post', 'halat': 'ip', 'kupeste': 'kasara'}
def sade(kur, A):
    def k(m):
        kur(m)
        for p, F in m.parts.items(): m.parts[p] = [(Q, A.get(mt, mt), *r) for Q, mt, *r in F]
    return k
LIN = lambda h: tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5))
def tek_bez(kur):                                                     # kalkan tek malzeme: renkler köşe tonuna işlenir
    T0 = LIN('#D6CCB4'); R = {k: tuple(a / b for a, b in zip(LIN(h), T0)) for k, h in dict(beyaz='#D6CCB4', kirmizi='#8C2A22', mavi='#32486C', sari='#B98E3C').items()}; R['agac-k'] = tuple(a / b for a, b in zip(LIN('#4E3B2B'), T0))
    def k(m):
        kur(m)
        for p, F in m.parts.items(): m.parts[p] = [(Q, 'beyaz', uv, R[mt]) for Q, mt, uv, _ in F]
    return k
B = (60000, 30000, 12000)
MODELLER = [dict(id='gemi', ad='Venedik nakliye gemisi, hücum düzeni (1204)', kur=gemi, gorus={'a': ((20, -30, 9), (0, -2, 9), 50), 'b': ((9, -13, 20), (0, -2, 17), 50)}),
            dict(id='kopru', ad='Uçan köprü', kur=kopru, gorus={'a': ((9, -14, 5), (0, -8, 1), 50)}), dict(id='ahsap-kat', ad='Kule üstü ahşap kat', kur=ahsap_kat, gorus={'a': ((-9, -14, 15), (0, 0, 17), 50)}),
            dict(id='oruk-kapi', ad='Örülmüş küçük kapı', kur=oruk_kapi, gorus={'a': ((2.5, -4.5, 1.7), (0, 0, 1.2), 50)}), dict(id='merdiven', ad='Hücum merdiveni', kur=merdiven),
            dict(id='kalkan-beyaz', ad='Uzun kalkan', kur=kalkan('beyaz', ('hac', 'kirmizi')), gorus={'a': ((1, -2, .5), (0, 0, 0), 40)}), dict(id='kalkan-mavi', ad='Uzun kalkan', kur=kalkan('mavi', ('bant', 'sari'))), dict(id='kalkan-kirmizi', ad='Uzun kalkan', kur=kalkan('kirmizi', ('hac', 'beyaz'))), dict(id='kalkan-sari', ad='Uzun kalkan', kur=kalkan('sari', ('bant', 'kirmizi'))),
            dict(id='tas', ad='Atılan taş', kur=tas), dict(id='dan-baltasi', ad='Vareg baltası', kur=dan_baltasi, gorus={'a': ((1, -2, .5), (0, 0, .3), 40)})]
for q in MODELLER:
    if q['id'] == 'gemi': q['kur'] = sade(q['kur'], AYNI)
    if q['id'] in ('kopru', 'ahsap-kat'): q['kur'] = sade(q['kur'], {'agac-k': 'agac', 'post2': 'post'})
    if q['id'].startswith('kalkan'): q['kur'] = tek_bez(q['kur'])
    q['butce'] = B; q['kaynak'] = 'Robert de Clari, La Conquête de Constantinople §44, §70–78; Villehardouin §232–244; ölçüler temsilî'
if __name__ == '__main__': uret(__file__, MODELLER)
