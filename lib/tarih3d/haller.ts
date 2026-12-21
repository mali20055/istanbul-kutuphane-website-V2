// Hâl anahtarı (Faz 4, K-64): simge yapıların dönem dönem hâlleri. Her hâl bir yılda başlar, bir sonraki hâle kadar
// sürer; kartı (lib/tarih3d/kanit.ts) yıl aralığıyla buradan üretilir. Dönem kaydırıcısı ve ileride bütün dönem
// sahneleri yapıyı `halAt(yapi, yil)` ile seçer. Ölçüler ve yıllar araştırma 08 §5 ve Vikipedi (İng.) maddelerinden
// (20 Ara 2026'da okundu); doğrulanmayan ayrıntı kartta “güçlü tahmin”, “temsilî” ya da “bilinmiyor” diye yazılıdır.
import { Box3, type BufferGeometry } from 'three';
import { ayrintiyla, ryForBearing, type Lod } from './kit';
import { lookOf, type Card, type Claim, type Evidence, type SourceRef, type Tartisma } from './kanit';
import { SOURCES as KAYNAK_1453 } from './sahne1453';
import { KONUT_KAYNAKLARI } from './konut';
import { SINIFLAR } from './siniflar';
import { toXZ } from './geo';
import { BUGUN_KAYNAKLARI } from './bugun';
import {
  anadoluHisariHal,
  asmaKopru,
  ayasofyaHal,
  besKubbeliKilise,
  buyukSaray,
  cami,
  dolmabahce,
  egikAskiliKopru,
  forum,
  galataHal,
  haydarpasa,
  hipodromHal,
  kizKulesiHal,
  konstantinHal,
  kopru,
  milion,
  rumeliHisari,
  sirkeci,
  topkapi,
  yikinti,
  bedesten,
  beyazitKulesi,
  eskiSaray,
  yedikule,
} from './yapikit';

const wp = (id: string, title: string, slug: string): SourceRef => ({
  id,
  kind: 'modern araştırma',
  title: `Vikipedi (İngilizce): ${title}`,
  date: '2026',
  url: `https://en.wikipedia.org/wiki/${slug}`,
});

const trw = (id: string, title: string, slug: string): SourceRef => ({
  id,
  kind: 'modern araştırma',
  title: `Vikipedi (Türkçe): ${title}`,
  date: '2026',
  url: `https://tr.wikipedia.org/wiki/${slug}`,
});

export const HAL_KAYNAKLARI: Record<string, SourceRef> = {
  ayakta: KAYNAK_1453.ayakta,
  osm: BUGUN_KAYNAKLARI.osm,
  gem15: BUGUN_KAYNAKLARI.gem15,
  a08: KAYNAK_1453.a08,
  clavijo: KAYNAK_1453.clavijo,
  ...KONUT_KAYNAKLARI,
  wpAyasofya: wp('wpAyasofya', 'Hagia Sophia', 'Hagia_Sophia'),
  wpGalata: wp('wpGalata', 'Galata Tower', 'Galata_Tower'),
  wpKizKulesi: wp('wpKizKulesi', "Maiden's Tower", 'Maiden%27s_Tower'),
  wpKopru: wp('wpKopru', 'Galata Bridge', 'Galata_Bridge'),
  wpSultanahmet: wp('wpSultanahmet', 'Blue Mosque, Istanbul', 'Blue_Mosque,_Istanbul'),
  wpYeniCami: wp('wpYeniCami', 'New Mosque, Istanbul', 'New_Mosque,_Istanbul'),
  wpSuleymaniye: wp('wpSuleymaniye', 'Süleymaniye Mosque', 'S%C3%BCleymaniye_Mosque'),
  wpKonstantin: wp('wpKonstantin', 'Column of Constantine', 'Column_of_Constantine'),
  wpRumeli: wp('wpRumeli', 'Rumelihisarı', 'Rumelihisar%C4%B1'),
  wpAnadolu: wp('wpAnadolu', 'Anadoluhisarı', 'Anadoluhisar%C4%B1'),
  wpTopkapi: wp('wpTopkapi', 'Topkapı Palace', 'Topkap%C4%B1_Palace'),
  wpDolmabahce: wp('wpDolmabahce', 'Dolmabahçe Palace', 'Dolmabah%C3%A7e_Palace'),
  wpBuyukSaray: wp('wpBuyukSaray', 'Great Palace of Constantinople', 'Great_Palace_of_Constantinople'),
  wpMilion: wp('wpMilion', 'Milion', 'Milion'),
  wpForum: wp('wpForum', 'Forum of Constantine', 'Forum_of_Constantine'),
  wpBayezid: wp('wpBayezid', 'Bayezid II Mosque, Istanbul', 'Bayezid_II_Mosque,_Istanbul'),
  wpSehzade: wp('wpSehzade', 'Şehzade Mosque', '%C5%9Eehzade_Mosque'),
  wpRustem: wp('wpRustem', 'Rüstem Pasha Mosque', 'R%C3%BCstem_Pasha_Mosque'),
  wpMihrimah: wp('wpMihrimah', 'Mihrimah Sultan Mosque (Edirnekapı)', 'Mihrimah_Sultan_Mosque_(Edirnekap%C4%B1)'),
  wpYedikule: wp('wpYedikule', 'Yedikule Fortress', 'Yedikule_Fortress'),
  wpEskiSaray: wp('wpEskiSaray', 'Eski Saray', 'Eski_Saray'),
  wpBeyazitKulesi: wp('wpBeyazitKulesi', 'Beyazıt Tower', 'Beyaz%C4%B1t_Tower'),
  wpUniversite: wp('wpUniversite', 'Istanbul University', 'Istanbul_University'),
  wpEyup: wp('wpEyup', 'Eyüp Sultan Mosque', 'Ey%C3%BCp_Sultan_Mosque'),
  wpKapaliCarsi: wp('wpKapaliCarsi', 'Grand Bazaar, Istanbul', 'Grand_Bazaar,_Istanbul'),
  wpBogazici: wp('wpBogazici', 'Bosphorus Bridge', 'Bosphorus_Bridge'),
  wpFsm: wp('wpFsm', 'Fatih Sultan Mehmet Bridge', 'Fatih_Sultan_Mehmet_Bridge'),
  wpHalicMetro: wp('wpHalicMetro', 'Golden Horn Metro Bridge', 'Golden_Horn_Metro_Bridge'),
  trHalicMetro: trw('trHalicMetro', 'Haliç Metro Köprüsü', 'Hali%C3%A7_Metro_K%C3%B6pr%C3%BCs%C3%BC'),
  wpAtaturk: wp('wpAtaturk', 'Atatürk Bridge', 'Atat%C3%BCrk_Bridge'),
  trAtaturk: trw('trAtaturk', 'Atatürk Köprüsü', 'Atat%C3%BCrk_K%C3%B6pr%C3%BCs%C3%BC'),
  wpSirkeci: wp('wpSirkeci', 'Sirkeci railway station', 'Sirkeci_railway_station'),
  trSirkeci: trw('trSirkeci', 'Sirkeci Garı', 'Sirkeci_Gar%C4%B1'),
  wpHaydarpasa: wp('wpHaydarpasa', 'Haydarpaşa railway station', 'Haydarpa%C5%9Fa_railway_station'),
  trHaydarpasa: trw('trHaydarpasa', 'Haydarpaşa Garı', 'Haydarpa%C5%9Fa_Gar%C4%B1'),
  a24: {
    id: 'a24',
    kind: 'modern araştırma',
    title: 'Sitenin araştırması: Salacak’tan silüet, yapıların açısı, uzaklığı ve yüksekliği (docs/arastirma/istanbul-tarihi.md §24)',
    date: '2026',
  },
  wikidata: {
    id: 'wikidata',
    kind: 'modern araştırma',
    title: 'Wikidata yer listesi (public/tarih3d/katman/yerler.json, Faz 5): kulelerin ve kapıların koordinatları',
    date: '2026',
    url: 'https://www.wikidata.org',
  },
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
  /** Uzmanların anlaşmadığı soru ve bizim seçimimiz (Faz 14, kartta “Tartışma”). */
  tartisma?: Tartisma;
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
  /**
   * Eşlik eden yapılar: vitrinde aynı yıldaki hâlleriyle birlikte gösterilir (ör. forumun ortasındaki sütun ayrı bir
   * yapıdır; şehir sahnesinde iki kez çizilmesin diye forumun kütlesine katılmaz).
   */
  eslik?: string[];
  /** Vitrin kamerasının yapıya baktığı yön (derece, kuzeyden saat yönünde); verilmezse 205. Uzun yapılar yandan görünsün. */
  kamera?: number;
  /**
   * Sınıf örneği (siniflar.ts: sıradan ev, mahalle dokusu): kartı sınıf kartıdır, yeri yalnız etikettir; şehir
   * sahneleri bunu bir yere koymaz.
   */
  sinif?: boolean;
  /** Olay listesinde kameranın yapıya uzaklığını belirleyen yarıçap (m); verilmezse 160. Uzun köprülerde büyük. */
  yaricap?: number;
  /**
   * Yakın plan modeli var (Faz 18, K-79): yaklaşınca pencereli, alemli ayrıntılı kütle. Yalnız biçimi ayakta ya da
   * belgeli hâllerde kullanılır (`yakinPlanUygun`); öbür hâller yakın ayrıntıda kalır.
   */
  yakinPlan?: boolean;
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
  yakinPlan: true,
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
  yakinPlan: true,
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
  // Faz 13: bugünkü köprünün OpenStreetMap hattından (orta nokta ve yön; eskiden 41.0199, 28.9735, 16°)
  lat: 41.02001,
  lon: 28.97318,
  bearing: 29,
  kamera: 119,
  yaricap: 280,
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
        { aspect: 'yer', level: 'ayakta', sources: ['ayakta', 'osm'], why: 'Yapı ayakta; hattı ve yönü OpenStreetMap’ten.' },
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
  yakinPlan: true,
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
        { aspect: 'yükseklik', level: 'temsilî', sources: ['a08', 'a24'], why: 'Kubbe boyu ve minare sayısı doğrulanmadı; minareler silüet şemasındaki 58 m.' },
      ],
      uret: () => cami({ D: 26, tepe: 44, yarim: 1, minare: { duzen: 'on', h: 58, serefe: 2 }, avlu: true }),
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
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['a08', 'a24'], why: 'Kubbe ve minare boyu doğrulanmadı; minareler silüet şemasındaki 58 m.' },
      ],
      uret: () => cami({ D: 26, tepe: 44, yarim: 4, minare: { duzen: 'on', h: 58, serefe: 2 }, avlu: true }),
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
  yakinPlan: true,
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
  yakinPlan: true,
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
  yakinPlan: true,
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
      claims: [
        konstantinYer,
        { aspect: 'biçim', level: 'belgeli', sources: ['wpKonstantin', 'wpForum'], why: 'Kayıp belgeli. Yılı kaynaklarda farklı: sütun maddesi 1106, forum maddesi 1150 diyor.' },
      ],
      tartisma: {
        soru: 'Heykel hangi yıl düştü?',
        gorusler: [
          { ad: '1106', ozet: 'Sütunun maddesi: 1106’daki fırtına heykeli ve üç üst tamburu düşürdü.', sources: ['wpKonstantin'] },
          { ad: '1150', ozet: 'Forumun maddesi heykelin düşüşünü 1150’ye koyar.', sources: ['wpForum'] },
        ],
        secim: 'Sahne heykeli 1106’da düşürür; haç ~1150’de gelir. İki kaynak aynı ansiklopedinin iki maddesi: biri yanlış olmalı.',
      },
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

