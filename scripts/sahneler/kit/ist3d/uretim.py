"""ist3d.uretim: ağ → GLB, denetim, önizleme. Her model klasöründeki build.py bunu çağırır:

    from ist3d import *
    def kur(m): ...
    BILGI = dict(id='3-galata-kulesi', ad='Galata Kulesi, 1453', butce=(6000, 1000, 150), guven='B', ...)
    GORUS = {'kapi': ((5, -30, 1.7), (0, 0, 6), 35)}      # ad: (kamera, hedef, odak mm), Blender ekseni
    calistir(kur, BILGI, GORUS, __file__)

python build.py --hizli [görüş...]   birkaç saniyelik OpenGL taslağı (taslak/hizli.jpg), render kilidini beklemez
python build.py --taslak [görüş...]  Cycles: yalnız yakın, küçük render (taslak/ içinde, git'e girmez)
python build.py --uzak               yalnız uzak GLB (yakın ve orta aynen kalır)
python build.py                      üç GLB + denetim (rapor.json)
python build.py --onizle [görüş...]  dışa aktarılmış GLB'nin önizlemelerini arka plandaki işçinin sırasına koyar (--simdi: beklet ve çek)
python build.py --hepsi              üret + denetle + önizle
"""
import fcntl, json, math, os, random, sys, time
from pathlib import Path
import bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from . import dokular
from .model import *

LOD = ('yakin', 'orta', 'uzak'); DOKU = (1024, 512, 256)
KILIT = '/tmp/ist3d-render.lock'

def _malzeme(anahtar, lod, over):
    """anahtar: katalog adı ya da m.over'da tanımlı takma ad."""
    ad, kw = over.get(anahtar, (anahtar, {})); kw = dict(kw); rough = kw.pop('rough', None); iki = kw.pop('iki_yuz', False); carpan = kw.pop('carpan', None); px = kw.pop('px', 4096)      # px: küçük parçanın (baca, eşya) dokusu en çok bu kadar
    d = dokular.uret(ad, size=min(DOKU[lod], px), **kw); name = f'{anahtar}'
    mt = bpy.data.materials.new(name); mt.use_nodes = True; nt = mt.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough if rough is not None else d['rough']
    b.inputs['Metallic'].default_value = d['metal'] if lod < 2 else 0; mt.use_backface_culling = not iki
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(d['renk'], check_existing=True); nt.links.new(t.outputs[0], b.inputs['Base Color'])
    if carpan:            # sahne rengi: glTF baseColorFactor (doku nötr kalır)
        x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*[v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in dokular.rgb(carpan)], 1); nt.links.new(t.outputs[0], x.inputs[6]); nt.links.new(x.outputs[2], b.inputs['Base Color'])
    if d.get('alfa'):     # Round düğümü dışa aktarıcıda alphaMode MASK, eşik 0,5 olur
        x = nt.nodes.new('ShaderNodeMath'); x.operation = 'ROUND'; nt.links.new(t.outputs[1], x.inputs[0]); nt.links.new(x.outputs[0], b.inputs['Alpha'])
    if lod == 0 and d['normal']:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(d['normal'], check_existing=True); t.image.colorspace_settings.name = 'Non-Color'
        n = nt.nodes.new('ShaderNodeNormalMap'); n.inputs['Strength'].default_value = d['nguc']; nt.links.new(t.outputs[0], n.inputs['Color']); nt.links.new(n.outputs[0], b.inputs['Normal'])
    return mt, d['tile'], iki

def temizle(): bpy.ops.wm.read_factory_settings(use_empty=True)

