// Sirkeci'de Orient Express, 1890 sonbaharı, ikindi. X doğu, −Z kuzey (gar ekseni 89°, gerçek yönünde). Gar (0,0)'da, peron z 9,4–19,3 (üst kot 0,372); hat ekseni z 21, ray üstü 0,38.
// Tren doğudan gelir, lokomotif batı uçta durur: lokomotif, furgon, yataklı, yemekli (içi yürünür), yataklı, furgon.
import { rastgele, dizi, fbm, yumusak, kar } from '../ortak.mjs';
const f = rastgele(1890), P = 0.373, D = 1.53, HAT = 21, RAY = 0.38;
const LOK = -40, F1 = -23.96, Y1 = -8.87, YM = 9.77, Y2 = 28.41, F2 = 43.5;
const lamba = dizi(16, (i) => -56.25 + 7.5 * i), masa = (k) => YM - 7.7 + 1.72 + 1.55 * k;
// Vagon sahanlığından perona inen basamaklar: x sahanlığın ortası
const inis = (x, ic) => [[x + ic, HAT, D], [x, HAT, D], [x, 20.1, D], [x, 19.84, 1.145], [x, 19.54, 0.76], [x, 18.9, P]];
const cikis = [[-46.5, 13.9, P], [-53.2, 12.6, P], [-54.2, 9.7, P], [-54.3, 8.6, 0], [-54.6, -4, 0], [-57, -17, 0]];
const tepe = (x, z) => yumusak(z, 60, 420) * 34 * (0.75 + 0.5 * fbm(x / 160, z / 160, 3, 4)) * (0.55 + 0.45 * yumusak(x, -200, 260)); // güneyde Topkapı ve Babıali yamacı
const h = (x, z) => (z < -52 ? -2.6 * yumusak(-z, 52, 56) : tepe(x, z) + 0.05 * fbm(x / 9, z / 9, 2, 2) * yumusak(z, 34, 42));
const EV = ['4/ev7-hardal', '4/ev7-iki-cumba', '4/ev7-dar', '4/ev7-tas-zemin', '4/kagir-sira-ev', '4/ev7-kirma', '4/ev7-kagir-dar', '4/ev7-bordo', '4/kagir-sira-ev-fener'];
const kaynak = { gar: { ad: 'Wikipedia, Sirkeci railway station', url: 'https://en.wikipedia.org/wiki/Sirkeci_railway_station' }, oe: { ad: 'Wikipedia, Orient Express', url: 'https://en.wikipedia.org/wiki/Orient_Express' }, seat: { ad: 'Seat61, A history of the Orient Express', url: 'https://www.seat61.com/history-of-the-orient-express.htm' }, co: { ad: 'Wikipedia, Chemins de fer Orientaux', url: 'https://en.wikipedia.org/wiki/Chemins_de_fer_Orientaux' }, foto: { ad: 'Abdülhamid albümleri, Sirkeci garı peronu, LoC 3g11675' } };

