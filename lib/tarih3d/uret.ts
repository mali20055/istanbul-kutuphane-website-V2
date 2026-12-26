// Şehir üreticileri (Faz 1, Faz 2'de kayda bağlandı): simge yapılar, surlar, zincir, gemiler tek bir statik
// geometriye; evler, ağaçlar ve çadırlar örnek (instance) dizilerine. Saf fonksiyon: Web Worker'da çalışır
// (uret.worker.ts), işçi açılamazsa ana iş parçacığında. Aynı girdi, aynı şehir (tohumlu rastgele).
// Sahnenin yılını tutmayan kartlı nesne çizilmez (lib/tarih3d/sahne.ts, kural 2).
import { BufferAttribute, BufferGeometry, Color, Euler, Matrix3, Matrix4, Quaternion, Vector3 } from 'three';
import { Heightfield, distToLines, inPolygon, rng, toXZ } from './geo';
import { CLUSTERS_SUR_ICI, GALATA_EV, USKUDAR, AGAC_SAYISI, CADIR_SAYISI } from './sahne1453';
import { yildaMi, type Cluster, type SahneTanim } from './sahne';
import { sahneAl } from './sahneler';
import { lookOf, type Look } from './kanit';
import * as K from './kit';
import { DOKU_DONEMLERI, type Karisim, type KonutTuru } from './konut';
import { yerlesim } from './yerlesim';
import { dokuUret, type DokuBolge } from './doku';

export type Lines = {
  kara_ic: number[][][];
  kara_dis: number[][][];
  hendek: number[][][];
  blakherna: number[][][];
  deniz: number[][][];
  galata: number[][][];
  zincir: number[][][];
  sur_ici: number[][];
  galata_ici: number[][];
};

export type UretInput = {
  iz?: ArrayBuffer;
  /** Sahne kaydındaki kimlik (lib/tarih3d/sahneler.ts). */
  sahne: string;
  heights: Float32Array;
  w: number;
  h: number;
  lines: Lines;
  /** Ev, ağaç, çadır yoğunluğu (kalite seviyesi): 0,4–1. */
  density: number;
  /**
   * Yük denemesi (yalnız ölçüm sayfası, `?evler=`): sur içi baştan başa bu kadar evle doldurulur. Tarihî değil;
   * telefonda çok evli dönemlerin (1559, 1800) bütçesini ölçmek için.
   */
  evSayisi?: number;
};

export type MeshArrays = { position: Float32Array; normal: Float32Array; color: Float32Array; oid: Float32Array };

export type UretOutput = {
  /** Boyalı ve alçı yapılar, surlar, gemiler, zincir: tek geometri. */
  solid: MeshArrays;
  /** Biçimi bilinmeyen yapılar (hayalet). */
  ghost: MeshArrays;
  /** Nesne numarası (oid − 1) → kart kimliği. */
  objects: { id: string; card: string }[];
  /** Evler, stil başına bir örnek dizisi (konut.ts, konutKit.ts). Örnekler: [x, y, z, ry, sx, sy, sz, ton] × n. */
  evler: { tur: KonutTuru; dizi: Float32Array }[];
  cypress: Float32Array;
  trees: Float32Array;
  tents: Float32Array;
  stats: Record<string, number>;
};

export const INST_STRIDE = 8;

// ---------------------------------------------------------------- renkler

const PAINTED: Record<number, number> = {
  [K.M.tas]: 0xd6c9ad,
  [K.M.kursun]: 0x8c949b,
  [K.M.tugla]: 0xb98466,
  [K.M.kiremit]: 0xb06c4e,
  [K.M.ahsap]: 0x6d5038,
  [K.M.porfir]: 0x6e3c43,
  [K.M.mermer]: 0xe6e0d3,
  [K.M.bronz]: 0x6f6649,
  [K.M.cadir]: 0xe6dcc6,
  [K.M.cadirKirmizi]: 0xa4483c,
  [K.M.yelken]: 0xeee6d4,
  [K.M.govde]: 0x6d5038,
  [K.M.pencere]: 0x2f2822,
  [K.M.cephe]: 0x9a7d62,
};
// Alçı (temsilî): hepsi boyasız; kubbe ve çatı biraz koyu ki biçim okunsun
const PLASTER: Record<number, number> = {
  [K.M.kursun]: 0xd8d2c6,
  [K.M.kiremit]: 0xd2b4a0,
  [K.M.ahsap]: 0xcfc6b6,
  [K.M.govde]: 0xd9d0bf,
  [K.M.yelken]: 0xf2ece0,
  [K.M.pencere]: 0xc6bdae,
  [K.M.cephe]: 0xe2dacb,
};
const PLASTER_BASE = 0xece6da;
const HENDEK = 0x2e2117;

