"""330 açılış alayı: yaldızlı tören arabası ve üstünde yaldızlı ahşap Konstantin heykeli; sağ elindeki kürede küçük Tykhe.
Kaynak: Malalas 13.8 ve Paskalya Kroniği (330) alayı ve heykeli anlatır, arabanın biçimini vermez: araba temsilîdir (dört tekerlekli Roma tören arabası).
python build.py [--hizli] [araba|direk|celenk|defne-dal ...]"""
import json, math, sys
from math import cos, sin, pi, radians
from pathlib import Path
import bpy, numpy as np
from mathutils import Vector
KOK = Path(__file__).resolve().parent; sys.path.insert(0, str(KOK.parents[1] / 'kit'))
from ist3d import uretim
from ist3d.model import *
CODEX = Path('/home/user/istanbul-3d/production/codex/02-nova-roma-330')
MAT = {'altin': ('yaldiz', dict(renk='#E0B04A', rough=.34)), 'altin-koyu': ('yaldiz', dict(renk='#A87A2C', rough=.5)), 'erguvan': ('bez', dict(renk='#571C36')), 'ahsap': ('ahsap', dict(renk='#5B3A22')), 'boya': ('ahsap-boyali', dict(renk='#7E2A22')), 'demir': ('demir', {}), 'defne': ('bez', dict(renk='#48602E')), 'yaprak': ('bez', dict(renk='#5C7836', iki_yuz=True)), 'krem': ('bez', dict(renk='#DCD0B6')), 'mermer': ('mermer', dict(renk='#CFC8B8')), 'kirmizi': ('bez', dict(renk='#A32B22'))}

def teker(m, x, y, r=.62):
    """Sekiz parmaklı teker; dingil X yönünde."""
    n = 26 if m.lod == 0 else 12; e = .075; s = 1 if x > 0 else -1
    P = [(cos(2 * pi * i / n), sin(2 * pi * i / n)) for i in range(n + 1)]; ic = r - .11
    for (a, b), (c, d) in zip(P, P[1:]):
        m.poly([(x + e, y + r * a, r + r * b), (x + e, y + r * c, r + r * d), (x - e, y + r * c, r + r * d), (x - e, y + r * a, r + r * b)][::-1], 'demir')
        m.poly([(x + e, y + ic * a, r + ic * b), (x + e, y + ic * c, r + ic * d), (x - e, y + ic * c, r + ic * d), (x - e, y + ic * a, r + ic * b)], 'boya')
        for q in (1, -1):
            f = [(x + q * e, y + ic * a, r + ic * b), (x + q * e, y + r * a, r + r * b), (x + q * e, y + r * c, r + r * d), (x + q * e, y + ic * c, r + ic * d)]; m.poly(f if q > 0 else f[::-1], 'altin')
    for k in range(8 if m.lod == 0 else 4): t = 2 * pi * k / 8; m.boru([(x, y + .08 * cos(t), r + .08 * sin(t)), (x, y + (ic + .02) * cos(t), r + (ic + .02) * sin(t))], .032, 'altin', n=5)
    with m.at(x, y, r, 0): 
        for q in (1, -1):
            g = [(q * .02, .13), (q * .13, .13), (q * .17, .09), (q * .24, .07), (q * .25, 0)]
            for (x0, r0), (x1, r1) in zip(g, g[1:]):
                for i in range(10):
                    a, b = 2 * pi * i / 10, 2 * pi * (i + 1) / 10; f = [(x0, r0 * cos(a), r0 * sin(a)), (x0, r0 * cos(b), r0 * sin(b)), (x1, r1 * cos(b), r1 * sin(b)), (x1, r1 * cos(a), r1 * sin(a))]; m.poly(f if q > 0 else f[::-1], 'altin')
