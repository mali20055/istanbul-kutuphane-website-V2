// Dolap yüzü düzenleme işlemleri (K-30). Hepsi saf: yeni yüz döndürür, girdiye dokunmaz.
import { band as mkBand, cells as mkCells, clone, type Band, type Face } from './model';

export type CellPath = { band: number; col: number; cell: number };

const edit = (f: Face, fn: (g: Face) => void): Face => {
  const g = clone(f);
  fn(g);
  return g;
};

/** Tüm yüzü tek düzgün bölgeye çevirir: n sütun × m kat. */
export const uniform = (cols: number, levels: number): Face => ({ bands: [mkBand(cols, levels)] });

/** Sütunu ikiye böler (eşit genişlik, aynı katlar). */
export const splitColumn = (f: Face, p: CellPath) =>
  edit(f, (g) => {
    const cols = g.bands[p.band].cols;
    const c = cols[p.col];
    c.w /= 2;
    cols.splice(p.col + 1, 0, clone({ ...c, cells: c.cells.map(({ h, void: v }) => ({ h, ...(v && { void: v }) })) }));
  });

/** Sütunu sağındakiyle birleştirir: genişlikler toplanır, bu sütunun katları kalır. */
export const mergeColumnRight = (f: Face, p: CellPath) =>
  edit(f, (g) => {
    const cols = g.bands[p.band].cols;
    if (p.col + 1 >= cols.length) return;
    cols[p.col].w += cols[p.col + 1].w;
    cols.splice(p.col + 1, 1);
  });

export const removeColumn = (f: Face, p: CellPath) =>
  edit(f, (g) => {
    const cols = g.bands[p.band].cols;
    if (cols.length > 1) cols.splice(p.col, 1);
  });

/** Bölgenin sütun sayısını ayarlar (fazlası silinir, eksiği son sütunun kopyasıyla eklenir). */
export const setColumnCount = (f: Face, bandIndex: number, n: number) =>
  edit(f, (g) => {
    const cols = g.bands[bandIndex].cols;
    const want = Math.max(1, Math.min(40, Math.round(n)));
    while (cols.length > want) cols.pop();
    while (cols.length < want) cols.push({ w: cols[cols.length - 1].w, cells: mkCells(cols[cols.length - 1].cells.length) });
  });

/** Sütunun kat sayısını ayarlar (eşit yükseklik). Elle verilmiş kodlar sırayla korunur. */
export const setLevelCount = (f: Face, p: Pick<CellPath, 'band' | 'col'>, n: number) =>
  edit(f, (g) => {
    const c = g.bands[p.band].cols[p.col];
    const want = Math.max(1, Math.min(40, Math.round(n)));
    c.cells = mkCells(want).map((k, i) => (c.cells[i]?.code ? { ...k, code: c.cells[i].code } : k));
  });

/** Bölgedeki bütün sütunların kat sayısı. */
export const setBandLevels = (f: Face, bandIndex: number, n: number) =>
  f.bands[bandIndex].cols.reduce((acc, _, ci) => setLevelCount(acc, { band: bandIndex, col: ci }, n), f);

/** Gözü yatayda ikiye böler (araya bir raf tahtası girer). */
export const splitCell = (f: Face, p: CellPath) =>
  edit(f, (g) => {
    const list = g.bands[p.band].cols[p.col].cells;
    const k = list[p.cell];
    k.h /= 2;
    list.splice(p.cell + 1, 0, { h: k.h, ...(k.void && { void: true }) });
  });

/** Gözün üstündeki tahtayı kaldırır: üstteki gözle birleşir (en üstteyse alttakiyle). */
export const mergeCellUp = (f: Face, p: CellPath) =>
  edit(f, (g) => {
    const list = g.bands[p.band].cols[p.col].cells;
    if (list.length < 2) return;
    const other = p.cell + 1 < list.length ? p.cell + 1 : p.cell - 1;
    const keep = Math.min(p.cell, other);
    list[keep].h += list[Math.max(p.cell, other)].h;
    list.splice(Math.max(p.cell, other), 1);
  });

