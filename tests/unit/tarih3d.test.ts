// /tarih 3B (Faz 1, K-61; Faz 2, K-62; Faz 3, K-63): kaynak kartı kuralları, sahne kaydı, koordinat sistemi, kamera reçeteleri,
// şehir üreticisi, veri sürümleri ve boyut bütçesi.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { EVIDENCE_ORDER, lookOf, overall, type Card } from '@/lib/tarih3d/kanit';
import { BOX, Heightfield, WORLD_H, WORLD_W, distToLines, inPolygon, toLatLon, toXZ } from '@/lib/tarih3d/geo';
import { CAMERAS, CARDS, LABELS, LANDMARKS, SHIPS, SOURCES, YEAR } from '@/lib/tarih3d/sahne1453';
import { INST_STRIDE, uret, type Lines } from '@/lib/tarih3d/uret';
import { denetle, yildaMi } from '@/lib/tarih3d/sahne';
import { SAHNELER } from '@/lib/tarih3d/sahneler';
import { aradaPoz, konumdanPoz, pozKonum, receteyePoz, ucusSuresi, viewOffset, type Poz } from '@/lib/tarih3d/kamera';
import { VARLIKLAR } from '@/lib/tarih3d/varliklar';
import { sahneBoyu, varlikUrl } from '@/lib/tarih3d/varlik';
import { CHAPTERS, VIEWS, type LatLon, type MarkId } from '@/lib/tarih/film';
import { BELGESEL_BOLUM, BELGESEL_BOLUMLER, BELGESEL_RECETE, ISGAL_BOLGELERI, SALACAK, katmanCizgileri, kutuyaKirp, markOf, salacakPoz, unproject, yakinSahne, yilKunye, yolToLatLon } from '@/lib/tarih3d/belgesel';
import { SIL_BUILDINGS } from '@/lib/tarih/siluet';
import { YAPILAR, halAt, halKutlesi, yapiAl } from '@/lib/tarih3d/haller';
import { ESKI_SURLAR, YUKSELME, surKarti } from '@/lib/tarih3d/zaman';
import { yildakiNesneler, zamanKarti } from '@/lib/tarih3d/zamanOlay';
import { buildItems, project, stageOf } from '@/lib/tarih/timeline';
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
  const run = (density: number) => uret({ sahne: '1453', heights: new Float32Array(heights), w: W, h: H, lines, density });

  test('aynı girdi aynı şehri üretir', () => {
    const a = run(0.45);
    const b = run(0.45);
    expect(a.evler).toEqual(b.evler);
    expect(a.tents).toEqual(b.tents);
    expect(a.solid.position.length).toBe(b.solid.position.length);
  });

  test('her nesne numarası kartlı ve yılı tutan bir nesneye çıkar; hayalet yalnız Havariyun', () => {
    const o = run(0.45);
    const ids = new Set<number>(o.solid.oid);
    for (const id of ids) {
      const obj = o.objects[id - 1];
      expect(obj, String(id)).toBeDefined();
      expect(yildaMi(CARDS[obj.card], YEAR), obj.card).toBe(true);
    }
    expect(o.stats.skipped).toBe(0);
    const ghost = new Set<number>(o.ghost.oid);
    expect([...ghost].map((i) => o.objects[i - 1].card)).toEqual(['havariyun']);
  });

  const evSayisi = (o: ReturnType<typeof run>) => o.evler.reduce((n, e) => n + e.dizi.length / INST_STRIDE, 0);

  test('evler sur içinde ya da kümelerde, simge yapıların boş alanına girmez', () => {
    const o = run(1);
    for (const e of o.evler) expect(e.dizi.length % INST_STRIDE).toBe(0);
    expect(evSayisi(o)).toBeGreaterThan(1000);
    expect(evSayisi(o)).toBe(o.stats.evler);
    const [hx, hz] = toXZ(LANDMARKS.find((l) => l.id === 'hipodrom')!.lat, LANDMARKS.find((l) => l.id === 'hipodrom')!.lon);
    for (const { dizi } of o.evler)
      for (let i = 0; i < dizi.length; i += INST_STRIDE) {
        expect(Math.hypot(dizi[i] - hx, dizi[i + 2] - hz)).toBeGreaterThanOrEqual(260);
      }
    // yoğunluk ev sayısını azaltır
    expect(evSayisi(run(0.45))).toBeLessThan(evSayisi(o) * 0.6);
  });

  test('1453 dokusu: sur içi Bizans evleri, Galata taş evleri, Üsküdar Osmanlı; Osmanlı çıkmalı ev yok', () => {
    const o = run(1);
    const turler = new Set(o.evler.map((e) => e.tur));
    for (const t of ['bizans-tek', 'bizans-gurfe', 'bizans-avlu', 'galata-tas'] as const) expect(turler.has(t), t).toBe(true);
    for (const t of ['osmanli-iki', 'osmanli-uc', 'kagir-sira', 'apartman'] as const) expect(turler.has(t), t).toBe(false);
    const galata = o.evler.find((e) => e.tur === 'galata-tas')!;
    for (let i = 0; i < galata.dizi.length; i += INST_STRIDE) expect(inPolygon(galata.dizi[i], galata.dizi[i + 2], lines.galata_ici)).toBe(true);
    expect(o.stats.sokak_m).toBeGreaterThan(1000);
  });

  test('yük denemesi: istenen sayıda ev sur içine yerleşir', () => {
    const o = uret({ sahne: '1453', heights: new Float32Array(heights), w: W, h: H, lines, density: 1, evSayisi: 3000 });
    expect(evSayisi(o)).toBe(3000);
    for (const { dizi } of o.evler) for (let i = 0; i < dizi.length; i += INST_STRIDE) expect(inPolygon(dizi[i], dizi[i + 2], lines.sur_ici)).toBe(true);
  });

  test('çadırlar sur içinde değil', () => {
    const o = run(0.75);
    expect(o.tents.length).toBeGreaterThan(0);
    for (let i = 0; i < o.tents.length; i += INST_STRIDE) expect(inPolygon(o.tents[i], o.tents[i + 2], lines.sur_ici)).toBe(false);
  });
});

