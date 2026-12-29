// Porphyrios’un yarışı: sekiz dört atlı araba dört küme hâlinde pistte döner, tekerler döner, toz tekerin altından kalkar.
// 'porphyrios' anında yarış durur: Porphyrios iki takımın tribünleri önünde ağır ağır döner, öbür arabalar bekler.
import * as T from 'three';
import { bagla } from '../isik';
import type { SahneOrnek } from '../sahne';
import type { OzelKur, OzelSahne } from './index';

const R_T = 0.36; // teker yarıçapı
const AT_ON = 2.05; // atların ortası arabanın ne kadar önünde
const YAN = [-1.32, -0.45, 0.45, 1.32];
const RENK = ['#4f7cc4', '#5c9a5a', '#b8453a', '#efe8d6', '#4f7cc4', '#5c9a5a', '#4f7cc4', '#5c9a5a'];
/** Küme: başlangıçtaki uzaklık (m), arabaların kulvar yarıçapı ve küme içindeki kayması. */
const KUME = [
  { bas: -92, sira: [[0, 8.2, 2.5], [1, 12.4, 0], [2, 16.6, -3.5]] },
  { bas: 44, sira: [[3, 9.5, 0], [4, 14, -5]] },
  { bas: 172, sira: [[5, 8.4, 0], [6, 13, 3]] },
  { bas: 306, sira: [[7, 10.5, 0]] },
] as const;
const A = 88;
const B = -144;
const R0 = 11;
const D = A - B;
const TUR = 2 * D + 2 * Math.PI * R0;
type Yer = [x: number, z: number, yon: number];

