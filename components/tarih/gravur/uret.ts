// Gravür haritanın ağır işi (K-88): veriyi çözer; zemin ağını, surları, evleri, çizgileri ve yapı kütlelerini üretir.
// İşçide (isci.ts) çalışır; işçi açılamazsa aynı işlevler ana iş parçacığında çağrılır.
import { BufferGeometry, DataUtils, EdgesGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { KOYLU, OLCEK, type Semt, SEMTLER } from '@/lib/tarih/gravur';
import { ESKI_SURLAR } from '@/lib/tarih3d/zaman';
import { YAPILAR, halAt, halKutlesi } from '@/lib/tarih3d/haller';
import { M, box, merge, place, ryForBearing } from '@/lib/tarih3d/kit';
import { toXZ } from '@/lib/tarih3d/geo';
import { WORLD } from '@/lib/tarih/timeline';
import { DIS, IC, Izgara, kiyiOf, yukselti, type Alan, type Kiyi } from './alan';

const KOK = '/tarih/gravur/';
export type Is =
  | { tur: 'arazi'; kiyi: Kiyi }
  | { tur: 'kiyi'; kiyi: Kiyi }
  | { tur: 'zemin'; adim: number }
  | { tur: 'sur' }
  | { tur: 'ev'; oran: number }
  | { tur: 'hat' }
  | { tur: 'yapi'; id: string; yil: number };

export interface SurAg {
  ad: string;
  pos: Float32Array;
  nor: Float32Array;
  a: Float32Array;
}
export interface EvAg {
  ad: string;
  tur: 'ev' | 'agac';
  mat: Float32Array;
  bil: Float32Array;
}
export interface HatAg {
  ad: string;
  pos: Float32Array;
  yon: Float32Array;
  o: Float32Array;
  a: Float32Array;
  /** Uzunluk (m). */
  uz: number;
}
export interface YapiAg {
  pos: Float32Array;
  nor: Float32Array;
  mat: Float32Array;
  ind: Uint32Array;
  kenar: Float32Array;
  x: number;
  y: number;
  z: number;
  ry: number;
  /** Yatay ve dikey büyütme. */
  olcek: readonly [number, number];
  tepe: number;
  /** Ayak izi (yerel, ölçekli): x0, x1, z0, z1. */
  kutu: readonly [number, number, number, number];
}

async function coz(ad: string, a: Alan, olcek: number, kayma: number): Promise<Uint16Array> {
  const r = await fetch(`${KOK}${ad}.webp`);
  if (!r.ok) throw new Error(`${ad} ${r.status}`);
  const i = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const ayar = { willReadFrequently: true } as const;
  let x: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (typeof OffscreenCanvas !== 'undefined') x = new OffscreenCanvas(a.n, a.m).getContext('2d', ayar);
  else {
    const t = document.createElement('canvas');
    t.width = a.n;
    t.height = a.m;
    x = t.getContext('2d', ayar) as CanvasRenderingContext2D | null;
  }
  if (!x) throw new Error('2B tuval yok');
  x.drawImage(i, 0, 0);
  i.close();
  const p = x.getImageData(0, 0, a.n, a.m).data;
  const b = new Uint16Array(a.n * a.m);
  for (let k = 0; k < b.length; k++) b[k] = DataUtils.toHalfFloat((p[k * 4]! * 256 + p[k * 4 + 1]!) / olcek - kayma);
  return b;
}
const kiyilar = new Map<Kiyi, Promise<Uint16Array>>();
function kiyi(k: Kiyi) {
  let s = kiyilar.get(k);
  if (!s) {
    s = coz(k, IC, 4, 3000);
    s.catch(() => kiyilar.delete(k));
    kiyilar.set(k, s);
  }
  return s;
}
let araziSoz: Promise<{ H: Izgara; DH: Izgara; DK: Uint16Array }> | null = null;
function arazi() {
  araziSoz ??= Promise.all([coz('yuk', IC, 20, 0), coz('dyuk', DIS, 20, 0), coz('dk', DIS, 1, 6000)]).then(([h, dh, DK]) => ({ H: new Izgara(IC, h), DH: new Izgara(DIS, dh), DK }));
  araziSoz.catch(() => (araziSoz = null));
  return araziSoz;
}
const yer = async () => {
  const { H, DH } = await arazi();
  return (x: number, z: number) => yukselti(H, DH, x, z);
};

/** İçte `adim` metrelik, dışarı doğru seyrelen ızgara; tek ağ, dikişsiz. */
function zemin(adim: number) {
  const eksen = (yari: number, a: number, b: number) => {
    const n = Math.round((2 * yari) / adim);
    const o: number[] = [];
    for (let i = 0; i <= n; i++) o.push(-yari + (i * 2 * yari) / n);
    const uza = (son: number, yon: number) => {
      const e: number[] = [];
      let x = yari;
      let s = adim;
      while (x < son) {
        s = Math.min(s * 1.09, 620);
        x = Math.min(son, x + s);
        e.push(yon * x);
      }
      return e;
    };
    return [...uza(-a, -1).reverse(), ...o, ...uza(b, 1)];
  };
  const X = eksen(IC.w / 2, DIS.x0, DIS.x0 + DIS.w);
  const Z = eksen(IC.h / 2, DIS.z0, DIS.z0 + DIS.h);
  const pos = new Float32Array(X.length * Z.length * 3);
  let k = 0;
  for (const z of Z)
    for (const x of X) {
      pos[k++] = x;
      pos[k++] = 0;
      pos[k++] = z;
    }
  const ind = new Uint32Array((X.length - 1) * (Z.length - 1) * 6);
  k = 0;
  for (let j = 0; j < Z.length - 1; j++)
    for (let i = 0; i < X.length - 1; i++) {
      const a = j * X.length + i;
      const c = a + X.length;
      ind.set([a, c, a + 1, a + 1, c, c + 1], k);
      k += 6;
    }
  return { pos, ind };
}

type Hat2 = [number, number][];
/** Yükselen duvar ve kuleler; `a` hattın başından sonuna 0–1. */
function surKur(ad: string, hatlar: { L: Hat2[]; h: number; w: number; kule: number; kr: number }[], y: (x: number, z: number) => number): SurAg {
  const P: number[] = [];
  const N: number[] = [];
  const A: number[] = [];
  const dort = (a: number[], b: number[], c: number[], d: number[], n: number[], u: number, v: number) => {
    for (const [p, s] of [[a, u], [b, v], [c, v], [a, u], [c, v], [d, u]] as [number[], number][]) {
      P.push(p[0]!, p[1]!, p[2]!);
      N.push(n[0]!, n[1]!, n[2]!);
      A.push(s);
    }
  };
  for (const o of hatlar) {
    const uz = (l: Hat2) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1]![0], p[1] - l[i - 1]![1]) : 0), 0);
    const T0 = o.L.reduce((s, l) => s + uz(l), 0);
    let top = 0;
    const kul: [number, number, number, number][] = [];
    for (const l of o.L) {
      let sonK = 0;
      for (let i = 1; i < l.length; i++) {
        const [x0, z0] = l[i - 1]!;
        const [x1, z1] = l[i]!;
        const u = Math.hypot(x1 - x0, z1 - z0);
        if (u < 0.5) continue;
        const n = Math.max(1, Math.ceil(u / 40));
        const dx = (x1 - x0) / u;
        const dz = (z1 - z0) / u;
        const ax = (-dz * o.w) / 2;
        const az = (dx * o.w) / 2;
        const h = o.h + 4;
        for (let k = 0; k < n; k++) {
          const a = (u * k) / n;
          const b = (u * (k + 1)) / n;
          const [X0, Z0, X1, Z1] = [x0 + dx * a, z0 + dz * a, x0 + dx * b, z0 + dz * b];
          const y0 = y(X0, Z0) - 4;
          const y1 = y(X1, Z1) - 4;
          const t0 = (top + a) / T0;
          const t1 = (top + b) / T0;
          dort([X0 + ax, y0, Z0 + az], [X1 + ax, y1, Z1 + az], [X1 + ax, y1 + h, Z1 + az], [X0 + ax, y0 + h, Z0 + az], [-dz, 0, dx], t0, t1);
          dort([X0 - ax, y0, Z0 - az], [X1 - ax, y1, Z1 - az], [X1 - ax, y1 + h, Z1 - az], [X0 - ax, y0 + h, Z0 - az], [dz, 0, -dx], t0, t1);
          dort([X0 + ax, y0 + h, Z0 + az], [X1 + ax, y1 + h, Z1 + az], [X1 - ax, y1 + h, Z1 - az], [X0 - ax, y0 + h, Z0 - az], [0, 1, 0], t0, t1);
        }
        for (let s = o.kule - sonK; s < u; s += o.kule) kul.push([x0 + dx * s, z0 + dz * s, Math.atan2(-dz, dx), (top + s) / T0]);
        sonK = (sonK + u) % o.kule;
        top += u;
      }
    }
    for (const [x, z, a, t] of kul) {
      const t0 = y(x, z) - 4;
      const t1 = t0 + o.h * 1.55 + 4;
      const c = Math.cos(a) * o.kr;
      const s = Math.sin(a) * o.kr;
      const k = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([p, q]) => [x + p * c + q * s, z - p * s + q * c] as const);
      for (let i = 0; i < 4; i++) {
        const [ax, az] = k[i]!;
        const [bx, bz] = k[(i + 1) % 4]!;
        const l = Math.hypot(bx - ax, bz - az);
        dort([ax, t0, az], [bx, t0, bz], [bx, t1, bz], [ax, t1, az], [(bz - az) / l, 0, (ax - bx) / l], t, t);
      }
      dort([k[0]![0], t1, k[0]![1]], [k[1]![0], t1, k[1]![1]], [k[2]![0], t1, k[2]![1]], [k[3]![0], t1, k[3]![1]], [0, 1, 0], t, t);
    }
  }
  return { ad, pos: new Float32Array(P), nor: new Float32Array(N), a: new Float32Array(A) };
}

