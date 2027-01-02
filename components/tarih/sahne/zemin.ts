// Yer: gerçek ölçülü taramalar (çakıl çakıl boyunda), yüksekliğe göre karışan katmanlar, yakında kabartma (ışın yürüyüşü) ve güneş gölgesi,
// dik yamaçta kaya, ayakla aşınan yol, su birikintisi, kıyıda ıslak kum. Ot, çakıl ve yıpranma da bu dosyanın yükseklik haritasını okur.
import * as T from 'three';
import type { IsikBirimleri } from './isik';
import type { SahneVeri, YerAyar } from './tipler';
import type { Seviye } from '@/components/tarih3d/kalite';

export interface YerDoku {
  boy: number;
  renk: [number, number, number];
  yuk: number;
}
export type YerBilgi = Record<string, YerDoku>;

/** Katmanın huyu: ot tutma, çakıl, aşınınca açılan toprak, kabartma derinliği (m), dik yamaçta öne çıkma, kaya sıklığı ve cinsi (0 kireç taşı, 1 grovak, 2 dere taşı, 3 yıkıntı) */
const KATMAN: Record<string, { ot: number; cakil: number; toprak: number; derin: number; egim: number; kaya: number; tas: number }> = {
  toprak: { ot: 0.1, cakil: 0.45, toprak: 1, derin: 0.03, egim: 0.3, kaya: 0.1, tas: 0 },
  'kuru-toprak': { ot: 0.05, cakil: 0.35, toprak: 1, derin: 0.022, egim: 0.2, kaya: 0.1, tas: 0 },
  kum: { ot: 0, cakil: 0.08, toprak: 0.8, derin: 0.014, egim: 0, kaya: 0.02, tas: 0 },
  kiyi: { ot: 0, cakil: 1, toprak: 0, derin: 0.03, egim: 0, kaya: 0.5, tas: 2 },
  ot: { ot: 0.85, cakil: 0.15, toprak: 0, derin: 0.022, egim: 0, kaya: 0.1, tas: 0 },
  cayir: { ot: 1, cakil: 0.08, toprak: 0, derin: 0.024, egim: 0, kaya: 0.1, tas: 0 },
  orman: { ot: 0.3, cakil: 0.3, toprak: 0.2, derin: 0.04, egim: 0.2, kaya: 0.2, tas: 1 },
  kaya: { ot: 0.03, cakil: 0.5, toprak: 0, derin: 0.09, egim: 1, kaya: 1, tas: 1 },
  moloz: { ot: 0.07, cakil: 1, toprak: 0.1, derin: 0.05, egim: 0.5, kaya: 0.6, tas: 3 },
  'taslik-ot': { ot: 0.45, cakil: 0.9, toprak: 0.1, derin: 0.045, egim: 0.6, kaya: 0.5, tas: 0 },
  yamac: { ot: 0.6, cakil: 0.8, toprak: 0, derin: 0.06, egim: 1, kaya: 0.9, tas: 1 },
  camur: { ot: 0.02, cakil: 0.25, toprak: 1, derin: 0.045, egim: 0.1, kaya: 0.08, tas: 0 },
  cakil: { ot: 0.04, cakil: 1, toprak: 0, derin: 0.04, egim: 0.2, kaya: 0.2, tas: 0 },
  tarla: { ot: 0.12, cakil: 0.2, toprak: 0.8, derin: 0.05, egim: 0, kaya: 0.05, tas: 0 },
  // Döşeme ayakla toprağa dönmez
  arnavut: { ot: 0.03, cakil: 0.05, toprak: 1, derin: 0.03, egim: 0, kaya: 0, tas: 0 },
  'kare-tas': { ot: 0.02, cakil: 0.03, toprak: 1, derin: 0.014, egim: 0, kaya: 0, tas: 0 },
  'tas-yol': { ot: 0.02, cakil: 0.04, toprak: 1, derin: 0.016, egim: 0, kaya: 0, tas: 0 },
};
const huy = (k: string) => KATMAN[k] ?? KATMAN.toprak!;

type Mevsim = Required<Omit<YerAyar, 'kat' | 'pist'>> & Pick<YerAyar, 'kat' | 'pist'>;
/** Hipodromun spinası: arabalar bu doğrunun çevresinde döner */
const SPINA: YerAyar['pist'] = [0, 88, 0, -144];
const ORTA: Mevsim = { ot: 0.85, boy: 1, kuru: 0.35, cicek: 0, tas: 1, golcuk: 0, islak: 0, patika: 0.8 };
/** Sahnenin mevsimi: tarihi bilinen olayda o ayın İstanbul'u (nisan ve mayıs yeşil ve gelincikli, temmuzdan sonra sararmış). */
const MEVSIM: Record<string, Partial<Mevsim>> = {
  'pers-koprusu': { ot: 1, boy: 1.25, kuru: 0.45, cicek: 0.12 },
  'yenikapi-koyu': { ot: 1.05, boy: 1.2, kuru: 0.25, cicek: 0.2 },
  'kara-surlari-447': { ot: 1.1, boy: 1.1, kuru: 0.15, cicek: 0.55, kat: { moloz: 'taslik-ot' } },
  'severus-kusatmasi': { ot: 0.8, boy: 1, kuru: 0.5, golcuk: 0.25 },
  'forum-330': { ot: 0.9, boy: 0.7, kuru: 0.15, cicek: 0.35 },
  'veba-542': { ot: 0.9, boy: 0.9, kuru: 0.15, cicek: 0.25 },
  'theodosius-limani': { ot: 0.9, boy: 0.9, kuru: 0.4 },
  'rum-atesi': { ot: 1, boy: 1.1, kuru: 0.4 },
  'hacli-1204': { ot: 1, boy: 1, kuru: 0.12, cicek: 0.4 },
  'halic-zinciri': { ot: 1, boy: 1, kuru: 0.15, cicek: 0.45 },
  'karadan-gemiler': { ot: 1, boy: 1, kuru: 0.15, cicek: 0.45, golcuk: 0.08, kat: { toprak: 'taslik-ot' } },
  'son-saldiri': { ot: 0.9, boy: 1.2, kuru: 0.35, cicek: 0.3, golcuk: 0.3, patika: 1 },
  'rumeli-hisari': { ot: 0.95, boy: 1.15, kuru: 0.52 },
  'deprem-1509': { ot: 0.8, boy: 0.9, kuru: 0.7 },
  'suleymaniye-santiye': { ot: 0.85, boy: 1, kuru: 0.5, cicek: 0.1 },
  'senlik-1582': { ot: 0.7, boy: 0.6, kuru: 0.65 },
  'deprem-1766': { ot: 0.8, boy: 0.9, kuru: 0.15, cicek: 0.2 },
  'vaka-i-hayriye': { ot: 0.8, boy: 0.7, kuru: 0.5 },
  'galata-koprusu': { ot: 0.8, boy: 0.8, kuru: 0.4 },
  rasathane: { ot: 0.8, boy: 0.7, kuru: 0.45 },
  'ayasofya-537': { ot: 0.7, boy: 0.6, kuru: 0.3, golcuk: 0.3 },
  // Koşu yeri serilen kumdur: ot bitmez, teker ve nal izi kalır
  nika: { ot: 0, tas: 0, golcuk: 0.12, pist: SPINA },
  hipodrom: { ot: 0, tas: 0, pist: SPINA },
  'dikilitas-390': { ot: 0, tas: 0, pist: SPINA },
};
export const yerAyar = (v: SahneVeri): Mevsim => ({ ...ORTA, ...MEVSIM[v.id], ...v.yer });

