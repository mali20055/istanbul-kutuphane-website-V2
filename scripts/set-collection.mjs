// M7 (K-28): koleksiyonu olmayan her kitaba `collection: 'istanbul'` yazar.
//   npm run scripts:set-collection                → sayım + rapor (HİÇBİR ŞEY YAZMAZ)
//   npm run scripts:set-collection -- --apply     → yazar (taze yedek şart)
//   npm run scripts:set-collection -- --verify    → yalnız denetler: koleksiyonsuz kitap kaldı mı
// Güvenlik (CLAUDE.md §4): varsayılan deneme; --apply öncesi son 24 saatte alınmış yedek şart; yalnız
// `collection` alanı yazılır (update, diğer alanlara ve updatedAt'e dokunulmaz); dolu bir koleksiyon asla
// değiştirilmez; her yazma okunduğu sürüme bağlıdır (önkoşul: arada değişen kitap ezilmez); rapor JSON'u.
import { db, fail } from './lib/firebase.mjs';
import { parseArgs, requireFreshBackup, writeReport } from './lib/safety.mjs';

const TARGET = 'istanbul';
const { apply, verify } = parseArgs();
if (apply && verify) fail('--apply ile --verify birlikte verilmez.');
if (apply) requireFreshBackup();
console.log(`Mod: ${apply ? 'UYGULA' : verify ? 'DENETLE' : 'DENEME (hiçbir şey yazılmaz)'}\n`);

const empty = (v) => v == null || (typeof v === 'string' && v.trim() === '');
const snap = await db().collection('books').select('title', 'collection').get();
const counts = {};
const missing = [];
const odd = [];
for (const d of snap.docs) {
  const v = d.get('collection');
  if (empty(v)) {
    missing.push(d);
    continue;
  }
  const key = typeof v === 'string' ? v : `(${typeof v})`;
  counts[key] = (counts[key] ?? 0) + 1;
  if (typeof v !== 'string') odd.push({ id: d.id, ad: d.get('title') ?? '', deger: v });
}
console.log(`Kitap: ${snap.size}`);
console.log(`Koleksiyonu olmayan: ${missing.length}`);
console.log('Koleksiyonu olanlar:', Object.keys(counts).length ? counts : '(yok)');
if (odd.length) console.log(`Metin olmayan koleksiyon değeri: ${odd.length} (dokunulmaz, raporda)`);

if (verify) {
  writeReport('set-collection-denetle', { mod: 'denetle', toplam: snap.size, koleksiyonsuz: missing.length, sayilar: counts, tuhaf: odd });
  console.log(missing.length ? '\n✖ Koleksiyonsuz kitap var.' : '\n✓ Her kitabın koleksiyonu var.');
  process.exit(missing.length ? 1 : 0);
}

const written = [];
const skipped = [];
if (apply && missing.length) {
  // 400'lük partiler; her yazma okunduğu andaki sürüme bağlı (önkoşul). Arada uygulama bir kitabı
  // değiştirdiyse parti bütünüyle reddedilir ve o partinin kitapları tek tek yeniden okunarak yazılır.
  const one = async (d) => {
    try {
      const fresh = await d.ref.get();
      if (!fresh.exists) return skipped.push({ id: d.id, neden: 'belge artık yok (silinmiş ya da çöp kutusunda)' });
      if (!empty(fresh.get('collection'))) return skipped.push({ id: d.id, neden: `koleksiyonu artık var (${fresh.get('collection')})` });
      await d.ref.update({ collection: TARGET }, { lastUpdateTime: fresh.updateTime });
      written.push(d.id);
    } catch (e) {
      skipped.push({ id: d.id, neden: e.message });
    }
  };
  for (let i = 0; i < missing.length; i += 400) {
    const part = missing.slice(i, i + 400);
    const batch = db().batch();
    for (const d of part) batch.update(d.ref, { collection: TARGET }, { lastUpdateTime: d.updateTime });
    try {
      await batch.commit();
      written.push(...part.map((d) => d.id));
    } catch (e) {
      console.log(`  parti ${i / 400 + 1} toplu yazılamadı (${e.code ?? e.message}); tek tek deneniyor`);
      for (const d of part) await one(d);
    }
    console.log(`  ${Math.min(i + 400, missing.length)}/${missing.length}`);
  }
  console.log(`\nYazıldı: ${written.length} · atlandı: ${skipped.length}`);
  for (const s of skipped.slice(0, 20)) console.log(`  atlandı ${s.id}: ${s.neden}`);
}

writeReport(apply ? 'set-collection-uygula' : 'set-collection-deneme', {
  mod: apply ? 'uygula' : 'deneme',
  hedef: TARGET,
  toplam: snap.size,
  koleksiyonsuz: missing.length,
  sayilar: counts,
  tuhaf: odd,
  yazilacaklar: apply ? undefined : missing.map((d) => ({ id: d.id, ad: d.get('title') ?? '' })),
  yazildi: apply ? written : undefined,
  atlandi: apply ? skipped : undefined,
});
if (!apply && missing.length) console.log(`\n${missing.length} kitaba "${TARGET}" yazmak için: npm run scripts:set-collection -- --apply`);
if (apply) console.log('Sonra denetim: npm run scripts:set-collection -- --verify');
