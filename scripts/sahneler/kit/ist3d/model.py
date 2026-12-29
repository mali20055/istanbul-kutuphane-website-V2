"""ist3d.model: ölçülü mimari için ağ kurucu.

EKSEN (Blender): X sağ, Y arka, Z yukarı. Ön cephe -Y'ye bakar; dışa aktarımda glTF'in +Z'si olur (KURALLAR §2).
Birim metre. Duvarlar DIŞARIDAN bakınca soldan sağa tanımlanır (yukarıdan saat yönünün tersine dolaş).
m.lod: 0 yakın, 1 orta, 2 uzak. Parçalar kendini lod'a göre sadeleştirir; elle dallanmak için m.lod kullan.
"""
import math, random
from contextlib import contextmanager
from math import cos, sin, pi, radians, hypot, sqrt, atan2
from mathutils import Matrix, Vector
from mathutils.geometry import delaunay_2d_cdt, tessellate_polygon
from . import dokular

TAU = 2 * pi

class Op:
    """Açıklık (pencere, kapı, kemer). u: merkez, v: alt kot, w: en, h: toplam boy.
    tip: 'dik' | 'kemer' (yarım daire) | 'sivri' (Osmanlı) | 'basik' | 'yuvarlak' | 'gotik'
    derin: girinti; dolgu: malzeme adı ('p-osmanli', 'karanlik'...), None = açık geçit (delik kalır, iç yüzü kalınlık kadar).
    cerceve: (malzeme, en, çıkıntı) söve; kemer: (malzeme, en, çıkıntı) yalnız kemer halkası; denizlik: (malzeme, taşma, kalınlık)
    ic: girinti yüzeyi malzemesi (yoksa duvarınki). kademe: iç içe kemer sayısı (Bizans kademeli niş), her biri kademe_en içeri.
    """
    def __init__(s, u, v, w, h, tip='kemer', derin=.35, dolgu='karanlik', cerceve=None, kemer=None, denizlik=None, ic=None,
                 kademe=0, kademe_en=.12, kademe_derin=.12, uzakta=None, basik=.25):
        s.__dict__.update(locals()); del s.__dict__['s']
    def yay(s, w, h, n):
        """Alt orta (0,0) olan kontur; CCW, sol alt köşeden başlar: sol alt, sağ alt, sağ omuz, ..., sol omuz."""
        a = w / 2; t = s.tip
        if t == 'dik': return [(-a, 0), (a, 0), (a, h), (-a, h)]
        if t == 'yuvarlak':
            k = max(8, n * 2); return [(a * cos(i * TAU / k - pi / 2 - pi / k), h / 2 + h / 2 * sin(i * TAU / k - pi / 2 - pi / k)) for i in range(k)]
        n = max(2, n)
        if t == 'kemer': arc = [(a * cos(pi * i / n), a * sin(pi * i / n)) for i in range(n + 1)]
        elif t == 'basik':
            f = s.basik * w; R = (a * a + f * f) / (2 * f); q = math.asin(min(1, a / R))
            arc = [(R * sin(q - 2 * q * i / n), R * cos(q - 2 * q * i / n) - (R - f)) for i in range(n + 1)]
        elif t in ('sivri', 'gotik'):
            c = a * (.28 if t == 'sivri' else 1.); R = a + c; q = math.acos(c / R); k = max(1, (n + 1) // 2)
            r = [(-c + R * cos(q * i / k), R * sin(q * i / k)) for i in range(k + 1)]; arc = r + [(-x, y) for x, y in r[-2::-1]]
        else: raise ValueError(t)
        top = max(y for _, y in arc); base = max(0, h - top)
        pts = [(x, y + base) for x, y in arc]
        return pts if base < 1e-6 else [(-a, 0), (a, 0)] + pts

class M:
    def __init__(m, lod=0, seed=1):
        m.lod = lod; m.rng = random.Random(seed); m.parts = {}; m.ozel = {}; m._part = 'govde'; m._mat = Matrix.Identity(4); m.over = {}
        m.izgara = 3.5 if lod == 0 else 0
        m.flip = False
    # ---------------------------------------------------------------- temel
    @contextmanager
    def part(m, ad):
        """Dışa aktarımda ayrı düğüm (hâl anahtarı, dönem farkı)."""
        o = m._part; m._part = ad
        try: yield m
        finally: m._part = o
    @contextmanager
    def at(m, x=0, y=0, z=0, rot=0, s=1, ayna=False):
        """Yerel çerçeve: taşı, Z çevresinde döndür (derece), ölçekle, X'te aynala."""
        o = m._mat; sc = Matrix.Diagonal(((-s if ayna else s), s, s, 1)) if not isinstance(s, (tuple, list)) else Matrix.Diagonal((*s, 1))
        m._mat = o @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(radians(rot), 4, 'Z') @ sc
        try: yield m
        finally: m._mat = o
    def around(m, n, r=0, start=0, aci=360):
        """n kopya: for _ in m.around(8, r): ... yerel +X dışarı bakar."""
        for i in range(n):
            a = start + aci * i / n
            with m.at(r * cos(radians(a)), r * sin(radians(a)), 0, a): yield i
    def seg(m, n, en_az=None):
        """Dilim sayısını lod'a göre azaltır."""
        if m.lod == 0: return n
        en_az = en_az or (8 if m.lod == 1 else 6)
        return min(n, max(en_az, int(round(n / (2 if m.lod == 1 else 4)))))
    def poly(m, pts, mat, uv=None, ton=1.):
        """Tek yüz (3B noktalar, dışarıdan bakınca saat yönünün tersi). uv metre cinsinden (tile'a kod böler)."""
        P = [Vector(p) for p in pts]
        if uv is None: uv = m._boxuv(P)
        W = m._mat; Q = [W @ p for p in P]
        if W.to_3x3().determinant() < 0: Q.reverse(); uv = list(uv)[::-1]
        m.parts.setdefault(m._part, []).append((Q, mat, list(uv), ton))
    def kart(m, pts, mat, uv, normaller=None, tonlar=1.):
        """Yaprak kartı: köşe başına normal ('küre normali') ve ton verilebilen yüz; alfa dokulu, çift yüzlü malzemeyle kullan."""
        m.poly(pts, mat, uv, 1. if isinstance(tonlar, (tuple, list)) else tonlar); W = m._mat.to_3x3(); n = [(W @ Vector(q)).normalized() for q in normaller] if normaller else None; t = list(tonlar) if isinstance(tonlar, (tuple, list)) else None
        if W.determinant() < 0: n = n and n[::-1]; t = t and t[::-1]
        m.ozel[(m._part, len(m.parts[m._part]) - 1)] = (n, t)
    @staticmethod
    def _boxuv(P):
        n = Vector((0, 0, 0))
        for i in range(len(P)): n += (P[i] - P[0]).cross(P[(i + 1) % len(P)] - P[0])
        if n.length < 1e-12: return [(p.x, p.y) for p in P]
        n.normalize()
        if abs(n.z) > .92: return [(p.x, p.y) for p in P]
        t = Vector((0, 0, 1)).cross(n).normalized(); b = n.cross(t)
        return [(p.dot(t), p.dot(b)) for p in P]
    def box(m, x0, y0, z0, x1, y1, z1, mat, alt=False, ust=True, yan=True, mat_ust=None):
        a, b, c, d = (x0, y0), (x1, y0), (x1, y1), (x0, y1)
        if yan:
            for p, q in ((a, b), (b, c), (c, d), (d, a)): m.poly([(*p, z0), (*q, z0), (*q, z1), (*p, z1)], mat)
        if ust: m.poly([(*p, z1) for p in (a, b, c, d)], mat_ust or mat)
        if alt: m.poly([(*p, z0) for p in (d, c, b, a)], mat)
    def kutu(m, cx, cy, z, w, d, h, mat, **k):
        """Merkezden kutu."""
        m.box(cx - w / 2, cy - d / 2, z, cx + w / 2, cy + d / 2, z + h, mat, **k)
    def pahli(m, cx, cy, z, w, d, h, mat, p=.03, alt=False):
        """Kenarları pahlı kutu (yakında), uzakta düz."""
        if m.lod: return m.kutu(cx, cy, z, w, d, h, mat, alt=alt)
        pts = lambda k, zz: [(cx - w / 2 + k, cy - d / 2 + k, zz), (cx + w / 2 - k, cy - d / 2 + k, zz), (cx + w / 2 - k, cy + d / 2 - k, zz), (cx - w / 2 + k, cy + d / 2 - k, zz)]
        m.loft([pts(0, z), pts(0, z + h - p), pts(p, z + h)], mat, ust=True, alt=alt)
    def loft(m, halkalar, mat, ust=False, alt=False, kapali=True, mat_ust=None):
        """Eş sayıda noktalı halkalar arasını örer (alttan üste, CCW)."""
        n = len(halkalar[0])
        for A, B in zip(halkalar, halkalar[1:]):
            for i in range(n if kapali else n - 1):
                j = (i + 1) % n; q = [A[i], A[j], B[j], B[i]]; q = [p for k, p in enumerate(q) if (Vector(p) - Vector(q[k - 1])).length > 1e-6]
                if len(q) > 2: m.poly(q, mat)
        if ust: m.fill(halkalar[-1], mat_ust or mat)
        if alt: m.fill(halkalar[0][::-1], mat)
    def fill(m, pts, mat, uv=None):
        """İçbükey olabilen düzlem çokgen."""
        if len(pts) <= 4: return m.poly(pts, mat, uv)
        P = [Vector(p) for p in pts]; uv = uv or m._boxuv(P); n = Vector((0, 0, 0))
        for i in range(len(P)): n += (P[i] - P[0]).cross(P[(i + 1) % len(P)] - P[0])
        for t in tessellate_polygon([P]):
            a, b, c = t
            if (P[b] - P[a]).cross(P[c] - P[a]).dot(n) < 0: b, c = c, b
            if (P[b] - P[a]).cross(P[c] - P[a]).length > 1e-9: m.poly([P[a], P[b], P[c]], mat, [uv[a], uv[b], uv[c]])
    def prizma(m, xy, z0, z1, mat, ust=True, alt=False, mat_ust=None):
        """xy CCW çokgenin yükseltilmesi (içbükey olur)."""
        n = len(xy)
        for i in range(n):
            p, q = xy[i], xy[(i + 1) % n]; m.poly([(*p, z0), (*q, z0), (*q, z1), (*p, z1)], mat)
        if ust: m.fill([(*p, z1) for p in xy], mat_ust or mat)
        if alt: m.fill([(*p, z0) for p in xy[::-1]], mat)
    # ---------------------------------------------------------------- duvar ve açıklıklar
    def panel(m, f, kontur, ops, mat, us=(), kalin=None, uvk=(0, 0), arka=False):
        """f(u, v, d) -> 3B; d içeri. kontur CCW (u,v). ops: Op listesi. us: ek dikey çizgiler (eğri duvar)."""
        lod = m.lod; delik = []; decal = []
        for o in ops:
            if o is None: continue
            gecit = o.dolgu is None
            if lod == 0 or gecit: delik.append(o)
            elif lod == 1: decal.append(o)
            elif (o.uzakta if o.uzakta is not None else o.w * o.h > 5): decal.append(o)
        verts, edges, faces = [], [], []
        def loop(L):
            s = len(verts); verts.extend(Vector(p) for p in L); edges.extend((s + i, s + (i + 1) % len(L)) for i in range(len(L)))
        loop(kontur); u0, u1 = min(p[0] for p in kontur), max(p[0] for p in kontur); v0, v1 = min(p[1] for p in kontur), max(p[1] for p in kontur)
        holes = []
        for o in delik:
            ns = getattr(o, 'dilim', 0) or max(3, m.seg(10 if o.w < 2 else 16, 4))
            if o.w < .7: ns = min(ns, 6)
            if lod == 1 and o.w >= 1.2 and getattr(m, 'v12', None): ns = max(ns, 6)      # 62 m'de dükkân ve revak kemeri köşeli görünmesin
            gen = o.kademe * o.kademe_en
            H = [(o.u + x, o.v + y) for x, y in o.yay(o.w + 2 * gen, o.h + gen, ns)]
            holes.append(H); loop(H)
        cu = [u for u in us if u0 + 1e-4 < u < u1 - 1e-4]; cv = []
        if m.izgara and lod == 0:
            g = m.izgara
            if not us: cu += [u0 + (u1 - u0) * i / int((u1 - u0) / g + 1) for i in range(1, int((u1 - u0) / g + 1))]
            cv += [v0 + (v1 - v0) * i / int((v1 - v0) / g + 1) for i in range(1, int((v1 - v0) / g + 1))]
        for u in cu: s = len(verts); verts.extend((Vector((u, v0 - 1)), Vector((u, v1 + 1)))); edges.append((s, s + 1))
        for v in cv: s = len(verts); verts.extend((Vector((u0 - 1, v)), Vector((u1 + 1, v)))); edges.append((s, s + 1))
        if not delik and not cu and not cv and len(kontur) == 4: tris = [list(kontur)]
        else:
            V, _, F, *_ = delaunay_2d_cdt(verts, edges, [], 0, 1e-5); tris = []
            for t in F:
                c = sum((V[i] for i in t), Vector((0, 0))) / len(t)
                if _ic(c, kontur) and not any(_ic(c, h) for h in holes):
                    q = [tuple(V[i]) for i in t]
                    ar = sum(q[i][0] * q[(i + 1) % len(q)][1] - q[(i + 1) % len(q)][0] * q[i][1] for i in range(len(q)))
                    if abs(ar) > 1e-8: tris.append(q if ar > 0 else q[::-1])
        du, dv = uvk
        for q in tris:
            m.poly([f(u, v, 0) for u, v in q], mat, [(u + du, v + dv) for u, v in q])
            if arka and kalin: m.poly([f(u, v, kalin) for u, v in q[::-1]], mat, [(u + du, v + dv) for u, v in q[::-1]])
        for o, H in zip(delik, holes): m._aciklik(f, o, H, mat, kalin, arka)
        for o in decal:
            e = (.04 if lod == 1 else .10); L = [(o.u + x, o.v + y) for x, y in o.yay(o.w, o.h, 4 if lod == 1 else 2)]
            m._dolgu(f, o, L, -e)
            if o.cerceve and lod == 1 and o.cerceve[1] >= .22:
                b = o.cerceve[1]; L2 = [(o.u + x, o.v - (b if o.tip in ('dik', 'yuvarlak') else 0) * .5 + y) for x, y in o.yay(o.w + 2 * b, o.h + b * 1.5, 4)]
                m.fill([f(u, v, -e * .5) for u, v in L2], o.cerceve[0], L2)
    def _dolgu(m, f, o, L, d):
        u0, v0 = o.u - o.w / 2, o.v; s = dokular.K.get(m.over.get(o.dolgu, (o.dolgu,))[0], {}).get('tile')
        uv = [((u - u0) / o.w, (v - v0) / o.h) for u, v in L] if s is None else [(u, v) for u, v in L]
        # köşeleri eğri yüzeyde birleştirirken düz kalsın diye tek düzlem
        m.fill([f(u, v, d) for u, v in L], o.dolgu, uv)
    def _aciklik(m, f, o, H, mat, kalin, arka):
        ic = o.ic or mat; d0 = 0.; L = H
        for k in range(o.kademe):
            d1 = d0 + o.kademe_derin; m._yanak(f, L, d0, d1, ic); g = (o.kademe - k - 1) * o.kademe_en
            ns = len([1 for _ in H]); L2 = None
            for n in range(2, 40):
                T = [(o.u + x, o.v + y) for x, y in o.yay(o.w + 2 * g, o.h + g, n)]
                if len(T) == len(L): L2 = T; break
            if L2 is None: break
            for i in range(len(L)):
                j = (i + 1) % len(L)
                if o.tip != 'yuvarlak' and abs(L[i][1] - o.v) < 1e-6 and abs(L[j][1] - o.v) < 1e-6: continue
                q = [L[i], L[j], L2[j], L2[i]]; m.poly([f(u, v, d1) for u, v in q], ic, q)
            L = L2; d0 = d1
        if o.dolgu is None:
            dd = kalin if kalin else o.derin; m._yanak(f, L, d0, dd, ic, o.v)
        else:
            dd = d0 + o.derin; m._yanak(f, L, d0, dd, ic); m._dolgu(f, o, L, dd)
        ayak = o.tip != 'yuvarlak' and H[0][0] < H[1][0] - 1e-6 and abs(H[0][1] - H[1][1]) < 1e-6 and H[0][0] < o.u  # düşey ayaklı kontur
        gen = o.kademe * o.kademe_en
        if o.cerceve:
            q, b, c = o.cerceve; R = H
            if o.tip == 'yuvarlak': m._serit(f, H, _offset(H, b, True), c, q, True)
            else:
                P = H[1:] + H[:1] if ayak else H                              # sağ alt → tepe → sol alt
                m._serit(f, P, _offset(P, b, False), c, q, False)
        if o.kemer and o.tip not in ('dik', 'yuvarlak'):
            q, b, c = o.kemer; P = H[2:] if ayak else H
            m._serit(f, P, _offset(P, b, False, yatay=True), c, q, False, kemeruv=True)
        if o.denizlik:
            q, t, k = o.denizlik; w = o.w / 2 + gen + .10
            _kutuf(m, f, o.u - w, o.u + w, o.v - k, o.v, -t, .02, q)
    def _yanak(m, f, L, d0, d1, mat, esiksiz=None):
        """Girinti yan yüzleri. esiksiz=0: tabana inen boş açıklığın alt kenarı çizilmez (kemer dizisinde üzengi kotunda ince levha kalıyordu)."""
        s = 0.
        for i in range(len(L)):
            a, b = L[i], L[(i + 1) % len(L)]; l = hypot(b[0] - a[0], b[1] - a[1])
            if esiksiz is not None and abs(esiksiz) < 1e-6 and abs(a[1]) < 1e-6 and abs(b[1]) < 1e-6: s += l; continue
            dik = abs(a[0] - b[0]) < 1e-6
            uv = [(d0, a[1]), (d0, b[1]), (d1, b[1]), (d1, a[1])] if dik else [(s, d0), (s + l, d0), (s + l, d1), (s, d1)]
            m.poly([f(*a, d0), f(*b, d0), f(*b, d1), f(*a, d1)], mat, uv); s += l
    def _serit(m, f, P, Q, c, mat, kapali, kemeruv=False):
        """P iç, Q dış kenar; c kadar öne çıkan şerit."""
        n = len(P); s = 0.
        for i in range(n if kapali else n - 1):
            j = (i + 1) % n; a, b, B, A = P[i], P[j], Q[j], Q[i]; l = hypot(A[0] - B[0], A[1] - B[1]); w = hypot(A[0] - a[0], A[1] - a[1])
            uv = [(0, s), (0, s + l), (w, s + l), (w, s)] if kemeruv or abs(a[0] - b[0]) > 1e-6 and len(P) > 4 else None
            o = [a, A, B, b]; uu = [uv[0], uv[3], uv[2], uv[1]] if uv else o
            m.poly([f(*p, -c) for p in o], mat, uu)
            if m.lod == 0 and c > .012:
                m.poly([f(*A, -c), f(*A, 0), f(*B, 0), f(*B, -c)], mat); m.poly([f(*b, -c), f(*b, 0), f(*a, 0), f(*a, -c)], mat)
            s += l
        if not kapali and m.lod == 0 and c > .012:
            for a, A, e in ((P[0], Q[0], 1), (P[-1], Q[-1], -1)):
                q = [f(*a, -c), f(*a, 0), f(*A, 0), f(*A, -c)]; m.poly(q if e > 0 else q[::-1], mat)
    def duvar(m, p0, p1, z0, z1, mat, ops=(), kalin=None, tepe=None, arka=False, uvk=(0, 0)):
        """Düz duvar: p0→p1 dışarıdan bakınca soldan sağa. Op.v, z0'dan ölçülür.
        tepe: üst kenar noktaları [(u, z)...] sağdan sola (kalkan duvarı için). arka+kalin: iç yüz de çizilir."""
        L = hypot(p1[0] - p0[0], p1[1] - p0[1]); tx, ty = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L; nx, ny = ty, -tx
        f = lambda u, v, d: (p0[0] + tx * u - nx * d, p0[1] + ty * u - ny * d, z0 + v)
        k = [(0, 0), (L, 0), (L, z1 - z0)] + [(u, z - z0) for u, z in (tepe or [])] + [(0, z1 - z0)]
        m.panel(f, k, ops, mat, kalin=kalin, arka=arka, uvk=(uvk[0], z0 + uvk[1])); return L
    def cevre(m, xy, z0, z1, mat, ops=None, **k):
        """Kapalı CCW çokgen boyunca duvarlar. ops: {kenar_no: [Op...]}"""
        for i in range(len(xy)): m.duvar(xy[i], xy[(i + 1) % len(xy)], z0, z1, mat, (ops or {}).get(i, ()), **k)
    def dilim(m, R, z0, z1, mat, ops=(), a0=0, a1=360, n=48, kalin=None, R1=None):
        """Silindir (kasnak, kule, apsis) duvarı. Op.u: YAY BOYU metre (a0'dan); m.aciu(R, derece-a0) yardımcı."""
        n = m.seg(n); R1 = R if R1 is None else R1; L = R * radians(a1 - a0); hh = z1 - z0
        def f(u, v, d):
            a = radians(a0) + u / R; r = R + (R1 - R) * v / hh - d; return (r * cos(a), r * sin(a), z0 + v)
        us = [L * i / n for i in range(1, n)]; m.panel(f, [(0, 0), (L, 0), (L, hh), (0, hh)], ops, mat, us=us, kalin=kalin, uvk=(0, z0))
    @staticmethod
    def aciu(R, derece): return R * radians(derece)
    @staticmethod
    def dizi(n, L, fn, bas=0.):
        """n eşit aralıklı açıklık: fn(u, i) → Op."""
        return [fn(bas + L * (i + .5) / n, i) for i in range(n)]
    # ---------------------------------------------------------------- dönel ve süpürme
    def torna(m, prof, n, mat, a0=0, a1=360, ust=False, alt=False, mat_ust=None, uvr=None, en_az=None, ton=1., sade=None):
        """Dönel yüzey: prof [(r, z)...] alttan üste. Dış yüz dışarı bakar. sade: orta ve uzakta profil sadeleştirme payı (m); küçük eşyada verin, yoksa 0,05 / 0,25 m karnı ve boynu siler."""
        n = m.seg(n, en_az); full = abs(a1 - a0) >= 359.9
        if m.lod: prof = _sade(prof, sade if sade is not None else .05 if m.lod == 1 else .25)
        R = uvr or max(r for r, _ in prof); s = [0.]
        for p, q in zip(prof, prof[1:]): s.append(s[-1] + hypot(q[0] - p[0], q[1] - p[1]))
        A = [radians(a0 + (a1 - a0) * i / n) for i in range(n + 1)]
        P = lambda r, z, a: (r * cos(a), r * sin(a), z)
        for k in range(len(prof) - 1):
            (r0, z0), (r1, z1) = prof[k], prof[k + 1]
            if r0 < 1e-6 and r1 < 1e-6: continue
            for i in range(n):
                a, b = A[i], A[i + 1]; ua, ub = a * R, b * R; q = []; uv = []
                if r0 > 1e-6: q += [P(r0, z0, a), P(r0, z0, b)]; uv += [(ua, s[k]), (ub, s[k])]
                else: q += [P(0, z0, a)]; uv += [((ua + ub) / 2, s[k])]
                if r1 > 1e-6: q += [P(r1, z1, b), P(r1, z1, a)]; uv += [(ub, s[k + 1]), (ua, s[k + 1])]
                else: q += [P(0, z1, a)]; uv += [((ua + ub) / 2, s[k + 1])]
                m.poly(q, mat, uv, ton)
        if full and ust and prof[-1][0] > 1e-6: m.fill([P(*prof[-1], a) for a in A[:-1]], mat_ust or mat)
        if full and alt and prof[0][0] > 1e-6: m.fill([P(*prof[0], a) for a in A[:-1]][::-1], mat)
    def kubbe(m, R, z, mat='kursun', yuk=None, n=48, halka=10, a0=0, a1=360, kaburga=0, kab_en=.35, kab_cik=.12, dilimli=0):
        """Küre parçası kubbe: taban yarıçapı R, yükseklik yuk (yoksa R*0.9). a0-a1 ile yarım kubbe.
        kaburga: dışa taşan kaburga sayısı (Bizans). dilimli: karpuz dilim sayısı."""
        yuk = yuk or R * .9; Rs = (R * R + yuk * yuk) / (2 * yuk); t0 = math.asin(min(1, R / Rs)); t0 = pi - t0 if yuk > R else t0
        halka = {0: halka, 1: max(4, halka // 2), 2: 3}[m.lod]; n2 = n if a1 - a0 >= 359 else max(6, int(n * (a1 - a0) / 360))
        prof = [(Rs * sin(t0 * (1 - i / halka)), z + yuk - Rs + Rs * cos(t0 * (1 - i / halka))) for i in range(halka + 1)]; prof[-1] = (0, z + yuk)
        old = m.lod; prof2 = prof
        if m.lod: m.lod = 0; n2 = max(6 if a1 - a0 < 359 else 8, n2 // (2 if old == 1 else 4))
        if dilimli and old < 2:
            dn = dilimli * (4 if old == 0 else 2); A = [radians(a0 + (a1 - a0) * i / dn) for i in range(dn + 1)]; per = dn // dilimli
            rad = lambda r, i: r * (1 + .035 * abs(sin(pi * (i % per) / per)))
            for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
                for i in range(dn):
                    q = [(rad(r0, i) * cos(A[i]), rad(r0, i) * sin(A[i]), z0), (rad(r0, i + 1) * cos(A[i + 1]), rad(r0, i + 1) * sin(A[i + 1]), z0)]
                    if r1 > 1e-6: q += [(rad(r1, i + 1) * cos(A[i + 1]), rad(r1, i + 1) * sin(A[i + 1]), z1), (rad(r1, i) * cos(A[i]), rad(r1, i) * sin(A[i]), z1)]
                    else: q.append((0, 0, z1))
                    m.poly(q, mat, [(A[i] * R, z0), (A[i + 1] * R, z0), (A[i + 1] * R, z1), (A[i] * R, z1)][:len(q)])
        else: m.torna(prof2, n2, mat, a0, a1, uvr=R)
        m.lod = old
        if kaburga and old == 0:
            for i in range(kaburga):
                a = radians(a0 + (a1 - a0) * i / kaburga); t = (-sin(a), cos(a)); s = 0
                for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
                    w0, w1 = kab_en / 2 * (.35 + .65 * r0 / R), kab_en / 2 * (.35 + .65 * r1 / R); c = kab_cik
                    def P(r, z, w, o, sg): return ((r + o * r / R) * cos(a) + sg * w * t[0], (r + o * r / R) * sin(a) + sg * w * t[1], z + o * .8 * (1 - r / R))
                    m.poly([P(r0, z0, w0, c, -1), P(r0, z0, w0, c, 1), P(r1, z1, w1, c, 1), P(r1, z1, w1, c, -1)], mat)
                    m.poly([P(r0, z0, w0, c, 1), P(r0, z0, w0, 0, 1), P(r1, z1, w1, 0, 1), P(r1, z1, w1, c, 1)], mat)
                    m.poly([P(r0, z0, w0, 0, -1), P(r0, z0, w0, c, -1), P(r1, z1, w1, c, -1), P(r1, z1, w1, 0, -1)], mat)
    def silme(m, xy, z, prof, mat, kapali=True, lodmax=1):
        """Yatay silme/saçak: xy CCW yol, prof [(çıkıntı, dz)...] alttan üste. Köşeler gönyeli. lodmax üstünde atlanır."""
        if m.lod > lodmax: return
        if m.lod: prof = _sade(prof, .06 if m.lod == 1 else .3)
        n = len(xy); off = []
        for i in range(n):
            p = Vector(xy[i]); a = Vector(xy[i - 1]) if kapali or i else None; b = Vector(xy[(i + 1) % n]) if kapali or i < n - 1 else None
            n1 = _nrm(a, p) if a is not None else None; n2 = _nrm(p, b) if b is not None else None
            if n1 is None: off.append(n2)
            elif n2 is None: off.append(n1)
            else:
                k = 1 + n1.dot(n2); off.append((n1 + n2) / max(k, .3))
        rings = [[(xy[i][0] + off[i].x * o, xy[i][1] + off[i].y * o, z + dz) for i in range(n)] for o, dz in prof]
        s = [0.]
        for i in range(n): s.append(s[-1] + (Vector(xy[(i + 1) % n]) - Vector(xy[i])).length)
        t = [0.]
        for p, q in zip(prof, prof[1:]): t.append(t[-1] + hypot(q[0] - p[0], q[1] - p[1]))
        for k in range(len(prof) - 1):
            for i in range(n if kapali else n - 1):
                j = (i + 1) % n; m.poly([rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]], mat, [(s[i], t[k]), (s[i + 1], t[k]), (s[i + 1], t[k + 1]), (s[i], t[k + 1])])
        if not kapali and prof[0][0] <= .011:
            for i, sg in ((0, -1), (n - 1, 1)):
                P = [r[i] for r in rings] + [(xy[i][0], xy[i][1], rings[-1][i][2])]
                m.fill(P if sg > 0 else P[::-1], mat)
    def halka_silme(m, R, z, prof, mat, n=48, lodmax=1, a0=0, a1=360):
        """Dönel silme (kule, kasnak)."""
        if m.lod > lodmax: return
        m.torna([(R + o, z + dz) for o, dz in prof], n, mat, a0, a1, uvr=R)
    def boru(m, pts, r, mat, n=6, uc=False):
        """Kıvrımlı çubuk/halat/dal: pts 3B yol, r sayı ya da liste."""
        if m.lod == 2: return
        n = max(3, n if m.lod == 0 else 4); R = r if isinstance(r, (list, tuple)) else [r] * len(pts); P = [Vector(p) for p in pts]; rings = []; ref = None; s = 0; S = []
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
            if ref is None: ref = t.orthogonal().normalized()
            ref = (ref - t * ref.dot(t)).normalized(); b = t.cross(ref)
            rings.append([p + (ref * cos(k * TAU / n) + b * sin(k * TAU / n)) * R[i] for k in range(n)]); S.append(s); s += (P[min(i + 1, len(P) - 1)] - p).length
        for i in range(len(P) - 1):
            for k in range(n):
                l = (k + 1) % n; m.poly([rings[i][k], rings[i][l], rings[i + 1][l], rings[i + 1][k]], mat, [(k * R[i] * TAU / n, S[i]), ((k + 1) * R[i] * TAU / n, S[i]), ((k + 1) * R[i] * TAU / n, S[i + 1]), (k * R[i] * TAU / n, S[i + 1])])
        if uc: m.fill(rings[-1], mat); m.fill(rings[0][::-1], mat)
    # ---------------------------------------------------------------- çatılar
    def _dam(m, a, b, c, d, mat, kal, alt_mat, uvs=None, alt=False):
        """Eğimli dam yüzü: a-b saçak (dışarıdan soldan sağa), c-d mahya (c, b'nin üstünde). Saçak kalınlığı ve altı. alt: orta düzeyde de saçak altı çizilir (geniş saçak)."""
        A, B, C, D = map(Vector, (a, b, c, d)); t = (B - A).normalized(); n = (B - A).cross(D - A).normalized(); up = n.cross(t)
        uv = uvs or [((p - A).dot(t), (p - A).dot(up)) for p in (A, B, C, D)]
        q = [A, B] + ([C] if (C - D).length < 1e-6 else [C, D]); m.poly(q, mat, uv[:len(q)] if len(q) == 4 else [uv[0], uv[1], uv[2]])
        if kal and m.lod < 2:
            k = Vector((0, 0, -kal)); m.poly([A + k, B + k, B, A], alt_mat)
            if m.lod == 0 or alt: m.poly([p + k for p in q[::-1]], alt_mat)
        return n
    def besik(m, x0, y0, x1, y1, z, egim, mat, tasma=.4, eksen='x', yan=.0, kal=.14, alt_mat='ahsap', kalkan=None, mahya=True):
        """Beşik çatı: z saçak (duvar üstü) kotu, egim = yükselme/yatay, tasma saçak, yan: mahya yönünde taşma.
        kalkan: üçgen duvar malzemesi (duvar düzleminde kapatır). Mahya kotunu döndürür."""
        if eksen == 'y':
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            with m.at(cx, cy, 0, 90): return m.besik(-(y1 - y0) / 2, -(x1 - x0) / 2, (y1 - y0) / 2, (x1 - x0) / 2, z, egim, mat, tasma, 'x', yan, kal, alt_mat, kalkan, mahya)
        ym = (y0 + y1) / 2; zt = z + egim * (ym - y0); ze = z - egim * tasma; X0, X1 = x0 - yan, x1 + yan; dz = kal
        for sg in (1, -1):
            with m.at((x0 + x1) / 2, ym, 0, 0 if sg == 1 else 180):
                hx = (X1 - X0) / 2; hy = (y1 - y0) / 2 + tasma
                m._dam((-hx, -hy, ze + dz), (hx, -hy, ze + dz), (hx, 0, zt + dz), (-hx, 0, zt + dz), mat, kal, alt_mat, alt=max(tasma, yan) >= .5)
                if m.lod < 2:
                    m.poly([(hx, -hy, ze), (hx, 0, zt), (hx, 0, zt + dz), (hx, -hy, ze + dz)], alt_mat); m.poly([(-hx, 0, zt), (-hx, -hy, ze), (-hx, -hy, ze + dz), (-hx, 0, zt + dz)], alt_mat)
                elif yan == 0 or True:
                    pass
        if kalkan:
            m.poly([(x1, y0, z), (x1, y1, z), (x1, ym, zt)], kalkan, [(y0, z), (y1, z), (ym, zt)]); m.poly([(x0, y1, z), (x0, y0, z), (x0, ym, zt)], kalkan, [(-y1, z), (-y0, z), (-ym, zt)])
        if mahya and m.lod == 0: m.mahya_kiremit((X0, ym, zt + dz), (X1, ym, zt + dz), mat)
        return zt + dz
    def mahya_kiremit(m, a, b, mat, r=.11):
        """Mahya/dere sırtı: yarım yuvarlak kapak sırası."""
        if m.lod: return
        A, B = Vector(a), Vector(b); t = (B - A).normalized(); s = Vector((0, 0, 1)).cross(t).normalized(); up = t.cross(s) if t.cross(s).z > 0 else s.cross(t); L = (B - A).length
        P = [(-r * 1.15, -r * .35), (-r * .7, r * .55), (0, r * .9), (r * .7, r * .55), (r * 1.15, -r * .35)]
        pts = [[C + s * x + up * y for x, y in P] for C in (A, B)]
        for i in range(4): q = [pts[0][i], pts[0][i + 1], pts[1][i + 1], pts[1][i]]; m.poly(q[::-1], mat, [(0, i * .1), (0, i * .1 + .1), (L, i * .1 + .1), (L, i * .1)][::-1])
        m.fill(pts[0], mat); m.fill(pts[1][::-1], mat)
    def kirma(m, x0, y0, x1, y1, z, egim, mat, tasma=.5, kal=.14, alt_mat='ahsap', duz=0., mat_duz=None):
        """Kırma çatı (dört yana). duz>0: tepede düz bırakılan yarı genişlik. Tepe kotunu döndürür."""
        x0 -= tasma; y0 -= tasma; x1 += tasma; y1 += tasma; w, d = x1 - x0, y1 - y0; r = min(w, d) / 2 - duz; ze = z - egim * tasma + kal; zt = ze + egim * r
        a, b, c, e = (x0, y0), (x1, y0), (x1, y1), (x0, y1); A, B, C, E = (x0 + r, y0 + r), (x1 - r, y0 + r), (x1 - r, y1 - r), (x0 + r, y1 - r)
        for p, q, Q, P in ((a, b, B, A), (b, c, C, B), (c, e, E, C), (e, a, A, E)): m._dam((*p, ze), (*q, ze), (*Q, zt), (*P, zt), mat, kal, alt_mat, alt=tasma >= .5)
        if duz: m.poly([(*p, zt) for p in (A, B, C, E)], mat_duz or mat)
        if m.lod == 0:
            for p, P in ((a, A), (b, B), (c, C), (e, E)): m.mahya_kiremit((*p, ze), (*P, zt), mat)
            if not duz:
                if w > d + .01: m.mahya_kiremit((*A, zt), (*B, zt), mat)
                elif d > w + .01: m.mahya_kiremit((*A, zt), (*E, zt), mat)
        return zt
    def tekyon(m, x0, y0, x1, y1, z_on, z_arka, mat, tasma=.3, yan=.2, kal=.12, alt_mat='ahsap'):
        """Sundurma: ön (y0) alçak, arka (y1) yüksek."""
        e = (z_arka - z_on) / (y1 - y0); a, b = x0 - yan, x1 + yan; yo = y0 - tasma; zo = z_on - e * tasma
        m._dam((a, yo, zo + kal), (b, yo, zo + kal), (b, y1, z_arka + kal), (a, y1, z_arka + kal), mat, kal, alt_mat, alt=max(tasma, yan) >= .5)
        if m.lod < 2:
            m.poly([(b, yo, zo), (b, y1, z_arka), (b, y1, z_arka + kal), (b, yo, zo + kal)], alt_mat); m.poly([(a, y1, z_arka), (a, yo, zo), (a, yo, zo + kal), (a, y1, z_arka + kal)], alt_mat)
    def piramit(m, xy, z, h, mat, tasma=0., kal=0., alt_mat='ahsap'):
        """Çokgen (CCW) üstüne piramit/külah."""
        c = Vector((sum(p[0] for p in xy) / len(xy), sum(p[1] for p in xy) / len(xy))); P = [c + (Vector(p) - c) * (1 + tasma / (Vector(p) - c).length) for p in xy]
        for i in range(len(P)): p, q = P[i], P[(i + 1) % len(P)]; m._dam((*p, z), (*q, z), (*c, z + h), (*c, z + h), mat, kal, alt_mat, None, alt=tasma >= .5)
    # ---------------------------------------------------------------- mimari parçalar
    def sutun(m, x, y, z, h, d, duzen='dor', mat='mermer', yiv=None, mat_baslik=None, mat_kaide=None, kaide=True, n=None, daral=.84, abak=None):
        """Sütun: x,y merkez, z taban, h toplam boy, d alt çap. duzen: dor | toskana | ion | korint | bizans | baklava | mukarnas | duz"""
        mb = mat_baslik or mat; mk = mat_kaide or mb; r = d / 2; rt = r * daral
        with m.at(x, y, z):
            if m.lod == 2:
                m.torna([(r * .95, 0), (rt, h)], 4, mat, en_az=4); return
            hk = 0. if duzen == 'dor' or not kaide else d * .5
            hb = {'dor': d * .5, 'toskana': d * .4, 'ion': d * .55, 'korint': d * 1.15, 'bizans': d * .95, 'baklava': d * .75, 'mukarnas': d * .95, 'duz': d * .3}[duzen]
            if hk:
                m.kutu(0, 0, 0, d * 1.38, d * 1.38, d * .15, mk)
                pr = [(r * 1.34, .15), (r * 1.38, .20), (r * 1.34, .27), (r * 1.14, .30), (r * 1.10, .36), (r * 1.2, .40), (r * 1.2, .45), (r * 1.03, .5)]
                m.torna([(a, b * d) for a, b in pr], n or 16, mk)
            hs = h - hk - hb; F = yiv if yiv is not None else (20 if duzen == 'dor' else 24 if duzen in ('ion', 'korint') else 0)
            entasis = [(r + (rt - r) * t ** 1.5, hk + hs * t) for t in ((0, .35, .7, 1) if m.lod == 0 else (0, 1))]
            if F and m.lod == 0: m._yivli(entasis, F, mat, .06 if duzen == 'dor' else .09)
            else: m.torna(entasis, n or (16 if d > .5 else 12), mat, en_az=8 if d > .8 else 6)
            zc = hk + hs
            if duzen in ('dor', 'toskana', 'duz'):
                m.torna([(rt, zc), (rt * 1.04, zc + hb * .1), (rt * 1.12, zc + hb * .18), (r * 1.22, zc + hb * .5), (r * 1.25, zc + hb * .56)], n or 16, mb)
                a = abak or d * 1.28; m.kutu(0, 0, zc + hb * .55, a, a, hb * .45, mb, alt=True)
            elif duzen == 'ion':
                a = abak or d * 1.15
                m.torna([(rt, zc), (rt * 1.15, zc + hb * .35), (rt * 1.15, zc + hb * .4)], 16, mb)
                for sy in (-1, 1):
                    m.kutu(0, sy * rt * .78, zc + hb * .38, a * 1.0, rt * .5, hb * .4, mb, alt=True)
                if m.lod == 0:
                    for sx in (-1, 1):
                        with m.at(sx * a * .52, 0, zc + hb * .38):
                            k = 10; R = hb * .40; L = rt * 1.06
                            for i in range(k):
                                a_, b_ = TAU * i / k, TAU * (i + 1) / k; p = (R * cos(a_), R * sin(a_)); q = (R * cos(b_), R * sin(b_))
                                m.poly([(p[0], L, p[1]), (p[0], -L, p[1]), (q[0], -L, q[1]), (q[0], L, q[1])][::-1], mb)
                            for s_ in (-1, 1):
                                ring = [(R * cos(TAU * i / k), s_ * L, R * sin(TAU * i / k)) for i in range(k)]; m.fill(ring if s_ < 0 else ring[::-1], mb)
                                with m.at(0, s_ * L, 0): m.kutu(0, 0, -R * .28, R * .56, .04, R * .56, mb, alt=True)
                m.kutu(0, 0, zc + hb * .8, a, a, hb * .2, mb, alt=True)
            elif duzen == 'korint': m._korint(rt, zc, hb, d, mb, abak or d * 1.45)
            elif duzen == 'bizans':
                a = (abak or d * 1.5) / 2; k = 8; T = lambda r_, q, zz: [(max(-q, min(q, r_ * 1.5 * cos(TAU * (i + .5) / k))) if q else r_ * cos(TAU * (i + .5) / k), max(-q, min(q, r_ * 1.5 * sin(TAU * (i + .5) / k))) if q else r_ * sin(TAU * (i + .5) / k), zz) for i in range(k)]
                m.torna([(rt * 1.0, zc), (rt * 1.14, zc + hb * .05), (rt * 1.02, zc + hb * .1)], 12, mb)
                m.loft([T(rt * 1.02, 0, zc + hb * .1), T(a * .95, a * .82, zc + hb * .5), T(a * 1.2, a * .97, zc + hb * .82)], mb); m.kutu(0, 0, zc + hb * .82, a * 2, a * 2, hb * .18, mb, alt=True)
            elif duzen in ('baklava', 'mukarnas'):
                a = (abak or d * 1.4) / 2; m.torna([(rt, zc), (rt * 1.12, zc + hb * .04), (rt * 1.12, zc + hb * .1), (rt * 1.02, zc + hb * .13)], 12, mb)
                k = 8; kat = 2 if duzen == 'baklava' else 3; prev = [(rt * 1.05 * cos(TAU * i / k), rt * 1.05 * sin(TAU * i / k), zc + hb * .13) for i in range(k)]
                for j in range(1, kat + 1):
                    t = j / kat; zz = zc + hb * (.13 + .67 * t); R = rt * 1.05 + (a * 1.18 - rt * 1.05) * t; cur = []
                    for i in range(k):
                        q = TAU * (i + (.5 if j % 2 else 0)) / k; X, Y = R * cos(q), R * sin(q); cur.append((max(-a, min(a, X)), max(-a, min(a, Y)), zz))
                    for i in range(k):
                        i2 = (i + 1) % k
                        if j % 2: m.poly([prev[i], prev[i2], cur[i]], mb); m.poly([prev[i2], cur[i2], cur[i]], mb)
                        else: m.poly([prev[i], cur[i2], cur[i]], mb); m.poly([prev[i], prev[i2], cur[i2]], mb)
                    prev = cur
                m.fill(prev, mb); m.kutu(0, 0, zc + hb * .8, a * 2, a * 2, hb * .2, mb, alt=True)
    def _yivli(m, prof, F, mat, derin):
        k = F * 2; A = [TAU * i / k for i in range(k + 1)]; q = lambda r, i: r * (1 - (derin if i % 2 else 0))
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            for i in range(k):
                a, b = A[i], A[i + 1]
                m.poly([(q(r0, i) * cos(a), q(r0, i) * sin(a), z0), (q(r0, i + 1) * cos(b), q(r0, i + 1) * sin(b), z0), (q(r1, i + 1) * cos(b), q(r1, i + 1) * sin(b), z1), (q(r1, i) * cos(a), q(r1, i) * sin(a), z1)], mat, [(a * r0, z0), (b * r0, z0), (b * r0, z1), (a * r0, z1)])
    def _korint(m, rt, zc, hb, d, mb, ab):
        """Sadeleştirilmiş Korint: çan gövde, iki kıvrık yaprak kuşağı, köşe sarmalları, içbükey abaküs. m.korint_hafif=True: yarı yaprak."""
        m.torna([(rt, zc), (rt * 1.1, zc + hb * .05), (rt * .98, zc + hb * .1), (rt * 1.0, zc + hb * .5), (rt * 1.3, zc + hb * .86)], 12, mb)
        a = ab / 2; hafif = getattr(m, 'korint_hafif', False)
        if m.lod == 0:
            for of, za, zb, w, out in ((0, .09, .42, .37, .40), (22.5, .22, .70, .33, .52)):
                n = 4 if hafif else 8; w = w * (1.5 if hafif else 1)
                for i in range(n):
                    with m.at(rot=of + i * 360 / n):
                        z0, H = zc + hb * za, hb * (zb - za); P = [(1.03, .95, 0), (1.12, 1.05, .5), (1.12 + out * .55, .85, .97), (1.12 + out, .30, .80)]
                        for (r0, w0, h0), (r1, w1, h1) in zip(P, P[1:]):
                            L0, C0, R0 = (r0 * rt, -w0 * w * rt, z0 + h0 * H), ((r0 + .09) * rt, 0, z0 + h0 * H), (r0 * rt, w0 * w * rt, z0 + h0 * H)
                            L1, C1, R1 = (r1 * rt, -w1 * w * rt, z0 + h1 * H), ((r1 + .09) * rt, 0, z0 + h1 * H), (r1 * rt, w1 * w * rt, z0 + h1 * H)
                            m.poly([L0, C0, C1, L1], mb); m.poly([C0, R0, R1, C1], mb)
                        r0, w0, h0 = P[2]; q = w0 * w * rt      # yaprağın sırtı: kıvrımın üstünden çana kapanır
                        m.poly([(r0 * rt, -q, z0 + h0 * H), (r0 * rt, q, z0 + h0 * H), (rt * .98, q, z0 + h0 * H * .9), (rt * .98, -q, z0 + h0 * H * .9)], mb)
                        for sg in (-1, 1):                       # yan kapak
                            T = [(rt * .97, sg * w * rt * .95, z0), (1.03 * rt, sg * w * rt * .95, z0), (1.12 * rt, sg * w * rt * 1.05, z0 + H * .5), (r0 * rt, sg * q, z0 + h0 * H), (rt * .98, sg * q, z0 + h0 * H * .9)]
                            m.fill(T if sg < 0 else T[::-1], mb)
            for i in range(4):
                with m.at(rot=45 + i * 90):
                    w = rt * .13; q = a * 1.16; R = hb * .11; zv = zc + hb * .75
                    K = lambda r, zz, e: [(r, -w, zz), (r, w, zz), (r - e * .2, w, zz + e), (r - e * .2, -w, zz + e)]
                    m.loft([K(rt * 1.0, zc + hb * .56, hb * .12), K(rt * 1.0 + (q - rt) * .55, zc + hb * .72, hb * .10), K(q, zv + R * .1, hb * .09)], mb)
                    c = [(q + R * cos(TAU * k / 8), zv + R * sin(TAU * k / 8)) for k in range(8)]; e = w * 1.5
                    m.fill([(x, -e, z) for x, z in c], mb); m.fill([(x, e, z) for x, z in c[::-1]], mb)
                    for k in range(8):
                        (x0, z0), (x1, z1) = c[k], c[(k + 1) % 8]; m.poly([(x0, -e, z0), (x0, e, z0), (x1, e, z1), (x1, -e, z1)], mb)
                with m.at(rot=i * 90): m.kutu(a * .82, 0, zc + hb * .84, rt * .16, rt * .34, hb * .15, mb, alt=True)
        ring = []
        for i in range(4):
            c0, s0 = cos(radians(45 + 90 * i)), sin(radians(45 + 90 * i)); t = (-s0, c0); R = a * 1.30
            ring += [(c0 * R - t[0] * a * .12, s0 * R - t[1] * a * .12), (c0 * R + t[0] * a * .12, s0 * R + t[1] * a * .12)]
            cm, sm = cos(radians(90 + 90 * i)), sin(radians(90 + 90 * i)); ring.append((cm * a * .80, sm * a * .80))
        m.prizma(ring, zc + hb * .86, zc + hb, mb, ust=True, alt=True)
    def basamak(m, x0, y0, x1, y1, z, h, n, mat, gen=.32, yon='on'):
        """yon 'on': yalnız önde merdiven (y0'dan dışarı iner). 'cevre': dört yanda (krepis). Üst kot z+h, üst yüz x0..x1,y0..y1."""
        dh = h / n; n2 = n if m.lod == 0 else max(1, min(n, 3 if m.lod == 1 else 1)); g = gen * n / n2; dh = h / n2
        for i in range(n2):
            o = g * (n2 - 1 - i); z0, z1 = z + dh * i, z + dh * (i + 1); zb = z0
            if yon == 'cevre': m.box(x0 - o, y0 - o, zb, x1 + o, y1 + o, z1, mat)
            else:
                a, b = y0 - o - g, y0 - (o if i < n2 - 1 else 0)
                m.poly([(x0, a, z0), (x1, a, z0), (x1, a, z1), (x0, a, z1)], mat); m.poly([(x0, a, z1), (x1, a, z1), (x1, y0 - o + (0), z1), (x0, y0 - o, z1)], mat)
                m.poly([(x1, a, z), (x1, a + g, z), (x1, a + g, z1), (x1, a, z1)], mat); m.poly([(x0, a + g, z), (x0, a, z), (x0, a, z1), (x0, a + g, z1)], mat)
    def mazgal(m, p0, p1, z, mat, dis=1.0, bosluk=.8, h=.9, t=.45, tip='duz', dis_ofs=0., korkuluk=0.):
        """Mazgal dişleri p0→p1 (dışarıdan soldan sağa), kalınlık t içeri. tip: duz | sivri (Osmanlı) | kirlangic | harpusta. korkuluk: diş altı duvar."""
        L = hypot(p1[0] - p0[0], p1[1] - p0[1]); rot = math.degrees(atan2(p1[1] - p0[1], p1[0] - p0[0]))
        with m.at(p0[0], p0[1], z, rot):
            if korkuluk: m.box(0, 0, 0, L, t, korkuluk, mat)
            if m.lod == 2: return
            n = max(1, int(round((L + bosluk) / (dis + bosluk)))); s = (L - n * dis) / max(1, n - 1) if n > 1 else 0; k = korkuluk
            for i in range(n):
                u = i * (dis + s) if n > 1 else (L - dis) / 2; u1 = u + dis
                if tip == 'duz' or m.lod: m.box(u, 0, k, u1, t, k + h, mat)
                elif tip == 'harpusta':
                    m.box(u, 0, k, u1, t, k + h * .8, mat, ust=False); c = .05
                    m.loft([[(u - c, -c, k + h * .8), (u1 + c, -c, k + h * .8), (u1 + c, t + c, k + h * .8), (u - c, t + c, k + h * .8)], [(u - c, -c, k + h * .86), (u1 + c, -c, k + h * .86), (u1 + c, t + c, k + h * .86), (u - c, t + c, k + h * .86)], [(u, t * .5 - .02, k + h), (u1, t * .5 - .02, k + h), (u1, t * .5 + .02, k + h), (u, t * .5 + .02, k + h)]], mat, ust=True, alt=True)
                else:
                    um = (u + u1) / 2
                    P = [(u, k), (u1, k), (u1, k + h * .6), (um, k + h), (u, k + h * .6)] if tip == 'sivri' else [(u, k), (u1, k), (u1, k + h), (um, k + h * .68), (u, k + h)]
                    m.fill([(a, 0, b) for a, b in P], mat); m.fill([(a, t, b) for a, b in P[::-1]], mat)
                    for (a, b), (c, e) in zip(P[1:], P[2:] + P[:1]): m.poly([(a, 0, b), (a, t, b), (c, t, e), (c, 0, e)], mat)
    def mazgal_halka(m, R, z, mat, n=24, oran=.55, h=.9, t=.45, tip='duz'):
        if m.lod == 2: return
        a = 360 / n * oran
        for i in range(n):
            q = 360 / n * i; A = [radians(q), radians(q + a)]; r = R - t
            P = [(R * cos(A[0]), R * sin(A[0])), (R * cos(A[1]), R * sin(A[1])), (r * cos(A[1]), r * sin(A[1])), (r * cos(A[0]), r * sin(A[0]))]
            if tip == 'sivri' and m.lod == 0:
                m.prizma(P, z, z + h * .62, mat, ust=False); c = [((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2), ((P[2][0] + P[3][0]) / 2, (P[2][1] + P[3][1]) / 2)]; zz, zt = z + h * .62, z + h
                m.poly([(*P[0], zz), (*P[1], zz), (*c[0], zt)], mat); m.poly([(*P[2], zz), (*P[3], zz), (*c[1], zt)], mat); m.poly([(*P[1], zz), (*P[2], zz), (*c[1], zt), (*c[0], zt)], mat); m.poly([(*P[3], zz), (*P[0], zz), (*c[0], zt), (*c[1], zt)], mat)
            else: m.prizma(P, z, z + h, mat)
    def konsollar(m, p0, p1, z, mat, ara=1.2, en=.35, cik=.5, h=.6, kademe=3):
        """Kademeli taş konsol dizisi; z üst kot."""
        if m.lod == 2: return
        L = hypot(p1[0] - p0[0], p1[1] - p0[1]); rot = math.degrees(atan2(p1[1] - p0[1], p1[0] - p0[0])); n = max(2, int(L / ara) + 1); kademe = kademe if m.lod == 0 else 1
        with m.at(p0[0], p0[1], z, rot):
            for i in range(n):
                u = (L - en) * i / (n - 1)
                for k in range(kademe): m.box(u, -cik * (kademe - k) / kademe, -h * (k + 1) / kademe, u + en, 0, -h * k / kademe, mat, alt=True, ust=False)
    def alem(m, x, y, z, h, mat='yaldiz', tip='hilal'):
        """Kubbe/minare alemi: boğumlu küreler + hilal (Osmanlı) ya da haç (Bizans)."""
        if m.lod == 2: return
        with m.at(x, y, z):
            p = [(.05, -.15), (.05, .06), (.14, .13), (.16, .20), (.10, .28), (.04, .32), (.04, .36), (.10, .42), (.11, .46), (.06, .52), (.025, .56), (.025, .64), (0, .66)]
            m.torna([(r * h * .8, zz * h) for r, zz in p], 10, mat, en_az=4)
            if m.lod: return
            if tip == 'hilal':
                n = 12; R = .16 * h; out = []; inn = []
                for i in range(n + 1):
                    a = radians(-250 + 320 * i / n) ; out.append((R * cos(a), .80 * h + R * sin(a)))
                    t = i / n; w = sin(pi * t) * .055 * h + .004 * h; inn.append(((R - w) * cos(a), .80 * h + (R - w) * sin(a)))
                for sg in (-1, 1):
                    y0 = sg * .02 * h
                    for i in range(n):
                        q = [(out[i][0], y0, out[i][1]), (out[i + 1][0], y0, out[i + 1][1]), (inn[i + 1][0], y0, inn[i + 1][1]), (inn[i][0], y0, inn[i][1])]; m.poly(q if sg < 0 else q[::-1], mat)
                for i in range(n):
                    a, b = out[i], out[i + 1]; m.poly([(a[0], .02 * h, a[1]), (b[0], .02 * h, b[1]), (b[0], -.02 * h, b[1]), (a[0], -.02 * h, a[1])], mat)
                    a, b = inn[i], inn[i + 1]; m.poly([(a[0], -.02 * h, a[1]), (b[0], -.02 * h, b[1]), (b[0], .02 * h, b[1]), (a[0], .02 * h, a[1])], mat)
            elif tip == 'hac':
                m.kutu(0, 0, .6 * h, .06 * h, .05 * h, .4 * h, mat); m.kutu(0, 0, .8 * h, .26 * h, .05 * h, .06 * h, mat, alt=True)
    def minare(m, x, y, z, H, r, serefe=2, mat='kesme-tas-osmanli', kursu=None, kursu_h=None, kulah=None, n=16, yivli=False, mat_kulah='kursun', korkuluk='mermer', alem_h=2.2, on=0):
        """Klasik Osmanlı minaresi: kürsü, pabuç, gövde, mukarnas altlı şerefeler, petek, kurşun külah, alem. H: alem hariç tepe kotu (z'den).
        r: gövde yarıçapı. serefe: sayı ya da kot listesi (z'den). kursu: kare kürsü eni."""
        kw = kursu or r * 3.0; kh = kursu_h or H * .16; kul = kulah or r * 5.2; pab = r * 2.0; zp = kh + pab; ztop = H - kul
        S = list(serefe) if isinstance(serefe, (list, tuple)) else [zp + (ztop - zp) * f for f in {1: (.80,), 2: (.58, .84), 3: (.44, .66, .87)}[serefe]]
        n1 = {0: n, 1: 8, 2: 6}[m.lod]; old = m.lod
        with m.at(x, y, z):
            q = kw / 2; m.box(-q, -q, 0, q, q, kh, mat, ust=False)
            if old < 2: m.silme([(-q, -q), (q, -q), (q, q), (-q, q)], kh - .3, [(0, 0), (.10, .10), (.10, .22), (.16, .30), (0, .30)], mat)
            k = 8; A = lambda R, zz, o=.5: [(R / cos(pi / k) * cos(TAU * (i + o) / k), R / cos(pi / k) * sin(TAU * (i + o) / k), zz) for i in range(k)]
            sq = [(q, q * .42), (q * .42, q), (-q * .42, q), (-q, q * .42), (-q, -q * .42), (-q * .42, -q), (q * .42, -q), (q, -q * .42)]
            if old < 2:
                base = [(q, 0), (q, q), (0, q), (-q, q), (-q, 0), (-q, -q), (0, -q), (q, -q)]; ring = A(r * 1.06, zp)
                ring = [(r * 1.06 / cos(pi / k) * cos(TAU * i / k), r * 1.06 / cos(pi / k) * sin(TAU * i / k), zp) for i in range(k)]; m.loft([[(*p, kh) for p in base], ring], mat)
            else: m.loft([[(q, q, kh), (-q, q, kh), (-q, -q, kh), (q, -q, kh)], [(r * .75, r * .75, zp), (-r * .75, r * .75, zp), (-r * .75, -r * .75, zp), (r * .75, -r * .75, zp)]], mat)
            m.lod = 0
            zs = [zp] + S; rr = r
            for i, zc in enumerate(zs):
                son = i == len(zs) - 1; zn = ztop if son else zs[i + 1]; rg = rr * (.80 if son else 1.)
                if old == 0 and yivli: m._yivli([(rg, zc), (rg, zn)], n, mat, .05)
                else: m.torna([(rg, zc), (rg * (.985 if old == 0 else 1), zn)], n1, mat)
                if old == 0 and i == 0: m.torna([(rr, zp), (rr * 1.12, zp + .12), (rr * 1.12, zp + .3), (rr, zp + .42)], n, mat)
                if not son:
                    R = rr * 1.62; hm = rr * 1.15; m.lod = old
                    if old == 0:
                        kat = 4; prev = None
                        for j in range(kat):
                            r0 = rr + (R - rr) * j / kat; r1 = rr + (R - rr) * (j + 1) / kat; z0 = zn - hm + hm * j / kat; z1 = zn - hm + hm * (j + 1) / kat; N2 = 16; o = .5 if j % 2 else 0
                            for a in range(N2):
                                a0, a1, am = TAU * (a + o) / N2, TAU * (a + 1 + o) / N2, TAU * (a + .5 + o) / N2; P = lambda R_, t, zz: (R_ * cos(t), R_ * sin(t), zz)
                                rm = r0 + (r1 - r0) * .15
                                m.poly([P(r0, a0, z0), P(rm, am, z0), P(r1, am, z1), P(r1, a0, z1)], mat, ton=.94); m.poly([P(rm, am, z0), P(r0, a1, z0), P(r1, a1, z1), P(r1, am, z1)], mat, ton=.94)
                        m.lod = 0; m.torna([(R, zn), (R * 1.05, zn + .06), (R * 1.05, zn + .2), (R * .99, zn + .22), (R * .99, zn + 1.1), (R * 1.03, zn + 1.12), (R * 1.03, zn + 1.22), (R * .93, zn + 1.22), (R * .93, zn + .2), (rr * .7, zn + .2)], n, korkuluk)
                    else:
                        m.lod = 0; m.torna([(rr, zn - hm), (R, zn), (R, zn + 1.2), (rr * .7, zn + 1.2)] if old == 1 else [(rr, zn - hm), (R, zn), (R, zn + 1.2), (rr, zn + 1.2)], n1, mat)
                    m.lod = 0
                rr = rg if not son else rr
                rr *= .94 if not son else 1
            rk = rr * .80 * 1.16
            prof = [(rk * .9, ztop - .25), (rk, ztop - .12), (rk, ztop), (rk * 1.06, ztop + .06), (0, H)]
            m.torna(prof[:3], n1, mat) if old == 0 else None; m.torna(prof[3:] if old == 0 else [(rk, ztop), (0, H)], n1, mat_kulah); m.lod = old
            m.alem(0, 0, H - .25, alem_h)
        return S
    def tonoz(m, x0, y0, x1, y1, z, mat, yuk=None, n=10, kalkan=None):
        """Beşik tonoz sırtı, eksen Y."""
        w = (x1 - x0) / 2; yuk = yuk or w; n = {0: n, 1: max(4, n // 2), 2: 2}[m.lod]; xm = (x0 + x1) / 2; P = [(xm + w * cos(pi * i / n), z + yuk * sin(pi * i / n)) for i in range(n + 1)]; s = 0
        for a, b in zip(P, P[1:]):
            l = hypot(b[0] - a[0], b[1] - a[1]); m.poly([(a[0], y0, a[1]), (a[0], y1, a[1]), (b[0], y1, b[1]), (b[0], y0, b[1])], mat, [(y0, s), (y1, s), (y1, s + l), (y0, s + l)]); s += l
        if kalkan:
            m.fill([(x, y0, zz) for x, zz in P], kalkan); m.fill([(x, y1, zz) for x, zz in P[::-1]], kalkan)
    def kemer_dizisi(m, p0, p1, z0, z1, mat, n, acik, yay_h, kalin=1., tip='kemer', kemer=None, kenar=None, ic=None):
        """Kemerli açık duvar (revak, su kemeri): n göz, her göz 'acik' eninde, yay_h toplam boyda; iki yüzü ve içi vardır."""
        L = hypot(p1[0] - p0[0], p1[1] - p0[1]); e = L / n
        m.duvar(p0, p1, z0, z1, mat, [Op(e * (i + .5), 0, acik, yay_h, tip, dolgu=None, kemer=kemer, ic=ic) for i in range(n)], kalin=kalin, arka=True)
    def alinlik(m, x0, x1, y, z, h, mat, derin=.3, cerceve=None, ic=None):
        """Üçgen alınlık, ön yüz y'de (-Y'ye bakar)."""
        xm = (x0 + x1) / 2; m.poly([(x0, y, z), (x1, y, z), (xm, y, z + h)], ic or mat)
    def yer(m, x0, y0, x1, y1, mat, z=.02, parca=0):
        m.poly([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], mat)

# -------------------------------------------------------------------- yardımcılar
def daire(R, n, a0=0., a1=360.): return [(R * cos(radians(a0 + (a1 - a0) * i / n)), R * sin(radians(a0 + (a1 - a0) * i / n))) for i in range(n if a1 - a0 >= 359.9 else n + 1)]
def cokgen(R, n, duz_on=True):
    """Düzgün çokgen, R kenar ortası uzaklığı; bir kenarı -Y'ye bakar."""
    o = -90 + 180 / n; return [(R / cos(pi / n) * cos(radians(o + 360 * i / n)), R / cos(pi / n) * sin(radians(o + 360 * i / n))) for i in range(n)]
def dikd(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
def _nrm(a, b): d = (b - a).normalized(); return Vector((d.y, -d.x))
def _ic(p, P):
    x, y = p[0], p[1]; r = False; j = len(P) - 1
    for i in range(len(P)):
        a, b = P[i], P[j]
        if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]: r = not r
        j = i
    return r
def _offset(P, b, kapali, yatay=False):
    """Kontur dışına b kadar (P CCW açıklık konturu)."""
    n = len(P); out = []
    for i in range(n):
        p = Vector(P[i]); a = Vector(P[i - 1]) if kapali or i else None; c = Vector(P[(i + 1) % n]) if kapali or i < n - 1 else None
        n1 = _nrm(a, p) if a is not None and (p - a).length > 1e-7 else None; n2 = _nrm(p, c) if c is not None and (c - p).length > 1e-7 else None
        if n1 is None: v = n2
        elif n2 is None: v = n1
        else: v = (n1 + n2) / max(.35, 1 + n1.dot(n2))
        if yatay and not kapali and i in (0, n - 1): v = Vector((1 if v.x > 0 else -1, 0))
        out.append((p.x + v.x * b, p.y + v.y * b))
    return out
def _kutuf(m, f, u0, u1, v0, v1, d0, d1, mat):
    P = lambda u, v, d: f(u, v, d)
    m.poly([P(u0, v0, d0), P(u1, v0, d0), P(u1, v1, d0), P(u0, v1, d0)], mat); m.poly([P(u0, v1, d0), P(u1, v1, d0), P(u1, v1, d1), P(u0, v1, d1)], mat)
    m.poly([P(u0, v0, d1), P(u1, v0, d1), P(u1, v0, d0), P(u0, v0, d0)], mat); m.poly([P(u1, v0, d0), P(u1, v0, d1), P(u1, v1, d1), P(u1, v1, d0)], mat); m.poly([P(u0, v0, d1), P(u0, v0, d0), P(u0, v1, d0), P(u0, v1, d1)], mat)
def _sade(P, tol):
    """Douglas-Peucker."""
    if len(P) < 3: return list(P)
    a, b = Vector(P[0]), Vector(P[-1]); L = (b - a).length; best, k = -1, 0
    for i in range(1, len(P) - 1):
        p = Vector(P[i]); d = (p - a).length if L < 1e-9 else abs((b - a).x * (a - p).y - (a - p).x * (b - a).y) / L
        if d > best: best, k = d, i
    if best <= tol: return [P[0], P[-1]]
    return _sade(P[:k + 1], tol)[:-1] + _sade(P[k:], tol)
