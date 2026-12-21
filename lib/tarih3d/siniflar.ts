// Sınıf örnekleri (Faz 6, K-67): şehirde binlerce kez tekrarlanan sıradan yapılar, vitrinde dönem dönem.
// Simge yapılardan (haller.ts, YAPILAR) ayrı tutulur: şehir sahneleri bunları bir yere koymaz, yalnız vitrin gösterir.
// “Sıradan ev” bir sokağın beş evlik kısa bir sırası; “Mahalle dokusu” aynı kuralla (lib/tarih3d/doku.ts) düz bir
// zeminde üretilmiş ~190 m’lik bir mahalle. İkisinin de yeri temsilî: belli bir sokak değil, dönemin örneğidir.
import type { BufferGeometry } from 'three';
import type { Claim } from './kanit';
import type { YapiHal, YapiTanim } from './haller';
import { DOKU_DONEMLERI, KONUT_STILLERI, nominal, type DokuDonemi, type KonutTuru } from './konut';
import { dokuKutlesi } from './konutKit';
import { DOKU_STRIDE, dokuUret } from './doku';

/** Sıradaki evin cephesi, nominal cepheye oran (aynı genişlikte evler dizisi yapay görünür). */
const SIRA_ORAN = [1, 0.9, 1.08, 0.95, 1.04, 0.92];

/**
 * Bir sokak sırası: evler yan yana (yerel x), önleri yerel +z’ye (sokağa) bakar. Aralık stilin `ara` aralığının
 * ortası; bitişik nizamda 0.
 */
export function siraKutlesi(turler: readonly KonutTuru[]): BufferGeometry {
  const genis = turler.map((t, i) => nominal(KONUT_STILLERI[t]).w * SIRA_ORAN[i % SIRA_ORAN.length]);
  const ara = turler.map((t) => {
    const [a, b] = KONUT_STILLERI[t].ara;
    return (a + b) / 2;
  });
  let toplam = genis.reduce((s, w) => s + w, 0);
  for (let i = 0; i + 1 < turler.length; i++) toplam += Math.max(ara[i], ara[i + 1]);
  const evler: Partial<Record<KonutTuru, number[]>> = {};
  let x = -toplam / 2;
  turler.forEach((t, i) => {
    const s = KONUT_STILLERI[t];
    const { d } = nominal(s);
    const w = genis[i];
    // önler aynı hizada: evin derinliği ne olursa olsun ön yüzü z = 0'da
    (evler[t] ??= []).push(x + w / 2, 0, -d / 2, 0, w / nominal(s).w, 1, 1, i / turler.length);
    x += w + (i + 1 < turler.length ? Math.max(ara[i], ara[i + 1]) : 0);
  });
  return dokuKutlesi(Object.fromEntries(Object.entries(evler).map(([k, v]) => [k, new Float32Array(v)])), DOKU_STRIDE);
}

/** Mahalle örneğinin yarıçapı (m) ve sık dokudaki hedef ev sayısı. */
export const MAHALLE_R = 95;
const MAHALLE_N = 230;

/**
 * Bir dönemin mahalle dokusu: düz zeminde, merkezden seyrelmeden. Sokak ağı her dönemde aynı tohumla kurulur; sıklık ve
 * karışım dönemden gelir. `seyreklik` verilmezse dönemin sıklığından.
 */
export function mahalleKutlesi(d: DokuDonemi, o: { seyreklik?: number; tohum?: number } = {}) {
  const sonuc = dokuUret({
    tohum: o.tohum ?? 1453,
    bolgeler: [{ x: 0, z: 0, r: MAHALLE_R, n: Math.round(MAHALLE_N * d.siklik), aci: 20, karisim: d.karisim, dusus: 0.5, seyreklik: o.seyreklik ?? Math.max(0, 1 - d.siklik) }],
    uygun: () => true,
    sokak: 4,
  });
  return { geo: dokuKutlesi(sonuc.evler, DOKU_STRIDE), sonuc };
}

const donem = (id: string) => {
  const d = DOKU_DONEMLERI.find((x) => x.id === id);
  if (!d) throw new Error(`siniflar: dönem yok: ${id}`);
  return d;
};

// Sıradan evin kartı sınıf kartıdır: yer iddiası yok (belli bir sokak değil). Mahallenin yeri temsilî.
const ornekYer: Claim = { aspect: 'yer', level: 'temsilî', sources: ['a07'], why: 'Belli bir mahalle değil; dönemin sıradan bir mahallesinden örnek.' };
const kuralPlan = (sources: string[], why: string): Claim => ({ aspect: 'plan', level: 'temsilî', sources, why });

