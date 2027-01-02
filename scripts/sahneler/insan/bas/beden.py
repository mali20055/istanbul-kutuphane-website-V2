"""Beş beden sınıfı: hepsinin dinlenme duruşu hareket.json iskeletiyle aynı eksenlerde.
Ham MPFB bedeninin her kemiği, hareketin dayandığı bedenin aynı yerine en yakın dönüşle (ağırlıklı Procrustes) hizalanır,
sonra kemik yönü tam oturtulur. Böylece dünya uzayındaki dönüş farkları her sınıfta aynı duruşu verir.
Çıktı: <IS>/beden/<sınıf>.npz (kumaş kesimi için) ve public/.../insan/beden/<sınıf>.json (motor için)."""
import gzip
import json
import os
import sys

import numpy as np

from yol import ANA, GOVDE_N, IS, KUMAS, MH, MPD, NO67, PARMAK, SINIF, YAYIN, YUZ, aci, birim, enaz, hareket, taban

HJ = hareket()
B53 = HJ['kemik']
UST53 = HJ['ust']
P0 = np.array(HJ['p0'])
IX = B53.index
# Her kemiğin yönünü veren çocuk (ucu olmayan son boğum, kemik sonuyla)
COCUK = {'pelvis': 'spine_01', 'spine_01': 'spine_02', 'spine_02': 'spine_03', 'spine_03': 'neck_01', 'neck_01': 'head'}
for _s in 'lr':
    COCUK.update({f'clavicle_{_s}': f'upperarm_{_s}', f'upperarm_{_s}': f'lowerarm_{_s}', f'lowerarm_{_s}': f'hand_{_s}', f'hand_{_s}': f'middle_01_{_s}', f'thigh_{_s}': f'calf_{_s}', f'calf_{_s}': f'foot_{_s}', f'foot_{_s}': f'ball_{_s}'})
    for _p in ('thumb', 'index', 'middle', 'ring', 'pinky'):
        COCUK.update({f'{_p}_01_{_s}': f'{_p}_02_{_s}', f'{_p}_02_{_s}': f'{_p}_03_{_s}'})

_vg = json.load(open(MH + 'basemesh_vertex_groups.json'))
_rig = json.load(open(MH + 'rig.game_engine.json'))
_yrig = json.load(open(MPD + 'rigs/standard/rig.default.json'))
_yrig = _yrig.get('bones', _yrig)


def grup(ad):
    return np.concatenate([np.arange(a, b + 1) for a, b in _vg[ad]])


def nokta(V, d):
    s = d.get('strategy')
    if s == 'CUBE':
        return V[grup(d['cube_name'])].mean(0)
    if s == 'VERTEX':
        return V[d['vertex_index']]
    return V[d['vertex_indices']].mean(0)


def eklemler(V):
    """53 kemiğin başı ve ucu"""
    return np.array([nokta(V, _rig[a]['head']) for a in B53]), np.array([nokta(V, _rig[a]['tail']) for a in B53])


def yuz_eklem(V):
    k = {'jaw': ('jaw',), 'eye_l': ('eye.L',), 'eye_r': ('eye.R',), 'lid_ust': ('orbicularis03.L', 'orbicularis03.R'), 'lid_alt': ('orbicularis04.L', 'orbicularis04.R')}
    return {a: np.mean([nokta(V, _yrig[x]['head']) for x in l], 0) for a, l in k.items()}


def agirliklar():
    """(13380, 53) game_engine ağırlıkları ve (13380, 5) yüz payları (jaw, eye_l, eye_r, lid_ust, lid_alt)"""
    W = np.zeros((19158, 53))
    for a, L in json.load(open(MH + 'weights.game_engine.json'))['weights'].items():
        if L and a in B53:
            L = np.array(L)
            W[L[:, 0].astype(int), IX(a)] = L[:, 1]
    W = W[:GOVDE_N]
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    w = json.load(open(MPD + 'rigs/standard/weights.default.json'))['weights']
    src = {0: ['jaw', 'special04', 'oris02', 'oris01', 'oris06.L', 'oris06.R', 'oris07.L', 'oris07.R'], 1: ['eye.L'], 2: ['eye.R'], 3: ['orbicularis03.L', 'orbicularis03.R'], 4: ['orbicularis04.L', 'orbicularis04.R']}
    Y = np.zeros((GOVDE_N, 5))
    for k, ls in src.items():
        for s in ls:
            for i, x in w.get(s, []):
                if i < GOVDE_N:
                    Y[i, k] += x
    Y /= np.maximum(Y.sum(1, keepdims=True), 1)
    return W, Y * W[:, [IX('head')]]


