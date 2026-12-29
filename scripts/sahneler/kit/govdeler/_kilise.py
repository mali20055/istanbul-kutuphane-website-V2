"""Bizans kilise kiti: yaşlı örgüler, kemer şeritleri, kasnaklı kubbe (dalgalı saçak), apsis, haç kolu tonozu.
Kariye/Pammakaristos/Pantokrator YAKIN-PLAN'larındaki ortak öğeler (K1-K8). Hepsi yerel eksende; m.at ile yerleştirilir."""
from _bizans import *

def soluk(hx, d=.67, a=.97):
    """Yüzyıllık tuğla: parlaklık korunur, doygunluk düşer, ton hafif gül-kahveye kayar (fotoğraflarla ayarlandı: Pantokrator 02/04, Aya İrini 05, Küçük Ayasofya 03)."""
    r, g, b = (int(hx[i:i + 2], 16) for i in (1, 3, 5)); l = .3 * r + .59 * g + .11 * b; q = [a * (l + d * (v - l)) for v in (r, g, b)]; q[2] += 3
    return '#%02X%02X%02X' % tuple(int(max(0, min(255, v))) for v in q)

def orgu_yasli(w=6., h=6., sira=((5, 'tugla', .085), (5, 'tas', .22)), tas='#B9AD98', tugla='#A5593F', harc='#CDBDA4', derz=.034, yama=.10, akinti=.12, uzun=(.3, .7), seed=21, sivali=.035):
    """Yaşlı almaşık: sıra düzeni + onarım yamaları + yağmur izi + is/kir lekesi + yer yer sıva kalıntısı. Tuğla rengi soluk() ile yaşlandırılır."""
    tugla = soluk(tugla); harc = soluk(harc, .72, 1.02); derz *= 1.18
    s = [(b, k) for n, k, b in sira for _ in range(n)]; p = sum(b for b, _ in s); s = s * max(1, round(h / p)); kw = dict(tugla=tugla, uzun=uzun, kabar=.009, egri=.005, jitter=.165, ton=.032)
    c, H = D.orgu(w, h, siralar=s, tas=tas, harc=harc, derz=derz, seed=seed, **kw)
    n = D.noise(seed + 11, 2.6, 2, 30) + D.noise(seed + 12, 1.6, 8, 120) * .18
    if yama:
        c2, H2 = D.orgu(w, h, siralar=[(.2, 'tas'), (.09, 'tugla'), (.25, 'tas'), (.16, 'tas'), (.09, 'tugla'), (.09, 'tugla')] * max(1, round(h / .88)), tas='#AB9F8B', harc='#C2B49C', derz=.045, seed=seed + 7, **{**kw, 'egri': .012, 'kabar': .016})
        e = np.quantile(n, 1 - yama); k = D.ss(n, e - .02, e + .06); c = c * (1 - k[..., None]) + c2 * k[..., None]; H = H * (1 - k) + (H2 - .005) * k
    if sivali:
        e = np.quantile(-n, 1 - sivali); k = D.ss(-n, e - .01, e + .03); r = D.rgb('#D9CDB6') * (1 + D.noise(seed + 15, 1.9, 2, 90) * .035)[..., None]; c = c * (1 - k[..., None]) + r * k[..., None]; H = H * (1 - k) + (H.max() + .012) * k
    a = np.clip(D.noise(seed + 13, 1.7, 1, 90, aniso=(.4, 3.2)), 0, 2.5); b = D.noise(seed + 14, 2.4, 1, 8)
    k = .34 * D.ss(D.noise(seed + 16, 1.9, 1, 14) + D.noise(seed + 17, 1.4, 14, 120) * .25, .35, 1.7); g = (c * [.3, .59, .11]).sum(2, keepdims=True); c = c * (1 - k[..., None]) + g * np.array([.80, .775, .74]) * k[..., None]   # gri is ve kir lekesi
    return np.clip(c * (1 - a * akinti * .5 + b * .055)[..., None], 0, 1), H
orgu_yasli.__name__ = 'orgu_yasli_3'                                                    # önbellek anahtarı
_T = lambda ad, hh=6., **k: D.tanim(ad, orgu_yasli, (6, hh), **k)
_T('almasik-55', 6.1)                                                                    # 5 tuğla / 5 taş (Aya İrini üst duvar)
_T('almasik-43', 6.0, sira=((4, 'tugla', .085), (3, 'tas', .22)), seed=23)                # Geç Bizans (Kariye, Pammakaristos)
_T('almasik-31', 5.4, sira=((3, 'tugla', .09), (1, 'tas', .27)), seed=25)                 # Paleologos süslü cephe
_T('tugla-gomme', 6., sira=((1, 'tugla', .125),), derz=.075, harc='#CDAE93', tugla='#A85D44', yama=.05, seed=27)   # gömme (gizli) tuğla, Komnenos: geniş pembe harç
_T('tugla-kalin', 6., sira=((1, 'tugla', .10),), derz=.05, harc='#CCAE92', tugla='#A4583F', yama=.10, seed=29)    # 6. yy kalın harçlı tuğla
_T('tugla-yasli', 6., sira=((1, 'tugla', .085),), derz=.036, harc='#C6AA8F', yama=.08, seed=31)
_T('kesme-yasli', 6., sira=((1, 'tas', .32), (1, 'tas', .28), (1, 'tas', .36)), uzun=(.5, 1.1), derz=.014, yama=.12, seed=33)
_td = tonoz_dam
def tonoz_dam(m, *a, **k):
    """Uzak seviyede taşma küçülür: ince tek yüzlü saçak alttan ters görünmesin."""
    if m.lod == 2: k['tas'] = .08
    return _td(m, *a, **k)
