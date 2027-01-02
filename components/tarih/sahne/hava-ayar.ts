// Havanın sahneye göre ayarı: benzetim alevi ve ışın yürütülen duman, sahne verisindeki (sahne.json) ölçülerden başka boy, yer ve
// yoğunluk ister. Düzeltme burada, veri okunurken yapılır; veri dosyaları yeniden üretilmez.
import type { HavaTanim, SahneVeri, V3 } from './tipler';

type Duzelt = (o: HavaTanim) => HavaTanim | HavaTanim[];
const tasi = (L: V3[], x: number, y: number, z: number): V3[] => L.map((p) => [p[0] + x, p[1] + y, p[2] + z]);

const HAVA: Record<string, Duzelt> = {
  nika: (o) => {
    if (o.tur !== 'ates') return o;
    // Kilise: çatıdan çıkan alev nefin eninde kalır, pencereler açık kalır
    if (o.boy === 23) return { ...o, boy: 18, parlak: 4, ruzgar: [-0.16, 0, -0.1], yerler: [[-118, 41, 256], [-109, 43, 257], [-98, 40, 256], [-88, 43, 257], [-78, 40, 256], [-104, 41, 268], [-84, 41, 268]] };
    if (o.boy === 9) return { ...o, boy: 6.5, parlak: 4 };
    if (o.boy === 11) return { ...o, boy: 7.5, parlak: 2.4 };
    // Barikat: ateş yığının ekseni boyunca, tahtaların arasından
    if (o.boy === 1.7) return { ...o, boy: 1.5, parlak: 0.9, ruzgar: [-0.12, 0, -0.1], yerler: [[-33.72, 0.42, -29.95], [-33.3, 0.62, -30.95], [-33.62, 0.55, -31.5], [-33.2, 0.6, -32.1], [-33.1, 0.4, -33]] };
    return { ...o, boy: 1.4, parlak: 2.6 };
  },
  'severus-kusatmasi': (o) => {
    if (o.tur !== 'ates' || o.boy !== 3.1) return o;
    return [
      { ...o, boy: 3, parlak: 3.2, ruzgar: [0.08, 0, 0.2], yerler: [[-9.5, 11.5, -36], [-10.6, 11.5, -35.2], [-8.5, 11.4, -36.8], [-10, 11.3, -37], [-9, 11.4, -35]] },
      { ...o, boy: 1.7, parlak: 2.6, ruzgar: [0.08, 0, 0.2], yerler: [[-6.3, 0.4, -30.9], [-6.9, 0.3, -31.5], [-5.7, 0.3, -30.3]] },
    ];
  },
  'son-saldiri': (o) => {
    if (o.tur !== 'duman') return o;
    // Toz ve barut dumanı yere yakın, yoğun ve alçak kalır; yangın sütunları ince ve koyu çıkar, göğü kaplayan yumuşak leke olmaz
    if (o.ad === 'toz') return { ...o, boyut: [0.7, 2.3], hiz: 0.3, omur: 8, yogun: 0.24 };
    if (o.ad === 'barut') return { ...o, boyut: [1.2, 4.6], hiz: 0.28, yogun: 0.2 };
    return o.omur === 9 ? { ...o, boyut: [0.35, 2], hiz: 1.9, yogun: 0.55 } : o;
  },
  // Topların ardından su üstünde kalan duman: geniş ve ince pus yerine, seçilen ak kümeler
  'halic-zinciri': (o) => (o.ad === 'savas-duman' ? { ...o, boyut: [1.8, 7.5], yogun: 0.34, renk: '#d2cdc4' } : o),
  'vaka-i-hayriye': (o) => {
    if (o.tur !== 'ates') return o;
    // Pencere ateşi açıklığın eninde kalır, duvardan dışa ve yukarı yalar
    if (o.boy === 1.9) {
      const on = (o.yerler ?? []).filter((p) => p[2] > -7);
      const yan = (o.yerler ?? []).filter((p) => p[2] <= -7);
      return [
        { ...o, boy: 1.18, ruzgar: [-0.06, 0, 0.14], yerler: [...tasi(on, 0, 0.05, 0.02), ...tasi(on, 0.1, 0.85, 0.12)] },
        { ...o, boy: 1.18, ruzgar: [-0.16, 0, 0.03], yerler: [...tasi(yan, -0.02, 0.05, 0), ...tasi(yan, -0.12, 0.85, 0.1)] },
      ];
    }
    return o.boy === 1.25 ? o : { ...o, boy: (o.boy ?? 3) * 0.86 };
  },
  'orient-express': (o) => {
    // Silindir muslukları: buhar yere koşut fışkırır, yakında sık ve ak, birkaç saniyede dağılır
    if (o.ad !== 'silindir') return o;
    const z = Math.sign(o.ruzgar?.[2] ?? -1);
    return { ...o, renk: '#fbfbfa', yogun: 1.5, omur: 3.4, hiz: 0.62, boyut: [0.2, 1.75], atil: [-0.15, 0, z * 1.15], ruzgar: [-0.3, 0, z * 0.1] };
  },
};
/** Açık havada, geniş bakışlı sahnelerde ışın yürütülen bulutlar; ötekilerde gök fotoğrafının bulutları canlanır. */
const BULUT = new Set(['dikilitas-390', 'forum-330', 'hipodrom', 'deprem-1509']);

export function havaAyar(v: SahneVeri): HavaTanim[] {
  const f = HAVA[v.id];
  return f ? v.hava.flatMap(f) : v.hava;
}
export function bulutSec(v: SahneVeri): SahneVeri['gok']['bulut'] {
  const b = v.gok.bulut;
  return b !== false && BULUT.has(v.id) ? { tur: 'hacim', ...b } : b;
}
