# 1453 sahnesinin çizgileri (Faz 1): surlar, Haliç zinciri, Lykos; yerel metre koordinatında, birleştirilmiş.
#
# usage: python3 -I scripts/tarih3d/cizgiler_1453.py public/tarih/geo.json public/tarih3d/1453/cizgiler.json
#
# Kaynak: geo.json, Sémhur'un 1453 haritasından (CC BY-SA 4.0; public/tarih/geo.json.LISANS.txt). Sémhur sur
# hatlarını kapı ve kule aralarında parça parça çizmiş; burada uçları 30 m'den yakın parçalar tek hatta
# birleştirilir, 1,5 m hoşgörüyle sadeleştirilir. Çıktı da CC BY-SA 4.0 (aynı klasörde LISANS.txt).
import json, math, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ortak as O

geo_path, out_path = sys.argv[1], sys.argv[2]
geo = json.load(open(geo_path))
meta = geo['meta']['world']


def to_m(sub):
    out = []
    for x, y in sub:
        lon, lat = O.geo_world_ll(meta, x, y)
        X, Z = O.to_xz(lon, lat)
        out.append((X, Z))
    return out


def d2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2


def join(paths, tol=30.0):
    """Uçları tol metreden yakın parçaları birleştir (ters çevirerek de)."""
    paths = [list(p) for p in paths if len(p) >= 2]
    t2 = tol * tol
    changed = True
    while changed:
        changed = False
        for i in range(len(paths)):
            if not paths[i]:
                continue
            for j in range(len(paths)):
                if i == j or not paths[j]:
                    continue
                a, b = paths[i], paths[j]
                if d2(a[-1], b[0]) < t2:
                    paths[i] = a + b[1:] if d2(a[-1], b[0]) < 1 else a + b
                elif d2(a[-1], b[-1]) < t2:
                    paths[i] = a + b[::-1]
                elif d2(a[0], b[-1]) < t2:
                    paths[i] = b + a
                elif d2(a[0], b[0]) < t2:
                    paths[i] = b[::-1] + a
                else:
                    continue
                paths[j] = []
                changed = True
    return [p for p in paths if p]


def simplify(pts, eps=1.5):
    if len(pts) < 3:
        return pts
    if math.dist(pts[0], pts[-1]) < 1.0:  # kapalı halka: en uzak noktadan ikiye böl
        k = max(range(len(pts)), key=lambda i: math.dist(pts[0], pts[i]))
        return simplify(pts[:k + 1], eps)[:-1] + simplify(pts[k:], eps)
    (x1, z1), (x2, z2) = pts[0], pts[-1]
    dx, dz = x2 - x1, z2 - z1
    L = math.hypot(dx, dz) or 1e-9
    best, bi = 0.0, 0
    for i in range(1, len(pts) - 1):
        d = abs(dz * pts[i][0] - dx * pts[i][1] + x2 * z1 - z2 * x1) / L
        if d > best:
            best, bi = d, i
    if best > eps:
        return simplify(pts[:bi + 1], eps)[:-1] + simplify(pts[bi:], eps)
    return [pts[0], pts[-1]]


def length(p):
    return sum(math.dist(p[i], p[i + 1]) for i in range(len(p) - 1))


def layer(name, key='d', tol=30.0):
    subs = [to_m(s) for s in O.geo_paths(geo['layers'][name][key])]
    lines = [simplify(p) for p in join(subs, tol)]
    return [[[round(x, 1), round(z, 1)] for x, z in p] for p in lines if length(p) > 15]


def seg_dist(p, a, b):
    ax, az = a; bx, bz = b; px, pz = p
    dx, dz = bx - ax, bz - az
    L2 = dx * dx + dz * dz or 1e-9
    t = max(0.0, min(1.0, ((px - ax) * dx + (pz - az) * dz) / L2))
    return math.hypot(px - ax - t * dx, pz - az - t * dz)


def dist_to(p, lines):
    return min((seg_dist(p, l[i], l[i + 1]) for l in lines for i in range(len(l) - 1)), default=1e9)