KLS = {'duvar': ('almasik-55', {}), 'tugla': ('tugla-yasli', {}), 'kemer': ('tugla-bizans', dict(tugla=soluk('#A5593F'), harc='#C4B5A0')), 'tas': ('kesme-tas-kucuk', dict(tas='#B9AD98')), 'alt': ('kesme-yasli', {}), 'kursun': ('kursun', dict(renk='#8C939B')),
       'kiremit': ('kiremit-bizans', {}), 'mermer': ('mermer-yasli-duz', {}), 'pen': ('p-bizans', {}), 'yer': ('toprak', dict(renk='#A79A80'))}
K1 = ('kemer', .28, .035)
def kapsa(m, **k): m.over = {**KLS, **{a: (b if isinstance(b, tuple) else (b, {})) for a, b in k.items()}, **m.over}
def P(u, v, w=1.2, h=2.4, d=.3, k=0, ke=.14, kemer=K1, dolgu='pen', tip='kemer', **q): return Op(u, v, w, h, tip, derin=d, dolgu=dolgu, kemer=kemer, kademe=k, kademe_en=ke, kademe_derin=.13, **q)
def nis(u, v, w, h, d=.35, k=1, dolgu='duvar', **q): return Op(u, v, w, h, 'kemer', derin=d, dolgu=dolgu, kemer=q.pop('kemer', K1), kademe=k, kademe_en=.16, kademe_derin=.15, **q)
def kapi_m(u, v, w, h, d=.4, tip='dik', dolgu='k-ahsap', c=('mermer', .32, .07), **q): return Op(u, v, w, h, tip, derin=d, dolgu=dolgu, cerceve=c, **q)

