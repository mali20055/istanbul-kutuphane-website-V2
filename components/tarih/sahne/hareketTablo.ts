// Sahne dosyalarındaki 14 `yap` adının yeni kliplere karşılığı (klipler: hareket.json). Aynı öbekte herkes aynı hareketi
// yapmasın diye her yap birden çok klip taşır; kişi başına seçim tohuma bağlıdır, her girişte aynı kalır.
import type { Yap } from './tipler';

export type Oturus = 'bagdas' | 'sandalye' | 'diz';
export type Din = 'islam' | 'hiristiyan';
export interface Secenek {
  k: string;
  /** Ağırlık (varsayılan 1) */
  a?: number;
  cins?: 'e' | 'k';
  yas?: 'yasli';
  din?: Din;
  /** Elde bu eşyalardan biri varken seçilir; yokken hiç seçilmez */
  esya?: RegExp;
}
export interface KisiBilgi {
  cinsiyet?: 'e' | 'k';
  yas?: 'genc' | 'orta' | 'yasli' | 'cocuk';
  din?: Din | null;
  /** Aksesuar adı (mizrak, kova, tufek…) */
  esya?: string | null;
  oturus?: Oturus | null;
  /** `is` öbeğinde yalnız bir kişi konuşur, ötekiler dinler */
  dinleyen?: boolean;
  /** Kavga, vaaz, meddah: geniş kol hareketi */
  hararetli?: boolean;
  tohum: number;
}
const s = (k: string, a = 1, o: Omit<Secenek, 'k' | 'a'> = {}): Secenek => ({ k, a, ...o });

