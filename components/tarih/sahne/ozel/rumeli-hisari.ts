// Rumelihisarı şantiyesi, 1452: kule tepesindeki çarklı vinç taş çeker, rıhtımdan elden ele taş gider, kağnılar taş taşır.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import type { Kalabalik } from '../kalabalik';

type Kisi = Kalabalik['kisiler'][number];

const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// Vinç: Halil Paşa kulesinin ekseni (HX, 0), kolun yönü ACI (0 güney, 90 Boğaz). Kotlar kancanın (tarifteki VINC ve KULE ile aynı)
const TUR = 34;
const HX = 58.75;
const ACI = (270 * Math.PI) / 180;
const SX = Math.sin(ACI);
const CZ = Math.cos(ACI);
const TEPE_R = 16.2;
const TEPE_Y = 22.6;
const HAVA = 15.4;
const UST = 14.0;
const IC_R = 12.85;
const ADIM = 1.8;

export default function kur(s: SahneOrnek) {
  const Y = new T.Vector3(0, 1, 0);
  const tepe = new T.Vector3(HX + SX * TEPE_R, TEPE_Y, CZ * TEPE_R);
  const v = new T.Vector3();
  const w = new T.Vector3();
  const q = new T.Quaternion();
  const e = new T.Euler();
  const m = new T.Matrix4();
  const bir = new T.Vector3(1, 1, 1);
  let zincir: { kisi: Kisi[]; tas: T.InstancedMesh; yon: number[] } | null = null;
  let yer = 8;
  let kancaY = 8;
  let yuruyor = false;

  const el = (k: Kisi, o: T.Vector3) => o.set(k.x + Math.sin(k.r) * 0.4, k.y + 1.06 * k.olcek, k.z + Math.cos(k.r) * 0.4);
  const zincirKare = (t: number) => {
    if (!zincir) return;
    const { kisi, tas, yon } = zincir;
    const son = kisi.length - 1;
    // Kişi önce taşın geldiği yana, sonra vereceği yana döner
    for (let i = 0; i <= son; i++) {
      const faz = (((t / ADIM - i) % 2) + 2) % 2;
      const k = kisi[i]!;
      const once = kisi[Math.max(0, i - 1)]!;
      const ileri = kisi[Math.min(son, i + 1)]!;
      const hedef = faz < 0.35 ? Math.atan2(ileri.x - k.x, ileri.z - k.z) : faz > 1.25 ? Math.atan2(once.x - k.x, once.z - k.z) : yon[i]!;
      const d = ((hedef - yon[i]! + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      k.hr = yon[i]! + Math.max(-0.75, Math.min(0.75, d));
    }
    const n = tas.count;
    for (let j = 0; j < n; j++) {
      const u = (((t / ADIM + j * 2) % (n * 2)) + n * 2) % (n * 2);
      const i = Math.floor(u);
      if (i >= son) {
        m.makeScale(0, 0, 0);
      } else {
        const f = yum(u - i, 0.05, 0.6);
        el(kisi[i]!, v);
        el(kisi[i + 1]!, w);
        // İlk kişi taşı yığından alır, son kişi yere bırakır
        const y0 = i === 0 ? -0.55 * (1 - yum(u, 0, 0.3)) : 0;
        v.lerp(w, f);
        v.y += Math.sin(Math.PI * f) * 0.07 + y0 - (i === son - 1 ? 0.7 * yum(u - i, 0.7, 1) : 0);
        e.set(0, yon[i]! + (i % 2 ? Math.PI : 0) + f * 0.3, 0);
        m.compose(v, q.setFromEuler(e), bir);
      }
      tas.setMatrixAt(j, m);
    }
    tas.instanceMatrix.needsUpdate = true;
  };

  /** Araba modelinin oku −X yönünde; gidiş yönü +Z. Boyunduruğu takar, kasaya moloz taş yükler. */
  const arabalar = () => {
    const boy = s.hareketli.get('boyunduruk')?.[0]?.kok.children[0] as T.Mesh | undefined;
    const yuk = s.hareketli.get('yuk')?.[0]?.kok;
    for (const h of s.hareketli.get('kagni') ?? []) {
      for (const o of [...h.kok.children]) o.rotation.y = Math.PI / 2;
      if (boy) {
        const o = new T.Mesh(boy.geometry, boy.material);
        o.rotation.y = Math.PI / 2;
        o.castShadow = true;
        h.kok.add(o);
      }
      for (const c of yuk?.children ?? []) {
        const p = c as T.Mesh;
        if (!p.isMesh) continue;
        const o = new T.Mesh(p.geometry, p.material);
        o.rotation.y = Math.PI / 2;
        o.position.set(0, 1.0, 0);
        o.scale.set(0.56, 0.62, 0.42);
        o.castShadow = true;
        o.receiveShadow = true;
        h.kok.add(o);
      }
    }
  };

  return {
    kur() {
      arabalar();
      yer = s.hareketli.get('vinc-tas')?.[0]?.kok.position.y ?? yer;
      kancaY = yer;
      const ornek = s.hareketli.get('zincir-tas')?.[0]?.kok;
      const mesh = ornek?.children[0] as T.Mesh | undefined;
      if (ornek) ornek.visible = false;
      const g = s.kisi?.gruplar.get('zincir');
      if (!mesh || !g || g.kisiler.length < 3) return;
      const tas = new T.InstancedMesh(mesh.geometry, mesh.material as T.Material, Math.ceil(g.kisiler.length / 2));
      tas.castShadow = true;
      tas.receiveShadow = true;
      tas.frustumCulled = false;
      s.kok.add(tas);
      zincir = { kisi: g.kisiler, tas, yon: g.kisiler.map((k) => k.hr) };
    },
    kare(dt: number, t: number) {
      zincirKare(t);
      const kanca = s.hareketli.get('kanca')?.[0]?.kok;
      const tas = s.hareketli.get('vinc-tas')?.[0]?.kok;
      const ip = s.hareketli.get('ip')?.[0]?.kok;
      const cark = s.hareketli.get('cark')?.[0]?.kok;
      if (!kanca || !tas || !ip || !cark) return;
      const c = (t + 6) % TUR;
      // Kanca: yükle çıkar, iskelenin üst katına indirir, boş iner
      let y = yer + (HAVA - yer) * yum(c, 1.5, 15.5) - (HAVA - UST) * yum(c, 17.5, 19.5);
      let r = TEPE_R + (IC_R - TEPE_R) * yum(c, 15, 18.5);
      if (c > 20.5) {
        y = UST + (HAVA + 0.4 - UST) * yum(c, 20.5, 22) - (HAVA + 0.4 - yer) * yum(c, 23, 33);
        r = IC_R + (TEPE_R - IC_R) * yum(c, 21.5, 24.5);
      }
      const sal = Math.sin(t * 1.3) * 0.06 * yum(y, yer + 0.1, HAVA);
      kanca.position.set(HX + SX * r + CZ * sal, y, CZ * r - SX * sal);
      // Taş: indirildikten sonra ustalar duvarın üstüne kaydırır
      if (c < 20.4) {
        tas.visible = true;
        tas.position.copy(kanca.position);
        tas.rotation.y = ACI + Math.sin(t * 0.5) * 0.14 * yum(c, 2, 5) * (1 - yum(c, 15, 18));
      } else {
        const g = yum(c, 21.5, 27);
        const r2 = IC_R - 2.6 * g;
        tas.position.set(HX + SX * r2, UST + 0.55 * yum(c, 21.5, 23.2), CZ * r2);
        tas.visible = c < 28.5;
      }
      v.copy(tepe).sub(kanca.position);
      const L = v.length();
      ip.position.copy(kanca.position);
      ip.scale.set(1, L, 1);
      ip.quaternion.setFromUnitVectors(Y, v.divideScalar(L));
      // Çark kendi mili çevresinde döner (kök kulenin açısına çevrili)
      for (const o of cark.children) o.rotation.x += (y - kancaY) / 0.42;
      const hiz = dt > 0 ? Math.abs(y - kancaY) / dt : 0;
      kancaY = y;
      const g = s.kisi?.gruplar.get('cark-adam');
      if (g && dt > 0 && hiz > 0.12 !== yuruyor) {
        yuruyor = !yuruyor;
        g.yap(yuruyor ? 'yuru' : 'dur', { gecis: 0.5 });
      }
    },
    birak() {
      zincir?.tas.removeFromParent();
      zincir?.tas.dispose();
      zincir = null;
    },
  };
}