// ---------------------------------------------------------------- Faz 4b: hisarlar

const RUMELI: YapiTanim = {
  id: 'rumelihisari',
  kamera: 140, // denizden
  ad: 'Rumeli Hisarı',
  lat: 41.08513,
  lon: 29.05628,
  bearing: 20,
  haller: [
    {
      yil: 1452,
      ad: 'Fetihten önce',
      durum: 'yeni',
      ozet: 'II. Mehmed’in 15 Nisan 1452’de başlattığı hisar: Boğaz’ın en dar yerinde üç büyük kule, aralarında sur ve on üç burç. Kulelerin üstünde kurşun kaplı ahşap külahlar vardı.',
      claims: [
        yer(['ayakta', 'wpRumeli']),
        { aspect: 'yükseklik', level: 'ayakta', sources: ['wpRumeli'], why: 'Kuleler: Sarıca Paşa 28 m (Ø 23,30), Halil Paşa 22 m (on iki köşeli, Ø 23,30), Zağanos Paşa 21 m (Ø 26,70).' },
        { aspect: 'plan', level: 'güçlü tahmin', sources: ['wpRumeli', 'ayakta'], why: 'Sur 250 m × 50–125 m; çizgisi ve burçların yerleri sadeleştirildi, yamacın eğimi gösterilmiyor.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpRumeli'], why: 'Külahlar belgeli; boyları ve biçimleri temsilî.' },
      ],
      uret: () => rumeliHisari('kulahli'),
    },
    {
      yil: 1746,
      ad: 'Yangın',
      durum: 'yıpranmış',
      ozet: '1746 yangını iki ana kulenin ahşap kısımlarını yaktı. Hisar zamanla bir mahalleyle doldu.',
      claims: [
        yer(['ayakta', 'wpRumeli']),
        { aspect: 'biçim', level: 'temsilî', sources: ['wpRumeli'], why: 'Hangi iki kulenin yandığı kaynakta yok; Halil Paşa Kulesi’nin külahı duruyor gösterildi.' },
      ],
      uret: () => rumeliHisari('yanik'),
    },
    {
      yil: 1958,
      ad: 'Onarım ve müze',
      durum: 'bakımlı',
      ozet: 'İçindeki evler 1953’te boşaltıldı; 16 Mayıs 1955 – 29 Mayıs 1958 arasında kapsamlı onarım yapıldı. 1960’tan beri müze. Külahlar yeniden yapılmadı.',
      claims: [
        yer(['ayakta', 'wpRumeli']),
        { aspect: 'yükseklik', level: 'ayakta', sources: ['wpRumeli'], why: 'Kule ölçüleri yayımlanmış.' },
        { aspect: 'plan', level: 'güçlü tahmin', sources: ['wpRumeli', 'ayakta'], why: 'Sur çizgisi sadeleştirildi.' },
      ],
      uret: () => rumeliHisari('onarim'),
      tepe: 28,
    },
  ],
};

const ANADOLU: YapiTanim = {
  id: 'anadoluhisari',
  ad: 'Anadolu Hisarı',
  lat: 41.08262,
  lon: 29.06705,
  bearing: 15,
  haller: [
    {
      yil: 1394,
      ad: 'Bayezid’in kulesi',
      durum: 'yeni',
      ozet: 'I. Bayezid’in 1393–94’te yaptırdığı hisar: 25 m yüksekliğinde kare bir kule, çevresinde düzensiz beşgen bir sur ve köşelerinde beş burç.',
      claims: [
        yer(['ayakta', 'wpAnadolu']),
        { aspect: 'yükseklik', level: 'belgeli', sources: ['wpAnadolu'], why: 'Kule 25 m, kare.' },
        { aspect: 'plan', level: 'temsilî', sources: ['wpAnadolu'], why: 'Kulenin tabanı ve surun ölçüleri kaynakta yok.' },
      ],
      uret: () => anadoluHisariHal(false),
      tepe: 25,
    },
    {
      yil: 1452,
      yaklasik: true,
      ad: 'Fatih’in eklemeleri',
      durum: 'bakımlı',
      ozet: 'II. Mehmed hisarı 2 m kalınlığında bir duvarla güçlendirdi, üç burç, depo ve konutlar ekletti. Hisarın alanı bugün ~7.000 m².',
      claims: [
        yer(['ayakta', 'wpAnadolu']),
        { aspect: 'plan', level: 'temsilî', sources: ['wpAnadolu'], why: 'Eklemelerin yılı ve yerleri kaynakta yok; Rumeli Hisarı’yla aynı yıllar varsayıldı.' },
      ],
      uret: () => anadoluHisariHal(true),
    },
    {
      yil: 1993,
      ad: 'Onarım',
      durum: 'bakımlı',
      ozet: 'Kültür Bakanlığı 1991–93’te onardı; İstanbul Büyükşehir Belediyesi’nin onarımı 2021’de başladı.',
      claims: [yer(['ayakta', 'wpAnadolu']), { aspect: 'plan', level: 'temsilî', sources: ['wpAnadolu'], why: 'Ölçüler kaynakta yok.' }],
      uret: () => anadoluHisariHal(true),
    },
  ],
};

