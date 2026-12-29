// Run yazısı, Ayasofya'nın güney galerisi, 11. yüzyıl. X yapının güneyi, −Z apsis (gerçekte ~123°). Döşeme 0, galeri 12,3 m; korkuluğun üstü 13,52 m.
// Yer: E. Svärdström 1970: güney galerisi, orta açıklık, 1,20 m yüksek ve 29 cm geniş mermer korkuluğun iç kenarı.
// Güneş: kış sonu ikindisi; gerçek yön ~240°, yükseklik ~11° → sahnede az 117. Güney galerisinin pencerelerinden girip korkuluğu yalar.
// Olay (ozel/runler.ts): Halfdan adının son harfini kazır; arkadaşı korkuluğa dayanmış aşağıdaki ayini izler, ara sıra ona bakar.
import { rastgele, dizi } from '../ortak.mjs';
import { ayasofya, EX, EZ, GALERI, BEMA, SUNAK_Z } from './ortak-ayasofya.mjs';
const d2 = Math.PI / 180, AZ = 117, YUK = 11, GUN = [-Math.sin(AZ * d2) * Math.cos(YUK * d2), -Math.sin(YUK * d2), Math.cos(AZ * d2) * Math.cos(YUK * d2)];
const bak = (x, z, a, b) => (Math.atan2(a - x, b - z) * 180) / Math.PI;
const HALKA = [...dizi(16, (i) => [11.6 * Math.cos(((i + 0.5) / 16) * 2 * Math.PI), 5.6, 11.6 * Math.sin(((i + 0.5) / 16) * 2 * Math.PI)]), ...dizi(8, (i) => [6.6 * Math.cos((i / 8) * 2 * Math.PI), 6.7, 6.6 * Math.sin((i / 8) * 2 * Math.PI) + 0.6])];
const NEF = [-8.8, -4.4, 0, 4.4, 8.8].flatMap((z) => [[17.6, 6.4, z], [-17.6, 6.4, z]]), GAL = [-9.4, -3.1, 3.1, 9.4].flatMap((z) => [[18.9, 16.2, z], [-18.6, 17.0, z]]), GAL2 = [-6.2, 6.2].map((z) => [24.2, 16.0, z]);
const EKS = [[EX, -EZ], [-EX, -EZ], [EX, EZ], [-EX, EZ]].map(([x, z]) => [x, 6.6, z]);
const kandil = [...HALKA, ...NEF, ...GAL, ...GAL2, ...EKS];
// Aşağıdaki cemaat: orta yol (|x| < 2,8) alaya açık
const eksIc = (x, z) => Math.hypot(Math.abs(x) - EX, Math.abs(z) - EZ) > 5.4 && Math.abs(x) > 12.4;
const yan = (n, x0, x1, z0, z1, tohum, yasak = () => false) => { const r = rastgele(tohum), L = []; for (let k = 0; k < 5000 && L.length < n; k++) { const x = r.ara(x0, x1), z = r.ara(z0, z1); if (yasak(x, z) || L.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.95)) continue; L.push([x, z, bak(x, z, x * 0.2, z > 2 ? z - 12 : -20) + r.ara(-22, 22)]); } return L; };
const parca = (L, k, i) => L.filter((_, n) => n % k === i);
const SOL = [...yan(30, -13.8, -4.4, -20, -7, 9, eksIc), ...yan(26, -14.2, -4.0, -3, 18, 10)], SAG = [...yan(20, 4.6, 13.4, -20, -6, 7, eksIc), ...yan(14, 4.4, 13.4, -3, 14, 8)];
const kuzey = (() => { const r = rastgele(6), L = []; for (let i = 0; i < 7; i++) { const z0 = -11 + 3.143 * i; for (const dz of [1.0, 2.05]) if (r() < 0.55) L.push([-16.75, z0 + dz + r.ara(-0.15, 0.15), 115 + r.ara(-22, 22), GALERI]); } return L; })();
export default {
  id: 'runler', ad: 'Galerideki run yazısı', tarih: '11. yüzyıl', odak: [16.6, 0], yaricap: 2.5, yakinMenzil: 200, ortaMenzil: 300,
  gok: { hdr: 'ogleden', gunes: { az: AZ, yuk: YUK, guc: 17, renk: '#ffd49a' }, siddet: 2.2, pozlama: 1.35, ic: true, titresim: 0.03, sis: { renk: '#3a2c1a', uzak: 260 } },
  zemin: null,
  yapilar: () => ayasofya({ kubbe: 562, apsis: 'meryem' }),
  esya: () => [
    ...HALKA.map(([x, y, z]) => ({ m: '#ayasofya-ic/polikandil-562', x, y, z, golgesiz: true })), ...[...NEF, ...GAL, ...GAL2, ...EKS].map(([x, y, z]) => ({ m: '#ayasofya-ic/polikandil-kisa', x, y, z, golgesiz: true })),
    ...[[-2.8, -27.4], [-2.6, -32.6], [-3.4, -12.4], [4.9, -13.4]].map(([x, z]) => ({ m: '#ayasofya-ic/samdan', x, y: z < -20 ? BEMA : 0, z })),
    { m: '#ayasofya-ic/kursu', x: 0, y: 2.6, z: -6.6, r: 0 },
    { m: '#runler/yazi', x: 0, y: 0, z: 0, r: 0, golgesiz: true }, { m: '#runler/balta', x: 0, y: 0, z: 0, r: 0, golgesiz: true }, { m: '#runler/kalkan', x: 0, y: 0, z: 0, r: 0, golgesiz: true },
    { m: '#ayasofya-ic/samdan', x: 27.0, y: GALERI, z: -9.6 }, { m: '#ayasofya-ic/samdan', x: 27.0, y: GALERI, z: 9.9 },
  ],
  hareketli: [{ m: '#runler/bicak', ad: 'bicak', x: 16.2, y: 13.52, z: 0.21 }],
  aksesuar: { mum: { sekil: 'mum', kemik: 'elSag' }, hac: { sekil: 'hac', kemik: 'elSag' }, kitap: { sekil: 'kitap', kemik: 'elSol' } },
  kalabalik: () => [
    // Yazıyı kazıyan ve arkadaşı: duruşları ozel/runler.ts verir
    { ad: 'halfdan', kim: ['3-savunucu-rum-okcu'], yerler: [[16.64, 0.22, -90, GALERI]], yap: 'tut' },
    { ad: 'arkadas', kim: ['3-savunucu-rum-piyade'], yerler: [[16.68, -0.68, -90, GALERI]], yap: 'tut', renk: '#e9dfd2' },
    // Galeri: öbür açıklıklardan ayini izleyenler, arkada konuşan iki kadın, dolaşan rahip
    { ad: 'galeri-g', kim: ['3-soylu-kadin'], yerler: [[16.78, -3.6, -112, GALERI], [16.8, 6.9, -128, GALERI], [21.6, -5.3, 60, GALERI]], yap: 'dua' },
    { ad: 'galeri-g2', kim: ['3-soylu-erkek', '3-galata-tuccari'], yerler: [[16.8, -6.7, -118, GALERI], [16.8, 3.7, -126, GALERI]], yap: 'dur', tohum: 5 },
    { ad: 'galeri-g3', kim: ['3-halk-kadin'], yerler: [[16.8, -2.65, -100, GALERI], [22.5, -4.7, -122, GALERI], [16.82, 9.0, -124, GALERI]], yap: 'dur' },
    { ad: 'galeri-rahip', kim: ['3-rahip'], n: 1, yol: [[20.4, 9.6, GALERI], [20.2, 3.0, GALERI], [21.0, -2.6, GALERI], [20.0, -9.4, GALERI]], dongu: 'gitgel', hiz: 0.7, yay: 0.1, bas: 2 },
    { ad: 'galeri-k', kim: ['3-halk-kadin', '3-soylu-kadin', '!3-kisi-kadin', '!3-kisi-kadin-koyu'], yerler: kuzey, yap: 'dur' },
    // Aşağıda ayin: sunakta ve solea boyunca ruhban, orta yolda mumlu alay
    { ad: 'sunaktakiler', kim: ['3-papaz'], yerler: [[-1.0, SUNAK_Z - 1.4, 0, 0.32], [0.3, SUNAK_Z - 1.45, 0, 0.32], [-3.2, -27.6, 20, BEMA], [3.3, -27.8, -20, BEMA], [-4.6, -25.4, 60, BEMA], [4.6, -25.2, -60, BEMA]], yap: 'dua' },
    { ad: 'koro', kim: ['3-papaz', '2-din-adami'], yerler: dizi(5, (i) => [[2.8, -13.4 - 1.5 * i, -80], [-2.8, -13.9 - 1.5 * i, 80]]).flat(), yap: 'dua', aksesuar: ['mum'], oran: 0.8, renk: '#fff2dc', tohum: 4 },
    { ad: 'okuyucu', kim: ['3-papaz'], yerler: [[0, -6.05, 0, 2.6]], yap: 'dua', renk: '#fffaf0' },
    { ad: 'alay', kim: ['3-papaz', '2-din-adami', '3-papaz'], n: 20, yol: [[-1.2, 40], [-1.2, 20], [-1.4, 8], [-4.4, 1.0], [-4.2, -9.0], [-9.6, -11.5], [-16.4, -10.4], [-21.5, -9], [-22.6, 3], [-22.8, 21]], sira: 2, yay: 0.95, aralik: 2.9, dongu: 'sar', hiz: 0.55, aksesuar: ['mum', 'mum', 'kitap'], oran: 0.9 },
    { ad: 'halk-g', kim: ['3-zanaatkar-dukkanci', '3-galata-tuccari', '3-yolcu'], yerler: parca(SAG, 2, 0), yap: 'dur' },
    { ad: 'halk-g2', kim: ['3-mum-tasiyan', '3-halk-kadin', '3-denizci-hamal'], yerler: parca(SAG, 2, 1), yap: 'dua', renk: '#c4d4e4' },
    { ad: 'halk-k', kim: ['3-galata-tuccari', '3-halk-kadin', '!3-kisi-kaftan'], yerler: parca(SOL, 3, 0), yap: 'dur', renk: '#e4d8c8' },
    { ad: 'halk-k2', kim: ['3-soylu-erkek', '3-zanaatkar-dukkanci', '!3-kisi-kadin'], yerler: parca(SOL, 3, 1), yap: 'dua', renk: '#cfe0c8' },
    { ad: 'halk-k3', kim: ['3-denizci-hamal', '3-soylu-kadin', '3-mum-tasiyan'], yerler: parca(SOL, 3, 2), yap: 'dur' },
  ],
  isikler: [
    ...HALKA.map(([x, y, z]) => ({ yer: [x, y - 0.2, z], guc: 100, renk: '#ffc98e', r: 0.5 })), ...[...NEF, ...EKS].map(([x, y, z]) => ({ yer: [x, y - 0.2, z], guc: 75, renk: '#ffc98e', r: 0.4 })), ...[...GAL, ...GAL2].map(([x, y, z]) => ({ yer: [x, y - 0.2, z], guc: 55, renk: '#ffc98e', r: 0.4 })),
    ...[[3.5, 6.4, -36], [0, 9, -25], [0, 33, -21], [0, 33, 21], [9, 10, 12], [-9, 10, 12], [0, 11, -14]].map((yer) => ({ yer, guc: 480, renk: '#f4e6cf', r: 2.5 })), { yer: [22, 16.6, 0], guc: 120, renk: '#ffe6c4', r: 1.5 },
  ],
  hava: [
    { tur: 'ates', yerler: [...HALKA, ...GAL, ...GAL2].flatMap(([x, y, z]) => [0, 1, 2, 3].map((k) => [x + 0.54 * Math.cos(k * 1.571), y + 0.01, z + 0.54 * Math.sin(k * 1.571)])), boy: 0.09 }, { tur: 'halka', yerler: kandil, boy: 1.5, renk: '#ffb060', parlak: 0.12 },
    // Galerinin güney pencerelerinden giren ikindi ışığı
    { tur: 'isin', yerler: [2.6, 6.8, 11.0, -2.6, -6.8].map((z) => [29.6, 15.4, z]), yon: GUN, boyut: [1.7, 3.0], uzun: 17, renk: '#ffd9a0', parlak: 0.08 },
    { tur: 'toz', kutu: [16.5, 12.6, -5, 26, 16.5, 6], n: 420, renk: '#ffdca0' }, { tur: 'toz', kutu: [-12, 1, -22, 14, 20, 12], n: 500, renk: '#ffdca0' },
    { tur: 'duman', yerler: [[0.3, 1.6, SUNAK_Z - 2.2]], n: 16, boyut: [0.2, 2.0], omur: 9, hiz: 0.45, yogun: 0.2, koz: 0, renk: '#d8d0c0', ruzgar: [0.05, 0, 0.1] },
  ],
  bilgi: [
    { baslik: 'Halfdan', metin: 'Yazıyı 1964’te arkeolog Alfred Westholm fark etti, run uzmanı Elisabeth Svärdström inceleyip yayımladı. İlk harfler “alftan” ya da “hlftan” diye okunuyor: Halfdan, yani “yarı Danimarkalı”, kuzeyde çok yaygın bir ad. Arkasından gelen on beş kadar işaret bugün çözülemiyor.', yer: [16.1, 13.95, 0.62], duzey: 'belgeli', kaynak: [{ ad: 'E. Svärdström, Runorna i Hagia Sofia, Fornvännen 65 (1970)', url: 'http://kulturarvsdata.se/raa/fornvannen/html/1970_247' }], menzil: 9 },
    { baslik: 'Ne zaman kazındı?', metin: 'Kesin tarih yok. Harflerin kısa dallı biçimi 10. yüzyıla ya da 11. yüzyılın ilk yarısına da uyar; Svärdström ise 11. yüzyılın sonunu ya da daha sonrasını olası bulur. Uzun bir ayinde sıkılan bir nöbetçinin kazıdığı düşüncesi Westholm’ün tahminidir.', yer: [18.4, 14.1, 4.6], duzey: 'tahmin', kaynak: [{ ad: 'E. Svärdström, Runorna i Hagia Sofia, Fornvännen 65 (1970)', url: 'http://kulturarvsdata.se/raa/fornvannen/html/1970_247' }], menzil: 10 },
    { baslik: 'Baltalı muhafızlar', metin: 'Vareg birliği 988 dolayında, Kiev prensi Vladimir’in II. Basileios’a gönderdiği savaşçılarla doğdu. Bizans yazarları onları omuzlarında taşıdıkları baltalarla anlatır. Çoğu İskandinavya ve Rus topraklarındandı; 1066’dan sonra aralarına İngilizler de katıldı.', yer: [17.0, 13.9, 1.75], duzey: 'belgeli', kaynak: [{ ad: 'S. Blöndal ve B. S. Benedikz, The Varangians of Byzantium, Cambridge, 1978' }, { ad: 'Mihail Psellos, Khronographia' }], menzil: 9 },
    { baslik: 'Korkuluğun üstü', metin: 'Yazı güney galerisinin orta açıklığında, 1,20 metre yüksekliğindeki korkuluğun üst yüzündedir; boyu 23 santimetre, harfler en çok 5 santimetre. Aynı mermerde yüzyıllar boyunca gelip geçenlerin başka dillerde, başka alfabelerle kazıdığı sayısız iz vardır.', yer: [17.2, 14.0, -4.7], duzey: 'belgeli', kaynak: [{ ad: 'E. Svärdström, Runorna i Hagia Sofia, Fornvännen 65 (1970)', url: 'http://kulturarvsdata.se/raa/fornvannen/html/1970_247' }], menzil: 10 },
    { baslik: 'İkinci yazı', metin: '1975’te karşıdaki kuzey galerisinin bir nişinde ikinci bir run yazısı görüldü, 1989’da Mats G. Larsson yayımladı. Orada da kısa bir ad okunuyor: Ári ya da Árni.', yer: [26.0, 14.1, 8.8], duzey: 'belgeli', kaynak: [{ ad: 'M. G. Larsson, Nyfunna runor i Hagia Sofia, Fornvännen 84 (1989)' }], menzil: 10 },
  ],
  gez: { baslangic: [18.9, 2.5, 222, GALERI], alan: [16.4, -10.9, 29.4, 10.9], adim: 0.2, tavan: 15.4 },
  pisir: { boy: 3072, ornek: 14, ortam: [-17, -34, 30, 22] },
  ozel: 'runler',
  cekim: {
    runler: {
      yol: [
        { p: [18.4, 14.7, 2.75], b: [15.9, 13.8, -1.1], a: 46 },
        { p: [16.74, 14.26, 1.08], b: [15.98, 13.62, -0.25], a: 48 },
        { p: [16.48, 14.12, 0.84], b: [16.13, 13.53, 0.28], a: 36 },
        { p: [15.4, 13.98, 0.78], b: [16.5, 13.74, -0.12], a: 48 },
        { p: [13.1, 14.7, 2.5], b: [16.6, 14.05, -0.5], a: 42 },
      ],
      sure: 42, gelis: 6,
      dar: [{ p: [18.0, 14.8, 2.7], b: [16.2, 13.5, 0], a: 56 }, { p: [16.8, 14.4, 1.12], b: [16.25, 13.55, -0.05], a: 56 }, { p: [16.48, 14.14, 0.84], b: [16.17, 13.52, 0.3], a: 46 }, { p: [15.2, 14.05, 0.7], b: [16.5, 13.65, -0.1], a: 56 }, { p: [12.4, 14.9, 3.2], b: [16.6, 14.0, -0.2], a: 52 }],
    },
  },
  ses: { ilahi: 0.7, yanki: 0.85, kalabalik: 0.2 },
  belge: {
    ozet: 'Korkuluğun yeri, ölçüsü ve üstündeki yazı belgelidir. Yazıyı kimin, hangi gün kazıdığı bilinmez; sahne en yaygın açıklamayı, görevdeki bir Vareg muhafızını gösterir.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'E. Svärdström, Runorna i Hagia Sofia, Fornvännen 65 (1970), 247-249', url: 'http://kulturarvsdata.se/raa/fornvannen/html/1970_247' }, { ad: 'M. G. Larsson, Nyfunna runor i Hagia Sofia, Fornvännen 84 (1989), 12-14' }, { ad: 'S. Blöndal ve B. S. Benedikz, The Varangians of Byzantium, Cambridge, 1978' }, { ad: 'R. J. Mainstone, Hagia Sophia, 1988' }],
    temsili: ['Yazıyı kazıyan kişi, arkadaşı ve giysileri', 'Harfler okunsun diye gerçeğinden biraz büyük, seyrek ve derin; çözülemeyen devamı gösterilmedi', 'Korkuluktaki öbür çizikler ve Yunanca kısaltmalar', 'Günün saati, ayinin düzeni ve cemaat', 'Galerinin tonozu, dış duvarı ve kandilleri sadeleştirildi'],
  },
};