describe('sahne kaydı (Faz 2)', () => {
  test('kayıttaki her sahne denetimden geçer (kartsız ya da dönemsiz nesne yok)', () => {
    for (const s of Object.values(SAHNELER)) expect(denetle(s), s.id).toEqual([]);
  });

  test('denetim dönemsiz nesneyi ve bilinmeyen kaynağı yakalar', () => {
    const s = SAHNELER['1453'];
    const bozuk = {
      ...s,
      cards: { ...s.cards, ayasofya: { ...s.cards.ayasofya, period: { from: 1500, to: 1600 } }, zincir: { ...s.cards.zincir, claims: [{ aspect: 'yer' as const, level: 'belgeli' as const, sources: ['yok'], why: '' }] } },
    };
    const sorun = denetle(bozuk);
    expect(sorun.some((x) => x.includes('ayasofya') && x.includes('1453'))).toBe(true);
    expect(sorun.some((x) => x.includes('bilinmeyen kaynak yok'))).toBe(true);
  });

  test('üretici yılı tutmayan yapıyı çizmez', () => {
    const s = SAHNELER['1453'];
    const eski = s.cards.galatakulesi;
    // geçici olarak Galata Kulesi'ni 1500'den sonraya taşı
    s.cards.galatakulesi = { ...eski, period: { from: 1500, to: 1600 } };
    try {
      const W = 16;
      const H = 14;
      const empty: Lines = { kara_ic: [], kara_dis: [[[0, 0], [1, 1]]], hendek: [], blakherna: [], deniz: [], galata: [], zincir: [], sur_ici: [[0, 0], [1, 0], [1, 1]], galata_ici: [[0, 0], [1, 0], [1, 1]] };
      const o = uret({ sahne: '1453', heights: new Float32Array(W * H).fill(20), w: W, h: H, lines: empty, density: 0.1 });
      expect(o.objects.some((x) => x.card === 'galatakulesi')).toBe(false);
      expect(o.stats.skipped).toBe(1);
    } finally {
      s.cards.galatakulesi = eski;
    }
  });
});

