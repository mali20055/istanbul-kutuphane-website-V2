"""ist3d.ev12: V12 ev kiti. Dört dönemin sokak evlerine gerçek kabartmalı kiremit, sakin sıva, yan yüz açıklığı, çatkı, moloz kaide ve dipten kirlenme verir.

BİR MODELİ V12'YE GEÇİRME (10–20 satır; kimlik, taban, kapı ve cephe yönü AYNI kalır)
 1. Palet kurulduktan hemen sonra:   ev12.ac(m, dönem, siva)        dönem 340 | 330 | 1453 | 1890; siva: DONEM[...]['siva'] sırası, None: duvara dokunma
      340 ve 330 (ev7.py):     E.palet(m, 340, E.OKRA); E.E12.ac(m, 340, 0)
      1453 (_kit_doku.py):     boya7(m, ...); E12.ac(m, 1453, None); m.over['duvar'] = ('e12-dokuk', {})
      1890 (_kit_doku.py):     palet7(m, ...); E12.ac(m, 1890, None, kiremit='kir')
    m.v12 açıldığında kitlerin kendi dam/besik/besik4/cati7/sirt işlevleri kabartmalı kiremide, ev7'nin lento/denizlik/kaidesi kalın hâline, 1890'ın 'kap*' duvarı
    gerçek bindirme tahtaya kendiliğinden geçer. Bayraksız model eskisi gibi çıkar.
 2. Dam taşması: ev7 besik(..., yan=.17, kapak=(1, 0)); 1453 besik4(..., yan=.2, uc=(True, False)); 1890 cati7(..., sag=.18, sol=.18). kapak/uc'nin ikincisi arka yüzdür:
    0/False arka yüzü iri parçalı çizer (üçgenin yarısı). Kalkana aşık uçları: asik(m, x, x ± .16, [(y, kot), ...]).
 3. Yan yüzlere 1–3 açıklık ver (birinin kepengi kapalı olsun); sokaktan görünen ilk 3 m'ye mutlaka bir tane.
 4. Çatkı (340, 1453): `with yuz(m, a, b) as L: catki(m, L, .25, Z, dik=(u, ...), yat=(kot,), ops=açıklıklar)`. Alt kot kaidenin içinde başlasın, yoksa dikme havada biter.
 5. Kaide: ev7 duvar(kaide=.5–.75) ya da kaide(m, L, h, ops, malzeme). Köşe taşı: kose_tasi(m, x, y, z0, z1, 'kose', ic, geri). Dükkân/kapı üstü: sundurma(...).
    Ahşap kulübe: tahta_duvar + tahta_dam. 1890 duvarı: bindirme (kendiliğinden).
 6. EN SON (bitir/bitir7'den sonra):   kirle(m, {'duvar'}, zt=saçak kotu)       dipten toz, iri ton farkı, saçak altı isi; köşe tonudur, doku ve malzeme eklemez.
 7. python build.py --hizli ile bak; üçgen yakın ≤ 6.000, orta ≤ 600, uzak ≤ 90. Bütçeyi BILGI'de budama değil bilgi olarak ver: butce=BUTCE12.
MALZEMELER  e12-kiremit-{alaturka,lakonya,roma,korint} (kabartmayla bire bir aynı düzen; orta ve uzak düzey aynı dokuyla düz levha), e12-siva (sakin sıva), e12-kusakli (330: sıva + üçer
  sıra tuğla kuşak), e12-dokuk (1453: sıva, dipte ve yer yer altından tuğlalı moloz; 4,8 m'den alçak duvar içindir).
ÖNBELLEK  ortak/doku-cache anahtarı yalnız ad + parametredir: dokular.py'de e12 işlevinin gövdesini ya da varsayılanını değiştirirsen `rm ortak/doku-cache/e12-*` demeden eski doku kullanılır (sessizce).
ÜÇGEN  dam ev başına 2.000–3.900: sokak yüzünde kiremit başına 6, arka yüzde iki üç sıraya 4. Malzeme sayısını artırma: dokular GLB'nin asıl yüküdür.
MOTOR  Taslak yetmez; son karar oyun motorundadır. Tek komut (4 sn paket, kare başına 7–20 sn):
      /tmp/claude-0/s/581040532188/scratchpad/v12/ev-motor/gor.sh 3-ev7-kerpic [--duzey] [--ucus] [--cesit]        önce | sonra: ev-motor/<iş>/levha.jpg
  Motorda çıkan ve kitte giderilen kusurlar; yeni parça yazarken aynısına düşme:
  - Motor sıvaya bir tarama daha bindirir ve çatlak ağı çizer. Paketleyici dokunun ADINA bakıp malzemeyi 'siva' diye işaretler (bundle_assets.SIVA): yeni sıva dokusunun adı e12-siva*, e12-kusakli* ya da
    e12-dokuk* ile başlamalıdır, yoksa duvar harita gibi çatlar. Tahta lifinin yönü de dokudan ölçülür (KERESTE).
  - Saçakta kapağın ağzı aşağıdan görünür: kapak düzlemi ağza yakın durur, taşan ucun altı kapalıdır.
  - Orta ve uzak düzeyin ortalama rengini üretimdeki esitle yakına çeker; bu düzeylere elle karartma koyma.
  - Kalkan kenarındaki dam asıl modelin yatay kutusunun içinde kalmalı: bitişik komşuya payı izi verir.
ÇEŞİT  Aynı evin sokakta yinelenmesi: ortak/cesit12.json {asıl: [{model, pay}]}. Çeşit asıl modelin izini, kapı yerini ve cephesini tutar, kutusu en çok 25 cm taşar; dünya verisi değişmez, paketleyici yapının konumundan
  seçer (codex/atlas/cesit12.py; `python -m unittest cesit12_test`). Örnek: 3-konstantinopolis-1453/ev12-cikmali/build.py (üç iz, sekiz ev, tek dosya).
TARİH  340: Lakonya (kavisli kapak) varsayılan, varlıklı ev ve kamu yapısı için tip='korint' (üçgen kapak). 330: tegula + imbrex. 1453 ve 1890: alaturka oluklu.
"""
import math, random
from math import cos, sin, pi, hypot, sqrt
import numpy as np
from mathutils import Vector
from . import dokular as D
from . import v7 as V
from .dokular import KIREMIT12
BUTCE12 = (6000, 600, 90)
TAU = 2 * pi; V3 = lambda *a: Vector(a)

