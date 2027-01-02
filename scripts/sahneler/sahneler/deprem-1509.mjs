// 11 Eylül 1509 sabahı, “Küçük Kıyamet”in ertesi. Kara surlarına yakın bir mahalle meydanı (yeri temsilî). −Z kuzeybatı: arkada çatlak kara surları.
import { rastgele, fbm, yumusak, dizi, serp } from '../ortak.mjs';
const f = rastgele(1509), D = '#depremler/', S = '#karadan-gemiler/';
const der = (a) => (a * 180) / Math.PI, bak = (x, z, a, b, o = 0) => der(Math.atan2(a - x, b - z)) + o;
const h = (x, z) => { const d = Math.hypot(x / 1.3, z); return 0.12 * (fbm(x / 6, z / 6, 3, 5) - 0.5) * yumusak(d, 0, 6) + (fbm(x / 60, z / 60, 3, 9) - 0.5) * 5 * yumusak(d, 34, 110) + 1.6 * yumusak(-z, 24, 60); };
const CAMI = [8.6, -10.5, -14]; // cami: x, z, dönüş (ön yüz meydana)
const cy = (x, z) => { const a = (CAMI[2] * Math.PI) / 180; return [CAMI[0] + x * Math.cos(a) + z * Math.sin(a), CAMI[1] - x * Math.sin(a) + z * Math.cos(a)]; }; // caminin yerel (x, z)’si → sahne
const SUR = -58; // iç surun şehir yüzü
const K = {
  ambraseys: { ad: 'N. N. Ambraseys ve C. F. Finkel, The Seismicity of Turkey and Adjacent Areas (Eren, 1995)' },
  ambraseys2: { ad: 'N. N. Ambraseys, “The Earthquake of 1509 in the Sea of Marmara, Turkey, Revisited”, Bulletin of the Seismological Society of America 91/6 (2001)', url: 'https://doi.org/10.1785/0120000305' },
  sawai: { ad: 'K. Sawai, “The 1509 Istanbul Earthquake and Subsequent Recovery”, Mediterranean World 22 (2015)' },
  afyoncu: { ad: 'E. Afyoncu, “İstanbul’u 510 yıl önce yıkan ‘Küçük Kıyamet’”, Sabah, 18 Ağustos 2019', url: 'https://www.sabah.com.tr/yazarlar/erhan-afyoncu/2019/08/18/istanbulu-510-yil-once-yikan-kucuk-kiyamet' },
};
const EV = ['3/ev-tek-katli-yigma/sokak', '3/ev-iki-katli-gurfeli/balkonlu', '3/ev-tek-katli-yigma/sokak'];
export default {
  id: 'deprem-1509', ozel: 'deprem-1509', ad: 'Küçük kıyamet', tarih: 'Eylül 1509', odak: [2, 0], yaricap: 40, yakinMenzil: 80, ortaMenzil: 170,
  gok: { hdr: 'sabah', gunes: { az: 104, yuk: 21, guc: 8, renk: '#ffd2a0' }, siddet: 1, pozlama: 0.64, sis: { renk: '#d2c4ae', uzak: 420, tavan: 180 } },
  zemin: { kare: [-34, -32, 34, 36], adim: 1, uzak: 420, buyume: 1.25, h, kat: ['kuru-toprak', 'toprak', 'moloz', 'ot'], olcek: [3.4, 3.2, 2.6, 3],
    agirlik: (x, z) => { const n = fbm(x / 7, z / 7, 4, 6), d = Math.hypot((x - 9) / 13, (z + 3) / 9), e = Math.hypot((x + 20) / 8, (z + 3) / 8); return [1, 1.2 * yumusak(n, 0.42, 0.62), 1.5 * yumusak(n + 0.8 * (1 - Math.min(d, e)), 0.8, 1.2), 1.5 * yumusak(n + 0.3 * yumusak(Math.hypot(x, z), 18, 40), 0.6, 0.8)]; } },
  yapilar: () => [
    { m: D + 'mescit', x: CAMI[0], z: CAMI[1], y: 0.05, r: CAMI[2], lod: 'yakin' },
    // minarenin üst kısmı meydana yattı; caminin köşesi döküldü
    { m: D + 'yatik-minare-k', x: 11.6, z: -0.6, y: 0, r: 196, s: 0.95, lod: 'yakin' }, { m: D + 'yigin-b', x: 13.6, z: -3.2, y: 0, r: 30, s: 0.9, lod: 'yakin', modul: false }, { m: D + 'yigin-c', x: 9.6, z: -4.6, y: 0.3, r: 200, lod: 'yakin', modul: false }, { m: D + 'yigin-c', x: 3.4, z: 3.6, y: 0, r: 70, s: 0.8, lod: 'yakin', modul: false },
    // sağda ve solda çökmüş evler
    { m: '3/ev-tek-katli-yigma/yikik', x: 23.2, z: 6.2, r: -98, lod: 'yakin' }, { m: D + 'yigin-ev', x: 17.6, z: 6.6, y: 0, r: 100, lod: 'yakin', modul: false },
    { m: '3/ev-tek-katli-yigma/yikik', x: -22.4, z: -3.0, r: 82, lod: 'yakin' }, { m: D + 'yigin-ev', x: -16.6, z: -2.4, y: 0, r: 10, lod: 'yakin', modul: false }, { m: D + 'yigin-ev', x: -20.6, z: -5, y: 0.2, r: 140, s: 0.9, lod: 'yakin', modul: false },
    { m: '3/ev-tek-katli-yigma/sokak', x: -15.6, z: -17.6, r: 28, lod: 'yakin' }, { m: '3/ev-iki-katli-gurfeli/balkonlu', x: -5.4, z: -23.4, r: 6, lod: 'yakin' }, { m: '3/ev-tek-katli-yigma/sokak', x: -25.6, z: 10.6, r: 96, lod: 'yakin' }, { m: '3/ev-iki-katli-gurfeli/balkonlu', x: 24.6, z: -9.4, r: -78, lod: 'yakin' }, { m: '3/ev-tek-katli-yigma/sokak', x: 24.4, z: 18.4, r: -94, lod: 'yakin' },
    { m: '3/ev-tek-katli-yigma/sokak', x: -21.6, z: 23.6, r: 120, lod: 'yakin' }, { m: '3/ev-iki-katli-gurfeli/balkonlu', x: 18.4, z: 27.2, r: 212, lod: 'yakin' }, { m: '3/ev-tek-katli-yigma/sokak', x: -3.4, z: 33.6, r: 176, lod: 'yakin' }, { m: '3/ev-iki-katli-gurfeli/balkonlu', x: 9.2, z: 34, r: 186, lod: 'yakin' }, { m: '3/ev-iki-katli-gurfeli/balkonlu', x: -13.2, z: 31.2, r: 160, lod: 'yakin' },
    // kara surları: çatlak kule, yıkılmış perde
    ...[-3, -2, 1, 2, 3].map((i) => ({ m: '3/kara-surlari/perde', x: i * 20 - 6, z: SUR, y: 1, r: 180, lod: 'orta' })), { m: '3/sur-ic-kule/yikik', x: -16, z: SUR + 2, y: 1, r: 20, lod: 'yakin' }, { m: '3/sur-ic-kule/yikik', x: 36, z: SUR + 2, y: 1, r: 200, lod: 'yakin' }, ...[-6, -5, -4, 4, 5, 6].map((i) => ({ m: '3/kara-surlari/perde', x: i * 20 - 6, z: SUR, y: 1, r: 180, lod: 'orta' })),
    { m: D + 'yigin-a', x: -7, z: SUR + 1, y: 1.2, r: 20, s: 1.2, lod: 'orta', modul: false },
    // çadırlar
    { m: '3/osmanli-cadiri/asker', x: -9.6, z: -8.2, r: 60, s: 0.72, lod: 'yakin' }, { m: '3/osmanli-cadiri/asker', x: -4.2, z: -13.6, r: 30, s: 0.7, lod: 'yakin' }, { m: D + 'barinak-1', x: -10.4, z: 2.8, r: 52, lod: 'yakin', modul: false }, { m: D + 'barinak-2', x: -5.6, z: -4.0, r: 24, lod: 'yakin', modul: false }, { m: D + 'barinak-1', x: -15.4, z: 8.6, r: 88, lod: 'yakin', modul: false }, { m: D + 'barinak-2', x: 14.8, z: 14.8, r: -120, lod: 'yakin', modul: false },
    // arkadaki mahalle
    ...serp({ alan: [-95, -48, 95, -30], n: 26, ara: 11, tohum: 3, uygun: (x, z) => (Math.hypot(x - 8, z + 16) < 14 || Math.abs(x + 15) < 9 ? 0 : 1) }).map((p) => ({ m: f.sec(EV), x: p.x, z: p.z, r: f.sec([0, 20, -15, 90, -90]), lod: 'orta', modul: true })),
    ...serp({ alan: [-95, -28, 95, 90], n: 60, ara: 12.5, tohum: 5, uygun: (x, z) => (Math.abs(x) < 34 && z < 42 ? 0 : 1) }).map((p) => ({ m: f.sec(EV), x: p.x, z: p.z, r: f() * 360, lod: 'uzak', modul: true })),
  ],
  esya: () => [
    { m: '@3-kazan', x: -7.0, z: 0.8, y: 0.22, r: 0, s: 0.8 }, { m: '!3-ates-ocagi', x: -7.0, z: 0.8, r: 20 }, { m: '!3-kuyu-bilezik', x: -7.6, z: 12.6, r: 60, s: 0.9 },
    { m: '@3-hasir', x: -8.6, z: 6.3, r: 30 }, { m: '!3-odun-yigini', x: -3.0, z: -7.6, r: 80, s: 0.8 },
    { m: '!3-araba-okuz', x: 7.6, z: 10.8, r: 74 }, { m: '!0-merdiven-dayama', x: -18.9, z: 0.9, r: 80 },
  ],
  agac: () => [
    { m: '0/dut', x: 17.0, z: -20, r: 40, s: 1.35, lod: 'yakin' }, { m: '0/dut', x: -13.8, z: -9.6, r: 90, s: 0.9, lod: 'yakin' }, { m: '0/servi-olgun', x: 1.4, z: -21.5, r: 0, s: 0.8, lod: 'yakin' }, { m: '0/servi-olgun', x: 3.8, z: -20.6, r: 80, s: 0.5, lod: 'yakin' }, { m: '0/dut', x: -28, z: 2, r: 10, lod: 'orta' },
    ...serp({ alan: [-90, -52, 90, 80], n: 40, ara: 12, tohum: 8, uygun: (x, z) => (Math.abs(x) < 32 && z > -30 && z < 42 ? 0 : 0.7) }).map((p) => ({ m: f.sec(['0/dut', '0/servi-olgun', '0/dut']), x: p.x, z: p.z, r: p.a, s: 0.7 + p.u * 0.3, lod: 'uzak' })),
  ],
  cim: () => serp({ alan: [-32, -26, 32, 34], n: 2600, ara: 0.4, tohum: 21, uygun: (x, z) => 0.9 * yumusak(fbm(x / 7, z / 7, 4, 6) + 0.3 * yumusak(Math.hypot(x, z), 18, 40), 0.66, 0.85) }).map((p) => ({ x: p.x, z: p.z, s: 0.7 + p.u * 0.6, t: Math.floor(p.v * 4) })),
  hareketli: dizi(8, () => ({ m: D + 'tas', ad: 'tas', x: 12, y: -3, z: -4 })),
  aksesuar: {
    sarik: { m: S + 'sarik', kemik: 'bas', yer: [0, -0.01, 0] }, sarikK: { sekil: 'kavuk', kemik: 'bas', renk: '#a08a62', olcek: 0.78, yer: [0, -0.02, 0] }, kazma: { sekil: 'kazma', kemik: 'elSag' }, kurek: { sekil: 'kurek', kemik: 'elSag' }, sirik: { sekil: 'sopa', kemik: 'elSag' }, tas: { sekil: 'taskiri', kemik: 'sirt' }, sepet: { sekil: 'sepet', kemik: 'elSol' }, kova: { sekil: 'kova', kemik: 'elSag' },
  },
  kalabalik: () => {
    const USTA = ['4-kurt-arnavut-tasra', '4-hamal', '3-bostanci-koylu'], SK = ['sarik', 'sarikK', 'sarik'];
    return [
      // Yatan minareyi parçalayıp kaldıranlar
      { ad: 'kazan', kim: USTA, yerler: [[9.6, 2.2, 190], [6.7, 0.5, 20], [4.7, 3.5, 170], [2.2, 0.9, 10], [12.2, -0.9, 200]], yap: 'vur', klipler: ['vur', 'kos', 'dur', 'yuru'], aksesuar: ['kazma'], tohum: 1 },
      { ad: 'kaldiran', kim: ['4-hamal', '3-bostanci-koylu', '4-kurt-arnavut-tasra'], yerler: [[7.9, 2.8, 185], [0.2, 4.6, 150], [-0.4, 2.8, 95]], yap: 'cek', klipler: ['cek', 'kos', 'dur', 'yuru'], aksesuar: SK, oran: 0.7, tohum: 2 },
      { ad: 'ayiklayan', kim: ['3-bostanci-koylu', '4-hamal', '4-kurt-arnavut-tasra'], yerler: [[10.9, -3.0, 70], [12.0, -1.9, 130], [15.6, -1.0, 200], [8.4, -2.2, 60]], yap: 'egil', klipler: ['egil', 'kos', 'dur', 'yuru'], aksesuar: SK, tohum: 3 },
      { ad: 'tasiyan', kim: ['4-hamal', '3-bostanci-koylu', '4-kurt-arnavut-tasra'], n: 8, yol: [[7.4, 3.9], [5.6, 6.2], [3.8, 9.2], [4.4, 12.0], [6.2, 12.9]], hiz: 0.85, yay: 0.45, dongu: 'gitgel', aralik: 3.1, aksesuar: ['tas', 'sarik', 'sepet'], oran: 1, tohum: 4 },
      // Çöken evin başında arayanlar
      { ad: 'evkazan', kim: ['4-kurt-arnavut-tasra', '3-bostanci-koylu', '4-hamal'], yerler: [[-13.6, -1.0, 250], [-14.0, -3.8, 290], [-16.2, 0.8, 190], [-16.6, -5.4, 350]], yap: 'egil', klipler: ['egil', 'kos', 'dur', 'yuru'], aksesuar: SK, tohum: 5 }, { ad: 'evkazan2', kim: ['3-bostanci-koylu', '4-kurt-arnavut-tasra'], yerler: [[15.0, 4.6, 80], [15.4, 8.8, 120]], yap: 'vur', aksesuar: ['kazma'], tohum: 6 },
      // Çadırların önünde: ocak başı, oturanlar, çocuklar, su taşıyanlar
      { ad: 'kadinlar', kim: ['4-musluman-kadin-ferace', '3-halk-kadin'], yerler: [[-5.9, 0.3, 300], [-9.3, 7.6, 140]], yap: 'dur', klipler: ['dur', 'egil'], renk: '#e8dcc0', tohum: 7 }, { ad: 'kadinlar2', kim: ['3-su-tasiyan', '3-halk-kadin'], yerler: [[-7.6, 2.0, 150], [-10.4, -3.2, 60]], yap: 'is', klipler: ['is', 'egil'], renk: '#cdbba4', tohum: 8 },
      { ad: 'cocuk', kim: ['3-halk-kadin', '3-bostanci-koylu', '3-su-tasiyan'], yerler: [[-5.2, 1.4, 260], [-10.2, 7.3, 110], [-4.6, 0.8, 270]], yap: 'dur', olcek: 0.62, renk: '#e6d6ba', tohum: 9 },
      { ad: 'oturan', kim: ['3-sepetci'], yerler: [[-9.2, 0.9, 80], [-12.6, 9.6, 80]], yap: 'dur', tohum: 10 }, { ad: 'oturan2', kim: ['3-sepetci'], yerler: [[-4.0, -2.6, 60], [13.4, 15.2, -140]], yap: 'dur', renk: '#a8b0b8', tohum: 11 },
      { ad: 'cadirci', kim: ['4-kurt-arnavut-tasra', '3-bostanci-koylu'], yerler: [[-6.6, -9.8, 200], [-1.6, -11.2, 230]], yap: 'cek', klipler: ['cek', 'egil'], aksesuar: ['sarik'], tohum: 12 },
      { ad: 'su', kim: ['3-su-tasiyan', '3-halk-kadin', '4-musluman-kadin-ferace'], n: 4, yol: [[-6.6, 11.2], [-5.4, 8.6], [-5.6, 6.6], [-3.4, 3.4], [-3.0, -1.0]], hiz: 0.8, yay: 0.4, dongu: 'gitgel', aralik: 5, renk: '#c4ccb4', tohum: 13 },
      { ad: 'imam', kim: ['4-alim', '4-softa', '4-softa'], yerler: [[3.6, -4.4, 160], [2.4, -3.9, 130], [4.7, -3.7, 190]], yap: 'dua', klipler: ['dua', 'egil'], tohum: 14 },
      // Kameraya yakın, arkası dönük bakanlar
      { ad: 'seyreden', kim: ['3-soylu-erkek'], yerler: [[7.5, 14.5, 192]], yap: 'dur', klipler: ['dur', 'egil'], renk: '#c8b8a4', aksesuar: ['sarik'], tohum: 15 }, { ad: 'seyreden2', kim: ['4-softa'], yerler: [[8.7, 15.2, 204]], yap: 'dur', klipler: ['dur', 'egil'], renk: '#a9b5a2', tohum: 16 },
      { ad: 'gocen', kim: ['4-hamal-yuklu', '4-kurt-arnavut-tasra', '3-halk-kadin', '4-hamal'], n: 6, yol: [[27, 13], [16, 11.4], [10, 9.4], [2, 9.6], [-8, 11.6], [-18, 15], [-30, 17]], hiz: 0.75, yay: 0.5, dongu: 'sar', aralik: 7, aksesuar: ['sarik'], oran: 0.3, tohum: 17 },
      { ad: 'okuz', kim: ['0-okuz'], yerler: [[10.6, 10.4, 254], [10.4, 9.3, 254]].map(([x, z, r]) => [x, z, r]), yap: 'dur', tohum: 18 }, { ad: 'kopek', kim: ['0-kopek-sokak'], yerler: [[-4.6, 11.4, 60], [1.4, 10.8, 200]], yap: 'dur', tohum: 19 },
      { ad: 'guvercin', kim: ['0-guvercin'], yerler: dizi(16, () => [f.ara(1.6, 6.2), f.ara(5.4, 9.4), f() * 360]), yap: 'dur', olcek: 1.25, tohum: 20 },
    ];
  },
  hava: [
    { tur: 'duman', yerler: [[12, 1, -3], [-17, 1, -3], [18, 1, 7], [-9, 4, SUR + 6]], n: 14, boyut: [2, 11], omur: 17, hiz: 0.45, yogun: 0.24, renk: '#cbb491', ruzgar: [-0.5, 0, 0.2] },
    { tur: 'duman', yerler: [[-7.0, 0.7, 0.8]], n: 12, boyut: [0.2, 2.4], omur: 8, hiz: 1.1, yogun: 0.34, koz: 0.2, renk: '#8f877c', ruzgar: [-0.5, 0, 0.1] }, { tur: 'ates', yerler: [[-7.0, 0.1, 0.8]], boy: 0.55 },
    { tur: 'duman', ad: 'artci', yerler: [[13.6, 9, -7], [14.8, 10, -7.2], [12, 6, -6.6], [10.4, 10, -9]], n: 30, boyut: [0.7, 5.2], omur: 5, hiz: -1.3, yogun: 0.46, renk: '#d0c2a6', ruzgar: [-0.5, 0, 0.8], gizle: true },
    { tur: 'duman', ad: 'artci-yer', yerler: [[13, 0.8, -3], [10, 0.6, -2], [-17, 0.8, -2.5], [-16, 6, SUR + 5], [18, 0.8, 6.5]], n: 26, boyut: [1.5, 9], omur: 8, hiz: 0.6, yogun: 0.42, renk: '#d0c2a6', ruzgar: [-0.6, 0, 0.6], gizle: true },
    { tur: 'duman', yerler: [[60, 2, -70], [-60, 2, -50], [10, 2, SUR + 8]], n: 12, boyut: [6, 26], omur: 26, hiz: 0.5, yogun: 0.2, renk: '#cdb997', ruzgar: [-0.8, 0, 0.1] },
    { tur: 'toz', kutu: [-18, 0.3, -8, 20, 8, 20], n: 260 }, { tur: 'kus', yer: [4, 26, -24], r: 30, n: 10, boy: 0.5, renk: '#8f979e' }, { tur: 'kus', ad: 'ucan', yer: [4, 13, 0], r: 12, n: 18, boy: 0.42, hiz: 8, renk: '#aab0b8', gizle: true },
  ],
  bilgi: [
    { baslik: 'Yatan minare', metin: 'Dönemin tarihçisi Rûhî 109 mescidin yıkıldığını, minarelerin neredeyse hepsinin zarar gördüğünü yazar. Sonraki araştırmalar bu kadar çok yıkımı doğrulayamadı. Bu küçük cami belli bir yapıyı göstermez.', yer: [5.4, 2.2, 1.6], duzey: 'tahmin', kaynak: [K.ambraseys2, K.afyoncu], menzil: 22 },
    { baslik: 'Dışarıda geçen haftalar', metin: 'Artçı sarsıntılar haftalarca sürdü: kimi kaynak 18 gün, kimi bir buçuk ay der. Halk evine dönmeye korktu, bahçelerde ve meydanlarda çadırda, örtü altında yattı.', yer: [-7.2, 2.6, 0.2], duzey: 'belgeli', kaynak: [K.afyoncu, K.ambraseys2], menzil: 20 },
    { baslik: 'Çatlayan surlar', metin: 'Surların kırk dokuz burcu yıkıldı ya da hasar gördü. Hangi burcun nasıl kırıldığı bilinmiyor.', yer: [-11, 5, -20], duzey: 'tahmin', kaynak: [K.afyoncu, K.ambraseys], menzil: 40 },
    { baslik: 'On binlerce işçi', metin: 'Onarım için Anadolu’dan ve Rumeli’den ustalar, taşçılar, marangozlar getirildi, her haneden 22 akçe toplandı. Şehir surlarının onarımı 29 Mart 1510’da başladı, 1 Haziran’da bitti.', yer: [8.4, 2.4, 9.6], duzey: 'belgeli', kaynak: [K.sawai, K.afyoncu], menzil: 18 },
  ],
  gez: { baslangic: [4.4, 17.5, 176], alan: [-28, -14, 29, 33], adim: 0.25 },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.8 },
  cekim: { 'deprem-1509': {
    yol: [{ p: [-4, 13, 30], b: [4, 2, -8], a: 42 }, { p: [1.6, 2.5, 18.6], b: [5.4, 3.7, -6], a: 43 }, { p: [0.0, 2.3, 17.0], b: [5.4, 3.7, -6], a: 43 }], sure: 40, gelis: 6,
    dar: [{ p: [-4, 13, 30], b: [6, 4, -8], a: 54 }, { p: [2.6, 2.6, 19.6], b: [8, 4.2, -6], a: 54 }, { p: [1.4, 2.4, 18], b: [8, 4.2, -6], a: 54 }],
  } },
  ses: { ruzgar: 0.3, kalabalik: 0.4, kazma: 0.3, cekic: 0.25, ates: 0.15, kus: 0.35 },
  belge: { ozet: 'Deprem 10 Eylül 1509 gecesi oldu; yıkılan camiler, minareler ve surlar, çadırlarda geçen haftalar ve ertesi yılki onarım belgelidir. Meydan, cami ve evler belli bir yeri göstermez.', duzey: 'tahmin', kaynaklar: Object.values(K),
    temsili: ['Meydanın yeri ve düzeni; cami, minare ve evler', 'Surdaki kırıkların yeri', 'Evler 15. yüzyıl Konstantinopolis modellerinden uyarlandı', 'Kişilerin giysileri (1453 ve 1890 modellerinden uyarlandı)', 'Artçı sarsıntının anı'] },
};
