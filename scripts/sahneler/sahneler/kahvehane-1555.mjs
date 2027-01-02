// İlk kahvehane, Tahtakale, 1554–1555. İç mekân + kapı önü. X doğu, −Z kuzey; salonun ortası (0, 0), döşeme 0.
// Salon 12 × 9 m; güneyde (+Z) iki kepenkli açıklık ve kapı, doğuda ocak ve tezgâh, duvarlar boyunca sedir. Kişiler modeller/kahvehane-1555/figur.mjs'ten.
import { rastgele } from '../ortak.mjs';
import { KISI } from '../modeller/kahvehane-1555/figur.mjs';
const K = '#kahvehane-1555/', f = rastgele(1555), d2 = Math.PI / 180;
const SED = 0.47, SEKI = 0.347, KURSU = 0.4, OC = [6, 0.8], HAV = [1.7, 1.25], TV = [-1.3, 0.6], SAIR = [0.55, -0.45];
const AZ = 203, YUK = 37, GUN = [-Math.sin(AZ * d2) * Math.cos(YUK * d2), -Math.sin(YUK * d2), Math.cos(AZ * d2) * Math.cos(YUK * d2)]; // güneş ışığının gidiş yönü
let no = 0; const g = (kim, yerler, yap = 'dur', o = {}) => ({ ad: `k${no}`, kim: [].concat(kim).map((k) => (/^\d/.test(k) ? k : KISI(k))), yerler, yap, tohum: 100 + 7 * no++, ...o });
const bak = (x, z, [a, b]) => (Math.atan2(a - x, b - z) * 180) / Math.PI;
const sairE = (x, z, y = SED, sap = 0) => [[x, z, bak(x, z, SAIR) + sap, y]]; // şaire dönük
export default {
  id: 'kahvehane-1555', ad: 'İlk kahvehane', tarih: '1554–1555, Tahtakale', odak: [0, 0], yaricap: 8, yakinMenzil: 40, ortaMenzil: 60,
  gok: { hdr: 'gunduz', gunes: { az: AZ, yuk: YUK, guc: 16, renk: '#ffe2b4' }, siddet: 1.3, pozlama: 1.36, ic: true, titresim: 0.03, sis: { renk: '#4a3a28', uzak: 120 } },
  zemin: null,
  yapilar: () => [
    { m: K + 'kabuk', x: 0, z: 0, y: 0, lod: 'yakin', modul: false }, { m: K + 'sedirler', x: 0, z: 0, y: 0, lod: 'yakin', modul: false },
    { m: K + 'ocak', x: OC[0], z: OC[1], y: 0, r: -90, lod: 'yakin', modul: false }, { m: K + 'tezgah', x: 6, z: 2.12, y: 0, r: -90, lod: 'yakin', modul: false },
    { m: K + 'sadirvan', x: HAV[0], z: HAV[1], y: 0, lod: 'yakin', modul: false }, { m: K + 'peyke', x: TV[0], z: TV[1], y: 0, r: 45, lod: 'yakin', modul: false }, { m: K + 'kursu', x: SAIR[0], z: SAIR[1], y: 0, r: 245 + 90, lod: 'yakin', modul: false },
    { m: K + 'yayma', x: -0.55, z: -1.35, y: 0, r: 62, gecilir: true, lod: 'yakin', modul: false }, { m: K + 'hasir', x: 0.2, z: 3.0, y: 0, r: 90, gecilir: true, lod: 'yakin', modul: false }, { m: K + 'hasir', x: 3.6, z: -1.9, y: 0, r: 84, gecilir: true, lod: 'yakin', modul: false },
    { m: K + 'kup', x: 5.05, z: 4.0, y: 0, lod: 'yakin', modul: false },
    // Sokağın karşı sırası ve kahvehanenin iki yanı
    ...[['3/ev-iki-katli-gurfeli/dukkanli', -9.2, 15.6, 180], ['%3/dukkan/baharatci-revak', -2.4, 14.6, 180], ['3/ev-iki-katli-gurfeli/balkonlu', 4.6, 15.4, 180], ['%3/dukkan/kitapci-acik', 11.2, 13.8, 180], ['3/ev-iki-katli-gurfeli/dukkanli', 17.6, 15.6, 180], ['3/ev-tek-katli-yigma/sokak', -11.4, -0.4, 0], ['3/ev-iki-katli-gurfeli/dukkanli', 10.6, 0.2, 0]].map(([m, x, z, r]) => ({ m, x, z, y: 0, r, lod: 'orta', modul: false })),
  ],
  esya: () => [
    { m: K + 'tavla', x: TV[0], y: SEKI, z: TV[1], r: 45 }, { m: K + 'satranc', x: -0.1, y: 0.485, z: -3.88, r: 90 },
    { m: K + 'sini', x: -1.62, y: 0.012, z: -1.75, r: 20 }, { m: K + 'kitaplar', x: 3.62, y: 0.48, z: -3.75, r: 30 }, { m: K + 'kitaplar', x: -5.35, y: 0.48, z: 1.95, r: 80 }, { m: K + 'tepsi', x: 5.35, y: 0.48, z: -2.3, r: 100 }, { m: K + 'tepsi', x: 2.98, y: 0.48, z: 3.95, r: 40 }, { m: K + 'tepsi', x: -3.62, y: 0.48, z: 3.95, r: 200 },
    { m: '@4-rahle', x: -4.05, y: 0.485, z: -3.55, r: 8 },
    { m: K + 'kandil', x: -1.4, y: 3.58, z: -0.9, r: 0 }, { m: K + 'kandil', x: 1.4, y: 3.58, z: 0.4, r: 40 }, { m: K + 'kandil', x: 4.2, y: 3.58, z: -1.2, r: 80 }, { m: K + 'kandil', x: -4.2, y: 3.58, z: 1.2, r: 10 },
    { m: '@0-kedi-uyuyan', x: -5.3, y: 0.48, z: 2.85, r: 60 }, { m: '@3-pamuk-cuvali', x: 5.5, y: 0, z: 4.15, r: 200, s: 0.8 },
  ],
  aksesuar: { fincan: { m: K + 'fincan-el', kemik: 'elSol', yer: [0.0, 0.045, 0.03] }, tepsi: { m: K + 'tepsi-el', kemik: 'elSol', yer: [0.02, 0.035, 0.09] }, 'fincan-s': { m: K + 'fincan-el', kemik: 'elSag', yer: [0.0, 0.045, 0.03] }, gazel: { m: K + 'gazel', kemik: 'elSag', yer: [0.05, -0.015, 0.035], don: [-25, 0, 0] }, baston: { sekil: 'baston', kemik: 'elSag' } },
  kalabalik: () => [
    // Tavla: iki oyuncu yandan görünür, bir seyirci arkada ayakta
    g('ihtiyar', [[TV[0] + 0.5, TV[1] - 0.5, 315, SEKI]]), g('genc', [[TV[0] - 0.5, TV[1] + 0.5, 135, SEKI]], 'is'), g('molla', [[0.12, 1.5, 236]], 'is', { aksesuar: ['fincan-s'] }),
    // Gazel okuyan ve onu dinleyenler
    g('sair', [[SAIR[0], SAIR[1], 262, KURSU]], 'is', { aksesuar: ['gazel'] }),
    g('dervis', [[-0.95, -1.05, bak(-0.95, -1.05, SAIR), 0.012]]), g('kadi', [[-0.35, -1.95, bak(-0.35, -1.95, SAIR), 0.012]], 'is', { aksesuar: ['fincan'] }),
    // Satranç (kuzey sediri)
    g('genc', [[-0.78, -3.9, 90, SED]]), g('ihtiyar', [[0.6, -3.9, 270, SED]], 'is'),
    // Sedirlerde okuyanlar, içenler
    g('okur-2', [[-4.85, -3.9, 14, SED]]), g('tuccar', sairE(-3.0, -3.92, SED, -10), 'is', { aksesuar: ['fincan'] }), g('dinleyen', sairE(-2.0, -3.9)), g('okur', [[2.95, -3.92, -6, SED]]), g('icen', sairE(1.75, -3.9, SED, 8), 'is', { aksesuar: ['fincan'] }),
    g('bagdas', [[5.4, -2.95, 282, SED]], 'dur', { olcek: 0.9 }), g('okur-2', [[5.4, -1.65, 268, SED]]),
    g('tuccar', sairE(-5.4, -1.1), 'is', { aksesuar: ['fincan'] }), g('dervis', sairE(-5.4, 0.35)), g('okur', [[-5.4, 1.35, 84, SED]]),
    g('kadi', [[-4.35, 3.95, 186, SED]], 'is', { aksesuar: ['fincan'] }), g('icen', [[-2.95, 3.95, 168, SED]], 'is', { aksesuar: ['fincan'] }), g('bagdas', [[-1.85, 3.95, 190, SED]], 'dur', { olcek: 0.9 }),
    g('dinleyen', [[2.35, 3.95, 196, SED]]), g('okur-2', [[3.75, 3.95, 176, SED]]),
    // Kahveci, çıraklar, kapıda karşılaşanlar
    g('kahveci', [[4.45, 0.95, 98]], 'is'), g('4-softa', [[4.75, 2.75, 78]], 'is'),
    { ad: 'cirak', kim: [KISI('cirak')], n: 1, yol: [[4.0, -0.35], [3.2, -1.75], [1.3, -2.55], [-1.5, -2.75]], yay: 0, dongu: 'gitgel', hiz: 0.75, aksesuar: ['tepsi'], tohum: 9 },
    { ad: 'cirak-2', kim: [KISI('cirak')], n: 1, yol: [[4.3, 1.9], [3.0, 2.72], [0.6, 2.62], [-1.6, 2.62], [-3.3, 2.2], [-3.6, 0.6]], yay: 0, dongu: 'gitgel', hiz: 0.7, aksesuar: ['tepsi'], renk: '#c8d0c0', tohum: 10 },
    g('efendi', [[0.75, 3.95, 232]], 'is'), g('4-alim', [[-0.1, 3.35, 48]]),
    // Sokak
    { ad: 'sokak', kim: [KISI('efendi'), KISI('molla'), KISI('kahveci'), '4-hamal-yuklu', '4-softa', '4-musluman-kadin-ferace'], n: 11, yol: [[-15, 8.4], [-4, 8.0], [6, 8.5], [18, 8.1]], yay: 1.1, dongu: 'sar', hiz: 0.95, tohum: 21 },
    { ad: 'sokak-2', kim: [KISI('molla'), KISI('efendi'), '4-musluman-kadin-ferace', '4-yahudi-erkek'], n: 7, yol: [[18, 9.9], [6, 9.6], [-4, 10.0], [-15, 9.6]], yay: 0.5, dongu: 'sar', hiz: 0.85, tohum: 22 },
    g(['efendi', 'molla', '4-yahudi-erkek'], [[7.4, 6.6, 120], [8.3, 6.1, 300], [-6.6, 6.4, 60], [-5.8, 6.9, 235]], 'is'),
  ],
  isikler: [
    // Kepenk açıklıklarından ve kapıdan giren gök ışığı, sıvadan seken dolgu, ocağın koru
    ...[[-3.25, 1.75, 3.9], [3.6, 1.75, 3.9], [0.3, 1.9, 4.1]].map((yer) => ({ yer, guc: 95, renk: '#f2ecdf', r: 0.6 })),
    ...[[-3.6, 2.95, -2.4], [0.2, 3.0, -2.6], [3.6, 2.95, -2.6], [-3.8, 2.9, 1.2], [0.2, 3.0, 0.8]].map((yer) => ({ yer, guc: 72, renk: '#ffdfb4', r: 0.8 })),
    { yer: [5.5, 1.0, 0.75], guc: 60, renk: '#ff9a4c', r: 0.12 }, { yer: [4.85, 1.35, 0.8], guc: 24, renk: '#ffb070', r: 0.25 },
  ],
  hava: [
    { tur: 'ates', yerler: [[5.66, 0.74, 0.56], [5.6, 0.74, 0.84], [5.66, 0.74, 1.1]], boy: 0.27 }, { tur: 'halka', yerler: [[5.5, 0.95, 0.8]], boy: 1.5, renk: '#ff9a4c', parlak: 0.25 },
    { tur: 'duman', ad: 'bugu', yerler: [[5.6, 1.55, 0.54], [5.56, 1.08, 1.13]], n: 9, boyut: [0.05, 0.42], omur: 3.2, hiz: 0.32, yogun: 0.3, koz: 0, renk: '#e6ddcf', ruzgar: [-0.03, 0, 0] },
    { tur: 'duman', ad: 'bugu', yerler: [[-1.6, 0.48, -1.72]], n: 6, boyut: [0.03, 0.2], omur: 2.4, hiz: 0.16, yogun: 0.2, koz: 0, renk: '#e6ddcf', ruzgar: [0.01, 0, 0.01] },
    { tur: 'isin', yerler: [-4.55, -1.95, 2.55, 4.65].map((x) => [x, 3.12, 4.7]), yon: GUN, boyut: [0.55, 0.45], uzun: 5.3, renk: '#ffe4b8', parlak: 0.13 },
    { tur: 'isin', yerler: [[-4.55, 1.9, 4.75], [-3.25, 1.9, 4.75], [-1.95, 1.9, 4.75], [2.75, 1.9, 4.75], [4.45, 1.9, 4.75], [0.3, 1.9, 4.75]], yon: GUN, boyut: [1.05, 0.95], uzun: 3.6, renk: '#ffe4b8', parlak: 0.045 },
    { tur: 'toz', kutu: [-5, 0.4, -3, 5.4, 3.2, 4.2], n: 380, boy: 0.006, renk: '#ffe0b0' },
  ],
  bilgi: [
    { baslik: 'Hakem ile Şems', yer: [4.55, 2.15, 0.95], menzil: 12, duzey: 'belgeli', metin: 'Tarihçi Peçevî, ilk kahvehaneleri 962 yılında (1554–1555) Halepli Hakem ile Şamlı Şems’in açtığını yazar. İkisi de Tahtakale’de birer büyük dükkân tuttu. Gelibolulu Mustafa Âlî ise bir iki yıl daha erken bir tarih verir.', kaynak: [{ ad: 'TDV İslâm Ansiklopedisi, “Kahvehane”', url: 'https://islamansiklopedisi.org.tr/kahvehane' }, { ad: 'Peçevî Tarihi (17. yüzyıl)' }] },
    { baslik: 'Tavla ve satranç', yer: [TV[0], 1.55, TV[1]], menzil: 11, duzey: 'belgeli', metin: 'Peçevî müdavimleri anlatırken kiminin kitap okuduğunu, kiminin tavla ya da satranç oynadığını söyler. Kahvehane, erkeklerin ev, cami ve dükkân dışında oturup vakit geçirebildiği yeni bir yerdi.', kaynak: [{ ad: '“Le café à Istanbul au XVIIe siècle” (Peçevî’den çeviri)', url: 'https://books.openedition.org/iremam/1193' }, { ad: 'Ralph S. Hattox, Coffee and Coffeehouses (1985)' }] },
    { baslik: 'Gazel dinletenler', yer: [SAIR[0], 1.75, SAIR[1]], menzil: 11, duzey: 'belgeli', metin: 'Şairler yeni yazdıkları gazelleri burada okur, dinleyenler şiir üzerine konuşurdu. Peçevî’ye göre yirmi otuz kişilik topluluklar oluşuyordu; bir süre sonra oturacak yer bulmak güçleşti.', kaynak: [{ ad: '“Coffee and coffeehouses among the Ottomans” (B. Lewis’in Peçevî çevirisinden)', url: 'https://www.hurriyetdailynews.com/coffee-and-coffeehouses-among-the-ottomans-76123' }] },
    { baslik: 'Ocak ve fincanlar', yer: [5.2, 1.9, 2.6], menzil: 11, duzey: 'tahmin', metin: 'Kahve ocakta bakır ibriklerde pişer, kulpsuz küçük fincanlarla dağıtılırdı. Chester Beatty Kütüphanesi’ndeki bir Osmanlı minyatürü de kahvehaneyi böyle gösterir: ocak başında bir kahveci, raflarda kaplar, duvar boyunca oturanlar.', kaynak: [{ ad: 'Chester Beatty Library, Dublin, T 439, y. 9r (kahvehane minyatürü)' }, { ad: 'Ralph S. Hattox, Coffee and Coffeehouses (1985)' }] },
    { baslik: 'Tütün daha gelmedi', yer: [2.6, 2.0, 3.6], menzil: 11, duzey: 'belgeli', metin: 'Sonraki yüzyılların kahvehanesi çubuk ve nargile dumanıyla anılır. 1555’te ise tütün daha yaygın değildi: Osmanlı tarihçileri İstanbul’a gelişini 1598 ile 1606 arasına koyar.', kaynak: [{ ad: 'TDV İslâm Ansiklopedisi, “Tütün”', url: 'https://islamansiklopedisi.org.tr/tutun' }] },
  ],
  gez: { baslangic: [1.65, 3.35, 200, 0], alan: [-4.85, -3.35, 5.4, 7.2], adim: 0.2, tavan: 2.8, yasak: [[[-2.6, 0.95], [-1.65, 0], [-0.75, -0.75], [0.05, 0.1], [-0.9, 1.1], [-1.7, 1.95]]] },
  pisir: { boy: 3072, ornek: 14 },
  cekim: {
    kahvehane: { yol: [{ p: [-4.6, 2.35, -1.75], b: [1.6, 1.3, 0.9], a: 52 }, { p: [-4.05, 1.72, -1.5], b: [0.9, 1.05, 0.95], a: 48 }, { p: [-3.55, 1.5, -1.25], b: [1.2, 1.05, 0.75], a: 47 }], sure: 38,
      dar: [{ p: [-4.65, 2.35, -2.5], b: [-1.0, 1.05, 0.7], a: 60 }, { p: [-4.35, 1.75, -1.95], b: [-1.2, 0.95, 0.68], a: 58 }] },
  },
  ses: { kalabalik: 0.35, ates: 0.18, damla: 0.35, yanki: 0.12, kus: 0.08 },
  belge: {
    ozet: 'Peçevî’nin anlattığı ilk kahvehanelerden biri. Açılış yılı, yeri, sahiplerinin adı ve müdavimlerin ne yaptığı kaynağa dayanır. Dükkândan bugüne iz kalmadı; yapı, dizilişi ve kişiler temsilîdir.',
    duzey: 'tahmin',
    kaynaklar: [
      { ad: 'Peçevî Tarihi (17. yüzyıl)' }, { ad: 'TDV İslâm Ansiklopedisi, “Kahvehane”', url: 'https://islamansiklopedisi.org.tr/kahvehane' }, { ad: 'Ralph S. Hattox, Coffee and Coffeehouses: The Origins of a Social Beverage in the Medieval Near East (1985)' },
      { ad: '“Le café à Istanbul au XVIIe siècle”', url: 'https://books.openedition.org/iremam/1193' }, { ad: 'Chester Beatty Library, Dublin, T 439, y. 9r (kahvehane minyatürü)' },
    ],
    temsili: ['Dükkânın ölçüsü, direkleri, sediri ve fıskiyeli havuzu: ilk kahvehanenin biçimi yazılı değildir', 'Ocak, raflar ve kapların dizilişi', 'Kişiler ve giysileri; gazel okuyan, oyuncular ve kahveci', 'Karşı sıradaki yapılar ve sokak'],
  },
  ozel: 'kahvehane-1555',
};
