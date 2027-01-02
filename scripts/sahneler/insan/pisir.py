"""Pişirme: kesilip bağlanmış ayrıntılı giysi (son/<ad>.npz, 20-160 bin üçgen, özgün dağınık atlas) → 7 bin üçgenlik
bütün kabuk, temiz yeni atlas, aynı kaynak dokusundan yeniden örneklenmiş renk/normal/maske/bölge.

Neden: özgün atlasta yüzlerce ada var; doğrudan sadeleştirmede dikişler ya kilitleniyor ya yırtılıyordu (omuzda delik,
kaybolan ayak, uzak düzeyde çizgi çizgi doku). Kaynaklı ağ indirilince kabuk bütün kalır; kaybolan kıvrım normal dokusundadır."""
import subprocess

import numpy as np
from scipy.spatial import cKDTree

import boya
from ag import ARA, BURA, birim, ornekle, tara
from PIL import Image

SAYI = dict(giysi=(7000, 900, 400), oturan=(7000, 900, 400), baslik=(2200, 300, 110), esya=(2200, 300))
# uzak düzeylerin adaları aynı atlasa küçültülerek girer (tek doku takımı yeter)
OLCEK = (1, 0.36, 0.28)


def yakin_nokta(p, a, b, c):
    """p'ye en yakın üçgen noktası (ağırlıklar)."""
    e0, e1, v = b - a, c - a, p - a
    d00, d01, d11 = (e0 * e0).sum(1), (e0 * e1).sum(1), (e1 * e1).sum(1)
    d20, d21 = (v * e0).sum(1), (v * e1).sum(1)
    d = np.maximum(d00 * d11 - d01 * d01, 1e-18)
    s, t = (d11 * d20 - d01 * d21) / d, (d00 * d21 - d01 * d20) / d
    en = np.stack([1 - s - t, s, t], 1)
    ic = (en >= 0).all(1)
    k = np.where(~ic)[0]
    if len(k):
        iyi = np.full(len(k), np.inf)
        for i, (x, y) in enumerate(((a, b), (b, c), (c, a))):
            x, y = x[k], y[k]
            g = y - x
            u = np.clip(((p[k] - x) * g).sum(1) / np.maximum((g * g).sum(1), 1e-18), 0, 1)
            h = ((x + g * u[:, None] - p[k]) ** 2).sum(1)
            m = h < iyi
            iyi[m] = h[m]
            w = np.zeros((len(k), 3))
            w[np.arange(len(k)), i], w[np.arange(len(k)), (i + 1) % 3] = 1 - u, u
            en[k[m]] = w[m]
    return en


def turev(P, U, T):
    """Üçgen başına ∇u ve ∇v (three.js'in türevle bulduğu teğet çatısıyla aynı)."""
    a, b, c = P[T].transpose(1, 0, 2)
    e1, e2 = b - a, c - a
    du, dv = U[T[:, 1]] - U[T[:, 0]], U[T[:, 2]] - U[T[:, 0]]
    n = np.cross(e1, e2)
    nn = np.maximum((n * n).sum(1, keepdims=True), 1e-20)
    g1, g2 = np.cross(e2, n) / nn, np.cross(n, e1) / nn
    return g1 * du[:, :1] + g2 * dv[:, :1], g1 * du[:, 1:] + g2 * dv[:, 1:]


def cati(N, gu, gv):
    """Normale dik izdüşmüş teğet ikilisi, ortak ölçekle."""
    gu, gv = gu - N * (gu * N).sum(1, keepdims=True), gv - N * (gv * N).sum(1, keepdims=True)
    s = 1 / np.sqrt(np.maximum(np.maximum((gu**2).sum(1), (gv**2).sum(1)), 1e-20))[:, None]
    return gu * s, -gv * s  # yeşil kanal yukarı (glTF)


