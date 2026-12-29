// 22 Mayıs 1766 depreminden sonraki günler: Fatih’in 1470’te biten ilk camisi. Kamera şadırvan avlusunda, camiye bakar; −Z kıble yönüdür (gerçekte 151°, güneydoğu).
// Model #depremler/fatih: ön yüz +Z, son cemaat sütunları z = 0’da. Avlu 36 × 36 m, revak derinliği 7 m.
import { rastgele, fbm, yumusak, dizi } from '../ortak.mjs';
const f = rastgele(1766), D = '#depremler/', S = '#karadan-gemiler/';
const der = (a) => (a * 180) / Math.PI, bak = (x, z, a, b, o = 0) => der(Math.atan2(a - x, b - z)) + o;
const YIGIN = [11.5, 5.0]; // büyük enkaz yığınının ortası
const K = {
  mazlum: { ad: 'D. Mazlum, Osmanlı Arşiv Belgeleri Işığında 22 Mayıs 1766 İstanbul Depremi ve Ardından Gerçekleştirilen Yapı Onarımları (İTÜ doktora tezi, 2001)', url: 'https://acikbilim.yok.gov.tr/handle/20.500.12812/657491' },
  sarikaya: { ad: 'S. Sarıkaya, “1766 İstanbul Depremi’nin İstanbul Mahkemesi Kararlarına Yansımaları”, Ankara Barosu Dergisi 81 (2023)', url: 'https://doi.org/10.30915/abd.1380891' },
  ambraseys: { ad: 'N. N. Ambraseys ve C. F. Finkel, The Seismicity of Turkey and Adjacent Areas (Eren, 1995)' },
  tdv: { ad: 'TDV İslâm Ansiklopedisi, “Fâtih Camii ve Külliyesi”', url: 'https://islamansiklopedisi.org.tr/fatih-camii-ve-kulliyesi' },
  cesmizade: { ad: 'Çeşmîzâde Mustafa Reşîd, Çeşmî-zâde Tarihi (haz. B. Kütükoğlu, 1959)' },
};
export default {
  id: 'deprem-1766', ozel: 'deprem-1766', ad: 'Fatih Camii yıkılıyor', tarih: '22 Mayıs 1766', odak: [2, 4], yaricap: 40, yakinMenzil: 90, ortaMenzil: 160,
  gok: { hdr: 'ogleden', gunes: { az: 118, yuk: 33, guc: 8, renk: '#ffdcae' }, siddet: 1, pozlama: 0.62, sis: { renk: '#cfc6b4', uzak: 620, tavan: 200 } },
  zemin: { kare: [-26, -10, 26, 44], adim: 1, uzak: 320, buyume: 1.3, h: (x, z) => 0.05 * (fbm(x / 4, z / 4, 3, 2) - 0.5) - 0.02, kat: ['kare-tas', 'kuru-toprak', 'moloz', 'ot'], olcek: [3.4, 3.2, 2.6, 3],
    agirlik: (x, z) => { const n = fbm(x / 5, z / 5, 4, 6), d = Math.hypot((x - 9) / 15, (z - 5) / 11), ic = Math.abs(x) < 18.6 && z < 36.6 && z > -8; return ic ? [1, 1.5 * yumusak(n + 0.55 * (1 - d), 0.62, 0.95), 1.3 * yumusak(n + 0.9 * (1 - d), 0.85, 1.25), 0] : [0, 1, 0, 0.8 * yumusak(n, 0.45, 0.6)]; } },
  yapilar: () => [
    { m: D + 'fatih', x: 0, y: 0, z: -7, r: 0, lod: 'yakin' },
    // avlu revakı: iki yan kol ve kapılı kuzey kolu; sağda camiye bitişen göz minareyle birlikte yıkıldı
    ...dizi(7, (i) => ({ m: D + 'revak', x: -18.05, y: 0, z: 3 + i * 6, r: 90, lod: 'yakin' })),
    { m: D + 'revak-yikik', x: 18.05, y: 0, z: 3, r: -90, lod: 'yakin' },
    ...dizi(6, (i) => ({ m: D + 'revak', x: 18.05, y: 0, z: 9 + i * 6, r: -90, lod: 'yakin' })),
    ...dizi(7, (i) => (i === 3 ? { m: D + 'revak-kapi', x: 0, y: 0, z: 36, r: 180, sx: 0.8595, lod: 'yakin' } : { m: D + 'revak', x: (i - 3) * 5.157, y: 0, z: 36, r: 180, sx: 0.8595, lod: 'yakin' })),
    { m: D + 'sadirvan', x: 0, y: 0, z: 18.5, r: 0, lod: 'yakin' },
    // avlunun dışındaki evler (revak köşelerinden görünür)
    ...[[-25.4, 47, 150], [-31, 50, 160], [-20, 49.6, 172], [25.4, 47, 210], [31, 50, 200], [20, 49.6, 188]].map(([x, z, r], i) => ({ m: i % 2 ? '4/ahsap-sira-ev' : '4/ahsap-sira-ev-bindirmeli', x, y: -0.1, z, r, modul: false, lod: 'orta' })),
    // enkaz
    { m: D + 'yigin-a', x: YIGIN[0], y: 0, z: YIGIN[1], r: 12, lod: 'yakin' }, { m: D + 'yigin-a', x: 16.5, y: 0.35, z: -3.6, r: 196, s: 0.85, lod: 'yakin' }, { m: D + 'yigin-b', x: 4.4, y: 0.1, z: -1.6, r: 40, lod: 'yakin' }, { m: D + 'yigin-b', x: 21, y: 0.3, z: 6.4, r: 120, lod: 'yakin' },
    { m: D + 'yigin-c', x: 0.6, y: 0, z: 3.2, r: 80, lod: 'yakin', modul: false }, { m: D + 'yigin-c', x: 3.2, y: 0, z: 9.6, r: 200, lod: 'yakin', modul: false }, { m: D + 'yigin-c', x: 16.2, y: 0, z: 13.4, r: 300, lod: 'yakin', modul: false },
    { m: D + 'yatik-minare', x: 21.4, y: 0.25, z: 2.6, r: 194, s: 0.82, lod: 'yakin' }, { m: D + 'kubbe-parca', x: 13.2, y: 1.2, z: -1.6, r: 16, s: 0.95, lod: 'yakin' },
    // askıya alma: ahşap payandalar ve iskele
    { m: D + 'payanda', x: -11.1, y: 0, z: 0.62, lod: 'yakin' }, { m: D + 'payanda', x: -4.15, y: 0, z: 0.62, lod: 'yakin' }, { m: D + 'payanda', x: 3.2, y: 0, z: 0.62, lod: 'yakin' },
    { m: '%0/santiye/iskele-4', x: -16.6, y: 0, z: 1.7, r: 0, lod: 'yakin' }, { m: '%0/santiye/iskele-4', x: -20.4, y: 0.4, z: -9.0, r: 0, lod: 'yakin', gecilir: true },
  ],
  esya: () => [
    ...[[6.6, 19.0, 10]].map(([x, z, r]) => ({ m: '!3-masa-uzun', x, z, r, s: 0.9 })),
    { m: '!3-odun-yigini', x: -8.6, z: 8.8, r: 20 }, { m: '%0/santiye/kalip-1', x: -13.4, z: 9.6, r: 78, s: 0.9 }, { m: '0/el-arabasi', x: 1.6, z: 11.8, r: 200 }, { m: '@3-tokmak', x: -6.8, z: 7.6, r: 40 }, { m: '@4-odun-kufesi', x: 3.8, z: 7.2, r: 0, s: 0.8 }, { m: '@4-odun-kufesi', x: 14.4, z: 10.2, r: 60, s: 0.8 },
    { m: '!3-araba-uzun', x: -3.4, z: 26.8, r: 96 }, { m: '@3-sandik', x: -15.2, z: 15.4, y: 0.62, r: 90 }, { m: '@4-hali', x: -20.2, z: 20.8, y: 0.62, r: 10 }, { m: '@4-rahle', x: -19.6, z: 18.4, y: 0.62, r: 70 }, { m: '@4-ibrik', x: 2.9, z: 19.4, y: 0.2, r: 20 },
  ],
  agac: () => [
    ...[[-12.6, 24.6, 0.72]].map(([x, z, s]) => ({ m: '0/servi-olgun', x, z, r: f() * 360, s, lod: 'yakin' })),
    ...[[-34, 8], [-38, -14], [-33, 26], [36, 14], [40, -10], [34, 30], [-30, 44], [22, 52], [2, 56], [-14, 54]].map(([x, z], i) => ({ m: ['0/servi-yasli', '0/mese-yasli', '0/servi-olgun'][i % 3], x, z, r: f() * 360, s: f.ara(0.75, 1), lod: 'orta' })),
  ],
  hareketli: dizi(9, () => ({ m: D + 'tas', ad: 'tas', x: 9, y: -3, z: 2 })),
  aksesuar: {
    sarik: { m: S + 'sarik', kemik: 'bas', yer: [0, -0.01, 0] }, sarikK: { sekil: 'kavuk', kemik: 'bas', renk: '#a08a62', olcek: 0.78, yer: [0, -0.02, 0] }, bork: { m: S + 'bork', kemik: 'bas', yer: [0, -0.022, 0.028], olcek: 0.9 },
    kazma: { sekil: 'kazma', kemik: 'elSag' }, kurek: { sekil: 'kurek', kemik: 'elSag' }, ferman: { sekil: 'ferman', kemik: 'elSol' }, asa: { sekil: 'asa', kemik: 'elSag' }, tas: { sekil: 'taskiri', kemik: 'sirt' }, sepet: { sekil: 'sepet', kemik: 'elSol' }, cekic: { sekil: 'cekic', kemik: 'elSag' },
  },
  kalabalik: () => {
    const USTA = ['4-hamal', '4-kurt-arnavut-tasra', '3-bostanci-koylu', '3-zanaatkar-dukkanci'], SK = ['sarik', 'sarikK', 'sarik'];
    const et = (L) => L.map(([x, z, o = 0, y]) => [x, z, bak(x, z, YIGIN[0], YIGIN[1] - 1, o), ...(y != null ? [y] : [])]);
    return [
      // Mimar ve keşif heyeti: planın başında, yıkılan yeri gösterir
      { ad: 'mimar', kim: ['3-soylu-erkek'], yerler: [[5.3, 18.0, 168]], yap: 'nisan', klipler: ['nisan', 'dur', 'egil'], renk: '#d8c0a4', aksesuar: ['sarik'], tohum: 1 },
      { ad: 'heyet', kim: ['4-alim'], yerler: [[7.9, 18.0, 200]], yap: 'dur', klipler: ['dur', 'egil'], tohum: 2 }, { ad: 'heyet2', kim: ['4-softa'], yerler: [[6.7, 20.2, 178]], yap: 'is', klipler: ['is', 'egil'], aksesuar: ['ferman'], renk: '#b9c4d8', tohum: 3 }, { ad: 'heyet3', kim: ['4-dervis'], yerler: [[8.6, 19.8, 205]], yap: 'dur', klipler: ['dur', 'egil'], renk: '#c9b8a0', aksesuar: ['sarik'], tohum: 4 },
      // Yığını kaldıranlar
      { ad: 'kazan', kim: ['4-hamal', '4-kurt-arnavut-tasra', '3-bostanci-koylu'], yerler: et([[4.3, 7.2], [6.3, 9.0, 10], [9.4, 10.6, -14], [13.0, 11.0, 6], [16.3, 10.4, 10]]), yap: 'vur', klipler: ['vur', 'egil', 'kos', 'dur'], aksesuar: ['kazma'], tohum: 5 },
      { ad: 'ayiklayan', kim: ['4-hamal', '4-kayikci', '4-tulumbaci'], yerler: et([[5.2, 8.2, 20], [7.9, 9.9, -20], [11.2, 10.9, 0], [14.7, 10.9, -10], [2.7, 5.6, 0]]), yap: 'egil', klipler: ['egil', 'kos', 'dur'], aksesuar: SK, tohum: 6 },
      { ad: 'kurekci', kim: ['4-kurt-arnavut-tasra', '3-bostanci-koylu'], yerler: [[2.6, 10.6, 100], [2.7, 12.9, 200], [-0.4, 5.0, 60]], yap: 'is', klipler: ['is', 'egil', 'kos'], aksesuar: ['kurek'], tohum: 7 },
      { ad: 'tasiyan', kim: ['4-hamal', '4-kurt-arnavut-tasra', '3-tas-tasiyan'], n: 9, yol: [[3.0, 8.4], [-2.6, 11.2], [-4.6, 15.8], [-4.4, 21.2], [-3.6, 24.8]], hiz: 0.85, yay: 0.5, dongu: 'gitgel', aralik: 3.4, aksesuar: ['tas', 'sarik', 'sepet'], oran: 1, tohum: 8 },
      { ad: 'yuklu', kim: ['4-hamal-yuklu'], n: 2, yol: [[4.2, 9.6], [-3.6, 12.6], [-5.6, 17], [-5.0, 23], [-1.2, 29], [0, 34]], hiz: 0.7, dongu: 'gitgel', aralik: 12, tohum: 9 },
      // Payandaları çakan dülgerler, iskeledekiler
      { ad: 'dulger', kim: USTA, yerler: [[-9.5, 5.6, 200], [-12.4, 4.4, 130], [-5.6, 6.6, 150], [-2.4, 5.4, 220], [-7.9, 9.9, 30]], yap: 'vur', klipler: ['vur', 'kos', 'egil', 'dur'], aksesuar: ['cekic', 'sarik'], oran: 1, tohum: 10 },
      // Ayakta kalan revakta medrese öğrencileri
      { ad: 'softalar', kim: ['4-softa', '4-softa', '4-alim'], yerler: [[-14.6, 17.2, 95], [-14.2, 18.6, 80], [-15.1, 19.8, 100], [-14.0, 21.4, 85], [-15.3, 16.0, 70], [-12.9, 19.9, 95]], yap: 'dua', klipler: ['dua', 'dur', 'egil'], aksesuar: ['sarik'], oran: 0.2, tohum: 11 },
      // Seyredenler: kameranın yakınında, arkaları dönük
      { ad: 'seyreden', kim: ['4-musluman-kadin-ferace'], yerler: [[-1.6, 22.8, 168]], yap: 'dur', klipler: ['egil', 'dur'], tohum: 13 }, { ad: 'seyreden2', kim: ['4-hanim'], yerler: [[-0.7, 23.3, 176]], yap: 'dur', klipler: ['egil', 'dur'], renk: '#c8b49c', tohum: 14 }, { ad: 'seyreden3', kim: ['4-yahudi-erkek'], yerler: [[12.9, 16.6, 190]], yap: 'dur', klipler: ['egil', 'dur'], aksesuar: ['sarikK'], tohum: 15 }, { ad: 'seyreden4', kim: ['4-softa'], yerler: [[14.0, 17.2, 200]], yap: 'dur', klipler: ['egil', 'dur'], renk: '#9fb0a0', tohum: 16 },
      { ad: 'kapidan', kim: ['4-softa', '4-hamal', '4-musluman-kadin-ferace'], n: 5, yol: [[0.6, 40], [0.4, 33], [4.4, 27.4], [3.9, 22.0], [2.8, 13.4]], hiz: 0.9, yay: 0.4, dongu: 'gitgel', aralik: 5, aksesuar: ['sarik'], oran: 0.3, tohum: 17 },
      { ad: 'arabaci', kim: ['4-kurt-arnavut-tasra'], yerler: [[-5.2, 25.3, 60]], yap: 'dur', klipler: ['dur', 'egil'], aksesuar: ['sarikK'], tohum: 18 }, { ad: 'okuz', kim: ['0-okuz'], yerler: [[-6.6, 26.3, 276], [-6.7, 27.5, 276]], yap: 'dur', tohum: 19 },
      { ad: 'guvercin', kim: ['0-guvercin', '0-guvercin-yem'], yerler: dizi(16, () => [f.ara(-3.6, 3.0), f.ara(23.9, 27.6), f() * 360]).filter(([x, z]) => Math.hypot(x + 3.4, z - 26.8) > 2.2), yap: 'dur', olcek: 1.25, tohum: 20 },
    ];
  },
  hava: [
    { tur: 'duman', yerler: [[8, 1, 2], [15, 1.4, 0], [4, 12, -9], [11, 13, -10]], n: 14, boyut: [2, 9], omur: 15, hiz: 0.5, yogun: 0.22, renk: '#cbb898', ruzgar: [-0.5, 0, 0.25] },
    { tur: 'duman', ad: 'artci', yerler: [[4.5, 21, -8], [7.5, 17, -7.6], [10.5, 14, -6.6], [15, 11, -6], [2, 25, -8]], n: 34, boyut: [1.2, 8], omur: 5.5, hiz: -1.6, yogun: 0.55, renk: '#d0c2a6', ruzgar: [-0.5, 0, 0.9], gizle: true },
    { tur: 'duman', ad: 'artci-yer', yerler: [[3, 0.6, 3], [8, 1.2, 6], [13, 1.2, 7], [17, 1.4, 3]], n: 30, boyut: [1.5, 9], omur: 7, hiz: 0.7, yogun: 0.48, renk: '#d0c2a6', ruzgar: [-0.7, 0, 0.8], gizle: true },
    { tur: 'toz', kutu: [-16, 0.3, -2, 18, 10, 30], n: 260 },
    { tur: 'kus', yer: [2, 34, -14], r: 26, n: 12, boy: 0.5, renk: '#8f979e' }, { tur: 'kus', ad: 'ucan', yer: [0, 15, 8], r: 13, n: 18, boy: 0.42, hiz: 8, renk: '#aab0b8', gizle: true },
  ],
  bilgi: [
    { baslik: 'Çöken kubbe', metin: 'Fatih’in 1470’te biten camisinin 26 metre çapındaki ana kubbesi, yan kubbelerin bir bölümü ve minareler 22 Mayıs 1766 depreminde yıkıldı. Kasnağın neresinin ayakta kaldığı bilinmiyor; buradaki kırık çizgisi temsilî.', yer: [2.6, 3.2, 1.5], duzey: 'tahmin', kaynak: [K.ambraseys, K.cesmizade], menzil: 26 },
    { baslik: 'Medrese öğrencileri', metin: 'Deprem sabah namazından sonra, kurban bayramının üçüncü günü oldu; kalabalık camiden çıkmıştı. Yine de yüzden fazla medrese öğrencisinin çöken yapının altında kaldığı yazılır.', yer: [-13.6, 2.6, 18.6], duzey: 'belgeli', kaynak: [K.sarikaya], menzil: 20 },
    { baslik: 'Keşif', metin: 'Hassa mimarları depremden sonra şehrin yapılarını tek tek dolaşıp hasarı yazdı. Onarımlarda on binlerce kişi çalıştı. Payandaların ve iskelenin yeri temsilîdir.', yer: [6.6, 2.5, 19.0], duzey: 'belgeli', kaynak: [K.mazlum, K.sarikaya], menzil: 18 },
    { baslik: 'Avlu ayakta kaldı', metin: 'Camiyi III. Mustafa yeniden yaptırdı; bugünkü dört yarım kubbeli yapı 1771’de açıldı. Şadırvan avlusu, taçkapı ve minarelerin alt kısımları ise Fatih’in yapısından kaldı.', yer: [-17.2, 3.4, 10], duzey: 'belgeli', kaynak: [K.tdv], menzil: 22 },
  ],
  gez: { baslangic: [9.4, 27.6, 191], alan: [-17.6, 1.2, 17.6, 35.6], adim: 0.25 },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.8 },
  cekim: { 'deprem-1766': {
    yol: [{ p: [12, 15, 33], b: [2, 12, -8], a: 46 }, { p: [10.6, 2.7, 29.6], b: [1.6, 11.2, -6], a: 53 }, { p: [8.8, 2.4, 28.2], b: [2.0, 11.2, -6], a: 54 }], sure: 40, gelis: 6,
    dar: [{ p: [12, 15, 33], b: [4, 12, -8], a: 56 }, { p: [9.6, 2.7, 28.8], b: [4, 12, -6], a: 60 }, { p: [8.6, 2.5, 28], b: [4, 12, -6], a: 60 }],
  } },
  ses: { ruzgar: 0.3, kalabalik: 0.35, cekic: 0.45, kazma: 0.2, kus: 0.3 },
  belge: { ozet: 'Fatih Camii’nin 1766’da kubbesini ve minarelerini yitirdiği belgelidir. Sahne depremden sonraki günleri, enkazın kaldırılmaya başlandığı ve hasarın yazıldığı sırayı gösterir; ilk caminin cephesi plan bilgisinden temsilî olarak kuruldu.', duzey: 'tahmin', kaynaklar: Object.values(K),
    temsili: ['İlk caminin cephesi, yükseklikleri ve kırıkların yeri', 'Yere uzanan minarenin yönü', 'Payandalar, iskele ve taşıma düzeni', 'Keşif heyetinin kişileri ve o günkü ziyaret', 'Artçı sarsıntının anı', 'Kişilerin giysileri (1890 ve 1453 modellerinden uyarlandı)'] },
};
