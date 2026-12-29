// Justinianus vebası, 542 baharı. X doğu, −Z kuzey (Haliç). Revaklı cadde kuzeye, küçük iskeleye iner; karşıda sisin içinde Sykai. Ölüler yalnız örtülü sedyelerle gösterilir.
import { rastgele, fbm, yumusak, dizi, serp } from '../ortak.mjs';
const f = rastgele(542), YOL = 0.1, REVAK = 0.3, SU = -1.0, KENAR = -24; // cadde, revak tabanı, su, rıhtımın deniz yüzü
const KARSI = 372; // Haliç’in karşı kıyısı
const C = 5.5; // caddenin yarı eni (stylobat ön kenarı)
/** Şehir yakası düz, arkada hafif yükselir; kuzeyde Haliç, 400 m ötede Sykai yamacı (temsilî) */
const h = (x, z) => {
  if (z > KENAR + 4) return -0.3 + yumusak(z, 96, 420) * 26 + (fbm(x / 70, z / 70, 3, 4) - 0.5) * 3 * yumusak(z, 100, 190);
  const karsi = -z - KARSI; if (karsi > 0) return -4 + yumusak(karsi, 0, 8) * 5.6 + yumusak(karsi, 12, 260) * 44 + (fbm(x / 90, z / 90, 3, 8) - 0.5) * 9 * yumusak(karsi, 30, 120);
  return -7;
};
const der = (a) => (a * 180) / Math.PI, bak = (x, z, a, b) => der(Math.atan2(a - x, b - z));
// Sedyelerin yolu: caddenin güney ucundan gelir, rıhtımda doğuya döner, revağın arkasından çıkar. 42 m arayla dört sedye.
const YOLU = [[1.7, 92], [1.6, 60], [1.5, 20], [1.2, 4], [0.7, -3], [0.55, -9], [1.1, -14.6], [4.6, -18.4], [13, -20], [40, -20], [72, -19], [84, -8], [86, 20]];
const SEDYE = [0, 1, 2, 3], ARA = 39, BAS = 85;
const TASI = ['2-insaat-iscisi', '2-denizci-hamal', '2-satici-seyyar', '2-sucu']; // tohumlar dördünü de farklı kişi yapar
const ODUNLU = ['%2/konut/insula-01', '%2/konut/insula-02', '%2/konut/insula-06', '%2/konut/insula-07', '%2/konut/kucuk-08', '%2/konut/kucuk-10', '%2/konut/villa-01'];
export default {
  id: 'veba-542', ad: 'Justinianus vebası', tarih: '542 baharı', odak: [0, -6], yaricap: 46, yakinMenzil: 62, ortaMenzil: 130,
  gok: { hdr: 'sisli', gunes: { az: 112, yuk: 27, guc: 4.2, renk: '#ffe9cf' }, siddet: 1, pozlama: 0.64, sis: { renk: '#b9bfbf', uzak: 430, tavan: 260 } },
  zemin: { kare: [-80, -20, 80, 100], adim: 4, uzak: 720, buyume: 1.25, h, kat: ['kuru-toprak', 'ot', 'tas-yol'], olcek: [3.4, 3.2, 3], agirlik: (x, z) => { const n = fbm(x / 14, z / 14, 3, 8); return [1, z < -300 ? 1.6 : 1.1 * yumusak(n, 0.5, 0.7), Math.abs(x) < 9 && z > 60 ? 2 : 0]; } },
  deniz: { y: SU, dalga: 0.07, yon: 60, renk: '#26393b', sig: '#58716a', berrak: 0.4 },
  yapilar: () => [
    // cadde
    ...dizi(4, (i) => ({ m: '#veba/yol', x: 0, z: 6 + i * 24, y: 0, r: 90, modul: false, lod: 'yakin' })),
    { m: '#veba/kose', x: -C, z: -6, y: 0, r: 90 }, { m: '#veba/kose', x: C, z: -6, y: 0, r: 180 },
    ...dizi(3, (i) => [{ m: '#veba/cadde-a', x: -C, z: 19 + i * 24, y: 0, r: 90, lod: i < 2 ? 'yakin' : 'orta' }, { m: '#veba/cadde-a', x: C, z: 19 + i * 24, y: 0, r: -90, lod: i < 2 ? 'yakin' : 'orta' }]),
    // rıhtım boyu
    ...dizi(7, (i) => ({ m: '#veba/meydan', x: (i - 3) * 24, z: -11, y: 0, modul: false, lod: 'yakin' })),
    { m: '2/liman-rihtimi-merdiven', x: 0, z: KENAR, y: -1.62, r: 180, lod: 'yakin' },
    ...[-3, -2, -1, 1, 2, 3].map((i) => ({ m: '2/liman-rihtimi', x: i * 24, z: KENAR, y: -1.62, r: 180, lod: Math.abs(i) < 2 ? 'yakin' : 'orta' })),
    ...[-1, 1].flatMap((s) => [{ m: '#veba/cadde-a', x: s * 30.5, z: -6, y: 0, r: 180, lod: 'orta' }, { m: '#veba/cadde-a', x: s * 54.5, z: -6, y: 0, r: 180, lod: 'orta' }, { m: '%2/konut/insula-03', x: s * 88, z: 5, y: -0.2, r: 180, lod: 'yakin' }]),
    { m: '#veba/mavna', x: 0.2, z: KENAR - 6.5, y: SU, r: 0, lod: 'yakin' },
    // cadde sonu ve arka mahalle
    { m: '%2/konut/taberna-05', x: -1, z: 106, y: -0.2, r: 180, lod: 'yakin' }, { m: '%2/konut/insula-03', x: -32, z: 108, y: -0.2, r: 180, lod: 'yakin' }, { m: '%2/konut/insula-05', x: 31, z: 107, y: -0.2, r: 180, lod: 'yakin' },
    ...[[-34, 22, 90], [-35, 52, 90], [-34, 82, 0], [34, 24, -90], [35, 54, -90], [34, 84, 0]].map(([x, z, r], i) => ({ m: i % 2 ? '%2/konut/insula-06' : '%2/konut/insula-03', x, z, y: -0.2, r, lod: 'yakin' })),
    ...(() => { const g = rastgele(4), o = []; for (let i = -4; i <= 4; i++) for (let j = 0; j < 4; j++) { const x = i * 36 + g.ara(-5, 5), z = 140 + j * 34 + g.ara(-4, 4); o.push({ m: g.sec(ODUNLU), x, z, y: h(x, z) - 0.6, r: g.sec([0, 90, 180, 270]), modul: true, lod: 'uzak' }); } return o; })(),
    // karşı yaka: Sykai suru ve evleri
    ...dizi(15, (i) => ({ m: '3/deniz-surlari/halic', x: (i - 7) * 48, z: -KARSI, y: SU, r: 0, modul: true, lod: 'uzak' })),
    ...(() => { const g = rastgele(7), o = []; for (let i = -9; i <= 9; i++) for (let j = 0; j < 4; j++) { const x = i * 34 + g.ara(-9, 9), z = -KARSI - 36 - j * 34 + g.ara(-8, 8); if (g() < 0.18) continue; o.push({ m: g.sec(ODUNLU), x, z, y: h(x, z) - 1.2, r: g.sec([0, 90, 180, 270]) + g.ara(-9, 9), modul: true, lod: 'uzak' }); } return o; })(),
  ],
  esya: () => [
    { m: '#veba/masa', x: 3.7, z: -10.9, y: YOL, r: 0 }, { m: '@2-tabure', x: 5.5, z: -12.1, y: YOL, r: 20 },
    { m: '#veba/araba', x: -5.2, z: -13.4, y: YOL, r: -90 },
    { m: '#veba/sedye-a', x: 2.75, z: -5.5, y: YOL, r: 4 }, // rahibin önünde veda
    { m: '#veba/sedye-b', x: -1.7, z: -19.9, y: YOL, r: 8 }, { m: '#veba/sedye-a', x: -3.0, z: -19.4, y: YOL, r: 3 }, // bekleyen sedyeler
    { m: '0/mangal-roma', x: 4.75, z: 1.7, y: YOL },
    { m: '@2-amfora-sepeti', x: -6.4, z: 5.2, y: REVAK, r: 40 }, { m: '@2-zeytinyagi-testisi', x: -6.2, z: 6.0, y: REVAK, r: 100 }, { m: '@2-firin-kufesi', x: -4.4, z: 14.6, y: YOL, r: 30 },
    { m: '@2-taberna', x: -7.4, z: 11.8, y: REVAK, r: 90 }, { m: '@2-su-teknesi', x: 4.6, z: 21.5, y: YOL, r: 90 }, { m: '@2-zeytinyagi-testisi', x: 6.5, z: 17.2, y: REVAK, r: 10 },
    { m: '@2-tabure', x: -4.6, z: 27, y: YOL, r: 130 }, { m: '@2-amfora-sepeti', x: 6.6, z: 31, y: REVAK, r: 200 },
  ],
  hareketli: [
    ...SEDYE.map((i) => ({ m: ['#veba/sedye-a', '#veba/sedye-c', '#veba/sedye-b', '#veba/sedye-a'][i], ad: 'sedye', x: 1.6, y: 0.7, z: 10 + i * 30 })),
    { m: '#veba/mavna', ad: 'giden', x: 60, y: SU, z: -60, yuz: 0.5, yol: [[150, -46, SU], [70, -52, SU], [22, -66, SU], [2, -92, SU], [-14, -140, SU], [-34, -230, SU], [-60, -360, SU]], hiz: 0.75, bas: 128 },
    { m: '2/ticaret-gemisi-demirli', ad: 'demirli', x: 27, y: SU, z: -78, r: 118, yuz: 0.35 }, { m: '2/kayik-sandal', ad: 'demirli', x: -13.5, y: SU, z: -26.4, r: 91, yuz: 0.4 }, { m: '2/kayik-sandal', ad: 'demirli', x: 11.5, y: SU, z: -27.2, r: 84, yuz: 0.5 },
  ],
  aksesuar: { buhurdan: { m: '#veba/buhurdan', kemik: 'elSag', don: [92, 0, 0] }, hac: { sekil: 'hac', kemik: 'elSag' }, mum: { sekil: 'mum', kemik: 'elSag' }, mizrak: { sekil: 'mizrak', kemik: 'elSag' }, ferman: { sekil: 'ferman', kemik: 'elSol' }, kurek: { sekil: 'sopa', kemik: 'elSag' } },
  kalabalik: () => [
    ...SEDYE.map((i) => ({ ad: `tasiyan${i}`, kim: TASI, n: 4, yol: YOLU.map(([x, z]) => [x, z, YOL]), sira: 2, yay: 0.62, aralik: 2.3, hiz: 0.6, bas: BAS + i * ARA, yap: 'tut', klipler: ['tut', 'yuru'], renk: ['#d9cdb8', '#c9c2b4', '#d8c3a6', '#c4bcae'][i], tohum: [18, 95, 112, 86][i] })),
    { ad: 'yakinlar', kim: ['2-kadin-yoksul', '2-kadin-orta'], n: 2, yol: YOLU.map(([x, z]) => [x, z, YOL]), sira: 2, yay: 0.9, aralik: 1, hiz: 0.6, bas: BAS - 2.6, renk: '#b9b0a6', tohum: 12 },
    { ad: 'yakinlar2', kim: ['2-kumas-saticisi', '2-forum-hatibi'], n: 2, yol: YOLU.map(([x, z]) => [x, z, YOL]), sira: 2, yay: 0.9, aralik: 1, hiz: 0.6, bas: BAS + 2 * ARA - 2.6, renk: '#b4aca4', tohum: 9 },
    // rahip, haç taşıyan diyakoz, mumlu keşiş
    { ad: 'rahip', kim: ['3-papaz'], yerler: [[4.05, -5.3, -88, YOL]], yap: 'tut', aksesuar: ['buhurdan'], renk: '#d8cdb8', tohum: 1 },
    { ad: 'diyakoz', kim: ['2-din-adami'], yerler: [[4.0, -6.8, -62, YOL]], yap: 'dur', aksesuar: ['hac'], tohum: 2 }, { ad: 'kesis', kim: ['3-kesis-rahibe'], yerler: [[4.3, -4.0, -110, YOL]], yap: 'dua', tohum: 3 },
    { ad: 'veda', kim: ['2-kumas-saticisi', '2-kadin-yoksul'], yerler: [[2.65, -3.75, 184, YOL], [2.05, -7.05, 40, YOL]], yap: 'egil', renk: '#a9a19a', tohum: 8 },
    // kapıda bekleyen aile: oturan hasta, başında iki kadın, ayakta baba, çocuk
    { ad: 'hasta', kim: ['2-seyirci'], yerler: [[6.0, -1.5, -70, REVAK]], yap: 'dur', renk: '#a89f94', tohum: 4 }, { ad: 'bakan', kim: ['2-kadin-yoksul'], yerler: [[6.35, -2.35, -40, REVAK]], yap: 'egil', renk: '#d0c4b4', tohum: 5 },
    { ad: 'baba', kim: ['2-zanaatkar-dukkanci'], yerler: [[6.7, -1.0, -75, REVAK]], yap: 'dur', renk: '#c2bbb0', tohum: 6 }, { ad: 'cocuk', kim: ['2-kadin-orta'], yerler: [[5.65, -0.75, -60, REVAK]], yap: 'dur', olcek: 0.68, renk: '#d8cbb6', tohum: 8 },
    // Theodoros'un masası
    { ad: 'theodoros', kim: ['2-memur'], yerler: [[3.4, -11.8, -8, YOL]], yap: 'is', tohum: 10 }, { ad: 'yazici', kim: ['2-katip'], yerler: [[4.5, -11.85, -8, YOL]], yap: 'is', tohum: 11 }, { ad: 'katip2', kim: ['2-muhasebeci'], yerler: [[2.35, -11.5, 40, YOL]], yap: 'dur', tohum: 12 },
    { ad: 'muhafiz', kim: ['2-candidatus', '2-asker-muhafiz'], yerler: [[5.7, -11.0, -14, YOL], [2.5, -13.1, 14, YOL]], yap: 'dur', aksesuar: ['mizrak'], tohum: 7 },
    { ad: 'alan', kim: ['2-denizci-hamal'], yerler: [[3.3, -9.95, 176, YOL]], yap: 'tut', tohum: 14, renk: '#cfc4b0' }, { ad: 'sirada', kim: ['2-kadin-orta', '2-kumas-saticisi', '2-insaat-iscisi'], yerler: [[4.6, -9.5, 200, YOL], [5.8, -9.0, 230, YOL], [6.9, -9.4, 262, YOL]], yap: 'dur', renk: '#cbbfae', tohum: 7 },
    // mavnaya yükleyenler
    { ad: 'yukleyen', kim: ['2-denizci-hamal', '2-satici-seyyar'], yerler: [[-0.8, -19.5, 200, YOL], [0.9, -21.0, 190, YOL]], yap: 'egil', tohum: 8, renk: '#d2c6b0' }, { ad: 'kayikci', kim: ['2-sucu', '2-insaat-iscisi'], yerler: [[-0.9, -26.4, 10, SU + 0.3], [1.0, -35.1, 0, SU + 0.3]], yap: 'dur', tohum: 14, renk: '#c4b8a4' },
    { ad: 'arabaci', kim: ['2-satici-seyyar'], yerler: [[-7.4, -11.9, -60, YOL]], yap: 'dur', tohum: 19 }, { ad: 'okuz', kim: ['0-okuz'], yerler: [[-8.1, -13.95, -90, YOL], [-8.1, -12.85, -90, YOL]], yap: 'dur', tohum: 20, renk: '#cfc3b2' },
    // giden mavnanın kürekçileri (olay betiği taşır)
    { ad: 'kurekci', kim: ['2-denizci-hamal', '2-satici-seyyar'], yerler: [[0, 0, 0, SU], [0, 1, 0, SU], [1, 0, 0, SU]], yap: 'dur', klipler: ['cek'], tohum: 21 },
    // batı yakası: neredeyse boş
    { ad: 'kosede', kim: ['2-seyirci'], yerler: [[-6.3, 1.1, 80, REVAK]], yap: 'dur', renk: '#9c948a', tohum: 22 }, { ad: 'gecen', kim: ['2-forum-hatibi'], n: 1, yol: [[-3.6, 70, YOL], [-3.3, 30, YOL], [-3.4, 2, YOL], [-12, -9.4, YOL], [-60, -9.4, YOL]], yay: 0.4, hiz: 1.0, dongu: 'sar', tohum: 23, renk: '#b9b2ab' },
    { ad: 'kopek', kim: ['0-kopek-sokak'], n: 1, yol: [[-4.2, 60, YOL], [-2.6, 34, YOL], [-3.9, 12, YOL], [-2.2, -3, YOL], [-20, -8, YOL], [-44, -9, YOL]], hiz: 0.8, dongu: 'gitgel', tohum: 24 }, { ad: 'karga', kim: ['0-karga'], yerler: [[-0.6, 1.4, 40, YOL], [-1.5, 0.2, 160, YOL], [2.9, 27, 90, YOL], [-9, -21.6, 30, YOL]], yap: 'dur', tohum: 25 },
  ],
  hava: [
    { tur: 'duman', ad: 'buhur', yerler: [[3.65, 0.85, -5.3]], n: 14, boyut: [0.03, 0.55], omur: 6, hiz: 0.32, yogun: 0.34, koz: 0, renk: '#dfe2e2', ruzgar: [-0.12, 0, -0.06] }, { tur: 'duman', yerler: [[4.75, 1.0, 1.7]], n: 18, boyut: [0.07, 1.1], omur: 8, hiz: 0.45, yogun: 0.36, koz: 0.5, renk: '#cfd2d2', ruzgar: [-0.14, 0, -0.08] },
    { tur: 'kus', yer: [6, 17, -46], r: 26, n: 9 },
  ],
  bilgi: [
    { baslik: 'Boş cadde, inik kepenkler', metin: 'Prokopios o günlerde sokakta birini görmenin kolay olmadığını, sağ kalanların evlerinde hasta baktığını ya da ölülerine yas tuttuğunu yazar. Her iş durmuş, bolluk içindeki şehirde açlık baş göstermişti.', yer: [-6.6, 2.0, 9.5], duzey: 'belgeli', kaynak: [{ ad: 'Prokopios, Savaşlar 2.23' }], menzil: 16 },
    { baslik: 'Theodoros’un masası', metin: 'Justinianus cenazelerle ilgilenme işini Theodoros’a verdi. Theodoros sarayda dilekçe işlerine bakan bir görevliydi (referendarius); imparatorun parasını dağıttı, yetmeyince kendi cebinden ekledi. Masanın burada kurulması temsilîdir.', yer: [3.7, 1.75, -10.9], duzey: 'tahmin', kaynak: [{ ad: 'Prokopios, Savaşlar 2.23' }], menzil: 14 },
    { baslik: 'Törensiz cenazeler', metin: 'Ölüler alıştığı gibi alayla ve ilahilerle uğurlanamıyordu; yakınlarını omuzlarında deniz kıyısına kadar taşıyan çok kişi vardı. Tütsülü rahip bu kısa vedayı anlatmak için konmuştur.', yer: [3.4, 1.9, -5.4], duzey: 'tahmin', kaynak: [{ ad: 'Prokopios, Savaşlar 2.23' }], menzil: 13 },
    { baslik: 'Kıyıdaki kayıklar', metin: 'Kıyıya getirilen ölüler kayıklara yüklenip götürülüyordu. Sahnede yalnız örtülü sedyeler görünür; mavnanın biçimi temsilîdir.', yer: [0.4, 0.9, -23.4], duzey: 'belgeli', kaynak: [{ ad: 'Prokopios, Savaşlar 2.23' }], menzil: 15 },
    { baslik: 'Sykai kuleleri', metin: 'Karşıda, sisin içinde Sykai (bugünkü Galata) var. Mezar yeri kalmayınca oradaki surların kulelerinin damları söküldü ve ölüler içlerine kondu. Kuleler dolunca damlar yeniden kapatıldı.', yer: [-7, 1.9, -23], duzey: 'belgeli', kaynak: [{ ad: 'Prokopios, Savaşlar 2.23' }], menzil: 18 },
    { baslik: 'Kaç kişi öldü?', metin: 'Prokopios salgının şehirde dört ay sürdüğünü, en ağır günlerde günde beş bin, sonra on bin ve daha fazla kişinin öldüğünü söyler. Bugünkü tarihçiler bu sayılara ihtiyatla yaklaşıyor; toplam kayıp bilinmiyor.', yer: [5.4, 2.1, 12.5], duzey: 'tahmin', kaynak: [{ ad: 'Prokopios, Savaşlar 2.23' }, { ad: 'L. Mordechai, M. Eisenberg ve ark., “The Justinianic Plague: An Inconsequential Pandemic?”, PNAS 116 (2019)', url: 'https://doi.org/10.1073/pnas.1903797116' }], menzil: 14 },
  ],
  gez: { baslangic: [-1.6, 16, 180], alan: [-40, -26, 40, 66], adim: 0.25 },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.25 },
  cekim: {
    veba: { yol: [{ p: [-2.2, 4.6, 40], b: [0.8, 2.0, 0], a: 36 }, { p: [-2.7, 2.05, 8.4], b: [1.9, 1.2, -8], a: 37 }, { p: [-2.6, 1.95, 5.6], b: [1.9, 1.05, -10], a: 37 }, { p: [-2.1, 1.9, 2.4], b: [1.8, 0.85, -12], a: 38 }], sure: 40, gelis: 7, dar: [{ p: [-1.4, 2.2, 10.5], b: [2.0, 1.2, -9], a: 50 }, { p: [-1.0, 2.1, 6], b: [2.3, 0.9, -11], a: 50 }] },
  },
  ses: { ruzgar: 0.35, dalga: 0.25, marti: 0.2, can: 0.3, ilahi: 0.12 },
  belge: { ozet: '542 baharında Konstantinopolis’te veba. Boş cadde, kıyıya taşınan ölüler, para dağıtan Theodoros ve Sykai kuleleri Prokopios’un anlatımına dayanır; bu cadde ile iskelenin yan yana kuruluşu temsilîdir.', duzey: 'tahmin', kaynaklar: [{ ad: 'Prokopios, Savaşlar 2.22–23' }, { ad: 'L. Mordechai, M. Eisenberg ve ark., PNAS 116 (2019)', url: 'https://doi.org/10.1073/pnas.1903797116' }], temsili: ['Caddenin ve iskelenin yeri, yapıların tek tek biçimi', 'Yapı ve giysi modelleri 4. yüzyıldan; rahip ile keşişin giysisi ve karşı kıyıdaki surun modeli 15. yüzyıldan uyarlandı', 'Sedye, mavna, araba ve para masasının biçimi; karşı kıyının uzaklığı', 'Kapıda bekleyen aile ve tütsülü rahip'] },
  ozel: 'veba-542',
};
