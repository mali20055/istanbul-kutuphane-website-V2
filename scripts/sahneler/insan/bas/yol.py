"""Yollar ve küçük cebir. Kaynak (CC0 MakeHuman/MPFB) dosyaları depoda durmaz; yerleri ortam değişkeniyle verilir."""
import json
import os

import numpy as np

BURASI = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(BURASI + '/../../../..')
TASLAK = os.environ.get('INSAN_TASLAK', '/tmp/claude-0/s/969133187272/scratchpad/insan')
GOVDE = TASLAK + '/govde'  # MPFB eklentisi (bres) ve CC0 varlıklar (veri)
VERI = GOVDE + '/veri/'
MPD = GOVDE + '/bres/extensions/user_default/mpfb/data/'
MH = TASLAK + '/hareket/mh/'  # base.obj, game_engine iskeleti ve ağırlıkları
HAREKET = TASLAK + '/hareket/paket/hareket.json'
IS = os.environ.get('INSAN_IS', TASLAK + '/uretim/bas')
YAYIN = SITE + '/public/tarih/sahne/insan'
GOVDE_N = 13380  # taban ağda deri köşeleri 0..13379; gerisi yardımcı küpler, göz, saç kalıbı

ANA = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head', 'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r']
KUMAS = ['etek_ol_1', 'etek_ol_2', 'etek_or_1', 'etek_or_2', 'etek_al_1', 'etek_al_2', 'etek_ar_1', 'etek_ar_2', 'pelerin_1', 'pelerin_2']
PARMAK = [f'{p}_0{i}_{s}' for s in 'lr' for p in ('thumb', 'index', 'middle', 'ring', 'pinky') for i in (1, 2, 3)]
YUZ = ['jaw', 'eye_l', 'eye_r', 'lid_ust', 'lid_alt']
# insan.ts'teki KEMIK2 sırası: tek numara kaynağı budur
NO67 = ANA + KUMAS + PARMAK + YUZ
SINIF = {'erkek': 1.72, 'iri': 1.80, 'yasli': 1.66, 'kadin': 1.60, 'cocuk': 1.25}


def birim(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def enaz(a, b):
    """a yönünü b yönüne çeviren en küçük dönüş"""
    a, b = birim(np.asarray(a, float)), birim(np.asarray(b, float))
    v = np.cross(a, b)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + K + K @ K / (1 + a @ b)


def aci(a, b):
    return np.degrees(np.arccos(np.clip(birim(a) @ birim(b), -1, 1)))


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


_taban = None


def taban():
    """base.obj: deri yüzleri (dörtgen), UV, yüz başına UV dizini. Köşe sırası MPFB ağıyla aynıdır."""
    global _taban
    if _taban is None:
        V, VT, F, FT, G, g = [], [], [], [], [], ''
        for l in open(MH + 'base.obj'):
            if l[:2] == 'v ':
                V.append([float(x) for x in l.split()[1:4]])
            elif l[:3] == 'vt ':
                VT.append([float(x) for x in l.split()[1:3]])
            elif l[0] == 'g':
                g = l.split()[1]
            elif l[:2] == 'f ':
                q = [x.split('/') for x in l.split()[1:]]
                F.append([int(x[0]) - 1 for x in q])
                FT.append([int(x[1]) - 1 for x in q])
                G.append(g)
        _taban = dict(V=np.array(V), VT=np.array(VT), F=F, FT=FT, G=G)
    return _taban


def hareket():
    return json.load(open(HAREKET))
