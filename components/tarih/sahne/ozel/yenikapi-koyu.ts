// Yenikapı köyü: kildeki ayak izlerinin ince kabartması (parmaklar, çamur kenarı), ıslak kil ve izlere dolan su; izlerin boyunca yürüyen yetişkinle çocuk.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import { bagla } from '../isik';

/** Tarifteki IZLER ile aynı liste: [x, z, yön (0 = güney), boy, dış yan, derinlik]. `node -e "import('./sahneler/yenikapi-koyu.mjs')…"` ile alınır. */
const IZ: [number, number, number, number, number, number][] = [
  [-0.317, -2.013, -5.78, 0.262, -1, 0.037],
  [-0.13, -1.443, 8.903, 0.262, 1, 0.035],
  [-0.274, -0.902, -6.358, 0.262, -1, 0.033],
  [-0.108, -0.356, 5.98, 0.262, 1, 0.031],
  [-0.276, 0.221, -6.843, 0.262, -1, 0.035],
  [-0.094, 0.77, 4.342, 0.262, 1, 0.033],
  [-0.239, 1.344, -7.641, 0.262, -1, 0.031],
  [-0.065, 1.904, 10.068, 0.262, 1, 0.031],
  [0.176, -1.932, -9.718, 0.174, -1, 0.025],
  [0.296, -1.554, 5.994, 0.174, 1, 0.024],
  [0.158, -1.19, -5.713, 0.174, -1, 0.023],
  [0.289, -0.832, 6.651, 0.174, 1, 0.022],
  [0.151, -0.454, -4.227, 0.174, -1, 0.022],
  [0.257, -0.073, 3.024, 0.174, 1, 0.023],
  [0.152, 0.259, -8.383, 0.174, -1, 0.025],
  [0.248, 0.67, 5.744, 0.174, 1, 0.024],
  [0.129, 1.001, -11.237, 0.174, -1, 0.022],
  [0.249, 1.409, 2.005, 0.174, 1, 0.027],
  [0.127, 1.741, -7.781, 0.174, -1, 0.023],
  [-0.765, -1.886, -4.35, 0.286, -1, 0.015],
  [-0.53, -1.235, 9.894, 0.286, 1, 0.015],
  [-0.685, -0.586, -6.441, 0.286, -1, 0.015],
  [-0.462, 0.081, 12.35, 0.286, 1, 0.018],
  [-0.613, 0.734, -5.706, 0.286, -1, 0.017],
  [-0.384, 1.391, 10.32, 0.286, 1, 0.015],
  [0.693, -1.777, -37.227, 0.243, -1, 0.016],
  [0.579, -1.19, -24.381, 0.243, 1, 0.02],
  [0.143, -0.724, -32.855, 0.243, -1, 0.017],
  [0.014, -0.108, -20.77, 0.243, 1, 0.019],
  [-0.421, 0.326, -33.113, 0.243, -1, 0.02],
  [-0.563, 0.955, -22.216, 0.243, 1, 0.019],
  [0.667, 1.987, 176.758, 0.162, -1, 0.018],
  [0.527, 1.664, 194.761, 0.162, 1, 0.017],
  [0.604, 1.261, 181.239, 0.162, -1, 0.019],
  [0.463, 0.924, 192.723, 0.162, 1, 0.017],
  [0.528, 0.546, 181.042, 0.162, -1, 0.019],
  [0.39, 0.224, 195.348, 0.162, 1, 0.016],
  [0.459, -0.146, 178.761, 0.162, -1, 0.02],
  [-0.52, 0.42, 60, 0.21, 1, 0.02],
  [0.52, -0.62, -100, 0.225, -1, 0.02],
  [-0.74, 1.35, 130, 0.185, 1, 0.018],
];
const X0 = -1;
const Z0 = -2.35;
const EN = 2;
const BOY = 4.7;
const W = 640;
const H = 1504;

const yumusak = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Yalın ayak tabanı (u: topuktan parmağa 0..1, v: dış yana doğru, boy cinsinden) → 0..1 derinlik. */
const PARMAK = [
  [0.925, -0.09, 0.056],
  [0.955, -0.022, 0.036],
  [0.93, 0.036, 0.033],
  [0.893, 0.086, 0.031],
  [0.845, 0.128, 0.03],
] as const;
function taban(u: number, v: number, ayakkabi: boolean) {
  const e = (cu: number, cv: number, ru: number, rv: number) => 1 - yumusak(Math.hypot((u - cu) / ru, (v - cv) / rv), 0.72, 1.12);
  let d = Math.max(e(0.14, 0, 0.145, 0.118), 0.62 * e(0.42, 0.035, 0.26, 0.078), 0.96 * e(0.69, 0.005, 0.155, 0.182));
  if (ayakkabi) return Math.max(d, 0.85 * e(0.45, 0.01, 0.34, 0.1), 0.9 * e(0.8, 0, 0.2, 0.14));
  for (const [a, b, r] of PARMAK) d = Math.max(d, 0.9 * e(a, b, r, r));
  return d;
}