// ---------------------------------------------------------------- Faz 4b: saraylar

const topkapiPlan: Claim = { aspect: 'plan', level: 'güçlü tahmin', sources: ['wpTopkapi', 'ayakta'], why: 'Avluların sırası belgeli; yerleri bugünkü saraydan kabaca, ölçüler sadeleştirildi.' };
const topkapiBoy: Claim = { aspect: 'yükseklik', level: 'temsilî', sources: ['wpTopkapi'], why: 'Kaynakta yükseklik yok; Adalet Kulesi sarayın en yüksek yapısı diye anılır.' };

const TOPKAPI: YapiTanim = {
  id: 'topkapi',
  kamera: 150, // Marmara yanından, ekseni yandan
  ad: 'Topkapı Sarayı',
  // yerel köken Bab-ı Hümayun; eksen Sarayburnu'na doğru
  lat: 41.0093,
  lon: 28.9812,
  bearing: 35,
  haller: [
    {
      yil: 1465,
      ad: 'Fatih’in sarayı',
      durum: 'yeni',
      ozet: 'II. Mehmed’in 1459’da başlattığı saray (1465’te bitti): Bab-ı Hümayun’dan Sarayburnu’na art arda avlular, kapılar ve köşkler.',
      claims: [yer(['ayakta', 'wpTopkapi']), topkapiPlan, topkapiBoy, { aspect: 'biçim', level: 'temsilî', sources: ['wpTopkapi'], why: 'İlk Divan ve kulenin biçimi bilinmiyor.' }],
      uret: () => topkapi('ilk'),
    },
    {
      yil: 1529,
      ad: 'Kanuni’nin Divan’ı',
      durum: 'bakımlı',
      ozet: 'I. Süleyman 1527–29’da Divan’ı ve Adalet Kulesi’ni yenileyip büyüttü. Harem bu yüzyılda büyüdü.',
      claims: [yer(['ayakta', 'wpTopkapi']), topkapiPlan, topkapiBoy, { aspect: 'biçim', level: 'temsilî', sources: ['wpTopkapi'], why: 'Harem’in büyüme evreleri gösterilmedi.' }],
      uret: () => topkapi('suleyman'),
    },
    {
      yil: 1574,
      ad: 'Sinan’ın mutfakları',
      durum: 'bakımlı',
      ozet: '1574 yangınından sonra Mimar Sinan mutfakları yeniden yaptı: on kubbeli yapı, iki sıra hâlinde yirmi geniş baca.',
      claims: [
        yer(['ayakta', 'wpTopkapi']),
        topkapiPlan,
        topkapiBoy,
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpTopkapi', 'ayakta'], why: 'Baca ve kubbe sayıları belgeli; ölçüleri temsilî.' },
      ],
      uret: () => topkapi('sinan'),
    },
    {
      yil: 1825,
      ad: 'Adalet Kulesi’nin feneri',
      durum: 'bakımlı',
      ozet: 'II. Mahmud 1825’te Adalet Kulesi’nin fenerini yeniden yaptırdı. Saray 1856’da Dolmabahçe’ye taşındı; bugün müze.',
      claims: [yer(['ayakta', 'wpTopkapi']), topkapiPlan, topkapiBoy, { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpTopkapi', 'ayakta'], why: 'Bugünkü kule; fenerin biçimi sadeleştirildi.' }],
      uret: () => topkapi('mahmud'),
    },
  ],
};

const DOLMABAHCE: YapiTanim = {
  id: 'dolmabahce',
  kamera: 150, // denizden
  ad: 'Dolmabahçe Sarayı',
  lat: 41.0391,
  lon: 29.0005,
  bearing: 40,
  haller: [
    {
      yil: 1853,
      ad: 'Yeni saray',
      durum: 'yeni',
      ozet: 'Abdülmecid’in 1843–53’te yaptırdığı saray: 285 oda, 46 salon. Ortadaki Muayede (tören) Salonu’nun kubbesi 36 m yükseklikte. Saray 1856’da sarayın asıl yeri oldu.',
      claims: [
        yer(['ayakta', 'wpDolmabahce']),
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['wpDolmabahce'], why: 'Tören Salonu’nun kubbesi 36 m; öteki blokların boyu temsilî.' },
        { aspect: 'plan', level: 'güçlü tahmin', sources: ['wpDolmabahce', 'ayakta'], why: 'Üç bölüm (Mabeyn, Muayede, Harem) sırası belgeli; cephe uzunluğu kaynakta yok.' },
      ],
      uret: () => dolmabahce(false),
      tepe: 36,
    },
    {
      yil: 1895,
      ad: 'Saat kulesi',
      durum: 'bakımlı',
      ozet: 'II. Abdülhamid’in yaptırdığı, Sarkis Balyan’ın tasarladığı saat kulesi 1890–95’te eklendi.',
      claims: [
        yer(['ayakta', 'wpDolmabahce']),
        { aspect: 'yükseklik', level: 'temsilî', sources: ['wpDolmabahce'], why: 'Saat kulesinin boyu kaynakta yok.' },
        { aspect: 'plan', level: 'güçlü tahmin', sources: ['wpDolmabahce', 'ayakta'], why: 'Kütle sadeleştirildi.' },
      ],
      uret: () => dolmabahce(true),
    },
  ],
};

const buyukSarayBicim: Claim = { aspect: 'biçim', level: 'bilinmiyor', sources: ['wpBuyukSaray'], why: 'Köşklerin çoğunun yeri ve biçimi bilinmiyor; alanın dörtte birinden azı kazıldı. Yalnız ölçek gösteriliyor.' };
const buyukSarayPlan: Claim = { aspect: 'plan', level: 'güçlü tahmin', sources: ['wpBuyukSaray'], why: 'Altı teras, ~16 ha, Hipodrom’dan kıyıya ~33 m iniş belgeli; teras sınırları temsilî.' };

const buyukSarayTartisma: Tartisma = {
  soru: 'Sarayın köşkleri nerede, nasıldı?',
  gorusler: [
    {
      ad: 'Kazıdan bilinen',
      ozet: 'Alanın dörtte birinden azı kazıldı: Mozaik Müzesi’ndeki revaklı avlu ve Bukoleon’un deniz cephesi gibi parçalar.',
      sources: ['wpBuyukSaray'],
    },
    {
      ad: 'Metinden bilinen',
      ozet: 'X. yüzyılın Törenler Kitabı köşklerin adlarını ve tören yolunu verir; köşkleri haritaya yerleştiren çizimler araştırmacıdan araştırmacıya değişir.',
      sources: ['wpBuyukSaray'],
    },
  ],
  secim: 'Köşkleri çizmedik: yalnız sarayın ölçeğini ve kıyıya inen teraslarını gösteriyoruz.',
};

const BUYUKSARAY: YapiTanim = {
  id: 'buyuksaray',
  ad: 'Büyük Saray',
  lat: 41.0045,
  lon: 28.9775,
  bearing: 150,
  son: 1609,
  haller: [
    {
      yil: 330,
      ad: 'Konstantin’in sarayı',
      durum: 'yeni',
      ozet: 'Konstantin şehri yeniden kurarken Hipodrom’un yanında bir saray planladı. İmparatorlar sonraki yüzyıllarda sarayı defalarca büyüttü.',
      claims: [{ aspect: 'yer', level: 'belgeli', sources: ['wpBuyukSaray'], why: 'Hipodrom ile kıyı arasında; kalıntıları kazıldı.' }, buyukSarayPlan, buyukSarayBicim],
      tartisma: buyukSarayTartisma,
      uret: () => buyukSaray('kurulus'),
    },
    {
      yil: 532,
      ad: 'Justinianus’un yenilemesi',
      durum: 'yeni',
      ozet: 'Nika ayaklanmasından (532) sonra Justinianus sarayı yeniden yaptırdı. Saray 1081’e kadar imparatorların asıl konutu kaldı.',
      claims: [{ aspect: 'yer', level: 'belgeli', sources: ['wpBuyukSaray'], why: 'Kalıntıları kazıldı.' }, buyukSarayPlan, buyukSarayBicim],
      tartisma: buyukSarayTartisma,
      uret: () => buyukSaray('saray'),
    },
    {
      yil: 1261,
      ad: 'Terk',
      durum: 'harabe',
      ozet: 'İmparatorlar 1081’den sonra Blakhernai’yi yeğledi; Palaiologoslar 1261’den sonra Büyük Saray’ı büyük ölçüde terk etti. II. Mehmed 1453’te sarayı harap ve terk edilmiş buldu.',
      claims: [{ aspect: 'yer', level: 'belgeli', sources: ['wpBuyukSaray'], why: 'Kalıntıları kazıldı.' }, buyukSarayPlan, buyukSarayBicim],
      tartisma: buyukSarayTartisma,
      uret: () => buyukSaray('harap'),
    },
  ],
};

// ---------------------------------------------------------------- Faz 4b: Milion ve Konstantin Forumu

const MILION: YapiTanim = {
  id: 'milion',
  ad: 'Milion',
  lat: 41.0084,
  lon: 28.9776,
  bearing: 0,
  haller: [
    {
      yil: 330,
      ad: 'Sıfır noktası',
      durum: 'yeni',
      ozet: 'İmparatorluğun yollarının ölçüldüğü sıfır noktası. Konstantin, Septimius Severus’un mil taşını dört ayaklı, kubbeli bir kemere (tetrapylon) çevirdi.',
      claims: [
        { aspect: 'yer', level: 'belgeli', sources: ['wpMilion'], why: 'Ayasofya meydanının kuzey köşesinde; temelleri 1967–68’de kazıldı.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpMilion'], why: 'Kubbeli tetrapylon belgeli; canlandırmada ~14,6 m genişlik.' },
        { aspect: 'yükseklik', level: 'temsilî', sources: ['wpMilion'], why: 'Boyu kaynakta yok.' },
      ],
      uret: () => milion('tam'),
    },
    {
      yil: 1500,
      yaklasik: true,
      ad: 'Ortadan kalktı',
      durum: 'harabe',
      ozet: 'Milion 16. yüzyılın başına kadar ortadan kalktı; yakındaki su yolunun genişletilmesi ve oraya yapılan su kulesi yüzünden olabilir.',
      claims: [{ aspect: 'yer', level: 'belgeli', sources: ['wpMilion'], why: 'Yeri kazıyla bilinir.' }, { aspect: 'biçim', level: 'belgeli', sources: ['wpMilion'], why: 'Yapı yok.' }],
    },
    {
      yil: 1968,
      ad: 'Kalıntı',
      durum: 'harabe',
      ozet: '1967–68 kazılarında temeller ve bir parça bulundu; parça ayak olarak yeniden dikildi.',
      claims: [{ aspect: 'yer', level: 'ayakta', sources: ['wpMilion', 'ayakta'], why: 'Parça yerinde duruyor.' }, { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpMilion'], why: 'Ölçüsü temsilî.' }],
      uret: () => milion('kalinti'),
    },
  ],
};

const forumBicim: Claim = { aspect: 'biçim', level: 'temsilî', sources: ['wpForum'], why: 'Yuvarlak plan ve iki kapı belgeli; çapı, revakları ve kapıların biçimi kaynakta yok (~110 m gösteriliyor).' };

const FORUM: YapiTanim = {
  id: 'forum',
  ad: 'Konstantin Forumu',
  lat: 41.00869,
  lon: 28.97134,
  bearing: 0,
  eslik: ['konstantin'],
  haller: [
    {
      yil: 330,
      ad: 'Yuvarlak forum',
      durum: 'yeni',
      ozet: 'Şehrin kuruluşunda yapılan yuvarlak forum: doğuda ve batıda iki anıtsal kapı, ortada Konstantin Sütunu (sütun ayrı yapı olarak gösteriliyor).',
      claims: [{ aspect: 'yer', level: 'belgeli', sources: ['wpForum', 'ayakta'], why: 'Ortadaki sütun bugün ayakta.' }, forumBicim],
      uret: () => forum('tam'),
    },
    {
      yil: 1204,
      ad: 'Yağmadan sonra',
      durum: 'harabe',
      ozet: 'Forum 1203’e kadar neredeyse bozulmadan durdu. Haçlıların 1203’te çıkardığı yangın onu yaktı; 1204 yağmasında heykeller eritildi.',
      claims: [{ aspect: 'yer', level: 'belgeli', sources: ['wpForum', 'ayakta'], why: 'Sütun ayakta.' }, forumBicim],
      uret: () => forum('harap'),
    },
    {
      yil: 1500,
      yaklasik: true,
      ad: 'Yalnız sütun',
      durum: 'harabe',
      ozet: 'Forumun ne zaman büsbütün ortadan kalktığı bilinmiyor; vitrin bu tarihten sonra yalnız sütunu gösteriyor. Forumdan geldiği sanılan bir kilit taşı İstanbul Arkeoloji Müzesi’nde.',
      claims: [
        { aspect: 'yer', level: 'belgeli', sources: ['wpForum', 'ayakta'], why: 'Sütun ayakta.' },
        { aspect: 'biçim', level: 'bilinmiyor', sources: ['wpForum'], why: 'Forumun yok oluş tarihi kaynakta yok; yıl temsilî.' },
      ],
    },
  ],
};

// ---------------------------------------------------------------- Faz 12: Fatih'in şehri ve Sinan'ın silüeti

const BAYEZID: YapiTanim = {
  id: 'bayezid',
  ad: 'Bayezid Camii',
  lat: 41.01028,
  lon: 28.96528,
  bearing: 151,
  haller: [
    {
      yil: 1506,
      ad: 'II. Bayezid’in camisi',
      durum: 'yeni',
      ozet: '1501–06’da yapıldı: 16,78 m çaplı kubbe (dıştan 44 m), kıble ve giriş ekseninde iki yarım kubbe; iki minare tabhane kanatlarının uçlarında.',
      claims: [
        yer(['ayakta', 'wpBayezid']),
        { aspect: 'yükseklik', level: 'belgeli', sources: ['wpBayezid'], why: 'Kubbe dıştan 44 m; minarelerin boyu kaynakta yok (silüet şemasındaki 58 m kullanıldı).' },
        { aspect: 'plan', level: 'belgeli', sources: ['wpBayezid', 'ayakta'], why: 'İki yarım kubbe ve kanat uçlarındaki iki minare belgeli; kanatların ölçüsü sadeleştirildi.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['ayakta', 'a24'], why: 'Kütle bugünkü yapıdan; şerefe sayısı ve minare boyu doğrulanmadı.' },
      ],
      uret: () => cami({ D: 16.78, tepe: 44, yarim: 2, minare: { duzen: 'kanat', h: 58, serefe: 1, x: 36 }, avlu: true }),
    },
  ],
};

const SEHZADE: YapiTanim = {
  id: 'sehzade',
  ad: 'Şehzade Camii',
  lat: 41.01379,
  lon: 28.95718,
  bearing: 151,
  yakinPlan: true,
  haller: [
    {
      yil: 1548,
      ad: 'Sinan’ın ilk selatin camisi',
      durum: 'yeni',
      ozet: 'Sinan 1543–48’de yaptı: 19 m çaplı, 37 m yüksekliğinde kubbe, dört yarım kubbe; ikişer şerefeli iki minare, 55 m.',
      claims: [
        yer(['ayakta', 'wpSehzade']),
        { aspect: 'yükseklik', level: 'ayakta', sources: ['wpSehzade'], why: 'Kubbe 37 m, minareler 55 m.' },
        { aspect: 'biçim', level: 'belgeli', sources: ['ayakta', 'wpSehzade'], why: 'Dört yarım kubbe ve köşelerde dört küçük kubbe; kütle sadeleştirildi.' },
      ],
      uret: () => cami({ D: 19, tepe: 37, yarim: 4, minare: { duzen: 'on', h: 55, serefe: 2 }, avlu: true }),
      tepe: 55,
    },
  ],
};

const RUSTEMPASA: YapiTanim = {
  id: 'rustempasa',
  ad: 'Rüstem Paşa Camii',
  lat: 41.01759,
  lon: 28.96874,
  bearing: 151,
  haller: [
    {
      yil: 1563,
      ad: 'Dükkânların üstünde',
      durum: 'yeni',
      ozet: 'Sinan’ın 1561–63’te yaptığı küçük cami; kira gelirleri camiyi yaşatan tonozlu dükkânların üstünde, yüksek bir terasta. Yarım kubbeler köşegenlerde; tek minare.',
      claims: [
        yer(['ayakta', 'wpRustem']),
        { aspect: 'plan', level: 'belgeli', sources: ['wpRustem'], why: 'Dükkânların üstündeki teras ve tek minare belgeli.' },
        { aspect: 'yükseklik', level: 'temsilî', sources: ['a24'], why: 'Terasın, kubbenin ve minarenin boyu kaynakta yok; silüet şemasındaki boylar kullanıldı.' },
        { aspect: 'biçim', level: 'temsilî', sources: ['wpRustem'], why: 'Köşegendeki dört yarım kubbe maket kitinde yok; kubbe yalnız.' },
      ],
      uret: () => cami({ D: 15, tepe: 23, yarim: 0, minare: { duzen: 'tek', h: 33, serefe: 1 }, kaide: 5 }),
    },
  ],
};

const MIHRIMAH: YapiTanim = {
  id: 'mihrimah',
  ad: 'Mihrimah Sultan Camii (Edirnekapı)',
  lat: 41.02916,
  lon: 28.93584,
  bearing: 151,
  yakinPlan: true,
  haller: [
    {
      yil: 1570,
      yaklasik: true,
      ad: 'Altıncı tepede',
      durum: 'yeni',
      ozet: 'Sinan ~1563–70’te şehrin en yüksek tepesine, Edirnekapı’ya yaptı: 20 m çaplı, 37 m yüksekliğinde tek kubbe, ince uzun tek minare.',
      claims: [
        yer(['ayakta', 'wpMihrimah']),
        { aspect: 'yükseklik', level: 'belgeli', sources: ['wpMihrimah'], why: 'Kubbe 37 m; minarenin boyu kaynakta yok (silüet şemasındaki 50 m kullanıldı).' },
        { aspect: 'biçim', level: 'belgeli', sources: ['ayakta', 'wpMihrimah'], why: 'Yarım kubbesiz tek kubbe; kütle sadeleştirildi.' },
      ],
      uret: () => cami({ D: 20, tepe: 37, yarim: 0, minare: { duzen: 'tek', h: 50, serefe: 1 } }),
    },
  ],
};

const eyupBicim: Claim = { aspect: 'biçim', level: 'temsilî', sources: ['wpEyup'], why: 'Kubbenin ölçüsü kaynakta yok; kütle temsilî.' };

const EYUP: YapiTanim = {
  id: 'eyup',
  ad: 'Eyüp Sultan Camii',
  lat: 41.04795,
  lon: 28.93379,
  bearing: 151,
  haller: [
    {
      yil: 1458,
      ad: 'Fatih’in külliyesi',
      durum: 'yeni',
      ozet: 'Fetihten beş yıl sonra, 1458’de Ebû Eyyûb el-Ensârî’nin türbesinin yanına yapılan ilk Osmanlı külliyesi.',
      claims: [yer(['ayakta', 'wpEyup']), { aspect: 'plan', level: 'bilinmiyor', sources: ['wpEyup'], why: 'İlk caminin planı ve ölçüsü bilinmiyor.' }, eyupBicim],
      overallCap: 'temsilî',
      uret: () => cami({ D: 14, tepe: 26, yarim: 0, minare: { duzen: 'on', h: 40, serefe: 1 }, avlu: true }),
    },
    {
      yil: 1798,
      ad: 'Yıkılıp yeniden',
      durum: 'yapım hâlinde',
      ozet: 'III. Selim 1798’de minareler dışında bütün yapıyı yıktırıp yeniden yaptırdı.',
      claims: [yer(['ayakta', 'wpEyup']), { aspect: 'biçim', level: 'temsilî', sources: ['wpEyup'], why: 'Yapımın aşaması temsilî; minareler ayakta kaldı.' }],
      uret: () => cami({ D: 14, tepe: 26, yarim: 4, minare: { duzen: 'on', h: 40, serefe: 1 }, yapim: 0.5 }),
    },
    {
      yil: 1800,
      ad: 'Bugünkü cami',
      durum: 'yeni',
      ozet: '1800’de biten bugünkü cami: yarım kubbelerle çevrili merkezî kubbe; iki minare eski biçimlerinde (1822’de biri yeniden yapıldı).',
      claims: [yer(['ayakta', 'wpEyup']), { aspect: 'plan', level: 'ayakta', sources: ['ayakta', 'wpEyup'], why: 'Bugünkü yapı.' }, eyupBicim],
      uret: () => cami({ D: 14, tepe: 26, yarim: 4, minare: { duzen: 'on', h: 40, serefe: 1 }, avlu: true }),
    },
  ],
};

const YEDIKULE: YapiTanim = {
  id: 'yedikule',
  ad: 'Yedikule',
  lat: 40.99316,
  lon: 28.92336,
  bearing: 180,
  haller: [
    {
      yil: 1458,
      ad: 'Yedi kuleli iç kale',
      durum: 'yeni',
      ozet: 'II. Mehmed 1458’de Altınkapı’nın arkasına üç yuvarlak kule ekleyerek beşgen bir iç kale kurdu; Bizans’tan iki sur kulesi ve Altınkapı’nın iki pilonu kaldı. Hazine, sonra zindan.',
      claims: [
        yer(['ayakta', 'wpYedikule']),
        { aspect: 'plan', level: 'güçlü tahmin', sources: ['wpYedikule', 'wikidata'], why: 'Beşgen plan ve yedi kule belgeli; kulelerin yerleri Wikidata noktalarından, köşe kuleleri batı surunun uzantısında.' },
        { aspect: 'yükseklik', level: 'temsilî', sources: ['wpYedikule'], why: 'Kulelerin ve surların boyu kaynakta yok.' },
      ],
      uret: () => yedikule(),
    },
  ],
};

const ESKISARAY: YapiTanim = {
  id: 'eskisaray',
  ad: 'Eski Saray',
  lat: 41.013,
  lon: 28.96425,
  bearing: 180,
  eslik: ['beyazitkulesi'],
  haller: [
    {
      yil: 1458,
      ad: 'Fatih’in ilk sarayı',
      durum: 'yeni',
      ozet: 'Fetihten hemen sonra başlayan, 1458’de biten ilk Osmanlı sarayı (Dukas ve Kritovulos 1455 der). Evliya Çelebi kurşun örtülü dikdörtgen bir surla çevrili olduğunu yazar.',
      claims: [
        { aspect: 'yer', level: 'belgeli', sources: ['wpEskiSaray', 'wpUniversite'], why: 'Süleymaniye ile Bayezid Camii arasında, bugünkü İstanbul Üniversitesi’nin yerinde.' },
        { aspect: 'plan', level: 'temsilî', sources: ['wpEskiSaray'], why: 'Dikdörtgen sur belgeli; sınırı üniversite alanı kadar gösterildi (Evliya’nın 12.000 arşınlık çevresi doğrulanmadı).' },
        { aspect: 'biçim', level: 'temsilî', sources: ['wpEskiSaray'], why: 'Kurşun örtülü sur belgeli; içteki köşklerin sayısı, yeri ve biçimi temsilî (yalnız ölçek gösteriliyor).' },
      ],
      overallCap: 'temsilî',
      uret: () => eskiSaray('saray'),
    },
    {
      yil: 1687,
      ad: 'Yandı',
      durum: 'harabe',
      ozet: '1687’deki büyük yangında saray hiçbir şey kalmadan yandı ve bir daha yapılmadı.',
      claims: [{ aspect: 'yer', level: 'belgeli', sources: ['wpEskiSaray'], why: 'Yer kesin.' }],
    },
    {
      yil: 1866,
      ad: 'Harbiye Nezareti',
      durum: 'yeni',
      ozet: 'Fransız mimar Bourgerois’nın 1865–66’da bitirdiği ana bina 1879’dan Harbiye Nezareti; 1923’ten sonra Darülfünun’a, bugün İstanbul Üniversitesi’ne verildi.',
      claims: [
        { aspect: 'yer', level: 'ayakta', sources: ['ayakta', 'wpUniversite'], why: 'Bina ayakta.' },
        { aspect: 'biçim', level: 'temsilî', sources: ['wpUniversite'], why: 'Binanın ve çevre duvarının ölçüsü sadeleştirildi.' },
      ],
      uret: () => eskiSaray('nezaret'),
    },
  ],
};

const BEYAZITKULESI: YapiTanim = {
  id: 'beyazitkulesi',
  ad: 'Beyazıt Kulesi',
  lat: 41.01277,
  lon: 28.96486,
  bearing: 180,
  haller: [
    {
      yil: 1749,
      ad: 'Ahşap yangın kulesi',
      durum: 'yeni',
      ozet: 'Beyazıt’taki ilk yangın gözetleme kulesi 1749’da ahşaptan yapıldı.',
      claims: [yer(['wpBeyazitKulesi']), { aspect: 'biçim', level: 'temsilî', sources: ['wpBeyazitKulesi'], why: 'Ahşap kulenin boyu ve biçimi kaynakta yok.' }],
      overallCap: 'temsilî',
      uret: () => beyazitKulesi('ahsap'),
    },
    {
      yil: 1756,
      ad: 'Yandı, yeniden ahşap',
      durum: 'yeni',
      ozet: '1756 Cibali yangınında yandı; yerine yine ahşap bir kule yapıldı (yılı kaynakta yok). 1826’da Yeniçeri Ocağı kaldırılınca çıkan olaylarda bu da, hemen yapılan bir sonraki de yakıldı.',
      claims: [yer(['wpBeyazitKulesi']), { aspect: 'biçim', level: 'temsilî', sources: ['wpBeyazitKulesi'], why: 'Kulelerin boyu ve biçimi kaynakta yok.' }],
      overallCap: 'temsilî',
      uret: () => beyazitKulesi('ahsap'),
    },
    {
      yil: 1828,
      ad: 'Taş kule',
      durum: 'yeni',
      ozet: 'Senekerim Balyan 1828’de kuleyi taştan yaptı: 85 m. Bugün de gözetleme ve hava işareti için kullanılıyor.',
      claims: [
        yer(['ayakta', 'wpBeyazitKulesi']),
        { aspect: 'yükseklik', level: 'ayakta', sources: ['wpBeyazitKulesi'], why: '85 m.' },
        { aspect: 'biçim', level: 'temsilî', sources: ['ayakta'], why: 'Kesit ve katlar sadeleştirildi.' },
      ],
      uret: () => beyazitKulesi('tas'),
      tepe: 85,
    },
  ],
};

const BEDESTEN: YapiTanim = {
  id: 'bedesten',
  ad: 'Cevahir Bedesteni',
  lat: 41.01064,
  lon: 28.96849,
  bearing: 90,
  haller: [
    {
      yil: 1461,
      ad: 'Kapalıçarşı’nın çekirdeği',
      durum: 'yeni',
      ozet: '1455/56 kışında başlayıp 1460/61 kışında biten taş bedesten: 43,30 × 29,50 m; üç sıra beşer göz, her gözde tuğla kubbe. Çarşı çevresinde büyüdü.',
      claims: [
        yer(['ayakta', 'wpKapaliCarsi']),
        { aspect: 'plan', level: 'ayakta', sources: ['wpKapaliCarsi'], why: 'Ölçü ve göz düzeni belgeli; uzun ekseninin yönü temsilî.' },
        { aspect: 'yükseklik', level: 'temsilî', sources: ['wpKapaliCarsi'], why: 'Duvar ve kubbe boyu kaynakta yok.' },
      ],
      uret: () => bedesten(),
    },
  ],
};

// ---------------------------------------------------------------- Faz 13: modern köprüler ve garlar
// Yer ve yön OpenStreetMap hatlarından (orta nokta, uçtan uca yön); ölçüler Vikipedi'den (21 Ara 2026'da okundu).
// Su genişliği araziden denetlendi: Boğaziçi ~1.025 m (kuleler kıyıda), Haliç Metro ~450 m, Atatürk ~480 m.

const yerOsm = (sources: string[] = ['ayakta', 'osm']): Claim => ({ aspect: 'yer', level: 'ayakta', sources, why: 'Yapı ayakta; hattı ve yönü OpenStreetMap’ten ölçüldü.' });

const ATATURK: YapiTanim = {
  id: 'ataturkkoprusu',
  ad: 'Atatürk (Unkapanı) Köprüsü',
  lat: 41.02416,
  lon: 28.96517,
  bearing: 58.5,
  kamera: 148,
  yaricap: 280,
  haller: [
    {
      yil: 1836,
      ad: 'Hayratiye Köprüsü',
      durum: 'yeni',
      ozet: 'II. Mahmud’un yaptırdığı ilk Unkapanı köprüsü: ahşap dubaların üstünde, açılıp kapanabilen, ~400 m uzunluğunda ve 10 m genişliğinde.',
      claims: [
        { aspect: 'yer', level: 'güçlü tahmin', sources: ['wpAtaturk', 'trAtaturk'], why: 'Bugünkü köprünün yerinde; tam hattı yaklaşık.' },
        { aspect: 'plan', level: 'belgeli', sources: ['wpAtaturk', 'trAtaturk'], why: 'Uzunluk ve genişlik iki kaynakta aynı.' },
        { aspect: 'biçim', level: 'temsilî', sources: ['trAtaturk'], why: 'Ahşap dubalar yazılı; duba sayısı ve açılır bölüm gösterilmiyor.' },
      ],
      uret: () => kopru({ L: 400, W: 10, duba: 18, ahsap: true }),
    },
    {
      yil: 1875,
      ad: 'Demir köprü',
      durum: 'yeni',
      ozet: 'Bir Fransız şirketi ahşap köprünün yerine 18 m genişliğinde demir bir köprü yaptı; 1912’ye kadar kullanıldı.',
      claims: [
        { aspect: 'yer', level: 'güçlü tahmin', sources: ['wpAtaturk'], why: 'Hattı yaklaşık.' },
        { aspect: 'plan', level: 'güçlü tahmin', sources: ['wpAtaturk', 'trAtaturk'], why: 'Genişlik iki kaynakta 18 m; uzunluk İngilizce maddede 480 m, Türkçe maddede 780 m. Haliç burada ~480 m geniş, 480 m alındı.' },
        { aspect: 'biçim', level: 'temsilî', sources: ['wpAtaturk'], why: 'Dubalı olup olmadığı yazmıyor; öteki Haliç köprüleri gibi dubalı gösterildi.' },
      ],
      uret: () => kopru({ L: 480, W: 18, duba: 24 }),
    },
    {
      yil: 1912,
      ad: 'Galata’dan taşınan köprü',
      durum: 'yıpranmış',
      ozet: '1912’de yeni Galata Köprüsü açılınca eski (1875) Galata Köprüsü söküldü ve burada yeniden kuruldu. 1936’daki fırtınada hasar gördü.',
      claims: [
        { aspect: 'yer', level: 'güçlü tahmin', sources: ['wpAtaturk'], why: 'Hattı yaklaşık.' },
        { aspect: 'plan', level: 'belgeli', sources: ['wpAtaturk', 'wpKopru'], why: 'Taşınan köprü 480 m uzunluğunda, 14 m genişliğinde ve 24 dubalıydı (Galata Köprüsü maddesi).' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpKopru'], why: 'Dubaların biçimi sadeleştirildi.' },
      ],
      uret: () => kopru({ L: 480, W: 14, duba: 24 }),
    },
    {
      yil: 1936,
      ad: 'Fırtına',
      durum: 'harabe',
      ozet: '1936’daki şiddetli fırtına köprüyü kullanılamaz hâle getirdi; yerine bugünkü köprünün yapımına başlandı.',
      claims: [{ aspect: 'yer', level: 'güçlü tahmin', sources: ['wpAtaturk', 'trAtaturk'], why: 'Hattı yaklaşık; yapım yıllarında köprü gösterilmiyor.' }],
    },
    {
      yil: 1940,
      ad: 'Bugünkü köprü',
      durum: 'bakımlı',
      ozet: '1936–40’ta yapılan ve Atatürk adı verilen köprü: 477 m uzunluğunda, 25 m genişliğinde.',
      claims: [
        yerOsm(),
        { aspect: 'plan', level: 'ayakta', sources: ['wpAtaturk', 'trAtaturk'], why: 'Ölçüler iki kaynakta aynı.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['trAtaturk'], why: 'Türkçe madde 24 duba üzerinde durduğunu yazar; dubalar ve korkuluklar sadeleştirildi.' },
      ],
      uret: () => kopru({ L: 477, W: 25, duba: 24 }),
    },
  ],
};

const HALICMETRO: YapiTanim = {
  id: 'halicmetro',
  ad: 'Haliç Metro Köprüsü',
  lat: 41.02267,
  lon: 28.96668,
  bearing: 36,
  kamera: 126,
  yaricap: 480,
  haller: [
    {
      yil: 2014,
      ad: 'Açılış',
      durum: 'yeni',
      ozet: 'M2 metrosunu Haliç’in üstünden geçiren eğik askılı köprü: 2009–13’te yapıldı, 15 Şubat 2014’te açıldı. 936 m uzunluk, kuleler arası 180 m; gemiler için Unkapanı yanında 120 m’lik döner bölüm. UNESCO uyarısından sonra kulelerin boyu 82 m’den 65 m’ye indirildi.',
      claims: [
        yerOsm(),
        { aspect: 'plan', level: 'belgeli', sources: ['wpHalicMetro', 'trHalicMetro'], why: 'Toplam boy, ana açıklık, genişlik (12,6 m) ve döner bölüm (120 m) yayımlanmış; açıklıkların yeri araziden (su ~450 m) çıkarıldı.' },
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['wpHalicMetro', 'trHalicMetro'], why: 'Kuleler 65 m, tabliye denizden 13 m; 65 m’nin denizden mi tabliyeden mi ölçüldüğü yazmıyor, denizden alındı.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpHalicMetro'], why: 'Kule gövdesi ve kablo sayısı sadeleştirildi.' },
      ],
      uret: () => egikAskiliKopru({ L: 936, W: 12.6, tabliye: 13, kuleler: [-60, 120], kule: 65, kablo: 8, uzanim: 75, doner: [-255, -205] }),
    },
  ],
};

const BOGAZICI: YapiTanim = {
  id: 'bogazicikoprusu',
  ad: 'Boğaziçi (15 Temmuz Şehitler) Köprüsü',
  lat: 41.04545,
  lon: 29.03433,
  bearing: 141.8,
  kamera: 232,
  yaricap: 950,
  haller: [
    {
      yil: 1973,
      ad: 'Açılış',
      durum: 'yeni',
      ozet: 'Avrupa ile Asya’yı bağlayan ilk köprü, 30 Ekim 1973’te açıldı: 1.560 m uzunluk, kuleler arası 1.074 m, kuleler 165 m; tabliye denizden 64 m yukarıda.',
      claims: [
        yerOsm(),
        { aspect: 'plan', level: 'ayakta', sources: ['wpBogazici'], why: 'Uzunluk, ana açıklık ve genişlik (33,4 m) yayımlanmış.' },
        { aspect: 'yükseklik', level: 'ayakta', sources: ['wpBogazici'], why: 'Kuleler 165 m; deniz ile tabliye arası 64 m.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpBogazici'], why: 'Eğik askılar belgeli; kule kirişleri ve yan ayaklar sadeleştirildi, kablolar uzaktan görünsün diye kalın.' },
      ],
      uret: () => asmaKopru({ L: 1560, ana: 1074, kule: 165, tabliye: 64, W: 33.4, aski: 'egik' }),
      tepe: 165,
    },
  ],
};

const FSM: YapiTanim = {
  id: 'fsmkoprusu',
  ad: 'Fatih Sultan Mehmet Köprüsü',
  lat: 41.09137,
  lon: 29.06116,
  bearing: 86.6,
  kamera: 177,
  yaricap: 950,
  haller: [
    {
      yil: 1988,
      ad: 'Açılış',
      durum: 'yeni',
      ozet: 'İkinci Boğaz köprüsü 1985–88’de yapıldı, 1988 yazında açıldı (kaynakta 3 Haziran ve 3 Temmuz diye iki tarih geçer): 1.510 m uzunluk, kuleler arası 1.090 m; tabliye denizden 64 m yukarıda.',
      claims: [
        yerOsm(),
        { aspect: 'plan', level: 'ayakta', sources: ['wpFsm'], why: 'Uzunluk, ana açıklık ve genişlik (39 m) yayımlanmış.' },
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['wpFsm'], why: 'Kuleler yoldan 105 m; kule tepesi tabliyenin yüksekliğine eklenerek bulundu.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpFsm'], why: 'Düşey askılar belgeli; kule kirişleri sadeleştirildi, kablolar uzaktan görünsün diye kalın.' },
      ],
      uret: () => asmaKopru({ L: 1510, ana: 1090, kule: 64 + 3 + 105, tabliye: 64, W: 39, aski: 'dusey' }),
    },
  ],
};

