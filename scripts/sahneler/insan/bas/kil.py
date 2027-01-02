"""Saç, kaş, bıyık, sakal. Hepsi kıldan başlar: kökler ve akış ortak baş koordinatında tarif edilir, sonra üç yere yazılır:
1) derinin kendisine boyanan kök ve kaş, 2) kafaya oturan ince kabuk (saç ve sakal kütlesi; kenarı kıl kıl biter), 3) siluet ve hacim için kartlar.
Dokular nötr gri (ortalama 0,5): kişinin saç rengiyle çarpılır. Yerleşim (1024): üst 704² saç kabuğu, alt 704×320 sakal kabuğu, sağ 320 sütun kart şeritleri."""
import numpy as np

from cekirdek import Agac, doldur, gurultu, hucre, kil
from tuval import bul
from yol import birim, ss

KB = 1024  # kıl dokusu
TEPE = np.array([0.006, 0.022, 1.735])
TOPUZ = np.array([0.0, 0.062, 1.606])
SERIT = {  # ad: (x, y, en, boy) piksel; kök üstte
    'kisa1': (710, 4, 74, 236), 'kisa2': (788, 4, 74, 236), 'kisa3': (866, 4, 74, 236), 'tel': (944, 4, 74, 236),
    'uzun1': (710, 246, 100, 470), 'uzun2': (814, 246, 100, 470), 'uzun3': (918, 246, 100, 470),
    'topuz': (710, 722, 308, 200), 'kirpik': (710, 928, 308, 40), 'biyik': (710, 974, 308, 46),
}
# uzun sakallıda kart sütunu başka bölünür: geniş örtü + küçülmüş uzun şeritler (topuz yok)
SERIT_UZUN = {**{a: b for a, b in SERIT.items() if a != 'topuz'}, 'ortu': (710, 246, 308, 420), 'uzun1': (710, 672, 100, 250), 'uzun2': (814, 672, 100, 250), 'uzun3': (918, 672, 100, 250)}
SERIT_KISA = dict(SERIT)
SAC_RENK = {'siyah': '#3f3530', 'koyu kahve': '#4a3628', 'kahve': '#4f3826', 'kumral': '#7a5a38', 'kızıl': '#7c3f22', 'sarı': '#b08d57', 'kır': '#7d7872', 'ak': '#cfcac0'}


def azimut(K):
    """Önden sağa-sola açı (0 ön, π arka) ve tepeden kutup açısı"""
    return np.arctan2(np.abs(K[..., 0]), -(K[..., 1] + 0.040))


# saç çizgisi: açı (derece) → yükseklik
_SC = np.array([[0, 1.7165], [22, 1.7160], [36, 1.7105], [46, 1.6960], [55, 1.6720], [63, 1.6500], [68, 1.6230], [76, 1.6200], [82, 1.6480], [88, 1.6580], [95, 1.6400], [102, 1.6050], [112, 1.5700], [135, 1.5470], [180, 1.5380]])


_kulak = None


def kulak_uz(K):
    """Kulağa uzaklık (ortak koordinatta; kulak köşeleri UV adasındaki yerinden bulunur)"""
    global _kulak
    if _kulak is None:
        from scipy.spatial import cKDTree

        from ag import KANON, adalar

        F, FT, ada, VT = adalar()
        u, v = VT[FT][..., 0], VT[FT][..., 1]
        m = (ada == 0)[:, None] & (((u - 0.846) / 0.030) ** 2 + ((np.abs(v - 0.4835) - 0.1535) / 0.019) ** 2 < 1)
        k = KANON[np.unique(F[m])]
        _kulak = cKDTree(k)
    s = K.reshape(-1, 3)
    o = np.full(len(s), 0.05)
    m = (np.abs(s[:, 0]) > 0.045) & (s[:, 1] < 0.02) & (s[:, 1] > -0.11) & (s[:, 2] > 1.55) & (s[:, 2] < 1.70)
    if m.any():
        o[m] = _kulak.query(s[m])[0]
    return o.reshape(K.shape[:-1])


def dudak_uz(K):
    """Dudak bölgesine kaba işaretli uzaklık: içeride eksi"""
    ax, z = np.abs(K[..., 0]), K[..., 2]
    ust = np.interp(ax, [0, 0.006, 0.015, 0.021, 0.0255], [1.5738, 1.5742, 1.5720, 1.5695, 1.5668])
    alt = np.interp(ax, [0, 0.009, 0.018, 0.0255], [1.5595, 1.5600, 1.5625, 1.5664])
    return np.maximum(np.maximum(z - ust, alt - z), (ax - 0.0255) * 0.8)


def sac_ic(K, geri=0.0, kadin=False, tohum=0):
    """Saç çizgisinden içeri uzaklık (m, yaklaşık); dışarısı eksi. geri: alında çekilme"""
    f = np.degrees(azimut(K))
    z = np.interp(f, _SC[:, 0], _SC[:, 1])
    z = z + geri * (0.016 * np.exp(-((f / 14) ** 2)) * 0.5 + 0.022 * np.exp(-(((f - 36) / 14) ** 2)))
    if kadin:
        z = z - 0.0085 * np.exp(-((f / 38) ** 2)) + 0.028 * np.exp(-(((f - 72) / 7) ** 2))
    d = (K[..., 2] - z) * np.interp(f, [0, 30, 55, 70, 180], [0.9, 0.85, 0.55, 0.7, 0.9])
    d = np.minimum(d, kulak_uz(K) - 0.0035)
    return d + 0.0016 * gurultu(K, 0.006, tohum + 1) + 0.0010 * gurultu(K, 0.0022, tohum + 2)


_UST = np.array([[0.0, 1.5860], [0.012, 1.5865], [0.024, 1.5840], [0.0305, 1.5750], [0.036, 1.5680], [0.046, 1.5730], [0.056, 1.5860], [0.064, 1.6030], [0.069, 1.6250], [0.080, 1.6400]])


def sakal_ic(K, tohum=0, yalniz=None, uzun=False):
    """Sakal bölgesinde içeri uzaklık (m); yalniz='biyik' ise yalnız dudak üstü"""
    ax, y, z = np.abs(K[..., 0]), K[..., 1], K[..., 2]
    ust = np.interp(ax, _UST[:, 0], _UST[:, 1]) - z
    if yalniz == 'biyik':
        d = np.minimum(np.minimum(ust, z - np.interp(ax, [0, 0.015, 0.024, 0.029, 0.034], [1.5742, 1.5722, 1.5675, 1.5600, 1.5570])), 0.0335 - ax)
    else:
        alt = z - np.interp(ax, [0, 0.03, 0.055, 0.075], [1.5060, 1.5110, 1.5260, 1.5460])
        d = np.minimum(np.minimum(ust, alt), (np.interp(z, [1.52, 1.56, 1.60], [-0.040, -0.040, -0.050]) - y) * 0.7)
        # alt dudak altı: iki yanda açıklık, ortada tutam
        d = np.minimum(d, np.hypot((ax - 0.013) / 1.2, (z - 1.5535) / 0.8) - (0.0050 if not uzun else 0.0028))
        d = np.minimum(d, dudak_uz(K) - 0.0004)
        d = np.minimum(d, kulak_uz(K) - 0.004)
    d = np.where(y > -0.02, -0.02, d)
    return d + 0.0014 * gurultu(K, 0.005, tohum + 3) + 0.0009 * gurultu(K, 0.002, tohum + 4)


