"""Sirkeci peronunun eksik parçaları ve yolcu eşyası. Gar modelinin (4/sirkeci-gari-acilis) kendi peronu y 11,0-19,3; burada duvara kadar tamamlanır.
'peron' 15 m'lik dilimdir, garla aynı eksende (y aynı) durur; direkler x=-7,5 ve 0'da garın direklerine giydirilir. Saat, levha, masa ve eşya temsilîdir."""
import sys
sys.dont_write_bytecode = True
from pathlib import Path
sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parents[1] / 'ciwl-vagon')]
from coklu import uret
from _ray import *
from _ray import _uv

FT = '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'
def kadran(yuz='#EFE7D2', yazi='#241E1A', **k):
    """Romen rakamlı kadran, 16.00."""
    im = Image.new('RGB', (PX, PX), yuz); d = ImageDraw.Draw(im); c = PX / 2; f = ImageFont.truetype(FT, 92)
    d.ellipse((20, 20, PX - 20, PX - 20), outline=yazi, width=10); d.ellipse((60, 60, PX - 60, PX - 60), outline=yazi, width=4)
    for i in range(60): a = i * pi / 30; r0, r1 = (420, 452) if i % 5 else (404, 452); d.line([(c + r0 * sin(a), c - r0 * cos(a)), (c + r1 * sin(a), c - r1 * cos(a))], fill=yazi, width=12 if i % 5 == 0 else 5)
    for i, s in enumerate(['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']):
        a = i * pi / 6; t = Image.new('L', (240, 120), 0); ImageDraw.Draw(t).text((120, 60), s, font=f, fill=255, anchor='mm'); t = t.rotate(-i * 30, expand=True); im.paste(yazi, (int(c + 335 * sin(a) - t.width / 2), int(c - 335 * cos(a) - t.height / 2)), t)
    for a, r, w in ((radians(121), 230, 26), (radians(12), 350, 16)): d.line([(c - 60 * sin(a), c + 60 * cos(a)), (c + r * sin(a), c - r * cos(a))], fill=yazi, width=w)
    d.ellipse((c - 26, c - 26, c + 26, c + 26), fill=yazi); return np.asarray(im, float) / 255, np.zeros((PX, PX))
tanim('sk-kadran', kadran, None, rough=.35)
LEVHA = ['BAGAGES', 'DOUANE', 'BUFFET', "SALLE D’ATTENTE"]
def levha(zemin='#20303E', yazi='#EBDDB4', **k):
    im = Image.new('RGB', (PX * 2, PX * 2), zemin); d = ImageDraw.Draw(im); H = PX // 2
    for i, s in enumerate(LEVHA):
        f = ImageFont.truetype(FT, 250 if len(s) < 9 else 200); d.rectangle((30, i * H + 34, PX * 2 - 30, (i + 1) * H - 34), outline=yazi, width=12); d.text((PX, (i + .5) * H), s, font=f, fill=yazi, anchor='mm')
    return np.asarray(im.resize((PX, PX), Image.LANCZOS), float) / 255, np.zeros((PX, PX))
tanim('sk-levha', levha, None, rough=.3)

MAT = {'doseme': ('kaldirim-iri', dict(tas='#A59B8A', harc='#7E7566')), 'kenar': ('kesme-tas-iri', dict(tas='#B9AE9A', px=512)), 'dokum': boya('#38483F', .5), 'tahta': ('ahsap-boyali', dict(renk='#B4A17E', px=512)), 'kiris': odun('#8C7D6C'), 'cinko': ('kursun', dict(renk='#8C9294', px=512)),
       'pirinc': PIRINC, 'cam': LAMBA, 'kadran': ('sk-kadran', dict(px=512)), 'levha': ('sk-levha', dict(px=512)),
       'deri1': kumas('#744A28', .5), 'deri2': kumas('#433022', .5), 'deri3': kumas('#936A3D', .5), 'kayis': kumas('#33241A', .5), 'kanvas': kumas('#988E72'), 'sandik': odun('#784F33'), 'kutu': kumas('#643A46'), 'kutu2': kumas('#476072'),
       'demir': demir('#5A554F', .5), 'celik': demir('#8B857B', .38), 'alt': boya('#2B2724', .6), 'cuha': kumas('#33503D'), 'kagit': kumas('#F4ECD6'), 'kumas': kumas('#D3C8B0'), 'kumas2': kumas('#924240'),
       'vagon': ('ahsap', dict(renk='#6B4A3A', en=.14, jitter=.06, px=512)), 'vagon-dam': kumas('#96928A', .8), 'kirmizi': boya('#6C231E', .45), 'ahsap': odun('#7C6E62')}

