import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHAPTERS, CLOSING, MARKS, OPENING, VIEWS, type ViewId } from '@/lib/tarih/film';
import { IMAGES } from '@/lib/tarih/images';
import {
  RASTERS,
  TILE,
  TILE_LEVELS,
  mapTiles,
  tileLevel,
  VIDEO_LEN,
  buildItems,
  camTransform,
  dwell,
  fitCam,
  fitView,
  parseRuns,
  project,
  sceneKey,
  stageOf,
  totalMinutes,
  zoomPath,
  type Cam,
} from '@/lib/tarih/timeline';

const PUB = join(process.cwd(), 'public', 'tarih');
const items = buildItems();

describe('buildItems', () => {
  it('açılış, her bölüm için künye + perdeler, kapanış', () => {
    const beats = OPENING.length + CHAPTERS.reduce((a, c) => a + c.beats.length, 0) + CLOSING.length;
    expect(items).toHaveLength(beats + CHAPTERS.length);
    expect(CHAPTERS).toHaveLength(17);
    const titles = items.filter((i) => i.kind === 'title');
    expect(titles.map((t) => t.id)).toEqual(CHAPTERS.map((c) => `bolum-${c.id}`));
    expect(items[0].ci).toBe(-1);
    expect(items.at(-1)?.id).toBe('sehrin-haritasi');
    expect(items.at(-1)?.ci).toBe(CHAPTERS.length);
  });

  it('kimlikler benzersiz (URL çapası olarak kullanılıyor)', () => {
    const ids = items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  });

  it('bölüm numarası sıralı ve her bölümün en az bir perdesi var', () => {
    for (const ch of CHAPTERS) expect(ch.beats.length).toBeGreaterThan(0);
    const ci = items.map((i) => i.ci);
    for (let k = 1; k < ci.length; k++) expect(ci[k]).toBeGreaterThanOrEqual(ci[k - 1]);
  });
});

describe('senaryo bütünlüğü', () => {
  const geo = JSON.parse(readFileSync(join(PUB, 'geo.json'), 'utf8')) as { layers: Record<string, unknown> };

  it('her görselin künyesi ve dosyaları var', () => {
    const used = new Set<string>();
    for (const it of items) {
      const s = stageOf(it);
      if (s.k === 'gorsel') used.add(s.img);
      if (it.kind === 'beat' && it.beat.eser) used.add(it.beat.eser.img);
    }
    expect(used.size).toBeGreaterThan(20);
    for (const id of used) {
      const m = IMAGES[id];
      expect(m, id).toBeDefined();
      expect(m.by.length, id).toBeGreaterThan(0);
      expect(m.lic.length, id).toBeGreaterThan(0);
      expect(m.alt.length, id).toBeGreaterThan(0);
      // Boylar artan sırada, özgünü aşmıyor (Commons'un büyüttüğü küçük resimden sahte büyük boy yok)
      expect(m.sizes.length, id).toBeGreaterThan(0);
      expect([...m.sizes].sort((a, b) => a - b), id).toEqual(m.sizes);
      expect(m.w, id).toBe(m.sizes.at(-1));
      expect(m.w, id).toBeLessThanOrEqual(m.ow);
      for (const f of [...m.sizes.map((x) => `${id}-${x}.avif`), `${id}-960.webp`]) expect(existsSync(join(PUB, 'img', f)), f).toBe(true);
    }
  });

  it('videoların dosyaları ve afişleri var', () => {
    for (const v of Object.keys(VIDEO_LEN)) {
      for (const f of [`${v}.webm`, `${v}.mp4`, `${v}-0.avif`, `${v}-1.avif`]) expect(existsSync(join(PUB, 'video', f)), f).toBe(true);
    }
  });

  it('harita katmanları geo.json’da, yer adları MARKS’ta tanımlı', () => {
    for (const it of items) {
      const s = it.kind === 'beat' ? it.beat.stage : it.first.stage;
      if (s.k !== 'harita') continue;
      expect(VIEWS[s.view], s.view).toBeDefined();
      for (const l of [...(s.layers ?? []), ...(s.draw ?? [])]) expect(geo.layers[l], `${it.id}: ${l}`).toBeDefined();
      for (const m of s.marks ?? []) expect(MARKS[m], `${it.id}: ${m}`).toBeDefined();
    }
  });

  it('harita altlıkları ve bütün ayrıntı karoları yerinde', () => {
    for (const r of RASTERS) {
      for (const ext of ['avif', 'webp']) expect(existsSync(join(PUB, 'harita', `${r.id}-${r.px}.${ext}`)), `${r.id}-${r.px}.${ext}`).toBe(true);
    }
    TILE_LEVELS.forEach((l, li) => {
      const cols = Math.ceil((l.r[2] * l.d) / TILE);
      const rows = Math.ceil((l.r[3] * l.d) / TILE);
      for (let c = 0; c < cols; c++)
        for (let r = 0; r < rows; r++) expect(existsSync(join(PUB, 'harita', 't', String(li), `${c}-${r}.avif`)), `${li}/${c}-${r}`).toBe(true);
    });
  });
});

