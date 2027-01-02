"""Bir başı baştan sona üretir: ağ → deri → kıl → düzeyler → normal → GLB + KTX2.
python uret.py b-e01 [...]           yayın (2048 tuvalde boyanır, 1024 yazılır)
  --taslak   1024 tuval, yalnız önizleme levhası (<IS>/kare/<ad>.jpg), yayına yazmaz
  --kaba     1024 tuvalle yazar (biçim denemesi için hızlı)
  --kok <k>  yayın yerine bu klasöre"""
import os
import sys
import time

import numpy as np
from PIL import Image

from ag import kur_ag
from beden import IX
from cekirdek import Agac
from deri import Deri, l2srgb
from duzey import duzeyler, kil_duzeyleri, normal_pisir
from kil import SAC_RENK, Yuzey, boya, sac_ic, sac_sakal, tepe_sik
from kisiler import KISI
from tuval import Tuval
from yol import IS, YAYIN, ss

ADIM = ('taban', 'kan', 'kirisik', 'dudak', 'gozenek', 'kapak', 'eller', 'iris')


def kolsuz(d, T):
    """Kollu ağın üçgenlerinden bileğin 7 cm üstünde biten türü ayırır (kalanı giysinin kolu örter)"""
    u = np.min([np.linalg.norm(d['P'] - d['J'][IX('hand_' + s)], axis=1) for s in 'lr'], 0)
    return T[(d['ada'][T[:, 0]] != 20) | (u[T].min(1) < 0.065)]


def kur(ad, B, hizli=False):
    k = KISI[ad]
    d = kur_ag(k['sinif'], np.load(f'{IS}/ham/{ad}.npz')['P'], kol=True)
    yz = Yuzey(d)
    g, gri, alfa, kn = sac_sakal(yz, k)
    s = k['sacKil']
    d['gizli'] = ss(0.008, 0.016, sac_ic(d['K'], s.get('alin', 0), bool(s.get('ayrik')), k['deri']['tohum'])) * ss(0.5, 0.9, tepe_sik(d['K'], s)) * (d['ada'] == 0)
    KL, KP = kil_duzeyleri(g, ad)
    L = duzeyler(d, ad, dict(y=5950 - len(KL['y']), o=1350, u=440))  # yakın düzey kılla birlikte en çok 6000 üçgen
    tv = Tuval(d, B)
    D = Deri(tv, k)
    for f in ADIM:
        getattr(D, f)()
    boya(D, yz, k)
    if hizli:
        D.ao = np.ones((B, B), np.float32)
    else:
        i, KT = 0, []
        for a, n, *_ in g['grup']:
            if a in ('kabuk', 'sacizgara'):
                KT.append(g['T'][i : i + n])
            i += n
        KT = np.concatenate(KT)
        u, _, _ = yz.pa.yakin(g['P'])
        KT = KT[(u[KT] > 0.0045).all(1)]
        D.ortulme(Agac(np.concatenate([d['P'], g['P']]), np.concatenate([d['T'], KT + len(d['P'])])))
    D.bitir()
    nr = normal_pisir(d, L['y'], D.N, B)
    return dict(k=k, d=d, D=D, L=L, L0={a: kolsuz(d, t) for a, t in L.items()}, nr=nr, g=g, KL=KL, KP=KP, gri=gri, alfa=alfa, kn=kn, B=B)


def renk_l(h):
    c = np.array([int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)])
    return np.where(c < 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def parcalar(r, duzey='y'):
    """onizle.goruntu için parça listesi"""
    d, D, g = r['d'], r['D'], r['g']
    c = renk_l(SAC_RENK[r['k']['sacRenk']])
    gl = np.where(r['gri'] < 0.04045, r['gri'] / 12.92, ((r['gri'] + 0.055) / 1.055) ** 2.4)
    gl = np.clip(0.25 + gl * 3.4, 0.3, 1.8)  # insanIsik.ts ile aynı
    sr = l2srgb(np.clip(gl[..., None] * c, 0, 1))
    ten = dict(P=d['P'], N=d['N'], uv=d['X'] / 1024, T=r['L'][duzey], renk=np.clip(l2srgb(D.C), 0, 1), normal=r['nr'], maske=np.stack([D.R, D.kil, np.clip(D.ao, 0, 1)], -1), ten=1)
    km = np.stack([np.full(r['gri'].shape, 0.72, np.float32), 0 * r['gri'], np.clip(r['gri'] * 1.5, 0.3, 1)], -1)
    kl = dict(P=r['KP'][duzey], N=g['N'], uv=g['X'] / 1024, T=r['KL'][duzey], renk=sr, alfa=r['alfa'], normal=r['kn'], maske=km, ikiyuz=1)
    return [ten, kl]


def levha(r, yol, W=440, H=540, isiklar=('gunes', 'los'), yonler=(0, 40, 90), duzey='y', uzak=1.25, aci=18.5):
    from bak import levha as lv
    from onizle import goruntu

    d = r['d']
    y = d['yuzJ']['eye_l'][1]
    c = np.array([0, y - 0.035, 0.05])
    ag = Agac(d['P'], r['L'][duzey])  # motorda kıl gölge düşürmez
    ims = []
    for s in isiklar:
        for yon in yonler:
            a = np.radians(yon)
            ims.append(goruntu(parcalar(r, duzey), (c + uzak * np.array([np.sin(a), 0.03, np.cos(a)]), c, aci), W, H, s, golgeAg=ag))
    lv(ims, len(yonler), yol)


if __name__ == '__main__':
    taslak = '--taslak' in sys.argv
    B = 1024 if taslak or '--kaba' in sys.argv else 2048
    for ad in [a for a in sys.argv[1:] if a in KISI]:
        t = time.time()
        r = kur(ad, B, '--hizli' in sys.argv)
        print(ad, 'ten', {a: (len(r['L0'][a]), len(x)) for a, x in r['L'].items()}, 'kıl', {a: len(x) for a, x in r['KL'].items()}, round(time.time() - t, 1), 's', flush=True)
        if taslak:
            os.makedirs(IS + '/kare', exist_ok=True)
            Image.fromarray((np.clip(l2srgb(r['D'].C), 0, 1) * 255).astype(np.uint8)).save(f'{IS}/kare/{ad}-renk.jpg', quality=92)
            levha(r, f'{IS}/kare/{ad}.jpg')
            print('levha', round(time.time() - t, 1), flush=True)
        else:
            from yaz import dokular, yaz

            kok = sys.argv[sys.argv.index('--kok') + 1] if '--kok' in sys.argv else YAYIN
            os.makedirs(kok + '/bas', exist_ok=True)
            yaz(ad, r, r['L0'], False, kok)
            yaz(ad, r, r['L'], True, kok)  # kollu tür: aynı dokular, yalnız ağ farklı
            dokular(ad, r, kok)
            print('yazıldı', round(time.time() - t, 1), 's', flush=True)
