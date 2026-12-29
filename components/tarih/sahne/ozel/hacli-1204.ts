// 12 Nisan 1204: direkteki köprüden kuleye şövalye akar, merdivenlere tırmanılır, koçbaşı vurur, surdan taş yuvarlanır.
import * as T from 'three';
import type { Yap } from '../tipler';
import type { OzelKur } from './index';

const ZG = -24.3; // gemilerin orta kesiti
/** Köprü ekibinin yolu: [sn, x, y, z, bakış (radyan)]. Direk merdiveni → sahanlık → köprü → kulenin ahşap katı → aşağı. */
const YOL: [number, number, number, number, number][] = [
  [0, 1.3, 1.42, ZG - 6.2, 0],
  [21, 1.3, 17.2, ZG - 1.6, 0],
  [22, 2.15, 17.2, ZG - 0.7, 0.4],
  [23.6, 2.2, 17.2, ZG + 1.1, -0.1],
  [25, 1.35, 17.24, ZG + 2.6, -0.3],
  [38.4, 1.3, 16.5, -5.0, 0],
  [39.2, 1.45, 16.37, -4.0, 0.1],
  [40.6, 2.1, 16.37, -3.0, 0.5],
  [45.4, 2.25, 16.37, -2.8, 0.6],
  [47.4, 2.7, 16.37, -0.9, 0.1],
  [50, 2.6, 14.2, 1.0, 0],
];
const SURE = 50;
const MERDIVEN = [18.2, 21.3, 8.4]; // tarifteki sıra
const EG = (16 * Math.PI) / 180;
const TIRMAN = 34; // bir tırmanışın süresi
const TASX = [12.2, 19.6, 9.0, 15.4, 22.0, 11.2, 17.0];

const kur: OzelKur = (s) => {
  const K = s.kisi;
  const kopru = K?.gruplar.get('kopru')?.kisiler ?? [];
  const tirman = K?.gruplar.get('tirman')?.kisiler ?? [];
  const ekip = K?.gruplar.get('kocbasi')?.kisiler ?? [];
  const ekipZ = ekip.map((q) => q.z);
  const koc = s.hareketli.get('koc')?.[0]?.kok;
  const kocZ = koc?.position.z ?? 0;
  const salla = s.hareketli.get('kopruB')?.[0]?.kok;
  const sallaQ = salla?.quaternion.clone();
  const tas = s.hareketli.get('tas') ?? [];
  const E = new T.Euler();
  const Q = new T.Quaternion();
  const yap = (q: (typeof kopru)[number], y: Yap, g: number) => K?.hareket(q, y, g);
  /** Bacaklar yürür, kollar basamağa tutunur. */
  const tutun = (q: (typeof kopru)[number], i: number) => {
    if (!K) return;
    K.hareket(q, 'tut', 0.01);
    K.hareket(q, 'yuru', 0.01);
    q.kar = 0.5;
    q.karHiz = 0;
    q.klip[3] = i * 0.37;
  };
  const evre: number[] = kopru.map(() => -1);
  const evreT: number[] = tirman.map(() => -1);

  return {
    kare(_dt, t) {
      kopru.forEach((q, i) => {
        const a = (t + (i * SURE) / kopru.length) % SURE;
        let k = 1;
        while (k < YOL.length - 1 && YOL[k]![0] < a) k++;
        const A = YOL[k - 1]!;
        const B = YOL[k]!;
        const f = (a - A[0]) / (B[0] - A[0]);
        q.x = A[1] + (B[1] - A[1]) * f;
        q.y = A[2] + (B[2] - A[2]) * f;
        q.z = A[3] + (B[3] - A[3]) * f;
        if (k === 6) q.y += 0.42 * Math.sin(Math.PI * f); // köprünün ucundan kuleye sıçrayış
        q.hr = A[4] + (B[4] - A[4]) * f;
        const e = k === 1 ? 0 : k === 8 ? 2 : k === 6 ? 3 : 1;
        if (evre[i] !== e) {
          evre[i] = e;
          if (e === 0) tutun(q, i);
          else yap(q, e === 2 ? 'dovus' : e === 3 ? 'kos' : 'yuru', 0.25);
        }
      });
      tirman.forEach((q, i) => {
        const a = (t + (i * TIRMAN) / tirman.length + (i % 3) * 1.7) % TIRMAN;
        const cik = Math.min(1, a / 27);
        const d = 0.25 + 11.75 * cik; // merdiven boyunca
        q.x = MERDIVEN[i % 3]!;
        q.y = 1 + d * Math.cos(EG) - 0.1;
        q.z = -3.75 + d * Math.sin(EG) - 0.34;
        q.hr = 0;
        if (a > 31) {
          const f = Math.min(1, (a - 31) / 1.6); // mazgalı aşar, yürüyüş yoluna iner
          q.z += 1.9 * f;
          q.y += 0.75 * Math.sin(Math.PI * f) - 1.35 * f * f;
        }
        const e = a < 27 ? 0 : a < 31 ? 1 : 2;
        if (evreT[i] !== e) {
          evreT[i] = e;
          if (e === 0) tutun(q, i);
          else yap(q, e === 1 ? 'dovus' : 'kos', 0.3);
        }
      });
      // Koçbaşı: ağır ağır geri çekilir, birden bırakılır
      const w = (t / 4.6) % 1;
      const u = w < 0.68 ? 0.5 - 0.5 * Math.cos((Math.PI * w) / 0.68) : Math.max(0, 1 - ((w - 0.68) / 0.13) ** 2);
      const seg = w > 0.81 ? 0.1 * Math.sin((w - 0.81) * 60) * Math.exp(-(w - 0.81) * 22) : 0;
      const kz = -0.5 - 1.15 * u - seg;
      if (koc) {
        koc.position.z = kocZ + kz;
        koc.position.y = 2.32 + 0.09 * u;
      }
      ekip.forEach((q, i) => {
        q.z = ekipZ[i]! + kz * 0.62;
      });
      if (salla && sallaQ) salla.quaternion.copy(sallaQ).multiply(Q.setFromEuler(E.set(0.022 * Math.sin(t * 0.62) + 0.008 * Math.sin(t * 1.43), 0, 0.012 * Math.sin(t * 0.5 + 1))));
      tas.forEach((o, i) => {
        const P = 8.4;
        const n = Math.floor(t / P + i / 3);
        const a = (t / P + i / 3 - n) * P;
        const x = TASX[(n * 3 + i * 2) % TASX.length]!;
        const td = 1.54; // 11,6 metreden düşüş
        const y = a < td ? 12.8 - 4.9 * a * a : 1.17 + 0.42 * Math.max(0, Math.sin((a - td) * 7.5)) * Math.exp(-(a - td) * 3);
        const yol = Math.min(a, td) * 1.1 + (a > td ? 0.9 * (1 - Math.exp(-(a - td) * 2)) : 0);
        o.kok.visible = a < 7;
        o.kok.position.set(x + 0.25 * i, y, -0.5 - yol);
        const don = Math.min(a, td) * 5 + (a > td ? 3 * (1 - Math.exp(-(a - td) * 2)) : 0);
        o.kok.rotation.set(-don, i + n, don * 0.4);
      });
    },
  };
};
export default kur;
