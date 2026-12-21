// Gök ve ışık (Faz 10, K-71): bir anın hesaplanmış göğünden (gok.ts) maketin ışık ayarı. Saf: sayı alır, sayı verir;
// motor bu ayarı kubbeye, sise, yarıküre ışığına ve güneş ışığına yazar.
//
// Kanıt kuralı: Güneş'in ve Ay'ın yeri, Ay'ın evresi ve tutulmanın gölgesi hesaptır (gok.ts, astronomy-engine ile
// denetli). Göğün rengi, ışığın gücü ve yıldızlar temsilîdir: gökyüzü saçılması hesaplanmaz, Güneş yüksekliğine göre
// elle seçilmiş durak renkleri arasında geçilir. Güneş ve Ay ekranda gerçeğin iki katı büyüklükte çizilir (yoksa
// maket ölçeğinde nokta kadar kalır); gölgeleri bozulmasın diye ışığın yönü en az 5° yüksekliğe sabitlenir.
import { GOZLEMCI, gokAni, gokYonu, gunesGecisi, saatYaz, takvimOf, yereldenJd, type GokAni } from './gok';
import { GOK_KAYITLARI } from './gokKayit';

type Renk = number;
type V3 = [number, number, number];

/** Güneş yüksekliğine göre durak: gök, sis, yarıküre ışığı, güneş ışığı, gece (pencere) ve yıldız. */
type Durak = {
  h: number;
  zenit: Renk;
  ufuk: Renk;
  zemin: Renk;
  hemiUst: Renk;
  hemiAlt: Renk;
  hemiGuc: number;
  gunes: Renk;
  gunesGuc: number;
  gece: number;
  yildiz: number;
};

// Renkler sRGB. Gündüz durağı maket odasının bugünkü ışığına yakın (hemi 0xf4ecff/0x5a4530 1,35; güneş 0xffe2b8 2,6).
// Gecenin yarıküre ışığı temsilî ve gerçekten aydınlık (Faz 15 ek): maket gece de seçilsin, pencereler yine yansın.
// Akşamdan geceye güç yavaşça artar; 0,5°'lik adımda sıçrama yok (test).
const DURAKLAR: readonly Durak[] = [
  { h: -90, zenit: 0x04070e, ufuk: 0x0a0f1d, zemin: 0x05070c, hemiUst: 0x3a4c7c, hemiAlt: 0x0c0c14, hemiGuc: 2.6, gunes: 0xff6a30, gunesGuc: 0, gece: 1, yildiz: 1 },
  { h: -18, zenit: 0x05080f, ufuk: 0x0c1220, zemin: 0x06080d, hemiUst: 0x3c4e80, hemiAlt: 0x0c0c14, hemiGuc: 2.6, gunes: 0xff6a30, gunesGuc: 0, gece: 1, yildiz: 1 },
  { h: -12, zenit: 0x081028, ufuk: 0x1a2240, zemin: 0x0a0d16, hemiUst: 0x46588a, hemiAlt: 0x0e0e16, hemiGuc: 2.0, gunes: 0xff6a30, gunesGuc: 0, gece: 1, yildiz: 0.7 },
  { h: -6, zenit: 0x14234e, ufuk: 0x4c3d5a, zemin: 0x14121c, hemiUst: 0x646c9a, hemiAlt: 0x18141c, hemiGuc: 1.3, gunes: 0xff6a30, gunesGuc: 0, gece: 0.85, yildiz: 0.12 },
  { h: -3, zenit: 0x22386a, ufuk: 0x9c5c4c, zemin: 0x241a1e, hemiUst: 0x8a84a0, hemiAlt: 0x221a1a, hemiGuc: 1.1, gunes: 0xff6a30, gunesGuc: 0.3, gece: 0.55, yildiz: 0 },
  { h: 0, zenit: 0x2d4a80, ufuk: 0xd8804e, zemin: 0x3a2a26, hemiUst: 0xa8929c, hemiAlt: 0x2e2220, hemiGuc: 1.0, gunes: 0xff8442, gunesGuc: 1.1, gece: 0.3, yildiz: 0 },
  { h: 4, zenit: 0x3b5e98, ufuk: 0xf0a66a, zemin: 0x5a4434, hemiUst: 0xc8b6b2, hemiAlt: 0x40302a, hemiGuc: 1.06, gunes: 0xff9e5a, gunesGuc: 1.8, gece: 0.08, yildiz: 0 },
  { h: 10, zenit: 0x4672ae, ufuk: 0xe8c49a, zemin: 0x6a5848, hemiUst: 0xe0d8e4, hemiAlt: 0x52402e, hemiGuc: 1.2, gunes: 0xffc890, gunesGuc: 2.3, gece: 0, yildiz: 0 },
  { h: 25, zenit: 0x5283c0, ufuk: 0xd2d8dc, zemin: 0x7a7068, hemiUst: 0xf0ecfc, hemiAlt: 0x5a4530, hemiGuc: 1.32, gunes: 0xffe2b8, gunesGuc: 2.6, gece: 0, yildiz: 0 },
  { h: 90, zenit: 0x4f80c2, ufuk: 0xc8d6e2, zemin: 0x7a7870, hemiUst: 0xf4f0ff, hemiAlt: 0x5a4530, hemiGuc: 1.4, gunes: 0xfff0dc, gunesGuc: 2.8, gece: 0, yildiz: 0 },
];

