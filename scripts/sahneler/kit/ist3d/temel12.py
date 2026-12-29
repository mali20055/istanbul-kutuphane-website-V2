"""temel12: V12 yapısının yere değen düşey yüzlerini toprağın altına indirir.

Motor evi yokuşta en yüksek köşesinin kotuna oturtur; alçak köşede duvar havada kalır ve altından siyah bir şerit görünürdü. Kitlerin
duvarı -0,25 m'de bitiyordu. Burada her GLB düzeyinde (yakın, orta, uzak) duvar, kaide, köşe taşı, dikme, basamak ve set yüzlerinin alt
köşesi KOT'a iner; doku aynı ölçekte aşağı sürer, köşe rengi yüzün üstünden gelir (toprak altında ölçülen karanlık taşınmaz).
Kapı, kepenk ve vitrin uzamaz: altlarına, avlu tabanının açık kenarına da, kaide dokusundan etek eklenir (istinat duvarı). Eşya (küp, sepet, çuval), eğik payanda ve kart uzamaz.
Aynı dosyaya ikinci kez uygulamak bir şey değiştirmez.
    python temel12.py DOSYA-yakin.glb [...]      # yanındaki orta ve uzak düzeyle birlikte
"""
import json, re, struct, sys
import numpy as np
KOT = -2.2
TIP = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; EN = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
SABIT = re.compile(r'comlek|sepet|cuval|hasir|karanlik|oda|dukkan-ici|pencere|cam\d*:|odun|ahsap-duz|^uc:v7|demir|^rf|raf|tahta7|kumas|bez|yun|asma|yaprak|^ot|dal|sarmasik|cicek|toprak|revak-han')
AHSAP = re.compile(r'^(?!kap:|k9)[^:]*:(v7-kereste|v7-dik|v7-yalibaski)')                # dikme iner; sandık, sıra, yemlik gibi enli ahşap inmez
KAPI = re.compile(r'kapi|kepenk|^k-|^sac:')
TABAN = re.compile(r'^(toprak|zemin|avlu|yer|doseme|tas-yer|tas|moloz|kuru|cakil|duvar)')      # avlu tabanı ve seki: dış kenarı yokuşta havada kalmasın
KAIDE = ('moloz', 'tas-kaide', 'tas', 'kose', 'duv', 'duvar', 'siva')
BUTCE = dict(yakin=6000, orta=600, uzak=90)

