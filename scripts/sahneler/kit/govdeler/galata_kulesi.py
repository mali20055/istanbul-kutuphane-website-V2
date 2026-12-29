"""Galata Kulesi ortak gövdesi. govde(m): taş silindir (iki dönemde aynı); tepe(m): 1453'ün kemerli galeri katı, konsollu mazgallı korkuluğu, külahı, haçı.
V12: 1453 tepesi üç kademedir: alt konsol silmesi, kemerli galeri katı, konsol üstünde mazgallı korkuluk ve içinden çıkan külahlı kasnak. Taşan mazgallı galeri ve sivri
kırmızı koni Buondelmonti kopyalarındandır (B/C); kemerli kat, kullanıcının referans karesindeki biçimdir ve 1453 için TEMSİLÎDİR (E; belgeli kemerli kat Osmanlı dönemindendir).
kur(m, hal): '1453' = govde + tepe; '1890' = yalnız gövde (üst katlar, balkon ve bayrak direği 1890 dosyasında eklenir)."""
from _bizans import *
R, R1, HG, HK, HT = 16.45 / 2, 8.0, 41., 44., 55.
HA, HB, HC, HU = 34.6, 40.5, 45.2, 57.6                    # 1453: alt silme, galeri katı tavanı, külah eteği, külah ucu
OVER = {'govde': ('moloz-kesme', dict(renk='#B8AA92', kontrast=.7)), 'galeri-tas': ('kesme-tas-kucuk', dict(tas='#ADA290')), 'golge-tas': ('moloz-kesme', dict(renk='#6E6455', kontrast=.7)), 'ic-tas': ('siva-eski', dict(renk='#8F8371')), 'tugla-kemer': ('tugla-bizans', {}), 'kulah': ('e12-kiremit-alaturka', dict(renk='#90503F', liken=.03, oynak=.05))}

def govde(m, ust=HG):
    with m.part('govde'):
        ops = []; Ru = R - (R - R1) * ust / HG
        for kat in range(1, 7 if ust >= HG else 6):
            for y in range(4):
                a = (270 - 90 + y * 90 + (kat % 2) * 38 + 14) % 360
                ops.append(Op(M.aciu(R, a), 5.2 * kat + 2.2 + (y % 2) * .9, .6, 1.35, 'kemer' if kat > 3 else 'dik', derin=.7, dolgu='karanlik', cerceve=('galeri-tas', .22, .03) if (kat + y) % 2 == 0 else None))
        if m.lod == 1: ops = ops[::2]
        ops.append(Op(M.aciu(R, 270), 1.1, 1.7, 3.1, 'kemer', derin=.8, dolgu='k-ahsap', cerceve=('galeri-tas', .38, .06), kademe=1, kademe_en=.25, kademe_derin=.25))
        m.dilim(R, 0, ust, 'govde', ops, n=(44 if m.lod == 0 else 48) if ust >= HG else 56, R1=Ru)
        m.halka_silme(R, 0, [(.45, 0), (.45, .55), (.12, .95), (0, .95)], 'galeri-tas')
        for z in (15.2, 28.): m.halka_silme(R - (R - R1) * z / HG, z, [(0, 0), (.10, .04), (.10, .24), (0, .30)], 'galeri-tas', lodmax=0)
        with m.at(0, -R - .05): m.basamak(-1.5, 0, 1.5, 1., 0, 1.1, 5, 'galeri-tas', gen=.34)

def konsol_halka(m, r, z, n, cik, mat='galeri-tas', h=1.15):
    """Konsol dizisi ve aralarındaki küçük kör kemerler (mâşikuli); z: konsolun üst kotu."""
    if m.lod == 2: return m.torna([(r, z - h), (r + cik, z)], 56, mat, en_az=14)
    if m.lod == 1: return m.torna([(r, z - h), (r + cik * .55, z - h * .45), (r + cik, z)], 56, mat, en_az=28)
    m.torna([(r - .04, z - h), (r + .1, z - .55), (r + .12, z - .02)], 56, 'golge-tas')                       # kemer altı: koyu, geride
    a = 360 / n; w = radians(a) * (r + cik); y = .27
    for _ in m.around(n, r - .06):
        for i, (c, zz) in enumerate(((.34, h), (.68, h * .72), (1., h * .44))): m.box(-.1, -y, z - zz, cik * c + .06, y, z - zz + h * .30, mat, alt=True, ust=i < 2)
    for i in range(n):                             # iki konsol arasında yarım daire kemer alnı
        b0, b1 = radians(a * i) + y / (r + cik), radians(a * (i + 1)) - y / (r + cik); k = 6; ro = r + cik; P = lambda t, zz, rr=ro: (rr * cos(t), rr * sin(t), zz); q = (b1 - b0) / 2 * ro; zk = z - h * .30
        A = [(b0 + (b1 - b0) * (1 - cos(pi * j / k)) / 2, zk - .12 + min(q, .42) * sin(pi * j / k)) for j in range(k + 1)]
        for (t0, z0), (t1, z1) in zip(A, A[1:]): m.poly([P(t0, z0), P(t1, z1), P(t1, z + .02), P(t0, z + .02)], mat); m.poly([P(t0, z0, r), P(t1, z1, r), P(t1, z1), P(t0, z0)], 'golge-tas')
        t0, t1 = radians(a * i) - y / ro, b0; m.poly([P(t0, zk), P(t1, zk), P(t1, z + .02), P(t0, z + .02)], mat)