def halka(m, p0, p1, u, z, R, en, mat='kemer', c=.06, a0=0, a1=180, n=14):
    """Duvar yüzünde kemer şeridi (kabartma halka): merkez (u, z), iç yarıçap R. p0→p1 dışarıdan soldan sağa."""
    if m.lod == 2: return
    n = n if m.lod == 0 else max(4, n // 3); L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L; f = lambda a, r, d: (p0[0] + tx * (u + r * cos(a)) + ty * d, p0[1] + ty * (u + r * cos(a)) - tx * d, z + r * sin(a)); s = 0
    for i in range(n):
        a, b = radians(a0 + (a1 - a0) * i / n), radians(a0 + (a1 - a0) * (i + 1) / n); l = (b - a) * (R + en); m.poly([f(a, R, c), f(a, R + en, c), f(b, R + en, c), f(b, R, c)], mat, [(0, s), (en, s), (en, s + l), (0, s + l)]); s += l
        if m.lod == 0: m.poly([f(a, R + en, c), f(a, R + en, 0), f(b, R + en, 0), f(b, R + en, c)], mat); m.poly([f(b, R, c), f(b, R, 0), f(a, R, 0), f(a, R, c)], mat)

def hac(m, x, y, z, h=1.3):
    """Kubbe tepesi haçı: küçük küre + iki kollu yalın haç (~40 üçgen)."""
    if m.lod == 2: return
    with m.at(x, y, z - .05): 
        if m.lod == 0: m.torna([(.05 * h, 0), (.12 * h, .10 * h), (.12 * h, .2 * h), (.03 * h, .3 * h)], 6, 'demir')
        m.kutu(0, 0, .28 * h if m.lod == 0 else 0, .06 * h, .05 * h, .72 * h if m.lod == 0 else h, 'demir'); m.kutu(0, 0, .72 * h, .36 * h, .045 * h, .06 * h, 'demir', alt=True)

def tepe_isareti(m, x, y, z, h, hal='1453'): hac(m, x, y, z, h) if hal == '1453' else m.alem(x, y, z, h * 1.5, 'yaldiz', 'hilal' if h >= 1 else 'boncuk')     # küçük kubbelerde yalnız boğumlu topuz

def dalgali_kubbe(m, Rf, n, zf, zt, mat='kursun', dalga=0., tas=.22, halka=7, alt=3, kal=.14, ici=.0):
    """n yüzlü kasnağa oturan kurşun kubbe. Rf kasnağın kenar ortası yarıçapı, dalga: her yüzün ortasında saçağın yükselmesi.
    ici: dilim arası içbükeylik (şemsiye kubbe)."""
    H_ = zt - zf; R_ = Rf + tas; cap = H_ < .8 * R_; Rs = (R_ * R_ + H_ * H_) / (2 * H_); t0 = math.asin(min(1, R_ / Rs))
    pr = lambda j: (Rs * sin(t0 * (1 - j)) / R_, (Rs * cos(t0 * (1 - j)) - Rs + H_) / H_) if cap else (cos(j * pi / 2), sin(j * pi / 2))
    alt = {0: (2 if dalga and n > 10 else alt) if dalga or ici else 1, 1: 2 if dalga and n < 10 else 1, 2: 1}[m.lod]; dalga = dalga if alt > 1 else 0; halka = {0: halka, 1: 4, 2: 2 if Rf > 1.6 else 1}[m.lod]; o = -pi / 2 - pi / n; G = []
    for j in range(halka + 1):
        f = j / halka * pi / 2; pc, ps = pr(j / halka); R = []
        for i in range(n * alt):
            t = (i % alt) / alt; a = o + TAU * (i / alt) / n; c = cos(pi / n) / cos(TAU / n * (t - .5)) if n < 24 else 1
            w = sin(pi * t) if dalga else 0; r = (Rf + tas) / cos(pi / n) * c; r = r * pc * (1 - ici * sin(pi * t) * sin(min(1, 2.2 * f) * pi)); R.append((r * cos(a), r * sin(a), zf + H_ * ps + dalga * w * (1 - ps) ** 1.5))
        G.append(R)
    N = n * alt
    for j in range(halka):
        for i in range(N):
            k = (i + 1) % N; q = [G[j][i], G[j][k], G[j + 1][k], G[j + 1][i]]; uu = [(i * TAU * Rf / N, G[j][i][2]), ((i + 1) * TAU * Rf / N, G[j][k][2]), ((i + 1) * TAU * Rf / N, G[j + 1][k][2]), (i * TAU * Rf / N, G[j + 1][i][2])]
            if j == halka - 1: q = [q[0], q[1], (0, 0, zt)]; uu = uu[:2] + [((i + .5) * TAU * Rf / N, zt)]
            m.poly(q, mat, uu)
    if m.lod < 2:
        for i in range(N):                                             # saçak kalınlığı + altı
            k = (i + 1) % N; a, b = G[0][i], G[0][k]; d = lambda p: (p[0], p[1], p[2] - kal); e = lambda p: (p[0] * .93, p[1] * .93, p[2] - kal); m.poly([d(a), d(b), b, a], mat); m.poly([e(a), e(b), d(b), d(a)][::1], mat)

def kasnak(m, R, n, z0, h, zt, mat='tugla', pen=None, dalga=0., sut=.0, kad=1, saca='kemer', dolu=(), nk=(.16, .14), hac_h=1.2, atla=1, kub='kursun', halka_=7):
    """Çokgen kasnak + kubbe: her yüzde kademeli kemerli pencere; köşede yarım sütunce; dalga>0 → yüz üstleri yay (dalgalı saçak).
    pen=(w, h, v). dolu: penceresiz yüz numaraları. Yerel merkezde."""
    if m.lod == 2: n = min(n, (getattr(m, 'uzak_n', 8) if R < 4 else max(8, getattr(m, 'uzak_n', 8))) if R > 1.5 else 6)
    xy = cokgen(R, n); L = 2 * R * math.tan(pi / n); zs = z0 + h
    for i in range(n):
        p, q = xy[i], xy[(i + 1) % n]
        o = [Op(L / 2, pen[2], pen[0], pen[1], 'kemer', derin=.22, dolgu='pen' if i not in dolu else mat, kademe=kad, kademe_en=nk[0], kademe_derin=nk[1], uzakta=False)] if pen and i % atla == 0 else []
        m.duvar(p, q, z0, zs, mat, o, tepe=[(u, z) for u, z in yay(L / 2, L * .98, zs, dalga, {0: 4, 1: 2, 2: 1}[m.lod])] if dalga and m.lod < 2 else None)
        if m.lod == 0:
            if dalga: halka_y(m, p, q, L, zs, dalga, saca)
            else: m.silme([p, q], zs - .26, [(0, 0), (.10, .07), (.10, .13), (.18, .19), (.18, .26)], saca, kapali=False, lodmax=0)
        if sut and m.lod == 0:
            with m.at(p[0] * (1 + sut * .15 / R), p[1] * (1 + sut * .15 / R)): m.torna([(sut, z0), (sut, zs - .02)], 6, mat)
    dalgali_kubbe(m, R, n, zs, zt, kub, dalga, halka=halka_); hac(m, 0, 0, zt, hac_h) if hac_h else None

def halka_y(m, p, q, L, z, f, mat, en=.2, c=.12):
    """Yüz üstündeki yay saçak şeridi (kirpi yerine çıkıntılı tuğla bandı)."""
    A = yay(L / 2, L * .98, z, f, 4); tx, ty = (q[0] - p[0]) / L, (q[1] - p[1]) / L; g = lambda u, zz, d: (p[0] + tx * u + ty * d, p[1] + ty * u - tx * d, zz)
    for (u0, a), (u1, b) in zip(A, A[1:]): m.poly([g(u1, b - en, c), g(u0, a - en, c), g(u0, a, c), g(u1, b, c)], mat); m.poly([g(u1, b - en, 0), g(u0, a - en, 0), g(u0, a - en, c), g(u1, b - en, c)], mat)

def apsis(m, R, n, z0, z1, mat='duvar', ops=None, zt=None, cati='kursun', saca='kemer', aci=180, sil=True, don=0, egik=False):
    """Dışa (+Y) çıkan n yüzlü apsis; yerel merkez kordon ortası. ops(i, L) → Op listesi. Damı yarım çokgen külah/yarım kubbe."""
    if m.lod == 2 and (n > 4 or R < 2.2): n, ops = 3 if R > 2.2 else 2, None
    A = [radians(90 - aci / 2 + aci * i / n) for i in range(n + 1)]; r = R / cos(radians(aci / 2 / n)); xy = [(r * cos(a), r * sin(a)) for a in A]; xy[0] = (r * cos(A[0]), max(0, r * sin(A[0]))); xy[-1] = (r * cos(A[-1]), max(0, r * sin(A[-1])))
    for i in range(n): L = hypot(xy[i + 1][0] - xy[i][0], xy[i + 1][1] - xy[i][1]); m.duvar(xy[i], xy[i + 1], z0, z1, mat, ops(i, L) if ops else ())
    if don and m.lod < 2:                                                  # apsis duvardan genişse uçların geri dönüşü (yan yarık kalmasın)
        for p, q in (((xy[0][0], -don), xy[0]), (xy[-1], (xy[-1][0], -don))): m.poly([(*p, z0), (*q, z0), (*q, z1), (*p, z1)], mat)
    if sil: m.silme(xy, z1 - .3, [(0, 0), (.10, .08), (.10, .15), (.22, .22), (.22, .30)], saca, kapali=False, lodmax=0)
    zt = zt or z1 + R * .55; hk = 1 if egik else {0: 4, 1: 2, 2: 1}[m.lod]; G = []      # egik: yarım kubbe yerine duvara yaslanan düz eğimli dam
    for j in range(hk + 1): f = j / hk * pi / 2; G.append([(x * (1 + .3 / R) * cos(f), (y * (1 + .3 / R)) * cos(f), z1 + (zt - z1) * sin(f)) for x, y in xy])
    for j in range(hk):
        for i in range(n): q = [G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]]; m.poly(q if j < hk - 1 else [q[0], q[1], (0, 0, zt)], cati)
    if m.lod == 0:                                                         # dam eteği: düşey alın + aşağı bakan halka (sokaktan dam altında gök görünmesin)
        ka = min(.10, (zt - z1) * .5); I = [(x * (1 - .04 / R), y * (1 - .04 / R)) for x, y in xy]; tek = getattr(m, 'ince_sacak', 0)
        for i in range(n):
            a, b = G[0][i], G[0][i + 1]; a1, b1 = (a, b) if tek else ((*a[:2], z1 - ka), (*b[:2], z1 - ka))
            if not tek: m.poly([a1, b1, b, a], cati)
            m.poly([(*I[i], z1 - ka), (*I[i + 1], z1 - ka), b1, a1], cati)
    if m.lod < 2: m.fill([(xy[0][0], 0, z1 - .4)] + [g[0][:1] + (0,) + g[0][2:] for g in G[:-1]] + [(0, 0, zt)] + [g[-1][:1] + (0,) + g[-1][2:] for g in G[:-1][::-1]] + [(xy[-1][0], 0, z1 - .4)], cati)   # arka (kilise) yüzü
    return xy

