"""Başlıklar: sarık, örtü, miğfer, takke, fes. Özgün modelden baş kesilir, başlık sınıfın kafasına oturtulur.
Örtü bir giysinin parçasıdır: kat çizgisinden (içbükey kenarlar) ayrılır, `dikis` iki yandan da aynı kesimi verir."""
import json

import numpy as np
from scipy.spatial import cKDTree

import boya
import kenar
from ag import *
from uydur import NO, Beden, ters, uydur, yum


def kat_agirligi(P, T, f1, f2, uz):
    """İçbükey (kumaşın katlandığı) kenarlar ucuz, düz ve dışbükey kenarlar pahalı."""
    f = birim(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]))
    c = P[T].mean(1)
    d = birim(c[f2] - c[f1])
    ic = (f[f1] * d).sum(1) - (f[f2] * d).sum(1)
    return uz * (0.08 + np.exp(-np.clip(ic, -0.2, 2) * 5))


def dikis(P, T, A):
    """Örtü (1) ile omuz şalı (0) arasındaki kat boyunca yüz etiketi. A['dikis']: {z: y} ön çizgi ve arka çukur."""
    w = kaynakla(P)
    c = P[T].mean(1)
    al = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
    f1, f2, e = komsuluk(T, w)
    kon = np.zeros((w.max() + 1, 3))
    kon[w] = P
    uz = np.linalg.norm(kon[e[:, 0]] - kon[e[:, 1]], axis=1)
    D = A['dikis']
    y = np.interp(c[:, 2], *np.array(D['yan']).T)
    arka = 1.47 - D['cukur'] * (1 - np.clip(np.abs(c[:, 0]) / D['en'], 0, 1) ** 2)
    y = np.where(c[:, 2] < D['arkaZ'], np.minimum(y, arka), y)
    s = c[:, 1] - y
    r = np.hypot(c[:, 0], c[:, 2] - A['boyun'][1])
    kesin = np.full(len(T), -1)
    kesin[(s > 0.03) & (r < 0.2)] = 1
    kesin[(s < -0.03) | (r > 0.2) | ((r > 0.15) & (c[:, 1] < 1.53))] = 0
    return kes(al, np.clip(s / 0.02, -1, 1) * 1.0, kesin, f1, f2, kat_agirligi(P, T, f1, f2, uz) * 0.05)


def kenar_yuk(A, c):
    """Başlık kenarının yüksekliği, baş çevresindeki açıya göre (ön, yan, arka)."""
    x, z = A.get('merkez', A['boyun'])
    a = np.arctan2(np.abs(c[:, 0] - x), c[:, 2] - z)
    K = A['kenar']
    return np.interp(a, [0, 0.5, np.pi / 2, 2.4, np.pi], [K['on'], K.get('onyan', K['on'] * 0.75 + K['yan'] * 0.25), K['yan'], K.get('arkayan', (K['yan'] + K['arka']) / 2), K['arka']])


def aynala(P, N, U, T, x0):
    """x > x0 yarısını tutar, öbür yarıya aynasını koyar (bir yanı kaynakta yırtık miğfer)."""
    d = P[:, 0] - x0
    d = np.where(np.abs(d) < 1e-5, 0, d)
    V = [np.concatenate([P, N, U], 1)]
    say, F = len(P), [T[(d[T] >= 0).all(1)]]
    for t in T[(d[T] > 0).any(1) & (d[T] < 0).any(1)]:
        cok = []
        for j in range(3):
            a, b = t[j], t[(j + 1) % 3]
            if d[a] >= 0:
                cok.append(a)
            if d[a] * d[b] < 0:
                s = d[a] / (d[a] - d[b])
                V.append((V[0][a] * (1 - s) + V[0][b] * s)[None])
                cok.append(say)
                say += 1
        F.append(np.array([[cok[0], cok[i], cok[i + 1]] for i in range(1, len(cok) - 1)]))
    V, F = np.concatenate(V), np.concatenate(F)
    k = np.zeros(len(V), bool)
    k[F] = True
    V[k & (np.abs(V[:, 0] - x0) < 2e-5), 0] = x0
    Y = V * ([-1, 1, 1, -1, 1, 1, 1, 1])
    Y[:, 0] += 2 * x0
    V = np.concatenate([V, Y])
    return sadele(V[:, :3], birim(V[:, 3:6]), V[:, 6:], np.concatenate([F, F[:, ::-1] + len(Y)]))[:4]


