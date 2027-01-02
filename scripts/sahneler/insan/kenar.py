"""Kesilen kenarlar: çevrim bulma, kenar yumuşatma, içe kıvrılan astar halkası, küçük delikleri kapatma."""
import numpy as np
from scipy.spatial import cKDTree

from ag import birim, kaynakla, kenarlar


def cevrimler(P, T, k=20000):
    """Açık kenar çevrimleri: her biri sıralı köşe numaraları (ağ solda kalır), kapalıysa True."""
    w = kaynakla(P, k)
    e, f, j = kenarlar(T, w)
    an = e[:, 0] * (w.max() + 1) + e[:, 1]
    _, i, s = np.unique(an, return_index=True, return_counts=True)
    i = i[(s == 1) & (e[i, 0] != e[i, 1])]
    a, b = T[f[i], j[i]], T[f[i], (j[i] + 1) % 3]
    sonra = {}
    for x, y in zip(a, b):
        sonra.setdefault(w[x], []).append((x, y))
    L = []
    while sonra:
        bas = next(iter(sonra))
        yol, k_ = [], bas
        while k_ in sonra:
            x, y = sonra[k_].pop()
            if not sonra[k_]:
                del sonra[k_]
            yol.append(x)
            k_ = w[y]
            if k_ == bas:
                break
        L.append((np.array(yol), k_ == bas))
    return L, w


def cevre(P, L):
    return np.linalg.norm(P[L] - P[np.roll(L, -1)], axis=1).sum()


def halka_yum(X, n):
    """Kapalı çevrimde üç noktalı yumuşatma."""
    for _ in range(n):
        X = X * 0.5 + 0.25 * (np.roll(X, 1, 0) + np.roll(X, -1, 0))
    return X


def duzelt(P, T, L, w, tur=10, enCok=0.006):
    """Kesim çizgisindeki dişleri alır: çevrim köşeleri kendi çizgisi boyunca yumuşar, komşuları peşinden gelir."""
    D = np.zeros((w.max() + 1, 3))
    sabit = np.zeros(w.max() + 1, bool)
    for l in L:
        X = P[l]
        Y = X
        for _ in range(tur):  # büzülmeyen yumuşatma
            Y = halka_yum(Y, 1)
            Y = Y - 0.53 * (halka_yum(Y, 1) - Y)
        d = Y - X
        b = np.linalg.norm(d, axis=1, keepdims=True)
        D[w[l]] = d * np.minimum(1, enCok / np.maximum(b, 1e-9))
        sabit[w[l]] = True
    e, _, _ = kenarlar(T, w)
    for _ in range(3):
        t, s = np.zeros_like(D), np.zeros(len(D))
        for a, b in ((0, 1), (1, 0)):
            np.add.at(t, e[:, a], D[e[:, b]])
            np.add.at(s, e[:, a], 1)
        D = np.where(sabit[:, None], D, 0.6 * t / np.maximum(s, 1)[:, None])
    return P + D[w]


def ic_yon(P, T, L, w):
    """Çevrim köşesinden kumaşın içine giden birim yön (çevrime dik)."""
    m = w.max() + 1
    c = P[T].mean(1)
    t, s = np.zeros((m, 3)), np.zeros(m)
    for j in range(3):
        np.add.at(t, w[T[:, j]], c)
        np.add.at(s, w[T[:, j]], 1)
    d = t[w[L]] / s[w[L]][:, None] - P[L]
    e = birim(np.roll(P[L], -1, 0) - np.roll(P[L], 1, 0))
    d -= (d * e).sum(1, keepdims=True) * e
    return birim(halka_yum(birim(d), 6))


HALKA = np.array([0, 0.0035, 0.008, 0.024, 0.055])  # derinlik (m)


