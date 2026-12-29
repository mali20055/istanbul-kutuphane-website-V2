"""Düzey geçişinde renk sıçramasını giderir: orta ve uzak GLB'de her malzemenin ortalama rengi (doku × köşe rengi × çarpan)
yakındaki aynı malzemeye eşitlenir (yalnız baseColorFactor yazılır). Uzakta 'karanlik' açıklıklar siyah leke olmasın diye
baskın duvar renginin gölge tonuna çekilir. İkinci kez çalıştırmak sonucu değiştirmez.
Tek başına: python -m ist3d.esitle [klasör…] [--uygula]"""
import io, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image
TIP = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; SAY = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
GOLGE = .22
def ac(yol):
    b = Path(yol).read_bytes(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), b[28 + n:]
def yaz(yol, j, bin_):
    s = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode(); s += b' ' * (-len(s) % 4); bin_ += b'\0' * (-len(bin_) % 4)
    t = Path(str(yol) + '.yeni'); t.write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(s) + len(bin_)) + struct.pack('<I4s', len(s), b'JSON') + s + struct.pack('<I4s', len(bin_), b'BIN\0') + bin_); t.replace(yol)
def dizi(j, B, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = np.dtype(TIP[a['componentType']]); k = SAY[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); ad = v.get('byteStride') or dt.itemsize * k
    x = np.lib.stride_tricks.as_strided(np.frombuffer(B, 'u1')[o:], (a['count'], ad)) if ad == dt.itemsize * k else np.stack([np.frombuffer(B, 'u1', dt.itemsize * k, o + ad * q) for q in range(a['count'])])
    x = np.ascontiguousarray(x).view(dt).reshape(-1, k).astype(float); return x / np.iinfo(dt).max if a.get('normalized') else x
def renkler(j, B):
    """malzeme adı → (alan, çarpansız ortalama doğrusal renk)"""
    doku, top, zemin, sira = {}, {}, {}, {}
    for me in j['meshes']:
        for p in me['primitives']:
            if 'material' not in p: continue
            mt = j['materials'][p['material']]; P = dizi(j, B, p['attributes']['POSITION']); I = dizi(j, B, p['indices']).astype(int).reshape(-1, 3) if 'indices' in p else np.arange(len(P)).reshape(-1, 3)
            al = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1) / 2; c = np.ones(3)
            if 'COLOR_0' in p['attributes']: c = (dizi(j, B, p['attributes']['COLOR_0'])[:, :3][I].mean(1) * al[:, None]).sum(0) / max(al.sum(), 1e-9)
            t = mt.get('pbrMetallicRoughness', {}).get('baseColorTexture')
            if t:
                k = t['index']
                if k not in doku:
                    v = j['bufferViews'][j['images'][j['textures'][k]['source']]['bufferView']]; o = v.get('byteOffset', 0); im = Image.open(io.BytesIO(B[o:o + v['byteLength']])).convert('RGBA'); zemin[k] = np.asarray(im, float)[:2, :, :3].mean((0, 1)) / 255; im.thumbnail((128, 128)); a = np.asarray(im, float).reshape(-1, 4) / 255
                    d = np.where(a[:, :3] <= .04045, a[:, :3] / 12.92, ((a[:, :3] + .055) / 1.055) ** 2.4); w = a[:, 3:] > .5; doku[k] = (d * w).sum(0) / max(w.sum(), 1)
                if mt['name'].startswith('sira-'): z = zemin[k]; sira[mt['name']] = c * np.where(z <= .04045, z / 12.92, ((z + .055) / 1.055) ** 2.4)      # uzakpen şeridi: yalnız duvar zemini (dokunun en üst satırları)
                c = c * doku[k]
            A, C = top.get(mt['name'], (0, np.zeros(3))); top[mt['name']] = (A + al.sum(), C + c * al.sum())
    return {k: (a, sira.get(k, c / max(a, 1e-9))) for k, (a, c) in top.items()}
def carpan(m): return np.array(m.get('pbrMetallicRoughness', {}).get('baseColorFactor', [1, 1, 1, 1]), float)
def esitle(yakin, digerleri, uygula=True):
    j0, B0 = ac(yakin); f0 = {m['name']: carpan(m)[:3] for m in j0['materials']}; R0 = {k: c * f0[k] for k, (a, c) in renkler(j0, B0).items()}; out = []
    for uzak, yol in digerleri:
        j, B = ac(yol); R = renkler(j, B); deg = False
        duvar = max(((a, k) for k, (a, c) in R.items() if k in R0 and k not in ('karanlik', 'zemin')), default=(0, None))[1]
        for m in j['materials']:
            k = m['name']
            if k not in R or m.get('emissiveFactor'): continue
            pb = m.setdefault('pbrMetallicRoughness', {}); f = carpan(m)
            if k == 'karanlik' and uzak:
                if 'baseColorTexture' in pb and duvar: pb.pop('baseColorTexture'); y = [*np.clip(R0[duvar] * GOLGE, 0, 1), 1.]; pb['baseColorFactor'] = [round(float(x), 4) for x in y]; deg = True
                continue
            dv = 'duvar' if k.startswith('sira') and 'duvar' in R and 'duvar' in R0 else duvar      # 'sira' (uzak pencere dizisi) yakında yoktur: zemini duvar rengidir, duvarın düzeltmesini alır
            if k not in R0 and not (k.startswith('sira') and dv): continue
            y = np.clip(R0[k] / np.maximum(R[k][1], 1e-4), 0, 1) if k in R0 else np.clip(R0[dv] / np.maximum(R[dv][1], 1e-4), .3 * f0[dv], 1)
            if k.startswith('sira-') and k[5:] in R0: y = np.clip(R0[k[5:]] / np.maximum(R[k][1], 1e-4), .3, 1)      # uzakpen: zemin = yakındaki duvar rengi
            # çok uçuk düzeltme (başka bir malzeme aynı adla) sınırlansın
            if k in R0: y = np.clip(y, .3 * f0[k], 1)
            if np.abs(y - f[:3]).max() > .015: out.append((Path(yol).name, k, round(float(y.mean() / f[:3].mean()), 2))); pb['baseColorFactor'] = [*[round(float(x), 4) for x in y], float(f[3])]; deg = True
        if deg and uygula: yaz(yol, j, B)
    return out
def klasor(d, uygula):
    y = next(iter(Path(d).glob('*-yakin.glb')), None)
    if not y: return []
    return esitle(y, [(u, p) for u, s in ((0, 'orta'), (1, 'uzak')) if (p := Path(str(y).replace('-yakin.glb', f'-{s}.glb'))).exists()], uygula)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if a != '--uygula']; n = 0; L = []
    for d in A:
        for y in sorted(Path(d).rglob('*-yakin.glb')):
            try: r = klasor(y.parent, '--uygula' in sys.argv); n += bool(r); L += r
            except Exception as e: print('HATA', y.name, repr(e)[:120])
    print(n, 'model;', len(L), 'malzeme; oran ortancası', np.median([x[2] for x in L]) if L else '-', 'uçlar', sorted(L, key=lambda x: x[2])[:6])
