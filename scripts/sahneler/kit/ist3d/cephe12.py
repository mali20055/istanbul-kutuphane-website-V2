"""ist3d.cephe12: V12 evinin uzak düzeyi tek dokuya pişer (190 m ve uçuş).
Uzak ağın her düz yüzü (duvar, dam, çıkma) bir pafta olur; yakın GLB o yüze dik bakılarak ışıksız çizilir ve 256 px'lik tek atlasa konur. Pencere, kapı, kepenk, kuşak ve dükkân ağzı yakındakiyle
aynı yerde, aynı sayıda durur; üçgen yalnız kütleye harcanır, model tek malzeme ve tek çizim çağrısıdır (motor çok malzemeli uzak modelin dokusunu 64 px'e indirir, tek malzemeliyi olduğu gibi çizer).
Damın ortalama rengi eski uzak damınkinde kalır (dam_esitle ölçüsü). Duvar dipleri KOT'a etekle iner.
python -m ist3d.cephe12 X-yakin.glb ...  → yanındaki X-uzak.glb yeniden yazılır (uzak GLB pişmemiş hâlde olmalı)."""
import io, json, math, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image
from . import esitle as T
BOY = 256; KOT = -2.2; SS = 4
lin = lambda a: np.where(a <= .04045, a / 12.92, ((np.maximum(a, 0) + .055) / 1.055) ** 2.4); ekr = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-9) ** (1 / 2.4) - .055)
_G = {}; KOYU = lin(np.array([0x3A, 0x30, 0x27]) / 255)
def _gl():
    if not _G:
        import moderngl as g
        c = g.create_standalone_context(backend='egl'); c.enable(g.DEPTH_TEST); c.front_face = 'ccw'
        p = c.program(vertex_shader='''#version 330
in vec3 p;in vec2 uv;in vec3 ton;uniform mat4 VP;uniform vec4 duz;out vec2 U;out vec3 C;out float d;out float y;void main(){U=uv;C=ton;d=dot(p,duz.xyz)-duz.w;y=p.y;gl_Position=VP*vec4(p,1);}''', fragment_shader='''#version 330
in vec2 U;in vec3 C;in float d;in float y;uniform sampler2D tx;uniform vec3 carp;uniform vec3 ort;uniform float kes,sade;uniform vec2 sinir;out vec4 o;
void main(){vec4 t=texture(tx,U);if(kes>0.&&t.a<kes)discard;if(d>sinir.x&&y>sinir.y)discard;vec3 c=mix(t.rgb,ort,sade)*carp*C;float g=-d;c*=mix(1.,.60,smoothstep(.10,.90,g));o=vec4(c,1);}''')
        _G.update(g=g, c=c, p=p)
    return _G['g'], _G['c'], _G['p']
def _resim(j, B, i):
    v = j['bufferViews'][j['images'][j['textures'][i]['source']]['bufferView']]; o = v.get('byteOffset', 0); return Image.open(io.BytesIO(B[o:o + v['byteLength']])).convert('RGBA')
def _parca(j, B):
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        t = np.array(nd.get('translation', (0, 0, 0)), float)
        for p in j['meshes'][nd['mesh']]['primitives']:
            a = p['attributes']; P = T.dizi(j, B, a['POSITION']) + t; I = T.dizi(j, B, p['indices']).astype(int).ravel(); n = len(P)
            yield j['materials'][p['material']], P[I], (T.dizi(j, B, a['TEXCOORD_0']) if 'TEXCOORD_0' in a else np.zeros((n, 2)))[I], (T.dizi(j, B, a['COLOR_0'])[:, :3] if 'COLOR_0' in a else np.ones((n, 3)))[I]
