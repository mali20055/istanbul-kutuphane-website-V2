// Zaman şehri üreticisi (Faz 7, K-68): bütün dönemlerin evleri, surları ve simge yapıları tek seferde; her şeye yapım ve
// yıkım yılı verilir, motor yalnız yılı değiştirir. Saf hesap (DOM yok): Web Worker'da çalışır (zaman.worker.ts),
// işçi açılamazsa ana iş parçacığında. Aynı girdi, aynı şehir.
//
// Evler: her evrenin dokusu (doku.ts) ayrı tohumla kurulur; ev evrenin o yerdeki geçiş anında yükselir, sıradaki
// evrenin geçiş anında çöker (zaman.ts). Yangın bandındaki ev yangında çöker, bant yeniden kurulur. Simge yapının
// alanındaki evler yapı kurulurken yıkılır (Topkapı'nın yerindeki akropol evleri gibi), yapı ayaktayken o alana ev
// girmez.
import type { BufferGeometry } from 'three';
import { Heightfield, rng, toXZ } from './geo';
import { Acc, CokgenMaske, INST_STRIDE, SeritMaske, baseY, buildKit, renkle, ribbon, walls, type Lines, type WallSpec } from './uret';
import { EVRELER, yerlesim, type Izler } from './yerlesim';
import { dokuUret, type DokuBolge } from './doku';
import { KONUT_TURLERI, type KonutTuru } from './konut';
import { YAPILAR, halKarti, halKutlesi } from './haller';
import { lookOf, type Look } from './kanit';
import type { BugunAlan } from './bugun';
import { ayrintiyla, ryForBearing } from './kit';
import { LANDMARKS, SAHNE_1453 } from './sahne1453';
import { SUR_YILLARI, type Halka } from './katmanlar';
import {
  EK_YAPILAR,
  EMILME,
  IZLER,
  KONSTANTIN_SURU,
  ESKI_SURLAR,
  SIRALAR,
  SONSUZ,
  YANGINLAR,
  ZAMAN_SON,
  bantta,
  gecisAni,
  tohumOf,
  zamanGurultu,
  type Evre,
  type Sinir,
} from './zaman';

export type ZamanGirdi = {
  izler?: Izler;
  heights: Float32Array;
  w: number;
  h: number;
  lines: Lines;
  /** Ev yoğunluğu (kalite seviyesi): 0,4–1. */
  density: number;
  /** Kıyı parçaları (kiyilar.json): yıla göre su ya da kara olduklarından evler buraya kurulmaz. */
  kiyi: { id: string; halkalar: Halka[] }[];
};

export type GeoArrays = { position: Float32Array; normal: Float32Array; color: Float32Array; index: Uint32Array | null };

/**
 * Bir kuşağın (yapım yılı yakın evreler ve yangın sonrası kuruluşlar) tek stildeki evleri; yapım yılına göre sıralı.
 * Kuşaklar çizim çağrısını azaltır: bir yılda en çok iki üç kuşak ayakta.
 */
export type ZamanEvGrubu = {
  kusak: number;
  tur: KonutTuru;
  /** Grubun kartları (`evre:<id>`, `yangin:<id>`) ve her evin kartının sırası. */
  kartlar: string[];
  kart: Uint8Array;
  /** [x, y, z, ry, sx, sy, sz, ton] × n (uret.ts INST_STRIDE). */
  dizi: Float32Array;
  /** [yapım, yıkım] × n. */
  yillar: Float32Array;
  /** En erken yapım, en geç yıkım. */
  ilk: number;
  son: number;
};

export type ZamanSur = { key: string; from: number; to: number; geo: GeoArrays; zemin: Float32Array };

