// Belgeselde 3B (Faz 3, K-63; Faz 11, K-72): hangi anda hangi sahne, kamera nereden bakar, hangi çizgiler araziye
// serilir. XI. bölüm “Elli üç gün” 1453 sahnesinde (ordugâh, zincir); I–X. bölümler zaman şehrinde, her an kendi
// yılında: anlar arasında şehir yıldan yıla akar (evler yükselir ya da çöker, surlar çıkar, kıyı değişir).
// Maketin kutusu dışına bakan anlar (bütün Boğaz) 2B haritada kalır (birim test denetler).
// Kamera yönü 180 = kamera güneyde, kuzey yukarıda (2B haritayla aynı yön); yükseliş derece.
import { MARKS, VIEWS, type LatLon, type LayerId, type MarkId, type ViewId } from '@/lib/tarih/film';
import { WORLD } from '@/lib/tarih/timeline';
import { BOX, toXZ } from './geo';
import { konumdanPoz, type Kutu as EkranKutu, type Poz } from './kamera';
import type { GokKip } from './gokIsik';

export type BelgeselRecete = {
  /** '1453' (XI. bölüm) ya da 'zaman' (I–X; şehir `yil` yılında). */
  sahne: string;
  /** Zaman şehrinin yılı (yalnız `sahne: 'zaman'`; MÖ eksi). */
  yil?: number;
  /** Künyede yılın yerine (yıl kesin değilse: “MÖ 6000 dolayı”). */
  yilYazi?: string;
  /** Temsilî gece: o yılın 1 Haziran gecesinin göğü (tarih bilinmiyor; künyede “gece temsilî”). */
  gece?: boolean;
  view: ViewId;
  bearing: number;
  elevation: number;
  /** Bu anda araziye serilen çizgiler (`geo.json` katmanları); `draw` olanlar çizilerek gelir. */
  cizgiler?: readonly LayerId[];
  draw?: readonly LayerId[];
  /** Sahnenin kendi ad etiketlerinden gösterilecekler (kart kimliği). */
  etiketler?: readonly string[];
  /** Belgeselin işaretleri (MARKS). */
  marks?: readonly MarkId[];
  isik?: 'gunduz' | 'yangin';
  /** Bu anın hesaplanmış göğü (Faz 10, K-71; `gokKayit.ts` kimliği). Yoksa maket odası. */
  gok?: string;
  /** Zaman şehrinde temsilî gök (günü bilinmeyen an: o yılın 1 Haziran'ı; künyede “gök temsilî”). */
  gokKip?: Exclude<GokKip, 'maket'>;
  /** Zaman şehrinde o yılın bu gününün göğü (gün kaynaklı; saat temsilî, künyede yazar). */
  gokGun?: { ay: number; gun: number; kip: Exclude<GokKip, 'maket'> };
  /**
   * Karşı kıyıdan bakış (Faz 12, silüet): kamera Salacak'ta, pusula açısı `az`'a bakar; güvenli alana `yatay` derecelik
   * bir dilim sığar. Yükseklikler `dikey` kat abartılı (2B silüet gibi; künyede yazar).
   */
  bakis?: { az: number; yatay: number; dikey: number };
  /** Minyatür imza anı (Faz 12): tepeden bakış, yapılar kuzeye doğru yatar (Matrakçı’nın düzeni). */
  minyatur?: boolean;
  /** Ana varınca `bekle` ms sonra şehir bu yıla akar (yangından sonra yeniden yapım). */
  sonra?: { yil: number; bekle: number };
  /** Zaman şehrindeki simge yapıların ad etiketleri (haller.ts kimliği; yapının o yılda ayakta olanı gösterilir). */
  yapilar?: readonly string[];
  /** Araziye serilen kapalı bölge sınırları (Faz 13: 1919 işgal bölgeleri, şematik; künyede yazar). */
  bolgeler?: readonly Bolge[];
  /**
   * 2B haritanın görünümü maketin kutusu dışında (bütün Boğaz) ama anın konusu kutuda: 3B kendi görünümüyle gelir.
   * Değer künyeye eklenen gerekçe (“… maketin dışında”).
   */
  kutuIci?: string;
};

