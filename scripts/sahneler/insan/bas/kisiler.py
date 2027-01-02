"""Beden sınıfları ve baş tarifleri (MPFB makroları + yüz hedefleri). age: .1875 ≈ 12 yaş, .5 ≈ 25, 1 ≈ 90."""

BEYAZ = dict(caucasian=0.84, asian=0.10, african=0.06)
BEDEN = {
    'erkek': dict(makro=dict(gender=1.0, age=0.56, muscle=0.55, weight=0.50, height=0.50, proportions=0.50), irk=BEYAZ),
    'iri': dict(makro=dict(gender=1.0, age=0.60, muscle=0.72, weight=0.66, height=0.62, proportions=0.50), irk=BEYAZ),
    'yasli': dict(makro=dict(gender=1.0, age=0.90, muscle=0.42, weight=0.50, height=0.42, proportions=0.45), irk=BEYAZ),
    'kadin': dict(makro=dict(gender=0.0, age=0.56, muscle=0.45, weight=0.52, height=0.50, proportions=0.55, cupsize=0.5, firmness=0.5), irk=BEYAZ),
    'cocuk': dict(makro=dict(gender=1.0, age=0.19, muscle=0.45, weight=0.46, height=0.50, proportions=0.50), irk=BEYAZ),
}
# Deri kaynakları (hepsi CC0): MakeHuman sistem paketi ve onlytheghosts
GE, OE, YE = 'young_caucasian_male/young_lightskinned_male_diffuse.png', 'middleage_caucasian_male/middleage_lightskinned_male_diffuse.png', 'old_caucasian_male/old_lightskinned_male_diffuse.png'
GE2, AE, YAE = 'young_caucasian_male2/young_lightskinned_male_diffuse2.png', 'young_asian_male/young_lightskinned_male_diffuse3.png', 'onlytheghosts_old_eurasian_male/old_eurasian_male_diffuse.png'
GK, GK2, OK, YK = 'young_caucasian_female/young_lightskinned_female_diffuse.png', 'young_caucasian_female2/young_lightskinned_female_diffuse2.png', 'middleage_caucasian_female/middleage_lightskinned_female_diffuse.png', 'old_caucasian_female/old_lightskinned_female_diffuse.png'

