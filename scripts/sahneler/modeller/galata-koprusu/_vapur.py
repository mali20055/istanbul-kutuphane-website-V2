"""Şirket-i Hayriye yandan çarklı vapuru (S5 sınıfı): siyah gövde, yarım daire çark kutuları, salon, köprü, siyah baca, iki direk, tente; 48,7 m."""
from _kit_doku import *

def kur(m):
    m.over.update(GEMI); m.over.update(ESYA); m.over.update(kapi=('d-kapi', dict(renk='#6A5038')), kanat=('ahsap-duz', dict(renk='#5A4636', iki_yuz=True)), kir=('ahsap-duz', dict(renk='#7A5F43')))
    D = m.lod == 0; L2 = m.lod == 2; B = 3.15
    S = [(-24.35, 0, -.9, 2.05), (-22.5, .75, -1.3, 1.93), (-19, 1.85, -1.3, 1.70), (-13, 2.95, -1.3, 1.46), (-5, B, -1.3, 1.32), (6, B, -1.3, 1.30), (14, 2.95, -1.3, 1.36), (19.5, 2.35, -1.1, 1.48), (22.6, 1.55, -.3, 1.62), (24.35, .75, .75, 1.78)]
    st = S if not L2 else [S[0], S[2], S[4], S[6], S[9]]
    ks = ((0, 0), (.80, .06), (.97, .36), (1, .80), (1, .90), (1, 1)) if D else ((0, 0), (.95, .3), (1, 1)) if m.lod == 1 else ((0, 0), (1, 1))
    with m.part('govde'):
        tekne(m, st, ['sulyen', 'sulyen', 'gov', 'kus', 'gov'] if D else ['sulyen', 'gov'] if m.lod == 1 else 'gov', kesit=ks); kapak(m, st, 'gvr'); s = st[-1]
        P = [(-s[1], s[0], s[3])] + [(-s[1] * f, s[0], s[2] + (s[3] - s[2]) * g) for f, g in ks[::-1][1:]] + [(s[1] * f, s[0], s[2] + (s[3] - s[2]) * g) for f, g in ks[1:]]; m.fill(P[::-1], 'gov')
        if D:                                             # küpeşte ve ırgat, babalar, loça
            for s in (1, -1): alfa_serit(m, [(s * max(.02, p[1] - .08), p[0], p[3]) for p in S[:4] + [(-6.6, 3.06, 0, 1.35)]], .95); alfa_serit(m, [(s * (p[1] - .08), p[0], p[3]) for p in [(4.6, 3.1, 0, 1.31)] + S[5:]], .95)
            alfa_serit(m, [(-.67, 24.28, 1.78), (.67, 24.28, 1.78)], .95)
            with m.at(0, -19.2, 1.7): m.kutu(0, 0, 0, .9, .5, .35, 'dem'); m.torna([(.22, .35), (.16, .5), (.24, .72), (0, .76)], 7, 'dem')
            for x, y, z in ((-1.2, -20.3, 1.75), (1.2, -20.3, 1.75), (-1.7, 20.3, 1.5), (1.7, 20.3, 1.5)): m.kutu(x, y, z, .2, .2, .45, 'dem')
            m.box(-1.0, -15.6, 1.5, 1.0, -13.8, 1.95, 'kir')   # baş ambar kapağı
            m.box(-1.1, -11.8, 1.4, 1.1, -10.6, 3.2, 'bey')    # baş altı kaportası
    cy, cr, cz = -1.0, 2.55, .95; x0, x1 = 3.12, 5.75; na = 18 if D else 6 if m.lod == 1 else 3; A = [(cr * cos(pi * i / na), cr * sin(pi * i / na)) for i in range(na + 1)]
    with m.part('cark-kutulari'):
        for s in (1, -1):
            f = 1 if s > 0 else -1
            F = [(s * x1, cy + p, cz + q) for p, q in A]; m.fill(F[::f], 'crk' if not L2 else 'bey', [(.5 + p / cr / 2, q / cr) for p, q in A][::f])
            Q = [(s * x1, cy - cr, .30), (s * x1, cy + cr, .30), (s * x1, cy + cr, cz), (s * x1, cy - cr, cz)]; m.poly(Q[::f], 'bey')
            for (p, q), (r, t) in zip(A, A[1:]): W = [(s * x0, cy + p, cz + q), (s * x1, cy + p, cz + q), (s * x1, cy + r, cz + t), (s * x0, cy + r, cz + t)]; m.poly(W[::-f], 'bey' if L2 else 'gov')
            for y, g in ((cy - cr, 1), (cy + cr, -1)): W = [(s * x0, y, .30), (s * x1, y, .30), (s * x1, y, cz), (s * x0, y, cz)]; m.poly(W[::f * g], 'gov')
            if L2: continue
            for g, y in ((-1, cy - cr), (1, cy + cr)):    # çark kutusu önü ve arkasındaki yan güverte (üçgen çıkma)
                e = y + g * 3.4; T = [(s * 3.0, y, 1.30), (s * 5.6, y, 1.30), (s * 3.0, e, 1.32)]; U = [(p, q, r - .38) for p, q, r in T]; w = s * g
                m.poly(T[::w], 'gvr'); m.poly(U[::-w], 'gov'); m.poly([U[1], U[2], T[2], T[1]][::w], 'gov')
                if D:                                     # iskele yanında (+x) öndeki çıkmada yolcu kapısı açık
                    t0 = .55 if s > 0 and g < 0 else 0; f_ = lambda t: (s * (5.52 - 2.4 * t), y + g * .05 + (e - g * .15 - y) * t, 1.3); alfa_serit(m, [f_(t0), f_(1)], .95)
                    if t0: m.kutu(f_(t0)[0], f_(t0)[1], 1.3, .09, .09, 1.1, 'bey'); m.kutu(5.5, y - .1, 1.3, .09, .09, 1.1, 'bey')
            if D: m.boru([(s * (x1 + .02), cy + (cr + .02) * cos(pi * i / 18), cz + (cr + .02) * sin(pi * i / 18)) for i in range(19)], .07, 'bey', n=4)
    if D:
        for ad, s in (('cark-iskele', 1), ('cark-sancak', -1)):   # dönen çarklar ayrı düğüm; merkez (±4,45, -1, 0,75)
            with m.part(ad), m.at(s * 4.45, cy, .75):
                for i in range(9):
                    a = TAU * i / 9; c, d = cos(a), sin(a); m.poly([(-1.1, 1.45 * c, 1.45 * d), (1.1, 1.45 * c, 1.45 * d), (1.1, 2.15 * c, 2.15 * d), (-1.1, 2.15 * c, 2.15 * d)], 'kanat'); m.poly([(-.9, .1 * -d, .1 * c), (-.9, 2.1 * c, 2.1 * d), (-.9, 1.5 * c - .08 * d, 1.5 * d + .08 * c)], 'kanat')
    ya, yb, zu = -8.8, 16.6, 3.62; w = 2.35
    with m.part('salon'):
        def duvar(p, q, z0, z1, mt='sln', b=1.5):
            L = hypot(q[0] - p[0], q[1] - p[1]); n = max(1, round(L / b)); m.poly([(*p, z0), (*q, z0), (*q, z1), (*p, z1)], mt if not L2 else 'bey', [(0, 0), (n, 0), (n, 1), (0, 1)])
        R = [(-w, ya), (w, ya), (w, yb), (-w, yb)]
        for i in range(4): duvar(R[i], R[(i + 1) % 4], 1.3, zu - .08)
        O = 2.95 if not L2 else w; m.box(-O, ya - .5, zu - .08, O, yb + .5, zu + .06, 'bey', alt=not L2, mat_ust='gvr')      # üst güverte
        if D:
            for s in (1, -1):
                for y in [ya + 1.6 + i * 2.9 for i in range(9)]:
                    if abs(y - cy) > cr + .3: m.kutu(s * 2.85, y, 1.32, .08, .08, zu - 1.4, 'bey')
                alfa_serit(m, [(s * 2.88, cy + cr * .55, zu), (s * 2.88, yb + .4, zu)], .95); alfa_serit(m, [(s * 2.88, ya - .4, zu), (s * 2.88, cy - cr * .55, zu)], .95)
            for s in (1, -1):                         # can simitleri
                for y in (3.6, 8.4, 13.2, -6.4):
                    m.boru([(s * 2.97, y + .33 * cos(TAU * i / 12), zu + .5 + .33 * sin(TAU * i / 12)) for i in range(13)], .06, 'bey', n=5)
            for y in (ya - .4, yb + .4): alfa_serit(m, [(-2.88, y, zu), (2.88, y, zu)], .95)
            for y in (7.2, 9.6, 12., 14.4): m.box(-1.9, y - .22, zu + .05, 1.9, y + .22, zu + .48, 'kir'); m.box(-1.9, y - .03, zu + .48, 1.9, y + .03, zu + .92, 'kir')
    with m.part('kopru'):                                # kaptan köprüsü iki çark kutusu arasında
        z = 4.35
        if not L2:
            m.box(-5.6, cy - .95, z - .12, 5.6, cy + .75, z, 'bey', alt=True, mat_ust='gvr')
            for s in (1, -1):
                if D: alfa_serit(m, [(s * .9, cy - .9, z), (s * 5.55, cy - .9, z), (s * 5.55, cy + .7, z), (s * .9, cy + .7, z)], .95); m.kutu(s * 2.6, cy, zu, .1, .1, z - zu - .1, 'bey')
        kutle(m, -.95, cy - .85, .95, cy + .85, zu + .05, 6.45, 'bey', on=[Op(.95, 1.45, 1.3, .85, 'dik', derin=.04, dolgu='karanlik')] if D else [], sag=[Op(.85, 1.45, 1.0, .85, 'dik', derin=.04, dolgu='karanlik')] if D else [], sol=[Op(.85, 1.45, 1.0, .85, 'dik', derin=.04, dolgu='karanlik')] if D else []) if not L2 else None
        if not L2: m.box(-1.2, cy - 1.1, 6.45, 1.2, cy + 1.05, 6.55, 'bey', alt=True)
        if D:
            with m.at(3.2, cy - .6, z): m.torna([(.1, 0), (.07, .9), (.16, .95), (.16, 1.15), (0, 1.2)], 6, 'dem')   # makine telgrafı
    e = math.tan(radians(5)); bh = 8.6; by = 2.4
    with m.part('baca'):
        n = 12 if D else 6 if m.lod == 1 else 4; C = lambda r, h: [(r * cos(TAU * (i + .5) / n), by + e * h + r * sin(TAU * (i + .5) / n), zu + h) for i in range(n)]
        m.loft([C(.66, 0), C(.62, bh)], 'baca', ust=not D)
        if D:
            m.loft([C(.86, .0), C(.86, .8), C(.66, .9)], 'bey'); m.loft([C(.68, bh - .5), C(.70, bh - .46), C(.70, bh - .3), C(.64, bh - .26)], 'baca'); m.loft([C(.62, bh), C(.54, bh), C(.54, bh - .8)], 'baca'); m.fill(C(.54, bh - .8), 'karanlik')
            m.boru([(0, by + .85, zu + .6), (0, by + .85 + e * 7, zu + 7.6)], .07, 'dem', n=5); m.kutu(0, by + 2.6, zu, 1.7, 1.5, .5, 'bey', mat_ust='dem')      # buhar borusu, makine kaportası
            for s in (1, -1): m.boru([(s * .6, by + e * 7.6, zu + 7.6), (s * 2.7, by - 1.2, zu + .4)], .012, 'halat', n=3); m.boru([(s * .6, by + e * 7.6, zu + 7.6), (s * 2.7, by + 4.4, zu + .4)], .012, 'halat', n=3)
    if D:
        with m.part('guverte-donanimi'):
            for x, y in ((-1.7, 1.0), (1.7, 1.0), (-1.7, 4.6), (1.7, 4.6)):   # havalandırma lüleleri
                with m.at(x, y, zu): m.boru([(0, 0, 0), (0, 0, 1.25), (0, -.10, 1.5), (0, -.32, 1.62)], .16, 'bey', n=8); m.fill([(.17 * cos(TAU * i / 8), -.325, 1.62 + .17 * sin(TAU * i / 8)) for i in range(8)], 'karanlik')
            m.loft([[(-.8, -7.4, zu), (.8, -7.4, zu), (.8, -4.6, zu), (-.8, -4.6, zu)], [(-.8, -7.4, zu + .35), (.8, -7.4, zu + .35), (.8, -4.6, zu + .35), (-.8, -4.6, zu + .35)], [(-.05, -7.3, zu + .72), (.05, -7.3, zu + .72), (.05, -4.7, zu + .72), (-.05, -4.7, zu + .72)]], 'kir', ust=True)
            for y in (-18.0, -17.0): m.box(-1.2, y - .2, 1.62, 1.2, y + .2, 2.08, 'kir')
            for s in (1, -1): m.box(min(s * 1.9, s * 2.3), -8.6, zu + .05, max(s * 1.9, s * 2.3), -4.2, zu + .48, 'kir')
            for x in (-1.2, 1.2): m.poly([(x - .42, ya - .02, 1.32), (x + .42, ya - .02, 1.32), (x + .42, ya - .02, 3.2), (x - .42, ya - .02, 3.2)], 'kapi')
            m.poly([(-.45, yb + .02, 1.32), (-.45, yb + .02, 3.2), (.45, yb + .02, 3.2), (.45, yb + .02, 1.32)][::-1], 'kapi', [(1, 0), (1, 1), (0, 1), (0, 0)][::-1])
            with m.at(0, 21.0, 1.55): m.torna([(.12, 0), (.1, .8), (0, .85)], 6, 'kir'); m.boru([(.62 * cos(TAU * i / 10), .12, .95 + .62 * sin(TAU * i / 10)) for i in range(11)], .035, 'kir', n=4); [m.boru([(0, .12, .95), (.7 * cos(TAU * i / 6), .12, .95 + .7 * sin(TAU * i / 6))], .02, 'kir', n=3) for i in range(6)]
    with m.part('direkler'):
        for y, z, h in ((-15.2, 1.52, 11.5), (13.4, zu, 9.8)):
            if L2: m.over['tdirek'] = (m.over['direk'][0], dict(m.over['direk'][1], iki_yuz=True)); capraz(m, (0, y, z), (0, y + .07 * h, z + h), .3, 'tdirek'); continue
            n = 7 if D else 3; k = math.tan(radians(4)); m.loft([[(r * cos(TAU * i / n), y + k * q + r * sin(TAU * i / n), z + q) for i in range(n)] for r, q in ((.15, 0), (.12, h * .7), (.05, h))], 'direk', ust=True) if D else m.boru([(0, y, z), (0, y + k * h, z + h)], .12 if not L2 else .16, 'direk', n=3)
            if D:
                g = 2.6 if z < 2 else 2.8
                for s in (1, -1): T = (0, y + k * h * .8, z + h * .8); P = [(s * g, y - .1, z), (s * g, y + 1.4, z), T]; m.poly(P, 'crm', [(0, 0), (1, 0), (.5, 1)])
        if D:
            k = math.tan(radians(4)); a = (0, -15.2 + k * 11, 12.5); m.boru([(0, -24.0, 2.1), a], .014, 'halat', n=3); m.boru([a, (0, 13.4 + k * 9.4, 13.)], .010, 'halat', n=3); m.boru([(0, 13.4 + k * 9.4, 13.), (0, 23.8, 2.6)], .014, 'halat', n=3)
    with m.part('tente'):                                # kıç güverte tentesi
        z = zu + 2.35; Y = (6.3, 9.5, 12.8, 16.6) if D else (6.3, 16.6)
        P = lambda y, d=0: [(-2.8, y, z), (0, y, z + .38), (2.8, y, z)]
        for a, b in zip(Y, Y[1:]):
            p, q = P(a), P(b)
            for i in range(2): m.poly([p[i], p[i + 1], q[i + 1], q[i]], 'tnt')
        if not D:
            for s in (1, -1):
                for y in (6.4, 16.5): capraz(m, (s * 2.7, y, zu), (s * 2.7, y, z), .14, 'tnt', cift=not L2)
        if D:
            for s in (1, -1):
                for a, b in zip(Y, Y[1:]): m.poly([(s * 2.8, a, z - .22), (s * 2.8, b, z - .22), (s * 2.8, b, z), (s * 2.8, a, z)], 'tnt')
                for y in Y: m.boru([(s * 2.78, y, zu), (s * 2.78, y, z)], .035, 'bey', n=4)
    if not L2:
        with m.part('filikalar'):                        # çark kutusunun arkasında mataforada
            for s in (1, -1):
                with m.at(s * 3.45, 4.9, 0):
                    F = [(-2.3, 0, 3.0, 3.55), (-1.4, .55, 2.75, 3.42), (0, .72, 2.72, 3.36), (1.4, .55, 2.75, 3.42), (2.3, .12, 2.95, 3.52)]; tekne(m, F if D else F[::2], 'bey', kesit=((0, 0), (.85, .4), (1, 1)) if D else ((0, 0), (1, 1))); kapak(m, F if D else F[::2], 'kir', -.02)
                    if D:
                        for y in (-1.6, 1.6): m.boru([(-s * .55, y, 1.32), (-s * .45, y, 4.3), (s * .0, y, 4.75), (s * .05, y, 3.5)], .045, 'dem', n=4)
        with m.part('sancak'): bayrak(m, 24.1, 1.8, 1.9, 1.25, 3.0, .5)