# ================================================================ doku: altından örgü çıkan sıva
def orgu12(w, h, S, tugla, tas, harc, seed, derz=.017, sakin=0.):
    """Yakından tek tek okunan örgü: köşesi yuvarlak tuğla ve taş, taşın dibinde kararan derz, parça parça ton. Sıralar birlikte dalgalanır (koordinat kayar, kenar yırtılmaz). S: alttan üste [(boy, 'tugla' | 'tas')]."""
    N = D.N; noise, ss, rgb = D.noise, D.ss, D.rgb; r = np.random.default_rng(seed); yy, xx = np.indices((N, N)); y = (N - .5 - yy) / N * h; x = (xx + .5) / N * w
    y = (y + noise(seed + 1, 2.6, 1, 6) * .0045 + noise(seed + 2, 2., 6, 30) * .0016) % h; x = x + noise(seed + 3, 2., 3, 24) * .0035 + noise(seed + 6, 1.8, 20, 120) * .0011
    tot = sum(b for b, _ in S); d = np.zeros((N, N)); K = np.zeros((N, N), int); t = np.zeros((N, N), bool); px = np.zeros((N, N)); py = np.zeros((N, N)); y0 = 0.; k0 = 0
    for sh, cins in S:
        sh *= h / tot; tg = cins == 'tugla'; sat = (y >= y0) & (y < y0 + sh); lo, hi = (.24, .33) if tg else (max(.13, sh * .8), max(.24, sh * 2.1)); c = [0.]
        while c[-1] < w: c.append(c[-1] + r.uniform(lo, hi))
        c = np.array(c) * w / c[-1]; xs = (x[sat] + r.uniform(0, w)) % w; k = np.clip(np.searchsorted(c, xs, side='right') - 1, 0, len(c) - 2); g0, g1 = c[k], c[k + 1]; n = len(c)
        e = r.uniform(-.004, .004, (4, n)) if tg else r.uniform(-.012, .016, (4, n)); eg = r.uniform(-.004, .004, n) if tg else r.uniform(-.03, .03, n); v = y[sat] - y0; u = (xs - g0) / (g1 - g0) - .5
        dx = np.minimum(xs - g0 - derz / 2 + e[0][k], g1 - xs - derz / 2 + e[1][k]); dy = np.minimum(v - derz / 2 + e[2][k] * .5 + u * eg[k], sh - v - derz / 2 + e[3][k] * .5 - u * eg[k]); R = .010 if tg else .030; q = np.hypot(np.maximum(R - dx, 0), np.maximum(R - dy, 0))
        d[sat] = np.where((dx < R) | (dy < R), R - q, np.minimum(dx, dy)); K[sat] = k0 + k; t[sat] = tg; px[sat] = u * 2; py[sat] = v / sh * 2 - 1; k0 += n; y0 += sh
    f = noise(seed + 4, 1.5, 12, 300); g = noise(seed + 5, 2., 4, 60); mk = D.mikro('white_plaster_02'); mc = D.mikro('clay_plaster'); d = d + f * np.where(t, .0009, .0022)
    val = r.normal(1, .095, k0).clip(.76, 1.24); cn = r.random(k0); hu = np.abs(r.normal(.002, .014, k0)); T = rgb(tugla); A = rgb(tas)
    pt = np.where((cn < .10)[:, None], T * np.array([.66, .63, .66]), np.where((cn < .32)[:, None], T * np.array([1.10, 1.07, 1.0]), np.where((cn > .90)[:, None], T * .62 + rgb('#B09A80') * .38, T))); pa = np.where((cn < .16)[:, None], A * np.array([.80, .79, .78]), np.where((cn > .80)[:, None], A * np.array([1.11, 1.09, 1.05]), np.where((cn > .66)[:, None], A * np.array([1.02, .96, .87]), A)))
    if sakin: pa = pa * (1 - sakin) + A * sakin; val = 1 + (val - 1) * (1 - sakin * .6)       # sakin: taşlar birbirine yakın tonda (yeni kesilmiş taş)
    c = np.where(t[..., None], pt[K], pa[K]) * (val[K] * (1 + mk * np.where(t, .05, .07) + f * np.where(t, .05, .045) + g * .04))[..., None] * (1 + np.stack([hu[K], hu[K] * .1, -hu[K]], 2))
    m = ss(d, -.001, .0035); bev = ss(d, 0, np.where(t, .011, .026)); c = c * (.78 + .22 * bev)[..., None]; z = rgb(harc) * (1 + mc * .07 + f * .05)[..., None]; z = z * (1 - .30 * np.exp(-(np.clip(-d, 0, None) / .005) ** 2))[..., None]      # derz taşın dibinde kararır
    eg = r.uniform(-1, 1, (2, k0)); H = np.where(t, .006, .014) * bev * m + m * (r.uniform(0, .006, k0)[K] + (eg[0][K] * px + eg[1][K] * py) * np.where(t, .0010, .0028)) + f * .0005 + mk * .0007 * m + g * np.where(t, .0004, .0022) * m
    b = (ss(noise(seed + 8, 1.9, 5, 130) + g * .4, 1.0, 2.0) * .60)[..., None]; c = c * (1 - b) + rgb(harc) * (1 + mc * .06)[..., None] * b; return c * m[..., None] + z * (1 - m[..., None]), H     # b: sıvaşmış harç
def dokuk13(w=4.8, h=4.8, renk='#ABA08C', sicak='#968872', orgu='karma', tugla='#835F52', tas='#A0978A', harc='#A79D8B', dokuk=.34, dip=1.05, dalga=.55, seed=41, koyu='#5D5548'):
    """1453 duvarı: geniş, sakin parçalar hâlinde kalmış sıva; dipte ve yer yer sıva dökülmüş, altından tuğla sıralı moloz örgü çıkar. dip: dökülmenin duvar dibindeki ortalama boyu (m; doku h'de yineler, h'den alçak duvarda kullan)."""
    N = D.N; noise, ss, rgb = D.noise, D.ss, D.rgb; c, H = D.siva12(w, h, renk=renk, sicak=sicak, seed=seed, dokuk=0, leke=.09); yy = np.indices((N, N))[0]; y = (N - .5 - yy) / N * h; r = random.Random(seed); S = []; t = 0
    while t < h - .1:
        for _ in range(r.choice((2, 3, 3, 4)) if orgu == 'karma' else 1): S.append((.066 * r.uniform(.94, 1.06), 'tugla')); t += .066
        for _ in range(r.choice((1, 2)) if orgu == 'karma' else 0): q = r.uniform(.13, .23); S.append((q, 'tas')); t += q
    o, HO = orgu12(w, h, S, tugla, tas, harc, seed); a = noise(seed + 3, 2.2, 1, 24); f = noise(seed + 4, 1.4, 12, 220); o = o * (1 + a * .06)[..., None]; k = (ss(a + f * .4, .9, 2.2) * .42)[..., None]; o = o * (1 - k) + rgb(harc) * .94 * (1 + f * .04)[..., None] * k; k = (ss(-a + f * .3, .8, 2.4) * .25)[..., None]; o = o * (1 - k) + rgb(koyu) * k
    z = noise(seed + 7, 2.9, 1, 9) * .62 + noise(seed + 8, 2., 6, 70) * .20 + noise(seed + 9, 1.5, 30, 240) * .03; e = np.quantile(z, 1 - dokuk); z = z + 1.35 * np.exp(-(np.clip(y - .15, 0, None) / dip) ** 2) - .15 * dalga; q = ss(z, e - .012, e + .022)
    ken = np.exp(-((z - e + .05) / .06) ** 2) * (z < e); gol = np.exp(-((z - e - .05) / .045) ** 2) * (z >= e); ince = np.exp(-((z - e) / .03) ** 2)       # sıvanın kırık kenarı açık, dibinde gölge
    c = c * (1 - .10 * ken)[..., None] * (1 + .10 * ince * (z < e))[..., None]; c = c * (1 - q)[..., None] + o * (1 - .34 * gol)[..., None] * q[..., None]; return c, H * (1 - q) + (HO - .018) * q
def catki_uzak(w=4.4, h=2.45, renk='#958C7C', agac='#5A4F45', tugla='#84594A', goz=.4, seed=5):
    """Uzak düzeyde ahşap çatkılı duvar: 90 üçgene sığmayan dikme, kuşak ve payanda dokuya çizilir. y = 0 kat döşemesi; bir karo bir kat boyudur."""
    N = D.N; noise, ss, rgb = D.noise, D.ss, D.rgb; r = random.Random(seed); yy, xx = np.indices((N, N)); y = (N - .5 - yy) / N * h; x = (xx + .5) / N * w; c = rgb(renk) * (1 + noise(seed, 2.4, 1, 9) * .05 + noise(seed + 1, 1.6, 8, 90) * .02)[..., None]; X = [0.]; A = np.zeros((N, N))
    while X[-1] < w - 1.0: X.append(X[-1] + r.uniform(.62, 1.05))
    X = [q * w / X[-1] for q in X]
    for i, (a, b) in enumerate(zip(X, X[1:])):
        k = r.random(); A = np.maximum(A, (np.abs(x - a) < .075) | (np.abs(x - a - w) < .075)); ic = (x > a) & (x < b)
        if k < goz: c = np.where((ic & (y < (h if r.random() < .6 else h * .45)))[..., None], rgb(tugla) * (1 + .10 * np.sign(np.sin(y / .066 * pi)))[..., None], c)
        elif k < goz + .22: e = (y - .15) / (h * .75); e = e if r.random() < .5 else 1 - e; A = np.maximum(A, ic & (np.abs(x - a - e * (b - a)) < .075) & (y < h * .85))
        elif k < goz + .40: A = np.maximum(A, ic & (np.abs(y - h * r.uniform(.38, .6)) < .05))
    A = np.maximum(A, (y < .15) | (y > h - .15))[..., None]; c = c * (1 - A) + rgb(agac) * (1 + noise(seed + 2, 1.6, 6, 120) * .06)[..., None] * A; return c, A[..., 0] * .02
D.tanim('e12-dokuk', dokuk13, (4.8, 4.8), rough=.95); D.tanim('e12-dokuk-orgu', dokuk13, (3.2, 3.2), rough=.95); D.tanim('catki-uzak', catki_uzak, (4.4, 2.45), rough=.93)

