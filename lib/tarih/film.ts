// İstanbul'un tarihi: belgesel sayfasının (/tarih) senaryosu.
// Dayanak: docs/arastirma/istanbul-tarihi.md (dönem dönem araştırma, kaynaklar K1–K134).
// Okunur hâli: docs/arastirma/tarih-senaryo.md (scripts/tarih/senaryo.mjs bu dosyadan üretir).
//
// Kurgu: açılış → on yedi bölüm → kapanış. Her bölüm bir künyeyle açılır (dönem, tarih, şehrin o zamanki adı) ve
// birkaç "an"dan (beat) oluşur. Her anın bir sahnesi (sahnede ne görünür) ve kısa bir metni var. Sahneler sayfa
// boyunca aynı harita çerçevesini ve aynı silüeti paylaşır; her an onlara bir şey ekler ya da siler (araştırma §20).
//
// Kural: metindeki her bilgi araştırma dosyasında işaretli. Rivayet ve tartışmalı bilgiler `tag` ile işaretlenir ve
// sayfada öyle görünür. Uydurma görsel yok: haritalar gerçek yükselti verisinden, görseller dönemin kendi eserleri
// ya da açıkça "sonradan yapılmış" diye etiketlenen tablolar.
//
// Bu dosya bağımsızdır (yalnız tür tanımları); Node betiği de doğrudan okur.

export type LatLon = readonly [number, number];

/** Harita çerçevesi: merkez ve görünmesi gereken alan (metre). Sayfa bunu güvenli alana sığdırır. */
export interface MapView {
  c: LatLon;
  w: number;
  h: number;
}

export const VIEWS = {
  bogaz: { c: [41.108, 29.05], w: 15000, h: 24000 },
  herodot: { c: [41.098, 29.045], w: 13000, h: 20500 },
  dar: { c: [41.0868, 29.0618], w: 2600, h: 2200 },
  yarimada: { c: [41.0175, 28.958], w: 7800, h: 5600 },
  sehir: { c: [41.012, 28.99], w: 11500, h: 8200 },
  kalkhedon: { c: [41.0, 29.005], w: 6800, h: 5000 },
  akropol: { c: [41.0108, 28.9815], w: 1900, h: 1500 },
  severus: { c: [41.0098, 28.9755], w: 2700, h: 2100 },
  konstantin: { c: [41.0145, 28.958], w: 6000, h: 4300 },
  yenikapi: { c: [41.0045, 28.952], w: 4600, h: 3300 },
  halic: { c: [41.0255, 28.966], w: 4800, h: 3400 },
  gemiler: { c: [41.0325, 28.981], w: 5600, h: 3700 },
  galata: { c: [41.0245, 28.9765], w: 2600, h: 2000 },
  bati: { c: [41.014, 28.942], w: 6200, h: 5200 },
} as const satisfies Record<string, MapView>;
export type ViewId = keyof typeof VIEWS;

/** Haritadaki işaretler (araştırma §23; köşeli parantezli olanlar yaklaşık). */
export const MARKS = {
  sarayburnu: { ll: [41.013, 28.984], label: 'Sarayburnu' },
  lygos: { ll: [41.0128, 28.9835], label: 'Lygos?' },
  byzantion: { ll: [41.0118, 28.9822], label: 'Byzantion' },
  kalkhedon: { ll: [40.9844, 29.0272], label: 'Kalkhedon', sub: 'Kadıköy' },
  khrysopolis: { ll: [41.025, 29.017], label: 'Khrysopolis', sub: 'Üsküdar' },
  yenikapi: { ll: [41.0035, 28.9505], label: 'Yenikapı', sub: 'Neolitik köy' },
  fikirtepe: { ll: [40.9932, 29.0519], label: 'Fikirtepe' },
  hieron: { ll: [41.179, 29.094], label: 'Hieron', sub: 'Karadeniz ağzındaki tapınak' },
  orta: { ll: [41.0973, 29.0601], label: 'Yarı yol', sub: 'su yolu boyunca ~12 km' },
  rumelihisari: { ll: [41.0847, 29.0561], label: 'Rumelihisarı', sub: '1452' },
  anadoluhisari: { ll: [41.0819, 29.0669], label: 'Anadoluhisarı', sub: '1390’lar' },
  milion: { ll: [41.0081, 28.978], label: 'Milion' },
  ayasofya: { ll: [41.0086, 28.9802], label: 'Ayasofya' },
  hipodrom: { ll: [41.0062, 28.9753], label: 'Hipodrom' },
  cemberlitas: { ll: [41.0087, 28.9713], label: 'Konstantin Sütunu', sub: 'Çemberlitaş' },
  havariyun: { ll: [41.0197, 28.9497], label: 'Havariler Kilisesi', sub: 'Konstantin’in mezarı' },
  fatihcamii: { ll: [41.0197, 28.9497], label: 'Fatih Camii', sub: '1463–1470' },
  altinkapi: { ll: [40.9934, 28.9231], label: 'Altınkapı' },
  blakherna: { ll: [41.0339, 28.9403], label: 'Blakherna' },
  topkapikapisi: { ll: [41.0213, 28.9195], label: 'Topkapı', sub: 'St. Romanos kapısı' },
  galatakulesi: { ll: [41.0257, 28.9742], label: 'Galata Kulesi', sub: '1348' },
  belisarius: { ll: [41.0005, 28.9545], label: 'Belisarius Kulesi', sub: 'yeri tartışmalı' },
  topkapisarayi: { ll: [41.0115, 28.9834], label: 'Topkapı Sarayı', sub: '1459’dan' },
  eskisaray: { ll: [41.0105, 28.9637], label: 'Eski Saray' },
  bedesten: { ll: [41.0105, 28.9688], label: 'Bedesten', sub: 'Kapalıçarşı' },
  eyup: { ll: [41.0476, 28.9339], label: 'Eyüp' },
  yedikule: { ll: [40.9934, 28.9231], label: 'Yedikule', sub: '1458' },
  dolmabahce: { ll: [41.0394, 29.0017], label: 'Diplokionion', sub: 'Beşiktaş–Dolmabahçe' },
  kasimpasa: { ll: [41.031, 28.964], label: 'Kasımpaşa' },
  taksim: { ll: [41.037, 28.985], label: 'Pera sırtı', sub: '~70 m' },
  italyan: { ll: [41.0172, 28.9705], label: 'İtalyan mahalleleri', sub: 'Venedik, Pisa, Amalfi, Ceneviz' },
  karakoy: { ll: [41.0236, 28.9744], label: 'Karaköy' },
  beyoglu: { ll: [41.0292, 28.9738], label: 'Beyoğlu' },
  stambul: { ll: [41.0125, 28.952], label: 'Eski şehir', sub: 'Fransız bölgesi' },
  pera: { ll: [41.033, 28.981], label: 'Pera–Galata', sub: 'İngiliz bölgesi' },
  asya: { ll: [41.0, 29.03], label: 'Kadıköy–Üsküdar', sub: 'İtalyan bölgesi' },
  bogazici: { ll: [41.0453, 29.0344], label: 'Boğaziçi Köprüsü', sub: '1973' },
  fsm: { ll: [41.0913, 29.0620], label: 'Fatih Sultan Mehmet', sub: '1988' },
  yss: { ll: [41.2025, 29.1117], label: 'Yavuz Sultan Selim', sub: '2016' },
} as const satisfies Record<string, { ll: LatLon; label: string; sub?: string }>;
export type MarkId = keyof typeof MARKS;