class Yuzey:
    """Baş derisi: ortak koordinattan (K) kişinin yüzeyine (P, N) ve atlas pikseline (X) geçiş"""

    def __init__(s, d):
        m = (d['ada'][d['T'][:, 0]] == 0) | (d['ada'][d['T'][:, 0]] == 2)
        s.d, s.T = d, d['T'][m]
        s.K, s.P, s.N, s.X, s.W = d['K'], d['P'], d['N'], d['X'], d['W']
        s.a = Agac(s.K, s.T)
        s.pa = Agac(s.P, s.T)
        e = s.K[s.T]
        s.alan = np.linalg.norm(np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]), axis=1) / 2
        s.NK = np.stack([s.N[:, 0], -s.N[:, 2], s.N[:, 1]], 1)

    def yer(s, k):
        _, t, w = s.a.yakin(k)
        c = s.T[t]
        al = lambda a: (a[c] * w[..., None]).sum(1)
        return dict(K=al(s.K), P=al(s.P), N=birim(al(s.N)), NK=birim(al(s.NK)), X=al(s.X), c=c[:, 0], t=t)

    def kok(s, n, maske, rs):
        """maske(K) olasılığıyla yüzeyden kök seç"""
        mk = maske(s.K[s.T].mean(1))
        o = s.alan * np.maximum(mk, 0)
        m2 = np.maximum(maske(s.K[s.T].reshape(-1, 3)).reshape(-1, 3).max(1), mk) > 0
        o = np.where(m2, np.maximum(o, s.alan * 0.3), 0)
        t = rs.choice(len(s.T), n * 2, p=o / o.sum())
        u, v = rs.random((2, n * 2))
        f = u + v > 1
        u[f], v[f] = 1 - u[f], 1 - v[f]
        k = s.K[s.T[t]]
        k = k[:, 0] * (1 - u - v)[:, None] + k[:, 1] * u[:, None] + k[:, 2] * v[:, None]
        q = maske(k)
        k = k[rs.random(len(k)) < q / max(q.max(), 1e-6)]
        return k[:n]


def ak_yon(kisi):
    """Saçın akış alanı: K → K uzayında yön (teğet izdüşümü çağıran yapar)"""
    s = kisi['sacKil']
    if s.get('ayrik'):

        def f(K):
            x, y, z = K[..., 0], K[..., 1], K[..., 2]
            sg = np.where(x >= 0, 1.0, -1.0)
            h = TOPUZ - K
            u = birim(h)
            uz = np.linalg.norm(h, axis=-1)
            on = ss(0.10, 0.17, uz)
            yan = np.stack([sg * 1.0, 0.25 + 0 * x, -0.55 + 0 * x], -1)
            w = np.exp(-((np.abs(x) / 0.040) ** 2)) * on
            # şakakta aşağı ve geriye kavis
            sk = ss(0.045, 0.07, np.abs(x)) * ss(-0.02, -0.08, y)
            v = u * (1 - 0.75 * w)[..., None] + yan * (1.15 * w)[..., None] + np.array([0, 0.35, -0.30]) * sk[..., None]
            return birim(v)

        return f

    def g(K):
        v = K - TEPE
        v[..., 2] *= 0.6
        v = birim(v)
        on = ss(-0.02, -0.09, K[..., 1]) * ss(1.675, 1.70, K[..., 2])
        # önde yana yatık öne tarama
        v = v * (1 - 0.35 * on[..., None]) + np.array([0.62, -0.45, 0.0]) * 0.35 * on[..., None]
        yan = ss(1.70, 1.66, K[..., 2])
        v = v * (1 - 0.7 * yan[..., None]) + np.array([0, 0.28, -0.95]) * 0.7 * yan[..., None]
        on2 = yan * ss(-0.05, -0.075, K[..., 1])
        return birim(v + np.array([0, 0.2, -0.5]) * on2[..., None])

    return g


def yuru(yz, k, yon, boy, n, dalga=0.0, tohum=0, sap=None):
    """Kökten başlayıp yüzeyi izleyen kıl yolları: (m, n, 3) K ve eşlikçileri"""
    ad = np.asarray(boy, float) / (n - 1)
    k = k.copy()
    L = [yz.yer(k)]
    k = L[0]['K']
    for i in range(1, n):
        v = yon(k)
        if sap is not None:
            v = birim(v + sap)
        if dalga:
            g = np.stack([gurultu(k + [0, 0, 0.0], 0.018, tohum + 7), gurultu(k + [3, 0, 0], 0.018, tohum + 8), gurultu(k + [0, 3, 0], 0.018, tohum + 9)], -1)
            v = birim(v + dalga * 0.6 * g)
        N = L[-1]['NK']
        v = birim(v - N * (v * N).sum(-1, keepdims=True))
        k = k + v * (ad[:, None] if np.ndim(ad) else ad)
        L.append(yz.yer(k))
        k = L[-1]['K']
    return {a: np.stack([q[a] for q in L], 1) for a in ('K', 'P', 'N', 'NK', 'X')} | {'c': L[0]['c']}


def kirp(K, dis):
    """Yolu ilk 'dışarı' noktasında bitirir (aynı nokta sayısıyla yeniden örnekler)"""
    m, n = K.shape[:2]
    son = np.where(dis.any(1), np.maximum(dis.argmax(1) - 0.5, 0.3), n - 1)
    t = np.linspace(0, 1, n)[None] * son[:, None]
    j = np.minimum(t.astype(int), n - 2)
    w = (t - j)[..., None]
    a = np.arange(m)[:, None]
    return K[a, j] * (1 - w) + K[a, j + 1] * w


def ciz(X, r, z, l, W, H, kopma=30):
    """(m,n,2) piksel yolları → kil tamponları. r, z, l: (m,n)"""
    C = np.stack([X[..., 0], X[..., 1], r, z, l], -1)
    bos = np.linalg.norm(np.diff(X, axis=1), axis=-1).max(1) < kopma
    return kil(list(C[bos]), W, H)


