import { describe, expect, it } from 'vitest';
import { band, draftPlan, duplicateCodes, face, footprint, frontNormal, layoutFace, parsePlan, planCells, serializePlan, type Plan, type Piece } from '@/lib/plan/model';
import { canMergeBandUp, mergeBandUp, mergeCellUp, mergeColumnRight, moveBoard, resizeShare, setCellCode, setCellCode2, setSize, splitBand, splitCell, splitColumn, toggleRows, toggleVoid } from '@/lib/plan/ops';

const cab = (o: Partial<Piece>): Piece => ({ id: 'x', kind: 'cabinet', zone: 'A', label: '', order: 0, x: 0, y: 0, w: 100, d: 30, h: 200, rot: 0, front: face(band(2, 3)), back: null, ...o });
const plan = (...pieces: Piece[]): Plan => ({ v: 1, rooms: [], pieces, wallH: 260 });
const codes = (p: Plan, id = 'x') => planCells(p).get(id)!.map((b) => b.code);

describe('raf kodları', () => {
  it('sütun + yerden kat: A1-1 … A2-3', () => {
    expect(codes(plan(cab({})))).toEqual(['A1-1', 'A1-2', 'A1-3', 'A2-1', 'A2-2', 'A2-3']);
  });
  it('üst bölgede katlar alttan devam eder (birleşik sütun)', () => {
    // Altta 2 sütun × 2 kat, üstte birleşik 1 sütun × 2 kat (Raf 3 gibi).
    const c = codes(plan(cab({ front: face(band(2, 2), band(1, 2)) })));
    expect(c).toEqual(['A1-1', 'A1-2', 'A2-1', 'A2-2', 'A1-3', 'A1-4']);
  });
  it('aynı bölgedeki ikinci parça ve iki yüzlü parça numarayı sürdürür', () => {
    const p = plan(cab({ id: 'a', order: 0, front: face(band(2, 1)) }), cab({ id: 'b', order: 1, front: face(band(1, 1)), back: face(band(1, 1)) }));
    expect(codes(p, 'a')).toEqual(['A1-1', 'A2-1']);
    expect(codes(p, 'b')).toEqual(['A3-1', 'A4-1']);
  });
  it('boş göz numara almaz, elle kod önceliklidir, çakışma bulunur', () => {
    let f = face(band(1, 3));
    f = toggleVoid(f, { band: 0, col: 0, cell: 1 });
    expect(codes(plan(cab({ front: f })))).toEqual(['A1-1', '', 'A1-2']);
    f = setCellCode(f, { band: 0, col: 0, cell: 2 }, ' a1-1 ');
    expect(duplicateCodes(plan(cab({ front: f })))).toEqual(['A1-1']);
  });
});