/** Haritanın çizgi katmanları. Veri: public/tarih/geo.json (scripts/tarih/geo.py). */
export type LayerId =
  | 'eskikiyi' // Sémhur: Bizans kıyısı (Theodosius Limanı bugün karada)
  | 'lykos'
  | 'akropol' // şematik
  | 'severus' // şematik
  | 'konstantin' // şematik
  | 'theodosius' // Sémhur
  | 'blakherna'
  | 'denizsurlari'
  | 'yollar' // Mese ve ana yollar (Sémhur)
  | 'galata'
  | 'zincir'
  | 'gemiler' // şematik güzergâh (yükseltiden)
  | 'herodot' // Boğaz orta çizgisi, Sarayburnu → Hieron
  | 'gemikoprusu' // Dareios
  | 'kopruler' // 1973, 1988, 2016
  | 'galatakoprusu' // 1845
  | 'tunel' // 1875
  | 'ordular'; // 626–941 kuşatmaları (şematik oklar)

export type SilhouetteStep = 'bizans' | 'fatih' | 'bayezid' | 'sinan' | 'sultanahmet' | 'yenicami';
export type VideoId = 'ucus' | 'bogaz' | 'gemiler' | 'lorichs';
export type ChartId = 'nufus' | 'hane1477';
export type Tag = 'rivayet' | 'tartışmalı' | 'geç kaynak' | 'hesap' | 'şematik' | 'tek kaynak';

export type Stage =
  | { k: 'acilis' }
  | { k: 'epigraf' }
  | { k: 'video'; v: VideoId }
  | {
      k: 'harita';
      view: ViewId;
      layers?: readonly LayerId[];
      marks?: readonly MarkId[];
      /** Bu anda çizilerek gelen katmanlar (öncekiler sessizce durur). */
      draw?: readonly LayerId[];
      /** Kızıl ışık (1204 yangını, Hekate gecesi) */
      tint?: 'gece' | 'yangin';
    }
  | { k: 'gorsel'; img: string; /** Ken Burns yönü */ kb?: 'in' | 'out' | 'sol' | 'sag' | 'yukari'; pos?: string }
  | { k: 'siluet'; upto: SilhouetteStep; fire?: boolean }
  | { k: 'ayasofya' }
  | { k: 'hipodrom' }
  | { k: 'grafik'; g: ChartId }
  | { k: 'adlar'; set: 'disaridan' | 'hepsi' | 'istanbul' }
  | { k: 'kunye' };

export interface Card {
  t: string;
  src: string;
}
export interface Quote {
  t: string;
  by: string;
  orig?: string;
  lang?: string;
}

export interface Beat {
  id: string;
  stage: Stage;
  /** Kısa metin. *yıldız* = italik. Paragraflar \n\n ile. */
  text?: string;
  quote?: Quote;
  card?: Card;
  tag?: Tag;
  /** Görselin altına düşülen not (ör. "1850'de hayal edilmiş") */
  note?: string;
  /** İzleme modunda en az bekleme (ms); yoksa metnin uzunluğundan hesaplanır. */
  hold?: number;
}

export interface Chapter {
  id: string;
  num: string;
  title: string;
  dates: string;
  /** Kenar çizelgesindeki kısa ad */
  short: string;
  name: string;
  nameNote?: string;
  rulers?: string;
  beats: readonly Beat[];
}

export const FILM_TITLE = 'Şehrin Hikâyesi';

export const OPENING: readonly Beat[] = [
  { id: 'acilis', stage: { k: 'acilis' }, hold: 4200 },
  {
    id: 'epigraf',
    stage: { k: 'epigraf' },
    quote: {
      orig: 'ὡς μήτε τὰ γενόμενα ἐξ ἀνθρώπων τῷ χρόνῳ ἐξίτηλα γένηται',
      lang: 'grc',
      t: '“…insanların yaptıkları zamanla silinip gitmesin, büyük ve şaşılası işler ünsüz kalmasın diye…”',
      by: 'Herodotos, *Tarih* 1.0 · MÖ 5. yüzyıl',
    },
    text: 'Herodotos kitabına *historíē*, “araştırma” dedi; “tarih” sözcüğü Batı dillerine buradan geçti. Boğaz’a kurulan ilk köprüyü bize anlatan da aynı kitap.',
    hold: 9000,
  },
  {
    id: 'ucus',
    stage: { k: 'video', v: 'ucus' },
    text: 'Karadeniz’den Marmara’ya otuz bir kilometrelik bir su yolu. En dar yerinde iki kıyı arası yedi yüz metre kadar.',
    hold: 12500,
  },
  {
    id: 'sahne',
    stage: { k: 'harita', view: 'yarimada' },
    text: 'Güneyde, üç yanı suyla çevrili bir burun. Kuzeyinde Haliç, doğusunda Boğaz, güneyinde Marmara. Batısı kara: bu şehrin bütün surları o tek kara yüzünü kapatmak için yapılacak.',
    card: {
      t: 'Byzantion’un ilk serveti balıktı. Strabon’a göre palamut sürüleri Kalkhedon kıyısındaki beyaz bir kayadan korkup karşıya döner; akıntı onları Haliç’e sürer, orada elle bile tutulurlardı.',
      src: 'Strabon, *Geographika* 7.6.2',
    },
  },
];

