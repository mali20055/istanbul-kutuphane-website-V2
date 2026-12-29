// Belgesel sayfasının saf mantığı: senaryoyu düz bir "an" dizisine çevirir, izleme süresini hesaplar,
// harita izdüşümünü ve kamera geçişini (yakınlaş–kaydır–uzaklaş) verir. DOM'a dokunmaz; birim testli.
import { CHAPTERS, CLOSING, OPENING, VIEWS, type Beat, type Chapter, type LatLon, type MapView, type Stage, type VideoId, type ViewId } from './film';

export type Item =
  | { kind: 'beat'; id: string; beat: Beat; chapter: Chapter | null; ci: number }
  | { kind: 'title'; id: string; chapter: Chapter; ci: number; first: Beat };

/** Açılış (ci = -1), on yedi bölüm (her biri bir künye anıyla açılır), kapanış (ci = CHAPTERS.length). */
export function buildItems(): Item[] {
  const out: Item[] = [];
  for (const b of OPENING) out.push({ kind: 'beat', id: b.id, beat: b, chapter: null, ci: -1 });
  CHAPTERS.forEach((ch, ci) => {
    out.push({ kind: 'title', id: `bolum-${ch.id}`, chapter: ch, ci, first: ch.beats[0] });
    for (const b of ch.beats) out.push({ kind: 'beat', id: b.id, beat: b, chapter: ch, ci });
  });
  for (const b of CLOSING) out.push({ kind: 'beat', id: b.id, beat: b, chapter: null, ci: CHAPTERS.length });
  return out;
}

/** Künye anında sahnede bir sonraki anın görüntüsü durur; çizimler o an gelir, künyede değil. */
export function stageOf(item: Item): Stage {
  if (item.kind === 'beat') return item.beat.stage;
  const s = item.first.stage;
  if (s.k !== 'harita') return s;
  // Bölüm başlığında harita sessiz durur: çizilecek katmanlar ve yer adları ilk perdede gelir.
  return { ...s, layers: (s.layers ?? []).filter((l) => !s.draw?.includes(l)), draw: undefined, marks: undefined };
}

/** Aynı anahtarı taşıyan ardışık anlar sahnede aynı katmanı paylaşır (harita ve silüet hep tek). */
export function sceneKey(s: Stage): string {
  switch (s.k) {
    case 'harita':
      return 'map';
    case 'siluet':
      return 'sil';
    case 'video':
      return `video:${s.v}`;
    case 'gorsel':
      return `img:${s.img}`;
    case 'grafik':
      return `chart:${s.g}`;
    case 'adlar':
      return `names:${s.set}`;
    case 'acilis':
    case 'epigraf':
      return 'opening';
    case 'sahne':
      return 'sahne';
    case 'atlas':
      return 'map';
    default:
      return s.k;
  }
}

/** Video uzunlukları (sn; scripts/tarih: 30 kare/sn) ve son karelerinin haritadaki karşılığı. */
export const VIDEO_LEN: Record<VideoId, number> = { ucus: 12, bogaz: 8, gemiler: 10, lorichs: 15.2 };
/** Son kare: tam tepeden, kuzey yukarıda; h = görüntünün dikey kapsamı (m). FOV 38°: h = 2·irtifa·tan 19°. */
export const VIDEO_END: Partial<Record<VideoId, { c: LatLon; h: number }>> = {
  ucus: { c: [41.022, 28.97], h: 7575 },
  bogaz: { c: [41.0868, 29.0618], h: 5922 },
  gemiler: { c: [41.0325, 28.981], h: 3719 },
};

const words = (s?: string) => (s ? s.split(/\s+/).filter(Boolean).length : 0);

