"""Ağ araçları: kaynak oku, uyumlu bölme, doku örnekleme, en küçük kesim, eş değer çizgisi, UV tarama.
Çalışma uzayı: metre, Y yukarı, +Z ön, +X figürün solu. Yalnız numpy, scipy ve Pillow kullanır."""
import json
import os

import numpy as np
import scipy.sparse as sp
from PIL import Image
from scipy.sparse.csgraph import breadth_first_order, connected_components, maximum_flow
from scipy.spatial import cKDTree

ARA = os.environ.get('INSAN_ARA', '/tmp/claude-0/s/969133187272/scratchpad/insan/uretim/melez')
BURA = os.path.dirname(os.path.abspath(__file__))


def birim(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


def kaynak(ad, don=-90.0):
    """coz.mjs'in yazdığı ham diziler. `don`: kaynağın önünü +Z'ye çeviren açı (derece, Y çevresinde)."""
    o = lambda u, t: np.fromfile(f'{ARA}/ham/{ad}.{u}', t)
    P, N, U, T = o('p', np.float32).reshape(-1, 3).astype(float), o('n', np.float32).reshape(-1, 3).astype(float), o('u', np.float32).reshape(-1, 2).astype(float), o('i', np.uint32).reshape(-1, 3).astype(int)
    a = np.radians(don)
    R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    P, N = P @ R.T, birim(N @ R.T)
    P *= 1.75 / (P[:, 1].max() - P[:, 1].min())  # işaretler 1,75 boyunda ölçülür
    P[:, 1] -= P[:, 1].min()
    for k in (0, 2):
        P[:, k] -= (P[:, k].max() + P[:, k].min()) / 2
    return P, N, U, T


def doku(ad, tur):
    return np.asarray(Image.open(f'{ARA}/ham/{ad}-{tur}.jpg').convert('RGB'))


def kaynakla(P, k=20000):
    """Aynı yerdeki köşelerin ortak numarası (UV dikişleri topolojide birleşir)."""
    return np.unique(np.round(P * k).astype(np.int64), axis=0, return_inverse=True)[1].ravel()


def kenarlar(T, w):
    """Üçgen kenarları: kaynaklı uç çifti, üçgen numarası, kenar sırası."""
    e = np.sort(np.stack([w[T], w[np.roll(T, -1, 1)]], -1).reshape(-1, 2), 1)
    return e, np.repeat(np.arange(len(T)), 3), np.tile(np.arange(3), len(T))


def komsuluk(T, w):
    """Ortak kenarlı üçgen çiftleri ve kenarın kaynaklı uçları."""
    e, f, _ = kenarlar(T, w)
    k = e[:, 0] * (w.max() + 1) + e[:, 1]
    s = np.argsort(k, kind='stable')
    i = np.where(k[s][1:] == k[s][:-1])[0]
    return f[s[i]], f[s[i + 1]], e[s[i]]


def bol(P, N, U, T, sec, boy):
    """Seçili üçgenlerin `boy`dan uzun kenarlarını ikiye böler; komşular da bölünür, çatlak kalmaz."""
    for _ in range(6):
        w = kaynakla(P)
        e, f, _ = kenarlar(T, w)
        uz = np.linalg.norm(P[T] - P[np.roll(T, -1, 1)], axis=2).reshape(-1)
        an = e[:, 0] * (w.max() + 1) + e[:, 1]
        isaret = np.isin(an, np.unique(an[sec[f] & (uz > boy)])).reshape(-1, 3)
        if not isaret.any():
            break
        # her (köşe çifti) için orta nokta
        a, b = T.reshape(-1), np.roll(T, -1, 1).reshape(-1)
        m = isaret.reshape(-1)
        ci = np.sort(np.stack([a[m], b[m]], 1), 1)
        uq, inv = np.unique(ci, axis=0, return_inverse=True)
        orta = np.full(len(a), -1)
        orta[m] = len(P) + inv.ravel()
        orta = orta.reshape(-1, 3)
        P = np.concatenate([P, (P[uq[:, 0]] + P[uq[:, 1]]) / 2])
        N = np.concatenate([N, birim(N[uq[:, 0]] + N[uq[:, 1]])])
        U = np.concatenate([U, (U[uq[:, 0]] + U[uq[:, 1]]) / 2])
        n = isaret.sum(1)
        yeni, soy = [T[n == 0]], [np.where(n == 0)[0]]
        for q in range(3):
            d = lambda A, s: np.roll(A[s], -q, 1)
            s = np.where((n == 1) & isaret[:, q])[0]
            t, o = d(T, s), d(orta, s)
            yeni += [np.stack([t[:, 0], o[:, 0], t[:, 2]], 1), np.stack([o[:, 0], t[:, 1], t[:, 2]], 1)]
            soy += [s, s]
            s = np.where((n == 2) & ~isaret[:, (q + 2) % 3])[0]
            t, o = d(T, s), d(orta, s)
            yeni += [np.stack([o[:, 0], t[:, 1], o[:, 1]], 1), np.stack([t[:, 0], o[:, 0], o[:, 1]], 1), np.stack([t[:, 0], o[:, 1], t[:, 2]], 1)]
            soy += [s, s, s]
        s = np.where(n == 3)[0]
        t, o = T[s], orta[s]
        yeni += [np.stack([t[:, 0], o[:, 0], o[:, 2]], 1), np.stack([o[:, 0], t[:, 1], o[:, 1]], 1), np.stack([o[:, 2], o[:, 1], t[:, 2]], 1), o]
        soy += [s] * 4
        T, soy = np.concatenate(yeni), np.concatenate(soy)
        sec = sec[soy]
    return P, N, U, T


def ornekle(im, uv):
    """Çift doğrusal örnekleme (v aşağı, glTF düzeni)."""
    h, w = im.shape[:2]
    x, y = uv[..., 0] * w - 0.5, uv[..., 1] * h - 0.5
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    p, q = (x - i)[..., None], (y - j)[..., None]
    g = lambda a, b: im[np.mod(b, h), np.mod(a, w)].astype(float)
    return (g(i, j) * (1 - p) + g(i + 1, j) * p) * (1 - q) + (g(i, j + 1) * (1 - p) + g(i + 1, j + 1) * p) * q


def yuz_rengi(im, U, T):
    """Üçgen ortalaması: yedi noktadan."""
    B = np.array([[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4], [2, 2, 0.4], [2, 0.4, 2], [0.4, 2, 2]], float)
    B /= B.sum(1, keepdims=True)
    return np.mean([ornekle(im, np.einsum('k,nkj->nj', b, U[T])) for b in B], 0)


def lab(c):
    """sRGB 0..255 → CIELAB."""
    c = np.asarray(c, float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    X = c @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]).T / [0.9505, 1, 1.089]
    f = np.where(X > 0.008856, np.cbrt(X), 7.787 * X + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def olasilik(c, A, B, k=12, tohum=0):
    """c renginin A örneklerine B'den ne kadar yakın olduğu (log oran, +: A)."""
    r = np.random.default_rng(tohum)
    al = lambda X: X[r.choice(len(X), min(len(X), 6000), replace=False)]
    o = np.array([0.55, 1.25, 1.0, 1.0])[: c.shape[1]]  # ışık gölgeden oynar, renk tonu daha güvenilir
    da = cKDTree(al(A) * o).query(c * o, k=k)[0][:, -1]
    db = cKDTree(al(B) * o).query(c * o, k=k)[0][:, -1]
    return np.log((db + 0.8) / (da + 0.8))


def kes(alan, tekil, kesin, f1, f2, agir):
    """En küçük kesim. tekil: + ise 1 etiketi; kesin: 1/0/-1(serbest). Dönüş: 0/1 etiket."""
    n = len(alan)
    olcek = 2e6
    b = np.abs(tekil) * alan
    kay, hed = np.where(tekil > 0, b, 0), np.where(tekil < 0, b, 0)
    buyuk = 1e3 / olcek
    kay[kesin == 1], hed[kesin == 1] = buyuk, 0
    kay[kesin == 0], hed[kesin == 0] = 0, buyuk
    q = lambda v: np.minimum(v * olcek * 100, 1e7).astype(np.int32)
    i = np.concatenate([np.full(n, n), np.arange(n), f1, f2])
    j = np.concatenate([np.arange(n), np.full(n, n + 1), f2, f1])
    v = np.concatenate([q(kay), q(hed), q(agir), q(agir)])
    G = sp.csr_matrix((v, (i, j)), shape=(n + 2, n + 2), dtype=np.int32)
    A = maximum_flow(G, n, n + 1)
    art = G - A.flow
    art.data[art.data < 0] = 0
    art.eliminate_zeros()
    e = np.zeros(n + 2, int)
    e[breadth_first_order(art, n, return_predecessors=False)] = 1
    return e[:n]


def es_cizgi(P, N, U, T, x, yum=3, ek=()):
    """Üçgen alanı x'in 0,5 eş değer çizgisinden keser, x < 0,5 tarafını döndürür. `ek`: köşe dizileri."""
    w = kaynakla(P)
    n = w.max() + 1
    al = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) + 1e-12
    M = sp.coo_matrix((np.repeat(al, 3), (w[T].reshape(-1), np.repeat(np.arange(len(T)), 3))), shape=(n, len(T))).tocsr()
    f = (M @ x) / np.asarray(M.sum(1)).ravel()
    e, _, _ = kenarlar(T, w)
    K = sp.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr()
    K.data[:] = 1
    K = sp.diags(1 / np.maximum(np.asarray(K.sum(1)).ravel(), 1)) @ K
    for _ in range(yum):
        f = 0.5 * f + 0.5 * (K @ f)
    f = f[w]
    f = np.where(np.abs(f - 0.5) < 0.02, np.where(f < 0.5, 0.48, 0.52), f)
    g = f[T] < 0.5
    tam = g.all(1)
    kar = np.where(g.any(1) & ~tam)[0]
    ek = [np.asarray(q, float) for q in ek]
    yP, yN, yU, yE, yT, d = [], [], [], [[] for _ in ek], [], {}

    def nokta(a, b):
        k = (min(a, b), max(a, b))
        if k not in d:
            r = (0.5 - f[k[0]]) / (f[k[1]] - f[k[0]])
            d[k] = len(P) + len(yP)
            yP.append(P[k[0]] + (P[k[1]] - P[k[0]]) * r)
            yN.append(N[k[0]] + (N[k[1]] - N[k[0]]) * r)
            yU.append(U[k[0]] + (U[k[1]] - U[k[0]]) * r)
            for q, E in zip(yE, ek):
                q.append(E[k[0]] + (E[k[1]] - E[k[0]]) * r)
        return d[k]

    soy = list(np.where(tam)[0])
    for t in kar:
        pol = []
        for j in range(3):
            a, b = T[t, j], T[t, (j + 1) % 3]
            if f[a] < 0.5:
                pol.append(a)
            if (f[a] < 0.5) != (f[b] < 0.5):
                pol.append(nokta(a, b))
        for j in range(1, len(pol) - 1):
            yT.append([pol[0], pol[j], pol[j + 1]])
            soy.append(t)
    if yP:
        P, N, U = np.concatenate([P, yP]), birim(np.concatenate([N, yN])), np.concatenate([U, yU])
        ek = [np.concatenate([E, np.array(q).reshape((-1,) + E.shape[1:])]) for E, q in zip(ek, yE)]
    T = np.concatenate([T[tam], np.array(yT, int).reshape(-1, 3)])
    return sadele(P, N, U, T, ek) + (np.array(soy, int),)


