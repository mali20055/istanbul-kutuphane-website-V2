// Porphyrios’un yarışı, ~500. İki an aynı sahnede: 'hipodrom' (yarış, kuzeydoğu dönüşü) ve 'porphyrios' (batı pistinde zafer turu).
// Arabaları, atları ve sürücüleri components/tarih/sahne/ozel/hipodrom.ts yürütür; buradaki yerler başlangıçtır.
import { dizi, fbm, rastgele, yumusak } from '../ortak.mjs';
import { arazi, cevre, DENIZ, disZemin, hipodrom, koltuklar, MEYDAN, meydanBos, sec, yer, DILIM, OLCU, YAY } from './ortak-hipodrom.mjs';
const f = rastgele(500);
// Maviler loca tarafından bakınca sağda (kuzey), Yeşiller solda (güney); sınır kathisma'nın karşısı
const takim = (z) => (z > OLCU.yilanliZ ? 'mavi' : 'yesil');
const gercek = (z) => (z > 44 && z < 108) || (z > -48 && z < 22);          // ilk yedi sırasına gerçek figür oturan dilimler (batı)
const H = hipodrom({ odak: [8, 70], porphyrios: true }), CEVRE = cevre({ tohum: 5, bos: meydanBos });
// Uzak seyirci: her dilimde alt 7 ve üst 13 sıra ayrı model. Düzeyi (yakın, orta, uzak) ve görünürlüğü çalışma anında ozel/hipodrom.ts seçer; buradaki düzey yalnız ışık pişirmesi içindir.
const TARAFTAR = (() => {
  const L = [], ad = (t) => `#hipodrom/taraftar-${t}`, uz = (d) => { const u = Math.hypot(d.x - 10, d.z - 60); return u < 50 ? 'yakin' : u < 110 ? 'orta' : 'uzak'; };
  DILIM.forEach((d, i) => {
    const t = d.taraf === 'bati' ? takim(d.z) : i % 5 === 3 ? 'mavi' : i % 5 === 1 ? 'yesil' : 'karma', o = { x: d.x, y: 0, z: d.z, r: d.r, sx: d.sx, lod: uz(d) };
    if (!(d.taraf === 'bati' && gercek(d.z))) L.push({ ...o, m: ad(`${t}-alt`) });
    L.push({ ...o, m: ad(`${t}-${(i * 7) % 3 === 1 ? 'ust2' : 'ust'}`) });
  });
  YAY.forEach((d) => L.push({ m: ad('yay'), x: d.x, y: 0, z: d.z, r: d.r, lod: 'uzak' }));
  // Her modelin üç düzeyi de pakette bulunsun: eksik düzey için yerin altında, gölgesiz bir kopya
  const D = ['yakin', 'orta', 'uzak'];
  for (const m of new Set(L.map((q) => q.m))) for (const lod of D) if (!(m.endsWith('yay') && lod === 'yakin') && !L.some((q) => q.m === m && q.lod === lod)) L.push({ m, lod, x: 0, y: -60, z: 0, golgesiz: true });
  return L;
})();
// Koşum takımı atın kendi ekseninde ölçülü (modeller/hipodrom/at-kesit.json); 'bas' kemiğinin yerinden atın köküne geri alınır (H, kök, baş: iskelet.json)
const kosum = (at, H, o, b) => ({ m: `#hipodrom/kosum-${at}`, kemik: 'bas', yer: [-(o[0] + b[0] * H), -(o[1] + 0.995 * H), -(o[2] + b[2] * H)] });
const oturan = ['!2-kisi-seyirci', '!2-kisi-seyirci-kadin', '!2-kisi-oturan'];
const TAKIM = ['mavi', 'yesil', 'kirmizi', 'beyaz', 'mavi', 'yesil', 'mavi', 'yesil'];                // arabaların rengi ozel/hipodrom.ts'te aynı sırada
const AT = ['kir', 'doru', 'doru', 'kir', 'doru', 'kir', 'doru', 'kir'];                                      // her arabanın dört atı aynı soydan; don farkı ozel betikte
const RENK = { mavi: ['#8fb0e6', '#6f97dc', '#a9c0e8', '#e6dfcf'], yesil: ['#93b08c', '#7d9f7c', '#b3c4a4', '#e6dfcf'] };
const KAYNAK = {
  penelope: { ad: 'Encyclopaedia Romana, “Porphyrius the Charioteer”', url: 'https://penelope.uchicago.edu/encyclopaedia_romana/circusmaximus/porphyrius.html' },
  cameron: { ad: 'A. Cameron, Porphyrius the Charioteer (Oxford, 1973)' },
  vasiliev: { ad: 'A. A. Vasiliev, “The Monument of Porphyrius in the Hippodrome at Constantinople”, Dumbarton Oaks Papers 4 (1948)' },
  akyurek: { ad: 'E. Akyürek, The Hippodrome of Constantinople (Cambridge, 2021)', url: 'https://doi.org/10.1017/9781108942959' },
  dikilitas: { ad: 'The Byzantine Legacy, “Obelisk of Theodosius”', url: 'https://www.thebyzantinelegacy.com/theodosius-obelisk' },
};
const kalabalik = [];
for (const [t, z0, z1, k] of [['mavi', 45, 107, 1], ['mavi', -11.4, 21, 2], ['yesil', -47, -13.4, 3]]) {
  const Y = koltuklar('bati', z0, z1, [0, 1, 2, 3, 4, 5, 6], f, { ara: k === 1 ? 0.62 : 0.6, dolu: 0.8 });
  sec(Y, 8, f).forEach((yerler, i) => kalabalik.push({ ad: `${t}-${k}-${i}`, kim: i % 4 === 1 ? oturan : [oturan[0], oturan[2]], yerler, yap: i < 5 ? 'alkis' : 'dur', klipler: ['alkis', 'dur'], renk: RENK[t][i % 4], tohum: 10 * k + i }));
}
export default {
  id: 'hipodrom', ad: 'Porphyrios’un yarışı', tarih: '500 dolayları', odak: [10, 60], yaricap: 78, yakinMenzil: 120, ortaMenzil: 260,
  gok: { hdr: 'sabah', gunes: { az: 246, yuk: 36, guc: 8.8, renk: '#ffe3bb' }, siddet: 1, sis: { renk: '#d8d3c6', uzak: 1500, tavan: 120 }, pozlama: 0.6 },
  deniz: DENIZ,
  zemin: { kare: [-42, -60, 42, 130], adim: 1, uzak: 900, buyume: 1.13, h: (x, z) => arazi(x, z) + 0.05 * (fbm(x / 5, z / 7, 3, 2) - 0.5), kat: ['kum', 'toprak', 'ot'], olcek: [3, 3.4, 3],
    agirlik: disZemin((x, z) => { const a = Math.abs(x), d = z > 88 ? Math.hypot(x, z - 88) : a, kosu = yumusak(d, 5, 8) * (1 - yumusak(d, 20, 27)); return [1.1 - 0.75 * kosu, 0.15 + kosu * (0.5 + fbm(x / 1.3, z / 9, 3, 6)), 0]; }, [0.2, 1, 0.85]) },
  yapilar: () => [...H.yapilar, ...CEVRE.evler, ...MEYDAN],
  agac: () => CEVRE.agac,
  esya: () => TARAFTAR,
  hareketli: [
    { m: '#hipodrom/araba-beyaz', ad: 'araba', x: 12, y: 0, z: 60 }, { m: '#hipodrom/tekerlek', ad: 'teker', x: 14, y: 0.36, z: 60 },      // ozel betik çoğaltır ve boyar
  ],
  aksesuar: { 'kosum-doru': kosum('doru', 1.81, [0, 0, 0.005], [0.005, 0.638, 0.327]), 'kosum-kir': kosum('kir', 1.78, [0, 0, 0], [-0.002, 0.64, 0.234]), kamci: { sekil: 'kisa-mizrak', kemik: 'elSag', olcek: 0.45 }, celenk: { m: '#hipodrom/celenk', kemik: 'elSag', yer: [0, 0.02, 0.02], kollar: ['kaldir', 'dizgin'] }, palmiye: { m: '#hipodrom/palmiye', kemik: 'elSol' }, mizrak: { sekil: 'mizrak', kemik: 'elSag' }, flamaMavi: { sekil: 'flama', kemik: 'elSag', renk: '#2f5c9e' }, flamaYesil: { sekil: 'flama', kemik: 'elSag', renk: '#3c7a3e' } },
  kalabalik: () => [
    ...TAKIM.map((t, i) => ({ ad: `at${i}`, kim: `0-at-${AT[i]}`, aksesuar: [`kosum-${AT[i]}`], yerler: dizi(4, (k) => [12 + k, 50 - i * 6, 180, 0]), yap: 'kos', klipler: ['dur'], olcek: 0.86, tohum: 70 + i })),
    { ad: 'surucu', kim: '%2/figur/hipodrom-surucusu', yerler: TAKIM.map((t, i) => [12, 60 - i * 6, 180, 0.45]), yap: 'tut' },
    { ad: 'zafer-at', kim: ['0-at-kir'], aksesuar: ['kosum-kir'], yerler: dizi(4, (k) => [22 + k, -6, 0, 0]), yap: 'yuru', olcek: 0.86, tohum: 91 },
    { ad: 'porphyrios', kim: '%2/figur/hipodrom-surucusu', yerler: [[22, -10, 0, 0.45]], yap: 'alkis', klipler: ['dur'], aksesuar: ['celenk'] },
    ...kalabalik,
    { ad: 'senlik-mavi', kim: ['2-zanaatkar-dukkanci', '2-denizci-hamal', '2-insaat-iscisi'], yerler: [[24.6, 15.9, -140], [34.2, 11.6, -110], [35.4, 7.7, -100], [34.0, 5.2, -120], [36.4, 10.4, -110], [33.6, 1.4, -90], [36.8, 5.8, -100]], yap: 'alkis', renk: '#9db8e8' },
    { ad: 'bayrak-mavi', kim: ['2-denizci-hamal', '2-insaat-iscisi'], yerler: [[26.1, 14.9, -120], [33.4, 9.2, -95], [35.9, 2.6, -80], [35.2, -0.6, -75]], yap: 'dur', aksesuar: ['flamaMavi'], renk: '#9db8e8' },
    { ad: 'senlik-yesil', kim: ['2-insaat-iscisi', '2-zanaatkar-dukkanci', '2-denizci-hamal'], yerler: [[34.4, -7, -60], [35.6, -11.4, -80], [36.2, -4.6, -75], [33.8, -3.4, -60]], yap: 'alkis', renk: '#a8cc92' },
    { ad: 'bayrak-yesil', kim: ['2-zanaatkar-dukkanci', '2-insaat-iscisi'], yerler: [[33.6, -9.6, -30], [34.3, -14, -40], [35.1, -16.4, -30]], yap: 'dur', aksesuar: ['flamaYesil'], renk: '#a8cc92' },
    { ad: 'gorevli', kim: ['2-hipodrom-surucu', '!2-kisi-tunika', '!2-kisi-isci'], yerler: [[34.4, 98, -110], [36.8, 84, -95], [37, 66, -80], [30.6, 112, -130], [36.6, 52, -85], [-22, 112, 130], [-24.6, 110.4, 120]], yap: 'dur', renk: '#d9c8a8' },
    { ad: 'kapici', kim: ['2-asker-muhafiz', '2-muhafiz-nobet'], yerler: dizi(9, (i) => yer('bati', 47 + i * 7.1, -1)), yap: 'dur', aksesuar: ['mizrak'], oran: 0.6 },
    { ad: 'kapici2', kim: ['2-asker-muhafiz', '2-muhafiz-nobet'], yerler: dizi(9, (i) => yer('bati', -45 + i * 7.6, -1)), yap: 'dur', aksesuar: ['mizrak'], oran: 0.6 },
  ],
  hava: [],
  bilgi: [
    { baslik: 'Dönüş direği', metin: 'Pisti ikiye bölen spinanın iki ucunda üçer koni dururdu. Arabalar bunların çevresinden sola döner, kazaların çoğu burada olurdu.', yer: [0, 5.6, 87.5], duzey: 'belgeli', kaynak: [KAYNAK.akyurek], menzil: 42 },
    { baslik: 'Porphyrios anıtı', metin: 'Bronz heykeller yok oldu, ama kabartmalı mermer kaidelerden ikisi bugün İstanbul Arkeoloji Müzeleri’nde. Birini Maviler, ötekini Yeşiller diktirmiş. Buradaki yerleri tahminîdir.', yer: [0, 6.4, 67], duzey: 'belgeli', kaynak: [KAYNAK.cameron, KAYNAK.vasiliev], menzil: 40 },
    { baslik: 'Maviler ve Yeşiller', metin: 'Taraftarlar takımlarına göre ayrı bölümlerde otururdu. Mavilerin ve Yeşillerin yanında Kırmızılar ve Beyazlar da vardı; bu iki küçük takım zamanla büyüklerin gölgesinde kaldı.', yer: [38, 5.4, 78], duzey: 'tahmin', kaynak: [KAYNAK.akyurek, KAYNAK.cameron], menzil: 34 },
    { baslik: 'Dikilitaş', metin: 'Firavun III. Thutmosis’in Karnak’taki dikilitaşlarından biri. 390’da Hipodrom’a dikildi ve bugün de aynı yerde duruyor.', yer: [0, 9.5, 25], duzey: 'belgeli', kaynak: [KAYNAK.dikilitas], menzil: 60 },
    { baslik: 'Yılanlı Sütun', metin: 'Yunan şehirleri onu MÖ 479’daki Plataia zaferi için Delfi’ye adamıştı. Birbirine dolanan üç yılanın başları yüzyıllar sonra koptu, gövdesi hâlâ Sultanahmet’te.', yer: [0, 8, -12.4], duzey: 'belgeli', kaynak: [KAYNAK.akyurek], menzil: 44 },
    { baslik: 'İmparator locası', metin: 'Kathisma denen loca saraya bağlıydı. İmparator halkın karşısına burada çıkar, kazananın çelengi burada verilirdi. Yapının kendisinden iz kalmadı; görünüşü tahminîdir.', yer: [-36, 7, -12.4], duzey: 'tahmin', kaynak: [KAYNAK.akyurek], menzil: 60 },
  ],
  // Koşu yolu ve zafer turunun halkası yürüyüşe kapalı; ziyaretçi dönüşün dışında ve batı tribününün önünde gezer
  gez: { baslangiclar:  {hipodrom:  [-5, 113, 165], porphyrios:  [22, 20, 146]}, baslangic: [23, 104, -126], alan: [-37, -60, 39, 128], adim: 0.35, yasak: [...H.yasak, [[-19, -61], [19, -61], [19, 88], [-19, 88]], dizi(13, (i) => [19 * Math.cos((i * Math.PI) / 12), 88 + 19 * Math.sin((i * Math.PI) / 12)]), [[12, -31], [31.4, -31], [31.4, 15.5], [12, 15.5]]] },
  pisir: { zeminYogun: 0.7 },
  cekim: {
    hipodrom: { yol: [{ p: [-26, 7, 121], b: [0, 4, 80], a: 44 }, { p: [-6, 1.9, 110.4], b: [4.5, 4.4, 78], a: 42 }, { p: [-3.5, 1.8, 110.6], b: [6, 4.4, 78], a: 42 }], sure: 32, gelis: 5 },
    porphyrios: { yol: [{ p: [9, 5, 27], b: [27, 3, 4], a: 44 }, { p: [19.8, 1.65, 18.4], b: [28.6, 3.0, 10.6], a: 38 }, { p: [20.6, 1.65, 18.8], b: [29, 3.0, 10], a: 38 }], sure: 32, gelis: 5 },
  },
  ses: { kalabalik: 1, tezahurat: 0.8, at: 0.7, ruzgar: 0.2 },
  belge: {
    ozet: 'Konstantinopolis Hipodromu’nda dört atlı araba yarışı ve sürücü Porphyrios’un zafer turu, 500 dolayları.', duzey: 'tahmin',
    kaynaklar: [KAYNAK.akyurek, KAYNAK.cameron, KAYNAK.vasiliev, KAYNAK.penelope, KAYNAK.dikilitas],
    temsili: ['Hipodrom’un dışındaki sokaklar ve evler; kuzeydeki kilisenin biçimi, hamamın ve bazilikanın aralığı', 'Tribünlerin, imparator locasının ve başlangıç kapılarının ayrıntısı', 'Spinadaki havuzların, heykellerin ve Porphyrios anıtlarının sırası ve yeri', 'Taraftar bölümlerinin sınırı ve yoğunluğu; kıyafetlerin mavi ve yeşil tonları', 'Arabaların ve koşumların biçimi, sürücülerin yüzü', 'Örme Dikilitaş (yapım tarihi bilinmiyor)', 'Zafer turunun izlediği yol'],
  },
  ozel: 'hipodrom',
};
