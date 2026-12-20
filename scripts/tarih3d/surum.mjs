#!/usr/bin/env node
// 3B sahne verilerinin sürüm özetleri (Faz 2, K-62): public/tarih3d/<sahne>/ içindeki her dosyanın içerik
// özetini (sha256, ilk 10 hane) ve boyunu lib/tarih3d/varliklar.ts'e yazar. Sayfa dosyayı `?v=<özet>` ile ister;
// next.config bu adreslere bir yıllık `immutable` önbellek verir. Veri değişince özet de değişir, eski önbellek
// kendiliğinden geçersiz kalır. Birim test (tests/unit/tarih3d.test.ts) özetlerin diskle uyuştuğunu ve boyut
// bütçesini denetler: veri yenilenip bu betik çalıştırılmazsa test düşer.
//
//   node scripts/tarih3d/surum.mjs
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../../', import.meta.url).pathname;
const PUB = join(ROOT, 'public/tarih3d');
const OUT = join(ROOT, 'lib/tarih3d/varliklar.ts');
const SKIP = /\.(txt|md)$/i;

const all = {};
for (const dir of readdirSync(PUB).sort()) {
  const p = join(PUB, dir);
  if (!statSync(p).isDirectory()) continue;
  const files = {};
  for (const f of readdirSync(p).sort()) {
    if (SKIP.test(f)) continue;
    const buf = readFileSync(join(p, f));
    files[f] = { v: createHash('sha256').update(buf).digest('hex').slice(0, 10), bytes: buf.length };
  }
  all[dir] = files;
}

const body = `// Üretildi: node scripts/tarih3d/surum.mjs (elle değiştirme). Sahne verilerinin içerik özeti ve boyu.
export const VARLIKLAR: Record<string, Record<string, { v: string; bytes: number }>> = ${JSON.stringify(all, null, 2)
  .replace(/"([a-z0-9_.]+)":/gi, (m, k) => (/^[a-z_][a-z0-9_]*$/i.test(k) ? `${k}:` : `'${k}':`))
  .replace(/"/g, "'")};
`;
writeFileSync(OUT, body);
console.log(`yazıldı: lib/tarih3d/varliklar.ts (${Object.keys(all).length} sahne)`);
