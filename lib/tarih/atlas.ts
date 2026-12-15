// Kapanış: Şehrin haritası. Dört dönem, her dönemde o çağın önemli yerleri; bir yere dokununca kamera oraya
// iner ve yerin kısa tarihi açılır. Metinler belgeselle aynı araştırmaya ve Vikipedi'nin ilgili maddelerine
// dayanır (docs/arastirma/istanbul-tarihi.md; docs/raporlar/tarih-anlatim-harita.md). Konumlar maddelerin
// koordinatlarından; "Kara surları" gibi uzun yapılar için tek bir temsilî nokta seçildi.
import type { LatLon, LayerId, MapView, Stage } from './film';

export type EraId = 'byzantion' | 'konstantinopolis' | 'kostantiniyye' | 'istanbul';

export interface Era {
  id: EraId;
  /** Şehrin o çağdaki adı */
  name: string;
  span: string;
  text: string;
  view: MapView;
  layers: readonly LayerId[];
}

export interface Place {
  id: string;
  era: EraId;
  ll: LatLon;
  name: string;
  /** Bugünkü adı ya da tarihi */
  sub: string;
  text: string;
  /** Belgeselde bu yeri anlatan an */
  beat?: string;
}

export const ERAS: readonly Era[] = [
  {
    id: 'byzantion',
    name: 'Byzantion',
    span: 'MÖ 7. yüzyıl – MS 330',
    text: 'Megaralı göçmenlerin Sarayburnu’na kurduğu Byzantion, dokuz yüzyıl boyunca orta büyüklükte bir Yunan şehri olarak kaldı ve zenginliğini Boğaz’dan geçen ticaretten aldı. 2. yüzyılın sonunda Septimius Severus şehri kuşatıp surlarını yıktırdı, ardından daha geniş bir alanda yeniden kurdurdu.',
    view: { c: [41.005, 29.0], w: 6600, h: 5600 },
    layers: ['akropol', 'severus'],
  },
  {
    id: 'konstantinopolis',
    name: 'Konstantinopolis',
    span: '330 – 1453',
    text: 'Konstantin 330’da şehri Roma İmparatorluğu’nun yeni başkenti olarak açtı. 413’te tamamlanan kara surları şehri 1453’e kadar korudu; Ayasofya, Hipodrom ve saraylar bu surların içinde yükseldi. 1204’te Haçlıların yağmaladığı şehir 1261’de Bizans’a döndü, ama eski gücüne bir daha kavuşamadı.',
    view: { c: [41.0137, 28.952], w: 7600, h: 6000 },
    layers: ['eskikiyi', 'konstantin', 'theodosius', 'blakherna', 'denizsurlari', 'yollar', 'galata'],
  },
  {
    id: 'kostantiniyye',
    name: 'Kostantiniyye',
    span: '1453 – 1923',
    text: 'II. Mehmed 1453’te aldığı şehri yeniden nüfuslandırdı ve Osmanlı Devleti’nin başkenti yaptı. Saray Bizans akropolünün bulunduğu tepeye, selâtin camileri şehrin tepelerine yerleşti; şehrin silüeti iki yüzyıl içinde yeniden çizildi. 19. yüzyılda köprüler ve Tünel, Haliç’in iki yakasını tek bir şehre bağladı.',
    view: { c: [41.0205, 28.962], w: 9600, h: 7400 },
    layers: ['theodosius', 'blakherna', 'denizsurlari', 'galata', 'galatakoprusu', 'tunel'],
  },
  {
    id: 'istanbul',
    name: 'İstanbul',
    span: '1923’ten bugüne',
    text: '1923’te başkent Ankara’ya taşındı ve İstanbul, bir imparatorluğun merkezi olmaktan çıkıp Cumhuriyet’in en büyük şehri oldu. 20. yüzyılın ikinci yarısında göçle büyüyen şehir surların çok ötesine taştı. Boğaz’ın iki yakasını bugün üç asma köprü ve denizin altından geçen tüneller birbirine bağlıyor.',
    view: { c: [41.025, 28.977], w: 12200, h: 6200 },
    layers: ['theodosius', 'kopruler', 'galatakoprusu', 'tunel'],
  },
];

