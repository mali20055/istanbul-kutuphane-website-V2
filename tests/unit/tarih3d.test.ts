// /tarih 3B pilotu (Faz 1, K-61): kaynak kartı kuralları, koordinat sistemi, şehir üreticisi.
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { EVIDENCE_ORDER, lookOf, overall, type Card } from '@/lib/tarih3d/kanit';
import { BOX, Heightfield, WORLD_H, WORLD_W, distToLines, inPolygon, toLatLon, toXZ } from '@/lib/tarih3d/geo';
import { CAMERAS, CARDS, LABELS, LANDMARKS, SHIPS, SOURCES, YEAR } from '@/lib/tarih3d/sahne1453';
import { INST_STRIDE, uret, type Lines } from '@/lib/tarih3d/uret';
import { yuzdelik } from '@/components/tarih3d/kalite';

describe('kaynak kartları', () => {
  test('sahnedeki her nesnenin kartı var', () => {
    const used = [
      ...LANDMARKS.map((l) => l.card),
      ...SHIPS.map((s) => s.card),
      ...LABELS.map((l) => l.card),
      // üreticinin ve motorun doğrudan andığı kartlar
      'arazi',
      'karasurlari',
      'blakherna',
      'denizsurlari',
      'galatasurlari',
      'zincir',
      'ev',
      'agac',
      'ordugah',
    ];
    for (const id of used) expect(CARDS[id], id).toBeDefined();
  });

  test('her kartın dönemi sahnenin yılını kapsar (anakronizm yok)', () => {
    for (const c of Object.values(CARDS)) {
      expect(c.period.from, c.id).toBeLessThanOrEqual(YEAR);
      expect(c.period.to, c.id).toBeGreaterThanOrEqual(YEAR);
    }
  });

  test('kart kimliği anahtarıyla aynı, her iddianın kaynağı tanımlı', () => {
    for (const [k, c] of Object.entries(CARDS)) {
      expect(c.id).toBe(k);
      expect(c.claims.length, k).toBeGreaterThan(0);
      for (const cl of c.claims) for (const s of cl.sources) expect(SOURCES[s], `${k}: ${s}`).toBeDefined();
    }
  });

  test('genel kanıt iddiaların en zayıfı; üst sınır yalnız düşürür', () => {
    const base: Card = {
      id: 'x',
      name: 'x',
      period: { from: 1400, to: 1453 },
      state: 'bakımlı',
      summary: '',
      origin: { method: 'elle', tool: '' },
      claims: [
        { aspect: 'yer', level: 'ayakta', sources: [], why: '' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: [], why: '' },
      ],
    };
    expect(overall(base)).toBe('güçlü tahmin');
    expect(overall({ ...base, overallCap: 'temsilî' })).toBe('temsilî');
    expect(overall({ ...base, overallCap: 'ayakta' })).toBe('güçlü tahmin');
    expect(EVIDENCE_ORDER.indexOf('bilinmiyor')).toBe(EVIDENCE_ORDER.length - 1);
  });

  test('görünüş kuralı: belgeli boyalı, temsilî alçı, biçimi bilinmeyen hayalet', () => {
    expect(lookOf(CARDS.ayasofya)).toBe('boyali');
    expect(lookOf(CARDS.karasurlari)).toBe('boyali');
    expect(lookOf(CARDS.ev)).toBe('alci');
    expect(lookOf(CARDS.ordugah)).toBe('alci');
    expect(lookOf(CARDS.havariyun)).toBe('hayalet');
    // yalnız Havariyun hayalet: biçimi kaynakta yok
    expect(Object.values(CARDS).filter((c) => lookOf(c) === 'hayalet').map((c) => c.id)).toEqual(['havariyun']);
  });
});

describe('koordinatlar', () => {
  test('kutu ölçüleri üretilen arazi verisiyle aynı', () => {
    const meta = JSON.parse(readFileSync('public/tarih3d/1453/arazi.json', 'utf8')) as { box: { lon: number[]; lat: number[]; w: number; h: number } };
    expect(meta.box.lon).toEqual([BOX.lon0, BOX.lon1]);
    expect(meta.box.lat).toEqual([BOX.lat0, BOX.lat1]);
    expect(Math.abs(meta.box.w - WORLD_W)).toBeLessThan(0.5);
    expect(Math.abs(meta.box.h - WORLD_H)).toBeLessThan(0.5);
  });

  test('toXZ ve toLatLon birbirinin tersi; x doğuya, z güneye', () => {
    const [x, z] = toXZ(41.00858, 28.98003);
    const ll = toLatLon(x, z);
    expect(ll.lat).toBeCloseTo(41.00858, 9);
    expect(ll.lon).toBeCloseTo(28.98003, 9);
    const [xe] = toXZ(41.0, 29.0);
    const [xw] = toXZ(41.0, 28.9);
    expect(xe).toBeGreaterThan(xw);
    const [, zn] = toXZ(41.09, 29.0);
    const [, zs] = toXZ(40.98, 29.0);
    expect(zs).toBeGreaterThan(zn);
  });

  test('yükselti çözme (R yüksek bayt, G düşük bayt) ve çift doğrusal örnekleme', () => {
    // 2×2: 0 m, 10 m / 20 m, 30 m
    const enc = (h: number) => {
      const v = Math.round((h + 100) * 20);
      return [v >> 8, v & 255, 0, 255];
    };
    const rgba = new Uint8Array([...enc(0), ...enc(10), ...enc(20), ...enc(30)]);
    const hf = Heightfield.decode(rgba, 2, 2);
    expect(Array.from(hf.data)).toEqual([0, 10, 20, 30]);
    expect(hf.at(0, 0)).toBeCloseTo(15, 6);
    expect(hf.at(-WORLD_W / 2, -WORLD_H / 2)).toBeCloseTo(0, 6);
    expect(hf.at(WORLD_W, WORLD_H)).toBeCloseTo(30, 6);
  });

  test('çokgen ve çizgi uzaklığı', () => {
    const sq = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ];
    expect(inPolygon(5, 5, sq)).toBe(true);
    expect(inPolygon(15, 5, sq)).toBe(false);
    expect(distToLines(5, 3, [[[0, 0], [10, 0]]])).toBeCloseTo(3, 9);
  });

  test('kameralar kutunun içine bakar', () => {
    for (const c of CAMERAS) {
      const [x, z] = toXZ(c.lat, c.lon);
      expect(Math.abs(x), c.id).toBeLessThan(WORLD_W / 2);
      expect(Math.abs(z), c.id).toBeLessThan(WORLD_H / 2);
    }
  });
});