const AY_ISIGI: Renk = 0xa8bce8;

function karis(a: Renk, b: Renk, t: number): Renk {
  const ch = (s: number) => {
    const x = (a >> s) & 255;
    const y = (b >> s) & 255;
    return Math.round(x + (y - x) * t) << s;
  };
  return ch(16) | ch(8) | ch(0);
}

const yumusak = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Durakların arasında, Güneş yüksekliğine göre. */
function durakAt(h: number): Durak {
  const i = Math.max(1, DURAKLAR.findIndex((d) => d.h >= h));
  const a = DURAKLAR[i - 1];
  const b = DURAKLAR[i] ?? DURAKLAR[DURAKLAR.length - 1];
  const t = b.h === a.h ? 0 : Math.min(1, Math.max(0, (h - a.h) / (b.h - a.h)));
  const s = (x: number, y: number) => x + (y - x) * t;
  return {
    h,
    zenit: karis(a.zenit, b.zenit, t),
    ufuk: karis(a.ufuk, b.ufuk, t),
    zemin: karis(a.zemin, b.zemin, t),
    hemiUst: karis(a.hemiUst, b.hemiUst, t),
    hemiAlt: karis(a.hemiAlt, b.hemiAlt, t),
    hemiGuc: s(a.hemiGuc, b.hemiGuc),
    gunes: karis(a.gunes, b.gunes, t),
    gunesGuc: s(a.gunesGuc, b.gunesGuc),
    gece: s(a.gece, b.gece),
    yildiz: s(a.yildiz, b.yildiz),
  };
}

export type GokAyari = {
  /** Kubbe renkleri: tepe, ufuk ve ufkun altı (maketin ötesi); sis ufuk rengindedir. */
  zenit: Renk;
  ufuk: Renk;
  zemin: Renk;
  sis: Renk;
  hemi: { ust: Renk; alt: Renk; guc: number };
  /** Yönlü ışık: gündüz Güneş, gece (Ay ufkun üstündeyse) Ay. `yon` ışığın geldiği yön (en az 5° yüksek). */
  isik: { kaynak: 'gunes' | 'ay' | 'yok'; yon: V3; renk: Renk; guc: number };
  /** Kubbede Güneş: gerçek yönü, disk parlaklığı (ufkun altında 0) ve hâle rengi. */
  gunes: { yon: V3; disk: number; hale: number; renk: Renk };
  /**
   * Kubbede Ay: gerçek (yüzeyden) yönü, parlaklığı (0–1; gündüz soluk), gölgenin Ay'daki yeri (Ay yarıçapı biriminde,
   * dünya ekseninde teğet vektör) ve tam/yarı gölge yarıçapı (Ay yarıçapı biriminde).
   */
  ay: { yon: V3; parlak: number; golge: V3; umbra: number; yari: number; ortulme: number };
  /** Pencere ışıkları (0 gündüz, 1 gece) ve yıldızlar. */
  gece: number;
  yildiz: number;
};

const v = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const nokta = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const fark = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const boy = (a: V3) => Math.hypot(a[0], a[1], a[2]);

/** Işığın yönü: gölgeler ufka yatıp bozulmasın diye en az 5° yükseklikte. */
function isikYonu(alt: number, az: number): V3 {
  return gokYonu(Math.max(5, alt), az);
}