describe('stageOf', () => {
  it('bölüm künyesinde harita çizimsiz ve adsız durur', () => {
    let checked = 0;
    for (const it of items) {
      if (it.kind !== 'title') continue;
      const src = it.first.stage;
      const s = stageOf(it);
      if (src.k !== 'harita' || s.k !== 'harita') {
        expect(s).toBe(src);
        continue;
      }
      checked++;
      expect(s.marks).toBeUndefined();
      expect(s.draw).toBeUndefined();
      for (const l of s.layers ?? []) expect(src.draw ?? []).not.toContain(l);
      expect(s.view).toBe(src.view);
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('perdelerde sahne olduğu gibi', () => {
    const b = items.find((i) => i.kind === 'beat');
    expect(b && b.kind === 'beat' && stageOf(b) === b.beat.stage).toBe(true);
  });
});

describe('sceneKey', () => {
  it('harita ve silüet tek katman; görsel ve video kendi anahtarıyla', () => {
    expect(sceneKey({ k: 'harita', view: 'bogaz' })).toBe(sceneKey({ k: 'harita', view: 'yarimada', layers: ['eskikiyi'] }));
    expect(sceneKey({ k: 'siluet', upto: 'bizans' })).toBe(sceneKey({ k: 'siluet', upto: 'sinan', fire: true }));
    expect(sceneKey({ k: 'gorsel', img: 'a' })).not.toBe(sceneKey({ k: 'gorsel', img: 'b' }));
    expect(sceneKey({ k: 'video', v: 'ucus' })).toBe('video:ucus');
    expect(sceneKey({ k: 'acilis' })).toBe(sceneKey({ k: 'epigraf' }));
    // Kapanış haritası belgeselin haritasını devralır (kamera son haritadan uçar)
    expect(sceneKey({ k: 'atlas' })).toBe(sceneKey({ k: 'harita', view: 'bogaz' }));
  });
});

describe('dwell', () => {
  it('künye 4,2 sn; her an en az 5,2 sn; video sonuna kadar', () => {
    for (const it of items) {
      const ms = dwell(it);
      if (it.kind === 'title') expect(ms).toBe(4200);
      else {
        expect(ms).toBeGreaterThanOrEqual(5200);
        if (it.beat.stage.k === 'video') expect(ms).toBeGreaterThanOrEqual(VIDEO_LEN[it.beat.stage.v] * 1000 + 900);
        if (it.beat.hold) expect(ms).toBeGreaterThanOrEqual(it.beat.hold);
      }
    }
  });

  it('uzun metin daha uzun kalır', () => {
    const base = { kind: 'beat' as const, id: 'x', chapter: null, ci: 0 };
    const short = dwell({ ...base, beat: { id: 'x', stage: { k: 'ayasofya' }, text: 'kısa' } });
    const long = dwell({ ...base, beat: { id: 'x', stage: { k: 'ayasofya' }, text: Array(80).fill('söz').join(' ') } });
    expect(long).toBeGreaterThan(short);
    expect(long).toBe(Math.round(2600 + (80 / 200) * 60_000));
  });

  it('film toplamı makul (15–45 dk)', () => {
    const m = totalMinutes(items);
    expect(m).toBeGreaterThanOrEqual(15);
    expect(m).toBeLessThanOrEqual(45);
  });
});

describe('parseRuns', () => {
  it('italik ve kalın parçaları ayırır', () => {
    expect(parseRuns('Şehrin adı *Byzantion*, sonra **Konstantinopolis** oldu.')).toEqual([
      { t: 'Şehrin adı ' },
      { t: 'Byzantion', i: true },
      { t: ', sonra ' },
      { t: 'Konstantinopolis', b: true },
      { t: ' oldu.' },
    ]);
  });
  it('düz metin tek parça; boş metin boş dizi', () => {
    expect(parseRuns('İstanbul')).toEqual([{ t: 'İstanbul' }]);
    expect(parseRuns('')).toEqual([]);
  });
});

describe('project', () => {
  it('köken karosunun sol üst köşesi (0, 0)', () => {
    // z14 karo (9507, 6139) sol üst köşesi
    const n = 2 ** 14;
    const lon = (9507 / n) * 360 - 180;
    const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * 6139) / n))) * 180) / Math.PI;
    const [x, y] = project([lat, lon]);
    expect(Math.abs(x)).toBeLessThan(1e-6);
    expect(Math.abs(y)).toBeLessThan(1e-6);
  });
  it('doğu +x, kuzey −y', () => {
    const [x0, y0] = project([41, 29]);
    const [x1] = project([41, 29.01]);
    const [, y1] = project([41.01, 29]);
    expect(x1).toBeGreaterThan(x0);
    expect(y1).toBeLessThan(y0);
  });
});