# ---------------------------------------------------------------- 1) deriye boyanan kıl
def boya(D, yz, kisi):
    """Kaş, sakal gölgesi/kökü, saç kökü: derinin rengine ve kabartmasına; D.kil: kıl payı (saç rengiyle boyanan oran)"""
    B, e = D.tv.B, D.tv.B / 1024
    rs = np.random.default_rng(kisi['deri']['tohum'] + 100)
    a = kisi['deri']
    renk = np.array([int(SAC_RENK[kisi['sacRenk']][i : i + 2], 16) / 255 for i in (1, 3, 5)])
    renk = np.where(renk < 0.04045, renk / 12.92, ((renk + 0.055) / 1.055) ** 2.4)
    pay, par, yuk = np.zeros((B, B), np.float32), np.ones((B, B), np.float32), np.zeros((B, B), np.float32)
    kir = kisi['sacKil'].get('kir', 0)

    # dokunun seyrek olduğu yerde (çene altı) kıllar üst üste binip koyu leke olmasın: alfa, metreye düşen piksele göre azalır
    yo = 1 / np.sqrt(np.maximum(np.linalg.norm(np.cross(D.tv.Dx, D.tv.Dy), axis=-1), 1e-12))
    YG = (np.clip(yo / np.median(yo[D.on & (D.z > 1.56) & (D.z < 1.69)]), 0.25, 1) ** 1.7).astype(np.float32)

    def ekle(Y, r, l, guc, yum=0.5, yg=True):
        nonlocal pay, par, yuk
        m, n = Y['X'].shape[:2]
        t = np.linspace(0, 1, n)[None]
        rr = np.asarray(r).reshape(-1, 1) * (1 - 0.65 * t) * np.ones((m, 1))
        z = rs.random((m, 1)) * 0.5 + 0.3 * np.sin(np.pi * np.clip(t, 0, 1)) + 0.1
        ll = np.asarray(l).reshape(-1, 1) * np.ones((1, n))
        Z, L, _ = ciz(Y['X'] * e, rr, z * np.ones((1, n)), ll, B, B, 30 * e)
        ic = (Z >= 0).astype(np.float32)
        al = np.clip(bul(ic * YG if yg else ic, yum) * guc, 0, 1)
        L2 = bul(np.where(ic > 0, L, 0), yum) / np.maximum(bul(ic, yum), 1e-3)
        par = np.where(al > pay, L2, par)
        pay = np.maximum(pay, al)
        yuk = np.maximum(yuk, al)

    # --- kaş
    ks = kisi['kas']
    ince = ks.get('ince', 0)
    S = np.array([[0.0100, 1.6530], [0.0180, 1.6553], [0.0280, 1.6572], [0.0385, 1.6571], [0.0475, 1.6545], [0.0550, 1.6502]])
    S[:, 1] += np.array([0, 0.2, 0.8, 1.0, 0.5, 0]) * 0.0032 * ks['kavis'] + (0.0012 if ince else -0.0006)
    S[:, 0] *= ks['uzun']
    kal = np.array([0.0023, 0.0033, 0.0032, 0.0028, 0.0020, 0.0008]) * ks['kalin'] * (0.9 if ince else 1.0)
    for sg in (1, -1):
        n = int((430 if ince else 460) * ks['kalin'] * (1.25 if ks.get('gur') else 1))
        t = rs.random(n) ** 0.92 * 5
        u = np.clip(rs.normal(0, 0.55, n), -1.15, 1.15)
        i = np.minimum(t.astype(int), 4)
        f = t - i
        c = S[i] * (1 - f)[:, None] + S[i + 1] * f[:, None]
        g = kal[i] * (1 - f) + kal[i + 1] * f
        th = np.radians(np.interp(t, [0, 0.8, 2, 3.5, 5], [62, 42, 20, -4, -28]) - u * 18 + rs.normal(0, 9, n))
        ds = np.stack([np.cos(th), np.sin(th)], 1)
        k = np.stack([sg * (c[:, 0] + 0.15 * u * g), np.full(n, -0.15), c[:, 1] + u * g], 1)
        y0 = yz.yer(k)
        bo = np.interp(t, [0, 1, 3, 5], [0.0055, 0.0075, 0.0085, 0.0060]) * rs.uniform(0.7, 1.15, n) * (0.8 if ince else 1.0) * (1.25 if ks.get('gur') else 1)
        kv = rs.normal(0, 0.25, n)
        yol = lambda K, d0=ds, kv=kv: np.stack([sg * d0[:, 0], 0 * d0[:, 0], d0[:, 1] - 0.25 * np.abs(kv)], -1)
        Y = yuru(yz, y0['K'], yol, bo, 5)
        l = rs.uniform(0.42, 0.72, n) * np.where(rs.random(n) < kir, 3.5, 1) if kir < 0.5 else rs.uniform(0.50, 0.85, n)
        ekle(Y, rs.uniform(0.34, 0.54, n) * e, l, 0.66 if kir >= 0.5 else 0.78 if ince else 0.95, 0.42 * e, False)
    # kaş altı gölgesi: seyrek yerde deri de hafif koyu
    bl = sum(np.exp(-(((D.ax - c[0]) / 0.0075) ** 2 + ((D.z - c[1]) / (0.0036 * ks['kalin'])) ** 2)) for c in S[:5])
    al = np.clip(bl * 0.34 * D.on, 0, 0.44)
    par = np.where(al > pay, 0.6, par)
    pay = np.maximum(pay, al)
    if ks.get('birlesik'):
        n = int(50 * ks['birlesik'])
        k = np.stack([rs.normal(0, 0.004, n), np.full(n, -0.15), rs.normal(1.655, 0.0035, n)], 1)
        Y = yuru(yz, k, lambda K: np.stack([np.sign(K[:, 0]) * 0.5, 0 * K[:, 0], 1 + 0 * K[:, 0]], -1), rs.uniform(0.004, 0.006, n), 4)
        ekle(Y, np.full(n, 0.6 * e), rs.uniform(0.9, 1.4, n), 0.6, 0.45 * e)

    # --- sakal kökü ve gölgesi
    if a['golge'] > 0:
        uzun = kisi['sakal'] in ('kisa', 'uzun')
        uz2 = kisi['sakal'] == 'uzun'
        mk = lambda K: ss(-0.001, 0.007, sakal_ic(K, a['tohum'], uzun=uz2))
        # kılın deri altındaki maviye çalan gölgesi
        g = ss(-0.002, 0.009, sakal_ic(D.K.reshape(-1, 3), a['tohum'], uzun=uz2).reshape(B, B)) * D.on * (1 - D.agz)
        bb = ss(-0.001, 0.004, sakal_ic(D.K.reshape(-1, 3), a['tohum'], 'biyik').reshape(B, B)) * D.on * (1 - D.agz)
        tum = g if uzun else g * a['golge']
        D.C = D.C * (1 - (0.30 if not uzun else 0.45) * tum[..., None] * np.array([1.05, 0.95, 0.72]))
        n = 15000 if uzun else int(11000 * a['golge'] + 1500)
        k = yz.kok(n, mk, rs)
        yon = lambda K: birim(np.stack([0.25 * np.sign(K[:, 0]), 0.1 + 0 * K[:, 0], -1 + 0 * K[:, 0]], -1))
        Y = yuru(yz, k, yon, rs.uniform(0.0009, 0.0021, len(k)) * (2.2 if uzun else 1), 3)
        ekle(Y, np.full(len(k), 0.62 * e), rs.uniform(0.8, 1.6, len(k)) * np.where(rs.random(len(k)) < kir, 4 if kir < 0.5 else 1, 1), 0.72 if uzun else 0.50, 0.5 * e)
        if kisi.get('biyik'):
            al = bb * (0.85 if uzun else 0.62)
            par = np.where(al > pay, 0.9, par)
            pay = np.maximum(pay, al)
        if uzun:
            al = g**1.6 * 0.88  # sakalın altı kök renginde: dudak altında kılların arasından açık deri parlamasın
            par = np.where(al > pay, 0.9, par)
            pay = np.maximum(pay, al)
    # --- saç kökü: kabuğun altı ve kenarı
    s = kisi['sacKil']
    kd = bool(s.get('ayrik'))
    KK = D.K.reshape(-1, 3)
    ic = sac_ic(KK, s.get('alin', 0), kd, a['tohum']).reshape(B, B)
    bo = D.bas | ((D.tv.ada == 2) & (D.z > 1.505) & (D.y > -0.03))  # ense: saç dibi boyun adasına da taşar
    ic = np.where(bo, ic, -0.05)
    tp = tepe_sik(D.K, s)
    # kaynağın kendi kazınmış saç lekesi deri rengine döner
    al = ss(-0.002, 0.012, ic) * (0.25 + 0.60 * tp)
    par = np.where(al > pay, 0.75, par)
    pay = np.maximum(pay, al)
    yn = ak_yon(kisi)
    k = yz.kok(9000, lambda K: ss(-0.004, 0.006, sac_ic(K, s.get('alin', 0), kd, a['tohum'])) * ss(0.030, 0.014, sac_ic(K, s.get('alin', 0), kd, a['tohum'])) * (0.3 + 0.7 * tepe_sik(K, s)), rs)
    Y = yuru(yz, k, yn, rs.uniform(0.006, 0.014, len(k)) * (1.4 if kd else 1), 5)
    ekle(Y, np.full(len(k), 0.66 * e), rs.uniform(0.7, 1.5, len(k)) * np.where(rs.random(len(k)) < kir, 4 if kir < 0.5 else 1, 1), 0.80, 0.5 * e)
    KAT = kil_kat(renk)
    c = renk * KAT
    D.kilKat = KAT
    D.kil = pay * D.deriM
    D.C = D.C * (1 - D.kil[..., None]) + np.clip(c * par[..., None], 0, 0.9) * D.kil[..., None]
    D.H = D.H + 0.00006 * yuk
    return D


def kil_kat(renk):
    """Koyu saç, AgX eğrisinde kara leke olmasın: doğrusal renkte yükseltme"""
    return float(np.clip(0.030 / max(renk.mean(), 1e-3), 1.0, 1.6))


def tepe_sik(K, s):
    """Tepede sıklık (kelleşme): 1 sık"""
    t = s.get('tepe', 1.0)
    if s.get('ayrik') or t >= 0.9:
        return np.ones(K.shape[:-1], np.float32)
    r = np.hypot(K[..., 0] / 0.060, (K[..., 1] + 0.045) / 0.085)
    u = ss(1.05, 0.55, r) * ss(1.69, 1.71, K[..., 2])
    return 1 - (1 - t) * u


# ---------------------------------------------------------------- 2) doku: kabuklar ve şeritler
_CAT = np.array([0.0, -0.040, 1.622]), birim(np.array([0, 0.22, 0.975])), birim(np.array([0, -0.975, 0.22]))  # merkez, tepe, ön


def disk(K):
    """Saç kabuğunun UV'si: tepeden açılan disk (piksel, 704²)"""
    c, e, on = _CAT
    v = birim(K - c)
    th = np.arccos(np.clip(v @ e, -1, 1))
    f = np.arctan2(v[..., 0], v @ on)
    r = np.minimum(th / np.radians(146), 1) * 348
    return np.stack([352 + r * np.sin(f), 352 + r * np.cos(f)], -1)


def silindir(K):
    """Sakal kabuğunun UV'si: yüz çevresi × yükseklik (piksel, 704×320, y 704'ten)"""
    f = np.arctan2(K[..., 0], -(K[..., 1] + 0.045))
    return np.stack([352 + f / np.radians(112) * 346, 708 + (1.655 - K[..., 2]) / 0.175 * 312], -1)