def _yakin(yol):
    """Yakın modeli GPU'ya koyar; doku doğrusal ortalamayla küçülsün diye mip kullanılır."""
    g, c, p = _gl(); j, B = T.ac(yol); L = []; tex = {}
    for m, P, U, C in _parca(j, B):
        q = m.get('pbrMetallicRoughness', {}); k = q.get('baseColorTexture', {}).get('index'); ad = ''
        if k is not None and k not in tex:
            im = _resim(j, B, k); a = np.asarray(im, float) / 255; a[..., :3] = lin(a[..., :3]); t = c.texture(im.size, 4, a.astype('f2').tobytes(), dtype='f2'); t.build_mipmaps(); t.anisotropy = 8; w = a[..., 3:] + 1e-3; tex[k] = (t, (a[..., :3] * w).sum((0, 1)) / w.sum())
        if k is None:
            k = -1
            if k not in tex: tex[k] = (c.texture((1, 1), 4, np.ones(4, 'f2').tobytes(), dtype='f2'), np.ones(3))
        else: ad = j['images'][j['textures'][k]['source']].get('name', '')
        vb = c.buffer(np.hstack([P, U, C]).astype('f4').tobytes()); L.append((c.vertex_array(p, [(vb, '3f 2f 3f', 'p', 'uv', 'ton')]), tex[k], T.carpan(m)[:3], m.get('alphaCutoff', .5) if m.get('alphaMode') in ('MASK', 'BLEND') else 0., m.get('doubleSided', False), .35 if 'almasik' in ad else 0.))
    return L, tex
def _uzak(yol):
    """Uzak GLB → üçgenler (köşe, malzeme, ortalama renk)."""
    j, B = T.ac(yol); Q, M, R = [], [], []; dk = {}
    for m, P, U, C in _parca(j, B):
        q = m.get('pbrMetallicRoughness', {}); k = q.get('baseColorTexture', {}).get('index'); f = T.carpan(m)[:3]
        if k is not None:
            if k not in dk: a = np.asarray(_resim(j, B, k).resize((64, 64), Image.BOX), float) / 255; dk[k] = lin(a[..., :3]).mean((0, 1))
            f = f * dk[k]
        for i in range(0, len(P), 3): Q.append(P[i:i + 3]); M.append(m['name']); R.append(f * C[i:i + 3].mean(0))
    return j, np.array(Q), M, np.array(R)
def paftalar(Q, M):
    """Üçgenleri düz, bitişik yüzlere toplar; duvarın önüne yapışık levhaları (eski pencere, kaide şeridi) atar."""
    N = np.cross(Q[:, 1] - Q[:, 0], Q[:, 2] - Q[:, 0]); A = np.linalg.norm(N, axis=1) / 2; ok = A > 1e-6; ix = np.where(ok)[0]; N = N / np.maximum(2 * A[:, None], 1e-12); D = (N * Q[:, 0]).sum(1); up = {i: i for i in ix}
    def kok(i):
        while up[i] != i: i = up[i] = up[up[i]]
        return i
    kose = {}
    for i in ix:
        for v in Q[i]: kose.setdefault(tuple(np.round(v, 2)), []).append(i)
    for L in kose.values():
        for a in range(len(L)):
            for b in L[a + 1:]:
                if N[L[a]] @ N[b] > .9995 and abs(D[L[a]] - D[b]) < .02 and (M[L[a]] == 'kiremit') == (M[b] == 'kiremit'): up[kok(L[a])] = kok(b)
    G = {}
    for i in ix: G.setdefault(kok(i), []).append(i)
    S = []
    for L in G.values():
        n = (N[L] * A[L][:, None]).sum(0); n /= np.linalg.norm(n); P = Q[L].reshape(-1, 3)
        if abs(n[1]) < .97: t = np.array([-n[2], 0, n[0]]) * -1; t /= np.linalg.norm(t); t = -t if np.cross(t, np.cross(n, t)) @ n < 0 else t; b = np.cross(n, t)
        else:
            e = max(((P[k + 1] - P[k] if k % 3 < 2 else P[k - 2] - P[k]) for k in range(len(P))), key=np.linalg.norm); t = e - n * (e @ n); t /= np.linalg.norm(t); b = np.cross(n, t)
        u, v = P @ t, P @ b; S.append(dict(L=L, n=n, t=t, b=b, d=float(np.mean(P @ n)), k=(u.min(), v.min(), u.max(), v.max()), A=A[L].sum(), kir=sum(A[i] for i in L if M[i] == 'kiremit') > .5 * A[L].sum()))
    at = set()
    for i, s in enumerate(S):
        P = Q[s['L']].reshape(-1, 3)
        for q in S:
            if q is s or q['A'] <= s['A'] or q['n'] @ s['n'] < .99 or q['kir'] != s['kir']: continue
            f = P @ q['n'] - q['d']; u, v = P @ q['t'], P @ q['b']; a = q['k']
            if f.min() > .003 and f.mean() < .13 and u.min() > a[0] - .1 and u.max() < a[2] + .1 and v.min() > a[1] - .3 and v.max() < a[3] + .1: at.add(i); break
    return [s for i, s in enumerate(S) if i not in at]
