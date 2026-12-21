# Eski haritaların bugünkü koordinatlara oturtulmuş hâlleri (Faz 5, K-66): Allmaps kayıtlarından iz ve hizalama hatası.
#
# usage: python3 -I scripts/tarih3d/haritalar.py <çıktı.json> [--indir]
#
# Allmaps (https://allmaps.org) gönüllülerin IIIF haritalarına koyduğu kontrol noktalarını (GCP) açık tutar;
# anotasyonlar CC0. Bu betik 20 Ara 2026'da tarihî yarımadayla kesişen 60 kaydın listesini (araştırma 07,
# sorgu `api.allmaps.org/maps?intersects=40.99,28.92,41.05,29.03`) kullanır:
#   1. Ham anotasyon `scripts/tarih3d/veri/allmaps/<kimlik>.json` yoksa ve --indir verildiyse API'den iner
#      (saniyede bir istek, genel bir tarayıcı kimliği; adres ya da kişi bilgisi gönderilmez).
#   2. Kontrol noktalarına yerel metre düzleminde (ortak.py) 1. derece (afin) dönüşüm oturtulur:
#        rms_m  = noktaların oturtmadan ortalama sapması (karekök ortalama, metre)
#        loo_m  = bir noktayı dışarıda bırakıp kalanlarla oturtunca o noktanın sapması (n ≥ 6; daha dürüst ölçü)
#        guven  = iyi (n ≥ 10), orta (6–9), zayıf (< 6: ölçü güvenilmez); kullanilir = n ≥ 6 ve loo ≤ 80 m
#      Bu, haritanın kendi çizim bozulmasıyla gönüllünün nokta koyma özeninin toplamıdır: sahnede “yaklaşık”
#      etiketinin payı. Görüntü maskesi aynı dönüşümle düzleme taşınıp haritanın izi olur.
#   3. Bölge haritaları (iz > 150 km²) ve aynı görüntünün ikinci kaydı (daha az noktalı olanı) elenir.
#
# Görüntüler indirilmez, depoya girmez: çoğu David Rumsey (CC BY-NC-SA 3.0) ve BnF Gallica (ticari olmayan
# kullanım) koşullu. Sayfada yalnız iz, künye ve Allmaps görüntüleyicisine bağlantı durur.
import json, math, os, sys, time, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ortak as O

KIMLIKLER = [
    'ae6eead67da43c3e', '51f8931215fbf231', 'dddd763e95eee957', '941922437abb90a9', '39a34e13cd48820d',
    '60d831d5419010e2', '65a9602666ebf0ac', '3d3b2bf4f2864b37', 'ed5eb0ae68598893', '80219435ceb024c5',
    'b74b134493316af6', '233d673e37d2d424', '9acfb104b5af6f2c', '2c310fb03afd7c61', '1412fd53fc87513a',
    '5c16259eaad46da4', '178419548a287219', 'b993e0dab93e9f40', '890426147efa1ab2', '7e97e26921486e21',
    '0cb062313874352c', '726e97152babfb33', '956e8ab023b86058', '28d7f64f18af7669', '338f883609536b33',
    '066f1e6f8b2a4ba9', '3e435645612f13ed', '157fb33fe2aa0685', '2c9d1102a57fb182', '487d1278a8845f96',
    'fe4daba1f762eff8', 'c45eecd9f1bf4506', '567d6375c055d2aa', '5f797e16fefd5324', '9b2648598915386a',
    'c5273ef30f8ad63a', '2d308ab43ac3ffd6', 'bef93e6b7045668f', 'e39632508f364486', 'ab30f85462a1df87',
    '5fc1151223d00fba', '43fd9d9d282e9dbd', '3c94e5df94f6bb89', '0011faeafb0984ff', 'daf3aec54397cfec',
    'a71b027f7a5df77e', 'e89f08cfc14cd3a6', 'c7968b6f72737c40', '1f49ebf7f13cb2e7', 'ee5b2fe074ef3982',
    '98186fec1780fbe4', 'ad0184a1801a3de5', 'c257450bc5e63718', '0a6f6b8c34d6b029', '47246dfcda8aaf82',
    'd55cb7acd831d552', '6a66e4a6c6d54f66', '1ddac85b1e7d52d3', '83ca68e0fcf6ef04', '08a0a511be2693cd',
]

