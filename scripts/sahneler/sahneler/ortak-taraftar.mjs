// Hipodrom tribünlerinin hacimli kalabalığı: modeller/hipodrom/taraftar.py dilimlerini yerleştirir. Düzeyi (yakın, orta, uzak) ve görünürlüğü
// çalışma anında components/tarih/sahne/ozel/tribun.ts seçer (olay betiğinin kur'unda `new Tribun(s)`); buradaki düzey ışık pişirmesi ve sabit gölge içindir.
//
//   esya: () => taraftar({ odak, bakis: { alan: gez.alan, nokta: [[x, z]…] }, dilim: (d, i) => ({ alt: 'mavi', ust: 'karma' }), yay: (d, i) => true })
//
//   dilim   her tribün dilimi için { alt, ust }: alt ilk 7 sıra (önüne gerçek figür oturacaksa boş bırak), ust sonraki 13 sıra.
//           değer: 'mavi' | 'yesil' | 'karma' (üst için ayrıca 'mavi2' | 'yesil2' | 'karma2': ikinci oturuş) | null
//   bakis   kameranın girebildiği yer. Bir modelin yakın (orta) düzeyi, ancak oradan yakın görülebiliyorsa pakete girer.
import { DILIM, YAY } from './ortak-hipodrom.mjs';
const uzaklik = (d, { alan, nokta = [] }) => {
  const [x0, z0, x1, z1] = alan, k = Math.hypot(Math.max(x0 - d.x, 0, d.x - x1), Math.max(z0 - d.z, 0, d.z - z1));
  return Math.min(k, ...nokta.map(([x, z]) => Math.hypot(d.x - x, d.z - z)));
};
export function taraftar({ odak, bakis, dilim, yay = () => false }) {
  const L = [], en = new Map(), uz = (d) => { const u = Math.hypot(d.x - odak[0], d.z - odak[1]); return u < 50 ? 'yakin' : u < 110 ? 'orta' : 'uzak'; };
  const koy = (ad, d) => { const m = `#hipodrom/taraftar-${ad}`; L.push({ m, x: d.x, y: 0, z: d.z, r: d.r, sx: d.sx, lod: uz(d) }); en.set(m, Math.min(en.get(m) ?? 1e9, uzaklik(d, bakis))); };
  DILIM.forEach((d, i) => { const t = dilim(d, i); if (t?.alt) koy(`${t.alt}-alt`, d); if (t?.ust) koy(`${t.ust.replace('2', '')}-ust${t.ust.endsWith('2') ? '2' : ''}`, d); });
  YAY.forEach((d, i) => yay(d, i) && koy('yay', d));
  // Tribun sınırları 40 ve 96 m'dir; dar açılı (telefoto) kare onları biraz öteye taşır
  const SIRA = ['yakin', 'orta', 'uzak'], ilk = (m) => (en.get(m) < 42 ? 0 : en.get(m) < 104 ? 1 : 2);
  for (const q of L) q.lod = SIRA[Math.max(ilk(q.m), SIRA.indexOf(q.lod))];
  // Gereken her düzey pakette bulunsun: eksik olan için yerin altında, gölgesiz bir kopya
  for (const m of en.keys()) for (const lod of SIRA.slice(ilk(m))) if (!L.some((q) => q.m === m && q.lod === lod)) L.push({ m, lod, x: 0, y: -60, z: 0, golgesiz: true });
  return L;
}
