"""Doku işleri: bölge ayırma, kalan ten lekelerini kumaşla örtme, astar şeritleri, örtülme, maske ve bölge dokusu."""
import numpy as np
import scipy.sparse as sp
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree

from ag import birim, doku, kaynakla, komsuluk, lab, olasilik, ornekle, tara, yuz_rengi

YON = {'on': [0, 0, 1], 'arka': [0, 0, -1], 'sol': [1, 0, 0], 'sag': [-1, 0, 0], 'ust': [0, 1, 0]}


def ornek_yuz(c, n, s):
    """İşaretteki [a, y, yön, r] örneğinin en öndeki yüzleri. a: önden/arkadan bakışta x, yandan bakışta z."""
    a, y, yon, r = list(s) + ['on', 0.03][len(s) - 2 :]
    d = np.array(YON[yon], float)
    yat = 0 if yon in ('on', 'arka') else 2
    k = (np.hypot(c[:, yat] - a, c[:, 1] - y) < r) & (n @ d > 0.25)
    if not k.any():
        return k
    der = c @ d
    return k & (der > der[k].max() - 0.05)


def bolgele(P, T, U, im, mr, tanim):
    """Yüz başına bölge sırası (tanim listesindeki). Renk yakınlığı + ağ üstünde yayma; küçük adalar komşusuna katılır."""
    c = P[T].mean(1)
    f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    al = np.linalg.norm(f, axis=1) / 2 + 1e-12
    n = f / al[:, None] / 2
    L = lab(yuz_rengi(im, U, T))
    m = yuz_rengi(mr, U, T)[:, 2:3] / 255 * 50
    X = np.concatenate([L * [0.45, 1.3, 1.1], m], 1)
    S = []
    for z in tanim:
        k = np.zeros(len(T), bool)
        for s in z['ornek']:
            k |= ornek_yuz(c, n, s)
        S.append(k)
    w = kaynakla(P, 5000)
    f1, f2, e = komsuluk(T, w)
    fark = np.linalg.norm(X[f1] - X[f2], axis=1)
    D = []
    for z, k in zip(tanim, S):
        if not k.any():
            raise SystemExit(f"bölge örneği boş: {z['ad']}")
        o = z.get('konum', 12)  # metre başına ceza: uzak örnek daha az inandırır
        q = cKDTree(np.c_[X[k], c[k] * o])
        D.append(q.query(np.c_[X, c * o], k=min(6, k.sum()))[0].mean(1) + z.get('pay', 0) + np.where((c[:, 1] < z.get('alt', -9)) | (c[:, 1] > z.get('ust', 9)), 40, 0))
        if 'dikme' in z:  # bölge yalnız bu dikey eksenlerin [x, z, yarıçap] çevresindedir (bacak teni, etek ucunu boyamasın)
            D[-1] += np.where(np.min([np.hypot(c[:, 0] - x, c[:, 2] - zz) - r for x, zz, r in z['dikme']], 0) > 0, 40, 0)
    D = np.stack(D, 1)
    O = np.exp(-D / 5)
    O /= O.sum(1, keepdims=True) + 1e-9
    for i, k in enumerate(S):
        O[k] = np.eye(len(S))[i]
    nT = len(T)
    a = np.exp(-((fark / 9) ** 2)) + 0.01
    A = sp.coo_matrix((np.r_[a * al[f2], a * al[f1]], (np.r_[f1, f2], np.r_[f2, f1])), shape=(nT, nT)).tocsr()
    d = np.asarray(A.sum(1)).ravel() + al
    Y = O.copy()
    for _ in range(25):
        Y = (A @ Y + al[:, None] * O * 1.5) / (d + al * 0.5)[:, None]
    for i, z in enumerate(tanim):
        if 'dikme' in z:  # yayma bu sınırı aşamaz
            Y[np.min([np.hypot(c[:, 0] - x, c[:, 2] - zz) - r for x, zz, r in z['dikme']], 0) > 0, i] = -1
    et = Y.argmax(1)
    for _ in range(3):  # küçük adalar
        k = et[f1] == et[f2]
        _, g = connected_components(sp.coo_matrix((np.ones(k.sum()), (f1[k], f2[k])), shape=(nT, nT)), directed=False)
        ga = np.bincount(g, al)
        kuc = ga[g] < 0.0006
        oy = np.zeros((nT, len(S)))
        for p, q in ((f1, f2), (f2, f1)):
            s = ~kuc[q]
            np.add.at(oy, (g[p[s]], et[q[s]]), al[q[s]])
        y = oy.argmax(1)
        var = oy.sum(1) > 0
        et = np.where(kuc & var[g], y[g], et)
    return et