# Sağlayıcıya göre görüntü koşulu (görüntüyü kullanmıyoruz; okura dürüst bilgi). Doğrulanmayanlar öyle yazılır.
GORUNTU = {
    'David Rumsey Map Collection': 'CC BY-NC-SA 3.0 (ticari olmayan, aynı lisans); görüntü sayfaya konmaz',
    'Bibliothèque nationale de France': 'Gallica: ticari olmayan kullanım serbest; görüntü sayfaya konmaz',
    'Universitaire Bibliotheken Leiden': 'kayda göre kamu malı (PDM 1.0); doğrulanacak',
}
# Bilinen haritalara Türkçe ad ve yıl (Allmaps'teki yıl bazen kaydın tarihi). Kaynak: araştırma 07 derinlik turu.
NECIP = 'Necip Bey haritası, Şehremaneti 1918 (1:5.000), pafta '
BILINEN = {
    '65a9602666ebf0ac': (NECIP + '1.1 Eminönü–Fatih', 1918),
    '60d831d5419010e2': (NECIP + '1.2 Ayvansaray', 1918),
    '1412fd53fc87513a': (NECIP + '1.1–1.2 (birleşik)', 1918),
    '890426147efa1ab2': (NECIP + '2.1 Beyoğlu', 1918),
    '941922437abb90a9': (NECIP + '2.2 Beyoğlu', 1918),
    '5c16259eaad46da4': (NECIP + '2.1–2.2 (birleşik)', 1918),
    '39a34e13cd48820d': (NECIP + '3.1 Kadıköy', 1918),
    'ae6eead67da43c3e': (NECIP + '3.2 Üsküdar', 1918),
    'b993e0dab93e9f40': (NECIP + '3.1–3.2 (birleşik)', 1918),
    '3d3b2bf4f2864b37': (NECIP + '6.2 Kınalıada, Kuzguncuk, Beylerbeyi, Çengelköy', 1918),
    '7e97e26921486e21': ('Guédik-Pacha, Plan général de la ville de Constantinople, 1. pafta Stamboul (1:10.000)', 1922),
    '0cb062313874352c': ('C. Stolpe, Plan von Constantinopel (1:15.000)', 1882),
    '178419548a287219': ('İstanbul üçüncü pafta, Üsküdar (Keşfiyat ve İnşaat Türk A.Ş.)', 1928),
    'c5273ef30f8ad63a': ('Grondtekening der Steden Constantinopel, Galata en Scudar (J. van Schoonhoven, 18. yy)', None),
    'ed5eb0ae68598893': ('Abriss des Neuen Serai’s: Topkapı Sarayı planı', None),
    '066f1e6f8b2a4ba9': ('Braun ve Hogenberg, Civitates Orbis Terrarum I: Byzantium nunc Constantinopolis', 1575),
}
VERI = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'veri', 'allmaps')
UA = 'Mozilla/5.0 (compatible; one-off-script/1.0)'


def indir(k):
    req = urllib.request.Request(f'https://api.allmaps.org/maps/{k}', headers={'User-Agent': UA, 'Accept': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def coz(A, b):
    """Küçük normal denklem çözümü (Gauss)."""
    n = len(A)
    M = [row[:] + [b[i]] for i, row in enumerate(A)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(M[r][c]))
        M[c], M[p] = M[p], M[c]
        if abs(M[c][c]) < 1e-12:
            raise ValueError('tekil')
        for r in range(n):
            if r != c:
                f = M[r][c] / M[c][c]
                for j in range(c, n + 1):
                    M[r][j] -= f * M[c][j]
    return [M[i][n] / M[i][i] for i in range(n)]


def afin(src, dst):
    """src (u, v) → dst (x, z) en küçük kareler afin: x = a·u + b·v + c, z = d·u + e·v + f."""
    # sayısal kararlılık için görüntü koordinatlarını ölçekle
    su = max(1.0, max(abs(u) for u, _ in src)); sv = max(1.0, max(abs(v) for _, v in src))
    rows = [(u / su, v / sv, 1.0) for u, v in src]
    AtA = [[sum(r[i] * r[j] for r in rows) for j in range(3)] for i in range(3)]
    cx = coz(AtA, [sum(r[i] * d[0] for r, d in zip(rows, dst)) for i in range(3)])
    cz = coz(AtA, [sum(r[i] * d[1] for r, d in zip(rows, dst)) for i in range(3)])
    return lambda u, v: (cx[0] * u / su + cx[1] * v / sv + cx[2], cz[0] * u / su + cz[1] * v / sv + cz[2])


def hata(src, dst):
    f = afin(src, dst)
    res = [math.dist(f(*s), d) for s, d in zip(src, dst)]
    rms = math.sqrt(sum(r * r for r in res) / len(res))
    loo = None
    if len(src) >= 6:  # 4–5 noktada geri kalan 3–4 nokta dönüşümü belirleyemez, ölçü uçar
        e = []
        for i in range(len(src)):
            try:
                g = afin(src[:i] + src[i + 1:], dst[:i] + dst[i + 1:])
            except ValueError:
                continue
            e.append(math.dist(g(*src[i]), dst[i]))
        if e:
            loo = math.sqrt(sum(x * x for x in e) / len(e))
    return f, rms, loo


def alan(p):
    return abs(sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p)))) / 2