const garYukseklik: Claim = { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['gem15'], why: 'Uydudan ölçülen yüzey ile zemin farkı (GEM-15, 15 m ızgara): çatı ~26–31 m, en yüksek ~35 m.' };

const HAYDARPASA: YapiTanim = {
  id: 'haydarpasa',
  ad: 'Haydarpaşa Garı',
  lat: 40.99611,
  lon: 29.01851,
  bearing: 143.4,
  kamera: 250,
  yaricap: 220,
  haller: [
    {
      yil: 1908,
      ad: 'Yeni gar',
      durum: 'yeni',
      ozet: 'Anadolu demiryolunun başı olarak 1906’da başlanan neoklasik gar, Alman mimarların tasarımıyla deniz dolgusuna çakılan 1.100 ahşap kazığın üstünde yükseldi (açılış Türkçe kaynakta 1908, İngilizce kaynakta 1909).',
      claims: [
        yerOsm(),
        { aspect: 'plan', level: 'ayakta', sources: ['osm', 'ayakta'], why: 'U planlı iz OpenStreetMap’ten; köşe kuleleri kuzeybatıda ve güneydoğuda.' },
        { aspect: 'yükseklik', level: 'temsilî', sources: ['wpHaydarpasa'], why: 'Kulelerin ilk boyu kaynakta yok; 1917’den sonra kısaldığı yazılı, burada daha yüksek gösterildi.' },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpHaydarpasa', 'trHaydarpasa'], why: 'Kanatlar ve kırma çatılar sadeleştirildi. Mimarların adları kaynaklarda farklı geçer.' },
      ],
      uret: () => haydarpasa(true),
    },
    {
      yil: 1917,
      ad: 'Patlama ve onarım',
      durum: 'yıpranmış',
      ozet: '1917’de gar deposundaki cephaneye yapılan sabotajla çıkan yangın binanın büyük bölümüne zarar verdi; onarımda kulelerin boyu kısaldı (onarımın yılı kaynakta yok).',
      claims: [
        yerOsm(),
        { aspect: 'plan', level: 'ayakta', sources: ['osm', 'ayakta'], why: 'U planlı iz OpenStreetMap’ten.' },
        garYukseklik,
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['wpHaydarpasa', 'trHaydarpasa'], why: 'Kanatlar ve kırma çatılar sadeleştirildi.' },
      ],
      uret: () => haydarpasa(false),
    },
    {
      yil: 2010,
      ad: 'Çatı yangını',
      durum: 'yıpranmış',
      ozet: '28 Kasım 2010’da çatıda çıkan yangınla çatı çöktü, dördüncü kat kullanılamaz oldu. Bina o günden beri onarımda; 2022–24 uydu ölçüsünde çatı yerinde görünüyor.',
      claims: [
        yerOsm(),
        { aspect: 'plan', level: 'ayakta', sources: ['osm', 'ayakta'], why: 'U planlı iz OpenStreetMap’ten.' },
        garYukseklik,
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['trHaydarpasa', 'gem15'], why: 'Onarımın bittiği yıl kaynakta yok; çatı bugünkü ölçüyle gösterildi.' },
      ],
      uret: () => haydarpasa(false),
    },
  ],
};

