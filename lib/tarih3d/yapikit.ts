// Simge yapı kiti v1 (Faz 4, K-64): Osmanlı camisi, minare, ağırlık kulesi, Ayasofya, Galata Kulesi, dubalı köprü,
// anıt sütun, Hipodrom; Faz 4b'de hisarlar, saraylar, Milion ve Konstantin Forumu; hepsi parametreli ve dönem hâli (lib/tarih3d/haller.ts) bu parametreleri değiştirir.
// Temel parçalar kit.ts'ten; ölçüler metre, y yukarı, yerel +z yapının ana ekseni (camide kıble, kilisede apsis).
// Yerel +x, +z'nin solunda kalır: +z doğuysa +x kuzeydir. Ayrıntı kanıtı aşmaz: pencere, süs, yazı yok.
import { Matrix4, Quaternion, Vector3, type BufferGeometry } from 'three';
import { M, box, cone, dome, merge, ozelde, place, prism, uzakta, type Mat } from './kit';
import { alem, esitAcilar, pencere, pencereHalkasi, pencereSirasi } from './yakinKit';

// ---------------------------------------------------------------- minare ve ağırlık kulesi

export type MinareTanim = {
  /** Yerden külah ucuna yükseklik (alem hariç). */
  h: number;
  serefe: number;
  /** Gövde yarıçapı; verilmezse boyla orantılı. */
  r?: number;
  mat?: Mat;
};

/** Osmanlı minaresi: sekizgen kaide (pabuç), ince gövde, şerefeler, kurşun külah. */
export function minare(o: MinareTanim): BufferGeometry {
  const { h, serefe, mat = M.tas } = o;
  const r = o.r ?? Math.max(1.1, h * 0.021);
  const kaide = h * 0.11;
  const kulah = h * 0.15;
  const govde = h - kaide - kulah;
  const parts = [prism(r * 1.35, kaide, 8, mat), place(prism(r, govde, 16, mat, r * 0.94), 0, kaide, 0)];
  for (let i = 0; i < serefe; i++) {
    // şerefeler gövdenin üst yarısına dağılır; sonuncusu peteğin hemen altında
    const y = kaide + govde * (0.5 + (0.42 * (i + 1)) / serefe);
    parts.push(place(prism(r * 1.6, 0.9, 16, mat), 0, y, 0));
    if (!uzakta()) parts.push(place(prism(r * 1.6, 1.1, 16, mat, r * 1.6, true), 0, y + 0.9, 0));
    // yakın plan: şerefenin altındaki genişleyen çıkma (mukarnas kütlesi, sadeleştirilmiş)
    if (ozelde()) parts.push(place(prism(r, 1.4, 16, mat, r * 1.6), 0, y - 1.4, 0));
  }
  parts.push(place(cone(r * 1.02, kulah, 16, M.kursun), 0, kaide + govde, 0));
  if (ozelde()) {
    // gövdede merdiven pencereleri (dar yarıklar) ve külahın ucunda alem
    for (let k = 0; k < 3; k++) parts.push(...pencereHalkasi({ x: 0, z: 0, R: r * 0.97, acilar: esitAcilar(2, k * 1.1), y: kaide + govde * (0.12 + k * 0.14), w: 0.35, h: 1.2, d: 0.3, kemer: false }));
    parts.push(place(alem(Math.max(1.6, h * 0.045)), 0, kaide + govde + kulah - 0.2, 0));
  }
  return merge(parts);
}

/** Ağırlık kulesi: kubbe kemerlerinin köşesinde sekizgen gövde ve küçük kubbe. */
export function agirlikKulesi(r: number, h: number): BufferGeometry {
  const parts = [prism(r, h, 8, M.tas), place(dome({ r: r * 1.02, seg: 8, rings: 3 }), 0, h, 0)];
  if (ozelde()) parts.push(place(alem(1.5), 0, h + r * 1.0, 0));
  return merge(parts);
}

// ---------------------------------------------------------------- Osmanlı camisi

export type CamiTanim = {
  /** Ana kubbe çapı. */
  D: number;
  /** Ana kubbe tepesinin yerden yüksekliği (alem hariç). */
  tepe: number;
  /** Yarım kubbe sayısı: 1 kıble yönünde (+z), 2 kıble ve giriş ekseninde, 4 dört yönde. */
  yarim: 0 | 1 | 2 | 4;
  eksedra?: boolean;
  /**
   * Minare düzeni: `on` iki (cami–avlu köşeleri), `avlu` dört (avlunun köşeleri), `alti` altı (cami köşeleri + avlunun
   * uzak köşeleri), `kanat` iki (giriş cephesinde, eksenden `x` uzakta: Bayezid'in tabhane kanatlarının uçları), `tek`
   * bir (giriş cephesinin bir köşesinde, ya da eksenden `x` uzakta).
   */
  minare: { duzen: 'on' | 'avlu' | 'alti' | 'kanat' | 'tek'; h: number; serefe: number; h2?: number; serefe2?: number; x?: number } | null;
  avlu?: boolean;
  /** Kubbe çökmüş (deprem): kasnak ve yarım kubbeler durur, ana kubbe yok. */
  kubbesiz?: boolean;
  /** Yapım hâlinde: duvarlar bu orana kadar yükselmiş (0–1), üst örtü yok. */
  yapim?: number;
  /** Cami bu yükseklikte bir terasın (altında dükkânlar) üstünde: Rüstem Paşa. */
  kaide?: number;
};

/** Selatin camisi kütlesi: ana gövde, kubbe kasnağı, yarım kubbeler, eksedralar, ağırlık kuleleri, son cemaat yeri, avlu, minareler. */
export function cami(o: CamiTanim): BufferGeometry {
  const r = o.D / 2;
  const rise = r * 0.92;
  const drum = Math.max(2, o.tepe * 0.06);
  const spring = o.tepe - rise - drum; // kasnağın tabanı
  const semiRise = r * 0.9;
  const wallH = Math.max(8, spring - semiRise * 0.98);
  const W = o.D * 2.15;
  const L = o.yarim >= 2 ? o.D * 2.2 : o.yarim === 1 ? o.D * 1.7 : o.D * 1.3;
  const parts: BufferGeometry[] = [];

  if (o.yapim !== undefined) {
    // yalnız duvarlar: dış çeper ve kubbe ayakları, verilen orana kadar
    const hh = Math.max(1.5, wallH * o.yapim);
    for (const [x, z, w, d] of [
      [0, L / 2, W, 2.5],
      [0, -L / 2, W, 2.5],
      [W / 2, 0, 2.5, L],
      [-W / 2, 0, 2.5, L],
    ] as const)
      parts.push(place(box(w, hh, d, M.tas), x, 0, z));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(place(box(5, hh * 1.2, 5, M.tas), sx * r, 0, sz * r));
    if (o.minare) parts.push(...minareler(o.minare, W, L, -L / 2));
    return merge(parts);
  }

  parts.push(box(W, wallH, L, M.tas)); // yan sahınlar ve dış duvarlar
  parts.push(place(box(o.D * 1.08, spring - wallH + 0.5, o.D * 1.08, M.tas), 0, wallH - 0.5, 0)); // kubbe kemerleri
  parts.push(place(prism(r * 1.03, drum, 24, M.tas, r * 1.01), 0, spring, 0)); // kasnak
  if (!o.kubbesiz) parts.push(place(dome({ r, rise, seg: 32, rings: 8 }), 0, spring + drum, 0));

  const dirs = o.yarim === 4 ? [0, Math.PI / 2, Math.PI, -Math.PI / 2] : o.yarim === 2 ? [0, Math.PI] : o.yarim === 1 ? [0] : [];
  for (const a of dirs) {
    const dx = Math.sin(a);
    const dz = Math.cos(a);
    parts.push(place(dome({ r, rise: semiRise, phi: Math.PI, phiStart: a - Math.PI / 2, seg: 18, rings: 6 }), dx * r * 0.98, wallH, dz * r * 0.98));
    if (o.eksedra) {
      const sx = Math.cos(a);
      const sz = -Math.sin(a);
      for (const s of [-1, 1]) {
        const ex = dx * r * 1.55 + sx * s * r * 0.62;
        const ez = dz * r * 1.55 + sz * s * r * 0.62;
        parts.push(place(dome({ r: r * 0.42, rise: r * 0.4, phi: Math.PI, phiStart: a - Math.PI / 2, seg: 12, rings: 4 }), ex, wallH * 0.86, ez));
      }
    }
  }
  // ağırlık kuleleri: kubbe kare ayağının dört köşesinde
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(place(agirlikKulesi(1.8, 7), sx * r * 1.08, spring - 3, sz * r * 1.08));
  if (ozelde()) parts.push(...camiPencereleri(o, { r, rise, drum, spring, semiRise, wallH, W, L, dirs }));

  // son cemaat yeri: girişte (-z) beş kubbeli revak; yakın planda sütunlar üstünde kemer kuşağı
  const pz = -L / 2 - 5;
  const revakH = wallH * 0.55;
  if (ozelde()) {
    parts.push(place(box(W, 1.6, 9, M.tas), 0, revakH - 1.6, pz));
    for (let i = 0; i <= 5; i++) parts.push(place(prism(0.5, revakH - 1.6, 12, M.mermer), -W / 2 + (i * W) / 5 + (i === 0 ? 0.6 : i === 5 ? -0.6 : 0), 0, pz - 3.9));
    parts.push(place(box(W, revakH - 1.6, 1, M.tas), 0, 0, pz + 4)); // cami duvarına yaslanan arka duvar
  }
  for (let i = -2; i <= 2; i++) {
    if (!ozelde()) parts.push(place(box(W / 5.2, revakH, 9, M.tas), (i * W) / 5, 0, pz));
    if (!uzakta()) parts.push(place(dome({ r: W / 11.5, seg: 12, rings: 4 }), (i * W) / 5, revakH, pz));
  }
  const cl = L * 0.8;
  const cz = pz - 4.5 - cl / 2;
  if (o.avlu) {
    // revaklı avlu: uzakta yalnız alçak duvar, yakında kubbeli revak
    const n = 6;
    if (uzakta()) {
      for (const [x, z, w, d] of [
        [0, cz - cl / 2, W, W / n],
        [W / 2, cz, W / n, cl],
        [-W / 2, cz, W / n, cl],
      ] as const)
        parts.push(place(box(w, 6, d, M.tas), x, 0, z));
    } else {
      // göz: yer ve avluya bakan yön
      const cells: [number, number, number, number][] = [];
      for (let i = 0; i < n; i++) {
        const t = -W / 2 + ((i + 0.5) * W) / n;
        cells.push([t, cz - cl / 2, 0, 1]);
        const u = cz - cl / 2 + ((i + 0.5) * cl) / n;
        cells.push([-W / 2, u, 1, 0], [W / 2, u, -1, 0]);
      }
      const s = (W / n) * 0.98;
      for (const [x, z, ix, iz] of cells) {
        if (ozelde()) parts.push(...revakGozu(x, z, s, ix, iz));
        else parts.push(place(box(s, 6, s, M.tas), x, 0, z));
        parts.push(place(dome({ r: (W / n) * 0.42, seg: 10, rings: 3 }), x, 6, z));
      }
      if (ozelde()) {
        // şadırvan: sekizgen hazne, ince direkler, saçak ve küçük kubbe
        parts.push(place(prism(4, 1.2, 8, M.mermer), 0, 0, cz));
        for (const a of esitAcilar(8, Math.PI / 8)) parts.push(place(prism(0.16, 2.6, 6, M.mermer), Math.sin(a) * 3.7, 1.2, cz + Math.cos(a) * 3.7));
        parts.push(place(prism(4.8, 0.5, 8, M.ahsap, 4.2), 0, 3.8, cz), place(dome({ r: 3.2, seg: 12, rings: 4 }), 0, 4.3, cz));
      } else parts.push(place(prism(4, 3, 8, M.tas), 0, 0, cz)); // şadırvan
    }
  }
  if (o.minare?.duzen === 'kanat') {
    // tabhane kanatları: yan duvarlardan minarelere uzanan alçak kollar (giriş yarısında)
    const x = o.minare.x ?? W;
    const w = x + 3 - W / 2;
    for (const s of [-1, 1]) parts.push(place(box(w, wallH * 0.55, L * 0.5, M.tas), s * (W / 2 + w / 2), 0, -L / 4));
  }
  if (o.minare) parts.push(...minareler(o.minare, W, L, o.avlu ? cz - cl / 2 : -L / 2));
  if (!o.kaide) return merge(parts);
  const g = merge(parts);
  g.translate(0, o.kaide, 0);
  return merge([g, place(box(W + 8, o.kaide, L + 22, M.tas), 0, 0, -5)]);
}