def kol(m, w, z0, zs, f, derin, mat='duvar', ops=(), dam='kursun', kemer=None, tas=.3, n=10, sil=True):
    """Haç kolu / çapraz tonoz cephesi: y=0 düzleminde yay tepeli duvar, arkaya (+Y) uzanan kurşun beşik dam."""
    T = yay(w / 2, w, zs, f, {0: n, 1: 4, 2: 3}[m.lod]); m.duvar((-w / 2, 0), (w / 2, 0), z0, zs, mat, ops, tepe=T); tonoz_dam(m, 0, w, zs, f, -tas, derin, dam, n)
    if kemer and m.lod == 0 and f > w * .35: halka(m, (-w / 2, 0), (w / 2, 0), w / 2, zs, w / 2 - kemer, kemer * .8, 'kemer', .06)

def kirpi(m, xy, z, mat='kemer', kapali=True, h=.42):
    """Saçak: testere dişi tuğla sırası + iki çıkma bant."""
    if m.lod == 2: return
    m.silme(xy, z, [(0, 0), (.08, .05), (.08, .12), (.13, .13), (.13, .26), (.24, .28), (.24, h)], mat, kapali=kapali, lodmax=0)
    if m.lod == 0:
        q = list(xy) + ([xy[0]] if kapali else [])
        for a, b in zip(q, q[1:]):
            L = hypot(b[0] - a[0], b[1] - a[1]); nx, ny = (b[1] - a[1]) / L * .12, -(b[0] - a[0]) / L * .12; disli(m, (a[0] + nx, a[1] + ny), (b[0] + nx, b[1] + ny), z + .13, mat, .09, .5, .13)

# ---------------------------------------------------------------- çok ışıklı pencere dolguları (tek açıklık içinde, normal haritalı)
def coklu_pencere(en=4., boy=5., isik=((.5, .26, .84), (.19, .20, .62), (.81, .20, .62)), korkuluk=.22, tugla='#A5593F', harc='#CBB096', mermer='#D9CFBD', goz=.22, seed=45, **k):
    """Kemerli büyük niş içi: tuğla alan, mermer sütunçeli ışıklar (merkez, en, tepe oranı), altında mermer korkuluk levhaları."""
    tugla = soluk(tugla); harc = soluk(harc, .72)
    x, y = D._uv(); n = D.noise(seed, 1.8, 2, 60); X, Y = x * en, y * boy; r = np.floor(Y / .09); fy = Y / .09 - r; fx = X / .36 + (r % 2) * .5; fx = fx - np.floor(fx); br = D.ss(np.minimum(fy, 1 - fy), .14, .24) * D.ss(np.minimum(fx, 1 - fx), .03, .07)
    c = D.rgb(harc) * (1 - br[..., None]) + D.rgb(tugla) * (1 + n * .07)[..., None] * br[..., None]; H = br * .008; bol = korkuluk > 0
    for u, w, t in isik:
        a = w / 2 * en; zt = t * boy - a; dx = np.abs(X - u * en); d = np.where(Y > zt, np.hypot(dx, np.maximum(0, Y - zt)), dx)
        ke = (d < a + .30) & (Y > zt); q = (np.arctan2(np.maximum(1e-3, Y - zt), X - u * en) * (a + .15) / .09) % 1; kb = D.ss(np.minimum(q, 1 - q), .12, .22); c = np.where(ke[..., None], D.rgb(harc) * (1 - kb[..., None]) + D.rgb(tugla) * .94 * kb[..., None], c); H = np.where(ke, kb * .012 + .02, H)
        me = (d < a + .13) & (Y <= zt); c = np.where(me[..., None], D.rgb(mermer) * (1 + n * .04)[..., None], c); H = np.where(me, .05, H)
        ic = (d < a) & (Y > korkuluk * boy); gx = (X - u * en) / abs(goz); gy = Y / abs(goz); g = (goz > 0) * D.ss(np.maximum(np.abs(gx % 1 - .5), np.abs(gy % 1 - .5)), .34, .40); cc = D.rgb('#26292B') * (1 - g[..., None]) + D.rgb('#C9C1B0') * g[..., None]; c = np.where(ic[..., None], cc, c); H = np.where(ic, -.10 + g * .03, H)
        if bol: kk = (d < a + .13) & (Y <= korkuluk * boy); e = np.minimum(np.minimum(a + .13 - dx, Y), korkuluk * boy - Y); c = np.where(kk[..., None], D.rgb(mermer) * (.96 + .06 * D.ss(e, .06, .1) + n * .04)[..., None], c); H = np.where(kk, .03 + .02 * (e > .09), H)
    return np.clip(c, 0, 1), H
