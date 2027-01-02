"""Oturan kişiler: özgün oturuş ve giysi kalır; baş ve eller kesilir, tabure, iskemle, kâse ayrı eşya olur.
Köşeler özgün oturma duruşunda yazılır; `poz` alanı sınıf bedeninin o oturuşa uydurulmuş duruşudur (BENIOKU: oturan/<id>.json)."""
import json

import numpy as np
from scipy.spatial import cKDTree

import boya
import kenar
from ag import *
from uydur import AD, NO, Beden, ada, lbs, rot, yay, yen_ic

KISA = {'l': 'sol', 'r': 'sag'}


def esya_ayir(ad, A, P, N, U, T):
    """Eşyaları (tabure, kâse) renk ve yerle ayırır; kalan gövdeyi ve eşya ağlarını döndürür."""
    im, mr = doku(A['kaynak'], 'renk'), doku(A['kaynak'], 'mr')
    esya = {}
    for E in A.get('esya', []):
        c = P[T].mean(1)
        k = np.zeros(len(T), bool)
        for b in E['kutu']:
            k |= (c >= np.array(b[:3])).all(1) & (c <= np.array(b[3:])).all(1)
        P, N, U, T = bol(P, N, U, T, k, 0.011)
        c = P[T].mean(1)
        n = birim(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]))
        k = np.zeros(len(T), bool)
        for b in E['kutu']:
            k |= (c >= np.array(b[:3])).all(1) & (c <= np.array(b[3:])).all(1)
        L = np.c_[lab(yuz_rengi(im, U, T)), yuz_rengi(mr, U, T)[:, 2:] / 255 * 30]
        al = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
        S = [np.zeros(len(T), bool) for _ in range(2)]
        for q, o in zip(S, (E['ornek'], E['disi'])):
            for s in o:
                q |= boya.ornek_yuz(c, n, s)
        kesin = np.where(k, -1, 0)
        for b in E.get('kesin', []):
            kesin[(c >= np.array(b[:3])).all(1) & (c <= np.array(b[3:])).all(1)] = 1
        kesin[S[0]], kesin[S[1]] = 1, 0
        w = kaynakla(P)
        f1, f2, e = komsuluk(T, w)
        kon = np.zeros((w.max() + 1, 3))
        kon[w] = P
        uz = np.linalg.norm(kon[e[:, 0]] - kon[e[:, 1]], axis=1)
        fark = np.linalg.norm((L[f1] - L[f2]) * [0.6, 1.2, 1.2, 1], axis=1)
        from baslik import kat_agirligi
        from melez import kutuda

        o = np.clip(olasilik(L, L[S[0]], L[S[1]], k=6), -1.5, 1.5) + E.get('pay', 0)
        et = kes(al, o * 9, kesin, f1, f2, (uz * (0.06 + np.exp(-((fark / 7) ** 2))) * 0.5 + kat_agirligi(P, T, f1, f2, uz) * 0.5) * 0.06)
        g = es_cizgi(P, N, U, T, 1.0 - et, 3)
        no, pa = parcalar(g[0], g[3])
        g = sadele(g[0], g[1], g[2], g[3][(pa > E.get('kucuk', 0.003))[no]])
        if 'ten' in E:  # eşyada kalan parmak parçaları da gider; delik sonra yamanır
            eP, eN, eU, eT = g[:4]
            c2 = eP[eT].mean(1)
            L2 = lab(yuz_rengi(im, eU, eT))
            L0 = lab(yuz_rengi(im, U, T))
            ot = np.zeros(len(T), bool)
            for s in E['ten']:
                ot |= boya.ornek_yuz(c, n, s)
            kutu = np.zeros(len(eT), bool)
            for b in E['tenKutu']:
                kutu |= (c2 >= np.array(b[:3])).all(1) & (c2 <= np.array(b[3:])).all(1)
            o2 = np.clip(olasilik(L2, L0[ot], L0[S[0]], k=5), -1.5, 1.5)
            a1, a2, e2 = komsuluk(eT, kaynakla(eP))
            at_ = kes(np.ones(len(eT)), o2 * 9, np.where(kutu, -1, 0), a1, a2, np.full(len(e2), 0.35))
            g = es_cizgi(eP, eN, eU, eT, at_.astype(float), 3)
            no, pa = parcalar(g[0], g[3])
            g = sadele(g[0], g[1], g[2], g[3][(pa > E.get('kucuk', 0.003))[no]])
        if 'cikar' in E:  # sayfada basılı duran el: kutunun içi bütünüyle gider, gergin yama temiz sayfayla kapatır
            c2 = g[0][g[3]].mean(1)
            g = (*g[:3], g[3][~kutuda(c2, E['cikar'])])
        ust = es_cizgi(P, N, U, T, et.astype(float), 3)
        print(' eşya', E['ad'], len(g[3]), 'parça', [round(float(v) * 1e4) for v in np.sort(pa)[::-1][:5]])
        esya[E['ad']] = (g[:4], c[et == 1], c[et == 0])
        P, N, U, T = ust[:4]
        if E.get('yamala'):  # kucaktaki eşyanın kumaşta bıraktığı delik, el kesilmeden önce kapanır
            kp = cKDTree(c[et == 1])
            for l, kapali in kenar.cevrimler(P, T)[0]:
                if kapali and len(l) > 7 and np.median(kp.query(P[l])[0]) < 0.012:
                    Lt = lab(yuz_rengi(im, U, T))
                    uy = olasilik(Lt, L[S[0]][:, :3], L[S[1]][:, :3]) < 0
                    print('  eşya yaması', len(l), round(kenar.cevre(P, l), 2))
                    P, N, U, T = kenar.yama(P, N, U, T, l, False, (uy, Lt))
    return P, N, U, T, esya