# ================================================================ kabartmalı kiremit
def _kesit(tip, w, ch, n):
    """Kapak kesiti: [(yan, yükseklik, normal yan, normal yukarı)] soldan sağa."""
    if tip == 'korint': return [(-w / 2, -.012, -.62, .78), (0, ch, -.62, .78), (0, ch, .62, .78), (w / 2, -.012, .62, .78)]
    if n == 4: return [(-w / 2, -.012, -.96, .28), (-w * .37, ch * .64, -.72, .69), (0, ch, 0, 1.), (w * .37, ch * .64, .72, .69), (w / 2, -.012, .96, .28)]       # saçağın görünen ağzı: yuvarlak
    if n > 4: return [(-w / 2 * math.cos(q), ch * math.sin(q) ** .85 if q else -.012, -math.cos(q), max(.12, math.sin(q))) for q in (math.pi * k / n for k in range(n))] + [(w / 2, -.012, 1., .12)]      # 340 ve 330 saçağı: yarım silindir
    if n >= 3: return [(-w / 2, -.012, -.93, .37), (-w * .30, ch * .86, -.50, .87), (w * .30, ch * .86, .50, .87), (w / 2, -.012, .93, .37)]
    return [(-w / 2, -.012, -.85, .53), (0, ch, 0, 1.), (w / 2, -.012, .85, .53)]
class Yuz:
    """Eğik dam yüzünün koordinatı: G(u saçak boyunca, v yukarı, dz yüzden dışarı)."""
    def __init__(s, a, b, c, d, sark=0., dalga=0., tohum=0.):
        s.A, s.B, s.C, s.D = map(Vector, (a, b, c, d)); t = s.B - s.A; s.L = t.length; s.t = t / s.L; w = s.D - s.A if (s.D - s.A).length > 1e-6 else s.C - s.A; s.n = s.t.cross(w).normalized(); s.up = s.n.cross(s.t); s.H = (s.D - s.A).dot(s.up)
        s.lo, s.hi = (s.D - s.A).dot(s.t), (s.C - s.A).dot(s.t); s.duz = abs(s.lo) < .03 and abs(s.hi - s.L) < .03; s.sark = sark if s.duz else 0; s.dalga = dalga if s.duz else 0; s.o = tohum
    def boy(s, u):
        """u kolonunda damın boyu (kırma damda köşeye doğru kısalır)."""
        k = 1.
        if s.lo > .03: k = min(k, u / s.lo)
        if s.L - s.hi > .03: k = min(k, (s.L - u) / (s.L - s.hi))
        return s.H * max(0., k)
    def G(s, u, v, dz=0.):
        q = min(1., max(0., v / s.H)); z = -s.sark * 4 * (u / s.L) * (1 - u / s.L) * (.35 + .65 * q)
        if s.dalga: z += s.dalga * (sin(u * 1.35 + s.o) * cos(v * 1.1 + s.o * 1.7) + .55 * sin(u * 2.9 + v * 1.7 + s.o * 2.3)) * (1 - .6 * q)
        return s.A + s.t * u + s.up * v + s.n * dz + V3(0, 0, z)
def _parca(m, Y, mat, u0, w0, w1, ch0, ch1, z0, z1, v0, v1, tip, dilim, cx, kay, tn, du=0., uv0=None):
    """Tek kapak kiremidi (kaynaşmayan parça: motor uzakta küçük parçaları kendisi eler, altındaki çizili dam kalır)."""
    P0, P1 = _kesit(tip, w0, ch0, dilim), _kesit(tip, w1, ch1, dilim); a = [Y.G(u0 + kay + x, v0, z0 + y) for x, y, *_ in P0]; b = [Y.G(u0 + kay + du + x, v1, z1 + y) for x, y, *_ in P1]; N_ = [Y.t * p + Y.n * q for *_, p, q in P0]; t0 = tuple(k * 1.04 for k in tn); t1 = tuple(k * .72 for k in tn); g0, g1 = uv0 or (v0, v1)
    y = [0.]                                                                   # u yay boyuna göre dağılır: dik yan yüzlerde doku uzamaz
    for p, q in zip(P0, P0[1:]): y.append(y[-1] + hypot(q[0] - p[0], q[1] - p[1]))
    e = [cx + (k / y[-1] - .5) * w0 * .92 for k in y]
    for i in range(len(P0) - 1):
        if tip == 'korint' and i == 1: continue
        m.kart([a[i], a[i + 1], b[i + 1], b[i]], mat, [(e[i], g0), (e[i + 1], g0), (e[i + 1], g1), (e[i], g1)], [N_[i], N_[i + 1], N_[i + 1], N_[i]], [t0, t0, t1, t1])
    return a
def renk12(r, oyna=.075, cesit=0., r2=None):
    """Kiremit başına ton çarpanı: çoğu sıradan, arada pembe/açık ve isli."""
    k = r.random(); t = r.gauss(1., oyna); s = r.gauss(0, .035)
    if k < .07: t *= 1.12
    elif k > .94: t *= .76
    t = min(1.24, max(.60, t)); q = r2.random() / cesit if cesit else 1.                                             # cesit: başka ocağın kiremidi (kül, toprak sarısı, gül, yanık)
    R, G, B = (.86, 1.0, 1.14) if q < .07 else (1.0, 1.06, .95) if q < .20 else (1.05, .94, .94) if q < .27 else (.76, .71, .71) if q < .32 else (1., 1., 1.)
    return tuple(min(1.24, v) for v in (t * R * (1 + s), t * G, t * B * (1 - s * 1.3)))