Y0, YK = 9.36, 16.9
def peron(m):
    m.over = MAT; L = 7.5; zc = lambda y: 6.0 - .7 * (y - 11.0) / 7.5            # saçağın üst kotu
    for k in range(5):
        a, b = -L + 3 * k, -L + 3 * (k + 1); m.poly([(a, Y0, .372), (b, Y0, .372), (b, 18.86, .372), (a, 18.86, .372)], 'doseme')
    m.box(-L, 18.86, .1, L, 19.34, .385, 'kenar')
    m.poly([(-L, Y0, 0), (L, Y0, 0), (L, Y0, .372), (-L, Y0, .372)], 'kenar')
    for x, q in ((-L, 1), (L, -1)): P = [(x, 11.05, 0), (x, Y0, 0), (x, Y0, .372), (x, 11.05, .372)]; m.poly(P if q > 0 else P[::-1], 'kenar')
    m.poly([(L, 11.05, 6.0), (-L, 11.05, 6.0), (-L, Y0, 6.34), (L, Y0, 6.34)], 'cinko'); m.poly([(-L, 11.05, 5.87), (L, 11.05, 5.87), (L, Y0, 6.22), (-L, Y0, 6.22)], 'tahta')
    if m.lod == 2: return
    for y in (9.6, 11.2, 13.1, 15.0): m.box(-L, y - .06, zc(y) - .26, L, y + .06, zc(y) - .12, 'kiris', alt=True)
    for x in (-3.75, 3.75): m.box(x - .05, Y0, 5.80, x + .05, 11.0, 5.95, 'kiris', alt=True) if False else None
    for x in (-L + (0 if m.lod else 0), 0):
        with m.at(x, YK):
            m.torna([(.24, .37), (.24, .46), (.19, .50), (.20, .62), (.15, .72), (.135, 1.15), (.16, 1.18), (.16, 1.23), (.105, 1.28), (.088, 3.95), (.12, 3.98), (.12, 4.04), (.095, 4.08), (.10, 4.24), (.17, 4.40), (.19, 4.42), (.19, 4.48)], 14, 'dokum', sade=.02); zt = zc(YK) - .13
            m.box(-.10, -.10, 4.48, .10, .10, zt, 'dokum', ust=False)
            for r in (0, 90, 180, 270):         # dökme kıvrımlı payanda
                with m.at(0, 0, 0, r):
                    e = 1.05 if r % 180 == 0 else .9; ze = zt + (.02 if r in (0, 180) else (-.7 / 7.5 * e if r == 90 else .7 / 7.5 * e)); K = [(.08 + (e - .08) * (1 - cos(t)), 4.10 + (ze - .05 - 4.10) * sin(t)) for t in [pi / 2 * i / 8 for i in range(9)]]
                    m.boru([(a, 0, b) for a, b in K], .024, 'dokum', n=5); m.boru([(.1, 0, zt - .04), (e, 0, ze - .04)], .022, 'dokum', n=4)
                    if m.lod == 0:
                        c, q, R = .30, zt - .30, .19; m.boru([(c + R * cos(t), 0, q + R * sin(t)) for t in [2 * pi * i / 14 for i in range(15)]], .013, 'dokum', n=4); c, q, R = .62, zt - .15, .085; m.boru([(c + R * cos(t), 0, q + R * sin(t)) for t in [2 * pi * i / 10 for i in range(11)]], .011, 'dokum', n=4)
    for x in (-3.75, 3.75): aski(m, x, 14.4, zc(14.4) - .12)
    # saçak ucundaki tarak süs (tahta dantel)
    if m.lod == 0:
        for i in range(60): x = -L + (i + .5) * .25; m.poly([(x - .115, 18.56, 4.96), (x, 18.56, 4.80), (x + .115, 18.56, 4.96)][::-1], 'tahta'); m.poly([(x - .115, 18.44, 4.96), (x, 18.44, 4.80), (x + .115, 18.44, 4.96)], 'tahta')