def durus(B, A, ol):
    """İşaretlerden sınıf iskeletinin oturuştaki duruşu: M (saf dönüş), Q (eklem yerleri, metre)."""
    J, O = B.J, A['oturma']
    M, Q = np.tile(np.eye(3), (32, 1, 1)), J.copy()
    g = lambda k: np.array(O[k], float) * ol
    bas, boy = NO['pelvis'], NO['neck_01']
    Q[bas] = g('pelvis')
    R = rot(J[boy] - J[bas], g('boyun') - Q[bas])
    top = np.linalg.norm(g('boyun') - Q[bas]) / np.linalg.norm(J[boy] - J[bas])
    for k in ('pelvis', 'spine_01', 'spine_02', 'spine_03'):
        M[NO[k]] = R
    for k in ('spine_01', 'spine_02', 'spine_03', 'neck_01'):
        Q[NO[k]] = Q[bas] + R @ (J[NO[k]] - J[bas]) * top
    egim = np.radians(O.get('basEgim', 0))
    rx = lambda a: np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
    M[boy], M[NO['head']] = rx(egim * 0.6), rx(egim)
    Q[NO['head']] = Q[boy] + M[boy] @ (J[NO['head']] - J[boy])
    bag = B.J53
    el = lambda y, k: bag[B.B53.index(f'{k}_{y}')]
    for y in 'lr':
        S, E, W = g('omuz_' + y), g('dirsek_' + y), g('bilek_' + y)
        u, l, h, kp = (NO[k + y] for k in ('upperarm_', 'lowerarm_', 'hand_', 'clavicle_'))
        if A['kol'] != 'uzun':  # kol çıplak: kemik boyları sınıfınki kalır
            d0, d1 = E - S, W - E
            E = S + birim(d0) * np.linalg.norm(J[l] - J[u])
            W = E + birim(d1) * np.linalg.norm(J[h] - J[l])
        Q[kp] = Q[NO['spine_03']] + R @ (J[kp] - J[NO['spine_03']]) * top
        M[kp] = rot(R @ (J[u] - J[kp]), S - Q[kp]) @ R
        M[u] = rot(J[l] - J[u], E - S)
        M[l] = rot(M[u] @ (J[h] - J[l]), W - E) @ M[u]
        Q[u], Q[l], Q[h] = S, E, W
        # el: bilekten orta parmağa yön ve serçeden işarete yan
        a = birim(el(y, 'middle_01') - J[h])
        b = el(y, 'index_01') - el(y, 'pinky_01')
        cer = lambda a, b: np.stack([a, birim(b - (b @ a) * a), np.cross(a, birim(b - (b @ a) * a))], 1)
        d, s = np.array(O['el_' + y][:3], float), np.array(O['el_' + y][3:], float)
        M[h] = cer(birim(d), s) @ cer(a, b).T
        t, c, f, p = (NO[k + y] for k in ('thigh_', 'calf_', 'foot_', 'ball_'))
        Q[t] = Q[bas] + R @ (J[t] - J[bas])
        Q[c], Q[f] = g('diz_' + y), g('ayak_' + y)
        M[t] = rot(J[c] - J[t], Q[c] - Q[t])
        M[c] = rot(M[t] @ (J[f] - J[c]), Q[f] - Q[c]) @ M[t]
        yon = np.radians(O.get('ayakYon_' + y, 0))
        M[f] = M[p] = np.array([[np.cos(yon), 0, np.sin(yon)], [0, 1, 0], [-np.sin(yon), 0, np.cos(yon)]])
        Q[p] = Q[f] + M[f] @ (J[p] - J[f])
    for k in range(22, 32):
        M[k] = R
        Q[k] = Q[NO['spine_03'] if k > 29 else bas] + R @ (J[k] - J[NO['spine_03'] if k > 29 else bas])
    return M, Q


