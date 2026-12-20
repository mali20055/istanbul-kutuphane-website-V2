// Hâl anahtarı (Faz 4, K-64): simge yapıların dönem dönem hâlleri. Her hâl bir yılda başlar, bir sonraki hâle kadar
// sürer; kartı (lib/tarih3d/kanit.ts) yıl aralığıyla buradan üretilir. Dönem kaydırıcısı ve ileride bütün dönem
// sahneleri yapıyı `halAt(yapi, yil)` ile seçer. Ölçüler ve yıllar araştırma 08 §5 ve Vikipedi (İng.) maddelerinden
// (20 Ara 2026'da okundu); doğrulanmayan ayrıntı kartta “güçlü tahmin”, “temsilî” ya da “bilinmiyor” diye yazılıdır.
import { Box3, type BufferGeometry } from 'three';
import { ayrintiyla, ryForBearing, type Lod } from './kit';
import type { Card, Claim, Evidence, SourceRef } from './kanit';
import { SOURCES as KAYNAK_1453 } from './sahne1453';
import { ayasofyaHal, besKubbeliKilise, cami, galataHal, hipodromHal, kizKulesiHal, konstantinHal, kopru, yikinti } from './yapikit';

const wp = (id: string, title: string, slug: string): SourceRef => ({
  id,
  kind: 'modern araştırma',
  title: `Vikipedi (İngilizce): ${title}`,
  date: '2026',
  url: `https://en.wikipedia.org/wiki/${slug}`,
});

export const HAL_KAYNAKLARI: Record<string, SourceRef> = {
  ayakta: KAYNAK_1453.ayakta,
  a08: KAYNAK_1453.a08,
  wpAyasofya: wp('wpAyasofya', 'Hagia Sophia', 'Hagia_Sophia'),
  wpGalata: wp('wpGalata', 'Galata Tower', 'Galata_Tower'),
  wpKizKulesi: wp('wpKizKulesi', "Maiden's Tower", 'Maiden%27s_Tower'),
  wpKopru: wp('wpKopru', 'Galata Bridge', 'Galata_Bridge'),
  wpSultanahmet: wp('wpSultanahmet', 'Blue Mosque, Istanbul', 'Blue_Mosque,_Istanbul'),
  wpYeniCami: wp('wpYeniCami', 'New Mosque, Istanbul', 'New_Mosque,_Istanbul'),
  wpSuleymaniye: wp('wpSuleymaniye', 'Süleymaniye Mosque', 'S%C3%BCleymaniye_Mosque'),
  wpKonstantin: wp('wpKonstantin', 'Column of Constantine', 'Column_of_Constantine'),
  prokopios: { id: 'prokopios', kind: 'çağdaş metin', title: 'Prokopios, Yapılar Üzerine (De Aedificiis): Ayasofya’nın ilk kubbesinin tarifi', date: '~554' },
  fossati: {
    id: 'fossati',
    kind: 'çağdaş görsel',
    title: 'Gaspare Fossati, Aya Sofia, Constantinople, as recently restored by order of H. M. the Sultan Abdul-Medjid (litografiler)',
    date: '1852',
    url: 'https://archive.org/details/fossati-aya-sofia-constantinople',
  },
  grelot: {
    id: 'grelot',
    kind: 'çağdaş görsel',
    title: 'Guillaume-Joseph Grelot, Relation nouvelle d’un voyage de Constantinople: Ayasofya’nın minareli hâli, plan ve görünüşler',
    date: '1680',
    url: 'https://archive.org/details/gri_relationnouv00grel',
  },
};

export type YapiHal = {
  /** Bu hâlin başladığı yıl (MÖ için eksi). */
  yil: number;
  /** Yıl yaklaşık mı (kartta “~”). */
  yaklasik?: boolean;
  /** Kısa ad: kaydırıcıda ve kartın başlığında. */
  ad: string;
  durum: Card['state'];
  /** Kartın ilk cümlesi. */
  ozet: string;
  claims: Claim[];
  overallCap?: Evidence;
  /** Kütle; yoksa yapı bu dönemde ayakta değil (yıkılmış ya da yerinde başka yapı yok). */
  uret?: () => BufferGeometry;
  /** Doğrulanmış en yüksek nokta (m, yerden; birim test kütleyle karşılaştırır). */
  tepe?: number;
};

export type YapiTanim = {
  id: string;
  ad: string;
  lat: number;
  lon: number;
  /** Yerel +z ekseninin pusula yönü (derece). */
  bearing: number;
  haller: YapiHal[];
  /** Son hâlin bittiği yıl; yazılmazsa bugün. */
  son?: number;
};

const BUGUN = 2026;
const yer = (sources: string[] = ['ayakta']): Claim => ({ aspect: 'yer', level: 'ayakta', sources, why: 'Yeri kesin; yapı ya da kalıntısı yerinde.' });

