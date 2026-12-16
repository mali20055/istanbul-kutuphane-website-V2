// PWA ikonlarını ve iOS açılış görsellerini üretir (PWA.md §2). Tek seferlik; çıktılar public/icons'ta.
// Kullanım: PW_CHROMIUM_PATH=/opt/pw-browsers/chromium node scripts/make-icons.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = 'public/icons';
mkdirSync(OUT, { recursive: true });

// Şemse madalyonu: koyu ceviz zemin, varak altın sekiz kollu yıldız, içinde kitap/kubbe.
const semse = (stroke = '#E2BC5C', fill = '#D9AE48') => `
<g fill="none" stroke="${stroke}" stroke-linejoin="round">
  <circle cx="50" cy="50" r="34" stroke-width="1.6" opacity=".55"/>
  <path stroke-width="2.4" d="M50 18 57.5 31.9 72.6 27.4 68.1 42.5 82 50 68.1 57.5 72.6 72.6 57.5 68.1 50 82 42.5 68.1 27.4 72.6 31.9 57.5 18 50 31.9 42.5 27.4 27.4 42.5 31.9Z"/>
  <path fill="${fill}" stroke="none" d="M50 38c-6 0-10 5-10 10v1h20v-1c0-5-4-10-10-10Z"/>
  <path fill="${fill}" stroke="none" d="M38 51h24v2H38zM40 55h7v9h-7zM53 55h7v9h-7z" opacity=".9"/>
  <path stroke-width="1.6" d="M50 33v5"/>
</g>`;

const svg = ({ size, pad = 0, round = 0.22, bg = true }) => {
  const s = 100;
  const inner = (1 - pad * 2) * s;
  const off = pad * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${s} ${s}">
  <defs><radialGradient id="g" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#2B1B10"/><stop offset="1" stop-color="#140D08"/></radialGradient></defs>
  ${bg ? `<rect width="${s}" height="${s}" rx="${round * s}" fill="url(#g)"/>` : ''}
  <g transform="translate(${off} ${off}) scale(${inner / s})">${semse()}</g></svg>`;
};

const shortcut = (glyph) => `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="22" fill="#140D08"/><g fill="none" stroke="#E2BC5C" stroke-width="7" stroke-linecap="round">${glyph}</g></svg>`;

const icons = [
  ['icon-192.png', svg({ size: 192 }), 192, 192],
  ['icon-512.png', svg({ size: 512 }), 512, 512],
  ['maskable-512.png', svg({ size: 512, pad: 0.12, round: 0 }), 512, 512],
  ['apple-touch-icon.png', svg({ size: 180, round: 0 }), 180, 180],
  ['sc-ekle.png', shortcut('<path d="M50 28v44M28 50h44"/>'), 96, 96],
  ['sc-ara.png', shortcut('<circle cx="45" cy="45" r="17"/><path d="M58 58l14 14"/>'), 96, 96],
  ['sc-sahaf.png', shortcut('<path d="M28 31v38M40 31v38M50 31v38M60 31v38M72 31v38"/>'), 96, 96],
];

// iOS açılış görselleri: [genişlik, yükseklik, cihaz css genişliği, yüksekliği, oran]
export const STARTUP = [
  [1290, 2796, 430, 932, 3],
  [1179, 2556, 393, 852, 3],
  [1284, 2778, 428, 926, 3],
  [1170, 2532, 390, 844, 3],
  [1125, 2436, 375, 812, 3],
  [828, 1792, 414, 896, 2],
  [750, 1334, 375, 667, 2],
];

const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {});
const page = await browser.newPage();
for (const [name, markup, w, h] of icons) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<html><body style="margin:0;background:transparent">${markup}</body></html>`);
  writeFileSync(`${OUT}/${name}`, await page.locator('svg').screenshot({ omitBackground: true }));
}
for (const [w, h] of STARTUP) {
  await page.setViewportSize({ width: w, height: h });
  const m = Math.round(w * 0.28);
  await page.setContent(`<html><body style="margin:0;width:${w}px;height:${h}px;background:#140D08;display:grid;place-items:center">${svg({ size: m, bg: false })}</body></html>`);
  writeFileSync(`${OUT}/acilis-${w}x${h}.png`, await page.screenshot());
}
await browser.close();
writeFileSync(`${OUT}/README.md`, '`scripts/make-icons.mjs` ile üretildi. Elle düzenleme: betiği değiştirip yeniden çalıştır.\n');
console.log('ikonlar hazır');
