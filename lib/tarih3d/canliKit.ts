// Canlılığın küçük geometrileri (Faz 9, K-70): yaya figürü, martı, duman topağı. Malzeme kanalı yok; nitelikler
// canlılık katmanının gölgelendiricisi için:
//   yaya: `parca` (0 giysi, 1 baş giyimi ya da saç, 2 ten, 3 alt giysi/bacak), `bacak` (−1/+1 ayak ucunda, adımda
//         ileri geri sallanır); ileri +x, ayak y = 0, boy ~1,75 m.
//   martı: `kanat` (0 gövde ve kanat kökü, 1 kanat ucu; uç çırpar); ileri +x; köşe rengi gömülü.
//   duman: düz ikosahedron (20 üçgen), yarıçap 1.
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, IcosahedronGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { BasBicimi, Siluet } from './canli';

function parca(g: BufferGeometry, p: number, bacak = 0): BufferGeometry {
  let out = g.index ? g.toNonIndexed() : g;
  if (out !== g) g.dispose();
  for (const k of Object.keys(out.attributes)) if (k !== 'position' && k !== 'normal') out.deleteAttribute(k);
  const n = out.attributes.position.count;
  out.setAttribute('parca', new BufferAttribute(new Float32Array(n).fill(p), 1));
  const b = new Float32Array(n);
  if (bacak) {
    // yalnız ayak ucu (alt köşeler) sallanır; kalça sabit
    const pos = out.attributes.position;
    for (let i = 0; i < n; i++) if (pos.getY(i) < 0.2) b[i] = bacak;
  }
  out.setAttribute('bacak', new BufferAttribute(b, 1));
  return out;
}

function kutu(w: number, h: number, d: number, x: number, y: number, z: number, p: number, bacak = 0): BufferGeometry {
  const g = new BoxGeometry(w, h, d);
  g.translate(x, y + h / 2, z);
  return parca(g, p, bacak);
}

function silindir(rAlt: number, rUst: number, h: number, kenar: number, x: number, y: number, p: number): BufferGeometry {
  const g = new CylinderGeometry(rUst, rAlt, h, kenar, 1, false);
  g.translate(x, y + h / 2, 0);
  return parca(g, p);
}

function birlestir(parts: BufferGeometry[]): BufferGeometry {
  const g = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  if (!g) throw new Error('canliKit: birleştirme başarısız');
  g.computeBoundingSphere();
  return g;
}

/**
 * Yaya figürü: dönemin siluetiyle. Tunik dize, kaftan topuğa iner; setre ve ceketin altında pantolonlu bacaklar
 * görünür. Kadın figürü uzun giysili, başı örtülü (örtü rengi saç rengiyse açık baş). ~60–90 üçgen.
 */
export function yayaGeo(siluet: Siluet, bas: BasBicimi, kadin: boolean): BufferGeometry {
  const p: BufferGeometry[] = [];
  // gövdenin alt sınırı: altında bacaklar
  const etekAlt = kadin ? (siluet === 'ceket' ? 0.45 : 0.04) : siluet === 'kaftan' ? 0.06 : siluet === 'tunik' ? 0.5 : siluet === 'setre' ? 0.78 : 0.86;
  if (etekAlt > 0.3) {
    p.push(kutu(0.14, etekAlt + 0.05, 0.15, 0, 0, -0.1, 3, -1));
    p.push(kutu(0.14, etekAlt + 0.05, 0.15, 0, 0, 0.1, 3, 1));
  }
  const omuz = 1.42;
  if (siluet === 'setre' || siluet === 'ceket') {
    if (kadin) p.push(silindir(0.26, 0.2, omuz - etekAlt, 6, 0, etekAlt, 0));
    else p.push(kutu(0.26, omuz - etekAlt, 0.44, 0, etekAlt, 0, 0));
  } else {
    // tunik ve kaftan: aşağı genişleyen giysi
    p.push(silindir(siluet === 'kaftan' || kadin ? 0.3 : 0.25, 0.2, omuz - etekAlt, 6, 0, etekAlt, 0));
  }
  // baş
  p.push(kutu(0.19, 0.22, 0.19, 0.01, omuz, 0, 2));
  const tepe = omuz + 0.22;
  if (kadin) {
    // örtü: başı arkadan ve üstten saran kutu (yüz önde açık); renk saçsa açık baş
    p.push(kutu(0.2, 0.26, 0.25, -0.03, omuz - 0.02, 0, 1));
  } else if (bas === 'sarik') p.push(silindir(0.15, 0.16, 0.15, 6, 0.01, tepe - 0.04, 1));
  else if (bas === 'fes') p.push(silindir(0.1, 0.085, 0.15, 6, 0.01, tepe - 0.03, 1));
  else if (bas === 'sapka') {
    p.push(silindir(0.18, 0.18, 0.025, 8, 0.01, tepe - 0.04, 1));
    p.push(silindir(0.1, 0.095, 0.1, 6, 0.01, tepe - 0.02, 1));
  } else p.push(kutu(0.2, 0.06, 0.2, -0.005, tepe - 0.03, 0, 1)); // saç
  return birlestir(p);
}

