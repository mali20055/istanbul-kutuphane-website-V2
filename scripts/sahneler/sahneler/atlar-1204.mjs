// Hipodrom'un atları indiriliyor, 1204. Düzen ortak-hipodrom'dan: +Z carceres, −Z sphendone; kamera pistte, carceres'e bakar.
// İnen atı, askıyı, halatları ve bocurgatı components/tarih/sahne/ozel/atlar-1204.ts yürütür. Tasmalar atlara sonradan takıldığı için burada yok.
import { dizi, fbm, rastgele, yumusak, serp } from '../ortak.mjs';
import { arazi, cevre, DENIZ, disZemin, hipodrom } from './ortak-hipodrom.mjs';
import { KISI } from '../modeller/hacli-1204/figur.mjs';
const f = rastgele(12041), A = '#atlar-1204/', D = '#dikilitas/';
// 1203–1204 yangınlarından sonra seyrek mahalle; Ayasofya ile önündeki meydan açık
const CEVRE = cevre({ tohum: 8, dolu: 0.66, agacSayi: 140, bos: (x, z) => Math.hypot((x + 110) / 98, (z - 484) / 92) < 1 || (x > -95 && x < 10 && z > 207 && z < 400) });
const H = hipodrom({ odak: [0, 194], dikilitas: true, orme: true, porphyrios: true });
const MIL = [12, 199.5], sov = [KISI('sovalye-beyaz'), KISI('sovalye-mavi'), KISI('sovalye-kirmizi'), KISI('zirhli')], isci = ['3-denizci-hamal', KISI('cavus'), '3-zanaatkar-dukkanci'];
const K = {
  wiki: { ad: 'Vikipedi (İngilizce), “Horses of Saint Mark”', url: 'https://en.wikipedia.org/wiki/Horses_of_Saint_Mark' },
  penelope: { ad: 'Encyclopaedia Romana, “The Horses of San Marco”', url: 'https://penelope.uchicago.edu/~grout/encyclopaedia_romana/circusmaximus/sanmarco.html' },
  niketas: { ad: 'Niketas Khoniates, De signis (yıkılan heykeller üzerine)', url: 'https://sourcebooks.web.fordham.edu/source/4cde.asp' },
  clari: { ad: 'Robert de Clari, 81. bölüm ve sonrası', url: 'https://www.deremilitari.org/RESOURCES/SOURCES/clari3.htm' }, bassett: { ad: 'S. Bassett, The Urban Image of Late Antique Constantinople (2004), s. 222–223' },
};
export default {
  id: 'atlar-1204', ad: 'Hipodrom’un atları', tarih: '1204', odak: [0, 199], yaricap: 40, yakinMenzil: 90, ortaMenzil: 230,
  gok: { hdr: 'ogleden', gunes: { az: 38, yuk: 34, guc: 8.0, renk: '#ffdfb4' }, siddet: 0.95, sis: { renk: '#cfc8bb', uzak: 1500, tavan: 130 }, pozlama: 0.58 },
  deniz: DENIZ,
  zemin: { kare: [-44, 128, 44, 208], adim: 1, uzak: 900, buyume: 1.13, h: (x, z) => arazi(x, z) + 0.08 * (fbm(x / 5, z / 7, 3, 2) - 0.5), kat: ['kum', 'toprak', 'moloz', 'ot'], olcek: [3, 3.4, 2.6, 3],
    agirlik: disZemin((x, z) => { const is = 1 - yumusak(Math.hypot(x / 1.7, z - 200), 7, 15), ot = yumusak(Math.abs(x), 24, 36) + 0.4 * yumusak(170 - z, 0, 30); return [0.9 - 0.4 * is, 0.25 + 0.8 * is * (0.4 + fbm(x / 3, z / 3, 3, 6)), 0.45 * yumusak(fbm(x / 2.2, z / 2.2, 3, 9), 0.52, 0.7), 1.3 * ot * yumusak(fbm(x / 4, z / 4, 3, 4), 0.48, 0.62)]; }, [0.3, 1, 0.25, 0.7]) },
  agac: () => CEVRE.agac,
  yapilar: () => [...H.yapilar, ...CEVRE.evler,
    { m: A + 'seki', x: 0, y: 0, z: 211.5, r: 180, lod: 'yakin' }, { m: A + 'vinc', x: 0, y: 0, z: 211.5, r: 180, lod: 'yakin', gecilir: true },
    { m: '3/ayasofya', x: -110, y: 0, z: 484, r: 0, lod: 'uzak' },
  ],
  esya: () => [
    { m: A + 'at-a', x: -3.3, y: 16.82, z: 208.2, r: 180, lod: 'yakin' }, { m: A + 'at-d', x: 3.3, y: 16.82, z: 208.2, r: 180, lod: 'yakin' },
    { m: A + 'kizak', x: 0, y: 0, z: 204.1, r: 90, lod: 'yakin' }, { m: A + 'kizak', x: -6.9, y: 0, z: 200.4, r: -62, lod: 'yakin' }, { m: A + 'at-c', x: -6.9, y: 0.55, z: 200.4, r: -62, lod: 'yakin' },
    { m: A + 'masa', x: -1.9, y: 0, z: 196.4, r: 200, lod: 'yakin' }, { m: A + 'ganimet-a', x: 2.7, y: 0, z: 198.2, r: 186, lod: 'yakin' }, { m: A + 'ganimet-b', x: 7.6, y: 0, z: 197.6, r: 170, lod: 'yakin' }, { m: A + 'ganimet-a', x: -15.6, y: 0, z: 195.6, r: 120, lod: 'yakin' }, { m: A + 'ganimet-b', x: -11.6, y: 0, z: 186.6, r: 60, lod: 'yakin' },
    { m: '0/heykel-apollon-tunc', x: 9.2, y: 0.35, z: 201.8, r: 100, egX: 84, lod: 'yakin' }, { m: '0/heykel-tykhe', x: -18.2, y: 0, z: 199.4, r: 150, lod: 'yakin' },
    ...[[5.0, 200.6, 20], [10.4, 195.4, 100], [-3.4, 201.0, 160], [-13.4, 198.4, 75]].map(([x, z, r]) => ({ m: '!3-sandik-kaba', x, y: 0, z, r })), ...[[13.8, 203.2, 180], [-19.6, 203.0, 184]].map(([x, z, r]) => ({ m: '!3-sandik-yigini', x, y: 0, z, r })),
    ...[[4.1, 201.5], [4.8, 202.1], [-4.6, 203.2], [-12.6, 196.9], [11.4, 194.2]].map(([x, z], i) => ({ m: '0/cuval-dolu', x, y: 0, z, r: i * 71, s: 0.95 })),
    { m: D + 'ayak', x: MIL[0], y: 0, z: MIL[1], r: 0 }, { m: D + 'ayak', x: 6.4, y: 0, z: 203.2, r: 60, s: 0.55 }, ...[[9.2, 203.4, 20], [14.6, 197.2, 130], [-2.9, 203.5, 200]].map(([x, z, r]) => ({ m: D + 'kangal', x, y: 0, z, r })), { m: D + 'istif', x: 18.4, y: 0, z: 199.6, r: 12 },
    { m: '@3-okuz-arabasi', x: -20.8, y: 0, z: 184.2, r: 20 }, { m: '!3-araba-sandikli', x: 20.6, y: 0, z: 190.4, r: 200 }, { m: '@3-okuz-arabasi', x: 12.6, y: 0, z: 186.4, r: -64 }, { m: A + 'ganimet-b', x: 14.6, y: 0, z: 190.6, r: 205, lod: 'yakin' },
    ...[[0.6, 191.2, 30], [-4.4, 192.2, 110], [6.6, 189.2, 200], [-7.0, 188.4, 70], [1.8, 185.4, 10], [9.6, 182.0, 140]].map(([x, z, r], i) => ({ m: ['0/cuval-dolu', '!3-sandik-kaba', D + 'kangal'][i % 3], x, y: 0, z, r, s: i % 3 === 0 ? 0.8 : 1 })),
    ...dizi(34, (i) => ({ m: '0/ot-kenar', x: (f() - 0.5) * 36, z: 150 + f() * 38, dy: -0.03, r: f() * 360, s: 0.35 + f() * 0.4, lod: 'orta', gecilir: true })),
    ...serp({ alan: [-38, 130, 38, 203], n: 90, ara: 1.6, tohum: 6, uygun: (x) => yumusak(Math.abs(x), 22, 37) }).map((p) => ({ m: '0/ot-kenar', x: p.x, z: p.z, dy: -0.02, r: p.a, s: 0.7 + p.u * 0.6, lod: 'orta', gecilir: true })),
  ],
  hareketli: [
    { m: A + 'at-b', ad: 'inen', x: 0, y: 5.2, z: 204.1, r: 90 }, { m: A + 'aski', ad: 'aski', x: 0, y: 5.2, z: 204.1, r: 90 }, { m: D + 'mil', ad: 'mil', x: MIL[0], y: 0, z: MIL[1] }, { m: D + 'halat', ad: 'halat', x: 0, y: -4, z: 204 },
  ],
  aksesuar: { mizrak: { sekil: 'mizrak', kemik: 'elSag' }, kilic: { sekil: 'kilic', kemik: 'elSag' }, ferman: { sekil: 'ferman', kemik: 'elSol' }, kitap: { sekil: 'kitap', kemik: 'elSol' }, cuval: { sekil: 'cuval', kemik: 'sirt', renk: '#8a7350' }, sopa: { sekil: 'sopa', kemik: 'elSag' }, cekic: { sekil: 'cekic', kemik: 'elSag' },
    ...Object.fromEntries([['kBeyaz', 'beyaz'], ['kMavi', 'mavi'], ['kKirmizi', 'kirmizi'], ['kSari', 'sari']].map(([k, m]) => [k, { m: `#hacli-1204/kalkan-${m}`, kemik: 'elSol', yer: [0, -0.02, 0.1], don: [0, 0, 0] }])) },
  kalabalik: () => [
    { ad: 'cark', kim: isci, yerler: dizi(8, (k) => { const a = (Math.floor(k / 2) * Math.PI) / 2, R = k % 2 ? 1.42 : 2.25; return [MIL[0] + R * Math.cos(a), MIL[1] + R * Math.sin(a), 0, 0]; }), yap: 'yuru', klipler: ['tut'], hiz: 0.7, tohum: 3 },
    { ad: 'kilavuz', kim: ['3-denizci-hamal', KISI('cavus')], yerler: [[-4.7, 200.0, 48], [-5.5, 199.2, 48], [-6.2, 198.6, 48], [4.4, 200.2, -48], [5.1, 199.5, -48]], yap: 'cek', tohum: 4 },
    { ad: 'karsila', kim: ['3-zanaatkar-dukkanci', '3-denizci-hamal', KISI('cavus')], yerler: [[-1.0, 202.7, 14], [1.1, 202.6, -10], [-2.6, 204.1, 88], [2.9, 204.4, -92], [0.1, 205.8, 180]], yap: 'dur', klipler: ['tut', 'alkis'], tohum: 5 },
    { ad: 'usta', kim: '3-savunucu-venedikli', yerler: [[-2.3, 201.4, 30]], yap: 'alkis', aksesuar: ['sopa'], tohum: 6 },
    { ad: 'seki', kim: isci, yerler: [[-0.1, 206.9, 170, 15.5], [-2.2, 206.75, 195, 15.5], [2.2, 206.8, 165, 15.5], [-4.4, 207.6, 80, 15.5], [4.45, 208.6, 270, 15.5], [0.1, 209.9, 180, 15.5]], yap: 'dur', klipler: ['egil', 'is'], tohum: 7 },
    { ad: 'baglayan', kim: ['3-denizci-hamal', '3-zanaatkar-dukkanci'], yerler: [[-7.9, 199.0, 38], [-5.7, 201.7, 214], [-8.3, 201.6, 140]], yap: 'egil', tohum: 8 }, { ad: 'baglayan2', kim: [KISI('cavus')], yerler: [[-5.3, 200.0, -70]], yap: 'tut', tohum: 9 },
    // sayım masası: kâtip, tacir, haznedar; başında iki şövalye
    { ad: 'katip', kim: '3-galata-tuccari', yerler: [[-2.2, 197.35, 196]], yap: 'egil', tohum: 10 }, { ad: 'sayan', kim: ['3-savunucu-venedikli', '3-soylu-erkek'], yerler: [[-1.0, 197.3, 214], [-3.4, 196.6, 110]], yap: 'dur', klipler: ['is'], aksesuar: ['ferman', 'kitap'], tohum: 11 },
    { ad: 'gosteren', kim: '3-denizci-hamal', yerler: [[-0.9, 195.3, -24]], yap: 'dur', klipler: ['is'], tohum: 12 },
    { ad: 'nobet', kim: sov, yerler: [[-4.3, 195.6, 160], [5.4, 197.4, 172], [10.3, 203.6, 186], [-9.8, 203.4, 176], [-18.4, 196.4, 100], [16.4, 193.4, 220], [3.8, 203.9, 196]], yap: 'dur', aksesuar: [...sov.map((_, i) => ['kBeyaz', 'kMavi', 'kKirmizi', 'kSari'][i]), 'mizrak'], tohum: 13 },
    { ad: 'baron', kim: [KISI('sovalye-kirmizi'), '3-soylu-erkek', KISI('sovalye-beyaz'), '3-galata-tuccari'], yerler: [[9.0, 194.6, 10], [10.2, 195.2, -30], [11.0, 193.9, -50], [7.9, 193.6, 24]], yap: 'dur', klipler: ['is'], tohum: 14 },
    { ad: 'yigan', kim: isci, yerler: [[3.6, 196.6, 20], [1.2, 199.7, 160], [7.0, 199.2, 190], [-9.7, 185.2, -60]], yap: 'egil', tohum: 15 },
    { ad: 'tasiyan', kim: ['3-denizci-hamal', KISI('cavus'), '3-zanaatkar-dukkanci'], n: 6, yol: [[-27, 166], [-24.6, 178], [-23.6, 189], [-15.4, 191.6], [-6.8, 194.2]], dongu: 'gitgel', hiz: 1.0, yay: 0.4, aksesuar: ['cuval', null], tohum: 16 },
    { ad: 'devriye', kim: [KISI('zirhli'), KISI('sovalye-mavi')], n: 3, yol: [[24, 201], [26, 180], [22, 160], [18, 178]], hiz: 0.95, aksesuar: ['mizrak'], tohum: 17 },
    { ad: 'yukleyen', kim: isci, yerler: [[10.6, 187.6, 40], [13.4, 188.6, 190], [15.8, 189.2, -30], [11.4, 185.0, 100]], yap: 'egil', klipler: ['cek'], tohum: 19 },
    { ad: 'halk', kim: ['3-halk-kadin', '3-papaz', '3-halk-kadin'], yerler: [[-27.4, 199.2, 78], [-28.3, 198.2, 70], [-28.6, 200.2, 84], [-29.6, 199.0, 76]], yap: 'dua', tohum: 18 },
  ],
  hava: () => [
    { tur: 'kus', yer: [10, 44, 190], r: 34, n: 9 },
    { tur: 'duman', ad: 'yangin', yerler: [[70, 6, 330], [112, 6, 360], [-46, 6, 420]], n: 22, boyut: [7, 52], omur: 34, hiz: 3.4, yogun: 0.42, renk: '#5f5751', ruzgar: [-0.7, 0, -0.3] },
    { tur: 'toz', kutu: [-14, 0.3, 188, 14, 9, 206], n: 500, renk: '#ffe2b4' },
    { tur: 'bayrak', yerler: [[-45, 21, 210.5], [45, 21, 210.5]], boyut: [2.6, 1.7], renkler: ['#8a1f22', '#c9a13a'], desen: 'duz', aci: 130 },
  ],
  bilgi: [
    { baslik: 'Atların geldiği yer', metin: 'Sekizinci yüzyılda derlenen Parastaseis, Hipodrom’un üstünde duran dört yaldızlı atın Khios’tan, II. Theodosius zamanında geldiğini söyler. Heykellerin yaşı ve bu atların San Marco’dakiler olup olmadığı tartışılır.', yer: [0.4, 10.6, 203.4], duzey: 'tahmin', kaynak: [K.wiki, K.bassett], menzil: 40 },
    { baslik: 'Boyunlarındaki tasmalar', metin: 'Atların bugünkü tasmalarının 1204’te takıldığı ve taşınırken gövdeden ayrılan başların ek yerini örttüğü anlatılır. Bu yüzden sahnedeki atlar tasmasızdır.', yer: [-6.9, 3.4, 200.4], duzey: 'tahmin', kaynak: [K.wiki], menzil: 22 },
    { baslik: 'Venedik’e yolculuk', metin: 'Atlar San Marco Bazilikası’nın cephesine 1254 dolaylarında yerleştirildi. Napoléon 1797’de onları Paris’e götürdü, 1815’te geri verildiler. Bugün asılları bazilikanın içinde, kopyaları cephededir.', yer: [-1.9, 2.4, 196.4], duzey: 'belgeli', kaynak: [K.wiki, K.penelope], menzil: 20 },
    { baslik: 'Yağmanın toplanması', metin: 'Ordu, hücumdan önce ganimeti tek yerde toplayıp paylaşmaya karar vermişti. Kiliselerin altın ve gümüş eşyası, ipekler ve değerli taşlar toplandı; birçok parça da saklanıp kaçırıldı.', yer: [2.7, 2.7, 198.2], duzey: 'belgeli', kaynak: [K.niketas, K.clari], menzil: 18 },
    { baslik: 'Eritilen heykeller', metin: 'Niketas Khoniates, Hipodrom’daki tunç heykellerin çoğunun parçalanıp para basmak için eritildiğini yazar. Dört at, bu sondan kurtulan az sayıda heykeldendir.', yer: [9.2, 2.2, 201.6], duzey: 'belgeli', kaynak: [{ ad: 'Niketas Khoniates, De signis' }, K.wiki], menzil: 18 },
  ],
  gez: { baslangic: [5.8, 184.5, -8], alan: [-34, 122, 34, 204.4], adim: 0.35, yasak: H.yasak },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.7 },
  cekim: { atlar: { yol: [{ p: [9.4, 3.0, 176], b: [0.9, 9.2, 206], a: 47 }, { p: [4.2, 3.0, 187.4], b: [0.5, 4.5, 204.1], a: 42 }, { p: [-1.6, 3.2, 187.2], b: [-0.3, 4.4, 204.1], a: 42 }], sure: 44, gelis: 7, dar: [{ p: [5.6, 2.8, 181], b: [0, 8.2, 204.5], a: 58 }, { p: [3.4, 2.9, 187], b: [0, 5.6, 204.1], a: 56 }] } },
  ses: { kalabalik: 0.4, cekic: 0.35, ruzgar: 0.35, ates: 0.12, at: 0.1 },
  belge: { ozet: 'Atların yağmada Hipodrom’dan alınıp Venedik’e götürüldüğü genel olarak kabul edilir; yağmayı yaşayan Clari ile Villehardouin bundan söz etmez, sökülüşleri de anlatılmaz. Sahnedeki vinç, askı ve kızak dönemin tekniğine uygun bir varsayımdır.', duzey: 'tahmin', kaynaklar: [K.wiki, K.penelope, K.niketas, K.clari, K.bassett],
    temsili: ['Hipodrom’un dışındaki sokaklar ve evler; Ayasofya gerçekte daha yakındaydı', 'Atların carceres üstündeki seki ve kaideleri', 'Vinç, bocurgat, askı ve kızaklar; atların nasıl indirildiği', 'Ganimetin Hipodrom’da sayılması ve yığınlardaki eşya', 'At heykelleri bir at modelinden türetildi; duruşları San Marco atlarına benzetildi', 'Hipodrom’un 1204’teki yıpranma düzeyi'] },
  ozel: 'atlar-1204',
};