def serit_ciz(ad, rs, tam):
    """Kart şeridi: kök üstte, uçta seyrelen kıllar"""
    x, y, w, h = SERIT[ad]
    S = 3
    W, H = w * S, h * S
    L = []
    if ad.startswith(('kisa', 'uzun', 'tel')):
        uz = ad.startswith('uzun')
        n = {'kisa1': 120, 'kisa2': 90, 'kisa3': 62, 'tel': 15, 'uzun1': 140, 'uzun2': 100, 'uzun3': 44}[ad]
        ob = rs.integers(4, 7)  # tutam sayısı
        om = np.linspace(0.14, 0.86, ob) + rs.normal(0, 0.03, ob)
        t = np.linspace(0, 1, 14)
        for i in range(n):
            o = om[rs.integers(ob)]
            x0 = np.clip(rs.normal(o, 0.13), 0.05, 0.95)
            x1 = np.clip(o + rs.normal(0, 0.045 if ad != 'tel' else 0.16), 0.04, 0.96)
            boy = rs.uniform(0.55, 0.99) if rs.random() < 0.6 else rs.uniform(0.3, 0.8)
            bas = rs.uniform(0, 0.16) ** 1.4
            tt = bas + t * max(boy - bas, 0.1)
            dal = (0.020 if uz else 0.008) * np.sin(2 * np.pi * (tt * rs.uniform(1.2, 2.2) * (1.6 if uz else 0.6) + o * 3 + rs.normal(0, 0.06))) * tt
            xs = x0 + (x1 - x0) * tt**0.8 + dal
            r = rs.uniform(0.8, 1.35) * (1.1 if uz else 1.0) * np.interp(t, [0, 0.1, 0.6, 1], [0.4, 1.0, 0.85, 0.25])
            l = rs.uniform(0.88, 1.10) * (0.94 + 0.12 * np.sin(o * 40)) * np.interp(tt, [0, 0.25, 1], [0.80, 0.97, 1.06])
            L.append(np.stack([xs * W, 2 + tt * (H - 4), r * S / 2.2, np.full(14, rs.random() * 0.6 + 0.2) + 0.2 * np.sin(np.pi * tt), l], 1))
    elif ad == 'ortu':  # uzun sakal örtüsü: eni boyunca dolu, ucu tutam tutam seyrelir
        t = np.linspace(0, 1, 18)
        om = np.linspace(-0.02, 1.02, 15) + rs.normal(0, 0.012, 15)
        ob = rs.uniform(0.80, 1.0, 15)
        for i in range(1100):
            j = rs.integers(15)
            x0 = om[j] + rs.normal(0, 0.034)
            b0, b1 = rs.uniform(0, 0.13), ob[j] * (rs.uniform(0.80, 1.0) if rs.random() < 0.55 else rs.uniform(0.35, 0.85))
            tt = b0 + t * (b1 - b0)
            dr = rs.uniform(0.25, 0.85)
            xs = x0 + (om[j] - x0) * dr * tt**1.5 + 0.007 * np.sin(2 * np.pi * (tt * 1.9 + j * 0.37 + rs.normal(0, 0.05))) * tt + rs.normal(0, 0.006) * t
            l = rs.uniform(0.88, 1.10) * (0.95 + 0.10 * np.sin(j * 2.3)) * np.interp(tt, [0, 0.3, 1], [0.84, 0.97, 1.05])
            L.append(np.stack([xs * W, 1 + tt * (H - 3), rs.uniform(0.75, 1.25) * S / 2.1 * np.interp(t, [0, 0.1, 0.7, 1], [0.4, 1, 0.85, 0.2]), np.full(18, rs.random() * 0.6 + 0.2) + 0.15 * np.sin(np.pi * tt), l], 1))
    elif ad == 'topuz':
        t = np.linspace(0, 1, 26)
        for i in range(520):
            y0 = rs.uniform(0.0, 1.0)
            x0 = rs.uniform(-0.3, 1.0)
            b = rs.uniform(0.3, 0.8)
            xs = x0 + t * b
            ys = y0 + 0.05 * np.sin(2 * np.pi * (xs * 2 + y0 * 1.5)) + 0.16 * (xs - 0.5)
            L.append(np.stack([xs * W, (ys % 1.0 if False else ys) * H, np.full(26, rs.uniform(0.9, 1.6) * S / 2), np.full(26, rs.random()) * 0.8 + 0.1, np.full(26, rs.uniform(0.88, 1.12)) * (0.95 + 0.16 * np.cos(2 * np.pi * (y0 * 3 + xs)))], 1))
    elif ad == 'kirpik':
        t = np.linspace(0, 1, 8)
        for i in range(120):
            x0 = rs.uniform(0.02, 0.98)
            b = rs.uniform(0.55, 0.98) * np.interp(x0, [0, 0.3, 0.75, 1], [0.45, 0.8, 1, 0.75])
            dx = np.interp(x0, [0, 0.35, 1], [-0.02, 0.01, 0.06]) + rs.normal(0, 0.008)
            L.append(np.stack([(x0 + dx * t**1.6) * W, 1 + t * b * (H - 2), np.interp(t, [0, 0.4, 1], [1.0, 0.8, 0.2]) * S * 0.62, np.full(8, rs.random()), np.full(8, 0.30)], 1))
    elif ad == 'biyik':  # enine: kök solda (philtrum), uç sağda
        t = np.linspace(0, 1, 12)
        for i in range(150):
            x0, y0 = rs.uniform(0.0, 0.45), rs.uniform(0.12, 0.62)
            b = rs.uniform(0.35, 0.56)
            xs = x0 + t * b
            ys = y0 + (0.66 - y0) * t**1.3 * 0.6 + 0.12 * t**2 + rs.normal(0, 0.03) * t
            L.append(np.stack([xs * W, ys * H, np.interp(t, [0, 0.1, 0.6, 1], [0.7, 1, 0.8, 0.2]) * rs.uniform(0.8, 1.3) * S / 2, np.full(12, rs.random()), rs.uniform(0.65, 1.25) * np.interp(t, [0, 0.3, 1], [0.7, 1, 1.15])], 1))
    Z, l, Y = kil(L, W, H)
    k = (Z >= 0).astype(np.float32)
    ao = np.clip(0.76 + 0.42 * (Z - 0.1), 0.72, 1.08)  # dipteki kıl koyu
    l = l * ao
    say = lambda a: a.reshape(h, S, w, S, -1).mean((1, 3))
    al = say(k)[..., 0]
    g = say(l * k)[..., 0] / np.maximum(al, 1e-3)
    nn = say(np.stack([Y[..., 1] * Y[..., 2], -Y[..., 0] * Y[..., 2]], -1) * k[..., None]) / np.maximum(al, 1e-3)[..., None]
    if ad == 'topuz':
        g, nn = np.where(al > 0.5, g, 0.35), nn
        al = np.ones_like(al)
    tam['a'][y : y + h, x : x + w] = al
    tam['g'][y : y + h, x : x + w] = g
    tam['n'][y : y + h, x : x + w] = nn
    tam['dolu'][y : y + h, x : x + w] = al > 0.02


def kabuk_ciz(Y, uv, kisi, rs, tam, kutu, ic, sik, kir=0.0, r0=0.95, uclu=(0.80, 1.06)):
    """Yüzey boyunca yürüyen kılları kabuğun dokusuna çizer. ic: (B,B) içeri uzaklık (dolgu), sik: dolgu sıklığı"""
    S = 2
    x0, y0, w, h = kutu
    X = (uv(Y['K']) - [x0, y0]) * S
    m, n = X.shape[:2]
    t = np.linspace(0, 1, n)[None]
    e, no = hucre(Y['K'][:, 0], 0.011, 5)
    l = (0.90 + 0.18 * no)[:, None] * rs.uniform(0.91, 1.09, (m, 1)) * (uclu[0] + (uclu[1] - uclu[0]) * t**0.7)
    l = l * np.where(rs.random((m, 1)) < kir, 1.5 if kir < 0.5 else 1.0, 1)
    z = (0.15 + 0.5 * rs.random((m, 1)) + 0.25 * no[:, None]) + 0.1 * np.sin(np.pi * t)
    r = rs.uniform(0.75, 1.25, (m, 1)) * r0 * S * np.interp(t, [0, 0.1, 0.6, 1], [0.7, 1, 0.9, 0.3])
    Z, L, Yn = ciz(X, r, z * np.ones((1, n)), l, w * S, h * S, 60)
    k = (Z >= 0).astype(np.float32)
    L = L * np.clip(0.78 + 0.32 * Z, 0.76, 1.08)
    say = lambda a: a.reshape(h, S, w, S, -1).mean((1, 3))
    al = say(k)[..., 0]
    g = say(L * k)[..., 0] / np.maximum(al, 1e-3)
    nn = say(np.stack([Yn[..., 1] * Yn[..., 2], -Yn[..., 0] * Yn[..., 2]], -1) * k[..., None]) / np.maximum(al, 1e-3)[..., None]
    d = np.clip(ss(0.006, 0.014, ic) * sik, 0, 1)  # içeride dolgu; kenarı kılların kendisi çizer
    g = g * al + 0.42 * (1 - al)
    sl = np.s_[y0 : y0 + h, x0 : x0 + w]
    tam['a'][sl] = np.maximum(al, d)
    tam['g'][sl] = g
    tam['n'][sl] = nn
    tam['dolu'][sl] = tam['a'][sl] > 0.02