export const HAREKET_TABLOSU: Record<Yap, Secenek[]> = {
  dur: [
    s('dur-zincir-a', 3), s('dur-zincir-b', 3), s('dur-zincir-c', 2, { cins: 'e' }), s('dur-zincir-d', 2, { cins: 'e' }), s('dur-agirlik', 3), s('dur-a', 2), s('dur-b', 2, { cins: 'e' }), s('dur-f', 1), s('dur-bak', 1),
    s('dur-gururlu', 1, { cins: 'e' }), s('dur-gobekli', 1, { cins: 'e' }), s('dur-el-arkada', 1, { cins: 'e' }), s('dur-kol-kavusuk', 1, { cins: 'e' }),
    s('dur-zincir-kadin-a', 6, { cins: 'k' }), s('dur-zincir-kadin-b', 6, { cins: 'k' }), s('dur-kadin-a', 2, { cins: 'k' }), s('dur-zincir-kadin-c', 6, { cins: 'k' }),
    s('dur-zincir-yasli', 8, { yas: 'yasli' }), s('dur-yasli', 4, { yas: 'yasli' }), s('dur-baston', 9, { esya: /baston|asa/ }),
  ],
  is: [
    s('sohbet-a', 3, { cins: 'e' }), s('sohbet-b', 3, { cins: 'e' }), s('sohbet-c', 3, { cins: 'e' }), s('sohbet-d', 3, { cins: 'e' }), s('konus-d', 2, { cins: 'e' }), s('sohbet-kadin', 1, { cins: 'k' }),
    s('tezgah-doku', 9, { esya: /tezgah/ }), s('boya', 9, { esya: /firca/ }),
  ],
  yuru: [
    s('yuru-a', 2, { cins: 'e' }), s('yuru-b', 3, { cins: 'e' }), s('yuru-c', 3, { cins: 'e' }), s('yuru-d', 3, { cins: 'e' }), s('yuru-e', 3, { cins: 'e' }), s('yuru-f', 2, { cins: 'e' }), s('yuru-agirbasli', 2, { cins: 'e' }), s('yuru-gururlu', 1, { cins: 'e' }), s('yuru-gobekli', 1, { cins: 'e' }), s('yuru-el-arkada', 1, { cins: 'e' }),
    s('yuru-kadin', 4, { cins: 'k' }), s('yuru-kadin-b', 4, { cins: 'k' }), s('yuru-yasli', 9, { yas: 'yasli' }), s('yuru-baston', 9, { esya: /baston|asa/ }),
    s('yuru-mizrak', 9, { esya: /mizrak|sancak-kucuk|asa-uzun/ }), s('yuru-sancakli', 9, { esya: /sancak|bayrak|labarum/ }), s('yuru-kalkan', 9, { esya: /kalkan/ }), s('yuru-kutu', 9, { esya: /kutu|sandik|sepet|tepsi/ }),
    s('yuru-sirt-yuk', 9, { esya: /kufe|sirt|cuval/ }), s('yuru-omuz-yuk', 9, { esya: /omuz|amfora|kutuk/ }), s('yuru-mum', 9, { esya: /mum|buhur/ }), s('yuru-at-cek', 9, { esya: /dizgin|yular/ }), s('yuru-sedye', 9, { esya: /sedye|teskere/ }),
  ],
  kos: [s('kos-a', 2), s('kos-b', 1, { cins: 'e' }), s('kos-c', 2, { cins: 'e' })],
  alkis: [s('alkis-1', 2), s('alkis-2', 2), s('alkis-3', 2), s('alkis-4', 2), s('sevin-1', 1, { cins: 'e' }), s('sevin-2', 1, { cins: 'e' }), s('sevin-3', 1, { cins: 'e' }), s('sevin-4', 1), s('tezahurat', 1, { cins: 'e' })],
  cek: [s('halat-cek', 3), s('halat-cek-b', 2)],
  vur: [s('vur-a', 2), s('ors-dov', 1), s('davul', 9, { esya: /davul/ }), s('balta', 9, { esya: /balta|nacak/ }), s('keski-diz', 9, { esya: /keski|murc|tokmak/ })],
  kurek: [s('kurek')],
  nisan: [s('ok-at', 1, { esya: /yay|ok/ }), s('tufek-nisan', 1, { esya: /tufek|arkebuz|arbalet/ }), s('ok-at', 1)],
  dua: [s('dua-el-ac', 2, { din: 'islam' }), s('namaz-kiyam', 2, { din: 'islam' }), s('istavroz', 2, { din: 'hiristiyan' }), s('orans', 1, { din: 'hiristiyan' }), s('diz-dua', 1, { din: 'hiristiyan' }), s('kol-kavustur', 1)],
  dovus: [s('kilic-a'), s('kilic-b'), s('kilic-c'), s('mizrak-sapla', 9, { esya: /mizrak|kargi|harbe/ })],
  dus: [s('dus-arka'), s('dus-vurul')],
  egil: [s('tohum-ek'), s('hasat'), s('sandik-ac'), s('diz-onar')],
  tut: [s('silah-tut'), s('mizrak-nobet', 9, { esya: /mizrak|kargi|harbe|teber/ }), s('fener-tut', 9, { esya: /fener|mesale|kandil|lamba/ }), s('sancak-tut', 9, { esya: /sancak|bayrak|labarum/ }), s('dur-kalkan', 9, { esya: /kalkan/ })],
};
/** `is` öbeğinde konuşmayanlar */
export const DINLE: Secenek[] = [s('dinle-a', 2), s('dinle-b', 2), s('dinle-c', 2, { cins: 'e' }), s('dinle-kadin', 9, { cins: 'k' })];
/** Kavga, vaaz, meddah */
export const HARARETLI: Secenek[] = [s('konus-a'), s('konus-c'), s('konus-e'), s('konus-f'), s('tartis-a')];
/** Oturanlar: bacaklar oturan gövdenin kendi duruşunda kalır, klipten yalnız belden yukarısı alınır (PLAN §2.5). */
export const OTURAN_TABLOSU: Record<Oturus, Partial<Record<Yap, Secenek[]>>> = {
  bagdas: {
    dur: [s('bagdas-dinle', 3), s('bagdas', 2), s('bagdas-kahve', 9, { esya: /fincan|kahve/ }), s('bagdas-tespih', 9, { esya: /tespih/ })],
    is: [s('bagdas-sohbet-a', 2), s('bagdas-sohbet-b', 2), s('bagdas-yaz', 9, { esya: /kalem|kitap|tomar|levha/ }), s('bagdas-saz', 9, { esya: /saz|ud|tanbur/ }), s('bagdas-davul', 9, { esya: /davul|daire|def|kudum/ })],
    tut: [s('bagdas-kahve', 1, { esya: /fincan|kahve/ }), s('bagdas-tespih', 1, { esya: /tespih/ }), s('bagdas-dinle')],
  },
  sandalye: {
    kurek: [s('kurek')],
    dur: [s('otur-dinle', 3), s('otur-duz', 2), s('otur-a', 1), s('otur-ic', 9, { esya: /fincan|kahve|kadeh/ }), s('otur-oku', 9, { esya: /kitap|gazete/ }), s('otur-tespih', 9, { esya: /tespih/ })],
    // Ayakta klipten yalnız gövde ve kollar alınır: oturan seyirci yerinden kalkmadan alkışlar
    alkis: [s('alkis-1', 2), s('alkis-2', 2), s('alkis-3', 2), s('alkis-4', 2), s('tezahurat', 1, { cins: 'e' }), s('otur-dinle', 2)],
    is: [s('otur-sohbet-a', 2), s('otur-sohbet-b', 2), s('otur-yaz', 9, { esya: /kalem|tomar|defter/ })],
    tut: [s('otur-ic', 1, { esya: /fincan|kahve|kadeh/ }), s('otur-tespih', 1, { esya: /tespih/ }), s('otur-dinle')],
  },
  diz: { dur: [s('diz-dua')], dua: [s('diz-dua', 1, { din: 'hiristiyan' }), s('namaz-oturus', 1, { din: 'islam' })], is: [s('diz-onar')] },
};

/** Kişiye klip seçer. `var_` pakette bulunmayan klibi eler (yoksa hepsi var sayılır). Uyan yoksa `dur-a`. */
export function klipSec(yap: Yap, o: KisiBilgi, var_: (k: string) => boolean = () => true): string {
  const ot = o.oturus ? OTURAN_TABLOSU[o.oturus] : null;
  const L = ot ? (o.dinleyen ? ot.dur : undefined) ?? ot[yap] ?? ot.dur! : yap === 'is' && o.dinleyen ? DINLE : yap === 'is' && o.hararetli ? HARARETLI : HAREKET_TABLOSU[yap];
  const uyar = (q: Secenek) =>
    var_(q.k) && (!q.cins || q.cins === (o.cinsiyet ?? 'e')) && (!q.yas || q.yas === o.yas) && (!q.din || q.din === o.din) && (!q.esya || (!!o.esya && q.esya.test(o.esya)));
  let U = L.filter(uyar);
  const esyali = U.filter((q) => q.esya);
  const yasli = U.filter((q) => q.yas);
  if (esyali.length) U = esyali;
  else if (yasli.length) U = yasli;
  if (!U.length) return ot ? (ot.dur?.[0]?.k ?? 'dur-a') : 'dur-a';
  const top = U.reduce((t, q) => t + (q.a ?? 1), 0);
  let r = ((Math.imul(o.tohum + 1, 2654435761) >>> 0) / 4294967296) * top;
  for (const q of U) if ((r -= q.a ?? 1) < 0) return q.k;
  return U[U.length - 1]!.k;
}