/** Araziye serilen kapalı bölge (halka; ilk nokta sonda yinelenmez). */
export type Bolge = { key: string; ad: string; renk: number; hat: readonly LatLon[] };

/** 1453 sahnesindeki bölüm (lib/tarih/film.ts CHAPTERS kimliği). */
export const BELGESEL_BOLUM = 'fetih';

/** 3B'ye geçen bölümler (Faz 11: I–X zaman şehrinde, XI 1453 sahnesinde). */
export const BELGESEL_BOLUMLER = [
  'tarih-oncesi',
  'byzantion',
  'pers-koprusu',
  'klasik',
  'roma',
  'nova-roma',
  'justinianus',
  'kusatmalar',
  'latinler',
  'galata',
  BELGESEL_BOLUM,
  'kostantiniyye',
  'sinan',
  'lale',
  'modern',
  'isgal',
  'cumhuriyet',
] as const;

/** Zaman şehrinde bir an (kısaltma). */
const z = (yil: number, r: Omit<BelgeselRecete, 'sahne' | 'yil'>): BelgeselRecete => ({ sahne: 'zaman', yil, ...r });

/**
 * I–X. bölümler (Faz 11, K-72). Yıllar anlatının yılı; yapılar, surlar, evler ve kıyılar zaman şehrinin kendi
 * kaydından (Faz 4–7) o yıla göre gelir. Çizgiler 2B haritanın çizgileri (temsilî ya da şematik, haritadaki gibi).
 */
