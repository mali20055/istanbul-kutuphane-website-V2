"""Özgün başların ten dokusundaki pişmiş ışığı yatıştırır (yanakta, burunda, alında açık; şakakta, çenede koyu leke: yüz maske gibi durur).
kaynakbas.py kur <ad>'dan SONRA koşar: kbas/<ad>/renk.png → renk-duz.png → doku/k-<ad>-renk.ktx2, bas/k-<ad>.json ten0.
Düzeltme yüzeyin 3B komşuluğunda ölçülür (UV adaları değil), yalnız ten bölgesinde; kaş, göz çukuru, dudak ve kırışık kalır.
Kullanım: python yuzduz.py <ad...> | hepsi   (bir iş ~10 sn)"""
import glob, json, os, subprocess, sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree

BURA = os.path.dirname(os.path.abspath(__file__))
KB = os.environ['INSAN_ARA'] + '/kbas'
YAY = f'{BURA}/../../../public/tarih/sahne/insan'
# Yanağı yanlışlıkla kıl sayılmış başlar. Kahverengi saç ve sakal da 'ten gibi' göründüğünden bu düzeltme elle seçilir, hepsine uygulanmaz
GERI = {'4-kahveci', '3-zanaatkar-dukkanci'}
# Yaşmaklı baş: ağzı örten bez ten sayılmış, ten rengine boyanmasın
YASMAK = {'4-musluman-kadin-ferace'}
# Tepesi dazlak baş: saç sayılan gri, mavi lekeler ten olur; yanda ve ensede dibinden kesilmiş saçın gölgesi kalır
KEL = {'2-insaat-iscisi'}
Y3 = np.array([0.2126, 0.7152, 0.0722])
lin = lambda v: np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
srgb = lambda v: np.where(v <= 0.0031308, v * 12.92, 1.055 * np.maximum(v, 1e-9) ** (1 / 2.4) - 0.055)


def ag_oku(K):
    """parca.bin'deki üç düzey (her birinin UV adaları ayrıdır): yer, uv, üçgen"""
    ham, o, C = open(f'{K}/parca.bin', 'rb').read(), 0, []
    for q in json.load(open(f'{K}/parca.json'))['parca']:
        n = q['n']
        P = np.frombuffer(ham, np.float32, n * 3, o).reshape(-1, 3)
        U = np.frombuffer(ham, np.float32, n * 2, o + n * 24).reshape(-1, 2)
        C.append((P, U, np.frombuffer(ham, np.uint32, q['t'] * 3, o + n * 44).reshape(-1, 3)))
        o += n * 44 + q['t'] * 12
    return C


def yerler(C, boy):
    """Her dokunun 3B yeri (NaN: boş)"""
    Z = np.full((boy, boy, 3), np.nan, np.float32)
    for P, t, a, b, c in ((P, t, *(U[t] * boy - 0.5)) for P, U, T in C for t in T):
        x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int).clip(0, boy - 1)
        x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int).clip(0, boy - 1)
        d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9:
            continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        v = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d
        w = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d
        i = (v >= -0.02) & (w >= -0.02) & (v + w <= 1.02)
        Z[Y[i], X[i]] = (P[t[0]] * (1 - v[i] - w[i])[:, None] + P[t[1]] * v[i][:, None] + P[t[2]] * w[i][:, None])
    return Z