export const toggleVoid = (f: Face, p: CellPath) =>
  edit(f, (g) => {
    const k = g.bands[p.band].cols[p.col].cells[p.cell];
    if (k.void) delete k.void;
    else {
      k.void = true;
      delete k.code;
      delete k.rows;
      delete k.code2;
    }
  });

/** Gözde arkaya ikinci (yükseltilmiş) bir kitap sırası açar ya da kaldırır. */
export const toggleRows = (f: Face, p: CellPath) =>
  edit(f, (g) => {
    const k = g.bands[p.band].cols[p.col].cells[p.cell];
    if (k.void) return;
    if (k.rows === 2) {
      delete k.rows;
      delete k.code2;
    } else k.rows = 2;
  });

export const setCellCode2 = (f: Face, p: CellPath, code: string) =>
  edit(f, (g) => {
    const k = g.bands[p.band].cols[p.col].cells[p.cell];
    const c = code.trim().slice(0, 24);
    if (c) k.code2 = c;
    else delete k.code2;
  });

export const setCellCode = (f: Face, p: CellPath, code: string) =>
  edit(f, (g) => {
    const k = g.bands[p.band].cols[p.col].cells[p.cell];
    const c = code.trim().slice(0, 24);
    if (c) k.code = c;
    else delete k.code;
  });

export const setWeight = (f: Face, p: CellPath, what: 'band' | 'col' | 'cell', v: number) =>
  edit(f, (g) => {
    const w = Math.max(0.05, Math.min(1000, v));
    if (what === 'band') g.bands[p.band].h = w;
    else if (what === 'col') g.bands[p.band].cols[p.col].w = w;
    else g.bands[p.band].cols[p.col].cells[p.cell].h = w;
  });

/**
 * Bölgeyi yatayda ikiye böler: her sütunun alt katları alt bölgede, üst katları yeni üst bölgede kalır.
 * Sonra üst (ya da alt) bölgede sütunlar ayrı ayrı birleştirilip bölünebilir: "altta iki ayrı sütun,
 * üstte birleşik tek sütun" böyle kurulur.
 */
export const splitBand = (f: Face, p: Pick<CellPath, 'band' | 'cell'>) =>
  edit(f, (g) => {
    const b = g.bands[p.band];
    const maxLevels = Math.max(...b.cols.map((c) => c.cells.length));
    // Seçili gözün üstünden kes; tek katlıysa ortadan.
    const cut = maxLevels > 1 ? Math.min(maxLevels - 1, Math.max(1, p.cell + 1)) : 0;
    const lower: Band = { h: 0, cols: [] };
    const upper: Band = { h: 0, cols: [] };
    let lowerShare = 0;
    for (const c of b.cols) {
      const total = c.cells.reduce((s, k) => s + k.h, 0) || 1;
      const lo = cut ? c.cells.slice(0, Math.min(cut, c.cells.length - 1) || 1) : [{ h: total / 2 }];
      const hi = cut ? c.cells.slice(lo.length) : [{ h: total / 2 }];
      lower.cols.push({ w: c.w, cells: lo.length ? lo : mkCells(1) });
      upper.cols.push({ w: c.w, cells: hi.length ? hi : mkCells(1) });
      lowerShare = Math.max(lowerShare, lo.reduce((s, k) => s + k.h, 0) / total);
    }
    lowerShare = Math.min(0.9, Math.max(0.1, lowerShare));
    lower.h = b.h * lowerShare;
    upper.h = b.h * (1 - lowerShare);
    g.bands.splice(p.band, 1, lower, upper);
  });

/** Bölgeyi üstündekiyle birleştirir; ancak sütun sayıları aynıysa (yoksa düzen kaybolur). */
export const canMergeBandUp = (f: Face, b: number) => b + 1 < f.bands.length && f.bands[b].cols.length === f.bands[b + 1].cols.length;

