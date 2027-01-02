"""Sınıf bedeninin kaynak figürün duruşuna uydurulması ve kumaş ağırlıkları.
Kemik sırası motorunkidir (kemik.json): 0..21 gövde, 22..29 etek, 30..31 pelerin; parmaklar ele, yüz kemikleri başa toplanır."""
import json

import numpy as np
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree

from ag import BURA, birim, kaynakla, kenarlar

KOK = f'{BURA}/../../..'
BAS = '/tmp/claude-0/s/969133187272/scratchpad/insan/uretim/bas/beden'
ANA = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head', 'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r']
KUMAS = ['etek_ol_1', 'etek_ol_2', 'etek_or_1', 'etek_or_2', 'etek_al_1', 'etek_al_2', 'etek_ar_1', 'etek_ar_2', 'pelerin_1', 'pelerin_2']
AD = ANA + KUMAS
NO = {k: i for i, k in enumerate(AD)}
UST = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20, 0, 22, 0, 24, 0, 26, 0, 28, 3, 30]
yum = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))


class Beden:
    def __init__(s, sinif):
        z = np.load(f'{BAS}/{sinif}.npz', allow_pickle=True)
        s.sinif, s.P, s.T = sinif, z['P'].astype(float), z['T'].astype(int)
        B = [str(b) for b in z['B']]
        s.j = json.load(open(f'{KOK}/public/tarih/sahne/insan/beden/{sinif}.json'))
        s.J = np.array([s.j['J'][s.j['kemik'].index(k)] for k in AD])
        W = np.zeros((len(s.P), 32))
        for i, b in enumerate(B):
            k = b if b in NO else 'hand_' + b[-1] if b[:3] in ('thu', 'ind', 'mid', 'rin', 'pin') else 'pelvis' if b == 'Root' else 'head'
            W[:, NO[k]] += z['W'][:, i]
        s.W = W / W.sum(1, keepdims=True)
        # 53 kemikli özgün ağırlık: parmakları da oynatmak isteyen önizleme için
        s.W53, s.B53, s.J53 = z['W'], B, z['J']
        for k in ('goz', 'kas', 'alin', 'tepe', 'basEn', 'basBoy', 'basOrta', 'bilek', 'H'):
            setattr(s, k, float(z[k]))


def rot(a, b):
    """a yönünü b yönüne götüren en kısa dönüş."""
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
    v, c = np.cross(a, b), a @ b
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + K + K @ K / (1 + c)


def dony(a):
    return np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])


def orta(P, y, h, x=None):
    """Yatay dilimin kutu ortası."""
    k = np.abs(P[:, 1] - y) < h
    if x is not None:
        k &= (P[:, 0] * x[0] > x[1]) & (P[:, 0] * x[0] < x[2])
    Q = P[k]
    return (np.quantile(Q, 0.03, axis=0) + np.quantile(Q, 0.97, axis=0)) / 2


