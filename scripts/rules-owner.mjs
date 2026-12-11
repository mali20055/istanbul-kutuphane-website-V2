// firestore.rules ve storage.rules içindeki OWNER_UID yer tutucusunu verilen UID ile değiştirir.
// Sadece YEREL dosyaları değiştirir, YAYIN YAPMAZ. UID gizli değildir ama yine de commit mesajına yazma.
// Kullanım: node scripts/rules-owner.mjs <UID>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const uid = process.argv[2];
if (!uid || !/^[A-Za-z0-9]{20,128}$/.test(uid)) {
  console.error('Kullanım: node scripts/rules-owner.mjs <UID>  (Firebase UID: 20-128 harf/rakam)');
  process.exit(1);
}
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['firestore.rules', 'storage.rules']) {
  const p = path.join(root, f);
  const src = fs.readFileSync(p, 'utf8');
  if (!src.includes("'OWNER_UID'")) {
    console.log(`${f}: yer tutucu yok, dokunulmadı.`);
    continue;
  }
  fs.writeFileSync(p, src.replaceAll("'OWNER_UID'", `'${uid}'`));
  console.log(`${f}: UID yazıldı.`);
}
console.log('Sonra: npm run test:rules && npm run rules:check');
