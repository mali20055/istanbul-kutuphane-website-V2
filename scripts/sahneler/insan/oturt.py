"""Ayakta giysiden oturan giysi: gövde ve kollar oturuşa bükülür, belden aşağısı kumaş çözümüyle yeniden serilir.

  python oturt.py <yeni ad: o-softa> <ayakta: g-softa> [bagdas|sandalye|buk] [--yalniz-birlestir]   → son/<yeni>.npz, .json ve doku/<yeni>-*.ayr.png
  python melez.py yayinla <yeni>  →  node lod.mjs <yeni>       (isaret/<yeni>.json: {"sinif","kaynak","tur":"oturan","kol","oturus","oturak"})

Etek: giysinin belden aşağı dış yüzü silindir ızgaraya serilir (rengi, normali, bölgesi özgün kumaştan), etek ucuna doğru genişletilir,
bacaklar katlanırken Blender kumaş çözücüsüyle gövdenin üstüne düşer, sonra zemin yükselir ve ucu yere yayılır. Ayak ve baldır altta kalır."""
import json
import sys
import time

import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Rot, Slerp

import boya
from ag import ARA, birim, isaretler, kaynakla, lab, ornekle, sadele
from melez import bnormal
from pisir import cati, turev
from uydur import AD, NO, UST, Beden, lbs, rot
from oturan import q4

UZAN = 0.055  # etek, kesim çizgisinin bu kadar üstünde ve kaftanın içinde başlar: arada açıklık kalmaz
rx = lambda a: Rot.from_euler('x', a, degrees=True).as_matrix()
AYAR = dict(
    # bel: kesim yüksekliği, en: etek ucunda genişletme, kat: [açı, boy] ızgarası
    bagdas=dict(bel=0.965, en=0.42, kat=(112, 50), leg=0.118, diz=(0.285, 0.035, 0.30), bilek=(-0.03, 0.075, 0.30), geri=(0.02, 0.0, -0.10), sirt=(-9, 0, 7, 12, 10, 4), el=(0.30, 0.255, 0.235), elYon=(-0.42, -0.30, 0.8, -0.8, 0.1, -0.4), zemin=0.0),
    sandalye=dict(bel=0.965, en=0.16, kat=(112, 50), leg=0.0, diz=(0.075, 0.02, 0.41), bilek=(0.02, -0.42, 0.02), geri=(0, 0, 0), sirt=(-4, 0, 4, 7, 6, 3), el=(0.185, 0.0, 0.0), elYon=(-0.15, -0.30, 1, -1, 0.12, -0.25), zemin=0.0),
)


def zincir(J, M, kok):
    Q = J.copy()
    Q[0] = kok
    for b in range(1, 32):
        Q[b] = Q[UST[b]] + M[UST[b]] @ (J[b] - J[UST[b]])
    return Q


