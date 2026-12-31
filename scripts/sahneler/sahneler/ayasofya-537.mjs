// Yeni Ayasofya, 27 Aralık 537. (0, 0) kubbenin ekseni; kilisenin doğusu +X, batı kapısı −X, −Z kuzey. Atrium x −100…−54, z ±31; batısındaki meydanı güneyde Milion ve Mese kapatır.
// Alay: Mese'den gelir, Milion'un altından kuzeye döner, meydanı geçip atriumun batı kapısından girer, çeşmenin güneyinden dolanıp orta kapıya yürür.
import { rastgele, fbm, yumusak, dizi, serp, cizgiye } from '../ortak.mjs';
const f = rastgele(537), PI = Math.PI, der = (a) => (a * 180) / PI;
const bak = (x, z, hx, hz) => der(Math.atan2(hx - x, hz - z));
/** Avlunun ve kilisenin altı hafif çukur: döşeme modelden gelir. Uzakta Haliç'e ve Marmara'ya iner (temsilî). */
const icte = (x, z) => (x > -98.6 && x < 37 && Math.abs(z) < (x < -54 ? 30.4 : 37)) || (x > -90 && x < 38 && z > 69 && z < 136);
const h = (x, z) => { const r = Math.hypot(x + 60, z - 20); return (icte(x, z) ? -0.14 : 0) - yumusak(-z, 95, 700) * 34 - yumusak(z, 240, 800) * 30 - yumusak(x, 90, 520) * 30 + (fbm(x / 50, z / 50, 3, 5) - 0.5) * 2.2 * yumusak(r, 130, 260); };
const egri = (P, adim = 6) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? c; for (let k = 0; k < adim; k++) { const t = k / adim, g = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); o.push([g(0), g(1)]); } } o.push(P.at(-1)); return o; };
const IZ = egri([[-262, 112], [-190, 112], [-152, 112], [-137, 111.6], [-128.5, 108], [-125.8, 98], [-123.6, 82], [-121.8, 62], [-120.8, 44], [-119.4, 24], [-115.4, 8.6], [-107.6, 1.2], [-99, 0], [-90, 1], [-83, 6.6], [-75, 9.2], [-67.4, 6.6], [-61.4, 1.6], [-54.4, 0], [-49.4, 0]]);
const ALAY = IZ.map(([x, z]) => [x, z, x > -98.6 ? 0.05 : Math.abs(x + 126) < 8 && z > 104 ? 0.12 : Math.abs(z - 112) < 1 && x < -142 ? 0.1 : 0.02]);
const boyda = (hx, hz) => { let s = 0, en = 1e9, o = 0; for (let i = 1; i < IZ.length; i++) { const L = Math.hypot(IZ[i][0] - IZ[i - 1][0], IZ[i][1] - IZ[i - 1][1]), u = Math.hypot(IZ[i][0] - hx, IZ[i][1] - hz); s += L; if (u < en) { en = u; o = s; } } return o; };
const HIZ = 0.62, W = boyda(-120, 34) - HIZ * 7; // araba 7. saniyede (−120, 34)'te
const yolaBak = (x, z) => { let en = 1e9, r = 0; for (const [a, b] of IZ) { const d = Math.hypot(a - x, b - z); if (d < en) { en = d; r = bak(x, z, a, b); } } return r; };

