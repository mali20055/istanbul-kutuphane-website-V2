// Canlılık (Faz 9, K-70): gemiler ve kayıklar, martılar, duman, sokakta insanlar. Saf hesap (three yok): deniz yolları,
// dönem tarifleri, sayılar, kıyafet paletleri, bütçe. Hepsi temsilî (araştırma 12): böyle gemiler, böyle insanlar vardı;
// tek tek bunlar değil. Yollar suda ve kıyı dolgularının dışında kalır (birim test arazi.png ile denetler).
//
// Hareket zamana bağlı, yıla değil: aynı gemi (tür + sıra) her yılda aynı yoldadır; yıl yalnız hangi gemilerin
// sahnede olduğunu seçer. Böylece yıl kayarken gemiler sıçramaz, yalnız eklenir ya da çıkar.
import { WORLD_H, WORLD_W, rng, toXZ, type Heightfield } from './geo';
import type { Card, SourceRef } from './kanit';

/** Kalite seviyesi (components/tarih3d/kalite.ts ile aynı adlar; lib katmanı bileşenlere bağlanmasın). */
export type CanliSeviye = 'hafif' | 'dengeli' | 'yuksek';

/**
 * Seviye bütçesi (araştırma 12 §7, PLAN Faz 9 kabulü): Hafif ≤ 8 çizim, ≤ 60k üçgen, ≤ 2 ms işlemci; Dengeli ≤ 16
 * çizim. `fps` canlılığın kare sınırı (kamera oynarken motor zaten her kareyi çizer). İnsan ve duman sayıları
 * kameranın çevresindeki evlerden seçilir; `insanOran` bir evin önünde yürüyen olma olasılığı.
 */
export const CANLI_BUTCE: Record<CanliSeviye, { cagri: number; ucgen: number; cpuMs: number; fps: number; insan: number; insanOran: number; duman: number }> = {
  hafif: { cagri: 8, ucgen: 60_000, cpuMs: 2, fps: 30, insan: 300, insanOran: 0.25, duman: 24 },
  dengeli: { cagri: 16, ucgen: 200_000, cpuMs: 4, fps: 30, insan: 800, insanOran: 0.4, duman: 60 },
  yuksek: { cagri: 24, ucgen: 400_000, cpuMs: 6, fps: 60, insan: 1600, insanOran: 0.55, duman: 120 },
};

/** Gemi ve kuş sayılarının çarpanı (seviyenin `density`'siyle aynı). */
export const CANLI_SIKLIK: Record<CanliSeviye, number> = { hafif: 0.45, dengeli: 0.75, yuksek: 1 };

/** İnsanlar kamera bu uzaklıktan (m) yakınken görünür; uzakta 1–2 piksel kalırlar (araştırma 12 §Kısaca 1). */
export const INSAN_UZAKLIK = 1700;
/** İnsan ve duman kaynakları kameranın baktığı noktanın bu yarıçapı (m) içindeki evlerden seçilir. */
export const YAKIN_YARICAP = 750;
/** Maket ölçeği: insan ×2, martı ×3 (gerçek boyda görünmezler; kartta yazılı). */
export const INSAN_OLCEK = 2;
export const KUS_OLCEK = 3;
/** Gemilerin hızı gerçeğin üç katı (maket zamanı; yakından bakınca kımıldadıkları görülsün). */
export const HIZ_CARPANI = 3;

// ---------------------------------------------------------------- deniz yolları

export type YolId = 'halic' | 'uskudar' | 'kadikoy' | 'bogaz' | 'marmara' | 'acik';

/**
 * Deniz yolu: enlem/boylam çoklu çizgisi ve iki yana sapma payı `en` (m). Noktalar su maskesinde (arazi ≤ 0, kıyı
 * dolguları hariç) kıyıdan en uzak çizgiye çekildi; uçlarda kıyıya en az 90 m kalır (dönüş yayı sığsın).
 */
export type DenizYolu = { id: YolId; ad: string; en: number; noktalar: readonly (readonly [number, number])[] };

