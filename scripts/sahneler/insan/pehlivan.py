"""Çıplak gövdeli, deri kispetli pehlivan (g-pehlivan): MakeHuman taban bedeninden (CC0) kurulur, kaynak giysi modeli yoktur.
  python pehlivan.py            → son/g-pehlivan.npz, doku/g-pehlivan-*.ayr.png, yayın dizileri; ardından: node lod.mjs g-pehlivan
Kollar dirseğe yakın yerden sonra ortak ellere (el-erkek+kol) bırakılır; ikisi aynı bedenden geldiği için birebir oturur."""
import json

import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import coo_matrix

from ag import ARA, BURA, birim, tara
from uydur import NO, Beden

KOK = '/'.join(ARA.split('/')[:-2])
AD = 'g-pehlivan'
BEL, PACA = 1.005, 0.405
boya_no = np.random.default_rng(5)


def obj_uv(yol, n):
    vt, yuz = [], {}
    for s in open(yol):
        if s.startswith('vt '):
            vt.append([float(x) for x in s.split()[1:3]])
        elif s.startswith('f '):
            k = [tuple(int(x) - 1 for x in p.split('/')[:2]) for p in s.split()[1:]]
            if max(a for a, _ in k) < n:
                for a, b in k:
                    yuz.setdefault(a, []).append((frozenset(x for x, _ in k), b))
    return np.array(vt), yuz


def gurultu(p, f, t=0):
    """Yumuşak 3B değer gürültüsü (-1..1)."""
    r = np.random.default_rng(t).uniform(-1, 1, (48, 48, 48))
    return nd.map_coordinates(r, (p * f).T, order=1, mode='wrap')


def bol(P, W, U, T):
    """Her üçgeni dörde böler (köşeler UV'siyle ayrık, kaynak no ile kaynaklı)."""
    e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1)
    tek, ters = np.unique(e, axis=0, return_inverse=True)
    m = len(T)
    o = len(P) + ters.reshape(3, m).T
    orta = lambda X: np.concatenate([X, X[tek].mean(1)])
    a, b, c = T.T
    x, y, z = o.T
    return orta(P), orta(W), orta(U), np.concatenate([np.stack(k, 1) for k in ((a, x, z), (x, b, y), (z, y, c), (x, y, z))])


def kaynak(P):
    _, w = np.unique(np.round(P, 6), axis=0, return_inverse=True)
    return w.reshape(-1)


def normal(P, T, w):
    f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    n = np.zeros((w.max() + 1, 3))
    for i in range(3):
        np.add.at(n, w[T[:, i]], f)
    return birim(n)[w]


def yumusat(P, T, w, pay, kez):
    n = w.max() + 1
    i = w[T[:, [0, 1, 2, 1, 2, 0]]].T.reshape(-1)
    j = w[T[:, [1, 2, 0, 0, 1, 2]]].T.reshape(-1)
    A = coo_matrix((np.ones(len(i)), (i, j)), (n, n)).tocsr()
    A.data[:] = 1
    d = np.asarray(A.sum(1))
    X, s = np.zeros((n, 3)), np.zeros(n)
    X[w], s[w] = P, pay
    for _ in range(kez):
        X += s[:, None] * ((A @ X) / np.maximum(d, 1) - X) * 0.6
    return X[w]


