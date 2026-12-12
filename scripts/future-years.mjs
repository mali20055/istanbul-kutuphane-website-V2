// Faz 3 M4: gelecekteki (hatalı) yayın yılları (docs/raporlar/faz-3-plan.md).
//   npm run scripts:future-years                                   → liste + rapor (yazmaz)
//   npm run scripts:future-years -- --apply --set=ID:1955 --set=ID2:bos
// Yalnızca --set ile ADI VERİLEN kimlikler yazılır ve sadece yılları hâlâ hatalıysa ("gelecek" ya da
// "sayı-değil"). "bos" → yıl bilinmiyor (eski kayıtlarla uyumlu 0). Taze yedek şart; önkoşullu update.
import { db, fail } from './lib/firebase.mjs';
import { parseArgs, requireFreshBackup, writeReport } from './lib/safety.mjs';
import { parseYearSets, yearIssue } from './lib/cleanup-core.mjs';

const { apply } = parseArgs();
const year = new Date().getFullYear();
const { sets, errors } = parseYearSets(process.argv.slice(2), year);
if (errors.length) fail(errors.join('\n'));
if (apply && !sets.size) fail('--apply ile en az bir --set=BELGE_KIMLIGI:YIL ver.');
if (apply) requireFreshBackup();
console.log(`Mod: ${apply ? 'UYGULA' : 'DENEME (hiçbir şey yazılmaz)'}\n`);

const snap = await db().collection('books').select('title', 'author', 'year').get();
const rows = [];
const counts = {};
for (const d of snap.docs) {
  const b = d.data();
  const issue = yearIssue(b.year, year);
  if (!issue) continue;
  counts[issue] = (counts[issue] ?? 0) + 1;
  if (issue === 'gelecek' || issue === 'sayı-değil') rows.push({ id: d.id, ad: b.title ?? '', yazar: b.author ?? '', yil: b.year, sorun: issue });
}
console.log(counts);
for (const r of rows) console.log(`  ${r.id}  ${String(r.yil).padEnd(6)} ${r.ad}${r.yazar ? ' — ' + r.yazar : ''}`);

const done = [];
const skipped = [];
if (apply) {
  for (const [id, value] of sets) {
    const ref = db().collection('books').doc(id);
    const doc = await ref.get();
    if (!doc.exists) {
      skipped.push({ id, neden: 'belge yok' });
      continue;
    }
    const issue = yearIssue(doc.data().year, year);
    if (issue !== 'gelecek' && issue !== 'sayı-değil') {
      skipped.push({ id, neden: `yıl artık hatalı değil (${doc.data().year})` });
      continue;
    }
    try {
      await ref.update({ year: value ?? 0 }, { lastUpdateTime: doc.updateTime });
      done.push({ id, once: doc.data().year, sonra: value ?? 0 });
    } catch (e) {
      skipped.push({ id, neden: e.message });
    }
  }
  console.log(`\nYazıldı: ${done.length} · atlandı: ${skipped.length}`);
  for (const s of skipped) console.log(`  atlandı ${s.id}: ${s.neden}`);
}
writeReport(apply ? 'future-years-uygula' : 'future-years-deneme', { mod: apply ? 'uygula' : 'deneme', sayilar: counts, hataliYillar: rows, yazildi: done, atlandi: skipped });
if (!apply && rows.length) console.log('\nDüzeltmek için: npm run scripts:future-years -- --apply --set=BELGE_KIMLIGI:1955 (bilinmiyorsa :bos)');
