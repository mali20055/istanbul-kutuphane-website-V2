// Zemin dokuları: Poly Haven (CC0). public/tarih/sahne/doku/zemin-<ad>-{r,n}.ktx2 ve zemin-renk.json (pişirmede kullanılan ortalama renk)
import fs from 'node:fs';
import sharp from 'sharp';
import { ktx2, ktxBitir } from './doku.mjs';
import { ARA, CIKTI, KOK, REFERANS } from './yollar.mjs';
export const ZEMIN = {
  toprak: 'dirt', 'kuru-toprak': 'dry_ground_01', kum: 'coast_sand_01', kiyi: 'aerial_beach_01', ot: 'sparse_grass', cayir: 'leafy_grass', orman: 'forest_ground_04', kaya: 'rock_face_03', 'kiyi-kaya': 'coast_land_rocks_01',
  tarla: 'farm_soil', camur: 'brown_mud_leaves_01', cakil: 'gravel_floor', moloz: 'rocky_terrain_02', yamac: 'aerial_grass_rock', arnavut: 'cobblestone_floor_08', parke: 'cobblestone_floor_01', 'desenli-parke': 'patterned_cobblestone', 'kare-tas': 'square_cobblestone',
  'tas-yol': 'stone_pathway', mermer: 'marble_tiles', 'duz-mermer': 'marble_01', tahta: 'weathered_planks', tugla: 'herringbone_brick',
};
/**
 * Canlı motorun yer dokuları (zemin.ts): Poly Haven'ın göz hizası taramaları (CC0), gerçek ölçüsüyle (boy, m). Kırıntı ve çakıl birebir büyüklüktedir;
 * otun dibi (ist_ot_*) ot-doku.py'den. renk: ortalamanın getirileceği doğrusal renk: pişmiş ışık bu topraklara göre hesaplandı, gri tarama akşam ışığında
 * morarır (İstanbul toprağı 10YR: mavisi kırmızısının üçte biri kadardır). Çıktı: yer-<ad>-r.ktx2 (renk + alfada yükseklik), yer-<ad>-n.ktx2, yer.json (ölçü, ortalama renk).
 */