const EV: YapiTanim = {
  id: 'sirada-ev',
  ad: 'Sıradan ev',
  sinif: true,
  // Yalnız etiket: sınıf örneğinin belli bir yeri yok (Zeyrek yamacı, sıra evlerin bugün de görüldüğü yer).
  lat: 41.0195,
  lon: 28.9545,
  bearing: 180,
  kamera: 200,
  haller: [
    {
      yil: 1000,
      yaklasik: true,
      ad: 'Orta Bizans sırası',
      durum: 'bakımlı',
      ozet: 'Tek katlı yığma evler, aralarında Zenon yasasının istediği on iki ayaklık (~3,6 m) boşluk; varlıklının evi avlulu ve iki katlı.',
      claims: [
        { aspect: 'biçim', level: 'temsilî', sources: ['barinma', 'zenon'], why: 'Bizans evinin biçimine doğrudan kaynak yok; kat, çatı ve renk temsilî.' },
        { aspect: 'plan', level: 'güçlü tahmin', sources: ['zenon'], why: 'Evler arası ~3,6 m Zenon yasasından (476–479); uygulandığı yer ve ölçüde tam bilinmiyor.' },
      ],
      uret: () => siraKutlesi(['bizans-tek', 'bizans-avlu', 'bizans-tek', 'bizans-tek', 'bizans-avlu']),
    },
    {
      yil: 1453,
      ad: 'Fetihte: yığma ev ve gurfe',
      durum: 'yıpranmış',
      ozet: 'Fetihten sonraki vakıf kayıtlarında Bizans’tan kalma, çoğu tek katlı yığma evler; bir kısmının damına ahşap bir oda (gurfe) eklenmiş.',
      claims: [
        { aspect: 'biçim', level: 'temsilî', sources: ['barinma'], why: 'Kayıt evin bölümlerini sayar, biçimini çizmez: kütle ve çatı temsilî.' },
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['barinma'], why: 'Çoğunun tek katlı olduğu kayıtlardan; gurfeli olanlar bir buçuk kat.' },
      ],
      uret: () => siraKutlesi(['bizans-tek', 'bizans-gurfe', 'bizans-tek', 'bizans-gurfe', 'bizans-tek']),
    },
    {
      yil: 1550,
      yaklasik: true,
      ad: 'Tek katlı ahşap ev',
      durum: 'yeni',
      ozet: '16. yüzyılda İstanbul evlerinin çoğu tek katlı ve ahşaptı; Bizans’tan kalma yığma evler arada hâlâ kullanılıyordu.',
      claims: [
        { aspect: 'biçim', level: 'temsilî', sources: ['ozkaya'], why: 'Kırma çatı ve saçak sonraki yüzyılların evinden geriye doğru yorum.' },
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['ozkaya'], why: '16. yüzyılda çoğunlukla tek kat (Özkaya, Tanyeli 1996’ya dayanarak).' },
      ],
      uret: () => siraKutlesi(['osmanli-tek', 'osmanli-tek', 'bizans-gurfe', 'osmanli-tek', 'osmanli-tek']),
    },
    {
      yil: 1750,
      ad: 'Çıkmalı iki-üç katlı ev',
      durum: 'yeni',
      ozet: 'Taş zemin katın üstünde ahşap, sokağa doğru 80–100 cm çıkmalı katlar; kırma çatı. Kayıtlarda evlerin %59’u iki, %32’si üç katlı.',
      claims: [
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['cobancaoglu'], why: 'Çıkma 80–100 cm, parsel 5–6 × 8–10 m, iki-dört eğimli çatı: ayakta kalan sıra evlerin ölçümünden.' },
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['ozkaya', 'gencer'], why: 'Kat oranı vakıf kayıtlarından; kat yüksekliği dönemin yapı kurallarındaki sınırdan, ev ev değil.' },
        { aspect: 'malzeme', level: 'güçlü tahmin', sources: ['cobancaoglu', 'gencer'], why: 'Zemin kat taş, üst katlar ahşap; boya rengi temsilî.' },
      ],
      uret: () => siraKutlesi(['osmanli-iki', 'osmanli-uc', 'osmanli-iki', 'osmanli-iki', 'osmanli-uc']),
    },
    {
      yil: 1880,
      ad: 'Kâgir sıra ev',
      durum: 'yeni',
      ozet: '1865 Hocapaşa yangınından sonra yeni yapılarda kâgir istendi: düz cepheli, saçağı kısa, bitişik üç katlı sıra evler ahşapların arasına girdi.',
      claims: [
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['yangin1865', 'cobancaoglu'], why: 'Kâgir sıra evin tipi ayakta örneklerden; bu sıranın oranları temsilî değil, tipin ortası.' },
        { aspect: 'yükseklik', level: 'güçlü tahmin', sources: ['yangin1865'], why: 'Üç kat ve ~3,6 m kat yüksekliği tipin ortası.' },
      ],
      uret: () => siraKutlesi(['kagir-sira', 'kagir-sira', 'osmanli-uc', 'kagir-sira', 'osmanli-iki']),
    },
    {
      yil: 1960,
      yaklasik: true,
      ad: 'Apartman',
      durum: 'yeni',
      ozet: 'Yüzyılın ikinci yarısında ahşap evlerin yerini beş-altı katlı apartmanlar aldı; arada eski bir ev kalır.',
      claims: [
        { aspect: 'biçim', level: 'temsilî', sources: ['a07'], why: 'Apartman kütlesi temsilî; bugünkü şehir gerçek bina izlerinden gelecek.' },
        { aspect: 'yükseklik', level: 'temsilî', sources: ['a07'], why: 'Altı kat temsilî.' },
      ],
      uret: () => siraKutlesi(['apartman', 'osmanli-uc', 'apartman']),
    },
  ],
};