export const CHAPTERS: readonly Chapter[] = [
  {
    id: 'tarih-oncesi',
    num: 'I',
    title: 'Tarih öncesi',
    short: 'Tarih öncesi',
    dates: '~250.000 yıl önce – MÖ ~1000',
    name: 'adı yok',
    nameNote: 'Plinius’a göre burunda bir yer: Lygos',
    beats: [
      {
        id: 'yarimburgaz',
        stage: { k: 'gorsel', img: 'yarimburgaz', kb: 'in' },
        text: 'İstanbul ilindeki en eski insan izi Küçükçekmece Gölü’nün kuzeyinde, Yarımburgaz Mağarası’nda: çakmaktaşı aletler ve beş binden fazla mağara ayısı kemiği. Yaşı, aşağı yukarı 250.000 ile 180.000 yıl arası.',
        tag: 'tartışmalı',
        card: {
          t: 'Yarımburgaz Mağarası 1971’de *Ali Baba ve Kırk Haramiler* filminin hazine mağarası oldu. Sonraki bir dizi çekiminde mağaradaki Bizans freskleri kazındı.',
          src: 'Araştırma §1 [K10]',
        },
      },
      {
        id: 'yenikapi-koy',
        stage: { k: 'harita', view: 'yenikapi', layers: ['eskikiyi'], draw: ['eskikiyi'], marks: ['yenikapi'] },
        text: 'Yenikapı’da, bugünkü deniz seviyesinin altında, sekiz bin yılı aşkın bir köy: ahşap kulübeler, cenin gibi kıvrılmış gömüler. Altın çizgi Bizans çağının kıyısı: bugün dolgu ve kara.',
      },
      {
        id: 'ayak-izleri',
        stage: { k: 'gorsel', img: 'ayakizleri', kb: 'yukari' },
        text: 'Kil üzerinde yüzlerce ayak izi. Onları bulan bir arkeoloji projesi değil, bir raylı sistem inşaatıydı: Marmaray ve metro kazısı (2004–2013).',
        card: {
          t: 'İstanbul’un sekiz bin yılı aşkın geçmişi bir metro kazısında çıktı. Aynı kazı otuzdan fazla Bizans gemisini de buldu; proje dört yıl gecikti.',
          src: 'Araştırma §1, §17 [K11][K12]',
        },
      },
      {
        id: 'fikirtepe',
        stage: { k: 'harita', view: 'kalkhedon', layers: ['eskikiyi'], marks: ['yenikapi', 'fikirtepe'] },
        text: 'Karşı yakada, Kadıköy’de Fikirtepe: yarı toprağa gömülü yuvarlak kulübeler. Koyun, keçi, domuz, sığır besleyip yunus ve on üç tür balık avlayan küçük bir topluluk. Ölülerini evlerin tabanının altına gömerlerdi.',
      },
      {
        id: 'lygos',
        stage: { k: 'harita', view: 'akropol', marks: ['lygos'] },
        quote: { t: '“Byzantium, özgür bir devlet; eskiden Lygos denirdi.”', by: 'Yaşlı Plinius, *Naturalis Historia* 4.46' },
        text: 'Burnun bilinen ilk adı tek bir cümlede yaşıyor. Lygos’u anan başka antik yazar yok; ne demek olduğu, kimlerin yaşadığı bilinmiyor.',
        tag: 'tek kaynak',
      },
    ],
  },
  {
    id: 'byzantion',
    num: 'II',
    title: 'Byzantion',
    short: 'Byzantion',
    dates: 'MÖ ~667 – MÖ 513',
    name: 'Βυζάντιον · Byzantion',
    rulers: 'Kurucu Byzas (efsane)',
    beats: [
      {
        id: 'kalkhedon',
        stage: { k: 'harita', view: 'kalkhedon', marks: ['kalkhedon', 'byzantion'] },
        text: 'Önce karşı yaka kuruldu: Megaralı göçmenler MÖ ~685’te Kalkhedon’u, bugünkü Kadıköy’ü kurdu. Herodotos’a göre on yedi yıl sonra başka bir grup bu burna yerleşti: Byzantion.',
      },
      {
        id: 'akropol',
        stage: { k: 'harita', view: 'akropol', layers: ['akropol'], draw: ['akropol'], marks: ['milion'] },
        text: 'Akropol bugünkü Topkapı Sarayı’nın tepesindeydi. Sonraki bir anlatıya göre yirmi yedi kuleli küçük bir surla çevriliydi. Kapılarından biri, ileride imparatorluğun bütün yollarının ölçüleceği Milion’un yerindeydi.',
        tag: 'geç kaynak',
      },
      {
        id: 'korler',
        stage: { k: 'harita', view: 'kalkhedon', layers: ['akropol'], marks: ['kalkhedon', 'byzantion'] },
        text: 'Rivayete göre kurucu Byzas, Delfi kâhinine danıştı; kâhin “körlerin karşısına kur” dedi. Söz aslında bir Pers komutanına ait: Megabazos, bu eşsiz burnu görmeyip karşıya yerleşen Kalkhedonluların kör olması gerektiğini söyler.',
        tag: 'rivayet',
        card: { t: 'Bizanslılar kendilerine “Romalı” derdi. Devlete “Bizans” adını 1555’te Alman tarihçi Hieronymus Wolf verdi; imparatorluk yıkılalı bir asır olmuştu.', src: 'Araştırma §2 [K3][K4]' },
      },
      {
        id: 'sikke',
        stage: { k: 'gorsel', img: 'sikke', kb: 'in' },
        text: 'Sikkelerinde yunus üstünde bir boğa. Boğa, Boğaz’ı yüzerek geçen Io’ya ve “öküz geçidi” demek olan Bosporos adına; yunus denize ve balığa gönderme sayılır.',
      },
    ],
  },
  {
    id: 'pers-koprusu',
    num: 'III',
    title: 'Pers köprüsü',
    short: 'Pers köprüsü',
    dates: 'MÖ 513 – MÖ 478',
    name: 'Byzantion',
    nameNote: 'Pers egemenliğinde',
    rulers: 'I. Dareios (MÖ 522–486) · Megabazos · Otanes',
    beats: [
      {
        id: 'dareios',
        stage: { k: 'video', v: 'bogaz' },
        text: 'MÖ 513. Pers kralı I. Dareios, Karadeniz’in kuzeyindeki İskitlere yürüyor. Asya’dan Avrupa’ya geçmesi gereken bir ordu, önünde bir su.',
        hold: 9000,
      },
      {
        id: 'orta-nokta',
        stage: { k: 'harita', view: 'herodot', layers: ['herodot'], draw: ['herodot'], marks: ['byzantion', 'hieron', 'orta'] },
        quote: { t: '“…hesabım doğruysa, Byzantion ile Karadeniz ağzındaki tapınağın tam ortasında.”', by: 'Herodotos, *Tarih* 4.87' },
        text: 'Su yolu boyunca ölçünce yarı yol, Boğaz’ın en dar geçidinin bir buçuk kilometre kadar kuzeyine düşer. Polybios daha kesin konuşur: köprü en dar yerde, bugünkü Rumelihisarı’nın burnunda kurulmuştu.',
        tag: 'hesap',
      },
      {
        id: 'gemi-koprusu',
        stage: { k: 'harita', view: 'dar', layers: ['gemikoprusu'], draw: ['gemikoprusu'] },
        text: 'Köprüyü Samoslu mühendis Mandrokles kurdu: yan yana bağlanmış gemilerin üstüne döşenmiş bir yol. Uzunluğu yazılı değil; bu geçit bugün yedi yüz metre kadar.',
        tag: 'şematik',
        card: { t: 'Boğaz’ı köprüleyen bilinen ilk hükümdar bir Pers kralıydı. Herodotos’a göre ordusu 700.000 kişi, donanması 600 gemiydi; modern tarihçiler bu rakamları abartılı bulur.', src: 'Herodotos 4.87–88' },
      },
      {
        id: 'dareios-resim',
        stage: { k: 'gorsel', img: 'darius', kb: 'sag' },
        note: 'Dareios’un ordusu köprüde: 1850’de yayımlanmış bir kitap için hayal edilmiş sahne.',
        text: 'Dareios kıyıya iki beyaz mermer taş diktirdi; birine Asur, öbürüne Yunan harfleriyle ordusundaki bütün kavimleri yazdırdı. Taşlar sonra Byzantion’a taşınıp bir sunakta kullanıldı.',
      },
      {
        id: 'mandrokles',
        stage: { k: 'harita', view: 'dar', layers: ['gemikoprusu'], marks: ['rumelihisari', 'anadoluhisari'] },
        quote: {
          t: '“Balıklı Bosporos’u köprüleyen Mandrokles, Hera’ya gemi köprüsünün anısını adadı; Kral Dareios’un dileğini yerine getirip kendine taç, Samoslulara şan kazandı.”',
          by: 'Mandrokles’in adak resminin yazıtı, Herodotos 4.88',
        },
        text: 'Köprünün sonu yazılı değil. Dareios dönüşte buradan değil, Çanakkale’den geçti.',
      },
      {
        id: 'yilan',
        stage: { k: 'gorsel', img: 'yilan1574', kb: 'yukari' },
        note: 'Yılanlı Sütun, başları henüz yerindeyken: 1574’te bir Alman ressamın çizimi.',
        text: 'Otuz dört yıl sonra Persler Yunanistan’da, Plataia’da yenildi. Ganimetle Delfi’ye üç başlı bronz bir yılan adandı. Sekiz yüz yıl sonra Konstantin onu bu şehre getirecek; bugün Sultanahmet’te duruyor.',
        card: { t: 'Yılanlı Sütun’un gövdesinde Perslere karşı savaşan otuz bir Yunan şehrinin adı yazılı.', src: 'Herodotos 9.81; Thukydides 1.132' },
      },
    ],
  },
  {
    id: 'klasik',
    num: 'IV',
    title: 'Boğaz’ın bekçisi',
    short: 'Klasik çağ',
    dates: 'MÖ 478 – MS ~70',
    name: 'Byzantion',
    rulers: 'Pausanias (MÖ 478) · Atina ve Sparta · II. Philippos kuşatması (MÖ 340–339)',
    beats: [
      {
        id: 'bugday',
        stage: { k: 'harita', view: 'bogaz', marks: ['byzantion', 'khrysopolis', 'hieron'] },
        text: 'MÖ 478’de Spartalı Pausanias şehri Perslerden aldı. Sonra Atina ile Sparta arasında el değiştirdi: Atina’nın buğdayı Karadeniz’den, yani bu sudan geçiyordu.',
      },
      {
        id: 'hekate',
        stage: { k: 'harita', view: 'yarimada', layers: ['akropol'], marks: ['byzantion'], tint: 'gece' },
        text: 'MÖ 340. Makedonyalı II. Philippos karanlık, yağmurlu bir gecede surlara yanaşırken gökte bir ışık belirdi, baskın fark edildi. Şehir, ışığı getiren Hekate’ye bir heykel dikti.',
        tag: 'geç kaynak',
      },
      {
        id: 'gecis-parasi',
        stage: { k: 'harita', view: 'bogaz', marks: ['byzantion', 'khrysopolis'] },
        text: 'Boğaz’dan geçiş parası en az 2.400 yaşında: Atinalılar MÖ 410’da Khrysopolis’te Karadeniz’den çıkan gemilerden onda bir aldı. MÖ 220’de Byzantion da vergi koyunca “denizlerin efendisi” Rodos savaş açtı; Byzantion geri adım attı.',
        card: { t: 'Polybios, Byzantionluların hâlini Tantalos’un azabına benzetti: tarlayı ekip en güzel ürünü aldıkları anda Trakyalılar inip ya yakar ya götürürdü.', src: 'Polybios 4.45' },
      },
    ],
  },
  {
    id: 'roma',
    num: 'V',
    title: 'Roma’nın taşra şehri',
    short: 'Roma',
    dates: 'MS ~70 – 324',
    name: 'Byzantium',
    nameNote: 'kısa bir süre Augusta Antonina',
    rulers: 'Septimius Severus (193–211) · Caracalla · Licinius (308–324)',
    beats: [
      {
        id: 'severus-kusatma',
        stage: { k: 'harita', view: 'severus', layers: ['akropol'], tint: 'yangin' },
        text: '193. Şehir imparatorluk kavgasında yanlış adayı tuttu. Septimius Severus’un orduları üç yıl kuşattı. Çağın tarihçisi Cassius Dio’ya göre taşları bitince surlardan bronz heykel fırlattılar.',
      },
      {
        id: 'severus-sur',
        stage: { k: 'harita', view: 'severus', layers: ['severus'], draw: ['severus'], marks: ['hipodrom'] },
        text: 'Ceza ağırdı: surlar yıkıldı, şehir bir köye indirildi. Sonra Severus fikrini değiştirip yeniden kurdu: Hipodrom, Zeuksippos Hamamları, revaklı bir cadde ve 300–400 metre batıda yeni bir sur.',
        tag: 'şematik',
      },
      {
        id: 'augusta',
        stage: { k: 'harita', view: 'severus', layers: ['severus'], marks: ['hipodrom'] },
        text: 'Şehre oğlunun adını verdi: *Augusta Antonina*. Ad, ikisinden sonra unutuldu.',
        hold: 6500,
      },
      {
        id: 'khrysopolis',
        stage: { k: 'harita', view: 'sehir', layers: ['severus'], marks: ['khrysopolis', 'byzantion'] },
        text: '18 Eylül 324. Konstantin, rakibi Licinius’u karşı kıyıda, Khrysopolis’te (Üsküdar) yendi. Roma dünyasının tek hâkimi artık bu burnu seyrediyordu.',
      },
    ],
  },
  {
    id: 'nova-roma',
    num: 'VI',
    title: 'Yeni Roma',
    short: 'Nova Roma',
    dates: '324 – 395',
    name: 'Nova Roma → Konstantinopolis',
    rulers: 'I. Konstantin (324–337) · II. Constantius · Valens · I. Theodosius (379–395)',
    beats: [
      {
        id: 'mizrak',
        stage: { k: 'harita', view: 'konstantin', layers: ['severus', 'konstantin'], draw: ['konstantin'] },
        text: 'Rivayete göre Konstantin mızrağıyla yürüyerek yeni sınırı çizdi. “Neden bu kadar ileri?” diyenlere: “Önümde yürüyen durana kadar.” Sur, eskisinin yaklaşık 2,8 kilometre batısına kuruldu.',
        tag: 'rivayet',
      },
      {
        id: 'acilis330',
        stage: { k: 'gorsel', img: 'mozaik', kb: 'in', pos: '30% 50%' },
        note: 'Konstantin şehri, Justinianus Ayasofya’yı Meryem’e sunar: Ayasofya’nın güneybatı girişindeki 10. yüzyıl mozaiği.',
        text: '11 Mayıs 330: açılış. Resmî adı *Nova Roma*, “Yeni Roma”. Halk ise başka bir ad kullandı: *Konstantinopolis*, Konstantin’in şehri.',
      },
      {
        id: 'anitlar',
        stage: { k: 'harita', view: 'severus', layers: ['konstantin', 'yollar'], draw: ['yollar'], marks: ['cemberlitas', 'milion', 'hipodrom', 'ayasofya'] },
        text: 'Porfir bir sütun ve tepesinde Konstantin’in heykeli (bugün Çemberlitaş); bütün yolların sıfır noktası Milion; ana cadde Mese; ve büyütülmüş Hipodrom.',
      },
      {
        id: 'hipodrom',
        stage: { k: 'hipodrom' },
        text: 'Yaklaşık 450 metre uzunluğunda bir yarış pisti. Ortasına dünyanın dört yanından anıtlar geldi: Delfi’den Yılanlı Sütun, 390’da Karnak’tan bir firavun dikilitaşı.',
        card: { t: 'Sultanahmet’teki Dikilitaş şehrin kendisinden yaklaşık 800 yıl daha yaşlı: III. Thutmose onu MÖ ~1450’de Karnak’ta diktirmişti.', src: 'Araştırma §6 [K36]' },
      },
      {
        id: 'dikilitas',
        stage: { k: 'gorsel', img: 'dikilitas', kb: 'sol' },
        note: 'Dikilitaş’ın kaidesi: imparator locasında I. Theodosius.',
        text: '395’te imparatorluk ikiye bölündü; Konstantinopolis Doğu’nun başkenti oldu.',
        card: { t: 'Fener Rum Patriği’nin resmî unvanında bugün de “Yeni Roma” geçer; şehir 381 İstanbul Konsili’nde de bu adla anılır.', src: 'Araştırma §6 [K3]' },
      },
    ],
  },
  {
    id: 'justinianus',
    num: 'VII',
    title: 'Surlar ve kubbe',
    short: 'Justinianus',
    dates: '395 – 565',
    name: 'Konstantinopolis',
    nameNote: 'halk dilinde ἡ Πόλις, “Şehir”',
    rulers: 'II. Theodosius (408–450) · I. Justinianus (527–565) ve Theodora',
    beats: [
      {
        id: 'kara-surlari',
        stage: { k: 'harita', view: 'yarimada', layers: ['konstantin', 'theodosius', 'blakherna', 'denizsurlari'], draw: ['theodosius', 'blakherna', 'denizsurlari'], marks: ['altinkapi', 'blakherna'] },
        text: '413. Yaklaşık iki kilometre daha batıda, Marmara’dan Haliç’e 5,7 kilometrelik yeni bir sur: doksan altı kuleli iç sur, önünde dış sur ve hendek. Bu üç kat savunma 1453’e kadar hiç zorla aşılmadı.',
      },
      {
        id: 'surlar-bugun',
        stage: { k: 'gorsel', img: 'surlar', kb: 'sag' },
        text: '447’de deprem surları yıktığında Attila yaklaşıyordu. Hipodrom’un iki yarış tarafı, Maviler ve Yeşiller, onarıma on altı bin kişi verdi; surlar altmış günde ayağa kalktı. Dış surun bu sırada eklendiği düşünülür.',
        card: { t: 'San Francisco’nun Golden Gate’i adını Haliç’ten alır: Frémont 1846’da boğaza, Bizans limanına Altın Boynuz denmesiyle aynı gerekçeyle Altın Kapı dedi.', src: 'Araştırma §7 [K113]' },
      },
      {
        id: 'nika',
        stage: { k: 'harita', view: 'severus', layers: ['konstantin', 'yollar'], marks: ['hipodrom', 'ayasofya'], tint: 'yangin' },
        text: 'Ocak 532. Hipodrom’da Maviler ve Yeşiller birleşip “Nika!”, “Yen!” diye bağırdı. Şehrin merkezi yandı; Ayasofya da. Prokopios’a göre isyan otuz bin ölüyle bastırıldı.',
      },
      {
        id: 'ayasofya',
        stage: { k: 'ayasofya' },
        text: 'Beş yıl sonra, 27 Aralık 537: yeni Ayasofya. Mimarları Trallesli Anthemios ve Miletli İsidoros. Önce dört büyük kemer, sonra pandantifler, sonra kırk pencereli halka, en son kubbe: yerden 55,6 metre.',
        hold: 13000,
      },
      {
        id: 'ayasofya-ic',
        stage: { k: 'gorsel', img: 'fossati_ic', kb: 'yukari' },
        note: 'Ayasofya’nın içi, Fossati’nin 1852 litografisinde.',
        text: 'Işık pencerelerin arasından girince kubbe asılı görünür. Kubbesi bin yılı aşkın bir süre dünyanın en büyük pandantifli kubbesi kaldı. Justinianus’un “Süleyman, seni geçtim!” dediği ise 9. yüzyıl civarı bir efsane metninde.',
        tag: 'rivayet',
      },
      {
        id: 'belisarius',
        stage: { k: 'gorsel', img: 'belisariuskule', kb: 'in', pos: '12% 46%' },
        note: 'Nicolas de Fer, 1696: solda, Marmara kıyısının önünde denizde “Tour de Belisaire”.',
        text: '**Efsane:** Justinianus’un komutanı Belisarius kör edilip “Belisarius’a bir obolos verin” diye dilendi; Yenikapı açığındaki kule de onun adını taşır.\n\n**Tarih:** Belisarius 562’de yargılandı, 563’te affedildi, 565’te öldü. Körlük hikâyesi yüzyıllar sonra çıkar. Kuleyi ona bağlayan çağdaş bir kaynak yok; Piri Reis’in haritasında adı *Kule-i Hamza*.',
        tag: 'rivayet',
        hold: 15000,
      },
    ],
  },
  {
    id: 'kusatmalar',
    num: 'VIII',
    title: 'Kuşatmalar çağı',
    short: 'Kuşatmalar',
    dates: '565 – 1081',
    name: 'Konstantinopolis',
    nameNote: 'uzaktan Mikligarðr, Tsarigrad, Fulin',
    rulers: 'Herakleios (610–641) · III. Leon (717–741) · II. Basileios (976–1025)',
    beats: [
      {
        id: 'ordular',
        stage: { k: 'harita', view: 'sehir', layers: ['theodosius', 'blakherna', 'denizsurlari', 'ordular'], draw: ['ordular'] },
        text: 'Dört yüz yıl boyunca neredeyse her kuşak bir kuşatma gördü: 626’da Avarlar ve Persler, 674–678 ve 717–718’de Araplar, sonra Bulgarlar ve Ruslar. Kara surları hiç aşılmadı.',
        tag: 'şematik',
      },
      {
        id: 'rum-atesi',
        stage: { k: 'gorsel', img: 'rumatesi', kb: 'in' },
        note: 'Rum ateşi, 12. yüzyıl Madrid Skylitzes yazmasında.',
        text: 'Silahın adı Rum ateşi: suda sönmeyen, sıvı bir yangın. Arap donanmaları onunla yakıldı.',
        card: { t: 'Rum ateşinin formülü bugün bilinmiyor: devlet sırrıydı ve sırrıyla birlikte kayboldu.', src: 'Araştırma §8 [K49]' },
      },
      {
        id: 'uzak-adlar',
        stage: { k: 'adlar', set: 'disaridan' },
        text: 'Uzaktan herkes başka bir ad verdi. İskandinavlar *Mikligarðr*, “Büyük Kale”. Slavlar *Tsarigrad*, “İmparatorun şehri”. Araplar *Qusṭanṭīniyya*. Çin kayıtları *Fulin*.',
        hold: 11000,
      },
      {
        id: 'runler',
        stage: { k: 'gorsel', img: 'runler', kb: 'in' },
        text: 'Ayasofya’nın üst galerisinde mermere kazınmış bir run yazısı; okunabilen parça “…ftan”, yani Halfdan. Muhtemelen imparatorun İskandinav muhafızlarından, Vareglerden biri.',
        card: { t: 'Anlatılara göre Magnaura’daki tahtın yanında mekanik aslanlar kükrer, kuşlar öterdi. 949’da gelen elçi Liutprand böyle bir taht anlatır.', src: 'Araştırma §8 [K59]' },
      },
    ],
  },
  {
    id: 'latinler',
    num: 'IX',
    title: '1204',
    short: '1204',
    dates: '1081 – 1261',
    name: 'Konstantinopolis',
    nameNote: 'Latinler için Constantinopolis',
    rulers: 'I. Aleksios Komnenos (1081–1118) · Latin imparatorları (1204–1261) · VIII. Mikhail Palaiologos',
    beats: [
      {
        id: 'mahalleler',
        stage: { k: 'harita', view: 'halic', layers: ['theodosius', 'denizsurlari'], marks: ['italyan'] },
        text: 'Haliç kıyısında Venedik, Pisa, Amalfi ve Ceneviz tüccarlarının mahalleleri. 12. yüzyılın sonunda yaklaşık 400.000 kişinin 60.000–80.000’i yabancıydı. 1182’de öfke kanlı bir ayaklanmaya döndü.',
      },
      {
        id: 'haclilar',
        stage: { k: 'gorsel', img: 'delacroix', kb: 'in' },
        note: 'Delacroix, *Haçlıların Konstantinopolis’e girişi*, 1840: olaydan altı yüz yıl sonra yapılmış romantik bir tablo.',
        text: '12 Nisan 1204. Kudüs’e gitmesi gereken Dördüncü Haçlı ordusu, Venedik gemilerinden Haliç surlarına tırmandı. Üç gün yağma.',
      },
      {
        id: 'atlar',
        stage: { k: 'harita', view: 'severus', layers: ['denizsurlari', 'yollar'], marks: ['hipodrom', 'ayasofya'], tint: 'yangin' },
        text: 'Hipodrom’un dört yaldızlı at heykeli Venedik’e götürüldü; bugün San Marco’da. Seferin başındaki yaşlı ve kör Doç Enrico Dandolo şehirde öldü ve Ayasofya’ya gömüldü.',
        card: { t: 'San Marco’nun “bronz” denen atları aslında en az %96,67 bakır.', src: 'Araştırma §9 [K66]' },
      },
      {
        id: 'altinkapi',
        stage: { k: 'harita', view: 'yarimada', layers: ['theodosius', 'blakherna', 'denizsurlari'], marks: ['altinkapi'] },
        text: '1261. İznik’ten gelen bir general şehri neredeyse rastlantıyla geri aldı. 15 Ağustos’ta VIII. Mikhail Palaiologos Altınkapı’dan girdi: kapının son zafer girişi.',
      },
    ],
  },
  {
    id: 'galata',
    num: 'X',
    title: 'Galata ve iki hisar',
    short: 'Galata',
    dates: '1261 – 1453',
    name: 'Konstantinopolis',
    nameNote: 'Türkler için artık İstanbul',
    rulers: 'Palaiologoslar · Yıldırım Bayezid (1389–1402) · II. Mehmed',
    beats: [
      {
        id: 'ceneviz',
        stage: { k: 'harita', view: 'halic', layers: ['theodosius', 'blakherna', 'denizsurlari', 'galata'], draw: ['galata'], marks: ['galatakulesi'] },
        text: 'Haliç’in karşısına Cenevizliler yerleşti ve kendi surlarını yaptı. 1348’de bir kule yükseldi; adı “Kutsal Haç Kulesi”, bugünkü Galata Kulesi.',
      },
      {
        id: 'deesis',
        stage: { k: 'gorsel', img: 'deesis', kb: 'in', pos: '50% 35%' },
        note: 'Deesis mozaiği, Ayasofya, 1261’den sonra.',
        text: 'Surların içi boşalıyordu: bağlar, bostanlar, köy gibi mahalleler. 1347’de Kara Ölüm. Ama sanat son bir kez parladı.',
      },
      {
        id: 'hisarlar',
        stage: { k: 'harita', view: 'dar', marks: ['anadoluhisari', 'rumelihisari'] },
        text: 'Osmanlılar yaklaşıyordu. Yıldırım Bayezid Asya yakasına Anadoluhisarı’nı yaptırdı. 1452’de II. Mehmed karşısına Rumelihisarı’nı dikti: Boğaz’ın en dar yeri, Dareios’un geçtiği yer.',
        card: { t: 'Rumelihisarı bir yıl dolmadan yükseldi: 1452 baharında başlandı, aynı yıl bitti. Üç büyük kulesini üç paşa yaptırdı.', src: 'Araştırma §10 [K16]' },
      },
      {
        id: 'stin-poli',
        stage: { k: 'harita', view: 'yarimada', layers: ['theodosius', 'blakherna', 'denizsurlari', 'galata'] },
        quote: { orig: 'στην Πόλι', lang: 'el', t: '“stin Poli”: Şehre, Şehir’de', by: 'Rumların gündelik sözü' },
        text: 'Türkler şehre artık İstanbul diyordu. Ad, Rumların şehirden söz ederken kullandığı sözden geliyordu. 1403’te Kastilyalı elçi Clavijo yazar: Rumlar buraya *Escomboli* der.',
      },
    ],
  },
  {
    id: 'fetih',
    num: 'XI',
    title: 'Elli üç gün',
    short: '1453',
    dates: '6 Nisan – 29 Mayıs 1453',
    name: 'Konstantinopolis',
    rulers: 'XI. Konstantinos Palaiologos (1449–1453) · II. Mehmed (1451–1481)',
    beats: [
      {
        id: 'zincir',
        stage: { k: 'harita', view: 'halic', layers: ['theodosius', 'blakherna', 'denizsurlari', 'galata', 'zincir'], draw: ['zincir'] },
        text: '6 Nisan 1453. Haliç’in ağzına zincir gerildi. Surların ardında Sphrantzes’in saydığı 4.773 Rum ve 200 yabancı; karşılarında on binlerce asker ve Orban’ın dev topu.',
        card: { t: 'Zincirin parçaları bugün İstanbul Arkeoloji Müzeleri’nde ve Rumeli Hisarı’nın bahçesinde.', src: 'Araştırma §11 [K5][K16]' },
      },
      {
        id: 'top-atesi',
        stage: { k: 'gorsel', img: 'tavernier', kb: 'sol' },
        note: 'Kuşatma, Jean Le Tavernier’nin 1455’ten sonra yaptığı minyatürde.',
        text: 'En ağır ateş Lykos vadisine, surların en zayıf yerine. 20 Nisan’da dört gemi Osmanlı donanmasını yarıp zincirin ardına geçti.',
      },
      {
        id: 'gemiler-karadan',
        stage: { k: 'video', v: 'gemiler' },
        text: '21–22 Nisan gecesi. Donanma Boğaz kıyısından kızaklarla karaya çekildi, Galata’nın arkasındaki tepeler aşıldı, gemiler Kasımpaşa’dan Haliç’e indi. Sabah zincirin içinde yetmiş kadar gemi vardı.',
        tag: 'şematik',
        hold: 13000,
      },
      {
        id: 'gemiler-harita',
        stage: { k: 'harita', view: 'gemiler', layers: ['galata', 'zincir', 'gemiler', 'denizsurlari'], marks: ['dolmabahce', 'taksim', 'kasimpasa'] },
        text: 'Tam güzergâh tartışmalı. Bugünkü araziye göre Boğaz’dan Haliç’e Galata surlarının dışından inen her yol en az ~70 metrelik bir sırtı aşıyor: yirmi katlı bir bina kadar.',
        tag: 'hesap',
      },
      {
        id: 'zonaro',
        stage: { k: 'gorsel', img: 'zonaro_gemiler', kb: 'sag' },
        note: 'Fausto Zonaro, *Gemilerin Haliç’e indirilmesi*, 1908.',
        text: '29 Mayıs, şafaktan önce: üç dalga saldırı. Cenevizli komutan Giustiniani yaralanıp çekilince savunma çöktü. XI. Konstantin’in nasıl öldüğü bilinmiyor.',
      },
      {
        id: 'giris',
        stage: { k: 'gorsel', img: 'zonaro_giris', kb: 'in' },
        note: 'Fausto Zonaro, *Fatih’in İstanbul’a girişi*, 1903.',
        text: 'II. Mehmed şehre girdi ve Ayasofya’ya gitti. 1 Haziran’da orada ilk cuma namazı kılındı. Fatih kendini Roma’nın mirasçısı saydı: *Kayser-i Rûm*.',
        card: { t: '29 Mayıs 1453 bir salıydı. Rumlar arasında salı o günden beri uğursuz sayılır.', src: 'Araştırma §11 [K6]' },
      },
    ],
  },
  {
    id: 'kostantiniyye',
    num: 'XII',
    title: 'Yeniden kuruluş',
    short: 'Kostantiniyye',
    dates: '1453 – 1520',
    name: 'Kostantiniyye',
    nameNote: 'halk dilinde İstanbul; söz oyunuyla İslambol',
    rulers: 'II. Mehmed · II. Bayezid (1481–1512) · I. Selim (1512–1520)',
    beats: [
      {
        id: 'iskan',
        stage: { k: 'grafik', g: 'hane1477' },
        text: 'Şehir boşalmıştı. Mehmed önce gönüllü göç çağırdı; olmayınca Anadolu’dan ve Rumeli’den aileleri zorla getirtti. 1477 sayımı: 15.174 hane.',
      },
      {
        id: 'katmanlar',
        stage: { k: 'harita', view: 'yarimada', layers: ['theodosius', 'blakherna', 'denizsurlari', 'galata'], marks: ['topkapisarayi', 'fatihcamii', 'eskisaray', 'bedesten', 'yedikule', 'eyup'] },
        text: 'Topkapı Sarayı eski akropolün, yani Byzantion’un kurulduğu tepenin üstüne; Fatih Camii Konstantin’in mezarının, Havariler Kilisesi’nin yerine yapıldı. Şehir eski katmanlarının üstüne yazılıyordu.',
      },
      {
        id: 'leonardo',
        stage: { k: 'gorsel', img: 'leonardo', kb: 'sag' },
        note: 'Leonardo da Vinci’nin Haliç köprüsü taslağı, 1502.',
        text: '1502–1503. II. Bayezid Haliç’e bir köprü istedi. Leonardo da Vinci 240 metrelik tek kemerli bir taş köprü çizdi. Yapılmadı.',
        card: { t: '1492’de İspanya’dan kovulan Yahudiler şehre yerleşti. Şehirde basılan ilk kitap da İbranice’ydi: ibn Nahmias kardeşlerin bastığı *Arba’ah Turim* (1493; kimine göre 1503–1504).', src: 'Araştırma §12 [K127]' },
      },
      {
        id: 'schedel',
        stage: { k: 'gorsel', img: 'schedel', kb: 'sol' },
        note: 'Nürnberg Kroniği’nde Konstantinopolis, 1493.',
        text: 'Resmî adı *Kostantiniyye*: Arapça Qusṭanṭīniyya’dan. Halk dilinde İstanbul. Bir de söz oyunu: *İslambol*, “İslam’ı bol”.',
      },
    ],
  },
  {
    id: 'sinan',
    num: 'XIII',
    title: 'Silüetin doğuşu',
    short: 'Sinan',
    dates: '1520 – 1600',
    name: 'Kostantiniyye',
    nameNote: 'onur adları Dersaadet, Âsitâne',
    rulers: 'I. Süleyman (1520–1566) · II. Selim · III. Murad · Mimar Sinan (1539–1588)',
    beats: [
      {
        id: 'siluet-bizans',
        stage: { k: 'siluet', upto: 'bizans' },
        text: 'Karşı kıyıdan, Salacak’tan bakalım. 1453’te tepelerde yalnız Ayasofya’nın kubbesi ve Bizans’tan kalanlar vardı.',
        hold: 8000,
      },
      {
        id: 'siluet-fatih',
        stage: { k: 'siluet', upto: 'bayezid' },
        text: 'Ayasofya’ya minareler eklendi; dördüncü tepeye Fatih Camii, üçüncü tepeye Bayezid Camii.',
        hold: 8000,
      },
      {
        id: 'siluet-sinan',
        stage: { k: 'siluet', upto: 'sinan' },
        text: 'Ve Mimar Sinan: elli yıla yakın baş mimarlıkta tepeleri birer birer taçlandırdı. Şehzade (1548), Süleymaniye (1557), Rüstem Paşa, Ayasofya’nın batı minareleri.',
        tag: 'şematik',
      },
      {
        id: 'lorichs',
        stage: { k: 'video', v: 'lorichs' },
        text: '1559’da Danimarkalı ressam Melchior Lorichs on bir metreyi aşan bir panoramayla bu silüeti tam doğarken çizdi. Bu kitaplığın levhaları onun 1902 tıpkıbasımından.',
        hold: 12000,
      },
      {
        id: 'sinan-portre',
        stage: { k: 'gorsel', img: 'lokman_sinan', kb: 'in', pos: '25% 40%' },
        note: 'Ölçü çubuklu ak sakallı figür Mimar Sinan olarak bilinir: Kanuni’nin türbesinin yapımı, 1579 minyatürü.',
        text: 'Şehrin onur adları çoğaldı: *Dersaadet*, “Mutluluk Kapısı”; *Âsitâne*, “Eşik”; *Pâyitaht*, “tahtın ayağı”.',
        card: { t: 'İstanbul’un ilk kahvehanesi 1554 ya da 1555’te açıldı. III. Murad kapatılmalarını emretti, emir uygulanmadı.', src: 'Araştırma §13 [K88][K128]' },
      },
      {
        id: 'rasathane',
        stage: { k: 'gorsel', img: 'taqi', kb: 'sol' },
        note: 'Takiyüddin’in rasathanesi, *Şehinşahnâme*, 1581 civarı.',
        text: '1577: Takiyüddin’in Tophane sırtındaki rasathanesi, Tycho Brahe’ninkiyle aynı yıllarda kuruldu. Üç yıl sonra yıktırıldı.',
      },
    ],
  },
  {
    id: 'lale',
    num: 'XIV',
    title: 'Lale ve yangın',
    short: 'Lale Devri',
    dates: '1600 – 1808',
    name: 'Kostantiniyye',
    nameNote: 'sikkelerde İslambol',
    rulers: 'I. Ahmed (1603–1617) · III. Ahmed ve Nevşehirli İbrahim Paşa · III. Selim',
    beats: [
      {
        id: 'sultanahmet',
        stage: { k: 'siluet', upto: 'yenicami' },
        text: '1617: Hipodrom’un kenarında, Bizans Büyük Sarayı’nın üstünde altı minareli Sultanahmet Camii. 1665’te Eminönü’nde Yeni Cami.',
        hold: 8500,
      },
      {
        id: 'yangin',
        stage: { k: 'siluet', upto: 'yenicami', fire: true },
        text: 'Ahşap şehrin kaderi yangındı. 1660’ta kırk dokuz saat süren yangında şehrin üçte ikisi yandı. 1720’de ilk tulumbacı ocağı kuruldu.',
        card: { t: '17. yüzyıl ortası için verilen rakamlara göre şehre her yıl 4 milyon koyun ve 3 milyon kuzu sürülür, günde 500 ton un tüketilirdi.', src: 'Araştırma §13–§14 [K91]' },
      },
      {
        id: 'levni',
        stage: { k: 'gorsel', img: 'surname22b', kb: 'in' },
        note: 'Levnî, *Surnâme-i Vehbî*, 1720 şenliği.',
        text: 'Lale Devri (1718–1730): Sadabad köşkleri, lale merakı, Levnî’nin minyatürleri. 1729’da İbrahim Müteferrika’nın matbaasından ilk Arap harfli Türkçe kitap çıktı: *Vankulu Lügati*, iki cilt, 500 adet.',
      },
    ],
  },
  {
    id: 'modern',
    num: 'XV',
    title: 'Köprü, buhar, tünel',
    short: 'Modernleşme',
    dates: '1808 – 1908',
    name: 'Kostantiniyye',
    nameNote: '1876 Anayasası’nda “İstanbul”',
    rulers: 'II. Mahmud (1808–1839) · Abdülmecid · Abdülaziz · II. Abdülhamid',
    beats: [
      {
        id: 'galata-koprusu',
        stage: { k: 'harita', view: 'galata', layers: ['galata', 'galatakoprusu'], draw: ['galatakoprusu'] },
        text: '1845: Haliç’in üstüne ilk Galata Köprüsü. Geçmek paralıydı; köprü parası 31 Mayıs 1930’a kadar toplandı.',
      },
      {
        id: 'abdullah',
        stage: { k: 'gorsel', img: 'abdullah_kopru', kb: 'sag' },
        note: 'Galata Köprüsü, Abdullah Frères, 1880–1893.',
        text: '1851’de kurulan Şirket-i Hayriye, Osmanlı’nın ilk anonim şirketi, Boğaz’a vapurlar çıkardı; ilk sefer 1854’te Üsküdar’a.',
      },
      {
        id: 'tunel',
        stage: { k: 'harita', view: 'galata', layers: ['galata', 'galatakoprusu', 'tunel'], draw: ['tunel'], marks: ['karakoy', 'beyoglu'] },
        text: '17 Ocak 1875: Karaköy’den Beyoğlu’na Tünel. Londra’dan sonra dünyanın en eski ikinci yeraltı kent demiryolu.',
        card: { t: 'Boğaz’ın altından tren fikri Marmaray’dan en az 122 yıl eski: 1891’de Simon Préault, içinden buharlı trenlerin geçeceği bir tüp önerdi.', src: 'Araştırma §15 [K114]' },
      },
      {
        id: 'payitaht',
        stage: { k: 'gorsel', img: 'yenicami1895', kb: 'in' },
        note: 'Yeni Cami ve Eminönü, 1895 civarı fotokrom.',
        quote: { t: '“Devlet-i Osmaniyenin payitahtı İstanbul şehridir.”', by: 'Kanun-ı Esasî, 1876' },
        text: 'Nüfus 1874’te 827.750.',
      },
    ],
  },
  {
    id: 'isgal',
    num: 'XVI',
    title: 'İşgal ve kurtuluş',
    short: 'İşgal',
    dates: '1908 – 1923',
    name: 'Kostantiniyye / İstanbul',
    nameNote: 'işgal kuvvetleri için Constantinople',
    rulers: 'V. Mehmed Reşad · VI. Mehmed Vahdeddin',
    beats: [
      {
        id: 'bolgeler',
        stage: { k: 'harita', view: 'sehir', layers: ['theodosius', 'galata'], marks: ['stambul', 'pera', 'asya'] },
        text: '13 Kasım 1918: İtilaf donanması İstanbul önlerine demirledi. 1919’da şehir üç polis bölgesine ayrıldı: eski şehir Fransızlara, Pera–Galata İngilizlere, Kadıköy ve Üsküdar İtalyanlara.',
      },
      {
        id: 'isgal-foto',
        stage: { k: 'gorsel', img: 'isgal', kb: 'sol' },
        note: 'İşgal yıllarında Galata rıhtımı (fotoğrafın tarihi belirsiz).',
        text: '23 Mayıs 1919’da Sultanahmet’te İzmir’in işgaline karşı büyük miting. Aynı yıllarda yaklaşık 150.000 Rus mülteci şehre sığındı.',
        card: { t: 'Beyoğlu’ndaki pasajın “Çiçek Pasajı” adı, anlatıya göre, çiçek satan Rus mülteci kızlardan.', src: 'Araştırma §16 [K131] (yaygın anlatı)' },
      },
      {
        id: 'kurtulus',
        stage: { k: 'gorsel', img: 'kurtulus', kb: 'in' },
        note: 'Türk birlikleri şehirde, 6 Ekim 1923.',
        text: '6 Ekim 1923: Türk birlikleri şehre girdi. Bir hafta sonra, 13 Ekim’de başkent Ankara oldu. 330’dan beri süren, yaklaşık 1.600 yıllık başkentlik bitti.',
      },
    ],
  },
  {
    id: 'cumhuriyet',
    num: 'XVII',
    title: 'Metropol',
    short: 'Cumhuriyet',
    dates: '1923 – bugün',
    name: 'İstanbul',
    beats: [
      {
        id: 'ad',
        stage: { k: 'adlar', set: 'istanbul' },
        text: '1930’dan itibaren Türkiye dünyadan şehrin Türkçe adını kullanmasını istedi. 1953’te bir Amerikan şarkısı bile bunu anlattı: “Istanbul (Not Constantinople)”.',
        hold: 10000,
      },
      {
        id: 'kopruler',
        stage: { k: 'harita', view: 'bogaz', layers: ['kopruler'], draw: ['kopruler'], marks: ['bogazici', 'fsm', 'yss'] },
        text: 'Boğaz’ın üstüne üç asma köprü: 1973, 1988, 2016. Ortadaki Fatih Sultan Mehmet Köprüsü, Dareios’un gemi köprüsünün geleneksel yerine çok yakın: aynı dar geçit, 2.500 yıl arayla.',
      },
      {
        id: 'nufus',
        stage: { k: 'grafik', g: 'nufus' },
        text: '1950’lerden sonra Anadolu’dan büyük göç. Nüfus 1950’de bir milyon kadardı; elli yılda on katına çıktı.',
      },
      {
        id: 'bugun',
        stage: { k: 'gorsel', img: 'panorama2014', kb: 'sag' },
        text: '2013’te Marmaray Boğaz’ın altından geçti. Kazısı Yenikapı’da Theodosius Limanı’nı, otuzdan fazla Bizans batığını ve sekiz bin yılı aşkın bir köyü çıkardı. Hikâye başladığı yere döndü.',
      },
    ],
  },
];