def indir(yol, kot=KOT, butce=None):
    """GLB'yi yerinde düzeltir; (inen köşe, etek yüzü) döndürür. Değişecek bir şey yoksa dosyaya dokunmaz."""
    b = open(yol, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + n]); ham = b[28 + n:]; A = j['accessors']; BV = j['bufferViews']; yeni = {}
    gor_, gor_v = set(), set()                                                               # dışa aktarıcı aynı dizini birkaç yüzeye bağlayabilir: birine etek eklenince öteki bozulurdu
    for p in (p for q in j['meshes'] for p in q['primitives']):
        for D_, k in [(p['attributes'], k) for k in p['attributes']] + [(p, 'indices')]:
            i = D_[k]
            if i in gor_ or A[i]['bufferView'] in gor_v: A.append(dict(A[i])); BV.append(dict(BV[A[i]['bufferView']])); A[-1]['bufferView'] = len(BV) - 1; i = D_[k] = len(A) - 1
            gor_.add(i); gor_v.add(A[i]['bufferView'])
    def al(i):
        a = A[i]; v = BV[a['bufferView']]; t = np.dtype(TIP[a['componentType']]); c = EN[a['type']]; s = v.get('byteStride') or t.itemsize * c
        return np.ndarray((a['count'], c), t, ham, v.get('byteOffset', 0) + a.get('byteOffset', 0), (s, t.itemsize)).copy()
    def koy(i, d):
        a = A[i]; assert 'byteStride' not in BV[a['bufferView']] and a.get('byteOffset', 0) == 0; a['count'] = len(d); yeni[a['bufferView']] = d.tobytes()
        if 'min' in a: a['min'], a['max'] = d.min(0).tolist(), d.max(0).tolist()
    def ad(p):
        m = j['materials'][p['material']]; t = m.get('pbrMetallicRoughness', {}).get('baseColorTexture'); return m['name'] + ':' + (j['images'][j['textures'][t['index']]['source']].get('name', '') if t else '')
    say = 0; duv = []; tab = {}; kenar = []; hedef = None; toplam = 0
    for q in j['meshes']:
        for p in q['primitives']:
            at = p['attributes']; ad_ = ad(p); P = al(at['POSITION']); N = al(at['NORMAL']); I = al(p['indices']).reshape(-1, 3); toplam += len(I)
            assert N.dtype.kind == 'f' and 'TEXCOORD_0' in at; UV = al(at['TEXCOORD_0']) if at.get('TEXCOORD_0') is not None else None
            Y = P[I][:, :, 1]; lo, hi = Y.min(1), Y.max(1); dik = np.abs(N[I][:, :, 1]).max(1) < (.06 if AHSAP.match(ad_) else .17); yer = dik & (lo < .035) & (hi > .035) & (hi - lo > .03)
            if AHSAP.match(ad_): yer &= hi - lo > 1.1                              # dikme; tezgâh ve sıra ayağı değil
            for t in I[yer]:                                                       # yere inen yüzlerin plandaki izi
                e = P[t][:, [0, 2]]; k = int(np.argmax([np.linalg.norm(e[i] - e[i - 1]) for i in range(3)])); duv.append((e[k], e[k - 1]))
            if TABAN.match(ad_):
                for t in I[(N[I][:, :, 1].min(1) > .9) & (lo > -.06) & (hi < .4) & (np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1) > .8)]:
                    for x, y in ((0, 1), (1, 2), (2, 0)):
                        a, b_ = P[t[x]], P[t[y]]; k = (tuple(np.round(a, 2)), tuple(np.round(b_, 2))); 
                        if k[::-1] in tab: del tab[k[::-1]]
                        else: tab[k] = (a, b_)
            if SABIT.search(ad_): continue
            if KAPI.search(ad_):
                for t in I[yer & (hi - lo > .8)]:
                    a = [k for k in t if P[k][1] < .06]
                    if len(a) == 2 and np.linalg.norm(P[a[0]] - P[a[1]]) > .25: kenar.append((P[a[0]], P[a[1]], N[a[0]]))
                continue
            oncelik = next((i for i, k in enumerate(KAIDE) if ad_.split(':')[0] == k), 9); uz = 0.
            if yer.any():
                ahs = AHSAP.match(ad_); C = al(at['COLOR_0']) if 'COLOR_0' in at else None; is_ = {}
                for t in I[yer]:
                    E = P[t]; alt = [k for k in t if P[k][1] < .035]; T = np.array([E[1] - E[0], E[2] - E[0]], 'f8'); G = np.array([UV[t[1]] - UV[t[0]], UV[t[2]] - UV[t[0]]], 'f8') if UV is not None else None
                    al2 = np.linalg.norm(np.cross(T[0], T[1]))
                    if al2 < 1e-7 or ahs and max(abs(E[a] - E[c])[[0, 2]].max() for a, c in ((0, 1), (1, 2), (2, 0))) > .36: continue
                    g = np.linalg.pinv(T) @ G if G is not None else None; ust = max(t, key=lambda k: P[k][1])       # g: metre başına UV
                    for k in alt:
                        if P[k][1] > kot + .001 and (k not in is_ or al2 > is_[k][0]): is_[k] = (al2, g[1] if g is not None else None, ust)
                    uz += al2
                for k, (_, g, ust) in is_.items():
                    d = kot - P[k][1]
                    if UV is not None: UV[k] += (g * d).astype(UV.dtype)
                    if C is not None: C[k][:3] = np.maximum(C[k][:3], (C[ust][:3] * .86).astype(C.dtype))
                    P[k][1] = kot
                if is_:
                    say += len(is_); koy(at['POSITION'], P); UV is None or koy(at['TEXCOORD_0'], UV); C is None or koy(at['COLOR_0'], C)
                if hedef is None or (oncelik, -uz) < hedef[0]: hedef = ((oncelik, -uz), p, I[yer][0])
    for a, b_ in tab.values():                                                     # kapanmayan taban kenarı; altında zaten duvar varsa geç
        s = b_ - a; L = float(np.linalg.norm(s))
        if L < .3: continue
        u = s[[0, 2]] / L; ort = [0] * 3
        for p, q in duv:
            w = q - p; l = float(np.linalg.norm(w))
            if l < .05 or abs(w @ u) < .97 * l: continue
            for i, f in enumerate((.12, .5, .88)): o = (a + s * f)[[0, 2]] - p; ort[i] |= abs(o[0] * w[1] - o[1] * w[0]) / l < .12 and -.05 < o @ w / l / l < 1.05
        if not all(ort): kenar.append((a, b_, np.array((-s[2], 0., s[0]), 'f4') / L))
    d = re.search(r'-(yakin|orta|uzak)\.glb$', str(yol)); son = butce or (BUTCE[d.group(1)] if d else 10 ** 9); etek = 0
    if kenar and hedef and say:                                                    # say: ikinci geçişte etek yinelenmez
        _, p, t = hedef; at = p['attributes']; D = {k: al(i) if A[i]['bufferView'] not in yeni else np.frombuffer(yeni[A[i]['bufferView']], TIP[A[i]['componentType']]).reshape(-1, EN[A[i]['type']]).copy() for k, i in at.items()}; I = al(p['indices']); P, UV = D['POSITION'], D.get('TEXCOORD_0')
        T = np.array([P[t[1]] - P[t[0]], P[t[2]] - P[t[0]]], 'f8'); g = np.linalg.norm(np.linalg.pinv(T) @ np.array([UV[t[1]] - UV[t[0]], UV[t[2]] - UV[t[0]]], 'f8')) / 2 ** .5
        gor = set(); ek = {k: [] for k in D}; ix = []
        for a, b_, nr in sorted(kenar, key=lambda e: -np.linalg.norm(e[0] - e[1])):
            k = tuple(sorted((tuple(np.round(a, 2)), tuple(np.round(b_, 2)))))
            if k in gor or toplam + 2 * (etek + 1) > son: continue
            gor.add(k); s = b_ - a
            if np.dot(np.cross(s, (0, 1, 0)), nr) < 0: a, b_ = b_, a; s = -s
            L = float(np.linalg.norm(s)); h = float(a[1] - kot); o = len(P) + len(ek['POSITION']); alt_a, alt_b = a.copy(), b_.copy(); alt_a[1] = alt_b[1] = kot
            ek['POSITION'] += [alt_a, alt_b, b_, a]; ek['NORMAL'] += [nr] * 4; ek['TEXCOORD_0'] += [(0, h * g), (L * g, h * g), (L * g, 0), (0, 0)]
            for ad2 in D:
                if ad2 not in ('POSITION', 'NORMAL', 'TEXCOORD_0'): r = np.median(D[ad2], 0); ek[ad2] += [r] * 4
            ix += [o, o + 1, o + 2, o, o + 2, o + 3]; etek += 1
        if etek:
            for k, i in at.items(): koy(i, np.concatenate([D[k], np.array(ek[k]).astype(D[k].dtype)]))
            koy(p['indices'], np.concatenate([I, np.array(ix).reshape(-1, 1).astype(I.dtype)]))
    if not yeni: return 0, 0
    son_ = bytearray()
    for i, v in enumerate(BV):
        q = yeni.get(i, ham[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]); v['byteOffset'] = len(son_); v['byteLength'] = len(q); son_ += q; son_ += b'\0' * (-len(son_) % 4)
    j['buffers'][0]['byteLength'] = len(son_); h = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); h += b' ' * (-len(h) % 4)
    open(yol, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(h) + len(son_)) + struct.pack('<I4s', len(h), b'JSON') + h + struct.pack('<I4s', len(son_), b'BIN\0') + son_); return say, etek
if __name__ == '__main__':
    for f in sys.argv[1:]:
        print(f.split('/')[-1], *(indir(f.replace('-yakin.glb', f'-{d}.glb')) for d in ('yakin', 'orta', 'uzak')), flush=True)