def uydur(B, P, K, boyun, A):
    """Giysinin duruşu: kemik başına M (3×3, dinlenmeden kaynağa) ve eklemin kaynaktaki yeri Q. K: omuz, dirsek, bilek (ölçekli)."""
    J, M, Q = B.J, np.tile(np.eye(3), (32, 1, 1)), B.J.copy()
    bn = (B.W[:, NO['neck_01']] + B.W[:, NO['head']] > 0.5) & (np.abs(B.P[:, 0]) < 0.09)
    nb = orta(B.P[bn], J[NO['neck_01'], 1] + 0.01, 0.03)
    dz_b = boyun[1] - nb[2] + A.get('dzBoyun', 0)
    bel = J[NO['spine_01'], 1]
    bg = B.W[:, [NO[k] for k in ('pelvis', 'spine_01', 'spine_02', 'spine_03')]].sum(1) > 0.6
    dz_g = orta(P, bel, 0.02, (1, -0.14, 0.14))[2] - orta(B.P[bg], bel, 0.02, (1, -0.14, 0.14))[2] + A.get('dzBel', 0)
    dz_g = np.clip(dz_g, dz_b - 0.05, dz_b + 0.05)
    for k, f in (('pelvis', 0), ('spine_01', 0), ('spine_02', 0.15), ('spine_03', 0.35), ('neck_01', 1), ('head', 1), ('clavicle_l', 0.9), ('clavicle_r', 0.9), ('pelerin_1', 0.9), ('pelerin_2', 0)):
        Q[NO[k], 2] += dz_g + (dz_b - dz_g) * f
    for k in range(22, 30):
        Q[k, 2] += dz_g
    Q[:, 0] += boyun[0]
    ger = lambda R, d, k: R @ (np.eye(3) + (k - 1) * np.outer(d, d))
    for y, sg in (('l', 1), ('r', -1)):
        u, l, h = (NO[k + y] for k in ('upperarm_', 'lowerarm_', 'hand_'))
        S, E, W = K[y]['S'], K[y]['E'], K[y]['W']
        d0, d1 = J[l] - J[u], J[h] - J[l]
        Ru = rot(d0, E - S)
        Rl = rot(Ru @ d1, W - E) @ Ru
        M[u], M[l], M[h] = ger(Ru, birim(d0), np.linalg.norm(E - S) / np.linalg.norm(d0)), ger(Rl, birim(d1), np.linalg.norm(W - E) / np.linalg.norm(d1)), Rl
        Q[u], Q[l], Q[h] = S, E, W
        # bacak: bilek dilimi, ayağın yatay yönü
        t, c, f, b = (NO[k + y] for k in ('thigh_', 'calf_', 'foot_', 'ball_'))
        yb = A.get('ayakBilek', 0.105)
        fa, fb = orta(P, yb, 0.015, (sg, 0.02, 0.4)), orta(B.P, yb, 0.015, (sg, 0.02, 0.4))

        def yon(X):
            q = X[(X[:, 1] < 0.055) & (X[:, 0] * sg > 0.02)][:, [0, 2]]
            v = np.linalg.eigh(np.cov((q - q.mean(0)).T))[1][:, 1]
            return np.arctan2(*(v * np.sign(v[1])))

        Q[t] = J[t] + Q[NO['pelvis']] - J[NO['pelvis']]
        Q[f] = J[f] + (fa - fb) * [1, 0, 1]
        fark = (Q[f] - Q[t]) - (J[f] - J[t])
        Q[c] = J[c] + (Q[t] - J[t]) + fark * (J[t, 1] - J[c, 1]) / (J[t, 1] - J[f, 1])
        M[t], M[c] = rot(J[c] - J[t], Q[c] - Q[t]), rot(J[f] - J[c], Q[f] - Q[c])
        M[f] = M[b] = dony(yon(P) - yon(B.P))
        Q[b] = Q[f] + M[f] @ (J[b] - J[f])
    return M, Q


def lbs(P, W, M, J, Q, N=None):
    o, n = np.zeros_like(P), None if N is None else np.zeros_like(P)
    for b in range(W.shape[1]):
        w = W[:, b:b + 1]
        if w.max() > 0:
            o += w * ((P - J[b]) @ M[b].T + Q[b])
            if N is not None:
                n += w * (N @ np.linalg.inv(M[b]))
    return (o, birim(n)) if N is not None else o


def ters(P, W, M, J, Q, N):
    """Kaynak duruşundan sınıfın dinlenme duruşuna."""
    T = np.einsum('vb,bij->vij', W, M)
    t = W @ (Q - np.einsum('bij,bj->bi', M, J))
    Ti = np.linalg.inv(T)
    return np.einsum('vij,vj->vi', Ti, P - t), birim(np.einsum('vji,vj->vi', T, N))


