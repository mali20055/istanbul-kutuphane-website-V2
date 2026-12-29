"""ist3d.antik10: V10 taş, kerpiç, saz, ahşap ve pişmiş toprak dokuları (MÖ 340 Byzantion ve 330 Nova Roma). Metre ölçülü, döşenir, belirlenimci.

  orgu10    sıralı örgü (kesme taş, tuğla, almaşık, kerpiç): her taş ayrı ton, renk, eğim, kopuk köşe; `dokular.orgu` ile aynı parametreler
  moloz10   sıraya oturtulmuş yumru taş, arada kama taşı, çamur ya da kireç harç
  mermer10  boyuna damarlı mermer: silindir gövdede ne halka ne burgu yapar, damar düşeyin iki yanına gezinir
  saz10     demet demet, kat kat saz;  tahta10  tahta tahta ton, budak, boyuna çatlak, çivi;  comlek10  çark izli kap
  uygula()  iki dönemin kitleri çağırır: katalogdaki eski üreticileri bu süreçte yenileriyle değiştirir. Malzeme adı, karo ölçüsü ve UV aynı kalır; öteki dönemlerin dokusu değişmez.
Renge gölge pişirilmez: derz koyuluğu yalnız topraklı harcın kendi rengidir."""
import numpy as np
from functools import lru_cache
from . import dokular as D
from .dokular import rgb, mikro, noise, ss, N as PX
_J, _I = np.indices((PX, PX))
def _n3(H, w, h): return D.normal_map(H, w, h)
@lru_cache(None)
def _ayr():
    """Taş yüzünün ince dokusu (yüzey kabartısı): kaya taraması + gürültü."""
    return mikro('rock_face_03') * .55 + noise(901, 1.7, 5, 160) * .5, mikro('white_plaster_02') * .5 + noise(902, 1.1, 40, 420) * .6
def _boya(i, d, dx, dy, pal, seed, jitter, ton, mikro_g, leke=.05):
    """i: taş no, d: kenara uzaklık (m). Her taş kendi yerinden örneklenir; tekrar eden desen olmaz."""
    n = int(i.max()) + 1; r = np.random.default_rng(seed + 77); P = np.array([rgb(p) for p, _ in pal]); w = np.array([q for _, q in pal], float); k = r.choice(len(P), n, p=w / w.sum()); k2 = r.choice(len(P), n, p=w / w.sum()); a = r.uniform(.0, .45, n)[:, None]
    C = P[k] * (1 - a) + P[k2] * a; C = C * (1 + np.clip(r.normal(0, jitter, n), -2 * jitter, 2 * jitter))[:, None]; s = np.clip(r.normal(.004, ton * .62, n), -.55 * ton, 1.6 * ton); C = C * np.stack([1 + s, 1 + s * .1, 1 - s * 1.1], 1)
    ox, oy = r.integers(0, PX, n)[i], r.integers(0, PX, n)[i]; A, B = _ayr(); yy, xx = (_J + oy) % PX, (_I + ox) % PX; m1, m2 = A[yy, xx], B[yy, xx]; g = r.uniform(.6, 1.35, n)[i]
    c = C[i] * (1 + (m1 * .75 + m2 * .55) * mikro_g * g)[..., None]; q = ss(m1 + noise(seed + 5, 2.2, 2, 50) * .6, .9, 2.3) * leke * 4; c = c * (1 - q[..., None]) + rgb('#7F7058') * q[..., None]      # damar içi toprak lekesi
    return c, m1, m2, r
def _harc(harc, seed, kum=.05):
    n = noise(seed + 21, 1.9, 3, 90); t = noise(seed + 22, .9, 50, 460); return rgb(harc) * (1 + n * .05 + t * kum + mikro('clay_plaster') * .03)[..., None], n * .0016 + t * .0009