coklu_pencere.__name__ = 'coklu_pencere_2'
D.tanim('p-uclu', coklu_pencere, None, rough=.7); D.tanim('p-ikili', coklu_pencere, None, rough=.7, en=2.6, boy=4.2, isik=((.28, .36, .78), (.72, .36, .78)))
D.tanim('p-uclu-es', coklu_pencere, None, rough=.7, isik=((.5, .24, .82), (.19, .24, .74), (.81, .24, .74)))

# ---------------------------------------------------------------- haç-kare gövde
def hacli_cephe(m, p0, p1, z0, zs, kollar, mat='duvar', ops=(), n=10, serit=.42, sil=True, kemer=True):
    """Üst kenarı haç kolu yaylarıyla dalgalanan duvar. kollar: [(uc, w, zuz, f)] (duvar boyunca merkez, en, üzengi kotu, yay yüksekliği)."""
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); T = []
    for uc, w, zu, f in sorted(kollar, key=lambda k: -k[0]): T += [(uc + w / 2, zs), *yay(uc, w - .002, zu, f, {0: n, 1: 4, 2: 3}[m.lod]), (uc - w / 2, zs)]
    m.duvar(p0, p1, z0, zs, mat, ops, tepe=[(u, z) for u, z in T if 0 <= u <= L])
    if m.lod == 0:
        for uc, w, zu, f in kollar:
            if kemer and f > .3 * w: halka(m, p0, p1, uc, zu, w / 2 - serit * 1.5, serit, 'kemer', .06, 0, 180, n)
        if sil:                                                         # köşe bölmelerinin düz saçağı
            K = sorted((uc - w / 2, uc + w / 2) for uc, w, *_ in kollar); B = [0] + [x for q in K for x in q] + [L]; tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L
            for a, b in zip(B[::2], B[1::2]):
                if b - a > .5: m.silme([(p0[0] + tx * a, p0[1] + ty * a), (p0[0] + tx * b, p0[1] + ty * b)], zs - .3, [(0, 0), (.10, .07), (.10, .15), (.22, .20), (.22, .30)], 'kemer', kapali=False, lodmax=0)

def hac_dami(m, x0, y0, x1, y1, cx, cy, wx, wy, zs, zu, fx, fy, yuk=1.6, dam='kursun', tas=.3, n=10, kollar='SDKB', kose=(1, 1, 1, 1)):
    """Haç-kare çatı: +-Y yönünde wx enli, +-X yönünde wy enli beşik kollar; köşelerde dışa eğimli dört levha. S=-Y, D=+X, K=+Y, B=-X."""
    if m.lod: tas = .08
    for ad, rot, d, w, f in (('S', 0, cy - y0, wx, fx), ('D', 90, x1 - cx, wy, fy), ('K', 180, y1 - cy, wx, fx), ('B', 270, cx - x0, wy, fy)):
        if ad in kollar:
            with m.at(cx, cy, 0, rot): tonoz_dam(m, 0, w, zu, f, -(d + tas), 0, dam, n)
    for k, (sx, sy) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))):
        if not kose[k]: continue
        X, Y = (x1 + tas if sx > 0 else x0 - tas), (y1 + tas if sy > 0 else y0 - tas); a, b = cx + sx * wx / 2, cy + sy * wy / 2; O, A, B, I = (X, Y, zs), (a, Y, zs), (X, b, zs), (a, b, zs + yuk); s = sx * sy
        m.poly([O, A, I][::s], dam); m.poly([O, I, B][::s], dam)
        if m.lod < 2:
            e = lambda p: (p[0], p[1], p[2] - .14); g = lambda p: (p[0] - sx * tas, p[1] - sy * tas, p[2] - .14)
            for P, Q in ((O, A), (B, O)):
                m.poly([P, Q, e(Q), e(P)][::-s], dam)
                if m.lod == 0: k_ = (0, sy) if P is O else (sx, 0); i = lambda p: (p[0] - k_[0] * (tas + .04), p[1] - k_[1] * (tas + .04), p[2] - .14); m.poly([e(P), e(Q), i(Q), i(P)][::-s], dam)