// ---- halk
const KAM = [[-130.8, 41], [-130.2, 37], [-129.4, 33]];
const ENGEL = [[-103.2, 5.2, 1.6], [-103.2, -5.2, 1.6], [-126, 112, 11], [-57.6, 4.6, 1.4], [-57.6, -4.6, 1.4], [-74.5, 0, 5]];
const yogun = (x, z) => {
  const ic = x > -100.9; if (ic && (x < -92.2 || x > -56 || Math.abs(z) > 23.6)) return 0;
  if (!ic && (x < -143 || x > -102.2 || z < -44)) return 0;
  const d = cizgiye(x, z, IZ).d; if (d < 4.6 || KAM.some(([a, b]) => Math.hypot(a - x, b - z) < 3.4) || ENGEL.some(([a, b, r]) => Math.hypot(a - x, b - z) < r)) return 0;
  const kume = yumusak(fbm(x / 7, z / 7, 3, 3), 0.44, 0.58);
  if (ic) return d < 8 ? 0.62 : 0.02 + 0.3 * kume;
  const yakaBati = x < -121 && z > 12 && z < 70; // kameranın önü seyrek, karşı kaldırım sık
  return yakaBati ? (z > 20 && z < 46 && x > -132 ? 0.07 : d < 6.6 ? 0.4 : 0.06 + 0.14 * kume) : d < 7.6 ? 0.97 : d < 11 ? 0.35 + 0.5 * kume : 0.015 + 0.16 * kume;
};
const HALK = serp({ alan: [-143, -44, -56, 101], n: 540, ara: 0.9, tohum: 12, uygun: yogun });
const TIP = {
  alkis: ['2-kadin-orta', '2-zanaatkar-dukkanci', '2-kumas-saticisi', '3-halk-kadin', '2-memur', '3-zanaatkar-dukkanci'],
  dur: ['2-memur', '!2-kisi-paenula', '2-senator-varlikli-kadin', '3-halk-kadin', '2-forum-hatibi', '2-kadin-orta', '2-zanaatkar-dukkanci'],
};
const RENK = ['#ffffff', '#ffe9c4', '#f3d6c8', '#dfe8d4', '#fff0c8', '#ffd2c0', '#dfe2f2', '#ffffff'];
const halk = () => {
  const G = {};
  for (const p of HALK) {
    const d = cizgiye(p.x, p.z, IZ).d, yap = p.u < (d < 9 ? 0.5 : 0.18) ? 'alkis' : p.u > 0.93 && d < 9 ? 'dua' : 'dur', k = Math.floor(p.v * 4), ad = `${yap}${k}`;
    (G[ad] ??= { ad: `halk-${ad}`, kim: TIP[yap === 'dua' ? 'dur' : yap], yap, renk: RENK[k * 2 + (yap === 'dur' ? 1 : 0)], tohum: 70 + k, yerler: [], ...(yap === 'dur' ? { aksesuar: ['mum'], oran: 0.22 } : {}) }).yerler.push([p.x, p.z, yolaBak(p.x, p.z) + (p.a / 360 - 0.5) * 36, p.x > -100 ? 0.05 : 0.02]);
  }
  return Object.values(G);
};
/** Yol boyunca saf tutan muhafızlar */
const saf = () => { const o = []; let s = 0; for (let i = 0; i < IZ.length - 1; i++) { const [a, b] = IZ[i], [c, d] = IZ[i + 1], L = Math.hypot(c - a, d - b); for (; s < L; s += 5.4) for (const q of [-1, 1]) { const x = a + ((c - a) * s) / L - (q * (d - b) * 3.7) / L, z = b + ((d - b) * s) / L + (q * (c - a) * 3.7) / L; if (x < -150 || Math.hypot(x + 126, z - 112) < 12 || (x > -103 && x < -91.6) || x > -58 || (q > 0 && x < -114 && z > 16 && z < 52)) continue; o.push([x, z, der(Math.atan2((q * (d - b)) / L, (-q * (c - a)) / L)), x > -100 ? 0.05 : 0.02]); } s -= L; } return o; };

// ---- çevre
const KONUT = ['insula-01', 'insula-02', 'insula-07', 'insula-04', 'villa-01', 'domus-06', 'kucuk-08', 'kucuk-10'].map((k) => '%2/konut/' + k);
const konut = () => { const g = rastgele(9), o = []; for (let i = -9; i <= 7; i++) for (let j = -9; j <= 9; j++) { const x = i * 36 + g.ara(-4, 4), z = j * 34 + g.ara(-3, 3); if ((x > -172 && x < 150 && z > -92 && z < 290) || Math.abs(z - 112) < 40 || (x < -140 && z > 60 && z < 300) || Math.hypot(x, z) > 330) continue; o.push({ m: g.sec(KONUT), x, z, y: h(x, z) - 0.3, r: g.sec([0, 90, 180, 270]) + g.ara(-3, 3), modul: true, lod: 'uzak' }); } return o; };
const revak = (x, z, r, lod = 'orta') => ({ m: '2/revakli-cadde', x, z, y: 0, r, modul: true, lod });

