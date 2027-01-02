"""Özgün modelin KENDİ başı (saç, sakal, başlık üstünde), sınıf bedeninin boynuna oturtulur. Yüz azaltılmaz; doku yalnız baş için 1024'e yeniden pişer.

python kaynakbas.py hizala <kaynak ...>   yüzü sınıf yüzüne hizalar (ICP, yedi serbestlik) → ARA/kbas/<ad>.hiza.json
python kaynakbas.py kur <kaynak ...>      keser, boyun levhasına bağlar, pişirir → ARA/kbas/<ad>/ → public/.../bas/k-<ad>.glb + .json + doku
python kaynakbas.py el                    ortak eller (el-erkek, el-kadin; +kol) → public/.../bas/
Ayarlar kaynakbas.json'da: sinif, yas, baslik (tür), donem ve gerekirse hizalama/kesim düzeltmeleri."""
import json
import os
import subprocess
import sys

import numpy as np
from scipy.spatial import cKDTree

from ag import ARA, BURA, birim, bol, doku, kaynak, kaynakla, lab, yuz_rengi
from uydur import NO, Beden, yum

KB = f'{ARA}/kbas'
os.makedirs(KB, exist_ok=True)
AYAR = json.load(open(f'{BURA}/kaynakbas.json'))


def ayar(ad):
    a = {'sinif': 'kadin' if 'kadin' in ad or ad in ('4-hanim',) else 'erkek', 'yas': 'orta'}
    return {**a, **AYAR.get(ad, {})}


def nokta_yay(P, T, sik=0.004):
    """Yüzeyden eşit sık örnek noktalar ve yüz normalleri."""
    a, b, c = P[T].transpose(1, 0, 2)
    n = np.cross(b - a, c - a)
    al = np.linalg.norm(n, axis=1) / 2
    r = np.random.default_rng(1)
    k = np.repeat(np.arange(len(T)), np.maximum(1, np.ceil(al / sik**2)).astype(int))
    u, v = r.random((2, len(k)))
    m = u + v > 1
    u[m], v[m] = 1 - u[m], 1 - v[m]
    return a[k] + (b - a)[k] * u[:, None] + (c - a)[k] * v[:, None], birim(n)[k]


def burun(B):
    return B.P[B.W[:, NO['head']] > 0.5, 2].max()


def yuz_kalibi(B, orten=False):
    """Hizalamada kullanılan yüz: kaş altından ağza (sakal ve başlık örtmeyen yer)."""
    n = np.zeros_like(B.P)
    f = np.cross(B.P[B.T[:, 1]] - B.P[B.T[:, 0]], B.P[B.T[:, 2]] - B.P[B.T[:, 0]])
    for j in range(3):
        np.add.at(n, B.T[:, j], f)
    n = birim(n)
    on = burun(B)
    k = (B.W[:, NO['head']] > 0.5) & (n[:, 2] > 0.15) & (np.abs(B.P[:, 0]) < 0.062) & (B.P[:, 1] < B.goz + 0.03) & (B.P[:, 1] > B.goz - (0.035 if orten else 0.066)) & (B.P[:, 2] > on - 0.085)
    return B.P[k], n[k]


def donme(w):
    a = np.linalg.norm(w)
    if a < 1e-12:
        return np.eye(3)
    x, y, z = w / a
    K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K


def icp(X, Xn, S, Sn, ag_, R, s, t, tur, kirp=0.8, olcek=(0.85, 1.2)):
    """Kalıptan kaynağa p = s R x + t. Nokta-düzlem, kırpılmış."""
    m = X.mean(0)
    for q in range(tur):
        Y = s * (X - m) @ R.T + t
        n = Xn @ R.T
        d, i = ag_.query(Y, k=6)
        uy = (Sn[i] * n[:, None]).sum(2)
        j = np.argmin(d + np.where(uy < 0.4, 0.03, 0), 1)
        i = i[np.arange(len(Y)), j]
        f, g = ((S[i] - Y) * Sn[i]).sum(1), np.linalg.norm(S[i] - Y, axis=1)
        k = g <= np.quantile(g, kirp)
        Z = Y - t
        A = np.concatenate([np.cross(Z, Sn[i]), Sn[i], (Z * Sn[i]).sum(1, keepdims=True)], 1)[k]
        D = np.diag([0.02, 0.02, 0.02, 2, 2, 2, 0.05]) * 0.5
        x = np.linalg.solve(A.T @ A + D, A.T @ f[k])
        R = donme(x[:3] * 0.9) @ R
        t = t + x[3:6]
        s = float(np.clip(s * (1 + x[6]), *olcek))
    return R, s, t, float(np.sort(g)[: int(len(g) * kirp)].mean()), float((uy.max(1) > 0.4).mean())


def hizala(ad):
    A = ayar(ad)
    B = Beden(A['sinif'])
    P, N, U, T = kaynak(ad, A.get('don', -90))
    S, Sn = nokta_yay(P, T)
    X, Xn = yuz_kalibi(B, A.get('orten'))
    ag_ = cKDTree(S)
    m = X.mean(0)
    sonuc = []
    ust = P[:, 1].max()
    gozler = [A['goz']] if 'goz' in A else np.arange(ust - 0.36, ust - 0.07, 0.03)
    ol = A.get('olc', [0.85, 1.2])
    for g in gozler:
        for yaw in A.get('yaw', (-50, -25, 0, 25, 50)):
            for pit in A.get('pit', (0, 25)):
                R = donme(np.array([0, np.radians(yaw), 0])) @ donme(np.array([np.radians(pit), 0, 0]))
                on = R @ [0, 0, 1]
                k = np.abs(S[:, 1] - g + 0.03) < 0.03
                if 'x' in A:
                    k &= np.abs(S[:, 0] - A['x']) < 0.15
                if k.sum() < 30:
                    continue
                c = np.median(S[k], 0)
                k2 = k & (np.linalg.norm((S - c)[:, [0, 2]], axis=1) < 0.15)
                c = np.median(S[k2], 0)
                u = np.quantile((S[k2] - c) @ on, 0.97) - 0.03
                t = c + on * u
                t[1] = g + (m[1] - B.goz)
                R, s, t, h, uy = icp(X[::3], Xn[::3], S, Sn, ag_, R, 1.0 if ol[1] < 1.3 else sum(ol) / 2, t, 14, 0.75, ol)
                sonuc.append((h + 0.01 * (1 - uy), R, s, t))
    sonuc.sort(key=lambda q: q[0])
    en = min((icp(X, Xn, S, Sn, ag_, R, s, t, 25, 0.8, ol) for _, R, s, t in sonuc[:5]), key=lambda q: q[3] + 0.01 * (1 - q[4]))
    R, s, t, h, uy = en
    t = t - s * R @ m  # p = s R x + t, x sınıf uzayında
    e = np.degrees([np.arctan2(R[0, 2], R[2, 2]), np.arcsin(-R[1, 2]), np.arctan2(R[1, 0], R[1, 1])])
    gz = s * R @ np.array([0, B.goz, burun(B)]) + t
    json.dump(dict(R=R.tolist(), s=s, t=t.tolist(), hata=h, uyum=uy), open(f'{KB}/{ad}.hiza.json', 'w'))
    print(f'{ad:28s} hata {h * 1000:.1f} mm uyum {uy:.2f} ölçek {s:.3f} dön/eğ/yat {e.round(0)} göz {gz.round(3)}', flush=True)