def dik_dam(m, x0, y0, x1, y1, z0, z1, dam='kursun', yon='y', tas=.3, kal=.14, yan='duvar', arka=True):
    """Tek yöne eğimli kalın levha. yon 'y': y0'da z0, y1'de z1; 'x': x0'da z0, x1'de z1. Taşma alçak kenarda ve yanlarda.
    yan: yan duvarla dam arasını kapatan alın (duvarın 2 cm içinde, duvar dama kadar çıkıyorsa görünmez); arka: yüksek kenarın arkası da örülür."""
    X0, Y0, X1, Y1 = x0, y0, x1, y1
    x0, y0, x1, y1 = (x0 - tas, y0 - tas, x1 + tas, y1) if yon == 'y' else (x0 - tas, y0 - tas, x1, y1 + tas); f = (lambda x, y: z0) if False else (lambda x, y: z0 + (z1 - z0) * ((y - y0) / (y1 - y0) if yon == 'y' else (x - x0) / (x1 - x0)))
    P = [(x, y, f(x, y)) for x, y in dikd(x0, y0, x1, y1)]; m.poly(P, dam)
    if m.lod < 2:
        for a, b in zip(P, P[1:] + P[:1]): m.poly([(a[0], a[1], a[2] - kal), (b[0], b[1], b[2] - kal), b, a], dam)
    if m.lod == 0:
        m.poly([(x, y, z - kal) for x, y, z in P][::-1], dam)
        if yan:
            e = .02; zt = z0 - .4; g = lambda x, y: (x, y, f(x, y) - .02); T = lambda x, y: (x, y, zt)
            S = [((X0 + e, Y1), (X0 + e, Y0 + e)), ((X1 - e, Y0 + e), (X1 - e, Y1))] if yon == 'y' else [((X0 + e, Y0 + e), (X1, Y0 + e)), ((X1, Y1 - e), (X0 + e, Y1 - e))]
            S += [((X1, Y1), (X0, Y1)) if yon == 'y' else ((X1, Y0), (X1, Y1))] if arka else []
            for a, b in S: m.poly([T(*a), T(*b), g(*b), g(*a)], yan)

def minare_ekle(m, x, y, z, H, r=1.1): 
    with m.part('minare'): m.minare(x, y, z, H, r, serefe=1, mat='kesme-tas-osmanli', n=12)

def gozlu(m, p0, p1, z0, u, v, w, h, ops=(), d=.32, k=0, mat='duvar', kemer=K1, n=10, ke=.18):
    """Derin kör kemer: içindeki duvarda kendi pencere/kapıları olan niş. Duvarın ops listesine eklenecek listeyi döndürür
    (ops koordinatları duvarla aynı: u, v=z0'dan). Orta/uzakta yalnız içteki pencereler kalır."""
    if m.lod: return list(ops)
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L; o = Op(u, v, w, h, 'kemer', derin=d + .6, dolgu=mat, kemer=kemer, kademe=k, kademe_en=ke, kademe_derin=.16); D_ = d + .16 * k
    f = lambda a, b, e: (p0[0] + tx * a - ty * (e + D_), p0[1] + ty * a + tx * (e + D_), z0 + b); K = [(u + a, v + b) for a, b in o.yay(w, h, max(3, m.seg(n, 4)))]
    g = m.izgara; m.izgara = 0; m.panel(f, K, list(ops), mat, uvk=(0, z0)); m.izgara = g; return [o]

def yarim_sutun(m, x, y, z0, z1, r, yon, mat='duvar', baslik='mermer', n=6):
    """Cepheye bitişik yarım silindir sütunçe; yon: dışa bakan açı (derece)."""
    if m.lod: return
    with m.at(x, y): m.torna([(r, z0), (r, z1 - .25)], n, mat, yon - 90, yon + 90); m.torna([(r, z1 - .25), (r * 1.45, z1 - .05), (r * 1.45, z1)], n, baslik, yon - 90, yon + 90)


# ---------------------------------------------------------------- Paleologos süs tuğlası
def sus_tugla(w=2.4, h=1.2, desen='zikzak', tugla='#A5593F', harc='#CDB69D', tas='#BDB29C', adim=.4, kal=.085, seed=71):
    """Süs örgüsü: 'zikzak' (iç içe V tuğlalar), 'dama' (taş-tuğla dama), 'petek' (elmas içinde haç)."""
    tugla = soluk(tugla); harc = soluk(harc, .72)
    yy, xx = np.indices((D.N, D.N)); y = (D.N - .5 - yy) / D.N * h; x = (xx + .5) / D.N * w; n = D.noise(seed, 1.8, 2, 60); T = lambda k: D.rgb(tugla) * (1 + n * .08)[..., None] * k[..., None]; Hc = D.rgb(harc) * (1 + n * .04)[..., None]
    if desen == 'zikzak': t = (y + np.abs((x / adim) % 1 - .5) * adim * 1.6) / kal; f = t - np.floor(t); k = D.ss(np.minimum(f, 1 - f), .16, .24)
    elif desen == 'dama':
        i, j = np.floor(x / adim), np.floor(y / adim); fx, fy = (x / adim) % 1, (y / adim) % 1; e = np.minimum(np.minimum(fx, 1 - fx), np.minimum(fy, 1 - fy)); tg = (i + j) % 2 == 0; s = (y / .067) % 1; k = np.where(tg, D.ss(np.minimum(s, 1 - s), .16, .24) * D.ss(e, .04, .08), 0); ts = np.where(~tg, D.ss(e, .06, .10), 0)
        c = Hc * (1 - k[..., None] - ts[..., None]) + T(k) + D.rgb(tas) * (1 + n * .05)[..., None] * ts[..., None]; return np.clip(c, 0, 1), (k + ts) * .012
    else: a = np.abs((x / adim) % 1 - .5) + np.abs((y / adim) % 1 - .5); t = a * adim / (kal * .8); f = t - np.floor(t); k = D.ss(np.minimum(f, 1 - f), .16, .24)
    return np.clip(Hc * (1 - k[..., None]) + T(k), 0, 1), k * .012
