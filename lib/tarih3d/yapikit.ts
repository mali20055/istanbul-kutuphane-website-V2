// Simge yapı kiti v1 (Faz 4, K-64): Osmanlı camisi, minare, ağırlık kulesi, Ayasofya, Galata Kulesi, dubalı köprü,
// anıt sütun, Hipodrom; hepsi parametreli ve dönem hâli (lib/tarih3d/haller.ts) bu parametreleri değiştirir.
// Temel parçalar kit.ts'ten; ölçüler metre, y yukarı, yerel +z yapının ana ekseni (camide kıble, kilisede apsis).
// Yerel +x, +z'nin solunda kalır: +z doğuysa +x kuzeydir. Ayrıntı kanıtı aşmaz: pencere, süs, yazı yok.
import type { BufferGeometry } from 'three';
import { M, box, cone, dome, merge, place, prism, uzakta, type Mat } from './kit';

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
  }
  parts.push(place(cone(r * 1.02, kulah, 16, M.kursun), 0, kaide + govde, 0));
  return merge(parts);
}

/** Ağırlık kulesi: kubbe kemerlerinin köşesinde sekizgen gövde ve küçük kubbe. */
export function agirlikKulesi(r: number, h: number): BufferGeometry {
  return merge([prism(r, h, 8, M.tas), place(dome({ r: r * 1.02, seg: 8, rings: 3 }), 0, h, 0)]);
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
  /** Minare düzeni: `on` iki (cami–avlu köşeleri), `avlu` dört (avlunun köşeleri), `alti` altı (cami köşeleri + avlunun uzak köşeleri). */
  minare: { duzen: 'on' | 'avlu' | 'alti'; h: number; serefe: number; h2?: number; serefe2?: number } | null;
  avlu?: boolean;
  /** Kubbe çökmüş (deprem): kasnak ve yarım kubbeler durur, ana kubbe yok. */
  kubbesiz?: boolean;
  /** Yapım hâlinde: duvarlar bu orana kadar yükselmiş (0–1), üst örtü yok. */
  yapim?: number;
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

  // son cemaat yeri: girişte (-z) beş kubbeli revak
  const pz = -L / 2 - 5;
  for (let i = -2; i <= 2; i++) {
    parts.push(place(box(W / 5.2, wallH * 0.55, 9, M.tas), (i * W) / 5, 0, pz));
    if (!uzakta()) parts.push(place(dome({ r: W / 11.5, seg: 12, rings: 4 }), (i * W) / 5, wallH * 0.55, pz));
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
      const cells: [number, number][] = [];
      for (let i = 0; i < n; i++) {
        const t = -W / 2 + ((i + 0.5) * W) / n;
        cells.push([t, cz - cl / 2]);
        const u = cz - cl / 2 + ((i + 0.5) * cl) / n;
        cells.push([-W / 2, u], [W / 2, u]);
      }
      for (const [x, z] of cells) {
        parts.push(place(box((W / n) * 0.98, 6, (W / n) * 0.98, M.tas), x, 0, z));
        parts.push(place(dome({ r: (W / n) * 0.42, seg: 10, rings: 3 }), x, 6, z));
      }
      parts.push(place(prism(4, 3, 8, M.tas), 0, 0, cz)); // şadırvan
    }
  }
  if (o.minare) {
    const m = o.minare;
    const back = o.avlu ? cz - cl / 2 : -L / 2;
    const yer: [number, number, number, number][] =
      m.duzen === 'on'
        ? [
            [-W / 2, -L / 2, m.h, m.serefe],
            [W / 2, -L / 2, m.h, m.serefe],
          ]
        : m.duzen === 'avlu'
          ? [
              [-W / 2, -L / 2, m.h, m.serefe],
              [W / 2, -L / 2, m.h, m.serefe],
              [-W / 2, back, m.h2 ?? m.h, m.serefe2 ?? m.serefe],
              [W / 2, back, m.h2 ?? m.h, m.serefe2 ?? m.serefe],
            ]
          : [
              [-W / 2, -L / 2, m.h, m.serefe],
              [W / 2, -L / 2, m.h, m.serefe],
              [-W / 2, L / 2, m.h, m.serefe],
              [W / 2, L / 2, m.h, m.serefe],
              [-W / 2, back, m.h2 ?? m.h, m.serefe2 ?? m.serefe],
              [W / 2, back, m.h2 ?? m.h, m.serefe2 ?? m.serefe],
            ];
    for (const [x, z, h, s] of yer) parts.push(place(minare({ h, serefe: s }), x, 0, z));
  }
  return merge(parts);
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
  return merge(parts);
}

// ---------------------------------------------------------------- Galata Kulesi

export type GalataTepe = 'kulah' | 'kesik' | 'kulah1832' | 'ahsap' | 'kulah1967';

/**
 * Galata Kulesi: taş gövde (dış Ø 16,45 m), 51,65 m'deki teras ve tepe hâli. Bugün külahın ucu 62,59 m.
 * `kulah` Ceneviz ve 1510 hâli (biçimi ve boyu bilinmiyor, öneri); `kesik` 1794 yangınından sonra kısaltılmış,
 * tepesi kahvehane; `kulah1832` 1831 yangınından sonra eski tasarıma göre onarım; `ahsap` 1875 fırtınasından sonra
 * iki katlı ahşap yapı; `kulah1967` 1965–67'de 1832–1876 biçimini andıran külah.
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
