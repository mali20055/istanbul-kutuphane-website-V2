# Kıyı durumları K0–K5 (Faz 5, K-66): bugünkü kara ile Bizans kıyısı arasındaki parçalar ve kara oldukları yıllar.
# Modül: arazi_1453.py ve kiyilar.py kullanır. Koordinatlar ortak.py (yerel metre).
#
# Yöntem (raster, arazi dokusu ızgarasında ~7,6 m):
#   1. Bugünkü kara: Copernicus GLO-30 yükseltisi > 0,4 m (K-40).
#   2. Sémhur'un Bizans kıyısı (geo.json `eskikiyi`, CC BY-SA 4.0) bugünkü karayı keser; çizgiye değen,
#      ana kütleye bağlı olmayan 3 km²'den küçük parçalar o çizgiye göre denizdir (arazi_1453.py'nin eski kuralı).
#   3. Bu parçalar ayırıcı çizgilerle bölünür: Marmara kıyısında Sémhur'un deniz surları (`denizsurlari`; Haliç'te
#      surlar kıyının içinden geçtiği için kullanılmaz) ve liman ağızlarını kapatan kısa doğrular (AGIZLAR; ağzın
#      iki ucu Sémhur kıyısında, elle konmuş, temsilî). Bugünkü denize değen parça sonradan yapılmış **dolgu**,
#      değmeyen parça **liman** havzasıdır.
#   4. Her parçaya merkezine göre ad, kara olduğu yıl, kaynak ve kesinlik verilir (aşağıdaki tablolar).
# Bilinen sınır: Sémhur'un eski kıyısı yalnız tarihî yarımada ve Galata'da; Haydarpaşa, Kadıköy, Beşiktaş
# dolguları ayrılamaz (bugünkü kıyı kalır). Ara kıyılar uydurulmaz: bir parça ya su ya kara (araştırma 15 §(b)).
import json, math, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

import ortak as O

# Liman havzaları: (anahtar, ad, boylam aralığı, enlem aralığı, su olduğu son yıl, sığ/belirsiz aralık, kesinlik, not)
#   karaYili: bu yıldan sonra kara. None: ne zaman dolduğu bilinmiyor.
LIMANLAR = [
    ('theodosius', 'Theodosius (Eleutherios) Limanı', (28.936, 28.962), (40.998, 41.012), 1300, (1100, 1300), 'güçlü tahmin',
     '4. yy sonunda açıldı; Lykos alüvyonuyla 11. yy sonrası sığlaştı, 12. yy’da kısmen kullanılıyordu; 1453’te Langa '
     'bostanıydı. Kazı: Yenikapı 2004–2013. Kara oluş yılı yaklaşık.'),
    ('kontoskalion', 'Julianus / Sophia / Kontoskalion Limanı (Kadırga)', (28.962, 28.976), (40.999, 41.009), 1800, (1748, 1800),
     'güçlü tahmin', '362’de Julianus açtırdı, ~575’te genişletildi; Osmanlı’da Kadırga Limanı; 1748’den sonra doldurulmaya '
     'başlandı. Tamamen kara oluş yılı yaklaşık.'),
    ('prosphorion', 'Prosphorion Limanı', (28.977, 28.992), (41.011, 41.021), 1000, (900, 1000), 'güçlü tahmin',
     'Byzantion’dan beri; ~1000’de çamurla kapandı; 1457’de saray surunun içinde kaldı.'),
    ('neorion', 'Neorion Limanı', (28.966, 28.977), (41.011, 41.021), None, None, 'bilinmiyor',
     'Byzantion’dan beri; geç dönemde küçüldü. Ne zaman dolduğu bilinmiyor: 1453’e kadar Sémhur’daki gibi su, '
     '1453–1900 arası belirsiz, 1900’den sonra kara gösterilir.'),
]
# Dolgular (sur dışı, bugünkü denize değen): (anahtar, ad, boylam, enlem, kara yılı, kesinlik, not)
DOLGULAR = [
    ('yenikapi', 'Yenikapı dolgusu', (28.936, 28.966), (40.990, 41.010), 2013, 'belgeli',
     'Marmaray kazısından sonra 2012–2016’da denize dökülen toplanma alanı. Kıyı yolu şeridi 1957–59.'),
    ('kennedy', 'Kennedy Caddesi sahil dolgusu', (28.900, 29.000), (40.975, 41.012), 1959, 'belgeli',
     'Sahil yolu 1956–59’da surların önüne doldurularak açıldı.'),
    ('karakoy', 'Karaköy (Galata) rıhtımı', (28.970, 28.990), (41.023, 41.031), 1895, 'belgeli',
     'Galata rıhtımı 1892–1895.'),
    ('tophane', 'Tophane–Salıpazarı kıyısı', (28.985, 29.002), (41.028, 41.042), 1957, 'temsilî',
     'Salıpazarı rıhtımı ve liman alanı 20. yy ortası; yıl doğrulanmadı.'),
    ('eminonu', 'Eminönü–Sirkeci kıyısı', (28.966, 28.990), (41.012, 41.022), 1890, 'güçlü tahmin',
     'Demiryolu 1871–73 ve Sirkeci garı (1890) sahili doldurdu; Eminönü meydanı 1950’lerde genişledi. Yıl yaklaşık.'),
    ('halic', 'Haliç kıyı parkları', (28.930, 29.000), (41.020, 41.050), 1986, 'belgeli',
     'Haliç kıyısının 1984–1989 temizlik ve düzenlemesinde kıyı yolu ve parklar için yapılan dolgu.'),
]
# Liman ağızları: (enlem, boylam) çiftleri; havzayı dış dolgudan ayırır (Sémhur kıyısının ağız uçlarından ölçüldü)
AGIZLAR = [
    ((41.00280, 28.95440), (41.00445, 28.95410)),  # Theodosius: doğu mendireğinin ucu → kıyı
    ((41.01750, 28.97460), (41.01660, 28.97730)),  # Neorion
    ((41.01670, 28.97710), (41.01620, 28.98180)),  # Prosphorion
]
SUR_ENLEM_UST = 41.010  # bu enlemin güneyindeki (Marmara) deniz surları ayırıcı
YENIKAPI_SERIT_M = 140  # Yenikapı parçasında surdan bu kadar uzağa kadar 1957–59 kıyı yolu sayılır


