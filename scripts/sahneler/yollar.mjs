// Kaynak depoların ve ara klasörlerin yolları. Kaynak depolar yalnız okunur.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const KOK = path.dirname(fileURLToPath(import.meta.url));
export const SITE = path.resolve(KOK, '../..');
export const URETIM = process.env.IST3D_URETIM || '/home/user/istanbul-3d/production';
export const REFERANS = process.env.IST3D_REFERANS || '/home/user/istanbul-donemler-referans';
export const ARA = path.join(KOK, '.ara');
export const CIKTI = path.join(SITE, 'public/tarih/sahne');
const DONEM = { 0: 'ortak-varliklar', 1: '1-byzantion-340', 2: '2-nova-roma-330', 3: '3-konstantinopolis-1453', 4: '4-dersaadet-1890' };
const CODEX = { 0: '00-ortak', 1: '01-byzantion-mo-340', 2: '02-nova-roma-330', 3: '03-konstantinopolis-1453', 4: '04-dersaadet-1890' };
const KENT = { 0: '0-ortak', 1: '1-byzantion-340', 2: '2-nova-roma-330', 3: '3-konstantinopolis-1453', 4: '4-dersaadet-1890' };
let atif;
/** model-arsivi (CC BY / CC0): Kod → satır. Kullanılan her model atıf listesine girer. */
export const arsiv = () => (atif ??= (() => { const [b, ...L] = fs.readFileSync(URETIM + '/../model-arsivi/ATIF.csv', 'utf8').replace(/^\ufeff/, '').trim().split(/\r?\n/).map((l) => l.split(';')); return new Map(L.map((l) => [l[0], Object.fromEntries(b.map((k, i) => [k, l[i]]))])); })());
let katalog;
const oku = () => (katalog ??= new Map(JSON.parse(fs.readFileSync(URETIM + '/claude/katalog.json', 'utf8')).modeller.map((m) => [m.klasor, m])));

/**
 * Model adı → GLB yolu.
 *  '3/kara-surlari/dilim' yapı ve büyük parça (production/claude), '0/cinar-olgun' ortak varlık (ağaç, taş, fıçı…)
 *  '@1-okuz-arabasi'      eşya, insan, hayvan (production/codex)
 *  '%4/figur/biletci'      kent kitaplığı (production/codex/kent)   ·  '!1-kisi-oturan'  v11 insan ve eşya
 *  '~sketchfab-652a637d'  lisanslı arşiv (CC BY, atıf listesine kendiliğinden girer)
 *  '#yerebatan'           bu işte yapılan yeni model (scripts/sahneler/modeller/yerebatan)
 */
export function modelYolu(ad, lod = 'yakin') {
  let f;
  if (ad[0] === '#') {
    const k = ad.slice(1);
    f = [lod, 'yakin'].map((l) => `${KOK}/modeller/${k.split('/')[0]}/${k.includes('/') ? k.split('/').pop() : k}-${l}.glb`).find((p) => fs.existsSync(p)) ?? `${KOK}/modeller/${k}/${k}-${lod}.glb`;
  } else if (ad[0] === '@') {
    const k = ad.slice(1);
    f = `${URETIM}/codex/${CODEX[k[0]]}/${k}/${k}-${lod}.glb`;
  } else if (ad[0] === '%') {
    const [d, ...r] = ad.slice(1).split('/');
    f = `${URETIM}/codex/kent/${KENT[d]}/${r.join('/')}.glb`;
  } else if (ad[0] === '!') {
    const k = ad.slice(1), v = `${URETIM}/codex/v11`;
    f = fs.existsSync(`${v}/insan/modeller/${k}`) ? `${v}/insan/modeller/${k}/${k}-${lod}.glb` : null;
    if (!f) { const d = `${v}/modeller/${k}`, L = fs.existsSync(d) ? fs.readdirSync(d).filter((x) => x.endsWith('.glb')) : []; f = `${d}/${L.find((x) => x.endsWith(`-${lod}.glb`)) ?? L.find((x) => x.endsWith('-yakin.glb')) ?? L[0]}`; }
  } else if (ad[0] === '~') {
    f = `${URETIM}/../model-arsivi/${arsiv().get(ad.slice(1)).Dosya}`;
  } else {
    const [d, ...r] = ad.split('/');
    // Uzak ağaç: kaynaktaki tek yüzlü kart yerine çapraz, ince kenarlı kart; tarayıcıda tek yüzü bakana döner (modeller/uzak-agac/uret.py, isik.ts)
    const uzak = ['agac', 'uzak-agac'].map((k) => `${KOK}/modeller/${k}/${r.join('/')}-uzak.glb`).find((p) => fs.existsSync(p));
    if (d === '0' && lod === 'uzak' && uzak) return uzak;
    // Dallı ağaç (modeller/agac/uret.py): ışık pişirmesi orta modelden gölge alır; tarayıcıda esya/ag-* çizilir (components/tarih/sahne/bitki.ts)
    const agac = `${KOK}/modeller/agac/${r.join('/')}-orta.glb`;
    if (d === '0' && lod !== 'uzak' && fs.existsSync(agac)) return agac;
    const m = oku().get(`${DONEM[d]}/${r.join('/')}`);
    if (!m) throw new Error(`Model yok: ${ad}`);
    f = `${URETIM}/claude/${(m.dosyalar[lod] || m.dosyalar.yakin).yol}`;
  }
  if (!fs.existsSync(f)) throw new Error(`Dosya yok: ${ad} → ${f}`);
  return f;
}
export function kutu(ad) {
  const [d, ...r] = ad.split('/');
  const m = oku().get(`${DONEM[d]}/${r.join('/')}`);
  return m?.kutu_m ?? null;
}