type Cizgiler = Record<'kara_ic' | 'kara_dis' | 'blakherna' | 'deniz' | 'galata', Hat2[]> & { sur_ici: Hat2; galata_ici: Hat2 };
let cizSoz: Promise<Cizgiler> | null = null;
const cizgiler = () => {
  cizSoz ??= fetch('/tarih3d/1453/cizgiler.json').then((r) => (r.ok ? (r.json() as Promise<Cizgiler>) : Promise.reject(new Error(`çizgiler ${r.status}`))));
  cizSoz.catch(() => (cizSoz = null));
  return cizSoz;
};
const eskiHat = (k: string): Hat2 => ESKI_SURLAR.find((e) => e.key === k)!.hat.map(([a, b]) => [...toXZ(a, b)] as [number, number]);

async function surlar(): Promise<SurAg[]> {
  const y = await yer();
  const C = await cizgiler();
  const eski = (ad: string, h: number) => surKur(ad, [{ L: [eskiHat(ad)], h, w: 11, kule: 85, kr: 11 }], y);
  return [
    surKur('kara', [
      { L: C.kara_ic, h: 34, w: 13, kule: 70, kr: 13 },
      { L: C.kara_dis, h: 16, w: 9, kule: 74, kr: 9 },
    ], y),
    surKur('blakherna', [{ L: C.blakherna, h: 34, w: 13, kule: 80, kr: 13 }], y),
    surKur('deniz', [{ L: C.deniz, h: 22, w: 10, kule: 105, kr: 10 }], y),
    surKur('galata', [{ L: C.galata, h: 24, w: 10, kule: 95, kr: 11 }], y),
    eski('akropol', 26),
    eski('severus', 27),
    eski('konstantin', 29),
  ];
}

