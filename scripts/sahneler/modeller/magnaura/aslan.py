"""Yaldızlı aslan: 2-spina-aslan (production/codex kaynak modeli) → gövde, alt çene (dil içinde), kuyruk. Tunç dokusu altına çevrilir. Sıfırlar: gövde ayak altında, çene ve kuyruk menteşede.
Kullanım: python aslan.py <meshopt sıkıştırması açılmış kaynak glb>  (açmak için: node modeller/magnaura/aslan-ac.mjs girdi.glb çıktı.glb)
Menteşeler (gövde ekseninde, Blender): çene CENE, kuyruk KUY. Çıktı: aslan-yakin.glb, aslan-cene-yakin.glb, aslan-kuyruk-yakin.glb"""
import bpy, bmesh, sys, json, math
import numpy as np
from mathutils import Vector, Matrix
from pathlib import Path
KOK = Path(__file__).resolve().parent; U = Path('/home/user/istanbul-3d/production/codex'); CENE = (.17, -1.36, 1.70); KUY = (0, 1.15, 1.47)
bpy.ops.wm.read_factory_settings(use_empty=True)
def al(p):
    on = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(p)); return [o for o in set(bpy.data.objects) - on if o.type == 'MESH']
def kutu(o): P = np.array([o.matrix_world @ v.co for v in o.data.vertices]); return P.min(0), P.max(0)
ref = al(U / '02-nova-roma-330/2-spina-aslan/2-spina-aslan-yakin.glb')[0]; lo, hi = kutu(ref); info = json.load(open(U / '02-nova-roma-330/2-spina-aslan/info.json'))
o = al(sys.argv[1])[0]; o.parent = None; M = o.matrix_world.copy(); o.data.transform(M); o.matrix_world = Matrix.Identity(4); d = info.get('donus') or 0; o.data.transform(Matrix.Rotation(math.radians(d), 4, 'Z'))
a, c = kutu(o); s = (hi[2] - lo[2]) / (c[2] - a[2]); o.data.transform(Matrix.Scale(s, 4)); a, c = kutu(o); o.data.transform(Matrix.Translation(((lo[0] + hi[0] - a[0] - c[0]) / 2, (lo[1] + hi[1] - a[1] - c[1]) / 2, lo[2] - a[2]))); a, c = kutu(o); print('kutu', a.round(2), c.round(2), 'ref', lo.round(2), hi.round(2), 'dönüş', d)
bpy.data.objects.remove(ref)
# doku → altın
mat = o.data.materials[0]; nt = mat.node_tree; P = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
def imge(n, gor=0):
    while n and n.type != 'TEX_IMAGE' and gor < 6: k = next((i for i in n.inputs if i.links), None); n = k.links[0].from_node if k else None; gor += 1
    return n and n.image
im = imge(P.inputs['Base Color'].links[0].from_node); A = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(A); A = A.reshape(-1, 4); L = A[:, :3] @ np.array([.3, .5, .2]); q = np.clip((L - np.percentile(L, 3)) / (np.percentile(L, 97) - np.percentile(L, 3)), 0, 1)
koyu, orta, acik = np.array([.16, .075, .02]), np.array([.62, .39, .11]), np.array([.86, .65, .27]); t = q[:, None]; C = np.where(t < .5, koyu + (orta - koyu) * (t / .5), orta + (acik - orta) * ((t - .5) / .5))
srgb = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
A[:, :3] = np.clip(C if False else srgb(C ** 1.25), 0, 1); im.pixels.foreach_set(A.ravel()); im.update(); im.pack()
for ad, v in (('Metallic', .55), ('Roughness', .36)):
    for l in list(P.inputs[ad].links): nt.links.remove(l)
    P.inputs[ad].default_value = v
mat.name = 'aslan-altin'
# parçaları ayır
bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table()
def cene(p): return p.y < -1.36 and 1.50 < p.z < 1.702 + (p.y + 1.6) * .06 and .06 < p.x < .33
def kuy(p): return (p.y > 1.03 and p.z > 1.32 and abs(p.x) < .16) or (p.y > 1.2 and p.z > 1.12 and abs(p.x) < .16) or (p.y > 1.28 and p.z > 1.0 and abs(p.x) < .15) or (p.y > 1.42 and p.z > .5 and -.08 < p.x < .2)
def tas(tohum, kosul):
    S, Q = {tohum}, [tohum]
    while Q:
        f = Q.pop()
        for e in f.edges:
            for g in e.link_faces:
                if g not in S and kosul(g.calc_center_median()): S.add(g); Q.append(g)
    return S
fk = max(bm.faces, key=lambda f: f.calc_center_median().y); K = tas(fk, kuy)
# UV dikişleri köşeleri ayırmış olabilir: bitişik adaları da topla
K |= {f for f in bm.faces if kuy(f.calc_center_median())}; Cn = {f for f in bm.faces if cene(f.calc_center_median())}; print('kuyruk yüzü', len(K), 'çene yüzü', len(Cn))
ix = {'aslan-kuyruk': {f.index for f in K}, 'aslan-cene': {f.index for f in Cn}}; bm.free()
def parca(ad, sec, menteşe):
    n = o.copy(); n.data = o.data.copy(); n.name = ad; bpy.context.scene.collection.objects.link(n); b = bmesh.new(); b.from_mesh(n.data); b.faces.ensure_lookup_table(); bmesh.ops.delete(b, geom=[f for f in b.faces if not sec(f.index)], context='FACES')
    b.to_mesh(n.data); b.free(); n.data.transform(Matrix.Translation(-Vector(menteşe))); return n
parcalar = {'aslan-kuyruk': parca('aslan-kuyruk', lambda i: i in ix['aslan-kuyruk'], KUY), 'aslan-cene': parca('aslan-cene', lambda i: i in ix['aslan-cene'], CENE), 'aslan': parca('aslan', lambda i: i not in ix['aslan-kuyruk'] and i not in ix['aslan-cene'], (0, 0, 0))}
def duz(ad, renk): m = bpy.data.materials.new(ad); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*renk, 1); p.inputs['Roughness'].default_value = .6; return m
def elips(ad, mer, yar, mt, hedef, rx=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1); e = bpy.context.object; e.data.transform(Matrix.Translation(mer) @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Diagonal((*yar, 1))); e.data.materials.append(mt); [setattr(p, 'use_smooth', True) for p in e.data.polygons]
    bpy.ops.object.select_all(action='DESELECT'); e.select_set(True); hedef.select_set(True); bpy.context.view_layer.objects.active = hedef; bpy.ops.object.join()
kizil = duz('agiz', (.10, .012, .01)); dil = duz('dil', (.42, .05, .045))
elips('b', (.18, -1.43, 1.695), (.085, .11, .04), kizil, parcalar['aslan'])                          # ağız boşluğunun koyu içi
elips('d', (.012, -.12, -.026), (.036, .10, .013), dil, parcalar['aslan-cene'], .08)
elips('m', (0, 0, 0), (.062, .062, .062), parcalar['aslan'].data.materials[0], parcalar['aslan-kuyruk'])   # kuyruk mafsalı
for ad, n in parcalar.items():
    bpy.ops.object.select_all(action='DESELECT'); n.select_set(True); bpy.context.view_layer.objects.active = n; bpy.ops.export_scene.gltf(filepath=str(KOK / f'{ad}-yakin.glb'), use_selection=True, export_yup=True, export_image_format='JPEG', export_jpeg_quality=88, export_normals=True); print(ad, len(n.data.polygons), (KOK / f'{ad}-yakin.glb').stat().st_size // 1024, 'KB')
