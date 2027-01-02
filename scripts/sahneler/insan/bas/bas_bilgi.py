"""bas/<id>.json: motorun okuduğu sayılar (BENIOKU.md) ve kişinin özellikleri."""
import numpy as np

from deri import l2srgb
from yol import YUZ


def bilgi(ad, r):
    k, d, D = r['k'], r['d'], r['D']
    P, K = d['beden'], __import__('ag').KANON[: len(d['beden'])]
    # alın çizgisi: bu kişinin kaşının 3 cm üstü; kafatası eni ve boyu o yükseklikte
    kas = np.median(P[(np.abs(np.abs(K[:, 0]) - 0.030) < 0.006) & (np.abs(K[:, 2] - 1.657) < 0.004) & (K[:, 1] < -0.12), 1])
    alin = kas + 0.030
    h = (np.abs(P[:, 1] - alin) < 0.010) & (K[:, 2] > 1.66)
    yuz = D.on & (D.z > 1.53) & (D.z < 1.70) & (D.ax < 0.06) & (D.kil < 0.15) & (D.agz < 0.1)
    c = l2srgb(np.median(D.C[yuz], 0))
    f = lambda v: [round(float(x), 4) for x in v]
    return dict(id=ad, sinif=k['sinif'], yas=k['yas'], sakal=k['sakal'], sac=k['sac'], basliksiz=k['basliksiz'], ten=k['ten'], sacRenk=k['sacRenk'],
                ten0='#%02x%02x%02x' % tuple(int(round(x * 255)) for x in np.clip(c, 0, 1)),
                goz=round(float(d['yuzJ']['eye_l'][1]), 4), kas=round(float(kas), 4), alin=round(float(alin), 4), tepe=round(float(P[:, 1].max()), 4),
                basEn=round(float(np.ptp(P[h, 0])), 4), basBoy=round(float(np.ptp(P[h, 2])), 4), basOrta=round(float((P[h, 2].max() + P[h, 2].min()) / 2), 4),
                yuzJ={a: f(d['yuzJ'][a]) for a in YUZ})