const mahalleHal = (yil: number, d: DokuDonemi, extra: Partial<YapiHal> & Pick<YapiHal, 'ad' | 'ozet' | 'claims' | 'durum'>, seyreklik?: number): YapiHal => ({
  yil,
  uret: () => mahalleKutlesi(d, { seyreklik }).geo,
  ...extra,
});

const MAHALLE: YapiTanim = {
  id: 'mahalle',
  ad: 'Mahalle dokusu',
  sinif: true,
  lat: 41.0195,
  lon: 28.9545,
  bearing: 180,
  kamera: 210,
  haller: [
    mahalleHal(1453, donem('bizans'), {
      ad: 'Kuşatma günlerinde: seyrek Bizans mahallesi',
      durum: 'yıpranmış',
      ozet: 'Clavijo 1403’te sur içini “bostan ve tarlalarla ayrılmış küçük mahalleler” diye anlatır: tek katlı yığma evler, gurfeler, avlulu evler, aralarda bahçe.',
      claims: [
        ornekYer,
        kuralPlan(['clavijo', 'a07'], 'Sokak ağı kuralla üretildi; seyrekliği Clavijo’nun tarifinden.'),
        { aspect: 'biçim', level: 'temsilî', sources: ['barinma', 'zenon'], why: donem('bizans').neden },
      ],
    }),
    mahalleHal(1559, donem('erken-osmanli'), {
      ad: 'Erken Osmanlı mahallesi',
      durum: 'yeni',
      ozet: 'Fetihten sonra şehre yerleştirilen halkla mahalleler sıklaştı. Evlerin çoğu tek katlı ahşap; Bizans’tan kalma yığma evler arada.',
      claims: [ornekYer, kuralPlan(['a07'], 'Sokak ağı kuralla üretildi; çıkmaz sokaklar Osmanlı mahallesinin bilinen özelliği, yerleri temsilî.'), { aspect: 'biçim', level: 'temsilî', sources: ['ozkaya', 'barinma'], why: donem('erken-osmanli').neden }],
    }),
    mahalleHal(1750, donem('osmanli-18'), {
      ad: '18. yüzyıl: iki-üç katlı ahşap',
      durum: 'yeni',
      ozet: 'Kat sayısı belli evlerin %9’u tek, %59’u iki, %32’si üç katlı: mahalle bu oranla kuruldu. Sokaklar dar, evler bitişik.',
      claims: [
        ornekYer,
        kuralPlan(['a07'], 'Sokak ağı kuralla üretildi.'),
        { aspect: 'yükseklik', level: 'belgeli', sources: ['ozkaya'], why: donem('osmanli-18').neden },
        { aspect: 'biçim', level: 'güçlü tahmin', sources: ['cobancaoglu'], why: 'Çıkmalı ahşap ev tipi ayakta örneklerden.' },
      ],
    }),
    mahalleHal(1880, donem('osmanli-19'), {
      ad: 'Yangınlardan sonra: ahşap ve kâgir',
      durum: 'yeni',
      ozet: 'Büyük yangınlardan sonra kâgir yapı yayıldı ama mahallelerin çoğu ahşap kaldı.',
      claims: [ornekYer, kuralPlan(['a07'], 'Sokak ağı kuralla üretildi; yangın sonrası ızgara planlar (Aksaray, Cihangir) burada yok.'), { aspect: 'biçim', level: 'temsilî', sources: ['yangin1865', 'cobancaoglu'], why: donem('osmanli-19').neden }],
    }),
    mahalleHal(1960, donem('cumhuriyet'), {
      ad: 'Apartmanlaşma',
      yaklasik: true,
      durum: 'yeni',
      ozet: 'Ahşap evlerin yerini apartmanlar aldı; aynı sokaklarda daha az ama daha yüksek yapı.',
      claims: [ornekYer, kuralPlan(['a07'], 'Sokak ağı kuralla üretildi.'), { aspect: 'biçim', level: 'temsilî', sources: ['a07'], why: donem('cumhuriyet').neden }],
    }),
  ],
};

/** Vitrinde simge yapılardan sonra gösterilen sınıf örnekleri. */
export const SINIFLAR: readonly YapiTanim[] = [EV, MAHALLE];