export const mergeBandUp = (f: Face, b: number) =>
  edit(f, (g) => {
    if (!canMergeBandUp(g, b)) return;
    const lo = g.bands[b];
    const hi = g.bands[b + 1];
    const scale = (band: Band, c: number) => band.h / (band.cols[c].cells.reduce((s, k) => s + k.h, 0) || 1);
    const merged: Band = {
      h: lo.h + hi.h,
      cols: lo.cols.map((c, i) => ({
        w: c.w,
        cells: [...c.cells.map((k) => ({ ...k, h: k.h * scale(lo, i) })), ...hi.cols[i].cells.map((k) => ({ ...k, h: k.h * scale(hi, i) }))],
      })),
    };
    g.bands.splice(b, 2, merged);
  });

export const removeBand = (f: Face, b: number) =>
  edit(f, (g) => {
    if (g.bands.length > 1) g.bands.splice(b, 1);
  });

/** Seçim yüz değişince geçersiz kalabilir: en yakın geçerli göze çeker. */
export function clampPath(f: Face, p: CellPath): CellPath {
  const band = Math.min(p.band, f.bands.length - 1);
  const col = Math.min(p.col, f.bands[band].cols.length - 1);
  const cell = Math.min(p.cell, f.bands[band].cols[col].cells.length - 1);
  return { band, col, cell };
}

/**
 * Bir payı cm olarak ayarlar: seçilen öğe `cm` olur, kalan `total - cm` diğerlerine mevcut oranlarıyla
 * paylaştırılır (toplam ölçü değişmez). Tek öğede yapılacak bir şey yoktur.
 */
export function resizeShare(weights: number[], i: number, cm: number, total: number): number[] {
  if (weights.length < 2 || !(total > 0)) return weights.slice();
  const min = Math.min(5, total / (weights.length * 2));
  const v = Math.min(total - min * (weights.length - 1), Math.max(min, cm));
  const rest = weights.reduce((s, w, j) => (j === i ? s : s + w), 0) || 1;
  return weights.map((w, j) => (j === i ? v : Math.max(min, (w / rest) * (total - v))));
}

/**
 * Bir payı cm olarak ayarlar, **yalnız komşusu** farkı alır (raf tahtası kaydırmak gibi): göz için
 * üstündeki göz (en üstteyse alttaki), sütun için sağındaki (en sağdaysa soldaki), bölge için üstündeki.
 * Diğer bütün ölçüler olduğu gibi kalır. Sonuç cm cinsinden saklanır (toplam = `total`).
 */
export function moveBoard(weights: number[], i: number, cm: number, total: number, min = 3): number[] {
  if (weights.length < 2 || !(total > 0)) return weights.slice();
  const sumW = weights.reduce((s, w) => s + w, 0) || 1;
  const cms = weights.map((w) => (w / sumW) * total);
  const n = i + 1 < cms.length ? i + 1 : i - 1;
  const pair = cms[i] + cms[n];
  const lo = Math.min(min, pair / 2);
  const v = Math.min(pair - lo, Math.max(lo, cm));
  cms[i] = v;
  cms[n] = pair - v;
  return cms;
}

export const setSize = (f: Face, p: CellPath, what: 'band' | 'col' | 'cell', cm: number, total: number) =>
  edit(f, (g) => {
    if (what === 'band') {
      const next = moveBoard(g.bands.map((b) => b.h), p.band, cm, total);
      g.bands.forEach((b, j) => (b.h = next[j]));
    } else if (what === 'col') {
      const cols = g.bands[p.band].cols;
      const next = moveBoard(cols.map((c) => c.w), p.col, cm, total);
      cols.forEach((c, j) => (c.w = next[j]));
    } else {
      const list = g.bands[p.band].cols[p.col].cells;
      const next = moveBoard(list.map((k) => k.h), p.cell, cm, total);
      list.forEach((k, j) => (k.h = next[j]));
    }
  });