/**
 * Yakın plan (Faz 18): kasnak pencereleri ve aralarında payandalar, ana kubbenin alemi, yarım kubbe ve eksedra
 * pencereleri, kubbe kemerlerinin alınlıklarında iki sıra pencere, dış duvarlarda iki sıra pencere. Sayılar
 * ölçülü değil, sıklık bugünkü yapıların cephelerinden (Süleymaniye kasnağında 32, Sultanahmet'te 28 pencere).
 */
function camiPencereleri(o: CamiTanim, k: { r: number; rise: number; drum: number; spring: number; semiRise: number; wallH: number; W: number; L: number; dirs: number[] }): BufferGeometry[] {
  const { r, rise, drum, spring, semiRise, wallH, W, L, dirs } = k;
  const out: BufferGeometry[] = [];
  // kasnak: 1,2 × çap kadar pencere (çift), aralarında payanda
  const n = Math.max(12, Math.round(o.D * 0.6) * 2);
  const rd = r * 1.02;
  const ww = Math.min(((2 * Math.PI * rd) / n) * 0.42, 1.4);
  out.push(...pencereHalkasi({ x: 0, z: 0, R: rd, acilar: esitAcilar(n, Math.PI / n), y: spring + drum * 0.18, w: ww, h: Math.min(drum * 0.64, 2.6), d: 0.5 }));
  for (const a of esitAcilar(n)) out.push(place(box(0.7, drum * 0.96, 1.2, M.tas), Math.sin(a) * (rd + 0.3), spring, Math.cos(a) * (rd + 0.3), a));
  if (!o.kubbesiz) out.push(place(alem(Math.max(2.5, o.D * 0.15)), 0, spring + drum + rise - 0.3, 0));
  // yarım kubbeler: tabanında beş pencere; eksedralarda üç
  const yh = Math.min(2.6, semiRise * 0.2);
  const yMid = semiRise * 0.08 + yh / 2;
  const yR = r * Math.cos(Math.asin(Math.min(0.95, yMid / semiRise)));
  for (const a of dirs) {
    const dx = Math.sin(a);
    const dz = Math.cos(a);
    out.push(...pencereHalkasi({ x: dx * r * 0.98, z: dz * r * 0.98, R: yR, acilar: [-2, -1, 0, 1, 2].map((i) => a + (i * Math.PI) / 6), y: wallH + semiRise * 0.08, w: Math.min(1.4, r * 0.11), h: yh, d: 0.8 }));
    if (o.eksedra) {
      const sx = Math.cos(a);
      const sz = -Math.sin(a);
      const er = r * 0.42;
      const eh = Math.min(1.8, er * 0.3);
      for (const s of [-1, 1])
        out.push(
          ...pencereHalkasi({
            x: dx * r * 1.55 + sx * s * r * 0.62,
            z: dz * r * 1.55 + sz * s * r * 0.62,
            R: er * Math.cos(Math.asin(Math.min(0.95, (er * 0.08 + eh / 2) / (r * 0.4)))),
            acilar: [-1, 0, 1].map((i) => a + (i * Math.PI) / 4),
            y: wallH * 0.86 + er * 0.08,
            w: Math.min(1.1, er * 0.2),
            h: eh,
            d: 0.7,
          }),
        );
    }
  }
  // kubbe kemerlerinin alınlıkları: yarım kubbesi olmayan yüzlerde alt sıra beş, üst sıra üç pencere
  const y0 = wallH - 0.5;
  const th = spring - y0;
  const yuz = o.D * 0.54;
  for (const b of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    if (dirs.some((a) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 0.1)) continue;
    if (th < 4) continue;
    const ph = Math.min(3.2, th * 0.26);
    for (const [n2, yy] of [
      [5, y0 + th * 0.16],
      [3, y0 + th * 0.56],
    ] as const)
      out.push(...pencereSirasi({ x: Math.sin(b) * yuz, z: Math.cos(b) * yuz, ry: b, uzunluk: o.D * 0.78, n: n2, y: yy, w: Math.min(1.6, o.D * 0.06), h: ph }));
  }
  // dış duvarlar: yanlarda ve kıble duvarında iki sıra (alt sıra dikdörtgen, üst sıra kemerli)
  const altH = Math.min(3, wallH * 0.22);
  const ustH = Math.min(3.4, wallH * 0.25);
  for (const [x, z, ry, len] of [
    [W / 2, 0, Math.PI / 2, L],
    [-W / 2, 0, -Math.PI / 2, L],
    [0, L / 2, 0, W],
  ] as const) {
    const n2 = Math.max(3, Math.round(len / 5.5));
    out.push(...pencereSirasi({ x, z, ry, uzunluk: len * 0.84, n: n2, y: 1.4, w: 1.3, h: altH, kemer: false }));
    if (wallH > 9) out.push(...pencereSirasi({ x, z, ry, uzunluk: len * 0.84, n: n2, y: wallH * 0.55, w: 1.3, h: ustH }));
  }
  return out;
}

/**
 * Yakın plan avlu revakı gözü: dış duvar, iç kenarda iki sütun, kemer kuşağı (sütunların üstünde) ve dış duvarda
 * pencere. Gözün içi açık; (ix, iz) avluya bakan yön.
 */
