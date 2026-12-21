// Parametrik simge yapı kiti (Faz 1). Araştırma 08'in deney kitinden (docs/tarih-3b/arastirma/deneyler/08-simge-kit)
// türetildi; ölçüler metre, y yukarı, yerel +z yapının ana ekseni (kilisede apsis yönü).
// Her parça bir "malzeme kanalı" taşır (M); renk sahnede kanıt düzeyine göre verilir (boyalı / alçı / hayalet).
// Ayrıntı kanıtı aşmaz (16 §kurallar): pencere, süs, yazı yok; yalnız kütle sırası ve oranlar.
import { BoxGeometry, BufferAttribute, BufferGeometry, ConeGeometry, CylinderGeometry, Euler, IcosahedronGeometry, LatheGeometry, Matrix4, Quaternion, Shape, ShapeGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Malzeme kanalları. */
export const M = {
  tas: 0, // kesme taş, sıva (surlar, kaideler)
  kursun: 1, // kurşun kaplı kubbe ve çatı
  tugla: 2, // tuğla–taş almaşık (Bizans kiliseleri)
  kiremit: 3,
  ahsap: 4,
  porfir: 5,
  mermer: 6,
  bronz: 7,
  cadir: 8,
  cadirKirmizi: 9,
  yelken: 10,
  govde: 11, // gemi gövdesi
  pencere: 12, // ev cephesindeki pencere (yalnız biçimi güçlü tahmin olan evde)
  cephe: 13, // ahşap ev cephesi (eskimiş tahta)
} as const;
export type Mat = (typeof M)[keyof typeof M];

// ---------------------------------------------------------------- ayrıntı düzeyi (Faz 4)
// Uzak plan: kubbe ve silindirlerin dilim sayısı düşer, küçük süsler (pencere payandası, korkuluk) atlanır.
// Varsayılan 1 (yakın); 1453 sahnesi bu değerle üretilir, değişmez.
let AYRINTI = 1;

export type Lod = 'yakin' | 'uzak';

/** `f`'yi verilen ayrıntı düzeyinde çalıştırır (iç içe çağrılar güvenli). */
export function ayrintiyla<T>(lod: Lod, f: () => T): T {
  const eski = AYRINTI;
  AYRINTI = lod === 'uzak' ? 0.4 : 1;
  try {
    return f();
  } finally {
    AYRINTI = eski;
  }
}

/** Uzak planda mı (küçük parçaları atlamak için). */
export function uzakta(): boolean {
  return AYRINTI < 1;
}

/** Dilim sayısı: yakında olduğu gibi, uzakta azaltılır ama `min`'in altına inmez (küçük sayılar korunur). */
export function dilim(n: number, min = 6): number {
  if (AYRINTI >= 1 || n <= min) return n;
  return Math.max(min, Math.round(n * AYRINTI));
}

export function part(g: BufferGeometry, mat: Mat): BufferGeometry {
  let out = g.index ? g.toNonIndexed() : g;
  if (out !== g) g.dispose();
  for (const k of Object.keys(out.attributes)) if (k !== 'position' && k !== 'normal') out.deleteAttribute(k);
  if (!out.attributes.normal) out.computeVertexNormals();
  const n = out.attributes.position.count;
  out.setAttribute('mat', new BufferAttribute(new Float32Array(n).fill(mat), 1));
  return out;
}

export function place(g: BufferGeometry, x: number, y: number, z: number, ry = 0, sx = 1, sy = sx, sz = sx): BufferGeometry {
  g.applyMatrix4(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(0, ry, 0)), new Vector3(sx, sy, sz)));
  return g;
}

export function merge(parts: BufferGeometry[]): BufferGeometry {
  const g = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  if (!g) throw new Error('kit: birleştirme başarısız');
  return g;
}

export function box(w: number, h: number, d: number, mat: Mat): BufferGeometry {
  const g = new BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  return part(g, mat);
}

export function prism(r: number, h: number, sides: number, mat: Mat, rTop = r, open = false): BufferGeometry {
  const g = new CylinderGeometry(rTop, r, h, dilim(sides, 8), 1, open);
  g.translate(0, h / 2, 0);
  return part(g, mat);
}

export function cone(r: number, h: number, sides: number, mat: Mat): BufferGeometry {
  const g = new ConeGeometry(r, h, dilim(sides, 8));
  g.translate(0, h / 2, 0);
  return part(g, mat);
}

