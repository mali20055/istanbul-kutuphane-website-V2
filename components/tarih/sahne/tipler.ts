// Canlı sahnelerin veri tipleri. Dosyayı scripts/sahneler/paketle.mjs yazar (public/tarih/sahne/<id>/sahne.json).
export type V3 = [number, number, number];
export type Duzey = 'belgeli' | 'tahmin' | 'temsili';
export const DUZEY_ADI: Record<Duzey, string> = { belgeli: 'Belgeli', tahmin: 'Kaynağa dayalı tahmin', temsili: 'Temsilî' };
export interface Kaynak {
  ad: string;
  url?: string;
}
export interface BilgiNoktasi {
  yer: V3;
  baslik: string;
  metin: string;
  duzey: Duzey;
  kaynak: Kaynak[];
  /** Kaç metreden görünür (varsayılan 14). */
  menzil?: number;
}
/** Kamera yolu: p göz, b bakılan nokta, a dikey görüş açısı (derece). */
export interface Durak {
  p: V3;
  b: V3;
  a?: number;
}
export interface Cekim {
  /** İlk durak yukarıdan geliş, ikincisi varış; sonrakiler ağır gezinti. */
  yol: Durak[];
  /** Geliş süresi (sn). */
  gelis?: number;
  /** Varıştan sonraki gezintinin bir geçişi (sn). */
  sure?: number;
  /** Dar (dikey) ekranda kullanılacak duraklar. */
  dar?: Durak[];
  /**
   * Kurgu: ana çekim `ana` saniye sürer (gelişten sonra), ardından bu planlara kesilir, sonra ana çekime dönülür. Anlatıcı
   * konuşurken arkada tek bir görüntü durmasın diye: yüzler, eller, yakın ayrıntı. Hareket azaltmada yalnız ana çekim oynar.
   */
  planlar?: Plan[];
  ana?: number;
  /** Bu çekim olayın hangi saniyesinden başlasın. */
  olay?: number;
  /** Bu çekimin pozlaması (yoksa gök.pozlama) */
  poz?: number;
}
/** Kesmeyle girilen kısa plan: kamera ilk duraktan sonuncuya değişmeyen hızla süzülür. */
export interface Plan {
  sn: number;
  yol: Durak[];
  dar?: Durak[];
  /** Mercek açıklığı (m, ör. 0.08): bakılan nokta net, arkası yumuşak. Yoksa her yer net. */
  acik?: number;
  /** Kamera bununla birlikte gider; `p` ve `b` onun yerine göredir (x sağı, z önü). Adları sahnenin özel betiği verir. */
  izle?: string;
}
export type Yap = 'dur' | 'is' | 'yuru' | 'kos' | 'alkis' | 'cek' | 'vur' | 'kurek' | 'nisan' | 'dua' | 'dovus' | 'dus' | 'egil' | 'tut';
export interface Rig {
  tur: 'insan' | 'dort' | 'kus';
  H: number;
  o: V3;
  yon?: number;
  otur?: number;
  yat?: number;
  dur?: number;
  uyu?: number;
  otla?: number;
  yuk?: number;
  agir?: number;
  vur?: number;
  asa?: number;
  etek: number;
  karin: number;
  sirt?: number;
  on?: number;
  kalca: V3;
  bel: V3;
  bas: V3;
  kuyruk: V3;
  ayak: V3[];
  diz: V3[];
  kol: (0 | { omuz: V3; dirsek: V3; el: V3; govde: number; ayrim: [number, number]; ust: number })[];
}
export interface Grup {
  ad: string;
  kim: string[];
  n?: number;
  yol?: V3[];
  /** x, z, yön (derece), y */
  yerler?: [number, number, number, number][];
  alan?: [number, number, number, number];
  yap?: Yap;
  /** Yol ve alan için m/sn; verilmezse figürün doğal yürüyüşü. */
  hiz?: number;
  /** Yolun iki yanına yayılma (m). */
  yay?: number;
  /** Yolda sıra düzeni: kişi/sıra. */
  sira?: number;
  aralik?: number;
  /** Yolda ilk sıranın yeri (m). */
  bas?: number;
  dongu?: 'sar' | 'gitgel' | 'dur';
  olcek?: number;
  renk?: string;
  aksesuar?: string[];
  /** Aksesuarı taşıyanların oranı 0..1 */
  oran?: number;
  /** Olaylarda kullanılacak ek hareketler (önceden hazırlanır). */
  klipler?: Yap[];
  gizle?: boolean;
  bilgi?: number;
  tohum?: number;
}
/** Sahnenin canlı havası. Yerler [x, y, z]; `yer` ya da `yerler`. */
export interface HavaTanim {
  tur: 'duman' | 'ates' | 'isin' | 'toz' | 'bayrak' | 'kus' | 'ok' | 'yagmur' | 'halka';
  ad?: string;
  yer?: V3;
  yerler?: V3[];
  n?: number;
  hiz?: number;
  omur?: number;
  /** duman: başta/sonda yarıçap; ışın ve bayrak: en, boy */
  boyut?: [number, number];
  boy?: number;
  r?: number;
  renk?: string;
  renkler?: string[];
  desen?: 'duz' | 'hac' | 'ay' | 'serit' | 'kartal';
  yogun?: number;
  parlak?: number;
  /** dumanın dibindeki kor parıltısı 0..1 */
  koz?: number;
  ruzgar?: V3;
  /** duman: kaynaktan fışkırma hızı (m/sn; buhar musluğu): sütun önce bu yöne atılır */
  atil?: V3;
  /** duman: 'kart' her düzeyde parçacık kartı (gezen, kıvrılan izler), 'hacim' sütun (varsayılan; hafif düzeyde yine kart) */
  cizim?: 'kart' | 'hacim';
  /** duman kartı: yere oturan toz; tabanı yere girmeden incelir */
  yerde?: boolean;
  yon?: V3;
  uzun?: number;
  aci?: number;
  kutu?: number[];
  nereden?: number[];
  nereye?: number[];
  kavis?: number;
  ara?: number;
  kure?: boolean;
  kar?: boolean;
  gizle?: boolean;
}
export type SabitKol = 'ustte' | 'gazete' | 'dizgin' | 'kaldir' | 'gures' | 'nakkare';
export interface AksesuarTanim {
  k?: string;
  sekil?: string;
  kemik: 'elSag' | 'elSol' | 'bas' | 'govde' | 'sirt';
  yer?: V3;
  don?: V3;
  olcek?: number;
  renk?: string;
  /** Elde durmayan eşyayı tutan kollar, [sağ, sol]: baş üstündeki kalkan, açık gazete, dizgin */
  kollar?: [SabitKol | null, SabitKol | null];
}
export interface Ornekler {
  k: string;
  m: string;
  /** x, y, z, r, sx, sy, sz, egX, egZ */
  y: number[][];
}
export interface HareketliTanim {
  ad: string;
  k: string;
  x: number;
  y: number;
  z: number;
  r: number;
  s: number;
  min: V3;
  max: V3;
  gizle?: boolean;
  /** Suda yüzer: dalgayla iner kalkar, yalpalar (değer: yalpa çarpanı). */
  yuz?: number;
  /** Yol boyunca gider. */
  yol?: V3[];
  hiz?: number;
  dongu?: 'sar' | 'gitgel' | 'dur';
  /** Yoldaki başlangıç (m). */
  bas?: number;
  /** Kürekler: gövdeden taşan ağ çekilir. en: gövde yarı genişliği (m), sn: bir çekiş, aci: süpürme. */
  kurek?: { en: number; sn?: number; aci?: number; kalk?: number };
  s3?: V3;
  eg?: [number, number];
}
/** Gökteki bulutlar. Verilmeyen alanlar gök görüntüsünün havasından gelir. */
export interface BulutTanim {
  /** foto: gök görüntüsündeki bulutlar rüzgârla gider (varsayılan); hacim: aşağıdaki ayarlarla hesaplanan bulutlar */
  tur?: 'foto' | 'hacim';
  /** Örtü 0..1 (hacimde 0: yalnız tüy bulutlar; fotoğrafta yalnız yerdeki gölge) */
  ortu?: number;
  /** Taban yüksekliği ve kalınlık (km) */
  taban?: number;
  kalin?: number;
  /** Kümelerin aralığı (km) */
  olcek?: number;
  /** Tüy bulut (sirüs) payı 0..1 */
  ince?: number;
  /** Rüzgâr: hız (m/sn) ve gittiği yön (kuzeyden saat yönüne, derece) */
  hiz?: number;
  yon?: number;
  /** Yerde gezen gölgenin payı 0..1 */
  golge?: number;
}
export interface YerAyar {
  /** Ot yoğunluğu 0..1,5; boyu (1 = 15 cm çimen, 45 cm yabani ot); kuru otun payı 0..1; kır çiçeği 0..1 */
  ot?: number;
  boy?: number;
  kuru?: number;
  cicek?: number;
  /** Saçılan çakıl ve kaya yoğunluğu (1 = katmanın kendi sıklığı) */
  tas?: number;
  /** Su birikintisi 0..1; her yüzeyin ıslaklığı 0..1 */
  golcuk?: number;
  islak?: number;
  /** Ayakla aşınan yollar 0..1 */
  patika?: number;
  /** Koşu pisti: spinanın iki ucu (x, z, x, z); teker ve nal izleri çevresini dolanır */
  pist?: [number, number, number, number];
  /** Zemin katmanının yerine geçecek doku (ör. { moloz: 'taslik-ot' }) */
  kat?: Record<string, string>;
}
export interface SahneVeri {
  id: string;
  ad: string;
  tarih: string;
  odak: [number, number];
  yaricap: number;
  gok: {
    hdr: string;
    don: number;
    siddet: number;
    pozlama: number;
    ic: boolean;
    yansima: number | null;
    titresim: number;
    sis: { renk: string; uzak: number; gunes?: string; alt?: number; tavan?: number } | null;
    /** Canlı bulutlar; verilmezse gök görüntüsünün havası (bulut.ts). false: gök olduğu gibi kalır. */
    bulut?: BulutTanim | false;
  };
  gunes: { yon: V3; guc: number; renk: string };
  isik: { olcek: number; ortam: number; alan: [number, number, number, number] };
  deniz: {
    y?: number;
    renk?: string;
    sig?: string;
    /** Sertlik: 0,012 sarnıç · 0,03 durgun koy · 0,1 Haliç · 0,24 poyrazda Boğaz */
    dalga?: number;
    /** Dalganın gittiği yön (derece; 0 = +x, 90 = +z) */
    yon?: number;
    yansima?: boolean;
    kopuk?: number;
    boyut?: number;
    berrak?: number;
    /** Suyun optiği; verilirse renk, sig ve berrak yerine geçer */
    tur?: 'bogaz' | 'halic' | 'liman' | 'koy' | 'sarnic';
    /** Elle: kanal başına sönüm (1/m) ve derin suyun rengi */
    sonum?: [number, number, number];
    derinRenk?: string;
    /** Arazi yoksa dibin yüksekliği (m); verilmezse dip görünmez */
    taban?: number;
    /** Dipteki ışık ağı, suyun üstüne yansıyan ışık (0..2), ağın boyu ve yansıyanın erişimi (m) */
    kostik?: number;
    kostikUst?: number;
    kostikBoy?: number;
    kostikYuk?: number;
    /** Düşen damlaların halkaları 0..1 */
    damla?: number;
    /** Gemi izinin gücü (varsayılan 1) */
    iz?: number;
    /** Yapıya pişmiş, kımıldamayan gövdeler: su çizgisi köpüğü; `hiz` (m/sn) verilirse baş dalgası ve iz; kurek: [palanın eksene uzaklığı (m), çekiş süresi (sn)]. r: baş yönü (derece, 0 = +z) */
    govde?: { x: number; z: number; r: number; boy: number; en: number; hiz?: number; kurek?: [number, number] }[];
    /** Yansımanın payı: 1 gerçek değer; loş kapalı suda 2 dolayı aksi okunur kılar */
    ayna?: number;
    /** Kapalı suda sütun ızgarası [x0, z0, x aralığı, z aralığı, yarıçap]: aynasız (hafif) suda sütunların aksi bundan hesaplanır */
    sutun?: [number, number, number, number, number];
  } | null;
  zemin: { x: number[]; z: number[]; kat: string[]; olcek: number[]; alt: number; ust: number; uv: [number, number, number, number] } | null;
  sabit: boolean;
  modul: { ad: string; m: number[][]; adlar: (string | null)[] }[];
  esya: Ornekler[];
  agac: Ornekler[];
  /** Bitki ayarı: rüzgâr gücü (1 esinti, 2.5 fırtına), yaprağın ışık geçirmesi (1), uzak yamaçlara eklenen çalı ve fidan (1; 0: yok). */
  bitki?: { ruzgar?: number; gecirgen?: number; ortu?: number };
  hareketli: HareketliTanim[];
  cim: number | null;
  /**
   * Yıpranma (yuzey.ts). guc: bütün sahne 0..1 (yoksa yapıların yaşından). ad: malzeme adına göre çarpan ya da { guc, sinif }.
   * Sınıflar: tas, mermer, tugla, ahsap, siva, maden, bez, cephe, genel, haric.
   */
  yipranma?: { guc?: number; ad?: Record<string, number | { guc?: number; sinif?: import('./yuzey').YuzeySinif }> };
  /** Yer ve bitki örtüsü (zemin.ts, cim.ts, kaya.ts); yazılmayanlar sahnenin mevsiminden gelir. */
  yer?: YerAyar;
  kisi: string[];
  aksesuar: Record<string, AksesuarTanim>;
  kalabalik: Grup[];
  yuru: { x0: number; z0: number; adim: number; en: number; boy: number; taban: number } | null;
  gez: {
    /** x, z, bakış (derece; 0 = +z, 90 = +x), göz altı yüksekliği, başın eğimi (derece) */
    baslangic: (number | null)[];
    /** Aynı sahneyi kullanan anların kendi başlangıçları: her düğme anlatılan yere götürür (K-88). */
    baslangiclar?: Record<string, (number | null)[]>;
    /** Sahnenin ızgarası dışında, yalnız o anda yürünen açık arazi: zeminden çıkarılır; `kapali`: x, z, yarıçap. */
    alanlar?: Record<string, { alan: [number, number, number, number]; kapali?: [number, number, number][] }>;
    alan: [number, number, number, number];
    goz?: number;
    hiz?: number;
  } | null;
  cekim: Record<string, Cekim>;
  bilgi: BilgiNoktasi[];
  ses: Record<string, number>;
  belge: { ozet: string; duzey: Duzey; kaynaklar: Kaynak[]; temsili: string[] };
  ozel: string | null;
  hava: HavaTanim[];
  atif: { eser: string; kisi: string; kaynak: string; lisans: string }[];
}
