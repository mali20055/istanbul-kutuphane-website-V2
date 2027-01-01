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
  /** Bu çekim olayın hangi saniyesinden başlasın. */
  olay?: number;
  /** Bu çekimin pozlaması (yoksa gök.pozlama) */
  poz?: number;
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
export interface AksesuarTanim {
  k?: string;
  sekil?: string;
  kemik: 'elSag' | 'elSol' | 'bas' | 'govde' | 'sirt';
  yer?: V3;
  don?: V3;
  olcek?: number;
  renk?: string;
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
  };
  gunes: { yon: V3; guc: number; renk: string };
  isik: { olcek: number; ortam: number; alan: [number, number, number, number] };
  deniz: { y?: number; renk?: string; sig?: string; dalga?: number; yon?: number; yansima?: boolean; kopuk?: number; boyut?: number; berrak?: number } | null;
  zemin: { x: number[]; z: number[]; kat: string[]; olcek: number[]; alt: number; ust: number; uv: [number, number, number, number] } | null;
  sabit: boolean;
  modul: { ad: string; m: number[][]; adlar: (string | null)[] }[];
  esya: Ornekler[];
  agac: Ornekler[];
  hareketli: HareketliTanim[];
  cim: number | null;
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
