// Canlı veriye yazan script'lerin ortak güvenlik yardımcıları (CLAUDE.md §4, DATA.md §7):
// taze yedek şartı, varsayılan deneme modu, her çalışmada rapor JSON'u.
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR, EMULATOR, REPO_ROOT, ensureDir, fail, timestampSlug } from './firebase.mjs';

export function latestBackup() {
  const dir = path.join(DATA_DIR, 'backups');
  const name = fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => n.startsWith('firestore-') && n.endsWith('.json')).sort().at(-1) : null;
  return name ? path.join(dir, name) : null;
}

/** Canlıya yazan her script: son 24 saatte alınmış yedek şart (CLAUDE.md §4). */
export function requireFreshBackup(maxHours = 24) {
  if (EMULATOR) {
    console.log('Yedek şartı emülatörde atlandı (canlı veri yok).');
    return null;
  }
  const file = latestBackup();
  if (!file) fail('Yedek yok. Önce: npm run scripts:backup');
  const ageH = (Date.now() - fs.statSync(file).mtimeMs) / 36e5;
  if (ageH > maxHours) fail(`En yeni yedek ${ageH.toFixed(1)} saat önce alınmış. Önce taze yedek: npm run scripts:backup`);
  console.log(`Yedek: ${path.relative(REPO_ROOT, file)} (${ageH.toFixed(1)} saat önce)`);
  return file;
}

export function loadBackupBooks(file = latestBackup()) {
  if (!file) fail('Yedek yok. Önce: npm run scripts:backup');
  const backup = JSON.parse(fs.readFileSync(file, 'utf8'));
  return backup.data?.books ?? backup.books ?? backup;
}

export function writeReport(name, report) {
  const out = path.join(ensureDir(path.join(DATA_DIR, 'reports')), `${name}-${timestampSlug()}.json`);
  fs.writeFileSync(out, JSON.stringify(report, null, 2));
  console.log(`Rapor: ${path.relative(REPO_ROOT, out)}`);
  return out;
}

export function parseArgs(argv = process.argv.slice(2)) {
  const flags = new Set(argv.filter((a) => a.startsWith('--')));
  return { apply: flags.has('--apply'), verify: flags.has('--verify'), flags };
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