export function colorOf(mat: number, look: Look): Color {
  if (look === 'boyali') return new Color(PAINTED[mat] ?? 0xff00ff);
  return new Color(PLASTER[mat] ?? PLASTER_BASE);
}

/** Kit geometrisinin malzeme kanalını köşe rengine çevir (örneklenen ev, ağaç, çadır için). */
export function renkle(g: BufferGeometry, look: Look, override?: Partial<Record<number, number>>): BufferGeometry {
  const mat = g.attributes.mat;
  const col = new Float32Array(mat.count * 3);
  for (let i = 0; i < mat.count; i++) {
    const k = mat.getX(i);
    const c = override?.[k] !== undefined ? new Color(override[k]) : colorOf(k, look);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  g.deleteAttribute('mat');
  g.setAttribute('color', new BufferAttribute(col, 3));
  return g;
}

// ---------------------------------------------------------------- birikimci

export class Acc {
  p: number[] = [];
  n: number[] = [];
  c: number[] = [];
  o: number[] = [];

  /** Kit geometrisini dönüştürüp ekle (malzeme kanalından renk). */
  add(g: BufferGeometry, m: Matrix4, look: Look, oid: number) {
    const pos = g.attributes.position;
    const nor = g.attributes.normal;
    const mat = g.attributes.mat;
    const nm = new Matrix3().getNormalMatrix(m);
    const v = new Vector3();
    const cache = new Map<number, Color>();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m);
      this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
      this.n.push(v.x, v.y, v.z);
      const k = mat.getX(i);
      let col = cache.get(k);
      if (!col) cache.set(k, (col = colorOf(k, look)));
      this.c.push(col.r, col.g, col.b);
      this.o.push(oid);
    }
  }

  /** Düz gölgeli üçgen. */
  tri(a: number[], b: number[], c: number[], col: Color, oid: number) {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    for (const q of [a, b, c]) {
      this.p.push(q[0], q[1], q[2]);
      this.n.push(nx, ny, nz);
      this.c.push(col.r, col.g, col.b);
      this.o.push(oid);
    }
  }

  quad(a: number[], b: number[], c: number[], d: number[], col: Color, oid: number) {
    this.tri(a, b, c, col, oid);
    this.tri(a, c, d, col, oid);
  }

  out(): MeshArrays {
    return { position: new Float32Array(this.p), normal: new Float32Array(this.n), color: new Float32Array(this.c), oid: new Float32Array(this.o) };
  }
}

export function matrix(x: number, y: number, z: number, ry: number): Matrix4 {
  return new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(0, ry, 0)), new Vector3(1, 1, 1));
}

/** Yapının oturacağı yükseklik: ayak izinin en alçak noktası (yokuşta havada kalmasın). */
export function baseY(hf: Heightfield, x: number, z: number, r: number): number {
  let m = hf.at(x, z);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    m = Math.min(m, hf.at(x + Math.cos(a) * r, z + Math.sin(a) * r));
  }
  return Math.max(m, 0.5);
}

// ---------------------------------------------------------------- surlar

export type WallSpec = { h: number; t: number; side: 1 | -1; every: number; towerR: number; towerH: number; sides: number; step?: number };

