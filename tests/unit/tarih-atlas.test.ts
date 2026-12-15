import { describe, expect, it } from 'vitest';
import { ERAS, PLACES, atlasKey, atlasStage, placesOf } from '@/lib/tarih/atlas';
import { buildItems } from '@/lib/tarih/timeline';

const items = buildItems();

/** Görünümün enlem/boylam sınırları (yaklaşık; küçük alanlar için yeterli) */
function bounds(v: { c: readonly [number, number]; w: number; h: number }) {
  const dLat = v.h / 2 / 111320;
  const dLon = v.w / 2 / (111320 * Math.cos((v.c[0] * Math.PI) / 180));
  return { s: v.c[0] - dLat, n: v.c[0] + dLat, w: v.c[1] - dLon, e: v.c[1] + dLon };
}

describe('şehrin haritası', () => {
  it('her dönemde en az dört yer; kimlikler benzersiz', () => {
    for (const e of ERAS) expect(placesOf(e.id).length).toBeGreaterThanOrEqual(4);
    const ids = PLACES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('her yer kendi döneminin kadrajında (kenara yapışmadan)', () => {
    for (const e of ERAS) {
      const b = bounds({ ...e.view, w: e.view.w * 0.92, h: e.view.h * 0.92 });
      for (const p of placesOf(e.id)) {
        expect(p.ll[0], `${p.id} enlem`).toBeGreaterThan(b.s);
        expect(p.ll[0], `${p.id} enlem`).toBeLessThan(b.n);
        expect(p.ll[1], `${p.id} boylam`).toBeGreaterThan(b.w);
        expect(p.ll[1], `${p.id} boylam`).toBeLessThan(b.e);
      }
    }
  });

  it('“Belgeselde izle” var olan bir ana gider', () => {
    const ids = new Set(items.map((i) => i.id));
    for (const p of PLACES) if (p.beat) expect(ids.has(p.beat), `${p.id} → ${p.beat}`).toBe(true);
  });

  it('metinler dolu ve tarihçi cümlesi: nokta ile biter, kaynak satırı yok', () => {
    for (const t of [...ERAS.map((e) => e.text), ...PLACES.map((p) => p.text)]) {
      expect(t.length).toBeGreaterThan(80);
      expect(t.trim()).toMatch(/[.!?”]$/);
      expect(t).not.toMatch(/Kaynak:|\bbkz\./);
    }
  });

  it('sahne: dönem kadrajı ya da seçili yere yakın kadraj; yalnız seçili yer işaretli', () => {
    const era = ERAS[2]!;
    const st = atlasStage({ era: era.id, place: null });
    expect(st.frame).toEqual(era.view);
    expect(st.layers).toEqual(era.layers);
    expect(st.pins?.length).toBe(placesOf(era.id).length);
    expect(st.pins?.some((p) => p.sel)).toBe(false);

    const p = placesOf(era.id)[0]!;
    const sel = atlasStage({ era: era.id, place: p.id });
    expect(sel.frame?.c).toEqual(p.ll);
    expect(sel.frame!.w).toBeLessThan(era.view.w);
    expect(sel.pins?.filter((q) => q.sel).map((q) => q.pick)).toEqual([p.id]);
    expect(atlasKey({ era: era.id, place: p.id })).not.toBe(atlasKey({ era: era.id, place: null }));
  });

  it('başka dönemin yeri seçili kalmışsa dönem kadrajına döner', () => {
    const other = placesOf('istanbul')[0]!;
    expect(atlasStage({ era: 'byzantion', place: other.id }).frame).toEqual(ERAS[0]!.view);
  });
});
