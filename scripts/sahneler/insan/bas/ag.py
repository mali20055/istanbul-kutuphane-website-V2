"""Baş parçasının ağı: baş + boyun + iki el (ve '+kol'), sınıfın bedenine oturtulmuş; atlas UV'si, göz küreleri, kirpik şeridi.
Atlas (1024): üst 655 satır baş (yüz ve kulaklar %45), alt şerit el (iki ele ortak, aynalı), boyun, kol (ortak), göz (ortak)."""
import numpy as np

from beden import B53, IX, agirliklar, eklemler, grup, hizala, kur, yuz_eklem, yuz_tasi
from yol import GOVDE, GOVDE_N, IS, NO67, SINIF, YUZ, birim, ss, taban

KANON = np.load(GOVDE + '/ara/kanon.npy')  # yüz bölgelerinin tarif edildiği ortak baş: x, y (ön eksi), z yukarı
AT = 1024
_ada = None


def adalar():
    """Deri yüzlerinin UV adası: 0 baş, 1 ağız içi, 2 gövde, 3/6 göz yuvası, 4 sağ el, 7 sol el, 5/8 ayak"""
    global _ada
    if _ada is None:
        import scipy.sparse as sp
        from scipy.sparse.csgraph import connected_components as cc
        t = taban()
        sec = [i for i, g in enumerate(t['G']) if g == 'body']
        F = np.array([t['F'][i] for i in sec])
        FT = np.array([t['FT'][i] for i in sec])
        e = np.concatenate([FT[:, [i, (i + 1) % 4]] for i in range(4)])
        n = len(t['VT'])
        _, l = cc(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)
        _ada = F, FT, l[FT[:, 0]], t['VT']
    return _ada


def _par(x, a, b):
    return np.interp(x, a, b)


def atlas_uv(ada, u, v):
    """MakeHuman UV'si → atlas pikseli (x sağa, y aşağı). Baş dik durur; saçlı deri ve ense sıkıştırılır."""
    x, y = np.zeros_like(u), np.zeros_like(u)
    m = (ada == 0) | (ada == 1)
    X = _par(v - 0.4835, [-0.336, -0.175, 0.175, 0.336], [1020, 900, 124, 4])
    Y = _par(u, [0.640, 0.745, 0.985, 0.995], [4, 70, 640, 652])
    x[m], y[m] = X[m], Y[m]
    # ağız içinin ilk halkası: koyu, küçük yama
    m = ada == 1
    x[m], y[m] = (900 + (u[m] - 0.758) * 700), (870 + (v[m] - 0.012) * 700)
    m = (ada == 3) | (ada == 6)
    x[m], y[m] = 900 + np.where(ada[m] == 3, u[m] - 0.012, u[m] - 0.086) * 900, 960 + (v[m] - 0.547) * 660
    for a in (4, 7):
        m = ada == a
        w = u[m] if a == 7 else 1.12441 - u[m]
        x[m], y[m] = 6 + (w - 0.570) * 1900, 1018 - (v[m] - 0.011) * 1900
    # boyun (gövde adasının boyun çevresi) ve kol (aynalı)
    m = ada == 2
    x[m], y[m] = 400 + (u[m] - 0.185) * 1230, 664 + (0.974 - v[m]) * 880
    k = ada == 20
    w = np.minimum(u[k], 0.76106 - u[k])
    x[k], y[k] = 400 + (w - 0.005) * 1900, 894.9 + (0.882 - v[k]) * 798
    return x, y


def kisi_koseleri(sinif, ham):
    """Sınıf bedeninin köşeleri; baş (çene hizasından yukarısı) kişinin kendisi, boyunda karışır"""
    b = kur(sinif)
    W, Y = b['W'], b['Y']
    h = hizala(ham, SINIF[sinif], W)
    kay = b['J'][IX('head')] - h['J'][IX('head')]
    P = h['P'] + kay
    z, y = KANON[:GOVDE_N, 2], KANON[:GOVDE_N, 1]
    # boyunda öne doğru alçalan geçiş: çene altı kişinin, boyun dibi sınıfın
    m = ss(1.452, 1.512, z - 0.25 * np.clip(y + 0.03, -0.1, 0.1) * 0 + 0.0)[:, None]
    m = np.where((np.abs(KANON[:GOVDE_N, 0]) < 0.14)[:, None], m, 0)
    yz = {a: yuz_tasi(h, W, ham, p) + kay for a, p in yuz_eklem(ham).items()}
    goz = {s: yuz_tasi(h, W, ham, ham[grup(f'helper-{s}-eye')]) + kay for s in 'lr'}
    kirpik = {s: yuz_tasi(h, W, ham, ham[grup(f'helper-{s}-eyelashes-1')]) + kay for s in 'lr'}
    return dict(b, P=b['P'] * (1 - m) + P * m, yuzJ=yz, goz=goz, kirpik=kirpik, pay=m[:, 0])