const ZAMAN_RECETE: Record<string, BelgeselRecete> = {
  // I. Tarih öncesi: şehir yok; Neolitik kıyı (bugünkünden içeride) çizgiyle
  'yenikapi-koy': z(-6000, { yilYazi: 'MÖ 6000 dolayı', view: 'yenikapi', bearing: 195, elevation: 32, cizgiler: ['eskikiyi'], draw: ['eskikiyi'], marks: ['yenikapi'] }),
  fikirtepe: z(-6000, { yilYazi: 'MÖ 6000 dolayı', view: 'kalkhedon', bearing: 205, elevation: 34, cizgiler: ['eskikiyi'], marks: ['yenikapi', 'fikirtepe'] }),
  lygos: z(-700, { yilYazi: 'MÖ 7. yüzyıldan önce', view: 'akropol', bearing: 160, elevation: 30, marks: ['lygos'] }),
  // II. Byzantion: önce karşı kıyıda Kalkhedon, sonra akropolün çevresinde küçük kent
  'bolum-byzantion': z(-665, { yilYazi: 'MÖ 7. yüzyıl', view: 'kalkhedon', bearing: 185, elevation: 46 }),
  kalkhedon: z(-665, { yilYazi: 'MÖ 7. yüzyıl', view: 'kalkhedon', bearing: 170, elevation: 32, marks: ['kalkhedon', 'byzantion'] }),
  akropol: z(-560, { yilYazi: 'MÖ 6. yüzyıl', view: 'akropol', bearing: 205, elevation: 30, cizgiler: ['akropol'], draw: ['akropol'], marks: ['byzantion'] }),
  korler: z(-560, { yilYazi: 'MÖ 6. yüzyıl', view: 'kalkhedon', bearing: 130, elevation: 22, cizgiler: ['akropol'], marks: ['kalkhedon', 'byzantion'] }),
  // III. Pers köprüsü: Boğaz'ın dar yerinde gemi köprüsü (yeri hesap, biçimi şematik). Maketin kuzey kenarı yakın:
  // önce güneyden yüksekten (kenar kadrajın üstünde kalır), sonra doğu-kuzeydoğudan şehre doğru bakış
  'gemi-koprusu': z(-513, { view: 'darYakin', bearing: 180, elevation: 54, cizgiler: ['gemikoprusu'], draw: ['gemikoprusu'] }),
  mandrokles: z(-513, { view: 'darYakin', bearing: 75, elevation: 40, cizgiler: ['gemikoprusu'], marks: ['rumelihisari', 'anadoluhisari'] }),
  // IV. Hekate gecesi: karadan, batıdan bakış; gece temsilî (kuşatmanın günü bilinmiyor)
  hekate: z(-340, { view: 'yarimada', bearing: 265, elevation: 20, cizgiler: ['akropol'], marks: ['byzantion'], gece: true }),
  // V. Roma: Severus'un kuşatması, yıkımı ve daha geniş suru
  'bolum-roma': z(193, { view: 'severus', bearing: 190, elevation: 44 }),
  'severus-kusatma': z(195, { yilYazi: '193 – 195', view: 'severus', bearing: 205, elevation: 30, cizgiler: ['akropol'], isik: 'yangin' }),
  'severus-sur': z(205, { yilYazi: '3. yüzyıl başı', view: 'severus', bearing: 190, elevation: 34, cizgiler: ['severus'], draw: ['severus'], marks: ['hipodrom'] }),
  augusta: z(212, { yilYazi: '3. yüzyıl başı', view: 'severus', bearing: 220, elevation: 28, cizgiler: ['severus'], marks: ['hipodrom'] }),
  khrysopolis: z(324, { view: 'sehir', bearing: 195, elevation: 38, cizgiler: ['severus'], marks: ['khrysopolis', 'byzantion'] }),
  // VI. Yeni Roma: Konstantin'in suru ve anıtları
  'bolum-nova-roma': z(324, { view: 'konstantin', bearing: 190, elevation: 44, cizgiler: ['severus'] }),
  mizrak: z(324, { view: 'konstantin', bearing: 190, elevation: 36, cizgiler: ['severus', 'konstantin'], draw: ['konstantin'] }),
  anitlar: z(330, { view: 'severus', bearing: 245, elevation: 36, cizgiler: ['yollar'], marks: ['cemberlitas', 'milion', 'hipodrom', 'ayasofya'] }),
  // VII. Kara surları yükselir (413, 439, 447); Nika yangını (532)
  'bolum-justinianus': z(413, { view: 'yarimada', bearing: 250, elevation: 40 }),
  'kara-surlari': z(447, { yilYazi: '413 – 447', view: 'yarimada', bearing: 245, elevation: 24, marks: ['altinkapi', 'blakherna'] }),
  nika: z(532, { view: 'severus', bearing: 200, elevation: 30, cizgiler: ['yollar'], marks: ['hipodrom', 'ayasofya'], isik: 'yangin' }),
  // VIII. Kuşatmalar çağı: orduların yolları (şematik)
  'bolum-kusatmalar': z(626, { view: 'sehir', bearing: 190, elevation: 48 }),
  ordular: z(717, { yilYazi: '626 – 941', view: 'sehir', bearing: 190, elevation: 42, cizgiler: ['ordular'], draw: ['ordular'] }),
  // IX. Latinler: Haliç'te İtalyan mahalleleri, 1204 yangınları, 1261 dönüşü
  'bolum-latinler': z(1180, { yilYazi: '12. yüzyıl', view: 'halic', bearing: 195, elevation: 44 }),
  mahalleler: z(1180, { yilYazi: '12. yüzyıl', view: 'halic', bearing: 200, elevation: 30, marks: ['italyan'] }),
  atlar: z(1204, { view: 'severus', bearing: 200, elevation: 30, marks: ['hipodrom', 'ayasofya'], isik: 'yangin' }),
  altinkapi: z(1261, { view: 'yarimada', bearing: 220, elevation: 24, marks: ['altinkapi'] }),
  // X. Galata ve iki hisar; boşalan şehir. Hisarlar Anadolu yakasından: Anadoluhisarı önde, karşıda Rumelihisarı
  'bolum-galata': z(1348, { view: 'halic', bearing: 195, elevation: 44 }),
  ceneviz: z(1348, { view: 'halic', bearing: 195, elevation: 30, marks: ['galatakulesi'] }),
  hisarlar: z(1452, { view: 'darYakin', bearing: 90, elevation: 48, marks: ['anadoluhisari', 'rumelihisari'] }),
  'stin-poli': z(1452, { view: 'yarimada', bearing: 190, elevation: 40 }),
};

