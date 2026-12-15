# /tarih haritasının çizgi katmanları → public/tarih/geo.json
#
# Dünya koordinatı: Web Mercator, z14 piksel (256'lık karolar), başlangıç karo (9507, 6139).
# Sayfa da aynı dönüşümü kullanır (lib/tarih/geo.ts). Çizgiler SVG yol dizesi olarak yazılır.
#
# Girdi (depoda değil, üretim sırasında elde edilir; bkz. scripts/tarih/README.md):
#   --semhur  semhur_ll.json   Sémhur'un 1453 haritasından hizalanmış çizgiler (CC BY-SA 4.0)
#   --ships   ships_route_lcp.json  yükseltiden çıkarılmış şematik gemi yolu
#   --bridges bridges.json     köprü uçları (DEM deniz maskesinden)
#   --elev    z13_elev.npy     z13 yükselti mozaiği (Copernicus GLO-30, harita/glo30.py; K-40)
#
# Çalıştır: python3 -I scripts/tarih/geo.py --semhur ... --ships ... --bridges ... --elev ... --out public/tarih/geo.json
import argparse, json, math
import numpy as np

ap = argparse.ArgumentParser()
for a in ('semhur', 'ships', 'bridges', 'elev', 'out'):
    ap.add_argument('--' + a, required=True)
args = ap.parse_args()

Z, X0, Y0 = 14, 9507 * 256, 6139 * 256
Z13X0, Z13Y0 = 4752 * 256, 3062 * 256  # z13 mozaiğinin sol üstü (z13 pikseli)


def world(lat, lon):
    n = 2 ** Z * 256
    x = (lon + 180) / 360 * n
    s = math.sin(math.radians(lat))
    y = (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n
    return x - X0, y - Y0


def unworld(x, y):
    n = 2 ** Z * 256
    lon = (x + X0) / n * 360 - 180
    t = math.pi * (1 - 2 * (y + Y0) / n)
    lat = math.degrees(math.atan(math.sinh(t)))
    return lat, lon


def rdp(pts, eps):
    if len(pts) < 3:
        return list(pts)
    a, b = np.array(pts[0]), np.array(pts[-1])
    ab = b - a
    L = np.hypot(*ab)
    P = np.array(pts)
    if L == 0:
        d = np.hypot(*(P - a).T)
    else:
        Q = P - a
        d = np.abs(ab[0] * Q[:, 1] - ab[1] * Q[:, 0]) / L
    i = int(np.argmax(d))
    if d[i] > eps:
        return rdp(pts[: i + 1], eps)[:-1] + rdp(pts[i:], eps)
    return [pts[0], pts[-1]]


def chaikin(pts, it=2):
    for _ in range(it):
        out = [pts[0]]
        for p, q in zip(pts, pts[1:]):
            out += [(0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]), (0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1])]
        out.append(pts[-1])
        pts = out
    return pts


def path(segs, eps=0.35, smooth=0):
    out = []
    for seg in segs:
        pts = [world(a, b) for a, b in seg]
        pts = rdp(pts, eps)
        if smooth:
            pts = chaikin(pts, smooth)
        if len(pts) < 2:
            continue
        out.append('M' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts))
    return ''.join(out)


def length_m(segs):
    L = 0
    for seg in segs:
        for (a1, b1), (a2, b2) in zip(seg, seg[1:]):
            L += math.hypot((a2 - a1) * 111320, (b2 - b1) * 111320 * math.cos(math.radians(a1)))
    return L


S = json.load(open(args.semhur))
GAL = lambda seg: all(lat > 41.0185 and lon > 28.962 for lat, lon in seg)
layers = {}
# Sémhur (CC BY-SA 4.0)
layers['eskikiyi'] = {'d': path(S['path15448'], 0.5), 'src': 'semhur'}
layers['lykos'] = {'d': path(S['path4204'], 0.5), 'src': 'semhur'}
layers['theodosius'] = {
    'd': path(S['path3463']),
    'd2': path(S['path4387']) + path(S['path9846']) + path(S['path11993']),
    'src': 'semhur',
}
layers['blakherna'] = {'d': path([s for s in S['path4610'] if not GAL(s)] + S['path4528']), 'src': 'semhur'}
layers['denizsurlari'] = {'d': path(S['path4252'] + S['path4191']), 'src': 'semhur'}
layers['yollar'] = {'d': path(S['path3225'], 0.6), 'src': 'semhur'}
layers['galata'] = {'d': path([s for s in S['path4610'] if GAL(s)]), 'd2': path(S['path4594']), 'src': 'semhur'}
layers['zincir'] = {'d': path(S['path23679']), 'src': 'semhur'}

# Şematik eski surlar (araştırma §23: tarif + koordinat)
AKROPOL = [(41.0158, 28.9772), (41.0110, 28.9790), (41.0085, 28.9805), (41.0060, 28.9840), (41.0080, 28.9872)]
SEVERUS = [(41.0170, 28.9725), (41.0110, 28.9705), (41.0060, 28.9712), (41.0040, 28.9735), (41.0030, 28.9760)]
KONST = [(41.0283, 28.9563), (41.0258, 28.9528), (41.0197, 28.9468), (41.0150, 28.9420), (41.0103, 28.9385), (41.0050, 28.9370), (41.0003, 28.9362)]
layers['akropol'] = {'d': path([AKROPOL], 0.1, 2), 'src': 'sema'}
layers['severus'] = {'d': path([SEVERUS], 0.1, 2), 'src': 'sema'}
layers['konstantin'] = {'d': path([KONST], 0.1, 2), 'src': 'sema'}

