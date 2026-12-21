# /tarih 3B "bugünkü şehir" dokusu (Faz 13, K-74): OpenStreetMap bina izleri + GEM-15 yükseklik kestirimi.
#
#   python3 -I scripts/tarih3d/bugun.py <Istanbul.osm.pbf> <gem_klasoru> public/tarih3d/bugun [rapor.json]
#
# Girdiler:
#   - OSM: BBBike'ın İstanbul özütü (https://download.bbbike.org/osm/bbbike/Istanbul/Istanbul.osm.pbf, ODbL).
#   - GEM-15 v1.1 (Google, CC BY 4.0): w28s41 karosundan kutunun penceresi; `gem_klasoru` içinde
#     gem_dtm.npy (1 bant), gem_dsm.npy (2 bant: dsm, dsm %95) ve *.tf (pencere dönüşümü). `--gem-indir` ile
#     betik pencereyi kendisi okur (rasterio + /vsicurl/, dosya indirilmeden, ~10 MB aralık okuması).
#
# Çıktı: her bölge ve düzey için bir ikili dosya (`<bolge>.<bina|ada|kaba>.bin`, biçim aşağıda).
# Paketler: numpy shapely osmium rasterio pyproj (pip). Python her zaman -I ile çalıştırılır.
#
# İkili biçim (küçük sonlu; varint = LEB128, zz = zigzag varint):
#   'IST1' | u16 sürüm | u32 bina sayısı | f32 x0 | f32 z0 (dünyanın batı-kuzey köşesi, metre) | u8 adım (cm)
#   her bina: varint halka sayısı | u8 yükseklik (m) | u8 bayrak (bit 0–2 sınıf, bit 3–4 yükseklik kaynağı)
#             her halka: varint köşe sayısı | ilk köşe zz(x), zz(z) bölge köşesine göre | sonrakiler zz(dx), zz(dz)
#   İlk halka dış çizgi, kalanlar avlu (delik). Koordinat birimi `adım` santimetre.
import sys, os, json, math, struct
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import LON0, LON1, LAT0, LAT1, to_xz  # noqa: E402

ADIM_CM = 50  # 0,5 m ızgara
SADE_M = 0.6  # Douglas–Peucker toleransı
EN_AZ_M2 = 14.0
KAT_M = 3.1

# Sınıflar (bayrak bit 0–2): renk tonu için; ayrıntı lib/tarih3d/bugun.ts
SINIF = {'konut': 0, 'ticari': 1, 'kamu': 2, 'dini': 3, 'sanayi': 4, 'tarihi': 5}
KAYNAK = {'etiket': 0, 'kat': 1, 'gem': 2, 'varsayilan': 3}

DINI = {'mosque', 'church', 'cathedral', 'chapel', 'synagogue', 'religious', 'temple', 'shrine', 'monastery'}
KAMU = {'school', 'university', 'college', 'hospital', 'public', 'government', 'civic', 'kindergarten',
        'train_station', 'transportation', 'museum', 'fire_station', 'stadium', 'sports_hall', 'library'}
TICARI = {'commercial', 'retail', 'office', 'hotel', 'supermarket', 'kiosk', 'shop', 'mall'}
SANAYI = {'industrial', 'warehouse', 'garage', 'garages', 'hangar', 'shed', 'factory', 'service', 'storage_tank',
          'manufacture', 'depot'}
ATLA = {'roof', 'ruins', 'no', 'construction', 'collapsed', 'demolished', 'proposed', 'disused:yes', 'canopy',
        'carport', 'bridge', 'tent', 'container'}

# Bölgeler (K-74): belgesel ve Gez önce tarihî çekirdeği indirir; kalite seviyesi her bölgenin düzeyini seçer
# (lib/tarih3d/bugun.ts). Fatih: 1453 sur içi çokgeni 250 m genişletilmiş (kıyı dolguları dahil).
BOLGE_ADLARI = ['fatih', 'beyoglu', 'besiktas', 'uskudar', 'kadikoy', 'kuzey']
SUR_ICI_YOL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/tarih3d/1453/cizgiler.json')
# Boğaz'ın orta çizgisi (enlem, boylam), güneyden kuzeye; doğusu Anadolu yakası (kıyılardan ≥ 300 m uzak, kaba yeter)
BOGAZ = [(40.960, 28.995), (41.005, 28.998), (41.018, 29.004), (41.030, 29.008), (41.040, 29.018), (41.047, 29.035),
         (41.060, 29.046), (41.075, 29.053), (41.085, 29.0615), (41.110, 29.068)]


