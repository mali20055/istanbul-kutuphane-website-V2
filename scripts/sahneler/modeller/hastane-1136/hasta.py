"""Pantokrator hastanesi (1136), yatan hastalar; yöntem modeller/selimiye-koridor/hasta.py'den. Kaynak GLB'ler kaynak-ac.mjs ile açılır.
  Yatan hastalar: ayakta duran figür (codex/kaynak) eklemlerinden bükülüp yatırılır, battaniye üstüne kumaş benzetimiyle düşer.
  Önce kaynak GLB'ler meshopt'tan açılıp HASTA_KAYNAK klasörüne yazılır (bpy meshopt okuyamıyor).
  python hasta.py [ad ...] [--resim]     Çıktı: hasta-<ad>-{yakin,orta,uzak}.glb (gövde) ve ortu-<ad>.json (battaniye, build.py okur)
Yerel çerçeve (Blender): yatağın ortası 0, baş +Y'de (duvar), ayak −Y'de (koridor), Z yukarı. Karyola 0,86 × 2,0 m, döşek üstü 0,54 m.
"""
import bpy, json, math, os, sys
import numpy as np
from math import radians as R, sin, cos
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
K = os.path.dirname(os.path.abspath(__file__)); CODEX = '/home/user/istanbul-3d/production/codex'; EKLEM = json.load(open(K + '/../../iskelet.json'))
ALAN = {'1': '01-byzantion-mo-340', '2': '02-nova-roma-330', '3': '03-konstantinopolis-1453', '4': '04-dersaadet-1890'}
YATAK = .54                                     # döşek üstü
# sirt: gövdenin kalkma açısı; yan: uzun eksende dönme (+ sağına); diz: (sol, sağ) kalça/diz bükümü; bas: başın yana dönmesi; ort: battaniyenin üst kenarı (Y); ton: gömlek
V = {
    'a': dict(kim='3-yarali', sirt=9, yan=0, diz=(6, 10), bas=22, ort=.20),
    'b': dict(kim='2-candidatus', sirt=40, yan=0, diz=(20, 12), bas=26, ort=.30),
    'c': dict(kim='2-insaat-iscisi', sirt=6, yan=72, diz=(46, 34), bas=6, ort=.52),
    'd': dict(kim='1-kole', sirt=12, yan=0, diz=(40, 5), bas=-34, ort=.40),
    'e': dict(kim='2-denizci-hamal', sirt=7, yan=8, diz=(4, 8), bas=14, ort=.36),
    'f': dict(kim='2-zanaatkar-dukkanci', sirt=8, yan=-68, diz=(36, 50), bas=-4, ort=.50),
    'k': dict(kim='3-halk-kadin', sirt=8, yan=0, diz=(2, 3), bas=-20, ort=.40, yas=.50, kol=.3),
    'l': dict(kim='2-kadin-yoksul', sirt=38, yan=0, diz=(3, 4), bas=18, ort=.34, yas=.48, kol=.3),
    'm': dict(kim='2-kadin-orta', sirt=8, yan=60, diz=(16, 13), bas=5, ort=.50, yas=.75),
}
yum = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
def don(P, w, eksen, merkez, aci):
    """P noktalarını merkezden geçen eksende w ağırlığıyla aci kadar çevirir (açı ağırlıkla ölçeklenir: yumuşak büküm)."""
    e = np.array(eksen, float); e /= np.linalg.norm(e); q = P - merkez; a = np.radians(aci) * w; c, s = np.cos(a)[:, None], np.sin(a)[:, None]
    return merkez + q * c + np.cross(e, q) * s + e * (q @ e)[:, None] * (1 - c)
def bosalt():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def ag(ad, co, fa, col=None):
    me = bpy.data.meshes.new(ad); me.from_pydata([tuple(map(float, p)) for p in co], [], fa); me.update(); o = bpy.data.objects.new(ad, me); (col or bpy.context.scene.collection).objects.link(o); return o
