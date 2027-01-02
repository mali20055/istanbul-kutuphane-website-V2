"""Yayında olan bir giysiden yenisini türetir (kaynak model yeniden kesilmez). uret.sh'nin 'kes, bagla, temizle' adımlarının yerine geçer.
  python turet.py yen <yeni>      kısa kollu giysiye bileğe inen kol takar: son/<yeni>.npz, doku/<yeni>-*.ayr.png, isaret/<yeni>.json
  python turet.py kopya <yeni>    ağ aynı kalır, yalnız dokusu değişecek giysi (örgü zırh)
  python turet.py orgu <yeni>     yayinla + duzle + yaka'dan SONRA, lod'dan ÖNCE: istenen yere örgü zırh halkası pişirir (renk, normal, maske, bölge)
  python turet.py post <ad>       yayinla + duzle + yaka'dan SONRA, lod'dan ÖNCE: 1. bölge tüyü alınmış deri, 2. bölge tüylü post olur (Neolitik köy)
Tarifler TARIF'te. Sıra: turet yen|kopya → melez yayinla → duzle → yaka → (turet orgu) → lod"""
import json
import os
import shutil
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree

from ag import ARA, BURA, birim, isaretler, tara
from uydur import NO, Beden

# orgu: 1 olan yer halkalı. no: bölge, kol: kol kemikleri, bacak: diz ve baldır, y: (alt, üst) metre
TARIF = {
    'g-saray': dict(kaynak='g-memur', yen=1),
    'g-tunik': dict(kaynak='g-azap', yen=1, bas=1.15, golge=0.25, kalin=0.7),
    'g-orgu': dict(kaynak='g-tunik', orgu=lambda q: q['no'] == 1),
    'g-sovalye': dict(kaynak='g-tunik', orgu=lambda q: ((q['no'] == 1) & (q['kol'] | (q['y'] < 0.56))) | (q['no'] == 2)),
}
KOL = ['upperarm_', 'lowerarm_', 'hand_']


