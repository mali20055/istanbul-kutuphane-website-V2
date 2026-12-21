// Gök hesabı (Faz 10, K-71): tarihî bir gün ve saatte İstanbul'dan Güneş ve Ay nerede, Ay'ın ne kadarı aydınlık.
// Saf ve küçük: tarayıcıda çalışır, kitaplık gerektirmez. Doğruluğu birim testinde `astronomy-engine` (MIT, yalnız
// geliştirme bağımlılığı) ile karşılaştırılır: Güneş ≤ 0,05° (MÖ 700 – 2026), Ay 1000 sonrası ≤ 0,1°, antik çağda ≤ 0,5°. Tutulma gibi seyrek olaylar
// burada hesaplanmaz; betikle (`scripts/tarih3d/gok.mjs`) bir kez hesaplanıp `gokKayit.ts`'e yazılır.
//
// Yöntem: Meeus, *Astronomical Algorithms* (2. bs., 1998), bölüm 7 (Jülyen günü), 12 (yıldız zamanı), 13 (yatay
// koordinat), 25 (Güneş, düşük doğruluk), 47 (Ay, ana terimler), 48 (evre); ΔT için Espenak ve Meeus (2006, NASA).
// Takvim: 15 Ekim 1582'den önce Jülyen (tarihçilerin kullandığı; 1453 tarihleri Jülyen), sonra Gregoryen.
// Saat: yerel ortalama güneş saati (saat dilimi 19. yüzyıl sonundan önce yoktu).

const RAD = Math.PI / 180;
const sin = (d: number) => Math.sin(d * RAD);
const cos = (d: number) => Math.cos(d * RAD);
const norm = (d: number) => ((d % 360) + 360) % 360;

/** Gözlemci: Ayasofya çevresi (sahnenin ortası). */
export const GOZLEMCI = { lat: 41.0086, lon: 28.9802 } as const;

export type Takvim = 'jul' | 'greg';

/** Tarihsel yıl (MÖ yıllar eksi, sıfır yılı yok) → gökbilim yılı (0 = MÖ 1). */
export function gokYili(yil: number): number {
  return yil < 0 ? yil + 1 : yil;
}

/** Tarihin takvimi: 15 Ekim 1582'den önce Jülyen. */
export function takvimOf(yil: number, ay: number, gun: number): Takvim {
  if (yil !== 1582) return yil < 1582 ? 'jul' : 'greg';
  return ay < 10 || (ay === 10 && gun < 15) ? 'jul' : 'greg';
}

/** Jülyen günü (Meeus 7.1). `yil` tarihsel yıldır; `gun` kesirli olabilir (0,5 = öğlen UT). */
export function jdOf(yil: number, ay: number, gun: number, takvim: Takvim = takvimOf(yil, ay, Math.floor(gun))): number {
  let y = gokYili(yil);
  let m = ay;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  let b = 0;
  if (takvim === 'greg') {
    const a = Math.floor(y / 100);
    b = 2 - a + Math.floor(a / 4);
  }
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + gun + b - 1524.5;
}

/** Jülyen gününden takvim tarihi (Meeus 7.2'nin tersi): tarihsel yıl, ay, gün (kesirli). */
export function tarihOf(jd: number): { yil: number; ay: number; gun: number; takvim: Takvim } {
  const z = Math.floor(jd + 0.5);
  const f = jd + 0.5 - z;
  let a = z;
  let takvim: Takvim = 'jul';
  if (z >= 2299161) {
    const al = Math.floor((z - 1867216.25) / 36524.25);
    a = z + 1 + al - Math.floor(al / 4);
    takvim = 'greg';
  }
  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);
  const gun = b - d - Math.floor(30.6001 * e) + f;
  const ay = e < 14 ? e - 1 : e - 13;
  const y = ay > 2 ? c - 4716 : c - 4715;
  return { yil: y <= 0 ? y - 1 : y, ay, gun, takvim };
}

