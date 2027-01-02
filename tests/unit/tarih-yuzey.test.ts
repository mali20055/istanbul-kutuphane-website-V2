import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { setAgi, yuzeyEk, yuzeySinifi } from '@/components/tarih/sahne/yuzey';
import { kumeler, yerAyar, yerHaritasi, type ZeminAg } from '@/components/tarih/sahne/zemin';
import type { SahneVeri } from '@/components/tarih/sahne/tipler';

const malzeme = (name: string, doku?: string, ek: Partial<T.MeshStandardMaterialParameters> = {}) => {
  const m = new T.MeshStandardMaterial({ ...ek });
  m.name = name;
  if (doku) m.userData.dokular = [doku];
  return m;
};
const bitir = <R>(g: Generator<void, R>): R => {
  for (;;) {
    const q = g.next();
    if (q.done) return q.value;
  }
};

describe('yıpranma sınıfı', () => {
  it('dokunun adından sınıf çıkar', () => {
    expect(yuzeySinifi(malzeme('kir', 'f7-kiremit-0123456789'))).toBe('tugla');
    expect(yuzeySinifi(malzeme('sur', 'sur-447-7ff9e0c426-r1024'))).toBe('tas');
    expect(yuzeySinifi(malzeme('set', 'toprak-555f5e7586-r512'))).toBe('toprak');
    expect(yuzeySinifi(malzeme('kubbe', 'kursun-0123456789'))).toBe('maden');
  });
  it('altın, cam, çini, ışık ve delikli doku yıpranmaz', () => {
    for (const ad of ['altin', 'cam', 'cini-pano', 'su', 'kor', 'yaprak']) expect(yuzeySinifi(malzeme(ad))).toBe('haric');
    expect(yuzeySinifi(malzeme('tas', undefined, { emissive: 0xff8800 }))).toBe('haric');
    expect(yuzeySinifi(malzeme('tas', undefined, { alphaTest: 0.5 }))).toBe('haric');
    expect(yuzeySinifi(malzeme('tas', undefined, { transparent: true }))).toBe('haric');
  });
});

describe('ortak pürüz dokusu', () => {
  // Çorba, göz, davul derisi, çömlek “siva”, “stuko” ya da “demir” dokusunu yalnız pürüz olarak kullanır: sıva sanılıp dökülmez
  it('yiyecek, göz, boynuz, kadran sınıf dışıdır', () => {
    for (const ad of ['corba', 'pilav', 'yahni', 'ekmek', 'havuc', 'sogan', 'yufka', 'yumurta', 'mantar', 'bugday', 'et', 'goz-ak', 'goz-b', 'boynuz', 'kadran', 'kalem', 'sayfa', 'murekkep', 'mavi-sir', 'revzen', 'tuy'])
      for (const doku of ['siva', 'stuko', 'demir', 'bez']) expect(yuzeySinifi(malzeme(ad, `${doku}-0123456789-r512`)), `${ad}<${doku}>`).toBe('haric');
  });
  it('kumaş, çömlek, maden, taş ve toprak kendi sınıfındadır', () => {
    const L: [string, string][] = [
      ['deri bez keten kece ip cadir yun', 'bez'],
      ['comlek pismis kup-iri testi a-ganos', 'comlek'],
      ['tunc kursun pirinc bakir demir', 'maden'],
      ['blok tas sivatas moloz', 'tas'],
      ['kum kul toprak-yigin cevher', 'toprak'],
    ];
    for (const [adlar, sinif] of L) for (const ad of adlar.split(' ')) for (const doku of ['siva', 'stuko']) expect(yuzeySinifi(malzeme(ad, `${doku}-0123456789`)), `${ad}<${doku}>`).toBe(sinif);
  });
  it('renk ve yer adında doku belirler', () => {
    expect(yuzeySinifi(malzeme('kirmizi', 'siva-0123456789'))).toBe('siva');
    expect(yuzeySinifi(malzeme('dis', 'kesme-tas-osmanli-0123456789'))).toBe('tas');
    expect(yuzeySinifi(malzeme('tuglalar', 'horasan-tugla-0123456789'))).toBe('tugla');
  });
  it('taşınan eşya sıva gibi dökülmez, yapı dökülür', () => {
    const v = { id: 'deneme', gok: { ic: false }, hava: [] } as unknown as SahneVeri;
    const b = (o: object) => (yuzeyEk(malzeme('kirmizi', 'siva-0123456789'), { v, seviye: 'yuksek', ...o }).yuzey!.birim.yB!.value as T.Vector4).z;
    expect(b({})).toBeGreaterThan(0.5);
    expect(b({ esya: true })).toBe(0);
    expect(b({ yerel: true })).toBe(0);
  });
});

