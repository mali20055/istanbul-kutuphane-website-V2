// Theodosius Limanı (bugünkü Yenikapı), 9. yüzyıl dolayları. X doğu, −Z kuzey (şehir), +Z güney (mendirek ve Marmara). Rıhtım yüzü z = 0, üst kot 1,72; deniz y = 0.
// Tekneler rıhtıma kıçtan bağlı: model başı +Z'ye bakar, merkez z = 6,2; iskele tahtası ve palamar modelin içinde. Hamalların yükü ve sandal: components/tarih/sahne/ozel/theodosius-limani.ts
import { rastgele, fbm, yumusak, dizi, serp, kar } from '../ortak.mjs';
const f = rastgele(912), M = '#theodosius-limani/', R = 1.72;
/** Kuzey kıyı çizgisi: ortada rıhtım (z = 0), batıda kumsal güneye döner, doğuda burun limanın ağzına uzanır */
const kiyi = (x) => (x < -28 ? 5 + 0.0029 * (-28 - x) ** 2 : x > 92 ? 58 * yumusak(x, 118, 222) : 0) + (x < -30 || x > 94 ? 3 * (fbm(x / 26, 3) - 0.5) : 0);
const h = (x, z) => {
  if (z > 143 && z < 159 && x < 128) return z < 145 || z > 157 ? -0.6 : 1.1; // mendireğin dolgusu
  const d = kiyi(x) - z, rih = x > -28 && x < 92;
  if (rih && d > -1 && d < 5) return d < 2 ? -1.6 : kar(-1.6, R - 0.03, yumusak(d, 2, 5));
  if (d < 0) return -0.12 - 1.5 * yumusak(-d, 0, 5) - 2.4 * yumusak(-d, 4, 26);
  const kum = rih ? R - 0.03 : -0.12 + (R + 0.08) * yumusak(d, 0, 8);
  return kum + 24 * yumusak(-z, 52, 340) * (0.75 + 0.6 * (fbm(x / 190, z / 170, 3, 6) - 0.5)) + (z < -40 ? 1.2 * (fbm(x / 40, z / 40, 3, 2) - 0.5) : 0);
};
const tk = (m, x, o = {}) => ({ m: M + m, x, y: 0, z: 6.2, ...o });
const EV = ['3/ev-iki-katli-gurfeli/balkonlu', '3/ev-tek-katli-yigma/avlulu', '3/ev-uzun-besik-catili/sokak', '2/ev7-avlu'], YE = '3/ev-uzun-besik-catili/sokak';
/** İskele tahtasından ambara giden hamal yolu; bx: teknenin x'i */
const yol = (bx, ...son) => [[bx + 0.2, 3.75, 0.92], [bx + 0.44, 2.8, 1.34], [bx + 0.44, -0.7, 1.82], ...son.map(([x, z]) => [x, z, R])];
const boy = (Y) => Y.slice(1).reduce((t, q, i) => t + Math.hypot(q[0] - Y[i][0], q[1] - Y[i][1]), 0);
const Y1 = yol(2, [3.0, -2.6], [6.0, -6.6], [6.4, -10.8]), Y2 = yol(8, [9.0, -2.8], [12.6, -7.4], [13.2, -11.2]), Y3 = yol(20, [20.6, -3], [22.4, -7.5], [22.6, -11.2]);
const hamal = (ad, Y, kim, yuk, tohum, n = 3) => ({ ad, kim, n, yol: Y, sira: 1, aralik: (2 * boy(Y)) / n, dongu: 'gitgel', hiz: 0.95, aksesuar: [yuk], tohum, klipler: ['egil', 'dur'] });