def procrustes(A, B, w):
    """A noktalarını B'ye en iyi çeviren dönüş (ölçek serbest)"""
    a, b = A - (w @ A) / w.sum(), B - (w @ B) / w.sum()
    U, _, Vt = np.linalg.svd((a * w[:, None]).T @ b)
    d = np.sign(np.linalg.det(Vt.T @ U.T))
    return Vt.T @ np.diag([1, 1, d]) @ U.T


def basvuru():
    """Hareketin dayandığı beden (hareket/betik/govde.py ile aynı tarif): dinlenme köşeleri"""
    V = taban()['V'].copy()
    t = 'male-young'
    for ad, w in ((f'caucasian-{t}', 1), (f'universal-{t}-averagemuscle-averageweight', 1), (f'{t}-averagemuscle-averageweight-idealproportions', 0.5)):
        for l in gzip.open(f'{MH}{ad}.target.gz', 'rt'):
            if l[0] != '#' and l.strip():
                a = l.split()
                V[int(a[0])] += w * np.array([float(x) for x in a[1:4]])
    g = V[:GOVDE_N]
    k = 1.72 / np.ptp(g[:, 1])
    return (V - [0, g[:, 1].min(), 0]) * k


def fk(J, R):
    Q = np.zeros_like(J)
    for i, u in enumerate(UST53):
        Q[i] = J[i] if u < 0 else Q[u] + R[u] @ (J[i] - J[u])
    return Q


def lbs(P, W, R, J, Q):
    M = np.einsum('vb,bij->vij', W, R)
    t = W @ (Q - np.einsum('bij,bj->bi', R, J))
    return np.einsum('vij,vj->vi', M, P) + t


_ref = None


def hizala(V, H, W):
    """Ham köşeler → dinlenme duruşu. Döner: bütün köşeler (deri), eklem, uç, dönüşler"""
    global _ref
    if _ref is None:
        r = basvuru()
        j, u = eklemler(r)
        assert np.abs(j - P0).max() < 2e-4, 'başvuru iskeleti hareket.json ile aynı değil'
        _ref = (r[:GOVDE_N], j, u)
    rP, rJ, rU = _ref
    P = V[:GOVDE_N]
    J, U = eklemler(V)
    R = np.tile(np.eye(3), (53, 1, 1))
    for i, b in enumerate(B53):
        if b == 'Root':
            continue
        R[i] = procrustes(P, rP, W[:, i] ** 2 + 1e-9)
        a, c = (J[IX(COCUK[b])] - J[i], rJ[IX(COCUK[b])] - rJ[i]) if b in COCUK else (U[i] - J[i], rU[i] - rJ[i])
        if b != 'head':
            R[i] = enaz(R[i] @ a, c) @ R[i]
    # Uyluk kökü, köprücük kökü gibi yan dallar başvurunun yönünde çıksın diye gövde dönüşleri de küçük tutulur
    Q = fk(J, R)
    P2 = lbs(P, W, R, J, Q)
    U2 = Q + np.einsum('bij,bj->bi', R, U - J)
    k = H / np.ptp(P2[:, 1])
    kay = np.array([-Q[IX('pelvis'), 0], -P2[:, 1].min(), P0[IX('pelvis'), 2] * H / 1.72 / k - Q[IX('pelvis'), 2]])
    T = lambda x: (x + kay) * k
    Q = T(Q)
    Q[0] = [0, 0, 0]
    return dict(P=T(P2), J=Q, U=T(U2), R=R, k=k, kay=kay)


