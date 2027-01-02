// Kare al: node cek.mjs <id> [an ...] [--boy 1280x720] [--t 6] [--kam "x,y,z>x,y,z@açı"]... [--gez x,z,yön] [--cik klasör] [--poster] [--seviye yuksek] [--yolda 2] [--plan 0|hepsi [--planU 0.5]] [--kx 0.17] [--ek '{"gok":{"bulut":{"ortu":0.7}},"hava":[{"tur":"yagmur"}]}']
// --ek '{...}': sahne.json'a yalnız bu karede eklenir (nesneler birleşir, diziler uzar); --ek <klasör>: public'in önüne konan deneme dosyaları. --bekle: kare için en çok saniye (100)
// --insan eski|yeni: kişi dökümü (insan/atama/<id>.json) olan sahnede eski figürler ya da yeni insanlar; --tohum 7: rastgelelik sabitlenir (kare farkı için)
// --aday 24: kişilere yakın, önü açık kamera yerleri; numaralı tek levha <klasör>/<id>-<an>-aday.jpg ve .json (plan seçmek için, KURGU)
// Çıktı: <klasör>/<id>-<an>.jpg (varsayılan .ara/kare). --poster: public/tarih/sahne/<id>/kare-<an>.webp (geniş) ve kare-<an>-dar.webp (dikey)
// --deniz tarif: suyu sahne.json yerine tariften al (paketlemeden önce bakmak için) · --deniz '{"dalga":0.2}': üstüne yaz
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import sharp from 'sharp';
import { ARA, CIKTI, KOK, SITE } from './yollar.mjs';
const av = process.argv.slice(2), id = av.shift(), op = { boy: '1280x720', t: '6', cik: `${ARA}/kare`, seviye: 'yuksek' }, kamlar = [], anlar = [];
while (av.length) { const a = av.shift(); if (a === '--poster') op.poster = true; else if (a === '--kam') kamlar.push(av.shift()); else if (a.startsWith('--')) op[a.slice(2)] = av.shift(); else anlar.push(a); }
if (op.ek && !op.ek.trim().startsWith('{')) { op.klasor = op.ek; delete op.ek; }
if (op.deniz) op.deniz = op.deniz === 'tarif' ? (await import(`./sahneler/${id}.mjs`)).default.deniz : { ...JSON.parse(fs.readFileSync(`${CIKTI}/${id}/sahne.json`)).deniz, ...JSON.parse(op.deniz) };
const esb = process.env.ESBUILD ?? '/tmp/claude-0/s/969133187272/scratchpad/arac/node_modules/esbuild'; const { build } = createRequire(import.meta.url)(esb);
const js = `${ARA}/onizle.js`; await build({ entryPoints: [`${KOK}/onizle/sayfa.ts`], bundle: true, format: 'esm', outfile: `${js}.${process.pid}`, tsconfig: `${SITE}/tsconfig.json`, define: { 'process.env.NODE_ENV': '"development"' }, logLevel: 'error', sourcemap: false });
const kod = fs.readFileSync(`${js}.${process.pid}`); fs.rmSync(`${js}.${process.pid}`);
const TUR = { '.json': 'application/json', '.js': 'text/javascript', '.wasm': 'application/wasm', '.webp': 'image/webp', '.glb': 'model/gltf-binary' };
const kat = (a, b) => (Array.isArray(a) && Array.isArray(b) ? [...a, ...b] : a && b && typeof a === 'object' && typeof b === 'object' ? { ...a, ...Object.fromEntries(Object.entries(b).map(([k, v]) => [k, kat(a[k], v)])) } : b);
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><body style="margin:0"><canvas></canvas><script type="module" src="/app.js"></script>'); if (u === '/app.js') return r.writeHead(200, { 'content-type': 'text/javascript' }).end(kod);
  const f = (op.klasor && fs.existsSync(path.join(op.klasor, u)) ? path.join(op.klasor, u) : path.join(SITE, 'public', u));
  if (u.endsWith('/insan/atama/dizin.json')) { const L = [op.klasor, `${SITE}/public`].filter(Boolean).flatMap((k) => { try { return fs.readdirSync(path.join(k, path.dirname(u))); } catch { return []; } }); return r.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(L.filter((a) => a.endsWith('.json') && a !== 'dizin.json').map((a) => a.slice(0, -5)))); }
  if (!fs.existsSync(f)) return r.writeHead(404).end();
  if ((op.ek || op.deniz) && u.endsWith(`/${id}/sahne.json`)) { const S = JSON.parse(fs.readFileSync(f)); if (op.deniz) S.deniz = op.deniz; return r.writeHead(200, { 'content-type': TUR['.json'] }).end(JSON.stringify(op.ek ? kat(S, JSON.parse(op.ek)) : S)); }
  r.writeHead(200, { 'content-type': TUR[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((c) => srv.listen(0, '127.0.0.1', c)); const kok = `http://127.0.0.1:${srv.address().port}`;
// Makine paylaşılıyor: aynı anda en çok üç tarayıcı (ölen sürecin kilidi geçersizdir)
const sira = async () => { for (;;) { for (let n = 0; n < 3; n++) { const k = `${ARA}/kare.${n}.kilit`; try { const p = +fs.readFileSync(k, 'utf8'); try { process.kill(p, 0); continue; } catch { fs.rmSync(k, { force: true }); } } catch {} try { fs.writeFileSync(k, String(process.pid), { flag: 'wx' }); process.on('exit', () => fs.rmSync(k, { force: true })); return; } catch {} } await new Promise((r) => setTimeout(r, 400)); } }; await sira();
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: 400, height: 300 } }); let hata = 0;
pg.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver Message|swiftshader/i.test(m.text())) { hata++; if (hata < 9) console.log(`[${m.type()}]`, m.text().slice(0, 1600)); } }); pg.on('pageerror', (e) => { hata++; console.log('[hata]', e.stack?.slice(0, 900)); });
if (op.tohum) await pg.addInitScript((a) => { let t = a >>> 0; Math.random = () => { t = (t + 0x6d2b79f5) >>> 0; let x = Math.imul(t ^ (t >>> 15), t | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }, +op.tohum);
await pg.goto(kok); await pg.waitForFunction(() => window.cek, null, { timeout: 20000 }); fs.mkdirSync(op.cik, { recursive: true });
if (op.insan === 'eski') await pg.evaluate(() => window.insanKip('eski')); const J = JSON.parse(fs.readFileSync(`${CIKTI}/${id}/sahne.json`)); const [w, h] = op.boy.split('x').map(Number); const isler = [];
if (kamlar.length) kamlar.forEach((k, i) => { const [p, q] = k.split('>'), [b, a] = q.split('@'); isler.push({ ad: `kam${i}`, an: anlar[0], kam: { p: p.split(',').map(Number), b: b.split(',').map(Number), a: a ? +a : 42 } }); });
else if (op.gez) isler.push({ ad: 'gez', gez: op.gez.split(',').map(Number) });
else if (op.plan === 'hepsi') { const K = JSON.parse(fs.readFileSync(new URL('./kurgu-secim.json', import.meta.url))); for (const an of anlar.length ? anlar : Object.keys(J.cekim)) (K[`${id}/${an}`] ?? []).forEach((_, n) => isler.push({ ad: `${an}-plan${n}`, an, plan: n, planU: op.planU != null ? +op.planU : 0.5 })); }
else for (const an of anlar.length ? anlar : Object.keys(J.cekim)) isler.push({ ad: an + (op.yolda ? `-${op.yolda}` : '') + (op.plan ? `-plan${op.plan}` : ''), an });
const al = async (i, w, h) => { const s = await Promise.race([pg.evaluate((o) => window.cek(o), { id, w, h, t: +op.t, seviye: op.seviye, yolda: op.yolda != null ? +op.yolda : undefined, plan: op.plan != null ? +op.plan : undefined, planU: op.planU != null ? +op.planU : undefined, kx: op.kx ? +op.kx : undefined, ky: op.ky ? +op.ky : undefined, sinema: op.sinema ? JSON.parse(op.sinema) : undefined, ...i }), new Promise((_, r) => setTimeout(() => r(new Error('kare süresinde gelmedi')), 1000 * (op.bekle ?? 100)))]); return { b: Buffer.from(s.url.split(',')[1], 'base64'), bilgi: s.bilgi }; };
try {
  if (op.aday) for (const i of isler) {
    const kw = 384, kh = 216, sut = 4, sn = { canli: 5, ...(op.sinema ? JSON.parse(op.sinema) : {}) }; await al({ ...i, sinema: { canli: 1 } }, kw, kh);
    const A = await pg.evaluate(([an, n]) => window.adaylar(an, n), [i.an, +op.aday]), P = []; console.log(`${i.an}: ${A.length} aday`);
    for (const [n, k] of A.entries()) { const { b } = await al({ an: i.an, kam: k, sinema: { ...sn, aciklik: 0.05, netlik: Math.hypot(...k.p.map((q, j) => q - k.b[j])) } }, kw, kh); P.push({ input: await sharp(b).resize(kw, kh).composite([{ input: Buffer.from(`<svg width="${kw}" height="26"><rect width="${kw}" height="26" fill="#000" fill-opacity=".6"/><text x="6" y="18" font-size="14" fill="#fff" font-family="sans-serif">${n} ${k.ad.replace(/[<&]/g, '')}</text></svg>`), left: 0, top: kh - 26 }]).jpeg().toBuffer(), left: (n % sut) * kw, top: Math.floor(n / sut) * kh }); }
    const f = `${op.cik}/${id}-${i.an}-aday`; await sharp({ create: { width: sut * kw, height: Math.max(1, Math.ceil(P.length / sut)) * kh, channels: 3, background: '#111' } }).composite(P).jpeg({ quality: 84 }).toFile(`${f}.jpg`); fs.writeFileSync(`${f}.json`, JSON.stringify(A)); console.log(`${f}.jpg`);
  }
  else for (const i of isler) {
    if (op.poster) { for (const [ek, W, H, en, kx, ky] of [['', 1920, 1016, 1920, 0.166, -0.035], ['-dar', 900, 1160, 900, 0, -0.06]]) { const { b } = await al({ ...i, kx, ky }, W, H); await sharp(b).resize(en).webp({ quality: 74, effort: 5 }).toFile(`${CIKTI}/${id}/kare-${i.ad}${ek}.webp`); } console.log('poster', i.ad); continue; }
    const { b, bilgi } = await al(i, w, h); const f = `${op.cik}/${id}-${i.ad}.jpg`; await sharp(b).jpeg({ quality: 88 }).toFile(f); console.log(f, JSON.stringify(bilgi));
  }
} catch (e) { console.log('[hata]', e.message); hata++; }
await br.close(); srv.close(); if (hata) console.log(`${hata} hata/uyarı`); process.exit(0);