/** Çoklu çizgi boyunca araziyi izleyen sur perdesi ve aralıklı kuleler. */
export function walls(acc: Acc, hf: Heightfield, lines: number[][][], s: WallSpec, oid: number) {
  const col = colorOf(K.M.tas, 'boyali');
  const dark = col.clone().multiplyScalar(0.86);
  const step = s.step ?? 18;
  const tower = K.kule(s.towerR, 1, s.sides);
  let count = 0;
  for (const line of lines) {
    // yeniden örnekle
    const pts: number[][] = [];
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, az] = line[i];
      const [bx, bz] = line[i + 1];
      const L = Math.hypot(bx - ax, bz - az);
      const n = Math.max(1, Math.ceil(L / step));
      for (let k = 0; k < n; k++) pts.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
    }
    pts.push(line[line.length - 1]);
    let run = s.every * 0.5;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const L = Math.hypot(bx - ax, bz - az) || 1;
      const nx = (-(bz - az) / L) * (s.t / 2);
      const nz = ((bx - ax) / L) * (s.t / 2);
      const ga = hf.at(ax, az);
      const gb = hf.at(bx, bz);
      const bot = Math.min(ga, gb) - 4;
      const ta = Math.max(ga, 0.5) + s.h;
      const tb = Math.max(gb, 0.5) + s.h;
      // uçlarda yarım kalınlık kadar uzat: dönemeçlerde boşluk kalmasın
      const ex = ((bx - ax) / L) * (s.t / 2);
      const ez = ((bz - az) / L) * (s.t / 2);
      const A = [ax - ex, az - ez];
      const B = [bx + ex, bz + ez];
      const L1 = [A[0] + nx, bot, A[1] + nz];
      const L2 = [B[0] + nx, bot, B[1] + nz];
      const L3 = [B[0] + nx, tb, B[1] + nz];
      const L4 = [A[0] + nx, ta, A[1] + nz];
      const R1 = [A[0] - nx, bot, A[1] - nz];
      const R2 = [B[0] - nx, bot, B[1] - nz];
      const R3 = [B[0] - nx, tb, B[1] - nz];
      const R4 = [A[0] - nx, ta, A[1] - nz];
      acc.quad(L1, L2, L3, L4, col, oid);
      acc.quad(R2, R1, R4, R3, col, oid);
      acc.quad(L4, L3, R3, R4, dark, oid);
      run += L;
      if (run >= s.every) {
        run = 0;
        const g = Math.max(hf.at(bx, bz), 0.5);
        const ox = (nx / (s.t / 2)) * (s.t / 2 + s.towerR * 0.45) * s.side;
        const oz = (nz / (s.t / 2)) * (s.t / 2 + s.towerR * 0.45) * s.side;
        const m = new Matrix4().compose(new Vector3(bx + ox, g - 4, bz + oz), new Quaternion().setFromEuler(new Euler(0, Math.atan2(-(bz - az), bx - ax) + (s.sides === 4 ? Math.PI / 4 : 0), 0)), new Vector3(1, s.towerH + 4, 1));
        acc.add(tower, m, 'boyali', oid);
        count++;
      }
    }
  }
  tower.dispose();
  return count;
}

/** Hendek: zemine serilmiş koyu şerit (iç sur önünde ~20 m). */
export function ribbon(acc: Acc, hf: Heightfield, lines: number[][][], width: number, oid: number) {
  const col = new Color(HENDEK);
  for (const line of lines) {
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, az] = line[i];
      const [bx, bz] = line[i + 1];
      const L = Math.hypot(bx - ax, bz - az) || 1;
      const nx = (-(bz - az) / L) * (width / 2);
      const nz = ((bx - ax) / L) * (width / 2);
      const y = (x: number, z: number) => Math.max(hf.at(x, z), 0.5) + 0.35;
      acc.quad([ax + nx, y(ax + nx, az + nz), az + nz], [bx + nx, y(bx + nx, bz + nz), bz + nz], [bx - nx, y(bx - nx, bz - nz), bz - nz], [ax - nx, y(ax - nx, az - nz), az - nz], col, oid);
    }
  }
}

// ---------------------------------------------------------------- yerleştirme

