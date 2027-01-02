// Önizleme sayfası: motoru tek başına çalıştırır; cek.mjs buradan kare alır.
import { SahneMotoru } from '../../../components/tarih/sahne/motor';
import type { SinemaAyar } from '../../../components/tarih/sahne/sinema';
import { gorunus } from '../../../components/tarih/sahne/gorunus';
import { insanSecim } from '../../../components/tarih/sahne/parcali';
import { KURGU } from '../../../components/tarih/sahne/kurgu';
import { adaylar, type Aday } from './adaylar';
import type { Seviye } from '../../../components/tarih3d/kalite';
declare global { interface Window { insanKip: (k: 'eski' | 'yeni') => void; cek: (o: Istek) => Promise<{ url: string; bilgi: Record<string, unknown> }>; motor: SahneMotoru; adaylar: (an: string, n: number) => Promise<Aday[]>; planDolu: (id: string, an: string) => Promise<number[]>; film: (o: Film) => Promise<{ yeni: string; eski: string; ms: number }> } }
interface Istek { id: string; an?: string; t?: number; kam?: { p: number[]; b: number[]; a?: number }; gez?: number[]; w: number; h: number; tur?: string; kalite?: number; seviye?: Seviye; yolda?: number; plan?: number; planU?: number; kx?: number; ky?: number; sinema?: (Partial<SinemaAyar> & { alt?: number; canli?: number }) | 'eski' }
type N3 = [number, number, number];
interface Film { id: string; an: string; w: number; h: number; no: number; kare: number; fps: number; alt: number; yol: { p: N3; b: N3; a: number }[]; sinema: Partial<SinemaAyar>; bas: number; eski?: boolean; /** Kurgudaki plan (sitedeki kamera ve netlikle) */ plan?: number }
let motor: SahneMotoru | null = null;
/** cek.mjs --insan: kişi dökümü olan sahnede eski figürlerle yeni insanları karşılaştırmak için */
window.insanKip = (k) => void (insanSecim.kip = k);
window.adaylar = (an, n) => adaylar(motor!, an, n);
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
  else if (c) { Y.sabit = true; const D = o.yolda != null ? { ...c, yol: [c.yol[o.yolda]!], dar: undefined } : c; Y.cek({ ...D, ...KURGU[an] }, false); if (o.plan != null) Y.planAc(o.plan, (KURGU[an]?.planlar[o.plan]?.sn ?? 0) * (o.planU ?? 0.5)); }
  const son = o.t ?? 6; let dt = son > 12 ? 0.1 : 0.05;
  for (let t = s.t ?? 0; t < son; t += dt) s.kare(dt, Y.kam, 1);
  // Durağan kare alt karelerden toplanır; `canli`: gerçek zamanlı yolun n kare sonraki hâli; 'eski': sinema katmanı olmadan
  const t1 = performance.now(), { alt = 4, canli = 0, ...ek } = o.sinema && o.sinema !== 'eski' ? o.sinema : {}; motor.sinemaEk = ek;
  if (o.sinema === 'eski') { motor.ciz(0.001, 1); motor.r.setRenderTarget(null); motor.r.render(s.kok, Y.kam); } else if (canli) for (let n = 0; n < canli; n++) motor.ciz(1 / 60); else motor.ciz(0.001, alt);
  motor.r.getContext().finish(); const i = motor.r.info; const kare = performance.now() - t1;
  const url = tuval.toDataURL(o.tur ?? 'image/png', o.kalite ?? 0.9);
  return { url, bilgi: { yuk: Math.round(yuk), kare: Math.round(kare), cagri: i.render.calls, ucgen: i.render.triangles, doku: i.memory.textures, geo: i.memory.geometries, cekimler: Object.keys(s.v.cekim), hareketli: [...s.hareketli.keys()] } };
};