export default function yenikapi(s: SahneOrnek) {
  const at: (() => void)[] = [];
  /** 3 mm'lik kabartma dokusu: RG eğim, B çukurdaki gölge, A ıslaklık. */
  const kabartma = function* (): Generator<void, T.DataTexture> {
    const h = new Float32Array(W * H);
    const g = new Uint8Array(4096);
    let q = 7;
    for (let i = 0; i < 4096; i++) g[i] = (q = (Math.imul(q, 1103515245) + 12345) & 0x7fffffff) >>> 16;
    const n = (x: number, y: number) => {
      const i = Math.floor(x);
      const j = Math.floor(y);
      const a = x - i;
      const b = y - j;
      const o = (k: number, l: number) => g[(k * 57 + l * 131) & 4095]!;
      return ((o(i, j) * (1 - a) + o(i + 1, j) * a) * (1 - b) + (o(i, j + 1) * (1 - a) + o(i + 1, j + 1) * a) * b) / 255 - 0.5;
    };
    for (let j = 0; j < H; j++) {
      if (j % 48 === 47) yield;
      for (let i = 0; i < W; i++) h[j * W + i] = 0.0032 * n(i / 13, j / 13) + 0.0016 * n(i / 5 + 40, j / 5) + 0.0009 * (g[(i * 7 + j * 613) & 4095]! / 255 - 0.5);
    }
    const iz = new Float32Array(W * H);
    for (const [x, z, y, L, yan, der] of IZ) {
      const a = (y * Math.PI) / 180;
      const sn = Math.sin(a);
      const cs = Math.cos(a);
      const R = L * 0.75;
      const i0 = Math.max(0, Math.floor(((x - R - X0) / EN) * W));
      const i1 = Math.min(W - 1, Math.ceil(((x + R - X0) / EN) * W));
      const j0 = Math.max(0, Math.floor(((z - R - Z0) / BOY) * H));
      const j1 = Math.min(H - 1, Math.ceil(((z + R - Z0) / BOY) * H));
      yield;
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const dx = X0 + ((i + 0.5) / W) * EN - x;
          const dz = Z0 + ((j + 0.5) / H) * BOY - z;
          const u = (dx * sn + dz * cs) / L + 0.5;
          const v = ((dx * cs - dz * sn) * yan) / L;
          const d = taban(u, v, L > 0.28);
          const kenar = taban((u - 0.5) * 0.86 + 0.5, v * 0.78, true) - taban(u, v, true);
          const o = j * W + i;
          if (d > 0.02) iz[o] = Math.max(iz[o]!, d * der);
          h[o]! += Math.max(0, kenar) * der * 0.34;
        }
    }
    const veri = new Uint8Array(W * H * 4);
    const px = (2 * EN) / W;
    const pz = (2 * BOY) / H;
    const al = (i: number, j: number) => {
      const o = Math.min(H - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, i));
      return h[o]! - iz[o]!;
    };
    for (let j = 0; j < H; j++) {
      if (j % 48 === 47) yield;
      for (let i = 0; i < W; i++) {
        const o = j * W + i;
        const ic = Math.min(1, iz[o]! / 0.02);
        veri[4 * o] = Math.min(255, Math.max(0, 127.5 - ((al(i + 1, j) - al(i - 1, j)) / px) * 100));
        veri[4 * o + 1] = Math.min(255, Math.max(0, 127.5 - ((al(i, j + 1) - al(i, j - 1)) / pz) * 100));
        veri[4 * o + 2] = 255 * (1 - 0.5 * ic);
        veri[4 * o + 3] = 255 * ic;
      }
    }
    const t = new T.DataTexture(veri, W, H, T.RGBAFormat);
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
    at.push(() => t.dispose());
    return t;
  };
  /** Zemin malzemesine ıslak kili ekler (motorun kendi gölgelendiricisi durur, üstüne işlenir). */
  const kil = (m: T.MeshStandardMaterial, doku: T.Texture) => {
    const eski = m.onBeforeCompile;
    const ad = m.customProgramCacheKey();
    m.customProgramCacheKey = () => ad + '|islak-kil';
    m.onBeforeCompile = (sh, r) => {
      eski.call(m, sh, r);
      sh.uniforms.uIz = { value: doku };
      sh.fragmentShader = ('uniform sampler2D uIz;float gIslak;\n' + sh.fragmentShader)
        .replace(
          'gZemN=normalize(nn/max(t,1e-4)+vec3(0.,0.,.001));}',
          `gZemN=normalize(nn/max(t,1e-4)+vec3(0.,0.,.001));
  float kilP=smoothstep(.25,.75,a.z);{vec2 w=vDunya.xz;float g=.5+.25*sin(w.x*1.9+1.7*sin(w.y*.83))+.25*sin(w.y*2.3+1.3*sin(w.x*1.21+.6));gIslak=kilP*(1.-smoothstep(.03,.12+.42*g,vDunya.y));}
  gZemN=normalize(gZemN*vec3(vec2(mix(1.,.4,gIslak)),1.));
  vec2 iq=(vDunya.xz-vec2(${X0.toFixed(2)},${Z0.toFixed(2)}))/vec2(${EN.toFixed(2)},${BOY.toFixed(2)});vec2 ik=min(iq,1.-iq);
  if(ik.x>0.&&ik.y>0.){float k=smoothstep(0.,.05,ik.x)*smoothstep(0.,.03,ik.y);vec4 iz=texture2D(uIz,iq);gZemN=normalize(gZemN*vec3(.55,.55,1.)+vec3((iz.rg*2.-1.)*1.275*.8*k,0.));diffuseColor.rgb*=mix(1.,iz.b,k);gIslak=max(gIslak,iz.a*k*.9);}
  diffuseColor.rgb*=mix(vec3(1.),vec3(.88,.88,.72),a.x)*mix(vec3(1.),vec3(.66,.90,.52),a.y)*mix(vec3(1.),vec3(.78,1.08,.62),a.w)*mix(vec3(1.),vec3(.56,.57,.51),kilP)*mix(vec3(1.),vec3(.62,.60,.58),gIslak);}`,
        )
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.27,gIslak);');
    };
    m.needsUpdate = true;
  };
  /** İzlere dolan dere suyu: her çukurda küçük, durgun bir ayna. */
  const su = () => {
    const P: number[] = [];
    const I: number[] = [];
    const C: number[] = [];
    const K = 14;
    const HALKA = [
      [0.62, 1],
      [1, 0],
    ] as const;
    for (const [x, z, y, L, yan, der] of IZ) {
      if (der < 0.0185) continue;
      const a = (y * Math.PI) / 180;
      const sn = Math.sin(a);
      const cs = Math.cos(a);
      const yer = (u: number, v: number): [number, number] => [x + sn * u * L + cs * v * yan * L, z + cs * u * L - sn * v * yan * L];
      for (const [cu, ru, rv] of [
        [-0.36, 0.17, 0.14],
        [0.2, 0.22, 0.2],
      ] as const) {
        const [mx, mz] = yer(cu, 0);
        const kot = s.zeminY(mx, mz) + der * 0.3;
        const b = P.length / 3;
        P.push(mx, kot, mz);
        C.push(1, 1, 1, 1);
        for (const [h, sayd] of HALKA)
          for (let i = 0; i < K; i++) {
            const q = (i / K) * Math.PI * 2;
            const [px, pz] = yer(cu + Math.cos(q) * ru * h, Math.sin(q) * rv * h);
            P.push(px, kot, pz);
            C.push(1, 1, 1, sayd);
          }
        for (let i = 0; i < K; i++) {
          const j = (i + 1) % K;
          I.push(b, b + 1 + j, b + 1 + i, b + 1 + i, b + 1 + j, b + 1 + K + j, b + 1 + i, b + 1 + K + j, b + 1 + K + i);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 4));
    g.setIndex(I);
    const m = bagla(new T.MeshStandardMaterial({ color: '#241d15', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.86, vertexColors: true, side: T.DoubleSide, depthWrite: false }), s.u);
    const o = new T.Mesh(g, m);
    o.renderOrder = 2;
    s.kok.add(o);
    at.push(
      () => g.dispose(),
      () => m.dispose(),
    );
  };
  const ordek = s.kisi?.gruplar.get('ordek');
  const ev = ordek?.kisiler.map((k) => [k.x, k.z, k.hr] as const);
  return {
    *kur() {
      const gor = new Set<T.MeshStandardMaterial>();
      s.kok.traverse((o) => {
        const m = o as T.Mesh;
        if (m.isMesh && m.geometry.attributes.agirlik && !Array.isArray(m.material)) gor.add(m.material as T.MeshStandardMaterial);
      });
      if (gor.size) {
        const doku = yield* kabartma();
        gor.forEach((m) => kil(m, doku));
      }
      yield;
      su();
    },
    /** İzler anı açılınca yetişkinle çocuk izlerin başından yürümeye başlar. */
    an(an: string) {
      if (an !== 'ayak-izleri') return;
      for (const [ad, bas] of [
        ['yetiskin', 2.7],
        ['cocuk', 3.0],
      ] as const)
        for (const k of s.kisi?.gruplar.get(ad)?.kisiler ?? []) k.s = bas;
    },
    /** Ördekler durgun suda ağır ağır dolanır. */
    kare(_dt: number, t: number) {
      if (!ordek || !ev) return;
      for (let i = 0; i < ordek.kisiler.length; i++) {
        const k = ordek.kisiler[i]!;
        const e = ev[i]!;
        const f = t * 0.11 + i * 1.9;
        k.x = e[0] + Math.sin(f) * 0.55;
        k.z = e[1] + Math.sin(f * 0.73 + i) * 1.3;
        k.hr = Math.atan2(Math.cos(f) * 0.55, Math.cos(f * 0.73 + i) * 0.95);
      }
    },
    birak() {
      for (const f of at) f();
    },
  };
}
