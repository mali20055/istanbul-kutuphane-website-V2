# Sahneyi Blender'da kurar, dolaylı ışığı yüzeye işler, yürünebilir alanı çıkarır.
#   python kur.py <id> [--boy 2048] [--ornek 48] [--kare]      Çıktı: .ara/<id>/{statik.glb, isik.npy, ortam.npy, yuru.bin, kur.json}
import hashlib, bpy, bmesh, json, math, os, sys, time
import numpy as np
import logging; logging.disable(logging.INFO)
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
K = os.path.dirname(os.path.abspath(__file__)); ID = sys.argv[1]; D = f'{K}/.ara/{ID}/'; Y = json.load(open(D + 'yer.json')); T0 = time.time()
arg = lambda n, v: type(v)(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else v
def onceki_boy():
    """--kursuz: ışık haritası yeniden pişmez, yerleşim önceki pişirmenin atlas boyuyla kurulmalı (yoksa ışık kayar)."""
    f = D + 'kur.json'
    return json.load(open(f)).get('atlas') if '--kursuz' in sys.argv and os.path.exists(f) else None
IC0 = bool((Y['gok'] or {}).get('ic')); P = Y['pisir']; BOY = arg('--boy', onceki_boy() or int(P.get('boy', 2048))); ORNEK = arg('--ornek', int(P.get('ornek', 28 if IC0 else 12))); IC = bool((Y['gok'] or {}).get('ic')); GUNES_PISIR = bool(P.get('gunes', IC))
gunluk = lambda *a: print(f'[{time.time() - T0:5.0f} sn]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles
cy.samples = ORNEK; cy.use_adaptive_sampling = False; cy.max_bounces = int(P.get('sekme', 6 if IC else 3)); cy.diffuse_bounces = cy.max_bounces; cy.glossy_bounces = 1; cy.transmission_bounces = 2; cy.transparent_max_bounces = 8
cy.sample_clamp_indirect = 6; cy.caustics_reflective = cy.caustics_refractive = False
RC = lambda x, y, z: Vector((x, -z, y))     # three → Blender

# ---- modeller (bir kez yüklenir)
MALZ, DOKU = {}, {}
def malz_anahtar(m, model):
    """Aynı doku ve ayarlı malzemeler bütün modellerde tek malzeme olur."""
    b = m.node_tree and next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None); r = dict(ad=m.name.split('.')[0], renk=[1, 1, 1], puruz=.9, metal=0, doku=None, normal=None, pm=None, alfa=None, ikiyuz=not m.use_backface_culling, isik=None)
    if not b: return r
    def resim(s):
        for l in s.links:
            n = l.from_node
            for _ in range(8):
                if n.type == 'TEX_IMAGE': return n.image
                g = [q.links[0].from_node for q in n.inputs if q.links and q.type in ('RGBA', 'VECTOR', 'VALUE')]
                if not g: break
                n = g[0]
    def carpan(s):
        for l in s.links:
            n = l.from_node
            if n.type in ('MIX', 'MIX_RGB'):
                for q in n.inputs:
                    if q.type == 'RGBA' and not q.links and q.enabled: return list(q.default_value)[:3]
        return None if s.links else list(s.default_value)[:3]
    im = resim(b.inputs['Base Color'])
    def kaydet(i):
        if not i: return None
        ad = os.path.splitext(i.name)[0]
        if ad.startswith(('model_', 'Image', 'image', 'texture', 'baseColor', 'normal')) or len(ad) < 5: ad = model.replace('/', '-').strip('#@') + '-' + ad.split('.')[0]
        ad = ''.join(c if c.isalnum() or c in '-_' else '-' for c in ad)
        if ad not in DOKU:
            os.makedirs(f'{K}/.ara/doku', exist_ok=True); f = f'{K}/.ara/doku/{ad}'; uz = '.png' if i.file_format == 'PNG' else '.jpg'
            if not os.path.exists(f + uz) and i.packed_file: open(f + uz, 'wb').write(i.packed_file.data)
            DOKU[ad] = dict(dosya=ad + uz, boy=list(i.size))
        return ad
    r['doku'] = kaydet(im); c = carpan(b.inputs['Base Color']); r['renk'] = [round(x, 4) for x in (c or [1, 1, 1])]
    r['normal'] = kaydet(resim(b.inputs['Normal'])); r['pm'] = kaydet(resim(b.inputs['Roughness'])) if b.inputs['Roughness'].links else None
    r['puruz'] = round(b.inputs['Roughness'].default_value, 3) if not b.inputs['Roughness'].links else .9; r['metal'] = round(b.inputs['Metallic'].default_value, 3) if not b.inputs['Metallic'].links else 0
    a = b.inputs['Alpha']
    if a.links or a.default_value < .999: r['alfa'] = 'kes' if a.links else round(a.default_value, 3)
    e, g = b.inputs['Emission Color'], b.inputs['Emission Strength'].default_value
    if g > 0 and (e.links or max(e.default_value[:3]) > .001): r['isik'] = [round(x * g, 4) for x in e.default_value[:3]]
    return r
def renkle(o):
    """Köşe rengi (yıpranma ve oyuk karartması) her ağda 'Color' adıyla bulunur (malzeme düğümü bu adı okur); ışık haritası da kararttığı için yumuşatılır."""
    me = o.data; n = len(me.loops); L = [c for c in me.color_attributes]; c = L[0] if L else None; a = np.ones((n, 4), np.float32)
    if c:
        b = np.empty(len(c.data) * 4, np.float32); c.data.foreach_get('color', b); b = b.reshape(-1, 4)
        if c.domain == 'POINT': i = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', i); b = b[i]
        ms_ = [s.material for s in o.material_slots]; pi = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('material_index', pi); lt = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_total', lt)
        dolu = np.array([bool(m and m.node_tree and any(x.type == 'TEX_IMAGE' for x in m.node_tree.nodes)) for m in ms_] or [False]); us = np.where(dolu[pi], .7, 1.)[..., None]; a[:, :3] = np.clip(b[:, :3], 0, 1) ** np.repeat(us, lt, 0)
    while me.color_attributes: me.color_attributes.remove(me.color_attributes[0])
    q = me.color_attributes.new('Color', 'BYTE_COLOR', 'CORNER'); q.data.foreach_set('color', a.ravel()); me.color_attributes.active_color = q
def yukle(yol, model):
    b = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=yol); yeni = [o for o in bpy.data.objects if o not in b]; bpy.context.view_layer.update(); ms = [o for o in yeni if o.type == 'MESH' and len(o.data.polygons)]
    for o in ms:
        for i, s in enumerate(o.material_slots):
            if not s.material: continue
            r = malz_anahtar(s.material, model); k = json.dumps({q: v for q, v in r.items() if q != 'ad'}, sort_keys=True)
            if k not in MALZ: s.material.name = f'm{len(MALZ)}'; MALZ[k] = (s.material, r)
            elif MALZ[k][0] != s.material: s.material = MALZ[k][0]
    for o in ms: renkle(o)
    for o in ms:
        w = o.matrix_world.copy()
        if o.data.users > 1: o.data = o.data.copy()
        o.data.transform(w); o.parent = None; o.matrix_world = Matrix()
        if w.determinant() < 0: o.data.flip_normals()
    for o in yeni:
        if o not in ms: bpy.data.objects.remove(o)
    if not ms: return None
    # Düz normal: kitin kendi normalleri korunur
    for q in bpy.context.view_layer.objects: q.select_set(False)
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    for o in ms:
        while len(o.data.uv_layers) > 1: o.data.uv_layers.remove(o.data.uv_layers[-1])
        if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
        o.data.uv_layers[0].name = 'UVMap'
    if len(ms) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = o.data.name = model; 
    for c in list(o.users_collection): c.objects.unlink(o)
    return o