def yukle(kim):
    """Figür: metre, x yan, z yukarı, ön −Y."""
    f = f"{os.environ.get('HASTA_KAYNAK', '/tmp/claude-0/s/969133187272/scratchpad/pantok/kay')}/{kim}.glb"; bpy.ops.import_scene.gltf(filepath=f); L = [o for o in bpy.context.selected_objects if o.type == 'MESH']; bpy.ops.object.select_all(action='DESELECT')
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]
    if len(L) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix.Identity(4)
    for q in list(bpy.data.objects):
        if q is not o: bpy.data.objects.remove(q)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=max(o.dimensions) * 2e-5); bm.to_mesh(o.data); bm.free()      # UV dikişinde yarık açılmasın
    info = json.load(open(f'{CODEX}/{ALAN[kim[0]]}/{kim}/info.json')); o.data.transform(Matrix.Rotation(R(info.get('donus') or 0), 4, 'Z')); r = EKLEM['codex/' + kim]
    P = np.empty(len(o.data.vertices) * 3, 'f'); o.data.vertices.foreach_get('co', P); P = P.reshape(-1, 3).astype(float); lo, hi = P.min(0), P.max(0); s = r['H'] / (hi[2] - lo[2])
    P = (P - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]) * s; return o, P, r
def yatir(P, r, v):
    H = r['H']; j = lambda q: np.array([q[0], -q[2], q[1]]) * H; kal, bas = j(r['kalca']), j(r['bas']); X = (1, 0, 0)
    y = P[:, 2] / H; x = P[:, 0] / H - r['kalca'][0]
    P = don(P, yum(y, .80, .87), (0, 0, 1), bas, v['bas'])                                              # baş yana
    for i, (sg, a) in enumerate(((-1, v['diz'][0]), (1, v['diz'][1]))):                                  # diz ve kalça
        w = yum(x * sg, -.02, .02); d = j(r['diz'][i]); k = kal.copy(); k[2] = .50 * H
        P = don(P, w * (1 - yum(y, d[2] / H - .03, d[2] / H + .04)), X, d, a * 1.75)                      # baldır geri
        P = don(P, w * (1 - yum(y, .44, .53)), X, k, -a)                                               # uyluk öne
    P = don(P, yum(y, .47, .62), X, kal + [0, .05, 0], v['sirt'] * .6); P = don(P, yum(y, .60, .78), X, np.array([0, .04, .66 * H]) + 0, v['sirt'] * .4)
    # yatır: yukarı → +Y, ön → +Z
    P = np.stack([-P[:, 0], P[:, 2], -P[:, 1]], 1)                                                      # aynalama: yüz yönü calistir()'da çevrilir
    a = R(v['yan']); c, s = cos(a), sin(a); P = np.stack([P[:, 0] * c + P[:, 2] * s, P[:, 1], -P[:, 0] * s + P[:, 2] * c], 1)
    return P
