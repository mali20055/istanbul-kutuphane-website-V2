// scene.html'i başsız Chromium'da (yazılım WebGL) kare kare çizer → <çıkış>/f0000.png … (K-40)
// Çalıştır: DATA_DIR=<prep.py çıktısı> SCENE=ucus node scripts/tarih/video/render.cjs <çıkış> <kare sayısı> [W H SS NSUB] [kareler]
//   W×H: çıktı boyu (1920×1080); SS: büyük çizim katı (2); NSUB: kare başına alt kare (1; hızlı kamerada ince kıyı
//   çizgisi alt kare sayısı kadar çoğalır, bu yüzden kapalı); kareler: "0,10,359" (deneme). MSAA=0: çoklu örneklemesiz
// three.js depodaki node_modules'tan, veri dosyaları DATA_DIR'den sunulur. Chromium başka yerdeyse PW_CHROMIUM_PATH.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const dir = __dirname, root = path.resolve(dir, '../../..'), data = process.env.DATA_DIR || dir;
const [out, N0, W0, H0, SS0, SUB0, only] = process.argv.slice(2);
const N = +(N0 || 300), w = +(W0 || 1920), h = +(H0 || 1080), ss = +(SS0 || 2), sub = +(SUB0 || 1);
if (!out) throw new Error('kullanım: render.cjs <çıkış> <kare sayısı> [W H SS NSUB] [kareler]');
fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.json': 'application/json' };
const resolve = (u) => {
  if (u === '/three.module.js' || u === '/three.core.js') return path.join(root, 'node_modules/three/build', u);
  if (u.startsWith('/jsm/lines/')) return path.join(root, 'node_modules/three/examples', u);
  const a = path.join(dir, u);
  return fs.existsSync(a) ? a : path.join(data, u);
};
const srv = http.createServer((q, r) => {
  const f = resolve(decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
}).listen(0, async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('console', (m) => { if (!/GPU stall/.test(m.text())) console.log('console', m.text()); });
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(`http://127.0.0.1:${port}/scene.html?w=${w}&h=${h}&ss=${ss}&sub=${sub}&n=${N}${process.env.MSAA ? `&msaa=${process.env.MSAA}` : ''}&scene=${process.env.SCENE || 'ucus'}`);
  await p.waitForFunction(() => window.ready, null, { timeout: 180000 });
  const list = only ? only.split(',').map(Number) : [...Array(N).keys()];
  const t0 = Date.now();
  for (const i of list) {
    await p.evaluate((i) => window.frame(i), i);
    await p.locator('canvas').screenshot({ path: path.join(out, `f${String(i).padStart(4, '0')}.png`) });
  }
  console.log('frames', list.length, 'ms', Date.now() - t0);
  await b.close();
  srv.close();
});
