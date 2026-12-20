# /tarih 3B sahnelerinin ortak koordinat sistemi (K-59). TypeScript eşi: lib/tarih3d/geo.ts (aynı sayılar).
# Yerel düzlem: kutunun ortası başlangıç, x doğuya, z güneye (three.js: y yukarı), birim metre.
# Eşdikdörtgen izdüşüm, cos(enlem0) ile; 15 km'lik kutuda hata ≤ ~10 m (kenarlarda).
import math, json, re

LON0, LON1 = 28.895, 29.080
LAT0, LAT1 = 40.975, 41.095
CLON, CLAT = (LON0 + LON1) / 2, (LAT0 + LAT1) / 2
MX = 111320.0 * math.cos(math.radians(CLAT))  # metre / derece boylam
MZ = 111_045.0                                 # 41° enlemde (WGS84: 111.0–111.1 km)
W = (LON1 - LON0) * MX
H = (LAT1 - LAT0) * MZ

def to_xz(lon, lat):
    return ((lon - CLON) * MX, -(lat - CLAT) * MZ)

def to_ll(x, z):
    return (CLON + x / MX, CLAT - z / MZ)

# geo.json dünya birimi: z14 pikseli (Web Mercator), başlangıç meta.world.x0/y0
def geo_world_ll(meta, x, y):
    n = 256 * 2 ** meta['z']
    X = meta['x0'] + x; Y = meta['y0'] + y
    return (X / n * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * Y / n)))))

def geo_paths(d):
    """SVG 'M x,y x,y ...' yolunu alt yollara böler (yalnız M ve düz çizgi)."""
    out = []
    for s in re.split(r'(?=M)', d):
        nums = [float(v) for v in re.findall(r'-?\d+\.?\d*', s)]
        if len(nums) >= 4:
            out.append(list(zip(nums[0::2], nums[1::2])))
    return out
