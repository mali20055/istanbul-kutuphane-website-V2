// Galata Köprüsü: iki yandan çarklı vapur sırayla köprü iskelesine yanaşır, yolcusunu değiştirir, Boğaz'a döner.
// Vapurun, yolcuların ve dumanın yeri saatin fonksiyonudur; arabaların atı, sürücüsü ve kayıkların kürekçisi de araca bağlanır.
import * as T from 'three';
import type { GrupDenetim } from '../kalabalik';
import { SIS } from '../isik';
import type { Hareketli } from '../sahne';
import type { Yap } from '../tipler';
import type { OzelKur } from './index';

const P = 104; // iki yanaşma arası (sn)
const DUR = 38; // iskelede kalış
const YOLDA = 2 * P - DUR;
const X0 = 24.45;
const Z0 = 140;
const BAS = -2; // an başladığında vapur 2 sn sonra durur
const HIZ = 1.25; // yolcu yürüyüşü
const ARA = 0.85; // yolcular arası (sn)
/** Vapurun turu: iskeleden kuzeye çıkar, Boğaz ağzında geniş bir yay çizip güneyden döner. */
const TUR: [number, number][] = [
  [X0, Z0], [X0 + 0.2, 118], [26.5, 88], [38, 42], [78, 2], [142, -18], [214, -6], [262, 40], [262, 104], [214, 156], [146, 186], [92, 205], [50, 211], [30, 196], [X0 + 0.5, 172],
];
type N3 = [number, number, number];
const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Çizgi boyunca s metre ilerideki nokta; `out` = x, y, z, yön. */
const boyunca = (Y: N3[], L: number[], s: number, out: Float32Array) => {
  let i = 1;
  while (i < L.length - 1 && L[i]! < s) i++;
  const a = Y[i - 1]!;
  const b = Y[i]!;
  const f = Math.min(1, Math.max(0, (s - L[i - 1]!) / (L[i]! - L[i - 1]! || 1)));
  out[0] = a[0] + (b[0] - a[0]) * f;
  out[1] = a[1] + (b[1] - a[1]) * f;
  out[2] = a[2] + (b[2] - a[2]) * f;
  out[3] = Math.atan2(b[0] - a[0], b[2] - a[2]);
};
const boylar = (Y: N3[]) => {
  const L = [0];
  for (let i = 1; i < Y.length; i++) L.push(L[i - 1]! + Math.hypot(Y[i]![0] - Y[i - 1]![0], Y[i]![2] - Y[i - 1]![2]));
  return L;
};
interface Yolcu {
  /** Vapurdaki yeri: vapurun kendi ekseni (+z baş) */
  yx: number;
  yz: number;
  yr: number;
  bekle: N3;
  yon: number;
  in: { Y: N3[]; L: number[] };
  don: { Y: N3[]; L: number[] };
  bin: { Y: N3[]; L: number[] };
}

