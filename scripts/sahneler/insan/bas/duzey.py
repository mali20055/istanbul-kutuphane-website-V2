"""Düzeyler (y, o, u) ve normal haritası: ince yüzeyin normalleri, yakın düzeyin üçgenlerine göre teğet uzaya pişer."""
import json
import os
import subprocess

import numpy as np

from cekirdek import doldur
from kil import OSAT, OSUT
from yol import BURASI, IS, birim, ss


def onem(d):
    """Hata ölçüsü için büyütülmüş yerler: yüzün önü ve kulak en sık, eller sonra"""
    P, J = d['P'], d['J']
    from beden import IX

    Q = P.copy()
    bas = J[IX('head')] + [0, 0.05, 0.07]
    m = np.abs(P[:, 0]) < 0.25
    v = P - bas
    K = d['K']
    yuz = ss(-0.02, -0.10, K[:, 1]) * ss(1.49, 1.53, K[:, 2]) * ss(1.70, 1.67, K[:, 2])
    goz = np.exp(-(((np.abs(K[:, 0]) - 0.029) / 0.02) ** 2 + ((K[:, 2] - 1.639) / 0.012) ** 2)) * (K[:, 1] < -0.08)
    agiz = np.exp(-((K[:, 0] / 0.03) ** 2 + ((K[:, 2] - 1.575) / 0.03) ** 2)) * (K[:, 1] < -0.1)
    kul = ss(0.066, 0.078, np.abs(K[:, 0])) * ss(1.57, 1.585, K[:, 2]) * ss(1.69, 1.675, K[:, 2])
    s = 1 + ss(1.44, 1.50, K[:, 2]) * 0.25 + 0.7 * yuz + 0.8 * goz + 0.7 * agiz + 1.3 * kul
    s = np.where(d['ada'] == 30, 1.9, s)
    if 'gizli' in d:  # saçın altında kalan kafa derisi kaba kalabilir
        s = s * (1 - 0.55 * d['gizli'])
    Q[m] = bas + v[m] * s[m, None]
    for t in 'lr':
        w = J[IX('hand_' + t)]
        yon = birim(w - J[IX('lowerarm_' + t)])
        q = (P - w) @ yon
        e = (np.linalg.norm(P - w, axis=1) < 0.30) & ~m
        # parmak uçları yakın planda köşeli kalmasın
        Q[e] = w + (P - w)[e] * (1 + 0.45 * ss(-0.01, 0.05, q[e]) + 0.65 * ss(0.11, 0.16, np.linalg.norm(P - w, axis=1)[e]))[:, None]
    return Q


def duzeyler(d, ad, hedef):
    K = f'{IS}/ara/{ad}'
    os.makedirs(K, exist_ok=True)
    f = lambda a: np.ascontiguousarray(a, np.float32).tobytes()
    with open(K + '/ag.bin', 'wb') as h:
        h.write(f(d['P']) + f(d['N']) + f(d['X'] / 1024) + f(onem(d)) + np.ascontiguousarray(d['T'], np.uint32).tobytes())
    json.dump(dict(n=len(d['P']), t=len(d['T']), hedef=hedef), open(K + '/ag.json', 'w'))
    subprocess.run(['node', BURASI + '/lod.mjs', K], check=True)
    o = np.fromfile(K + '/lod.bin', np.uint32).reshape(-1, 3)
    say = json.load(open(K + '/lod.json'))
    cik, i = {}, 0
    for a in hedef:
        cik[a] = o[i : i + say[a][0]].astype(np.int64)
        i += say[a][0]
    return cik


def normal_pisir(d, T, N2, B):
    """N2: ince dünya normali (B×B). Çıktı: motorun (three getTangentFrame, normalScale +1) okuduğu teğet uzay, 0..1"""
    ada = d['ada'][T[:, 0]]
    sol = d['P'][T].mean(1)[:, 0] > 0
    T = T[(ada != 4) & ((ada != 20) | sol) & ((ada != 30) | sol)]
    P, N, U = d['P'][T], d['N'][T], d['X'][T] * B / 1024
    e1, e2, w1, w2 = P[:, 1] - P[:, 0], P[:, 2] - P[:, 0], U[:, 1] - U[:, 0], U[:, 2] - U[:, 0]
    fn = np.cross(e1, e2)
    A2 = (fn**2).sum(1, keepdims=True) + 1e-24
    h1, h2 = np.cross(e2, fn) / A2, np.cross(fn, e1) / A2
    gu, gv = h1 * w1[:, :1] + h2 * w2[:, :1], h1 * w1[:, 1:] + h2 * w2[:, 1:]
    o, no = doldur(U, np.concatenate([N, np.repeat(gu[:, None], 3, 1), np.repeat(gv[:, None], 3, 1)], 2), B, B, kenar=6.0)
    n = birim(o[..., :3])
    a, b = o[..., 3:6], o[..., 6:9]
    a, b = a - n * (a * n).sum(-1, keepdims=True), b - n * (b * n).sum(-1, keepdims=True)
    s = 1 / np.maximum(np.maximum(np.linalg.norm(a, axis=-1), np.linalg.norm(b, axis=-1)), 1e-9)[..., None]
    a, b = a * s, b * s
    # N2 = x a + y b + z n: a, b, n dik olmayabilir; 2×2 çöz
    aa, ab, bb = (a * a).sum(-1), (a * b).sum(-1), (b * b).sum(-1)
    pa, pb, z = (N2 * a).sum(-1), (N2 * b).sum(-1), (N2 * n).sum(-1)
    D = np.maximum(aa * bb - ab * ab, 1e-6)
    x, y = (pa * bb - pb * ab) / D, (pb * aa - pa * ab) / D
    t = np.stack([x, y, np.maximum(z, 0.15)], -1)
    t = np.clip(birim(t), -1, 1)
    t[no < 0] = [0, 0, 1]
    return t * 0.5 + 0.5