export const DENIZ_YOLLARI: readonly DenizYolu[] = [
  {
    id: 'halic',
    ad: 'Haliç',
    // yukarı Haliç dar: sapma payı küçük
    en: 20,
    noktalar: [
      [41.0212, 28.9815],
      [41.0199, 28.9763],
      [41.0207, 28.9711],
      [41.0233, 28.9662],
      [41.0265, 28.9631],
      [41.0295, 28.9609],
      [41.0316, 28.9564],
      [41.0338, 28.9523],
      [41.0373, 28.9492],
      [41.0408, 28.9467],
      [41.0431, 28.9446],
    ],
  },
  {
    id: 'uskudar',
    ad: 'Eminönü–Üsküdar',
    en: 40,
    noktalar: [
      [41.0205, 28.984],
      [41.0219, 28.9887],
      [41.0228, 28.9931],
      [41.024, 28.9972],
      [41.0251, 29.0015],
      [41.0255, 29.003],
    ],
  },
  {
    id: 'kadikoy',
    ad: 'Karaköy–Kadıköy',
    en: 40,
    noktalar: [
      [41.0225, 28.9825],
      [41.0212, 28.9872],
      [41.0191, 28.9909],
      [41.0163, 28.9937],
      [41.0134, 28.996],
      [41.0097, 28.9982],
      [41.0068, 29.0],
      [41.0039, 29.0023],
      [41.0013, 29.005],
      [40.9989, 29.0082],
      [40.997, 29.012],
    ],
  },
  {
    id: 'bogaz',
    ad: 'Boğaz',
    en: 40,
    noktalar: [
      [40.995, 28.99],
      [40.9985, 28.993],
      [41.0014, 28.9948],
      [41.0045, 28.9963],
      [41.0077, 28.9974],
      [41.011, 28.9982],
      [41.0151, 28.9987],
      [41.0183, 28.9992],
      [41.0215, 29.0003],
      [41.0247, 29.0019],
      [41.0277, 29.004],
      [41.0304, 29.0065],
      [41.0335, 29.0102],
      [41.0359, 29.0146],
      [41.0375, 29.0182],
      [41.0395, 29.0218],
      [41.0415, 29.0256],
      [41.0435, 29.0298],
      [41.0457, 29.0338],
      [41.0483, 29.0374],
      [41.0512, 29.0404],
      [41.0542, 29.0429],
      [41.0574, 29.045],
      [41.0607, 29.0468],
      [41.0641, 29.0487],
      [41.0671, 29.0507],
      [41.0705, 29.0511],
      [41.074, 29.0521],
      [41.0773, 29.0555],
      [41.0797, 29.0593],
      [41.0829, 29.0614],
      [41.087, 29.0617],
      [41.0908, 29.0614],
      [41.094, 29.061],
    ],
  },
  {
    id: 'marmara',
    ad: 'Marmara kıyısı',
    en: 40,
    noktalar: [
      [40.997, 28.99],
      [40.9953, 28.986],
      [40.9938, 28.9818],
      [40.9925, 28.9774],
      [40.9914, 28.973],
      [40.9905, 28.9687],
      [40.9897, 28.9645],
      [40.9889, 28.9603],
      [40.9882, 28.9561],
      [40.9876, 28.9519],
      [40.9869, 28.9465],
      [40.9864, 28.9409],
      [40.9862, 28.9364],
      [40.986, 28.9315],
      [40.986, 28.928],
    ],
  },
  {
    id: 'acik',
    ad: 'Açık deniz',
    en: 40,
    noktalar: [
      [40.99, 28.99],
      [40.9872, 28.9924],
      [40.984, 28.9958],
      [40.9817, 28.9988],
      [40.9795, 29.0024],
      [40.978, 29.005],
    ],
  },
];

/** Yerel düzlemde (m) örneklenmiş yol: köşeler ve köşeye kadarki birikmiş uzunluk. */
export type Yol = { id: YolId; en: number; x: Float64Array; z: Float64Array; s: Float64Array; L: number };

export function yolKur(y: DenizYolu): Yol {
  const n = y.noktalar.length;
  const x = new Float64Array(n);
  const z = new Float64Array(n);
  const s = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const [px, pz] = toXZ(y.noktalar[i][0], y.noktalar[i][1]);
    x[i] = px;
    z[i] = pz;
    if (i) s[i] = s[i - 1] + Math.hypot(px - x[i - 1], pz - z[i - 1]);
  }
  return { id: y.id, en: y.en, x, z, s, L: s[n - 1] };
}

let YOLLAR: Yol[] | null = null;
/** Bütün yollar (bir kez kurulur). */
export function yollar(): Yol[] {
  return (YOLLAR ??= DENIZ_YOLLARI.map(yolKur));
}

/** Yol üstünde `s` metredeki nokta (uçlarda kırpılır). */
export function yolNoktasi(y: Yol, s: number): [number, number] {
  const n = y.s.length;
  if (s <= 0) return [y.x[0], y.z[0]];
  if (s >= y.L) return [y.x[n - 1], y.z[n - 1]];
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (y.s[m] <= s) lo = m;
    else hi = m;
  }
  const t = (s - y.s[lo]) / (y.s[hi] - y.s[lo] || 1);
  return [y.x[lo] + (y.x[hi] - y.x[lo]) * t, y.z[lo] + (y.z[hi] - y.z[lo]) * t];
}