# ---- kesim ve boyun

def sinifa(ad, A, B):
    """Kaynak ağ sınıf uzayında."""
    P, N, U, T = kaynak(ad, A.get('don', -90))
    H = json.load(open(f'{KB}/{ad}.hiza.json'))
    R = np.array(H['R'])
    return (P - H['t']) @ R / H['s'], N @ R, U, T


def baskes(ad, A, B):
    """Giysiyi ayırır: baş, saç, sakal, başlık ve boyun teni kalır."""
    from ag import es_cizgi, kes, komsuluk, olasilik, parcalar, sadele

    P, N, U, T = sinifa(ad, A, B)
    im = doku(ad, 'renk')
    nk, gz = B.J[NO['neck_01']], B.goz
    c = P[T].mean(1)
    kal = (c[:, 1] > nk[1] - 0.24) & (np.abs(c[:, 0]) < 0.34) & (np.abs(c[:, 2] - nk[2]) < 0.34)
    P, N, U, T, _ = sadele(P, N, U, T[kal])
    c = P[T].mean(1)
    P, N, U, T = bol(P, N, U, T, (c[:, 1] < gz - 0.09) & (c[:, 1] > nk[1] - 0.16) & (np.hypot(c[:, 0], c[:, 2] - nk[2]) < 0.17), A.get('sik', 0.011))
    c = P[T].mean(1)
    w = kaynakla(P)
    L = lab(yuz_rengi(im, U, T))
    al = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
    f1, f2, e = komsuluk(T, w)
    kon = np.zeros((w.max() + 1, 3))
    kon[w] = P
    uz = np.linalg.norm(kon[e[:, 0]] - kon[e[:, 1]], axis=1)
    fark = np.linalg.norm((L[f1] - L[f2]) * [0.6, 1.2, 1.2], axis=1)
    from baslik import kat_agirligi

    agir = uz * (0.06 + np.exp(-((fark / 7) ** 2))) * 0.5 + kat_agirligi(P, T, f1, f2, uz) * 0.5
    r = np.hypot(c[:, 0], c[:, 2] - nk[2])
    hb = cKDTree(B.P[B.W[:, NO['head']] + B.W[:, NO['neck_01']] > 0.4])
    db = hb.query(c)[0]
    egim = A.get('kesY', 0.0) + nk[1] + np.interp(c[:, 2] - nk[2], [-0.08, 0.08], [A.get('kesArka', 0.022), A.get('kesOn', -0.012)])
    basta = (c[:, 1] > gz - 0.085) | ((c[:, 1] > gz - 0.125) & (c[:, 2] > nk[2] + 0.05) & (r < 0.14))
    sakal = (np.abs(c[:, 0]) < 0.085) & (c[:, 2] > nk[2] + 0.055) & (c[:, 1] > nk[1] - A.get('sakal', 0.05))
    kesin = np.zeros(len(T), int)
    serbest = (r < 0.16) & (c[:, 1] > egim - 0.005) | sakal
    kesin[serbest] = -1
    kesin[(db > 0.013) & (r > 0.05) & (c[:, 1] < nk[1] + 0.028) & (c[:, 2] < nk[2] + 0.03) & ~basta] = 0
    kesin[(db > 0.022) & (c[:, 1] < nk[1] + 0.035 + A.get('kesY', 0)) & ((np.abs(c[:, 0]) > 0.06) | (c[:, 2] < nk[2] + 0.04)) & ~basta] = 0  # omuzda kalan yaka kırpığı
    if not A.get('uzunSac'):  # ense ve yan: bedenden taşan yaka halkası, sökük kırpık (kulak düzeyinin altında saç bu kadar uzaklaşmaz)
        yas_ = (c[:, 2] < nk[2] + 0.045) & (c[:, 1] < gz - 0.075) & (c[:, 1] < nk[1] + 0.07) & ~sakal
        kesin[yas_ & (db > 0.016) & (np.abs(N[T].mean(1)[:, 1]) > 0.55)] = 0
        kesin[yas_ & (db > 0.03)] = 0
        kesin[yas_ & (c[:, 1] < nk[1] + 0.058) & (db > A.get('ense', 0.016))] = 0
        basta &= kesin != 0
    if A.get('sakalsiz'):
        sakal[:] = False
        serbest = (r < 0.16) & (c[:, 1] > egim - 0.005)
        kesin[:] = np.where(serbest, -1, 0)
    if A.get('yaka'):  # dik yaka: çenenin altındaki, tene de kıla da benzemeyen renk giysidir
        Ly = np.median(L[(np.abs(c[:, 0]) < 0.045) & (c[:, 1] < gz - 0.02) & (c[:, 1] > gz - 0.05) & (c[:, 2] > nk[2] + 0.07)], 0)
        kesin[(c[:, 1] < gz - 0.088) & (r > 0.045) & ~sakal & ~((c[:, 1] > gz - 0.118) & (np.abs(c[:, 0]) < 0.06) & (c[:, 2] > nk[2] + 0.055)) & ((np.abs(L - Ly) * [0.25, 1, 1]).sum(1) > A['yaka'])] = 0
        kesin[(c[:, 1] < gz - 0.062) & (c[:, 2] < nk[2] + 0.05) & (db > 0.017)] = 0
        basta &= kesin != 0
    kesin[basta] = 1
    for k_, v in (('at', 0), ('tut', 1), ('serbest', -1)):  # elle kutu, sınıf uzayında
        for b in A.get(k_, []):
            kesin[(c >= b[:3]).all(1) & (c <= b[3:]).all(1)] = v
    if A.get('ortu'):  # omza inen örtü: rengiyle giysiden ayrılır; giysisiyle aynı renkteyse omuz düzleminde kesilir
        ust = (c[:, 1] > gz + 0.05) | ((c[:, 1] > gz - 0.05) & (c[:, 2] < nk[2] - 0.02))
        m = np.median(L[ust], 0)
        alt = (c[:, 1] < nk[1] - A.get('ortuAlt', 0.1)) & ((np.abs(L - m) * [0.7, 1.3, 1.3]).sum(1) > 20)
        kesin[:] = np.where(c[:, 1] < nk[1] - 0.225, 0, np.where(c[:, 1] > nk[1] + 0.04, 1, -1))
        if A['ortu'] == 'duz' or alt.sum() < 40:
            o = np.clip((c[:, 1] - nk[1] + A.get('ortuKes', 0.045)) / 0.02, -1.5, 1.5)
        else:
            o = olasilik(L, L[ust], L[alt]) + 0.6
        for k_, v in (('at', 0), ('tut', 1)):
            for b in A.get(k_, []):
                kesin[(c >= b[:3]).all(1) & (c <= b[3:]).all(1)] = v
        et = kes(al, np.clip(o, -1.5, 1.5) * 9.0, kesin, f1, f2, agir * 0.12)
        P, N, U, T, _, soy = es_cizgi(P, N, U, T, 1 - et.astype(float), 3)
        no, pa = parcalar(P, T)
        P, N, U, T, _ = sadele(P, N, U, T[~(pa < 0.004)[no]])
        ic = (1 - yum(P[:, 1], nk[1] - 0.03, nk[1] + 0.05)) * np.clip((np.hypot(P[:, 0], P[:, 2] - nk[2]) - 0.07) / 0.05, 0, 1)
        P[:, [0, 2]] += ([0, nk[2]] - P[:, [0, 2]]) * (0.28 * ic)[:, None]
        return P, N, U, T, im
    yuz = (np.abs(c[:, 0]) < 0.06) & (c[:, 1] < gz + 0.02) & (c[:, 1] > gz - 0.11) & (c[:, 2] > nk[2] + 0.05)
    boyun = (db < 0.02) & (r < 0.075) & (c[:, 1] > egim + 0.012) & (c[:, 1] < gz - 0.1) & (L[:, 1] > 5)
    kumas = (c[:, 1] < nk[1] - 0.05) & (kesin == 0)
    o = olasilik(L, L[yuz | boyun], L[kumas]) if kumas.sum() > 30 else np.ones(len(T))
    for _ in range(3):
        t_, n_ = o * al, al.copy()
        for a, b in ((f1, f2), (f2, f1)):
            h = np.exp(-((fark / 9) ** 2)) * al[b]
            np.add.at(t_, a, h * o[b])
            np.add.at(n_, a, h)
        o = t_ / n_
    o = np.clip(o, -1.5, 1.5) + np.clip((c[:, 1] - egim - 0.012) / 0.02, -1, 1) * A.get('yPay', 0.5)
    et = kes(al, o * 9.0, kesin, f1, f2, agir * 0.05)
    P, N, U, T, _, soy = es_cizgi(P, N, U, T, 1 - et.astype(float), 3)
    no, pa = parcalar(P, T)
    at = pa < A.get('kucuk', 0.0012)
    P, N, U, T, _ = sadele(P, N, U, T[~at[no]])
    return P, N, U, T, im


