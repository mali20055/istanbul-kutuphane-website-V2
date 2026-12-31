// Nika Ayaklanması: locadaki Justinianus çekilir; Belisarius’un askerleri tribünden, Mundus’unkiler Nekra kapısından piste iner,
// kalkan hattı kurulur ve kalabalığı geri iter. Hat bir süre taşlanır, sonra çekilir ve kalabalık locanın önüne döner. Öldürme gösterilmez.
import * as T from 'three';
import type { OzelKur } from './index';
import type { Yap } from '../tipler';
import type { Kalabalik } from '../kalabalik';
import { Tribun } from './tribun';

type Kisi = Kalabalik['kisiler'][number];

/** Olayların saniyesi (anın başından) */
const CEKIL = 8; // Justinianus locadan çekilir
const INIS = 8.4; // Belisarius’un ilk sırası revaktan çıkar
const KAPI = 9.2; // Mundus’un ilk sırası kapıdan çıkar
const ILERI = 21; // hat yürümeye başlar
const DUR = 39; // hat durur
const DON = 56; // askerler geri çekilir
const GERI = 62; // kalabalık locanın önüne döner
const GELIS = 94; // Justinianus yeniden locada
const TUR = 102;

const KZ = -12.4; // loca ekseni
const MER = 12; // basamağın z’si
const NEK = 33; // Nekra kapısının z’si
const PX = -38.8; // podyum yüzü
const KAM: readonly [number, number] = [-17.4, -46.8]; // belgesel kamerasının yeri: kaçanlar çevresinden dolaşır
const Z0 = 3; // hattın kurulduğu yer
const YOLU = 29; // hattın ilerlediği uzaklık
const BAGIRIS = 0.5; // tribünlerin locaya bağırırkenki coşkusu

const rast = (tohum: number) => {
  let a = tohum;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
};
/** Hattın o andaki ilerlemesi (m). */
const ilerleme = (t: number) => {
  const u = Math.min(1, Math.max(0, (t - ILERI) / (DUR - ILERI)));
  return YOLU * (u < 0.08 ? (u * u) / 0.16 : u > 0.92 ? 1 - ((1 - u) * (1 - u)) / 0.16 - 0.08 : u - 0.04) * (1 / 0.92);
};
const egri = (x: number) => ((x + 20) / 16) ** 2 * 1.6;

/** Bir kişinin izlediği yol: [x, z, y] noktaları. */
interface Yolcu {
  q: Kisi;
  yol: number[][];
  i: number;
  hiz: number;
  gider: boolean;
}
interface Asker extends Yolcu {
  bas: number;
  x: number;
  sira: number;
  giris: number[][];
  cikis: number[][];
  hal: 0 | 1 | 2 | 3; // bekler, girer, hatta, çıkar
  yurur: boolean;
  /** Hatta girmeyip kapıyı tutanların sabit yeri */
  nobet: number | null;
}
interface Halk extends Yolcu {
  ev: [number, number, number];
  kac: number[][] | null;
  don: number[][] | null;
  kacT: number;
  donT: number;
  bakT: number;
  hal: 0 | 1 | 2 | 3; // locaya bağırır, kaçar, askere döner, geri gelir
  bagir: Yap;
  karsi: Yap;
}