def kiremit(m, a, b, c, d, tip='alaturka', mat='kiremit', sark=.0, dalga=.016, agiz=True, sik=1, tohum=None, dudak=1, yan=(False, False), ust=None):
    """Kabartmalı dam yüzü (yalnız üst yüz). a-b saçak dışarıdan soldan sağa, c b'nin, d a'nın üstünde (üçgen ve yamuk yüz olur).
    sik=1: tek tek kiremit, 3 dilim (sokak yüzü); 2 ya da 3: iki/üç sırada bir parça, 2 dilim (arka yüz). agiz: saçak ucunda açık kapak ağızları ve sarkan oluk dudakları. dudak: kaç alt sırada kiremit kalınlığı çizilir.
    ust: (kat, boy) ilk boy metrenin üstünde kat sırada bir parça (sokaktan görünmeyen üst dam); kat ≥ 99: orada yalnız doku; None: her yer aynı."""
    kis = getattr(m, 'v12', {}).get('kisma', 0) >= 12; geri = agiz == 'geri'; agiz = 'az' if geri else agiz      # büyük avlulu evin arka saçağı: tek sıra yuvarlak kapak, üstü doku
    T = KIREMIT12[tip]; r = random.Random(m.rng.randrange(1 << 30) if tohum is None else tohum); Y = Yuz(a, b, c, d, sark, dalga, r.uniform(0, 9)); A_, S = T['adim'], T['sira']; N = max(1, round(Y.L / A_)); s = Y.L / N; W0, W1, ch = T['w0'] * s / A_, T['w1'] * s / A_, T['ch']; n3 = 3 if sik == 1 else 2; dn = getattr(m, 'v12', {}).get('donem'); dolu = dn in (340, 330, 1453); eski = dn in (340, 330); sokak = dolu and agiz and sik < 3; dus = {340: .05, 330: .014}.get(dn, .07); kaymis, kopuk, oyn = DONEM.get(dn, {}).get('yip', (.018, 0., .075))     # sokak saçağı elle dizilmiş, ağzı yuvarlak; dus: düşmüş kapak payı
    if Y.duz:                                                                 # oluk yatağı: dalgayı izleyen ızgara; ton oluğun dibinde koyudur (dokuda)
        nu, nv = (max(1, round(Y.L / 1.2)), max(1, round(Y.H / 1.3))) if not kis else (max(1, round(Y.L / 2.6)), 1); X = [Y.L * i / nu for i in range(nu + 1)]; Z = [Y.H * j / nv for j in range(nv + 1)]
        ku = lambda x: x * A_ / s + A_ / 2
        for i in range(nu):
            for j in range(nv): m.poly([Y.G(X[i], Z[j]), Y.G(X[i + 1], Z[j]), Y.G(X[i + 1], Z[j + 1]), Y.G(X[i], Z[j + 1])], mat, [(ku(X[i]), Z[j]), (ku(X[i + 1]), Z[j]), (ku(X[i + 1]), Z[j + 1]), (ku(X[i]), Z[j + 1])], .90)
    else: P = [Y.A, Y.B] + ([Y.C, Y.D] if (Y.C - Y.D).length > 1e-3 else [Y.D]); m.poly(P, mat, [((p - Y.A).dot(Y.t) * A_ / s, (p - Y.A).dot(Y.up)) for p in P], .90)
    kenar_son = [Y.H, Y.H]
    r2 = random.Random(repr((round(Y.L, 3), round(Y.H, 3), r.getstate()[1][:3])))   # yıpranma ayrı zardan: modelin kutusu ve öteki rastlantıları oynamaz
    cst = DONEM[dn]['kiremit'].get('cesit', 0.) if dolu else 0.                  # başka ocaktan kiremidin payı
    of = 0. if Y.duz else .5                                                   # düz yüzde ilk ve son kapak kalkan kenarına oturur
    for i in range(N + (1 if Y.duz else 0)):
        u = (i + of) * s; hh = Y.boy(u); cx = (i + .5) * A_; ek = r.uniform(-.05, .02)
        if hh < .12: continue
        adet = max(1, math.ceil((hh - .04) / (S * sik))); BA = [(j * S * sik, (j + 1) * S * sik) for j in range(adet)]
        if ust and hh > ust[1] + S: g0 = max(1, round(ust[1] / S / sik)) * S * sik; na = max(1, math.ceil((hh - g0 - .04) / (S * ust[0]))); BA = [p for p in BA if p[1] <= g0 + .01] + [(g0 + S * ust[0] * j, g0 + S * ust[0] * (j + 1)) for j in range(na if ust[0] < 99 else 0)]
        if geri: BA = [(0, min(hh, S * 1.6))]
        elif ust and ust[1] == 0: BA = []
        ks = BA[-1][1] if BA else 0.
        if Y.duz and i in (0, N) and hh - ks > .15:                             # üstü doku olan damda da kalkan kenarının kapağı mahyaya kadar sürer
            if kis: kenar_son[i > 0] = max(ks, .05)
            else: k = max(1, round((hh - ks) / 2.6)); BA += [(ks + (hh - ks) * q / k, ks + (hh - ks) * (q + 1) / k) for q in range(k)]
        for j, (b0, b1) in enumerate(BA):
            v0 = b0 + (ek if j else 0) - (.055 if j == 0 and agiz else .02 if j == 0 else .045); v1 = min(hh, b1 + ek + .02)
            if v1 - v0 < .08: continue
            kay, du = r.gauss(0, .007), r.gauss(0, .006); tn = renk12(r, oyn if sik == 1 else oyn * .6, cst, r2)
            es = r.choice((-1, 1)) * .022 if sik == 1 and r.random() < (.04 if dn == 340 else .018) else 0.
            if j == 0 or i in (0, N):
                if es: kay += es; du -= kay * 1.6; v0 -= .05                                                                  # saçak ve kalkan kenarı: eski küçük kayma
            elif sik == 1:
                q_ = r2.random()
                if q_ < kaymis: e_ = r2.choice((-1, 1)) * r2.uniform(.014, .036); kay += e_; du -= e_ * 1.6; v0 -= r2.uniform(.03, .13)      # kaymış kiremit
                q_ = r2.random()
                if q_ < kopuk: r.uniform(-.004, .007); continue                                                               # eksik kapak: altındaki oluk görünür
                if q_ < kopuk * 2.6: v1 = v0 + (v1 - v0) * r2.uniform(.45, .72)                                               # kırık kapak
            nk = n3 if b1 - b0 < S * 1.5 else 2
            if sokak and eski and j == 1 and sik == 1 or geri: nk = 4
            if kis and j == 0 and sik == 3: nk = 3                                                                                # çok büyük blok: ağız yuvarlak kalır, et kalınlığı çizilmez
            if sokak and j == 0:
                if 0 < i < N and r.random() < dus: continue                                                                  # düşmüş kapak: altındaki oluk görünür
                nk = 6 if eski and sik == 1 else 4; v0 += min(.034, abs(r.gauss(0, .018)))
                if 0 < i < N: kay += r.gauss(0, .009); du += r.gauss(0, .014)                                                 # kutu büyümesin: kayma yalnız içeri
            o = _parca(m, Y, mat, u, W0, W1, ch, ch * .84, .017 + r.uniform(-.004, .007), -.002, v0, v1, tip, nk, cx, kay, tn, du)
            if j < dudak and sik == 1 or j == 0 and agiz:                       # görünen kalınlık: ağız halkası
                q = [Y.G(u + kay + x * .80, v0 + .004, .017 + y * .78 - .004) for x, y, *_ in _kesit(tip, W0, ch, nk)]; tk = tuple(k * .70 for k in tn)
                for k in range(len(o) - 1 if not kis else 0):
                    if (o[k + 1] - o[k]).length > 1e-4: m.poly([q[k], q[k + 1], o[k + 1], o[k]], mat, [(cx - .06, v0), (cx + .06, v0), (cx + .06, v0 + .02), (cx - .06, v0 + .02)], tk)
                if j == 0 and agiz:
                    K = [p for k, p in enumerate(q) if k == 0 or (p - q[k - 1]).length > 1e-4]; m.poly(K[::-1], mat, [(cx, .1)] * len(K), .13)
                    if sik > 1: continue
                    w = W0 * .5; m.poly([Y.G(u + kay + x, v, y) for x, v, y in ((w, v0 + .003, .004), (-w, v0 + .003, .004), (0, min(.45, hh * .8), .02))], mat, [(cx, v0), (cx + .1, v0), (cx + .05, .1)], .32)   # taşan kapağın altı: aşağıdan bakınca içi boş halka görünmesin
    if Y.duz:                                                                  # kenar kapağının taşan yarısının altı (kalkandan bakınca boş görünmesin)
        for u, e in ((0., -1), (Y.L, 1)): q = [Y.G(u, -.03, -.004), Y.G(u + e * W0 / 2, -.03, -.006), Y.G(u + e * W0 / 2, kenar_son[e > 0], -.006), Y.G(u, kenar_son[e > 0], -.004)]; m.poly(q[::-1] if e > 0 else q, mat, [(0, 0), (.1, 0), (.1, Y.H), (0, Y.H)], .5)
    if dolu:                                                                   # kapakların arkası dolu: aşağıdan bakınca kiremit altından gök görünmez
        if agiz:
            k = max(1, round(Y.L / 1.6)) if Y.duz or sik < 3 else max(1, round(Y.L / 2.4))
            for i in range(k): u0, u1 = Y.L * i / k, Y.L * (i + 1) / k; m.poly([Y.G(u0, .025, -.05), Y.G(u1, .025, -.05), Y.G(u1, .025, .040), Y.G(u0, .025, .040)], mat, [(.05, .02), (.09, .02), (.09, .05), (.05, .05)], .20)
            for i in range(k if sik > 1 else 0): u0, u1 = Y.L * i / k, Y.L * (i + 1) / k; m.poly([Y.G(u1, -.05, -.006), Y.G(u0, -.05, -.006), Y.G(u0, .03, -.05), Y.G(u1, .03, -.05)], mat, [(.09, .02), (.05, .02), (.05, .05), (.09, .05)], .24)      # yan saçakta kapakların altı da kapalı
        if Y.duz:
            for u, e in ((0., -1), (Y.L, 1)):
                k = 3 if sik < 3 else 1; x = u + e * W0 * .40; o_ = u + e * .004
                for i in range(k): v0, v1 = -.03 + (Y.H + .03) * i / k, -.03 + (Y.H + .03) * (i + 1) / k; q = [Y.G(x, v1, -.008), Y.G(x, v0, -.008), Y.G(x, v0, .030), Y.G(x, v1, .030)]; m.poly(q if e < 0 else q[::-1], mat, [(.05, v1), (.05, v0), (.09, v0), (.09, v1)], .38)
    if agiz and agiz != 'az':                                                  # oluk kiremitlerinin sarkan ucu ('az': yan damda çizilmez)
        duz = tip in ('roma', 'korint') or kis; e0 = .045
        for i in range(N + (0 if Y.duz else 1)):
            u0, u1 = max(0., (i + of - 1 + 2 * (.5 - of)) * s + W0 * .32), min(Y.L, (i + of + 2 * (.5 - of)) * s - W0 * .32)
            if u1 - u0 < .05: continue
            um = (u0 + u1) / 2; kay = r.uniform(-.012, .012); tn = tuple(k * .86 for k in renk12(r)); al = .012 if duz else .034; X = [(u0, -.002), (u0 + (um - u0) * .45, -al), (um + (u1 - um) * .55, -al), (u1, -.002)] if not duz else [(u0, -al + .004), (u1, -al - .002 + r.uniform(-.004, .004))]
            a0 = [Y.G(x, -e0 + kay, z) for x, z in X]; b0 = [Y.G(x, .10, .002) for x, z in X]; c0 = [p - Y.n * .016 for p in a0]; k_ = A_ / s
            for q in range(len(X) - 1):
                m.poly([a0[q], a0[q + 1], b0[q + 1], b0[q]], mat, [(X[q][0] * k_, .02), (X[q + 1][0] * k_, .02), (X[q + 1][0] * k_, .12), (X[q][0] * k_, .12)], tuple(k * 1.12 for k in tn)); m.poly([c0[q], c0[q + 1], a0[q + 1], a0[q]], mat, [(X[q][0] * k_, .02), (X[q + 1][0] * k_, .02), (X[q + 1][0] * k_, .03), (X[q][0] * k_, .03)], tuple(k * .85 for k in tn))
    return Y