/** Yolun `s`'deki yönü (birim): ±40 m'deki noktalardan; köşelerde yön yumuşak döner. */
export function yolYonu(y: Yol, s: number): [number, number] {
  const a = yolNoktasi(y, Math.max(0, Math.min(y.L - 80, s - 40)));
  const b = yolNoktasi(y, Math.min(y.L, Math.max(80, s + 40)));
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const l = Math.hypot(dx, dz) || 1;
  return [dx / l, dz / l];
}

// ---------------------------------------------------------------- gemiler

export type GemiTuru = 'kayik' | 'kurekli' | 'yelkenli' | 'carkli' | 'vapur';
export const GEMI_TURLERI: readonly GemiTuru[] = ['kayik', 'kurekli', 'yelkenli', 'carkli', 'vapur'];

export type GemiTarifi = {
  tur: GemiTuru;
  /** Sahnede görüldüğü yıllar (yaklaşık; kartta yazılı). */
  from: number;
  to: number;
  /** Gerçek seyir hızı (m/s); sahnede `HIZ_CARPANI` ile. */
  hiz: number;
  /** Yollara ağırlık (yazılmayan yolda bu tür yok). */
  yollar: Partial<Record<YolId, number>>;
  /** Yüksek seviyede sayı: [başladığı yıl, sayı] basamakları. */
  sayilar: readonly (readonly [number, number])[];
  /** Uçta (iskele, liman) bekleme (s). */
  bekle: number;
  /** Bacasından duman çıkar mı (yıla göre). */
  duman: (yil: number) => boolean;
};

export const GEMI_TARIFLERI: Readonly<Record<GemiTuru, GemiTarifi>> = {
  // Kayık: her dönemde; Osmanlı İstanbul'unun asıl ulaşımı (köprüden önce Haliç'i kayıkla geçerlerdi).
  kayik: {
    tur: 'kayik',
    from: -700,
    to: 2026,
    hiz: 1.6,
    yollar: { halic: 3, uskudar: 3, kadikoy: 2, bogaz: 2, marmara: 1 },
    sayilar: [
      [-700, 4],
      [-660, 10],
      [330, 16],
      [1453, 30],
      [1900, 16],
      [1950, 6],
    ],
    bekle: 20,
    duman: () => false,
  },
  // Kürekli savaş gemisi: antik çağın kürekli gemileri, Bizans dromonu, Osmanlı kadırgası. 18. yüzyılın sonunda
  // donanmada yelkenliler aldı yerini.
  kurekli: {
    tur: 'kurekli',
    from: -660,
    to: 1800,
    hiz: 2.5,
    yollar: { bogaz: 3, marmara: 2, halic: 2, acik: 1 },
    sayilar: [
      [-660, 3],
      [330, 4],
      [1453, 6],
    ],
    bekle: 40,
    duman: () => false,
  },
  // Yelkenli ticaret gemisi: antik ticaret gemisinden Ceneviz karakasına, Osmanlı kalyonuna ve 19. yüzyıl yelkenlisine.
  yelkenli: {
    tur: 'yelkenli',
    from: -660,
    to: 1930,
    hiz: 2.2,
    yollar: { bogaz: 3, marmara: 3, acik: 2, halic: 1 },
    sayilar: [
      [-660, 4],
      [330, 6],
      [1453, 10],
      [1850, 6],
    ],
    bekle: 60,
    duman: () => false,
  },
  // Yandan çarklı vapur: Şirket-i Hayriye 1851'de kuruldu, 1854'te Boğaz seferlerine başladı (K42).
  carkli: {
    tur: 'carkli',
    from: 1854,
    to: 1920,
    hiz: 4,
    yollar: { bogaz: 3, uskudar: 2, kadikoy: 2 },
    sayilar: [[1854, 5]],
    bekle: 30,
    duman: () => true,
  },
  // Pervaneli (uskurlu) şehir vapuru: 19. yüzyılın sonundan bugüne; buharlılar 1980'lerde çekildi, dizeller tütmez.
  vapur: {
    tur: 'vapur',
    from: 1880,
    to: 2026,
    hiz: 5,
    yollar: { uskudar: 3, kadikoy: 3, bogaz: 2, halic: 1 },
    sayilar: [
      [1880, 5],
      [1950, 10],
    ],
    bekle: 30,
    duman: (yil) => yil < 1985,
  },
};

