# Şehrin yer listesi (gazetteer, Faz 5, K-66): Wikidata'dan kutudaki tarihî yapılar, konumları ve yılları.
#
# usage: python3 -I scripts/tarih3d/yerler.py <çıktı.json> [ham.json]
#   ham.json verilirse ve varsa sorgu yapılmaz, dosyadan okunur (yoksa sorgu sonucu oraya yazılır).
#
# Wikidata verisi CC0. Sorgu: kutudaki (ortak.py) koordinatlı ögelerden türü aşağıdaki beyaz listede olanlar
# ve Pleiades kimliği (P1584) taşıyanlar; yapım (P571) ve yıkım/sona eriş (P576) tarihleri kesinlikleriyle.
# Kesinlik: 0 yıl, 1 on yıl, 2 yüzyıl, 3 bin yıl (Wikidata timePrecision 9, 8, 7, 6).
#
# Sınırlar (rapora ve sayfaya yazılır): Wikidata'da konumu olmayan ya da yanlış olan Bizans yapıları var
# (Pleiades da eksik, araştırma 03 §Kısaca 7); kaybolmuş yapıların çoğunun konumu yaklaşık. 1960 sonrası
# yapılar ve yalnız “mimari yapı/bina” diye işaretlenip yapım yılı olmayanlar alınmaz.
import json, math, os, sys, time, urllib.parse, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ortak as O

UA = 'Mozilla/5.0 (compatible; one-off-script/1.0)'

# Tür grupları: anahtar, Türkçe ad, Wikidata sınıfları. Sıra sayfadaki süzgeç sırası.
TURLER = [
    ('cami', 'Cami ve mescit', ['Q32815', 'Q1454820', 'Q1238457', 'Q6028970']),
    ('kilise', 'Kilise, manastır, havra', ['Q16970', 'Q2031836', 'Q1088552', 'Q108325', 'Q44613', 'Q160742', 'Q34627',
                                            'Q1371047', 'Q24398318']),
    ('su', 'Su yapıları', ['Q838858', 'Q93429857', 'Q474', 'Q483453', 'Q2914485', 'Q1630622', 'Q388006', 'Q135408866',
                           'Q119168232', 'Q43483']),
    ('sur', 'Sur, kapı, kule', ['Q57346', 'Q82117', 'Q854429', 'Q12518']),
    ('saray', 'Saray, köşk, konak', ['Q16560', 'Q135408651', 'Q136126382', 'Q522124', 'Q2142647', 'Q1802963']),
    ('turbe', 'Türbe ve mezarlık', ['Q838159', 'Q162875', 'Q321053', 'Q6034438', 'Q39614']),
    ('kamu', 'Medrese, hamam, han, çarşı', ['Q132834', 'Q61073315', 'Q31191243', 'Q7075', 'Q856584', 'Q833913', 'Q12810851',
                                             'Q28077', 'Q785952', 'Q256020', 'Q186347', 'Q829896', 'Q6024068', 'Q219760',
                                             'Q71974', 'Q2302791', 'Q5221946', 'Q464780', 'Q131263', 'Q6064493', 'Q1254933',
                                             'Q190928', 'Q44782', 'Q283202']),
    ('anit', 'Anıt ve kalıntı', ['Q1930585', 'Q170980', 'Q1062780', 'Q14752696', 'Q109607', 'Q19860854', 'Q839954',
                                 'Q15661340', 'Q853854', 'Q39715', 'Q1081138']),
    ('yapi', 'Öteki tarihî yapılar', ['Q35112127', 'Q875016', 'Q811979', 'Q41176']),
    ('ad', 'Antik yer adları (Pleiades)', []),
]
# Bu sınıflar çok genel: yalnız yapım yılı 1924'ten önceyse ya da Pleiades'te varsa alınır.
GENEL = {'Q811979', 'Q41176'}
YIKIK = {'Q109607', 'Q19860854'}  # kendisi “harabe/yıkılmış” diyen sınıflar
YIKIK_BINA = {'Q19860854'}
# Şehrin kendisi ya da bütün bir yarımada: haritada nokta olarak anlamsız
ATLA = {'Q406', 'Q16869', 'Q23725'}
SON_YIL = 1960
# Başka yerde yapılıp şehre getirilmiş anıtlar: Wikidata yapım yılı ilk yapımı tutar, haritada şehre geliş sayılır
TASINMIS = {
    'Q763854': (390, 0, 'Mısır’da MÖ 15. yüzyılda (III. Thutmosis) dikildi; I. Theodosius 390’da Hippodrom’a diktirdi.'),
    'Q588892': (320, 1, 'Delfi’de MÖ 479’da Plataia zaferi için döküldü; I. Konstantinos 320’lerde Hippodrom’a getirtti.'),
}