const SIRKECI: YapiTanim = {
  id: 'sirkeci',
  ad: 'Sirkeci Garı',
  lat: 41.01526,
  lon: 28.97703,
  bearing: 89,
  kamera: 0,
  yaricap: 200,
  haller: [
    {
      yil: 1890,
      ad: 'Gar',
      durum: 'yeni',
      ozet: 'Avrupa hattının son durağı: temeli 11 Şubat 1888’de atıldı, 3 Kasım 1890’da açıldı; mimarı August Jasmund. Anıtsal girişin iki yanında saat kuleleri var.',
      claims: [
        yerOsm(),
        { aspect: 'plan', level: 'ayakta', sources: ['osm', 'ayakta'], why: '96 × 21 m’lik iz OpenStreetMap’ten; doğusundaki ek binalar bugünkü doku katmanında.' },
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['gem15'], why: 'Uydudan ölçülen yüzey ile zemin farkı (GEM-15): gövde ~10 m, en yüksek ~15 m.' },
        { aspect: 'biçim', level: 'temsilî', sources: ['trSirkeci', 'wpSirkeci'], why: 'Anıtsal giriş ve iki saat kulesi yazılı; girişin cephedeki yeri ve kulelerin biçimi temsilî.' },
      ],
      uret: () => sirkeci(),
    },
  ],
};