describe('yerin kareleri', () => {
  const yol = (...p: number[][]) => ({ yol: p.map(([x, z]) => ({ p: [x, 2, z], b: [x! + 40, 2, z], a: 45 })) });
  it('uzak anlar kendi karesini alır, yakın anlar birleşir', () => {
    const v = { odak: [0, 0], yaricap: 60, zemin: null, cekim: { a: yol([10, 0]), b: yol([40, 20]), c: yol([-550, -70]) } } as unknown as SahneVeri;
    const L = kumeler(v);
    expect(L).toHaveLength(2);
    for (const [x, z] of [[10, 0], [40, 20], [-550, -70]] as const) expect(L.some((k) => Math.max(Math.abs(x - k.x), Math.abs(z - k.z)) < k.yari - 20)).toBe(true);
    expect(Math.max(...L.map((k) => k.yari))).toBeLessThanOrEqual(150);
  });
});

describe('yerin haritası', () => {
  // 60 m kare: batısı çayır, doğusu kum; güneyi denize iner; ortadan bir yol geçer
  const n = 31;
  const x = Float32Array.from({ length: n }, (_, i) => -60 + i * 4);
  const h = Float32Array.from({ length: n * n }, (_, k) => (Math.floor(k / n) > 24 ? -1 : 2));
  const w = Uint8Array.from({ length: n * n * 4 }, (_, k) => (k % 4 === (Math.floor(k / 4) % n < 15 ? 0 : 1) ? 255 : 0));
  const ag: ZeminAg = { x, z: x.slice(), h, w };
  const v = {
    id: 'deneme',
    odak: [0, 0],
    yaricap: 40,
    zemin: { kat: ['cayir', 'kum'], x: [-60, 60], z: [-60, 60] },
    deniz: { y: 0 },
    cekim: {},
    kalabalik: [{ yol: [[-40, 0], [0, 0]], yerler: [] }],
    hareketli: [],
  } as unknown as SahneVeri;
  const kur = () => bitir(yerHaritasi(v, kumeler(v)[0]!, ag, () => null, {}, yerAyar(v), 'dengeli', null));
  const ot = (q: ReturnType<typeof kur>, px: number, pz: number) => {
    const { N, O } = q.ham;
    const k = (p: number, o: number) => Math.floor(((p - o + q.yari) / (2 * q.yari)) * N);
    return O[k(pz, q.z) * N + k(px, q.x)]!;
  };

  it('çayırda ot biter; kumda, yolda ve denizde bitmez', () => {
    const q = kur();
    expect(ot(q, -25, -20)).toBeGreaterThan(0.9);
    expect(ot(q, 30, -20)).toBeLessThan(0.05);
    expect(ot(q, -25, 0)).toBeLessThan(ot(q, -25, -20) * 0.5);
    expect(ot(q, -25, 42)).toBe(0);
  });
  it('her kuruluşta aynıdır', () => {
    expect(kur().ham.O).toEqual(kur().ham.O);
  });
});

describe('toprak setin ağı', () => {
  const parca = (x: number) => new T.BoxGeometry(4, 1, 1.6).translate(x, 0.5, 0);
  it('bölünmüş ağda çatlak yoktur, alan ve öznitelikler korunur', () => {
    const g = parca(0).toNonIndexed();
    const o = setAgi(g, new T.Matrix4().makeScale(1, 1.2, 1).setPosition(10, 0, -4));
    expect(Object.keys(o.attributes)).toEqual(Object.keys(g.attributes));
    const P = o.getAttribute('position');
    const I = o.index!.array;
    const ad = (i: number) => [P.getX(i), P.getY(i), P.getZ(i)].map((q) => q.toFixed(4)).join();
    const kenar = new Map<string, number>();
    for (let t = 0; t < I.length; t += 3)
      for (let k = 0; k < 3; k++) {
        const c = [ad(I[t + k]!), ad(I[t + ((k + 1) % 3)]!)].sort().join('|');
        kenar.set(c, (kenar.get(c) ?? 0) + 1);
      }
    expect([...kenar.values()].filter((n) => n !== 2)).toEqual([]);
    expect(I.length / 3).toBeGreaterThan(60);
  });
  it('uç uca konmuş parçaların dikişi kapanır', () => {
    const [a, b] = [parca(0), parca(4.2)].map((g) => g.toNonIndexed());
    const g = new T.BufferGeometry();
    for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, new T.Float32BufferAttribute([...a!.getAttribute(k).array, ...b!.getAttribute(k).array], a!.getAttribute(k).itemSize));
    const P = setAgi(g, new T.Matrix4()).getAttribute('position');
    // İlk köşeler özgün köşelerdir, sıraları değişmez
    const X = g.getAttribute('position');
    for (let i = 0; i < X.count; i++) if (X.getX(i) > 1.9 && X.getX(i) < 2.3) expect(Math.abs(P.getX(i) - 2.1)).toBeLessThan(0.02);
  });
});
