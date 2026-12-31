// İlk kahvehane (1554–1555): fıskiyeden inen su damlaları ve havuzdaki halkalar. Kişiler kalabalık motorunda kendi işini görür.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import type { OzelSahne } from './index';

/** Havuzun ortası; çanağın ve teknenin su kotu (tarifteki yerle aynı). */
const X = 1.7;
const Z = 1.25;
const CANAK = 0.885;
const TEKNE = 0.43;
const KOL = 8;
const TANE = 13;
const ORTA = 30;
const G = 9.81;

export default function kahvehane(s: SahneOrnek): OzelSahne {
  const N = KOL * TANE + ORTA;
  const geo = new T.SphereGeometry(1, 6, 4);
  const mat = new T.MeshBasicMaterial({ color: '#dfe9ea', transparent: true, opacity: 0.55, depthWrite: false });
  const su = new T.InstancedMesh(geo, mat, N);
  su.frustumCulled = false;
  const hGeo = new T.RingGeometry(0.86, 1, 28).rotateX(-Math.PI / 2);
  const hMat = new T.MeshBasicMaterial({ color: '#e4eeee', transparent: true, opacity: 0.22, depthWrite: false });
  const halka = new T.InstancedMesh(hGeo, hMat, KOL * 2);
  halka.frustumCulled = false;
  const o = new T.Object3D();
  // Çanağın kenarından tekneye inen ince akıntı
  const dusme = Math.sqrt((2 * (CANAK - TEKNE)) / G);
  const yaz = (i: number, x: number, y: number, z: number, r: number, uz: number) => {
    o.position.set(x, y, z);
    o.scale.set(r, r * uz, r);
    o.updateMatrix();
    su.setMatrixAt(i, o.matrix);
  };
  const kare = (_dt: number, t: number) => {
    let i = 0;
    for (let k = 0; k < KOL; k++) {
      const a = ((k + 0.5) / KOL) * Math.PI * 2;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      for (let j = 0; j < TANE; j++) {
        const f = (t * 1.9 + j / TANE + k * 0.137) % 1;
        const q = f * dusme;
        const r = 0.345 + 0.42 * q + 0.004 * Math.sin(j * 7 + k * 3);
        yaz(i++, X + c * r, CANAK + 0.012 - 0.5 * G * q * q, Z + sn * r, 0.0062 + 0.002 * ((j * 5 + k) % 3), 1.6 + 5 * q);
      }
    }
    // Ortadan yükselip çanağa dökülen kısa fıskiye
    for (let j = 0; j < ORTA; j++) {
      const f = (t * 1.35 + j * 0.618) % 1;
      const a = j * 2.399;
      const boy = 0.33 + 0.05 * Math.sin(t * 2.3 + j);
      const y = 4 * boy * f * (1 - f);
      const r = f * (0.07 + 0.07 * ((j * 0.37) % 1));
      yaz(i++, X + Math.cos(a) * r, CANAK + 0.1 + y * (f < 0.5 ? 1 : 1.0) - (f > 0.5 ? (f - 0.5) * 0.2 : 0), Z + Math.sin(a) * r, 0.0065, 1.5);
    }
    su.instanceMatrix.needsUpdate = true;
    for (let k = 0; k < KOL * 2; k++) {
      const a = (((k % KOL) + 0.5) / KOL) * Math.PI * 2;
      const f = (t * 0.8 + k * 0.29) % 1;
      const r = 0.345 + 0.42 * dusme;
      o.position.set(X + Math.cos(a) * r, TEKNE + 0.006 + k * 0.0004, Z + Math.sin(a) * r);
      const b = 0.02 + 0.11 * f;
      o.scale.set(b, 1, b);
      o.updateMatrix();
      halka.setMatrixAt(k, o.matrix);
    }
    halka.instanceMatrix.needsUpdate = true;
  };
  return {
    kur() {
      s.kok.add(su, halka);
      kare(0, 0);
    },
    kare,
    birak() {
      s.kok.remove(su, halka);
      su.dispose();
      halka.dispose();
      geo.dispose();
      mat.dispose();
      hGeo.dispose();
      hMat.dispose();
    },
  };
}