def aski(m, x, y, zt):
    """Askılı gaz lambası: boru, taç, cam küre. Işık z~3,62'nin altına konur."""
    with m.at(x, y):
        m.boru([(0, 0, zt), (0, 0, 4.25)], .018, 'pirinc', n=6); m.torna([(0, zt - .10), (.09, zt - .02), (.09, zt)], 10, 'pirinc', sade=.01)
        for s in (-1, 1): m.boru([(0, 0, 4.28), (s * .15, 0, 4.18), (s * .19, 0, 3.98), (s * .175, 0, 3.80)], .011, 'pirinc', n=5)
        m.torna([(.05, 3.70), (.13, 3.74), (.175, 3.84), (.165, 3.96), (.11, 4.05), (.075, 4.08)], 14, 'cam', sade=.02); m.torna([(.02, 3.64), (.055, 3.68), (.05, 3.71)], 10, 'pirinc', sade=.005); m.torna([(.075, 4.07), (.10, 4.10), (.03, 4.20), (0, 4.24)], 12, 'pirinc', sade=.01); m.torna([(.176, 3.86), (.186, 3.87), (.186, 3.89), (.176, 3.90)], 14, 'pirinc', sade=.002)

def saat(m):
    """Saçaktan sarkan iki yüzlü gar saati; merkezi (0,0,0), kadranlar ±Y'ye bakar (peron boyunca görünsün diye tarifte r=90)."""
    m.over = MAT; R = .42; n = 32
    with yatir(m, 0, -.11, 0): m.torna([(R, 0), (R + .06, .01), (R + .07, .06), (R + .07, .16), (R + .06, .21), (R, .22)], n, 'dokum', sade=.004)
    for s in (-1, 1):
        P = [(R * cos(2 * pi * i / n) * -s, s * .105, R * sin(2 * pi * i / n)) for i in range(n)][::1]; uv = [(.5 + .5 * cos(2 * pi * i / n), .5 + .5 * sin(2 * pi * i / n)) for i in range(n)]; P = [(a if s < 0 else a, b, c) for a, b, c in P]; m.fill(P, 'kadran', uv)
        m.boru([(s * .30, 0, .36), (s * .30, 0, .75), (0, 0, 1.05)], .018, 'dokum', n=6)
        if m.lod == 0:
            m.boru([(s * (.34 + .10 * cos(t)), 0, .66 + .10 * sin(t)) for t in [2 * pi * i / 12 for i in range(13)]], .010, 'pirinc', n=4)
    m.boru([(0, 0, 1.0), (0, 0, 1.62)], .022, 'dokum', n=6); m.torna([(0, -.62), (.04, -.58), (.06, -.50), (.10, -.47)], 10, 'pirinc', sade=.002)

def levha_(i):
    def f(m):
        """Duvar levhası, ön -Y; duvardan 6 cm. En 1,5 m."""
        m.over = MAT; w, h = 1.5, .375; m.box(-w / 2 - .03, -.05, -h / 2 - .03, w / 2 + .03, 0, h / 2 + .03, 'dokum', alt=True); m.poly([(-w / 2, -.055, -h / 2), (w / 2, -.055, -h / 2), (w / 2, -.055, h / 2), (-w / 2, -.055, h / 2)], 'levha', [(0, 1 - (i + 1) / 4), (1, 1 - (i + 1) / 4), (1, 1 - i / 4), (0, 1 - i / 4)])
    return f