def uzuv(J, a, h, kutup, Q):
    """İki kemik: uç h'ye; (dirsek, uç) yerleri."""
    l1, l2 = np.linalg.norm(J[a + 1] - J[a]), np.linalg.norm(J[a + 2] - J[a + 1])
    u = h - Q[a]
    d = min(np.linalg.norm(u), (l1 + l2) * 0.995)
    u = birim(u)
    n = birim(kutup - (kutup @ u) * u)
    c = np.clip((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)
    return Q[a] + u * l1 * c + n * l1 * np.sqrt(1 - c * c), Q[a] + u * d


def durus(B, tur, oturak):
    """Sınıfın kendi kemik boylarıyla oturuş: M (saf dönüş), Q (eklem yerleri)."""
    A, J = AYAR[tur], B.J
    M = np.tile(np.eye(3), (32, 1, 1))
    for k, a in zip(('pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head'), A['sirt']):
        M[NO[k]] = rx(a)
    for b in range(22):
        if AD[b][-2:] in ('_l', '_r'):
            M[b] = M[NO['spine_03']] if AD[b][:5] in ('clavi', 'upper', 'lower', 'hand_') else np.eye(3)
    kalca = (J[NO['thigh_l']] + J[NO['thigh_r']]) / 2
    y0 = oturak + A['leg'] if tur == 'bagdas' else oturak + 0.085
    kok = np.array([0, y0, 0.0]) - M[0] @ (kalca - J[0]) + [0, 0, A['geri'][2]]
    Q = zincir(J, M, kok)
    for y, s in (('l', 1), ('r', -1)):
        t, c, f, p = (NO[k + y] for k in ('thigh_', 'calf_', 'foot_', 'ball_'))
        l1, l2 = np.linalg.norm(J[c] - J[t]), np.linalg.norm(J[f] - J[c])
        Q[c] = Q[t] + birim(np.array(A['diz']) * [s, 1, 1]) * l1
        b = np.array(A['bilek']) * [s, 1, 1]
        if tur == 'bagdas':
            b = np.array([b[0], oturak + b[1], Q[t][2] + b[2] - (0.10 if y == 'r' else 0.0)])
        else:
            b = Q[c] + b
        Q[f] = Q[c] + birim(b - Q[c]) * l2
        M[t] = rot(J[c] - J[t], Q[c] - Q[t])
        M[c] = rot(M[t] @ (J[f] - J[c]), Q[f] - Q[c]) @ M[t]
        M[f] = M[p] = M[c] @ rx(35) if tur == 'bagdas' else np.eye(3)
        Q[p] = Q[f] + M[f] @ (J[p] - J[f])
        u, l, h, kp = (NO[k + y] for k in ('upperarm_', 'lowerarm_', 'hand_', 'clavicle_'))
        hed = np.array(A['el']) * [s, 1, 1] + [0, oturak, 0]
        if tur != 'bagdas':  # el uyluğun üstünde, dizin gerisinde
            hed = Q[c] * 0.72 + Q[t] * 0.28 + [0, 0.115, 0]
        E, H = uzuv(J, u, hed, np.array([s * 0.75, -0.55, -0.6]), Q)
        M[u] = rot(J[l] - J[u], E - Q[u])
        kut0, kut1 = np.cross(J[l] - J[u], J[h] - J[l]), np.cross(E - Q[u], H - E)
        cer = lambda a, n: np.stack([birim(a), birim(n), np.cross(birim(a), birim(n))], 1)
        M[u] = cer(E - Q[u], kut1) @ cer(J[l] - J[u], kut0).T
        M[l] = cer(H - E, kut1) @ cer(J[h] - J[l], kut0).T
        Q[l], Q[h] = E, H
        bg = lambda k: B.J53[B.B53.index(f'{k}_{y}')]
        a_, b_ = birim(bg('middle_01') - J[h]), bg('index_01') - bg('pinky_01')
        cz = lambda a, b: np.stack([a, birim(b - (b @ a) * a), np.cross(a, birim(b - (b @ a) * a))], 1)
        e = np.array(A['elYon'], float) * [s, 1, 1, s, 1, 1]
        M[h] = cz(birim(e[:3]), e[3:]) @ cz(a_, b_).T
        # bilek burulmasının yarısı ön kola
        ax = birim(J[h] - J[l])
        r = Rot.from_matrix(M[l].T @ M[h]).as_quat()
        M[l] = M[l] @ Rot.from_rotvec(ax * np.arctan2(r[:3] @ ax, r[3])).as_matrix()
    for b in range(22, 32):
        u = NO['spine_03'] if b > 29 else 0
        M[b], Q[b] = M[u], Q[u] + M[u] @ (J[b] - J[u])
    return M, Q


def kabuk(z, W, A, alt, en_boy=(4096, 2048)):
    """Belden aşağı dış yüz: silindir ızgarada yarıçap, her pikselin özgün üçgeni ve ağırlığı."""
    P, T = z['P'], z['T']
    kol = W[:, 6:14].sum(1)
    c = P[T].mean(1)
    k = (c[:, 1] < A['bel'] + 0.09) & (c[:, 1] > alt - 0.03) & (kol[T].mean(1) < 0.25) & (np.abs(c[:, 0]) < 0.45) & ~z['ten']
    F = T[k]
    no0 = np.where(k)[0]
    e = P[F].reshape(-1, 3)
    z0 = (np.quantile(e[:, 2], 0.02) + np.quantile(e[:, 2], 0.98)) / 2
    w, h = en_boy[0] // 4, en_boy[1] // 4
    th = np.arctan2(P[:, 0], P[:, 2] - z0) / (2 * np.pi) + 0.5  # 0.5 = ön
    r = np.hypot(P[:, 0], P[:, 2] - z0)
    boyv = A['bel'] + UZAN - alt
    uv = np.stack([th, (A['bel'] + UZAN - P[:, 1]) / boyv], 1)[F]
    d = uv[:, :, 0].max(1) - uv[:, :, 0].min(1) > 0.5
    uv[d, :, 0] += uv[d, :, 0] < 0.5
    ek = uv[uv[:, :, 0].max(1) > 1] - [1, 0]
    F, no0 = np.concatenate([F, F[uv[:, :, 0].max(1) > 1]]), np.concatenate([no0, no0[uv[:, :, 0].max(1) > 1]])
    uv = np.concatenate([uv, ek])
    q = uv * [w, h] - 0.5
    lo, hi = np.maximum(np.floor(q.min(1)).astype(int), 0), np.minimum(np.ceil(q.max(1)).astype(int), [w - 1, h - 1])
    bw, bh = np.maximum(hi - lo + 1, 0).T
    say = bw * bh
    t = np.repeat(np.arange(len(F)), say)
    i = np.arange(len(t)) - np.repeat(np.cumsum(say) - say, say)
    x, y = lo[t, 0] + i % np.maximum(bw[t], 1), lo[t, 1] + i // np.maximum(bw[t], 1)
    a, b, c_ = q[t, 0], q[t, 1], q[t, 2]
    D = (b[:, 1] - c_[:, 1]) * (a[:, 0] - c_[:, 0]) + (c_[:, 0] - b[:, 0]) * (a[:, 1] - c_[:, 1])
    D = np.where(np.abs(D) < 1e-9, 1e-9, D)
    l0 = ((b[:, 1] - c_[:, 1]) * (x - c_[:, 0]) + (c_[:, 0] - b[:, 0]) * (y - c_[:, 1])) / D
    l1 = ((c_[:, 1] - a[:, 1]) * (x - c_[:, 0]) + (a[:, 0] - c_[:, 0]) * (y - c_[:, 1])) / D
    L = np.stack([l0, l1, 1 - l0 - l1], 1)
    g = (L > -0.02).all(1)
    x, y, t, L = x[g], y[g], t[g], L[g]
    R = (r[F[t]] * L).sum(1)
    s = np.argsort(R, kind='stable')
    rr, tt, bb = np.full((h, w), np.nan), np.full((h, w), -1, int), np.zeros((h, w, 3))
    rr[y[s], x[s]], tt[y[s], x[s]], bb[y[s], x[s]] = R[s], t[s], L[s]
    dolu = tt >= 0
    print('  kabuk dolu', round(float(dolu.mean()), 3), 'yarıçap', np.nanquantile(rr, [0.05, 0.5, 0.95]).round(3), 'z0', round(z0, 3))
    ij = nd.distance_transform_edt(~dolu, return_distances=False, return_indices=True)
    return rr[ij[0], ij[1]], tt[ij[0], ij[1]], bb[ij[0], ij[1]], F, no0, z0


def boz(K, A, alt, z0, R, genis):
    """Izgara köşeleri: yarıçap tarlasından, ucu `genis` oranında açılmış."""
    n, m = K
    h, w = R.shape
    Rb = nd.gaussian_filter(nd.median_filter(np.pad(R, ((0, 0), (8, 8)), mode='wrap'), 7, mode='nearest')[:, 8:-8], (5, 5), mode=('nearest', 'wrap'))
    u, v = np.arange(n) / n, np.linspace(0, 1, m)
    V, U = np.meshgrid(v, u, indexing='ij')
    r = nd.map_coordinates(Rb, [V * (h - 1), U * w - 0.5], order=1, mode='grid-wrap')
    r = r * (1 + genis * V**0.6)
    a = (U - 0.5) * 2 * np.pi
    y = A['bel'] + UZAN - V * (A['bel'] + UZAN - alt)
    P = np.stack([np.sin(a) * r, y, np.cos(a) * r + z0], -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij')
    q = lambda i, j: (i * n + j % n).reshape(-1)
    return P, np.stack([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], 1), np.stack([U, V], -1).reshape(-1, 2)


def coz(B, M, Q, E0, D, n, tur, oturak, sabit):
    """Blender kumaş çözümü. E0: eteğin başlangıç köşeleri (leğen çatısında), D: dörtgenler."""
    import bpy

    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.gravity = (0, -9.81, 0)
    KATLA, BEK, INIS, SON = 36, 42, 74, 110
    sc.frame_start, sc.frame_end = 1, SON
    sc.render.fps = 25
    # gövde: baş ve kollar hariç, bacaklar ayaktan oturuşa katlanır
    kol = B.W[:, 6:14].sum(1) + B.W[:, 4:6].sum(1)
    f = (kol[B.T] < 0.3).all(1)
    P, _, _, T, (W,) = sadele(B.P, B.P, B.P[:, :2], B.T[f], (B.W,))
    # çarpışma ağı inceltilir: köşeler 2,2 cm'lik ızgarada birleşir (ayak parmakları çözümü boğar)
    hc = np.round(P / 0.022).astype(int)
    _, ilk, ters_ = np.unique(hc, axis=0, return_index=True, return_inverse=True)
    T = ters_.ravel()[T]
    T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    P, W = P[ilk], W[ilk]
    print('  çarpışma ağı', len(P), len(T))
    ayak = np.array([NO[k + y] for y in 'lr' for k in ('thigh_', 'calf_', 'foot_', 'ball_')])
    yerel = lambda M_, b: M_[UST[b]].T @ M_[b]
    Ms = M.copy()
    for b in ayak:
        Ms[b] = M[0]  # ayakta: bacaklar leğenle aynı yönde
    sl = {b: Slerp([0, 1], Rot.from_matrix([yerel(Ms, b), yerel(M, b)])) for b in ayak}
    poz = []
    for s in np.linspace(0, 1, 12):
        s = s * s * (3 - 2 * s)
        M_ = M.copy()
        # önce uyluk açılır, sonra baldır kıvrılır: bacaklar birbirinin içinden geçmez
        for b in ayak:
            M_[b] = M_[UST[b]] @ sl[b](s).as_matrix()
        poz.append(lbs(P, W, M_, B.J, zincir(B.J, M_, Q[0])))
    if tur != 'bagdas':
        poz[-1] = lbs(P, W, M, B.J, Q)

    def ag(ad, V, F):
        m = bpy.data.meshes.new(ad)
        m.from_pydata(V.tolist(), [], F.tolist())
        m.update()
        o = bpy.data.objects.new(ad, m)
        sc.collection.objects.link(o)
        return o

    g = ag('govde', poz[0], T)
    for i, V in enumerate(poz):
        k = g.shape_key_add(name=str(i), from_mix=False)
        k.data.foreach_set('co', V.ravel())
    K = g.data.shape_keys
    K.use_relative = False
    for i, k in enumerate(K.key_blocks):
        k.interpolation = 'KEY_LINEAR'
    fr = [k.frame for k in K.key_blocks]
    K.eval_time = fr[0]
    K.keyframe_insert('eval_time', frame=3)
    K.eval_time = fr[-1]
    K.keyframe_insert('eval_time', frame=KATLA)
    c = g.modifiers.new('c', 'COLLISION')
    g.collision.thickness_outer, g.collision.cloth_friction, g.collision.damping = 0.007, 12, 0.6
    # zemin ya da oturak: leğenin altında başlar, yerine yükselir
    zem = ag('zemin', np.array([[-3, 0, -3], [-3, 0, 3], [3, 0, 3], [3, 0, -3.0]]), np.array([[0, 1, 2, 3]]))
    zem.modifiers.new('c', 'COLLISION')
    zem.collision.thickness_outer, zem.collision.cloth_friction = 0.006, 14
    for kare, y in ((1, -0.95), (BEK, -0.95), (INIS, 0.0)):
        zem.location = (0, y, 0)
        zem.keyframe_insert('location', frame=kare)
    for fc in _egriler(zem):
        for kp in fc.keyframe_points:
            kp.interpolation = 'LINEAR'
    if tur != 'bagdas':
        x, z_ = 0.24, 0.2
        kut = np.array([[sx * x, y, zz] for y in (0, oturak - 0.012) for sx in (-1, 1) for zz in (Q[0][2] - 0.24, Q[0][2] + z_)])
        ot = ag('oturak', kut, np.array([[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]))
        ot.modifiers.new('c', 'COLLISION')
        ot.collision.thickness_outer = 0.008
        # oturak bacaklar katlandıktan sonra alttan yükselir: baştan yerinde dursa ayakta bacağın ve eteğin içinden geçer, kumaşı öne atar
        for kare, y in ((1, -0.75), (BEK, -0.75), (INIS, 0.0)):
            ot.location = (0, y, 0)
            ot.keyframe_insert('location', frame=kare)
        for fc in _egriler(ot):
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR'
    e = ag('etek', E0, D)
    vg = e.vertex_groups.new(name='bel')
    vg.add(list(range(sabit * n)), 1.0, 'REPLACE')
    m = e.modifiers.new('k', 'CLOTH')
    s = m.settings
    s.quality, s.mass, s.air_damping = 7, 0.35, 2.0
    s.tension_stiffness = s.compression_stiffness = 22
    s.shear_stiffness, s.bending_stiffness, s.bending_damping = 8, 2.4, 1.0
    s.tension_damping = s.compression_damping = s.shear_damping = 8
    s.vertex_group_mass = 'bel'
    q = m.collision_settings
    q.collision_quality, q.distance_min, q.use_self_collision, q.self_distance_min, q.self_friction = 3, 0.006, True, 0.005, 8
    m.point_cache.frame_start, m.point_cache.frame_end = 1, SON
    t = time.time()
    for k in range(1, SON + 1):
        sc.frame_set(k)
        if k % 10 == 0:
            print('   kare', k, round(time.time() - t, 1), 'sn', flush=True)
    dg = bpy.context.evaluated_depsgraph_get()
    V = np.zeros(len(E0) * 3)
    e.evaluated_get(dg).data.vertices.foreach_get('co', V)
    return V.reshape(-1, 3), (poz[-1], T)


def _egriler(o):
    a = o.animation_data.action
    if hasattr(a, 'fcurves'):
        return a.fcurves
    return [f for L in a.layers for s in L.strips for b in s.channelbags for f in b.fcurves]


def ayikla(V, n, m, tur, b):
    """Çözümün gergin iğneleri yatışır, kıvrım kalır."""
    G = V.reshape(m, n, 3).copy()
    for _ in range(tur):
        y = (np.roll(G, 1, 1) + np.roll(G, -1, 1)) / 2
        d = G.copy()
        d[1:-1] = (G[:-2] + G[2:]) / 2
        G[b:] = G[b:] * 0.6 + (y * 0.5 + d * 0.5)[b:] * 0.4
    return G.reshape(-1, 3)


def oturt(yeni, eski, tur='bagdas', birlestir=False):
    I = isaretler(yeni)
    A = dict(AYAR[tur], **I.get('ayar', {}))
    AYAR[tur] = A
    B = Beden(I['sinif'])
    oturak = I.get('oturak', 0.0)
    z = dict(np.load(f'{ARA}/son/{eski}.npz'))
    j = json.load(open(f'{ARA}/son/{eski}.json'))
    P, N, U, T, W = (z[k] for k in 'PNUTW')
    W = W / W.sum(1, keepdims=True)
    M, Q = durus(B, tur, oturak)
    alt = I.get('etekAlt', j.get('etekAlt', 0.2)) + 0.015
    R, tt, bb, F, no0, z0 = kabuk(z, W, A, alt)
    n, m = A['kat']
    E, D, EU = boz(A['kat'], A, alt, z0, R, 0)
    Eg = boz(A['kat'], A, alt, z0, R, A['en'])[0]
    # bel halkası gövdeyle aynı bükülür
    Wg = W.copy()
    et = Wg[:, 14:30].sum(1)
    Wg[:, 0] += et
    Wg[:, 14:30] = 0
    sabit = int(np.ceil(UZAN / (A['bel'] + UZAN - alt) * (m - 1))) + 1
    K2 = sabit * n
    bel = np.where((P[:, 1] > A['bel'] - 0.05) & (P[:, 1] < A['bel'] + 0.1))[0]
    bel = bel[W[bel, 6:14].sum(1) < 0.2]
    d, i = cKDTree(P[bel]).query(E[:K2], k=6)
    o = 1 / (d + 0.01) ** 2
    We = np.einsum('vk,vkb->vb', o / o.sum(1, keepdims=True), Wg[bel][i])
    E0 = (Eg - B.J[0]) @ M[0].T + Q[0]
    ic = E[:K2] - [0, 0, z0]
    ic[:, [0, 2]] *= 1 - 0.008 / np.linalg.norm(ic[:, [0, 2]], axis=1, keepdims=True)
    E0[:K2] = lbs(ic + [0, 0, z0], We, M, B.J, Q)
    f = f'{ARA}/kesik/{yeni}-etek.npz'
    if not birlestir:
        V, (gP, gT) = coz(B, M, Q, E0, D, n, tur, oturak, sabit)
        np.savez(f, V=V, gP=gP, gT=gT)
    s = np.load(f)
    V = ayikla(s['V'], n, m, 3, sabit)
    V[:, 1] = np.maximum(V[:, 1], 0.004)
    print('  etek kutusu', V.min(0).round(2), V.max(0).round(2))
    # üst gövde: eteğin başladığı yerden yukarısı
    kolT = W[T][:, :, 6:14].sum(2).mean(1)
    k2 = (kolT > 0.25) | (P[T][:, :, 1].min(1) >= A['bel'])
    if tur != 'bagdas':  # baldır ve ayak eteğin altından görünür: ayakta giysinin kendi bacağı, oturan bacağın yerine
        hd = [b.get('no', 0) for b in isaretler(eski)['bolge']]
        bac = z['ten'] | (np.array(hd + [0])[np.minimum(z['bolge'], len(hd))] == 0)
        c_ = P[T].mean(1)
        uz_ = np.full(len(T), 9.0)
        for y_ in 'lr':
            a_, b_ = B.J[NO['calf_' + y_]], B.J[NO['foot_' + y_]]
            t_ = np.clip((c_ - a_) @ (b_ - a_) / ((b_ - a_) @ (b_ - a_)), 0, 1)
            uz_ = np.minimum(uz_, np.linalg.norm(c_ - a_ - t_[:, None] * (b_ - a_), axis=1))
        bac &= (c_[:, 1] < A.get('bacakUst', 0.41)) & ((uz_ < 0.1) | (c_[:, 1] < 0.12))
        v_ = np.unique(T[bac])
        Wb = W[v_].copy()
        ay_ = [NO[k_ + y_] for y_ in 'lr' for k_ in ('calf_', 'foot_', 'ball_')]
        yok_ = np.setdiff1d(np.arange(32), ay_)
        Wb[:, yok_] = 0
        # bacak payı kalmamış köşe yakınındaki baldıra bağlanır
        taraf = np.where(P[v_, 0] > 0, NO['calf_l'], NO['calf_r'])
        Wb[np.arange(len(v_)), taraf] += np.where(Wb.sum(1) < 0.2, 1.0, 0.0)
        Wg[v_] = Wb / Wb.sum(1, keepdims=True)
        k2 |= bac
        print('  bacak', int(bac.sum()), 'üçgen')
    kes_ = ~k2 & (P[T][:, :, 1].max(1) > A['bel'])
    X = np.concatenate([P, N, U, Wg], 1)
    yT, yF, sec_ = [], [], []
    for f in np.where(kes_)[0]:  # kesim çizgisini geçen üçgenler düz kesilir: diş diş kenar kalmaz
        v = X[T[f]]
        c = []
        for i_ in range(3):
            a_, b_ = v[i_], v[(i_ + 1) % 3]
            if a_[1] >= A['bel']:
                c.append(a_)
            if (a_[1] >= A['bel']) != (b_[1] >= A['bel']):
                t_ = (A['bel'] - a_[1]) / (b_[1] - a_[1])
                c.append(a_ + (b_ - a_) * t_)
        for i_ in range(1, len(c) - 1):
            yT.append(np.stack([c[0], c[i_], c[i_ + 1]]))
            yF.append(f)
    yF = np.array(yF)
    X = np.concatenate([X, *yT])
    T3 = np.concatenate([T[k2], len(P) + np.arange(3 * len(yT)).reshape(-1, 3)])
    sec_ = np.concatenate([np.where(k2)[0], yF])
    gP, gN = lbs(X[:, :3], X[:, 8:], M, B.J, Q, birim(X[:, 3:6]))
    uP, uN, uU, uT, (uW,) = sadele(gP, gN, X[:, 6:8], T3, (X[:, 8:],))
    uten, ubol = z['ten'][sec_], z['bolge'][sec_]
    # etek dörtgen → üçgen, dikişte UV ikizlenir
    TR = np.concatenate([D[:, [0, 1, 2]], D[:, [0, 2, 3]]])
    eN = bnormal(V, TR)
    Vc = V[TR].mean(1)
    if (np.einsum('ij,ij->i', eN[TR].mean(1), Vc - [0, Vc[:, 1].mean(), Q[0][2]]).mean()) < 0:
        TR, eN = TR[:, ::-1], -eN
    ek = np.arange(m) * n
    eV, eNn, eUV = np.concatenate([V, V[ek]]), np.concatenate([eN, eN[ek]]), np.concatenate([EU, EU[ek] + [1, 0]])
    tu = EU[TR][:, :, 0]
    sar = (tu.max(1) > 0.9) & (tu.min(1) < 0.1)
    TE = TR.copy()
    for a in range(3):
        g = sar & (TR[:, a] % n == 0)
        TE[g, a] = len(V) + TR[g, a] // n
    # doku: 4096 karesi; solda üstte özgün atlas, altta eteğin 4096 x 2048 sayfası
    oku = lambda t: np.asarray((lambda q: q if q.width == q.height else q.resize((q.height, q.height), Image.LANCZOS if t != 'bolge' else Image.NEAREST))(Image.open(f'{ARA}/doku/{eski}-{t}.ayr.png')))  # türetilmiş giysinin atlası kare değildir
    H, L = 2048, 4096
    h, w = R.shape
    boyv = A['bel'] + UZAN - alt
    pr = np.arctan2(P[:, 0], P[:, 2] - z0) / (2 * np.pi) + 0.5
    q = np.stack([pr, (A['bel'] + UZAN - P[:, 1]) / boyv], 1)
    gu, gv = turev(P, U, F)
    nrm = oku('normal')

    def serit(y0, y1):
        """Atlasın eteğe ayrılan sayfasından bir şerit: özgün UV ve teğet uzayda normal (bütünü birden 5 GB bellek ister)."""
        y, x = np.mgrid[y0:y1, 0:L]
        # piksel başına özgün UV: dörtte bir ızgaranın üçgeninden, köşe ağırlığı yeniden hesaplanır
        yy, xx = np.clip((y + 0.5) * h / H - 0.5, 0, h - 1), (x + 0.5) * w / L - 0.5
        t = tt[np.round(yy).astype(int), np.mod(np.round(xx).astype(int), w)]
        nf = F[t]
        th = (x + 0.5) / L
        vv = (y + 0.5) / H
        a, b, c_ = (q[nf[..., k]].copy() for k in range(3))
        for e in (a, b, c_):
            e[..., 0] += np.round(th - e[..., 0])
        Dt = (b[..., 1] - c_[..., 1]) * (a[..., 0] - c_[..., 0]) + (c_[..., 0] - b[..., 0]) * (a[..., 1] - c_[..., 1])
        Dt = np.where(np.abs(Dt) < 1e-12, 1e-12, Dt)
        l0 = ((b[..., 1] - c_[..., 1]) * (th - c_[..., 0]) + (c_[..., 0] - b[..., 0]) * (vv - c_[..., 1])) / Dt
        l1 = ((c_[..., 1] - a[..., 1]) * (th - c_[..., 0]) + (a[..., 0] - c_[..., 0]) * (vv - c_[..., 1])) / Dt
        bar = np.clip(np.stack([l0, l1, 1 - l0 - l1], -1), 0, 1)
        bar /= bar.sum(-1, keepdims=True)
        uv = np.einsum('hwk,hwkj->hwj', bar, U[nf])
        # eteğin dinlenme çatısı (u: açı, v: aşağı)
        an = (th - 0.5) * 2 * np.pi
        Ngr = np.stack([np.sin(an), np.zeros_like(an), np.cos(an)], -1)
        tU = np.stack([np.cos(an), np.zeros_like(an), -np.sin(an)], -1)
        hn = birim(np.einsum('hwk,hwkj->hwj', bar, N[nf]))
        ters_ = (hn * Ngr).sum(-1, keepdims=True) < 0
        hn = np.where(ters_, -hn, hn)
        nm = ornekle(nrm, uv) / 127.5 - 1
        t1, t2 = cati(hn.reshape(-1, 3), gu[t].reshape(-1, 3), gv[t].reshape(-1, 3))
        on = birim(t1 * nm.reshape(-1, 3)[:, :1] + t2 * nm.reshape(-1, 3)[:, 1:2] + hn.reshape(-1, 3) * np.maximum(nm.reshape(-1, 3)[:, 2:], 0.05)).reshape(hn.shape)
        # büyük kıvrım artık çözümün geometrisinde: özgün kıvrımın yarısı kalır
        tn = np.stack([(on * tU).sum(-1), on[..., 1], np.maximum((on * Ngr).sum(-1), 0.25)], -1)
        tn[..., :2] *= 0.75
        tn = birim(tn)
        return uv, tn

    serit_ = [serit(a, a + 256) for a in range(0, H, 256)]
    uv, tn = (np.concatenate([x[k] for x in serit_]).astype(np.float32) for k in (0, 1))
    y, x = np.mgrid[0:H, 0:L]
    th, vv = (x + 0.5) / L, (y + 0.5) / H
    ao = boya.ortulme(np.concatenate([uP, eV]), np.concatenate([uN, eNn]), np.concatenate([uT, TE + len(uP)]))
    aoE = np.clip(ao[len(uP): len(uP) + n * m].reshape(m, n), 0, 1)
    aoE = nd.map_coordinates(nd.gaussian_filter(aoE, 0.6, mode=('nearest', 'wrap')), [np.clip(vv * (m - 1), 0, m - 1), th * n], order=1, mode='grid-wrap')
    for ad in ('renk', 'normal', 'maske', 'bolge'):
        im = oku(ad)
        ol = im.shape[0] / 2048
        K = np.zeros((int(4096 * ol), int(4096 * ol), 3), np.uint8)
        K[: im.shape[0], : im.shape[1]] = im[..., :3]
        if ad == 'normal':
            s_ = tn * 127.5 + 127.5
        else:
            s_ = ornekle(im, uv)[..., :3]
        if ad == 'maske':
            s_[..., 2] = aoE * 255
        if ol != 1:
            g = int(1 / ol)
            s_ = s_.reshape(H // g, g, L // g, g, 3).mean((1, 3))
        K[-s_.shape[0]:] = np.clip(np.round(s_), 0, 255)
        boya.kaydet(K, f'{ARA}/doku/{yeni}-{ad}.ayr.png')
    eU = np.stack([eUV[:, 0], 0.5 + eUV[:, 1] * 0.5], 1)
    eW = np.zeros((len(eV), 32))
    eW[:, 0] = 1
    Wi = np.repeat(np.arange(m), n)
    eW[:K2] = We
    eW[len(V): len(V) + sabit] = We[np.arange(sabit) * n]
    et_bolge = z['bolge'][no0]
    # üçgenin bölge numarası yalnız düzey indirmede kullanılır
    Z = dict(
        P=np.concatenate([uP, eV]), N=np.concatenate([uN, eNn]), U=np.concatenate([uU * 0.5, eU]), T=np.concatenate([uT, TE + len(uP)]), W=np.concatenate([uW, eW]),
        ten=np.concatenate([uten, np.zeros(len(TE), bool)]), bolge=np.concatenate([ubol, np.zeros(len(TE), int)]),
    )
    Z['ao'] = ao
    Z['w'] = kaynakla(Z['P'], 20000)
    np.savez(f'{ARA}/son/{yeni}.npz', **Z, eklem=Q)
    d = {k: j[k] for k in ('renk0', 'bolge') if k in j}
    d.update(
        kol=I.get('kol', 'uzun'), yaka='acik', pelerin=False, baslikYasak=False, oturus=tur, oturak=oturak, elSabit=['sol', 'sag'], esyali=False, esya=[],
        poz=dict(kemik=AD, Q=[[round(float(v), 5) for v in q4(M[i])] for i in range(32)], P=[[round(float(v), 4) for v in Q[i]] for i in range(32)]),
    )
    json.dump(d, open(f'{ARA}/son/{yeni}.json', 'w'), ensure_ascii=False)
    print(yeni, 'üçgen', len(Z['T']))


def buk(yeni, eski):
    """Pantolonlu giysi (ceket, şalvar): kumaş çözümü gerekmez, bütün giysi oturuşa ağırlıklarıyla bükülür; ceketin ön eteği uyluğa yatar."""
    I = isaretler(yeni)
    AYAR['sandalye'] = dict(AYAR['sandalye'], **I.get('ayar', {}))
    B = Beden(I['sinif'])
    oturak = I.get('oturak', 0.42)
    z = dict(np.load(f'{ARA}/son/{eski}.npz'))
    j = json.load(open(f'{ARA}/son/{eski}.json'))
    W = z['W'] / z['W'].sum(1, keepdims=True)
    M, Q = durus(B, 'sandalye', oturak)
    for k, pay in (('etek_ol', 0.85), ('etek_or', 0.85), ('etek_al', 0.12), ('etek_ar', 0.12)):
        for n in '12':
            w = W[:, NO[f'{k}_{n}']].copy()
            W[:, NO[f'{k}_{n}']] = 0
            W[:, NO['thigh_' + k[-1]]] += w * pay
            W[:, 0] += w * (1 - pay)
    for _ in range(I.get('yum', 6)):  # kalça ve diz kıvrımında ağırlık geçişi yumuşar
        g = np.zeros_like(W)
        say = np.zeros(len(W))
        kk = z['w']
        for a_, b_ in ((0, 1), (1, 2), (2, 0)):
            np.add.at(g, z['T'][:, a_], W[z['T'][:, b_]])
            np.add.at(say, z['T'][:, a_], 1)
        gk, sk = np.zeros((kk.max() + 1, 32)), np.zeros(kk.max() + 1)
        np.add.at(gk, kk, g)
        np.add.at(sk, kk, say)
        o = gk[kk] / np.maximum(sk[kk], 1)[:, None]
        m = np.clip(W[:, 14:22].sum(1) + (z['P'][:, 1] < 1.0), 0, 1)[:, None] * (W[:, 6:14].sum(1) < 0.2)[:, None]
        W = W * (1 - 0.5 * m) + o * 0.5 * m
    W /= W.sum(1, keepdims=True)
    P, N = lbs(z['P'], W, M, B.J, Q, z['N'])
    alt_ = (P[:, 1] < oturak + 0.005) & (P[:, 2] < Q[0][2] + 0.2)  # oturağa gömülen kumaş üstüne yaslanır
    P[alt_, 1] = oturak + 0.005 - (oturak + 0.005 - P[alt_, 1]) * 0.15
    np.savez(f'{ARA}/son/{yeni}.npz', **dict(z, P=P, N=N, W=W), eklem=Q)
    for t in ('renk', 'normal', 'maske', 'bolge'):
        boya.kaydet(np.asarray(Image.open(f'{ARA}/doku/{eski}-{t}.ayr.png').convert('RGB')), f'{ARA}/doku/{yeni}-{t}.ayr.png')
    d = {k: j[k] for k in ('renk0', 'bolge', 'ten0') if k in j}
    d.update(
        kol=I.get('kol', 'uzun'), yaka=j.get('yaka', 'kapali'), pelerin=False, baslikYasak=False, oturus='sandalye', oturak=oturak, elSabit=['sol', 'sag'], esyali=False, esya=[],
        poz=dict(kemik=AD, Q=[[round(float(v), 5) for v in q4(M[i])] for i in range(32)], P=[[round(float(v), 4) for v in Q[i]] for i in range(32)]),
    )
    json.dump(d, open(f'{ARA}/son/{yeni}.json', 'w'), ensure_ascii=False)
    print(yeni, 'büküldü', P.min(0).round(2), P.max(0).round(2))


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if len(a) > 2 and a[2] == 'buk':
        buk(a[0], a[1])
        sys.exit()
    oturt(a[0], a[1], a[2] if len(a) > 2 else 'bagdas', '--yalniz-birlestir' in sys.argv)