def mid(p):
    return p[len(p) // 2]


def snap_ends(lines, targets, maxd=260.0):
    """Hattın ucu hedef hatta maxd metreden yakınsa en yakın noktaya uzat (sur köşelerindeki boşluklar)."""
    out = []
    for l in lines:
        l = [tuple(q) for q in l]
        for end in (0, -1):
            p = l[end]
            best, bq = maxd, None
            for t in targets:
                for i in range(len(t) - 1):
                    a, b = t[i], t[i + 1]
                    dx, dz = b[0] - a[0], b[1] - a[1]
                    L2 = dx * dx + dz * dz or 1e-9
                    u = max(0.0, min(1.0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2))
                    q = (a[0] + u * dx, a[1] + u * dz)
                    d = math.dist(p, q)
                    if 2.0 < d < best:
                        best, bq = d, q
            if bq:
                if end == 0:
                    l.insert(0, bq)
                else:
                    l.append(bq)
        out.append([[round(x, 1), round(z, 1)] for x, z in l])
    return out


inner = layer('theodosius', 'd')
deniz = layer('denizsurlari')


def med_dist(p, lines):
    ds = sorted(dist_to(q, lines) for q in p)
    return ds[len(ds) // 2]


# d2'de iki tür çizgi var: iç surdan ~10 m önde dış sur parçaları, ~33 m önde hendek (ölçüldü)
d2lines = layer('theodosius', 'd2')
outer = [p for p in d2lines if 5 < med_dist(p, inner) < 16]
moat = [p for p in d2lines if 25 < med_dist(p, inner) < 42]
# Blakherna (Manuel suru): kara surunun kuzey ucundan Haliç'e; kara surlarının ve deniz surlarının kopyası olanlar çıkar
blak = [p for p in layer('blakherna') if dist_to(mid(p), inner) > 45 and dist_to(mid(p), outer) > 45
        and dist_to(mid(p), deniz) > 60 and mid(p)[1] < 600 and mid(p)[0] < -3000]
blak = snap_ends(blak, deniz + inner)
galata = layer('galata', 'd', 5.0) + layer('galata', 'd2')

# Sur içi alanı (ev yerleştirme için): Bizans kıyısı (Ayvansaray → Sarayburnu → Yedikule) + kara surları
# (güneyden kuzeye) + Blakherna suru. Galata: dış sur çizgisi.
kiyi = max((to_m(s) for s in O.geo_paths(geo['layers']['eskikiyi']['d'])), key=len)
kiyi = simplify(kiyi, 3.0)
if kiyi[0][1] > kiyi[-1][1]:  # kuzeyden (Haliç) başlasın
    kiyi = kiyi[::-1]
ring = list(kiyi)
for l in sorted(inner, key=lambda l: -max(q[1] for q in l)):
    l = [tuple(q) for q in l]
    ring += l if l[0][1] > l[-1][1] else l[::-1]
for l in blak:
    l = [tuple(q) for q in l]
    ring += l if math.dist(l[0], ring[-1]) < math.dist(l[-1], ring[-1]) else l[::-1]
sur_ici = [[round(x, 1), round(z, 1)] for x, z in ring]
galata_ici = max(layer('galata', 'd', 5.0), key=len)

out = {
    'src': "Sémhur, Siege of Constantinople 1453 map (Wikimedia Commons, CC BY-SA 4.0); public/tarih/geo.json üzerinden",
    'lisans': 'CC BY-SA 4.0',
    'kara_ic': inner,
    'kara_dis': outer,
    'hendek': moat,
    'blakherna': blak,
    'deniz': deniz,
    'galata': galata,
    'zincir': layer('zincir'),
    'lykos': layer('lykos'),
    'sur_ici': sur_ici,
    'galata_ici': galata_ici,
}
for k, v in out.items():
    if isinstance(v, list) and k not in ('sur_ici', 'galata_ici'):
        print(k, len(v), 'hat', round(sum(length(p) for p in v)), 'm', [len(p) for p in v][:12])
os.makedirs(os.path.dirname(out_path), exist_ok=True)
json.dump(out, open(out_path, 'w'), ensure_ascii=False, separators=(',', ':'))
print(out_path, os.path.getsize(out_path))