/** Salacak (araştırma §24'ün bakış noktası; açı ve uzaklıklara en iyi uyan nokta, en büyük sapma 1,6° ve %4,8). */
export const SALACAK: LatLon = [41.0218, 29.0066];
/**
 * Göz yüksekliği (m, abartılı yükseklikte): Salacak sırtından. Kız Kulesi (220 m önde) ufkun altında kalsın diye
 * kıyıdan yukarıda; yarımadanın tepeleri ve yapıları ufkun üstünde.
 */
const SALACAK_GOZ = 120;
/** Bakılan uzaklık (m): yarımadanın ortası; kameranın yönü ve sisi buna göre. */
const SALACAK_UZAK = 3400;
/** Bakışın yükselişi (°): silüet güvenli alanın ortasında, üstünde gök. */
const SALACAK_EGIM = 1.2;

/**
 * Salacak'tan bakış pozu ve görüş açısı: güvenli alana `yatay` derecelik dilim sığar (dar ekranda dilim daralmaz,
 * açı büyür). Kamera Salacak'ta; hedef `az` yönünde `SALACAK_UZAK` uzakta, hafif yukarıda.
 */
export function salacakPoz(b: { az: number; yatay: number }, full: { w: number; h: number }, safe: EkranKutu): { poz: Poz; fov: number } {
  const [ex, ez] = toXZ(SALACAK[0], SALACAK[1]);
  const a = (b.az * Math.PI) / 180;
  const tx = ex + Math.sin(a) * SALACAK_UZAK;
  const tz = ez - Math.cos(a) * SALACAK_UZAK;
  const ty = SALACAK_GOZ + Math.tan((SALACAK_EGIM * Math.PI) / 180) * SALACAK_UZAK;
  const t = Math.tan((b.yatay * Math.PI) / 360);
  const fov = (2 * Math.atan((t * full.h) / Math.max(1, safe.w)) * 180) / Math.PI;
  return { poz: konumdanPoz([ex, SALACAK_GOZ, ez], [tx, ty, tz]), fov: Math.min(60, Math.max(6, fov)) };
}

/**
 * Minyatür anının görüş açısı (°): dar açı, uzaktan (bakış neredeyse dik izdüşüm). Daha darı Eyüp ile Yedikule'yi
 * aynı kadraja almak için kamerayı reçete sınırının (26 km) ötesine iterdi.
 */
export const MINYATUR_FOV = 22;

/**
 * XII–XIV. bölümler (Faz 12, K-73). Fatih'in şehri minyatür gibi tepeden (Eski Saray, Bedesten, Yedikule, Topkapı,
 * Fatih Camii, Eyüp); silüet Salacak'tan, yıl yıl (1453 → Bayezid → Sinan → Sultanahmet ve Yeni Cami); Temmuz 1660
 * yangını ve sonrası. Yapıların yerleri ve ölçüleri haller.ts'ten (kaynak kartlı).
 */