const kur: OzelKur = (s) => {
  const vapur = s.hareketli.get('vapur') ?? [];
  const araba = s.hareketli.get('araba') ?? [];
  const kayik = s.hareketli.get('kayik') ?? [];
  const tahta = s.hareketli.get('tahta')?.[0];
  const G = (ad: string) => s.kisi?.gruplar.get(ad);
  const grup = [G('yolcu0'), G('yolcu1'), G('yolcu2')];
  const guverte = [G('guverte0'), G('guverte1')];
  const oturan = [G('oturan0'), G('oturan1')];
  const surucu = G('arabaci');
  const musteri = G('musteri');
  const at = G('at');
  const kurekci = G('kurekci');
  const cimaci = G('cimaci');
  const yerel = (g: GrupDenetim | undefined) => g?.kisiler.map((q) => [q.x, q.y, q.z, q.hr] as const) ?? [];
  const guvYer = guverte.map(yerel);
  const otYer = oturan.map(yerel);

  // ---- vapurun yolu
  const egri = new T.CatmullRomCurve3(TUR.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal');
  egri.arcLengthDivisions = 400;
  const BOY = egri.getLength();
  const v = new T.Vector3();
  const HZ = 14; // hızlanma
  const YV = 24; // yavaşlama
  const VM = BOY / (YOLDA - HZ / 2 - YV / 2);
  /** Yola çıkıştan f sn sonra alınan yol. */
  const mesafe = (f: number) => {
    if (f <= 0) return 0;
    if (f >= YOLDA) return BOY;
    if (f < HZ) return (VM * f * f) / (2 * HZ);
    if (f < YOLDA - YV) return VM * (f - HZ / 2);
    const k = YOLDA - f;
    return BOY - (VM * k * k) / (2 * YV);
  };
  const TN = 512;
  const tab = new Float32Array(TN * 4);
  for (let i = 0; i < TN; i++) {
    const u = i / TN;
    egri.getPointAt(u, v);
    tab[i * 4] = v.x;
    tab[i * 4 + 1] = v.z;
    egri.getTangentAt(u, v);
    // İskele yakınında baş hep kuzeyde kalır
    const w = 1 - Math.min(1, Math.min(u, 1 - u) / 0.035);
    const x = v.x * (1 - w);
    const z = v.z * (1 - w) - w;
    tab[i * 4 + 2] = x;
    tab[i * 4 + 3] = z;
  }
  /** i. vapur t anında: x, z, yön, yol hızı (0..1) */
  const V = [new Float32Array(4), new Float32Array(4), new Float32Array(4)];
  const yer = (i: number, t: number, o: Float32Array) => {
    const f = mod(t - i * P, 2 * P) - DUR;
    const d = mesafe(f);
    const q = (d / BOY) * TN;
    const a = Math.floor(q) % TN;
    const b = (a + 1) % TN;
    const k = q - Math.floor(q);
    const al = (j: number) => tab[a * 4 + j]! * (1 - k) + tab[b * 4 + j]! * k;
    o[0] = al(0);
    o[1] = al(1);
    o[2] = Math.atan2(al(2), al(3));
    o[3] = f <= 0 ? 0 : Math.min(1, f / HZ, (YOLDA - f) / YV);
    return o;
  };

  // ---- yolcular: inen grup köprüye çıkar, oyalanır, iskeleye iner, bir sonraki vapura biner
  const cizgi = (Y: N3[]) => ({ Y, L: boylar(Y) });
  const GE = 135.6; // yolcu kapısı
  const yolcular: Yolcu[][] = grup.map(
    (g, gi) =>
      g?.kisiler.map((_, i) => {
        const e = ((i * 0.618) % 1) - 0.5;
        const yx = ((i % 4) - 1.5) * 1.15 + e * 0.3;
        const yz = 10.2 + Math.floor(i / 4) * 1.25 + e * 0.4;
        const gz = GE + e * 0.9;
        const wx = X0 - yx;
        const wz = Z0 - yz;
        // Bekleyenler sıra olmaz: öbek öbek, kimi vapura kimi birbirine döner
        const u = (i * 0.7549 + gi * 0.31) % 1;
        const bekle: N3 = [15.4 + u * 1.7, 1.5, 138.6 + (i + (u - 0.5) * 0.8) * 0.92];
        const kapi: N3[] = [[21.75, 1.32, gz], [19.9, 1.32, gz], [18.35, 1.5, gz], [16.6, 1.5, gz + 0.6]];
        const kop: N3[] = [[14.7, 1.5, 141 + e], [14.4, 1.5, 151.2 + e], [9.3 + e * 0.6, 1.5, 152.6], [8.7 + e * 0.8, 1.5, 153.6], [8.6 + e * 0.8, 4.18, 157.9], [8.3 + e, 4.18, 159.4]];
        const uc: N3 = [5.9 + e * 0.5, 4.3, 166 + i * 1.9];
        const gem: N3[] = [[wx, 1.52, wz], [21.75, 1.4, Math.min(wz, 131.2)]];
        return {
          yx,
          yz,
          yr: e * 2.4,
          bekle,
          yon: Math.PI / 2 + e * 1.2 + (i % 3 === 1 ? Math.PI * 0.62 : i % 3 === 2 ? -0.7 : 0),
          in: cizgi([...gem, ...kapi, ...kop, [6.4, 4.22, 160.4 + e], uc]),
          don: cizgi([uc, [6.4, 4.22, 160.4 + e], ...[...kop].reverse(), [bekle[0], 1.5, bekle[2] + 1.4], bekle]),
          bin: cizgi([bekle, ...[...kapi].reverse(), ...[...gem].reverse()]),
        };
      }) ?? [],
  );
  const durum = new Map<GrupDenetim, (Yap | null)[]>();
  const yap = (g: GrupDenetim, i: number, y: Yap) => {
    let d = durum.get(g);
    if (!d) durum.set(g, (d = g.kisiler.map(() => null)));
    if (d[i] === y) return;
    d[i] = y;
    g.yap(y, { gecis: 0.3, kim: (j) => j === i });
  };
  const o = new Float32Array(4);
  const vapurda = (i: number, x: number, z: number, out: Float32Array) => {
    const w = V[i]!;
    const c = Math.cos(w[2]!);
    const n = Math.sin(w[2]!);
    out[0] = w[0]! + c * x + n * z;
    out[2] = w[1]! - n * x + c * z;
  };
  const yolcuKare = (t: number) => {
    grup.forEach((g, gi) => {
      if (!g) return;
      const tau = mod(t - gi * P, 3 * P); // 0: bu grubun indiği yanaşma
      const kb = Math.floor((t - gi * P) / (3 * P)) * 3 + gi;
      g.kisiler.forEach((q, i) => {
        const y = yolcular[gi]![i]!;
        const iner = 1 + i * ARA;
        const biner = P + 3 + g.kisiler.length * ARA + i * ARA;
        const uIn = (tau - iner) * HIZ;
        const Li = y.in.L.at(-1)!;
        const Ld = y.don.L.at(-1)!;
        const Lb = y.bin.L.at(-1)!;
        const gemi = (n: number) => {
          const v = mod(n, 2);
          vapurda(v, y.yx, y.yz, o);
          q.x = o[0]!;
          q.z = o[2]!;
          q.y = 1.52 + (vapur[v]?.kok.position.y ?? 0);
          q.hr = V[v]![2]! + y.yr;
          q.r = q.hr;
          yap(g, i, 'dur');
        };
        const yuru = (c: { Y: N3[]; L: number[] }, d: number) => {
          boyunca(c.Y, c.L, d, o);
          q.x = o[0]!;
          q.y = o[1]!;
          q.z = o[2]!;
          q.hr = o[3]!;
          yap(g, i, 'yuru');
        };
        if (tau < iner) gemi(kb);
        else if (uIn < Li) yuru(y.in, uIn);
        else {
          const don = iner + Li / HIZ + 4 + (i % 4);
          const uD = (tau - don) * HIZ;
          if (uD < 0) {
            // köprü korkuluğunda vapura bakar
            boyunca(y.in.Y, y.in.L, Li, o);
            q.x = o[0]!;
            q.y = o[1]!;
            q.z = o[2]!;
            q.hr = Math.PI / 2;
            yap(g, i, 'dur');
          } else if (uD < Ld) yuru(y.don, uD);
          else if (tau < biner) {
            [q.x, q.y, q.z] = y.bekle;
            q.hr = y.yon;
            yap(g, i, 'dur');
          } else if ((tau - biner) * HIZ < Lb) yuru(y.bin, (tau - biner) * HIZ);
          else gemi(kb + 1);
        }
      });
    });
  };

  // ---- baca dumanı: duman doğduğu yerde kalır, gemi ilerledikçe arkasında iz bırakır. Hacimli sütun geminin hızını alır,
  // kartlar doğdukları andaki bacadan başlar
  const baca = s.hava?.bul('baca')[0];
  const duman = baca?.sutun ? undefined : (baca?.kok as T.Mesh<T.BufferGeometry, T.ShaderMaterial> | undefined);
  const bacaYer = (g: number, saat: number, v: T.Vector3) => {
    yer(g, saat, V[2]!);
    const w = V[2]!;
    return v.set(w[0]! + Math.sin(w[2]!) * -3.1, 12.3, w[1]! + Math.cos(w[2]!) * -3.1);
  };
  const b0 = new T.Vector3();
  const b1 = new T.Vector3();
  const dYer = duman?.geometry.getAttribute('yer') as T.BufferAttribute | undefined;
  const dRs = duman?.geometry.getAttribute('rs') as T.BufferAttribute | undefined;
  const omur = (duman?.material.uniforms.omur?.value as number | undefined) ?? 11;
  const tur = dRs ? new Float64Array(dRs.count).fill(NaN) : null;
  const dumanKare = (saat: number) => {
    const S = baca?.sutun;
    if (S)
      for (let g = 0; g < 2; g++) {
        bacaYer(g, saat, b0);
        bacaYer(g, saat - 2.5, b1);
        S.yer[g]!.set(b0.x, b0.y, b0.z, S.yer[g]!.w);
        S.hiz[g]!.set((b0.x - b1.x) / 2.5, 0, (b0.z - b1.z) / 2.5, 1);
      }
    if (!dYer || !dRs || !tur) return;
    const her = dRs.count / 2;
    let degis = false;
    for (let i = 0; i < dRs.count; i++) {
      const h = (0.85 + 0.3 * dRs.getY(i)) / omur;
      const f = s.t * h + dRs.getX(i);
      const n = Math.floor(f);
      if (tur[i] === n) continue;
      tur[i] = n;
      const g = i < her ? 0 : 1;
      bacaYer(g, saat - (f - n) / h, b0);
      dYer.setXYZ(i, b0.x, b0.y, b0.z);
      degis = true;
    }
    if (degis) dYer.needsUpdate = true;
  };

  // ---- dümen suyu: geminin geçtiği yolda açılan köpük şeridi
  const IZ = 34;
  const izG = new T.BufferGeometry();
  const izYer = new T.BufferAttribute(new Float32Array(2 * IZ * 2 * 3), 3).setUsage(T.DynamicDrawUsage);
  const izQ = new T.BufferAttribute(new Float32Array(2 * IZ * 2 * 4), 4).setUsage(T.DynamicDrawUsage);
  const idx: number[] = [];
  for (let g = 0; g < 2; g++)
    for (let i = 0; i < IZ - 1; i++) {
      const a = (g * IZ + i) * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  izG.setIndex(idx);
  izG.setAttribute('position', izYer);
  izG.setAttribute('q', izQ);
  const izM = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
    uniforms: s.u as unknown as Record<string, T.IUniform>,
    vertexShader: `attribute vec4 q;varying vec4 vQ;varying vec3 vY;void main(){vQ=q;vY=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec4 vQ;varying vec3 vY;uniform float uZaman;${SIS}
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}
void main(){float yas=vQ.y,k=abs(vQ.x);float n=nn(vY.xz*1.1)*.5+nn(vY.xz*2.7+uZaman*.25)*.32+nn(vY.xz*6.1-uZaman*.3)*.18;
 float orta=smoothstep(1.,.2,k)*(1.-yas)*.9,kol=smoothstep(.62,.86,k)*smoothstep(1.,.9,k)*(1.-yas*.8)*.75;
 float a=clamp((orta+kol)*smoothstep(.34,.72,n+.26*(1.-yas)),0.,.85)*vQ.z;if(a<.01)discard;
 gl_FragColor=vec4(sisle(vec3(.72,.77,.76),vY),a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  const iz = new T.Mesh(izG, izM);
  iz.frustumCulled = false;
  iz.renderOrder = 2;
  const izKare = (saat: number) => {
    const w = V[2]!;
    for (let g = 0; g < 2; g++)
      for (let i = 0; i < IZ; i++) {
        const y = i / (IZ - 1);
        yer(g, saat - y * 22, w);
        const n = Math.sin(w[2]!);
        const c = Math.cos(w[2]!);
        // İlk noktalar gövdenin altından başlar, çarkın köpüğü yanlarda görünür
        const bas = i === 0 ? 4 : i === 1 ? -8 : -20;
        const en = i === 0 ? 4.6 : 5.6 + 13 * y;
        for (let k = 0; k < 2; k++) {
          const j = (g * IZ + i) * 2 + k;
          const e = (k ? 1 : -1) * en;
          izYer.setXYZ(j, w[0]! + n * bas + c * e, 0.05, w[1]! + c * bas - n * e);
          izQ.setXYZW(j, k ? 1 : -1, y, Math.min(1, w[3]! * 1.3) * (i === 0 ? 0.7 : 1), 0);
        }
      }
    izYer.needsUpdate = true;
    izQ.needsUpdate = true;
  };

  let bas = BAS;
  let ilk = true;
  const bagli = (g: GrupDenetim | undefined, i: number, h: Hareketli, x: number, y: number, z: number, don = 0) => {
    const q = g?.kisiler[i];
    if (!q) return;
    const r = h.kok.rotation.y;
    const c = Math.cos(r);
    const n = Math.sin(r);
    q.x = h.kok.position.x + c * x + n * z;
    q.z = h.kok.position.z - n * x + c * z;
    q.y = h.kok.position.y + y;
    q.hr = q.r = r + don;
    q.gor = h.kok.visible;
  };
  const kare = () => {
    const saat = s.t + bas + 6 * P;
    for (let i = 0; i < 2; i++) {
      const w = yer(i, saat, V[i]!);
      const h = vapur[i];
      if (h) {
        h.kok.position.x = w[0]!;
        h.kok.position.z = w[1]!;
        h.kok.rotation.y = w[2]!;
      }
      const y = h?.kok.position.y ?? 0;
      for (const [g, L] of [[guverte[i], guvYer[i]!], [oturan[i], otYer[i]!]] as const)
        g?.kisiler.forEach((q, j) => {
          const l = L[j]!;
          vapurda(i, l[0], l[2], o);
          q.x = o[0]!;
          q.z = o[2]!;
          q.y = l[1] + y;
          q.hr = q.r = w[2]! + l[3];
        });
    }
    const m = mod(saat, P);
    if (tahta) {
      // Geçiş tahtası vapur durunca uzatılır, kalkmadan çekilir
      const k = yum(m, 0, 1.2) * (1 - yum(m, DUR - 3.4, DUR - 1.8));
      tahta.kok.position.x = 17.1 + 1.75 * k;
      tahta.kok.visible = k > 0.01;
    }
    if (cimaci) cimaci.kisiler.forEach((_, i) => yap(cimaci, i, m > P - 7 || (m > DUR - 5 && m < DUR + 3) || m < 2 ? 'cek' : 'dur'));
    yolcuKare(saat);
    dumanKare(saat);
    izKare(saat);
    // arabalar: iki at, sürücü; çift numaralılarda müşteri
    araba.forEach((h, i) => {
      const yuk = i === 6 || i === 7;
      bagli(at, i * 2, h, 0.44, 0, 2.55);
      bagli(at, i * 2 + 1, h, -0.44, 0, 2.55);
      bagli(surucu, i, h, 0, yuk ? 0.86 : 0.86, yuk ? 1.42 : 1.22);
      if (i % 2 === 0) bagli(musteri, i / 2, h, 0.1, yuk ? -9 : 0.62, -0.5);
    });
    kayik.forEach((h, i) => bagli(kurekci, i, h, 0, 0.12, i % 3 === 1 ? 0.4 : 0.1, Math.PI));
  };
  return {
    kur: () => {
      s.kok.add(iz);
      kare();
    },
    an: () => {
      const m = mod(s.t + bas, P);
      // Yanaşma başlamak üzereyse ya da yolcu iniyorsa akışa dokunma
      if (!ilk && (m > P - 10 || m < 14)) return;
      ilk = false;
      bas = BAS - s.t;
      tur?.fill(NaN);
    },
    kare,
    birak: () => {
      izG.dispose();
      izM.dispose();
    },
  };
};
export default kur;
