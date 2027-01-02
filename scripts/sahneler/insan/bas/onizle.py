"""Hızlı önizleme (tarayıcısız): parçayı dokularıyla, güneş + gök ışığıyla ve sitenin ton eğrisine yakın bir AgX ile çizer."""
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

from cekirdek import ekran
from yol import birim


def agx(c):
    """Three'nin AgX'i + sitenin eki (isik.ts tonKur): c doğrusal sRGB"""
    A = np.array([[0.6274, 0.3293, 0.0433], [0.0691, 0.9195, 0.0113], [0.0164, 0.0880, 0.8956]])
    I = np.array([[0.856627153315983, 0.0951212405381588, 0.0482516061458583], [0.137318972929847, 0.761241990602591, 0.101439036467562], [0.11189821299995, 0.0767994186031903, 0.811302368396859]])
    O = np.array([[1.1271005818144368, -0.11060664309660323, -0.016493938717834573], [-0.1413297634984383, 1.157823702216272, -0.016493938717834257], [-0.14132976349843826, -0.11060664309660294, 1.2519364065950405]])
    x = np.maximum(c, 0) @ A.T @ I.T
    x = np.clip((np.log2(np.maximum(x, 1e-10)) + 12.47393) / (4.026069 + 12.47393), 0, 1)
    x = 15.5 * x**6 - 40.14 * x**5 + 31.96 * x**4 - 6.868 * x**3 + 0.4298 * x**2 + 0.1191 * x - 0.00232
    x = np.maximum(x @ O.T, 0) ** 2.2 @ np.linalg.inv(A).T
    x = np.clip(np.where(x < 0.0031308, x * 12.92, 1.055 * np.maximum(x, 0) ** (1 / 2.4) - 0.055), 0, 1)
    x = x * (1 - 0.30) + (x * x * (3 - 2 * x)) * 0.30
    x = x**1.04
    g = (x @ [0.2126, 0.7152, 0.0722])[..., None]
    return np.clip(g + (x - g) * 1.16, 0, 1)


def _orn(t, u, v):
    h, w = t.shape[:2]
    return np.stack([map_coordinates(t[..., i], [v * h - 0.5, u * w - 0.5], order=1, mode='nearest') for i in range(t.shape[2])], -1)


ISIK = {
    'gunes': dict(yon=(-0.55, 0.62, 0.56), gunes=(5.4, 4.2, 2.8), gok=(0.60, 0.68, 0.82), yer=(0.38, 0.32, 0.25), pz=0.95, zemin=(0.34, 0.43, 0.54)),
    'los': dict(yon=(-0.85, 0.35, 0.45), gunes=(1.5, 1.05, 0.62), gok=(0.20, 0.17, 0.14), yer=(0.12, 0.085, 0.055), pz=1.25, zemin=(0.05, 0.04, 0.03)),
}


