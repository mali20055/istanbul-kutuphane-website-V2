// Theodosius Limanı: hamallar tekneden omuzlarında yükle çıkar, istife bırakır, eli boş döner. Sandaldaki kürekçiler sandalla gider.
// Yük taşıyanın sağ kolu yükü tutar: yürüyüşün ve eğilmenin yüklü eşi figürün hareket dokusuna eklenir.
// Aynı malzemeli kıyı ve tekne parçaları tek ağda birleşir (yansıma her parçayı ikinci kez çizdiğinden çağrı iki kat düşer).
import * as T from 'three';
import { BONES, HAREKET, poz, yerinde } from '../pozlar';
import type { SahneOrnek } from '../sahne';
import type { Kalabalik } from '../kalabalik';
import type { Rig, V3, Yap } from '../tipler';
import type { OzelSahne } from './index';

type Kisi = Kalabalik['kisiler'][number];
interface Hamal {
  q: Kisi;
  yuk: string;
  hiz: number;
  toplam: number;
  /** Bir önceki karede bulunduğu yarı: 0 dolu gidiş, 1 boş dönüş */
  yari: number;
  bekle: number;
}
const GRUP = ['hamal1', 'hamal2', 'hamal3'];
/** Yük alırken ve bırakırken duraklama; yük iyice eğilmişken el değiştirir (sn) */
const DUR = 3.3;
const ALIS = 1.7;
/** Kürekçinin sandaldaki yeri: baştan kıça, yükseklik */
const OTURAK = [
  [0.75, 0.02],
  [-0.7, 0.02],
] as const;

interface Tur {
  kay: { rig: Rig };
  klipler: Map<string, { bas: number; n: number }>;
  doku: T.DataTexture;
  satir: number;
  ciz: { mesh: T.InstancedMesh[] }[];
  aks: Map<string, { mesh: T.InstancedMesh[] }>;
  bir: Record<string, { value: unknown }>;
}
/** Yükün ortası ve sağ bileğin yeri: sağ omuza göre, metre (x sola, y yukarı, z öne). `burgu`: avuç yüke dönsün diye ön kolun kendi ekseninde dönüşü */
const YUK: Record<string, { orta: V3; el: V3; burgu?: number }> = {
  cuval: { orta: [-0.1, 0.17, -0.03], el: [-0.29, 0.045, 0.24], burgu: 1.13 },
  amfora: { orta: [-0.09, 0.22, 0.0], el: [-0.21, 0.24, 0.19] },
};
const YUKLU: Yap[] = ['yuru', 'egil'];
const uzak = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** a→b kemiğini A→B'ye oturtan matris */
const uzat = (a: V3, b: V3, A: T.Vector3, B: T.Vector3) =>
  new T.Matrix4()
    .makeTranslation(A.x, A.y, A.z)
    .multiply(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), B.clone().sub(A).normalize())))
    .multiply(new T.Matrix4().makeTranslation(-a[0], -a[1], -a[2]));