def agla(m, ao=True, aci=40, zemin=True):
    """M içindeki yüzlerden Blender nesneleri kurar."""
    mats = {}; obs = []; TON = {}
    for part, F in m.parts.items():
        V = {}; co = []; faces = []; fm = []; uvs = []; tons = []; slots = []; nrm = []; ozn = False
        for fi, (Q, mat, uv, ton) in enumerate(F):
            if mat not in mats: mats[mat] = _malzeme(mat, m.lod, m.over)
            if mat not in slots: slots.append(mat)
            tile = mats[mat][1]; idx = []; u2 = []; kk = []
            for ki, (p, u) in enumerate(zip(Q, uv)):
                k = (round(p.x, 3), round(p.y, 3), round(p.z, 3))
                if k not in V: V[k] = len(co); co.append(k)
                if idx and V[k] in idx: continue
                kk.append(ki); idx.append(V[k]); u2.append((u[0] / tile[0], u[1] / tile[1]) if tile else u)
            if len(idx) < 3: continue
            # UV'leri 0 çevresine çek (hassasiyet)
            if tile: ou, ov = math.floor(min(a for a, _ in u2)), math.floor(min(b for _, b in u2)); u2 = [(a - ou, b - ov) for a, b in u2]
            faces.append(idx); fm.append(slots.index(mat)); uvs.extend(u2); oz = m.ozel.get((part, fi), (None, None)); tons.extend([oz[1][i] for i in kk] if oz[1] else [ton] * len(idx)); nrm.extend([tuple(oz[0][i]) for i in kk] if oz[0] else [(0, 0, 0)] * len(idx)); ozn = ozn or bool(oz[0])
        me = bpy.data.meshes.new(part); me.from_pydata(co, [], faces); me.polygons.foreach_set('material_index', fm)
        for s in slots: me.materials.append(mats[s][0])
        ul = me.uv_layers.new(name='UVMap'); ul.data.foreach_set('uv', np.array(uvs, 'f').ravel())
        me.polygons.foreach_set('use_smooth', [True] * len(faces)); me.set_sharp_from_angle(angle=math.radians(aci)); me.update()
        if ozn: me.normals_split_custom_set(nrm)
        TON[part] = np.array([t if isinstance(t, tuple) else (t, t, t) for t in tons], 'f')      # ton: sayı ya da doğrusal (r, g, b)
        o = bpy.data.objects.new(part, me); bpy.context.scene.collection.objects.link(o); obs.append(o); TON[o.name] = TON.pop(part); o['_ton'] = 1; me['_t'] = 0
    # köşe renkleri: çok hafif ortam örtülmesi + zemin kiri + iri ölçekli ton farkı
    bvh = None
    if ao:
        AV, AF = [], []
        for o in obs:
            k = len(AV); AV += [v.co.copy() for v in o.data.vertices]; AF += [[k + i for i in p.vertices] for p in o.data.polygons]
        if zemin:
            k = len(AV); AV += [Vector(p) for p in ((-999, -999, -.01), (999, -999, -.01), (999, 999, -.01), (-999, 999, -.01))]; AF.append([k, k + 1, k + 2, k + 3])
        bvh = BVHTree.FromPolygons(AV, AF, epsilon=0)
        r = random.Random(4); D = []
        for i in range(20): z = math.sqrt((i + .5) / 20); a = i * 2.39996; q = math.sqrt(1 - z * z); D.append((q * math.cos(a), q * math.sin(a), z))
        zs = [v.z for v in AV[:-4]] or [0]; boy = max(zs) - min(zs); menzil = min(7., max(.8, boy * .22))
    from mathutils import noise as mn
    for o in obs:
        me = o.data; n = len(me.loops); col = np.ones((n, 4), 'f'); cache = {}; tv = TON[o.name]
        nrm = np.zeros(n * 3, 'f'); me.corner_normals.foreach_get('vector', nrm); nrm = nrm.reshape(-1, 3)
        alan = {}                                                                          # ao_alan verilmişse köşenin değdiği en büyük yüz sayılır (önbelleği ilk küçük yüz doldurmasın)
        if bvh and getattr(m, 'ao_alan', 0):
            for p in me.polygons:
                for li in p.loop_indices: k = (me.loops[li].vertex_index, round(nrm[li][0], 1), round(nrm[li][1], 1), round(nrm[li][2], 1)); alan[k] = max(alan.get(k, 0), p.area)
        for p in me.polygons:
            c = p.center; pn = p.normal
            for li in p.loop_indices:
                vi = me.loops[li].vertex_index; k = (vi, round(nrm[li][0], 1), round(nrm[li][1], 1), round(nrm[li][2], 1)); g = cache.get(k)
                if g is None:
                    v = me.vertices[vi].co; N = Vector(nrm[li]); a = 1.
                    if bvh:
                        d = c - v; T = N.orthogonal().normalized(); B = N.cross(T); ic = getattr(m, 'ao_ic', 0); a = 0.
                        for e in ([min(x, d.length * .5) for x in (ic, ic * 2.5, ic * 5)] if ic else [min(.12, d.length * .3)]):     # ao_ic: köşe söve ya da plaster altında kalıyorsa daha içeriden ölç
                            s = v + d.normalized() * e + pn * .02; hit = 0.
                            for x, y, z in D:
                                q = bvh.ray_cast(s, T * x + B * y + N * z, menzil)
                                if q[0] is not None: hit += 1 - (q[3] / menzil) ** .7
                            a = max(a, 1 - .55 * hit / len(D))
                            if a > .8: break
                        if ic and alan.get(k, p.area) > getattr(m, 'ao_alan', 1.): a = max(a, .84)      # büyük yüzde tek köşe kararıp çapraz leke yapmasın
                    w = 1 + .045 * mn.noise(v * .11) + .03 * mn.noise(v * .45)
                    kir = .10 * math.exp(-max(v.z, 0) / 1.1) if zemin else 0
                    g = cache[k] = (a * w * (1 - kir * .8), a * w * (1 - kir), a * w * (1 - kir * 1.35))
                col[li, :3] = g
        col[:, :3] = np.clip(col[:, :3] * tv, 0, 1)
        at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); at.data.foreach_set('color', col.ravel()); me.color_attributes.active_color = at
        del o['_ton'], me['_t']
    return obs