const OSMANLI_RECETE: Record<string, BelgeselRecete> = {
  katmanlar: z(1478, {
    yilYazi: '1455 – 1478',
    view: 'fatihsehri',
    bearing: 180,
    elevation: 88,
    minyatur: true,
    marks: ['topkapisarayi', 'fatihcamii', 'eskisaray', 'bedesten', 'yedikule', 'eyup'],
  }),
  // Bölüm başlığı: silüetin ilk anıyla aynı yerden (başlık ortada; ad etiketi yok). Silüet anlarında gök temsilî
  // akşam: güneş yarımadanın arkasında, yapılar göğe karşı koyu (2B silüetin ışığı)
  'bolum-sinan': z(1453, { view: 'yarimada', bearing: 238, elevation: 2, bakis: { az: 238, yatay: 15, dikey: 3 }, gokKip: 'aksam' }),
  'siluet-bizans': z(1453, {
    view: 'yarimada',
    bearing: 238,
    elevation: 2,
    bakis: { az: 238, yatay: 15, dikey: 3 },
    gokKip: 'aksam',
    yapilar: ['ayasofya', 'konstantin'],
  }),
  // Bayezid (250,7°) ile Fatih (267,2°) arası; Ayasofya'nın minareleri solda, metnin altında. Yıl 1512: Bayezid
  // Camii (1506) yükselişini bitirmiş olsun (zaman şehrinde yapı tamamlandığı yıldan sonra 6 yılda yükselir)
  'siluet-fatih': z(1512, {
    view: 'yarimada',
    bearing: 259,
    elevation: 2,
    bakis: { az: 259, yatay: 24, dikey: 3 },
    gokKip: 'aksam',
    yapilar: ['bayezid', 'fatih'],
  }),
  'siluet-sinan': z(1588, {
    yilYazi: '1539 – 1588',
    view: 'yarimada',
    bearing: 257,
    elevation: 2,
    bakis: { az: 257, yatay: 18, dikey: 3 },
    gokKip: 'aksam',
    yapilar: ['sehzade', 'suleymaniye', 'rustempasa', 'bayezid'],
  }),
  'bolum-lale': z(1617, { view: 'yarimada', bearing: 238, elevation: 2, bakis: { az: 238, yatay: 16, dikey: 3 }, gokKip: 'aksam' }),
  // Yeni Cami yarım duvarlarıyla (bu bakışın dışında); 1663'te tamamlanışını yangından sonraki akış gösterir. Yıl 1623:
  // bölüm başlığından (1617) buraya gelirken Sultanahmet Camii yükselir ve tam boyuyla durur
  sultanahmet: z(1623, {
    view: 'yarimada',
    bearing: 238,
    elevation: 2,
    bakis: { az: 238, yatay: 16, dikey: 3 },
    gokKip: 'aksam',
    yapilar: ['sultanahmet', 'ayasofya'],
  }),
  // 24 Temmuz 1660 (Vikipedi); saat, rüzgâr kaynakta yok: akşam ışığı temsilî. Yangın Eminönü'nün batısından başlar.
  yangin: z(1660, {
    view: 'yarimada',
    bearing: 258,
    elevation: 2,
    bakis: { az: 258, yatay: 18, dikey: 3 },
    isik: 'yangin',
    gokGun: { ay: 7, gun: 24, kip: 'aksam' },
    yapilar: ['suleymaniye', 'yenicami'],
    sonra: { yil: 1720, bekle: 4500 },
  }),
};

/**
 * Şubat 1919'da işgal yönetiminin üç polis bölgesi (film.ts XVI: surların içi Fransız, Pera–Galata İngiliz,
 * Kadıköy–Üsküdar İtalyan). Sınırlar şematik: Fransız bölgesi kara ve deniz surlarının izinden (geo.json parça
 * uçları), öbür ikisi semt adlarının kıyıdan kıyıya kabaca çevresi. Renkler renk körlüğü denetiminden geçti
 * (protan/deutan/tritan ΔE ≥ 13); kimliği işaretlerin alt yazısı da taşır.
 */