def mahya(m, a, b, mat='kiremit', w=.28, h=.12, boy=.42, sark=0., uc=(True, True), tohum=None, otur=.02):
    """Mahya ya da eğik sırt: üst üste binen tek tek kapak sırası; eğri büğrü çizgisi silueti kırar."""
    if m.lod: return
    r = random.Random(m.rng.randrange(1 << 30) if tohum is None else tohum); A, B = Vector(a), Vector(b); L = (B - A).length; t = (B - A) / L; s = t.cross(V3(0, 0, 1)); s = s.normalized(); up = s.cross(t); n = max(1, round(L / boy)); g = L / n; F = lambda e: A + t * e - V3(0, 0, sark * 4 * (e / L) * (1 - e / L)) - up * otur
    for i in range(n):
        e0, e1 = i * g - (.05 if i else .03), (i + 1) * g + .01; k, d0, d1 = r.gauss(0, .010), r.uniform(.008, .022), r.uniform(-.006, .004); tn = renk12(r); t0 = tuple(q * 1.02 for q in tn); t1 = tuple(q * .82 for q in tn); P = _kesit('x', w, h, 3); Q = _kesit('x', w * .86, h * .86, 3); f = F(e0) + up * d0 + s * k; q_ = F(e1) + up * d1 + s * k * .4
        p0 = [f + s * x + up * (y - .02) for x, y, *_ in P]; p1 = [q_ + s * x + up * (y - .02) for x, y, *_ in Q]; N_ = [s * c + up * d for *_, c, d in P]; o = r.uniform(0, 2)
        for j in range(3): m.kart([p0[j], p0[j + 1], p1[j + 1], p1[j]], mat, [(.05 + j * .045, o), (.095 + j * .045, o), (.095 + j * .045, o + g), (.05 + j * .045, o + g)], [N_[j], N_[j + 1], N_[j + 1], N_[j]], [t0, t0, t1, t1])
        if i == 0 and uc[0]: m.poly(p0, mat, [(.12, o)] * 4, .30)
        if i == n - 1 and uc[1]: m.poly(p1[::-1], mat, [(.12, o)] * 4, .30)

# ================================================================ dam: örtü + tahta + mertek + kalkan ucu
def _cubuk(m, p, q, W, h, mat, kapali=False, ton=1.):
    """p içeride, q uçta; W yarım en vektörü, h boy (aşağı). Ön yüz, alt, iki yan (8 üçgen)."""
    z = V3(0, 0, -h); L = (q - p).length; b = 2 * W.length; o = m.rng.uniform(0, 1)
    for P, X, k in (([q - W + z, q + W + z, q + W, q - W], [(0, 0), (b, 0), (b, h), (0, h)], 1.05), ([p - W + z, p + W + z, q + W + z, q - W + z], [(L, 0), (L, b), (0, b), (0, 0)], .8), ([p - W + z, q - W + z, q - W, p - W], [(L, 0), (0, 0), (0, h), (L, h)], .95), ([q + W + z, p + W + z, p + W, q + W], [(0, 0), (L, 0), (L, h), (0, h)], .95)) + ((([p - W, q - W, q + W, p + W], [(L, 0), (0, 0), (0, b), (L, b)], 1.),) if kapali else ()): m.poly(P, mat, [(x + o, y) for x, y in X], ton * k)
def dam(m, a, b, c, d, tip='alaturka', mat='kiremit', kal=.075, sark=.04, dalga=.016, mertek=.5, ic=.5, mw=.095, mh=.12, sik=1, yan=(1, 1), tahta='tahta', ahsap='ahsap', agiz=True, alt=True, tohum=None, ust=None):
    """Bütün dam yüzü. Yakında kabartmalı kiremit, altında tahta, saçakta mertek uçları, kalkan kenarında yan tahtası; orta ve uzak düzeyde aynı çizilmiş kiremitle düz levha (ek üçgen yok).
    a-b saçak dışarıdan soldan sağa (kiremidin alt yüz noktaları), c b'nin, d a'nın üstünde. ic: merteğin saçak ucundan içeri görünen boyu. yan: (sol, sağ) kalkan kenarı açık mı."""
    A, B, C, D = map(Vector, (a, b, c, d)); uc = (C - D).length < 1e-3; P = [A, B, D] if uc else [A, B, C, D]; t = B - A; L = t.length; t /= L; w = D - A if (D - A).length > 1e-6 else C - A; n = t.cross(w).normalized(); up = n.cross(t); T = KIREMIT12[tip]; kk = V3(0, 0, -kal); duz = not uc and abs((D - A).dot(t)) < .03
    if m.lod:
        q = T['ch'] * .45 if m.lod == 1 else 0; m.poly([p + n * q for p in P], mat, [((p - A).dot(t), (p - A).dot(up)) for p in P])
        if m.lod == 1:
            m.poly([A + kk, B + kk, B + n * q, A + n * q], mat, [(0, 0), (L, 0), (L, .1), (0, .1)], .55)
            if alt: m.poly([p + kk for p in P[::-1]], tahta, ton=.6)
            if duz: m.poly([D + kk, A + kk, A + n * q, D + n * q], ahsap); m.poly([B + kk, C + kk, C + n * q, B + n * q], ahsap)
        return
    Y = kiremit(m, a, b, c, d, tip, mat, sark, dalga, agiz, sik, tohum, ust=ust); G = Y.G; H = Y.H
    k = max(2, round(L / 2.1)) if duz and L > 3.6 else 1                                   # alın ve saçak altı aynı noktalarda bölünür: yoksa aralarından gök sızar (kesik beyaz çizgi)
    for i in range(k): u0, u1 = L * i / k, L * (i + 1) / k; m.poly([G(u0, .02) + kk, G(u1, .02) + kk, G(u1, .02), G(u0, .02)], tahta, [(u0, 0), (u1, 0), (u1, .05), (u0, .05)], .75)
    if alt and duz:                                                            # saçak altı tahtası damla birlikte bel verir: düz tek levha ortada kiremidin üstüne çıkar
        for i in range(k): u0, u1 = L * i / k, L * (i + 1) / k; m.poly([p + kk for p in (G(u0, H), G(u1, H), G(u1, .02), G(u0, .02))], tahta, [(H, u0), (H, u1), (0, u1), (0, u0)], .60)
    elif alt: Q = [D, B, A] if uc else P[::-1]; m.poly([p + kk for p in Q], tahta, [((p - A).dot(up), (p - A).dot(t)) for p in Q], .60)
    if duz:
        for u, q, e in ((0., yan[0], -1), (L, yan[1], 1)):
            if not q: continue
            P = [G(u, H) + kk * 1.9, G(u, .0) + kk * 1.9, G(u, 0), G(u, H)]; W = [(H, 0), (0, 0), (0, .15), (H, .15)]; m.poly(P if e < 0 else P[::-1], ahsap, W if e < 0 else W[::-1], .95)                                  # yan tahtası (rüzgâr tahtası)
            k = t * (-e * .035); P = [G(u, .0) + kk * 1.9 + k, G(u, H) + kk * 1.9 + k, G(u, H) + kk + k, G(u, 0) + kk + k]; m.poly(P if e < 0 else P[::-1], ahsap, W, .6); P = [G(u, 0) + kk * 1.9, G(u, H) + kk * 1.9, G(u, H) + kk * 1.9 + k, G(u, 0) + kk * 1.9 + k]; m.poly(P if e < 0 else P[::-1], ahsap, [(0, 0), (H, 0), (H, .035), (0, .035)], .7)
            P = [G(u, 0) + kk * 1.9, G(u, 0) + kk * 1.9 + k, G(u, 0) + k, G(u, 0)]; m.poly(P if e < 0 else P[::-1], ahsap, [(0, 0), (.035, 0), (.035, .1), (0, .1)], 1.05)
    if mertek and duz:
        M_ = max(2, round((L - .3) / mertek)); r = m.rng
        for i in range(M_ + 1): u = .15 + (L - .3) * i / M_ + r.uniform(-.035, .035); q = G(u, .10 + r.uniform(-.04, .04)) + kk; p = G(u, ic) + kk; _cubuk(m, p, q, t * (mw / 2 * r.uniform(.9, 1.1)), mh, ahsap)
def asik(m, x, xd, ys, mat='ahsap', w=.13, h=.16):
    """Kalkan duvarından dışarı uzanan aşık uçları. x duvar yüzü, xd dışarı ucu; ys = [(y, kot), ...] (kot: üst)."""
    if m.lod: return
    for y, z in ys: e = .06 * (1 if xd > x else -1); _cubuk(m, V3(x - e, y, z), V3(xd, y, z), V3(0, w / 2, 0) * (1 if xd > x else -1), h, mat)

