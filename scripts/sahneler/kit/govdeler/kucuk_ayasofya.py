"""Küçük Ayasofya (Sergios ve Bakkhos). Cephe -Y = batı (narteks), +X güney. Ölçü: van Millingen Fig. 23, 26, 28-29. Kubbe merkezi (-1.6, .15).
hal='1453': kemerli pencereler, haç, atriyum duvarı; hal='1890': dikdörtgen pencereler, alem güneyde örülmüş kemerler (son cemaat revağı ve minare 4-dersaadet-1890/kucuk-ayasofya/build.py'de)."""
from _kilise import *
def cekirdek90(m, R=9.4, Zk=17.3, n=16, esk=False, Zt=21.5, Zp=14.9):
    """Zk saçak, Zt kubbe tepesi, Zp alt kademe. van Millingen Fig. 26 kesiti, 17,3 / 21,5 m (B). İki dönemde aynı kütle; esk: kemerli pencere ve haç (1453). (van Millingen GD fotoğrafı, Sébah 04): dış duvarın üstünde iki kat hâlinde yükselen saçaklı çekirdek. Pencereli 8 yüzün arasında saçağa kadar çıkan üst ayak ve önünde kendi saçağı olan alt kademe."""
    xy = cokgen(R, n); Lk = 2 * R * math.tan(pi / n); sac = [(0, 0), (.09, .07), (.09, .15), (.22, .24), (.22, .34)]; ls = 1 if m.lod == 0 else 0
    with m.part('cekirdek'):
        m.cevre(xy, 12.6, Zk, 'tugla', {i: [P(Lk / 2, Zk - 15.6, 1.3, 2.3, d=.3) if esk else P(Lk / 2, Zk - 15.7, 1.3, 2.3, d=.25, dolgu='p-osmanli')] for i in range(1, n, 2)}); m.silme(xy, Zk - .34, sac, 'kemer', lodmax=0)
        def ayak(r0, r1, w, z0, z1, za, ek=.24):                              # gövde + tuğla saçak + kurşun sırt (za: sırtın arka kotu)
            K = [(r0, -w), (r1, -w), (r1, w), (r0, w)]
            for a, b in zip(K, K[1:]): m.duvar(a, b, z0, z1, 'tugla')
            if ls: m.silme(K, z1 - .34, sac, 'kemer', kapali=False)
            e = ek if m.lod < 2 else .1; t = z1 + .07; A = [(r0, -w - e), (r1 + e, -w - e), (r1 + e, w + e), (r0, w + e)]
            if m.lod < 2: [m.poly([(*a, z1), (*b, z1), (*b, t), (*a, t)], 'kursun') for a, b in zip(A, A[1:])]; m.poly([(*A[3], z1), (*A[2], z1), (*A[1], z1), (*A[0], z1)], 'kemer')
            m.poly([(*A[1], t), (*A[2], t), (r0, w + e, za), (r0, -w - e, za)], 'kursun')
            if za > t + .01: m.poly([(*A[0], t), (*A[1], t), (r0, -w - e, za)], 'kursun'); m.poly([(*A[2], t), (*A[3], t), (r0, w + e, za)], 'kursun')
        for i in range(8):
            with m.at(0, 0, 0, 45 * i + 22.5 - 90):
                ayak(R - .1, R + 1.05, 1.5, 12.8, Zk, Zk + .3)
                ayak(R + .9, R + 2.35, 1.95, 12.2, Zp, Zp + .45)
                if m.lod == 0:                                                # alt kademenin iki ucunda köşe plasteri, ortası girintili
                    for s in (-1, 1): m.box(R + 2.3, min(s * 1.2, s * 1.95), 12.2, R + 2.5, max(s * 1.2, s * 1.95), Zp - .34, 'tugla')
    with m.part('kubbe'):
        dalgali_kubbe(m, R, 16, Zk, Zt, 'kursun', 0., .35, 8, 3, .16, ici=.06)
        if esk: hac(m, 0, 0, Zt - .05, 1.5); return
        m.torna([(1.0, Zt - .15), (.95, Zt + .2), (.6, Zt + .55), (.2, Zt + .7)], 12, 'kursun', en_az=5); m.alem(0, 0, Zt + .65, 3.1, 'yaldiz')     # kubbe tepesinde dilimli kurşun göbek
