// Belgesel sayfasının saf mantığı: senaryoyu düz bir "an" dizisine çevirir, izleme süresini hesaplar,
// harita izdüşümünü ve kamera geçişini (yakınlaş–kaydır–uzaklaş) verir. DOM'a dokunmaz; birim testli.
import { CHAPTERS, CLOSING, OPENING, VIEWS, type Beat, type Chapter, type LatLon, type MapView, type Stage, type VideoId, type ViewId } from './film';
import { SAHNELER } from './sahneler';

export type Item =
  | { kind: 'beat'; id: string; beat: Beat; chapter: Chapter | null; ci: number }
  | { kind: 'title'; id: string; chapter: Chapter; ci: number; first: Beat }
  /** Bölümün sonunda girilebilen sahneler; arkada bölümün son anı (`first`) durur. */
  | { kind: 'ic'; id: string; chapter: Chapter; ci: number; first: Beat; sahneler: IcSahne[] };

/** Bir sahne ve ona girilen noktalar: aynı yerin başka açıları ayrı düğme değil, tek sahnenin başlangıçlarıdır. */
export interface IcSahne {
  id: string;
  anlar: string[];
}
function icSahneler(beats: readonly Beat[]): IcSahne[] {
  const L: IcSahne[] = [];
  for (const { stage: s } of beats) {
    if (s.k !== 'sahne' || !SAHNELER[s.id]?.gez) continue;
    const v = L.find((x) => x.id === s.id);
    if (!v) L.push({ id: s.id, anlar: [s.an] });
    else if (!v.anlar.includes(s.an)) v.anlar.push(s.an);
  }
  return L;
}

/** Açılış (ci = -1), on yedi bölüm (her biri bir künye anıyla açılır, varsa sahneleriyle kapanır), kapanış (ci = CHAPTERS.length). */
export function buildItems(): Item[] {
  const out: Item[] = [];
  for (const b of OPENING) out.push({ kind: 'beat', id: b.id, beat: b, chapter: null, ci: -1 });
  CHAPTERS.forEach((ch, ci) => {
    out.push({ kind: 'title', id: `bolum-${ch.id}`, chapter: ch, ci, first: ch.beats[0] });
    for (const b of ch.beats) out.push({ kind: 'beat', id: b.id, beat: b, chapter: ch, ci });
    const sahneler = icSahneler(ch.beats);
    if (sahneler.length) out.push({ kind: 'ic', id: `sahneler-${ch.id}`, chapter: ch, ci, first: ch.beats[ch.beats.length - 1]!, sahneler });
  });
  for (const b of CLOSING) out.push({ kind: 'beat', id: b.id, beat: b, chapter: null, ci: CHAPTERS.length });
  return out;
}

/** Künye anında sahnede bir sonraki anın görüntüsü durur; çizimler o an gelir, künyede değil. */
export function stageOf(item: Item): Stage {
  if (item.kind === 'beat') return item.beat.stage;
  const s = item.first.stage;
  if (item.kind === 'ic') return s;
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
  }
}

/** Video uzunluğu (sn; 30 kare/sn). */
export const VIDEO_LEN: Record<VideoId, number> = { lorichs: 15.2 };

const words = (s?: string) => (s ? s.split(/\s+/).filter(Boolean).length : 0);

/** İzleme modunda bir anın ekranda kalma süresi (ms, 1× hızda): ~200 sözcük/dk + sahnenin kendi süresi. */
export function dwell(item: Item): number {
  if (item.kind === 'title') return 4200;
  if (item.kind === 'ic') return 5200 + item.sahneler.length * 700;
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