const kur: OzelKur = (s) => {
  const K = s.kisi;
  const r = rast(532);
  const G = (ad: string) => K?.gruplar.get(ad)?.kisiler ?? [];
  const yap = (q: Kisi, y: Yap, gecis = 0.35, gecikme = 0) => K?.hareket(q, y, gecis, gecikme);
  const halk: Halk[] = [];
  const asker: Asker[] = [];
  const tas = s.hava?.bul('tas') ?? [];
  const toz = s.hava?.bul('ayak-tozu') ?? [];
  let t0 = 0;
  let once = -1;
  let tribun: Tribun | null = null;

  // Alev levhasının alt kenarında pow() eksi değer alıp ince parlak çizgi bırakıyor: bu sahnenin alevlerinde dikey ölçüyü kıstır
  for (const o of s.hava?.ogeler ?? []) {
    const m = (o.kok as T.Mesh).material as T.ShaderMaterial | undefined;
    if (m?.uniforms?.isi && m.uniforms.kat) {
      m.fragmentShader = m.fragmentShader.replace('float y=q.y*.5+.5;', 'float y=clamp(q.y*.5+.5,.004,1.);');
      m.needsUpdate = true;
    }
  }

  // ---- kıvılcımlar: pistin üstünde savrulan korlar ve kilisenin üstünde kalkan büyük korlar
  const N = 380;
  const g = new T.BufferGeometry();
  const P = new Float32Array(N * 3);
  const A = new Float32Array(N * 3);
  const B = new Float32Array(N * 3);
  const V = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const uzak = i % 5 < 3;
    P.set([r(), r(), r()], i * 3);
    A.set(uzak ? [-140, 34, 200] : [-44, 0.3, -84], i * 3);
    B.set(uzak ? [96, 60, 70] : [42, 9, 92], i * 3);
    V.set(uzak ? [-0.035, 0.05, -0.03, 0.34] : [-0.05, 0.035 + r() * 0.03, -0.018, 0.016 + r() * 0.014], i * 4);
  }
  g.setAttribute('position', new T.BufferAttribute(P, 3));
  g.setAttribute('k0', new T.BufferAttribute(A, 3));
  g.setAttribute('k1', new T.BufferAttribute(B, 3));
  g.setAttribute('hz', new T.BufferAttribute(V, 4));
  const kor = new T.ShaderMaterial({
    uniforms: { uZaman: s.u.uZaman! },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 k0,k1;attribute vec4 hz;uniform float uZaman;varying float a;
void main(){vec3 s=position;vec3 q=fract(s+hz.xyz*uZaman*(.6+.8*s.y)+vec3(sin(uZaman*1.3+s.y*40.),0.,cos(uZaman*1.1+s.x*40.))*.006);vec3 p=k0+k1*q;vec4 v=viewMatrix*vec4(p,1.);
 float f=.5+.5*sin(uZaman*(5.+6.*s.z)+s.x*60.);a=(.35+.65*f)*smoothstep(0.,.08,q.y)*(1.-smoothstep(.55,1.,q.y))*smoothstep(.6,2.2,-v.z);gl_PointSize=clamp(hz.w*1500./max(.4,-v.z),1.4,7.);gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.3,.34,.04)*a*(1.-smoothstep(.15,1.,d)),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  const korlar = new T.Points(g, kor);
  korlar.frustumCulled = false;
  korlar.renderOrder = 12;
  s.kok.add(korlar);

  // ---- yolda ilerleme: hedefe varınca true
  const adim = (o: Yolcu, dt: number) => {
    let kalan = o.hiz * dt;
    const { q } = o;
    while (kalan > 0) {
      const n = o.yol[o.i];
      if (!n) return true;
      const dx = n[0]! - q.x;
      const dz = n[1]! - q.z;
      const L = Math.hypot(dx, dz);
      if (L <= kalan) {
        q.x = n[0]!;
        q.z = n[1]!;
        q.y = n[2]!;
        kalan -= L;
        o.i++;
        continue;
      }
      q.hr = Math.atan2(dx, dz);
      q.x += (dx / L) * kalan;
      q.z += (dz / L) * kalan;
      q.y += ((n[2]! - q.y) * kalan) / L;
      return false;
    }
    return !o.yol[o.i];
  };
  const yolla = (o: Yolcu, yol: number[][], hiz: number, y: Yap, gecikme = 0) => {
    o.yol = yol;
    o.i = 0;
    o.hiz = hiz;
    o.gider = true;
    o.q.hiz = hiz;
    yap(o.q, y, 0.3, gecikme);
  };

  // ---- gölge: yakın ve orta düzeydeki kişinin gölgesini uzak düzeyin sade gövdesi düşürür (yüzlerce kişide üçgenin yarısı gölgeye gidiyordu)
  type Cizim = { mesh: T.InstancedMesh[]; klip: T.InstancedBufferAttribute; klip2: T.InstancedBufferAttribute; renk: T.InstancedBufferAttribute; mat: T.InstancedBufferAttribute; n: number };
  const golge: { im: T.InstancedMesh; c: Cizim }[] = [];
  const golgeMat = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const golgeKur = () => {
    const turler = (K as unknown as { turler?: { ciz: Cizim[]; aks: Map<string, Cizim> }[] })?.turler ?? [];
    for (const { ciz, aks } of turler) {
      for (const [ad, z] of aks) if (!ad.startsWith('kalkan')) z.mesh.forEach((m) => (m.castShadow = false));
      const uzak = ciz[2];
      if (!uzak) continue;
      for (const c of [ciz[0]!, ciz[1]!]) {
        if (!c.mesh.some((m) => m.castShadow)) continue;
        c.mesh.forEach((m) => (m.castShadow = false));
        for (const u of uzak.mesh) {
          const geo = new T.BufferGeometry();
          for (const [k, a] of Object.entries(u.geometry.attributes)) geo.setAttribute(k, a);
          geo.setIndex(u.geometry.index);
          geo.setAttribute('aKlip', c.klip);
          geo.setAttribute('aKlip2', c.klip2);
          geo.setAttribute('aRenk', c.renk);
          const im = new T.InstancedMesh(geo, golgeMat, c.mat.count);
          im.instanceMatrix = c.mat;
          im.customDepthMaterial = u.customDepthMaterial;
          im.castShadow = true;
          im.frustumCulled = false;
          im.count = 0;
          K!.kok.add(im);
          golge.push({ im, c });
        }
      }
    }
  };

  const askerleriKur = () => {
    /** Tribünde sıraların üstünden, sonra basamaktan inen yol */
    const inis = (dz: number): number[][] => [
      [PX - 15.6, MER + dz, 10.5],
      [PX - 14.2, MER + dz, 10.1],
      [PX - 1.0, MER + dz, 2.6],
      [PX + 0.5, MER + dz, 2.52],
      [PX + 4.75, MER + dz * 1.05, 0.02],
    ];
    const kapi = (dz: number): number[][] => [
      [PX + 1.6, NEK + dz, 0.02],
      [PX + 4.5 + r() * 1.5, NEK - 2 + dz * 1.8, 0.02],
    ];
    const ekle = (q: Kisi, i: number, bas: number, x: number, sira: number, giris: number[][], nobet: number | null = null) => {
      const cikis = [...giris].reverse().map((n) => [...n]);
      cikis.push([q.x, q.z, q.y]);
      asker.push({ q, yol: [], i: 0, hiz: 3.4, gider: false, bas, x: x + (r() - 0.5) * 0.14, sira, giris, cikis, hal: 0, yurur: false, nobet });
    };
    G('belisarius').forEach((q, i) => ekle(q, i, INIS + Math.floor(i / 6) * 0.62 + r() * 0.16, -17.2 - (i % 16) * 1.2, i < 16 ? 0 : 1, inis(((i % 6) - 2.5) * 0.9)));
    G('belisarius-arka').forEach((q, i) => ekle(q, i, INIS + 4.5 + Math.floor(i / 6) * 0.62 + r() * 0.16, i < 7 ? -17.8 - i * 2.4 : -31.6 + (i % 2) * 1.4, 2, inis(((i % 6) - 2.5) * 0.9), i < 7 ? null : 5.6 + (i - 7) * 2.9));
    G('mundus').forEach((q, i) => ekle(q, i, KAPI + Math.floor(i / 3) * 0.55 + r() * 0.14, -4.9 - (i % 9) * 1.28, i < 9 ? 0 : 1, kapi(((i % 3) - 1) * 0.85)));
    G('mundus-arka').forEach((q, i) => ekle(q, i, KAPI + 4.5 + Math.floor(i / 3) * 0.55 + r() * 0.14, i < 5 ? -5.4 - i * 2.4 : -33.6 + (i % 2) * 1.2, 2, kapi(((i % 3) - 1) * 0.85), i < 5 ? null : 29 + (i - 5) * 3.6));
  };

  const halkiKur = () => {
    const L: Kisi[] = [];
    for (let i = 0; i < 6; i++) L.push(...G(`halk-${i}`));
    const son = Z0 - YOLU - 4.5; // hattın önünde boş kalan şerit
    // Yer değiştirmeyenlerin yerleri dolu; kaçanlar boşluk bulur
    const dolu: [number, number][] = L.filter((q) => q.z <= son).map((q) => [q.x, q.z]);
    const bosYer = (z0: number, z1: number, d: number): [number, number] | null => {
      for (let k = 0; k < 160; k++) {
        const x = -36 + r() * 31.4;
        const z = z0 + r() * (z1 - z0);
        if (Math.hypot(x - KAM[0], z - KAM[1]) < 5.2 || (x < -29.5 && Math.abs(z + 31.5) < 4)) continue;
        if (z > KAM[1] && Math.abs(Math.atan2(x - KAM[0], z - KAM[1]) + 0.45) < 0.4 && Math.hypot(x - KAM[0], z - KAM[1]) < 6.5) continue; // kameranın hemen önü
        if (dolu.some((p) => Math.hypot(p[0] - x, p[1] - z) < d)) continue;
        dolu.push([x, z]);
        return [x, z];
      }
      return null;
    };
    for (const q of L) {
      const o: Halk = { q, yol: [], i: 0, hiz: 3, gider: false, ev: [q.x, q.z, q.hr], kac: null, don: null, kacT: 0, donT: 0, bakT: 15 + r() * 6, hal: 0, bagir: r() < 0.62 ? 'alkis' : r() < 0.62 ? 'dovus' : 'dur', karsi: r() < 0.5 ? 'dovus' : r() < 0.7 ? 'alkis' : 'dur' };
      if (q.z > son) {
        const yer = (r() < 0.4 ? bosYer(-45, -31, 0.92) : null) ?? bosYer(-84, -55, 0.85) ?? [-20 + r() * 10, -74];
        const W: number[][] = [];
        if (yer[1] < KAM[1]) {
          // Kameranın yanından geçer: spina ya da podyum tarafından
          let x = q.x + (yer[0] - q.x) * Math.min(1, (q.z + 46) / (q.z - yer[1] || 1));
          if (Math.abs(x - KAM[0]) < 3.6) x = KAM[0] + (x < KAM[0] ? -1 : 1) * (3.6 + r() * 4);
          W.push([x, -38, 0.02], [x, -52, 0.02]);
        }
        o.kac = [...W, [yer[0], yer[1], 0.02]];
        o.don = [...[...W].reverse(), [q.x, q.z, 0.02]];
        const da = Math.min(Math.hypot(q.x + 33, q.z - MER), Math.hypot(q.x + 34, q.z - NEK) + 3);
        o.kacT = q.z > -3 ? INIS + 2 + da / 5.5 + r() * 0.9 : ILERI + 1 + Math.max(0, Z0 - 6.5 - q.z) / 1.6 - r() * 1.8;
        o.donT = GERI + (40 - q.z) * 0.03 + r() * 3;
      } else o.donT = GERI + r() * 4;
      // Flama kameranın dibinde kadrajı kapatan düz bir levhaya dönüyor: yakın duracak kişi eli boş bağırır
      const varis = o.kac?.at(-1) ?? o.ev;
      if (q.aks?.startsWith('flama') && Math.min(Math.hypot(q.x - KAM[0], q.z - KAM[1]), Math.hypot(varis[0]! - KAM[0], varis[1]! - KAM[1])) < 9) q.aks = null;
      halk.push(o);
    }
  };

  /** Askerin hattaki yeri */
  const hatZ = (a: Asker, il: number) => a.nobet ?? Z0 - il + egri(a.x) + a.sira * 1.3;

  const basla = () => {
    t0 = s.t;
    once = -1;
    for (const a of asker) {
      a.hal = 0;
      a.gider = false;
      a.yurur = false;
      a.q.gor = false;
      const n = a.cikis.at(-1)!;
      a.q.x = n[0]!;
      a.q.z = n[1]!;
      a.q.y = n[2]!;
    }
    for (const o of halk) {
      o.hal = 0;
      o.gider = false;
      if (o.kacT > 500) o.kacT -= 1000;
      if (o.bakT > 500) o.bakT -= 1000;
      o.q.x = o.ev[0];
      o.q.z = o.ev[1];
      o.q.hr = o.ev[2];
      yap(o.q, o.bagir, 0.2, r() * 0.8);
    }
    locaKur();
    tas.forEach((h) => h.guc(0));
    toz.forEach((h) => h.guc(0));
  };

  // ---- loca: Justinianus ve maiyeti
  const loca = [...G('justinianus'), ...G('saray')].map((q, i) => ({ q, yol: [] as number[][], i: 0, hiz: 1.15, gider: false, ev: [q.x, q.z, q.hr, q.y] as const, ilk: i === 0 }));
  const KAPIX = -46.2;
  const locaKur = () => {
    for (const o of loca) {
      o.gider = false;
      o.q.gor = true;
      o.q.x = o.ev[0];
      o.q.z = o.ev[1];
      o.q.hr = o.ev[2];
      o.q.y = o.ev[3];
      yap(o.q, o.ilk ? 'tut' : 'dur', 0.1);
    }
  };

  return {
    kur() {
      tribun = new Tribun(s, { cosku: BAGIRIS, soluk: 0.3 });
      if (!K) return;
      golgeKur();
      askerleriKur();
      halkiKur();
      for (const ad of ['guney', 'spina']) for (let i = 0; i < 6; i++) for (const q of G(`${ad}-${i}`)) yap(q, r() < 0.7 ? 'alkis' : r() < 0.7 ? 'dovus' : 'dur', 0.1, r());
      for (let i = 0; i < 2; i++) for (const q of G(`bati-${i}`)) if (r() < 0.3) yap(q, 'dovus', 0.1, r());
      basla();
    },
    an() {
      if (K) basla();
    },
    kare(dt, zaman) {
      tribun?.kare(dt);
      if (!K) return;
      for (const { im, c } of golge) {
        im.count = c.n;
        im.visible = c.n > 0;
      }
      const t = zaman - t0;
      if (t > TUR) {
        basla();
        return;
      }
      const gecti = (a: number) => once < a && t >= a;

      // loca
      for (let i = 0; i < loca.length; i++) {
        const o = loca[i]!;
        if (gecti(CEKIL + i * 0.7)) yolla(o, [[-41.4, o.ev[1] * 0.7 + KZ * 0.3, 4.5], [KAPIX, KZ, 4.5]], 1.15, 'yuru');
        if (gecti(GELIS + i * 0.6)) {
          o.q.gor = true;
          o.q.x = KAPIX;
          o.q.z = KZ;
          o.q.y = 4.5;
          yolla(o, [[-41.4, o.ev[1] * 0.7 + KZ * 0.3, 4.5], [o.ev[0], o.ev[1], o.ev[3]]], 1.15, 'yuru');
        }
        if (o.gider && adim(o, dt)) {
          o.gider = false;
          if (t < GELIS) o.q.gor = false;
          else {
            o.q.hr = o.ev[2];
            yap(o.q, o.ilk ? 'tut' : 'dur', 0.4);
          }
        }
      }

      // askerler
      const il = ilerleme(t);
      const yuruyor = t > ILERI && t < DUR;
      for (const a of asker) {
        const { q } = a;
        if (a.hal === 0 && t >= a.bas && t < DON) {
          a.hal = 1;
          q.gor = true;
          yolla(a, a.giris, 3.3 + (a.x % 1) * -0.25, 'kos');
        } else if (a.hal === 1) {
          if (a.gider && adim(a, dt)) a.gider = false;
          if (!a.gider) {
            // Hatta koşar: yer ilerliyorsa yetişir
            const dx = a.x - q.x;
            const dz = hatZ(a, il) - q.z;
            const L = Math.hypot(dx, dz);
            const h = 3.4 * dt;
            if (L <= h + 0.02) {
              a.hal = 2;
              a.yurur = false;
              q.hr = a.nobet === null ? Math.PI : Math.PI * 0.75;
              yap(q, a.nobet === null ? 'tut' : 'dur', 0.45);
            } else {
              q.hr = Math.atan2(dx, dz);
              q.x += (dx / L) * h;
              q.z += (dz / L) * h;
              q.y = 0.02;
            }
          }
        } else if (a.hal === 2) {
          q.x = a.x;
          q.z = hatZ(a, il);
          if (a.nobet === null && yuruyor !== a.yurur) {
            a.yurur = yuruyor;
            q.hiz = YOLU / (DUR - ILERI);
            yap(q, yuruyor ? 'yuru' : 'tut', 0.4, yuruyor ? 0 : r() * 0.3);
            // Yürürken kalkan inmesin: adımla kalkan duruşu yarı yarıya karışık kalır
            if (!yuruyor) q.kar = 0.5;
          }
          if (a.yurur && q.kar > 0.5) {
            q.kar = 0.5;
            q.karHiz = 0;
          }
          if (t >= DON + (2 - a.sira) * 1.1) {
            a.hal = 3;
            yolla(a, a.cikis, 2.7 + (a.x % 1) * -0.3, 'kos');
          }
        } else if (a.hal === 3 && a.gider && adim(a, dt)) {
          a.gider = false;
          q.gor = false;
        }
      }

      // kalabalık
      for (const o of halk) {
        const { q } = o;
        if (o.hal === 0) {
          if (o.kac && t >= o.kacT && t < DON) {
            o.hal = 1;
            yolla(o, o.kac, 3.2 + (o.kacT % 1) * 1.1, 'kos');
          } else if (!o.kac && t >= o.bakT && t < GERI) {
            o.hal = 2;
            q.hr = Math.atan2((-20 - q.x) * 0.35, 18) + (o.bakT % 1) * 0.4 - 0.2;
            yap(q, o.karsi, 0.5, 0);
          }
        } else if (o.hal === 1) {
          if (adim(o, dt)) {
            o.hal = 2;
            o.gider = false;
            q.hr = Math.atan2((-20 - q.x) * 0.35, 18) + (o.kacT % 1) * 0.4 - 0.2;
            yap(q, o.karsi, 0.5, 0);
          }
        } else if (o.hal === 2) {
          if (t >= o.donT) {
            if (o.don) {
              o.hal = 3;
              yolla(o, o.don, 2.9 + (o.kacT % 1) * 0.8, 'kos');
            } else {
              o.hal = 0;
              q.hr = o.ev[2];
              o.bakT += 1000; // bu turda bir daha dönmesin
              yap(q, o.bagir, 0.5);
            }
          }
        } else if (adim(o, dt)) {
          o.gider = false;
          o.hal = 0;
          o.kacT += 1000;
          q.hr = o.ev[2];
          yap(q, o.bagir, 0.5);
        }
      }
      if (gecti(INIS + 6)) toz.forEach((h) => h.guc(1));
      if (gecti(ILERI + 4)) toz.forEach((h) => h.guc(0));
      if (gecti(DUR - 7)) tas.forEach((h) => h.guc(1));
      if (gecti(DON + 1.5)) tas.forEach((h) => h.guc(0));
      // tribünler: askerler görününce ayağa fırlar, hat çekilene dek yatışmaz
      if (tribun) tribun.hedef = t > INIS + 2 && t < GERI ? 0.85 : BAGIRIS;
      once = t;
    },
    birak() {
      tribun?.birak();
      s.kok.remove(korlar);
      g.dispose();
      kor.dispose();
      for (const { im } of golge) K?.kok.remove(im);
      golgeMat.dispose();
    },
  };
};
export default kur;
