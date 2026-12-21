// 1453 pilot sahnesi (Faz 1, K-59/K-60): yapılar, kaynak kartları, mahalleler, gemiler, kameralar.
// Kanıt kuralları lib/tarih3d/kanit.ts'de; araştırma: docs/tarih-3b/arastirma/03, 08, 12, 16.
// Yerler bugünkü konumlardan (ayakta yapılar) ya da Sémhur'un 1453 haritasından; yeri tahmin olanlar kartta öyle yazar.
import type { Card, SourceRef } from './kanit';
import type { CameraPreset, Cluster, Label, Landmark, SahneTanim, ShipGroup } from './sahne';

export type { CameraPreset, Cluster, Label, Landmark, ShipGroup };

export const YEAR = 1453;

export const SOURCES: Record<string, SourceRef> = {
  semhur: {
    id: 'semhur',
    kind: 'harita',
    title: 'Sémhur (Ivan d’Hostingue), Siege of Constantinople 1453 haritası; Janin ve Cplakidas haritalarına dayanır',
    date: '2012–2020',
    url: 'https://commons.wikimedia.org/wiki/File:Siege_of_Constantinople_1453_map-en.svg',
  },
  glo30: {
    id: 'glo30',
    kind: 'veri',
    title: 'Copernicus DEM GLO-30 (bugünkü yükselti, 30 m)',
    url: 'https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM',
  },
  clavijo: {
    id: 'clavijo',
    kind: 'çağdaş metin',
    title: 'Ruy González de Clavijo, Kastilya elçisinin seyahatnamesi: sur içi “bostan ve tarlalarla ayrılmış küçük mahalleler”',
    date: '1403',
  },
  buondelmonti: {
    id: 'buondelmonti',
    kind: 'çağdaş görsel',
    title: 'Cristoforo Buondelmonti, Liber insularum Archipelagi: fetihten önceki tek Konstantinopolis haritası',
    date: '~1420',
    url: 'https://commons.wikimedia.org/wiki/File:Map_of_Constantinople_by_Cristoforo_Buondelmonti,_D%C3%BCsseldorf_copy.png',
  },
  vavassore: {
    id: 'vavassore',
    kind: 'geç görsel',
    title: 'Giovanni Andrea Vavassore, Byzantium sive Constantineopolis (ağaç baskı)',
    date: '~1520–1535',
  },
  barbaro: {
    id: 'barbaro',
    kind: 'çağdaş metin',
    title: 'Nicolò Barbaro, kuşatma günlüğü: Haliç zinciri, donanmaların yeri, 22 Nisan’da karadan geçen gemiler',
    date: '1453',
  },
  kritovoulos: {
    id: 'kritovoulos',
    kind: 'çağdaş metin',
    title: 'Kritovulos, II. Mehmed tarihi: Rumeli Hisarı’nın yapımı, ordugâh',
    date: '~1467',
  },
  ayakta: {
    id: 'ayakta',
    kind: 'ayakta yapı',
    title: 'Bugün ayakta olan yapının yeri, planı ve ölçüleri',
  },
  surlar: {
    id: 'surlar',
    kind: 'modern araştırma',
    title: 'A. van Millingen, Byzantine Constantinople: The Walls of the City (1899) ve Wikipedia “Walls of Constantinople”: iç sur ~12 m, kuleler 15–20 m, dış sur ~8,5 m, hendek ~20 m',
    date: '1899',
  },
  a08: {
    id: 'a08',
    kind: 'modern araştırma',
    title: 'Sitenin araştırması: simge yapıların ölçüleri ve hâlleri (docs/tarih-3b/arastirma/08)',
    date: '2026',
  },
  a03: {
    id: 'a03',
    kind: 'modern araştırma',
    title: 'Sitenin araştırması: 1453 görünümü, nüfus 30–50 bin, seyrek mahalleler (docs/tarih-3b/arastirma/03)',
    date: '2026',
  },
  barinma: {
    id: 'barinma',
    kind: 'modern araştırma',
    title: 'E. C. Yılmaz, “Fetih ve sonrasında İstanbul’da barınma kültürü” (istanbultarihi.ist): beşik çatılı, taş–tuğla alt katlı, ahşap üst odalı ev',
  },
  zenon: {
    id: 'zenon',
    kind: 'çağdaş metin',
    title: 'Zenon’un yapı yasası (CJ VIII.10.12), C. Saliou’nun 2018 baskısı ve çevirisi: evler arası 12 ayak (~3,6 m)',
    date: '476–479',
    url: 'https://halshs.archives-ouvertes.fr/halshs-01959597',
  },
  mesarites: {
    id: 'mesarites',
    kind: 'çağdaş metin',
    title: 'Nikolaos Mesarites, Havariyun kilisesinin tarifi (beş kubbeli haç plan); yapı 1461’de yıkıldı, ölçülü çizimi yok',
    date: '~1200',
  },
  wpHavariyun: {
    id: 'wpHavariyun',
    kind: 'modern araştırma',
    title: 'Vikipedi (İngilizce): Church of the Holy Apostles',
    date: '2026',
    url: 'https://en.wikipedia.org/wiki/Church_of_the_Holy_Apostles',
  },
};