const yumusak = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Yerin haritaları: yükseklik (m, tabana göre), ot, aşınma, çukurluk · yerin rengi, çakıl sıklığı. */
export interface YerHarita {
  yer: T.DataTexture;
  renk: T.DataTexture;
  alan: T.Vector4;
  taban: number;
  otOrt: number;
  cakilOrt: number;
  /** Üstten harita için: orta nokta ve yarı genişlik */
  x: number;
  z: number;
  yari: number;
}
/** Kayaların saçıldığı ham ızgara; saçılım bitince bırakılır. */
export interface YerHam {
  N: number;
  H: Float32Array;
  A: Float32Array;
  /** Ot ve çakıl sıklığı */
  O: Float32Array;
  C: Float32Array;
  kaya: Uint8Array;
  tas: Uint8Array;
  su: number;
}
export interface ZeminAg {
  x: Float32Array;
  z: Float32Array;
  h: Float32Array;
  /** Köşe başına dört katman ağırlığı */
  w: Uint8Array;
}

export interface Kume {
  x: number;
  z: number;
  yari: number;
}
type Kutu = [number, number, number, number];
const birlik = (a: Kutu, b: Kutu): Kutu => [Math.min(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3])];
const yariBoy = (k: Kutu) => Math.max(k[1] - k[0], k[3] - k[2]) / 2;
/**
 * Haritaların kapladığı kareler: her anın kameraları ve baktıkları yer. Yakın anlar tek karede birleşir; aynı sahnenin yüzlerce metre ötedeki
 * anı (Zonaro'nun kıyısı) kendi karesini alır, yoksa nokta irileşir ve ot kameranın önünde kesilir.
 */
export function kumeler(v: SahneVeri): Kume[] {
  const r = Math.min(70, v.yaricap);
  const odak: Kutu = [v.odak[0] - r, v.odak[0] + r, v.odak[1] - r, v.odak[1] + r];
  const P = 45;
  let L = Object.values(v.cekim).map((c) =>
    c.yol
      .map(({ p, b }): Kutu => {
        const k: Kutu = [p[0] - P, p[0] + P, p[2] - P, p[2] + P];
        if (!b) return k;
        const u = Math.hypot(b[0] - p[0], b[2] - p[2]);
        const f = Math.min(1, 80 / (u || 1));
        const [x, z] = [p[0] + (b[0] - p[0]) * f, p[2] + (b[2] - p[2]) * f];
        return birlik(k, [x - 22, x + 22, z - 22, z + 22]);
      })
      .reduce(birlik),
  );
  const g = v.gez?.baslangic;
  if (g && typeof g[0] === 'number' && typeof g[1] === 'number') L.push([g[0] - P, g[0] + P, g[1] - P, g[1] + P]);
  const SINIR = 150;
  for (;;) {
    let en: [number, number, number] | null = null;
    for (let i = 0; i < L.length; i++)
      for (let j = i + 1; j < L.length; j++) {
        const y = yariBoy(birlik(L[i]!, L[j]!));
        if (y <= Math.max(SINIR, yariBoy(L[i]!), yariBoy(L[j]!)) && (!en || y < en[2])) en = [i, j, y];
      }
    if (!en) break;
    const [i, j] = en;
    L = [...L.filter((_, n) => n !== i && n !== j), birlik(L[i]!, L[j]!)];
  }
  // Odağın çevresi yakındaki kareye katılır; hiçbir kamera oraya bakmıyorsa haritası da çizilmez
  if (!L.length) L = [odak];
  else {
    const q = L.map((k, n) => [n, yariBoy(birlik(k, odak))] as const).sort((a, b) => a[1] - b[1])[0]!;
    if (q[1] <= Math.max(SINIR, yariBoy(L[q[0]]!))) L[q[0]] = birlik(L[q[0]]!, odak);
  }
  const z = v.zemin;
  return L.map((k) => {
    if (z?.x.length) {
      k = [Math.max(k[0], z.x[0]!), Math.min(k[1], z.x.at(-1)!), Math.max(k[2], z.z[0]!), Math.min(k[3], z.z.at(-1)!)];
    }
    return { x: (k[0] + k[1]) / 2, z: (k[2] + k[3]) / 2, yari: Math.min(210, yariBoy(k) + 4) };
  });
}