def disa(yol, extras=None):
    for k, v in (extras or {}).items(): bpy.context.scene[k] = v
    bpy.ops.export_scene.gltf(filepath=str(yol), export_format='GLB', export_yup=True, export_apply=False, export_image_format='AUTO', export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True,
                              export_animations=False, export_skins=False, export_morph=False, export_extras=True, export_tangents=False, export_copyright='Istanbul 3D')

def ice(yol):
    n = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(yol)); return [o for o in bpy.data.objects if o not in n]

def denetle(yol, butce=None, isin=6000):
    """Dışa aktarılan GLB'yi yeniden açar: üçgen, kutu, doku, ters yüz, çakışan yüz."""
    temizle(); obs = [o for o in ice(yol) if o.type == 'MESH']; dg = bpy.context.evaluated_depsgraph_get(); V, F, cift = [], [], []
    for o in obs:
        me = o.data; me.calc_loop_triangles(); k = len(V); V += [o.matrix_world @ v.co for v in me.vertices]; cul = [not (mt and mt.use_backface_culling) for mt in me.materials]
        for t in me.loop_triangles: F.append([k + i for i in t.vertices]); cift.append(cul[t.material_index] if cul else True)
    A = np.array(V); lo, hi = A.min(0), A.max(0); gomulu = lo[2] < -1.5; tb = float(lo[2]); lo[2] = -.3 if gomulu else tb; c = (lo + hi) / 2; R = np.linalg.norm(hi - lo) / 2; bvh = BVHTree.FromPolygons(V, F, epsilon=0); r = random.Random(7); ters = cak = tot = 0; yer = []
    for _ in range(isin):
        z = r.uniform(-.12, 1); a = r.uniform(0, 2 * math.pi); q = math.sqrt(1 - min(1, z * z)); d = Vector((q * math.cos(a), q * math.sin(a), z)); s = Vector(c) + d * R * 2
        h = Vector([r.uniform(l, u) for l, u in zip(lo, hi)]); dr = (h - s).normalized(); p, n, i, ds = bvh.ray_cast(s, dr)
        if p is None or p.z < -.02 and gomulu: continue      # toprağa gömülü duvar dibi (temel12) sayılmaz
        tot += 1
        if n.dot(dr) > 1e-3 and not cift[i]: ters += 1; yer.append([round(x, 1) for x in p])
        p2, n2, i2, d2 = bvh.ray_cast(p + dr * (1e-4 if R < 200 else R * 4e-6), dr)
        if p2 is not None and d2 < .004 and abs(n2.dot(n)) > .99 and n.dot(dr) < -.2: cak += 1
    im = {i.name: list(i.size) for i in bpy.data.images if i.size[0]}
    out = dict(ucgen=len(F), dugum=[o.name for o in obs], boyut_m=dict(en=round(float(hi[0] - lo[0]), 2), derinlik=round(float(hi[1] - lo[1]), 2), yukseklik=round(float(hi[2] - lo[2]), 2)), taban=round(tb, 3),
               malzeme=len({mt.name for o in obs for mt in o.data.materials if mt}), doku=len(im), doku_en_buyuk=max([max(s) for s in im.values()] or [0]), ters_yuz_yuzde=round(100 * ters / max(tot, 1), 2), cakisan_yuzde=round(100 * cak / max(tot, 1), 2), mb=round(os.path.getsize(yol) / 1e6, 2))
    if ters: out['ters_ornek'] = yer[:6]
    if butce: out['butce'] = butce; out['butce_tamam'] = len(F) <= butce
    return out