sus_tugla.__name__ = 'sus_tugla_2'
D.tanim('sus-zikzak', sus_tugla, (2.4, 1.19)); D.tanim('sus-dama', sus_tugla, (2.4, 1.2), desen='dama', adim=.3); D.tanim('sus-petek', sus_tugla, (2.4, 1.2), desen='petek', adim=.6)

def bant(m, p0, p1, u0, u1, z0, z1, mat='sus', c=.03, lodmax=0):
    """Duvar yüzünde ince kabartma bant (süs tuğlası, yazıt şeridi)."""
    if m.lod > lodmax: return
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L; g = lambda u, z, d: (p0[0] + tx * u + ty * d, p0[1] + ty * u - tx * d, z)
    m.poly([g(u0, z0, c), g(u1, z0, c), g(u1, z1, c), g(u0, z1, c)], mat, [(u0, 0), (u1, 0), (u1, z1 - z0), (u0, z1 - z0)]); m.poly([g(u0, z0, 0), g(u1, z0, 0), g(u1, z0, c), g(u0, z0, c)], mat); m.poly([g(u0, z1, c), g(u1, z1, c), g(u1, z1, 0), g(u0, z1, 0)], mat)

def kirma_etek(m, dis, ic, zd, zi, dam='kursun', tas=.3, kal=.14):
    """Dış dikdörtgenden iç dikdörtgene yükselen dört yüzlü etek dam. dis/ic: (x0, y0, x1, y1)."""
    a = dikd(dis[0] - tas, dis[1] - tas, dis[2] + tas, dis[3] + tas); b = dikd(*ic)
    for i in range(4):
        j = (i + 1) % 4; m.poly([(*a[i], zd), (*a[j], zd), (*b[j], zi), (*b[i], zi)], dam)
        if m.lod < 2: m.poly([(*a[i], zd - kal), (*a[j], zd - kal), (*a[j], zd), (*a[i], zd)], dam)
        if m.lod == 0: c = dikd(dis[0] + .04, dis[1] + .04, dis[2] - .04, dis[3] - .04); m.poly([(*c[i], zd - kal), (*c[j], zd - kal), (*a[j], zd - kal), (*a[i], zd - kal)], dam)

def dalga_sacak(m, p0, p1, kollar, zs, mat='kemer', n=6, h=.34, c=.2):
    """hacli_cephe üst kenarını izleyen çıkıntılı tuğla saçak (düz parçalar + yaylar)."""
    if m.lod: return
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L; g = lambda u, z, d: (p0[0] + tx * u + ty * d, p0[1] + ty * u - tx * d, z); T = [(L, zs)]
    for uc, w, zu, f in sorted(kollar, key=lambda k: -k[0]): T += [(uc + w / 2, zs), *yay(uc, w, zu, f, n), (uc - w / 2, zs)]
    T = [q for q in T + [(0, zs)] if 0 <= q[0] <= L]; s = 0
    for (u1, b), (u0, a) in zip(T, T[1:]):
        l = hypot(u1 - u0, b - a)
        if l < .05: continue
        m.poly([g(u1, b - h, c * .5), g(u0, a - h, c * .5), g(u0, a, c), g(u1, b, c)][::-1] if False else [g(u0, a - h, c * .5), g(u1, b - h, c * .5), g(u1, b, c), g(u0, a, c)], mat, [(0, s + l), (0, s), (h, s), (h, s + l)]); m.poly([g(u0, a - h, 0), g(u1, b - h, 0), g(u1, b - h, c * .5), g(u0, a - h, c * .5)], mat); s += l

def sus_ag(w=2.4, h=1.2, desen='baklava', tugla='#9A5038', harc='#D8CDB8', zemin='#DDD5C4', adim=.6, en=.045, seed=73):
    """Tuğla çizgili ağ: 'baklava' (çapraz kafes, ortası taş) | 'sekizgen' (sekizgen hücreler, köşede küçük kare)."""
    tugla = soluk(tugla); harc = soluk(harc, .72)
    yy, xx = np.indices((D.N, D.N)); y = (D.N - .5 - yy) / D.N * h; x = (xx + .5) / D.N * w; n = D.noise(seed, 1.8, 2, 60); a = (x / adim) % 1 - .5; b = (y / adim) % 1 - .5
    if desen == 'baklava': e = np.minimum(np.abs((x / adim + y / h) % 1 - .5), np.abs((x / adim - y / h) % 1 - .5)) * adim * .8; ic = e > en * 1.7
    else: d = np.maximum(np.maximum(np.abs(a), np.abs(b)), (np.abs(a) + np.abs(b)) / 1.414); e = np.abs(d - .40) * adim; ic = (d < .40 - en / adim * 1.7) | (d > .40 + en / adim * 1.7)
    k = 1 - D.ss(e, en * .8, en * 1.15); z = np.where(ic, 1., 0.); c = D.rgb(harc) * (1 - z[..., None]) + D.rgb(zemin) * (1 + n * .05)[..., None] * z[..., None]; c = c * (1 - k[..., None]) + D.rgb(tugla) * (1 + n * .08)[..., None] * k[..., None]; return np.clip(c, 0, 1), (k + z * .7) * .012
sus_ag.__name__ = 'sus_ag_2'
D.tanim('sus-baklava', sus_ag, (2.4, .6), adim=.4); D.tanim('sus-sekizgen', sus_ag, (2.4, 1.2), desen='sekizgen', adim=.4, en=.032); D.tanim('sus-dama-ince', sus_tugla, (2.4, 1.2), desen='dama', adim=.15)
_T('kemer-almasik', 4.4, sira=((1, 'tas', .23), (3, 'tugla', .07)), tas='#D6CCB8', derz=.016, yama=0, uzun=(.6, 1.), seed=37)       # taş / tuğla almaşık kemer taşları