def tepe(m):
    l = m.lod; ra = R - (R - R1) * HA / HG; s = lambda *q: q[l]; rg = ra + .34; n = 14                      # rg: galeri katının dış yüzü
    with m.part('galeri'):
        konsol_halka(m, ra, HA, 40, .62)
        m.torna([(ra + .62, HA), (ra + .78, HA + .08), (ra + .80, HA + .30), (ra + .62, HA + .42), (rg - .02, HA + .5)] if l < 2 else [(ra + .62, HA), (rg, HA + .5)], 56, 'galeri-tas', en_az=s(0, 28, 14))
        z0 = HA + .42; H = HB - z0
        if l == 2:
            m.torna([(rg, z0), (rg, HB)], 14, 'galeri-tas', en_az=14)
            for i in range(14): a0 = 2 * pi * (i + .5) / 14; m.poly([((rg + .05) * cos(a0) * .985 - q * sin(a0), (rg + .05) * sin(a0) * .985 + q * cos(a0), z) for q, z in ((-1., z0 + .5), (1., z0 + .5), (1., HB - 1.9), (0, HB - 1.), (-1., HB - 1.9))], 'karanlik')
        else:
            ops = [Op(M.aciu(rg, 360 * (i + .5) / n), .42, 2.42, 4.35, 'kemer', derin=1., dolgu=None, kemer=('galeri-tas', .30, .08) if l == 0 else None) for i in range(n)]
            m.dilim(rg, z0, HB, 'galeri-tas', ops, 0, 360, n=56, kalin=1.15)
            m.torna([(rg - .1, z0 + .42), (rg - 2.2, z0 + .44)], 28, 'galeri-tas'); m.torna([(rg - 2.2, HB - .8), (rg - 1.0, HB - .8)], 28, 'golge-tas')
            r = rg - 2.05; m.dilim(r, z0 + .3, HB - .7, 'ic-tas', [Op(M.aciu(r, 360 * (i + .5) / n), .75, 1.05, 2.3, 'kemer', derin=.3, dolgu='karanlik', cerceve=('galeri-tas', .16, .03) if l == 0 else None) for i in range(n)], 0, 360, n=28 * (l + 1))
            if l == 0:
                for _ in m.around(n): m.box(rg - .5, -.60, z0 + 2.62, rg + .13, .60, z0 + 2.92, 'galeri-tas', alt=True); m.box(rg - .5, -.60, z0 + .06, rg + .11, .60, z0 + .44, 'galeri-tas')      # ayak başlığı ve tabanı
    with m.part('korkuluk'):
        zk = HB + .95; konsol_halka(m, rg, zk, 32, .86, h=1.05); ro = rg + .86
        if l == 2: m.torna([(ro, zk), (ro, zk + 1.9), (6.2, zk + 1.9)], 14, 'galeri-tas', en_az=14)
        else:
            m.torna([(ro, zk), (ro + .10, zk + .06), (ro + .10, zk + .26), (ro, zk + .34), (ro, zk + 1.05), (ro - .46, zk + 1.05), (ro - .46, zk + .2), (5.8, zk + .2)], 56, 'galeri-tas', en_az=28); m.mazgal_halka(ro, zk + 1.05, 'galeri-tas', s(26, 18), .58, .86, .46)
    with m.part('kulah'):
        rk = 6.45; z1 = HB + 1.1; zs = HC
        if l == 2: m.torna([(rk, z1), (rk, zs)], 14, 'galeri-tas', en_az=14)
        else:
            m.dilim(rk, z1, zs, 'galeri-tas', [Op(M.aciu(rk, 360 * (i + .5) / 12), 1.35, .82, 1.6, 'kemer', derin=.3, dolgu='karanlik', cerceve=('tugla-kemer', .15, .02) if l == 0 else None) for i in range(12)], 0, 360, n=56)
            m.torna([(rk, zs - .5), (rk + .12, zs - .42), (rk + .16, zs - .26), (rk + .42, zs - .10), (rk + .46, zs + .04)], 56, 'galeri-tas', en_az=28)
        rs = rk + .72
        if l == 2: m.torna([(rs - .5, zs - .05), (rs, zs), (0, HU)], 14, 'kulah', en_az=14)
        else:                                      # her kiremit sırası altındakinin üstüne biner: basamaklı koni, sıra başına ton
            k = s(26, 9); rr = random.Random(5); m.torna([(rk + .4, zs + .02), (rs, zs - .06)], 56, 'golge-tas', en_az=28)
            for i in range(k):
                f = lambda t: (rs * (1 - t) ** 1.04, zs - .06 + (HU - zs) * t); (r0, a), (r1, b) = f(i / k), f(min(1, (i + (1.12 if l == 0 else 1)) / k)); e = .085 if i else .10
                m.torna([(r0 - .02, a), (r0 + e * .6, a + .02), (max(r1, 0), b)] if l == 0 else [(r0, a), (max(r1, 0), b)], s(56 if i < 18 else 28, 56), 'kulah', uvr=rs, en_az=s(12, 28), ton=rr.uniform(.86, 1.10))
            if l == 0: m.torna([(.34, HU - .62), (.30, HU - .2), (.12, HU + .1), (0, HU + .14)], 10, 'galeri-tas')
    with m.part('hac'): m.alem(0, 0, HU - .15, 2.6, 'demir', 'hac')

def kur(m, hal='1453'):
    m.over = {**OVER, **m.over}; tasarruf(m, 5.2, 6); govde(m, HA - .6 if hal == '1453' else HG)
    if hal == '1453': tepe(m)