# Yapım yılı çoğu ögede yok (Ara 2026: ~5.600 yerin ~300'ünde). Kaba dönem (donem) zaman süzgecine yeter:
#   1 antik/Bizans (üsluptan ya da Pleiades'ten), 2 Osmanlı (üsluptan), 3 Osmanlı (türünden tahmin: cami, türbe,
#   çeşme, medrese… İstanbul'da 1453 sonrası; kilise sınıfı da taşıyan dönüştürülmüş yapılar hariç),
#   4 19.–20. yy (üsluptan: neoklasik, eklektik, Art Nouveau, Birinci Ulusal…), 0 bilinmiyor.
USLUP = {
    'Q47591': 1, 'Q223750': 1, 'Q163687': 1,
    'Q527449': 2, 'Q108760735': 2, 'Q212940': 2, 'Q840829': 2, 'Q122960': 2, 'Q37853': 2,
    'Q2479493': 4, 'Q54111': 4, 'Q966571': 4, 'Q6095546': 4, 'Q186363': 4, 'Q191105': 4, 'Q1295040': 4,
    'Q911397': 4, 'Q502163': 4, 'Q14378': 4, 'Q173782': 4, 'Q192068': 4, 'Q615196': 4, 'Q19311731': 4,
    'Q264649': 4, 'Q2600188': 4,
}
MODERN_USLUP = {'Q595448'}  # postmodern: alınmaz
OSMANLI_TUR = {'Q32815', 'Q1454820', 'Q1238457', 'Q6028970', 'Q838159', 'Q6034438', 'Q132834', 'Q61073315', 'Q31191243',
               'Q833913', 'Q12810851', 'Q28077', 'Q785952', 'Q2914485', 'Q1630622', 'Q483453', 'Q388006', 'Q135408866',
               'Q119168232', 'Q2302791', 'Q71974', 'Q5221946', 'Q186347', 'Q256020', 'Q829896', 'Q6024068', 'Q2142647',
               'Q522124', 'Q136126382', 'Q135408651'}
HRISTIYAN = {'Q16970', 'Q2031836', 'Q1088552', 'Q108325', 'Q44613', 'Q160742'}

SORGU = """
SELECT ?item ?coord ?c ?inc ?incp ?dis ?disp ?pl ?st ?tr ?en WHERE {
  SERVICE wikibase:box { ?item wdt:P625 ?coord .
    bd:serviceParam wikibase:cornerSouthWest "Point(%(lon0)s %(lat0)s)"^^geo:wktLiteral .
    bd:serviceParam wikibase:cornerNorthEast "Point(%(lon1)s %(lat1)s)"^^geo:wktLiteral . }
  { VALUES ?c { %(siniflar)s } ?item wdt:P31 ?c . } UNION { ?item wdt:P1584 ?pl0 . ?item wdt:P31 ?c . }
  OPTIONAL { ?item p:P571/psv:P571 [ wikibase:timeValue ?inc ; wikibase:timePrecision ?incp ] }
  OPTIONAL { ?item p:P576/psv:P576 [ wikibase:timeValue ?dis ; wikibase:timePrecision ?disp ] }
  OPTIONAL { ?item wdt:P1584 ?pl }
  OPTIONAL { ?item wdt:P149 ?st }
  OPTIONAL { ?item rdfs:label ?tr FILTER(LANG(?tr) = "tr") }
  OPTIONAL { ?item rdfs:label ?en FILTER(LANG(?en) = "en") }
}"""


