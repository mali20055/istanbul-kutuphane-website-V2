// Mahalle dokusu (Faz 6, K-67): evleri sokak boyunca, sokağa bakan parsellere dizer. Saf hesap (three yok):
// Web Worker'da şehir üreticisinin içinde çalışır; aynı girdi, aynı doku.
//
// Yöntem (araştırma 07 §5 ve deney `mahalle.mjs`):
// 1. Sokaklar: düzgün aralıklı akış çizgileri (Jobard–Lefer). Ana yön bölgenin açısı, üstüne yavaş değişen bir
//    gürültü (±32°) biner; tohumlar merkeze yakınlık sırasıyla işlenir (mahalle merkezden dışa büyür); ana sokaklar birbirinden “iki ev derinliği + sokak” kadar uzak durur. Ana sokaktan
//    dik ara sokaklar ayrılır, bir kısmı çıkmaz sokak olarak kısa kalır.
// 2. Parseller: her sokağın iki yanına, karışımdan seçilen stilin cephe, derinlik ve komşu aralığıyla.
// 3. Seçim: adaylar merkeze uzaklık (+ biraz rastlantı) sırasıyla alınır; döndürülmüş dikdörtgenler çakışmaz (SAT),
//    hiçbir ev başka bir sokağa taşmaz. Seyrek dönemde aradaki boşluklar bahçe ve bostan olur.
import { rng } from './geo';
import { KONUT_STILLERI, KONUT_TURLERI, turSec, type Karisim, type KonutTuru } from './konut';

export const DOKU_STRIDE = 8;

const TUR_SIRA = Object.fromEntries(KONUT_TURLERI.map((t, i) => [t, i])) as Record<KonutTuru, number>;

export type DokuBolge = {
  /** Merkez (m, x doğu, z güney) ve yarıçap. */
  x: number;
  z: number;
  r: number;
  /** Hedef ev sayısı. */
  n: number;
  /** Ana sokak yönü (derece; 0 doğu, 90 kuzey). */
  aci: number;
  karisim: Karisim;
  /** Merkezden uzaklaştıkça seyrelme (varsayılan 1,6; 0 = bölge baştan başa aynı sıklıkta). */
  dusus?: number;
  /** Bölgenin sınırı (ör. sur içi); verilmezse yalnız daire. */
  icinde?: (x: number, z: number) => boolean;
  /**
   * 0–1: seyrek dönemde (1453 sur içi, Clavijo'nun “bostanlarla ayrılmış küçük mahalleleri”) sıra rastlantısı artar,
   * sokak boyunca boşluklar (bahçe, bostan) çoğalır. Varsayılan 0.
   */
  seyreklik?: number;
};

export type DokuGirdi = {
  tohum: number;
  bolgeler: readonly DokuBolge[];
  /** Ev ya da sokak buraya kurulabilir mi (kara, eğim, sur ve simge yapı boşluğu). */
  uygun: (x: number, z: number) => boolean;
  /** Evin taban yüksekliği (merkezden r içinde). Verilmezse 0. */
  taban?: (x: number, z: number, r: number) => number;
  /** Sokak genişliği (m). */
  sokak?: number;
};

export type DokuCikti = {
  /** Stil başına örnekler: [x, y, z, ry, sx, sy, sz, ton] × n. */
  evler: Partial<Record<KonutTuru, Float32Array>>;
  sayi: number;
  /** Bölge başına yerleşen ev. */
  bolgeSayilari: number[];
  /** Sokakların toplam boyu (m) ve sayısı. */
  sokakBoyu: number;
  sokakSayisi: number;
  ms: number;
  /** Aşama süreleri (ms): sokaklar, adaylar, seçim. */
  asamalar: [number, number, number];
};

const ADIM = 4; // sokak örnek aralığı (m)
const HUCRE = 8; // sokak ızgarası

/** Yumuşak değer gürültüsü, [-1, 1]. */
function gurultu(tohum: number) {
  const h = (i: number, j: number) => {
    let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(tohum, 982451653)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
  };
  return (x: number, z: number) => {
    const i = Math.floor(x);
    const j = Math.floor(z);
    const fx = x - i;
    const fz = z - j;
    const u = fx * fx * (3 - 2 * fx);
    const v = fz * fz * (3 - 2 * fz);
    const a = h(i, j);
    const b = h(i + 1, j);
    const c = h(i, j + 1);
    const d = h(i + 1, j + 1);
    return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
  };
}