def doku_izgarasi(TW=2048):
    TH = round(TW * O.H / O.W)
    tx = -O.W / 2 + (np.arange(TW) + 0.5) * O.W / TW
    tz = -O.H / 2 + (np.arange(TH) + 0.5) * O.H / TH
    return TW, TH, tx, tz, O.W / TW


CIZGILER = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'tarih3d', '1453', 'cizgiler.json')


def bugunku_kara(E, mpp):
    """Yükseltiden bugünkü kara. Sur içinde (300 m payla) açık denize bağlı olmayan çukurlar (Yenikapı kazı
    çukuru gibi deniz seviyesinin altında kalan kazı alanları) kara sayılır; uzaktaki göletlere, derelere dokunulmaz."""
    land = ndi.gaussian_filter(E, 0.8) > 0.4
    TH, TW = land.shape
    img = Image.new('L', (TW, TH), 0)
    ImageDraw.Draw(img).polygon([((x + O.W / 2) / O.W * TW, (z + O.H / 2) / O.H * TH)
                                 for x, z in json.load(open(CIZGILER))['sur_ici']], fill=255)
    # sur hattının dışındaki limanlar da (Theodosius havzası Marmara surlarının dibinde) kapsansın: ~300 m pay
    sur_ici = ndi.binary_dilation(np.array(img) > 0, iterations=max(1, round(300 / mpp)))
    lab, n = ndi.label(~land)
    if n:
        kenar = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])).tolist())
        ici = ndi.sum(sur_ici, lab, index=np.arange(1, n + 1))
        sizes = ndi.sum(np.ones_like(lab), lab, index=np.arange(1, n + 1))
        for i in range(1, n + 1):
            if i not in kenar and ici[i - 1] > 0.5 * sizes[i - 1]:
                land |= lab == i
    return land


def cizgi_maskesi(geo, ad, TW, TH, width=3):
    meta = geo['meta']['world']
    img = Image.new('L', (TW, TH), 0)
    dr = ImageDraw.Draw(img)
    for sub in O.geo_paths(geo['layers'][ad]['d']):
        pts = []
        for x, y in sub:
            lon, lat = O.geo_world_ll(meta, x, y)
            X, Zm = O.to_xz(lon, lat)
            pts.append(((X + O.W / 2) / O.W * TW, (Zm + O.H / 2) / O.H * TH))
        dr.line(pts, fill=255, width=width)
    return np.array(img) > 0


def _icinde(lon, lat, lo, la):
    return lo[0] <= lon <= lo[1] and la[0] <= lat <= la[1]


