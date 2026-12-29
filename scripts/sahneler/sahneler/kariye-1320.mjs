// Khora (Kariye) kilisesinin içi, ~1320: mozaikler dizilirken. X doğu (naos), −Z kuzey. (0, 0) iç narteksin naos kapısı önü, döşeme 0. Model: modeller/kariye-ic.
import { rastgele, dizi } from '../ortak.mjs';
const f = rastgele(1320), M = '#kariye-ic/', T1 = 2.93, T2 = 5.01, T3 = 5.56, T4 = 2.61, T5 = 2.31; // iskele tablaları
const KABUK = ['ic-alt', 'guney', 'orta-1', 'orta-2', 'kuzey', 'dis', 'parek', 'iskele-1', 'iskele-2', 'iskele-3'];
const d2 = Math.PI / 180, AZ = 190, YUK = 45, GUN = [-Math.sin(AZ * d2) * Math.cos(YUK * d2), -Math.sin(YUK * d2), Math.cos(AZ * d2) * Math.cos(YUK * d2)];
// Toprak kandiller: iskele tablalarında ve tezgâhlarda [x, y, z]
const KANDIL = [[1.0, T1, -1.75], [1.02, T1, 1.72], [1.95, 0.84, -4.05], [1.62, 0.84, 6.55], [-1.3, T2, -9.75], [1.2, T2, -9.7], [-1.2, T3, 6.75], [-1.75, 0.84, -8.2], [5.35, T4, 8.7], [-5.75, T5, 6.3]];
const vellut = { ad: 'Güney kubbenin mozaiği: Guilhem Vellut, “Saint Savior in Chora @ Istanbul” (2012), CC BY 2.0; yarım bırakılmış hâle getirildi', url: 'https://commons.wikimedia.org/wiki/File:Saint_Savior_in_Chora_@_Istanbul_-_8322195546.jpg' };
const underwood = { ad: 'P. A. Underwood, The Kariye Djami, I–III (1966)' }, ousterhout = { ad: 'R. Ousterhout, The Architecture of the Kariye Camii in Istanbul (1987)' };
const legacy = { ad: 'The Byzantine Legacy, Chora Monastery', url: 'https://www.thebyzantinelegacy.com/chora' }, loc = { ad: 'Sébah & Joaillier, Kariye mozaikleri, 1892 dolayları (Library of Congress, kamu malı)', url: 'https://www.loc.gov/photos/?q=kariye+camii' };
const panto = { ad: 'Pantokrator mozaiği: Guillaume Piolle (Eusebius), “Saint-Sauveur-in-Chora, Pantocrator de l’ésonarthex”, CC BY 3.0; işlendi', url: 'https://commons.wikimedia.org/wiki/File:Saint-Sauveur-in-Chora_-_Pantocrator_de_l%27%C3%A9sonarthex.jpg' };
export default {
  id: 'kariye-1320', ad: 'Kariye’nin mozaikleri', tarih: '1315–1321', odak: [0, 0], yaricap: 13, yakinMenzil: 80, ortaMenzil: 120,
  gok: { hdr: 'gunduz', gunes: { az: AZ, yuk: YUK, guc: 42, renk: '#ffe9c8' }, siddet: 1.5, pozlama: 1.35, ic: true, titresim: 0.03, sis: { renk: '#2a1e12', uzak: 120 } },
  zemin: null,
  yapilar: () => [...KABUK.map((k) => ({ m: M + k, x: 0, y: 0, z: 0, modul: false, lod: 'yakin' })), { m: M + 'iskele-4', x: 5.9, y: 0, z: 10.1, r: -90, modul: false, lod: 'yakin' }, { m: M + 'iskele-5', x: -5.95, y: 0, z: 4.9, modul: false, lod: 'yakin' }],
  esya: () => [
    ...KANDIL.map(([x, y, z], i) => ({ m: M + 'kandil', x, y, z, r: i * 70, golgesiz: true })),
    // Naos kapısının önü: iskelede tesera sepetleri
    { m: M + 'sepet-altin', x: 1.02, y: T1, z: 0.28, r: 0, s: 0.8 }, { m: M + 'sepet-mavi', x: 0.95, y: T1, z: -0.5, r: 40, s: 0.75 }, { m: '!0-kova-ahsap', x: 1.05, y: T1, z: 1.45, r: 20, s: 0.8 },
    // Güney göz: boya ezme tezgâhı, harç teknesi
    { m: M + 'boya', x: 1.66, y: 0, z: 4.1, r: -90 }, { m: M + 'harc', x: 1.2, y: 0, z: 6.35, r: -90 }, { m: '!0-kova-ahsap', x: 0.62, y: 0, z: 5.55, r: 10 }, { m: '!0-sepet-orgu', x: -1.75, y: 0, z: 6.9, r: 20 }, { m: M + 'sepet-mavi', x: -1.6, y: 0, z: 5.35, r: 70 }, { m: M + 'sepet-altin', x: -1.45, y: 0, z: 4.55, r: 30 }, { m: '!0-kova-ahsap', x: 0.42, y: 0, z: 4.75, r: 140, s: 0.85 },
    // İkinci göz: tesera tezgâhı, dayalı mermer levhalar; kuzey göz: kilisenin tahta modeli
    { m: M + 'tezgah', x: 1.66, y: 0, z: -4.6, r: -90 }, { m: M + 'sepet-altin', x: 1.5, y: 0, z: -3.35, r: 10 }, { m: M + 'sepet-mavi', x: 1.72, y: 0, z: -5.95, r: 70 }, { m: M + 'levhalar', x: -1.62, y: 0, z: -5.55, r: 90 },
    { m: M + 'sehpa', x: -1.7, y: 0, z: -8.5, r: 90 }, { m: M + 'maket', x: -1.7, y: 0.84, z: -8.65, r: 90 },
    // Dış narteks ve parekklesion
    { m: M + 'levhalar', x: -3.72, y: 0, z: 3.9, r: -90 }, { m: M + 'harc', x: -5.0, y: 0, z: -1.1, r: 180 }, { m: '!0-kova-ahsap', x: -5.0, y: 0, z: 2.75, r: 0 }, { m: M + 'boya', x: 3.6, y: 0, z: 8.35, r: 0 }, { m: '!0-kova-ahsap', x: 4.75, y: 0, z: 8.6, r: 60 }, { m: M + 'tezgah', x: -6.2, y: 0, z: 8.4, r: 0 }, { m: '!0-sepet-hasir', x: -6.8, y: 0, z: 11.8, r: 0 },
  ],
  hareketli: [{ m: M + 'yukkova', ad: 'kova', x: 0.43, y: 1.2, z: 1.88, s: 0.78 }, { m: M + 'ip', ad: 'ip', x: 0.43, y: 1.2, z: 1.88 }, { m: M + 'ip', ad: 'ip', x: 0.35, y: 1.2, z: 1.88 }],
  aksesuar: { skiadion: { m: M + 'skiadion', kemik: 'bas', yer: [0, -0.13, -0.015], don: [-8, 0, 0] }, firca: { sekil: 'firca', kemik: 'elSag' }, mala: { sekil: 'mala', kemik: 'elSag' }, cekic: { sekil: 'cekic', kemik: 'elSag' }, ferman: { sekil: 'ferman', kemik: 'elSag' }, kova: { sekil: 'kova', kemik: 'elSag' }, sepet: { sekil: 'sepet', kemik: 'elSol' }, kurek: { sekil: 'kurek', kemik: 'elSag' }, kitap: { sekil: 'kitap', kemik: 'elSol' } },
  kalabalik: () => [
    // Metokhites kendi mozaiğine bakıyor; ustabaşı çizimi gösteriyor, bir keşiş ve kâtip yanlarında
    { ad: 'metokhites', kim: ['3-soylu-erkek'], yerler: [[0.12, -0.35, 74]], yap: 'dur', aksesuar: ['skiadion'] },
    { ad: 'ustabasi', kim: ['2-memur'], yerler: [[0.22, -1.35, 46]], yap: 'dur', aksesuar: ['ferman'] },
    { ad: 'kesis', kim: ['3-rahip'], yerler: [[-0.85, -1.2, 62]], yap: 'dur' },
    // Naos kapısının üstündeki alınlık: tesera dizenler
    { ad: 'mozaik-1', kim: ['3-zanaatkar-dukkanci'], yerler: [[1.46, 0.82, 88, T1]], yap: 'dua', aksesuar: ['mala'] },
    { ad: 'mozaik-2', kim: ['2-zanaatkar-dukkanci'], yerler: [[1.36, -1.25, 70, T1]], yap: 'is', aksesuar: ['firca'] },
    { ad: 'ceken', kim: ['2-denizci-hamal'], yerler: [[0.53, 2.4, 186]], yap: 'cek' },
    // Güney kubbenin yarım dilimleri
    { ad: 'kubbe-usta', kim: ['3-balikci'], yerler: [[-1.5, 4.3, -100, T3]], yap: 'is', aksesuar: ['firca'] }, { ad: 'kubbe-cirak', kim: ['3-sarnic-sucu'], yerler: [[-1.4, 5.9, 150, T3]], yap: 'tut' },
    { ad: 'kuzey-usta', kim: ['3-bostanci-koylu'], yerler: [[-0.7, -10.35, -30, T2]], yap: 'is', aksesuar: ['mala'] }, { ad: 'kuzey-cirak', kim: ['2-harc-tasiyan'], yerler: [[0.75, -10.3, 200, T2]], yap: 'dur' },
    // Yerde: boya ezen kalfa, sıva karan çırak, taş yontan, tepsi ayıran
    { ad: 'boyaci', kim: ['2-sucu'], yerler: [[0.92, 4.05, 90]], yap: 'egil' },
    { ad: 'harcci', kim: ['2-insaat-iscisi'], yerler: [[0.32, 6.5, 84]], yap: 'kurek', aksesuar: ['kurek'] },
    { ad: 'tesera-yontan', kim: ['2-yontucu'], yerler: [[0.62, -3.55, 60]], yap: 'is' }, { ad: 'tepsici', kim: ['3-sarnic-sucu'], yerler: [[0.95, -4.75, 88]], yap: 'is' },
    { ad: 'kaplamaci', kim: ['3-tas-tasiyan', '2-denizci-hamal'], yerler: [[-1.25, -3.5, -80], [-1.3, -4.45, -100]], yap: 'vur', aksesuar: ['cekic'], oran: 0.5 },
    { ad: 'maketci', kim: ['2-muhasebeci'], yerler: [[-0.95, -8.7, -86]], yap: 'dur', aksesuar: ['kitap'] },
    { ad: 'tasiyan', kim: ['2-harc-tasiyan', '2-kiremitci'], n: 2, yol: [[-5.0, 1.6], [-3.6, 0.1], [-1.6, -0.1], [-1.4, -1.9], [-0.55, -2.9], [-0.3, -6.4]], yay: 0.1, aralik: 5, dongu: 'gitgel', hiz: 0.7 },
    // Dış narteks ve parekklesion
    { ad: 'sivaci', kim: ['2-zanaatkar-dukkanci'], yerler: [[-6.1, 5.6, -92, T5]], yap: 'is', aksesuar: ['mala'] }, { ad: 'dis-usta', kim: ['2-insaat-iscisi'], yerler: [[-4.3, 5.1, 80]], yap: 'dur', aksesuar: ['cekic'] }, { ad: 'dis-harc', kim: ['2-denizci-hamal'], yerler: [[-5.0, -0.2, 180]], yap: 'kurek', aksesuar: ['kurek'] },
    { ad: 'fresk', kim: ['3-bostanci-koylu'], yerler: [[6.05, 10.9, 90, T4]], yap: 'is', aksesuar: ['firca'] }, { ad: 'fresk-2', kim: ['2-zanaatkar-dukkanci'], yerler: [[-0.9, 11.55, 0]], yap: 'is', aksesuar: ['firca'] }, { ad: 'fresk-3', kim: ['2-sucu'], yerler: [[3.6, 9.1, 180]], yap: 'egil' },
    { ad: 'parek-kesis', kim: ['3-kesis-rahibe', '3-rahip'], n: 2, yol: [[-5.6, 9.6], [-2, 10.0], [2.6, 10.3], [4.3, 10.2]], yay: 0.35, dongu: 'gitgel', hiz: 0.55 },
  ],
  isikler: [
    ...KANDIL.map(([x, y, z]) => ({ yer: [x, y + 0.14, z], guc: 9, renk: '#ffb469', r: 0.03 })),
    ...[[0, 7.75, 5.15, 260, 0.7], [0, 7.8, -9.05, 220, 0.7], [-1.2, 4.3, 1.6, 110, 0.4], [-1.0, 4.6, -1.6, 80, 0.4], [-0.6, 4.9, -4.6, 120, 0.5], [0.3, 5.6, -7.4, 90, 0.4], [-1.3, 2.6, 0.9, 30, 0.35], [0.5, 2.9, 4.4, 40, 0.4], [-5.2, 5.2, 0, 130, 0.5], [-5.2, 5.2, 4.9, 130, 0.5], [-0.2, 7.6, 10.1, 150, 0.7], [-5.2, 5.4, 10.1, 120, 0.5], [4.4, 5.0, 10.1, 60, 0.5], [0, 1.7, -10.3, 26, 0.3], [-1.45, 1.7, 5.4, 18, 0.25], [6.2, 1.6, 10.1, 14, 0.25]].map(([x, y, z, guc, r]) => ({ yer: [x, y, z], guc, renk: '#ffe6c2', r })),
  ],
  hava: [
    { tur: 'ates', yerler: KANDIL.map(([x, y, z]) => [x, y + 0.03, z]), boy: 0.055 }, { tur: 'halka', yerler: KANDIL.map(([x, y, z]) => [x, y + 0.06, z]), boy: 0.45, renk: '#ffb060', parlak: 0.16 },
    { tur: 'isin', yerler: [359, 31.8, 329].map((a) => [-1.8 * Math.sin(a * d2), 7.65, 5.15 + 1.8 * Math.cos(a * d2)]), yon: GUN, boyut: [0.45, 0.8], uzun: 10.7, renk: '#ffeccc', parlak: 0.17 },
    { tur: 'isin', yerler: [-5.2, -0.2].map((x) => [x, 5.3, 12.1]), yon: GUN, boyut: [1.7, 1.5], uzun: 6, renk: '#ffeccc', parlak: 0.16 },
    { tur: 'toz', kutu: [-2, 0.3, -11, 2, 7, 7.4], n: 500, renk: '#ffdca0' }, { tur: 'toz', kutu: [-7, 0.3, 0, 7, 5, 12], n: 350, renk: '#ffe8c0' },
    { tur: 'duman', yerler: [[1.2, 0.35, 6.3], [-5.0, 0.35, -1.0]], n: 8, boyut: [0.15, 0.9], omur: 5, hiz: 0.15, yogun: 0.1, koz: 0, renk: '#e2dac8', ruzgar: [0, 0, 0] },
  ],
  bilgi: [
    { baslik: 'Kilisesini sunan adam', metin: 'Kapının üstündeki mozaikte Theodoros Metokhites diz çökmüş, kilisesinin modelini İsa’ya uzatır. Mozaik bugün de yerindedir. Burada sağ yanı henüz boyalı harç hâlinde; işin hangi sırayla ilerlediği bilinmiyor.', yer: [0.95, 1.75, 0.35], duzey: 'belgeli', kaynak: [underwood, legacy], menzil: 9 },
    { baslik: 'Altın taşlar nasıl dizilir', metin: 'Duvara kat kat harç sürülür. Son kat yaşken resim önce boyayla çizilir, renkli taş ve cam küpler bunun üstüne batırılır. Kariye’nin dökülmüş yerlerinde bu boyalı ön resim ortaya çıktı.', yer: [1.35, 1.35, -4.6], duzey: 'belgeli', kaynak: [underwood], menzil: 9 },
    { baslik: 'İsa’nın ataları', metin: 'Güney kubbenin ortasında İsa, çevresindeki dilimlerde Âdem’den başlayarak ataları durur. Kuzeydeki küçük kubbenin ortasında ise Meryem ve çocuk İsa vardır.', yer: [0.75, 2.0, 4.95], duzey: 'belgeli', kaynak: [underwood, legacy], menzil: 9 },
    { baslik: 'Mezar şapeli', metin: 'Kilisenin güneyine eklenen parekklesion bir mezar şapeliydi. Resimleri mozaik değil fresktir; apsisinde İsa’nın ölüler ülkesine inişi görülür. Metokhites de bu kiliseye gömüldü.', yer: [0.9, 1.7, 9.1], duzey: 'belgeli', kaynak: [ousterhout, legacy], menzil: 11 },
    { baslik: 'Mermer duvarlar', metin: 'Duvarların altı damarlı mermer levhalarla kaplandı. Bir bloktan art arda kesilen levhalar açılmış kitap gibi yan yana konur, damarlar karşılıklı desen yapar.', yer: [-1.55, 1.6, -4.0], duzey: 'belgeli', kaynak: [ousterhout, loc], menzil: 9 },
  ],
  gez: { baslangic: [-0.95, 2.45, 150, 0], alan: [-7.1, -11.3, 9, 12.2], adim: 0.16, tavan: 2.3 },
  pisir: { boy: 3072, ornek: 14 },
  cekim: {
kariye: { yol: [{ p: [-1.88, 1.95, 2.98], b: [1.1, 2.62, -1.05], a: 62 }, { p: [-1.75, 2.25, 2.2], b: [1.5, 3.2, -0.7], a: 60 }, { p: [-0.3, 1.8, 2.55], b: [-0.05, 7.4, 5.2], a: 62 }], sure: 44, gelis: 7 },
  },
  ozel: 'kariye-1320',
  ses: { yanki: 0.5, cekic: 0.3, kurek: 0.2, kalabalik: 0.12 },
  belge: {
    ozet: 'Khora kilisesinin iç narteksi, dış narteksin bir bölümü ve mezar şapeli, bezeme işi sürerken. Yapının ölçüsü ve mozaiklerin konusu bugünkü yapıya dayanır; mozaikler 1892 öncesi ve bugünkü fotoğraflardan kuruldu. İskeleler, ustalar ve işin o günkü durumu temsilîdir.', duzey: 'tahmin',
    kaynaklar: [underwood, ousterhout, legacy, loc, vellut, panto, { ad: 'Parekklesion kubbesi: Abdullah Frères, 1880–1893 (kamu malı)' }],
    temsili: ['Hangi mozaiğin önce bittiği ve yarım bırakılan yerler', 'Siyah beyaz fotoğraflardan alınan mozaiklerin renkleri', 'Kemer karınlarındaki desen', 'Freskler ve duvardaki taslak çizgiler', 'İskelelerin biçimi, makara, tezgâhlar ve aletler', 'Kişilerin yüzü, giysisi ve yeri; Metokhites’in o gün orada oluşu', 'Kilisenin tahta modeli', 'Dış narteksin kapatılmış kuzey ucu ve kapalı kapılar', 'Işığın saati'],
  },
};