describe('yüz işlemleri', () => {
  const p0 = { band: 0, col: 0, cell: 0 };
  it('sütun böl / birleştir', () => {
    const f = splitColumn(face(band(1, 3)), p0);
    expect(f.bands[0].cols.map((c) => c.w)).toEqual([0.5, 0.5]);
    expect(mergeColumnRight(f, p0).bands[0].cols).toHaveLength(1);
  });
  it('göz böl / birleştir yüksekliği korur', () => {
    const f = splitCell(face(band(1, 1)), p0);
    expect(f.bands[0].cols[0].cells.map((k) => k.h)).toEqual([0.5, 0.5]);
    expect(mergeCellUp(f, p0).bands[0].cols[0].cells).toEqual([{ h: 1 }]);
  });
  it('bölgeyi ikiye böl, üstte birleştir, geri topla', () => {
    let f = splitBand(face(band(2, 4)), { band: 0, cell: 1 });
    expect(f.bands).toHaveLength(2);
    expect(f.bands[0].cols[0].cells).toHaveLength(2);
    expect(f.bands[1].cols[0].cells).toHaveLength(2);
    expect(canMergeBandUp(f, 0)).toBe(true);
    const merged = mergeBandUp(f, 0);
    expect(merged.bands).toHaveLength(1);
    expect(merged.bands[0].cols[0].cells).toHaveLength(4);
    f = mergeColumnRight(f, { band: 1, col: 0, cell: 0 });
    expect(canMergeBandUp(f, 0)).toBe(false);
  });
  it('cm ile pay: seçilen ölçü tutar, kalanlar oranla paylaşır', () => {
    const w = resizeShare([1, 1, 2], 0, 120, 240);
    expect(w[0]).toBe(120);
    expect(w[1] + w[2]).toBeCloseTo(120);
    expect(w[2] / w[1]).toBeCloseTo(2);
    expect(resizeShare([1, 1], 0, 999, 100)[0]).toBe(95);
  });
  it('göz ölçüsü bağımsız: yalnız üstteki komşu farkı alır', () => {
    // 4 göz, 200 cm: 50/50/50/50 → ikinci göz 70 olursa üçüncü 30, diğerleri 50 kalır
    expect(moveBoard([1, 1, 1, 1], 1, 70, 200)).toEqual([50, 70, 30, 50]);
    // en üstteki göz değişirse alttaki alır
    expect(moveBoard([1, 1, 1], 2, 80, 150)).toEqual([50, 20, 80]);
    // komşu en az 3 cm kalır
    expect(moveBoard([1, 1], 0, 500, 100)).toEqual([97, 3]);
    const f = setSize(face(band(1, 4)), { band: 0, col: 0, cell: 0 }, 'cell', 20, 200);
    expect(f.bands[0].cols[0].cells.map((k) => Math.round(k.h))).toEqual([20, 80, 50, 50]);
  });
  it('ikinci sıra: arka sıranın kodu /2, elle kod, kaldırınca gider', () => {
    let f = face(band(1, 2));
    f = toggleRows(f, { band: 0, col: 0, cell: 0 });
    const pl = plan(cab({ id: 'p1', front: f }));
    const boxes = planCells(pl).get('p1')!;
    expect(boxes.map((b) => `${b.code}:${b.row}`)).toEqual(['A1-1:1', 'A1-1/2:2', 'A1-2:1']);
    f = setCellCode2(f, { band: 0, col: 0, cell: 0 }, 'a1-arka');
    expect(planCells(plan(cab({ id: 'p1', front: f }))).get('p1')![1].code).toBe('A1-ARKA');
    expect(parsePlan(serializePlan(plan(cab({ id: 'p1', front: f }))))!.pieces[0].front.bands[0].cols[0].cells[0]).toMatchObject({ rows: 2, code2: 'a1-arka' });
    f = toggleVoid(f, { band: 0, col: 0, cell: 0 });
    expect(f.bands[0].cols[0].cells[0].rows).toBeUndefined();
  });
  it('geometri yüz boyunu doldurur', () => {
    const boxes = layoutFace(face(band(2, 2, 1), band(1, 1, 1)), 100, 200);
    expect(Math.max(...boxes.map((b) => b.y1))).toBeCloseTo(200);
    expect(boxes.find((b) => b.band === 1)!.x1).toBeCloseTo(100);
  });
});

describe('yerleşim ve kayıt', () => {
  it('yön ve kapladığı alan', () => {
    expect(frontNormal(90)).toEqual([-1, 0]);
    expect(frontNormal(270)).toEqual([1, 0]);
    expect(footprint({ x: 0, y: 0, w: 100, d: 30, rot: 90 })).toMatchObject({ W: 30, D: 100 });
  });
  it('taslak gidip gelir; bozuk veri plan bozmaz', () => {
    const d = draftPlan();
    expect(parsePlan(serializePlan(d))).toEqual(d);
    expect(parsePlan('{bozuk')).toBeNull();
    const p = parsePlan(JSON.stringify({ pieces: [{ zone: 'b', front: { bands: [{ cols: [{ cells: 'x' }] }] }, rot: 45 }, null] }))!;
    expect(p.pieces[0]).toMatchObject({ zone: 'B', rot: 0 });
    expect(p.pieces[0].front.bands[0].cols[0].cells).toHaveLength(1);
    expect(p.pieces).toHaveLength(2);
  });
  it('taslakta kod çakışması yok; A uzun duvarı A1-6 ile başlar', () => {
    const d = draftPlan();
    expect(duplicateCodes(d)).toEqual([]);
    const a = d.pieces.find((p) => p.zone === 'A')!;
    expect(planCells(d).get(a.id)!.map((b) => b.code)).toContain('A1-6');
  });
});
