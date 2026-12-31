// Porphyrios’un yarışı: sekiz dört atlı araba dört küme hâlinde pistte döner, tekerler döner, toz tekerin altından kalkar.
// 'porphyrios' anında yarış durur: Porphyrios iki takımın tribünleri önünde ağır ağır döner, öbür arabalar bekler.
import * as T from 'three';
import { bagla } from '../isik';
import { BONES, HAREKET, poz, yerinde } from '../pozlar';
import type { SahneOrnek } from '../sahne';
import type { V3 } from '../tipler';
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

/** Atların donu: her arabada dört ayrı ton (doruda açık kestaneden yağıza, kırda demir kırından beyaza). */
const DON: Record<string, V3[]> = {
  doru: [
    [1.15, 1.02, 0.9],
    [0.62, 0.58, 0.55],
    [1.5, 1.36, 1.12],
    [0.4, 0.4, 0.42],
  ],
  kir: [
    [1.06, 1.04, 1],
    [0.66, 0.66, 0.68],
    [0.9, 0.84, 0.76],
    [1.12, 1.12, 1.1],
  ],
};
/** Koşum takımının kemik ağırlığı atın gövdesiyle aynı kuraldan (scripts/sahneler/agirlik.mjs, dört ayaklı; sayılar iskelet.json). */
const AT_ISKELET = {
  doru: { H: 1.81, oz: 0.005, karin: 0.398, sirt: -0.055, on: 0.317, by: 0.638, bz: 0.327 },
  kir: { H: 1.78, oz: 0, karin: 0.4, sirt: -0.114, on: 0.224, by: 0.64, bz: 0.234 },
};
const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Baş, ön ve arka gövde kemiklerinin payı (y ve z atın yerel ekseninde, metre). */
function atAgirlik(py: number, pz: number, r: (typeof AT_ISKELET)['doru']): V3 {
  const y = py / r.H;
  const z = (pz - r.oz) / r.H;
  const on = yum(z, r.sirt - 0.16, r.sirt + 0.16);
  const bas = yum((z - r.bz) * 0.75 + (y - r.by) * 0.65, -0.1, 0.12) * yum(y, r.karin + 0.02, r.karin + 0.14) * yum(z, r.on - 0.1, r.on + 0.03);
  return [bas, (1 - bas) * on, (1 - bas) * (1 - on)];
}
function kosumBagla(g: T.BufferGeometry, r: (typeof AT_ISKELET)['doru']) {
  const p = g.getAttribute('position');
  const k = g.getAttribute('_kemik') as T.BufferAttribute;
  const w = g.getAttribute('_agirlik') as T.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    k.setXYZW(i, 2, 1, 0, 0);
    w.setXYZW(i, ...atAgirlik(p.getY(i), p.getZ(i), r), 0);
  }
  k.needsUpdate = w.needsUpdate = true;
}

/** Koşum modelindeki bağ yerleri, atın yerel ekseninde (modeller/hipodrom/at-kesit.json): sırttaki iki dizgin halkasının ortası ve karın kayışının iki yanı. Önce sağ (−x). Halkadan geme giden parça koşum modelindedir. */
const BAG: Record<'doru' | 'kir', { halka: V3[]; kolan: V3[] }> = {
  doru: { halka: [[-0.1579, 1.3401, 0.2157], [0.1587, 1.3395, 0.2158]], kolan: [[-0.246, 1.012, 0.244], [0.248, 1.012, 0.244]] },
  kir: { halka: [[-0.1564, 1.2991, 0.0298], [0.1598, 1.2992, 0.0298]], kolan: [[-0.259, 0.97, 0.058], [0.264, 0.97, 0.058]] },
};
/** Bir noktanın kemikleri (üç kemik, üç ağırlık); köşe gölgelendiricisiyle aynı hesap. */
type Bagli = { p: V3; k: V3; w: V3 };
const BOGUM = 9; // bir kayışın boyunca kesit sayısı
const KENAR = 5;

