// Faz 18 (K-79): şehirde yaklaşınca yakın plan: aday kuralı, kütle (işçide kurulan) ve eşikli seçim.
import { describe, expect, it } from 'vitest';
import { YAPILAR, halKutlesi, yakinPlanUygun } from '@/lib/tarih3d/haller';
import { YAKIN_CIK, YAKIN_EN_COK, YAKIN_GIR, yakinAdayMi, yakinSec, yakinUret, type YakinYer } from '@/lib/tarih3d/yakinPlan';

const yapi = (id: string) => YAPILAR.find((y) => y.id === id)!;
const uygunHal = (id: string) => yapi(id).haller.findIndex((_, i) => yakinPlanUygun(yapi(id), i));

describe('yakın plan adayı', () => {
  it('yalnız simge yapının yakın planı uygun hâli aday; eşlik eden yapı ve tahmin hâl değil', () => {
    const aya = yapi('ayasofya');
    aya.haller.forEach((_, i) => expect(yakinAdayMi('yapi:ayasofya', i), String(aya.haller[i].yil)).toBe(yakinPlanUygun(aya, i)));
    expect(yakinAdayMi('yapi:suleymaniye', uygunHal('suleymaniye'))).toBe(true);
    expect(yakinAdayMi('ek:suleymaniye', 0)).toBe(false);
    expect(yakinAdayMi('yapi:hipodrom', 0)).toBe(false);
    expect(yakinAdayMi('yapi:yok', 0)).toBe(false);
  });
});

describe('yakın plan kütlesi', () => {
  it('uzak kütleden çok daha ayrıntılı, renkli, tutarlı diziler', () => {
    for (const id of ['ayasofya', 'suleymaniye', 'sultanahmet', 'yenicami', 'galatakulesi']) {
      const hal = uygunHal(id);
      const g = yakinUret({ yapi: id, hal, look: 'boyali', dusus: 0, by: 20 })!;
      expect(g, id).not.toBeNull();
      const n = g.position.length / 3;
      expect(g.normal.length).toBe(g.position.length);
      expect(g.color.length).toBe(g.position.length);
      const ucgen = (g.index ? g.index.length : n) / 3;
      const uzak = halKutlesi(yapi(id), hal, 'uzak')!;
      const uzakUcgen = (uzak.index ? uzak.index.count : uzak.getAttribute('position').count) / 3;
      expect(ucgen, id).toBeGreaterThan(uzakUcgen * 3);
      expect(ucgen, id).toBeLessThanOrEqual(40000);
      for (const v of g.position) expect(Number.isFinite(v)).toBe(true);
    }
  }, 60_000); // yavaş makinede 5 sn yetmez

  it('temel eteği: yerdeki köşeler arazinin en alçak yerine iner (uzak kütleyle aynı kural)', () => {
    const hal = uygunHal('suleymaniye');
    const duz = yakinUret({ yapi: 'suleymaniye', hal, look: 'boyali', dusus: 0, by: 40 })!;
    const yamac = yakinUret({ yapi: 'suleymaniye', hal, look: 'boyali', dusus: 12, by: 40 })!;
    const enAlt = (a: Float32Array) => {
      let m = Infinity;
      for (let i = 1; i < a.length; i += 3) m = Math.min(m, a[i]);
      return m;
    };
    expect(enAlt(duz.position)).toBeGreaterThan(-3);
    expect(enAlt(yamac.position)).toBeCloseTo(-12.5, 3);
  });

  it('aday olmayan hâl için kütle yok', () => {
    const aya = yapi('ayasofya');
    const tahmin = aya.haller.findIndex((h, i) => h.uret && !yakinPlanUygun(aya, i));
    expect(tahmin).toBeGreaterThanOrEqual(0);
    expect(yakinUret({ yapi: 'ayasofya', hal: tahmin, look: 'boyali', dusus: 0, by: 0 })).toBeNull();
    expect(yakinUret({ yapi: 'yok', hal: 0, look: 'boyali', dusus: 0, by: 0 })).toBeNull();
  });
});

describe('yakın plan seçimi', () => {
  const yer = (x: number, tam = true): YakinYer => ({ x, y: 0, z: 0, tam });
  const kamera = { x: 0, y: 0, z: 0 };

  it('girişte 700 m, gösterilende 850 m: sınırda gidip gelmez', () => {
    expect(YAKIN_GIR).toBeLessThan(YAKIN_CIK);
    const yerler = [yer(750)];
    expect(yakinSec(yerler, kamera, new Set())).toEqual([]);
    expect(yakinSec(yerler, kamera, new Set([0]))).toEqual([0]);
    expect(yakinSec([yer(690)], kamera, new Set())).toEqual([0]);
    expect(yakinSec([yer(900)], kamera, new Set([0]))).toEqual([]);
  });

  it('yükselen ya da çöken hâl gösterilmez; en çok iki, en yakınlar', () => {
    expect(yakinSec([yer(100, false)], kamera, new Set([0]))).toEqual([]);
    const yerler = [yer(500), yer(200), yer(-300), yer(650)];
    const s = yakinSec(yerler, kamera, new Set());
    expect(s.length).toBe(YAKIN_EN_COK);
    expect(s).toEqual([1, 2]);
  });

  it('uzaklık üç boyutlu: yukarıdan bakan kamera da sayılır', () => {
    expect(yakinSec([yer(0)], { x: 0, y: 800, z: 0 }, new Set())).toEqual([]);
    expect(yakinSec([yer(0)], { x: 0, y: 600, z: 0 }, new Set())).toEqual([0]);
  });
});