def dis(m, xy, z, prof, mat):
    """Dikdörtgen gövde silmesi: prof = [(dışa taşma, dz)…]."""
    x0, y0, x1, y1 = xy
    for (o0, h0), (o1, h1) in zip(prof, prof[1:]):
        A = [(x0 - o0, y0 - o0), (x1 + o0, y0 - o0), (x1 + o0, y1 + o0), (x0 - o0, y1 + o0)]; B = [(x0 - o1, y0 - o1), (x1 + o1, y0 - o1), (x1 + o1, y1 + o1), (x0 - o1, y1 + o1)]
        for i in range(4): j = (i + 1) % 4; m.poly([(*A[i], z + h0), (*A[j], z + h0), (*B[j], z + h1), (*B[i], z + h1)], mat)
    o, h = prof[-1]; m.poly([(x0 - o, y0 - o, z + h), (x1 + o, y0 - o, z + h), (x1 + o, y1 + o, z + h), (x0 - o, y1 + o, z + h)], mat)
def rozet(m, u, v, r, mat='altin'):
    """Yerel düzlem: x = u, z = v, dışarı -y."""
    n = 14
    for (r0, d0), (r1, d1) in zip([(r, 0), (r, .03), (r * .82, .045), (r * .7, .015), (r * .42, .02), (r * .3, .06)], [(r, .03), (r * .82, .045), (r * .7, .015), (r * .42, .02), (r * .3, .06), (0, .075)]):
        for i in range(n):
            a, b = 2 * pi * i / n, 2 * pi * (i + 1) / n; m.poly([(u + r0 * cos(a), -d0, v + r0 * sin(a)), (u + r0 * cos(b), -d0, v + r0 * sin(b)), (u + r1 * cos(b), -d1, v + r1 * sin(b)), (u + r1 * cos(a), -d1, v + r1 * sin(a))], mat)
def feston(m, u0, u1, v, sark, r=.05, mat='defne'):
    n = 9; m.boru([(u0 + (u1 - u0) * i / n, -.05, v - sark * 4 * (i / n) * (1 - i / n)) for i in range(n + 1)], r, mat, n=6)