def bogaz_boylami(lat):
    for (a0, o0), (a1, o1) in zip(BOGAZ, BOGAZ[1:]):
        if a0 <= lat <= a1:
            return o0 + (o1 - o0) * (lat - a0) / (a1 - a0)
    return BOGAZ[-1][1] if lat > BOGAZ[-1][0] else BOGAZ[0][1]


def bolge_of(x, z, sur):
    from ortak import to_ll
    from shapely.geometry import Point
    lon, lat = to_ll(x, z)
    if lon > bogaz_boylami(lat):
        return 'uskudar' if lat >= 41.008 else 'kadikoy'
    if sur.contains(Point(x, z)):
        return 'fatih'
    if 41.018 <= lat < 41.045 and lon >= 28.955:
        return 'beyoglu'
    if lat >= 41.045 and lon >= 29.0:
        return 'besiktas'
    return 'kuzey'


def zz(v):
    return (v << 1) ^ (v >> 63)


def varint(out, v):
    while True:
        b = v & 0x7F
        v >>= 7
        if v:
            out.append(b | 0x80)
        else:
            out.append(b)
            return


def sayi(s):
    if s is None:
        return None
    s = s.strip().lower().replace(',', '.')
    for suf in (' m', 'm', ' meters', ' metre'):
        if s.endswith(suf):
            s = s[: -len(suf)].strip()
    try:
        v = float(s)
    except ValueError:
        return None
    return v if 0 < v < 400 else None


def sinif_of(t):
    b = t.get('building', 'yes')
    if t.get('historic') or t.get('heritage'):
        if b in DINI or t.get('amenity') == 'place_of_worship':
            return 'dini'
        return 'tarihi'
    if b in DINI or t.get('amenity') == 'place_of_worship':
        return 'dini'
    if b in KAMU or t.get('amenity') in KAMU:
        return 'kamu'
    if b in TICARI or t.get('shop') or t.get('tourism') == 'hotel':
        return 'ticari'
    if b in SANAYI:
        return 'sanayi'
    return 'konut'


def oku_osm(pbf):
    import osmium

    class H(osmium.SimpleHandler):
        def __init__(self):
            super().__init__()
            self.out = []

        def area(self, a):
            t = a.tags
            b = t.get('building')
            if not b or b in ATLA or t.get('location') == 'underground':
                return
            try:
                rings = []
                for outer in a.outer_rings():
                    o = [(n.lon, n.lat) for n in outer]
                    inn = [[(n.lon, n.lat) for n in inner] for inner in a.inner_rings(outer)]
                    rings.append((o, inn))
            except Exception:
                return
            if not rings:
                return
            tags = {k: t.get(k) for k in ('building', 'height', 'building:levels', 'min_height', 'amenity',
                                            'historic', 'heritage', 'shop', 'tourism', 'name')}
            self.out.append((a.orig_id(), a.from_way(), rings, tags))

    h = H()
    h.apply_file(pbf, locations=True, idx='flex_mem')
    return h.out


class Gem:
    def __init__(self, d):
        self.dtm = np.load(os.path.join(d, 'gem_dtm.npy'))[0]
        dsm = np.load(os.path.join(d, 'gem_dsm.npy'))
        self.dsm = dsm[0]
        self.p95 = dsm[1]
        tf = open(os.path.join(d, 'gem_dtm.tf')).read().split('\n')
        import ast
        self.a, self.b, self.c, self.d, self.e, self.f = ast.literal_eval(tf[0])  # rasterio Affine ilk 6 öğe
        from pyproj import Transformer
        self.tr = Transformer.from_crs('EPSG:4326', tf[1].strip(), always_xy=True)
        self.fark = self.dsm - self.dtm

    def piksel(self, lon, lat):
        X, Y = self.tr.transform(lon, lat)
        col = (X - self.c) / self.a
        row = (Y - self.f) / self.e
        return col, row

    def yukseklik(self, ll_ring, poly_xy, alan):
        """Ayak izi içindeki 15 m hücrelerde (DSM − DTM) medyanı; küçük izde merkezdeki hücre."""
        cols, rows = zip(*(self.piksel(lo, la) for lo, la in ll_ring))
        c0, c1 = int(math.floor(min(cols))), int(math.ceil(max(cols)))
        r0, r1 = int(math.floor(min(rows))), int(math.ceil(max(rows)))
        H, W = self.fark.shape
        if c1 < 0 or r1 < 0 or c0 >= W or r0 >= H:
            return None
        from shapely.geometry import Point, Polygon
        pp = Polygon(list(zip(cols, rows)))
        vals = []
        for r in range(max(0, r0), min(H, r1 + 1)):
            for c in range(max(0, c0), min(W, c1 + 1)):
                if pp.contains(Point(c + 0.5, r + 0.5)):
                    v = self.fark[r, c]
                    if np.isfinite(v):
                        vals.append(v)
        if not vals:
            cx = sum(cols) / len(cols)
            cy = sum(rows) / len(rows)
            r, c = int(cy), int(cx)
            if 0 <= r < H and 0 <= c < W:
                v = self.fark[r, c]
                if np.isfinite(v):
                    vals.append(v)
        if not vals:
            return None
        return float(np.median(vals))