# ---------------------------------------------------------------- 3) geometri
class Kil:
    def __init__(s):
        s.P, s.N, s.X, s.W, s.B, s.T, s.grup, s.no = [], [], [], [], [], [], [], 0

    def ekle(s, P, N, X, W, B, T, grup):
        """grup: düzeylerde seyreltme için ad; kabuk parçaları 'kabuk'"""
        s.P.append(P), s.N.append(N), s.X.append(X), s.W.append(W), s.B.append(np.full(len(P), B))
        s.T.append(np.asarray(T) + s.no)
        s.grup.append((grup, len(T), s.no, s.no + len(P)))
        s.no += len(P)

    def kart(s, yol, N, en, ad, W, B, yan=None, kavis=0.25, ters=False, uvx=(0.0, 1.0), boyu=1.0):
        """yol (n,3) orta çizgi, N (n,3) ışık normali, en: genişlik (n,) → 2 köşeli halkalar"""
        x, y, w, h = SERIT[ad]
        n = len(yol)
        t = np.gradient(yol, axis=0)
        t = birim(t)
        b = birim(np.cross(N, t)) if yan is None else yan
        e = (np.ones(n) * en)[:, None]
        v = np.linspace(0, boyu, n)
        u0, u1 = (uvx[1], uvx[0]) if ters else uvx
        P = np.stack([yol - b * e / 2 - N * e * kavis * 0.25, yol + b * e / 2 - N * e * kavis * 0.25], 1).reshape(-1, 3)
        NN = birim(np.stack([N - b * 0.35, N + b * 0.35], 1).reshape(-1, 3))
        X = np.stack([np.stack([x + 0.5 + u0 * (w - 1) * np.ones(n), y + 0.5 + v * (h - 1)], 1), np.stack([x + 0.5 + u1 * (w - 1) * np.ones(n), y + 0.5 + v * (h - 1)], 1)], 1).reshape(-1, 2)
        T = []
        for i in range(n - 1):
            a = 2 * i
            T += [[a, a + 1, a + 3], [a, a + 3, a + 2]]
        s.ekle(P, NN, X, np.repeat(W[None], len(P), 0), B, T, ad)

    def bitir(s):
        o = dict(P=np.concatenate(s.P), N=np.concatenate(s.N), X=np.concatenate(s.X), W=np.concatenate(s.W), B=np.concatenate(s.B), T=np.concatenate(s.T))
        o['grup'] = s.grup
        # üçgenin yüzü ışık normaliyle aynı yana baksın: motor arka yüzde normali ters çevirir, tutam karanlıkta kalır
        e = o['P'][o['T']]
        ters = (np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]) * o['N'][o['T']].sum(1)).sum(1) < 0
        o['T'][ters] = o['T'][ters][:, [0, 2, 1]]
        return o


def kabuk(yz, ic, kalin, uv, kutu_say, esik=-0.006):
    """Deri üçgenlerinden kabartılmış kabuk: köşe başına kalınlık, kenarda deriye oturur"""
    K = yz.K
    i = ic(K)
    T = yz.T[(i[yz.T] > esik).all(1)]
    v, ters = np.unique(T, return_inverse=True)
    T = ters.reshape(-1, 3)
    P, N = yz.P[v], yz.N[v]
    h = kalin(K[v], i[v])
    Q = P + N * h[:, None]
    # kabuğun kendi normali
    n = np.zeros_like(Q)
    f = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]])
    for j in range(3):
        np.add.at(n, T[:, j], f)
    # atlas dikişinde ikizlenen köşeler: aynı yerdekilerin normali ortak
    _, es = np.unique(np.round(P * 1e5).astype(int), axis=0, return_inverse=True)
    es = es.ravel()
    t = np.zeros((es.max() + 1, 3))
    np.add.at(t, es, n)
    return Q, birim(t[es]), uv(K[v]), yz.W[v], T, K[v], es


def kabuk_izgara(yz, ic, kalin, sut=44, sat=10, pay=0.010):
    """Saç kabuğu: tepeden açılan düzenli ızgara. Her sütun saç çizgisine kadar iner; kenarı dokunun alfası keser. Siluet yumuşak, üçgen israfı yok."""
    c, e, on = _CAT
    sol = np.cross(on, e) * -1 if np.cross(on, e)[0] < 0 else np.cross(on, e)
    N = 180
    f = np.linspace(-np.pi, np.pi, N, endpoint=False)
    th = np.linspace(np.radians(2), np.radians(140), 70)
    v = np.sin(th)[None, :, None] * (np.sin(f)[:, None, None] * sol + np.cos(f)[:, None, None] * on) + np.cos(th)[None, :, None] * e

    def isin(v):
        """Merkezden çıkan ışının deriyi kestiği yer (yinelemeli en yakın nokta)"""
        k = c + v * 0.095
        for _ in range(7):
            o = yz.yer(k)
            k = c + v * np.einsum('ij,ij->i', o['K'] - c, v)[:, None]
        return o

    i = ic(isin(v.reshape(-1, 3))['K']).reshape(N, -1)
    i[:, :12] = np.maximum(i[:, :12], 0.01)
    dis = i < -pay
    son = np.where(dis.any(1), dis.argmax(1), i.shape[1] - 1)
    sinir = th[son]
    sinir = np.max([np.roll(sinir, j) for j in (-3, -2, -1, 0, 1, 2, 3)], 0)  # komşu sütunların en uzunu: çizgiyi alfa çizer
    F = np.linspace(-np.pi, np.pi, sut + 1)
    R = np.interp(F, np.append(f, np.pi), np.append(sinir, sinir[0]))
    u = np.linspace(0, 1, sat + 1)[1:]
    V, T = [e[None]], []
    for a, rr in zip(F[:-1], R[:-1]):
        t = rr * u
        V.append(np.sin(t)[:, None] * (np.sin(a) * sol + np.cos(a) * on) + np.cos(t)[:, None] * e)
    o = isin(np.concatenate(V))
    yer = lambda a, j: 0 if j == 0 else 1 + (a % sut) * sat + j - 1
    for a in range(sut):
        T.append([0, yer(a, 1), yer(a + 1, 1)])
        for j in range(1, sat):
            p, q, s_, t = yer(a, j), yer(a, j + 1), yer(a + 1, j + 1), yer(a + 1, j)
            T += [[p, q, s_], [p, s_, t]] if (a + j) % 2 else [[p, q, t], [q, s_, t]]
    T = np.array(T)
    K = o['K']
    P = o['P'] + o['N'] * kalin(K, ic(K))[:, None]
    n = np.zeros_like(P)
    for j in range(3):
        np.add.at(n, T[:, j], np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]))
    if (n * o['N']).sum() < 0:
        T, n = T[:, [0, 2, 1]], -n
    return P, birim(birim(n) + 0.35 * o['N']), disk(K), yz.W[o['c']], T, K