export const PLACES: readonly Place[] = [
  // --- Byzantion ---
  {
    id: 'akropol',
    era: 'byzantion',
    ll: [41.0118, 28.9822],
    name: 'Akropol',
    sub: 'bugün Topkapı Sarayı',
    text: 'Byzantion’un çekirdeği, üç yanı denizle çevrili Sarayburnu tepesindeki akropoldü. Çok sonra yazılmış bir anlatıya göre küçük şehir yirmi yedi kuleli bir surla çevriliydi. Aynı tepe, iki bin yılı aşkın bir süre sonra II. Mehmed’in yeni sarayına yer olacaktı.',
    beat: 'akropol',
  },
  {
    id: 'kalkhedon',
    era: 'byzantion',
    ll: [40.9844, 29.0272],
    name: 'Kalkhedon',
    sub: 'bugün Kadıköy',
    text: 'Megaralıların Asya yakasında kurduğu şehir, Herodotos’a göre Byzantion’dan on yedi yıl daha eskidir. Aynı yazarın aktardığına göre Pers komutanı Megabazos, karşıdaki çok daha elverişli yeri görmeden burayı seçtikleri için Kalkhedonluları “kör” saymıştı. 451’de burada toplanan Kalkhedon Konsili, şehrin adını Hristiyanlık tarihine de yazdırdı.',
    beat: 'kalkhedon',
  },
  {
    id: 'khrysopolis',
    era: 'byzantion',
    ll: [41.025, 29.017],
    name: 'Khrysopolis',
    sub: 'bugün Üsküdar',
    text: 'Byzantion’un tam karşısında, Asya kıyısındaki iskele ve kasaba; adı “altın şehir” demektir. 18 Eylül 324’te Konstantin, Licinius’u burada yendi ve Roma dünyasının tek hâkimi oldu. Bu zafer, Byzantion’un başkent olma yolunu açtı.',
    beat: 'khrysopolis',
  },
  {
    id: 'severus',
    era: 'byzantion',
    ll: [41.0062, 28.9753],
    name: 'Severus’un şehri',
    sub: 'Hipodrom’un başlangıcı',
    text: 'Septimius Severus, iç savaşta rakibini destekleyen Byzantion’u uzun bir kuşatmadan sonra aldı ve cezalandırmak için surlarını yıktırdı. Kısa süre sonra fikrini değiştirdi: şehri yeniden imar ettirdi, surları batıya genişletti ve 203 dolaylarında bir hipodromun yapımını başlattı. Hipodrom’u Konstantin tamamlayacaktı.',
    beat: 'severus-sur',
  },

  // --- Konstantinopolis ---
  {
    id: 'ayasofya-kilise',
    era: 'konstantinopolis',
    ll: [41.0086, 28.9802],
    name: 'Ayasofya',
    sub: '537',
    text: 'Bugünkü yapı, 532’deki Nika ayaklanmasında yanan kilisenin yerine I. Justinianus’un yaptırdığı üçüncü Ayasofya’dır. Mimarları Trallesli Anthemios ile Miletli İsidoros’tu; 27 Aralık 537’de açılan kilise, dünyanın en geniş kapalı mekânıydı. Patriğin kilisesiydi ve imparatorlar burada taç giyerdi.',
    beat: 'ayasofya',
  },
  {
    id: 'hipodrom',
    era: 'konstantinopolis',
    ll: [41.0062, 28.9753],
    name: 'Hipodrom',
    sub: 'bugün Sultanahmet Meydanı',
    text: 'Yaklaşık 450 metre uzunluğundaki araba yarışı pisti şehrin hem eğlence hem siyaset meydanıydı. Maviler ve Yeşiller adlı yarış tarafları burada imparatoru alkışlar ya da protesto ederdi; 532’deki Nika ayaklanması da burada başladı ve burada kanla bastırıldı. 1204’te Haçlılar, Hipodrom’u süsleyen bronz atları Venedik’e götürdü.',
    beat: 'hipodrom',
  },
  {
    id: 'cemberlitas',
    era: 'konstantinopolis',
    ll: [41.0087, 28.9713],
    name: 'Konstantin Sütunu',
    sub: 'bugün Çemberlitaş',
    text: 'Konstantin kendi adını taşıyan forumun ortasına porfir taşından bir sütun diktirdi; tepesinde imparatorun heykeli duruyordu. Heykel 1106’da şiddetli bir fırtınada düştü. 1515 dolaylarında Osmanlılar gövdeyi demir çemberlerle sağlamlaştırdı; Türkçe adı Çemberlitaş buradan gelir.',
    beat: 'anitlar',
  },
  {
    id: 'havariyun',
    era: 'konstantinopolis',
    ll: [41.0197, 28.9497],
    name: 'Havariler Kilisesi',
    sub: 'bugün Fatih Camii',
    text: 'Konstantin’in başlattığı kiliseyi oğlu II. Konstantius tamamladı ve babasını buraya gömdü. Mese’nin kuzey kolu üzerindeki kilise şehrin en kalabalık kiliselerinden biri oldu; imparatorların çoğu burada toprağa verildi. 1460’ların başında yıktırılan kilisenin yerine Fatih Camii yapıldı.',
    beat: 'katmanlar',
  },
  {
    id: 'altinkapi',
    era: 'konstantinopolis',
    ll: [40.9934, 28.9231],
    name: 'Altınkapı',
    sub: 'bugün Yedikule',
    text: 'Kara surlarının Marmara ucundaki tören kapısı. Zaferle dönen imparator şehre bu kapıdan girer, Mese boyunca halkın alkışları arasında Büyük Saray’a kadar ilerlerdi. Bu kapıdan yapılan son büyük giriş, VIII. Mikhail Palaiologos’un 15 Ağustos 1261’de şehri Latinlerden geri alışıydı.',
    beat: 'altinkapi',
  },
  {
    id: 'blakherna',
    era: 'konstantinopolis',
    ll: [41.0339, 28.9403],
    name: 'Blakherna',
    sub: 'bugün Ayvansaray',
    text: 'Kara surlarının Haliç’e indiği kuzey uçtaki saray semti. Komnenos hanedanı döneminde Blakherna Sarayı, şehrin doğu ucundaki eski Büyük Saray’ın yerini alarak imparatorların en sevdiği konut oldu. Yanındaki Blakherna Kilisesi, Meryem Ana’ya adanmış en önemli tapınak ve Ayasofya’dan sonra şehrin ikinci kilisesiydi.',
    beat: 'kara-surlari',
  },
  {
    id: 'romanos',
    era: 'konstantinopolis',
    ll: [41.0213, 28.9195],
    name: 'St. Romanos Kapısı',
    sub: 'bugün Topkapı',
    text: 'Kara surlarının Lykos deresi vadisine indiği bu kesim savunmanın en zayıf yeriydi. 1453 kuşatmasında Osmanlıların büyük topu bu kapının karşısına kuruldu; Türkçe adı Topkapı buradan gelir. Geleneğe göre son imparator XI. Konstantinos, 29 Mayıs’ta bu kapının yakınında savaşarak öldü.',
    beat: 'son-saldiri',
  },
  {
    id: 'liman',
    era: 'konstantinopolis',
    ll: [41.0035, 28.9505],
    name: 'Theodosius Limanı',
    sub: 'bugün Yenikapı',
    text: 'Lykos deresinin ağzında, poyraza karşı korunaklı bir koyda kurulan bu büyük ticaret limanı 5. ve 10. yüzyıllar arasında kullanıldı. Mısır’dan tahıl getiren gemiler yüklerini burada boşaltırdı. Liman zamanla dolarak karaya dönüştü ve 2004’teki Marmaray kazısına kadar toprağın altında kaldı.',
    beat: 'bugun',
  },
  {
    id: 'galata-ceneviz',
    era: 'konstantinopolis',
    ll: [41.0257, 28.9742],
    name: 'Galata',
    sub: 'Ceneviz kolonisi',
    text: 'Haliç’in kuzey kıyısındaki Galata, 1267’den sonra Bizans’ın müttefiki Cenevizlilere bırakıldı. Koloni zamanla kendi surlarını yaptı ve 1348’de bugün Galata Kulesi diye bilinen kuleyi dikti. Haliç’in ağzını kapatan zincirin bir ucu bu kıyıdaydı.',
    beat: 'ceneviz',
  },

  // --- Kostantiniyye ---
  {
    id: 'topkapi',
    era: 'kostantiniyye',
    ll: [41.0115, 28.9834],
    name: 'Topkapı Sarayı',
    sub: '1459',
    text: 'II. Mehmed, Byzantion’un akropol tepesinde 1459’da yeni bir sarayın yapımını başlattı. Önceleri “Yeni Saray” denen yapı yaklaşık dört yüzyıl boyunca padişahların konutu ve devletin yönetim merkezi oldu. 1856’da Abdülmecid sarayı Dolmabahçe’ye taşıdı; hazine ve kütüphane Topkapı’da kaldı.',
    beat: 'katmanlar',
  },
  {
    id: 'ayasofya-cami',
    era: 'kostantiniyye',
    ll: [41.0086, 28.9802],
    name: 'Ayasofya Camii',
    sub: '1453',
    text: 'II. Mehmed şehre girdiği gün Ayasofya’ya gitti; kilise camiye çevrildi ve 1 Haziran 1453’te ilk cuma namazı burada kılındı. Bin yıllık yapı yorgunluk belirtileri göstermeye başlayınca, II. Selim döneminde Mimar Sinan dış duvarlara payandalar ekleyerek onu güçlendirdi ve batı ucuna iki büyük minare yaptı.',
    beat: 'giris',
  },
  {
    id: 'sultanahmet',
    era: 'kostantiniyye',
    ll: [41.00528, 28.97694],
    name: 'Sultanahmet Camii',
    sub: '1609–1617',
    text: 'I. Ahmed’in Hipodrom’un kenarında, Ayasofya’nın karşısında yaptırdığı cami. Mimarı, Sinan’ın öğrencisi Sedefkâr Mehmed Ağa’dır. İçini kaplayan binlerce İznik çinisi ve ağırlıkla mavi renkli süslemeler, ona Avrupa dillerindeki “Mavi Cami” adını verdi.',
    beat: 'sultanahmet',
  },
  {
    id: 'suleymaniye',
    era: 'kostantiniyye',
    ll: [41.01611, 28.96389],
    name: 'Süleymaniye',
    sub: '1550–1557',
    text: 'Kanuni Sultan Süleyman için Mimar Sinan’ın yaptığı külliye; kitabesine göre temeli 1550’de atıldı, cami 1557’de açıldı. Camiyi medreseler, darüşşifa, imaret, kervansaray ve hamam çevreler. Süleyman’ın ve Hürrem Sultan’ın türbeleri kıble duvarının arkasındadır; Sinan da hamilerinin yakınına, caminin kuzeyinde bugün kendi adını taşıyan caddenin kenarına gömüldü.',
    beat: 'siluet-sinan',
  },
  {
    id: 'fatih',
    era: 'kostantiniyye',
    ll: [41.0197, 28.9497],
    name: 'Fatih Camii',
    sub: '1463–1470',
    text: 'Havariler Kilisesi’nin yerine yapılan, şehrin ilk büyük selâtin külliyesi. 1463–1470 arasında yapılan ilk cami 1766 depreminde ağır hasar gördü; bugünkü yapı 1771’de farklı bir planla yeniden yapıldı.',
    beat: 'katmanlar',
  },
  {
    id: 'kapalicarsi',
    era: 'kostantiniyye',
    ll: [41.01058, 28.96793],
    name: 'Kapalıçarşı',
    sub: '1455’ten',
    text: 'II. Mehmed, şehrin ekonomisini canlandırmak için 1455–56 kışında bir bedestenin yapımını başlattı. Değerli malların saklandığı ve satıldığı bu kârgir yapının çevresinde zamanla üstü örtülü sokaklardan oluşan büyük bir çarşı büyüdü.',
    beat: 'katmanlar',
  },
  {
    id: 'yedikule',
    era: 'kostantiniyye',
    ll: [40.99335, 28.92309],
    name: 'Yedikule',
    sub: '1450’lerin sonu',
    text: 'II. Mehmed, Altınkapı’nın arkasına yedi kuleli bir hisar yaptırdı. Hisar önce devlet hazinesi olarak kullanıldı, sonra uzun süre zindan oldu: genç padişah II. Osman 1622’de yeniçeriler tarafından burada öldürüldü.',
    beat: 'katmanlar',
  },
  {
    id: 'eyup',
    era: 'kostantiniyye',
    ll: [41.04795, 28.93379],
    name: 'Eyüp Sultan',
    sub: '1458',
    text: 'Hz. Muhammed’in sahabesi Ebu Eyyûb el-Ensârî’nin, 670’lerdeki Arap kuşatması sırasında burada öldüğüne inanılır. II. Mehmed fetihten yalnızca beş yıl sonra, 1458’de mezarın yanına bir külliye yaptırdı. Yeni padişahlar tahta çıkınca buraya gelir ve Osman Gazi’nin kılıcını kuşanırdı.',
    beat: 'katmanlar',
  },
  {
    id: 'galata-koprusu',
    era: 'kostantiniyye',
    ll: [41.02, 28.97306],
    name: 'Galata Köprüsü',
    sub: '1845',
    text: 'Eminönü ile Karaköy arasındaki ilk köprü 1845’te, Abdülmecid’in annesi Bezmiâlem Valide Sultan’ın isteğiyle ahşaptan yapıldı. Köprüden geçmek paralıydı ve köprü parası ancak 1930’da kalktı. Aynı yerdeki köprü birkaç kez yenilendi; bugünkü köprü 1994’te açılan beşincisidir.',
    beat: 'galata-koprusu',
  },
  {
    id: 'tunel',
    era: 'kostantiniyye',
    ll: [41.0287, 28.9737],
    name: 'Tünel',
    sub: '1875',
    text: 'Karaköy’den Beyoğlu’na tırmanan dik yokuşun altında işleyen kısa yeraltı füniküleri 17 Ocak 1875’te açıldı. Londra metrosundan sonra dünyanın en eski ikinci yeraltı kent demiryoludur ve bugün de çalışır.',
    beat: 'tunel',
  },
  {
    id: 'dolmabahce',
    era: 'kostantiniyye',
    ll: [41.03944, 29.00167],
    name: 'Dolmabahçe Sarayı',
    sub: '1856',
    text: 'Osmanlı donanmasının demirlediği bu koy 18. yüzyılda yavaş yavaş doldurularak padişahların bahçesi oldu; Dolmabahçe adı buradan gelir. Abdülmecid’in yaptırdığı Avrupa üslubundaki saray 1856’da tamamlandı ve saray halkı Topkapı’dan buraya taşındı.',
    beat: 'gemiler-harita',
  },

  // --- İstanbul ---
  {
    id: 'yenikapi',
    era: 'istanbul',
    ll: [41.0035, 28.9505],
    name: 'Yenikapı',
    sub: 'Marmaray kazısı',
    text: 'Marmaray ve metro istasyonu için 2004’te başlayan kazı, Theodosius Limanı’nı ve içinde otuzdan fazla Bizans gemisini ortaya çıkardı. Kazının en alt katmanında sekiz bin yılı aşkın bir köyün izleri bulundu. 29 Ekim 2013’te açılan Marmaray, Boğaz’ın altından geçen ilk demiryoludur.',
    beat: 'bugun',
  },
  {
    id: 'ayasofya-bugun',
    era: 'istanbul',
    ll: [41.0086, 28.9802],
    name: 'Ayasofya',
    sub: 'müze 1935, cami 2020',
    text: '1931’de ibadete kapatılan Ayasofya, 1935’te Cumhuriyet’in müzesi olarak yeniden açıldı ve yıllarca Türkiye’nin en çok ziyaret edilen yapısı oldu. 2020’de yeniden camiye çevrildi; ilk cuma namazı 24 Temmuz 2020’de kılındı.',
    beat: 'ayasofya-ic',
  },
  {
    id: 'sultanahmet-meydani',
    era: 'istanbul',
    ll: [41.0062, 28.9753],
    name: 'Sultanahmet Meydanı',
    sub: 'eski Hipodrom',
    text: 'Bizans Hipodromu’nun yerindeki meydan. Pistin ortasını süsleyen anıtlardan üçü hâlâ yerinde duruyor: 390’da dikilen Mısır dikilitaşı, Delfi’den getirilen Yılanlı Sütun ve Örme Dikilitaş. Pistin güney ucundaki kemerli destek yapısının, Sphendone’nin alt bölümü de bugüne ulaştı.',
    beat: 'dikilitas',
  },
  {
    id: 'surlar',
    era: 'istanbul',
    ll: [41.0213, 28.9195],
    name: 'Kara surları',
    sub: '413',
    text: '413’te tamamlanan kara surları bugün de Marmara’dan Haliç’e kadar Tarihî Yarımada’yı boydan boya keser. 1453’ten sonra askerî önemini yitiren surlar uzun süre şehrin batı sınırı olarak kaldı; İstanbul ancak 20. yüzyılda onların çok ötesine taştı. 1980’lerden beri süren geniş bir onarım programı yürütülüyor.',
    beat: 'kara-surlari',
  },
  {
    id: 'taksim',
    era: 'istanbul',
    ll: [41.03694, 28.985],
    name: 'Taksim',
    sub: 'Cumhuriyet Anıtı, 1928',
    text: 'İtalyan heykeltıraş Pietro Canonica’nın yaptığı Cumhuriyet Anıtı 8 Ağustos 1928’de Taksim Meydanı’nda açıldı. 1936’da Atatürk’ün daveti üzerine şehrin planını hazırlamaya başlayan Fransız şehirci Henri Prost’un kararıyla meydanın yanındaki eski Topçu Kışlası yıkıldı; yerinde bugün Gezi Parkı var.',
  },
  {
    id: 'bogazici',
    era: 'istanbul',
    ll: [41.04528, 29.03444],
    name: 'Boğaziçi Köprüsü',
    sub: '1973',
    text: 'Boğaz’ın iki yakasını birleştiren ilk köprü, Cumhuriyet’in ellinci yılında, 1973’te açıldı; tamamlandığında dünyanın en uzun açıklıklı dördüncü asma köprüsüydü. 2016’da adı 15 Temmuz Şehitler Köprüsü olarak değiştirildi. Onu 1988’de Fatih Sultan Mehmet, 2016’da Yavuz Sultan Selim köprüleri izledi.',
    beat: 'kopruler',
  },
];

export const eraOf = (id: EraId): Era => ERAS.find((e) => e.id === id)!;
export const placeOf = (id: string | null): Place | undefined => (id ? PLACES.find((p) => p.id === id) : undefined);
export const placesOf = (era: EraId): Place[] => PLACES.filter((p) => p.era === era);

export interface AtlasState {
  era: EraId;
  place: string | null;
}

/** Bir yere yaklaşınca görünen alan (m): komşu yerler de kadrajda kalsın. */
const NEAR = { w: 3000, h: 2300 };

/** Haritanın bu durumda göstereceği sahne */
export function atlasStage(s: AtlasState): Extract<Stage, { k: 'harita' }> {
  const era = eraOf(s.era);
  const sel = placeOf(s.place);
  return {
    k: 'harita',
    view: 'sehir',
    frame: sel && sel.era === era.id ? { c: sel.ll, ...NEAR } : era.view,
    layers: era.layers,
    pins: placesOf(era.id).map((p) => ({ key: `atlas:${p.id}`, ll: p.ll, label: p.name, pick: p.id, sel: p.id === sel?.id })),
  };
}

export const atlasKey = (s: AtlasState) => `atlas:${s.era}:${s.place ?? ''}`;