/** Kubbe: rise/r oranıyla basık (Ayasofya) ya da yarım küre; isteğe bağlı kasnak; phi < 2π yarım kubbe. */
export function dome(o: { r: number; rise?: number; seg?: number; rings?: number; phi?: number; phiStart?: number; mat?: Mat; drumH?: number; drumMat?: Mat }): BufferGeometry {
  const { r, phi = Math.PI * 2, phiStart = 0, mat = M.kursun, drumH = 0, drumMat = M.tugla } = o;
  const seg = dilim(o.seg ?? 20, phi < Math.PI * 2 ? 5 : 8);
  const rings = dilim(o.rings ?? 6, 3);
  const rise = o.rise ?? r;
  const pts: Vector2[] = [];
  for (let i = 0; i <= rings; i++) {
    const t = (i / rings) * (Math.PI / 2);
    pts.push(new Vector2(Math.cos(t) * r + 0.001, Math.sin(t) * rise));
  }
  const parts: BufferGeometry[] = [];
  const cap = part(new LatheGeometry(pts, seg, phiStart, phi), mat);
  cap.translate(0, drumH, 0);
  parts.push(cap);
  if (drumH > 0) {
    const d = new CylinderGeometry(r * 1.03, r * 1.05, drumH, seg, 1, true, phiStart, phi);
    d.translate(0, drumH / 2, 0);
    parts.push(part(d, drumMat));
  }
  return merge(parts);
}

/** Beşik tonoz (yarım silindir), yerel z boyunca. */
function vault(r: number, len: number, mat: Mat): BufferGeometry {
  const g = new CylinderGeometry(r, r, len, 10, 1, false, 0, Math.PI);
  g.rotateZ(Math.PI / 2);
  g.rotateX(Math.PI / 2);
  return part(g, mat);
}

/** Beşik çatı (üçgen prizma), yerel x boyunca uzun; taban 0'da. */
function gable(w: number, d: number, h: number, mat: Mat): BufferGeometry {
  // iki eğik yüz + iki alınlık
  const g = new BufferGeometry();
  const hw = w / 2;
  const P = [
    // eğik yüzler
    [-hw, 0, -d / 2], [hw, 0, -d / 2], [hw, h, 0], [-hw, 0, -d / 2], [hw, h, 0], [-hw, h, 0],
    [hw, 0, d / 2], [-hw, 0, d / 2], [-hw, h, 0], [hw, 0, d / 2], [-hw, h, 0], [hw, h, 0],
    // alınlıklar
    [-hw, 0, d / 2], [-hw, 0, -d / 2], [-hw, h, 0],
    [hw, 0, -d / 2], [hw, 0, d / 2], [hw, h, 0],
  ].flat();
  g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3));
  g.computeVertexNormals();
  return part(g, mat);
}

// ---------------------------------------------------------------- simge yapılar

/** Ayasofya, 1453 hâli: minaresiz; basık ana kubbe (Ø ~31 m, tepe ~55,6 m), iki yarım kubbe, dört eksedra, dört payanda kulesi. */
export function ayasofya(): BufferGeometry {
  const r = 15.5;
  const wallH = 40.5;
  const parts: BufferGeometry[] = [];
  parts.push(box(71, 21, 77, M.tugla)); // yan sahınlar ve galeriler
  parts.push(box(r * 2 + 4, wallH, r * 2 + 1, M.tugla)); // kubbeyi taşıyan kare kule
  parts.push(place(dome({ r, rise: 15.1, seg: 40, rings: 7 }), 0, wallH, 0));
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    parts.push(place(box(1.2, 3, 2, M.tugla), Math.sin(a) * r, wallH, Math.cos(a) * r, a));
  }
  for (const a of [0, Math.PI]) {
    parts.push(place(dome({ r, rise: r * 0.9, phi: Math.PI, phiStart: a - Math.PI / 2, seg: 20, rings: 5 }), 0, wallH - r * 0.9, Math.cos(a) * r));
    for (const s of [-1, 1]) {
      parts.push(place(dome({ r: r * 0.4, rise: r * 0.4, phi: Math.PI, phiStart: a - Math.PI / 2, seg: 10, rings: 3 }), s * r * 0.62, wallH - r * 0.9 - 6, Math.cos(a) * r * 1.55));
    }
  }
  // kuzey ve güney yanlarda dört büyük payanda kulesi (Bizans dönemi)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(place(box(8, 36, 18, M.tas), sx * (r + 7), 0, sz * r * 0.75));
  // batıda iki narteks
  parts.push(place(box(60, 16, 12, M.tugla), 0, 0, -44));
  parts.push(place(box(60, 9, 8, M.tugla), 0, 0, -54));
  return merge(parts);
}

