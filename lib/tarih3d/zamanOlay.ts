// Zaman şehrinin olayları ve kartları (Faz 7, K-68): kaydırıcının altındaki olay listesi (3B'nin HTML ikizi; ekran
// okuyucu ve 3B açılmayan cihaz için) ve sahnede dokunulan nesnenin kartı. Her olay bir yıla ve bir karta bağlı.
import type { Card } from './kanit';
import { toXZ } from './geo';
import { YAPILAR, halAt, halKarti, yapiAl } from './haller';
import { SUR_YILLARI, type Halka, type KiyiParcasi } from './katmanlar';
import { EK_YAPILAR, EMILME, ESKI_SURLAR, IZLER, SIRALAR, YANGINLAR, ZAMAN_SON, ekYapiKarti, evreKarti, surKarti, yanginGucu, type Iz } from './zaman';
import { SAHNE_1453 } from './sahne1453';
import { canliKarti } from './canli';
import { BUGUN_DUZEYLERI, BUGUN_GECIS, bugunKarti, type BugunDuzey } from './bugun';

export type OlayTuru = 'evre' | 'yangin' | 'yapi' | 'kiyi' | 'sur';

/** Olayın sahnedeki yeri (yerel düzlem, m) ve kapsadığı yarıçap: listeden seçilince kamera buraya uçar. */
export type OlayYeri = { x: number; z: number; r: number };

export type Olay = { yil: number; tur: OlayTuru; ad: string; kart: string | null; yer: OlayYeri | null };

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

/** Surların kabaca ortası ve boyu (kamera hedefi; çizgiler veride, burada yalnız bakış noktası). */
const SUR_YERI: Record<string, [number, number, number]> = {
  kara_ic: [41.0165, 28.9255, 2800],
  kara_dis: [41.0165, 28.9255, 2800],
  blakherna: [41.0345, 28.9425, 500],
  deniz: [41.0115, 28.958, 3600],
  galata: [41.0255, 28.9745, 650],
};

const TUR_SIRA: Record<OlayTuru, number> = { yangin: 0, kiyi: 1, sur: 2, yapi: 3, evre: 4 };

function yerOf(lat: number, lon: number, r: number): OlayYeri {
  const [x, z] = toXZ(lat, lon);
  return { x, z, r };
}

/** Bölgelerin ev sayısıyla ağırlıklı ortası; yarıçap hepsini kapsar. */
function bolgelerYeri(bs: readonly { lat: number; lon: number; r: number; n: number }[]): OlayYeri | null {
  if (!bs.length) return null;
  const ps = bs.map((b) => ({ ...yerOf(b.lat, b.lon, b.r), n: Math.max(1, b.n) }));
  const W = ps.reduce((a, p) => a + p.n, 0);
  const x = ps.reduce((a, p) => a + p.x * p.n, 0) / W;
  const z = ps.reduce((a, p) => a + p.z * p.n, 0) / W;
  return { x, z, r: Math.max(...ps.map((p) => Math.hypot(p.x - x, p.z - z) + p.r)) };
}

/** Halkaların ortası ve yarıçapı (kıyı parçaları yerel düzlemde). */
function halkalarYeri(hs: readonly Halka[] | undefined): OlayYeri | null {
  const pts = hs?.flat() ?? [];
  if (!pts.length) return null;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of pts) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    z0 = Math.min(z0, z); z1 = Math.max(z1, z);
  }
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2 };
}

/** Kıyı olayının adı: “Yenikapı dolgusu dolgusu” gibi tekrarlara düşmeden. */
export function kiyiOlayAdi(p: { ad: string; tur: string }): string {
  if (p.tur === 'liman') return `${p.ad} doldu, karaya döndü`;
  return /dolgusu$/u.test(p.ad) ? `${p.ad} yapıldı` : `${p.ad} doldurularak genişledi`;
}

