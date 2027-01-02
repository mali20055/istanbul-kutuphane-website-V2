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
/** Dövme çelik: köşe renginde çekiç izi, pas ve tepede parıltı; örgü başlıkta sıra sıra açık koyu */
const dov = (g: T.BufferGeometry) => {
  const [p, c] = [g.attributes.position!, g.attributes.color!];
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i) * 62, p.getY(i) * 62, p.getZ(i) * 62];
    const v = Math.sin(x * 1.7 + Math.sin(y * 1.3)) * Math.sin(y * 2.1 + Math.sin(z * 1.9)) * Math.sin(z * 1.5 + x * 0.7);
    const k = 0.8 + 0.42 * v + Math.max(0, p.getY(i) + 0.09) * 1.8 - Math.max(0, -0.1 - p.getY(i)) * 1.1;
    const pas = Math.max(0, -v) * 0.16;
    c.setXYZ(i, c.getX(i) * k * (1 + pas), c.getY(i) * k, c.getZ(i) * k * (1 - pas));
  }
  return g;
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
/** Kılıç ağzı: arkaya kavisli, ucu yalmanlı, iki yana incelen yassı çelik. */
const palaAgzi = () => {
  const K: number[] = [];
  const I: number[] = [];
  const N = 9;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = [-0.2 * t * t, 0.74 * t];
    const en = t < 0.68 ? 0.017 : t < 0.8 ? 0.022 : 0.022 * (1 - (t - 0.8) / 0.2) + 0.001; // uçta genişleyen yalman
    const b = 0.0035 * (1 - 0.6 * t);
    const [nx, ny] = [Math.cos(0.5 * t), Math.sin(0.5 * t)];
    for (const [u, z] of [[-en, 0], [0, b], [en, 0], [0, -b]] as const) K.push(x + u * nx, y + u * ny, z);
    if (i) for (let j = 0; j < 4; j++) { const [p, q] = [(i - 1) * 4, i * 4]; const k = (j + 1) % 4; I.push(p + j, p + k, q + j, p + k, q + k, q + j); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(K, 3));
  g.setIndex(I);
  const d = g.toNonIndexed();
  d.computeVertexNormals();
  return d;
};
/** Balta ağzı: sapa dar oturan, aşağı sarkan yay ağızlı demir (düz kutu uzaktan havada duran levhaya benziyordu). */
const baltaAgzi = () => {
  const b = new T.Shape();
  b.moveTo(0, 0.035);
  b.quadraticCurveTo(0.07, 0.04, 0.14, 0.085);
  b.quadraticCurveTo(0.185, 0, 0.15, -0.12);
  b.quadraticCurveTo(0.1, -0.045, 0, -0.03);
  return new T.ExtrudeGeometry(b, { depth: 0.012, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -0.006);
};
/** Yol boyunca giden oval halkalardan yüzey: [y, z, yarım en, yarım kalınlık]. Halka yola diktir; keçe börk gibi katlanan biçimler için. */
const halkali = (D: [number, number, number, number][], n = 20, dalga = 0, ara = 1) => {
  // Halkaların arası yumuşak eğriyle doldurulur (ara: her aralıkta kaç adım)
  const L = D.flatMap((p, i) => {
    const s = D[i + 1];
    if (!s) return [p];
    const [o, e] = [D[i - 1] ?? p, D[i + 2] ?? s];
    return Array.from({ length: ara }, (_, k) => {
      const t = k / ara;
      return p.map((v, q) => 0.5 * (2 * v + (s[q]! - o[q]!) * t + (2 * o[q]! - 5 * v + 4 * s[q]! - e[q]!) * t * t + (3 * v - o[q]! - 3 * s[q]! + e[q]!) * t * t * t)) as [number, number, number, number];
    });
  });
  const K: number[] = [];
  const I: number[] = [];
  L.forEach(([y, z, en, kal], i) => {
    const [o, s] = [L[Math.max(0, i - 1)]!, L[Math.min(L.length - 1, i + 1)]!];
    const b = Math.hypot(s[0] - o[0], s[1] - o[1]) || 1;
    const [ty, tz] = [(s[0] - o[0]) / b, (s[1] - o[1]) / b];
    for (let j = 0; j < n; j++) {
      const a = (j / n) * 2 * Math.PI;
      const k = 1 + dalga * (j % 2);
      const d = Math.cos(a) * kal * k;
      K.push(Math.sin(a) * en * k, y - d * tz, z + d * ty);
      if (i) I.push((i - 1) * n + j, (i - 1) * n + ((j + 1) % n), i * n + j, (i - 1) * n + ((j + 1) % n), i * n + ((j + 1) % n), i * n + j);
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(K, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
};
/** Kürk: köşeler tutam tutam oynatılır, yüzler keskin kalır */
const tuylu = (g: T.BufferGeometry, r: number) => {
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const k = (a: number) => { const h = Math.sin(Math.round(x * 900) * 12.9898 + Math.round(y * 900) * 78.233 + Math.round(z * 900) * 37.719 + a) * 43758.5453; return (h - Math.floor(h) - 0.35) * r; };
    const b = Math.hypot(x, z) || 1;
    p.setXYZ(i, x + (x / b) * k(0) + k(2) * 0.3, y - Math.abs(k(1)) * 0.8, z + (z / b) * k(0) + k(3) * 0.3);
  }
  const d = g.index ? g.toNonIndexed() : g;
  d.computeVertexNormals();
  return d;
};
// Örgü zırh başlık: yüzü açık bırakır, boyunu kapatıp omza iner
const COIF: P[] = [
  [new T.CylinderGeometry(0.097, 0.104, 0.145, 24, 3, true, 0.74, 2 * Math.PI - 1.48).scale(0.95, 1, 1.12), '#504e4a', [0, -0.15, 0]],
  [halkali([[-0.212, 0.006, 0.096, 0.112], [-0.24, -0.002, 0.092, 0.1], [-0.27, -0.012, 0.1, 0.104], [-0.3, -0.02, 0.128, 0.118]], 24, 0, 2), '#504e4a'],
];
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
      [palaAgzi(), '#7f8489', [0, 0.06, 0]],
      [new T.BoxGeometry(0.13, 0.02, 0.022), '#a5813c', [0, 0.05, 0]],
      [sil(0.014, 0.014, 0.12, 6), KOYU, [0, -0.01, 0]],
    ],
  }),
  balta: () => ({
    kati: [
      [sil(0.015, 0.015, 0.75, 6), AHSAP, [0, 0.12, 0]],
      [baltaAgzi(), '#7d8186', [0, 0.42, 0]],
      [sil(0.024, 0.024, 0.07, 6), '#6b6f74', [0, 0.42, 0]],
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
  // Trampet çubuğu: dip ucuna yakın tutulur
  'tokmak-sag': () => ({ kati: [[sil(0.011, 0.009, 0.3, 6), AHSAP, [0, 0.1, 0]], [new T.SphereGeometry(0.036, 10, 8), '#cbb28a', [0, 0.26, 0]]] }),
  'tokmak-sol': () => ({ kati: [[sil(0.011, 0.009, 0.3, 6), AHSAP, [0, 0.1, 0]], [new T.SphereGeometry(0.036, 10, 8), '#cbb28a', [0, 0.26, 0]]] }),
  baget: () => ({ kati: [[sil(0.009, 0.006, 0.4, 6), AHSAP, [0, 0.13, 0]]] }),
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
  'uzun-kalkan': (r = '#8c2f22') => {
    // Pers spara'sı: dik değneklere geçirilmiş saz örgü, deri kenar
    const k: P[] = [[new T.BoxGeometry(0.02, 1.05, 0.56), r, [0.075, 0.02, 0]]];
    for (let i = 0; i < 11; i++) for (let j = 0; j < 5; j++) k.push([new T.BoxGeometry(0.014, 0.088, 0.1), (i + j) % 2 ? '#b08d58' : '#8a6a3e', [(i + j) % 2 ? 0.092 : 0.086, -0.455 + i * 0.095, -0.212 + j * 0.106]]);
    for (const z of [-0.272, 0.272]) k.push([new T.BoxGeometry(0.036, 1.07, 0.028), KOYU, [0.085, 0.02, z]]);
    for (const y of [-0.505, 0.545]) k.push([new T.BoxGeometry(0.036, 0.03, 0.56), KOYU, [0.085, y, 0]]);
    return { kati: k };
  },
  'deri-bant': () => {
    // Arabacının göğsünü saran deri kayışlar ve beline dolanan dizgin
    const k: P[] = [];
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      k.push([new T.TorusGeometry(1, 0.085, 5, 26).rotateX(Math.PI / 2).scale(0.182 + 0.02 * u, 0.24, 0.158 + 0.012 * u), i % 2 ? '#5a3a22' : '#6e4a2c', [0, -0.1 + i * 0.047, -0.1 - 0.012 * u], [i % 2 ? 2 : -2, 0, i % 2 ? 2.5 : -2]]);
    }
    return { kati: k };
  },
  gazete: () => {
    // Açık gazete: iki kanat, başlık ve sütun çizgileri okuyana bakar
    const k: P[] = [];
    for (const s of [-1, 1]) {
      const d: [number, number, number] = [26, s * 16, 0];
      const M = new T.Matrix4().makeRotationFromEuler(new T.Euler((d[0] * Math.PI) / 180, (d[1] * Math.PI) / 180, 0));
      const koy = (x: number, y: number, z: number): [number, number, number] => { const v = new T.Vector3(s * 0.14 + x, y, z).applyMatrix4(M); return [v.x, v.y, v.z]; };
      k.push([new T.BoxGeometry(0.28, 0.4, 0.003), '#ddd3ba', koy(0, 0, 0), d]);
      for (const yuz of [-1, 1]) {
        k.push([new T.BoxGeometry(0.22, 0.026, 0.001), '#4a443a', koy(0, 0.165, yuz * 0.0025), d]);
        for (let i = 0; i < 15; i++) for (const x of [-0.08, 0, 0.08]) k.push([new T.BoxGeometry(0.068, 0.007, 0.001), '#8f8674', koy(x, 0.125 - i * 0.021, yuz * 0.0025), d]);
      }
    }
    return { kati: k };
  },
  borek: (r = '#e9e4d6') => ({
    // Yeniçeri börkü: ense tarafına yatan ak keçe
    kati: [
      [sil(0.105, 0.11, 0.16, 12), r, [0, 0.02, 0]],
      [new T.BoxGeometry(0.2, 0.34, 0.04), r, [0, 0.05, -0.14], [24, 0, 0]],
      [new T.CylinderGeometry(0.113, 0.113, 0.035, 12), '#c49a3e', [0, -0.05, 0]],
      [sil(0.012, 0.016, 0.13, 6), '#c49a3e', [0, 0.03, 0.115]],
    ],
  }),
  // Yeni insanların başına göre (0 başın tepesi): ak keçe börk başı sarar, tepede arkaya kırılır, yatırtması enseye iner
  'bork-ak': (r = '#d6ccb6') => ({
    kati: [
      [halkali([[-0.09, 0.004, 0.088, 0.107], [-0.03, 0.002, 0.09, 0.107], [0.05, -0.008, 0.092, 0.099], [0.105, -0.028, 0.096, 0.083], [0.15, -0.056, 0.1, 0.056], [0.17, -0.096, 0.104, 0.032], [0.148, -0.13, 0.106, 0.02], [0.085, -0.137, 0.107, 0.014], [0, -0.126, 0.107, 0.012], [-0.11, -0.124, 0.105, 0.01], [-0.2, -0.126, 0.098, 0.008]], 18, 0, 2), r],
      [halkali([[-0.094, 0.004, 0.0895, 0.1085], [-0.09, 0.004, 0.0915, 0.1105], [-0.052, 0.003, 0.0925, 0.111], [-0.048, 0.003, 0.0905, 0.109]]), '#b08a3c'],
      [new T.CylinderGeometry(0.009, 0.013, 0.1, 8), '#c49a3e', [0, 0.0, 0.113], [-4, 0, 0]],
    ],
  }),
  // Pers ve Med erinin yumuşak keçe başlığı (tiara): tepesi öne yıkık, yanakları ve enseyi örter, alnında bağ
  tiara: (r = '#b08a4a') => ({
    kati: [
      [halkali([[-0.09, 0.004, 0.0945, 0.1125], [-0.045, 0.002, 0.096, 0.1135], [0.0, 0.002, 0.091, 0.106], [0.034, 0.012, 0.075, 0.088], [0.052, 0.032, 0.053, 0.063], [0.054, 0.056, 0.032, 0.041], [0.042, 0.078, 0.016, 0.022], [0.026, 0.088, 0.003, 0.003]], 24, 0.02, 2), r],
      [halkali([[-0.092, 0.004, 0.095, 0.113], [-0.088, 0.004, 0.0975, 0.1155], [-0.074, 0.004, 0.0975, 0.1155], [-0.07, 0.004, 0.0955, 0.1135]], 26), '#6e2f2a'],
      [new T.CylinderGeometry(0.096, 0.1, 0.1, 24, 2, true, 1.05, 2 * Math.PI - 2.1).scale(0.95, 1, 1.12), r, [0, -0.13, 0]],
      [new T.CylinderGeometry(0.1, 0.108, 0.06, 24, 1, true, 1.1, 2 * Math.PI - 2.2).scale(0.95, 1, 1.12), r, [0, -0.21, 0]],
    ],
  }),
  // 19. yüzyıl Frenk şapkaları: silindir, melon, hanımın küçük kenarlı şapkası. Kenar yanda hafif kalkık
  silindir: (r = '#1d1c1e') => ({
    kati: [
      [halkali([[-0.085, 0.004, 0.096, 0.114], [-0.02, 0.002, 0.0965, 0.113], [0.05, 0.002, 0.098, 0.114], [0.075, 0.002, 0.101, 0.117], [0.079, 0.002, 0.099, 0.115], [0.08, 0.002, 0.003, 0.003]], 28), r],
      [halkali([[-0.078, 0.004, 0.094, 0.112], [-0.084, 0.004, 0.118, 0.14], [-0.074, 0.004, 0.14, 0.163], [-0.068, 0.004, 0.141, 0.164], [-0.077, 0.004, 0.118, 0.14], [-0.072, 0.004, 0.095, 0.113]], 28), r],
      [halkali([[-0.078, 0.003, 0.0975, 0.1155], [-0.045, 0.003, 0.0975, 0.1145]], 28), '#2c2a2c'],
    ],
  }),
  melon: (r = '#262322') => ({
    kati: [
      [halkali([[-0.085, 0.004, 0.096, 0.114], [-0.03, 0.004, 0.0975, 0.114], [0.012, 0.004, 0.085, 0.099], [0.036, 0.004, 0.056, 0.066], [0.046, 0.004, 0.003, 0.003]], 28, 0, 2), r],
      [halkali([[-0.078, 0.004, 0.094, 0.112], [-0.086, 0.004, 0.114, 0.135], [-0.074, 0.004, 0.132, 0.153], [-0.067, 0.004, 0.133, 0.154], [-0.078, 0.004, 0.114, 0.135], [-0.073, 0.004, 0.095, 0.113]], 28), r],
      [halkali([[-0.078, 0.004, 0.0975, 0.1155], [-0.055, 0.004, 0.0985, 0.1155]], 28), '#1b191a'],
    ],
  }),
  'hanim-sapka': (r = '#33363a') => ({
    kati: [
      [halkali([[-0.06, 0.012, 0.09, 0.104], [-0.015, 0.012, 0.088, 0.101], [0.012, 0.012, 0.078, 0.09], [0.02, 0.012, 0.04, 0.046], [0.021, 0.012, 0.003, 0.003]], 26), r],
      [halkali([[-0.055, 0.012, 0.088, 0.102], [-0.058, 0.012, 0.114, 0.13], [-0.046, 0.012, 0.134, 0.152], [-0.04, 0.012, 0.135, 0.153], [-0.051, 0.012, 0.114, 0.13], [-0.049, 0.012, 0.089, 0.103]], 26), r],
      [halkali([[-0.054, 0.012, 0.0925, 0.1065], [-0.03, 0.012, 0.0905, 0.104]], 26), '#6a3a40'],
      [new T.SphereGeometry(0.022, 10, 8).scale(1, 0.8, 0.8), '#7a4a50', [0.075, -0.02, 0.06]],
      [new T.SphereGeometry(0.016, 10, 8), '#8a6a58', [0.088, -0.022, 0.03]],
      [new T.ConeGeometry(0.018, 0.13, 8).scale(1, 1, 0.3), '#3f4a48', [0.088, 0.015, -0.03], [-62, 0, -14]],
    ],
  }),
  // Trak erinin tilki postu başlığı (kulak ve kuyruk sarkar)
  'kurk-baslik': (r = '#7a5434') => ({
    kati: [
      [tuylu(halkali([[-0.1, 0.004, 0.098, 0.114], [-0.085, 0.004, 0.108, 0.126], [-0.05, 0.004, 0.113, 0.131], [-0.01, 0.004, 0.107, 0.123], [0.025, 0.004, 0.084, 0.098], [0.045, 0.004, 0.05, 0.06], [0.052, 0.004, 0.003, 0.003]], 30, 0, 2), 0.011), r],
      [tuylu(new T.ConeGeometry(0.036, 0.26, 9, 6).scale(1, 1, 0.55), 0.009), '#8a6440', [0, -0.17, -0.125], [172, 0, 0]],
      [tuylu(new T.ConeGeometry(0.024, 0.11, 7, 4).scale(0.5, 1, 1.3), 0.005), r, [0.098, -0.135, 0.01], [180, 0, 3]],
      [tuylu(new T.ConeGeometry(0.024, 0.11, 7, 4).scale(0.5, 1, 1.3), 0.005), r, [-0.098, -0.135, 0.01], [180, 0, -3]],
    ],
  }),
  // Sivri çelik tuğulga ve örgü zırh enselik (yüz açık)
  tugulga: () => ({
    kati: [
      [halkali([[-0.09, 0.004, 0.09, 0.109], [-0.05, 0.003, 0.096, 0.115], [0, 0, 0.095, 0.112], [0.045, -0.003, 0.082, 0.095], [0.085, -0.006, 0.058, 0.066], [0.115, -0.007, 0.03, 0.033], [0.14, -0.008, 0.012, 0.013], [0.2, -0.008, 0.003, 0.003]], 28, 0.025, 2), '#6f6c66'],
      [halkali([[-0.096, 0.004, 0.092, 0.111], [-0.092, 0.004, 0.096, 0.115], [-0.068, 0.004, 0.0985, 0.1175], [-0.064, 0.004, 0.0955, 0.1145]], 28), '#9a8048'],
      [new T.CylinderGeometry(0.101, 0.128, 0.15, 22, 3, true, 0.95, 2 * Math.PI - 1.9).scale(0.92, 1, 1.08), '#4a4844', [0, -0.158, -0.004]],
    ],
  }),
  // Örgü zırh başlıklı burunluklu miğfer: 11.–13. yüzyıl Batı ve Bizans ağır askeri (yüz açık)
  'nazal-migfer': () => ({
    kati: [
      [halkali([[-0.088, 0.004, 0.096, 0.114], [-0.05, 0.003, 0.0965, 0.1145], [0, -0.002, 0.09, 0.105], [0.05, -0.008, 0.068, 0.078], [0.088, -0.012, 0.036, 0.042], [0.108, -0.014, 0.003, 0.003]], 26, 0, 2), '#76746f'],
      [halkali([[-0.094, 0.004, 0.0955, 0.1135], [-0.09, 0.004, 0.0985, 0.1165], [-0.068, 0.004, 0.0985, 0.1165], [-0.064, 0.004, 0.0965, 0.1145]], 26), '#5f5d59'],
      [new T.BoxGeometry(0.019, 0.085, 0.005), '#6a6864', [0, -0.118, 0.121], [-5, 0, 0]],
      ...COIF,
    ],
  }),
  // Kenarlı demir şapka: okçu ve çavuş, 13.–15. yüzyıl
  'demir-sapka': () => ({
    kati: [[halkali([[-0.07, 0.006, 0.166, 0.186], [-0.066, 0.006, 0.168, 0.188], [-0.04, 0.005, 0.116, 0.134], [-0.028, 0.004, 0.1, 0.119], [0.005, 0.002, 0.096, 0.113], [0.038, 0, 0.078, 0.092], [0.062, -0.002, 0.045, 0.052], [0.074, -0.002, 0.003, 0.003]], 28, 0, 2), '#777570'], ...COIF],
  }),
  // Yanakları ve enseyi örten açık yüzlü İtalyan miğferi, 15. yüzyıl
  'acik-migfer': () => ({
    kati: [
      [halkali([[-0.095, 0.003, 0.098, 0.116], [-0.05, 0.002, 0.099, 0.117], [0, -0.001, 0.095, 0.112], [0.042, -0.005, 0.073, 0.087], [0.066, -0.008, 0.04, 0.048], [0.076, -0.01, 0.003, 0.003]], 28, 0, 2), '#7d7c79'],
      [new T.CylinderGeometry(0.0995, 0.104, 0.115, 26, 3, true, 0.72, 2 * Math.PI - 1.44).scale(0.985, 1, 1.18), '#757470', [0, -0.15, 0.002]],
      [new T.CylinderGeometry(0.104, 0.128, 0.03, 20, 1, true, 1.5, 2 * Math.PI - 3).scale(0.985, 1, 1.18), '#6b6a66', [0, -0.222, 0.002]],
      [new T.TorusGeometry(0.112, 0.0035, 5, 20, 2.5), '#8a8984', [0, -0.034, 0], [0, 90, 0]],
    ],
  }),
  // Dilimli sivri miğfer, pul enselik: Bizans askeri (7.–15. yüzyıl)
  'dilimli-migfer': () => ({
    kati: [
      [halkali([[-0.088, 0.004, 0.094, 0.112], [-0.05, 0.003, 0.096, 0.114], [0, 0, 0.09, 0.106], [0.045, -0.004, 0.068, 0.079], [0.08, -0.007, 0.038, 0.044], [0.1, -0.008, 0.012, 0.013], [0.13, -0.008, 0.003, 0.003]], 24, 0.03, 2), '#77746c'],
      [halkali([[-0.096, 0.004, 0.095, 0.113], [-0.092, 0.004, 0.098, 0.116], [-0.066, 0.004, 0.0985, 0.1165], [-0.062, 0.004, 0.0955, 0.1135]], 26), '#8f7a4a'],
      [new T.CylinderGeometry(0.1, 0.122, 0.11, 22, 3, true, 0.82, 2 * Math.PI - 1.64).scale(0.97, 1, 1.12), '#57554f', [0, -0.15, -0.002]],
    ],
  }),
  // Yanaklıklı, enselikli lejyoner miğferi, 2.–3. yüzyıl
  'roma-migfer': () => ({
    kati: [
      [halkali([[-0.095, 0.002, 0.098, 0.116], [-0.05, 0.002, 0.099, 0.117], [0, -0.001, 0.094, 0.11], [0.038, -0.004, 0.072, 0.084], [0.06, -0.006, 0.038, 0.044], [0.069, -0.007, 0.003, 0.003]], 28, 0, 2), '#807c72'],
      [halkali([[-0.09, 0.004, 0.0995, 0.1175], [-0.086, 0.004, 0.103, 0.123], [-0.068, 0.004, 0.103, 0.123], [-0.064, 0.004, 0.0995, 0.1175]], 26), '#94794a'],
      [new T.CylinderGeometry(0.1, 0.108, 0.07, 18, 1, true, Math.PI - 1.45, 2.9).scale(0.985, 1, 1.16), '#77736a', [0, -0.13, 0]],
      [new T.CylinderGeometry(0.108, 0.168, 0.022, 18, 1, true, Math.PI - 1.35, 2.7).scale(0.985, 1, 1.16), '#77736a', [0, -0.175, 0]],
      ...[1, -1].map((y): P => [new T.CylinderGeometry(0.0985, 0.088, 0.115, 8, 2, true, y > 0 ? 0.52 : 2 * Math.PI - 1.3, 0.78).scale(0.97, 1, 1.12), '#94794a', [0, -0.148, 0.002]]),
      [new T.TorusGeometry(0.105, 0.005, 5, 20, Math.PI), '#94794a', [0, -0.045, 0], [0, 90, 0]],
      [new T.TorusGeometry(0.097, 0.005, 5, 20, Math.PI), '#94794a', [0, -0.045, 0]],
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
  // Simitçinin tablası: üst üste dizili simitler
  'simit-tepsi': () => ({
    kati: [
      [sil(0.27, 0.25, 0.025, 20), '#8a6238', [0, 0.05, 0.14]],
      ...Array.from({ length: 15 }, (_, i): P => {
        const t = i < 8 ? (i / 8) * 6.283 : i < 13 ? (i / 5) * 6.283 : (i / 2) * 6.283;
        const d = i < 8 ? 0.18 : i < 13 ? 0.12 : 0.05;
        return [new T.TorusGeometry(0.055, 0.016, 7, 16).rotateX(Math.PI / 2 - 0.12 * (i % 3)), i % 3 ? '#a8642c' : '#8f4f22', [Math.sin(t) * d, 0.082 + (i < 8 ? 0 : i < 13 ? 0.03 : 0.058), 0.14 + Math.cos(t) * d]];
      }),
    ],
  }),
  fincan: () => ({ kati: [[sil(0.032, 0.022, 0.05, 8), '#e8e2d4', [0, 0.05, 0.04]]] }),
  /** Yeni insanın başında: inci dizili, taşlı imparator tacı; iki yanından inci sarkar (San Vitale ve Ayasofya mozaiklerindeki gibi). Başın tepesi (0,0,0) */
  'tac-bas': () => {
    const A = '#d9b25a', INCI = '#f1ead9', a = 0.099, b = 0.119;
    const nokta = (n: number, r: number, y: number, renk: (i: number) => string, k: number, kayik = 0): P[] =>
      Array.from({ length: n }, (_, i) => { const t = ((i + kayik) / n) * Math.PI * 2; return [new T.SphereGeometry(r, 6, 4).scale(1, 1, 0.8), renk(i), [Math.sin(t) * (a + k), y, Math.cos(t) * (b + k)]] as P; });
    return {
      kati: [
        [new T.CylinderGeometry(a + 0.006, a, 0.052, 36, 1, true).scale(1, 1, b / a), A, [0, -0.028, 0]],
        [new T.CylinderGeometry(a + 0.003, a - 0.003, 0.052, 36, 1, true).scale(-1, 1, b / a), '#8a6a2c', [0, -0.028, 0]],
        [new T.SphereGeometry(1, 20, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(a - 0.002, 0.034, b - 0.002), '#5a2440', [0, -0.004, 0]],
        ...nokta(40, 0.0042, -0.003, () => INCI, 0.006),
        ...nokta(40, 0.0042, -0.052, () => INCI, 0.001),
        ...nokta(12, 0.0105, -0.027, (i) => ['#7d1626', '#1f5a3c', '#22356e'][i % 3]!, 0.002),
        [new T.BoxGeometry(0.009, 0.05, 0.006), A, [0, 0.022, b + 0.004]],
        [new T.BoxGeometry(0.032, 0.009, 0.006), A, [0, 0.028, b + 0.004]],
        ...[-1, 1].flatMap((s) => [-0.012, 0.004, 0.02].flatMap((z, j) => Array.from({ length: 6 - (j % 2) }, (_, i): P => [new T.SphereGeometry(i === 5 - (j % 2) ? 0.006 : 0.0038, 5, 4), i % 3 === 2 ? A : INCI, [s * (a + 0.004), -0.062 - i * 0.0125, z]]))),
      ],
    };
  },
  // ---- Yeni insanların parmaklı eli için (parcali.ts EL_SEKIL): kulpu ya da sırtı tutuş noktasında (0,0,0)
  'ferman-el': () => ({ kati: [[new T.PlaneGeometry(0.26, 0.46, 1, 6), '#dccda3', [0.02, 0.03, 0.03], [-20, 0, 0]], [sil(0.016, 0.016, 0.3, 8), AHSAP, [0.02, 0.25, -0.05], [0, 0, 90]], [sil(0.016, 0.016, 0.3, 8), AHSAP, [0.02, -0.19, 0.11], [0, 0, 90]]] }),
  'kalkan-el': (r = '#8c2f22') => {
    const kubbe = (pay: number, a: number, b: number, n: number) => new T.SphereGeometry(0.6 + pay, 30, n, 0, Math.PI * 2, a, b).translate(0, -0.45, 0);
    return {
      kati: [
        [kubbe(0, 0, 0.72, 6), r, [0, 0, 0], [0, 0, -90]],
        [kubbe(-0.012, 0, 0.72, 4), AHSAP, [0, 0, 0], [0, 0, -90]],
        [kubbe(0.002, 0.43, 0.05, 1), '#c9a75a', [0, 0, 0], [0, 0, -90]],
        [new T.TorusGeometry(0.392, 0.011, 5, 30), DEMIR, [0, 0, 0], [0, 90, 0]],
        [new T.SphereGeometry(0.07, 14, 6, 0, Math.PI * 2, 0, 1.4).scale(1, 0.75, 1), DEMIR, [0.14, 0, 0], [0, 0, -90]],
        [sil(0.014, 0.014, 0.3, 6), KOYU, [0, 0, 0]],
      ],
    };
  },
  'kitap-el': () => {
    // Açık kitap: sayfalar okuyana (yukarı ve geri), sırtı avuçta
    const cev = new T.Matrix4().makeBasis(new T.Vector3(-1, 0, 0), new T.Vector3(0, 0.6, 0.8), new T.Vector3(0, 0.8, -0.6));
    const yan = (g: T.BufferGeometry, s: number, x: number, y: number, z: number) => g.translate(s * x, y, z).rotateY(-s * 0.2).translate(0, 0.045, 0.016).applyMatrix4(cev);
    const K: P[] = [];
    for (const s of [-1, 1]) {
      K.push([yan(new T.BoxGeometry(0.165, 0.245, 0.006), s, 0.083, 0, 0), '#4a2317', [0, 0, 0]], [yan(new T.BoxGeometry(0.15, 0.225, 0.018), s, 0.076, 0, 0.012), '#dccfae', [0, 0, 0]]);
      for (let i = 0; i < 11; i++) K.push([yan(new T.PlaneGeometry(i % 5 === 4 ? 0.07 : 0.108, 0.0042), s, 0.078, 0.082 - i * 0.0162, 0.0216), i ? '#4b3a2a' : '#8c2f22', [0, 0, 0]]);
    }
    return { kati: K };
  },
  'sepet-el': () => ({
    kati: [
      [new T.CylinderGeometry(0.17, 0.125, 0.19, 16, 3, true), '#a27b45', [0, -0.36, 0]],
      [new T.CircleGeometry(0.125, 16).rotateX(-Math.PI / 2), '#8a6636', [0, -0.45, 0]],
      [new T.TorusGeometry(0.17, 0.011, 5, 18), '#8a6636', [0, -0.265, 0], [90, 0, 0]],
      [new T.TorusGeometry(0.165, 0.009, 5, 14, Math.PI).scale(1, 1.6, 1), '#8a6636', [0, -0.265, 0], [0, 90, 0]],
      [new T.SphereGeometry(0.15, 12, 5, 0, Math.PI * 2, 0, 1.5).scale(1, 0.42, 1), '#6f6a3c', [0, -0.3, 0]],
    ],
  }),
  'kova-el': () => ({
    kati: [
      [new T.CylinderGeometry(0.135, 0.105, 0.24, 18, 1, true), AHSAP, [0, -0.3, 0]],
      [new T.CircleGeometry(0.108, 18).rotateX(-Math.PI / 2), KOYU, [0, -0.41, 0]],
      [new T.CylinderGeometry(0.1355, 0.1325, 0.022, 18, 1, true), DEMIR, [0, -0.205, 0]],
      [new T.CylinderGeometry(0.1125, 0.1095, 0.022, 18, 1, true), DEMIR, [0, -0.395, 0]],
      [new T.TorusGeometry(0.133, 0.005, 5, 14, Math.PI).scale(1, 1.35, 1), DEMIR, [0, -0.18, 0], [0, 90, 0]],
    ],
  }),
  kitap: () => ({ kati: [[new T.BoxGeometry(0.2, 0.26, 0.05), '#5c2a1c', [0, 0.06, 0.06], [-55, 0, 0]], [new T.BoxGeometry(0.18, 0.24, 0.052), '#e2d6b8', [0, 0.064, 0.062], [-55, 0, 0]]] }),
  ferman: () => ({ kati: [[new T.PlaneGeometry(0.26, 0.5), '#e6d9b6', [0, 0.12, 0.08], [-25, 0, 0]], [sil(0.018, 0.018, 0.3, 6), AHSAP, [0, 0.36, -0.03], [0, 0, 90]]] }),
  mala: () => ({ kati: [[new T.BoxGeometry(0.1, 0.012, 0.15), DEMIR, [0, 0.02, 0.12]], [sil(0.013, 0.013, 0.1, 6), AHSAP, [0, 0.02, 0.02], [90, 0, 0]]] }),
  firca: () => ({ kati: [[sil(0.007, 0.007, 0.26, 5), AHSAP, [0, 0.1, 0.03], [20, 0, 0]], [sil(0.004, 0.012, 0.045, 6), '#2a1c14', [0, 0.24, 0.08], [20, 0, 0]]] }),
  taskiri: () => ({ kati: [[new T.DodecahedronGeometry(0.19).scale(1.3, 0.8, 1), '#b9ae98', [0, 0.05, 0.2]]] }),
  cuval: () => ({ kati: [[new T.SphereGeometry(0.24, 9, 7).scale(1.5, 0.75, 0.9), '#a98d62', [0, 0.32, -0.06]]] }),
  // Sırt yükü: ağzı bağlı, dibi sarkık çuval ve omuzlardan öne gelen iki kolan (yürüyen hamalın elleri kolandadır)
  denk: (r = '#9a8058') => {
    const g = new T.SphereGeometry(1, 18, 14);
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const b = y < 0 ? 1.06 : 1 - 0.3 * y * y;
      const k = b * (1 + 0.035 * Math.sin(x * 7 + y * 5) + 0.03 * Math.sin(y * 9 - z * 6));
      p.setXYZ(i, x * 0.25 * k, (y < 0 ? y * 0.84 : y) * 0.33, z * 0.185 * k);
    }
    g.computeVertexNormals();
    const kolan = (s: number) => new T.TubeGeometry(new T.CatmullRomCurve3([[0.14, 0.02, -0.2], [0.15, 0.17, -0.12], [0.145, 0.228, -0.02], [0.13, 0.17, 0.1], [0.12, 0.06, 0.17]].map(([x, y, z]) => new T.Vector3(x! * s, y, z))), 16, 0.012, 5);
    return {
      kati: [
        [g, r, [0, -0.03, -0.17]],
        [new T.CylinderGeometry(0.075, 0.045, 0.09, 12), r, [0, 0.32, -0.17], [-8, 0, 6]],
        [new T.TorusGeometry(0.05, 0.011, 6, 14).rotateX(Math.PI / 2), '#5a452c', [0, 0.285, -0.17]],
        [kolan(1), '#5a452c'],
        [kolan(-1), '#5a452c'],
      ],
    };
  },
  tufek: () => ({ kati: [[new T.BoxGeometry(0.035, 0.9, 0.05), AHSAP, [0, -0.05, 0]], [sil(0.012, 0.012, 1.1, 6), DEMIR, [0, 0.45, 0.02]]] }),
  semsiye: (r = '#e8dcc6') => ({ kati: [[sil(0.008, 0.008, 0.95, 5), KOYU, [0, 0.4, 0]], [new T.ConeGeometry(0.55, 0.26, 10, 1, true), r, [0, 0.9, 0]]] }),
  baston: () => ({ kati: [[sil(0.01, 0.009, 0.85, 5), '#3a2416', [0, -0.4, 0]]] }),
};
export const SEKILLER = Object.keys(SEKIL);
const kati = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: T.DoubleSide });
const celik = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0.62, side: T.DoubleSide });
const isikli = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#ffffff', emissiveIntensity: 1 });
isikli.name = 'isikli';
export function aksesuarSekli(ad: string, renk?: string): { geo: T.BufferGeometry; mat: T.MeshStandardMaterial }[] {
  const f = SEKIL[ad];
  if (!f) throw new Error(`Aksesuar biçimi yok: ${ad}. Var olanlar: ${SEKILLER.join(', ')}`);
  const s = f(renk);
  const o: { geo: T.BufferGeometry; mat: T.MeshStandardMaterial }[] = [];
  if (s.kati) o.push(/migfer|sapka|tugulga/.test(ad) ? { geo: dov(boya(s.kati)), mat: celik } : { geo: boya(s.kati), mat: kati });
  if (s.isik) o.push({ geo: boya(s.isik), mat: isikli });
  return o;
}
