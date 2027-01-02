// Lağım savaşı (Mayıs 1453): dibinden yanan dikme çatlar, kırılıp yandaki dikmeye yaslanır; temelin altından toprak ve toz boşalır,
// küreğiyle direnen lağımcı galeriye kaçar. Sonra her on saniyede bir tavandan biraz toprak akar.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import { bagla } from '../isik';
import type { OzelSahne } from './index';
import { aletTut, hareketYaz, kavra, poz, turler, uzan } from './kavrama';

/** Olay takvimi (sn, an başından): çatırtı, kırılma, kaçış. */
const CATIRTI = 7;
const KIRILMA = 9.2;
const DUSUS = 0.95;
const KACIS = 10;
/** Yanan dikme ve devrildiği yön (sağlam komşusuna doğru). */
const DIKME = { x: 1.25, z: 1.72, hx: -0.98, hz: 0.196, aci: 0.93 };
const YOL: readonly (readonly [number, number])[] = [
  [-0.75, 0.62],
  [-2.3, 0.3],
  [-4.8, 0.45],
  [-11.6, 0.5],
  [-13.4, 1.2],
  [-15.2, 3.4],
  [-17.6, 5],
];
const KACMA_HIZI = 2.1;
const N = 90;
const TAVAN = 2.26;
/** Tavandan toprak akan yerler (x, z); kırılma anında ilk ikisi boşalır. */
const AKAN: readonly (readonly [number, number])[] = [
  [1.1, 1.35],
  [0.5, 1.75],
  [2.2, -1.2],
  [-0.4, -1.9],
  [-6.4, 0.75],
  [7.2, -1.0],
];

/** Elde taşınan aletler: sapın yarıçapı, tutulan yeri (m) ve başının −y ucunda olup olmadığı (sekiller.ts). */
const ALET: Record<string, { r: number; yer: number; ters?: boolean }> = {
  kazma: { r: 0.017, yer: 0.2 },
  kurek: { r: 0.017, yer: -0.04, ters: true },
  balta: { r: 0.015, yer: -0.12 },
  kilic: { r: 0.014, yer: -0.01 },
  mesale: { r: 0.02, yer: 0.02 },
};
/** İki elle savurma: sağ ve sol elin gövdeye göre yeri (boya bölünmüş): bekleyiş, kaldırış, iniş. */
const SAVUR: readonly (readonly [readonly [number, number, number], readonly [number, number, number]])[] = [
  [[-0.1, 0.68, 0.17], [0.07, 0.52, 0.17]],
  [[-0.15, 0.9, 0.12], [0.03, 0.75, 0.18]],
  [[-0.05, 0.62, 0.26], [0.05, 0.51, 0.13]],
];
/** Sırasını bekleyenin tutuşu: kazma göğsünün önünde, sağ el başa yakın. */
const BEKLE: readonly (readonly [number, number, number])[] = [
  [-0.07, 0.7, 0.17],
  [0.09, 0.555, 0.15],
];
const SAG = new T.Vector3(-0.75, -0.55, -0.35);
const SOL = new T.Vector3(0.75, -0.55, -0.35);

/** Lağımcılarla savunucuların elini alete kapatır; kazmayla küreği iki elle savurtur. */
function elleriOturt(s: SahneOrnek) {
  const tepe = (t: number, a: number, b: number, c: number, d: number) => T.MathUtils.smoothstep(t, a, b) - T.MathUtils.smoothstep(t, c, d);
  const P = new T.Vector3();
  const L = new T.Vector3();
  const D = new T.Vector3();
  for (const t of turler(s)) {
    const ad = [...t.aks.keys()].filter((k) => ALET[k]);
    if (!ad.length) continue;
    const sag = kavra(t, 0, ALET[ad[0]!]!.r);
    if (!sag) continue;
    for (const k of ad) aletTut(t, k, sag, ALET[k]!.yer, ALET[k]!.ters);
    if (!ad.some((k) => k === 'kazma' || k === 'kurek')) continue;
    const sol = kavra(t, 1, 0.017);
    if (!sol) continue;
    const ort = t.kay.rig.kalca[0];
    /** Eller P ile L'ye gider; sol el sapın gerçekten geçtiği yere uzanır */
    const tut = (B: T.Matrix4[]) => {
      const uz = P.distanceTo(L);
      D.copy(P).sub(L).normalize();
      const sap = uzan(B, sag, P, D, SAG.clone().transformDirection(B[1]!), 0.9);
      L.copy(sag.g).applyMatrix4(B[10]!).addScaledVector(sap, -uz);
      uzan(B, sol, L, sap, SOL.clone().transformDirection(B[1]!), 0.6);
    };
    hareketYaz(t, 'tut', (an, B) => {
      poz(t.kay.rig, 'tut', an, B);
      const n = 0.006 * Math.sin(an * Math.PI * 2);
      for (const [o, q] of [[P, BEKLE[0]!], [L, BEKLE[1]!]] as const) o.set(q[0] + ort, q[1] + n, q[2]).applyMatrix4(B[1]!);
      tut(B);
    });
    hareketYaz(t, 'dovus', (an, B) => {
      poz(t.kay.rig, 'dovus', an, B);
      const q = tepe(an, 0.05, 0.3, 0.36, 0.5);
      const v = tepe(an, 0.38, 0.52, 0.6, 0.95);
      const yer = (h: 0 | 1, o: T.Vector3) => {
        const b = 1 - q - v;
        const [x, y, z] = [0, 1, 2].map((i) => SAVUR[0]![h][i]! * b + SAVUR[1]![h][i]! * q + SAVUR[2]![h][i]! * v) as [number, number, number];
        return o.set(x + ort, y, z).applyMatrix4(B[1]!);
      };
      yer(0, P);
      yer(1, L);
      tut(B);
    });
  }
}

