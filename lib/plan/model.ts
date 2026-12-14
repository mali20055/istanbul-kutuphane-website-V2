// Kütüphane planı (K-30): odanın kuşbakışı yerleşimi + her dolabın ön görünüşü. 3D bu veriden üretilir.
//
// Modüler yapı (gerçek dolaplar orantısız olduğu için):
//   Parça (dolap)  → bir ya da iki yüz (ön / arka: H adalar iki yüzlü)
//   Yüz            → alttan üste yatay BÖLGELER (her bölge kendi sütun düzenine sahip:
//                    altta iki ayrı sütun, üstte birleşmiş tek sütun böyle kurulur)
//   Bölge          → soldan sağa SÜTUNLAR (göreli genişlik)
//   Sütun          → alttan üste GÖZLER (göreli yükseklik; "boş" göz = pencere, açıklık)
// Ölçüler cm ama kesinlik gerekmez: bölge/sütun/göz boyları birbirine göre orantıdır.
//
// Raf kodu: Bölge harfi + sütun no + "-" + kat no (yerden yukarı), ör. A5-6. Aynı bölge harfindeki
// parçalar sırayla numaralanır (sütunlar kaldığı yerden devam eder). Her göze elle kod da verilebilir.

export type PieceKind = 'cabinet' | 'door';
export type Rot = 0 | 90 | 180 | 270;

/**
 * Göz. `rows: 2`: gözde iki sıra kitap var; ön sıra yerde, arka sıra bir yükseltici üstünde daha geride
 * (yer kazanmak için). Arka sıranın kodu ön sıranın kodu + "/2" (ör. A1-1/2); `code2` ile elle verilebilir.
 */
export type Cell = { h: number; void?: boolean; code?: string; rows?: 2; code2?: string };
export type Col = { w: number; cells: Cell[] };
export type Band = { h: number; cols: Col[] };
export type Face = { bands: Band[] };

export type Piece = {
  id: string;
  kind: PieceKind;
  /** Bölge harfi (A, B, C…); kodların başı. */
  zone: string;
  label: string;
  /** Aynı bölgedeki numaralama sırası. */
  order: number;
  /** Merkez (cm), oda koordinatı: x doğu, y güney. */
  x: number;
  y: number;
  /** En (önden bakınca), derinlik, yükseklik (cm). */
  w: number;
  d: number;
  h: number;
  /** Ön yüzün baktığı yön: 0 güney (ekranda aşağı), 90 batı, 180 kuzey, 270 doğu. */
  rot: Rot;
  front: Face;
  back: Face | null;
};

export type Room = { id: string; label: string; x: number; y: number; w: number; d: number };

export type Plan = { v: 1; rooms: Room[]; pieces: Piece[]; wallH: number };

export const EMPTY_PLAN: Plan = { v: 1, rooms: [], pieces: [], wallH: 260 };

// ------------------------------------------------------------------ yardımcılar