def ten_sil(P, N, U, T, im, esik, ust):
    """Madenin içinde kalan ten şeridini siler: karar kızıllığa bakar, iki komşulukta yumuşar."""
    L = lab(yuz_rengi(im, U, T))
    f1, f2, e = komsuluk(T, kaynakla(P))
    o = np.clip((L[:, 1] - esik) / 4, -1, 1)
    kesin = np.where(P[T].mean(1)[:, 1] < ust, -1, 0)
    et = kes(np.ones(len(T)), o * 9, kesin, f1, f2, np.full(len(e), 0.3))
    a = P[T].mean(1)[et == 1]
    return (*es_cizgi(P, N, U, T, et.astype(float), 3)[:4], a)


def kes_baslik(ad):
    from melez import bolge_isi, kenar_isi

    A = isaretler(ad)
    P, N, U, T = kaynak(A['kaynak'], A.get('don', -90))
    im, mr = doku(A['kaynak'], 'renk'), doku(A['kaynak'], 'mr')
    x, z = A.get('merkez', A['boyun'])
    pay = A.get('pay', 0.028)
    c = P[T].mean(1)
    yakin = (c[:, 1] > A.get('dip', A['cene'] - 0.05)) & (np.hypot(c[:, 0] - x, c[:, 2] - z) < 0.26)
    if 'kutu' in A:  # iki kişilik kaynakta yalnız birinin başı
        k = A['kutu']
        yakin &= (c[:, 0] > k[0]) & (c[:, 0] < k[1])
    P, N, U, T = sadele(P, N, U, T[yakin])[:4]
    P, N, U, T = bol(P, N, U, T, np.ones(len(T), bool), 0.0075)
    w = kaynakla(P)
    c = P[T].mean(1)
    L = np.concatenate([lab(yuz_rengi(im, U, T)), yuz_rengi(mr, U, T)[:, 2:] / 255 * A.get('metal', 30)], 1)
    al = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
    f1, f2, e = komsuluk(T, w)
    kon = np.zeros((w.max() + 1, 3))
    kon[w] = P
    uz = np.linalg.norm(kon[e[:, 0]] - kon[e[:, 1]], axis=1)
    fark = np.linalg.norm((L[f1] - L[f2]) * [0.7, 1.2, 1.2, 1], axis=1)
    agir = uz * (0.06 + np.exp(-((fark / 7) ** 2))) * 0.5 + kat_agirligi(P, T, f1, f2, uz) * 0.5
    r = np.hypot(c[:, 0] - x, c[:, 2] - z)
    if A.get('bicim') == 'ortu':
        ortu = dikis(P, T, A) == 1
        s = np.where(ortu, 0.0, -1)
        # örtünün altındaki baş: yüz ve saç rengi; kumaş mavi
        ten = (c[:, 1] > A['cene']) & (c[:, 1] < A['goz'] + 0.05) & (c[:, 2] > z + 0.05) & (r < 0.13) & (np.abs(c[:, 0]) < 0.045)
        sac = np.zeros(len(T), bool)
        for q in A['sac']:
            sac |= boya.ornek_yuz(c, birim(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])), q)
        kumas = ortu & (boya_dis(c, x, z, r) | (c[:, 2] < z - 0.05))
        o = olasilik(L, L[kumas], L[ten | sac], k=8)
        kesin = np.where(ortu, -1, 0)
        kesin[ten | sac] = 0
        kesin[kumas] = 1
        kesin[ortu & (r < 0.06) & (c[:, 1] < A['goz']) & (c[:, 2] > z)] = 0
        kenarY = None
    else:
        kenarY = kenar_yuk(A, c)
        s = c[:, 1] - kenarY
        kesin = np.full(len(T), -1)
        kesin[s > pay] = 1
        kesin[s < -pay] = 0
        ek = np.zeros(len(T), bool)
        for b in A.get('ek', []):  # sarık ucu, yanaklık: renk karar verir
            ek |= (c >= np.array(b[:3])).all(1) & (c <= np.array(b[3:])).all(1)
        kesin[ek] = -1
        for b in A.get('yasak', []):
            kesin[(c >= np.array(b[:3])).all(1) & (c <= np.array(b[3:])).all(1)] = 0
        yn = birim(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]))
        bas = (s < -pay * 0.5) & ~ek & (c[:, 1] > A['cene'] - 0.03) & (r < 0.14)
        bsk = s > pay
        for q in A.get('basOrnek', []):
            bas |= boya.ornek_yuz(c, yn, q)
        for q in A.get('baslikOrnek', []):
            bsk |= boya.ornek_yuz(c, yn, q)
        o = olasilik(L, L[bsk], L[bas], k=8) + np.clip(s / pay, -1, 1) * A.get('cizgi', 0.5)
        o[ek & (np.abs(s) > pay)] = (olasilik(L, L[bsk], L[bas], k=8) + A.get('ekPay', 0))[ek & (np.abs(s) > pay)]
    o = np.clip(o, -1.5, 1.5)
    et = kes(al, o * 9.0, kesin, f1, f2, agir * A.get('sertlik', 0.05))
    deger = 1.0 - et
    if A.get('bicim') == 'ortu':  # dikişin altına 3 cm bindirme: şalın içine girer; kenarı uzaklık alanından düzgün çıkar
        ust_ = (et == 1) & (c[:, 1] < 1.52)
        d = cKDTree(c[ust_]).query(c)[0]
        b_ = A.get('bindirme', 0.028)
        sal = (dikis(P, T, A) == 0) & (r < 0.19)
        o2 = olasilik(L, L[kumas], L[ten | sac], k=8)
        al_ = sal & (o2 > -0.3) & (d < b_ + 0.02)
        deger = np.where(al_, np.clip(0.5 + (d - b_) / 0.016, 0, 1), deger)
        et = (deger < 0.5).astype(int)
    atilan = c[et == 0]
    P2, N2, U2, T2, _, soy = es_cizgi(P, N, U, T, deger, A.get('yum', 5))
    if 'tenSil' in A:
        P2, N2, U2, T2, a = ten_sil(P2, N2, U2, T2, im, *A['tenSil'])
        atilan = np.concatenate([atilan, a])
    if 'ayna' in A:
        P2, N2, U2, T2 = aynala(P2, N2, U2, T2, A['ayna'])
        P2 = P2 - [A['ayna'], 0, 0]  # bakışım düzlemi başın ortasına gelir
        atilan = np.concatenate([atilan - [A['ayna'], 0, 0], (atilan - [A['ayna'], 0, 0]) * [-1, 1, 1]])
    no, pa = parcalar(P2, T2)
    P2, N2, U2, T2, _ = sadele(P2, N2, U2, T2[(pa >= A.get('kucuk', 0.004))[no]])
    print(ad, 'üçgen', len(T), '→', len(T2), 'parça', [round(float(v) * 1e4) for v in np.sort(pa)[::-1][:6]])
    P2, N2, U2, T2, uzk = kenar_isi(ad, P2, N2, U2, T2, atilan, A)
    b = bolge_isi(A, P2, U2, T2, im)
    os.makedirs(f'{ARA}/kesik', exist_ok=True)
    bas = et == 0
    np.savez(f'{ARA}/kesik/{ad}.npz', P=P2, N=N2, U=U2, T=T2, uz=uzk, bolge=b, ten=L[bas & (r < 0.14)][::5, :3], kumas=L[kesin == 1][::5, :3])


