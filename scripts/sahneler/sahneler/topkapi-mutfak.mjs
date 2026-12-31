// Saray mutfakları, 16. yüzyıl sonu (1574 yangınından sonra). X doğu, −Z kuzey: arkada (z < 0) baca külahlı ocak gözleri, önde (z > 0) kubbeli hazırlık gözleri, güneyde mutfak avlusu. Birim eni 7,4 m.
import { rastgele } from '../ortak.mjs';
import { KISI } from '../modeller/kubbealti/figur.mjs';
const K = '#saray-mutfagi/', f = rastgele(1574), d2 = Math.PI / 180, P = 7.4;
const AZ = 168, YUK = 36, GUN = [-Math.sin(AZ * d2) * Math.cos(YUK * d2), -Math.sin(YUK * d2), Math.cos(AZ * d2) * Math.cos(YUK * d2)];
let no = 0; const g = (kim, yerler, yap = 'dur', o = {}) => ({ ad: `m${no}`, kim: [].concat(kim).map((k) => (/^[\d!]/.test(k) ? k : KISI(k))), yerler, yap, tohum: 500 + 7 * no++, ...o });
const bak = (x, z, a, b) => (Math.atan2(a - x, b - z) * 180) / Math.PI;
const DEV = [[1.15, -3.1], [-6.6, -3.3]], OC = -6.9 + 0.0, TEZ = [-4.6, 3.6], SER = [4.9, 4.55];     // kazanlar, ocak hattı, tezgâhlar
export default {
  id: 'topkapi-mutfak', ad: 'Saray mutfakları', tarih: '16. yüzyıl', odak: [0.5, -1], yaricap: 10, yakinMenzil: 40, ortaMenzil: 70,
  gok: { hdr: 'gunduz', gunes: { az: AZ, yuk: YUK, guc: 6.5, renk: '#ffe3b8' }, siddet: 0.85, pozlama: 1.2, ic: true, titresim: 0.12, sis: { renk: '#6d5d4a', uzak: 160 } },
  zemin: null,
  yapilar: () => [
    ...[0, 1, 2].flatMap((i) => ['on-', 'arka-'].map((k) => ({ m: K + k + i, x: 0, z: 0, y: 0, lod: 'yakin', modul: false }))), { m: K + 'dis', x: 0, z: 60, y: 0, lod: 'yakin', modul: false },
    ...[-P, 0, P].map((x) => ({ m: K + 'ocak', x, z: OC, y: 0, lod: 'yakin', modul: false })),
    { m: K + 'dev', x: DEV[0][0], z: DEV[0][1], y: 0, lod: 'yakin', modul: false }, { m: K + 'dev-2', x: DEV[1][0], z: DEV[1][1], y: 0, r: -40, lod: 'yakin', modul: false },
    { m: K + 'tezgah', x: TEZ[0], z: TEZ[1], y: 0, r: 4, lod: 'yakin', modul: false }, { m: K + 'servis', x: SER[0], z: SER[1], y: 0, r: 90, lod: 'yakin', modul: false }, { m: K + 'servis', x: 8.95, z: 2.2, y: 0, r: 0, lod: 'yakin', modul: false },
    { m: K + 'raf', x: 10.59, z: 1.3, y: 0, r: -90, lod: 'yakin', modul: false }, { m: K + 'raf', x: -10.59, z: 1.3, y: 0, r: 90, lod: 'yakin', modul: false }, { m: K + 'tekne', x: -9.3, z: 6.88, y: 0, r: 180, lod: 'yakin', modul: false },
  ],
  esya: () => [
    ...[-P - 1.55, -P + 1.55, P - 1.55, P + 1.55].map((x) => ({ m: K + 'parmak-on', x, y: 0, z: 7.36, r: 0 })), ...[-P, 0, P].flatMap((x) => [-1.45, 1.45].map((o) => ({ m: K + 'parmak-ust', x: x + o, y: 0, z: -7.16, r: 0 }))),
    { m: K + 'raf', x: 3.7, y: 0, z: 6.88, r: 180 }, { m: K + 'raf', x: -3.7, y: 0, z: 6.88, r: 180 },
    { m: K + 'odun', x: -2.6, y: 0, z: -4.9, r: 80 }, { m: K + 'odun', x: 4.75, y: 0, z: -5.0, r: 95 }, { m: K + 'odun', x: -10.0, y: 0, z: -4.4, r: 5 }, { m: K + 'odun', x: 9.9, y: 0, z: -4.6, r: 88 },
    ...[[-3.55, 5.9, 0], [-3.2, 6.35, 1], [-2.75, 6.1, 0], [-3.85, 6.5, 1], [2.75, 6.3, 1], [3.2, 6.45, 0], [7.4, 6.5, 0], [7.9, 6.3, 1], [-7.2, 6.4, 0], [-6.7, 6.55, 1]].map(([x, z, k], i) => ({ m: k ? '0/cuval-dolu' : '0/cuval-acik', x, y: 0, z, r: i * 57, s: 0.95 + f() * 0.15 })),
    ...[[10.1, -1.65], [6.05, 6.45], [-10.1, -1.7], [-10.1, 4.6], [10.1, 5.9]].map(([x, z], i) => ({ m: i % 2 ? '0/kup-uzun' : '0/kup-iri', x, y: 0, z, r: i * 71, s: 0.9 })),
    // Avlu: kapının iki yanında indirilen erzak ve odun
    { m: K + 'odun', x: 3.4, y: 0, z: 8.45, r: 0 }, { m: K + 'odun', x: 4.95, y: 0, z: 8.45, r: 0 }, ...[[-2.4, 8.5, 1], [-3.0, 8.35, 1], [-2.75, 8.95, 0], [-3.6, 8.5, 1], [-4.2, 8.4, 0], [6.9, 8.5, 1], [7.5, 8.4, 1]].map(([x, z, k], i) => ({ m: k ? '0/cuval-dolu' : '0/cuval-acik', x, y: 0, z, r: 30 + i * 63, s: 1 })), { m: '0/fici', x: -8.0, y: 0, z: 8.5, r: 10 }, { m: '0/fici', x: -8.8, y: 0, z: 8.5, r: 80 }, { m: '0/kup-iri', x: -5.1, y: 0, z: 8.45, r: 40, s: 0.9 }, { m: '0/sepet-yuksek', x: 9.0, y: 0, z: 8.5, r: 40 }, { m: '0/sepet-alcak', x: 2.2, y: 0, z: 8.9, r: 10 },
    { m: '0/fici', x: 10.1, y: 0, z: 4.8, r: 20 }, { m: '0/fici', x: -10.0, y: 0, z: 3.2, r: 60 },
    ...[[-6.3, 2.6], [-2.3, 4.6], [6.4, 5.4], [-3.0, 2.55]].map(([x, z], i) => ({ m: i % 2 ? '0/sepet-yuksek' : '0/sepet-alcak', x, y: 0, z, r: i * 90 })),
  ],
  aksesuar: {
    kurek: { m: K + 'kepce', kemik: 'elSag' }, bicak: { m: K + 'bicak-el', kemik: 'elSag' }, sini: { m: K + 'tepsi-el', kemik: 'elSag', yer: [-0.335, 0.02, 0.10] }, asa: { sekil: 'asa', kemik: 'elSag' }, cuval: { m: '0/cuval-dolu', kemik: 'sirt', olcek: 0.8, yer: [0, 0.05, -0.12] },
  },
  kalabalik: () => [
    // Ortadaki büyük kazan: basamaktaki usta karıştırır, yamaklar ateşi besler
    g('asci-kepce', [[DEV[0][0] - 1.3, DEV[0][1], 90, 0.3]], 'is', { aksesuar: ['kurek'] }), g('ascibasi', [[3.35, -2.75, -96]], 'is'), g('yamak', [[2.05, -2.05, -140]], 'egil', { renk: '#e8d8c4' }),
    g('asci-kepce-2', [[DEV[1][0] + 1.0, DEV[1][1] + 0.84, -130, 0.3]], 'is', { aksesuar: ['kurek'] }),
    // Ocak sekisi boyunca aşçılar
    g('asci', [[-0.55, -5.05, 178]], 'is', { renk: '#d8dfe6' }), g('asci-kepce-2', [[2.0, -5.0, 184]], 'is', { aksesuar: ['kurek'] }), g('yamak', [[-9.3, -5.0, 172]], 'is'), g('asci-kepce', [[-6.6, -5.05, 186]], 'is', { renk: '#cfd8c4', aksesuar: ['kurek'] }), g('yamak', [[6.0, -5.0, 176]], 'is', { renk: '#d9c7a8' }), g('asci-kepce-2', [[8.7, -5.05, 180]], 'is', { renk: '#e6d2c0', aksesuar: ['kurek'] }),
    // Doğrama tezgâhı
    g('asci-dogra', [[-5.6, 2.72, 4]], 'is', { aksesuar: ['bicak'] }), g('yamak-dogra', [[-4.3, 2.74, -6]], 'is', { aksesuar: ['bicak'] }), g('yamak', [[-3.35, 4.5, 196]], 'is', { renk: '#cdbfae' }), g('asci-dogra', [[-5.0, 4.62, 176]], 'is', { renk: '#c9d6d0', aksesuar: ['bicak'] }),
    // Dağıtım tezgâhı ve siniciler: ocaktan kapıya, kapıdan avluya
    g('asci', [[3.95, 3.85, 82]], 'is'), g('yamak-dogra', [[3.95, 5.15, 96]], 'is', { renk: '#d4c6b0' }), g('kethuda', [[2.75, 5.35, -140]], 'dur', { renk: '#e2c6a4', aksesuar: ['asa'] }), g('yamak', [[9.3, 1.25, 4]], 'is', { renk: '#c8cfd8' }), g('asci', [[9.9, 3.1, 184]], 'is', { renk: '#d8c0a8' }),
    { ad: 'sini', kim: [KISI('yamak-tepsi'), KISI('asci-tepsi'), KISI('yamak-tepsi-2')], n: 12, yol: [[9.7, -2.4], [8.2, -2.6], [6.7, -1.4], [6.5, 0.6], [6.0, 1.9], [5.0, 2.25], [3.4, 2.25], [1.6, 2.9], [0.6, 4.6], [0.4, 6.4], [0.4, 8.6], [1.6, 11.2], [9, 13.2], [22, 13.6], [36, 13.4]], yay: 0.12, dongu: 'sar', hiz: 0.95, aksesuar: ['sini'], tohum: 41 },
    { ad: 'cuval', kim: [KISI('yamak')], n: 3, yol: [[-30, 14.6], [-10, 14.0], [-2, 11.4], [-0.5, 8.6], [-0.5, 6.7], [-1.0, 6.1], [-2.0, 6.15]], yay: 0.1, dongu: 'gitgel', hiz: 0.85, renk: '#dccbb4', aksesuar: ['cuval'], tohum: 42 },
    { ad: 'avlu', kim: ['4-softa', KISI('cavus'), KISI('yamak')], n: 9, yol: [[-34, 16.5], [-10, 16.0], [12, 16.6], [34, 16.2]], yay: 1.2, dongu: 'gitgel', hiz: 0.9, tohum: 43 },
  ],
  isikler: [
    ...[-P, 0, P].map((x) => ({ yer: [x, 9.2, -3.7], guc: x ? 300 : 460, renk: '#ffeccb', r: 0.8 })), ...[-P, 0, P].map((x) => ({ yer: [x, 7.6, 3.7], guc: 170, renk: '#fff0d4', r: 0.7 })),
    ...[-P, 0, P].flatMap((x) => [-2.05, 0, 2.05].map((o) => ({ yer: [x + o, 0.42, -5.0], guc: 16, renk: '#ff8a3c', r: 0.16 }))),
    ...DEV.map(([x, z]) => ({ yer: [x + 0.55, 0.28, z + 0.62], guc: 34, renk: '#ff8436', r: 0.18 })),
    ...[[-9, 1.9, 6.4], [-5.8, 1.9, 6.4], [5.8, 1.9, 6.4], [9, 1.9, 6.4], [0, 2.0, 6.5]].map((yer) => ({ yer, guc: 70, renk: '#f4ead6', r: 0.6 })),
    { yer: [0.2, 1.7, -0.2], guc: 26, renk: '#ffd9a8', r: 0.5 },
    ...[[-4.2, 3.0, 2.4], [2.4, 3.2, 2.2]].map((yer) => ({ yer, guc: 60, renk: '#ffdfb4', r: 0.8 })),
  ],
  hava: [
    { tur: 'ates', yerler: DEV.flatMap(([x, z]) => [[x - 0.18, 0.14, z + 0.18], [x + 0.2, 0.14, z + 0.2], [x, 0.14, z - 0.15]]), boy: 0.5 }, { tur: 'ates', yerler: [-P, 0, P].flatMap((x) => [-2.05, 0, 2.05].map((o) => [x + o, 0.17, -5.62])), boy: 0.34 },
    { tur: 'halka', yerler: DEV.map(([x, z]) => [x, 0.52, z + 0.2]), boy: 0.9, renk: '#ff9448', parlak: 0.3 }, { tur: 'halka', yerler: [-P, 0, P].flatMap((x) => [-2.05, 0, 2.05].map((o) => [x + o, 0.42, -5.45])), boy: 0.62, renk: '#ff8a3c', parlak: 0.28 },
    { tur: 'duman', ad: 'bugu', yerler: DEV.map(([x, z]) => [x, 1.5, z]), n: 30, boyut: [0.4, 1.9], omur: 5.8, hiz: 0.62, yogun: 0.42, koz: 0, renk: '#e9e1d2', ruzgar: [0.03, 0, -0.05] },
    { tur: 'duman', ad: 'bugu', yerler: [-P, 0, P].flatMap((x) => [-2.05, 0, 2.05].map((o) => [x + o, 1.12, -6.2])), n: 12, boyut: [0.2, 1.0], omur: 4.2, hiz: 0.5, yogun: 0.2, koz: 0, renk: '#ded5c5', ruzgar: [0.0, 0, 0.05] },
    { tur: 'isin', yerler: [[0.1, 12.6, -3.7]], yon: [0.09, -0.99, 0.05], boyut: [1.7, 1.7], uzun: 12.4, renk: '#ffe9c2', parlak: 0.30 }, { tur: 'isin', yerler: [[-P + 0.1, 12.6, -3.7], [P + 0.1, 12.6, -3.7]], yon: [0.07, -0.99, 0.04], boyut: [1.5, 1.5], uzun: 11.6, renk: '#ffe4ba', parlak: 0.20 },
    { tur: 'isin', yerler: [[-8.95, 2.1, 7.1], [-5.85, 2.1, 7.1], [0, 1.8, 7.1], [5.85, 2.1, 7.1], [8.95, 2.1, 7.1]], yon: GUN, boyut: [1.1, 1.3], uzun: 3.6, renk: '#ffe6bc', parlak: 0.06 },
    { tur: 'toz', kutu: [-10, 0.6, -6, 10, 7, 6.6], n: 500, boy: 0.007, renk: '#ffdfb0' },
  ],
  bilgi: [
    { baslik: 'Bacanın altı', yer: [-1.4, 3.6, -4.0], menzil: 14, duzey: 'belgeli', metin: 'Mutfaklar yan yana on birimden oluşur. Her birimde önde hazırlık bölümü, arkasında yemeğin piştiği bölüm vardır. Çatıda iki sıra hâlinde yirmi baca yükselir; bu bacaları Mimar Sinan’ın eklediği yazılır.', kaynak: [{ ad: 'Fatma Sedes, “Topkapı Palace Kitchens… Matbah-ı Amire”, Aydın Gastronomy 9/2 (2025)', url: 'https://dergipark.org.tr/en/download/article-file/4412731' }, { ad: 'Vikipedi (İngilizce), Topkapı Palace', url: 'https://en.wikipedia.org/wiki/Topkap%C4%B1_Palace' }] },
    { baslik: 'Bin kişilik mutfak', yer: [3.35, 2.05, -2.7], menzil: 12, duzey: 'belgeli', metin: 'Yamaklar, kalfalar ve ustalar bölük bölük çalışırdı. Padişahın, Harem’in, divanın ve Enderun’un yemeği ayrı mutfaklarda pişerdi. Saray büyüdükçe kadro da kabardı; III. Murad’ın son yıllarında mutfak halkı bini aştı.', kaynak: [{ ad: 'Fatma Sedes, Aydın Gastronomy 9/2 (2025)', url: 'https://dergipark.org.tr/en/download/article-file/4412731' }, { ad: 'Arif Bilgin, “Ottoman Palace Cuisine of the Classical Period” (2008)', url: 'https://muslimheritage.com/ottoman-palace-cuisine-of-the-classical-period/' }] },
    { baslik: 'Divan yemeği', yer: [4.9, 1.75, 4.55], menzil: 11, duzey: 'belgeli', metin: 'Divan günlerinde yemek yalnız vezirlere çıkmazdı. Davası için bekleyen halka ve avluda duran askerlere de buradan yollanırdı. Ulufe günlerinde yeniçerilere dağıtılan çorba da bu kazanlarda pişerdi.', kaynak: [{ ad: 'Zeynep Tarım, “Osmanlı Devleti’nin yönetim merkezi olarak Topkapı Sarayı”, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/osmanli-devletinin-yonetim-merkezi-olarak-topkapi-sarayi-74.pdf' }, { ad: 'Zeynep Tarım Ertuğ, “The Ottoman Imperial Kitchens as Imarets” (2007)' }] },
    { baslik: 'Sinan’ın onarımı', yer: [-3.7, 2.7, 1.2], menzil: 12, duzey: 'belgeli', metin: '1574’te çıkan yangın mutfakları harap etti. II. Selim onarımı Mimar Sinan’a verdi; bugün Marmara’dan bakınca görülen baca sırası onun yenilediği yapıdır.', kaynak: [{ ad: 'Gülru Necipoğlu, Architecture, Ceremonial, and Power: The Topkapı Palace (1991)' }, { ad: 'Nicole Kançal-Ferrari, “Topkapı Sarayı”, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/topkapi-sarayi-302.pdf' }, { ad: 'Vikipedi (İngilizce), Topkapı Palace', url: 'https://en.wikipedia.org/wiki/Topkap%C4%B1_Palace' }] },
  ],
  gez: { baslangic: [-1.2, 4.0, 160, 0], alan: [-10.4, -6.6, 10.4, 19.5], adim: 0.2, tavan: 2.7, yasak: [[[-10.6, -6.8], [10.6, -6.8], [10.6, -5.3], [-10.6, -5.3]], [[-3.2, -5.6], [-2.0, -5.6], [-2.0, -4.2], [-3.2, -4.2]], [[4.0, -5.6], [5.5, -5.6], [5.5, -4.4], [4.0, -4.4]], [[-10.6, -5.6], [-9.4, -5.6], [-9.4, -3.8], [-10.6, -3.8]], [[9.3, -5.6], [10.6, -5.6], [10.6, -3.9], [9.3, -3.9]], [[-9.3, 7.8], [-1.9, 7.8], [-1.9, 9.3], [-9.3, 9.3]], [[1.8, 7.8], [9.5, 7.8], [9.5, 9.2], [1.8, 9.2]]] },
  pisir: { boy: 3072, ornek: 14 },
  cekim: {
    'saray-mutfagi': { yol: [{ p: [-2.6, 3.0, 5.6], b: [1.4, 2.8, -3.6], a: 56 }, { p: [-1.75, 1.85, 2.5], b: [1.25, 2.15, -3.6], a: 52 }, { p: [-1.45, 1.7, 1.75], b: [1.5, 2.05, -3.6], a: 51 }], sure: 40,
      dar: [{ p: [-0.6, 2.6, 4.6], b: [0.7, 2.9, -3.6], a: 66 }, { p: [-0.5, 1.8, 2.4], b: [0.9, 2.1, -3.4], a: 62 }] },
  },
  ses: { kalabalik: 0.35, ates: 0.3, yanki: 0.25 },
  belge: {
    ozet: 'Birim düzeni, iki sıra baca, 1574 yangını ve Sinan’ın onarımı kaynaklara dayanır. Yapı ayakta; bugün saray mutfağı ve porselen koleksiyonu burada sergileniyor. Sahnede on birimden üçü kuruldu.',
    duzey: 'tahmin',
    kaynaklar: [{ ad: 'Gülru Necipoğlu, Architecture, Ceremonial, and Power: The Topkapı Palace in the Fifteenth and Sixteenth Centuries (1991)' }, { ad: 'Fatma Sedes, “Topkapı Palace Kitchens… Matbah-ı Amire”, Aydın Gastronomy 9/2 (2025)', url: 'https://dergipark.org.tr/en/download/article-file/4412731' }, { ad: 'Zeynep Tarım, “Osmanlı Devleti’nin yönetim merkezi olarak Topkapı Sarayı”, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/osmanli-devletinin-yonetim-merkezi-olarak-topkapi-sarayi-74.pdf' }, { ad: 'Arif Bilgin, “Ottoman Palace Cuisine of the Classical Period” (2008)', url: 'https://muslimheritage.com/ottoman-palace-cuisine-of-the-classical-period/' }, { ad: 'Vikipedi (İngilizce), Topkapı Palace', url: 'https://en.wikipedia.org/wiki/Topkap%C4%B1_Palace' }],
    temsili: ['Ölçüler, kubbeli ve bacalı bölümlerin yeri, ocak sekisi, ortadaki serbest kazanlar ve tezgâhların yeri', 'Aşçıların kıyafeti, pişen yemekler ve kapların biçimi', 'Avlunun karşısındaki kiler yapısı'],
  },
};
