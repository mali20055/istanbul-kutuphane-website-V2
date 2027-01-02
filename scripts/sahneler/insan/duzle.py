"""Kumaşa pişmiş geniş ışık lekelerini düzler: pisir.py'den SONRA (muhafızda zirh.py'den de sonra), lod.mjs'den ÖNCE.
python duzle.py g-sehirli o-bagdas ...
Koyu kaynak kumaş açık renge boyanınca pişmiş gölgeler lekeye döner. Açıklık ve ton, yüzey üstünde ~3 cm'lik komşulukla (aynı kumaş bölgesi
içinde) ortalamaya çekilir; ince kıvrım ve dokuma kalır, tekil parlak ve koyu noktalar kırpılır. Dağınık bölge haritası da yüzey üstünde toparlanır.
Özgün görüntü <ad>-*.duzsuz.png olarak saklanır; yeniden çalıştırmak aynı sonucu verir."""
import json
import os
import shutil
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree

from ag import ARA, tara
from boya import dogrusal, onalti

# ad: (kuvvet, yarıçap m, bölge toparlama yarıçapı m; 0: dokunma)
AYAR = {'o-bagdas': (0.85, 0.045, 0.035), 'o-katip': (0.9, 0.05, 0), 'g-muhafiz': (0.45, 0.03, 0), 'g-halk-kadin': (0.6, 0.03, 0.012), 'g-memur': (0.85, 0.035, 0.018), 'g-hamal': (0.95, 0.045, 0.014), 'g-sehirli': (0.75, 0.035, 0.02), 'o-sehirli': (0.75, 0.035, 0.02), 'g-yurttas': (0.95, 0.045, 0.01), 'o-yurttas': (0.95, 0.045, 0.01), 'o-memur': (0.85, 0.035, 0.018), 'o-halk-kadin': (0.6, 0.03, 0.012), 'g-yoksul-kadin': (0.9, 0.04, 0.012), 'g-kesis': (0.8, 0.04, 0.015), 'g-soylu': (0.85, 0.04, 0.012), 'o-soylu': (0.85, 0.04, 0.012), 'g-papaz': (0.5, 0.03, 0.01), 'g-efendi': (0.9, 0.04, 0.01), 'o-efendi': (0.9, 0.04, 0.01), 'g-elbise19': (0.9, 0.04, 0.01)}
# Yerel ortalamadan en çok bu kadar koyu (açığa boyanan kumaşta kir beneği güve yeniği gibi durur)
KIR = {'g-memur': 0.84, 'g-hamal': 0.72, 'g-diyakon': 0.7, 'g-yurttas': 0.72, 'o-yurttas': 0.72, 'o-memur': 0.84, 'g-yoksul-kadin': 0.74}
# Kucakta tek kumaş: kutunun (x0,y0,z0,x1,y1,z1) içi 1. bölge sayılır, öteki kumaşların yaması kalmaz
KUCAK = {'o-bagdas': (-0.17, 0.0, 0.05, 0.17, 0.29, 0.5)}


def oku(ad, t):
    y = f'{ARA}/doku/{ad}-{t}'
    if not os.path.exists(y + '.duzsuz.png'):
        shutil.copy(y + '.png', y + '.duzsuz.png')
    return np.asarray(Image.open(y + '.duzsuz.png').convert('RGB')).astype(float)


def srgb(v):
    v = np.clip(v, 0, 1)
    return np.where(v <= 0.0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - 0.055) * 255


