// Yazılı metni okunduğu gibi yazar: sayılar, yıllar, sıra sayıları, hükümdar numaraları ve yabancı adlar (K-86).
// Seslendirme modeli sayıları kendi de okur ama Türkçe eklerle (1453'te) ve Roma rakamlarıyla (II. Mehmed) yanılabilir.

const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];

export function sayi(n) {
  if (n === 0) return 'sıfır';
  const uc = (k) => [k >= 200 ? BIR[Math.floor(k / 100)] : '', k >= 100 ? 'yüz' : '', ON[Math.floor((k % 100) / 10)], BIR[k % 10]];
  const m = Math.floor(n / 1e6);
  const b = Math.floor((n % 1e6) / 1e3);
  return [...(m ? [...uc(m), 'milyon'] : []), ...(b ? [...(b > 1 ? uc(b) : []), 'bin'] : []), ...uc(n % 1e3)].filter(Boolean).join(' ');
}

const SIRA = {
  sıfır: 'sıfırıncı', bir: 'birinci', iki: 'ikinci', üç: 'üçüncü', dört: 'dördüncü', beş: 'beşinci', altı: 'altıncı', yedi: 'yedinci', sekiz: 'sekizinci', dokuz: 'dokuzuncu',
  on: 'onuncu', yirmi: 'yirminci', otuz: 'otuzuncu', kırk: 'kırkıncı', elli: 'ellinci', altmış: 'altmışıncı', yetmiş: 'yetmişinci', seksen: 'sekseninci', doksan: 'doksanıncı', yüz: 'yüzüncü', bin: 'bininci',
};
export function sira(n) {
  const k = sayi(n).split(' ');
  return [...k.slice(0, -1), SIRA[k.at(-1)]].join(' ');
}

const ROMA = { I: 1, V: 5, X: 10 };
const roma = (s) => [...s].reduce((a, c, i) => a + (ROMA[c] < (ROMA[s[i + 1]] ?? 0) ? -ROMA[c] : ROMA[c]), 0);
const buyut = (s) => s[0].toLocaleUpperCase('tr-TR') + s.slice(1);

/** Sayı + ek: “1204’ün” → “bin iki yüz dördün”. */
function ekle(soz, ek) {
  if (!ek) return soz;
  return (soz.endsWith('dört') && /^[aeıioöuü]/.test(ek) ? soz.slice(0, -1) + 'd' : soz) + ek;
}

/** Olduğu gibi değiştirilen kalıplar (sayılardan önce). Aralıklar ve ayraçlar kulağa göre yazılır. */
const KALIP = [
  ['300–400 metre', 'üç yüz ila dört yüz metre'],
  ['60.000–80.000 yabancı', 'altmış ila seksen bin yabancı'],
  ['670’lerde ve 717–718’de', '670’lerde, sonra da 717 ile 718’de'],
  ['1502–1503 yıllarında', '1502 ile 1503 yıllarında'],
  ['1554–1555’te', '1554 ile 1555’te'],
  ['6–7 Eylül', 'altı, yedi Eylül'],
  ['Beşiktaş–Dolmabahçe kıyısından', 'Beşiktaş ile Dolmabahçe arasındaki kıyıdan'],
  ['Arapça-Türkçe', 'Arapça Türkçe'],
  ['kale-başkente', 'kale başkente'],
  ['Şehzade (1548), Süleymaniye (1557) ve Rüstem Paşa camileri', '1548’de Şehzade, 1557’de Süleymaniye, ardından Rüstem Paşa camileri'],
  ['Sykai (bugünkü Galata) surlarının', 'Sykai, yani bugünkü Galata surlarının'],
  ['geldi (ilk kuşatmanın yılları bugün de tartışılıyor); ardından', 'geldi. İlk kuşatmanın yılları bugün de tartışılıyor. Ardından'],
  ['Istanbul (Not Constantinople)', 'İstanbul, not Constantinople'],
  ['Hesap (22 Mayıs 1453, Jülyen takvimi; yerel güneş saati): tutulma 17.40’ta başladı, en büyük anı 19.10’du; Ay’ın %77’si gölgedeydi ama Ay ufkun 2,8° altındaydı. Ay 19.23’te tutulmuş doğdu, Güneş 19.24’te battı; tutulma 20.39’da bitti.',
    'Hesaba göre, Jülyen takvimiyle 22 Mayıs 1453’te, yerel güneş saatiyle on yedi kırkta tutulma başladı; en büyük anı on dokuz ondu. Ay’ın yüzde yetmiş yedisi gölgedeydi, ama Ay ufkun 2,8 derece altındaydı. Ay on dokuz yirmi üçte tutulmuş doğdu, Güneş on dokuz yirmi dörtte battı. Tutulma yirmi otuz dokuzda bitti.'],
  ['Hesap (29 Mayıs 1453, Jülyen takvimi; Gregoryen takvimle 7 Haziran): İstanbul’da Güneş yerel güneş saatiyle 04.27’de doğdu. Şafaktan önce gökte, güneyde 40° yükseklikte, %64’ü aydınlık, küçülen bir Ay vardı.',
    'Hesaba göre, Jülyen takvimiyle 29 Mayıs 1453’te, Gregoryen takvimle yedi Haziran’da, İstanbul’da Güneş yerel güneş saatiyle dört yirmi yedide doğdu. Şafaktan önce gökte, güneyde kırk derece yükseklikte, yüzde altmış dördü aydınlık, küçülen bir Ay vardı.'],
  ['Arba’ah Turim (1493; bazı araştırmacılara göre 1503–1504)', 'Arbaa Turim. Basım yılı 1493, bazı araştırmacılara göre ise 1503 ya da 1504'],
  ['ikinci bir run yazısı', 'ikinci bir runik yazı'], // “run” İngilizce okunuyordu
  ['Rahmi M. Koç', 'Rahmi Me Koç'],
  ['tek parça “…ftan”, yani', 'tek parça “ftan”, yani'],
];