/** Anın göğünden maketin ışığı. */
export function gokAyari(a: GokAni): GokAyari {
  const d = durakAt(a.gunes.alt);
  const gunesYon = gokYonu(a.gunes.alt, a.gunes.az);
  const ayYon = gokYonu(a.ay.alt, a.ay.az);
  const g = a.golge;
  // gölgenin Ay'daki yeri: Güneş'in tam karşısı (yerin merkezinden) ile Ay'ın merkezi (yerin merkezinden) arasındaki
  // teğet fark; büyüklüğü hesaplanan açı (golge.ayrilik), yönü ufuk ekseninde
  const anti = v(gunesYon, -1);
  const ayGeo = gokYonu(a.ay.geoAlt, a.ay.az);
  const teget = fark(anti, v(ayGeo, nokta(anti, ayGeo)));
  const tb = boy(teget);
  const golge: V3 = tb > 1e-9 ? v(teget, g.ayrilik / g.ayR / tb) : [0, 0, 0];
  // Ay'ın parlaklığı: gece tam, gündüz soluk (gök aydınlık); ufukta biraz kararır
  const gunduz = yumusak(-6, 6, a.gunes.alt);
  const ayParlak = (0.95 - 0.6 * gunduz) * yumusak(-1.5, 3, a.ay.alt + 1.5);
  // yönlü ışık
  let isik: GokAyari['isik'];
  if (a.gunes.alt > -3) {
    isik = { kaynak: 'gunes', yon: isikYonu(a.gunes.alt, a.gunes.az), renk: d.gunes, guc: d.gunesGuc };
  } else if (a.ay.alt > 0) {
    const guc = 0.7 * a.ay.aydinlik ** 1.5 * yumusak(0, 10, a.ay.alt) * (1 - 0.9 * g.ortulme);
    isik = { kaynak: 'ay', yon: isikYonu(a.ay.alt, a.ay.az), renk: AY_ISIGI, guc };
  } else {
    isik = { kaynak: 'yok', yon: isikYonu(30, a.gunes.az), renk: AY_ISIGI, guc: 0 };
  }
  // Ay ışığı gece yarıküreyi de biraz açar
  const ayKatki = isik.kaynak === 'ay' ? isik.guc * 0.25 : 0;
  return {
    zenit: d.zenit,
    ufuk: d.ufuk,
    zemin: d.zemin,
    // sis ufuk ile zemin arası: uzak arazi göğe karışır ama pus gibi parlamaz
    sis: karis(d.ufuk, d.zemin, 0.5),
    hemi: { ust: d.hemiUst, alt: d.hemiAlt, guc: d.hemiGuc + ayKatki },
    isik,
    gunes: { yon: gunesYon, disk: yumusak(-1.2, 0.6, a.gunes.alt), hale: yumusak(-18, -6, a.gunes.alt) * (0.3 + 0.7 * (1 - yumusak(3, 35, a.gunes.alt))), renk: d.gunes },
    ay: { yon: ayYon, parlak: ayParlak, golge, umbra: g.umbra / g.ayR, yari: g.yari / g.ayR, ortulme: g.ortulme },
    gece: d.gece,
    yildiz: d.yildiz * (1 - 0.5 * a.ay.aydinlik * yumusak(0, 20, a.ay.alt)),
  };
}

// ------------------------------------------------------------ gün içi anlar (Gez ve zaman sayfası)

export type GokKip = 'maket' | 'safak' | 'ogle' | 'aksam' | 'gece';

export const GOK_KIPLERI: readonly { id: GokKip; ad: string }[] = [
  { id: 'maket', ad: 'Maket' },
  { id: 'safak', ad: 'Şafak' },
  { id: 'ogle', ad: 'Öğle' },
  { id: 'aksam', ad: 'Akşam' },
  { id: 'gece', ad: 'Gece' },
];

/** Göğün hesaplandığı gün: her yılın 1 Haziran'ı (1582'den önce Jülyen takvimiyle). */
export const GOK_GUNU = { ay: 6, gun: 1 } as const;

/**
 * Kipin yerel ortalama güneş saati: şafak doğuştan 25 dk önce, öğle 12.00, akşam batıştan 20 dk önce, gece batıştan
 * 2 saat 15 dk sonra. Doğuş ve batış o günün hesabıdır.
 */
