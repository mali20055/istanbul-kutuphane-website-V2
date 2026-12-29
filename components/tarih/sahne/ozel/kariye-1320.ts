// Kariye, ~1320: iskelenin kolundaki makara harç kovasını yukarı çeker, bekler, boş kovayı indirir.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';

const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// Makara ve ipi çekenin elleri (modeller/kariye-ic iskele-1, sahnedeki 'ceken' ile aynı)
const MAKARA = new T.Vector3(0.43, 4.68, 1.88);
const EL = new T.Vector3(0.56, 1.34, 2.03);
const TUR = 26;
const ALT = 0.56;
const UST = 3.52;

export default function kur(s: SahneOrnek) {
  const Y = new T.Vector3(0, 1, 0);
  const a = new T.Vector3();
  const b = new T.Vector3();
  const w = new T.Vector3();
  let cekiyor = true;

  const ger = (o: T.Object3D | undefined, p: T.Vector3, q: T.Vector3) => {
    if (!o) return;
    w.copy(q).sub(p);
    const L = w.length();
    o.position.copy(p);
    o.scale.set(1, L, 1);
    o.quaternion.setFromUnitVectors(Y, w.divideScalar(L));
  };

  return {
    kare(dt: number, t: number) {
      const kova = s.hareketli.get('kova')?.[0]?.kok;
      const [i0, i1] = s.hareketli.get('ip') ?? [];
      if (!kova) return;
      const c = (t + 6) % TUR;
      // Çekiş kol kol ilerler: her hamlede biraz yükselir
      const u = yum(c, 1, 14);
      const y = ALT + (UST - ALT) * (u + 0.012 * Math.sin(c * 4.8) * yum(c, 1, 2) * (1 - yum(c, 13, 14))) - (UST - ALT) * yum(c, 18.5, 24.5);
      const sal = 0.035 * Math.sin(t * 1.7) * (1 - 0.6 * u);
      kova.position.set(MAKARA.x - 0.085 + sal, y, MAKARA.z + sal * 0.6);
      kova.rotation.y = Math.sin(t * 0.6) * 0.5;
      ger(i0?.kok, kova.position, a.set(MAKARA.x - 0.085, MAKARA.y, MAKARA.z));
      ger(i1?.kok, b.set(EL.x, EL.y + 0.05 * Math.sin(c * 2.4) * (cekiyor ? 1 : 0), EL.z), a.set(MAKARA.x + 0.085, MAKARA.y, MAKARA.z));
      const is = c < 14.3 || (c > 18 && c < 24.8);
      const g = s.kisi?.gruplar.get('ceken');
      if (g && dt > 0 && is !== cekiyor) {
        cekiyor = is;
        g.yap(is ? 'cek' : 'tut', { gecis: 0.5 });
      }
    },
  };
}