def yuz_tasi(h, W, Vham, ek):
    """Kafadaki bir ham noktayı dinlenme duruşuna taşır (göz, çene, kapak eklemleri; göz ağı)"""
    i = IX('head')
    J, _ = eklemler(Vham)
    Q = h['J'][i] / h['k'] - h['kay']
    return (np.asarray(ek) - J[i]) @ h['R'][i].T * h['k'] + (Q + h['kay']) * h['k']


def eksen(J, U):
    """Kemik başına dinlenme matrisi: Y kemik boyunca, X başvuru bedeninin yanına göre (bütün sınıflarda aynı)"""
    M = np.tile(np.eye(4), (53, 1, 1))
    for i, b in enumerate(B53):
        y = birim((J[IX(COCUK[b])] if b in COCUK else U[i]) - J[i]) if b != 'Root' else np.array([0, 1.0, 0])
        z = np.array([0, 0, 1.0]) if abs(y[2]) < 0.9 else np.array([0, 1.0, 0])
        x = birim(np.cross(y, z))
        M[i, :3, :3] = np.stack([x, y, np.cross(x, y)], 1)
        M[i, :3, 3] = J[i]
    return M


def ek_iskelet(J, H, sinif_yuz):
    k = H / 1.72
    d = {b: J[IX(b)] for b in ANA + PARMAK}
    p, n = d['pelvis'], d['neck_01']
    for a, sx, sz in (('ol', 1, 1), ('or', -1, 1), ('al', 1, -1), ('ar', -1, -1)):
        d[f'etek_{a}_1'] = np.array([sx * 0.07 * k, p[1], p[2] + sz * 0.07 * k])
        d[f'etek_{a}_2'] = np.array([sx * 0.09 * k, p[1] * 0.6, p[2] + sz * 0.10 * k])
    d['pelerin_1'] = np.array([0, n[1] - 0.06 * k, n[2] - 0.08 * k])
    d['pelerin_2'] = np.array([0, p[1], p[2] - 0.12 * k])
    d.update(sinif_yuz)
    return d


def ust67(b):
    if b in YUZ:
        return 'head'
    if b.startswith('etek'):
        return 'pelvis' if b.endswith('1') else b[:-1] + '1'
    if b.startswith('pelerin'):
        return 'spine_03' if b.endswith('1') else 'pelerin_1'
    u = UST53[IX(b)]
    return None if b == 'pelvis' else B53[u]


def olculer(P, J, yz):
    """Başlık ve manşet ölçüleri (m)"""
    bas = P[(P[:, 1] > J[IX('head')][1]) & (np.abs(P[:, 0]) < 0.12)]
    tepe = float(P[:, 1].max())
    goz = float(yz['eye_l'][1])
    bb = tepe - float(P[(np.abs(P[:, 0]) < 0.02) & (P[:, 2] > yz['eye_l'][2] - 0.02) & (P[:, 1] < goz)][:, 1].min())  # kaba
    kas = goz + 0.0205 * (tepe - goz) / 0.115  # kaşın ortası: göz merkezinden ~2 cm yukarıda
    alin = kas + 0.030
    k = bas[np.abs(bas[:, 1] - alin) < 0.008]
    # kulaklar alın çizgisinin altında kalır
    bilek = []
    for s in 'lr':
        e, w = J[IX('lowerarm_' + s)], J[IX('hand_' + s)]
        d = birim(w - e)
        q = (P - w) @ d
        r = np.linalg.norm(P - w - q[:, None] * d, axis=1)
        m = (np.abs(q + 0.012) < 0.012) & (r < 0.08)
        bilek.append(float(r[m].mean()))
    return dict(goz=goz, kas=kas, alin=alin, tepe=tepe, basEn=float(np.ptp(k[:, 0])), basBoy=float(np.ptp(k[:, 2])), basOrta=float((k[:, 2].max() + k[:, 2].min()) / 2), bilek=float(np.mean(bilek))), bb


