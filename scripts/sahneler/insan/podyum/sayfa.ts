// Podyum: yeni insanları sahne olmadan, motorun kendi koduyla kurar (kalabalik.ts + parcali.ts + isik.ts). podyum.mjs buradan kare alır.
import * as T from 'three';
import { Kalabalik } from '../../../../components/tarih/sahne/kalabalik';
import { birimler, bagla, tonKur, yansimaOrtami } from '../../../../components/tarih/sahne/isik';
import { Kuyruk, Yukleyici, type Parca } from '../../../../components/tarih/sahne/yukle';
import { YeniInsanlar, type KisiAtama } from '../../../../components/tarih/sahne/parcali';
import type { AksesuarTanim, Grup, SahneVeri, V3, Yap } from '../../../../components/tarih/sahne/tipler';

type N3 = [number, number, number];
export interface Kur {
  kisi: KisiAtama[];
  yap?: Yap;
  /** x, z, yön (derece) */
  yerler: [number, number, number][];
  /** yürüyüş: herkes kendi yerinden yönüne doğru yürür */
  yuru?: boolean;
  hiz?: number;
  aksesuar?: Record<string, AksesuarTanim>;
  /** oturanların altına oturak çizilir */
  oturak?: (number | null)[];
  isik: 'gunes' | 'los' | 'arka' | 'golge' | 'mum';
  seviye?: string;
}
interface Cek { w: number; h: number; kam: { p: N3; b: N3; a: number }; t: number; dt?: number; izle?: number; olcum?: number; kameraDur?: boolean }
declare global { interface Window { kurPodyum: (o: Kur) => Promise<Record<string, unknown>>; cekPodyum: (o: Cek) => Promise<{ url: string; bilgi: Record<string, unknown> }>; podyum: unknown } }

