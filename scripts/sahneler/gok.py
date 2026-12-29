# Gökyüzü (Poly Haven, CC0): indir, güneşi bul, güneşi kırp (güneşi sahnede ayrı lamba verir), tarayıcı ve pişirme için yaz.
#   python gok.py            hepsi    ·    python gok.py gunduz aksam
import bpy, json, math, os, sys, urllib.request
import numpy as np
from PIL import Image
K = os.path.dirname(os.path.abspath(__file__)); ARA = K + '/.ara/gok/'; CIK = K + '/../../public/tarih/sahne/gok/'
GOK = {  # ad: (dosya, kullanım)
    'gunduz': 'kloofendal_48d_partly_cloudy_puresky', 'sabah': 'wasteland_clouds_puresky', 'yaz': 'sunflowers_puresky', 'acik': 'qwantani_puresky',
    'ogleden': 'table_mountain_2_puresky', 'aksam': 'kloppenheim_06_puresky', 'gunbatimi': 'belfast_sunset_puresky', 'safak': 'qwantani_dusk_2_puresky',
    'gundogumu': 'qwantani_sunrise_puresky', 'kapali': 'overcast_soil_puresky', 'gri': 'mud_road_puresky', 'sisli': 'kloofendal_28d_misty_puresky', 'gece': 'qwantani_moon_noon_puresky',
}
os.makedirs(ARA, exist_ok=True); os.makedirs(CIK, exist_ok=True)
bilgi_yolu = CIK + 'gok.json'; bilgi = json.load(open(bilgi_yolu)) if os.path.exists(bilgi_yolu) else {}
for ad in sys.argv[1:] or GOK:
    d = GOK[ad]; ham = ARA + d + '_2k.hdr'
    if not os.path.exists(ham):
        with urllib.request.urlopen(urllib.request.Request(f'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/{d}_2k.hdr', headers={'User-Agent': 'curl/8'}), timeout=60) as r: open(ham, 'wb').write(r.read())
    im = bpy.data.images.load(ham); im.colorspace_settings.name = 'Non-Color'; w, h = im.size
    a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1, :, :3].copy()   # üst satır başucu
    L = a @ np.array([.2126, .7152, .0722], np.float32)
    # Güneş: en parlak bölgenin ağırlık merkezi (üst yarıküre)
    U = L[:h // 2]; e = np.percentile(U, 99.97); ys, xs = np.where(U >= e); g = U[ys, xs]; y0, x0 = np.unravel_index(U.argmax(), U.shape)
    yak = (abs(ys - y0) < h * .04) & (np.minimum(abs(xs - x0), w - abs(xs - x0)) < w * .03); ys, xs, g = ys[yak], xs[yak], g[yak]
    sy, sx = (ys * g).sum() / g.sum(), (((xs - x0 + w // 2) % w - w // 2 + x0) * g).sum() / g.sum()
    yuk = 90 - (sy + .5) / h * 180; az = ((sx + .5) / w * 360) % 360     # az: görüntünün sol kenarından sağa derece
    # Gök ortalaması 1 birim ışınım verecek ölçek (düz yere düşen E = π olsun diye)
    th = (np.arange(h) + .5) / h * math.pi; dw = np.sin(th) * (math.pi / h) * (2 * math.pi / w)
    tav = max(6 * float(np.median(L[:h // 2])), 1e-4); k = np.minimum(1, tav / np.maximum(L, 1e-6))[..., None]; b = a * k
    # Güneş çevresindeki parıltıyı yumuşat (kırpık daire belli olmasın): kırpma zaten düz
    E = (b[:h // 2] * (np.cos(th[:h // 2]) * dw[:h // 2])[:, None, None]).sum((0, 1)); olc = math.pi / float(E @ [.2126, .7152, .0722]); b *= olc
    b[h // 2:] = np.minimum(b[h // 2:], np.percentile(b[:h // 2], 60))
    ust = float(np.percentile(b, 99.98)); s = (np.clip(b / ust, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8)
    Image.fromarray(s).save(CIK + ad + '.webp', quality=88, method=6)
    kucuk = np.asarray(Image.fromarray(s).resize((512, 256), Image.LANCZOS)).astype(np.float32) / 255
    np.save(ARA + ad + '.npy', (kucuk ** 2.2 * ust).astype(np.float32))
    uf = b[int(h * .47):h // 2].mean((0, 1)); say = lambda v: [round(float(x), 4) for x in v]
    bilgi[ad] = dict(kaynak=d, lisans='CC0 (Poly Haven)', ust=round(ust, 4), gunesAz=round(az, 2), gunesYuk=round(yuk, 2), ufuk=say(uf), tepe=say(b[:h // 8].mean((0, 1))), renk=say(E / E.max()))
    print(ad, bilgi[ad], os.path.getsize(CIK + ad + '.webp') // 1024, 'KB', flush=True); bpy.data.images.remove(im)
json.dump(bilgi, open(bilgi_yolu, 'w'), ensure_ascii=False, indent=1)