def kur(sinif, V=None):
    W, Y = agirliklar()
    V = np.load(f'{IS}/ham/{sinif}.npz')['P'] if V is None else V
    h = hizala(V, SINIF[sinif], W)
    yz = {a: yuz_tasi(h, W, V, p) for a, p in yuz_eklem(V).items()}
    return dict(h, W=W, Y=Y, yuz=yz)


def yaz(sinif):
    h = kur(sinif)
    P, J, U, W, yz = h['P'], h['J'], h['U'], h['W'], h['yuz']
    F = [f for f, g in zip(taban()['F'], taban()['G']) if g == 'body']
    T = np.array([[f[0], f[i], f[i + 1]] for f in F for i in range(1, len(f) - 1)])
    o, _ = olculer(P, J, yz)
    ek = ek_iskelet(J, SINIF[sinif], yz)
    M = eksen(J, U)
    os.makedirs(IS + '/beden', exist_ok=True)
    np.savez_compressed(f'{IS}/beden/{sinif}.npz', P=P.astype(np.float32), T=T.astype(np.int32), W=W.astype(np.float32), J=J, uc=U, B=np.array(B53), ust=np.array(UST53), M=M, H=SINIF[sinif], yuzJ=np.array([yz[a] for a in YUZ]), yuzAd=np.array(YUZ), **{k: v for k, v in o.items()})
    os.makedirs(YAYIN + '/beden', exist_ok=True)
    r = lambda v: [round(float(x), 5) for x in v]
    J67 = [r(ek[b]) for b in NO67]
    d = {'sinif': sinif, 'H': SINIF[sinif], 'kemik': NO67, 'ust': [-1 if ust67(b) is None else NO67.index(ust67(b)) for b in NO67], 'J': J67, **{k: round(v, 4) for k, v in o.items()}, 'etekKemik': [r(ek[b]) for b in KUMAS[:8]], 'pelerinKemik': [r(ek[b]) for b in KUMAS[8:]]}
    json.dump(d, open(f'{YAYIN}/beden/{sinif}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    return h, M, o


def denetle():
    """Bütün sınıfların kemik yönü ve burulması başvuruyla karşılaştırılır (sınır 2°)"""
    en = 0
    W, _ = agirliklar()
    for s in SINIF:
        z = np.load(f'{IS}/beden/{s}.npz')
        J, U = z['J'], z['uc']
        rP, rJ, rU = _ref if _ref else (hizala(np.load(f'{IS}/ham/erkek.npz')['P'], 1.72, W), _ref)[1]
        y, b = [], []
        for i, k in enumerate(B53):
            if k in ('Root', 'head'):
                continue
            a, c = (J[IX(COCUK[k])] - J[i], rJ[IX(COCUK[k])] - rJ[i]) if k in COCUK else (U[i] - J[i], rU[i] - rJ[i])
            y.append((aci(a, c), k))
            # burulma: bölgenin kendi Procrustes farkı, kemik ekseni çevresinde
            R = procrustes(z['P'].astype(float), rP, W[:, i] ** 2 + 1e-9)
            d = birim(c)
            b.append((abs(np.degrees(2 * np.arctan2((np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]]) @ d) / 2, 1 + np.trace(R) / 2))), k))
        h = procrustes(z['P'].astype(float), rP, W[:, IX('head')] ** 2 + 1e-9)
        print(s, 'yön en çok', round(max(y)[0], 3), '° burulma en çok', round(max(b)[0], 2), max(b)[1], 'baş', round(np.degrees(np.arccos((np.trace(h) - 1) / 2)), 2), '°')
        en = max(en, max(y)[0])
    return en


if __name__ == '__main__':
    for s in sys.argv[1:] or SINIF:
        h, M, o = yaz(s)
        print(s, 'ölçek', round(h['k'], 4), {k: round(v, 3) for k, v in o.items()}, 'dönüş en çok', round(max(np.degrees(np.arccos(np.clip((np.trace(r) - 1) / 2, -1, 1))) for r in h['R']), 1))
    assert denetle() < 2