/** İzleme modunda bir anın ekranda kalma süresi (ms, 1× hızda): ~200 sözcük/dk + sahnenin kendi süresi. */
export function dwell(item: Item): number {
  if (item.kind === 'title') return 4200;
  const b = item.beat;
  const n = words(b.text) + words(b.quote?.t) + words(b.card?.t) * 0.8 + words(b.note) * 0.5;
  let ms = 2600 + (n / 200) * 60_000;
  if (b.stage.k === 'video') ms = Math.max(ms, VIDEO_LEN[b.stage.v] * 1000 + 900);
  if (b.stage.k === 'harita' && b.stage.draw?.length) ms = Math.max(ms, 7000);
  if (b.stage.k === 'sahne') ms = Math.max(ms, 11000);
  ms = Math.max(ms, b.hold ?? 0, 5200);
  return Math.round(ms);
}

export function totalMinutes(items: Item[]): number {
  return Math.round(items.reduce((a, it) => a + dwell(it), 0) / 60_000);
}

/** *italik*, **kalın** → parçalar. Paragraflar ayrıca \n\n ile bölünür. */
export type Run = { t: string; i?: boolean; b?: boolean };
export function parseRuns(s: string): Run[] {
  const out: Run[] = [];
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let last = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > last) out.push({ t: s.slice(last, m.index) });
    out.push(m[1] ? { t: m[1], b: true } : { t: m[2], i: true });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ t: s.slice(last) });
  return out;
}

// --- Harita izdüşümü: Web Mercator, z14 pikseli = 1 dünya birimi (≈ 7,2 m), köken karo (9507, 6139) ---
export const WORLD = { z: 14, x0: 9507 * 256, y0: 6139 * 256 } as const;
const N = 2 ** WORLD.z * 256;

export function project([lat, lon]: LatLon): [number, number] {
  const x = ((lon + 180) / 360) * N - WORLD.x0;
  const r = (lat * Math.PI) / 180;
  const y = ((1 - Math.asinh(Math.tan(r)) / Math.PI) / 2) * N - WORLD.y0;
  return [x, y];
}