# ---------------------------------------------------------------- yolcu eşyası
def bavul_(m, x, y, z, w=.66, d=.22, h=.42, mat='deri1', rot=0, yatik=False, sap=True):
    o = m._mat
    with m.at(x, y, z, rot):
        if yatik: m._mat = m._mat @ Matrix.Translation((0, h / 2, 0)) @ Matrix.Rotation(pi / 2, 4, 'X') @ Matrix.Translation((0, 0, 0)); 
        yy = d / 2 if yatik else 0
        if yatik: m._mat = m._mat @ Matrix.Translation((0, yy, 0))
        m.loft([[(-w / 2 + a, -d / 2 + b, c), (w / 2 - a, -d / 2 + b, c), (w / 2 - a, d / 2 - b, c), (-w / 2 + a, d / 2 - b, c)] for a, b, c in ((.015, .015, 0), (0, 0, .015), (0, 0, h - .02), (.02, .02, h))], mat, ust=True, alt=True)
        if m.lod == 2: return
        for u in (-w * .27, w * .27): m.box(u - .018, -d / 2 - .006, -.002, u + .018, d / 2 + .006, h + .006, 'kayis', alt=True); m.kutu(u, -d / 2 - .010, h * .62, .034, .008, .04, 'pirinc') if m.lod == 0 else None
        if m.lod == 0:
            for sx in (-1, 1):
                for sz in (0, 1): m.box(min(sx * (w / 2 - .05), sx * (w / 2 + .004)), -d / 2 - .004, 0 if not sz else h - .05, max(sx * (w / 2 - .05), sx * (w / 2 + .004)), d / 2 + .004, .05 if not sz else h + .003, 'kayis', alt=True)
            m.kutu(0, -d / 2 - .006, h * .78, .05, .010, .035, 'pirinc')
        if sap: m.boru([(-.08, 0, h), (-.07, 0, h + .045), (.07, 0, h + .045), (.08, 0, h)], .011, 'kayis', n=5)
def sandik_(m, x, y, z, w=.98, d=.54, h=.58, rot=0, mat='sandik', kubbe=False):
    with m.at(x, y, z, rot):
        m.box(-w / 2, -d / 2, .03, w / 2, d / 2, h if not kubbe else h * .72, mat, alt=True)
        if kubbe:
            n = 8 if m.lod == 0 else 4; P = [(-d / 2 * cos(pi * i / n), h * .72 + h * .28 * sin(pi * i / n)) for i in range(n + 1)]
            for a, b in zip(P, P[1:]): m.poly([(-w / 2, *a), (w / 2, *a), (w / 2, *b), (-w / 2, *b)], 'kanvas')
            for s in (-1, 1): q = [(s * w / 2, *p) for p in P]; m.fill(q if s < 0 else q[::-1], mat) if s > 0 else m.fill(q[::-1] if False else q[::1], mat)
        if m.lod == 2: return
        H = h * (.72 if kubbe else 1)
        for u in (-w * .36, 0, w * .36): m.box(u - .025, -d / 2 - .012, .02, u + .025, d / 2 + .012, H + (.004 if kubbe else .012), 'kiris', alt=True)
        for zz in (.10, H - .10): m.box(-w / 2 - .006, -d / 2 - .006, zz - .012, w / 2 + .006, d / 2 + .006, zz + .012, 'demir')
        if m.lod == 0:
            for sx in (-1, 1):
                m.boru([(sx * (w / 2 + .01), -.08, H * .6), (sx * (w / 2 + .05), -.06, H * .55), (sx * (w / 2 + .05), .06, H * .55), (sx * (w / 2 + .01), .08, H * .6)], .011, 'kayis', n=5)
                for sy in (-1, 1): m.kutu(sx * (w / 2 - .02), sy * (d / 2 - .02), H - .07, .06, .06, .075, 'pirinc'); m.kutu(sx * (w / 2 - .02), sy * (d / 2 - .02), .02, .06, .06, .06, 'pirinc')
            m.kutu(0, -d / 2 - .012, H - .16, .09, .02, .11, 'pirinc')
def sapka_(m, x, y, z, r=.19, h=.26, mat='kutu'):
    with m.at(x, y, z):
        m.torna([(r, 0), (r, h * .72)], 18, mat, sade=.002); m.torna([(r, h * .72), (r + .01, h * .72), (r + .01, h), (0, h)], 18, mat, sade=.002)
        if m.lod == 0: m.torna([(r + .002, h * .3), (r + .006, h * .3), (r + .006, h * .38), (r + .002, h * .38)], 18, 'kagit', sade=.001); m.boru([(-r, 0, h * .8), (-r * .5, 0, h + .10), (r * .5, 0, h + .10), (r, 0, h * .8)], .006, 'kagit', n=4)