describe('kamera reçeteleri (Faz 2)', () => {
  const full = { w: 1440, h: 900 };
  const safe = { x: 640, y: 100, w: 712, h: 688 };

  test('poz ↔ konum birbirinin tersi', () => {
    const p: Poz = { x: 120, y: 5, z: -340, bearing: 60, elevation: 24, dist: 3300 };
    const { eye, target } = pozKonum(p);
    const q = konumdanPoz(eye, target);
    expect(q.bearing).toBeCloseTo(60, 6);
    expect(q.elevation).toBeCloseTo(24, 6);
    expect(q.dist).toBeCloseTo(3300, 4);
    expect(q.x).toBeCloseTo(120, 6);
  });

  test('görünüm güvenli alana sığar: geniş görünüm daha uzaktan, dar ekranda daha uzaktan', () => {
    const halic = receteyePoz({ view: VIEWS.halic }, full, safe, 32);
    const yarimada = receteyePoz({ view: VIEWS.yarimada }, full, safe, 32);
    expect(yarimada.dist).toBeGreaterThan(halic.dist);
    const tel = receteyePoz({ view: VIEWS.halic }, { w: 390, h: 844 }, { x: 14, y: 66, w: 362, h: 410 }, 42);
    expect(tel.dist).toBeGreaterThan(halic.dist);
    // hedef görünümün merkezi
    const [x, z] = toXZ(...VIEWS.halic.c);
    expect(halic.x).toBeCloseTo(x, 6);
    expect(halic.z).toBeCloseTo(z, 6);
  });

  test('izdüşüm kaydırması bakılan noktayı güvenli alanın ortasına taşır', () => {
    const { ox, oy } = viewOffset(full, safe);
    // setViewOffset(full, ox, oy): bakılan nokta ekranda (W/2 − ox, H/2 − oy)
    expect(full.w / 2 - ox).toBe(safe.x + safe.w / 2);
    expect(full.h / 2 - oy).toBe(safe.y + safe.h / 2);
  });

  test('uçuş süresi: en çok 2,4 sn, hızla kısalır, İzle beklemesinin %45ini aşmaz', () => {
    const a = receteyePoz({ view: VIEWS.halic }, full, safe, 32);
    const b = receteyePoz({ view: VIEWS.yarimada, bearing: 40 }, full, safe, 32);
    expect(ucusSuresi(a, b)).toBeLessThanOrEqual(2400);
    expect(ucusSuresi(a, a)).toBe(900);
    expect(ucusSuresi(a, b, 1.5)).toBeLessThan(ucusSuresi(a, b, 1));
    expect(ucusSuresi(a, b, 1, 3000)).toBeLessThanOrEqual(1350);
  });

  test('ara poz: uçlarda tam, yön kısa yoldan döner', () => {
    const a: Poz = { x: 0, y: 0, z: 0, bearing: 350, elevation: 30, dist: 1000 };
    const b: Poz = { x: 1000, y: 0, z: 0, bearing: 10, elevation: 50, dist: 4000 };
    expect(aradaPoz(a, b, 0)).toEqual(a);
    const e = aradaPoz(a, b, 1);
    expect(e.x).toBeCloseTo(1000, 6);
    expect(e.dist).toBeCloseTo(4000, 4);
    expect(e.bearing).toBeCloseTo(10, 6);
    const m = aradaPoz(a, b, 0.5);
    expect(m.bearing < 20 || m.bearing > 340).toBe(true);
  });
});

describe('veri sürümleri ve boyut bütçesi (Faz 2)', () => {
  test('sürüm özetleri diskteki dosyalarla aynı (veri değişince: node scripts/tarih3d/surum.mjs)', () => {
    const dirs = readdirSync('public/tarih3d').filter((d) => statSync(`public/tarih3d/${d}`).isDirectory());
    expect(Object.keys(VARLIKLAR).sort()).toEqual(dirs.sort());
    for (const d of dirs) {
      const files = readdirSync(`public/tarih3d/${d}`).filter((f) => !/\.(txt|md)$/i.test(f));
      expect(Object.keys(VARLIKLAR[d]).sort(), d).toEqual(files.sort());
      for (const f of files) {
        const buf = readFileSync(`public/tarih3d/${d}/${f}`);
        expect(VARLIKLAR[d][f].v, `${d}/${f}`).toBe(createHash('sha256').update(buf).digest('hex').slice(0, 10));
        expect(VARLIKLAR[d][f].bytes).toBe(buf.length);
      }
    }
  });

  test('her sahnenin ilk indirmesi ≤ 1,5 MB, dönem klasörü ≤ 5 MB', () => {
    for (const s of Object.values(SAHNELER)) {
      const ilk = sahneBoyu(s.veri.dir, [s.veri.arazi, s.veri.renk, s.veri.cizgiler]);
      expect(ilk, s.id).toBeGreaterThan(0);
      expect(ilk, s.id).toBeLessThanOrEqual(1.5 * 1024 * 1024);
      const hepsi = Object.values(VARLIKLAR[s.veri.dir]).reduce((t, f) => t + f.bytes, 0);
      expect(hepsi, s.id).toBeLessThanOrEqual(5 * 1024 * 1024);
    }
  });

  test('adres içerik özetini taşır', () => {
    expect(varlikUrl('1453', 'arazi.png')).toBe(`/tarih3d/1453/arazi.png?v=${VARLIKLAR['1453']['arazi.png'].v}`);
    expect(varlikUrl('1453', 'yok.png')).toBe('/tarih3d/1453/yok.png');
  });
});