def sundurma(m, x0, x1, y, z, cik=.85, dus=.38, tip=None, mat='kiremit', ahsap='ahsap', tahta='tahta', pay=.18):
    """Kapı ya da dükkân üstünde kiremitli küçük saçak: önde boyuna kiriş, iki eğik destek, duvarda yastık. y duvar yüzü (saçak -y'ye), z duvardaki üst kot."""
    a, b, c, d = (x0, y - cik, z - dus), (x1, y - cik, z - dus), (x1, y, z), (x0, y, z)
    if m.lod == 2: m.poly([a, b, c, d], mat); return
    dam(m, a, b, c, d, tip or m.v12['tip'], mat, .05, 0., .010, .42, cik * .8, .07, .075, tahta=tahta, ahsap=ahsap)
    if m.lod: return
    k = lambda p, q, w, h, y_: _cubuk(m, V3(*p), V3(*q), y_, h, ahsap, True); ze = z - dus - .19; e = y - cik * .72; zk = z - dus * .72 - .145
    m.box(x0 + .02, e - .05, zk - .11, x1 - .02, e + .05, zk, ahsap, alt=True)                                                   # ön kiriş
    for x in (x0 + pay, x1 - pay): k((x, y + .04, zk - .62), (x, e - .01, zk - .10), .09, .10, V3(.045, 0, 0)); m.box(x - .05, e - .08, zk - .19, x + .05, y, zk - .10, ahsap, alt=True)

# ================================================================ duvar
def kirle(m, mats, z0=0., zt=None, dip=.85, sacak=.20, renk=(.72, .61, .47), oyna=.05, tohum=3, kalkan='x'):
    """En son çağrılır: dik duvar yüzlerini yükseklik bantlarına böler ve köşe tonuna dipten yükselen tozu, iri yumuşak ton farkını, saçak altı isini işler (doku yinelenmez, ek doku yok). mats: malzeme takma adları. kalkan: normali bu eksende olan yüzler kalkan duvarıdır, saçak isi almaz ('' : hepsi alır)."""
    if m.lod: return                                                           # orta ve uzağın ortalama rengini üretimdeki esitle yakına çeker; burada ayrıca karartma gerekmez
    from mathutils import noise as mn
    KES = [z0 + .16, z0 + .55, z0 + 1.25] + ([zt - .55] if zt else [])
    def ton(p, t0, sac):
        z = p.z - z0; f = mn.noise(p * .55 + V3(tohum * 7.1, 3, 1)) * oyna * 1.6; g = mn.noise(V3(p.x * 1.3 + tohum, p.y * 1.3, 5.)) ; k = min(1., max(0., dip * (math.exp(-max(0, z) / .30) * .95 + math.exp(-max(0, z) / 1.3) * .34) * (1 + g * .55))); s = 1 + f
        if sac: s *= 1 - sacak * min(1., max(0., 1 - (zt - p.z) / .55))
        return tuple(q * s * (1 - k * (1 - c)) for q, c in zip(t0, renk))
    for part, F in m.parts.items():
        R = []; O = {}
        for i, (Q, mat, uv, tn) in enumerate(F):
            oz = m.ozel.pop((part, i), None)
            if mat not in mats or oz or len(Q) < 3: R.append((Q, mat, uv, tn)); O.update({(part, len(R) - 1): oz} if oz else {}); continue
            n = sum(((Q[k] - Q[0]).cross(Q[k + 1] - Q[0]) for k in range(1, len(Q) - 1)), V3(0, 0, 0)); t0 = tn if isinstance(tn, tuple) else (tn,) * 3
            if n.length < 1e-9 or abs(n.normalized().z) > .5: R.append((Q, mat, uv, tn)); continue
            n.normalize(); sac = zt and not (kalkan and abs(n[0 if kalkan == 'x' else 1]) > .7); par = [(list(Q), list(uv))]
            if max(p.z for p in Q) - min(p.z for p in Q) > .5 and all((Q[k] - Q[k - 1]).cross(Q[(k + 1) % len(Q)] - Q[k]).dot(n) > -1e-6 for k in range(len(Q))):
                for zk in KES[:3 + bool(sac)]:
                    Y = []
                    for P, U in par:
                        lo, hi = [], []
                        for (p, u), (q, w) in zip(zip(P, U), zip(P[1:] + P[:1], U[1:] + U[:1])):
                            [k.append((p, u)) for k, y in ((lo, p.z <= zk + .02), (hi, p.z > zk - .02)) if y]                       # kesiğe değen köşe iki parçada da durur (yoksa duvarda üçgen delik açılıyordu)
                            if (p.z < zk - .02) != (q.z < zk - .02) and min(abs(p.z - zk), abs(q.z - zk)) > .02: f = (zk - p.z) / (q.z - p.z); x = (p.lerp(q, f), (u[0] + (w[0] - u[0]) * f, u[1] + (w[1] - u[1]) * f)); lo.append(x); hi.append(x)
                        if len(lo) > 2 and len(hi) > 2: Y += [tuple(map(list, zip(*lo))), tuple(map(list, zip(*hi)))]
                        else: Y.append((P, U))
                    par = Y
            for P, U in par: T_ = [ton(p, t0, sac) for p in P]; R.append((P, mat, U, T_[0])); O[(part, len(R) - 1)] = (None, T_)
        m.parts[part] = R; m.ozel.update(O)

def agac(m, x0, x1, z0, z1, cik=.03, mat='ahsap', yon='x', ton=1., yok='', y=0., d0=0., d1=0.):
    """Duvar çerçevesinde (x duvar boyunca, -y dışarı) tek ağaç: ön yüz ve yan yüzler; lif boyuncadır. yon: 'x' yatık, 'z' dik. yok: çizilmeyen yanlar (a alt, u üst, l sol, r sağ). d0/d1: sol/sağ ucun düşey kayıklığı."""
    o = m.rng.uniform(0, 1); W, H = x1 - x0, z1 - z0; e = y - cik; P = [(x0, e, z0 + d0), (x1, e, z0 + d1), (x1, e, z1 + d1), (x0, e, z1 + d0)]; yat = yon == 'x'
    m.poly(P, mat, [(o, 0), (o + W, 0), (o + W, H), (o, H)] if yat else [(o, 0), (o, W), (o + H, W), (o + H, 0)], ton)
    if m.lod: return
    c = cik; F = dict(a=([(x0, y, z0 + d0), (x1, y, z0 + d1), P[1], P[0]], W, .72), u=([P[3], P[2], (x1, y, z1 + d1), (x0, y, z1 + d0)], W, 1.04), l=([(x0, y, z0 + d0), P[0], P[3], (x0, y, z1 + d0)], H, .9), r=([P[1], (x1, y, z0 + d1), (x1, y, z1 + d1), P[2]], H, .9))
    for k, (Q, L, t) in F.items():
        if k in yok: continue
        m.poly(Q, mat, [(o, 0), (o + L, 0), (o + L, c), (o, c)] if k in 'au' else [(o, 0), (o, c), (o + L, c), (o + L, 0)], ton * t)
def capraz(m, xa, za, xb, zb, w=.11, cik=.028, mat='ahsap', y=0.):
    """Çatkıda eğik payanda (duvar çerçevesinde): (xa, za) alt orta, (xb, zb) üst orta."""
    if m.lod == 2: return
    L = hypot(xb - xa, zb - za); tx, tz = (xb - xa) / L, (zb - za) / L; nx, nz = -tz * w / 2, tx * w / 2; o = m.rng.uniform(0, 1); e = y - cik; P = [(xa - nx, e, za - nz), (xb - nx, e, zb - nz), (xb + nx, e, zb + nz), (xa + nx, e, za + nz)]; s = 1 if tx > 0 else 1
    m.poly(P, mat, [(o, 0), (o + L, 0), (o + L, w), (o, w)], .97)
    if m.lod: return
    for i, j in ((0, 1), (2, 3)): p, q = P[i], P[j]; m.poly([(p[0], y, p[2]), (q[0], y, q[2]), q, p], mat, [(o, 0), (o + L, 0), (o + L, cik), (o, cik)], .85)
