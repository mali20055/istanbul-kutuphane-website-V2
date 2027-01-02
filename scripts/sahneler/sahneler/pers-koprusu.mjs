// Dareios'un gemi köprüsü, MÖ 513. X doğu (Asya), −X batı (Avrupa), Z güney. Ordu Asya'dan Avrupa'ya geçer.
import { rastgele, fbm, yumusak, dizi, serp, kar } from '../ortak.mjs';
const N = 54, B = 14, L = N * B, G = 2.65; // açıklık, köprü boyu, güverte yüksekliği
const f = rastgele(11);
/** İki yakanın kıyısı ve yamacı (temsilî yükselti; kıyı çizgisi bugünkü darlığın genişliğinde) */
const h = (x, z) => {
  const sol = x < L / 2, d0 = sol ? -x : x - L, s = sol ? 3.3 : -3.3;
  let kiyi = 60 * (fbm(z / 420 + 9, s) - 0.5) * 2 + 16 * (fbm(z / 90, s + 5) - 0.5) * 2; kiyi *= yumusak(Math.abs(z), 24, 120);
  const d = d0 - kiyi + 3;
  if (d < -40) return -9;
  if (d < 0) return kar(-1.6, -9, yumusak(-d, 0, 40)) - 0.4;
  const duz = 1 - yumusak(Math.abs(z - 4), 10, 46) * 0.85; // köprü başında düzlük
  let y = -1.6 + yumusak(d, 0, 9) * 4.2 + 95 * (1 - Math.exp(-Math.max(0, d - 15 - 60 * duz) / 260)) * (0.72 + 1.1 * (fbm(d / 520, z / 560, 4, 9 + s) - 0.5)) + 9 * (fbm(d / 60, z / 70, 4, 2) - 0.45) * yumusak(d, 14, 130) * (1 - duz * 0.7);
  if (sol) y += 4.4 * Math.exp(-(((x + 27) / 13) ** 2) - ((z - 27) / 12) ** 2); // Dareios'un seyir tepesi
  // Yol: güverteden kıyıya iner
  const yol = yumusak(6.5 - Math.abs(z), 0, 3) * yumusak(170 - d, 0, 60); if (d > 4) y = kar(y, 2.3 + d * 0.018, yol * yumusak(d, 4, 12));
  return y;
};
const tepeUst = [-27, 27];
const asker = ['1-trak-peltast', '1-yurttas-erkek', '1-tuccar-gemici', '1-trak-koylu', '1-kole'];
export default {
  id: 'pers-koprusu', ad: 'Dareios’un gemi köprüsü', tarih: 'MÖ 513', odak: [10, 0], yaricap: 74, yakinMenzil: 60, ortaMenzil: 190,
  gok: { hdr: 'sabah', gunes: { az: 118, yuk: 24, guc: 9, renk: '#ffd9a8' }, siddet: 1, sis: { renk: '#c9d3da', uzak: 1500, tavan: 260 }, pozlama: 0.62 },
  zemin: { kare: [-64, -56, 26, 64], adim: 1, uzak: 2300, buyume: 1.17, h, kat: ['ot', 'kuru-toprak', 'kiyi', 'kaya'], olcek: [3.2, 3.4, 3, 6],
    agirlik: (x, z, y) => { const e = Math.hypot(h(x + 1.5, z) - h(x - 1.5, z), h(x, z + 1.5) - h(x, z - 1.5)) / 3, yol = yumusak(5.4 - Math.abs(z), 0, 2.4), n = fbm(x / 9, z / 9, 3, 4); return [Math.max(0, 1.1 - yol * 1.4 - e * 0.7) * yumusak(y, 0.9, 2.2) * (0.35 + n), 0.25 + yol * 1.5 + 0.8 * yumusak(n, 0.55, 0.75), 2.4 * (1 - yumusak(y, 0.7, 1.7)), 1.6 * yumusak(e, 0.62, 1.05)]; } },
  // Açıklık başına iki tekne; Boğaz akıntısı baştan (güney) kıça akıp her birinin ardında iz bırakır
  deniz: { y: 0, dalga: 0.22, yon: 200, tur: 'bogaz', govde: dizi(40, (i) => ({ x: (i >> 1) * B + 7 + (i % 2 ? 3.5 : -3.5), z: 0, r: 0, boy: 27, en: 3.3, hiz: 0.6 })) },
  yapilar: (y) => [
    ...dizi(N, (i) => ({ m: '1/dareios-koprusu-aciklik', x: i * B + 7, y: 0, z: 0, modul: true, lod: i < 5 ? 'yakin' : i < 16 ? 'orta' : 'uzak' })),
    { m: '1/dareios-koprusu-kiyi', x: 0, y: 0, z: 0, r: 180 }, { m: '1/dareios-koprusu-kiyi', x: L, y: 0, z: 0 },
    { m: '1/nekropol-sema', x: -11.5, z: 10.5, r: 90, s: 1.7 }, { m: '1/nekropol-sema', x: -11.5, z: 13.6, r: 90, s: 1.7 }, { m: '0/kayalik-duz', x: -4, z: 40, r: 84 }, { m: '0/kayalik-dis-kose', x: -3, z: 30, r: 70 }, { m: '0/kayalik-duz', x: -4, z: -34, r: 96 }, { m: '0/kaya-iri', x: -9, z: -20, r: 40 }, { m: '0/kaya-sacilim', x: -7, z: 18, r: 10 }, { m: '0/kaya-iri', x: -18, z: 44, r: 150 },
  ],
  esya: () => [
    { m: '@1-krater', x: -25.4, z: 28.6 },
    ...dizi(16, () => ({ m: f.sec(['@1-arpa', '@1-palamut-sepeti', '@1-incir']), x: -12 - f() * 12, z: -9 - f() * 7, r: f() * 360 })),
  ],
  agac: () => [
    ...serp({ alan: [-900, -900, -40, 900], n: 700, ara: 11, tohum: 3, uygun: (x, z) => (Math.abs(z) < 26 && x > -90 ? 0 : yumusak(fbm(x / 70, z / 70, 3, 7), 0.42, 0.62)) }).map((p) => ({ m: f.sec(['0/mese', '0/mese-yasli', '0/fistik-cami-olgun', '0/zeytin', '0/defne-agaccigi']), x: p.x, z: p.z, r: p.a, s: 0.65 + p.u * 0.6, dy: -0.4, lod: Math.hypot(p.x, p.z) < 110 ? 'yakin' : 'uzak' })),
    ...serp({ alan: [L + 24, -1000, L + 620, 1000], n: 800, ara: 12, tohum: 5, uygun: (x, z) => yumusak(fbm(x / 70, z / 70, 3, 9), 0.4, 0.6) }).map((p) => ({ m: f.sec(['0/mese', '0/fistik-cami-olgun', '0/mese-yasli']), x: p.x, z: p.z, r: p.a, s: 0.8 + p.u * 0.6, dy: -0.5, lod: 'uzak' })),
    ...serp({ alan: [-70, -55, -6, 60], n: 46, ara: 3.2, tohum: 8, uygun: (x, z) => (Math.abs(z) < 9 || Math.hypot(x + 27, z - 27) < 8 ? 0 : 0.7) }).map((p) => ({ m: f.sec(['0/alcak-cali', '0/cali-tasli', '0/ot-obek']), x: p.x, z: p.z, r: p.a, s: 0.7 + p.u * 0.6 })),
  ],
  cim: () => serp({ alan: [-62, -50, -7, 60], n: 8200, ara: 0.36, tohum: 21, uygun: (x, z) => (Math.abs(z) < 5.4 ? 0.02 : yumusak(fbm(x / 9, z / 9, 3, 4), 0.36, 0.6)) }).map((p) => ({ x: p.x, z: p.z, s: 0.8 + p.u, t: Math.floor(p.v * 4) })),
  hareketli: [
    ...[[150, -120, 1], [265, -190, 2], [60, 150, 3], [330, 130, 4], [470, -210, 5], [210, -300, 6], [560, 170, 7], [110, 250, 8]].map(([x, z, i]) => ({ m: '1/pentekontor', ad: 'gemi', x, y: 0, z, yuz: 1, kurek: { en: 2.3, sn: 3.1, aci: 20, kalk: 0.13 }, yol: [[x, z, 0], [x + 50 * (i % 2 ? 1 : -1), z + 260, 0], [x + 10, z + 520, 0]].map((p) => (i % 3 ? p : [p[0], -p[1], 0])), hiz: 1.7, dongu: 'gitgel', bas: i * 31 })),
    ...dizi(7, (i) => ({ m: '%1/tasima/okuz-zahire', ad: 'araba', x: 0, y: 0, z: 0, yol: [[L + 40, 0.2, h(L + 40, 0)], [L + 6, 0.2, G], [L, 0.2, G], [4, 0.2, G], [-14, 0.2, h(-14, 0)], [-160, 0.2, h(-160, 0)]], hiz: 0.82, bas: 30 + i * 128 })),
  ],
  aksesuar: { mizrak: { sekil: 'mizrak', kemik: 'elSag' }, kalkan: { sekil: 'uzun-kalkan', kemik: 'elSol', renk: '#7a4a2a' }, cuval: { sekil: 'cuval', kemik: 'sirt', renk: '#8a7452', olcek: 0.8 }, sancak: { sekil: 'sancak', kemik: 'elSag', renk: '#a8842c' }, tac: { sekil: 'tac', kemik: 'bas' } },
  kalabalik: (y) => {
    const yolYakin = [[330, 0, G], [3, 0, G], [-12, 0], [-40, 1], [-68, -3]];
    return [
      // Yürüyen kol: yakın yakada sık, köprünün uzak yarısında seyrek (görünüm aynı, yük yarı)
      ...dizi(6, (i) => ({ ad: `kol${i}`, kim: asker, n: 110, yol: yolYakin, sira: 5, yay: 0.8, aralik: 2.6, dongu: 'sar', hiz: 1.05, aksesuar: ['mizrak', 'mizrak', 'mizrak', 'kalkan', 'cuval'], oran: 0.85, bas: i * 66, tohum: 40 + i, renk: ['#e8c9a0', '#c98a6a', '#b9b08a', '#a5785a', '#d6b48a', '#9a8a70'][i] })),
      { ad: 'uzakkol', kim: asker, n: 240, yol: [[L + 70, 0], [L + 4, 0, G], [L - 2, 0, G], [330, 0, G]], sira: 4, yay: 0.8, aralik: 8, dongu: 'sar', hiz: 1.05, aksesuar: ['mizrak'], oran: 0.5, tohum: 60, renk: '#c9a680' },
      { ad: 'dareios', kim: '!1-kisi-oturan', yerler: [[tepeUst[0], tepeUst[1], 100]], aksesuar: ['tac'], renk: '#c9a0d0' },
      { ad: 'semsiyeci', kim: '1-yurttas-erkek', yerler: [[-28.2, 26.3, 100]], yap: 'tut', aksesuar: ['semsiye'], renk: '#d8b98a' },
      { ad: 'maiyet', kim: ['1-rahip-kahin', '1-yurttas-erkek', '1-trak-koylu'], yerler: [[-28.6, 23.6, 95], [-26.7, 22.5, 90], [-24.4, 21.6, 88], [-22.6, 32.6, 130], [-21.5, 31.4, 125]], yap: 'dur', renk: '#c7a27a' },
      { ad: 'nobetci', kim: ['1-hoplit-nobet', '1-trak-peltast'], yerler: [[-21, 33, 130], [-20.6, 21.6, 80], [-34, 23, 60], [-33, 33, 200], [-5.6, 6.6, 180], [-5.6, -6.4, 0]], yap: 'dur', aksesuar: ['mizrak'] },
      { ad: 'ustalar', kim: ['1-kole', '1-zanaatkar', '1-ciftci'], yerler: [[-13, -11, 40], [-15, -13.4, 120], [-10.5, -14, 200], [-18, -10, 90]], yap: 'is' },
    ];
  },
  hava: [
    { tur: 'kus', yer: [40, 24, -10], r: 55, n: 16 }, { tur: 'duman', yerler: [[-34, -30], [-48, 40]], n: 14, boyut: [0.3, 3], omur: 10, hiz: 1.1, yogun: 0.3, koz: 0.4 }, { tur: 'ates', yerler: [[-34, -30], [-48, 40]], boy: 0.6 },
  ],
  bilgi: [
    { baslik: 'Gemilerin üstünde yol', metin: 'Gemiler burunları akıntıya gelecek biçimde demirlendi, üstlerine gerilen halatlara tahta döşendi. Herodotos bu köprünün kaç gemiyle kurulduğunu yazmaz; ayrıntılar otuz yıl sonra Kserkses’in Çanakkale’de kurduğu köprünün anlatımından alınmıştır.', yer: [9, 3.6, 2.6], duzey: 'tahmin', kaynak: [{ ad: 'Herodotos 4.87–89 ve 7.36' }], menzil: 22 },
    { baslik: 'İki dikili taş', metin: 'Dareios kıyıya beyaz mermerden iki taş diktirdi; birinde çivi yazısıyla, öbüründe Yunan harfleriyle ordusundaki bütün halkların adı yazılıydı. Byzantionlular sonradan bu taşları şehre taşıdı.', yer: [-11.5, 5.4, 12], duzey: 'belgeli', kaynak: [{ ad: 'Herodotos 4.87' }], menzil: 20 },
    { baslik: 'Kralın seyir yeri', metin: 'Mandrokles’in Hera tapınağına adadığı resimde Dareios, geçen orduyu yüksek bir yerden tahtında oturarak izliyordu. Tepenin yeri ve gölgeliğin biçimi temsilîdir.', yer: [-27, 9.2, 27], duzey: 'temsili', kaynak: [{ ad: 'Herodotos 4.88' }], menzil: 26 },
    { baslik: 'Geçen ordu', metin: 'Herodotos ordunun 700.000 kişi olduğunu söyler; bugünün tarihçileri bu sayıyı çok abartılı bulur. Sahnede yüzlerce kişi yürür; giysiler Trak ve Yunan modellerinden uyarlanmıştır, Pers giysisi değildir.', yer: [-16, 5, 0], duzey: 'temsili', kaynak: [{ ad: 'Herodotos 4.87' }] },
  ],
  gez: { baslangiclar:  {'gemi-koprusu': [2, 1.5, 90], 'dareios-resim': [-19.5, 12.5, 95], mandrokles:  [-31, 29.5, 118]}, baslangic: [-22, 8, 100], alan: [-62, -40, 60, 52], adim: 0.25 },
  pisir: { zeminYogun: 0.8 },
  cekim: {
    'gemi-koprusu': { yol: [{ p: [-70, 62, 130], b: [190, 0, -10], a: 34 }, { p: [-9, 8.4, 9.5], b: [70, 2.4, -3], a: 38 }, { p: [-4, 6.2, 6.6], b: [80, 2.8, -4], a: 38 }, { p: [10, 5.0, 4.9], b: [80, 3.2, -4], a: 38 }], sure: 34, gelis: 6 },
    'dareios-resim': { yol: [{ p: [-40, 14, 38], b: [40, 2, -10], a: 36 }, { p: [-31.6, 8.7, 31.6], b: [40, 1.4, -9], a: 38 }, { p: [-30.4, 8.5, 32.2], b: [44, 1.8, -8], a: 38 }], sure: 30 },
    mandrokles: { yol: [{ p: [40, 40, 150], b: [150, 0, -10], a: 34 }, { p: [66, 9, 46], b: [128, 2.4, -6], a: 36 }, { p: [96, 7, 40], b: [150, 2.4, -6], a: 36 }], sure: 40 },
  },
  ses: { deniz: 0.6, dalga: 0.5, ruzgar: 0.5, kalabalik: 0.35, marti: 0.5, at: 0.05 },
  belge: { ozet: 'Köprü, Herodotos’un anlatımına göre yan yana bağlanmış gemilerin üstüne kuruldu. Gemi sayısı ve bağlama biçimi kaynakta yazmaz; sahne aynı kitaptaki Çanakkale köprüsü tarifinden uyarlanmıştır.', duzey: 'tahmin', kaynaklar: [{ ad: 'Herodotos, Tarih 4.83–89, 7.36' }], temsili: ['Yakaların yükseltisi ve bitki örtüsü', 'Askerlerin giysisi', 'Kralın seyir yeri'] },
};