class Grid {
  private m = new Map<number, number[]>();
  constructor(private cell: number) {}
  private key(x: number, z: number) {
    return Math.floor(x / this.cell) * 100003 + Math.floor(z / this.cell);
  }
  near(x: number, z: number, d: number): boolean {
    const cx = Math.floor(x / this.cell);
    const cz = Math.floor(z / this.cell);
    const r = Math.ceil(d / this.cell);
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        const b = this.m.get((cx + i) * 100003 + (cz + j));
        if (!b) continue;
        for (let k = 0; k < b.length; k += 2) if (Math.hypot(b[k] - x, b[k + 1] - z) < d) return true;
      }
    return false;
  }
  add(x: number, z: number) {
    const k = this.key(x, z);
    const b = this.m.get(k);
    if (b) b.push(x, z);
    else this.m.set(k, [x, z]);
  }
}

/** Çizgilere `r` metreden yakın hücreler (seyrek küme): her sorgu O(1). Hücre boyu kadar kaba. */
export class SeritMaske {
  private s = new Set<number>();
  constructor(private cell: number) {}
  private key(i: number, j: number) {
    return ((i & 0x7fff) << 15) | (j & 0x7fff);
  }
  ciz(lines: number[][][], r: number) {
    const c = this.cell;
    const pay = r + c * 0.71;
    for (const l of lines)
      for (let k = 0; k + 1 < l.length; k++) {
        const [ax, az] = l[k];
        const [bx, bz] = l[k + 1];
        const dx = bx - ax;
        const dz = bz - az;
        const L2 = dx * dx + dz * dz || 1;
        for (let i = Math.floor((Math.min(ax, bx) - pay) / c); i <= Math.floor((Math.max(ax, bx) + pay) / c); i++)
          for (let j = Math.floor((Math.min(az, bz) - pay) / c); j <= Math.floor((Math.max(az, bz) + pay) / c); j++) {
            const px = (i + 0.5) * c;
            const pz = (j + 0.5) * c;
            const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L2));
            if (Math.hypot(px - ax - t * dx, pz - az - t * dz) < pay) this.s.add(this.key(i, j));
          }
      }
  }
  /** Merkezden `r` içindeki hücreler (simge yapıların boş bırakılan çevresi). */
  daire(x: number, z: number, r: number) {
    const c = this.cell;
    const pay = r + c * 0.71;
    for (let i = Math.floor((x - pay) / c); i <= Math.floor((x + pay) / c); i++)
      for (let j = Math.floor((z - pay) / c); j <= Math.floor((z + pay) / c); j++)
        if (Math.hypot((i + 0.5) * c - x, (j + 0.5) * c - z) < pay) this.s.add(this.key(i, j));
  }
  var(x: number, z: number): boolean {
    return this.s.has(this.key(Math.floor(x / this.cell), Math.floor(z / this.cell)));
  }
}

/** Çokgenin içi, tarama satırlarıyla ızgaraya bir kez çizilir: her sorgu O(1) (sur içi 338 köşeli). */
export class CokgenMaske {
  private m: Uint8Array;
  private x0: number;
  private z0: number;
  private nx: number;
  private nz: number;
  constructor(
    poly: readonly (readonly number[])[],
    private cell: number,
  ) {
    const xs = poly.map((p) => p[0]);
    const zs = poly.map((p) => p[1]);
    this.x0 = Math.min(...xs);
    this.z0 = Math.min(...zs);
    this.nx = Math.ceil((Math.max(...xs) - this.x0) / cell) + 1;
    this.nz = Math.ceil((Math.max(...zs) - this.z0) / cell) + 1;
    this.m = new Uint8Array(this.nx * this.nz);
    const kes: number[] = [];
    for (let j = 0; j < this.nz; j++) {
      const z = this.z0 + (j + 0.5) * cell;
      kes.length = 0;
      for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
        const [xa, za] = poly[a];
        const [xb, zb] = poly[b];
        if (za > z !== zb > z) kes.push(xa + ((z - za) / (zb - za)) * (xb - xa));
      }
      kes.sort((p, q) => p - q);
      for (let k = 0; k + 1 < kes.length; k += 2) {
        const i0 = Math.max(0, Math.ceil((kes[k] - this.x0) / cell - 0.5));
        const i1 = Math.min(this.nx - 1, Math.floor((kes[k + 1] - this.x0) / cell - 0.5));
        for (let i = i0; i <= i1; i++) this.m[j * this.nx + i] = 1;
      }
    }
  }
  icinde(x: number, z: number): boolean {
    const i = Math.floor((x - this.x0) / this.cell);
    const j = Math.floor((z - this.z0) / this.cell);
    return i >= 0 && j >= 0 && i < this.nx && j < this.nz && this.m[j * this.nx + i] === 1;
  }
}

