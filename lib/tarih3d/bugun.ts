// Bugünkü şehir (Faz 13, K-74): OpenStreetMap bina izleri + GEM-15 yükseklik kestirimi. Veri
// `scripts/tarih3d/bugun.py` ile üretilir (public/tarih3d/bugun/<bölge>.<düzey>.bin); burada çözülür ve düz çatılı
// kütlelere çevrilir. Saf hesap (DOM yok): Web Worker'da çalışır (bugun.worker.ts), işçi açılamazsa ana iş
// parçacığında.
//
// Zaman şehrinde bu katman `BUGUN_GECIS` yılında temsilî apartmanların yerini alır. Bu bir veri katmanı
// değişimidir, binaların yapım yılı değil: OSM izlerinin çoğunda yapım yılı yok (kart bunu söyler).
import { ShapeUtils, Vector2 } from 'three';
import type { Card, SourceRef } from './kanit';
import { Heightfield, inPolygon } from './geo';
import type { Seviye } from '@/components/tarih3d/kalite';

export const BUGUN_GECIS = 1995;

/** Bugünkü binaların göründüğü yıllarda künyedeki atıf (ODbL 1.0 §4.3: veriyi gösteren her yerde). */
export const BUGUN_ATIF = 'bina izleri © OpenStreetMap katkıcıları (ODbL)';
export function bugunAtifi(yil: number): string | null {
  return yil >= BUGUN_GECIS ? BUGUN_ATIF : null;
}

/** Katmanın yükselme süresi (yıl). */
export const BUGUN_SURE = 4;

export const BUGUN_BOLGELERI = ['fatih', 'beyoglu', 'besiktas', 'uskudar', 'kadikoy', 'kuzey'] as const;
export type BugunBolge = (typeof BUGUN_BOLGELERI)[number];
export const BUGUN_DUZEYLERI = ['bina', 'ada', 'kaba', 'uzak'] as const;
export type BugunDuzey = (typeof BUGUN_DUZEYLERI)[number];

export const BUGUN_BOLGE_ADI: Record<BugunBolge, string> = {
  fatih: 'Tarihî Yarımada',
  beyoglu: 'Galata, Beyoğlu, Beşiktaş',
  besiktas: 'Boğaz’ın Avrupa kıyısı',
  uskudar: 'Üsküdar',
  kadikoy: 'Kadıköy',
  kuzey: 'Şişli, Kağıthane, Eyüp, Zeytinburnu',
};

export const DUZEY_ADI: Record<BugunDuzey, string> = {
  bina: 'bina bina',
  ada: 'ada (6 m’ye kadar sokaklar kapalı)',
  kaba: 'kaba ada (12 m’ye kadar sokaklar kapalı)',
  uzak: 'uzak kütle (24 m’ye kadar sokaklar kapalı)',
};

/**
 * Kalite seviyesine göre bölge düzeyleri (üçgen bütçesi docs/tarih-3b/arastirma/14). Hafif'te katman yok: temsilî
 * apartmanlar kalır (≤ 100k üçgen). Gölgeyi yalnız `bina` düzeyi düşürür. Her seviye bütün bölgeleri kapsar: katman
 * inince temsilî evlerin hepsi gizlenir (yarım kalan bölge boş görünmesin, çizim de azalsın).
 */
export const BUGUN_SECIMI: Record<Seviye, Partial<Record<BugunBolge, BugunDuzey>>> = {
  yuksek: { fatih: 'bina', beyoglu: 'bina', besiktas: 'ada', uskudar: 'ada', kadikoy: 'ada', kuzey: 'kaba' },
  dengeli: { fatih: 'ada', beyoglu: 'ada', besiktas: 'kaba', uskudar: 'kaba', kadikoy: 'kaba', kuzey: 'uzak' },
  hafif: {},
};

/**
 * Telefonda (dokunmatik ve dar ekran) Dengeli: tarihî yarımada ve Beyoğlu ada (kaba adada Eminönü tek blok olur),
 * gerisi uzak kütle (~275 bin üçgen; masaüstü Dengeli ~355 bin). Ölçüm: docs/raporlar/tarih-3b-faz-13.md.
 */