// ---------------------------------------------------------------- Ayasofya

const AYASOFYA: YapiTanim = {
  id: 'ayasofya',
  ad: 'Ayasofya',
  lat: 41.00858,
  lon: 28.98003,
  bearing: 118,
  haller: [
    {
      yil: 537,
      ad: 'İlk kubbe',
      durum: 'yeni',
      ozet: 'Justinianus’un kilisesi 537’de açıldı. Kubbesi bugünkünden daha basıktı; 558 depreminden sonra çöktü.',
      claims: [
        yer(),
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['wpAyasofya', 'prokopios'], why: '562 kubbesi yaklaşık 6,25 m (20 Bizans ayağı) daha yüksek yapıldı; ilk kubbenin tam boyu bilinmiyor.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['a08', 'ayakta'], why: 'Kütle bugünkü yapıdan; kubbe daha basık gösterildi.' },
      ],
      uret: () => ayasofyaHal({ kubbe: 'basik' }),
      tepe: 49.35,
    },
    {
      yil: 558,
      ad: 'Kubbe çöktü',
      durum: 'harabe',
      ozet: '558’de depremlerin zayıflattığı kubbe çöktü; kilise birkaç yıl kubbesiz kaldı.',
      claims: [yer(), { aspect: 'biçim', level: 'belgeli', sources: ['wpAyasofya'], why: 'Çöküş çağdaş kaynaklarda anlatılır; yıkıntının biçimi gösterilmiyor.' }],
      uret: () => ayasofyaHal({ kubbe: 'yok' }),
    },
    {
      yil: 562,
      ad: 'Yüksek kubbe',
      durum: 'yeni',
      ozet: 'Kubbe 562’de yaklaşık 6,25 m daha yüksek yapıldı ve kilise yeniden adandı. Bugünkü kubbenin tepesi yerden 55,6 m.',
      claims: [
        yer(),
        { aspect: 'yükseklik', level: 'ayakta', sources: ['ayakta', 'wpAyasofya'], why: 'İç yükseklik 55,6 m; kubbe çapı ~31 m.' },
        { aspect: 'biçim', level: 'belgeli', sources: ['ayakta', 'a08'], why: 'Ana kütle bugün ayakta; sonraki onarımlar dış kütleyi pek değiştirmedi.' },
      ],
      uret: () => ayasofyaHal({ kubbe: 'yuksek' }),
      tepe: 55.6,
    },
    {
      yil: 1317,
      ad: 'Yeni payandalar',
      durum: 'yıpranmış',
      ozet: '1317’de II. Andronikos dört yeni payanda yaptırdı; yapı depremlere karşı dıştan desteklendi.',
      claims: [
        yer(),
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpAyasofya'], why: 'Payandaların sayısı belgeli; yerleri ve boyları maket için temsilî.' },
      ],
      uret: () => ayasofyaHal({ kubbe: 'yuksek', ekPayanda: true }),
    },
    {
      yil: 1453,
      ad: 'Camiye çevrildi',
      durum: 'yıpranmış',
      ozet: 'Fetihten sonra cami oldu. Dış kütle bir süre aynı kaldı; minareler sonraki yıllarda eklendi.',
      claims: [yer(), { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpAyasofya', 'a08'], why: 'Fetihten hemen sonraki ek yapılar tam bilinmiyor.' }],
      uret: () => ayasofyaHal({ kubbe: 'yuksek', ekPayanda: true }),
    },
    {
      yil: 1481,
      ad: 'İlk minare',
      durum: 'bakımlı',
      ozet: '1481’den önce güneybatı köşesine küçük bir minare yapıldı.',
      claims: [
        yer(),
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpAyasofya'], why: 'Minarenin köşesi kaynakta yazılı; boyu ve şerefe sayısı bilinmiyor, küçük gösterildi.' },
      ],
      overallCap: 'güçlü tahmin',
      uret: () => ayasofyaHal({ kubbe: 'yuksek', ekPayanda: true, minareler: [{ kose: 'GB', h: 42, serefe: 1, tugla: true }] }),
    },
    {
      yil: 1500,
      yaklasik: true,
      ad: 'İkinci minare',
      durum: 'bakımlı',
      ozet: 'II. Bayezid (1481–1512) kuzeydoğu köşesine ince bir minare yaptırdı.',
      claims: [
        yer(),
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpAyasofya'], why: 'Köşe ve dönem kaynakta yazılı; yıl yaklaşık, boy temsilî.' },
      ],
      uret: () =>
        ayasofyaHal({
          kubbe: 'yuksek',
          ekPayanda: true,
          minareler: [
            { kose: 'GB', h: 42, serefe: 1, tugla: true },
            { kose: 'KD', h: 50, serefe: 1 },
          ],
        }),
    },
    {
      yil: 1577,
      ad: 'Sinan’ın minareleri',
      durum: 'bakımlı',
      ozet: 'Mimar Sinan yapıyı dıştan güçlendirdi ve batı ucuna iki büyük minare yaptı (1576–77). Dört köşede minare oldu.',
      claims: [
        yer(),
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpAyasofya', 'grelot'], why: 'Batıdaki iki büyük minare belgeli; ara dönemdeki minare değişikliklerinin ayrıntısı kaynaklarda çelişiyor.' },
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['a08'], why: 'Minare boyları tek tek doğrulanmadı.' },
      ],
      uret: () =>
        ayasofyaHal({
          kubbe: 'yuksek',
          ekPayanda: true,
          sinanDestek: true,
          minareler: [
            { kose: 'GD', h: 52, serefe: 1, tugla: true },
            { kose: 'KD', h: 50, serefe: 1 },
            { kose: 'GB', h: 60, serefe: 2 },
            { kose: 'KB', h: 60, serefe: 2 },
          ],
        }),
    },
    {
      yil: 1849,
      ad: 'Fossati onarımı',
      durum: 'bakımlı',
      ozet: 'Fossati kardeşlerin 1847–49 onarımı. Minarelerin üst kısımları birbirine benzetildi; bugünkü görünüş büyük ölçüde budur.',
      claims: [
        yer(),
        { aspect: 'biçim', level: 'belgeli', sources: ['fossati', 'ayakta'], why: 'Onarımdan sonraki görünüm Fossati’nin levhalarında; yapı bugün ayakta.' },
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['a08'], why: 'Minare boyları tek tek doğrulanmadı.' },
      ],
      uret: () =>
        ayasofyaHal({
          kubbe: 'yuksek',
          ekPayanda: true,
          sinanDestek: true,
          minareler: [
            { kose: 'GD', h: 58, serefe: 1, tugla: true },
            { kose: 'KD', h: 58, serefe: 1 },
            { kose: 'GB', h: 60, serefe: 2 },
            { kose: 'KB', h: 60, serefe: 2 },
          ],
        }),
    },
  ],
};