def yerlestir(S, boy=BOY):
    """Ufuk çizgisi yerleşimi: en büyük tek ölçek (px/m) ikili aramayla. Dikey dar paftalar yatırılır."""
    def dene(o):
        K = []
        for i, s in enumerate(S):
            w, h = (max(2, math.ceil(x * o * s['ag'])) for x in (s['k'][2] - s['k'][0], s['k'][3] - s['k'][1])); y = h > w * 1.2 and h > 20
            K.append((i, h if y else w, w if y else h, y))
        K.sort(key=lambda k: (-k[2], -k[1])); G = [(0, 0, boy)]; out = {}                               # G: ufuk çizgisi (x, y, en)
        for i, w, h, y in K:
            en = None; W, H = w + 2, h + 2
            for a, (x, _, _) in enumerate(G):
                if x + W > boy: break
                z = 0; k = a; r = W
                while r > 0: z = max(z, G[k][1]); r -= G[k][2]; k += 1
                if z + H <= boy and (en is None or z + H < en[0]): en = (z + H, x, z)
            if en is None: return None
            _, x, z = en; out[i] = (x + 1, z + 1, w, h, y); N = []
            for gx, gy, gw in G:
                if gx + gw <= x or gx >= x + W: N.append((gx, gy, gw)); continue
                if gx < x: N.append((gx, gy, x - gx))
                if gx + gw > x + W: N.append((x + W, gy, gx + gw - x - W))
            G = sorted(N + [(x, z + H, W)])
        return out
    lo, hi, en = .5, 60., None
    for _ in range(22):
        o = (lo + hi) / 2; r = dene(o)
        if r: en, lo = (r, o), o
        else: hi = o
    return en
def _doldur(a, m):
    """Boş pikselleri komşusundan doldurur."""
    a = a.copy(); m = m.copy()
    if not m.any(): return a, m
    while not m.all():
        s = np.zeros_like(a); k = np.zeros(m.shape)
        for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)):
            q = np.roll(m, d, ax); w = np.roll(a, d, ax)
            if d == 1: (q[0] if ax == 0 else q[:, 0])[...] = False
            else: (q[-1] if ax == 0 else q[:, -1])[...] = False
            s += w * q[..., None]; k += q
        y = ~m & (k > 0); a[y] = s[y] / k[y][:, None]; m |= y
    return a, m