export default {
  id: 'theodosius-limani', ad: 'Theodosius Limanı', tarih: '9. yüzyıl dolayları', odak: [6, 0], yaricap: 40, yakinMenzil: 48, ortaMenzil: 130,
  gok: { hdr: 'kapali', gunes: { az: 252, yuk: 26, guc: 8.5, renk: '#ffdcae' }, siddet: 0.62, sis: { renk: '#7f8b95', uzak: 1300, tavan: 320 }, pozlama: 0.72 },
  zemin: { kare: [-66, -46, 96, 16], adim: 1, uzak: 1500, buyume: 1.16, h, kat: ['kuru-toprak', 'kiyi', 'ot', 'tas-yol'], olcek: [3.2, 3, 3.4, 3],
    agirlik: (x, z, y) => { const n = fbm(x / 8, z / 8, 3, 4), d = kiyi(x) - z; return [0.8 + 0.5 * n, 3 * (1 - yumusak(y, 0.9, 1.75)), (x > -30 && x < 94 ? 1.5 * yumusak(-z, 34, 60) : 2.6 * yumusak(d, 15, 34)) * yumusak(n, 0.3, 0.55), x > -30 && x < 94 && d > 0 && z > -13.5 ? 2.2 * yumusak(n, 0.3, 0.5) : 0]; } },
  deniz: { y: 0, dalga: 0.13, yon: 20, renk: '#16323a', sig: '#4c6f68', berrak: 0.34, yansima: true },
  yapilar: () => [
    ...[-16, 8, 32, 56, 80].map((x) => ({ m: '2/liman-rihtimi', x, y: 0, z: 0, modul: false })),
    { m: '2/liman-rihtimi-iskele', x: 32, y: 0.3, z: 0.1, lod: 'yakin' },
    // Rıhtımdaki tekneler
    tk('tekne', 2), tk('tekne-tahil', 8), tk('tekne', 14, { sx: -1 }), tk('tekne', 20),
    ...[44, 50, 56, 68, 80].map((x) => tk('tekne-dolu', x, { lod: 'orta' })),
    // İskelenin iki yanı
    { m: M + 'tekne-yelkenli', x: 28.4, y: 0, z: 19, r: 2, lod: 'yakin' }, { m: M + 'tekne-dolu', x: 36.6, y: 0, z: 14.5, r: 0, lod: 'orta' }, { m: M + 'tekne-yelkenli', x: 35.7, y: 0, z: 25.5, r: 180, lod: 'yakin' },
    { m: M + 'tekne-dolu', x: 72, y: 0, z: 58, r: 210, s: 1.4, lod: 'orta' }, { m: M + 'tekne-dolu', x: 112, y: 0, z: 88, r: 190, s: 1.6, lod: 'orta' },
    // Eski kazıklar
    { m: M + 'kaziklar', x: -9.5, y: 0, z: 10.5, r: 4 }, { m: M + 'kaziklar', x: -20, y: 0, z: 14, r: -8 }, { m: M + 'kaziklar', x: 40.5, y: 0, z: 36, r: 80 }, { m: M + 'kaziklar', x: 62, y: 0, z: 24, r: 12 },
    // Onarım yeri
    { m: M + 'kizak', x: -43, z: -5.5, r: 8 },
    { m: '2/ambar-horreum-uzun', x: 22, y: R - 0.02, z: -22.2, lod: 'yakin' }, { m: '2/ambar-horreum-uzun', x: 108, y: R - 0.02, z: -24, lod: 'yakin' },
    { m: YE, x: -29, z: -20, r: 0, lod: 'orta' }, { m: YE, x: -43, z: -23, r: 7, lod: 'orta' }, { m: YE, x: -58, z: -21, r: -6, lod: 'orta' }, { m: YE, x: -74, z: -22, r: 184, lod: 'orta' }, { m: YE, x: -33, z: -38, r: 92, lod: 'orta' }, { m: YE, x: -52, z: -40, r: 180, lod: 'orta' },
    // Mendirek ve deniz suru
    ...dizi(8, (i) => ({ m: '3/deniz-surlari/marmara', x: -238 + i * 48, y: 0, z: 151, lod: 'orta' })), { m: '2/limanlar-halic-mendirek', x: 120, y: 0, z: 151, lod: 'orta' },
    ...dizi(5, (i) => ({ m: '2/limanlar-halic-mendirek', x: -258 + i * 70, y: 0, z: 151, lod: 'orta' })),
    ...dizi(5, (i) => ({ m: '3/deniz-surlari/marmara', x: 232 + i * 47, y: 0, z: 61 + i * 1.5, lod: 'orta' })),
    { m: '3/hagios-andreas-krisei', x: -86, z: -120, r: 90, dy: -0.8, lod: 'uzak' }, { m: '3/hagios-andreas-krisei', x: 250, z: -40, r: 90, dy: -0.8, lod: 'uzak' },
    ...serp({ alan: [-330, -350, 460, 44], n: 700, ara: 15.5, tohum: 5, uygun: (x, z) => (Math.hypot(x + 86, z + 120) < 24 || Math.hypot(x - 250, z + 40) < 24 || (x > -84 && x < 160 && z > (x < -20 ? -56 : -46)) || z > kiyi(x) - 16 ? 0 : 0.42 + 0.5 * yumusak(fbm(x / 110, z / 110, 3, 2), 0.35, 0.6)) }).map((p) => ({ m: EV[Math.floor(p.u * 4)], x: p.x, z: p.z, r: (p.v - 0.5) * 60 + (p.u > 0.5 ? 0 : 90), s: 0.95 + p.v * 0.2, dy: -0.7, lod: 'uzak' })),
  ],
  esya: () => [
    { m: M + 'istif', x: 4.4, y: R, z: -4.7, r: 90 }, { m: M + 'istif', x: 8.0, y: R, z: -10.9, r: 4 }, { m: M + 'istif', x: 16.6, y: R, z: -5.0, r: 84 }, { m: M + 'istif', x: 49, y: R, z: -5, r: 96 },
    { m: M + 'istif-b', x: 0.9, y: R, z: -2.7, r: 14 }, { m: M + 'istif-b', x: 24.4, y: R, z: -5.2, r: 80 }, { m: M + 'istif-b', x: 32.9, y: 1.62, z: 9, r: 90 },
    { m: '1/amfora-ve-ticaret-cuval', x: 11.4, y: R, z: -4.4, r: 78 }, { m: '1/amfora-ve-ticaret-cuval', x: 14.4, y: R, z: -11, r: 6 }, { m: '1/amfora-ve-ticaret-cuval', x: 26.5, y: R, z: -10.6, r: 0 },
    { m: M + 'kereste', x: -36.4, z: -9.0, r: 10 }, { m: M + 'kereste', x: -50.5, z: -7, r: -8 }, { m: '@3-kazan', x: -36.6, z: -2.2 }, { m: '@3-zift', x: -37.5, z: -2.9, r: 40 }, { m: '@3-zift', x: -40.4, z: -4.2, r: 140 },
    { m: '@3-kazan', x: 18.3, y: R, z: -3.0 }, { m: '@3-zift', x: 17.7, y: R, z: -2.2, r: 20 },
    { m: '1/balik-tuzlama-bos', x: -15, y: R, z: -4.6, r: 8, lod: 'yakin' }, { m: '1/balik-tuzlama-bos', x: 29, y: R, z: -4.4, r: 90, lod: 'yakin' }, { m: '1/balik-tuzlama-bos', x: -33.2, z: -0.6, r: 62, lod: 'yakin' }, { m: '1/kup-amfora-sepet', x: 23.0, y: R, z: -2.1, r: 0 }, { m: '1/kup-amfora-sepet', x: -12.4, y: R, z: -2.2, r: 50 },
    { m: '@3-liman-kayigi', x: -56, z: 4.4, r: 20, dy: 0.1 }, { m: '@3-liman-kayigi', x: -33.6, z: 4.6, r: -14, dy: 0.1 },
    { m: '!2-araba-iki-teker', x: 1.0, y: R, z: -11.2, r: 78 }, { m: '0/fici', x: -3.2, y: R, z: -11.4 }, { m: '0/fici', x: -4.1, y: R, z: -11.2, r: 40 },
  ],
  agac: () => [
    ...serp({ alan: [-330, -350, 460, 44], n: 330, ara: 9, tohum: 14, uygun: (x, z) => ((x > -88 && x < 160 && z > -48) || z > kiyi(x) - 8 ? 0 : yumusak(fbm(x / 60, z / 60, 3, 9), 0.42, 0.62)) }).map((p) => ({ m: f.sec(['0/servi-olgun', '0/fistik-cami-olgun', '0/zeytin', '0/zeytin']), x: p.x, z: p.z, r: p.a, s: 0.7 + p.u * 0.5, dy: -0.4, lod: 'uzak' })),
    { m: '0/zeytin', x: -33, z: -13.4, s: 0.9 }, { m: '0/fistik-cami-olgun', x: -56, z: -13, s: 0.8 },
  ],
  cim: () => serp({ alan: [-120, -62, -24, 12], n: 5200, ara: 0.34, tohum: 21, uygun: (x, z) => { const d = kiyi(x) - z; return d < 13 || (x > -62 && z > -14 && Math.hypot(x + 43, z + 5) < 11) ? 0 : yumusak(d, 13, 24) * yumusak(fbm(x / 5, z / 5, 3, 4), 0.42, 0.62) * (x > -30 && z > -14 ? 0 : 1); } }).map((p) => ({ x: p.x, z: p.z, s: 0.5 + p.u * 0.7, t: Math.floor(p.v * 4) })),
  hareketli: [
    { m: M + 'tekne-yelkenli', ad: 'gelen', lod: 'orta', x: 150, y: 0, z: 116, yuz: 1, yol: [[262, 128, 0], [196, 112, 0], [150, 92, 0], [96, 66, 0], [58, 58, 0]], hiz: 1.15, dongu: 'gitgel', bas: 60 },
    { m: M + 'tekne-bos', ad: 'demirli', x: 24, y: 0, z: 74, r: 160, s: 1.35, yuz: 1, lod: 'orta' },
    { m: '2/kayik-sandal', ad: 'sandal', x: 14, y: 0, z: 22, yuz: 0.7, kurek: { en: 0.95, sn: 2.8, aci: 18, kalk: 0.12 }, yol: [[24, 62, 0], [20, 40, 0], [10, 24, 0], [-2, 21, 0], [-26, 30, 0]], hiz: 0.75, dongu: 'gitgel', bas: 34 },
    { m: '%1/tasima/okuz-zahire', ad: 'araba', x: 0, y: R, z: -9.4, yol: [[96, -9.2, R], [40, -9.2, R], [-20, -9.2, R], [-34, -12.2], [-64, -14.4]], hiz: 0.7, bas: 58 },
  ],
  aksesuar: { amfora: { m: M + 'amfora', kemik: 'sirt', yer: [-0.17, 0.72, 0.1], don: [74, 0, 0] }, cuval: { sekil: 'cuval', kemik: 'sirt', renk: '#a08a62' }, cekic: { sekil: 'cekic', kemik: 'elSag' }, balta: { sekil: 'balta', kemik: 'elSag' }, firca: { sekil: 'firca', kemik: 'elSag' }, sopa: { sekil: 'sopa', kemik: 'elSag' }, sepet: { sekil: 'sepet', kemik: 'elSag' } },
  kalabalik: () => [
    hamal('hamal1', Y1, ['2-denizci-hamal', '2-insaat-iscisi', '1-kole'], 'amfora', 3), hamal('hamal2', Y2, ['2-insaat-iscisi', '3-bostanci-koylu', '2-denizci-hamal'], 'cuval', 8), hamal('hamal3', Y3, ['1-kole', '2-denizci-hamal'], 'amfora', 12),
    { ad: 'ambarci', kim: ['2-denizci-hamal', '1-kole', '2-insaat-iscisi'], yerler: [[1.5, 5.0, 40, 0.16], [2.65, 5.5, 250, 0.16], [7.6, 5.2, 60, 0.4], [20.6, 5.0, 200, 0.16]], yap: 'egil' },
    { ad: 'kaptan', kim: '1-tuccar-gemici', yerler: [[1.4, 3.35, 170, 0.92], [14.4, 3.2, 200, 0.92]], yap: 'dur' },
    { ad: 'yazici', kim: '2-muhasebeci', yerler: [[5.6, -1.7, -50, R]], yap: 'dur' }, { ad: 'gumrukcu', kim: '1-tuccar-gemici', yerler: [[6.7, -2.4, -62, R]], yap: 'dur', renk: '#b9c4d6' },
    { ad: 'kesis', kim: '3-kesis-rahibe', yerler: [[0.2, -4.3, 62, R]], yap: 'dur' }, { ad: 'tuccar', kim: '2-zanaatkar-dukkanci', yerler: [[1.1, -4.9, -40, R]], yap: 'dur', renk: '#d9c3a0' },
    { ad: 'istifci', kim: ['2-insaat-iscisi', '1-kole'], yerler: [[5.9, -5.2, -95, R], [12.7, -5.0, -80, R], [15.4, -4.2, 100, R]], yap: 'egil' },
    { ad: 'ziftci', kim: '2-zanaatkar-dukkanci', yerler: [[18.9, -2.3, -120, R]], yap: 'is', aksesuar: ['sopa'] },
    { ad: 'balikci', kim: '3-balikci', yerler: [[24.2, -1.6, -110, R], [-12.6, -3.2, -150, R], [33.0, 22.5, 70, 1.62], [-31.8, 1.4, 200]], yap: 'is' },
    { ad: 'musteri', kim: ['2-kadin-yoksul', '2-zanaatkar-dukkanci'], yerler: [[22.0, -3.6, 70, R], [21.6, -2.3, 120, R]], yap: 'dur' }, { ad: 'agci', kim: '3-sepetci', yerler: [[-15.4, -2.6, 170, R]], yap: 'is' },
    { ad: 'iskeleci', kim: ['2-denizci-hamal', '1-kole', '1-tuccar-gemici', '3-balikci'], n: 4, yol: [[32, -7, R], [32, 0, 1.68], [32, 26, 1.62]], sira: 1, aralik: 16.6, dongu: 'gitgel', hiz: 0.85, aksesuar: ['cuval', 'sepet'], oran: 0.6, tohum: 21 },
    { ad: 'yoldan', kim: ['2-zanaatkar-dukkanci', '2-kadin-yoksul', '3-bostanci-koylu', '3-kesis-rahibe', '2-denizci-hamal', '1-tuccar-gemici', '3-balikci'], n: 13, yol: [[92, -7.9, R], [40, -8.1, R], [-6, -8.0, R], [-26, -8.6, R], [-34, -13.4], [-64, -16]], yay: 0.7, dongu: 'gitgel', hiz: 0.85, tohum: 33 },
    { ad: 'ustalar', kim: ['2-zanaatkar-dukkanci', '2-insaat-iscisi', '3-bostanci-koylu', '1-kole', '2-denizci-hamal'], yerler: [[-41.0, -8.2, -84, h(-41, -8.2) + 0.05], [-40.6, -4.6, -80], [-45.2, -7.0, 98], [-45.4, -2.9, 96], [-42.0, 0.7, 190]], yap: 'vur', aksesuar: ['cekic', 'cekic', 'balta'], oran: 1 },
    { ad: 'ziftci2', kim: '2-insaat-iscisi', yerler: [[-37.4, -1.6, 110]], yap: 'is', aksesuar: ['sopa'] }, { ad: 'keresteci', kim: ['2-denizci-hamal', '2-insaat-iscisi'], yerler: [[-37.8, -8.4, 80], [-49.2, -6.6, -110]], yap: 'egil' },
    { ad: 'uzakrihtim', kim: ['2-denizci-hamal', '3-bostanci-koylu', '2-insaat-iscisi', '1-kole'], n: 14, alan: [40, -7, 88, -1.4], yap: 'yuru', tohum: 5 },
    { ad: 'kurekci', kim: '1-kurekci', yerler: [[14, 22, 0, 0.1], [14, 23, 0, 0.2]], yap: 'kurek', renk: '#c7b39a' },
    { ad: 'esek', kim: '0-esek-yuk', yerler: [[2.9, -11.9, 100, R], [24.4, -11.9, -80, R], [-7.6, -12.0, 70, R]], yap: 'dur' }, { ad: 'esekci', kim: '3-bostanci-koylu', yerler: [[-5.9, -11.4, -100, R]], yap: 'dur' },
    { ad: 'marti', kim: '0-marti', yerler: [[-4.4, -0.9, 120, R], [-5.6, -1.5, 40, R], [30.6, 29.4, 90, 1.62], [26.2, -0.9, 180, R]], yap: 'dur' },
  ],
  hava: [
    { tur: 'ates', yerler: [[18.3, R + 0.02, -3.0], [-36.6, h(-36.6, -2.2) + 0.02, -2.2]], boy: 0.42 }, { tur: 'duman', yerler: [[18.3, R + 0.85, -3.0], [-36.6, R + 0.8, -2.2]], n: 20, boyut: [0.3, 3.4], omur: 9, hiz: 1.0, yogun: 0.32, koz: 0.12, renk: '#4a4541', ruzgar: [0.35, 0, -0.75] },
    { tur: 'duman', yerler: [[-60, 13, -90], [40, 16, -110], [150, 18, -140]], n: 10, boyut: [0.8, 6], omur: 14, hiz: 0.9, yogun: 0.2, koz: 0.35, ruzgar: [0.3, 0, -0.8] },
    { tur: 'bayrak', yerler: [[14, 6.5, 7.65], [35.7, 6.5, 15.95]], boyut: [0.7, 0.12], renkler: ['#6b2c22', '#a07a35'], desen: 'duz', aci: 170 },
    { tur: 'duman', yerler: [[420, 95, 420], [560, 120, 300], [640, 100, 160], [300, 90, 540], [700, 140, 20]], n: 26, boyut: [130, 260], omur: 90, hiz: 0.6, yogun: 0.34, koz: 0, renk: '#2b333c', ruzgar: [-1.2, 0, -0.5] },
    { tur: 'kus', yer: [26, 15, 34], r: 34, n: 20 }, { tur: 'kus', yer: [-30, 11, 26], r: 16, n: 7 },
  ],
  bilgi: [
    { baslik: 'Yenikapı 12', metin: 'Bu tekneler 2007’de bulunan 12 numaralı batıktan yola çıkılarak çizildi: 9. yüzyıldan, yaklaşık 9,6 metre boyunda, kıyı kıyı mal taşıyan bir yük teknesi. Toprağın altında gövdenin alt kısmı ve yükünün bir bölümü kalmıştı; direk, latin yelkeni ve güverte temsilîdir.', yer: [3.6, 2.5, 1.0], duzey: 'tahmin', kaynak: [{ ad: 'I. Özsait-Kocabaş, “The Yenikapı 12 Shipwreck”, IJNA 47/2, 2018' }], menzil: 16 },
    { baslik: 'Ganos’tan gelen şarap', metin: 'Kazıda binlerce amfora çıktı. Çoğunda şarap taşınmıştı ve büyük bölümü Marmara’nın batı kıyısındaki Ganos’ta, bugünkü Gaziköy’de yapılmıştı. Oradaki manastırlar bağcılıkla geçinir, şarabı başkente yollardı. Bulunan örneklerin çoğu 11. yüzyıldandır; sahne bu ticaretin ilk zamanlarını gösterir.', yer: [4.4, 3.2, -4.7], duzey: 'tahmin', kaynak: [{ ad: 'N. Günsenin, “Ganos Limanı’ndan Portus Theodosiacus’a”, Trade in Byzantium, 2016', url: 'https://nautarch.org/wp-content/uploads/2018/01/TiB_Gunsenin.pdf' }] },
    { baslik: 'Kazık ormanı', metin: 'Liman tabanından binlerce ahşap kazık çıktı. İskeleler bunların üstünde dururdu; eskiyen iskelenin yanına yenisi çakılırdı. İskelelerin buradaki yeri ve boyu temsilîdir.', yer: [30.6, 3.0, 4], duzey: 'tahmin', kaynak: [{ ad: 'Pulak, Ingram ve Jones, “Eight Byzantine Shipwrecks from the Theodosian Harbour Excavations”, IJNA 44/1, 2015', url: 'https://doi.org/10.1111/1095-9270.12083' }], menzil: 18 },
    { baslik: 'Kalafat yeri', metin: 'Eskiyen gövde karaya çekilir, çürük tahtalar değiştirilir, araları ziftlenirdi. Yenikapı 12 karma bir yöntemle yapılmıştı: alt gövdede önce kaplama tahtaları birleştirilmiş, kaburgalar sonra yerleştirilmişti. Onarım yerinin limandaki konumu bilinmiyor.', yer: [-40.2, 3.4, -5.5], duzey: 'temsili', kaynak: [{ ad: 'I. Özsait-Kocabaş, “The Yenikapı 12 Shipwreck”, IJNA 47/2, 2018' }], menzil: 18 },
    { baslik: 'Dolan liman', metin: 'Liman I. Theodosius’un döneminde (379–395) yapıldı. Yenikapı’dan denize dökülen Lykos deresi önce batı yanını çamurla doldurdu; 11. yüzyıldan sonra buraya yalnız küçük tekneler girebildi. 16. yüzyılda liman bütünüyle karaydı.', yer: [-9.5, 2.6, 5], duzey: 'belgeli', kaynak: [{ ad: 'Institute of Nautical Archaeology, Yenikapı Byzantine Shipwrecks Project', url: 'https://nauticalarch.org/projects/yenikapi-byzantine-shipwrecks-project/' }, { ad: 'UNESCO Silk Roads Programme, Yenikapı Byzantine harbor and wrecks' }], menzil: 18 },
  ],
  gez: { baslangic: [-7.5, -4.2, 78], alan: [-62, -14, 60, 31], adim: 0.25 },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.8 },
  cekim: {
    'theodosius-limani': { yol: [{ p: [-46, 9, 14], b: [-20, 1.5, 0], a: 42 }, { p: [-8.6, 4.3, -1.6], b: [4.5, 1.5, 4.4], a: 46 }, { p: [-6.4, 3.7, -2.2], b: [6, 1.6, 3.2], a: 46 }, { p: [-8.2, 4.5, -0.6], b: [4.6, 1.5, 4.8], a: 46 }], sure: 36, gelis: 6 },
  },
  ses: { deniz: 0.45, dalga: 0.35, ruzgar: 0.45, kalabalik: 0.5, marti: 0.6, cekic: 0.4, ates: 0.12 },
  belge: { ozet: 'Limanın yeri, tekneleri ve yükleri Yenikapı kazılarından biliniyor. Sahne, 9. yüzyıldan kalma Yenikapı 12 batığını ve Ganos amforalarını çalışan bir rıhtımda canlandırır.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'I. Özsait-Kocabaş, “The Yenikapı 12 Shipwreck, a 9th-Century Merchantman”, IJNA 47/2, 2018' }, { ad: 'Institute of Nautical Archaeology, Yenikapı Byzantine Shipwrecks Project', url: 'https://nauticalarch.org/projects/yenikapi-byzantine-shipwrecks-project/' }, { ad: 'U. Kocabaş, “The Latest Link in the Long Tradition of Maritime Archaeology in Turkey: The Yenikapı Shipwrecks”, EJA 15/2, 2012' }, { ad: 'N. Günsenin, “Ganos Limanı’ndan Portus Theodosiacus’a”, 2016' }],
    temsili: ['Teknelerin direği, latin yelkeni, güvertesi ve boyası', 'Rıhtımın, iskelelerin, ambarların ve onarım yerinin konumu', 'Mendirekteki surun biçimi (1453 modelinden uyarlandı) ve liman ağzı', 'Giysiler (330 ve 1453 modellerinden uyarlandı)', 'Kıyıdaki evler ve kiliseler', 'Gökyüzü ve günün saati'] },
  ozel: 'theodosius-limani',
};
