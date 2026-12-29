// Yedek yerel sunucu (Node 18+), macOS ve Linux için. Windows'ta BASLAT.bat bunu kullanmaz.
// node dosyalar/sunucu.mjs [--port 8960] [--sessiz]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), 'site') + path.sep;
const arg = process.argv.slice(2);
const ilk = Number(arg[arg.indexOf('--port') + 1]) || 8960;
const METIN = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', css: 'text/css', txt: 'text/plain', vtt: 'text/vtt' };
const IKILI = { wasm: 'application/wasm', webp: 'image/webp', avif: 'image/avif', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', m4a: 'audio/mp4', woff2: 'font/woff2', glb: 'model/gltf-binary' };
let port = ilk;
const s = http.createServer((q, r) => {
  const bit = (kod) => (r.writeHead(kod, { 'content-length': 0 }), r.end());
  if (!['127.0.0.1:' + port, 'localhost:' + port].includes(q.headers.host)) return bit(403);
  if (!['GET', 'HEAD'].includes(q.method)) return bit(405);
  let ad;
  try { ad = decodeURIComponent(q.url.split('?')[0]); } catch { return bit(400); }
  if (/[\\:\0]/.test(ad)) return bit(404);
  if (ad === '/') ad = '/index.html';
  else if (!path.extname(ad)) { ad = ad.replace(/\/$/, '') + '.html'; if (!fs.existsSync(path.join(kok, ad))) ad = '/yok.html'; }
  const d = path.join(kok, ad);
  if (!d.startsWith(kok)) return bit(404);
  fs.stat(d, (e, st) => {
    if (e || !st.isFile()) return bit(404);
    const uz = path.extname(d).slice(1);
    const h = { 'cache-control': 'no-cache', 'accept-ranges': 'bytes', etag: `"${st.size.toString(16)}-${st.mtimeMs.toString(16)}"`, 'content-type': METIN[uz] ? METIN[uz] + '; charset=utf-8' : (IKILI[uz] ?? 'application/octet-stream') };
    if (q.headers['if-none-match'] === h.etag) return r.writeHead(304, h), r.end();
    const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range ?? '');
    let a = 0, b = st.size - 1, kod = 200;
    if (m && (m[1] || m[2])) { if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, st.size - +m[2]); if (a <= b) { kod = 206; h['content-range'] = `bytes ${a}-${b}/${st.size}`; } else { a = 0; b = st.size - 1; } }
    r.writeHead(kod, { ...h, 'content-length': b - a + 1 });
    if (q.method === 'HEAD' || !st.size) return r.end();
    fs.createReadStream(d, { start: a, end: b }).on('error', () => r.destroy()).pipe(r);
  });
});
s.on('error', (e) => { if (!['EADDRINUSE', 'EACCES'].includes(e.code) || port > ilk + 60) throw e; s.listen(++port, '127.0.0.1'); });
s.on('listening', () => {
  const adres = `http://127.0.0.1:${port}/tarih`;
  console.log(`Şehrin Hikâyesi denemesi açık: ${adres}\nKapatmak için Ctrl+C.`);
  if (arg.includes('--sessiz')) return;
  const [k, ...p] = { darwin: ['open', adres], win32: ['cmd', '/c', 'start', '', adres] }[process.platform] || ['xdg-open', adres];
  spawn(k, p, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
});
s.listen(port, '127.0.0.1');