# -------------------------------------------------------------------- önizleme
def _sahne(zemin_renk=(.36, .325, .245), gunes=(38, -42), guc=4.1, zemin=True, R=20., zemin_kot=None):
    s = bpy.context.scene; w = bpy.data.worlds.new('gok'); s.world = w; w.cycles.sampling_method = 'MANUAL'; w.cycles.sample_map_resolution = 128; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
    e = nt.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(str(dokular.FOTO.parents[1] / 'isik/PolyHaven/kloofendal_48d_partly_cloudy_puresky/kloofendal_48d_partly_cloudy_puresky_1k.hdr'))
    # gökte güneş diski olmasın diye üst sınır; kameraya düz, sıcak-gri gök
    mn = nt.nodes.new('ShaderNodeVectorMath'); mn.operation = 'MINIMUM'; mn.inputs[1].default_value = (2.2, 2.2, 2.2); nt.links.new(e.outputs[0], mn.inputs[0]); nt.links.new(mn.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .55
    b2 = nt.nodes.new('ShaderNodeBackground'); b2.inputs[0].default_value = (.62, .68, .72, 1); b2.inputs[1].default_value = 1.; lp = nt.nodes.new('ShaderNodeLightPath'); mx = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); nt.links.new(bg.outputs[0], mx.inputs[1]); nt.links.new(b2.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], nt.nodes['World Output'].inputs[0])
    el, az = math.radians(gunes[0]), math.radians(gunes[1]); d = Vector((math.cos(el) * math.sin(az), -math.cos(el) * math.cos(az), math.sin(el))); L = bpy.data.lights.new('g', 'SUN'); L.energy = guc; L.angle = .02; L.color = (1, .90, .78)
    o = bpy.data.objects.new('g', L); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); s.collection.objects.link(o)
    if zemin and zemin_kot:
        from .hizli import zemin_ag
        zv = [v[:3] for v in zemin_ag(max(R * 14, 60), zemin_kot)]; me = bpy.data.meshes.new('z'); me.from_pydata(zv, [], [(i, i + 1, i + 2) for i in range(0, len(zv), 3)]); zo = bpy.data.objects.new('zemin', me); s.collection.objects.link(zo)
        mt = bpy.data.materials.new('zemin'); mt.use_nodes = True; b = mt.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; b.inputs['Base Color'].default_value = (*zemin_renk, 1); me.materials.append(mt)
    elif zemin:
        n = 64; Rz = max(R * 14, 60); me = bpy.data.meshes.new('z'); me.from_pydata([(Rz * math.cos(2 * math.pi * i / n), Rz * math.sin(2 * math.pi * i / n), -.012) for i in range(n)], [], [list(range(n))]); zo = bpy.data.objects.new('zemin', me); s.collection.objects.link(zo)
        mt = bpy.data.materials.new('zemin'); mt.use_nodes = True; b = mt.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; b.inputs['Base Color'].default_value = (*zemin_renk, 1); me.materials.append(mt)