def ad(m):
    def lbl(o):
        l = (o or {}).get('label') or {}
        for v in l.values():
            if v and v[0] and v[0] != 'NP':
                return v[0]
        return ''
    for c in m['resource'].get('partOf') or []:
        s = lbl(c)
        for man in c.get('partOf') or []:
            s2 = lbl(man)
            if s2 and (not s or s in ('image 1', 'Image 1', '1')):
                s = s2
        if s:
            return s
    return ''


def main():
    out = sys.argv[1]
    os.makedirs(VERI, exist_ok=True)
    allow = '--indir' in sys.argv
    kayit = []
    for k in KIMLIKLER:
        p = os.path.join(VERI, f'{k}.json')
        if not os.path.exists(p):
            if not allow:
                print('eksik (indirmek için --indir):', k); continue
            open(p, 'wb').write(indir(k)); time.sleep(1.1)
        m = json.load(open(p))
        g = [x for x in m.get('gcps') or [] if x.get('resource') and x.get('geo')]
        if len(g) < 3:
            print('az nokta:', k, len(g)); continue
        src = [tuple(x['resource']) for x in g]
        dst = [O.to_xz(*x['geo']) for x in g]
        f, rms, loo = hata(src, dst)
        mask = m.get('resourceMask') or []
        iz = [f(u, v) for u, v in mask]
        if len(iz) > 1 and iz[0] == iz[-1]:
            iz = iz[:-1]
        a = alan(iz) / 1e6
        am = m.get('_allmaps') or {}
        bad, byil = BILINEN.get(k, (None, am.get('year')))
        prov = ((m['resource'].get('provider') or [{}])[0].get('label') or {}).get('none', [''])[0]
        kayit.append({
            'id': k, 'ad': bad or ad(m), 'yil': byil, 'saglayici': prov, 'gorsel': m['resource']['id'],
            'gorselBoyut': [m['resource'].get('width'), m['resource'].get('height')],
            'donusum': (m.get('transformation') or {}).get('type', 'polynomial'), 'n': len(g),
            'rms': round(rms, 1), 'loo': None if loo is None else round(loo, 1), 'alan': round(a, 2),
            'guven': 'iyi' if len(g) >= 10 else 'orta' if len(g) >= 6 else 'zayıf',
            'kullanilir': len(g) >= 6 and loo is not None and loo <= 80,
            'iz': [[round(x), round(z)] for x, z in iz], 'tarih': (m.get('modified') or m.get('created') or '')[:10],
        })
    # bölge haritalarını ve aynı görüntünün tekrarını ele
    sec = {}
    for r in kayit:
        if r['alan'] > 150 or r['alan'] < 0.01:
            continue
        o = sec.get(r['gorsel'])
        if o is None or r['n'] > o['n']:
            sec[r['gorsel']] = r
    son = sorted(sec.values(), key=lambda r: (r['yil'] or 9999, r['id']))
    for r in son:
        r['lisans'] = GORUNTU.get(r['saglayici'], 'görüntü koşulu doğrulanmadı; görüntü sayfaya konmaz')
    meta = {
        'kaynak': 'Allmaps anotasyonları (CC0), https://allmaps.org; liste: tarihî yarımadayla kesişen kayıtlar, 20 Ara 2026',
        'hata': 'rms: kontrol noktalarının afin oturtmadan sapması (m); loo: bir nokta dışarıda bırakılınca o noktanın sapması (m, n ≥ 6); guven: n ≥ 10 iyi, 6–9 orta, < 6 zayıf; kullanilir: n ≥ 6 ve loo ≤ 80 m',
        'koordinat': 'yerel metre düzlemi (lib/tarih3d/geo.ts): x doğu, z güney',
        'goruntu': 'Harita görüntüleri depoya girmez; bağlantı Allmaps görüntüleyicisine.',
    }
    json.dump({'meta': meta, 'haritalar': son}, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(kayit), 'kayıt;', len(son), 'şehir ölçekli harita →', out, os.path.getsize(out), 'bayt')
    for r in son:
        print(f"  {r['id']} {str(r['yil']):>5} {'✓' if r['kullanilir'] else ' '} n={r['n']:>3} rms={r['rms']:>7} loo={str(r['loo']):>7} {r['alan']:>7} km² {r['donusum'][:4]} {r['saglayici'][:22]:22} {r['ad'][:60]}")


if __name__ == '__main__':
    main()