function revakGozu(x: number, z: number, s: number, ix: number, iz: number): BufferGeometry[] {
  const ry = Math.atan2(-ix, -iz); // dış duvarın dışa bakan yönü
  const out: BufferGeometry[] = [];
  out.push(place(box(s, 6, s * 0.2, M.tas), x - ix * s * 0.4, 0, z - iz * s * 0.4, ry));
  out.push(place(box(s, 1.6, s, M.tas), x, 4.4, z));
  const tx = Math.cos(ry);
  const tz = -Math.sin(ry);
  for (const t of [-0.42, 0.42]) out.push(place(prism(0.32, 4.4, 10, M.mermer), x + ix * s * 0.42 + tx * t * s, 0, z + iz * s * 0.42 + tz * t * s));
  out.push(place(pencere(1.1, 2.2, 0.3), x - ix * s * 0.5, 1.6, z - iz * s * 0.5, ry));
  return out;
}

type MinareDuzen = NonNullable<CamiTanim['minare']>;

/** Minarelerin yerleri: giriş cephesi -L/2, kıble cephesi +L/2, avlunun uzak kenarı `back`. */
function minareler(m: MinareDuzen, W: number, L: number, back: number): BufferGeometry[] {
  const on: [number, number, number, number][] = [
    [-W / 2, -L / 2, m.h, m.serefe],
    [W / 2, -L / 2, m.h, m.serefe],
  ];
  const arka: [number, number, number, number][] = [
    [-W / 2, back, m.h2 ?? m.h, m.serefe2 ?? m.serefe],
    [W / 2, back, m.h2 ?? m.h, m.serefe2 ?? m.serefe],
  ];
  const yer: [number, number, number, number][] =
    m.duzen === 'kanat'
      ? [
          [-(m.x ?? W), -L / 2, m.h, m.serefe],
          [m.x ?? W, -L / 2, m.h, m.serefe],
        ]
      : m.duzen === 'tek'
        ? [[m.x ?? W / 2, -L / 2, m.h, m.serefe]]
        : m.duzen === 'on'
          ? on
          : m.duzen === 'avlu'
            ? [...on, ...arka]
            : [...on, [-W / 2, L / 2, m.h, m.serefe], [W / 2, L / 2, m.h, m.serefe], ...arka];
  return yer.map(([x, z, h, s]) => place(minare({ h, serefe: s }), x, 0, z));
}

// ---------------------------------------------------------------- Ayasofya

/** Ayasofya'nın köşeleri (yerel): +z doğu (apsis), +x kuzey. */
export type Kose = 'KD' | 'GD' | 'GB' | 'KB';
const KOSE: Record<Kose, [number, number]> = { KD: [1, 1], GD: [-1, 1], GB: [-1, -1], KB: [1, -1] };

export type AyasofyaTanim = {
  /** Ana kubbe: `yok` çökmüş (558), `basik` ilk kubbe (537), `yuksek` 562 kubbesi. */
  kubbe: 'yok' | 'basik' | 'yuksek';
  /** 537 kubbesinin 562'ye göre ne kadar alçak olduğu (m). */
  basiklik?: number;
  minareler?: { kose: Kose; h: number; serefe: number; tugla?: boolean }[];
  /** 1317'de II. Andronikos'un yaptırdığı dört yeni payanda (yerleri temsilî). */
  ekPayanda?: boolean;
  /** 1570'lerde Sinan'ın dış destekleri (sayısı ve yeri temsilî). */
  sinanDestek?: boolean;
};

/** Ayasofya: basık ana kubbe (Ø ~31 m), 40 pencere kaburgası, iki yarım kubbe, dört eksedra, dört büyük payanda, iki narteks. */
export function ayasofyaHal(o: AyasofyaTanim): BufferGeometry {
  const r = 15.5;
  const wallH = 40.5;
  const rise = o.kubbe === 'basik' ? 15.1 - (o.basiklik ?? 6.25) : 15.1;
  const parts: BufferGeometry[] = [];
  parts.push(box(71, 21, 77, M.tugla)); // yan sahınlar ve galeriler
  parts.push(box(r * 2 + 4, wallH, r * 2 + 1, M.tugla)); // kubbeyi taşıyan kare kule
  if (o.kubbe !== 'yok') {
    parts.push(place(dome({ r, rise, seg: 40, rings: 7 }), 0, wallH, 0));
    if (!uzakta())
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        parts.push(place(box(1.2, 3, 2, M.tugla), Math.sin(a) * r, wallH, Math.cos(a) * r, a));
      }
  }
  for (const a of [0, Math.PI]) {
    parts.push(place(dome({ r, rise: r * 0.9, phi: Math.PI, phiStart: a - Math.PI / 2, seg: 20, rings: 5 }), 0, wallH - r * 0.9, Math.cos(a) * r));
    for (const s of [-1, 1]) {
      parts.push(place(dome({ r: r * 0.4, rise: r * 0.4, phi: Math.PI, phiStart: a - Math.PI / 2, seg: 10, rings: 3 }), s * r * 0.62, wallH - r * 0.9 - 6, Math.cos(a) * r * 1.55));
    }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(place(box(8, 36, 18, M.tas), sx * (r + 7), 0, sz * r * 0.75));
  if (o.ekPayanda) for (const sz of [-1, 1]) for (const sx of [-1, 1]) parts.push(place(box(7, 24, 9, M.tas), sx * 24, 0, sz * 40));
  if (o.sinanDestek) for (const sx of [-1, 1]) for (const sz of [-0.35, 0.35]) parts.push(place(box(6, 18, 8, M.tas), sx * 39, 0, sz * 77));
  parts.push(place(box(60, 16, 12, M.tugla), 0, 0, -44));
  parts.push(place(box(60, 9, 8, M.tugla), 0, 0, -54));
  for (const m of o.minareler ?? []) {
    const [sx, sz] = KOSE[m.kose];
    parts.push(place(minare({ h: m.h, serefe: m.serefe, r: m.tugla ? 1.6 : undefined, mat: m.tugla ? M.tugla : M.tas }), sx * 36, 0, sz * 39));
  }
  if (ozelde()) parts.push(...ayasofyaPencereleri(o, r, wallH, rise));
  return merge(parts);
}

/**
 * Yakın plan Ayasofya (Faz 18): kubbe eteğinde 40 pencere (kaburgaların arasında), alınlıklarda payandaların arasında ve
 * üstünde pencereler, yarım kubbe ve eksedra pencereleri, yan sahın ve galeri duvarlarında iki sıra, narteks cephesi.
 * Osmanlı hâllerinde kubbenin tepesinde alem. Sayılar sadeleştirildi (alınlıkların gerçek düzeni daha sık).
 */
function ayasofyaPencereleri(o: AyasofyaTanim, r: number, wallH: number, rise: number): BufferGeometry[] {
  const out: BufferGeometry[] = [];
  if (o.kubbe !== 'yok') {
    out.push(...pencereHalkasi({ x: 0, z: 0, R: r, acilar: esitAcilar(40, Math.PI / 40), y: wallH + 0.35, w: 1.2, h: 1.9, d: 0.5 }));
    if (o.minareler?.length) out.push(place(alem(4.5), 0, wallH + rise - 0.3, 0));
  }
  // alınlıklar (±x): büyük payandaların üstünde yedi pencere, aradaki boşlukta üst üste iki pencere
  for (const sx of [-1, 1]) {
    const ry = (sx * Math.PI) / 2;
    out.push(...pencereSirasi({ x: sx * 17.5, z: 0, ry, uzunluk: 26, n: 7, y: 36.6, w: 1.7, h: 3 }));
    for (const y of [24, 30]) out.push(place(pencere(1.8, 3.6, 0.4), sx * 17.5, y, 0, ry));
  }
  // yarım kubbeler (±z): beşer pencere; eksedralar: üçer
  const yr = r * 0.9;
  const yh = 2.4;
  for (const a of [0, Math.PI]) {
    const yR = r * Math.cos(Math.asin((yr * 0.08 + yh / 2) / yr));
    out.push(...pencereHalkasi({ x: 0, z: Math.cos(a) * r, R: yR, acilar: [-2, -1, 0, 1, 2].map((i) => a + (i * Math.PI) / 6), y: wallH - yr + yr * 0.08, w: 1.4, h: yh, d: 0.8 }));
    const er = r * 0.4;
    for (const s of [-1, 1])
      out.push(...pencereHalkasi({ x: s * r * 0.62, z: Math.cos(a) * r * 1.55, R: er * Math.cos(Math.asin(0.2)), acilar: [-1, 0, 1].map((i) => a + (i * Math.PI) / 4), y: wallH - yr - 6 + 0.5, w: 1, h: 1.6, d: 0.7 }));
  }
  // yan sahın ve galeri duvarları (±x), doğu duvarı (+z)
  for (const [x, z, ry, len, n] of [
    [35.5, 0, Math.PI / 2, 77, 9],
    [-35.5, 0, -Math.PI / 2, 77, 9],
    [0, 38.5, 0, 71, 7],
  ] as const) {
    out.push(...pencereSirasi({ x, z, ry, uzunluk: len * 0.8, n, y: 3.5, w: 1.6, h: 3.2 }));
    out.push(...pencereSirasi({ x, z, ry, uzunluk: len * 0.8, n, y: 12.5, w: 1.6, h: 3.6 }));
  }
  // narteks (iç narteksin üst kısmı ve dış narteks), batı (-z)
  out.push(...pencereSirasi({ x: 0, z: -50, ry: Math.PI, uzunluk: 50, n: 9, y: 10.5, w: 1.6, h: 3.5 }));
  out.push(...pencereSirasi({ x: 0, z: -58, ry: Math.PI, uzunluk: 50, n: 9, y: 2.6, w: 1.6, h: 3.6 }));
  return out;
}