def gem_indir(d):
    """Kutu dört GEM-15 karosuna düşüyor (28–29 / 29–30 D, 40–41 / 41–42 K); hepsi aynı UTM 35 ızgarasında (15 m,
    başlangıçlar 15'in katı), aynı pencere sınırıyla okunup ilk dolu değerle birleştirilir."""
    os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
    import rasterio
    from rasterio.windows import from_bounds
    from rasterio.warp import transform_bounds
    B = (LON0 - 0.005, LAT0 - 0.005, LON1 + 0.005, LAT1 + 0.005)
    for kind, bands in (('dtm', [1]), ('dsm', [1, 4])):
        birlesik = None
        for karo in ('w28s41', 'w29s41', 'w28s40', 'w29s40'):
            url = f'/vsicurl/https://storage.googleapis.com/climate-and-sustainability/gem-15_v1.1.0/p40_p20/{karo}/{kind}/zall/mosaic.tif'
            with rasterio.open(url) as src:
                b = transform_bounds('EPSG:4326', src.crs, *B)
                w = from_bounds(*b, transform=src.transform).round_offsets().round_lengths()
                a = src.read(bands, window=w, boundless=True, fill_value=np.nan)
                if birlesik is None:
                    birlesik, tf, crs = a, src.window_transform(w), src.crs
                else:
                    assert a.shape == birlesik.shape and str(src.crs) == str(crs)
                    birlesik = np.where(np.isfinite(birlesik), birlesik, a)
        np.save(os.path.join(d, f'gem_{kind}.npy'), birlesik)
        with open(os.path.join(d, f'gem_{kind}.tf'), 'w') as f:
            f.write(repr(tuple(tf)[:6]) + '\n' + str(crs))
        print('GEM-15', kind, birlesik.shape, 'dolu', round(float(np.isfinite(birlesik[0]).mean()), 3))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    pbf, gemd, out = args[0], args[1], args[2]
    rapor_yol = args[3] if len(args) > 3 else None
    os.makedirs(out, exist_ok=True)
    if '--gem-indir' in sys.argv:
        os.makedirs(gemd, exist_ok=True)
        gem_indir(gemd)
    from shapely.geometry import Polygon
    from shapely.validation import make_valid

    gem = Gem(gemd)
    ham = oku_osm(pbf)
    print('OSM bina alanı:', len(ham))

    binalar = []
    say = {'kutu_disi': 0, 'kucuk': 0, 'gecersiz': 0}
    kaynak_say = {k: 0 for k in KAYNAK}
    for oid, from_way, rings, t in ham:
        for o, inn in rings:
            if len(o) < 4:
                continue
            clon = sum(p[0] for p in o) / len(o)
            clat = sum(p[1] for p in o) / len(o)
            if not (LON0 < clon < LON1 and LAT0 < clat < LAT1):
                say['kutu_disi'] += 1
                continue
            oxy = [to_xz(lo, la) for lo, la in o]
            ixy = [[to_xz(lo, la) for lo, la in r] for r in inn if len(r) >= 4]
            p = Polygon(oxy, ixy)
            if not p.is_valid:
                p = make_valid(p)
                if p.geom_type == 'MultiPolygon':
                    p = max(p.geoms, key=lambda g: g.area)
                if p.geom_type != 'Polygon':
                    say['gecersiz'] += 1
                    continue
            p = p.simplify(SADE_M, preserve_topology=True)
            if p.is_empty or p.geom_type != 'Polygon' or p.area < EN_AZ_M2:
                say['kucuk'] += 1
                continue
            # yükseklik: etiket > kat > GEM-15 > varsayılan (2 kat)
            h = sayi(t.get('height'))
            kay = 'etiket'
            if h is None:
                kat = sayi(t.get('building:levels'))
                if kat is not None and kat < 80:
                    h, kay = kat * KAT_M + 1.0, 'kat'
            if h is None:
                g = gem.yukseklik(o, oxy, p.area)
                if g is not None and g > 2.5:
                    h, kay = g, 'gem'
            if h is None:
                h, kay = 2 * KAT_M + 0.8, 'varsayilan'
            h = max(3.0, min(255.0, h))
            kaynak_say[kay] += 1
            binalar.append({'p': p, 'h': int(round(h)), 's': SINIF[sinif_of(t)], 'k': KAYNAK[kay],
                            'cx': p.centroid.x, 'cz': p.centroid.y})
    print('işlenen bina:', len(binalar), say, kaynak_say)

    # bölgelere böl
    sur = Polygon(json.load(open(SUR_ICI_YOL))['sur_ici']).buffer(250)
    bolge_bina = {ad: [] for ad in BOLGE_ADLARI}
    for b in binalar:
        bolge_bina[bolge_of(b['cx'], b['cz'], sur)].append(b)

    rapor = {'bolgeler': {}, 'sayac': say, 'yukseklik_kaynagi': kaynak_say,
             'kaynak': {'osm': os.path.basename(pbf), 'gem': 'GEM-15 v1.1 w28s41, w29s41, w28s40, w29s40'}}
    for ad in BOLGE_ADLARI:
        bs = bolge_bina[ad]
        if not bs:
            continue
        r = {}
        for lod in ('bina', 'ada', 'kaba', 'uzak'):
            if (ad, lod) not in KULLANILAN:
                continue
            parca = bs if lod == 'bina' else adala(bs, *ADA[lod])
            veri, kose = yaz(parca)
            with open(os.path.join(out, f'{ad}.{lod}.bin'), 'wb') as f:
                f.write(veri)
            import gzip
            r[lod] = {'parca': len(parca), 'kose': kose, 'bayt': len(veri), 'gzip': len(gzip.compress(bytes(veri), 9))}
        hs = sorted(b['h'] for b in bs)
        r['yukseklik_medyan'] = hs[len(hs) // 2]
        r['yukseklik_p95'] = hs[int(len(hs) * 0.95)]
        rapor['bolgeler'][ad] = r
        print(ad, r)
    izgara = bolge_izgarasi(sur)
    with open(os.path.join(out, 'bolge.bin'), 'wb') as f:
        f.write(izgara)
    rapor['izgara_bayt'] = len(izgara)
    with open(os.path.join(out, 'LISANS.txt'), 'w') as f:
        f.write(LISANS)
    if rapor_yol:
        with open(rapor_yol, 'w') as f:
            json.dump(rapor, f, ensure_ascii=False, indent=1)


# Kalite seviyelerinin kullandığı dosyalar (lib/tarih3d/bugun.ts BUGUN_SECIMI ile aynı; birim test denetler).
KULLANILAN = {
    # Yüksek
    ('fatih', 'bina'), ('beyoglu', 'bina'), ('besiktas', 'ada'), ('uskudar', 'ada'), ('kadikoy', 'ada'), ('kuzey', 'kaba'),
    # Dengeli
    ('fatih', 'ada'), ('beyoglu', 'ada'), ('besiktas', 'kaba'), ('uskudar', 'kaba'), ('kadikoy', 'kaba'), ('kuzey', 'uzak'),
    # Dengeli, telefon (yarımada ve Beyoğlu Dengeli ile aynı)
    ('besiktas', 'uzak'), ('uskudar', 'uzak'), ('kadikoy', 'uzak'),
}

IZGARA_M = 100


def bolge_izgarasi(sur):
    """Bölge ızgarası (temsilî evlerin hangisinin bugünkü katmanla yer değiştireceği): 'ISB1' | u16 sürüm=1 | u16 w |
    u16 h | f32 X0 | f32 Z0 | f32 hücre (m) | u8 bölge sırası (BOLGE_ADLARI), satır satır kuzeyden güneye."""
    from ortak import W, H
    X0, Z0 = to_xz(LON0, LAT1)
    w, h = int(math.ceil(W / IZGARA_M)), int(math.ceil(H / IZGARA_M))
    out = bytearray(b'ISB1')
    out += struct.pack('<HHHfff', 1, w, h, X0, Z0, IZGARA_M)
    for j in range(h):
        for i in range(w):
            ad = bolge_of(X0 + (i + 0.5) * IZGARA_M, Z0 + (j + 0.5) * IZGARA_M, sur)
            out.append(BOLGE_ADLARI.index(ad))
    return bytes(out)

LISANS = '''public/tarih3d/bugun/ — /tarih 3B bugünkü şehir (Faz 13, K-74). Üreten betik: scripts/tarih3d/bugun.py.

<bölge>.<düzey>.bin (bina izleri; ada, kaba ada ve uzak kütleler), bolge.bin (100 m bölge ızgarası)
  © OpenStreetMap katkıcıları. Veri Open Database License (ODbL) 1.0 ile: https://www.openstreetmap.org/copyright
  Kaynak: BBBike İstanbul özütü (download.bbbike.org, Aralık 2026). Bu dosyalar OSM'den türetilmiş bir veritabanıdır
  ve ODbL 1.0 ile paylaşılır; sahnede çizilen görüntüler “üretilmiş eser”dir, künyede OSM atfı taşır.

  Bina yükseklikleri (OSM'de etiket yoksa): GEM-15 v1.1, “This dataset is produced by Google”, CC BY 4.0.
  https://developers.google.com/earth-engine/datasets/catalog/projects_climate-and-sustainability_assets_gem-15_v1_1
  Yükseklik = yüzey (DSM) − zemin (DTM), bina izinin içindeki 15 m hücrelerin ortancası.
'''


# Ada düzeyleri: (tampon m, sadeleştirme m, en küçük alan m², en küçük avlu m²). Tampon kadar açıp kapamak, aradaki
# 2 × tampon genişliğindeki sokakları kapatır: ada 6 m'ye kadar, kaba 12 m'ye kadar.
ADA = {'ada': (3.0, 3.5, 80.0, 600.0), 'kaba': (6.0, 6.0, 300.0, 2500.0), 'uzak': (12.0, 10.0, 1500.0, 8000.0)}


def adala(bs, tampon, sade, en_az, avlu):
    """Binaları 400 m hücrelerde birleştirip ada kütlesi yap; yükseklik üyelerin alanla ağırlıklı ortalaması."""
    from shapely.geometry import Polygon
    from shapely.ops import unary_union
    from shapely.strtree import STRtree
    hucre = {}
    for i, b in enumerate(bs):
        hucre.setdefault((int(b['cx'] // 400), int(b['cz'] // 400)), []).append(i)
    out = []
    for key in sorted(hucre):
        idx = hucre[key]
        polys = [bs[i]['p'] for i in idx]
        u = unary_union([q.buffer(tampon, join_style=2) for q in polys]).buffer(-tampon, join_style=2)
        geoms = [u] if u.geom_type == 'Polygon' else list(getattr(u, 'geoms', []))
        tree = STRtree(polys)
        for g in geoms:
            if g.geom_type != 'Polygon' or g.area < en_az:
                continue
            g = Polygon(g.exterior, [r for r in g.interiors if Polygon(r).area > avlu]).simplify(sade, preserve_topology=True)
            if g.is_empty or g.geom_type != 'Polygon' or g.area < en_az:
                continue
            uye = [idx[j] for j in tree.query(g)]
            if not uye:
                continue
            a = np.array([bs[i]['p'].area for i in uye])
            hh = np.array([bs[i]['h'] for i in uye])
            buyuk = bs[uye[int(a.argmax())]]
            out.append({'p': g, 'h': int(round(float((a * hh).sum() / a.sum()))), 's': buyuk['s'], 'k': buyuk['k'],
                        'cx': g.centroid.x, 'cz': g.centroid.y})
    return out


def yaz(bs):
    """İkili biçim (başlıktaki tarif). Köşe: bütün dünyanın batı-kuzey köşesi; bölgeler aynı başlangıcı paylaşır."""
    step = ADIM_CM / 100.0
    X0, Z0 = to_xz(LON0, LAT1)
    bs = sorted(bs, key=lambda b: (int((b['cz'] - Z0) // 250), int((b['cx'] - X0) // 250), b['cx']))
    out_b = bytearray()
    out_b += b'IST1' + struct.pack('<HIffB', 1, len(bs), X0, Z0, ADIM_CM)
    kose = 0
    for b in bs:
        p = b['p']
        halkalar = [list(p.exterior.coords)[:-1]] + [list(r.coords)[:-1] for r in p.interiors]
        halkalar = [h for h in halkalar if len(h) >= 3]
        varint(out_b, len(halkalar))
        out_b += struct.pack('<BB', max(1, min(255, b['h'])), (b['s'] & 7) | ((b['k'] & 3) << 3))
        for h in halkalar:
            varint(out_b, len(h))
            px = pz = None
            for x, z in h:
                qx = int(round((x - X0) / step))
                qz = int(round((z - Z0) / step))
                if px is None:
                    varint(out_b, zz(qx))
                    varint(out_b, zz(qz))
                else:
                    varint(out_b, zz(qx - px))
                    varint(out_b, zz(qz - pz))
                px, pz = qx, qz
                kose += 1
    return out_b, kose


if __name__ == '__main__':
    main()