def boya_dis(c, x, z, r):
    return r > 0.115


def kafa_yaricapi(B, P, yc):
    """Sınıfın kafasının, P noktalarının açı ve yüksekliğindeki yarıçapı (kulaksız)."""
    bas = B.W[:, NO['head']] > 0.6
    K = B.P[bas] - [0, 0, yc]
    ka, kr = np.arctan2(K[:, 0], K[:, 2]), np.hypot(K[:, 0], K[:, 2])
    o = np.zeros(len(P))
    for i, p in enumerate(P):
        a = np.arctan2(p[0], p[2] - yc)
        d = np.abs(np.angle(np.exp(1j * (ka - a))))
        k = (np.abs(K[:, 1] - p[1]) < 0.012) & (d < 0.2)
        # kulak dışarıda kalsın diye ortanca
        o[i] = np.quantile(kr[k], 0.5) if k.sum() > 2 else np.nan
    return o


def bagla_baslik(ad):
    """Başlığı sınıfın başına oturtur: ön kenar kaşın 3 cm üstünde, kenar kafadan 6-8 mm açıkta."""
    A = isaretler(ad)
    z = np.load(f'{ARA}/kesik/{ad}.npz')
    B = Beden(A['sinif'])
    ol = A.get('olcek', B.goz / A['goz'])
    P, N, U, T = z['P'] * ol, z['N'], z['U'], z['T']
    W = np.zeros((len(P), 32))
    if A.get('bicim') == 'ortu':
        G = isaretler(A['giysi'])
        g = np.load(f"{ARA}/kesik/{A['giysi']}.npz")
        K = {y: {k: g[f'{k}_{y}'] * ol for k in 'SEW'} for y in 'lr'}
        M, Q = uydur(B, g['P'] * ol, K, np.array(G['boyun'], float) * ol, G)
        ust = A['cene'] * ol
        a = yum(P[:, 1], ust - 0.14, ust + 0.02)
        W[:, NO['head']], W[:, NO['spine_03']] = a, 1 - a
        # dikişin altında kalan bindirme içeri çekilir
        alt = yum(-P[:, 1], -(ust + 0.02), -(ust - 0.03))
        m = np.array([0, 0, A['boyun'][1] * ol])
        d = (P - m) * [1, 0, 1]
        P = P - birim(d) * (alt * 0.007)[:, None]
        Pk = z['P'] * ol
        P, N = ters(P, W, M, B.J, Q, N)
    else:
        W[:, NO['head']] = 1
        Pk = P.copy()
        Ls, _ = kenar.cevrimler(P, T)
        l = max((l for l, _ in Ls), key=lambda l: kenar.cevre(P, l))
        b = P[l]
        x, zz = (v * ol for v in A.get('merkez', A['boyun']))
        if 'elle' in A:
            s = np.array(A['elle'])
            P = (P - [x, A['kenar']['on'] * ol, zz]) * s + [0, B.alin + A.get('dy', 0), B.basOrta]
            N = birim(N / s)
            return bitir_baslik(ad, A, B, z, Pk, P, N, U, T, W, ol)
        on = (b[:, 2] > np.quantile(b[:, 2], 0.9)) if 'onY' not in A else None
        yon = b[on, 1].mean() if on is not None else A['onY'] * ol
        b = b + [-x, B.alin - yon + A.get('dy', 0), 0]
        # kafa eksenine göre ölçek: kenarın kafadan uzaklığı ortalama 7 mm
        yc = B.basOrta
        X = b - [0, 0, (b[:, 2].max() + b[:, 2].min()) / 2]
        s = np.array([1.0, 1.0])
        kay = 0.0
        q = slice(None, None, max(1, len(X) // 90))
        for _ in range(12):
            Y = np.stack([X[q, 0] * s[0], X[q, 1], X[q, 2] * s[1] + yc + kay], 1)
            R = kafa_yaricapi(B, Y, yc)
            k = ~np.isnan(R)
            r = np.hypot(Y[k, 0], Y[k, 2] - yc)
            oran = (R[k] + A.get('bosluk', 0.008)) / r
            n = np.stack([np.abs(Y[k, 0]) / r, (Y[k, 2] - yc) / r], 1)
            fx = np.average(oran, weights=n[:, 0] ** 2)
            fo, fa = (np.average(oran, weights=np.clip(n[:, 1] * sg, 0, 1) ** 2) for sg in (1, -1))
            s *= [fx ** 0.7, ((fo + fa) / 2) ** 0.7]
            kay += (fo - fa) * 0.04
        s = np.clip(s, 0.86, 1.22)
        sy = float(np.clip(np.sqrt(s[0] * s[1]), 0.92, 1.12))
        zo = (P[l][:, 2].max() + P[l][:, 2].min()) / 2
        P = np.stack([(P[:, 0] - x) * s[0], (P[:, 1] - yon) * sy + B.alin + A.get('dy', 0), (P[:, 2] - zo) * s[1] + yc + kay], 1)
        N = birim(N / [s[0], sy, s[1]])
        print('  oturma', 'ölçek', s.round(3), round(sy, 3), 'kayma', round(kay, 4))
    bitir_baslik(ad, A, B, z, Pk, P, N, U, T, W, ol)


def bitir_baslik(ad, A, B, z, Pk, P, N, U, T, W, ol):
    from melez import bitir

    bitir(ad, A, B, z, Pk, P, N, U, T, W, ol)
    f = f'{ARA}/son/{ad}.json'
    d = json.load(open(f))
    d.update(oturma='alin', sinif=A['sinif'], alin=B.alin, basEn=B.basEn, basBoy=B.basBoy, basOrta=B.basOrta, ic='acik', kenar=A.get('kenar'), yuzAcik=A.get('yuzAcik', True))
    json.dump(d, open(f, 'w'), ensure_ascii=False)