/** ΔT = TT − UT, saniye (Espenak ve Meeus 2006 polinomları). Ondalık gökbilim yılıyla. */
export function deltaT(y: number): number {
  if (y < -500) {
    const u = (y - 1820) / 100;
    return -20 + 32 * u * u;
  }
  if (y < 500) {
    const u = y / 100;
    return 10583.6 - 1014.41 * u + 33.78311 * u ** 2 - 5.952053 * u ** 3 - 0.1798452 * u ** 4 + 0.022174192 * u ** 5 + 0.0090316521 * u ** 6;
  }
  if (y < 1600) {
    const u = (y - 1000) / 100;
    return 1574.2 - 556.01 * u + 71.23472 * u ** 2 + 0.319781 * u ** 3 - 0.8503463 * u ** 4 - 0.005050998 * u ** 5 + 0.0083572073 * u ** 6;
  }
  if (y < 1700) {
    const t = y - 1600;
    return 120 - 0.9808 * t - 0.01532 * t ** 2 + t ** 3 / 7129;
  }
  if (y < 1800) {
    const t = y - 1700;
    return 8.83 + 0.1603 * t - 0.0059285 * t ** 2 + 0.00013336 * t ** 3 - t ** 4 / 1174000;
  }
  if (y < 1860) {
    const t = y - 1800;
    return 13.72 - 0.332447 * t + 0.0068612 * t ** 2 + 0.0041116 * t ** 3 - 0.00037436 * t ** 4 + 0.0000121272 * t ** 5 - 0.0000001699 * t ** 6 + 0.000000000875 * t ** 7;
  }
  if (y < 1900) {
    const t = y - 1860;
    return 7.62 + 0.5737 * t - 0.251754 * t ** 2 + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4 + t ** 5 / 233174;
  }
  if (y < 1920) {
    const t = y - 1900;
    return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4;
  }
  if (y < 1941) {
    const t = y - 1920;
    return 21.2 + 0.84493 * t - 0.0761 * t ** 2 + 0.0020936 * t ** 3;
  }
  if (y < 1961) {
    const t = y - 1950;
    return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547;
  }
  if (y < 1986) {
    const t = y - 1975;
    return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718;
  }
  if (y < 2005) {
    const t = y - 2000;
    return 63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5;
  }
  if (y < 2050) {
    const t = y - 2000;
    return 62.92 + 0.32217 * t + 0.005589 * t ** 2;
  }
  const u = (y - 1820) / 100;
  return -20 + 32 * u * u - 0.5628 * (2150 - y);
}

/** Jülyen gününün ondalık gökbilim yılı (ΔT için yeterli). */
function ondalikYil(jd: number): number {
  return 2000 + (jd - 2451545) / 365.25;
}

/** Ekliptikten ekvatora (λ, β, ε derece) → sağ açıklık ve dik açıklık, derece. */
function ekvator(lam: number, bet: number, eps: number): { ra: number; dec: number } {
  const ra = Math.atan2(sin(lam) * cos(eps) - Math.tan(bet * RAD) * sin(eps), cos(lam)) / RAD;
  const dec = Math.asin(sin(bet) * cos(eps) + cos(bet) * sin(eps) * sin(lam)) / RAD;
  return { ra: norm(ra), dec };
}

/** Güneş (Meeus 25, düşük doğruluk): görünür ekliptik boylamı, uzaklık (AB), eğiklik. T: J2000'den TT yüzyılı. */
function gunesEkliptik(T: number) {
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
  const nu = M + C;
  const R = (1.000001018 * (1 - e * e)) / (1 + e * cos(nu));
  const om = 125.04 - 1934.136 * T;
  const lam = L0 + C - 0.00569 - 0.00478 * sin(om);
  const eps0 = 23 + 26 / 60 + 21.448 / 3600 - (46.815 * T + 0.00059 * T * T - 0.001813 * T ** 3) / 3600;
  return { lam: norm(lam), R, eps: eps0 + 0.00256 * cos(om), epsOrt: eps0 };
}