/** Kapalı Yunan haçı kilise (haç–kubbe): kasnaklı kubbe, dört kol tonozu, apsis (+z). */
export function haclikilise(o: { w?: number; l?: number; h?: number; D?: number; drumH?: number; narthex?: boolean } = {}): BufferGeometry {
  const { w = 18, l = 24, h = 12, D = 7, drumH = 6, narthex = true } = o;
  const parts = [box(w, h, l, M.tugla)];
  parts.push(place(dome({ r: D / 2, rise: D / 2, drumH, seg: 12, rings: 4, mat: M.kursun, drumMat: M.tugla }), 0, h, 0));
  for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const v = vault(D / 2, l / 2.4, M.kursun);
    v.rotateY(a);
    v.translate(Math.sin(a) * l * 0.25, h, Math.cos(a) * l * 0.25);
    parts.push(v);
  }
  parts.push(place(prism(D * 0.55, h * 0.85, 7, M.tugla), 0, 0, l / 2));
  if (narthex) parts.push(place(box(w, h * 0.7, 6, M.tugla), 0, 0, -l / 2 - 3));
  return merge(parts);
}

/** Aya İrini: kubbeli bazilika (740 sonrası hâli), doğuda yüksek kasnaklı ana kubbe, batıda alçak ikinci kubbe. */
export function ayairini(): BufferGeometry {
  const parts = [box(32, 15, 54, M.tugla), box(18, 20, 20, M.tugla)];
  parts.push(place(dome({ r: 7.8, rise: 7, drumH: 6, seg: 20, rings: 5 }), 0, 20, 0));
  parts.push(place(dome({ r: 7, rise: 3.5, seg: 16, rings: 3 }), 0, 15, -16));
  parts.push(place(prism(7, 13, 9, M.tugla), 0, 0, 27));
  return merge(parts);
}

/** Küçük Ayasofya (Sergios ve Bakkhos): kare gövde, sekizgen kasnak, “kabak” kubbe. */
export function kucukAyasofya(): BufferGeometry {
  const parts = [box(33, 13, 30, M.tugla), place(box(33, 9, 7, M.tugla), 0, 0, -18)];
  parts.push(place(prism(10.5, 4, 8, M.tugla), 0, 13, 0));
  parts.push(place(dome({ r: 9.5, rise: 6.5, seg: 16, rings: 4 }), 0, 17, 0));
  parts.push(place(prism(5, 11, 7, M.tugla), 0, 0, 16));
  return merge(parts);
}

/** Pantokrator: yan yana üç kilise (güney, orta şapel, kuzey), 1118–1136. */
export function pantokrator(): BufferGeometry {
  const parts = [
    place(haclikilise({ w: 17, l: 32, h: 13, D: 7.5, drumH: 6 }), 0, 0, 0),
    place(haclikilise({ w: 12, l: 28, h: 12, D: 6.5, drumH: 5, narthex: false }), 15, 0, 1),
    place(haclikilise({ w: 16, l: 30, h: 12.5, D: 7, drumH: 6 }), 29, 0, 0),
  ];
  return merge(parts);
}

/** Konstantin Sütunu (Çemberlitaş), 1453 hâli: kaide + porfir tamburlar; heykel 1106'da düştü, tepede haç. */
export function konstantinSutunu(): BufferGeometry {
  const parts = [box(7, 6, 7, M.tas), place(box(5, 2, 5, M.mermer), 0, 6, 0)];
  parts.push(place(prism(1.6, 25, 14, M.porfir, 1.5), 0, 8, 0));
  parts.push(place(box(3.6, 1.5, 3.6, M.mermer), 0, 33, 0));
  parts.push(place(box(0.5, 4, 0.5, M.bronz), 0, 34.5, 0));
  parts.push(place(box(2.2, 0.5, 0.5, M.bronz), 0, 37, 0));
  return merge(parts);
}

/**
 * Hipodrom, 1453 hâli (harap): ~450 × 130 m arena (yerel z boyunca), alçak tribün kalıntıları, güneybatıda yüksek
 * sphendone, spina üstünde Theodosius dikilitaşı (390), Yılanlı Sütun, Örme dikilitaş.
 * Spina üstündeki üç anıtın yeri bugünkü konumlarından; tribünlerin 1453'teki yüksekliği tahmindir.
 */