def boyun_tak(P, N, U, T, im, A, B):
    """Kaynağın boynunu sınıf bedeninin boynuna oturtur; kesimin altını bedenin boyun ve göğüs levhasıyla sürdürür."""
    from ag import ornekle
    from melez import bnormal

    nk, gz, olc = B.J[NO['neck_01']], B.goz, B.goz / 1.612
    Bn = bnormal(B.P, B.T)
    bw = B.W[:, NO['neck_01']] + B.W[:, NO['head']] + B.W[:, NO['spine_03']] + B.W[:, NO['clavicle_l']] + B.W[:, NO['clavicle_r']]
    bi = np.where((bw > 0.5) & (B.P[:, 1] < gz - 0.03) & (B.P[:, 1] > nk[1] - 0.2))[0]
    ba = cKDTree(B.P[bi])
    w = kaynakla(P)
    e = np.sort(np.stack([w[T], w[np.roll(T, -1, 1)]], -1).reshape(-1, 2), 1)
    q, say = np.unique(e, axis=0, return_counts=True)
    kn = np.isin(w, np.unique(q[say == 1]))
    d, i = ba.query(P, k=6)
    g = 1 / (d + 0.002) ** 2
    g /= g.sum(1, keepdims=True)
    # en yakın beden noktası: yumuşatılmış teğet düzleme izdüşüm
    hp, hn = np.einsum('nk,nkj->nj', g, B.P[bi[i]]), birim(np.einsum('nk,nkj->nj', g, Bn[bi[i]]))
    hedef = P - ((P - hp) * hn).sum(1, keepdims=True) * hn
    uzak = np.linalg.norm(P - hedef, axis=1)
    L = lab(ornekle(im, U))
    yuz = (np.abs(P[:, 0]) < 0.055) & (P[:, 1] < gz - 0.015) & (P[:, 1] > gz - 0.07) & (P[:, 2] > nk[2] + 0.07)
    m0 = np.median(L[yuz], 0)
    halka = (not A.get('ortu')) & kn & (P[:, 1] < gz - 0.09) & (uzak < A.get('halkaUzak', 0.035)) & (np.hypot(P[:, 0], P[:, 2] - nk[2]) < 0.13)
    aci = lambda X: np.arctan2(X[:, 0], X[:, 2] - nk[2] - 0.005)
    dr = cKDTree(P[halka]).query(P)[0] if halka.sum() > 5 else np.full(len(P), 9.0)
    boyunda = yum(gz - 0.085 - P[:, 1], 0, 0.02) * (1 - yum(uzak, 0.03, 0.045))
    k = (1 - yum(dr, 0.004, 0.055)) * boyunda
    P2 = P + (hedef - P) * k[:, None]
    N2 = birim(N * (1 - k[:, None]) + hn * k[:, None])
    # kesimin çevredeki yüksekliği
    n_ = 72
    yk = np.full(n_, np.nan)
    s_ = ((aci(P2[halka]) / (2 * np.pi) + 0.5) * n_).astype(int) % n_
    for j in np.unique(s_):
        yk[j] = np.quantile(P2[halka][s_ == j, 1], 0.85)
    var = ~np.isnan(yk)
    a_ = (np.arange(n_) + 0.5) / n_ * 2 * np.pi - np.pi
    yas = np.full(n_, gz - 0.085)  # boyun teni hiç görünmeyen yön (miğfer ensesi, uzun sakal): beden boynu başın içine kadar sürer
    yas[np.abs(a_) < 1.2] = gz - 0.118
    en = np.array([min((abs((j - k_ + n_ / 2) % n_ - n_ / 2) for k_ in np.where(var)[0]), default=99) for j in range(n_)])
    dolu = np.interp(np.arange(n_), np.where(var)[0], yk[var], period=n_) if var.any() else yas
    yk = np.where(en <= 5, dolu, yas)
    yk = np.convolve(np.r_[yk[-2:], yk, yk[:2]], np.ones(3) / 3, 'same')[2:-2] if not var.all() else yk
    by = np.interp(aci(B.P), a_, yk, period=2 * np.pi)
    dolgu = np.interp(aci(B.P), a_, (en > 5).astype(float), period=2 * np.pi)
    c, tW = B.P[B.T].mean(1), B.W[B.T].mean(1)
    ic = np.hypot(c[:, 0], c[:, 2] - nk[2])
    lv = ((c[:, 1] > nk[1] - 0.10 * olc) & (ic < 0.125 * olc)) | ((c[:, 1] > nk[1] - 0.17 * olc) & (np.abs(c[:, 0]) < 0.085 * olc) & (c[:, 2] > nk[2]))
    lv &= tW[:, [NO[a] for a in ('neck_01', 'head', 'spine_03', 'spine_02', 'clavicle_l', 'clavicle_r')]].sum(1) > 0.6
    h = B.P[:, 1] - by
    lv &= (h[B.T] < 0.012).any(1) & (c[:, 1] < gz - 0.08)
    kv, t = np.unique(B.T[lv], return_inverse=True)
    t = t.reshape(-1, 3)
    # dikişte levha sık olsun: kesimin üstü başın içine girerken altı yüzeyde kalır
    lp, ln, lw, t = bol(B.P[kv], Bn[kv], B.W[kv], t, np.abs(h[kv][t]).min(1) < 0.015, 0.010)
    by = np.interp(aci(lp), a_, yk, period=2 * np.pi)
    hl, dolgu = lp[:, 1] - by, np.interp(aci(lp), a_, (en > 5).astype(float), period=2 * np.pi)
    tut = (hl[t] < 0.012).any(1)
    k_, t = np.unique(t[tut], return_inverse=True)
    lp, ln, lw, hl, dolgu, t = lp[k_].copy(), birim(ln[k_]), lw[k_], hl[k_], dolgu[k_], t.reshape(-1, 3)
    lp -= ln * (0.0012 + np.clip(hl - 0.003, 0, 0.03) * 1.2 + dolgu * (0.028 if A.get('ortu') else 0.006))[:, None]
    # levhanın rengi: kesime yakın boyun teninin rengi, aşağı doğru yüzün ortalamasına döner
    ten = (np.abs(L - m0) * [0.6, 1.3, 1.3]).sum(1) < 26
    yakin = ten & (dr < 0.03) & (boyunda > 0.5)
    lin = lambda v: np.where(v / 255 <= 0.04045, v / 255 / 12.92, ((v / 255 + 0.055) / 1.055) ** 2.4)
    R = lin(ornekle(im, U))
    yt = np.median(R[yuz & ten], 0) if (yuz & ten).sum() > 5 else np.median(R[yuz], 0)
    def boyunRengi(X):
        if yakin.sum() <= 12:
            return np.tile(yt * 0.82, (len(X), 1))
        d_, i_ = cKDTree(P2[yakin]).query(X, k=min(40, int(yakin.sum())))
        g_ = np.exp(-((d_ - d_[:, :1]) / 0.03))
        c_ = np.einsum('nk,nkj->nj', g_ / g_.sum(1, keepdims=True), R[yakin][i_])
        q_ = yum(d_[:, 0], 0.01, 0.09)[:, None]
        isik = lambda v: np.maximum(v @ np.array([0.2126, 0.7152, 0.0722]), 1e-3)[..., None]
        c_ = c_ * np.maximum(1, 0.7 * isik(yt) / isik(c_))
        return c_ * (1 - q_) + (np.median(R[yakin], 0) * 0.6 + yt * 0.4) * q_

    rk, rb = boyunRengi(lp), boyunRengi(P2)
    # dikiş bandı ve boyunda kalan yaka lekesi boyun tenine döner
    leke = boyunda * (1 - yum(dr, 0.03, 0.05)) * yum((np.abs(L - lab(s_rgb(rb) * 255)) * [0.8, 1.3, 1.3]).sum(1), 16, 30)
    ort_ = np.clip(np.maximum((1 - yum(dr, 0.005, 0.02)) * boyunda, leke), 0, 1)
    # ağırlık: boyun teni bedenin ağırlığını, sakal, saç ve başlık yalnız başı izler
    Wb = np.einsum('nk,nkb->nb', g, B.W[bi[i]])
    bas = np.zeros(32)
    bas[NO['head']] = 1
    if A.get('ortu'):  # omza inen örtü
        q_ = yum(gz - 0.10 - P[:, 1], 0, 0.1)[:, None]
        W = bas * (1 - q_) + Wb * q_
    else:
        q_ = (yum(gz - 0.075 - P[:, 1], 0, 0.03) * (1 - yum(uzak, 0.022, 0.04)))[:, None]
        W = bas * (1 - q_) + Wb * q_
    tip = np.r_[np.zeros(len(T), int), np.ones(len(t.reshape(-1, 3)), int)]
    Y = dict(P=np.r_[P2, lp], N=np.r_[N2, ln], U=np.r_[U, np.zeros((len(lp), 2))], T=np.r_[T, t.reshape(-1, 3) + len(P)], W=np.r_[W, lw], tip=tip, renk=np.r_[rb, rk], ort=np.r_[ort_, np.ones(len(lp))], levha=np.r_[np.zeros(len(P)), np.ones(len(lp))])
    print('  halka', int(halka.sum()), 'açık yön', int((en > 5).sum()), 'baş üçgen', len(T), 'levha', int(tip.sum()), 'yüksek', np.round([np.nanmin(yk), np.nanmax(yk)], 3))
    return Y, yt


