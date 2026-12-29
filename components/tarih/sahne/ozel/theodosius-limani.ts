// Theodosius Limanı: hamallar tekneden amforayla çıkar, istife bırakır, eli boş döner. Sandaldaki kürekçiler sandalla gider.
import type { SahneOrnek } from '../sahne';
import type { Kalabalik } from '../kalabalik';
import type { OzelSahne } from './index';

type Kisi = Kalabalik['kisiler'][number];
interface Hamal {
  q: Kisi;
  yuk: string;
  hiz: number;
  toplam: number;
  /** Bir önceki karede bulunduğu yarı: 0 dolu gidiş, 1 boş dönüş */
  yari: number;
  bekle: number;
}
const GRUP = ['hamal1', 'hamal2', 'hamal3'];
/** Yük alırken ve bırakırken duraklama (sn) */
const DUR = 1.9;
/** Kürekçinin sandaldaki yeri: baştan kıça, yükseklik */
const OTURAK = [
  [0.75, 0.02],
  [-0.7, 0.02],
] as const;

export default function theodosiusLimani(s: SahneOrnek): OzelSahne {
  const hamallar: Hamal[] = [];
  const sandal = s.hareketli.get('sandal')?.[0];
  const kurekci = s.kisi?.gruplar.get('kurekci')?.kisiler ?? [];
  return {
    kur() {
      for (const ad of GRUP) {
        const g = s.kisi?.gruplar.get(ad);
        if (!g) continue;
        for (const q of g.kisiler) hamallar.push({ q, yuk: q.aks ?? '', hiz: q.hiz, toplam: g.toplam, yari: -1, bekle: 0 });
      }
    },
    kare(dt) {
      for (const h of hamallar) {
        const { q } = h;
        const yari = Math.floor(q.s / h.toplam) % 2;
        if (h.yari < 0) {
          h.yari = yari;
          q.aks = yari ? null : h.yuk;
        } else if (h.bekle > 0) {
          h.bekle -= dt;
          // Eğilmişken yük el değiştirir
          if (h.bekle < DUR * 0.5) q.aks = yari ? null : h.yuk;
          if (h.bekle <= 0) {
            q.hiz = h.hiz;
            s.kisi?.hareket(q, 'yuru', 0.35);
          }
        } else if (yari !== h.yari) {
          h.yari = yari;
          h.bekle = DUR;
          q.hiz = 0;
          s.kisi?.hareket(q, 'egil', 0.3);
        }
      }
      if (sandal) {
        const p = sandal.kok.position;
        const r = sandal.kok.rotation.y;
        for (let i = 0; i < kurekci.length; i++) {
          const q = kurekci[i]!;
          const o = OTURAK[i % 2]!;
          q.x = p.x + Math.sin(r) * o[0];
          q.z = p.z + Math.cos(r) * o[0];
          q.y = p.y + o[1];
          q.hr = q.r = r + Math.PI;
        }
      }
    },
  };
}