def sac_sakal(yz, kisi, B=1024):
    """Kıl geometrisi ve dokusu: (parça sözlüğü, gri, alfa, normal)"""
    rs = np.random.default_rng(kisi['deri']['tohum'] + 300)
    s, th = kisi['sacKil'], kisi['deri']['tohum']
    kd = bool(s.get('ayrik'))
    G = Kil()
    tam = dict(a=np.zeros((KB, KB), np.float32), g=np.full((KB, KB), 0.5, np.float32), n=np.zeros((KB, KB, 2), np.float32), dolu=np.zeros((KB, KB), bool))
    SERIT.clear()
    SERIT.update(SERIT_UZUN if kisi['sakal'] == 'uzun' else SERIT_KISA)
    for ad in SERIT:
        serit_ciz(ad, rs, tam)
    kir = s.get('kir', 0)
    yn = ak_yon(kisi)
    icf = lambda K: sac_ic(K, s.get('alin', 0), kd, th)
    dalga = s.get('dalga', 0.3)
    bas = yz.P[yz.T].mean((0, 1)) * [0, 1, 1]
    W0 = np.zeros(yz.W.shape[1])
    from yol import NO67

    W0[NO67.index('head')] = 1

    # ------ saç kabuğu
    KA = 0.0105 if not kd else 0.0100

    def kalin(K, i):
        ust = ss(1.62, 1.70, K[:, 2])
        h = ss(-0.002, 0.020, i) * ((0.0035 + KA * (0.35 + 0.65 * ust)) if not kd else KA)
        h = h * (0.35 + 0.65 * tepe_sik(K, s))
        h = h * (1 + 0.20 * gurultu(K, 0.022, th + 11) + 0.08 * gurultu(K, 0.009, th + 12))
        if kd:  # ayrık oluğu
            ay = np.exp(-((K[:, 0] / 0.0045) ** 2)) * ss(0.035, 0.0, K[:, 1])
            h = h * (1 - 0.75 * ay)
        else:
            h = h * np.clip(s['boy'] / 0.030, 0.5, 1.25) * (1 - 0.30 * (s.get('tepe', 1.0) < 0.9) * (1 - ust))
        return h + 0.0006

    Q, N, X, W, T, KV, es = kabuk(yz, icf, kalin, disk, None)
    Q2, N2, X2, W2, T2, _ = kabuk_izgara(yz, icf, kalin)
    G.ekle(Q2, N2, X2, W2, 1, T2, 'sacizgara')
    # kabuğun dokusu: yüzeyde yürüyen kıllar
    pk = np.full((704, 704), -0.02, np.float32)
    at, no = doldur(disk(KV)[T], np.concatenate([KV, np.zeros((len(KV), 1))], 1)[T].astype(np.float32), 704, 704, kenar=3)
    m = no >= 0
    pk[m] = icf(at[m][:, :3])
    tp = np.ones((704, 704), np.float32)
    tp[m] = tepe_sik(at[m][:, :3], s)
    n = 17000 if not kd else 8000
    k = yz.kok(n, lambda K: ss(-0.004, 0.004, icf(K)) * (0.12 + 0.88 * tepe_sik(K, s)), rs)
    boy = rs.uniform(0.75, 1.15, len(k)) * (s['boy'] * 0.95 if not kd else 0.10)
    Y = yuru(yz, k, yn, boy, 9 if not kd else 22, dalga, th, rs.normal(0, 0.10 if not kd else 0.05, (len(k), 3)))
    i_ = icf(Y['K'].reshape(-1, 3)).reshape(Y['K'].shape[:2])
    ku = kulak_uz(Y['K']).reshape(i_.shape) < 0.0015  # kulağın üstüne düşen tel kesilir
    Y['K'] = kirp(Y['K'], ku | (i_ < -rs.uniform(0.0, 1.0, (len(i_), 1)) ** 1.5 * (0.011 if not kd else 0.005)))
    pk[m] = np.minimum(pk[m], kulak_uz(at[m][:, :3]) * 5)
    kabuk_ciz(Y, disk, kisi, rs, tam, (0, 0, 704, 704), pk, ss(0.35, 0.75, tp), kir, 0.62 if not kd else 0.66)
    if kd:  # ayrıkta deri çizgisi görünür
        xx = np.abs(at[..., 0])
        cz = np.exp(-((xx / 0.0009) ** 2)) * m * ss(0.030, 0.015, at[..., 1]) * ss(-0.001, 0.003, pk)
        tam['a'][:704, :704] *= 1 - ss(0.35, 0.8, cz)

    # ------ saç kartları
    def dis(y, lift, n, ek=0.0):
        """Yürüyen yolu yüzeyden kaldır: kökte kabuğun içinde, uçta lift kadar dışarıda"""
        t = np.linspace(0, 1, n)[None, :, None]
        return y['P'] + y['N'] * (ek[:, None, None] + lift[:, None, None] * t**1.2)

    if not kd:
        n = 84
        mk = lambda K: ss(-0.002, 0.003, icf(K)) * (0.1 + 0.9 * tepe_sik(K, s)) * (0.55 + 0.45 * ss(1.66, 1.70, K[..., 2]) + 0.8 * ss(0.012, 0.0, icf(K)))
        k = yz.kok(n, mk, rs)
        b = s['boy'] * rs.uniform(0.7, 1.2, len(k)) * np.interp(k[:, 2], [1.57, 1.61, 1.67], [0.35, 0.65, 1.0])
        Y = yuru(yz, k, yn, b, 3, dalga, th, rs.normal(0, 0.28, (len(k), 3)))
        yz_ust = ss(1.64, 1.70, k[:, 2])
        ek = kalin(k, icf(k)) * 0.55
        lift = (0.0015 + 0.0075 * yz_ust) * rs.uniform(0.2, 1.3, len(k)) * s['boy'] / 0.03
        # alın ve şakak çizgisindeki tutamlar yatık durur, yandan bakınca anten gibi çıkmaz
        on = ss(0.022, 0.008, icf(k)) * ss(-0.055, -0.085, k[:, 1])
        lift, ek = lift * (1 - 0.85 * on), ek * (1 - 0.35 * on)
        yol = dis(Y, lift, 3, ek)
        for i in range(len(k)):
            kn = icf(k[i : i + 1])[0] < 0.006
            ad = ('tel' if rs.random() < 0.35 else 'kisa3') if kn else rs.choice(['kisa1', 'kisa2', 'kisa3'])
            if kulak_uz(Y['K'][i]).min() < 0.007:  # kulağın üstüne düşen tutam olmaz
                continue
            G.kart(yol[i], birim(Y['N'][i] + 0.25 * birim(yol[i] - bas)), rs.uniform(0.013, 0.020) * (1 - 0.35 * on[i]) * np.array([0.9, 1.05, 0.8]), ad, yz.W[Y['c'][i]], 1, ters=rs.random() < 0.5)
    else:
        n = 120
        k = yz.kok(n, lambda K: ss(-0.002, 0.004, icf(K)) * (0.5 + 1.2 * ss(0.016, 0.0, icf(K))), rs)
        k = k[np.abs(k[:, 0]) > 0.004]
        Y = yuru(yz, k, yn, rs.uniform(0.045, 0.085, len(k)), 5, dalga * 1.3, th + 3, rs.normal(0, 0.10, (len(k), 3)))
        ek = kalin(k, icf(k)) * 0.6
        yol = dis(Y, rs.uniform(0.002, 0.010, len(k)) * 0.9, 5, ek)
        # yürüyünce kabuğun kalınlığı değişir: yolu kabuğun üstünde tut
        for j in range(1, 5):
            h = kalin(Y['K'][:, j], icf(Y['K'][:, j]))
            yol[:, j] = Y['P'][:, j] + Y['N'][:, j] * (h + 0.0006 + 0.0016 * rs.random(len(k)))[:, None]
        for i in range(len(k)):
            kn = icf(k[i : i + 1])[0] < 0.006
            if kulak_uz(Y['K'][i]).min() < 0.007:
                continue
            G.kart(yol[i], Y['N'][i], rs.uniform(0.010, 0.020) * np.array([0.6, 1, 1, 0.9, 0.6]), 'tel' if kn or rs.random() < 0.25 else 'uzun2', yz.W[Y['c'][i]], 1, ters=rs.random() < 0.5)
        topuz(G, yz, s, rs, W0)

    # ------ bıyık ve sakal
    if kisi.get('sakalKil'):
        sakal(G, yz, kisi, rs, tam)
    if kisi.get('biyik'):
        biyik(G, yz, kisi, rs)
    kirpik(G, yz, kisi, rs)
    # kılsız yerlere komşu renk taşır (küçültmede kenar kararmasın)
    a, g, nn = tam['a'], tam['g'], tam['n']
    w = tam['dolu'].astype(np.float32)
    gg, ag = g * w, w.copy()
    for q in (2, 5, 12):
        b1, b2 = bul(gg, q), bul(ag, q)
        gg = np.where(tam['dolu'], g, b1 / np.maximum(b2, 1e-4))
        ag = np.maximum(ag, (b2 > 1e-3) * 1.0)
    ort = (gg * a).sum() / a.sum()
    # koyu saçta orta gri yukarıda: AgX eğrisinde kara lekeye dönmesin; akta aşağıda: beyaza patlamasın
    gg = np.clip(gg / ort * (0.48 if SAC_RENK[kisi['sacRenk']] > '#77' else 0.67 if kisi['sacRenk'] == 'siyah' else 0.60), 0.06, 1)
    z = np.sqrt(np.clip(1 - (nn**2).sum(-1) * 0.36, 0.2, 1))
    return G.bitir(), gg, a, np.stack([nn[..., 0] * 0.6 * 0.5 + 0.5, nn[..., 1] * 0.6 * 0.5 + 0.5, z * 0.5 + 0.5], -1)


