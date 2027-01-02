// Dareios köprünün başındaki tepede tahtından geçişi izler (Herodotos 4.88: Mandrokles'in adak resmi). Taht ve ayak taburesi
// Persepolis kabartmalarındaki biçimle: düz yüksek arkalık, tornalı ayaklar. Şemsiyeci arkasında durur. Yalnız yeni figürle gelir.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SahneOrnek } from '../sahne';
import type { OzelSahne } from './index';

/** Ayak taburesinin boyu; kadro-ozel.json'da kral bu kadar yukarı oturur */
const TABURE = 0.12;
const OTUR = 0.43 + TABURE;
/** Tornalı ayak: yarıçap, yükseklik (0..1) */
const TORNA = [[0.018, 0], [0.034, 0.02], [0.036, 0.09], [0.02, 0.13], [0.034, 0.2], [0.036, 0.26], [0.022, 0.31], [0.03, 0.4], [0.032, 0.62], [0.022, 0.68], [0.036, 0.75], [0.036, 0.82], [0.026, 0.87], [0.026, 1]] as const;
const ayak = (x: number, z: number, h: number, k = 1) => new T.LatheGeometry(TORNA.map(([r, y]) => new T.Vector2(r * k, y * h)), 12).translate(x, 0, z);
const kutu = (g: number, y: number, d: number, x: number, o: number, z: number) => new T.BoxGeometry(g, y, d).translate(x, o, z);

export default function persKoprusu(s: SahneOrnek): OzelSahne {
  const ek: T.Mesh[] = [];
  const kral = s.kisi?.gruplar.get('dareios')?.kisiler[0];
  const semsiyeci = s.kisi?.gruplar.get('semsiyeci')?.kisiler[0];
  return {
    kur() {
      if (!kral?.yn) return;
      const ahsap = mergeGeometries([
        ...[-1, 1].flatMap((i) => [ayak(i * 0.28, 0.24, OTUR - 0.05), ayak(i * 0.28, -0.2, OTUR - 0.05), kutu(0.045, 0.7, 0.045, i * 0.28, OTUR + 0.3, -0.22), ayak(i * 0.2, 0.34, TABURE - 0.03, 0.8), ayak(i * 0.2, 0.62, TABURE - 0.03, 0.8)]),
        kutu(0.64, 0.055, 0.52, 0, OTUR - 0.05, 0.02),
        kutu(0.56, 0.035, 0.03, 0, 0.2, 0.24),
        kutu(0.56, 0.035, 0.03, 0, 0.2, -0.2),
        kutu(0.03, 0.035, 0.44, 0.28, 0.24, 0.02),
        kutu(0.03, 0.035, 0.44, -0.28, 0.24, 0.02),
        kutu(0.6, 0.07, 0.05, 0, OTUR + 0.63, -0.22),
        kutu(0.54, 0.05, 0.03, 0, OTUR + 0.14, -0.22),
        kutu(0.5, 0.03, 0.36, 0, TABURE - 0.018, 0.48),
      ])!;
      const kumas = mergeGeometries([kutu(0.58, 0.05, 0.46, 0, OTUR - 0.005, 0.03), kutu(0.52, 0.44, 0.018, 0, OTUR + 0.38, -0.212)])!;
      for (const [g, m] of [
        [ahsap, new T.MeshStandardMaterial({ color: '#8a6430', roughness: 0.45, metalness: 0.35 })],
        [kumas, new T.MeshStandardMaterial({ color: '#6a2430', roughness: 0.95 })],
      ] as const) {
        const o = new T.Mesh(g, m);
        o.position.set(kral.x, kral.y - TABURE, kral.z);
        o.rotation.y = kral.r;
        o.castShadow = o.receiveShadow = true;
        s.kok.add(o);
        ek.push(o);
      }
      if (semsiyeci) {
        semsiyeci.x = kral.x - Math.sin(kral.r) * 0.72;
        semsiyeci.z = kral.z - Math.cos(kral.r) * 0.72;
        semsiyeci.hr = semsiyeci.r = kral.r;
      }
    },
    birak() {
      for (const o of ek) {
        o.removeFromParent();
        o.geometry.dispose();
        (o.material as T.Material).dispose();
      }
    },
  };
}