def yay(w, T, X, n, agir=None, oran=0.5):
    """Köşe alanını kaynaklı ağ üstünde yayar."""
    m = w.max() + 1
    S = np.zeros((m, X.shape[1]))
    np.add.at(S, w, X)
    S /= np.bincount(w, minlength=m)[:, None]
    if not len(T):
        return X.copy()
    e, _, _ = kenarlar(T, w)
    e = e[e[:, 0] != e[:, 1]]
    A = sp.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(m, m)).tocsr()
    A.data[:] = 1
    A = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
    a = oran if agir is None else (oran * np.bincount(w, agir, m) / np.bincount(w, minlength=m))[:, None]
    for _ in range(n):
        S = (1 - a) * S + a * (A @ S)
    return S[w]


def ada(w, T, P, l, sifir, bir):
    """İkili köşe etiketindeki adacıkları söndürür: alanı `sifir`dan küçük 0 adaları 1, `bir`den küçük 1 adaları 0 olur."""
    m = w.max() + 1
    al = np.zeros(m)
    np.add.at(al, w[T], (np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 6)[:, None])
    g = np.zeros(m)
    np.maximum.at(g, w, l)
    e, _, _ = kenarlar(T, w)
    for hedef, esik in ((0, sifir), (1, bir)):
        k = e[g[e[:, 0]] == g[e[:, 1]]]
        _, c = connected_components(sp.coo_matrix((np.ones(len(k)), (k[:, 0], k[:, 1])), shape=(m, m)), directed=False)
        a = np.bincount(c, al)
        g = np.where((g == hedef) & (a[c] < esik), 1 - hedef, g)
    return g[w]


def yen_ic(P, l, dis, S, E, W, pay=0.006):
    """Yenin iç yüzü de koldur: eksenden bakınca dış yüzün (l) ardında kalan her köşe kola eklenir. Eksen S-E-W kırığı."""
    son = W + (W - E) * 0.4
    nb = 24
    en, yer, aci = np.full(len(P), 9.0), np.zeros(len(P), int), np.zeros(len(P), int)
    for g, (a, b) in enumerate(((S, E), (E, son))):
        d = birim(b - a)
        t = (P - a) @ (b - a) / ((b - a) @ (b - a))
        tk = np.clip(t, -0.15 if g == 0 else 0, 1)
        v = P - a - tk[:, None] * (b - a)
        r = np.linalg.norm(v, axis=1)
        x = birim(np.array([0, 0, 1.0]) - d[2] * d)
        q = ((np.arctan2(v @ np.cross(d, x), v @ x) / (2 * np.pi) + 1) % 1 * nb).astype(int) % nb
        k = r < en
        en[k], aci[k] = r[k], q[k]
        yer[k] = (g * 12 + 2 + np.floor(tk * 12)).astype(int)[k]
    R = np.zeros((28, nb))
    m = (l > 0.5) & (dis > 0.25) & (en < 0.17)
    np.maximum.at(R, (yer[m], aci[m]), en[m])
    G = np.pad(R, ((1, 1), (0, 0)))
    G = np.concatenate([G[:, -1:], G, G[:, :1]], 1)
    dolu = G > 0
    kom = sum(np.roll(G, (i, j), (0, 1)) for i in (-1, 0, 1) for j in (-1, 0, 1))
    say = sum(np.roll(dolu, (i, j), (0, 1)) for i in (-1, 0, 1) for j in (-1, 0, 1))
    R = np.where(R > 0, R, np.where(say[1:-1, 1:-1] >= 4, kom[1:-1, 1:-1] / np.maximum(say[1:-1, 1:-1], 1), 0))
    # dirseğe doğru yen çepeçevredir: dış yüzü görünmeyen açılar (gövdeye bakan yan) sıranın ortancasıyla dolar
    for i in range(8, 28):
        k = R[i] > 0
        if k.sum() >= 7:
            R[i][~k] = np.quantile(R[i][k], 0.35)
    return (en < R[yer, aci] + pay).astype(float)