def goruntu(parcalar, kam, W=500, H=640, isik='gunes', golgeAg=None, ss_=2):
    """parcalar: [dict(P, N, uv(0..1), T, renk, normal?, maske?, alfa?)]; kam: (yer, bakış, derece)"""
    p, b, a = np.array(kam[0], float), np.array(kam[1], float), kam[2]
    Wb, Hb = W * ss_, H * ss_
    f = birim(b - p)
    r = birim(np.cross(f, [0, 1, 0]))
    u = np.cross(r, f)
    R = np.stack([r, u, f])
    od = Hb / 2 / np.tan(np.radians(a) / 2)
    tp = None
    top = 0
    for q in parcalar:
        c = (q['P'] - p) @ R.T
        w = 1 / np.maximum(c[:, 2], 1e-3)
        xyw = np.stack([Wb / 2 + c[:, 0] * w * od, Hb / 2 - c[:, 1] * w * od, w], 1)
        at = np.concatenate([q['uv'], q['N'], q['P']], 1)
        tp = ekran(xyw[q['T']], at[q['T']], Wb, Hb, tp, q['alfa'] if q.get('alfa') is not None else None, top)
        q['_bas'] = top
        top += len(q['T'])
    Z, o, no = tp
    I = ISIK[isik]
    im = np.tile(np.array(I['zemin'], np.float32), (Hb, Wb, 1))
    L = birim(np.array(I['yon'], float))
    gz = birim(p - o[..., 5:8])
    for q in parcalar:
        m = (no >= q['_bas']) & (no < q['_bas'] + len(q['T']))
        if not m.any():
            continue
        uv, N, P, V = o[m][:, :2], birim(o[m][:, 2:5]), o[m][:, 5:8], gz[m]
        col = np.clip(_orn(q['renk'], uv[:, 0], uv[:, 1]), 0, 1)
        col = np.where(col < 0.04045, col / 12.92, ((col + 0.055) / 1.055) ** 2.4)
        ao, pur = np.ones(len(uv)), np.full(len(uv), 0.6)
        if q.get('maske') is not None:
            k = _orn(q['maske'], uv[:, 0], uv[:, 1])
            pur, ao = np.clip(k[:, 0], 0.06, 1), k[:, 2]
        if q.get('normal') is not None:
            n = _orn(q['normal'], uv[:, 0], uv[:, 1]) * 2 - 1
            T = q['T'][no[m] - q['_bas']]
            e1, e2 = q['P'][T[:, 1]] - q['P'][T[:, 0]], q['P'][T[:, 2]] - q['P'][T[:, 0]]
            w1, w2 = q['uv'][T[:, 1]] - q['uv'][T[:, 0]], q['uv'][T[:, 2]] - q['uv'][T[:, 0]]
            # yüzeydeki u ve v artış yönleri (three getTangentFrame ile aynı)
            fn = np.cross(e1, e2)
            A2 = (fn**2).sum(1, keepdims=True) + 1e-20
            h1, h2 = np.cross(e2, fn) / A2, np.cross(fn, e1) / A2
            gu, gv = h1 * w1[:, :1] + h2 * w2[:, :1], h1 * w1[:, 1:] + h2 * w2[:, 1:]
            gu, gv = gu - N * (gu * N).sum(1, keepdims=True), gv - N * (gv * N).sum(1, keepdims=True)
            s = 1 / np.maximum(np.maximum(np.linalg.norm(gu, axis=1), np.linalg.norm(gv, axis=1)), 1e-9)[:, None]
            N = birim(gu * s * n[:, :1] + gv * s * n[:, 1:2] + N * n[:, 2:3])
        if q.get('ikiyuz'):  # three, iki yüzlü malzemede arka yüzün normalini çevirir
            T = q['T'][no[m] - q['_bas']]
            fn = np.cross(q['P'][T[:, 1]] - q['P'][T[:, 0]], q['P'][T[:, 2]] - q['P'][T[:, 0]])
            N = np.where(((fn * V).sum(1) < 0)[:, None], -N, N)
        nl = np.clip(N @ L, 0, 1)
        g = np.ones(len(uv))
        if golgeAg is not None:
            g = golgeAg.golge(P + o[m][:, 2:5] * 0.0015, L)
        hv = birim(L + V)
        nh, nv = np.clip((N * hv).sum(1), 0, 1), np.clip((N * V).sum(1), 0.02, 1)
        al = pur**4
        D = al / (np.pi * (nh**2 * (al - 1) + 1) ** 2)
        k_ = (pur + 1) ** 2 / 8
        G = 1 / ((nl * (1 - k_) + k_) * (nv * (1 - k_) + k_) * 4 + 1e-4)
        F = 0.04 + 0.96 * (1 - np.clip((V * hv).sum(1), 0, 1)) ** 5
        t = N[:, 1:2] * 0.5 + 0.5
        am = (np.array(I['gok']) * t + np.array(I['yer']) * (1 - t)) * ao[:, None]
        Rf = 2 * (N * V).sum(1, keepdims=True) * N - V
        t2 = np.clip(Rf[:, 1:2] * 0.5 + 0.5, 0, 1)
        sp = (np.array(I['gok']) * t2 + np.array(I['yer']) * (1 - t2)) * ao[:, None] * (0.04 + 0.96 * (1 - nv[:, None]) ** 5 * (1 - pur[:, None]) ** 2)
        # deri ışık saçması: gölge sınırında kırmızı
        sar = np.clip(((N @ L)[:, None] + np.array([0.28, 0.08, 0.04]) * (q.get('ten', 0))) / (1 + np.array([0.28, 0.08, 0.04]) * (q.get('ten', 0))), 0, 1)
        c = col * (np.array(I['gunes']) * sar * g[:, None] / np.pi * 1.0 + am) + np.array(I['gunes']) * (D * G * F * nl * g)[:, None] + sp
        im[m] = agx(c * I['pz'])
    im = im.reshape(H, ss_, W, ss_, 3).mean((1, 3))
    return Image.fromarray((np.clip(im, 0, 1) * 255 + 0.5).astype(np.uint8))