/** Türün o yıldaki sayısı (yoğunlukla ölçeklenir; türün yıllarının dışında 0). */
export function gemiSayisi(tur: GemiTuru, yil: number, siklik = 1): number {
  const t = GEMI_TARIFLERI[tur];
  if (yil < t.from || yil > t.to) return 0;
  let n = 0;
  for (const [y, k] of t.sayilar) if (y <= yil) n = k;
  return n ? Math.max(1, Math.round(n * siklik)) : 0;
}

/** Tek gemi: hareket parametreleri (tür + sıraya bağlı, yıldan bağımsız). */
export type Gemi = {
  tur: GemiTuru;
  sira: number;
  yol: number;
  /** Başlangıç evresi (m, devrin içinde). */
  s0: number;
  /** Sahnedeki hız (m/s). */
  hiz: number;
  /** Seyir şeridi: yolun sağına uzaklık (m); dönüş yayının yarıçapı da bu. */
  serit: number;
  /** Uçta bekleme (m cinsinden: bekleme süresi × hız). */
  bekle: number;
  /** Boy çarpanı (aynı türde küçük farklar). */
  olcek: number;
};

const TUR_TOHUM: Record<GemiTuru, number> = { kayik: 11, kurekli: 23, yelkenli: 37, carkli: 41, vapur: 53 };

/** Türün `sira`ıncı gemisi: her zaman aynı yol, aynı şerit, aynı evre. */
export function gemi(tur: GemiTuru, sira: number): Gemi {
  const t = GEMI_TARIFLERI[tur];
  const R = rng(TUR_TOHUM[tur] * 7919 + sira * 104729);
  const ys = yollar();
  const adaylar = ys.map((y, i) => [i, t.yollar[y.id] ?? 0] as const).filter(([, w]) => w > 0);
  const top = adaylar.reduce((a, [, w]) => a + w, 0);
  let r = R() * top;
  let yol = adaylar[adaylar.length - 1][0];
  for (const [i, w] of adaylar) {
    r -= w;
    if (r < 0) {
      yol = i;
      break;
    }
  }
  const y = ys[yol];
  const hiz = t.hiz * HIZ_CARPANI * (0.85 + R() * 0.3);
  const serit = Math.max(8, y.en * (0.3 + R() * 0.7));
  const bekle = t.bekle * (0.6 + R() * 0.8) * hiz;
  const g: Gemi = { tur, sira, yol, s0: 0, hiz, serit, bekle, olcek: 0.9 + R() * 0.2 };
  g.s0 = R() * gemiDevri(g);
  return g;
}

/** O yılın gemileri (yoğunlukla). Türün ilk n gemisi alınır: yıl değişince var olanlar yerinde kalır. */
export function gemiPlani(yil: number, siklik = 1): Gemi[] {
  const out: Gemi[] = [];
  for (const tur of GEMI_TURLERI) {
    const n = gemiSayisi(tur, yil, siklik);
    for (let i = 0; i < n; i++) out.push(gemi(tur, i));
  }
  return out;
}

/** Bir gidiş-dönüşün uzunluğu (m): iki yol, iki bekleme, iki dönüş yayı. */
export function gemiDevri(g: Gemi): number {
  const L = yollar()[g.yol].L;
  return 2 * L + 2 * g.bekle + 2 * Math.PI * g.serit;
}

export type GemiKonum = { x: number; z: number; dx: number; dz: number; durgun: boolean };

/**
 * `t` saniyede geminin yeri ve burnunun yönü. Devir: yolda ileri → uçta bekle → yarım daire dönüş (yolun ucunun
 * ötesinde, şerit yarıçapında) → geri → başta bekle → dönüş. Gemi hep yolun sağından gider (karşılaşanlar çarpışmaz).
 */