// ---------------------------------------------------------------- Galata Kulesi

export type GalataTepe = 'kulah' | 'kesik' | 'kulah1832' | 'ahsap' | 'kulah1967';

/**
 * Galata Kulesi: taş gövde (dış Ø 16,45 m), 51,65 m'deki teras ve tepe hâli. Bugün külahın ucu 62,59 m.
 * `kulah` Ceneviz ve 1510 hâli (biçimi ve boyu bilinmiyor, öneri); `kesik` 1794 yangınından sonra kısaltılmış,
 * tepesi kahvehane; `kulah1832` 1831 yangınından sonra eski tasarıma göre onarım; `ahsap` 1875'te çatı yıkılınca
 * konan iki katlı ahşap yapı; `kulah1967` 1965–67'de 1832–1876 biçimini andıran külah.
 */
export function galataHal(tepe: GalataTepe): BufferGeometry {
  const R = 8.225;
  const govde = 51.65;
  const parts = [prism(R, govde, 24, M.tas, R * 0.97), place(prism(R * 1.08, 1, 24, M.tas), 0, govde, 0)];
  const y = govde + 1;
  if (tepe === 'kulah' || tepe === 'kulah1832' || tepe === 'kulah1967') {
    const ust = tepe === 'kulah' ? 3.5 : 4.5; // pencereli gözetleme katı
    const kh = tepe === 'kulah' ? 9 : 5.44; // 1967: 51,65 + 1 + 4,5 + 5,44 = 62,59 m
    parts.push(place(prism(R * 0.92, ust, 24, M.tas), 0, y, 0));
    parts.push(place(cone(R * 0.98, kh, 24, M.kursun), 0, y + ust, 0));
  } else if (tepe === 'kesik') {
    parts.push(place(prism(R * 0.9, 3, 24, M.ahsap), 0, y, 0), place(cone(R * 0.95, 1.6, 24, M.kursun), 0, y + 3, 0));
  } else {
    parts.push(place(prism(R * 0.85, 3.4, 8, M.ahsap), 0, y, 0), place(prism(R * 0.6, 3, 8, M.ahsap), 0, y + 3.4, 0));
    parts.push(place(cone(R * 0.65, 1.4, 8, M.kursun), 0, y + 6.4, 0));
  }
  if (ozelde()) {
    // yakın plan (Faz 18): terasın korkuluğu, gövdede kat kat dar pencereler, külahlı hâllerde gözetleme katının kemerli pencereleri
    parts.push(place(prism(R * 1.08, 1.1, 24, M.tas, R * 1.08, true), 0, govde + 1, 0));
    for (let k = 0; k < 5; k++) {
      const yk = 7 + k * 9.2;
      parts.push(...pencereHalkasi({ x: 0, z: 0, R: R * (1 - (0.03 * yk) / govde), acilar: esitAcilar(4, k % 2 ? Math.PI / 4 : 0), y: yk, w: 0.9, h: 1.9, d: 0.5 }));
    }
    if (tepe === 'kulah1832' || tepe === 'kulah1967') parts.push(...pencereHalkasi({ x: 0, z: 0, R: R * 0.92, acilar: esitAcilar(12, Math.PI / 12), y: y + 0.8, w: 1.5, h: 2.8, d: 0.5 }));
  }
  return merge(parts);
}

export type KizKulesiHal = 'ahsap' | 'fener' | 'tas';

/**
 * Kız Kulesi (temsilî; Vikipedi'de kule ve adacık için ölçü yok): kayalık adacık ve rıhtım duvarı, üstünde
 * `ahsap` 1110'daki ahşap kule ve taş duvar; `fener` 1721 yangınından sonra fener olarak yeniden yapım; `tas` 1763'te
 * taştan yeniden yapım (bugünkü kütleye yakın).
 */
export function kizKulesiHal(hal: KizKulesiHal): BufferGeometry {
  const parts = [box(46, 2.2, 22, M.tas)];
  if (hal === 'ahsap') {
    for (const [x, z, w, d] of [
      [0, 10, 40, 1.4],
      [0, -10, 40, 1.4],
      [20, 0, 1.4, 20],
      [-20, 0, 1.4, 20],
    ] as const)
      parts.push(place(box(w, 5, d, M.tas), x, 2.2, z));
    parts.push(place(box(6, 16, 6, M.ahsap), 4, 2.2, 0), place(cone(5, 4, 4, M.ahsap), 4, 18.2, 0, Math.PI / 4));
  } else {
    parts.push(place(box(20, 7, 14, M.tas), -6, 2.2, 0));
    const tower = hal === 'tas' ? 15 : 12;
    parts.push(place(prism(3.2, tower, 8, hal === 'tas' ? M.tas : M.ahsap), 8, 2.2, 0));
    parts.push(place(prism(2.2, 2.6, 8, M.ahsap), 8, 2.2 + tower, 0), place(dome({ r: 2.4, seg: 8, rings: 3 }), 8, 4.8 + tower, 0));
  }
  return merge(parts);
}

// ---------------------------------------------------------------- köprüler

export type KopruTanim = {
  L: number;
  W: number;
  /** Dubalı köprü (ahşap ya da demir duba); yoksa ayaklı (1994). */
  duba?: number;
  ahsap?: boolean;
  /** 1912: altında dükkânlar olan iki katlı yüzer köprü. */
  ikiKat?: boolean;
  /** Ortada açılır (baskül) bölüm. */
  baskul?: boolean;
};

/** Haliç'i geçen köprü; yerel z boyunca uzanır, su yüzü y = 0. */
export function kopru(o: KopruTanim): BufferGeometry {
  const deckMat = o.ahsap ? M.ahsap : M.tas;
  const deckY = o.ikiKat ? 6 : o.duba ? 2.4 : 9;
  const parts = [place(box(o.W, 1.1, o.L, deckMat), 0, deckY, 0)];
  if (o.duba) {
    const step = o.L / o.duba;
    for (let i = 0; i < o.duba; i++) parts.push(place(box(o.W * 0.7, deckY, step * 0.55, o.ahsap ? M.ahsap : M.govde), 0, 0, -o.L / 2 + (i + 0.5) * step));
  } else {
    const n = Math.round(o.L / 40);
    for (let i = 0; i <= n; i++) parts.push(place(box(o.W * 0.6, deckY, 3, M.tas), 0, -2, -o.L / 2 + (i * o.L) / n));
  }
  if (o.ikiKat) parts.push(place(box(o.W * 0.8, 3.2, o.L * 0.9, M.ahsap), 0, deckY - 3.2, 0)); // alt kattaki dükkânlar
  if (o.baskul) for (const s of [-1, 1]) parts.push(place(box(o.W * 0.9, 6, 4, M.tas), 0, deckY, s * 40)); // açılır bölümün iki yanındaki kuleler
  return merge(parts);
}

// ---------------------------------------------------------------- anıtlar

/**
 * Konstantin Sütunu: basamaklı kaide, porfir tamburlar. 330'da heykelle ~50 m; 1106 fırtınası heykeli ve üç tamburu
 * düşürdü; tepeye haç kondu (Manuel I); fetihten sonra haç kaldırıldı; ~1515'te gövdeye demir çemberler.
 */
export function konstantinHal(tepe: 'heykel' | 'hac' | 'yok', kisalmis = false, cember = false): BufferGeometry {
  const sutun = kisalmis ? 24 : 33;
  const parts = [box(9, 3, 9, M.mermer), place(box(7, 5, 7, M.tas), 0, 3, 0), place(box(5, 2, 5, M.mermer), 0, 8, 0)];
  parts.push(place(prism(1.6, sutun, 14, M.porfir, 1.5), 0, 10, 0));
  if (cember && !uzakta()) for (let y = 13; y < 10 + sutun - 1; y += 3) parts.push(place(prism(1.66, 0.35, 14, M.bronz), 0, y, 0));
  const top = 10 + sutun;
  parts.push(place(box(3.6, 1.5, 3.6, M.mermer), 0, top, 0));
  if (tepe === 'heykel') {
    parts.push(place(prism(0.9, 2, 8, M.bronz), 0, top + 1.5, 0), place(prism(0.7, 4, 8, M.bronz, 0.45), 0, top + 3.5, 0));
  } else if (tepe === 'hac') {
    parts.push(place(box(0.5, 4, 0.5, M.bronz), 0, top + 1.5, 0), place(box(2.2, 0.5, 0.5, M.bronz), 0, top + 4, 0));
  }
  return merge(parts);
}

export type HipodromHal = 'tam' | 'harap' | 'meydan';

/**
 * Hipodrom: ~450 × 130 m (yerel z boyunca). `tam`: iki yanda ve güneybatıda (sphendone) tribünler, kuzeydoğuda
 * başlangıç kapıları; `harap`: 1453'teki kalıntılar; `meydan`: Osmanlı Atmeydanı (tribünler sökülmüş, yalnız anıtlar
 * ve sphendonenin alt yapısı).
 */