def q4(M):
    """Dönüş matrisi → dördey (x, y, z, w)."""
    w = np.sqrt(max(0, 1 + np.trace(M))) / 2
    if w > 0.1:
        return [(M[2, 1] - M[1, 2]) / 4 / w, (M[0, 2] - M[2, 0]) / 4 / w, (M[1, 0] - M[0, 1]) / 4 / w, w]
    e, v = np.linalg.eigh((M + M.T) / 2)
    a = v[:, 2]
    s = np.sign((M[2, 1] - M[1, 2]) * a[0] + (M[0, 2] - M[2, 0]) * a[1] + (M[1, 0] - M[0, 1]) * a[2]) or 1
    return [*(a * np.sqrt(max(0, 1 - w * w)) * s), w]


def bagla_oturan(ad):
    from melez import bitir, isaretler

    A = isaretler(ad)
    z = np.load(f'{ARA}/kesik/{ad}.npz')
    B = Beden(A['sinif'])
    ol = A['olcek']
    P, N, U, T = z['P'] * ol, z['N'], z['U'], z['T']
    if 'kirpik' in A:  # tabureden kopan küçük parçalar havada kalmaz
        no, pa = parcalar(P, T)
        kal = (pa > A['kirpik'])[no]
        z = {k: (z[k][kal] if z[k].shape[:1] == (len(T),) else z[k]) for k in z.files}
        T = T[kal]
        z = type('Z', (dict,), {'files': property(lambda s: list(s))})(z)
    M, Q = durus(B, A, ol)
    Pb = lbs(B.P, B.W, M, B.J, Q)
    w = kaynakla(P, 5000)
    kolW = {y: B.W[:, [NO[k + y] for k in ('upperarm_', 'lowerarm_', 'hand_')]].sum(1) for y in 'lr'}

    def cevre(sec, k=8):
        d, i = cKDTree(Pb[sec]).query(P, k=k)
        o = 1 / (d + 0.008) ** 2
        return np.einsum('vk,vkb->vb', o / o.sum(1, keepdims=True), B.W[sec][i]), d[:, 0]

    W, dg = cevre((kolW['l'] < 0.5) & (kolW['r'] < 0.5))
    for y in 'lr':
        kw, dk = cevre(kolW[y] > 0.35)
        S, E, H = (Q[NO[k + y]] for k in ('upperarm_', 'lowerarm_', 'hand_'))
        en, dis = np.full(len(P), 9.0), np.zeros(len(P))
        for a, b in ((S, E), (E, H)):
            t = np.clip((P - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1)
            v = P - a - t[:, None] * (b - a)
            r = np.linalg.norm(v, axis=1)
            dis = np.where(r < en, np.where(r < 0.045, 1, (v * N).sum(1) / np.maximum(r, 1e-6)), dis)
            en = np.minimum(en, r)
        l = ((dk < dg) & (dis > 0) & (en < 0.13)).astype(float)
        l = (yay(w, T, l[:, None], 4)[:, 0] > 0.5).astype(float)
        l = ada(w, T, P, np.maximum(l, yen_ic(P, l, dis, S, E, H)), 0.045, 0.02)
        l = yay(w, T, l[:, None], 14)[:, 0]
        W = W * (1 - l[:, None]) + kw * l[:, None]
    W = yay(w, T, W, 10)
    np.put_along_axis(W, np.argsort(-W, 1)[:, 4:], 0, 1)
    W /= W.sum(1, keepdims=True)
    # bitir() beden olarak oturmuş sınıfı görür
    import copy

    O = copy.copy(B)
    O.P, O.J = Pb, Q
    bitir(ad, A, O, z, P.copy(), P, N, U, T, W, ol)
    f = f'{ARA}/son/{ad}.json'
    d = json.load(open(f))
    kem = AD
    d.update(
        kol=A['kol'], yaka=A.get('yakaTur', 'acik'), pelerin=False, baslikYasak=False, oturus=A['oturus'], oturak=round(A['oturak'] * ol, 3), elSabit=A['elSabit'], esyali=False, esya=[e['ad'] for e in A.get('esya', [])],
        poz=dict(kemik=kem, Q=[[round(float(x), 5) for x in q4(M[i])] for i in range(32)], P=[[round(float(x), 4) for x in Q[i]] for i in range(32)]),
    )
    json.dump(d, open(f, 'w'), ensure_ascii=False)
    s = dict(np.load(f'{ARA}/son/{ad}.npz'))
    np.savez(f'{ARA}/son/{ad}.npz', **s, eklem=Q)
    for E in A.get('esya', []):
        esya_bitir(ad, A, E, ol)


def esya_bitir(ad, A, E, ol):
    """Eşya kişinin yerinde durur (aynı uzay), tek kemiğe bağlı değildir; ağırlık leğene yazılır."""
    from melez import doku_yaz

    e = E['ad']
    z = np.load(f'{ARA}/kesik/{e}.npz')
    P, N, U, T = (z[k] for k in 'PNUT')
    at = boya.Atlas(A['kaynak'], P, N, U, T)
    if z['yama'].any():
        uy = np.ones(len(T), bool)
        if 'temizL' in E:  # yama yalnız temiz (gölgesiz, lekesiz) sayfadan renk alır
            L = lab(yuz_rengi(at.renk, U, T))
            uy = (L[:, 0] > E['temizL']) & (L[:, 1] < 8)
        U = boya.yama_boya(at, P, U, T, z['yama'], uy)
    ao = boya.ortulme(P, N, T)
    os.makedirs(f'{ARA}/son', exist_ok=True)
    os.makedirs(f'{ARA}/doku', exist_ok=True)
    b = np.zeros(len(T), int)
    d = doku_yaz(e, {'bolge': [dict(ad='eşya', no=0)]}, at, P, U, T, b, ao)
    W = np.zeros((len(P), 32))
    W[:, 0] = 1
    np.savez(f'{ARA}/son/{e}.npz', P=P * ol, N=N, U=U, T=T, W=W, ao=ao, ten=np.zeros(len(T), bool), bolge=b, w=kaynakla(P))
    d.update(kisi=ad)
    json.dump(d, open(f'{ARA}/son/{e}.json', 'w'), ensure_ascii=False)
