// Zaman şehrinin olayları ve kartları (Faz 7, K-68): kaydırıcının altındaki olay listesi (3B'nin HTML ikizi; ekran
// okuyucu ve 3B açılmayan cihaz için) ve sahnede dokunulan nesnenin kartı. Her olay bir yıla ve bir karta bağlı.
import type { Card } from './kanit';
import { YAPILAR, halAt, halKarti, yapiAl } from './haller';
import { SUR_YILLARI, type KiyiParcasi } from './katmanlar';
import { EK_YAPILAR, EMILME, IZLER, SIRALAR, YANGINLAR, ZAMAN_SON, ekYapiKarti, evreKarti, surKarti, type Iz } from './zaman';
import { SAHNE_1453 } from './sahne1453';

export type OlayTuru = 'evre' | 'yangin' | 'yapi' | 'kiyi' | 'sur';

export type Olay = { yil: number; tur: OlayTuru; ad: string; kart: string | null };

export const OLAY_TURU_ADI: Record<OlayTuru, string> = {
  evre: 'Yerleşim',
  yangin: 'Yangın',
  yapi: 'Yapı',
  kiyi: 'Kıyı',
  sur: 'Sur',
};

const SUR_ADI: Record<string, string> = {
  kara_ic: 'Kara surları (iç sur)',
  kara_dis: 'Kara surları (dış sur ve hendek)',
  blakherna: 'Blakherna surları',
  deniz: 'Deniz surları',
  galata: 'Galata surları',
};

const TUR_SIRA: Record<OlayTuru, number> = { yangin: 0, kiyi: 1, sur: 2, yapi: 3, evre: 4 };

/** Bütün olaylar, yıla göre sıralı (aynı yılda yangın önce). */
/** Kıyı olayının adı: “Yenikapı dolgusu dolgusu” gibi tekrarlara düşmeden. */
export function kiyiOlayAdi(p: { ad: string; tur: string }): string {
  if (p.tur === 'liman') return `${p.ad} doldu, karaya döndü`;
  return /dolgusu$/u.test(p.ad) ? `${p.ad} yapıldı` : `${p.ad} doldurularak genişledi`;
}

export function zamanOlaylari(parcalar: readonly Pick<KiyiParcasi, 'id' | 'ad' | 'tur' | 'karaYili'>[]): Olay[] {
  const out: Olay[] = [];
  for (const s of SIRALAR) for (const e of s.evreler) out.push({ yil: e.yil, tur: 'evre', ad: `${s.ad}: ${e.ad}`, kart: `evre:${e.id}` });
  for (const f of YANGINLAR) out.push({ yil: f.yil, tur: 'yangin', ad: f.ad, kart: `yangin:${f.id}` });
  for (const y of YAPILAR) {
    if (y.sinif) continue;
    y.haller.forEach((h, i) => {
      const prev = y.haller[i - 1];
      // biçimi çizilmeyen hâl (yok, yıkıldı) olay olarak kalır; kartı yapının o yıldaki kartı
      out.push({ yil: h.yil, tur: 'yapi', ad: `${y.ad}: ${h.ad}`, kart: h.uret || prev?.uret ? `yapi:${y.id}` : null });
    });
    if (y.son !== undefined) out.push({ yil: y.son, tur: 'yapi', ad: `${y.ad} ortadan kalktı`, kart: null });
  }
  for (const e of EK_YAPILAR) {
    const c = SAHNE_1453.cards[e.id];
    if (c) out.push({ yil: c.period.from, tur: 'yapi', ad: c.name, kart: `ek:${e.id}` });
  }
  for (const p of parcalar)
    if (p.karaYili != null) out.push({ yil: p.karaYili, tur: 'kiyi', ad: kiyiOlayAdi(p), kart: null });
  for (const [k, [from, to]] of Object.entries(SUR_YILLARI)) {
    const ad = SUR_ADI[k] ?? k;
    out.push({ yil: from, tur: 'sur', ad: `${ad} yapıldı`, kart: `sur:${k}` });
    if (to != null) out.push({ yil: to, tur: 'sur', ad: `${ad} yıkılmaya başladı`, kart: null });
  }
  return out.sort((a, b) => a.yil - b.yil || TUR_SIRA[a.tur] - TUR_SIRA[b.tur]);
}

