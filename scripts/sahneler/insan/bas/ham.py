"""MPFB ile ham insan: makro ve hedeflerden bütün taban köşeleri (yardımcılarla 19158) → <IS>/ham/<ad>.npz. Y yukarı, +Z ön, metre.
Çalıştırma: govde/betik/py.sh ham.py <ad>...   Kişiler kisiler.py'de."""
import contextlib
import glob
import importlib
import io
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from yol import IS, MPD, VERI

import bpy
import addon_utils  # bpy yüklendikten sonra bulunur

MP = 'bl_ext.user_default.mpfb'
_hd = {}
CIFT = [('decr', 'incr'), ('down', 'up'), ('in', 'out'), ('backward', 'forward'), ('concave', 'convex'), ('compress', 'uncompress'), ('l', 'r'), ('square', 'round')]


def ac():
    with contextlib.redirect_stdout(io.StringIO()):
        assert addon_utils.enable(MP, default_set=True), 'mpfb açılamadı'


def sv(mod, ad):
    return getattr(importlib.import_module(f'{MP}.services.{mod}'), ad)


def hedefler(ayar):
    """{'nose-hump': .6} → [(dosya, ağırlık)]; işaret -decr/-incr gibi çiftlere, yansız ad iki yana çözülür."""
    if not _hd:
        for p in glob.glob(MPD + 'targets/**/*.target.gz', recursive=True):
            _hd[os.path.basename(p)[:-10]] = p
        for p in glob.glob(VERI + 'targets/**/*.target', recursive=True):
            _hd[os.path.basename(p)[:-7]] = p
    o = []
    for ad, v in ayar.items():
        n = len(o)
        for on in ('', 'l-', 'r-'):
            b = on + ad
            if b in _hd:
                o.append((_hd[b], b, max(0, v)))
                continue
            for a, c in CIFT:
                if f'{b}-{a}' in _hd and f'{b}-{c}' in _hd:
                    k = f'{b}-{c if v >= 0 else a}'
                    o.append((_hd[k], k, abs(v)))
                    break
        if len(o) == n:
            print('HEDEF YOK', ad)
    return [x for x in o if x[2] > 0]


def ham(ad, s):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ac()
    H, Tg = sv('humanservice', 'HumanService'), sv('targetservice', 'TargetService')
    md = Tg.get_default_macro_info_dict()
    md.update(s['makro'])
    md['race'] = dict(dict(asian=0, caucasian=0, african=0), **s['irk'])
    ob = H.create_human(macro_detail_dict=md, mask_helpers=True)
    for f, b, w in hedefler(s.get('ayar', {})):
        Tg.load_target(ob, f, weight=w, name=b[:60])
    for m in ob.modifiers:
        m.show_viewport = False
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    me = ob.evaluated_get(dg).data
    P = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get('co', P)
    P = P.reshape(-1, 3)
    P = np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1)
    os.makedirs(IS + '/ham', exist_ok=True)
    np.savez_compressed(f'{IS}/ham/{ad}.npz', P=P)
    g = P[:13380]
    print(ad, len(P), 'boy', round(float(np.ptp(g[:, 1])), 3))


if __name__ == '__main__':
    from kisiler import BEDEN, KISI

    for ad in sys.argv[1:]:
        ham(ad, KISI[ad] if ad in KISI else BEDEN[ad])