export function hipodromHal(hal: HipodromHal, ormeDikilitas = true): BufferGeometry {
  const L = 450;
  const W = 130;
  const parts: BufferGeometry[] = [];
  const kenarH = hal === 'tam' ? 18 : hal === 'harap' ? 4.5 : 0;
  if (kenarH) for (const s of [-1, 1]) parts.push(place(box(hal === 'tam' ? 26 : 14, kenarH, L - 70, M.tas), s * (W / 2 + (hal === 'tam' ? 13 : 7)), 0, -10));
  const R = W / 2 + 7;
  const n = dilimSay(12);
  for (let i = 0; i <= n; i++) {
    const a = Math.PI / 2 + (i / n) * Math.PI;
    parts.push(place(box(16, hal === 'tam' ? 22 : 14, 12, M.tas), Math.sin(a) * R, 0, -L / 2 + 65 + Math.cos(a) * R, a));
  }
  if (hal === 'tam') parts.push(place(box(W + 20, 14, 16, M.tas), 0, 0, L / 2 - 10));
  else if (hal === 'harap') parts.push(place(box(W, 3, 12, M.tas), 0, 0, L / 2 - 10));
  if (hal !== 'meydan') parts.push(place(box(5, 1.4, 230, M.tas), 0, 0, 0)); // spina
  // Theodosius dikilitaşı, Yılanlı Sütun, Örme dikilitaş (yerleri bugünkü konumlarından)
  parts.push(place(box(4.5, 6, 4.5, M.mermer), 0, 0, 40));
  parts.push(place(prism(1.4, 18.5, 4, M.mermer, 0.9), 0, 6, 40, Math.PI / 4));
  parts.push(place(cone(0.9 * Math.SQRT2 * 0.72, 1.5, 4, M.mermer), 0, 24.5, 40, Math.PI / 4));
  parts.push(place(prism(0.55, 8, 8, M.bronz, 0.45), 0, 0, 12));
  if (ormeDikilitas) {
    parts.push(place(box(5, 4, 5, M.tas), 0, 0, -58));
    parts.push(place(prism(2.4, 28, 4, M.tas, 1.2), 0, 4, -58, Math.PI / 4));
  }
  return merge(parts);
}

function dilimSay(n: number): number {
  return uzakta() ? Math.max(4, Math.round(n / 2)) : n;
}

/** Haç–kubbe planlı beş kubbeli kilise (Havariyun; ölçü yok, Mesarites'in tarifinden). */
export function besKubbeliKilise(): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const arm = 30;
  const wdt = 22;
  parts.push(box(wdt, 16, wdt, M.tugla));
  for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    parts.push(place(box(wdt, 15, arm, M.tugla), Math.sin(a) * (wdt / 2 + arm / 2), 0, Math.cos(a) * (wdt / 2 + arm / 2), a));
    parts.push(place(dome({ r: 7, rise: 6, drumH: 4, seg: 14, rings: 4 }), Math.sin(a) * (wdt / 2 + arm / 2), 15, Math.cos(a) * (wdt / 2 + arm / 2)));
  }
  parts.push(place(dome({ r: 8, rise: 7, drumH: 5, seg: 16, rings: 4 }), 0, 16, 0));
  return merge(parts);
}

/** Yıkıntı: alçak, kırık duvar parçaları (yeri bilinen ama kütlesi kalmamış yapı). */
export function yikinti(w: number, d: number): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const hs = [3, 1.5, 4, 2, 2.5, 1];
  for (let i = 0; i < 6; i++) {
    const side = i % 4;
    const t = (i / 6 - 0.5) * 0.8;
    const [x, z, bw, bd] = side === 0 ? [t * w, d / 2, w * 0.25, 2] : side === 1 ? [w / 2, t * d, 2, d * 0.25] : side === 2 ? [-t * w, -d / 2, w * 0.25, 2] : [-w / 2, -t * d, 2, d * 0.25];
    parts.push(place(box(bw, hs[i], bd, M.tas), x, 0, z));
  }
  return merge(parts);
}

// ---------------------------------------------------------------- Faz 4b: hisarlar, saraylar, forum

type P2 = readonly [number, number];
const halka = (P: readonly P2[]): P2[] => [...P, P[0]];

/** Duvar hattı: ardışık noktalar arasında kutu parçaları (köşeler kalınlık kadar örtüşür). */
function duvarHatti(P: readonly P2[], h: number, t: number, mat: Mat = M.tas, y = 0): BufferGeometry[] {
  const out: BufferGeometry[] = [];
  for (let i = 0; i + 1 < P.length; i++) {
    const [x0, z0] = P[i];
    const [x1, z1] = P[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    out.push(place(box(len + t, h, t, mat), (x0 + x1) / 2, y, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0)));
  }
  return out;
}

export type RumeliHal = 'kulahli' | 'yanik' | 'onarim';

/**
 * Rumeli Hisarı (1452). Kuzeyde Sarıca Paşa (silindir, Ø 23,30 m, 28 m), kıyıda ortada Halil Paşa (on iki köşeli,
 * Ø 23,30 m, 22 m), güneyde Zağanos Paşa (silindir, Ø 26,70 m, 21 m); sur 250 m (K–G) × 50–125 m (D–B); bir kare,
 * altı çok köşeli, altı silindir burç. Yerel +z kuzey (kıyı boyunca), +x batı (yamaç), −x deniz; arazinin eğimi
 * vitrinde yok, sur yüksekliği ve burçların yerleri temsilî.
 * `kulahli`: kulelerde kurşun kaplı ahşap külahlar (boyu temsilî). `yanik`: 1746 yangını iki ana kulenin ahşap
 * kısımlarını yaktı (hangileri olduğu kaynakta yok). `onarim`: 1955–58 onarımından sonraki bugünkü hâl (külahsız).
 */
export function rumeliHisari(hal: RumeliHal): BufferGeometry {
  const P: P2[] = [
    [-18, -128],
    [-22, -40],
    [-18, 40],
    [-14, 128],
    [28, 124],
    [100, 40],
    [92, -50],
    [40, -120],
  ];
  const parts = duvarHatti(halka(P), 11, 4.5);
  const kuleler = [
    { x: 22, z: 112, r: 11.65, h: 28, sides: 24, kulah: hal === 'kulahli' }, // Sarıca Paşa
    { x: -20, z: 10, r: 11.65, h: 22, sides: 12, kulah: hal !== 'onarim' }, // Halil Paşa
    { x: 30, z: -112, r: 13.35, h: 21, sides: 24, kulah: hal === 'kulahli' }, // Zağanos Paşa
  ];
  for (const k of kuleler) {
    parts.push(place(prism(k.r, k.h, k.sides, M.tas), k.x, 0, k.z));
    if (k.kulah) parts.push(place(cone(k.r * 1.04, k.r * 1.1, k.sides, M.kursun), k.x, k.h, k.z));
  }
  const burclar: P2[] = [
    [-22, -80],
    [-22, -40],
    [-20, 50],
    [-16, 90],
    [5, 126],
    [64, 82],
    [100, 40],
    [96, -5],
    [92, -50],
    [66, -85],
    [40, -120],
    [5, -124],
    [-18, -128],
  ];
  burclar.forEach(([x, z], i) => {
    const g = i === 0 ? box(8, 15, 8, M.tas) : prism(4.2, 15, i <= 6 ? (i % 2 ? 6 : 8) : 16, M.tas);
    parts.push(place(g, x, 0, z));
  });
  return merge(parts);
}

/**
 * Anadolu Hisarı: I. Bayezid'in (1393–94) 25 m'lik kare kulesi, düzensiz beşgen iç sur ve köşelerinde beş burç;
 * `fatih`: II. Mehmed'in 2 m kalınlığında dış duvarı, üç burç, depo ve konutlar (yerleri temsilî). Toplam alan ~7.000 m².
 * Kulenin tabanı ve iç surun boyu kaynakta yok (temsilî).
 */
export function anadoluHisariHal(fatih: boolean): BufferGeometry {
  const ic: P2[] = [
    [-26, -22],
    [24, -26],
    [32, 10],
    [4, 30],
    [-30, 16],
  ];
  const parts = [box(16, 25, 16, M.tas), ...duvarHatti(halka(ic), 9, 2.5)];
  for (const [x, z] of ic) parts.push(place(prism(3.2, 12, 10, M.tas), x, 0, z));
  if (fatih) {
    const dis: P2[] = [
      [-46, -42],
      [42, -46],
      [50, 14],
      [10, 48],
      [-48, 30],
    ];
    parts.push(...duvarHatti(halka(dis), 7, 2));
    for (const [x, z] of dis.slice(0, 3)) parts.push(place(prism(3.6, 11, 12, M.tas), x, 0, z));
    parts.push(place(box(22, 6, 10, M.tas), -18, 0, -34), place(box(10, 6, 18, M.ahsap), 36, 0, -20));
  }
  return merge(parts);
}

const TOPKAPI_EVRE = ['ilk', 'suleyman', 'sinan', 'mahmud'] as const;
export type TopkapiEvre = (typeof TOPKAPI_EVRE)[number];