/** Koşu yolu: batı pistinde −Z'ye, dönüşte sola, doğu pistinde +Z'ye. s, 11 m'lik kulvarın metresi; her kulvar dönüşte aynı açıda. */
function kosu(s0: number, R: number, o: Yer) {
  const s = ((s0 % TUR) + TUR) % TUR;
  const Y = Math.PI * R0;
  if (s < D) return ((o[0] = R), (o[1] = A - s), (o[2] = Math.PI), o);
  if (s < D + Y) {
    const a = (s - D) / R0;
    return ((o[0] = R * Math.cos(a)), (o[1] = B - R * Math.sin(a)), (o[2] = Math.atan2(-Math.sin(a), -Math.cos(a))), o);
  }
  if (s < 2 * D + Y) return ((o[0] = -R), (o[1] = B + s - D - Y), (o[2] = 0), o);
  const a = (s - 2 * D - Y) / R0;
  return ((o[0] = -R * Math.cos(a)), (o[1] = A + R * Math.sin(a)), (o[2] = Math.atan2(Math.sin(a), Math.cos(a))), o);
}
/** Dönüşte yavaşlar: 0 düzlük, 1 dönüşün ortası. */
function donus(s0: number) {
  const s = ((s0 % TUR) + TUR) % TUR;
  const Y = Math.PI * R0;
  const d = Math.min(Math.abs(s - D - Y / 2), Math.abs(s - (TUR - Y / 2)), Math.abs(s - (TUR - Y / 2) + TUR));
  return 1 - Math.min(1, Math.max(0, (d - Y / 2) / 30));
}
/** Zafer turu: batı pistinde uzun bir halka; tribünün önünden kameraya (+Z) gelir, spina yanından geri döner. */
const Z = { x: 21.5, r: 7.5, a: 6, b: -10 };
const ZD = Z.a - Z.b;
const ZTUR = 2 * ZD + 2 * Math.PI * Z.r;
function zafer(s0: number, o: Yer) {
  const s = ((s0 % ZTUR) + ZTUR) % ZTUR;
  const Y = Math.PI * Z.r;
  if (s < ZD) return ((o[0] = Z.x - Z.r), (o[1] = Z.a - s), (o[2] = Math.PI), o);
  if (s < ZD + Y) {
    const a = (s - ZD) / Z.r;
    return ((o[0] = Z.x - Z.r * Math.cos(a)), (o[1] = Z.b - Z.r * Math.sin(a)), (o[2] = Math.atan2(Math.sin(a), -Math.cos(a))), o);
  }
  if (s < 2 * ZD + Y) return ((o[0] = Z.x + Z.r), (o[1] = Z.b + s - ZD - Y), (o[2] = 0), o);
  const a = (s - 2 * ZD - Y) / Z.r;
  return ((o[0] = Z.x + Z.r * Math.cos(a)), (o[1] = Z.a + Z.r * Math.sin(a)), (o[2] = Math.atan2(-Math.sin(a), Math.cos(a))), o);
}
/** Uzak seyirciler: her kişinin uv.y'si kendi evresidir; coşku arttıkça daha çok kişi yerinden kalkar. */
const COSKU = (v: string) =>
  ('uniform float uZaman;uniform float uCosku;\n' + v).replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
  {float e=fract(uv.y*37.31),k=fract(uv.y*91.7),f=uZaman*(2.6+2.2*k)+e*6.2831853;float c=smoothstep(1.-uCosku,1.05-uCosku,k);
  transformed.y+=max(0.,sin(f))*(.05+.26*c)*c;transformed.x+=sin(f*.5+k*9.)*(.02+.05*c);transformed.z+=cos(f*.37)*.03*c;}`,
  );

/** Uzak kalabalığın boyası solgunlaşır: keten ve yün, plastik değil. */
const SOLUK = (f: string) =>
  f.replace(
    '#include <map_fragment>',
    `#include <map_fragment>
  diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,.58);`,
  );

const kur: OzelKur = (s: SahneOrnek): OzelSahne => {
  const cosku = { value: 0.35 };
  const adet = KUME.reduce((a, k) => a + k.sira.length, 0) + 1; // sonuncusu Porphyrios
  const PO = adet - 1;
  const govde: T.InstancedMesh[] = [];
  const teker: T.InstancedMesh[] = [];
  const M = new T.Matrix4();
  const E = new T.Euler(0, 0, 0, 'YXZ');
  const Q = new T.Quaternion();
  const V = new T.Vector3();
  const BIR = new T.Vector3(1, 1, 1);
  const p1: Yer = [0, 0, 0];
  const p2: Yer = [0, 0, 0];
  const donen = new Float32Array(adet);
  const yerler = Array.from({ length: adet }, () => ({ x: 0, z: 0, yon: 0, hiz: 0, var: true }));
  let ilerle = 0;
  let zs = 0;
  let toz: { mesh: T.Mesh; yer: T.InstancedBufferAttribute; rs: T.InstancedBufferAttribute; faz: Float32Array; her: number } | null = null;
  const OMUR = 2.7;
  const atlar = () => KUME.flatMap((k) => k.sira.map((q) => s.kisi?.gruplar.get(`at${q[0]}`)));

  const cogalt = (ad: string, n: number, boya: string[] | null) => {
    const h = s.hareketli.get(ad)?.[0];
    if (!h) return [];
    h.kok.visible = false;
    return h.kok.children.map((c) => {
      const o = c as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
      const im = new T.InstancedMesh(o.geometry, o.material, n);
      im.frustumCulled = false;
      im.castShadow = im.receiveShadow = true;
      if (boya && o.material.name.includes('boya')) boya.forEach((r, i) => im.setColorAt(i, new T.Color(r)));
      s.kok.add(im);
      return im;
    });
  };
  const yaz = (i: number, dt: number) => {
    const q = yerler[i]!;
    const zipla = 0.012 * Math.sin(s.t * 23 + i * 2) * Math.min(1, q.hiz / 6);
    donen[i] = (donen[i]! + (q.hiz * dt) / R_T) % (2 * Math.PI);
    E.set(zipla * 1.5, q.yon, zipla);
    M.compose(V.set(q.x, q.var ? Math.abs(zipla) : -50, q.z), Q.setFromEuler(E), BIR);
    for (const g of govde) g.setMatrixAt(i, M);
    E.set(donen[i]!, q.yon, 0);
    Q.setFromEuler(E);
    const c = Math.cos(q.yon);
    const n = Math.sin(q.yon);
    // dingil gövdenin 0,1 m gerisinde
    for (const y of [-1, 1]) {
      M.compose(V.set(q.x + c * 0.7 * y - n * 0.1, q.var ? R_T : -50, q.z - n * 0.7 * y - c * 0.1), Q, BIR);
      for (const g of teker) g.setMatrixAt(i * 2 + (y > 0 ? 1 : 0), M);
    }
  };
  /** Araba s'te, atlar biraz önde: ikisi ayrı yön alır, dönüşte takım kırılır. */
  const takim = (i: number, grup: string, surucu: { x: number; y: number; z: number; r: number; hr: number } | undefined, dt: number) => {
    const q = yerler[i]!;
    q.x = p1[0];
    q.z = p1[1];
    q.yon = Math.atan2(p2[0] - p1[0], p2[1] - p1[1]);
    const y = q.yon;
    const f = ((p2[2] - y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    const ya = y + f * 0.6;
    s.kisi?.gruplar.get(grup)?.kisiler.forEach((a, k) => {
      const d = YAN[k]!;
      const on = k === 0 || k === 3 ? 0.12 * Math.sin(s.t * 0.7 + i * 3 + k) : 0.1;
      a.x = p2[0] + Math.cos(ya) * d + Math.sin(ya) * on;
      a.z = p2[1] - Math.sin(ya) * d + Math.cos(ya) * on;
      a.y = 0;
      a.r = a.hr = ya;
    });
    if (surucu) {
      surucu.x = q.x - Math.sin(y) * 0.02;
      surucu.z = q.z - Math.cos(y) * 0.02;
      surucu.y = 0.47;
      surucu.r = surucu.hr = y;
    }
    yaz(i, dt);
  };
  const mod = () => s.an === 'porphyrios';

  return {
    kur() {
      govde.push(...cogalt('araba', adet, [...RENK, '#5c9a5a']));
      teker.push(...cogalt('teker', adet * 2, null));
      s.kok.traverse((o) => {
        const m = o as T.InstancedMesh<T.BufferGeometry, T.MeshStandardMaterial>;
        if (!m.isInstancedMesh || !m.name.includes('/seyirci-')) return;
        bagla(m.material, s.u, { ad: 'seyirci', tepe: COSKU, parca: SOLUK, birim: { uCosku: cosku } });
        m.material.color.setScalar(0.86);
      });
      // Ön sıralardaki figürlerin dokusu koyudur; giysi rengi uzak kalabalığa yaklaşsın
      s.kisi?.gruplar.forEach((g, ad) => {
        if (/^(mavi|yesil|senlik)-/.test(ad)) for (const q of g.kisiler) q.ton = [q.ton[0] * 1.75, q.ton[1] * 1.75, q.ton[2] * 1.75];
      });
      // Toz: durumsuz duman parçacıkları, ömrü dolan parçacık arabanın o andaki yerinden yeniden doğar
      const Y = Array.from({ length: adet }, (): [number, number, number] => [0, -50, 0]);
      const o = s.hava?.ekle({ tur: 'duman', ad: 'toz', yerler: Y, n: 56, boyut: [0.4, 3.4], omur: OMUR, hiz: 0.46, ruzgar: [0.25, 0, 0.1], renk: '#d0b68e', yogun: 0.5 });
      if (o) {
        const mesh = o.kok as T.Mesh;
        const yer = mesh.geometry.getAttribute('yer') as T.InstancedBufferAttribute;
        yer.setUsage(T.DynamicDrawUsage);
        toz = { mesh, yer, rs: mesh.geometry.getAttribute('rs') as T.InstancedBufferAttribute, faz: new Float32Array(yer.count).fill(2), her: yer.count / adet };
      }
      this.an!(s.an);
    },
    an() {
      const v = mod();
      ilerle = 0;
      zs = 43;
      cosku.value = v ? 0.8 : 0.42;
      const K = s.kisi;
      if (!K) return;
      K.gruplar.forEach((g, ad) => {
        if (/^(mavi|yesil)-/.test(ad)) g.yap('alkis', { dagit: 2.5, gecis: 0.6, kim: (i) => (v ? i % 9 !== 0 : i % 5 < 2) });
        if (/^(mavi|yesil)-/.test(ad)) g.yap('dur', { dagit: 2.5, gecis: 0.6, kim: (i) => !(v ? i % 9 !== 0 : i % 5 < 2) });
        if (/^(senlik|flut)/.test(ad)) g.goster(v);
      });
      // Zafer turunda yarışçıların dördü pistin gerisinde bekler, ötekiler çekilmiştir
      atlar().forEach((g, i) => {
        g?.yap(v ? 'dur' : 'kos', { gecis: 0.1 });
        g?.goster(!v || i < 4);
      });
      K.gruplar.get('surucu')?.kisiler.forEach((q, i) => (q.gor = !v || i < 4));
      K.gruplar.get('zafer-at')?.goster(v);
      K.gruplar.get('porphyrios')?.goster(v);
      yerler.forEach((q, i) => (q.var = i === PO ? v : !v || i < 4));
    },
    kare(dt) {
      const v = mod();
      const S = s.kisi?.gruplar.get('surucu')?.kisiler;
      if (!v) ilerle += dt * 12.4;
      for (const k of KUME)
        for (const [i, R, kay] of k.sira) {
          const q = yerler[i]!;
          if (v) {
            if (!q.var) {
              yaz(i, 0);
              continue;
            }
            p1[0] = 10 + i * 5.4;
            p1[1] = -41 - (i % 2) * 2.6;
            p1[2] = (1.5 - i) * 0.08;
            p2[0] = p1[0] + Math.sin(p1[2]) * AT_ON;
            p2[1] = p1[1] + Math.cos(p1[2]) * AT_ON;
            p2[2] = p1[2];
            q.hiz = 0;
          } else {
            const g = ilerle + k.bas + kay + 2.2 * Math.sin(s.t * 0.23 + i * 1.9);
            // Dönüşlerdeki yavaşlama yolun kendisine işlenir: küme sıkışır, sonra açılır
            const g2 = g - 5 * Math.sin((2 * Math.PI * 2 * (g + TUR * 0.02)) / TUR);
            kosu(g2, R, p1);
            kosu(g2 + AT_ON, R, p2);
            q.hiz = 12.4 - 3.2 * donus(g2);
          }
          takim(i, `at${i}`, S?.[i], dt);
        }
      if (v) {
        const h = 1.8;
        zs += dt * h;
        zafer(zs, p1);
        zafer(zs + AT_ON, p2);
        yerler[PO]!.hiz = h;
        takim(PO, 'zafer-at', s.kisi?.gruplar.get('porphyrios')?.kisiler[0], dt);
      } else yaz(PO, 0);
      for (const g of [...govde, ...teker]) g.instanceMatrix.needsUpdate = true;
      if (toz) {
        const { yer, rs, faz, her } = toz;
        const a = yer.array as Float32Array;
        const r = rs.array as Float32Array;
        for (let i = 0; i < yer.count; i++) {
          const t = (((s.t / OMUR) * (0.85 + 0.3 * r[i * 4 + 1]!) + r[i * 4]!) % 1 + 1) % 1;
          if (t < faz[i]!) {
            const q = yerler[Math.floor(i / her)]!;
            const guc = q.var && q.hiz > 1.5 ? 1 : 0;
            const u = Math.random();
            const g = u < 0.5 ? -0.35 - 0.5 * Math.random() : AT_ON - 1.1 * Math.random();
            const yn = (Math.random() - 0.5) * 2.9;
            a[i * 3] = q.x + Math.sin(q.yon) * g + Math.cos(q.yon) * yn;
            a[i * 3 + 1] = guc && (q.hiz > 5 || Math.random() < 0.35) ? 0.12 : -50;
            a[i * 3 + 2] = q.z + Math.cos(q.yon) * g - Math.sin(q.yon) * yn;
          }
          faz[i] = t;
        }
        yer.needsUpdate = true;
      }
      cosku.value += ((v ? 0.8 : 0.42) - cosku.value) * Math.min(1, dt * 0.5);
    },
    birak() {
      for (const g of [...govde, ...teker]) g.dispose();
    },
  };
};
export default kur;
