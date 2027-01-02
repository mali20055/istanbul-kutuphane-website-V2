"""Üretilen başı dosyalara yazar: GLB (y/o/u), KTX2 dokular, json."""
import json
import os
import subprocess

import numpy as np
from PIL import Image

from deri import l2srgb
from kil import KB
from yol import BURASI, IS

AT = 1024


def dortlu(W):
    """67 sütunlu ağırlık → en ağır dört kemik, toplam 255"""
    i = np.argsort(-W, 1)[:, :4]
    w = np.take_along_axis(W, i, 1)
    w = np.where(w < 0.01, 0, w)
    w = w / np.maximum(w.sum(1, keepdims=True), 1e-9) * 255
    q = np.floor(w).astype(int)
    q[:, 0] += 255 - q.sum(1)
    return np.where(q > 0, i, 0).astype(np.uint8), q.astype(np.uint8)


def topla(P, N, X, W, B, T):
    """Yalnız kullanılan köşeler"""
    v, t = np.unique(T, return_inverse=True)
    k, a = dortlu(W[v])
    b = np.zeros((len(v), 4), np.uint8)
    b[:, 0] = B[v]
    f = lambda q: np.ascontiguousarray(q, np.float32).tobytes()
    return len(v), len(T), f(P[v]) + f(N[v]) + f(X[v]) + k.tobytes() + a.tobytes() + b.tobytes() + t.astype(np.uint32).tobytes()


def kucult(a, n):
    """Kare dokuyu kutu ortalamasıyla n'e indirir"""
    k = a.shape[0] // n
    return a if k <= 1 else a.reshape(n, k, n, k, -1).mean((1, 3)).reshape((n, n) + a.shape[2:])


def geometri(ad, r, L, cikti, dokuOn):
    d, g = r['d'], r['g']
    K = f'{IS}/ara/{ad}'
    os.makedirs(K, exist_ok=True)
    par, ham = [], b''
    for dz in ('y', 'o', 'u'):
        n, t, h = topla(d['P'], d['N'], d['X'] / AT, d['W'], np.zeros(len(d['P'])), L[dz])
        par.append(dict(dugum=dz, malzeme='ten', n=n, t=t))
        ham += h
        n, t, h = topla(r['KP'][dz], g['N'], g['X'] / KB, g['W'], g['B'], r['KL'][dz])
        par.append(dict(dugum=dz, malzeme='kil', n=n, t=t))
        ham += h
    ort = dict(renk=[1, 1, 1], metal=0)
    mal = dict(ten=dict(ort, puruz=0.55, ikiyuz=False, tur='ten', doku=f'{dokuOn}-renk', normal=f'{dokuOn}-normal', maske=f'{dokuOn}-maske'), kil=dict(ort, puruz=0.62, ikiyuz=True, tur='kil', alfa=0.38, doku=f'{dokuOn}-kil', normal=f'{dokuOn}-kiln'))
    json.dump(dict(malzeme=mal, parca=par), open(K + '/parca.json', 'w'))
    open(K + '/parca.bin', 'wb').write(ham)
    subprocess.run(['node', BURASI + '/yaz.mjs', K, cikti], check=True)


def yaz(ad, r, L, kol, kok):
    from bas_bilgi import bilgi

    id_ = ad + ('+kol' if kol else '')
    geometri(id_, r, L, f'{kok}/bas/{id_}.glb', ad)
    json.dump(dict(bilgi(ad, r), id=id_, kol=kol), open(f'{kok}/bas/{id_}.json', 'w'), ensure_ascii=False, separators=(',', ':'))


def dokular(ad, r, kok):
    D = r['D']
    K = f'{IS}/ara/{ad}'
    u8 = lambda a: (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)
    # boyanmamış piksel kalmasın: sadeleşen üçgen dikişte ada dışına taşar, orası siyah çizgi görünürdü
    bos = D.C.sum(-1) < 1e-3
    if bos.any():
        from scipy.ndimage import distance_transform_edt

        j = tuple(distance_transform_edt(bos, return_distances=False, return_indices=True))
        D.C, D.R, D.kil, D.ao = D.C[j], D.R[j], D.kil[j], D.ao[j]
    C = kucult(D.C, AT)
    Image.fromarray(u8(l2srgb(C))).save(K + '/renk.png')
    n = kucult(r['nr'], AT) * 2 - 1
    n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-6)
    Image.fromarray(u8(n * 0.5 + 0.5)).save(K + '/normal.png')
    Image.fromarray(u8(np.stack([kucult(D.R, 512), kucult(D.kil, 512), kucult(D.ao, 512)], -1))).save(K + '/maske.png')
    Image.fromarray(u8(np.dstack([r['gri']] * 3 + [r['alfa']]))).save(K + '/kil.png')
    Image.fromarray(u8(kucult(r['kn'], 512))).save(K + '/kiln.png')
    os.makedirs(kok + '/doku', exist_ok=True)
    L = [(f'{K}/{a}.png', f'{kok}/doku/{ad}-{a}.ktx2', t, s, q) for a, t, s, q in (('renk', 'renk', 1024, 190), ('normal', 'normal', 1024, 190), ('maske', 'duz', 512, 110), ('kil', 'alfa', 1024, 120), ('kiln', 'normal', 512, 110))]
    json.dump([dict(girdi=a, cikti=c, tur=t, boy=s, kalite=q) for a, c, t, s, q in L], open(K + '/doku.json', 'w'))
    subprocess.run(['node', BURASI + '/dokular.mjs', K + '/doku.json'], check=True)