for ad in sys.argv[1:]:
    K = f'{ARA}/son/{ad}'
    P, U = np.fromfile(K + '.p', np.float32).reshape(-1, 3).astype(float), np.fromfile(K + '.u', np.float32).reshape(-1, 2).astype(float)
    T = np.fromfile(K + '.t', np.uint32).reshape(-1, 3).astype(int)
    j = json.load(open(K + '.json'))
    kuvvet, r, rb = AYAR.get(ad, (0.75, 0.035, 0))
    renk, bolge = oku(ad, 'renk'), oku(ad, 'bolge') / 255
    S, Sb = renk.shape[0], bolge.shape[0]
    Yy, Xx = None, None
    no, bar = tara(U, T, Sb)
    Yb, Xb = np.where(no >= 0)
    pb = np.einsum('nk,nkj->nj', bar[Yb, Xb], P[T[no[Yb, Xb]]])
    yp = j['duzey']['y'][1]
    ust = no[Yb, Xb] < yp
    B = bolge[Yb, Xb]
    al = np.where(ust)[0][:: max(1, int(ust.sum() // 60000))]  # örnek noktalar
    ag = cKDTree(pb[al])
    en = lambda V: np.concatenate([V, np.clip(1 - V.sum(1, keepdims=True), 0, 1)], 1)
    if rb:
        d, i = ag.query(pb, k=48, distance_upper_bound=rb * 2)
        g = np.where(np.isfinite(d), np.exp(-((np.minimum(d, 1) / rb) ** 2)), 0)
        q = np.einsum('nk,nkj->nj', g, np.r_[en(B[al]), np.zeros((1, 4))][i]) / np.maximum(g.sum(1, keepdims=True), 1e-9)
        q = q**4
        B = (q / np.maximum(q.sum(1, keepdims=True), 1e-9))[:, :3]
        yeni = np.zeros((Sb, Sb, 3))
        yeni[Yb, Xb] = B
        ic = nd.distance_transform_edt(no < 0, return_distances=False, return_indices=True)
        bolge = yeni[ic[0], ic[1]]
        Image.fromarray(np.clip(np.round(bolge * 255), 0, 255).astype(np.uint8)).save(f'{ARA}/doku/{ad}-bolge.png')
    if ad in KUCAK:
        q = KUCAK[ad]
        ic_ = (pb >= q[:3]).all(1) & (pb <= q[3:]).all(1)
        B = B.copy()
        B[ic_] = [1, 0, 0]
        bolge = bolge.copy()
        bolge[Yb, Xb] = B
        ic = nd.distance_transform_edt(no < 0, return_distances=False, return_indices=True)
        bolge = bolge[ic[0], ic[1]]
        Image.fromarray(np.clip(np.round(bolge * 255), 0, 255).astype(np.uint8)).save(f'{ARA}/doku/{ad}-bolge.png')
    k = S // Sb
    lin = dogrusal(renk)
    ufak = np.maximum(lin.reshape(Sb, k, Sb, k, 3).mean((1, 3)), 5e-4)
    lo = np.log(ufak[Yb, Xb])
    E = en(B)
    # aynı kumaş bölgesindeki komşuların ağırlıklı ortalaması
    d, i = ag.query(pb, k=96)
    g = np.exp(-((d / r) ** 2)) * np.einsum('nj,nkj->nk', E, E[al][i]) + 1e-9
    g /= g.sum(1, keepdims=True)
    yer = np.einsum('nk,nkj->nj', g, lo[al][i])
    ag_ = E[al][:, :, None]
    ortalar = (lo[al][:, None] * ag_).sum(0) / np.maximum(ag_.sum(0), 1e-6)  # bölgenin genel ortası
    genel = E @ ortalar
    fark = np.clip(genel - yer, -1.3, 1.3) * kuvvet
    fark *= E[:, :3].sum(1, keepdims=True) if B.max() > 0 else 1  # bölge dışı (deri, ten, metal) dokunulmaz
    harita = np.zeros((Sb, Sb, 3))
    harita[Yb, Xb] = fark
    yerel = np.zeros((Sb, Sb, 3))
    yerel[Yb, Xb] = yer + fark
    bm = np.zeros((Sb, Sb, 1))
    bm[Yb, Xb] = E[:, :3].sum(1, keepdims=True)
    ic = nd.distance_transform_edt(no < 0, return_distances=False, return_indices=True)
    buyut = lambda v: nd.zoom(v[ic[0], ic[1]], (k, k, 1), order=1)
    y = np.log(np.maximum(lin, 2e-4)) + buyut(harita)
    yl = buyut(yerel)
    kir = np.clip(y - yl, np.log(KIR.get(ad, 0.58)), np.log(1.6)) + yl  # tekil nokta: yerel ortalamadan fazla sapamaz
    b = buyut(bm)
    lin2 = np.exp(y * (1 - b) + kir * b)
    Image.fromarray(np.clip(np.round(srgb(lin2)), 0, 255).astype(np.uint8)).save(f'{ARA}/doku/{ad}-renk.png')
    uf = lin2.reshape(Sb, k, Sb, k, 3).mean((1, 3))[Yb, Xb][ust]
    j['renk0'] = {q: onalti((uf * B[ust][:, int(q) - 1:int(q)]).sum(0) / max(B[ust][:, int(q) - 1].sum(), 1e-6)) for q in j['renk0']}
    json.dump(j, open(K + '.json', 'w'), ensure_ascii=False)
    print(ad, j['renk0'], 'ortalama düzeltme', round(float(np.abs(fark).mean()), 3), flush=True)