# ---- pişirme

SAY = dict(o=1000, u=340)
IRI = dict(yuz=1.35, diger=1.0, levha=0.42, o=0.42, u=0.3)


def s_rgb(v):
    v = np.clip(v, 0, 1)
    return np.where(v <= 0.0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - 0.055)


def onalti(v):
    return '#%02x%02x%02x' % tuple(int(round(x * 255)) for x in s_rgb(np.asarray(v)))


def bolge_ayir(ad, A, B, Y, im):
    """Üçgen başına 0 ten, 1 kıl, 2 başlık. Sınır renk ve kıvrım üstünden en küçük kesimle bulunur."""
    from ag import kes, komsuluk, olasilik
    from baslik import kat_agirligi

    s = Y['tip'] == 0
    P, T = Y['P'], Y['T'][s]
    c = P[T].mean(1)
    L = lab(yuz_rengi(im, Y['U'], T))
    gz, nk = B.goz, B.J[NO['neck_01']]
    n = birim(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]))
    al = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
    w = kaynakla(P)
    f1, f2, e = komsuluk(T, w)
    kon = np.zeros((w.max() + 1, 3))
    kon[w] = P
    uz = np.linalg.norm(kon[e[:, 0]] - kon[e[:, 1]], axis=1)
    fark = np.linalg.norm((L[f1] - L[f2]) * [0.6, 1.2, 1.2], axis=1)
    agir = (uz * (0.06 + np.exp(-((fark / 6) ** 2))) + kat_agirligi(P, T, f1, f2, uz)) * 0.025
    et = np.zeros(len(T), int)
    bas = np.zeros(len(T), bool)
    if A.get('baslik'):
        ust = A.get('kenar', 0.055)  # başlık kenarının göz üstündeki yaklaşık yeri (önde)
        kes_ = np.full(len(T), -1)
        kes_[c[:, 1] > gz + ust + 0.05] = 1
        yuz = (np.abs(c[:, 0]) < 0.05) & (c[:, 1] < gz + ust - 0.03) & (c[:, 2] > nk[2] + 0.06)
        kes_[yuz] = 0
        ornek = c[:, 1] > gz + ust + 0.035
        ten = yuz | ((c[:, 1] < gz - 0.03) & (L[:, 1] > 8))
        genis = (np.hypot(c[:, 0], c[:, 2] - nk[2] - 0.03) > 0.125) & (c[:, 1] > gz - 0.05)
        kes_[genis & ~yuz] = 1
        if A.get('metal'):  # miğfer metalliğinden tanınır
            mt = yuz_rengi(doku(ad, 'mr'), Y['U'], T)[:, 2] / 255
            kes_[mt > 0.55] = 1
            ten &= mt < 0.3
            ornek |= mt > 0.55
        if A.get('ortu'):
            kes_[((c[:, 2] < nk[2] - 0.01) | (c[:, 1] < nk[1] - 0.03)) & ~yuz] = 1
            kes_[(np.abs(c[:, 0]) < 0.06) & (c[:, 1] < gz + 0.01) & (c[:, 1] > gz - 0.1) & (c[:, 2] > nk[2] + 0.06)] = 0
            ornek = kes_ == 1
        o = olasilik(L, L[ornek], L[ten]) + (3 * (mt - 0.35) if A.get('metal') else 0) + np.clip((c[:, 1] - gz - ust + A.get('arkaPay', 0.07) * (c[:, 2] < nk[2] + 0.03)) / 0.04, -1, 1) * (0 if A.get('ortu') else 0.5)
        bas = kes(al, np.clip(o, -1.5, 1.5) * 4, kes_, f1, f2, agir) == 1
    # ten: yüzün orta rengi; kıl: ondan koyu ya da soluk
    o_ = (np.abs(c[:, 0]) < 0.045) & (c[:, 1] < gz - 0.02) & (c[:, 1] > gz - 0.05) & (c[:, 2] > nk[2] + 0.07)
    m0 = np.median(L[o_], 0)
    # pişmiş ışık yüzün bir yanını karartır: başvuru teni yana göre alınır
    yan = lambda i: (i * c[:, 0] > 0.022) & (i * c[:, 0] < 0.055) & (c[:, 1] < gz - 0.022) & (c[:, 1] > gz - 0.055) & (c[:, 2] > nk[2] + 0.06)
    ref = [np.median(L[yan(i)], 0) if yan(i).sum() > 4 else m0 for i in (-1, 1)]
    ref = [np.where(np.arange(3) == 0, np.minimum(q, m0 + 6), q) for q in ref]
    k_ = np.clip(n[:, 0] * 1.3, -1, 1)[:, None]
    u = (L - np.where(k_ < 0, m0 * (1 + k_) - ref[0] * k_, m0 * (1 - k_) + ref[1] * k_)) * [0.45, 1.0, 0.9]
    o = 1 - np.linalg.norm(np.where(u > 0, u * [0.8, 0.5, 0.6], u), axis=1) / A.get('tenEsik', 11)
    kil = kes(al, np.clip(-o, -1.5, 1.5) * 4, np.where(o_ | yan(-1) | yan(1), 0, -1), f1, f2, agir * 0.6) == 1
    et[kil] = 1
    et[bas] = 2
    return np.r_[et, np.zeros(int((~s).sum()), int)], m0


