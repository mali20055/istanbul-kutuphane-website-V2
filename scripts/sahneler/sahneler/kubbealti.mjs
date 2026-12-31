// Kubbealtı'nda divan, 16. yüzyıl ortası. X doğu, −Z kuzey (Adalet Kulesi). Divan odası (0, 0) ortalı 9,2 m; doğuda kâtipler odası (10,1; 0); güneyde revak ve ikinci avlu.
import { dizi, rastgele } from '../ortak.mjs';
import { KISI } from '../modeller/kubbealti/figur.mjs';
const K = '#kubbealti/', f = rastgele(1550), d2 = Math.PI / 180, X2 = 10.1, SED = 0.47, SEKI = 0.46;
const AZ = 168, YUK = 18, GUN = [-Math.sin(AZ * d2) * Math.cos(YUK * d2), -Math.sin(YUK * d2), Math.cos(AZ * d2) * Math.cos(YUK * d2)];
let no = 0; const g = (kim, yerler, yap = 'dur', o = {}) => ({ ad: `d${no}`, kim: [].concat(kim).map((k) => (/^[\d!]/.test(k) ? k : KISI(k))), yerler, yap, tohum: 300 + 7 * no++, ...o });
const bak = (x, z, a, b) => (Math.atan2(a - x, b - z) * 180) / Math.PI, KOYLU = [1.0, -0.75], SAD = [0, -3.92], MUC = { aksesuar: ['mucevveze'] };
const uye = (kim, x, z, r, yap = 'dur', o = {}) => g(kim, [[x, z, r ?? bak(x, z, ...KOYLU), o.y ?? SED]], yap, o);
const KAT = [[9.0, -3.35], [9.0, -2.05], [9.0, -0.75], [9.0, 0.5], [11.5, -2.7], [11.5, -1.4], [11.5, -0.1]];
export default {
  id: 'kubbealti', ad: 'Kubbealtı’nda divan', tarih: '16. yüzyıl ortası', odak: [1.5, 0], yaricap: 9, yakinMenzil: 40, ortaMenzil: 70,
  gok: { hdr: 'gunduz', gunes: { az: AZ, yuk: YUK, guc: 18, renk: '#ffdfae' }, siddet: 1.2, pozlama: 1.15, ic: true, titresim: 0, sis: { renk: '#8b8578', uzak: 320 } },
  zemin: null,
  yapilar: () => [
    ...['divan', 'katip', 'mobilya', 'dis'].map((m) => ({ m: K + m, x: 0, z: 0, y: 0, lod: 'yakin', modul: false })),
    { m: K + 'avlu', x: 0, z: 130, y: 0, lod: 'yakin', modul: false },
    { m: K + 'hali', x: 0, z: 0, y: 0, gecilir: true, lod: 'yakin', modul: false },
    { m: '4/topkapi-mutfaklar', x: 14, z: 98, y: -0.4, r: 180, lod: 'orta', modul: false },
  ],
  agac: () => [[-13, 24], [-22, 40], [31, 19], [46, 42], [-9, 58], [33, 28], [-36, 62], [46, 66], [-30, 74], [-24, 82], [-52, 30], [58, 38]].map(([x, z], i) => ({ m: i % 3 === 2 ? '0/cinar-genc' : '0/servi-olgun', x, z, y: -0.4, s: 0.72 + f() * 0.3, r: f() * 360 })),
  esya: () => [
    ...KAT.map(([x, z]) => ({ m: K + 'yazi', x: x - 0.66, y: 0.4, z, r: 90 })),
    { m: K + 'yigin', x: 7.3, y: 0.4, z: -2.7, r: 70 }, { m: K + 'yigin', x: 12.9, y: 0.4, z: -3.4, r: -60 }, { m: K + 'yigin', x: 10.2, y: 0.4, z: -3.9, r: 5 }, { m: K + 'yigin', x: 13.1, y: 0.4, z: 0.4, r: -100 }, { m: K + 'yigin', x: -3.95, y: 0.47, z: -0.95, r: 80 }, { m: K + 'yigin', x: 3.98, y: 0.47, z: 0.95, r: -86 },
    { m: K + 'avize', x: 0, y: 11.05, z: 0, r: 12 }, { m: K + 'avize', x: X2, y: 11.05, z: 0, r: 0 },
    ...[[-2.75, 1.05, -4.74, 0], [2.75, 1.05, -4.74, 0], [-4.75, 1.05, -2.2, 90], [-4.75, 1.05, 2.2, 90]].map(([x, y, z, r]) => ({ m: K + 'lale', x, y, z, r })),
  ],
  aksesuar: {
    mucevveze: { m: K + 'kavuk', kemik: 'bas', yer: [0, -0.132, 0.008], olcek: 1.4 }, bork: { m: '#karadan-gemiler/bork', kemik: 'bas', yer: [0, -0.02, 0] }, sarik: { m: '#senlik-1582/sarik', kemik: 'bas', yer: [0, -0.075, 0] },
    asa: { m: K + 'asa', kemik: 'elSag' }, arzuhal: { m: K + 'arzuhal', kemik: 'elSag', yer: [0.02, 0.05, 0.05], don: [-35, 0, 0] }, defter: { m: K + 'defter-el', kemik: 'elSag', yer: [0.16, 0.0, 0.05] }, mizrak: { sekil: 'mizrak', kemik: 'elSag' },
  },
  kalabalik: () => [
    // Kuzey sediri: sadrazam kafesli pencerenin altında; sağında vezirler, solunda kazaskerler
    uye('sadrazam', ...SAD, null, 'is', { ...MUC, y: 0.55 }), uye('vezir-1', -1.42, -3.95, 14, 'dur', MUC), uye('vezir-2', -2.45, -3.93, 24, 'is', MUC), uye('vezir-3', -3.5, -3.7, 42, 'dur', MUC),
    uye('kazasker-1', 1.45, -3.95, -12), uye('kazasker-2', 2.6, -3.92, -20),
    // Batıda nişancı, doğuda defterdarlar
    uye('nisanci', -3.96, -2.0, 86, 'is'), uye('defterdar-1', 3.97, -2.5, -84), uye('defterdar-2', 3.97, -1.3, -80, 'is'), uye('defterdar-3', 3.97, -0.15, -84),
    // Davacı köylü, yanındakiler ve çavuşlar
    g('koylu', [[...KOYLU, bak(...KOYLU, ...SAD)]], 'dur', { aksesuar: ['arzuhal'] }), g('koylu-3', [[2.3, -0.1, 205]]), g('4-musluman-kadin-ferace', [[1.05, 0.62, 184]]), g('koylu-2', [[2.75, 1.0, 218]], 'dur', { renk: '#cbbfa8' }),
    g('cavusbasi', [[2.55, -1.75, -52]], 'dur', { aksesuar: ['asa'] }), g('kethuda', [[1.35, 3.75, 190]], 'dur', { aksesuar: ['asa'] }), g('cavus', [[-1.75, 4.05, 170]], 'dur'),
    { ad: 'evrak', kim: [KISI('katip-ayak')], n: 1, yol: [[13.2, 2.2], [9.6, 2.5], [6.4, 3.0], [4.4, 3.05], [3.0, 2.95], [2.1, 2.6]], yay: 0, dongu: 'gitgel', hiz: 0.8, aksesuar: ['defter'], tohum: 11 },
    // Kâtipler
    ...KAT.map(([x, z], i) => g(['katip-1', 'katip-2', 'katip-3', 'katip-4', 'katip-3', 'katip-1', 'katip-2'][i], [[x, z, -90, SEKI]], i % 3 === 2 ? 'dur' : 'is')),
    g('katip-ayak', [[7.55, -3.75, 172, 0.4]], 'is', { aksesuar: ['defter'] }), g('cavus', [[12.95, -1.9, -96, 0.4]], 'is', { renk: '#b9c4d6' }),
    // Kafesin arkasındaki padişah
    g('sultan', [[0.12, -5.42, 0, 2.98]], 'dur'),
    // Revak ve avlu: kapıcılar, sıra bekleyenler, sessiz duran yeniçeriler
    g('kethuda', [[-1.45, 6.1, 14]], 'dur', { renk: '#e6c8b0', aksesuar: ['asa'] }), g('cavus', [[1.5, 6.15, -10]], 'dur', { renk: '#d2bcb0', aksesuar: ['asa'] }),
    g('koylu-2', [[4.2, 7.1, 200]], 'dur', { renk: '#c8b08a' }), g('4-musluman-kadin-ferace', [[5.1, 7.4, 240]], 'dur', { renk: '#b9c0c8' }), g('koylu-3', [[4.6, 8.2, 185]]), g('katip-2', [[6.0, 8.1, 230]], 'dur', { renk: '#cdbb98' }), g(['3-halk-kadin', 'koylu-3', '4-musluman-kadin-ferace'], [[-3.9, 7.2, 120], [-3.2, 7.9, 160], [-4.6, 8.1, 100]], 'is', { renk: '#d8cdb8' }),
    { ad: 'revak', kim: [KISI('cavus'), KISI('katip-ayak'), KISI('cavusbasi')], n: 4, yol: [[-5.6, 8.6], [2, 8.75], [10, 8.6], [14.6, 8.7]], yay: 0.15, dongu: 'gitgel', hiz: 0.9, tohum: 21 },
    { ad: 'yeniceri', kim: ['3-galata-tuccari', KISI('cavus')], yerler: dizi(42, (i) => [-17.5 + (i % 14) * 1.3 + (i % 14 > 6 ? 15 : 0), 31 + Math.floor(i / 14) * 1.6, 180 + f.ara(-4, 4), -0.33]), yap: 'dur', renk: '#ffe4dc', aksesuar: ['bork'], tohum: 31 },
    { ad: 'avlu', kim: ['3-galata-tuccari', '4-softa', '4-musluman-kadin-ferace'], n: 8, yol: [[-28, 13, -0.33], [-6, 12.4, -0.33], [16, 12.8, -0.33], [40, 13, -0.33]], yay: 0.8, dongu: 'sar', hiz: 1, tohum: 32, aksesuar: ['sarik'], oran: 0.5 },
  ],
  isikler: [
    ...[[-2.9, 1.9, 4.25], [2.9, 1.9, 4.25], [0, 2.0, 4.4]].map((yer) => ({ yer, guc: 48, renk: '#f4eedf', r: 0.6 })), ...[[X2 - 2.3, 1.9, 4.25], [X2 + 2.3, 1.9, 4.25]].map((yer) => ({ yer, guc: 56, renk: '#f4eedf', r: 0.6 })),
    ...[[-2.4, 5.6, 1.8], [2.4, 5.6, 1.8], [-2.2, 5.6, -2.0], [2.2, 5.6, -2.0], [0, 8.6, 0]].map((yer) => ({ yer, guc: 74, renk: '#ffe9cb', r: 0.9 })),
    ...[[X2 - 2.0, 5.2, 1.4], [X2 + 2.0, 5.2, -1.2], [X2, 8.4, 0]].map((yer) => ({ yer, guc: 125, renk: '#ffe4c0', r: 0.9 })),
    { yer: [-0.55, 4.5, -5.3], guc: 9, renk: '#ffc58a', r: 0.15 }, ...[[-3, 4.6, 7.4], [4, 4.6, 7.4], [11, 4.6, 7.4]].map((yer) => ({ yer, guc: 12, renk: '#fff2dc', r: 0.8 })),
  ],
  hava: [
    { tur: 'isin', yerler: [[-2.9, 1.8, 5.0], [0, 1.9, 5.0], [2.9, 1.8, 5.0], [X2 - 2.3, 1.8, 5.0], [X2 + 2.3, 1.8, 5.0]], yon: GUN, boyut: [1.5, 1.3], uzun: 4.6, renk: '#ffe9c4', parlak: 0.05 },
    { tur: 'isin', yerler: [[-2.2, 6.2, 4.5], [0, 6.7, 4.5], [2.2, 6.2, 4.5]], yon: GUN, boyut: [0.8, 0.8], uzun: 8.5, renk: '#ffe2b2', parlak: 0.09 },
    { tur: 'toz', kutu: [-4, 0.5, -4, 14, 6, 4.4], n: 420, boy: 0.006, renk: '#ffe8c4' },
    { tur: 'kus', yer: [0, 26, 50], r: 26, n: 9, boy: 0.5 },
  ],
  bilgi: [
    { baslik: 'Kafesli pencere', yer: [0, 3.0, -4.35], menzil: 13, duzey: 'belgeli', metin: 'Pencere, divanhanenin arkasındaki Adalet Kulesi’ne açılır. Padişah toplantıyı buradan, içeridekilere görünmeden izleyebilirdi. Pencereden ilk söz eden, sonradan nişancı olan Celâlzade Mustafa Çelebi’dir; Kanuni’nin 1527’deki bir yargılamayı buradan izlediğini anlatır.', kaynak: [{ ad: 'Gülru Necipoğlu, Architecture, Ceremonial, and Power: The Topkapı Palace (1991)' }, { ad: 'Sinan Genim, “Adalet Buradan Dağıtılıyor...”', url: 'https://www.sinangenim.com/tr/medya/kose-yazilari/adalet-buradan-dagitiliyor-420/' }, { ad: 'Zeynep Tarım, “Osmanlı Devleti’nin yönetim merkezi olarak Topkapı Sarayı”, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/osmanli-devletinin-yonetim-merkezi-olarak-topkapi-sarayi-74.pdf' }] },
    { baslik: 'Kim karar verir', yer: [-1.4, 1.75, -3.3], menzil: 11, duzey: 'belgeli', metin: 'Divanın asıl üyeleri sadrazam, vezirler, Rumeli ve Anadolu kazaskerleri, defterdarlar ve nişancıydı. Şer’î davalar ile kadı tayinleri kazaskerlere, para işleri defterdarlara giderdi; fermanlara tuğrayı nişancı çekerdi.', kaynak: [{ ad: 'Zeynep Tarım, “Osmanlı Devleti’nin yönetim merkezi olarak Topkapı Sarayı”, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/osmanli-devletinin-yonetim-merkezi-olarak-topkapi-sarayi-74.pdf' }, { ad: 'M. Âkif Aydın, “Divan-ı Hümayun”, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/435-divan-i-humayun' }] },
    { baslik: 'Arzuhal', yer: [0.9, 1.95, 0.5], menzil: 11, duzey: 'belgeli', metin: 'Davası olan dilekçeyle, kendisi gelerek ya da vekil yollayarak divana başvurabilirdi. Kadı kararından şikâyeti olanlar da buraya gelirdi; hukuka aykırı bulunan karar, yeniden görülmek üzere çoğu kez aynı mahkemeye, bazen de başka birine gönderilirdi.', kaynak: [{ ad: 'M. Âkif Aydın, “Divan-ı Hümayun”, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/435-divan-i-humayun' }] },
    { baslik: 'Kâtipler odası', yer: [5.05, 2.0, 2.4], menzil: 12, duzey: 'belgeli', metin: 'Yapı yan yana üç kubbeli odadan oluşur: divan odası, kâtiplerin çalıştığı oda ve defterlerin saklandığı defterhane. Görüşmelerin tutanağı tutulmaz, varılan kararlar yazılırdı.', kaynak: [{ ad: 'Mehmet Ali Ünal, “Divân-ı Hümâyun”, TÜBİTAK Ansiklopedisi', url: 'https://kureansiklopedi.com/tr/detay/divan-i-humayun-3' }, { ad: 'Buket Çelik, “Divan-ı Hümayun’a Şikayet İletme Yöntemleri”, Stratejik ve Sosyal Araştırmalar Dergisi 8/1 (2024)', url: 'https://doi.org/10.30692/sisad.1418854' }] },
    { baslik: 'Sırasını bekleyenler', yer: [3.2, 1.9, 7.3], menzil: 13, duzey: 'belgeli', metin: 'Halk birinci avluda bekler, davası görülecek olan şahitleriyle ikinci avluya alınırdı. Kadın, erkek, Müslüman, gayrimüslim, bu yolla saraya girebiliyordu. Divan günü bekleyenlere de mutfaktan yemek çıkardı.', kaynak: [{ ad: 'Zeynep Tarım, “Osmanlı Devleti’nin yönetim merkezi olarak Topkapı Sarayı”, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/osmanli-devletinin-yonetim-merkezi-olarak-topkapi-sarayi-74.pdf' }] },
  ],
  gez: { baslangic: [-1.3, 3.0, 168, 0], alan: [-3.4, -3.2, 14.6, 9.7], adim: 0.2, tavan: 2.7, yasak: [[[8.0, -3.0], [12.1, -3.0], [12.1, 1.0], [8.0, 1.0]], [[3.3, -4.6], [4.6, -4.6], [4.6, 1.5], [3.3, 1.5]]] },
  pisir: { boy: 3072, ornek: 14 },
  cekim: {
    kubbealti: { yol: [{ p: [-1.7, 2.7, 3.9], b: [1.0, 2.2, -2.6], a: 54 }, { p: [-3.15, 1.75, 2.75], b: [0.9, 1.55, -2.4], a: 50 }, { p: [-2.7, 1.62, 1.95], b: [1.2, 1.6, -2.6], a: 49 }], sure: 40,
      dar: [{ p: [-1.6, 2.4, 4.0], b: [0.2, 2.2, -3.0], a: 66 }, { p: [-1.9, 1.75, 3.4], b: [0.25, 1.75, -3.0], a: 62 }] },
  },
  ses: { kalabalik: 0.22, yanki: 0.35, kus: 0.15 },
  belge: {
    ozet: 'Divanın üyeleri, işleyişi, kafesli pencere, yan yana odalar ve şikâyete gelen halk kaynaklara dayanır. Yapı bugün ayakta. 1792 ve 1819’da rokoko süslemeyle yenilendi; divan odasındaki rokoko katman ise 1940’larda söküldü, bugünkü görünüşü o restorasyondan kalma. Bu sahnedeki çini, kalem işi ve renkli pencereler 16. yüzyıl yapılarına bakılarak kuruldu.',
    duzey: 'tahmin',
    kaynaklar: [{ ad: 'Gülru Necipoğlu, Architecture, Ceremonial, and Power: The Topkapı Palace in the Fifteenth and Sixteenth Centuries (1991)' }, { ad: 'M. Âkif Aydın, “Divan-ı Hümayun”, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/435-divan-i-humayun' }, { ad: 'Zeynep Tarım, “Osmanlı Devleti’nin yönetim merkezi olarak Topkapı Sarayı”, Büyük İstanbul Tarihi', url: 'https://istanbultarihi.ist/assets/uploads/pdf/osmanli-devletinin-yonetim-merkezi-olarak-topkapi-sarayi-74.pdf' }, { ad: 'Burcu Selcen Coşkun, “Scraping the layers: Tahsin Öz and his stylistic restorations in Topkapı Palace Museum”, İTÜ A|Z 15/3 (2018)', url: 'https://doi.org/10.5505/itujfa.2018.41033' }, { ad: 'Topkapı Palace (1792 ve 1819 kitabeleri)', url: 'https://en.wikipedia.org/wiki/Topkap%C4%B1_Palace' }],
    temsili: ['Odanın ölçüsü, çinileri, kalem işi, renkli pencereleri ve halıları', 'Üyelerin oturuş sırası; sahnedeki herkesin giysisi ve başlığı; köylü ve davası', 'Pencere kafesinin biçimi ve yaldızı', 'Kâtiplerin sekisi, çekmeceleri ve defter dolapları', 'Avlunun karşısındaki mutfaklar 1574 onarımından sonraki biçimiyle durur', 'Padişahın o gün pencerede oluşu'],
  },
};
