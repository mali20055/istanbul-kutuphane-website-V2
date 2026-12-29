// KATALOG.md: sahne tariflerinde kullanılabilecek bütün modeller, tek satırda ad, ölçü (en×boy×yükseklik), üçgen, kısa tanım.
import fs from 'node:fs';
import path from 'node:path';
import { KOK, URETIM, arsiv } from './yollar.mjs';
import { EKLEM } from './agirlik.mjs';
const olc = (f) => {
  const b = fs.readFileSync(f), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let t = 0;
  const git = (i, M) => { const q = j.nodes[i]; const m = carp(M, q.matrix ?? trs(q)); if (q.mesh !== undefined) for (const p of j.meshes[q.mesh].primitives) { const a = j.accessors[p.attributes.POSITION]; t += (p.indices !== undefined ? j.accessors[p.indices].count : a.count) / 3; const k = a.normalized ? { 5122: 32767, 5120: 127, 5123: 65535, 5121: 255 }[a.componentType] ?? 1 : 1; for (let c = 0; c < 8; c++) { const v = [0, 1, 2].map((d) => ((c >> d) & 1 ? a.max[d] : a.min[d]) / k); for (let d = 0; d < 3; d++) { const s = m[d] * v[0] + m[4 + d] * v[1] + m[8 + d] * v[2] + m[12 + d]; lo[d] = Math.min(lo[d], s); hi[d] = Math.max(hi[d], s); } } } for (const c of q.children ?? []) git(c, m); };
  const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; for (const i of j.scenes[j.scene ?? 0].nodes) git(i, I);
  return `${(hi[0] - lo[0]).toFixed(1)}×${(hi[2] - lo[2]).toFixed(1)}×${(hi[1] - lo[1]).toFixed(1)}${lo[1] < -0.3 ? ` (taban ${lo[1].toFixed(1)})` : ''} ${Math.round(t)}üç`;
};
const carp = (a, b) => { const o = Array(16).fill(0); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) for (let q = 0; q < 4; q++) o[i * 4 + k] += b[i * 4 + q] * a[q * 4 + k]; return o; };
const trs = (q) => { const [x, y, z, w] = q.rotation ?? [0, 0, 0, 1], [a, b, c] = q.scale ?? [1, 1, 1], t = q.translation ?? [0, 0, 0]; return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + w * z) * a, 2 * (x * z - w * y) * a, 0, 2 * (x * y - w * z) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + w * x) * b, 0, 2 * (x * z + w * y) * c, 2 * (y * z - w * x) * c, (1 - 2 * (x * x + y * y)) * c, 0, ...t, 1]; };
const S = ['# Model kataloğu (katalog.mjs üretir)', '', 'Ölçü: en(X) × derinlik(Z) × yükseklik(Y) metre. Ön yüz +Z. `iskelet` yazan figür yürür ve kıpırdar.', ''];
const dene = (f) => { try { return olc(f); } catch (e) { return 'ölçülemedi'; } };
S.push('## Yapılar ve ortak varlıklar (production/claude): `dönem/ad`', '');
for (const m of JSON.parse(fs.readFileSync(URETIM + '/claude/katalog.json')).modeller) { const [d, ...r] = m.klasor.split('/'), k = m.kutu_m; S.push(`- \`${d === 'ortak-varliklar' ? 0 : d[0]}/${r.join('/')}\` ${k.en.toFixed(1)}×${k.derinlik.toFixed(1)}×${k.yukseklik.toFixed(1)}${k.min[1] < -0.3 ? ` (taban ${k.min[1].toFixed(1)})` : ''} ${m.dosyalar.yakin?.ucgen}üç · ${m.ad}${m.denetim_gecti === false ? ' · DENETİMDEN GEÇMEDİ' : ''}`); }
const C = URETIM + '/codex';
S.push('', '## Figür, hayvan, eşya, araç (production/codex): `@ad`', '');
for (const l of fs.readFileSync(C + '/KATALOG.csv', 'utf8').replace(/^\ufeff/, '').trim().split(/\r?\n/).slice(1)) { const [k] = l.split(','); const D = fs.readdirSync(C).find((x) => /^0\d-/.test(x) && fs.existsSync(`${C}/${x}/${k}`)); if (!D) continue; const i = JSON.parse(fs.readFileSync(`${C}/${D}/${k}/info.json`)); S.push(`- \`@${k}\` ${i.kind} ${i.dim.map((v) => v.toFixed(2)).join('×')}${EKLEM['codex/' + k] ? ' iskelet' + (EKLEM['codex/' + k].otur ? '(oturur)' : EKLEM['codex/' + k].dur ? '(durur)' : '') : ''}${i.durum !== 'A' ? ` [${i.durum}] ${i.notlar}` : ''} · ${(i.prompt || '').replace(/Natural neutral relaxed A pose.*|Cohesive semi-realistic.*/s, '').slice(0, 150)}`); }
S.push('', '## v11 insan ve eşya: `!ad`', '');
for (const k of fs.readdirSync(C + '/v11/insan/modeller')) S.push(`- \`!${k}\` insan ${dene(`${C}/v11/insan/modeller/${k}/${k}-yakin.glb`)}${EKLEM['v11/' + k] ? ' iskelet' : ''}`);
for (const k of fs.readdirSync(C + '/v11/modeller')) { if (!fs.statSync(`${C}/v11/modeller/${k}`).isDirectory()) continue; const f = fs.readdirSync(`${C}/v11/modeller/${k}`).find((x) => x.endsWith('-yakin.glb')); if (f) S.push(`- \`!${k}\` ${dene(`${C}/v11/modeller/${k}/${f}`)}`); }
S.push('', '## Kent kitaplığı (production/codex/kent): `%dönem/küme/ad`', '');
const gez = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? gez(d + '/' + e.name) : e.name.endsWith('.glb') ? [d + '/' + e.name] : []));
for (const d of ['0-ortak', '1-byzantion-340', '2-nova-roma-330', '3-konstantinopolis-1453', '4-dersaadet-1890']) for (const f of gez(`${C}/kent/${d}`)) { const r = path.relative(`${C}/kent/${d}`, f).slice(0, -4); S.push(`- \`%${d[0]}/${r}\` ${dene(f)}`); }
S.push('', '## Lisanslı arşiv (CC BY / CC0): `~kod` — ölçek ve yön model model denenmeli, `boy` ile yükseklik ver', '');
for (const [k, a] of arsiv()) S.push(`- \`~${k}\` ${a.Eser} · ${a['Üretici']} · ${a['Dönemler']} · ${(a['Boyut (bayt)'] / 1e6).toFixed(1)} MB`);
fs.writeFileSync(KOK + '/KATALOG.md', S.join('\n') + '\n'); console.log(S.length, 'satır');