/** Dizginler ve dış atların çekme kayışı: her karede iki ucu da kemikli figürün o anki duruşundan okunur, arada hafif sarkar. */
class Kayislar {
  readonly mesh: T.Mesh;
  private yer: Float32Array;
  private dik: Float32Array;
  private a = new T.Vector3();
  private b = new T.Vector3();
  private o = new T.Vector3();
  private t = new T.Vector3();
  private y = new T.Vector3();
  private u = new T.Vector3();
  private i = 0;
  constructor(
    private n: number,
    s: SahneOrnek,
  ) {
    const g = new T.BufferGeometry();
    const K = n * BOGUM * KENAR;
    this.yer = new Float32Array(K * 3);
    this.dik = new Float32Array(K * 3);
    const I: number[] = [];
    for (let q = 0; q < n; q++)
      for (let i = 0; i < BOGUM - 1; i++)
        for (let j = 0; j < KENAR; j++) {
          const v = (q * BOGUM + i) * KENAR;
          const j2 = (j + 1) % KENAR;
          I.push(v + j, v + KENAR + j, v + j2, v + j2, v + KENAR + j, v + KENAR + j2);
        }
    g.setIndex(I);
    for (const [ad, d] of [
      ['position', this.yer],
      ['normal', this.dik],
    ] as const) {
      const at = new T.BufferAttribute(d, 3);
      at.setUsage(T.DynamicDrawUsage);
      g.setAttribute(ad, at);
    }
    this.mesh = new T.Mesh(g, bagla(new T.MeshStandardMaterial({ color: '#5a3322', roughness: 0.72 }), s.u, { ad: 'dizgin' }));
    this.mesh.name = 'dizgin';
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    s.kok.add(this.mesh);
  }
  basla() {
    this.i = 0;
  }
  /** a'dan b'ye kayış; `orta` verilirse eğri ona doğru çekilir, verilmezse kendi ağırlığıyla `sark` metre iner. */
  ekle(a: V3, b: V3, kalin: number, sark: number, orta?: V3) {
    if (this.i >= this.n) return;
    const { yer, dik, t, y, u } = this;
    this.a.set(...a);
    this.b.set(...b);
    if (orta) this.o.set(...orta);
    else this.o.addVectors(this.a, this.b).multiplyScalar(0.5).setY((a[1] + b[1]) / 2 - 2 * sark);
    let v = this.i++ * BOGUM * KENAR * 3;
    for (let i = 0; i < BOGUM; i++) {
      const q = i / (BOGUM - 1);
      const A = (1 - q) * (1 - q);
      const O = 2 * q * (1 - q);
      const B = q * q;
      t.copy(this.o).sub(this.a).multiplyScalar(1 - q).addScaledVector(this.b, q).addScaledVector(this.o, -q).normalize();
      y.set(-t.z, 0, t.x).normalize();
      u.crossVectors(y, t);
      const px = A * this.a.x + O * this.o.x + B * this.b.x;
      const py = A * this.a.y + O * this.o.y + B * this.b.y;
      const pz = A * this.a.z + O * this.o.z + B * this.b.z;
      for (let j = 0; j < KENAR; j++, v += 3) {
        const c = Math.cos((j * 2 * Math.PI) / KENAR);
        const n = Math.sin((j * 2 * Math.PI) / KENAR);
        yer[v] = px + kalin * (dik[v] = y.x * c + u.x * n);
        yer[v + 1] = py + kalin * (dik[v + 1] = y.y * c + u.y * n);
        yer[v + 2] = pz + kalin * (dik[v + 2] = y.z * c + u.z * n);
      }
    }
  }
  bitir() {
    const g = this.mesh.geometry;
    g.setDrawRange(0, this.i * (BOGUM - 1) * KENAR * 6);
    this.mesh.visible = this.i > 0;
    g.getAttribute('position').needsUpdate = g.getAttribute('normal').needsUpdate = true;
  }
  birak() {
    this.mesh.geometry.dispose();
    (this.mesh.material as T.Material).dispose();
  }
}