def halka(P, N, T, L, w, eksen, merkez, hedef=None, ic=0.006, derin=1.0, izle=True):
    """Kumaş kalınlığı ve astar: çevrimden içeri beş sıra. `eksen`: içeri (derine) giden birim yön.
    `merkez(X)`: eksen üstündeki en yakın nokta. `hedef`: son sıranın oturacağı beden yüzeyi (nokta, normal).
    Dönüş: köşeler, normaller, üçgenler, UV'nin (boy, derinlik) karşılığı, kaynak çevrim köşesi, sıra numarası."""
    b = P[L]
    n = len(L)
    t = ic_yon(P, T, L, w)
    eksen = np.broadcast_to(eksen, (n, 3))
    ro = merkez(b) - b
    ro -= (ro * eksen).sum(1, keepdims=True) * eksen
    uz = np.linalg.norm(ro, axis=1, keepdims=True)
    ro = birim(halka_yum(ro / np.maximum(uz, 1e-6), 4))
    # kumaş içeri uzuyorsa astar kumaşı izler; zaten içerideyse eksen boyunca devam eder
    ic_ = (t * eksen).sum(1, keepdims=True)
    yon = birim(halka_yum(np.where(ic_ > 0.15, t, 0) + eksen * 0.6, 4)) if izle else eksen
    X = [b]
    for r, d in enumerate(HALKA[1:], 1):
        o = (0.0025, 0.0045, 0.008, 0.012)[r - 1] if izle else (0.003, 0.006, 0.014, 0.028)[r - 1]
        g = (0.0, 0.006, 0.024, 0.055)[r - 1] * derin
        X.append(b + yon * g + ro * np.minimum(o, uz * 0.4))
    if hedef is not None:
        Hp, Hn = hedef
        d, i = cKDTree(Hp).query(X[4])
        Y = Hp[i] - Hn[i] * ic
        kat = np.clip(1.6 - d / 0.07, 0, 1)[:, None]  # uzaktaki bedene zorla yapışmaz
        X[4] = halka_yum(X[4] * (1 - kat) + Y * kat, 2)
        X[3] = X[3] * 0.75 + (X[2] + X[4]) / 2 * 0.25
    X = np.stack([x if not r else halka_yum(x, (0, 2, 5, 14, 24)[r]) for r, x in enumerate(X)])
    # üçgenler: çevrimin ağ solda kalan yönüne göre
    i, j = np.arange(n), (np.arange(n) + 1) % n
    F = []
    for r in range(4):
        a, b_, c, d = r * n + i, r * n + j, (r + 1) * n + i, (r + 1) * n + j
        F += [np.stack([b_, a, c], 1), np.stack([b_, c, d], 1)]
    F = np.concatenate(F)
    V = X.reshape(-1, 3)
    nn = np.zeros_like(V)
    f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for q in range(3):
        np.add.at(nn, F[:, q], f)
    nn = birim(nn)
    # dikişte çevrim köşesinin normaliyle yumuşak geçiş
    nn[:n] = birim(N[L] + nn[:n] * 0.5)
    return V, nn, F, np.repeat(np.arange(5), n), t


def kapat(P, N, U, T, L):
    """Küçük deliği ortasına yelpaze çekerek kapatır."""
    c = len(P)
    P = np.concatenate([P, [P[L].mean(0)]])
    N = np.concatenate([N, [birim(N[L].mean(0))]])
    U = np.concatenate([U, [U[L[0]]]])
    j = np.roll(L, -1)
    return P, N, U, np.concatenate([T, np.stack([j, L, np.full(len(L), c)], 1)])