export const BUGUN_SECIMI_DAR: Partial<Record<BugunBolge, BugunDuzey>> = {
  fatih: 'ada',
  beyoglu: 'ada',
  besiktas: 'uzak',
  uskudar: 'uzak',
  kadikoy: 'uzak',
  kuzey: 'uzak',
};

export function bugunDosyalari(seviye: Seviye, dar = false): { bolge: BugunBolge; duzey: BugunDuzey; ad: string }[] {
  const s = dar && seviye === 'dengeli' ? BUGUN_SECIMI_DAR : BUGUN_SECIMI[seviye];
  return BUGUN_BOLGELERI.filter((b) => s[b]).map((b) => ({ bolge: b, duzey: s[b]!, ad: `${b}.${s[b]}.bin` }));
}

// ---------------------------------------------------------------- bölge ızgarası

/** Bölge ızgarası (scripts/tarih3d/bugun.py `bolge_izgarasi`): hücre başına bölge sırası. */
export type BolgeIzgarasi = { w: number; h: number; X0: number; Z0: number; hucre: number; veri: Uint8Array };

export function cozIzgara(buf: ArrayBuffer): BolgeIzgarasi {
  const b = new Uint8Array(buf);
  const dv = new DataView(buf);
  if (b.length < 22 || String.fromCharCode(b[0], b[1], b[2], b[3]) !== 'ISB1') throw new Error('bölge ızgarası tanınmadı');
  if (dv.getUint16(4, true) !== 1) throw new Error('bölge ızgarası sürümü');
  const w = dv.getUint16(6, true);
  const h = dv.getUint16(8, true);
  const iz = { w, h, X0: dv.getFloat32(10, true), Z0: dv.getFloat32(14, true), hucre: dv.getFloat32(18, true), veri: b.subarray(22) };
  if (iz.veri.length !== w * h) throw new Error('bölge ızgarası eksik');
  for (const v of iz.veri) if (v >= BUGUN_BOLGELERI.length) throw new Error('bölge ızgarasında tanınmayan bölge');
  return iz;
}

/** Noktanın bölgesi (ızgara dışı en yakın kenar hücresi). */
export function izgaraBolgesi(iz: BolgeIzgarasi, x: number, z: number): BugunBolge {
  const i = Math.min(iz.w - 1, Math.max(0, Math.floor((x - iz.X0) / iz.hucre)));
  const j = Math.min(iz.h - 1, Math.max(0, Math.floor((z - iz.Z0) / iz.hucre)));
  return BUGUN_BOLGELERI[iz.veri[j * iz.w + i]];
}

// ---------------------------------------------------------------- çözücü

export const SINIFLAR = ['konut', 'ticari', 'kamu', 'dini', 'sanayi', 'tarihi'] as const;
export const YUKSEKLIK_KAYNAGI = ['etiket', 'kat', 'gem', 'varsayilan'] as const;

export type BugunCozulen = {
  n: number;
  /** Bina başına: halka sayısı, yükseklik (m), sınıf, yükseklik kaynağı; ilk köşenin sırası. */
  halka: Uint8Array;
  yukseklik: Uint8Array;
  sinif: Uint8Array;
  kaynak: Uint8Array;
  /** Halkalar: her halkanın köşe sayısı, bütün köşeler art arda (x, z metre). */
  halkaBoy: Uint32Array;
  xz: Float32Array;
};