describe('kamera', () => {
  const safe = { x: 420, y: 80, w: 960, h: 760 };

  it('fitView görünümü güvenli alana sığdırır', () => {
    for (const id of Object.keys(VIEWS) as ViewId[]) {
      const c = fitView(id, safe);
      expect(c.vw).toBeGreaterThan(0);
      const t = camTransform(c, safe);
      const [x, y] = project(VIEWS[id].c);
      // Görünümün merkezi güvenli alanın merkezine düşer.
      expect(t.tx + x * t.s).toBeCloseTo(safe.x + safe.w / 2, 6);
      expect(t.ty + y * t.s).toBeCloseTo(safe.y + safe.h / 2, 6);
    }
  });

  it('fitCam ekranı altlığın içinde tutar (masaüstü, tablet, telefon)', () => {
    const screens = [
      { vw: 1440, vh: 900, safe },
      { vw: 820, vh: 1180, safe: { x: 40, y: 120, w: 740, h: 600 } },
      { vw: 390, vh: 844, safe: { x: 16, y: 80, w: 358, h: 420 } },
    ];
    const z11 = RASTERS[0].r;
    for (const sc of screens) {
      for (const id of Object.keys(VIEWS) as ViewId[]) {
        const c = fitCam(id, sc.safe, sc.vw, sc.vh);
        const t = camTransform(c, sc.safe);
        const left = -t.tx / t.s;
        const right = (sc.vw - t.tx) / t.s;
        const top = -t.ty / t.s;
        const bottom = (sc.vh - t.ty) / t.s;
        expect(left, `${id} @${sc.vw}`).toBeGreaterThanOrEqual(z11[0]);
        expect(right, `${id} @${sc.vw}`).toBeLessThanOrEqual(z11[0] + z11[2]);
        expect(top, `${id} @${sc.vw}`).toBeGreaterThanOrEqual(z11[1]);
        expect(bottom, `${id} @${sc.vw}`).toBeLessThanOrEqual(z11[1] + z11[3]);
        expect(c.vw).toBe(fitView(id, sc.safe).vw);
      }
    }
  });

  it('zoomPath uçlarda başlangıç ve hedef görünümü verir', () => {
    const a: Cam = { cx: 100, cy: 200, vw: 900 };
    const b: Cam = { cx: 1400, cy: -300, vw: 300 };
    const p = zoomPath(a, b);
    const s = p.at(0);
    expect(s.cx).toBeCloseTo(a.cx, 6);
    expect(s.cy).toBeCloseTo(a.cy, 6);
    expect(s.vw).toBeCloseTo(a.vw, 6);
    expect(p.at(1)).toEqual(b);
    // Uzak iki görünüm arasında önce uzaklaşır.
    expect(p.at(0.5).vw).toBeGreaterThan(Math.max(a.vw, b.vw));
    expect(p.ms).toBeGreaterThan(0);
  });

  it('zoomPath aynı merkezde yalnız ölçek değiştirir', () => {
    const a: Cam = { cx: 10, cy: 10, vw: 1000 };
    const b: Cam = { cx: 10, cy: 10, vw: 250 };
    const p = zoomPath(a, b);
    expect(p.at(0.5).cx).toBe(10);
    expect(p.at(0.5).vw).toBeCloseTo(500, 6);
    expect(p.at(1).vw).toBeCloseTo(250, 6);
  });
});