KAY = {}
def model(y, tur):
    k = (y['dosya'],)
    if k not in KAY:
        o = yukle(y['dosya'], y['m'])
        if o is None: KAY[k] = None; return None
        z = [v.co.z for v in o.data.vertices]
        KAY[k] = dict(ob=o, me=o.data, boy=max(z) - min(z), yer=None)
    return KAY[k]
def matris(y, m=None):
    s = y.get('s') or 1
    if y.get('boy') and m: s *= y['boy'] / m['boy']
    S = Matrix.Diagonal((s * (y.get('sx') or 1), s * (y.get('sz') or 1), s * (y.get('sy') or 1), 1))
    R = Matrix.Rotation(math.radians(y['r']), 4, 'Z')
    if y.get('egX'): R = R @ Matrix.Rotation(math.radians(y['egX']), 4, 'X')
    if y.get('egZ'): R = R @ Matrix.Rotation(math.radians(-y['egZ']), 4, 'Y')
    return Matrix.Translation(RC(y['x'], y['y'], y['z'])) @ R @ S
kol = bpy.data.collections.new('sahne'); sc.collection.children.link(kol)
def koy(me, M, ad): o = bpy.data.objects.new(ad, me); kol.objects.link(o); o.matrix_world = M; return o

def ac(o_me):
    """Modelin ışık açılımı: metre ölçülü kare (kenarı döner). Yalnız yön kümeleri; aynı model bir kez açılır."""
    if o_me.get('lm'): return o_me['lm']
    u = o_me.uv_layers.new(name='lm'); o_me.uv_layers.active = u; t = bpy.data.objects.new('t', o_me); sc.collection.objects.link(t)
    bpy.context.view_layer.update()
    for q in list(bpy.context.view_layer.objects):
        if q: q.select_set(False)
    t.select_set(True); bpy.context.view_layer.objects.active = t
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0025, area_weight=0, correct_aspect=False); bpy.ops.object.mode_set(mode='OBJECT')
    n = len(o_me.loops); a = np.empty(n * 2, np.float32); o_me.uv_layers['lm'].data.foreach_get('uv', a); a = a.reshape(-1, 2); o_me.calc_loop_triangles(); tr = np.empty(len(o_me.loop_triangles) * 3, np.int32); o_me.loop_triangles.foreach_get('loops', tr); tr = tr.reshape(-1, 3)
    A = a[tr]; uv_alan = float(np.abs((A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])).sum() / 2); ar = np.empty(len(o_me.polygons), np.float32); o_me.polygons.foreach_get('area', ar)
    o_me['lm'] = math.sqrt(float(ar.sum()) / max(uv_alan, 1e-6)); o_me.uv_layers.active = o_me.uv_layers['UVMap']; bpy.data.objects.remove(t); return o_me['lm']