def araba(m):
    m.over = MAT; W, L = .84, 1.72                     # yarı en, yarı boy
    for y in (-1.12, 1.16):
        m.boru([(-1.02, y, .62), (1.02, y, .62)], .05, 'demir', n=6)
        for x in (-1.0, 1.0): teker(m, x, y)
    m.box(-.5, -L, .72, .5, L, .86, 'ahsap', alt=True)
    dis(m, (-W, -L, W, L), .84, [(-.02, 0), (.07, .02), (.07, .07), (.02, .11), (0, .13), (0, .58), (.03, .60), (.09, .68), (.09, .75), (-.05, .76)], 'altin')
    m.box(-W, -L, .845, W, L, .85, 'ahsap', alt=True, ust=False, yan=False)
    # gövde panoları: çelenk, rozet
    for rot, H in ((0, W), (180, W), (90, L), (270, L)):
        D = L if rot in (0, 180) else W
        with m.at(0, 0, 0, rot):
            with m.at(0, -D, 0):
                k = 1 if H == W else 3; g = 2 * H / k
                for i in range(k):
                    c = -H + g * (i + .5); feston(m, c - g / 2 + .08, c + g / 2 - .08, 1.38, .2); rozet(m, c, 1.27, .13)
                for i in range(k + 1): c = -H + g * i; c = max(-H + .09, min(H - .09, c)); m.box(c - .06, -.035, .97, c + .06, 0, 1.42, 'altin-koyu')
    # üst kaide, erguvan örtü
    dis(m, (-.62, -.62, .62, .62), 1.60, [(.24, 0), (.24, .10), (.14, .10), (.14, .20), (.03, .23), (0, .25), (0, .55), (.03, .57), (.07, .62), (.07, .67)], 'altin')
    m.box(-W + .02, -L + .02, 1.60, W - .02, L - .02, 1.615, 'erguvan')
    for s in (1, -1):                                   # yandan sarkan kıvrımlı erguvan örtü, altın saçak
        for y0, y1 in ((-L + .12, -.95), (.95, L - .12)):
            n = 14; w = lambda t: .035 * sin(t * 6 * pi); P = [(y0 + (y1 - y0) * i / n, w(i / n)) for i in range(n + 1)]
            for (a, e), (b, f) in zip(P, P[1:]):
                q = [(s * (W + .11), a, 1.60), (s * (W + .11), b, 1.60), (s * (W + .13 + f), b, 1.12), (s * (W + .13 + e), a, 1.12)]; m.poly(q if s < 0 else q[::-1], 'erguvan', [(a, 0), (b, 0), (b, .5), (a, .5)])
                q = [(s * (W + .135 + e), a, 1.12), (s * (W + .135 + f), b, 1.12), (s * (W + .14 + f), b, 1.05), (s * (W + .14 + e), a, 1.05)]; m.poly(q if s < 0 else q[::-1], 'altin')
                q = [(s * (W - .02), a, 1.615), (s * (W - .02), b, 1.615), (s * (W + .11), b, 1.60), (s * (W + .11), a, 1.60)]; m.poly(q[::-1] if s < 0 else q, 'erguvan')
    # köşelerde yaldızlı kartal yerine topuzlu kısa direkler (biçim temsilî)
    for x in (-W + .1, W - .1):
        for y in (-L + .1, L - .1):
            with m.at(x, y, 1.6): m.torna([(.07, 0), (.075, .05), (.035, .09), (.045, .2), (.03, .36), (.07, .4), (.085, .47), (.06, .54), (0, .58)], 10, 'altin')
    # ok ve boyunduruk: dört at yan yana
    m.boru([(0, -L + .1, .78), (0, -L - 1.2, .85), (0, -L - 3.0, 1.12)], .055, 'boya', n=6)
    m.boru([(-1.75, -L - 2.95, 1.2), (-1.2, -L - 3.0, 1.3), (-.6, -L - 3.0, 1.18), (0, -L - 3.0, 1.2), (.6, -L - 3.0, 1.18), (1.2, -L - 3.0, 1.3), (1.75, -L - 2.95, 1.2)], .04, 'altin', n=6)
    for x in (-1.5, -.5, .5, 1.5): m.boru([(x * .45, -L + .02, .92), (x * .9 + (.25 if x > 0 else -.25), -L - 2.95, 1.17)], .012, 'ahsap', n=4)
def cubuk(m, h, r, mat): m.torna([(r, 0), (r, h), (0, h + .02)], 7, mat)
def bez(m, w, z0, z1, mat, y=0., n=10, kat=.05, dalga=2.5, sacak=.16, iki=True, rz=0.):
    """Asılı bez: üst kenarı z0, altı z1; kıvrım aşağı doğru açılır; altında yaldız saçak, ortada rozet. Önü -y."""
    n = n if m.lod == 0 else 4; K = [(0., 0.), (.35, .55), (1., 1.)] if m.lod == 0 else [(0., 0.), (1., 1.)]; X = [-w / 2 + w * i / n for i in range(n + 1)]; e = lambda i, t: y - kat * t * sin(i / n * 2 * pi * dalga)
    for s in ((1, -1) if iki else (1,)):
        o = -s * .006
        for i in range(n):
            for (a, u), (b, v) in zip(K, K[1:]):
                za, zb = z0 + (z1 - z0) * a, z0 + (z1 - z0) * b; q = [(X[i], e(i, v) + o, zb), (X[i + 1], e(i + 1, v) + o, zb), (X[i + 1], e(i + 1, u) + o, za), (X[i], e(i, u) + o, za)]; m.poly(q if s > 0 else q[::-1], mat)
            q = [(X[i], e(i, 1) + o, z1 - sacak), (X[i + 1], e(i + 1, 1) + o, z1 - sacak), (X[i + 1], e(i + 1, 1) + o, z1), (X[i], e(i, 1) + o, z1)]; m.poly(q if s > 0 else q[::-1], 'altin')
        if rz:
            with m.at(0, y - s * kat * .8, z0 + (z1 - z0) * .45, 0 if s > 0 else 180): rozet(m, 0, 0, rz)
