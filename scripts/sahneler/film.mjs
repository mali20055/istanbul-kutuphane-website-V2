// Sinema katmanı denemesi: sahneden kare kare film. node film.mjs <iş.json> (id, an, w, h, kare, fps, alt, yol, sinema, bas, cik)
//
// Çıktı: <klasör>/<id>-<an>.jpg (varsayılan .ara/kare). --poster: public/tarih/sahne/<id>/kare-<an>.webp (geniş) ve kare-<an>-dar.webp (dikey)
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import sharp from 'sharp';
import { ARA, CIKTI, KOK, SITE } from './yollar.mjs';
const is = JSON.parse(fs.readFileSync(process.argv[2])), id = is.id, av = [], op = { boy: '1280x720', t: '6', cik: `${ARA}/kare`, seviye: 'yuksek' }, kamlar = [], anlar = [];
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
fs.mkdirSync(is.cik, { recursive: true }); let top = 0;
try {
  for (let no = 0; no < is.kare; no++) {
    const q = await pg.evaluate((o) => window.film(o), { ...is, no }); top += q.ms; const n = String(no).padStart(4, '0');
    for (const k of is.eski ? ['yeni', 'eski'] : ['yeni']) fs.writeFileSync(`${is.cik}/${k}-${n}.jpg`, Buffer.from(q[k].split(',')[1], 'base64'));
    if (no % 20 === 0) console.log(no, q.ms, 'ms');
  }
  console.log('bitti', is.kare, 'kare, ortalama', Math.round(top / is.kare), 'ms');
} catch (e) { console.log('[hata]', e.message); }
await br.close(); srv.close(); process.exit(0);