def agiz_kapat(P):
    """Dudak arasındaki açıklığı kapatır: birleşme çizgisinin iki yanı ortada buluşur, etkisi 9 mm'de söner"""
    F, _, ada, _ = adalar()
    s = np.array(sorted(set(F[ada == 0].ravel()) & set(F[ada == 1].ravel())))
    k = KANON[s]
    cz = lambda x: np.interp(np.abs(x), [0, 0.015, 0.0205, 0.025], [1.5687, 1.5683, 1.5670, 1.5665])
    orta = cz(k[:, 0])
    u, a = s[k[:, 2] >= orta], s[k[:, 2] < orta]
    x = np.linspace(-0.024, 0.024, 13)
    sr = lambda i: np.interp(x, np.sort(KANON[i, 0]), P[i, 1][np.argsort(KANON[i, 0])])
    ara = np.maximum(sr(u) - sr(a), 0) + 0.0003
    K = KANON[:GOVDE_N]
    m = (np.abs(K[:, 0]) < 0.03) & (K[:, 1] < -0.10) & (np.abs(K[:, 2] - cz(K[:, 0])) < 0.02)
    g = np.interp(K[m, 0], x, ara)
    e = K[m, 2] - cz(K[m, 0])
    d = np.abs(e)
    yon = np.where(e >= 0, -0.5, 0.5)
    P = P.copy()
    P[m, 1] += yon * g * (1 - ss(0.002, 0.011, d)) * (1 - ss(0.024, 0.03, np.abs(K[m, 0])))
    return P


def normaller(P, F):
    """Dörtgen ağın yumuşak köşe normalleri (alan ağırlıklı)"""
    N = np.zeros_like(P)
    for i in range(4):
        n = np.cross(P[F[:, (i + 1) % 4]] - P[F[:, i]], P[F[:, (i + 3) % 4]] - P[F[:, i]])
        np.add.at(N, F[:, i], n)
    return birim(N)


def kure(Q):
    """Noktalara en iyi küre: merkez, yarıçap"""
    A = np.c_[2 * Q, np.ones(len(Q))]
    x = np.linalg.lstsq(A, (Q**2).sum(1), rcond=None)[0]
    return x[:3], float(np.sqrt(x[3] + x[:3] @ x[:3]))


def goz_agi(c, r, yan, disari=0.06):
    """Öne bakan göz küresi kapağı; saydam tabaka (kornea) hafif öne çıkar. UV: önden düz izdüşüm."""
    HL, D = 9, 18
    th = np.array([0, 0.16, 0.30, 0.42, 0.50, 0.62, 0.85, 1.15, 1.5])
    P, N, U = [], [], []
    for i, t in enumerate(th):
        n = 1 if i == 0 else D
        for j in range(n):
            f = 2 * np.pi * j / D
            d = np.array([np.sin(t) * np.cos(f), np.sin(t) * np.sin(f), np.cos(t)])
            kb = 0.085 * np.clip(1 - (t / 0.47) ** 2, 0, 1)
            P.append(d * r * (1 + kb))
            n_ = birim(d + np.array([d[0], d[1], 0]) * (0.55 if t < 0.45 else 0))
            N.append(n_)
            U.append([np.cos(f) * t, np.sin(f) * t])
    a = disari * yan
    R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    P, N, U = np.array(P) @ R.T + c, np.array(N) @ R.T, np.array(U)
    T = [[0, 1 + j, 1 + (j + 1) % D] for j in range(D)]
    for i in range(1, HL - 1):
        a, b = 1 + (i - 1) * D, 1 + i * D
        for j in range(D):
            k = (j + 1) % D
            T += [[a + j, b + j, b + k], [a + j, b + k, a + k]]
    # göz yaması: yarıçap 1,5 rad → 62 piksel; merkez (956, 800)
    px = np.stack([956 + U[:, 0] / 1.5 * 62 * yan, 800 - U[:, 1] / 1.5 * 62], 1)
    return P, N, px, np.array(T)


