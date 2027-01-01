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

import type { CanliId } from './canlandirma';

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
  // XII. bölümün minyatür anı (3B maket): Eyüp'ten Yedikule'ye, Topkapı'ya Fatih'in şehri
  fatihsehri: { c: [41.0212, 28.9596], w: 6600, h: 7800 },
  // XVII. bölümün 3B anı (maketin kutusunda): Boğaziçi ile Fatih Sultan Mehmet köprüleri arası; 2B'de `bogaz`
  ikikopru: { c: [41.0683, 29.048], w: 4200, h: 5600 },
  // III. ve X. bölümün 3B anları: Boğaz'ın dar yeri, maketin kutusunda. Kutunun kuzey kenarı köprünün yalnız ~1 km
  // ötesinde; dar kadraj ve kenara sırt veren açılar tahtanın kenarını kadrajın dışında tutar (2B'de `dar`)
  darYakin: { c: [41.0816, 29.06], w: 1800, h: 1530 },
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
export type VideoId = 'lorichs';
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
      /** Adı olmayan çerçeve (kapanış haritası: dönem ya da yer); verilirse `view` yerine o sığdırılır. */
      frame?: MapView;
      /** MARKS dışındaki işaretler (kapanış haritasının yerleri); `pick` ile tıklanabilir. */
      pins?: readonly { key: string; ll: LatLon; label: string; sub?: string; pick?: string; sel?: boolean }[];
    }
  /** Canlı sahne (components/tarih/sahne): `id` sahne klasörü, `an` o sahnedeki çekim */
  | { k: 'sahne'; id: string; an: string }
  | { k: 'gorsel'; img: string; /** Ken Burns yönü */ kb?: 'in' | 'out' | 'sol' | 'sag' | 'yukari'; pos?: string }
  | { k: 'siluet'; upto: SilhouetteStep; fire?: boolean }
  | { k: 'grafik'; g: ChartId }
  | { k: 'adlar'; set: 'disaridan' | 'hepsi' | 'istanbul' }
  /** Kapanış: dönemlere göre etkileşimli şehir haritası (lib/tarih/atlas.ts) */
  | { k: 'atlas' };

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
  /** Canlı sahnede: olayı anlatan dönem eseri ya da buluntu (IMAGES), kartta küçük resim olarak */
  eser?: { img: string; note: string };
  /** Anlatımdan sonra oynayan canlandırma videosu (lib/tarih/canlandirma.ts) */
  canli?: CanliId;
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
      by: 'Herodotos, *Tarih* · MÖ 5. yüzyıl',
    },
    text: 'Herodotos kitabının ilk cümlesinde yaptığı işi *historíē*, yani “araştırma” diye tanımlar; Batı dillerinde “tarih” anlamına gelen sözcük buradan türemiştir. Boğaz’a kurulan ilk köprüyü bize anlatan da bu kitaptır.',
    hold: 9000,
  },
  {
    id: 'ucus',
    stage: { k: 'harita', view: 'bogaz' },
    text: 'İstanbul Boğazı, Karadeniz’i Marmara’ya bağlayan otuz bir kilometrelik bir su yoludur. En dar yerinde iki kıyıyı yalnızca yedi yüz metre kadar ayırır. Asya ile Avrupa’nın bu kadar yaklaştığı bu geçit, şehrin bütün tarihini belirleyecektir.',
    hold: 12500,
  },
  {
    id: 'sahne',
    stage: { k: 'harita', view: 'yarimada' },
    text: 'Boğaz’ın güney ucunda, üç yanı suyla çevrili bir burun uzanır: kuzeyinde Haliç, doğusunda Boğaz, güneyinde Marmara vardır. Yalnızca batı yanı karaya açıktır. Bu yüzden şehrin yüzyıllar boyunca yapılan bütün büyük surları, o tek kara cephesini kapatmak için kurulacaktır.',
    card: {
      t: 'Byzantion’un ilk zenginliği balıktan geldi. Strabon’un anlattığına göre Karadeniz’den inen palamut sürüleri Kalkhedon kıyısındaki beyaz bir kayadan ürküp karşı kıyıya yönelir, akıntı da onları Haliç’e sürerdi. Orada balık elle tutulacak kadar boldu.',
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
        text: 'İstanbul topraklarındaki en eski insan izleri, Küçükçekmece Gölü’nün kuzeyindeki Yarımburgaz Mağarası’nda bulundu. Kazılarda çakmaktaşından aletlerle birlikte beş binden fazla mağara ayısı kemiği çıktı. Kemiklerde alet izi yoktur: insanlar ayıları avlamamış, mağarayı onlarla farklı mevsimlerde paylaşmış olmalıdır. Buluntuların yaşı kesin değildir; aşağı yukarı 250.000 ile 180.000 yıl öncesine tarihlenir.',
        tag: 'tartışmalı',
        card: {
          t: 'Yarımburgaz Mağarası 1971’de *Ali Baba ve Kırk Haramiler* filminde hazine mağarası olarak kullanıldı. Sonraki dizi çekimleri sırasında mağaradaki Bizans dönemi freskleri kazınarak tahrip edildi.',
          src: 'Araştırma §1 [K10]',
        },
      },
      {
        id: 'yenikapi-koy',
        stage: { k: 'sahne', id: 'yenikapi-koyu', an: 'yenikapi-koy' },
        text: 'Tarihî Yarımada’nın en eski yerleşmesi ise Yenikapı’da, bugünkü deniz seviyesinin altında ortaya çıktı. Sekiz bin yılı aşkın bu köyde ahşap kulübelerin izleri ve ölülerin cenin biçiminde kıvrılarak gömüldüğü mezarlar bulundu. Köy kurulduğunda deniz bugünkünden alçaktı; kulübeler bir dere ağzının ve sazlığın yanında duruyordu.',
      },
      {
        id: 'ayak-izleri',
        stage: { k: 'sahne', id: 'yenikapi-koyu', an: 'ayak-izleri' },
        eser: { img: 'ayakizleri', note: 'Kazıda bulunan ayak izleri.' },
        text: 'Yenikapı’da, yumuşak kil üzerinde bırakılmış iki bini aşkın ayak izi de korunmuştu; bu, dünyada az rastlanan bir buluntudur. Bütün bu keşifler planlı bir arkeoloji projesinin değil, 2004’te başlayan Marmaray ve metro inşaatının ürünüdür. Kazılar 2013’e kadar sürdü.',
        card: {
          t: 'Aynı kazı, Bizans’ın Theodosius Limanı’nın dolgusu içinde otuzdan fazla gemi batığını da gün ışığına çıkardı. Buluntular yüzünden Marmaray projesi dört yıl gecikti.',
          src: 'Araştırma §1, §17 [K11][K12]',
        },
      },
      {
        id: 'fikirtepe',
        stage: { k: 'harita', view: 'kalkhedon', layers: ['eskikiyi'], marks: ['yenikapi', 'fikirtepe'] },
        text: 'Karşı yakada, Kadıköy’deki Fikirtepe’de de benzer bir topluluk yaşıyordu. Yarı toprağa gömülü yuvarlak kulübelerde oturan bu insanlar koyun, keçi, domuz ve sığır besliyor, yunus ve on üç tür balık avlıyordu. Ölülerini evlerinin tabanının altına gömerlerdi. Yenikapı ve Fikirtepe, avcılıktan çiftçiliğe geçen ilk köy topluluklarının izlerini taşır.',
      },
      {
        id: 'lygos',
        stage: { k: 'harita', view: 'akropol', marks: ['lygos'] },
        quote: { t: '“Byzantium, özgür bir devlet; eskiden Lygos denirdi.”', by: 'Yaşlı Plinius, *Naturalis Historia* · MS 1. yüzyıl' },
        text: 'Sarayburnu’ndaki yerleşmenin bilinen ilk adı yalnızca bu cümle sayesinde bize ulaştı. Lygos’u anan başka bir antik yazar yoktur; adın ne anlama geldiği ve burada kimlerin yaşadığı bilinmiyor. Topkapı Sarayı’ndaki kazılarda Tunç Çağı’na uzanan izler bulunması, burunda Byzantion’dan önce de bir yerleşme olduğunu düşündürür.',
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
        text: 'MÖ 7. yüzyılda Yunan şehirleri Akdeniz ve Karadeniz kıyılarında koloniler kuruyordu. Yunanistan’daki Megara’dan gelen göçmenler önce karşı kıyıya yerleşti ve MÖ 685 dolaylarında Kalkhedon’u, bugünkü Kadıköy’ü kurdu. Herodotos’a göre on yedi yıl sonra bir başka göçmen topluluğu karşıdaki Sarayburnu’na yerleşti. Geleneğe göre onlar da Megaralıydı ve kurdukları şehrin adı Byzantion’du.',
      },
      {
        id: 'akropol',
        stage: { k: 'harita', view: 'akropol', layers: ['akropol'], draw: ['akropol'], marks: ['milion'] },
        text: 'Byzantion’un akropolü, bugün Topkapı Sarayı’nın bulunduğu tepedeydi. Çok sonra yazılmış bir anlatıya göre yirmi yedi kuleli küçük bir surla çevriliydi. Bu surun karaya açılan kapılarından biri, yüzyıllar sonra imparatorluğun bütün yollarının ölçüleceği Milion’un yerinde duruyordu.',
        tag: 'geç kaynak',
      },
      {
        id: 'korler',
        stage: { k: 'harita', view: 'kalkhedon', layers: ['akropol'], marks: ['kalkhedon', 'byzantion'] },
        text: 'Şehrin kuruluşu sonraki yüzyıllarda bir efsaneye bağlandı. Rivayete göre kurucu Byzas Delfi kâhinine danışmış, kâhin de ona şehrini “körlerin karşısına” kurmasını söylemişti. Oysa bu sözün bilinen en eski biçimi Herodotos’ta bir Pers komutanının ağzındadır: Megabazos, bu eşsiz burnu görmeyip karşı kıyıya yerleşen Kalkhedonluların kör olması gerektiğini söylemişti.',
        tag: 'rivayet',
        card: {
          t: 'Bizans İmparatorluğu’nun halkı kendine her zaman “Romalı” dedi. “Bizans” adı, imparatorluk yıkıldıktan bir asır sonra Batılı bilginlerin kitaplarında yerleşti; bunu çoğunlukla Alman tarihçi Hieronymus Wolf’un 1557’de yayımladığı kaynak derlemesine bağlarlar. Ad, bu küçük koloniden geliyordu.',
          src: 'Araştırma §2 [K3][K4]',
        },
      },
      {
        id: 'sikke',
        stage: { k: 'gorsel', img: 'sikke', kb: 'in' },
        text: 'Byzantion’un MÖ 5. ve 4. yüzyıllarda bastığı gümüş sikkelerde, bir yunusun üzerinde duran bir boğa görülür. Boğa genellikle efsanede Boğaz’ı yüzerek geçen Io’ya ve “öküz geçidi” anlamına gelen Bosporos adına bağlanır. Yunus ise şehri geçindiren denizi ve balığı simgeler.',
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
        stage: { k: 'harita', view: 'dar' },
        text: 'MÖ 513’te Pers kralı I. Dareios, Karadeniz’in kuzeyindeki bozkırlarda yaşayan İskitlere karşı büyük bir sefer başlattı. Asya’dan Avrupa’ya geçmek isteyen ordunun önünde tek bir engel vardı: Boğaz.',
        hold: 9000,
      },
      {
        id: 'orta-nokta',
        stage: { k: 'harita', view: 'herodot', layers: ['herodot'], draw: ['herodot'], marks: ['byzantion', 'hieron', 'orta'] },
        quote: { t: '“…hesabım doğruysa, Byzantion ile Karadeniz ağzındaki tapınağın tam ortasında.”', by: 'Herodotos, *Tarih*' },
        text: 'Herodotos köprünün yerini bu sözlerle tarif eder. Su yolu boyunca ölçüldüğünde bu yarı yol, Boğaz’ın en dar geçidinin bir buçuk kilometre kadar kuzeyine düşer. Köprüden üç buçuk yüzyıl sonra yazan Polybios ise köprünün en dar yerde, Avrupa yakasındaki Hermaion burnunda kurulduğunun söylendiğini aktarır. Bu burun geleneksel olarak bugünkü Rumelihisarı’nın yeri sayılır.',
        tag: 'hesap',
      },
      {
        id: 'gemi-koprusu',
        stage: { k: 'sahne', id: 'pers-koprusu', an: 'gemi-koprusu' },
        text: 'Köprüyü Samoslu Yunan mühendis Mandrokles kurdu. Bu, taş bir köprü değil, yan yana bağlanmış gemilerin üzerine döşenmiş bir yoldu. Herodotos köprünün uzunluğunu vermez; bu geçidin genişliği bugün yedi yüz metre kadardır.',
        card: {
          t: 'Boğaz’ı köprüyle geçen bilinen ilk hükümdar bir Pers kralıydı. Herodotos’a göre köprüden geçen ordu 700.000 kişiydi ve ona 600 gemilik bir donanma eşlik ediyordu. Modern tarihçiler bu rakamları büyük ölçüde abartılı bulur.',
          src: 'Herodotos 4.87–88',
        },
      },
      {
        id: 'dareios-resim',
        stage: { k: 'sahne', id: 'pers-koprusu', an: 'dareios-resim' },
        eser: { img: 'darius', note: 'Dareios’un ordusu köprüde: 1850’de yayımlanmış bir kitap için hayal edilmiş sahne.' },
        text: 'Dareios geçişten önce Boğaz kıyısına beyaz mermerden iki dikili taş diktirdi. Birine çivi yazısıyla, öbürüne Yunan harfleriyle ordusundaki bütün kavimlerin adlarını yazdırdı. Herodotos’a göre Byzantionlular bu taşları sonradan şehre taşıyıp Artemis Orthosia sunağında kullandı.',
      },
      {
        id: 'mandrokles',
        stage: { k: 'sahne', id: 'pers-koprusu', an: 'mandrokles' },
        quote: {
          t: '“Balıklı Bosporos’u köprüleyen Mandrokles, Hera’ya gemi köprüsünün anısını adadı; Kral Dareios’un dileğini yerine getirip kendine taç, Samoslulara şan kazandı.”',
          by: 'Mandrokles’in adak resminin yazıtı, Herodotos’un aktarımıyla',
        },
        text: 'Dareios köprüden memnun kalıp Mandrokles’i cömertçe ödüllendirdi. Mandrokles de bu ödülle köprüyü ve geçen orduyu gösteren bir resim yaptırıp Samos’taki Hera tapınağına adadı. Resim kayboldu, yazıtı Herodotos sayesinde biliyoruz. Köprünün sonu ise bilinmiyor: Dareios sonuçsuz kalan İskit seferinden dönerken Boğaz’ı değil, Çanakkale Boğazı’nı kullandı.',
      },
      {
        id: 'yilan',
        stage: { k: 'gorsel', img: 'yilan1574', kb: 'yukari' },
        note: 'Yılanlı Sütun, başları henüz yerindeyken: 1574’te bir Alman ressamın çizimi.',
        text: 'Otuz dört yıl sonra, MÖ 479’da, Yunanistan’ı işgal eden Pers ordusu Plataia’da yenildi. Galip Yunan şehirleri ganimetin bir bölümüyle Delfi’deki Apollon tapınağına, üç başlı bronz bir yılanın taşıdığı altın bir sunak adadı. Sekiz yüz yıl sonra Konstantin bu bronz yılanı yeni başkentine getirecekti; Yılanlı Sütun bugün hâlâ Sultanahmet’te durur.',
        card: {
          t: 'Sunağa önce yalnızca komutan Pausanias’ı öven bir beyit kazınmıştı. Spartalılar beyiti sildirip yerine Perslere karşı savaşan otuz bir Yunan şehrinin adını yazdırdı. Bu adlar bugün de yılanın gövdesinde durur.',
          src: 'Herodotos 9.81; Thukydides 1.132',
        },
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
        text: 'MÖ 478’de Plataia’nın galibi Spartalı Pausanias, Byzantion’u Perslerden aldı. Sonraki yüzyılda şehir Atina ile Sparta arasında defalarca el değiştirdi. Bunun nedeni açıktı: Atina’nın ekmeği Karadeniz’in buğdayına bağlıydı ve o buğday bu sudan geçerek gelirdi. Boğaz’ı elinde tutan, Atina’nın ikmal yolunu da elinde tutuyordu.',
      },
      {
        id: 'hekate',
        stage: { k: 'harita', view: 'yarimada', layers: ['akropol'], marks: ['byzantion'], tint: 'gece' },
        text: 'MÖ 340’ta Büyük İskender’in babası, Makedonya kralı II. Philippos şehri kuşattı. Çok sonra yazılan anlatılara göre karanlık ve yağmurlu bir gecede surlara gizlice yaklaşan askerler, gökte beliren ani bir ışık yüzünden fark edildi. Kurtuluşlarını ışık getiren tanrıça Hekate’ye bağlayan Byzantionlular, onun adına bir heykel diktiler.',
        tag: 'geç kaynak',
      },
      {
        id: 'gecis-parasi',
        stage: { k: 'harita', view: 'bogaz', marks: ['byzantion', 'khrysopolis'] },
        text: 'Boğaz’dan geçen gemilerden para almak da bu çağda başladı. MÖ 410’da Atinalılar Khrysopolis’te, bugünkü Üsküdar’da bir gümrük kurup Karadeniz’den çıkan gemilerin yükünün onda birini aldı. MÖ 220’de Byzantion, komşusu Galatlara ödediği ağır haracı karşılamak için benzer bir vergi koyunca tüccarlar dönemin deniz gücü Rodos’a başvurdu. Çıkan savaşın sonunda Byzantion vergiden vazgeçmek zorunda kaldı.',
        card: {
          t: 'Polybios, Byzantionluların Trakyalı komşularıyla yaşadığı bitmez savaşı Tantalos’un azabına benzetir: tarlalarını ekip en güzel ürünü alacakları anda Trakyalılar iner, ekini ya yakar ya da toplayıp götürürdü.',
          src: 'Polybios 4.45',
        },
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
        stage: { k: 'sahne', id: 'severus-kusatmasi', an: 'severus-kusatma' },
        text: 'Byzantion, MS 1. yüzyılda Roma İmparatorluğu’na katıldı ve Latince adıyla Byzantium oldu. 193’te taht için iç savaş çıktığında şehir, Septimius Severus’a karşı rakibi Pescennius Niger’in tarafını tuttu. Severus’un orduları şehri üç yıl boyunca kuşattı. Çağın tarihçisi Cassius Dio’ya göre savunanlar, sura yüklenenlerin üstüne tiyatroların taşlarını ve bronz heykelleri attılar.',
      },
      {
        id: 'severus-sur',
        stage: { k: 'harita', view: 'severus', layers: ['severus'], draw: ['severus'], marks: ['hipodrom'] },
        text: 'Şehir teslim olduğunda ceza ağır oldu: surları yıkıldı, şehir statüsü elinden alındı ve komşu Perinthos’a bağlı bir köye dönüştürüldü. Ancak Severus kısa süre sonra fikrini değiştirip şehri yeniden imar ettirdi. Hipodrom, Zeuksippos Hamamları ve revaklı bir cadde bu dönemde yapıldı; yeni sur eskisinin 300–400 metre batısına çekildi.',
        tag: 'şematik',
      },
      {
        id: 'augusta',
        stage: { k: 'harita', view: 'severus', layers: ['severus'], marks: ['hipodrom'] },
        text: 'Severus, yeniden kurduğu şehre oğlu Antoninus’un, tarihteki adıyla Caracalla’nın onuruna *Augusta Antonina* adını verdi. Bu ad, baba ile oğlunun ölümünden sonra kullanılmaz oldu ve şehir yeniden Byzantium diye anıldı.',
        hold: 6500,
      },
      {
        id: 'khrysopolis',
        stage: { k: 'harita', view: 'sehir', layers: ['severus'], marks: ['khrysopolis', 'byzantion'] },
        text: '4. yüzyılın başında imparatorluk yine iç savaşa sürüklendi. Batı’nın hâkimi Konstantin, Doğu’nun hâkimi Licinius’u önce Byzantium’da kuşattı. Asya yakasına kaçan Licinius, 18 Eylül 324’te Khrysopolis’te, bugünkü Üsküdar’da kesin bir yenilgiye uğradı. Bütün Roma dünyası artık tek bir imparatorun elindeydi ve Konstantin’in gözü bu burundaydı.',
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
        text: 'Konstantin, yeni başkentini bu şehrin üzerine kurmaya karar verdi. 5. yüzyıl kilise tarihçisi Philostorgios’un anlattığına göre imparator, yeni sınırı mızrağı elinde yürüyerek kendisi çizdi. Çizginin bu kadar uzağa gitmesine şaşıranlara “Önümde yürüyen durana kadar” diye cevap verdi. Yeni sur, Severus surunun yaklaşık 2,8 kilometre batısına kuruldu.',
        tag: 'rivayet',
      },
      {
        id: 'acilis330',
        stage: { k: 'sahne', id: 'forum-330', an: 'acilis330' },
        eser: { img: 'mozaik', note: 'Konstantin şehri, Justinianus Ayasofya’yı Meryem’e sunar: Ayasofya’da 10. yüzyıl mozaiği.' },
        text: 'Şehir 11 Mayıs 330’da büyük törenlerle açıldı. Konstantin şehre kendi adını verdi: *Konstantinopolis*, “Konstantin’in şehri”. O yılların paralarında da bu ad yazar. *Nova Roma*, yani “Yeni Roma” ise şehrin adından çok unvanıydı. Bu ad, farklı dillerde bin altı yüz yıl yaşayacaktı.',
      },
      {
        id: 'anitlar',
        stage: { k: 'sahne', id: 'forum-330', an: 'anitlar' },
        text: 'Konstantin yeni başkenti bir imparatorluk merkezine yaraşır anıtlarla donattı. Forumunun ortasına, tepesinde kendi heykelinin durduğu porfir bir sütun diktirdi: bugün Çemberlitaş diye bilinen sütun. İmparatorluğun bütün yollarının ölçüldüğü sıfır noktası Milion da bu dönemde kuruldu. Şehrin ana caddesi Mese, bugünkü Divanyolu’nun izinden giderdi.',
      },
      {
        id: 'hipodrom',
        stage: { k: 'sahne', id: 'hipodrom', an: 'hipodrom' },
        canli: 'hipodrom',
        text: 'Severus’un başlattığı Hipodrom da büyütüldü. Yaklaşık 430 metre uzunluğundaki bu araba yarışı pisti on binlerce seyirci alıyordu ve şehrin hem eğlence hem siyaset meydanı oldu. Pistin ortası imparatorluğun dört bir yanından getirilen anıtlarla süslendi: Delfi’den Yılanlı Sütun, 390’da da Mısır’daki Karnak’tan bir firavun dikilitaşı.',
        card: {
          t: 'Sultanahmet’teki Dikilitaş, şehrin kendisinden yaklaşık 800 yıl daha yaşlıdır: Firavun III. Thutmose onu MÖ 1450 dolaylarında Karnak’taki tapınağın önüne diktirmişti.',
          src: 'Araştırma §6 [K36]',
        },
      },
      {
        id: 'dikilitas',
        stage: { k: 'sahne', id: 'dikilitas-390', an: 'dikilitas' },
        eser: { img: 'dikilitas', note: 'Kaidenin kabartması: imparator locasında I. Theodosius.' },
        text: 'Dikilitaşı 390’da Hipodrom’a diktiren I. Theodosius’tu. Kaidenin Latince yazıtı işin otuz günde, Yunancası otuz iki günde bittiğini söyler; kabartmalardan biri de imparatoru locasında otururken gösterir. 395’te Theodosius öldüğünde imparatorluk iki oğlu arasında paylaşıldı. Konstantinopolis bundan sonra Doğu Roma İmparatorluğu’nun başkenti olarak yoluna devam etti.',
        card: {
          t: 'Fener Rum Patriği’nin resmî unvanında bugün de “Yeni Roma” geçer. Şehir 381’de toplanan İstanbul Konsili’nin kararlarında da bu adla anılır.',
          src: 'Araştırma §6 [K3]',
        },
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
        stage: { k: 'sahne', id: 'kara-surlari-447', an: 'kara-surlari' },
        text: 'Şehir büyüdükçe Konstantin’in suru dar geldi. Çocuk yaştaki II. Theodosius adına devleti yöneten vali Anthemios, iki kilometre kadar batıda yeni bir sur yaptırdı; 413’te tamamlanan sur Marmara’dan Haliç’e uzanıyordu; bugün Tekfur Sarayı’na kadar olan 5,7 kilometresi duruyor. Doksan altı kuleli iç surun önünde bir dış sur ve geniş bir hendek vardı. Bu üç katlı savunma hattı 1453’e kadar hiçbir ordu tarafından zorla aşılamadı.',
      },
      {
        id: 'surlar-bugun',
        stage: { k: 'sahne', id: 'kara-surlari-447', an: 'surlar-bugun' },
        eser: { img: 'surlar', note: 'Kara surlarının bugünkü hâli.' },
        text: '447’de büyük bir deprem surların bir bölümünü yıktığında Hun hükümdarı Attila’nın ordusu Balkanlarda ilerliyordu. Hipodrom’un iki büyük yarış tarafı, Maviler ve Yeşiller, yüzyıllar sonra yazılmış bir anlatıya göre onarıma on altı bin kişi verdi; surlar altmış günde yeniden ayağa kaldırıldı. Dış surun da bu sırada eklendiği düşünülür.',
        card: {
          t: 'San Francisco’daki Golden Gate adını Haliç’ten alır: Frémont 1846’da bu boğaza, Bizans limanına Altın Boynuz denmesiyle aynı gerekçeyle “Altın Kapı” dedi.',
          src: 'Araştırma §7 [K113]',
        },
      },
      {
        id: 'porphyrios',
        stage: { k: 'sahne', id: 'hipodrom', an: 'porphyrios' },
        text: 'Yarış sürücüleri bu şehrin yıldızlarıydı. En ünlüleri Porphyrios, 500 dolaylarında hem Maviler hem Yeşiller için yarıştı ve altmış yaşında hâlâ pistteydi. Hipodrom’un ortasına onun için birkaç bronz heykel dikildi. Heykeller kayboldu, ama ikisinin mermer kaidesi bugün İstanbul Arkeoloji Müzeleri’nde: üzerlerinde arabasıyla Porphyrios, onu selamlayan taraftarlar ve atlarının adları görülür.',
        card: {
          t: 'Kazanan sürücünün, yendiği rakibinin atlarını alıp yeniden yarışmasına ve bir daha kazanmasına *diversium* denirdi. Kaidelerdeki şiirler Porphyrios’un bunu tek günde iki kez başardığını söyler.',
          src: 'A. Cameron, *Porphyrius the Charioteer* (1973)',
        },
      },
      {
        id: 'nika',
        stage: { k: 'sahne', id: 'nika', an: 'nika' },
        text: 'Ocak 532’de Hipodrom’daki yarışlar bir isyana dönüştü. Normalde birbirine rakip olan Maviler ve Yeşiller, İmparator I. Justinianus’a karşı birleşip “Nika!”, yani “Yen!” diye bağırarak sokaklara döküldü. Günlerce süren yangınlarda şehrin merkezi ve Ayasofya kül oldu. Çağın tarihçisi Prokopios’a göre isyan, Hipodrom’da otuz bin kişinin öldürülmesiyle bastırıldı.',
      },
      {
        id: 'ayasofya',
        stage: { k: 'sahne', id: 'ayasofya-537', an: 'ayasofya' },
        text: 'Justinianus yanan kilisenin yerine çok daha büyüğünü yaptırdı. Mimarları Trallesli Anthemios ile Miletli İsidoros’tu; yapım 532’de başladı ve yeni Ayasofya 27 Aralık 537’de açıldı. Dört büyük kemerin arasındaki pandantifler, kırk pencereli bir halkayı ve onun üzerindeki kubbeyi taşır. Aralık 557 depreminde çatlayan ilk kubbe, 558 Mayıs’ında onarılırken çöktü ve daha yüksek olarak yeniden yapıldı; tepesi bugün yerden 55,6 metre yüksektedir.',
        hold: 13000,
      },
      {
        id: 'ayasofya-ic',
        stage: { k: 'sahne', id: 'ayasofya-ic', an: 'ayasofya-ic' },
        eser: { img: 'fossati_ic', note: 'Ayasofya’nın içi, Fossati’nin 1852 litografisinde.' },
        text: 'Kubbenin dibindeki pencerelerden giren ışık, onu boşlukta asılı duruyormuş gibi gösterir. Ayasofya’nın kubbesi, 16. yüzyılın sonunda Roma’daki Aziz Petrus Bazilikası’nınki tamamlanana kadar bin yıldan uzun bir süre dünyanın en büyük pandantifli kubbesi olarak kaldı. Justinianus’un açılışta “Süleyman, seni geçtim!” dediği ise ancak 9. yüzyıl dolaylarında yazılmış bir efsane metninde geçer.',
        tag: 'rivayet',
      },
      {
        id: 'sarnic',
        stage: { k: 'sahne', id: 'yerebatan', an: 'sarnic' },
        text: 'Kubbenin gölgesinde bir de yeraltı yapısı yükseldi. Prokopios, kurak yazlarda şehre su kalsın diye Justinianus’un bir bazilikanın avlusunu kazdırıp dev bir sarnıca çevirttiğini anlatır. Bugün *Yerebatan* dediğimiz bu salonun tonozlarını 336 mermer sütun taşır. Sütunların birçoğunun başka yapılardan toplandığı düşünülür; ikisinin altında, biri yan, biri baş aşağı duran Medusa başları vardır. Neden böyle konduklarını kesin olarak bilen yok.',
        card: {
          t: 'Sarnıcı 1540’larda Avrupalılara tanıtan Petrus Gyllius, evlerinin bodrumundaki kuyudan su çeken, hatta balık tutan İstanbulluların izini sürmüştü. Üstünde yaşayanların çoğu altında ne olduğunu bilmiyordu.',
          src: 'P. Gyllius, *De topographia Constantinopoleos* 2.20',
        },
      },
      {
        id: 'veba',
        stage: { k: 'sahne', id: 'veba-542', an: 'veba' },
        text: '542 baharında şehre veba ulaştı. O günleri burada yaşayan Prokopios, sokakların boşaldığını, her işin durduğunu, dışarıda en çok ölü taşıyanlara rastlandığını yazar. Justinianus cenazeler için Theodoros adlı görevlisine para verdi. Mezar yeri kalmayınca ölüler karşı kıyıya, Sykai (bugünkü Galata) surlarının kulelerine götürüldü. İmparator da hastalandı ama iyileşti. Prokopios en ağır günlerde günde beş bin, hatta on binden fazla kişinin öldüğünü söyler. Bugünün tarihçileri bu sayılara ihtiyatla yaklaşıyor; salgının etkisi hâlâ tartışılıyor.',
        tag: 'tartışmalı',
        card: {
          t: 'Hastalığın adını 2013’te bir mezarlık doğruladı. Bavyera’daki Aschheim’da 6. yüzyılda birlikte gömülen kişilerin dişlerinde veba bakterisi *Yersinia pestis*’in izi bulundu.',
          src: 'M. Harbeck ve ark., *PLoS Pathogens* 9 (2013)',
        },
      },
      {
        id: 'belisarius',
        stage: { k: 'gorsel', img: 'belisariuskule', kb: 'in', pos: '12% 46%' },
        note: 'Nicolas de Fer, 1696: solda, Marmara kıyısının önünde denizde “Tour de Belisaire”.',
        text: '**Efsane:** Justinianus’un ünlü komutanı Belisarius sonunda gözden düşmüş, kör edilmiş ve “Belisarius’a bir obolos verin” diyerek dilenmişti. Yenikapı açığında bir zamanlar duran deniz kulesi de onun adıyla anılır.\n\n**Tarih:** Belisarius 562’de imparatora karşı bir komploya karışmakla suçlanıp yargılandı, ertesi yıl affedildi ve 565’te öldü. Körlük hikâyesi ölümünden yüzyıllar sonra ortaya çıkar. Kuleyi ona bağlayan çağdaş bir kaynak da yoktur; Piri Reis’e dayanan İstanbul resminde kulenin adı *Kule-i Hamza*’dır.',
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
        text: 'Justinianus’tan sonraki dört yüz yıl boyunca şehir, neredeyse her kuşağın bir kuşatma gördüğü bir kale-başkente dönüştü. 626’da Avarlar ve Persler iki yakadan birlikte saldırdı; 670’lerde ve 717–718’de Arap orduları ve donanmaları geldi (ilk kuşatmanın yılları bugün de tartışılıyor); ardından Bulgarlar ve Ruslar şanslarını denedi. Hiçbiri kara surlarını aşamadı.',
        tag: 'şematik',
      },
      {
        id: 'rum-atesi',
        stage: { k: 'sahne', id: 'rum-atesi', an: 'rum-atesi' },
        eser: { img: 'rumatesi', note: 'Rum ateşi, 12. yüzyıl Madrid Skylitzes yazmasında.' },
        text: 'Bizans’ın denizdeki en büyük silahı, kaynaklarda “Rum ateşi” diye anılan sıvı bir yangındı. Gemilerin burnundaki borulardan püskürtülen bu ateş suda sönmüyordu. Bizanslı tarihçi Theophanes onu Suriyeli mimar Kallinikos’a atfeder. 7. ve 8. yüzyıl kuşatmalarında pek çok Arap gemisi bu silahla yakıldı; donanmalar en ağır kayıplarını ise dönüş yolundaki fırtınalarda verdi.',
        card: {
          t: 'Rum ateşinin formülü bugün bilinmiyor: bir devlet sırrıydı ve sırrıyla birlikte kayboldu.',
          src: 'Araştırma §8 [K49]',
        },
      },
      {
        id: 'theodosius-limani',
        stage: { k: 'sahne', id: 'theodosius-limani', an: 'theodosius-limani' },
        text: 'Bu yüzyıllarda şehrin en önemli limanlarından biri Marmara kıyısında, bugünkü Yenikapı’daydı. I. Theodosius’un yaptırdığı liman zamanla dere çamuruyla doldu ve karaya karıştı. 2004’te başlayan kazılarda dolgusundan binlerce amfora ile 5. yüzyıldan 11. yüzyıl başına uzanan 37 batık çıktı. Biri, 9. yüzyıldan kalma, boyu dokuz metreyi biraz aşan küçük bir yük teknesiydi. Gemilerin kiminin fırtınada battığı, kiminin de eskidiği için limana bırakıldığı düşünülüyor.',
        card: {
          t: 'O küçük tekne, Yenikapı 12, batığından yola çıkılarak yeniden yapıldı ve 2017’de Tuzla’da denize indirildi. 2019’da İstanbul’daki Rahmi M. Koç Müzesi’nde sergilendi.',
          src: '*Hürriyet Daily News*, “Replica of ancient shipwreck at Rahmi Koç Museum”, 22 Şubat 2019',
        },
      },
      {
        id: 'uzak-adlar',
        stage: { k: 'adlar', set: 'disaridan' },
        text: 'Şehrin ünü imparatorluğun sınırlarını çoktan aşmıştı ve her halk ona kendi dilinde bir ad verdi. İskandinavlar *Mikligarðr*, “Büyük Kale” dedi; Slavlar *Tsarigrad*, “İmparatorun şehri”. Araplar Konstantinopolis adını *Qusṭanṭīniyya* biçiminde benimsedi; Çin kayıtları ise Bizans’tan *Fulin* diye söz eder.',
        hold: 11000,
      },
      {
        id: 'magnaura',
        stage: { k: 'sahne', id: 'magnaura', an: 'magnaura' },
        text: '949’da şehre elçi olarak gelen Cremonalı Liutprand, Magnaura Sarayı’nda gördüklerini yazdı. Tahtın önünde yaldızlı tunçtan bir ağaç duruyor, dallarındaki kuşların her biri kendi türünün sesini çıkarıyordu; altın kaplı aslanlar kuyruklarını yere vurup kükrüyordu. Liutprand üç kez yere kapandı. Başını kaldırdığında, az önce biraz yüksekte oturan imparator tavana yakın bir yere çıkmıştı ve üstünde başka bir giysi vardı.',
        card: {
          t: 'Liutprand tahtın nasıl yükseldiğini anlayamadı; üzüm cenderesinin kollarını kaldıran türden bir araç olabileceğini düşündü. Aslanlardan ise korkmadı: neyle karşılaşacağını önceden sorup öğrenmişti.',
          src: 'Liutprand, *Antapodosis* 6.5',
        },
      },
      {
        id: 'runler',
        stage: { k: 'sahne', id: 'runler', an: 'runler' },
        text: 'Bu uzak ülkelerden gelenlerin bir kısmı şehirde iz bıraktı. Ayasofya’nın üst galerisindeki mermer korkuluğa İskandinav run harfleriyle bir yazı kazınmıştır; bugün okunabilen tek parça “…ftan”, yani Halfdan adıdır. Yazıyı büyük olasılıkla imparatorun İskandinav muhafız birliği Vareglerden biri kazıdı.',
        eser: { img: 'runler', note: 'Galerideki run yazısı bugün.' },
        card: {
          t: '1975’te karşıdaki kuzey galerisinin bir nişinde ikinci bir run yazısı görüldü. Orada da kısa bir ad okunuyor: Ári ya da Árni.',
          src: 'M. G. Larsson, *Fornvännen* 84 (1989)',
        },
      },
      {
        id: 'aforoz',
        stage: { k: 'sahne', id: 'aforoz-1054', an: 'aforoz' },
        text: '16 Temmuz 1054 Cumartesi, Ayasofya’da ayin başlarken Kardinal Humbert ile iki papalık elçisi sunağa yürüdü, üstüne bir aforoz belgesi bıraktı ve çıktı. Bir altdiyakon peşlerinden koşup belgeyi geri vermek istedi; almadılar, belge yere düştü. Metin iki kiliseyi değil, Patrik Mihail Kerularios’u ve yandaşlarını hedef alıyordu. Birkaç gün sonra patriğin sinodu da elçileri aforoz etti. O gün kimse Hristiyanlığın ikiye bölündüğünü düşünmedi; kopuş, 1204’ün de ağırlığıyla, zamanla yerleşti.',
        card: {
          t: 'Elçileri gönderen Papa IX. Leo nisanda ölmüştü; yetkilerinin o gün hâlâ geçerli olup olmadığı bugün de tartışılır. Karşılıklı aforozları Papa VI. Paulus ile Patrik Athenagoras ancak 7 Aralık 1965’te kaldırdı.',
          src: 'The Great Schism: Medieval Myth?, Medievalists.net, 2026; Katolik-Ortodoks Ortak Bildirisi, 7 Aralık 1965',
        },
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
        id: 'pantokrator',
        stage: { k: 'sahne', id: 'pantokrator-hastanesi', an: 'pantokrator' },
        text: 'II. İoannes Komnenos ile eşi Eirene’nin kurduğu Pantokrator Manastırı’nın, bugünkü Zeyrek Camii’nin, bir de hastanesi vardı. Ekim 1136 tarihli vakfiye elli yatağı beş koğuşa böler; her koğuşun hekimini, yatakların örtüsünü, haftada iki yıkanmayı tek tek yazar. Kadınlar koğuşunda bir kadın hekim de çalışırdı. Binadan bugüne bir şey kalmadı; hastaneyi yalnız bu belgeden tanıyoruz.',
        card: {
          t: 'Vakfiye ayrıntıyı seviyordu: hastanenin üç ocağına yılda yirmi araba kömür, her yatağa hasır, döşek, yastık ve örtü, kışın da iki battaniye daha ayrılmıştı.',
          src: 'P. Gautier, *Revue des études byzantines* 32 (1974)',
        },
      },
      {
        id: 'mahalleler',
        stage: { k: 'harita', view: 'halic', layers: ['theodosius', 'denizsurlari'], marks: ['italyan'] },
        text: '11. yüzyılın sonunda I. Aleksios Komnenos, Normanlara karşı Venedik donanmasının desteğini aldı ve karşılığında Venedikli tüccarlara Haliç kıyısında bir mahalle ile vergi ayrıcalıkları verdi. Zamanla kıyı Venedik, Pisa, Amalfi ve Ceneviz tüccarlarının mahalleleriyle doldu; 12. yüzyılın sonunda şehirde 60.000–80.000 yabancı yaşıyordu. İtalyanların zenginliğine duyulan öfke, 1182’de Latinlere karşı kanlı bir ayaklanmaya dönüştü.',
      },
      {
        id: 'haclilar',
        stage: { k: 'sahne', id: 'hacli-1204', an: 'haclilar' },
        eser: { img: 'delacroix', note: 'Delacroix, 1840: olaydan altı yüz yıl sonra yapılmış romantik bir tablo.' },
        text: 'Kudüs’ü almak için yola çıkan Dördüncü Haçlı Seferi’nin ordusu, Venedik’e olan borcunu ödemek ve tahttan indirilmiş Bizans imparatoru ile oğlunu tahta çıkarmak için rotasını Konstantinopolis’e çevirdi. 12 Nisan 1204’te Haçlılar Venedik gemilerinden Haliç surlarına tırmanarak şehre girdi. Bunu üç gün süren bir yağma izledi.',
      },
      {
        id: 'atlar',
        stage: { k: 'sahne', id: 'atlar-1204', an: 'atlar' },
        text: 'Yağmada şehrin yüzyıllardır biriktirdiği hazineler Avrupa’ya dağıldı. Hipodrom’u süsleyen dört yaldızlı at heykeli Venedik’e götürüldü; bugün San Marco Bazilikası’ndadır. Seferin önderlerinden, yaşlı ve kör Venedik Doçu Enrico Dandolo ise ertesi yıl şehirde öldü ve Ayasofya’ya gömüldü.',
        card: {
          t: 'San Marco’nun “bronz” diye bilinen atları, yapılan analizlere göre aslında en az yüzde 96,67 bakırdır.',
          src: 'Araştırma §9 [K66]',
        },
      },
      {
        id: 'altinkapi',
        stage: { k: 'harita', view: 'yarimada', layers: ['theodosius', 'blakherna', 'denizsurlari'], marks: ['altinkapi'] },
        text: 'Haçlılar şehirde bir Latin imparatorluğu kurarken Bizans soyluları İznik’e çekilip direnişi orada sürdürdü. 1261 yazında İznik İmparatorluğu’nun generali Aleksios Strategopulos, Latin garnizonu şehir dışındayken Konstantinopolis’i neredeyse rastlantıyla ele geçirdi. 15 Ağustos 1261’de VIII. Mikhail Palaiologos şehre Altınkapı’dan girdi; bu, kapıdan yapılan son zafer girişi oldu.',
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
        text: 'Bizans, şehri geri almak için Venedik’in rakibi Ceneviz ile 1261’de Nymphaion Antlaşması’nı imzalamıştı. Bunun ardından Cenevizliler Haliç’in kuzey kıyısındaki Galata’ya yerleşti. Koloni zamanla izin almadan genişleyip kendi surlarını yaptı ve 1348’de surların tepesine “Kutsal Haç Kulesi”ni dikti. Bugün bu yapıyı Galata Kulesi adıyla tanıyoruz.',
      },
      {
        id: 'deesis',
        stage: { k: 'gorsel', img: 'deesis', kb: 'in', pos: '50% 35%' },
        note: 'Deesis mozaiği, Ayasofya, 1261’den sonra.',
        text: 'Palaiologoslar döneminde imparatorluk küçüldükçe başkent de boşaldı. 1330’larda şehri ziyaret ettiğini anlatan İbn Battûta, surların içinde bağlardan, bostanlardan ve köy gibi dağınık mahallelerden söz eder; 1347’de Kara Ölüm nüfusu bir kez daha azalttı. Yine de bu yoksullaşma çağında Bizans sanatı son bir kez parladı. Ayasofya’daki Deesis mozaiği bu dönemin eseridir.',
      },
      {
        id: 'kariye',
        stage: { k: 'sahne', id: 'kariye-1320', an: 'kariye' },
        text: 'Aynı dönemin öbür büyük eseri, surların yakınındaki Khora Manastırı’nın kilisesi, bugünkü Kariye Camii’dir. İmparatorun en yakın devlet adamı Theodoros Metokhites, 1315 ile 1321 arasında kiliseyi mozaik ve fresklerle bezetti. Kapının üstündeki mozaikte diz çökmüş, kilisesinin modelini İsa’ya uzatır. 1328’de imparator tahtını yitirince o da gözden düşüp sürüldü. Döndüğünde kendi onarttığı manastıra çekildi ve 1332’de orada öldü.',
        card: {
          t: 'Metokhites kitaplığını da Khora’ya bırakmıştı. Sürgündeyken keşişlere yazdığı mektupta kitaplarına iyi bakmalarını istedi.',
          src: 'I. Ševčenko, *The Kariye Djami* IV (1975)',
        },
      },
      {
        id: 'hisarlar',
        stage: { k: 'sahne', id: 'rumeli-hisari', an: 'hisarlar' },
        text: 'Bu sırada Osmanlılar Anadolu’dan Balkanlara yayılmış, şehri dört bir yandan çevirmişti. Yıldırım Bayezid 1390’larda şehri yıllarca abluka altında tuttu ve Boğaz’ın Asya yakasına Anadoluhisarı’nı yaptırdı. 1452’de II. Mehmed de tam karşısına Rumelihisarı’nı dikti. Böylece Boğaz’ın en dar yeri, Dareios’un köprüsünün kurulduğu söylenen geçit, Osmanlıların denetimine girdi; buradan geçmek isteyen her gemi ya duracak ya da batırılmayı göze alacaktı.',
        card: {
          t: 'Rumelihisarı bir yıl dolmadan yükseldi: yapımına 1452 baharında başlandı, aynı yıl bitti. Üç büyük kulesini Çandarlı Halil, Zağanos ve Saruca paşalar yaptırdı.',
          src: 'Araştırma §10 [K16]',
        },
      },
      {
        id: 'stin-poli',
        stage: { k: 'harita', view: 'yarimada', layers: ['theodosius', 'blakherna', 'denizsurlari', 'galata'] },
        quote: { orig: 'στην Πόλι', lang: 'el', t: '“stin Poli”: Şehre, Şehir’de', by: 'Rumların gündelik sözü' },
        text: 'Türkler bu dönemde şehre artık İstanbul diyordu. Ad, Rumların gündelik konuşmada şehirden söz ederken kullandığı “stin Poli”, yani “Şehre, Şehir’de” sözünden türemişti. 1403’te şehri ziyaret eden Kastilyalı elçi Clavijo da Rumların buraya *Escomboli* dediğini yazar.',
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
        stage: { k: 'sahne', id: 'halic-zinciri', an: 'zincir' },
        text: 'Kuşatma 6 Nisan 1453’te başladı. Bizanslılar, Osmanlı donanmasının Haliç’e girmesini önlemek için limanın ağzına şehirden Galata’ya uzanan kalın bir zincir gerdi. İmparatorun sırdaşı Sphrantzes’in sayımına göre surları savunacak yalnızca 4.773 Rum ve 200 yabancı vardı. Karşılarında on binlerce kişilik bir ordu ve dökümcü Orban’ın döktüğü dev toplar duruyordu.',
        card: {
          t: 'Haliç’i 1453’te kapattığı kabul edilen zincirin parçaları bugün İstanbul Arkeoloji Müzeleri’nde ve Rumelihisarı’nın bahçesinde sergileniyor.',
          src: 'Araştırma §11 [K5][K16]',
        },
      },
      {
        id: 'top-atesi',
        stage: { k: 'sahne', id: 'halic-zinciri', an: 'top-atesi' },
        eser: { img: 'tavernier', note: 'Kuşatma, Jean Le Tavernier’nin 1455’ten sonra yaptığı minyatürde.' },
        text: 'Osmanlı topları en ağır ateşi, Lykos deresinin vadisine, surların en zayıf kesimine yöneltti. Denizde ise ilk başarı Bizans’ın oldu: 20 Nisan’da yardım getiren dört Hristiyan gemisi Osmanlı donanmasını yararak zincirin ardındaki limana sığındı. Bu yenilgi üzerine II. Mehmed donanma komutanı Baltaoğlu’nu görevden aldı.',
      },
      {
        id: 'gemiler-karadan',
        stage: { k: 'sahne', id: 'karadan-gemiler', an: 'gemiler-karadan' },
        canli: 'gemiler',
        text: 'Zinciri aşamayan II. Mehmed cesur bir çözüme başvurdu. 21’i 22 Nisan’a bağlayan gece Osmanlı gemileri Boğaz kıyısında karaya çekildi, yağlanmış kızaklar üzerinde Galata’nın arkasındaki tepelerden aşırıldı ve Kasımpaşa’dan Haliç’e indirildi. Sabah olduğunda zincirin ardındaki limanda yetmiş kadar Osmanlı gemisi vardı.',
        hold: 13000,
      },
      {
        id: 'gemiler-harita',
        stage: { k: 'sahne', id: 'karadan-gemiler', an: 'gemiler-harita' },
        text: 'Gemilerin hangi yoldan geçtiği tam olarak bilinmiyor; kaynaklar genellikle Beşiktaş–Dolmabahçe kıyısından başlayıp Kasımpaşa’da biten bir güzergâhtan söz eder. Bugünkü arazi verilerine göre Boğaz’dan Haliç’e Galata surlarının dışından inen her yol, en az 70 metre yüksekliğinde bir sırtı aşmak zorundadır. Bu, yirmi katlı bir binanın yüksekliğine denk gelir.',
        tag: 'hesap',
      },
      {
        id: 'zonaro',
        stage: { k: 'sahne', id: 'karadan-gemiler', an: 'zonaro' },
        eser: { img: 'zonaro_gemiler', note: 'Fausto Zonaro, *Gemilerin Haliç’e indirilmesi*, 1908.' },
        text: 'Haliç’e inen gemiler savunmayı derinden sarstı: zaten az olan askerler şimdi Haliç surlarına da dağıtılmak zorundaydı. Mayıs boyunca bombardıman, lağımlar ve kıtlık sürdü; kuşatılmışlar her olağandışı olayı bir alamet gibi okumaya başladı.',
      },
      {
        id: 'lagim',
        stage: { k: 'sahne', id: 'lagim-savasi', an: 'lagim' },
        text: 'Savaş yer altında da sürdü. Zağanos Paşa’nın emrindeki madenciler, Sırbistan’ın Novo Brdo gümüş ocaklarından getirilmişti; Kaligaria’da, bugünkü Eğrikapı yakınında surun altına tünel kazıyorlardı. İlk lağım 16 Mayıs’ta bulundu. Savunmada bu işi Johannes Grant yönetiyordu: adamları toprağı dinleyip karşı tünel açtı, içeri girip direkleri ateşe verdi. Tavan, kazanların üstüne çöktü. 25 Mayıs’a kadar yeni lağımlar bulundu, hiçbiri suru yıkamadı.',
        card: {
          t: 'Savunmada bulunan Jacopo Tetaldi on dört lağım sayar. Savunucuların tünellere duman verdiğini, su saldığını, kimi zaman da yer altında göğüs göğüse dövüştüğünü anlatır.',
          src: 'E. Pears, *The Destruction of the Greek Empire* (1903), Tetaldi’den',
        },
      },
      {
        id: 'tutulma',
        stage: { k: 'harita', view: 'yarimada', layers: ['theodosius', 'blakherna', 'denizsurlari', 'galata'], tint: 'gece' },
        text: '22 Mayıs akşamı Ay, şehrin üzerinde kararmış olarak doğdu: kısmi bir Ay tutulmasıydı. Hesaba göre tutulmanın en büyük anında Ay henüz ufkun altındaydı ve Asya yakasından tutulmuş hâlde yükseldi. Bunun şehrin sonunu bildiren bir kehaneti gerçekleştirdiği söylendi. Dört gün sonra şehri koyu bir sis kapladı; Kritovulos, sis kalkınca Ayasofya’nın kubbesinde görülen tuhaf ışığın Tanrı’nın şehri terk edişine yorulduğunu yazar.',
        tag: 'hesap',
        card: {
          t: 'Hesap (22 Mayıs 1453, Jülyen takvimi; yerel güneş saati): tutulma 17.40’ta başladı, en büyük anı 19.10’du; Ay’ın %77’si gölgedeydi ama Ay ufkun 2,8° altındaydı. Ay 19.23’te tutulmuş doğdu, Güneş 19.24’te battı; tutulma 20.39’da bitti.',
          src: 'Hesap: Meeus, astronomy-engine ile denetlendi · Araştırma §11 [K6]',
        },
      },
      {
        id: 'son-saldiri',
        stage: { k: 'sahne', id: 'son-saldiri', an: 'son-saldiri' },
        text: 'Saldırı 29 Mayıs’ta gece yarısından sonra başladı ve üç dalga hâlinde sürdü: önce düzensiz birlikler, ardından Anadolu askerleri, en son yeniçeriler. Kara surlarının savunmasını yöneten Cenevizli komutan Giovanni Giustiniani ağır yaralanıp çekilince savunma çöktü. Son imparator XI. Konstantinos Palaiologos’un nasıl öldüğü bilinmiyor; kaynakların çoğu onun surdaki gediğin ve kapının çevresinde öldüğünü yazar.',
        card: {
          t: 'Hesap (29 Mayıs 1453, Jülyen takvimi; Gregoryen takvimle 7 Haziran): İstanbul’da Güneş yerel güneş saatiyle 04.27’de doğdu. Şafaktan önce gökte, güneyde 40° yükseklikte, %64’ü aydınlık, küçülen bir Ay vardı.',
          src: 'Hesap: Meeus, astronomy-engine ile denetlendi',
        },
      },
      {
        id: 'giris',
        stage: { k: 'gorsel', img: 'zonaro_giris', kb: 'in' },
        note: 'Fausto Zonaro, *Fatih’in İstanbul’a girişi*, 1903.',
        text: 'II. Mehmed aynı gün şehre girdi ve doğruca Ayasofya’ya gitti. Yağmayı durdurdu, binaları kendi malı ilan etti; Ayasofya camiye çevrildi ve 1 Haziran’da orada ilk cuma namazı kılındı. Yirmi bir yaşındaki sultan artık “Fatih” diye anılıyordu ve kendini Roma imparatorlarının mirasçısı sayarak *Kayser-i Rûm* unvanını kullandı.',
        card: {
          t: '29 Mayıs 1453 bir salı günüydü. Rumlar arasında salı o günden beri uğursuz sayılır.',
          src: 'Araştırma §11 [K6]',
        },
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
        text: 'Fetihten sonra şehir büyük ölçüde boşalmıştı. II. Mehmed önce gönüllü göçmenlere ev, bağ ve bahçe vaat etti; bu yeterli olmayınca Anadolu’nun ve Rumeli’nin dört bir yanından aileleri zorla getirtti. Kaçan Rumların dönmesine izin verildi ve 1454’te Gennadios Skholarios patrik yapıldı. 1477’de yapılan sayım, Galata’yla birlikte 16.324 hane olduğunu gösterir.',
      },
      {
        id: 'katmanlar',
        stage: { k: 'harita', view: 'yarimada', layers: ['theodosius', 'blakherna', 'denizsurlari', 'galata'], marks: ['topkapisarayi', 'fatihcamii', 'eskisaray', 'bedesten', 'yedikule', 'eyup'] },
        canli: 'fatih',
        text: 'Yeni başkentin anıtları eski şehrin tam üzerine yükseldi. Topkapı Sarayı, Byzantion’un kurulduğu akropol tepesine; Fatih Camii, Konstantin’in gömülü olduğu Havariler Kilisesi’nin yerine yapıldı. Şehrin ortasında Eski Saray ile bugünkü Kapalıçarşı’nın çekirdeği olan Bedesten kuruldu, Altınkapı’nın arkasına Yedikule eklendi. Şehir, eski katmanlarının üzerine yeniden yazılıyordu.',
      },
      {
        id: 'leonardo',
        stage: { k: 'gorsel', img: 'leonardo', kb: 'sag' },
        note: 'Leonardo da Vinci’nin Haliç köprüsü taslağı, 1502.',
        text: 'Fatih’in oğlu II. Bayezid de şehri büyütmeyi sürdürdü. 1502–1503 yıllarında Haliç’in iki yakasını birleştirecek bir köprü tasarımı aranırken Leonardo da Vinci bir öneri gönderdi: 240 metre kadar uzunlukta, tek kemerli bir taş köprü. Köprü hiçbir zaman yapılmadı.',
        card: {
          t: '1492’de İspanya’dan kovulan Sefarad Yahudileri II. Bayezid döneminde şehre yerleşti. İstanbul’da basılan ilk kitap da onlardan çıktı: ibn Nahmias kardeşlerin İbranice bastığı *Arba’ah Turim* (1493; bazı araştırmacılara göre 1503–1504).',
          src: 'Araştırma §12 [K127]',
        },
      },
      {
        id: 'schedel',
        stage: { k: 'gorsel', img: 'schedel', kb: 'sol' },
        note: 'Nürnberg Kroniği’nde Konstantinopolis, 1493.',
        text: 'Osmanlı belgelerinde şehrin resmî adı, Arapça Qusṭanṭīniyya’dan gelen *Kostantiniyye* oldu. Halk ise ona İstanbul demeyi sürdürdü. Bunların yanında bilinçli bir söz oyunu da doğdu: “İslam’ı bol” anlamına gelen *İslambol*. Aynı yıllarda Avrupa’da basılan Nürnberg Kroniği ise şehri hâlâ Konstantinopolis diye gösteriyordu.',
      },
      {
        id: 'deprem-1509',
        stage: { k: 'sahne', id: 'deprem-1509', an: 'deprem-1509' },
        text: '10 Eylül 1509 gecesi şehir büyük bir depremle sarsıldı. Dönemin tarihçisi Rûhî 109 mescidin yıkıldığını yazar, ama sonraki araştırmalar bu kadar yıkımı doğrulayamadı; minarelerin çoğu hasar gördü, surların onlarca burcu yıkıldı ya da çatladı. Artçılar haftalarca sürdü. Halk evine dönmeye korktu, bahçelerde ve meydanlarda çadırlarda yattı. Bu felaket *kıyamet-i suğra*, “küçük kıyamet” diye anıldı.',
        card: {
          t: 'Onarım için Anadolu’dan ve Rumeli’den on binlerce işçi ve binlerce usta getirildi, her haneden 22 akçe toplandı. Şehir surlarının onarımı 29 Mart 1510’da başladı, 1 Haziran’da bitti.',
          src: 'K. Sawai, *Mediterranean World* 22 (2015)',
        },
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
        text: 'Şehrin yüzündeki değişimi görmek için karşı kıyıya, Üsküdar’daki Salacak’a geçelim. 1453’te Tarihî Yarımada’nın tepelerinde yükselen en büyük yapı Ayasofya’nın kubbesiydi; çevresinde Bizans’tan kalan yapılar vardı.',
        hold: 8000,
      },
      {
        id: 'siluet-fatih',
        stage: { k: 'siluet', upto: 'bayezid' },
        text: 'Camiye çevrilen Ayasofya’ya minareler eklendi. Ardından dördüncü tepede Fatih Camii, üçüncü tepede II. Bayezid’in camisi yükseldi. Silüette ilk Osmanlı kubbeleri belirmeye başladı.',
        hold: 8000,
      },
      {
        id: 'siluet-sinan',
        stage: { k: 'siluet', upto: 'sinan' },
        text: 'Bugün tanıdığımız silüeti ise büyük ölçüde Mimar Sinan çizdi. 1539’dan 1588’deki ölümüne kadar yarım yüzyıl boyunca saray başmimarı olan Sinan, şehrin tepelerini birer birer büyük camilerle taçlandırdı. Şehzade (1548), Süleymaniye (1557) ve Rüstem Paşa camileri bunların başında gelir; Ayasofya’ya da destek duvarları ve minareler ekledi.',
        tag: 'şematik',
      },
      {
        id: 'suleymaniye-santiye',
        stage: { k: 'sahne', id: 'suleymaniye-santiye', an: 'suleymaniye-santiye' },
        text: 'Süleymaniye’nin yapımı 1550’de başladı. Yalnız defterleri kalan son beş buçuk yılda iki milyon altı yüz binden çok iş günü harcandı. Çalışanların yarıdan çoğu ücretliydi; yanlarında acemi oğlanlar ve az sayıda forsa vardı. Ücretler her haftanın sonunda deftere işlendi ve bu defterlerin büyük bölümü bugün elimizde. 3.523 ustanın adını sayarlar: yarıya yakını Müslüman, yarıdan biraz fazlası Hristiyandı.',
        card: {
          t: 'Kubbe kapanıp yazısı yazıldığında iskele hâlâ içerideydi. Sinan’ı çekemeyenler padişaha bunun kusur gizlemek için olduğunu, kubbenin duracağının şüpheli olduğunu anlattı.',
          src: 'Sai Mustafa Çelebi, *Tezkiretü’l-bünyân*',
        },
      },
      {
        id: 'suleymaniye-ic',
        stage: { k: 'sahne', id: 'suleymaniye-ic', an: 'suleymaniye-ic' },
        text: 'Cami 1557’de açıldı. İçeride yükü dört fil ayağı taşır; yanlardaki pencereli büyük duvarların altında dört yekpare granit sütun durur. Süs azdır: çini yalnız mihrabın çevresinde ve bazı pencerelerin üstünde kullanıldı, taş yüzeyler yalın bırakıldı. Kubbeye, gökleri ve yeri yerinde tutanı anan bir ayet yazıldı.',
        card: {
          t: 'Kaynaklara göre dört sütunun biri İstanbul’da Kıztaşı yakınından, biri İskenderiye’den gemiyle, biri Baalbek’ten, biri de saray bahçesinden getirildi.',
          src: 'Sai Mustafa Çelebi, *Tezkiretü’l-bünyân*',
        },
      },
      {
        id: 'kahvehane',
        stage: { k: 'sahne', id: 'kahvehane-1555', an: 'kahvehane' },
        text: 'O yıllarda Tahtakale’de şehrin alışık olmadığı bir yer açıldı. Tarihçi Peçevî, Halepli Hakem ile Şamlı Şems’in 1554–1555’te birer büyük dükkân tutup kahve satmaya başladığını yazar. Gelenlerin kimi kitap okuyor, kimi tavla ya da satranç oynuyor, kimi şairlerin yeni gazellerini dinliyordu. Kahvehane öyle tutuldu ki bir süre sonra oturacak yer bulmak güçleşti.',
        card: {
          t: 'III. Murad kahvehaneleri kapattırmak istediyse de emri uygulanamadı.',
          src: 'Araştırma §13 [K88][K128]',
        },
      },
      {
        id: 'lorichs',
        stage: { k: 'video', v: 'lorichs' },
        text: 'Danimarkalı ressam Melchior Lorichs 1559’da Haliç’in karşısından, Galata’dan bakarak şehrin on bir metreyi aşan bir panoramasını çizdi. Süleymaniye’nin yeni tamamlandığı yıllara ait bu çizim, silüetin oluştuğu anın eşsiz bir tanığıdır. Bu sitedeki levhalar da onun 1902’de yapılan tıpkıbasımından alındı.',
        hold: 12000,
      },
      {
        id: 'sinan-portre',
        stage: { k: 'gorsel', img: 'lokman_sinan', kb: 'in', pos: '25% 40%' },
        note: 'Ölçü çubuklu ak sakallı figür Mimar Sinan olarak bilinir: Kanuni’nin türbesinin yapımı, 1579 minyatürü.',
        text: 'Sinan, Kayseri yöresinde Hristiyan bir ailede doğdu. 1512’de devşirme olarak İstanbul’a getirildi, yeniçeri ocağında yetişti ve seferlerde askerî mühendis olarak ün kazandı. Öldüğünde Süleymaniye’nin yanında, kendi yaptığı sade bir türbeye gömüldü. Bu yüzyılda şehrin onur adları da çoğaldı: *Dersaadet*, “Mutluluk Kapısı”; *Âsitâne*, “Eşik”; *Pâyitaht*, “Tahtın ayağı”.',
      },
      {
        id: 'kubbealti',
        stage: { k: 'sahne', id: 'kubbealti', an: 'kubbealti' },
        text: 'Topkapı’nın ikinci avlusunda, Kanuni’nin ilk yıllarında yenilenen kubbeli odada devlet haftada dört gün toplanıyordu. Sadrazam, vezirler, kazaskerler, defterdarlar ve nişancı şafakta yerlerini alır; hem devlet işlerini görüşür hem şikâyetleri dinlerdi. Kadın erkek, Müslüman ya da gayrimüslim, davası olan arzuhalini buraya kadar getirebilirdi. Padişahlar Fatih’ten beri divana başkanlık etmeyi adım adım bırakmıştı; Kanuni de toplantılara katılmıyordu. Ama yukarıda, Adalet Kulesi’ne açılan kafesli bir pencere vardı; padişah dilerse arkasına geçer, görünmeden dinlerdi.',
        card: {
          t: 'Pencereden ilk söz eden, sonradan nişancı olan Celâlzade Mustafa Çelebi’dir. Ona göre padişah vezirlerin oturduğu divanhaneyi ara sıra buradan izler, işlerin doğru yürüyüp yürümediğine kendi gözüyle bakardı.',
          src: 'Celâlzade Mustafa Çelebi’den aktaran Gülru Necipoğlu, *Architecture, Ceremonial, and Power* (1991)',
        },
      },
      {
        id: 'saray-mutfagi',
        stage: { k: 'sahne', id: 'topkapi-mutfak', an: 'saray-mutfagi' },
        text: '1574’te çıkan bir yangın saray mutfaklarını harap etti; onarımı Mimar Sinan üstlendi. Yan yana on birimin her birinde önde hazırlık yeri, arkada yemeğin piştiği ocaklar vardı. Yamaklar, kalfalar ve ustalar bu kazanlardan her gün en az dört beş bin kişiye yemek çıkarırdı. Divan günlerinde siniler yalnız vezirlere gitmezdi: davası için avluda bekleyen halk da, askerler de saray yemeğinden payını alırdı.',
        card: {
          t: 'Yeniçerilere maaşlarının dağıtıldığı ulufe günlerinde bu sayı on beş bini bulabiliyordu. Zehre karşı bir önlem olarak, pişen yemekleri önce aşçılar, sonra çaşnigir tadardı.',
          src: 'Fatma Sedes, “Topkapı Palace Kitchens… Matbah-ı Amire”, *Aydın Gastronomy* 9/2 (2025)',
        },
      },
      {
        id: 'rasathane',
        stage: { k: 'sahne', id: 'rasathane', an: 'rasathane' },
        eser: { img: 'taqi', note: 'Takiyüddin’in rasathanesi, *Şehinşahnâme*, 1581 civarı.' },
        text: '1577’de astronom Takiyüddin Tophane sırtında bir rasathane kurdu; Danimarka’da Tycho Brahe’nin Uraniborg’u da aynı yıllarda yükseliyordu. Aynı yıl gökte büyük bir kuyruklu yıldız göründü, ardından veba geldi. Biyografi yazarı Atâî’ye göre Şeyhülislam Kadızade, yıldızları gözlemenin felaket getireceğini söyledi; yapı Ocak 1580’de padişahın emriyle yıktırıldı.',
      },
      {
        id: 'senlik',
        stage: { k: 'sahne', id: 'senlik-1582', an: 'senlik' },
        text: '1582 yazında III. Murad, oğlu Mehmed’in sünneti için eski Hipodrom’da, Atmeydanı’nda elli günü aşan bir şenlik düzenledi. Loncalar işliklerini arabalara kurup meydandan geçti: camcılar ocağın başında, hamamcılar tekerlekli bir hamamın içinde çalışıyordu; mimarlar Süleymaniye’nin bir maketini taşıdı. Padişah alayları İbrahim Paşa Sarayı’na eklenen köşkten izledi. O günler *Sûrnâme-i Hümâyun*’un minyatürlerinde bugün de görülebiliyor.',
        card: {
          t: 'Alayların en gösterişli parçası nahıllardı: iskeletine balmumundan çiçek ve meyve dizilen, bereketi simgeleyen ağaçlar. En büyüklerini kalabalık bir ekip taşır, dört yandan iplerle doğrulturdu.',
          src: 'A. T. Demirbaş, *MSGSÜ Sosyal Bilimler* 24 (2021); taşınışı için John Covel’in günlüğü, Edirne şenliği, 1675',
        },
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
        text: '17. yüzyılın başında I. Ahmed, Hipodrom’un kenarında, Bizans Büyük Sarayı’nın kalıntıları üzerinde altı minareli bir cami yaptırdı. Mimar Sedefkâr Mehmed Ağa’nın eseri olan Sultanahmet Camii 1617’de tamamlandı. Silüetin son büyük parçası ise 1665’te Eminönü’nde bitirilen Yeni Cami oldu.',
        hold: 8500,
      },
      {
        id: 'yangin',
        stage: { k: 'siluet', upto: 'yenicami', fire: true },
        text: 'Evlerinin çoğu ahşap olan İstanbul’un en büyük düşmanı yangındı; neredeyse her kuşak büyük bir yangın gördü. Temmuz 1660’ta kırk dokuz saat süren yangında şehrin üçte ikisi kül oldu. Düzenli bir itfaiyenin ilk adımı ancak 1720’de atıldı: Müslüman olup Gerçek Davud adını alan Fransız asıllı bir mühendisin yaptığı tulumbalarla, yeniçeri ocağı içinde bir tulumbacı birliği kuruldu.',
        card: {
          t: '17. yüzyılın ortası için verilen rakamlara göre şehre her yıl 4 milyon koyun ve 3 milyon kuzu sürülür, günde 500 ton un tüketilirdi.',
          src: 'Araştırma §13–§14 [K91]',
        },
      },
      {
        id: 'levni',
        stage: { k: 'gorsel', img: 'surname22b', kb: 'in' },
        note: 'Levnî, *Surnâme-i Vehbî*, 1720 şenliği.',
        text: '1718’den 1730’a uzanan Lale Devri’nde Sadrazam Nevşehirli İbrahim Paşa’nın yönetimi altında Batı’yla ilk yakınlaşma başladı. Kâğıthane’deki Sadabad köşklerinde eğlenceler düzenlendi, lale merakı tutkuya dönüştü; nakkaş Levnî dönemin şenliklerini minyatürlerine geçirdi. 1729’da İbrahim Müteferrika’nın matbaası ilk kitabını bastı: iki ciltlik Arapça-Türkçe sözlük *Vankulu Lügati*. Dönem 1730’da Patrona Halil İsyanı’yla kapandı.',
      },
      {
        id: 'deprem-1766',
        stage: { k: 'sahne', id: 'deprem-1766', an: 'deprem-1766' },
        text: '22 Mayıs 1766 sabahı, kurban bayramının üçüncü günü, büyük bir deprem şehri vurdu. Fatih’in 1470’te biten camisinin kubbesi çöktü, minareleri yıkıldı. Namaz bitmiş, kalabalık dağılmıştı; yine de yüzden fazla medrese öğrencisinin enkaz altında kaldığı yazılır. Hassa mimarları şehrin yapılarını tek tek dolaşıp hasarı kayda geçirdi. III. Mustafa camiyi başka bir planla yeniden yaptırdı: bugünkü Fatih Camii, 1771’de açılan bu ikinci yapıdır.',
        card: {
          t: 'Şadırvanlı avlu, taçkapı ve minarelerin alt kısımları ise Fatih’in yapısından kaldı.',
          src: 'TDV İslâm Ansiklopedisi, “Fâtih Camii ve Külliyesi”',
        },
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
        id: 'vaka-i-hayriye',
        stage: { k: 'sahne', id: 'vaka-i-hayriye', an: 'vaka-i-hayriye' },
        text: '19. yüzyıl İstanbul için modernleşme yüzyılı oldu ve top sesleriyle başladı. Haziran 1826’da II. Mahmud’un talimli yeni birliğine karşı çıkan yeniçeriler, kazanlarını Etmeydanı’na taşıdı; bu, başkaldırı demekti. 15 Haziran’da topçular, medrese öğrencileri ve mahalle halkı kışlaları kuşattı. Kapı topla açıldı, ahşap odalar yandı ve dört buçuk yüzyıllık ocak ortadan kalktı. Dönemin tarihçileri bu güne *Vaka-i Hayriye*, “Hayırlı Olay” dedi.',
        card: {
          t: '“Kazan kaldırmak” deyimi buradan kalmadır. Her ortanın yemeği büyük bir kazanda pişerdi; kazanın meydana çıkarılması padişahın yemeğini, yani buyruğunu geri çevirmek anlamına gelirdi.',
          src: 'K. Beydilli, “Vak‘a-i Hayriyye”, *TDV İslâm Ansiklopedisi* 42',
        },
      },
      {
        id: 'galata-koprusu',
        stage: { k: 'sahne', id: 'galata-koprusu', an: 'galata-koprusu' },
        text: 'Yeniçeri ocağının kalkmasını 1839’da Gülhane’de okunan Tanzimat Fermanı izledi; devlet ve başkent köklü bir dönüşüme girdi. 1845’te Karaköy ile Eminönü arasına ilk Galata Köprüsü kuruldu. Köprüden geçmek paralıydı: iki ucunda beyaz önlüklü tahsildarlar durur, yayadan, yük taşıyandan ve arabadan ayrı ücret alırdı. Köprü parası ancak 31 Mayıs 1930’da kaldırıldı.',
      },
      {
        id: 'abdullah',
        stage: { k: 'sahne', id: 'galata-koprusu', an: 'abdullah' },
        eser: { img: 'abdullah_kopru', note: 'Galata Köprüsü, Abdullah Frères, 1880–1893.' },
        text: 'Boğaz’ın iki yakası da buharla birbirine yaklaştı. 1851’de kurulan Şirket-i Hayriye, Osmanlı Devleti’nin ilk anonim şirketiydi. İngiltere’den getirttiği yandan çarklı vapurlar 1854’te Üsküdar’a ilk seferini yaptı ve vapur kısa sürede İstanbullunun gündelik hayatının parçası oldu.',
      },
      {
        id: 'selimiye',
        stage: { k: 'sahne', id: 'selimiye-hastanesi', an: 'selimiye' },
        text: '1854’te Kırım Savaşı’na giren İngiltere, Üsküdar’daki Selimiye Kışlası’nı askerî hastane olarak kullandı. Florence Nightingale ile otuz sekiz hemşire 4 Kasım’da geldiğinde koğuşlar dolmuş, yaralılar koridorlara yatırılmıştı. Nightingale geceleri elinde katlanır bir fenerle yatakların arasında dolaşırdı; “Lambalı Kadın” adı buradan kaldı. Ölümleri asıl azaltan ise ertesi bahar lağımların temizlenmesi ve koğuşların havalandırılması oldu.',
        card: {
          t: 'Şubat 1855’te Selimiye’deki her yüz hastadan 42’si ölüyordu. Nightingale savaştan sonra bu sayıları grafiklere döktü ve askerlerin çoğunu yaraların değil, hastalığın öldürdüğünü gösterdi.',
          src: 'National Army Museum, *Florence Nightingale*',
        },
      },
      {
        id: 'tunel',
        stage: { k: 'sahne', id: 'tunel-1875', an: 'tunel' },
        text: 'Karaköy’den Beyoğlu’na tırmanan dik yokuş da bir çözüm bekliyordu. 17 Ocak 1875’te iki semt arasında yeraltından işleyen Tünel açıldı. Londra metrosundan sonra dünyanın en eski ikinci yeraltı kent demiryolu olan Tünel, bugün de çalışmaktadır.',
        card: {
          t: 'Boğaz’ın altından tren geçirme fikri Marmaray’dan en az 122 yıl eskidir: 1891’de Simon Préault, içinden buharlı trenlerin geçeceği bir tüp önerdi.',
          src: 'Araştırma §15 [K114]',
        },
      },
      {
        id: 'bedesten',
        stage: { k: 'sahne', id: 'bedesten', an: 'bedesten' },
        text: 'Eski şehirde ise alışverişin kalbi hâlâ Kapalıçarşı’ydı; onun kalbi de Fatih’in yaptırdığı on beş kubbeli Cevahir Bedesteni. Mücevher, silah ve antika burada satılır, tüccar parasını kalın duvarların içindeki mahzenlerde saklatırdı. Işık yalnız çatı altındaki küçük pencerelerden girer, yangın korkusuyla içeride tütün içilmezdi. 1870’lerde gelen İtalyan yazar Edmondo De Amicis burayı çarşıdan çok müzeye benzetti.',
      },
      {
        id: 'orient-express',
        stage: { k: 'sahne', id: 'orient-express', an: 'orient-express' },
        text: 'Paris’ten İstanbul’a aktarmasız ilk tren 1 Haziran 1889’da yola çıktı; yolculuk 67 buçuk saat sürüyordu. 3 Kasım 1890’da Prusyalı mimar August Jasmund’un tasarladığı Sirkeci Garı açıldı. Orient Express’in yataklı ve yemekli vagonları diplomatları, tüccarları ve meraklı gezginleri üç gecede Haliç kıyısına indiriyordu. Vagonlar bugün akla gelen lacivert renkte değildi: cilalı tik ağacıyla kaplıydı, lacivert 1922’de geldi.',
      },
      {
        id: 'payitaht',
        stage: { k: 'gorsel', img: 'yenicami1895', kb: 'in' },
        note: 'Yeni Cami ve Eminönü, 1895 civarı fotokrom.',
        quote: { t: '“Devlet-i Osmaniyenin payitahtı İstanbul şehridir.”', by: 'Kanun-ı Esasî, 1876' },
        text: 'İlk Osmanlı anayasası Kanun-ı Esasî, 1876’da devletin başkentini resmî metinde “İstanbul” adıyla andı. 1874 sayımına göre şehrin nüfusu 827.750’ydi. Pera’da Avrupai mağazalar ve fotoğraf stüdyoları açılıyor, Sirkeci’ye trenler geliyordu; İstanbul bir dünya şehrinin görünümünü kazanıyordu.',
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
        text: 'Birinci Dünya Savaşı’nı kaybeden Osmanlı Devleti’nin başkenti, Mondros Ateşkesi’nin ardından işgal edildi. 13 Kasım 1918’de İtilaf donanması İstanbul önlerine demirledi. Şubat 1919’da işgal yönetimi şehri üç polis bölgesine ayırdı: surların içindeki eski şehir Fransızlara, Pera ve Galata İngilizlere, Kadıköy ve Üsküdar İtalyanlara verildi. Resmî işgal 16 Mart 1920’de geldi.',
      },
      {
        id: 'isgal-foto',
        stage: { k: 'gorsel', img: 'isgal', kb: 'sol' },
        note: 'İşgal yıllarında Galata rıhtımı (fotoğrafın tarihi belirsiz).',
        text: 'İşgal, şehirde direnişi de doğurdu. 23 Mayıs 1919’da Sultanahmet Meydanı’nda İzmir’in işgaline karşı büyük bir miting düzenlendi. Aynı yıllarda Rusya’daki iç savaştan kaçan yaklaşık 150.000 Rus mülteci, nüfusu bir milyonu bulmayan şehre sığındı.',
        card: {
          t: 'Beyoğlu’ndaki pasajın “Çiçek Pasajı” adı, yaygın anlatıya göre o yıllarda orada çiçek satan Rus mülteci kızlardan gelir.',
          src: 'Araştırma §16 [K131] (yaygın anlatı)',
        },
      },
      {
        id: 'kurtulus',
        stage: { k: 'gorsel', img: 'kurtulus', kb: 'in' },
        note: 'Türk birlikleri şehirde, 6 Ekim 1923.',
        text: 'Kurtuluş Savaşı kazanılıp 24 Temmuz 1923’te Lozan Antlaşması imzalandıktan sonra İtilaf kuvvetleri şehri boşalttı. 6 Ekim 1923’te Türk birlikleri İstanbul’a girdi. Bir hafta sonra, 13 Ekim’de, Ankara yeni devletin başkenti oldu. Böylece 330’dan beri, yaklaşık bin altı yüz yıldır süren başkentlik sona erdi.',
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
        text: 'Cumhuriyet, halk dilinde yüzyıllardır yaşayan adı şehrin tek resmî adı yaptı. 1930’dan itibaren Türkiye yabancı ülkelerden de şehre İstanbul demelerini istedi. Değişiklik o kadar dikkat çekti ki 1953’te bir Amerikan şarkısının konusu oldu: “Istanbul (Not Constantinople)”.',
        hold: 10000,
      },
      {
        id: 'kopruler',
        stage: { k: 'harita', view: 'bogaz', layers: ['kopruler'], draw: ['kopruler'], marks: ['bogazici', 'fsm', 'yss'] },
        text: 'Boğaz’ın iki yakası 20. yüzyılda kalıcı olarak birleşti. Cumhuriyet’in ellinci yılında, 1973’te Boğaziçi Köprüsü açıldı; onu 1988’de Fatih Sultan Mehmet ve 2016’da Yavuz Sultan Selim köprüleri izledi. Fatih Sultan Mehmet Köprüsü, Dareios’un gemi köprüsünün geleneksel yerine çok yakındır: iki köprüyü aynı dar geçitte iki bin beş yüz yıl ayırır.',
      },
      {
        id: 'nufus',
        stage: { k: 'grafik', g: 'nufus' },
        text: 'İkinci Dünya Savaşı’ndan sonra İstanbul, Anadolu’dan büyük bir göç almaya başladı ve şehrin kenarlarında gecekondu mahalleleri yükseldi. Aynı yıllarda şehrin çok dilli yapısı da değişti: 6–7 Eylül 1955 olayları Rum nüfusunun göçünü hızlandırdı. 1950’de bir milyon kadar olan nüfus elli yılda on katına çıktı; bugün İstanbul’da on beş milyonu aşkın insan yaşıyor.',
      },
      {
        id: 'bugun',
        stage: { k: 'gorsel', img: 'panorama2014', kb: 'sag' },
        text: '29 Ekim 2013’te Marmaray, Boğaz’ın altından geçen ilk demiryolu olarak açıldı. Bu projenin kazısı Yenikapı’da Theodosius Limanı’nı, otuzdan fazla Bizans gemisini ve sekiz bin yılı aşkın bir köyü gün ışığına çıkarmıştı. Şehrin en yeni yapısı, en eski geçmişine açılan kapı oldu; hikâyemiz de başladığı yere, Yenikapı’ya döndü.',
      },
    ],
  },
];

export const CLOSING: readonly Beat[] = [
  {
    id: 'adlar',
    stage: { k: 'adlar', set: 'hepsi' },
    text: 'Yirmi yedi yüzyıl boyunca bu şehre kurucuları, fatihleri, tüccarları ve uzak komşuları onlarca ad verdi. Bu adların çoğu kendi çağıyla birlikte unutuldu. Geriye, Rumların “Şehre” deyişinden doğan İstanbul kaldı.',
    hold: 9000,
  },
  { id: 'sehrin-haritasi', stage: { k: 'atlas' }, hold: 6000 },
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
  { k: 'Ermeni', n: 434 },
  { k: 'Karamanlı Hristiyan', n: 384 },
  { k: 'Frenk (Galata)', n: 332 },
  { k: 'Kefeli Hristiyan', n: 267 },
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