def ortulme(P, N, T, yon=72, adim=0.006):
    """Köşe başına örtülme (0 kapalı, 1 açık): çok yönden derinlik tarlası."""
    r = np.random.default_rng(3)
    i = np.arange(yon) + 0.5
    ph, th = np.arccos(1 - 2 * i / yon), np.pi * (1 + 5 ** 0.5) * i
    D = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1)
    u = r.random((len(T) * 3, 2))
    u[u.sum(1) > 1] = 1 - u[u.sum(1) > 1]
    t = np.repeat(T, 3, 0)
    Q = np.concatenate([P, P[t[:, 0]] + (P[t[:, 1]] - P[t[:, 0]]) * u[:, :1] + (P[t[:, 2]] - P[t[:, 0]]) * u[:, 1:]])
    top, ag = np.zeros(len(P)), np.zeros(len(P))
    for d in D:
        k = np.maximum(N @ d, 0)
        if d[1] < -0.2:
            k = k * 0.6  # zemin de ışık yansıtır
        a = birim(np.cross(d, [0.3, 1, 0.1]))
        b = np.cross(d, a)
        x, y, z = Q @ a, Q @ b, Q @ d
        gx, gy = ((x - x.min()) / adim).astype(int), ((y - y.min()) / adim).astype(int)
        en = gx.max() + 1
        h = np.full(en * (gy.max() + 1), -9.0)
        np.maximum.at(h, gy * en + gx, z)
        h = h.reshape(-1, en)
        g = h[gy[: len(P)], gx[: len(P)]]
        fark = g - z[: len(P)]
        acik = 1 - np.clip((fark - 0.018) / 0.02, 0, 1) * np.clip(1.25 - fark / 0.6, 0.15, 1)
        top += k * acik
        ag += k
    return np.clip(top / np.maximum(ag, 1e-6), 0, 1)


