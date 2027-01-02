// Yeni insanı olan sahnelerin dizini: public/tarih/sahne/insan/atama/dizin.json. Site yalnız burada yazılı sahnenin dökümünü ister
// (yoksa her eski sahnede boşuna 404 olurdu). Atama dosyası eklenince ya da silinince çalıştır. cek.mjs ve podyum dizini kendisi üretir.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const K = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../public/tarih/sahne/insan/atama'); const L = fs.existsSync(K) ? fs.readdirSync(K).filter((f) => f.endsWith('.json') && f !== 'dizin.json').map((f) => f.slice(0, -5)).sort() : [];
fs.mkdirSync(K, { recursive: true }); fs.writeFileSync(path.join(K, 'dizin.json'), `${JSON.stringify(L)}\n`); console.log(L.length, L.join(' '));
