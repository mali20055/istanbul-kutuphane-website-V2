"""Özgün başın yüzünü biçimlendirir: gerçek bir kişiyi andıran ya da birbirine fazla benzeyen başlar ayrı birer yüz olur.
kaynakbas.py kur <ad>'dan SONRA, yuzduz.py'den ÖNCE koşar; yuzduz.py'yi kendi çağırır. Özgün ağ ve doku kbas/<ad>/oz/ altında saklanır, hep ondan başlar.
Kullanım: python yuzbicim.py <ad...>      (ölçüler BICIM'de, milimetre ya da oran)"""
import json, os, shutil, subprocess, sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

from yuzduz import BURA, KB, YAY, ag_oku, lin, srgb, yap, yerler

# goz: göz aralığı (+ açılır), kas: kaş kemiği öne, kemer: burun kemeri, burunEn/burunBoy: burun genişliği ve ucu aşağı, cene: çene genişlik oranı,
# ceneBoy: ağız altı aşağı, ceneOn: çene ucu öne, yanak: dolgunluk, yuzEn: yüz genişlik oranı, tepe: saçın yüksekliği, egri: burun ve ağız eğriliği
# sakal: (kalınlık mm, yanak sınırı mm (gözün altında), koyuluk)
BICIM = {
    '2-zanaatkar-dukkanci': dict(goz=-2.2, kas=2.5, kemer=4.5, burunEn=0.34, burunBoy=4.5, cene=0.10, ceneBoy=-5, ceneOn=-3, yanak=4, yuzEn=0.05, tepe=-9, egri=1.6, sakal=(4, 56, 0.88)),
    '2-candidatus': dict(goz=2.6, kas=-2, kemer=-2.5, burunEn=0.16, burunBoy=6, cene=-0.15, ceneBoy=7, ceneOn=3, yanak=-3.5, yuzEn=-0.05, tepe=-5, egri=-0.6, sakal=(2.5, 60, 0.72)),
}


def alan(P, b, gz, zb):
    """Yer değiştirme (m). Boyunda ve ensede söner."""
    x, y, z = P.T[0], P.T[1] - gz, P.T[2]
    G = lambda v, m, s: np.exp(-(((v - m) / s) ** 2))
    S = lambda v, a, c: np.clip((v - a) / (c - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (c - a), 0, 1))
    on = S(z, zb - 0.125, zb - 0.06)  # kulağın önü
    boy = S(y, -0.165, -0.115)  # boyun sabit
    D = np.zeros_like(P)
    mm = 0.001
    ax, sx = np.abs(x), np.sign(x)
    D[:, 0] += sx * b['goz'] * mm * G(ax, 0.032, 0.02) * G(y, 0, 0.02) * on
    D[:, 2] += b['kas'] * mm * G(y, 0.018, 0.011) * G(x, 0, 0.05) * on
    brn = S(z, zb - 0.045, zb - 0.02) * G(x, 0, 0.017)
    D[:, 2] += b['kemer'] * mm * G(y, -0.014, 0.013) * G(x, 0, 0.011) * on
    D[:, 0] += x * b['burunEn'] * G(y, -0.04, 0.016) * brn
    D[:, 1] -= b['burunBoy'] * mm * G(y, -0.042, 0.014) * brn
    D[:, 0] += x * b['cene'] * G(y, -0.1, 0.04) * boy * S(z, zb - 0.15, zb - 0.08)
    D[:, 0] += x * b['yuzEn'] * boy * S(-y, -0.03, 0.01) * S(z, zb - 0.15, zb - 0.08)
    D[:, 1] -= b['ceneBoy'] * mm * S(-y, 0.055, 0.1) * boy * on
    D[:, 2] += b['ceneOn'] * mm * G(y, -0.11, 0.022) * G(x, 0, 0.03) * on
    D[:, 2] += b['yanak'] * 0.5 * mm * G(y, -0.045, 0.026) * G(ax, 0.042, 0.018) * on
    D[:, 0] += sx * b['yanak'] * 0.7 * mm * G(y, -0.05, 0.028) * G(ax, 0.055, 0.02) * on
    D[:, 1] += b['tepe'] * mm * S(y, 0.055, 0.12)
    D[:, 0] += b['egri'] * mm * (G(y, -0.035, 0.02) * brn - 0.8 * G(y, -0.073, 0.012) * G(x, 0, 0.03) * on)
    return D


def sakalMaske(Z, b, gz, zb):
    """0..1: bıyık, favori, çene altı; dudak açık kalır"""
    x, y, z = np.abs(Z[..., 0]), Z[..., 1] - gz, Z[..., 2]
    S = lambda v, a, c: np.clip((v - a) / (c - a), 0, 1)
    g = b['sakal'][1] / 1000
    sin = -g - 0.03 * np.clip(1 - x / 0.045, 0, 1) ** 1.0 + 0.07 * S(x, 0.056, 0.07) ** 1.5  # yanakta iner, şakakta saça kavuşur
    m = S(-(y - sin), -0.004, 0.012) * S(z, zb - 0.118, zb - 0.1)
    m *= S(y, -0.155, -0.135)
    ust = -0.054 - 0.28 * np.maximum(x - 0.008, 0)  # bıyık ağız köşesine doğru iner, orada sakala bağlanır
    alt = np.where(x < 0.022, -0.069, -0.1)
    biyik = S(x, 0.042, 0.034) * S(ust - y, -0.002, 0.005) * S(y - alt, -0.002, 0.002) * S(z, zb - 0.075, zb - 0.055)
    m = np.maximum(m, biyik)
    dudak = np.exp(-((x / 0.021) ** 4 + ((y + 0.0745) / 0.0075) ** 4))
    return m * (1 - dudak) * (1 - np.exp(-((x / 0.011) ** 4 + ((y + 0.088) / 0.004) ** 4)) * 0.25)


