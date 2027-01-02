// Kurgu: seçilen aday planları (cek.mjs --aday) kurgu.ts'e yazar.  node kurgu-yaz.mjs <aday klasörü>
// kurgu-secim.json: { "<sahne>/<an>": [ adayNo | { no, sn?, acik?, yon? } | { p, b, a, p2?, b2?, a2?, sn, acik? } ] }
// Hareket türden gelir: yüz ve el ağır yaklaşır, orta ve grup yana süzülür; serbest planda p → p2 yazılır.
import fs from 'node:fs';
import path from 'node:path';
const K = path.dirname(new URL(import.meta.url).pathname), ADAY = process.argv[2], SEC = JSON.parse(fs.readFileSync(`${K}/kurgu-secim.json`)), HEDEF = `${K}/../../components/tarih/sahne/kurgu.ts`;
const TUR = { yuz: { sn: 5, acik: 0.05, it: 0.13, yan: 0.05 }, el: { sn: 4.5, acik: 0.045, it: 0.1, yan: 0.06 }, orta: { sn: 6, acik: 0.03, it: 0.06, yan: 0.1 }, grup: { sn: 6.5, acik: 0, it: 0.03, yan: 0.13 } };
const y = (v) => v.map((q) => +q.toFixed(2)), D = (p, b, a) => `{ p: [${y(p).join(', ')}], b: [${y(b).join(', ')}], a: ${a} }`, cikti = [];
for (const [anahtar, L] of Object.entries(SEC)) {
  const [sahne, an] = anahtar.split('/'), f = `${ADAY}/${sahne}-${an}-aday.json`, A = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : [], P = [];
  L.forEach((s, sira) => {
    if (s.p) return P.push(`    { sn: ${s.sn ?? 7}, ${s.acik ? `acik: ${s.acik}, ` : ''}${s.izle ? `izle: '${s.izle}', ` : ''}yol: [${D(s.p, s.b, s.a ?? 42)}${s.p2 ? `, ${D(s.p2, s.b2 ?? s.b, s.a2 ?? s.a ?? 42)}` : ''}] },`);
    const o = typeof s === 'number' ? { no: s } : s, k = A[o.no]; if (!k) throw new Error(`${anahtar}: aday ${o.no} yok`);
    const t = { ...TUR[k.ad.split(':')[0]], ...o }, v = k.b.map((q, i) => q - k.p[i]), d = Math.hypot(...v), n = Math.hypot(v[0], v[2]), yon = o.yon ?? (sira % 2 ? -1 : 1), r = [(-v[2] / n) * yon, 0, (v[0] / n) * yon];
    const git = (u) => k.p.map((q, i) => q + v[i] * t.it * (u > 0 ? u : 0) + r[i] * d * t.yan * u), bak = (u) => k.b.map((q, i) => q + r[i] * d * t.yan * u * 0.35);
    P.push(`    { sn: ${t.sn}, ${t.acik ? `acik: ${t.acik}, ` : ''}yol: [${D(git(-0.5), bak(-0.5), k.a)}, ${D(git(0.5), bak(0.5), k.a)}] }, // ${k.ad}`);
  });
  cikti.push(`  ${/^[a-z]\w*$/.test(an) ? an : `'${an}'`}: { planlar: [\n${P.join('\n')}\n  ] },`);
}
const T = fs.readFileSync(HEDEF, 'utf8'), i = T.indexOf('export const KURGU'); fs.writeFileSync(HEDEF, `${T.slice(0, i)}export const KURGU: Record<string, AnKurgusu> = {\n${cikti.join('\n')}\n};\n`); console.log(`${cikti.length} an, ${Object.values(SEC).flat().length} plan`);