const icinde = (p: readonly (readonly [number, number])[], x: number, z: number) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i]!;
    const [e, f] = p[j]!;
    if (b > z !== f > z && x < ((e - a) * (z - b)) / (f - b) + a) c = !c;
  }
  return c;
};
const sert = (a: number, b: number) => {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const gurultu = (x: number, z: number) => {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const u = (x - i) ** 2 * (3 - 2 * (x - i));
  const v = (z - j) ** 2 * (3 - 2 * (z - j));
  return (sert(i, j) * (1 - u) + sert(i + 1, j) * u) * (1 - v) + (sert(i, j + 1) * (1 - u) + sert(i + 1, j + 1) * u) * v;
};

/** Büyük yapıların ayak izlerinde ev durmaz (bütün dönemlerinki birden: şehir dönemler arasında oynamasın). */
async function ayakIzleri() {
  const o: { x: number; z: number; c: number; s: number; k: readonly [number, number, number, number] }[] = [];
  const y = await yer();
  for (const [id, yil] of KOYLU) {
    const a = yapiKur(id, yil, y, false);
    if (a) o.push({ x: a.x, z: a.z, c: Math.cos(a.ry), s: Math.sin(a.ry), k: a.kutu });
  }
  return o;
}

/**
 * Evler ve ağaçlar (temsilî doku). Her evin semti ve sırası vardır: semtin yoğunluğu (uEv) büyüdükçe evler sırayla
 * yükselir, azaldıkça çöker. Dönem değişince yeni ağ yüklenmez.
 */
async function evler(oran: number): Promise<EvAg[]> {
  const [y, C, k2026, iz] = [await yer(), await cizgiler(), new Izgara(IC, await kiyi('k2026')), await ayakIzleri()];
  const k400 = new Izgara(IC, await kiyi('k400'));
  let t = 7;
  const rs = () => (t = (t * 16807) % 2147483647) / 2147483647;
  const kapa = (ad: string, p: [number, number][]): Hat2 => [...eskiHat(ad), ...p.map(([a, b]) => [...toXZ(a, b)] as [number, number])];
  const AK = kapa('akropol', [[41.013, 28.9905], [41.0185, 28.987]]);
  const SE = kapa('severus', [[41.003, 28.9905], [41.018, 28.992], [41.0195, 28.978]]);
  const KO = kapa('konstantin', [[40.996, 28.965], [41.002, 28.9905], [41.018, 28.992], [41.0295, 28.965]]);
  const daire = (lat: number, lon: number, r: number) => {
    const [a, b] = toXZ(lat, lon);
    return (x: number, z: number) => Math.hypot(x - a, (z - b) * 1.15) < r;
  };
  const kalk = daire(40.9852, 29.0285, 520);
  const usk = daire(41.0262, 29.0165, 620);
  const eyup = daire(41.0455, 28.9345, 520);
  const [, zPera] = toXZ(41.041, 28.98);
  const [xBog] = toXZ(41, 29.006);
  const semt = (x: number, z: number): Semt => {
    if (icinde(AK, x, z)) return 'akropol';
    if (icinde(SE, x, z)) return 'severus';
    if (icinde(C.sur_ici, x, z)) return icinde(KO, x, z) ? 'konstantin' : 'theodosius';
    if (icinde(C.galata_ici, x, z)) return 'galata';
    if (kalk(x, z)) return 'kalkhedon';
    if (usk(x, z)) return 'uskudar';
    if (eyup(x, z)) return 'eyup';
    const [xg, zg] = toXZ(41.031, 28.977);
    if (z > zPera && Math.hypot(x - xg, z - zg) < 1500 && x < xBog) return 'pera';
    const [xa, za] = toXZ(41.008, 29.03);
    if (x > xBog && Math.hypot((x - xa) * 1.2, (z - za) * 0.75) < 2300) return 'asya';
    return 'dis';
  };
  type E = { m: Matrix4; s: Semt; puan: number };
  const gruplar: Record<string, E[]> = { suric: [], yaka: [], dis: [] };
  const EK = new Vector3(0, 1, 0);
  const koy = (n: number, kutu: readonly [number, number, number, number], yalniz: 'suric' | 'yaka' | 'dis') => {
    for (let i = 0; i < n; i++) {
      const x = kutu[0] + rs() * (kutu[1] - kutu[0]);
      const z = kutu[2] + rs() * (kutu[3] - kutu[2]);
      const [r1, r2, r3, r4] = [rs(), rs(), rs(), rs()];
      if (k400.oku(x, z) < 40) continue;
      const s = semt(x, z);
      const g = s === 'dis' ? 'dis' : s === 'akropol' || s === 'severus' || s === 'konstantin' || s === 'theodosius' ? 'suric' : 'yaka';
      if (g !== yalniz) continue;
      if (iz.some((y0) => {
        const a = x - y0.x;
        const b = z - y0.z;
        const u = a * y0.c - b * y0.s;
        const v = a * y0.s + b * y0.c;
        return u > y0.k[0] && u < y0.k[1] && v > y0.k[2] && v < y0.k[3];
      })) continue;
      const d = gurultu(x / 330, z / 330) * 0.65 + gurultu(x / 120 + 9, z / 120) * 0.35;
      const a = gurultu(x / 420 + 40, z / 420) * 6.28 + (r1 - 0.5) * 0.3 + (r2 < 0.5 ? 1.57 : 0);
      const b = (g === 'dis' ? 2.3 : 1.9) + r3 * 0.7;
      gruplar[g]!.push({ m: new Matrix4().compose(new Vector3(x, y(x, z) - 1, z), new Quaternion().setFromAxisAngle(EK, a), new Vector3(13 * b, 6.5 * b * (0.8 + r4 * 0.5), 9 * b)), s, puan: -d + r4 * 0.16 });
    }
  };
  koy(Math.round(46000 * oran), [-5950, -150, -700, 5350], 'suric');
  koy(Math.round(52000 * oran), [-5300, 7200, -1400, 6400], 'yaka');
  koy(Math.round(5200 * oran), [-1500, -100, -250, 1150], 'yaka'); // surlu Galata dar ve sıkışıktı
  koy(Math.round(46000 * oran), [IC.x0 * 0.95, -IC.x0 * 0.95, IC.z0 * 0.95, -IC.z0 * 0.95], 'dis');
  const out: EvAg[] = [];
  const topla = (ad: string, tur: 'ev' | 'agac', L: E[]) => {
    // sıra: semtin içinde puana göre 0–1
    for (const s of SEMTLER) {
      const S = L.filter((e) => e.s === s).sort((p, q) => p.puan - q.puan);
      S.forEach((e, i) => (e.puan = i / S.length));
    }
    const mat = new Float32Array(L.length * 16);
    const bil = new Float32Array(L.length * 2);
    L.forEach((e, i) => {
      mat.set(e.m.elements, i * 16);
      bil[i * 2] = SEMTLER.indexOf(e.s);
      bil[i * 2 + 1] = e.puan;
    });
    out.push({ ad, tur, mat, bil });
  };
  for (const g of Object.keys(gruplar)) topla(g, 'ev', gruplar[g]!);
  // ağaçlar: bütün kara; yoğunluğu `agac` semtinin değeri
  const A: E[] = [];
  for (let i = 0; i < Math.round(42000 * oran); i++) {
    const x = IC.x0 * 0.95 + rs() * IC.w * 0.95;
    const z = IC.z0 * 0.95 + rs() * IC.h * 0.95;
    const [r1, r2] = [rs(), rs()];
    if (k400.oku(x, z) < 50 || k2026.oku(x, z) < 50) continue;
    const d = gurultu(x / 520 + 3, z / 520) * 0.7 + gurultu(x / 150, z / 150 + 5) * 0.3;
    if (d < 0.42) continue;
    const b = 1.9 + r1 * 1.3;
    A.push({ m: new Matrix4().compose(new Vector3(x, y(x, z) - 1, z), new Quaternion(), new Vector3(6 * b, 15 * b, 6 * b)), s: 'agac', puan: -d + r2 * 0.3 });
  }
  topla('agac', 'agac', A);
  return out;
}

/** geo.json ve surların izleri araziye serilir: ekranda sabit kalınlıkta şerit, ordu hatlarında ok ucu. */
async function hatlar(): Promise<HatAg[]> {
  const y = await yer();
  const r = await fetch('/tarih/geo.json');
  if (!r.ok) throw new Error(`geo.json ${r.status}`);
  const g = (await r.json()) as { layers: Record<string, { d?: string; items?: { d: string }[] }> };
  const N = 2 ** WORLD.z * 256;
  const cevir = (d: string): Hat2[] =>
    d
      .split('M')
      .filter(Boolean)
      .map((p) =>
        p
          .trim()
          .split(/\s+/)
          .map((q) => {
            const [a, b] = q.replace('L', '').split(',').map(Number) as [number, number];
            const lon = ((a + WORLD.x0) / N) * 360 - 180;
            const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (b + WORLD.y0)) / N))) * 180) / Math.PI;
            return [...toXZ(lat, lon)] as [number, number];
          }),
      );
  const kur = (ad: string, L: Hat2[], ok: boolean): HatAg => {
    const P: number[] = [];
    const Y: number[] = [];
    const O: number[] = [];
    const A: number[] = [];
    const T0 = L.reduce((s, l) => s + l.reduce((q, p, i) => (i ? q + Math.hypot(p[0] - l[i - 1]![0], p[1] - l[i - 1]![1]) : 0), 0), 0);
    let top = 0;
    const nok = (p: readonly number[], d: readonly number[], o: readonly [number, number], a: number) => {
      P.push(p[0]!, p[1]!, p[2]!);
      Y.push(d[0]!, 0, d[1]!);
      O.push(o[0], o[1]);
      A.push(a);
    };
    for (const l of L)
      for (let i = 1; i < l.length; i++) {
        const [x0, z0] = l[i - 1]!;
        const [x1, z1] = l[i]!;
        const u = Math.hypot(x1 - x0, z1 - z0);
        if (u < 0.2) continue;
        const d = [(x1 - x0) / u, (z1 - z0) / u];
        const n = Math.max(1, Math.ceil(u / 70));
        for (let k = 0; k < n; k++) {
          const nokta = (s: number) => {
            const x = x0 + d[0]! * s;
            const z = z0 + d[1]! * s;
            return [x, y(x, z) + 12, z];
          };
          const [s0, s1] = [(u * k) / n, (u * (k + 1)) / n];
          const [p, q] = [nokta(s0), nokta(s1)];
          const [a, b] = [(top + s0) / T0, (top + s1) / T0];
          const E = [[p, -0.5, a], [q, -0.5, b], [q, 0.5, b], [p, -0.5, a], [q, 0.5, b], [p, 0.5, a]] as [number[], number, number][];
          for (const [v, o, t] of E) nok(v, d, [o, 0], t);
          if (ok && i === l.length - 1 && k === n - 1) for (const o of [[-2.1, -0.5], [0, 4.6], [2.1, -0.5]] as const) nok(q, d, o, 1);
        }
        top += u;
      }
    return { ad, pos: new Float32Array(P), yon: new Float32Array(Y), o: new Float32Array(O), a: new Float32Array(A), uz: T0 };
  };
  const out: HatAg[] = [];
  for (const k of ['lykos', 'yollar', 'zincir', 'herodot', 'galatakoprusu', 'tunel']) {
    const d = g.layers[k]?.d;
    if (d) out.push(kur(k, cevir(d), false));
  }
  g.layers.ordular?.items?.forEach((it, i) => out.push(kur(`ordular${i}`, cevir(it.d), true)));
  const { ISGAL_BOLGELERI } = await import('@/lib/tarih3d/belgesel');
  for (const b of ISGAL_BOLGELERI) {
    const h = b.hat.map(([a, c]) => [...toXZ(a, c)] as [number, number]);
    out.push(kur(`bolge-${b.key}`, [[...h, h[0]!]], false));
  }
  return out;
}