/** Sokak örnekleri için uzamsal ızgara: [x, z, sokak no] üçlüleri. */
/** Sokak örnekleri için sabit kutulu uzamsal ızgara: hücre başına [x, z, sokak no] üçlüleri. */
class SokakIzgara {
  private hucre: (number[] | undefined)[];
  private nx: number;
  private nz: number;

  constructor(
    private x0: number,
    private z0: number,
    x1: number,
    z1: number,
  ) {
    this.nx = Math.max(1, Math.ceil((x1 - x0) / HUCRE) + 1);
    this.nz = Math.max(1, Math.ceil((z1 - z0) / HUCRE) + 1);
    this.hucre = new Array(this.nx * this.nz);
  }

  private ix(x: number) {
    return Math.min(this.nx - 1, Math.max(0, Math.floor((x - this.x0) / HUCRE)));
  }
  private iz(z: number) {
    return Math.min(this.nz - 1, Math.max(0, Math.floor((z - this.z0) / HUCRE)));
  }

  ekle(x: number, z: number, id: number) {
    const k = this.iz(z) * this.nx + this.ix(x);
    const b = this.hucre[k];
    if (b) b.push(x, z, id);
    else this.hucre[k] = [x, z, id];
  }

  /** `d` içinde, `haric` dışındaki bir sokağın örneği var mı. */
  yakin(x: number, z: number, d: number, haric = -1, haric2 = -1): boolean {
    const i0 = this.ix(x - d);
    const i1 = this.ix(x + d);
    const j0 = this.iz(z - d);
    const j1 = this.iz(z + d);
    const d2 = d * d;
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const b = this.hucre[j * this.nx + i];
        if (!b) continue;
        for (let k = 0; k < b.length; k += 3) {
          const id = b[k + 2];
          if (id === haric || id === haric2) continue;
          const dx = b[k] - x;
          const dz = b[k + 1] - z;
          if (dx * dx + dz * dz < d2) return true;
        }
      }
    return false;
  }
}

/** Döndürülmüş dikdörtgenler (ev tabanları) için sabit kutulu ızgara ve çakışma sınaması. */
class TabanIzgara {
  private hucre: (number[] | undefined)[];
  private nx: number;
  private nz: number;
  // her taban 7 sayı: merkez, yarı boylar, yerel x ekseni (cos, sin), çevre çemberinin yarıçapı
  private t: number[] = [];
  private static H = 16;

  constructor(
    private x0: number,
    private z0: number,
    x1: number,
    z1: number,
  ) {
    this.nx = Math.max(1, Math.ceil((x1 - x0) / TabanIzgara.H) + 1);
    this.nz = Math.max(1, Math.ceil((z1 - z0) / TabanIzgara.H) + 1);
    this.hucre = new Array(this.nx * this.nz);
  }

  private aralik(x: number, z: number, r: number): [number, number, number, number] {
    const H = TabanIzgara.H;
    return [
      Math.max(0, Math.floor((x - r - this.x0) / H)),
      Math.min(this.nx - 1, Math.floor((x + r - this.x0) / H)),
      Math.max(0, Math.floor((z - r - this.z0) / H)),
      Math.min(this.nz - 1, Math.floor((z + r - this.z0) / H)),
    ];
  }

  cakisir(x: number, z: number, hx: number, hz: number, ux: number, uz: number): boolean {
    const r = Math.hypot(hx, hz);
    const [i0, i1, j0, j1] = this.aralik(x, z, r);
    const t = this.t;
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const b = this.hucre[j * this.nx + i];
        if (!b) continue;
        for (let k = 0; k < b.length; k++) {
          const o = b[k];
          const dx = t[o] - x;
          const dz = t[o + 1] - z;
          const rr = r + t[o + 6];
          if (dx * dx + dz * dz >= rr * rr) continue; // çevre çemberleri ayrık: dikdörtgenler de ayrık
          if (sat(x, z, hx, hz, ux, uz, t[o], t[o + 1], t[o + 2], t[o + 3], t[o + 4], t[o + 5])) return true;
        }
      }
    return false;
  }

  ekle(x: number, z: number, hx: number, hz: number, ux: number, uz: number) {
    const o = this.t.length;
    const r = Math.hypot(hx, hz);
    this.t.push(x, z, hx, hz, ux, uz, r);
    const [i0, i1, j0, j1] = this.aralik(x, z, r);
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const b = this.hucre[j * this.nx + i];
        if (b) b.push(o);
        else this.hucre[j * this.nx + i] = [o];
      }
  }
}