TAU_ = 2 * np.pi
def orgu10(w=4., h=4., siralar=None, tas='#B8AA92', tugla='#A8583C', harc='#C9BCA4', derz=.012, uzun=(.6, 1.2), tugla_boy=.35, jitter=.07, kabar=.012, egri=.004, foto_tas=None, seed=1, mikro_g=.05, ton=.02, asinma=.5,
           pal=None, tpal=None, kopuk=.35, siva=0., siva_renk='#D8CAB0', akinti=.10, egim=.5, dip=.0, yuvar=None):
    """pal/tpal: [(renk, ağırlık)] taş ve tuğla renkleri; yoksa tas/tugla çevresinde kendiliğinden. kopuk: kopmuş köşe payı. siva: üstte kalmış ince kireç sıva payı. kabar, egim: taş yüzünün çıkıntı ve eğim farkı (m, oran)."""
    siralar = siralar or [(.5, 'tas')] * int(round(h / .5)); tot = sum(s[0] for s in siralar); r = np.random.default_rng(seed); y = (PX - .5 - _J) / PX * h; x = (_I + .5) / PX * w
    T = lambda c, a, s: '#%02X%02X%02X' % tuple(int(max(0, min(1, v)) * 255) for v in rgb(c) * np.array([a * (1 + s), a, a * (1 - s)]))
    pal = pal or [(tas, 5), (T(tas, 1.07, .015), 2), (T(tas, .91, -.018), 2), (T(tas, .95, .035), 1.4), (T(tas, .83, .0), .6)]; tpal = tpal or [(tugla, 5), (T(tugla, 1.12, -.03), 2), (T(tugla, .84, -.05), 1.6), (T(tugla, 1.06, -.14), 1.6), (T(tugla, .70, -.10), .4)]
    e1 = (noise(seed + 1, 1.7, 4, 26) * .75 + noise(seed + 21, 1.5, 40, 200) * .16) * egri; e2 = (noise(seed + 2, 1.7, 4, 26) * .75 + noise(seed + 22, 1.5, 40, 200) * .16) * egri; dal = noise(seed + 3, 2.2, 1, 12) * min(.006, egri * 1.2)            # sıralar çok hafif dalgalı
    dist = np.full((PX, PX), -1.); idx = np.zeros((PX, PX), int); isb = np.zeros((PX, PX), bool); U = np.zeros((PX, PX)); V = np.zeros((PX, PX)); y0 = 0.; no = 0; yd = (y + dal) % h
    for sh, kind in siralar:
        sh = sh * h / tot; y1 = y0 + sh; R = np.where((yd >= y0) & (yd < y1)); b = kind == 'tugla'; lo, hi = (tugla_boy * .80, tugla_boy * 1.12) if b else uzun; c = [0.]
        while c[-1] < w - lo * .4: c.append(c[-1] + r.uniform(lo, hi))
        c = np.array(c) * w / c[-1]; n = len(c) - 1; xs = (x[R] + r.uniform(0, w)) % w; k = np.clip(np.searchsorted(c, xs, side='right') - 1, 0, n - 1); L = np.diff(c)
        jd = derz * r.uniform(.35, .72, (n, 4)) if not b else derz * r.uniform(.42, .60, (n, 4)); a0, a1, b0, b1 = (jd[k, q] for q in range(4)); X = xs - c[k]; Y = yd[R] - y0
        rd = np.minimum((yuvar if yuvar is not None else .010 + .020 * asinma) if not b else .006, sh * .28) * r.uniform(.5, 1.6, n)[k]            # köşe yuvarlaklığı
        dxl, dxr, dyb, dyt = X - a0, L[k] - X - a1, Y - b0, sh - Y - b1; dx, dy = np.minimum(dxl, dxr) + e1[R], np.minimum(dyb, dyt) + e2[R]; px, py = np.maximum(rd - dx, 0), np.maximum(rd - dy, 0); ds = np.where((px > 0) & (py > 0), rd - np.hypot(px, py), np.minimum(dx, dy))
        if kopuk:                                                                 # kopmuş köşe: taşın bir köşesinden eğik kesik
            kp = (r.random(n) < kopuk)[k]; ko = r.integers(0, 4, n)[k]; q = r.uniform(.25, .75, n)[k] * min(sh, .3) * .5; u_ = np.where(ko % 2, dxr, dxl); v_ = np.where(ko // 2, dyt, dyb); ds = np.where(kp, np.minimum(ds, (u_ + v_ * r.uniform(.6, 1.6, n)[k] - q) * .7 + e1[R] * 2), ds)
        dist[R] = ds; idx[R] = no + k; isb[R] = b; U[R] = X / L[k] - .5; V[R] = Y / sh - .5; no += n; y0 = y1
    ct, m1, m2, q = _boya(idx, dist, 0, 0, pal, seed, jitter, ton, mikro_g); cb, *_ = _boya(idx, dist, 0, 0, tpal, seed + 40, jitter * 1.1, ton * 1.3, mikro_g * 1.1, .03); c = np.where(isb[..., None], cb, ct)
    hc, hh = _harc(harc, seed); m = ss(dist, -.002, .004); topr = np.exp(-(np.minimum(dist, 0) / .007) ** 2) * (dist < .002); hc = hc * (1 - .26 * topr)[..., None]          # taş dibinde toprak tutan harç
    kn = np.exp(-(np.maximum(dist, 0) / .012) ** 2) * m; c = c * (1 + kn * .055 * (1 + m2 * .3))[..., None]; c = c * m[..., None] + hc * (1 - m)[..., None]
    n = no; az = noise(seed + 60, 2., 2, 34); bv = np.where(isb, .008, (.011 + .021 * asinma) * np.clip(1 + .55 * az, .35, 2.2)); oy = ss(noise(seed + 61, 1.75, 5, 130) + m1 * .45 + az * .35, .75, 2.3) * asinma * ~isb; kub = 1 - (1 - np.clip(dist / bv, 0, 1)) ** 2; ofs = q.uniform(.45, 1.1, n)[idx] * kabar; ex, ey = q.normal(0, egim, n)[idx] * kabar, q.normal(0, egim * .7, n)[idx] * kabar
    H = np.where(dist > 0, kub * (ofs + ex * U + ey * V) + ((m1 * .0024 + m2 * .0006) * np.where(isb, .4, 1.) - oy * np.minimum(.0075, kabar * .5)) * kub, -.003 + hh)
    c = c * (1 - .16 * oy)[..., None] + rgb('#8C7C62') * .06 * oy[..., None]
    n1 = noise(seed + 9, 2.3, 1, 18); ak = ss(noise(seed + 10, 1.8, 2, 100, aniso=(.3, 7)) + n1 * .4, .6, 2.4) * akinti; c = c * (1 + n1 * .03)[..., None]; c = c * (1 - ak[..., None]) + rgb('#6E614C') * ak[..., None]
    if siva:                                                                      # önce derzde, sonra taşın yüzünde kalan kireç sıva
        f = noise(seed + 13, 2.5, 1, 40) + noise(seed + 14, 1.4, 12, 200) * .22 - np.clip(H / max(kabar, .004), -.4, 1.4) * .55; t = np.quantile(f, 1 - siva); u = ss(f, t, t + .06); s = rgb(siva_renk) * (1 + noise(seed + 15, 1.9, 3, 120) * .045 + m2 * .02)[..., None]; c = c * (1 - .93 * u[..., None]) + s * .93 * u[..., None]; H = H * (1 - u) + (kabar * 1.15 + hh * .8) * u
    return np.clip(c, 0, 1), _n3(H, w, h)
def _dizi(w, h, boy, oran, seed, sira=True):
    """Sıraya oturtulmuş yumru taşların merkez ve yarı eksenleri (döşenir)."""
    r = np.random.default_rng(seed); T = []; ys = [0.]
    while ys[-1] < h - boy[0] * .5: ys.append(ys[-1] + r.uniform(*boy))
    ys = np.array(ys) * h / ys[-1]
    for a, b in zip(ys, ys[1:]):
        xs = [0.]; H = b - a
        while xs[-1] < w - H * .5: xs.append(xs[-1] + H * r.uniform(*oran))
        xs = np.array(xs) * w / xs[-1]; o = r.uniform(0, w)
        for p, q in zip(xs, xs[1:]):
            if q - p < H * 1.5 and r.random() < .16: m_ = r.uniform(.4, .6); T += [((p + q) / 2 + o, a + H * m_ / 2, (q - p) / 2, H * m_ / 2), ((p + q) / 2 + o, a + H * (1 + m_) / 2, (q - p) / 2, H * (1 - m_) / 2)]; continue
            T.append(((p + q) / 2 + o + r.normal(0, .06) * H, (a + b) / 2 + r.normal(0, .10) * H, (q - p) / 2 * r.uniform(.92, 1.06), H / 2 * r.uniform(.88, 1.12)))
    return T, r
def moloz10(w=2.4, h=2.4, renk='#A3957C', boy=(.14, .30), oran=(.95, 2.3), harc='#9C8A6C', derz=.020, kabar=.030, seed=3, jitter=.08, ton=.025, pal=None, mikro_g=.075, kare=3.2, siva=0., siva_renk='#C9B999', ot=0., akinti=.10, **k):
    """Moloz örgü. kare: 2 elips … 6 köşeli taş. siva: üstünde kalmış çamur sıva payı."""
    T, r = _dizi(w, h, boy, oran, seed); s = PX / w; sy = PX / h; d1 = np.full((PX, PX), 9.); d2 = np.full((PX, PX), 9.); idx = np.zeros((PX, PX), int); hx = noise(seed + 1, 2.4, 2, 26) * .0065 + noise(seed + 2, 1.3, 30, 300) * .0013; hy = noise(seed + 3, 2.4, 2, 26) * .0065 + noise(seed + 4, 1.3, 30, 300) * .0013; X = (_I + .5) / s + hx; Y = (PX - .5 - _J) / sy + hy; U = np.zeros((PX, PX)); V = np.zeros((PX, PX)); ol = np.zeros((PX, PX))
    def koy(no, cx, cy, a, b, th=0., kr=kare):
        R = max(a, b) * 1.9 + .03; ix = np.arange(int((cx - R) * s), int((cx + R) * s) + 1); iy = np.arange(int((h - cy - R) * sy), int((h - cy + R) * sy) + 1); g = np.ix_(iy % PX, ix % PX); x = (X[g] - cx + w * 1.5) % w - w / 2; y = (Y[g] - cy + h * 1.5) % h - h / 2
        c, q = np.cos(th), np.sin(th); u, v = (x * c + y * q) / a, (-x * q + y * c) / b; ang = np.arctan2(v, u); f = 1 + .07 * np.sin(ang * 3 + no * 1.7) + .05 * np.sin(ang * 5 + no * 2.9); e = (np.abs(u) ** kr + np.abs(v) ** kr) ** (1 / kr) * f * .95
        kose = np.random.default_rng(seed * 1009 + no); t = (np.arange(7) + kose.uniform(-.32, .32, 7)) * TAU_ / 7 + kose.uniform(0, TAU_); ro = (np.abs(np.cos(t)) ** kr + np.abs(np.sin(t)) ** kr) ** (-1 / kr) * kose.uniform(.88, 1.05, 7)      # çekiçle kırılmış düz kenarlar
        for tk, rk in zip(t, ro): e = np.maximum(e, (u * np.cos(tk) + v * np.sin(tk)) / rk)
        o1, o2, i0 = d1[g], d2[g], idx[g]; y1 = e < o1; d2[g] = np.where(y1, o1, np.minimum(o2, e)); d1[g] = np.where(y1, e, o1); idx[g] = np.where(y1, no, i0); U[g] = np.where(y1, u, U[g]); V[g] = np.where(y1, v, V[g]); ol[g] = np.where(y1, min(a, b), ol[g])
    for i, (cx, cy, a, b) in enumerate(T): koy(i, cx % w, cy % h, a, b, r.normal(0, .07))
    def uzak(): return np.minimum((1.13 - d1) * ol, (d2 - d1) * ol * .5) - derz * .5
    dist = uzak(); n = len(T)
    for _ in range(int(w * h * 75)):                                              # boşluğa sıkışmış kama taşları
        j, i = r.integers(0, PX, 2)
        if dist[j, i] < -.012:
            q = r.uniform(.018, .042); koy(n, (i + .5) / s, (PX - .5 - j) / sy, q * r.uniform(1., 1.9), q, r.normal(0, .5), 2.6); n += 1
            if _ % 12 == 0: dist = uzak()
    dist = uzak(); T_ = lambda a, s_: '#%02X%02X%02X' % tuple(int(max(0, min(1, v)) * 255) for v in rgb(renk) * np.array([a * (1 + s_), a, a * (1 - s_)]))
    pal = pal or [(renk, 4), (T_(1.10, .02), 2), (T_(.88, -.02), 2.2), (T_(.97, .045), 1.6), (T_(.84, -.01), .9), (T_(1.08, -.025), 1.2)]
    c, m1, m2, q = _boya(idx, dist, 0, 0, pal, seed, jitter, ton, mikro_g); hc, hh = _harc(harc, seed, .07); m = ss(dist, -.002, .004); topr = np.exp(-(np.minimum(dist, 0) / .010) ** 2) * (dist < .002); hc = hc * (1 - .17 * topr)[..., None]; kn = np.exp(-(np.maximum(dist, 0) / .014) ** 2) * m; c = c * (1 + kn * .05)[..., None]; c = c * m[..., None] + hc * (1 - m)[..., None]
    N_ = n; ofs = q.uniform(.55, 1.15, N_)[idx] * kabar * np.clip(ol / .09, .4, 1.15); ex, ey = q.normal(0, .22, N_)[idx] * kabar, q.normal(0, .22, N_)[idx] * kabar; kub = 1 - (1 - np.clip(dist / np.maximum(.020, ol * .30), 0, 1)) ** 2.; fi = q.uniform(0, TAU_, N_)[idx]; sirt = np.abs(U * np.cos(fi) + V * np.sin(fi) - q.uniform(-.4, .4, N_)[idx]) * q.uniform(.05, .5, N_)[idx] * kabar; H = np.where(dist > 0, kub * (ofs + ex * U + ey * V - sirt) + (m1 * .0034 + m2 * .0008) * kub, -.004 + hh * 1.6)
    n1 = noise(seed + 9, 2.3, 1, 18); ak = ss(noise(seed + 10, 1.8, 2, 100, aniso=(.3, 7)) + n1 * .4, .6, 2.4) * akinti; c = c * (1 + n1 * .035)[..., None]; c = c * (1 - ak[..., None]) + rgb('#655A46') * ak[..., None]
    if siva: f = noise(seed + 13, 2.5, 1, 40) + noise(seed + 14, 1.4, 12, 200) * .22 - np.clip(H / kabar, -.4, 1.4) * .6; t = np.quantile(f, 1 - siva); u = ss(f, t, t + .07); sv = rgb(siva_renk) * (1 + noise(seed + 15, 1.9, 3, 120) * .05 + m2 * .025)[..., None]; c = c * (1 - .93 * u[..., None]) + sv * .93 * u[..., None]; H = H * (1 - u) + (kabar * .95 + hh * 1.4) * u
    if ot: u = ss(n1 + noise(seed + 17, 1.4, 10, 200) * .7 + (1 - m) * .8, 1.1, 2.1) * ot; c = c * (1 - u[..., None]) + rgb('#6D6C45') * u[..., None]
    return np.clip(c, 0, 1), _n3(H, w, h)
def kerpic10(w=3., h=3., tas='#A98D66', harc='#927A58', seed=5, siva=.30, siva_renk='#B59B75', saman=1., sira=.115, **k):
    """Kerpiç: yumuşamış bloklar, derzi çamur, üstünde yer yer kalmış samanlı sıva, yağmur oyukları."""
    n = round(h / sira); c, N0 = orgu10(w, h, [(sira, 'tas')] * n, tas=tas, harc=harc, derz=.017, uzun=(.34, .47), kabar=.010, egri=.0045, jitter=.075, ton=.022, seed=seed, mikro_g=.045, asinma=.8, kopuk=.45, siva=siva, siva_renk=siva_renk, akinti=.07, egim=.35)
    s = noise(seed + 31, 1., 60, 500, aniso=(.45, 1.7)); s2 = noise(seed + 32, 1., 60, 500, aniso=(1.7, .45)); q = np.clip(ss(s, 2.0, 2.8) + ss(s2, 2.1, 2.9), 0, 1) * .55 * saman; c = c * (1 - q[..., None]) + rgb('#CDB98A') * q[..., None]
    er = noise(seed + 33, 1.9, 2, 70, aniso=(.6, 2.2)); c = c * (1 - .07 * ss(er, .6, 2.2))[..., None]; H = -ss(er, .5, 2.3) * .003 + q * .0012; a, b = N0 * 2 - 1, _n3(H, w, h) * 2 - 1; r = np.stack([a[..., 0] + b[..., 0], a[..., 1] + b[..., 1], a[..., 2] * b[..., 2]], 2); r /= np.linalg.norm(r, axis=2, keepdims=True); return np.clip(c, 0, 1), r * .5 + .5
@lru_cache(None)
def _damar10(seed):
    """Boyuna Prokonnesos bantları: ortalaması tam düşey, sağa sola gezinen, kesintili soluk gri bantlar, ince damar, tek tük kısa kılcal; 0–1. Döşenir.
    Bandın v katsayısı sıfırdır: tek yöne yatan damar silindire sarılınca berber direği gibi burgu yapıyordu. Gezinti iki yöne eşit salınır, bant boyuna sönüp başka yerde başlar."""
    x, y = (_I + .5) / PX, (PX - .5 - _J) / PX; r = np.random.default_rng(seed); w1 = noise(seed, 3., 1, 6, aniso=(1.8, 1)) * .070 + noise(seed + 1, 2.8, 4, 40, aniso=(1.6, 1)) * .010; ph = x * 3 + w1; q = np.arange(PX) / PX
    def cizgi(us, lo, hi, s0):  # bandın enine kesiti: döngüsel tek boyutlu gürültü
        a = np.random.default_rng(seed + s0); k = np.arange(lo, hi); g = (np.cos(np.outer(q, k) * TAU_ + a.uniform(0, TAU_, len(k))) * k ** -us * a.uniform(.5, 1.5, len(k))).sum(1); return (g - g.mean()) / g.std()
    al = lambda T, p: np.interp((p % 1).ravel() * PX, np.arange(PX + 1), np.append(T, T[0])).reshape(p.shape)
    # boyuna sönme: her u kendi yerinde açılıp kapanır, boydan boya giden şerit kalmaz
    m1, m2, m3 = noise(seed + 70, 2.0, 1, 12, aniso=(1, 1.6)), noise(seed + 71, 1.8, 2, 16, aniso=(1, 1.6)), noise(seed + 72, 1.9, 2, 20); genis = ss(al(cizgi(.7, 1, 9, 11), ph), -.5, 2.3); dar = ss(al(cizgi(.45, 5, 30, 12), ph + m2 * .006), .1, 2.6)
    bant = genis * ss(m1, -1.1, 1.3) * .72 + dar * ss(m2, -.4, 1.6) * .42 + ss(m3, -.6, 2.4) * .16; ince = np.zeros((PX, PX)); ag = np.zeros((PX, PX))
    for i, (c, g) in enumerate(zip(r.uniform(0, 1, 8), r.uniform(.3, .9, 8))): d = np.abs((ph + noise(seed + 20 + i, 3., 1, 9, aniso=(2, 1)) * .024 + noise(seed + 90 + i, 2.2, 8, 90, aniso=(2, 1)) * .0022 - c + .5) % 1 - .5); ince = np.maximum(ince, (1 - ss(d, .0008, .004 + .006 * g)) * g * ss(noise(seed + 30 + i, 2., 2, 14, aniso=(1, 2.2)), .0, 1.7) * .8)
    for i, (kx, ky) in enumerate(((5, 1), (5, -1), (3, 1), (3, -1))): d = np.abs((x * kx + y * ky + noise(seed + 7 + i, 3., 1, 9, aniso=(2, 1)) * .025 + noise(seed + 100 + i, 1.9, 9, 90) * .0030 - r.random() + .5) % 1 - .5); ag = np.maximum(ag, (1 - ss(d, .0006, .0034)) * ss(noise(seed + 110 + i, 1.9, 2, 11), .9, 1.9))
    lif = noise(seed + 6, 1.4, 3, 160)[_J, (_I * 2 + (w1 * PX).astype(int)) % PX]; return np.clip(bant, 0, 1), np.clip(ince, 0, 1), np.clip(lif, -2, 2), ag
def mermer10(w=4., h=4., renk='#DCD8CE', damar='#A9ABAC', guc=.5, pembe=None, blok=None, derz=.004, seed=11, toz=.0, yon=None, **k):
    """Mermer: süt zemin, boyuna soluk gri bantlar, ince kesintili damar. blok=(en, boy): levha derzli; her levhanın damarı ve tonu ayrı."""
    B, I, L, A = _damar10(seed); n = noise(seed + 41, 2.6, 1, 14); g = noise(seed + 42, 1.1, 30, 420); H = g * .00022 - I * .0005; D0 = None
    if blok:
        nx, ny = max(1, round(w / blok[0])), max(1, round(h / blok[1])); r = np.random.default_rng(seed); v = (PX - .5 - _J) / PX * ny; j = np.floor(v).astype(int) % ny; u = (_I + .5) / PX * nx + (j % 2) * .5; i = np.floor(u).astype(int) % nx; fu, fv = u % 1, v % 1; D0 = np.minimum(np.minimum(fu, 1 - fu) * w / nx, np.minimum(fv, 1 - fv) * h / ny) + noise(seed + 43, 1.6, 8, 220) * .0012; id_ = j * nx + i; m = nx * ny
        ox, oy, dn = r.integers(0, PX, m)[id_], r.integers(0, PX, m)[id_], (r.random(m) < .45)[id_]; yy = np.where(dn, (_I + oy) % PX, (_J + oy) % PX); xx = np.where(dn, (_J + ox) % PX, (_I + ox) % PX); B, I, L, A = (q[yy, xx] for q in (B, I, L, A))
    b = np.clip(B * 1.05 + L * .05 + .08, 0, 1) * guc; c = rgb(renk) * (1 - b[..., None]) + rgb(damar) * b[..., None]
    if pembe: p = ss(n, -.3, 1.7)[..., None] * .50; c = c * (1 - p) + rgb(pembe) * p * (1 - b[..., None] * .4) + rgb(damar) * p * b[..., None] * .4
    q = np.clip(I * .55 + A * .28, 0, 1)[..., None] * min(1., guc * 1.5); c = c * (1 - q) + rgb(damar) * .66 * q; c = c * (1 + g * .012 + n * .018)[..., None]
    if blok: t = 1 + np.clip(r.normal(0, .045, m), -.08, .08); s = r.normal(0, .008, m); c = c * t[id_][..., None] * np.stack([1 + s[id_], np.ones((PX, PX)), 1 - s[id_]], 2); e = 1 - ss(D0, derz * .5, derz * .5 + .004); c = c * (1 - e[..., None] * .8) + rgb('#83765F') * e[..., None] * .8; H = H - e * .004 - (1 - ss(D0, 0, .016)) * .0016 + (r.uniform(0, .0016, m))[id_]
    if toz: q = (ss(noise(seed + 45, 2.1, 1, 60), -.2, 2.) * toz)[..., None]; c = c * (1 - q) + rgb('#C4B08C') * q
    return np.clip(c, 0, 1), _n3(H, w, h)
def levha10(w=6., h=6., siralar=(1., .8, 1.2), uzun=(1.1, 1.9), derz=.012, renk='#D8CDBC', pembe='#D3B79F', damar='#8D8177', guc=.55, seed=31, ton=.065, toz=.35, tozrenk='#C4B294', kabar=.004, yuvar=.02, kirik=.0, soguk=.16, derzrenk='#8A7B66', asin=.5, catlak=.16, **k):
    """Mermer/taş levha döşeme ve blok örgü: her levha ayrı ton, damar yönü ve eğim; toprak dolu derz, kopmuş köşe, tek tük boydan çatlak, basıla basıla parlamış orta."""
    r = np.random.default_rng(seed); X, Y = (_I + .5) / PX * w, (PX - .5 - _J) / PX * h; S = list(siralar); S = S * max(1, round(h / sum(S))); e = np.cumsum([0] + [a * h / sum(S) for a in S]); D0 = np.zeros((PX, PX)); id_ = np.zeros((PX, PX), int); U = np.zeros((PX, PX)); V = np.zeros((PX, PX)); eg = noise(seed + 41, 1.7, 6, 200) * (.003 + kirik * .4); eg2 = noise(seed + 42, 1.7, 6, 200) * (.003 + kirik * .4); no = 0; C1 = np.full((PX, PX), 9.)
    for a, b in zip(e, e[1:]):
        R = np.where((Y >= a) & (Y < b)); q = [0.]
        while q[-1] < w - uzun[0] * .5: q.append(q[-1] + r.uniform(*uzun))
        q = np.array(q) * w / q[-1]; n = len(q) - 1; xs = (X[R] + r.uniform(0, w)) % w; i = np.clip(np.searchsorted(q, xs, side='right') - 1, 0, n - 1); L = np.diff(q)[i]; x_, y_ = xs - q[i], Y[R] - a; H_ = b - a; dl, dr, dbb, dt = x_, L - x_, y_, H_ - y_; d = np.minimum(np.minimum(dl, dr) + eg[R], np.minimum(dbb, dt) + eg2[R])
        ko = r.integers(0, 4, n)[i]; kp = (r.random(n) < .22 + kirik * 14)[i]; qk = r.uniform(.03, .12, n)[i]; d = np.where(kp, np.minimum(d, (np.where(ko % 2, dr, dl) + np.where(ko // 2, dt, dbb) - qk) * .7 + eg[R] * 2 + derz * .5), d)
        ct = (r.random(n) < catlak)[i]; p0 = r.uniform(.25, .75, n)[i]; p1 = np.clip(p0 + r.normal(0, .22, n)[i], .08, .92); C1[R] = np.where(ct, np.abs(x_ / L - (p0 + (p1 - p0) * y_ / H_)) * L + np.abs(eg[R]) * .0 + eg[R] * 3.2 * 0, 9.); D0[R] = d; id_[R] = no + i; U[R] = x_ / L - .5; V[R] = y_ / H_ - .5; no += n
    m = no; B, I, Lf, A = _damar10(seed); ox, oy, dn = r.integers(0, PX, m)[id_], r.integers(0, PX, m)[id_], (r.random(m) < .5)[id_]; yy = np.where(dn, (_I + oy) % PX, (_J + oy) % PX); xx = np.where(dn, (_J + ox) % PX, (_I + ox) % PX); B, I, Lf, A = (q[yy, xx] for q in (B, I, Lf, A)); g = r.uniform(.35, 1.25, m)[id_] * guc
    b = np.clip(B * .85 + Lf * .05 + .06, 0, 1) * g; p = (ss(r.normal(0, 1, m), -.6, 1.4) * .75)[id_][..., None]; c = rgb(renk) * (1 - p) + rgb(pembe) * p; c = c * (1 - b[..., None]) + rgb(damar) * b[..., None]; q = np.clip(I * .5 + A * .25, 0, 1)[..., None] * np.minimum(1, g * 1.5)[..., None]; c = c * (1 - q) + rgb(damar) * .68 * q
    t = 1 + np.clip(r.normal(0, ton * 1.15, m), -.14, .13); s = np.clip(r.normal(-.006, ton * soguk * 1.5, m), -.05, .022); c = c * t[id_][..., None] * np.stack([1 - s[id_], np.ones((PX, PX)), 1 + s[id_]], 2); n1 = noise(seed + 44, 2.3, 1, 24); n2 = noise(seed + 45, 1.5, 8, 240); g2 = noise(seed + 46, 1.1, 30, 420); a1, a2 = _ayr()
    c = c * (1 + a1[yy, xx] * .035 + a2[yy, xx] * .022)[..., None]; ic = ss(D0, .03, .22); tz = np.clip(ss(n1 + n2 * .55, -.2, 2.1) * toz * (1 - asin * .55 * ic) + (1 - ss(D0, derz * .5, .07)) * toz * .85, 0, .85)[..., None]; c = c * (1 - tz) + rgb(tozrenk) * (1 + n2 * .05 + g2 * .03)[..., None] * tz
    cz = np.abs(C1 + (noise(seed + 47, 2.4, 2, 14) * .035 + noise(seed + 48, 1.8, 14, 90) * .004) * (C1 < 8)); cq = (1 - ss(cz, .001, .0035)) * (C1 < 8); c = c * (1 - .55 * cq[..., None]) + rgb(derzrenk) * .8 * .55 * cq[..., None]
    e_ = 1 - ss(D0, derz * .5, derz * .5 + .006); dc = rgb(derzrenk) * (1 + n2 * .08 + g2 * .09)[..., None]; ot = (ss(n1 + n2 * .8, .9, 2.) * .35)[..., None]; dc = dc * (1 - ot) + rgb('#77744C') * ot; c = c * (1 - e_[..., None]) + dc * e_[..., None]
    kn = 1 - (1 - np.clip((D0 - derz * .4) / yuvar, 0, 1)) ** 2; tl = r.normal(0, .45, (2, m)); H = kn * (.006 + kabar * r.uniform(.2, 1.2, m)[id_] + kabar * (tl[0][id_] * U + tl[1][id_] * V)) + (a1[yy, xx] * .0010 + n2 * .0006) * kn - cq * .003 - n1 * kabar * .15 + g2 * .0002; return np.clip(c, 0, 1), _n3(H, w, h)
def saz10(w=1.8, h=2.4, renk='#8F7D5E', koyu='#4C3F2E', acik='#BBA882', kat=4, demet=.16, seed=51, yosun=.25, en=None, jitter=None, derz=None, **k):
    """Saz örtü: v eğim boyunca saplar. Demetler (en demet m) kat kat, uçları kırpılmamış düzensiz; saplar demet içinde hafif yelpaze açar."""
    r = np.random.default_rng(seed); nx = max(3, round(w / demet)); x = (_I + .5) / PX; y = (PX - .5 - _J) / PX; ka = max(2, round(h / .6)) if kat is None else kat; k0 = np.floor(y * ka).astype(int); f0 = y * ka % 1; ds = noise(seed + 1, 1.5, 6, 90, aniso=(1, 4)); uc = noise(seed + 2, .7, 60, 500, aniso=(1, 50))
    kenar = f0 - (.13 + ds * .062 + uc * .030 + noise(seed + 9, 2., 1, 9) * .035); alt = kenar < 0; K = np.where(alt, k0 - 1, k0) % ka; v = np.where(alt, f0 + 1, f0)                      # v: bu katın kendi boyunda 0 uç … >1 üst katın altı
    sh = r.uniform(0, 1, ka)[K]; u = (x * nx + sh + noise(seed + 3, 1.8, 1, 14, aniso=(1, 3)) * .10) % nx; i = np.floor(u).astype(int) % nx; fu = u % 1; id_ = K * nx + i; fan = (fu - .5) * (v - .5) * .05; t1 = noise(seed + 4, .55, 70, 512, aniso=(1, 29)); t2 = noise(seed + 5, .8, 24, 300, aniso=(1, 20)); jx = ((_I + (fan * PX * demet / w).astype(int) + r.integers(0, PX, ka * nx)[id_]) % PX); jy = (_J + r.integers(0, PX, ka * nx)[id_]) % PX; s1, s2 = t1[jy, jx], t2[jy, jx]
    tb = 1 + np.clip(r.normal(0, .07, ka * nx), -.13, .13)[id_]; hb = np.clip(r.normal(0, .016, ka * nx), -.06, .06)[id_]; q = np.clip(.42 + s1 * .20 + s2 * .13, 0, 1)[..., None]; c = (rgb(koyu) * (1 - q) + rgb(acik) * q) * .55 + rgb(renk) * .45; c = c * tb[..., None] * np.stack([1 + hb, np.ones_like(hb), 1 - hb * 1.4], 2)
    ucta = np.exp(-(np.maximum(v - .12, 0) / .10) ** 2); alti = ss(v, 1.0, 1.10); c = c * (1 + .16 * ucta - .30 * alti)[..., None]; n = noise(seed + 6, 2.1, 1, 20); g = (ss(n + s2 * .3, .3, 2.) * yosun)[..., None]; c = c * (1 - g) + rgb('#69613F') * g; g = (ss(-n + s1 * .3, .5, 2.) * .35)[..., None]; c = c * (1 - g) + rgb('#A59F8E') * g
    ara = np.minimum(fu, 1 - fu); H = (1 - np.clip(v, 0, 1.1)) * .034 + np.sqrt(np.clip(ara * 2, 0, 1)) * .012 + s1 * .0022 + s2 * .0026; return np.clip(c, 0, 1), _n3(H, w, h)
def tahta10(w=2.4, h=2.4, renk='#6B4A33', en=.2, yatay=False, bindirme=0., boya=0., jitter=.08, derz=.006, seed=9, foto_ad=None, civi=.8, eski=.45, gri='#8E8578', **k):
    """Tahta kaplama: tahta tahta ton ve renk, boyunca lif, budak, kılcal çatlak, grileşme, çivi pası, düzensiz aralık."""
    W, Hh = (h, w) if yatay else (w, h); n = max(1, round(W / en)); r = np.random.default_rng(seed); c_ = np.cumsum([0] + list(r.uniform(.80, 1.2, n))); c_ = c_ / c_[-1]; x = (_I + .5) / PX; y = (PX - .5 - _J) / PX; i = np.clip(np.searchsorted(c_, x.ravel(), side='right').reshape(x.shape) - 1, 0, n - 1); L = np.diff(c_)[i] * W; fu = (x - c_[i]) * W; dk = np.minimum(fu, L - fu) + noise(seed + 1, 1.6, 2, 120, aniso=(1, 3)) * .0011
    of, ox = r.integers(0, PX, n)[i], r.integers(0, PX, n)[i]; jj, ii = (_J + of) % PX, (_I + ox) % PX; bx = np.zeros((PX, PX)); bg = np.zeros((PX, PX)); Yy = y * Hh
    for q in range(n):                                                             # budaklar lifi çevresinden saptırır
        for _ in range(r.poisson(Hh * .55)):
            cx, cy, R = c_[q] * W + r.uniform(.25, .75) * (c_[q + 1] - c_[q]) * W, r.uniform(0, Hh), r.uniform(.008, .020); dx = x * W - cx; dy = (Yy - cy + Hh * 1.5) % Hh - Hh / 2; e = np.where(i == q, np.exp(-(dx / (R * 2.2)) ** 2 - (dy / (R * 5)) ** 2), 0); bx = bx + e * np.sign(dx) * R * 1.3; bg = np.maximum(bg, np.where(i == q, 1 - ss(np.hypot(dx, dy * .6), R * .5, R), 0))
    sx = (ii + (bx / W * PX).astype(int)) % PX; g1 = noise(seed + 2, 1.2, 14, 460, aniso=(1, 20))[jj, sx]; g2 = noise(seed + 3, 1.6, 4, 120, aniso=(1, 12))[jj, sx]; ck = noise(seed + 4, 1.4, 10, 300, aniso=(1, 29))[jj, sx]; ca = ss(ck, 2.0, 2.7) * (1 - boya * .5); n1 = noise(seed + 5, 2.1, 1, 24)
    t = 1 + np.clip(r.normal(0, jitter * 1.7, n), -.32, .26)[i]; hu = np.clip(r.normal(0, .035, n), -.07, .07)[i]; gr = np.clip(eski * r.uniform(.3, 1.5, n)[i] * (.7 + .4 * ss(n1 + g2 * .4, -1, 1.5)) * (1 - boya), 0, .85)[..., None]; c = rgb(renk) * (1 - gr) + (rgb(gri) * .55 + rgb(renk) * .45) * gr
    c = c * (t * (1 + (g1 * .085 + g2 * .075) * (1 - boya * .7)))[..., None] * np.stack([1 + hu, np.ones_like(hu), 1 - hu * 1.3], 2); c = c * (1 - .42 * ca)[..., None]; c = c * (1 - bg[..., None] * .6) + rgb(renk) * .42 * bg[..., None] * .6
    H = g1 * .0006 + g2 * .0008 - ca * .0030 + bg * .001 + r.uniform(0, .004, n)[i] + (r.normal(0, .010, n)[i] * (fu / L - .5))
    if civi:
        for b in np.arange(.5, max(1, round(Hh / 1.2))) / max(1, round(Hh / 1.2)):
            for s_ in (.22, .78): d = np.hypot(fu - L * s_, Yy - (b + .004 * np.sin(i * 7.)) * Hh); p = 1 - ss(d, .004, .0065); ps = np.exp(-((fu - L * s_) / .006) ** 2) * ss(b * Hh - Yy, -.004, .0) * np.exp(-np.maximum(b * Hh - Yy, 0) / .07) * .35; c = c * (1 - (ps * civi)[..., None]) + rgb('#4A3022') * (ps * civi)[..., None]; c = c * (1 - p[..., None] * .8) + rgb('#2F2621') * p[..., None] * .8; H = H - p * .002
    gap = 1 - ss(dk, derz * .35, derz * .35 + .003); yv = 1 - ss(dk, derz * .35, derz * .35 + .007); c = c * (1 - .72 * gap[..., None]); H = H - gap * .012 - yv * .002
    if bindirme: H = H + (1 - fu / L) * bindirme
    if yatay: c = np.rot90(c, -1).copy(); H = np.rot90(H, -1).copy()
    return np.clip(c, 0, 1), _n3(H, w, h)
def agac10(w=2., h=2., renk='#6B4E36', jitter=.10, catlak=1., seed=31, gri='#8E8576', eski=.35, **k):
    """Tek parça ağaç (kiriş, kazık, iskele tahtası): lif v boyunca, budak, derin kuruma çatlağı, güneşte grileşme."""
    b = noise(seed, 2., 1, 9, aniso=(1, 2)) * .0026 * PX; ii = (_I + b.astype(int)) % PX; g1 = noise(seed + 1, 1.2, 16, 480, aniso=(1, 25))[_J, ii]; g2 = noise(seed + 2, 1.6, 4, 120, aniso=(1, 14))[_J, ii]; ck = noise(seed + 3, 1.5, 8, 260, aniso=(1, 33))[_J, ii]; q = ss(ck, 1.7, 2.5) * catlak; t = noise(seed + 4, 1.3, 2, 16, aniso=(1, 33)); n = noise(seed + 5, 2.1, 1, 26); gr = np.clip(eski * (.7 + .5 * n + .25 * g2), 0, .9)[..., None]
    c = (rgb(renk) * (1 - gr) + (rgb(gri) * .6 + rgb(renk) * .4) * gr) * (1 + g1 * .10 + g2 * .09 + t * jitter)[..., None]; c = c * (1 - .50 * q)[..., None]; r = np.random.default_rng(seed); H = g1 * .0008 + g2 * .0011 - q * .0055
    for _ in range(int(w * h * 1.6)): cx, cy, R = r.uniform(0, w), r.uniform(0, h), r.uniform(.010, .024); dx = ((_I + .5) / PX * w - cx + w * 1.5) % w - w / 2; dy = ((_J + .5) / PX * h - cy + h * 1.5) % h - h / 2; p = np.hypot(dx, dy * .55); k_ = (1 - ss(p, R * .4, R))[..., None]; hl = (np.exp(-((p - R * 1.25) / (R * .3)) ** 2) * .22)[..., None]; c = c * (1 - k_ * .5) * (1 - hl); H = H + k_[..., 0] * .0015
    return np.clip(c, 0, 1), _n3(H, w, h)
def comlek10(w=.8, h=.8, renk='#A9775A', seed=9, koyu='#6E4C3B', tuz='#D3C6AD', **k):
    """Çark izli kap: ince yatay oluklar, alevde kararmış yüz, tuz çiçeği, sızmış zift."""
    y = (PX - .5 - _J) / PX; w1 = noise(seed, 2., 1, 12) * .004; ph = (y + w1) * 34 * h / .8; ph = ph; cz = np.sin(ph * 2 * np.pi); cz2 = noise(seed + 1, 1.3, 8, 300, aniso=(50, 1)); n = noise(seed + 2, 2.1, 1, 24); m = noise(seed + 3, 1.2, 30, 420); c = rgb(renk) * (1 + n * .06 + cz2 * .020 + cz * .010 + m * .010)[..., None]
    q = (ss(-n + cz2 * .2, .5, 2.1) * .55)[..., None]; c = c * (1 - q) + rgb(koyu) * q; t = (ss(noise(seed + 4, 1.7, 2, 90) + cz * .1, 1.0, 2.4) * .42)[..., None]; c = c * (1 - t) + rgb(tuz) * t; a = noise(seed + 5, 1.8, 2, 120, aniso=(1, 8)); z = (ss(a, 2.4, 3.2) * .5)[..., None]; c = c * (1 - z) + rgb('#3A2D25') * z; ku = ss(noise(seed + 6, .6, 60, 400), 2.6, 3.2); c = c * (1 - .3 * ku)[..., None]
    return np.clip(c, 0, 1), _n3(cz * .0004 + cz2 * .00025 + n * .0008, w, h)

def halat10(w=.2, h=.2, renk='#A08A62', koyu='#4E4030', seed=61, **k):
    """Bükme halat: üç kol, sarmal; u çevre (m), v boyunca (m). Kol arası koyu ve derin, lifler kol yönünde."""
    x, y = (_I + .5) / PX, (PX - .5 - _J) / PX; f = noise(seed, 1.8, 3, 40) * .010; ph = (x * 3 + y * 3 + f) % 1; no = np.floor(x * 3 + y * 3 + f).astype(int) % 3; a = np.sin(ph * np.pi); w_ = noise(seed + 1, 1.8, 2, 24); lif = np.sin((x * 38 + y * 13 + w_ * .10) * TAU_) * .45 + np.sin((x * 67 + y * 22 + w_ * .16) * TAU_) * .4 + noise(seed + 2, 1.4, 8, 120) * .25
    g = ss(a, 0, .62); c = rgb(koyu) * (1 - g[..., None]) + rgb(renk) * g[..., None]; c = c * (1 + lif * .13 + np.array([.03, -.05, .02])[no] + noise(seed + 3, 2., 1, 12) * .05)[..., None]; k_ = (ss(noise(seed + 4, 1.6, 3, 60), 1., 2.4) * .4)[..., None]; c = c * (1 - k_) + rgb('#C8B78F') * k_
    return np.clip(c, 0, 1), _n3(np.sqrt(np.clip(a, 0, 1)) * .010 + lif * .0010, w, h)
def hasir10(w=.8, h=.8, renk='#A08E6A', koyu='#4E402E', seed=63, en=.020, **k):
    """Saz hasır: ince yassı saz şeritleri, iki üst bir alt örgü; şerit şerit ton, yer yer kopuk uç ve kir."""
    n = max(6, round(w / en / 3) * 3); x, y = (_I + .5) / PX * n, (PX - .5 - _J) / PX * n; r = np.random.default_rng(seed); x = x + noise(seed, 2., 1, 12) * .10; y = y + noise(seed + 1, 2., 1, 12) * .10; i, j = np.floor(x).astype(int) % n, np.floor(y).astype(int) % n; fx, fy = x % 1, y % 1
    ust = ((i + j) % 3) < 2; t = np.where(ust, fy, fx); s = np.where(ust, x, y); kk = np.where(ust, (i + j) % 3 + fx, ((j - i) % 3) * 0 + fy); L = np.where(ust, 2., 1.); kub = np.sin(np.clip(kk / L, 0, 1) * np.pi) ** .6; e = np.minimum(t, 1 - t); yl = ss(e, .02, .16)
    ta, tb = r.normal(0, .10, n), r.normal(0, .10, n); lif = np.where(ust, noise(seed + 2, 1.1, 10, 420, aniso=(24, 1)), noise(seed + 3, 1.1, 10, 420, aniso=(1, 24))); m = noise(seed + 4, 2., 1, 16); v = (1 + np.where(ust, ta[j], tb[i]) + lif * .07 + m * .05) * (.55 + .45 * kub * yl)
    c = rgb(renk) * v[..., None]; g = ((1 - yl) * .55 + ss(-m, .8, 2.2) * .3)[..., None]; c = c * (1 - g) + rgb(koyu) * g; return np.clip(c, 0, 1), _n3((kub * .0034 + .0012 * yl + lif * .0002) , w, h)

# ================================================================ katalog değişimi
def _ad(ad, fn, rough=None, **kw):
    """Katalogdaki malzemeyi yeni üreticiye bağlar (karo, pürüz, metal aynı; build.py'lerin verdiği renk gibi ekler geçerli kalır)."""
    if ad in D.K: s = D.K[ad]; D.K[ad] = {**s, 'fn': fn, 'kw': {**{k: v for k, v in s['kw'].items() if k not in ('v', 'ad')}, **kw}, **({'rough': rough} if rough else {})}
MIXTUM = ([(.076, 'tugla')] * 5 + [(.178, 'tas'), (.155, 'tas'), (.185, 'tas'), (.160, 'tas'), (.172, 'tas'), (.150, 'tas'), (.180, 'tas')])
def mixtum10(w=4.8, h=4.8, tas='#BFB198', tugla='#A2664C', harc='#B9AA8E', seed=51, siva=0., siva_renk='#D3C5AA', kat=None, **k):
    """Opus mixtum: beş sıra ince tuğla hatıl + yedi sıra küçük kesme taş; derzi kalın kireç harç.
    Karo 4,8 m olduğundan göze takılan tek leke uzun duvarda dizi dizi yinelenir: sıva öbeği yok, tuğla ve taş tonu birbirine yakın, en koyu ve en açık parça kısık."""
    T = lambda c, a, q: '#%02X%02X%02X' % tuple(int(max(0, min(1, v)) * 255) for v in rgb(c) * np.array([a * (1 + q), a, a * (1 - q)])); pal = lambda c, L: [(T(c, a, q), p) for a, q, p in L]
    return orgu10(w, h, MIXTUM * (kat or max(1, round(h / 1.6))), tas=tas, tugla=tugla, harc=harc, derz=.026, uzun=(.17, .40), tugla_boy=.36, jitter=.045, ton=.024, kabar=.016, egri=.0035, mikro_g=.055, asinma=.55, kopuk=.4, siva=siva, siva_renk=siva_renk, seed=seed, akinti=.06,
                  pal=pal(tas, ((1, 0, 5), (1.05, .012, 2), (.94, -.012, 2), (.96, .028, 1.6), (.90, 0, 1))), tpal=pal(tugla, ((1, 0, 5), (1.06, -.02, 2), (.92, -.03, 2), (1.02, -.08, 1.6), (.86, -.05, .8))))
def _moloz_uy(w, h, renk='#A3957C', ad=None, seed=3, harc=None, **k):
    if ad == 'stacked_stone_wall': return moloz10(w, h, renk, (.06, .15), (1.7, 4.2), harc or '#6B5E49', .012, .026, seed, kare=4.)        # kuru duvar: yassı taş, harçsız
    return moloz10(w, h, renk, (.13, .30), (.95, 2.2), harc or '#9A8769', seed=seed, kare=3.4)
def _yonma_uy(w, h, renk='#B8AA92', seed=1, **k): return moloz10(w, h, renk, (.24, .42), (.95, 2.1), '#9F9075', .018, .024, seed, kare=5.5, ton=.02, mikro_g=.055)
def _kesme_uy(w, h, renk='#B4A78E', seed=1, **k): return orgu10(w, h, [(.42, 'tas'), (.36, 'tas'), (.46, 'tas'), (.38, 'tas'), (.38, 'tas')] * max(1, round(h / 2)), tas=renk, harc='#8E8068', derz=.010, uzun=(.55, 1.15), kabar=.010, egri=.003, jitter=.055, seed=seed, asinma=.8)
def _levha_kes(w, h, tas='#B8AA92', harc='#857B6A', siralar=None, uzun=(.7, 1.3), derz=.02, seed=9, jitter=.06, kabar=.01, renk=None, **k):
    """Taş döşeme (kaldirim-iri, levha-330, rıhtım): mermer değil, damarsız kireçtaşı levha."""
    t = rgb(renk or tas); g = '#%02X%02X%02X' % tuple(int(max(0, min(1, v)) * 255) for v in t * np.array([1.0, .95, .86])); return levha10(w, h, [s for s, _ in siralar] if siralar else (.6, .7, .55, .65), uzun, derz, renk or tas, g, '#8A8172', .16, seed, max(.05, jitter), .34, '#B5A17C', max(.006, min(.012, kabar)), .032, .006, .2, harc, .5, .22)
def _tahta_uy(w, h, renk='#6B4A33', en=.2, foto_ad=None, seed=9, jitter=.08, **k): return tahta10(w, h, renk, en, k.get('yatay', False), k.get('bindirme', 0.), k.get('boya', 0.), jitter, k.get('derz', .006), seed, None, .8, .55 if foto_ad == 'weathered_planks' else .30)
TUR = 9            # üretici değişince artır: önbellek anahtarı üreticinin adını taşır
for _f in (orgu10, moloz10, kerpic10, mermer10, levha10, saz10, tahta10, agac10, comlek10, halat10, hasir10, mixtum10, _moloz_uy, _yonma_uy, _kesme_uy, _levha_kes, _tahta_uy): _f.__name__ = f'{_f.__name__.strip("_")}_{TUR + (_f is agac10) + 2 * (_f in (moloz10, _moloz_uy, _yonma_uy)) + 3 * (_f in (mermer10, levha10, _levha_kes, mixtum10))}'
def yatir(m):
    """Uzun yatay mermer parçada (arşitrav, silme, basamak) damar boyuna aksın: dokunun dik damarı sütun içindir, yatay yüzün UV'si çeyrek döner. Bloklu mermer, küçük parça ve dik yüz olduğu gibi kalır."""
    def mi(mat):
        ad, kw = m.over.get(mat, (mat, {})); s = D.K.get(ad); return bool(s) and s['fn'].__name__.startswith('mermer10') and not {**s['kw'], **kw}.get('blok')
    ev = {}
    for F in m.parts.values():
        for i, (Q, mat, uv, t) in enumerate(F):
            if mat not in ev: ev[mat] = mi(mat)
            if ev[mat] and len(uv) >= 3:
                du, dv = (max(a[k] for a in uv) - min(a[k] for a in uv) for k in (0, 1))
                if du > .7 and du > 1.3 * dv: F[i] = (Q, mat, [(v, -u) for u, v in uv], t)
def uygula():
    """Yalnız MÖ 340 / 330 / ortak-varliklar üretiminde: aynı katalog adları yeni üreticiye bağlanır. 1453 ve 1890 build.py'leri bu kitleri ödünç alsa da kendi dokusunu korur."""
    import sys
    a = str(getattr(sys.modules.get('__main__'), '__file__', '') or sys.argv[0])
    if '3-konst' in a or '4-ders' in a or getattr(D, '_antik10_yok', False): return
    from . import uretim as U
    if not hasattr(U.agla, '_yatir'):
        ham = U.agla
        def agla(m, *a, **k): yatir(m); return ham(m, *a, **k)
        agla._yatir = 1; U.agla = agla
    zemin = ('kaldirim-iri', 'levha-330', 'blok-330')
    for ad, s in list(D.K.items()):
        f = s['fn'].__name__
        if ad in zemin: _ad(ad, _levha_kes)
        elif f in ('orgu', 'orgu_duz'): _ad(ad, kerpic10 if ad == 'kerpic' else orgu10)
        elif f == 'mermer': _ad(ad, mermer10)
        elif f == 'mermer7': _ad(ad, mermer10, renk='#E0D5C5', pembe='#DCC7B0', damar='#968C85', guc=.54, seed=21)
        elif f == 'levha7': _ad(ad, levha10)
        elif f == 'almasik7': _ad(ad, mixtum10); D.K[ad]['tile'] = (4.8, 4.8)
        elif f in ('_agac',): _ad(ad, agac10)
        elif f == 'tahta' and ad.startswith('ahsap'): _ad(ad, _tahta_uy, foto_ad=s['kw'].get('foto_ad'))
        elif f == 'saz_e' or ad == 'saz' and f == 'tahta': D.K[ad] = {**s, 'fn': saz10, 'kw': {}}
        elif f == 'comlek_e': _ad(ad, comlek10)
    for ad in ('hasir', 'v7-hasir-orgu'):
        if ad in D.K and D.K[ad]['fn'] is not hasir10: D.K[ad] = {**D.K[ad], 'fn': hasir10, 'kw': {'renk': '#A48F64'} if ad == 'hasir' else {}, 'tile': (.8, .8)}
    if 'halat10' not in D.K: D.tanim('halat10', halat10, (.2, .2), rough=.95)
    for ad in ('karma-330', 'almasik-bizans', 'e7-almasik'):
        if ad in D.K and D.K[ad]['fn'] is not mixtum10: D.K[ad] = {**D.K[ad], 'fn': mixtum10, 'kw': {}, 'tile': (4.8, 4.8)}
    for ad, fn in (('moloz-tas', _moloz_uy), ('moloz-kaba', _moloz_uy), ('e7-moloz', _moloz_uy), ('v7-moloz', _moloz_uy), ('moloz-kesme', _yonma_uy), ('v7-kesme', _kesme_uy)):
        if ad in D.K and D.K[ad]['fn'] is not fn: s = D.K[ad]; D.K[ad] = {**s, 'fn': fn, 'kw': {k: v for k, v in s['kw'].items() if k in ('renk', 'harc') and (k == 'renk' or ad == 'e7-moloz')}}
    if 'comlek10' not in D.K: D.tanim('comlek10', comlek10, (.8, .8), rough=.86)
def kir10(m, mats, z0=0., L=None, adim=2.5, dip=.55, boy=.9, ust=None, ustton=.80, dalga=.09, renk=(1., .95, .84), yosun=0., parca=None, enaz=1.6):
    """Büyük dik duvarın büyük ölçekli kiri (köşe rengi): dipte nem ve sıçrama, üst kenar altında yağmur izi, boyunca yumuşak ton dalgası. L: modül boyu; dalga uçlarda aynı değere döner, dikişte görünmez."""
    from ist3d import v9 as N; from mathutils import Vector; import math
    if m.lod == 2: return
    s = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1., max(0., (x - a) / (b - a)))); T = math.tau
    def ton(p, n):
        q = p.x if abs(n.y) >= abs(n.x) else p.y; w = q / L if L else q / 9.3
        d = (math.sin(T * w + p.z * .7) * .5 + math.sin(T * w * 2 + 1.3 - p.z * .45) * .35 + math.sin(T * w * 3 + 4.1 + p.z * 1.1) * .25); e = 1 + d * dalga
        a = s(0, boy * (1 + .35 * math.sin(T * w * 3 + .6)), p.z - z0); t = dip + (1 - dip) * a; k = 1 - a
        if ust is not None and p.z <= ust + .02: b = s(0, 1.3, ust - p.z); t *= ustton + (1 - ustton) * b
        return tuple(e * t * (r + (1 - r) * (1 - .8 * k)) * (1 - yosun * k * y) for r, y in zip(renk, (.55, .12, .75)))
    for part, F in m.parts.items():
        if parca and part not in parca: continue
        Y, oz = [], {}
        for fi, (Q, mat, uv, t0) in enumerate(F):
            o = m.ozel.pop((part, fi), None); n = N._nor(Q)
            if mat not in mats or (o and o[0]) or len(Q) > 6 or abs(n.z) > .5:
                if o: oz[len(Y)] = o
                Y.append((Q, mat, uv, t0)); continue
            P = [(Q, list(uv))]; eski = o[1] if o and o[1] else None
            if m.lod == 0 and not eski:
                e = 0 if abs(n.y) >= abs(n.x) else 1; a, b = min(p[e] for p in Q), max(p[e] for p in Q)
                for h in ([] if b - a < enaz else [z0 + boy] + ([ust - 1.3] if ust and ust - 1.3 > z0 + boy + .3 and b - a > 3 else [])): P = [r for q, u in P for r in N._kes(q, u, h)]
                k = int((b - a) / adim)
                for i in range(1, k + 1): P = [r for q, u in P for r in N._kes(q, u, a + (b - a) * i / (k + 1), e)]
            for q, u in P: oz[len(Y)] = (None, [N._carp(eski[i] if eski else t0, ton(p, n)) for i, p in enumerate(q)]); Y.append((q, mat, u, t0))
        m.parts[part] = Y
        for i, o in oz.items(): m.ozel[(part, i)] = o