# sinif: hangi beden sınıfına oturur · ayar: yüz hedefleri (bakışım bozuklukları dahil) · deri: deri.py · kil: kil.py (saç, kaş, bıyık, sakal)
KISI = {
    'b-e01': dict(  # genç erkek, bıyıklı
        sinif='erkek', yas='genc', sakal='biyik', sac='kisa', basliksiz=True, ten='T3', sacRenk='siyah',
        makro=dict(gender=1.0, age=0.52, muscle=0.58, weight=0.46, height=0.50, proportions=0.55), irk=dict(caucasian=0.86, asian=0.06, african=0.08),
        ayar={'nose-hump': 0.5, 'nose-scale-depth': 0.25, 'nose-scale-vert': 0.15, 'nose-point': -0.25, 'nose-point-width': 0.15, 'eye-height2': -0.45, 'eye-scale': -0.15, 'eye-corner2': 0.2, 'eyebrows-trans': -0.35, 'eyebrows-angle': -0.3, 'mouth-angles': 0.3, 'mouth-scale-horiz': 0.15, 'mouth-lowerlip-volume': 0.1, 'mouth-upperlip-volume': -0.2, 'chin-prominent': 0.15, 'cheek-bones': 0.35, 'cheek-volume': -0.25, 'head-oval': 0.2, 'ear-wing': 0.25, 'neck-scale-horiz': 0.1, 'asym-nose-1': 0.4, 'asym-brown-1': 0.45, 'asym-jaw-1': -0.35, 'asym-mouth-1': 0.4, 'asym-eye-3': 0.35, 'asym-ear-1': 0.3, 'browDownLeft': 0.25, 'browDownRight': 0.15},
        deri=dict(taban=[(GE, 0.45), (GE2, 0.35), (OE, 0.2)], yas=0.10, kizarti=0.5, gozalti=0.45, gunes=0.5, leke=0.12, ben=5, golge=0.5, tohum=11),
        kas=dict(kalin=0.72, uzun=1.0, kavis=0.2, birlesik=0.25), biyik=dict(boy=0.016, gen=1.0, sik=1.0, uc=0.25, inc=1.0), sacKil=dict(boy=0.032, tepe=1.0, alin=0.0, dalga=0.35)),
    'b-e02': dict(  # orta yaş, kısa sakal
        sinif='erkek', yas='orta', sakal='kisa', sac='kisa', basliksiz=True, ten='T3', sacRenk='koyu kahve',
        makro=dict(gender=1.0, age=0.68, muscle=0.58, weight=0.62, height=0.47, proportions=0.45), irk=dict(caucasian=0.84, asian=0.1, african=0.06),
        ayar={'nose-hump': 0.3, 'nose-width1': 0.35, 'nose-flaring': 0.45, 'nose-volume': 0.45, 'nose-point': -0.15, 'head-square': 0.3, 'head-fat': 0.2, 'eye-height2': -0.5, 'eye-bag': 0.45, 'eye-eyefold': -0.3, 'eyebrows-trans': -0.45, 'eyebrows-angle': -0.2, 'cheek-bones': 0.15, 'mouth-angles': 0.1, 'mouth-lowerlip-volume': 0.1, 'mouth-upperlip-volume': -0.25, 'neck-double': 0.2, 'asym-nose-2': 0.45, 'asym-brown-1': -0.5, 'asym-mouth-2': 0.45, 'asym-eye-1': 0.35, 'asym-cheek-2': 0.4, 'asym-ear-2': 0.3, 'browDownLeft': 0.35, 'browDownRight': 0.45},
        deri=dict(taban=[(OE, 0.5), (YE, 0.35), (GE2, 0.15)], yas=0.48, kizarti=0.7, gozalti=0.6, gunes=0.65, leke=0.3, ben=7, golge=0.6, tohum=37),
        kas=dict(kalin=1.15, uzun=1.05, kavis=0.2, birlesik=0.2), biyik=dict(boy=0.0095, gen=0.95, sik=1.0, uc=0.0), sakalKil=dict(boy=0.016, sik=1.0), sacKil=dict(boy=0.026, tepe=0.9, alin=0.25, dalga=0.2, kir=0.08)),
    'b-e03': dict(  # orta yaş, uzun sakal
        sinif='erkek', yas='orta', sakal='uzun', sac='kulak', basliksiz=True, ten='T3', sacRenk='koyu kahve',
        makro=dict(gender=1.0, age=0.74, muscle=0.5, weight=0.44, height=0.52, proportions=0.5), irk=dict(caucasian=0.92, asian=0.04, african=0.04),
        ayar={'nose-hump': 0.65, 'nose-scale-vert': 0.3, 'nose-scale-depth': 0.35, 'nose-scale-horiz': -0.2, 'nose-point': -0.35, 'head-rectangular': 0.3, 'eye-height2': -0.4, 'eye-bag': 0.35, 'eye-eyefold': -0.35, 'eyebrows-trans': -0.3, 'eyebrows-angle': 0.1, 'cheek-bones': 0.55, 'cheek-volume': -0.55, 'cheek-inner': -0.3, 'mouth-angles': 0.1, 'forehead-scale-vert': 0.15, 'asym-nose-4': 0.45, 'asym-brown-2': 0.45, 'asym-jaw-3': 0.3, 'asym-eye-6': 0.35, 'asym-mouth-1': -0.35, 'asym-cheek-1': 0.3, 'browInnerUp': 0.15, 'eyeSquintLeft': 0.2, 'eyeSquintRight': 0.25},
        deri=dict(taban=[(OE, 0.4), (YE, 0.4), (YAE, 0.2)], yas=0.55, kizarti=0.55, gozalti=0.7, gunes=0.55, leke=0.35, ben=6, golge=0.5, tohum=51),
        kas=dict(kalin=1.0, uzun=1.0, kavis=0.3, birlesik=0.1), biyik=dict(boy=0.026, gen=1.05, sik=1.0, uc=0.0), sakalKil=dict(boy=0.095, sik=1.0, sivri=0.5), sacKil=dict(boy=0.060, tepe=0.9, alin=0.3, dalga=0.5, kir=0.15)),
    'b-y01': dict(  # yaşlı, ak sakal
        sinif='yasli', yas='yasli', sakal='uzun', sac='kisa', basliksiz=True, ten='T3', sacRenk='ak',
        makro=dict(gender=1.0, age=0.93, muscle=0.42, weight=0.47, height=0.42, proportions=0.45), irk=dict(caucasian=0.9, asian=0.06, african=0.04),
        ayar={'nose-hump': 0.6, 'nose-scale-vert': 0.35, 'nose-point': -0.5, 'nose-volume': 0.35, 'ear-scale': 0.4, 'ear-lobe': 0.5, 'eye-height2': -0.55, 'eye-bag': 0.65, 'eye-eyefold': -0.6, 'cheek-volume': -0.5, 'cheek-bones': 0.4, 'mouth-upperlip-volume': -0.4, 'eyebrows-trans': -0.35, 'asym-nose-3': 0.5, 'asym-brown-2': 0.5, 'asym-eye-5': 0.4, 'asym-cheek-1': 0.4, 'asym-jaw-2': 0.3, 'asym-ear-3': 0.3, 'head-age': 0.35, 'browInnerUp': 0.25, 'eyeSquintLeft': 0.3, 'eyeSquintRight': 0.35},
        deri=dict(taban=[(YE, 0.75), (YAE, 0.25)], yas=0.95, kizarti=0.8, gozalti=0.7, gunes=0.5, leke=0.7, ben=9, golge=0.25, tohum=23),
        kas=dict(kalin=1.25, uzun=1.1, kavis=0.35, birlesik=0.0, gur=1), biyik=dict(boy=0.028, gen=1.05, sik=0.95, uc=0.0), sakalKil=dict(boy=0.120, sik=0.95, sivri=0.35), sacKil=dict(boy=0.018, tepe=0.25, alin=1.0, dalga=0.3, kir=0.9)),
    'b-k01': dict(  # genç kadın
        sinif='kadin', yas='genc', sakal='yok', sac='topuz', basliksiz=True, ten='T3', sacRenk='koyu kahve',
        makro=dict(gender=0.0, age=0.54, muscle=0.44, weight=0.48, height=0.5, proportions=0.6, cupsize=0.5, firmness=0.55), irk=dict(caucasian=0.88, asian=0.07, african=0.05),
        ayar={'nose-hump': 0.3, 'nose-scale-depth': 0.1, 'nose-scale-vert': 0.1, 'eye-height2': -0.2, 'eye-scale': 0.1, 'eye-corner1': 0.15, 'mouth-upperlip-volume': 0.1, 'mouth-lowerlip-volume': 0.2, 'mouth-scale-horiz': 0.1, 'cheek-bones': 0.3, 'eyebrows-trans': -0.2, 'eyebrows-angle': -0.1, 'asym-nose-1': -0.3, 'asym-brown-1': 0.35, 'asym-mouth-1': -0.3, 'asym-eye-2': 0.35, 'asym-jaw-1': 0.3, 'asym-ear-1': 0.2, 'mouthSmileLeft': 0.06, 'mouthSmileRight': 0.10},
        deri=dict(taban=[(GK, 0.55), (OK, 0.25), (GK2, 0.2)], yas=0.08, kizarti=0.5, gozalti=0.35, gunes=0.25, leke=0.1, ben=4, golge=0.0, dudak=0.35, tohum=41),
        kas=dict(kalin=0.95, uzun=1.0, kavis=0.35, birlesik=0.05, ince=1), kirpik=1.0, sacKil=dict(ayrik=True, topuz=1.0, dalga=0.35)),
    'b-k02': dict(  # orta yaş kadın
        sinif='kadin', yas='orta', sakal='yok', sac='topuz', basliksiz=True, ten='T3', sacRenk='kahve',
        makro=dict(gender=0.0, age=0.72, muscle=0.44, weight=0.60, height=0.46, proportions=0.45, cupsize=0.55, firmness=0.35), irk=dict(caucasian=0.9, asian=0.06, african=0.04),
        ayar={'nose-hump': 0.5, 'nose-scale-horiz': 0.1, 'nose-volume': 0.25, 'nose-point': -0.25, 'eye-height2': -0.4, 'eye-bag': 0.35, 'eye-eyefold': -0.35, 'mouth-upperlip-volume': -0.2, 'mouth-lowerlip-volume': 0.05, 'mouth-angles': -0.15, 'cheek-volume': 0.15, 'cheek-bones': 0.15, 'eyebrows-trans': -0.3, 'eyebrows-angle': 0.1, 'chin-prominent': 0.15, 'asym-nose-2': -0.4, 'asym-brown-2': -0.4, 'asym-eye-4': 0.35, 'asym-jaw-1': 0.35, 'asym-cheek-1': -0.35, 'asym-mouth-2': 0.3, 'browInnerUp': 0.2},
        deri=dict(taban=[(OK, 0.5), (YK, 0.4), (GK2, 0.1)], yas=0.46, kizarti=0.6, gozalti=0.55, gunes=0.4, leke=0.35, ben=6, golge=0.0, dudak=0.2, tohum=53),
        kas=dict(kalin=0.95, uzun=0.95, kavis=0.2, birlesik=0.05, ince=1), kirpik=0.6, sacKil=dict(ayrik=True, topuz=0.9, dalga=0.45, kir=0.12)),
}