def direk(m):
    """Defne sarılı tören direği (9 m), kolundan sarkan erguvan vexillum."""
    m.over = MAT; m.torna([(.42, 0), (.42, .14), (.32, .2), (.32, .62), (.38, .68), (.38, .8), (0, .82)], 14, 'mermer'); m.torna([(.08, .8), (.06, 8.3), (.0, 8.32)], 9, 'ahsap')
    m.torna([(.05, 8.25), (.15, 8.36), (.17, 8.52), (.11, 8.66), (.03, 8.8), (0, 9.15)], 10, 'altin'); m.boru([(-.95, 0, 7.9), (.95, 0, 7.9)], .035, 'altin', n=6)
    for x in (-.97, .97): m.torna([(0, 7.8), (.07, 7.86), (.07, 7.94), (0, 8.0)], 8, 'altin') if False else m.kutu(x, 0, 7.84, .1, .1, .12, 'altin')
    bez(m, 1.6, 7.88, 5.2, 'erguvan', y=-.11, kat=.06, rz=.3)
    n = 30 if m.lod == 0 else 10; m.boru([(.11 * cos(i * .8), .11 * sin(i * .8), .85 + 4.2 * i / n) for i in range(n + 1)], .05, 'defne', n=5)
def ortu(mat):
    """Üst kat korkuluğundan sarkan bez (1,5 × 2,7 m); asılma kotu z = 0, önü -y."""
    def kur(m): m.over = MAT; bez(m, 1.5, .05, -2.5, mat, kat=.045, iki=False, rz=.24); m.poly([(-.75, 0, .05), (.75, 0, .05), (.75, .35, .06), (-.75, .35, .06)], mat)
    return kur
def sancak(m):
    """Elde taşınan tören sancağı (vexillum): sırık, kol, saçaklı erguvan bez; tutuş noktası (0, 0, 0)."""
    m.over = MAT; m.torna([(.02, -1.15), (.02, 1.95), (0, 1.96)], 6, 'ahsap'); m.torna([(.02, 1.9), (.05, 1.96), (.03, 2.02), (.07, 2.12), (.0, 2.3)], 8, 'altin'); m.boru([(-.4, 0, 1.8), (.4, 0, 1.8)], .016, 'altin', n=5)
    n = 8
    for s in (1, -1):
        for i in range(n):
            a, b = -.36 + .72 * i / n, -.36 + .72 * (i + 1) / n; e, f = .02 * sin(i * 1.4), .02 * sin(i * 1.4 + 1.4)
            for z0, z1, mt in ((1.79, 1.02, 'erguvan'), (1.02, .94, 'altin')): q = [(a, e - s * .004, z1), (b, f - s * .004, z1), (b, f * .3 - s * .004, z0) if z0 > 1.5 else (b, f - s * .004, z0), (a, e * .3 - s * .004, z0) if z0 > 1.5 else (a, e - s * .004, z0)]; m.poly(q if s > 0 else q[::-1], mt)
    with m.at(0, -.012, 1.42): rozet(m, 0, 0, .15)
    with m.at(0, .012, 1.42, 180): rozet(m, 0, 0, .15)
def dal(m):
    """Elde defne dalı: tutuş (0, 0, 0)."""
    m.over = MAT; m.boru([(0, 0, -.08), (.01, 0, .3), (.03, 0, .62)], .008, 'ahsap', n=4)
    for i in range(18):
        t = i / 17; a = i * 2.4; z = .1 + .52 * t; l = .13 - .05 * t; c, s = cos(a), sin(a); x = .03 * t; b = (x + c * l * .8, s * l * .8, z + l * .75)
        m.poly([(x, 0, z), (x + c * l * .4 - s * .024, s * l * .4 + c * .024, z + l * .3), b, (x + c * l * .4 + s * .024, s * l * .4 - c * .024, z + l * .3)], 'yaprak')