/** Yabancı adların Türkçe okunuşu. Yalnız Türk okurun yazıldığı gibi okuyunca yanıldığı adlar. */
const AD = {
  Byzantionlu: 'Bizantionlu', Byzantion: 'Bizantion', Byzantium: 'Bizantiyum', Byzas: 'Bizas', Kalkhedon: 'Kalkedon', Khrysopolis: 'Krisopolis', Lygos: 'Ligos', Sykai: 'Sikai', Lykos: 'Likos',
  Nymphaion: 'Nimfaion', Philostorgios: 'Filostorgios', Polybios: 'Polibios', Theophanes: 'Teofanes', Theodosius: 'Teodosyus', Theodoros: 'Teodoros', Porphyrios: 'Porfirios', Anthemios: 'Antemios',
  Philippos: 'Filippos', Orthosia: 'Ortosia', 'Io’ya': 'İo’ya', Licinius: 'Lisinyus', Caracalla: 'Karakalla', 'Cassius Dio': 'Kasyus Dio', 'Septimius Severus': 'Septimyus Severus', 'Pescennius Niger': 'Pesenyus Niger',
  Sphrantzes: 'Sfrancis', Clavijo: 'Klaviho', Escomboli: 'Eskomboli', Skholarios: 'Skolaryos', Mikhail: 'Mihail', 'San Marco': 'San Marko', 'Enrico Dandolo': 'Enriko Dandolo',
  'Giovanni Giustiniani': 'Covanni Custinyani', 'Johannes Grant': 'Yohannes Grant', 'Novo Brdo': 'Novo Bırdo', 'da Vinci': 'da Vinçi', 'De Amicis': 'de Amiçis', 'Melchior Lorichs': 'Melkiyor Loriks', 'Tycho Brahe': 'Tiko Brahe',
  Cremonalı: 'Kremonalı', Khora: 'Hora', Metokhites: 'Metohites', 'Florence Nightingale': 'Florens Naytingeyl', Nightingale: 'Naytingeyl', 'August Jasmund': 'Ogust Yasmund', 'Orient Express': 'Oryent Ekspres',
  'Hieronymus Wolf': 'Hiyeronimus Volf', Thutmose: 'Tutmose', 'San Francisco': 'San Fransisko', 'Golden Gate': 'Goldın Geyt', Frémont: 'Frimont', Gyllius: 'Gilyus', Aschheim: 'Aşhaym', Athenagoras: 'Atenagoras',
  'Jacopo Tetaldi': 'Yakopo Tetaldi', 'Simon Préault': 'Simon Preo', Ári: 'Ari', Árni: 'Arni',
  Battûta: 'Battuta', 'Qusṭanṭīniyya': 'Kustantiniyya', Mikligarðr: 'Mikligard', historíē: 'historie', Deesis: 'Deisis', Levnî: 'Levni',
};

export function okunus(metin) {
  let s = metin.replace(/\*+/g, '').replace(/“…/g, '“');
  for (const [a, b] of KALIP) s = s.replaceAll(a, b);
  for (const [a, b] of Object.entries(AD)) s = s.replaceAll(a, b);
  s = s.replace(/(?<!\p{L})MÖ(?!\p{L})/gu, 'milattan önce').replace(/(?<!\p{L})MS(?!\p{L})/gu, 'milattan sonra');
  s = s.replace(/(^|[\s(“])([IVX]+)\. (?=\p{Lu})/gu, (_, o, r) => `${o}${buyut(sira(roma(r)))} `);
  s = s.replace(/\d{1,3}(?:\.\d{3})+/g, (m) => m.replaceAll('.', '')); // binlik ayracı
  s = s.replace(/(\d+),(\d+)/g, (_, a, b) => `${sayi(+a)} virgül ${sayi(+b)}`);
  // “7. yüzyılda”, “7. ve 8. yüzyıl”: ardından küçük harf gelen nokta sıra sayısıdır, cümle sonu değil
  s = s.replace(/(\d+)\.(?= \p{Ll})/gu, (_, n) => sira(+n));
  s = s.replace(/(\d+)(?:’(\p{Ll}+))?/gu, (_, n, ek) => ekle(sayi(+n), ek));
  // Cümle başındaki sayı büyük harfle
  s = s.replace(/(^|[.!?:]\s+|\n)(\p{Ll})/gu, (_, a, c) => a + (a.trim() === ':' ? c : c.toLocaleUpperCase('tr-TR')));
  return s.trim();
}
