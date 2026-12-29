"""Uzak düzeyde pencere dizileri. Orta düzeyde (lod 1) çizilen açıklıklar okunur, her cephede sıralara ayrılır ve uzak
düzeyin düz duvarına TEK dörtgenlik şerit olarak konur (doku: 256 px atlas, zemini o duvarın kendi dokusu, dönem içinde ortak).
Çok tekrarlanan evlerde (CEPHE) üçgen eklenmez: açıklığı olan duvar yüzü, açıklıkları gerçek yerinde taşıyan 256 px'lik
cephe dokusunun bir bölgesine bağlanır. Malzeme adı iki yolda da 'sira-<duvar malzemesi>': esitle.py zeminini yakındaki duvarın rengine çeker. Hangi modeller: MODEL.
Yalnız uzak GLB'yi yenilemek için: python build.py --uzak  (yakın ve orta dosyaya dokunulmaz)."""
import json, math
import numpy as np
from mathutils import Vector
from . import dokular as DK

# açıklık malzemesi → tür: p pencere (koyu/kepenkli karışık), b dükkân gözü ya da kemerli geçit, k kapı
TUR = {'340': {'karanlik': 'p', 'kepenk': 'p', 'kapi': 'k', 'kapi-tek': 'k', 'is-koyu': 'b'},
       '330': {'pen-acik': 'p', 'pen-kapali': 'p', 'kapi-e': 'k', 'kapi-d': 'k', 'kepenk': 'b', 'dukkan-ic-1': 'b', 'dukkan-ic-2': 'b', 'dukkan-ic-3': 'b', 'karanlik': 'p'},
       '330a': {'transenna': 'p', 'p-cam-4': 'p', 'karanlik': 'p', 'kapi-t': 'k', 'kapi-a': 'k'},      # 330 anıtları: mermer kafesli kemerli pencere, kepenk yok
       '1453': {'karanlik': 'p', 'kepenk': 'p', 'k-duz': 'b', 'k-tek': 'k', 'k-cift': 'k', 'k-demir': 'k', 'k-ahsap': 'k'}}
MODEL = [('2-aya-irini', '330a'), ('2-villa-suburbana-ciftlik', None), ('2-villa-suburbana', '330'), ('2-insula', '330'), ('2-kucuk-ev', '330'), ('2-dukkan-sirasi', '330'), ('2-atolye', '330'), ('2-revakli-cadde', '330'),
         ('3-ev-iki-katli-gurfeli', None), ('3-ev-', '1453'), ('3-galata-ceneviz-evi', '1453'), ('3-dukkan-sirasi', '1453'), ('1-ev-', '340'), ('1-iki-odali-sira', '340'), ('1-dukkan-atolye', '340')]
CEPHE = ('2-aya-irini', '2-dukkan-sirasi', '2-kucuk-ev', '2-villa-suburbana', '2-atolye', '3-ev-', '3-galata-ceneviz-evi', '3-dukkan-sirasi', '1-')      # üçgensiz yol; ötekiler (insula, revaklı cadde) ortak şerit atlasını kullanır
def donem(idd): return next((d for p, d in MODEL if idd.startswith(p)), None)

