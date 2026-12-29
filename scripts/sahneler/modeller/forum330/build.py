"""Açılış günü için Konstantin Forumu ve Sütunu: üretim deposundaki modellerden türetilir (kaynak dosyalar değişmez).
forum: batı revağının iskeleli iki kolu, doğu revağından döndürülmüş bitmiş kolla değişir; kaba yontular çıkar (kaideler kalır, heykeller tarifte).
sutun: tepedeki yer tutucu heykel yerine `0-helios-konstantin` (8,1 m, yaldızlı).
python build.py [--hizli] [forum|sutun]"""
import math, sys
from pathlib import Path
import bpy, bmesh
from mathutils import Matrix
KOK = Path(__file__).resolve().parent; sys.path.insert(0, str(KOK.parents[1] / 'kit'))
from ist3d import uretim
P = Path('/home/user/istanbul-3d/production/claude'); F = P / '2-nova-roma-330/konstantin-forumu'; S = P / '2-nova-roma-330/konstantin-sutunu'; H = P / 'ortak-varliklar/helios-konstantin'
def sabitle():
    for o in list(bpy.data.objects):
        if o.type == 'MESH': W = o.matrix_world.copy(); o.parent = None; o.matrix_world = Matrix.Identity(4); o.data = o.data.copy(); o.data.transform(W)
    for o in list(bpy.data.objects):
        if o.type != 'MESH': bpy.data.objects.remove(o)
def sil(*ad):
    for o in list(bpy.data.objects):
        if any(o.name.startswith(a) for a in ad): bpy.data.objects.remove(o)
def kirp(o, tut):
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b, geom=[f for f in b.faces if not tut(math.degrees(math.atan2(f.calc_center_median().y, f.calc_center_median().x)))], context='FACES'); b.to_mesh(o.data); b.free()
def kopya(ad, aci, tut):
    o = bpy.data.objects[ad]; k = o.copy(); k.data = o.data.copy(); k.name = ad + '-kopya'; bpy.context.scene.collection.objects.link(k); k.data.transform(Matrix.Rotation(math.radians(aci), 4, 'Z')); kirp(k, tut)
def forum(L):
    uretim.ice(F / f'2-konstantin-forumu-{L}.glb'); sabitle(); sil('iskele', 'heykel-guney', 'heykel-kuzey', 'heykeller')
    kopya('revak-guneydogu', -180 + .36, lambda a: a > 55); kopya('revak-kuzeydogu', 180.08, lambda a: 90 < a < 125)
    kirp(bpy.data.objects['revak-kuzeybati'], lambda a: a < 55); kirp(bpy.data.objects['revak-guneybati'], lambda a: a > 125 or a < 0)
    if 'kemer-dolgu' in bpy.data.objects:
        for v in bpy.data.objects['kemer-dolgu'].data.vertices:
            if v.co.y > 0 and v.co.z > 6: v.co.z = 13.6 if v.co.z > 9 else 12.2
def sutun(L):
    uretim.ice(S / f'2-konstantin-sutunu-{L}.glb'); sabitle(); sil('heykel'); n = set(bpy.data.objects)
    f = next(H.glob(f'*-{L}.glb'), None) or next(H.glob('*-yakin.glb')); uretim.ice(f); sabitle()
    import numpy as np
    for mt in bpy.data.materials:                      # porfir: güneşte pembeye kaçmasın (Çemberlitaş’ın koyu mor kırmızısı)
        if mt.name.startswith('porfir-s'):
            for q in mt.node_tree.nodes:
                if q.type == 'TEX_IMAGE' and q.image.colorspace_settings.name == 'sRGB': g = q.image; a = np.empty(g.size[0] * g.size[1] * 4, 'f'); g.pixels.foreach_get(a); a = a.reshape(-1, 4); a[:, :3] *= np.array((.74, .60, .70), 'f'); y = bpy.data.images.new('porfir-koyu', *g.size); y.pixels.foreach_set(a.ravel()); y.filepath_raw = str(KOK / 'taslak/porfir-koyu.png'); y.file_format = 'PNG'; y.save(); y.pack(); q.image = y
    for o in set(bpy.data.objects) - n:
        for mt in o.data.materials:
            for q in mt.node_tree.nodes:
                if q.type == 'TEX_IMAGE' and q.image.size[0] > 256: q.image.scale(256, 256); q.image.name = 'helios-tepe-' + ('r' if q.image.colorspace_settings.name == 'sRGB' else 'n'); q.image.pack()
        o.data.transform(Matrix.Translation((0, 0, 39.39)))
for ad in [a for a in sys.argv[1:] if not a.startswith('--')] or ['forum', 'sutun']:
    for L in uretim.LOD:
        uretim.temizle(); globals()[ad](L); uretim.disa(KOK / f'{ad}-{L}.glb'); T = 0
        for o in bpy.data.objects:
            if o.type == 'MESH': o.data.calc_loop_triangles(); T += len(o.data.loop_triangles)
        print(ad, L, T, 'üçgen', flush=True)
