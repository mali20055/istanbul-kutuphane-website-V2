// Aforoz fermanı, 1054: üç Latin elçi ayin başlarken batı kapısından girer, belgeyi sunağın üstüne bırakır, çıkar.
// Bir altdiyakon belgeyi kapıp arkalarından koşar; Humbert geri almaz, belge yere düşer. Döngü, elçiler narteksteyken başa sarar.
import * as T from 'three';
import type { GrupDenetim } from '../kalabalik';
import type { Yap } from '../tipler';
import type { OzelKur } from './index';

type Kisi = GrupDenetim['kisiler'][number];
type Nokta = readonly [number, number]; // x, z
const P = 128; // dönem (sn)
/** Kapıdan sunağa: ambonun güneyinden, solea boyunca, templon kapısından. */
const GELIS: readonly Nokta[] = [
  [0.6, 48],
  [0.6, 36],
  [2.6, 20],
  [4.7, 4],
  [4.7, -7],
  [3.0, -10.8],
  [0.3, -11.7],
  [0, -15],
  [0, -22],
  [0, -28],
];
const DONUS: readonly Nokta[] = [...GELIS].reverse();
/** Elçilerin durduğu ve altdiyakonun yetiştiği yer: dönüş yolunun uzunluğu (m) */
const boylar = (Y: readonly Nokta[]) => {
  const B = [0];
  for (let i = 1; i < Y.length; i++) B.push(B[i - 1]! + Math.hypot(Y[i]![0] - Y[i - 1]![0], Y[i]![1] - Y[i - 1]![1]));
  return B;
};
const BG = boylar(GELIS);
const BD = boylar(DONUS);
const LG = BG.at(-1)!;
const LD = BD.at(-1)!;
const GEL = LG / 1.62; // geliş süresi
const ACILIS = GEL - 3; // belgesel bu saniyeden başlar: elçiler sunağa varıyor
const KOY = GEL + 4.5; // belge elden sunağa geçer
const DON = KOY + 2.6; // dönüş başlar
const HIZ = 1.75;
const DUR = 10.6; // dönüşte durdukları yer (m): templonun hemen dışı
const TD = DON + DUR / HIZ; // durma anı
const RED = TD + 7.5; // Humbert arkasını döner
const KAP = DON + 1.6; // altdiyakon belgeyi alır
const DUS = RED + 1.8; // belge elinden düşer
const GERI = DUS + 7; // altdiyakon belgeyi yerden alıp döner

const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Yerin yüksekliği: solea ve bema bir, sunağın kaidesi iki basamak. */
const taban = (x: number, z: number) => 0.16 * yum(-z, 12.4, 12.75) + (Math.abs(x) < 2.1 ? 0.16 * yum(-z, 28.1, 28.4) : 0);