export function kipSaati(yil: number, kip: Exclude<GokKip, 'maket'>, gun: { ay: number; gun: number } = GOK_GUNU): number {
  if (kip === 'ogle') return 12;
  if (kip === 'safak') return (gunesGecisi(yil, gun.ay, gun.gun, true) ?? 4.5) - 25 / 60;
  const batis = gunesGecisi(yil, gun.ay, gun.gun, false) ?? 19.5;
  return kip === 'aksam' ? batis - 20 / 60 : batis + 2.25;
}

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const SAYI = new Intl.NumberFormat('tr-TR', { useGrouping: false });
const YUZDE = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 0 });

/** “1 Haziran 1453” (MÖ yılları “MÖ 660”), takvimi ayrıca. */
export function gunYaz(yil: number, ay: number, gun: number): string {
  const y = yil < 0 ? `MÖ ${SAYI.format(-yil)}` : SAYI.format(yil);
  return `${gun} ${AYLAR[ay - 1]} ${y}`;
}

export type GokAn = {
  ani: GokAni;
  ayar: GokAyari;
  /** Kısa yazı: “1 Haziran 1453 · 04.06 · Ay %63” */
  kisa: string;
  /** Hesap kaydı satırları (kartta). */
  satirlar: string[];
};

/** Bir yılın kipteki göğü (Gez ve zaman sayfası). */
export function gokAn(yil: number, kip: Exclude<GokKip, 'maket'>, gun: { ay: number; gun: number } = GOK_GUNU): GokAn {
  const saat = kipSaati(yil, kip, gun);
  const ani = gokAni(yereldenJd(yil, gun.ay, gun.gun, saat));
  return { ani, ayar: gokAyari(ani), ...gokYazi(ani, yil, gun.ay, gun.gun, saat) };
}

const derece = (x: number) => `${x < 0 ? '−' : ''}${SAYI.format(Math.round(Math.abs(x)))}°`;

/** Ekranda çizimin hesaptan ayrıldığı yerler (kartın son satırı). */
export const GOK_YONTEM =
  'Güneş ve Ay’ın yeri Meeus’un formülleriyle hesaplandı, astronomy-engine kitaplığıyla denetlendi (Güneş ≤ 0,05°, Ay ≤ 0,1°; antik çağda ≤ 0,5°). Saat yerel ortalama güneş saatidir. Göğün renkleri, yıldızlar ve pencere ışıkları temsilî; Güneş ve Ay iki kat büyük çizilir.';

/** Anın yazısı: tarih, takvim, saat, Güneş ve Ay. */
export function gokYazi(ani: GokAni, yil: number, ay: number, gun: number, saat: number): { kisa: string; satirlar: string[] } {
  const takvim = takvimOf(yil, ay, gun) === 'jul' ? 'Jülyen takvimi' : 'Gregoryen takvimi';
  const ayKisa = ani.ay.alt > 0 ? `Ay ${YUZDE.format(ani.ay.aydinlik)}` : 'Ay batık';
  const kisa = `${gunYaz(yil, ay, gun)} · ${saatYaz(saat)} · ${ayKisa}`;
  const satirlar = [
    `${gunYaz(yil, ay, gun)} (${takvim}), saat ${saatYaz(saat)}; gözlem yeri Ayasofya (${SAYI.format(GOZLEMCI.lat)}° K, ${SAYI.format(GOZLEMCI.lon)}° D).`,
    `Güneş ${derece(ani.gunes.alt)} yükseklikte, azimut ${derece(ani.gunes.az)}.`,
    ani.ay.alt > 0
      ? `Ay ${derece(ani.ay.alt)} yükseklikte, azimut ${derece(ani.ay.az)}; ${YUZDE.format(ani.ay.aydinlik)} aydınlık, ${ani.ay.buyuyor ? 'büyüyor' : 'küçülüyor'}.`
      : `Ay ufkun altında (${YUZDE.format(ani.ay.aydinlik)} aydınlık).`,
    ani.golge.ortulme > 0 ? `Ay tutulması: diskin ${YUZDE.format(ani.golge.ortulme)} kadarı yerin tam gölgesinde.` : '',
  ].filter(Boolean);
  return { kisa, satirlar };
}

/** Hesap kaydındaki anın (belgeselde 22 Mayıs tutulması, 29 Mayıs şafağı) ışık ayarı; kayıt yoksa null. */
export function kayitAyari(id: string): GokAyari | null {
  const k = GOK_KAYITLARI[id];
  return k ? gokAyari(gokAni(k.jd)) : null;
}