def pisir(yakin, uzak=None, butce=90, kubbe=False):
    """kubbe: eğik, kiremit olmayan küçük yüzler kubbecik sayılır; hepsi atlasta tek düz renkli köşeyi paylaşır ve yuvarlak normal alır."""
    yakin = str(yakin); uzak = str(uzak or yakin.replace('-yakin.glb', '-uzak.glb')); g, c, p = _gl(); j, Q, M, R = _uzak(uzak)
    if any(m == 'cephe12' for m in M): return None
    def taban(Q):                                                               # avlu tabanı ve seki üstü üçgenleri
        nq = np.cross(Q[:, 1] - Q[:, 0], Q[:, 2] - Q[:, 0]); aq = np.linalg.norm(nq, axis=1); return (nq[:, 1] > .95 * aq) & (aq > 4) & (Q[:, :, 1].min(1) > -.1) & (Q[:, :, 1].max(1) < .45), aq / 2
    ort_ = yakin.replace('-yakin.glb', '-orta.glb')
    if ort_ != yakin and len(Q):                                                # orta düzeyde geniş avlu tabanı var, uzakta yoksa oradan alınır
        _, Qo, Mo, Ro = _uzak(ort_); y, a = taban(Qo); y0, a0 = taban(Q)
        if a[y].sum() > 15 and a0[y0].sum() < .5 * a[y].sum() and len(Q) + y.sum() <= butce - 8: Q = np.concatenate([Q, Qo[y]]); M += [m for m, k in zip(Mo, y) if k]; R = np.concatenate([R, Ro[y]])
    KB = None
    if kubbe:
        nq = np.cross(Q[:, 1] - Q[:, 0], Q[:, 2] - Q[:, 0]); aq = np.linalg.norm(nq, axis=1); ny = nq[:, 1] / np.maximum(aq, 1e-9); y = (ny > .15) & (Q[:, :, 1].min(1) > 3) & np.array([m == 'kubbe' for m in M]); KB = Q[y], np.average(R[y], axis=0, weights=aq[y]) if y.any() else None; Q, R = Q[~y], R[~y]; M = [m for m, k in zip(M, y) if not k]; butce -= int(y.sum())
    S = paftalar(Q, M); n = sum(len(s['L']) for s in S); tepe = Q[:, :, 1].max() - .5
    for s in sorted(S, key=lambda s: (Q[s['L']][:, :, 1].max() > tepe or s['n'][1] > .97 and s['d'] < .5 and s['A'] > 25, s['A'])):                                                          # bütçe: en küçük yüzler gider; tepedeki baca ve geniş avlu tabanı bütün kalır
        if n <= butce - 8: break
        n -= len(s['L']); S = [q for q in S if q is not s]
    orta = Q.reshape(-1, 3); on = orta[:, 2].max()
    for s in S:
        s['duvar'] = abs(s['n'][1]) < .35
        if s['duvar']: k = s['k']; s['k'] = (k[0], max(k[1], -.12) if k[3] > .3 else k[1], k[2], k[3])      # gömülü pay atlasta yer tutmaz
        s['ag'] = .5 if s['n'][1] > .97 and s['d'] < .5 else 1.35 if s['n'][2] > .8 else .85 if s['n'][1] > .3 else .9 if abs(s['n'][0]) > .8 else .75 if s['n'][2] < -.8 else .4 if s['n'][1] < -.3 else 1.
    Y, olcek = yerlestir(S); L, tex = _yakin(yakin); atlas = np.zeros((BOY, BOY, 3)); dolu = np.zeros((BOY, BOY), bool); H = orta[:, 1].max()
    for i, s in enumerate(S):
        x, y, w, h, don = Y[i]; W_, H_ = (h, w) if don else (w, h); k = s['k']; du, dv = max(k[2] - k[0], .02), max(k[3] - k[1], .02); a, b = (1.5, 4.) if s['duvar'] else (.10, 1.) if s['n'][1] > .97 and s['d'] < .5 else (.5, 3.)      # avlu zemini: üstünde duran yalak ve küp dokuya girmez
        V = np.eye(4); V[0, :3] = s['t'] * 2 / du; V[0, 3] = -(k[0] + k[2]) / du; V[1, :3] = s['b'] * 2 / dv; V[1, 3] = -(k[1] + k[3]) / dv; V[2, :3] = -s['n'] * 2 / (a + b); V[2, 3] = (s['d'] + (a - b) / 2) * 2 / (a + b)
        fb = c.framebuffer([c.texture((W_ * SS, H_ * SS), 4, dtype='f2')], c.depth_renderbuffer((W_ * SS, H_ * SS))); fb.use(); fb.clear(0, 0, 0, 0)
        p['VP'].write(V.T.astype('f4').tobytes()); p['duz'].value = (*[float(q) for q in s['n']], float(s['d'])); top = float((s['b'] * k[3])[1] + s['n'][1] * s['d']); p['sinir'].value = (.32, top - .85 if s['duvar'] else 99.)
        for va, (t, ort), carp, kes, iki, sd in L:
            t.use(0); p['tx'].value = 0; p['carp'].value = tuple(float(q) for q in carp); p['ort'].value = tuple(float(q) for q in ort); p['kes'].value = float(kes); p['sade'].value = sd; c.disable(g.CULL_FACE) if iki else c.enable(g.CULL_FACE); va.render()
        d = np.frombuffer(fb.color_attachments[0].read(), 'f2').reshape(H_ * SS, W_ * SS, 4).astype(float); fb.color_attachments[0].release(); fb.depth_attachment.release(); fb.release()
        d = d.reshape(H_, SS, W_, SS, 4).sum((1, 3)); m = d[..., 3] > SS * SS * .3; d = d[..., :3] / np.maximum(d[..., 3:], 1e-6)
        eski = np.average(R[s['L']], axis=0, weights=np.linalg.norm(np.cross(Q[s['L']][:, 1] - Q[s['L']][:, 0], Q[s['L']][:, 2] - Q[s['L']][:, 0]), axis=1))
        if m.mean() < .12: d[:] = eski; m[:] = True                                                     # yakında karşılığı yok (kapalı iç yüz): eski düz renk
        elif s['kir']: d = d * np.clip(eski / np.maximum(d[m].mean(0), 1e-4), .5, 1.8)
        if s['duvar'] and m.any(): bos = ~m & (np.cumsum(m[::-1], 0)[::-1] > 1); d[bos] = KOYU; m = m | bos      # üstünde duvar ya da saçak olan boşluk derin geçittir: komşu duvarla kapanmaz, loş kalır
        d, _ = _doldur(d, m); d = np.clip(d, 0, 1)
        if don: d = d.transpose(1, 0, 2)
        pd = np.pad(d, ((1, 1), (1, 1), (0, 0)), 'edge'); atlas[y - 1:y + h + 1, x - 1:x + w + 1] = pd; dolu[y - 1:y + h + 1, x - 1:x + w + 1] = True
    for va, *_ in L: va.release()
    for t, _ in tex.values(): t.release()
    atlas[~dolu] = atlas[dolu].mean(0) if dolu.any() else .5
    if KB and KB[1] is not None:                                                                       # kubbe rengi: atlasın boş bir köşesi
        bos = [(a, b) for a in range(BOY - 6, -1, -2) for b in range(BOY - 6, -1, -2) if not dolu[a:a + 6, b:b + 6].any()]; ky, kx = bos[0]; atlas[ky:ky + 6, kx:kx + 6] = KB[1]
    P_, N_, U_, I_, etek = [], [], [], [], []
    for i, s in enumerate(S):
        x, y, w, h, don = Y[i]; k = s['k']; du, dv = max(k[2] - k[0], .02), max(k[3] - k[1], .02); yer = {}
        def kos(v, alt=False):
            q = v.copy(); u, z = (v @ s['t'] - k[0]) / du, (v @ s['b'] - k[1]) / dv; u, z = min(max(u, 0), 1), min(max(z, 0), 1)
            if alt: q[1] = KOT; z = 0
            a = (*np.round(q, 4), alt)
            if a not in yer:
                yer[a] = len(P_); P_.append(q); N_.append(s['n']); px, py = (z * h * 0 + (z * w), u * h) if don else (u * w, z * h); U_.append(((x + min(max(px, .5), w - .5)) / BOY, (y + min(max(py, .5), h - .5)) / BOY))
            return yer[a]
        ken = {}
        for t in s['L']:
            q = [kos(v) for v in Q[t]]; I_ += q
            for a in range(3): e = (q[a], q[(a + 1) % 3]); ken[e] = (Q[t][a], Q[t][(a + 1) % 3])
        if s['duvar'] and abs(s['n'][1]) < .2:
            for (a, b), (va, vb) in ken.items():
                if (b, a) in ken or max(va[1], vb[1]) > .06 or np.linalg.norm((va - vb)[[0, 2]]) < .3: continue
                o = (va + vb) / 2; dis = min(abs(o[q] - f(orta[:, q])) for q in (0, 2) for f in (np.min, np.max)); etek.append((round(dis * 2), -np.linalg.norm(va - vb), a, kos(va, True), kos(vb, True), b))
    for *_, a, A_, B_, b in sorted(etek)[:max(0, (butce - len(I_) // 3) // 2)]: I_ += [a, A_, B_, a, B_, b]      # önce dış yüzlerin eteği
    if KB and KB[1] is not None:
        kn = {}
        for t in KB[0]:
            c_ = np.cross(t[1] - t[0], t[2] - t[0])
            for v in t: kn[tuple(np.round(v, 2))] = kn.get(tuple(np.round(v, 2)), 0) + c_
        ki = {}
        for t in KB[0]:
            for v in t:
                a = tuple(np.round(v, 2))
                if a not in ki: ki[a] = len(P_); P_.append(v); q = kn[a] / np.linalg.norm(kn[a]); N_.append(q); U_.append(((kx + 3) / BOY, (ky + 3) / BOY))
                I_.append(ki[a])
    P_, N_, U_, I_ = np.array(P_, '<f4'), np.array(N_, '<f4'), np.array(U_, '<f4'), np.array(I_, '<u2'); im = Image.fromarray((np.clip(ekr(atlas), 0, 1) * 255 + .5).astype('u1')); f = io.BytesIO(); im.save(f, 'JPEG', quality=93, subsampling=0)
    ad = Path(uzak).stem; C_ = np.full((len(P_), 4), 65535, '<u2'); B = b''; V = []; Ac = []
    def ekle(b, **k):
        nonlocal B
        B += b'\0' * (-len(B) % 4); V.append(dict(buffer=0, byteOffset=len(B), byteLength=len(b), **k)); B += b; return len(V) - 1
    for a, tip, ct, hed in ((P_, 'VEC3', 5126, 34962), (N_, 'VEC3', 5126, 34962), (U_, 'VEC2', 5126, 34962), (C_, 'VEC4', 5123, 34962), (I_, 'SCALAR', 5123, 34963)):
        Ac.append(dict(bufferView=ekle(a.tobytes(), target=hed), componentType=ct, count=len(a), type=tip, **(dict(normalized=True) if a is C_ else {}), **(dict(min=[float(q) for q in P_.min(0)], max=[float(q) for q in P_.max(0)]) if a is P_ else {})))
    v = ekle(f.getvalue()); y = dict(asset=j['asset'], scene=0, scenes=[{**j['scenes'][0], 'nodes': [0]}], nodes=[dict(mesh=0, name='govde')], meshes=[dict(name='govde', primitives=[dict(attributes=dict(POSITION=0, NORMAL=1, TEXCOORD_0=2, COLOR_0=3), indices=4, material=0)])],
        materials=[dict(name='cephe12', pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=.95), doubleSided=True)], textures=[dict(sampler=0, source=0)], samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)], images=[dict(bufferView=v, mimeType='image/jpeg', name=f'cephe12-{ad}-r{BOY}')], accessors=Ac, bufferViews=V, buffers=[dict(byteLength=len(B) + (-len(B) % 4))])
    T.yaz(uzak, y, B); return dict(ucgen=len(I_) // 3, pafta=len(S), px_m=round(olcek, 1))
if __name__ == '__main__':
    for f in sys.argv[1:]: print(Path(f).stem, pisir(f))