/** Martı: ince gövde ve V kanatlar (iki yüzlü), kanat açıklığı ~1,5 m; uçlar koyu. */
export function martiGeo(): BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const kan: number[] = [];
  const BEYAZ = [0.96, 0.95, 0.93];
  const GRI = [0.8, 0.8, 0.78];
  const UC = [0.3, 0.3, 0.3];
  const ucgen = (a: number[], b: number[], c: number[], ca: number[], cb: number[], cc: number[], ka: number, kb: number, kc: number) => {
    // iki yüz: tek yüzlü malzemede alttan da görünsün
    pos.push(...a, ...b, ...c, ...a, ...c, ...b);
    col.push(...ca, ...cb, ...cc, ...ca, ...cc, ...cb);
    kan.push(ka, kb, kc, ka, kc, kb);
  };
  // gövde: iki üçgenden ince bir mekik (üstten ve yandan)
  const bas = [0.32, 0, 0];
  const kuyruk = [-0.3, 0, 0];
  ucgen(bas, [0, 0, 0.07], kuyruk, BEYAZ, BEYAZ, BEYAZ, 0, 0, 0);
  ucgen(bas, kuyruk, [0, 0, -0.07], BEYAZ, BEYAZ, BEYAZ, 0, 0, 0);
  ucgen(bas, [0, 0.08, 0], kuyruk, BEYAZ, BEYAZ, BEYAZ, 0, 0, 0);
  for (const yan of [-1, 1]) {
    const kok1 = [0.12, 0.02, 0.05 * yan];
    const kok2 = [-0.12, 0.02, 0.05 * yan];
    const dirsek = [0.02, 0.08, 0.38 * yan];
    const uc = [-0.12, 0.04, 0.75 * yan];
    ucgen(kok1, dirsek, kok2, GRI, GRI, GRI, 0, 0.45, 0);
    ucgen(dirsek, uc, kok2, GRI, UC, GRI, 0.45, 1, 0);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  g.setAttribute('kanat', new BufferAttribute(new Float32Array(kan), 1));
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

/**
 * Dümen suyu (Faz 9): kıçtan (`x0`) geriye `boy` metre uzanan V (Kelvin izi, ~19°) ve ortada kısa bir köpük şeridi.
 * Yatay, su yüzünün biraz üstünde (y 0,8); köşe rengi kıçta köpük, uçta suyun rengi (iz suya karışarak söner).
 * `iz` niteliği 1: gemi durunca iz gölgelendiricide suyun altına iner.
 */
export function izGeo(x0: number, B: number, boy: number, kopuk: readonly [number, number, number], su: readonly [number, number, number]): BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const y = 0.8;
  const tan = Math.tan((19 * Math.PI) / 180);
  const dortgen = (a: number[], b: number[], c: number[], d: number[], ca: readonly number[], cb: readonly number[]) => {
    // a-b kıç tarafı (köpük), c-d uç (su); üstten bakan yüz
    pos.push(...a, ...c, ...b, ...b, ...c, ...d);
    col.push(...ca, ...cb, ...ca, ...ca, ...cb, ...cb);
  };
  for (const yan of [-1, 1]) {
    const z0 = (yan * B) / 2;
    const z1 = yan * (B / 2 + boy * tan);
    const g0 = 0.8;
    const g1 = 2.2 + boy * 0.02;
    dortgen([x0, y, z0 - yan * g0], [x0, y, z0 + yan * g0], [x0 - boy, y, z1 - yan * g1], [x0 - boy, y, z1 + yan * g1], kopuk, su);
  }
  // pervane/kürek köpüğü: kıçtan yarı boya daralan şerit
  dortgen([x0, y, -B * 0.3], [x0, y, B * 0.3], [x0 - boy * 0.5, y, -0.3], [x0 - boy * 0.5, y, 0.3], kopuk, su);
  // her üçgen üstten görünsün: yüz normali aşağı bakıyorsa iki köşeyi değiştir (CCW, normal +y)
  for (let t = 0; t < pos.length; t += 9) {
    const ux = pos[t + 3] - pos[t];
    const uz = pos[t + 5] - pos[t + 2];
    const vx = pos[t + 6] - pos[t];
    const vz = pos[t + 8] - pos[t + 2];
    // (u × v).y = uz·vx − ux·vz
    if (uz * vx - ux * vz < 0)
      for (const a of [pos, col]) for (let k = 0; k < 3; k++) [a[t + 3 + k], a[t + 6 + k]] = [a[t + 6 + k], a[t + 3 + k]];
  }
  const n = pos.length / 3;
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(n * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  return g;
}

/** Duman topağı: yarıçapı 1 olan ikosahedron (ayrıntı 0: 20 üçgen, 1: 80 üçgen), normalleri küreninki. */
export function dumanGeo(ayrinti: 0 | 1 = 0): BufferGeometry {
  const g = new IcosahedronGeometry(1, ayrinti);
  // küre normalleri (köşe konumu): gölgelendiricide kenar saydamlığı yuvarlak görünsün
  g.setAttribute('normal', g.getAttribute('position').clone());
  g.computeBoundingSphere();
  return g;
}

/** Geometrideki üçgen sayısı (bütçe ölçümü). */
export function ucgenSayisi(g: BufferGeometry): number {
  return (g.index ? g.index.count : g.attributes.position.count) / 3;
}
