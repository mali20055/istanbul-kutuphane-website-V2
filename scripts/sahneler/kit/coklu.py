"""Bir klasörde birden çok model:  python build.py --hizli [ad ...]   ·   python build.py [ad ...]
Çıktı: modeller/<klasör>/<ad>-{yakin,orta,uzak}.glb  → tarifte '#<klasör>/<ad>' (ad klasörle aynıysa '#<klasör>').
"""
import json, shutil, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from ist3d import uretim

def uret(dosya, modeller):
    kok = Path(dosya).resolve().parent; bay = [a for a in sys.argv[1:] if a.startswith('--')]; sec = [a for a in sys.argv[1:] if not a.startswith('--')]; hepsi = {}
    rp = kok / 'rapor.json'; eski = json.loads(rp.read_text()) if rp.exists() else {}; eski = eski if all(isinstance(v, dict) for v in eski.values()) else {}
    for q in modeller:
        if sec and q['id'] not in sec: continue
        sys.argv = [sys.argv[0], *bay]; print('==', q['id'], flush=True)
        # İç mekân yüzleri "ters" sayılır: denetimdeki ters yüz sınırı gevşek; ışık sahnede pişer (ao kapalı)
        b = dict(ters_sinir=101, esitle=q.get('esitle', False), temel=False, **{k: v for k, v in q.items() if k not in ('kur', 'gorus', 'ao', 'esitle')})
        uretim.calistir(q['kur'], b, q.get('gorus'), str(kok / 'build.py'), ao=q.get('ao', False), zemin=False)
        t = kok / 'taslak/hizli.jpg'
        if '--hizli' in bay and t.exists(): shutil.move(t, kok / f"taslak/{q['id']}.jpg")
        elif rp.exists(): r = json.loads(rp.read_text()); eski[q['id']] = r
    if '--hizli' not in bay: rp.write_text(json.dumps(eski, ensure_ascii=False, indent=1))