def agirlik(B, P, N, T, M, Q, K, bolge, A):
    """Köşe başına 32 kemik ağırlığı. bolge: köşenin kumaş bölgesi numarası."""
    Pb = lbs(B.P, B.W, M, B.J, Q)
    kolW = {y: B.W[:, [NO[k + y] for k in ('upperarm_', 'lowerarm_', 'hand_')]].sum(1) for y in 'lr'}
    bacW = {y: B.W[:, [NO[k + y] for k in ('thigh_', 'calf_', 'foot_', 'ball_')]].sum(1) for y in 'lr'}
    w = kaynakla(P, 5000)

    def cevre(sec, W=B.W, k=8):
        d, i = cKDTree(Pb[sec]).query(P, k=k)
        o = 1 / (d + 0.006) ** 2
        return np.einsum('vk,vkb->vb', o / o.sum(1, keepdims=True), W[sec][i]), d[:, 0]

    diger = (kolW['l'] < 0.5) & (kolW['r'] < 0.5)
    govde, dg = cevre(diger)
    pel = np.isin(bolge, A.get('pelerinBolge', []))
    sal = np.isin(bolge, A.get('salBolge', []))
    sonuc = govde.copy()
    for y, sg in (('l', 1), ('r', -1)):
        k = K[y]
        kw, dk = cevre(kolW[y] > 0.35)
        # eksene göre dışa bakan yüzey koldur; kola değen pelerin ve etek içe bakar
        en = np.full(len(P), 9.0)
        dis, onk = np.zeros(len(P)), np.zeros(len(P), bool)
        for g, (a, b) in enumerate(((k['S'], k['E']), (k['E'], k['W'] + (k['W'] - k['E']) * 0.4))):
            t = np.clip((P - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1)
            v = P - a - t[:, None] * (b - a)
            r = np.linalg.norm(v, axis=1)
            dis = np.where(r < en, np.where(r < 0.045, 1, (v * N).sum(1) / np.maximum(r, 1e-6)), dis)
            onk = np.where(r < en, g == 1, onk)
            en = np.minimum(en, r)
        pel_ = pel & ~(onk & (en < 0.062))  # önkola yapışık kumaş rengi benzese de pelerin değil yendir
        l = ((dk < dg * A.get('kolPay', 1.0)) & (dis > A.get('kolDis', 0.0)) & (en < A.get('kolGen', 0.13)) & (P[:, 0] * sg > 0.1) & ~pel_).astype(float)
        l = yay(w, T, l[:, None], 4)[:, 0]
        l = (l > 0.5).astype(float)
        ic = yen_ic(P, l, dis, k['S'], k['E'], k['W'], np.where(pel_, -0.004, 0.006))
        pel_ &= ic < 0.5
        l = np.maximum(l, ic)
        l = ada(w, T, P, l, A.get('kolAda', 0.045), 0.02)
        if 'yenCizgi' in A:  # sarkan geniş yen: gövdeyle yen arasındaki [x, y] çizgisinin dışında kalan her yer koldur
            (x0_, y0_), (x1_, y1_) = A['yenCizgi']
            l = np.maximum(l, ((P[:, 0] * sg > x0_ + (x1_ - x0_) * (P[:, 1] - y0_) / (y1_ - y0_)) & (P[:, 1] > y0_ - 0.03) & (P[:, 1] < y1_)).astype(float))
        l = yay(w, T, l[:, None], A.get('kolYay', 14))[:, 0]
        l = np.where(sal, l * A.get('salPay', 0.45), l)
        l[pel_] *= 0.15
        sonuc = sonuc * (1 - l[:, None]) + kw * l[:, None]
    # --- bacak ve etek
    J = B.J
    kas = J[NO['thigh_l'], 1] - 0.07
    bac = np.zeros_like(sonuc)
    yan = yum(P[:, 0], -0.03, 0.03)[:, None]
    for y, f in (('l', yan), ('r', 1 - yan)):
        bac += f * cevre(bacW[y] > 0.5)[0]
    etekAlt = A['etekAlt']
    bacak = (P[:, 1] < etekAlt) | np.isin(bolge, A.get('bacakBolge', []))
    if 'etekPay' in A:  # arkada sarkan etek ucu: bacaktan uzak ve giysi bölgesindeyse ayağa değil eteğe bağlı
        no = np.array([b.get('no', 0) for b in A['bolge']])[bolge] > 0
        uzak = np.full(len(P), 9.0)
        for y in 'lr':
            a = Q[NO['foot_' + y]]
            for d, pay in ((Q[NO['calf_' + y]] - a, 0), (np.array([0, -0.05, 0.15]), 0.02), (np.array([0, -0.05, -0.05]), 0.02)):  # bacak, ayak ucu, topuk
                t = np.clip((P - a) @ d / (d @ d), 0, 1)
                uzak = np.minimum(uzak, np.linalg.norm(P - a - t[:, None] * d, axis=1) + pay)
        bacak &= ~(no & (P[:, 1] > etekAlt - A['etekPay']) & (uzak > A.get('etekUzak', 0.075)))
    bacak &= P[:, 1] < kas + 0.16
    px, pz = P[:, 0], P[:, 2] - Q[0, 2]
    dy = Q[22, 1]
    dz = Q[23, 1]
    f, l = yum(pz, -0.07, 0.09), yum(px, -0.09, 0.09)
    a1, a2 = yum(dy - P[:, 1], -0.02, 0.2), yum(dz - P[:, 1], -0.1, 0.12)
    et = np.zeros_like(sonuc)
    for k, g in (('ol', f * l), ('or', f * (1 - l)), ('al', (1 - f) * l), ('ar', (1 - f) * (1 - l))):
        et[:, NO[f'etek_{k}_1']] = g * a1 * (1 - a2)
        et[:, NO[f'etek_{k}_2']] = g * a1 * a2
    et += sonuc * (1 - a1)[:, None]
    koldaysa = sonuc[:, [7, 8, 9, 11, 12, 13]].sum(1)
    m = (yum(dy - P[:, 1], -0.03, 0.02) * (1 - np.clip(koldaysa * 1.5, 0, 1)))[:, None]
    sonuc = sonuc * (1 - m) + np.where(bacak[:, None], bac, et) * m
    # --- pelerin: omuzda sırtla, aşağısı iki yaylı kemikle
    if pel.any() or A.get('pelerinBolge'):
        arka = np.where(pel, yum(-(P[:, 2] - Q[3, 2]), A.get('pelerinOn', -0.03) - 0.05, A.get('pelerinOn', -0.03) + 0.05), 0)
        pe = np.zeros_like(sonuc)
        y1, y2 = Q[30, 1], Q[31, 1]
        b1 = yum(y1 - P[:, 1], -0.02, 0.22)
        b2 = yum(y2 - P[:, 1], -0.16, 0.16)
        pe[:, 3] = 1 - b1
        pe[:, 30] = b1 * (1 - b2)
        pe[:, 31] = b1 * b2
        sonuc = sonuc * (1 - arka[:, None]) + pe * arka[:, None]
    omuz = np.zeros(len(P))
    for y in 'lr':
        omuz = np.maximum(omuz, 1 - yum(np.linalg.norm(P - K[y]['S'], axis=1), 0.08, 0.16))
    sonuc = yay(w, T, sonuc, A.get('yay', 8))
    sonuc = yay(w, T, sonuc, A.get('omuzYay', 14), omuz)
    sirala = np.argsort(-sonuc, 1)[:, 4:]
    np.put_along_axis(sonuc, sirala, 0, 1)
    return sonuc / sonuc.sum(1, keepdims=True), Pb
