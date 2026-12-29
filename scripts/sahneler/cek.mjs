// Kare al: node cek.mjs <id> [an ...] [--boy 1280x720] [--t 6] [--kam "x,y,z>x,y,z@açı"]... [--gez x,z,yön] [--cik klasör] [--poster] [--seviye yuksek] [--yolda 2] [--kx 0.17]
// Çıktı: <klasör>/<id>-<an>.jpg (varsayılan .ara/kare). --poster: public/tarih/sahne/<id>/kare-<an>.webp (geniş) ve kare-<an>-dar.webp (dikey)
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import sharp from 'sharp';
import { ARA, CIKTI, KOK, SITE } from './yollar.mjs';
const av = process.argv.slice(2), id = av.shift(), op = { boy: '1280x720', t: '6', cik: `${ARA}/kare`, seviye: 'yuksek' }, kamlar = [], anlar = [];
while (av.length) { const a = av.shift(); if (a === '--poster') op.poster = true; else if (a === '--kam') kamlar.push(av.shift()); else if (a.startsWith('--')) op[a.slice(2)] = av.shift(); else anlar.push(a); }
const esb = process.env.ESBUILD ?? '/tmp/claude-0/s/969133187272/scratchpad/arac/node_modules/esbuild'; const { build } = createRequire(import.meta.url)(esb);
const js = `${ARA}/onizle.js`; await build({ entryPoints: [`${KOK}/onizle/sayfa.ts`], bundle: true, format: 'esm', outfile: `${js}.${process.pid}`, tsconfig: `${SITE}/tsconfig.json`, define: { 'process.env.NODE_ENV': '"development"' }, logLevel: 'error', sourcemap: false });
const kod = fs.readFileSync(`${js}.${process.pid}`); fs.rmSync(`${js}.${process.pid}`);
const TUR = { '.json': 'application/json', '.js': 'text/javascript', '.wasm': 'application/wasm', '.webp': 'image/webp', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><body style="margin:0"><canvas></canvas><script type="module" src="/app.js"></script>'); if (u === '/app.js') return r.writeHead(200, { 'content-type': 'text/javascript' }).end(kod);
  const f = path.join(SITE, 'public', u); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TUR[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((c) => srv.listen(0, '127.0.0.1', c)); const kok = `http://127.0.0.1:${srv.address().port}`;
// Makine paylaşılıyor: aynı anda en çok üç tarayıcı (ölen sürecin kilidi geçersizdir)
const sira = async () => { for (;;) { for (let n = 0; n < 3; n++) { const k = `${ARA}/kare.${n}.kilit`; try { const p = +fs.readFileSync(k, 'utf8'); try { process.kill(p, 0); continue; } catch { fs.rmSync(k, { force: true }); } } catch {} try { fs.writeFileSync(k, String(process.pid), { flag: 'wx' }); process.on('exit', () => fs.rmSync(k, { force: true })); return; } catch {} } await new Promise((r) => setTimeout(r, 400)); } }; await sira();
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: 400, height: 300 } }); let hata = 0;
pg.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver Message|swiftshader/i.test(m.text())) { hata++; if (hata < 9) console.log(`[${m.type()}]`, m.text().slice(0, 1600)); } }); pg.on('pageerror', (e) => { hata++; console.log('[hata]', e.stack?.slice(0, 900)); });
await pg.goto(kok); await pg.waitForFunction(() => window.cek, null, { timeout: 20000 }); fs.mkdirSync(op.cik, { recursive: true });
const J = JSON.parse(fs.readFileSync(`${CIKTI}/${id}/sahne.json`)); const [w, h] = op.boy.split('x').map(Number); const isler = [];
if (kamlar.length) kamlar.forEach((k, i) => { const [p, q] = k.split('>'), [b, a] = q.split('@'); isler.push({ ad: `kam${i}`, an: anlar[0], kam: { p: p.split(',').map(Number), b: b.split(',').map(Number), a: a ? +a : 42 } }); });
else if (op.gez) isler.push({ ad: 'gez', gez: op.gez.split(',').map(Number) });
else for (const an of anlar.length ? anlar : Object.keys(J.cekim)) isler.push({ ad: an + (op.yolda ? `-${op.yolda}` : ''), an });
const al = async (i, w, h) => { const s = await Promise.race([pg.evaluate((o) => window.cek(o), { id, w, h, t: +op.t, seviye: op.seviye, yolda: op.yolda != null ? +op.yolda : undefined, kx: op.kx ? +op.kx : undefined, ky: op.ky ? +op.ky : undefined, ...i }), new Promise((_, r) => setTimeout(() => r(new Error('kare 100 sn içinde gelmedi')), 100000))]); return { b: Buffer.from(s.url.split(',')[1], 'base64'), bilgi: s.bilgi }; };
try {
  for (const i of isler) {
    if (op.poster) { for (const [ek, W, H, en, kx, ky] of [['', 1920, 1016, 1920, 0.166, -0.035], ['-dar', 900, 1160, 900, 0, -0.06]]) { const { b } = await al({ ...i, kx, ky }, W, H); await sharp(b).resize(en).webp({ quality: 74, effort: 5 }).toFile(`${CIKTI}/${id}/kare-${i.ad}${ek}.webp`); } console.log('poster', i.ad); continue; }
    const { b, bilgi } = await al(i, w, h); const f = `${op.cik}/${id}-${i.ad}.jpg`; await sharp(b).jpeg({ quality: 88 }).toFile(f); console.log(f, JSON.stringify(bilgi));
  }
} catch (e) { console.log('[hata]', e.message); hata++; }
await br.close(); srv.close(); if (hata) console.log(`${hata} hata/uyarı`); process.exit(0);