export function* yerHaritasi(v: SahneVeri, k: Kume, z: ZeminAg | null, yuruY: (x: number, z: number) => number | null, bilgi: YerBilgi, ayar: Mevsim, seviye: Seviye, cim: Float32Array | null): Generator<void, YerHarita & { ham: YerHam }> {
  const N = z ? { hafif: 256, dengeli: 512, yuksek: k.yari > 100 ? 1024 : 768 }[seviye] : 128;
  const adim = (2 * k.yari) / N;
  const H = new Float32Array(N * N);
  const A = new Float32Array(N * N); // aşınma
  const O = new Float32Array(N * N); // ot
  const C = new Float32Array(N * N); // çakıl
  const R = new Uint8Array(N * N * 4);
  const KY = new Uint8Array(N * N);
  const TS = new Uint8Array(N * N);
  const su = z && v.deniz ? (v.deniz.y ?? 0) : -1e9;
  const kx = (i: number) => k.x - k.yari + (i + 0.5) * adim;
  const kz = (j: number) => k.z - k.yari + (j + 0.5) * adim;
  // ---- yükseklik ve katmanlar
  let taban = 0;
  if (z && v.zemin) {
    const kat = v.zemin.kat.map((a) => ayar.kat?.[a] ?? a);
    const P = kat.map(huy);
    const renk = kat.map((a) => bilgi[a]?.renk ?? [0.2, 0.16, 0.11]);
    const ara = (E: Float32Array, q: number, a: number) => {
      while (a < E.length - 2 && E[a + 1]! < q) a++;
      return a;
    };
    const IX = new Int32Array(N);
    const FX = new Float32Array(N);
    for (let i = 0, a = 0; i < N; i++) {
      const q = kx(i);
      a = ara(z.x, q, a);
      IX[i] = a;
      FX[i] = Math.min(1, Math.max(0, (q - z.x[a]!) / (z.x[a + 1]! - z.x[a]!)));
    }
    const W = z.x.length;
    const w = new Float32Array(4);
    for (let j = 0, b = 0; j < N; j++) {
      const q = kz(j);
      b = ara(z.z, q, b);
      const g = Math.min(1, Math.max(0, (q - z.z[b]!) / (z.z[b + 1]! - z.z[b]!)));
      for (let i = 0; i < N; i++) {
        const a = IX[i]!;
        const f = FX[i]!;
        const o = b * W + a;
        const [h00, h10, h01, h11] = [z.h[o]!, z.h[o + 1]!, z.h[o + W]!, z.h[o + W + 1]!];
        const h = f + g <= 1 ? h00 + (h10 - h00) * f + (h01 - h00) * g : h11 + (h01 - h11) * (1 - f) + (h10 - h11) * (1 - g);
        const n = j * N + i;
        H[n] = h;
        let t = 0;
        for (let c = 0; c < 4; c++) {
          const s = (z.w[o * 4 + c]! * (1 - f) + z.w[(o + 1) * 4 + c]! * f) * (1 - g) + (z.w[(o + W) * 4 + c]! * (1 - f) + z.w[(o + W + 1) * 4 + c]! * f) * g;
          w[c] = c < P.length ? s : 0;
          t += w[c]!;
        }
        t = t || 1;
        let [ot, ck, r, gg, bb, ky, ek] = [0, 0, 0, 0, 0, 0, 0];
        for (let c = 0; c < P.length; c++) {
          const s = w[c]! / t;
          ot += s * P[c]!.ot;
          ck += s * P[c]!.cakil;
          const q = s * P[c]!.kaya;
          ky += q;
          if (q > ek) {
            ek = q;
            TS[n] = P[c]!.tas;
          }
          r += s * renk[c]![0]!;
          gg += s * renk[c]![1]!;
          bb += s * renk[c]![2]!;
        }
        const kiyi = yumusak(h, su + 0.25, su + 0.9);
        const egim = Math.hypot(h10 - h00, h01 - h00) / (z.x[a + 1]! - z.x[a]!);
        // 27 dereceden dikte ot seyrelir, toprak ve taş açılır
        O[n] = ot * kiyi * (1 - 0.9 * yumusak(egim, 0.5, 0.95));
        C[n] = ck * (h > su - 0.4 ? 1 : 0);
        KY[n] = 255 * Math.min(1, ky * (1 + 1.5 * yumusak(egim, 0.25, 0.8)));
        R[n * 4] = 255 * Math.sqrt(Math.min(1, r));
        R[n * 4 + 1] = 255 * Math.sqrt(Math.min(1, gg));
        R[n * 4 + 2] = 255 * Math.sqrt(Math.min(1, bb));
      }
      if (j % 24 === 23) yield;
    }
  } else {
    // Yalnız yürünür ızgara var: kapalı hücre en yakın açık komşusunun yüksekliğini alır
    H.fill(NaN);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = yuruY(kx(i), kz(j)) ?? NaN;
    yield;
    for (let t = 0; t < 12; t++) {
      const E = H.slice();
      for (let j = 1; j < N - 1; j++)
        for (let i = 1; i < N - 1; i++) {
          const n = j * N + i;
          if (E[n]! === E[n]!) continue;
          for (const m of [n - 1, n + 1, n - N, n + N]) if (E[m]! === E[m]!) H[n] = E[m]!;
        }
      yield;
    }
  }
  // Taban, karenin içindeki ilk çekimin durduğu yerdir: yarım duyarlıklı doku orada milimetreyi tutar
  {
    const q = Object.values(v.cekim)
      .map((c) => c.yol.at(-1)!.p)
      .find((p) => Math.max(Math.abs(p[0] - k.x), Math.abs(p[2] - k.z)) < k.yari) ?? [k.x, 0, k.z];
    const at = (x: number) => Math.min(N - 1, Math.max(0, Math.floor(x / adim)));
    taban = H[at(q[2] - k.z + k.yari) * N + at(q[0] - k.x + k.yari)]!;
    if (!Number.isFinite(taban)) taban = H.find((h) => Number.isFinite(h)) ?? 0;
  }
  for (let n = 0; n < H.length; n++) if (H[n]! !== H[n]!) H[n] = -500 + taban;
  yield;
  // ---- aşınma: insan, araba yolları ve durulan yerler
  const sur = (x: number, zz: number, r: number, g: number) => {
    const a = Math.max(0, Math.floor((x - r - k.x + k.yari) / adim));
    const b = Math.min(N - 1, Math.ceil((x + r - k.x + k.yari) / adim));
    const c = Math.max(0, Math.floor((zz - r - k.z + k.yari) / adim));
    const d = Math.min(N - 1, Math.ceil((zz + r - k.z + k.yari) / adim));
    for (let j = c; j <= d; j++)
      for (let i = a; i <= b; i++) {
        const q = g * (1 - yumusak(Math.hypot(kx(i) - x, kz(j) - zz), r * 0.35, r));
        if (q > A[j * N + i]!) A[j * N + i] = q;
      }
  };
  const yol = (L: number[][], r: number, g: number) => {
    for (let i = 1; i < L.length; i++) {
      const [a, b] = [L[i - 1]!, L[i]!];
      const u = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!);
      for (let s = 0; s <= u; s += Math.max(adim, r * 0.4)) sur(a[0]! + ((b[0]! - a[0]!) * s) / (u || 1), a[1]! + ((b[1]! - a[1]!) * s) / (u || 1), r, g);
    }
  };
  if (z && ayar.patika > 0) {
    for (const g of v.kalabalik) {
      if (g.yol) yol(g.yol, 0.9 + (g.yay ?? 0.6) * 1.1 + (g.sira ?? 1) * 0.25, ayar.patika);
      for (const y of g.yerler ?? []) sur(y[0], y[1], 0.9, ayar.patika * 0.6);
      yield;
    }
    for (const h of v.hareketli) if (h.yol && !h.yuz) yol(h.yol, 1.6, ayar.patika);
  }
  // Tarifte elle dikilen çimen de ot sayılır
  if (cim) {
    const r = Math.max(1, Math.round(0.9 / adim));
    for (let c = 0; c < cim.length; c += 5) {
      const i = Math.floor((cim[c]! - k.x + k.yari) / adim);
      const j = Math.floor((cim[c + 2]! - k.z + k.yari) / adim);
      for (let b = -r; b <= r; b++)
        for (let a = -r; a <= r; a++) {
          const n = (j + b) * N + i + a;
          if (i + a < 0 || i + a >= N || j + b < 0 || j + b >= N) continue;
          const q = 0.95 * (1 - Math.hypot(a, b) / (r + 1));
          if (q > O[n]!) O[n] = q;
        }
    }
    yield;
  }
  // ---- kırık yer: yarım metrede altmış santim inen set, hendek kenarı ve duvar dibi ot, çakıl, kaya tutmaz
  if (z) {
    const r = Math.max(1, Math.round(0.45 / adim));
    const en = new Float32Array(N * N);
    const ust = new Float32Array(N * N);
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        let [a, b] = [1e9, -1e9];
        for (let e = Math.max(0, i - r); e <= Math.min(N - 1, i + r); e++) {
          const h = H[j * N + e]!;
          if (h < a) a = h;
          if (h > b) b = h;
        }
        en[j * N + i] = a;
        ust[j * N + i] = b;
      }
      if (j % 128 === 127) yield;
    }
    const sinir = 0.6 * Math.max(1, (r * adim) / 0.45);
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        let [a, b] = [1e9, -1e9];
        for (let e = Math.max(0, j - r); e <= Math.min(N - 1, j + r); e++) {
          if (en[e * N + i]! < a) a = en[e * N + i]!;
          if (ust[e * N + i]! > b) b = ust[e * N + i]!;
        }
        const f = 1 - yumusak(b - a, sinir, sinir * 1.7);
        if (f < 1) {
          const n = j * N + i;
          O[n]! *= f;
          C[n]! *= f;
          KY[n]! *= f;
        }
      }
      if (j % 128 === 127) yield;
    }
  }
  // ---- çukurluk: çevresinin ortalamasından ne kadar alçak (kutu süzgeci)
  const B = new Float32Array(N * N);
  const rr = Math.max(1, Math.round(1.6 / adim));
  const sat = new Float32Array(N * N);
  for (let j = 0; j < N; j++) {
    let t = 0;
    for (let i = -rr; i < N; i++) {
      if (i + rr < N) t += H[j * N + i + rr]!;
      if (i - rr - 1 >= 0) t -= H[j * N + i - rr - 1]!;
      if (i >= 0) sat[j * N + i] = t / (Math.min(N - 1, i + rr) - Math.max(0, i - rr) + 1);
    }
  }
  yield;
  for (let i = 0; i < N; i++) {
    let t = 0;
    for (let j = -rr; j < N; j++) {
      if (j + rr < N) t += sat[(j + rr) * N + i]!;
      if (j - rr - 1 >= 0) t -= sat[(j - rr - 1) * N + i]!;
      if (j >= 0) B[j * N + i] = t / (Math.min(N - 1, j + rr) - Math.max(0, j - rr) + 1);
    }
  }
  yield;
  const D = new Uint16Array(N * N * 4);
  const y = T.DataUtils.toHalfFloat;
  let [ot, ck] = [0, 0];
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const n = j * N + i;
      const o = O[n]! * (1 - 0.9 * A[n]!);
      D[n * 4] = y(H[n]! - taban);
      O[n] = o;
      D[n * 4 + 1] = y(o);
      D[n * 4 + 2] = y(A[n]!);
      D[n * 4 + 3] = y(Math.max(-1, Math.min(1, (B[n]! - H[n]!) * 8)));
      C[n] = C[n]! * (1 - 0.5 * A[n]!);
      R[n * 4 + 3] = 255 * Math.min(1, C[n]!);
      if (o > ot) ot = o;
      if (C[n]! > ck) ck = C[n]!;
    }
    if (j % 64 === 63) yield;
  }
  const yer = new T.DataTexture(D, N, N, T.RGBAFormat, T.HalfFloatType);
  const renk = new T.DataTexture(R, N, N);
  for (const t of [yer, renk]) {
    t.minFilter = t.magFilter = T.LinearFilter;
    t.needsUpdate = true;
  }
  return { yer, renk, alan: new T.Vector4(k.x - k.yari, k.z - k.yari, 1 / (2 * k.yari), 1 / (2 * k.yari)), taban, otOrt: ot, cakilOrt: ck, ham: { N, H, A, O, C, kaya: KY, tas: TS, su }, ...k };
}

