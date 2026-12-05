// Firestore yedeği (SALT OKUNUR). Tüm kök koleksiyonları okur → .data/backups/firestore-<zaman>.json
// Biçim eski repodaki backup-firestore.js ile aynıdır (Timestamp → { __type: 'timestamp', value: ISO }),
// böylece eski ve yeni yedekler aynı araçlarla okunur.
// Kullanım: npm run scripts:backup
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR, PROJECT_ID, REPO_ROOT, db, ensureDir, readCollection, timestampSlug } from './lib/firebase.mjs';

async function main() {
  const cols = (await db().listCollections()).map((c) => c.id).sort();
  console.log(`Koleksiyonlar: ${cols.join(', ') || '(yok)'}`);
  const data = {};
  let totalDocs = 0;
  for (const name of cols) {
    data[name] = await readCollection(name);
    const count = Object.keys(data[name]).length;
    totalDocs += count;
    console.log(`  ${name}: ${count}`);
  }
  const now = new Date();
  const out = path.join(ensureDir(path.join(DATA_DIR, 'backups')), `firestore-${timestampSlug(now)}.json`);
  fs.writeFileSync(out, JSON.stringify({ generatedAt: now.toISOString(), projectId: PROJECT_ID, collections: cols, totalDocs, data }, null, 2));
  const mb = (fs.statSync(out).size / 1024 / 1024).toFixed(2);
  console.log(`\nYedek: ${path.relative(REPO_ROOT, out)} · ${totalDocs} belge · ${mb} MB`);
}

main().catch((err) => {
  console.error('Yedekleme hata ile sonlandı:', err);
  process.exit(1);
});