def kemer_arasi(m, p0, p1, uL, uR, r, zc, zt, mat, c=.02):
    """İki kemer şeridi arasındaki köşelik (yay kenarlı) süs panosu; r kemer şeridinin dış yarıçapı, zc merkez kotu. uL/uR None ise düz kenar."""
    if m.lod: return
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L; g = lambda u, z: (p0[0] + tx * u + ty * c, p0[1] + ty * u - tx * c, z); q = [radians(90 * i / 6) for i in range(7)]
    A = [(uR - r * cos(a), zc + r * sin(a)) for a in q] + [(uR, zt), (uL, zt)] + [(uL + r * sin(a), zc + r * cos(a)) for a in q]; m.fill([g(*p) for p in A], mat, A)

def seyrelt(m, izgara=40., k=5, b=10):
    """tasarruf gibi, ama küçük (<2 m) açıklıklarda k, büyük kemerlerde b dilim: geniş nişler köşeli görünmez."""
    tasarruf(m, izgara, k); eski = m.seg
    m.seg = lambda n, en_az=None: (k if n == 10 else b) if m.lod == 0 and en_az == 4 and n in (10, 16) else eski(n, en_az)

def asma_kemer(m, p0, p1, z0, z1, mat='kemer', adim=.8, h=.6, c=.12, n=4):
    """Lombard (asma) kemer dizisi: duvar üst kenarı altında, z0→z1 eğimli de olabilir. Uzakta düz şerit bile çizilmez."""
    if m.lod == 2: return
    L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L; f = lambda u, z, d=c: (p0[0] + tx * u + ty * d, p0[1] + ty * u - tx * d, z + z0 + (z1 - z0) * u / L)
    if m.lod: m.poly([f(0, -h * .7), f(L, -h * .7), f(L, 0), f(0, 0)], mat); return
    k = max(2, round(L / adim)); a = L / k; r = a * .4
    for i in range(k):
        P = [(a * i, -h)] + [(a * (i + .5) - r * cos(pi * j / n), -h + min(h * .72, r) * sin(pi * j / n)) for j in range(n + 1)] + [(a * (i + 1), -h)]
        for (u, v), (s, w) in zip(P, P[1:]):
            if s - u > 1e-6: m.poly([f(u, v), f(s, w), f(s, 0), f(u, 0)], mat); m.poly([f(u, v, 0), f(s, w, 0), f(s, w), f(u, v)], mat)
KLS['canlik'] = ('p-ikili', dict(isik=((.27, .37, .76), (.73, .37, .76)), tugla='#A4583F', harc='#CBB096', goz=-1., korkuluk=.10, seed=47))

def uzakla(kur=None, sinir=495, atla=(), n=8):
    """@uzakla: uzak düzeyde düşen kapı ve pencereleri, üçgen sınırı dolana dek büyükten küçüğe düz yüz olarak geri koyar.
    Eş boydaki açıklıklar birlikte eklenir ki cephenin bakışımı bozulmasın. n: büyük kasnakların uzaktaki yüz sayısı."""
    if kur is None or not callable(kur): return lambda f: uzakla(f, sinir, atla, n)
    def yeni(m, *a, **k):
        if m.lod < 2: return kur(m, *a, **k)
        aday = []; eski = m.panel
        def panel(f, kontur, ops, mat, **q):
            eski(f, kontur, ops, mat, **q)
            for o in ops or ():
                if not o or not isinstance(o.dolgu, str) or m._part in atla or not (o.dolgu[:2] in ('p-', 'k-') or o.dolgu in ('pen', 'pi', 'pu', 'uclu', 'uclues', 'karanlik', 'canlik')) or (o.uzakta if o.uzakta is not None else o.w * o.h > 5): continue
                b = o.w / 2; L = [(o.u - b, o.v), (o.u + b, o.v), (o.u + b, o.v + o.h * .7), (o.u + b * .55, o.v + o.h * .96), (o.u - b * .55, o.v + o.h * .96), (o.u - b, o.v + o.h * .7)] if o.w * o.h > 9 else [(o.u - b, o.v), (o.u + b, o.v), (o.u + b, o.v + o.h * .97), (o.u - b, o.v + o.h * .97)]
                m._dolgu(f, o, L, -.07); aday.append((o.w * o.h, m._part, m.parts[m._part].pop(), id(ops)))
        m.panel = panel; m.uzak_n = getattr(m, 'uzak_nk', None) or n
        try: r = kur(m, *a, **k)
        finally: del m.panel
        ns = sum(len(q[0]) - 2 for F in m.parts.values() for q in F) + (getattr(m, 'uzak_pay', 110) if (a[0] if a else k.get('hal', '1453')) == '1890' else 0)   # 1890'da minare ve revak payı
        for tur in (0, 1):                                                   # önce bütün cepheler birlikte, sığmayanlar cephe cephe
            G = {}
            for i, (al, p, q, d) in enumerate(aday): G.setdefault((round(al, 1), p, d if tur else 0), []).append(i)
            for (al, p, _), I in sorted(G.items(), key=lambda x: -x[0][0]):
                t = sum(len(aday[i][2][0]) - 2 for i in I)
                if ns + t <= sinir: m.parts[p] += [aday[i][2] for i in I]; ns += t; kalan = set(I); aday = [a if i not in kalan else None for i, a in enumerate(aday)]
            aday = [a for a in aday if a]
        return r
    return yeni
