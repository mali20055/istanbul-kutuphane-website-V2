"""Denetimi geçen WEB-Kamu paketini kur. Özel veya çevrimdışı paketi kabul etmez.

python scripts/gezi/yayin.py ATLAS_KLASORU Istanbul-V11-Kamu-Web.zip
"""
from hashlib import sha256
import csv
import io
import json
import re
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

atlas = Path(sys.argv[1])
package = Path(sys.argv[2])
dest = Path('public/sehir/v12')
pin = json.loads((atlas/'kaynak/v11/surum.json').read_text())
PUBLIC = '94058580b7a2cbf98e9aa241e948197d50fa4352'
assert pin['kamu'] == PUBLIC and package.name == 'Istanbul-V11-Kamu-Web.zip'
assert not dest.exists(), 'Yeni sürümü ayrı klasöre kurun'
# Dışlanan modellerin kimlikleri ve dosya köklerini açılmış paketlerde de ara.
import importlib.util
sys.path.insert(0,str(atlas.resolve()))
spec = importlib.util.spec_from_file_location('release',atlas/'city-v11-release.py')
release = importlib.util.module_from_spec(spec)
spec.loader.exec_module(release)
yasak = json.loads((atlas/'kaynak/v11/kamu.json').read_text())['dislanan']
all_models = json.loads((atlas/'cache'/('town-'+pin['mimari'])/'ortak/modeller.json').read_text())['modeller']
release.denetle(package, yasak, all_models)
town = atlas/'cache'/('town-'+PUBLIC)
with ZipFile(package) as z:
    for n in '1234':
        assert z.read(f'peninsula/{n}/surum.txt').decode().strip() == PUBLIC
    assert PUBLIC.encode() in z.read('LISANSLAR.md')
    page = z.read('peninsula/index.html').decode()
    assert 'data-offline>' not in page and len(re.findall('data-era="[1-4]"', page)) >= 4
    # Yalnız derlenen sayfanın andığı içerik adresli dosyalar ve lisanslar.
    for name in z.namelist():
        if name in ['peninsula/index.html','Basla.html','OKU.txt'] or name.startswith('gezinti/'):
            continue
        target = dest/name
        assert target.resolve().is_relative_to(dest.resolve())
        body = z.read(name)
        if name == 'KAYNAKLAR.md':
            # İç araştırma kayıtlarını anonim okura açılmayan bağlantılar olarak sunma.
            body = re.sub(r'\[([^\]]+)\]\(https://github.com/mali20055/[^)]+\)', r'\1', body.decode()).encode()
        if name == 'LISANSLAR.md':
            body = body.replace(b'# V11 ', b'# V12 ', 1)
            body += '''
### Harita verileri

© OpenStreetMap katkıda bulunanlar. Değiştirilmiş yol, kıyı ve konum verileri [veri.zip](veri.zip)
içinde [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) lisansıyla sunulur.
Sémhur / Wikimedia Commons haritasından uyarlanan katmanlar [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) kapsamındadır.
'''.encode()
        if name.endswith('.bin') and '/v9/' in name:
            assert sha256(body).hexdigest()[:24] == target.stem
        assert len(body)<95*1024**2, name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(body)

# Tam sayfada çalışır. Next.js kabuğuna veya ikinci bir WebGL bağlamına ihtiyaç duymaz.
page = page.replace('<header><small', '<header><a href="/gez" class="donus">← Dönem seç</a><small')
page = page.replace('<small>ARAZİLER</small>', '<a href="/gez">← Serbest gezinme</a><small>DÖNEMLER</small>')
page = page.replace('<a id="district" href="../index.html">Ayrıntılı sokağa geç ↗</a>',
                    '<a href="../LISANSLAR.md">Lisanslar ve atıflar</a><a href="../veri.zip">Harita verisini indir</a>')
page = page.replace('ZIP dosyasının tümünü çıkarın.', 'İnternet bağlantını kontrol edip sayfayı yenile.')
page = page.replace('<span id="status">','<span id="status" role="status">')
page = page.replace('Arazi okunuyor…</span>', '''Arazi okunuyor…</span>
<a class="donus" href="/gez">← Dönem seç</a><noscript>Şehri gezmek için JavaScript gerekir.</noscript>''')
page = page.replace('</style>', '''
.donus{display:block;color:#f7d698;font-size:15px;padding:8px 0;pointer-events:auto}
header .donus{margin:-6px 0 4px}
#loading .donus{margin:24px auto 0}
#loading{background:linear-gradient(#1b151099,#130e0ad9),var(--manzara,none) center / cover,#201a14;color:#fff6e3}
#loading strong{font-weight:normal}
#loading small,header small{color:#ffdda3}
#loading a:hover,header a:hover{text-decoration:underline}
#status{max-width:32em;line-height:1.5;overflow-wrap:anywhere}
header,footer,#mapButton,#settings,aside{background:#211b16ef}
@media(max-width:720px){header .donus{font-size:14px;margin-bottom:0}header h1{font-size:18px}}
</style>''',1)
page = page.replace('<script type="application/json" id="walks">', '''<script>
const donem = location.hash.slice(1) || new URLSearchParams(location.search).get('donem');
if (/^[1-4]$/.test(donem)) {
  if (!location.hash) history.replaceState(null, '', location.pathname + location.search + '#' + donem);
  const yil = ['','340','330','1453','1890'][Number(donem)];
  for (const a of document.querySelectorAll('a[href="/gez"]')) a.hash = yil;
  document.querySelector('#loading').style.setProperty('--manzara','url(/gezi/' + donem + '.webp)');
}
</script><script type="application/json" id="walks">''')
assert page.count('class="donus"') == 2 and 'href="../index.html"' not in page
(dest/'peninsula/index.html').write_text(page)
with ZipFile(dest/'veri.zip', 'w', ZIP_DEFLATED) as z:
    z.writestr('OKU.txt','''İstanbul Arşivi, V12 · Harita ve konum verileri
© OpenStreetMap katkıda bulunanlar. ODbL 1.0
https://www.openstreetmap.org/copyright
https://opendatacommons.org/licenses/odbl/1-0/
1890 için uyarlanmış yol izleri, kıyı ve dönemlerdeki yapı konumları.
GeoJSON WGS84, CSV yerel metre. EPSG:32635 E=664000+x, N=4542000-z.
Açılar üç boyutlu modelin yerel +Y çevresinde derece olarak dönüşüdür.
Yerleşimler döneme göre tahmin ve temsili üretim içerir.
''')
    for n in '1234':
        folder, = town.glob(n+'-*')
        stream = io.StringIO()
        table = csv.writer(stream)
        table.writerow(['x','z','yaw'])
        for tile in sorted((folder/'bolge').glob('*.json')):
            for _,x,_,zz,yaw,*_ in json.loads(tile.read_text()).get('yapilar',{}).get('satir',[]):
                table.writerow([x,zz,yaw])
        z.writestr(folder.name+'.csv',stream.getvalue())
        if n=='4':
            for k in ['kiyi.geojson','yollar.geojson']:
                z.write(folder/'katman'/k,k)