def canta_(m, x, y, z, w=.46, d=.24, h=.30, rot=0, mat='deri2'):      # Gladstone çantası
    with m.at(x, y, z, rot):
        m.loft([[(-w / 2 + a, -d / 2 + b, c), (w / 2 - a, -d / 2 + b, c), (w / 2 - a, d / 2 - b, c), (-w / 2 + a, d / 2 - b, c)] for a, b, c in ((.02, .02, 0), (0, 0, .05), (.01, .02, h * .6), (.05, .10, h * .95), (.06, .108, h))], mat, ust=True, alt=True)
        if m.lod < 2: m.box(-w / 2 + .05, -.016, h * .95, w / 2 - .05, .016, h + .012, 'pirinc'); m.boru([(-.10, 0, h), (-.08, 0, h + .06), (.08, 0, h + .06), (.10, 0, h)], .011, 'kayis', n=5)

def bavul(m): m.over = MAT; bavul_(m, 0, 0, 0)
def bavul_el(m):         # elde taşınan: sap (0,0,0)'da
    m.over = MAT; bavul_(m, 0, 0, -.455, w=.60, d=.20, h=.40, mat='deri3')
def canta_el(m): m.over = MAT; canta_(m, 0, 0, -.35)
def sandik(m): m.over = MAT; sandik_(m, 0, 0, 0)
def sandik_kubbeli(m): m.over = MAT; sandik_(m, 0, 0, 0, kubbe=True, h=.66)
def sandik_sirt(m): m.over = MAT; sandik_(m, 0, 0, 0, w=.80, d=.42, h=.46)
def yigin_a(m):
    m.over = MAT; sandik_(m, 0, 0, 0); sandik_(m, 1.02, .08, 0, w=.90, d=.50, h=.52, rot=6, mat='deri2'); bavul_(m, -.02, .02, .59, w=.70, d=.40, h=.20, mat='deri3', rot=4, sap=False); bavul_(m, .98, .06, .54, w=.64, d=.38, h=.19, mat='deri1', rot=-8, sap=False); sapka_(m, .02, .03, .80); bavul_(m, .55, -.44, 0, mat='deri1', rot=12); canta_(m, -.62, -.30, 0, rot=35); sapka_(m, 1.0, .05, .735, r=.16, h=.18, mat='kutu2')
def yigin_b(m):
    m.over = MAT; sandik_(m, 0, 0, 0, kubbe=True, h=.68); bavul_(m, .78, .05, 0, mat='deri2', rot=82); bavul_(m, 1.04, .02, 0, mat='deri3', rot=86, w=.58, h=.38); canta_(m, .42, -.42, 0, rot=-20, mat='deri1'); sapka_(m, -.62, -.12, 0, mat='kutu2')