def bicim(ad):
    b, K = BICIM[ad], f'{KB}/{ad}'
    oz = f'{K}/oz'
    if not os.path.isdir(oz):
        os.makedirs(oz)
        for f in ('parca.bin', 'renk.png', 'bolge.png'):
            shutil.copy(f'{K}/{f}', oz)
    for f in ('parca.bin', 'renk.png', 'bolge.png'):
        shutil.copy(f'{oz}/{f}', K)
    id_ = f'k-{ad}'
    gz = json.load(open(f'{YAY}/bas/{id_}.json'))['goz']
    C = ag_oku(K)
    P0 = C[0][0]
    zb = P0[(np.abs(P0[:, 0]) < 0.012) & (np.abs(P0[:, 1] - gz + 0.04) < 0.012), 2].max()  # burun ucu
    # doku: sakal
    im = lin(np.asarray(Image.open(f'{K}/renk.png').convert('RGB')).astype(float) / 255)
    boy = im.shape[0]
    Z = yerler(C, boy)
    bos = ~np.isfinite(Z[..., 0])
    ij = nd.distance_transform_edt(bos, return_distances=False, return_indices=True)
    Z = Z[ij[0], ij[1]]
    bol = np.asarray(Image.open(f'{K}/bolge.png').convert('RGB').resize((boy, boy), Image.BILINEAR)).astype(float) / 255
    kl = (bol[..., 2] > 0.8) & (Z[..., 1] > gz + 0.03) & ~bos
    sac = np.median(im[kl], 0)
    M = sakalMaske(Z, b, gz, zb)
    # kıl: dikeyde uzun, yatayda ince gürültü, 3B yere bağlı
    r = np.random.default_rng(5)
    w = [(r.normal(0, 1, 3) * [1900, 300, 1900], r.uniform(0, 6.3)) for _ in range(24)]
    n = sum(np.sin(Z @ k + f) for k, f in w) / np.sqrt(12)
    kal = np.clip(M * 1.35 - 0.2 + 0.16 * n * (M > 0.02), 0, 1) * b['sakal'][2]
    R = im * (1 - kal[..., None]) + sac * np.exp(0.28 * n)[..., None] * kal[..., None]
    Image.fromarray(np.round(srgb(R) * 255).clip(0, 255).astype(np.uint8)).save(f'{K}/renk.png')
    bol = bol * (1 - kal[..., None]) + np.array([0, 0, 1]) * kal[..., None]
    Image.fromarray(np.round(bol * 255).clip(0, 255).astype(np.uint8)).resize((512, 512), Image.BOX).save(f'{K}/bolge.png')
    # ağ: yerler ve normaller (Jacobian'ın ters devriği)
    ham, o = bytearray(open(f'{K}/parca.bin', 'rb').read()), 0

    def yeni(P):
        q = P + alan(P, b, gz, zb)
        m = sakalMaske(P, b, gz, zb)
        y = np.stack([P[:, 0], np.minimum(P[:, 1] - gz + 0.07, 0) * 0.8, P[:, 2] - (zb - 0.09)], 1)
        return q + y / np.maximum(np.linalg.norm(y, axis=1), 1e-6)[:, None] * (m * b['sakal'][0] / 1000)[:, None]

    for q in json.load(open(f'{K}/parca.json'))['parca']:
        n_ = q['n']
        P = np.frombuffer(bytes(ham[o:o + n_ * 12]), np.float32).reshape(-1, 3).astype(float)
        N = np.frombuffer(bytes(ham[o + n_ * 12:o + n_ * 24]), np.float32).reshape(-1, 3).astype(float)
        h = 1e-4
        J = np.stack([(yeni(P + h * e) - yeni(P - h * e)) / (2 * h) for e in np.eye(3)], 2)
        N2 = np.einsum('nij,nj->ni', np.linalg.inv(J).transpose(0, 2, 1), N)
        N2 /= np.linalg.norm(N2, axis=1, keepdims=True)
        print(f"  {q['dugum']}: en çok {np.linalg.norm(yeni(P) - P, axis=1).max() * 1000:.1f} mm, en küçük belirteç {np.linalg.det(J).min():.2f}")
        ham[o:o + n_ * 12] = yeni(P).astype(np.float32).tobytes()
        ham[o + n_ * 12:o + n_ * 24] = N2.astype(np.float32).tobytes()
        o += n_ * 44 + q['t'] * 12
    open(f'{K}/parca.bin', 'wb').write(ham)
    print(' ', subprocess.run(['node', f'{BURA}/bas/yaz.mjs', K, f'{YAY}/bas/{id_}.glb'], check=True, capture_output=True, text=True).stdout.strip())
    yap(ad)


if __name__ == '__main__':
    for a in sys.argv[1:]:
        bicim(a)