export const ISGAL_BOLGELERI: readonly Bolge[] = [
  {
    key: 'fransiz',
    ad: 'Fransız bölgesi',
    renk: 0x4f95e0,
    hat: [
      [40.9877, 28.9204], // Mermerkule: kara surlarının denizdeki ucu
      [40.9928, 28.9224], // Yedikule
      [40.9989, 28.9207],
      [41.0049, 28.9218],
      [41.0087, 28.9223],
      [41.0134, 28.922], // Topkapı
      [41.0184, 28.9242],
      [41.021, 28.9263], // Edirnekapı
      [41.0262, 28.9316],
      [41.0298, 28.9352],
      [41.0327, 28.9395], // Tekfur Sarayı
      [41.0369, 28.9386], // Blakherna
      [41.0392, 28.941],
      [41.0394, 28.9416], // Ayvansaray
      [41.038, 28.944],
      [41.0349, 28.9461], // Balat
      [41.0295, 28.9514], // Fener
      [41.0268, 28.9571],
      [41.0219, 28.962], // Unkapanı
      [41.0188, 28.9658],
      [41.0185, 28.9691],
      [41.0173, 28.9715],
      [41.0161, 28.9736], // Eminönü
      [41.0155, 28.9816],
      [41.0171, 28.9872], // Sarayburnu
      [41.0127, 28.9881],
      [41.0098, 28.988],
      [41.006, 28.9859],
      [41.0036, 28.9829],
      [41.0021, 28.9746],
      [41.0024, 28.9699],
      [41.0035, 28.9655], // Kumkapı
      [41.0043, 28.9545],
      [41.0028, 28.9464], // Yenikapı
      [40.9983, 28.9325], // Samatya
      [40.9927, 28.9285],
    ],
  },
  {
    key: 'ingiliz',
    ad: 'İngiliz bölgesi',
    renk: 0xe0823a,
    hat: [
      [41.0253, 28.9676], // Azapkapı
      [41.0298, 28.97], // Şişhane
      [41.0335, 28.9742], // Tepebaşı
      [41.0368, 28.98], // Tarlabaşı
      [41.0372, 28.9858], // Taksim
      [41.0362, 28.9915], // Gümüşsuyu
      [41.0335, 28.9935], // Kabataş
      [41.03, 28.988], // Fındıklı
      [41.0262, 28.9822], // Tophane
      [41.0232, 28.9778], // Karaköy
      [41.0219, 28.9746], // Galata Köprüsü
      [41.0236, 28.9708],
    ],
  },
  {
    key: 'italyan',
    ad: 'İtalyan bölgesi',
    renk: 0xb072d6,
    hat: [
      [41.036, 29.03], // Kuzguncuk
      [41.03, 29.0215], // Paşalimanı
      [41.0265, 29.014], // Üsküdar
      [41.0218, 29.007], // Salacak
      [41.013, 29.0085], // Harem
      [41.004, 29.013], // Selimiye
      [40.997, 29.0165], // Haydarpaşa
      [40.9925, 29.0225], // Kadıköy
      [40.9845, 29.0235], // Moda
      [40.979, 29.0265], // Moda Burnu
      [40.98, 29.037], // Kalamış
      [40.9905, 29.045], // Söğütlüçeşme
      [41.006, 29.046], // Acıbadem
      [41.0215, 29.041], // Bağlarbaşı
    ],
  },
];

/**
 * XV–XVII. bölümler (Faz 13, K-74). Galata Köprüsü'nün ilk hâli sudan yükselir, Tünel'in hattı Karaköy'den
 * Beyoğlu'na; 1919 işgal bölgeleri (şematik); Boğaz'ın iki köprüsü bugünkü şehrin içinde (OSM bina izleri, GEM-15
 * yükseklikleri). Köprülerin, garların ölçüleri ve kaynakları haller.ts'te.
 */
const MODERN_RECETE: Record<string, BelgeselRecete> = {
  // Bölüm başlığı 1840'ta (köprü yok); ilk perdeye geçerken şehir 1852'ye akar, 1845 köprüsü yükselir
  'bolum-modern': z(1840, { view: 'galata', bearing: 200, elevation: 44 }),
  // Köprü (ekseni 29°) yandan: kamera doğu-güneydoğuda, Haliç'in ağzından içeri bakar; Galata sağda, Eminönü solda
  'galata-koprusu': z(1852, { view: 'galata', bearing: 125, elevation: 30, yapilar: ['galatakoprusu', 'galatakulesi', 'yenicami'] }),
  // Tünel batıdan: Karaköy'den Beyoğlu'na tırmanan yamaç yandan görünür (hat yeraltında; çizgi güzergâhı gösterir)
  tunel: z(1875, { view: 'galata', bearing: 255, elevation: 28, cizgiler: ['tunel'], draw: ['tunel'], marks: ['karakoy', 'beyoglu'], yapilar: ['galatakulesi'] }),
  'bolum-isgal': z(1918, { view: 'sehir', bearing: 190, elevation: 48 }),
  bolgeler: z(1919, { view: 'sehir', bearing: 190, elevation: 42, bolgeler: ISGAL_BOLGELERI, marks: ['stambul', 'pera', 'asya'] }),
  // 2B'de bütün Boğaz (Yavuz Sultan Selim dahil); maket Boğaziçi ile Fatih Sultan Mehmet arasını gösterir. FSM'nin
  // yanında Dareios'un gemi köprüsünün geleneksel yeri (III. bölümün çizgisi)
  kopruler: z(2016, {
    yilYazi: '1973 – 2016',
    view: 'ikikopru',
    bearing: 200,
    elevation: 30,
    cizgiler: ['gemikoprusu'],
    marks: ['bogazici', 'fsm'],
    kutuIci: 'Yavuz Sultan Selim Köprüsü maketin dışında, kuzeyde',
  }),
};