def araba(m):            # peron bagaj arabası: alçak döşemeli, iki büyük iki küçük tekerlekli, yüklü. Ok -X'te
    m.over = MAT; zt = .52; m.box(-1.1, -.55, zt - .07, 1.1, .55, zt, 'ahsap', alt=True)
    for y in (-.5, .5): m.box(-1.15, y - .035, zt - .15, 1.12, y + .035, zt - .07, 'kiris', alt=True)
    for x, r in ((-.72, .20), (.62, .26)):
        for y in (.44, -.44):
            with yatir(m, x, y, r): m.torna([(0, -.05), (.05, -.05), (.05, -.02), (r - .05, -.015), (r - .05, -.03), (r, -.03), (r, .03), (r - .05, .03), (r - .05, .015), (.05, .02), (.05, .05), (0, .05)], 18, 'demir', sade=.004)
        m.boru([(x, -.46, r), (x, .46, r)], .022, 'demir', n=5); m.box(x - .05, -.44, r, x + .05, .44, zt - .07, 'kiris')
    m.boru([(-1.1, 0, zt - .10), (-1.45, 0, .62), (-1.85, 0, 1.0)], .024, 'demir', n=6); m.boru([(-1.85, -.24, 1.0), (-1.85, .24, 1.0)], .022, 'kiris', n=6)
    for y in (-.5, .5): m.boru([(1.08, y, zt), (1.12, y, zt + .85)], .02, 'demir', n=5)
    m.boru([(1.12, -.5, zt + .85), (1.12, .5, zt + .85)], .02, 'demir', n=5)
    sandik_(m, .52, .0, zt, w=.96, d=.56, h=.58, rot=90); sandik_(m, -.12, -.02, zt, w=.92, d=.52, h=.50, rot=88, mat='deri2'); bavul_(m, -.72, .12, zt, mat='deri3', rot=90, w=.62); bavul_(m, -.50, -.05, zt, mat='deri1', rot=90, w=.56, h=.38); bavul_(m, .5, 0, zt + .59, w=.72, d=.42, h=.2, mat='deri1', rot=80, sap=False); bavul_(m, -.1, .02, zt + .52, w=.64, d=.40, h=.18, mat='deri3', rot=94, sap=False); sapka_(m, .48, .05, zt + .80); canta_(m, -.10, .04, zt + .71, rot=70)
def gumruk(m):           # muayene masası: çuhalı uzun tezgâh, açık bavul, defter, hokka, mühür
    m.over = MAT; w, d, z = 2.6, .85, .80
    for x in (-1.15, 0, 1.15):
        for y in (-.34, .34): m.pahli(x, y, 0, .07, .07, z - .06, 'ahsap')
    m.box(-w / 2, -d / 2, z - .06, w / 2, d / 2, z, 'ahsap', alt=True); m.box(-w / 2 + .05, -d / 2 + .05, z, w / 2 - .05, d / 2 - .05, z + .008, 'cuha'); m.box(-w / 2 + .06, -d / 2 + .06, .16, w / 2 - .06, d / 2 - .06, .20, 'ahsap', alt=True)
    with m.at(-.55, 0, z + .01, 4):         # açık bavul
        a, b, h = .35, .23, .17; m.box(-a, -b, 0, a, b, h, 'deri3', ust=False); q = [(-a + .015, -b + .015), (a - .015, -b + .015), (a - .015, b - .015), (-a + .015, b - .015)]
        for i in range(4): p, r = q[i], q[(i + 1) % 4]; m.poly([(*r, .05), (*p, .05), (*p, h), (*r, h)], 'kumas')
        m.poly([(*p, h - .05) for p in q], 'kumas'); m.pahli(-.14, 0, h - .05, .26, .34, .06, 'kagit', p=.02); m.pahli(.16, .04, h - .05, .22, .28, .05, 'kumas2', p=.02); m.kutu(.17, -.14, h - .05, .2, .1, .05, 'kutu2')
        c, s = cos(radians(105)), sin(radians(105)); K = lambda u, v, t: (u, b + v * -c * -1 + t * s, h + v * s + t * -c * -1) if False else (u, b + .02 + v * .26, h + v * .965)
        F = [K(-a, 0, 0), K(a, 0, 0), K(a, .44, 0), K(-a, .44, 0)]; m.poly(F, 'kumas'); B = [(x, y + .035, zz) for x, y, zz in F]; m.poly(B[::-1], 'deri3'); [m.poly([F[j], F[i], B[i], B[j]][::1], 'deri3') for i, j in ((0, 1), (1, 2), (2, 3), (3, 0))]
    bavul_(m, .30, .05, z + .01, mat='deri1', rot=8, w=.58, h=.36)
    with m.at(1.0, -.06, z + .01, -10): m.box(-.24, -.17, 0, .24, .17, .035, 'kagit'); m.box(-.25, -.18, -.002, .25, .18, .006, 'kayis'); m.box(-.004, -.17, .034, .004, .17, .040, 'kayis')
    with m.at(1.12, .24, z + .01): m.torna([(.035, 0), (.04, .03), (.02, .05), (.022, .06), (0, .06)], 10, 'cam', sade=.001)
    with m.at(.78, .26, z + .01): m.torna([(.022, 0), (.022, .02), (.010, .03), (.012, .07), (.018, .09), (0, .10)], 10, 'ahsap', sade=.001)