tonKur();
const tuval = document.querySelector('canvas')!;
const r = new T.WebGLRenderer({ canvas: tuval, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
r.toneMapping = T.CustomToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.info.autoReset = false;
const kuyruk = new Kuyruk(); kuyruk.butce = 400;
const y = new Yukleyici(r, kuyruk); y.aniz = 8; y.kapsama = true;
const ISIK = {
  // [güneş rengi, güç, yön, gök, yer, poz, arka plan]
  gunes: { renk: '#ffe2bd', guc: 3.4, yon: [-0.55, 0.62, 0.56], gok: [0.95, 1.05, 1.25], yer: [0.55, 0.46, 0.36], poz: 0.95, ark: '#9db0c2', hdr: 'acik' },
  golge: { renk: '#ffffff', guc: 0, yon: [-0.5, 0.7, 0.5], gok: [1.5, 1.62, 1.8], yer: [0.62, 0.56, 0.5], poz: 1.0, ark: '#aab4bd', hdr: 'gri' },
  arka: { renk: '#ffcf96', guc: 4.2, yon: [0.35, 0.4, -0.85], gok: [0.7, 0.78, 0.95], yer: [0.42, 0.35, 0.28], poz: 1.05, ark: '#8c9aa8', hdr: 'aksam' },
  los: { renk: '#ffd7a0', guc: 1.5, yon: [-0.8, 0.45, 0.25], gok: [0.16, 0.15, 0.15], yer: [0.2, 0.15, 0.1], poz: 1.5, ark: '#1c1916', hdr: 'aksam' },
  mum: { renk: '#ffb060', guc: 1.1, yon: [0.45, 0.12, 0.88], gok: [0.07, 0.065, 0.075], yer: [0.16, 0.1, 0.055], poz: 1.9, ark: '#0d0b0a', hdr: 'gece' },
} as const;
const S = new T.Scene();
const u = birimler();
const ortam = new T.DataTexture(new Float32Array(8), 1, 2, T.RGBAFormat, T.FloatType); u.uOrtam.value = ortam;
const gun = new T.DirectionalLight(); gun.castShadow = true; gun.shadow.mapSize.set(3072, 3072); gun.shadow.bias = -0.0004; gun.shadow.normalBias = 0.018; S.add(gun, gun.target);
{ // zemin: 1 metrelik taş döşeme, ayak kayması gözle görülsün
  const k = document.createElement('canvas'); k.width = k.height = 512; const x = k.getContext('2d')!; x.fillStyle = '#857a6b'; x.fillRect(0, 0, 512, 512); let a = 7; const z = () => ((a = (a * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${z() > 0.5 ? '255,245,225' : '40,30,20'},${0.05 * z()})`; x.fillRect(z() * 512, z() * 512, 1 + z() * 6, 1 + z() * 6); }
  x.strokeStyle = 'rgba(50,40,30,.7)'; x.lineWidth = 4; x.strokeRect(0, 0, 512, 512);
  const d = new T.CanvasTexture(k); d.wrapS = d.wrapT = T.RepeatWrapping; d.repeat.set(200, 200); d.colorSpace = T.SRGBColorSpace; d.anisotropy = 8;
  const z2 = new T.Mesh(new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), bagla(new T.MeshStandardMaterial({ map: d, roughness: 0.95 }), u, {})); z2.receiveShadow = true; S.add(z2);
}
const K = new T.PerspectiveCamera(30, 1, 0.03, 300);
let kb: Kalabalik | null = null;
let yeni: YeniInsanlar | null = null;
let zaman = 0;
/** Önceki kişiler ilk kareden sonra bırakılır: gölgelendirici programları arada silinip baştan derlenmez */
let birakilacak: Kalabalik[] = [];
let oturaklar: T.Object3D[] = [];
let env: T.WebGLRenderTarget | null = null;

window.kurPodyum = async (o) => {
  const I = ISIK[o.isik]; const yon = new T.Vector3(...(I.yon as unknown as N3)).normalize();
  (ortam.image.data as Float32Array).set([...I.gok, 1, ...I.yer, 1]); ortam.needsUpdate = true;
  gun.color.set(I.renk); gun.intensity = I.guc; gun.visible = I.guc > 0; u.uGunesYon.value.copy(yon); u.uYansima.value = o.isik === 'los' || o.isik === 'mum' ? 0.35 : 1;
  S.background = new T.Color(I.ark); r.toneMappingExposure = I.poz;
  const gok = await y.resim(`/tarih/sahne/gok/${I.hdr}.webp`, { tekrar: true, mip: true }); const G = (await y.json<Record<string, { ust: number }>>('gok/gok.json'))[I.hdr]!; env?.dispose(); env = yansimaOrtami(r, gok, { ust: G.ust, don: 0, siddet: o.isik === 'los' ? 0.1 : o.isik === 'mum' ? 0.02 : 1 }); S.environment = env.texture;
  const t0 = performance.now();
  if (kb) { S.remove(kb.kok); birakilacak.push(kb); } for (const q of oturaklar) S.remove(q); oturaklar = [];
  const yap = o.yap ?? 'dur'; const kalabalik: Grup[] = o.yuru
    ? o.yerler.map(([x, z, a], i) => ({ ad: `p${i}`, kim: ['-'], n: 1, yap, yol: [[x, z, 0], [x + Math.sin((a * Math.PI) / 180) * 60, z + Math.cos((a * Math.PI) / 180) * 60, 0]], dongu: 'sar', yay: 0, hiz: o.hiz }) as unknown as Grup)
    : [{ ad: 'p', kim: ['-'], yap, yerler: o.yerler.map(([x, z, a]) => [x, z, a, 0]) } as unknown as Grup];
  const gruplar = Object.fromEntries(kalabalik.map((g, i) => [g.ad, { kisi: o.yuru ? [o.kisi[i % o.kisi.length]!] : o.kisi }]));
  const veri = { id: 'podyum', aksesuar: o.aksesuar ?? {}, kalabalik, kisi: [] } as unknown as SahneVeri;
  yeni = new YeniInsanlar({ gruplar }); const glb = (f: string): Promise<Parca[]> => y.glb(f); await yeni.yukle(y, glb, kalabalik);
  const aks = new Map<string, { geo: T.BufferGeometry; mat: T.MeshStandardMaterial }[]>(); for (const [ad, a] of Object.entries(veri.aksesuar)) if (a.k) aks.set(ad, await glb(`esya/${a.k}.glb`));
  const t1 = performance.now(); yeni.hazirlan(veri.aksesuar, aks, o.seviye ?? 'yuksek'); kb = new Kalabalik(veri, new Map(), u, null, aks, 1, yeni);
  let adim = 0, enUzun = 0, s = performance.now(); for (const _ of kb.kur()) { void _; const n = performance.now(); enUzun = Math.max(enUzun, n - s); s = n; adim++; }
  S.add(kb.kok); zaman = 0; window.podyum = { kb, yeni, S, K, r, u, T };
  o.oturak?.forEach((h, i) => { const q = o.yerler[i]; if (!h || !q) return; const m = new T.Mesh(new T.BoxGeometry(0.46, h, 0.4), bagla(new T.MeshStandardMaterial({ color: '#6b4a2c', roughness: 0.8 }), u, {})); m.position.set(q[0] - Math.sin((q[2] * Math.PI) / 180) * 0.14, h / 2, q[1] - Math.cos((q[2] * Math.PI) / 180) * 0.14); m.rotation.y = (q[2] * Math.PI) / 180; m.castShadow = m.receiveShadow = true; S.add(m); oturaklar.push(m); });
  const Y = yeni as unknown as { tablo: { satir: number; veri: Uint16Array }; satirlar: Map<string, unknown> };
  return { indirme: Math.round(t1 - t0), kurulum: Math.round(performance.now() - t1), adim, enUzunMs: +enUzun.toFixed(1), satir: Y.tablo.satir, tabloKB: Math.round(Y.tablo.veri.byteLength / 1024), klipler: [...Y.satirlar.keys()] };
};
window.cekPodyum = async (o) => {
  r.setSize(o.w, o.h, false); K.aspect = o.w / o.h; K.fov = o.kam.a; K.updateProjectionMatrix();
  const P = new T.Vector3(...o.kam.p), B = new T.Vector3(...o.kam.b);
  const kur = () => { // izle: kamera o kişinin kendi uzayında durur (+z önü)
    const q = o.izle != null ? kb!.kisiler[o.izle] : null, p = P.clone(), b = B.clone();
    if (q) for (const v of [p, b]) v.applyAxisAngle(new T.Vector3(0, 1, 0), q.r).add(new T.Vector3(q.x, q.y, q.z)); K.position.copy(p); K.lookAt(b); K.updateMatrixWorld(); return b; };
  const dt = o.dt ?? 1 / 30; kur(); while (zaman < o.t - 1e-6) { zaman += dt; u.uZaman.value = zaman; kb!.kare(dt, zaman, K, o.olcum ?? 1); if (!o.kameraDur) kur(); }
  const b = kur(); u.uZaman.value = zaman; const t0 = performance.now(); kb!.kare(0, zaman, K, o.olcum ?? 1); const cpu = performance.now() - t0;
  const R = Math.min(18, K.position.distanceTo(b) * 0.75 + 1.4), c = gun.shadow.camera; gun.target.position.copy(b); gun.position.copy(b).addScaledVector(u.uGunesYon.value, 40); gun.target.updateMatrixWorld(); c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 90; c.updateProjectionMatrix();
  r.info.reset(); const t1 = performance.now(); r.render(S, K); { const g = r.getContext(); g.colorMask(false, false, false, true); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); g.colorMask(true, true, true, true); r.resetState(); } r.getContext().finish(); const g = r.getContext(), px = new Uint8Array(4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
  for (const k of birakilacak) k.birak(); birakilacak = [];
  const L = kb!.kisiler.map((q) => q.yn!.duz);
  return { url: tuval.toDataURL('image/png'), bilgi: { cagri: r.info.render.calls, ucgen: r.info.render.triangles, duzey: [0, 1, 2, 3].map((d) => L.filter((x) => x === d).length), cpuMs: +cpu.toFixed(2), cizMs: Math.round(performance.now() - t1), hata: g.getError() } };
};
export type { V3 };