export function gemiKonumu(g: Gemi, t: number, out: GemiKonum = { x: 0, z: 0, dx: 1, dz: 0, durgun: false }): GemiKonum {
  const y = yollar()[g.yol];
  const L = y.L;
  const yay = Math.PI * g.serit;
  const yarim = L + g.bekle + yay;
  let u = (g.s0 + g.hiz * t) % (2 * yarim);
  if (u < 0) u += 2 * yarim;
  const geri = u >= yarim;
  if (geri) u -= yarim;
  // gidişte s artar, dönüşte azalır; yön gidişin yönü ±
  const sUc = geri ? 0 : L;
  const isaret = geri ? -1 : 1;
  if (u < L) {
    const s = geri ? L - u : u;
    const [px, pz] = yolNoktasi(y, s);
    const [ex, ez] = yolYonu(y, s);
    const dx = ex * isaret;
    const dz = ez * isaret;
    // sağ: (−dz, dx)
    out.x = px - dz * g.serit;
    out.z = pz + dx * g.serit;
    out.dx = dx;
    out.dz = dz;
    out.durgun = false;
    return out;
  }
  const [px, pz] = yolNoktasi(y, sUc);
  const [ex, ez] = yolYonu(y, sUc);
  const dx = ex * isaret;
  const dz = ez * isaret;
  const sx = -dz;
  const sz = dx;
  if (u < L + g.bekle) {
    out.x = px + sx * g.serit;
    out.z = pz + sz * g.serit;
    out.dx = dx;
    out.dz = dz;
    out.durgun = true;
    return out;
  }
  // yarım daire: sağdan başlayıp ucun ötesinden sola geçer, yön ileriden geriye döner
  const a = ((u - L - g.bekle) / yay) * Math.PI;
  const c = Math.cos(a);
  const s = Math.sin(a);
  out.x = px + g.serit * (sx * c + dx * s);
  out.z = pz + g.serit * (sz * c + dz * s);
  out.dx = -sx * s + dx * c;
  out.dz = -sz * s + dz * c;
  out.durgun = false;
  return out;
}

// ---------------------------------------------------------------- martılar

export type Suru = { id: string; lat: number; lon: number; r: readonly [number, number]; h: readonly [number, number]; n: number };

/** Martı sürüleri: iskeleler, burunlar, Haliç. Yüksekte, deniz üstünde döner. Her dönemde (martı hep vardı). */
export const SURULER: readonly Suru[] = [
  { id: 'eminonu', lat: 41.0196, lon: 28.9752, r: [60, 160], h: [22, 55], n: 26 },
  { id: 'karakoy', lat: 41.0222, lon: 28.9808, r: [70, 180], h: [25, 60], n: 22 },
  { id: 'sarayburnu', lat: 41.0158, lon: 28.9905, r: [90, 220], h: [30, 70], n: 20 },
  { id: 'uskudar', lat: 41.0262, lon: 29.0072, r: [70, 180], h: [25, 60], n: 20 },
  { id: 'kadikoy', lat: 40.9965, lon: 29.0135, r: [80, 200], h: [25, 60], n: 18 },
  { id: 'kasimpasa', lat: 41.0302, lon: 28.9606, r: [50, 120], h: [20, 45], n: 14 },
  { id: 'besiktas', lat: 41.0405, lon: 29.0075, r: [90, 220], h: [30, 70], n: 16 },
];

export type Kus = { cx: number; cz: number; r: number; h: number; w: number; faz: number; sal: number };

export function kusPlani(siklik = 1): Kus[] {
  const out: Kus[] = [];
  SURULER.forEach((s, si) => {
    const R = rng(9001 + si * 613);
    const [cx, cz] = toXZ(s.lat, s.lon);
    const n = Math.max(3, Math.round(s.n * siklik));
    for (let i = 0; i < n; i++) {
      const r = s.r[0] + (s.r[1] - s.r[0]) * R();
      // süzülme hızı 9–14 m/s; sürünün çoğu aynı yöne döner
      const v = 9 + R() * 5;
      const yon = R() < 0.8 ? 1 : -1;
      out.push({ cx: cx + (R() - 0.5) * 60, cz: cz + (R() - 0.5) * 60, r, h: s.h[0] + (s.h[1] - s.h[0]) * R(), w: (yon * v) / r, faz: R() * Math.PI * 2, sal: 0.08 + R() * 0.12 });
    }
  });
  return out;
}

export type KusKonum = { x: number; y: number; z: number; ry: number; yatis: number };

/** `t` saniyede martının yeri: yarıçapı hafifçe salınan bir daire; dönüşe doğru yatar. */
export function kusKonumu(k: Kus, t: number, out: KusKonum = { x: 0, y: 0, z: 0, ry: 0, yatis: 0 }): KusKonum {
  const a = k.faz + k.w * t;
  const r = k.r * (1 + k.sal * Math.sin(t * 0.21 + k.faz * 3));
  out.x = k.cx + Math.cos(a) * r;
  out.z = k.cz + Math.sin(a) * r;
  out.y = k.h + Math.sin(t * 0.5 + k.faz) * 4;
  // teğet yön: d/da (cos a, sin a) = (−sin a, cos a) × işaret
  const sg = Math.sign(k.w) || 1;
  const dx = -Math.sin(a) * sg;
  const dz = Math.cos(a) * sg;
  // kuş +x yönünde uzanır (gemiyle aynı): yerel x → (cos ry, −sin ry)
  out.ry = Math.atan2(-dz, dx);
  out.yatis = 0.35 * sg;
  return out;
}

// ---------------------------------------------------------------- duman