/** Tozun tabanı: levha yere girip düz çizgiyle kesilmesin. Bulut yayvanlaşır, biraz yükselir ve yere yaklaştıkça incelir. */
function tozYumusat(m: T.ShaderMaterial) {
  const d = (k: string, a: string, b: string) => {
    if (!k.includes(a)) throw new Error(`toz gölgelendiricisinde yok: ${a}`);
    return k.replace(a, b);
  };
  let v = d(m.vertexShader, 'varying vec3 vY;', 'varying vec3 vY;varying float vTaban;');
  v = d(v, 'vY=p;', 'p.y+=s*.2;vY=p;');
  v = d(v, 'v.xy+=k*s;', 'vec2 e=k*s*vec2(1.,.6);v.xy+=e;vTaban=(p.y+viewMatrix[1][0]*e.x+viewMatrix[1][1]*e.y-.03)/(.12+.42*s);');
  m.vertexShader = v;
  const f = d(m.fragmentShader, 'varying vec3 vY;', 'varying vec3 vY;varying float vTaban;');
  m.fragmentShader = d(f, 'if(a<.004)discard;', 'a*=smoothstep(0.,1.,vTaban);if(a<.004)discard;');
  m.needsUpdate = true;
}

/** Tribün dilimleri: her karede görünenler seçilir, uzaklığa göre yakın (~90 üçgen/kişi), orta (~40) ya da uzak (~19) düzeyde çizilir. */
class Tribun {
  private turler: { duzey: T.InstancedMesh[]; yer: T.Matrix4[]; orta: T.Vector3[]; imza: string }[] = [];
  private kure = new T.Sphere(new T.Vector3(), 9);
  private onk = new T.Frustum();
  private pm = new T.Matrix4();
  private kam = new T.Vector3();
  constructor(
    private kok: T.Scene,
    private carpan: number,
  ) {
    const G = new Map<string, T.InstancedMesh[]>();
    kok.traverse((o) => {
      const m = o as T.InstancedMesh;
      if (m.isInstancedMesh && m.name.includes('/taraftar-')) G.set(m.name, [...(G.get(m.name) ?? []), m]);
    });
    const M = new T.Matrix4();
    for (const L of G.values()) {
      const boy = (m: T.InstancedMesh) => m.geometry.index?.count ?? 0;
      L.sort((a, b) => boy(b) - boy(a));
      const yer: T.Matrix4[] = [];
      const orta: T.Vector3[] = [];
      for (const m of L) {
        m.visible = false;
        for (let i = 0; i < m.count; i++) {
          m.getMatrixAt(i, M);
          if (M.elements[13]! < -10) continue; // yalnız düzeyi pakete sokan yedek kopya
          yer.push(M.clone());
          orta.push(new T.Vector3(0, 6.5, 0).applyMatrix4(M).add(new T.Vector3(M.elements[8]!, 0, M.elements[10]!).normalize().multiplyScalar(-7)));
        }
      }
      const duzey = L.map((m) => {
        const im = new T.InstancedMesh(m.geometry, m.material, yer.length);
        im.name = m.name;
        im.count = 0;
        im.frustumCulled = false;
        im.receiveShadow = true;
        im.instanceMatrix.setUsage(T.DynamicDrawUsage);
        kok.add(im);
        return im;
      });
      this.turler.push({ duzey, yer, orta, imza: '' });
    }
    kok.onBeforeRender = (_r, _s, k) => {
      if ((k as T.PerspectiveCamera).isPerspectiveCamera) this.sec(k as T.PerspectiveCamera);
    };
  }
  private sec(k: T.PerspectiveCamera) {
    this.onk.setFromProjectionMatrix(this.pm.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse));
    this.kam.setFromMatrixPosition(k.matrixWorld);
    const b = Math.tan((k.fov * Math.PI) / 360) / 0.4 / this.carpan;
    for (const t of this.turler) {
      const n = t.duzey.length;
      let imza = '';
      for (let i = 0; i < t.yer.length; i++) {
        this.kure.center.copy(t.orta[i]!);
        const d = this.kure.center.distanceTo(this.kam) * b;
        imza += !this.onk.intersectsSphere(this.kure) ? '-' : Math.max(0, n - 3 + (d < 40 ? 0 : d < 96 ? 1 : 2));
      }
      if (imza === t.imza) continue;
      t.imza = imza;
      for (const m of t.duzey) m.count = 0;
      for (let i = 0; i < t.yer.length; i++) {
        if (imza[i] === '-') continue;
        const m = t.duzey[+imza[i]!]!;
        m.setMatrixAt(m.count++, t.yer[i]!);
      }
      for (const m of t.duzey) {
        m.visible = m.count > 0;
        m.instanceMatrix.needsUpdate = true;
      }
    }
  }
  birak() {
    this.kok.onBeforeRender = () => {};
    for (const t of this.turler) for (const m of t.duzey) m.dispose();
  }
}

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
  let tribun: Tribun | null = null;
  let zs = 0;
  let toz: { mesh: T.Mesh; yer: T.InstancedBufferAttribute; rs: T.InstancedBufferAttribute; faz: Float32Array; her: number } | null = null;
  const OMUR = 2.7;
  let kayis: Kayislar | null = null;
  // Kemikli figürün çizimde kullandığı duruş tablosu (kalabalik.ts), işlemcide okunur: kayışın ucu ele ve halkaya tam oturur
  type Kisi = SahneOrnek['kisi'] extends infer K | null ? (K extends { kisiler: (infer Q)[] } ? Q : never) : never;
  const tablo = new Map<number, Float32Array>();
  const tur = (q: Kisi) => s.kisi!['turler'][q.kaynak]!;
  const duruslar = (q: Kisi) => {
    let t = tablo.get(q.kaynak);
    if (!t) {
      t = Float32Array.from(tur(q).doku.image.data as unknown as Uint16Array, (h) => T.DataUtils.fromHalfFloat(h));
      tablo.set(q.kaynak, t);
    }
    return t;
  };
  const tek = (p: T.Vector3, k: number): Bagli => ({ p: [p.x, p.y, p.z], k: [k, 0, 0], w: [1, 0, 0] });
  const atta = (p: V3, r: (typeof AT_ISKELET)['doru']): Bagli => ({ p, k: [2, 1, 0], w: atAgirlik(p[1], p[2], r) });
  let el: [Bagli, Bagli] | null = null;
  const bag = {
    doru: { halka: BAG.doru.halka.map((p) => atta(p, AT_ISKELET.doru)), kolan: BAG.doru.kolan.map((p) => atta(p, AT_ISKELET.doru)) },
    kir: { halka: BAG.kir.halka.map((p) => atta(p, AT_ISKELET.kir)), kolan: BAG.kir.kolan.map((p) => atta(p, AT_ISKELET.kir)) },
  };
  /** Figüre bağlı noktanın dünyadaki yeri. */
  const nerede = (q: Kisi, b: Bagli, o: V3): V3 => {
    const T0 = duruslar(q);
    let x = 0;
    let y = 0;
    let z = 0;
    for (let c = 0; c < 2; c++) {
      const kl = c ? q.klip2 : q.klip;
      const kr = q.kar * q.kar * (3 - 2 * q.kar);
      const g = c ? 1 - kr : kr;
      if (g < 0.001) continue;
      const t = (s.t - kl[3]) * kl[2];
      const sat = kl[1] < 0 ? kl[0] - kl[1] * Math.min(1, Math.max(0, t)) : kl[0] + kl[1] * (t - Math.floor(t));
      const s0 = Math.floor(sat);
      for (let u = 0; u < 2; u++) {
        const f = u ? sat - s0 : 1 - (sat - s0);
        if (f < 0.001) continue;
        for (let i = 0; i < 3; i++) {
          const w = b.w[i]! * f * g;
          if (!w) continue;
          const m = ((s0 + u) * BONES + b.k[i]!) * 12;
          x += w * (T0[m]! * b.p[0] + T0[m + 1]! * b.p[1] + T0[m + 2]! * b.p[2] + T0[m + 3]!);
          y += w * (T0[m + 4]! * b.p[0] + T0[m + 5]! * b.p[1] + T0[m + 6]! * b.p[2] + T0[m + 7]!);
          z += w * (T0[m + 8]! * b.p[0] + T0[m + 9]! * b.p[1] + T0[m + 10]! * b.p[2] + T0[m + 11]!);
        }
      }
    }
    const c = Math.cos(q.r) * q.olcek;
    const n = Math.sin(q.r) * q.olcek;
    o[0] = q.x + c * x + n * z;
    o[1] = q.y + q.olcek * y;
    o[2] = q.z - n * x + c * z;
    return o;
  };
  const uA: V3 = [0, 0, 0];
  const uB: V3 = [0, 0, 0];
  const uO: V3 = [0, 0, 0];
  /** Arabanın yerel noktası (x sola, z öne) → dünya. */
  const arabada = (q: { x: number; z: number; yon: number }, x: number, y: number, z: number, o: V3): V3 => {
    const c = Math.cos(q.yon);
    const n = Math.sin(q.yon);
    o[0] = q.x + c * x + n * z;
    o[1] = y;
    o[2] = q.z - n * x + c * z;
    return o;
  };
  const kayisla = (i: number, grup: string, surucu: Kisi | undefined) => {
    const L = s.kisi?.gruplar.get(grup)?.kisiler;
    if (!kayis || !el || !L || !surucu?.gor) return;
    L.forEach((at, k) => {
      if (!at.gor) return;
      const B = bag[tur(at).kay.k.includes('doru') ? 'doru' : 'kir'];
      // Yarışta her el kendi yanındaki iki atı tutar; zafer turunda sağ el çelenkte, dizginlerin hepsi solda
      const e = i === PO ? el![1] : el![k < 2 ? 0 : 1];
      for (const y of [0, 1]) {
        nerede(surucu, e, uA);
        uA[1] += 0.012 * ((k % 2) * 2 + y - 1.5);
        kayis!.ekle(uA, nerede(at, B.halka[y]!, uB), 0.0085, 0.035);
      }
      if (k === 1 || k === 2) return;
      const yan = k ? 1 : -1;
      const q = yerler[i]!;
      kayis!.ekle(arabada(q, 0.33 * yan, 0.5, 0.27, uA), nerede(at, B.kolan[k ? 0 : 1]!, uB), 0.011, 0, arabada(q, 0.84 * yan, 0.6, 0.85, uO));
    });
  };
  /** Zafer turunda sağ kol çelengi kaldırırken sol kol dizginleri tutar: 'alkis' tablosunun sol koluna 'tut' duruşu yazılır (bu hareketi bu figürle yalnız Porphyrios yapar). */
  const solTutsun = (q: Kisi) => {
    const t = tur(q);
    const kl = t.klipler.get('alkis');
    if (!kl) return;
    const r = t.kay.rig;
    const n = HAREKET.alkis.n;
    const yeni = () => Array.from({ length: BONES }, () => new T.Matrix4());
    const P = yeni();
    const Q2 = yeni();
    const geri = new T.Matrix4().makeRotationY(((r.yon || 0) * Math.PI) / 180).premultiply(new T.Matrix4().makeScale(r.H, r.H, r.H)).premultiply(new T.Matrix4().makeTranslation(...r.o));
    const ileri = geri.clone().invert();
    const m = new T.Matrix4();
    const veri = t.doku.image.data as unknown as Uint16Array;
    for (let i = 0; i <= n; i++) {
      poz(r, 'alkis', (i % n) / n, P);
      poz(r, 'tut', (i % n) / n, Q2);
      const govdeye = P[1]!.clone().multiply(Q2[1]!.clone().invert());
      for (const b of [11, 12]) {
        const e = m.copy(geri).multiply(govdeye).multiply(Q2[b]!).multiply(ileri).elements;
        const o = ((kl.bas + i) * BONES + b) * 12;
        for (let k = 0; k < 3; k++) for (let c = 0; c < 4; c++) veri[o + k * 4 + c] = T.DataUtils.toHalfFloat(e[c * 4 + k]!);
      }
    }
    t.doku.needsUpdate = true;
  };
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
  const takim = (i: number, grup: string, surucu: Kisi | undefined, dt: number) => {
    const q = yerler[i]!;
    q.x = p1[0];
    q.z = p1[1];
    q.yon = Math.atan2(p2[0] - p1[0], p2[1] - p1[1]);
    const y = q.yon;
    // Dışarıdaki kulvarda yay uzar; atlar okun ucundan kopmasın diye uzaklık hep aynı
    p2[0] = p1[0] + Math.sin(y) * AT_ON;
    p2[1] = p1[1] + Math.cos(y) * AT_ON;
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
    kayisla(i, grup, surucu);
  };
  const mod = () => s.an === 'porphyrios';

  return {
    kur() {
      govde.push(...cogalt('araba', adet, [...RENK, '#5c9a5a']));
      teker.push(...cogalt('teker', adet * 2, null));
      s.kok.traverse((o) => {
        const m = o as T.InstancedMesh<T.BufferGeometry, T.MeshStandardMaterial>;
        if (!m.isInstancedMesh || !m.name.includes('/taraftar-')) return;
        bagla(m.material, s.u, { ad: 'seyirci', tepe: COSKU, parca: SOLUK, birim: { uCosku: cosku } });
        m.material.color.setScalar(0.86);
      });
      const po = s.kisi?.gruplar.get('porphyrios')?.kisiler[0];
      if (po) {
        solTutsun(po);
        const r = tur(po).kay.rig;
        const [sag, sol] = r.kol ?? [0, 0];
        if (sag && sol) el = [tek(yerinde(r, sag.el), 10), tek(yerinde(r, sol.el), 12)];
      }
      kayis = new Kayislar(adet * 10, s);
      tribun = new Tribun(s.kok, { hafif: 0.55, dengeli: 0.8, yuksek: 1 }[s.seviye]);
      // Koşum parçaları: aynı takımın ağları kişi özniteliklerini paylaşır; doruda gem daha öndedir
      const kosum = new Map<unknown, T.BufferGeometry[]>();
      s.kisi?.kok.traverse((o) => {
        const m = o as T.InstancedMesh<T.BufferGeometry, T.MeshStandardMaterial>;
        if (!m.isInstancedMesh || !m.material.name?.startsWith('kosum') || !m.geometry.getAttribute('_kemik')) return;
        const k = m.geometry.getAttribute('aKlip');
        kosum.set(k, [...(kosum.get(k) ?? []), m.geometry]);
      });
      kosum.forEach((L) => {
        const on = Math.max(...L.map((g) => (g.computeBoundingBox(), g.boundingBox!.max.z)));
        for (const g of L) kosumBagla(g, on > 1.145 ? AT_ISKELET.doru : AT_ISKELET.kir);
      });
      // Doru atın dokusu parlak kızıldır ve ten rengi sayılıp don farkını yutar: koyulaşınca hem kestane görünür hem ton işler
      s.kisi?.kok.traverse((o) => {
        const m = o as T.InstancedMesh<T.BufferGeometry, T.MeshStandardMaterial>;
        if (!m.isInstancedMesh || !m.geometry.getAttribute('_kemik') || m.material.name?.startsWith('kosum')) return;
        m.geometry.computeBoundingBox();
        const k = m.geometry.boundingBox!;
        if (k.max.z - k.min.z > 2.3 && k.max.y > 1.6 && k.max.y < 2) m.material.color.setRGB(0.4, 0.4, 0.4);
      });
      s.kisi?.gruplar.forEach((g, ad) => {
        if (!/^(at\d|zafer-at)/.test(ad)) return;
        const D = DON[String(g.g.kim[0]).includes('doru') ? 'doru' : 'kir']!;
        const kay = ad === 'zafer-at' ? 0 : +ad.slice(2);
        g.kisiler.forEach((q, i) => (q.ton = ad === 'zafer-at' ? [1.05, 1.04, 1.02] : D[(i + kay) % 4]!));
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
        tozYumusat(mesh.material as T.ShaderMaterial);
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
      kayis?.basla();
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
      kayis?.bitir();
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
      tribun?.birak();
      kayis?.birak();
    },
  };
};
export default kur;
