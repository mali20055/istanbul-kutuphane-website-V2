"""Önizleme işçisi: .sira/ içindeki işleri eskiden yeniye OpenGL ile (glonizle) çeker, onizleme/ klasörünü commit + push eder.
Ajanlar `build.py --onizle` ile yalnız sıraya koyar; beklemez.   python -m ist3d.isci [iş sayısı] [bitir]"""
import json, os, subprocess, sys, time, traceback
from pathlib import Path
import bpy
from . import glonizle
KOK = Path(__file__).resolve().parents[2]; SIRA = KOK / '.sira'

def ekle(kok, idd, lodlar, gorus=None, sec=None, sahne=None):
    SIRA.mkdir(exist_ok=True); kok = Path(kok).resolve(); ad = str(kok.relative_to(KOK)).replace('/', '__')
    d = dict(kok=str(kok), lodlar=[[a, str(f), n] for a, f, n in lodlar], gorus={k: v and [list(v[0]), list(v[1]), *v[2:]] for k, v in (gorus or {}).items()}, sec=sec, sahne=sahne, kadraj=sec == ['lod'])      # yalnız `lod` istenirse öteki görüşler yeniden çekilmez
    t = SIRA / f'.{ad}.{os.getpid()}'; t.write_text(json.dumps(d)); os.replace(t, SIRA / f'{ad}.json'); print('önizleme sıraya kondu:', idd, '· sırada', len(list(SIRA.glob('*.json'))))

def oncelik(f):
    """Önce hiç görseli olmayan modeller, sonra yenilenenler; kendi içinde eskiden yeniye."""
    try: return ((KOK / f.stem.replace('__', '/') / 'onizleme/genel.jpg').exists(), f.stat().st_mtime)
    except OSError: return (True, 0)

def yap(f):
    ham = f.read_text(); d = json.loads(ham); kok = Path(d['kok']); t = time.time(); oz = d['gorus']
    sec = d['sec'] if d.get('kadraj') else None           # hızlı görüntüleyicide bütün görüşler çıkar
    lod = [(a, Path(p), n) for a, p, n in d['lodlar'] if Path(p).exists()]
    glonizle.onizle(lod, kok / 'onizleme', oz, sec, zemin_kot=(d.get('sahne') or {}).get('zemin_kot'))
    print('ISCI', kok.name, sec, round(time.time() - t), 'sn', flush=True); return kok

if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 25; bitti = []
    def yolla():
        if bitti: subprocess.run([str(KOK / 'kaydet.sh'), 'Önizleme: ' + ', '.join(k.name for k in bitti), *[str(k / 'onizleme') for k in bitti]]); bitti.clear()
    for f in SIRA.glob('*.is-*'):                              # ölmüş işçinin yarım işi sıraya döner
        if not Path('/proc/' + f.suffix[4:]).exists():
            h = SIRA / (f.stem + '.json')
            f.unlink() if h.exists() else os.replace(f, h)
    while n > 0:
        q = sorted(SIRA.glob('*.json'), key=oncelik)
        if not q:
            yolla()
            if 'bitir' in sys.argv: break                     # sıra boşaldı: beklemeden çık
            time.sleep(5); continue
        al = Path(f'{str(q[0])[:-5]}.is-{os.getpid()}')       # işi üstlen: iki işçi aynı modeli çekmesin
        try: os.rename(q[0], al)
        except FileNotFoundError: continue
        try: bitti.append(yap(al)); al.unlink()
        except Exception: traceback.print_exc(); os.replace(al, str(q[0])[:-5] + '.hata')
        n -= 1
        if len(bitti) >= 5: yolla()
    yolla()