/** Bütün olaylar, yıla göre sıralı (aynı yılda yangın önce). */
export function zamanOlaylari(
  parcalar: readonly (Pick<KiyiParcasi, 'id' | 'ad' | 'tur' | 'karaYili'> & { halkalar?: readonly Halka[] })[],
): Olay[] {
  const out: Olay[] = [];
  for (const s of SIRALAR)
    for (const e of s.evreler) out.push({ yil: e.yil, tur: 'evre', ad: `${s.ad}: ${e.ad}`, kart: `evre:${e.id}`, yer: bolgelerYeri(e.bolgeler) });
  for (const f of YANGINLAR)
    out.push({ yil: f.yil, tur: 'yangin', ad: f.ad, kart: `yangin:${f.id}`, yer: yerOf(f.lat, f.lon, Math.max(f.rx, f.rz)) });
  for (const y of YAPILAR) {
    if (y.sinif) continue;
    const yer = yerOf(y.lat, y.lon, y.yaricap ?? 160);
    y.haller.forEach((h, i) => {
      const prev = y.haller[i - 1];
      // biçimi çizilmeyen hâl (yok, yıkıldı) olay olarak kalır; kartı yapının o yıldaki kartı
      out.push({ yil: h.yil, tur: 'yapi', ad: `${y.ad}: ${h.ad}`, kart: h.uret || prev?.uret ? `yapi:${y.id}` : null, yer });
    });
    if (y.son !== undefined) out.push({ yil: y.son, tur: 'yapi', ad: `${y.ad} ortadan kalktı`, kart: null, yer });
  }
  for (const e of EK_YAPILAR) {
    const c = SAHNE_1453.cards[e.id];
    const l = SAHNE_1453.landmarks.find((x) => x.id === e.id);
    if (c) out.push({ yil: c.period.from, tur: 'yapi', ad: c.name, kart: `ek:${e.id}`, yer: l ? yerOf(l.lat, l.lon, 120) : null });
  }
  for (const p of parcalar)
    if (p.karaYili != null) out.push({ yil: p.karaYili, tur: 'kiyi', ad: kiyiOlayAdi(p), kart: null, yer: halkalarYeri(p.halkalar) });
  for (const [k, [from, to]] of Object.entries(SUR_YILLARI)) {
    const ad = SUR_ADI[k] ?? k;
    const sy = SUR_YERI[k];
    const yer = sy ? yerOf(sy[0], sy[1], sy[2]) : null;
    out.push({ yil: from, tur: 'sur', ad: `${ad} yapıldı`, kart: `sur:${k}`, yer });
    if (to != null) out.push({ yil: to, tur: 'sur', ad: `${ad} yıkılmaya başladı`, kart: null, yer });
  }
  for (const e of ESKI_SURLAR) {
    const lat = e.hat.reduce((a, p) => a + p[0], 0) / e.hat.length;
    const lon = e.hat.reduce((a, p) => a + p[1], 0) / e.hat.length;
    const yer = yerOf(lat, lon, e.key === 'konstantin' ? 1800 : 700);
    out.push({ yil: e.from, tur: 'sur', ad: `${e.ad} yapıldı`, kart: `sur:${e.key}`, yer });
    out.push({ yil: e.to, tur: 'sur', ad: e.sonAd, kart: null, yer });
  }
  // bugünkü şehir (Faz 13): yapım yılı değil, veri katmanının değiştiği yıl; yeri şehrin ortası
  out.push({ yil: BUGUN_GECIS, tur: 'yapi', ad: 'Bugünkü şehir: OpenStreetMap bina izleri', kart: 'bugun:doku', yer: yerOf(41.03, 28.985, 6000) });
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

/** Zaman şehrindeki bir simge yapı hâlinin kartı (`yapi:<id>` hâl sırasıyla, `ek:<id>`): kanıt katmanının düzeyi. */
export function yapiHalKarti(id: string, hal: number): Card | null {
  const i = id.indexOf(':');
  const [tur, ad] = [id.slice(0, i), id.slice(i + 1)];
  if (tur === 'ek') return ekYapiKarti(ad);
  if (tur !== 'yapi') return null;
  const y = yapiAl(ad);
  return y && y.haller[hal] ? halKarti(y, hal) : null;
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
    case 'canli':
      return canliKarti(ad, yil);
    case 'bugun':
      return ad === 'doku' ? bugunKarti() : (BUGUN_DUZEYLERI as readonly string[]).includes(ad) ? bugunKarti(ad as BugunDuzey) : null;
    default:
      return null;
  }
}

/**
 * Yılda sahnede duran ve kartı olan nesneler (Faz 11 kart denetimi): çizilen hâli olan simge yapılar, ek yapılar,
 * ayaktaki surlar (eski surlar dahil), her yerleşim sırasının o yılki evresi ve yanan yangın. Kimlikler `zamanKarti`
 * ile açılır.
 */
export function yildakiNesneler(yil: number): string[] {
  const y = Math.round(yil);
  const out: string[] = [];
  for (const yp of YAPILAR) {
    if (yp.sinif) continue;
    const i = halAt(yp, y);
    if (i >= 0 && yp.haller[i].uret) out.push(`yapi:${yp.id}`);
  }
  for (const e of EK_YAPILAR) {
    const c = SAHNE_1453.cards[e.id];
    if (c && c.period.from <= y) out.push(`ek:${e.id}`);
  }
  for (const [k, [from, to]] of Object.entries(SUR_YILLARI)) if (y >= from && (to == null || y < to)) out.push(`sur:${k}`);
  for (const e of ESKI_SURLAR) if (y >= e.from && y < e.to) out.push(`sur:${e.key}`);
  // kayıp yapıların izleri (altın kontur; kanıt katmanında “bilinmiyor”: biçimi değil yalnız yeri ve büyüklüğü)
  for (const iz of IZLER) if (y >= iz.from && y <= iz.to && izKarti(iz)) out.push(`iz:${iz.id}`);
  for (const s of SIRALAR) {
    let son: (typeof s.evreler)[number] | null = null;
    for (const e of s.evreler) if (e.yil <= y) son = e;
    if (son && son.bolgeler.length) out.push(`evre:${son.id}`);
  }
  const { yangin, guc } = yanginGucu(y);
  if (yangin && guc > 0) out.push(`yangin:${yangin.id}`);
  if (y >= BUGUN_GECIS) out.push('bugun:doku');
  return out;
}