def adalar(P, N, Ts, boy):
    """Düzeyleri tek atlasta ada ada açar (xatlas): her düzey için köşe eşlemesi, U, T."""
    import xatlas

    at = xatlas.Atlas()
    for T, o in zip(Ts, OLCEK):
        at.add_mesh((P * o).astype(np.float32), T.astype(np.uint32), N.astype(np.float32))
    co, po = xatlas.ChartOptions(), xatlas.PackOptions()
    co.max_cost, co.max_iterations, co.normal_seam_weight = 6.0, 4, 1.0
    po.resolution, po.padding, po.bilinear, po.bruteForce = boy, 9, True, False
    at.generate(co, po)
    print('  atlas', at.width, at.height, 'ada', at.chart_count, 'doluluk', round(float(at.utilization), 2))
    return [(v.astype(int), u.astype(float), t.astype(int)) for v, t, u in (at[i] for i in range(len(Ts)))]


def pisir(ad, tur, z, Q, hedef=None, boy=2048):
    P, N, U, T, W, w, ten = z['P'], z['N'], z['U'], z['T'], z['W'], z['w'], z['ten']
    say = np.bincount(w).astype(float)[:, None]
    ort = lambda X: np.stack([np.bincount(w, X[:, i]) for i in range(X.shape[1])], 1) / say
    kP, kN, kW, kQ = ort(P), birim(ort(N)), ort(W), ort(Q)
    kT = w[T]
    k = (kT[:, 0] != kT[:, 1]) & (kT[:, 1] != kT[:, 2]) & (kT[:, 0] != kT[:, 2])
    kT, kten = kT[k], ten[k]
    vten = np.zeros(len(kP))
    np.maximum.at(vten, kT.reshape(-1), np.repeat(kten.astype(float), 3))
    grup = np.stack([kW[:, 6:10].sum(1), kW[:, 10:14].sum(1), kW[:, 30:32].sum(1), kW[:, 14:18].sum(1)], 1)
    O = np.concatenate([kN, grup, vten[:, None]], 1).astype(np.float32)
    hedef = hedef or SAYI[tur]
    K = f'{ARA}/son/{ad}'
    kQ.astype(np.float32).tofile(f'{K}.iP')
    kT.astype(np.uint32).tofile(f'{K}.iT')
    O.tofile(f'{K}.iA')
    Ts = []
    for h in hedef:
        print(subprocess.run(['node', f'{BURA}/indir.mjs', K, str(h), '.12,.12,.12,.3,.3,.3,.3,.3'], capture_output=True, text=True, check=True).stdout.rstrip())
        Ts.append(np.fromfile(f'{K}.iS', np.uint32).reshape(-1, 3).astype(int))
    vm, U2, T2, duzey, nv, nt = [], [], [], {}, 0, 0
    for d, (v_, u_, t_) in zip('yuz', adalar(kP, kN, Ts, boy)):
        vm.append(v_), U2.append(u_), T2.append(t_ + nv)
        duzey[d] = [nt, nt + len(t_)]
        nv, nt = nv + len(v_), nt + len(t_)
    vm, U2, T2 = np.concatenate(vm), np.concatenate(U2), np.concatenate(T2)
    P2, N2, W2 = kP[vm], kN[vm], kW[vm]
    # düşük ağın pikselleri ayrıntılı ağda en yakın ve yönü uyan noktaya gider
    no, bar = tara(U2, T2, boy)
    Y, X = np.where(no >= 0)
    f, b = no[Y, X], bar[Y, X].astype(float)
    b = np.clip(b, 0, 1)
    b /= b.sum(1, keepdims=True)
    p = np.einsum('nk,nkj->nj', b, P2[T2[f]])
    n = birim(np.einsum('nk,nkj->nj', b, N2[T2[f]]))
    a_, b_, c_ = P[T].transpose(1, 0, 2)
    fn = birim(np.cross(b_ - a_, c_ - a_))
    fny = birim(np.cross(P2[T2[:, 1]] - P2[T2[:, 0]], P2[T2[:, 2]] - P2[T2[:, 0]]))
    kenar = np.sqrt(np.maximum(((b_ - a_) ** 2).sum(1), np.maximum(((c_ - b_) ** 2).sum(1), ((a_ - c_) ** 2).sum(1))))
    ornek, sahip = [], []
    for m in range(1, 7):  # büyük üçgene daha çok örnek nokta
        s = np.where(np.ceil(np.clip(kenar / 0.008, 1, 6)) == m)[0]
        for i in range(m):
            for j in range(m - i):
                g = np.array([(i + 1 / 3) / m, (j + 1 / 3) / m])
                ornek.append(a_[s] * (1 - g.sum()) + b_[s] * g[0] + c_[s] * g[1])
                sahip.append(s)
    ornek, sahip = np.concatenate(ornek), np.concatenate(sahip)
    agac = cKDTree(ornek)
    yf, yb = np.zeros(len(p), int), np.zeros((len(p), 3))
    for s in range(0, len(p), 200_000):
        q = slice(s, s + 200_000)
        j = sahip[agac.query(p[q], k=8, workers=2)[1]]
        m = len(j)
        iyi = np.full(m, np.inf)
        for i in range(8):
            t = j[:, i]
            e = yakin_nokta(p[q], a_[t], b_[t], c_[t])
            d = ((a_[t] * e[:, :1] + b_[t] * e[:, 1:2] + c_[t] * e[:, 2:] - p[q]) ** 2).sum(1)
            d = d + 4e-4 * np.maximum(0.35 - (fn[t] * fny[f[q]]).sum(1), 0) ** 2
            g = d < iyi
            iyi[g] = d[g]
            yf[s + np.where(g)[0]], yb[s + np.where(g)[0]] = t[g], e[g]
    yu = np.einsum('nk,nkj->nj', yb, U[T[yf]])
    dolu = np.zeros((boy, boy), bool)
    dolu[Y, X] = True
    oku = lambda t: np.asarray(Image.open(f'{ARA}/doku/{ad}-{t}.ayr.png'))
    sonuc = {}
    for t in ('renk', 'maske', 'bolge'):
        im = oku(t)
        o = np.zeros((boy, boy, im.shape[2] if im.ndim == 3 else 1), np.uint8)
        o[Y, X] = np.clip(np.round(ornekle(im if im.ndim == 3 else im[..., None], yu)), 0, 255)
        sonuc[t] = o
    # normal: ayrıntılı yüzeyin nesne uzayındaki normali → yeni atlasın teğet uzayı
    im = oku('normal')
    nt = ornekle(im, yu) / 127.5 - 1
    gu, gv = turev(P, U, T)
    hn = birim(np.einsum('nk,nkj->nj', yb, N[T[yf]]))
    hn = np.where((hn * fn[yf]).sum(1, keepdims=True) < 0, fn[yf], hn)
    t1, t2 = cati(hn, gu[yf], gv[yf])
    on = birim(t1 * nt[:, :1] + t2 * nt[:, 1:2] + hn * np.maximum(nt[:, 2:], 0.05))
    gu, gv = turev(P2, U2, T2)
    t1, t2 = cati(n, gu[f], gv[f])
    a11, a12, a22 = (t1 * t1).sum(1), (t1 * t2).sum(1), (t2 * t2).sum(1)
    r1, r2 = (on * t1).sum(1), (on * t2).sum(1)
    d = np.maximum(a11 * a22 - a12 * a12, 1e-9)
    nz = np.maximum((on * n).sum(1), 0.12)
    tn = birim(np.stack([(a22 * r1 - a12 * r2) / d, (a11 * r2 - a12 * r1) / d, nz], 1))
    o = np.zeros((boy, boy, 3), np.uint8)
    o[Y, X] = np.clip(np.round(tn * 127.5 + 127.5), 0, 255)
    sonuc['normal'] = o
    from scipy import ndimage as nd
    ij = nd.distance_transform_edt(~dolu, return_distances=False, return_indices=True)
    for t, kat in (('renk', 1), ('normal', 2), ('maske', 2), ('bolge', 4)):
        im = sonuc[t][ij[0], ij[1]]
        boya.kaydet(im if kat == 1 else im.reshape(boy // kat, kat, boy // kat, kat, -1).mean((1, 3)), f'{ARA}/doku/{ad}-{t}.png')
    return dict(P=P2, N=N2, U=U2, T=T2, W=W2, ten=vten[vm] > 0.5, Q=kQ[vm], duzey=duzey, vm=vm)