/** Yılda ya da hemen öncesinde olan son olay (kaydırıcının altındaki satır). */
export function sonOlay(olaylar: readonly Olay[], yil: number): Olay | null {
  let o: Olay | null = null;
  for (const x of olaylar) {
    if (x.yil > yil) break;
    o = x;
  }
  return o;
}

/** Yangının kartı: yanan alanın yeri temsilî (tariften elips), yeniden kurulan evler sınıf kartı. */
export function yanginKarti(id: string): Card | null {
  const f = YANGINLAR.find((x) => x.id === id);
  if (!f) return null;
  const yuzde = Math.round(f.yeniden * 100);
  return {
    id: `yangin:${f.id}`,
    name: f.ad,
    period: { from: f.yil, to: Math.min(ZAMAN_SON, f.yil + EMILME) },
    state: 'yeni',
    claims: [
      { aspect: 'yer', level: 'temsilî', sources: f.kaynaklar, why: 'Yanan alan, kaynaklardaki tariften kabaca bir elips; sınırı kesin değil.' },
      { aspect: 'biçim', level: 'temsilî', sources: f.kaynaklar, why: `Yanan evlerin yaklaşık %${yuzde}’i yeniden kuruldu; yeni evler dönemin stil karışımıyla.` },
    ],
    summary: f.ozet,
    isClass: true,
    origin: { method: 'kuralla', tool: 'lib/tarih3d/zamanUret.ts' },
  };
}

/** Kayıp yapının izinin kartı: yeri yapının kartından, biçimi bilinmiyor (kontur yalnız yeri gösterir). */
export function izKarti(iz: Iz): Card | null {
  const y = yapiAl(iz.yapi);
  if (!y || !y.haller[iz.hal]) return null;
  const hal = halKarti(y, iz.hal);
  const yer = hal.claims.find((c) => c.aspect === 'yer');
  return {
    id: `iz:${iz.id}`,
    name: iz.ad,
    period: { from: iz.from, to: iz.to },
    state: 'harabe',
    claims: [
      { aspect: 'yer', level: yer?.level ?? 'güçlü tahmin', sources: yer?.sources ?? [], why: 'Yapının bulunduğu yer.' },
      { aspect: 'biçim', level: 'bilinmiyor', sources: yer?.sources ?? [], why: 'Altın kontur yapının son çizilen kütlesidir; yalnız yerini ve büyüklüğünü gösterir.' },
    ],
    summary: iz.ozet,
    origin: { method: 'kuralla', tool: 'lib/tarih3d/zamanUret.ts' },
  };
}

/**
 * Sahnede dokunulan nesnenin (ya da listedeki olayın) yıldaki kartı. Yapının o yılda hâli yoksa null (yapı henüz
 * yok ya da yıkıldı). Tanınmayan kimlik null.
 */
export function zamanKarti(id: string, yil: number): Card | null {
  const [tur, ad] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)];
  switch (tur) {
    case 'evre':
      for (const s of SIRALAR) {
        const i = s.evreler.findIndex((e) => e.id === ad);
        if (i >= 0) return evreKarti(s, i);
      }
      return null;
    case 'yangin':
      return yanginKarti(ad);
    case 'yapi': {
      const y = yapiAl(ad);
      if (!y) return null;
      const i = halAt(y, Math.round(yil));
      // yılda hâli yoksa (yapıdan önce ya da sonra) en yakın hâlin kartı
      const j = i >= 0 ? i : Math.round(yil) < y.haller[0].yil ? 0 : y.haller.length - 1;
      return { ...halKarti(y, j), id: `yapi:${y.id}` };
    }
    case 'ek':
      return ekYapiKarti(ad);
    case 'sur':
      return surKarti(ad);
    case 'iz': {
      const iz = IZLER.find((z) => z.id === ad);
      return iz ? izKarti(iz) : null;
    }
    default:
      return null;
  }
}
