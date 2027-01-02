"""cekirdek.c'nin numpy yüzü (gcc ile bir kez derlenir)."""
import ctypes as C
import os
import subprocess

import numpy as np

from yol import BURASI, IS

_so = IS + '/ara/cekirdek.so'
if not os.path.exists(_so) or os.path.getmtime(_so) < os.path.getmtime(BURASI + '/cekirdek.c'):
    os.makedirs(IS + '/ara', exist_ok=True)
    subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-fno-finite-math-only', '-shared', '-fPIC', '-o', _so, BURASI + '/cekirdek.c', '-lm'], check=True)
_l = C.CDLL(_so)
_l.agac_kur.restype = C.c_void_p
_f = lambda a: np.ascontiguousarray(a, np.float32)
_i = lambda a: np.ascontiguousarray(a, np.int32)
_p = lambda a: a.ctypes.data_as(C.c_void_p)


def doldur(uv, at, W, H, kenar=0.0, bolge=None, zemin=None):
    """uv (n,3,2) piksel, at (n,3,k) → (H,W,k) ve (H,W) üçgen (ya da bölge) numarası (-1: boş)"""
    uv, at = _f(uv), _f(at)
    k = at.shape[2]
    o = np.zeros((H, W, k), np.float32) if zemin is None else zemin
    no = np.full((H, W), -1, np.int32)
    b = None if bolge is None else _i(bolge)
    _l.doldur(_p(uv), _p(at), None if b is None else _p(b), len(uv), k, W, H, C.c_float(kenar), _p(o), _p(no))
    return o, no


class Agac:
    def __init__(s, P, T):
        s.P, s.T = _f(P), _i(T)
        s.g = C.c_void_p(_l.agac_kur(_p(s.P), _p(s.T), len(s.T)))

    def __del__(s):
        _l.agac_birak(s.g)

    def ortulme(s, P, N, orn=64, uzak=0.1, kay=0.0005):
        P, N = _f(P), _f(N)
        o = np.zeros(len(P), np.float32)
        _l.ortulme(s.g, _p(P), _p(N), len(P), orn, C.c_float(uzak), C.c_float(kay), _p(o))
        return o

    def golge(s, P, d):
        P = _f(P)
        o = np.zeros(len(P), np.float32)
        _l.golge(s.g, _p(P), len(P), _p(_f(d)), _p(o))
        return o

    def yakin(s, P):
        """→ uzaklık, üçgen, ağırlık (n,3)"""
        P = _f(np.atleast_2d(P))
        d, t, w = np.zeros(len(P), np.float32), np.zeros(len(P), np.int32), np.zeros((len(P), 3), np.float32)
        _l.yakin(s.g, _p(P), len(P), _p(d), _p(t), _p(w))
        return d, t, w


def kil(cizgiler, W, H):
    """cizgiler: [(n,5) x,y,yarıçap,yükseklik,parlaklık] → Z, L, Y(yön x,y, enine -1..1); Z=-1 boş"""
    b = np.cumsum([0] + [len(c) for c in cizgiler])
    pt = _f(np.concatenate(cizgiler))
    b = _i(b)
    Z = np.full((H, W), -1, np.float32)
    L = np.zeros((H, W), np.float32)
    Y = np.zeros((H, W, 3), np.float32)
    _l.kil(_p(pt), _p(b), len(cizgiler), W, H, _p(Z), _p(L), _p(Y))
    return Z, L, Y


def ekran(xyw, at, W, H, tampon=None, alfa=None, taban=0):
    """Derinlikli doldurma. tampon: önceki çizimin (Z, cik, no) üçlüsü"""
    xyw, at = _f(xyw), _f(at)
    k = at.shape[2]
    Z, o, no = tampon or (np.zeros((H, W), np.float32), np.zeros((H, W, k), np.float32), np.full((H, W), -1, np.int32))
    al = None if alfa is None else _f(alfa)
    _l.ekran(_p(xyw), _p(at), None, len(xyw), k, W, H, None if al is None else _p(al), 0 if al is None else al.shape[1], 0 if al is None else al.shape[0], _p(Z), _p(o), _p(no), taban)
    return Z, o, no


def gurultu(P, dalga, tohum=0):
    """3B değer gürültüsü; P (...,3) metre, dalga metre → −1..1"""
    P = _f(P)
    o = np.zeros(P.shape[:-1], np.float32)
    _l.gurultu(_p(P), o.size, C.c_float(dalga), int(tohum), _p(o))
    return o


def hucre(P, dalga, tohum=0):
    """Hücre gürültüsü: en yakın çekirdeğe uzaklık (dalga birimi) ve çekirdeğin rastgele sayısı"""
    P = _f(P)
    o, r = np.zeros(P.shape[:-1], np.float32), np.zeros(P.shape[:-1], np.float32)
    _l.hucre(_p(P), o.size, C.c_float(dalga), int(tohum), _p(o), _p(r))
    return o, r