class Atlas:
    """Özgün atlasın işlenen kopyası."""

    def __init__(s, kaynak, P, N, U, T, S=2048):
        s.S = S
        s.renk, s.normal, s.mr = (doku(kaynak, t).copy() for t in ('renk', 'normal', 'mr'))
        s.no, s.bar = tara(U, T, S)
        s.dolu = s.no >= 0
        s.T, s.P, s.U = T, P, U
        s.bos = ~nd.binary_dilation(s.dolu, iterations=3)

    def yer(s, k, V):
        """Dolu piksellerde köşe alanı."""
        t = s.T[s.no[k]]
        return np.einsum('nk,nkj->nj', s.bar[k], V[t])

    def ortle(s, ten, kumas, yakinlik, sinir, esik=0.0, koru=None, olcut=None):
        """Kumaşta kalan ten rengi pikseli en yakın temiz kumaşın rengini alır. yakinlik: köşe alanı (m), sinir: uzaklık."""
        k = s.dolu
        y, x = np.where(k)
        d = s.yer(k, yakinlik[:, None])[:, 0]
        yakin = d < sinir
        if koru is not None:
            yakin &= ~koru[s.no[k]]
        L = lab(s.renk[y, x])
        o = np.full(len(y), -1.0)
        o[yakin] = olasilik(L[yakin], ten, kumas) if olcut is None else olcut(L[yakin])
        kotu = np.zeros((s.S, s.S), bool)
        kotu[y, x] = o > esik
        kotu = nd.binary_opening(kotu, iterations=1)
        kotu = nd.binary_dilation(kotu, iterations=3) & k
        if koru is not None:
            kotu &= ~np.where(k, koru[s.no], False)
        q = kotu[y, x]
        q &= d < sinir * 1.3
        if not q.any():
            return 0
        p = s.yer(k, s.P)
        iyi = ~q & (d < sinir * 2.5) & ~(nd.binary_dilation(kotu, iterations=4)[y, x])
        if koru is not None:
            iyi &= ~koru[s.no[k]]
        i = np.where(iyi)[0][::3]
        dd, j = cKDTree(p[i]).query(p[q], k=8)
        g = 1 / (dd + 0.001) ** 2
        g /= g.sum(1, keepdims=True)
        for im in (s.renk, s.mr):
            v = im[y[i], x[i]].astype(float)
            r = np.einsum('nk,nkj->nj', g, v[j])
            # en yakın pikselin ayrıntısı, çevresinin ortalama rengi
            r = r * 0.7 + v[j[:, 0]] * 0.3
            im[y[q], x[q]] = np.clip(r, 0, 255).astype(np.uint8)
        yum = nd.binary_dilation(kotu, iterations=2) & k
        for im in (s.renk,):
            b = np.stack([nd.uniform_filter(im[..., c].astype(float), 5) for c in range(3)], -1)
            im[yum] = (im[yum] * 0.5 + b[yum] * 0.5).astype(np.uint8)
        return int(q.sum())

    def burun(s, x, y, z, r, ol=1.0):
        """Kapalı çizmede görünen parmaklar: renk çizmenin derisine döner, ışık gölge ayrıntısı hafifçe kalır."""
        k = s.dolu
        q = np.linalg.norm(s.yer(k, s.P) - np.array([x, y, z]) * ol, axis=1) / (r * ol)
        yy, xx = np.where(k)
        ic, cev = q < 1.15, (q > 1.3) & (q < 2.4)
        if not ic.any() or not cev.any():
            return 0
        for im, oran in ((s.renk, 0.45), (s.mr, 0.0)):
            v = im[yy, xx].astype(float)
            h, p = np.median(v[cev], 0), v[ic].mean(1, keepdims=True)
            yeni = h * (1 + oran * (p / max(float(np.median(p)), 1) - 1))
            a = np.clip((1.15 - q[ic]) / 0.3, 0, 1)[:, None]
            im[yy[ic], xx[ic]] = np.clip(v[ic] * (1 - a) + yeni * a, 0, 255).astype(np.uint8)
        return int(ic.sum())

    def bosluk(s, w, h):
        """Kullanılmayan w×h alan."""
        I = np.pad(np.cumsum(np.cumsum(~s.bos, 0), 1), ((1, 0), (1, 0)))
        for a in range(0, s.S - h, 4):
            r = I[a + h, w:] - I[a, w:] - I[a + h, :-w] + I[a, :-w]
            k = np.where(r == 0)[0]
            if len(k):
                s.bos[a : a + h, k[0] : k[0] + w] = False
                return k[0], a
        return None

    def serit(s, renkler, koyu, mrd):
        """Astar şeridi: renkler (h, w, 3) bir boş alana yazılır; köşe UV'si için (x0, y0, w, h) döner."""
        h, w = renkler.shape[:2]
        y = s.bosluk(w + 4, h + 4)
        if y is None:
            return None
        x0, y0 = y
        R = np.pad(renkler * koyu[:, None, None] ** (1 / 2.2), ((2, 2), (2, 2), (0, 0)), mode='edge')
        s.renk[y0 : y0 + h + 4, x0 : x0 + w + 4] = np.clip(R, 0, 255).astype(np.uint8)
        s.normal[y0 : y0 + h + 4, x0 : x0 + w + 4] = [128, 128, 255]
        s.mr[y0 : y0 + h + 4, x0 : x0 + w + 4] = mrd
        s.dolu[y0 : y0 + h + 4, x0 : x0 + w + 4] = True
        return x0 + 2, y0 + 2, w, h

    def doldur(s):
        """Boş alan en yakın dolu pikselin değerini alır: küçültmede kenar sızmaz, sıkıştırma ucuzlar."""
        i = nd.distance_transform_edt(~s.dolu, return_distances=False, return_indices=True)
        for im in (s.renk, s.normal, s.mr):
            im[...] = im[i[0], i[1]]
        return i


