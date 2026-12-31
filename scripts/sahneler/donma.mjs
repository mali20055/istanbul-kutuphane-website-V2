// node donma.mjs --savur: yarıda bırakılan sahne bellekte iz bırakıyor mu?
// node donma.mjs [id..]: her sahnenin hazırlığı kareyi en çok ne kadar tutuyor (ms)? Belgeselde kaydırırken donma bundan gelir.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { ARA, CIKTI, KOK, SITE } from './yollar.mjs';
const { build } = createRequire(import.meta.url)(process.env.ESBUILD ?? '/tmp/claude-0/s/969133187272/scratchpad/arac/node_modules/esbuild');
const js = `${ARA}/donma.${process.pid}.js`; await build({ entryPoints: [`${KOK}/onizle/donma.ts`], bundle: true, format: 'esm', outfile: js, tsconfig: `${SITE}/tsconfig.json`, define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'error' });
const kod = fs.readFileSync(js); fs.rmSync(js); const TUR = { '.json': 'application/json', '.js': 'text/javascript', '.wasm': 'application/wasm', '.webp': 'image/webp', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><body style="margin:0"><canvas></canvas><script type="module" src="/app.js"></script>'); if (u === '/app.js') return r.writeHead(200, { 'content-type': 'text/javascript' }).end(kod);
  const f = path.join(SITE, 'public', u); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TUR[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((c) => srv.listen(0, '127.0.0.1', c)); const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await br.newPage({ viewport: { width: 1366, height: 768 } });
pg.on('pageerror', (e) => console.log('[hata]', e.message)); await pg.goto(`http://127.0.0.1:${srv.address().port}`); await pg.waitForFunction(() => window.hazirla, null, { timeout: 20000 });
const hepsi = fs.readdirSync(CIKTI).filter((d) => fs.existsSync(`${CIKTI}/${d}/sahne.json`));
if (process.argv[2] === '--savur') { const son = hepsi.slice(-3), temiz = await pg.evaluate((l) => window.savur(l, 0), son); for (const ms of [30, 250, 700]) console.log(`${ms} ms arayla ${hepsi.length} sahne:`, JSON.stringify(await pg.evaluate(([l, m]) => window.savur(l, m), [hepsi, ms])), '· yalnız son üçü:', JSON.stringify(temiz)); await br.close(); srv.close(); process.exit(0); }
const L = process.argv.length > 2 ? process.argv.slice(2) : hepsi;
for (const id of L) { const r = await pg.evaluate((i) => window.hazirla(i), id).catch((e) => ({ sure: 0, uzun: [], adim: [[0, String(e).slice(0, 200)]] })); console.log(id.padEnd(22), 'hazırlık', r.sure, 'ms · uzun işler', r.uzun.join(' ') || 'yok'); for (const [d, y] of r.adim) console.log('    ', d, 'ms', y.slice(0, 190)); }
await br.close(); srv.close();
