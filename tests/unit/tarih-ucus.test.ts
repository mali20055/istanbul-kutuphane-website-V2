// "Havalan": drone duvardan, zeminden ve sınırdan geçmez; yere inince yürünür alana konar.
import { describe, expect, test } from 'vitest';
import * as T from 'three';
import { Gezgin } from '@/components/tarih/sahne/gez';
import { Hacim, ucusAlani } from '@/components/tarih/sahne/hacim';
import { Yonetmen } from '@/components/tarih/sahne/kamera';
import type { SahneOrnek } from '@/components/tarih/sahne/sahne';
import type { SahneSesi } from '@/components/tarih/sahne/ses';
import type { SahneVeri } from '@/components/tarih/sahne/tipler';
import { buildItems } from '@/lib/tarih/timeline';
import { GIRIS_ADI } from '@/lib/tarih/sahneler';

const kutu = (x: number, y: number, z: number, px: number, py: number, pz: number) => {
  const m = new T.Mesh(new T.BoxGeometry(x, y, z));
  m.position.set(px, py, pz);
  m.userData.golgeAtar = true;
  m.updateMatrixWorld(true);
  return m;
};
function kur(ic: boolean) {
  const kok = new T.Scene();
  kok.add(kutu(40, 0.4, 40, 0, -0.2, 0), kutu(0.3, 30, 40, 6, 15, 0)); // zemin ve x = 6'da duvar
  const v = {
    odak: [0, 0],
    yaricap: 12,
    gok: { ic },
    deniz: null,
    gez: { baslangic: [0, 0, 0], alan: [-10, -10, 10, 10] },
    cekim: { a: { yol: [{ p: [0, 9, 8], b: [0, 0, 0] }] } },
  } as unknown as SahneVeri;
  const h = new Hacim(ucusAlani(v), -2, ic);
  for (const _ of h.isle(kok)) void _;
  const s = { v, hacim: h, t: 0, yuru: { y: (x: number, z: number) => (Math.abs(x) < 5 && Math.abs(z) < 9 ? 0 : null) }, zeminY: () => 0 } as unknown as SahneOrnek;
  const g = new Gezgin(s, { adim() {} } as unknown as SahneSesi);
  return { g, h, kam: new T.PerspectiveCamera() };
}
const surdur = (g: Gezgin, kam: T.PerspectiveCamera, sn: number, her?: () => void) => {
  for (let i = 0; i < sn * 60; i++) {
    g.kare(1 / 60, kam);
    her?.();
  }
};

describe.each([false, true])('uçuş (kapalı yer: %s)', (ic) => {
  test('havalanır, duvara ve zemine girmez, sınırı aşmaz', () => {
    const { g, h, kam } = kur(ic);
    expect(g.ucabilir).toBe(true);
    expect(g.ucus()).toBe(true);
    surdur(g, kam, 2);
    expect(kam.position.y).toBeGreaterThan(1.9);
    g.yon = 0;
    g.don(new T.Vector3(50, kam.position.y, 0)); // duvara dön
    g.tus.add('KeyW');
    g.tus.add('ShiftLeft');
    surdur(g, kam, 8, () => expect(kam.position.x).toBeLessThan(5.9));
    expect(kam.position.x).toBeGreaterThan(3);
    g.tus.clear();
    g.tus.add('KeyC');
    surdur(g, kam, 6, () => expect(kam.position.y).toBeGreaterThan(0.1));
    g.tus.clear();
    g.tus.add('Space');
    surdur(g, kam, 20);
    expect(kam.position.y).toBeLessThanOrEqual(h.a.ust + 0.1);
    expect(kam.position.y).toBeGreaterThan(h.a.ust * 0.5);
  });
  test('inince yürünür alana konar ve yürüyüşe döner', () => {
    const { g, kam } = kur(ic);
    g.ucus();
    g.don(new T.Vector3(0, 3, -50));
    g.tus.add('KeyW');
    surdur(g, kam, 6);
    g.tus.clear();
    expect(g.ucus()).toBe(true);
    surdur(g, kam, 5);
    expect(g.kip).toBe('yuru');
    expect(Math.abs(g.yer.z)).toBeLessThan(9);
    expect(kam.position.y).toBeCloseTo(1.66, 1);
  });
});

test('bölüm sonunda her sahne bir kez durur, çok girişlilerin adı vardır', () => {
  const ic = buildItems().flatMap((i) => (i.kind === 'ic' ? [i] : []));
  expect(ic.length).toBeGreaterThan(10);
  for (const b of ic) {
    expect(new Set(b.sahneler.map((s) => s.id)).size).toBe(b.sahneler.length);
    for (const s of b.sahneler) if (s.anlar.length > 1) for (const a of s.anlar) expect(GIRIS_ADI[a], a).toBeTruthy();
  }
});

describe('kurgu: kısa planlar', () => {
  const D = (x: number) => ({ p: [x, 2, 0] as [number, number, number], b: [x, 2, -5] as [number, number, number], a: 40 });
  const yap = (sabit: boolean) => {
    const y = new Yonetmen();
    y.sabit = sabit;
    y.cek({ yol: [D(0), D(1)], gelis: 2, ana: 6, planlar: [{ sn: 3, yol: [D(100), D(101)] }, { sn: 2, yol: [D(200)] }] }, false);
    const X: number[] = [];
    for (let i = 0; i < 20 * 30; i++) {
      y.kare(1 / 30);
      X.push(y.kam.position.x);
    }
    return { X, y };
  };
  test('geliş ve ana çekimden sonra planlar sırayla kesilir, ana çekime dönülür', () => {
    const { X, y } = yap(false);
    const an = (sn: number) => X[Math.round(sn * 30)]!;
    expect(an(7.5)).toBeLessThan(2);
    expect(an(9.5)).toBeGreaterThan(100);
    expect(an(12)).toBe(200);
    expect(an(14)).toBeLessThan(2);
    expect(y.kesim).toBeGreaterThanOrEqual(3);
    // Plan içinde kamera hep ileri gider, sıçramaz
    for (let i = Math.round(8.3 * 30); i < 10.8 * 30; i++) expect(X[i]! - X[i - 1]!).toBeLessThan(0.05);
  });
  test('hareket azaltmada yalnız ana çekim', () => {
    const { X, y } = yap(true);
    expect(Math.max(...X)).toBeLessThan(2);
    expect(y.kesim).toBe(0);
  });
});