export default function lagimSavasi(s: SahneOrnek): OzelSahne {
  const dikme = s.hareketli.get('dikme')?.[0]?.kok;
  const kacan = s.kisi?.gruplar.get('lagimci-b');
  const yangin = new T.PointLight('#ffb274', 0, 9, 1.7);
  const mesale = new T.PointLight('#ffcb98', 0, 6, 1.8);
  yangin.position.set(2.0, 1.0, 1.05);
  mesale.position.set(3.3, 1.75, -0.8);
  const geo = new T.IcosahedronGeometry(1, 0);
  const mat = bagla(new T.MeshStandardMaterial({ color: '#7d6044', roughness: 1, flatShading: true }), s.u);
  const kesek = new T.InstancedMesh(geo, mat, N);
  kesek.frustumCulled = false;
  // kesek başına: x, z, düşme anı, boy, yana hız x, z, dönme, yerde kalma (sn)
  const V = new Float32Array(N * 8);
  const o = new T.Object3D();
  const eksen = new T.Vector3(DIKME.hz, 0, -DIKME.hx).normalize();
  const don = new T.Quaternion();
  const bas = new T.Quaternion();
  let a = 7;
  const r = () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
  let t0 = 0;
  let sira = 0;
  let sonraki = 0;
  let catladi = false;
  let kirildi = false;
  let yerde = false;
  let tozT = -99;
  let bacak = 1;
  let kostu = false;

  const dok = (n: number, k: number, sac: number, yay: number, kal: number, t: number) => {
    const [x, z] = AKAN[k]!;
    for (let i = 0; i < n; i++) {
      const j = sira * 8;
      sira = (sira + 1) % N;
      V[j] = x + (r() - 0.5) * yay;
      V[j + 1] = z + (r() - 0.5) * yay;
      V[j + 2] = t + r() * sac;
      V[j + 3] = 0.012 + 0.05 * r() ** 2.4;
      V[j + 4] = (r() - 0.5) * 0.5;
      V[j + 5] = (r() - 0.5) * 0.5;
      V[j + 6] = r() * 6;
      V[j + 7] = kal;
    }
  };
  const basla = () => {
    t0 = s.t;
    sonraki = s.t + 3;
    catladi = kirildi = yerde = kostu = false;
    bacak = 1;
    tozT = -99;
    for (let i = 0; i < N; i++) V[i * 8 + 2] = -999;
    dikme?.quaternion.copy(bas);
    for (const h of s.hava?.bul('dikme-alev') ?? []) h.guc(1);
    for (const h of s.hava?.bul('toz-bulutu') ?? []) h.guc(0);
    const q = kacan?.kisiler[0];
    if (q && s.kisi) {
      kacan.goster(true);
      [q.x, q.z] = YOL[0]!;
      q.r = q.hr = 1.36;
      s.kisi.hareket(q, 'dovus', 0.1);
    }
  };
  const kos = (dt: number) => {
    const q = kacan?.kisiler[0];
    if (!q || !s.kisi || !q.gor) return;
    if (!kostu) {
      kostu = true;
      q.hiz = KACMA_HIZI;
      s.kisi.hareket(q, 'kos', 0.3);
    }
    const h = YOL[bacak];
    if (!h) {
      kacan.goster(false);
      return;
    }
    const dx = h[0] - q.x;
    const dz = h[1] - q.z;
    const L = Math.hypot(dx, dz);
    if (L < 0.12) bacak++;
    else {
      const d = Math.min(L, KACMA_HIZI * dt);
      q.hr = Math.atan2(dx, dz);
      q.x += (dx / L) * d;
      q.z += (dz / L) * d;
    }
  };

  return {
    kur() {
      if (dikme) bas.copy(dikme.quaternion);
      // Yer altında gök yok: duman ve tozu ateşin ışığı aydınlatır. Hacimli duman (uIc) bunu pişmiş ışıktan okur, kartın rengi elle açılır
      for (const [ad, k] of [['is', 3.2], ['toz-bulutu', 2.8]] as const)
        for (const h of s.hava?.bul(ad) ?? []) {
          const u = ((h.kok as T.Mesh).material as T.ShaderMaterial).uniforms;
          if (!u.uIc && u.renk?.value instanceof T.Color) u.renk.value.multiplyScalar(k);
        }
      elleriOturt(s);
      s.kok.add(yangin, mesale, kesek);
      basla();
    },
    an: basla,
    kare(dt, t) {
      const g = t - t0;
      const tit = 0.82 + 0.1 * Math.sin(t * 11.3) + 0.08 * Math.sin(t * 17.9 + 1) + 0.1 * Math.sin(t * 5.1 + 2);
      yangin.intensity = 4.2 * tit;
      mesale.intensity = 2.2 * (0.9 + 0.1 * Math.sin(t * 13.1 + 0.6));
      if (!catladi && g > CATIRTI) {
        catladi = true;
        s.sarsinti = 0.12;
        dok(12, 0, 1.6, 0.5, 14, t);
      }
      if (!kirildi && g > KIRILMA) {
        kirildi = true;
        s.sarsinti = 0.3;
        dok(34, 0, 1.3, 1.1, 40, t);
        dok(20, 1, 1.8, 0.9, 40, t + 0.2);
        tozT = t;
        sonraki = t + 9;
        for (const h of s.hava?.bul('dikme-alev') ?? []) h.guc(0);
      }
      if (dikme && kirildi && !yerde) {
        const u = (g - KIRILMA) / DUSUS;
        // Ağırlaşarak düşer, yaslandığı dikmede bir kez seker
        const k = u < 1 ? u * u : 1 - 0.05 * Math.sin(Math.min(1, (u - 1) / 0.35) * Math.PI);
        don.setFromAxisAngle(eksen, -DIKME.aci * k);
        dikme.quaternion.copy(don).multiply(bas);
        if (u >= 1 && s.sarsinti < 0.2 && u < 1.05) {
          s.sarsinti = 0.45;
          s.ses?.patla(0.35);
        }
        if (u > 1.4) yerde = true;
      }
      if (g > KACIS) kos(dt);
      if (t > sonraki) {
        sonraki = t + 7 + r() * 5;
        dok(9, 2 + Math.floor(r() * (AKAN.length - 2)), 1.5, 0.5, 9, t);
      }
      const b = t - tozT;
      const guc = b < 0 || b > 14 ? 0 : Math.min(1, b / 0.7) * Math.max(0, 1 - Math.max(0, b - 3) / 11);
      for (const h of s.hava?.bul('toz-bulutu') ?? []) h.guc(guc);
      for (let i = 0; i < N; i++) {
        const j = i * 8;
        const y = t - V[j + 2]!;
        let boy = V[j + 3]!;
        const dusme = Math.sqrt((2 * (TAVAN - 0.03)) / 9.81);
        const kal = V[j + 7]!;
        if (y < 0 || y > dusme + kal + 1.5) boy = 0;
        else if (y > dusme + kal) boy *= 1 - (y - dusme - kal) / 1.5;
        const u = Math.min(y, dusme + 0.25);
        // Yere değince küçük bir sekme, sonra durur
        const s2 = Math.max(0, u - dusme) / 0.25;
        o.position.set(V[j]! + V[j + 4]! * u, y < dusme ? TAVAN - 4.905 * y * y : 0.03 + 0.12 * s2 * (1 - s2), V[j + 1]! + V[j + 5]! * u);
        o.rotation.set(V[j + 6]! + u * 5, V[j + 6]! * 2, u * 4);
        o.scale.setScalar(Math.max(boy, 1e-4));
        o.updateMatrix();
        kesek.setMatrixAt(i, o.matrix);
      }
      kesek.instanceMatrix.needsUpdate = true;
    },
    birak() {
      s.kok.remove(yangin, mesale, kesek);
      geo.dispose();
      mat.dispose();
      kesek.dispose();
      yangin.dispose();
      mesale.dispose();
    },
  };
}
