// Önizleme sayfası: motoru tek başına çalıştırır; cek.mjs buradan kare alır.
import { SahneMotoru } from '../../../components/tarih/sahne/motor';
import type { Seviye } from '../../../components/tarih3d/kalite';
declare global { interface Window { cek: (o: Istek) => Promise<{ url: string; bilgi: Record<string, unknown> }>; motor: SahneMotoru } }
interface Istek { id: string; an?: string; t?: number; kam?: { p: number[]; b: number[]; a?: number }; gez?: number[]; w: number; h: number; tur?: string; kalite?: number; seviye?: Seviye; yolda?: number; kx?: number; ky?: number }
let motor: SahneMotoru | null = null;
window.cek = async (o) => {
  const tuval = document.querySelector('canvas')!;
  if (!motor) { motor = window.motor = new SahneMotoru(tuval, o.seviye ?? 'yuksek', true); motor.kuyruk.butce = 400; }
  motor.boyut(o.w, o.h, o.kx ?? 0, o.ky ?? 0);
  const t0 = performance.now();
  const s = await motor.hazirla(o.id);
  const yuk = performance.now() - t0;
  const an = o.an ?? Object.keys(s.v.cekim)[0]!;
  await new Promise<void>((coz) => { if (motor!.sahne?.v.id === o.id && (motor as unknown as { istenen: { an: string } }).istenen?.an === an) return coz(); motor!.onOlay = (e) => { if (e.tur === 'hazir') coz(); }; void motor!.git(o.id, an); });
  const c = s.v.cekim[an]; const Y = motor.yonetmen;
  if (o.gez) { motor.disari(); const g = motor.iceri()!; if (o.gez.length > 1) g.koy(o.gez[0]!, o.gez[1]!, o.gez[2]); }
  else if (o.kam) { Y.sabit = true; Y.cek({ yol: [{ p: o.kam.p as [number, number, number], b: o.kam.b as [number, number, number], a: o.kam.a ?? 42 }] }, false); }
  else if (c) { Y.sabit = true; const D = o.yolda != null ? { ...c, yol: [c.yol[o.yolda]!], dar: undefined } : c; Y.cek(D, false); }
  const son = o.t ?? 6; let dt = son > 12 ? 0.1 : 0.05;
  for (let t = s.t ?? 0; t < son; t += dt) s.kare(dt, Y.kam, 1);
  const t1 = performance.now(); motor.ciz(0.001); const i = motor.r.info; const kare = performance.now() - t1;
  const url = tuval.toDataURL(o.tur ?? 'image/png', o.kalite ?? 0.9);
  return { url, bilgi: { yuk: Math.round(yuk), kare: Math.round(kare), cagri: i.render.calls, ucgen: i.render.triangles, doku: i.memory.textures, geo: i.memory.geometries, cekimler: Object.keys(s.v.cekim), hareketli: [...s.hareketli.keys()] } };
};