def sadele(P, N, U, T, ek=()):
    """Kullanılmayan köşeleri atar."""
    k, i = np.unique(T, return_inverse=True)
    return P[k], N[k], U[k], i.reshape(-1, 3), [E[k] for E in ek]


def parcalar(P, T):
    """Bağlı parça numarası (üçgen başına) ve parça alanları."""
    w = kaynakla(P, 5000)
    e = np.concatenate([w[T[:, [0, 1]]], w[T[:, [1, 2]]]])
    _, l = connected_components(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(w.max() + 1,) * 2), directed=False)
    al = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
    _, t = np.unique(l[w[T[:, 0]]], return_inverse=True)
    return t, np.bincount(t, al)


def tara(U, T, S):
    """UV alanını S×S ızgaraya tarar: üçgen numarası (yoksa -1) ve ağırlıkları."""
    uv = (U[T] - np.floor(U[T].min(1, keepdims=True) + 1e-9)) * S - 0.5
    lo, hi = np.floor(uv.min(1)).astype(int), np.ceil(uv.max(1)).astype(int)
    w, h = (hi - lo + 1).T
    no, bar = np.full((S, S), -1, int), np.zeros((S, S, 3), np.float32)
    say = w * h
    sira = np.argsort(say)
    p0 = 0
    while p0 < len(sira):
        p1 = p0 + max(1, int(np.searchsorted(np.cumsum(say[sira[p0:]]), 3_000_000)))
        s = sira[p0:p1]
        p0 = p1
        k = np.repeat(s, say[s])
        r = np.arange(len(k)) - np.repeat(np.cumsum(say[s]) - say[s], say[s])
        x, y = lo[k, 0] + r % w[k], lo[k, 1] + r // w[k]
        a, b, c = uv[k, 0], uv[k, 1], uv[k, 2]
        d = (b[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 1] - c[:, 1])
        d = np.where(np.abs(d) < 1e-9, 1e-9, d)
        l0 = ((b[:, 1] - c[:, 1]) * (x - c[:, 0]) + (c[:, 0] - b[:, 0]) * (y - c[:, 1])) / d
        l1 = ((c[:, 1] - a[:, 1]) * (x - c[:, 0]) + (a[:, 0] - c[:, 0]) * (y - c[:, 1])) / d
        l2 = 1 - l0 - l1
        g = (l0 > -1e-3) & (l1 > -1e-3) & (l2 > -1e-3)
        x, y = np.mod(x[g], S), np.mod(y[g], S)
        no[y, x] = k[g]
        bar[y, x] = np.stack([l0[g], l1[g], l2[g]], 1)
    return no, bar


def isaretler(ad):
    return json.load(open(f'{BURA}/isaret/{ad}.json'))