/** Yüklü kolun gövdeye göre duruşu: omuzdan ve dirsekten sonrası */
const yukluKol = (r: Rig, el: V3, burgu = 0): [T.Matrix4, T.Matrix4] | null => {
  const a = r.kol[0];
  if (!a) return null;
  const S = new T.Vector3(...a.omuz);
  const H = new T.Vector3(...el).divideScalar(r.H).add(S);
  const l1 = uzak(a.omuz, a.dirsek);
  const l2 = uzak(a.dirsek, a.el);
  const u = H.clone().sub(S);
  const L = Math.min(u.length(), (l1 + l2) * 0.99);
  u.normalize();
  H.copy(S).addScaledVector(u, L);
  const c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L);
  const h = new T.Vector3(-0.45, -1, 0.35);
  h.addScaledVector(u, -h.dot(u)).normalize();
  const D = S.clone().addScaledVector(u, l1 * c).addScaledVector(h, l1 * Math.sqrt(Math.max(0, 1 - c * c)));
  // Dönüş iki kemiğe bölünür: hepsi ön kolda kalırsa dirsek burkulur
  const don = (m: T.Matrix4, k: T.Vector3, l: T.Vector3, aci: number) =>
    m
      .premultiply(new T.Matrix4().makeTranslation(-k.x, -k.y, -k.z))
      .premultiply(new T.Matrix4().makeRotationAxis(l.clone().sub(k).normalize(), aci))
      .premultiply(new T.Matrix4().makeTranslation(k.x, k.y, k.z));
  return [don(uzat(a.omuz, a.dirsek, S, D), S, D, burgu * 0.4), don(uzat(a.dirsek, a.el, D, H), D, H, burgu)];
};
/** Türün hareket dokusuna yüklü yürüyüş ve eğilme satırlarını ekler; yükü o türün omzuna oturtur. */
const yukle = (t: Tur, s: SahneOrnek) => {
  const r = t.kay.rig;
  const yukler = [...t.aks.keys()].filter((y) => YUK[y] && !t.klipler.has(`yuru:${y}`));
  const yaplar = YUKLU.filter((y) => t.klipler.has(y));
  if (!yukler.length || !r.kol[0]) return;
  const once = t.satir;
  const satir = once + yukler.length * yaplar.reduce((n, y) => n + HAREKET[y].n + 1, 0);
  const veri = new Uint16Array(satir * BONES * 12);
  veri.set(t.doku.image.data as unknown as Uint16Array);
  const B = Array.from({ length: BONES }, () => new T.Matrix4());
  const ileri = new T.Matrix4().makeTranslation(...r.o).multiply(new T.Matrix4().makeScale(r.H, r.H, r.H)).multiply(new T.Matrix4().makeRotationY(((r.yon || 0) * Math.PI) / 180));
  const geri = ileri.clone().invert();
  const m = new T.Matrix4();
  let bas = once;
  for (const y of yukler) {
    const kol = yukluKol(r, YUK[y]!.el, YUK[y]!.burgu)!;
    for (const yap of yaplar) {
      const n = HAREKET[yap].n;
      for (let i = 0; i <= n; i++) {
        poz(r, yap, (i % n) / n, B);
        B[9]!.multiplyMatrices(B[1]!, kol[0]);
        B[10]!.multiplyMatrices(B[1]!, kol[1]);
        for (let b = 0; b < BONES; b++) {
          const e = m.copy(ileri).multiply(B[b]!).multiply(geri).elements;
          const o = ((bas + i) * BONES + b) * 12;
          for (let k = 0; k < 3; k++) for (let c = 0; c < 4; c++) veri[o + k * 4 + c] = T.DataUtils.toHalfFloat(e[c * 4 + k]!);
        }
      }
      t.klipler.set(`${yap}:${y}`, { bas, n });
      bas += n + 1;
    }
    // Yük tarifte sırta göre durur; omuz yüksekliği türden türe değişir, burada o türün omzuna alınır
    const A = s.v.aksesuar[y]!.yer ?? [0, 0, 0];
    const p = yerinde(r, [r.kalca[0], 0.72, r.kalca[2] - 0.1]);
    const w = yerinde(r, r.kol[0].omuz);
    const o = YUK[y]!.orta;
    for (const q of t.aks.get(y)!.mesh) q.geometry.translate(w.x + o[0] - p.x - A[0], w.y + o[1] - p.y - A[1], w.z + o[2] - p.z - A[2]);
  }
  const tex = new T.DataTexture(veri, BONES * 3, satir, T.RGBAFormat, T.HalfFloatType);
  tex.minFilter = tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;
  t.doku.dispose();
  t.doku = tex;
  t.satir = satir;
  t.bir.uKlip!.value = tex;
  t.bir.uSatir!.value = satir;
};

/** Aynı malzemeli, aynı düzende sabit ağları tek ağda toplar. Görüntü değişmez; yalnız çizim çağrısı azalır. */
const birlestir = (L: T.Mesh[]): T.Mesh => {
  const ilk = L[0]!;
  const g = new T.BufferGeometry();
  const N = L.reduce((n, o) => n + o.geometry.attributes.position!.count, 0);
  for (const [ad, a0] of Object.entries(ilk.geometry.attributes)) {
    const w = a0.itemSize;
    const d = new Float32Array(N * w);
    let k = 0;
    for (const o of L) {
      const a = o.geometry.attributes[ad]!;
      const v = new T.Vector3();
      for (let i = 0; i < a.count; i++, k += w) {
        if (ad === 'position' || ad === 'normal') {
          v.fromBufferAttribute(a, i);
          if (ad === 'position') v.applyMatrix4(o.matrixWorld);
          else v.transformDirection(o.matrixWorld);
          d[k] = v.x;
          d[k + 1] = v.y;
          d[k + 2] = v.z;
        } else for (let c = 0; c < w; c++) d[k + c] = a.getComponent(i, c);
      }
    }
    g.setAttribute(ad, new T.BufferAttribute(d, w));
  }
  const I = N > 65535 ? new Uint32Array(L.reduce((n, o) => n + o.geometry.index!.count, 0)) : new Uint16Array(L.reduce((n, o) => n + o.geometry.index!.count, 0));
  let k = 0;
  let b = 0;
  for (const o of L) {
    const x = o.geometry.index!;
    for (let i = 0; i < x.count; i++) I[k++] = x.getX(i) + b;
    b += o.geometry.attributes.position!.count;
  }
  g.setIndex(new T.BufferAttribute(I, 1));
  g.computeBoundingSphere();
  const o = new T.Mesh(g, ilk.material);
  o.name = ilk.name;
  o.receiveShadow = ilk.receiveShadow;
  o.castShadow = ilk.castShadow;
  o.userData = { ...ilk.userData };
  o.matrixAutoUpdate = false;
  return o;
};
/** Birleştirilecek en çok köşe: daha büyük parçalar (amfora yükleri) görüş dışındayken hiç çizilmesin diye ayrı kalır */
const EN_COK = 12000;