describe('şehir üreticisi', () => {
  // Yapay arazi: her yer 20 m kara; sur içi ve Galata büyük dikdörtgenler. Deniz yok: gemi çıkmaz.
  const W = 64;
  const H = 56;
  const heights = new Float32Array(W * H).fill(20);
  const rect = (lat0: number, lon0: number, lat1: number, lon1: number) => [toXZ(lat0, lon0), toXZ(lat0, lon1), toXZ(lat1, lon1), toXZ(lat1, lon0)].map(([x, z]) => [x, z]);
  const line = (a: [number, number], b: [number, number]) => [[toXZ(...a), toXZ(...b)].map(([x, z]) => [x, z])];
  const lines: Lines = {
    kara_ic: line([41.0, 28.925], [41.04, 28.93]),
    kara_dis: line([41.0, 28.923], [41.04, 28.928]),
    hendek: line([41.0, 28.922], [41.04, 28.927]),
    blakherna: line([41.04, 28.93], [41.042, 28.935]),
    deniz: line([41.0, 28.99], [41.03, 28.99]),
    galata: line([41.02, 28.97], [41.03, 28.98]),
    zincir: line([41.016, 28.978], [41.022, 28.978]),
    sur_ici: rect(40.995, 28.93, 41.04, 28.988),
    galata_ici: rect(41.019, 28.968, 41.03, 28.982),
  };
  const run = (density: number) => uret({ heights: new Float32Array(heights), w: W, h: H, lines, density });

  test('aynı girdi aynı şehri üretir', () => {
    const a = run(0.45);
    const b = run(0.45);
    expect(a.houses).toEqual(b.houses);
    expect(a.tents).toEqual(b.tents);
    expect(a.solid.position.length).toBe(b.solid.position.length);
  });

  test('her nesne numarası kartlı bir nesneye çıkar; hayalet yalnız Havariyun', () => {
    const o = run(0.45);
    const ids = new Set<number>(o.solid.oid);
    for (const id of ids) {
      const obj = o.objects[id - 1];
      expect(obj, String(id)).toBeDefined();
      expect(CARDS[obj.card], obj.card).toBeDefined();
    }
    const ghost = new Set<number>(o.ghost.oid);
    expect([...ghost].map((i) => o.objects[i - 1].card)).toEqual(['havariyun']);
  });

  test('evler sur içinde ya da kümelerde, simge yapıların boş alanına girmez', () => {
    const o = run(1);
    expect(o.houses.length % INST_STRIDE).toBe(0);
    expect(o.houses.length / INST_STRIDE).toBeGreaterThan(1000);
    const [hx, hz] = toXZ(LANDMARKS.find((l) => l.id === 'hipodrom')!.lat, LANDMARKS.find((l) => l.id === 'hipodrom')!.lon);
    for (let i = 0; i < o.houses.length; i += INST_STRIDE) {
      expect(Math.hypot(o.houses[i] - hx, o.houses[i + 2] - hz)).toBeGreaterThanOrEqual(260);
    }
    // yoğunluk ev sayısını azaltır
    expect(run(0.45).houses.length).toBeLessThan(o.houses.length * 0.6);
  });

  test('çadırlar sur içinde değil', () => {
    const o = run(0.75);
    expect(o.tents.length).toBeGreaterThan(0);
    for (let i = 0; i < o.tents.length; i += INST_STRIDE) expect(inPolygon(o.tents[i], o.tents[i + 2], lines.sur_ici)).toBe(false);
  });
});

test('yüzdelik', () => {
  expect(yuzdelik([5, 1, 4, 2, 3], 50)).toBe(3);
  expect(yuzdelik(Array.from({ length: 100 }, (_, i) => i + 1), 95)).toBe(95);
  expect(yuzdelik([], 95)).toBe(0);
});