/**
 * Topkapı Sarayı (kütle; ölçüler kaynakta yok, avluların sırası ve yaklaşık yerleri bugünkü saraydan). Yerel +z
 * Bab-ı Hümayun'dan Sarayburnu'na; +x solda (Haliç yanı: Divan, Adalet Kulesi, Harem), −x sağda (Marmara yanı: mutfaklar).
 * `ilk` 1459–65; `suleyman` 1527–29'da büyütülen Divan ve Adalet Kulesi, Harem; `sinan` 1574 yangınından sonra
 * Sinan'ın mutfakları (iki sıra 20 baca, 10 kubbe); `mahmud` Adalet Kulesi'nin 1825'te yenilenen feneri.
 */
export function topkapi(evre: TopkapiEvre): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const sonra = (e: TopkapiEvre) => TOPKAPI_EVRE.indexOf(evre) >= TOPKAPI_EVRE.indexOf(e);
  // Bab-ı Hümayun ve I. avlunun iki yan duvarı (avlu geniş bir bahçedir)
  parts.push(box(30, 16, 14, M.tas));
  for (const s of [-1, 1]) parts.push(place(box(3, 8, 230, M.tas), s * 70, 0, 120));
  // Bab-üs Selam: iki sekizgen kule, külahlar
  const zS = 240;
  parts.push(place(box(26, 12, 12, M.tas), 0, 0, zS));
  for (const s of [-1, 1]) parts.push(place(prism(5, 18, 8, M.tas), s * 10, 0, zS), place(cone(5.4, 9, 8, M.kursun), s * 10, 18, zS));
  // II. avlu: çevresinde revaklar
  const z2a = zS + 6;
  const z2b = 396;
  const W2 = 130;
  parts.push(
    ...duvarHatti(
      halka([
        [-W2 / 2, z2a],
        [W2 / 2, z2a],
        [W2 / 2, z2b],
        [-W2 / 2, z2b],
      ]),
      7,
      6,
    ),
  );
  // mutfaklar (−x)
  const mx = -W2 / 2 - 14;
  const mz = (z2a + z2b) / 2;
  parts.push(place(box(24, 9, 140, M.tas), mx, 0, mz));
  const kubbeSay = sonra('sinan') ? 10 : 5;
  for (let i = 0; i < kubbeSay; i++) parts.push(place(dome({ r: 5.5, seg: 12, rings: 3 }), mx, 9, mz - 63 + (i * 126) / Math.max(1, kubbeSay - 1)));
  if (sonra('sinan'))
    for (const sx of [-7, 7])
      for (let i = 0; i < 10; i++) parts.push(place(prism(1.3, 7, 8, M.tas), mx + sx, 9, mz - 63 + i * 14));
  // Divan (Kubbealtı) ve Adalet Kulesi (+x, avlunun iç köşesi)
  const dx = W2 / 2 - 22;
  const dz = z2b - 34;
  parts.push(place(box(sonra('suleyman') ? 34 : 24, 10, 26, M.tas), dx, 0, dz), place(dome({ r: 7, seg: 12, rings: 3 }), dx, 10, dz));
  const kx = W2 / 2 + 6;
  const kz = dz - 22;
  if (!sonra('suleyman')) {
    parts.push(place(box(8, 22, 8, M.tas), kx, 0, kz), place(cone(6, 5, 4, M.kursun), kx, 22, kz, Math.PI / 4));
  } else {
    parts.push(place(box(10, 30, 10, M.tas), kx, 0, kz));
    if (sonra('mahmud')) parts.push(place(prism(4.2, 5, 8, M.tas), kx, 30, kz), place(cone(4.6, 9, 8, M.kursun), kx, 35, kz));
    else parts.push(place(cone(7.6, 7, 4, M.kursun), kx, 30, kz, Math.PI / 4));
  }
  // Bab-üs Saade ve III. avlu (Enderun binaları, ortada Arz Odası)
  parts.push(place(box(24, 11, 10, M.tas), 0, 0, z2b + 2));
  const z3a = z2b + 8;
  const z3b = 520;
  for (const s of [-1, 1]) parts.push(place(box(18, 10, z3b - z3a, M.tas), s * 54, 0, (z3a + z3b) / 2));
  parts.push(place(box(110, 10, 14, M.tas), 0, 0, z3b - 7));
  parts.push(place(box(20, 8, 18, M.tas), 0, 0, z3a + 26), place(prism(12, 3, 4, M.kursun, 4), 0, 8, z3a + 26, Math.PI / 4));
  // IV. avlu: köşkler
  for (const [x, z] of [
    [-20, 560],
    [24, 575],
  ] as const)
    parts.push(place(box(14, 7, 14, M.tas), x, 0, z), place(dome({ r: 6, seg: 12, rings: 3 }), x, 7, z));
  // Harem (+x; büyüme evreleri gösterilmedi)
  if (sonra('suleyman'))
    for (const [x, z, w, d, h] of [
      [112, 300, 34, 50, 14],
      [118, 360, 40, 46, 16],
      [110, 420, 30, 40, 12],
      [140, 395, 18, 60, 12],
    ] as const) {
      parts.push(place(box(w, h, d, M.tas), x, 0, z), place(dome({ r: Math.min(w, d) * 0.22, seg: 10, rings: 3 }), x, h, z));
    }
  return merge(parts);
}

/**
 * Dolmabahçe Sarayı (1843–53): kıyı boyunca Mabeyn (selamlık), ortada Muayede Salonu (kubbesi 36 m), Harem; kıyı
 * rıhtımı. Yerel +z kıyı boyunca kuzeydoğu, −x deniz. Blokların boyları kaynakta yok (temsilî). `saat`: 1890–95'te
 * yapılan saat kulesi (boyu kaynakta yok).
 */
export function dolmabahce(saat: boolean): BufferGeometry {
  const parts = [
    place(box(46, 20, 90, M.tas), 0, 0, -88), // Mabeyn
    place(box(48, 24, 46, M.tas), 0, 0, 0), // Muayede Salonu
    place(dome({ r: 17, rise: 12, seg: 24, rings: 5 }), 0, 24, 0), // tepe 36 m
    place(box(40, 18, 120, M.tas), 0, 0, 102), // Harem
    place(box(4, 2.5, 330, M.tas), -32, 0, 8), // rıhtım
  ];
  if (saat) parts.push(place(box(7, 20, 7, M.tas), 6, 0, -190), place(box(5.4, 5, 5.4, M.tas), 6, 20, -190), place(dome({ r: 3, seg: 10, rings: 3 }), 6, 25, -190));
  return merge(parts);
}

export type BuyukSarayHal = 'kurulus' | 'saray' | 'harap';

/**
 * Büyük Saray (temsilî; 16 ha, Hipodrom'dan kıyıya ~33 m inen altı teras). Yerel +z denize doğru. Köşklerin yeri
 * ve biçimi bilinmiyor: yalnız böyle bir dokunun ölçeğini gösterir. `kurulus` 330 sonrası, `saray` Justinianus
 * yenilemesinden sonra (en geniş hâl), `harap` 13.–15. yy (terk edilmiş, 1453'te harap).
 */
export function buyukSaray(hal: BuyukSarayHal): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const W = 400;
  const D = 400;
  const n = 6;
  const dz = D / n;
  for (let i = 0; i < n; i++) parts.push(place(box(W, 33 - i * (33 / n), dz, M.tas), 0, 0, -D / 2 + (i + 0.5) * dz));
  const kosk: [number, number, number, number, number][] = [
    [-120, 0, 40, 30, 14],
    [60, 0, 50, 26, 16],
    [-40, 1, 30, 30, 12],
    [130, 1, 34, 24, 12],
    [-140, 2, 44, 22, 10],
    [20, 2, 26, 26, 14],
    [100, 3, 40, 20, 10],
    [-80, 3, 30, 24, 10],
    [-10, 4, 60, 18, 9],
    [150, 4, 26, 20, 9],
    [-150, 5, 36, 16, 8],
    [70, 5, 30, 16, 8],
  ];
  const say = hal === 'kurulus' ? 5 : hal === 'saray' ? kosk.length : 0;
  for (let k = 0; k < say; k++) {
    const [x, i, w, d, h] = kosk[k];
    const y = 33 - i * (33 / n);
    const z = -D / 2 + (i + 0.5) * dz;
    parts.push(place(box(w, h, d, M.tas), x, y, z));
    if (k % 3 === 0) parts.push(place(dome({ r: Math.min(w, d) * 0.3, seg: 12, rings: 3 }), x, y + h, z));
  }
  if (hal === 'harap')
    for (let k = 0; k < 8; k++) {
      const [x, i, w, d] = kosk[k];
      parts.push(place(box(w * 0.5, 3, d * 0.3, M.tas), x, 33 - i * (33 / n), -D / 2 + (i + 0.5) * dz));
    }
  return merge(parts);
}