// ---------------------------------------------------------------- Galata Kulesi

const galataYukseklik = (level: Evidence, why: string): Claim => ({ aspect: 'yükseklik', level, sources: ['wpGalata'], why });

const GALATA: YapiTanim = {
  id: 'galatakulesi',
  ad: 'Galata Kulesi',
  lat: 41.02564,
  lon: 28.97411,
  bearing: 0,
  haller: [
    {
      yil: 1348,
      ad: 'Ceneviz kulesi',
      durum: 'yeni',
      ozet: 'Cenevizliler kuleyi 1348’de yaptı; tepesinde haç vardı. Külahın biçimi ve boyu bilinmiyor, bir öneri gösteriyoruz.',
      claims: [
        yer(['ayakta', 'wpGalata']),
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpGalata'], why: 'Gövde bugünkü; ilk çatının biçimi kaynaklarda yazılı değil.' },
        galataYukseklik('bilinmiyor', 'Tepenin boyu bilinmiyor.'),
      ],
      uret: () => galataHal('kulah'),
    },
    {
      yil: 1510,
      ad: 'Yeniden yükseltildi',
      durum: 'bakımlı',
      ozet: '1509 depreminde zarar gördü; onarıldı ve 1510’da yeniden yükseltildi.',
      claims: [yer(['ayakta', 'wpGalata']), { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpGalata'], why: 'Onarım belgeli; çatının biçimi yazılı değil.' }, galataYukseklik('bilinmiyor', 'Tepenin boyu bilinmiyor.')],
      uret: () => galataHal('kulah'),
    },
    {
      yil: 1794,
      ad: 'Kısaltılmış, kahvehane',
      durum: 'yıpranmış',
      ozet: '1794’te yangından sonra kule kısaltıldı ve biçimi değişti; en üst kat kahvehane oldu.',
      claims: [yer(['ayakta', 'wpGalata']), { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpGalata'], why: 'Kısaltma belgeli; tepenin biçimi temsilî.' }],
      uret: () => galataHal('kesik'),
    },
    {
      yil: 1832,
      ad: 'Külah yeniden',
      durum: 'bakımlı',
      ozet: '1831 yangınından sonra üst kısım eski bir tasarıma göre onarıldı; konik külah geri geldi.',
      claims: [
        yer(['ayakta', 'wpGalata']),
        { aspect: 'biçim', level: 'belgeli', sources: ['wpGalata'], why: '1832–1876 biçimi, 1965–67 onarımının örneğidir.' },
        galataYukseklik('güçlü tahmin', 'Boy bugünkü külahtan.'),
      ],
      uret: () => galataHal('kulah1832'),
    },
    {
      yil: 1875,
      ad: 'Ahşap gözetleme katı',
      durum: 'yıpranmış',
      ozet: '1875’te çatı yıkıldı; yerine en üst katın üstüne iki katlı ahşap bir yapı kondu. Kule doksan yıl külahsız kaldı.',
      claims: [
        yer(['ayakta', 'wpGalata']),
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpGalata'], why: 'İki katlı ahşap yapı belgeli; ölçüleri temsilî.' },
      ],
      uret: () => galataHal('ahsap'),
    },
    {
      yil: 1967,
      ad: 'Bugünkü külah',
      durum: 'bakımlı',
      ozet: '1965–67 onarımında 1832–1876 biçimini andıran külah yapıldı. Külahın ucu 62,59 m, dış çapı 16,45 m.',
      claims: [yer(['ayakta', 'wpGalata']), { aspect: 'yükseklik', level: 'ayakta', sources: ['ayakta', 'wpGalata'], why: 'Ölçüler yayımlanmış.' }, { aspect: 'biçim', level: 'ayakta', sources: ['ayakta'], why: 'Yapı ayakta.' }],
      uret: () => galataHal('kulah1967'),
      tepe: 62.59,
    },
  ],
};

// ---------------------------------------------------------------- Kız Kulesi

const kizBicim: Claim = { aspect: 'biçim', level: 'temsilî', sources: ['wpKizKulesi'], why: 'Kaynakta kulenin ve adacığın ölçüsü yok; kütle temsilî.' };

const KIZKULESI: YapiTanim = {
  id: 'kizkulesi',
  ad: 'Kız Kulesi',
  lat: 41.02108,
  lon: 29.00412,
  bearing: 90,
  haller: [
    { yil: 1110, ad: 'Ahşap kule', durum: 'yeni', ozet: '1110’da I. Aleksios Komnenos taş bir duvarla korunan ahşap bir kule yaptırdı.', claims: [yer(['wpKizKulesi']), kizBicim], uret: () => kizKulesiHal('ahsap') },
    { yil: 1509, ad: 'Deprem ve onarım', durum: 'bakımlı', ozet: '1509 depreminde yıkıldı, yeniden yapıldı.', claims: [yer(['wpKizKulesi']), kizBicim], uret: () => kizKulesiHal('ahsap') },
    {
      yil: 1725,
      ad: 'Fener',
      durum: 'yeni',
      ozet: '1721’de yandı; Sadrazam Nevşehirli Damat İbrahim Paşa yeniden yaptırdı, yapı fener olarak kullanıldı (açılış 1725).',
      claims: [yer(['wpKizKulesi']), kizBicim],
      uret: () => kizKulesiHal('fener'),
    },
    { yil: 1763, ad: 'Taştan', durum: 'yeni', ozet: '1763’te daha dayanıklı taştan yeniden yapıldı.', claims: [yer(['wpKizKulesi']), kizBicim], uret: () => kizKulesiHal('tas') },
    { yil: 1832, ad: 'II. Mahmud onarımı', durum: 'bakımlı', ozet: '1829’dan sonra karantina istasyonu oldu; 1832’de II. Mahmud onarttı.', claims: [yer(['wpKizKulesi']), kizBicim], uret: () => kizKulesiHal('tas') },
    { yil: 1998, ad: 'Bugünkü hâl', durum: 'bakımlı', ozet: '1998’de onarıldı, 1999 depreminden sonra çelik desteklerle güçlendirildi; 2021–23 onarımından sonra yeniden açıldı.', claims: [yer(['wpKizKulesi', 'ayakta']), kizBicim], uret: () => kizKulesiHal('tas') },
  ],
};

// ---------------------------------------------------------------- Galata Köprüsü

const KOPRU: YapiTanim = {
  id: 'galatakoprusu',
  ad: 'Galata Köprüsü',
  lat: 41.0199,
  lon: 28.9735,
  bearing: 16,
  haller: [
    {
      yil: 1845,
      ad: 'İlk köprü',
      durum: 'yeni',
      ozet: 'Valide Sultan’ın isteğiyle Karaköy ile Eminönü arasına ahşap bir köprü yapıldı.',
      claims: [{ aspect: 'yer', level: 'güçlü tahmin', sources: ['wpKopru'], why: 'Karaköy–Eminönü arası; tam hattı yaklaşık.' }, { aspect: 'biçim', level: 'temsilî', sources: ['wpKopru'], why: 'Uzunluk, genişlik ve duba sayısı kaynakta yok.' }],
      uret: () => kopru({ L: 470, W: 9, duba: 20, ahsap: true }),
    },
    {
      yil: 1863,
      ad: 'İkinci ahşap köprü',
      durum: 'yeni',
      ozet: 'Ethem Pertev Paşa’nın yaptırdığı ikinci ahşap köprü.',
      claims: [{ aspect: 'yer', level: 'güçlü tahmin', sources: ['wpKopru'], why: 'Hattı yaklaşık.' }, { aspect: 'biçim', level: 'temsilî', sources: ['wpKopru'], why: 'Ölçüleri kaynakta yok.' }],
      uret: () => kopru({ L: 475, W: 10, duba: 22, ahsap: true }),
    },
    {
      yil: 1875,
      ad: 'Dubalı köprü',
      durum: 'yeni',
      ozet: '480 m uzunluğunda, 14 m genişliğinde, 24 dubanın üstünde duran köprü.',
      claims: [
        { aspect: 'yer', level: 'güçlü tahmin', sources: ['wpKopru'], why: 'Hattı yaklaşık.' },
        { aspect: 'plan', level: 'belgeli', sources: ['wpKopru'], why: 'Uzunluk, genişlik ve duba sayısı yayımlanmış.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpKopru'], why: 'Dubaların biçimi sadeleştirildi.' },
      ],
      uret: () => kopru({ L: 480, W: 14, duba: 24 }),
    },
    {
      yil: 1912,
      ad: 'Yüzer köprü',
      durum: 'yeni',
      ozet: '466 m uzunluğunda, 25 m genişliğinde, 12 parçadan oluşan yüzer köprü. 1992’deki yangına kadar kullanıldı.',
      claims: [
        { aspect: 'yer', level: 'belgeli', sources: ['wpKopru'], why: 'Hattı fotoğraflardan bilinir.' },
        { aspect: 'plan', level: 'belgeli', sources: ['wpKopru'], why: 'Uzunluk, genişlik ve parça sayısı yayımlanmış.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['a08'], why: 'Alt kattaki dükkânlar sadeleştirildi.' },
      ],
      uret: () => kopru({ L: 466, W: 25, duba: 12, ikiKat: true }),
    },
    {
      yil: 1994,
      ad: 'Bugünkü köprü',
      durum: 'yeni',
      ozet: 'Betonarme, ortası açılır (baskül) köprü: 490 m uzunluk, 80 m ana açıklık, 42 m genişlik.',
      claims: [
        { aspect: 'yer', level: 'ayakta', sources: ['ayakta'], why: 'Yapı ayakta.' },
        { aspect: 'plan', level: 'ayakta', sources: ['wpKopru'], why: 'Ölçüler yayımlanmış.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpKopru'], why: 'Ayak sayısı ve açılır bölümün kuleleri sadeleştirildi.' },
      ],
      uret: () => kopru({ L: 490, W: 42, baskul: true }),
    },
  ],
};

// ---------------------------------------------------------------- Havariyun → Fatih Camii

const FATIH: YapiTanim = {
  id: 'fatih',
  ad: 'Havariyun ve Fatih Camii',
  lat: 41.01937,
  lon: 28.94966,
  bearing: 151,
  haller: [
    {
      yil: 550,
      ad: 'Havariyun (beş kubbeli)',
      durum: 'yeni',
      ozet: 'Justinianus’un yeniden yaptırdığı Kutsal Havariler Kilisesi: haç planlı, beş kubbeli; imparatorların mezar kilisesi. Ölçüsü bilinmiyor.',
      claims: [
        { aspect: 'yer', level: 'belgeli', sources: ['a08'], why: 'Fatih Camii’nin yerinde.' },
        { aspect: 'biçim', level: 'bilinmiyor', sources: ['a08'], why: 'Yalnız tarifler var (beş kubbe, haç plan); ölçü yok.' },
      ],
      uret: () => besKubbeliKilise(),
    },
    {
      yil: 1462,
      ad: 'Yıkıldı',
      durum: 'harabe',
      ozet: 'Fetihten sonra harap durumdaki kilise 1461–62’de yıkıldı; yerine cami yapılacaktı.',
      claims: [{ aspect: 'yer', level: 'belgeli', sources: ['a08'], why: 'Yer kesin.' }, { aspect: 'biçim', level: 'temsilî', sources: ['a08'], why: 'Yıkıntı temsilî.' }],
      uret: () => yikinti(70, 70),
    },
    {
      yil: 1470,
      ad: 'İlk Fatih Camii',
      durum: 'yeni',
      ozet: '1463–70’te yapılan ilk Fatih Camii: merkezî kubbe ve kıble yönünde aynı çapta tek yarım kubbe. Bu yapı 1766 depreminde yıkıldı.',
      claims: [
        { aspect: 'yer', level: 'belgeli', sources: ['a08'], why: 'Bugünkü caminin temelleri üstünde.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['a08'], why: 'Tek yarım kubbeli plan restitüsyonlardan.' },
        { aspect: 'yükseklik', level: 'temsilî', sources: ['a08'], why: 'Kubbe boyu ve minare sayısı doğrulanmadı.' },
      ],
      uret: () => cami({ D: 26, tepe: 44, yarim: 1, minare: { duzen: 'on', h: 52, serefe: 2 }, avlu: true }),
    },
    {
      yil: 1766,
      ad: 'Deprem',
      durum: 'harabe',
      ozet: '1766 depreminde kubbe çöktü.',
      claims: [{ aspect: 'yer', level: 'belgeli', sources: ['a08'], why: 'Yer kesin.' }, { aspect: 'biçim', level: 'temsilî', sources: ['a08'], why: 'Hasarın biçimi temsilî.' }],
      uret: () => cami({ D: 26, tepe: 44, yarim: 1, minare: null, avlu: true, kubbesiz: true }),
    },
    {
      yil: 1771,
      ad: 'Yeniden yapım',
      durum: 'yeni',
      ozet: 'Mimar Mehmed Tahir Ağa 1767–71’de camiyi aynı temeller üstünde yeniden yaptı: 26 m çaplı kubbe, dört yarım kubbe.',
      claims: [
        { aspect: 'yer', level: 'ayakta', sources: ['ayakta'], why: 'Yapı ayakta.' },
        { aspect: 'biçim', level: 'ayakta', sources: ['ayakta', 'a08'], why: 'Bugünkü yapı.' },
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['a08'], why: 'Kubbe ve minare boyu doğrulanmadı.' },
      ],
      uret: () => cami({ D: 26, tepe: 44, yarim: 4, minare: { duzen: 'on', h: 52, serefe: 2 }, avlu: true }),
    },
  ],
};

// ---------------------------------------------------------------- Sinan ve sonrası camiler

const SULEYMANIYE: YapiTanim = {
  id: 'suleymaniye',
  ad: 'Süleymaniye',
  lat: 41.0162,
  lon: 28.9639,
  bearing: 151,
  haller: [
    {
      yil: 1557,
      ad: 'Sinan’ın camisi',
      durum: 'yeni',
      ozet: 'Mimar Sinan’ın 1550–57’de yaptığı cami: 26,5 m çaplı, 53 m yüksekliğinde kubbe, iki yarım kubbe, avlunun köşelerinde dört minare (toplam on şerefe).',
      claims: [
        yer(),
        { aspect: 'yükseklik', level: 'ayakta', sources: ['wpSuleymaniye'], why: 'Kubbe 53 m; uzun minareler külahla 76 m.' },
        { aspect: 'biçim', level: 'belgeli', sources: ['ayakta', 'a08'], why: 'Kütle bugünkü yapıdan, sadeleştirildi; kısa minarelerin boyu tahmin.' },
      ],
      uret: () => cami({ D: 26.5, tepe: 53, yarim: 2, eksedra: true, minare: { duzen: 'avlu', h: 76, serefe: 3, h2: 56, serefe2: 2 }, avlu: true }),
      tepe: 76,
    },
  ],
};

const SULTANAHMET: YapiTanim = {
  id: 'sultanahmet',
  ad: 'Sultanahmet Camii',
  lat: 41.0054,
  lon: 28.9768,
  bearing: 151,
  haller: [
    {
      yil: 1617,
      ad: 'Altı minareli cami',
      durum: 'yeni',
      ozet: '1609–17’de yapıldı: 23,5 m çaplı, 43 m yüksekliğinde kubbe, dört yarım kubbe; cami köşelerinde üçer, avlunun uzak köşelerinde ikişer şerefeli altı minare.',
      claims: [
        yer(),
        { aspect: 'yükseklik', level: 'ayakta', sources: ['wpSultanahmet'], why: 'Kubbe 43 m, minareler 64 m.' },
        { aspect: 'biçim', level: 'belgeli', sources: ['ayakta', 'wpSultanahmet'], why: 'Kütle bugünkü yapıdan; avludaki kısa minarelerin boyu tahmin.' },
      ],
      uret: () => cami({ D: 23.5, tepe: 43, yarim: 4, eksedra: true, minare: { duzen: 'alti', h: 64, serefe: 3, h2: 54, serefe2: 2 }, avlu: true }),
      tepe: 64,
    },
  ],
};

const YENICAMI: YapiTanim = {
  id: 'yenicami',
  ad: 'Yeni Cami',
  lat: 41.0171,
  lon: 28.9714,
  bearing: 151,
  haller: [
    {
      yil: 1597,
      ad: 'Temel atıldı',
      durum: 'yapım hâlinde',
      ozet: 'Safiye Sultan’ın camisi 1597’de başladı.',
      claims: [yer(), { aspect: 'biçim', level: 'temsilî', sources: ['wpYeniCami'], why: 'Yapımın hangi aşamada olduğu temsilî.' }],
      uret: () => cami({ D: 17.5, tepe: 36, yarim: 4, minare: null, yapim: 0.35 }),
    },
    {
      yil: 1603,
      ad: 'Yarım kaldı',
      durum: 'harabe',
      ozet: 'III. Mehmed 1603’te ölünce yapım durdu; duvarlar yarım kaldı ve yarım yüzyıl öyle bekledi.',
      claims: [yer(), { aspect: 'biçim', level: 'temsilî', sources: ['wpYeniCami'], why: 'Yarım kalan duvarların boyu temsilî.' }],
      uret: () => cami({ D: 17.5, tepe: 36, yarim: 4, minare: null, yapim: 0.6 }),
    },
    {
      yil: 1663,
      ad: 'Tamamlandı',
      durum: 'yeni',
      ozet: 'Turhan Sultan tamamlattı (1663; açılış 1665): 17,5 m çaplı, 36 m yüksekliğinde kubbe, dört yarım kubbe, iki minare.',
      claims: [
        yer(),
        { aspect: 'yükseklik', level: 'ayakta', sources: ['wpYeniCami'], why: 'Kubbe 36 m, minareler 52 m.' },
        { aspect: 'biçim', level: 'belgeli', sources: ['ayakta', 'wpYeniCami'], why: 'Kütle bugünkü yapıdan; şerefe sayısı tahmin.' },
      ],
      uret: () => cami({ D: 17.5, tepe: 36, yarim: 4, eksedra: true, minare: { duzen: 'on', h: 52, serefe: 3 }, avlu: true }),
      tepe: 52,
    },
  ],
};

// ---------------------------------------------------------------- anıtlar

const konstantinYer = yer(['ayakta', 'wpKonstantin']);

const KONSTANTIN: YapiTanim = {
  id: 'konstantin',
  ad: 'Konstantin Sütunu (Çemberlitaş)',
  lat: 41.00869,
  lon: 28.97134,
  bearing: 0,
  haller: [
    {
      yil: 330,
      ad: 'Heykelli sütun',
      durum: 'yeni',
      ozet: 'Şehrin kuruluşunda dikildi; tepesinde heykelle yaklaşık 50 m’ydi.',
      claims: [konstantinYer, { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['wpKonstantin'], why: 'Sütun heykelsiz 37–40 m, anıt ~50 m (tahminler).' }, { aspect: 'biçim', level: 'temsilî', sources: ['wpKonstantin'], why: 'Heykelin biçimi temsilî.' }],
      overallCap: 'güçlü tahmin',
      uret: () => konstantinHal('heykel'),
      tepe: 50,
    },
    {
      yil: 1106,
      ad: 'Heykel düştü',
      durum: 'yıpranmış',
      ozet: '1106’daki fırtına heykeli ve sütunun üç üst tamburunu düşürdü.',
      claims: [konstantinYer, { aspect: 'biçim', level: 'belgeli', sources: ['wpKonstantin'], why: 'Kayıp belgeli.' }],
      uret: () => konstantinHal('yok', true),
    },
    {
      yil: 1150,
      yaklasik: true,
      ad: 'Tepede haç',
      durum: 'bakımlı',
      ozet: 'I. Manuel Komnenos (1143–1180) heykelin yerine bir haç koydurdu.',
      claims: [konstantinYer, { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpKonstantin'], why: 'Haç belgeli; yıl yaklaşık, biçimi temsilî.' }],
      uret: () => konstantinHal('hac', true),
    },
    {
      yil: 1453,
      ad: 'Haç kaldırıldı',
      durum: 'yıpranmış',
      ozet: 'Fetihten sonra haç kaldırıldı.',
      claims: [konstantinYer, { aspect: 'biçim', level: 'belgeli', sources: ['wpKonstantin'], why: 'Kaynakta yazılı.' }],
      uret: () => konstantinHal('yok', true),
    },
    {
      yil: 1515,
      yaklasik: true,
      ad: 'Demir çemberler',
      durum: 'bakımlı',
      ozet: 'Osmanlı onarımında gövdeye demir çemberler takıldı; adı buradan: Çemberlitaş. 1779’da kaidesi güçlendirildi.',
      claims: [konstantinYer, { aspect: 'biçim', level: 'ayakta', sources: ['ayakta', 'wpKonstantin'], why: 'Çemberler bugün yerinde; aralıkları temsilî.' }],
      uret: () => konstantinHal('yok', true, true),
    },
  ],
};

const hipodromYer: Claim = { aspect: 'yer', level: 'belgeli', sources: ['a08'], why: 'Bugünkü At Meydanı; sphendonenin alt yapısı ayakta.' };

const HIPODROM: YapiTanim = {
  id: 'hipodrom',
  ad: 'Hipodrom (At Meydanı)',
  lat: 41.00551,
  lon: 28.97492,
  bearing: 36,
  haller: [
    {
      yil: 390,
      ad: 'Yarış alanı',
      durum: 'bakımlı',
      ozet: 'Yaklaşık 450 × 130 m’lik yarış alanı: iki yanda ve güneybatı ucunda tribünler, ortada spina. 390’da Theodosius dikilitaşı dikildi.',
      claims: [hipodromYer, { aspect: 'biçim', level: 'güçlü tahmin', sources: ['a08'], why: 'Tribünlerin yüksekliği ve kapılar canlandırma.' }, { aspect: 'plan', level: 'belgeli', sources: ['a08'], why: 'Boyutlar kazı ve kaynaklardan.' }],
      uret: () => hipodromHal('tam', false),
    },
    {
      yil: 1453,
      ad: 'Harap',
      durum: 'harabe',
      ozet: '1204 yağmasından sonra heykeller gitti, tribünler yıkıldı; 1453’te yalnız kalıntılar ve anıtlar duruyordu.',
      claims: [hipodromYer, { aspect: 'biçim', level: 'güçlü tahmin', sources: ['a08'], why: 'Kalıntıların yüksekliği tahmin.' }],
      uret: () => hipodromHal('harap'),
    },
    {
      yil: 1609,
      ad: 'At Meydanı',
      durum: 'bakımlı',
      ozet: 'Osmanlı döneminde tribünler söküldü; meydan At Meydanı oldu, kenarına Sultanahmet Camii yapılmaya başlandı (1609). Üç anıt bugün de yerinde.',
      claims: [hipodromYer, { aspect: 'biçim', level: 'ayakta', sources: ['ayakta'], why: 'Dikilitaşlar ve Yılanlı Sütun ayakta.' }],
      uret: () => hipodromHal('meydan'),
    },
  ],
};

export const YAPILAR: readonly YapiTanim[] = [AYASOFYA, GALATA, KIZKULESI, KOPRU, FATIH, SULEYMANIYE, SULTANAHMET, YENICAMI, KONSTANTIN, HIPODROM];

export function yapiAl(id: string): YapiTanim | null {
  return YAPILAR.find((y) => y.id === id) ?? null;
}

/** Hâlin bittiği yıl (bir sonrakinin başlangıcından bir önce, ya da yapının sonu / bugün). */
export function halBitis(y: YapiTanim, i: number): number {
  const next = y.haller[i + 1];
  return next ? next.yil - 1 : (y.son ?? BUGUN);
}

/** O yıldaki hâlin sırası; yapıdan önceyse ya da yapı bittiyse -1. */
export function halAt(y: YapiTanim, yil: number): number {
  if (yil > (y.son ?? BUGUN)) return -1;
  let found = -1;
  for (let i = 0; i < y.haller.length; i++) if (y.haller[i].yil <= yil) found = i;
  return found;
}

/** Yılı okunur yaz (MÖ, yaklaşık). */
export function yilYaz(yil: number, yaklasik = false): string {
  const s = yil < 0 ? `MÖ ${-yil}` : String(yil);
  return yaklasik ? `~${s}` : s;
}

/** Hâlin kaynak kartı (kanit.ts kurallarıyla: dönem, iddialar, en zayıf iddia). */
export function halKarti(y: YapiTanim, i: number): Card {
  const h = y.haller[i];
  return {
    id: `${y.id}@${h.yil}`,
    name: `${y.ad}: ${h.ad}`,
    period: { from: h.yil, to: halBitis(y, i) },
    state: h.durum,
    overallCap: h.overallCap,
    claims: h.claims,
    summary: h.ozet,
    origin: { method: 'elle', tool: 'lib/tarih3d/yapikit.ts' },
  };
}

/** Hâlin kütlesi (yakın ya da uzak ayrıntı); yapı o hâlde yoksa null. */
export function halKutlesi(y: YapiTanim, i: number, lod: Lod = 'yakin'): BufferGeometry | null {
  const h = y.haller[i];
  return h?.uret ? ayrintiyla(lod, h.uret) : null;
}

export type Kutu = [number, number, number, number, number, number];
const kutular = new Map<string, Kutu>();

/**
 * Yapının bütün hâllerini kapsayan kutu (yerinde döndürülmüş, uzak ayrıntıyla hesaplanır): vitrinde kaide ve kamera
 * bir kez buna göre kurulur, hâl değişince yerinde kalır.
 */
export function yapiKutusu(y: YapiTanim): Kutu {
  const hazir = kutular.get(y.id);
  if (hazir) return hazir;
  const b = new Box3();
  y.haller.forEach((_, i) => {
    const g = halKutlesi(y, i, 'uzak');
    if (!g) return;
    g.rotateY(ryForBearing(y.bearing));
    g.computeBoundingBox();
    b.union(g.boundingBox!);
    g.dispose();
  });
  const k: Kutu = b.isEmpty() ? [-30, 0, -30, 30, 30, 30] : [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z];
  kutular.set(y.id, k);
  return k;
}