def parcalar(modern, geo, tx, tz, mpp):
    """Bugünkü kara maskesi → (fark maskesi, parça listesi). Her parça: dict + 'mask'."""
    TH, TW = modern.shape
    barrier = cizgi_maskesi(geo, 'eskikiyi', TW, TH, 3)
    lab, n = ndi.label(modern & ~barrier)
    sizes = ndi.sum(np.ones_like(lab), lab, index=np.arange(1, n + 1))
    touch = ndi.binary_dilation(barrier, iterations=2)
    fark = np.zeros_like(modern)
    A_MAX = 3.0e6 / (mpp * mpp)
    for i in range(1, n + 1):
        if sizes[i - 1] < A_MAX:
            comp = lab == i
            if (comp & touch).any():
                fark |= comp
    wall = ndi.binary_dilation(cizgi_maskesi(geo, 'denizsurlari', TW, TH, 3), iterations=1)
    lat_satir = O.to_ll(0.0, tz)[1]  # satır başına enlem
    wall &= (lat_satir < SUR_ENLEM_UST)[:, None]
    img = Image.new('L', (TW, TH), 0)
    dr = ImageDraw.Draw(img)
    for a, b in AGIZLAR:
        pa = [((O.to_xz(lo, la)[0] + O.W / 2) / O.W * TW, (O.to_xz(lo, la)[1] + O.H / 2) / O.H * TH) for la, lo in (a, b)]
        # uçları 4 piksel (~30 m) uzat: ağız çizgisi kıyı çizgisine kesin değsin
        (x0, y0), (x1, y1) = pa
        L = math.hypot(x1 - x0, y1 - y0) or 1.0
        ux, uy = (x1 - x0) / L * 4, (y1 - y0) / L * 4
        dr.line([(x0 - ux, y0 - uy), (x1 + ux, y1 + uy)], fill=255, width=4)
    wall |= np.array(img) > 0
    sub, m = ndi.label(fark & ~wall)
    # surun kendi pikselleri en yakın parçaya
    if m:
        idx = ndi.distance_transform_edt(sub == 0, return_distances=False, return_indices=True)
        sub_full = sub[idx[0], idx[1]]
        sub = np.where(fark, sub_full, 0)
    # bugünkü denize değme: deniz, ayırıcı çizgilerin içinden geçmeden 2 piksel genişletilir
    sea_touch = ndi.binary_dilation(~modern, iterations=2, mask=~wall)
    wall_dist = ndi.distance_transform_edt(~wall) * mpp
    out = []
    for i in range(1, m + 1):
        mk = sub == i
        a = mk.sum() * mpp * mpp
        ys, xs = np.nonzero(mk)
        lon, lat = O.to_ll(tx[int(xs.mean())], tz[int(ys.mean())])
        dis = bool((mk & sea_touch).any())
        out.append({'mask': mk, 'alan': a, 'lon': lon, 'lat': lat, 'dis': dis})
    # adlandır; aynı ada düşen parçaları birleştir
    secili = {}
    diger = dict(id='dolgu_diger', ad='Öteki kıyı parçaları', tur='dolgu', karaYili=1960, belirsiz=None, kesinlik='temsilî',
                 not_='Bugünkü kıyının Sémhur kıyısından taşan küçük parçaları ve adı konmamış iç kıvrımlar; yıl temsilî.')
    for p in out:
        if not p['dis']:
            for k, ad, lo, la, kara, belirsiz, kes, notu in LIMANLAR:
                if _icinde(p['lon'], p['lat'], lo, la) and p['alan'] >= 5000:
                    _ekle(secili, k, p['mask'], dict(id=k, ad=ad, tur='liman', karaYili=kara, belirsiz=belirsiz,
                                                     kesinlik=kes, not_=notu))
                    break
            else:  # adı konmamış küçük iç kıvrım (Sémhur çiziminin tırtığı)
                _ekle(secili, 'dolgu_diger', p['mask'], dict(diger))
        else:
            for k, ad, lo, la, kara, kes, notu in DOLGULAR:
                if _icinde(p['lon'], p['lat'], lo, la):
                    if k == 'yenikapi':
                        serit = p['mask'] & (wall_dist <= YENIKAPI_SERIT_M)
                        _ekle(secili, 'kennedy', serit, None)
                        _ekle(secili, k, p['mask'] & ~serit, dict(id=k, ad=ad, tur='dolgu', karaYili=kara, belirsiz=None,
                                                                    kesinlik=kes, not_=notu))
                    else:
                        _ekle(secili, k, p['mask'], dict(id=k, ad=ad, tur='dolgu', karaYili=kara, belirsiz=None,
                                                         kesinlik=kes, not_=notu))
                    break
            else:
                _ekle(secili, 'dolgu_diger', p['mask'], dict(diger))
    if 'kennedy' in secili and secili['kennedy']['bilgi'] is None:
        k, ad, lo, la, kara, kes, notu = DOLGULAR[1]
        secili['kennedy']['bilgi'] = dict(id=k, ad=ad, tur='dolgu', karaYili=kara, belirsiz=None, kesinlik=kes, not_=notu)
    son = []
    for k, v in secili.items():
        b = dict(v['bilgi'])
        b['mask'] = v['mask']
        b['alan'] = float(v['mask'].sum() * mpp * mpp)
        son.append(b)
    son.sort(key=lambda b: (b['tur'], b['id']))
    return fark, son