// Meeus tablo 47.A (D, M, M', F, Σl ×1e-6°, Σr ×1e-3 km) ve 47.B (Σb); büyükten küçüğe ana terimler
const AY_L: readonly (readonly [number, number, number, number, number, number])[] = [
  [0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968],
  [0, 0, 2, 0, 213618, -569925], [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149],
  [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138], [2, 0, 1, 0, 53322, -170733],
  [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743],
  [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321], [0, 0, 1, 2, -12528, 0],
  [0, 0, 1, -2, 10980, 79661], [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210],
  [4, 0, -2, 0, 8548, -21636], [2, 1, -1, 0, -7888, 24208], [2, 1, 0, 0, -6766, 30824],
  [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831],
  [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403],
  [0, 1, -2, 0, -2689, -7003], [2, 0, -1, 2, -2602, 0], [2, -1, -2, 0, 2390, 10056],
  [1, 0, 1, 0, -2348, 6322], [2, -2, 0, 0, 2236, -9884], [0, 1, 2, 0, -2120, 5751],
  [0, 2, 0, 0, -2069, 0], [2, -2, -1, 0, 2048, -4950], [2, 0, 1, -2, -1773, 4130],
  [2, 0, 0, 2, -1595, 0], [4, -1, -1, 0, 1215, -3958], [0, 0, 2, 2, -1110, 0],
  [3, 0, -1, 0, -892, 3258], [2, 1, 1, 0, -810, 2616], [4, -1, -2, 0, 759, -1897],
  [0, 2, -1, 0, -713, -2117], [2, 2, -1, 0, -700, 2354], [2, 1, -2, 0, 691, 0],
  [2, -1, 0, -2, 596, 0], [4, 0, 1, 0, 549, -1423], [0, 0, 4, 0, 537, -1117],
  [4, -1, 0, 0, 520, -1571], [1, 0, -2, 0, -487, -1739], [2, 1, 0, -2, -399, 0],
  [0, 0, 2, -2, -381, -4421], [1, 1, 1, 0, 351, 0], [3, 0, -2, 0, -340, 0],
  [4, 0, -3, 0, 330, 0], [2, -1, 2, 0, 327, 0], [0, 2, 1, 0, -323, 1165],
  [1, 1, -1, 0, 299, 0], [2, 0, 3, 0, 294, 0], [2, 0, -1, -2, 0, 8752],
];
const AY_B: readonly (readonly [number, number, number, number, number])[] = [
  [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237],
  [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198],
  [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324],
  [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463], [2, -1, 0, 1, 2211],
  [2, -1, -1, -1, 2065], [0, 1, -1, -1, -1870], [4, 0, -1, -1, 1828], [0, 1, 0, 1, -1794],
  [0, 0, 0, 3, -1749], [0, 1, -1, 1, -1565], [1, 0, 0, 1, -1491], [0, 1, 1, 1, -1475],
  [0, 1, 1, -1, -1410], [0, 1, 0, -1, -1344], [1, 0, 0, -1, -1335], [0, 0, 3, 1, 1107],
  [4, 0, 0, -1, 1021], [4, 0, -1, 1, 833],
];

/** Ay (Meeus 47, ana terimler): görünür ekliptik boylamı ve enlemi (derece), uzaklık (km). */
function ayEkliptik(T: number) {
  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T ** 3 / 538841 - T ** 4 / 65194000;
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T ** 3 / 545868 - T ** 4 / 113065000;
  const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + T ** 3 / 24490000;
  const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T ** 3 / 69699 - T ** 4 / 14712000;
  const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T - T ** 3 / 3526000 + T ** 4 / 863310000;
  const A1 = 119.75 + 131.849 * T;
  const A2 = 53.09 + 479264.29 * T;
  const A3 = 313.45 + 481266.484 * T;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  let sl = 0;
  let sr = 0;
  for (const [d, m, mp, f, l, r] of AY_L) {
    const k = m === 0 ? 1 : Math.abs(m) === 1 ? E : E * E;
    const a = d * D + m * M + mp * Mp + f * F;
    sl += l * k * sin(a);
    sr += r * k * cos(a);
  }
  let sb = 0;
  for (const [d, m, mp, f, b] of AY_B) {
    const k = m === 0 ? 1 : Math.abs(m) === 1 ? E : E * E;
    sb += b * k * sin(d * D + m * M + mp * Mp + f * F);
  }
  sl += 3958 * sin(A1) + 1962 * sin(Lp - F) + 318 * sin(A2);
  sb += -2235 * sin(Lp) + 382 * sin(A3) + 175 * sin(A1 - F) + 175 * sin(A1 + F) + 127 * sin(Lp - Mp) - 115 * sin(Lp + Mp);
  // nütasyon boylamda (kısa): Δψ ≈ −17,20″ sin Ω − 1,32″ sin 2L☉
  const om = 125.04452 - 1934.136261 * T;
  const Ls = 280.4665 + 36000.7698 * T;
  const dpsi = (-17.2 * sin(om) - 1.32 * sin(2 * Ls) - 0.23 * sin(2 * Lp) + 0.21 * sin(2 * om)) / 3600;
  return { lam: norm(Lp + sl / 1e6 + dpsi), bet: sb / 1e6, km: 385000.56 + sr / 1000 };
}

