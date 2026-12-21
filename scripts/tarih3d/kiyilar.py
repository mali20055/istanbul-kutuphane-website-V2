# Kıyı durumları K0–K5 (Faz 5, K-66): bugünkü kara + yıla göre su olan parçalar, vektör olarak.
#
# usage: python3 -I scripts/tarih3d/kiyilar.py <glo30 çıktı klasörü> public/tarih/geo.json <çıktı.json> [önizleme.png]
#   <glo30 çıktı klasörü>: scripts/tarih/harita/glo30.py'nin z13_elev.npy dosyası (arazi_1453.py ile aynı)
#
# Çıktı (yerel metre, lib/tarih3d/geo.ts):
#   bugun     bugünkü kara halkaları (Copernicus GLO-30; Yenikapı'nın 2012–16 dolgusunun büyük bölümü yükseltide yok)
#   parcalar  bugün kara olup bir zaman su olan parçalar: liman havzaları ve kıyı dolguları; her birinde kara olduğu
#             yıl (karaYili; null = bilinmiyor), belirsiz aralık, kesinlik, not, alan ve halkalar
#   durumlar  anlatı için K0–K5 dönemleri (araştırma 15 §17 bölüm tablosu, 03 §liman tablosu)
# Yöntem ve sınırlar: kiyi.py başı. Lisans: Sémhur kıyısından türetildiği için CC BY-SA 4.0 (LISANS.txt).
import json, os, sys
import numpy as np
from scipy import ndimage as ndi

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ortak as O
import kiyi as K

DURUMLAR = [
    {'id': 'K0', 'ad': 'Neolitik koy', 'yil': [-6500, -700],
     'not': 'Lykos ağzında koy; Yenikapı’da MÖ 6. binyıl yerleşimi. Deniz seviyesi modellenmedi: kıyı K1 ile aynı çizilir (temsilî).'},
    {'id': 'K1', 'ad': 'Antik ve erken Bizans', 'yil': [-700, 1000],
     'not': 'Neorion ve Prosphorion açık; Julianus (362) ve Theodosius (4. yy sonu) limanları açılır.'},
    {'id': 'K2', 'ad': 'Orta Bizans', 'yil': [1000, 1300],
     'not': 'Prosphorion ~1000’de çamurla kapanmış; Theodosius limanı sığlaşıyor (12. yy’da kısmen kullanılıyor).'},
    {'id': 'K3', 'ad': 'Geç Bizans ve Osmanlı', 'yil': [1300, 1800],
     'not': 'Theodosius limanı Langa bostanı; Kontoskalion (Kadırga) açık, 1748’den sonra dolmaya başlar.'},
    {'id': 'K4', 'ad': 'Rıhtımlar çağı', 'yil': [1800, 1955],
     'not': 'Kadırga dolmuş; Sirkeci demiryolu (1871–73) ve Galata rıhtımı (1892–95).'},
    {'id': 'K5', 'ad': 'Bugün', 'yil': [1955, 2100],
     'not': 'Kennedy Caddesi sahil dolgusu (1956–59), Haliç kıyı parkları (1984–89), Yenikapı (2012–16).'},
]


def main():
    elev_dir, geo_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
    preview = sys.argv[4] if len(sys.argv) > 4 else None
    TW, TH, tx, tz, mpp = K.doku_izgarasi()
    Z = np.load(os.path.join(elev_dir, 'z13_elev.npy')).astype(np.float32)
    N13 = 8192 * 256
    TX, TZ = np.meshgrid(tx, tz)
    TLON, TLAT = O.to_ll(TX, TZ)
    c = (TLON + 180) / 360 * N13 - 4752 * 256 - 0.5
    r = (1 - np.arcsinh(np.tan(np.radians(TLAT))) / np.pi) / 2 * N13 - 3062 * 256 - 0.5
    E = ndi.map_coordinates(Z, [r, c], order=3, mode='nearest')
    modern = K.bugunku_kara(E, mpp)
    geo = json.load(open(geo_path))
    _, ps = K.parcalar(modern, geo, tx, tz, mpp)
    bugun = K.halkalar(modern, tx, tz, mpp, eps=5.0)
    parcalar = []
    for p in ps:
        hl = K.halkalar(p['mask'], tx, tz, mpp, eps=3.0)
        parcalar.append({
            'id': p['id'], 'ad': p['ad'], 'tur': p['tur'], 'karaYili': p['karaYili'],
            'belirsiz': list(p['belirsiz']) if p['belirsiz'] else None, 'kesinlik': p['kesinlik'], 'not': p['not_'],
            'alanHa': round(p['alan'] / 1e4, 1), 'halkalar': hl,
        })
    meta = {
        'kaynak': 'Bugünkü kara: Copernicus DEM GLO-30 (© DLR e.V. 2010–2014 ve © Airbus 2014–2018, ESA Copernicus; atıfla serbest). '
                  'Eski kıyı ve deniz surları: Sémhur, Wikimedia Commons (CC BY-SA 4.0), public/tarih/geo.json. '
                  'Tarihler: araştırma 03 (liman tablosu) ve 15 (K0–K5).',
        'lisans': 'CC BY-SA 4.0 (Sémhur kıyısından türev)',
        'yontem': 'Bugünkü kara Sémhur kıyısıyla kesilir; aradaki parçalar Marmara deniz surları ve liman ağzı çizgileriyle ayrılır: '
                  'bugünkü denize değen dolgu, değmeyen liman havzası. Ara kıyı uydurulmaz: parça ya su ya kara.',
        'sinir': 'Eski kıyı yalnız tarihî yarımada ve Galata’da; Haydarpaşa, Kadıköy, Beşiktaş dolguları ayrılmadı. '
                 'Hata payı: Sémhur çizimi ve 7,6 m ızgara, liman kıyılarında ±50–100 m. Yenikapı 2012–16 dolgusunun çoğu yükseltide yok.',
        'kural': 'Yıl < karaYili ise su; karaYili null ise 1900’den önce su. belirsiz aralığında su ama “belirsiz” çizilir.',
        'izgara_m': round(mpp, 2),
    }
    data = {'meta': meta, 'durumlar': DURUMLAR, 'bugun': bugun, 'parcalar': parcalar}
    json.dump(data, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('bugün halka', len(bugun), 'nokta', sum(len(h) for h in bugun), '| parça', len(parcalar),
          'nokta', sum(len(h) for p in parcalar for h in p['halkalar']), '→', out, os.path.getsize(out), 'bayt')
    if preview:
        from PIL import Image, ImageDraw
        S = 1024 / O.W
        im = Image.new('RGB', (1024, round(O.H * S)), (24, 34, 40))
        dr = ImageDraw.Draw(im)
        def P(h):
            return [((x + O.W / 2) * S, (z + O.H / 2) * S) for x, z in h]
        for h in bugun:
            dr.polygon(P(h), fill=(150, 125, 90))
        renk = {'liman': (60, 110, 160), 'dolgu': (200, 90, 60)}
        for p in parcalar:
            for h in p['halkalar']:
                dr.polygon(P(h), fill=renk[p['tur']])
        im.save(preview)


if __name__ == '__main__':
    main()
