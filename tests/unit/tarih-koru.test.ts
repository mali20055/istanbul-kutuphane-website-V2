import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { Koru } from '@/components/tarih/sahne/bitki';
import { birimler } from '@/components/tarih/sahne/isik';
import type { SahneVeri } from '@/components/tarih/sahne/tipler';
import type { Parca } from '@/components/tarih/sahne/yukle';

/** Sahte model: 18 m'lik ağaç; yakın 12.000, orta 3.000, uzak 14 üçgen. */
function parca(yol: string): Parca[] {
  const uzak = yol.includes('-uzak');
  const ucgen = uzak ? 14 : yol.includes('-orta') ? 3000 : 12000;
  const p = (ad: string, n: number, alphaTest: number): Parca => {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute([-4, 0, 0, 4, 0, 0, 0, 18, 1], 3));
    geo.setIndex(new T.BufferAttribute(new Uint16Array(n * 3), 1));
    return { ad, geo, mat: new T.MeshStandardMaterial({ alphaTest }), matris: new T.Matrix4() };
  };
  return uzak ? [p('uzak', ucgen, 0.17)] : [p('kabuk', ucgen / 3, 0), p('yaprak', (ucgen * 2) / 3, 0.5)];
}
const N = 400;
const agac = [{ k: '0-mese', m: 'mese', y: Array.from({ length: N }, (_, i) => [(i % 20) * 9 - 90, 0, Math.floor(i / 20) * 9 - 90, i * 37, 1, 1, 1, 0, 0]) }];
const veri = { agac, odak: [0, 0], yaricap: 40, gok: {}, cekim: { a: { yol: [{ p: [0, 2, 0], b: [0, 4, 10], a: 45 }] } } } as unknown as SahneVeri;

async function kur(seviye: 'hafif' | 'dengeli' | 'yuksek') {
  const ag: T.InstancedMesh[] = [];
  const indirilen: string[] = [];
  const koru = new Koru(veri, birimler(), seviye, {
    ekle: (o) => ag.push(o),
    birakilan: () => {},
    al: async (y) => (indirilen.push(y), parca(y)),
    is: async (g) => {
      for (const _ of g) void _;
    },
    zemin: null,
  });
  await Promise.all(koru.kur(veri.agac).isler);
  const kam = new T.PerspectiveCamera(50, 16 / 9, 0.1, 5000);
  const kare = (x: number, z: number) => {
    kam.position.set(x, 2, z);
    kam.lookAt(0, 3, 0);
    kam.updateMatrixWorld();
    koru.kare(kam);
    return ag.filter((m) => m.visible && !m.userData.golgeAtar).map((m) => `${m.name} ${m.count} ${Array.from(m.instanceMatrix.array.slice(12, 15)).join()}`);
  };
  return { ag, indirilen, kare, L: (koru as unknown as { L: { dy: T.Vector4; do: T.Vector4; du: T.Vector4 }[] }).L };
}
const s = (a: number, b: number, x: number) => T.MathUtils.smoothstep(x, a, b);

describe('ağaçların düzey seçimi', () => {
  it('aynı kamera aynı kareyi verir, başka yerden dönülse de', async () => {
    const k = await kur('yuksek');
    const ilk = k.kare(20, 30);
    k.kare(-60, -50);
    expect(k.kare(20, 30)).toEqual(ilk);
  });
  it('hiçbir uzaklıkta ağaç eksik kalmaz: düzeylerden biri hep tamdır', async () => {
    const k = await kur('yuksek');
    for (const [x, z] of [[0, 0], [70, 70], [200, 10]] as const) {
      k.kare(x, z);
      const { dy, do: d, du } = k.L[0]!;
      for (let u = 0.5; u < 300; u += 0.5) expect(Math.max((1 - s(dy.z, dy.w, u)) * +(dy.w > 0), s(d.x, d.y, u) * (1 - s(d.z, d.w, u)), s(du.x, du.y, u))).toBeGreaterThan(0.99);
    }
  });
  it('sık koruda kare bütçesi aşılmaz; hafif düzeyde yakın model hiç inmez', async () => {
    for (const [sv, en] of [['hafif', 9e4], ['dengeli', 26e4], ['yuksek', 5e5]] as const) {
      const k = await kur(sv);
      k.kare(0, 0);
      const uc = k.ag.filter((m) => m.visible && !m.userData.golgeAtar && !m.name.endsWith(':uzak')).reduce((n, m) => n + (m.geometry.index!.count / 3) * m.count, 0);
      expect(uc).toBeLessThan(en);
      if (sv === 'hafif') expect(k.indirilen.every((y) => /-(orta|uzak)\.glb$/.test(y))).toBe(true);
    }
  });
  it('gölge ağları sabittir; her ağaç gölgeyi bir kez düşürür, uçulan yerde gövdesi engeldir', async () => {
    const k = await kur('yuksek');
    const G = k.ag.filter((m) => m.userData.golgeAtar);
    const once = G.map((m) => Array.from(m.instanceMatrix.array));
    k.kare(0, 0);
    k.kare(50, -40);
    expect(G.map((m) => Array.from(m.instanceMatrix.array))).toEqual(once);
    expect(G.every((m) => m.layers.mask === 0)).toBe(true);
    const say = (f: (m: T.InstancedMesh) => boolean) => G.filter(f).reduce((n, m) => n + m.count, 0);
    expect(say((m) => m.name === 'agac:mese:uzak:golge') + say((m) => m.name === 'agac:mese:orta:golge')).toBe(N);
    expect(say((m) => m.name === 'agac-govde')).toBeGreaterThanOrEqual(60);
  });
});
