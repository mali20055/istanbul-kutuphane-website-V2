// Tariflerdeki `deniz` bloğunu paketlenmiş sahne.json'lara yaz (sahneyi yeniden pişirmeden): node su-yaz.mjs [id ...] [--yaz]
// --yaz yoksa yalnız farkı gösterir. Tarifi okunamayan sahne varsa hiçbir şey yazılmaz: yarım kalan takım olmaz.
import fs from 'node:fs'; import { CIKTI, KOK } from './yollar.mjs';
const av = process.argv.slice(2), yaz = av.includes('--yaz'), idler = av.filter((a) => !a.startsWith('--')), isler = [], hata = [];
for (const d of fs.readdirSync(`${KOK}/sahneler`).filter((f) => f.endsWith('.mjs')).sort()) {
  const id = d.slice(0, -4), f = `${CIKTI}/${id}/sahne.json`; if ((idler.length && !idler.includes(id)) || !fs.existsSync(f)) continue;
  try {
    const { deniz = null } = (await import(`./sahneler/${d}`)).default, S = JSON.parse(fs.readFileSync(f)), a = JSON.stringify(S.deniz), b = JSON.stringify(deniz);
    if ((!deniz && !S.deniz) || a === b) continue;
    console.log(`${id}\n  - ${a}\n  + ${b}`); S.deniz = deniz; isler.push([f, JSON.stringify(S)]);
  } catch (e) { hata.push(id); console.log(`${id}: tarif okunamadı: ${e.message.split('\n')[0]}`); }
}
if (yaz && !hata.length) for (const [f, s] of isler) fs.writeFileSync(f, s);
console.log(hata.length ? `${hata.length} tarif okunamadı, hiçbir şey yazılmadı` : `${isler.length} sahne ${yaz ? 'yazıldı' : 'değişecek (--yaz ile yazılır)'}`); process.exit(hata.length ? 1 : 0);