export default {
  id: 'ayasofya-537', ozel: 'ayasofya-537', ad: 'Yeni Ayasofya', tarih: '27 Aralık 537', odak: [-104, 24], yaricap: 58, yakinMenzil: 130, ortaMenzil: 230,
  gok: { hdr: 'acik', gunes: { az: 204, yuk: 16, guc: 10, renk: '#ffdcaa' }, siddet: 1, sis: { renk: '#c3d0da', uzak: 1900, tavan: 280 }, pozlama: 0.56 },
  zemin: { kare: [-148, -66, 60, 140], adim: 2, uzak: 900, buyume: 1.25, h, kat: ['kare-tas', 'tas-yol', 'kuru-toprak', 'ot'], olcek: [3.4, 3, 3.4, 3.2],
    agirlik: (x, z) => { const n = fbm(x / 12, z / 12, 3, 8), meydan = x > -152 && x < -98 && z > -60 && z < 134 ? 1 : 0, avlu = x > -100 && x < 60 && z > 30 && z < 66 ? 1 : 0, yol = yumusak(6.2 - cizgiye(x, z, IZ).d, 0, 1.5); return [meydan * (1.6 - yol), 1.7 * yol * meydan + 0.4 * avlu * n, 0.05 + (1 - meydan) * (0.7 + avlu), (1 - meydan) * (1 - avlu) * 1.6 * yumusak(n, 0.5, 0.66)]; } },
  yapilar: () => [
    { m: '#ayasofya-537/kilise', x: 0, z: 0, y: 0, r: -90, lod: 'yakin' }, { m: '#ayasofya-537/atrium', x: 0, z: 0, y: 0, r: -90, lod: 'yakin' },
    { m: '2/milion', x: -126, z: 112, y: 0, r: 0, lod: 'yakin' }, { m: '2/augustaion-tetrastoon', x: -47, z: 102, y: 0, r: -90, lod: 'orta' }, { m: '2/senato', x: 26, z: 102, y: 0, r: -90, lod: 'uzak' },
    { m: '2/zeuxippos-hamami', x: -92, z: 186, y: 0, r: 180, lod: 'orta' },
    // Meydanın batısı (Basilika yanı) ve kuzeyi revaklı; Mese batıya uzanır
    ...dizi(6, (i) => revak(-152, 86 - i * 24, 90)), revak(-131, -60, 0), revak(-107, -60, 0),
    ...dizi(5, (i) => [{ m: '2/kaldirim-sokak', x: -154 - i * 24, z: 112, y: 0.02, modul: true, lod: 'orta' }, revak(-166 - i * 24, 105, 0), revak(-154 - i * 24, 119, 180)]),
    // Yapımdan kalanlar: güney yanda iskele, vinç, taş istifleri
    { m: '2/santiye-iskele', x: -46.6, z: 32.5, y: 0, r: 0, lod: 'orta' }, { m: '!2-iskele-santiye', x: -36.4, z: 42.1, y: 0, r: 0 }, { m: '2/santiye-vinc', x: -66, z: 46, y: 0, r: 60, lod: 'orta' }, { m: '#surlar-447/tas-istif-a', x: -83, z: 38, r: 4 }, { m: '#surlar-447/tas-istif-b', x: -79, z: 42.4, r: 82 },
    { m: '#surlar-447/tas-istif-b', x: -97.4, z: 37.6, r: 8 }, { m: '#surlar-447/tas-istif-a', x: -93, z: 36.4, r: -12 }, { m: '#surlar-447/kereste', x: -88.4, z: 50, r: 70 },
    ...konut(),
  ],
  esya: () => [
    ...[-14.8, -7.3, 7.3, 14.8, -21.8, 21.8].map((z) => ({ m: '#toren-arabasi/ortu', x: -100.14, z, y: 5.7, r: -90, s: 1.15 })),
    { m: '#toren-arabasi/feston', x: -100.5, z: 0, y: 6.75, r: -90, s: 1.2 }, ...[-11, 11].map((z) => ({ m: '#toren-arabasi/feston', x: -100.12, z, y: 5.3, r: -90, s: 0.8 })), { m: '#toren-arabasi/feston', x: -54.7, z: 0, y: 7.7, r: -90, s: 1.1 },
    ...[[-103.2, 5.2], [-103.2, -5.2], [-57.6, 4.6], [-57.6, -4.6]].map(([x, z]) => ({ m: '0/mangal-roma', x, z })),
    ...dizi(46, (i) => { const [x, z] = IZ[Math.floor(24 + (i / 46) * (IZ.length - 34))]; return { m: '#toren-arabasi/cicek', x: x + f.ara(-2.4, 2.4), z: z + f.ara(-2.4, 2.4), y: x > -99 ? 0.05 : 0.02, r: f() * 360 }; }),
  ],
  agac: () => [
    ...[[-20, 60, 1], [6, 52, 0.9], [20, 62, 1.1], [44, 56, 1], [-110, -52.5, 0.8], [-138, -53, 0.8]].map(([x, z, s]) => ({ m: '0/servi-olgun', x, z, r: f() * 360, s, dy: -0.1, lod: 'orta' })),
    ...serp({ alan: [-330, -330, 330, 330], n: 130, ara: 9, tohum: 4, uygun: (x, z) => ((x > -160 && x < 62 && z > -72 && z < 240) || Math.abs(z - 112) < 24 ? 0 : 0.3) }).map((p) => ({ m: f.sec(['0/servi-olgun', '0/defne-agaccigi', '0/fistik-cami-olgun']), x: p.x, z: p.z, r: p.a, s: 0.75 + p.u * 0.4, dy: -0.2, lod: 'uzak' })),
  ],
  hareketli: [{ m: '#ayasofya-537/araba', ad: 'araba', x: 0, z: 0, y: 0, yol: ALAY, hiz: HIZ, dongu: 'sar', bas: W }],
  aksesuar: {
    mum: { sekil: 'mum', kemik: 'elSag' }, mizrak: { sekil: 'mizrak', kemik: 'elSag' }, kalkan: { sekil: 'kalkan', kemik: 'elSol', renk: '#6a221e' }, tac: { sekil: 'tac', kemik: 'bas' }, hac: { sekil: 'hac', kemik: 'elSag', renk: '#d9a945' },
    sancak: { m: '#toren-arabasi/sancak', kemik: 'elSag' },
  },
  kalabalik: () => {
    const alay = (ad, kim, n, sira, ileri, o = {}) => ({ ad, kim, n, sira, yol: ALAY, bas: W + ileri, hiz: HIZ, dongu: 'sar', yay: 1.2, aralik: 1.7, ...o });
    return [
      // (bas: arkadaki sıra; öbürleri önünde dizilir) Alay, önden arkaya: haç, mumlu koro, rahipler, atlar ve patriğin arabası, imparator, senatörler, muhafızlar, halk
      alay('hacli', '2-din-adami', 3, 3, 82, { yay: 1.1, aksesuar: ['hac'] }),
      alay('koro', ['2-din-adami', '!2-kisi-tunika'], 32, 2, 48, { aralik: 2.1, yay: 1.3, aksesuar: ['mum'], oran: 0.8, tohum: 31 }),
      alay('kesisler', '3-kesis-rahibe', 9, 3, 43.4, { aralik: 1.8, yay: 1.3, tohum: 33 }),
      alay('mumlular', ['3-mum-tasiyan', '!2-kisi-tunika', '2-din-adami'], 15, 3, 34, { aralik: 1.9, yay: 1.35, aksesuar: ['mum'], oran: 0.8, tohum: 32 }),
      alay('rahipler', '3-papaz', 12, 3, 21.6, { aralik: 2.6, yay: 1.3, aksesuar: ['mum'], oran: 0.6, renk: '#fff2da' }),
      alay('sancaklar', '2-asker-muhafiz', 4, 2, 14.6, { aralik: 2.0, yay: 1.5, aksesuar: ['sancak'] }),
      alay('atlar', '0-at-kir', 4, 2, 3.4, { yay: 0.62, aralik: 2.8, renk: '#ffffff' }),
      alay('seyis', '2-zanaatkar-dukkanci', 2, 2, 6.9, { yay: 1.75, tohum: 5 }),
      alay('yan-muhafiz', '2-candidatus', 6, 2, -2.4, { aralik: 2.4, yay: 2.5, aksesuar: ['mizrak'] }),
      { ...alay('imparator', '2-memur', 1, 1, -5.4), yay: 0.01, aksesuar: ['tac'], renk: '#b04a90', olcek: 1.08 },
      alay('candidati', '2-candidatus', 4, 2, -9, { aralik: 1.9, yay: 2.0, aksesuar: ['kalkan', 'mizrak'] }),
      alay('senatorler', ['2-forum-hatibi', '2-memur'], 12, 3, -20.6, { aralik: 1.8, yay: 1.35, tohum: 41 }),
      alay('muhafizlar', '2-asker-muhafiz', 12, 4, -26.6, { aralik: 1.8, yay: 1.35, aksesuar: ['mizrak'] }),
      alay('halk-alay', ['2-kadin-orta', '2-zanaatkar-dukkanci', '3-halk-kadin', '3-zanaatkar-dukkanci', '2-kumas-saticisi', '3-mum-tasiyan', '!2-kisi-paenula'], 36, 4, -43, { aralik: 1.7, yay: 1.25, aksesuar: ['mum'], oran: 0.6 }),
      { ad: 'saf', kim: ['2-muhafiz-nobet', '2-asker-muhafiz'], yerler: saf(), yap: 'dur', aksesuar: ['mizrak'], oran: 0.8 },
      ...halk(),
      // Orta kapının iki yanında karşılayan ruhban
      { ad: 'kapi-ruhban', kim: ['3-papaz', '2-din-adami'], yerler: [...dizi(4, (i) => [-56 - i * 0.9, 3 + i * 0.35, -120, 0.05]), ...dizi(4, (i) => [-56 - i * 0.9, -3 - i * 0.35, -60, 0.05])], yap: 'dur', aksesuar: ['mum'], oran: 0.6 },
      // Güney avluda yapım bitmedi: ustalar, taşçılar, harç taşıyanlar
      { ad: 'tasci', kim: ['2-yontucu'], yerler: [[-94.6, 40.4, 150], [-86, 45, 40], [-73, 40, 220]], yap: 'dur' },
      { ad: 'usta', kim: ['2-insaat-iscisi', '2-harc-tasiyan'], yerler: [[-90, 40, 100], [-79, 46, 200], [-62, 40.4, 20], [-57, 38, -20], [-96, 43, -40], [-69.6, 43.4, 60], [-62.6, 48.6, 200], [-84.6, 40.6, 0]], yap: 'is' },
      { ad: 'tasiyan', kim: ['2-harc-tasiyan', '2-insaat-iscisi'], n: 7, yol: [[-98, 58], [-84, 55], [-70, 52], [-52, 44], [-46, 37]], yay: 1, dongu: 'gitgel', hiz: 1.05, tohum: 14 },
      // Revaklardan bakanlar, Mese'de kalanlar, geç kalanlar
      { ad: 'revak-bati', kim: TIP.dur, yerler: dizi(26, (i) => [-150 + f.ara(-1.6, 1.4), 80 - i * 4.6 + f.ara(-1, 1), 90 + f.ara(-25, 25), 0.35]), yap: 'dur', tohum: 8 },
      { ad: 'mese', kim: [...TIP.dur, ...TIP.alkis], yerler: dizi(30, (i) => { const q = i % 2 ? 1 : -1; return [-140 - i * 2, 112 + q * (4.8 + f.ara(0, 1)), (q > 0 ? 180 : 0) + f.ara(-25, 25), 0.06]; }), yap: 'dur', tohum: 9 },
      { ad: 'gec-kalan', kim: TIP.alkis, n: 16, yol: egri([[-114, 100], [-108, 74], [-106.5, 50], [-106, 30], [-106.4, 14]]), yay: 2, dongu: 'gitgel', hiz: 1.2, tohum: 93 },
      { ad: 'atrium-revak', kim: TIP.dur, n: 14, yol: [[-58, 28], [-94, 28], [-96.6, 20], [-96.6, 6]].map(([x, z]) => [x, z, 0.05]), yay: 1.2, dongu: 'gitgel', hiz: 0.8, tohum: 94 },
    ];
  },
  hava: [
    { tur: 'duman', yerler: [[-103.2, 1.0, 5.2], [-103.2, 1.0, -5.2], [-57.6, 1.0, 4.6], [-57.6, 1.0, -4.6]], n: 14, boyut: [0.12, 1.7], omur: 8, hiz: 0.8, yogun: 0.32, renk: '#ece8e0', koz: 0.35 },
    { tur: 'kus', yer: [-18, 52, 0], r: 38, n: 24, boy: 0.34 },
  ],
  bilgi: [
    { baslik: 'İlk kubbe', metin: 'Gördüğünüz kubbe bugünkü değil. İlki yaklaşık altı metre daha alçak ve daha basıktı; onu taşıyan pandantiflerin eğrisini sürdürüyordu. 557 depreminde çatladı, 558’de çöktü. Bugünkü daha dik kubbe 562’deki ikinci açılışa yetişti.', yer: [-88, 3.2, 14], duzey: 'tahmin', kaynak: [{ ad: 'The Byzantine Legacy, Hagia Sophia', url: 'https://www.thebyzantinelegacy.com/hagia-sophia' }, { ad: 'Columbia Üniversitesi, The Collapse of Hagia Sophia’s First Dome (Agathias ve Malalas’tan)', url: 'https://projects.mcah.columbia.edu/medieval-architecture/htm/or/ma_or_gloss_collapse.htm' }], menzil: 24 },
    { baslik: 'Arabadaki patrik, yürüyen imparator', metin: 'Tarihçi Theophanes’e göre açılış alayı Azize Anastasia Kilisesi’nden yola çıktı. Patrik Menas imparatorun arabasında oturuyor, Justinianus halkla birlikte yürüyordu. Alayın sırası, giysiler ve arabanın biçimi temsilîdir.', yer: [-116.5, 2.6, 40], duzey: 'tahmin', kaynak: [{ ad: 'Theophanes, Kronik, dünya yılı 6030 (537/538)' }], menzil: 22 },
    { baslik: 'Sütunlu avlu', metin: 'Kilisenin batısındaki avlunun, yani atriumun üç yanı revaklıydı; ikişer sütunun arasına bir ayak giriyordu. Son sütunları ve ayakları 1870’lerde kaldırıldı.', yer: [-90.6, 2.6, -15], duzey: 'belgeli', kaynak: [{ ad: 'The Byzantine Legacy, Hagia Sophia', url: 'https://www.thebyzantinelegacy.com/hagia-sophia' }], menzil: 22 },
    { baslik: 'Avludaki çeşme', metin: 'Saray görevlisi şair Paulos Silentiarios, 563’te okuduğu şiirde avlunun ortasında damarlı Iasos mermerinden, geniş ve ortasından su fışkıran bir çeşme anlatır. Çanağın biçimi temsilîdir.', yer: [-74.5, 3.9, -5.2], duzey: 'tahmin', kaynak: [{ ad: 'Paulos Silentiarios, Ayasofya’nın Tasviri' }], menzil: 20 },
    { baslik: 'Mermer kaplı duvarlar', metin: 'Bugün sıvalı ve boyalı görünen dış duvarlar, Marmara Adası’nın ak mermeriyle kaplıydı. Kaplamanın nereye kadar çıktığı kesin bilinmiyor; sahnede batı cephesi ile alt kat mermer, üstü tuğladır. Batıdaki uçan payandalar daha sonra eklendi, bu yüzden burada yoktur.', yer: [-60, 3.4, -17], duzey: 'tahmin', kaynak: [{ ad: 'The Byzantine Legacy, Hagia Sophia', url: 'https://www.thebyzantinelegacy.com/hagia-sophia' }], menzil: 22 },
    { baslik: 'Milion', metin: 'İmparatorluk yollarının uzaklığı bu anıttan ölçülürdü; şehrin ana caddesi Mese burada başlardı. Ayasofya’nın yanındaki Augustaion meydanında ünlü atlı Justinianus sütunu henüz yok, o 543’te dikilecek. Anıtın ve meydanların arası, sahnede olduğundan biraz kısadır.', yer: [-117, 3, 98], duzey: 'belgeli', kaynak: [{ ad: 'P. Magdalino, “Byzantine Constantinople: Topography and Settlement”, İstanbul Tarihi (İBB)', url: 'https://istanbultarihi.ist/389-byzantine-constantinople-topography-and-settlement' }], menzil: 30 },
  ],
  gez: { baslangic: [-133, 40, 112], alan: [-146, -46, -54, 104], adim: 0.36 },
  pisir: { boy: 2048, ornek: 12, zeminYogun: 0.55 },
  cekim: {
    ayasofya: { yol: [{ p: [-150, 48, 150], b: [-40, 12, 10], a: 40 }, { p: [-130.8, 2.6, 41], b: [-66, 11.8, 12.5], a: 43 }, { p: [-129.4, 2.35, 33], b: [-66, 12, 6], a: 43 }], sure: 44, gelis: 7, dar: [{ p: [-150, 48, 150], b: [-40, 14, 10], a: 52 }, { p: [-131.6, 2.6, 42], b: [-66, 13, 12], a: 56 }, { p: [-129.8, 2.4, 34], b: [-66, 13, 6], a: 56 }] },
  },
  ses: { kalabalik: 0.5, tezahurat: 0.25, ilahi: 0.5, at: 0.15, can: 0, kus: 0.15, ruzgar: 0.2 },
  belge: {
    ozet: 'Ayasofya’nın ilk açılış günü. Yapı, bugünkü gövdenin ölçüsünden sonradan eklenenler çıkarılarak ve kubbe alçaltılarak kuruldu. Alayı kısaca Theophanes anlatır; meydandaki kalabalık ve yürüyüş düzeni temsilîdir.', duzey: 'tahmin',
    kaynaklar: [{ ad: 'The Byzantine Legacy, Hagia Sophia', url: 'https://www.thebyzantinelegacy.com/hagia-sophia' }, { ad: 'The Metropolitan Museum of Art, Hagia Sophia, 532–37', url: 'https://www.metmuseum.org/essays/hagia-sophia-532-37' }, { ad: 'Theophanes, Kronik, dünya yılı 6030' }, { ad: 'Paulos Silentiarios, Ayasofya’nın Tasviri' }, { ad: 'Prokopios, Yapılar 1.1', url: 'https://sourcebooks.web.fordham.edu/source/procop-deaed1.asp' }],
    temsili: ['Alayın sırası, meydandaki yolu ve patriğin arabasının biçimi', 'İlk kubbenin tam eğrisi ve yüksekliği', 'Mermer kaplamanın üst sınırı', 'Atriumun ölçüsü, kapıları ve çeşmenin biçimi', 'Batıdaki meydanın genişliği ve revakları; Milion’un, Augustaion’un ve hamamın uzaklığı', 'Süslemeler, saçılan çiçekler ve yapım iskelesi', 'Işığın saati: güney ve batı yüzler birbirinden ayrılsın diye alçak kış güneşi seçildi', 'Bazı giysiler (rahiplerin sırmalı cüppesi geç dönem örneğinden uyarlandı)'],
  },
};