BILGI = dict(id='4-sirket-i-hayriye-vapuru', su=0, ad='Şirket-i Hayriye yandan çarklı vapuru, 1890', butce=(4000, 600, 100), guven='B (tip, fotoğraf), C (boy), D (en, üst yapı), E (renk ayrıntısı)', kaynak='donemler/4-dersaadet-1890/sehir-dokusu/sirket-i-hayriye-vapuru/YAKIN-PLAN.md; KARARLAR 55',
    metin='R & H Green yapımı 32–34 numaralı Meserret, Nusret, Gayret sınıfının ölçüsü (48,7 m). Uzun alçak siyah gövde ve açık renk kuşak, ortada yarım daire çark kutuları (yelpaze yarıklı), iki kutu arasında kaptan köprüsü ve küçük dümen dolabı, tek uzun siyah baca, iki direk, uzun salon, kıçta tente, iki filika. Numara ve yazı yoktur. Çark kutusunun açık rengi ve kuşak temsilîdir.', dizim='**z = 0 yüklü su hattı**, orijin gövde ortası, baş −Y. Boy 48,7 m, çark kutularıyla en 11,5 m, direk tepesi ~13,4 m. `cark-iskele` ve `cark-sancak` düğümleri (±4,45; −1; 0,75) ekseninde döner. Güverte iskele kotuna (+1,50) 0,2 m farklıdır.', codex='Çark kutusu ortasındaki tuğra/yıldız kabartması Ø 0,9 m (belge zayıf); yolcu ve tayfa figürleri; duman')
GORUS = {'sokak': ((-24, -34, 6.0), (0, -1, 3.6), 48), 'ust': ((24, -26, 22), (0, 0, 2), 44), 'cark': ((-14, -11, 4.2), (-2, 0, 3.2), 50), 'kic': ((-13, 32, 7), (0, 8, 3), 44)}
