// Parça parça kişi: giysi, baş ve eller, başlık, eldeki eşya ayrı ayrı çoğaltılan ağlardır; hepsi aynı hareket satırını okur.
// Çizim çağrısı kişi sayısıyla değil parça sayısıyla artar. Kim ne giyer: public/tarih/sahne/insan/atama/<sahne>.json.
// Grupları, yolları ve sahne betiklerinin komutlarını kalabalik.ts yürütür; burası yalnız yeni kişilerin gövdesidir.
// Biçimler: scripts/sahneler/insan/BENIOKU.md.
import BAS_YERI from './basYeri.json';
import * as T from 'three';
import type { AksesuarTanim, Grup, Rig, SabitKol, V3, Yap } from './tipler';
import { bagla, type IsikBirimleri } from './isik';
import type { Parca, Yukleyici } from './yukle';
import { aksesuarSekli } from './sekiller';
import { KlipKitabi, type HareketJson, type KlipBilgi } from './klip';
import { klipSec, type Din, type Oturus as OturusAd } from './hareketTablo';
import { CESIT, DOKU_KEMIK, EL, Kafes, KEMIK2, NO, Tablo, elYaz, kimlik, tutusSinifi, type Beden, type EtekEni, type KolTutus, type Oturus } from './insan';
import { parca2, parcaIsikli, tepe2, type Tur2 } from './insanIsik';

/** Önizlemenin eski/yeni düğmesi (cek.mjs --insan). Site daima `yeni`dir: atama dosyası olmayan sahne zaten eski kişilerle kurulur. */
export const insanSecim: { kip: 'eski' | 'yeni' } = { kip: 'yeni' };

export interface KisiAtama {
  /** ayakta giysi ya da oturan giysi */
  g?: string;
  o?: string;
  b: string;
  h?: string | null;
  ten?: string | number;
  sac?: string;
  /** false: aynı yüzün tıraşlısı (sakal ve bıyık çizilmez) */
  sakal?: boolean;
  renk?: (string | null)[];
  /** başlığın bölge renkleri */
  hrenk?: (string | null)[];
  /** gerçek boy, metre */
  boy?: number;
  tohum?: number;
  klip?: string[];
  el?: { sag?: string | null; sol?: string | null; /** baştaki sahne eşyası: taç, mücevveze, kasket */ bas?: string | null; /** göğse ya da sırta asılı sahne eşyası: trampet */ govde?: string | null } | null;
  /** kişinin yüksekliğine ek (oturak farkı, m) */
  y?: number;
  /** kişi bu kadar geriye alınır (m): eski figür kendi taburesindeydi, yenisi basamağa oturur */
  geri?: number;
  din?: Din | null;
  /** konuşan öbekte bu kişi dinler */
  dinle?: boolean;
  /** Bağdaşta: bu el önündeki oyun tahtasına (tavla, satranç) uzanır */
  tasa?: 'sag' | 'sol';
  /** Eşyadan bağımsız kol duruşu, [sağ, sol]: güreşçiler birbirini tutar */
  kollar?: [SabitKol, SabitKol];
  hararet?: boolean;
  bak?: boolean;
}
export interface Atama {
  gruplar: Record<string, { kisi: KisiAtama[]; ozel?: boolean }>;
  /** Sahne dosyasında olmayan eşya ve başlık (börk, tuğulga, kalkan): kişinin `el` alanında adıyla geçer */
  aksesuar?: Record<string, AksesuarTanim>;
}
interface ParcaJson {
  id?: string;
  sinif?: string;
  kemik?: string[];
  renk0?: Record<string, string>;
  ten0?: string;
  yas?: string;
  /** Özgün modelin kendi başı: başlığı üstündedir (ayrıca başlık konmaz), elleri bu ortak parçadan gelir */
  baslikli?: boolean;
  el?: string;
  alin?: number;
  tepe?: number;
  basEn?: number;
  basBoy?: number;
  basOrta?: number;
  yuzJ?: V3[] | Record<string, V3>;
  oturus?: OturusAd;
  oturak?: number;
  elSabit?: string[];
  /** Eller ve tuttukları giysinin kendisinde (g-papaz): ortak el çizilmez */
  elYok?: boolean;
  poz?: { kemik: string[]; Q: [number, number, number, number][]; P: V3[] };
  /** Başlık kenarının saç payı (m) */
  pay?: number;
  /** Giyside kolun boyu: 'uzun' değilse başın kollu ikizi (`<baş>+kol`) kullanılır */
  kol?: string | boolean;
  /** Gövdesi çıplak giysi: teni başın ve elin teniyle aynı renkte çizilir */
  ciplak?: boolean;
}
interface Dilim {
  geo: T.BufferGeometry;
  mat: T.MeshStandardMaterial;
  tur: Tur2;
}
interface Varlik {
  j: ParcaJson;
  duz: Dilim[][];
  etek: EtekEni | null;
}
/** Hazır satırlar: aynı klibi aynı bedenle aynı şeyi tutarak oynayan herkes bunları paylaşır. */
interface Satirlar {
  bas: number;
  n: number;
  sn: number;
  dongu: boolean;
  hiz: number;
  /** [sağ, sol] */
  el: [number, number];
  konus: boolean;
  grup: string;
  ad: string;
}
interface Ciz {
  mesh: T.InstancedMesh[];
  mat: T.InstancedBufferAttribute;
  klip: T.InstancedBufferAttribute;
  klip2: T.InstancedBufferAttribute;
  ek: T.InstancedBufferAttribute;
  tip: T.InstancedBufferAttribute;
  otur: T.InstancedBufferAttribute | null;
  n: number;
}
interface KisiParca {
  yol: string;
  ad: string;
  ciz: (Ciz | null)[];
  tip: Uint32Array;
  otur: number[] | null;
  /** oturan giysi: satırların ikinci takımını okur */
  ikinci: boolean;
  enCok: number;
}
export interface YeniKisi {
  at: KisiAtama;
  kafes: Kafes;
  sinif: string;
  parca: KisiParca[];
  klip: Map<Yap, Satirlar[]>;
  /** şimdi ve geçişte önceki satırlar */
  s: Satirlar | null;
  s2: Satirlar | null;
  sira: number;
  sonraki: number;
  tohum: number;
  ton: number;
  esya: string | null;
  esyaSon: string | null;
  duz: number;
  once: number;
  gecis: number;
  gordu: boolean;
  el: [number, number];
  elOnce: [number, number];
  /** dik duran eşya eli izliyor mu (0/1), önceki ve şimdiki */
  izle: [number, number];
  ozel: boolean;
  tur: TurY;
}
/** Kalabalığın figür türü gibi görünür (sahne betikleri `turler[q.kaynak]` okur). */
export interface TurY {
  kay: { k: string; rig: Rig; duzey: never[] };
  klipler: Map<Yap, { bas: number; n: number }>;
  doku: T.DataTexture;
  satir: number;
  ciz: never[];
  aks: Map<string, { mesh: T.InstancedMesh[] }>;
  bir: Record<string, { value: unknown }>;
  adet: number;
  k2: Kafes;
  tablo: Tablo;
}
/** kalabalik.ts `Kisi`nin burada okunan alanları */
interface KisiOrtak {
  x: number;
  y: number;
  z: number;
  r: number;
  olcek: number;
  klip: [number, number, number, number];
  klip2: [number, number, number, number];
  kar: number;
  karHiz: number;
  yap: Yap;
  aks: string | null;
  sure: number;
  hiz: number;
  ton: V3;
  yn?: YeniKisi;
}

const TEN: Record<string, number> = { T1: 0, T2: 0.25, T3: 0.5, T4: 0.75, T5: 1 };
const SAC: Record<string, string> = { siyah: '#2f2723', 'koyu-kahve': '#3d2c20', kahve: '#4f3826', kumral: '#7a5a38', kizil: '#7c3f22', sari: '#b08d57', kir: '#80776a', ak: '#cfc6b6' };
const UZAK = [5, 14, 38];
const DUZ = ['y', 'o', 'u', 'z'] as const;
/** Parmaklı elin tuttuğu daha ayrıntılı biçimler (eski figür eskisini tutar) */
const EL_SEKIL: Record<string, string> = { kalkan: 'kalkan-el', kitap: 'kitap-el', sepet: 'sepet-el', kova: 'kova-el', ferman: 'ferman-el', tac: 'tac-bas' };
/** Bu kliplerde dik duran eşya da eli izler: saplanan mızrak, düşen adamın kovası */
const ELI_IZLE = /^(mizrak-sapla|dus-|kilic-|ok-at|yerde-)/;
const lin = (s: string | undefined, y: string) => new T.Color(s ?? y);
/** insanIsik.ts kTen ile aynı basamaklar (doğrusal parlaklık) */
const TEN_ISIK = [0.453, 0.353, 0.254, 0.16, 0.063];
const TEN_RENK = [[0.61, 0.42, 0.325], [0.52, 0.316, 0.222], [0.4, 0.222, 0.147], [0.262, 0.137, 0.087], [0.108, 0.053, 0.034]] as const;
/** Özgün başın teni. Kaynak dokuların ortası doğrusal 0,17 parlaklıkta ve fazla kızıldı (K/Y 2,3); ölçülmüş Akdeniz teni 0,20–0,35 ve K/Y 1,7–1,9.
 *  Kaynaklar arasındaki açık-koyu sırası korunur, atamanın teni biraz kaydırır. `sira`: el, baldır gibi ortak tende ona en yakın basamak. */
