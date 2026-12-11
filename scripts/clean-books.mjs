// Faz 3 M1–M3: kitap alanlarının temizliği (docs/raporlar/faz-3-plan.md).
//   npm run scripts:clean-books                → DENEME: ne değişecek, rapor; hiçbir şey yazılmaz
//   npm run scripts:clean-books -- --apply     → (kullanıcı onayıyla) yazar; taze yedek şart
// Güvenlik: sadece değişen alanlar `update` ile yazılır (bilinmeyen alanlara dokunulmaz), her yazma
// okuma anındaki `updateTime` önkoşuluyla yapılır (arada değişen belge atlanır), `updatedAt`
// değiştirilmez, `books` üzerinde silme yok. Rapor her değişikliğin ESKİ değerini tutar (geri alma kaydı).
import { db } from './lib/firebase.mjs';
import { parseArgs, requireFreshBackup, writeReport } from './lib/safety.mjs';
import { cleanBookPatch } from './lib/cleanup-core.mjs';

const { apply } = parseArgs();
if (apply) requireFreshBackup();
console.log(`Mod: ${apply ? 'UYGULA' : 'DENEME (hiçbir şey yazılmaz)'}\n`);

const snap = await db().collection('books').get();
const plan = [];
const notes = [];
const byRule = {};
for (const d of snap.docs) {
  const { patch, changes, notes: n } = cleanBookPatch(d.id, d.data());
  if (n.length) notes.push({ id: d.id, notlar: n });
  if (!changes.length) continue;
  for (const c of changes) byRule[`${c.rule}:${c.field}`] = (byRule[`${c.rule}:${c.field}`] ?? 0) + 1;
  plan.push({ id: d.id, ref: d.ref, updateTime: d.updateTime, patch, changes });
}

const summary = { kitap: snap.size, degisecekKitap: plan.length, kural: byRule, not: notes.length };
console.log(summary);

const done = [];
const skipped = [];
if (apply && plan.length) {
  const writer = db().bulkWriter();
  writer.onWriteError((err) => {
    // Önkoşul tutmadı (belge okuma sonrası değişti) ya da başka hata: yeniden deneme, atla ve raporla.
    skipped.push({ id: err.documentRef.id, hata: err.code === 9 || /precondition/i.test(err.message) ? 'belge okunduktan sonra değişti (atlandı)' : err.message });
    return false;
  });
  for (const p of plan) {
    writer
      .update(p.ref, p.patch, { lastUpdateTime: p.updateTime })
      .then(() => done.push(p.id))
      .catch(() => {});
  }
  await writer.close();
  console.log(`\nYazıldı: ${done.length} · atlandı: ${skipped.length}`);
}

writeReport(apply ? 'clean-books-uygula' : 'clean-books-deneme', {
  mod: apply ? 'uygula' : 'deneme',
  ozet: summary,
  yazildi: done.length,
  atlandi: skipped,
  // Geri alma kaydı: her kitap için alanların eski ve yeni değeri
  degisiklikler: plan.map((p) => ({ id: p.id, degisiklikler: p.changes })),
  notlar: notes,
});
if (!apply && plan.length) console.log('\nUygulamak için (taze yedekten sonra): npm run scripts:clean-books -- --apply');
