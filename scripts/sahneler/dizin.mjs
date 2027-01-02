// Üretilmiş sahnelerin dizini: lib/tarih/sahne-dizini.json (kart künyesi, sahne listesi, atıflar). Sayfa sahnenin kendisini indirmeden bunu okur.
import fs from 'node:fs'; import { CIKTI, KOK, SITE } from './yollar.mjs';
const sira = [...fs.readFileSync(`${SITE}/lib/tarih/film.ts`, 'utf8').matchAll(/k: 'sahne', id: '([a-z0-9-]+)'/g)].map((m) => m[1]); const S = {}, atif = new Map();
for (const id of fs.readdirSync(CIKTI).filter((d) => sira.includes(d) && fs.existsSync(`${CIKTI}/${d}/sahne.json`)).sort((a, b) => ((sira.indexOf(a) + 999) % 999) - ((sira.indexOf(b) + 999) % 999))) {
  const v = JSON.parse(fs.readFileSync(`${CIKTI}/${id}/sahne.json`)); S[id] = { ad: v.ad, tarih: v.tarih, duzey: v.belge.duzey, ozet: v.belge.ozet, kaynaklar: v.belge.kaynaklar, temsili: v.belge.temsili, gez: !!v.gez, anlar: Object.keys(v.cekim), ic: v.gok.ic };
  for (const a of v.atif ?? []) atif.set(a.kaynak || a.eser, a);
}
// İnsanların gövdesi, giysisi ve hareket kaydı bütün sahnelerde ortaktır
const ins = `${CIKTI}/insan/ATIF.json`; if (fs.existsSync(ins)) for (const a of JSON.parse(fs.readFileSync(ins))) atif.set(a.kaynak || a.eser, a);
fs.writeFileSync(`${SITE}/lib/tarih/sahne-dizini.json`, JSON.stringify({ sahneler: S, atif: [...atif.values()].sort((a, b) => a.eser.localeCompare(b.eser)) }, null, 1) + '\n'); console.log(Object.keys(S).length, 'sahne,', atif.size, 'atıf');