def catki(m, L, z0, z1, dik=(), yat=(), ops=(), egik=(), w=.13, cik=.03, mat='ahsap', uclar=True, tavan=True):
    """Ahşap çatkı (duvar çerçevesinde; `with yuz(m, a, b) as L:` içinde çağır): dik u'larında dikme, yat kotlarında kuşak, uçlarda köşe direği, tepede başlık. Açıklıklara (ops: u orta, v alt, w, h) giren parça orada kesilir. egik: [(ua, za, ub, zb)] payandalar. Orta ve uzak düzeyde yalnız ön yüzleri çizilir: `if m.lod == 0` içine ALMA, yoksa düzey geçişinde çatkı kaybolur."""
    if m.lod == 2: cik = .06                                                   # uzakta derinlik titremesin
    r = m.rng; D = list(dik) + ([w / 2, L - w / 2] if uclar else []); O = [(o.u - o.w / 2 - .10, o.u + o.w / 2 + .10, o.v - .10, o.v + o.h + .14) for o in ops]
    def par(a, b, K):
        S = [(a, b)]
        for p, q in K: S = [s for x, y in S for s in ((x, min(y, p)), (max(x, q), y)) if s[1] - s[0] > .06]
        return S
    for u in D:
        q = w * r.uniform(.9, 1.12) / 2
        for a, b in par(z0, z1, [(c, d) for x, y, c, d in O if x < u + q and y > u - q]): agac(m, u - q, u + q, a, b, cik * r.uniform(.8, 1.2), mat, 'z', r.uniform(.88, 1.08), 'au')
    for i, z in enumerate(list(yat) + ([z1 - w * .5] if tavan else [])):
        h = w * r.uniform(.95, 1.15) / 2; k = cik * 1.25
        for a, b in par(0, L, [(x, y) for x, y, c, d in O if c < z + h and d > z - h]): agac(m, a, b, z - h, z + h, k, mat, 'x', r.uniform(.9, 1.06), 'lr', d1=r.uniform(-.012, .012))
    for e in egik: capraz(m, *e, w=w * .85, cik=cik * .9, mat=mat)
def tahta_duvar(m, L, z0, z1, ops=(), mat='tahta', en=.20, cik=.022, yirtik=.05, pasa=False):
    """Tek tek çakılmış dik tahtalar (duvar çerçevesinde): her tahtanın eni, kabarması, tonu ve alt ucu ayrıdır; arkadaki düz duvar aralarda karanlık çizgi olarak kalır. z1: kot ya da u -> kot. Açıklıklarda kesilir. Yalnız yakın düzey."""
    if m.lod: return
    r = m.rng; f = z1 if callable(z1) else (lambda u: z1); u = 0.; i = 0; D53 = (getattr(m, 'v12', None) or {}).get('donem') == 1453; KEN = sorted(e for p in ops for e in (p.u - p.w / 2 - .03, p.u + p.w / 2 + .03)) if (getattr(m, 'v12', None) or {}).get('donem') == 1453 else ()      # 1453: tahta pencere kenarında bütün boyunca kesilmez, enine daralır
    while u < L - .04:
        w = min(L - u, en * r.uniform(.72, 1.25)); w = L - u if L - u - w < .07 else w; w = next((e - u for e in KEN if u + .04 < e < u + w + .05), w); a, b = u + .004, u + w - .005; c = cik * r.uniform(.6, 1.5) + (.012 if i % 2 else 0) if not D53 else .016 + cik * r.uniform(.5, 1.1) + (.006 if i % 2 else 0); t = r.uniform(.80, 1.12); o = r.uniform(0, 2); um = (a + b) / 2; K = [(z0 - r.uniform(0, yirtik), None)]
        kes = sorted((max(p.v - .02, z0), p.v + p.h + .02) for p in ops if abs(p.u - um) < p.w / 2 + (0 if KEN else w * .35)); S = []; alt = z0 - r.uniform(-.01, yirtik)
        for p, q in kes: S.append((alt, p)); alt = q
        S.append((alt, None))
        for p, q in S:
            za, zb = (f(a), f(b)) if q is None else (q, q)
            if min(za, zb) - p < .05: continue
            e0, e1 = r.uniform(-.004, .006), r.uniform(-.004, .006); P = [(a, -c - e0, p), (b, -c - e1, p + r.uniform(-.012, .012)), (b, -c - e1 * .5, zb), (a, -c - e0 * .5, za)]; m.poly(P, mat, [(o + a, p), (o + b, p), (o + b, zb), (o + a, za)], t)
            m.poly([(a, 0, p), (a, -c - e0, p), (a, -c, za), (a, 0, za)], mat, [(o, p), (o + c, p), (o + c, za), (o, za)], t * .6); m.poly([(b, -c - e1, p), (b, 0, p), (b, 0, zb), (b, -c, zb)], mat, [(o, p), (o + c, p), (o + c, zb), (o, zb)], t * .6)
        if pasa and w > .1: m.box(b - .022, -c - .018, z0, b + .024, 0, f(b) - .01, mat)
        u += w; i += 1
