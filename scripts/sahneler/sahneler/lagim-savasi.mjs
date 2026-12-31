// Yer altında savaş, Mayıs 1453 (Kaligaria / Eğrikapı önü). X doğu (şehir), −X batı (ordugâh), −Z kuzey. Galeri tabanı 0.
// Batıdan Osmanlı lağımı gelir, sur temelinin altındaki odada biter; doğudan karşı lağım odaya açılır. Model: modeller/lagim (yerlesim.json plan ölçülerini verir).
import fs from 'node:fs';
import { rastgele, dizi } from '../ortak.mjs';
const f = rastgele(1453), M = '#lagim/', PL = JSON.parse(fs.readFileSync(new URL('../modeller/lagim/yerlesim.json', import.meta.url)));
const der = (dx, dz) => (Math.atan2(dx, dz) * 180) / Math.PI;
// Kandiller: dayakların iç yüzünde, sırayla bir sağda bir solda. [x, z, yön]
const dayakta = (D, sec, b = 0.6) => sec.map((i, k) => { const [x, z, ux, uz, w] = D[i], s = k % 2 ? 1 : -1, nx = -uz * s, nz = ux * s; return [x + nx * (w - 0.27), z + nz * (w - 0.27), der(-nx, -nz)]; });
const KANDIL = [...dayakta(PL.dayak[0], [0, 3, 5, 8, 10, 13]), ...dayakta(PL.dayak[1], [1, 3, 5, 7, 9]), ...dayakta(PL.dayak[3], [0]), [-2.85, -1.52, 0], [-0.55, 1.86, 180], [-2.85, 2.42, 180], [11.1, 4.5, 90], [13.7, 4.53, 180], [23.1, -0.13, 0], [-25.6, 3.42, 0], [-28.6, 6.56, 180], [20.7, 2.55, 180]];
const LAMBA = KANDIL.map(([x, z]) => [x, 1.52, z]);
const YAN = [[3.0, 1.72], [3.0, -1.62]], DUS = [1.25, 1.72]; // yanan dikmeler; ortadaki olay betiğinde devrilir
const ATES = [...YAN, DUS];
const osm = PL.osm, kar = PL.kar;
const TASI = [[-2.8, -4.9], [-2.7, -3.2], [-3.2, -1.2], [-3.7, 0.2], [-4.8, 0.5], ...osm.slice(1, 5).reverse(), [-21, 5.1], [-26.2, 5.2]];
const pears = { ad: 'E. Pears, The Destruction of the Greek Empire (1903), XIII. bölüm (Barbaro, Sphrantzes ve Tetaldi’den)', url: 'https://www.gutenberg.org/ebooks/58119' }, barbaro = { ad: 'Nicolò Barbaro, Giornale dell’assedio di Costantinopoli, 16 ve 21–25 Mayıs 1453' }, emecen = { ad: 'F. Emecen, Konstantinopolis’in son kuşatması ve düşüşü, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/' }, agricola = { ad: 'G. Agricola, De re metallica (1556)', url: 'https://commons.wikimedia.org/wiki/Category:Illustrations_from_De_re_metallica' };
export default {
  id: 'lagim-savasi', ad: 'Yer altında savaş', tarih: 'Mayıs 1453', odak: [0, 0], yaricap: 12, yakinMenzil: 80, ortaMenzil: 120,
  gok: { hdr: 'acik', gunes: { az: 200, yuk: 68, guc: 6, renk: '#fff0d8' }, siddet: 0.5, pozlama: 1.55, ic: true, titresim: 0.09, sis: { renk: '#1c120b', uzak: 70 } },
  zemin: null,
  yapilar: () => PL.merkez.map((x, k) => ({ m: `${M}p${k}`, x, y: 0, z: 0, modul: false, lod: 'yakin' })).concat(YAN.map(([x, z], i) => ({ m: M + 'yanan', x, y: 0, z, r: i * 140, modul: false, lod: 'yakin' }))),
  esya: () => [
    { m: M + 'kabuk', x: 0, y: 0, z: 0, r: 0 },
    ...KANDIL.map(([x, z, r]) => ({ m: M + 'kandil', x, y: 1.52, z, r, golgesiz: true })),
    ...ATES.map(([x, z], i) => ({ m: M + 'cali', x, y: 0, z, r: i * 77 })),
    // Osmanlı tarafı: kazılan toprak ve aletler
    { m: '!0-sepet-orgu', x: -1.9, y: 0, z: 2.35, r: 20 }, { m: '!0-sepet-hasir', x: -2.05, y: 0, z: -2.6, r: 50 }, { m: M + 'alet', x: -1.55, y: 0, z: 1.55, r: 35 }, { m: M + 'alet', x: -27.9, y: 0, z: 3.5, r: 160 }, { m: M + 'alet', x: -6.3, y: 0, z: 1.02, r: 0 }, { m: '0/sepet-yuksek', x: -28.2, y: 0, z: 4.0, r: 10 }, { m: '0/sepet-alcak', x: -27.6, y: 0, z: 6.4, r: 80 }, { m: '!0-sepet-orgu', x: -25.3, y: 0, z: 3.5, r: 0 }, { m: '0/sepet-yuksek', x: -25.1, y: 0, z: 6.1, r: 130 },
    { m: M + 'ip-sepet', x: -26.9, y: 0.05, z: 4.55, r: 0 },
    // Savunucular: su, odun, neft çömlekleri; dinleme yeri
    { m: M + 'davul', x: 12.35, y: 0, z: 3.75 }, { m: M + 'lehen', x: 13.2, y: 0, z: 4.1 }, { m: M + 'comlek', x: 11.15, y: 0, z: 2.75 }, { m: M + 'comlek', x: 11.35, y: 0, z: 2.55 },
    ...[[4.75, -0.38], [4.95, -0.46], [4.85, -0.62]].map(([x, z]) => ({ m: M + 'comlek', x, y: 0.02, z, r: f.ara(0, 360) })),
    { m: '!3-fici-kucuk', x: 20.5, y: 0, z: 2.35, r: 10 }, { m: '!3-fici-kucuk', x: 21.2, y: 0, z: 2.65, r: 70 }, { m: '@3-odun-demeti', x: 23.2, y: 0, z: -0.1, r: 30 }, { m: '!0-kova-ahsap', x: 21.9, y: 0, z: 2.55, r: 0 }, { m: '!0-kova-ahsap', x: 20.4, y: 0, z: 1.75, r: 40 },
  ],
  hareketli: [{ m: M + 'yanan', ad: 'dikme', x: DUS[0], y: 0, z: DUS[1], r: 60 }],
  aksesuar: {
    kazma: { sekil: 'kazma', kemik: 'elSag' }, kurek: { sekil: 'kurek', kemik: 'elSag' }, sepet: { m: M + 'sepet', kemik: 'elSol', yer: [0, -0.12, 0.13] }, mesale: { sekil: 'mesale', kemik: 'elSag' }, kilic: { sekil: 'kilic', kemik: 'elSag' }, balta: { sekil: 'balta', kemik: 'elSag' }, fener: { sekil: 'fener', kemik: 'elSag' }, mizrak: { sekil: 'kisa-mizrak', kemik: 'elSag' },
  },
  kalabalik: () => [
    // Lağımcılar: ikisi alet elde karşı koyar, biri kazmasıyla sıra bekler, biri hâlâ direğin dibinde, öbürleri galeriye kaçar
    // ('3-yarali' burada kullanılmaz: askıdaki kolun yanında iki kolu daha var, kemeri de kollara bağlı olduğundan her harekette gerilir)
    { ad: 'lagimci-a', kim: ['3-denizci-hamal'], yerler: [[-0.45, -0.75, 84]], yap: 'dovus', aksesuar: ['kazma'], renk: '#e0d3bf', tohum: 2 },
    { ad: 'lagimci-b', kim: ['3-zanaatkar-dukkanci'], yerler: [[-0.75, 0.62, 78]], yap: 'dovus', aksesuar: ['kurek'], tohum: 5 },
    { ad: 'lagimci-c', kim: ['3-tamirci'], yerler: [[-1.1, -2.3, 165]], yap: 'is', tohum: 8 },
    { ad: 'lagimci-d', kim: ['1-trak-koylu'], yerler: [[-1.75, -1.25, 75]], yap: 'tut', aksesuar: ['kazma'], renk: '#d9cfbf', tohum: 12 },
    { ad: 'dusen', kim: ['3-zanaatkar-dukkanci'], yerler: [[0.93, -1.46, 34]], yap: 'dus', renk: '#ddd6c8', tohum: 14 },
    { ad: 'kacan', kim: ['1-trak-koylu', '3-denizci-hamal', '1-trak-koylu', '3-zanaatkar-dukkanci'], n: 4, yol: TASI, sira: 1, yay: 0.15, aralik: 8.6, dongu: 'sar', hiz: 1.25, aksesuar: ['sepet', 'sepet', 'kurek'], oran: 0.8, tohum: 4 },
    { ad: 'kuyudaki', kim: ['3-denizci-hamal', '1-trak-koylu'], yerler: [[-27.6, 5.5, 60], [-26.3, 3.6, 200], [-25.5, 5.9, -120]], yap: 'is', klipler: ['egil'], tohum: 21 },
    // Savunucular: karşı lağımdan odaya girer
    { ad: 'oncu', kim: ['3-savunucu-ceneviz-zirhli'], yerler: [[0.95, -0.62, -96]], yap: 'dovus', aksesuar: ['balta'], tohum: 3 },
    { ad: 'kalkanli', kim: ['3-savunucu-kalkanli'], yerler: [[1.65, 0.42, -80]], yap: 'dur', tohum: 6 },
    { ad: 'atesci', kim: ['3-savunucu-venedikli'], yerler: [[2.15, 1.35, 62]], yap: 'egil', aksesuar: ['mesale'], renk: '#b5a594', tohum: 7 },
    { ad: 'gedikte', kim: ['3-savunucu-rum-piyade', '3-savunucu-ceneviz-arbaletci'], yerler: [[3.55, -0.95, -92], [4.65, -1.25, -88]], yap: 'tut', aksesuar: ['mesale', 'kilic'], tohum: 9 },
    { ad: 'grant', kim: ['3-galata-tuccari'], yerler: [[2.6, -1.95, -70]], yap: 'is', aksesuar: ['fener'], renk: '#a99a86', tohum: 11 },
    { ad: 'geride', kim: ['3-savunucu-rum-piyade', '3-savunucu-venedikli'], yerler: [[6.75, -0.92, -100], [10.6, -1.68, -70]], yap: 'dur', aksesuar: ['mizrak'], tohum: 13 },
    { ad: 'sucular', kim: ['3-sarnic-sucu'], n: 3, yol: [[21.2, 1.3], ...kar.slice(1, 5).reverse()], sira: 1, yay: 0.1, aralik: 6.5, dongu: 'gitgel', hiz: 1.0, tohum: 15 },
    { ad: 'dinleyen', kim: ['3-tamirci'], yerler: [[11.72, 3.75, 90]], yap: 'dua', renk: '#b8c0c8', tohum: 17 },
    { ad: 'dinleyen2', kim: ['3-savunucu-rum-piyade'], yerler: [[13.0, 2.95, -35]], yap: 'dur', tohum: 19 },
    { ad: 'sehirde', kim: ['3-savunucu-rum-piyade', '3-savunucu-venedikli'], yerler: [[22.9, 0.3, -70], [23.0, 1.9, -110]], yap: 'is', tohum: 23 },
  ],
  isikler: [
    ...KANDIL.map(([x, z, r]) => ({ yer: [x + 0.16 * Math.sin((r * Math.PI) / 180), 1.64, z + 0.16 * Math.cos((r * Math.PI) / 180)], guc: 19, renk: '#ffd3a2', r: 0.07 })),
    ...ATES.map(([x, z]) => ({ yer: [x - 0.25, 0.75, z], guc: 62, renk: '#ffc48c', r: 0.22 })),
    ...[[-27.2, 4.7], [22, 1.0]].map(([x, z]) => ({ yer: [x, 6.4, z], guc: 230, renk: '#dbe6ff', r: 0.5 })),
    { yer: [-2.9, 0.75, -5.05], guc: 14, renk: '#ffa060', r: 0.12 },
  ],
  hava: [
    { tur: 'ates', yerler: LAMBA.map(([x, y, z]) => [x, y - 0.03, z]), boy: 0.1 }, { tur: 'halka', yerler: LAMBA, boy: 0.5, renk: '#ffa858', parlak: 0.2 },
    { tur: 'ates', ad: 'yangin', yerler: ATES.map(([x, z]) => [x, 0.12, z]), boy: 0.95, parlak: 2.6 }, { tur: 'ates', yerler: YAN.flatMap(([x, z]) => [[x - 0.08, 0.75, z + 0.06], [x + 0.05, 1.2, z - 0.06]]), boy: 0.5, parlak: 2.4 }, { tur: 'ates', ad: 'dikme-alev', yerler: [[DUS[0] - 0.08, 0.75, DUS[1] + 0.06], [DUS[0] + 0.05, 1.2, DUS[1] - 0.06]], boy: 0.5, parlak: 2.4 },
    { tur: 'halka', yerler: ATES.map(([x, z]) => [x, 0.8, z]), boy: 1.7, renk: '#ff8a3e', parlak: 0.1 },
    { tur: 'ates', yerler: [[-3.15, 0.3, -5.6], [-2.55, 0.2, -5.3]], boy: 0.24 },
    { tur: 'duman', ad: 'is', yerler: ATES.map(([x, z]) => [x, 1.55, z]), n: 14, boyut: [0.4, 1.8], omur: 6, hiz: 0.14, yogun: 0.26, renk: '#dcc6aa', ruzgar: [-0.45, 0.0, -0.1] },
    { tur: 'duman', ad: 'is', yerler: [[-2.9, 0.3, -5.8]], n: 12, boyut: [0.2, 1.1], omur: 6, hiz: 0.28, yogun: 0.3, renk: '#cdb79c', ruzgar: [0, 0.02, 0.18] },
    { tur: 'duman', ad: 'toz-bulutu', gizle: true, yerler: [[1.0, 1.7, 1.3], [0.2, 0.5, 1.7], [1.3, 0.6, 0.9]], n: 16, boyut: [0.5, 2.2], omur: 5, hiz: 0.05, yogun: 0.24, renk: '#d8b98e', ruzgar: [-0.35, 0, -0.12] },
    { tur: 'isin', yerler: [[-27.2, 6.9, 4.7], [22, 6.9, 1.0]], yon: [0.03, -1, 0.05], boyut: [1.2, 1.2], uzun: 7, renk: '#dfe8ff', parlak: 0.3 },
    { tur: 'toz', kutu: [-12, 0.1, -3, 9, 2.3, 3], n: 420, renk: '#ffcf9a' }, { tur: 'toz', kutu: [-29, 0.1, 3, -24.8, 5, 7], n: 120, renk: '#f0ead8' },
  ],
  bilgi: [
    { baslik: 'Temelin altı', metin: 'Başınızın üstündeki taşlar surun temelidir. Lağımcı burayı boşaltır, ağırlığı ağaç dikmelere bindirir; dikmeler yanınca üstündeki duvar çöker. Barbaro, 25 Mayıs’ta bulunan son lağımın surun altına ulaştığını ve en tehlikelisi olduğunu yazar.', yer: [-0.2, 2.15, -0.9], duzey: 'belgeli', kaynak: [pears, barbaro], menzil: 12 },
    { baslik: 'Karşı lağım', metin: 'Savunmanın lağım işlerini Johannes Grant yönetiyordu. Kaynaklar ona Alman der; adına bakarak İskoç olduğunu düşünenler de var. Adamları Osmanlı lağımını bulup içine girdi ve direkleri yaktı; tavan çöktü, içeride kalanlar boğuldu.', yer: [4.3, 1.5, -0.95], duzey: 'belgeli', kaynak: [pears, emecen], menzil: 14 },
    { baslik: 'Novo Brdolu madenciler', metin: 'Kazıyı Zağanos Paşa’nın emrindeki madenciler yapıyordu. Sırbistan’ın Novo Brdo gümüş ocaklarından getirilmişlerdi; aralarında Sakson ustalar da olabilir. Toprak sepetle geriye taşınıyor, ağızdan uzakta bir yere dökülüyordu.', yer: [-9.2, 1.45, 0.1], duzey: 'belgeli', kaynak: [pears, emecen], menzil: 12 },
    { baslik: 'Çökmüş kol', metin: 'İlk lağım 16 Mayıs’ta bulundu ve yakıldı; 21–25 Mayıs arasında aynı yerde yenileri çıktı. Kuşatmayı yaşayan Tetaldi toplam on dört lağım sayar. Hiçbiri suru yıkamadı.', yer: [-2.9, 1.2, -4.6], duzey: 'belgeli', kaynak: [pears, barbaro], menzil: 11 },
    { baslik: 'Toprağı dinlemek', metin: 'Tetaldi, savunucuların kulak vererek kazmaların yerini bulduğunu anlatır. Davulun üstündeki taneler ve leğendeki su, kazma her vuruşta titrer; bu usul eski kuşatma kitaplarından bilinir, 1453’te kullanıldığı yazılı değildir.', yer: [12.6, 1.0, 3.7], duzey: 'tahmin', kaynak: [pears], menzil: 9 },
  ],
  gez: { baslangic: [-8.6, 0.5, 90, 0], alan: [-29.3, -7.4, 23.7, 7.1], adim: 0.16, tavan: 1.9 },
  pisir: { boy: 3072, ornek: 14 },
  cekim: {
    lagim: {
      yol: [{ p: [-4.25, 2.0, 1.3], b: [1.6, 1.15, -0.5], a: 52 }, { p: [-3.55, 1.62, 1.25], b: [2.0, 1.1, -0.12], a: 48 }, { p: [-2.9, 1.5, 0.95], b: [2.4, 1.1, -0.15], a: 48 }],
      sure: 32, gelis: 5, dar: [{ p: [-4.25, 1.95, 0.9], b: [1.6, 1.1, 0.0], a: 52 }, { p: [-3.7, 1.62, 0.75], b: [2.0, 1.05, 0.0], a: 50 }, { p: [-3.2, 1.5, 0.6], b: [2.4, 1.05, 0.0], a: 50 }],
    },
  },
  ses: { ates: 0.55, kilic: 0.28, cekic: 0.16, kurek: 0.22, kalabalik: 0.16, damla: 0.1, yanki: 0.45 },
  ozel: 'lagim-savasi',
  belge: {
    ozet: 'Olaylar ve günler Barbaro, Sphrantzes ve Tetaldi’ye dayanır. Bir kare içine 16–25 Mayıs arasındaki birkaç lağımın olayları toplandı; tünellerin planı ve ölçüsü bilinmiyor.', duzey: 'tahmin', kaynaklar: [barbaro, pears, emecen, agricola],
    temsili: ['Tünellerin planı, boyu ve eni (yürünebilsin diye 1,9 m yüksek)', 'Kuyu ağızları ve lağımın kısaltılmış uzunluğu', 'Dayakların biçimi (Agricola’nın 16. yüzyıl maden resimlerinden)', 'Kişilerin yüzü, giysisi ve yeri', 'Davul ve su leğeniyle dinleme'],
  },
};