export type ZamanYapi = {
  /** Seçim kimliği: `yapi:<id>` ya da `ek:<id>`. */
  id: string;
  hal: number;
  look: Look;
  geo: GeoArrays;
  x: number;
  y: number;
  z: number;
  ry: number;
  from: number;
  to: number;
  /** Yapının ilk hâli (yükselerek gelir) / son hâli ve sonra yapı yok (çökerek gider). */
  ilk: boolean;
  son: boolean;
  /** Temel eteğinin inişi (m; 0: etek yok): yakın plan kütlesi aynı eteği alır (Faz 18, yakinPlan.ts). */
  dusus: number;
};

export type ZamanIz = { id: string; geo: GeoArrays; x: number; y: number; z: number; ry: number; from: number; to: number };

export type ZamanCikti = {
  evler: ZamanEvGrubu[];
  surlar: ZamanSur[];
  yapilar: ZamanYapi[];
  izler: ZamanIz[];
  stats: Record<string, number>;
  /** Bugün ayakta olan simge yapıların alanları: bugünkü OSM binaları buraya çizilmez (bugun.ts, Faz 13). */
  bugunAlanlar: BugunAlan[];
};

/**
 * Yamaçtaki büyük yapının oturduğu en alçak yer: kütlenin taban dikdörtgeninde (yerel eksenler, `ry` döndürülmüş)
 * 5 × 5 noktada arazi. Deniz düzeyinin altına inmez.
 */
function tabanEnAz(hf: Heightfield, x: number, z: number, ry: number, b: { min: { x: number; z: number }; max: { x: number; z: number } }): number {
  const c = Math.cos(ry);
  const s = Math.sin(ry);
  let m = Infinity;
  for (let i = 0; i <= 4; i++)
    for (let j = 0; j <= 4; j++) {
      const lx = b.min.x + ((b.max.x - b.min.x) * i) / 4;
      const lz = b.min.z + ((b.max.z - b.min.z) * j) / 4;
      m = Math.min(m, hf.at(x + lx * c + lz * s, z - lx * s + lz * c));
    }
  return Math.max(m, 0);
}

/**
 * Temel eteği: yapı merkezdeki yere oturur; yamaçta alçak kenarı havada kalmasın diye yerdeki (y ≈ 0) köşeler arazinin
 * en alçak yerine kadar iner (en çok 40 m; kütleler zaten y = 0'dan başlar, Faz 12 silüetinde 3 kat yükseklikte
 * havada duran sur ve köşkler görünüyordu).
 */
export function etek(g: BufferGeometry, dusus: number, by: number) {
  const d = Math.min(40, dusus);
  if (!(d > 0.5) || !(by > 0)) return;
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i)) < 0.05) p.setY(i, -d - 0.5);
  p.needsUpdate = true;
}

// ---------------------------------------------------------------- yardımcılar

export function diziler(g: BufferGeometry): GeoArrays {
  if (!g.attributes.normal) g.computeVertexNormals();
  return {
    position: new Float32Array(g.attributes.position.array),
    normal: new Float32Array(g.attributes.normal.array),
    color: new Float32Array(g.attributes.color.array),
    index: g.index ? new Uint32Array(g.index.array) : null,
  };
}

function accDizi(a: Acc): GeoArrays {
  const m = a.out();
  return { position: m.position, normal: m.normal, color: m.color, index: null };
}

/**
 * Kıyı parçalarının içi, 10 m'lik ızgarada: her halka tarama satırlarıyla çizilir, parçanın halkaları birbirini
 * çift-tek kuralıyla deler (halkalardaMi ile aynı), parçalar birleşir. Sorgu O(1).
 */