def feston12(m):
    """İki sütun arasına asılan defne çelengi (4,4 m), ortada erguvan şerit; asılma kotu z = 0, dışa -y."""
    m.over = MAT; n = 14 if m.lod == 0 else 7; L = 4.4; P = [(-L / 2 + L * i / n, 0, -.85 * 4 * (i / n) * (1 - i / n)) for i in range(n + 1)]; m.boru(P, .13, 'defne', n=6)
    for x in (-L / 2, L / 2): m.box(x - .07, -.1, -.95, x + .07, -.06, .1, 'erguvan', alt=True); m.box(x - .07, .06, -.95, x + .07, .1, .1, 'erguvan', alt=True)
    m.torna([(.0, -.99), (.15, -.97), (.17, -.85), (.15, -.73), (0, -.71)], 8, 'altin')

def cicek(m):
    """Yere serpilmiş çiçek ve defne yaprağı, 3 × 3 m."""
    import random
    m.over = MAT; r = random.Random(7)
    for i in range((150, 60, 24)[m.lod]):
        a = r.uniform(0, 6.283); q = 1.6 * r.random() ** .7; x, y = q * cos(a), q * sin(a); b = r.uniform(0, 6.283); u = r.uniform(.022, .045) * (1, 1.6, 2.4)[m.lod]; v = u * r.uniform(.45, .8); z = r.uniform(.006, .02); e = r.uniform(-.012, .012); c, s = cos(b), sin(b)
        m.poly([(x + c * dx - s * dy, y + s * dx + c * dy, z + (e if dx > 0 else 0)) for dx, dy in ((-u, 0), (0, -v), (u, 0), (0, v))], r.choice(['gul', 'gul', 'gul-acik', 'yaprak', 'krem']))
MAT.update({'gul': ('bez', dict(renk='#B8324A')), 'gul-acik': ('bez', dict(renk='#E08FA0'))})
def yaldiz_doku(img, ad, taban=(1., .73, .30)):
    """Tunç dokunun açıklık koyuluğundan yaldız doku."""
    w, h = img.size; a = np.empty(w * h * 4, 'f'); img.pixels.foreach_get(a); a = a.reshape(-1, 4); L = a[:, :3] @ np.array([.3, .59, .11], 'f'); L = L / max(1e-3, np.percentile(L, 70)); t = np.clip(.30 + .62 * L, .34, 1.)[:, None]
    o = np.ones_like(a); o[:, :3] = np.clip(np.array(taban, 'f') * t ** np.array([.8, 1.0, 1.35], 'f'), 0, 1); y = bpy.data.images.new(ad, w, h); y.pixels.foreach_set(o.ravel()); y.scale(1024, 1024); y.filepath_raw = str(KOK / f'taslak/{ad}.png'); y.file_format = 'PNG'; y.save(); y.pack(); return y
def heykel(ad, H, yer, don, ucgen):
    n = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(CODEX / ad / f'{ad}-yakin.glb')); obs = [o for o in bpy.data.objects if o not in n and o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; W = o.matrix_world.copy(); o.parent = None; o.matrix_world = W; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    V = np.array([v.co for v in o.data.vertices]); lo, hi = V.min(0), V.max(0); s = H / (hi[2] - lo[2]); a = radians(don); o.data.transform(__import__('mathutils').Matrix.Translation(yer) @ __import__('mathutils').Matrix.Rotation(a, 4, 'Z') @ __import__('mathutils').Matrix.Scale(s, 4) @ __import__('mathutils').Matrix.Translation((0, 0, -lo[2])))
    o.data.calc_loop_triangles(); T = len(o.data.loop_triangles)
    if T > ucgen: q = o.modifiers.new('d', 'DECIMATE'); q.ratio = ucgen / T; bpy.ops.object.modifier_apply(modifier='d')
    for mt in o.data.materials:
        nt = mt.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
        for k in ('Metallic', 'Roughness'):
            for l in list(b.inputs[k].links): nt.links.remove(l)
        b.inputs['Metallic'].default_value = .85; b.inputs['Roughness'].default_value = .36
        t = next((l.from_node for l in b.inputs['Base Color'].links if l.from_node.type == 'TEX_IMAGE'), None)
        if t: t.image = yaldiz_doku(t.image, f'yaldiz-{ad}')
        else: b.inputs['Base Color'].default_value = (.9, .55, .16, 1)
        mt.name = f'yaldiz-{ad}'
    if 'Col' not in o.data.color_attributes: c = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); c.data.foreach_set('color', np.ones(len(o.data.loops) * 4, 'f')); o.data.color_attributes.active_color = c
    o.name = ad; return o