/** Bütün sokak örnekleri belli olunca sıkıştırılmış (CSR) ızgara: seçimde Map'siz, hızlı yakınlık sorusu. */
class SabitSokaklar {
  private bas: Uint32Array;
  private xz: Float32Array;
  private nx: number;
  private nz: number;
  private x0: number;
  private z0: number;

  constructor(sokaklar: readonly { pts: number[] }[]) {
    let x0 = Infinity;
    let z0 = Infinity;
    let x1 = -Infinity;
    let z1 = -Infinity;
    let top = 0;
    for (const s of sokaklar)
      for (let k = 0; k < s.pts.length; k += 2) {
        const x = s.pts[k];
        const z = s.pts[k + 1];
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (z < z0) z0 = z;
        if (z > z1) z1 = z;
        top++;
      }
    if (!top) x0 = z0 = x1 = z1 = 0;
    this.x0 = x0;
    this.z0 = z0;
    this.nx = Math.ceil((x1 - x0) / HUCRE) + 1;
    this.nz = Math.ceil((z1 - z0) / HUCRE) + 1;
    const say = new Uint32Array(this.nx * this.nz + 1);
    const hucre = (x: number, z: number) => Math.floor((z - z0) / HUCRE) * this.nx + Math.floor((x - x0) / HUCRE);
    for (const s of sokaklar) for (let k = 0; k < s.pts.length; k += 2) say[hucre(s.pts[k], s.pts[k + 1]) + 1]++;
    for (let i = 1; i < say.length; i++) say[i] += say[i - 1];
    this.bas = say.slice();
    this.xz = new Float32Array(top * 2);
    const yaz = say; // yazma imleci olarak yeniden kullan
    for (const s of sokaklar)
      for (let k = 0; k < s.pts.length; k += 2) {
        const c = hucre(s.pts[k], s.pts[k + 1]);
        const o = yaz[c]++;
        this.xz[o * 2] = s.pts[k];
        this.xz[o * 2 + 1] = s.pts[k + 1];
      }
  }

  yakin(x: number, z: number, d: number): boolean {
    const i0 = Math.max(0, Math.floor((x - d - this.x0) / HUCRE));
    const i1 = Math.min(this.nx - 1, Math.floor((x + d - this.x0) / HUCRE));
    const j0 = Math.max(0, Math.floor((z - d - this.z0) / HUCRE));
    const j1 = Math.min(this.nz - 1, Math.floor((z + d - this.z0) / HUCRE));
    const d2 = d * d;
    const xz = this.xz;
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const c = j * this.nx + i;
        for (let o = this.bas[c], e = this.bas[c + 1]; o < e; o++) {
          const dx = xz[o * 2] - x;
          const dz = xz[o * 2 + 1] - z;
          if (dx * dx + dz * dz < d2) return true;
        }
      }
    return false;
  }
}

/**
 * İki döndürülmüş dikdörtgen kesişiyor mu (ayırma ekseni sınaması). (ux, uz) yerel x ekseni, yarı boylar hx ve hz;
 * dik eksen (−uz, ux) alınır: sınama yalnız eksen doğrularına baktığından yönün işareti önemsiz.
 */
export function sat(ax: number, az: number, ahx: number, ahz: number, aux: number, auz: number, bx: number, bz: number, bhx: number, bhz: number, bux: number, buz: number): boolean {
  const tx = bx - ax;
  const tz = bz - az;
  // B'nin eksenlerinin A'nınkilerle iç çarpımları (dört eksen için ortak)
  const c1 = Math.abs(aux * bux + auz * buz); // uA·uB
  const c2 = Math.abs(-auz * bux + aux * buz); // vA·uB
  const c3 = Math.abs(aux * -buz + auz * bux); // uA·vB
  const c4 = Math.abs(-auz * -buz + aux * bux); // vA·vB
  // A'nın ekseni uA = (aux, auz)
  if (Math.abs(tx * aux + tz * auz) >= ahx + bhx * c1 + bhz * c3) return false;
  // vA = (−auz, aux)
  if (Math.abs(-tx * auz + tz * aux) >= ahz + bhx * c2 + bhz * c4) return false;
  // uB = (bux, buz)
  if (Math.abs(tx * bux + tz * buz) >= ahx * c1 + ahz * c2 + bhx) return false;
  // vB = (−buz, bux)
  if (Math.abs(-tx * buz + tz * bux) >= ahx * c3 + ahz * c4 + bhz) return false;
  return true;
}