export const CLOSING: readonly Beat[] = [
  {
    id: 'adlar',
    stage: { k: 'adlar', set: 'hepsi' },
    text: 'Aynı burun, yirmi yedi yüzyıl, onlarca ad.',
    hold: 9000,
  },
  { id: 'kunye', stage: { k: 'kunye' }, hold: 6000 },
];

/** Kapanışta sırayla beliren adlar (araştırma §18). Son kalan: İstanbul. */
export const ALL_NAMES: readonly { n: string; lang?: string; gloss: string }[] = [
  { n: 'Lygos', gloss: 'Plinius’ta, tek tanık' },
  { n: 'Βυζάντιον', lang: 'grc', gloss: 'Byzantion' },
  { n: 'Byzantium', gloss: 'Latince' },
  { n: 'Augusta Antonina', gloss: 'Severus, ~200' },
  { n: 'Nova Roma', gloss: '“Yeni Roma”, 330' },
  { n: 'Κωνσταντινούπολις', lang: 'grc', gloss: 'Konstantinopolis' },
  { n: 'ἡ Πόλις', lang: 'grc', gloss: '“Şehir”' },
  { n: 'Basileuousa', gloss: '“Hüküm süren”' },
  { n: 'Mikligarðr', lang: 'non', gloss: 'İskandinavlar' },
  { n: 'Цариград', lang: 'cu', gloss: 'Tsarigrad, Slavlar' },
  { n: 'القسطنطينية', lang: 'ar', gloss: 'Qusṭanṭīniyya' },
  { n: '拂菻', lang: 'zh', gloss: 'Fulin, Çin kayıtları' },
  { n: 'Escomboli', gloss: 'Clavijo, 1403' },
  { n: 'Kostantiniyye', gloss: 'Osmanlı resmî adı' },
  { n: 'İslambol', gloss: '“İslam’ı bol”' },
  { n: 'Dersaadet', gloss: '“Mutluluk Kapısı”' },
  { n: 'Âsitâne', gloss: '“Eşik”' },
  { n: 'Pâyitaht', gloss: '“Tahtın ayağı”' },
  { n: 'Bolis', lang: 'hy', gloss: 'Ermenice “Şehir”' },
  { n: 'Stamboul', gloss: 'Batı dilleri' },
  { n: 'İstanbul', gloss: 'στην Πόλι, “Şehre”' },
];

