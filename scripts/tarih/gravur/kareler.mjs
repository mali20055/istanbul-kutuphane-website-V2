// Gravür haritanın hazır kareleri (K-88): WebGL açılamayan cihazda her harita anında bunlar gösterilir, ana sayfadaki
// belgesel kartı da buradan gelir. Levhalar karenin içindedir; boyut ve kenar boşlukları sayfanınkiyle aynıdır.
// usage: node scripts/tarih/gravur/kareler.mjs [http://127.0.0.1:3000] [yatay|dik|kart] [an kimliği...]   (çalışan yerel sunucu gerekir; CHROMIUM: başka bir tarayıcının yolu)
import fs from 'node:fs';
import sharp from 'sharp';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const KOK = process.argv[2] ?? 'http://127.0.0.1:3000';
const kip = process.argv[3] ?? 'yatay';
const secili = process.argv.slice(4);
const OUT = new URL('../../../public/tarih/gravur/kare/', import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });
const film = fs.readFileSync(new URL('../../../lib/tarih/gravur.ts', import.meta.url), 'utf8');
const anlar = [...film.slice(film.indexOf('const KURGU'), film.indexOf('/** Kapanış haritasının')).matchAll(/^ {2}'?([a-z0-9-]+)'?: \{/gm)].map((m) => m[1]);
const isler = kip === 'kart' ? ['katmanlar'] : [...anlar, 'atlas-0', 'atlas-1', 'atlas-2', 'atlas-3'].filter((a) => !secili.length || secili.includes(a));
const DONEM = ['byzantion', 'konstantinopolis', 'kostantiniyye', 'istanbul'];

const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const dik = kip === 'dik';
const c = await b.newContext({ viewport: dik ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: dik ? 2 : 1, isMobile: dik, hasTouch: dik });
const p = await c.newPage();
await p.addInitScript(() => sessionStorage.setItem('gravur-hep', '1')); // yavaş makinede de canlı harita kalsın
await p.goto(`${KOK}/tarih`, { waitUntil: 'load' });
await p.waitForSelector('.film-atlas', { state: 'attached', timeout: 60000 });
await p.waitForTimeout(2500);
// yalnız harita ve levhalar kalsın
await p.addStyleTag({ content: `body *:not(:has(.gravur)):not(.gravur):not(.gravur *) { visibility: hidden !important; } .gl-not { display: none; } ${kip === 'kart' ? '.gl-kok { display: none; }' : ''}` });
const hazir = () => p.waitForFunction(() => { const g = document.querySelector('.gl-tuval')?.motor; return g?.araziHazir && g.evObj.size >= 4 && g.gemiler.length && g.plan.yapi.every((y) => g.yapilar.get(`${y.id}@${y.yil ?? g.plan.yil}`)?.hazir); }, null, { timeout: 90000, polling: 200 });
for (const id of isler) {
  if (id.startsWith('atlas-')) {
    await p.evaluate(() => document.querySelector('.film-atlas').scrollIntoView({ block: 'start', behavior: 'instant' }));
    await p.evaluate((n) => document.querySelectorAll('.film-atlas .atlas-eras button')[n].click(), +id.slice(6));
  } else await p.evaluate((i) => document.getElementById(i).scrollIntoView({ block: 'start', behavior: 'instant' }), id);
  await p.waitForTimeout(1800);
  await hazir();
  await p.evaluate(async () => {
    const g = document.querySelector('.gl-tuval').motor;
    g.dur();
    Object.assign(g, { saat: 60, ucusT: 1, bas: null, gecen: 0 });
    g.kamera(0);
    for (let i = 0; i < 6; i++) g.adim(99);
    for (const y of g.yapilar.values()) if (y) y.vur = y.uVur.value = 0;
    g.ciz(0);
    for (let i = 0; i < 16; i++) { await new Promise((r) => setTimeout(r, 60)); g.onKare(); }
  });
  const clip = kip === 'kart' ? { x: 340, y: 120, width: 1100, height: 620 } : { x: 0, y: 0, width: dik ? 390 : 1440, height: dik ? 844 : 900 };
  const png = await p.screenshot({ clip });
  const ad = kip === 'kart' ? 'kart' : id.startsWith('atlas-') ? `atlas-${DONEM[+id.slice(6)]}` : id;
  await sharp(png).resize(dik ? 640 : undefined).webp({ quality: dik ? 58 : 66, effort: 6 }).toFile(`${OUT}${ad}${dik ? '-dik' : ''}.webp`);
  console.log(ad, Math.round(fs.statSync(`${OUT}${ad}${dik ? '-dik' : ''}.webp`).size / 1024), 'KB');
  await p.evaluate(() => document.querySelector('.gl-tuval').motor.basla());
}
await b.close();