export function hipodrom(): BufferGeometry {
  const L = 450;
  const W = 130;
  const parts: BufferGeometry[] = [];
  for (const s of [-1, 1]) parts.push(place(box(14, 4.5, L - 70, M.tas), s * (W / 2 + 7), 0, -10)); // uzun kenarlar (kalıntı)
  // sphendone (yarım daire, -z ucunda): yay boyunca yüksek alt yapı
  const R = W / 2 + 7;
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI / 2 + (i / 12) * Math.PI;
    parts.push(place(box(16, 14, 12, M.tas), Math.sin(a) * R, 0, -L / 2 + 65 + Math.cos(a) * R, a));
  }
  parts.push(place(box(W, 3, 12, M.tas), 0, 0, L / 2 - 10)); // kuzeydoğu ucu (carceres kalıntısı)
  parts.push(place(box(5, 1.4, 230, M.tas), 0, 0, 0)); // spina
  // Theodosius dikilitaşı: kaide 6 m + gövde 18,5 m
  parts.push(place(box(4.5, 6, 4.5, M.mermer), 0, 0, 40));
  parts.push(place(prism(1.4, 18.5, 4, M.mermer, 0.9), 0, 6, 40, Math.PI / 4));
  parts.push(place(cone(0.9 * Math.SQRT2 * 0.72, 1.5, 4, M.mermer), 0, 24.5, 40, Math.PI / 4));
  // Yılanlı Sütun (~8 m, bronz)
  parts.push(place(prism(0.55, 8, 8, M.bronz, 0.45), 0, 0, 12));
  // Örme dikilitaş (~32 m)
  parts.push(place(box(5, 4, 5, M.tas), 0, 0, -58));
  parts.push(place(prism(2.4, 28, 4, M.tas, 1.2), 0, 4, -58, Math.PI / 4));
  return merge(parts);
}

/** Havariyun (Kutsal Havariler), hayalet: beş kubbeli haç plan (Mesarites'in tarifi; ölçü yok). */
export function havariyun(): BufferGeometry {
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

/** Tekfur Sarayı (Porphyrogennetos): kara surlarının arasında üç katlı taş–tuğla blok (13. yy sonu). */
export function tekfurSarayi(): BufferGeometry {
  return merge([box(20, 19, 13, M.tugla), place(box(20, 2, 1.5, M.tas), 0, 19, 5.8)]);
}

/** Galata Kulesi, 1348 Ceneviz hâli (Christea Turris): taş gövde + külah (külahın biçimi yorum). */
export function galataKulesi(): BufferGeometry {
  return merge([prism(8.9, 50, 20, M.tas), place(prism(9.5, 1, 20, M.tas), 0, 50, 0), place(cone(8.4, 13, 20, M.kursun), 0, 51, 0)]);
}

/** Yuvarlak ya da çokgen sur kulesi; mazgalsız (ayrıntı yok). */
export function kule(r: number, h: number, sides: number, mat: Mat = M.tas): BufferGeometry {
  return prism(r, h, sides, mat);
}

/** Anadolu Hisarı: 1394'ün kare ana kulesi (25 m) ve alçak dış duvar (sadeleştirilmiş). */
export function anadoluHisari(): BufferGeometry {
  const parts = [box(25, 25, 25, M.tas), place(cone(19, 6, 4, M.kursun), 0, 25, 0, Math.PI / 4)];
  for (const [x, z, w, d] of [[0, -32, 70, 3], [0, 32, 70, 3], [-35, 0, 3, 64], [35, 0, 3, 64]] as const) parts.push(place(box(w, 8, d, M.tas), x, 0, z));
  for (const [x, z] of [[-35, -32], [35, -32], [-35, 32]] as const) parts.push(place(kule(5, 12, 10), x, 0, z));
  return merge(parts);
}

/** Haliç zinciri: kütüklerle yüzdürülen zincir; uzunluk boyunca kütükler (yerel x). */
export function zincir(len: number): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const n = Math.max(2, Math.round(len / 7.5));
  for (let i = 0; i < n; i++) parts.push(place(box(6, 1.6, 2.2, M.ahsap), -len / 2 + (i + 0.5) * (len / n), -0.6, 0));
  return merge(parts);
}

// ---------------------------------------------------------------- temsilî sınıflar (örneklenir)