/** `bugun.py` ikili biçimini çözer (LEB128 varint, zigzag farklar). Bozuk veri hata atar. */
export function cozBugun(buf: ArrayBuffer): BugunCozulen {
  const b = new Uint8Array(buf);
  const dv = new DataView(buf);
  if (b.length < 19 || String.fromCharCode(b[0], b[1], b[2], b[3]) !== 'IST1') throw new Error('bugün verisi tanınmadı');
  const surum = dv.getUint16(4, true);
  if (surum !== 1) throw new Error(`bugün verisi sürümü ${surum}`);
  const n = dv.getUint32(6, true);
  const X0 = dv.getFloat32(10, true);
  const Z0 = dv.getFloat32(14, true);
  const adim = b[18] / 100;
  let o = 19;
  const vi = (): number => {
    let r = 0;
    let s = 0;
    for (;;) {
      if (o >= b.length) throw new Error('bugün verisi kesik');
      const c = b[o++];
      r += (c & 0x7f) * 2 ** s;
      s += 7;
      if (c < 0x80) return r;
    }
  };
  const zz = (v: number) => (v % 2 ? -(v + 1) / 2 : v / 2);
  const halka = new Uint8Array(n);
  const yukseklik = new Uint8Array(n);
  const sinif = new Uint8Array(n);
  const kaynak = new Uint8Array(n);
  const boylar: number[] = [];
  const xz: number[] = [];
  for (let i = 0; i < n; i++) {
    const nr = vi();
    halka[i] = nr;
    yukseklik[i] = b[o];
    const f = b[o + 1];
    o += 2;
    sinif[i] = f & 7;
    kaynak[i] = (f >> 3) & 3;
    for (let r = 0; r < nr; r++) {
      const nv = vi();
      boylar.push(nv);
      let px = 0;
      let pz = 0;
      for (let k = 0; k < nv; k++) {
        px += zz(vi());
        pz += zz(vi());
        xz.push(X0 + px * adim, Z0 + pz * adim);
      }
    }
  }
  if (o !== b.length) throw new Error('bugün verisi fazla bayt');
  return { n, halka, yukseklik, sinif, kaynak, halkaBoy: Uint32Array.from(boylar), xz: Float32Array.from(xz) };
}

// ---------------------------------------------------------------- ağ

/** Simge yapı alanı (zamanUret): döndürülmüş dikdörtgen; içindeki OSM binası çizilmez (yapının kendi modeli var). */
export type BugunAlan = { cx: number; cz: number; ry: number; lx: number; lz: number; hx: number; hz: number };

export type BugunGirdi = {
  heights: Float32Array;
  w: number;
  h: number;
  dosyalar: { bolge: BugunBolge; duzey: BugunDuzey; buf: ArrayBuffer }[];
  alanlar: BugunAlan[];
  /** Bugünkü kara halkaları (kiyilar.json `bugun`, çift-tek kuralı): arazide deniz görünen yerdeki (dolgu) bina ancak
   * bunların içindeyse kalır. */
  kara: (readonly (readonly [number, number])[])[];
};

export type BugunAg = {
  bolge: BugunBolge;
  duzey: BugunDuzey;
  /** Köşeler (x, y, z); her halka için önce taban, sonra çatı köşeleri. */
  position: Float32Array;
  /** Köşe başına: [taban y, gecikme 0–1]. */
  taban: Float32Array;
  /**
   * Köşe başına renk (RGBA 0–255; WebGPU'da üç bileşenli unorm8 yok): sınıf ve bina başına hafif ton. Alfa boyanmaz;
   * çatı köşesinde yükselişin başladığı yüksekliği taşır: tabandan `ZEMIN_ADIM` m adımlarla, binanın en yüksek köşe
   * zemininin biraz üstü (Faz 15 ek: yamaçta bina kısa bir temel olarak belirir, yarı gömülü kıymıklar görünmez).
   * Taban köşelerinde 0.
   */
  renk: Uint8Array;
  index: Uint32Array;
  bina: number;
  ucgen: number;
};

/** Yükselişin başladığı yükseklik alfa kanalında bu adımla (m, tabandan): 255 adım ≈ 38 m, en dik yamaca yeter. */
export const ZEMIN_ADIM = 0.15;
/**
 * Bina yükselmeye en yüksek köşesinin zemininden bu kadar yukarıda başlar (m): ilk karesinde yamaçta bile hiçbir yeri
 * toprağın içinde kalmaz; aşağı yanda kısa bir temel gibi görünür. Yükselişi başlamamış bina gölgelendiricide gizlidir.
 */
const ZEMIN_USTU = 0.3;

export type BugunCikti = { aglar: BugunAg[]; stats: { bina: number; atlanan: number; ucgen: number; ms: number } };

// Renk: açık taş/sıva; sınıfa göre küçük kayma (maket kalır, gürültü olmaz)
const SINIF_RENK: readonly (readonly [number, number, number])[] = [
  [214, 208, 196], // konut
  [206, 203, 196], // ticari
  [212, 204, 186], // kamu
  [222, 206, 172], // dini
  [190, 188, 182], // sanayi
  [224, 206, 168], // tarihi
];