export class KiyiMaske {
  /** Hücre anahtarı → parçanın sırası (parçalar örtüşürse sonraki). */
  private s = new Map<number, number>();
  constructor(
    parcalar: { halkalar: Halka[] }[],
    private cell = 10,
  ) {
    const c = cell;
    parcalar.forEach((p, pi) => {
      let [x0, z0, x1, z1] = [Infinity, Infinity, -Infinity, -Infinity];
      for (const h of p.halkalar)
        for (const [x, z] of h) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          z0 = Math.min(z0, z);
          z1 = Math.max(z1, z);
        }
      if (!Number.isFinite(x0)) return;
      const i0 = Math.floor(x0 / c);
      const j0 = Math.floor(z0 / c);
      const nx = Math.floor(x1 / c) - i0 + 1;
      const nz = Math.floor(z1 / c) - j0 + 1;
      const m = new Uint8Array(nx * nz);
      const kes: number[] = [];
      for (const h of p.halkalar)
        for (let j = 0; j < nz; j++) {
          const z = (j0 + j + 0.5) * c;
          kes.length = 0;
          for (let a = 0, b = h.length - 1; a < h.length; b = a++) {
            const [xa, za] = h[a];
            const [xb, zb] = h[b];
            if (za > z !== zb > z) kes.push(xa + ((z - za) / (zb - za)) * (xb - xa));
          }
          kes.sort((u, v) => u - v);
          for (let k = 0; k + 1 < kes.length; k += 2) {
            // hücre merkezi (i + 0.5)·c, kesişimlerin arasında
            const ia = Math.max(0, Math.ceil(kes[k] / c - 0.5) - i0);
            const ib = Math.min(nx - 1, Math.floor(kes[k + 1] / c - 0.5) - i0);
            for (let i = ia; i <= ib; i++) m[j * nx + i] ^= 1;
          }
        }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (m[j * nx + i]) this.s.set(this.key(i0 + i, j0 + j), pi);
    });
  }
  private key(i: number, j: number) {
    return ((i & 0x7fff) << 15) | (j & 0x7fff);
  }
  /** Hücre merkezi parçanın içinde mi (test ve denetim için). */
  hucre(x: number, z: number): boolean {
    return this.s.has(this.key(Math.floor(x / this.cell), Math.floor(z / this.cell)));
  }
  /** Noktanın bulunduğu parçanın sırası; parça yoksa −1 (motor: arazi köşelerini parçaya bağlamak için). */
  parca(x: number, z: number): number {
    return this.s.get(this.key(Math.floor(x / this.cell), Math.floor(z / this.cell))) ?? -1;
  }
  var(x: number, z: number): boolean {
    // ev kıyıya taşmasın: hücre ve dört komşusu
    const i = Math.floor(x / this.cell);
    const j = Math.floor(z / this.cell);
    return this.s.has(this.key(i, j)) || this.s.has(this.key(i + 1, j)) || this.s.has(this.key(i - 1, j)) || this.s.has(this.key(i, j + 1)) || this.s.has(this.key(i, j - 1));
  }
}

/** Kuşak sınırları (evrenin ya da yangının yılı): aynı kuşağın evleri aşağı yukarı birlikte yaşar. */
export const KUSAKLAR = [-Infinity, 0, 600, 1000, 1300, 1500, 1650, 1800, 1900] as const;

export function kusakOf(yil: number): number {
  let k = 0;
  for (let i = 0; i < KUSAKLAR.length; i++) if (yil >= KUSAKLAR[i]) k = i;
  return k;
}

/** Mahalle merkezleri arası (m). */
export const MAHALLE = 300;

/**
 * Evrenin büyük bölgesini eşit aralıklı mahallelere böler: doku her bölgeyi merkezden dışa doldurduğundan, büyük
 * bölge az evle yalnız ortasında dolu kalır. Mahalleler bölgeye yayılır, ev sayısı merkezden uzaklaştıkça azalır;
 * aralar bahçe ve bostan.
 */
