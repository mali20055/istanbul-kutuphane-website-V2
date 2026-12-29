"""golge12: büyük yapının (cami, kilise, revak) köşe rengine gerçek ortam gölgesi işler.

agla() gölgeyi yalnız var olan köşelerde ölçüyordu: 20 m'lik düz duvarda köşe yok, saçak altı ve payanda arası aydınlık kalıyor, yapı alçı
maket gibi okunuyordu; orta düzeyde hiç gölge yoktu. Burada GLB'nin yüzleri yalnız gölgenin değiştiği yerde kenar ortasından bölünür (karar
kenarın kendisinden verilir, yarık açılmaz) ve her köşede iki ölçekli ortam örtülmesi ölçülür: yakın (saçak altı, pencere içi) ve uzak (avlu, payanda arası).
Ölçü COLOR_0'ı çarpar; motorun birleştirdiği orta ve uzak düzey de aynı rengi taşır.
    golge(yol, boy=3., k=.34, ic=1.8, uz=14., esik=.10)      calistir: BILGI['golge12'] = dict(...)
"""
import json, math, re, struct
import numpy as np
TIP = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; EN = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
BOLME = re.compile(r'karanlik|cam|revzen|lokma|kafes|yaldiz|demir|camekan|kapi|k-tabla|tunc')      # pencere ve kapı dolgusu bölünmez