/** Asma köprü (şematik): iki kule, tabliye, ana halat; yapılar gibi büyütülmüş. */
function asmaKopru(boy: number): BufferGeometry {
  const P: BufferGeometry[] = [place(box(boy, 7, 46, M.mermer), 0, 92, 0)];
  const k = boy * 0.34;
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) P.push(place(box(20, 236, 11, M.bronz), s * k, 0, t * 22));
    for (const h of [70, 150, 222]) P.push(place(box(17, 9, 44, M.bronz), s * k, h, 0));
  }
  const n = 22;
  const yh = (x: number) => (Math.abs(x) <= k ? 108 + 122 * (x / k) ** 2 : 230 - ((Math.abs(x) - k) / (boy / 2 - k)) * 138);
  for (const t of [-1, 1])
    for (let i = 0; i < n; i++) {
      const x0 = -boy / 2 + (boy * i) / n;
      const x1 = x0 + boy / n;
      const g = box(Math.hypot(x1 - x0, yh(x1) - yh(x0)) + 3, 5, 5, M.yelken);
      g.rotateZ(Math.atan2(yh(x1) - yh(x0), x1 - x0));
      P.push(place(g, (x0 + x1) / 2, (yh(x0) + yh(x1)) / 2, t * 22));
      if (Math.abs(x0) < k) P.push(place(box(2.4, yh(x0) - 96, 2.4, M.yelken), x0, 96, t * 22));
    }
  return merge(P);
}
/** Üç boğaz köprüsünün uçları (geo.json `kopruler`). */
const KOPRU: Record<string, readonly [readonly [number, number], readonly [number, number]]> = {
  'kopru-bogazici': [[41.04947, 29.0325], [41.04101, 29.03636]],
  'kopru-fsm': [[41.09063, 29.05695], [41.09182, 29.06588]],
  'kopru-yss': [[41.20556, 29.10466], [41.19969, 29.11817]],
};