def yen_dokusu(ad, k_, A, z, no, ao):
    """Atlasa 512 piksel genişliğinde bir şerit ekler: kaynağın en temiz kumaş karesinden döşenmiş iki kol (üstte sol, altta sağ). ao: kol başına (boy, çevre) örtülme."""
    im = {u: np.asarray(Image.open(f'{ARA}/doku/{k_}-{u}.ayr.png')) for u in ('renk', 'normal', 'maske', 'bolge')}
    S = im['renk'].shape[0]
    t, _ = tara(z['U'], z['T'], S)
    sira = np.array([b.get('no', 0) for b in A['bolge']])
    u_ = np.maximum(t, 0)
    m = (t >= 0) & (sira[z['bolge']][u_] == no) & (z['ao'][z['T'][u_, 0]] > 0.35)
    c = z['P'][z['T']].mean(1)[u_]  # ada sınırı: komşu pikselin üçgeni 3B'de uzaksa
    for e in (0, 1):
        m &= np.linalg.norm(c - np.roll(c, 1, e), axis=-1) < 0.03
    d = nd.distance_transform_cdt(nd.binary_opening(m, iterations=1), 'chessboard')
    y, x = np.unravel_index(d.argmax(), d.shape)
    r = int(d.max() * 0.94)
    print('  kumaş karesi', 2 * r, 'px')
    for u, v in im.items():
        k = S // v.shape[0]
        H, G = v.shape[0], 512 // k
        if u == 'renk':
            p = v[y - r : y + r, x - r : x + r].astype(float)
            ort = np.median(p, (0, 1))
            p = p / np.maximum(nd.gaussian_filter(p, (5, 5, 0), mode='mirror'), 1) * ort  # dokuma kalır, leke kalmaz
            p = nd.zoom(p, (2, 2, 1), order=1)
            p = np.concatenate([np.concatenate([p, p[:, ::-1]], 1), np.concatenate([p[::-1], p[::-1, ::-1]], 1)], 0)
            s_ = np.tile(p, (H // p.shape[0] + 1, G // p.shape[1] + 1, 1))[:H, :G]
        elif u == 'bolge':
            s_ = np.tile((np.arange(3) == no - 1) * 255.0, (H, G, 1))
        elif u == 'normal':
            s_ = np.tile([128.0, 128, 255], (H, G, 1))
        else:
            s_ = np.tile([215.0, 0, 255], (H, G, 1))
        if u in ('renk', 'maske'):
            o = np.concatenate([nd.zoom(q, (H / 2 / q.shape[0], G / q.shape[1]), order=1)[: H // 2, :G] for q in ao])
            if u == 'maske':
                s_[..., 2] *= o
            else:
                s_ = s_ * (0.62 + 0.38 * o)[..., None]
        Image.fromarray(np.concatenate([v, np.clip(s_, 0, 255).astype(np.uint8)], 1)).save(f'{ARA}/doku/{ad}-{u}.ayr.png')
    return S / (S + 512)


def yen(ad):
    t = TARIF[ad]
    k_, A = t['kaynak'], isaretler(t['kaynak'])
    z = dict(np.load(f'{ARA}/son/{k_}.npz'))
    B = Beden(A['sinif'])
    bi = [i for i, b in enumerate(A['bolge']) if b.get('no') == t['yen']][0]
    aolar = []
    ek = {k: [z[k]] for k in ('P', 'N', 'U', 'T', 'W', 'ao', 'ten', 'bolge', 'w')}
    say, ws = len(z['P']), z['w'].max() + 1
    nA, nT = 44, 84
    for si, y in enumerate('lr'):
        S, E, H = (B.J[NO[q + y]] for q in KOL)
        yol = lambda s: np.where((s < 1)[:, None], S + (E - S) * s[:, None], E + (H - E) * (s[:, None] - 1))  # 0 omuz, 1 dirsek, 2 bilek
        s = np.linspace(t.get('bas', 0.3), 1.93, nT)
        m = yol(s)
        m = np.stack([nd.gaussian_filter1d(m[:, i], 3, mode='nearest') for i in range(3)], 1)
        ek_ = birim(np.gradient(m, axis=0))
        on = birim(np.array([0, 0, 1.0]) - ek_ * ek_[:, 2:])
        yan = np.cross(ek_, on)
        a = np.linspace(0, 2 * np.pi, nA, endpoint=False)
        yon = np.cos(a)[None, :, None] * on[:, None] + np.sin(a)[None, :, None] * yan[:, None]
        # kolun çevresi: yönde en dışarıdaki ten
        kw = B.W[:, [NO[q + y] for q in KOL] + [NO['clavicle_' + y]]].sum(1) > 0.5
        Q, QW = B.P[kw], B.W[kw]
        R = np.zeros((nT, nA))
        for i in range(nT):
            v = Q - m[i]
            h = np.abs(v @ ek_[i])
            n = h < 0.02
            if n.sum() < 4:
                continue
            r = v[n] - (v[n] @ ek_[i])[:, None] * ek_[i]
            uz = np.linalg.norm(r, axis=1)
            co = (r / np.maximum(uz, 1e-6)[:, None]) @ yon[i].T
            g = np.where(co > 0.8, uz[:, None] * co, 0)
            R[i] = g.max(0)
            R[i][R[i] == 0] = np.median(uz)
        R = np.minimum(R, 0.075)
        R = nd.gaussian_filter(R, (2, 1.5), mode=('nearest', 'wrap'))
        bol = np.interp(s, [0.3, 0.55, 0.95, 1.35, 1.75, 1.93], [0.006, 0.013, 0.017, 0.016, 0.008, 0.006]) * t.get('kalin', 1)
        # kıvrım: dirsekte ve bilekte halka, üst kolda eğik
        f = 0.0032 * np.sin(s[:, None] * 46 + 1.7 * np.sin(a + si) + 0.8 * np.sin(2 * a)) * np.interp(s, [0.5, 0.95, 1.3, 1.6, 1.93], [0.1, 1, 0.55, 1, 0.5])[:, None]
        f += 0.0028 * np.sin(s[:, None] * 17 + 2 * a + si * 2)
        r = R + bol[:, None] + f
        V = m[:, None] + yon * r[..., None]
        # yen ağzı içe döner
        V = np.concatenate([V, V[-1:] - (V[-1:] - m[-1]) * 0.1 + ek_[-1] * 0.002, V[-1:] - (V[-1:] - m[-1]) * 0.16 - ek_[-1] * 0.02])
        nR = len(V)
        # dikişte köşe iki kez (UV)
        V = np.concatenate([V, V[:, :1]], 1)
        di, ix = cKDTree(Q).query(V.reshape(-1, 3), k=6)
        g = 1 / (di + 0.004)
        W = (QW[ix] * g[..., None]).sum(1) / g.sum(1)[:, None]
        el_ = NO['hand_' + y]
        W[:, NO['lowerarm_' + y]] += W[:, el_] * 0.7
        W[:, el_] *= 0.3
        W[:, NO['neck_01']] = 0
        np.put_along_axis(W, np.argsort(-W, 1)[:, 4:], 0, 1)
        W /= W.sum(1, keepdims=True)
        du, dv = np.gradient(V, axis=1), np.gradient(V, axis=0)
        N = birim(np.cross(du, dv))
        dis = np.sign((N[:nT, :nA] * yon).sum(-1).mean())
        N = N * dis
        N[:, -1] = N[:, 0] = birim(N[:, 0] + N[:, -1])
        i, j = np.meshgrid(np.arange(nR - 1), np.arange(nA), indexing='ij')
        e = nA + 1
        p00, p01, p10, p11 = i * e + j, i * e + j + 1, (i + 1) * e + j, (i + 1) * e + j + 1
        T = np.concatenate([np.stack([p00, p01, p11], -1).reshape(-1, 3), np.stack([p00, p11, p10], -1).reshape(-1, 3)])
        fn = np.cross(V.reshape(-1, 3)[T[:, 1]] - V.reshape(-1, 3)[T[:, 0]], V.reshape(-1, 3)[T[:, 2]] - V.reshape(-1, 3)[T[:, 0]])
        if (fn * N.reshape(-1, 3)[T[:, 0]]).sum() < 0:
            T = T[:, ::-1]
        boy_ = np.linspace(0, 1, nR)[:, None] * np.ones(e)
        cev = np.linspace(0, 1, e)[None] * np.ones((nR, 1))
        U = np.stack([0.8 + 0.2 * (0.02 + 0.96 * cev), 0.5 * (0.01 + 0.98 * boy_ + si)], -1).reshape(-1, 2)
        ao = np.interp(np.arange(nR), [0, int(nT * t.get('golge', 0.12)), nR - 3, nR - 2, nR - 1], [0.3, 0.95, 0.95, 0.6, 0.2])[:, None] * np.ones(e)
        kat_ = np.concatenate([f, f[-1:], f[-1:]])
        ao = ao * np.clip(0.78 + np.concatenate([kat_, kat_[:, :1]], 1) * 60, 0.35, 1)
        aolar.append(ao)
        kim = np.arange(nR)[:, None] * nA + np.arange(e) % nA
        ek['P'].append(V.reshape(-1, 3)); ek['N'].append(N.reshape(-1, 3)); ek['U'].append(U); ek['T'].append(T + say); ek['W'].append(W)
        ek['ao'].append(ao.reshape(-1)); ek['ten'].append(np.zeros(len(T), bool)); ek['bolge'].append(np.full(len(T), bi)); ek['w'].append(kim.reshape(-1) + ws)
        say += V.shape[0] * e
        ws += nR * nA
    o_ = yen_dokusu(ad, k_, A, z, t['yen'], aolar)
    ek['U'][0] = ek['U'][0] * [o_, 1]
    np.savez(f'{ARA}/son/{ad}.npz', **{k: np.concatenate(v) for k, v in ek.items()})
    yan_dosya(ad, k_, dict(A, kol='uzun', tureyen=k_), False)


def yan_dosya(ad, k_, A, doku=True):
    for u in ('renk', 'normal', 'maske', 'bolge') if doku else ():
        shutil.copy(f'{ARA}/doku/{k_}-{u}.ayr.png', f'{ARA}/doku/{ad}-{u}.ayr.png')
    d = json.load(open(f'{ARA}/son/{k_}.json'))
    json.dump(d, open(f'{ARA}/son/{ad}.json', 'w'), ensure_ascii=False)
    json.dump(A, open(f'{BURA}/isaret/{ad}.json', 'w'), ensure_ascii=False)
    print(ad, '←', k_)


def kopya(ad):
    k_ = TARIF[ad]['kaynak']
    shutil.copy(f'{ARA}/son/{k_}.npz', f'{ARA}/son/{ad}.npz')
    yan_dosya(ad, k_, dict(isaretler(k_), tureyen=k_))


def halka(p, n, eksen, r=0.0052):
    """Dörtte bir örgü: her sırada yarım adım kayan, dönüşümlü yatan halkalar. 3B yerden yükseklik (0..1)"""
    a = np.abs(n)
    # eksen: kolda kol boyu, gövdede düşey
    v = (p * eksen).sum(1)
    q = p - v[:, None] * eksen
    yz = a[:, 2] >= a[:, 0]
    u = np.where(yz, q[:, 0], q[:, 2])
    ax, ay = 2 * r * 1.02, r * 1.25
    h = np.zeros(len(p))
    for kat in (0, 1):
        s = np.round(v / (2 * ay) - kat / 2) + kat / 2
        x = u / ax - kat / 2
        x = (x - np.round(x)) * ax
        y = v - s * 2 * ay
        d = np.hypot(x, y * 0.92)
        tel = np.clip(1 - ((d - r * 0.98) / (r * 0.34)) ** 2, 0, 1) ** 0.5
        yat = 0.72 + 0.28 * np.clip((x if kat else -x) / r, -1, 1)  # halkanın bir yanı ötekinin altına girer
        h = np.maximum(h, tel * yat)
    return h


_GUR = np.random.default_rng(7).random((64, 64, 64))


def gur(p, s):
    """Sarmalı değer gürültüsü: p (n,3) metre, s eksen başına sıklık (1/m)"""
    q = np.asarray(p, float) * np.asarray(s, float)
    i = np.floor(q).astype(int)
    f = q - i
    f = f * f * (3 - 2 * f)
    c = 0
    for k in range(8):
        o = np.array([k & 1, k >> 1 & 1, k >> 2])
        c = c + _GUR[tuple(((i + o) % 64).T)] * np.prod(np.where(o, f, 1 - f), axis=1)
    return c


def post_tuyu(p):
    """Aşağı yatan tutam tutam tüy: 0 dip, 1 uç"""
    w = np.stack([gur(p + a, [22, 14, 22]) for a in (0, 3.1, 7.7)], 1) - 0.5
    q = p + w * [0.035, 0.0, 0.035]
    tut = gur(q + w * 0.02, [95, 26, 95])
    ince = gur(q, [300, 42, 300]) * 0.65 + gur(q + 5, [520, 90, 520]) * 0.35
    return np.clip(0.15 + 0.55 * (tut - 0.25) + 0.75 * (ince - 0.3), 0, 1)


def orgu(ad, tur='orgu'):
    t, A = TARIF.get(ad, {}), isaretler(ad)
    K, D = f'{ARA}/son/{ad}', f'{ARA}/doku/{ad}'
    for u in ('renk', 'normal', 'maske', 'bolge'):
        if not os.path.exists(f'{D}-{u}.orgusuz.png') or os.path.getmtime(f'{D}-{u}.ayr.png') > os.path.getmtime(f'{D}-{u}.orgusuz.png'):
            shutil.copy(f'{D}-{u}.png', f'{D}-{u}.orgusuz.png')
    im = {u: np.asarray(Image.open(f'{D}-{u}.orgusuz.png').convert('RGB')).astype(float) for u in ('renk', 'normal', 'maske', 'bolge')}
    oku = lambda u, ty, k: np.fromfile(f'{K}.{u}', ty).reshape(-1, k)
    P, N, U, T = oku('p', np.float32, 3).astype(float), oku('n', np.float32, 3).astype(float), oku('u', np.float32, 2).astype(float), oku('t', np.uint32, 3).astype(int)
    Wi, W = oku('b', np.uint8, 4).astype(int), oku('w', np.uint8, 4) / 255
    B = Beden(A['sinif'])
    S = im['renk'].shape[0]
    no, bar = tara(U, T, S)
    Y, X = np.where(no >= 0)
    b = np.clip(bar[Y, X], 0, 1)
    b /= b.sum(1, keepdims=True)
    ic = lambda V: np.einsum('nk,nk...->n...', b, V[T[no[Y, X]]])
    p, n = ic(P), birim(ic(N))
    kolW = [np.isin(Wi, [NO[q + y] for q in KOL]) * W for y in 'lr']
    kl, kr = (ic(v.sum(1)) for v in kolW)
    bb = np.stack([nd.zoom(im['bolge'][..., i], S // im['bolge'].shape[0], order=1) for i in range(3)], -1)[Y, X]
    yer = dict(no=np.where(bb.max(1) > 110, bb.argmax(1) + 1, 0), kol=np.maximum(kl, kr) > 0.45, y=p[:, 1], x=p[:, 0], z=p[:, 2])
    M = np.zeros((S, S))
    M[Y, X] = t['orgu'](yer) if tur == 'orgu' else yer['no'] > 0
    # tek tük piksel kalmasın
    i_ = nd.distance_transform_edt(no < 0, return_distances=False, return_indices=True)
    M = nd.median_filter(M[i_[0], i_[1]], 9)
    eks = np.tile([0, 1.0, 0], (len(p), 1))
    for y, w in (('l', kl), ('r', kr)):
        S_, E, H = (B.J[NO[q + y]] for q in KOL)
        eks[w > 0.45] = birim(H - S_)
    h = np.zeros((S, S))
    if tur == 'post':
        kurk = yer['no'] == 2
        buyuk = gur(p, [9, 6, 9]) * 0.6 + gur(p + 2, [21, 15, 21]) * 0.4
        gren = gur(p, [260, 260, 260]) * 0.6 + gur(p + 4, [90, 90, 90]) * 0.4
        h[Y, X] = np.where(kurk, post_tuyu(p), 0.5 + 0.22 * (gren - 0.5))
        KU, BU, GR = np.zeros((3, S, S))
        KU[Y, X], BU[Y, X], GR[Y, X] = kurk, buyuk, gren
    else:
        h[Y, X] = halka(p, n, eks)
    h = h[i_[0], i_[1]]
    # eski kumaşın açıklığı geniş ölçekte kalır (katlar okunur)
    l = im['renk'] @ [0.3, 0.59, 0.11]
    gen = nd.gaussian_filter(l, 10)
    gen = np.clip(gen / max(np.median(gen[no >= 0][M[no >= 0] > 0.5]), 1), 0.72, 1.25) if (M[no >= 0] > 0.5).any() else 1
    c = np.array([96, 95, 92.0]) * (0.2 + 0.95 * h)[..., None] * np.asarray(gen)[..., None]
    if tur == 'post':
        KU, BU, GR = (v[i_[0], i_[1]] for v in (KU, BU, GR))
        KU = nd.gaussian_filter(KU, 1.5)[..., None]
        gec = np.clip((BU - 0.38) / 0.24, 0, 1)[..., None]
        tuy = (np.array([78, 58, 41.0]) * (1 - gec) + np.array([146, 120, 88.0]) * gec) * (0.3 + 1.05 * h)[..., None]
        deri = np.array([122, 92, 62.0]) * (0.8 + 0.42 * BU + 0.16 * (GR - 0.5))[..., None]
        c = (tuy * KU + deri * (1 - KU)) * np.asarray(gen)[..., None]
    m = nd.gaussian_filter(M, 1.0)
    renk = im['renk'] * (1 - m[..., None]) + c * m[..., None]
    k = S // im['normal'].shape[0]
    kuc = lambda v, k: v.reshape(v.shape[0] // k, k, v.shape[1] // k, k, *v.shape[2:]).mean((1, 3))
    # normal: yüksekliğin atlas yönlerindeki eğimi (u sağa, v aşağı artar)
    px = np.sqrt(np.median(np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / np.maximum(np.abs(((U[T[:, 1]] - U[T[:, 0]]) * (U[T[:, 2]] - U[T[:, 0]])[:, ::-1] * [1, -1]).sum(1)), 1e-12))) / S
    print('  piksel', round(px * 1000, 2), 'mm, örgü payı', round(float(M[no >= 0].mean()), 2))
    hy, hx = np.gradient(nd.gaussian_filter(h, 0.7) * (0.0016 if tur == 'orgu' else 0.0035) / px)
    n0 = im['normal'] / 127.5 - 1
    mk = kuc(M, k)[..., None]
    g = np.stack([kuc(-hx, k), kuc(-hy, k)], -1)
    nn = n0.copy()
    nn[..., :2] = n0[..., :2] * (1 - (0.35 if tur == 'orgu' else 0.55) * mk) + g * mk
    nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
    ms, kb = im['maske'].copy(), S // im['maske'].shape[0]
    mm, hh = kuc(M, kb), kuc(h, kb)
    ms[..., 0] = ms[..., 0] * (1 - mm) + 112 * mm
    ms[..., 1] = ms[..., 1] * (1 - mm) + (120 + 110 * hh) * mm
    ms[..., 2] *= 1 - 0.35 * mm * (1 - hh)
    if tur == 'post':
        ms = im['maske'].copy()
        ms[..., 1] = ms[..., 1] * (1 - mm) + 225 * mm
    bo = im['bolge'] if tur == 'post' else im['bolge'] * (1 - kuc(M, S // im['bolge'].shape[0]))[..., None]
    for u, v in (('renk', renk), ('normal', (nn + 1) * 127.5), ('maske', ms), ('bolge', bo)):
        Image.fromarray(np.clip(np.round(v), 0, 255).astype(np.uint8)).save(f'{D}-{u}.png')


if __name__ == '__main__':
    for a in sys.argv[2:]:
        {'yen': yen, 'kopya': kopya, 'orgu': orgu, 'post': lambda a: orgu(a, 'post')}[sys.argv[1]](a)