def kur_ag(sinif, ham, kol=False):
    """Bütün ayrıntısıyla (taban ağ) parça: köşe başına P, N, piksel UV, W (67), kanon, bölge"""
    k = kisi_koseleri(sinif, ham)
    F, FT, ada, VT = adalar()
    P = agiz_kapat(k['P'])
    N = normaller(P, F)
    J, W = k['J'], k['W']
    c, kc = P[F].mean(1), KANON[F].mean(1)
    nk = J[IX('neck_01')]
    olc = SINIF[sinif] / 1.72
    ic = np.linalg.norm(c[:, [0, 2]] - [0, nk[2] - 0.0], axis=1)
    boyun = (ada == 2) & (c[:, 1] > nk[1] - 0.10 * olc) & (ic < 0.125 * olc)
    boyun |= (ada == 2) & (c[:, 1] > nk[1] - 0.17 * olc) & (np.abs(c[:, 0]) < 0.085 * olc) & (c[:, 2] > nk[2])
    sec = (ada == 0) | boyun | (ada == 4) | (ada == 7)
    # dudak ve göz kapağı kenarının içe dönen ilk halkaları kalır
    sec |= (ada == 1) & (kc[:, 1] < -0.128)
    sec |= ((ada == 3) | (ada == 6)) & (kc[:, 1] < -0.117)
    bilek = np.zeros(len(F), bool)
    kolW = W[F].mean(1)[:, [IX(a + s) for a in ('upperarm_', 'lowerarm_') for s in 'lr']].sum(1)
    for s in 'lr':
        e, w = J[IX('lowerarm_' + s)], J[IX('hand_' + s)]
        q = (c - w) @ birim(w - e)
        bilek |= (ada == 2) & (np.linalg.norm(c - w, axis=1) < 0.16) & (q > -0.075 * olc)
    if kol:
        bilek |= (ada == 2) & (kolW > 0.5)
    ada2 = np.where(bilek & (ada == 2), 20, ada)
    sec |= bilek
    F, FT, ada2 = F[sec], FT[sec], ada2[sec]
    u, v = VT[FT][..., 0], VT[FT][..., 1]
    X, Y = np.zeros(FT.shape), np.zeros(FT.shape)
    for i in range(4):
        X[:, i], Y[:, i] = atlas_uv(ada2, u[:, i], v[:, i])
    # (köşe, UV, ada) tekilleri
    an = np.stack([F.ravel(), np.round(X.ravel() * 16).astype(int), np.round(Y.ravel() * 16).astype(int), np.repeat(ada2, 4)], 1)
    tek, ilk, ters = np.unique(an, axis=0, return_index=True, return_inverse=True)
    ters = ters.reshape(-1, 4)
    vi = tek[:, 0]
    W67 = np.zeros((GOVDE_N, 67))
    for i, b in enumerate(B53):
        if b != 'Root':
            W67[:, NO67.index(b)] = W[:, i]
    for i, b in enumerate(YUZ):
        W67[:, NO67.index(b)] = k['Y'][:, i]
        W67[:, NO67.index('head')] -= k['Y'][:, i]
    T = np.concatenate([ters[:, [0, 1, 2]], ters[:, [0, 2, 3]]])
    d = dict(P=P[vi], N=N[vi], X=np.stack([X.ravel()[ilk], Y.ravel()[ilk]], 1), W=np.clip(W67[vi], 0, 1), K=KANON[vi], ada=tek[:, 3], T=T, kose=vi, MU=VT[FT.ravel()[ilk]])
    # gözler
    gozler = []
    for s, yan in (('l', 1), ('r', -1)):
        m, r = kure(k['goz'][s])
        p, n, px, t = goz_agi(m, r, yan)
        gozler.append((m, r))
        w = np.zeros((len(p), 67))
        w[:, NO67.index('eye_' + s)] = 1
        o = len(d['P'])
        for a, x in (('P', p), ('N', n), ('X', px), ('W', w), ('K', np.tile([9.0, 9, 9], (len(p), 1))), ('ada', np.full(len(p), 30)), ('kose', np.full(len(p), -1)), ('MU', np.zeros((len(p), 2)))):
            d[a] = np.concatenate([d[a], x])
        d['T'] = np.concatenate([d['T'], t + o])
    d.update(yuzJ={**k['yuzJ'], 'eye_l': gozler[0][0], 'eye_r': gozler[1][0]}, gozler=gozler, J=J, beden=P, bedenF=adalar()[0], bedenN=N, kirpik=k['kirpik'], sinif=sinif)
    return d


if __name__ == '__main__':
    import sys

    from PIL import Image, ImageDraw

    from bak import ciz, levha

    ad = sys.argv[1]
    d = kur_ag(ad, np.load(f'{IS}/ham/{ad}.npz')['P'], kol=True)
    print({a: (len(d['T'][(d['ada'][d['T'][:, 0]] == a)])) for a in np.unique(d['ada'])}, 'köşe', len(d['P']))
    im = Image.new('RGB', (AT, AT), (20, 20, 20))
    dr = ImageDraw.Draw(im)
    for t in d['T']:
        dr.polygon([tuple(x) for x in d['X'][t]], outline=(90 + 40 * (d['ada'][t[0]] % 4), 200, 160))
    im.save(IS + '/kare/atlas.png')
    g = d['gozler']
    rk = np.where((d['ada'][d['T'][:, 0]] == 30)[:, None], [250, 250, 250], [205, 165, 140])
    levha([ciz(d['P'], d['T'], yon=y, olcek=2100, w=500, h=640, orta=(0, d['J'][IX('head')][1] + 0.02, 0.05), rk=rk) for y in (0, -0.7, -1.57)], 3, IS + '/kare/ag.jpg')