# ---- yerleştir
tekil, modul = [], {}; engel = []
for y in Y['yapilar']:
    m = model(y, 'yapi')
    if not m: continue
    M = matris(y, m); (modul.setdefault((y['dosya'], y['m']), []) if y['modul'] else tekil).append((y, m, M))
# Işık haritasının yerleşimi pişen yapılara bağlı: biri değişmişse eski ışık kayar (duvarlar kara ya da lekeli çıkar)
_yer = lambda y: [y['m']] + [round(float(y.get(k) or 0), 2) for k in ('x', 'y', 'z', 'r', 's')]
IMZA = hashlib.md5(json.dumps([[_yer(t[0]) for t in tekil], [[k[1], _yer(L[min(len(L) // 3, 6)][0])] for k, L in modul.items()]]).encode()).hexdigest()
if '--kursuz' in sys.argv and os.path.exists(D + 'kur.json'):
    _es = json.load(open(D + 'kur.json')).get('imza')
    if _es and _es != IMZA: sys.exit('Error: pişen yapılar değişmiş, eski ışık haritası uymaz; --kursuz olmadan pişir')
for tur in ('esya', 'agac', 'hareketli'):
    for y in Y[tur]:
        m = model(y, tur)
        if m and tur != 'hareketli' and not y.get('golgesiz'): koy(m['me'], matris(y, m), tur)
        if m: y['_s'] = (y.get('s') or 1) * (y['boy'] / m['boy'] if y.get('boy') else 1)
gunluk(f'{len(KAY)} model yüklendi, {len(MALZ)} malzeme')

ox, oz = Y['odak']; pis = []   # pişecek nesneler: (nesne, alan kenarı m, yoğunluk)
def yogun(x, z, buyukluk): d = max(0, math.hypot(x - ox, z - oz) - buyukluk * .5); return 1 / (1 + max(0, d - Y['yaricap'] * .5) / Y['yaricap'])
hucreler = {}
for m in {id(q[1]): q[1] for q in tekil + [r for L in modul.values() for r in L]}.values(): ac(m['me'])   # açılım sahne kalabalıklaşmadan
for y, m, M in tekil:
    L = ac(m['me']); me = m['me'].copy(); me.transform(M); 
    if M.determinant() < 0: me.flip_normals()
    ol = abs(M.determinant()) ** (1 / 3); o = koy(me, Matrix(), 'statik'); b = max(o.dimensions[:2]); pis.append([o, L * ol, yogun(y['x'], y['z'], b)]); o['engel'] = 0 if y.get('gecilir') else 1
    c = Y['hucre']; hucreler.setdefault((round((y['x'] - ox) / c), round((y['z'] - oz) / c)), []).append(o)
MOD = []
for (yol, ad), L in modul.items():
    m = L[0][1]; ken = ac(m['me']); L.sort(key=lambda q: math.hypot(q[0]['x'] - ox, q[0]['z'] - oz)); 
    # Örnek: odağa yakın ama kenarda kalmayan kopya (komşularının gölgesini alır)
    or_ = L[min(len(L) // 3, 6)]; me = m['me'].copy(); M = or_[2]; me.transform(M); o = koy(me, Matrix(), 'modul'); o['engel'] = 0 if or_[0].get('gecilir') else 1
    pis.append([o, ken * abs(M.determinant()) ** (1 / 3), max(.7, yogun(or_[0]['x'], or_[0]['z'], 1))])
    for q in L:
        if q is not or_: t = koy(m['me'], q[2], 'es'); t['engel'] = o['engel']
    MOD.append((ad, o, M, L))
zem = None
if Y['zemin']:
    X, ZZ = np.array(Y['zemin']['x'], np.float32), np.array(Y['zemin']['z'], np.float32); nx, nz = len(X), len(ZZ); H = np.fromfile(D + 'zemin-h.bin', np.float32); W = np.fromfile(D + 'zemin-w.bin', np.uint8).reshape(-1, 4) / 255
    gx, gz = np.meshgrid(X, ZZ); V = np.stack([gx.ravel(), -gz.ravel(), H], 1); i = (np.arange(nz - 1)[:, None] * nx + np.arange(nx - 1)[None]).ravel(); F = np.concatenate([np.stack([i, i + nx, i + 1], 1), np.stack([i + 1, i + nx, i + nx + 1], 1)])
    me = bpy.data.meshes.new('zemin'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 3)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    uv = me.uv_layers.new(name='UVMap'); u2 = me.uv_layers.new(name='lm'); I = F.ravel(); st = np.stack([(I % nx) / (nx - 1), (I // nx) / (nz - 1)], 1).astype(np.float32); u2.data.foreach_set('uv', st.ravel()); uv.data.foreach_set('uv', st.ravel())
    renk = np.array([Y['zeminRenk'][k] for k in Y['zemin']['kat']] if 'zeminRenk' in Y else [json.load(open(K + '/zemin-renk.json'))[k] for k in Y['zemin']['kat']], np.float32); C = np.ones((len(V), 4), np.float32); C[:, :3] = W[:, :len(renk)] @ renk
    ca = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', C.ravel()); zm = bpy.data.materials.new('zemin'); zm.use_nodes = True; nt = zm.node_tree; at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'renk'; nt.links.new(at.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color']); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; me.materials.append(zm)
    zem = koy(me, Matrix(), 'zemin'); zem['engel'] = 1
if Y['deniz']:
    bpy.ops.mesh.primitive_plane_add(size=6000, location=(ox, -oz, Y['deniz'].get('y', 0) - .02)); d = bpy.context.object; dm = bpy.data.materials.new('deniz'); dm.use_nodes = True; b = dm.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.03, .09, .1, 1); b.inputs['Roughness'].default_value = .15; d.data.materials.append(dm); d['engel'] = 0; d.name = 'deniz'

# ---- atlas: metre ölçülü kareler rafa dizilir, kalan yer kalmayana dek ölçek büyütülür
BOS = 3
def diz(olc):
    kut = [(max(6, round(L * w * olc)), i) for i, (o, L, w) in enumerate(pis)]; yerler = {}; kx = ky = raf = 0
    zb = (0, 0)
    if zem: zb = (min(int(BOY * .72), max(64, round((nx - 1) * zol * olc))), min(int(BOY * .72), max(64, round((nz - 1) * zol * olc)))); ky = 0
    R = [(b, b, i) for b, i in kut] + ([(zb[0], zb[1], -1)] if zem else [])
    R.sort(key=lambda q: -q[1])
    for w, h, i in R:
        if w + 2 * BOS > BOY: return None
        if kx + w + BOS > BOY: ky += raf + BOS; kx = raf = 0
        if ky + h + BOS > BOY: return None
        yerler[i] = (kx + BOS // 2, ky + BOS // 2, w, h); kx += w + BOS; raf = max(raf, h)
    return yerler
zol = (Y['zemin'] and (float(np.median(np.diff(X)))) * P.get('zeminYogun', .8)) or 0; al, us = .01, 400
for _ in range(26):
    o = math.sqrt(al * us); (al, us) = (o, us) if diz(o) else (al, o)
YER = diz(al); gunluk(f'atlas {BOY}: odakta {al:.1f} doku noktası/m, {len(pis)} parça')
for i, (o, L, w) in enumerate(pis):
    x, y, b, _ = YER[i]; u = o.data.uv_layers['lm']; n = len(o.data.loops); a = np.empty(n * 2, np.float32); u.data.foreach_get('uv', a); a = a.reshape(-1, 2); a = (a * b + [x, y]) / BOY; u.data.foreach_set('uv', a.ravel().astype(np.float32)); o.data.uv_layers.active = u
zuv = None
if zem:
    x, y, a, b = YER[-1]; q = (st * [a - 1, b - 1] + [x + .5, y + .5]) / BOY; u2.data.foreach_set('uv', q.ravel().astype(np.float32)); me = zem.data; me.uv_layers.active = me.uv_layers['lm']; zuv = [(x + .5) / BOY, (y + .5) / BOY, (a - 1) / BOY, (b - 1) / BOY]

# Pişirme nesne başına hazırlık yapar: komşu parçalar önce tek ağ olur (geçilir olanlar ayrı kalır)
def birlestir(L, ad):
    bpy.context.view_layer.update()
    for q in list(bpy.context.view_layer.objects):
        if q: q.select_set(False)
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]
    if len(L) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = o.data.name = ad; o.data.uv_layers.active_index = 0; return o
BIR = []
for c, L in list(hucreler.items()):
    yeni = []
    for e, A in [(e, [o for o in L if o['engel'] == e]) for e in (1, 0)]:
        if A: o = birlestir(A, f'st{len(BIR)}'); o['engel'] = e; o.data.uv_layers.active = o.data.uv_layers['lm']; yeni.append(o); BIR.append(o)
    hucreler[c] = yeni
PISEN = BIR + [q[1] for q in MOD]

# ---- ışık
G = Y['gok'] or {}; gk = json.load(open(K + '/../../public/tarih/sahne/gok/gok.json')).get(G.get('hdr', 'gunduz')); w = bpy.data.worlds.new('gok'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; gs = G.get('gunes') or {}; az = gs.get('az', 140); yuk = gs.get('yuk', gk['gunesYuk'])
if G.get('siddet', 1) > 0:
    a = np.load(f"{K}/.ara/gok/{G.get('hdr', 'gunduz')}.npy"); g = a @ np.array([.2126, .7152, .0722], np.float32); a = g[..., None] * .3 + a * .7; im = bpy.data.images.new('gok', a.shape[1], a.shape[0], float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(np.concatenate([a[::-1], np.ones(a.shape[:2] + (1,), np.float32)], 2).ravel()); im.update(); te = nt.nodes.new('ShaderNodeTexEnvironment'); te.image = im; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    # Blender eşlemesi: u = .5 + atan2(-x, y)/2π … görüntünün gunesAz'ı sahnenin az'ına dönsün
    mp.inputs['Rotation'].default_value[2] = math.radians(az - gk['gunesAz'] + 90); nt.links.new(tc.outputs['Generated'], mp.inputs[0]); nt.links.new(mp.outputs[0], te.inputs[0]); nt.links.new(te.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = G.get('siddet', 1)
else: bg.inputs[0].default_value = (0, 0, 0, 1); bg.inputs[1].default_value = 0
e, z = math.radians(yuk), math.radians(az); yon = Vector((math.sin(z) * math.cos(e), math.cos(z) * math.cos(e), math.sin(e))); gun = None
srgb = lambda h: [((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5)]
if gs.get('guc', 0) > 0:
    l = bpy.data.lights.new('gunes', 'SUN'); l.energy = gs['guc']; l.color = srgb(gs.get('renk', '#ffe2b8')); l.angle = math.radians(.6); gun = bpy.data.objects.new('gunes', l); gun.rotation_euler = yon.to_track_quat('Z', 'Y').to_euler(); kol.objects.link(gun)
for q in Y['isikler']:   # pişen lambalar: {yer:[x,y,z], guc (W), renk, r}
    l = bpy.data.lights.new('l', 'POINT'); l.energy = q['guc']; l.color = srgb(q.get('renk', '#ffb060')); l.shadow_soft_size = q.get('r', .06); o = bpy.data.objects.new('l', l); o.location = RC(*q['yer']); kol.objects.link(o)

# ---- pişir
if '--kursuz' not in sys.argv:
    im = bpy.data.images.new('lm', BOY, BOY, float_buffer=True, alpha=True); im.colorspace_settings.name = 'Non-Color'
    hedef = PISEN + ([zem] if zem else []); ms = {s.material for o in hedef for s in o.material_slots if s.material}
    for m in ms:
        nt = m.node_tree; n = nt.nodes.new('ShaderNodeTexImage'); n.image = im; n.name = '_lm'; nt.nodes.active = n
    for q in bpy.context.view_layer.objects: q.select_set(False)
    for o in hedef: o.select_set(True)
    bpy.context.view_layer.objects.active = hedef[0]; bk = sc.render.bake; bk.use_pass_color = False; bk.margin = 4; bk.use_clear = True
    def pas(d, i): bk.use_pass_direct, bk.use_pass_indirect = d, i; im.generated_color = (0, 0, 0, 0); bpy.ops.object.bake(type='DIFFUSE'); a = np.empty(BOY * BOY * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(BOY, BOY, 4).copy()
    if gun and not GUNES_PISIR:
        A = pas(False, True); gunluk('dolaylı ışık pişti'); gun.hide_render = True; B = pas(True, False); gun.hide_render = False; A[..., :3] += B[..., :3]
    else: A = pas(True, True)
    np.save(D + 'isik.npy', A); gunluk('ışık pişti; yüzdelikler', np.percentile(A[A[..., 3] > .5][:, :3], [5, 50, 95, 99.5]).round(3).tolist())
    # Ortam: insan ve eşya için, zeminden 1,2 m yukarıda aşağı ve yukarı bakan ışınım
    alan = (Y['gez'] or {}).get('alan') or [ox - Y['yaricap'], oz - Y['yaricap'], ox + Y['yaricap'], oz + Y['yaricap']]; alan = Y['pisir'].get('ortam', alan); N = 96
    bv = None
gez = Y['gez']
from embreex import rtcore_scene as _rs
from embreex.mesh_construction import TriangleMesh as _TM
def _ucgenler():
    """Yürümeyi kesen yüzeyler: yapılar, zemin, eşya (ağaç ve geçilir olanlar değil). Dünya üçgenleri, Blender ekseni."""
    L = []; onb = {}
    for ob in kol.objects:
        if ob.type != 'MESH' or not ob.get('engel', 1 if ob.name.startswith('esya') else 0): continue
        me = ob.data
        if me.name not in onb:
            me.calc_loop_triangles(); v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', v); t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', t); onb[me.name] = v.reshape(-1, 3)[t].reshape(-1, 3)
        M = np.array(ob.matrix_world, np.float32); L.append((onb[me.name] @ M[:3, :3].T + M[:3, 3]).reshape(-1, 3, 3))
    return np.concatenate(L) if L else np.zeros((1, 3, 3), np.float32)
_T = _ucgenler().astype(np.float32); _S = _rs.EmbreeScene(); _TM(_S, _T); _N = np.cross(_T[:, 1] - _T[:, 0], _T[:, 2] - _T[:, 0]); _N /= np.maximum(np.linalg.norm(_N, axis=1, keepdims=True), 1e-9)
def isinlar(o, d, m):
    """Toplu ışın: uzaklık (yoksa inf) ve yüzeyin |nz|'si."""
    o = np.asarray(o, np.float32).reshape(-1, 3); d = np.broadcast_to(np.asarray(d, np.float32), o.shape).copy(); r = _S.run(o, d, dists=np.full(len(o), m, np.float32), output=1); i = r['primID']; ok = i >= 0
    t = np.where(ok, r['tfar'], np.inf); return t, np.where(ok, np.abs(_N[np.maximum(i, 0), 2]), 0)
yb = None
if gez:
    ad = gez.get('adim', .25); x0, z0, x1, z1 = gez['alan']; nxg, nzg = int((x1 - x0) / ad) + 1, int((z1 - z0) / ad) + 1; YH = np.full((nzg, nxg), np.nan, np.float32); bx, bz = gez['baslangic'][:2]; bas_y = gez['baslangic'][3] if len(gez['baslangic']) > 3 else 60
    t, _ = isinlar([[bx, -bz, bas_y + (.6 if bas_y != 60 else 0)]], [0, 0, -1], 400); y0 = float(bas_y + (.6 if bas_y != 60 else 0) - t[0]) if np.isfinite(t[0]) else 0.; deniz = (Y['deniz'] or {}).get('y', -1e9)
    gor = np.zeros((nzg, nxg), bool)
    for p in gez.get('yasak', []):   # çokgenin içi baştan kapalı
        gx, gz = np.meshgrid(x0 + np.arange(nxg) * ad, z0 + np.arange(nzg) * ad); c = np.zeros_like(gor)
        for i in range(len(p)):
            (ax, az_), (bx_, bz_) = p[i], p[i - 1]
            if az_ != bz_: c ^= ((az_ > gz) != (bz_ > gz)) & (gx < (bx_ - ax) * (gz - az_) / (bz_ - az_) + ax)
        gor |= c
    J, I, YY = [np.array([v]) for v in (int(round((bz - z0) / ad)), int(round((bx - x0) / ad)), y0)]; YY = YY.astype(np.float32); gor[J[0], I[0]] = True; A8 = np.arange(8) * math.pi / 4; Y8 = np.stack([np.cos(A8), np.sin(A8), 0 * A8], 1)
    while len(J):
        x, z = x0 + I * ad, z0 + J * ad; t, nz_ = isinlar(np.stack([x, -z, YY + .5], 1), [0, 0, -1], 1.15); yk = YY + .5 - t; ok = np.isfinite(t) & (nz_ > .55) & (yk > deniz + .02)
        J, I, yk = J[ok], I[ok], yk[ok]
        if not len(J): break
        g = np.stack([x0 + I * ad, -(z0 + J * ad), yk], 1); t, _ = isinlar(g + [0, 0, .5], [0, 0, 1], 1.25); ok = ~np.isfinite(t)
        for hh, yn in ((.55, Y8[::2]), (1.25, Y8)):
            for d in yn: ok &= ~np.isfinite(isinlar(g + [0, 0, hh], d, .32)[0])
        J, I, yk = J[ok], I[ok], yk[ok]; YH[J, I] = yk; a = np.concatenate([J, J + 1, J, J - 1]); b = np.concatenate([I + 1, I, I - 1, I]); h_ = np.tile(yk, 4); ok = (a >= 0) & (a < nzg) & (b >= 0) & (b < nxg); a, b, h_ = a[ok], b[ok], h_[ok]
        ok = ~gor[a, b]; a, b, h_ = a[ok], b[ok], h_[ok]; _, u_ = np.unique(a * nxg + b, return_index=True); J, I, YY = a[u_], b[u_], h_[u_]; gor[J, I] = True
    yk = np.where(np.isnan(YH), 65535, np.clip((YH - y0 + 300) * 100, 0, 65534)).astype(np.uint16); yk.tofile(D + 'yuru.bin'); yb = dict(x0=x0, z0=z0, adim=ad, en=nxg, boy=nzg, taban=y0 - 300); gunluk(f'yürünür alan: {(~np.isnan(YH)).sum() * ad * ad:.0f} m²')
if '--kursuz' not in sys.argv:
    # ortam ızgarası
    xs, zs = np.linspace(alan[0], alan[2], N), np.linspace(alan[1], alan[3], N); V, F = [], []; e = (xs[1] - xs[0]) * .5; ezz = (zs[1] - zs[0]) * .5; ym = {}
    _tv = (gez or {}).get('tavan', 80); _gx, _gz = np.meshgrid(xs, zs); _t, _ = isinlar(np.stack([_gx.ravel(), -_gz.ravel(), np.full(N * N, _tv)], 1), [0, 0, -1], 600); _yd = np.where(np.isfinite(_t), _tv - _t, (Y['deniz'] or {}).get('y', 0)).reshape(N, N)
    for j, z in enumerate(zs):
        for i, x in enumerate(xs):
            yk = None
            if yb:
                a, b = int(round((z - yb['z0']) / yb['adim'])), int(round((x - yb['x0']) / yb['adim']))
                if 0 <= a < yb['boy'] and 0 <= b < yb['en'] and not np.isnan(YH[a, b]): yk = YH[a, b]
            if yk is None: yk = float(_yd[j, i])
            ym[i, j] = yk
    for yn in (1, -1):
        for j, z in enumerate(zs):
            for i, x in enumerate(xs): n = len(V); q = ym[i, j] + 1.25; V += [(x - e, -(z - ezz), q), (x + e, -(z - ezz), q), (x + e, -(z + ezz), q), (x - e, -(z + ezz), q)]; F.append((n, n + 3, n + 2, n + 1) if yn > 0 else (n, n + 1, n + 2, n + 3))
    me = bpy.data.meshes.new('ortam'); me.from_pydata(V, [], F); u = me.uv_layers.new(name='lm'); uvv = np.empty((len(F) * 4, 2), np.float32)
    for f in range(len(F)):
        k = f % (N * N); i, j = k % N, k // N; a = f // (N * N); kos = [(0, 0), (1, 0), (1, 1), (0, 1)]; sir = (0, 3, 2, 1) if a == 0 else (0, 1, 2, 3)
        for c, s in enumerate(sir): uvv[f * 4 + c] = ((i + kos[s][0]) / N, (j + kos[s][1] + a * N) / (2 * N))
    u.data.foreach_set('uv', uvv.ravel()); o2 = koy(me, Matrix(), 'ortam')
    for v in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_shadow', 'visible_volume_scatter'): setattr(o2, v, False)
    m = bpy.data.materials.new('ortam'); m.use_nodes = True; n = m.node_tree.nodes.new('ShaderNodeTexImage'); im2 = bpy.data.images.new('om', N, N * 2, float_buffer=True, alpha=True); im2.colorspace_settings.name = 'Non-Color'; n.image = im2; m.node_tree.nodes.active = n; me.materials.append(m)
    for q in bpy.context.view_layer.objects: q.select_set(False)
    o2.select_set(True); bpy.context.view_layer.objects.active = o2; bk.margin = 0; cy.samples = max(48, ORNEK)
    def pas2(d, i): bk.use_pass_direct, bk.use_pass_indirect = d, i; bpy.ops.object.bake(type='DIFFUSE'); a = np.empty(N * N * 2 * 4, np.float32); im2.pixels.foreach_get(a); return a.reshape(2 * N, N, 4).copy()
    if gun and not GUNES_PISIR: A = pas2(False, True); gun.hide_render = True; A[..., :3] += pas2(True, False)[..., :3]; gun.hide_render = False
    else: A = pas2(True, True)
    np.save(D + 'ortam.npy', A); bpy.data.objects.remove(o2); gunluk('ortam ışığı pişti', A[:N, :, :3].mean().round(3), A[N:, :, :3].mean().round(3))
    for m in ms: m.node_tree.nodes.remove(m.node_tree.nodes['_lm'])

# ---- dışa ver: görselsiz GLB; doku adları kur.json'da
cikan = [birlestir(L, f'statik_{i}_{j}') for (i, j), L in hucreler.items()]; mods = []
for n, (ad, o, M, L) in enumerate(MOD):
    o.data.transform(M.inverted()); o.name = o.data.name = f'modul_{n}'; o.data.uv_layers.active_index = 0; cikan.append(o); C = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))
    mods.append(dict(ad=ad, m=[[round(v, 5) for c in (C @ q[2] @ C.inverted()).col for v in c] for q in L], adlar=[q[0].get('ad') for q in L]))
for q in bpy.context.view_layer.objects: q.select_set(False)
for o in cikan: o.select_set(True)
if cikan:
    bpy.context.view_layer.objects.active = cikan[0]; bpy.ops.export_scene.gltf(filepath=D + 'statik.glb', use_selection=True, export_format='GLB', export_image_format='NONE', export_texcoords=True, export_normals=True, export_materials='EXPORT', export_vertex_color='NAME', export_vertex_color_name='Color', export_animations=False)
elif os.path.exists(D + 'statik.glb'): os.remove(D + 'statik.glb')
json.dump(dict(malzeme={m.name: r for m, r in MALZ.values()}, doku=DOKU, modul=mods, zuv=zuv, atlas=BOY, imza=IMZA, ortam=None if '--kursuz' in sys.argv else dict(alan=[float(v) for v in alan], n=N), yuru=yb, gunes=dict(yon=[yon.x, yon.z, -yon.y], guc=gs.get('guc', 0) if not GUNES_PISIR else 0, renk=gs.get('renk', '#ffe2b8')), gok=dict(hdr=G.get('hdr', 'gunduz'), don=az - gk['gunesAz'], siddet=G.get('siddet', 1)), esyaOlcek=[y.get('_s', 1) for y in Y['esya']], agacOlcek=[y.get('_s', 1) for y in Y['agac']], hareketliOlcek=[y.get('_s', 1) for y in Y['hareketli']]), open(D + 'kur.json', 'w'))
gunluk('bitti: üçgen', sum(len(o.data.polygons) for o in cikan))
if '--kaydet' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=D + 'sahne.blend')