export const YAPILAR: readonly YapiTanim[] = [
  AYASOFYA,
  GALATA,
  KIZKULESI,
  KOPRU,
  FATIH,
  SULEYMANIYE,
  SULTANAHMET,
  YENICAMI,
  KONSTANTIN,
  FORUM,
  HIPODROM,
  MILION,
  BUYUKSARAY,
  TOPKAPI,
  DOLMABAHCE,
  RUMELI,
  ANADOLU,
  BAYEZID,
  SEHZADE,
  RUSTEMPASA,
  MIHRIMAH,
  EYUP,
  YEDIKULE,
  ESKISARAY,
  BEYAZITKULESI,
  BEDESTEN,
  ATATURK,
  HALICMETRO,
  BOGAZICI,
  FSM,
  SIRKECI,
  HAYDARPASA,
];

/** Simge yapı ya da sınıf örneği. */
export function yapiAl(id: string): YapiTanim | null {
  return YAPILAR.find((y) => y.id === id) ?? SINIFLAR.find((y) => y.id === id) ?? null;
}

export { SINIFLAR };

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
    isClass: y.sinif || undefined,
    tartisma: h.tartisma,
    origin: y.sinif ? { method: 'kuralla', tool: 'lib/tarih3d/konutKit.ts' } : { method: 'elle', tool: 'lib/tarih3d/yapikit.ts' },
  };
}