/** Ev bacası: doğalgaz (1992) sonrasında kömür ve odun sobaları azaldı; bugünkü şehirde ev dumanı yok (temsilî). */
export const EV_DUMANI_SON = 1995;

export function evDumani(yil: number): boolean {
  return yil < EV_DUMANI_SON;
}

export function gemiDumani(tur: GemiTuru, yil: number): boolean {
  return GEMI_TARIFLERI[tur].duman(yil);
}

// ---------------------------------------------------------------- insanlar ve kıyafet

export type Siluet = 'tunik' | 'kaftan' | 'setre' | 'ceket';
export type BasBicimi = 'yok' | 'sarik' | 'fes' | 'sapka';

export type KiyafetDonemi = {
  id: 'antik' | 'bizans' | 'osmanli' | 'fes' | 'sapka' | 'bugun';
  ad: string;
  from: number;
  siluet: Siluet;
  /** Erkeklerin baş giyimi; kadınlarınki her dönemde örtü ya da açık (renk paletinden). */
  bas: BasBicimi;
  /** Gövde renkleri (erkek), baş giyimi renkleri. */
  govde: readonly number[];
  basRenk: readonly number[];
  /** Kadın: oran, uzun giysi rengi, örtü rengi. */
  kadin: number;
  kadinGovde: readonly number[];
  kadinBas: readonly number[];
  neden: string;
};

const SAC = 0x3a2a1e;

/** Kıyafet dönemleri. Biçim ve renkler temsilî; dönüm yılları belgeli (1829 kıyafet düzenlemesi, 1925 Şapka Kanunu). */
export const KIYAFETLER: readonly KiyafetDonemi[] = [
  {
    id: 'antik',
    ad: 'Antik çağ',
    from: -700,
    siluet: 'tunik',
    bas: 'yok',
    govde: [0xd8cbb0, 0xa8503a, 0x7d7a4a, 0x6d7f8c, 0xbfae8a],
    basRenk: [SAC],
    kadin: 0.4,
    kadinGovde: [0xc9b48f, 0x8a5a6a, 0x6d7f8c],
    kadinBas: [0xd8cbb0, SAC],
    neden: 'Yün ve keten tunik; kök boya kırmızısı, zeytin yeşili, boyasız kumaş. Temsilî.',
  },
  {
    id: 'bizans',
    ad: 'Bizans',
    from: 330,
    siluet: 'tunik',
    bas: 'yok',
    govde: [0xc9b48f, 0x8b3a3a, 0x3e5a7a, 0x6b5a3a, 0xa08060],
    basRenk: [SAC],
    kadin: 0.4,
    kadinGovde: [0x2e3b5a, 0x6b3a3a, 0x8c7a5a],
    kadinBas: [0x2e3b5a, 0xd8cbb0],
    neden: 'Uzun tunik, kadınlarda başı örten maforyon. Renkler temsilî (mozaik ve minyatürlerdeki halk giysisinden).',
  },
  {
    id: 'osmanli',
    ad: 'Osmanlı (kaftan ve sarık)',
    from: 1453,
    siluet: 'kaftan',
    bas: 'sarik',
    govde: [0x6b8f5e, 0x8c2f2f, 0x2f4f7f, 0xb59a6a, 0x5a4632],
    basRenk: [0xf0ebe0, 0xf0ebe0, 0xf0ebe0, 0xa8302a],
    kadin: 0.3,
    kadinGovde: [0x3c3a4a, 0x5a4a3a, 0x2f3f5f],
    kadinBas: [0xeeeae0],
    neden: 'Kaftan ve sarık; kadınlarda ferace ve beyaz yaşmak (Lorichs 1559, 1582 Surname minyatürleri). Renkler temsilî.',
  },
  {
    id: 'fes',
    ad: '19. yüzyıl (fes ve setre)',
    from: 1829,
    siluet: 'setre',
    bas: 'fes',
    govde: [0x2b2b33, 0x3a3328, 0x4a4a52, 0x33363f],
    basRenk: [0xa82222],
    kadin: 0.3,
    kadinGovde: [0x1d1d22, 0x2a2430, 0x3c3a4a],
    kadinBas: [0x1d1d22, 0xeeeae0],
    neden: '1829 kıyafet düzenlemesiyle sarığın yerini fes, kaftanın yerini setre aldı; kadınlarda çarşaf ve ferace (Preziosi suluboyaları). Temsilî.',
  },
  {
    id: 'sapka',
    ad: 'Cumhuriyet (şapka)',
    from: 1925,
    siluet: 'ceket',
    bas: 'sapka',
    govde: [0x3b3b40, 0x4a4035, 0x2f3540, 0x5a5550],
    basRenk: [0x3a3a3a, 0x4a4035],
    kadin: 0.4,
    kadinGovde: [0x5a5550, 0x3f4a5a, 0x6b4a3a],
    kadinBas: [SAC, 0x6b5a4a],
    neden: '25 Kasım 1925 Şapka Kanunu: fes yerine şapka. Ceket ve pantolon; renkler temsilî.',
  },
  {
    id: 'bugun',
    ad: 'Bugün',
    from: 1975,
    siluet: 'ceket',
    bas: 'yok',
    govde: [0x2f5f8f, 0xc04040, 0xd8c070, 0x507050, 0x888888, 0x303030],
    basRenk: [SAC],
    kadin: 0.5,
    kadinGovde: [0x8f3f5f, 0x2f5f8f, 0xd8d0c0, 0x303030],
    kadinBas: [SAC, 0x6b4a6a, 0xd8d0c0],
    neden: 'Şapkasız, renkli gündelik giysi. Temsilî.',
  },
];