def calistir(ad):
    v = V[ad]; bosalt(); o, P, r = yukle(v['kim']); H = r['H']; nP = len(P); TK = []
    if v.get('takke'):                              # kırmızı yün takke (Simpson'ın 1856 taş baskısı): başın kendi çevresine göre halka halka
        n = 16; ust0 = P[:, 2].max(); g = P[P[:, 2] > ust0 - .11 * H]; mx = np.median(g, 0)
        for k, (dz, ek, day) in enumerate(((-.092, .010, .075), (-.085, .017, .07), (-.060, .013, .062), (-.034, .013, 1.), (-.010, .012, .80), (.010, .008, .50), (.019, .004, .12))):
            q = g[np.abs(g[:, 2] - (ust0 + min(dz, -.02) * H)) < .018 * H]; an = np.arctan2(q[:, 1] - mx[1], q[:, 0] - mx[0]); ra = np.hypot(q[:, 1] - mx[1], q[:, 0] - mx[0])
            for i in range(n):
                a = 2 * math.pi * i / n; y = np.abs((an - a + math.pi) % (2 * math.pi) - math.pi) < .5; rr = np.percentile(ra[y], 92) if y.sum() > 3 else .085
                rr = min(rr, .118) + ek if k < 4 else rr * day + ek; TK.append((mx[0] + rr * cos(a), mx[1] + rr * sin(a) + .006 * max(0, k - 3), ust0 + dz * H + (.02 * H if -.0 > cos(a - math.pi / 2) and k < 2 else 0)))
        P = np.vstack([P, np.array(TK)])
    P = yatir(P, r, v); TK = P[nP:]; P = P[:nP]; T0 = P.copy()
    # kollar gövdeye yaklaştırılır; oturma yüksekliği sırttan alınır, altta kalan kol/etek döşeğe yassılır
    mx = np.median(P[:, 0]); kn = .20 if not v['yan'] or abs(v['yan']) < 20 else .30; dx = P[:, 0] - mx; P[:, 0] = np.where(np.abs(dx) > kn, mx + np.sign(dx) * (kn + (np.abs(dx) - kn) * v.get('kol', .45)), P[:, 0])
    go = (np.abs(P[:, 0] - mx) < .13) & (P[:, 1] > .50 * H) & (P[:, 1] < (.62 if v['sirt'] > 30 else .78) * H) if abs(v['yan']) < 20 else P[:, 1] < .62 * H
    P[:, 2] += YATAK - np.percentile(P[go, 2], 3) - .012
    for sg in (-1, 1):                              # sarkan kol döşeğin üstüne kaldırılır
        w = yum((P[:, 0] - mx) * sg, .14, .25) * yum(P[:, 1], .42 * H, .52 * H); ko = P[w > .8]
        if len(ko) and abs(v['yan']) < 20: P[:, 2] += w * max(0., YATAK + .005 - np.percentile(ko[:, 2], 2))
    if v.get('yas'): w = 1 - yum(P[:, 1], .50 * H, .64 * H); P[:, 2] = np.where(P[:, 2] > YATAK, YATAK + (P[:, 2] - YATAK) * (1 - (1 - v['yas']) * w), P[:, 2]); P[:, 0] = mx + (P[:, 0] - mx) * (1 - .18 * w)   # uzun etek döşeğe yatar
    P[:, 2] = np.maximum(P[:, 2], YATAK - .008 + .02 * np.exp(np.minimum(0, P[:, 2] - YATAK) * 4))
    P[:, 1] -= P[:, 1].max() - .90; P[:, 0] -= np.median(P[:, 0]); TK = TK + (P[0] - T0[0]) if len(TK) else TK; o.data.vertices.foreach_set('co', P.ravel().astype('f')); o.data.flip_normals(); o.data.update(); o.name = 'govde'   # yatir() aynalar (belirteç −1): yüzler dışa çevrilir
    sirt = v['sirt'] > 30
    # ---- çarpışma: gövdenin kabası + döşek + arkalık
    kaba = o.copy(); kaba.data = o.data.copy(); bpy.context.scene.collection.objects.link(kaba); m = kaba.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .022
    dos = ag('dosek', [(-.43, -1.0, .30), (.43, -1.0, .30), (.43, 1.0, .30), (-.43, 1.0, .30), (-.41, -.97, YATAK), (.41, -.97, YATAK), (.41, .97, YATAK), (-.41, .97, YATAK)], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (3, 2, 1, 0)])
    yer = ag('yer', [(-2, -2, 0), (2, -2, 0), (2, 2, 0), (-2, 2, 0)], [(0, 1, 2, 3)])
    for q, t in ((kaba, .008), (dos, .006), (yer, .006)):
        q.modifiers.new('c', 'COLLISION'); q.collision.thickness_outer = t; q.collision.cloth_friction = 12
    # ---- battaniye
    ust = v['ort']; alt = -1.08; en = 1.50; nx, ny = 58, int((ust - alt) / en * 58); z0 = max(P[P[:, 1] < ust + .15][:, 2].max(), .8) + .06
    rng = np.random.default_rng(ord(ad)); co = [((i / nx - .5) * en + .03 * sin(j * .13 + ord(ad)), alt + (ust - alt) * j / ny + .02 * sin(i * .21 + ord(ad)), z0 + .012 * rng.random() + .03 * sin(i * .35 + j * .11)) for j in range(ny + 1) for i in range(nx + 1)]
    fa = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]; b = ag('ortu', co, fa)
    c = b.modifiers.new('k', 'CLOTH'); s = c.settings; s.quality = 7; s.mass = .5; s.tension_stiffness = s.compression_stiffness = 12; s.shear_stiffness = 4; s.bending_stiffness = 1.2; s.air_damping = 2.5; s.tension_damping = s.compression_damping = 8
    q = c.collision_settings; q.collision_quality = 4; q.distance_min = .008; q.use_self_collision = True; q.self_distance_min = .008; q.self_friction = 6
    sc = bpy.context.scene; sc.frame_start, sc.frame_end = 1, 70; c.point_cache.frame_start, c.point_cache.frame_end = 1, 70
    for f in range(1, 71): sc.frame_set(f)
    e = b.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; B = np.array([q.co[:] for q in e.vertices]); b.modifiers.clear(); b.data.vertices.foreach_set('co', B.ravel().astype('f')); b.data.update()
    sm = b.modifiers.new('s', 'SMOOTH'); sm.factor = .5; sm.iterations = 2
    dg = bpy.context.evaluated_depsgraph_get(); B = np.array([q.co[:] for q in b.evaluated_get(dg).data.vertices]); b.modifiers.clear()
    B[:, 2] = np.maximum(B[:, 2], .008); sinir = lambda i: (i % (nx + 1), i // (nx + 1))
    # ---- kıvrılan çarşaf: üst kenarda 0,2 m geri dönen ikinci kat
    me = b.data; b.data.vertices.foreach_set('co', B.ravel().astype('f')); me.update(); N = np.array([q.normal[:] for q in me.vertices]); kat = max(3, int(.20 / ((ust - alt) / ny)))
    # ---- örtülme (köşe tonu) için bütün katı yüzeyler
    ev = kaba.evaluated_get(dg).data; TV = [p for p in P]; kv = [tuple(q.co) for q in ev.vertices]; kf = [tuple(q.vertices) for q in ev.polygons]
    AV = kv + [tuple(p) for p in B] + [tuple(q.co) for q in dos.data.vertices] + [(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)] + [(-3, 1.03, 0), (3, 1.03, 0), (3, 1.03, 3), (-3, 1.03, 3)]
    n1, n2, n3 = len(kv), len(kv) + len(B), len(kv) + len(B) + 8
    AF = kf + [tuple(n1 + i for i in f) for f in fa] + [tuple(n2 + i for i in q.vertices) for q in dos.data.polygons] + [tuple(n3 + i for i in f) for f in ((0, 1, 2, 3), (4, 5, 6, 7))]
    bv = BVHTree.FromPolygons(AV, AF); Y = []
    for i in range(40): z = math.sqrt((i + .5) / 40); a = i * 2.39996; q = math.sqrt(1 - z * z); Y.append((q * cos(a), q * sin(a), z))
    def ort(p, n, uz=.6):
        n = Vector(n).normalized(); t = n.orthogonal().normalized(); k = n.cross(t); p = Vector(p) + n * .012; h = 0.
        for x, y, z in Y:
            q = bv.ray_cast(p, t * x + k * y + n * z, uz)[3]
            if q is not None: h += 1 - (q / uz) ** 1.0
        return max(.0, 1 - h / len(Y))
    # ---- battaniye çıktısı
    AO = np.array([.22 + .78 * ort(p, n if n[2] > -.2 else -n) ** 1.3 for p, n in zip(B, N)]); yz = lambda s: float(round(s, 4))
    d = ag('dec', B, fa); d.data.attributes.new('ao', 'FLOAT', 'POINT').data.foreach_set('value', AO.astype('f')); uv = d.data.uv_layers.new(name='u')
    for lp in d.data.loops: i, j = sinir(lp.vertex_index); uv.data[lp.index].uv = (i / nx * en, j / ny * (ust - alt))
    def dus(o, hedef):
        o2 = o.copy(); o2.data = o.data.copy(); bpy.context.scene.collection.objects.link(o2); t = o2.modifiers.new('t', 'TRIANGULATE'); say = sum(len(p.vertices) - 2 for p in o.data.polygons); q = o2.modifiers.new('d', 'DECIMATE'); q.ratio = min(1, hedef / max(say, 1)); q.use_collapse_triangulate = True
        dg = bpy.context.evaluated_depsgraph_get(); m2 = bpy.data.meshes.new_from_object(o2.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); bpy.data.objects.remove(o2); return m2
    # Kıvrım: B'nin üst satırlarının dışa kaydırılmış eşi
    F2 = []; KV = []; KA = []; kay = 1
    for j in range(kat + 1):
        for i in range(nx + 1):
            k = (ny - j) * (nx + 1) + i; n = N[k] if N[k][2] > -.2 or True else -N[k]; h = .016 * min(1, .25 + j * .8) + .004 * sin(i * .9 + j); KV.append(B[k] + n * h); KA.append(AO[k])
    for j in range(kat):
        for i in range(nx): a = j * (nx + 1) + i; F2.append((a + nx + 1, a + nx + 2, a + 1, a))
    kvo = ag('kiv', KV, F2); kvo.data.attributes.new('ao', 'FLOAT', 'POINT').data.foreach_set('value', np.array(KA, 'f')); uv = kvo.data.uv_layers.new(name='u')
    for lp in kvo.data.loops: uv.data[lp.index].uv = ((lp.vertex_index % (nx + 1)) / nx * en, (lp.vertex_index // (nx + 1)) * .03)
    def dok(m2):
        a = m2.attributes['ao'].data; u = m2.uv_layers['u'].data; C = [[yz(c) for c in q.co] for q in m2.vertices]; return dict(v=C, ao=[yz(q.value) for q in a], f=[[*p.vertices] for p in m2.polygons], u=[[[yz(c) for c in u[l].uv] for l in p.loop_indices] for p in m2.polygons])
    J = {l: dict(ortu=dok(dus(d, n)), kiv=dok(dus(kvo, k))) for l, n, k in (('0', 1700, 420), ('1', 520, 130), ('2', 170, 50))}
    if len(TK):
        n = 16; F3 = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(6) for i in range(n)] + [tuple(6 * n + i for i in range(n))]; to = ag('takke', TK, F3); to.data.attributes.new('ao', 'FLOAT', 'POINT').data.foreach_set('value', np.array([.35 + .65 * ort(q.co, q.normal, .35) for q in to.data.vertices], 'f')); uv = to.data.uv_layers.new(name='u')
        for lp in to.data.loops: uv.data[lp.index].uv = ((lp.vertex_index % n) * .035, (lp.vertex_index // n) * .03)
        for l, h in (('0', 230), ('1', 90), ('2', 40)): J[l]['takke'] = dok(dus(to, h))
        J['takke'] = 1
    J['sirt'] = v['sirt']; J['bas'] = [yz(c) for c in P[(P[:, 1] > .72)].mean(0)] if (P[:, 1] > .72).any() else None; json.dump(J, open(f'{K}/ortu-{ad}.json', 'w'))
    # ---- gövde: battaniyenin altında kalan yüzler atılır
    ob = BVHTree.FromPolygons([tuple(p) for p in B], fa); me = o.data; sil = []
    for p in me.polygons:
        q = p.center; ic = 0
        for yn in ((0, 0, 1), (.5, 0, .85), (-.5, 0, .85), (0, .45, .9), (0, -.45, .9)): ic += ob.ray_cast(q, Vector(yn), .9)[0] is not None
        if ic >= 5 or (p.normal.z < -.75 and q.z < YATAK + .03): sil.append(p.index)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in sil], context='FACES'); bm.to_mesh(me); bm.free()
    for l, hedef in (('yakin', 2600), ('orta', 800), ('uzak', 240)):
        m2 = dus(o, hedef); g = bpy.data.objects.new('govde', m2); bpy.context.scene.collection.objects.link(g); m2.shade_smooth()
        ren = m2.color_attributes.new('Color', 'BYTE_COLOR', 'POINT'); ao = [.25 + .75 * ort(q.co, q.normal, .35) ** 1.2 for q in m2.vertices]
        for i, a in enumerate(ao): ren.data[i].color = (a, a, a, 1)
        for mt in m2.materials:                                                                         # yalnız taban rengi
            bs = next(n for n in mt.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
            for ad2 in ('Metallic', 'Roughness', 'Normal'):
                for ln in list(bs.inputs[ad2].links): mt.node_tree.links.remove(ln)
            bs.inputs['Metallic'].default_value = 0; bs.inputs['Roughness'].default_value = .85; mt.use_backface_culling = True
            for n in mt.node_tree.nodes:
                if n.type == 'TEX_IMAGE' and n.image and max(n.image.size) > 1024: n.image.scale(1024, 1024)
        bpy.ops.object.select_all(action='DESELECT'); g.select_set(True); bpy.context.view_layer.objects.active = g
        bpy.ops.export_scene.gltf(filepath=f'{K}/hasta-{ad}-{l}.glb', use_selection=True, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=88, export_vertex_color='ACTIVE', export_yup=True, export_animations=False)
        print(ad, l, len(m2.polygons), 'üç', os.path.getsize(f'{K}/hasta-{ad}-{l}.glb') // 1024, 'KB', flush=True)
        if l != 'yakin' : bpy.data.objects.remove(g)
    if '--resim' in sys.argv or True:
        for q in (kaba, b, o): q.hide_render = True
        yer.hide_render = False; mt = bpy.data.materials.new('yun'); mt.use_nodes = True; mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.16, .14, .12, 1); d.data.materials.append(mt); d.data.shade_smooth()
        m3 = bpy.data.materials.new('kt'); m3.use_nodes = True; m3.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.6, .56, .48, 1); kvo.data.materials.append(m3); kvo.data.shade_smooth()
        if len(TK): m4 = m3.copy(); m4.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.35, .03, .02, 1); to.data.materials.append(m4); to.data.shade_smooth()
        dos.data.materials.append(m3)
        sc.render.engine = 'CYCLES'; sc.cycles.samples = 6; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = 520, 400; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .55, .65, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
        la = bpy.data.lights.new('l', 'AREA'); la.energy = 60; la.size = .6; lo = bpy.data.objects.new('l', la); lo.location = (1.4, -.6, 1.7); lo.rotation_euler = (Vector((0, .2, .3)) - lo.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(lo)
        for i, (kp, kb) in enumerate((((1.7, -1.2, 1.9), (0, .1, .5)),)):
            ca = bpy.data.cameras.new('c'); co2 = bpy.data.objects.new('c', ca); ca.lens = 38; co2.location = kp; co2.rotation_euler = (Vector(kb) - co2.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(co2); sc.camera = co2; sc.render.filepath = f'{K}/taslak/hasta-{ad}-{i}.jpg'; sc.render.image_settings.file_format = 'JPEG'; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    for ad in [a for a in sys.argv[1:] if not a.startswith('--')] or list(V): calistir(ad)