def kucult(a, n):
    h = a.shape[0] // n
    return a.reshape(h, n, h, n, -1).mean((1, 3))


def dogrusal(c):
    c = np.asarray(c, float) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def onalti(c):
    c = np.clip(c, 0, 1)
    c = np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
    return '#' + ''.join(f'{int(round(v * 255)):02x}' for v in c)


def kaydet(a, yol):
    Image.fromarray(np.clip(np.round(a), 0, 255).astype(np.uint8)).save(yol, compress_level=1)


def yama_boya(at, P, U, T, no, uygun):
    """Eski elin altındaki her yamaya atlasta kendi alanını açar: çevresindeki kumaşın rengi içeri doğru yumuşar,
    üstüne damgalanan kumaşın ince ayrıntısı biner. Dönüş: yeni U."""
    U = U.copy()
    for i in np.unique(no[no > 0]):
        F = T[no == i]
        q, F2 = np.unique(F, return_inverse=True)
        F2 = F2.reshape(-1, 3)
        X = P[q]
        m = X.mean(0)
        e = np.linalg.svd((X - m)[:: max(1, len(X) // 3000)], full_matrices=False)[2][:2]
        a = (X - m) @ e.T
        lo, boy = a.min(0), np.ptp(a, 0)
        for N in (150, 120, 92, 70, 52, 36):
            w, h = (np.ceil(boy / boy.max() * N).astype(int) + 1).tolist()
            yer = at.bosluk(w + 6, h + 6)
            if yer is not None:
                break
        else:
            print('  ! yamaya atlasta yer yok', i)
            continue
        px = (a - lo) / boy.max() * N  # piksel merkezleri
        S = N + 8
        t_, bar = tara((px + 3.5) / S, F2, S)
        t_, bar = t_[: h + 6, : w + 6], bar[: h + 6, : w + 6]
        k = t_ >= 0
        j = nd.distance_transform_edt(~k, return_distances=False, return_indices=True)
        t_, bar = t_[j[0], j[1]], bar[j[0], j[1]]
        yer3 = np.einsum('hwk,hwkj->hwj', bar, P[F[t_]])
        ayr = ornekle(at.renk, np.einsum('hwk,hwkj->hwj', bar, U[F[t_]]))
        # çevre: yamaya 3 cm'den yakın temiz kumaş
        c = P[T].mean(1)
        cev = np.where((no == 0) & uygun)[0]
        d = cKDTree(X).query(c[cev])[0]
        cev = cev[d < max(0.03, np.sort(d)[min(40, len(d) - 1)])]
        uz, j = cKDTree(c[cev]).query(yer3.reshape(-1, 3), k=min(24, len(cev)))
        g = 1 / (uz + 0.008) ** 2
        g /= g.sum(1, keepdims=True)
        uc = U[T[cev]].mean(1)
        alt = np.einsum('nk,nkj->nj', g, ornekle(at.renk, uc)[j]).reshape(ayr.shape)
        alt = nd.gaussian_filter(alt, (3, 3, 0), mode='nearest')
        ayr = ayr - nd.gaussian_filter(ayr, (4, 4, 0), mode='nearest')
        x0, y0 = yer
        yu = slice(y0, y0 + h + 6), slice(x0, x0 + w + 6)
        at.renk[yu] = np.clip(alt + ayr.clip(-22, 22) * 0.8, 0, 255).astype(np.uint8)
        at.normal[yu] = [128, 128, 255]
        at.mr[yu] = np.median(ornekle(at.mr, uc), 0)
        at.dolu[yu] = True
        U[q] = (px + 3.5 + [x0, y0]) / at.S
    return U
