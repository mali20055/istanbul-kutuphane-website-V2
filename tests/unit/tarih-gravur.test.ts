// Altın gravür haritanın kurgusu (K-88): her harita anının bir kurgusu var, zamanlar ve yerler tutarlı.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { kiyiOf } from '@/components/tarih/gravur/alan';
import { ERAS, atlasKey, atlasStage } from '@/lib/tarih/atlas';
import { CHAPTERS, CLOSING, OPENING, VIEWS, type Stage } from '@/lib/tarih/film';
import { KURGULU, SEMTLER, planOf, yogunluk, type Plan } from '@/lib/tarih/gravur';

type Harita = Extract<Stage, { k: 'harita' }>;
const anlar = [...OPENING, ...CHAPTERS.flatMap((c) => c.beats), ...CLOSING].filter((b) => b.stage.k === 'harita');
const planlar: [string, Plan][] = [
  ...anlar.map((b) => [b.id, planOf(b.id, b.stage as Harita)] as [string, Plan]),
  ...ERAS.map((e) => {
    const s = { era: e.id, place: null };
    return [atlasKey(s), planOf(atlasKey(s), atlasStage(s))] as [string, Plan];
  }),
];

describe('harita kurgusu', () => {
  it('bütün harita anları kurgulu, fazlası yok', () => {
    expect([...KURGULU].sort()).toEqual(anlar.map((b) => b.id).sort());
    expect(Object.keys(VIEWS).length).toBeGreaterThan(0);
  });

  it.each(planlar)('%s: duraklar sırada, kamera ve yerler haritanın içinde', (_, p) => {
    expect(p.bak[0]!.t).toBe(0);
    p.bak.forEach((b, i) => {
      if (i) expect(b.t).toBeGreaterThan(p.bak[i - 1]!.t);
      expect(b.egim).toBeGreaterThanOrEqual(20);
      expect(b.egim).toBeLessThanOrEqual(65);
    });
    for (const y of p.yazi) {
      expect(y.ad.length, y.key).toBeGreaterThan(0);
      expect(y.ll[0], y.key).toBeGreaterThan(40.8);
      expect(y.ll[0], y.key).toBeLessThan(41.45);
      expect(y.ll[1], y.key).toBeGreaterThan(28.45);
      expect(y.ll[1], y.key).toBeLessThan(29.65);
      if (y.yapi) expect(p.yapi.some((a) => a.id === y.yapi), `${y.key} → ${y.yapi}`).toBe(true);
    }
    expect(new Set(p.yazi.map((y) => y.key)).size).toBe(p.yazi.length);
  });

  it('bölüm künyesi yazısız ve tek durakta bekler', () => {
    for (const b of anlar) {
      const p = planOf(b.id, b.stage as Harita, true);
      expect(p.yazi).toEqual([]);
      expect(p.bak).toHaveLength(1);
    }
  });

  it('yoğunluk 0–1 arasında; ilk çağda ev yok', () => {
    for (const s of SEMTLER) for (const y of [-7000, -665, 330, 1453, 1919, 2026]) expect(yogunluk(y, s)).toBeLessThanOrEqual(1);
    for (const s of SEMTLER) if (s !== 'agac') expect(yogunluk(-7000, s)).toBe(0);
  });

  it('veri dosyaları yerinde', () => {
    for (const f of ['yuk', 'dyuk', 'dk', ...[-500, 1453, 2026].map((y) => kiyiOf(y))]) expect(existsSync(join(process.cwd(), 'public/tarih/gravur', `${f}.webp`)), f).toBe(true);
  });

  it('WebGL açılmayan cihaz için her anın yatay ve dik hazır karesi var', () => {
    const ad = [...anlar.map((b) => b.id), ...ERAS.map((e) => `atlas-${e.id}`)];
    const eksik = ad.flatMap((a) => [`${a}.webp`, `${a}-dik.webp`]).filter((f) => !existsSync(join('public/tarih/gravur/kare', f)));
    expect(eksik, 'node scripts/tarih/gravur/kareler.mjs <sunucu> yatay|dik').toEqual([]);
  });
});
