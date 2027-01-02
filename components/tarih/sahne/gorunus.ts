// Her sahnenin film dili: saatin ışığı, havası, gölgenin ve ışığın rengi. Sahnede yazılmayan değer, mekânın türünden (iç, dış) gelir.
import type { SahneVeri } from './tipler';
import { SINEMA, type SinemaAyar } from './sinema';

type Gorunus = Partial<SinemaAyar> & { an?: Record<string, Partial<SinemaAyar>> };
const DIS: Partial<SinemaAyar> = {
  hava: 0.00008, tavan: 30, uzun: 650, huzme: 1.1, hale: 0.5, ao: 1, aoYaricap: 1.3, parlama: 0.07, esik: 1.1,
  golgeTon: [0.9, 0.97, 1.1], isikTon: [1.04, 1, 0.94], karsit: 1.1, kose: 0.3, poz: 0.94,
};
const IC: Partial<SinemaAyar> = {
  hava: 0.0012, tavan: 60, uzun: 90, huzme: 1.6, hale: 0.22, ao: 1, aoYaricap: 1.2, parlama: 0.07, esik: 1.4,
  golgeTon: [0.92, 0.97, 1.08], isikTon: [1.05, 1, 0.93], karsit: 1.1, kose: 0.34, poz: 0.8, leke: 1,
};
// Renk senaryosu: her sahnenin saati, havası ve iki ana rengi (gölge, ışık). Anlatının sırasıyla.
const SAHNE: Record<string, Gorunus> = {
  // Antik çağ: deniz havası, sıcak taş, açık gök
  'yenikapi-koyu': { hava: 0.00016, tavan: 9, golgeTon: [0.9, 1, 1.04], isikTon: [1.06, 1.01, 0.9], doygun: 1.06 },
  'pers-koprusu': { hava: 0.0001, tavan: 16, golgeTon: [0.87, 0.97, 1.13], isikTon: [1.07, 1, 0.9], karsit: 1.13 },
  'severus-kusatmasi': { hava: 0.00013, tavan: 40, huzme: 1.4, golgeTon: [0.92, 0.95, 1.08], isikTon: [1.09, 0.99, 0.86], karsit: 1.15, doygun: 0.97, kose: 0.38 },
  // Nova Roma: beyaz mermer, serin gölge
  'forum-330': { hava: 0.00005, golgeTon: [0.88, 0.97, 1.13], isikTon: [1.04, 1, 0.94], parlama: 0.09 },
  'dikilitas-390': { hava: 0.00009, golgeTon: [0.9, 0.97, 1.1], isikTon: [1.06, 1, 0.91] },
  hipodrom: { hava: 0.00012, tavan: 22, golgeTon: [0.92, 0.97, 1.08], isikTon: [1.07, 1, 0.89], karsit: 1.13 },
  'kara-surlari-447': { hava: 0.00007, golgeTon: [0.9, 0.98, 1.09], isikTon: [1.04, 1, 0.94] },
  nika: { hava: 0.00007, tavan: 60, huzme: 1.5, golgeTon: [0.92, 0.96, 1.08], isikTon: [1.06, 0.99, 0.9], karsit: 1.18, parlama: 0.13, esik: 0.9, kose: 0.42 },
  'ayasofya-537': { hava: 0.00014, tavan: 35, golgeTon: [0.95, 0.98, 1.05], isikTon: [1.07, 1, 0.9], karsit: 1.13 },
  'ayasofya-ic': { hava: 0.0013, tavan: 80, hale: 0.14, huzme: 2.6, poz: 0.66, aoYaricap: 1.6, parlama: 0.06, esik: 2, golgeTon: [0.9, 0.97, 1.12], karsit: 1.12, yansima: 1.6, zemin: 0.5, puruz: 0.05 },
  yerebatan: { poz: 0.95, doygun: 0.72, golgeTon: [0.88, 1, 1.08], isikTon: [1.02, 1, 0.95], hale: 0.4, karsit: 1.16, kose: 0.45 },
  'veba-542': { hava: 0.0006, tavan: 14, huzme: 0.8, golgeTon: [0.94, 1, 1.05], isikTon: [1, 1.01, 0.97], doygun: 0.8, karsit: 1.08, kose: 0.42 },
  // Orta Bizans: altın, mor, mum ışığı
  'rum-atesi': { hava: 0.00016, tavan: 22, golgeTon: [0.88, 0.95, 1.14], isikTon: [1.1, 0.99, 0.85], karsit: 1.14, parlama: 0.1, esik: 1.2, kose: 0.38, poz: 0.78 },
  'theodosius-limani': { hava: 0.0002, tavan: 20, golgeTon: [0.9, 0.98, 1.08], isikTon: [1.04, 1, 0.93], doygun: 0.96 },
  magnaura: { golgeTon: [0.96, 0.94, 1.08], isikTon: [1.08, 1, 0.87], yansima: 1.1, zemin: 0.7, puruz: 0.05, parlama: 0.09 },
  runler: { hava: 0.0009, poz: 0.86, golgeTon: [0.94, 0.95, 1.08], isikTon: [1.09, 1, 0.86], hale: 0.26, yansima: 1, zemin: 0.75, puruz: 0.06 },
  'aforoz-1054': { golgeTon: [0.92, 0.95, 1.1], isikTon: [1.07, 1, 0.89], yansima: 1.1, zemin: 0.7, puruz: 0.05 },
  'pantokrator-hastanesi': { golgeTon: [0.93, 0.98, 1.06], isikTon: [1.05, 1, 0.92] },
  'hacli-1204': { hava: 0.00015, tavan: 45, golgeTon: [0.9, 0.96, 1.1], isikTon: [1.06, 0.99, 0.9], karsit: 1.15, doygun: 0.97, kose: 0.38 },
  'atlar-1204': { hava: 0.00018, golgeTon: [0.92, 0.97, 1.08], isikTon: [1.05, 1, 0.92], doygun: 0.97 },
  'kariye-1320': { golgeTon: [0.93, 0.96, 1.08], isikTon: [1.07, 1, 0.88] },
  // 1452–1453: gerilen gök, kor ve çelik mavisi
  'rumeli-hisari': { hava: 0.00012, tavan: 35, uzun: 700, hale: 0, poz: 0.92, aoYaricap: 1.4, parlama: 0.06, esik: 1.6, karsit: 1.12 },
  'halic-zinciri': { hava: 0.00008, tavan: 26, golgeTon: [0.86, 0.96, 1.15], isikTon: [1.05, 1, 0.92], karsit: 1.14 },
  'karadan-gemiler': { hava: 0.00011, tavan: 28, uzun: 700, parlama: 0.1, esik: 0.8, golgeTon: [0.86, 0.96, 1.16], isikTon: [1.06, 1, 0.92], karsit: 1.06, kose: 0.32, poz: 1.28, doygun: 0.84 },
  'lagim-savasi': { golgeTon: [0.96, 0.94, 1.02], isikTon: [1.12, 0.99, 0.82], hale: 0.1, karsit: 1.18, kose: 0.5 },
  'son-saldiri': { hava: 0.00018, tavan: 40, huzme: 1.6, golgeTon: [0.88, 0.93, 1.16], isikTon: [1.13, 0.98, 0.83], karsit: 1.18, parlama: 0.13, esik: 0.8, kose: 0.42 },
  // Klasik Osmanlı: çini mavisi, bal rengi ışık
  'deprem-1509': { hava: 0.00022, tavan: 25, huzme: 1.4, golgeTon: [0.95, 0.97, 1.05], isikTon: [1.06, 1, 0.9], doygun: 0.88 },
  'suleymaniye-santiye': { hava: 0.00006, golgeTon: [0.88, 0.97, 1.13], isikTon: [1.06, 1, 0.91] },
  'suleymaniye-ic': { golgeTon: [0.91, 0.97, 1.1], isikTon: [1.05, 1, 0.92], huzme: 2 },
  'kahvehane-1555': { hava: 0.0024, poz: 0.95, golgeTon: [0.94, 0.97, 1.06], isikTon: [1.06, 1, 0.9], doygun: 0.94, huzme: 3.2, hale: 0.3 },
  kubbealti: { golgeTon: [0.9, 0.98, 1.1], isikTon: [1.06, 1, 0.9] },
  'topkapi-mutfak': { poz: 1, golgeTon: [0.97, 0.98, 1.05], isikTon: [1.04, 1, 0.92], karsit: 1.05, doygun: 0.84, huzme: 2.4, hale: 0.12 },
  rasathane: { hava: 0.00006, tavan: 20, uzun: 400, golgeTon: [0.84, 0.95, 1.2], isikTon: [1.08, 1, 0.88], hale: 0.45, karsit: 1.12 },
  'senlik-1582': { hava: 0.00007, golgeTon: [0.9, 0.97, 1.1], isikTon: [1.06, 1, 0.91], doygun: 1.08 },
  'deprem-1766': { hava: 0.0004, tavan: 25, golgeTon: [0.95, 0.97, 1.05], isikTon: [1.05, 1, 0.91], doygun: 0.9 },
  // XIX. yüzyıl: is, gaz lambası, buhar
  'vaka-i-hayriye': { hava: 0.00015, tavan: 35, huzme: 1.4, golgeTon: [0.95, 0.97, 1.06], isikTon: [1.04, 1, 0.94], karsit: 1.16, doygun: 0.95, kose: 0.4 },
  'selimiye-hastanesi': { poz: 1.75, golgeTon: [0.9, 0.98, 1.12], isikTon: [1.05, 1, 0.91], hale: 0.4, kose: 0.4, karsit: 1.04, doygun: 0.86 },
  'galata-koprusu': { hava: 0.00012, tavan: 30, golgeTon: [0.93, 0.98, 1.06], isikTon: [1.04, 1, 0.92], doygun: 0.94 },
  'tunel-1875': { poz: 0.95, golgeTon: [0.96, 0.98, 1.04], isikTon: [1.04, 1, 0.92], karsit: 1.05 },
  bedesten: { poz: 1.5, golgeTon: [1, 0.98, 1.0], isikTon: [1.05, 1, 0.91], karsit: 1.03, huzme: 2.8, doygun: 0.9 },
  'orient-express': { hava: 0.0003, tavan: 30, huzme: 1.5, golgeTon: [0.9, 0.95, 1.12], isikTon: [1.1, 1, 0.85], karsit: 1.13, parlama: 0.1 },
};
const bellek = new Map<string, SinemaAyar>();
export function gorunus(v: SahneVeri, an?: string): SinemaAyar {
  const k = `${v.id}|${an ?? ''}`;
  let a = bellek.get(k);
  if (!a) {
    const { an: anlar, ...s } = SAHNE[v.id] ?? {};
    // Kapalı yerde ışın kısa yol alır: küçük odanın havası daha yoğun tutulur ki huzme görünsün
    const ic = v.gok.ic ? { ...IC, hava: Math.min(0.006, Math.max(0.0009, 0.05 / v.yaricap)) } : DIS;
    bellek.set(k, (a = { ...SINEMA, ...ic, ...s, ...(an ? anlar?.[an] : undefined) }));
  }
  return a;
}