def tampon_(m):          # hat sonu: iki dikme, iki çapraz, kalın yatay kiriş, tamponlar. Yüz +X'e bakar, z=0 ray üstü
    m.over = MAT
    for y in (.72, -.72):
        m.box(-.18, y - .15, -.35, .18, y + .15, 1.30, 'kiris'); P = [(-1.75, -.30), (-1.45, -.30), (-.10, 1.05), (-.30, 1.15)]; ya, yb = y - .13, y + .13; m.fill([(a, ya, b) for a, b in P], 'kiris'); m.fill([(a, yb, b) for a, b in P[::-1]], 'kiris'); [m.poly([(p[0], ya, p[1]), (p[0], yb, p[1]), (q[0], yb, q[1]), (q[0], ya, q[1])], 'kiris') for p, q in zip(P, P[1:] + P[:1])]
        with yatir(m, .42, y * 1.215, 1.03, 'x'): m.torna([(.10, 0), (.10, .20), (.045, .22), (.045, .36), (.19, .38), (.19, .41), (0, .42)], 14, 'alt', sade=.01)
    m.box(.18, -1.35, .82, .44, 1.35, 1.24, 'kirmizi', alt=True); m.box(-1.9, -.95, -.36, .3, .95, -.18, 'kiris')
    for y in (.72, -.72): m.kutu(.45, y, .96, .02, .12, .14, 'demir')
def suvinci(m):          # lokomotif su vinci: dökme sütun, döner kol, bez hortum. Kol -Y'ye (raya) 2,6 m
    m.over = MAT; m.torna([(.42, 0), (.42, .12), (.30, .18), (.27, .5), (.17, .7), (.14, 2.9), (.19, 2.95), (.19, 3.05), (.13, 3.1), (.13, 3.55), (.20, 3.6), (.10, 3.8), (.03, 4.0), (0, 4.02)], 16, 'dokum', sade=.02)
    m.boru([(0, 0, 3.32), (0, -.5, 3.42), (0, -2.1, 3.42), (0, -2.5, 3.36), (0, -2.62, 3.18), (0, -2.62, 3.0)], .085, 'dokum', n=9); m.boru([(0, 0, 3.95), (0, -1.9, 3.50)], .016, 'demir', n=4); m.boru([(0, -2.62, 3.02), (0, -2.64, 2.5), (0, -2.60, 2.0)], [.09, .11, .10], 'kanvas', n=8)
    m.boru([(.14, 0, 1.2), (.40, 0, 1.2)], .02, 'demir', n=5); m.boru([(.40, .17 * cos(t), 1.2 + .17 * sin(t)) for t in [2 * pi * i / 12 for i in range(13)]], .014, 'kirmizi', n=4)
def yuk_vagonu(m):       # iki dingilli kapalı yük vagonu
    m.over = MAT; L = 3.35; W = 1.30
    for x in (-1.7, 1.7): dingil(m, x, .48)
    m.box(-L, -1.2, .88, L, 1.2, 1.08, 'alt', alt=True); [tampon(m, s * L, 1.02, ayna=s > 0) for s in (-1, 1)]
    for y in (.98, -.98):
        for x in (-1.7, 1.7): m.kutu(x, y, .36, .24, .10, .52, 'alt'); m.lod == 0 and [m.boru([(x - .5 + q * .1, y, .74 - q * .03), (x, y, .66 - q * .03), (x + .5 - q * .1, y, .74 - q * .03)], .016, 'alt', n=4) for q in range(3)]
    for (p, q) in (((-L, -W), (L, -W)), ((L, -W), (L, W)), ((L, W), (-L, W)), ((-L, W), (-L, -W))): m.duvar(p, q, 1.06, 3.05, 'vagon')
    n = 8 if m.lod == 0 else 4; P = [((W + .08) * cos(pi * i / n), 3.03 + .36 * sin(pi * i / n)) for i in range(n + 1)]
    for a, b in zip(P, P[1:]): m.poly([(-L - .08, *a), (-L - .08, *b), (L + .08, *b), (L + .08, *a)], 'vagon-dam')
    for s in (1, -1): q = [(s * (L + .02), *p) for p in P]; m.fill(q if s > 0 else q[::-1], 'vagon')
    if m.lod == 2: return
    for y in (-W, W):
        s = 1 if y > 0 else -1; ya, yb = sorted((y + s * .015, y + s * .07)); m.box(-.85, ya, 1.10, .85, yb, 2.95, 'vagon', alt=True); m.box(-1.0, ya, 2.95, 2.6, yb + .01, 3.01, 'alt', alt=True)
        for x in (-L + .06, -.95, .95, L - .06): m.box(x - .045, min(y, y + s * .05), 1.06, x + .045, max(y, y + s * .05), 3.04, 'alt')
        for k in (-1, 1): m.boru([(k * .98, y + s * .03, 1.1), (k * (L - .1), y + s * .03, 3.0)], .022, 'alt', n=4)
        m.kutu(.70, y + s * .08, 1.9, .05, .02, .35, 'demir')