def sorgula():
    sinif = ' '.join('wd:' + q for _, _, qs in TURLER for q in qs)
    q = SORGU % {'lon0': O.LON0, 'lat0': O.LAT0, 'lon1': O.LON1, 'lat1': O.LAT1, 'siniflar': sinif}
    data = urllib.parse.urlencode({'query': q}).encode()
    req = urllib.request.Request('https://query.wikidata.org/sparql', data=data, headers={
        'User-Agent': UA, 'Accept': 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded'})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.load(r)


KES = {9: 0, 8: 1, 7: 2, 6: 3}


def yil(t, p):
    """'+1453-05-29T00:00:00Z' → (1453, kesinlik). Kesinlik yıldan kabaysa (yüzyıl…) yıl dönemin başı olur."""
    if not t:
        return None
    s = t['value']
    neg = s.startswith('-')
    y = int(s.lstrip('+-').split('-')[0])
    y = -y if neg else y
    k = KES.get(int(p['value']) if p else 9, 3 if int(p['value']) < 6 else 0)
    if k == 2:  # yüzyıl: Wikidata yüzyılın içindeki bir yılı tutar → yüzyılın ilk yılı
        c = math.ceil(y / 100) if y > 0 else math.floor(y / 100)
        y = (c - 1) * 100 + 1 if y > 0 else c * 100
    elif k == 3:
        m = math.ceil(y / 1000) if y > 0 else math.floor(y / 1000)
        y = (m - 1) * 1000 + 1 if y > 0 else m * 1000
    elif k == 1:
        y = y // 10 * 10
    return (y, k)


def main():
    out = sys.argv[1]
    ham = sys.argv[2] if len(sys.argv) > 2 else None
    if ham and os.path.exists(ham):
        res = json.load(open(ham))
    else:
        t0 = time.time()
        res = sorgula()
        print('sorgu', f'{time.time() - t0:.1f} sn')
        if ham:
            json.dump(res, open(ham, 'w'))
    grup = {q: k for k, _, qs in TURLER for q in qs}
    sira = {k: i for i, (k, _, _) in enumerate(TURLER)}
    ogeler = {}
    for b in res['results']['bindings']:
        qid = b['item']['value'].rsplit('/', 1)[-1]
        o = ogeler.setdefault(qid, {'c': set(), 'inc': [], 'dis': [], 'pl': None, 'tr': None, 'en': None, 'xy': None, 'st': set()})
        if b.get('c'):
            o['c'].add(b['c']['value'].rsplit('/', 1)[-1])
        if b.get('inc'):
            v = yil(b['inc'], b.get('incp'))
            if v and v not in o['inc']:
                o['inc'].append(v)
        if b.get('dis'):
            v = yil(b['dis'], b.get('disp'))
            if v and v not in o['dis']:
                o['dis'].append(v)
        if b.get('pl'):
            o['pl'] = b['pl']['value']
        if b.get('st'):
            o['st'].add(b['st']['value'].rsplit('/', 1)[-1])
        if b.get('tr'):
            o['tr'] = b['tr']['value']
        if b.get('en'):
            o['en'] = b['en']['value']
        if o['xy'] is None:
            lon, lat = (float(v) for v in b['coord']['value'][6:-1].split())
            o['xy'] = O.to_xz(lon, lat)
    yerler = []
    say = {}
    for qid, o in ogeler.items():
        gs = sorted({grup[c] for c in o['c'] if c in grup}, key=lambda k: sira[k])
        if not gs and not o['pl']:
            continue
        tur = gs[0] if gs else 'ad'  # Pleiades'te olup türü listede olmayan: antik yer adı (köy, burun, liman adı)
        inc = min(o['inc']) if o['inc'] else None
        if qid in TASINMIS:
            inc = TASINMIS[qid][:2]
        dis = max(o['dis']) if o['dis'] else None
        # Yıkımdan sonra yeniden yapılmış (Ayasofya: 532 yıkım, 537 yapım): yıkım yılı ayakta olanı gizlemesin
        if dis and o['inc'] and dis[0] < max(o['inc'])[0]:
            dis = None
        if qid in ATLA:
            continue
        # “yıkılmış bina” yalnızsa yakın dönemin yıkımları da gelir (stadyum, otel): tarihî iz yoksa alma
        if (o['c'] & grup.keys()) <= (YIKIK_BINA | GENEL) and not o['pl'] \
                and not ((inc and inc[0] < 1924) or (dis and dis[0] < 1924)):
            continue
        genel = all(c in GENEL for c in o['c'] if c in grup)
        if gs and genel and not o['pl'] and not (inc and inc[0] < 1924):
            continue
        if inc and inc[0] > SON_YIL:
            continue
        if o['st'] & MODERN_USLUP:
            continue
        ds = {USLUP[u] for u in o['st'] if u in USLUP}
        if ds:
            donem = min(ds)
        elif o['pl'] or (o['c'] & YIKIK and tur == 'anit' and not (o['c'] & OSMANLI_TUR)):
            donem = 1 if o['pl'] else 0
        elif (o['c'] & OSMANLI_TUR) and not (o['c'] & HRISTIYAN):
            donem = 3
        else:
            donem = 0
        ad = o['tr'] or o['en']
        if not ad or ad == qid:
            continue
        x, z = o['xy']
        if abs(x) > O.W / 2 or abs(z) > O.H / 2:
            continue
        yikik = 1 if (o['c'] & YIKIK) else 0
        yerler.append([int(qid[1:]), round(x), round(z), sira[tur], ad,
                       inc[0] if inc else None, inc[1] if inc else None,
                       dis[0] if dis else None, dis[1] if dis else None,
                       int(o['pl']) if o['pl'] and o['pl'].isdigit() else None, yikik, donem])
        say[tur] = say.get(tur, 0) + 1
    yerler.sort(key=lambda r: (r[3], r[4]))
    meta = {
        'kaynak': 'Wikidata (CC0), https://www.wikidata.org; sorgu tarihi ' + time.strftime('%Y-%m-%d'),
        'alanlar': ['wikidata', 'x', 'z', 'tur', 'ad', 'yapim', 'yapimKesinlik', 'yikim', 'yikimKesinlik', 'pleiades', 'yikik', 'donem'],
        'donem': '0 bilinmiyor, 1 antik/Bizans (üslup ya da Pleiades), 2 Osmanlı (üslup), 3 Osmanlı (türünden tahmin), 4 19.–20. yy (üslup)',
        'kesinlik': '0 yıl, 1 on yıl, 2 yüzyıl (yıl = yüzyılın ilk yılı), 3 bin yıl',
        'koordinat': 'yerel metre düzlemi (lib/tarih3d/geo.ts): x doğu, z güney',
        'sinir': 'Konumlar Wikidata’daki gibidir; kaybolmuş yapılarda yaklaşık. Yapım yılı olmayan yer zamanda yerleştirilemez.',
        'notlar': 'Wikidata kimliği → açıklama; başka yerden getirilmiş anıtlarda yapım yılı şehre geliş yılıdır.',
    }
    turler = [{'id': k, 'ad': a} for k, a, _ in TURLER]
    notlar = {q[1:]: t[2] for q, t in TASINMIS.items() if any(r[0] == int(q[1:]) for r in yerler)}
    json.dump({'meta': meta, 'turler': turler, 'notlar': notlar, 'yerler': yerler}, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(ogeler), 'öge;', len(yerler), 'yer →', out, os.path.getsize(out), 'bayt')
    print({k: say.get(k, 0) for k, _, _ in TURLER})
    print('dönem:', {d: sum(1 for r in yerler if r[11] == d) for d in range(5)})
    print('yapım yılı olan:', sum(1 for r in yerler if r[5] is not None), ' yıkım yılı olan:', sum(1 for r in yerler if r[7] is not None),
          ' Pleiades:', sum(1 for r in yerler if r[9]))


if __name__ == '__main__':
    main()