def heykeller(lod):
    k = (1, .35, .08)[lod]; H = 3.15; z = 2.265
    o = heykel('2-helios-konstantin', H, (0, 0, z), 180, int(7000 * k))
    # sağ eldeki küre: gövdeden uzak, en yüksek yuvarlak bölüm; küçük Tykhe üstüne konur
    V = np.array([v.co for v in o.data.vertices]); K = V[(V[:, 0] < -.30 * H / 3) & (V[:, 2] > z + H * .62)]; c = (K.min(0) + K.max(0)) / 2; print('küre', c, K.min(0), K.max(0))
    ust = K[:, 2].max() - .2 * H / 3.15; cx, cy = np.median(K[:, 0]), np.median(K[:, 1]); heykel('2-tykhe', .74, (cx, cy, ust - .02), 0, int(2200 * k))

def duzle(adlar, carpan=1.):
    """Küçük parçada doku taşımaya değmez: malzemeyi düz renge çevirir (paket hafifler)."""
    lin = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    for mt in bpy.data.materials:
        ad = mt.name.split('.')[0]
        if ad not in adlar or ad not in MAT: continue
        nt = mt.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
        for k in ('Base Color', 'Normal'):
            for l in list(b.inputs[k].links): nt.links.remove(l)
        h = MAT[ad][1].get('renk', '#4A4540').lstrip('#'); b.inputs['Base Color'].default_value = (*[lin(int(h[i:i + 2], 16) / 255) * carpan for i in (0, 2, 4)], 1)
        for x in [n for n in nt.nodes if n.type in ('TEX_IMAGE', 'NORMAL_MAP')]: nt.nodes.remove(x)
def kucult(ad, boy):
    for mt in bpy.data.materials:
        if ad in mt.name:
            for x in mt.node_tree.nodes:
                if x.type == 'TEX_IMAGE' and x.image and x.image.size[0] > boy: x.image.scale(boy, boy); x.image.pack()
DUZ = {'araba': ('erguvan', 'boya', 'ahsap', 'defne', 'demir'), 'direk': ('erguvan', 'defne', 'ahsap', 'mermer'), 'sancak': ('erguvan', 'ahsap'), 'ortu': ('erguvan',), 'ortu-ak': ('krem',)}; TAM = ('defne', 'erguvan', 'gul', 'gul-acik', 'yaprak', 'krem', 'ahsap', 'altin')
ISLER = {'araba': (araba, heykeller), 'direk': (direk, None), 'sancak': (sancak, None), 'dal': (dal, None), 'feston': (feston12, None), 'cicek': (cicek, None), 'ortu': (ortu('erguvan'), None), 'ortu-ak': (ortu('krem'), None)}
sec = [a for a in sys.argv[1:] if not a.startswith('--')] or list(ISLER)
for ad in sec:
    kur, ek = ISLER[ad]
    for lod, L in enumerate(uretim.LOD):
        uretim.temizle(); m = M(lod); kur(m); uretim.agla(m, ao=ad == 'araba', zemin=False)
        if ek: ek(lod); kucult('2-tykhe', 256)
        duzle(DUZ.get(ad, TAM))
        uretim.disa(KOK / f'{ad}-{L}.glb'); T = 0
        for o in bpy.data.objects:
            if o.type == 'MESH': o.data.calc_loop_triangles(); T += len(o.data.loop_triangles)
        print(ad, L, T, 'üçgen', flush=True)