const ozTen = (ten0: string, ten: number) => {
  const c = new T.Color(ten0);
  const isik = (q: T.Color) => 0.2126 * q.r + 0.7152 * q.g + 0.0722 * q.b;
  const ara = (t: number) => {
    const i = Math.min(3, Math.floor(t * 4));
    return [i, t * 4 - i] as const;
  };
  const [a, b] = ara(ten);
  const istek = T.MathUtils.lerp(TEN_ISIK[a]!, TEN_ISIK[a + 1]!, b);
  const l = T.MathUtils.clamp(0.232 * (Math.max(isik(c), 0.07) / 0.17) ** 0.55 * (istek / 0.28) ** 0.3, 0.14, 0.38);
  let sira = 0;
  for (let k = 0; k < 4; k++) if (l <= TEN_ISIK[k]! && l >= TEN_ISIK[k + 1]!) sira = (k + (TEN_ISIK[k]! - l) / (TEN_ISIK[k]! - TEN_ISIK[k + 1]!)) / 4;
  const [i, u] = ara(sira);
  const o = new T.Color(...(TEN_RENK[i]!.map((v, k) => T.MathUtils.lerp(v, TEN_RENK[i + 1]![k]!, u)) as V3));
  // Kaynağın kendi tonundan dörtte bir kalır: kimi daha esmer, kimi daha pembedir
  c.multiplyScalar(l / Math.max(isik(c), 0.01));
  o.lerp(c, isik(new T.Color(ten0)) > 0.07 ? 0.22 : 0);
  return { renk: `#${o.getHexString()}`, sira };
};
const karma = (n: number) => {
  let t = Math.imul((n | 0) + 0x6d2b79f5, 0x9e3779b1) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Başlığın kenarı önde, yanda ve arkada ne kadar aşağı iniyor (sarkan örtü ucu ve ense bezi sınırlanır). */
const kenarOlc = (duz: Dilim[][], alin: number, orta: number, ense = 0.13): number[] => {
  const Y: number[][] = [[], [], []];
  for (const { geo } of duz.find((L) => L.length) ?? []) {
    const p = geo.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const a = T.MathUtils.radToDeg(Math.atan2(Math.abs(p.getX(i)), p.getZ(i) - orta));
      const b = a < 35 ? 0 : a > 65 && a < 115 ? 1 : a > 145 ? 2 : -1;
      if (b >= 0) Y[b]!.push(p.getY(i));
    }
  }
  return Y.map((L, i) => Math.max(alin - [0.015, 0.09, ense][i]!, L.length ? L.sort((x, y) => x - y)[Math.floor(L.length * 0.03)]! : alin));
};
/** Giysinin kalçada ve gövdede ne kadar yer kapladığı (kol ve elin ağırlığı sayılmaz), basamaklı. */
const etekEni = (duz: Dilim[][]): EtekEni | null => {
  const X: number[] = [];
  const Z: number[] = [];
  const GX: number[] = [];
  const GZ: number[] = [];
  for (const { geo } of duz[1]?.length ? duz[1] : duz[0]!) {
    const p = geo.attributes.position!;
    const b = geo.attributes._kemik!;
    const w = geo.attributes._agirlik!;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y < 0.66 || y > 1.3) continue;
      let kol = 0;
      for (let c = 0; c < 4; c++) if (b.getComponent(i, c) > 5 && b.getComponent(i, c) < 14) kol += w.getComponent(i, c);
      if (kol > 0.25) continue;
      (y < 0.94 ? X : GX).push(Math.abs(p.getX(i)));
      (y < 0.94 ? Z : GZ).push(p.getZ(i));
    }
  }
  if (X.length < 12 || GX.length < 12) return null;
  for (const L of [X, Z, GX, GZ]) L.sort((a, b) => a - b);
  const yuzde = (L: number[], k: number) => L[Math.min(L.length - 1, Math.floor(L.length * k))]!;
  // Dört santimlik basamak: benzer giysiler aynı satırları paylaşsın
  const yuv = (v: number) => Math.ceil(v * 25 - 0.25) / 25;
  const [on, ark] = [yuzde(Z, 0.97), yuzde(Z, 0.03)];
  return [yuv(yuzde(X, 0.96)), yuv((on - ark) / 2), yuv((on + ark) / 2), yuv(yuzde(GX, 0.96)), yuv(yuzde(GZ, 0.95))];
};

// Paket ve bedenler bir kez iner, sahneden sahneye durur
let kitS: Promise<KlipKitabi> | null = null;
const bedenS = new Map<string, Promise<Beden>>();
let dizinS: Promise<string[]> | null = null;

/** Bu sahnenin yeni insanları varsa yükleyicisi, yoksa null (sahne eski kişilerle kurulur). */
export async function yeniInsan(y: Yukleyici, sahne: string): Promise<YeniInsanlar | null> {
  if (insanSecim.kip === 'eski') return null;
  dizinS ??= y.json<string[]>('insan/atama/dizin.json').catch(() => []);
  if (!(await dizinS).includes(sahne)) return null;
  return new YeniInsanlar(await y.json<Atama>(`insan/atama/${sahne}.json`));
}

/** Karenin pozlaması: ten ve kumaş, güçlü yakın ışığı pozlamaya göre kısar (insanIsik.ts kOmuz). */
const POZ = { value: 1 };
const pozYaz = (r: T.WebGLRenderer) => {
  POZ.value = r.toneMappingExposure || 1;
};
export class YeniInsanlar {
  kok = new T.Group();
  private varlik = new Map<string, Varlik>();
  private beden = new Map<string, Beden>();
  private kafesler = new Map<string, Kafes>();
  private turler = new Map<string, TurY>();
  private eller = new Map<Kafes, T.DataTexture>();
  private kit!: KlipKitabi;
  private tablo!: Tablo;
  private satirlar = new Map<string, { s: Satirlar; kafes: Kafes; oturan: string | null; sag: KolTutus | null; sol: KolTutus | null; etek: EtekEni | null; cesit: number }>();
  private cizimler = new Map<string, (Ciz | null)[]>();
  private adet = new Map<string, number>();
  private kisiler: { q: KisiOrtak; y: YeniKisi }[] = [];
  private aksTanim: Record<string, AksesuarTanim> = {};
  private aksModel = new Map<string, { geo: T.BufferGeometry; mat: T.MeshStandardMaterial }[]>();
  private at: (() => void)[] = [];
  private kamOnce: T.Vector3 | null = null;
  private anlik = true;
  /** Yakın düzeyin kaydığı basamak: hafif seviyede en yakın gövde `o` düzeyidir */
  kay = 0;
  constructor(public atama: Atama) {}