def yama(P, N, U, T, L, kiris=False, uygun=None, boy=0.007):
    """Büyükçe deliği (eski elin altı) gergin bir zarla kapatır; her yama üçgeni en yakın kumaş üçgeninin dokusunu alır.
    kiris: L bir çevrimin parçasıysa onu kapatan son kenar da bölünür (yen ağzının yeni kenarı)."""
    n0, t0 = len(P), len(T)
    c0 = P[T].mean(1)
    P, N, U, T = kapat(P, N, U, T, L)
    son = tuple(sorted((L[0], L[-1])))
    kirisde = {*son} if kiris else set()
    for _ in range(9):
        K = P[T[t0:]]
        if np.linalg.norm(K - np.roll(K, 1, 1), axis=2).max() < boy * 1.6 or len(T) > t0 + 20000:
            break
        # yalnız yama bölünür; kenar köşeleri (çevrim) yerinde kalır, komşu üçgenle arada incecik T eki oluşmaz
        F = T[t0:]
        e = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1)
        u, ters_, kac = np.unique(e, axis=0, return_inverse=True, return_counts=True)
        uz = np.linalg.norm(P[u[:, 0]] - P[u[:, 1]], axis=1)
        if kiris:  # kirişin parçaları: iki ucu da kirişte olan açık kenarlar
            kac = np.where((kac == 1) & np.isin(u[:, 0], list(kirisde)) & np.isin(u[:, 1], list(kirisde)), 2, kac)
        bolun = (kac == 2) & (uz > boy)
        if not bolun.any():
            break
        no = np.full(len(u), -1)
        no[bolun] = len(P) + np.arange(bolun.sum())
        if kiris:
            kk = np.isin(u[:, 0], list(kirisde)) & np.isin(u[:, 1], list(kirisde)) & bolun
            kirisde |= set(no[kk].tolist())
        P = np.concatenate([P, P[u[bolun]].mean(1)])
        N = np.concatenate([N, N[u[bolun]].mean(1)])
        U = np.concatenate([U, U[u[bolun, 0]]])
        m = no[ters_.reshape(-1)].reshape(3, -1).T
        Y = []
        for (a, b, c), (p, q, r) in zip(F, m):
            d = [a, *([p] if p >= 0 else []), b, *([q] if q >= 0 else []), c, *([r] if r >= 0 else [])]
            if len(d) == 6:
                Y += [[a, p, r], [p, b, q], [r, q, c], [p, q, r]]
            else:
                # en kısa köşegenle yelpaze
                s = int(np.argmax([x >= n0 and x not in (a, b, c) for x in d])) if len(d) > 3 else 0
                d = d[s:] + d[:s]
                Y += [[d[0], d[i], d[i + 1]] for i in range(1, len(d) - 1)]
        T = np.concatenate([T[:t0], np.array(Y)])
    F = T[t0:]
    ic = np.setdiff1d(np.arange(n0, len(P)), list(kirisde) if kiris else [])
    e = np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0)
    for _ in range(200):
        X, k = np.zeros_like(P), np.zeros(len(P))
        for a, b in ((0, 1), (1, 0)):
            np.add.at(X, e[:, a], P[e[:, b]])
            np.add.at(k, e[:, a], 1)
        P[ic] = X[ic] / np.maximum(k[ic], 1)[:, None]
    d, i = cKDTree(P[L]).query(P[ic], k=min(8, len(L)))
    g = 1 / (d + 0.01) ** 2
    N[ic] = birim(np.einsum('nk,nkj->nj', g, N[np.asarray(L)][i]))
    # doku: kumaşın yakındaki bir yerinden damgalanır. Yama bütün olarak kaydırılır, her üçgen oradaki üçgenin doku haritasını sürdürür.
    ix, renk = np.arange(t0), None
    if uygun is not None and uygun[0].any():
        ix, renk = np.where(uygun[0])[0], uygun[1][uygun[0]]
        cev = np.median(renk[np.unique(cKDTree(c0[ix]).query(P[L], k=6)[1])], 0)
        renk = np.linalg.norm(renk - cev, axis=1)
    ag_, M = cKDTree(c0[ix]), P[F].mean(1)
    fn = np.cross(P[T[ix, 1]] - P[T[ix, 0]], P[T[ix, 2]] - P[T[ix, 0]])
    yn = birim(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]).sum(0))
    cap = np.linalg.norm(P[L] - P[L].mean(0), axis=1).max()
    en, kay = 1e9, None
    u_ = birim(np.cross(yn, [0.3, 1, 0.2]))
    v_ = np.cross(yn, u_)
    for r in (0.8, 1.3, 1.8, 2.4, 3.2):
        for a in np.arange(0, 2 * np.pi, np.pi / 8):
            d = (u_ * np.cos(a) + v_ * np.sin(a)) * cap * r
            uzk, j = ag_.query(M + d)
            bak = (birim(fn[j]) @ yn).clip(-1, 1)
            puan = np.quantile(uzk, 0.9) + 0.012 * r + 0.05 * np.mean(bak < 0.2) + (0 if renk is None else 0.006 * np.quantile(renk[j], 0.92))
            if puan < en:
                en, kay, kayma = puan, ix[j], d
    X = P[F].reshape(-1, 3) + kayma
    k3 = np.repeat(kay, 3)
    A, B, C = (P[T[k3, j]] for j in range(3))
    e1, e2, h = B - A, C - A, X - A
    d11, d12, d22, h1, h2 = (e1 * e1).sum(1), (e1 * e2).sum(1), (e2 * e2).sum(1), (h * e1).sum(1), (h * e2).sum(1)
    pay = np.maximum(d11 * d22 - d12 * d12, 1e-14)
    b1, b2 = (d22 * h1 - d12 * h2) / pay, (d11 * h2 - d12 * h1) / pay
    b1, b2 = b1.clip(-1, 2), b2.clip(-1, 2)
    uv = U[T[k3, 0]] + b1[:, None] * (U[T[k3, 1]] - U[T[k3, 0]]) + b2[:, None] * (U[T[k3, 2]] - U[T[k3, 0]])
    say = len(P)
    P = np.concatenate([P, P[F].reshape(-1, 3)])
    N = np.concatenate([N, N[F].reshape(-1, 3)])
    U = np.concatenate([U, uv])
    return P, N, U, np.concatenate([T[:t0], (say + np.arange(len(F) * 3)).reshape(-1, 3)])


def ustunde(C, D, tri, n, az, cok):
    """Işın sınaması: C'den D yönünde az-çok metre arasında, aynı yöne bakan bir üçgen var mı?"""
    a, e1, e2 = tri[:, 0], tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]
    o = np.zeros(len(C), bool)
    for s in range(0, len(C), 400):
        c, d = C[s : s + 400, None], D[s : s + 400, None]
        h = np.cross(d, e2[None])
        det = (e1 * h).sum(-1)
        f = np.where(np.abs(det) > 1e-12, 1 / np.where(np.abs(det) > 1e-12, det, 1), 0)
        q = c - a
        u = f * (q * h).sum(-1)
        w = np.cross(q, e1)
        v = f * (d * w).sum(-1)
        t = f * (e2 * w).sum(-1)
        o[s : s + 400] = ((u >= 0) & (v >= 0) & (u + v <= 1) & (t > az) & (t < cok) & ((d * n).sum(-1) > 0.15)).any(1)
    return o