export const YER = {
  toprak: { d: 'forest_ground_06', boy: 2.11, renk: [0.17, 0.117, 0.064] }, 'kuru-toprak': { d: 'dirt_floor', boy: 2.07, renk: [0.25, 0.184, 0.11] }, kum: { d: 'gravelly_sand', boy: 2.48, renk: [0.27, 0.2, 0.122] },
  kiyi: { d: 'coast_sand_04', boy: 3.94, renk: [0.235, 0.186, 0.124] }, ot: { d: 'ist_ot_kuru', boy: 2.2, renk: [0.156, 0.117, 0.056] }, cayir: { d: 'ist_ot_yesil', boy: 2.2, renk: [0.124, 0.112, 0.04] },
  orman: { d: 'forest_ground_04', boy: 3.15, renk: [0.146, 0.104, 0.052] }, kaya: { d: 'rock_face_03', boy: 2.7, renk: [0.212, 0.16, 0.104] }, moloz: { d: 'rocky_trail', boy: 2, renk: [0.228, 0.178, 0.118] },
  'taslik-ot': { d: 'rocks_ground_03', boy: 3, renk: [0.18, 0.134, 0.072] }, yamac: { d: 'rocks_ground_02', boy: 2, renk: [0.17, 0.125, 0.064] }, camur: { d: 'brown_mud', boy: 1.3, renk: [0.117, 0.082, 0.045] },
  cakil: { d: 'rocks_ground_09', boy: 3, renk: [0.26, 0.207, 0.145] }, tarla: { d: 'farm_soil', boy: 2, renk: [0.105, 0.066, 0.036] }, arnavut: { d: 'cobblestone_floor_08', boy: 2, renk: [0.235, 0.213, 0.178] },
  'kare-tas': { d: 'square_cobblestone', boy: 2, renk: [0.15, 0.121, 0.08] }, 'tas-yol': { d: 'stone_pathway', boy: 2, renk: [0.211, 0.157, 0.108] },
};
const bul = async (d, tur) => {
  const y = `${REFERANS}/asset-research/ucretsiz/ortak/doku/PolyHaven/${d}/textures/${d}_${tur}_1k.jpg`; if (fs.existsSync(y)) return y;
  const f = `${ARA}/ph/${d}_${tur}_1k.jpg`; if (fs.existsSync(f)) return f;
  let r; for (const t of [tur, { diff: 'col', disp: 'height' }[tur]]) { if (!t) break; r = await fetch(`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${d}/${d}_${t}_1k.jpg`, { headers: { 'User-Agent': 'curl/8' } }); if (r.ok) break; }
  if (!r.ok) throw new Error(`${d} ${tur}: ${r.status}`);
  fs.mkdirSync(`${ARA}/ph`, { recursive: true }); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); return f;
};
export async function zeminYap(adlar = Object.keys(ZEMIN)) {
  const f = KOK + '/zemin-renk.json', R = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {};
  for (const a of adlar) {
    if (!ZEMIN[a]) throw new Error(`Zemin yok: ${a}. Var olanlar: ${Object.keys(ZEMIN).join(', ')}`);
    if (R[a] && fs.existsSync(`${CIKTI}/doku/zemin-${a}-n.ktx2`)) continue;
    const d = await bul(ZEMIN[a], 'diff'), n = await bul(ZEMIN[a], 'nor_gl');
    await ktx2(d, `${CIKTI}/doku/zemin-${a}-r.ktx2`, { tur: 'renk', boy: 1024 }); await ktx2(n, `${CIKTI}/doku/zemin-${a}-n.ktx2`, { tur: 'normal', boy: 512 });
    const s = await sharp(d).stats(); R[a] = [0, 1, 2].map((i) => +((s.channels[i].mean / 255) ** 2.2).toFixed(4)); fs.writeFileSync(f, JSON.stringify(R, null, 1));
  }
  await ktxBitir(); return R;
}
export async function yerYap(adlar = Object.keys(YER), zorla = false) {
  const f = `${CIKTI}/doku/yer.json`, R = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {};
  for (const a of adlar) {
    const o = YER[a]; if (!o) throw new Error(`Yer dokusu yok: ${a}`);
    if (!zorla && R[a] && fs.existsSync(`${CIKTI}/doku/yer-${a}-n.ktx2`) && fs.existsSync(`${CIKTI}/doku/yer-${a}-r.ktx2`)) continue;
    const B = 1024, renk = await sharp(await bul(o.d, 'diff')).resize(B, B).removeAlpha().raw().toBuffer(), ham = [0, 0, 0];
    for (let i = 0; i < renk.length; i++) ham[i % 3] += (renk[i] / 255) ** 2.2 / (B * B);
    // Renk kanal kanal hedefe çekilir
    const k = o.renk.map((v, c) => (v / ham[c]) ** (1 / 2.2)); for (let i = 0; i < renk.length; i++) renk[i] = Math.min(255, Math.round(renk[i] * k[i % 3]));
    // Yükseklik bütün aralığa yayılır: katmanlar birbirine gerçek taş ve çukur biçiminden karışır
    const y = await sharp(await bul(o.d, 'disp')).resize(B, B).greyscale().normalise({ lower: 0.5, upper: 99.5 }).raw().toBuffer(), q = Buffer.alloc(B * B * 4); let top = 0; const ort = [0, 0, 0];
    for (let i = 0; i < B * B; i++) { for (let c = 0; c < 3; c++) { q[i * 4 + c] = renk[i * 3 + c]; ort[c] += (renk[i * 3 + c] / 255) ** 2.2; } q[i * 4 + 3] = y[i]; top += y[i]; }
    const png = `${ARA}/ph/yer-${a}.png`; await sharp(q, { raw: { width: B, height: B, channels: 4 } }).png({ compressionLevel: 1 }).toFile(png);
    await ktx2(png, `${CIKTI}/doku/yer-${a}-r.ktx2`, { tur: 'alfa', boy: B, kalite: 150 }); await ktx2(await bul(o.d, 'nor_gl'), `${CIKTI}/doku/yer-${a}-n.ktx2`, { tur: 'normal', boy: B, kalite: 150 });
    R[a] = { boy: o.boy, renk: ort.map((v) => +(v / B / B).toFixed(4)), yuk: +(top / B / B / 255).toFixed(3) };
  }
  await ktxBitir(); fs.writeFileSync(f, JSON.stringify(R)); return R;
}
if (process.argv[1]?.endsWith('zemin.mjs')) { const L = process.argv.slice(2), yer = L[0] === '--yer'; if (yer) L.shift(); console.log(await (yer ? yerYap(L.length ? L : undefined, L.length > 0) : zeminYap(L.length ? L : undefined))); }