/** Kabartma: yürüyüş adımı ve güneş gölgesi adımı */
const KABART: Record<Seviye, [number, number]> = { hafif: [0, 0], dengeli: [6, 0], yuksek: [10, 5] };

/**
 * Koşu pistinin izi, yükseklik metredir. Araba izi 1,4 m arayla iki çizgidir: kulvardan kulvara kayar, öbürleriyle kesişir, kum üstüne savruldukça
 * silinir. Nal izi 12 santimlik açık ağızlı halkadır; dörtnalda çiftler hâlinde, koşu yönüne bakar.
 */
const IZ = /* glsl */ `uniform vec4 zI;
float izT(vec2 p,float d,float t,float sik){const float E=2.1;d+=(textureLod(uGur,vec3(p*.0075,t*.37),0.).g-.5)*11.;float i=floor(d/E),x=(fract(d/E)-.5)*E,r=fract(sin(i*41.3+t*17.7)*4375.5);
 float v=smoothstep(.0,.16,textureLod(uGur,vec3(p*.043,i*.173+t),0.).r*.55+r*.45-(1.-sik)),a=abs(abs(x-(r-.5)*.4)-.7)/.042;
 return v*(1.-smoothstep(.98,1.05,abs(x)))*(.5*exp(-(a-1.9)*(a-1.9)*1.5)-exp(-a*a));}
float izNal(vec2 q,float s){q*=vec2(1.,s);float l=length(q),k=q.x<-.022?smoothstep(.034,.018,abs(q.y)):0.,b=exp(-pow((l-.052)/.0135,2.))*(1.-k),dis=exp(-pow((l-.082)/.017,2.))*smoothstep(.25,.6,textureLod(uGur,vec3(q*3.1+s,.6),0.).a);
 return .42*dis-.9*b-.42*(1.-smoothstep(.02,.05,l));}
float izN(vec2 p){vec2 g=vec2(1.15,.62),i=floor(p/g),f=(fract(p/g)-.5)*g;vec3 r=fract(sin(vec3(dot(i,vec2(12.98,78.23)),dot(i,vec2(39.35,11.13)),dot(i,vec2(73.16,52.24))))*4375.5);
 if(r.z<.5)return 0.;f-=(r.xy-.5)*vec2(.4,.12);return izNal(f-vec2(.16,.085),1.)+izNal(f+vec2(.16,.085),-1.);}
`;
/** Ot örtüsünün ortalama rengi ve kuruluğu: 3–10 metrelik yamalar. Uzaktaki yer ile yakındaki ot aynı yamayı görür (cim.ts de kullanır). */
export const OT_RENK = /* glsl */ `uniform vec4 uOt;
float otKuru(vec2 p,float s){return smoothstep(.02,.5,uOt.y*1.35-textureLod(uGur,vec3(p*.033,.62),0.).g*.8+.14+s);}
float otSik(vec2 p){return textureLod(uGur,vec3(p*.085,.15),0.).r;}
// Haritadaki otun yamalarla çarpılmış sıklığı: yer, gölge ve yaprak aynı sayıyı okur
float otYog(float o,float si){return min(1.2,o*uOt.z*(.38+1.6*si));}
vec3 otOrta(float ku,float si){return mix(mix(vec3(.078,.085,.026),vec3(.1,.106,.033),si),mix(vec3(.15,.118,.062),vec3(.195,.156,.085),si),ku);}
uvec3 otRast(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 otHash(ivec2 c,int k){return vec3(otRast(uvec3(uint(c.x+32768),uint(c.y+32768),uint(k))))/4294967295.;}
`;
/** Öbeklerin durduğu ızgaranın karesi (m): yer, öbeğin dibindeki gölgeyi aynı kareden hesaplar. */
export const OT_KARE = 0.36;

/** Dizi dokunun katmanları: sahnenin kendi katmanları; ot tutan yerde, aralarında yoksa, kuru sap döküntüsü de iner. */
export function yerKatmanlari(v: SahneVeri, ayar: Mevsim, seviye: Seviye): string[] {
  // Baharda otun dibi yeşil sürgündür, yazın kuru sap
  const dip = ayar.kuru < 0.35 ? 'cayir' : 'ot';
  const L = v.zemin!.kat.map((k) => ayar.kat?.[k] ?? k).map((k) => (k === 'ot' ? dip : k));
  const dogal = L.some((k) => huy(k).ot > 0.04) && ayar.ot > 0;
  return dogal && seviye !== 'hafif' && !L.some((k) => k === 'ot' || k === 'cayir') ? [...L, dip] : L;
}