type Sokak = { id: number; pts: number[]; dik: boolean };

/** Aday parsel: düz dizide 7 sayı (x, z, ry, cephe, derinlik, stil sırası, sıra anahtarı). */
const ADAY = 7;

/** Anahtara göre kova sıralaması (aynı kovada ekleme sırası korunur: belirlenimci). Aday sıralarını verir. */
function kovaSirasi(a: number[], kova = 4096): Uint32Array {
  const n = a.length / ADAY;
  let enb = 0;
  for (let i = 0; i < n; i++) enb = Math.max(enb, a[i * ADAY + 6]);
  const k = (i: number) => Math.min(kova - 1, Math.floor((a[i * ADAY + 6] / (enb || 1)) * kova));
  const say = new Uint32Array(kova + 1);
  for (let i = 0; i < n; i++) say[k(i) + 1]++;
  for (let i = 1; i <= kova; i++) say[i] += say[i - 1];
  const out = new Uint32Array(n);
  for (let i = 0; i < n; i++) out[say[k(i)]++] = i;
  return out;
}

/** Karışımdan ağırlıkla seçen işlev (her çağrıda dizi kurmasın diye bir kez hazırlanır). */
function secici(k: Karisim): (r: number) => KonutTuru {
  const turler = Object.keys(k) as KonutTuru[];
  if (turler.length === 1) return () => turler[0];
  return (r: number) => turSec(k, r);
}

/** Küçük ikili yığın: tohumlar merkeze yakınlık sırasıyla işlenir (sokaklar merkezden dışa büyür). */
class Yigin {
  private k: number[] = [];
  private v: number[] = [];
  get bos() {
    return this.k.length === 0;
  }
  ekle(anahtar: number, x: number, z: number) {
    const k = this.k;
    const v = this.v;
    let i = k.length;
    k.push(anahtar);
    v.push(x, z);
    while (i > 0) {
      const u = (i - 1) >> 1;
      if (k[u] <= k[i]) break;
      [k[u], k[i]] = [k[i], k[u]];
      [v[2 * u], v[2 * i]] = [v[2 * i], v[2 * u]];
      [v[2 * u + 1], v[2 * i + 1]] = [v[2 * i + 1], v[2 * u + 1]];
      i = u;
    }
  }
  /** En küçük anahtarlı tohumu çıkar: [x, z]. */
  al(): [number, number] {
    const k = this.k;
    const v = this.v;
    const out: [number, number] = [v[0], v[1]];
    const sk = k.pop()!;
    const sz = v.pop()!;
    const sx = v.pop()!;
    if (k.length) {
      k[0] = sk;
      v[0] = sx;
      v[1] = sz;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < k.length && k[l] < k[m]) m = l;
        if (r < k.length && k[r] < k[m]) m = r;
        if (m === i) break;
        [k[m], k[i]] = [k[i], k[m]];
        [v[2 * m], v[2 * i]] = [v[2 * i], v[2 * m]];
        [v[2 * m + 1], v[2 * i + 1]] = [v[2 * i + 1], v[2 * m + 1]];
        i = m;
      }
    }
    return out;
  }
}

/** Karışımın ortalama parsel ölçüleri (sokak aralığı ve kapasite tahmini için). */
function ortalama(k: Karisim): { f: number; d: number } {
  let top = 0;
  let f = 0;
  let d = 0;
  for (const [t, w] of Object.entries(k) as [KonutTuru, number][]) {
    const s = KONUT_STILLERI[t];
    top += w;
    f += w * ((s.cephe[0] + s.cephe[1]) / 2 + (s.ara[0] + s.ara[1]) / 2);
    d += w * ((s.derinlik[0] + s.derinlik[1]) / 2);
  }
  return top > 0 ? { f: f / top, d: d / top } : { f: 8, d: 9 };
}

