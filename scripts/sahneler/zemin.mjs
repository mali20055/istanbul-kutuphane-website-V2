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
const bul = async (d, tur) => {
  const y = `${REFERANS}/asset-research/ucretsiz/ortak/doku/PolyHaven/${d}/textures/${d}_${tur}_1k.jpg`; if (fs.existsSync(y)) return y;
  const f = `${ARA}/ph/${d}_${tur}_1k.jpg`; if (fs.existsSync(f)) return f;
  const r = await fetch(`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${d}/${d}_${tur}_1k.jpg`, { headers: { 'User-Agent': 'curl/8' } }); if (!r.ok) throw new Error(`${d} ${tur}: ${r.status}`);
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
if (process.argv[1]?.endsWith('zemin.mjs')) { const L = process.argv.slice(2); console.log(await zeminYap(L.length ? L : undefined)); }