g = {'on': ((1.5, -2.6, 1.6), (0, 0, .5), 42)}
uret(__file__, [
    dict(id='peron', ad='Sirkeci peronu, 15 m dilim: döşeme, duvara kadar saçak, dökme direk süsü, gaz lambaları', kur=peron, butce=(9000, 4000, 200), gorus={'ic': ((-9, 13.2, 2.0), (6, 14.5, 3.4), 62), 'direk': ((-2.2, 14.6, 2.4), (0, 16.9, 4.3), 50)}),
    dict(id='saat', ad='Askılı gar saati', kur=saat, butce=(2600, 900, 300), gorus={'on': ((.6, -2.2, 0), (0, 0, .1), 40), 'arka2': ((-.6, 2.2, 0), (0, 0, .1), 40)}),
    *[dict(id=f'levha-{k}', ad=f'Duvar levhası: {LEVHA[i]}', kur=levha_(i), butce=(40, 40, 40)) for i, k in enumerate(('bagaj', 'gumruk', 'bufe', 'bekleme'))],
    dict(id='bavul', ad='Deri bavul', kur=bavul, butce=(500, 250, 60)), dict(id='bavul-el', ad='Elde bavul', kur=bavul_el, butce=(500, 250, 60)), dict(id='canta-el', ad='Elde çanta', kur=canta_el, butce=(400, 250, 60)),
    dict(id='sandik', ad='Yolcu sandığı', kur=sandik, butce=(700, 300, 60)), dict(id='sandik-kubbeli', ad='Kubbeli yolcu sandığı', kur=sandik_kubbeli, butce=(700, 300, 80)), dict(id='sandik-sirt', ad='Sırtta sandık', kur=sandik_sirt, butce=(700, 300, 60)),
    dict(id='yigin-a', ad='Bagaj yığını, büyük', kur=yigin_a, butce=(3600, 1500, 300), gorus=g), dict(id='yigin-b', ad='Bagaj yığını, küçük', kur=yigin_b, butce=(3000, 1200, 300), gorus=g),
    dict(id='araba', ad='Peron bagaj arabası, yüklü', kur=araba, butce=(6000, 2600, 700), gorus={'on': ((-3, -3.4, 1.7), (0, 0, .7), 42)}), dict(id='gumruk', ad='Gümrük muayene masası', kur=gumruk, butce=(2600, 1200, 300), gorus={'on': ((1.2, -2.8, 1.9), (0, 0, .8), 46)}),
    dict(id='tampon', ad='Hat sonu tamponu', kur=tampon_, butce=(1200, 700, 200), gorus={'on': ((3.4, -3.4, 1.7), (0, 0, .6), 44)}), dict(id='su-vinci', ad='Lokomotif su vinci', kur=suvinci, butce=(1600, 700, 160)),
    dict(id='yuk-vagonu', ad='Kapalı yük vagonu', kur=yuk_vagonu, butce=(6000, 3000, 700), gorus={'on': ((-6, -7, 1.9), (0, 0, 1.9), 44)})])