describe('mapTiles', () => {
  it('tileLevel yetecek en seyrek düzeyi seçer', () => {
    expect(tileLevel(0.1)).toBe(0);
    expect(tileLevel(0.6)).toBe(1);
    expect(tileLevel(1.3)).toBe(2);
    expect(tileLevel(2.5)).toBe(3);
    expect(tileLevel(5)).toBe(4);
    expect(tileLevel(40)).toBe(TILE_LEVELS.length - 1);
  });

  it('her görünümde ekranı boşluksuz örter, keskin ve bellekte ölçülü kalır', () => {
    const screens = [
      { vw: 1440, vh: 900, safe: { x: 560, y: 96, w: 820, h: 720 }, dpr: [1, 2] },
      { vw: 2000, vh: 1125, safe: { x: 760, y: 0, w: 1180, h: 1125 }, dpr: [1, 1.25] },
      { vw: 390, vh: 844, safe: { x: 16, y: 80, w: 358, h: 420 }, dpr: [2.5] },
    ];
    for (const sc of screens) {
      for (const dpr of sc.dpr) {
        for (const id of Object.keys(VIEWS) as ViewId[]) {
          const t = camTransform(fitCam(id, sc.safe, sc.vw, sc.vh), sc.safe);
          const view: [number, number, number, number] = [-t.tx / t.s, -t.ty / t.s, (sc.vw - t.tx) / t.s, (sc.vh - t.ty) / t.s];
          const need = t.s * dpr;
          const tiles = mapTiles(view, need);
          const top = tileLevel(need);
          const tag = `${id} @${sc.vw}×${dpr}`;
          // Alttan üste sıralı
          for (let i = 1; i < tiles.length; i++) expect(tiles[i].level, tag).toBeGreaterThanOrEqual(tiles[i - 1].level);
          // Ekranın her noktası bir karoyla örtülü; seçilen düzeyin iç bölgesindeyse o düzeyle
          const L = TILE_LEVELS[top];
          for (let gx = 0; gx <= 12; gx++) {
            for (let gy = 0; gy <= 8; gy++) {
              const x = view[0] + ((view[2] - view[0]) * gx) / 12;
              const y = view[1] + ((view[3] - view[1]) * gy) / 8;
              const inTile = (m: (typeof tiles)[number]) => x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h;
              expect(tiles.some(inTile), `${tag} (${x | 0}, ${y | 0})`).toBe(true);
              const e = L.edge;
              if (x > L.r[0] + e && x < L.r[0] + L.r[2] - e && y > L.r[1] + e && y < L.r[1] + L.r[3] - e)
                expect(tiles.some((m) => m.level === top && inTile(m)), `${tag} üst düzey`).toBe(true);
            }
          }
          // Çözülmüş karoların belleği (RGBA) ölçülü
          const bytes = tiles.reduce((n, m) => n + m.w * TILE_LEVELS[m.level].d * m.h * TILE_LEVELS[m.level].d * 4, 0);
          expect(bytes, tag).toBeLessThan(dpr > 1.5 ? 200e6 : 120e6);
        }
      }
    }
  });

  it('dar görünümde (Akropol) en ayrıntılı düzey seçilir', () => {
    const safe = { x: 760, y: 0, w: 1180, h: 1125 };
    const t = camTransform(fitCam('akropol', safe, 2000, 1125), safe);
    expect(tileLevel(t.s)).toBe(TILE_LEVELS.length - 1);
    const tiles = mapTiles([-t.tx / t.s, -t.ty / t.s, (2000 - t.tx) / t.s, (1125 - t.ty) / t.s], t.s);
    expect(tiles.every((m) => m.level === TILE_LEVELS.length - 1)).toBe(true);
    expect(tiles.length).toBeLessThanOrEqual(9);
  });
});