export function mahallelere(
  b: { x: number; z: number; r: number; n: number; aci: number; dusus: number },
  icinde: (x: number, z: number) => boolean,
  uygun: (x: number, z: number) => boolean,
  tohum: number,
  karisim: DokuBolge['karisim'],
  seyreklik: number,
): DokuBolge[] {
  if (b.n < 1) return [];
  const R = rng(tohum);
  const yer: { x: number; z: number; w: number }[] = [];
  const k = Math.ceil(b.r / MAHALLE) + 1;
  for (let j = -k; j <= k; j++)
    for (let i = -k; i <= k; i++) {
      const x = b.x + (i + (j & 1) * 0.5) * MAHALLE + (R() - 0.5) * MAHALLE * 0.4;
      const z = b.z + j * MAHALLE * 0.866 + (R() - 0.5) * MAHALLE * 0.4;
      const d = Math.hypot(x - b.x, z - b.z) / b.r;
      if (d > 1 || !icinde(x, z) || !uygun(x, z)) continue;
      yer.push({ x, z, w: Math.max(0.1, 1 - 0.8 * b.dusus * d * d) });
    }
  if (!yer.length) return [{ x: b.x, z: b.z, r: b.r, n: b.n, aci: b.aci, karisim, dusus: b.dusus, icinde, seyreklik }];
  const W = yer.reduce((a, m) => a + m.w, 0);
  const out: DokuBolge[] = [];
  for (const m of yer) {
    const n = Math.round((b.n * m.w) / W);
    if (n >= 1) out.push({ x: m.x, z: m.z, r: MAHALLE * 0.62, n, aci: b.aci + (R() - 0.5) * 50, karisim, dusus: 0.9, icinde, seyreklik });
  }
  return out;
}

/** Simge yapının alanı (döndürülmüş dikdörtgen) ve ayakta olduğu yıllar. */
type Alan = { cx: number; cz: number; ry: number; lx: number; lz: number; hx: number; hz: number; from: number; to: number };

function alanda(a: Alan, x: number, z: number): boolean {
  const dx = x - a.cx;
  const dz = z - a.cz;
  const c = Math.cos(a.ry);
  const s = Math.sin(a.ry);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx - a.lx) <= a.hx && Math.abs(lz - a.lz) <= a.hz;
}

const SURLAR: Record<string, WallSpec> = {
  kara_ic: { h: 12, t: 5, side: -1, every: 58, towerR: 7, towerH: 18, sides: 4 },
  kara_dis: { h: 8.5, t: 2.2, side: -1, every: 58, towerR: 4.5, towerH: 11, sides: 4 },
  blakherna: { h: 14, t: 5, side: -1, every: 45, towerR: 8, towerH: 20, sides: 8 },
  deniz: { h: 10, t: 4, side: 1, every: 95, towerR: 5, towerH: 15, sides: 4, step: 22 },
  galata: { h: 10, t: 3.5, side: 1, every: 70, towerR: 4.5, towerH: 14, sides: 4 },
};

// ---------------------------------------------------------------- üretici