  // ---- Konuklar: tribünün yakın dilimlerinde oturanlar (ozel/tribunKisi.ts). Kadrodaki birkaç örnek kişi, parçaları ortak, yerleri ayrı çizilir.
  /** Aynı anda en çok kaç konuk; 0: yok */
  konukPay = 0;
  /** Her karede, kişiler yazıldıktan sonra */
  konuklar: ((k: T.PerspectiveCamera) => void) | null = null;
  private ornek = new Map<string, KisiOrtak[]>();
  private kamera: T.PerspectiveCamera | null = null;
  private konukAtama() {
    return Object.entries(this.atama.gruplar).flatMap(([ad, g]) => (ad.startsWith('konuk-') ? [[ad.slice(6), g.kisi] as const] : []));
  }
  get konukVar() {
    return this.konukPay > 0 && this.ornek.size > 0;
  }
  private konukKur() {
    if (!this.konukPay) return;
    const A = this.konukAtama();
    const pay = Math.ceil((this.konukPay * 1.6) / Math.max(1, Math.min(...A.map(([, k]) => k.length))));
    for (const [takim, L] of A)
      for (const [i, at] of L.entries()) {
        const q: KisiOrtak = { x: 0, y: 0, z: 0, r: 0, olcek: 1, klip: [0, 1, 0, 0], klip2: [0, 1, 0, 0], kar: 1, karHiz: 0, yap: 'alkis', aks: null, sure: 0, hiz: 0, ton: [1, 1, 1] };
        const y = this.kisi(q, { ad: `konuk-${takim}`, kim: [], yap: 'alkis' } as unknown as Grup, i, at, ['alkis']);
        if (!y) continue;
        for (const p of y.parca) this.adet.set(p.ad, this.adet.get(p.ad)! + pay);
        this.ornek.set(takim, [...(this.ornek.get(takim) ?? []), q]);
      }
  }
  /** Kadrodan birini (yere göre, hep aynı) verilen yere oturtur. */
  konuk(takim: string, x: number, y: number, z: number, r: number): KisiOrtak {
    const L = this.ornek.get(takim) ?? this.ornek.get('karma') ?? [...this.ornek.values()][0]!;
    const k = karma(Math.round(x * 31) * 7.13 + Math.round(z * 29) * 3.7 + Math.round(y * 5));
    const o = L[Math.floor(k * L.length)]!;
    const yn = Object.assign(Object.create(o.yn!) as YeniKisi, { duz: -1, once: -1, gecis: 1, gordu: false });
    const e = karma(k * 913 + z);
    const klip: [number, number, number, number] = [...o.klip];
    klip[3] = -40 * e;
    return { ...o, x, y, z, r: r + (e - 0.5) * 0.5, olcek: o.olcek * (0.97 + 0.06 * karma(k * 77 + x)), klip, klip2: klip, yn };
  }
  /** Konukları çizime yazar; hepsine yer yoksa hiçbirini yazmaz. */
  konukKoy(L: KisiOrtak[], k: T.PerspectiveCamera, b: number): boolean {
    const say = new Map<Ciz, number>();
    for (const q of L) for (const p of q.yn!.parca) for (const z of new Set(p.ciz)) if (z) say.set(z, (say.get(z) ?? 0) + 1);
    for (const [z, n] of say) if ((z.n + n) * 16 > z.mat.array.length) return false;
    for (const q of L) {
      const y = q.yn!;
      if (y.gecis < 1) y.gecis = Math.min(1, y.gecis + 0.07);
      // En yakını bile 5 m ötededir: en çok üçüncü düzey (~1.400 üçgen), 17 m'den sonra dördüncü
      this.koy(q, Math.max(15.5, Math.hypot(q.x - k.position.x, q.y + 0.9 - k.position.y, q.z - k.position.z) * b * 2.2), 1);
    }
    return true;
  }