function yapiKur(id: string, yil: number, y: (x: number, z: number) => number, kenarli = true): YapiAg | null {
  let g: BufferGeometry | null;
  let x: number;
  let z: number;
  let ry: number;
  let olcek = OLCEK[id] ?? ([2.4, 2.4] as const);
  const k = KOPRU[id];
  if (k) {
    const [a, b] = [toXZ(...k[0]), toXZ(...k[1])];
    g = asmaKopru(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.12);
    [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    olcek = [1, 1.25];
  } else {
    const t = YAPILAR.find((a) => a.id === id);
    const i = t ? halAt(t, yil) : -1;
    if (!t || i < 0) return null;
    g = halKutlesi(t, i, kenarli ? 'yakin' : 'uzak');
    if (!g) return null;
    [x, z] = toXZ(t.lat, t.lon);
    ry = ryForBearing(t.bearing);
  }
  g.computeBoundingBox();
  const bb = g.boundingBox!;
  const [o] = olcek;
  const nor = g.attributes.normal!.array as Float32Array;
  const pos = g.attributes.position!.array as Float32Array;
  const kenar = kenarli ? (new EdgesGeometry(g, 28).attributes.position!.array as Float32Array) : new Float32Array();
  return {
    pos,
    nor,
    mat: g.attributes.mat!.array as Float32Array,
    ind: g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: pos.length / 3 }, (_, i) => i),
    kenar,
    x,
    y: k ? 0 : y(x, z) - 2,
    z,
    ry,
    olcek,
    tepe: bb.max.y,
    kutu: [bb.min.x * o - 34, bb.max.x * o + 34, bb.min.z * o - 34, bb.max.z * o + 34],
  };
}

