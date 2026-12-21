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
};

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
  // III. Pers köprüsü: Boğaz'ın dar yerinde gemi köprüsü (yeri hesap, biçimi şematik)
  'gemi-koprusu': z(-513, { view: 'dar', bearing: 195, elevation: 28, cizgiler: ['gemikoprusu'], draw: ['gemikoprusu'] }),
  mandrokles: z(-513, { view: 'dar', bearing: 235, elevation: 20, cizgiler: ['gemikoprusu'], marks: ['rumelihisari', 'anadoluhisari'] }),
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
  // X. Galata ve iki hisar; boşalan şehir
  'bolum-galata': z(1348, { view: 'halic', bearing: 195, elevation: 44 }),
  ceneviz: z(1348, { view: 'halic', bearing: 195, elevation: 30, marks: ['galatakulesi'] }),
  hisarlar: z(1452, { view: 'dar', bearing: 200, elevation: 24, marks: ['anadoluhisari', 'rumelihisari'] }),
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

export const BELGESEL_RECETE: Record<string, BelgeselRecete> = {
  ...ZAMAN_RECETE,
  ...OSMANLI_RECETE,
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