function alanda(alanlar: readonly BugunAlan[], x: number, z: number): boolean {
  for (const a of alanlar) {
    const dx = x - a.cx;
    const dz = z - a.cz;
    const c = Math.cos(a.ry);
    const s = Math.sin(a.ry);
    // dünya → yapının yerel ekseni (zamanUret tabanEnAz'ın tersi)
    const lx = dx * c - dz * s - a.lx;
    const lz = dx * s + dz * c - a.lz;
    if (Math.abs(lx) <= a.hx && Math.abs(lz) <= a.hz) return true;
  }
  return false;
}

/** Çift-tek kuralıyla bugünkü karada mı (iç halkalar göl ve koy). */
function karada(kara: BugunGirdi['kara'], x: number, z: number): boolean {
  let n = 0;
  for (const h of kara) if (inPolygon(x, z, h)) n++;
  return n % 2 === 1;
}

function hash01(x: number, z: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/** Bir dosyanın binalarını düz çatılı kütlelere çevir. */
export function bugunAgi(
  c: BugunCozulen,
  hf: Heightfield,
  bolge: BugunBolge,
  duzey: BugunDuzey,
  alanlar: readonly BugunAlan[],
  kara: BugunGirdi['kara'],
): { ag: BugunAg; atlanan: number } {
  // önce boyları say
  let kose = 0;
  let tri = 0;
  for (let r = 0; r < c.halkaBoy.length; r++) kose += c.halkaBoy[r];
  const pos = new Float32Array(kose * 2 * 3);
  const taban = new Float32Array(kose * 2 * 2);
  const renk = new Uint8Array(kose * 2 * 4);
  const idx: number[] = [];
  let v = 0; // yazılan köşe
  let atlanan = 0;
  let bina = 0;
  let h0 = 0; // halka sırası
  let k0 = 0; // köşe sırası (xz içinde)
  const arazi = (x: number, z: number): number => {
    const t = hf.at(x, z);
    return t < 0.8 ? 1.5 : t;
  };
  for (let i = 0; i < c.n; i++) {
    const nr = c.halka[i];
    const halkalar: { k: number; n: number }[] = [];
    for (let r = 0; r < nr; r++) {
      halkalar.push({ k: k0, n: c.halkaBoy[h0 + r] });
      k0 += c.halkaBoy[h0 + r];
    }
    h0 += nr;
    const dis = halkalar[0];
    if (!dis || dis.n < 3) {
      atlanan++;
      continue;
    }
    // merkez (dış halkanın köşe ortalaması), arazi
    let cx = 0;
    let cz = 0;
    let tMin = Infinity;
    let tMax = -Infinity;
    let tSum = 0;
    for (let k = 0; k < dis.n; k++) {
      const x = c.xz[(dis.k + k) * 2];
      const z = c.xz[(dis.k + k) * 2 + 1];
      cx += x;
      cz += z;
      const t = arazi(x, z);
      tMin = Math.min(tMin, t);
      tMax = Math.max(tMax, t);
      tSum += t;
    }
    cx /= dis.n;
    cz /= dis.n;
    // simge yapının alanında ya da denizde (bugünkü kara parçalarının dışında) kalan binayı atla
    const hm = hf.at(cx, cz);
    if (alanda(alanlar, cx, cz) || (hm < 0.8 && !karada(kara, cx, cz))) {
      atlanan++;
      continue;
    }
    const tOrt = tSum / dis.n;
    const tab = tMin - 1.2;
    const cati = tOrt + c.yukseklik[i];
    // yükselişin başladığı çatı yüksekliği (tabandan, alfa adımlarıyla; çatıyı geçmez)
    const basla = Math.max(0, Math.min(255, Math.floor((cati - tab) / ZEMIN_ADIM), Math.ceil((tMax + ZEMIN_USTU - tab) / ZEMIN_ADIM)));
    const gecikme = hash01(Math.round(cx / 60), Math.round(cz / 60)) * 0.7 + hash01(cx, cz) * 0.3;
    const ton = 0.94 + hash01(cz, cx) * 0.1;
    const rgb = SINIF_RENK[c.sinif[i]] ?? SINIF_RENK[0];
    bina++;
    // halkaları yaz: taban köşeleri [v, v+n), çatı köşeleri [v+n, v+2n)
    const cont: Vector2[] = [];
    const holes: Vector2[][] = [];
    const halkaV: number[] = [];
    for (let r = 0; r < halkalar.length; r++) {
      // art arda yinelenen köşeleri at (0,5 m ızgarada çakışabilir; earcut'un uç ayıklaması sırayı kaydırmasın)
      const ham: [number, number][] = [];
      for (let q = 0; q < halkalar[r].n; q++) {
        const x = c.xz[(halkalar[r].k + q) * 2];
        const z = c.xz[(halkalar[r].k + q) * 2 + 1];
        const son = ham[ham.length - 1];
        if (!son || son[0] !== x || son[1] !== z) ham.push([x, z]);
      }
      while (ham.length > 1 && ham[0][0] === ham[ham.length - 1][0] && ham[0][1] === ham[ham.length - 1][1]) ham.pop();
      const n = ham.length;
      if (n < 3) {
        halkaV.push(-1);
        continue;
      }
      halkaV.push(v);
      const pts: Vector2[] = [];
      for (let q = 0; q < n; q++) {
        const [x, z] = ham[q];
        for (const [vv, y, za] of [
          [v + q, tab, 0],
          [v + n + q, cati, basla],
        ] as const) {
          pos[vv * 3] = x;
          pos[vv * 3 + 1] = y;
          pos[vv * 3 + 2] = z;
          taban[vv * 2] = tab;
          taban[vv * 2 + 1] = gecikme;
          renk[vv * 4] = Math.min(255, rgb[0] * ton);
          renk[vv * 4 + 1] = Math.min(255, rgb[1] * ton);
          renk[vv * 4 + 2] = Math.min(255, rgb[2] * ton);
          renk[vv * 4 + 3] = za;
        }
        pts.push(new Vector2(x, z));
      }
      // duvarlar: her kenar iki üçgen, yüzü dışa (avluda avluya) baksın. (x, z) düzleminde alanı artı olan halka
      // haritada (kuzey yukarı) saat yönünde döner: dışı yürüyüş yönünün solunda.
      const solaBak = ShapeUtils.isClockWise(pts) !== (r === 0);
      for (let q = 0; q < n; q++) {
        const a = v + q;
        const b2 = v + ((q + 1) % n);
        const at = a + n;
        const bt = b2 + n;
        if (solaBak) idx.push(a, bt, b2, a, at, bt);
        else idx.push(a, b2, bt, a, bt, at);
        tri += 2;
      }
      if (r === 0) cont.push(...pts);
      else holes.push(pts);
      v += 2 * n;
    }
    if (halkaV[0] < 0) continue;
    // çatı: earcut (deliklerle)
    const faces = ShapeUtils.triangulateShape(cont, holes);
    // triangulateShape köşeleri [dış, delik1, delik2…] sırasıyla numaralar
    const harita: number[] = [];
    harita.push(...cont.map((_, q) => halkaV[0] + cont.length + q));
    let hi = 0;
    for (let r = 1; r < halkalar.length; r++) {
      if (halkaV[r] < 0) continue;
      const hn = holes[hi++].length;
      for (let q = 0; q < hn; q++) harita.push(halkaV[r] + hn + q);
    }
    for (const f of faces) {
      const [p0, p1, p2] = [harita[f[0]], harita[f[1]], harita[f[2]]];
      // çatı yukarı baksın: (p1 − p0) × (p2 − p0) y bileşeni artı olmalı
      const x1 = pos[p1 * 3] - pos[p0 * 3];
      const z1 = pos[p1 * 3 + 2] - pos[p0 * 3 + 2];
      const x2 = pos[p2 * 3] - pos[p0 * 3];
      const z2 = pos[p2 * 3 + 2] - pos[p0 * 3 + 2];
      if (z1 * x2 - x1 * z2 >= 0) idx.push(p0, p1, p2);
      else idx.push(p0, p2, p1);
      tri++;
    }
  }
  const usedV = v;
  return {
    ag: {
      bolge,
      duzey,
      position: pos.slice(0, usedV * 3),
      taban: taban.slice(0, usedV * 2),
      renk: renk.slice(0, usedV * 4),
      index: Uint32Array.from(idx),
      bina,
      ucgen: tri,
    },
    atlanan,
  };
}

/** Bütün dosyalar (işçide). */
export function bugunUret(g: BugunGirdi): BugunCikti {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const hf = new Heightfield(g.w, g.h, g.heights);
  const aglar: BugunAg[] = [];
  let atlanan = 0;
  for (const d of g.dosyalar) {
    const { ag, atlanan: a } = bugunAgi(cozBugun(d.buf), hf, d.bolge, d.duzey, g.alanlar, g.kara);
    aglar.push(ag);
    atlanan += a;
  }
  const ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
  return {
    aglar,
    stats: { bina: aglar.reduce((s, a) => s + a.bina, 0), atlanan, ucgen: aglar.reduce((s, a) => s + a.ucgen, 0), ms: Math.round(ms) },
  };
}

export function bugunAktarilacaklar(o: BugunCikti): ArrayBuffer[] {
  return o.aglar.flatMap((a) => [a.position.buffer, a.taban.buffer, a.renk.buffer, a.index.buffer]) as ArrayBuffer[];
}

// ---------------------------------------------------------------- kart

export const BUGUN_KAYNAKLARI: Record<string, SourceRef> = {
  osm: {
    id: 'osm',
    kind: 'veri',
    title: 'OpenStreetMap katkıcıları, bina izleri (ODbL 1.0), BBBike İstanbul özütü, Aralık 2026',
    date: '2026',
    url: 'https://www.openstreetmap.org/copyright',
  },
  gem15: {
    id: 'gem15',
    kind: 'veri',
    title: 'GEM-15 v1.1, 15 m yüzey ve zemin yükseltisi (Google, CC BY 4.0): bina yüksekliği = yüzey − zemin, iz içinde ortanca',
    date: '2022–2024',
    url: 'https://developers.google.com/earth-engine/datasets/catalog/projects_climate-and-sustainability_assets_gem-15_v1_1',
  },
};

/** Bugünkü dokunun sınıf kartı (bütün binalar paylaşır). */
export function bugunKarti(duzey?: BugunDuzey): Card {
  const ada = duzey && duzey !== 'bina';
  return {
    id: 'bugun:doku',
    name: 'Bugünkü şehir: bina izleri',
    period: { from: BUGUN_GECIS, to: 2026 },
    state: 'bakımlı',
    claims: [
      { aspect: 'yer', level: 'ayakta', sources: ['osm'], why: 'Bina izleri OpenStreetMap’ten; bugün duran yapılar.' },
      {
        aspect: 'plan',
        level: ada ? 'temsilî' : 'ayakta',
        sources: ['osm'],
        why: ada ? `Bu kalite seviyesinde binalar ${DUZEY_ADI[duzey!]} olarak birleşik.` : 'İzler 0,6 m sadeleştirildi.',
      },
      {
        aspect: 'yükseklik',
        level: 'güçlü tahmin',
        sources: ['osm', 'gem15'],
        why: 'Etiket varsa etiketten (%9), yoksa uydudan ölçülen yüzey ile zemin farkından (%85; 15 m ızgara, küçük binada kaba); kalanı iki kat sayıldı (%6).',
      },
      { aspect: 'biçim', level: 'temsilî', sources: [], why: 'Düz çatılı kütle; cephe, çatı biçimi ve renk gösterilmiyor.' },
    ],
    summary: `${BUGUN_GECIS}’ten sonra temsilî apartmanların yerini bugünkü binaların izleri alır. Bu bir veri katmanı değişimidir: binaların yapım yılı çoğunda bilinmiyor.`,
    isClass: true,
    // 1995–2025 arasında da bugünkü izler çizilir: o yıl olmayan binalar da görünür
    etiketler: ['bugünden'],
    origin: { method: 'kuralla', tool: 'scripts/tarih3d/bugun.py · lib/tarih3d/bugun.ts' },
  };
}