def _ekle(secili, k, mask, bilgi):
    if not mask.any():
        return
    if k in secili:
        secili[k]['mask'] = secili[k]['mask'] | mask
        if secili[k]['bilgi'] is None and bilgi is not None:
            secili[k]['bilgi'] = bilgi
    else:
        secili[k] = {'mask': mask, 'bilgi': bilgi}


def su_mu(p, yil):
    """Parça bu yılda su mu? (belirsiz aralıkta da su sayılır; çizimde ayrıca işaretlenir)"""
    if p['karaYili'] is None:  # bilinmiyor: 1453'e kadar su, 1900'den sonra kara
        return yil < 1900
    return yil < p['karaYili']


def kara(modern, parcalar_, yil):
    su = np.zeros_like(modern)
    for p in parcalar_:
        if su_mu(p, yil):
            su |= p['mask']
    return modern & ~su


def halkalar(mask, tx, tz, mpp, eps):
    """Maskenin sınırlarını kapalı halkalara çevir (piksel kenarları boyunca), Douglas–Peucker ile sadeleştir.
    Dönüş: [[(x, z), ...], ...] yerel metre; dış halkalar ekranda saat yönünde (kara sağda), delikler ters."""
    m = np.pad(mask.astype(bool), 1)
    H_, W_ = m.shape
    x0 = tx[0] - mpp / 2 - mpp  # dolgu yüzünden bir piksel kaydır
    z0 = tz[0] - mpp / 2 - mpp
    nxt = {}
    def add(a, b):
        nxt.setdefault(a, []).append(b)
    # üst: kara (r,c), deniz (r-1,c): (r,c)→(r,c+1)
    rs, cs = np.nonzero(m[1:, :] & ~m[:-1, :]); rs = rs + 1
    for r, c in zip(rs.tolist(), cs.tolist()):
        add((r, c), (r, c + 1))
    # alt: kara (r,c), deniz (r+1,c): (r+1,c+1)→(r+1,c)
    rs, cs = np.nonzero(m[:-1, :] & ~m[1:, :])
    for r, c in zip(rs.tolist(), cs.tolist()):
        add((r + 1, c + 1), (r + 1, c))
    # sol: kara (r,c), deniz (r,c-1): (r+1,c)→(r,c)
    rs, cs = np.nonzero(m[:, 1:] & ~m[:, :-1]); cs = cs + 1
    for r, c in zip(rs.tolist(), cs.tolist()):
        add((r + 1, c), (r, c))
    # sağ: kara (r,c), deniz (r,c+1): (r,c+1)→(r+1,c+1)
    rs, cs = np.nonzero(m[:, :-1] & ~m[:, 1:])
    for r, c in zip(rs.tolist(), cs.tolist()):
        add((r, c + 1), (r + 1, c + 1))
    rings = []
    while nxt:
        start = next(iter(nxt))
        ring = [start]
        cur = start
        prev = None
        while True:
            outs = nxt.get(cur)
            if not outs:
                break
            if len(outs) > 1 and prev is not None:
                # sıkışma noktası: sağa dönen kenarı seç (kara 4-komşulukla bağlı kalsın)
                dr, dc = cur[0] - prev[0], cur[1] - prev[1]
                right = (dc, -dr)
                k = next((i for i, o in enumerate(outs) if (o[0] - cur[0], o[1] - cur[1]) == right), 0)
            else:
                k = 0
            n = outs.pop(k)
            if not outs:
                del nxt[cur]
            prev, cur = cur, n
            if cur == start:
                break
            ring.append(cur)
        if len(ring) >= 4:
            pts = np.array([(x0 + c * mpp, z0 + r * mpp) for r, c in ring])
            sp = _dp_halka(pts, eps)
            if len(sp) >= 3:
                rings.append([(round(float(x), 1), round(float(z), 1)) for x, z in sp])
    return rings


def _dp(pts, eps):
    if len(pts) < 3:
        return pts
    keep = np.zeros(len(pts), bool); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        if j <= i + 1:
            continue
        a, b = pts[i], pts[j]
        ab = b - a
        L = np.hypot(*ab)
        seg = pts[i + 1:j] - a
        d = np.abs(ab[0] * seg[:, 1] - ab[1] * seg[:, 0]) / L if L > 0 else np.hypot(seg[:, 0], seg[:, 1])
        k = int(np.argmax(d))
        if d[k] > eps:
            keep[i + 1 + k] = True
            stack += [(i, i + 1 + k), (i + 1 + k, j)]
    return pts[keep]


def _dp_halka(pts, eps):
    # kapalı halkayı en uzak iki noktadan ikiye böl
    d = np.hypot(*(pts - pts[0]).T)
    k = int(np.argmax(d))
    a = _dp(pts[:k + 1], eps)
    b = _dp(np.vstack([pts[k:], pts[:1]]), eps)
    return np.vstack([a[:-1], b[:-1]])