export const BELGESEL_RECETE: Record<string, BelgeselRecete> = {
  ...ZAMAN_RECETE,
  ...OSMANLI_RECETE,
  ...MODERN_RECETE,
  // Bölüm başlığı: şehrin bütünü, kuzey yukarıda (2B haritadan geçiş); başlık ortada durduğu için ad etiketi yok
  'bolum-fetih': { sahne: '1453', view: 'halic', bearing: 186, elevation: 52 },
  zincir: {
    sahne: '1453',
    view: 'halic',
    bearing: 212,
    elevation: 34,
    cizgiler: ['zincir'],
    draw: ['zincir'],
    etiketler: ['zincir', 'galatakulesi', 'ayasofya'],
  },
  'gemiler-harita': {
    sahne: '1453',
    view: 'gemiler',
    bearing: 168,
    elevation: 30,
    cizgiler: ['zincir', 'gemiler'],
    draw: ['gemiler'],
    // donanmanın adı Diplokionion işaretiyle üst üste düşer; yolun iki ucu ve sırt yeter
    etiketler: ['galatakulesi'],
    marks: ['dolmabahce', 'taksim', 'kasimpasa'],
  },
  // 22 Mayıs akşamı (Faz 10): kamera batı-kuzeybatıda, alçakta; doğu-güneydoğuda Asya yakasının üzerinden tutulmuş Ay
  // doğuyor (yönü ve gölgesi hesap)
  tutulma: {
    sahne: '1453',
    view: 'yarimada',
    bearing: 300,
    elevation: 8,
    etiketler: ['ayasofya'],
    gok: 'tutulma-1453',
  },
  // 29 Mayıs şafağı (Faz 10): Güneş doğmadan 25 dk önce; kamera alçaldı, ufukta kuzeydoğu ağarıyor
  'son-saldiri': {
    sahne: '1453',
    view: 'yarimada',
    bearing: 258,
    elevation: 16,
    cizgiler: ['lykos'],
    etiketler: ['otag', 'karasurlari', 'ayasofya'],
    marks: ['topkapikapisi'],
    gok: 'safak-1453',
  },
};

export function receteOf(id: string | undefined): BelgeselRecete | null {
  return id ? (BELGESEL_RECETE[id] ?? null) : null;
}

/** Etkin ana en yakın reçetenin anı (eşitlikte öndeki: okur ileri gidiyor). */
export function yakinRecete(ids: readonly string[], active: number): string | null {
  let best: string | null = null;
  let bd = Infinity;
  for (let i = 0; i < ids.length; i++) {
    if (!BELGESEL_RECETE[ids[i]]) continue;
    const d = Math.abs(i - active) - (i >= active ? 0.5 : 0);
    if (d < bd) {
      bd = d;
      best = ids[i];
    }
  }
  return best;
}

/**
 * Takılacak sahne: etkin ana en yakın reçetenin sahnesi. Sahne değişince maket bırakılıp yenisi kurulur (X → XI
 * sınırında zaman şehri → 1453).
 */
export function yakinSahne(ids: readonly string[], active: number): string | null {
  const id = yakinRecete(ids, active);
  return id ? BELGESEL_RECETE[id].sahne : null;
}

/** Yakında (±`r` an) başka sahnenin reçetesi varsa o sahne: verisi önceden yüklenir, geçişte bekleme kısalır. */
export function sonrakiSahne(ids: readonly string[], active: number, simdiki: string | null, r = 3): string | null {
  for (let d = 1; d <= r; d++)
    for (const i of [active + d, active - d]) {
      const x = BELGESEL_RECETE[ids[i]];
      if (x && x.sahne !== simdiki) return x.sahne;
    }
  return null;
}

/** Künyedeki yıl: “MÖ 513”, “1204”; reçetede yazı varsa o. */
export function yilKunye(r: Pick<BelgeselRecete, 'yil' | 'yilYazi'>, yil = r.yil ?? 1453): string {
  if (r.yilYazi) return r.yilYazi;
  const y = Math.round(yil);
  return y < 0 ? `MÖ ${-y}` : String(y);
}