def yap(ad):
    K, id_ = f'{KB}/{ad}', f'k-{ad}'
    j = json.load(open(f'{YAY}/bas/{id_}.json'))
    gz = j['goz']
    im = np.asarray(Image.open(f'{K}/renk.png').convert('RGB')).astype(float) / 255
    boy = im.shape[0]
    R = lin(im)
    bol = np.asarray(Image.open(f'{K}/bolge.png').convert('RGB').resize((boy, boy), Image.BILINEAR)).astype(float) / 255
    Z = yerler(ag_oku(K), boy)
    dolu = np.isfinite(Z[..., 0])
    if ad in KEL:
        adim = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
        X, Yy, Zz = np.nan_to_num(Z[..., 0]), np.nan_to_num(Z[..., 1]) - gz, np.nan_to_num(Z[..., 2])
        orta = np.nanmedian(Z[..., 2])
        alin = dolu & (np.abs(X) < 0.03) & (Yy > 0.03) & (Yy < 0.05) & (Zz > orta)
        t0 = np.median(R[alin], 0)
        arka = adim(Zz, orta + 0.035, orta + 0.005)
        m = np.maximum(adim(Yy, 0.035 - 0.024 * adim(np.abs(X), 0.04, 0.055), 0.06 - 0.03 * adim(np.abs(X), 0.04, 0.055)), arka * adim(Yy, -0.03, 0.0)) * dolu
        m *= 1 - np.exp(-(((np.abs(X) - 0.078) / 0.014) ** 2 + ((Yy + 0.02) / 0.03) ** 2 + ((Zz - orta) / 0.03) ** 2))  # kulak kalsın
        r_ = np.random.default_rng(3)
        gr = sum(np.sin(np.stack([X, Yy, Zz], -1) @ (r_.normal(0, 1, 3) * 900) + r_.uniform(0, 6.3)) for _ in range(16)) / np.sqrt(8)
        dip = adim(Yy, 0.1, 0.045) * adim(np.abs(X) + arka * 0.05, 0.05, 0.072)
        h_ = t0 * np.exp(0.015 * gr)[..., None] * (1 - dip[..., None] * np.array([0.42, 0.34, 0.27]) * (1 + 0.05 * gr)[..., None])
        R = R * (1 - m[..., None]) + h_ * m[..., None]
        bol = bol * (1 - m[..., None]) + np.array([0, 1, 0]) * m[..., None]
        bos = nd.distance_transform_edt(~dolu, return_distances=False, return_indices=True)  # adaların arası: kenarda koyu çizgi kalmasın
        R, bol = R[bos[0], bos[1]], bol[bos[0], bos[1]]
    l = np.log(np.maximum(R @ Y3, 2e-3))
    if ad in YASMAK:
        yum = lambda m: np.clip((nd.gaussian_filter(m.astype(float), 2.5) - 0.35) / 0.3, 0, 1)[..., None]
        tn = (R[..., 0] > 1.9 * R[..., 2]) & (l > np.log(0.06))
        bol = np.zeros_like(bol) + np.array([0, 0, 1])
        for m, r in ((~tn & (l > np.log(0.1)), [1, 0, 0]), (tn, [0, 1, 0])):
            bol = bol * (1 - yum(m)) + np.array(r) * yum(m)
    ten = dolu & (bol[..., 1] > 0.85)
    # Esmer yanak ve çene yer yer kıl sayılmış: kıl koyuysa, ten gibi açık ve kızıl olan yer tene geri verilir
    on = lambda m: m & (Z[..., 1] > gz - 0.075) & (Z[..., 1] < gz + 0.05) & (np.abs(Z[..., 0]) < 0.06)
    r0 = np.median(l[on(ten)])
    kl = dolu & (bol[..., 2] > 0.5) & (Z[..., 1] < gz + 0.03)
    geri = 0
    if ad in GERI and kl.sum() > 2000 and np.median(l[kl]) < r0 - 1.1:
        sir = (l > r0 - 1.9) & (R[..., 0] > 2.0 * R[..., 2])
        q = Z[kl]
        oy = sir[kl].astype(float)
        sc = np.random.default_rng(1).permutation(len(q))[:60000]
        cok = np.clip((oy[sc][cKDTree(q[sc]).query(q, k=70)[1]].mean(1) - 0.3) / 0.4, 0, 1)
        ek = np.zeros(dolu.shape)
        ek[kl] = cok
        geri = int(cok.sum())
        ek = nd.gaussian_filter(nd.grey_dilation(ek, size=5), 1.5) * (bol[..., 0] < 0.3)
        bol = bol * (1 - ek[..., None]) + np.array([0, 1, 0]) * ek[..., None]
        ten = dolu & (bol[..., 1] > 0.85)
    p = Z[ten]
    yuz = (p[:, 1] > gz - 0.13) & (p[:, 2] > np.median(p[:, 2]))
    ort = (np.abs(p[:, 0]) < 0.06) & (p[:, 1] > gz - 0.075) & (p[:, 1] < gz + 0.05) & yuz
    # ölçüm noktaları: 2,5 mm ızgara
    _, sec = np.unique(np.round(p / 0.0025).astype(int), axis=0, return_index=True)
    lt = l[ten]
    # göz, kaş ve dudak ölçümü kirletmesin: komşuluğun ortancasından çok koyu olan sayılmaz
    ag = cKDTree(p[sec])
    d, i = ag.query(p[sec], k=60, distance_upper_bound=0.016)
    v = np.r_[lt[sec], np.nan][i]
    med = np.nanmedian(v, 1)
    ls = np.maximum(lt[sec], med - 0.12)
    ref = np.median(ls[ort[sec]]) if ort[sec].sum() > 50 else np.median(ls)
    d, i = ag.query(p, k=90, distance_upper_bound=0.03)
    g = np.where(np.isfinite(d), np.exp(-((np.minimum(d, 1) / 0.011) ** 2)), 0) + 1e-9
    gen = (g * np.r_[ls, ref][i]).sum(1) / g.sum(1)
    e = ref - gen
    duz = np.where(e < 0, e * 0.85, np.minimum(e, 1.2) * 0.7)
    goz = np.exp(-(((np.abs(p[:, 0]) - 0.032) / 0.022) ** 2 + ((p[:, 1] - gz) / 0.014) ** 2))
    dudak = np.exp(-((p[:, 0] / 0.03) ** 2 + ((p[:, 1] - gz + 0.073) / 0.011) ** 2))
    duz = np.where(duz > 0, duz * (1 - 0.7 * np.maximum(goz, dudak)), duz)
    # kalan küçük parlama: dar leke de komşusuna iner
    kal = lt - gen
    duz -= np.maximum(kal - 0.10, 0) * 0.6
    # sakalın sert sınırı: kılın dibinde 1 santim boyunca kıl gölgesi
    kil = dolu & (bol[..., 2] > 0.7) & (l < ref - 0.7)
    q = Z[kil]
    q = q[(q[:, 1] < gz - 0.03) & (q[:, 2] > np.median(p[:, 2]))]
    if len(q) > 400:
        dk, _ = cKDTree(q[:: 3]).query(p, distance_upper_bound=0.03)
        duz -= 0.42 * np.exp(-np.minimum(dk, 1) / 0.0045) * (p[:, 1] < gz - 0.02)
    D = np.zeros((boy, boy))
    D[ten] = duz
    ij = nd.distance_transform_edt(~ten, return_distances=False, return_indices=True)
    D = nd.gaussian_filter(D[ij[0], ij[1]], 1.2) * np.clip(bol[..., 1] * 1.3 - 0.1, 0, 1)
    R2 = np.clip(R * np.exp(D)[..., None], 0, 1)
    Image.fromarray(np.round(srgb(R2) * 255).clip(0, 255).astype(np.uint8)).save(f'{K}/renk-duz.png')
    Image.fromarray(np.round(bol * 255).clip(0, 255).astype(np.uint8)).resize((512, 512), Image.BOX).save(f'{K}/bolge-duz.png')
    m = np.zeros(ten.sum(), bool)
    m[ort] = True
    c = srgb(R2[ten][m].mean(0) if m.sum() > 500 else R2[ten].mean(0))
    h = '#' + ''.join('%02x' % int(round(x * 255)) for x in np.clip(c, 0, 1))
    kat = lambda RR: float(np.std(np.log(np.maximum(RR[ten][ort] @ Y3, 2e-3))))
    if '--dene' not in sys.argv:
        json.dump([dict(girdi=f'{K}/renk-duz.png', cikti=f'{YAY}/doku/{id_}-renk.ktx2', tur='renk', boy=1024, kalite=215), dict(girdi=f'{K}/bolge-duz.png', cikti=f'{YAY}/doku/{id_}-bolge.ktx2', tur='bolge', boy=256)], open(f'{K}/duz.json', 'w'))
        subprocess.run(['node', f'{BURA}/bas/dokular.mjs', f'{K}/duz.json'], check=True, capture_output=True)
        j['ten0'] = j['renk0']['2'] = h
        json.dump(j, open(f'{YAY}/bas/{id_}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{ad}: leke {kat(R):.2f} → {kat(R2):.2f}, ten0 {h}, geri {geri}', flush=True)


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if a == ['hepsi']:
        a = sorted(os.path.basename(f)[2:-5] for f in glob.glob(f'{YAY}/bas/k-*.json'))
    for x in a:
        try:
            yap(x)
        except Exception as h:
            print(x, 'HATA', repr(h)[:200], flush=True)
