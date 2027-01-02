// Sahne tariflerinin yardımcıları: belirli rastgelelik, gürültü, dizme, serpme, arazi.
// Eksen (three.js): X sağ (çoğu sahnede doğu), Y yukarı, Z izleyene doğru (güney). Ölçü metre, açı DERECE.
// Bir modelin önü +Z'ye bakar; r=90 onu +X'e, r=180 −Z'ye, r=-90 −X'e çevirir.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { SITE } from './yollar.mjs';

export function rastgele(tohum = 1) {
  let a = tohum >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.ara = (x, y) => x + (y - x) * f();
  f.sec = (d) => d[Math.floor(f() * d.length)];
  f.tam = (x, y) => Math.floor(f.ara(x, y + 1));
  return f;
}
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2147483647 >> 3); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Düzgün gürültü, 0..1 */
export function gurultu(x, y, s = 0) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const p = hash(i, j, s), q = hash(i + 1, j, s), r = hash(i, j + 1, s), t = hash(i + 1, j + 1, s);
  return (p + (q - p) * a) * (1 - b) + (r + (t - r) * a) * b;
}
export function fbm(x, y, oktav = 4, s = 0) { let t = 0, g = 0.5, n = 0; for (let i = 0; i < oktav; i++) { t += g * gurultu(x, y, s + i); n += g; g *= 0.5; x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; } return t / n; }
export const yumusak = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const kar = (a, b, t) => a + (b - a) * t;
export const derece = (a) => (a * Math.PI) / 180;
/** Noktanın kırık çizgiye uzaklığı ve çizgi boyundaki yeri */
export function cizgiye(x, z, c) {
  let en = Infinity, yer = 0, boy = 0, nx = 0, nz = 0;
  for (let i = 1; i < c.length; i++) {
    const [ax, az] = c[i - 1], [bx, bz] = c[i], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1e-6;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (L * L))), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < en) { en = d; yer = boy + t * L; nx = -dz / L; nz = dx / L; }
    boy += L;
  }
  return { d: en, yer, boy, nx, nz };
}
export function icinde(x, z, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) c = !c; } return c; }
/** Yerden n adım; her öğe için f(i, n) */
export const dizi = (n, f) => Array.from({ length: n }, (_, i) => f(i, n));
/** Kırık çizgi üstünde eşit aralıkla noktalar: {x, z, r} (r çizgi yönüne bakar, +90 sağa) */
export function cizgide(c, aralik, bas = 0) {
  const out = []; let kalan = bas;
  for (let i = 1; i < c.length; i++) {
    const [ax, az] = c[i - 1], [bx, bz] = c[i], L = Math.hypot(bx - ax, bz - az), r = (Math.atan2(bx - ax, bz - az) * 180) / Math.PI;
    let s = kalan; for (; s <= L; s += aralik) out.push({ x: ax + ((bx - ax) * s) / L, z: az + ((bz - az) * s) / L, r }); kalan = s - L;
  }
  return out;
}
/** Alan içine en az `ara` uzaklıkta serp. uygun(x,z) → olasılık 0..1 */
export function serp({ alan: [x0, z0, x1, z1], n, ara = 1, tohum = 1, uygun = () => 1, dene = 30 }) {
  const f = rastgele(tohum), H = new Map(), out = [], h = ara, k = (x, z) => Math.floor(x / h) + ',' + Math.floor(z / h);
  for (let i = 0; i < n * dene && out.length < n; i++) {
    const x = f.ara(x0, x1), z = f.ara(z0, z1); if (f() > uygun(x, z)) continue;
    let iyi = true; const a = Math.floor(x / h), b = Math.floor(z / h);
    for (let u = a - 1; u <= a + 1 && iyi; u++) for (let v = b - 1; v <= b + 1 && iyi; v++) for (const q of H.get(u + ',' + v) || []) if (Math.hypot(q[0] - x, q[1] - z) < ara) { iyi = false; break; }
    if (!iyi) continue;
    const key = k(x, z); (H.get(key) || H.set(key, []).get(key)).push([x, z]); out.push({ x, z, a: f() * 360, u: f(), v: f() });
  }
  return out;
}
/**
 * Gerçek arazi (Copernicus GLO-30, sitedeki 1453 kıyısıyla). Sahnenin (0,0)'ı enlem/boylama oturur, `aci` sahnenin −Z ekseninin
 * pusula yönüdür (0 = kuzey). h(x,z) metre döner; deniz ≤ 0.
 */
export function arazi(enlem, boylam, aci = 0) {
  const K = SITE + '/public/tarih3d/1453/', j = JSON.parse(fs.readFileSync(K + 'arazi.json')), [W, H] = j.grid, b = j.box;
  const ham = execFileSync('node', ['-e', `require(${JSON.stringify(createRequire(import.meta.url).resolve('sharp'))})('${K}arazi.png').removeAlpha().raw().toBuffer().then(b=>process.stdout.write(b))`], { maxBuffer: 1e8 });
  const al = (i, k) => { i = Math.min(W - 1, Math.max(0, i)); k = Math.min(H - 1, Math.max(0, k)); const o = (k * W + i) * 3; return (ham[o] * 256 + ham[o + 1]) / 20 - 100; };
  const c = Math.cos(derece(aci)), s = Math.sin(derece(aci)), mx = b.w / (b.lon[1] - b.lon[0]), my = b.h / (b.lat[1] - b.lat[0]);
  return (x, z) => {
    const kuzey = -z * c - x * s, dogu = x * c - z * s; // −Z ekseni `aci` yönüne bakar
    const u = ((boylam + dogu / mx - b.lon[0]) / (b.lon[1] - b.lon[0])) * (W - 1), v = ((b.lat[1] - enlem - kuzey / my) / (b.lat[1] - b.lat[0])) * (H - 1);
    const i = Math.floor(u), k = Math.floor(v), p = u - i, q = v - k;
    return (al(i, k) * (1 - p) + al(i + 1, k) * p) * (1 - q) + (al(i, k + 1) * (1 - p) + al(i + 1, k + 1) * p) * q;
  };
}