/** Zemin malzemesinin eki: dört katman iki dizi dokudan okunur. Telefonda normal dizisi inmez; kabartma, en ağır katmanın yüksekliğinden çıkar. */
export function zeminEk(v: SahneVeri, dizi: { r: T.Texture; n: T.Texture | null }, bilgi: YerBilgi, ayar: Mevsim, seviye: Seviye) {
  const n = v.zemin!.kat.length;
  const kat = yerKatmanlari(v, ayar, seviye).slice(0, n);
  const d4 = (f: (k: string) => number) => new T.Vector4(...([0, 1, 2, 3].map((i) => (kat[i] ? f(kat[i]!) : 0)) as [number, number, number, number]));
  const [A, G] = KABART[seviye];
  const nor = !!dizi.n;
  // Kuru sap döküntüsünün katmanı: toprağın üstüne tek tek sap düşürür
  const dk = seviye === 'hafif' ? -1 : yerKatmanlari(v, ayar, seviye).findIndex((k) => k === 'ot' || k === 'cayir');
  const birim: Record<string, { value: unknown }> = {
    zR: { value: dizi.r },
    ...(dizi.n ? { zN: { value: dizi.n } } : {}),
    zB: { value: d4((k) => 1 / (bilgi[k]?.boy ?? 2)) },
    zD: { value: d4((k) => huy(k).derin) },
    zP: { value: d4((k) => huy(k).toprak) },
    zE: { value: d4((k) => huy(k).egim) },
    zO: { value: d4((k) => huy(k).ot) },
    zM: { value: [0, 1, 2, 3].map((i) => new T.Vector4(...(bilgi[kat[i] ?? '']?.renk ?? [0.2, 0.2, 0.2]), bilgi[kat[i] ?? '']?.yuk ?? 0.5)) },
    zSu: { value: new T.Vector2(ayar.golcuk, v.deniz ? (v.deniz.y ?? 0) : -1e9) },
    uOt: { value: new T.Vector4(ayar.boy, ayar.kuru, ayar.ot, 0) },
    ...(ayar.pist ? { zI: { value: new T.Vector4(...ayar.pist) } } : {}),
  };
  const golcuk = ayar.golcuk > 0 || ayar.islak > 0 || v.hava?.some((h) => h.tur === 'yagmur');
  return {
    ad: `yer${n}${seviye[0]}${dk >= 0 ? dk : ''}${ayar.pist ? 'p' : ''}${golcuk ? 'g' : ''}`,
    birim,
    islak: true,
    tepe: (s: string) => 'attribute vec4 agirlik;varying vec4 vAg;\n' + s.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAg=agirlik;'),
    parca: (f: string) =>
      f
        .replace(
          'void main() {',
          `varying vec4 vAg;uniform highp sampler2DArray zR${nor ? ',zN' : ''};uniform highp sampler3D uGur;uniform sampler2D uYer,uTepe;uniform vec4 uYerAlan,uTepeAlan;uniform vec2 uYerTaban;uniform vec4 zB,zD,zP,zE,zO,zM[4];uniform vec2 zSu;
vec3 gYerN=vec3(0.,0.,1.),gYerD=vec3(0.);float gYerP=1.,gYerG=1.,gYerS=0.,gYerY=1.;
${OT_RENK}// Aynı karo göze batmasın: gürültü, kaydırılmış sekiz kopyadan ikisini seçip yüksekliğe göre karıştırır
void sec(vec2 p,int k,out vec2 a,out vec2 b,out float f){float l=textureLod(uGur,vec3(p*.017,.13+.23*float(k)),0.).r*9.,i=floor(l);f=smoothstep(.3,.7,l-i);a=fract(sin(vec2(i*12.989+float(k),i*78.233+2.))*437.58);b=fract(sin(vec2((i+1.)*12.989+float(k),(i+1.)*78.233+2.))*437.58);}
float yukOku(vec2 q,int k,vec2 a,vec2 b,float f,float l){float h=f<1.?textureLod(zR,vec3(q+a,k),l).a:0.;return f>0.?mix(h,textureLod(zR,vec3(q+b,k),l).a,f):h;}
${
  seviye === 'hafif'
    ? ''
    : `// Otun dibi: her öbek güneşin tersine düşen yumuşak bir gölge ve kendi dibinde karanlık bırakır
float otDip(vec2 p,float yog){vec2 g=p/${OT_KARE}-.5;ivec2 i=ivec2(floor(g));vec2 gy=-uGunesYon.xz/max(length(uGunesYon),.01)*${OT_KARE}*.42;float s=0.;
 for(int b=0;b<2;b++)for(int a=0;a<2;a++){ivec2 c=i+ivec2(a,b);vec3 h=otHash(c,0);if(yog<h.z*.92+.03)continue;vec2 q=p-(vec2(c)+.16+.68*h.xy)*${OT_KARE};vec2 e=q-gy*.75;s=max(s,max(exp(-dot(q,q)/.009),.8*exp(-dot(e,e)/.015)));}
 return s;}
`
}${ayar.pist ? IZ : ''}void main() {`,
        )
        .replace(
          '#include <map_fragment>',
          `{vec3 N0=normalize(vDunyaN),V=cameraPosition-vDunya;float uz=length(V);V/=uz;vec2 p=vDunya.xz,dx=dFdx(p),dy=dFdy(p);
  // Setin ve hendeğin yüzünde köşe normali yatık kalır; gerçek eğim üçgenin kendisinden okunur
  vec3 Ng=cross(dFdx(vDunya),dFdy(vDunya));Ng/=max(length(Ng),1e-9);Ng*=sign(dot(Ng,V));float ny=min(N0.y,abs(Ng.y)+.03);if(ny<N0.y-.12)N0=normalize(mix(N0,Ng*sign(Ng.y+1e-5),.8));
  // Haritanın dışında (uzak tepeler) ot, katmanın huyundan okunur
  vec4 y=vec4(0.,dot(vAg,zO)*(1.-.9*smoothstep(.5,.95,length(N0.xz)/max(N0.y,.05))),0.,0.);{vec2 q=(p-uYerAlan.xy)*uYerAlan.zw;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)y=mix(y,textureLod(uYer,q,0.),min(1.,8.*min(min(q.x,1.-q.x),min(q.y,1.-q.y))));}
  // Gürültü hacmi eğik bir düzlemle kesilir: düz kesitte ton 4,8 m'de bir yineleniyor, yüksekten düzenli benek okunuyordu
  vec4 g0=texture(uGur,vec3(p*.023,.4+dot(p,vec2(.0041,-.0057)))),g1=texture(uGur,vec3(p*.21,.7+dot(p,vec2(.0373,.0517)))),g2=texture(uGur,vec3(p*.9,.2+dot(p,vec2(-.157,.211))));
  float yakin=1.-smoothstep(16.,60.,uz);
  // Ağırlıklar: dik yerde kayalık katman, yolda toprak; sınırlar gürültüyle parçalanır
  float as=clamp(y.b*(.55+.9*g1.r),0.,1.),dik=(1.-smoothstep(.66,.86,ny));
  vec4 w=max(vAg+(vec4(g1.r,g1.g,g1.a,g2.r)-.5)*.55*min(vAg*4.,1.)*min((1.-vAg)*4.,1.),0.);
  w=mix(w,w*(.12+zP*1.1),as*step(.01,dot(zP,vec4(1.))));w+=dik*zE*1.6;
  // Kabartma: bakış ışını en ağır katmanın yüksekliğinde yürür
  int k0=0;float en=w.x;${[1, 2, 3].map((i) => (i < n ? `if(w[${i}]>en){en=w[${i}];k0=${i};}` : '')).join('')}
  ${
    A
      ? `float yk=(1.-smoothstep(5.,15.,uz))*smoothstep(.9,.97,ny)*smoothstep(.08,.4,V.y);
  if(yk>.01){vec2 a,b;float f;sec(p,k0,a,b,f);float o=zB[k0],dr=zD[k0]*yk*(1.-.55*as),l=log2(max(max(length(dx),length(dy))*o*1024.,1e-3))-.5,h=1.,t=1.;vec2 ad=-V.xz/max(V.y,.3)*dr/${A}.,q=p;
   for(int i=0;i<${A};i++){h=yukOku(q*o,k0,a,b,f,l);if(h>=t)break;q+=ad;t-=${(1 / A).toFixed(5)};}
   vec2 g=q-ad;float h1=yukOku(g*o,k0,a,b,f,l)-t-${(1 / A).toFixed(5)},h2=h-t;q=mix(q,g,clamp(h2/max(1e-4,h2-h1),0.,1.));p=q;
   ${
     G
       ? `if(uGunesYon.y>.02){float hh=yukOku(q*o,k0,a,b,f,l),gs=0.;vec2 gd=uGunesYon.xz/max(uGunesYon.y,.16)*dr;for(int i=1;i<=${G};i++){float r=float(i)/${G}.;r*=r;gs=max(gs,(yukOku((q+gd*r*(1.-hh))*o,k0,a,b,f,l)-hh-r*(1.-hh))*(1.-r*.5));}gYerG=1.-clamp(gs*5.,0.,.85)*yk;}`
       : ''
   }}`
      : ''
  }
  // Yakında doku bir düzeye yakın keskin okunur: alt kareler birleşirken titremesi süzülür
  float ince=mix(.55,1.,smoothstep(8.,28.,uz));vec4 K[${n}];vec3 M[${n}];float u=0.;
  ${Array.from(
    { length: n },
    (_, i) => `K[${i}]=vec4(0.);M[${i}]=vec3(0.,0.,1.);if(w[${i}]>.03){vec2 a,b,q=p*zB[${i}],X=dx*zB[${i}]*ince,Y=dy*zB[${i}]*ince;float f;sec(p,${i},a,b,f);vec4 s=vec4(0.);vec3 m=vec3(.5,.5,1.);
   if(f<1.){s=textureGrad(zR,vec3(q+a,${i}),X,Y);${nor ? `if(uz<70.)m=textureGrad(zN,vec3(q+a,${i}),X,Y).xyz;` : ''}}
   if(f>0.){vec4 s2=textureGrad(zR,vec3(q+b,${i}),X,Y);vec3 m2=vec3(.5,.5,1.);${nor ? `if(uz<70.)m2=textureGrad(zN,vec3(q+b,${i}),X,Y).xyz;` : ''}f=clamp(f+(s2.a-s.a)*1.6*f*(1.-f)*2.,0.,1.);s=mix(s,s2,f);m=mix(m,m2,f);}
   // Uzakta karo örgüsü okunmaz: ince doku kendi ortalamasına söner, yerini oranı tam olmayan iki döndürülmüş büyük ölçek alır
   ${
     seviye === 'hafif'
       ? `s.rgb=mix(s.rgb,zM[${i}].rgb,.8*smoothstep(8.,40.,uz));`
       : `float ml=max(.02,dot(zM[${i}].rgb,vec3(.33)));vec3 r=textureGrad(zR,vec3(mat2(.8,.6,-.6,.8)*q*.173,${i}),X*.173,Y*.173).rgb;float e=1.-yakin,o1=clamp(dot(r,vec3(.33))/ml,.5,1.7);
   if(e>.01){vec2 z=mat2(.29,-.957,.957,.29)*q*.0371;float o2=clamp(dot(textureGrad(zR,vec3(z,${i}),X*.0371,Y*.0371).rgb,vec3(.33))/ml,.55,1.6);s.rgb=mix(s.rgb,zM[${i}].rgb*o2,e*.85);}s.rgb*=mix(1.,o1,.25+.3*e);`
   }
   K[${i}]=s;M[${i}]=m*2.-1.;u=max(u,w[${i}]+s.a*.6);}`,
  ).join('\n  ')}
  // Yükseklikle karışım: taşın başı, çukurdaki toprağın üstünde kalır
  vec4 c=vec4(0.);vec3 nn=vec3(0.);float tt=0.;
  ${Array.from({ length: n }, (_, i) => `{float a=w[${i}]>.03?max(w[${i}]+K[${i}].a*.6-u+.16,0.):0.;c+=K[${i}]*a;nn+=M[${i}]*a;tt+=a;}`).join('')}
  c/=max(tt,1e-4);nn/=max(tt,1e-4);
  // Otun yeri: sıklık ve kuruluk yamaları
  float si=otSik(p),yog=otYog(y.g,si),ot=smoothstep(.06,.6,mix(yog,y.g*uOt.z*(.8+.3*si),1.-yakin)),kr=otKuru(p,0.);
  ${
    nor
      ? ''
      : `{float f=(1.-smoothstep(5.,12.,uz))*(1.-.65*ot);if(f>.01){vec2 a,b,X=dx*zB[k0],Y=dy*zB[k0];float g;sec(p,k0,a,b,g);vec2 q=p*zB[k0]+(g<.5?a:b);const float e=2./1024.;
   float h0=textureGrad(zR,vec3(q,k0),X,Y).a;nn.xy=clamp(vec2(h0-textureGrad(zR,vec3(q+vec2(e,0.),k0),X,Y).a,textureGrad(zR,vec3(q+vec2(0.,e),k0),X,Y).a-h0)*zD[k0]*zB[k0]/e*.8,-.5,.5)*f;}}`
  }
  ${
    dk < 0
      ? ''
      : `// Dipteki döküntü: ot varsa kalın, yanındaki toprakta tek tük sap; yolda ezilip gider
  {float di=(smoothstep(.02,.55,y.g)*.9+min(dot(vAg,zO)*3.,.3)*smoothstep(.35,.7,g1.r))*(1.-.75*as)*step(.05,dot(vAg,zO));if(di>.02&&uz<60.){const float o=${(1 / (bilgi[yerKatmanlari(v, ayar, seviye)[dk]!]?.boy ?? 1.5)).toFixed(4)};vec2 a,b,q=mat2(.95,.31,-.31,.95)*p*o,X=mat2(.95,.31,-.31,.95)*dx*o*ince,Y=mat2(.95,.31,-.31,.95)*dy*o*ince;float f;sec(p+7.,${dk},a,b,f);if(f>.5)a=b;vec4 s=textureGrad(zR,vec3(q+a,${dk}),X,Y);
   float e=mix(.92,.2,di)+(g2.r-.5)*.3,m=smoothstep(e,e+.14,s.a);c.rgb=mix(c.rgb*(1.-.35*smoothstep(e-.2,e,s.a)*(1.-m)),s.rgb,m);c.a=mix(c.a,max(c.a,.35+.65*s.a),m);${nor ? `nn=mix(nn,textureGrad(zN,vec3(q+a,${dk}),X,Y).xyz*2.-1.,m*.85);` : ''}}}
  // Göz hizasında kum tanesi: en ağır katmanın dört kat küçültülmüş kopyası
  {float f=1.-smoothstep(1.5,5.5,uz);if(f>.01){vec2 q=p*zB[k0]*4.3+.37,X=dx*zB[k0]*2.6,Y=dy*zB[k0]*2.6;vec4 s=textureGrad(zR,vec3(q,k0),X,Y);c.rgb*=mix(1.,clamp(dot(s.rgb,vec3(.33))/max(.02,dot(zM[k0].rgb,vec3(.33))),.5,1.6),.55*f);${nor ? 'nn.xy+=(textureGrad(zN,vec3(q,k0),X,Y).xy*2.-1.)*.7*f;' : ''}}}`
  }
  // Dik yamaç ve set yüzü: üstten serilen doku aşağı uzar; en baskın katman yandan da okunur
  {float f=(1.-smoothstep(.74,.9,ny));vec3 X=dFdx(vDunya),Y=dFdy(vDunya);if(f>.01){bool e=abs(N0.x)>abs(N0.z);vec3 s=vDunya*zB[k0];X*=zB[k0];Y*=zB[k0];vec2 a,b;float g;sec(s.xz/zB[k0],k0,a,b,g);
   vec4 c2=textureGrad(zR,vec3((e?s.zy:s.xy)+a,k0),e?X.zy:X.xy,e?Y.zy:Y.xy);vec2 m=${nor ? 'textureGrad(zN,vec3((e?s.zy:s.xy)+a,k0),e?X.zy:X.xy,e?Y.zy:Y.xy).xy*2.-1.' : 'vec2(0.)'};
   f=clamp(f+(c2.a-c.a)*f*(1.-f)*3.,0.,1.);c=mix(c,c2,f);nn=mix(nn,vec3(0.,0.,1.),f);gYerD=(e?vec3(0.,m.y,m.x):vec3(m.x,m.y,0.))*f;}}
  vec3 r=c.rgb;float h=c.a;
  // Geniş ton: kuru ve nemli yamalar, tozlu açık yerler; uzakta 30–80 metrelik dalga
  float l=dot(r,vec3(.3,.59,.11)),ge=(g0.r-.5)*.8+(g0.g-.5)*.5+(g1.r-.5)*.25,bd=1.+(1.-yakin)*.6*(textureLod(uGur,vec3(p*.0047,.85),0.).r-.5);r*=1.+ge*.62;r=mix(r,r*vec3(1.07,1.,.88),clamp(g0.b*1.3-.3,0.,1.)*.7);
  r*=bd;
  // Su toplayan çukur koyu kalır
  r*=1.-.22*clamp(y.a,0.,1.)*(.5+g1.g);
  // Yol: basılmış toprak düz, açık ve tozludur; taşların arası dolar
  r=mix(r,mix(vec3(l),r,.8)*(1.1+.25*g1.g),as*.55);nn.xy*=1.-.45*as;
  // Yumuşak inişli çıkışlı yüzey: alçak güneşte yerin düz levha olmadığı okunur
  vec2 dl=(g1.rg-.5)*.34+(g2.gr-.5)*.16*(1.-smoothstep(8.,30.,uz));nn.xy+=dl*(1.-.35*as);
  r*=mix(1.,clamp(1.+(h-zM[k0].a)*1.5,.4,1.6),.75*(1.-smoothstep(12.,45.,uz)));nn.xy*=1.+.6*(1.-smoothstep(4.,16.,uz));
  ${
    ayar.pist
      ? `{vec2 a=zI.xy,b=zI.zw-a;float L=length(b);b/=L;float s=dot(p-a,b),t=clamp(s,0.,L);vec2 q=p-a-b*t;float d=length(q);q/=max(d,.01);float ya=sign(dot(q,vec2(-b.y,b.x)));
   // Yol boyunca ve spinadan uzaklık: dönüşte direğin çevresinde kıvrılır; izler orada sıktır
   float al=-ya*(t+sign(s-t)*atan(abs(s-t),abs(dot(q,vec2(-b.y,b.x)))*d+.01)*d),don=smoothstep(16.,0.,min(t,L-t)),kuv=smoothstep(2.5,6.,d)*mix(1.,.3,smoothstep(17.,26.,d))*(1.-smoothstep(31.,34.,d));vec2 z=vec2(al,d),tg=vec2(-q.y,q.x);
   // Uzaktan: savrulan kumun geniş, kesik dalgaları
   float se=textureLod(uGur,vec3(d*.11,p*.016),0.).r*.55+g1.g*.45;r*=vec3(1.06,1.01,.97)*(1.+(se-.5)*.42*kuv);
   ${
     seviye === 'hafif'
       ? ''
       : `float px=max(length(dx),length(dy)),ki=kuv*(1.-smoothstep(.04,.14,px)),sk=mix(.42,.8,don);
   if(ki>.01){const float o=.006;float T0=izT(p,d,1.,sk)+.8*izT(p,d,-1.7,sk*.8),T1=izT(p,d+o,1.,sk)+.8*izT(p,d+o,-1.7,sk*.8);
    float na=(1.-smoothstep(.008,.03,px))*smoothstep(.3,.55,g1.b*.55+g0.r*.5),n0=0.;vec2 gn=vec2(0.);
    if(na>.01){n0=izN(z);gn=(vec2(izN(z+vec2(.006,0.)),izN(z+vec2(0.,.006)))-n0)/.006;}
    vec2 eg=(q*((T1-T0)/o*.0085)+(tg*gn.x+q*gn.y)*na*.016)*ki;nn.xy+=clamp(vec2(-eg.x,eg.y),-.7,.7);r*=1.+clamp(T0*.16+n0*na*.3,-.4,.16)*ki;h=clamp(h+(T0+n0*na)*.25*ki,0.,1.);}`
   }}`
      : ''
  }
  // Ot örtüsü: yakında dipteki kuru sap ve toprak görünür, uzaklaştıkça yaprakların ortalama rengi, öbeklerin açığı koyusu ve parlaması yere geçer
  if(ot>.01){vec3 og=otOrta(kr,si);
   // Çayır tek renk değildir: gür yer koyu, otlanmış ve cılız yer soluk; birkaç metrelik ve onlarca metrelik yamalar
   og=mix(og,og*vec3(1.22,1.08,.98),smoothstep(.35,.75,g0.b))*(1.+ge*1.15)*bd*mix(.82,1.12,smoothstep(.35,.62,g1.r));float uk=smoothstep(4.,34.,uz),ob=g2.r*.55+g1.g*.45;
   ${seviye === 'hafif' ? '' : `float yd=(1.-smoothstep(9.,17.,uz))*step(.02,yog);if(yd>.01)r*=1.-.5*yd*otDip(p,yog);r*=1.-.16*ot*(1.-uk);`}
   vec2 kb=(vec2(g2.g,g2.r)-.5)*.5+(g1.gr-.5)*.5;nn.xy+=kb*ot*uk*.8;
   // Alçaktan bakınca yaprakların yanı ve ucu, tepeden bakınca araları görünür
   og*=mix(.5+.95*smoothstep(.22,.75,ob),.82+.34*ob,.75*(1.-yakin))*mix(.74,1.12,1.-clamp(V.y*1.3,0.,1.));
   r=mix(r,og*mix(1.,.4+.6*l/max(.03,dot(zM[k0].rgb,vec3(.3,.59,.11))),1.-.6*uk),ot*mix(${seviye === 'hafif' ? '.45' : '.2+.28*(1.-kr)'},.82,uk));}
  // Islaklık: kıyı kumu, birikinti, yağmur
  float yks=vDunya.y-zSu.y,ky=1.-smoothstep(.06,.42+.3*g1.r,yks),nm=max(ky,uIslak*.85),sg=0.;
  ${
    golcuk
      ? `// Birikinti yalnız dümdüz yerde durur: kıyısı on beş santimde ıslak koyu çamura döner
  {float gol=max(zSu.x,uIslak*.55),cu=clamp(y.a*.55+.5,0.,1.)+(g0.g-.5)*.95+(g1.r-.5)*.34,e=1.17-gol*.62,dz=smoothstep(.9965,.9988,normalize(vDunyaN).y)*(1.-smoothstep(.25,.6,ot));sg=smoothstep(e,e+.07,cu+(.5-h)*.05)*dz;nm=max(nm,smoothstep(e-.2,e+.02,cu+(.5-h)*.1)*dz*.95);}
  if(sg>.01){vec3 R=reflect(-V,vec3(0.,1.,0.));float o=0.;for(int i=1;i<7;i++){vec3 q=vDunya+R*(float(i*i)*.55);vec2 t=(q.xz-uTepeAlan.xy)*uTepeAlan.zw;if(t.x>0.&&t.y>0.&&t.x<1.&&t.y<1.)o=max(o,smoothstep(-.1,.5,textureLod(uTepe,t,0.).r+uYerTaban.y-q.y));}gYerY=1.-.9*o;}`
      : ''
  }
  r*=mix(1.,.5,nm);r=mix(r,r*vec3(.42,.37,.3),sg);
  gYerP=mix(.97-.12*(1.-h)*.4,mix(.62,.34,h*.4),nm);gYerP=mix(gYerP,.04,sg);gYerS=sg;
  diffuseColor.rgb*=r;gYerN=normalize(nn+vec3(0.,0.,.001));}`,
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gYerP;')
        .replace('gSabit=sabitGolge(', 'gSabit=gYerG*sabitGolge(')
        .replace('*uYansima*clamp(', '*uYansima*gYerY*clamp(')
        .replace(
          '#include <normal_fragment_maps>',
          `{vec3 N=normalize(vDunyaN),X=normalize(vec3(1.,0.,0.)-N*N.x),Z=cross(X,N);vec3 q=normalize(X*gYerN.x-Z*gYerN.y+N*max(gYerN.z,.25)+gYerD);
  if(gYerS>.01){vec2 r=(texture(uGur,vec3(vDunya.xz*1.3,uZaman*.11)).rg-.5)*.03;q=normalize(mix(q,vec3(r.x,1.,r.y),gYerS));}normal=normalize((viewMatrix*vec4(q,0.)).xyz);}`,
        ),
  };
}

/** Zeminin ağı: 96 köşelik karolar, kamera arkasındaki karo çizilmez. */
export function* zeminAgi(g: ZeminAg, uv: [number, number, number, number], m: T.Material, ekle: (o: T.Mesh, geo: T.BufferGeometry) => void): Generator<void, void> {
  const { x: X, z: Z, h: H, w: W } = g;
  const [nx, nz] = [X.length, Z.length];
  const [ux, uy, uw, uh] = uv;
  const K = 96;
  for (let j0 = 0; j0 < nz - 1; j0 += K)
    for (let i0 = 0; i0 < nx - 1; i0 += K) {
      const w = Math.min(K, nx - 1 - i0) + 1;
      const h = Math.min(K, nz - 1 - j0) + 1;
      const P = new Float32Array(w * h * 3);
      const N = new Int8Array(w * h * 4);
      const U = new Uint16Array(w * h * 2);
      const G = new Uint8Array(w * h * 4);
      const I = new Uint16Array((w - 1) * (h - 1) * 6);
      let k = 0;
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++, k++) {
          const a = i0 + i;
          const c = j0 + j;
          const o = c * nx + a;
          P[3 * k] = X[a]!;
          P[3 * k + 1] = H[o]!;
          P[3 * k + 2] = Z[c]!;
          const al = Math.max(0, a - 1);
          const ar = Math.min(nx - 1, a + 1);
          const cu = Math.max(0, c - 1);
          const cd = Math.min(nz - 1, c + 1);
          const dx = (H[c * nx + ar]! - H[c * nx + al]!) / (X[ar]! - X[al]!);
          const dz = (H[cd * nx + a]! - H[cu * nx + a]!) / (Z[cd]! - Z[cu]!);
          const L = Math.hypot(dx, 1, dz);
          N[4 * k] = (-dx / L) * 127;
          N[4 * k + 1] = 127 / L;
          N[4 * k + 2] = (-dz / L) * 127;
          U[2 * k] = (ux + (a / (nx - 1)) * uw) * 65535;
          U[2 * k + 1] = (1 - uy - (c / (nz - 1)) * uh) * 65535;
          G.set(W.subarray(o * 4, o * 4 + 4), k * 4);
        }
      k = 0;
      for (let j = 0; j < h - 1; j++)
        for (let i = 0; i < w - 1; i++) {
          const a = j * w + i;
          I.set([a, a + w, a + 1, a + 1, a + w, a + w + 1], k);
          k += 6;
        }
      const q = new T.BufferGeometry();
      q.setAttribute('position', new T.BufferAttribute(P, 3));
      q.setAttribute('normal', new T.BufferAttribute(N, 4, true));
      q.setAttribute('uv1', new T.BufferAttribute(U, 2, true));
      q.setAttribute('agirlik', new T.BufferAttribute(G, 4, true));
      q.setIndex(new T.BufferAttribute(I, 1));
      const o = new T.Mesh(q, m);
      o.name = 'zemin';
      ekle(o, q);
      yield;
    }
}

/** Paylaşılan birimleri bağlar. */
export function haritaBagla(u: IsikBirimleri, h: YerHarita) {
  u.uYer.value = h.yer;
  u.uYerAlan.value.copy(h.alan);
  u.uYerTaban.value.set(h.taban, h.taban);
  u.uYerRenk.value = h.renk;
}