def topuz(G, yz, s, rs, W0):
    """Ensede topuz: burulmuş iki halkalı yumru"""
    o = yz.yer(TOPUZ[None] + [[0, 0.02, 0]])
    c, n = o['P'][0], o['N'][0]
    r = 0.029 * s['topuz']
    c = c + n * r * 0.72
    ust = np.array([0, 1.0, 0])
    y = birim(np.cross(ust, n))
    u = np.cross(n, y)
    D, H = 18, 8
    P, N, X, T = [], [], [], []
    sx, sy, sw, sh = SERIT['topuz']
    for i in range(H + 1):
        a = -0.35 * np.pi + (0.85 * np.pi) * i / H
        for j in range(D + 1):
            f = 2 * np.pi * j / D
            b = 1 + 0.07 * np.sin(2 * f + a * 3.5) + 0.03 * np.sin(5 * f + 1.3)
            d = n * np.sin(a) * 0.78 + (y * np.cos(f) + u * np.sin(f) * 0.92) * np.cos(a)
            P.append(c + d * r * b)
            N.append(d)
            X.append([sx + 2 + (sw - 4) * ((j / D * 2 + 0.35 * i / H) % 1 if False else abs(((j / D * 2 + 0.3 * i / H) % 2) - 1)), sy + 2 + (sh - 4) * i / H])
    for i in range(H):
        for j in range(D):
            a = i * (D + 1) + j
            T += [[a, a + 1, a + D + 2], [a, a + D + 2, a + D + 1]]
    G.ekle(np.array(P), birim(np.array(N)), np.array(X), np.repeat(W0[None], len(P), 0), 1, T, 'kabuk')


OSUT, OSAT = 12, 4  # uzun sakal örtüsünün ızgarası (duzey.py de okur)


def sakal(G, yz, kisi, rs, tam):
    sk, th = kisi['sakalKil'], kisi['deri']['tohum']
    uzun = sk['boy'] > 0.04
    icf = lambda K: sakal_ic(K, th, uzun=uzun)
    kalinM = min(sk['boy'], 0.030) * (0.42 if not uzun else 0.34)

    def kalin(K, i):
        c = ss(1.60, 1.545, K[:, 2])  # çenede dolgun, favoride ince
        on = ss(-0.07, -0.13, K[:, 1])
        return 0.0006 + ss(-0.001, 0.014, i) * kalinM * (0.35 + 0.65 * c * (0.55 + 0.45 * on)) * (1 + 0.22 * gurultu(K, 0.012, th + 21)) * (1 - 0.9 * float(uzun) * ss(1.562, 1.550, K[:, 2]) * ss(0.055, 0.040, np.abs(K[:, 0]))) * (1 - 0.75 * np.exp(-(((np.abs(K[:, 0])) / 0.03) ** 2 + ((K[:, 2] - 1.562) / (0.016 if uzun else 0.011)) ** 2) * 1.0))

    Q, N, X, W, T, KV, es = kabuk(yz, icf, kalin, silindir, None, -0.012)
    G.ekle(Q, N, X, W, 2, T, 'kabuk')
    yon = lambda K: birim(np.stack([-0.10 * np.sign(K[:, 0]) * ss(0.02, 0.05, np.abs(K[:, 0])), -0.45 * ss(-0.10, -0.05, K[:, 1]) - 0.05, -1 + 0 * K[:, 0]], -1))
    k = yz.kok(14000, lambda K: ss(-0.003, 0.003, icf(K)) * sk['sik'], rs)
    # dudak altındaki dar bölge: kökler sık olmazsa kabuğun arasından deri benekleri görünür
    alt = lambda K: ss(-0.002, 0.001, icf(K)) * ss(0.026, 0.020, np.abs(K[..., 0])) * ss(1.544, 1.548, K[..., 2]) * ss(1.570, 1.566, K[..., 2]) * (K[..., 1] < -0.11)
    k = np.concatenate([k, yz.kok(2600, alt, rs)])
    Y = yuru(yz, k, yon, rs.uniform(0.6, 1.1, len(k)) * min(sk['boy'], 0.020), 6, 0.5, th, rs.normal(0, 0.18, (len(k), 3)))
    i_ = icf(Y['K'].reshape(-1, 3)).reshape(Y['K'].shape[:2])
    ku = kulak_uz(Y['K']).reshape(i_.shape) < 0.0015
    Y['K'] = kirp(Y['K'], ku | (i_ < -rs.uniform(0.0, 1.0, (len(i_), 1)) ** 1.5 * 0.010))
    pk = np.full((320, 704), -0.02, np.float32)
    at, no = doldur((silindir(KV) - [0, 704])[T], KV[T].astype(np.float32), 704, 320, kenar=3)
    m = no >= 0
    pk[m] = np.minimum(icf(at[m]), kulak_uz(at[m]) * 2)
    kabuk_ciz(Y, silindir, kisi, rs, tam, (0, 704, 704, 320), pk + 0.002, np.float32(0.9), kisi['sacKil'].get('kir', 0), 0.62, (0.84, 1.05))
    # kartlar
    if not uzun:
        n = 95
        k = yz.kok(n, lambda K: ss(-0.001, 0.003, icf(K)) * (0.35 + 1.0 * ss(1.57, 1.535, K[..., 2])), rs)
        Y = yuru(yz, k, yon, sk['boy'] * rs.uniform(0.8, 1.15, len(k)), 3, 0.4, th, rs.normal(0, 0.30, (len(k), 3)))
        h = kalin(k, icf(k))
        t = np.linspace(0, 1, 3)[None, :, None]
        yol = Y['P'] + Y['N'] * (h[:, None, None] * 0.4 + sk['boy'] * 0.30 * rs.uniform(0.3, 1.2, len(k))[:, None, None] * t)
        for i in range(len(k)):
            if kulak_uz(Y['K'][i]).min() < 0.008:
                continue
            G.kart(yol[i], Y['N'][i], rs.uniform(0.011, 0.016), rs.choice(['kisa2', 'kisa3', 'kisa3']), yz.W[Y['c'][i]], 2, ters=rs.random() < 0.5)
        return
    # uzun sakal: çene çizgisinden sarkan U biçimli üç örtü (iç içe, ucu tutam tutam) ve siluet için tek tek tutamlar
    b0 = sk['boy']
    AC = np.array([0, 25, 45, 60, 75, 86])
    sut, sat = OSUT, OSAT

    def yol(f, kat, oran, kay=0.0):
        """f: derece (+ sol). Kökten uca orta çizgi, ışık normali, kök köşesi"""
        af, a = np.abs(f), np.radians(f)
        zk = np.interp(af, AC, [1.5440, 1.5455, 1.5500, 1.5580, 1.5660, 1.5740]) + (0.008, 0.0, -0.010, 0.0)[kat] + kay
        if kat == 3:  # çene altı: kökü gırtlağa yakın, arkayı doldurur
            o = yz.yer(np.stack([np.sin(a) * 0.058, -0.052 - np.cos(a) * 0.066, 0 * a + 1.514], 1))
        else:
            o = yz.yer(np.stack([np.sin(a) * 0.10, -0.045 - np.cos(a) * 0.12, zk], 1))
        p, nn = o['P'], o['N']
        boy = b0 * (1 - (0.80, 0.70, 0.62, 0.45)[kat] * (af / 86) ** 1.3) * oran * (1.04, 1.0, 0.92, 0.80)[kat]
        x = p[:, 0] / 0.05
        yat = birim(nn * np.array([1, 0, 1]))
        kk = o['K']
        q = [p + nn * (kalin(kk, icf(kk)) * (1.05, 0.7, 0.35, 0.0)[kat] * ss(84, 55, af) + 0.0012)[:, None]]
        for j in range(1, sat + 1):
            t = (j - 0.5) / sat
            d = birim(yat * ((0.34, 0.26, 0.12, 0.0)[kat] * (1 - t) ** 2 * (0.25 + 0.75 * np.cos(a)))[:, None] + np.stack([-0.62 * sk['sivri'] * x * t, -np.ones(len(f)), np.full(len(f), (-0.05, -0.04, 0.0, 0.10)[kat])], 1))
            q.append(q[-1] + d * (boy / sat)[:, None])
        q = np.stack(q, 1)
        t = np.linspace(0, 1, sat + 1)[None, :, None]
        g = np.stack([gurultu(q * [1, 0.35, 1] + [kat, 0, c], 0.016, th + 31) for c in (0, 2)], -1)
        q[..., [0, 2]] += g * 0.0035 * t
        nr = birim(birim(np.stack([q[..., 0] * 11, 0 * q[..., 0] - 0.05, 0 * q[..., 0] + 0.6], -1)) * (0.25 + 0.75 * t) + nn[:, None] * (1 - t) * 0.9 + np.stack([g[..., 0], 0 * g[..., 0], g[..., 1]], -1) * 0.35)
        return q, nr, o['c']

    x, y, w, h = SERIT['ortu']
    for kat in range(4):
        # ızgara: (sut+1) sütun × (sat+1) satır; duzey.py orta ve uzak düzeyde seyreltir
        f = np.linspace(-74, 74, sut + 1) * (0.62 if kat == 3 else 1)
        q, nr, c = yol(f, kat, 1 + 0.10 * gurultu(np.stack([f / 30, 0 * f + kat, 0 * f], 1), 1.0, th + 33))
        u = (f / 172 + 0.5) * 2 + (0.37, 0.81, 1.29, 1.67)[kat]  # aynalı yineleme: dikiş de bakışım da görünmez
        u = 1 - np.abs(u % 2 - 1)
        # aynanın köşesi sütun arasına düşerse kayma olur: uçları en yakın kenara oturt
        v = np.linspace(0, 1, sat + 1)
        X = np.stack([x + 1 + u[:, None] * (w - 2) * np.ones(sat + 1), y + 0.5 + v[None] * (h - 1) * np.ones((sut + 1, 1))], -1)
        T = []
        for i in range(sut):
            for j in range(sat):
                a, b = i * (sat + 1) + j, (i + 1) * (sat + 1) + j
                T += [[a, a + 1, b + 1], [a, b + 1, b]]
        G.ekle(q.reshape(-1, 3), nr.reshape(-1, 3), X.reshape(-1, 2), yz.W[np.repeat(c, sat + 1)], 2, T, 'ortu%d' % kat)
    n = 18
    f = np.linspace(-60, 60, n) + rs.normal(0, 3, n)
    q, nr, c = yol(f, 0, rs.uniform(0.75, 1.16, n), 0.004)
    for i in range(n):
        G.kart(q[i] + nr[i] * np.linspace(0.001, 0.005, sat + 1)[:, None] * rs.uniform(0.2, 1), nr[i], rs.uniform(0.014, 0.022) * np.interp(np.linspace(0, 1, sat + 1), [0, 0.3, 1], [0.7, 1.1, 0.8]), rs.choice(['uzun2', 'uzun3', 'uzun3']), yz.W[c[i]], 2, ters=rs.random() < 0.5)


