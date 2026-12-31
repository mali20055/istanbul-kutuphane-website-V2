// Süleymaniye şantiyesi: damdaki çarklı vinç taş çeker, granit sütun kızakta ağır ağır ilerler, kağnılar taş taşır.
import * as T from 'three';
import type { SahneOrnek } from '../sahne';
import type { Kalabalik } from '../kalabalik';

type Kisi = Kalabalik['kisiler'][number];

const yum = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// Vinç: güvertenin kotu ve kolun yeri (tarifteki VX, VZ, VY ile aynı); kotlar kancanın
const VX = 30.3;
const VZ = 21.4;
const VY = 20.3;
const TUR = 48;
const YER = 1.76;
const KOL = 6.1;
const IC = 2.75;
const TEPE = VY + 9.8;
const HAVA = VY + 2.9;
const UST = VY + 1.76;
// Kızak: saniyede birkaç santim, her çekişte biraz
const KZ = 2;
const HIZ = 0.055;
const BOY = 10;

export default function kur(s: SahneOrnek) {
  const Y = new T.Vector3(0, 1, 0);
  const v = new T.Vector3();
  const w = new T.Vector3();
  const tepe = new T.Vector3(VX + KOL, TEPE, VZ);
  let ekip: { k: Kisi; z: number }[] = [];
  let kancaY = YER;
  let yuruyor = false;

  const ger = (o: T.Object3D, a: T.Vector3, b: T.Vector3) => {
    w.copy(b).sub(a);
    const L = w.length();
    o.position.copy(a);
    o.scale.set(1, L, 1);
    o.quaternion.setFromUnitVectors(Y, w.divideScalar(L));
  };

  /** Araba modelinin oku −X yönünde; gidiş yönü +Z. Boyunduruğu takar, kasaya taş yükler. */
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

  const vinc = (dt: number, t: number) => {
    const kanca = s.hareketli.get('kanca')?.[0]?.kok;
    const tas = s.hareketli.get('vinc-tas')?.[0]?.kok;
    const ip = s.hareketli.get('ip')?.[0]?.kok;
    const cark = s.hareketli.get('cark')?.[0]?.kok;
    if (!kanca || !tas || !ip || !cark) return;
    const c = (t + 9) % TUR;
    // Kanca: yükle çıkar, kol içeri çekilir, güverteye indirir, boş iner
    let y = YER + (HAVA - YER) * yum(c, 1.5, 24) - (HAVA - UST) * yum(c, 27, 29);
    let r = KOL + (IC - KOL) * yum(c, 23.5, 27.5);
    if (c > 30) {
      y = UST + (HAVA + 0.5 - UST) * yum(c, 30, 32) - (HAVA + 0.5 - YER) * yum(c, 34, 47.5);
      r = IC + (KOL - IC) * yum(c, 31.5, 34.5);
    }
    const sal = Math.sin(t * 1.3) * 0.09 * yum(y, YER + 0.1, HAVA) * (1 - yum(c, 24, 28));
    kanca.position.set(VX + r, y, VZ + sal);
    if (c < 30) {
      tas.visible = true;
      tas.position.copy(kanca.position);
      tas.rotation.y = Math.PI / 2 + Math.sin(t * 0.5) * 0.16 * yum(c, 2, 5) * (1 - yum(c, 24, 28));
    } else {
      // Ustalar taşı güvertede kenara kaydırır
      tas.position.set(VX + IC - 0.3 * yum(c, 33, 42), UST, VZ + 3.6 * yum(c, 33, 42));
      tas.visible = c < 46.5;
    }
    ger(ip, kanca.position, tepe);
    for (const o of cark.children) o.rotation.x += (y - kancaY) / 0.42;
    const hiz = dt > 0 ? Math.abs(y - kancaY) / dt : 0;
    kancaY = y;
    const g = s.kisi?.gruplar.get('cark-adam');
    if (g && dt > 0 && hiz > 0.12 !== yuruyor) {
      yuruyor = !yuruyor;
      g.yap(yuruyor ? 'yuru' : 'dur', { gecis: 0.5 });
    }
  };

  const son = new T.Vector3();
  const kizak = (t: number) => {
    const k = s.hareketli.get('kizak')?.[0]?.kok;
    if (!k) return;
    const u = t * HIZ + 0.028 * Math.sin(t * 1.9);
    const d = ((u % BOY) + BOY) % BOY;
    k.position.z = KZ + d;
    for (const e of ekip) e.k.z = e.z + d;
    (s.hareketli.get('halat') ?? []).forEach((h, i) => {
      const yan = i ? 1 : -1;
      v.set(k.position.x + yan * 0.12, k.position.y + 0.5, k.position.z + 5.55);
      son.set(k.position.x + yan * 0.72, k.position.y + 1.02, k.position.z + 7.0 + 11 * 1.12 + 0.7);
      ger(h.kok, v, son);
    });
  };

  return {
    kur() {
      arabalar();
      ekip = ['ceken0', 'ceken1', 'ceken2', 'iten', 'kahya'].flatMap((ad) => (s.kisi?.gruplar.get(ad)?.kisiler ?? []).map((k) => ({ k, z: k.z })));
    },
    kare(dt: number, t: number) {
      vinc(dt, t);
      kizak(t);
    },
    birak() {
      ekip = [];
    },
  };
}