/** "Uzaktan" adlar sahnesi (§8) */
export const OUTER_NAMES: readonly { n: string; lang?: string; who: string; gloss: string }[] = [
  { n: 'Mikligarðr', lang: 'non', who: 'İskandinavlar', gloss: '“Büyük Kale”' },
  { n: 'Цариград', lang: 'cu', who: 'Slavlar', gloss: 'Tsarigrad, “İmparatorun şehri”' },
  { n: 'القسطنطينية', lang: 'ar', who: 'Araplar', gloss: 'Qusṭanṭīniyya' },
  { n: '拂菻', lang: 'zh', who: 'Çin kayıtları', gloss: 'Fulin' },
  { n: 'Rūmiyyat al-kubrā', who: 'Arapça', gloss: '“Romalıların büyük şehri”' },
  { n: 'Takht-e Rum', who: 'Farsça', gloss: '“Roma’nın tahtı”' },
];

/** 1477 tahriri (hane sayıları; araştırma §12, §30) */
export const HANE_1477: readonly { k: string; n: number }[] = [
  { k: 'Müslüman', n: 9486 },
  { k: 'Rum', n: 3743 },
  { k: 'Yahudi', n: 1647 },
  { k: 'Kırımlı Hristiyan', n: 267 },
  { k: 'Çingene', n: 31 },
];

