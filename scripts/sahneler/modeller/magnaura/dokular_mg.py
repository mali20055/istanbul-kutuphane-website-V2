"""Magnaura'nın kendi dokuları: madalyonlu ipek, gök mavisi kaset tavan, çam kozalağı pullu altın levha. (öbür mozaik ve mermerler ayasofya-ic/dokular_ic.py'den)"""
import numpy as np
from ist3d.dokular import rgb, noise, ss, N, tanim
from dokular_ic import _xy, _kar
def ipek(w, h, renk='#5A1E3C', altin='#C79A48', koyu='#2A0E20', hucre=.62, seed=81):
    """Bizans ipeği: inci kenarlı madalyonlar, içlerinde karşılıklı iki kuş ve ağaç; aralarda dört yaprak."""
    x, y = _xy(w, h); nx, ny = max(1, round(w / hucre)), max(1, round(h / hucre)); q = lambda a: a - np.floor(a) - .5; px, py = q(x / w * nx), q(y / h * ny); ro, th = np.hypot(px, py), np.arctan2(py, px)
    c = np.ones((N, N, 3)) * rgb(renk); c = _kar(c, (ro < .455) & (ro > .345), altin); c = _kar(c, (ro < .435) & (ro > .365), koyu); c = _kar(c, (ro < .425) & (ro > .375) & (np.cos(26 * th) > .1), '#E6D8B4')
    ax = np.abs(px); gov = np.hypot((ax - .15) / 1.0, (py + .03) / .72) < .105; bas = np.hypot(ax - .10, py - .115) < .042; boyun = (np.abs(ax - .115) < .026) & (py > -.02) & (py < .12); kuy = (ax > .2) & (ax < .285) & (np.abs(py + .09 + (ax - .2) * .9) < .035); bacak = (np.abs(ax - .15) < .012) & (py < -.08) & (py > -.2); agac = ((ax < .014) & (py > -.24) & (py < .2)) | (np.hypot(px, py - .21) < .05)
    c = _kar(c, (gov | bas | boyun | kuy | bacak | agac) & (ro < .34), altin); c = _kar(c, (np.hypot((ax - .16), (py + .02) / .5) < .05) & (ro < .34), koyu)
    a, b = q(x / w * nx + .5), q(y / h * ny + .5); r2, t2 = np.hypot(a, b), np.arctan2(b, a); c = _kar(c, r2 < .13 * (.55 + .45 * np.abs(np.cos(2 * t2))), altin); c = _kar(c, r2 < .035, koyu)
    v = noise(seed, 1.8, 2, 120); ip = np.sin(x * 2 * np.pi * 160) * .5 + .5; return c * (1 + v * .05 + (ip - .5) * .05)[..., None], v * .0004
def kaset(w=1., h=1., seed=85):
    """Bir tavan kasedi: lacivert zemin, altın gül, kenarda yumurta dizisi."""
    x, y = _xy(1, 1); px, py = x - .5, y - .5; ro, th = np.hypot(px, py), np.arctan2(py, px); e = np.maximum(np.abs(px), np.abs(py)); c = np.ones((N, N, 3)) * rgb('#23415F')
    c = _kar(c, ro < .33 * (.62 + .38 * np.abs(np.cos(4 * th))), '#C2913C'); c = _kar(c, ro < .24 * (.6 + .4 * np.abs(np.cos(4 * th + .785))), '#8A5A22'); c = _kar(c, ro < .15 * (.6 + .4 * np.abs(np.cos(3 * th))), '#E0BE74'); c = _kar(c, ro < .05, '#7A2A2E')
    c = _kar(c, e > .41, '#B98A3A'); k = np.where(np.abs(px) > np.abs(py), y, x); c = _kar(c, (e > .43) & (e < .475) & (np.abs((k * 14) % 1 - .5) < .33), '#5A3A1A')
    for a, b in ((.36, .36), (-.36, .36), (.36, -.36), (-.36, -.36)): c = _kar(c, np.hypot(px - a, py - b) < .03, '#E0BE74')
    return c * (1 + noise(seed, 2., 1, 20) * .05)[..., None], (ro < .3) * .004 * (1 - ro / .3)
def mucevher(w, h, seed=87):
    """Taht levhası: altın üstünde mücevher ve inci sıraları."""
    x, y = _xy(w, h); c = np.ones((N, N, 3)) * rgb('#C7983E'); q = lambda a: a - np.floor(a) - .5; px, py = q(x / .25), q(y / .25); i = (np.floor(x / .25) + np.floor(y / .25)).astype(int)
    e = np.maximum(np.abs(px), np.abs(py)); c = _kar(c, (e > .46), '#7A5420'); ro = np.hypot(px, py); c = _kar(c, ro < .27, '#8A6222')
    for k, r in enumerate(('#7E1F2C', '#1F4A6A', '#2C6A46')): c = _kar(c, (ro < .22) & (i % 3 == k), r)
    c = _kar(c, np.hypot(px + .07, py - .08) < .05, '#E9D9C0'); th = np.arctan2(py, px); c = _kar(c, (ro > .3) & (ro < .37) & (np.cos(14 * th) > 0), '#EFE6D2'); return c * (1 + noise(seed, 2., 2, 60) * .06)[..., None], (ro < .25) * .006 * np.sqrt(np.clip(1 - (ro / .25) ** 2, 0, 1))
tanim('mg-ipek', ipek, (2.48, 2.48), rough=.62); tanim('mg-kaset', kaset, None, rough=.5, metal_=.1); tanim('mg-mucevher', mucevher, (1., 1.), rough=.35, metal_=.35)