export function dokuUret(g: DokuGirdi): DokuCikti {
  const t0 = performance.now();
  const R = rng(g.tohum);
  const yon = gurultu(g.tohum);
  const sokak = g.sokak ?? 4;
  const kx0 = Math.min(...g.bolgeler.map((b) => b.x - b.r * 1.2));
  const kz0 = Math.min(...g.bolgeler.map((b) => b.z - b.r * 1.2));
  const kx1 = Math.max(...g.bolgeler.map((b) => b.x + b.r * 1.2));
  const kz1 = Math.max(...g.bolgeler.map((b) => b.z + b.r * 1.2));
  const izgara = new SokakIzgara(kx0, kz0, kx1, kz1);
  const sokaklar: Sokak[] = [];
  let sokakBoyu = 0;

  // ---- 1. sokaklar (bütün bölgeler, ortak ızgara: bölgelerin sokakları birbirine girmez)
  for (const b of g.bolgeler) {
    const icinde = b.icinde ?? (() => true);
    const ort = ortalama(b.karisim);
    const aralik = 2 * ort.d + sokak + 2;
    const dusus = b.dusus ?? 1.6;
    const kapasiteHedef = b.n * (1.5 + 0.6 * Math.min(1, dusus));
    const a0 = (b.aci * Math.PI) / 180;
    const uygun = (x: number, z: number) => (x - b.x) ** 2 + (z - b.z) ** 2 < (b.r * 1.15) ** 2 && icinde(x, z) && g.uygun(x, z);
    let kapasite = 0;

    // yönü sürekli tutarak bir doğrultuda yürü
    const yuru = (x: number, z: number, dx0: number, dz0: number, dik: boolean, id: number, haric: number, boy: number): number[] => {
      const out: number[] = [];
      let px = x;
      let pz = z;
      let ox = dx0;
      let oz = dz0;
      const n = Math.ceil(boy / ADIM);
      for (let k = 0; k < n; k++) {
        const a = a0 + 0.55 * yon(px / 170, pz / 170) + (dik ? Math.PI / 2 : 0);
        let dx = Math.cos(a);
        let dz = -Math.sin(a);
        if (dx * ox + dz * oz < 0) {
          dx = -dx;
          dz = -dz;
        }
        const nx = px + dx * ADIM;
        const nz = pz + dz * ADIM;
        if (!uygun(nx, nz)) break;
        // başka bir sokağa yaklaşınca dur; ara sokak ona bağlanır (T kavşağı)
        if (izgara.yakin(nx, nz, dik ? sokak : aralik * 0.62, id, k < 3 ? haric : -1)) {
          if (dik) out.push(nx, nz);
          break;
        }
        out.push(nx, nz);
        ox = dx;
        oz = dz;
        px = nx;
        pz = nz;
      }
      return out;
    };

    const kaydet = (pts: number[], dik: boolean, id: number): Sokak | null => {
      if (pts.length < 6) return null; // 3 örnekten kısa sokak yok
      for (let k = 0; k < pts.length; k += 2) izgara.ekle(pts[k], pts[k + 1], id);
      const s: Sokak = { id, pts, dik };
      sokaklar.push(s);
      const boy = ((pts.length / 2 - 1) * ADIM);
      sokakBoyu += boy;
      kapasite += (2 * boy) / ort.f;
      return s;
    };

    // ilk tohum: merkez ya da yakınında uygun bir nokta; sonrakiler merkeze yakınlık sırasıyla
    const kuyruk = new Yigin();
    const tohum = (x: number, z: number) => kuyruk.ekle((x - b.x) ** 2 + (z - b.z) ** 2, x, z);
    for (let k = 0; k < 40; k++) {
      const rr = k === 0 ? 0 : b.r * 0.5 * Math.sqrt(R());
      const aa = R() * Math.PI * 2;
      const x = b.x + Math.cos(aa) * rr;
      const z = b.z + Math.sin(aa) * rr;
      if (uygun(x, z)) {
        tohum(x, z);
        break;
      }
    }

    while (!kuyruk.bos && kapasite < kapasiteHedef && sokaklar.length < 20000) {
      const [sx, sz] = kuyruk.al();
      if (!uygun(sx, sz) || izgara.yakin(sx, sz, aralik * 0.8)) continue;
      const id = sokaklar.length + 1;
      const a = a0 + 0.55 * yon(sx / 170, sz / 170);
      const dx = Math.cos(a);
      const dz = -Math.sin(a);
      const ileri = yuru(sx, sz, dx, dz, false, id, -1, b.r * 2.4);
      const geri = yuru(sx, sz, -dx, -dz, false, id, -1, b.r * 2.4);
      const pts: number[] = [];
      for (let k = geri.length - 2; k >= 0; k -= 2) pts.push(geri[k], geri[k + 1]);
      pts.push(sx, sz, ...ileri);
      const ana = kaydet(pts, false, id);
      if (!ana) continue;

      // komşu ana sokak tohumları ve ara sokaklar
      let sonraki = 30 + R() * 50;
      let yol = 0;
      for (let k = 2; k < pts.length; k += 2) {
        yol += ADIM;
        const tx = pts[k] - pts[k - 2];
        const tz = pts[k + 1] - pts[k - 1];
        const l = Math.hypot(tx, tz) || 1;
        const nx = -tz / l;
        const nz = tx / l;
        if (k % 10 === 0) {
          tohum(pts[k] + nx * aralik, pts[k + 1] + nz * aralik);
          tohum(pts[k] - nx * aralik, pts[k + 1] - nz * aralik);
        }
        if (yol >= sonraki) {
          yol = 0;
          sonraki = 45 + R() * 70;
          for (const yan of [1, -1]) {
            if (R() < 0.35) continue;
            const cikmaz = R() < 0.35;
            const did = sokaklar.length + 1;
            const bx = pts[k] + yan * nx * (sokak / 2 + 0.5);
            const bz = pts[k + 1] + yan * nz * (sokak / 2 + 0.5);
            const kol = yuru(bx, bz, yan * nx, yan * nz, true, did, id, cikmaz ? 14 + R() * 26 : aralik * 1.6);
            kaydet([pts[k], pts[k + 1], ...kol], true, did);
          }
        }
      }
    }
  }

  const t1 = performance.now();
  // ---- 2. parsel adayları (her bölgenin kendi karışımıyla; sokak hangi bölgenin merkezine yakınsa o)
  const adaylar: number[][] = g.bolgeler.map(() => []);
  const seciciler = g.bolgeler.map((b) => secici(b.karisim));
  for (const s of sokaklar) {
    const p = s.pts;
    // sokağın orta noktasına göre bölge
    const m = (p.length >> 2) << 1;
    let bi = 0;
    let best = Infinity;
    g.bolgeler.forEach((b, i) => {
      const d = Math.hypot(p[m] - b.x, p[m + 1] - b.z) / b.r;
      if (d < best) {
        best = d;
        bi = i;
      }
    });
    const b = g.bolgeler[bi];
    const dusus = b.dusus ?? 1.6;
    const titre = 0.55 + 1.5 * (b.seyreklik ?? 0);
    const sec = seciciler[bi];
    const n = p.length / 2;
    const L = (n - 1) * ADIM;
    for (const yan of [1, -1]) {
      let s0 = R() * 3;
      while (s0 < L) {
        const tur = sec(R());
        const st = KONUT_STILLERI[tur];
        const f = st.cephe[0] + R() * (st.cephe[1] - st.cephe[0]);
        const d = st.derinlik[0] + R() * (st.derinlik[1] - st.derinlik[0]);
        const ara = st.ara[0] + R() * (st.ara[1] - st.ara[0]);
        const orta = s0 + f / 2;
        if (orta > L - 1) break;
        // yay boyunca nokta ve teğet (örnekler eşit aralıklı)
        const u = orta / ADIM;
        const i = Math.min(n - 2, Math.floor(u));
        const fr = u - i;
        const ax = p[2 * i];
        const az = p[2 * i + 1];
        const bx = p[2 * i + 2];
        const bz = p[2 * i + 3];
        const px = ax + (bx - ax) * fr;
        const pz = az + (bz - az) * fr;
        const l = Math.hypot(bx - ax, bz - az) || 1;
        const tx = (bx - ax) / l;
        const tz = (bz - az) / l;
        const nx = -tz * yan;
        const nz = tx * yan;
        // cephe hattı biraz oynak (0,3–0,9 m geri), ev sokağa ±3° açıyla: dizi cetvelle çekilmiş gibi durmasın
        const off = sokak / 2 + 0.3 + R() * 0.6 + d / 2;
        const x = px + nx * off;
        const z = pz + nz * off;
        const r = Math.hypot(x - b.x, z - b.z) / b.r;
        const ry = Math.atan2(-nx, -nz) + (R() - 0.5) * 0.1;
        adaylar[bi].push(x, z, ry, f, d, TUR_SIRA[tur], r * r * dusus + R() * titre);
        s0 += f + ara;
      }
    }
  }

  const t2 = performance.now();
  // ---- 3. seçim
  const sabit = new SabitSokaklar(sokaklar);
  let bx0 = Infinity;
  let bz0 = Infinity;
  let bx1 = -Infinity;
  let bz1 = -Infinity;
  for (const l of adaylar)
    for (let o = 0; o < l.length; o += ADAY) {
      bx0 = Math.min(bx0, l[o]);
      bx1 = Math.max(bx1, l[o]);
      bz0 = Math.min(bz0, l[o + 1]);
      bz1 = Math.max(bz1, l[o + 1]);
    }
  if (bx0 > bx1) bx0 = bz0 = bx1 = bz1 = 0;
  const tabanlar = new TabanIzgara(bx0 - 20, bz0 - 20, bx1 + 20, bz1 + 20);
  const out: Partial<Record<KonutTuru, number[]>> = {};
  const bolgeSayilari: number[] = [];
  let sayi = 0;
  const taban = g.taban ?? (() => 0);
  g.bolgeler.forEach((b, bi) => {
    const icinde = b.icinde ?? (() => true);
    const l = adaylar[bi];
    const sira = kovaSirasi(l);
    let n = 0;
    for (let si = 0; si < sira.length && n < b.n; si++) {
      const o = sira[si] * ADAY;
      const ax = l[o];
      const az = l[o + 1];
      const ry = l[o + 2];
      const f = l[o + 3];
      const d = l[o + 4];
      const tur = KONUT_TURLERI[l[o + 5]];
      if (!icinde(ax, az)) continue;
      // three'nin y dönmesi: yerel x → (cos ry, −sin ry), yerel z → (sin ry, cos ry)
      const ux = Math.cos(ry);
      const uz = -Math.sin(ry);
      const vx = -uz;
      const vz = ux;
      const hx = f / 2;
      const hz = d / 2;
      // komşu evle çakışma (yan yana bitişik sıra evlere izin: 0,15 m pay)
      if (tabanlar.cakisir(ax, az, hx - 0.15, hz - 0.15, ux, uz)) continue;
      // köşeler ve kenar ortaları: kurulabilir ve hiçbir sokağın üstünde değil
      let ok = true;
      for (let i = -1; i <= 1 && ok; i++)
        for (let j = -1; j <= 1 && ok; j++) {
          const x = ax + ux * hx * i * 0.98 + vx * hz * j * 0.98;
          const z = az + uz * hx * i * 0.98 + vz * hz * j * 0.98;
          if (!g.uygun(x, z) || sabit.yakin(x, z, sokak / 2 - 0.1)) ok = false;
        }
      if (!ok) continue;
      tabanlar.ekle(ax, az, hx - 0.15, hz - 0.15, ux, uz);
      const st = KONUT_STILLERI[tur];
      const w0 = (st.cephe[0] + st.cephe[1]) / 2;
      const d0 = (st.derinlik[0] + st.derinlik[1]) / 2;
      const y = taban(ax, az, Math.max(hx, hz)) - 0.2;
      (out[tur] ??= []).push(ax, y, az, ry, f / w0, 0.94 + R() * 0.12, d / d0, R());
      n++;
    }
    bolgeSayilari.push(n);
    sayi += n;
  });

  const evler: Partial<Record<KonutTuru, Float32Array>> = {};
  for (const [t, v] of Object.entries(out) as [KonutTuru, number[]][]) evler[t] = new Float32Array(v);
  const t3 = performance.now();
  return {
    evler,
    sayi,
    bolgeSayilari,
    sokakBoyu: Math.round(sokakBoyu),
    sokakSayisi: sokaklar.length,
    ms: Math.round(t3 - t0),
    asamalar: [Math.round(t1 - t0), Math.round(t2 - t1), Math.round(t3 - t2)],
  };
}