# ------------------------------------------------------------------ doku atlası (v yukarı): satırlar üstten alta
ORAN = (.22, .33, .48)                                             # düz pencere sıraları: en / aks
_S = {'p0': (7 / 8, 1), 'p1': (6 / 8, 7 / 8), 'p2': (5 / 8, 6 / 8), 'a': (4 / 8, 5 / 8), 'b': (2 / 8, 4 / 8), 't': (0, 2 / 8)}   # a: kemerli pencere, b: dükkân gözleri, t: tekler
SATIR = {'340': _S, '330a': _S, '1453': _S, '330': {'p0': (30 / 32, 1), 'p1': (28 / 32, 30 / 32), 'p2': (26 / 32, 28 / 32), 'a': (24 / 32, 26 / 32), 'g': (12 / 32, 24 / 32), 'b': (6 / 32, 12 / 32), 't': (0, 6 / 32)}}   # g: üç kat × dört pencere (insula); tek dörtgen 2–3 katı örter
SUR = 5                                                              # _atlas değişince artır (doku önbelleği)
IZG = .275; IZG_H = .44                                             # ızgarada pencere eni / aks, pencere boyu / kat
TEK = {'bk': 0, 'kk': 1, 'bd': 2, 'kd': 3}                          # göz/kapı × kemerli/düz
PAY = .10                                                          # pencere satırında alt ve üst duvar payı (satır boyuna oran)
ARK = .70; ARK_A = .40                                             # b ve a satırında açıklık / aks
RENK = {'330a': dict(koyu='#74786F', kepenk='#74786F', kapi='#5E4A34', goz='#868A80', soz=None), '340': dict(koyu='#4A3E31', kepenk='#69503A', kapi='#5A4230', goz='#4B3D2F', soz=None), '330': dict(koyu='#453729', kepenk='#745537', kapi='#684A30', goz='#4A3A2B', soz=None), '1453': dict(koyu='#42382F', kepenk='#6A5746', kapi='#5C4632', goz='#46382B', soz='#A06A50')}
def _atlas(zemin='siva', zkw='{}', donem='330', w=None, h=None, **k):
    N = DK.N; a = np.asarray(DK.Image.open(DK.uret(zemin, size=1024, **json.loads(zkw))['renk']).convert('RGB').resize((N // 4, N // 4), DK.Image.BOX), float) / 255
    c = np.tile(a, (4, 4, 1)); c = c.mean((0, 1)) + (c - c.mean((0, 1))) * (.35 if zemin.startswith(('tugla', 'ev-')) else .8); R = {q: DK.rgb(v) if v else None for q, v in RENK[donem].items()}; yy, xx = np.indices((N, N)); X = (xx + .5) / N * 4; Y = 1 - (yy + .5) / N; i = X.astype(int); x = X - i - .5; ST = SATIR[donem]
    def koy(mask, renk, ton=1.): c[mask] = (renk * np.asarray(ton)[..., None])[mask] if np.ndim(ton) else renk * ton
    def acik(u, v, en, kemer, boyoran):                             # u −.5…5, v 0…1; kemer: üstte yarım daire (boyoran = en/boy)
        d = (np.abs(u) < en / 2) & (v > 0) & (v < 1)
        if kemer: r = en / 2; vk = 1 - boyoran / 2; d &= (v < vk) | ((u / r) ** 2 + ((v - vk) / (boyoran / 2)) ** 2 < 1)
        return d
    for ad, en in zip(('p0', 'p1', 'p2', 'a'), (*ORAN, ARK_A)):
        lo, hi = ST[ad]; s = (Y >= lo) & (Y < hi); v = ((Y - lo) / (hi - lo) - PAY) / (1 - 2 * PAY)
        if ad == 'a' and R['soz'] is not None: koy(s & acik(x, (v + .02) / 1.10, en * 1.2, True, .72), R['soz'])
        g = s & acik(x, v, en, ad == 'a', .62); koy(g, R['koyu'], .70 + .34 * (1 - v))
        if donem == '330': kap, ac = (1,), (0,)
        elif donem == '1453': kap, ac = ((3,), (1,)) if ad != 'a' else ((), ())
        else: kap, ac = (2,), ()
        for q in kap: koy(g & (i == q), R['kepenk'], .92 + .12 * (np.abs(x) > .02))
        for q in ac: koy(s & (i == q) & (np.abs(np.abs(x) - en * .76) < en * .22) & (v > 0) & (v < 1), R['kepenk'])
    if 'g' in ST:
        lo, hi = ST['g']; s = (Y >= lo) & (Y < hi); vv = (Y - lo) / (hi - lo) * 3; j = np.clip(vv.astype(int), 0, 2); v = (vv - j - .5) / IZG_H + .5; g = s & acik(x, v, IZG, False, 1); koy(g, R['koyu'], .70 + .34 * (1 - v)); q = (i + j * 2 + (j == 2)) % 4
        koy(g & (q == 1), R['kepenk']); koy(g & (q == 3) & (j == 1), R['kepenk']); koy(s & (q == 0) & (np.abs(np.abs(x) - IZG * .76) < IZG * .22) & (v > 0) & (v < 1), R['kepenk'])
    lo, hi = ST['b']; s = (Y >= lo) & (Y < hi); v = (Y - lo) / (hi - lo) / .92
    if R['soz'] is not None or donem == '330': koy(s & acik(x, v / 1.05, ARK * 1.13, True, .84), DK.rgb('#A8765A' if donem == '1453' else '#B58468'))
    g = s & acik(x, v, ARK, True, .80); koy(g, R['goz'], .80 + .45 * (1 - v)); koy(g & (i == 2), R['kepenk'], .9 + .15 * (np.sin(x * 60) > 0))
    koy(g & (i != 2) & (v < .24) & (x > -.05), DK.rgb('#9C8A70'), .85)  # tezgâh
    lo, hi = ST['t']; s = (Y >= lo) & (Y < hi); v = (Y - lo) / (hi - lo)
    for q, (r, kem) in enumerate((('goz', 1), ('kapi', 1), ('goz', 0), ('kapi', 0))):
        g = s & (i == q) & acik(x, v, 1.02, kem, .9 if r == 'goz' else .5); koy(g, R[r], .80 + .45 * (1 - v) if r == 'goz' else .82 + .12 * (np.sin(x * 28) > 0))
    return c, np.zeros((N, N))
DK.tanim('uz-pencere', _atlas, None, rough=.95)

def _cephe(zemin='siva', zkw='{}', donem='330', plan='[]', olcek=16., w=None, h=None, **k):
    """plan: [[x, y, en, boy, uv, [[u, z, en, boy, tür, kapalı, kemer], …]], …] (x, y piksel /256, alttan; ötekiler metre; uv: [a, b, c, d, e, f], duvarın kendi metre UV'si U = a·u + b·z + c, V = d·u + e·z + f; olcek: piksel/m)."""
    N = DK.N; s = olcek * N / 256; W, H = DK.K[zemin]['tile'] if DK.K[zemin].get('tile') else (4, 4); kw = json.loads(zkw); W, H = kw.get('w', W), kw.get('h', H)
    a = np.asarray(DK.Image.open(DK.uret(zemin, size=1024, **kw)['renk']).convert('RGB').resize((max(8, round(W * s)), max(8, round(H * s))), DK.Image.LANCZOS), float) / 255
    c = np.tile(a, (N // a.shape[0] + 1, N // a.shape[1] + 1, 1))[-N:, :N].copy(); R = {q: DK.rgb(v) if v else None for q, v in RENK[donem].items()}; ort = a.mean((0, 1)); yy, xx = np.indices((N, N)); X = xx + .5; Y = N - yy - .5
    for x, y, en, boy, K_, L in json.loads(plan):
        x, y = x * N / 256, y * N / 256; ii = slice(max(0, int(N - y - boy * s) - 4), min(N, int(N - y) + 5)); jj = slice(max(0, int(x) - 4), int(x + en * s) + 5); u, z, C = (X[ii, jj] - x) / s, (Y[ii, jj] - y) / s, c[ii, jj]
        U_ = K_[0] * u + K_[1] * z + K_[2]; V_ = K_[3] * u + K_[4] * z + K_[5]; V_ = np.where((V_ < .01) & (V_ > -.7), .01, V_); C[:] = a[(a.shape[0] - 1 - (V_ % H / H * a.shape[0]).astype(int)).clip(0, a.shape[0] - 1), (U_ % W / W * a.shape[1]).astype(int).clip(0, a.shape[1] - 1)]      # örgü komşu yüzlerle aynı yerden sürer
        def acik(o, pay=0.):
            U, Z, w_, h_, kem = o[0], o[1], o[2] / 2 + pay, o[3] + pay, o[6]; d = (np.abs(u - U) < w_) & (z > Z) & (z < Z + h_)
            if kem: b = min(w_, h_ * .5); zk = Z + h_ - b; d &= (z < zk) | (((u - U) / w_) ** 2 + ((z - zk) / b) ** 2 < 1)
            return d
        for o in L:
            tur, kap, kem = o[4:]; v = np.clip((z - o[1]) / o[3], 0, 1)[..., None]; g = acik(o)
            if kem and R['soz'] is not None: C[acik(o, .13) & (z > o[1] + o[3] * .45)] = R['soz']
            if tur == 'k' or tur == 'b' and kap: C[g] = (R['kapi'] * (.82 + .12 * (np.sin((u - o[0]) * 22) > 0))[..., None])[g]
            elif tur == 'b': C[g] = (R['goz'] * (.68 + .24 * (1 - v)))[g]
            else: C[g] = R['kepenk'] * .95 if kap else (R['koyu'] * (.70 + .34 * (1 - v)))[g]
    c[:N // 64] = ort                                               # en üst 4 satır (256'da): esitle.py zemin rengini buradan okur
    return np.clip(c, 0, 1), np.zeros((N, N))
DK.tanim('uz-cephe', _cephe, None, rough=.95)
def _yerles(B):
    """Dikdörtgenleri (en, boy metre) 256 px'lik kareye raflarla dizer: en büyük ölçek ve köşeler."""
    sira = sorted(range(len(B)), key=lambda i: -B[i][1]); s = 40.
    while True:
        x = y = 2.; raf = 0; yer = {}
        for i in sira:
            en, boy = B[i][0] * s + 4, B[i][1] * s + 4
            if x + en > 256: x = 2.; y += raf; raf = 0
            if x + en > 256 or y + boy > 251: break
            yer[i] = (x, y); x += en; raf = max(raf, boy)
        if len(yer) == len(B): return s, yer
        s *= .98
def _bagla(m, m1, T, O, dn):
    """Üçgensiz yol: açıklığı olan her uzak duvarı (aynı düzlemdeki bütün parçalarıyla) cephe dokusundaki bölgesine bağlar."""
    F = list(_dik(m, lambda k: not _tur(m1, T, k))); gr = []                # gr: [yüz kümesi, açıklıklar]
    yan = lambda a, b: a['part'] == b['part'] and a['mat'] == b['mat'] and _ayni(a, b, .03) and min(a['u1'], b['u1']) - max(a['u0'], b['u0']) > -.05 and min(a['z1'], b['z1']) - max(a['z0'], b['z0']) > -.05
    for o in O:
        if not o.get('duv'): continue
        for g in gr:
            if any(yan(o['duv'], f) for f in g[0]): g[1].append(o); break
        else:
            Y = [f for f in F if yan(o['duv'], f)]
            while (E := [f for f in F if f not in Y and any(yan(f, y) for y in Y)]): Y += E
            if Y: gr.append([Y, [o]])
    Z = {}
    for Y, L in gr: zs = [o['zem'] for o in L]; Z.setdefault(Y[0]['mat'] if Y[0]['mat'] in zs else max(sorted(set(zs)), key=zs.count), []).append((Y, L))
    for zem, GL in Z.items():
        B = [(max(f['u1'] for f in Y) - min(f['u0'] for f in Y), max(f['z1'] for f in Y) - min(f['z0'] for f in Y), min(f['u0'] for f in Y), min(f['z0'] for f in Y)) for Y, L in GL]
        s, yer = _yerles(B); plan = []; s = math.floor(s * 100) / 100
        for j, (Y, L) in enumerate(GL):
            en, boy, u0, z0 = B[j]; x, y = (round(e, 2) for e in yer[j]); t = Y[0]['t']; L = sorted(L, key=lambda o: (o['z0'], o['u0'])); ek = lambda o: max(o['z0'], z0) - z0
            b = max(Y, key=lambda f: (f['u1'] - f['u0']) * (f['z1'] - f['z0'])); Q, _, uv, _ = m.parts[b['part']][b['i']]; A = np.array([[q.dot(t) - u0, q.z - z0, 1] for q in Q]); K_ = np.linalg.lstsq(A, np.array([list(e[:2]) for e in uv], float), rcond=None)[0].T.ravel() if zem == b['mat'] else np.array([1, 0, u0, 0, 1, z0])
            plan.append([x, y, round(en, 3), round(boy, 3), [round(float(e), 3) for e in K_], [[round((o['u0'] + o['u1']) / 2 - u0, 3), round(ek(o), 3) if ek(o) > .12 else 0, round(o['u1'] - o['u0'], 3), round(min(o['z1'], z0 + boy - .03) - max(o['z0'], z0), 3), o['tur'], int(o['kapali']), int(o['k'] > 4)] for o in L]])
            for f in Y: Q, mat, uv, ton = m.parts[f['part']][f['i']]; m.parts[f['part']][f['i']] = (Q, 'sira-' + zem, [((x + (q.dot(t) - u0) * s) / 256, (y + (q.z - z0) * s) / 256) for q in Q], ton)
        over = m1.over.get(zem, (zem, {})); m.over['sira-' + zem] = ('uz-cephe', dict(zemin=over[0], zkw=json.dumps({a: b for a, b in over[1].items() if a not in ('rough', 'iki_yuz', 'carpan')}, sort_keys=True), donem=dn, plan=json.dumps(plan), olcek=s, sur=SUR))
    return sorted(Z), sum(len(Y) for Y, L in gr)

# ------------------------------------------------------------------ açıklıkları oku, sırala, yerleştir
def _n(Q):
    n = Vector((0, 0, 0))
    for a, b in zip(Q, list(Q[1:]) + [Q[0]]): n += Vector(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
    return n.normalized() if n.length > 1e-9 else None
def _dik(m, sec):
    """Düşey yüzler: (parça, sıra, malzeme, normal açısı, uzaklık, u0, u1, z0, z1, köşe sayısı)"""
    for part, F in m.parts.items():
        for i, (Q, mat, uv, ton) in enumerate(F):
            if not sec(mat): continue
            n = _n(Q)
            if n is None or abs(n.z) > .05: continue
            n = Vector((n.x, n.y, 0)).normalized(); t = Vector((-n.y, n.x, 0)); U = [p.dot(t) for p in Q]; Z = [p.z for p in Q]
            yield dict(part=part, i=i, mat=mat, n=n, t=t, d=sum(p.dot(n) for p in Q) / len(Q), u0=min(U), u1=max(U), z0=min(Z), z1=max(Z), k=len(Q), dz=sorted(Z)[-2])
def _tur(m, T, k): return T.get(k) or ('k' if m.over.get(k, (k,))[0].startswith(('k-', 'kapi')) and k != 'k-duz' else None)
def _ayni(a, b, pay): return a['n'].dot(b['n']) > .999 and abs(a['d'] - b['d']) < pay
def acikliklar(m1, T):
    """Orta düzeydeki açıklıklar; aynı açıklığın üçgen parçaları ve üst üste yüzleri birleştirilir."""
    O = []
    tur = lambda k: _tur(m1, T, k)
    for f in sorted(_dik(m1, tur), key=lambda f: -(f['u1'] - f['u0']) * (f['z1'] - f['z0'])):
        f['tur'] = tur(f['mat'])
        for o in O:
            if _ayni(o, f, .5) and f['u0'] < o['u1'] - .02 and f['u1'] > o['u0'] + .02 and f['z0'] < o['z1'] + .02 and f['z1'] > o['z0'] - .02:
                o['u0'], o['u1'], o['z0'], o['z1'] = min(o['u0'], f['u0']), max(o['u1'], f['u1']), min(o['z0'], f['z0']), max(o['z1'], f['z1']); o['k'] = max(o['k'], f['k'], 5 if f['k'] == 3 else 0); break
        else: O.append(f)
    for o in O:                                                     # tür ölçüden: geniş ve yere yakın olan göz, dar olan kapı (takma adlar kepenkle kapıyı aynı dokuya bağlayabilir)
        w, h = o['u1'] - o['u0'], o['z1'] - o['z0']; o['kapali'] = o['mat'] in ('pen-kapali', 'kepenk', 'k-duz') or o['tur'] == 'k'
        if o['mat'] in ('transenna', 'p-cam-4'): continue                # anıt pencereleri büyük de olsa penceredir
        if h > 1.7 and w > 1.55 or w * h > 3.2: o['tur'] = 'b'
        elif h > 1.65 and (o['tur'] != 'p' or o['z0'] < .4): o['tur'] = 'k'
        elif o['tur'] != 'p' and h < 1.4: o['tur'] = 'p'
    return [o for o in O if (o['u1'] - o['u0']) * (o['z1'] - o['z0']) > .1]
def _kume(L, anahtar, pay):
    L = sorted(L, key=anahtar); G = []
    for o in L:
        if G and abs(anahtar(o) - anahtar(G[-1][0])) < pay: G[-1].append(o)
        else: G.append([o])
    return G
def _bol(S):
    """u'ya göre sıralı açıklıkları eşit akslı dizilere böler."""
    if len(S) < 3: return [S]
    c = [(o['u0'] + o['u1']) / 2 for o in S]; p = (c[-1] - c[0]) / (len(S) - 1); sap = max(abs(x - c[0] - p * i) for i, x in enumerate(c))
    if sap < .30 * p: return [S]
    g = [b - a for a, b in zip(c, c[1:])]; i = int(np.argmax(g)) + 1; return _bol(S[:i]) + _bol(S[i:])
def uygula(kur, m, idd, sinir, seed=1, yaz=False):
    """m: kurulmuş uzak düzey. Şeritleri ekler, uzaktaki eski açıklık lekelerini kaldırır."""
    dn = donem(idd)
    if not dn: return
    from .model import M
    T = TUR[dn]; ST = SATIR[dn]; m1 = M(1, seed=seed); kur(m1); O = acikliklar(m1, T)
    if not O: return
    D2 = [f for f in _dik(m, lambda k: not _tur(m1, T, k) and not k.startswith('sira-')) if f['u1'] - f['u0'] > 1.2 and f['z1'] - f['z0'] > 1.]; D1 = list(_dik(m1, lambda k: not _tur(m1, T, k))); G = {}
    for o in O:
        cu, cz = (o['u0'] + o['u1']) / 2, (o['z0'] + o['z1']) / 2; W = [f for f in D2 if _ayni(o, f, .75) and f['u0'] - .05 < cu < f['u1'] + .05 and f['z0'] - .05 < cz < f['z1'] + .05]
        if not W: o['duv'] = None; continue
        f = max(W, key=lambda f: f['d']); zm = [g for g in D1 if _ayni(o, g, .3) and g['u0'] - .05 < cu < g['u1'] + .05 and g['z0'] - .3 < cz < g['z1'] + .3 and (g['mat'] in m1.over or g['mat'] in DK.K) and (g['u1'] - g['u0']) * (g['z1'] - g['z0']) > 3]
        o['duv'] = f; o['zem'] = max(zm, key=lambda g: (g['u1'] - g['u0']) * (g['z1'] - g['z0']))['mat'] if zm else f['mat']; G.setdefault((f['part'], f['i']), []).append(o)
    P = []                                                          # yerleştirilecek dörtgenler: (alan, duvar, açıklıklar, u sınırları)
    for L in G.values():
        for tur in ('p', 'bk'):
            for a in _kume([o for o in L if o['tur'] in tur], lambda o: o['z0'], .30):
                for b in [a] if tur == 'bk' else _kume(a, lambda o: o['z1'], .45):
                    D = [e for s in _bol(sorted(b, key=lambda o: o['u0'])) for e in ([s] if len(s) > 2 or len(s) == 2 and tur == 'p' else [[o] for o in s])]
                    for i, s in enumerate(D):
                        if tur == 'bk' and len(s) > 1 and (sum(o['tur'] == 'b' for o in s) < max(3, len(s) / 2) or sum(o['k'] > 4 for o in s) < len(s) / 2): D[i:i + 1] = [[o] for o in s]
                    for i, s in enumerate(D): P.append((sum((o['u1'] - o['u0']) * (o['z1'] - o['z0']) for o in s), s[0]['duv'], s, ((D[i - 1][-1]['u1'] + s[0]['u0']) / 2 if i else -1e9, (s[-1]['u1'] + D[i + 1][0]['u0']) / 2 if i + 1 < len(D) else 1e9)))
    if 'g' in ST:                                                   # aynı akslı üst katlar tek ızgara dörtgeni olur
        C = lambda s: (s[0]['u0'] + s[0]['u1']) / 2; R_ = lambda s: (s[-1]['u0'] + s[-1]['u1'] - s[0]['u0'] - s[0]['u1']) / 2 / (len(s) - 1); Z_ = lambda s: (s[0]['z0'] + s[0]['z1']) / 2; YP = []; kul = set()
        for i, q in enumerate(P):
            if i in kul: continue
            s = q[2]; K_ = [q]
            if len(s) > 2 and s[0]['tur'] == 'p' and .19 < (s[0]['u1'] - s[0]['u0']) / R_(s) < .38:
                for j, e in sorted(enumerate(P), key=lambda x: Z_(x[1][2])):
                    if j > i and j not in kul and e[1] is q[1] and len(e[2]) == len(s) and e[2][0]['tur'] == 'p' and abs(C(e[2]) - C(s)) < .2 and abs(R_(e[2]) - R_(s)) < .1:
                        H = Z_(e[2]) - Z_(K_[-1][2])
                        if len(K_) < 3 and .34 < (s[0]['z1'] - s[0]['z0']) / max(H, .1) < .56 and (len(K_) < 2 or abs(H - Z_(K_[1][2]) + Z_(K_[0][2])) < .2): K_.append(e); kul.add(j)
            YP.append((sum(e[0] for e in K_), q[1], s, q[3], [Z_(e[2]) for e in K_]) if len(K_) > 1 else (*q, None))
        P = YP
    else: P = [(*q, None) for q in P]
    BD = []                                                         # yakında başka malzemeli zemin kat bandı, uzakta tek malzemeli duvar
    for f in D2:
        for g in D1:
            A = (min(g['u1'], f['u1']) - max(g['u0'], f['u0'])) * (min(g['z1'], f['z1']) - max(g['z0'], f['z0']))
            if g['mat'] != f['mat'] and _ayni(f, g, .12) and g['z1'] - g['z0'] > 1.5 and g['u1'] - g['u0'] > .9 * (f['u1'] - f['u0']) and .15 * (f['u1'] - f['u0']) * (f['z1'] - f['z0']) < A < .8 * (f['u1'] - f['u0']) * (f['z1'] - f['z0']) and g['k'] < 6: BD.append((A * .5, f, g))
    # çatı ile duvar tepesi arasında açık kalmasın (uzak damın kalınlığı yoktur): duvarın üst köşeleri, üstündeki dam yüzünün o noktadaki kotuna çıkar
    DM = [(Q[0], n, min(p.x for p in Q) - .06, max(p.x for p in Q) + .06, min(p.y for p in Q) - .06, max(p.y for p in Q) + .06) for F in m.parts.values() for Q, mat, *_ in F if (n := _n(Q)) is not None and .3 < n.z]
    def dam_kotu(p): return min((z for q, n, a, b, c, e in DM if a < p.x < b and c < p.y < e and .004 < (z := q.z - ((p.x - q.x) * n.x + (p.y - q.y) * n.y) / n.z) - p.z < (.3 if n.z < .984 else .15)), default=p.z)
    for f in list(_dik(m, lambda k: not _tur(m1, T, k))):
        Q, mat, uv, ton = m.parts[f['part']][f['i']]; yk = [dam_kotu(p) - p.z if p.z > f['z0'] + .5 or p.z > 1.5 else 0 for p in Q]
        if any(yk): m.parts[f['part']][f['i']] = ([type(p)((p.x, p.y, p.z + e)) for p, e in zip(Q, yk)], mat, [(q[0], q[1] + e) for q, e in zip(uv, yk)], ton)
    des = lambda f: max(p.dot(f['n']) for F in m.parts.values() for Q, *_ in F for p in Q) - f['d']      # duvarın önünde başka kütle varsa (avlu içi, revak arkası) önemi azalır
    for f in D2: f['ic'] = .3 if des(f) > 2.5 else 1
    # eski lekeler: uzakta kalan açıklık malzemeli düşey yüzler
    sil = {}
    for f in _dik(m, lambda k: _tur(m1, T, k)):
        if any(o.get('duv') and _ayni(o, f, .75) and o['u0'] - .3 < (f['u0'] + f['u1']) / 2 < o['u1'] + .3 and f['z0'] < o['z1'] and f['z1'] > o['z0'] for o in O): sil.setdefault(f['part'], set()).add(f['i'])
    for p, I in sil.items():
        yeni = {}; F = []
        for i, q in enumerate(m.parts[p]):
            if i in I: continue
            if (p, i) in m.ozel: yeni[p, len(F)] = m.ozel[p, i]
            F.append(q)
        m.ozel = {k: v for k, v in m.ozel.items() if k[0] != p}; m.ozel.update(yeni); m.parts[p] = F
    if idd.startswith(CEPHE):
        zem, ny = _bagla(m, m1, T, O, dn)
        for mat in {q[1] for F in m.parts.values() for q in F}: ad, kw = m.over.get(mat, (mat, {})); m.over[mat] = (ad, {**kw, 'iki_yuz': True})      # uzakta saçak altı ve korkuluk içi yüzleri yoktur: çift yüzlü malzeme açık kenarı kapatır
        if yaz: print(f'{idd}: uzak {sum(len(q[0]) - 2 for F in m.parts.values() for q in F)}/{sinir}; cephe dokusu, açıklık {len(O)} (duvarsız {sum(not o["duv"] for o in O)}), yüz {ny}; silinen {sum(map(len, sil.values()))}; zemin', zem)
        return
    say = sum(len(q[0]) - 2 for F in m.parts.values() for q in F); hak = (sinir - say) // 2
    on = lambda f: f['n'].y < -.9                                   # ön cephe önce, sonra yanlar, en son arka
    onem = lambda a: -a[0] * a[1]['ic'] * (3 if on(a[1]) else .35 if a[1]['n'].y > .9 else 1); P += [(A, f, None, None, g) for A, f, g in BD]; P.sort(key=onem); at = P[max(hak, 0):]; P = P[:max(hak, 0)]; bos = hak - len(P)
    for q in sorted([q for q in P if q[2] and q[4] is None and 1 < len(q[2]) < 5 and q[2][0]['tur'] == 'p'], key=lambda q: len(q[2])):      # yer kaldıysa kısa diziler tek tek konur: duvarın kendi örgüsü kesilmez
        if bos >= len(q[2]) - 1: bos -= len(q[2]) - 1; P.remove(q); P += [(q[0], q[1], [o], q[3], None) for o in q[2]]
    for k, (al, f, s, sn, kat) in enumerate(P):
        n, t = f['n'], f['t']; mt = m._mat; part = m._part
        if s is None:
            g = kat; d = f['d'] + .025; m._mat = type(mt).Identity(4); m._part = f['part']; m.over.setdefault(g['mat'], m1.over.get(g['mat'], (g['mat'], {}))); Q = [(u, z) for u, z in ((f['u0'], max(g['z0'], f['z0'])), (f['u1'], max(g['z0'], f['z0'])), (f['u1'], g['z1']), (f['u0'], g['z1']))]
            m.poly([n * d + t * u + Vector((0, 0, z)) for u, z in Q], g['mat'], Q); m._mat = mt; m._part = part; continue
        o = s[0]; z0, z1 = min(q['z0'] for q in s), max(q['z1'] for q in s); w = sum(q['u1'] - q['u0'] for q in s) / len(s); z1 = max(q['z1'] for q in s if q['tur'] != 'k' or len(s) == 1); kem = sum(q['k'] > 4 for q in s) * 2 > len(s); zem = o['zem']; ad = 'sira-' + zem; over = m1.over.get(zem, (zem, {})); m.over[ad] = ('uz-pencere', dict(zemin=over[0], zkw=json.dumps({a: b for a, b in over[1].items() if a not in ('rough', 'iki_yuz', 'carpan')}, sort_keys=True), donem=dn, sur=SUR))
        if kat:
            lo, hi = ST['g']; H = (kat[-1] - kat[0]) / (len(kat) - 1); c = [(q['u0'] + q['u1']) / 2 for q in s]; p = (c[-1] - c[0]) / (len(s) - 1); z0, z1 = kat[0] - H / 2, min(kat[-1] + H / 2, f['z1']); u0, u1 = max(c[0] - p / 2, f['u0']), min(c[-1] + p / 2, f['u1']); faz = k % 4
            U = tuple(((u - c[0]) / p + .5 + faz) / 4 for u in (u0, u1)); V = (lo + .002, lo + (hi - lo) * (z1 - z0) / H / 3 - .002)
        elif len(s) == 1 and o['tur'] != 'p':
            lo, hi = ST['t']; q = TEK[('k' if o['kapali'] else 'b') + ('k' if kem else 'd')]; u0, u1 = o['u0'], o['u1']; U = (q / 4 + .004, (q + 1) / 4 - .004); V = (lo + .004, hi - .004)
        else:
            c = [(q['u0'] + q['u1']) / 2 for q in s]; p = (c[-1] - c[0]) / (len(s) - 1) if len(s) > 1 else None; faz = (round(z0 * 3) + k) % 4
            if o['tur'] == 'p':
                r = 'a' if kem else None; p = p or w / ORAN[2]; r = r or f'p{min(range(3), key=lambda i: abs(ORAN[i] - w / p))}'; lo, hi = ST[r]; e = (z1 - z0) * PAY / (1 - 2 * PAY); a0, a1 = z0 - e, z1 + e; V = (lo + .003, hi - .003)
                if len(s) == 1: kp = o['mat'] in ('kepenk', 'pen-kapali', 'k-duz'); faz = {'330': (3, 1), '1453': (0, 3), '340': (3, 2)}[dn][kp] if r != 'a' else 0
            else: lo, hi = ST['b']; faz = next(((2 - i) % 4 for i, q in enumerate(s) if q['tur'] == 'b' and q['kapali']), 3 if len(s) < 4 else faz); a0, a1 = z0, z0 + (z1 - z0) / .92; V = (lo + .003, hi - .003)
            if len(s) == 1:                                         # tek pencere: dokudan yalnız pencerenin kendisi kesilir
                en = ARK_A * (1.2 if RENK[dn]['soz'] else 1) if r == 'a' else ORAN[int(r[1])]; pu = (1.2 if RENK[dn]['soz'] else 1) if r == 'a' else 1; e = (z1 - z0) * .06 * (r == 'a'); u0, u1 = c[0] - w / 2 * pu, c[0] + w / 2 * pu
                U = ((faz + .5 - en / 2) / 4, (faz + .5 + en / 2) / 4); V = (lo + (hi - lo) * (PAY + .01), lo + (hi - lo) * (1 - PAY + (.8 * .08 if r == 'a' else -.01))); z1 += e; p = None
            else: z0, z1 = a0, min(a1, f['z1']); u0, u1 = max(c[0] - p / 2, f['u0'], sn[0]), min(c[-1] + p / 2, f['u1'], sn[1])
            if p: U = tuple(((u - c[0]) / p + .5 + faz) / 4 for u in (u0, u1))
        d = f['d'] + .05; R = lambda u, z: n * d + t * u + Vector((0, 0, z)); m._mat = type(mt).Identity(4); m._part = f['part']
        m.poly([R(u0, z0), R(u1, z0), R(u1, z1), R(u0, z1)], ad, [(U[0], V[0]), (U[1], V[0]), (U[1], V[1]), (U[0], V[1])]); m._mat = mt; m._part = part
    if yaz: print(f'{idd}: uzak {say}+{2 * len(P)}/{sinir}; açıklık {len(O)} (duvarsız {sum(not o["duv"] for o in O)}), dizi {sum(len(s) > 1 for _, _, s, *_ in P if s)}, tek {sum(len(s) == 1 for _, _, s, *_ in P if s)}, bant {sum(q[2] is None for q in P)}, sığmayan {len(at)}; silinen {sum(map(len, sil.values()))}; zemin', sorted({s[0]['zem'] for _, _, s, *_ in P if s}))