def _nodlar():
    """İçe alınan malzemelere köşe rengi ve arka yüz ayıklama (tarayıcıdaki görünüm) ekler."""
    for mt in bpy.data.materials:
        if not mt.use_nodes or mt.name.startswith('zemin') or mt.get('_ok'): continue
        nt = mt.node_tree; b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None); mt['_ok'] = 1
        if not b: continue
        ln = b.inputs['Base Color'].links
        if ln and not any(n.type == 'VERTEX_COLOR' for n in nt.nodes):
            src = ln[0].from_socket; vc = nt.nodes.new('ShaderNodeVertexColor'); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
            nt.links.new(src, mx.inputs[6]); nt.links.new(vc.outputs[0], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
        if mt.use_backface_culling:
            out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); g = nt.nodes.new('ShaderNodeNewGeometry'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); m2 = nt.nodes.new('ShaderNodeMixShader'); s = out.inputs[0].links[0].from_socket
            nt.links.new(g.outputs['Backfacing'], m2.inputs[0]); nt.links.new(s, m2.inputs[1]); nt.links.new(t.outputs[0], m2.inputs[2]); nt.links.new(m2.outputs[0], out.inputs[0])

def _cek(yol, kam, hedef, mm, w, h, spp):
    s = bpy.context.scene; cd = bpy.data.cameras.new('k'); c = bpy.data.objects.new('k', cd); s.collection.objects.link(c); c.location = kam; c.rotation_euler = (Vector(hedef) - Vector(kam)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = mm; cd.sensor_fit = 'AUTO'; cd.clip_end = 20000; cd.clip_start = .05
    s.camera = c; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = spp; s.cycles.use_denoising = True; s.cycles.max_bounces = 4; s.cycles.diffuse_bounces = 2; s.cycles.glossy_bounces = 1; s.cycles.use_light_tree = False; s.cycles.denoising_quality = 'FAST' if spp < 20 else 'BALANCED'; s.cycles.denoising_prefilter = 'FAST'; s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False; s.cycles.transparent_max_bounces = 24; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .05
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 90; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = globals().get('POZ', .25); s.render.filepath = str(yol); s.render.use_persistent_data = True
    with open(KILIT, 'w') as k: fcntl.flock(k, fcntl.LOCK_EX); bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(c)

def _font(n):
    from PIL import ImageFont
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', 'C:/Windows/Fonts/segoeui.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default(n)

def kutu3(obs):
    P = [o.matrix_world @ Vector(c) for o in obs if o.type == 'MESH' for c in o.bound_box]; return Vector([min(p[i] for p in P) for i in range(3)]), Vector([max(p[i] for p in P) for i in range(3)])

def gorusler(lo, hi, ozel=None, oran=1.6):
    """Kendiliğinden: genel (3/4, üstten), sokak (göz hizası), arka. Kutu kadraja sığana dek uzaklaşır."""
    c = (lo + hi) / 2; s = hi - lo; K = [Vector((x, y, z)) for x in (lo.x, hi.x) for y in (lo.y, hi.y) for z in (lo.z, hi.z)]
    def sig(yon, hedef, mm, pay=1.10, yer=None):
        yon = yon.normalized(); sag = yon.cross(Vector((0, 0, 1))).normalized(); ust = sag.cross(yon); w = 18 / mm / pay; h = w / oran
        if oran < 1: h = 18 / mm / pay; w = h * oran
        d = max(max(abs((k - hedef).dot(sag)) / w, abs((k - hedef).dot(ust)) / h) - (k - hedef).dot(yon) for k in K)
        return hedef - yon * d, hedef, mm
    def cev(az, el, mm=55):
        a, e = math.radians(az), math.radians(el); return sig(Vector((-math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), -math.sin(e))), c, mm)
    g = {'genel': cev(34, 26), 'arka': cev(214, 32)}
    d = max(s.x * .75, s.z * 1.0, 4.); k = Vector((c.x - s.x * .30, lo.y - d, lo.z + 1.7)); g['sokak'] = (k, Vector((c.x, lo.y + s.y * .25, lo.z + s.z * .44)), 24 if s.z < d * 1.1 else 20)
    for k, v in (ozel or {}).items():
        if v is None: g.pop(k, None)
        else: g[k] = (Vector(v[0]), Vector(v[1]), v[2] if len(v) > 2 else 40)
    return g