/** Milion: Konstantin'in dört ayaklı, kubbeli kemeri (tetrapylon; canlandırmada ~14,6 m geniş, boyu temsilî). `kalinti`: 1967–68 kazısında bulunan ve dikilen tek parça. */
export function milion(hal: 'tam' | 'kalinti'): BufferGeometry {
  if (hal === 'kalinti') return box(2.4, 4.5, 2.4, M.mermer);
  const w = 14.6;
  const a = 3.6;
  const h = 11;
  const parts: BufferGeometry[] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(place(box(a, h, a, M.mermer), sx * (w / 2 - a / 2), 0, sz * (w / 2 - a / 2)));
  parts.push(place(box(w, 3, w, M.mermer), 0, h, 0), place(dome({ r: w * 0.33, rise: w * 0.3, drumH: 1.5, drumMat: M.mermer, seg: 16, rings: 4 }), 0, h + 3, 0));
  return merge(parts);
}

/**
 * Konstantin Forumu: yuvarlak, çevresi revaklı meydan; doğuda ve batıda iki anıtsal kapı; ortada sütun (ayrı yapı).
 * Çapı kaynakta yok: ~110 m gösteriliyor (temsilî). Yerel +z kuzey, +x batı. `harap`: 1203 yangını ve 1204
 * yağmasından sonra.
 */
export function forum(hal: 'tam' | 'harap'): BufferGeometry {
  const R = 55;
  const parts: BufferGeometry[] = [];
  const n = dilimSay(36);
  const seg = ((2 * Math.PI * R) / n) * 1.02;
  for (let i = 0; i < n; i++) {
    if (hal === 'harap' && i % 3) continue;
    const a = (i / n) * Math.PI * 2;
    // kapıların önünde revak yok
    if (Math.abs(Math.cos(a)) < 0.12) continue;
    const h = hal === 'tam' ? 10 : 4;
    parts.push(place(box(seg, h, 1.5, M.mermer), Math.sin(a) * R, 0, Math.cos(a) * R, a));
    if (hal === 'tam') {
      parts.push(place(box(seg * ((R - 4) / R), 0.8, 8, M.mermer), Math.sin(a) * (R - 4), 9.2, Math.cos(a) * (R - 4), a));
      if (!uzakta()) parts.push(place(prism(0.5, 9.2, 8, M.mermer), Math.sin(a) * (R - 7.5), 0, Math.cos(a) * (R - 7.5)));
    }
  }
  for (const s of [-1, 1]) {
    const x = s * (R + 2);
    if (hal === 'tam') parts.push(place(box(8, 16, 4, M.mermer), x, 0, -7), place(box(8, 16, 4, M.mermer), x, 0, 7), place(box(8, 4, 18, M.mermer), x, 16, 0));
    else parts.push(place(box(8, 9, 4, M.mermer), x, 0, -7));
  }
  return merge(parts);
}

// ---------------------------------------------------------------- Faz 12: Fatih'in şehri (Yedikule, Eski Saray, Bedesten)

/**
 * Yedikule (1458): Altınkapı'nın arkasına kurulan beşgen iç kale. Bizans'tan kalan iki sur kulesi ve Altınkapı'nın iki
 * mermer pilonu, Osmanlı'nın eklediği üç yuvarlak kule. Yerel eksenler dünyayla aynı (bearing 180: +x doğu, +z güney);
 * kulelerin yerleri Wikidata noktalarından (kalenin ortasına göre), köşe kuleleri batı surunun uzantısında; yükseklikler
 * kaynakta yok (temsilî).
 */
export function yedikule(): BufferGeometry {
  const KB: P2 = [-92, -38]; // kuzeybatı köşe kulesi (Bizans)
  const GB: P2 = [-58, 88]; // güneybatı köşe kulesi (Bizans)
  const osmanli: P2[] = [
    [-5, -85],
    [68, -18],
    [44, 81],
  ];
  const pilon: P2[] = [
    [-81, 3],
    [-69, 48],
  ];
  const parts = duvarHatti(halka([KB, osmanli[0], osmanli[1], osmanli[2], GB]), 12, 4.5);
  for (const [x, z] of osmanli) parts.push(place(prism(9, 30, 16, M.tas), x, 0, z));
  for (const [x, z] of [KB, GB]) parts.push(place(box(12, 22, 12, M.tas), x, 0, z));
  for (const [x, z] of pilon) parts.push(place(box(18, 24, 16, M.mermer), x, 0, z, Math.atan2(12, 45)));
  parts.push(place(box(6, 17, 22, M.mermer), -75, 0, 25.5, Math.atan2(12, 45))); // Altınkapı'nın kemeri (kapalı)
  return merge(parts);
}

/**
 * Cevahir (İç) Bedesteni: 43,30 × 29,50 m dikdörtgen; iki sıra dörder taş ayak, üç sıra beşer göz, her gözde sağır
 * kasnaklı tuğla kubbe. Duvar boyu kaynakta yok (temsilî). Yerel +z uzun eksen.
 */
export function bedesten(): BufferGeometry {
  const W = 29.5;
  const L = 43.3;
  const h = 10;
  const parts = [box(W, h, L, M.tas)];
  const bw = W / 3;
  const bl = L / 5;
  const r = Math.min(bw, bl) * 0.44;
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 5; j++)
      parts.push(place(dome({ r, rise: r * 0.8, drumH: 1.2, seg: uzakta() ? 8 : 14, rings: uzakta() ? 2 : 4 }), -W / 2 + (i + 0.5) * bw, h, -L / 2 + (j + 0.5) * bl));
  return merge(parts);
}

export type EskiSarayHal = 'saray' | 'nezaret';

/**
 * Eski Saray: Fetihten sonra (1455–58) Beyazıt'ta, Süleymaniye ile Bayezid Camii arasında. Evliya Çelebi kurşun
 * örtülü, dikdörtgen bir surla çevrili olduğunu yazar. Sur bugünkü üniversite alanı kadar (277 × 444 m) gösteriliyor;
 * içindeki köşklerin yeri ve biçimi bilinmiyor (temsilî). `nezaret`: 1865–66'da yapılan ana bina (1879'dan Harbiye
 * Nezareti) ve çevre duvarı; ölçüler temsilî. Yerel eksenler dünyayla aynı (bearing 180: +x doğu, +z güney).
 */
export function eskiSaray(hal: EskiSarayHal): BufferGeometry {
  const W = 277;
  const D = 444;
  const P: P2[] = [
    [-W / 2, -D / 2],
    [W / 2, -D / 2],
    [W / 2, D / 2],
    [-W / 2, D / 2],
  ];
  if (hal === 'nezaret') {
    const parts = duvarHatti(halka(P), 4, 1.5);
    parts.push(place(box(130, 18, 26, M.tas), 0, 0, 150)); // ana bina
    parts.push(place(box(24, 16, 10, M.tas), 0, 0, D / 2)); // Beyazıt kapısı
    return merge(parts);
  }
  const parts = duvarHatti(halka(P), 8, 2.5, M.tas);
  const kosk: [number, number, number, number, number][] = [
    [-60, -120, 60, 24, 12],
    [40, -60, 44, 30, 10],
    [-30, 20, 70, 26, 12],
    [70, 90, 36, 36, 9],
    [-80, 140, 40, 22, 9],
    [20, 170, 50, 20, 10],
  ];
  kosk.forEach(([x, z, w, d, h], i) => {
    parts.push(place(box(w, h, d, M.tas), x, 0, z));
    if (i % 2 === 0) parts.push(place(dome({ r: Math.min(w, d) * 0.32, seg: 12, rings: 3 }), x, h, z));
  });
  return merge(parts);
}

export type BeyazitKuleHal = 'ahsap' | 'tas';

/**
 * Beyazıt Kulesi: yangın gözetleme kulesi. `ahsap`: 1749'dan beri aynı yerde duran ahşap kuleler (boyu ve biçimi
 * kaynakta yok, temsilî). `tas`: Senekerim Balyan'ın 1828'de taştan yaptığı 85 m'lik kule (kesiti ve katları temsilî).
 */
export function beyazitKulesi(hal: BeyazitKuleHal): BufferGeometry {
  if (hal === 'ahsap') return merge([prism(3.2, 30, 8, M.ahsap), place(box(8, 4, 8, M.ahsap), 0, 30, 0), place(cone(5, 5, 8, M.kursun), 0, 34, 0)]);
  return merge([
    prism(6, 3, 16, M.tas),
    place(prism(4.6, 60, 16, M.tas, 4.2), 0, 3, 0),
    place(prism(5.6, 1.2, 16, M.tas), 0, 63, 0),
    place(prism(3.4, 12, 12, M.tas), 0, 64.2, 0),
    place(prism(2.6, 4, 12, M.tas), 0, 76.2, 0),
    place(cone(2.4, 4.8, 12, M.kursun), 0, 80.2, 0),
  ]);
}

// ---------------------------------------------------------------- Faz 13: modern köprüler ve garlar

type V3 = readonly [number, number, number];
const YUKARI = new Vector3(0, 1, 0);

/** İki nokta arasında ince kiriş (kablo, askı): kare kesitli kutu, `a`'dan `b`'ye. */
function kiris(a: V3, b: V3, t: number, mat: Mat): BufferGeometry {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const g = box(t, len, t, mat);
  g.applyMatrix4(new Matrix4().compose(new Vector3(a[0], a[1], a[2]), new Quaternion().setFromUnitVectors(YUKARI, d.normalize()), new Vector3(1, 1, 1)));
  return g;
}