def main():
    B, I = Beden('erkek'), Beden('iri')
    P0 = B.P.copy()
    vt, yuz = obj_uv(f'{KOK}/hareket/mh/base.obj', len(P0))
    # güreşçi bedeni: 'iri' sınıfının kas ve omuz genişliği; boyunda, ayakta ve kolun kesiminde özgün ölçüye döner
    G = I.P * (B.H / I.H)
    om, di = B.J[NO['upperarm_l']], B.J[NO['lowerarm_l']]
    y = np.abs(P0[:, :1]) * [1, 0, 0] + P0 * [0, 1, 1]
    kt = ((y - om) @ (di - om)) / ((di - om) @ (di - om)) * (np.abs(P0[:, 0]) > 0.17) * (P0[:, 1] > 0.9)
    pay = np.clip((1.44 - P0[:, 1]) / 0.1, 0, 1) * np.clip((P0[:, 1] - 0.12) / 0.2, 0, 1) * np.clip((0.55 - kt) / 0.4, 0, 1)
    G[:, 1] = P0[:, 1]
    P0 = P0 + (G - P0) * (pay * 0.75)[:, None]
    # üçgen köşesi başına UV
    T, K, M = B.T, [], {}
    at = np.zeros_like(T)
    gecerli = np.ones(len(T), bool)
    for t, u in enumerate(T):
        s = set(u.tolist())
        for c, v in enumerate(u.tolist()):
            b = next((b for f, b in yuz.get(v, ()) if s <= f), None)
            if b is None:
                gecerli[t] = False
                break
            at[t, c] = M.setdefault((v, b), len(M))
    K = np.array(list(M.keys()))
    P, U, W = P0[K[:, 0]], vt[K[:, 1]], B.W[K[:, 0]]
    U = np.stack([U[:, 0], 1 - U[:, 1]], 1)  # obj'de v yukarı, görüntüde aşağı
    o = P[at].mean(1)
    ktu = kt[T].mean(1)
    tut = gecerli & (ktu < 0.62) & (o[:, 1] < 1.475)
    tut &= ~(W[at][:, :, [NO['hand_l'], NO['hand_r'], NO['lowerarm_l'], NO['lowerarm_r']]].sum((1, 2)) > 1.2)
    T = at[tut]
    P, W, U, T = bol(P, W, U, T)
    k = np.unique(T)
    h = np.full(len(P), -1)
    h[k] = np.arange(len(k))
    P, W, U, T = P[k], W[k], U[k], h[T]
    w = kaynak(P)
    # kispet: bel ile baldır arası; altındaki biçim yumuşar, deri gövdeden ayrılır, kasıkta ve diz ardında kırışır
    bel = BEL - 0.02 * np.clip(P[:, 2] / 0.1, -1, 1)
    ic = np.clip((bel - P[:, 1]) / 0.006, 0, 1) * np.clip((P[:, 1] - PACA) / 0.006, 0, 1)
    P = yumusat(P, T, w, ic * np.clip((bel - 0.02 - P[:, 1]) / 0.05, 0, 1) * np.clip((P[:, 1] - 0.5) / 0.08, 0.1, 1), 26)
    N = normal(P, T, w)
    kal = 0.011 + 0.007 * np.exp(-((P[:, 1] - 0.66) / 0.14) ** 2)
    kus = np.exp(-(((P[:, 1] - bel + 0.022) / 0.02) ** 4)) * 0.008 + np.exp(-(((P[:, 1] - PACA - 0.014) / 0.012) ** 4)) * 0.004
    kir = np.exp(-((P[:, 1] - 0.49) / 0.06) ** 2) + 0.9 * np.exp(-((P[:, 1] - 0.86) / 0.07) ** 2)
    f = gurultu(P * [1, 2.6, 1], 15, 1) * 0.5 + gurultu(P * [1, 2.2, 1], 30, 2) * 0.28
    P = P + N * (ic * (kal + kus + f * 0.0075 * kir))[:, None]
    # ortak kolun ve başın boyun levhasının üstünde kalsın; kol kesiminde ona yaklaşır
    y = np.abs(P[:, :1]) * [1, 0, 0] + P * [0, 1, 1]
    ktv = ((y - om) @ (di - om)) / ((di - om) @ (di - om)) * (np.abs(P[:, 0]) > 0.15) * (P[:, 1] > 0.9)
    P = P + N * (0.0035 * np.clip((0.5 - ktv) / 0.18, -0.9, 1) * (1 - ic) * np.clip((P[:, 1] - 0.5) / 0.2, 0, 1))[:, None]
    N = normal(P, T, w)
    oy = P[T].mean(1)
    kisp = (oy[:, 1] < BEL - 0.02 * np.clip(oy[:, 2] / 0.1, -1, 1)) & (oy[:, 1] > PACA)
    # dokular: özgün ten, üstüne 3B konumdan boyanan deri
    S = 2048
    d = Image.open(f'{KOK}/govde/veri/skins/young_caucasian_male/young_lightskinned_male_diffuse.png').convert('RGB').resize((S, S), 1)
    R = np.asarray(d).astype(float)
    duz = nd.gaussian_filter(R, (60, 60, 0))
    R = duz.mean((0, 1)) + (duz - duz.mean((0, 1))) * 0.55 + (R - nd.gaussian_filter(R, (60, 60, 0))) * 1.15
    no, bar = tara(U, T, S)
    Y, X = np.where(no >= 0)
    p = np.einsum('nk,nkj->nj', bar[Y, X], P[T[no[Y, X]]])
    b = BEL - 0.02 * np.clip(p[:, 2] / 0.1, -1, 1)
    m = np.clip((b - p[:, 1]) / 0.003, 0, 1) * np.clip((p[:, 1] - PACA) / 0.003, 0, 1)
    ben = gurultu(p, 90, 3) * 0.5 + gurultu(p, 220, 4) * 0.5
    genis = gurultu(p * [1, 2, 1], 13, 5) + gurultu(p * [1, 2.4, 1], 32, 6) * 0.6
    dikis = np.zeros(len(p))
    for y0 in (None, PACA + 0.03):
        q = (p[:, 1] - b + 0.045) if y0 is None else p[:, 1] - y0
        dikis = np.maximum(dikis, np.exp(-(q / 0.0022) ** 2))
    yan = np.exp(-((p[:, 2] - 0.0) / 0.0025) ** 2) * (np.abs(p[:, 0]) > 0.13) * (p[:, 1] < b - 0.045)
    dikis = np.maximum(dikis, yan)
    ton = np.clip(1 + 0.17 * genis + 0.13 * ben - 0.5 * dikis, 0.3, 1.7)[:, None]
    R[Y, X] = R[Y, X] * (1 - m[:, None]) + np.array([62, 43, 31]) * ton * m[:, None]
    yuk = np.zeros((S, S))
    yuk[Y, X] = m * (0.9 * genis + 0.28 * ben - 1.5 * dikis) + (1 - m) * 0.1 * ben
    dolu = no >= 0
    ij = nd.distance_transform_edt(~dolu, return_distances=False, return_indices=True)
    R, yuk = R[ij[0], ij[1]], nd.gaussian_filter(yuk[ij[0], ij[1]], 1.2)
    gy, gx = np.gradient(yuk)
    Nr = birim(np.stack([-gx * 2.2, gy * 2.2, np.ones_like(yuk)], -1).reshape(-1, 3)).reshape(S, S, 3)
    mk = np.zeros((S, S, 3))
    mk[...] = [118, 0, 255]  # yağlı ten parlar
    md = np.zeros((S, S))
    md[Y, X] = m
    md = md[ij[0], ij[1]]
    koy = np.ones(len(p))
    koy *= 1 - 0.45 * np.exp(-(((p[:, 1] - b - 0.006) / 0.012) ** 2)) * (1 - m) - 0.4 * np.exp(-(((p[:, 1] - PACA + 0.006) / 0.012) ** 2)) * (1 - m)
    koy *= 1 - 0.45 * np.exp(-((p[:, 0] / 0.05) ** 2)) * np.clip((0.86 - p[:, 1]) / 0.08, 0, 1) * np.clip((p[:, 1] - 0.6) / 0.15, 0, 1)
    kk = np.ones((S, S))
    kk[Y, X] = koy
    kk = kk[ij[0], ij[1]]
    mk[..., 0] = 118 * (1 - md) + 105 * md + yuk * 14 * md
    mk[..., 2] = 255 * kk
    kay = lambda A, t, n=1: Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)).save(f'{ARA}/doku/{AD}-{t}.ayr.png')
    kay(R, 'renk'), kay(Nr * 127.5 + 127.5, 'normal'), kay(mk, 'maske')
    bg = np.zeros((S, S, 3))
    bg[..., 0] = md * 255
    kay(bg, 'bolge')
    np.savez(f'{ARA}/son/{AD}.npz', P=P, N=N, U=U, T=T, W=W, ao=np.ones(len(P)), ten=np.ones(len(T), bool),  # kumaş ile ten sınırı bölge dokusundan gelir
              bolge=np.where(kisp, 0, 1), w=w)
    hx = lambda c: '#%02x%02x%02x' % tuple(int(round(v)) for v in c)
    te = R[Y, X][(m < 0.01) & (p[:, 1] > 1.05)]
    json.dump({'renk0': {'1': hx(R[Y, X][m > 0.99].mean(0))}, 'bolge': {'1': 'kispet'}, 'ten0': hx(te.mean(0))}, open(f'{ARA}/son/{AD}.json', 'w'))
    json.dump({'kaynak': 'makehuman', 'sinif': 'erkek', 'goz': B.goz, 'kol': 'kisa', 'etekAlt': 0.4, 'ustEnCok': 0, 'hedef': [7600, 1500, 520],
               'bolge': [{'ad': 'kispet', 'no': 1}, {'ad': 'ten', 'no': 0, 'rol': 'ten'}]}, open(f'{BURA}/isaret/{AD}.json', 'w'), ensure_ascii=False)
    print(len(P), 'köşe', len(T), 'üçgen', open(f'{ARA}/son/{AD}.json').read())
    import melez
    melez.yayinla(AD)
    y = f'{ARA}/son/{AD}.json'  # lod.mjs yayına bunu yazar
    j = json.load(open(y))
    j['etek'], j['ciplak'] = 0, True  # paçalı; gövdenin teni başın ve elin teniyle aynı renkte çizilir
    json.dump(j, open(y, 'w'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