/** Greenwich ortalama yıldız zamanı, derece (Meeus 12.4); `jd` UT. */
function gmst(jd: number): number {
  const T = (jd - 2451545) / 36525;
  return norm(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T - T ** 3 / 38710000);
}

/** Ekvatordan ufka: yükseklik ve azimut (kuzeyden saat yönünde), derece. */
function ufuk(ra: number, dec: number, jdUT: number, lat: number, lon: number): { alt: number; az: number } {
  const H = gmst(jdUT) + lon - ra;
  const alt = Math.asin(sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(H)) / RAD;
  const az = Math.atan2(-cos(dec) * sin(H), sin(dec) * cos(lat) - cos(dec) * cos(H) * sin(lat)) / RAD;
  return { alt, az: norm(az) };
}

export type GokAni = {
  /** Jülyen günü (UT). */
  jd: number;
  gunes: { alt: number; az: number };
  /** Ay: yüzeyden görünen (paralaks düzeltmeli) yükseklik ve azimut; aydınlık kesir (0–1), büyüyor mu. */
  ay: { alt: number; az: number; aydinlik: number; buyuyor: boolean; km: number; geoAlt: number };
  /** Yerin gölgesi Ay'da (tutulma): yerin merkezinden bakışla. */
  golge: AyGolgesi;
};

/**
 * Yerin gölgesi ve Ay, yerin merkezinden bakışla (derece): gölge ekseniyle Ay'ın merkezi arasındaki açı, tam gölge
 * (umbra) ve yarı gölge yarıçapları (Danjon: atmosfer için %2 büyütülür), Ay'ın yarıçapı; `ortulme` Ay diskinin tam
 * gölgede kalan kesri (alan, 0–1). Gölgenin Ay'daki yeri gözlemciye göre değişmez (gölge Ay'ın yüzeyindedir).
 */
export type AyGolgesi = { ayrilik: number; umbra: number; yari: number; ayR: number; ortulme: number };

/** r yarıçaplı diskin, merkezleri d uzaklıkta R yarıçaplı dairece örtülen kesri (alan). */
export function diskOrtusu(r: number, R: number, d: number): number {
  if (d >= r + R) return 0;
  if (d <= R - r) return 1;
  if (d <= r - R) return (R * R) / (r * r);
  const a1 = r * r * Math.acos((d * d + r * r - R * R) / (2 * d * r));
  const a2 = R * R * Math.acos((d * d + R * R - r * r) / (2 * d * R));
  const a3 = 0.5 * Math.sqrt((-d + r + R) * (d + r - R) * (d - r + R) * (d + r + R));
  return (a1 + a2 - a3) / (Math.PI * r * r);
}

function golgeOf(g: { lam: number; R: number }, a: { lam: number; bet: number; km: number }): AyGolgesi {
  const ayrilik = Math.acos(Math.min(1, Math.max(-1, cos(a.bet) * cos(a.lam - g.lam - 180)))) / RAD;
  const piAy = Math.asin(6378.14 / a.km) / RAD;
  const ayR = Math.asin(1737.4 / a.km) / RAD;
  const kmG = g.R * 149597870.7;
  const sGun = Math.asin(696000 / kmG) / RAD;
  const piGun = Math.asin(6378.14 / kmG) / RAD;
  const umbra = 1.02 * (piAy + piGun - sGun);
  const yari = 1.02 * (piAy + piGun + sGun);
  return { ayrilik, umbra, yari, ayR, ortulme: diskOrtusu(ayR, umbra, ayrilik) };
}