let seq = 0;
export const uid = (p = 'p') => `${p}${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export const cells = (n: number): Cell[] => Array.from({ length: Math.max(1, n) }, () => ({ h: 1 }));
export const col = (levels: number, w = 1): Col => ({ w, cells: cells(levels) });
export const band = (cols: number, levels: number, h = 1): Band => ({ h, cols: Array.from({ length: Math.max(1, cols) }, () => col(levels)) });
export const face = (...bands: Band[]): Face => ({ bands });
export const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

// ------------------------------------------------------------------ okuma (bozuk veriye dayanıklı)

const num = (v: unknown, d: number, min: number, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d);
const str = (v: unknown, max = 40) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function readFace(v: unknown): Face | null {
  const bands = (v as { bands?: unknown } | null)?.bands;
  if (!Array.isArray(bands) || !bands.length) return null;
  const out: Band[] = [];
  for (const b of bands.slice(0, 20)) {
    const cols = (b as { cols?: unknown })?.cols;
    if (!Array.isArray(cols) || !cols.length) continue;
    const cs: Col[] = [];
    for (const c of cols.slice(0, 40)) {
      const raw = (c as { cells?: unknown })?.cells;
      const list: Cell[] = Array.isArray(raw)
        ? raw.slice(0, 40).map((x) => {
            const r = (x ?? {}) as Record<string, unknown>;
            const cell: Cell = { h: num(r.h, 1, 0.05, 1000) };
            if (r.void === true) cell.void = true;
            const code = str(r.code, 24);
            if (code) cell.code = code;
            if (r.rows === 2 && !cell.void) {
              cell.rows = 2;
              const code2 = str(r.code2, 24);
              if (code2) cell.code2 = code2;
            }
            return cell;
          })
        : [];
      cs.push({ w: num((c as { w?: unknown }).w, 1, 0.05, 1000), cells: list.length ? list : cells(1) });
    }
    if (cs.length) out.push({ h: num((b as { h?: unknown }).h, 1, 0.05, 1000), cols: cs });
  }
  return out.length ? { bands: out } : null;
}

/** Kayıtlı JSON → plan. Ne gelirse gelsin geçerli bir plan döner (bozuk parça atlanır). */
export function parsePlan(json: string | null | undefined): Plan | null {
  if (!json) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return null;
  }
  const r = (raw ?? {}) as Record<string, unknown>;
  const rooms: Room[] = (Array.isArray(r.rooms) ? r.rooms : []).slice(0, 20).map((x, i) => {
    const o = (x ?? {}) as Record<string, unknown>;
    return { id: str(o.id) || `r${i}`, label: str(o.label, 60), x: num(o.x, 0, -5000, 5000), y: num(o.y, 0, -5000, 5000), w: num(o.w, 300, 20, 5000), d: num(o.d, 300, 20, 5000) };
  });
  const pieces: Piece[] = [];
  for (const [i, x] of (Array.isArray(r.pieces) ? r.pieces : []).slice(0, 300).entries()) {
    const o = (x ?? {}) as Record<string, unknown>;
    const kind: PieceKind = o.kind === 'door' ? 'door' : 'cabinet';
    const front = readFace(o.front) ?? face(band(1, 1));
    const rot = ([0, 90, 180, 270] as const).find((v) => v === o.rot) ?? 0;
    pieces.push({
      id: str(o.id) || `p${i}`,
      kind,
      zone: str(o.zone, 4).toLocaleUpperCase('tr-TR'),
      label: str(o.label, 60),
      order: num(o.order, i, 0, 1000),
      x: num(o.x, 0, -5000, 5000),
      y: num(o.y, 0, -5000, 5000),
      w: num(o.w, 80, 5, 3000),
      d: num(o.d, 30, 2, 500),
      h: num(o.h, 200, 5, 600),
      rot,
      front,
      back: kind === 'cabinet' ? readFace(o.back) : null,
    });
  }
  return { v: 1, rooms, pieces, wallH: num(r.wallH, 260, 100, 600) };
}

export const serializePlan = (p: Plan) => JSON.stringify(p);

// ------------------------------------------------------------------ geometri

/** Parçanın kuşbakışı kapladığı dikdörtgen (döndürme 90'ın katı olduğu için eksene paralel). */
export function footprint(p: Pick<Piece, 'x' | 'y' | 'w' | 'd' | 'rot'>) {
  const side = p.rot === 90 || p.rot === 270;
  const W = side ? p.d : p.w;
  const D = side ? p.w : p.d;
  return { x0: p.x - W / 2, y0: p.y - D / 2, x1: p.x + W / 2, y1: p.y + D / 2, W, D };
}

/** Ön yüzün dışa bakan yönü (oda koordinatında birim vektör). */
export function frontNormal(rot: Rot): [number, number] {
  const t = (rot * Math.PI) / 180;
  return [Math.round(-Math.sin(t)) + 0, Math.round(Math.cos(t)) + 0];
}

export type CellBox = {
  /** Kayıtlı yolu: yüz/bölge/sütun/göz. */
  side: 'front' | 'back';
  band: number;
  col: number;
  cell: number;
  /** Yüz düzleminde, sol-alt köşeden (cm). */
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  code: string;
  auto: string;
  void: boolean;
  /** Gözdeki sıra: 1 ön (yerde), 2 arka (yükseltilmiş). `rows` gözdeki sıra sayısı. */
  row: 1 | 2;
  rows: 1 | 2;
};

const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);

/** Yüzün gözlerini yüz düzlemine yerleştirir (genişlik W, yükseklik H; oranlar göreli). */
type RawBox = Omit<CellBox, 'side' | 'code' | 'auto' | 'row' | 'rows'>;

export function layoutFace(f: Face, W: number, H: number): RawBox[] {
  const out: RawBox[] = [];
  const bh = sum(f.bands.map((b) => b.h)) || 1;
  let y = 0;
  f.bands.forEach((b, bi) => {
    const bandH = (b.h / bh) * H;
    const cw = sum(b.cols.map((c) => c.w)) || 1;
    let x = 0;
    b.cols.forEach((c, ci) => {
      const colW = (c.w / cw) * W;
      const ch = sum(c.cells.map((k) => k.h)) || 1;
      let cy = y;
      c.cells.forEach((k, ki) => {
        const cellH = (k.h / ch) * bandH;
        out.push({ band: bi, col: ci, cell: ki, x0: x, x1: x + colW, y0: cy, y1: cy + cellH, void: !!k.void });
        cy += cellH;
      });
      x += colW;
    });
    y += bandH;
  });
  return out;
}

/** Yüzdeki en fazla sütun sayısı (numaralamada bir sonraki yüzün başlangıcı). */
const faceColumns = (f: Face) => Math.max(...f.bands.map((b) => b.cols.length));

export const normCode = (s: string) => s.replace(/\s+/g, '').toLocaleUpperCase('tr-TR');

/**
 * Planın bütün gözleri, kodlarıyla. Kat numarası yerden sayılır ve bölgeler boyunca sürer
 * (alt bölgede 4 kat varsa üst bölgenin ilk katı 5). Boş gözler numara almaz.
 */
export function planCells(plan: Plan): Map<string, CellBox[]> {
  const byPiece = new Map<string, CellBox[]>();
  const zones = new Map<string, Piece[]>();
  for (const p of plan.pieces) {
    if (p.kind !== 'cabinet') continue;
    const z = p.zone || '?';
    zones.set(z, [...(zones.get(z) ?? []), p]);
  }
  for (const [zone, list] of zones) {
    let colOffset = 0;
    for (const p of [...list].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))) {
      const boxes: CellBox[] = [];
      for (const side of ['front', 'back'] as const) {
        const f = side === 'front' ? p.front : p.back;
        if (!f) continue;
        const raw = layoutFace(f, p.w, p.h);
        // Bölgenin kat başlangıcı: alttaki bölgelerin en çok katlı sütunlarının toplamı (boşlar sayılmaz).
        const levelStart: number[] = [];
        let acc = 0;
        f.bands.forEach((b, bi) => {
          levelStart[bi] = acc;
          acc += Math.max(...b.cols.map((c) => c.cells.filter((k) => !k.void).length), 0);
        });
        const levelInCol = new Map<string, number>();
        for (const r of raw) {
          const key = `${r.band}:${r.col}`;
          const n = r.void ? 0 : (levelInCol.get(key) ?? 0) + 1;
          if (!r.void) levelInCol.set(key, n);
          const auto = r.void ? '' : `${zone}${colOffset + r.col + 1}-${levelStart[r.band] + n}`;
          const cell = f.bands[r.band].cols[r.col].cells[r.cell];
          const code = r.void ? '' : cell.code ? normCode(cell.code) : auto;
          const rows = cell.rows === 2 && !r.void ? 2 : 1;
          boxes.push({ ...r, side, auto, code, row: 1, rows });
          if (rows === 2) {
            const auto2 = `${code}/2`;
            boxes.push({ ...r, side, auto: auto2, code: cell.code2 ? normCode(cell.code2) : auto2, row: 2, rows });
          }
        }
        colOffset += faceColumns(f);
      }
      byPiece.set(p.id, boxes);
    }
  }
  return byPiece;
}

/** Aynı kodu taşıyan birden fazla göz (elle verilen kodlar çakışabilir). */
export function duplicateCodes(plan: Plan): string[] {
  const seen = new Map<string, number>();
  for (const boxes of planCells(plan).values()) for (const b of boxes) if (b.code) seen.set(b.code, (seen.get(b.code) ?? 0) + 1);
  return [...seen].filter(([, n]) => n > 1).map(([c]) => c);
}

export function planBounds(plan: Plan) {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const r of plan.rooms) xs.push(r.x, r.x + r.w), ys.push(r.y, r.y + r.d);
  for (const p of plan.pieces) {
    const f = footprint(p);
    xs.push(f.x0, f.x1);
    ys.push(f.y0, f.y1);
  }
  if (!xs.length) return { x0: 0, y0: 0, x1: 400, y1: 400 };
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

// ------------------------------------------------------------------ hazır parçalar

export type Preset = { key: string; label: string; hint: string; make: (at: { x: number; y: number }, zone: string) => Piece[] };

const piece = (o: Partial<Piece> & Pick<Piece, 'x' | 'y'>): Piece => ({
  id: uid(),
  kind: 'cabinet',
  zone: 'A',
  label: '',
  order: 0,
  w: 80,
  d: 32,
  h: 200,
  rot: 0,
  front: face(band(1, 5)),
  back: null,
  ...o,
});

export const PRESETS: Preset[] = [
  { key: 'tall', label: 'Uzun dolap', hint: '1 sütun, 6 kat', make: (a, zone) => [piece({ ...a, zone, w: 80, d: 32, h: 220, front: face(band(1, 6)) })] },
  { key: 'wall', label: 'Duvar dolabı', hint: '4 sütun, 6 kat', make: (a, zone) => [piece({ ...a, zone, w: 320, d: 32, h: 220, front: face(band(4, 6)) })] },
  { key: 'cube', label: 'Küp dolap', hint: '4×4 göz', make: (a, zone) => [piece({ ...a, zone, w: 150, d: 40, h: 150, front: face(band(4, 4)) })] },
  { key: 'low', label: 'Alçak dolap', hint: '3×3 göz, iki yüzlü', make: (a, zone) => [piece({ ...a, zone, w: 110, d: 60, h: 110, front: face(band(3, 3)), back: face(band(3, 3)) })] },
  {
    key: 'h',
    label: 'H ada',
    hint: 'iki kol + gövde, her yüzde raf',
    make: (a, zone) => [
      piece({ ...a, y: a.y - 125, zone, order: 0, label: 'Kuzey kol', w: 150, d: 60, h: 110, front: face(band(3, 3)), back: face(band(3, 3)) }),
      piece({ ...a, zone, order: 1, label: 'Gövde', w: 190, d: 55, h: 110, rot: 90, front: face(band(2, 3)), back: face(band(2, 3)) }),
      piece({ ...a, y: a.y + 125, zone, order: 2, label: 'Güney kol', w: 150, d: 60, h: 110, front: face(band(3, 3)), back: face(band(3, 3)) }),
    ],
  },
  { key: 'door', label: 'Kapı', hint: 'yalnız işaret', make: (a) => [piece({ ...a, kind: 'door', zone: '', label: 'Kapı', w: 90, d: 10, h: 205, front: face(band(1, 1)) })] },
];

/** Kullanılmayan ilk bölge harfi. */
export function nextZone(plan: Plan): string {
  const used = new Set(plan.pieces.map((p) => p.zone));
  for (const c of 'ABCDEFGHIJKLMNOPRSTUVYZ') if (!used.has(c)) return c;
  return 'Z';
}

// ------------------------------------------------------------------ taslak (kullanıcının krokisi, 14 Ara 2026)

/**
 * Kullanıcının krokisinden ve fotoğraflarından çıkarılmış başlangıç taslağı. Ölçüler kapıya (90 cm) göre
 * tahmindir; kullanıcı düzenleyicide düzeltir. Bölgeler: A = uzun doğu duvarı (Raf 1), B = kuzey küp dolap
 * (Raf 2), C = kapının kuzeyindeki batı duvarı (Raf 3), D = H1, E = H2, F = Boyut / Hasan Ali Yücel bölümü.
 */
export function draftPlan(): Plan {
  const H = (zone: string, cy: number) =>
    PRESETS.find((p) => p.key === 'h')!
      .make({ x: 175, y: cy }, zone)
      .map((p) => ({ ...p, id: uid() }));
  return {
    v: 1,
    wallH: 260,
    rooms: [
      { id: 'oda', label: 'Ana oda', x: 0, y: 0, w: 380, d: 950 },
      { id: 'girinti', label: 'Boyut ve Hasan Ali Yücel bölümü', x: -270, y: 390, w: 270, d: 565 },
    ],
    pieces: [
      piece({ zone: 'A', label: 'Raf 1 (uzun duvar)', x: 364, y: 475, w: 950, d: 32, h: 230, rot: 90, front: face(band(12, 6)) }),
      piece({ zone: 'B', label: 'Raf 2 (küp dolap)', x: 180, y: 20, w: 165, d: 40, h: 195, rot: 0, front: face(band(3, 2, 85), band(4, 3, 110)) }),
      piece({ zone: 'C', label: 'Raf 3', x: 16, y: 135, w: 265, d: 32, h: 235, rot: 270, front: face(band(6, 4, 120), band(3, 4, 115)) }),
      ...H('D', 290),
      ...H('E', 700),
      piece({
        zone: 'F',
        label: 'Boyut ve Hasan Ali Yücel',
        x: -150,
        y: 412,
        w: 220,
        d: 45,
        h: 200,
        rot: 0,
        front: face(band(2, 8, 110), band(4, 6, 70), band(2, 1, 20)),
      }),
      piece({ kind: 'door', zone: '', label: 'Kapı', x: 4, y: 337, w: 90, d: 8, h: 205, rot: 270, front: face(band(1, 1)) }),
    ],
  };
}
