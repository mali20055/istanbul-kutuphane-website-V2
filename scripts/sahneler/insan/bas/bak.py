"""Hızlı göz denetimi: üçgen ağı ressam algoritmasıyla çizer (tarayıcı ve Blender gerekmez)."""
import numpy as np
from PIL import Image, ImageDraw


def ciz(P, T, yon=0.0, olcek=300, w=400, h=600, orta=(0, 0.86, 0), renk=(205, 165, 140), rk=None, ss=2):
    c, s = np.cos(yon), np.sin(yon)
    q = P - np.array(orta)
    x, z = q[:, 0] * c - q[:, 2] * s, q[:, 0] * s + q[:, 2] * c
    X = np.stack([x * olcek + w / 2, h / 2 - q[:, 1] * olcek], 1) * ss
    a = np.stack([x, q[:, 1], z], 1)
    n = np.cross(a[T[:, 1]] - a[T[:, 0]], a[T[:, 2]] - a[T[:, 0]])
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    L = np.clip(n @ (np.array([0.5, 0.6, 0.65]) / 1.02), 0, 1) * 0.75 + 0.25
    on = n[:, 2] > 0
    d = z[T].mean(1)
    im = Image.new('RGB', (w * ss, h * ss), (120, 130, 140))
    dr = ImageDraw.Draw(im)
    for i in np.argsort(d):
        if on[i]:
            r = renk if rk is None else rk[i]
            dr.polygon([tuple(v) for v in X[T[i]]], fill=tuple(int(k * L[i]) for k in r))
    return im.resize((w, h), Image.LANCZOS)


def levha(ims, sut, yol):
    w, h = ims[0].size
    r = -(-len(ims) // sut)
    o = Image.new('RGB', (w * sut, h * r))
    for i, m in enumerate(ims):
        o.paste(m, (i % sut * w, i // sut * h))
    o.save(yol, quality=90)