export function kiyafet(yil: number): KiyafetDonemi {
  let k = KIYAFETLER[0];
  for (const d of KIYAFETLER) if (d.from <= yil) k = d;
  return k;
}

/** Bir yayanın görünüşü: kadın mı, gövde ve baş rengi (deterministik: ev sırasından). */
export function yaya(d: KiyafetDonemi, r1: number, r2: number, r3: number): { kadin: boolean; govde: number; bas: number } {
  const kadin = r1 < d.kadin;
  const g = kadin ? d.kadinGovde : d.govde;
  const b = kadin ? d.kadinBas : d.basRenk;
  return { kadin, govde: g[Math.floor(r2 * g.length) % g.length], bas: b[Math.floor(r3 * b.length) % b.length] };
}

/**
 * Çizilen arazinin yüksekliği: motorun `terrainGeometry`'si ızgarayı `stride` adımla seyreltir ve her hücreyi iki
 * üçgene böler (köşegen b–c). Yaya bu yüzeyin üstünde durmalı (tam çözünürlüklü yükselti seyrek arazide metrelerce
 * farklı olabilir).
 */
export function yuzeyY(hf: Heightfield, stride: number, x: number, z: number): number {
  const fx = Math.min(Math.max(((x + WORLD_W / 2) / WORLD_W) * (hf.w - 1), 0), hf.w - 1);
  const fz = Math.min(Math.max(((z + WORLD_H / 2) / WORLD_H) * (hf.h - 1), 0), hf.h - 1);
  const hucre = (f: number, n: number): [number, number] => {
    const son = n - 1;
    let a = Math.floor(f / stride) * stride;
    if (a >= son) a = Math.floor((son - 1) / stride) * stride;
    const b = Math.min(a + stride, son);
    return [a, b];
  };
  const [c0, c1] = hucre(fx, hf.w);
  const [r0, r1] = hucre(fz, hf.h);
  const tx = (fx - c0) / (c1 - c0 || 1);
  const tz = (fz - r0) / (r1 - r0 || 1);
  const d = hf.data;
  const ha = d[r0 * hf.w + c0];
  const hb = d[r0 * hf.w + c1];
  const hc = d[r1 * hf.w + c0];
  const hd = d[r1 * hf.w + c1];
  return tx + tz <= 1 ? ha + (hb - ha) * tx + (hc - ha) * tz : hd + (hc - hd) * (1 - tx) + (hb - hd) * (1 - tz);
}