export function zamanUret(input: ZamanGirdi): ZamanCikti {
  const t0 = performance.now();
  const hf = new Heightfield(input.w, input.h, input.heights);
  const L = input.lines;
  const st: Record<string, number> = {};

  // --- surlar: hat başına ayrı ağ (yıllarına göre görünür); hendek dış surla gelir
  const surlar: ZamanSur[] = [];
  for (const key of Object.keys(SURLAR)) {
    const acc = new Acc();
    walls(acc, hf, L[key as keyof Lines] as number[][][], SURLAR[key], 1);
    if (key === 'kara_dis') ribbon(acc, hf, L.hendek, 16, 1);
    const geo = accDizi(acc);
    const zemin = new Float32Array(geo.position.length / 3);
    for (let i = 0; i < zemin.length; i++) zemin[i] = Math.max(hf.at(geo.position[i * 3], geo.position[i * 3 + 2]), 0.5) - 0.6;
    const y = SUR_YILLARI[key];
    surlar.push({ key, from: y[0], to: y[1] ?? SONSUZ, geo, zemin });
  }
  // bugün izi olmayan eski surlar (Faz 11): akropol, Severus, Konstantin; hat araştırmanın tarifinden (şematik)
  for (const e of ESKI_SURLAR) {
    const acc = new Acc();
    const hat = [e.hat.map(([la, lo]) => [...toXZ(la, lo)])];
    walls(acc, hf, hat, { h: e.h, t: e.t, side: 1, every: e.every, towerR: 4, towerH: e.h + 4, sides: 4 }, 1);
    const geo = accDizi(acc);
    const zemin = new Float32Array(geo.position.length / 3);
    for (let i = 0; i < zemin.length; i++) zemin[i] = Math.max(hf.at(geo.position[i * 3], geo.position[i * 3 + 2]), 0.5) - 0.6;
    surlar.push({ key: e.key, from: e.from, to: e.to, geo, zemin });
  }

  // --- simge yapılar: hâl başına uzak ayrıntılı kütle (yerel eksenlerde; motor yerine koyar)
  const yapilar: ZamanYapi[] = [];
  const alanlar: Alan[] = [];
  const ALANSIZ = new Set(['galatakoprusu', 'kizkulesi', 'ataturkkoprusu', 'halicmetro', 'bogazicikoprusu', 'fsmkoprusu']); // suda (köprüler kıyıdan kıyıya)
  for (const y of YAPILAR) {
    const [x, z] = toXZ(y.lat, y.lon);
    const r = y.id === 'hipodrom' ? 60 : y.id === 'ayasofya' ? 30 : 10;
    const by = baseY(hf, x, z, r);
    const ry = ryForBearing(y.bearing);
    let [bx0, bz0, bx1, bz1] = [Infinity, Infinity, -Infinity, -Infinity];
    let ilkYil = Infinity;
    let sonYil = -Infinity;
    y.haller.forEach((h, i) => {
      const g = halKutlesi(y, i, 'uzak');
      if (!g) return;
      const look = lookOf(halKarti(y, i));
      renkle(g, look);
      g.computeBoundingBox();
      const b = g.boundingBox!;
      const dusus = ALANSIZ.has(y.id) ? 0 : by - tabanEnAz(hf, x, z, ry, b);
      etek(g, dusus, by);
      bx0 = Math.min(bx0, b.min.x);
      bz0 = Math.min(bz0, b.min.z);
      bx1 = Math.max(bx1, b.max.x);
      bz1 = Math.max(bz1, b.max.z);
      const next = y.haller[i + 1];
      const sonHal = !next || !next.uret;
      const to = next ? next.yil - 1 : (y.son ?? SONSUZ);
      ilkYil = Math.min(ilkYil, h.yil);
      sonYil = Math.max(sonYil, to);
      yapilar.push({ id: `yapi:${y.id}`, hal: i, look, geo: diziler(g), x, y: by, z, ry, from: h.yil, to, ilk: i === 0 || !y.haller[i - 1].uret, son: sonHal && to < SONSUZ, dusus });
      g.dispose();
    });
    if (!ALANSIZ.has(y.id) && Number.isFinite(bx0))
      alanlar.push({ cx: x, cz: z, ry, lx: (bx0 + bx1) / 2, lz: (bz0 + bz1) / 2, hx: (bx1 - bx0) / 2 + 6, hz: (bz1 - bz0) / 2 + 6, from: ilkYil, to: sonYil });
  }
  for (const e of EK_YAPILAR) {
    const lm = LANDMARKS.find((l) => l.id === e.id);
    const c = SAHNE_1453.cards[e.id];
    if (!lm || !c) continue;
    const [x, z] = toXZ(lm.lat, lm.lon);
    const look = lookOf(c);
    const g = renkle(ayrintiyla('uzak', () => buildKit(lm.kit, lm.args)), look);
    const ry = ryForBearing(lm.bearing);
    yapilar.push({ id: `ek:${e.id}`, hal: 0, look, geo: diziler(g), x, y: baseY(hf, x, z, 10), z, ry, from: c.period.from, to: SONSUZ, ilk: true, son: false, dusus: 0 });
    g.dispose();
    alanlar.push({ cx: x, cz: z, ry: 0, lx: 0, lz: 0, hx: lm.clear, hz: lm.clear, from: c.period.from, to: SONSUZ });
  }
  st.yapi_hal = yapilar.length;

  // --- kayıp yapıların izi
  const izler: ZamanIz[] = [];
  for (const iz of IZLER) {
    const y = YAPILAR.find((q) => q.id === iz.yapi);
    const g = y && halKutlesi(y, iz.hal, 'uzak');
    if (!y || !g) continue;
    renkle(g, 'hayalet');
    const [x, z] = toXZ(y.lat, y.lon);
    izler.push({ id: `iz:${iz.id}`, geo: diziler(g), x, y: baseY(hf, x, z, 10), z, ry: ryForBearing(y.bearing), from: iz.from, to: iz.to });
    g.dispose();
  }

  // --- evler
  const t1 = performance.now();
  const surIci = new CokgenMaske(L.sur_ici, 4);
  const galataIci = new CokgenMaske(L.galata_ici, 4);
  const kiyi = new KiyiMaske(input.kiyi);
  const yasak = new SeritMaske(6);
  yasak.ciz(L.deniz, 12);
  yasak.ciz(L.kara_ic, 20);
  yasak.ciz(L.kara_dis, 10);
  yasak.ciz(L.galata, 8);
  for (const e of ESKI_SURLAR) yasak.ciz([e.hat.map(([la, lo]) => [...toXZ(la, lo)])], 6);
  const okLand = (x: number, z: number) => hf.at(x, z) > 1.6 && hf.slope(x, z) < 0.32;
  const uygun = (x: number, z: number) => !yasak.var(x, z) && okLand(x, z) && !kiyi.var(x, z);
  const taban = (x: number, z: number, r: number) => baseY(hf, x, z, r);
  const kSur = KONSTANTIN_SURU.map(([la, lo]) => toXZ(la, lo));
  /** Konstantin surunun doğusu: çizginin o z'deki x'inden büyük. */
  const konstantinDogusu = (x: number, z: number) => {
    for (let i = 0; i + 1 < kSur.length; i++) {
      const [ax, az] = kSur[i];
      const [bx, bz] = kSur[i + 1];
      if ((z - az) * (z - bz) <= 0) return x > ax + ((z - az) / (bz - az || 1)) * (bx - ax);
    }
    return z < kSur[0][1] ? true : x > kSur[kSur.length - 1][0];
  };
  const sinirFn: Record<Sinir, (x: number, z: number) => boolean> = {
    sur_ici: (x, z) => surIci.icinde(x, z),
    galata_ici: (x, z) => galataIci.icinde(x, z),
    konstantin: (x, z) => surIci.icinde(x, z) && konstantinDogusu(x, z),
    sur_disi: (x, z) => !surIci.icinde(x, z) && !galataIci.icinde(x, z),
    daire: (x, z) => !surIci.icinde(x, z),
  };
  const dens = input.density;

  type Ev = { tur: KonutTuru; d: Float32Array; o: number; from: number; to: number; kart?: number };
  const gruplar = new Map<string, { kusak: number; tur: KonutTuru; kartlar: string[]; evler: Ev[] }>();
  /** Evi kuşağının grubuna ekle; `kart` evrenin ya da yangının kartı, `yil` kuşağı belirler. */
  const ekle = (kart: string, yil: number, ev: Ev) => {
    const kusak = kusakOf(yil);
    const k = `${kusak}|${ev.tur}`;
    let g = gruplar.get(k);
    if (!g) gruplar.set(k, (g = { kusak, tur: ev.tur, kartlar: [], evler: [] }));
    let i = g.kartlar.indexOf(kart);
    if (i < 0) i = g.kartlar.push(kart) - 1;
    ev.kart = i;
    g.evler.push(ev);
  };
  const R = rng(1453);
  let toplam = 0;
  let yanan = 0;
  let dusen = 0;

  /** Simge yapı alanları: yapı kurulurken eski evler yıkılır, yapı ayaktayken yeni ev girmez. */
  const alanUygula = (x: number, z: number, from: number, to: number): number | null => {
    for (const a of alanlar) {
      if (!alanda(a, x, z)) continue;
      if (from >= a.from && from <= a.to) return null;
      if (from < a.from && to > a.from) to = a.from - 0.5 - R() * 2;
    }
    return to;
  };

  for (const s of SIRALAR) {
    const ev = s.evreler;
    const gurultu = ev.map((e) => zamanGurultu(tohumOf(e.id)));
    const kaynakXZ = ev.map((e) => (e.kaynak ? toXZ(e.kaynak.lat, e.kaynak.lon) : undefined));
    const T = (k: number, x: number, z: number) => gecisAni(ev[k], x, z, gurultu[k], kaynakXZ[k]);
    const yanginlar = YANGINLAR.filter((f) => f.sira === s.id).map((f) => ({ f, m: toXZ(f.lat, f.lon) as [number, number], yanan: 0 }));
    const yak = (x: number, z: number, from: number, to: number, haric?: string): number | null => {
      for (const y of yanginlar) {
        if (y.f.id === haric || !bantta(y.f, y.m, x, z)) continue;
        if (from < y.f.yil && y.f.yil < to) {
          to = y.f.yil + R() * 0.6;
          if (!haric) y.yanan++;
        } else if (!haric && y.f.yil <= from && from <= y.f.yil + EMILME) return null;
      }
      return to;
    };

    ev.forEach((e: Evre, k) => {
      const no = EVRELER[e.id];
      const iz = no && input.izler?.[no];
      const alanlar = e.bolgeler.map(b => {
        const [x, z] = toXZ(b.lat, b.lon);
        return { x, z, r: b.r, n: Math.round(b.n * dens), aci: b.aci, dusus: b.dusus ?? 0.7, sinir: sinirFn[b.sinir] };
      });
      const ornek = iz ? yerlesim(
        iz, no,
        (x, z) => alanlar.some(b => (x - b.x) ** 2 + (z - b.z) ** 2 <= b.r ** 2 && b.sinir(x, z)) && uygun(x, z),
        taban, alanlar.reduce((n, b) => n + b.n, 0), s.id === 'galata',
      ) : null;
      if (ornek) st['v12_' + e.id] = ornek.sayi;
      const doku = ornek ?? dokuUret({
        tohum: tohumOf(e.id), uygun, taban, sokak: 4,
        bolgeler: alanlar.flatMap(({ sinir, ...bolge }, bi) =>
          mahallelere(bolge, sinir, uygun, tohumOf(`${e.id}#${bi}`), e.karisim, e.seyreklik)),
      });
      for (const [tur, d] of Object.entries(doku.evler) as [KonutTuru, Float32Array][])
        for (let o = 0; o < d.length; o += INST_STRIDE) {
          const x = d[o];
          const z = d[o + 2];
          const from = T(k, x, z);
          let to: number | null = k + 1 < ev.length ? T(k + 1, x, z) : SONSUZ;
          to = yak(x, z, from, to);
          if (to !== null) to = alanUygula(x, z, from, to);
          if (to === null || to - from < 2) {
            dusen++;
            continue;
          }
          ekle(`evre:${e.id}`, e.yil, { tur, d, o, from, to });
          toplam++;
        }
    });

    // yangından sonra yeniden kuruluş: yanan evlerin `yeniden` kadarı, yangının karışımıyla
    for (const y of yanginlar) {
      yanan += y.yanan;
      const n = Math.round(y.yanan * y.f.yeniden);
      if (n < 1) continue;
      const icinde = (x: number, z: number) => bantta(y.f, y.m, x, z) && (s.id !== 'yarimada' || surIci.icinde(x, z));
      const doku = dokuUret({
        tohum: tohumOf(y.f.id),
        bolgeler: mahallelere({ x: y.m[0], z: y.m[1], r: Math.max(y.f.rx, y.f.rz), n, aci: 25, dusus: 0 }, icinde, uygun, tohumOf(`${y.f.id}#m`), y.f.karisim, y.f.yeniden < 0.5 ? 0.6 : 0.1),
        uygun,
        taban,
        sokak: 4,
      });
      for (const [tur, d] of Object.entries(doku.evler) as [KonutTuru, Float32Array][])
        for (let o = 0; o < d.length; o += INST_STRIDE) {
          const x = d[o];
          const z = d[o + 2];
          const from = y.f.yil + 1 + R() * 11;
          let to: number | null = SONSUZ;
          for (let m = 0; m < ev.length; m++) {
            const t = T(m, x, z);
            if (t > y.f.yil + EMILME) {
              to = t;
              break;
            }
          }
          to = yak(x, z, from, to, y.f.id);
          if (to !== null) to = alanUygula(x, z, from, to);
          if (to === null || to - from < 2) continue;
          ekle(`yangin:${y.f.id}`, y.f.yil, { tur, d, o, from, to });
          toplam++;
        }
      st[`yeniden_${y.f.id}`] = doku.sayi;
    }
  }

  // gruplar: yapım yılına göre sırala, düz dizilere yaz
  const evler: ZamanEvGrubu[] = [];
  const turSira = Object.fromEntries(KONUT_TURLERI.map((t, i) => [t, i])) as Record<KonutTuru, number>;
  for (const g of [...gruplar.values()].sort((a, b) => a.kusak - b.kusak || turSira[a.tur] - turSira[b.tur])) {
    g.evler.sort((a, b) => a.from - b.from);
    const n = g.evler.length;
    const dizi = new Float32Array(n * INST_STRIDE);
    const yillar = new Float32Array(n * 2);
    const kart = new Uint8Array(n);
    let son = -Infinity;
    g.evler.forEach((e, i) => {
      dizi.set(e.d.subarray(e.o, e.o + INST_STRIDE), i * INST_STRIDE);
      yillar[i * 2] = e.from;
      yillar[i * 2 + 1] = e.to;
      kart[i] = e.kart ?? 0;
      son = Math.max(son, e.to);
    });
    evler.push({ kusak: g.kusak, tur: g.tur, kartlar: g.kartlar, kart, dizi, yillar, ilk: yillar[0], son });
  }
  st.evler = toplam;
  st.yanan = yanan;
  st.dusen = dusen;
  st.ev_grubu = evler.length;
  st.ev_ms = Math.round(performance.now() - t1);
  st.ms = Math.round(performance.now() - t0);
  const bugunAlanlar: BugunAlan[] = alanlar.filter((a) => a.to >= ZAMAN_SON).map(({ cx, cz, ry, lx, lz, hx, hz }) => ({ cx, cz, ry, lx, lz, hx, hz }));
  return { evler, surlar, yapilar, izler, stats: st, bugunAlanlar };
}

/** Aktarılacak tamponlar (Worker → ana iş parçacığı, kopyasız). */
export function aktarilacaklar(c: ZamanCikti): Transferable[] {
  const tr: Transferable[] = [];
  const geo = (g: GeoArrays) => {
    tr.push(g.position.buffer, g.normal.buffer, g.color.buffer);
    if (g.index) tr.push(g.index.buffer);
  };
  for (const e of c.evler) tr.push(e.dizi.buffer, e.yillar.buffer, e.kart.buffer);
  for (const s of c.surlar) {
    geo(s.geo);
    tr.push(s.zemin.buffer);
  }
  for (const y of c.yapilar) geo(y.geo);
  for (const z of c.izler) geo(z.geo);
  return tr;
}