# Gemilerin karadan yolu (şematik; yükseltiden en az tırmanışlı yol, yumuşatılmış)
ships = json.load(open(args.ships))
layers['gemiler'] = {'d': path([ships], 2.5, 3), 'src': 'hesap', 'len_m': round(length_m([ships]))}

B = json.load(open(args.bridges))
seg = lambda k: [B[k]['a'], B[k]['b']]
layers['kopruler'] = {'d': path([seg('bogazici')], 0.1) + path([seg('fsm')], 0.1) + path([seg('yss')], 0.1), 'src': 'hesap'}
layers['galatakoprusu'] = {'d': path([seg('galata')], 0.1), 'src': 'hesap'}
layers['gemikoprusu'] = {'d': path([seg('darb_narrowest')], 0.1), 'src': 'hesap', 'len_m': B['darb_narrowest']['len_m']}
# Tünel: Karaköy → Beyoğlu (yaklaşık istasyon yerleri)
layers['tunel'] = {'d': path([[(41.02377, 28.97442), (41.02905, 28.97384)]], 0.1), 'src': 'yaklasik'}

# Boğaz orta çizgisi: z13 deniz maskesinden, her satırda Boğaz'daki su şeridinin ortası
E = np.load(args.elev)
H, W = E.shape
water = E <= 0.5


def z13px(lat, lon):
    x, y = world(lat, lon)
    return (x + X0) / 2 - Z13X0, (y + Y0) / 2 - Z13Y0


def z13ll(px, py):
    return unworld((px + Z13X0) * 2 - X0, (py + Z13Y0) * 2 - Y0)


_, ytop = z13px(41.172, 29.0)
_, ybot = z13px(41.036, 29.0)
cx = z13px(41.036, 29.012)[0]
mids = []
for py in range(int(ybot), int(ytop), -3):
    row = water[py]
    lo = int(z13px(41.0, 28.99)[0])
    hi = int(z13px(41.0, 29.13)[0])
    runs, start = [], None
    for x in range(lo, hi):
        if row[x] and start is None:
            start = x
        if not row[x] and start is not None:
            runs.append((start, x))
            start = None
    if start is not None:
        runs.append((start, hi))
    runs = [r for r in runs if r[1] - r[0] > 12]
    if not runs:
        continue
    r = min(runs, key=lambda r: abs((r[0] + r[1]) / 2 - cx))
    cx = (r[0] + r[1]) / 2
    mids.append(z13ll(cx, py))
# satır ortaları zikzak yapar: 21 noktalık kayan ortalamayla yumuşat
k = 10
sm = []
for i in range(len(mids)):
    w = mids[max(0, i - k): i + k + 1]
    sm.append((sum(p[0] for p in w) / len(w), sum(p[1] for p in w) / len(w)))
center = [(41.0128, 28.9848), (41.024, 29.0)] + sm + [(41.179, 29.094)]
L = length_m([center])
acc, mid = 0, None
for (a1, b1), (a2, b2) in zip(center, center[1:]):
    d = math.hypot((a2 - a1) * 111320, (b2 - b1) * 111320 * math.cos(math.radians(a1)))
    if acc + d >= L / 2 and mid is None:
        t = (L / 2 - acc) / d
        mid = (a1 + (a2 - a1) * t, b1 + (b2 - b1) * t)
    acc += d
layers['herodot'] = {'d': path([center], 1.2, 2), 'src': 'hesap', 'len_m': round(L), 'mid': [round(mid[0], 5), round(mid[1], 5)]}

# Kuşatmalar (şematik oklar): başlangıç → hedef, etiket
ARMIES = [
    ('626 Avarlar', (41.06, 28.84), (41.025, 28.918)),
    ('626 Persler', (40.975, 29.085), (40.99, 29.032)),
    ('674 · 717 Araplar', (40.94, 28.93), (40.992, 28.955)),
    ('860 Ruslar', (41.085, 29.06), (41.03, 29.003)),
    ('813 Bulgarlar', (41.075, 28.875), (41.037, 28.931)),
]
layers['ordular'] = {
    'items': [
        {'label': l, 'd': path([[a, ((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.08, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.08), b]], 0.05, 3), 'at': [round(v, 5) for v in world(*a)], 'to': [round(v, 2) for v in world(*b)]}
        for l, a, b in ARMIES
    ],
    'src': 'sema',
}

meta = {
    'world': {'z': Z, 'x0': X0, 'y0': Y0},
    'rasters': {
        # dünya birimiyle kapsama (x, y, genişlik, yükseklik)
        'z13': [(Z13X0 * 2) - X0, (Z13Y0 * 2) - Y0, 8 * 512, 12 * 512],
        'z14': [0, 0, 6 * 256, 5 * 256],
        # Boğaz'ın en dar yeri (z14 karolar 9512–9516 × 6135–6139)
        'dar': [(9512 - 9507) * 256, (6135 - 6139) * 256, 5 * 256, 5 * 256],
    },
}
out = {'meta': meta, 'layers': layers}
json.dump(out, open(args.out, 'w'), ensure_ascii=False, separators=(',', ':'))
print('yazıldı', args.out, {k: len(json.dumps(v)) for k, v in layers.items()})
print('Boğaz orta çizgisi', round(L), 'm; orta nokta', mid)
print('gemiler', layers['gemiler']['len_m'], 'm')