/** Filmin bir karesi: aynı kamera ve aynı anla eski çizim ile sinema katmanı. Alt kareler sahneyi de ilerletir (hareket bulanıklığı). */
window.film = async (o) => {
  if (!o.no) await window.cek({ id: o.id, an: o.an, w: o.w, h: o.h, t: o.bas });
  const s = motor!.sahne!, K = motor!.yonetmen.kam, r = motor!.r, tuval = motor!.tuval, S = motor!.sinema!; S.a = { ...gorunus(s.v, o.an), ...o.sinema };
  if (o.plan != null) {
    const t1 = performance.now(), Y = motor!.yonetmen;
    motor!.sinemaEk = o.sinema;
    if (!o.no) { Y.sabit = false; Y.cek({ ...s.v.cekim[o.an]!, ...KURGU[o.an] }, false, true); Y.planAc(o.plan, 0); for (let i = 0; i < 10; i++) motor!.ciz(0.0001); }
    motor!.ciz(1 / o.fps);
    return { yeni: tuval.toDataURL('image/jpeg', 0.95), eski: '', ms: Math.round(performance.now() - t1) };
  }
  const t0 = performance.now(), poz = s.v.cekim[o.an]?.poz ?? s.v.gok.pozlama;
  const kur = (t: number) => {
    const u = Math.min(1, Math.max(0, t)), e = u * u * (3 - 2 * u) * 0.6 + u * 0.4, x = e * (o.yol.length - 1), i = Math.min(o.yol.length - 2, Math.floor(x)), f = x - i, A = o.yol[i]!, B = o.yol[i + 1]!;
    const m = (a: N3, b: N3) => a.map((q, j) => q + (b[j]! - q) * f) as N3;
    K.clearViewOffset(); K.aspect = o.w / o.h; K.fov = A.a + (B.a - A.a) * f; K.position.set(...m(A.p, B.p)); K.up.set(0, 1, 0); K.lookAt(...m(A.b, B.b)); K.updateProjectionMatrix(); K.updateMatrixWorld();
  };
  kur(o.no / o.kare); s.kare(0.5 / o.fps, K, 1);
  r.toneMappingExposure = poz; r.shadowMap.autoUpdate = true; if (s.deniz && s.v.deniz?.yansima) s.deniz.yansit(r, s.kok, K);
  let eski = ''; if (o.eski) { r.setRenderTarget(null); r.render(s.kok, K); eski = tuval.toDataURL('image/jpeg', 0.93); }
  // Alt karelerde kamera ve sahne yarım kare süresi boyunca ilerler (180° obtüratör)
  if (!o.alt) { // gerçek zamanlı yol: sitede görülenin aynısı, kareler arası birikimle
    if (!o.no) { S.kes(); for (let i = 0; i < 10; i++) S.canli(s, K, poz); }
    s.kare(0.5 / o.fps, K, 1); S.canli(s, K, poz);
  } else S.ciz(s, K, poz, o.alt, (i) => { if (i) s.kare(0.5 / o.fps / o.alt, K, 1); });
  return { yeni: tuval.toDataURL('image/jpeg', 0.95), eski, ms: Math.round(performance.now() - t0) };
};

/** Kişiye bakan planların kadrajı 30 saniye boyunca ne sıklıkta dolu (0–1)? Az dolu plan sitede çoğu kez atlanır. */
window.planDolu = async (id, an) => {
  await window.cek({ id, an, w: 320, h: 180, t: 4 });
  const s = motor!.sahne!, Y = motor!.yonetmen as unknown as { kam: SahneMotoru['yonetmen']['kam']; planlar: object[]; dolu(q: object): boolean }, say = Y.planlar.map(() => 0);
  for (let i = 0; i < 300; i++) { s.kare(0.1, Y.kam, 1); if (i % 25 === 0) Y.planlar.forEach((q, j) => { if (Y.dolu(q)) say[j]!++; }); }
  return say.map((q) => Math.round((q / 12) * 100) / 100);
};