def kil_duzeyleri(g, ad):
    """Kıl: kabuklar sadeleşir; kartlar yakında hepsi, ortada üçte biri (genişleyerek), uzakta hiç"""
    T = g['T']
    kabuk, kart, ortu, i = [], [], {}, 0
    for a, n, v0, v1 in g['grup']:
        if a.startswith('ortu'):
            ortu[int(a[4:])] = (T[i : i + n], v0)
        else:
            (kabuk if a in ('kabuk', 'sacizgara') else kart).append((a, T[i : i + n], v0, v1))
        i += n
    KT = np.concatenate([t for _, t, _, _ in kabuk])
    Q = g['P'] * np.where(g['B'] == 2, 1.25, 1.0)[:, None]

    def sade(T, ek, hedef):
        K = f'{IS}/ara/{ad}-{ek}'
        os.makedirs(K, exist_ok=True)
        f = lambda a: np.ascontiguousarray(a, np.float32).tobytes()
        with open(K + '/ag.bin', 'wb') as h:
            h.write(f(g['P']) + f(g['N'] * 0.5) + f(g['X'] / 1024 * 0.7) + f(Q) + np.ascontiguousarray(T, np.uint32).tobytes())
        json.dump(dict(n=len(g['P']), t=len(T), hedef=hedef), open(K + '/ag.json', 'w'))
        subprocess.run(['node', BURASI + '/lod.mjs', K], check=True)
        o = np.fromfile(K + '/lod.bin', np.uint32).reshape(-1, 3).astype(np.int64)
        say = json.load(open(K + '/lod.json'))
        L, i = {}, 0
        for a in hedef:
            L[a] = o[i : i + say[a][0]]
            i += say[a][0]
        return L

    # yakında saç ızgarası olduğu gibi kalır; sadeleşen yalnız sakal kabuğu (ve topuz)
    L = sade(KT, 'kil', dict(o=350, u=140))
    YT = [t for a, t, _, _ in kabuk if a == 'kabuk']
    L['y'] = np.concatenate([t for a, t, _, _ in kabuk if a == 'sacizgara'] + ([sade(np.concatenate(YT), 'kily', dict(y=min(480 if 2 in g['B'] else 220, sum(map(len, YT)))))['y']] if YT else []))
    P = g['P'].copy()
    L['y'] = np.concatenate([L['y']] + [t for _, t, _, _ in kart] + [t for t, _ in ortu.values()])

    def seyrek(kat, satir, sut=OSUT, sat=OSAT):
        """Uzun sakal örtüsünün seyrek ızgarası"""
        v0, Y = ortu[kat][1], []
        for a in range(0, sut, 2):
            for j, k in zip(satir[:-1], satir[1:]):
                p, r, s, t = (v0 + c * (sat + 1) + e for c, e in ((a, j), (a, k), (a + 2, k), (a + 2, j)))
                Y += [[p, r, s], [p, s, t]]
        return np.array(Y)

    # orta düzey: ayrı köşeler (geniş kartlar)
    P2 = P.copy()
    sec = []
    for j, (a, t, v0, v1) in enumerate(kart):
        if a == 'kirpik' or (j * 0.61803) % 1 > 0.30:
            continue
        m = (P[v0:v1:2] + P[v0 + 1 : v1 : 2]) / 2
        P2[v0:v1:2] = m + (P[v0:v1:2] - m) * 1.9
        P2[v0 + 1 : v1 : 2] = m + (P[v0 + 1 : v1 : 2] - m) * 1.9
        sec.append(t)
    L['o'] = np.concatenate([L['o']] + sec + ([seyrek(0, [0, 1, 2, 4]), seyrek(2, [0, 1, 2, 4])] if ortu else []))
    if ortu:
        L['u'] = np.concatenate([L['u'], seyrek(1, [0, 2, 4])])
    return L, {'y': P, 'o': P2, 'u': P}
