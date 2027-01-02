// Bilgisayarda açılan deneme paketi: derlenmiş /tarih sayfası + yerel sunucu + atıflar. İnternet gerekmez.
//   npm run build && node scripts/sahneler/deneme/paketle.mjs <çıktı klasörü>
// Sayfa HTML'leri "next start"tan alınır; içerik güvenlik ilkesi her dış bağlantıyı kapatır, canlı siteye istek gitmez.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const B = path.dirname(fileURLToPath(import.meta.url));
const K = path.resolve(B, '../../..');
const cikti = path.resolve(process.argv[2] ?? path.join(K, '.data/deneme'), 'Sehrin-Hikayesi');
const site = path.join(cikti, 'dosyalar/site');
if (fs.existsSync(cikti)) throw new Error(`${cikti} zaten var; başka bir klasör ver`);
fs.mkdirSync(site, { recursive: true });

const port = 8971;
const s = spawn('node', ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)], { cwd: K, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((c) => s.stdout.on('data', (d) => /Ready|started/i.test(String(d)) && c()));
const CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' data: blob:; worker-src 'self' blob:">`;
// Servis çalışanı denemede kurulmaz (aynı adresteki eski denemeden kalmışsa kaldırılır)
const SW = `<script>try{if('serviceWorker'in navigator){navigator.serviceWorker.getRegistrations().then(function(l){l.forEach(function(r){r.unregister()})});navigator.serviceWorker.register=function(){return new Promise(function(){})}}}catch(e){}</script>`;
const al = async (yol) => {
  const r = await fetch(`http://127.0.0.1:${port}${yol}`);
  if (!r.ok) throw new Error(`${yol}: ${r.status}`);
  const h = await r.text();
  if (!h.includes('<head>')) throw new Error(`${yol}: <head> yok`);
  return h.replace('<head>', `<head>${CSP}${SW}`);
};
try {
  for (const y of ['/tarih', '/tarih/nasil-yapildi']) {
    const d = path.join(site, `${y}.html`);
    fs.mkdirSync(path.dirname(d), { recursive: true });
    fs.writeFileSync(d, await al(y));
  }
} finally {
  s.kill();
}
fs.cpSync(path.join(K, '.next/static'), path.join(site, '_next/static'), { recursive: true });
for (const d of ['tarih', 'gezi', 'img', 'icons']) fs.cpSync(path.join(K, 'public', d), path.join(site, d), { recursive: true });
// Sahnelerin ortak havuzunda (doku, eşya, kişi) eski denemelerden kalan dosyalar pakete girmez
{
  const S = path.join(site, 'tarih/sahne'), gonder = new Set();
  const topla = (p) => { for (const m of fs.readFileSync(p).toString('latin1').matchAll(/[A-Za-z0-9_.-]{3,}/g)) gonder.add(m[0]); };
  const havuz = ['doku', 'esya', 'kisi'];
  for (const d of fs.readdirSync(S)) if (fs.existsSync(path.join(S, d, 'sahne.json'))) for (const f of ['sahne.json', 's.glb']) if (fs.existsSync(path.join(S, d, f))) topla(path.join(S, d, f));
  // Önce kullanılan eşya ve kişiler, sonra onların dokuları
  // Yerin katmanları (yer-<kat>-r/n), kabartma ve kaya adları çalışma anında kurulur, sahne.json'da geçmez: hepsi kalır
  const kullan = (x) => /^(yer[-.]|detay\.|kaya[-.])/.test(x) || gonder.has(x) || gonder.has(x.replace(/\.[^.]+$/, '')) || gonder.has(x.split('.')[0]);
  for (const k of havuz.slice(1)) for (const f of fs.readdirSync(path.join(S, k))) if (kullan(f)) topla(path.join(S, k, f));
  let n = 0, b = 0;
  for (const k of havuz) for (const f of fs.readdirSync(path.join(S, k))) if (!kullan(f)) { const p = path.join(S, k, f); n++; b += fs.statSync(p).size; fs.rmSync(p); }
  console.log(`kullanılmayan ${n} dosya (${(b / 1e6).toFixed(0)} MB) pakete alınmadı`);
}
const govde = (b, m) => `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${b}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#120b06;color:#f3e8d2;font:18px/1.6 Georgia,serif}main{max-width:32em;padding:24px}h1{font-size:30px;font-weight:600;color:#d9ae48;margin:0 0 12px}a{color:#f1d27a}</style>${m}</html>`;
fs.writeFileSync(path.join(site, 'index.html'), govde('Şehrin Hikâyesi', '<meta http-equiv="refresh" content="0;url=/tarih"><main><a href="/tarih">Belgeseli aç</a></main>'));
fs.writeFileSync(path.join(site, 'yok.html'), govde('Bu denemede yok', '<main><h1>Bu sayfa denemede yok</h1><p>Paket yalnız Tarih sayfasını içerir. Kitaplığın öbür sayfaları canlı sitede olduğu gibi duruyor.</p><p><a href="/tarih">Belgesele dön</a></p></main>'));

for (const d of ['sunucu.ps1', 'sunucu.mjs', 'baslat.sh']) fs.copyFileSync(path.join(B, d), path.join(cikti, 'dosyalar', d));
for (const d of ['BASLAT.bat', 'OKUBENI.txt']) fs.copyFileSync(path.join(B, d), path.join(cikti, d));
const dizin = JSON.parse(fs.readFileSync(path.join(K, 'lib/tarih/sahne-dizini.json'), 'utf8'));
const satir = ['LİSANS VE ATIFLAR', '', 'Sahnelerde kullanılan, başkalarına ait modeller:', ''];
for (const a of dizin.atif) satir.push(`${a.eser}, ${a.kisi} (${a.lisans})`, `  ${a.kaynak}`);
satir.push('', 'Sahnelerin tarihî kaynakları:', '');
for (const v of Object.values(dizin.sahneler)) satir.push(`${v.ad} (${v.tarih}): ${v.kaynaklar.map((k) => k.ad + (k.url ? ` ${k.url}` : '')).join('; ')}`);
for (const d of ['public/tarih/ATIF.md', 'docs/tarih-3b/ATIFLAR.md']) if (fs.existsSync(path.join(K, d))) satir.push('', fs.readFileSync(path.join(K, d), 'utf8'));
satir.push('', 'Yazılım: three.js, Next.js, React (MIT).');
fs.writeFileSync(path.join(cikti, 'LISANS-ATIF.txt'), '\ufeff' + satir.join('\r\n'));

const hepsi = [];
const gez = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) gez(p); else hepsi.push([fs.statSync(p).size, path.relative(site, p).split(path.sep).join('/')]); } };
gez(site);
fs.writeFileSync(path.join(cikti, 'dosyalar/liste.txt'), hepsi.map(([n, p]) => `0\t${n}\t${p}`).join('\n') + '\n');
console.log(`${cikti}: ${hepsi.length} dosya, ${(hepsi.reduce((a, [n]) => a + n, 0) / 1e6).toFixed(0)} MB`);