/** Yaklaşım ayakları: tabliyenin altında, `z0`–`z1` arasında `aralik` metrede bir (su yüzünden tabliyeye). */
function ayaklar(z0: number, z1: number, aralik: number, w: number, h: number, mat: Mat): BufferGeometry[] {
  const out: BufferGeometry[] = [];
  const n = Math.max(1, Math.round(Math.abs(z1 - z0) / aralik));
  for (let i = 1; i <= n; i++) out.push(place(box(w, h, 4, mat), 0, 0, z0 + ((z1 - z0) * i) / n));
  return out;
}

export type AsmaKopruTanim = {
  /** Toplam boy (yaklaşım açıklıklarıyla). */
  L: number;
  /** Kuleler arası (ana açıklık). */
  ana: number;
  /** Kule tepesinin su yüzünden yüksekliği. */
  kule: number;
  /** Tabliyenin altının su yüzünden yüksekliği. */
  tabliye: number;
  W: number;
  /** Askılar: eğik (Boğaziçi, zikzak) ya da düşey (FSM). */
  aski: 'egik' | 'dusey';
};

/**
 * Asma köprü (Boğaziçi 1973, FSM 1988): iki kule (iki bacak, üç kiriş), kulelerden tabliyenin uçlarına inen iki ana
 * kablo (ana açıklıkta parabol, yanlarda düz), yaklaşım ayakları; askılar yalnız yakın ayrıntıda. Yerel z boyunca
 * uzanır, su yüzü y = 0; kuleler ve ayaklar y = 0'dan başlar (karada arazinin içinde kalır).
 */
export function asmaKopru(o: AsmaKopruTanim): BufferGeometry {
  const a = o.ana / 2;
  const L2 = o.L / 2;
  const dt = 3; // tabliye kalınlığı
  const ust = o.tabliye + dt;
  const cx = o.W / 2 - 1; // kabloların yanal yeri
  const enAlt = ust + 3; // kablonun açıklık ortasındaki yeri
  const parts: BufferGeometry[] = [place(box(o.W, dt, o.L, M.kursun), 0, o.tabliye, 0)];
  for (const s of [-1, 1]) {
    const z = s * a;
    for (const sx of [-1, 1]) parts.push(place(box(4, o.kule, 6, M.kursun), sx * (o.W / 2 + 1), 0, z));
    for (const y of [o.tabliye - 6, (ust + o.kule) / 2, o.kule - 5]) parts.push(place(box(o.W + 6, 4, 5, M.kursun), 0, y, z));
    parts.push(...ayaklar(z, s * L2, 60, o.W * 0.5, o.tabliye, M.tas));
  }
  const kabloY = (z: number) => enAlt + (o.kule - 1 - enAlt) * (z / a) ** 2;
  const n = uzakta() ? 8 : 20;
  for (const sx of [-1, 1]) {
    const x = sx * cx;
    for (let i = 0; i < n; i++) {
      const z0 = -a + (2 * a * i) / n;
      const z1 = -a + (2 * a * (i + 1)) / n;
      parts.push(kiris([x, kabloY(z0), z0], [x, kabloY(z1), z1], 1, M.kursun));
    }
    for (const s of [-1, 1]) parts.push(kiris([x, o.kule - 1, s * a], [x, ust, s * L2], 1, M.kursun));
    if (!uzakta()) {
      const adim = 18;
      const m = Math.floor((2 * a) / adim);
      for (let i = 1; i < m; i++) {
        const z = -a + i * adim;
        const ayak = o.aski === 'egik' ? z + (i % 2 ? adim / 2 : -adim / 2) : z;
        parts.push(kiris([x, ust, ayak], [x, kabloY(z), z], 0.35, M.kursun));
      }
    }
  }
  return merge(parts);
}

export type EgikAskiliTanim = {
  L: number;
  W: number;
  tabliye: number;
  /** Kulelerin yerel z'si ve tepe yüksekliği (su yüzünden). */
  kuleler: readonly number[];
  kule: number;
  /** Her kulenin iki yanına inen kablo sayısı ve en uzak kablonun kuleye uzaklığı. */
  kablo: number;
  uzanim: number;
  /** Döner (açılır) bölüm: başı (yerel z) ve ortadaki ayağı; sonu eğik askılı bölümün başı. */
  doner?: readonly [number, number];
};

/** Eğik askılı köprü (Haliç Metro Köprüsü 2014): tek gövdeli kuleler, yelpaze kablolar, yaklaşım ayakları, döner bölüm. */
export function egikAskiliKopru(o: EgikAskiliTanim): BufferGeometry {
  const L2 = o.L / 2;
  const ust = o.tabliye + 2.5;
  const parts: BufferGeometry[] = [place(box(o.W, 2.5, o.L, M.kursun), 0, o.tabliye, 0)];
  const ilk = Math.min(...o.kuleler) - o.uzanim;
  const son = Math.max(...o.kuleler) + o.uzanim;
  const dz0 = o.doner ? Math.min(o.doner[0], ilk) : ilk;
  parts.push(...ayaklar(dz0, -L2, 40, o.W * 0.6, o.tabliye, M.tas), ...ayaklar(son, L2, 40, o.W * 0.6, o.tabliye, M.tas));
  for (const z of [ilk, son, ...(o.doner ? [o.doner[0]] : [])]) parts.push(place(box(o.W * 0.6, o.tabliye, 4, M.tas), 0, 0, z));
  if (o.doner) parts.push(place(prism(6, o.tabliye, 12, M.tas), 0, 0, o.doner[1])); // döner bölümün ortadaki ayağı
  const n = uzakta() ? Math.max(2, Math.round(o.kablo / 2)) : o.kablo;
  for (const kz of o.kuleler) {
    parts.push(place(box(3, o.kule, 5, M.kursun), 0, 0, kz));
    for (const s of [-1, 1])
      for (let i = 1; i <= n; i++) {
        const d = (o.uzanim * i) / n;
        const y = o.kule - 2 - (i / n) * 9;
        for (const sx of [-1, 1]) parts.push(kiris([sx * 1.2, y, kz], [sx * (o.W / 2 - 0.5), ust, kz + s * d], uzakta() ? 0.5 : 0.3, M.kursun));
      }
  }
  return merge(parts);
}

/**
 * Haydarpaşa Garı (1906–08/09): U planlı ana bina (OSM izi): denize bakan 72 m'lik ana kanat ile raylara uzanan iki
 * kanat, iki köşe kulesi (kuzeybatı ve güneydoğu). Yerel +z cephe boyunca güneydoğu, +x raylara (kuzeydoğu); ölçüler
 * OSM izinden. Yükseklikler GEM-15 yüzey modelinden: çatı ~26–31 m, en yüksek ~35 m. `yeni`: 1917 patlamasından
 * önce kuleler daha yüksekti (ne kadar olduğu kaynakta yok, temsilî); onarımda kısaldı.
 */
export function haydarpasa(yuksekKule: boolean): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const kanatlar: readonly [number, number, number, number, number][] = [
    // x, z, en (x), boy (z), duvar
    [5, 0.5, 20, 72, 24], // ana kanat
    [45, 27.6, 60, 18, 22], // güneydoğu kanadı
    [27.5, -27.1, 25, 16.6, 22], // kuzeybatı kanadı
  ];
  for (const [x, z, w, d, h] of kanatlar) {
    parts.push(place(box(w, h, d, M.tas), x, 0, z));
    // kırma çatı: dört yüzlü kesik piramit (birim kare, kanadın ölçüsüne gerilir)
    const cati = prism(Math.SQRT1_2, 6.5, 4, M.kursun, Math.SQRT1_2 * 0.25);
    cati.rotateY(Math.PI / 4);
    cati.scale(w, 1, d);
    parts.push(place(cati, x, h, z));
  }
  const kuleTepe = yuksekKule ? 40 : 35;
  for (const [x, z] of [
    [-6.5, -31],
    [-3.6, 33],
  ] as const) {
    parts.push(place(prism(5, kuleTepe - 6, 8, M.tas), x, 0, z), place(cone(5.4, 6, 8, M.kursun), x, kuleTepe - 6, z));
  }
  return merge(parts);
}

/**
 * Sirkeci Garı (1888–90, August Jasmund): raylara koşut 96 × 21 m'lik bina (OSM izi), ortada anıtsal giriş ve iki
 * yanında saat kuleleri. Yerel +z doğu, +x kuzey (giriş cephesi; yeri temsilî). Yükseklik GEM-15'ten: gövde ~10 m,
 * kuleler ~15 m.
 */
export function sirkeci(): BufferGeometry {
  const parts: BufferGeometry[] = [place(box(21, 10, 96, M.tas), 0, 0, 0), place(box(24, 12.5, 22, M.tas), 1.5, 0, 0)];
  for (const s of [-1, 1]) parts.push(place(box(4, 13, 4, M.tas), 12, 0, s * 9), place(cone(3, 2.4, 4, M.kursun), 12, 13, s * 9, Math.PI / 4));
  return merge(parts);
}