export default function theodosiusLimani(s: SahneOrnek): OzelSahne {
  const hamallar: Hamal[] = [];
  const sandal = s.hareketli.get('sandal')?.[0];
  const kurekci = s.kisi?.gruplar.get('kurekci')?.kisiler ?? [];
  const birlesik: T.Mesh[] = [];
  /** Yük taşıyorsa hareketin yüklü eşine geçer */
  const klip = (q: Kisi, yap: Yap) => {
    const t = (s.kisi as unknown as { turler: Tur[] }).turler[q.kaynak]!;
    const k = (q.aks && t.klipler.get(`${yap}:${q.aks}`)) || t.klipler.get(yap);
    if (k) q.klip[0] = k.bas;
  };
  const yap = (q: Kisi, y: Yap, gecis: number) => {
    s.kisi?.hareket(q, y, gecis);
    klip(q, y);
  };
  return {
    kur() {
      const gruplu = new Map<T.Material, T.Mesh[]>();
      for (const o of s.kok.children) {
        const m = o as T.Mesh;
        if (!m.isMesh || (m as unknown as T.InstancedMesh).isInstancedMesh || !/^(statik|zemin)/.test(m.name) || m.geometry.attributes.position!.count > EN_COK) continue;
        const k = m.material as T.Material;
        gruplu.set(k, [...(gruplu.get(k) ?? []), m]);
      }
      for (const L of gruplu.values()) {
        if (L.length < 2) continue;
        const o = birlestir(L);
        for (const e of L) e.removeFromParent();
        s.kok.add(o);
        birlesik.push(o);
      }
      if (s.kisi)
        for (const t of (s.kisi as unknown as { turler: Tur[] }).turler) yukle(t, s);
      for (const q of s.kisi?.gruplar.get('iskeleci')?.kisiler ?? []) klip(q, 'yuru');
      for (const ad of GRUP) {
        const g = s.kisi?.gruplar.get(ad);
        if (!g) continue;
        for (const q of g.kisiler) hamallar.push({ q, yuk: q.aks ?? '', hiz: q.hiz, toplam: g.toplam, yari: -1, bekle: 0 });
      }
    },
    kare(dt) {
      for (const h of hamallar) {
        const { q } = h;
        const yari = Math.floor(q.s / h.toplam) % 2;
        if (h.yari < 0) {
          h.yari = yari;
          q.aks = yari ? null : h.yuk;
          klip(q, 'yuru');
        } else if (h.bekle > 0) {
          h.bekle -= dt;
          // Eğilmişken yük el değiştirir, kol yeni duruşuna geçer
          const yuk = yari ? null : h.yuk;
          if (h.bekle < DUR - ALIS && q.aks !== yuk) {
            q.aks = yuk;
            q.klip2 = [...q.klip];
            klip(q, 'egil');
            q.kar = 0;
            q.karHiz = 1 / 0.35;
          }
          if (h.bekle <= 0) {
            q.hiz = h.hiz;
            yap(q, 'yuru', 0.35);
          }
        } else if (yari !== h.yari) {
          h.yari = yari;
          h.bekle = DUR;
          q.hiz = 0;
          yap(q, 'egil', 0.3);
        }
      }
      if (sandal) {
        const p = sandal.kok.position;
        const r = sandal.kok.rotation.y;
        for (let i = 0; i < kurekci.length; i++) {
          const q = kurekci[i]!;
          const o = OTURAK[i % 2]!;
          q.x = p.x + Math.sin(r) * o[0];
          q.z = p.z + Math.cos(r) * o[0];
          q.y = p.y + o[1];
          q.hr = q.r = r + Math.PI;
        }
      }
    },
    birak() {
      for (const o of birlesik) {
        o.removeFromParent();
        o.geometry.dispose();
      }
    },
  };
}
