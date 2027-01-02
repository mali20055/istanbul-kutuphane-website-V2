// node dokular.mjs <liste.json>: [{girdi, cikti, tur, boy, kalite}] PNG → KTX2 (site kodlayıcısı). Var olan çıktı yenilenir.
import fs from 'node:fs';
import { ktx2, ktxBitir } from '../../doku.mjs';

const L = JSON.parse(fs.readFileSync(process.argv[2]));
for (const q of L) { fs.rmSync(q.cikti, { force: true }); await ktx2(q.girdi, q.cikti, { tur: q.tur, boy: q.boy, kalite: q.kalite }); }
await ktxBitir();
console.log(L.map((q) => `${q.cikti.split('/').pop()} ${Math.round(fs.statSync(q.cikti).size / 1024)}KB`).join(' · '));