YALI = [0.157, 0.3141, 0.4641, 0.607, 0.743, 0.8906, 1.0383, 1.1742, 1.3125, 1.4742, 1.6266, 1.7695, 1.9172, 2.0789, 2.2406, 2.3977]   # 'v7-yalibaski' karosundaki tahta altlarının kotu (2,4 m'lik karo; bütün renklerde aynı)
def bindirme(m, L, z0, z1, ops=(), mat='kap', cik=.021, pay=.09, kenar=(0., 0.), u0=0., alt=True):
    """1890 yalı baskısı kabartması (duvar çerçevesinde): dokudaki her tahta çizgisi gerçek bir bindirme olur, alt kenarı cik kadar taşar ve gölge verir. Düz duvarın önüne eklenir; açıklık çevresinde (pay: pervaz eni) kesilir. alt=False: tahtanın alt kalınlığı çizilmez (yan yüzde yeter). Yalnız yakın düzey."""
    if m.lod: return
    r = m.rng; Z = [k * 2.4 + v for k in range(int(z0 // 2.4) - 1, int(z1 // 2.4) + 1) for v in YALI]; Z = [z0] + [z for z in Z if z0 + .03 < z < z1 - .03] + [z1]
    for a, b in zip(Z, Z[1:]):
        S = [(kenar[0], L - kenar[1])]; zm = (a + b) / 2
        for o in ops:
            if z0 + o.v - pay * .6 < zm < z0 + o.v + o.h + pay * .8: p, q = o.u - o.w / 2 - pay + .01, o.u + o.w / 2 + pay - .01; S = [s for x, y in S for s in ((x, min(y, p)), (max(x, q), y)) if s[1] - s[0] > .03]
        t = r.uniform(.95, 1.04); c = cik * r.uniform(.8, 1.2)
        for x, y in S: m.poly([(x, -c, a), (y, -c, a), (y, -.004, b), (x, -.004, b)], mat, [(x + u0, a + .004), (y + u0, a + .004), (y + u0, b - .004), (x + u0, b - .004)], t); alt and m.poly([(x, 0, a), (y, 0, a), (y, -c, a), (x, -c, a)], mat, [(x + u0, a), (y + u0, a), (y + u0, a + .01), (x + u0, a + .01)], .55)
def tahta_dam(m, a, b, c, d, mat='tahta', kal=.10, en=.23, bindir=.55, sira=2, taslar=0, tas='kose'):
    """Yoksul damı: sıra sıra bindirilmiş, uçları eşit olmayan yarma tahtalar. Uzakta düz levha."""
    Y = Yuz(a, b, c, d, 0., .012, m.rng.uniform(0, 9)); r = m.rng; kk = V3(0, 0, -kal); P = [Y.A, Y.B, Y.C, Y.D]; m.poly([p + Y.n * (.02 if m.lod else 0) for p in P], mat, [((p - Y.A).dot(Y.t), (p - Y.A).dot(Y.up)) for p in P], .92 if m.lod else .55)
    if m.lod == 2: return
    m.poly([p + kk for p in P[::-1]], mat, [((p - Y.A).dot(Y.t), (p - Y.A).dot(Y.up)) for p in P[::-1]], .55)
    for q, w in ((0, 1), (1, 2), (3, 0)): m.poly([P[q] + kk, P[w] + kk, P[w], P[q]], mat, ton=.7)
    if m.lod: return
    g = Y.H / sira; n = max(2, round(Y.L / en)); s = Y.L / n
    for j in range(sira):
        for i in range(n):
            u = (i + .5) * s + r.uniform(-.012, .012); w = s * r.uniform(.42, .56); v0 = j * g - r.uniform(.03, .16) - (.12 if j else 0); v1 = min(Y.H + (.06 if j == sira - 1 else 0), (j + 1) * g + .02); z0 = .030 + (.024 if i % 2 else 0) + (.02 if j else 0); z1 = z0 - (.018 if j < sira - 1 else 0); t = r.uniform(.78, 1.12); o = r.uniform(0, 3); k = r.uniform(-.02, .02); e = r.uniform(-.007, .007)
            A = [Y.G(u - w + k, v0, z0 + e), Y.G(u + w + k, v0 + r.uniform(-.03, .03), z0 - e), Y.G(u + w, v1, z1), Y.G(u - w, v1, z1)]; U = [(o, v0), (o + 2 * w, v0), (o + 2 * w, v1), (o, v1)]; m.poly(A, mat, U, t); d_ = Y.n * .024
            if j == 0: k0, k1 = Y.G(u - w, .22, z0), Y.G(u + w, .22, z0); m.poly([k0 - d_, k1 - d_, A[1] - d_, A[0] - d_], mat, [(o, .22), (o + 2 * w, .22), (o + 2 * w, 0), (o, 0)], t * .5)     # saçaktan taşan ucun altı
            m.poly([A[0] - d_, A[1] - d_, A[1], A[0]], mat, [(o, v0), (o + 2 * w, v0), (o + 2 * w, v0 + .03), (o, v0 + .03)], t * .8)
            for p, q in ((A[3], A[0]), (A[1], A[2])): m.poly([p - d_, q - d_, q, p], mat, [(o, 0), (o, g), (o + .03, g), (o + .03, 0)], t * .62)
    for _ in range(taslar): u, v = r.uniform(.3, Y.L - .3), r.uniform(.2, .9) * Y.H; q = Y.G(u, v, .05); m.kutu(q.x, q.y, q.z, r.uniform(.16, .30), r.uniform(.14, .24), r.uniform(.08, .13), tas)
def kaide(m, L, h, ops=(), mat='moloz', z0=0., gom=.25, cik=.05, oyna=(.62, 1.14), adim=.42, uc=(1, 1)):
    """Üst kenarı düzensiz biten moloz kaide (duvar çerçevesinde): sıva taşın üstünde kırılarak biter. Kapıya gelince kesilir; alçak pencereye değiyorsa altından geçer."""
    if m.lod == 2: return
    r = m.rng; c = [0.] + sorted(e for o in ops if o.v < z0 + h * .5 for e in (o.u - o.w / 2 - .02, o.u + o.w / 2 + .02)) + [L]
    for p, q in zip(c[::2], c[1::2]):
        if q - p < .06: continue
        if m.lod: m.poly([(p, -.03, z0 - gom), (q, -.03, z0 - gom), (q, -.03, z0 + h * .88), (p, -.03, z0 + h * .88)], mat, [(p, z0 - gom), (q, z0 - gom), (q, z0 + h * .88), (p, z0 + h * .88)]); continue
        n = max(1, round((q - p) / adim)); T = []
        for i in range(n + 1):
            u = p + (q - p) * i / n + (r.uniform(-.1, .1) if 0 < i < n else 0); z = z0 + h * r.uniform(*oyna)
            for o in ops:
                if o.v >= z0 + h * .5 and abs(u - o.u) < o.w / 2 + .45: z = min(z, o.v - .14)
            T.append((u, z))
        for (u, z), (s, t) in zip(T, T[1:]):
            m.poly([(u, -cik, z0 - gom), (s, -cik, z0 - gom), (s, -cik * .8, t - .03), (u, -cik * .8, z - .03)], mat, [(u, z0 - gom), (s, z0 - gom), (s, t - .03), (u, z - .03)]); m.poly([(u, -cik * .8, z - .03), (s, -cik * .8, t - .03), (s, .0, t + .015), (u, .0, z + .015)], mat, [(u, z - .03), (s, t - .03), (s, t + .03), (u, z + .03)], .92)
        for (u, z), s in ((T[0], 1), (T[-1], -1)):
            if .01 < u < L - .01: P = [(u, -cik, z0 - gom), (u, .3, z0 - gom), (u, .3, z), (u, -cik * .8, z)]; m.poly(P[::-1] if s > 0 else P, mat, [(y, zz) for _, y, zz in (P[::-1] if s > 0 else P)], .8)
def kose_tasi(m, x, y, z0, z1, mat='tas', ic=1, geri=1, boy=(.42, .26), cik=.012, h=.29):
    """Köşede uzun-kısa dönüşümlü iri taşlar. (x, y) köşe; ic: +1 taş x'in artan yönüne uzanır; geri: +1 yan yüz +y'ye uzanır."""
    if m.lod == 2: return
    r = m.rng; z = z0; i = 0
    while z < z1 - .10:
        b = min(z1, z + h * r.uniform(.72, 1.30)); L0, L1 = boy if i % 2 else boy[::-1]; L0 *= r.uniform(.74, 1.18); L1 *= r.uniform(.74, 1.18); c = cik * r.uniform(.7, 1.3); X, Y_ = x - ic * c, y - geri * c; x1, y1 = x + ic * L0, y + geri * L1; g = .012; t = r.uniform(.86, 1.10); a_, b_ = z + g, b - g; o = r.uniform(0, 3)
        F = [([(X, Y_, a_), (x1, Y_, a_), (x1, Y_, b_), (X, Y_, b_)], L0), ([(X, y1, a_), (X, Y_, a_), (X, Y_, b_), (X, y1, b_)], L1)]
        for Q, L in F: Q = Q if ic * geri > 0 else Q[::-1]; U = [(o, a_), (o + L, a_), (o + L, b_), (o, b_)]; m.poly(Q, mat, U if ic * geri > 0 else [(o + L, a_), (o, a_), (o, b_), (o + L, b_)], t)
        if m.lod == 0:
            Q = [(X, Y_, b_), (x1, Y_, b_), (x1, y, b_), (x, y, b_), (x, y1, b_), (X, y1, b_)]
            for K in ([Q[0], Q[1], Q[2], Q[3]], [Q[0], Q[3], Q[4], Q[5]]): m.poly(K if ic * geri > 0 else K[::-1], mat, ton=t)
            Q = [(x1, Y_, a_), (x1, y, a_), (x1, y, b_), (x1, Y_, b_)]; m.poly(Q if ic * geri > 0 else Q[::-1], mat, ton=t * .8)
        z = b; i += 1

# ================================================================ dönem anahtarı
DONEM = {   # sıva tonları referans karelerden gözle okunmuştur; hepsi az doygun
    340: dict(tip='lakonya', yip=(.12, .018, .12), kiremit=dict(renk='#A1705A', kir=.30, liken=.24, oynak=.105, eksik=.018, cesit=.85), siva=[dict(renk='#D3CCBF', sicak='#C3B49C', dokuk=.028, seed=3), dict(renk='#BEA988', sicak='#A98F6C', astar='#9A8766', dokuk=.022, seed=11, leke=.08), dict(renk='#C6B293', sicak='#B19A78', seed=19)]),
    330: dict(tip='roma', yip=(.06, .008, .10), kiremit=dict(renk='#A66E54', kir=.24, liken=.14, seed=7, oynak=.09, eksik=.008, cesit=.5), siva=[dict(renk='#CFC4B4', sicak='#C0AE96', astar='#B2A084', seed=23), dict(renk='#B4967A', sicak='#A38468', seed=31), dict(renk='#C9B188', sicak='#B79A72', seed=37)]),
    1453: dict(tip='alaturka', yip=(.13, .018, .12), kiremit=dict(renk='#8F6853', kir=.40, liken=.30, seed=11, oynak=.105, eksik=.018, cesit=.7), siva=[dict(renk='#B4AA97', sicak='#A19480', dokuk=.02, leke=.065, seed=41), dict(renk='#A98F6F', sicak='#957A5B', dokuk=.02, leke=.065, seed=43), dict(renk='#A88672', sicak='#94735F', seed=47)]),
    1890: dict(tip='alaturka', kiremit=dict(renk='#A06A53', kir=.26, liken=.16, seed=5), siva=[dict(renk='#CFC4AC', sicak='#BDAA8A', seed=53), dict(renk='#B98A64', sicak='#A67953', seed=59), dict(renk='#C2A878', sicak='#AE9364', seed=61)])}
def ac(m, donem, siva=0, tip=None, duvar='duvar', kiremit='kiremit', **ek):
    """Modeli V12'ye geçirir: palet kurulduktan HEMEN sonra çağır. siva: DONEM listesindeki sıra (None: duvar malzemesine dokunma). tip: kiremit türü. ek: takma ad -> malzeme."""
    K = DONEM[donem]; tip = tip or K['tip']; m.v12 = dict(donem=donem, tip=tip); m.over[kiremit] = (f'e12-kiremit-{tip}', dict(K['kiremit']))
    if siva is not None and duvar: m.over[duvar] = ('e12-siva', dict(K['siva'][siva]))
    m.over.update(ek)
    if m.lod == 2: m.over = {k: (a, {**d, 'iki_yuz': True}) for k, (a, d) in m.over.items()}