@uzakla
def kur(m, hal='1453'):
    kapsa(m, duvar=('tugla-kalin', dict(sira=((11, 'tugla', .10), (1, 'tas', .24)), uzun=(.35, .7))), tugla=('tugla-kalin', dict(yama=.04, seed=35, akinti=.16)), tas=('kesme-yasli', dict(tas='#B9AD98'))); tasarruf(m, 12., 7); esk = hal == '1453'
    W = (lambda u, v, w=1.3, h=2.6, **k: P(u, v, w, h, **k)) if esk else (lambda u, v, w=1.3, h=2.6, **k: Op(u, v + .1, w * .85, h * .72, 'dik', derin=.2, dolgu='p-osmanli', cerceve=('mermer', .14, .05)))
    x0, x1, y0, y1, Z = -12.8, 16., -13.3, 14.3, 12.0
    with m.at(-1.6, .15):
        with m.part('kabuk'):
            L = y1 - y0; bw = x1 - x0; dw = [Op(bw / 2 + 12.8 - 3.2 + x, v, 1.3, 2.6, 'kemer', derin=.3, dolgu='pen', kemer=K1) for x in () for v in ()]
            m.duvar((x1, y1), (x0, y1), 0, Z, 'duvar', [W(x1 - x, v) for x in (-10.4, -7.0, 7.4, 11.6) for v in (2.4, 7.9)])
            m.duvar((x0, y1), (x0, y0), 0, Z, 'duvar', [W(L * (i + .5) / 6, v) for i in range(6) for v in (2.4, 7.9)])
            m.duvar((x0, y0), (x1, y0), 0, Z, 'duvar', [W(1.4, 7.9), W(bw - 1.6, 7.9), W(bw - 1.6, 2.4)])
            n = 6; e = L / n; m.duvar((x1, y0), (x1, y1), 0, Z, 'duvar', [Op(e * (i + .5), .3, 3.1, 9.2, 'kemer', derin=.9 if esk else .16, dolgu='tas' if esk else 'duvar', kemer=('kemer', .42, .05), uzakta=esk) for i in range(n if esk else n - 2)] + ([] if esk else [W(e * (i + .5), v) for i in (n - 2, n - 1) for v in (2.2, 7.4)]))   # güney çift duvar: kemerli girintiler
            if m.lod < 2 and esk:                                                # 1890'da girintiler örülmüş, düz tuğla yüz
                xi = x1 - (.88 if m.lod == 0 else -.08)
                for i in range(n):
                    y = y0 + e * (i + .5)
                    for v in (2.2, 6.6): m.duvar((xi, y - .9), (xi, y + .9), v - .2, v + 2.6, 'tas', [W(.9, .2, 1.1, 2.0, k=0)])
            kirpi(m, dikd(x0, y0, x1, y1), Z - .42)
        with m.part('galeri-dami'):
            Zd, q = 13.45, 6.6; a = dikd(x0 - .35, y0 - .35, x1 + .35, y1 + .35); b = dikd(-q, -q, q, q)
            for i in range(4): j = (i + 1) % 4; m.poly([(*a[i], Z + .02), (*a[j], Z + .02), (*b[j], Zd), (*b[i], Zd)], 'kursun'); m.poly([(*a[i], Z - .12), (*a[j], Z - .12), (*a[j], Z + .02), (*a[i], Z + .02)], 'kursun') if m.lod < 2 else None
        cekirdek90(m, esk=esk)                                                # saçaklı çekirdek, kademeli payandalar, kubbe
        with m.part('apsis'), m.at(.4, y1):
            apsis(m, 4.75, 3, 0, 12.3, 'tugla', lambda i, L: [W(L / 2, 1.9, 1.9, 3.3), W(L / 2, 7.2, 2.0, 3.3)], 14.9 if esk else 13.9)
        with m.part('narteks'):
            a, b, c = -10., 12.8, -19.5; z = 10.6; w = b - a
            m.duvar((a, c), (b, c), 0, z, 'duvar', [kapi_m(w * (i + .5) / 5, 0, 2.0 if i == 2 else 1.5, 3.4 if i == 2 else 2.8) for i in range(5)] + [W(w * (i + .5) / 5, 6.8, 1.5, 2.5) for i in range(5)])
            m.duvar((b, c), (b, y0), 0, z, 'duvar', [W(3.1, 2.4), W(3.1, 6.9)], tepe=[(6.2, 12.0), (0, z)]); m.duvar((a, y0), (a, c), 0, z, 'duvar', [W(3.1, 2.4), W(3.1, 6.9)], tepe=[(6.2, z), (0, 12.0)])
            m.poly([(a - .3, c - .35, z - .06), (b + .3, c - .35, z - .06), (b + .3, y0, 12.1), (a - .3, y0, 12.1)], 'kiremit'); kirpi(m, [(a, c), (b, c)], z - .42, 'kemer', False)
            if m.lod < 2: [m.poly([(x, c - .35, z - .22), (x, y0, 11.94), (x, y0, 12.1), (x, c - .35, z - .06)][::s], 'ahsap') for x, s in ((b + .3, 1), (a - .3, -1))]
