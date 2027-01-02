"""Atlas tuvali: her piksele yüzeyin yerini, yönünü ve ortak baş koordinatını yazar; gürültü, bulanıklık, eğri yardımcıları."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

from cekirdek import doldur, gurultu, hucre
from yol import VERI, birim

AT = 1024


def bul(a, s):
    return gaussian_filter(a, s) if a.ndim == 2 else np.stack([gaussian_filter(a[..., i], s) for i in range(a.shape[2])], -1)


def egri(x, z, pts):
    """Kırık çizgiye uzaklık (m) ve boyunca konum 0..1"""
    d, t = np.full(x.shape, 9.0, np.float32), np.zeros(x.shape, np.float32)
    n = len(pts) - 1
    for i in range(n):
        a, b = np.array(pts[i]), np.array(pts[i + 1])
        v = b - a
        u = np.clip(((x - a[0]) * v[0] + (z - a[1]) * v[1]) / (v @ v), 0, 1)
        q = np.hypot(x - a[0] - u * v[0], z - a[1] - u * v[1])
        k = q < d
        d[k] = q[k]
        t[k] = (i + u[k]) / n
    return d, t


_im = {}


def deri_resmi(f):
    if f not in _im:
        im = Image.open(VERI + 'skins/' + f).convert('RGB')
        if im.size != (2048, 2048):
            im = im.resize((2048, 2048), Image.LANCZOS)
        _im[f] = np.asarray(im).astype(np.float32) / 255
    return _im[f]


class Tuval:
    """d: ag.kur_ag çıktısı. El ve kol atlası ortak olduğundan yalnız sol yan (x>0) yazılır."""

    def __init__(s, d, B=2048):
        s.d, s.B = d, B
        T, ada = d['T'], d['ada'][d['T'][:, 0]]
        sol = d['P'][T].mean(1)[:, 0] > 0
        s.sec = (ada != 4) & ((ada != 20) | sol) & ((ada != 30) | sol)
        T = T[s.sec]
        s.T = T
        uv = d['X'][T] * B / AT
        at = np.concatenate([d['K'][T], d['P'][T], d['N'][T], d['MU'][T]], 2)
        o, s.no = doldur(uv, at, B, B, kenar=8.0)
        s.K, s.P, s.N, s.MU = o[..., :3].copy(), o[..., 3:6].copy(), birim(o[..., 6:9]), o[..., 9:11].copy()
        s.m = s.no >= 0
        s.ada = np.where(s.m, d['ada'][T[:, 0]][s.no], -1)
        # üçgen başına dP/dx, dP/dy (piksel başına metre)
        e1, e2 = uv[:, 1] - uv[:, 0], uv[:, 2] - uv[:, 0]
        p1, p2 = d['P'][T[:, 1]] - d['P'][T[:, 0]], d['P'][T[:, 2]] - d['P'][T[:, 0]]
        det = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]
        det = np.where(np.abs(det) < 1e-6, 1e-6, det)[:, None]
        Dx = (p1 * e2[:, 1:2] - p2 * e1[:, 1:2]) / det
        Dy = (p2 * e1[:, 0:1] - p1 * e2[:, 0:1]) / det
        # köşelerde ortala: üçgen sınırlarında kabartma kırılmasın
        n = len(d['P'])
        al = np.abs(det[:, 0])
        vx, vy, w = np.zeros((n, 3)), np.zeros((n, 3)), np.zeros(n)
        for i in range(3):
            np.add.at(vx, T[:, i], Dx * al[:, None])
            np.add.at(vy, T[:, i], Dy * al[:, None])
            np.add.at(w, T[:, i], al)
        w = np.maximum(w, 1e-9)[:, None]
        o, _ = doldur(uv, np.concatenate([(vx / w)[T], (vy / w)[T]], 2), B, B, kenar=8.0)
        s.Dx, s.Dy = o[..., :3], o[..., 3:6]

    def deri(s, f):
        """MakeHuman derisini (2048) bu atlasa taşır"""
        im = deri_resmi(f)
        x, y = s.MU[..., 0] * 2048 - 0.5, (1 - s.MU[..., 1]) * 2048 - 0.5
        o = np.stack([map_coordinates(im[..., i], [y, x], order=1, mode='nearest') for i in range(3)], -1)
        o[~s.m] = 0
        return o

    def kabart(s, H):
        """H (m) yükseklik alanından eğilmiş dünya normali"""
        hx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / 2
        hy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / 2
        for h in (hx, hy):  # ada sınırında türev yok
            h[~s.m] = 0
        E, F, G = (s.Dx**2).sum(-1), (s.Dx * s.Dy).sum(-1), (s.Dy**2).sum(-1)
        D = np.maximum(E * G - F * F, 1e-20)
        a, b = (G * hx - F * hy) / D, (E * hy - F * hx) / D
        g = a[..., None] * s.Dx + b[..., None] * s.Dy
        g = np.where(np.linalg.norm(g, axis=-1, keepdims=True) > 1.6, g * 1.6 / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9), g)
        return birim(s.N - g)