describe('belgeselde 3B (Faz 3, Faz 11, Faz 12, Faz 13)', () => {
  const items = buildItems();
  const geo = JSON.parse(readFileSync('public/tarih/geo.json', 'utf8')) as { layers: Record<string, { d: string; items?: { label: string; d: string }[] }> };

  test('reçeteler yalnız 3B bölümlerinde ve yalnız harita anlarında; I–X zaman şehrinde, XI 1453 sahnesinde', () => {
    expect(CHAPTERS.some((c) => c.id === BELGESEL_BOLUM)).toBe(true);
    for (const b of BELGESEL_BOLUMLER) expect(CHAPTERS.some((c) => c.id === b), b).toBe(true);
    for (const [id, r] of Object.entries(BELGESEL_RECETE)) {
      const it = items.find((i) => i.id === id);
      expect(it, id).toBeDefined();
      expect(BELGESEL_BOLUMLER as readonly string[], id).toContain(it!.chapter?.id);
      // harita anları; Faz 12'den silüet anları da (Salacak'tan bakışla); K-83'ten beri kimi anın yeri canlı sahne
      const k = stageOf(it!).k;
      expect(['harita', 'siluet', 'sahne'], id).toContain(k);
      if (k === 'siluet') expect(r.bakis, id).toBeDefined();
      if (it!.chapter?.id === BELGESEL_BOLUM) {
        expect(r.sahne, id).toBe('1453');
        expect(r.yil, id).toBeUndefined();
      } else {
        expect(r.sahne, id).toBe('zaman');
        expect(Number.isFinite(r.yil), id).toBe(true);
        // zaman şehrinin ad etiketi yok: adları belgeselin işaretleri verir
        expect(r.etiketler, id).toBeUndefined();
        expect(r.gok, id).toBeUndefined();
      }
    }
  });

  test('her 3B bölümünün en az bir harita anı maketle; 2B kalan harita anları maketin kutusu dışına bakar', () => {
    for (const b of BELGESEL_BOLUMLER) expect(items.some((i) => i.chapter?.id === b && BELGESEL_RECETE[i.id]), b).toBe(true);
    for (const it of items) {
      if (!(BELGESEL_BOLUMLER as readonly string[]).includes(it.chapter?.id ?? '') || BELGESEL_RECETE[it.id]) continue;
      const st = stageOf(it);
      if (st.k !== 'harita') continue;
      const v = VIEWS[st.view];
      const [lat, lon] = v.c;
      const icerde = lat > BOX.lat0 && lat < BOX.lat1 && lon > BOX.lon0 && lon < BOX.lon1;
      expect(icerde && v.w < 12000, it.id).toBe(false);
    }
  });

  test('zaman şehrinin yılı anlatı sırasıyla ilerler; geri dönüş yalnız maket gizliyken (araya 2B an girince)', () => {
    // Faz 12: XIII'te silüet 1453'ten yeniden başlar; arada görseller var, maket gizliyken şehir ışınlanır
    let once = -Infinity;
    for (const it of items) {
      const r = BELGESEL_RECETE[it.id];
      if (!r || r.sahne !== 'zaman') {
        once = -Infinity;
        continue;
      }
      expect(r.yil!, it.id).toBeGreaterThanOrEqual(once);
      if (r.sonra) expect(r.sonra.yil, it.id).toBeGreaterThan(r.yil!);
      once = r.sonra?.yil ?? r.yil!;
    }
    // I–XI'de (Faz 11) yıl hiç geri gitmez
    let i11 = -Infinity;
    for (const it of items) {
      const r = BELGESEL_RECETE[it.id];
      if (!r || r.sahne !== 'zaman' || !['tarih-oncesi', 'byzantion', 'pers-koprusu', 'klasik', 'roma', 'nova-roma', 'justinianus', 'kusatmalar', 'latinler', 'galata'].includes(it.chapter!.id)) continue;
      expect(r.yil!, it.id).toBeGreaterThanOrEqual(i11);
      i11 = r.yil!;
    }
    // yıl yazısı: kesin olmayan yıl için yazı; kesin yıllar MÖ/MS
    expect(yilKunye({ yil: -513 })).toBe('MÖ 513');
    expect(yilKunye({ yil: 1204 })).toBe('1204');
    expect(yilKunye({ yil: -6000, yilYazi: 'MÖ 6000 dolayı' })).toBe('MÖ 6000 dolayı');
    expect(yilKunye(BELGESEL_RECETE.ordular)).toBe('626 – 941');
  });

  test('takılacak sahne en yakın reçeteninki; eşitlikte öndeki', () => {
    const ids = items.map((i) => i.id);
    const x = ids.indexOf('stin-poli');
    const xi = ids.indexOf('bolum-fetih');
    expect(yakinSahne(ids, x)).toBe('zaman');
    expect(yakinSahne(ids, xi)).toBe('1453');
    // X ile XI arasındaki boşlukta: hangisi yakınsa; eşitse ileri
    const ara = ids.slice(x + 1, xi);
    expect(yakinSahne(ids, ids.indexOf('yenikapi-koy'))).toBe('zaman');
    expect(yakinSahne(['a', 'stin-poli', 'b', 'bolum-fetih'], 2)).toBe('1453');
    expect(yakinSahne(['a', 'b'], 0)).toBeNull();
    expect(ara.every((id) => !BELGESEL_RECETE[id])).toBe(true);
  });

  test('kart denetimi: zaman anlarında sahnede duran her nesnenin kanıtlı kartı var', () => {
    const sayac: Record<string, number> = {};
    for (const it of items) {
      const r = BELGESEL_RECETE[it.id];
      if (!r || r.sahne !== 'zaman') continue;
      const n = yildakiNesneler(r.yil!);
      for (const id of n) {
        const c = zamanKarti(id, r.yil!);
        expect(c, `${it.id}: ${id}`).not.toBeNull();
        expect(c!.claims.length, `${it.id}: ${id}`).toBeGreaterThan(0);
        for (const cl of c!.claims) expect(EVIDENCE_ORDER, `${it.id}: ${id}`).toContain(cl.level);
      }
      const b = it.chapter!.id;
      sayac[b] = Math.max(sayac[b] ?? 0, n.length);
    }
    // I. bölümde şehir yok (yalnız Neolitik kıyı çizgisi); II'den itibaren yerleşim, V'ten itibaren sur, VI'dan simge yapı
    expect(sayac['tarih-oncesi']).toBe(0);
    expect(sayac.byzantion).toBeGreaterThanOrEqual(2);
    expect(sayac.roma).toBeGreaterThanOrEqual(4);
    for (const b of ['nova-roma', 'justinianus', 'kusatmalar', 'latinler', 'galata']) expect(sayac[b], b).toBeGreaterThanOrEqual(5);
  });

  test('eski surlar: kaynak yılları, anakronizm yok', () => {
    const y = Object.fromEntries(ESKI_SURLAR.map((e) => [e.key, e]));
    expect(y.akropol.to).toBe(196); // Cassius Dio: Severus kuşatmadan sonra yıktırdı
    expect(y.severus.from).toBeGreaterThan(196);
    expect(y.konstantin.from).toBe(324);
    expect(y.konstantin.to).toBe(867); // Kedrenos: Exokionion'da depremde çöktü
    for (const e of ESKI_SURLAR) {
      expect(e.kart.claims.some((c) => c.aspect === 'yer'), e.key).toBe(true);
      expect(surKarti(e.key)?.id, e.key).toBe(`sur:${e.key}`);
      for (const [lat, lon] of e.hat) {
        expect(lat > BOX.lat0 && lat < BOX.lat1 && lon > BOX.lon0 && lon < BOX.lon1, e.key).toBe(true);
      }
    }
    expect(yildakiNesneler(150)).toContain('sur:akropol');
    expect(yildakiNesneler(250)).not.toContain('sur:akropol');
    expect(yildakiNesneler(1000)).not.toContain('sur:konstantin');
  });

  test('reçetenin görünümü anın haritasıyla aynı, kamera açıları makul', () => {
    for (const [id, r] of Object.entries(BELGESEL_RECETE)) {
      const st = stageOf(items.find((i) => i.id === id)!);
      // minyatür anı kendi görünümüyle (Eyüp'ten Yedikule'ye); silüet anlarında kamerayı Salacak verir
      // K-77: maketin kenarı yakınsa 3B aynı yere daha yakından bakabilir (`<görünüm>Yakin`): merkezi 2B görünümün
      // içinde, kendisi ondan dar
      if (st.k === 'harita' && !r.minyatur && !r.kutuIci) {
        if (r.view === `${st.view}Yakin`) {
          const a = VIEWS[st.view];
          const b = VIEWS[r.view];
          expect(Math.abs(b.c[0] - a.c[0]) * 111045, id).toBeLessThan(a.h / 2);
          expect(Math.abs(b.c[1] - a.c[1]) * 111320 * Math.cos((a.c[0] * Math.PI) / 180), id).toBeLessThan(a.w / 2);
          expect(b.w, id).toBeLessThan(a.w);
        } else expect(r.view, id).toBe(st.view);
      }
      // Faz 13: 2B görünümü kutunun dışına taşan an (bütün Boğaz) kutunun içinde kendi görünümüyle; gerekçe künyede
      if (r.kutuIci) {
        expect(st.k, id).toBe('harita');
        if (st.k !== 'harita') continue;
        const v2 = VIEWS[st.view];
        const disarda = !(v2.c[0] > BOX.lat0 && v2.c[0] < BOX.lat1 && v2.c[1] > BOX.lon0 && v2.c[1] < BOX.lon1) || v2.w >= 12000;
        expect(disarda, id).toBe(true);
        const v = VIEWS[r.view];
        const dLat = v.h / 2 / 111045;
        expect(v.c[0] - dLat, id).toBeGreaterThan(BOX.lat0);
        expect(v.c[0] + dLat, id).toBeLessThan(BOX.lat1);
        expect(r.kutuIci.length, id).toBeGreaterThan(10);
      }
      if (r.bakis) continue;
      if (r.minyatur) {
        expect(r.elevation, id).toBeGreaterThanOrEqual(80);
        expect(r.elevation, id).toBeLessThan(90);
        continue;
      }
      // göğü olan anlar ufku göstermek için alçaktan bakar (Faz 10)
      expect(r.elevation, id).toBeGreaterThanOrEqual(r.gok ? 5 : 20);
      expect(r.elevation, id).toBeLessThanOrEqual(70);
      expect(r.bearing, id).toBeGreaterThanOrEqual(0);
      expect(r.bearing, id).toBeLessThan(360);
    }
  });

  test('1919 işgal bölgeleri (Faz 13): kapalı halkalar kutuda, her bölgenin işareti kendi halkasının içinde', () => {
    const r = BELGESEL_RECETE.bolgeler;
    expect(r.yil).toBe(1919);
    expect(r.bolgeler).toBe(ISGAL_BOLGELERI);
    const icinde = ([y, x]: LatLon, hat: readonly LatLon[]) => {
      let ic = false;
      for (let i = 0, j = hat.length - 1; i < hat.length; j = i++) {
        const [yi, xi] = hat[i];
        const [yj, xj] = hat[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ic = !ic;
      }
      return ic;
    };
    const isaret: Record<string, MarkId> = { fransiz: 'stambul', ingiliz: 'pera', italyan: 'asya' };
    expect(ISGAL_BOLGELERI.map((b) => b.key)).toEqual(['fransiz', 'ingiliz', 'italyan']);
    expect(new Set(ISGAL_BOLGELERI.map((b) => b.renk)).size).toBe(3);
    for (const b of ISGAL_BOLGELERI) {
      expect(b.hat.length, b.key).toBeGreaterThanOrEqual(8);
      // ilk nokta sonda yinelenmez (halkayı çizen kapatır)
      expect(b.hat[0], b.key).not.toEqual(b.hat[b.hat.length - 1]);
      for (const [lat, lon] of b.hat) expect(lat > BOX.lat0 && lat < BOX.lat1 && lon > BOX.lon0 && lon < BOX.lon1, b.key).toBe(true);
      expect(icinde(markOf(isaret[b.key]).ll, b.hat), b.key).toBe(true);
      // işaretin alt yazısı bölgenin adı (renk tek başına kimlik taşımaz)
      expect(markOf(isaret[b.key]).sub, b.key).toBe(b.ad);
      for (const o of ISGAL_BOLGELERI) if (o !== b) expect(icinde(markOf(isaret[o.key]).ll, b.hat), `${b.key} ∌ ${o.key}`).toBe(false);
    }
    // Fransız bölgesi surların içi: Ayasofya ve Fatih Camii içeride, Galata Kulesi dışarıda
    const fr = ISGAL_BOLGELERI[0].hat;
    expect(icinde([41.00858, 28.98003], fr)).toBe(true);
    expect(icinde([41.01937, 28.94966], fr)).toBe(true);
    expect(icinde([41.02564, 28.97411], fr)).toBe(false);
    expect(icinde([41.02564, 28.97411], ISGAL_BOLGELERI[1].hat)).toBe(true);
  });

  test('etiketler sahnede, işaretler kutuda, çizgiler haritada var; çizilen çizgi serilenler arasında', () => {
    for (const [id, r] of Object.entries(BELGESEL_RECETE)) {
      if (r.sahne === '1453') {
        const sahne = SAHNELER[r.sahne];
        expect(sahne, id).toBeDefined();
        for (const e of r.etiketler ?? []) expect(sahne.labels.some((l) => l.card === e), `${id}: ${e}`).toBe(true);
      }
      for (const m of r.marks ?? []) {
        const [lat, lon] = markOf(m).ll;
        expect(lat > BOX.lat0 && lat < BOX.lat1 && lon > BOX.lon0 && lon < BOX.lon1, `${id}: ${m}`).toBe(true);
      }
      for (const c of r.cizgiler ?? []) expect(geo.layers[c], `${id}: ${c}`).toBeDefined();
      for (const d of r.draw ?? []) expect(r.cizgiler, `${id}: ${d}`).toContain(d);
    }
  });

  test('serilen her çizginin kutuda bir parçası var; kırpılan çizgi kutunun içinde', () => {
    const kullanilan = new Set(Object.values(BELGESEL_RECETE).flatMap((r) => r.cizgiler ?? []));
    for (const k of kullanilan) {
      const { lines, uclar } = katmanCizgileri(geo.layers[k]);
      expect(lines.length, k).toBeGreaterThan(0);
      for (const line of lines)
        for (const [lat, lon] of line) {
          expect(lat, k).toBeGreaterThanOrEqual(BOX.lat0 - 1e-9);
          expect(lat, k).toBeLessThanOrEqual(BOX.lat1 + 1e-9);
          expect(lon, k).toBeGreaterThanOrEqual(BOX.lon0 - 1e-9);
          expect(lon, k).toBeLessThanOrEqual(BOX.lon1 + 1e-9);
        }
      if (k === 'ordular') expect(uclar.map((u) => u.label)).toEqual(['626 Avarlar', '626 Persler', '674 · 717 Araplar', '860 Ruslar', '813 Bulgarlar']);
    }
    // kırpma: dışarı çıkıp giren çizgi iki parça olur, kenarda biter
    const kutu = { lat0: 0, lat1: 1, lon0: 0, lon1: 1 };
    const p = kutuyaKirp(
      [
        [
          [0.5, -1],
          [0.5, 0.5],
          [0.5, 2],
          [0.2, 2],
          [0.2, 0.5],
        ],
      ],
      kutu,
    );
    expect(p).toEqual([
      [
        [0.5, 0],
        [0.5, 0.5],
        [0.5, 1],
      ],
      [
        [0.2, 1],
        [0.2, 0.5],
      ],
    ]);
  });

  test('ters izdüşüm', () => {
    for (const ll of [
      [41.0086, 28.98],
      [41.06, 29.05],
      [40.98, 28.9],
    ] as const) {
      const [lat, lon] = unproject(...project([ll[0], ll[1]]));
      expect(lat).toBeCloseTo(ll[0], 9);
      expect(lon).toBeCloseTo(ll[1], 9);
    }
  });

  test('serilen çizgiler maketin kutusu içinde', () => {
    for (const k of ['zincir', 'gemiler', 'lykos']) {
      const lines = yolToLatLon(geo.layers[k].d);
      expect(lines.length, k).toBeGreaterThan(0);
      for (const line of lines)
        for (const [lat, lon] of line) {
          expect(lat, k).toBeGreaterThan(BOX.lat0);
          expect(lat, k).toBeLessThan(BOX.lat1);
          expect(lon, k).toBeGreaterThan(BOX.lon0);
          expect(lon, k).toBeLessThan(BOX.lon1);
        }
    }
    // Haliç zinciri: Eugenius kapısı (Sirkeci) ile Galata arası, kabaca 700–1000 m
    const [[a, b]] = yolToLatLon(geo.layers.zincir.d);
    const m = Math.hypot(...[0, 1].map((i) => toXZ(b[0], b[1])[i] - toXZ(a[0], a[1])[i]));
    expect(m).toBeGreaterThan(600);
    expect(m).toBeLessThan(1100);
  });
});

test('yüzdelik', () => {
  expect(yuzdelik([5, 1, 4, 2, 3], 50)).toBe(3);
  expect(yuzdelik(Array.from({ length: 100 }, (_, i) => i + 1), 95)).toBe(95);
  expect(yuzdelik([], 95)).toBe(0);
});

describe('Osmanlı bölümleri 3B (Faz 12, K-73)', () => {
  const items = buildItems();
  const ustY = (g: { computeBoundingBox(): void; boundingBox: { max: { y: number } } | null }) => {
    g.computeBoundingBox();
    return g.boundingBox!.max.y;
  };
  /** Silüetteki yapının 3B karşılığı (haller.ts ya da 1453 sahnesinin yapısı). */
  const KARSILIK: Record<string, string> = { sutun: 'konstantin', galata: 'galatakulesi' };
  const yerOf = (id: string): [number, number] | null => {
    const y = yapiAl(KARSILIK[id] ?? id);
    if (y) return [y.lat, y.lon];
    const l = LANDMARKS.find((x) => x.id === id);
    return l ? [l.lat, l.lon] : null;
  };

  test('silüet ölçüsü: Salacak’tan her yapının açısı ≤ 2°, uzaklığı ≤ %5 tutar (araştırma §24)', () => {
    const [x0, z0] = toXZ(SALACAK[0], SALACAK[1]);
    for (const b of SIL_BUILDINGS) {
      const ll = yerOf(b.id);
      expect(ll, b.id).not.toBeNull();
      const [x, z] = toXZ(ll![0], ll![1]);
      const az = ((Math.atan2(x - x0, -(z - z0)) * 180) / Math.PI + 360) % 360;
      const d = Math.hypot(x - x0, z - z0);
      expect(Math.abs(az - b.az), `${b.id}: ${az.toFixed(1)}° ≠ ${b.az}°`).toBeLessThanOrEqual(2);
      expect(Math.abs(d - b.dist) / b.dist, `${b.id}: ${d.toFixed(0)} m ≠ ${b.dist} m`).toBeLessThanOrEqual(0.05);
    }
  });

  test('silüet ölçüsü: yapıların en yüksek noktası silüetinkini ≤ %5 tutar (Sinan’ın ölümü, 1588; Sultanahmet ve Yeni Cami 1665)', () => {
    let sayi = 0;
    for (const b of SIL_BUILDINGS) {
      // Galata Kulesi: 2B silüet bugünkü külahını çizer, 3B o yılın hâlini (külah 1509 ve 1831'de değişti)
      if (b.id === 'galata') continue;
      const y = yapiAl(KARSILIK[b.id] ?? b.id);
      if (!y) continue;
      const yil = b.step === 'sultanahmet' || b.step === 'yenicami' ? 1665 : 1588;
      const i = halAt(y, yil);
      expect(i, b.id).toBeGreaterThanOrEqual(0);
      const g = halKutlesi(y, i, 'uzak')!;
      const h = ustY(g);
      expect(Math.abs(h - b.tepeM) / b.tepeM, `${b.id}: ${h.toFixed(1)} m ≠ ${b.tepeM} m`).toBeLessThanOrEqual(0.05);
      sayi++;
    }
    expect(sayi).toBeGreaterThanOrEqual(10);
  });

  test('yeni yapılar: Fatih’in şehri ve Sinan’ın camileri listede, yerleri kutuda, kartları kaynaklı', () => {
    for (const id of ['bayezid', 'sehzade', 'rustempasa', 'mihrimah', 'eyup', 'yedikule', 'eskisaray', 'beyazitkulesi', 'bedesten']) {
      const y = yapiAl(id);
      expect(y, id).not.toBeNull();
      expect(y!.lat > BOX.lat0 && y!.lat < BOX.lat1 && y!.lon > BOX.lon0 && y!.lon < BOX.lon1, id).toBe(true);
    }
    expect(YAPILAR.length).toBe(32); // Faz 12'de 26; Faz 13'te dört köprü ve iki gar
    // Eski Saray 1687'de yandı (kütle yok), 1866'da yerinde Harbiye binası
    const es = yapiAl('eskisaray')!;
    expect(halKutlesi(es, halAt(es, 1700))).toBeNull();
    expect(halKutlesi(es, halAt(es, 1900))).not.toBeNull();
    // Beyazıt Kulesi: 1828 taş kule 85 m
    const bk = yapiAl('beyazitkulesi')!;
    expect(ustY(halKutlesi(bk, halAt(bk, 1900))!)).toBeCloseTo(85, 0);
    expect(halAt(bk, 1700)).toBe(-1);
  });

  test('reçeteler: tek minyatür anı (görünüm başına bir imza), silüet anları Salacak’tan, 1660 yangını günüyle', () => {
    const min = Object.entries(BELGESEL_RECETE).filter(([, r]) => r.minyatur);
    expect(min.map(([id]) => id)).toEqual(['katmanlar']);
    const sil = items.filter((it) => stageOf(it).k === 'siluet' && BELGESEL_BOLUMLER.includes(it.chapter!.id as never));
    expect(sil.length).toBeGreaterThanOrEqual(6);
    for (const it of sil) expect(BELGESEL_RECETE[it.id]?.bakis, it.id).toBeDefined();
    const y = BELGESEL_RECETE.yangin;
    expect(y.yil).toBe(1660);
    expect(y.isik).toBe('yangin');
    expect(y.gokGun).toEqual({ ay: 7, gun: 24, kip: 'aksam' });
    expect(y.sonra!.yil).toBeGreaterThan(1663); // Yeni Cami'nin tamamlanışı akışın içinde
    // etiketlenen yapılar o yılda ayakta
    for (const [id, r] of Object.entries(BELGESEL_RECETE))
      for (const yid of r.yapilar ?? []) {
        const yt = yapiAl(yid);
        expect(yt, `${id}: ${yid}`).not.toBeNull();
        const i = halAt(yt!, r.yil!);
        expect(i, `${id}: ${yid}`).toBeGreaterThanOrEqual(0);
        expect(yt!.haller[i].uret, `${id}: ${yid}`).toBeDefined();
        // ilk hâl tamamlandığı yıldan sonra YUKSELME yılda yükselir: etiketlendiği yılda tam boyunda olsun
        if (i === 0 || !yt!.haller[i - 1].uret) expect(r.yil!, `${id}: ${yid} yükselişini bitirmeli`).toBeGreaterThanOrEqual(yt!.haller[i].yil + YUKSELME);
      }
  });

  test('Salacak bakışı: kamera Salacak’ta, bakılan yön açıyla aynı; dar ekranda açı büyür', () => {
    const [x0, z0] = toXZ(SALACAK[0], SALACAK[1]);
    const genis = salacakPoz({ az: 256, yatay: 24 }, { w: 1440, h: 900 }, { x: 560, y: 60, w: 860, h: 780 });
    const dar = salacakPoz({ az: 256, yatay: 24 }, { w: 390, h: 844 }, { x: 0, y: 60, w: 390, h: 400 });
    for (const { poz, fov } of [genis, dar]) {
      const { eye } = pozKonum(poz);
      expect(Math.hypot(eye[0] - x0, eye[2] - z0)).toBeLessThan(1);
      expect((poz.bearing + 180) % 360).toBeCloseTo(256, 0);
      expect(fov).toBeGreaterThanOrEqual(6);
      expect(fov).toBeLessThanOrEqual(60);
    }
    expect(dar.fov).toBeGreaterThan(genis.fov);
  });
});