export default {
  id: 'orient-express', ad: 'Sirkeci’de Orient Express', tarih: '1890', odak: [-32, 16], yaricap: 46, yakinMenzil: 75, ortaMenzil: 190,
  gok: { hdr: 'aksam', gunes: { az: 243, yuk: 11, guc: 9, renk: '#ffcf98' }, siddet: 1, pozlama: 0.72, ic: false, sis: { renk: '#d9c3a6', uzak: 1100, tavan: 220 } },
  zemin: {
    kare: [-120, -62, 150, 120], adim: 2, uzak: 900, buyume: 1.25, h, kat: ['cakil', 'arnavut', 'toprak', 'ot'], olcek: [3, 3, 4, 5],
    agirlik: (x, z, y) => { const ray = yumusak(z, 17, 19) * (1 - yumusak(z, 36, 40)) * yumusak(x, -64, -58), yol = (1 - yumusak(z, 12, 17)) * 1.2 + (1 - yumusak(x, -66, -60)); const g = fbm(x / 7, z / 7, 3, 9); return [ray * 1.6, yol, 0.5 + g * 0.5 + (y > 0.4 ? 0.3 : 0), z > 40 ? g * (y > 1 ? 1.4 : 0.8) : 0]; },
  },
  deniz: { y: -1.1, dalga: 0.12, yon: 40, tur: 'halic', kopuk: 0.2 },
  yapilar: () => [
    { m: '4/sirkeci-gari-acilis', x: 0, z: 0, y: 0, r: 180, lod: 'yakin' },
    ...dizi(8, (i) => ({ m: '#sirkeci-peron/peron', x: -52.5 + 15 * i, z: 0, y: 0, r: 180, modul: false, lod: 'yakin' })),
    { m: '#lokomotif-1890/lokomotif', x: LOK, z: HAT, y: RAY, r: 0, lod: 'yakin' },
    { m: '#ciwl-vagon/furgon', x: F1, z: HAT, y: RAY, r: 180, lod: 'yakin' }, { m: '#ciwl-vagon/yatakli', x: Y1, z: HAT, y: RAY, r: 0, lod: 'yakin', modul: false }, { m: '#ciwl-vagon/yemekli', x: YM, z: HAT, y: RAY, r: 0, lod: 'yakin' }, { m: '#ciwl-vagon/yatakli', x: Y2, z: HAT, y: RAY, r: 0, lod: 'yakin', modul: false }, { m: '#ciwl-vagon/furgon', x: F2, z: HAT, y: RAY, r: 180, lod: 'yakin', modul: false },
    ...dizi(20, (i) => ({ m: '4/demiryolu-hat', x: -53 + 10 * i, z: HAT, y: 0, r: 90 })), ...dizi(20, (i) => ({ m: '4/demiryolu-hat', x: -53 + 10 * i, z: 25.6, y: 0, r: 90 })), ...dizi(17, (i) => ({ m: '4/demiryolu-hat', x: -23 + 10 * i, z: 30.2, y: 0, r: 90 })),
    { m: '#sirkeci-peron/tampon', x: -55.6, z: HAT, y: RAY, r: 0 }, { m: '#sirkeci-peron/tampon', x: -55.6, z: 25.6, y: RAY, r: 0 },
    ...[-21, -13, 3, 11, 19].map((x, i) => ({ m: '#sirkeci-peron/yuk-vagonu', x: x + 14, z: 30.2, y: RAY, r: i % 2 ? 180 : 0, modul: false, lod: 'yakin' })), ...[24, 32, 40].map((x) => ({ m: '#sirkeci-peron/yuk-vagonu', x: x + 24, z: 25.6, y: RAY, r: 0, modul: false, lod: 'yakin' })),
    { m: '#sirkeci-peron/su-vinci', x: -47.6, z: 23.35, y: 0, r: 180 },
    // hat ötesi: depo, kulübe, duvar; Hocapaşa evleri
    { m: '4/tersane7/depo', x: -34, z: 43, r: 180, lod: 'orta' }, { m: '4/tersane7/depo', x: -23.6, z: 43.4, r: 180, lod: 'orta' },
    ...dizi(26, (i) => { const x = -104 + i * 8.6 + f.ara(-0.6, 0.6), z = 62 + 4 * Math.sin(i * 0.7) + f.ara(-1, 1); return { m: f.sec(EV), x, z, y: h(x, z + 5) - 0.3, r: 180 + f.ara(-5, 5), lod: 'uzak' }; }),
    ...dizi(24, (i) => { const x = -100 + i * 9 + f.ara(-1, 1), z = 86 + 6 * Math.sin(i * 0.5) + f.ara(-2, 2); return { m: f.sec(EV), x, z, y: h(x, z + 5) - 0.3, r: 180 + f.ara(-12, 12), lod: 'uzak' }; }),
    ...dizi(22, (i) => { const x = -96 + i * 10 + f.ara(-1, 1), z = 114 + f.ara(-4, 4); return { m: f.sec(EV), x, z, y: h(x, z + 5) - 0.3, r: 180 + f.ara(-20, 20), lod: 'uzak' }; }),
    // batı: Eminönü yönü
    ...[[-84, 34, 90], [-84.5, 25, 90], [-84, 16, 90], [-84.6, 7.4, 90], [-85, -1.5, 90], [-84.6, -10, 90], [-85, -19, 90], [-85, -28, 90], [-86, -37, 90]].map(([x, z, r], i) => ({ m: ['4/ev7-iki-cumba', '4/kagir-sira-ev'][i % 2], x, z, r: r + f.ara(-2, 2), modul: false, lod: 'orta' })),
    ...dizi(5, (i) => ({ m: '4/topkapi-sur-u-sultani', x: 92 + i * 39, z: 54 - i * 7, y: 0, r: 170, lod: 'uzak' })),
  ],
  esya: () => [
    { m: '#sirkeci-peron/saat', x: -41.2, z: 13.4, y: 4.05, r: 90 }, { m: '#sirkeci-peron/levha-gumruk', x: -31.9, z: 9.52, y: 3.35, r: 0 }, { m: '#sirkeci-peron/levha-bagaj', x: -25.7, z: 9.52, y: 3.35, r: 0 }, { m: '#sirkeci-peron/levha-bekleme', x: -15.4, z: 9.52, y: 3.35, r: 0 }, { m: '#sirkeci-peron/levha-bufe', x: 19.1, z: 9.52, y: 3.35, r: 0 },
    { m: '#sirkeci-peron/gumruk', x: -31.9, z: 11.7, y: P, r: 0 }, { m: '#sirkeci-peron/yigin-a', x: -34.6, z: 10.9, y: P, r: 4 }, { m: '#sirkeci-peron/yigin-b', x: -28.0, z: 17.75, y: P, r: 170 },
    { m: '#sirkeci-peron/yigin-a', x: -21.0, z: 17.9, y: P, r: 184 }, { m: '#sirkeci-peron/araba', x: -31.8, z: 17.7, y: P, r: 3 }, { m: '#sirkeci-peron/araba', x: -11.6, z: 12.2, y: P, r: 172 }, { m: '#sirkeci-peron/sandik-kubbeli', x: -25.9, z: 18.1, y: P, r: 20 },
    { m: '#sirkeci-peron/sandik', x: -23.3, z: 20.7, y: D, r: 80 }, { m: '#sirkeci-peron/sandik-kubbeli', x: -24.9, z: 21.5, y: D, r: 0 }, { m: '#sirkeci-peron/bavul', x: -23.7, z: 21.8, y: D, r: 10 },
    { m: '#sirkeci-peron/bavul', x: -46.3, z: 16.1, y: P, r: 25 }, { m: '#sirkeci-peron/sandik', x: -47.2, z: 16.4, y: P, r: 8 }, { m: '#sirkeci-peron/bavul', x: -1.9, z: 15.2, y: P, r: -30 }, { m: '#sirkeci-peron/yigin-b', x: 14.4, z: 12.0, y: P, r: 10 }, { m: '#sirkeci-peron/yigin-a', x: 27.4, z: 16.4, y: P, r: -90 },
    ...[-39.5, -26, -19, -5.5, 5.5, 12, 26, 32].map((x) => ({ m: '!4-bank', x, z: x < -34 ? 11.2 : Math.abs(x) < 10 ? 12.2 : 10.0, y: P, r: 0 })),
    ...[-55, -55.4, -55.8].map((x, i) => ({ m: ['!4-fayton-acik', '!4-fayton-kapali', '!4-fayton-acik'][i], x: x - 4.5 + i * 0.4, z: -3 - i * 8, r: 90 })),
    ...dizi(3, (i) => ({ m: '4/gaz-lambasi', x: -60.5, z: 6 - i * 14, r: 90 })), { m: '4/gaz-lambasi', x: -58, z: 24, r: 0 },
  ],
  agac: () => [
    ...[[-60, 47], [-66, 41], [-8, 48], [6, 50], [22, 47], [40, 49], [58, 46], [-46, 50], [78, 48], [96, 44]].map(([x, z], i) => ({ m: ['0/cinar-olgun', '0/servi-olgun'][i % 2], x, z, y: h(x, z), r: i * 57, s: [0.62, 0.85, 0.72, 0.7][i % 4] })),
    ...dizi(34, () => { const x = f.ara(110, 330), z = f.ara(20, 170); return { m: f.sec(['0/cinar-olgun', '0/servi-olgun']), x, z, y: h(x, z), r: f.ara(0, 360), s: f.ara(0.6, 0.95) }; }),
  ],
  aksesuar: {
    bavul: { m: '#sirkeci-peron/bavul-el', kemik: 'elSag', don: [0, 90, 0] }, canta: { m: '#sirkeci-peron/canta-el', kemik: 'elSol', don: [0, 90, 0] }, sandik: { m: '#sirkeci-peron/sandik-sirt', kemik: 'sirt', yer: [0, 0.02, -0.26], don: [-12, 0, 0] }, semsiye: { sekil: 'semsiye', kemik: 'elSag', renk: '#d8cbb0' }, baston: { sekil: 'baston', kemik: 'elSag' }, tepsi: { sekil: 'tepsi', kemik: 'elSag' }, defter: { sekil: 'kitap', kemik: 'elSol' },
  },
  kalabalik: () => [
    { ad: 'inen-1', kim: ['4-pera-ziyaretci', '4-frenk-kadin', '4-gayrimuslim-kadin', '4-efendi', '4-cicek-tasi', '4-rum-erkek'], n: 9, yol: [...inis(Y1 - 8.12, 1.4), [-19.2, 16.2, P], [-28, 14.2, P], [-38, 14.3, P], ...cikis], sira: 1, aralik: 7.6, dongu: 'sar', hiz: 0.92, aksesuar: ['canta', 'bavul'], oran: 0.6, tohum: 3 },
    { ad: 'inen-2', kim: ['4-frenk-kadin', '4-pera-ziyaretci', '4-ermeni-erkek', '4-cicek-tasi'], n: 6, yol: [...inis(YM - 8.32, 1.6), [0.4, 15.6, P], [-9, 13.9, P], [-18, 13.4, P], [-30, 13.6, P], ...cikis], sira: 1, aralik: 14, dongu: 'sar', hiz: 0.88, aksesuar: ['bavul'], oran: 0.5, tohum: 5 },
    { ad: 'hamal-giden', kim: ['4-hamal'], n: 5, yol: [[-24, 18.3, P], [-26.5, 16, P], [-35, 15.4, P], [-46, 14.9, P], ...cikis.slice(1)], sira: 1, aralik: 9.4, dongu: 'sar', hiz: 1.05, aksesuar: ['sandik'], oran: 1, tohum: 8 },
    { ad: 'hamal-denk', kim: ['4-hamal-yuklu'], n: 3, yol: [[-20.4, 18.0, P], [-24, 15.2, P], [-37, 13.9, P], [-47, 13.5, P], ...cikis.slice(1)], sira: 1, aralik: 17, dongu: 'sar', hiz: 0.95, tohum: 4 },
    { ad: 'hamal-gelen', kim: ['4-hamal'], n: 4, yol: [[-56, -17, 0], [-53.2, -4, 0], [-53, 8.6, 0], [-52.9, 9.7, P], [-49, 12.7, P], [-36, 12.9, P], [-27, 15.2, P], [-24.6, 18.0, P]], sira: 1, aralik: 13, dongu: 'sar', hiz: 1.15, tohum: 9 },
    { ad: 'furgonda', kim: ['4-hamal'], yerler: [[-24.2, 20.35, 170, D], [-22.9, 18.7, -30, P], [-25.0, 18.75, 20, P]], yap: 'is' },
    { ad: 'tercuman', kim: ['4-efendi', '4-rum-erkek', '4-ermeni-erkek'], yerler: [[-39.6, 16.0, 60, P], [-38.6, 16.35, 75, P], [-37.0, 15.95, 50, P], [-35.9, 16.4, 85, P], [-40.8, 16.4, 70, P]], yap: 'dur', aksesuar: ['defter'], oran: 0.4 },
    { ad: 'karsilayan', kim: ['4-hanim', '4-efendi', '4-frenk-kadin', '4-pera-ziyaretci', '4-gayrimuslim-kadin'], yerler: [[-16.0, 15.6, 40, P], [-15.1, 16.2, 225, P], [-14.6, 15.2, 285, P], [-20.9, 14.9, 100, P], [-19.9, 15.0, 265, P], [-5.6, 17.4, 60, P], [-4.7, 17.9, 240, P], [6.2, 14.5, 90, P], [7.2, 14.4, 270, P], [6.9, 15.4, 200, P]], yap: 'dur', aksesuar: ['semsiye', 'baston'], oran: 0.25 },
    { ad: 'gumrukcu', kim: ['4-efendi'], yerler: [[-32.4, 10.75, 0, P], [-31.0, 10.7, 10, P]], yap: 'is' }, { ad: 'muayene', kim: ['4-pera-ziyaretci', '4-frenk-kadin', '4-rum-erkek'], yerler: [[-32.3, 12.75, 180, P], [-31.1, 12.9, 190, P], [-30.0, 12.4, 220, P]], yap: 'dur' },
    { ad: 'zaptiye', kim: ['4-zaptiye'], yerler: [[-34.2, 12.4, 45, P], [-43.4, 12.2, 90, P], [-12.8, 10.6, 0, P], [3.4, 12.5, 0, P], [-51.4, 15.4, 80, P]], yap: 'dur' },
    { ad: 'sef', kim: ['4-efendi', '4-rum-erkek'], yerler: [[-42.0, 17.9, 20, P], [-41.0, 18.1, -60, P]], yap: 'dur', aksesuar: ['defter'], oran: 0.6 },
    { ad: 'makinist', kim: ['4-surucu'], yerler: [[LOK + 3.86, 19.98, 200, RAY + 1.31]], yap: 'dur' }, { ad: 'atesci', kim: ['4-hamal'], yerler: [[LOK + 4.4, 21.5, 80, RAY + 1.31]], yap: 'kurek' },
    { ad: 'satici', kim: ['4-simitci', '4-gazete-saticisi', '4-simitci'], yerler: [[-48.6, 13.2, 110, P], [-24.3, 12.2, 30, P], [-9.2, 14.8, 60, P]], yap: 'dur' },
    { ad: 'oturan', kim: ['!4-kisi-oturan'], yerler: [[-39.8, 11.25, 0, P], [-26.3, 10.05, 0, P], [5.2, 12.25, 0, P], [12.3, 10.05, 0, P]], yap: 'dur' },
    { ad: 'dogu', kim: ['4-efendi', '4-hanim', '4-pera-ziyaretci', '4-frenk-kadin', '4-hamal', '4-ermeni-erkek'], n: 14, alan: [16, 12.6, 46, 16.2], yap: 'dur', tohum: 12 },
    { ad: 'inen-3', kim: ['4-efendi', '4-gayrimuslim-kadin', '4-pera-ziyaretci'], n: 5, yol: [...inis(Y2 - 8.12, 1.4), [18.6, 16.0, P], [9, 13.2, P], [-3, 13.6, P], [-18, 14.6, P], [-33, 14.9, P], ...cikis], sira: 1, aralik: 22, dongu: 'sar', hiz: 0.95, aksesuar: ['bavul'], oran: 0.6, tohum: 15 },
    { ad: 'garson', kim: ['4-kahveci'], yerler: [[masa(5) + 1.0, HAT + 0.25, 270, D]], yap: 'dur' }, { ad: 'yemekte', kim: ['!4-kisi-oturan'], yerler: [[masa(2) - 0.5, HAT - 0.95, 90, D], [masa(4) + 0.5, HAT + 0.95, -90, D]], yap: 'dur' },
  ],
  isikler: [...lamba.map((x) => ({ yer: [x, 3.5, 14.4], guc: 70, renk: '#ffc987', r: 0.14 })), ...[2.5, 5.6, 8.7].map((u) => ({ yer: [YM - 7.7 + u, RAY + 2.95, HAT + 0.25], guc: 45, renk: '#ffc27a', r: 0.12 }))],
  hava: [
    { tur: 'halka', yerler: lamba.map((x) => [x, 3.87, 14.4]), boy: 0.75, renk: '#ffc070', parlak: 0.22 }, { tur: 'halka', yerler: [2.5, 5.6, 8.7].flatMap((u) => [-0.2, 0.2].map((e) => [YM - 7.7 + u + e, RAY + 3.22, HAT + 0.25])), boy: 0.4, renk: '#ffb765', parlak: 0.2 },
    { tur: 'duman', ad: 'baca', yerler: [[LOK - 3.18, RAY + 4.0, HAT]], n: 26, boyut: [0.3, 4.2], omur: 8, hiz: 1.7, yogun: 0.34, renk: '#77706a', ruzgar: [0.9, 0, -0.25] },
    { tur: 'duman', ad: 'sizinti', yerler: [[LOK - 3.3, RAY + 0.75, HAT - 1.25], [LOK - 2.4, RAY + 0.55, HAT + 1.2], [LOK + 1.0, RAY + 0.3, HAT - 0.9], [F1 + 5.8, 0.6, HAT], [Y1 - 9.1, 0.6, HAT - 0.3]], n: 11, boyut: [0.12, 1.5], omur: 4, hiz: 0.7, yogun: 0.3, renk: '#eceae6', ruzgar: [0.35, 0, -0.3] },
    { tur: 'duman', ad: 'silindir', yerler: [[LOK - 3.35, 0.7, HAT - 1.35], [LOK - 2.45, 0.7, HAT - 1.35]], n: 30, boyut: [0.3, 3.0], omur: 3.4, hiz: 0.75, yogun: 0.62, renk: '#f4f2ee', ruzgar: [-0.5, 0, -1.15], gizle: true },
    { tur: 'duman', ad: 'silindir', yerler: [[LOK - 3.35, 0.7, HAT + 1.35]], n: 22, boyut: [0.3, 2.6], omur: 3.2, hiz: 0.8, yogun: 0.55, renk: '#f4f2ee', ruzgar: [-0.4, 0, 0.9], gizle: true },
    { tur: 'duman', ad: 'duduk', yerler: [[LOK + 2.42, RAY + 3.2, HAT]], n: 26, boyut: [0.12, 1.5], omur: 1.9, hiz: 2.6, yogun: 0.7, renk: '#f6f4f0', ruzgar: [0.7, 0, -0.2], gizle: true },
    { tur: 'duman', ad: 'ventil', yerler: [[LOK + 1.72, RAY + 3.1, HAT]], n: 18, boyut: [0.1, 1.3], omur: 3.2, hiz: 1.6, yogun: 0.34, renk: '#f2f0ec', ruzgar: [0.7, 0, -0.2] },
    { tur: 'isin', yerler: dizi(6, (k) => [masa(k), RAY + 2.4, HAT + 1.36]), yon: [0.87, -0.2, -0.48], boyut: [1.0, 0.7], uzun: 2.6, renk: '#ffd9a4', parlak: 0.09 },
    { tur: 'kus', yer: [-60, 34, 10], r: 46, n: 14, boy: 0.5 },
  ],
  bilgi: [
    { baslik: 'Yeni gar', metin: 'Gar 3 Kasım 1890’da, 1873’ten beri kullanılan geçici durağın yerine açıldı. Mimarı Prusyalı August Jasmund’du. İçerisi gazla aydınlatılıyor, kışın Avusturya’dan gelen büyük çini sobalarla ısıtılıyordu.', yer: [-22.4, 2.6, 10.2], duzey: 'belgeli', kaynak: [kaynak.gar], menzil: 18 },
    { baslik: 'Mavi değil, tik', metin: 'Wagons-Lits’nin mavi üstüne sarı çizgili vagonları 1922’de çıktı. 1890’da vagonlar cilalı tik ağacı kaplıydı.', yer: [Y1 - 2.5, 2.3, 19.5], duzey: 'belgeli', kaynak: [kaynak.seat], menzil: 16 },
    { baslik: 'Paris’ten 67 buçuk saat', metin: 'Paris’ten İstanbul’a aktarmasız ilk tren 1 Haziran 1889’da kalktı. Üç gece süren yolculuk tarifeye göre saat dörtte Sirkeci’de bitiyordu.', yer: [-41.2, 4.05, 13.4], duzey: 'belgeli', kaynak: [kaynak.oe, kaynak.seat], menzil: 16 },
    { baslik: 'Şark Demiryolları lokomotifi', metin: 'Hattı Şark Demiryolları şirketi işletiyordu. Şirket 1888’den başlayarak Avusturya’dan ve Krauss’tan iki büyük dingilli on altı yolcu lokomotifi aldı. Buradaki lokomotif bu tipe göre çizildi, boyası temsilîdir.', yer: [LOK - 1.5, 1.9, 19.6], duzey: 'tahmin', kaynak: [kaynak.co], menzil: 14 },
    { baslik: 'Yemekli vagon', metin: 'Uzun yolculukta yolcular yemeğini trende yerdi. Vagonun bu dönemden bir iç planını kullanmadık; masa düzeni ve süsleme temsilîdir.', yer: [masa(1), 3.0, HAT + 0.25], duzey: 'temsili', kaynak: [kaynak.oe], menzil: 9 },
  ],
  gez: { baslangic: [-45.5, 14.75, 62, P], alan: [-59, -14, 47, 22.5], adim: 0.25, tavan: 4.4 },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.22 },
  cekim: {
    'orient-express': {
      yol: [{ p: [-57.5, 3.0, 17.4], b: [-38, 2.3, 18.4], a: 44 }, { p: [-51.8, 1.95, 17.9], b: [-34, 2.25, 18.1], a: 46 }, { p: [-49.8, 1.85, 17.6], b: [-32, 2.15, 17.6], a: 46 }, { p: [-46.4, 1.8, 16.2], b: [-28, 1.95, 16.9], a: 46 }], sure: 42, gelis: 6,
      dar: [{ p: [-52.6, 2.1, 17.9], b: [-37, 2.6, 19.4], a: 54 }, { p: [-50.4, 1.95, 17.8], b: [-34, 2.4, 18.9], a: 54 }],
    },
  },
  ses: { makine: 0.35, kalabalik: 0.6, ruzgar: 0.12, at: 0.12, marti: 0.15 },
  belge: {
    ozet: 'Garın cephesi, demir direkli peron saçağı ve hatların yeri dönem fotoğrafından ve bugünkü yapıdan. Trenin saati, güzergâhı ve vagonların tik kaplaması belgeli.', duzey: 'tahmin', kaynaklar: [kaynak.gar, kaynak.oe, kaynak.seat, kaynak.co, kaynak.foto],
    temsili: ['Lokomotifin ayrıntısı ve boyası', 'Vagonların ölçüsü, pencere düzeni ve yemekli vagonun içi', 'Gümrük masası, otel tercümanları, hamallar ve yolcular', 'Levhalar, saat ve gaz lambalarının yeri', 'Hattın güneyindeki evler ve depolar'],
  },
  ozel: 'orient-express',
};