def kromaya(L, m, k):
    r = L.copy()
    f = np.clip(L[:, 0] / max(m[0], 1), 0.35, 1.3)[:, None]  # koyu yerde doygunluk da düşer
    r[:, 1:] = m[1:] * f + (L[:, 1:] - m[1:] * f) * k
    return r


def labdan(L):
    fy = (L[:, 0] + 16) / 116
    f = np.stack([fy + L[:, 1] / 500, fy, fy - L[:, 2] / 200], 1)
    x = np.where(f > 6 / 29, f**3, (f - 4 / 29) * 3 * (6 / 29) ** 2) * [0.95047, 1, 1.08883]
    return s_rgb(x @ np.array([[3.2404542, -1.5371385, -0.4985314], [-0.969266, 1.8760108, 0.041556], [0.0556434, -0.2040259, 1.0572252]]).T) * 255


def pisir_bas(ad, A, B, Y, im, boy=1536):
    import xatlas
    from scipy import ndimage as nd

    from ag import ornekle, tara
    from pisir import cati, turev, yakin_nokta

    P, N, U, T, W = (Y[k] for k in 'PNUTW')
    bol_, m0 = bolge_ayir(ad, A, B, Y, im)
    gz, nk = B.goz, B.J[NO['neck_01']]
    c = P[T].mean(1)
    yuz = (Y['tip'] == 0) & (np.abs(c[:, 0]) < 0.07) & (c[:, 2] > nk[2] + 0.045) & (c[:, 1] < gz + 0.06) & (c[:, 1] > gz - 0.13) & (bol_ < 2)
    # kaynaklı ağ: uzak düzeyler bundan iner
    w = kaynakla(P)
    say = np.bincount(w).astype(float)[:, None]
    ort = lambda X: np.stack([np.bincount(w, X[:, i]) for i in range(X.shape[1])], 1) / say
    kP, kN, kW, kl = ort(P), birim(ort(N)), ort(W), ort(Y['levha'][:, None])[:, 0]
    kT = w[T]
    sag = (kT[:, 0] != kT[:, 1]) & (kT[:, 1] != kT[:, 2]) & (kT[:, 0] != kT[:, 2])
    kT = kT[sag]
    grup = np.zeros((len(kP), 2))
    for j in (1, 2):
        np.maximum.at(grup[:, j - 1], kT.reshape(-1), np.repeat((bol_[sag] == j).astype(float), 3))
    K = f'{KB}/{ad}'
    os.makedirs(K, exist_ok=True)
    kP.astype(np.float32).tofile(f'{K}/a.iP'), kT.astype(np.uint32).tofile(f'{K}/a.iT'), np.concatenate([kN, grup], 1).astype(np.float32).tofile(f'{K}/a.iA')
    ag_ = [(kT[yuz[sag]], IRI['yuz'], 'y'), (kT[~yuz[sag] & (Y['tip'][sag] == 0)], IRI['diger'], 'y'), (kT[Y['tip'][sag] == 1], IRI['levha'], 'y')]
    for d in 'ou':
        print(subprocess.run(['node', f'{BURA}/indir.mjs', f'{K}/a', str(SAY[d]), '.12,.12,.12,.2,.2'], capture_output=True, text=True, check=True).stdout.rstrip())
        ag_.append((np.fromfile(f'{K}/a.iS', np.uint32).reshape(-1, 3).astype(int), IRI[d], d))
    at = xatlas.Atlas()
    for t, o, _ in ag_:
        k, j = np.unique(t, return_inverse=True)
        at.add_mesh((kP[k] * o).astype(np.float32), j.reshape(-1, 3).astype(np.uint32), kN[k].astype(np.float32))
    co, po = xatlas.ChartOptions(), xatlas.PackOptions()
    co.max_cost, co.max_iterations, co.normal_seam_weight = 8.0, 4, 1.0
    po.resolution, po.padding, po.bilinear, po.bruteForce = boy, 6, True, False
    at.generate(co, po)
    vm, U2, T2, dz, nv = [], [], [], [], 0
    for i, (t, o, d) in enumerate(ag_):
        k = np.unique(t)
        v_, t_, u_ = at[i]
        vm.append(k[v_.astype(int)]), U2.append(u_.astype(float)), T2.append(t_.astype(int) + nv), dz.append(np.full(len(t_), 'you'.index(d)))
        nv += len(v_)
    vm, U2, T2, dz = (np.concatenate(v) for v in (vm, U2, T2, dz))
    P2, N2, W2 = kP[vm], kN[vm], kW[vm]
    print('  atlas', at.width, at.height, 'sayfa', at.atlas_count, 'ada', at.chart_count, 'doluluk', round(float(at.utilization), 2), 'üçgen', [int((dz == i).sum()) for i in range(3)])
    no, bar = tara(U2, T2, boy)
    Yy, Xx = np.where(no >= 0)
    f, b = no[Yy, Xx], np.clip(bar[Yy, Xx].astype(float), 0, 1)
    b /= b.sum(1, keepdims=True)
    p, n = np.einsum('nk,nkj->nj', b, P2[T2[f]]), birim(np.einsum('nk,nkj->nj', b, N2[T2[f]]))
    a_, b_, c_ = P[T].transpose(1, 0, 2)
    fn = birim(np.cross(b_ - a_, c_ - a_))
    fny = birim(np.cross(P2[T2[:, 1]] - P2[T2[:, 0]], P2[T2[:, 2]] - P2[T2[:, 0]]))
    orn, sahip = [], []
    kenar = np.sqrt(np.maximum(((b_ - a_) ** 2).sum(1), np.maximum(((c_ - b_) ** 2).sum(1), ((a_ - c_) ** 2).sum(1))))
    for m in range(1, 9):
        s = np.where(np.ceil(np.clip(kenar / 0.005, 1, 8)) == m)[0]
        for i in range(m):
            for j in range(m - i):
                g = np.array([(i + 1 / 3) / m, (j + 1 / 3) / m])
                orn.append(a_[s] * (1 - g.sum()) + b_[s] * g[0] + c_[s] * g[1]), sahip.append(s)
    orn, sahip = np.concatenate(orn), np.concatenate(sahip)
    agac = cKDTree(orn)
    yf, yb = np.zeros(len(p), int), np.zeros((len(p), 3))
    for s in range(0, len(p), 200_000):
        q = slice(s, s + 200_000)
        j = sahip[agac.query(p[q], k=7, workers=1)[1]]
        iyi = np.full(len(j), np.inf)
        for i in range(7):
            t = j[:, i]
            e = yakin_nokta(p[q], a_[t], b_[t], c_[t])
            d = ((a_[t] * e[:, :1] + b_[t] * e[:, 1:2] + c_[t] * e[:, 2:] - p[q]) ** 2).sum(1) + 4e-4 * np.maximum(0.35 - (fn[t] * fny[f[q]]).sum(1), 0) ** 2
            g = d < iyi
            iyi[g] = d[g]
            yf[s + np.where(g)[0]], yb[s + np.where(g)[0]] = t[g], e[g]
    # renk, pürüz, metal
    lv = Y['tip'][yf] == 1
    yu = np.einsum('nk,nkj->nj', yb, U[T[yf]])
    lin = lambda v: np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    renk = lin(ornekle(im, yu) / 255)
    ot = np.einsum('nk,nk->n', yb, Y['ort'][T[yf]])[:, None]
    renk = renk * (1 - ot) + np.einsum('nk,nkj->nj', yb, Y['renk'][T[yf]]) * ot
    mr = ornekle(doku(ad, 'mr'), yu) / 255
    pr, me = mr[:, 1], mr[:, 2]
    dolu = np.zeros((boy, boy), bool)
    dolu[Yy, Xx] = True
    ij = nd.distance_transform_edt(~dolu, return_distances=False, return_indices=True)
    yay = lambda v, s_=0: (lambda o: nd.gaussian_filter(o, (s_, s_) + (0,) * (o.ndim - 2)) if s_ else o)((lambda o: o[ij[0], ij[1]])(koy(v)))

    def koy(v):
        o = np.zeros((boy, boy) + v.shape[1:])
        o[Yy, Xx] = v
        return o

    bm = np.stack([(bol_[yf] == j) for j in (2, 0, 1)], 1).astype(float)  # R başlık, G ten, B kıl
    BM = yay(bm, 2.2)
    bm = BM[Yy, Xx]
    # pişmiş yan gölge: yüzün iki yanının geniş ölçekli ışığı birbirine yaklaşır
    sb = np.where(Y['tip'][sahip] == 0)[0][:: 3]
    op = orn[sb]
    ol_ = np.log(np.maximum(lin(ornekle(im, U[T[sahip[sb]]].mean(1)) / 255) @ [0.2126, 0.7152, 0.0722], 1e-3))
    ok_ = op[:, 1] > gz - 0.16
    ya = cKDTree(op[ok_])
    def genisIsik(X):
        d_, i_ = ya.query(X, k=40, distance_upper_bound=0.06)
        g_ = np.where(np.isfinite(d_), np.exp(-((np.minimum(d_, 1) / 0.022) ** 2)), 0) + 1e-9
        return (g_ * np.r_[ol_[ok_], np.median(ol_)][np.minimum(i_, ok_.sum())]).sum(1) / g_.sum(1)
    den = np.clip((genisIsik(kP * [-1, 1, 1]) - genisIsik(kP)) * 0.5 * A.get('denge', 0.85), -0.45, 0.45)
    den = den * yum(kP[:, 2] - nk[2], -0.03, 0.03) * yum(kP[:, 1], gz - 0.14, gz - 0.11)
    dd, di = cKDTree(kP).query(p, k=4)
    gg = 1 / (dd + 1e-3)
    renk = renk * np.exp((den[di] * gg).sum(1) / gg.sum(1) * (1 - 0.6 * bm[:, 0]))[:, None]
    # tende pişmiş allık ve gölge rengi: doygunluk ve ton yüzün ortasına yaklaşır, açıklık ayrıntısı kalır
    Lt = lab(s_rgb(renk) * 255)
    dudak = (np.abs(p[:, 0]) < 0.032) & (np.abs(p[:, 1] - gz + 0.073) < 0.012)
    oran = (kromaya(Lt, m0, 0.45) - Lt) * (bm[:, 1] * np.where(dudak, 0.3, 1))[:, None]
    renk = lin(np.clip(labdan(Lt + oran), 0, 255) / 255)
    # tende pişmiş parlama: açık ve soluk leke yüzün rengine iner
    Lt = lab(s_rgb(renk) * 255)
    genis = lambda v: nd.zoom(nd.gaussian_filter(yay(v)[2::4, 2::4], (5, 5, 0)), (4, 4, 1), order=0)[Yy, Xx]  # geniş bulanıklık dörtte bir boyda
    gen = genis(Lt)
    acik = np.clip((Lt[:, 0] - np.minimum(gen[:, 0], m0[0] + 8) - 7) / 12, 0, 1) * np.clip((m0[1] + 3 - Lt[:, 1]) / 8, 0, 1) * (bm[:, 1] > 0.5) * (1 - A.get('parlak', 0))
    gr = np.einsum('ij,j->i', renk, [0.2126, 0.7152, 0.0722])
    gL = lin(genis(s_rgb(renk)))
    hedef = gL * (np.clip(gr / np.maximum(gL @ [0.2126, 0.7152, 0.0722], 1e-4), 0, 1.12))[:, None]
    renk = renk * (1 - acik[:, None]) + hedef * acik[:, None]
    metal = np.where(bm[:, 0] > 0.5, me, 0) * (1 if A.get('metal') else 0)
    pr = np.where(bm[:, 1] > 0.5, np.clip(pr, 0.5, 0.78), np.where(bm[:, 2] > 0.5, np.clip(pr, 0.62, 0.9), np.where(metal > 0.4, np.clip(pr, 0.3, 0.8), np.clip(pr, 0.72, 0.95))))
    # örtülme: çok basit, oyuklar (köşe normalinin iç bükeyliği) yerine bedenin yaka altı
    ao = np.ones(len(p))
    ao[lv] = np.clip(1 - (nk[1] - 0.03 - p[lv][:, 1]) / 0.16, 0.45, 1)
    # normal
    nt = ornekle(doku(ad, 'normal'), yu) / 127.5 - 1
    gu, gv = turev(P, U, T)
    hn = birim(np.einsum('nk,nkj->nj', yb, N[T[yf]]))
    hn = np.where((hn * fn[yf]).sum(1, keepdims=True) < 0, fn[yf], hn)
    t1, t2 = cati(hn, gu[yf], gv[yf])
    on = birim(t1 * nt[:, :1] + t2 * nt[:, 1:2] + hn * np.maximum(nt[:, 2:], 0.05))
    on = birim(on * (1 - ot) + hn * ot)
    gu, gv = turev(P2, U2, T2)
    t1, t2 = cati(n, gu[f], gv[f])
    a11, a12, a22 = (t1 * t1).sum(1), (t1 * t2).sum(1), (t2 * t2).sum(1)
    r1, r2 = (on * t1).sum(1), (on * t2).sum(1)
    d = np.maximum(a11 * a22 - a12 * a12, 1e-9)
    tn = birim(np.stack([(a22 * r1 - a12 * r2) / d, (a11 * r2 - a12 * r1) / d, np.maximum((on * n).sum(1), 0.12)], 1))
    from PIL import Image

    kucult = lambda v, k: np.stack([np.asarray(Image.fromarray(v[..., i].astype(np.float32), 'F').resize((2048 // k, 2048 // k), Image.BOX)) for i in range(v.shape[2])], -1).astype(float)
    kaydet = lambda v, u_: Image.fromarray(np.clip(np.round(v * 255), 0, 255).astype(np.uint8)).save(f'{K}/{u_}.png')
    kaydet(s_rgb(kucult(yay(renk), 2)), 'renk')
    nn = kucult(yay(tn), 2)
    kaydet(birim(nn) * 0.5 + 0.5, 'normal')
    kaydet(kucult(yay(np.stack([pr, metal, ao], 1)), 4), 'maske')
    kaydet(kucult(BM, 4), 'bolge')
    alan = lambda m: np.average(renk[m], axis=0) if m.sum() > 500 else None
    ust = dz[f] == 0
    r0 = {'1': alan(ust & (bm[:, 0] > 0.9)), '2': alan(ust & (bm[:, 1] > 0.9) & ~lv & (np.abs(p[:, 0]) < 0.06) & (p[:, 1] > gz - 0.09) & (p[:, 1] < gz + 0.03) & (p[:, 2] > nk[2] + 0.06)), '3': alan(ust & (bm[:, 2] > 0.9))}
    lev = kl[vm] > 0.5
    return dict(P=P2, N=N2, U=U2, T=T2, W=W2, dz=dz, levha=lev, renk0={k: onalti(v) for k, v in r0.items() if v is not None})


YAY = f'{BURA}/../../../public/tarih/sahne/insan'


def w67(W):
    """32 kemikli ağırlık motorun ilk 32 numarasıyla aynıdır → en ağır dört."""
    i = np.argsort(-W, 1)[:, :4]
    v = np.take_along_axis(W, i, 1)
    v = np.where(v < 0.01, 0, v)
    v = np.floor(v / v.sum(1, keepdims=True) * 255).astype(int)
    v[:, 0] += 255 - v.sum(1)
    return np.where(v > 0, i, 0).astype(np.uint8), v.astype(np.uint8)


def paket(parcalar, malzeme, K, cikti):
    ham, par = b'', []
    for dug, mal, P, N, U, W, B_, T in parcalar:
        v, t = np.unique(T, return_inverse=True)
        k, a = W if isinstance(W, tuple) else w67(W)
        b = np.zeros((len(v), 4), np.uint8)
        b[:, 0] = B_[v]
        f = lambda q: np.ascontiguousarray(q, np.float32).tobytes()
        ham += f(P[v]) + f(N[v]) + f(U[v]) + k[v].tobytes() + a[v].tobytes() + b.tobytes() + t.astype(np.uint32).tobytes()
        par.append(dict(dugum=dug, malzeme=mal, n=len(v), t=len(T)))
    os.makedirs(K, exist_ok=True)
    json.dump(dict(malzeme=malzeme, parca=par), open(K + '/parca.json', 'w'))
    open(K + '/parca.bin', 'wb').write(ham)
    print(' ', subprocess.run(['node', f'{BURA}/bas/yaz.mjs', K, cikti], check=True, capture_output=True, text=True).stdout.strip())


def kur(ad):
    A = ayar(ad)
    B = Beden(A['sinif'])
    Y, yt = boyun_tak(*baskes(ad, A, B), A, B)
    im = doku(ad, 'renk')
    r = pisir_bas(ad, A, B, Y, im)
    id_, K = f'k-{ad}', f'{KB}/{ad}'
    mal = dict(yuz=dict(renk=[1, 1, 1], puruz=0.6, metal=0, ikiyuz=True, tur='yuz', doku=f'{id_}-renk', normal=f'{id_}-normal', maske=f'{id_}-maske', bolge=f'{id_}-bolge'))
    paket([(d, 'yuz', r['P'], r['N'], r['U'], r['W'], r['levha'] * 3, r['T'][r['dz'] == i]) for i, d in enumerate('you')], mal, K, f'{YAY}/bas/{id_}.glb')
    L = [dict(girdi=f'{K}/{a}.png', cikti=f'{YAY}/doku/{id_}-{a}.ktx2', tur=t, boy=s, **({'kalite': q} if q else {})) for a, t, s, q in (('renk', 'renk', 1024, 215), ('normal', 'normal', 1024, 200), ('maske', 'duz', 512, 130), ('bolge', 'bolge', 256, 0))]
    json.dump(L, open(f'{K}/doku.json', 'w'))
    o = subprocess.run(['node', f'{BURA}/bas/dokular.mjs', f'{K}/doku.json'], check=True, capture_output=True, text=True).stdout.strip().split('\n')[-1]
    print(' ', o)
    j = dict(id=id_, sinif=A['sinif'], yas=A['yas'], kaynak=ad, el='el-kadin' if A['sinif'] == 'kadin' else 'el-erkek', baslikli=True, baslik=A.get('baslik'), ten0=r['renk0'].get('2', onalti(yt)), renk0=r['renk0'], goz=round(B.goz, 4), alin=round(B.alin, 4), tepe=round(float(r['P'][:, 1].max()), 4), basEn=round(B.basEn, 4), basBoy=round(B.basBoy, 4), basOrta=round(B.basOrta, 4))
    json.dump(j, open(f'{YAY}/bas/{id_}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(ad, 'bitti', r['renk0'], flush=True)


def el(_):
    """Ortak eller: MakeHuman başının dosyasından yalnız el (ve kol) adaları."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components

    for sinif, kay in (('erkek', 'b-e01'), ('kadin', 'b-k01')):
        for ek in ('', '+kol'):
            K = f'{ARA}/../bas/ara/{kay}{ek}'
            b, ham, o, par = json.load(open(f'{K}/parca.json')), open(f'{K}/parca.bin', 'rb').read(), 0, []
            for q in b['parca']:
                n, t = q['n'], q['t']
                al = lambda ty, s: np.frombuffer(ham, ty, s, o)
                P = al(np.float32, n * 3).reshape(-1, 3); o += n * 12
                N = al(np.float32, n * 3).reshape(-1, 3); o += n * 12
                U = al(np.float32, n * 2).reshape(-1, 2); o += n * 8
                k = al(np.uint8, n * 4).reshape(-1, 4); o += n * 4
                a = al(np.uint8, n * 4).reshape(-1, 4); o += n * 4
                o += n * 4
                T = al(np.uint32, t * 3).reshape(-1, 3).astype(int); o += t * 12
                if q['malzeme'] != 'ten':
                    continue
                _, c = connected_components(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(n, n)), directed=False)
                kol = (np.isin(k, [7, 8, 9, 11, 12, 13, *range(32, 62)]) * a.astype(int)).sum(1)
                oran = np.bincount(c, kol) / np.maximum(np.bincount(c, minlength=c.max() + 1) * 255, 1)
                s = oran[c[T[:, 0]]] > 0.5
                par.append((q['dugum'], 'ten', P, N, U, (k, a), np.zeros(n), T[s]))
            id_ = f'el-{sinif}{ek}'
            paket(par, dict(ten=b['malzeme']['ten']), f'{KB}/{id_}', f'{YAY}/bas/{id_}.glb')
            j = json.load(open(f'{YAY}/bas/{kay}{ek}.json'))
            json.dump({**{q: j[q] for q in ('sinif', 'ten0', 'goz', 'alin', 'tepe')}, 'id': id_, 'kol': bool(ek)}, open(f'{YAY}/bas/{id_}.json', 'w'), separators=(',', ':'))
            print(id_, [(p_[0], len(p_[-1])) for p_ in par])


if __name__ == '__main__':
    for ad in sys.argv[2:] or ['el']:
        {'hizala': hizala, 'kur': kur, 'el': el}[sys.argv[1]](ad)