/**
 * Yakın plan ayrıntısı bu hâle uygun mu (Faz 18, K-79): yapının yakın plan modeli var ve hâlin biçimi ayakta ya da
 * belgeli. Pencere, alem ve sütun kanıtı aşmasın: biçimi tahmin olan hâlde (ör. Ayasofya'nın 537 kubbesi, 1481
 * minaresi) yakın ayrıntıda kalınır.
 */
export function yakinPlanUygun(y: YapiTanim, i: number): boolean {
  const h = y.haller[i];
  if (!y.yakinPlan || !h?.uret) return false;
  const bicim = h.claims.find((c) => c.aspect === 'biçim');
  return !!bicim && (bicim.level === 'ayakta' || bicim.level === 'belgeli');
}

/** Hâlin kütlesi (yakın, uzak ya da yakın plan ayrıntı); yapı o hâlde yoksa null. Yakın plan uygun değilse yakın ayrıntı. */
export function halKutlesi(y: YapiTanim, i: number, lod: Lod = 'yakin'): BufferGeometry | null {
  const h = y.haller[i];
  if (!h?.uret) return null;
  return ayrintiyla(lod === 'ozel' && !yakinPlanUygun(y, i) ? 'yakin' : lod, h.uret);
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

const yaricaplar = new Map<string, number>();

/**
 * Sınıf örneğinin (mahalle dokusu, sokak sırası) kaide yarıçapı: kutunun merkezinden en uzak köşenin uzaklığı. Yuvarlak
 * bir mahallede kutunun köşeleri boş kalır; kaide kutuya göre kurulursa evler ortada küçük görünür. Simge yapılarda
 * yazılmaz (kaide kutuyla kurulur).
 */
export function vitrinYaricapi(y: YapiTanim): number | undefined {
  if (!y.sinif) return undefined;
  const hazir = yaricaplar.get(y.id);
  if (hazir) return hazir;
  const k = yapiKutusu(y);
  const cx = (k[0] + k[3]) / 2;
  const cz = (k[2] + k[5]) / 2;
  let r = 0;
  y.haller.forEach((_, i) => {
    const g = halKutlesi(y, i, 'uzak');
    if (!g) return;
    g.rotateY(ryForBearing(y.bearing));
    const p = g.attributes.position.array as ArrayLike<number>;
    for (let j = 0; j < p.length; j += 3) r = Math.max(r, Math.hypot(p[j] - cx, p[j + 2] - cz));
    g.dispose();
  });
  yaricaplar.set(y.id, r);
  return r;
}

/** Eşlik eden yapının, ana yapının merkezine göre yeri (metre; x doğu, z güney). */
export function eslikKonumu(y: YapiTanim, e: YapiTanim): [number, number] {
  const [x0, z0] = toXZ(y.lat, y.lon);
  const [x1, z1] = toXZ(e.lat, e.lon);
  return [x1 - x0, z1 - z0];
}

export type VitrinParca = { id: string; geo: BufferGeometry; look: ReturnType<typeof lookOf>; bearing: number; dx: number; dz: number };

/** Vitrinde bir yılda gösterilecek parçalar: yapının kendi hâli ve o yılda ayakta olan eşlikçileri. */
export function vitrinParcalari(y: YapiTanim, yil: number, lod: Lod): VitrinParca[] {
  const out: VitrinParca[] = [];
  for (const [e, kendi] of [[y, true] as const, ...(y.eslik ?? []).map((id) => [yapiAl(id), false] as const)]) {
    if (!e) continue;
    const i = halAt(e, yil);
    if (i < 0) continue;
    const geo = halKutlesi(e, i, lod);
    if (!geo) continue;
    const [dx, dz] = kendi ? [0, 0] : eslikKonumu(y, e);
    out.push({ id: e.id, geo, look: lookOf(halKarti(e, i)), bearing: e.bearing, dx, dz });
  }
  return out;
}

/** Vitrin kutusu: yapının ve eşlikçilerinin bütün hâllerini kapsar (kaide ve kamera bir kez kurulur). */
export function vitrinKutusu(y: YapiTanim): Kutu {
  const k = [...yapiKutusu(y)] as Kutu;
  for (const id of y.eslik ?? []) {
    const e = yapiAl(id);
    if (!e) continue;
    const [dx, dz] = eslikKonumu(y, e);
    const b = yapiKutusu(e);
    k[0] = Math.min(k[0], b[0] + dx);
    k[1] = Math.min(k[1], b[1]);
    k[2] = Math.min(k[2], b[2] + dz);
    k[3] = Math.max(k[3], b[3] + dx);
    k[4] = Math.max(k[4], b[4]);
    k[5] = Math.max(k[5], b[5] + dz);
  }
  return k;
}