export interface Sonuc {
  arazi: { H: Uint16Array; S: Uint16Array; DH: Uint16Array; DK: Uint16Array };
  kiyi: Uint16Array;
  zemin: { pos: Float32Array; ind: Uint32Array };
  sur: SurAg[];
  ev: EvAg[];
  hat: HatAg[];
  yapi: YapiAg | null;
}
/** Verilen işi yapar. Dönen diziler kopyadır: işçi kendi verisini saklar. */
export async function yap<K extends Is['tur']>(is: Extract<Is, { tur: K }>): Promise<Sonuc[K]> {
  const i = is as Is;
  const o = await (async (): Promise<Sonuc[Is['tur']]> => {
    switch (i.tur) {
      case 'arazi': {
        const [{ H, DH, DK }, S] = await Promise.all([arazi(), kiyi(i.kiyi)]);
        return { H: H.d.slice(), S: S.slice(), DH: DH.d.slice(), DK: DK.slice() };
      }
      case 'kiyi':
        return (await kiyi(i.kiyi)).slice();
      case 'zemin':
        return zemin(i.adim);
      case 'sur':
        return surlar();
      case 'ev':
        return evler(i.oran);
      case 'hat':
        return hatlar();
      case 'yapi':
        return yapiKur(i.id, i.yil, await yer());
    }
  })();
  return o as Sonuc[K];
}
export { kiyiOf };