def onizle(glb, cikti, ozel=None, sec=None, w=1500, h=940, spp=28, lodlar=None, sahne=None, tek=False):
    temizle(); obs = ice(glb); lo, hi = kutu3(obs); s3 = hi - lo
    if s3.z > 1.25 * max(s3.x, s3.y): w, h = int(h * .95), int(w * .84)
    _sahne(R=(hi - lo).length / 2, **(sahne or {})); _nodlar(); cikti = Path(cikti); cikti.mkdir(exist_ok=True, parents=True); G = gorusler(lo, hi, ozel, w / h); out = []
    for ad, (k, t, mm) in G.items():
        if sec and ad not in sec: continue
        _cek(cikti / f'{ad}.jpg', k, t, mm, w, h, spp); out.append(cikti / f'{ad}.jpg')
    if tek and out:   # taslaklar tek sayfada
        from PIL import Image, ImageDraw
        ims = [Image.open(f).convert('RGB') for f in out]; k = min(len(ims), 2 if w > h else 4); H = (len(ims) + k - 1) // k; im = Image.new('RGB', (k * w, H * h)); d = ImageDraw.Draw(im)
        for i, (q, f) in enumerate(zip(ims, out)): im.paste(q, (i % k * w, i // k * h)); d.text((i % k * w + 6, i // k * h + 4), f.stem, fill=(0, 0, 0))
        im.save(cikti / 'hepsi.jpg', quality=88)
    if lodlar and (not sec or 'lod' in sec):
        from PIL import Image, ImageDraw, ImageFont
        fr = []
        for ad, f, n in lodlar:
            temizle(); ob = ice(f); _sahne(R=(hi - lo).length / 2, **(sahne or {})); _nodlar(); y = cikti / f'_{ad}.jpg'; _cek(y, *gorusler(lo, hi, None, 640 / 520)['genel'], 640, 520, 16); fr.append((ad, n, Image.open(y).copy())); y.unlink()
        im = Image.new('RGB', (1920, 556), (30, 30, 30)); d = ImageDraw.Draw(im); ft = _font(20)
        for i, (ad, n, q) in enumerate(fr): im.paste(q, (i * 640, 0)); d.text((i * 640 + 14, 526), f'{ad} · {n:,} üçgen'.replace(',', '.'), font=ft, fill=(235, 230, 220))
        im.save(cikti / 'lod.jpg', quality=88)
    return out

def calistir(kur, bilgi, gorus=None, dosya=None, ao=True, sahne=None, zemin=True):
    kok = Path(dosya).resolve().parent; arg = sys.argv[1:]; sec = [a for a in arg if not a.startswith('--')]; idd = bilgi['id']; but = bilgi['butce']; t0 = time.time()
    def yap(lod, yol, a):
        kat = bilgi.get('kat', (0, 1, 2))[lod]      # büyük camide orta düzey yakının, uzak düzey ortanın geometrisidir (golge12 ile)
        temizle(); m = M(kat, seed=bilgi.get('seed', 1)); kur(m); m.lod = lod; calistir.v12 = bool(getattr(m, 'v12', None))
        if lod == 2 and kat == 2: from . import uzakpen; uzakpen.uygula(kur, m, idd, but[2], bilgi.get('seed', 1), '--uzak' in arg)      # pencere dizileri (yalnız uzakpen.MODEL)
        agla(m, ao=a and lod == 0 and 'golge12' not in bilgi, zemin=zemin and lod == 0, aci=bilgi.get('yumusak_aci', 40)); disa(yol, dict(id=idd, ad=bilgi['ad'], guven=bilgi.get('guven', ''), lod=LOD[lod], **bilgi.get('ek', {})))
    if '--hizli' in arg:   # Cycles kilidini beklemeyen OpenGL taslağı + üç düzeyin üçgen sayısı
        from . import hizli
        hizli.ciz(kur, kok / 'taslak/hizli.jpg', gorus, sec, seed=bilgi.get('seed', 1), zemin_kot=(sahne or {}).get('zemin_kot')); print('üçgen', hizli.say(kur), 'bütçe', but); return
    if '--taslak' in arg:
        T = kok / 'taslak'; T.mkdir(exist_ok=True); y = T / 'taslak.glb'; yap(0, y, False); r = denetle(y, but[0]); print(json.dumps(r, ensure_ascii=False)); onizle(y, T, gorus, sec, 840, 525, 12, sahne=sahne, tek=True); print('taslak', round(time.time() - t0), 'sn'); return
    F = [kok / f'{idd}-{l}.glb' for l in LOD]; rp = kok / 'rapor.json'
    if '--uzak' in arg:    # yalnız uzak GLB: yakın ve orta dosyaya dokunulmaz
        from . import esitle
        yap(2, F[2], False); esitle.esitle(F[0], [(1, F[2])]) if bilgi.get('esitle', True) else None; R = json.loads(rp.read_text()); x = R['lod']['uzak'] = denetle(F[2], but[2]); rp.write_text(json.dumps(R, ensure_ascii=False, indent=1))
        print('uzak', {k: x[k] for k in ('ucgen', 'malzeme', 'doku', 'ters_yuz_yuzde', 'cakisan_yuzde', 'mb')}, 'TAMAM' if x['butce_tamam'] and x['ters_yuz_yuzde'] < 1 and x['cakisan_yuzde'] < 1 else 'KALDI'); return
    if '--onizle' not in arg:
        R = dict(id=idd, ad=bilgi['ad'], guven=bilgi.get('guven'), kaynak=bilgi.get('kaynak'), lod={})
        for i, f in enumerate(F): yap(i, f, ao)
        if bilgi.get('esitle', True):   # düzey geçişinde renk sıçramasın (bkz. esitle.py)
            from . import esitle
            esitle.esitle(F[0], [(0, F[1]), (1, F[2])])
        if 'golge12' in bilgi:
            from . import golge12
            for i, f in enumerate(F): golge12.golge(f, **{**bilgi['golge12'], **bilgi.get('golge12_' + LOD[i], {})})
        if getattr(calistir, 'v12', 0) and bilgi.get('temel', True):   # duvar dipleri toprağın altına iner (yokuşta ev havada kalmasın)
            from . import temel12
            for f in F[:2]: temel12.indir(f)
            if getattr(calistir, 'once', None): calistir.once(kok)      # orta ve uzak damın rengi yakından ölçülür (ev12k.dam_esitle)
            from . import cephe12
            cephe12.pisir(F[0], F[2], but[2], bool(bilgi.get('kubbe')))
        for i, f in enumerate(F): R['lod'][LOD[i]] = denetle(f, but[i])
        ok = all(x['butce_tamam'] and x['ters_yuz_yuzde'] < bilgi.get('ters_sinir', 1) and x['cakisan_yuzde'] < 1 and abs(x['taban']) < 30 for x in R['lod'].values()); R['gecti'] = ok
        rp.write_text(json.dumps(R, ensure_ascii=False, indent=1))
        for l, x in R['lod'].items(): print(l, x)
        print('GEÇTİ' if ok else 'KALDI: rapora bak', round(time.time() - t0), 'sn')
    if '--onizle' in arg or '--hepsi' in arg:
        R = json.loads(rp.read_text())
        if '--simdi' not in arg:   # varsayılan: arka plandaki işçiye bırak
            from . import isci
            isci.ekle(kok, idd, [(l, f, R['lod'][l]['ucgen']) for l, f in zip(LOD, F)], gorus, sec, sahne); return
        onizle(F[0], kok / 'onizleme', gorus, sec, lodlar=[(l, f, R['lod'][l]['ucgen']) for l, f in zip(LOD, F)], sahne=sahne); print('önizleme', round(time.time() - t0), 'sn')
