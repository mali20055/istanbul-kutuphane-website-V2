// .ara/<id> → public/tarih/sahne/<id>/: s.glb, isik.webp, ortam.webp, yuru.bin, zemin.bin, sahne.json
import fs from 'node:fs';
import zlib from 'node:zlib';
import { io, yaz, flatten, prune, weld } from './glb.mjs';
import { ktx2, ktxBitir } from './doku.mjs';
import { ARA, CIKTI, arsiv } from './yollar.mjs';
import { dosyaAdi, esyaYap, kisiYap } from './varlik.mjs';
const id = process.argv[2], D = `${ARA}/${id}`, C = `${CIKTI}/${id}`; fs.mkdirSync(C, { recursive: true });
const Y = JSON.parse(fs.readFileSync(`${D}/yer.json`)), K = JSON.parse(fs.readFileSync(`${D}/kur.json`)), L = JSON.parse(fs.readFileSync(`${D}/isik.json`));
const atif = new Map(); const atifEkle = (m) => { if (m[0] === '~') { const a = arsiv().get(m.slice(1)); atif.set(a.Kod, { eser: a.Eser, kisi: a['Üretici'], kaynak: a.Kaynak, lisans: a.Lisans }); } };
[...Y.yapilar, ...Y.esya, ...Y.agac, ...Y.hareketli].forEach((o) => atifEkle(o.m));
// ---- sabit geometri
let sabitKB = 0;
if (fs.existsSync(`${D}/statik.glb`)) {
  const doc = await io.read(`${D}/statik.glb`);
  for (const m of doc.getRoot().listMaterials()) {
    const e = K.malzeme[m.getName()]; if (!e) throw new Error('malzeme tanımı yok: ' + m.getName());
    const yakin = 1024, x = { ...e };
    for (const [a, tur, b] of [['doku', e.alfa === 'kes' ? 'alfa' : 'renk', yakin], ['normal', 'normal', 512]]) if (e[a]) { const f = K.doku[e[a]], ad = e[a].toLowerCase().replace(/[^a-z0-9-]+/g, '-'); await ktx2(`${ARA}/doku/${f.dosya}`, `${CIKTI}/doku/${ad}.ktx2`, { tur, boy: b }); x[a] = ad; }
    delete x.pm; if (x.alfa === 'kes') x.alfa = 0.4; if (e.pm) { x.puruz = 0.92; x.metal = 0; }
    m.setExtras(x);
  }
  await doc.transform(prune({ keepExtras: true, keepAttributes: true }), weld()); sabitKB = (await yaz(doc, `${C}/s.glb`, { konum: true })) / 1024;
}
// ---- paylaşılan modeller
const grupla = async (L2, S) => { const G = new Map(); for (let i = 0; i < L2.length; i++) { const o = L2[i], r = await esyaYap(o.m, o.lod); if (!G.has(r.k)) G.set(r.k, { k: r.k, m: o.m, y: [] }); const s = +(S[i] ?? 1).toFixed(4); G.get(r.k).y.push([o.x, o.y, o.z, o.r, s * (o.sx ?? 1), s * (o.sy ?? 1), s * (o.sz ?? 1), o.egX ?? 0, o.egZ ?? 0].map((v) => +v.toFixed(3))); } return [...G.values()]; };
const esya = await grupla(Y.esya, K.esyaOlcek), agac = await grupla(Y.agac, K.agacOlcek), hareketli = [];
for (let i = 0; i < Y.hareketli.length; i++) { const o = Y.hareketli[i], r = await esyaYap(o.m, o.lod); hareketli.push({ ad: o.ad, k: r.k, x: o.x, y: o.y, z: o.z, r: o.r, s: K.hareketliOlcek[i], min: r.min, max: r.max, gizle: o.gizle, yuz: o.yuz, yol: o.yol, hiz: o.hiz, dongu: o.dongu, kurek: o.kurek, bas: o.bas, s3: o.sx || o.sy || o.sz ? [o.sx ?? 1, o.sy ?? 1, o.sz ?? 1] : undefined, eg: o.egX || o.egZ ? [o.egX ?? 0, o.egZ ?? 0] : undefined }); }
const kisiler = {}; for (const g of Y.kalabalik) { for (const a of g.kim) { const q = await kisiYap(a); kisiler[a] = q.k; } }
const aksesuar = {}; for (const [a, x] of Object.entries(Y.aksesuar)) { atifEkle(x.m ?? ''); aksesuar[a] = { ...x, k: x.m ? (await esyaYap(x.m, x.lod ?? 'yakin')).k : undefined }; }
// ---- zemin ve yürüme
let zemin = null;
if (Y.zemin) { const h = fs.readFileSync(`${D}/zemin-h.bin`), w = fs.readFileSync(`${D}/zemin-w.bin`), H = new Float32Array(h.buffer, h.byteOffset, h.length / 4); let a = Infinity, b = -Infinity; for (const v of H) { a = Math.min(a, v); b = Math.max(b, v); } const q = new Uint16Array(H.length); H.forEach((v, i) => (q[i] = Math.round(((v - a) / Math.max(1e-6, b - a)) * 65535))); fs.writeFileSync(`${C}/zemin.bin`, Buffer.concat([Buffer.from(q.buffer), w])); zemin = { x: Y.zemin.x, z: Y.zemin.z, kat: Y.zemin.kat, olcek: Y.zemin.olcek, alt: +a.toFixed(3), ust: +b.toFixed(3), uv: K.zuv }; }
if (K.yuru) fs.copyFileSync(`${D}/yuru.bin`, `${C}/yuru.bin`); else fs.rmSync(`${C}/yuru.bin`, { force: true });
let cim = null; if (Y.cim.length) { const f = new Float32Array(Y.cim.length * 5); Y.cim.forEach((c, i) => f.set([c.x, c.y, c.z, c.s, c.t], i * 5)); fs.writeFileSync(`${C}/cim.bin`, Buffer.from(f.buffer)); cim = Y.cim.length; }
const kalabalik = Y.kalabalik.map((g) => ({ ...g, kim: g.kim.map((a) => kisiler[a]) }));
const J = { id, ad: Y.ad, tarih: Y.tarih, odak: Y.odak, yaricap: Y.yaricap, gok: { ...K.gok, sis: Y.gok?.sis ?? null, pozlama: Y.gok?.pozlama ?? 1, ic: !!Y.gok?.ic, yansima: Y.gok?.yansima ?? null, titresim: Y.gok?.titresim ?? 0, bulut: Y.gok?.bulut }, gunes: K.gunes, isik: { olcek: L.olcek, ortam: L.ortam, alan: (K.ortam ?? JSON.parse(fs.readFileSync(`${C}/sahne.json`)).isik).alan }, deniz: Y.deniz, zemin, sabit: fs.existsSync(`${D}/statik.glb`), modul: K.modul, esya, agac, hareketli, cim, kisi: Object.values(kisiler), aksesuar, kalabalik, yuru: K.yuru, gez: Y.gez, cekim: Y.cekim, bilgi: Y.bilgi, ses: Y.ses, belge: Y.belge, ozel: Y.ozel, hava: Y.hava, yipranma: Y.yipranma, yer: Y.yer, atif: [...atif.values()] };
fs.writeFileSync(`${C}/sahne.json`, JSON.stringify(J));
await ktxBitir();
// ---- ağırlık raporu: bu sahnenin indireceği bütün dosyalar
const d = new Set([...fs.readdirSync(C).filter((f) => !/^kare/.test(f)).map((f) => `${C}/${f}`)]); const dokular = new Set();
const glbler = [...[...esya, ...agac, ...hareketli].map((e) => `${CIKTI}/esya/${e.k}.glb`), ...J.kisi.map((k) => `${CIKTI}/kisi/${k}.glb`), ...Object.values(aksesuar).filter((a) => a.k).map((a) => `${CIKTI}/esya/${a.k}.glb`), ...(J.sabit ? [`${C}/s.glb`] : [])];
for (const g of new Set(glbler)) { d.add(g); const b = fs.readFileSync(g), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12))); for (const m of j.materials ?? []) for (const a of ['doku', 'normal']) if (m.extras?.[a]) dokular.add(m.extras[a]); }
for (const k of zemin?.kat ?? []) { const q = Y.yer?.kat?.[k] ?? k; dokular.add(`yer-${q}-r`); dokular.add(`yer-${q}-n`); }
for (const t of dokular) d.add(`${CIKTI}/doku/${t}.ktx2`);
let top = 0; for (const f of d) top += fs.statSync(f).size; const js = zlib.gzipSync(fs.readFileSync(`${C}/sahne.json`)).length;
console.log(`${id}: toplam ${(top / 1e6).toFixed(1)} MB (${dokular.size} doku, sabit ${Math.round(sabitKB)} KB, sahne.json gz ${Math.round(js / 1024)} KB), kişi modeli ${J.kisi.length}, eşya türü ${esya.length}, ağaç türü ${agac.length}`);
if (top > 26e6) console.warn('UYARI: sahne 26 MB sınırını aşıyor; orta düzey ya da daha az tür kullan');
