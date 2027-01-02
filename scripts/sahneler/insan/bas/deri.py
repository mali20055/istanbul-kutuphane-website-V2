"""Deri dokusu: CC0 fotoğraf tabanlı deriler + elle kurulan ayrıntı (kan ve melanin dağılımı, kırışık, gözenek, dudak, göz kenarı, el, tırnak, iris).
Bütün yüz tarifleri ortak baş koordinatında (K: x, y ön eksi, z yukarı; metre) olduğundan her kişide aynı yere düşer."""
import numpy as np

from cekirdek import gurultu, hucre
from tuval import AT, bul, egri
from yol import birim, ss

T3 = np.array([0xB9, 0x85, 0x61]) / 255
GOZ = np.array([0.0293, 1.6388])
_dudak = None


def srgb2l(c):
    return np.where(c < 0.04045, c / 12.92, ((np.maximum(c, 0) + 0.055) / 1.055) ** 2.4)


def l2srgb(c):
    c = np.maximum(c, 0)
    return np.where(c < 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def sinir(d, a, b):
    """İki adanın ortak köşeleri (göz kapağı kenarı, dudak çizgisi): K koordinatında noktalar"""
    A, B = set(d['kose'][d['ada'] == a]), set(d['kose'][d['ada'] == b])
    from ag import KANON

    return KANON[sorted(A & B)]


def uzaklik(K, pts):
    """Her pikselin nokta kümesine uzaklığı (sık örneklenmiş kenar)"""
    from scipy.spatial import cKDTree

    o = np.full(K.shape[:-1], 1.0, np.float32)
    m = ((K > pts.min(0) - 0.012) & (K < pts.max(0) + 0.012)).all(-1)
    o[m] = cKDTree(pts).query(K[m])[0]
    return o


def sikla(pts, n=8):
    """Halka noktalarını en yakın komşuları arasında sıklaştırır"""
    from scipy.spatial import cKDTree

    _, i = cKDTree(pts).query(pts, k=min(4, len(pts)))
    o = [pts]
    for k in range(1, i.shape[1]):
        for t in np.linspace(0, 1, n, endpoint=False)[1:]:
            m = np.linalg.norm(pts[i[:, k]] - pts, axis=1) < 0.006
            o.append((pts * (1 - t) + pts[i[:, k]] * t)[m])
    return np.concatenate(o)


class Deri:
    def __init__(s, tv, kisi):
        s.tv, s.k, s.a = tv, kisi, kisi['deri']
        s.K = tv.K
        s.K = tv.K = tv.K.astype(np.float32)
        s.x, s.y, s.z = s.K[..., 0], s.K[..., 1], s.K[..., 2]
        s.ax = np.abs(s.x)
        s.bas = np.isin(tv.ada, (0, 1, 3, 6))
        s.on = s.bas & (s.y < -0.075)
        s.el = np.isin(tv.ada, (4, 7))
        s.goz = tv.ada == 30
        s.deriM = tv.m & ~s.goz
        s.rs = np.random.default_rng(s.a['tohum'])

    def G(s, cx, cz, rx, rz, on=True):
        """Yüzde iki yana eş gauss lekesi"""
        g = np.exp(-(((s.ax - cx) / rx) ** 2 + ((s.z - cz) / rz) ** 2))
        return g * (s.on if on else s.bas)

    def n(s, dalga, k, P=None):
        return gurultu(s.K if P is None else P, dalga, s.a['tohum'] + k)

    # ---------- renk
    def taban(s):
        tv, a = s.tv, s.a
        w = sum(b for _, b in a['taban'])
        C = sum(tv.deri(f) * (b / w) for f, b in a['taban'])
        yuz = s.on & (s.z > 1.53) & (s.z < 1.70) & (s.ax < 0.06)
        L = C @ np.array([0.299, 0.587, 0.114])
        iyi = yuz & (L > np.percentile(L[yuz], 35))
        # bütün deri T3 ortalamasına; kaynağın parlaklık ayrıntısı kalır, rengi yarıya iner (renk bizim dağılımımızdan gelir)
        o = C[iyi].mean(0)
        C = np.clip(C / o, 0.05, 1.6)
        g = (C @ np.array([0.299, 0.587, 0.114]))[..., None]
        C = g + (C - g) * 0.75
        # kaynaktaki geniş ışık/gölge lekeleri yumuşar, ince ayrıntı belirginleşir
        alt = bul(np.where(s.deriM[..., None], C, 1.0), 26)
        ince = C - bul(C, 5)
        C = C / np.maximum(alt, 0.3) ** 0.45 + ince * 0.5
        # el ve boyun adaları kendi ortalamasına
        for m in (s.el, tv.ada == 20, tv.ada == 2):
            if m.any():
                C[m] = C[m] / np.median(C[m], 0) * np.array([1.0, 1.0, 1.0])
        s.C = srgb2l(np.clip(C * T3, 0, 1)).astype(np.float32)
        return s

    def kan(s):
        """Kan ve melanin: burun, yanak, kulak, göz altı, alın, çene; çarpanlar doğrusal renkte"""
        a = s.a
        n1, n2, n3, n4 = s.n(0.020, 1), s.n(0.0065, 2), s.n(0.0026, 3), s.n(0.045, 4)
        kulak = s.bas * ss(0.064, 0.076, s.ax) * ss(1.575, 1.59, s.z) * ss(1.685, 1.67, s.z)
        kiz = 0.85 * s.G(0.043, 1.600, 0.020, 0.017) + 1.0 * s.G(0, 1.597, 0.013, 0.012) + 0.55 * s.G(0.0125, 1.594, 0.007, 0.007) + 0.30 * s.G(0, 1.538, 0.018, 0.012) + 0.9 * kulak + 0.25 * s.G(0, 1.66, 0.012, 0.012)
        kiz = np.clip(kiz * (0.85 + 0.45 * n1 + 0.25 * n2) + 0.10 * np.clip(n4, 0, 1), 0, 1.3) * a['kizarti']
        mel = 0.35 * s.G(0, 1.692, 0.05, 0.016) + 0.25 * s.G(0.055, 1.64, 0.014, 0.03) + 0.10 * n4 + 0.10 * n1 + 0.10 * n2 * n3
        C = s.C
        C = C * (1 - kiz[..., None] * np.array([0.06, 0.36, 0.38]))
        C = C * (1 - np.clip(mel, -0.3, 1)[..., None] * np.array([0.14, 0.20, 0.30]))
        # göz çevresi: esmer tenlerde morumsu kahve halka, iç köşede koyu
        r = np.hypot((s.ax - GOZ[0]) / 1.15, (s.z - (GOZ[1] - 0.006)) / 0.85)
        h = np.exp(-((r / 0.0165) ** 2)) * s.on + 0.5 * s.G(0.014, 1.634, 0.006, 0.010)
        C = C * (1 - np.clip(h, 0, 1)[..., None] * a['gozalti'] * np.array([0.34, 0.44, 0.38]))
        # ince renk kırılması (tek düze ten = manken)
        C = C * (1 + 0.055 * n3[..., None] * np.array([0.5, 1.0, 1.1]) + 0.045 * n2[..., None] * np.array([0.5, 1.1, 1.0]))
        # güneş: alın, burun, elmacık, el üstü, ense koyulaşır; göz ucu kırışıkları ve çene altı açık kalır
        gu = s.bas * (0.35 + 0.65 * ss(-0.35, 0.45, s.tv.N[..., 1])) + (s.el | (s.tv.ada == 20)) * 0.9
        C = C * (1 - a['gunes'] * np.clip(gu, 0, 1)[..., None] * np.array([0.12, 0.20, 0.27]))
        cb = ss(1.535, 1.515, s.z) * ss(-0.02, -0.06, s.y) * (s.tv.ada < 3)
        C = C * (1 + 0.10 * cb[..., None] * np.array([0.8, 1.0, 1.1]))
        # lekeler ve benler
        if a['leke'] > 0:
            q = s.n(0.0052, 7) + 0.7 * s.n(0.013, 8)
            l = ss(0.85, 1.2, q) * (s.bas * (0.4 + 0.6 * ss(1.56, 1.62, s.z)) + s.el * 0.9)
            C = C * (1 - a['leke'] * l[..., None] * np.array([0.34, 0.48, 0.55]))
        from ag import KANON

        ky = KANON[(KANON[:, 1] < -0.06) & (KANON[:, 2] > 1.50) & (KANON[:, 2] < 1.70) & (np.abs(KANON[:, 0]) < 0.075)]
        for i in range(a['ben']):
            p = ky[s.rs.integers(len(ky))]
            d = np.linalg.norm(s.K - p, axis=-1)
            r = s.rs.uniform(0.0004, 0.0011) * (1.5 if i == 0 else 1)
            C = C * (1 - (ss(r * 1.25, r * 0.7, d) * s.rs.uniform(0.45, 0.8))[..., None] * np.array([0.75, 0.85, 0.88]))
        s.C = C
        s.n2, s.n3 = n2, n3
        return s

    # ---------- kabartma (metre)
    def kirisik(s):
        a, y = s.a, s.a['yas']
        x, z, ax, on = s.x, s.z, s.ax, s.on
        K = np.zeros(x.shape, np.float32)
        w1, w2 = 0.0024 * s.n(0.030, 13), 0.0009 * s.n(0.009, 14)
        wv = w1 + w2

        def oluk(d, g, h, m):
            nonlocal K
            K += h * m * (-np.exp(-((d / g) ** 2)) + 0.42 * np.exp(-(((d - 2.3 * g) / (1.7 * g)) ** 2)))

        k = y
        # alın: 3–5 kesik çizgi, ortada alçalan
        for i, zc in enumerate((1.6735, 1.6815, 1.6895, 1.6970)):
            d = np.abs(z - zc - 0.0050 * (ax / 0.045) ** 2 * (1 - 0.35 * i) + wv * 1.2 + 0.0009 * s.n(0.018, 30 + i))
            kes = ss(-0.45, 0.35, s.n(0.026, 40 + i)) * ss(0.056, 0.036, ax + 0.006 * s.n(0.02, 50 + i)) * on
            oluk(d, 0.00085, 0.00042 * k * (1.1 if i in (1, 2) else 0.8), kes)
        # kaz ayağı
        for sg in (1, -1):
            dx, dz = sg * x - 0.0450, z - 1.6375
            r = np.hypot(dx, dz)
            th = np.arctan2(dz, np.maximum(dx, 1e-5))
            mk = (dx > 0) * ss(0.002, 0.007, r) * ss(0.027, 0.012, r) * on
            for i, t0 in enumerate((0.62, 0.30, 0.0, -0.30, -0.62, -0.95)):
                oluk(np.abs(np.sin(th - t0 + wv * 70)) * r, 0.00070, 0.00040 * k * (1.0 if i % 2 else 0.75), mk * ss(0.35, 0.15, np.abs(th - t0 + wv * 70)))
        # göz altı torbası ve çizgileri
        rr = np.hypot((ax - 0.0293) / 1.30, z - 1.6420) + wv * 0.5
        tg = ss(1.6385, 1.631, z) * on * ss(0.052, 0.042, ax) * ss(0.010, 0.016, ax)
        for R, h, g in ((0.0118, 0.00028, 0.00075), (0.0150, 0.00034, 0.0010), (0.0190, 0.00022, 0.0011)):
            oluk(np.abs(rr - R), g, h * (0.25 + 0.85 * k), tg * ss(-0.6, 0.1, s.n(0.012, int(R * 1e4))))
        # üst kapak kıvrımı üstünde ince çizgiler
        tu = ss(1.6440, 1.6470, z) * ss(1.6560, 1.6520, z) * on * ss(0.048, 0.040, ax) * ss(0.012, 0.018, ax)
        oluk(np.abs(z - 1.6495 - 0.0028 * np.cos((ax - 0.029) * 75) + wv * 0.4), 0.0007, 0.00030 * k, tu)
        # kaş arası
        for i, (c, h) in enumerate(((0.0062, 0.00050), (0.0105, 0.00022))):
            oluk(np.abs(ax + wv * 0.7 - c - (z - 1.657) * 0.16 * (1 if i else 0.6)), 0.0010, h * k, ss(1.644, 1.651, z) * ss(1.676, 1.665, z) * on * (0.65 + 0.35 * np.sign(x) * (1 if i else -1)))
        # burun kökü yatay çizgi
        oluk(np.abs(z - 1.6435 + wv * 0.4), 0.0008, 0.00026 * k, ss(0.010, 0.006, ax) * on)
        # burun-ağız oluğu, ağız köşesi, çene kenarı
        d, t = egri(ax, z, [(0.0175, 1.5985), (0.0225, 1.5910), (0.0280, 1.5805), (0.0325, 1.5685), (0.0345, 1.5575)])
        d = np.abs(d + wv * 0.4)
        oluk(d, 0.0015, 0.00075 * (0.10 + 0.95 * k), ss(0, 0.12, t) * (1 - 0.55 * t) * on)
        K -= 0.00055 * (0.1 + k) * np.exp(-((d / 0.0045) ** 2)) * ss(0, 0.2, t) * (1 - 0.5 * t) * on
        d, t = egri(ax, z, [(0.0275, 1.5625), (0.0300, 1.5540), (0.0308, 1.5440), (0.0295, 1.5360)])
        oluk(np.abs(d + wv * 0.4), 0.0013, 0.00045 * max(0, k - 0.1), ss(0, 0.2, t) * (1 - t) * on)
        d, t = egri(ax, z, [(0.0, 1.5478), (0.010, 1.5470), (0.019, 1.5440)])
        oluk(np.abs(d + wv * 0.5), 0.0016, 0.00030 * (0.2 + k), (1 - t * 0.8) * on)
        # dudak üstü dikey ince çizgiler
        if y > 0.35:
            f = np.abs(((ax + wv * 0.8) / 0.0036) % 1 - 0.5) * 0.0036
            oluk(f, 0.00045, 0.00022 * (y - 0.3), ss(1.5705, 1.5730, z) * ss(1.5835, 1.5780, z) * ss(0.024, 0.016, ax) * on)
        # yanak ve şakakta ince ağ
        if y > 0.3:
            e, _ = hucre(s.K * np.array([1, 1, 0.55]) + s.n(0.006, 70)[..., None] * 0.0008, 0.0042, s.a['tohum'] + 71)
            K -= 0.00010 * (y - 0.25) * ss(0.55, 0.85, e) * s.bas * (0.3 + 0.7 * ss(0.03, 0.05, ax))
        # boyun halkaları
        zb = z + 0.22 * ax + wv * 1.6
        bo = (s.z < 1.525) * ss(0.075, 0.055, ax) * (s.y < 0.0) * np.isin(s.tv.ada, (0, 2))
        for i, zc in enumerate((1.508, 1.488, 1.470)):
            oluk(np.abs(zb - zc + 0.001 * s.n(0.02, 80 + i)), 0.0012, 0.00045 * (0.25 + 0.75 * k), bo * (0.7 + 0.3 * s.n(0.03, 90 + i)))
        s.Kr = K * s.deriM
        return s

    def gozenek(s):
        """Gözenek ve deri dokusu; burun ve yanak içinde derin"""
        P = s.tv.P
        a = s.a
        e1, _ = hucre(P, 0.00125, a['tohum'] + 20)
        g1, g2 = gurultu(P, 0.0011, a['tohum'] + 21), gurultu(P, 0.0023, a['tohum'] + 22)
        kaba = 0.45 + 0.9 * s.G(0, 1.600, 0.017, 0.018) + 0.75 * s.G(0.030, 1.603, 0.016, 0.018) + 0.4 * s.G(0, 1.69, 0.04, 0.02) + 0.3 * s.G(0, 1.535, 0.02, 0.014)
        kaba = np.where(s.bas, kaba, 0.55) * (1 - 0.8 * s.agz)
        H = -0.000060 * ss(0.42, 0.12, e1) * kaba + 0.000020 * g1 + 0.000022 * g2
        H *= 0.8 + 0.5 * a['yas']
        # fotoğraftaki ince ayrıntı kabartmaya da gider
        L = s.C @ np.array([0.3, 0.6, 0.1])
        H += 0.0016 * np.clip(bul(L, 1.0) - bul(L, 5.0), -0.05, 0.05) * s.deriM
        s.H = H * s.deriM
        s.C = s.C * (1 - 0.16 * (ss(0.40, 0.12, e1) * kaba)[..., None] * np.array([0.8, 1, 1]) * s.deriM[..., None])
        return s

    # ---------- dudak, kapak, kulak
    def dudak(s):
        """Dudak maskesi kaynağın kendi kırmızılığından: UV herkeste aynı"""
        global _dudak
        if _dudak is None:
            import kisiler

            c = s.tv.deri(kisiler.GK)
            r = c[..., 0] / np.maximum(c[..., 1], 0.05)
            m = s.on & (s.z > 1.548) & (s.z < 1.586) & (s.ax < 0.034)
            b = np.median(r[s.on & (s.z > 1.55) & (s.z < 1.58) & (s.ax > 0.036) & (s.ax < 0.05)])
            _dudak = bul(ss(b + 0.10, b + 0.34, r) * m, 2.0)
            _dudak = np.maximum(_dudak, (s.tv.ada == 1) * 1.0)
        s.agz = _dudak
        a = s.a
        g = a.get('dudak', 0.0)
        m = s.agz[..., None]
        L = (s.C @ np.array([0.3, 0.6, 0.1]))[..., None]
        hedef = srgb2l(np.array([0.60, 0.355, 0.30]) if g else np.array([0.575, 0.375, 0.30])) * (L / 0.27) ** 0.7
        s.C = s.C * (1 - 0.62 * m) + hedef * 0.62 * m * (1 - 0.10 * g)
        iz = np.abs(((s.x + 0.0005 * s.n3) / 0.00155) % 1 - 0.5) * 2
        s.C = s.C * (1 - 0.18 * m * ss(0.6, 1.0, iz * (0.75 + 0.35 * s.n2))[..., None])
        s.dudakH = -0.00010 * s.agz * ss(0.55, 1.0, iz * (0.75 + 0.35 * s.n2)) * (1 + s.a['yas'])
        # dudakların birleştiği çizgi koyu
        d = uzaklik(s.K, sikla(sinir(s.tv.d, 0, 1)))
        s.C = s.C * (1 - 0.45 * np.exp(-((d / 0.0010) ** 2))[..., None] * np.array([0.8, 1, 1]))
        s.C[s.tv.ada == 1] *= 0.35
        return s

    def kapak(s):
        """Kirpik dibi koyu çizgi, ıslak pembe kenar, iç köşe; kadında belirgin"""
        d = s.tv.d
        g = np.concatenate([sikla(sinir(d, 0, 3)), sikla(sinir(d, 0, 6))])
        u = uzaklik(s.K, g)
        s.kenarU = u
        ust = ss(1.6375, 1.6400, s.z + 0.10 * (s.ax - 0.029))
        cizgi = np.exp(-((u / (0.0009 + 0.0005 * ust)) ** 2)) * (0.35 + 0.5 * ust) * s.on
        cizgi *= ss(0.0125, 0.018, s.ax)
        kop = 0.75 + 0.35 * s.n(0.0011, 60)
        s.C = s.C * (1 - np.clip(cizgi * kop * (0.75 + 0.5 * s.k.get('kirpik', 0)), 0, 0.92)[..., None] * np.array([0.86, 0.92, 0.95]))
        # kapağın üstü: hafif yağlı, kıvrım gölgesi
        ic = np.isin(s.tv.ada, (3, 6))
        s.C[ic] = srgb2l(np.array([0.66, 0.40, 0.34]))
        s.C[ic] *= (1 - 0.55 * ss(0.0012, 0.005, u[ic]))[:, None]
        s.islak = np.exp(-((u / 0.0011) ** 2)) * s.on + ic * 1.0
        ick = s.G(0.0125, 1.6355, 0.0022, 0.0020)
        s.C = s.C * (1 - 0.6 * ick[..., None]) + 0.6 * ick[..., None] * srgb2l(np.array([0.70, 0.42, 0.37]))
        return s

    # ---------- eller
    def eller(s):
        d, tv = s.tv.d, s.tv
        m = s.el & (tv.ada == 7)
        if not m.any():
            return s
        yy, xx = np.where(m)
        kt = np.s_[yy.min() : yy.max() + 1, xx.min() : xx.max() + 1]  # yalnız el yaması: tuvalin sekizde biri
        m, P, N, n2 = m[kt], tv.P[kt].astype(np.float32), tv.N[kt].astype(np.float32), s.n2[kt]
        from beden import IX

        j = {n: d['J'][IX(n)] for n in (f'{p}_0{i}_l' for p in ('thumb', 'index', 'middle', 'ring', 'pinky') for i in (1, 2, 3))}
        uc = {p: None for p in ('thumb', 'index', 'middle', 'ring', 'pinky')}
        bilek = d['J'][IX('hand_l')]
        # el üstü yönü: orta ve işaret kökleri arası ile parmak yönüne dik
        bo = birim(j['middle_01_l'] - bilek)
        en = birim(j['index_01_l'] - j['pinky_01_l'])
        ust = birim(np.cross(en, bo))
        if ust[0] < 0:  # sol elin üstü dışa (+X) bakar
            ust = -ust
        s.elUst = ust
        sirt = ss(-0.1, 0.45, N @ ust) * m
        avuc = ss(0.05, -0.5, N @ ust) * m
        C, H = s.C[kt].astype(np.float32), np.zeros(m.shape, np.float32)
        kiz = np.zeros(m.shape, np.float32)
        for p in uc:
            a, b, c = (j[f'{p}_0{i}_l'] for i in (1, 2, 3))
            e = c + birim(c - b) * np.linalg.norm(c - b) * 0.9
            uc[p] = e
            for q, (o, r, ek) in enumerate(((a, 0.0105, 1.0), (b, 0.0080, 1.0), (c, 0.0062, 0.8))):
                if p == 'thumb' and q == 0:
                    continue
                yon = birim((b - a) if q == 0 else (c - b) if q == 1 else (e - c))
                v = P - o
                t = v @ yon
                u = np.linalg.norm(v - t[..., None] * yon, axis=-1)
                yak = ss(r * 2.2, r * 1.0, u) if q == 0 else ss(r * 2.4, r * 1.6, u)
                kiz += np.exp(-((t / (r * 1.0)) ** 2)) * yak * sirt * (0.9 if q == 0 else 0.7)
                # eklem üstü enine kıvrımlar
                if q:
                    for k in range(-2, 3):
                        dd = np.abs(t - k * 0.0021 + 0.0005 * n2)
                        H -= 0.00022 * np.exp(-((dd / 0.00045) ** 2)) * sirt * yak * np.exp(-((k / 1.6) ** 2)) * (0.6 + 0.6 * s.a['yas'])
                # avuç yüzünde boğum çizgisi
                H -= 0.00040 * np.exp(-((t / 0.0007) ** 2)) * avuc * yak
        C = C * (1 - np.clip(kiz, 0, 1)[..., None] * np.array([0.10, 0.30, 0.30]))
        # avuç açık ve pembe; çizgileri koyu
        C = C * (1 + avuc[..., None] * (np.array([0.30, 0.22, 0.24]) * (1.0)))
        # damar ve kiriş: el üstünde yumuşak kabartı
        for p in ('index', 'middle', 'ring', 'pinky'):
            a = j[f'{p}_01_l']
            ek = bilek + (a - bilek) * 0.25
            v = P - ek
            yn = birim(a - ek)
            t = np.clip((v @ yn) / np.linalg.norm(a - ek), 0, 1)
            yan = np.abs((P - ek) @ birim(np.cross(ust, yn)))
            H += 0.00055 * np.exp(-((yan / 0.0022) ** 2)) * ss(0.05, 0.4, t) * ss(1.0, 0.85, t) * sirt * (0.6 + 0.6 * s.a['yas'])
        dm = np.abs(gurultu(P + 0.004 * gurultu(P, 0.02, 5)[..., None], 0.021, s.a['tohum'] + 33))
        dma = np.exp(-((dm / 0.085) ** 2)) * sirt * ss(0.055, 0.03, np.abs((P - bilek) @ bo - 0.045))
        erk = 1.0 if s.k['sinif'] != 'kadin' else 0.35
        H += 0.00045 * bul(dma.astype(np.float32), 2) * erk * (0.5 + 0.8 * s.a['yas'])
        C = C * (1 - 0.16 * dma[..., None] * erk * np.array([1.0, 0.5, 0.25]))
        # tırnaklar: parmak ucunda, üst yüzde
        s.tirnak = np.zeros(s.x.shape, np.float32)
        tir = np.zeros(m.shape, np.float32)
        for p, e in uc.items():
            c = j[f'{p}_03_l']
            T = birim(e - c)
            v = P - c
            t = v @ T
            sec = m & (np.linalg.norm(v, axis=-1) < 0.032)
            if not sec.any():
                continue
            son = np.percentile(t[sec], 99.7)
            # parmağın kendi üst yönü
            nb = birim(ust - (ust @ T) * T) if p != 'thumb' else birim(np.cross(T, np.cross(birim(j['index_01_l'] - c), T)) * -1)
            if p == 'thumb':
                nb = birim(0.75 * nb + 0.55 * birim(ust - (ust @ T) * T))
            yn = np.cross(T, nb)
            ydn = (N @ nb)
            gen = 0.0062 if p == 'thumb' else 0.0048 if p != 'pinky' else 0.0040
            boy = gen * 2.15
            tt = (t - (son - boy - 0.0012)) / boy
            yy = ((v @ yn) - np.median((v @ yn)[sec & (t > son - boy) & (ydn > 0.7)]) if (sec & (t > son - boy) & (ydn > 0.7)).any() else (v @ yn)) / gen
            f = ss(1.0, 0.86, np.abs(yy)) * ss(0.0, 0.10, tt - 0.10 * yy**2) * ss(1.03, 0.97, tt + 0.12 * yy**2) * ss(0.25, 0.5, ydn) * sec
            tir = np.maximum(tir, f)
            kenar = ss(1.25, 1.0, np.abs(yy)) * ss(-0.14, 0.0, tt - 0.10 * yy**2) * ss(1.12, 1.0, tt) * ss(0.15, 0.4, ydn) * sec * (1 - f)
            C = C * (1 - 0.30 * kenar[..., None] * np.array([0.6, 1, 1]))
            H += 0.00018 * f - 0.00018 * kenar
            tr = srgb2l(np.array([0.80, 0.58, 0.50]))
            lun = ss(0.28, 0.20, tt + 0.16 * yy**2) * 0.35
            uca = ss(0.90, 0.93, tt + 0.10 * yy**2)
            rk = tr * (1 - lun[..., None] - uca[..., None]) + srgb2l(np.array([0.84, 0.70, 0.62])) * lun[..., None] + srgb2l(np.array([0.80, 0.72, 0.62])) * uca[..., None]
            C = C * (1 - 0.85 * f[..., None]) + rk * 0.85 * f[..., None]
        e = s.el[kt][..., None]
        s.C[kt] = np.where(e, C, s.C[kt])
        s.H[kt] += H * m
        s.tirnak[kt] = tir * m
        return s

    # ---------- göz küresi
    def iris(s, renk=(0.070, 0.034, 0.016)):
        B = s.tv.B
        k = B / AT
        yy, xx = np.mgrid[0:B, 0:B]
        m = s.goz
        u, v = (xx[m] + 0.5 - 956 * k) / (62 * k) * 1.5, -(yy[m] + 0.5 - 800 * k) / (62 * k) * 1.5
        r, f = np.hypot(u, v), np.arctan2(v, u)
        R = 0.475
        rs = np.random.default_rng(s.a['tohum'] + 5)
        # lif: açısal gürültü
        nf = 360
        lif = np.convolve(np.r_[rs.random(nf), rs.random(8)], [0.25, 0.5, 0.25], 'same')[:nf]
        kalin = np.repeat(rs.random(nf // 12), 12)
        fa = ((f / (2 * np.pi)) % 1) * nf + 3 * np.sin(r * 30)
        i = fa.astype(int) % nf
        q = lif[i] * 0.7 + np.convolve(np.r_[kalin, kalin[:9]], np.ones(9) / 9, 'same')[:nf][i] * 0.6
        c = np.array(renk)[None] * (0.55 + 0.95 * q)[:, None]
        t = r / R
        c = c * (1 + 0.55 * np.exp(-(((t - 0.52) / 0.12) ** 2)))[:, None] * np.array([1.05, 1.0, 0.92])
        c = c * (1 + 0.55 * np.clip(-v / R, -0.6, 1) * (t < 1))[:, None]  # ışık üstten girer, irisin altı aydınlanır
        c = c * (1 - 0.72 * ss(0.80, 1.0, t))[:, None]
        c = c * (1 - ss(0.40, 0.335, t))[:, None] + np.array([0.012, 0.010, 0.010]) * ss(0.40, 0.335, t)[:, None]
        ak = srgb2l(np.array([0.80, 0.745, 0.69])) * (1 - 0.30 * ss(0.5, 1.15, r))[:, None]
        d = gurultu(np.stack([u * 0.5, v * 1.6, r * 0], -1), 0.16, s.a['tohum'])
        ak = ak * (1 - (0.35 * np.exp(-((d / 0.10) ** 2)) * ss(0.62, 1.1, r))[:, None] * np.array([0.25, 1, 1]))
        ak = ak * (1 - 0.10 * s.a['yas'] * np.array([0.3, 0.6, 1.4]))
        g = ss(0.94, 1.08, t)[:, None]
        cam = c * (1 - g) + ak * g
        s.C[m] = cam
        return s

    # ---------- örtülme
    def ortulme(s, agac):
        """Kendi gölgesi: kulak içi, burun deliği, kapak altı; 2 pikselde bir izlenir"""
        tv = s.tv
        h = 2
        P, N, m = tv.P[::h, ::h], tv.N[::h, ::h], tv.m[::h, ::h]
        o = np.ones(m.shape, np.float32)
        o[m] = agac.ortulme(P[m], N[m], 100, 0.09, 0.0006)
        w = bul(m.astype(np.float32), 0.8)
        o = np.where(m, bul(np.where(m, o, 0), 0.8) / np.maximum(w, 1e-3), 1)
        import scipy.ndimage as nd

        s.ao = np.clip(nd.zoom(o, h, order=1)[: tv.B, : tv.B], 0, 1)
        ao = np.clip(s.ao, 0.02, 1)[..., None]
        kuvvet = np.where(s.goz[..., None], np.array([1.0, 1.05, 1.1]), np.array([0.30, 0.55, 0.58]))
        s.C = s.C * ao**kuvvet
        return s

    def bitir(s):
        kr = np.clip(bul(s.Kr, 1.0) / 0.0006, -1, 0.3)
        s.C = s.C * np.clip(1 + kr[..., None] * np.array([0.30, 0.46, 0.50]), 0.3, 1.1)
        s.H = s.H + s.Kr * 0.85 + s.dudakH
        yas = s.a['yas']
        R = np.full(s.x.shape, 0.53, np.float32)
        R -= 0.09 * s.G(0, 1.615, 0.016, 0.030) + 0.07 * s.G(0, 1.685, 0.045, 0.018) + 0.05 * s.G(0.045, 1.612, 0.016, 0.012)
        R += 0.05 * s.n2 + 0.04 * s.n3 - 0.15 * s.agz + 0.03 * yas
        R = np.where(s.el, 0.56 + 0.05 * s.n2, R)
        if hasattr(s, 'tirnak'):
            R = R * (1 - s.tirnak) + 0.32 * s.tirnak
        R = R * (1 - np.clip(s.islak, 0, 1)) + 0.14 * np.clip(s.islak, 0, 1)
        k = s.tv.B / AT
        yy, xx = np.mgrid[0 : s.tv.B, 0 : s.tv.B]
        r = np.hypot(xx + 0.5 - 956 * k, yy + 0.5 - 800 * k) / (62 * k) * 1.5
        s.R = np.where(s.goz, np.where(r < 0.52, 0.07, 0.20), R)
        s.N = s.tv.kabart(np.where(s.goz, 0, s.H))
        return s
