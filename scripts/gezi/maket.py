"""V12 kamu derlemesinin konut izlerini belgeselin yerel düzlemine aktarır (pyproj)."""
import json
import math
import random
import struct
import sys
from pathlib import Path

from pyproj import Transformer

atlas = Path(sys.argv[1])
pin = json.loads((atlas / "kaynak/v11/surum.json").read_text())
town = atlas / "cache" / ("town-" + pin["kamu"])
assert (town / "done").read_text().strip() == pin["kamu"]
models = json.loads((town / "ortak/modeller.json").read_text())["modeller"]
proj = Transformer.from_crs(32635, 4326, always_xy=True)
dest = Path("public/gezi")
dest.mkdir(parents=True, exist_ok=True)
mx = 111320 * math.cos(math.radians(41.035))
for era in range(1, 5):
    folder, = town.glob(f"{era}-*")
    houses = []
    for tile in sorted((folder / "bolge").glob("*.json")):
        data = json.loads(tile.read_text())
        for i, x, _, z, yaw, scale, *_ in data.get("yapilar", {}).get("satir", []):
            key = data["modeller"][i]
            m = models[key]
            if m["tur"] not in ("ev", "konut", "dükkan", "dükkân", "dukkan") and "/konut/" not in key:
                continue
            x0, y0, z0, x1, y1, z1 = m["kutu"]
            a,b,c,d = m.get("govde") or [x0,z0,x1,z1]
            w, l, h = (c-a)*scale, (d-b)*scale, (y1-y0)*scale
            if not (2 < min(w,l) and max(w,l) < 32 and 2 < h < 32):
                continue
            ang = math.radians(yaw)
            dx, dz = (a+c)*scale/2, (b+d)*scale/2
            x += dx*math.cos(ang) + dz*math.sin(ang)
            z += dz*math.cos(ang) - dx*math.sin(ang)
            lon, lat = proj.transform(664000+x, 4542000-z)
            px, pz = (lon-28.9875)*mx, (41.035-lat)*111045
            houses.append(struct.pack("<hhhBBB",round(px*4),round(pz*4),round(((yaw-1.28+180)%360-180)*100),
                                      round(w*4),round(l*4),round(h*4)))
    assert len(houses)>100, folder
    # Örnekleme düzeyleri birbirinin alt kümesi, aynı sokak her açılışta aynı kalsın.
    random.Random(era).shuffle(houses)
    (dest / f"kent-{era}.bin").write_bytes(b"KNT1"+b"".join(houses))
    print(folder.name,len(houses))
