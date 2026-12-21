# Salacak'tan bakış silüeti → lib/tarih/siluet.ts (araştırma §24)
#
# Arazi: pano.json (her 0,09°'de bir ışın, Mapzen yükselti verisi, dünya eğriliği düşülmüş; scripts/tarih/README.md).
# Yapılar: §24 tablosundaki açı, uzaklık, zemin yüksekliği ve künye ölçüleri.
# Çizim birimi: yatayda 1° = K birim (gerçek açı), dikeyde arazi 4 kat abartılı; yapı glifleri kendi oranlarıyla S kat
# büyütülür (abartma sayfada yazılır).
# usage: python3 -I scripts/tarih/siluet.py pano.json lib/tarih/siluet.ts
import sys, json, math

pano = json.load(open(sys.argv[1]))
K, EXV, S = 20.0, 4.0, 3.0
AZ0, AZ1 = 226.0, 284.0
EYE, R = 6.0, 6371000.0


def X(az):
    return (az - AZ0) * K


def Yang(ang):
    return -ang * EXV * K


pts = [(X(a), Yang(ang)) for a, ang, _ in pano if AZ0 - 0.5 <= a <= AZ1 + 0.5]
ridge = 'M' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)


def ground_angle(dist, elev):
    h = elev - EYE - dist * dist / (2 * R) * 0.87
    return math.degrees(math.atan2(h, dist))


def u(m, dist):
    # metre → çizim birimi (yapı glifi; gerçek açı × S)
    return math.degrees(m / dist) * K * S


# (id, ad, yıl, adım, açı, uzaklık, zemin, gövde yüksekliği, gövde genişliği, kubbe çapı, kubbe tepesi, minareler)
# minare: (uzaklık-merkezden m, yükseklik m, adım)
B = [
    ('ayasofya', 'Ayasofya', '537', 'bizans', 236.3, 2706, 45, 38, 78, 31, 55.6,
     [(-36, 60, 'fatih'), (36, 60, 'bayezid'), (-44, 62, 'sinan'), (44, 62, 'sinan')]),
    ('ayairini', 'Aya İrini', '6. yy', 'bizans', 237.4, 2562, 47, 22, 46, 15, 35, []),
    ('sutun', 'Konstantin Sütunu', '330', 'bizans', 243.9, 3319, 58, 35, 4, 0, 0, []),
    ('galata', 'Galata Kulesi', '1348', 'bizans', 279.0, 2772, 53, 52, 14, 14, 62.6, []),
    ('fatih', 'Fatih Camii', '1470', 'fatih', 267.2, 4801, 67, 24, 60, 26, 45, [(-34, 58, 'fatih'), (34, 58, 'fatih')]),
    ('bayezid', 'Bayezid Camii', '1505', 'bayezid', 250.7, 3808, 61, 26, 56, 16.8, 44, [(-36, 58, 'bayezid'), (36, 58, 'bayezid')]),
    ('sehzade', 'Şehzade Camii', '1548', 'sinan', 257.9, 4260, 45, 22, 56, 19, 37, [(-32, 55, 'sinan'), (32, 55, 'sinan')]),
    ('suleymaniye', 'Süleymaniye', '1557', 'sinan', 260.0, 3658, 59, 30, 70, 26, 53, [(-38, 63, 'sinan'), (-46, 76, 'sinan'), (38, 63, 'sinan'), (46, 76, 'sinan')]),
    ('rustempasa', 'Rüstem Paşa', '1563', 'sinan', 261.4, 3066, 4, 14, 28, 15, 28, [(17, 38, 'sinan')]),
    ('mihrimah', 'Mihrimah (Edirnekapı)', '1570', 'sinan', 279.4, 5968, 77, 20, 40, 20, 37, [(24, 50, 'sinan')]),
    ('sultanahmet', 'Sultanahmet Camii', '1617', 'sultanahmet', 233.8, 3111, 38, 26, 64, 23.5, 43,
     [(-34, 64, 'sultanahmet'), (-44, 64, 'sultanahmet'), (34, 64, 'sultanahmet'), (44, 64, 'sultanahmet'), (-56, 60, 'sultanahmet'), (56, 60, 'sultanahmet')]),
    ('yenicami', 'Yeni Cami', '1665', 'yenicami', 259.7, 2988, 6, 20, 44, 17.5, 36, [(-26, 52, 'yenicami'), (26, 52, 'yenicami')]),
]

out = []
for (bid, name, year, step, az, dist, ground, body_h, body_w, dome_d, dome_top, mins) in B:
    base = Yang(ground_angle(dist, ground))
    out.append({
        'id': bid, 'name': name, 'year': year, 'step': step,
        'az': az, 'dist': dist, 'tepeM': max([dome_top, body_h] + [h for _, h, _ in mins]),
        'x': round(X(az), 1), 'base': round(base, 1),
        'bodyH': round(u(body_h, dist) * 1, 2), 'bodyW': round(u(body_w, dist), 2),
        'domeR': round(u(dome_d / 2, dist), 2), 'domeTop': round(u(dome_top, dist), 2),
        'mins': [{'dx': round(u(dx, dist), 2), 'h': round(u(h, dist), 2), 'step': st} for dx, h, st in mins],
    })

minY = min(y for _, y in pts)
ts = f"""// ÜRETİLDİ: scripts/tarih/siluet.py (araştırma §24). Elle değiştirmeyin.
// Yatay: 1° = {K:g} birim (gerçek açı, {AZ0:g}°–{AZ1:g}°). Dikey: arazi {EXV:g} kat abartılı; yapılar kendi oranlarıyla {S:g} kat büyük.
export const SIL_W = {X(AZ1):.0f};
export const SIL_TOP = {minY:.1f};
export const SIL_RIDGE = '{ridge}';
export type SilStep = 'bizans' | 'fatih' | 'bayezid' | 'sinan' | 'sultanahmet' | 'yenicami';
export const SIL_STEPS: readonly SilStep[] = ['bizans', 'fatih', 'bayezid', 'sinan', 'sultanahmet', 'yenicami'];
export interface SilBuilding {{
  id: string;
  name: string;
  year: string;
  step: SilStep;
  /** Salacak'tan pusula açısı (°) ve uzaklık (m); 3B bakışın ölçü denetimi bunlarla yapılır (Faz 12). */
  az: number;
  dist: number;
  /** En yüksek noktanın yerden yüksekliği (m): kubbe tepesi, gövde ya da en uzun minare. */
  tepeM: number;
  x: number;
  base: number;
  bodyH: number;
  bodyW: number;
  domeR: number;
  domeTop: number;
  mins: {{ dx: number; h: number; step: SilStep }}[];
}}
export const SIL_BUILDINGS: SilBuilding[] = {json.dumps(out, ensure_ascii=False, indent=2)};
"""
open(sys.argv[2], 'w').write(ts)
print('yazıldı', sys.argv[2], 'genişlik', X(AZ1), 'tepe', minY)
for o in out:
    print(o['id'], o['x'], o['base'], o['domeTop'], o['bodyW'])