/** Kayıttaki sahnenin üreticisini çalıştırır. */
export function uret(input: UretInput): UretOutput {
  const s = sahneAl(input.sahne);
  switch (s.uretici) {
    case '1453':
      return uret1453(input, s);
  }
}

function uret1453(input: UretInput, sahne: SahneTanim): UretOutput {
  const t0 = performance.now();
  const year = sahne.year;
  const card = (id: string) => {
    const c = sahne.cards[id];
    return yildaMi(c, year) ? c : null;
  };
  const hf = new Heightfield(input.w, input.h, input.heights);
  const L = input.lines;
  const solid = new Acc();
  const ghost = new Acc();
  const objects: { id: string; card: string }[] = [];
  const oidOf = (id: string, card: string) => {
    objects.push({ id, card });
    return objects.length;
  };
  const clear: { x: number; z: number; r: number }[] = [];

  // --- simge yapılar
  const st: Record<string, number> = { skipped: 0 };
  for (const lm of sahne.landmarks) {
    const c = card(lm.card);
    if (!c) {
      st.skipped++;
      continue;
    }
    const [x, z] = toXZ(lm.lat, lm.lon);
    const look = lookOf(c);
    const oid = oidOf(lm.id, lm.card);
    const ry = K.ryForBearing(lm.bearing);
    if (lm.clear) clear.push({ x, z, r: lm.clear });
    if (lm.kit === 'rumelihisari') {
      rumeliHisari(solid, hf, x, z, oid);
      continue;
    }
    const g = buildKit(lm.kit, lm.args);
    const r = lm.kit === 'hipodrom' ? 60 : lm.kit === 'ayasofya' ? 30 : 10;
    (look === 'hayalet' ? ghost : solid).add(g, matrix(x, baseY(hf, x, z, r), z, ry), look, oid);
    g.dispose();
  }

  // --- surlar
  st.towers =
    walls(solid, hf, L.kara_ic, { h: 12, t: 5, side: -1, every: 58, towerR: 7, towerH: 18, sides: 4 }, oidOf('kara-ic', 'karasurlari')) +
    walls(solid, hf, L.kara_dis, { h: 8.5, t: 2.2, side: -1, every: 58, towerR: 4.5, towerH: 11, sides: 4 }, oidOf('kara-dis', 'karasurlari')) +
    walls(solid, hf, L.blakherna, { h: 14, t: 5, side: -1, every: 45, towerR: 8, towerH: 20, sides: 8 }, oidOf('blakherna', 'blakherna')) +
    walls(solid, hf, L.deniz, { h: 10, t: 4, side: 1, every: 95, towerR: 5, towerH: 15, sides: 4, step: 22 }, oidOf('deniz', 'denizsurlari')) +
    walls(solid, hf, L.galata, { h: 10, t: 3.5, side: 1, every: 70, towerR: 4.5, towerH: 14, sides: 4 }, oidOf('galata', 'galatasurlari'));
  ribbon(solid, hf, L.hendek, 16, oidOf('hendek', 'karasurlari'));

  // --- zincir
  {
    const oid = oidOf('zincir', 'zincir');
    for (const line of L.zincir) {
      const [ax, az] = line[0];
      const [bx, bz] = line[line.length - 1];
      const len = Math.hypot(bx - ax, bz - az);
      const g = K.zincir(len);
      solid.add(g, matrix((ax + bx) / 2, 0, (az + bz) / 2, Math.atan2(-(bz - az), bx - ax)), 'boyali', oid);
      g.dispose();
    }
  }

  // --- gemiler (temsilî: alçı)
  const R = rng(1453);
  {
    const galley = K.kadirga();
    const carrack = K.karaka();
    const placed: number[][] = [];
    for (const grp of sahne.ships) {
      if (!card(grp.card)) {
        st.skipped++;
        continue;
      }
      const oid = oidOf(grp.card, grp.card);
      const [cx, cz] = toXZ(grp.lat, grp.lon);
      let n = 0;
      for (let tries = 0; tries < grp.n * 40 && n < grp.n; tries++) {
        const a = R() * Math.PI * 2;
        const d = Math.sqrt(R()) * grp.spread;
        const x = cx + Math.cos(a) * d;
        const z = cz + Math.sin(a) * d;
        if (hf.at(x, z) > -2 || hf.at(x + 25, z) > -1 || hf.at(x - 25, z) > -1 || hf.at(x, z + 25) > -1 || hf.at(x, z - 25) > -1) continue;
        if (placed.some(([px, pz]) => Math.hypot(px - x, pz - z) < 48)) continue;
        placed.push([x, z]);
        const heading = grp.heading + (R() - 0.5) * 30;
        // gemi kiti +x yönünde uzanır: pusula açısına çevir
        const ry = Math.atan2(Math.cos((heading * Math.PI) / 180), Math.sin((heading * Math.PI) / 180));
        solid.add(grp.type === 'kadirga' ? galley : carrack, matrix(x, 0, z, ry), 'alci', oid);
        n++;
      }
      st[`ships_${grp.card}`] = n;
    }
    galley.dispose();
    carrack.dispose();
  }

  // --- evler (Faz 6, K-67): sokak boyunca, sokağa bakan parsellerde; sur içi geç Bizans dokusu (seyrek, Clavijo),
  // Galata sık Ceneviz taş evleri, Üsküdar erken Osmanlı. Kümelerin yeri ve sayısı sahne1453.ts'de (temsilî).
  const dens = input.density;
  // sur içi ve Galata çokgenleri, sura yakın şerit (deniz surunun içi 12 m, kara surunun içi 20 m, Galata suru 8 m)
  // ve simge yapıların boş çevresi: hepsi bir kez ızgaraya çizilir, ev başına sorgu O(1)
  const surIci = new CokgenMaske(L.sur_ici, 4);
  const galataIci = new CokgenMaske(L.galata_ici, 4);
  const inSur = (x: number, z: number) => surIci.icinde(x, z);
  const inGal = (x: number, z: number) => galataIci.icinde(x, z);
  const yasak = new SeritMaske(6);
  yasak.ciz(L.deniz, 12);
  yasak.ciz(L.kara_ic, 20);
  yasak.ciz(L.galata, 8);
  for (const c of clear) yasak.daire(c.x, c.z, c.r);
  const okLand = (x: number, z: number) => hf.at(x, z) > 1.6 && hf.slope(x, z) < 0.32;
  const free = (x: number, z: number) => !clear.some((c) => Math.hypot(c.x - x, c.z - z) < c.r);
  const uygun = (x: number, z: number) => !yasak.var(x, z) && okLand(x, z);
  const bizans = DOKU_DONEMLERI.find((d) => d.id === 'bizans')!;
  const seyrek = 1 - bizans.siklik;
  const galataKarisim: Karisim = { 'galata-tas': 0.8, 'bizans-tek': 0.2 };
  const uskudarKarisim: Karisim = { 'osmanli-tek': 0.85, 'bizans-tek': 0.15 };
  const bolgeler: DokuBolge[] = [];
  const kume = (c: Cluster, karisim: Karisim, icinde: (x: number, z: number) => boolean, seyreklik: number): DokuBolge => {
    const [x, z] = toXZ(c.lat, c.lon);
    return { x, z, r: c.r, n: Math.round(c.n * dens), aci: c.angle, karisim, icinde, seyreklik };
  };
  const galataBolge = (): DokuBolge => {
    const xs = L.galata_ici.map((p) => p[0]);
    const zs = L.galata_ici.map((p) => p[1]);
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2, n: Math.round(GALATA_EV * dens), aci: 35, karisim: galataKarisim, icinde: inGal, dusus: 0.4 };
  };
  if (input.evSayisi) {
    // yük denemesi: sur içi düz sıklıkta
    const xs = L.sur_ici.map((p) => p[0]);
    const zs = L.sur_ici.map((p) => p[1]);
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    bolgeler.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2, n: input.evSayisi, aci: 25, karisim: bizans.karisim, icinde: inSur, dusus: 0 });
  } else {
    for (const c of CLUSTERS_SUR_ICI) bolgeler.push(kume(c, bizans.karisim, inSur, seyrek));
    bolgeler.push(galataBolge());
    bolgeler.push(kume(USKUDAR, uskudarKarisim, () => true, 0.3));
  }
  const taban = (x: number, z: number, r: number) => baseY(hf, x, z, r);
  const ic = !input.evSayisi && yerlesim(input.iz, 3, (x,z) => inSur(x,z) && uygun(x,z), taban,
    bolgeler.slice(0,-2).reduce((n,b) => n+b.n, 0));
  const galata = ic && yerlesim(input.iz, 3, (x,z) => inGal(x,z) && uygun(x,z), taban, Math.round(GALATA_EV*dens), true);
  const doku = dokuUret({ tohum: 1453, bolgeler: ic && galata ? bolgeler.slice(-1) : bolgeler, uygun, taban, sokak: 4 });
  if (input.evSayisi) st.houses_sur = doku.sayi;
  else if (ic && galata) {
    st.houses_sur = ic.sayi;
    st.houses_galata = galata.sayi;
    st.houses_uskudar = doku.sayi;
    // Aynı konut türünün Üsküdar ve sur içindeki örneklerini birlikte koru.
    for (const grup of [ic, galata]) {
      for (const [tur, yeni] of Object.entries(grup.evler) as [KonutTuru, Float32Array][]) {
        const once = doku.evler[tur];
        if (!once) doku.evler[tur] = yeni;
        else {
          const tum = new Float32Array(once.length + yeni.length);
          tum.set(once);
          tum.set(yeni, once.length);
          doku.evler[tur] = tum;
        }
      }
    }
    st.v12 = ic.sayi + galata.sayi;
    doku.sayi += ic.sayi + galata.sayi;
  } else {
    const n = CLUSTERS_SUR_ICI.length;
    st.houses_sur = doku.bolgeSayilari.slice(0, n).reduce((a, b) => a + b, 0);
    st.houses_galata = doku.bolgeSayilari[n];
    st.houses_uskudar = doku.bolgeSayilari[n + 1];
  }
  st.evler = doku.sayi;
  st.sokak_m = doku.sokakBoyu;
  st.doku_ms = doku.ms;
  const evler = (Object.entries(doku.evler) as [KonutTuru, Float32Array][]).map(([tur, dizi]) => ({ tur, dizi }));
  // ağaçlar ve bostanlar evlerden uzak dursun
  const grid = new Grid(12);
  for (const { dizi } of evler) for (let i = 0; i < dizi.length; i += INST_STRIDE) grid.add(dizi[i], dizi[i + 2]);

  // --- ağaçlar: sur içindeki bostanlar (evlerden uzak) ve Galata'nın çevresi
  const cypress: number[] = [];
  const trees: number[] = [];
  {
    const xs = L.sur_ici.map((p) => p[0]);
    const zs = L.sur_ici.map((p) => p[1]);
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    const target = Math.round(AGAC_SAYISI * dens);
    const tg = new Grid(10);
    let n = 0;
    for (let tries = 0; tries < target * 10 && n < target; tries++) {
      const x = x0 + R() * (x1 - x0);
      const z = z0 + R() * (z1 - z0);
      if (!inSur(x, z) || !okLand(x, z) || !free(x, z) || grid.near(x, z, 9) || tg.near(x, z, 7)) continue;
      if (distToLines(x, z, L.deniz) < 10 || distToLines(x, z, L.kara_ic) < 15) continue;
      tg.add(x, z);
      const y = hf.at(x, z) - 0.3;
      if (R() < 0.55) {
        const hgt = 10 + R() * 7;
        const r = 1.5 + R() * 0.7;
        cypress.push(x, y, z, 0, r, hgt, r, R());
      } else {
        const r = 3 + R() * 2.2;
        trees.push(x, y, z, R() * 6.28, r, r * (0.85 + R() * 0.3), r, R());
      }
      n++;
    }
    st.trees = n;
  }

  // --- ordugâh: kara surlarının önünde (batısında) çadırlar
  const tents: number[] = [];
  {
    const wall = L.kara_dis.flat();
    const zsW = wall.map((p) => p[1]);
    const [zmin, zmax] = [Math.min(...zsW), Math.max(...zsW)];
    const wallX = (z: number) => {
      let best = Infinity;
      let bx = 0;
      for (const [px, pz] of wall)
        if (Math.abs(pz - z) < best) {
          best = Math.abs(pz - z);
          bx = px;
        }
      return bx;
    };
    const otag = sahne.landmarks.find((l) => l.id === 'otag')!;
    const [ox, oz] = toXZ(otag.lat, otag.lon);
    const target = Math.round(CADIR_SAYISI * dens);
    const tg = new Grid(10);
    let n = 0;
    for (let tries = 0; tries < target * 15 && n < target; tries++) {
      // otağ çevresinde yoğun
      // otağ çevresinde sık; geri kalanı surlar boyunca
      const near = R() < 0.5;
      const z = near ? oz + (R() - 0.5) * 1500 : zmin + R() * (zmax - zmin);
      const x = near ? ox + (R() - 0.5) * 800 : wallX(z) - (380 + R() ** 1.6 * 1200);
      if (inSur(x, z) || !okLand(x, z) || !free(x, z) || tg.near(x, z, 9)) continue;
      if (distToLines(x, z, L.kara_dis) < 320) continue;
      tg.add(x, z);
      const r = 3 + R() * 2.2;
      tents.push(x, hf.at(x, z) - 0.2, z, R() * 6.28, r, r * (1.1 + R() * 0.5), r, R());
      n++;
    }
    st.tents = n;
  }

  st.ms = Math.round(performance.now() - t0);
  return {
    solid: solid.out(),
    ghost: ghost.out(),
    objects,
    evler,
    cypress: new Float32Array(cypress),
    trees: new Float32Array(trees),
    tents: new Float32Array(tents),
    stats: st,
  };
}

