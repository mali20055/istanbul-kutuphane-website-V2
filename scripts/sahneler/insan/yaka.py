"""Giysinin boyun açıklığındaki tırtıklı kesim kenarını yumuşatır: pisir.py'den SONRA, lod.mjs'den ÖNCE.  python yaka.py g-sehirli ...
Başı kesilen kaynağın yakası üçgen üçgen kopuktur. Açık kenar boyunca köşeler komşularının ortasına çekilir, arkasındaki iki halka onu yarı yarıya izler.
Yalnız yer değişir (son/<ad>.p); UV, üçgen ve damga aynı kalır. Özgün yer <ad>.p0'da durur, yeniden çalıştırmak aynı sonucu verir."""
import json
import os
import shutil
import sys

import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

from ag import ARA, kaynakla

for ad in sys.argv[1:]:
    K = f'{ARA}/son/{ad}'
    if not os.path.exists(K + '.p0'):
        shutil.copy(K + '.p', K + '.p0')
    P = np.fromfile(K + '.p0', np.float32).reshape(-1, 3).astype(float)
    T = np.fromfile(K + '.t', np.uint32).reshape(-1, 3).astype(int)
    D = json.load(open(K + '.json'))['duzey']
    ust = P[:, 1].max()
    toplam = 0
    for d, (a, b) in D.items():
        t = T[a:b]
        kul = np.unique(t)
        w = np.full(len(P), -1)
        w[kul] = kaynakla(P[kul])
        n = w.max() + 1
        X = np.zeros((n, 3))
        X[w[kul]] = P[kul]
        e = np.sort(np.stack([w[t], w[np.roll(t, -1, 1)]], -1).reshape(-1, 2), 1)
        q, s = np.unique(e, axis=0, return_counts=True)
        q = q[q[:, 0] != q[:, 1]] if (q[:, 0] == q[:, 1]).any() else q
        s = s[: len(q)]
        k = q[s == 1]
        if not len(k):
            continue
        _, c = connected_components(coo_matrix((np.ones(len(k)), (k[:, 0], k[:, 1])), shape=(n, n)), directed=False)
        kn = np.unique(k)
        boy = np.bincount(c[kn], minlength=c.max() + 1)
        ort = np.bincount(c[kn], X[kn, 1], minlength=c.max() + 1) / np.maximum(boy, 1)
        sec = np.zeros(n, bool)
        sec[kn] = (boy[c[kn]] >= 8) & (ort[c[kn]] > ust - 0.17) & (X[kn, 1] > ust - 0.2)
        kk = k[sec[k].all(1)]
        if not len(kk):
            continue
        i, j = np.r_[kk[:, 0], kk[:, 1]], np.r_[kk[:, 1], kk[:, 0]]
        say = np.maximum(np.bincount(i, minlength=n), 1)[:, None]
        Y = X.copy()
        for tur in range(14):  # Taubin: yumuşar ama büzülmez
            o = np.stack([np.bincount(i, Y[j, m], minlength=n) for m in range(3)], 1) / say
            Y[sec] += (o - Y)[sec] * (0.5 if tur % 2 == 0 else -0.42)
        fark = Y - X
        u = np.linalg.norm(fark, axis=1)
        fark *= np.minimum(1, 0.03 / np.maximum(u, 1e-9))[:, None]
        sabit = sec.copy()
        gi, gj = np.r_[q[:, 0], q[:, 1]], np.r_[q[:, 1], q[:, 0]]
        for pay in (0.55, 0.5):
            kom = sabit[gj] & ~sabit[gi]
            s_ = np.bincount(gi[kom], minlength=n)
            o = np.stack([np.bincount(gi[kom], fark[gj[kom], m], minlength=n) for m in range(3)], 1) / np.maximum(s_, 1)[:, None]
            yeni = s_ > 0
            fark[yeni] = o[yeni] * pay
            sabit |= yeni
        P[kul] += fark[w[kul]]
        toplam += int(sec.sum())
    P.astype(np.float32).tofile(K + '.p')
    print(ad, 'yaka köşesi', toplam)