def biyik(G, yz, kisi, rs):
    """Bıyık: burun altından yanlara, üst üste binen kısa kartlar"""
    b = kisi['biyik']
    for sg in (1, -1):
        for sira, (z0, n, lift) in enumerate(((1.5765, 7, 0.0014), (1.5800, 7, 0.0024), (1.5830, 6, 0.0030))):
            for i in range(n):
                t = (i + rs.uniform(0, 0.8)) / n
                # uca doğru üç sıra birleşir ve kartlar daralır: bıyık kare kare bitmez, sivrilir
                c = b.get('inc', 0.35) * float(ss(0.35, 1.0, t))
                z1 = z0 + (1.5772 - z0) * 0.85 * c
                k = np.array([[sg * (0.0004 + 0.0235 * t**1.15 * b['gen']), -0.15, z1 - 0.0035 * t**1.5 + rs.normal(0, 0.0006 - 0.0003 * c)]])
                o = yz.yer(k)
                th = np.radians(np.interp(t, [0, 0.3, 1], [-80, -56, -30]) + rs.normal(0, 7))
                yon = lambda K, th=th: np.array([[sg * np.cos(th), 0.0, np.sin(th)]])
                boy = b['boy'] * rs.uniform(0.75, 1.1) * np.interp(t, [0, 0.5, 1], [0.58, 0.95, 1.0]) * (1 - 0.25 * c)
                Y = yuru(yz, o['K'], yon, boy, 3, 0, 0)
                tt = np.linspace(0, 1, 3)[:, None]
                yol = Y['P'][0] * (1 - 0.75 * tt) + 0.75 * tt * (Y['P'][0, 0] + tt * boy * birim(np.array([sg * np.cos(th), np.sin(th), -0.25 * t])))
                yol = np.where((tt > 0), yol, Y['P'][0])
                yol = yol + Y['N'][0, :1] * (0.0008 + lift * np.sin(np.pi * np.clip(tt * 0.8 + 0.1, 0, 1)) + 0.0012 * tt)
                if b.get('uc'):
                    yol[-1] += np.array([sg * 0.002, 0.006, 0]) * b['uc'] * t
                G.kart(yol, birim(Y['N'][0] + [0, 0.15, 0]), rs.uniform(0.0085, 0.0115) * (1 - 0.45 * c) * np.array([0.95, 1.0, 0.45]), rs.choice(['kisa1', 'kisa2', 'kisa2', 'kisa3']), yz.W[o['c'][0]], 2, ters=rs.random() < 0.5)


def kirpik(G, yz, kisi, rs):
    """Üst kapakta tek şerit; erkekte kısa"""
    from deri import sinir

    d = yz.d
    uz = 0.0062 + 0.0028 * kisi.get('kirpik', 0)
    for ada, sg in ((3, 1), (6, -1)):
        h = sinir(d, 0, ada)
        if not len(h):
            continue
        sg = np.sign(h[:, 0].mean())
        ust = h[h[:, 2] > np.interp(np.abs(h[:, 0]), [0.012, 0.029, 0.046], [1.6365, 1.6385, 1.6375])]
        ust = ust[np.argsort(np.abs(ust[:, 0]))]
        ax = np.abs(ust[:, 0])
        p = np.stack([np.interp(np.linspace(0.0165, ax.max() - 0.0003, 7), ax, ust[:, j]) for j in range(3)], 1)
        o = yz.yer(p)
        t = np.linspace(0, 1, 7)
        dis = np.stack([sg * np.interp(t, [0, 0.4, 1], [-0.25, 0.05, 0.75]), np.full(7, 0.10), np.full(7, 1.0)], 1)
        dis = birim(dis)
        uc = o['P'] + dis * (uz * np.interp(t, [0, 0.3, 0.8, 1], [0.55, 0.85, 1.0, 0.8]))[:, None] + [0, 0.0014 * 0.8, 0]
        kok = o['P'] + np.array([0, -0.0001, 0.0002])
        x, y, w, hh = SERIT['kirpik']
        P = np.stack([kok, uc], 1).reshape(-1, 3)
        N = birim(np.repeat(dis * 0.3 + [0, 0.9, 0.3], 2, 0))
        X = np.stack([np.stack([x + 1 + t * (w - 2), np.full(7, y + 1.0)], 1), np.stack([x + 1 + t * (w - 2), np.full(7, y + hh - 1.0)], 1)], 1).reshape(-1, 2)
        T = []
        for i in range(6):
            a = 2 * i
            T += [[a, a + 1, a + 3], [a, a + 3, a + 2]]
        G.ekle(P, N, X, yz.W[np.repeat(o['c'], 2)], 3, T, 'kirpik')