const ORIGIN_KIT = { method: 'elle', tool: 'lib/tarih3d/kit.ts' } as const;
const ORIGIN_RULE = { method: 'kuralla', tool: 'lib/tarih3d/uret.ts' } as const;

export const CARDS: Record<string, Card> = {
  arazi: {
    id: 'arazi',
    name: 'Arazi ve 1453 kıyısı',
    period: { from: -660, to: 2026 },
    state: 'bakımlı',
    summary:
      'Tepeler bugünkü yükselti verisinden; kıyı, sonradan doldurulan yerler (Yenikapı, Kennedy Caddesi, Eminönü, Karaköy) çıkarılarak 1453’e döndürüldü. Kadırga (Kontoskalion) limanı açık; Theodosius limanı çoktan dolmuş, Langa bostanı; Prosphorion da ~1000’de dolmuştu.',
    claims: [
      { aspect: 'yer', level: 'belgeli', sources: ['glo30'], why: 'Uydu yükseltisi; şehirdeki bina pürüzü yumuşatıldı.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['semhur', 'glo30'], why: 'Kıyı çizgisi Sémhur’un Bizans kıyısından; dolgu ve liman sınırları yaklaşık (±50–100 m), liman ağızları elle kapatıldı.' },
      { aspect: 'yer', level: 'güçlü tahmin', sources: ['a03', 'semhur'], why: 'Hangi limanın 1453’te açık olduğu (araştırma 03, liman tablosu): Kontoskalion açık ve kapılı; Theodosius bostan; Prosphorion kara (Faz 5 kıyı modeli, K-66).' },
      { aspect: 'renk', level: 'temsilî', sources: [], why: 'Maket rengi; bostanlar temsilî doku, Langa bostanı biraz daha yeşil.' },
    ],
    origin: { method: 'kuralla', tool: 'scripts/tarih3d/arazi_1453.py, scripts/tarih3d/kiyi.py' },
  },
  ayasofya: {
    id: 'ayasofya',
    name: 'Ayasofya',
    period: { from: 1346, to: 1453 },
    state: 'yıpranmış',
    summary: 'Fetihten önceki hâliyle: minaresiz, kubbesi 1346 onarımından sonraki biçimde, kuzey ve güney yanlarında payanda kuleleri.',
    claims: [
      { aspect: 'yer', level: 'ayakta', sources: ['ayakta'], why: 'Yapı ayakta.' },
      { aspect: 'yükseklik', level: 'ayakta', sources: ['ayakta', 'a08'], why: 'Kubbe tepesi ~55,6 m, çapı ~31 m.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['a08', 'buondelmonti'], why: 'Minareler ve bazı payandalar sonradan; 1453’teki ek yapılar tam bilinmiyor.' },
      { aspect: 'malzeme', level: 'belgeli', sources: ['a08'], why: 'Kubbeler kurşun kaplı, gövde tuğla ve taş.' },
      { aspect: 'renk', level: 'güçlü tahmin', sources: [], why: 'Dış sıvanın 1453’teki rengi bilinmiyor.' },
    ],
    origin: ORIGIN_KIT,
  },
  ayairini: {
    id: 'ayairini',
    name: 'Aya İrini',
    period: { from: 753, to: 1453 },
    state: 'yıpranmış',
    summary: '740 depreminden sonra yeniden yapılan kubbeli bazilika; büyük ölçüde bugünkü kütlesiyle.',
    claims: [
      { aspect: 'yer', level: 'ayakta', sources: ['ayakta'], why: 'Yapı ayakta.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['ayakta', 'a08'], why: 'Kütle bugünkü yapıdan, sadeleştirildi.' },
      { aspect: 'renk', level: 'güçlü tahmin', sources: ['ayakta'], why: 'Tuğla duvar, kurşun kubbe.' },
    ],
    origin: ORIGIN_KIT,
  },
  kucukayasofya: {
    id: 'kucukayasofya',
    name: 'Küçük Ayasofya (Sergios ve Bakkhos)',
    period: { from: 536, to: 1453 },
    state: 'yıpranmış',
    summary: 'Justinianus’un 530’larda yaptırdığı kilise; kare gövde, sekizgen kasnak, dilimli kubbe.',
    claims: [
      { aspect: 'yer', level: 'ayakta', sources: ['ayakta'], why: 'Yapı ayakta.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['ayakta'], why: 'Kütle bugünkü yapıdan, sadeleştirildi.' },
    ],
    origin: ORIGIN_KIT,
  },
  pantokrator: {
    id: 'pantokrator',
    name: 'Pantokrator Manastırı (Zeyrek)',
    period: { from: 1136, to: 1453 },
    state: 'yıpranmış',
    summary: 'Komnenos hanedanının yan yana üç kiliseli manastırı (1118–1136); imparator mezarları burada.',
    claims: [
      { aspect: 'yer', level: 'ayakta', sources: ['ayakta'], why: 'Kiliseler ayakta (Zeyrek Camii).' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['ayakta', 'a08'], why: 'Üç haç–kubbe kilise; manastır yapıları çizilmedi.' },
    ],
    origin: ORIGIN_KIT,
  },
  kariye: {
    id: 'kariye',
    name: 'Khora Manastırı (Kariye)',
    period: { from: 1321, to: 1453 },
    state: 'bakımlı',
    summary: 'Theodoros Metokhites’in 1315–1321 onarımından sonraki hâli: kubbeli kilise, iki narteks, yan şapel.',
    claims: [
      { aspect: 'yer', level: 'ayakta', sources: ['ayakta'], why: 'Yapı ayakta.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['ayakta'], why: 'Kütle sadeleştirildi.' },
    ],
    origin: ORIGIN_KIT,
  },
  pammakaristos: {
    id: 'pammakaristos',
    name: 'Pammakaristos (Fethiye)',
    period: { from: 1310, to: 1453 },
    state: 'bakımlı',
    summary: 'Küçük haç–kubbe kilise ve 1310 civarı yapılan yan şapel; 1456’dan sonra Patrikhane oldu.',
    claims: [
      { aspect: 'yer', level: 'ayakta', sources: ['ayakta'], why: 'Yapı ayakta.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['ayakta'], why: 'Kütle sadeleştirildi.' },
    ],
    origin: ORIGIN_KIT,
  },
  konstantin: {
    id: 'konstantin',
    name: 'Konstantin Sütunu (Çemberlitaş)',
    period: { from: 1150, to: 1453 },
    state: 'yıpranmış',
    summary: '330’da dikilen porfir sütun. Tepedeki heykel 1106’da düştü; yerine haç kondu.',
    claims: [
      { aspect: 'yer', level: 'ayakta', sources: ['ayakta'], why: 'Sütun ayakta.' },
      { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['ayakta', 'a08'], why: 'Bugün ~35 m; 1453’teki kaide ve haçın ölçüsü yaklaşık.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['buondelmonti'], why: 'Haç Buondelmonti haritasında görülür; biçimi yorum.' },
      { aspect: 'malzeme', level: 'ayakta', sources: ['ayakta'], why: 'Porfir tamburlar.' },
    ],
    origin: ORIGIN_KIT,
  },
  hipodrom: {
    id: 'hipodrom',
    name: 'Hipodrom (harap)',
    period: { from: 1204, to: 1453 },
    state: 'harabe',
    summary: '1204’ten sonra bakımsız kalan yarış alanı: tribünler yıkık, güneybatıdaki sphendone ve spinadaki üç anıt ayakta.',
    claims: [
      { aspect: 'yer', level: 'belgeli', sources: ['ayakta', 'a03'], why: 'Dikilitaşlar ve sphendone yerinde.' },
      { aspect: 'plan', level: 'güçlü tahmin', sources: ['a08'], why: '~450 × 130 m arena.' },
      { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['buondelmonti'], why: 'Tribün kalıntılarının 1453’teki yüksekliği bilinmiyor.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['buondelmonti', 'vavassore'], why: 'Harap hâli iki eski haritada görülür.' },
    ],
    origin: ORIGIN_KIT,
  },
  havariyun: {
    id: 'havariyun',
    name: 'Havariyun Kilisesi (Kutsal Havariler)',
    period: { from: 550, to: 1461 },
    state: 'yıpranmış',
    summary: 'İmparatorların gömüldüğü büyük kilise; 1461’de yıkıldı, yerine Fatih Camii yapıldı. Biçimi yalnız metinden bilinir.',
    claims: [
      { aspect: 'yer', level: 'belgeli', sources: ['a08'], why: 'Fatih Camii’nin yerinde.' },
      { aspect: 'biçim', level: 'bilinmiyor', sources: ['mesarites'], why: 'Beş kubbeli haç plan tariften; ölçü ve görünüş yok. Hayalet olarak gösteriliyor.' },
    ],
    tartisma: {
      soru: 'Kilise nasıl görünüyordu?',
      gorusler: [
        { ad: 'Tarif', ozet: 'Mesarites (~1200) haç planlı, beş kubbeli bir kilise anlatır; ölçü vermez, çizimi yok.', sources: ['mesarites'] },
        {
          ad: 'Benzerleri',
          ozet: 'Efes’teki Aziz Yuhanna Bazilikası ve Venedik’teki San Marco’nun bu kiliseyi örnek aldığı düşünülür; ama kubbelerin yüksekliği ve cephesi bilinmiyor.',
          sources: ['wpHavariyun'],
        },
      ],
      secim: 'Biçimi çizmedik: yerini ve kabaca kütlesini hayalet olarak gösteriyoruz.',
    },
    origin: ORIGIN_KIT,
  },
  tekfur: {
    id: 'tekfur',
    name: 'Tekfur Sarayı (Porphyrogennetos)',
    period: { from: 1290, to: 1453 },
    state: 'bakımlı',
    summary: 'Blakherna saray bölgesinden ayakta kalan tek yapı: iki sur arasında üç katlı taş–tuğla saray.',
    claims: [
      { aspect: 'yer', level: 'ayakta', sources: ['ayakta'], why: 'Yapı ayakta.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['ayakta'], why: 'Kütle sadeleştirildi.' },
    ],
    origin: ORIGIN_KIT,
  },
  karasurlari: {
    id: 'karasurlari',
    name: 'Theodosius Kara Surları',
    period: { from: 413, to: 1453 },
    state: 'yıpranmış',
    summary: 'İç sur, dış sur ve hendekten oluşan üçlü savunma hattı; Marmara’dan Blakherna’ya ~5,6 km.',
    claims: [
      { aspect: 'yer', level: 'belgeli', sources: ['semhur', 'ayakta'], why: 'Hat Sémhur’un haritasından, bugün ayakta.' },
      { aspect: 'yükseklik', level: 'belgeli', sources: ['surlar'], why: 'İç sur ~12 m, kuleler 15–20 m; dış sur ~8,5 m.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['surlar'], why: 'Kule aralığı ve tipleri ortalama; kapılar ve mazgal dişleri çizilmedi.' },
    ],
    origin: ORIGIN_RULE,
  },
  blakherna: {
    id: 'blakherna',
    name: 'Blakherna Suru (Manuel Komnenos)',
    period: { from: 1150, to: 1453 },
    state: 'yıpranmış',
    summary: 'Kara surlarının kuzey ucundan Haliç’e inen tek sıra kalın sur; kuşatmanın en zor kesimlerinden.',
    claims: [
      { aspect: 'yer', level: 'belgeli', sources: ['semhur'], why: 'Hat Sémhur’un haritasından.' },
      { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['surlar'], why: 'Yükseklik ortalama.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['surlar'], why: 'Kuleler sadeleştirildi.' },
    ],
    origin: ORIGIN_RULE,
  },
  denizsurlari: {
    id: 'denizsurlari',
    name: 'Deniz Surları',
    period: { from: 439, to: 1453 },
    state: 'yıpranmış',
    summary: 'Haliç ve Marmara kıyısı boyunca uzanan tek sıra sur; bugün çoğu yıkık ya da dolgunun içinde kaldı.',
    claims: [
      { aspect: 'yer', level: 'belgeli', sources: ['semhur'], why: 'Hat Sémhur’un haritasından, Bizans kıyısı boyunca.' },
      { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['surlar'], why: '~10–12 m, kuleler daha yüksek; ortalama alındı.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['surlar'], why: 'Kule aralığı ortalama; kapılar çizilmedi.' },
    ],
    origin: ORIGIN_RULE,
  },
  galatasurlari: {
    id: 'galatasurlari',
    name: 'Galata (Pera) Surları',
    period: { from: 1349, to: 1453 },
    state: 'bakımlı',
    summary: 'Cenevizlilerin 14. ve 15. yüzyılda aşama aşama genişlettiği surlar; iç çizgiler eski genişleme sınırları.',
    claims: [
      { aspect: 'yer', level: 'belgeli', sources: ['semhur'], why: 'Hat Sémhur’un haritasından; bugün çoğu yok.' },
      { aspect: 'yükseklik', level: 'güçlü tahmin', sources: [], why: 'Yükseklik ortalama.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['vavassore'], why: 'Kuleler sadeleştirildi.' },
    ],
    origin: ORIGIN_RULE,
  },
  galatakulesi: {
    id: 'galatakulesi',
    name: 'Galata Kulesi (Christea Turris)',
    period: { from: 1348, to: 1453 },
    state: 'bakımlı',
    summary: 'Cenevizlilerin 1348’de surların kuzey ucuna yaptığı kule; külahın 1453’teki biçimi yorumdur.',
    claims: [
      { aspect: 'yer', level: 'ayakta', sources: ['ayakta'], why: 'Kule ayakta.' },
      { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['a08'], why: 'Gövde bugünkü ölçüden; sonraki onarımlar boyu değiştirdi.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['vavassore', 'a08'], why: 'Külahlı gösterilir; biçimi yorum.' },
    ],
    origin: ORIGIN_KIT,
  },
  rumelihisari: {
    id: 'rumelihisari',
    name: 'Rumeli Hisarı',
    period: { from: 1452, to: 1453 },
    state: 'yeni',
    summary: '1452 baharında birkaç ayda yapılan hisar: Boğaz’ın en dar yerinde, üç büyük kule ve aralarında surlar.',
    claims: [
      { aspect: 'yer', level: 'ayakta', sources: ['ayakta', 'kritovoulos'], why: 'Hisar ayakta.' },
      { aspect: 'plan', level: 'güçlü tahmin', sources: ['ayakta'], why: 'Sur çizgisi sadeleştirildi.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['ayakta', 'a08'], why: 'Üç büyük kule ve küçük kuleler; ayrıntı yok.' },
    ],
    origin: ORIGIN_KIT,
  },
  anadoluhisari: {
    id: 'anadoluhisari',
    name: 'Anadolu Hisarı',
    period: { from: 1395, to: 1453 },
    state: 'bakımlı',
    summary: 'I. Bayezid’in 1393–1394’te yaptırdığı kare kule ve çevresindeki duvar.',
    claims: [
      { aspect: 'yer', level: 'ayakta', sources: ['ayakta'], why: 'Hisar ayakta.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['a08'], why: 'Dış duvarın 1453’teki hâli tam bilinmiyor; sadeleştirildi.' },
    ],
    origin: ORIGIN_KIT,
  },
  zincir: {
    id: 'zincir',
    name: 'Haliç Zinciri',
    period: { from: 1453, to: 1453 },
    state: 'yeni',
    summary: 'Haliç’in ağzını kapatan, kütüklerle yüzdürülen zincir; Osmanlı donanması onu aşamayınca gemiler karadan geçirildi.',
    claims: [
      { aspect: 'yer', level: 'belgeli', sources: ['semhur', 'barbaro'], why: 'Eugenios Kapısı ile Galata arası.' },
      { aspect: 'biçim', level: 'güçlü tahmin', sources: ['barbaro'], why: 'Kütüklerin sayısı ve aralığı yorum.' },
    ],
    origin: ORIGIN_KIT,
  },
  otag: {
    id: 'otag',
    name: 'Padişahın otağı',
    period: { from: 1453, to: 1453 },
    state: 'yeni',
    summary: 'II. Mehmed’in çadırı, Romanos Kapısı’nın karşısındaki tepede. Yeri yaklaşık, biçimi temsilî.',
    claims: [
      { aspect: 'yer', level: 'güçlü tahmin', sources: ['barbaro', 'kritovoulos'], why: 'Kaynaklar Romanos Kapısı’nın karşısını gösterir; tepe yaklaşık.' },
      { aspect: 'biçim', level: 'temsilî', sources: [], why: 'Görünüşü bilinmiyor.' },
    ],
    origin: ORIGIN_KIT,
  },
  ordugah: {
    id: 'ordugah',
    name: 'Osmanlı ordugâhı (çadırlar)',
    period: { from: 1453, to: 1453 },
    state: 'yeni',
    summary: 'Kara surlarının önünde, Haliç’ten Marmara’ya uzanan ordugâh. Çadırların sayısı ve yeri temsilîdir.',
    isClass: true,
    claims: [
      { aspect: 'yer', level: 'güçlü tahmin', sources: ['barbaro', 'kritovoulos'], why: 'Ordu kara surlarının önündeydi.' },
      { aspect: 'biçim', level: 'temsilî', sources: [], why: 'Çadır biçimi ve sayısı temsilî.' },
    ],
    origin: ORIGIN_RULE,
  },
  ev: {
    id: 'ev',
    name: 'Evler (sur içi, Galata, Üsküdar)',
    period: { from: 1400, to: 1453 },
    state: 'yıpranmış',
    summary:
      'Şehir seyrekti: Clavijo 1403’te sur içini “bostan ve tarlalarla ayrılmış küçük mahalleler” diye anlatır. Evler sokak boyunca dizili: fetihten sonraki vakıf kayıtlarındaki gibi çoğu tek katlı yığma ev, bir kısmının damında ahşap oda (gurfe), bir kısmı avlulu. Galata’da sık, üç katlı taş evler; Üsküdar’da tek katlı Osmanlı evleri. Tek tek yerleri ve biçimleri temsilî.',
    isClass: true,
    claims: [
      { aspect: 'yer', level: 'temsilî', sources: ['clavijo', 'buondelmonti', 'a03'], why: 'Mahalle kümelerinin yeri kaynaklardan kabaca; sokaklar ve parseller kuralla, ev ev uydurma değil.' },
      { aspect: 'biçim', level: 'temsilî', sources: ['barinma', 'zenon'], why: 'Tek katlı yığma ev, gurfeli ev, avlulu ev; evler arası ~3,6 m (Zenon yasası). Çatı eğimi ve renk varsayım; pencere çizilmedi.' },
      { aspect: 'yükseklik', level: 'temsilî', sources: ['barinma'], why: 'Çoğu tek kat; avlulu evde iki, Galata’da üç kat.' },
    ],
    origin: ORIGIN_RULE,
  },
  agac: {
    id: 'agac',
    name: 'Bostan ve bahçe ağaçları',
    period: { from: 1400, to: 1453 },
    state: 'bakımlı',
    summary: 'Sur içindeki bostanlar, bağlar ve serviler. Yerleri temsilî.',
    isClass: true,
    claims: [{ aspect: 'yer', level: 'temsilî', sources: ['clavijo'], why: 'Bostanların varlığı kaynakta; yerleri kuralla.' }],
    origin: ORIGIN_RULE,
  },
  osmanlidonanmasi: {
    id: 'osmanlidonanmasi',
    name: 'Osmanlı donanması (Diplokionion)',
    period: { from: 1453, to: 1453 },
    state: 'yeni',
    summary: 'Osmanlı donanmasının Boğaz’daki demir yeri, bugünkü Beşiktaş önü. Gemi sayısı ve biçimi temsilî.',
    isClass: true,
    claims: [
      { aspect: 'yer', level: 'belgeli', sources: ['barbaro', 'semhur'], why: 'Diplokionion (Beşiktaş).' },
      { aspect: 'biçim', level: 'temsilî', sources: [], why: 'Kürekli kadırga tipi; sayı az gösterildi.' },
    ],
    origin: ORIGIN_KIT,
  },
  karadangemiler: {
    id: 'karadangemiler',
    name: 'Karadan Haliç’e indirilen gemiler',
    period: { from: 1453, to: 1453 },
    state: 'yeni',
    summary: '22 Nisan’da Galata’nın arkasından karadan yürütülüp Haliç’e indirilen gemiler (sayı kaynaklara göre ~70).',
    isClass: true,
    claims: [
      { aspect: 'yer', level: 'güçlü tahmin', sources: ['barbaro', 'semhur'], why: 'Kasımpaşa (Pigi) vadisi önü; güzergâh tartışmalı.' },
      { aspect: 'biçim', level: 'temsilî', sources: [], why: 'Sayı az gösterildi.' },
    ],
    origin: ORIGIN_KIT,
  },
  hristiyangemileri: {
    id: 'hristiyangemileri',
    name: 'Zincirin arkasındaki gemiler',
    period: { from: 1453, to: 1453 },
    state: 'yeni',
    summary: 'Bizans, Venedik ve Ceneviz gemileri zincirin içinde, Haliç’te. Yerleri yaklaşık, biçimleri temsilî.',
    isClass: true,
    claims: [
      { aspect: 'yer', level: 'güçlü tahmin', sources: ['barbaro'], why: 'Zincirin iç yanında; tek tek yerleri bilinmiyor.' },
      { aspect: 'biçim', level: 'temsilî', sources: [], why: 'Yuvarlak gemi (karaka) tipi.' },
    ],
    origin: ORIGIN_KIT,
  },
};

/** Simge yapıların yerleşimi. `bearing`: yapının ana ekseninin (kilisede apsis) pusula açısı. */
export const LANDMARKS: Landmark[] = [
  { id: 'ayasofya', card: 'ayasofya', kit: 'ayasofya', lat: 41.00858, lon: 28.98003, bearing: 118, clear: 80 },
  { id: 'ayairini', card: 'ayairini', kit: 'ayairini', lat: 41.00935, lon: 28.98115, bearing: 100, clear: 45 },
  { id: 'kucukayasofya', card: 'kucukayasofya', kit: 'kucukayasofya', lat: 41.00274, lon: 28.97185, bearing: 120, clear: 35 },
  { id: 'pantokrator', card: 'pantokrator', kit: 'pantokrator', lat: 41.01975, lon: 28.95705, bearing: 95, clear: 50 },
  { id: 'kariye', card: 'kariye', kit: 'haclikilise', lat: 41.03114, lon: 28.93889, bearing: 100, clear: 30, args: { w: 16, l: 26, h: 12, D: 7.5, drumH: 6 } },
  { id: 'pammakaristos', card: 'pammakaristos', kit: 'haclikilise', lat: 41.02911, lon: 28.94619, bearing: 100, clear: 26, args: { w: 14, l: 22, h: 11, D: 6, drumH: 5 } },
  { id: 'konstantin', card: 'konstantin', kit: 'konstantin', lat: 41.00869, lon: 28.97134, bearing: 0, clear: 25 },
  { id: 'hipodrom', card: 'hipodrom', kit: 'hipodrom', lat: 41.00551, lon: 28.97492, bearing: 36, clear: 260 },
  { id: 'havariyun', card: 'havariyun', kit: 'havariyun', lat: 41.01937, lon: 28.94966, bearing: 100, clear: 70 },
  { id: 'tekfur', card: 'tekfur', kit: 'tekfur', lat: 41.03395, lon: 28.93877, bearing: 300, clear: 25 },
  { id: 'galatakulesi', card: 'galatakulesi', kit: 'galatakulesi', lat: 41.02564, lon: 28.97411, bearing: 0, clear: 20 },
  { id: 'rumelihisari', card: 'rumelihisari', kit: 'rumelihisari', lat: 41.08513, lon: 29.05628, bearing: 20, clear: 0 },
  { id: 'anadoluhisari', card: 'anadoluhisari', kit: 'anadoluhisari', lat: 41.08262, lon: 29.06705, bearing: 15, clear: 0 },
  { id: 'otag', card: 'otag', kit: 'otag', lat: 41.0172, lon: 28.9095, bearing: 0, clear: 40 },
];

/** Mahalle kümeleri (temsilî; yerleri Clavijo, Buondelmonti ve araştırma 03'e göre kabaca). */
export const CLUSTERS_SUR_ICI: Cluster[] = [
  // Haliç kıyısı: İtalyan iskeleleri ve çarşılar, en sıkışık şerit
  { lat: 41.0168, lon: 28.9702, r: 380, n: 620, angle: 30 },
  { lat: 41.0152, lon: 28.9772, r: 300, n: 420, angle: 40 },
  { lat: 41.0218, lon: 28.9598, r: 340, n: 380, angle: 25 },
  { lat: 41.0272, lon: 28.9502, r: 360, n: 400, angle: 35 },
  { lat: 41.0322, lon: 28.9442, r: 330, n: 400, angle: 40 },
  { lat: 41.0378, lon: 28.9405, r: 300, n: 330, angle: 15 },
  // merkez: Augusteion, Mese boyu, Kontoskalion
  { lat: 41.0075, lon: 28.9765, r: 430, n: 360, angle: 25 },
  { lat: 41.0036, lon: 28.9645, r: 330, n: 320, angle: 15 },
  { lat: 41.0093, lon: 28.9640, r: 380, n: 220, angle: 20 },
  // içerideki köy kümeleri: kilise ve manastırların çevresi
  { lat: 41.0188, lon: 28.9500, r: 320, n: 220, angle: 10 },
  { lat: 41.0205, lon: 28.9572, r: 240, n: 150, angle: 5 },
  { lat: 41.0298, lon: 28.9392, r: 290, n: 170, angle: 30 },
  { lat: 41.0287, lon: 28.9465, r: 220, n: 140, angle: 20 },
  { lat: 41.0022, lon: 28.9330, r: 360, n: 270, angle: 0 },
  { lat: 40.9962, lon: 28.9282, r: 260, n: 140, angle: 10 },
  { lat: 41.0080, lon: 28.9502, r: 280, n: 110, angle: 15 },
  { lat: 41.0148, lon: 28.9335, r: 230, n: 80, angle: 25 },
];

export const GALATA_EV = 950;
export const USKUDAR: Cluster = { lat: 41.0262, lon: 29.0128, r: 320, n: 160, angle: 60 };
export const AGAC_SAYISI = 2600;
export const CADIR_SAYISI = 1400;

/** Gemi grupları: tip, kart, merkez, yayılma (metre), sayı, baş yönü (derece). */
export const SHIPS: ShipGroup[] = [
  { card: 'osmanlidonanmasi', type: 'kadirga', lat: 41.0398, lon: 29.0098, spread: 520, n: 14, heading: 40 },
  { card: 'karadangemiler', type: 'kadirga', lat: 41.0318, lon: 28.9632, spread: 420, n: 12, heading: 130 },
  { card: 'hristiyangemileri', type: 'karaka', lat: 41.0198, lon: 28.9738, spread: 380, n: 9, heading: 300 },
];

/** Sabit kameralar: hedef (enlem, boylam, yükseklik), hedefe göre kameranın yönü (pusula), yükseliş açısı, uzaklık. */
export const CAMERAS: CameraPreset[] = [
  { id: 'genel', label: 'Bütün şehir', lat: 41.0185, lon: 28.9580, y: 0, bearing: 160, elevation: 40, dist: 8400 },
  { id: 'halic', label: 'Haliç ve zincir', lat: 41.0225, lon: 28.9640, y: 0, bearing: 60, elevation: 24, dist: 3300 },
  { id: 'kara', label: 'Kara surları', lat: 41.0185, lon: 28.9215, y: 0, bearing: 245, elevation: 24, dist: 2700 },
  { id: 'galata', label: 'Galata’dan bakış', lat: 41.0150, lon: 28.9675, y: 0, bearing: 42, elevation: 13, dist: 2300 },
  { id: 'bogaz', label: 'Boğaz ve hisarlar', lat: 41.0760, lon: 29.0560, y: 0, bearing: 205, elevation: 22, dist: 4200 },
];

export const KUNYE = {
  title: 'Konstantinopolis, Mayıs 1453',
  line: 'Canlandırma · 1453 · kaynaklara dayalı maket',
  note: 'Boyalı yapılar belgeli; alçı rengi olanlar temsilî; saydam ve altın çizgili olanın biçimi bilinmiyor.',
};

/** Sahnedeki ad etiketleri: yer, yerden yükseklik (metre), seviye (1 her zaman, 2 yalnız yakında). */
export const LABELS: Label[] = [
  { card: 'ayasofya', name: 'Ayasofya', lat: 41.00858, lon: 28.98003, h: 64, level: 1 },
  { card: 'hipodrom', name: 'Hipodrom', lat: 41.0052, lon: 28.9744, h: 24, level: 2 },
  { card: 'ayairini', name: 'Aya İrini', lat: 41.00935, lon: 28.98115, h: 36, level: 2 },
  { card: 'konstantin', name: 'Konstantin Sütunu', lat: 41.00869, lon: 28.97134, h: 42, level: 2 },
  { card: 'kucukayasofya', name: 'Küçük Ayasofya', lat: 41.00274, lon: 28.97185, h: 30, level: 2 },
  { card: 'pantokrator', name: 'Pantokrator', lat: 41.01975, lon: 28.95705, h: 30, level: 2 },
  { card: 'havariyun', name: 'Havariyun', lat: 41.01937, lon: 28.94966, h: 40, level: 1 },
  { card: 'kariye', name: 'Khora', lat: 41.03114, lon: 28.93889, h: 26, level: 2 },
  { card: 'pammakaristos', name: 'Pammakaristos', lat: 41.02911, lon: 28.94619, h: 24, level: 2 },
  { card: 'tekfur', name: 'Tekfur Sarayı', lat: 41.03395, lon: 28.93877, h: 28, level: 2 },
  { card: 'karasurlari', name: 'Kara surları', lat: 41.0165, lon: 28.9255, h: 30, level: 1 },
  { card: 'galatakulesi', name: 'Galata', lat: 41.02564, lon: 28.97411, h: 72, level: 1 },
  { card: 'zincir', name: 'Zincir', lat: 41.0195, lon: 28.9792, h: 12, level: 1 },
  { card: 'otag', name: 'Otağ', lat: 41.0172, lon: 28.9095, h: 22, level: 1 },
  { card: 'rumelihisari', name: 'Rumeli Hisarı', lat: 41.08513, lon: 29.05628, h: 50, level: 1 },
  { card: 'anadoluhisari', name: 'Anadolu Hisarı', lat: 41.08262, lon: 29.06705, h: 38, level: 1 },
  { card: 'osmanlidonanmasi', name: 'Osmanlı donanması', lat: 41.0398, lon: 29.0098, h: 30, level: 1 },
];

/** Sahne kaydındaki 1453 (lib/tarih3d/sahneler.ts). */
export const SAHNE_1453: SahneTanim = {
  id: '1453',
  year: YEAR,
  kunye: KUNYE,
  sources: SOURCES,
  cards: CARDS,
  landmarks: LANDMARKS,
  ships: SHIPS,
  cameras: CAMERAS,
  labels: LABELS,
  veri: { dir: '1453', arazi: 'arazi.png', renk: 'renk.webp', cizgiler: 'cizgiler.json' },
  uretici: '1453',
};
