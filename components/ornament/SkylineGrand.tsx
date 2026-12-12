// Tarihi yarımada, Galata'dan bakış: Galata Kulesi · Haliç · Süleymaniye · Yeni Cami · Ayasofya ·
// Sultanahmet · Topkapı servileri · Kız Kulesi. Tek çizgi gravür dili; her yapı ayrı yol, mürekkeple
// soldan sağa çizilir (MOTION.md İmza 2, `.ink-draw`). Yollar burada üretilir: ölçüler tutarlı kalır.
import type { CSSProperties } from 'react';

const G = 236; // yer çizgisi

function dome(cx: number, r: number, base: number, drum = r * 0.28) {
  const top = base - drum;
  return [
    `M${cx - r} ${base}V${top}`,
    `A${r} ${r * 0.92} 0 0 1 ${cx + r} ${top}V${base}`,
    `M${cx} ${top - r * 0.92}v${-r * 0.32}`,
    `M${cx - r * 0.1} ${top - r * 1.1}h${r * 0.2}`,
  ].join('');
}

function halfDome(cx: number, r: number, base: number, dir: 1 | -1) {
  return `M${cx} ${base}A${r} ${r * 0.8} 0 0 ${dir === 1 ? 1 : 0} ${cx + dir * r * 2} ${base}`;
}

function minaret(x: number, base: number, h: number, w = 5) {
  const t = base - h;
  return [
    `M${x - w / 2} ${base}V${t}`,
    `M${x + w / 2} ${base}V${t}`,
    `M${x - w} ${base - h * 0.5}h${w * 2}`,
    `M${x - w} ${base - h * 0.78}h${w * 2}`,
    `M${x - w / 2} ${t}L${x} ${t - h * 0.16}L${x + w / 2} ${t}`,
  ].join('');
}

function cypress(x: number, base: number, h: number) {
  return `M${x} ${base}C${x - 7} ${base - h * 0.35} ${x - 4} ${base - h * 0.8} ${x} ${base - h}C${x + 4} ${base - h * 0.8} ${x + 7} ${base - h * 0.35} ${x} ${base}`;
}

function galata(x: number, base: number) {
  const w = 30;
  const h = 118;
  return [
    `M${x - w / 2} ${base}V${base - h}`,
    `M${x + w / 2} ${base}V${base - h}`,
    `M${x - w / 2 - 3} ${base - h}h${w + 6}`,
    `M${x - w / 2 - 3} ${base - h - 10}h${w + 6}`,
    ...[-9, 0, 9].map((o) => `M${x + o} ${base - h}v-10`),
    `M${x - w / 2} ${base - h - 10}L${x} ${base - h - 56}L${x + w / 2} ${base - h - 10}`,
    `M${x} ${base - h - 56}v-10`,
    ...[0.3, 0.55, 0.78].map((k) => `M${x - 3} ${base - h * k}v-9h6v9`),
  ].join('');
}

function kizKulesi(x: number, base: number) {
  return [
    `M${x - 26} ${base}h52`,
    `M${x - 16} ${base}V${base - 22}h32V${base}`,
    `M${x - 7} ${base - 22}V${base - 52}h14V${base - 22}`,
    `M${x - 9} ${base - 52}h18`,
    `M${x - 7} ${base - 52}L${x} ${base - 70}L${x + 7} ${base - 52}`,
    `M${x} ${base - 70}v-6`,
  ].join('');
}

function hills() {
  return `M150 ${G}C210 ${G - 30} 280 ${G - 52} 360 ${G - 56}S520 ${G - 40} 600 ${G - 46}S760 ${G - 62} 840 ${G - 50}S960 ${G - 18} 1010 ${G}`;
}

function water(x1: number, x2: number, y: number) {
  let d = `M${x1} ${y}`;
  for (let x = x1; x < x2; x += 24) d += `q6 -3 12 0t12 0`;
  return d;
}

type Part = { d: string; delay: number; w?: number };

const PARTS: Part[] = [
  { d: `M0 ${G}H150`, delay: 0 },
  { d: galata(78, G), delay: 120, w: 1.25 },
  { d: water(150, 1010, G + 10) + water(180, 990, G + 20), delay: 260, w: 0.8 },
  { d: hills(), delay: 300, w: 0.9 },
  // Süleymaniye (tepede)
  { d: dome(360, 46, G - 56) + halfDome(268, 23, G - 56, 1) + halfDome(406, 23, G - 56, 1) + dome(300, 14, G - 56, 4) + dome(420, 14, G - 56, 4), delay: 420, w: 1.2 },
  { d: minaret(282, G - 56, 104) + minaret(438, G - 56, 104) + minaret(250, G - 56, 76) + minaret(470, G - 56, 76), delay: 560 },
  // Yeni Cami (kıyıda)
  { d: dome(560, 30, G - 4) + dome(518, 12, G - 4, 3) + dome(602, 12, G - 4, 3), delay: 680, w: 1.1 },
  { d: minaret(498, G - 4, 86, 4) + minaret(622, G - 4, 86, 4), delay: 760 },
  // Ayasofya: büyük basık kubbe, payandalar
  { d: dome(712, 52, G - 52, 10) + halfDome(612, 25, G - 52, 1) + halfDome(764, 25, G - 52, 1) + `M600 ${G - 52}V${G - 30}H824V${G - 52}`, delay: 860, w: 1.25 },
  { d: minaret(596, G - 30, 92, 5) + minaret(828, G - 30, 92, 5) + minaret(614, G - 30, 80, 4) + minaret(810, G - 30, 80, 4), delay: 980 },
  // Sultanahmet: kubbeler çağlayanı, altı minare
  { d: dome(912, 40, G - 46, 8) + dome(870, 18, G - 46, 6) + dome(954, 18, G - 46, 6) + `M850 ${G - 46}V${G - 26}H974V${G - 46}`, delay: 1080, w: 1.2 },
  { d: [842, 862, 962, 982, 828, 996].map((x, i) => minaret(x, G - 26, i < 4 ? 98 : 84, 4)).join(''), delay: 1180 },
  // Topkapı servileri
  { d: [1012, 1030, 1046].map((x, i) => cypress(x, G, 34 + i * 6)).join(''), delay: 1280, w: 0.9 },
  { d: `M1010 ${G}H1200` + water(1040, 1200, G + 12), delay: 1320, w: 0.8 },
  { d: kizKulesi(1140, G + 4), delay: 1420, w: 1.15 },
];

export function SkylineGrand({ className = '', draw = false }: { className?: string; draw?: boolean }) {
  return (
    <svg
      viewBox="0 -20 1200 290"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`${draw ? 'ink-draw' : ''} ${className}`}
      preserveAspectRatio="xMidYMax meet"
    >
      {PARTS.map((p, i) => (
        <path key={i} d={p.d} pathLength={1} strokeWidth={p.w ?? 1} style={{ '--ink-delay': `${p.delay}ms`, '--ink-dur': '1500ms' } as CSSProperties} />
      ))}
    </svg>
  );
}