/** Bir dünya biriminin metre karşılığı (enlemde). */
export function metersPerUnit(lat: number): number {
  return (40075016.686 * Math.cos((lat * Math.PI) / 180)) / N;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Kamera: dünyada merkez (cx, cy) ve güvenli dikdörtgende görünen dünya genişliği (vw). */
export interface Cam {
  cx: number;
  cy: number;
  vw: number;
}

const viewOf = (id: ViewId | MapView): MapView => (typeof id === 'string' ? VIEWS[id] : id);

/** Görünümü güvenli alana sığdır (içine al). Adı bilinen görünüm ya da doğrudan bir çerçeve (kapanış haritası). */
export function fitView(id: ViewId | MapView, safe: Rect): Cam {
  const v = viewOf(id);
  const [cx, cy] = project(v.c);
  const mpu = metersPerUnit(v.c[0]);
  const w = v.w / mpu;
  const h = v.h / mpu;
  const s = Math.min(safe.w / w, safe.h / h);
  return { cx, cy, vw: safe.w / s };
}

/** Videonun son karesi: görüntü `cover` ile alanı kaplar; harita aynı çerçeveden başlar. */
export function camFromVideoEnd(v: VideoId, area: Rect, safe: Rect): Cam | null {
  const e = VIDEO_END[v];
  if (!e) return null;
  const [x, y] = project(e.c);
  const dispH = Math.max(area.h, (area.w * 9) / 16);
  const s = dispH / (e.h / metersPerUnit(e.c[0]));
  // Videonun merkezi alanın merkezinde; kamera merkezi güvenli alanın merkezinde olduğundan kaydır.
  const cx = x + (safe.x + safe.w / 2 - (area.x + area.w / 2)) / s;
  const cy = y + (safe.y + safe.h / 2 - (area.y + area.h / 2)) / s;
  return { cx, cy, vw: safe.w / s };
}

/** En geniş altlığın (z11) kenar yumuşatması dışında kalan, güvenle gösterilebilen dünya alanı. */
const MAP_BOUNDS = { x0: -4864 + 900, x1: -4864 + 12288 - 900, y0: -6912 + 900, y1: -6912 + 12288 - 900 } as const;

/**
 * Görünümü sığdır ve altlığın içinde tut: ekranın bir kenarı haritanın dışına taşıyorsa görünüm o kadar
 * kaydırılır. Kaydırma, sığdırılan alanı (görünümün kendi en-boyuyla) ekrandan çıkarmayacak kadarla sınırlıdır;
 * harita ekrandan küçükse dokunulmaz.
 */
export function fitCam(id: ViewId | MapView, safe: Rect, vw: number, vh: number): Cam {
  const c = fitView(id, safe);
  const v = viewOf(id);
  const mpu = metersPerUnit(v.c[0]);
  const s = safe.w / c.vw;
  const axis = (center: number, size: number, sCenter: number, boxPx: number, bLo: number, bHi: number) => {
    const lo = center - sCenter / s; // ekranın sol/üst kenarındaki dünya konumu
    const hi = center + (size - sCenter) / s;
    if (hi - lo >= bHi - bLo) return center;
    const d = lo < bLo ? bLo - lo : hi > bHi ? bHi - hi : 0;
    if (!d) return center;
    // d > 0: içerik ekranda sola/yukarı kayar; d < 0: sağa/aşağı. Sığdırılan kutu ekranda kalsın.
    const room = d > 0 ? (sCenter - boxPx / 2) / s : (size - sCenter - boxPx / 2) / s;
    return center + Math.sign(d) * Math.min(Math.abs(d), Math.max(0, room));
  };
  return {
    cx: axis(c.cx, vw, safe.x + safe.w / 2, (v.w / mpu) * s, MAP_BOUNDS.x0, MAP_BOUNDS.x1),
    cy: axis(c.cy, vh, safe.y + safe.h / 2, (v.h / mpu) * s, MAP_BOUNDS.y0, MAP_BOUNDS.y1),
    vw: c.vw,
  };
}

/** Kameradan ekrana: ölçek ve öteleme (dünya → ekran: X = tx + x·s). */
export function camTransform(c: Cam, safe: Rect): { s: number; tx: number; ty: number } {
  const s = safe.w / c.vw;
  return { s, tx: safe.x + safe.w / 2 - c.cx * s, ty: safe.y + safe.h / 2 - c.cy * s };
}

/**
 * Yakınlaş–kaydır geçişi (van Wijk & Nuij 2003, d3.interpolateZoom ile aynı): uzak iki görünüm arasında önce
 * uzaklaşır, kayar, sonra yaklaşır. `ms`: önerilen süre.
 */
export function zoomPath(a: Cam, b: Cam): { at: (t: number) => Cam; ms: number } {
  const rho = Math.SQRT2;
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  const d2 = dx * dx + dy * dy;
  if (d2 < 1e-9) {
    const S = Math.log(b.vw / a.vw) / rho;
    return { at: (t) => ({ cx: a.cx + t * dx, cy: a.cy + t * dy, vw: a.vw * Math.exp(rho * t * S) }), ms: Math.abs(S) * 1000 };
  }
  const d1 = Math.sqrt(d2);
  const b0 = (b.vw * b.vw - a.vw * a.vw + 4 * d2) / (2 * a.vw * 2 * d1);
  const b1 = (b.vw * b.vw - a.vw * a.vw - 4 * d2) / (2 * b.vw * 2 * d1);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
  const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const S = (r1 - r0) / rho;
  const at = (t: number): Cam => {
    if (t >= 1) return b;
    const s = t * S;
    const c0 = Math.cosh(r0);
    const u = (a.vw / (2 * d1)) * (c0 * Math.tanh(rho * s + r0) - Math.sinh(r0));
    return { cx: a.cx + u * dx, cy: a.cy + u * dy, vw: (a.vw * c0) / Math.cosh(rho * s + r0) };
  };
  return { at, ms: Math.abs(S) * 1000 };
}

/** Bölüm künyesinde ve kenar çizelgesinde kullanılan kısa etiket. */
export function chapterLabel(ch: Chapter): string {
  return `${ch.num} · ${ch.short}`;
}

/**
 * Harita altlıkları (dünya birimiyle [x, y, genişlik, yükseklik]; `px`: dosyanın genişliği); dosyalar
 * public/tarih/harita. Hemen yüklenen kaba katmandır; ayrıntıyı üstteki karolar (TILE_LEVELS) verir.
 */
export const RASTERS = [
  { id: 'z11', r: [-4864, -6912, 12288, 12288], px: 1024 },
  { id: 'z13', r: [-768, -3840, 4096, 6144], px: 1024 },
  { id: 'z14', r: [0, 0, 1536, 1280], px: 1536 },
  { id: 'dar', r: [1280, -1024, 1280, 1280], px: 1280 },
] as const;

/** Karo kenarı (px). */
export const TILE = 1024;
/**
 * Ayrıntı karoları (scripts/tarih/harita/tiles.py): dört altlık her düzeyde tek görüntüde birleşik.
 * `d`: yoğunluk (px/birim), `r`: düzeyin bölgesi, `edge`: bölge kenarındaki saydam şerit (birim; altında alt
 * düzey görünmeli). Dosya: public/tarih/harita/t/<düzey>/<sütun>-<satır>.avif
 */
export const TILE_LEVELS = [
  { d: 0.25, r: [-4864, -6912, 12288, 12288], edge: 880 },
  { d: 0.5, r: [-4864, -6912, 12288, 12288], edge: 880 },
  { d: 1, r: [-768, -3840, 4096, 6144], edge: 280 },
  { d: 2, r: [0, -1024, 2560, 2304], edge: 64 },
  { d: 4, r: [0, -1024, 2560, 2304], edge: 64 },
] as const;

export interface MapTile {
  key: string;
  src: string;
  level: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Gereken yoğunluğa (ekran pikseli / dünya birimi) yetecek en seyrek düzey; görüntü en çok ~1,35 kat büyür. */
export function tileLevel(need: number): number {
  const i = TILE_LEVELS.findIndex((l) => l.d * 1.35 >= need);
  return i < 0 ? TILE_LEVELS.length - 1 : i;
}

type Box4 = [number, number, number, number]; // x0, y0, x1, y1

/**
 * Görünen dünya kutusu için yüklenecek karolar (alttan üste sırayla): seçilen düzeyin karoları, bu düzeyin
 * bölgesi dışında kalan (ya da kenar şeridine düşen) yerler için de alt düzeylerinki.
 */
export function mapTiles(view: Box4, need: number): MapTile[] {
  const top = tileLevel(need);
  const out: MapTile[] = [];
  const inner = (i: number): Box4 => {
    const { r, edge } = TILE_LEVELS[i];
    return [r[0] + edge, r[1] + edge, r[0] + r[2] - edge, r[1] + r[3] - edge];
  };
  for (let li = top; li >= 0; li--) {
    const { d, r } = TILE_LEVELS[li];
    const covers: Box4[] = [];
    for (let k = li + 1; k <= top; k++) covers.push(inner(k));
    const span = TILE / d;
    const x0 = Math.max(view[0], r[0]);
    const y0 = Math.max(view[1], r[1]);
    const x1 = Math.min(view[2], r[0] + r[2]);
    const y1 = Math.min(view[3], r[1] + r[3]);
    if (x0 >= x1 || y0 >= y1) continue;
    for (let c = Math.floor((x0 - r[0]) / span); c * span + r[0] < x1; c++) {
      for (let row = Math.floor((y0 - r[1]) / span); row * span + r[1] < y1; row++) {
        const tx = r[0] + c * span;
        const ty = r[1] + row * span;
        const w = Math.min(span, r[0] + r[2] - tx);
        const h = Math.min(span, r[1] + r[3] - ty);
        // Karonun görünen parçası üst düzeylerden birinin dolu iç bölgesindeyse gerek yok.
        const v: Box4 = [Math.max(tx, view[0]), Math.max(ty, view[1]), Math.min(tx + w, view[2]), Math.min(ty + h, view[3])];
        if (covers.some((k) => v[0] >= k[0] && v[1] >= k[1] && v[2] <= k[2] && v[3] <= k[3])) continue;
        out.push({ key: `${li}/${c}-${row}`, src: `/tarih/harita/t/${li}/${c}-${row}.avif`, level: li, x: tx, y: ty, w, h });
      }
    }
  }
  return out.reverse();
}