/** Nüfus noktaları (araştırma §30). Aralarına eğri çizilmez; tanım dönemden döneme değişir. */
export const NUFUS: readonly { y: number; n: number; label: string; note: string }[] = [
  { y: 500, n: 450000, label: '~500', note: 'yarım milyona yakın (tahmin)' },
  { y: 1100, n: 400000, label: '10–12. yy', note: '~400.000 (tahmin)' },
  { y: 1550, n: 500000, label: '16. yy ortası', note: '~500.000 (400.000–700.000)' },
  { y: 1874, n: 827750, label: '1874', note: '827.750 (sayım)' },
  { y: 1914, n: 1125000, label: '1914', note: '~1.125.000' },
  { y: 1924, n: 500000, label: '1924', note: '~500.000' },
  { y: 1950, n: 1000000, label: '1950', note: '~1 milyon' },
  { y: 2000, n: 10000000, label: '2000', note: '~10 milyon (metropol)' },
  { y: 2024, n: 15700000, label: 'bugün', note: '~15,7 milyon' },
];

export const TAG_TEXT: Record<Tag, string> = {
  rivayet: 'rivayet',
  tartışmalı: 'tartışmalı',
  'geç kaynak': 'geç kaynak',
  hesap: 'hesap',
  şematik: 'şematik',
  'tek kaynak': 'tek kaynak',
};