/** Ev (birim): duvarlar 0..1 yükseklik, beşik çatı x boyunca; örnek ölçeğiyle (uzunluk, duvar yüksekliği, derinlik) büyür. */
export function evBirim(): BufferGeometry {
  const walls = box(1, 1, 1, M.tas);
  const roof = place(gable(1.08, 1.1, 0.42, M.kiremit), 0, 1, 0);
  return merge([walls, roof]);
}

/** Servi ve yuvarlak ağaç (birim). */
export function serviBirim(): BufferGeometry {
  return part(place(new ConeGeometry(1, 1, 6), 0, 0.5, 0), M.ahsap);
}
export function agacBirim(): BufferGeometry {
  return part(place(new IcosahedronGeometry(1, 0), 0, 1, 0), M.ahsap);
}

/** Çadır (birim): koni, 6 yüz. */
export function cadirBirim(): BufferGeometry {
  return cone(1, 1, 6, M.cadir);
}

/** Otağ (padişah çadırı): büyük, iki katlı çatı; biçimi temsilî. */
export function otag(): BufferGeometry {
  return merge([prism(11, 4, 12, M.cadirKirmizi), place(cone(13, 7, 12, M.cadirKirmizi), 0, 4, 0), place(prism(0.2, 4, 4, M.ahsap), 0, 11, 0)]);
}

/** Kadırga (kürekli savaş gemisi): uzun, alçak gövde; tek direk, Latin yelkeni. Temsilî. */
export function kadirga(sail = true): BufferGeometry {
  const L = 38;
  const B = 5;
  const hull = new Shape();
  hull.moveTo(-L / 2, 0);
  hull.lineTo(-L / 2 + 4, -B / 2);
  hull.lineTo(L / 2 - 6, -B / 2);
  hull.lineTo(L / 2 + 3, 0);
  hull.lineTo(L / 2 - 6, B / 2);
  hull.lineTo(-L / 2 + 4, B / 2);
  hull.lineTo(-L / 2, 0);
  const parts: BufferGeometry[] = [];
  const deck = new ShapeGeometry(hull); // güverte (sivri baş ve mahmuz)
  deck.rotateX(-Math.PI / 2);
  deck.translate(0, 1.6, 0);
  parts.push(part(deck, M.govde));
  parts.push(place(box(L - 8, 1.6, B - 0.6, M.govde), -1, 0, 0));
  parts.push(place(prism(0.25, 16, 5, M.ahsap), 2, 1.6, 0));
  if (sail) {
    const s = new Shape();
    s.moveTo(-11, 0);
    s.lineTo(9, 0);
    s.lineTo(-3, 13);
    s.lineTo(-11, 0);
    const sg = part(new ShapeGeometry(s), M.yelken);
    const sg2 = sg.clone();
    sg2.rotateY(Math.PI);
    parts.push(place(sg, 2, 4, 0.15), place(sg2, 2, 4, -0.15));
  }
  return merge(parts);
}

/** Karaka (yuvarlak gemi): kısa, yüksek bordalı, baş ve kıçta kasaralar, iki direk, kare yelkenler. Temsilî. */
export function karaka(): BufferGeometry {
  const L = 30;
  const B = 9;
  const parts: BufferGeometry[] = [];
  parts.push(place(box(L - 6, 5, B, M.govde), 0, -1, 0));
  parts.push(place(box(8, 4, B - 1, M.govde), -L / 2 + 5, 4, 0)); // kıç kasarası
  parts.push(place(box(6, 3, B - 2, M.govde), L / 2 - 5, 4, 0)); // baş kasarası
  parts.push(place(box(6, 4, B - 3, M.govde), L / 2 - 1, -1, 0)); // baş
  parts.push(place(prism(0.35, 26, 5, M.ahsap), 1, 4, 0), place(prism(0.3, 18, 5, M.ahsap), -9, 4, 0));
  for (const [x, y, w, h] of [[1, 12, 13, 10], [1, 24, 8, 5], [-9, 12, 8, 7]] as const) {
    const sg = part(new BoxGeometry(0.3, h, w), M.yelken);
    sg.translate(0, h / 2, 0);
    parts.push(place(sg, x + 0.6, y, 0));
  }
  return merge(parts);
}

/** Yapının ana eksenini (+z) bir pusula açısına (kuzeyden saat yönü, derece) döndüren y dönmesi. */
export function ryForBearing(deg: number): number {
  return Math.PI - (deg * Math.PI) / 180;
}