/** Tamsayı karması (0–1): ev sırasından kararlı seçim (kamera kayınca seçilen evler değişmesin). */
export function karma(i: number, tohum = 0): number {
  let h = (i ^ (tohum * 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// ---------------------------------------------------------------- kartlar

export const CANLI_KAYNAKLARI: Record<string, SourceRef> = {
  hayriye: {
    id: 'hayriye',
    kind: 'modern araştırma',
    title: 'Vikipedi, “Şirket-i Hayriye”: 1851 kuruluş, 1854 ilk sefer, yandan çarklı vapurlar (TDV İslâm Ansiklopedisi’ne atıfla)',
    date: '2026',
    url: 'https://tr.wikipedia.org/wiki/%C5%9Eirket-i_Hayriye',
  },
  yenikapi: {
    id: 'yenikapi',
    kind: 'kazı',
    title: 'Yenikapı batıkları (Theodosius Limanı kazısı, 2004–2013): 37 batık, aralarında kürekli savaş gemileri (galea) ve ticaret gemileri',
    date: '2013',
  },
  lorichs: {
    id: 'lorichs',
    kind: 'çağdaş görsel',
    title: 'Melchior Lorichs, İstanbul panoraması (1559): Haliç’te kadırgalar, kayıklar, kıyafetler',
    date: '1559',
  },
  surname: {
    id: 'surname',
    kind: 'çağdaş görsel',
    title: 'Surname-i Hümayun minyatürleri (1582): Hipodromdaki esnaf alayı, dönem kıyafetleri',
    date: '1582',
    url: 'https://commons.wikimedia.org/wiki/File:Surname_338b-339a.jpg',
  },
  preziosi: {
    id: 'preziosi',
    kind: 'çağdaş görsel',
    title: 'Amedeo Preziosi suluboyaları (1840’lar–1882): sokak hayatı, fes, setre, çarşaf',
    date: '1860',
  },
  sapka: {
    id: 'sapka',
    kind: 'modern araştırma',
    title: 'Şapka Kanunu (25 Kasım 1925, 671 sayılı kanun)',
    date: '1925',
  },
  a12: {
    id: 'a12',
    kind: 'modern araştırma',
    title: 'Sitenin araştırması: canlılık (kalabalık, gemiler, kuşlar, duman), dönem uygunluğu (docs/tarih-3b/arastirma/12)',
    date: '2026',
  },
};

const GEMI_ADI: Record<GemiTuru, (yil: number) => string> = {
  kayik: (y) => (y < 1453 ? 'Kayık' : y < 1950 ? 'Kayık (pazar ve yolcu kayığı)' : 'Kayık'),
  kurekli: (y) => (y < 330 ? 'Kürekli gemi' : y < 1453 ? 'Dromon (kürekli savaş gemisi)' : 'Kadırga'),
  yelkenli: (y) => (y < 330 ? 'Ticaret gemisi' : y < 1453 ? 'Ticaret gemisi' : y < 1700 ? 'Karaka ve kalyon' : 'Yelkenli'),
  carkli: () => 'Yandan çarklı vapur',
  vapur: (y) => (y < 1985 ? 'Şehir vapuru' : 'Şehir hattı vapuru'),
};

const GEMI_OZET: Record<GemiTuru, string> = {
  kayik: 'Kürekle yürüyen küçük tekne. Köprülerden ve vapurlardan önce şehrin iki yakası arasında asıl ulaşım kayıktı.',
  kurekli: 'Uzun, dar, kürekli savaş gemisi. Yenikapı kazısında Bizans dönemi kürekli gemiler bulundu; Osmanlı donanmasının kadırgaları 18. yüzyıl sonuna dek kullanıldı.',
  yelkenli: 'Yük taşıyan yelkenli. Biçim dönemden döneme değişti (antik ticaret gemisi, Ceneviz karakası, kalyon); maket tek bir yuvarlak gövdeyle gösteriyor.',
  carkli: 'Yanlarındaki çarklarla yürüyen buharlı vapur. Şirket-i Hayriye 1851’de kuruldu, 1854’te Boğaz seferlerine başladı.',
  vapur: 'Pervaneli şehir vapuru. Buharlılar bacalarından tüterdi; 1980’lerden sonra dizel vapurlar geldi.',
};

const GEMI_KAYNAK: Record<GemiTuru, string[]> = {
  kayik: ['lorichs', 'a12'],
  kurekli: ['yenikapi', 'lorichs', 'a12'],
  yelkenli: ['yenikapi', 'lorichs', 'a12'],
  carkli: ['hayriye', 'a12'],
  vapur: ['hayriye', 'a12'],
};

export function isGemiTuru(s: string): s is GemiTuru {
  return (GEMI_TURLERI as readonly string[]).includes(s);
}

/** Gemi sınıf kartı (`canli:<tür>`); kanıt temsilî. Hız ve boy maket ölçeğinde. */
export function canliKarti(ad: string, yil: number): Card | null {
  if (!isGemiTuru(ad)) return null;
  const t = GEMI_TARIFLERI[ad];
  return {
    id: `canli:${ad}`,
    name: GEMI_ADI[ad](yil),
    period: { from: t.from, to: t.to },
    state: 'bakımlı',
    isClass: true,
    claims: [
      { aspect: 'biçim', level: 'temsilî', sources: GEMI_KAYNAK[ad], why: 'Gövde, kürek ve yelken oranları türün genel biçiminden; tek tek gemiler değil.' },
      { aspect: 'yer', level: 'temsilî', sources: ['a12'], why: 'Yollar suyun ortasından çizildi; sayılar ve hız maket için (hız gerçeğin üç katı).' },
    ],
    summary: GEMI_OZET[ad],
    origin: { method: 'kuralla', tool: 'lib/tarih3d/canli.ts' },
  };
}
