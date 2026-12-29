// Elde ve başta taşınan küçük eşyalar: köşe renkli, birkaç yüz üçgenlik biçimler (mızrak, meşale, sancak, börk…).
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type P = [T.BufferGeometry, string, [number, number, number]?, [number, number, number]?];
const boya = (L: P[]) => {
  const c = new T.Color();
  return mergeGeometries(
    L.map(([g0, r, y = [0, 0, 0], d = [0, 0, 0]]) => {
      const g = g0.index ? g0.toNonIndexed() : g0;
      g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...(d.map((v) => (v * Math.PI) / 180) as [number, number, number]))).setPosition(...y));
      c.set(r);
      const n = g.attributes.position!.count;
      const a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
      g.setAttribute('color', new T.BufferAttribute(a, 3));
      g.deleteAttribute('uv');
      return g;
    }),
  )!;
};
const sil = (r1: number, r2: number, h: number, n = 6) => new T.CylinderGeometry(r1, r2, h, n, 1);
const AHSAP = '#6b4a2c';
const DEMIR = '#8f9499';
const KOYU = '#3a2a1c';
/** Kumaş: dalgalı düzlem, iki yüzlü malzemeyle çizilir. */
const kumas = (en: number, boy: number, r = 6) => {
  const g = new T.PlaneGeometry(en, boy, r, 3).translate(en / 2, 0, 0);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 6 + p.getY(i) * 2) * 0.05 * (p.getX(i) / en) * en);
  g.computeVertexNormals();
  return g;
};
const mizrak = (boy: number): P[] => [
  [sil(0.013, 0.015, boy, 5), AHSAP, [0, boy / 2 - 0.85, 0]],
  [new T.ConeGeometry(0.028, 0.26, 4), DEMIR, [0, boy - 0.85 + 0.12, 0]],
];
const SEKIL: Record<string, (renk?: string) => { kati?: P[]; isik?: P[] }> = {
  mizrak: () => ({ kati: mizrak(2.5) }),
  'uzun-mizrak': () => ({ kati: mizrak(4.2) }),
  'kisa-mizrak': () => ({ kati: mizrak(1.8) }),
  mesale: () => ({
    kati: [
      [sil(0.022, 0.016, 0.6, 6), AHSAP, [0, 0.12, 0]],
      [sil(0.04, 0.03, 0.14, 6), KOYU, [0, 0.46, 0]],
    ],
    isik: [
      [new T.ConeGeometry(0.055, 0.3, 6), '#ff9a3c', [0, 0.66, 0]],
      [new T.ConeGeometry(0.03, 0.2, 5), '#ffe0a0', [0, 0.6, 0.01]],
    ],
  }),
  mum: () => ({ kati: [[sil(0.011, 0.012, 0.24, 6), '#e8dcc0', [0, 0.07, 0]]], isik: [[new T.ConeGeometry(0.011, 0.05, 5), '#ffd080', [0, 0.215, 0]]] }),
  kandil: () => ({
    kati: [
      [sil(0.05, 0.03, 0.07, 8), '#8a6a3a', [0, -0.18, 0]],
      [sil(0.003, 0.003, 0.2, 3), KOYU, [0, -0.06, 0]],
    ],
    isik: [[new T.ConeGeometry(0.016, 0.06, 5), '#ffc070', [0, -0.12, 0]]],
  }),
  fener: () => ({
    kati: [
      [sil(0.07, 0.08, 0.02, 6), KOYU, [0, -0.1, 0]],
      [sil(0.02, 0.08, 0.05, 6), KOYU, [0, -0.33 + 0.25, 0]],
      [sil(0.08, 0.07, 0.02, 6), KOYU, [0, -0.32, 0]],
    ],
    isik: [[sil(0.06, 0.06, 0.19, 6), '#ffb866', [0, -0.21, 0]]],
  }),
  sancak: (r = '#8c1f1f') => ({
    kati: [
      [sil(0.016, 0.02, 3.4, 6), AHSAP, [0, 0.95, 0]],
      [new T.SphereGeometry(0.05, 8, 6), '#c9a24a', [0, 2.7, 0]],
      [kumas(1.35, 0.85), r, [0, 2.15, 0]],
    ],
  }),
  flama: (r = '#8c1f1f') => ({ kati: [...mizrak(3), [kumas(0.7, 0.28), r, [0, 1.85, 0]]] }),
  hac: () => ({
    kati: [
      [sil(0.016, 0.016, 2.2, 6), AHSAP, [0, 0.35, 0]],
      [new T.BoxGeometry(0.045, 0.5, 0.02), '#d2a544', [0, 1.66, 0]],
      [new T.BoxGeometry(0.32, 0.045, 0.02), '#d2a544', [0, 1.74, 0]],
    ],
  }),
  ikona: () => ({
    kati: [
      [new T.BoxGeometry(0.42, 0.56, 0.035), '#6a4a22', [0, 0.32, 0]],
      [new T.BoxGeometry(0.36, 0.5, 0.01), '#c99a3e', [0, 0.32, 0.02]],
      [new T.CircleGeometry(0.09, 12), '#e7c36a', [0, 0.42, 0.028]],
      [new T.CircleGeometry(0.055, 10), '#7a4a30', [0, 0.42, 0.03]],
      [new T.CircleGeometry(0.13, 12, 0, Math.PI), '#3c2a4a', [0, 0.16, 0.029]],
    ],
  }),
  kilic: () => ({
    kati: [
      [new T.BoxGeometry(0.035, 0.8, 0.008), '#b9bdc2', [0, 0.47, 0.03], [8, 0, 0]],
      [new T.BoxGeometry(0.16, 0.025, 0.025), '#a5813c', [0, 0.06, 0]],
      [sil(0.014, 0.014, 0.13, 6), KOYU, [0, -0.01, 0]],
    ],
  }),
  pala: () => ({
    kati: [
      [new T.TorusGeometry(0.75, 0.02, 3, 10, 0.95).scale(1, 1, 0.35), '#b9bdc2', [-0.72, 0.03, 0]],
      [new T.BoxGeometry(0.12, 0.022, 0.022), '#a5813c', [0, 0.05, 0]],
      [sil(0.014, 0.014, 0.12, 6), KOYU, [0, -0.01, 0]],
    ],
  }),
  balta: () => ({
    kati: [
      [sil(0.015, 0.015, 0.75, 6), AHSAP, [0, 0.12, 0]],
      [new T.BoxGeometry(0.14, 0.13, 0.02), DEMIR, [0.07, 0.42, 0]],
    ],
  }),
  cekic: () => ({
    kati: [
      [sil(0.014, 0.014, 0.36, 6), AHSAP, [0, 0.08, 0]],
      [new T.BoxGeometry(0.15, 0.06, 0.06), DEMIR, [0, 0.26, 0]],
    ],
  }),
  kazma: () => ({
    kati: [
      [sil(0.017, 0.017, 0.85, 6), AHSAP, [0, 0.15, 0]],
      [new T.TorusGeometry(0.42, 0.018, 4, 8, 1.4), DEMIR, [0, 0.14, 0], [0, 0, 50]],
    ],
  }),
  kurek: () => ({
    kati: [
      [sil(0.017, 0.017, 1.2, 6), AHSAP, [0, 0.1, 0]],
      [new T.BoxGeometry(0.2, 0.28, 0.015), DEMIR, [0, -0.62, 0]],
    ],
  }),
  sopa: () => ({ kati: [[sil(0.018, 0.016, 1.5, 6), AHSAP, [0, 0.05, 0]]] }),
  asa: () => ({
    kati: [
      [sil(0.016, 0.016, 1.7, 6), '#5a3a1e', [0, 0.05, 0]],
      [new T.SphereGeometry(0.035, 8, 6), '#c9a24a', [0, 0.92, 0]],
    ],
  }),
  yay: () => ({
    kati: [
      [new T.TorusGeometry(0.62, 0.014, 4, 14, 2.1), '#5c3b1e', [-0.32, 0, 0], [0, 0, -60]],
      [sil(0.002, 0.002, 1.06, 3), '#cfc6b0', [0, 0, 0]],
    ],
  }),
  kalkan: (r = '#8c2f22') => ({
    kati: [
      [new T.SphereGeometry(0.42, 14, 4, 0, Math.PI * 2, 0, 0.6).scale(1, 0.55, 1), r, [0.07, 0.02, 0], [0, 0, -90]],
      [new T.SphereGeometry(0.07, 8, 5), DEMIR, [0.16, 0.02, 0]],
    ],
  }),
  'uzun-kalkan': (r = '#8c2f22') => ({ kati: [[new T.BoxGeometry(0.03, 1.05, 0.56), r, [0.08, 0.02, 0]], [new T.SphereGeometry(0.07, 8, 5), DEMIR, [0.11, 0.05, 0]]] }),
  borek: (r = '#e9e4d6') => ({
    // Yeniçeri börkü: ense tarafına yatan ak keçe
    kati: [
      [sil(0.105, 0.11, 0.16, 12), r, [0, 0.02, 0]],
      [new T.BoxGeometry(0.2, 0.34, 0.04), r, [0, 0.05, -0.14], [24, 0, 0]],
      [new T.CylinderGeometry(0.113, 0.113, 0.035, 12), '#c49a3e', [0, -0.05, 0]],
      [sil(0.012, 0.016, 0.13, 6), '#c49a3e', [0, 0.03, 0.115]],
    ],
  }),
  kavuk: (r = '#efe9dc') => ({
    kati: [
      [new T.SphereGeometry(0.165, 14, 9).scale(1, 0.62, 1), r, [0, 0.03, 0]],
      [new T.SphereGeometry(0.08, 10, 7), '#7c2a24', [0, 0.13, 0]],
    ],
  }),
  fes: (r = '#8f2018') => ({
    kati: [
      [sil(0.078, 0.1, 0.13, 12), r, [0, 0.04, 0]],
      [sil(0.006, 0.006, 0.1, 4), '#1c1714', [0.07, 0.06, -0.03]],
    ],
  }),
  migfer: () => ({
    kati: [
      [new T.SphereGeometry(0.125, 12, 6, 0, Math.PI * 2, 0, 1.6), DEMIR, [0, -0.045, 0]],
      [new T.ConeGeometry(0.03, 0.1, 6), DEMIR, [0, 0.11, 0]],
    ],
  }),
  'tepeli-migfer': (r = '#9c2b22') => ({
    kati: [
      [new T.SphereGeometry(0.13, 12, 6, 0, Math.PI * 2, 0, 1.6), '#a98544', [0, -0.045, 0]],
      [new T.BoxGeometry(0.03, 0.12, 0.34), r, [0, 0.12, -0.02]],
    ],
  }),
  tac: () => ({
    kati: [
      [new T.CylinderGeometry(0.11, 0.105, 0.075, 14, 1, true), '#d8ae4a', [0, 0.0, 0]],
      [new T.SphereGeometry(0.018, 6, 5), '#8c1f2a', [0, 0.01, 0.112]],
      [new T.BoxGeometry(0.012, 0.07, 0.01), '#d8ae4a', [0, 0.07, 0.105]],
    ],
  }),
  hasir: () => ({ kati: [[new T.ConeGeometry(0.24, 0.13, 14, 1, true), '#c9ab6a', [0, 0.02, 0]]] }),
  sepet: () => ({ kati: [[sil(0.2, 0.15, 0.22, 10), '#a27b45', [0, 0.02, 0.14]], [new T.SphereGeometry(0.18, 9, 6).scale(1, 0.5, 1), '#6f6252', [0, 0.12, 0.14]]] }),
  kova: () => ({ kati: [[new T.CylinderGeometry(0.13, 0.1, 0.22, 10, 1, true), AHSAP, [0, -0.27, 0]], [new T.TorusGeometry(0.12, 0.006, 4, 10, Math.PI), DEMIR, [0, -0.16, 0]]] }),
  tepsi: () => ({ kati: [[sil(0.24, 0.22, 0.02, 16), '#b0813a', [0, 0.05, 0.12]], ...[-0.09, 0.03, 0.11].map((x, i): P => [sil(0.03, 0.022, 0.05, 8), '#e8e2d4', [x, 0.085, 0.1 + 0.07 * (i % 2)]])] }),
  fincan: () => ({ kati: [[sil(0.032, 0.022, 0.05, 8), '#e8e2d4', [0, 0.05, 0.04]]] }),
  kitap: () => ({ kati: [[new T.BoxGeometry(0.2, 0.26, 0.05), '#5c2a1c', [0, 0.06, 0.06], [-55, 0, 0]], [new T.BoxGeometry(0.18, 0.24, 0.052), '#e2d6b8', [0, 0.064, 0.062], [-55, 0, 0]]] }),
  ferman: () => ({ kati: [[new T.PlaneGeometry(0.26, 0.5), '#e6d9b6', [0, 0.12, 0.08], [-25, 0, 0]], [sil(0.018, 0.018, 0.3, 6), AHSAP, [0, 0.36, -0.03], [0, 0, 90]]] }),
  mala: () => ({ kati: [[new T.BoxGeometry(0.1, 0.012, 0.15), DEMIR, [0, 0.02, 0.12]], [sil(0.013, 0.013, 0.1, 6), AHSAP, [0, 0.02, 0.02], [90, 0, 0]]] }),
  firca: () => ({ kati: [[sil(0.007, 0.007, 0.26, 5), AHSAP, [0, 0.1, 0.03], [20, 0, 0]], [sil(0.004, 0.012, 0.045, 6), '#2a1c14', [0, 0.24, 0.08], [20, 0, 0]]] }),
  taskiri: () => ({ kati: [[new T.DodecahedronGeometry(0.19).scale(1.3, 0.8, 1), '#b9ae98', [0, 0.05, 0.2]]] }),
  cuval: () => ({ kati: [[new T.SphereGeometry(0.24, 9, 7).scale(1.5, 0.75, 0.9), '#a98d62', [0, 0.32, -0.06]]] }),
  tufek: () => ({ kati: [[new T.BoxGeometry(0.035, 0.9, 0.05), AHSAP, [0, -0.05, 0]], [sil(0.012, 0.012, 1.1, 6), DEMIR, [0, 0.45, 0.02]]] }),
  semsiye: (r = '#e8dcc6') => ({ kati: [[sil(0.008, 0.008, 0.95, 5), KOYU, [0, 0.4, 0]], [new T.ConeGeometry(0.55, 0.26, 10, 1, true), r, [0, 0.9, 0]]] }),
  baston: () => ({ kati: [[sil(0.01, 0.009, 0.85, 5), '#3a2416', [0, -0.4, 0]]] }),
};
export const SEKILLER = Object.keys(SEKIL);
const kati = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: T.DoubleSide });
const isikli = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#ffffff', emissiveIntensity: 1 });
isikli.name = 'isikli';
export function aksesuarSekli(ad: string, renk?: string): { geo: T.BufferGeometry; mat: T.MeshStandardMaterial }[] {
  const f = SEKIL[ad];
  if (!f) throw new Error(`Aksesuar biçimi yok: ${ad}. Var olanlar: ${SEKILLER.join(', ')}`);
  const s = f(renk);
  const o: { geo: T.BufferGeometry; mat: T.MeshStandardMaterial }[] = [];
  if (s.kati) o.push({ geo: boya(s.kati), mat: kati });
  if (s.isik) o.push({ geo: boya(s.isik), mat: isikli });
  return o;
}
