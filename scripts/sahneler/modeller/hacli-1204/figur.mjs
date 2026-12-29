// 1204 figürleri: var olan kemikli figürlerin (3-savunucu-rum-piyade…) dokusu yeniden boyanır; geometri, ağırlık ve hareket aynı kalır.
//   node figur.mjs [--bak]     → public/tarih/sahne/kisi/<k>.glb + .json, doku/hacli-*.ktx2;  tarifte KISI('sovalye-beyaz')
// Boyama 3B yerden yapılır: her doku pikselinin gövdedeki yeri bulunur; gövde ve etek kumaş (haçlı), kol ve bacak örme zırh olur.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import sharp from 'sharp';
import { io, yaz } from '../../glb.mjs'; import { CIKTI, URETIM, modelYolu } from '../../yollar.mjs'; import { dosyaAdi, kisiYap } from '../../varlik.mjs'; import { ktx2, ktxBitir } from '../../doku.mjs'; import { fbm } from '../../ortak.mjs';
const BURA = path.dirname(fileURLToPath(import.meta.url));
/** Tarifte kişi adı: kent kitaplığı yolundan bu klasöre göreli yol (derle.mjs dosyanın varlığını böyle doğrular) */
export const KISI = (ad) => `%3/${path.relative(`${URETIM}/codex/kent/3-konstantinopolis-1453`, `${BURA}/${ad}`)}`;
const S = 1024, hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), kar = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), yum = (v, a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const P = '3-savunucu-rum-piyade', K = '3-savunucu-rum-okcu', V = '3-savunucu-venedikli';
/** govde: cüppe rengi (null → örme zırh), etek: 0,78 m altındaki renk, hac: göğüs haçı, bacak: 'orme' | renk */
export const TURLER = {
  'sovalye-beyaz': { taban: P, govde: '#d8cfba', hac: '#9c231c', bacak: 'orme' },
  'sovalye-mavi': { taban: P, govde: '#34496b', hac: '#d8cdb0', bacak: 'orme' },
  'sovalye-kirmizi': { taban: P, govde: '#7d2a22', hac: '#ddd2b8', bacak: 'orme' },
  'zirhli': { taban: P, govde: null, etek: '#6f5a3a', bacak: '#51443a' },
  'vareg': { taban: P, govde: null, etek: '#6e1f22', bacak: '#3f4650', mige: 0.8 },
  'cavus': { taban: P, govde: '#7d6c4c', kol: '#75654a', bacak: '#4d4034' },
};
async function boya(ad, T, bak) {
  await kisiYap(T.taban); const k0 = dosyaAdi(T.taban), bil = JSON.parse(fs.readFileSync(`${CIKTI}/kisi/${k0}.json`)), r = bil.rig, H = r.H;
  const K0 = await io.read(`${URETIM}/codex/kaynak/03-konstantinopolis-1453/${T.taban}.glb`), im = await sharp(Buffer.from(K0.getRoot().listMaterials()[0].getBaseColorTexture().getImage())).resize(S, S).removeAlpha().raw().toBuffer(), bul = await sharp(im, { raw: { width: S, height: S, channels: 3 } }).blur(26).raw().toBuffer();
  const doc = await io.read(`${CIKTI}/kisi/${k0}.glb`), mesh = doc.getRoot().listMeshes()[0], out = Buffer.from(im), yapildi = new Uint8Array(S * S), a = [], b = [];
  const kol = r.kol.map((q) => [q.omuz, q.dirsek, q.el].map((v) => v.map((x) => x * H)));
  const renk = (p, n, i) => { // p metre, n normal, i piksel
    const c = [im[i * 3], im[i * 3 + 1], im[i * 3 + 2]], L = (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / Math.max(14, 0.3 * bul[i * 3] + 0.59 * bul[i * 3 + 1] + 0.11 * bul[i * 3 + 2]), g = Math.max(0.35, Math.min(1.7, L)), mx = Math.max(...c), mn = Math.min(...c), doy = (mx - mn) / Math.max(1, mx);
    const h = p[1] / 1.8, elU = Math.min(...kol.map((q) => Math.hypot(...q[2].map((v, j) => p[j] - v)))), ax = Math.abs(p[0] - 0.01), kolda = p[1] > 0.74 && p[1] < 1.45 && ax > 0.198 + Math.max(0, 1.42 - p[1]) * 0.075 + (p[1] < 1.0 ? 0.03 : 0);
    const kirli = 0.86 + 0.22 * fbm(p[0] * 5 + 3, p[1] * 5 + p[2] * 4, 3, 5) - 0.16 * yum(0.62 - p[1], 0, 0.5);
    const sari = c[0] > c[2] * 1.95, ten = !sari && c[0] > c[2] * 1.3 && doy > 0.22 && doy < 0.6 && c[0] > 70;
    const orme = () => { const u = Math.atan2(p[0], p[2]) * 0.17, q = 0.5 + 0.5 * Math.sin(p[1] * 520) * Math.sin((u + (Math.floor(p[1] * 82) % 2) * 0.006) * 520), k = (0.62 + 0.62 * q) * (0.75 + 0.3 * g) * (0.9 + 0.2 * fbm(p[0] * 9, p[1] * 9, 2, 2)); return [98 * k, 100 * k, 102 * k]; };
    const kumas = (x) => { const o = hex(x); return o.map((v) => v * (0.45 + 0.6 * g) * kirli); }, deri = () => [70, 50, 36].map((v) => v * (0.5 + 0.55 * g));
    if (h > 0.845) return T.mige ? c.map((v) => v * T.mige) : c;                                  // baş ve miğfer
    if (h > 0.805 && ax < 0.1) return ten ? c : orme();                                         // boyun: örgü başlık
    if (kolda) { if (elU < 0.085 && !sari) return ten ? c : deri(); return T.kol ? kumas(T.kol) : orme(); }
    if (h < 0.085 || (h < 0.215 && (mx < 80 || sari))) return deri();                          // çizme
    if (Math.abs(p[1] - 1.035) < 0.024) return deri();                                         // kemer
    const etekte = h > 0.335 && (c[0] > c[2] * 1.45 || T.taban !== P);
    if (h < 0.46 && !(etekte && h > 0.335)) return T.bacak === 'orme' ? orme() : kumas(T.bacak);
    if (!T.govde) return p[1] < 0.80 ? kumas(T.etek) : orme();
    if (T.hac && n[2] > 0.15) { const x = Math.abs(p[0] - 0.02), y = p[1] - 1.27; if ((x < 0.028 + 0.012 * yum(Math.abs(y), 0.06, 0.15) && Math.abs(y) < 0.15) || (x < 0.115 && Math.abs(y - 0.03) < 0.026 + 0.012 * yum(x, 0.05, 0.115))) return kumas(T.hac); }
    return kumas(T.govde);
  };
  for (const q of mesh.listPrimitives()) {
    const PP = q.getAttribute('POSITION'), N = q.getAttribute('NORMAL'), U = q.getAttribute('TEXCOORD_0'), ix = q.getIndices().getArray();
    for (let t = 0; t < ix.length; t += 3) {
      const v = [0, 1, 2].map((j) => { U.getElement(ix[t + j], a); const uv = [a[0] * S, a[1] * S]; PP.getElement(ix[t + j], b); const p = [...b]; N.getElement(ix[t + j], b); return { uv, p, n: [...b] }; });
      const [A, B, C] = v, d = (B.uv[1] - C.uv[1]) * (A.uv[0] - C.uv[0]) + (C.uv[0] - B.uv[0]) * (A.uv[1] - C.uv[1]); if (Math.abs(d) < 1e-9) continue;
      const x0 = Math.floor(Math.min(...v.map((q2) => q2.uv[0])) - 2), x1 = Math.ceil(Math.max(...v.map((q2) => q2.uv[0])) + 2), y0 = Math.floor(Math.min(...v.map((q2) => q2.uv[1])) - 2), y1 = Math.ceil(Math.max(...v.map((q2) => q2.uv[1])) + 2), pay = 2.2 / Math.sqrt(Math.abs(d));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const w0 = ((B.uv[1] - C.uv[1]) * (x + 0.5 - C.uv[0]) + (C.uv[0] - B.uv[0]) * (y + 0.5 - C.uv[1])) / d, w1 = ((C.uv[1] - A.uv[1]) * (x + 0.5 - C.uv[0]) + (A.uv[0] - C.uv[0]) * (y + 0.5 - C.uv[1])) / d, w2 = 1 - w0 - w1, m = Math.min(w0, w1, w2);
        if (m < -pay) continue; const X = (x + S) % S, Y = (y + S) % S, i = Y * S + X; if (yapildi[i] === 2 || (yapildi[i] === 1 && m < 0)) continue; yapildi[i] = m >= 0 ? 2 : 1;
        const mm = (f) => [0, 1, 2].map((j) => A[f][j] * w0 + B[f][j] * w1 + C[f][j] * w2), o = renk(mm('p'), mm('n'), i); for (let j = 0; j < 3; j++) out[i * 3 + j] = Math.max(0, Math.min(255, o[j]));
      }
    }
  }
  const png = await sharp(out, { raw: { width: S, height: S, channels: 3 } }).png().toBuffer(), h = [...png].reduce((s, v) => (s * 31 + v) >>> 0, 7).toString(16), dk = `hacli-${ad}-${h}`;
  await ktx2(png, `${CIKTI}/doku/${dk}.ktx2`, { tur: 'renk', boy: S });
  for (const m of doc.getRoot().listMaterials()) m.setExtras({ ...m.getExtras(), doku: dk });
  const k = dosyaAdi(KISI(ad)), boyut = await yaz(doc, `${CIKTI}/kisi/${k}.glb`); fs.writeFileSync(`${CIKTI}/kisi/${k}.json`, JSON.stringify({ ...bil, kb: Math.round(boyut / 1024) }));
  if (!fs.existsSync(`${BURA}/${ad}.glb`)) fs.copyFileSync(modelYolu('@' + T.taban, 'uzak'), `${BURA}/${ad}.glb`);
  if (bak) { // önden ve arkadan düz izdüşüm
    const W = 200, Hh = 400, o = Buffer.alloc(W * 2 * Hh * 3, 190), z = new Float32Array(W * 2 * Hh).fill(-1e9);
    for (const q of mesh.listPrimitives()) { const PP = q.getAttribute('POSITION'), N = q.getAttribute('NORMAL'), U = q.getAttribute('TEXCOORD_0'), ix = q.getIndices().getArray(); for (const yon of [1, -1]) for (let t = 0; t < ix.length; t += 3) {
      const v = [0, 1, 2].map((j) => { PP.getElement(ix[t + j], a); U.getElement(ix[t + j], b); const n = []; N.getElement(ix[t + j], n); return [100 + yon * a[0] * 205 + (yon < 0 ? W : 0), 385 - a[1] * 205, yon * a[2], b[0], b[1], 0.55 + 0.5 * Math.max(0, yon * n[2] * 0.7 + n[1] * 0.5 + n[0] * yon * 0.4)]; }), [A, B, C] = v, d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(d) < 1e-9) continue;
      for (let y = Math.floor(Math.min(A[1], B[1], C[1])); y <= Math.max(A[1], B[1], C[1]); y++) for (let x = Math.floor(Math.min(A[0], B[0], C[0])); x <= Math.max(A[0], B[0], C[0]); x++) { const w0 = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / d, w1 = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / d, w2 = 1 - w0 - w1; if (Math.min(w0, w1, w2) < -0.01 || x < 0 || y < 0 || x >= W * 2 || y >= Hh) continue; const m = (f) => A[f] * w0 + B[f] * w1 + C[f] * w2, i = y * W * 2 + x; if (m(2) <= z[i]) continue; z[i] = m(2); const tu = Math.min(S - 1, Math.max(0, Math.floor(m(3) * S))), tv = Math.min(S - 1, Math.max(0, Math.floor(m(4) * S))); for (let j = 0; j < 3; j++) o[i * 3 + j] = Math.min(255, out[(tv * S + tu) * 3 + j] * m(5) * 1.25); } } }
    return sharp(o, { raw: { width: W * 2, height: Hh, channels: 3 } }).png().toBuffer();
  }
}
if (process.argv[1]?.endsWith('figur.mjs')) {
  const bak = process.argv.includes('--bak'), L = []; for (const [ad, T] of Object.entries(TURLER)) { L.push(await boya(ad, T, bak)); console.log(ad, KISI(ad)); }
  if (bak) await sharp({ create: { width: 1200, height: 800, channels: 3, background: '#fff' } }).composite(L.map((b, i) => ({ input: b, left: (i % 3) * 400, top: Math.floor(i / 3) * 400 }))).jpeg({ quality: 88 }).toFile('/tmp/claude-0/s/969133187272/scratchpad/figur.jpg');
  await ktxBitir(); process.exit(0);
}