  /** Grubun bütün kişileri yeniyse eski figür dosyası hiç inmez. */
  eskiGerek(kalabalik: Grup[], k: string) {
    return kalabalik.some((g) => g.kim.includes(k) && !this.atama.gruplar[g.ad]);
  }
  /** Parçaları indirir. `al`: GLB'yi sahnenin hesabına yazan yükleyici. */
  async yukle(y: Yukleyici, al: (yol: string) => Promise<Parca[]>, kalabalik: Grup[]) {
    const L = kalabalik.flatMap((g) => this.atama.gruplar[g.ad]?.kisi.slice(0, Math.max(1, g.yerler?.length ?? g.n ?? 1)) ?? []).concat(this.konukPay ? this.konukAtama().flatMap(([, k]) => k) : []);
    const dosya = new Set<string>();
    for (const k of L) {
      if (k.g) dosya.add(`giysi/${k.g}`);
      if (k.o) dosya.add(`oturan/${k.o}`);
      dosya.add(`bas/${k.b}`);
      if (k.h) dosya.add(`baslik/${k.h}`);
    }
    kitS ??= Promise.all([y.json<HareketJson>('insan/hareket.json'), y.ikili('insan/hareket.bin')]).then(([j, b]) => new KlipKitabi(j, b));
    const isler: Promise<unknown>[] = [kitS.then((k) => (this.kit = k))];
    for (const d of dosya)
      isler.push(
        Promise.all([al(`insan/${d}.glb`), y.json<ParcaJson>(`insan/${d}.json`)]).then(async ([P, j]) => {
          // Parçaların dokuları yüklenmiştir; köşe verisi motorun kemik sırasına ve metreye çevrilir
          const duz = await y.kuyruk.is(() => this.hazirla(P, j, d.startsWith('oturan')));
          this.varlik.set(d, { j, duz, etek: d.startsWith('giysi') ? etekEni(duz) : null });
        }),
      );
    await Promise.all(isler);
    // Kısa kollu giyside kolların kendisi de gerekir: başın kollu ikizi varsa iner
    const ikiz = new Set(L.filter((k) => this.kisaKol(k) && !this.varlik.get(`bas/${k.b}`)?.j.el).map((k) => `bas/${k.b}+kol`));
    await Promise.all(
      [...ikiz].map(async (d) => {
        try {
          const [P, j] = await Promise.all([al(`insan/${d}.glb`), y.json<ParcaJson>(`insan/${d}.json`)]);
          this.varlik.set(d, { j, duz: await y.kuyruk.is(() => this.hazirla(P, j, false)), etek: null });
        } catch (h) {
          console.warn('kollu baş yok:', d, h);
        }
      }),
    );
    // Özgün başların ortak elleri
    const eller = new Set(L.flatMap((k) => { const e = this.varlik.get(`bas/${k.b}`)?.j.el; return e ? [`bas/${e}${this.kisaKol(k) ? '+kol' : ''}`] : []; }));
    await Promise.all(
      [...eller].map(async (d) => {
        const [P, j] = await Promise.all([al(`insan/${d}.glb`), y.json<ParcaJson>(`insan/${d}.json`)]);
        this.varlik.set(d, { j, duz: await y.kuyruk.is(() => this.hazirla(P, j, false)), etek: null });
      }),
    );
    const S = new Set<string>();
    for (const v of this.varlik.values()) S.add(v.j.sinif ?? 'erkek');
    await Promise.all(
      [...S].map(async (s) => {
        let p = bedenS.get(s);
        if (!p) bedenS.set(s, (p = y.json<Beden>(`insan/beden/${s}.json`)));
        this.beden.set(s, await p);
      }),
    );
  }
  private kisaKol(k: KisiAtama) {
    const u = this.varlik.get(k.o ? `oturan/${k.o}` : `giysi/${k.g}`)?.j.kol;
    return u === 'kisa' || u === 'yok';
  }
  /** GLB parçalarını düzeylere ayırır; nicemlenmiş konumu metreye, kemik numarasını motorun sırasına çevirir. */
  private hazirla(P: Parca[], j: ParcaJson, oturan: boolean): Dilim[][] {
    const cev = j.kemik ? j.kemik.map((k) => NO[k] ?? 0) : null;
    const duz: Dilim[][] = [[], [], [], []];
    for (const p of P) {
      const di = DUZ.indexOf(p.ad.split(/[_.]/)[0] as 'y');
      if (di < 0) continue;
      const g = new T.BufferGeometry();
      for (const [k, a] of Object.entries(p.geo.attributes)) g.setAttribute(k, a);
      g.setIndex(p.geo.index);
      const A = p.geo.attributes.position!;
      const n = A.count;
      const e = p.matris.elements;
      if (!(A.array instanceof Float32Array) || Math.abs(e[0]! - 1) + Math.abs(e[12]!) + Math.abs(e[13]!) + Math.abs(e[14]!) > 1e-6) {
        const f = new Float32Array(n * 3);
        const v = new T.Vector3();
        for (let i = 0; i < n; i++) v.fromBufferAttribute(A, i).applyMatrix4(p.matris).toArray(f, i * 3);
        g.setAttribute('position', new T.BufferAttribute(f, 3));
      }
      const B = g.attributes._kemik;
      const W = g.attributes._agirlik;
      if (!B || !W) throw new Error(`insan parçasında kemik yok: ${p.ad}`);
      const b = new Uint8Array(n * 4);
      const w = new Uint8Array(n * 4);
      const sira = [0, 1, 2, 3];
      const wi = [0, 0, 0, 0];
      for (let i = 0; i < n; i++) {
        let top = 0;
        for (let c = 0; c < 4; c++) top += wi[c] = c < W.itemSize ? Math.max(0, W.getComponent(i, c)) : 0;
        sira.sort((x, y) => wi[y]! - wi[x]!);
        // Gölgelendirici ilk ikisini (uzakta) ya da dördünü okur: en ağır önde, toplam tam 255
        let kalan = 255;
        for (let c = 0; c < 4; c++) {
          const s = sira[c]!;
          const q = c === 3 ? 0 : Math.round((wi[s]! / (top || 1)) * 255);
          const u = Math.min(kalan, q);
          const no = B.getComponent(i, s);
          b[i * 4 + c] = u || c === 3 ? (cev ? cev[no]! : no) : 0;
          w[i * 4 + c] = u;
          kalan -= u;
        }
        if (top > 0 && wi[sira[3]!]! / top > 0.004) w[i * 4 + 3] = kalan;
        else w[i * 4] = w[i * 4]! + kalan;
      }
      g.setAttribute('_kemik', new T.BufferAttribute(b, 4));
      g.setAttribute('_agirlik', new T.BufferAttribute(w, 4, true));
      if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2));
      const u = p.mat.userData as { tur?: Tur2 };
      const tur = u.tur ?? (/kil|sac|sakal/.test(p.ad) ? 'kil' : /ten/.test(p.ad) ? 'ten' : oturan ? 'giysi' : 'giysi');
      duz[di]!.push({ geo: g, mat: p.mat, tur });
      this.at.push(() => g.dispose());
    }
    return duz;
  }

  private kafes(sinif: string, oturan: string | null = null): Kafes {
    const k = oturan ?? sinif;
    let q = this.kafesler.get(k);
    if (!q) {
      const b = this.beden.get(sinif)!;
      if (oturan) {
        // Eklemleri oturan giysinin kendi duruşunda duran ikinci iskelet
        const d = this.oturusu(oturan);
        const S = this.kafes(sinif);
        const J = KEMIK2.map((_, i) => {
          if (i < DOKU_KEMIK) return d.P[i]!.toArray() as V3;
          const u = i < 47 ? NO.hand_l! : i < 62 ? NO.hand_r! : NO.head!;
          return S.J[i]!.clone().sub(S.J[u]!).applyQuaternion(d.Q[u]!).add(d.P[u]!).toArray() as V3;
        });
        q = new Kafes({ ...b, kemik: KEMIK2, J });
      } else q = new Kafes(b);
      this.kafesler.set(k, q);
    }
    return q;
  }
  /** Başka bir beden sınıfı için yapılmış baş ve eller bu gövdeye taşınır: her köşe bağlı olduğu eklemle birlikte kayar. */
  private basUyarla(yol: string, sinif: string): string {
    const v = this.varlik.get(yol);
    const es = v?.j.sinif ?? 'erkek';
    if (!v || es === sinif || !this.beden.has(es)) return yol;
    const ad = `${yol}~${sinif}`;
    if (this.varlik.has(ad)) return ad;
    const A = this.kafes(es).J;
    const B = this.kafes(sinif).J;
    const b0 = this.beden.get(es)!;
    const b1 = this.beden.get(sinif)!;
    // Çocukta eklem kaydırmak yetmez: baş kendi oranıyla, boyun, göğüs ve eller bedenin oranıyla küçülür (yoksa yetişkin göğsü giysiyi deler)
    const cocuk = sinif === 'cocuk';
    const sBas = cocuk ? b1.basBoy / b0.basBoy : 1;
    const sBeden = cocuk ? b1.H / b0.H : 1;
    const olcek = B.map((_, i) => (i === NO.head || i >= 62 ? sBas : sBeden));
    const tasi = (q: T.Vector3, i: number) => {
      const o = q.clone().sub(A[i]!).multiplyScalar(olcek[i]!);
      if (cocuk && (i === NO.head || i >= 62)) o.set(o.x * 1.05, o.y * (o.y < 0.03 ? 0.82 : 0.95), o.z); // çocuk yüzü kısa çeneli ve yuvarlaktır
      return o.add(B[i]!).sub(q);
    };
    const duz = v.duz.map((L) =>
      L.map(({ geo, mat, tur }) => {
        const g = new T.BufferGeometry();
        for (const [k, a] of Object.entries(geo.attributes)) g.setAttribute(k, a);
        g.setIndex(geo.index);
        const p = geo.attributes.position!;
        const b = geo.attributes._kemik!;
        const w = geo.attributes._agirlik!;
        const f = new Float32Array(p.count * 3);
        const q = new T.Vector3();
        const q0 = new T.Vector3();
        for (let i = 0; i < p.count; i++) {
          q0.fromBufferAttribute(p, i);
          q.copy(q0);
          for (let c = 0; c < 4; c++) if (w.getComponent(i, c) > 0) q.addScaledVector(tasi(q0, b.getComponent(i, c)), w.getComponent(i, c));
          q.toArray(f, i * 3);
        }
        g.setAttribute('position', new T.BufferAttribute(f, 3));
        this.at.push(() => g.dispose());
        return { geo: g, mat, tur };
      }),
    );
    const nokta = (x: number, y: number, z: number): V3 => {
      const q = new T.Vector3(x, y, z);
      return q.add(tasi(q, NO.head!)).toArray() as V3;
    };
    const orta = v.j.basOrta ?? b0.basOrta ?? 0;
    const j: ParcaJson = { ...v.j, sinif, alin: nokta(0, v.j.alin ?? b0.alin, orta)[1], tepe: nokta(0, v.j.tepe ?? b0.tepe, orta)[1], basOrta: nokta(0, b0.alin, orta)[2] };
    if (cocuk) {
      j.basEn = (v.j.basEn ?? b0.basEn) * sBas;
      j.basBoy = (v.j.basBoy ?? b0.basBoy) * sBas;
    }
    const Y = v.j.yuzJ;
    if (Y) {
      const kay = (p: V3): V3 => nokta(...p);
      j.yuzJ = Array.isArray(Y) ? Y.map(kay) : Object.fromEntries(Object.entries(Y).map(([k, p]) => [k, kay(p)]));
    }
    this.varlik.set(ad, { j, duz, etek: null });
    return ad;
  }
  private oturuslar = new Map<string, Oturus>();
  private oturusu(id: string): Oturus {
    let o = this.oturuslar.get(id);
    if (!o) {
      const j = this.varlik.get(`oturan/${id}`)!.j;
      const S = this.kafes(j.sinif ?? 'erkek');
      const p = j.poz!;
      const ad = new Map(p.kemik.map((k, i) => [k, i]));
      const Q: T.Quaternion[] = [];
      const P: T.Vector3[] = [];
      for (let b = 0; b < DOKU_KEMIK; b++) {
        const i = ad.get(KEMIK2[b]!);
        if (i != null) {
          Q.push(new T.Quaternion(...p.Q[i]!).normalize());
          P.push(new T.Vector3(...p.P[i]!));
        } else {
          const u = b < 30 ? 0 : 3; // etek leğene, pelerin sırta bağlı
          Q.push(Q[u]!.clone());
          P.push(S.J[b]!.clone().sub(S.J[u]!).applyQuaternion(Q[u]!).add(P[u]!));
        }
      }
      const s = j.elSabit ?? [];
      this.oturuslar.set(id, (o = { Q, P, elSabit: [s.includes('sag'), s.includes('sol')] }));
    }
    return o;
  }
  /** Sahne betiğinin duruşunu kendisi yazdığı kişi (`ozel`) tek başına bir türdür: satırları, ağları ve eşyası başkasıyla paylaşılmaz. */
  private turu(ad: string, kafes: Kafes): TurY {
    let t = this.turler.get(ad);
    if (!t) {
      t = { kay: { k: `yeni-${ad}`, rig: kafes.rig, duzey: [] }, klipler: new Map(), doku: this.tablo.tex, satir: 0, ciz: [], aks: new Map(), bir: { ...this.tablo.bir, uBakar: { value: 1 }, uSatir: { value: 0 } }, adet: 0, k2: kafes, tablo: this.tablo };
      this.turler.set(ad, t);
    }
    t.adet++;
    return t;
  }
  hazirlan(aksTanim: Record<string, AksesuarTanim>, aksModel: Map<string, { geo: T.BufferGeometry; mat: T.MeshStandardMaterial }[]>, seviye: string) {
    this.aksTanim = { ...aksTanim, ...this.atama.aksesuar };
    this.aksModel = aksModel;
    this.kay = seviye === 'hafif' ? 1 : 0;
    this.tablo = new Tablo(1200);
  }
  /** Bu gruptaki `i`. kişi yeni mi? */
  atamasi(g: Grup, i: number): KisiAtama | null {
    const L = this.atama.gruplar[g.ad]?.kisi;
    return L?.length ? L[i % L.length]! : null;
  }
  /** Kişinin gövdesini, hareketlerini ve eşyasını seçer. Satırlar sonra pişer (`pisir`). */
  kisi(q: KisiOrtak, g: Grup, i: number, at: KisiAtama, yaplar: Yap[]): YeniKisi | null {
    const gj = this.varlik.get(at.o ? `oturan/${at.o}` : `giysi/${at.g}`);
    if (!gj || !this.varlik.has(`bas/${at.b}`)) return null;
    const sinif = gj.j.sinif ?? 'erkek';
    const bj = this.varlik.get(this.basUyarla(`bas/${at.b}`, sinif))!;
    const kafes = this.kafes(sinif);
    const H = kafes.beden.H;
    const tohum = at.tohum ?? Math.floor(karma(i * 131 + g.ad.length * 17 + g.ad.charCodeAt(0)) * 251);
    if (at.boy) q.olcek = at.boy / H;
    q.y += at.y ?? 0;
    if (at.geri) {
      q.x -= Math.sin(q.r) * at.geri;
      q.z -= Math.cos(q.r) * at.geri;
    }
    // Atamada eşya yazılıysa o, yazılmamışsa grubun kurayla verdiği
    const ham = at.el === null ? null : (at.el?.sag ?? at.el?.sol ?? (at.el ? null : q.aks));
    if (ham !== q.aks) q.aks = ham;
    const ikinci = at.el?.sag && at.el.sol ? at.el.sol : null;
    const ozel = !!this.atama.gruplar[g.ad]?.ozel;
    const turAd = ozel ? `${sinif}-${this.kisiler.length}` : sinif;
    const y: YeniKisi = {
      at, kafes, sinif, parca: [], klip: new Map(), s: null, s2: null, sira: 0, sonraki: 6 + 10 * karma(tohum * 7 + 3), tohum, ton: 0.9 + 0.2 * karma(tohum * 11 + 5),
      esya: ikinci, esyaSon: q.aks, duz: -1, once: -1, gecis: 1, gordu: false, el: [EL.gevsek, EL.gevsek], elOnce: [EL.gevsek, EL.gevsek], izle: [0, 0], ozel, tur: this.turu(turAd, kafes),
    };
    for (const yap of yaplar) y.klip.set(yap, this.klipleri(y, g, yap, q.aks, yap === (g.yap ?? 'dur') || (!!g.yol && yap !== 'dur')));
    const renk = [0, 1, 2].map((k) => at.renk?.[k] ?? null);
    // Özgün baş kendi teninde kalır: atamanın teni onu yalnız biraz kaydırır, el ve baldır ona uyar
    const oz = bj.j.el ? ozTen(bj.j.ten0 ?? '#b98a6a', typeof at.ten === 'number' ? at.ten : (TEN[at.ten ?? 'T2'] ?? 0.25)) : null;
    const ten = oz ? oz.sira : typeof at.ten === 'number' ? at.ten : (TEN[at.ten ?? 'T2'] ?? 0.25);
    // Yaşlı yüzün kaşı dokuda ağarmıştır: saç ve sakal koyu kalırsa üç ayrı renk olur
    const agar = bj.j.yas === 'yasli' && !/^(kir|ak|#)/.test(at.sac ?? '') ? (karma(tohum * 3 + 1) < 0.55 ? SAC.kir! : SAC.ak!) : null;
    const sac = agar ?? (at.sac?.startsWith('#') ? at.sac : (SAC[(at.sac ?? 'koyu-kahve').replace(/ı/g, 'i').replace(/\s+/g, '-')] ?? SAC.siyah!));
    const kim = (r: (string | null)[]) => {
      const t = kimlik({ renk: r, ten, sac, el: y.el, konus: false, tohum });
      if (at.sakal === false && !oz) t[3] = (t[3]! | 32) >>> 0;
      if (at.o) t[3] = (t[3]! | 16) >>> 0; // oturan: boynun göğüs levhası içeri çekilir
      return t;
    };
    const ekle = (yol: string, r: (string | null)[], otur: number[] | null, ikinciTakim = false) => {
      const v = this.varlik.get(yol);
      if (!v) return;
      const ad = `${yol}@${turAd}`;
      this.adet.set(ad, (this.adet.get(ad) ?? 0) + 1);
      y.parca.push({ yol, ad, ciz: [], tip: kim(r), otur, ikinci: ikinciTakim, enCok: 1e9 });
    };
    const ciplak = oz && !at.o && this.varlik.get(`giysi/${at.g}`)?.j.ciplak;
    ekle(at.o ? `oturan/${at.o}` : `giysi/${at.g}`, ciplak ? [renk[0]!, oz.renk, null] : renk, null, !!at.o);
    if (ciplak) y.parca.at(-1)!.tip[3] = (y.parca.at(-1)!.tip[3]! | 64) >>> 0;
    const hj = at.h ? this.varlik.get(`baslik/${at.h}`)!.j : null;
    const otur = hj && this.oturt(hj, bj.j, kafes.beden);
    const ikiz = `bas/${at.b}+kol`;
    const kenar = hj && otur ? this.kenar(kenarOlc(this.varlik.get(`baslik/${at.h}`)!.duz, hj.alin ?? kafes.beden.alin, hj.basOrta ?? kafes.beden.basOrta ?? 0.055, /ortu/.test(at.h!) ? 0.27 : 0.13), hj, bj.j, kafes.beden, otur) : this.basKenari(at.el?.bas, kafes.beden);
    if (oz) {
      ekle(this.basUyarla(`bas/${at.b}`, sinif), [hj ? null : (at.hrenk?.[0] ?? null), oz.renk, at.sac?.startsWith('#') ? at.sac : null], kenar);
      if (!this.varlik.get(`giysi/${at.g}`)?.j.elYok) ekle(this.basUyarla(`bas/${bj.j.el}${this.kisaKol(at) ? '+kol' : ''}`, sinif), [null, oz.renk, null], [0, 0, 0, 0]);
    } else ekle(this.basUyarla(this.kisaKol(at) && this.varlik.has(ikiz) ? ikiz : `bas/${at.b}`, sinif), renk, kenar);
    if (at.h && otur) ekle(`baslik/${at.h}`, [0, 1, 2].map((k) => at.hrenk?.[k] ?? null), otur);
    for (const a of [q.aks, ikinci, at.el?.bas, at.el?.govde]) if (a && this.aksTanim[a]) {
      const ad = `aks/${a}@${turAd}`;
      this.adet.set(ad, (this.adet.get(ad) ?? 0) + 1);
      y.parca.push({ yol: `aks/${a}`, ad, ciz: [], tip: kim(renk), otur: null, ikinci: false, enCok: 160 });
    }
    this.kisiler.push({ q, y });
    q.yn = y;
    return y;
  }
  /** Başlık, yapıldığı kafadan kişinin kafasına: önce alın çizgisine göre ölçeklenir, sonra alın çizgisi üst üste gelir. */
  private oturt(h: ParcaJson, b: ParcaJson, beden: Beden) {
    const K = this.beden.get(h.sinif ?? 'erkek') ?? beden;
    const pay = h.pay ?? 0;
    const sx = T.MathUtils.clamp(((b.basEn ?? beden.basEn) + pay) / ((h.basEn ?? K.basEn) + pay), 0.8, 1.25);
    const sz = T.MathUtils.clamp(((b.basBoy ?? beden.basBoy) + pay) / ((h.basBoy ?? K.basBoy) + pay), 0.8, 1.25);
    return [sx, sz, (b.alin ?? beden.alin) - (h.alin ?? K.alin), (b.basOrta ?? beden.basOrta ?? 0) - (h.basOrta ?? K.basOrta ?? 0)];
  }
  /** Başlığın altında kalan saç çizilmez: kenarın önde, yanda, arkada bu kafadaki yüksekliği. */
  private kenar(kenar: number[], h: ParcaJson, b: ParcaJson, beden: Beden, otur: number[]) {
    const ha = h.alin ?? (this.beden.get(h.sinif ?? 'erkek') ?? beden).alin;
    const ba = b.alin ?? beden.alin;
    return kenar.map((v) => ba + ((v - ha) * (otur[0]! + otur[1]!)) / 2 + 0.009).concat(1); // kenarın biraz içine kadar saç kalır, aralık açılmaz
  }
  /** Sahnenin kendi başlığı (kasket, mücevveze) altındaki saçı gizler: kenarı basYeri.json'da gözün ne kadar üstünde olduğuyla yazılı. */
  private basKenari(a: string | null | undefined, b: Beden): number[] {
    const k = (BAS_YERI as unknown as Record<string, { kenar?: number[] }>)[(a && (this.aksTanim[a]?.k ?? this.aksTanim[a]?.sekil)) || '']?.kenar;
    return k ? [...k.map((v) => b.goz + v), 1] : [0, 0, 0, 0];
  }
  /** Bir `yap` için kişinin sırayla oynayacağı klipler. */
  private klipleri(y: YeniKisi, g: Grup, yap: Yap, esya: string | null, asil: boolean): Satirlar[] {
    const at = y.at;
    const gj = at.o ? this.varlik.get(`oturan/${at.o}`)!.j : null;
    const kadin = y.sinif === 'kadin';
    const esyaAd = [esya, at.el?.sol, at.el?.sag].filter(Boolean).map((a) => `${a} ${this.aksTanim[a!]?.sekil ?? ''} ${this.aksTanim[a!]?.k ?? ''}`).join(' ') || null;
    const sec = (t: number) =>
      klipSec(yap, { cinsiyet: kadin ? 'k' : 'e', yas: y.sinif === 'yasli' || this.varlik.get(`bas/${at.b}`)?.j.yas === 'yasli' ? 'yasli' : 'orta', din: at.din ?? null, esya: esyaAd, oturus: gj ? (gj.oturus ?? 'sandalye') : null, dinleyen: at.dinle, hararetli: at.hararet, tohum: t }, (k) => this.kit.klip.has(k));
    let L = asil && at.klip?.length ? at.klip.filter((k) => this.kit.klip.has(k)) : [];
    if (!L.length) {
      L = [sec(y.tohum)];
      if ((yap === 'dur' || yap === 'is') && !at.hararet) L.push(sec(y.tohum * 7 + 91));
    }
    // Aynı klipten iki kez olmaz; konuşan kişi dinlenirken ne yapıyorsa araya o girer
    return [...new Set(L)].map((k) => this.satirIste(y, this.kit.klip.get(k)!, esya, at.o ?? null));
  }
  /** Eşyanın istediği kollar ve eller, [sağ, sol] */
  private tutus(ad: string | null): { kol: [KolTutus | null, KolTutus | null]; el: [number, number] } {
    const A = ad ? this.aksTanim[ad] : null;
    if (!A) return { kol: [null, null], el: [-1, -1] };
    if (A.kollar) return { kol: A.kollar, el: [A.kollar[0] ? EL.kavra : -1, A.kollar[1] ? EL.kavra : -1] };
    const c = tutusSinifi(`${ad} ${A.sekil ?? A.k ?? ''}`, A.kemik);
    const [s, l] = [A.kemik === 'elSag', A.kemik === 'elSol'];
    return { kol: [s ? c.kol : null, l ? c.kol : null], el: [s ? c.el : -1, l ? c.el : -1] };
  }
  private satirIste(y: YeniKisi, k: KlipBilgi, esya: string | null, oturan: string | null): Satirlar {
    const a = this.tutus(esya);
    const b = this.tutus(y.esya);
    // Klip bu işin kendisiyse (mızrak nöbeti, kürek, fincan) kollar onundur; değilse kol eşyaya göre kurulur
    const serbest = !oturan && (!k.nota || k.nota === 'dinleyen' || !!this.aksTanim[esya ?? '']?.kollar || !!y.at.kollar);
    const sag = serbest ? (y.at.kollar?.[0] ?? a.kol[0] ?? b.kol[0]) : null;
    const sol = serbest ? (y.at.kollar?.[1] ?? a.kol[1] ?? b.kol[1]) : null;
    // Oturan da okuduğu kâğıdı, kitabı kaldırıp tutar (fincan, tespih ve kalem kliplerinde kol zaten klibindir)
    const okur = (e: string | null): boolean => !!e && /kitap|gazel|ferman|tomar/.test(e);
    const okuyan: [KolTutus | null, KolTutus | null] = oturan && !/fincan|tespih|kalem|saz|davul/.test(k.nota ?? '') ? [okur(esya) || okur(y.esya) ? (a.kol[0] ?? b.kol[0]) && 'kitap' : null, okur(esya) || okur(y.esya) ? (a.kol[1] ?? b.kol[1]) && 'kitap' : null] : [null, null];
    if (oturan && y.at.tasa && k.ad.startsWith('bagdas')) okuyan[y.at.tasa === 'sol' ? 1 : 0] = 'tahta';
    const ozel = y.ozel ? `|${this.kisiler.length}` : '';
    const etek = y.at.g ? this.varlik.get(`giysi/${y.at.g}`)!.etek : null;
    // Ayakta duran herkes aynı simetrik duruşta durmaz; nöbetçi, sahne betiğinin kişisi ve yürüyen değişmez
    const cesit = serbest && !y.ozel && !k.yuru && /^(dur|is)$/.test(k.grup ?? '') && !/asker|baston/.test(k.ad) ? Math.floor(karma(y.tohum * 19 + 2) * CESIT.length) : 0;
    const ad = `${oturan ?? y.sinif}|${k.ad}|${sag ?? okuyan[0] ?? ''}|${sol ?? okuyan[1] ?? ''}|${etek?.map((v) => Math.round(v * 100)).join() ?? ''}|${cesit}${ozel}`;
    let q = this.satirlar.get(ad);
    const el = (i: 0 | 1) => {
      if (okuyan[i] === 'tahta') return EL.kalem;
      const t = Math.max(a.el[i], b.el[i]);
      return t >= 0 ? t : (EL[k.el?.[i ? 0 : 1] ?? 'gevsek'] ?? EL.gevsek);
    };
    if (!q) {
      const s: Satirlar = { bas: -1, n: Kafes.boy(k), sn: k.sn, dongu: !!k.dongu, hiz: k.gez ? k.hiz * (y.kafes.J[0]!.y / this.kit.j.kalca) : 0, el: [0, 0], konus: /^((bagdas|otur)-)?(konus|sohbet|tartis)/.test(k.ad) && !/dinle/.test(k.ad), grup: k.grup ?? '', ad: k.ad };
      q = { s, kafes: y.kafes, oturan, sag: sag ?? okuyan[0], sol: sol ?? okuyan[1], etek, cesit };
      this.satirlar.set(ad, q);
    }
    // El duruşu eşyaya göre kişiden kişiye değişebilir: satırlar ortak, eller ayrı
    return Object.assign(Object.create(q.s) as Satirlar, { el: [el(0), el(1)] as [number, number] });
  }
  /** Bütün satırları pişirir, ağları kurar. Her `yield` kareye ara verilebilecek yerdir. */
  *kur(u: IsikBirimleri): Generator<void> {
    this.konukKur();
    for (const q of this.satirlar.values()) {
      q.s.bas = this.tablo.ayir((q.s.n + 1) * (q.oturan ? 2 : 1));
      const k = this.kit.klip.get(q.s.ad)!;
      if (q.oturan) {
        const S = q.kafes.beden.sinif;
        yield* q.kafes.pisirOturan(this.kit, k, this.tablo, q.s.bas, this.oturusu(q.oturan), this.kafes(S, q.oturan), [q.sag, q.sol]);
      } else yield* q.kafes.pisir(this.kit, k, this.tablo, q.s.bas, q.sag, q.sol, q.etek, q.cesit);
      yield;
    }
    this.tablo.tex.needsUpdate = true;
    for (const t of this.turler.values()) {
      t.doku = this.tablo.tex;
      t.satir = this.tablo.satir;
    }
    for (const { y } of this.kisiler) for (const [yap, [s]] of y.klip) if (s && !y.tur.klipler.has(yap)) y.tur.klipler.set(yap, { bas: s.bas, n: s.n });
    for (const { y } of this.kisiler)
      for (const p of y.parca) {
        if (!this.cizimler.has(p.ad)) {
          this.cizimler.set(p.ad, this.parcaKur(p.yol, y, this.adet.get(p.ad)!, u));
          yield;
        }
        p.ciz = this.cizimler.get(p.ad)!;
        if (p.yol.startsWith('aks/') && p.ciz[0]) y.tur.aks.set(p.yol.slice(4), p.ciz[0]);
      }
    for (const L of this.ornek.values()) for (const q of L) this.klipYaz(q, q.klip, 'alkis', 0, 0, true);
  }
  private elDoku(k: Kafes) {
    let d = this.eller.get(k);
    if (!d) {
      this.eller.set(k, (d = k.eller(this.kit)));
      this.at.push(() => d!.dispose());
    }
    return d;
  }
  private parcaKur(yol: string, y: YeniKisi, n: number, u: IsikBirimleri): (Ciz | null)[] {
    const [tur, id] = yol.split('/') as [string, string];
    const K = y.kafes;
    const b = K.beden;
    const bir: Record<string, { value: unknown }> = {
      ...this.tablo.bir,
      uEller: { value: this.elDoku(K) },
      uPoz: POZ,
      uEklem: { value: K.J },
      uBakar: y.tur.bir.uBakar!,
      uTutO: { value: new T.Vector4(0, 0, 0, 0) },
      uTutQ: { value: new T.Quaternion() },
      uKulak: { value: new T.Vector4(b.basEn / 2, b.goz - 0.012, (b.basOrta ?? 0.05) + 0.004, 1) },
      uTen0: { value: lin('#b98a6a', '#b98a6a') },
      uRenk0: { value: [lin('#808080', '#808080'), lin('#808080', '#808080'), lin('#808080', '#808080')] },
    };
    if (tur === 'aks') {
      const A = this.aksTanim[id]!;
      const c = tutusSinifi(`${id} ${A.sekil ?? A.k ?? ''}`, A.kemik);
      const e = A.kemik === 'elSol' ? 1 : 0;
      if (c.dik) {
        const g = K.tutus[e]!;
        const x = g.sap.clone().cross(g.ileri).normalize();
        bir.uTutO = { value: new T.Vector4(g.o.x, g.o.y, g.o.z, 1) };
        bir.uTutQ = { value: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, g.sap, x.clone().cross(g.sap))) };
      }
      const L = this.aksGeo(A, id, K, c.yer === 'direk' || c.yer === 'baston' ? this.elBoyu(id, K, e) : 0);
      if (!L.length) return [null, null, null, null];
      const z = this.cizim(L, bir, n, 1, u, false);
      return [z, z, z, z];
    }
    const v = this.varlik.get(yol)!;
    const j = v.j;
    if (j.renk0) bir.uRenk0 = { value: [lin(j.renk0['1'], '#808080'), lin(j.renk0['2'], '#808080'), lin(j.renk0['3'], '#808080')] };
    if (j.ten0) bir.uTen0 = { value: lin(j.ten0, '#b98a6a') };
    if (tur === 'oturan') bir.uEklem = { value: this.kafes(y.sinif, id).J };
    if (tur === 'bas' && j.yuzJ) {
      // Her yüzün kendi çene, göz ve kapak ekseni
      const F = Array.isArray(j.yuzJ) ? j.yuzJ : ['jaw', 'eye_l', 'eye_r', 'lid_ust', 'lid_alt'].map((k) => (j.yuzJ as Record<string, V3>)[k]!);
      bir.uEklem = { value: K.J.map((p, i) => (i > 61 && F[i - 62] ? new T.Vector3(...F[i - 62]!) : p)) };
    }
    if (tur === 'bas' && j.basEn) bir.uKulak = { value: new T.Vector4(j.basEn / 2, b.goz - 0.012, (j.basOrta ?? b.basOrta ?? 0.05) + 0.004, 1) };
    if (tur === 'baslik') {
      const B = this.beden.get(j.sinif ?? 'erkek') ?? b;
      bir.uOturC = { value: new T.Vector3(0, j.alin ?? B.alin, j.basOrta ?? B.basOrta ?? 0) };
      bir.uOmuz = { value: K.J[NO.spine_03!]!.clone().sub(new T.Vector3(...B.J[B.kemik.indexOf('spine_03')]!)) };
    }
    let once: Ciz | null = null;
    return v.duz.map((L, d) => {
      if (L.length) once = this.cizim(L, bir, n, d, u, tur === 'baslik', tur === 'bas', /^bas\/el-/.test(yol));
      return once;
    });
  }
  private cizim(L: Dilim[], bir: Record<string, { value: unknown }>, n: number, d: number, u: IsikBirimleri, otur: boolean, bas = false, elTen = false): Ciz {
    const dy = (w: number, tam = false) => {
      const a = new T.InstancedBufferAttribute(tam ? new Uint32Array(n * w) : new Float32Array(n * w), w);
      a.setUsage(T.DynamicDrawUsage);
      if (tam) a.gpuType = T.IntType;
      return a;
    };
    const o: Ciz = { mesh: [], mat: dy(16), klip: dy(4), klip2: dy(4), ek: dy(4), tip: dy(4, true), otur: otur || bas ? dy(4) : null, n: 0 };
    for (const { geo, mat, tur } of L) {
      const g = new T.BufferGeometry();
      for (const [k, a] of Object.entries(geo.attributes)) if (/^(position|normal|uv|color|_kemik|_agirlik|_bolge)$/.test(k)) g.setAttribute(k, a);
      g.setIndex(geo.index);
      g.setAttribute('aKlip', o.klip);
      g.setAttribute('aKlip2', o.klip2);
      g.setAttribute('aEk', o.ek);
      g.setAttribute('aTip', o.tip);
      if (o.otur && (otur || tur !== 'giysi')) g.setAttribute('aOtur', o.otur);
      const m = mat.clone();
      const ud = mat.userData as { maskeT?: T.Texture; bolgeT?: T.Texture };
      m.userData = {};
      const isikli = mat.name === 'isikli';
      const uzak = d > 1 && tur !== 'esya';
      const D: Record<string, unknown> = { ...m.defines };
      if (tur === 'ten') D.TEN = 1;
      if (tur === 'yuz') D.YUZ = 1;
      if (elTen) D.ELTEN = 1;
      if (tur === 'kil') D.KIL = 1;
      if (uzak) D.UZAK = 1;
      if (otur) D.OTURT = 1;
      if (ud.maskeT && m.map) D.MASKE = 1;
      if (ud.bolgeT && m.map) D.BOLGE = 1;
      m.defines = D;
      const birim = { ...bir, uMaske: { value: ud.maskeT ?? null }, uBolge: { value: ud.bolgeT ?? null } };
      bagla(m, u, { canli: true, ad: `insan2-${isikli ? 'isik' : elTen ? 'el' : tur}`, birim, tepe: tepe2, parca: isikli ? parcaIsikli : parca2(tur) });
      const im = new T.InstancedMesh(g, m, n);
      im.instanceMatrix = o.mat;
      im.onBeforeRender = pozYaz;
      im.count = 0;
      im.frustumCulled = false;
      im.receiveShadow = true;
      im.castShadow = d < 3 && tur !== 'kil';
      if (im.castShadow) {
        const dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
        dm.defines = { ...dm.defines, ...(otur ? { OTURT: 1 } : {}) };
        dm.customProgramCacheKey = () => 'sahne3|insan2-derin';
        dm.onBeforeCompile = (s) => {
          Object.assign(s.uniforms, { uZaman: u.uZaman }, birim);
          s.vertexShader = tepe2(s.vertexShader);
        };
        im.customDepthMaterial = dm;
        this.at.push(() => dm.dispose());
      }
      this.at.push(() => {
        m.dispose();
        g.dispose();
        im.dispose();
      });
      o.mesh.push(im);
      this.kok.add(im);
    }
    return o;
  }
  /** Bu eşyayı taşıyanların avucu yerden ortalama ne kadar yukarıda (direğin alt ucu yere değsin). */
  private elBoyu(id: string, K: Kafes, e: 0 | 1) {
    const m = new T.Matrix4();
    const v = new T.Vector3();
    let top = 0;
    let n = 0;
    for (const { q, y } of this.kisiler) {
      if (y.kafes !== K || (q.aks !== id && y.esya !== id)) continue;
      for (const s of y.klip.get(q.yap) ?? [])
        for (let i = 0; i < s.n; i += 6) {
          top += v.copy(K.tutus[e]!.o).applyMatrix4(K.oku(this.tablo, s.bas + i, e ? NO.hand_l! : NO.hand_r!, m)).y - (s.hiz ? 0.04 : 0);
          n++;
        }
    }
    return n ? top / n : 1.15;
  }
  /** Eşya tutuş çerçevesine oturur: +y sap boyunca başparmağa, +z parmakların gösterdiği yöne. Baştaki eski eşyalar yeni kafaya göre. */
  private aksGeo(A0: AksesuarTanim, ad: string, K: Kafes, elBoy: number): Dilim[] {
    // Sahne başlıkları eski figürlerin kavuğu, fesi üstüne göre ayarlanmıştı: yeni başın tepesine göre yeri ve ölçeği ayrıca yazılı (denetim: basesya.mjs)
    const yk = A0.k ?? A0.sekil ?? '';
    const A: AksesuarTanim = A0.kemik === 'bas' && yk in BAS_YERI ? { ...A0, ...(BAS_YERI as unknown as Record<string, Partial<AksesuarTanim>>)[yk] } : A0;
    const b = K.beden;
    const H = b.H;
    const el = A.kemik === 'elSag' ? 0 : A.kemik === 'elSol' ? 1 : -1;
    const kemik = el === 0 ? NO.hand_r! : el === 1 ? NO.hand_l! : A.kemik === 'bas' ? NO.head! : NO.spine_02!;
    const M = new T.Matrix4();
    let ol = A.olcek ?? 1;
    const s = tutusSinifi(`${ad} ${A.sekil ?? A.k ?? ''}`, A.kemik);
    if (el >= 0) {
      const g = K.tutus[el]!;
      if (s.dik) M.makeTranslation(g.o.x, g.o.y, g.o.z);
      else {
        const x = g.sap.clone().cross(g.ileri).normalize();
        M.makeBasis(x, g.sap, x.clone().cross(g.sap)).setPosition(g.o);
      }
    } else if (A.kemik === 'bas') {
      // Eski figürlerin kafası (0,155 m) yenisinden geniştir
      M.makeTranslation(0, b.tepe, b.basOrta ?? 0);
      ol *= (b.basEn + 0.012) / 0.155;
    } else M.makeTranslation(0, (A.kemik === 'sirt' ? 0.72 : 0.68) * H, A.kemik === 'sirt' ? -0.1 * H : 0.08 * H);
    const P = A.sekil ? aksesuarSekli(EL_SEKIL[A.sekil] ?? A.sekil, A.renk) : (this.aksModel.get(ad) ?? []);
    if (s.yer) {
      // Dik duran eşyanın yeri biçiminden bulunur: eski figürün eline göre verilmiş kaydırma yerine kulpu, altı ya da ucu ölçülür
      const k = new T.Box3();
      const R = new T.Matrix4().makeRotationFromEuler(new T.Euler(...((A.don ?? [0, 0, 0]).map((v) => (v * Math.PI) / 180) as V3))).scale(new T.Vector3(ol, ol, ol));
      for (const { geo } of P) {
        geo.computeBoundingBox();
        k.union(geo.boundingBox!.clone().applyMatrix4(R));
      }
      const o = k.getCenter(new T.Vector3());
      if (s.yer === 'asili') M.multiply(new T.Matrix4().makeTranslation(0, 0.008 - k.max.y, 0));
      else if (s.yer === 'ustunde') M.multiply(new T.Matrix4().makeTranslation(-o.x + (el ? -0.05 : 0.05), 0.03 - k.min.y, 0.1 - o.z));
      else if (s.yer === 'icinde') M.multiply(new T.Matrix4().makeTranslation(-o.x, -o.y, -o.z));
      else if (s.yer === 'baston') M.multiply(new T.Matrix4().makeScale(1, T.MathUtils.clamp(elBoy / -k.min.y, 0.8, 1.3), 1));
      else M.multiply(new T.Matrix4().makeTranslation(0, -elBoy - k.min.y, 0));
    } else M.multiply(new T.Matrix4().makeTranslation(...(A.yer ?? [0, 0, 0])));
    M      .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(...((A.don ?? [0, 0, 0]).map((v) => (v * Math.PI) / 180) as V3))))
      .multiply(new T.Matrix4().makeScale(ol, ol, ol));
    return P.map(({ geo, mat }) => {
      const g = geo.clone();
      for (const k of ['position', 'normal']) {
        const a = g.attributes[k]!;
        const f = new Float32Array(a.count * 3);
        for (let i = 0; i < a.count; i++) f.set([a.getX(i), a.getY(i), a.getZ(i)], 3 * i);
        g.setAttribute(k, new T.BufferAttribute(f, 3));
      }
      g.applyMatrix4(M);
      const n = g.attributes.position!.count;
      const B = new Uint8Array(n * 4);
      const W = new Uint8Array(n * 4);
      for (let i = 0; i < n; i++) {
        B[4 * i] = kemik;
        W[4 * i] = 255;
      }
      g.setAttribute('_kemik', new T.BufferAttribute(B, 4));
      g.setAttribute('_agirlik', new T.BufferAttribute(W, 4, true));
      this.at.push(() => g.dispose());
      return { geo: g, mat, tur: 'esya' as const };
    });
  }

  /** `hareket` komutu: kişinin klibi, hızı, elleri. */
  klipYaz(q: KisiOrtak, hedef: [number, number, number, number], yap: Yap, gecikme: number, zaman: number, ilk = false) {
    const y = q.yn!;
    const L = y.klip.get(yap) ?? y.klip.get('dur')!;
    const s = L[y.sira % L.length]!;
    const gez = s.hiz > 0;
    y.s2 = y.s ?? s;
    y.s = s;
    hedef[0] = s.bas;
    hedef[1] = s.dongu ? s.n : -s.n;
    const r = karma(y.tohum * 31 + 7);
    hedef[2] = gez ? q.hiz / (s.hiz * s.sn * q.olcek) : 1 / (s.sn * (0.85 + 0.3 * r));
    const evre = karma(y.tohum * 57 + 11);
    hedef[3] = !s.dongu ? zaman + gecikme : ilk ? -evre / hedef[2] : zaman - evre * (gez ? 1 : 0.4) - gecikme;
    y.elOnce = ilk ? s.el : y.el;
    const izle = ELI_IZLE.test(s.ad) ? 1 : 0;
    y.izle = [ilk ? izle : y.izle[1], izle];
    y.el = s.el;
    for (const p of y.parca) {
      elYaz(p.tip, y.el, y.elOnce);
      p.tip[3] = ((p.tip[3]! & ~8) | (s.konus && !y.at.dinle ? 8 : 0)) >>> 0;
    }
  }
  /** Yerinde duran kişi arada bir ağırlığını değiştirir: aynı hareketi dakikalarca yinelemez. */
  degis(q: KisiOrtak, dt: number, zaman: number) {
    const y = q.yn!;
    if (y.gecis < 1) y.gecis = Math.min(1, y.gecis + dt * 4);
    const L = y.klip.get(q.yap);
    if (!L || L.length < 2 || !y.s?.dongu || y.s.hiz > 0 || (y.sonraki -= dt) > 0 || q.kar < 1) return;
    y.sonraki = 9 + 12 * karma(y.tohum + Math.floor(zaman));
    y.sira++;
    q.klip2 = [...q.klip];
    this.klipYaz(q, q.klip, q.yap, 0, zaman);
    q.kar = 0;
    q.karHiz = 1 / 0.9;
  }
  /** Karenin başı: kamera sıçradıysa (plan kesmesi) düzeyler beklemeden değişir. */
  basla(kam: T.PerspectiveCamera) {
    this.kamera = kam;
    for (const C of this.cizimler.values()) for (const z of C) if (z) z.n = 0;
    this.anlik = !this.kamOnce || this.kamOnce.distanceToSquared(kam.position) > 1.5;
    (this.kamOnce ??= new T.Vector3()).copy(kam.position);
  }
  /** Görünen kişiyi düzeyine yazar. `d`: görüş açısına göre düzeltilmiş uzaklık. */
  koy(q: KisiOrtak, d: number, olcum: number) {
    const y = q.yn!;
    let h = 0;
    while (h < 3 && d > UZAK[h]! * olcum * (y.duz > h || y.duz < 0 ? 1 : 1.1)) h++;
    h = Math.max(this.kay, h);
    if (h !== y.duz) {
      y.once = y.duz;
      y.duz = h;
      y.gecis = this.anlik || y.once < 0 || !y.gordu || Math.abs(y.once - h) > 1 ? 1 : 0;
    }
    y.gordu = true;
    const co = Math.cos(q.r) * q.olcek;
    const si = Math.sin(q.r) * q.olcek;
    const w = q.kar * q.kar * (3 - 2 * q.kar);
    const ton = y.ton;
    const k1 = y.s ? y.s.n + 1 : 0;
    const k2 = y.s2 ? y.s2.n + 1 : 0;
    const yaz = (p: KisiParca, z: Ciz | null | undefined, f: number) => {
      if (!z) return;
      const i = z.n;
      if (i * 16 >= z.mat.array.length) return;
      z.n++;
      (z.mat.array as Float32Array).set([co, 0, -si, 0, 0, q.olcek, 0, 0, si, 0, co, 0, q.x, q.y, q.z, 1], i * 16);
      const a = z.klip.array as Float32Array;
      const b = z.klip2.array as Float32Array;
      a.set(q.klip, i * 4);
      b.set(q.klip2, i * 4);
      if (p.ikinci) {
        a[i * 4]! += k1;
        b[i * 4]! += k2;
      }
      (z.ek.array as Float32Array).set([w, f, ton, y.izle[0] + (y.izle[1] - y.izle[0]) * w], i * 4);
      (z.tip.array as Uint32Array).set(p.tip, i * 4);
      if (z.otur && p.otur) (z.otur.array as Float32Array).set(p.otur, i * 4);
    };
    for (const p of y.parca) {
      if (d > p.enCok) continue;
      const z = p.ciz[y.duz];
      const e = y.gecis < 1 ? p.ciz[y.once] : null;
      if (e && e !== z) {
        yaz(p, z, Math.max(0.001, y.gecis));
        yaz(p, e, -Math.max(0.001, y.gecis));
      } else yaz(p, z, 1);
    }
  }
  /** Karenin sonu: yazılan örnekler ekran kartına gider. */
  bitir() {
    if (this.konuklar && this.kamera) this.konuklar(this.kamera);
    const gor = new Set<Ciz>();
    for (const C of this.cizimler.values())
      for (const z of C) {
        if (!z || gor.has(z)) continue;
        gor.add(z);
        for (const m of z.mesh) {
          m.count = z.n;
          m.visible = z.n > 0;
        }
        if (!z.n) continue;
        for (const a of [z.mat, z.klip, z.klip2, z.ek, z.tip, z.otur]) {
          if (!a) continue;
          a.clearUpdateRanges();
          a.addUpdateRange(0, z.n * a.itemSize);
          a.needsUpdate = true;
        }
      }
  }
  birak() {
    for (const f of this.at) f();
    this.at = [];
    this.tablo?.tex.dispose();
    this.kok.clear();
  }
}