def ac(yol):
    b = open(yol, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; return json.loads(b[20:20 + n]), b[28 + n:]
def dizi(j, ham, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(TIP[a['componentType']]); c = EN[a['type']]; s = v.get('byteStride') or t.itemsize * c
    d = np.ndarray((a['count'], c), t, ham, v.get('byteOffset', 0) + a.get('byteOffset', 0), (s, t.itemsize)).copy()
    return d.astype('f4') / np.iinfo(t).max if a.get('normalized') else d
def bol(V, I, olc, boy, esik, kisa=.9):
    """Kenar ortasında ölçülen gölge iki ucun ortalamasından `esik` kadar ayrılıyorsa (ya da kenar 4*boy'dan uzunsa) üçgeni kenar ortasından böler."""
    P = V['POSITION']; V['_a'] = np.array([olc(P[v], V['NORMAL'][v], c) for v, c in enumerate(_ic(P, I))])[:, None]; bitti = set()
    for tur in range(6):
        P = V['POSITION']; A = V['_a'][:, 0]; N = V['NORMAL']; orta = {}; yeni = []; ya = []; n = len(P); U = []; deg = False
        for t in I:
            t = list(map(int, t)); m = P[t].mean(0); f = []
            for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                k = (a, b) if a < b else (b, a)
                if k in orta: f.append(orta[k] >= 0); continue
                L = float(np.linalg.norm(P[a] - P[b]))
                if L < 2 * kisa or k in bitti: orta[k] = -1; f.append(False); continue
                nr = N[a] + N[b]; nr = nr / max(float(np.linalg.norm(nr)), 1e-6); q = (P[a] + P[b]) / 2; v = olc(q, nr, m)
                if abs(v - (A[a] + A[b]) / 2) > esik * (1 if L < 2 * boy else .7) or L > 6 * boy: orta[k] = n + len(yeni); yeni.append(k); ya.append(v); f.append(True)
                else: orta[k] = -1; bitti.add(k); f.append(False)
            s = sum(f); o = lambda a, b: orta[(a, b) if a < b else (b, a)]; a, b, c = t
            if s == 0: U.append(t); continue
            deg = True
            if s == 3: x, y, z = o(a, b), o(b, c), o(c, a); U += [(a, x, z), (x, b, y), (z, y, c), (x, y, z)]
            elif s == 1:
                k = f.index(True); a, b, c = [(a, b, c), (b, c, a), (c, a, b)][k]; x = o(a, b); U += [(a, x, c), (x, b, c)]
            else:
                k = f.index(False); a, b, c = [(b, c, a), (c, a, b), (a, b, c)][k]; x, y = o(a, b), o(b, c); U += [(x, b, y), (a, x, y), (a, y, c)]
        if not deg: break
        K = np.array(yeni)
        for ad, d in V.items():
            m = (d[K[:, 0]] + d[K[:, 1]]) / 2
            if ad == 'NORMAL': m /= np.maximum(np.linalg.norm(m, axis=1, keepdims=True), 1e-6)
            if ad == '_a': m = np.array(ya)[:, None]
            V[ad] = np.concatenate([d, m.astype(d.dtype)])
        I = np.array(U, 'i8')
    return V, I
def _ic(P, I):
    """Köşenin değdiği en büyük yüzün ağırlık merkezi."""
    al = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1); m = P[I].mean(1); C = P.copy(); s = np.argsort(al, kind='stable')
    for c in range(3): 
        en = np.zeros(len(P)); np.maximum.at(en, I[:, c], al); C[I[s, c]] = m[s]
    return C
def golge(yol, boy=3., k=.24, ic=1.8, uz=14., isin=24, gam=1.45, esik=.10, zemin=True, kir=.10, bolme=True, kisa=.9):
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    j, ham = ac(yol); G = []
    for nd in j['nodes']: assert not any(x in nd for x in ('matrix', 'rotation', 'scale', 'translation')), yol
    for q in j['meshes']:
        for p in q['primitives']: G.append([p, j['materials'][p['material']]['name'] if 'material' in p else '', {a: dizi(j, ham, i) for a, i in p['attributes'].items()}, dizi(j, ham, p['indices']).reshape(-1, 3).astype('i8')])
    X = np.concatenate([g[2]['POSITION'] for g in G]); o = np.cumsum([0] + [len(g[2]['POSITION']) for g in G]); F = np.concatenate([g[3] + a for g, a in zip(G, o)]); nx = len(X)
    if zemin: r = 999.; X = np.concatenate([X, np.array([(-r, -.02, -r), (-r, -.02, r), (r, -.02, r), (r, -.02, -r)], 'f4')]); F = np.concatenate([F, [(nx, nx + 1, nx + 2), (nx, nx + 2, nx + 3)]])
    agac = BVHTree.FromPolygons(X.tolist(), F.tolist(), epsilon=0); D = []
    for i in range(isin): z = math.sqrt((i + .5) / isin); a = i * 2.39996; q = math.sqrt(1 - z * z); D.append((q * math.cos(a), q * math.sin(a), z))
    onb = {}
    def olc(p, nr, c):
        kk = (*[round(float(x), 2) for x in p], *[round(float(x), 1) for x in nr], *[round(float(x)) for x in np.sign(c - p) * 2])
        if kk in onb: return onb[kk]
        q = Vector([float(x) for x in p]); d = Vector([float(x) for x in c]) - q; Nv = Vector([float(x) for x in nr]); s = q + (d.normalized() * min(.16, d.length * .35) if d.length > 1e-4 else d) + Nv * .03; T = Nv.orthogonal().normalized(); B = Nv.cross(T); h = 0.
        for x, y, z in D:
            r = agac.ray_cast(s, T * x + B * y + Nv * z, uz)
            if r[0] is not None: h += .5 * max(0., 1 - r[3] / ic) ** .6 + .5 * (1 - r[3] / uz) ** .8
        onb[kk] = v = 1 - h / isin; return v
    say = 0
    for g in G:
        p, ad, V, I = g
        if bolme and not BOLME.search(ad): V, I = bol(V, I, olc, boy, esik, kisa); g[2], g[3] = V, I; A = V.pop('_a')[:, 0]
        else: A = np.array([olc(V['POSITION'][v], V['NORMAL'][v], c) for v, c in enumerate(_ic(V['POSITION'], I))])
        P = V['POSITION']; n = len(P); f = k + (1 - k) * np.clip(A, 0, 1) ** gam; f = f * (1 - kir * np.exp(-np.maximum(P[:, 1], 0) / 1.4)); C0 = V.get('COLOR_0'); C0 = C0[:, :3].copy() if C0 is not None else np.ones((n, 3), 'f4')
        t = 1 - f; V['COLOR_0'] = np.c_[np.clip(C0 * np.stack([f - .02 * t, f, f + .03 * t], 1), 0, 1), np.ones(n)]; say += len(I)
    # yeniden yaz: resimler olduğu gibi, ağ verisi baştan
    son = bytearray(); BV = []; AC = []; tut = {}
    def gorus(b, hedef=None): v = dict(buffer=0, byteOffset=len(son), byteLength=len(b)); son.extend(b); son.extend(b'\0' * (-len(son) % 4)); v.update(target=hedef) if hedef else None; BV.append(v); return len(BV) - 1
    for im in j.get('images', []):
        i = im['bufferView']; v = j['bufferViews'][i]
        if i not in tut: tut[i] = gorus(ham[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])
        im['bufferView'] = tut[i]
    for p, ad, V, I in G:
        n = len(V['POSITION']); at = {}
        for a, d in V.items():
            if a == 'COLOR_0': b = np.round(d * 65535).astype('<u2'); AC.append(dict(bufferView=gorus(b.tobytes(), 34962), componentType=5123, normalized=True, count=n, type='VEC4'))
            else:
                b = d.astype('<f4'); AC.append(dict(bufferView=gorus(b.tobytes(), 34962), componentType=5126, count=n, type='VEC%d' % b.shape[1]))
                if a == 'POSITION': AC[-1].update(min=b.min(0).tolist(), max=b.max(0).tolist())
            at[a] = len(AC) - 1
        t = '<u2' if n < 65535 else '<u4'; AC.append(dict(bufferView=gorus(I.astype(t).tobytes(), 34963), componentType=5123 if t == '<u2' else 5125, count=I.size, type='SCALAR')); p['attributes'] = at; p['indices'] = len(AC) - 1
    j['bufferViews'] = BV; j['accessors'] = AC; j['buffers'] = [dict(byteLength=len(son))]; h = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); h += b' ' * (-len(h) % 4)
    open(yol, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(h) + len(son)) + struct.pack('<I4s', len(h), b'JSON') + h + struct.pack('<I4s', len(son), b'BIN\0') + son); return say
