// Kara surları, 447: çarklı vinç taşı duvara çıkarır, iki taş zinciri kesme taşları elden ele verir.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import type { Kalabalik } from '../kalabalik';

type Kisi = Kalabalik['kisiler'][number];

const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// Vinç çevrimi (sn) ve kotlar: halatın tepesi, yerdeki taş, duvar üstündeki yer
const TUR = 30;
const TEPE = new T.Vector3(-1.45, 12.35, -31.9);
const YER = 4.62;
const HAVA = 7.75;
const UST = 6.92;
const X0 = -1.6;
const X1 = 1.35;
const ADIM = 1.7;

interface Zincir {
  kisi: Kisi[];
  tas: T.InstancedMesh;
  yon: number[];
}
export default function kur(s: SahneOrnek) {
  const Y = new T.Vector3(0, 1, 0);
  const v = new T.Vector3();
  const w = new T.Vector3();
  const q = new T.Quaternion();
  const e = new T.Euler();
  const m = new T.Matrix4();
  const bir = new T.Vector3(1, 1, 1);
  const zincirler: Zincir[] = [];
  let yuruyor = false;
  let kancaY = YER;

  const el = (z: Zincir, i: number, o: T.Vector3) => {
    const k = z.kisi[i]!;
    return o.set(k.x + Math.sin(k.r) * 0.4, k.y + 1.06 * k.olcek, k.z + Math.cos(k.r) * 0.4);
  };
  const zincirKare = (z: Zincir, t: number) => {
    const son = z.kisi.length - 1;
    // Kişi önce taşın geldiği yana, sonra vereceği yana döner
    for (let i = 0; i <= son; i++) {
      const faz = (((t / ADIM - i) % 2) + 2) % 2;
      const once = z.kisi[Math.max(0, i - 1)]!;
      const ileri = z.kisi[Math.min(son, i + 1)]!;
      const k = z.kisi[i]!;
      const a = Math.atan2(once.x - k.x, once.z - k.z);
      const b = Math.atan2(ileri.x - k.x, ileri.z - k.z);
      const hedef = faz < 0.35 ? b : faz > 1.25 ? a : z.yon[i]!;
      const d = ((hedef - z.yon[i]! + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      k.hr = z.yon[i]! + Math.max(-0.75, Math.min(0.75, d));
    }
    const n = z.tas.count;
    for (let j = 0; j < n; j++) {
      const u = (((t / ADIM + j * 2) % (n * 2)) + n * 2) % (n * 2);
      const i = Math.floor(u);
      if (i >= son) {
        m.makeScale(0, 0, 0);
      } else {
        const f = yum(u - i, 0.05, 0.6);
        el(z, i, v);
        el(z, i + 1, w);
        // İlk kişi taşı yığından alır, son kişi yere bırakır
        const y0 = i === 0 ? -0.55 * (1 - yum(u, 0, 0.3)) : 0;
        v.lerp(w, f);
        v.y += Math.sin(Math.PI * f) * 0.07 + y0 - (i === son - 1 ? 0.7 * yum(u - i, 0.7, 1) : 0);
        e.set(0, z.yon[i]! + (i % 2 ? Math.PI : 0) + f * 0.3, 0);
        m.compose(v, q.setFromEuler(e), bir);
      }
      z.tas.setMatrixAt(j, m);
    }
    z.tas.instanceMatrix.needsUpdate = true;
  };

  const ekler: T.InstancedMesh[] = [];
  /** Araba modelinin oku −X yönünde; gidiş yönü +Z. Boyunduruğu takar, kereste kasalı arabalara kesme taş yükler. */
  const arabalar = () => {
    const boy = s.hareketli.get('boyunduruk')?.[0]?.kok.children[0] as T.Mesh | undefined;
    const blok = s.hareketli.get('vinc-tas')?.[0]?.kok.children[0] as T.Mesh | undefined;
    for (const h of s.hareketli.get('kagni') ?? []) {
      for (const o of [...h.kok.children]) o.rotation.y = Math.PI / 2;
      if (boy) {
        const o = new T.Mesh(boy.geometry, boy.material);
        o.rotation.y = Math.PI / 2;
        o.castShadow = true;
        h.kok.add(o);
      }
      if (blok && h.t.k.includes('kereste')) {
        const y = new T.InstancedMesh(blok.geometry, blok.material as T.Material, 3);
        [
          [-0.26, 0.62, 1.52],
          [0.25, 0.4, 1.63],
          [0.02, -0.72, 0.06],
        ].forEach(([x, z, a], i) => y.setMatrixAt(i, m.compose(v.set(x!, 2.115, z!), q.setFromEuler(e.set(0, a!, 0)), w.setScalar(0.62))));
        y.castShadow = true;
        y.receiveShadow = true;
        y.computeBoundingSphere();
        h.kok.add(y);
        ekler.push(y);
      }
    }
  };

  return {
    kur() {
      arabalar();
      const ornek = s.hareketli.get('zincir-tas')?.[0]?.kok;
      const mesh = ornek?.children[0] as T.Mesh | undefined;
      if (ornek) ornek.visible = false;
      if (!mesh || !s.kisi) return;
      for (const ad of ['zincir', 'yzincir']) {
        const g = s.kisi.gruplar.get(ad);
        if (!g || g.kisiler.length < 3) continue;
        const tas = new T.InstancedMesh(mesh.geometry, mesh.material as T.Material, Math.ceil(g.kisiler.length / 2));
        tas.castShadow = true;
        tas.receiveShadow = true;
        tas.frustumCulled = false;
        s.kok.add(tas);
        zincirler.push({ kisi: g.kisiler, tas, yon: g.kisiler.map((k) => k.hr) });
      }
    },
    kare(dt: number, t: number) {
      for (const z of zincirler) zincirKare(z, t);
      const kanca = s.hareketli.get('kanca')?.[0]?.kok;
      const tas = s.hareketli.get('vinc-tas')?.[0]?.kok;
      const ip = s.hareketli.get('ip')?.[0]?.kok;
      const cark = s.hareketli.get('cark')?.[0]?.kok;
      if (!kanca || !tas || !ip || !cark) return;
      const c = t % TUR;
      // Kanca: yükle çıkar, duvara indirir, boş iner
      let y = YER + (HAVA - YER) * yum(c, 1.5, 13.5) - (HAVA - UST) * yum(c, 14.5, 16.5);
      let x = X0 + (X1 - X0) * yum(c, 13, 16);
      if (c > 17.5) {
        y = UST + (HAVA + 0.4 - UST) * yum(c, 17.5, 19) - (HAVA + 0.4 - YER) * yum(c, 19.5, 28.5);
        x = X1 + (X0 - X1) * yum(c, 18, 20.5);
      }
      const sal = Math.sin(t * 1.3) * 0.05 * yum(y, YER + 0.1, HAVA);
      kanca.position.set(x, y, TEPE.z + sal);
      // Taş: indirildikten sonra ustalar içeri kaydırır
      if (c < 17.4) {
        tas.visible = true;
        tas.position.copy(kanca.position);
        tas.rotation.y = Math.PI / 2 + Math.sin(t * 0.5) * 0.12 * yum(c, 2, 5) * (1 - yum(c, 13, 16));
      } else {
        tas.position.set(X1 + 2 * yum(c, 18.5, 24), UST, TEPE.z);
        tas.visible = c < 24.5;
      }
      v.copy(TEPE).sub(kanca.position);
      const L = v.length();
      ip.position.copy(kanca.position);
      ip.scale.set(1, L, 1);
      ip.quaternion.setFromUnitVectors(Y, v.divideScalar(L));
      cark.rotation.x += (y - kancaY) / 0.42;
      const hiz = dt > 0 ? Math.abs(y - kancaY) / dt : 0;
      kancaY = y;
      const g = s.kisi?.gruplar.get('cark-adam');
      if (g && dt > 0 && hiz > 0.12 !== yuruyor) {
        yuruyor = !yuruyor;
        g.yap(yuruyor ? 'yuru' : 'dur', { gecis: 0.5 });
      }
    },
    birak() {
      for (const z of zincirler) {
        z.tas.removeFromParent();
        z.tas.dispose();
      }
      zincirler.length = 0;
      for (const y of ekler) y.dispose();
      ekler.length = 0;
    },
  };
}