/** Görünümün kendisi (kamera reçetesi için). */
export function gorunumOf(r: BelgeselRecete) {
  return VIEWS[r.view];
}

/** İşaretin yeri ve adı. */
export function markOf(id: MarkId): { ll: LatLon; label: string; sub?: string } {
  const m = MARKS[id];
  return { ll: m.ll, label: m.label, sub: 'sub' in m ? m.sub : undefined };
}

// --- 2B haritanın çizgileri (geo.json, Web Mercator z14 dünya birimi) → enlem/boylam ---

const N = 2 ** WORLD.z * 256;

export function unproject(x: number, y: number): LatLon {
  const lon = ((x + WORLD.x0) / N) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + WORLD.y0)) / N))) * 180) / Math.PI;
  return [lat, lon];
}

/** SVG yolu (yalnız M ve L, `geo.json` biçimi) → enlem/boylam çoklu çizgileri. */
export function yolToLatLon(d: string): LatLon[][] {
  const out: LatLon[][] = [];
  let cur: LatLon[] | null = null;
  const re = /([ML])?\s*(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g;
  for (let m = re.exec(d); m; m = re.exec(d)) {
    if (m[1] === 'M' || !cur) {
      cur = [];
      out.push(cur);
    }
    cur.push(unproject(Number(m[2]), Number(m[3])));
  }
  return out.filter((l) => l.length > 1);
}

/** `geo.json` katmanı: tek yol (`d`) ya da etiketli yollar (`items`, ordular). */
export type GeoKatman = { d?: string; items?: readonly { label: string; d: string }[] };

type Kutu = { lat0: number; lat1: number; lon0: number; lon1: number };

/**
 * Çizgileri maketin kutusuna kırp (Liang–Barsky): kutudan çıkan parça kenarda biter, yeniden giren yeni parça
 * başlar. Kutunun dışında arazi yok; şerit oraya serilemez.
 */
export function kutuyaKirp(lines: readonly LatLon[][], box: Kutu = BOX): LatLon[][] {
  const out: LatLon[][] = [];
  const ic = (p: LatLon) => p[0] >= box.lat0 && p[0] <= box.lat1 && p[1] >= box.lon0 && p[1] <= box.lon1;
  for (const line of lines) {
    let cur: LatLon[] | null = null;
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      const d = [b[0] - a[0], b[1] - a[1]];
      let t0 = 0;
      let t1 = 1;
      const kenar = (p: number, q: number) => {
        if (p === 0) return q >= 0;
        const r = q / p;
        if (p < 0) {
          if (r > t1) return false;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return false;
          if (r < t1) t1 = r;
        }
        return true;
      };
      const ok =
        kenar(-d[0], a[0] - box.lat0) && kenar(d[0], box.lat1 - a[0]) && kenar(-d[1], a[1] - box.lon0) && kenar(d[1], box.lon1 - a[1]);
      if (!ok) {
        cur = null;
        continue;
      }
      const p0: LatLon = [a[0] + d[0] * t0, a[1] + d[1] * t0];
      const p1: LatLon = [a[0] + d[0] * t1, a[1] + d[1] * t1];
      if (!cur || t0 > 0) {
        cur = [p0];
        out.push(cur);
      }
      cur.push(p1);
      if (t1 < 1 || !ic(b)) cur = null;
    }
  }
  return out.filter((l) => l.length > 1);
}

/** Katmanın kutudaki çizgileri; etiketli yollarda her yolun kutudaki son noktası (ordunun ulaştığı yer). */
export function katmanCizgileri(k: GeoKatman): { lines: LatLon[][]; uclar: { label: string; ll: LatLon }[] } {
  if (k.d) return { lines: kutuyaKirp(yolToLatLon(k.d)), uclar: [] };
  const lines: LatLon[][] = [];
  const uclar: { label: string; ll: LatLon }[] = [];
  for (const it of k.items ?? []) {
    const l = kutuyaKirp(yolToLatLon(it.d));
    if (!l.length) continue;
    lines.push(...l);
    const son = l[l.length - 1];
    uclar.push({ label: it.label, ll: son[son.length - 1] });
  }
  return { lines, uclar };
}