/** Bir anın göğü: `jdUT` Jülyen günü (UT). Kırılma eklenmez (geometrik yükseklik). */
export function gokAni(jdUT: number, gozlemci: { lat: number; lon: number } = GOZLEMCI): GokAni {
  const jdTT = jdUT + deltaT(ondalikYil(jdUT)) / 86400;
  const T = (jdTT - 2451545) / 36525;
  const g = gunesEkliptik(T);
  const ge = ekvator(g.lam, 0, g.eps);
  const gunes = ufuk(ge.ra, ge.dec, jdUT, gozlemci.lat, gozlemci.lon);
  const a = ayEkliptik(T);
  const ae = ekvator(a.lam, a.bet, g.eps);
  const geo = ufuk(ae.ra, ae.dec, jdUT, gozlemci.lat, gozlemci.lon);
  // yüzeyden bakış: Ay paralaks kadar alçak görünür (≈ 0,95°)
  const pi = Math.asin(6378.14 / a.km) / RAD;
  const alt = geo.alt - Math.asin(sin(pi) * cos(geo.alt)) / RAD;
  // evre (Meeus 48): Ay–Güneş uzanımı ve evre açısı
  const psi = Math.acos(cos(a.bet) * cos(a.lam - g.lam)) / RAD;
  const Rkm = g.R * 149597870.7;
  const i = Math.atan2(Rkm * sin(psi), a.km - Rkm * cos(psi)) / RAD;
  return {
    jd: jdUT,
    gunes,
    ay: { alt, az: geo.az, aydinlik: (1 + cos(i)) / 2, buyuyor: norm(a.lam - g.lam) < 180, km: a.km, geoAlt: geo.alt },
    golge: golgeOf(g, a),
  };
}

/** Yalnız Güneş'in yüksekliği (Ay'sız, gün doğumu/batımı aramasında ucuz yol). */
export function gunesYuksekligi(jdUT: number, gozlemci: { lat: number; lon: number } = GOZLEMCI): number {
  const T = (jdUT + deltaT(ondalikYil(jdUT)) / 86400 - 2451545) / 36525;
  const g = gunesEkliptik(T);
  const ge = ekvator(g.lam, 0, g.eps);
  return ufuk(ge.ra, ge.dec, jdUT, gozlemci.lat, gozlemci.lon).alt;
}

/** Yerel ortalama güneş saati (saat, kesirli) → UT Jülyen günü. */
export function yereldenJd(yil: number, ay: number, gun: number, saat: number, lon: number = GOZLEMCI.lon): number {
  return jdOf(yil, ay, gun + (saat - lon / 15) / 24);
}

/** UT Jülyen gününden yerel ortalama güneş saati (0–24). */
export function yerelSaat(jdUT: number, lon: number = GOZLEMCI.lon): number {
  const f = jdUT + 0.5 + lon / 15 / 24;
  return (f - Math.floor(f)) * 24;
}

/**
 * Güneşin verilen yüksekliği geçtiği an (doğuş için `dogus` true, batış için false), o günün yerel saatinde arar.
 * Kırılma ve yarıçap için ufuk −0,833° alınır (Meeus 15). Yoksa (kutup günü/gecesi) null.
 */
export function gunesGecisi(yil: number, ay: number, gun: number, dogus: boolean, esik = -0.833): number | null {
  const f = (s: number) => gunesYuksekligi(yereldenJd(yil, ay, gun, s)) - esik;
  // öğle ile gece yarısı arasında ikiye bölerek (22 adımda < 0,02 sn)
  let a = dogus ? 0 : 12;
  let b = dogus ? 12 : 24;
  if (Math.sign(f(a)) === Math.sign(f(b))) return null;
  for (let k = 0; k < 22; k++) {
    const m = (a + b) / 2;
    if (Math.sign(f(m)) === Math.sign(f(a))) a = m;
    else b = m;
  }
  return (a + b) / 2;
}

/** Saati “19.42” biçiminde yazar. */
export function saatYaz(saat: number): string {
  const dk = Math.round(saat * 60);
  const s = Math.floor(dk / 60) % 24;
  const d = dk % 60;
  return `${String(s).padStart(2, '0')}.${String(d).padStart(2, '0')}`;
}

/** Ufuk koordinatından dünya yönü (birim vektör): x doğu, y yukarı, z güney (maketin ekseni). */
export function gokYonu(alt: number, az: number): [number, number, number] {
  return [cos(alt) * sin(az), sin(alt), -cos(alt) * cos(az)];
}
