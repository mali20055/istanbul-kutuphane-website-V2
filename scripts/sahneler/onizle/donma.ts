// Donma ölçümü: sahneleri belgeseldeki gibi dilim dilim hazırlar, kareyi uzun tutan adımları yerleriyle verir. donma.mjs çalıştırır.
import { SahneMotoru } from '../../../components/tarih/sahne/motor';
declare global { interface Window { hazirla: (id: string) => Promise<{ sure: number; uzun: number[]; adim: [number, string][] }>; savur: (L: string[], ms: number) => Promise<{ doku: number; geo: number }> } }
// Çizimin kendisi ölçülmez (yazılımsal çizim yanıltır): yalnız sayfanın ana iş parçacığı
const al = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, k: string, ...a: unknown[]) {
  const r = (al as (...x: unknown[]) => unknown).call(this, k, ...a) as (WebGL2RenderingContext & { __b?: boolean }) | null;
  if (/webgl/.test(k) && r && !r.__b) {
    r.__b = true; const bos = () => {}; Object.assign(r, { drawElements: bos, drawArrays: bos, drawElementsInstanced: bos, drawArraysInstanced: bos });
    const ge = r.getExtension.bind(r) as (n: string) => unknown, lp = r.linkProgram.bind(r), gp = r.getProgramParameter.bind(r), t = new WeakMap<WebGLProgram, number>();
    r.getExtension = ((n: string) => (n === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR: 0x91b1 } : n === 'WEBGL_multi_draw' ? null : ge(n))) as typeof r.getExtension;
    r.linkProgram = (p) => { t.set(p, performance.now()); lp(p); }; r.getProgramParameter = (p, x) => (x === 0x91b1 ? performance.now() - (t.get(p) ?? 0) > 1200 : gp(p, x));
  }
  return r;
} as typeof al;
const motor = new SahneMotoru(document.querySelector('canvas')!, 'yuksek', true); motor.boyut(1366, 768);
const uzun: number[] = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => uzun.push(Math.round(e.duration)))).observe({ type: 'longtask' });
let adim: [number, string][] = []; const K = motor.kuyruk, ekle = K.ekle.bind(K);
K.ekle = (g, iptal) => { const yer = (new Error().stack ?? '').split('\n').slice(2, 5).map((x) => x.trim().replace(/^at (async )?/, '').replace(/https?:\S+?js:/, '')).join(' < '); let n = 0;
  return ekle((function* () { for (;;) { const t = performance.now(), r = g.next(), d = performance.now() - t; n++; if (d > 20) adim.push([Math.round(d), `adım ${n} · ${yer}`]); if (r.done) return; yield r.value; } })(), iptal); };
window.hazirla = async (id) => { uzun.length = 0; adim = []; const t = performance.now(); await motor.hazirla(id); const sure = Math.round(performance.now() - t); await new Promise((c) => setTimeout(c, 150)); return { sure, uzun: uzun.sort((a, b) => b - a).slice(0, 4), adim: adim.sort((a, b) => b[0] - a[0]).slice(0, 4) }; };
// Hızlı kaydırma: sahneler yarıda bırakılır; sonunda bellekte yalnız son üç sahne kalmalı
window.savur = async (L, ms) => { for (const id of L) { motor.hazirla(id).catch(() => {}); await new Promise((c) => setTimeout(c, ms)); } for (const id of L.slice(-3)) await motor.hazirla(id); await new Promise((c) => setTimeout(c, 800)); const m = motor.r.info.memory; return { doku: m.textures, geo: m.geometries }; };