export function buildKit(kit: string, args?: Record<string, number | boolean>): BufferGeometry {
  switch (kit) {
    case 'ayasofya':
      return K.ayasofya();
    case 'ayairini':
      return K.ayairini();
    case 'kucukayasofya':
      return K.kucukAyasofya();
    case 'pantokrator':
      return K.pantokrator();
    case 'haclikilise':
      return K.haclikilise(args as Parameters<typeof K.haclikilise>[0]);
    case 'konstantin':
      return K.konstantinSutunu();
    case 'hipodrom':
      return K.hipodrom();
    case 'havariyun':
      return K.havariyun();
    case 'tekfur':
      return K.tekfurSarayi();
    case 'galatakulesi':
      return K.galataKulesi();
    case 'anadoluhisari':
      return K.anadoluHisari();
    case 'otag':
      return K.otag();
    default:
      throw new Error(`kit yok: ${kit}`);
  }
}

/** Rumeli Hisarı (sadeleştirilmiş): kıyıda iki, tepede bir büyük kule; aralarında araziyi izleyen surlar. */
function rumeliHisari(acc: Acc, hf: Heightfield, cx: number, cz: number, oid: number) {
  // doğu, kuzey (metre) → yerel x, z (z güneye)
  const P = [
    [22, -128],
    [62, 118],
    [-48, 96],
    [-112, -18],
    [-62, -112],
  ].map(([e, n]) => [cx + e, cz - n]);
  const ring = [...P, P[0]];
  walls(acc, hf, [ring], { h: 11, t: 4.5, side: 1, every: 40, towerR: 3.6, towerH: 15, sides: 10 }, oid);
  for (const [i, r, h] of [
    [0, 11.5, 27],
    [1, 12.5, 30],
    [3, 11, 26],
  ] as const) {
    const [x, z] = P[i];
    const g = K.kule(r, h + 4, 16);
    acc.add(g, matrix(x, baseY(hf, x, z, r) - 4, z, 0), 'boyali', oid);
    const roof = K.cone(r * 1.02, r * 0.9, 16, K.M.kursun);
    acc.add(roof, matrix(x, baseY(hf, x, z, r) + h, z, 0), 'boyali', oid);
    g.dispose();
    roof.dispose();
  }
}