const kur: OzelKur = (s) => {
  const G = (ad: string) => s.kisi?.gruplar.get(ad);
  const elci = [G('elci')?.kisiler[0], G('elci-2')?.kisiler[0], G('elci-3')?.kisiler[0]];
  const kos = G('altdiyakon')?.kisiler[0];
  const ruhban = G('ruhban');
  // Belge: rulosu yarı açılmış, mühürlü parşömen
  const kok = new T.Group();
  const kagit = new T.MeshStandardMaterial({ color: '#d9c79c', roughness: 0.9, side: T.DoubleSide });
  const muhur = new T.MeshStandardMaterial({ color: '#7d7f84', roughness: 0.6 });
  const yaprakGeo = new T.PlaneGeometry(0.34, 0.5, 1, 10);
  {
    const p = yaprakGeo.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const v = p.getY(i) / 0.5;
      p.setZ(i, 0.012 + Math.max(0, Math.abs(v) - 0.28) ** 1.6 * 0.42);
    }
    yaprakGeo.computeVertexNormals();
  }
  const muhurGeo = new T.CylinderGeometry(0.022, 0.022, 0.008, 12);
  const yaprak = new T.Mesh(yaprakGeo, kagit);
  yaprak.rotation.x = -Math.PI / 2;
  const kursun = new T.Mesh(muhurGeo, muhur);
  kursun.position.set(0.05, 0.02, 0.3);
  kok.add(yaprak, kursun);
  s.kok.add(kok);

  const N = { x: 0, z: 0, yon: 0 };
  /** Yol üstünde l metre: yer ve yön (yan: sağa kayma). */
  const yer = (Y: readonly Nokta[], B: readonly number[], l: number, yan: number) => {
    let i = 1;
    while (i < B.length - 1 && B[i]! < l) i++;
    const a = Y[i - 1]!;
    const b = Y[i]!;
    const L = B[i]! - B[i - 1]!;
    const f = Math.min(1, Math.max(0, (l - B[i - 1]!) / L));
    let ux = (b[0] - a[0]) / L;
    let uz = (b[1] - a[1]) / L;
    const c = Y[i + 1];
    const kalan = B[i]! - l;
    if (c && kalan < 1.6) {
      const L2 = B[i + 1]! - B[i]!;
      const w = (1 - Math.max(0, kalan) / 1.6) * 0.5;
      ux = ux * (1 - w) + ((c[0] - b[0]) / L2) * w;
      uz = uz * (1 - w) + ((c[1] - b[1]) / L2) * w;
    }
    const n = Math.hypot(ux, uz) || 1;
    N.x = a[0] + (b[0] - a[0]) * f - (uz / n) * yan;
    N.z = a[1] + (b[1] - a[1]) * f + (ux / n) * yan;
    N.yon = Math.atan2(ux, uz);
  };
  const hareket = (q: Kisi, y: Yap, gecis = 0.35) => {
    if (q.yap !== y) s.kisi!.hareket(q, y, gecis);
  };
  const koy = (q: Kisi, x: number, z: number, yon: number) => {
    q.x = x;
    q.z = z;
    q.y = taban(x, z);
    q.hr = yon;
  };
  /** Sıradaki yer: Humbert önde, öbür ikisi yarım adım arkada. */
  const ARKA = [0, 1.25, 1.55] as const;
  const YAN = [0, 0.62, -0.62] as const;
  /** Sunağın önünde ve konuşurken durdukları yerler: x, z, bakış */
  const SUNAK: readonly (readonly [number, number, number])[] = [
    [0, -28.55, Math.PI],
    [1.05, -27.2, Math.PI - 0.12],
    [-1.05, -27.0, Math.PI + 0.12],
  ];
  let t0 = 0;
  let ilk = true;
  let ruhbanBak = false;

  const elciKare = (q: Kisi, i: number, t: number) => {
    const arka = ARKA[i]!;
    const yan = YAN[i]!;
    const S = SUNAK[i]!;
    q.gor = t < DON + LD / HIZ + 9 || t > P - 1;
    if (t < GEL + arka) {
      yer(GELIS, BG, Math.max(0, t * 1.62 - arka), yan);
      const w = yum(t, GEL - 1.4 + arka, GEL + arka);
      koy(q, N.x + (S[0] - N.x) * w, N.z + (S[1] - N.z) * w, N.yon);
      q.hiz = 1.62;
      hareket(q, 'yuru');
    } else if (t < DON + i * 0.25) {
      koy(q, S[0], S[1], S[2]);
      hareket(q, i === 0 && t > KOY - 1.3 && t < KOY + 1.2 ? 'egil' : 'dur', 0.5);
    } else {
      // Dönüş: durma noktasına kadar, konuşma, sonra kapıya
      const bek = t < TD ? 0 : Math.min(t - TD, RED - TD + i * 0.3);
      const yuru = (t - DON - i * 0.25 - bek) * HIZ;
      const l = Math.max(0, yuru - (i === 0 ? 0 : arka - 1.1));
      yer(DONUS, BD, l + (i === 0 ? 0 : 0.4), i === 0 ? -0.35 * yum(l, 0, 4) * (1 - yum(l, 12, 14)) : -yan);
      const w = 1 - yum(t, DON + i * 0.25, DON + i * 0.25 + 1.6);
      const dur = t > TD && t < RED + i * 0.3;
      let yon = N.yon;
      if (dur) yon = kos ? Math.atan2(kos.x - N.x, kos.z - N.z) : N.yon + Math.PI;
      koy(q, N.x + (S[0] - N.x) * w, N.z + (S[1] - N.z) * w, yon);
      q.hiz = HIZ;
      hareket(q, dur ? 'dur' : 'yuru', 0.4);
    }
  };
  const YERI: Nokta = [-1.75, -28.3]; // altdiyakonun sunaktaki yeri
  const kosKare = (q: Kisi, t: number) => {
    const YET = DUR - 1.5; // elçilerin bir buçuk adım arkasında durur
    const T1 = KAP + 1.2;
    if (t < KAP - 0.9 || t > GERI + (YET + 3) / 1.3) {
      koy(q, YERI[0], YERI[1], t > GEL && t < DON ? Math.PI * 0.62 : Math.PI * 0.25);
      q.aks = null;
      hareket(q, 'dur', 0.5);
    } else if (t < T1) {
      // Sunağa bir adım, belgeyi alır
      const w = yum(t, KAP - 0.9, KAP);
      koy(q, YERI[0] + (-0.55 - YERI[0]) * w, YERI[1] + (-28.9 - YERI[1]) * w, Math.PI - 0.3);
      q.aks = t > KAP + 0.45 ? 'ferman' : null;
      hareket(q, 'tut', 0.3);
    } else if (t < GERI) {
      const l = Math.min(YET, (t - T1) * 3.1);
      yer(DONUS, BD, l + 0.6, 0.25 + 0.5 * yum(l, 0, 5));
      const w = 1 - yum(t, T1, T1 + 0.6);
      const dur = l >= YET;
      const h = elci[0];
      koy(q, N.x + (-0.55 - N.x) * w, N.z + (-28.9 - N.z) * w, dur && h ? Math.atan2(h.x - N.x, h.z - N.z) : N.yon);
      q.hiz = 3.1;
      q.aks = t < DUS ? 'ferman' : null;
      hareket(q, dur ? (t < DUS ? 'tut' : t > GERI - 1.4 ? 'egil' : 'dur') : 'kos', 0.35);
    } else {
      const l = Math.max(0, YET + 0.6 - (t - GERI) * 1.3);
      yer(DONUS, BD, l, 0.25 + 0.5 * yum(l, 0, 5));
      const w = yum(t, GERI + YET / 1.3 - 1, GERI + (YET + 1) / 1.3);
      koy(q, N.x + (YERI[0] - N.x) * w, N.z + (YERI[1] - N.z) * w, N.yon + Math.PI);
      q.hiz = 1.3;
      q.aks = 'ferman';
      hareket(q, w > 0.97 ? 'dur' : 'yuru', 0.4);
    }
  };
  const belgeKare = (t: number) => {
    if (t >= KOY && t < KAP + 0.45) {
      kok.visible = true;
      kok.position.set(0.1, 1.4, -29.72);
      kok.rotation.set(0, 0.12, 0);
    } else if (t >= DUS && t < GERI - 0.5 && kos) {
      kok.visible = true;
      const u = Math.min(1, (t - DUS) / 0.75);
      const sx = Math.sin(kos.hr);
      const sz = Math.cos(kos.hr);
      const ileri = 0.42 + 0.35 * u;
      kok.position.set(kos.x + sx * ileri + 0.12 * Math.sin(u * 7) * (1 - u), kos.y * (1 - u) + 0.01 + (1 - u * u) * 1.05, kos.z + sz * ileri);
      kok.rotation.set(0.7 * Math.sin(u * 9) * (1 - u), 0.5 + u * 1.3, 0.5 * Math.cos(u * 8) * (1 - u));
    } else kok.visible = false;
  };
  const kare = (dt: number, tt: number) => {
    if (ilk) {
      ilk = false;
      t0 = tt - ACILIS;
    }
    const t = (((tt - t0) % P) + P) % P;
    elci.forEach((q, i) => q && elciKare(q, i, t));
    if (elci[0]) elci[0].aks = t < KOY ? 'ferman' : null;
    if (kos) kosKare(kos, t);
    belgeKare(t);
    // Sunak başındaki rahipler belge konunca duayı keser, sonra sürdürür
    const bak = t > KOY + 0.4 && t < GERI + 6;
    if (bak !== ruhbanBak) {
      ruhbanBak = bak;
      ruhban?.yap(bak ? 'dur' : 'dua', { gecis: 0.6, dagit: 1.8 });
    }
    if (!dt) for (const q of elci) if (q) q.r = q.hr;
  };
  return {
    an: () => {
      ilk = true;
    },
    kare,
    birak: () => {
      kok.removeFromParent();
      yaprakGeo.dispose();
      muhurGeo.dispose();
      kagit.dispose();
      muhur.dispose();
    },
  };
};
export default kur;
